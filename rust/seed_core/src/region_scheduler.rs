//! Multi-region deterministic event scheduler, dormant boundary-preserving aggregation,
//! and strict two-phase single-identity entity migration (Blueprint §3.4, Seat 302B).

use crate::dormant_region::DormantRegionState;
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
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
                if seen.insert(entity_id.as_str(), region_id.as_str()).is_some() {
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
                    let mut t = start_tick.saturating_add(self.fine_step_interval);
                    while t <= target_tick {
                        self.schedule_entry(t, &region_id, RegionEventKind::FineStep);
                        t = t.saturating_add(self.fine_step_interval);
                    }
                    if target_tick.saturating_sub(start_tick) % self.fine_step_interval != 0 {
                        self.schedule_entry(target_tick, &region_id, RegionEventKind::FineStep);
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
