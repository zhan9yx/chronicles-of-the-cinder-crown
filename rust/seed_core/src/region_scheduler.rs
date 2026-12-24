//! Multi-region deterministic event scheduler, dormant boundary-preserving aggregation,
//! and strict two-phase single-identity entity migration (Blueprint §3.4, Seat 302B).

use crate::daily_jobs::{
    DailyActivity, Occupation, SOCIETY_MINUTES_PER_DAY as DAY, SOCIETY_MINUTES_PER_HOUR as HOUR,
    ScheduleConditions, SocietyWeather, WarAlert, daily_activity,
};
use crate::dormant_region::{
    DormantRegionState, SocietyEvent, SocietyEventKind, SocietyJournal, next_society_boundary,
};
use crate::quest_graph::QuestGraphRuntime;
use crate::resident_authority::{
    ResidentAuthority, ResidentLifecycle, ResidentPlace, ResidentRecord,
};
use crate::resident_protocol::{ResidentPosition, sha256_hex};
use crate::settlements::{Settlement, SettlementWorld};
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet, VecDeque};
use thiserror::Error;

/// Default simulation ticks per calendar day boundary.
pub const DEFAULT_TICKS_PER_DAY: u64 = 100;

/// Default simulation ticks per economic settlement boundary.
pub const DEFAULT_TICKS_PER_ECONOMIC_CYCLE: u64 = 50;

/// Simulation fidelity tier for a managed world region.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum RegionTier {
    /// Active near-player region advanced in fine-grained simulation steps.
    NearFineStep,
    /// Distant off-screen region advanced via boundary-preserving dormant aggregation.
    FarDormantAggregate,
    /// Mid-field regions sample presentation on the coarse-step grid.
    MidCoarseStep,
}

/// Monotonic per-region synchronization watermark.
#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub struct RegionWatermark {
    pub region_id: String,
    pub tick: u64,
    pub day_boundary_index: u64,
    pub revision: u64,
}

impl RegionWatermark {
    /// Construct a new region watermark.
    pub fn new(
        region_id: impl Into<String>,
        tick: u64,
        day_boundary_index: u64,
        revision: u64,
    ) -> Self {
        Self {
            region_id: region_id.into(),
            tick,
            day_boundary_index,
            revision,
        }
    }
}

/// Receipt emitted after a two-phase reserve-then-transfer entity migration commits.
#[derive(Debug, Clone, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub struct MigrationTicket {
    pub ticket_id: u64,
    pub entity_id: String,
    pub from_region: String,
    pub to_region: String,
    pub reserved_tick: u64,
    pub committed_tick: u64,
    pub from_revision: u64,
    pub to_revision: u64,
}

/// Errors returned by region activation and two-phase entity migration.
#[derive(Debug, Clone, PartialEq, Eq, Error, Serialize, Deserialize)]
pub enum MigrationError {
    #[error("entity `{entity_id}` is already migrating")]
    AlreadyMigrating { entity_id: String },
    #[error("entity `{entity_id}` is not present in source region `{from_region}`")]
    EntityNotInSource {
        entity_id: String,
        from_region: String,
    },
    #[error("entity `{entity_id}` is already present in destination region `{to_region}`")]
    EntityAlreadyInDest {
        entity_id: String,
        to_region: String,
    },
    #[error("region boundary `{region_id}` is locked")]
    BoundaryLocked { region_id: String },
    #[error(
        "stale watermark for region `{region_id}`: expected revision >= {expected_revision}, got {provided_revision}"
    )]
    StaleWatermark {
        region_id: String,
        expected_revision: u64,
        provided_revision: u64,
    },
}

/// Category of deterministic scheduler event emitted by [`RegionScheduler::advance_until`].
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum RegionEventKind {
    FineStep,
    DormantAggregate,
    DayBoundary,
    EconomicBoundary,
    RegionActivated,
    EntityMigrated,
    CoarseStep,
}

/// Deterministic event record ordered strictly by `(tick, region_id, seq)`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RegionEvent {
    pub tick: u64,
    pub region_id: String,
    pub seq: u64,
    pub tier: RegionTier,
    pub kind: RegionEventKind,
    pub day_boundary_index: u64,
    pub economic_boundary_index: u64,
    pub detail: String,
}

/// Internal reservation handle held between Phase 1 (reserve) and Phase 2 (transfer).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PendingMigration {
    pub ticket_id: u64,
    pub entity_id: String,
    pub from_region: String,
    pub to_region: String,
    pub reserved_tick: u64,
}

#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
struct ScheduledEntryKey {
    tick: u64,
    region_id: String,
    seq: u64,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
struct RegionRecord {
    tier: RegionTier,
    watermark: RegionWatermark,
    entities: BTreeSet<String>,
    boundary_locked: bool,
    last_economic_boundary_index: u64,
    last_wake_source_revision: Option<u64>,
    dormant: DormantRegionState,
}

/// Deterministic multi-region event scheduler enforcing:
/// - Strict `(tick, region_id, seq)` calendar ordering via `BTreeMap`.
/// - Fine-stepping near regions and aggregating far dormant regions without ever
///   skipping day or economic boundaries.
/// - Idempotent region activation even under simultaneous dual-end wake.
/// - Two-phase reserve-then-transfer migration preserving the global single-identity
///   invariant (every entity exists in at most one region at every instant).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RegionScheduler {
    ticks_per_day: u64,
    ticks_per_economic_cycle: u64,
    fine_step_interval: u64,
    current_tick: u64,
    next_seq: u64,
    next_ticket_id: u64,
    regions: BTreeMap<String, RegionRecord>,
    entity_owner: BTreeMap<String, String>,
    in_flight_migrations: BTreeMap<String, PendingMigration>,
    calendar: BTreeMap<ScheduledEntryKey, RegionEventKind>,
}

impl Default for RegionScheduler {
    fn default() -> Self {
        Self::new(DEFAULT_TICKS_PER_DAY, DEFAULT_TICKS_PER_ECONOMIC_CYCLE)
    }
}

impl RegionScheduler {
    /// Construct a deterministic multi-region scheduler with explicit day and economic periods.
    pub fn new(ticks_per_day: u64, ticks_per_economic_cycle: u64) -> Self {
        Self {
            ticks_per_day: ticks_per_day.max(1),
            ticks_per_economic_cycle: ticks_per_economic_cycle.max(1),
            fine_step_interval: 1,
            current_tick: 0,
            next_seq: 1,
            next_ticket_id: 1,
            regions: BTreeMap::new(),
            entity_owner: BTreeMap::new(),
            in_flight_migrations: BTreeMap::new(),
            calendar: BTreeMap::new(),
        }
    }

    /// Configure the tick interval between fine-step events for `NearFineStep` regions.
    pub fn with_fine_step_interval(mut self, interval: u64) -> Self {
        self.fine_step_interval = interval.max(1);
        self
    }

    /// Current global scheduler tick.
    pub fn current_tick(&self) -> u64 {
        self.current_tick
    }

    /// Configured ticks per calendar day boundary.
    pub fn ticks_per_day(&self) -> u64 {
        self.ticks_per_day
    }

    /// Configured ticks per economic cycle boundary.
    pub fn ticks_per_economic_cycle(&self) -> u64 {
        self.ticks_per_economic_cycle
    }

    /// Register a region at `initial_tick` with the specified [`RegionTier`].
    pub fn register_region(
        &mut self,
        region_id: impl Into<String>,
        tier: RegionTier,
        initial_tick: u64,
    ) -> RegionWatermark {
        let id = region_id.into();
        let day_idx = initial_tick / self.ticks_per_day;
        let econ_idx = initial_tick / self.ticks_per_economic_cycle;
        let watermark = RegionWatermark::new(id.clone(), initial_tick, day_idx, 1);
        let record = RegionRecord {
            tier,
            watermark: watermark.clone(),
            entities: BTreeSet::new(),
            boundary_locked: false,
            last_economic_boundary_index: econ_idx,
            last_wake_source_revision: None,
            dormant: DormantRegionState::new(id.clone(), initial_tick),
        };
        self.regions.insert(id, record);
        watermark
    }

    /// Switch a registered region between [`RegionTier::NearFineStep`] and
    /// [`RegionTier::FarDormantAggregate`].
    pub fn set_region_tier(&mut self, region_id: &str, tier: RegionTier) -> bool {
        if let Some(rec) = self.regions.get_mut(region_id) {
            rec.tier = tier;
            if tier == RegionTier::FarDormantAggregate {
                rec.last_wake_source_revision = None;
            }
            true
        } else {
            false
        }
    }

    /// Lock or unlock a region boundary against migrations.
    pub fn set_boundary_locked(&mut self, region_id: &str, locked: bool) -> bool {
        if let Some(rec) = self.regions.get_mut(region_id) {
            rec.boundary_locked = locked;
            true
        } else {
            false
        }
    }

    /// Place a new entity into `region_id`, enforcing the global single-identity invariant.
    pub fn spawn_entity(
        &mut self,
        region_id: &str,
        entity_id: impl Into<String>,
    ) -> Result<(), MigrationError> {
        let eid = entity_id.into();
        if self.in_flight_migrations.contains_key(&eid) {
            return Err(MigrationError::AlreadyMigrating { entity_id: eid });
        }
        if let Some(existing_region) = self.entity_owner.get(&eid) {
            return Err(MigrationError::EntityAlreadyInDest {
                entity_id: eid,
                to_region: existing_region.clone(),
            });
        }
        let rec = match self.regions.get_mut(region_id) {
            Some(r) => r,
            None => {
                return Err(MigrationError::EntityNotInSource {
                    entity_id: eid,
                    from_region: region_id.to_string(),
                });
            }
        };
        rec.entities.insert(eid.clone());
        self.entity_owner.insert(eid, region_id.to_string());
        Ok(())
    }

    /// Inspect a region's current watermark.
    pub fn watermark(&self, region_id: &str) -> Option<RegionWatermark> {
        self.regions.get(region_id).map(|r| r.watermark.clone())
    }

    /// Inspect a region's current tier.
    pub fn region_tier(&self, region_id: &str) -> Option<RegionTier> {
        self.regions.get(region_id).map(|r| r.tier)
    }

    /// Inspect the deterministic entity set owned by `region_id`.
    pub fn region_entities(&self, region_id: &str) -> Option<&BTreeSet<String>> {
        self.regions.get(region_id).map(|r| &r.entities)
    }

    /// Inspect the dormant ledger state for `region_id`.
    pub fn dormant_state(&self, region_id: &str) -> Option<&DormantRegionState> {
        self.regions.get(region_id).map(|r| &r.dormant)
    }

    /// Return the single region currently owning `entity_id`, if any.
    pub fn entity_region(&self, entity_id: &str) -> Option<&str> {
        self.entity_owner.get(entity_id).map(String::as_str)
    }

    /// Count how many regions currently contain `entity_id` (invariant: always 0 or 1).
    pub fn entity_occurrence_count(&self, entity_id: &str) -> usize {
        self.regions
            .values()
            .filter(|rec| rec.entities.contains(entity_id))
            .count()
    }

    /// Verify the global single-identity invariant across all regions and ownership index.
    pub fn verify_single_identity_invariant(&self) -> bool {
        let mut seen: BTreeMap<&str, &str> = BTreeMap::new();
        for (region_id, rec) in &self.regions {
            for entity_id in &rec.entities {
                if seen
                    .insert(entity_id.as_str(), region_id.as_str())
                    .is_some()
                {
                    return false;
                }
            }
        }
        if seen.len() != self.entity_owner.len() {
            return false;
        }
        for (entity_id, owner_region) in &self.entity_owner {
            if seen.get(entity_id.as_str()).copied() != Some(owner_region.as_str()) {
                return false;
            }
        }
        true
    }

    /// Activate (wake) `scope_region_id` using `watermark`.
    ///
    /// **Idempotency guarantee**: if two adjacent endpoints attempt simultaneous wake
    /// using the same pre-wake watermark (or the newly committed active watermark),
    /// the second call is a clean idempotent no-op returning the current active
    /// watermark without duplicating any entities or double-bumping revisions.
    /// Genuinely stale watermarks from superseded revisions are rejected with
    /// [`MigrationError::StaleWatermark`].
    pub fn activate(
        &mut self,
        scope_region_id: &str,
        watermark: RegionWatermark,
    ) -> Result<RegionWatermark, MigrationError> {
        if watermark.region_id != scope_region_id {
            return Err(MigrationError::StaleWatermark {
                region_id: scope_region_id.to_string(),
                expected_revision: self
                    .regions
                    .get(scope_region_id)
                    .map(|r| r.watermark.revision)
                    .unwrap_or(1),
                provided_revision: watermark.revision,
            });
        }

        if let Some(rec) = self.regions.get_mut(scope_region_id) {
            if rec.tier == RegionTier::NearFineStep {
                let matches_current = watermark.revision == rec.watermark.revision
                    && watermark.tick <= rec.watermark.tick;
                let matches_simultaneous_wake = rec.last_wake_source_revision
                    == Some(watermark.revision)
                    && watermark.tick <= rec.watermark.tick;

                if matches_current || matches_simultaneous_wake {
                    return Ok(rec.watermark.clone());
                }
                if watermark.revision < rec.watermark.revision {
                    return Err(MigrationError::StaleWatermark {
                        region_id: scope_region_id.to_string(),
                        expected_revision: rec.watermark.revision,
                        provided_revision: watermark.revision,
                    });
                }
                // Newer revision while already active: monotonic sync without duplicating entities.
                let synced_tick = rec.watermark.tick.max(watermark.tick);
                rec.watermark.tick = synced_tick;
                rec.watermark.day_boundary_index = synced_tick / self.ticks_per_day;
                rec.watermark.revision = watermark.revision;
                rec.last_wake_source_revision = Some(watermark.revision);
                rec.dormant.last_active_tick = synced_tick;
                return Ok(rec.watermark.clone());
            }

            // Region is currently FarDormantAggregate -> transition to NearFineStep.
            if watermark.revision < rec.watermark.revision {
                return Err(MigrationError::StaleWatermark {
                    region_id: scope_region_id.to_string(),
                    expected_revision: rec.watermark.revision,
                    provided_revision: watermark.revision,
                });
            }

            let synced_tick = rec.watermark.tick.max(watermark.tick);
            let delta = synced_tick.saturating_sub(rec.dormant.last_active_tick);
            if delta > 0 {
                rec.dormant.advance_dormant(delta, self.ticks_per_day);
            }
            rec.tier = RegionTier::NearFineStep;
            rec.last_wake_source_revision = Some(watermark.revision);
            rec.watermark.tick = synced_tick;
            rec.watermark.day_boundary_index = synced_tick / self.ticks_per_day;
            rec.watermark.revision = watermark.revision.saturating_add(1);
            return Ok(rec.watermark.clone());
        }

        // Unregistered region: initialize directly into NearFineStep.
        let day_idx = watermark.tick / self.ticks_per_day;
        let econ_idx = watermark.tick / self.ticks_per_economic_cycle;
        let active_wm = RegionWatermark::new(
            scope_region_id,
            watermark.tick,
            day_idx,
            watermark.revision.max(1),
        );
        let rec = RegionRecord {
            tier: RegionTier::NearFineStep,
            watermark: active_wm.clone(),
            entities: BTreeSet::new(),
            boundary_locked: false,
            last_economic_boundary_index: econ_idx,
            last_wake_source_revision: Some(watermark.revision),
            dormant: DormantRegionState::new(scope_region_id, watermark.tick),
        };
        self.regions.insert(scope_region_id.to_string(), rec);
        Ok(active_wm)
    }

    /// Advance all registered regions up to `target_tick` using the deterministic event
    /// calendar ordered by `(tick, region_id, seq)`.
    ///
    /// - `NearFineStep` regions emit fine steps at `fine_step_interval` plus every
    ///   crossed day and economic boundary.
    /// - `FarDormantAggregate` regions aggregate across intervals between boundaries
    ///   and **never skip** any day or economic boundary.
    /// - Calling `advance_until(target_tick)` when `target_tick <= current_tick` is
    ///   a strict zero-delta no-op returning an empty event list.
    pub fn advance_until(&mut self, target_tick: u64) -> Vec<RegionEvent> {
        if target_tick <= self.current_tick {
            return Vec::new();
        }

        let region_ids: Vec<String> = self.regions.keys().cloned().collect();
        for region_id in region_ids {
            let (tier, start_tick) = match self.regions.get(&region_id) {
                Some(rec) => (rec.tier, rec.watermark.tick),
                None => continue,
            };
            if target_tick <= start_tick {
                continue;
            }

            let mut boundary_ticks: BTreeSet<u64> = BTreeSet::new();

            // Schedule every crossed economic boundary in (start_tick, target_tick].
            let first_econ = (start_tick / self.ticks_per_economic_cycle).saturating_add(1);
            let last_econ = target_tick / self.ticks_per_economic_cycle;
            for econ_idx in first_econ..=last_econ {
                let tick = econ_idx.saturating_mul(self.ticks_per_economic_cycle);
                if tick > start_tick && tick <= target_tick {
                    boundary_ticks.insert(tick);
                    self.schedule_entry(tick, &region_id, RegionEventKind::EconomicBoundary);
                }
            }

            // Schedule every crossed day boundary in (start_tick, target_tick].
            let first_day = (start_tick / self.ticks_per_day).saturating_add(1);
            let last_day = target_tick / self.ticks_per_day;
            for day_idx in first_day..=last_day {
                let tick = day_idx.saturating_mul(self.ticks_per_day);
                if tick > start_tick && tick <= target_tick {
                    boundary_ticks.insert(tick);
                    self.schedule_entry(tick, &region_id, RegionEventKind::DayBoundary);
                }
            }

            match tier {
                RegionTier::NearFineStep => {
                    let mut tick = start_tick;
                    while let Some(next) = tick.checked_add(self.fine_step_interval) {
                        if next > target_tick {
                            break;
                        }
                        self.schedule_entry(next, &region_id, RegionEventKind::FineStep);
                        tick = next;
                    }
                    if target_tick.saturating_sub(start_tick) % self.fine_step_interval != 0 {
                        self.schedule_entry(target_tick, &region_id, RegionEventKind::FineStep);
                    }
                }
                RegionTier::MidCoarseStep => {
                    let coarse = self.fine_step_interval.saturating_mul(8);
                    for index in (start_tick / coarse + 1)..=(target_tick / coarse) {
                        self.schedule_entry(
                            index * coarse,
                            &region_id,
                            RegionEventKind::CoarseStep,
                        );
                    }
                }
                RegionTier::FarDormantAggregate => {
                    for &bt in &boundary_ticks {
                        self.schedule_entry(bt, &region_id, RegionEventKind::DormantAggregate);
                    }
                    if !boundary_ticks.contains(&target_tick) {
                        self.schedule_entry(
                            target_tick,
                            &region_id,
                            RegionEventKind::DormantAggregate,
                        );
                    }
                }
            }
        }

        let due_keys: Vec<ScheduledEntryKey> = self
            .calendar
            .keys()
            .take_while(|k| k.tick <= target_tick)
            .cloned()
            .collect();

        let mut emitted = Vec::with_capacity(due_keys.len());
        for key in due_keys {
            let kind = match self.calendar.remove(&key) {
                Some(k) => k,
                None => continue,
            };
            let rec = match self.regions.get_mut(&key.region_id) {
                Some(r) => r,
                None => continue,
            };

            let prev_tick = rec.watermark.tick;
            let delta = key.tick.saturating_sub(prev_tick);
            if rec.tier == RegionTier::FarDormantAggregate && delta > 0 {
                rec.dormant.advance_dormant(delta, self.ticks_per_day);
            } else if delta > 0 {
                rec.dormant.last_active_tick = key.tick;
            }

            if key.tick > rec.watermark.tick {
                rec.watermark.tick = key.tick;
            }
            let day_idx = key.tick / self.ticks_per_day;
            let econ_idx = key.tick / self.ticks_per_economic_cycle;
            rec.watermark.day_boundary_index = day_idx;
            if econ_idx > rec.last_economic_boundary_index {
                rec.last_economic_boundary_index = econ_idx;
            }
            if matches!(
                kind,
                RegionEventKind::DayBoundary | RegionEventKind::EconomicBoundary
            ) {
                rec.watermark.revision = rec.watermark.revision.saturating_add(1);
            }

            let detail = match kind {
                RegionEventKind::FineStep => format!("fine_step@{}", key.tick),
                RegionEventKind::CoarseStep => format!("coarse_step@{}", key.tick),
                RegionEventKind::DormantAggregate => {
                    format!("dormant_aggregate@{}", key.tick)
                }
                RegionEventKind::DayBoundary => format!("day_boundary#{}", day_idx),
                RegionEventKind::EconomicBoundary => format!("economic_boundary#{}", econ_idx),
                RegionEventKind::RegionActivated => format!("activated@{}", key.tick),
                RegionEventKind::EntityMigrated => format!("migrated@{}", key.tick),
            };

            emitted.push(RegionEvent {
                tick: key.tick,
                region_id: key.region_id,
                seq: key.seq,
                tier: rec.tier,
                kind,
                day_boundary_index: day_idx,
                economic_boundary_index: econ_idx,
                detail,
            });
        }

        for rec in self.regions.values_mut() {
            if rec.tier == RegionTier::MidCoarseStep && rec.watermark.tick < target_tick {
                rec.watermark.tick = target_tick;
                rec.dormant.last_active_tick = target_tick;
            }
        }
        self.current_tick = target_tick;
        emitted
    }

    /// Phase 1 of two-phase migration: validate invariants and reserve `entity_id`
    /// for transfer from `from_region` to `to_region`.
    pub fn reserve_migration(
        &mut self,
        entity_id: &str,
        from_region: &str,
        to_region: &str,
    ) -> Result<PendingMigration, MigrationError> {
        if self.in_flight_migrations.contains_key(entity_id) {
            return Err(MigrationError::AlreadyMigrating {
                entity_id: entity_id.to_string(),
            });
        }

        let from_rec = match self.regions.get(from_region) {
            Some(r) => r,
            None => {
                return Err(MigrationError::EntityNotInSource {
                    entity_id: entity_id.to_string(),
                    from_region: from_region.to_string(),
                });
            }
        };
        if from_rec.boundary_locked {
            return Err(MigrationError::BoundaryLocked {
                region_id: from_region.to_string(),
            });
        }

        let to_rec = match self.regions.get(to_region) {
            Some(r) => r,
            None => {
                return Err(MigrationError::BoundaryLocked {
                    region_id: to_region.to_string(),
                });
            }
        };
        if to_rec.boundary_locked {
            return Err(MigrationError::BoundaryLocked {
                region_id: to_region.to_string(),
            });
        }

        if to_rec.entities.contains(entity_id) {
            return Err(MigrationError::EntityAlreadyInDest {
                entity_id: entity_id.to_string(),
                to_region: to_region.to_string(),
            });
        }

        let owned_by_source = from_rec.entities.contains(entity_id)
            && self.entity_owner.get(entity_id).map(String::as_str) == Some(from_region);
        if !owned_by_source {
            return Err(MigrationError::EntityNotInSource {
                entity_id: entity_id.to_string(),
                from_region: from_region.to_string(),
            });
        }

        let ticket_id = self.next_ticket_id;
        self.next_ticket_id = self.next_ticket_id.saturating_add(1);
        let pending = PendingMigration {
            ticket_id,
            entity_id: entity_id.to_string(),
            from_region: from_region.to_string(),
            to_region: to_region.to_string(),
            reserved_tick: self.current_tick,
        };
        self.in_flight_migrations
            .insert(entity_id.to_string(), pending.clone());
        Ok(pending)
    }

    /// Phase 2 of two-phase migration: atomically transfer `entity_id` out of
    /// `from_region` and into `to_region`, releasing the reservation.
    pub fn commit_migration(&mut self, entity_id: &str) -> Result<MigrationTicket, MigrationError> {
        let pending = match self.in_flight_migrations.remove(entity_id) {
            Some(p) => p,
            None => {
                return Err(MigrationError::EntityNotInSource {
                    entity_id: entity_id.to_string(),
                    from_region: String::new(),
                });
            }
        };

        // Re-verify destination does not already contain the entity before mutating.
        if let Some(to_rec) = self.regions.get(&pending.to_region) {
            if to_rec.entities.contains(&pending.entity_id) {
                return Err(MigrationError::EntityAlreadyInDest {
                    entity_id: pending.entity_id,
                    to_region: pending.to_region,
                });
            }
        }

        let from_revision = match self.regions.get_mut(&pending.from_region) {
            Some(from_rec) => {
                if !from_rec.entities.remove(&pending.entity_id) {
                    return Err(MigrationError::EntityNotInSource {
                        entity_id: pending.entity_id,
                        from_region: pending.from_region,
                    });
                }
                from_rec.watermark.revision = from_rec.watermark.revision.saturating_add(1);
                from_rec.watermark.revision
            }
            None => {
                return Err(MigrationError::EntityNotInSource {
                    entity_id: pending.entity_id,
                    from_region: pending.from_region,
                });
            }
        };

        let to_revision = match self.regions.get_mut(&pending.to_region) {
            Some(to_rec) => {
                to_rec.entities.insert(pending.entity_id.clone());
                to_rec.watermark.revision = to_rec.watermark.revision.saturating_add(1);
                to_rec.watermark.revision
            }
            None => {
                // Roll back source removal if destination disappeared unexpectedly.
                if let Some(from_rec) = self.regions.get_mut(&pending.from_region) {
                    from_rec.entities.insert(pending.entity_id.clone());
                }
                return Err(MigrationError::BoundaryLocked {
                    region_id: pending.to_region,
                });
            }
        };

        self.entity_owner
            .insert(pending.entity_id.clone(), pending.to_region.clone());

        Ok(MigrationTicket {
            ticket_id: pending.ticket_id,
            entity_id: pending.entity_id,
            from_region: pending.from_region,
            to_region: pending.to_region,
            reserved_tick: pending.reserved_tick,
            committed_tick: self.current_tick,
            from_revision,
            to_revision,
        })
    }

    /// Cancel an in-flight migration reservation without transferring the entity.
    pub fn rollback_migration(&mut self, entity_id: &str) -> bool {
        self.in_flight_migrations.remove(entity_id).is_some()
    }

    /// Execute a strict two-phase **reserve-then-transfer** migration of `entity_id`
    /// from `from_region` to `to_region`, enforcing the global single-identity invariant.
    pub fn migrate_entity(
        &mut self,
        entity_id: &str,
        from_region: &str,
        to_region: &str,
    ) -> Result<MigrationTicket, MigrationError> {
        let _reserved = self.reserve_migration(entity_id, from_region, to_region)?;
        self.commit_migration(entity_id)
    }

    fn schedule_entry(&mut self, tick: u64, region_id: &str, kind: RegionEventKind) {
        let seq = self.next_seq;
        self.next_seq = self.next_seq.saturating_add(1);
        self.calendar.insert(
            ScheduledEntryKey {
                tick,
                region_id: region_id.to_string(),
                seq,
            },
            kind,
        );
    }
}

/// A region's stock and daily production, denominated in whole units and
/// copper. Stock transferred to a stall or a workshop leaves this ledger.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RegionalGood {
    pub stock: u64,
    pub daily_supply: u64,
    pub demand: u64,
    pub base_price_cp: u64,
    pub price_adjustment_bps: i32,
}

impl RegionalGood {
    pub fn unit_price_cp(&self) -> u64 {
        let scarcity =
            (u128::from(self.demand) * 5_000 / u128::from(self.stock.max(1))).clamp(0, 25_000);
        let basis_points =
            (7_500 + scarcity as i32 + self.price_adjustment_bps.clamp(-30_000, 30_000))
                .clamp(1_000, 60_000);
        (u128::from(self.base_price_cp) * basis_points as u128 / 10_000)
            .clamp(1, u128::from(u64::MAX)) as u64
    }
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SocietyRegion {
    pub shelter: ResidentPlace,
    pub market: ResidentPlace,
    pub tavern: ResidentPlace,
    pub muster_point: ResidentPlace,
    pub neighbors: BTreeSet<String>,
    pub goods: BTreeMap<String, RegionalGood>,
    pub factions: BTreeMap<String, i16>,
    pub rumors: BTreeMap<String, u16>,
    pub weather: SocietyWeather,
    pub alert: WarAlert,
    pub journal: SocietyJournal,
    /// Staple whose shortage interrupts errands and travelers.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub staple_item: Option<String>,
}

impl SocietyRegion {
    pub fn new(
        shelter: ResidentPlace,
        market: ResidentPlace,
        tavern: ResidentPlace,
        muster_point: ResidentPlace,
    ) -> Self {
        Self {
            shelter,
            market,
            tavern,
            muster_point,
            neighbors: BTreeSet::new(),
            goods: BTreeMap::new(),
            factions: BTreeMap::new(),
            rumors: BTreeMap::new(),
            weather: SocietyWeather::Clear,
            alert: WarAlert::Peace,
            journal: SocietyJournal::default(),
            staple_item: None,
        }
    }

    /// Start from M2-05's authored anchors and supply hook. Per-item prices
    /// and quantities can be replaced by the world economy via input events.
    pub fn from_settlement(settlement: &Settlement) -> Self {
        let place = |kind: &str| {
            let landmark = settlement
                .layout
                .landmarks
                .iter()
                .find(|landmark| landmark.kind == kind);
            let [x, z] = landmark.map_or(settlement.center(), |landmark| landmark.position);
            ResidentPlace {
                id: landmark.map_or_else(
                    || format!("{}/{kind}", settlement.id),
                    |landmark| landmark.id.clone(),
                ),
                position: ResidentPosition {
                    x,
                    y: settlement.elevation_m,
                    z,
                },
            }
        };
        let mut region = Self::new(
            place("shelter"),
            place("market"),
            place("inn"),
            place("guard_post"),
        );
        for resource in &settlement.supply.produces {
            region.goods.insert(
                resource.as_str().into(),
                RegionalGood {
                    stock: u64::from(settlement.supply.storage_capacity),
                    daily_supply: u64::from(settlement.population).div_ceil(20),
                    demand: u64::from(settlement.supply.food_demand_per_day),
                    base_price_cp: 10,
                    price_adjustment_bps: 0,
                },
            );
        }
        if region.goods.contains_key("grain") {
            region.staple_item = Some("grain".into());
        }
        region
    }

    fn is_safe(&self) -> bool {
        self.alert < WarAlert::Raid && self.weather != SocietyWeather::Storm
    }
}

/// Inputs must be queued before their effective minute. At equal minutes
/// event IDs sort lexically, the last update to the same fact wins, then
/// migration, economic settlement and schedule resolution run in that order.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(tag = "kind", rename_all = "snake_case")]
pub enum SocietyInput {
    Weather {
        region: String,
        weather: SocietyWeather,
    },
    Warfront {
        region: String,
        alert: WarAlert,
    },
    PriceShock {
        region: String,
        item: String,
        market: RegionalGood,
    },
    QuestFlag {
        flag: String,
        enabled: bool,
    },
    Rumor {
        region: String,
        id: String,
        confidence_bps: u16,
    },
    Faction {
        region: String,
        id: String,
        delta: i16,
    },
}

impl SocietyInput {
    fn region(&self) -> Option<&str> {
        match self {
            Self::Weather { region, .. }
            | Self::Warfront { region, .. }
            | Self::PriceShock { region, .. }
            | Self::Rumor { region, .. }
            | Self::Faction { region, .. } => Some(region),
            Self::QuestFlag { .. } => None,
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum SocietyError {
    #[error("unknown society region {0}")]
    UnknownRegion(String),
    #[error("region {0} already exists")]
    DuplicateRegion(String),
    #[error("invalid society assignment for {0}")]
    InvalidAssignment(String),
    #[error("society input {0} conflicts with the queued input")]
    ConflictingInput(String),
    #[error("society input is not in the future")]
    PastInput,
    #[error("shop is closed or the requested stock is unavailable")]
    ShopUnavailable,
    #[error("insufficient copper for the purchase")]
    InsufficientFunds,
    #[error("the purchase does not fit the resident or buyer ledgers")]
    TradeOverflow,
    #[error(transparent)]
    Migration(#[from] MigrationError),
    #[error(transparent)]
    Authority(#[from] crate::resident_authority::AuthorityError),
}

/// Authoritative minute clock and causal replay. Region tiers control
/// presentation cadence. The same causal boundaries and entity order apply
/// to every tier, including unloaded regions with no presentation objects.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LivingSociety {
    scheduler: RegionScheduler,
    authority: ResidentAuthority,
    regions: BTreeMap<String, SocietyRegion>,
    pending: BTreeMap<u64, BTreeMap<String, SocietyInput>>,
    quest_flags: BTreeSet<String>,
}

impl Default for LivingSociety {
    fn default() -> Self {
        Self {
            scheduler: RegionScheduler::new(DAY, HOUR),
            authority: ResidentAuthority::default(),
            regions: BTreeMap::new(),
            pending: BTreeMap::new(),
            quest_flags: BTreeSet::new(),
        }
    }
}

impl LivingSociety {
    pub fn minute(&self) -> u64 {
        self.scheduler.current_tick()
    }

    pub fn scheduler(&self) -> &RegionScheduler {
        &self.scheduler
    }

    pub fn authority(&self) -> &ResidentAuthority {
        &self.authority
    }

    pub fn region(&self, id: &str) -> Option<&SocietyRegion> {
        self.regions.get(id)
    }

    pub fn register_region(
        &mut self,
        id: String,
        tier: RegionTier,
        region: SocietyRegion,
    ) -> Result<(), SocietyError> {
        if self.regions.contains_key(&id) {
            return Err(SocietyError::DuplicateRegion(id));
        }
        self.scheduler.register_region(&id, tier, self.minute());
        self.regions.insert(id, region);
        Ok(())
    }

    /// Import every resolved M2-05 settlement and its connected trade links.
    /// The duplicate check precedes all registration.
    pub fn register_settlement_world(
        &mut self,
        world: &SettlementWorld,
        tier: RegionTier,
    ) -> Result<(), SocietyError> {
        let mut regions = BTreeMap::new();
        for settlement in &world.settlements {
            if self.regions.contains_key(&settlement.id) || regions.contains_key(&settlement.id) {
                return Err(SocietyError::DuplicateRegion(settlement.id.clone()));
            }
            regions.insert(
                settlement.id.clone(),
                SocietyRegion::from_settlement(settlement),
            );
        }
        for route in world.trade_routes.iter().filter(|route| route.connected) {
            if regions.contains_key(&route.from_id) && regions.contains_key(&route.to_id) {
                regions
                    .get_mut(&route.from_id)
                    .unwrap()
                    .neighbors
                    .insert(route.to_id.clone());
                regions
                    .get_mut(&route.to_id)
                    .unwrap()
                    .neighbors
                    .insert(route.from_id.clone());
            }
        }
        for (id, region) in regions {
            self.register_region(id, tier, region)?;
        }
        Ok(())
    }

    pub fn set_region_tier(&mut self, id: &str, tier: RegionTier) -> bool {
        self.scheduler.set_region_tier(id, tier)
    }

    pub fn register_resident(&mut self, record: ResidentRecord) -> Result<(), SocietyError> {
        let id = &record.npc_id;
        let Some(plan) = record.society.as_ref() else {
            return Err(SocietyError::InvalidAssignment(id.clone()));
        };
        if id.is_empty()
            || plan.home.id.is_empty()
            || plan.workplace.id.is_empty()
            || !plan.hours().is_valid()
            || !valid_place(&plan.home)
            || !valid_place(&plan.workplace)
            || !plan.quest_duties.values().all(valid_place)
            || !plan.duty_waypoints.iter().all(valid_place)
            || (plan.occupation == Occupation::Merchant) != plan.shop.is_some()
            || (plan.occupation == Occupation::Artisan) != plan.craft.is_some()
            || plan.shop.as_ref().is_some_and(|shop| {
                shop.restock_every_hours == 0
                    || shop.lines.is_empty()
                    || shop
                        .lines
                        .iter()
                        .any(|(item, line)| item.is_empty() || line.desired_stock == 0)
            })
            || plan.craft.as_ref().is_some_and(|craft| {
                craft.batch_every_hours == 0
                    || craft.inputs.is_empty()
                    || craft.output_quantity == 0
                    || craft.output_item.is_empty()
                    || craft
                        .inputs
                        .iter()
                        .any(|(item, qty)| item.is_empty() || *qty == 0)
            })
        {
            return Err(SocietyError::InvalidAssignment(id.clone()));
        }
        let region = &plan.home_region;
        if !self.regions.contains_key(region) {
            return Err(SocietyError::UnknownRegion(region.clone()));
        }
        self.scheduler.spawn_entity(region, id)?;
        let id = id.clone();
        self.authority.register_resident(record)?;
        self.refresh_resident(&id, false, self.minute());
        Ok(())
    }

    /// Settle a stall purchase against the same stock and revision as
    /// ResidentAuthority. All checks precede the first mutation.
    pub fn buy_at_stall(
        &mut self,
        npc_id: &str,
        item: &str,
        quantity: u64,
        buyer_copper: &mut u64,
        buyer_inventory: &mut BTreeMap<String, u64>,
    ) -> Result<u64, SocietyError> {
        let resident = self
            .authority
            .resident_mut(npc_id)
            .ok_or(SocietyError::ShopUnavailable)?;
        let shop = resident
            .society
            .as_ref()
            .and_then(|society| society.shop.as_ref())
            .ok_or(SocietyError::ShopUnavailable)?;
        let available = resident.inventory.get(item).copied().unwrap_or(0);
        if !resident.shop_is_open()
            || !shop.lines.contains_key(item)
            || quantity == 0
            || quantity > available
        {
            return Err(SocietyError::ShopUnavailable);
        }
        let price = resident
            .prices_cp
            .get(item)
            .ok_or(SocietyError::ShopUnavailable)?;
        let total = price
            .checked_mul(quantity)
            .ok_or(SocietyError::TradeOverflow)?;
        let new_balance = buyer_copper
            .checked_sub(total)
            .ok_or(SocietyError::InsufficientFunds)?;
        let received = buyer_inventory
            .get(item)
            .copied()
            .unwrap_or(0)
            .checked_add(quantity)
            .ok_or(SocietyError::TradeOverflow)?;
        *buyer_copper = new_balance;
        buyer_inventory.insert(item.into(), received);
        resident.inventory.insert(item.into(), available - quantity);
        resident.revision = resident.revision.saturating_add(1);
        resident.inventory_revision = resident.inventory_revision.saturating_add(1);
        self.refresh_resident(npc_id, false, self.minute());
        Ok(total)
    }

    /// Move completed output from a workshop to its local wholesale
    /// market. A unit belongs to exactly one inventory during the transfer.
    pub fn deliver_craft_output(&mut self, npc_id: &str, quantity: u64) -> bool {
        let Some(region) = self
            .scheduler
            .entity_region(npc_id)
            .and_then(|id| self.regions.get_mut(id))
        else {
            return false;
        };
        let Some(resident) = self.authority.resident_mut(npc_id) else {
            return false;
        };
        let Some(craft) = resident
            .society
            .as_ref()
            .and_then(|plan| plan.craft.as_ref())
        else {
            return false;
        };
        let Some(good) = region.goods.get_mut(&craft.output_item) else {
            return false;
        };
        let Some(stock) = resident.inventory.get_mut(&craft.output_item) else {
            return false;
        };
        let Some(delivered) = good.stock.checked_add(quantity) else {
            return false;
        };
        if quantity == 0 || quantity > *stock || resident.lifecycle != ResidentLifecycle::Active {
            return false;
        }
        *stock -= quantity;
        good.stock = delivered;
        resident.inventory_revision = resident.inventory_revision.saturating_add(1);
        resident.revision = resident.revision.saturating_add(1);
        true
    }

    /// Replayed submissions at the same minute and ID are idempotent.
    pub fn queue_input(
        &mut self,
        minute: u64,
        id: String,
        input: SocietyInput,
    ) -> Result<(), SocietyError> {
        if minute <= self.minute() {
            return Err(SocietyError::PastInput);
        }
        if let Some(region) = input
            .region()
            .filter(|region| !self.regions.contains_key(*region))
        {
            return Err(SocietyError::UnknownRegion(region.into()));
        }
        let batch = self.pending.entry(minute).or_default();
        if let Some(previous) = batch.get(&id) {
            return if previous == &input {
                Ok(())
            } else {
                Err(SocietyError::ConflictingInput(id))
            };
        }
        batch.insert(id, input);
        Ok(())
    }

    /// Snapshot M3-06 unlock flags for the same upcoming causal boundary.
    /// The caller submits the authoritative flags before advancing the clock.
    pub fn queue_quest_flags(
        &mut self,
        minute: u64,
        quests: &QuestGraphRuntime,
    ) -> Result<(), SocietyError> {
        if minute <= self.minute() {
            return Err(SocietyError::PastInput);
        }
        let mut projected = self.quest_flags.clone();
        for (_, batch) in self.pending.range(..=minute) {
            for event in batch.values() {
                if let SocietyInput::QuestFlag { flag, enabled } = event {
                    apply_flag(&mut projected, flag, *enabled);
                }
            }
        }
        let mut candidate = self.pending.get(&minute).cloned().unwrap_or_default();
        for flag in projected.symmetric_difference(quests.unlock_flags()) {
            let id = format!("quest_graph/{flag}");
            let event = SocietyInput::QuestFlag {
                flag: flag.clone(),
                enabled: quests.unlock_flags().contains(flag),
            };
            if let Some(previous) = candidate.insert(id.clone(), event.clone()) {
                if previous != event {
                    return Err(SocietyError::ConflictingInput(id));
                }
            }
        }
        if !candidate.is_empty() {
            self.pending.insert(minute, candidate);
        }
        Ok(())
    }

    /// Advance across at most seven in-game days per call. Returns the actual
    /// clock so callers can resume to the same target without duplicating work.
    /// Intermediate request endpoints have no causal effects.
    pub fn advance_until(&mut self, target_minute: u64) -> u64 {
        let target = target_minute.min(self.minute().saturating_add(7 * DAY));
        while self.minute() < target {
            let next =
                next_society_boundary(self.minute(), target, self.pending.keys().next().copied());
            let old_minute = self.minute();
            self.scheduler.current_tick = next;
            for region in self.scheduler.regions.values_mut() {
                let boundaries = next / HOUR - old_minute / HOUR + next / DAY - old_minute / DAY;
                region.watermark.tick = next;
                region.watermark.day_boundary_index = next / DAY;
                region.last_economic_boundary_index = next / HOUR;
                region.watermark.revision = region.watermark.revision.saturating_add(boundaries);
                if region.tier == RegionTier::FarDormantAggregate {
                    region.dormant.advance_dormant(next - old_minute, DAY);
                } else {
                    region.dormant.last_active_tick = next;
                }
            }
            let batch = self.pending.remove(&next);
            let hourly = next % HOUR == 0;
            if !hourly && batch.is_none() {
                continue;
            }
            for (id, input) in batch.into_iter().flatten() {
                self.apply_input(next, id, input);
            }
            if next % DAY == 0 {
                self.advance_day(next);
            }
            let ids: Vec<_> = self.scheduler.entity_owner.keys().cloned().collect();
            for id in ids {
                self.refresh_resident(&id, hourly, next);
            }
        }
        self.minute()
    }

    /// Canonical simulation bytes. Presentation tier and dormant diagnostics
    /// are excluded, while all causal state and future external inputs persist.
    pub fn canonical_bytes(&self) -> serde_json::Result<Vec<u8>> {
        serde_json::to_vec(&(
            self.minute(),
            &self.authority,
            &self.regions,
            &self.scheduler.entity_owner,
            &self.pending,
            &self.quest_flags,
        ))
    }

    pub fn state_digest(&self) -> serde_json::Result<String> {
        Ok(sha256_hex(&self.canonical_bytes()?))
    }

    fn apply_input(&mut self, minute: u64, id: String, input: SocietyInput) {
        if let SocietyInput::QuestFlag { flag, enabled } = input {
            apply_flag(&mut self.quest_flags, &flag, enabled);
            for region in self.regions.values_mut() {
                record(region, minute, SocietyEventKind::WorldInput, &id, &flag, 1);
            }
            return;
        }
        let region = self
            .regions
            .get_mut(input.region().expect("regional input"))
            .expect("registered region");
        match input {
            SocietyInput::Weather { weather, .. } => region.weather = weather,
            SocietyInput::Warfront { alert, .. } => region.alert = alert,
            SocietyInput::PriceShock { item, market, .. } => {
                region.goods.insert(item, market);
            }
            SocietyInput::Rumor {
                id, confidence_bps, ..
            } => {
                let confidence = region.rumors.entry(id).or_default();
                *confidence = (*confidence).max(confidence_bps.min(10_000));
            }
            SocietyInput::Faction { id, delta, .. } => {
                let standing = region.factions.entry(id).or_default();
                *standing = standing.saturating_add(delta).clamp(-100, 100);
            }
            SocietyInput::QuestFlag { .. } => unreachable!(),
        }
        record(region, minute, SocietyEventKind::WorldInput, &id, "", 1);
    }

    fn advance_day(&mut self, minute: u64) {
        for (id, region) in &mut self.regions {
            for good in region.goods.values_mut() {
                let supply = match (region.alert, region.weather) {
                    (WarAlert::Raid, _) => 0,
                    (_, SocietyWeather::Storm | SocietyWeather::Snow) => good.daily_supply / 2,
                    _ => good.daily_supply,
                };
                good.stock = good.stock.saturating_add(supply);
            }
            let mut changed = 0;
            for standing in region.factions.values_mut() {
                if *standing != 0 {
                    *standing -= standing.signum();
                    changed += 1;
                }
            }
            if changed > 0 {
                record(
                    region,
                    minute,
                    SocietyEventKind::FactionDrift,
                    id,
                    "",
                    changed,
                );
            }
            region.rumors.retain(|_, confidence| {
                *confidence = (u32::from(*confidence) * 9 / 10) as u16;
                *confidence >= 500
            });
        }
        let mut moves = Vec::new();
        for (npc_id, current) in &self.scheduler.entity_owner {
            let Some(resident) = self.authority.resident(npc_id) else {
                continue;
            };
            let Some(plan) = &resident.society else {
                continue;
            };
            if resident.lifecycle != ResidentLifecycle::Active
                || plan.occupation == Occupation::Guard
            {
                continue;
            }
            let region = &self.regions[current];
            let home = &plan.home_region;
            let destination = if current != home {
                self.safe_return_hop(current, home)
            } else {
                None
            }
            .or_else(|| {
                (!region.is_safe())
                    .then(|| {
                        region
                            .neighbors
                            .iter()
                            .find(|id| self.regions.get(*id).is_some_and(SocietyRegion::is_safe))
                    })
                    .flatten()
            });
            if let Some(destination) = destination {
                moves.push((npc_id.clone(), current.clone(), destination.clone()));
            }
        }
        for (npc, from, to) in moves {
            if self.scheduler.migrate_entity(&npc, &from, &to).is_ok() {
                record(
                    self.regions.get_mut(&from).unwrap(),
                    minute,
                    SocietyEventKind::Departure,
                    &npc,
                    &to,
                    1,
                );
                record(
                    self.regions.get_mut(&to).unwrap(),
                    minute,
                    SocietyEventKind::Arrival,
                    &npc,
                    &from,
                    1,
                );
            }
        }
    }

    // Trace a safe return path, retaining the first hop. One boundary
    // consumes one hop even if the whole route is clear.
    fn safe_return_hop<'a>(&'a self, from: &str, home: &str) -> Option<&'a String> {
        if !self.regions.get(home).is_some_and(SocietyRegion::is_safe) {
            return None;
        }
        let mut seen = BTreeSet::from([from]);
        let mut frontier = VecDeque::new();
        for id in &self.regions[from].neighbors {
            frontier.push_back((id, id));
        }
        while let Some((id, first)) = frontier.pop_front() {
            if !seen.insert(id) {
                continue;
            }
            let Some(region) = self.regions.get(id).filter(|region| region.is_safe()) else {
                continue;
            };
            if id == home {
                return Some(first);
            }
            frontier.extend(region.neighbors.iter().map(|next| (next, first)));
        }
        None
    }

    fn refresh_resident(&mut self, id: &str, hourly: bool, minute: u64) {
        let Some(current) = self.scheduler.entity_region(id) else {
            return;
        };
        let Some(resident) = self.authority.resident_mut(id) else {
            return;
        };
        if resident.lifecycle != ResidentLifecycle::Active {
            return;
        }
        let Some(plan) = resident.society.as_mut() else {
            return;
        };
        let region = self.regions.get_mut(current).expect("registered region");
        let hour = ((minute % DAY) / HOUR) as u8;
        let quest = plan
            .quest_duties
            .iter()
            .find(|(flag, _)| self.quest_flags.contains(*flag))
            .map(|(_, place)| place);
        let hours = plan.hours();
        let mut activity = daily_activity(
            hour,
            plan.occupation,
            hours,
            ScheduleConditions {
                weather: region.weather,
                alert: region.alert,
                displaced: current != plan.home_region,
                supply_blocked: matches!(
                    plan.occupation,
                    Occupation::Traveler | Occupation::Townsfolk
                ) && region
                    .staple_item
                    .as_ref()
                    .and_then(|item| region.goods.get(item))
                    .is_some_and(|good| {
                        good.stock == 0
                            || good.unit_price_cp() > good.base_price_cp.saturating_mul(2)
                    }),
                quest_duty: quest.is_some(),
            },
        );
        let mut changed_stock = false;
        if activity == DailyActivity::Shop {
            let shop = plan.shop.as_ref().expect("merchant duty");
            let restock = hourly && hours.is_due(hour, shop.restock_every_hours);
            let mut available = false;
            for (item, line) in &shop.lines {
                let in_stock = resident.inventory.entry(item.clone()).or_default();
                if let Some(good) = region.goods.get_mut(item) {
                    let price = good.unit_price_cp();
                    changed_stock |= resident.prices_cp.insert(item.clone(), price) != Some(price);
                    if restock && price <= line.max_wholesale_cp {
                        let quantity = line.desired_stock.saturating_sub(*in_stock).min(good.stock);
                        if quantity > 0 {
                            *in_stock += quantity;
                            good.stock -= quantity;
                            changed_stock = true;
                            record(
                                region,
                                minute,
                                SocietyEventKind::Restock,
                                id,
                                item,
                                quantity,
                            );
                        }
                    }
                }
                available |= *in_stock > 0;
            }
            if !available {
                activity = DailyActivity::SeekSupplies;
            }
        } else if activity == DailyActivity::Craft {
            let craft = plan.craft.as_ref().expect("artisan duty");
            let ready = craft.inputs.iter().all(|(item, quantity)| {
                let own = resident.inventory.get(item).copied().unwrap_or(0);
                let regional = region.goods.get(item).map_or(0, |good| good.stock);
                own.saturating_add(regional) >= *quantity
            });
            if !ready {
                activity = DailyActivity::SeekSupplies;
            } else if hourly
                && hours.is_due(hour, craft.batch_every_hours)
                && resident
                    .inventory
                    .get(&craft.output_item)
                    .copied()
                    .unwrap_or(0)
                    .checked_add(craft.output_quantity)
                    .is_some()
            {
                for (item, quantity) in &craft.inputs {
                    let own = resident.inventory.entry(item.clone()).or_default();
                    let used = (*own).min(*quantity);
                    *own -= used;
                    if used < *quantity {
                        region
                            .goods
                            .get_mut(item)
                            .expect("validated raw materials")
                            .stock -= quantity - used;
                    }
                }
                let output = resident
                    .inventory
                    .entry(craft.output_item.clone())
                    .or_default();
                *output = output.saturating_add(craft.output_quantity);
                changed_stock = true;
                record(
                    region,
                    minute,
                    SocietyEventKind::Production,
                    id,
                    &craft.output_item,
                    craft.output_quantity,
                );
            }
        }
        if hourly && activity == DailyActivity::Social {
            for (rumor, confidence) in &region.rumors {
                let heard = (u32::from(*confidence) * 3 / 4) as u16;
                if heard >= 500 && heard > plan.known_rumors.get(rumor).copied().unwrap_or(0) {
                    plan.known_rumors.insert(rumor.clone(), heard);
                    region.journal.record(SocietyEvent {
                        minute,
                        kind: SocietyEventKind::Rumor,
                        subject: id.into(),
                        detail: rumor.clone(),
                        quantity: 1,
                    });
                }
            }
        }
        let destination = match activity {
            DailyActivity::Sleep | DailyActivity::CommuteHome => &plan.home,
            DailyActivity::Market | DailyActivity::SeekSupplies => &region.market,
            DailyActivity::Social => &region.tavern,
            DailyActivity::Evacuate | DailyActivity::Shelter => &region.shelter,
            DailyActivity::RespondToAlert => &region.muster_point,
            DailyActivity::QuestDuty => quest.expect("active quest duty"),
            DailyActivity::Patrol | DailyActivity::Travel if !plan.duty_waypoints.is_empty() => {
                &plan.duty_waypoints[usize::from(hour) % plan.duty_waypoints.len()]
            }
            _ => &plan.workplace,
        };
        if changed_stock {
            resident.inventory_revision = resident.inventory_revision.saturating_add(1);
        }
        if changed_stock || plan.activity != activity || &plan.destination != destination {
            if &plan.destination != destination {
                plan.destination = destination.clone();
            }
            plan.activity = activity;
            resident.position = plan.destination.position;
            resident.revision = resident.revision.saturating_add(1);
        }
    }
}

fn valid_place(place: &ResidentPlace) -> bool {
    let ResidentPosition { x, y, z } = place.position;
    !place.id.is_empty() && x.is_finite() && y.is_finite() && z.is_finite()
}

fn apply_flag(flags: &mut BTreeSet<String>, flag: &str, enabled: bool) {
    if enabled {
        flags.insert(flag.into());
    } else {
        flags.remove(flag);
    }
}

fn record(
    region: &mut SocietyRegion,
    minute: u64,
    kind: SocietyEventKind,
    subject: &str,
    detail: &str,
    quantity: u64,
) {
    region.journal.record(SocietyEvent {
        minute,
        kind,
        subject: subject.into(),
        detail: detail.into(),
        quantity,
    });
}
