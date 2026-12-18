//! Personality profile, ecological habit flags, and transactional bidirectional
//! affinity ledger with lossless LIFO savepoint/rollback support.

use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use thiserror::Error;

/// Errors returned by [`AffinityStore`] operations.
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum AffinityError {
    #[error("actor or target id must not be empty")]
    EmptyActorId,
    #[error("invalid savepoint {requested} (active savepoints: {active})")]
    InvalidSavepoint { requested: usize, active: usize },
}

/// Seven-axis creature/NPC personality vector, each normalized to `0.0..=1.0`.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct PersonalityProfile {
    pub aggression: f32,
    pub curiosity: f32,
    pub sociability: f32,
    pub courage: f32,
    pub greed: f32,
    pub loyalty: f32,
    pub intelligence: f32,
}

impl Default for PersonalityProfile {
    fn default() -> Self {
        Self {
            aggression: 0.5,
            curiosity: 0.5,
            sociability: 0.5,
            courage: 0.5,
            greed: 0.5,
            loyalty: 0.5,
            intelligence: 0.5,
        }
    }
}

impl PersonalityProfile {
    /// Constructs a new personality profile with every axis clamped to `0.0..=1.0`.
    #[allow(clippy::too_many_arguments)]
    pub fn new(
        aggression: f32,
        curiosity: f32,
        sociability: f32,
        courage: f32,
        greed: f32,
        loyalty: f32,
        intelligence: f32,
    ) -> Self {
        Self {
            aggression: clamp01(aggression),
            curiosity: clamp01(curiosity),
            sociability: clamp01(sociability),
            courage: clamp01(courage),
            greed: clamp01(greed),
            loyalty: clamp01(loyalty),
            intelligence: clamp01(intelligence),
        }
    }

    /// Returns a copy with all axes sanitized into `0.0..=1.0`.
    pub fn clamped(&self) -> Self {
        Self::new(
            self.aggression,
            self.curiosity,
            self.sociability,
            self.courage,
            self.greed,
            self.loyalty,
            self.intelligence,
        )
    }

    /// Returns `true` if every axis is finite and within `0.0..=1.0`.
    pub fn is_valid(&self) -> bool {
        let axes = [
            self.aggression,
            self.curiosity,
            self.sociability,
            self.courage,
            self.greed,
            self.loyalty,
            self.intelligence,
        ];
        axes.iter().all(|v| v.is_finite() && (0.0..=1.0).contains(v))
    }
}

/// Ecological habit bit-like flags governing circadian rhythm, diet, habitat,
/// and environmental reactions.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct HabitFlags {
    pub pack_social: bool,
    pub nocturnal: bool,
    pub diurnal: bool,
    pub forager: bool,
    pub predator: bool,
    pub scavenger: bool,
    pub aquatic: bool,
    pub burrowing: bool,
    pub territorial: bool,
    pub fire_fearing: bool,
}

impl HabitFlags {
    /// Returns `true` when `day_phase01` falls in the daytime window `[0.25, 0.75)`.
    pub fn is_daytime(day_phase01: f32) -> bool {
        let phase = normalize_phase(day_phase01);
        (0.25..0.75).contains(&phase)
    }

    /// Returns a rest-drive bias in `0.0..=1.0` based on nocturnal/diurnal habits
    /// and the current `day_phase01` (`0.0` = midnight, `0.5` = noon).
    pub fn circadian_rest_drive(&self, day_phase01: f32) -> f32 {
        let daytime = Self::is_daytime(day_phase01);
        match (self.nocturnal, self.diurnal) {
            (true, false) => {
                if daytime {
                    0.85
                } else {
                    0.05
                }
            }
            (false, true) => {
                if daytime {
                    0.05
                } else {
                    0.85
                }
            }
            (true, true) => 0.25,
            (false, false) => {
                if daytime {
                    0.15
                } else {
                    0.55
                }
            }
        }
    }
}

/// Directed relationship record from `owner_id` toward `target_id`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct AffinityEntry {
    pub affinity: f32,
    pub hostility: f32,
    pub trust: f32,
    pub last_updated_tick: u64,
    pub memory_tags: Vec<String>,
}

impl Default for AffinityEntry {
    fn default() -> Self {
        Self {
            affinity: 0.0,
            hostility: 0.0,
            trust: 0.0,
            last_updated_tick: 0,
            memory_tags: Vec::new(),
        }
    }
}

impl AffinityEntry {
    /// Clamps `affinity` to `-1.0..=1.0`, and `hostility`/`trust` to `0.0..=1.0`.
    pub fn clamp_in_place(&mut self) {
        self.affinity = clamp_range(self.affinity, -1.0, 1.0, 0.0);
        self.hostility = clamp01(self.hostility);
        self.trust = clamp01(self.trust);
    }

    /// Appends a memory tag if non-empty and not already present.
    pub fn push_tag(&mut self, tag: &str) {
        let trimmed = tag.trim();
        if !trimmed.is_empty() && !self.memory_tags.iter().any(|existing| existing == trimmed) {
            self.memory_tags.push(trimmed.to_string());
        }
    }
}

/// Deterministic, bidirectional affinity/hostility/trust store with lossless
/// LIFO savepoint and rollback semantics.
#[derive(Debug, Clone, PartialEq, Default, Serialize, Deserialize)]
pub struct AffinityStore {
    entries: BTreeMap<(String, String), AffinityEntry>,
    #[serde(skip)]
    savepoints: Vec<BTreeMap<(String, String), AffinityEntry>>,
}

impl AffinityStore {
    /// Creates an empty affinity store.
    pub fn new() -> Self {
        Self::default()
    }

    /// Returns the number of directed relationship entries stored.
    pub fn len(&self) -> usize {
        self.entries.len()
    }

    /// Returns `true` if no entries are stored.
    pub fn is_empty(&self) -> bool {
        self.entries.is_empty()
    }

    /// Returns the current number of active savepoints on the LIFO stack.
    pub fn savepoint_depth(&self) -> usize {
        self.savepoints.len()
    }

    /// Looks up a directed entry from `owner_id` toward `target_id`.
    pub fn get(&self, owner_id: &str, target_id: &str) -> Option<&AffinityEntry> {
        self.entries
            .get(&(owner_id.to_string(), target_id.to_string()))
    }

    /// Returns a copy of the directed entry or a neutral default if absent.
    pub fn get_or_default(&self, owner_id: &str, target_id: &str) -> AffinityEntry {
        self.get(owner_id, target_id).cloned().unwrap_or_default()
    }

    /// Inserts or replaces a directed relationship entry.
    pub fn set(
        &mut self,
        owner_id: impl Into<String>,
        target_id: impl Into<String>,
        mut entry: AffinityEntry,
    ) -> Result<(), AffinityError> {
        let owner = owner_id.into();
        let target = target_id.into();
        if owner.trim().is_empty() || target.trim().is_empty() {
            return Err(AffinityError::EmptyActorId);
        }
        entry.clamp_in_place();
        self.entries.insert((owner, target), entry);
        Ok(())
    }

    /// Applies deltas to the directed relationship `(owner_id, target_id)` and
    /// optionally appends a memory tag.
    #[allow(clippy::too_many_arguments)]
    pub fn adjust(
        &mut self,
        owner_id: impl Into<String>,
        target_id: impl Into<String>,
        delta_affinity: f32,
        delta_hostility: f32,
        delta_trust: f32,
        tick: u64,
        memory_tag: Option<&str>,
    ) -> Result<AffinityEntry, AffinityError> {
        let owner = owner_id.into();
        let target = target_id.into();
        if owner.trim().is_empty() || target.trim().is_empty() {
            return Err(AffinityError::EmptyActorId);
        }
        let entry = self.entries.entry((owner, target)).or_default();
        entry.affinity += finite_or_zero(delta_affinity);
        entry.hostility += finite_or_zero(delta_hostility);
        entry.trust += finite_or_zero(delta_trust);
        entry.last_updated_tick = tick;
        if let Some(tag) = memory_tag {
            entry.push_tag(tag);
        }
        entry.clamp_in_place();
        Ok(entry.clone())
    }

    /// Applies symmetric deltas to both `(a, b)` and `(b, a)`.
    #[allow(clippy::too_many_arguments)]
    pub fn adjust_bidirectional(
        &mut self,
        actor_a: &str,
        actor_b: &str,
        delta_affinity: f32,
        delta_hostility: f32,
        delta_trust: f32,
        tick: u64,
        memory_tag: Option<&str>,
    ) -> Result<(AffinityEntry, AffinityEntry), AffinityError> {
        let ab = self.adjust(
            actor_a,
            actor_b,
            delta_affinity,
            delta_hostility,
            delta_trust,
            tick,
            memory_tag,
        )?;
        let ba = self.adjust(
            actor_b,
            actor_a,
            delta_affinity,
            delta_hostility,
            delta_trust,
            tick,
            memory_tag,
        )?;
        Ok((ab, ba))
    }

    /// Removes a directed relationship entry, returning the previous value if any.
    pub fn remove(&mut self, owner_id: &str, target_id: &str) -> Option<AffinityEntry> {
        self.entries
            .remove(&(owner_id.to_string(), target_id.to_string()))
    }

    /// Pushes a full snapshot onto the LIFO savepoint stack and returns its handle.
    pub fn create_savepoint(&mut self) -> usize {
        let sp = self.savepoints.len();
        self.savepoints.push(self.entries.clone());
        sp
    }

    /// Losslessly rolls back the store to savepoint `sp`, popping `sp` and any
    /// nested savepoints created after it.
    pub fn rollback_to_savepoint(&mut self, sp: usize) -> Result<(), AffinityError> {
        if sp >= self.savepoints.len() {
            return Err(AffinityError::InvalidSavepoint {
                requested: sp,
                active: self.savepoints.len(),
            });
        }
        let snapshot = self.savepoints[sp].clone();
        self.savepoints.truncate(sp);
        self.entries = snapshot;
        Ok(())
    }

    /// Commits changes since savepoint `sp`, discarding `sp` and any newer nested
    /// savepoints while keeping the current ledger state.
    pub fn commit_savepoint(&mut self, sp: usize) -> Result<(), AffinityError> {
        if sp >= self.savepoints.len() {
            return Err(AffinityError::InvalidSavepoint {
                requested: sp,
                active: self.savepoints.len(),
            });
        }
        self.savepoints.truncate(sp);
        Ok(())
    }
}

fn clamp01(value: f32) -> f32 {
    clamp_range(value, 0.0, 1.0, 0.5)
}

fn clamp_range(value: f32, min: f32, max: f32, fallback: f32) -> f32 {
    if !value.is_finite() {
        fallback
    } else {
        value.clamp(min, max)
    }
}

fn finite_or_zero(value: f32) -> f32 {
    if value.is_finite() {
        value
    } else {
        0.0
    }
}

fn normalize_phase(day_phase01: f32) -> f32 {
    if !day_phase01.is_finite() {
        return 0.5;
    }
    let rem = day_phase01 % 1.0;
    if rem < 0.0 {
        rem + 1.0
    } else {
        rem
    }
}

/// Append-only 304A personality helpers for rumor skepticism, gossip propensity,
/// and memory retention scaling.
impl PersonalityProfile {
    /// Returns a normalized skepticism factor in `0.0..=1.0` used to resist
    /// low-confidence secondhand rumors.
    pub fn rumor_skepticism(&self) -> f64 {
        let clamped = self.clamped();
        let raw = (clamped.intelligence as f64) * 0.65 + (1.0 - clamped.sociability as f64) * 0.35;
        raw.clamp(0.0, 1.0)
    }

    /// Returns a normalized propensity in `0.0..=1.0` for relaying rumors
    /// during actor contact.
    pub fn gossip_propensity(&self) -> f64 {
        let clamped = self.clamped();
        let raw = (clamped.sociability as f64) * 0.70 + (clamped.curiosity as f64) * 0.30;
        raw.clamp(0.0, 1.0)
    }

    /// Returns a memory retention multiplier in `0.5..=1.0` scaling how slowly
    /// witnessed events decay for this actor.
    pub fn memory_retention_factor(&self) -> f64 {
        let clamped = self.clamped();
        (0.5 + 0.5 * (clamped.intelligence as f64)).clamp(0.5, 1.0)
    }
}

/// World-scoped NPC personality and habit binding (304A append-only extension).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct NpcPersonalityRecord {
    pub world: String,
    pub actor_id: String,
    #[serde(default)]
    pub profile: PersonalityProfile,
    #[serde(default)]
    pub habits: HabitFlags,
    #[serde(default)]
    pub trait_tags: Vec<String>,
}

impl NpcPersonalityRecord {
    /// Constructs a new world-scoped NPC personality record with clamped axes.
    pub fn new(
        world: impl Into<String>,
        actor_id: impl Into<String>,
        profile: PersonalityProfile,
        habits: HabitFlags,
    ) -> Self {
        Self {
            world: world.into(),
            actor_id: actor_id.into(),
            profile: profile.clamped(),
            habits,
            trait_tags: Vec::new(),
        }
    }

    /// Appends a unique non-empty trait tag.
    pub fn push_trait_tag(&mut self, tag: &str) {
        let trimmed = tag.trim();
        if !trimmed.is_empty() && !self.trait_tags.iter().any(|existing| existing == trimmed) {
            self.trait_tags.push(trimmed.to_string());
        }
    }
}
