//! Integer-milligram mass-conserving water and liquid budget ledger (`205A`).
//!
//! All authoritative accounting is performed in exact `i64` milligrams so floating-point
//! drift is impossible. Every state transition preserves the strict invariant:
//! `initial_mg + external_source_mg + approved_conjure_mg
//!     == sum(mass_mg + ice_mg + vapor_mg) + in_transit_mg + drained_sink_mg`.

use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use thiserror::Error;

/// Default density in kg/m^3 for pure water at reference temperature.
pub const WATER_DENSITY_KG_M3: f32 = 1000.0;
/// Default density in kg/m^3 for oil.
pub const OIL_DENSITY_KG_M3: f32 = 850.0;
/// Default density in kg/m^3 for brine.
pub const BRINE_DENSITY_KG_M3: f32 = 1120.0;
/// Default density in kg/m^3 for molten rock/metal.
pub const MOLTEN_DENSITY_KG_M3: f32 = 2600.0;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum LiquidKind {
    #[serde(alias = "Water", alias = "WATER")]
    Water,
    #[serde(alias = "Oil", alias = "OIL")]
    Oil,
    #[serde(alias = "Brine", alias = "BRINE")]
    Brine,
    #[serde(alias = "Molten", alias = "MOLTEN", alias = "Magma", alias = "MAGMA")]
    Molten,
}

impl Default for LiquidKind {
    fn default() -> Self {
        Self::Water
    }
}

impl LiquidKind {
    pub fn default_density_kg_m3(self) -> f32 {
        match self {
            Self::Water => WATER_DENSITY_KG_M3,
            Self::Oil => OIL_DENSITY_KG_M3,
            Self::Brine => BRINE_DENSITY_KG_M3,
            Self::Molten => MOLTEN_DENSITY_KG_M3,
        }
    }

    pub fn as_str(self) -> &'static str {
        match self {
            Self::Water => "water",
            Self::Oil => "oil",
            Self::Brine => "brine",
            Self::Molten => "molten",
        }
    }

    pub fn from_str_loose(raw: &str) -> Option<Self> {
        match raw.trim().to_ascii_lowercase().as_str() {
            "water" => Some(Self::Water),
            "oil" => Some(Self::Oil),
            "brine" | "dye" => Some(Self::Brine),
            "molten" | "magma" | "lava" => Some(Self::Molten),
            _ => None,
        }
    }

    pub fn can_freeze(self) -> bool {
        matches!(self, Self::Water | Self::Brine)
    }
}

#[derive(Debug, Error, Clone, PartialEq, Eq)]
pub enum WaterBudgetError {
    #[error("store id cannot be empty")]
    EmptyStoreId,
    #[error("duplicate store id: {0}")]
    DuplicateStore(String),
    #[error("store not found: {0}")]
    StoreNotFound(String),
    #[error("invalid capacity mg: {0}")]
    InvalidCapacity(i64),
    #[error("invalid amount mg: {0}")]
    InvalidAmount(i64),
    #[error("initial mass {initial_mg} mg exceeds capacity {cap_mg} mg")]
    InitialMassExceedsCapacity { initial_mg: i64, cap_mg: i64 },
    #[error("incompatible liquid in store {store_id}: existing {existing:?}, incoming {incoming:?}")]
    IncompatibleLiquid {
        store_id: String,
        existing: LiquidKind,
        incoming: LiquidKind,
    },
    #[error("insufficient liquid in store {store_id}: available {available_mg} mg, requested {requested_mg} mg")]
    InsufficientLiquid {
        store_id: String,
        available_mg: i64,
        requested_mg: i64,
    },
    #[error("cannot transfer between identical store id: {0}")]
    SameStoreTransfer(String),
    #[error("ticket not found: {0}")]
    TicketNotFound(u64),
    #[error("invalid settlement for ticket {ticket_id}: accepted {accepted_mg} + spill {spill_mg} exceeds reserved {reserved_mg}")]
    InvalidSettlement {
        ticket_id: u64,
        reserved_mg: i64,
        accepted_mg: i64,
        spill_mg: i64,
    },
    #[error("phase change not supported for liquid kind {0:?}")]
    UnsupportedPhaseChange(LiquidKind),
    #[error("integer arithmetic overflow in {0}")]
    ArithmeticOverflow(&'static str),
    #[error("conservation violation: expected {expected_mg} mg, accounted {accounted_mg} mg")]
    ConservationViolation { expected_mg: i64, accounted_mg: i64 },
}

/// Authoritative integer-milligram fluid store for a basin, tank, bucket, or cavity.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WaterStore {
    pub id: String,
    pub kind: LiquidKind,
    pub mass_mg: i64,
    pub ice_mg: i64,
    pub vapor_mg: i64,
    pub energy_mj: i64,
    pub cap_mg: i64,
    pub rev: u64,
}

impl WaterStore {
    /// Construct an empty store (`mass_mg == 0`, `ice_mg == 0`, `vapor_mg == 0`).
    pub fn new(id: impl Into<String>, kind: LiquidKind, cap_mg: i64) -> Self {
        Self {
            id: id.into(),
            kind,
            mass_mg: 0,
            ice_mg: 0,
            vapor_mg: 0,
            energy_mj: 0,
            cap_mg,
            rev: 0,
        }
    }

    pub fn with_initial_mass_mg(mut self, mass_mg: i64) -> Self {
        self.mass_mg = mass_mg;
        self
    }

    pub fn with_energy_mj(mut self, energy_mj: i64) -> Self {
        self.energy_mj = energy_mj;
        self
    }

    pub fn total_mg(&self) -> i64 {
        self.mass_mg
            .saturating_add(self.ice_mg)
            .saturating_add(self.vapor_mg)
    }

    pub fn free_cap_mg(&self) -> i64 {
        self.cap_mg.saturating_sub(self.total_mg()).max(0)
    }

    pub fn is_empty(&self) -> bool {
        self.total_mg() == 0
    }
}

/// Reserved in-transit transfer ticket between two stores along an edge.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WaterTicket {
    pub ticket_id: u64,
    pub edge_id: String,
    pub from_store: String,
    pub to_store: String,
    pub kind: LiquidKind,
    pub reserved_mg: i64,
    pub tick: u64,
    pub settled: bool,
}

/// Receipt returned by [`WaterBudgetLedger::settle`].
/// Replaying settlement for an already-settled ticket returns `duplicate: true` with zero deltas.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SettleReceipt {
    pub ticket_id: u64,
    pub edge_id: String,
    pub from_store: String,
    pub to_store: String,
    pub accepted_mg: i64,
    pub spill_mg: i64,
    pub spill_to_neighbor_mg: i64,
    pub spill_to_sink_mg: i64,
    pub returned_mg: i64,
    pub spill_dest: Option<String>,
    pub duplicate: bool,
    pub conservation_error_mg: i64,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct InjectReceipt {
    pub store_id: String,
    pub accepted_mg: i64,
    pub spill_to_neighbor_mg: i64,
    pub spill_to_sink_mg: i64,
    pub conservation_error_mg: i64,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ResizeReceipt {
    pub store_id: String,
    pub new_cap_mg: i64,
    pub spilled_total_mg: i64,
    pub spill_to_neighbor_mg: i64,
    pub spill_to_sink_mg: i64,
    pub conservation_error_mg: i64,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WaterBudgetSummary {
    pub initial_mg: i64,
    pub external_source_mg: i64,
    pub approved_conjure_mg: i64,
    pub liquid_mg: i64,
    pub ice_mg: i64,
    pub vapor_mg: i64,
    pub in_transit_mg: i64,
    pub drained_sink_mg: i64,
    pub conservation_error_mg: i64,
    pub store_count: usize,
    pub active_ticket_count: usize,
    pub settled_ticket_count: usize,
}

/// Convert exact integer milligrams to display liters for a given density (kg/m^3).
///
/// Since 1 L = 1e-3 m^3, 1 L of fluid has mass `density_kg_m3 * 1000` mg.
pub fn mg_to_liters(mass_mg: i64, density_kg_m3: f32) -> f32 {
    if !density_kg_m3.is_finite() || density_kg_m3 <= 0.0 {
        return 0.0;
    }
    let mg_per_liter = (density_kg_m3 as f64) * 1000.0;
    ((mass_mg as f64) / mg_per_liter) as f32
}

/// Convert display liters to integer milligrams for a given density (kg/m^3).
pub fn liters_to_mg(liters: f32, density_kg_m3: f32) -> i64 {
    if !liters.is_finite() || !density_kg_m3.is_finite() || density_kg_m3 <= 0.0 {
        return 0;
    }
    let raw = (liters as f64) * (density_kg_m3 as f64) * 1000.0;
    if !raw.is_finite() {
        return 0;
    }
    let clamped = raw.clamp((i64::MIN / 2) as f64, (i64::MAX / 2) as f64);
    clamped.round() as i64
}

/// Authoritative integer-milligram ledger enforcing exact zero-error mass conservation.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WaterBudgetLedger {
    stores: BTreeMap<String, WaterStore>,
    tickets: BTreeMap<u64, WaterTicket>,
    settled_receipts: BTreeMap<u64, SettleReceipt>,
    next_ticket_id: u64,
    initial_mg: i64,
    external_source_mg: i64,
    approved_conjure_mg: i64,
    in_transit_mg: i64,
    drained_sink_mg: i64,
    explicit_overflow_sink_mg: i64,
    edge_residuals_mg: BTreeMap<String, f64>,
}

impl Default for WaterBudgetLedger {
    fn default() -> Self {
        Self::new()
    }
}

impl WaterBudgetLedger {
    pub fn new() -> Self {
        Self {
            stores: BTreeMap::new(),
            tickets: BTreeMap::new(),
            settled_receipts: BTreeMap::new(),
            next_ticket_id: 1,
            initial_mg: 0,
            external_source_mg: 0,
            approved_conjure_mg: 0,
            in_transit_mg: 0,
            drained_sink_mg: 0,
            explicit_overflow_sink_mg: 0,
            edge_residuals_mg: BTreeMap::new(),
        }
    }

    /// Register a new `WaterStore`. Initial mass is credited to `initial_mg`.
    pub fn register_store(&mut self, store: WaterStore) -> Result<(), WaterBudgetError> {
        if store.id.trim().is_empty() {
            return Err(WaterBudgetError::EmptyStoreId);
        }
        if store.cap_mg <= 0 {
            return Err(WaterBudgetError::InvalidCapacity(store.cap_mg));
        }
        if store.mass_mg < 0 {
            return Err(WaterBudgetError::InvalidAmount(store.mass_mg));
        }
        if store.ice_mg < 0 {
            return Err(WaterBudgetError::InvalidAmount(store.ice_mg));
        }
        if store.vapor_mg < 0 {
            return Err(WaterBudgetError::InvalidAmount(store.vapor_mg));
        }
        let total = checked_add3(store.mass_mg, store.ice_mg, store.vapor_mg, "store_total")?;
        if total > store.cap_mg {
            return Err(WaterBudgetError::InitialMassExceedsCapacity {
                initial_mg: total,
                cap_mg: store.cap_mg,
            });
        }
        if self.stores.contains_key(&store.id) {
            return Err(WaterBudgetError::DuplicateStore(store.id));
        }

        self.initial_mg = checked_add(self.initial_mg, total, "initial_mg")?;
        self.stores.insert(store.id.clone(), store);
        self.assert_conserved()?;
        Ok(())
    }

    pub fn get_store(&self, id: &str) -> Option<&WaterStore> {
        self.stores.get(id)
    }

    pub fn stores(&self) -> &BTreeMap<String, WaterStore> {
        &self.stores
    }

    pub fn get_ticket(&self, ticket_id: u64) -> Option<&WaterTicket> {
        self.tickets.get(&ticket_id)
    }

    /// Accumulate fractional milligram rounding residual along `edge_id` and return
    /// the whole integer milligrams ready to be transferred.
    pub fn quantize_edge_mg(&mut self, edge_id: &str, exact_mg: f64) -> i64 {
        if !exact_mg.is_finite() {
            return 0;
        }
        let entry = self
            .edge_residuals_mg
            .entry(edge_id.to_string())
            .or_insert(0.0);
        let combined = *entry + exact_mg;
        let whole = combined.trunc();
        let whole_i64 = whole.clamp((i64::MIN / 2) as f64, (i64::MAX / 2) as f64) as i64;
        *entry = combined - (whole_i64 as f64);
        whole_i64
    }

    /// Inject liquid from an external source into `store_id`.
    /// Rejects incompatible liquid kinds when the target store is non-empty.
    pub fn inject_external(
        &mut self,
        store_id: &str,
        kind: LiquidKind,
        amount_mg: i64,
        overflow_dest: Option<&str>,
    ) -> Result<InjectReceipt, WaterBudgetError> {
        self.inject_internal(store_id, kind, amount_mg, overflow_dest, false)
    }

    /// Inject liquid from an explicitly approved conjure source into `store_id`.
    pub fn inject_conjure(
        &mut self,
        store_id: &str,
        kind: LiquidKind,
        amount_mg: i64,
        overflow_dest: Option<&str>,
    ) -> Result<InjectReceipt, WaterBudgetError> {
        self.inject_internal(store_id, kind, amount_mg, overflow_dest, true)
    }

    fn inject_internal(
        &mut self,
        store_id: &str,
        kind: LiquidKind,
        amount_mg: i64,
        overflow_dest: Option<&str>,
        is_conjure: bool,
    ) -> Result<InjectReceipt, WaterBudgetError> {
        if amount_mg < 0 {
            return Err(WaterBudgetError::InvalidAmount(amount_mg));
        }
        let free_cap = {
            let store = self
                .stores
                .get(store_id)
                .ok_or_else(|| WaterBudgetError::StoreNotFound(store_id.to_string()))?;
            if !store.is_empty() && store.kind != kind {
                return Err(WaterBudgetError::IncompatibleLiquid {
                    store_id: store_id.to_string(),
                    existing: store.kind,
                    incoming: kind,
                });
            }
            store.free_cap_mg()
        };

        if amount_mg == 0 {
            return Ok(InjectReceipt {
                store_id: store_id.to_string(),
                accepted_mg: 0,
                spill_to_neighbor_mg: 0,
                spill_to_sink_mg: 0,
                conservation_error_mg: self.conservation_error_mg(),
            });
        }

        let accepted_mg = amount_mg.min(free_cap);
        let spill_mg = amount_mg - accepted_mg;

        if let Some(store) = self.stores.get_mut(store_id) {
            if store.is_empty() && accepted_mg > 0 {
                store.kind = kind;
            }
            store.mass_mg = checked_add(store.mass_mg, accepted_mg, "inject_mass")?;
            store.rev = store.rev.saturating_add(1);
        }

        if is_conjure {
            self.approved_conjure_mg =
                checked_add(self.approved_conjure_mg, amount_mg, "approved_conjure_mg")?;
        } else {
            self.external_source_mg =
                checked_add(self.external_source_mg, amount_mg, "external_source_mg")?;
        }

        let (spill_to_neighbor_mg, spill_to_sink_mg) =
            self.route_spill(kind, spill_mg, overflow_dest, Some(store_id))?;

        self.assert_conserved()?;
        Ok(InjectReceipt {
            store_id: store_id.to_string(),
            accepted_mg,
            spill_to_neighbor_mg,
            spill_to_sink_mg,
            conservation_error_mg: self.conservation_error_mg(),
        })
    }

    /// Reserve `amount_mg` from `from_id` into `in_transit_mg` bound for `to_id`.
    /// Rejects incompatible liquids, self-transfers, non-positive amounts, or insufficient mass.
    pub fn reserve(
        &mut self,
        edge_id: impl Into<String>,
        from_id: &str,
        to_id: &str,
        amount_mg: i64,
        tick: u64,
    ) -> Result<WaterTicket, WaterBudgetError> {
        if amount_mg <= 0 {
            return Err(WaterBudgetError::InvalidAmount(amount_mg));
        }
        if from_id == to_id {
            return Err(WaterBudgetError::SameStoreTransfer(from_id.to_string()));
        }

        let (from_kind, from_available) = {
            let src = self
                .stores
                .get(from_id)
                .ok_or_else(|| WaterBudgetError::StoreNotFound(from_id.to_string()))?;
            (src.kind, src.mass_mg)
        };

        {
            let dst = self
                .stores
                .get(to_id)
                .ok_or_else(|| WaterBudgetError::StoreNotFound(to_id.to_string()))?;
            if !dst.is_empty() && dst.kind != from_kind {
                return Err(WaterBudgetError::IncompatibleLiquid {
                    store_id: to_id.to_string(),
                    existing: dst.kind,
                    incoming: from_kind,
                });
            }
        }

        if from_available < amount_mg {
            return Err(WaterBudgetError::InsufficientLiquid {
                store_id: from_id.to_string(),
                available_mg: from_available,
                requested_mg: amount_mg,
            });
        }

        if let Some(src) = self.stores.get_mut(from_id) {
            src.mass_mg -= amount_mg;
            src.rev = src.rev.saturating_add(1);
        }
        self.in_transit_mg = checked_add(self.in_transit_mg, amount_mg, "in_transit_mg")?;

        let ticket_id = self.next_ticket_id;
        self.next_ticket_id = self.next_ticket_id.saturating_add(1);

        let ticket = WaterTicket {
            ticket_id,
            edge_id: edge_id.into(),
            from_store: from_id.to_string(),
            to_store: to_id.to_string(),
            kind: from_kind,
            reserved_mg: amount_mg,
            tick,
            settled: false,
        };
        self.tickets.insert(ticket_id, ticket.clone());
        self.assert_conserved()?;
        Ok(ticket)
    }

    /// Settle a reserved ticket into `to_store`, optional neighbor `spill_dest` or explicit sink,
    /// and return any unconsumed remainder to `from_store`.
    ///
    /// Duplicate settlement of an already-settled `ticket_id` is idempotent with zero mass delta.
    pub fn settle(
        &mut self,
        ticket_id: u64,
        accepted_mg: i64,
        spill_mg: i64,
        spill_dest: Option<&str>,
    ) -> Result<SettleReceipt, WaterBudgetError> {
        if let Some(prev) = self.settled_receipts.get(&ticket_id) {
            return Ok(SettleReceipt {
                ticket_id,
                edge_id: prev.edge_id.clone(),
                from_store: prev.from_store.clone(),
                to_store: prev.to_store.clone(),
                accepted_mg: 0,
                spill_mg: 0,
                spill_to_neighbor_mg: 0,
                spill_to_sink_mg: 0,
                returned_mg: 0,
                spill_dest: prev.spill_dest.clone(),
                duplicate: true,
                conservation_error_mg: self.conservation_error_mg(),
            });
        }

        let ticket = self
            .tickets
            .get(&ticket_id)
            .cloned()
            .ok_or(WaterBudgetError::TicketNotFound(ticket_id))?;

        if accepted_mg < 0 || spill_mg < 0 {
            return Err(WaterBudgetError::InvalidAmount(accepted_mg.min(spill_mg)));
        }
        let claimed = checked_add(accepted_mg, spill_mg, "settle_claimed")?;
        if claimed > ticket.reserved_mg {
            return Err(WaterBudgetError::InvalidSettlement {
                ticket_id,
                reserved_mg: ticket.reserved_mg,
                accepted_mg,
                spill_mg,
            });
        }

        // Check destination compatibility. If target became incompatible after reservation,
        // reject and immediately release the reservation back to source.
        let dst_check = {
            let dst = self
                .stores
                .get(&ticket.to_store)
                .ok_or_else(|| WaterBudgetError::StoreNotFound(ticket.to_store.clone()))?;
            if !dst.is_empty() && dst.kind != ticket.kind {
                Err(WaterBudgetError::IncompatibleLiquid {
                    store_id: ticket.to_store.clone(),
                    existing: dst.kind,
                    incoming: ticket.kind,
                })
            } else {
                Ok(dst.free_cap_mg())
            }
        };

        let dst_free = match dst_check {
            Ok(free) => free,
            Err(err) => {
                let _ = self.cancel_ticket(ticket_id);
                return Err(err);
            }
        };

        let actual_accepted = accepted_mg.min(dst_free);
        let cap_overflow = accepted_mg - actual_accepted;
        let total_spill = checked_add(spill_mg, cap_overflow, "total_spill")?;
        let returned_mg = ticket.reserved_mg - claimed;

        if let Some(dst) = self.stores.get_mut(&ticket.to_store) {
            if dst.is_empty() && actual_accepted > 0 {
                dst.kind = ticket.kind;
            }
            dst.mass_mg = checked_add(dst.mass_mg, actual_accepted, "dst_mass")?;
            dst.rev = dst.rev.saturating_add(1);
        }

        let (spill_to_neighbor_mg, spill_to_sink_mg) = self.route_spill(
            ticket.kind,
            total_spill,
            spill_dest,
            Some(&ticket.to_store),
        )?;

        if returned_mg > 0 {
            self.return_to_source(&ticket.from_store, ticket.kind, returned_mg)?;
        }

        self.in_transit_mg -= ticket.reserved_mg;
        if let Some(t) = self.tickets.get_mut(&ticket_id) {
            t.settled = true;
        }

        self.assert_conserved()?;

        let receipt = SettleReceipt {
            ticket_id,
            edge_id: ticket.edge_id,
            from_store: ticket.from_store,
            to_store: ticket.to_store,
            accepted_mg: actual_accepted,
            spill_mg: total_spill,
            spill_to_neighbor_mg,
            spill_to_sink_mg,
            returned_mg,
            spill_dest: spill_dest.map(|s| s.to_string()),
            duplicate: false,
            conservation_error_mg: self.conservation_error_mg(),
        };
        self.settled_receipts.insert(ticket_id, receipt.clone());
        Ok(receipt)
    }

    /// Cancel an unsettled ticket and immediately release its reserved mass back to `from_store`.
    /// Canceling an already-settled or already-canceled ticket returns `Ok(0)`.
    pub fn cancel_ticket(&mut self, ticket_id: u64) -> Result<i64, WaterBudgetError> {
        if self.settled_receipts.contains_key(&ticket_id) {
            return Ok(0);
        }
        let ticket = self
            .tickets
            .get(&ticket_id)
            .cloned()
            .ok_or(WaterBudgetError::TicketNotFound(ticket_id))?;
        if ticket.settled {
            return Ok(0);
        }

        let released = ticket.reserved_mg;
        self.return_to_source(&ticket.from_store, ticket.kind, released)?;
        self.in_transit_mg -= released;
        if let Some(t) = self.tickets.get_mut(&ticket_id) {
            t.settled = true;
        }

        self.assert_conserved()?;

        let receipt = SettleReceipt {
            ticket_id,
            edge_id: ticket.edge_id,
            from_store: ticket.from_store,
            to_store: ticket.to_store,
            accepted_mg: 0,
            spill_mg: 0,
            spill_to_neighbor_mg: 0,
            spill_to_sink_mg: 0,
            returned_mg: released,
            spill_dest: None,
            duplicate: false,
            conservation_error_mg: self.conservation_error_mg(),
        };
        self.settled_receipts.insert(ticket_id, receipt);
        Ok(released)
    }

    /// Freeze up to `amount_mg` of liquid into solid ice within `store_id` (mass conserved).
    pub fn freeze(&mut self, store_id: &str, amount_mg: i64) -> Result<i64, WaterBudgetError> {
        if amount_mg < 0 {
            return Err(WaterBudgetError::InvalidAmount(amount_mg));
        }
        let store = self
            .stores
            .get_mut(store_id)
            .ok_or_else(|| WaterBudgetError::StoreNotFound(store_id.to_string()))?;
        if !store.kind.can_freeze() {
            return Err(WaterBudgetError::UnsupportedPhaseChange(store.kind));
        }
        let frozen = amount_mg.min(store.mass_mg);
        store.mass_mg -= frozen;
        store.ice_mg = checked_add(store.ice_mg, frozen, "freeze_ice_mg")?;
        store.rev = store.rev.saturating_add(1);
        self.assert_conserved()?;
        Ok(frozen)
    }

    /// Thaw up to `amount_mg` of ice back into liquid within `store_id` (mass conserved).
    pub fn thaw(&mut self, store_id: &str, amount_mg: i64) -> Result<i64, WaterBudgetError> {
        if amount_mg < 0 {
            return Err(WaterBudgetError::InvalidAmount(amount_mg));
        }
        let store = self
            .stores
            .get_mut(store_id)
            .ok_or_else(|| WaterBudgetError::StoreNotFound(store_id.to_string()))?;
        let thawed = amount_mg.min(store.ice_mg);
        store.ice_mg -= thawed;
        store.mass_mg = checked_add(store.mass_mg, thawed, "thaw_mass_mg")?;
        store.rev = store.rev.saturating_add(1);
        self.assert_conserved()?;
        Ok(thawed)
    }

    /// Convert up to `amount_mg` of liquid into retained vapor inside `store_id`.
    pub fn evaporate_to_vapor(
        &mut self,
        store_id: &str,
        amount_mg: i64,
    ) -> Result<i64, WaterBudgetError> {
        if amount_mg < 0 {
            return Err(WaterBudgetError::InvalidAmount(amount_mg));
        }
        let store = self
            .stores
            .get_mut(store_id)
            .ok_or_else(|| WaterBudgetError::StoreNotFound(store_id.to_string()))?;
        let evap = amount_mg.min(store.mass_mg);
        store.mass_mg -= evap;
        store.vapor_mg = checked_add(store.vapor_mg, evap, "vapor_mg")?;
        store.rev = store.rev.saturating_add(1);
        self.assert_conserved()?;
        Ok(evap)
    }

    /// Drain or vent up to `amount_mg` of liquid out of `store_id` into `drained_sink_mg`.
    pub fn drain_to_sink(
        &mut self,
        store_id: &str,
        amount_mg: i64,
    ) -> Result<i64, WaterBudgetError> {
        if amount_mg < 0 {
            return Err(WaterBudgetError::InvalidAmount(amount_mg));
        }
        let drained = {
            let store = self
                .stores
                .get_mut(store_id)
                .ok_or_else(|| WaterBudgetError::StoreNotFound(store_id.to_string()))?;
            let d = amount_mg.min(store.mass_mg);
            store.mass_mg -= d;
            store.rev = store.rev.saturating_add(1);
            d
        };
        self.drained_sink_mg = checked_add(self.drained_sink_mg, drained, "drained_sink_mg")?;
        self.assert_conserved()?;
        Ok(drained)
    }

    /// Resize `store_id`'s capacity. If the store now exceeds `new_cap_mg`, excess mass
    /// automatically overflows into `overflow_dest` (a neighbor store) or into the explicit sink.
    pub fn resize_store_capacity(
        &mut self,
        store_id: &str,
        new_cap_mg: i64,
        overflow_dest: Option<&str>,
    ) -> Result<ResizeReceipt, WaterBudgetError> {
        if new_cap_mg < 0 {
            return Err(WaterBudgetError::InvalidCapacity(new_cap_mg));
        }
        let (kind, spilled_total_mg) = {
            let store = self
                .stores
                .get_mut(store_id)
                .ok_or_else(|| WaterBudgetError::StoreNotFound(store_id.to_string()))?;
            store.cap_mg = new_cap_mg;
            store.rev = store.rev.saturating_add(1);
            let excess = store.total_mg().saturating_sub(new_cap_mg);
            if excess > 0 {
                let mut rem = excess;
                let from_liquid = rem.min(store.mass_mg);
                store.mass_mg -= from_liquid;
                rem -= from_liquid;

                let from_vapor = rem.min(store.vapor_mg);
                store.vapor_mg -= from_vapor;
                rem -= from_vapor;

                let from_ice = rem.min(store.ice_mg);
                store.ice_mg -= from_ice;
                rem -= from_ice;

                (store.kind, excess - rem)
            } else {
                (store.kind, 0)
            }
        };

        let (spill_to_neighbor_mg, spill_to_sink_mg) =
            self.route_spill(kind, spilled_total_mg, overflow_dest, Some(store_id))?;

        self.assert_conserved()?;
        Ok(ResizeReceipt {
            store_id: store_id.to_string(),
            new_cap_mg,
            spilled_total_mg,
            spill_to_neighbor_mg,
            spill_to_sink_mg,
            conservation_error_mg: self.conservation_error_mg(),
        })
    }

    /// Record an explicit sink balance (used when importing an existing ledger's historical
    /// drained/evaporated/overflowed totals alongside `initial_mg` so conservation stays exact).
    pub fn record_historical_sink_mg(&mut self, amount_mg: i64) -> Result<(), WaterBudgetError> {
        if amount_mg < 0 {
            return Err(WaterBudgetError::InvalidAmount(amount_mg));
        }
        self.initial_mg = checked_add(self.initial_mg, amount_mg, "historical_initial_mg")?;
        self.drained_sink_mg =
            checked_add(self.drained_sink_mg, amount_mg, "historical_sink_mg")?;
        self.assert_conserved()?;
        Ok(())
    }

    fn return_to_source(
        &mut self,
        from_id: &str,
        kind: LiquidKind,
        amount_mg: i64,
    ) -> Result<(), WaterBudgetError> {
        if amount_mg <= 0 {
            return Ok(());
        }
        let overflow = if let Some(src) = self.stores.get_mut(from_id) {
            if src.is_empty() || src.kind == kind {
                if src.is_empty() {
                    src.kind = kind;
                }
                let accepted = amount_mg.min(src.free_cap_mg());
                src.mass_mg = checked_add(src.mass_mg, accepted, "return_mass")?;
                src.rev = src.rev.saturating_add(1);
                amount_mg - accepted
            } else {
                amount_mg
            }
        } else {
            amount_mg
        };

        if overflow > 0 {
            self.drained_sink_mg = checked_add(self.drained_sink_mg, overflow, "return_overflow")?;
            self.explicit_overflow_sink_mg =
                checked_add(self.explicit_overflow_sink_mg, overflow, "explicit_overflow")?;
        }
        Ok(())
    }

    fn route_spill(
        &mut self,
        kind: LiquidKind,
        spill_mg: i64,
        spill_dest: Option<&str>,
        exclude_store_id: Option<&str>,
    ) -> Result<(i64, i64), WaterBudgetError> {
        if spill_mg <= 0 {
            return Ok((0, 0));
        }
        let mut to_neighbor = 0i64;
        if let Some(dest_id) = spill_dest {
            if !dest_id.is_empty() && Some(dest_id) != exclude_store_id {
                if let Some(neighbor) = self.stores.get_mut(dest_id) {
                    if neighbor.is_empty() || neighbor.kind == kind {
                        let free = neighbor.free_cap_mg();
                        let accepted = spill_mg.min(free);
                        if accepted > 0 {
                            if neighbor.is_empty() {
                                neighbor.kind = kind;
                            }
                            neighbor.mass_mg =
                                checked_add(neighbor.mass_mg, accepted, "neighbor_spill")?;
                            neighbor.rev = neighbor.rev.saturating_add(1);
                            to_neighbor = accepted;
                        }
                    }
                }
            }
        }
        let to_sink = spill_mg - to_neighbor;
        if to_sink > 0 {
            self.drained_sink_mg = checked_add(self.drained_sink_mg, to_sink, "spill_sink")?;
            self.explicit_overflow_sink_mg =
                checked_add(self.explicit_overflow_sink_mg, to_sink, "explicit_overflow")?;
        }
        Ok((to_neighbor, to_sink))
    }

    pub fn initial_mg(&self) -> i64 {
        self.initial_mg
    }

    pub fn external_source_mg(&self) -> i64 {
        self.external_source_mg
    }

    pub fn approved_conjure_mg(&self) -> i64 {
        self.approved_conjure_mg
    }

    pub fn in_transit_mg(&self) -> i64 {
        self.in_transit_mg
    }

    pub fn drained_sink_mg(&self) -> i64 {
        self.drained_sink_mg
    }

    pub fn explicit_overflow_sink_mg(&self) -> i64 {
        self.explicit_overflow_sink_mg
    }

    pub fn total_liquid_mg(&self) -> i64 {
        self.stores.values().map(|s| s.mass_mg).sum()
    }

    pub fn total_ice_mg(&self) -> i64 {
        self.stores.values().map(|s| s.ice_mg).sum()
    }

    pub fn total_vapor_mg(&self) -> i64 {
        self.stores.values().map(|s| s.vapor_mg).sum()
    }

    /// Total contained mass across all stores (`liquid + ice + vapor`) in exact integer milligrams.
    pub fn total_contained_mg(&self) -> i64 {
        self.total_liquid_mg()
            .saturating_add(self.total_ice_mg())
            .saturating_add(self.total_vapor_mg())
    }

    /// Returns `true` when exact integer-milligram mass conservation holds with zero error.
    pub fn is_conserved(&self) -> bool {
        self.conservation_error_mg() == 0
    }

    pub fn expected_total_mg(&self) -> i64 {
        self.initial_mg
            .saturating_add(self.external_source_mg)
            .saturating_add(self.approved_conjure_mg)
    }

    pub fn accounted_total_mg(&self) -> i64 {
        self.total_liquid_mg()
            .saturating_add(self.total_ice_mg())
            .saturating_add(self.total_vapor_mg())
            .saturating_add(self.in_transit_mg)
            .saturating_add(self.drained_sink_mg)
    }

    /// Exact integer-milligram conservation discrepancy (`accounted - expected`).
    /// Must strictly equal `0` after every valid operation.
    pub fn conservation_error_mg(&self) -> i64 {
        self.accounted_total_mg() - self.expected_total_mg()
    }

    pub fn assert_conserved(&self) -> Result<(), WaterBudgetError> {
        let expected_mg = self.expected_total_mg();
        let accounted_mg = self.accounted_total_mg();
        if expected_mg != accounted_mg {
            return Err(WaterBudgetError::ConservationViolation {
                expected_mg,
                accounted_mg,
            });
        }
        Ok(())
    }

    pub fn summary(&self) -> WaterBudgetSummary {
        let active_ticket_count = self.tickets.values().filter(|t| !t.settled).count();
        WaterBudgetSummary {
            initial_mg: self.initial_mg,
            external_source_mg: self.external_source_mg,
            approved_conjure_mg: self.approved_conjure_mg,
            liquid_mg: self.total_liquid_mg(),
            ice_mg: self.total_ice_mg(),
            vapor_mg: self.total_vapor_mg(),
            in_transit_mg: self.in_transit_mg,
            drained_sink_mg: self.drained_sink_mg,
            conservation_error_mg: self.conservation_error_mg(),
            store_count: self.stores.len(),
            active_ticket_count,
            settled_ticket_count: self.settled_receipts.len(),
        }
    }

    pub fn summary_json(&self) -> String {
        serde_json::to_string(&self.summary()).unwrap_or_else(|_| "{}".to_string())
    }
}

fn checked_add(a: i64, b: i64, ctx: &'static str) -> Result<i64, WaterBudgetError> {
    a.checked_add(b)
        .ok_or(WaterBudgetError::ArithmeticOverflow(ctx))
}

fn checked_add3(a: i64, b: i64, c: i64, ctx: &'static str) -> Result<i64, WaterBudgetError> {
    let ab = checked_add(a, b, ctx)?;
    checked_add(ab, c, ctx)
}

impl WaterBudgetLedger {
    /// Immediate transfer between live stores. Unaccepted mass stays at the source.
    /// Use tickets when fluid is actually in transit between simulation steps.
    pub fn move_liquid(
        &mut self,
        from: &str,
        to: &str,
        requested_mg: i64,
    ) -> Result<i64, WaterBudgetError> {
        if requested_mg < 0 {
            return Err(WaterBudgetError::InvalidAmount(requested_mg));
        }
        if from == to {
            return Err(WaterBudgetError::SameStoreTransfer(from.into()));
        }
        let source = self
            .stores
            .get(from)
            .ok_or_else(|| WaterBudgetError::StoreNotFound(from.into()))?;
        let target = self
            .stores
            .get(to)
            .ok_or_else(|| WaterBudgetError::StoreNotFound(to.into()))?;
        let moved = requested_mg.min(source.mass_mg).min(target.free_cap_mg());
        if moved == 0 {
            return Ok(0);
        }
        let kind = source.kind;
        if !target.is_empty() && target.kind != kind {
            return Err(WaterBudgetError::IncompatibleLiquid {
                store_id: to.into(),
                existing: target.kind,
                incoming: kind,
            });
        }

        let source = self.stores.get_mut(from).expect("validated source");
        source.mass_mg -= moved;
        source.rev = source.rev.saturating_add(1);
        let target = self.stores.get_mut(to).expect("validated destination");
        target.kind = kind;
        target.mass_mg += moved;
        target.rev = target.rev.saturating_add(1);
        Ok(moved)
    }

    /// Exact and overflow-safe validation at a transaction or checkpoint boundary.
    pub fn validate_exact_mass(&self) -> Result<(), WaterBudgetError> {
        let mut accounted = i128::from(self.in_transit_mg) + i128::from(self.drained_sink_mg);
        for store in self.stores.values() {
            let phases = [store.mass_mg, store.ice_mg, store.vapor_mg];
            if let Some(&negative) = phases.iter().find(|&&mass| mass < 0) {
                return Err(WaterBudgetError::InvalidAmount(negative));
            }
            let total: i128 = phases.into_iter().map(i128::from).sum();
            if total > i128::from(store.cap_mg) || store.cap_mg <= 0 {
                return Err(WaterBudgetError::InvalidCapacity(store.cap_mg));
            }
            accounted += total;
        }
        let counters = [
            self.initial_mg,
            self.external_source_mg,
            self.approved_conjure_mg,
            self.in_transit_mg,
            self.drained_sink_mg,
            self.explicit_overflow_sink_mg,
        ];
        if let Some(&negative) = counters.iter().find(|&&mass| mass < 0) {
            return Err(WaterBudgetError::InvalidAmount(negative));
        }
        let expected = i128::from(self.initial_mg)
            + i128::from(self.external_source_mg)
            + i128::from(self.approved_conjure_mg);
        let expected_mg = i64::try_from(expected)
            .map_err(|_| WaterBudgetError::ArithmeticOverflow("expected total"))?;
        let accounted_mg = i64::try_from(accounted)
            .map_err(|_| WaterBudgetError::ArithmeticOverflow("accounted total"))?;
        if expected_mg != accounted_mg {
            return Err(WaterBudgetError::ConservationViolation {
                expected_mg,
                accounted_mg,
            });
        }
        Ok(())
    }

    /// Check the representable lifetime mass before adding boundary water.
    pub(crate) fn check_source_capacity(&self, amount_mg: i64) -> Result<(), WaterBudgetError> {
        if amount_mg < 0 {
            return Err(WaterBudgetError::InvalidAmount(amount_mg));
        }
        checked_add(self.expected_total_mg(), amount_mg, "lifetime mass").map(|_| ())
    }
}
