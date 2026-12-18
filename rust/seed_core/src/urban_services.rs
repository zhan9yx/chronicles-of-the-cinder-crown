use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum ServiceKind {
    Customs,
    MarketSupply,
    HydroPower,
    GuildAssay,
    SecurityWatch,
    CivicGovernance,
    WaterSupply,
    EvacuationShelter,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum ShiftPeriod {
    Dawn,
    Day,
    Dusk,
    NightCurfew,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ServiceFacility {
    pub id: String,
    pub landmark_id: String,
    pub zone_id: String,
    pub kind: ServiceKind,
    pub radius_m: u32,
    pub capacity: u32,
    pub current_load: u32,
    pub active_shifts: Vec<ShiftPeriod>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct DistrictDemand {
    pub zone_id: String,
    pub population: u32,
    pub freight_tonnes: u32,
    pub emergency_evac_needed: bool,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct DispatchOrder {
    pub facility_id: String,
    pub landmark_id: String,
    pub target_zone: String,
    pub kind: ServiceKind,
    pub assigned_units: u32,
    pub priority: u8,
    pub shift: ShiftPeriod,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct UrbanServiceScheduler {
    pub facilities: BTreeMap<String, ServiceFacility>,
}

impl UrbanServiceScheduler {
    /// Grounded in `pilot_port_hydro_megacity` 406A service radii (`L06..L20`).
    pub fn pilot_default() -> Self {
        let mut facilities = BTreeMap::new();
        let all_day = vec![ShiftPeriod::Dawn, ShiftPeriod::Day, ShiftPeriod::Dusk];
        let all_24h = vec![
            ShiftPeriod::Dawn,
            ShiftPeriod::Day,
            ShiftPeriod::Dusk,
            ShiftPeriod::NightCurfew,
        ];

        let defs = [
            ("svc_customs", "L06", "Zone B", ServiceKind::Customs, 420, 120, all_day.clone()),
            ("svc_market_supply", "L07", "Zone B", ServiceKind::MarketSupply, 380, 160, all_day.clone()),
            ("svc_hydro_mills", "L08", "Zone C", ServiceKind::HydroPower, 450, 140, all_24h.clone()),
            ("svc_guild_assay", "L13", "Zone D", ServiceKind::GuildAssay, 460, 100, all_day),
            ("svc_inner_watch", "L15", "Zone E", ServiceKind::SecurityWatch, 420, 200, all_24h.clone()),
            ("svc_civic_hall", "L17", "Zone F", ServiceKind::CivicGovernance, 520, 300, all_24h.clone()),
            ("svc_high_reservoir", "L19", "Zone F", ServiceKind::WaterSupply, 750, 400, all_24h.clone()),
            ("svc_keep_shelter", "L20", "Zone F", ServiceKind::EvacuationShelter, 900, 500, all_24h),
        ];

        for (id, lm, zone, kind, radius_m, capacity, active_shifts) in defs {
            facilities.insert(
                id.to_string(),
                ServiceFacility {
                    id: id.to_string(),
                    landmark_id: lm.to_string(),
                    zone_id: zone.to_string(),
                    kind,
                    radius_m,
                    capacity,
                    current_load: 0,
                    active_shifts,
                },
            );
        }

        Self { facilities }
    }

    pub fn schedule_shifts(
        &mut self,
        shift: ShiftPeriod,
        demands: &[DistrictDemand],
    ) -> Vec<DispatchOrder> {
        for fac in self.facilities.values_mut() {
            fac.current_load = 0;
        }

        let mut orders = Vec::new();

        for demand in demands {
            // Emergency evacuation takes highest priority (priority 1)
            if demand.emergency_evac_needed {
                if let Some(shelter) = self
                    .facilities
                    .values_mut()
                    .find(|f| f.kind == ServiceKind::EvacuationShelter && f.active_shifts.contains(&shift))
                {
                    let avail = shelter.capacity.saturating_sub(shelter.current_load);
                    let assigned = demand.population.min(avail);
                    shelter.current_load = shelter.current_load.saturating_add(assigned);
                    orders.push(DispatchOrder {
                        facility_id: shelter.id.clone(),
                        landmark_id: shelter.landmark_id.clone(),
                        target_zone: demand.zone_id.clone(),
                        kind: ServiceKind::EvacuationShelter,
                        assigned_units: assigned,
                        priority: 1,
                        shift,
                    });
                }
            }

            // Freight unloading & market supply (suspended during NightCurfew)
            if demand.freight_tonnes > 0 && shift != ShiftPeriod::NightCurfew {
                if let Some(supply) = self
                    .facilities
                    .values_mut()
                    .find(|f| f.kind == ServiceKind::MarketSupply && f.active_shifts.contains(&shift))
                {
                    let avail = supply.capacity.saturating_sub(supply.current_load);
                    let assigned = demand.freight_tonnes.min(avail);
                    supply.current_load = supply.current_load.saturating_add(assigned);
                    orders.push(DispatchOrder {
                        facility_id: supply.id.clone(),
                        landmark_id: supply.landmark_id.clone(),
                        target_zone: demand.zone_id.clone(),
                        kind: ServiceKind::MarketSupply,
                        assigned_units: assigned,
                        priority: 2,
                        shift,
                    });
                }
            }

            // Security watch active 24h, heightened during NightCurfew
            if let Some(watch) = self
                .facilities
                .values_mut()
                .find(|f| f.kind == ServiceKind::SecurityWatch && f.active_shifts.contains(&shift))
            {
                let needed = if shift == ShiftPeriod::NightCurfew {
                    (demand.population / 10).max(10)
                } else {
                    (demand.population / 25).max(4)
                };
                let avail = watch.capacity.saturating_sub(watch.current_load);
                let assigned = needed.min(avail);
                if assigned > 0 {
                    watch.current_load = watch.current_load.saturating_add(assigned);
                    orders.push(DispatchOrder {
                        facility_id: watch.id.clone(),
                        landmark_id: watch.landmark_id.clone(),
                        target_zone: demand.zone_id.clone(),
                        kind: ServiceKind::SecurityWatch,
                        assigned_units: assigned,
                        priority: if shift == ShiftPeriod::NightCurfew { 1 } else { 3 },
                        shift,
                    });
                }
            }
        }

        orders.sort_by(|a, b| {
            a.priority
                .cmp(&b.priority)
                .then_with(|| a.target_zone.cmp(&b.target_zone))
                .then_with(|| a.facility_id.cmp(&b.facility_id))
        });
        orders
    }

    pub fn plan_evacuation(
        &mut self,
        hazard_zone: &str,
        evacuees: u32,
        shift: ShiftPeriod,
    ) -> Result<Vec<DispatchOrder>, String> {
        let mut remaining = evacuees;
        let mut orders = Vec::new();

        for fac in self.facilities.values_mut() {
            if remaining == 0 {
                break;
            }
            if fac.zone_id == hazard_zone {
                continue;
            }
            if !matches!(
                fac.kind,
                ServiceKind::EvacuationShelter | ServiceKind::CivicGovernance
            ) {
                continue;
            }
            let avail = fac.capacity.saturating_sub(fac.current_load);
            if avail == 0 {
                continue;
            }
            let take = remaining.min(avail);
            fac.current_load = fac.current_load.saturating_add(take);
            remaining = remaining.saturating_sub(take);
            orders.push(DispatchOrder {
                facility_id: fac.id.clone(),
                landmark_id: fac.landmark_id.clone(),
                target_zone: hazard_zone.to_string(),
                kind: fac.kind,
                assigned_units: take,
                priority: 1,
                shift,
            });
        }

        if remaining > 0 {
            return Err(format!("insufficient_shelter_capacity_shortfall_{remaining}"));
        }
        Ok(orders)
    }

    pub fn utilization_pct(&self, facility_id: &str) -> Option<u32> {
        let fac = self.facilities.get(facility_id)?;
        if fac.capacity == 0 {
            return Some(0);
        }
        Some(((u64::from(fac.current_load) * 100) / u64::from(fac.capacity)) as u32)
    }
}
