//! Maritime shipping routes, 208B buoyancy-coupled vessels, real 302A helm seat
//! lease enforcement, bad-weather voyage delays, and once-only offline voyage
//! settlement for M3 Wave 307 (Seat 307B).
//!
//! Hard invariants:
//! - Vessel seaworthiness derives buoyancy directly from 208B [`body_samples`],
//!   rejecting overloaded or non-buoyant hulls.
//! - Dispatching a vessel requires a real [`AtomicPortKind::Helm`] port with an
//!   active, unexpired 302A [`PortLease`] held by a living captain.
//! - Bad weather deterministically delays arrival and exposes cargo to spoilage.
//! - Offline/dormant voyages settle strictly once per `(route_id, voyage_id, cycle_id)`.

use crate::atomic::AtomicPortKind;
use crate::economy::{MinorCurrency, compute_spoilage_g};
use crate::harvest::{LotSpoilageReason, TrackedLot, WeatherCondition};
use crate::inventory::Transfer;
use crate::leases::{LeaseRejectReason, LeaseTable, PortLease};
use crate::rigid_exchange::{
    BodySampleResult, FluidSampleField, RigidShape, RigidTransform, RigidVelocity,
    STANDARD_GRAVITY_M_S2, body_samples,
};
use crate::world_life::CrewMemberStatus;
use serde::{Deserialize, Serialize};
use std::collections::BTreeSet;
use thiserror::Error;

/// Errors returned by vessel buoyancy checks, helm binding, and trade route voyages.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, Error)]
pub enum TradeRouteError {
    #[error("voyage id must not be empty")]
    EmptyVoyageId,
    #[error("helm binding on vessel '{vessel_id}' requires AtomicPortKind::Helm, got {actual_kind:?}")]
    InvalidHelmPort {
        vessel_id: String,
        actual_kind: AtomicPortKind,
    },
    #[error("helm seat lease rejected on vessel '{vessel_id}': {reason}")]
    HelmLeaseRejected {
        vessel_id: String,
        reason: LeaseRejectReason,
    },
    #[error("captain '{captain_id}' on vessel '{vessel_id}' is not active (status: {status:?})")]
    CaptainUnavailable {
        vessel_id: String,
        captain_id: String,
        status: CrewMemberStatus,
    },
    #[error("vessel '{vessel_id}' failed 208B buoyancy check: buoyancy {buoyancy_n_int} N < required {required_weight_n_int} N (submerged {submerged_fraction_pm} pm)")]
    InsufficientBuoyancy {
        vessel_id: String,
        buoyancy_n_int: u64,
        required_weight_n_int: u64,
        submerged_fraction_pm: u32,
    },
    #[error("cargo mass {cargo_mass_g} g exceeds vessel '{vessel_id}' max payload {max_cargo_g} g")]
    CargoOverweight {
        vessel_id: String,
        cargo_mass_g: u64,
        max_cargo_g: u64,
    },
    #[error("cargo lot '{lot_id}' rejected before departure: {reason:?}")]
    CargoLotRejected {
        lot_id: String,
        reason: LotSpoilageReason,
    },
}

/// Physical vessel specification coupled to 208B buoyancy and a 302A Helm port.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct VesselSpec {
    pub vessel_id: String,
    pub name: String,
    pub hull_shape: RigidShape,
    pub hull_mass_kg: f64,
    pub max_cargo_g: u64,
    pub helm_port_id: String,
    pub helm_port_kind: AtomicPortKind,
    pub helm_port_rev: u64,
}

/// Verified 208B buoyancy report for a vessel carrying a specific cargo load.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct VesselBuoyancyReport {
    pub vessel_id: String,
    pub buoyancy_n_int: u64,
    pub total_weight_n_int: u64,
    pub submerged_fraction_pm: u32,
    pub seaworthy: bool,
}

/// Evaluate vessel seaworthiness using 208B [`body_samples`] quadrature directly.
pub fn evaluate_vessel_buoyancy(
    vessel: &VesselSpec,
    cargo_mass_g: u64,
    transform: &RigidTransform,
    velocity: &RigidVelocity,
    fluid: &FluidSampleField,
    dt_s: f64,
) -> VesselBuoyancyReport {
    let sample: BodySampleResult = body_samples(&vessel.hull_shape, transform, velocity, fluid, dt_s);
    let buoy_y = if sample.total_buoyancy_force_n[1].is_finite()
        && sample.total_buoyancy_force_n[1] > 0.0
    {
        sample.total_buoyancy_force_n[1]
    } else {
        0.0
    };
    let hull_kg = if vessel.hull_mass_kg.is_finite() && vessel.hull_mass_kg > 0.0 {
        vessel.hull_mass_kg
    } else {
        0.0
    };
    let cargo_kg = (cargo_mass_g as f64) / 1_000.0;
    let total_weight_n = (hull_kg + cargo_kg) * STANDARD_GRAVITY_M_S2;
    let submerged_frac = if sample.submerged_fraction.is_finite() {
        sample.submerged_fraction.clamp(0.0, 1.0)
    } else {
        0.0
    };
    let submerged_fraction_pm = (submerged_frac * 1_000.0).round().clamp(0.0, 1_000.0) as u32;
    let buoyancy_n_int = buoy_y.floor().min(u64::MAX as f64) as u64;
    let total_weight_n_int = total_weight_n.ceil().min(u64::MAX as f64) as u64;

    // A seaworthy hull must displace water, stay below 95% submergence (freeboard reserve),
    // and provide at least 95% hydrostatic support for hull + cargo weight at equilibrium.
    let seaworthy = submerged_fraction_pm > 0
        && submerged_fraction_pm < 950
        && buoy_y >= total_weight_n * 0.95;

    VesselBuoyancyReport {
        vessel_id: vessel.vessel_id.clone(),
        buoyancy_n_int,
        total_weight_n_int,
        submerged_fraction_pm,
        seaworthy,
    }
}

/// Active binding proving a living captain holds a real 302A Helm port lease.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct HelmSeatBinding {
    pub vessel_id: String,
    pub captain_id: String,
    pub captain_status: CrewMemberStatus,
    pub lease: PortLease,
}

/// Scheduled maritime or overland guild trade route definition.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct TradeRoute {
    pub route_id: String,
    pub origin_port: String,
    pub destination_port: String,
    pub guild_id: String,
    pub base_transit_ticks: u64,
    pub bad_weather_delay_ticks: u64,
    pub freight_minor_per_unit: MinorCurrency,
    pub base_spoilage_bps: u32,
    pub storm_extra_spoilage_bps: u32,
}

/// Completed voyage receipt carrying buoyancy, helm lease, weather delay, freight, and custody transfer.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct VoyageReceipt {
    pub voyage_id: String,
    pub route_id: String,
    pub vessel_id: String,
    pub captain_id: String,
    pub helm_lease_id: u64,
    pub buoyancy_n_int: u64,
    pub submerged_fraction_pm: u32,
    pub lot_id: String,
    pub dispatched_qty: u64,
    pub spoiled_qty: u64,
    pub delivered_qty: u64,
    pub freight_minor: MinorCurrency,
    pub weather_delay_ticks: u64,
    pub departure_tick: u64,
    pub arrival_tick: u64,
    pub offline_settled: bool,
    pub transfer: Transfer,
}

/// Outcome of an idempotent offline voyage settlement attempt.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct OfflineVoyageOutcome {
    pub settled: bool,
    pub was_duplicate: bool,
    pub receipt: Option<VoyageReceipt>,
}

/// Deterministic ledger tracking maritime/trade route voyages with once-only offline settlement.
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct TradeRouteLedger {
    settled_voyages: BTreeSet<String>,
    completed_count: u64,
}

impl TradeRouteLedger {
    /// Create an empty trade route ledger.
    pub fn new() -> Self {
        Self::default()
    }

    /// Number of unique voyages completed.
    pub fn completed_count(&self) -> u64 {
        self.completed_count
    }

    /// Number of unique offline voyage settlement keys recorded.
    pub fn offline_settled_count(&self) -> usize {
        self.settled_voyages.len()
    }

    /// Dispatch a vessel along `route` with cargo `lot`, enforcing:
    /// 1. Real [`AtomicPortKind::Helm`] port + verified 302A [`PortLease`] in `lease_table`.
    /// 2. Living `Active` captain.
    /// 3. 208B [`evaluate_vessel_buoyancy`] seaworthiness and cargo weight ceiling.
    /// 4. Lot usability and deterministic bad-weather delay + spoilage accounting.
    #[allow(clippy::too_many_arguments)]
    pub fn dispatch_voyage(
        &mut self,
        voyage_id: impl Into<String>,
        route: &TradeRoute,
        vessel: &VesselSpec,
        helm: &HelmSeatBinding,
        lease_table: &mut LeaseTable,
        lot: &mut TrackedLot,
        transform: &RigidTransform,
        velocity: &RigidVelocity,
        fluid: &FluidSampleField,
        weather: &WeatherCondition,
        departure_tick: u64,
        destination_custodian_id: impl Into<String>,
        offline_settled: bool,
    ) -> Result<VoyageReceipt, TradeRouteError> {
        let voyage_id = voyage_id.into();
        if voyage_id.trim().is_empty() {
            return Err(TradeRouteError::EmptyVoyageId);
        }

        // 1. Real Helm port kind check.
        if vessel.helm_port_kind != AtomicPortKind::Helm {
            return Err(TradeRouteError::InvalidHelmPort {
                vessel_id: vessel.vessel_id.clone(),
                actual_kind: vessel.helm_port_kind.clone(),
            });
        }

        // 2. Captain liveness check.
        if helm.captain_status != CrewMemberStatus::Active {
            return Err(TradeRouteError::CaptainUnavailable {
                vessel_id: vessel.vessel_id.clone(),
                captain_id: helm.captain_id.clone(),
                status: helm.captain_status,
            });
        }

        // 3. Verify real 302A helm lease on the vessel's helm port.
        if helm.lease.port_id != vessel.helm_port_id {
            return Err(TradeRouteError::HelmLeaseRejected {
                vessel_id: vessel.vessel_id.clone(),
                reason: LeaseRejectReason::UnknownPort,
            });
        }
        lease_table
            .verify(
                helm.lease.lease_id,
                &helm.captain_id,
                vessel.helm_port_rev,
                departure_tick,
            )
            .map_err(|reason| TradeRouteError::HelmLeaseRejected {
                vessel_id: vessel.vessel_id.clone(),
                reason,
            })?;

        // 4. Validate cargo lot and payload mass.
        if let Err(reason) = lot.validate_usable(departure_tick) {
            return Err(TradeRouteError::CargoLotRejected {
                lot_id: lot.lot_id.clone(),
                reason,
            });
        }
        let cargo_mass_g = lot.total_weight_g();
        if cargo_mass_g > vessel.max_cargo_g {
            return Err(TradeRouteError::CargoOverweight {
                vessel_id: vessel.vessel_id.clone(),
                cargo_mass_g,
                max_cargo_g: vessel.max_cargo_g,
            });
        }

        // 5. Evaluate 208B buoyancy directly.
        let buoy = evaluate_vessel_buoyancy(vessel, cargo_mass_g, transform, velocity, fluid, 0.05);
        if !buoy.seaworthy {
            return Err(TradeRouteError::InsufficientBuoyancy {
                vessel_id: vessel.vessel_id.clone(),
                buoyancy_n_int: buoy.buoyancy_n_int,
                required_weight_n_int: buoy.total_weight_n_int,
                submerged_fraction_pm: buoy.submerged_fraction_pm,
            });
        }

        // 6. Apply weather delay and transit spoilage deterministically.
        let weather_delay_ticks = weather.delay_ticks(route.bad_weather_delay_ticks);
        let total_transit_ticks = route
            .base_transit_ticks
            .saturating_add(weather_delay_ticks);
        let arrival_tick = departure_tick.saturating_add(total_transit_ticks);

        let dispatched_qty = lot.qty;
        let effective_spoilage_bps = if weather.is_stormy() {
            route
                .base_spoilage_bps
                .saturating_add(route.storm_extra_spoilage_bps)
        } else {
            route.base_spoilage_bps
        };
        let spoiled_qty = compute_spoilage_g(dispatched_qty, effective_spoilage_bps).min(dispatched_qty);
        let delivered_qty = dispatched_qty.saturating_sub(spoiled_qty);

        if weather_delay_ticks > 0 {
            lot.apply_weather_exposure(weather, weather_delay_ticks);
        }
        lot.qty = delivered_qty;
        let from_custodian = lot.custodian_id.clone();
        let dest_custodian = destination_custodian_id.into();
        lot.custodian_id = dest_custodian.clone();
        lot.rev = lot.rev.saturating_add(1);

        let qty_i64 = i64::try_from(dispatched_qty).unwrap_or(i64::MAX);
        let freight_minor = route.freight_minor_per_unit.max(0).saturating_mul(qty_i64);

        self.completed_count = self.completed_count.saturating_add(1);

        let transfer = Transfer {
            lot: lot.lot_id.clone(),
            qty: delivered_qty,
            from: from_custodian,
            to: dest_custodian,
            reason: format!("voyage:{}:{}", route.route_id, voyage_id),
            rev: lot.rev,
        };

        Ok(VoyageReceipt {
            voyage_id,
            route_id: route.route_id.clone(),
            vessel_id: vessel.vessel_id.clone(),
            captain_id: helm.captain_id.clone(),
            helm_lease_id: helm.lease.lease_id,
            buoyancy_n_int: buoy.buoyancy_n_int,
            submerged_fraction_pm: buoy.submerged_fraction_pm,
            lot_id: lot.lot_id.clone(),
            dispatched_qty,
            spoiled_qty,
            delivered_qty,
            freight_minor,
            weather_delay_ticks,
            departure_tick,
            arrival_tick,
            offline_settled,
            transfer,
        })
    }

    /// Settle an offline/dormant voyage strictly once per `(route_id, voyage_id, cycle_id)`.
    #[allow(clippy::too_many_arguments)]
    pub fn settle_offline_voyage_once(
        &mut self,
        cycle_id: u64,
        voyage_id: impl Into<String>,
        route: &TradeRoute,
        vessel: &VesselSpec,
        helm: &HelmSeatBinding,
        lease_table: &mut LeaseTable,
        lot: &mut TrackedLot,
        transform: &RigidTransform,
        velocity: &RigidVelocity,
        fluid: &FluidSampleField,
        weather: &WeatherCondition,
        departure_tick: u64,
        destination_custodian_id: impl Into<String>,
    ) -> Result<OfflineVoyageOutcome, TradeRouteError> {
        let voyage_id = voyage_id.into();
        if voyage_id.trim().is_empty() {
            return Err(TradeRouteError::EmptyVoyageId);
        }
        let key = format!("{}:{}:{}", route.route_id, voyage_id, cycle_id);
        if self.settled_voyages.contains(&key) {
            return Ok(OfflineVoyageOutcome {
                settled: false,
                was_duplicate: true,
                receipt: None,
            });
        }
        let receipt = self.dispatch_voyage(
            voyage_id,
            route,
            vessel,
            helm,
            lease_table,
            lot,
            transform,
            velocity,
            fluid,
            weather,
            departure_tick,
            destination_custodian_id,
            true,
        )?;
        self.settled_voyages.insert(key);
        Ok(OfflineVoyageOutcome {
            settled: true,
            was_duplicate: false,
            receipt: Some(receipt),
        })
    }
}

use crate::settlements::{FacilityKind, SettlementWorld};
use crate::world_gen::atlas;
use std::cmp::Reverse;
use std::collections::{BTreeMap, BinaryHeap};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum FreightMode {
    Caravan,
    Shipping,
}

impl FreightMode {
    fn metres_per_day(self) -> u32 {
        match self {
            Self::Caravan => 4_000,
            Self::Shipping => 7_000,
        }
    }

    pub(crate) fn capacity(self) -> u32 {
        match self {
            Self::Caravan => 512,
            Self::Shipping => 2_048,
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct FreightCorridor {
    pub id: String,
    pub from: String,
    pub to: String,
    pub length_m: u32,
    pub mode: FreightMode,
    pub has_bridge: bool,
}

impl FreightCorridor {
    fn opposite(&self, node: &str) -> &str {
        if self.from == node {
            &self.to
        } else {
            &self.from
        }
    }
}

/// Authoritative world notifications keyed by the M2-05 corridor ID. Floods
/// and shipping closures lift on the given simulation day, before movement.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum FreightEvent {
    BridgeCollapsed(String),
    BridgeRepaired(String),
    RoadFlooded {
        corridor_id: String,
        reopen_day: u64,
    },
    ShippingClosed {
        corridor_id: String,
        reopen_day: u64,
    },
}

#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
struct CorridorConditions {
    bridge_collapsed: bool,
    reopen_day: u64,
}

#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct RegionalTransport {
    corridors: BTreeMap<String, FreightCorridor>,
    adjacent: BTreeMap<String, BTreeSet<String>>,
    ports: BTreeSet<String>,
    conditions: BTreeMap<String, CorridorConditions>,
}

impl RegionalTransport {
    pub fn from_settlements(world: &SettlementWorld) -> Self {
        let mut result = Self::default();
        for node in &world.network.nodes {
            result.adjacent.entry(node.id.clone()).or_default();
        }
        for corridor in &world.network.corridors {
            result.insert(FreightCorridor {
                id: corridor.id.clone(),
                from: corridor.from_id.clone(),
                to: corridor.to_id.clone(),
                length_m: (corridor.length_m.round() as u32).max(1),
                mode: FreightMode::Caravan,
                has_bridge: corridor.bridge_count > 0,
            });
        }
        let chart = atlas::atlas();
        let mut river_docks: BTreeMap<&str, Vec<(u32, &str)>> = BTreeMap::new();
        for settlement in &world.settlements {
            if settlement.facility_count(FacilityKind::Dock) == 0 {
                continue;
            }
            result.ports.insert(settlement.id.clone());
            for waterway in &settlement.layout.waterways {
                if let Some(river) = chart.river(&waterway.id) {
                    let point = river.project(waterway.bank_point[0], waterway.bank_point[1]);
                    river_docks
                        .entry(&waterway.id)
                        .or_default()
                        .push((point.s_m.round() as u32, &settlement.id));
                }
            }
        }
        for (river, mut docks) in river_docks {
            docks.sort_unstable();
            for pair in docks.windows(2) {
                let [(from_m, from), (to_m, to)] = pair else {
                    unreachable!()
                };
                result.add_shipping_lane(
                    &format!("shipping:{river}:{from}:{to}"),
                    from,
                    to,
                    (to_m - from_m).max(1),
                );
            }
        }
        result
    }

    /// Register a surveyed sea lane between docks in the resolved world. Length
    /// is the authored navigable length, including any coastal detour.
    pub fn add_shipping_lane(&mut self, id: &str, from: &str, to: &str, length_m: u32) -> bool {
        if id.trim().is_empty()
            || from == to
            || length_m == 0
            || self.corridors.contains_key(id)
            || !self.ports.contains(from)
            || !self.ports.contains(to)
        {
            return false;
        }
        self.insert(FreightCorridor {
            id: id.into(),
            from: from.into(),
            to: to.into(),
            length_m,
            mode: FreightMode::Shipping,
            has_bridge: false,
        });
        true
    }

    fn insert(&mut self, corridor: FreightCorridor) {
        for node in [&corridor.from, &corridor.to] {
            self.adjacent
                .entry(node.clone())
                .or_default()
                .insert(corridor.id.clone());
        }
        self.corridors.insert(corridor.id.clone(), corridor);
    }

    pub fn corridors(&self) -> &BTreeMap<String, FreightCorridor> {
        &self.corridors
    }

    pub(crate) fn apply_events(&mut self, day: u64, events: &[FreightEvent]) -> Result<(), String> {
        for event in events {
            let (id, mode, bridge, reopen) = match event {
                FreightEvent::BridgeCollapsed(id) | FreightEvent::BridgeRepaired(id) => {
                    (id, FreightMode::Caravan, true, None)
                }
                FreightEvent::RoadFlooded {
                    corridor_id,
                    reopen_day,
                } => (corridor_id, FreightMode::Caravan, false, Some(*reopen_day)),
                FreightEvent::ShippingClosed {
                    corridor_id,
                    reopen_day,
                } => (corridor_id, FreightMode::Shipping, false, Some(*reopen_day)),
            };
            if !self
                .corridors
                .get(id)
                .is_some_and(|edge| edge.mode == mode && (!bridge || edge.has_bridge))
                || reopen.is_some_and(|end| end <= day)
            {
                return Err(id.clone());
            }
        }
        self.conditions
            .retain(|_, condition| condition.bridge_collapsed || condition.reopen_day > day);
        for event in events {
            match event {
                FreightEvent::BridgeCollapsed(id) => {
                    self.conditions
                        .entry(id.clone())
                        .or_default()
                        .bridge_collapsed = true
                }
                FreightEvent::BridgeRepaired(id) => {
                    self.conditions
                        .entry(id.clone())
                        .or_default()
                        .bridge_collapsed = false
                }
                FreightEvent::RoadFlooded {
                    corridor_id,
                    reopen_day,
                }
                | FreightEvent::ShippingClosed {
                    corridor_id,
                    reopen_day,
                } => {
                    let condition = self.conditions.entry(corridor_id.clone()).or_default();
                    condition.reopen_day = condition.reopen_day.max(*reopen_day);
                }
            }
        }
        self.conditions
            .retain(|_, condition| condition.bridge_collapsed || condition.reopen_day > day);
        Ok(())
    }

    fn is_open(&self, id: &str, day: u64) -> bool {
        self.conditions
            .get(id)
            .is_none_or(|condition| !condition.bridge_collapsed && day >= condition.reopen_day)
    }

    pub fn shortest_corridors(
        &self,
        from: &str,
        to: &str,
        mode: FreightMode,
        day: u64,
    ) -> Option<Vec<String>> {
        if (mode == FreightMode::Shipping
            && (!self.ports.contains(from) || !self.ports.contains(to)))
            || !self.adjacent.contains_key(from)
            || !self.adjacent.contains_key(to)
        {
            return None;
        }
        let mut queue = BinaryHeap::from([Reverse((0_u64, from))]);
        let mut best = BTreeMap::from([(from, (0_u64, "", ""))]);
        while let Some(Reverse((distance, node))) = queue.pop() {
            if distance != best[node].0 {
                continue;
            }
            if node == to {
                let mut path = Vec::new();
                let mut cursor = node;
                while cursor != from {
                    let (_, previous, edge) = best[cursor];
                    path.push(edge.to_owned());
                    cursor = previous;
                }
                path.reverse();
                return Some(path);
            }
            for id in &self.adjacent[node] {
                let edge = &self.corridors[id];
                if edge.mode != mode || !self.is_open(id, day) {
                    continue;
                }
                let next = edge.opposite(node);
                let cost = distance + u64::from(edge.length_m);
                if best.get(next).is_none_or(|entry| cost < entry.0) {
                    best.insert(next, (cost, node, id.as_str()));
                    queue.push(Reverse((cost, next)));
                }
            }
        }
        None
    }

    pub(crate) fn move_cargo(&self, cargo: &mut RegionalCargo, day: u64) {
        let mut budget = cargo.mode.metres_per_day();
        let mut path = Vec::new().into_iter();
        cargo.waiting = false;
        while budget > 0 && cargo.at_node != cargo.destination {
            // If a failure occurs on the edge being traversed, retreat to the
            // last reached node before re-planning. Cargo remains in custody.
            if cargo
                .crossing
                .as_ref()
                .is_some_and(|leg| !self.is_open(&leg.corridor_id, day))
            {
                cargo.crossing = None;
            }
            if cargo.crossing.is_none() {
                let next = path.next().or_else(|| {
                    path = self
                        .shortest_corridors(&cargo.at_node, &cargo.destination, cargo.mode, day)?
                        .into_iter();
                    path.next()
                });
                let Some(corridor_id) = next else {
                    cargo.waiting = true;
                    return;
                };
                cargo.crossing = Some(FreightLeg {
                    remaining_m: self.corridors[&corridor_id].length_m,
                    corridor_id,
                });
            }
            let leg = cargo.crossing.as_mut().expect("cargo has a selected leg");
            let advance = budget.min(leg.remaining_m);
            leg.remaining_m -= advance;
            budget -= advance;
            if leg.remaining_m == 0 {
                cargo.at_node = self.corridors[&leg.corridor_id]
                    .opposite(&cargo.at_node)
                    .into();
                cargo.traversed.push(leg.corridor_id.clone());
                cargo.crossing = None;
            }
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct FreightLeg {
    pub corridor_id: String,
    pub remaining_m: u32,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RegionalCargo {
    pub id: u64,
    pub origin: String,
    pub destination: String,
    pub item_id: String,
    pub units: u32,
    pub mode: FreightMode,
    /// Most recent completed graph node, even while crossing an edge.
    pub at_node: String,
    pub crossing: Option<FreightLeg>,
    pub traversed: Vec<String>,
    pub waiting: bool,
}
