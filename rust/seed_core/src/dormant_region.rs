//! Dormant region progression ledger with strict zero-day long-rest idempotency.

use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;

/// Daily increment applied to supply pressure when a region remains dormant.
pub const DAILY_SUPPLY_PRESSURE_STEP: f32 = 0.12;

/// Daily increment applied to camp hunger when a region remains dormant.
pub const DAILY_CAMP_HUNGER_STEP: f32 = 0.15;

/// Tracked dormancy metrics for an unloaded or background region.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct DormantRegionState {
    pub region_id: String,
    pub last_active_tick: u64,
    pub supply_pressure01: f32,
    pub camp_hunger01: f32,
    pub days_elapsed: u64,
}

impl DormantRegionState {
    /// Construct a fresh baseline dormant state for `region_id`.
    pub fn new(region_id: impl Into<String>, last_active_tick: u64) -> Self {
        Self {
            region_id: region_id.into(),
            last_active_tick,
            supply_pressure01: 0.0,
            camp_hunger01: 0.0,
            days_elapsed: 0,
        }
    }
}

/// Deterministic ledger managing off-screen region aging during long rests or elapsed ticks.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
pub struct DormantRegionLedger {
    regions: BTreeMap<String, DormantRegionState>,
}

impl DormantRegionLedger {
    /// Create an empty dormant region ledger.
    pub fn new() -> Self {
        Self::default()
    }

    /// Register or overwrite a dormant region state.
    pub fn register_region(&mut self, state: DormantRegionState) {
        self.regions.insert(state.region_id.clone(), state);
    }

    /// Inspect a dormant region's current state.
    pub fn get_region(&self, region_id: &str) -> Option<&DormantRegionState> {
        self.regions.get(region_id)
    }

    /// Inspect all tracked dormant regions in deterministic ID order.
    pub fn regions(&self) -> &BTreeMap<String, DormantRegionState> {
        &self.regions
    }

    /// Advance a dormant region across `days` of long rest.
    ///
    /// **Zero-day idempotency guarantee**: when `days == 0`, this method performs
    /// strictly zero mutations and does not even allocate a missing region entry.
    pub fn on_long_rest(&mut self, region_id: &str, days: u64) -> Option<&DormantRegionState> {
        if days == 0 {
            return self.regions.get(region_id);
        }

        let entry = self
            .regions
            .entry(region_id.to_string())
            .or_insert_with(|| DormantRegionState::new(region_id, 0));

        apply_elapsed_days(entry, days);
        Some(entry)
    }

    /// Advance a dormant region by `delta_ticks` using `ticks_per_day` to compute
    /// crossed calendar days. When `delta_ticks == 0`, no state is mutated.
    pub fn advance_ticks(
        &mut self,
        region_id: &str,
        delta_ticks: u64,
        ticks_per_day: u64,
    ) -> Option<&DormantRegionState> {
        if delta_ticks == 0 {
            return self.regions.get(region_id);
        }

        let tpd = ticks_per_day.max(1);
        let entry = self
            .regions
            .entry(region_id.to_string())
            .or_insert_with(|| DormantRegionState::new(region_id, 0));

        let prev_day = entry.last_active_tick / tpd;
        entry.last_active_tick = entry.last_active_tick.saturating_add(delta_ticks);
        let new_day = entry.last_active_tick / tpd;
        let crossed_days = new_day.saturating_sub(prev_day);

        if crossed_days > 0 {
            apply_elapsed_days(entry, crossed_days);
        }

        Some(entry)
    }
}

fn apply_elapsed_days(state: &mut DormantRegionState, days: u64) {
    state.days_elapsed = state.days_elapsed.saturating_add(days);
    let days_f = days as f32;
    state.supply_pressure01 =
        (state.supply_pressure01 + DAILY_SUPPLY_PRESSURE_STEP * days_f).clamp(0.0, 1.0);
    state.camp_hunger01 =
        (state.camp_hunger01 + DAILY_CAMP_HUNGER_STEP * days_f).clamp(0.0, 1.0);
}
