//! Dormant region progression ledger with strict zero-day long-rest idempotency
//! and boundary-preserving dormant aggregation.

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

/// Exact state delta returned by [`DormantRegionState::rest_days`],
/// [`DormantRegionState::advance_dormant`], [`DormantRegionLedger::rest_days`],
/// and [`DormantRegionLedger::advance_dormant`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct DormantDelta {
    pub region_id: String,
    pub days_applied: u64,
    pub supply_pressure_delta: f32,
    pub camp_hunger_delta: f32,
    pub crossed_day_boundaries: Vec<u64>,
}

impl DormantDelta {
    /// Construct an exact zero-delta record for idempotent zero-day / zero-tick calls.
    pub fn zero(region_id: impl Into<String>) -> Self {
        Self {
            region_id: region_id.into(),
            days_applied: 0,
            supply_pressure_delta: 0.0,
            camp_hunger_delta: 0.0,
            crossed_day_boundaries: Vec::new(),
        }
    }

    /// Returns `true` when zero days and zero metric deltas were applied.
    pub fn is_zero(&self) -> bool {
        self.days_applied == 0
            && self.supply_pressure_delta == 0.0
            && self.camp_hunger_delta == 0.0
            && self.crossed_day_boundaries.is_empty()
    }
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

    /// Advance this dormant region across `days` of rest.
    ///
    /// **Zero-day idempotency guarantee**: `rest_days(0)` performs strictly zero
    /// state mutation and returns [`DormantDelta::zero`].
    pub fn rest_days(&mut self, days: u64) -> DormantDelta {
        if days == 0 {
            return DormantDelta::zero(self.region_id.clone());
        }

        let prev_supply = self.supply_pressure01;
        let prev_hunger = self.camp_hunger01;
        let prev_days = self.days_elapsed;

        apply_elapsed_days(self, days);

        let mut crossed_day_boundaries = Vec::new();
        for step in 1..=days {
            crossed_day_boundaries.push(prev_days.saturating_add(step));
        }

        DormantDelta {
            region_id: self.region_id.clone(),
            days_applied: days,
            supply_pressure_delta: self.supply_pressure01 - prev_supply,
            camp_hunger_delta: self.camp_hunger01 - prev_hunger,
            crossed_day_boundaries,
        }
    }

    /// Advance this dormant region by `delta_ticks` using `ticks_per_day` to detect
    /// every crossed day boundary without skipping.
    ///
    /// **Zero-tick idempotency guarantee**: `advance_dormant(0, _)` performs strictly
    /// zero state mutation and returns [`DormantDelta::zero`].
    pub fn advance_dormant(&mut self, delta_ticks: u64, ticks_per_day: u64) -> DormantDelta {
        if delta_ticks == 0 {
            return DormantDelta::zero(self.region_id.clone());
        }

        let tpd = ticks_per_day.max(1);
        let prev_supply = self.supply_pressure01;
        let prev_hunger = self.camp_hunger01;
        let prev_day = self.last_active_tick / tpd;

        self.last_active_tick = self.last_active_tick.saturating_add(delta_ticks);
        let new_day = self.last_active_tick / tpd;
        let crossed_days = new_day.saturating_sub(prev_day);

        let mut crossed_day_boundaries = Vec::new();
        if crossed_days > 0 {
            apply_elapsed_days(self, crossed_days);
            for step in 1..=crossed_days {
                crossed_day_boundaries.push(prev_day.saturating_add(step));
            }
        }

        DormantDelta {
            region_id: self.region_id.clone(),
            days_applied: crossed_days,
            supply_pressure_delta: self.supply_pressure01 - prev_supply,
            camp_hunger_delta: self.camp_hunger01 - prev_hunger,
            crossed_day_boundaries,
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

    /// Advance a dormant region by `days` of rest and return the exact [`DormantDelta`].
    ///
    /// **Zero-day idempotency guarantee**: `rest_days(region_id, 0)` performs strictly
    /// zero state mutation, allocates nothing, and returns [`DormantDelta::zero`].
    pub fn rest_days(&mut self, region_id: &str, days: u64) -> DormantDelta {
        if days == 0 {
            return DormantDelta::zero(region_id);
        }

        let entry = self
            .regions
            .entry(region_id.to_string())
            .or_insert_with(|| DormantRegionState::new(region_id, 0));

        entry.rest_days(days)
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

    /// Advance a dormant region by `delta_ticks` and return the exact [`DormantDelta`]
    /// including every crossed day boundary index.
    ///
    /// **Zero-tick idempotency guarantee**: `advance_dormant(region_id, 0, _)` performs
    /// strictly zero state mutation, allocates nothing, and returns [`DormantDelta::zero`].
    pub fn advance_dormant(
        &mut self,
        region_id: &str,
        delta_ticks: u64,
        ticks_per_day: u64,
    ) -> DormantDelta {
        if delta_ticks == 0 {
            return DormantDelta::zero(region_id);
        }

        let entry = self
            .regions
            .entry(region_id.to_string())
            .or_insert_with(|| DormantRegionState::new(region_id, 0));

        entry.advance_dormant(delta_ticks, ticks_per_day)
    }

    /// Advance all currently registered dormant regions by `delta_ticks` in deterministic
    /// `BTreeMap` region ID order. Returns an empty vector with zero mutations when
    /// `delta_ticks == 0`.
    pub fn advance_all_dormant(
        &mut self,
        delta_ticks: u64,
        ticks_per_day: u64,
    ) -> Vec<DormantDelta> {
        if delta_ticks == 0 {
            return Vec::new();
        }

        let mut deltas = Vec::with_capacity(self.regions.len());
        for state in self.regions.values_mut() {
            deltas.push(state.advance_dormant(delta_ticks, ticks_per_day));
        }
        deltas
    }
}

fn apply_elapsed_days(state: &mut DormantRegionState, days: u64) {
    state.days_elapsed = state.days_elapsed.saturating_add(days);
    // Preserve the one-day rounding path. Both bounded meters saturate
    // within nine days, so this costs the same for a week or a century.
    for _ in 0..days.min(9) {
        state.supply_pressure01 =
            (state.supply_pressure01 + DAILY_SUPPLY_PRESSURE_STEP).clamp(0.0, 1.0);
        state.camp_hunger01 = (state.camp_hunger01 + DAILY_CAMP_HUNGER_STEP).clamp(0.0, 1.0);
    }
}

/// Persisted summary shared by active stepping and dormant catch-up.
/// Totals are cumulative; the journal retains the newest 128 causal events.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct SocietyJournal {
    pub totals: BTreeMap<SocietyEventKind, u64>,
    pub recent: std::collections::VecDeque<SocietyEvent>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SocietyEventKind {
    WorldInput,
    Restock,
    Production,
    Rumor,
    FactionDrift,
    Departure,
    Arrival,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SocietyEvent {
    pub minute: u64,
    pub kind: SocietyEventKind,
    pub subject: String,
    pub detail: String,
    pub quantity: u64,
}

impl SocietyJournal {
    pub fn record(&mut self, event: SocietyEvent) {
        let total = self.totals.entry(event.kind).or_default();
        *total = total.saturating_add(event.quantity);
        if self.recent.len() >= 128 {
            self.recent.pop_front();
        }
        self.recent.push_back(event);
    }
}

/// Next canonical boundary after the current minute, limited only by the
/// caller's horizon and the next already-ingested external input.
pub(crate) fn next_society_boundary(now: u64, target: u64, next_input: Option<u64>) -> u64 {
    use crate::daily_jobs::SOCIETY_MINUTES_PER_HOUR as HOUR;
    let next_hour = now.saturating_add(HOUR - now % HOUR);
    next_hour.min(next_input.unwrap_or(u64::MAX)).min(target)
}
