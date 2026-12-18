//! World-scoped NPC episodic memory and evidence-gated witness store (Wave 304A).
//!
//! Enforces strict physical/epistemic witnessing rules (rejecting occluded-behind-wall,
//! cross-world, secret-source, dead-observer, and invalid-confidence witnesses),
//! deterministic tick-based decay/forgetting, and lossless LIFO savepoints.

use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
use thiserror::Error;

/// Composite deterministic key identifying a single actor's memory of an event
/// concerning a target within a specific world.
#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub struct MemoryKey {
    pub world: String,
    pub owner: String,
    pub target: String,
    pub event: String,
}

impl MemoryKey {
    /// Constructs a new [`MemoryKey`].
    pub fn new(
        world: impl Into<String>,
        owner: impl Into<String>,
        target: impl Into<String>,
        event: impl Into<String>,
    ) -> Self {
        Self {
            world: world.into(),
            owner: owner.into(),
            target: target.into(),
            event: event.into(),
        }
    }

    /// Returns `true` when all four key segments are non-empty after trimming.
    pub fn is_valid(&self) -> bool {
        !self.world.trim().is_empty()
            && !self.owner.trim().is_empty()
            && !self.target.trim().is_empty()
            && !self.event.trim().is_empty()
    }
}

/// Epistemic channel through which an actor acquired an [`Evidence`] record.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum EvidenceVisibility {
    DirectSight,
    DirectHearing,
    SecondhandRumor,
    OccludedBehindWall,
    CrossWorld,
    SecretSource,
}

impl EvidenceVisibility {
    /// Returns `true` for firsthand sensory observation (`DirectSight` or `DirectHearing`).
    pub fn is_direct(self) -> bool {
        matches!(self, Self::DirectSight | Self::DirectHearing)
    }

    /// Returns `true` when the visibility channel is admissible into memory.
    pub fn is_admissible(self) -> bool {
        matches!(
            self,
            Self::DirectSight | Self::DirectHearing | Self::SecondhandRumor
        )
    }
}

/// Provenance-bearing evidence chain entry attached to a memory or rumor.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Evidence {
    pub origin: String,
    pub observer: String,
    pub place: String,
    pub tick: u64,
    pub visibility: EvidenceVisibility,
    pub confidence: f64,
    pub hop: u32,
    pub parent: Option<String>,
}

impl Evidence {
    /// Builds a deterministic identifier for this evidence entry.
    pub fn evidence_id(&self, event: &str) -> String {
        format!("ev:{}:{}:{}:{}", self.origin, event, self.observer, self.hop)
    }

    /// Returns `true` when confidence is finite and in `(0.0, 1.0]`.
    pub fn has_valid_confidence(&self) -> bool {
        self.confidence.is_finite() && self.confidence > 0.0 && self.confidence <= 1.0
    }
}

/// Physical and world-scoping preconditions checked before recording a witness.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct WitnessContext {
    pub observer_world: String,
    pub event_world: String,
    pub observer_alive: bool,
    pub line_of_sight_clear: bool,
    pub source_secret: bool,
}

/// Reasons a witness attempt is rejected to prevent fabricated or impossible memories.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Error, Serialize, Deserialize)]
pub enum WitnessRejectReason {
    #[error("witness rejected: observer is occluded behind a wall")]
    OccludedWall,
    #[error("witness rejected: observer and event belong to different worlds")]
    CrossWorld,
    #[error("witness rejected: event source is secret")]
    SecretSource,
    #[error("witness rejected: observer is dead")]
    DeadObserver,
    #[error("witness rejected: confidence must be finite and within (0.0, 1.0]")]
    InvalidConfidence,
}

/// Errors returned by [`MemoryStore`] savepoint operations.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Error, Serialize, Deserialize)]
pub enum MemorySavepointError {
    #[error("no active savepoint on stack")]
    NoActiveSavepoint,
}

#[derive(Debug, Clone, PartialEq)]
struct MemoryStoreSnapshot {
    entries: BTreeMap<MemoryKey, Evidence>,
    by_owner: BTreeMap<(String, String), BTreeSet<MemoryKey>>,
    by_event_root: BTreeMap<(String, String), BTreeSet<MemoryKey>>,
}

#[derive(Serialize)]
struct CanonicalMemoryState<'a> {
    entries: Vec<(&'a MemoryKey, &'a Evidence)>,
    by_owner: Vec<(&'a (String, String), &'a BTreeSet<MemoryKey>)>,
    by_event_root: Vec<(&'a (String, String), &'a BTreeSet<MemoryKey>)>,
}

/// Deterministic NPC memory store with witness gating, tick-based decay/forgetting,
/// secondary indices, and lossless LIFO savepoints.
#[derive(Debug, Clone, PartialEq, Default, Serialize, Deserialize)]
pub struct MemoryStore {
    entries: BTreeMap<MemoryKey, Evidence>,
    by_owner: BTreeMap<(String, String), BTreeSet<MemoryKey>>,
    by_event_root: BTreeMap<(String, String), BTreeSet<MemoryKey>>,
    #[serde(skip)]
    savepoints: Vec<MemoryStoreSnapshot>,
}

impl MemoryStore {
    /// Creates an empty [`MemoryStore`].
    pub fn new() -> Self {
        Self::default()
    }

    /// Returns the number of stored memories.
    pub fn len(&self) -> usize {
        self.entries.len()
    }

    /// Returns `true` if no memories are stored.
    pub fn is_empty(&self) -> bool {
        self.entries.is_empty()
    }

    /// Returns the current LIFO savepoint stack depth.
    pub fn savepoint_depth(&self) -> usize {
        self.savepoints.len()
    }

    /// Looks up the evidence for `key`.
    pub fn get(&self, key: &MemoryKey) -> Option<&Evidence> {
        self.entries.get(key)
    }

    /// Records a witnessed event after strictly validating all physical and
    /// epistemic preconditions in `ctx`. Never fabricates or stores rejected witnesses.
    pub fn record_witness(
        &mut self,
        key: MemoryKey,
        evidence: Evidence,
        ctx: &WitnessContext,
    ) -> Result<(), WitnessRejectReason> {
        if !ctx.observer_alive {
            return Err(WitnessRejectReason::DeadObserver);
        }
        if ctx.observer_world != ctx.event_world
            || key.world != ctx.event_world
            || evidence.visibility == EvidenceVisibility::CrossWorld
        {
            return Err(WitnessRejectReason::CrossWorld);
        }
        if ctx.source_secret || evidence.visibility == EvidenceVisibility::SecretSource {
            return Err(WitnessRejectReason::SecretSource);
        }
        if !ctx.line_of_sight_clear || evidence.visibility == EvidenceVisibility::OccludedBehindWall {
            return Err(WitnessRejectReason::OccludedWall);
        }
        if !evidence.has_valid_confidence() {
            return Err(WitnessRejectReason::InvalidConfidence);
        }

        self.insert_indexed(key, evidence);
        Ok(())
    }

    /// Records an already-validated secondhand rumor into memory, still rejecting
    /// inadmissible visibility channels and invalid confidence values.
    pub fn record_rumor_evidence(
        &mut self,
        key: MemoryKey,
        evidence: Evidence,
    ) -> Result<(), WitnessRejectReason> {
        match evidence.visibility {
            EvidenceVisibility::CrossWorld => return Err(WitnessRejectReason::CrossWorld),
            EvidenceVisibility::SecretSource => return Err(WitnessRejectReason::SecretSource),
            EvidenceVisibility::OccludedBehindWall => return Err(WitnessRejectReason::OccludedWall),
            EvidenceVisibility::DirectSight
            | EvidenceVisibility::DirectHearing
            | EvidenceVisibility::SecondhandRumor => {}
        }
        if !evidence.has_valid_confidence() {
            return Err(WitnessRejectReason::InvalidConfidence);
        }
        self.insert_indexed(key, evidence);
        Ok(())
    }

    /// Applies deterministic exponential decay over elapsed ticks since each
    /// entry's `tick` and forgets entries whose confidence falls below `forget_threshold`.
    /// Returns the number of forgotten entries.
    pub fn decay_and_forget(
        &mut self,
        current_tick: u64,
        half_life_ticks: u64,
        forget_threshold: f64,
    ) -> usize {
        let threshold = if forget_threshold.is_finite() {
            forget_threshold.max(0.0)
        } else {
            0.0
        };

        let mut to_remove: Vec<MemoryKey> = Vec::new();
        for (key, evidence) in &mut self.entries {
            let elapsed = current_tick.saturating_sub(evidence.tick);
            if half_life_ticks > 0 && elapsed > 0 {
                let factor = 0.5_f64.powf(elapsed as f64 / half_life_ticks as f64);
                evidence.confidence *= factor;
                evidence.tick = current_tick;
            }
            if !evidence.confidence.is_finite() || evidence.confidence < threshold {
                to_remove.push(key.clone());
            }
        }

        let removed_count = to_remove.len();
        for key in to_remove {
            self.remove_indexed(&key);
        }
        removed_count
    }

    /// Removes a memory entry and cleans up all secondary indices.
    pub fn remove(&mut self, key: &MemoryKey) -> Option<Evidence> {
        self.remove_indexed(key)
    }

    /// Returns all memories owned by `(world, owner)` in deterministic key order.
    pub fn entries_for_owner(&self, world: &str, owner: &str) -> Vec<(&MemoryKey, &Evidence)> {
        let Some(keys) = self
            .by_owner
            .get(&(world.to_string(), owner.to_string()))
        else {
            return Vec::new();
        };
        keys.iter()
            .filter_map(|k| self.entries.get_key_value(k))
            .collect()
    }

    /// Returns all memories sharing the `(origin, event)` root in deterministic key order.
    pub fn entries_for_root(&self, origin: &str, event: &str) -> Vec<(&MemoryKey, &Evidence)> {
        let Some(keys) = self
            .by_event_root
            .get(&(origin.to_string(), event.to_string()))
        else {
            return Vec::new();
        };
        keys.iter()
            .filter_map(|k| self.entries.get_key_value(k))
            .collect()
    }

    /// Verifies 1-to-1 consistency between primary entries and all secondary indices.
    pub fn verify_index_integrity(&self) -> bool {
        let mut expected_owner: BTreeMap<(String, String), BTreeSet<MemoryKey>> = BTreeMap::new();
        let mut expected_root: BTreeMap<(String, String), BTreeSet<MemoryKey>> = BTreeMap::new();

        for (key, evidence) in &self.entries {
            expected_owner
                .entry((key.world.clone(), key.owner.clone()))
                .or_default()
                .insert(key.clone());
            expected_root
                .entry((evidence.origin.clone(), key.event.clone()))
                .or_default()
                .insert(key.clone());
        }

        self.by_owner == expected_owner && self.by_event_root == expected_root
    }

    /// Pushes a full snapshot of primary and secondary indices onto the LIFO savepoint stack.
    pub fn push_savepoint(&mut self) -> usize {
        let index = self.savepoints.len();
        self.savepoints.push(MemoryStoreSnapshot {
            entries: self.entries.clone(),
            by_owner: self.by_owner.clone(),
            by_event_root: self.by_event_root.clone(),
        });
        index
    }

    /// Losslessly rolls back to the most recent LIFO savepoint, restoring primary
    /// and all secondary indices bit-for-bit.
    pub fn rollback_savepoint(&mut self) -> Result<(), MemorySavepointError> {
        let Some(snapshot) = self.savepoints.pop() else {
            return Err(MemorySavepointError::NoActiveSavepoint);
        };
        self.entries = snapshot.entries;
        self.by_owner = snapshot.by_owner;
        self.by_event_root = snapshot.by_event_root;
        Ok(())
    }

    /// Commits the most recent LIFO savepoint while retaining the current state.
    pub fn commit_savepoint(&mut self) -> Result<(), MemorySavepointError> {
        if self.savepoints.pop().is_none() {
            return Err(MemorySavepointError::NoActiveSavepoint);
        }
        Ok(())
    }

    /// Serializes primary and secondary indices into canonical deterministic JSON.
    pub fn canonical_state_json(&self) -> Result<String, serde_json::Error> {
        let state = CanonicalMemoryState {
            entries: self.entries.iter().collect(),
            by_owner: self.by_owner.iter().collect(),
            by_event_root: self.by_event_root.iter().collect(),
        };
        serde_json::to_string(&state)
    }

    fn insert_indexed(&mut self, key: MemoryKey, evidence: Evidence) {
        if let Some(old) = self.entries.get(&key) {
            let old_root = (old.origin.clone(), key.event.clone());
            if let Some(set) = self.by_event_root.get_mut(&old_root) {
                set.remove(&key);
                if set.is_empty() {
                    self.by_event_root.remove(&old_root);
                }
            }
        }

        let owner_key = (key.world.clone(), key.owner.clone());
        let root_key = (evidence.origin.clone(), key.event.clone());
        self.by_owner
            .entry(owner_key)
            .or_default()
            .insert(key.clone());
        self.by_event_root
            .entry(root_key)
            .or_default()
            .insert(key.clone());
        self.entries.insert(key, evidence);
    }

    fn remove_indexed(&mut self, key: &MemoryKey) -> Option<Evidence> {
        let removed = self.entries.remove(key)?;
        let owner_key = (key.world.clone(), key.owner.clone());
        if let Some(set) = self.by_owner.get_mut(&owner_key) {
            set.remove(key);
            if set.is_empty() {
                self.by_owner.remove(&owner_key);
            }
        }
        let root_key = (removed.origin.clone(), key.event.clone());
        if let Some(set) = self.by_event_root.get_mut(&root_key) {
            set.remove(key);
            if set.is_empty() {
                self.by_event_root.remove(&root_key);
            }
        }
        Some(removed)
    }
}
