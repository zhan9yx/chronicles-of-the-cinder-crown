//! Rumor evidence chain propagation network (Wave 304A).
//!
//! Propagates [`Evidence`] along real actor contact/travel with strict `(origin, event)`
//! root deduplication (preventing `A -> B -> C -> A` self-amplification), per-hop
//! confidence attenuation, firsthand eyewitness correction, and LIFO savepoints.

use crate::memory::{Evidence, EvidenceVisibility};
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use thiserror::Error;

/// Default multiplicative confidence attenuation factor applied per relay hop.
pub const DEFAULT_HOP_DECAY: f64 = 0.75;

/// Default minimum confidence floor below which attenuated rumors stop propagating.
pub const DEFAULT_MIN_CONFIDENCE: f64 = 0.05;

/// Default maximum hop count allowed for secondhand rumor propagation.
pub const DEFAULT_MAX_HOPS: u32 = 8;

/// Errors returned by [`RumorNetwork`] operations.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Error, Serialize, Deserialize)]
pub enum RumorError {
    #[error("identifier must not be empty")]
    EmptyIdentifier,
    #[error("decay factor must be finite and strictly within (0.0, 1.0)")]
    InvalidDecayFactor,
    #[error("evidence confidence must be finite and within (0.0, 1.0]")]
    InvalidConfidence,
    #[error("expected firsthand eyewitness evidence (DirectSight or DirectHearing, hop == 0)")]
    NotFirsthandEvidence,
    #[error("source actor holds no evidence for the requested (origin, event) root")]
    SourceEvidenceNotFound,
    #[error("no active savepoint on stack")]
    NoActiveSavepoint,
}

/// Outcome of attempting to relay a rumor from one actor to another.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub enum RumorRelayOutcome {
    /// Rumor propagated with incremented hop and attenuated confidence.
    Propagated { hop: u32, confidence: f64 },
    /// Relay was deduplicated because the recipient already knows this `(origin, event)`
    /// root (including feedback loops like `A -> B -> C -> A`) with equal or stronger
    /// evidence, or is the origin itself. Zero self-amplification occurred.
    DeduplicatedSameRoot,
    /// Attenuated rumor fell below `min_confidence` or exceeded `max_hops`.
    AttenuatedBelowFloor,
}

/// Outcome of applying firsthand eyewitness correction to an actor's held rumors.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RumorCorrectionOutcome {
    pub overridden_secondhand_count: usize,
    pub active_evidence: Evidence,
}

/// Composite key `(world, holder, origin, event)` enforcing strict `(origin, event)`
/// root deduplication per `(world, holder)`.
#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub struct RumorRootKey {
    pub world: String,
    pub holder: String,
    pub origin: String,
    pub event: String,
}

impl RumorRootKey {
    pub fn new(
        world: impl Into<String>,
        holder: impl Into<String>,
        origin: impl Into<String>,
        event: impl Into<String>,
    ) -> Self {
        Self {
            world: world.into(),
            holder: holder.into(),
            origin: origin.into(),
            event: event.into(),
        }
    }
}

/// Deterministic rumor propagation network with `(origin, event)` root deduplication,
/// per-hop attenuation, firsthand eyewitness correction, and LIFO savepoints.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RumorNetwork {
    decay_factor: f64,
    min_confidence: f64,
    max_hops: u32,
    records: BTreeMap<RumorRootKey, Evidence>,
    #[serde(skip)]
    savepoints: Vec<BTreeMap<RumorRootKey, Evidence>>,
}

impl Default for RumorNetwork {
    fn default() -> Self {
        Self {
            decay_factor: DEFAULT_HOP_DECAY,
            min_confidence: DEFAULT_MIN_CONFIDENCE,
            max_hops: DEFAULT_MAX_HOPS,
            records: BTreeMap::new(),
            savepoints: Vec::new(),
        }
    }
}

impl RumorNetwork {
    /// Creates a new [`RumorNetwork`] with default attenuation parameters.
    pub fn new() -> Self {
        Self::default()
    }

    /// Creates a [`RumorNetwork`] with an explicit hop decay factor in `(0.0, 1.0)`.
    pub fn with_decay_factor(decay_factor: f64) -> Result<Self, RumorError> {
        if !decay_factor.is_finite() || decay_factor <= 0.0 || decay_factor >= 1.0 {
            return Err(RumorError::InvalidDecayFactor);
        }
        Ok(Self {
            decay_factor,
            ..Self::default()
        })
    }

    /// Returns the per-hop confidence decay factor.
    pub fn decay_factor(&self) -> f64 {
        self.decay_factor
    }

    /// Returns the total number of `(world, holder, origin, event)` records stored.
    pub fn len(&self) -> usize {
        self.records.len()
    }

    /// Returns `true` if no rumor records are stored.
    pub fn is_empty(&self) -> bool {
        self.records.is_empty()
    }

    /// Seeds a firsthand eyewitness observation (`hop == 0`, direct visibility).
    pub fn seed_firsthand(
        &mut self,
        world: impl Into<String>,
        event: impl Into<String>,
        evidence: Evidence,
    ) -> Result<(), RumorError> {
        let world = world.into();
        let event = event.into();
        if world.trim().is_empty()
            || event.trim().is_empty()
            || evidence.origin.trim().is_empty()
            || evidence.observer.trim().is_empty()
        {
            return Err(RumorError::EmptyIdentifier);
        }
        if !evidence.visibility.is_direct() || evidence.hop != 0 {
            return Err(RumorError::NotFirsthandEvidence);
        }
        if !evidence.has_valid_confidence() {
            return Err(RumorError::InvalidConfidence);
        }

        let key = RumorRootKey::new(world, evidence.observer.clone(), evidence.origin.clone(), event);
        self.records.insert(key, evidence);
        Ok(())
    }

    /// Seeds a secondhand rumor directly (for initial world state or distorted rumor scenarios).
    pub fn seed_secondhand(
        &mut self,
        world: impl Into<String>,
        holder: impl Into<String>,
        event: impl Into<String>,
        evidence: Evidence,
    ) -> Result<(), RumorError> {
        let world = world.into();
        let holder = holder.into();
        let event = event.into();
        if world.trim().is_empty()
            || holder.trim().is_empty()
            || event.trim().is_empty()
            || evidence.origin.trim().is_empty()
        {
            return Err(RumorError::EmptyIdentifier);
        }
        if !evidence.has_valid_confidence() {
            return Err(RumorError::InvalidConfidence);
        }
        let key = RumorRootKey::new(world, holder, evidence.origin.clone(), event);
        self.records.insert(key, evidence);
        Ok(())
    }

    /// Relays an existing `(origin, event)` rumor from `from_actor` to `to_actor`
    /// inside `world`, incrementing `hop` by 1 and multiplying confidence by `decay_factor`.
    ///
    /// Deduplicates strictly by `(origin, event)` root: feedback loops such as
    /// `A -> B -> C -> A` NEVER self-amplify confidence.
    #[allow(clippy::too_many_arguments)]
    pub fn relay(
        &mut self,
        world: &str,
        from_actor: &str,
        to_actor: &str,
        origin: &str,
        event: &str,
        place: &str,
        tick: u64,
    ) -> Result<RumorRelayOutcome, RumorError> {
        if world.trim().is_empty()
            || from_actor.trim().is_empty()
            || to_actor.trim().is_empty()
            || origin.trim().is_empty()
            || event.trim().is_empty()
        {
            return Err(RumorError::EmptyIdentifier);
        }

        let src_key = RumorRootKey::new(world, from_actor, origin, event);
        let Some(source) = self.records.get(&src_key).cloned() else {
            return Err(RumorError::SourceEvidenceNotFound);
        };

        // Self-relay or echo back to the original eyewitness/origin never amplifies.
        if from_actor == to_actor || to_actor == origin {
            return Ok(RumorRelayOutcome::DeduplicatedSameRoot);
        }

        if source.hop >= self.max_hops {
            return Ok(RumorRelayOutcome::AttenuatedBelowFloor);
        }

        let next_hop = source.hop.saturating_add(1);
        let next_confidence = source.confidence * self.decay_factor;
        if !next_confidence.is_finite() || next_confidence < self.min_confidence {
            return Ok(RumorRelayOutcome::AttenuatedBelowFloor);
        }

        let dst_key = RumorRootKey::new(world, to_actor, origin, event);
        if let Some(existing) = self.records.get(&dst_key) {
            // Strict root deduplication: never combine/amplify confidence from the same
            // (origin, event) root; never overwrite firsthand evidence with secondhand.
            if existing.visibility.is_direct() || existing.confidence >= next_confidence {
                return Ok(RumorRelayOutcome::DeduplicatedSameRoot);
            }
        }

        let relayed = Evidence {
            origin: origin.to_string(),
            observer: to_actor.to_string(),
            place: place.to_string(),
            tick,
            visibility: EvidenceVisibility::SecondhandRumor,
            confidence: next_confidence,
            hop: next_hop,
            parent: Some(from_actor.to_string()),
        };
        self.records.insert(dst_key, relayed);

        Ok(RumorRelayOutcome::Propagated {
            hop: next_hop,
            confidence: next_confidence,
        })
    }

    /// Overrides any false or distorted secondhand rumors held by `(world, holder)`
    /// for `event` with verified firsthand eyewitness `direct_evidence`.
    pub fn correct_with_firsthand(
        &mut self,
        world: &str,
        holder: &str,
        event: &str,
        direct_evidence: Evidence,
    ) -> Result<RumorCorrectionOutcome, RumorError> {
        if world.trim().is_empty()
            || holder.trim().is_empty()
            || event.trim().is_empty()
            || direct_evidence.origin.trim().is_empty()
        {
            return Err(RumorError::EmptyIdentifier);
        }
        if !direct_evidence.visibility.is_direct() || direct_evidence.hop != 0 {
            return Err(RumorError::NotFirsthandEvidence);
        }
        if !direct_evidence.has_valid_confidence() {
            return Err(RumorError::InvalidConfidence);
        }

        let stale_keys: Vec<RumorRootKey> = self
            .records
            .iter()
            .filter(|(k, ev)| {
                k.world == world
                    && k.holder == holder
                    && k.event == event
                    && ev.visibility == EvidenceVisibility::SecondhandRumor
            })
            .map(|(k, _)| k.clone())
            .collect();

        let overridden_secondhand_count = stale_keys.len();
        for key in stale_keys {
            self.records.remove(&key);
        }

        let direct_key = RumorRootKey::new(world, holder, direct_evidence.origin.clone(), event);
        self.records.insert(direct_key, direct_evidence.clone());

        Ok(RumorCorrectionOutcome {
            overridden_secondhand_count,
            active_evidence: direct_evidence,
        })
    }

    /// Looks up a specific `(world, holder, origin, event)` evidence record.
    pub fn get(
        &self,
        world: &str,
        holder: &str,
        origin: &str,
        event: &str,
    ) -> Option<&Evidence> {
        let key = RumorRootKey::new(world, holder, origin, event);
        self.records.get(&key)
    }

    /// Returns all active evidence records held by `(world, holder)` for `event`.
    pub fn evidence_for_event(&self, world: &str, holder: &str, event: &str) -> Vec<&Evidence> {
        self.records
            .iter()
            .filter(|(k, _)| k.world == world && k.holder == holder && k.event == event)
            .map(|(_, ev)| ev)
            .collect()
    }

    /// Returns the effective confidence `(world, holder)` assigns to `event`:
    /// takes the strongest distinct root without ever summing duplicate echoes.
    pub fn effective_confidence(&self, world: &str, holder: &str, event: &str) -> f64 {
        self.evidence_for_event(world, holder, event)
            .into_iter()
            .map(|ev| ev.confidence)
            .fold(0.0_f64, f64::max)
    }

    /// Pushes a snapshot onto the LIFO savepoint stack.
    pub fn push_savepoint(&mut self) -> usize {
        let index = self.savepoints.len();
        self.savepoints.push(self.records.clone());
        index
    }

    /// Rolls back to the most recent LIFO savepoint.
    pub fn rollback_savepoint(&mut self) -> Result<(), RumorError> {
        let Some(snapshot) = self.savepoints.pop() else {
            return Err(RumorError::NoActiveSavepoint);
        };
        self.records = snapshot;
        Ok(())
    }

    /// Commits the most recent LIFO savepoint.
    pub fn commit_savepoint(&mut self) -> Result<(), RumorError> {
        if self.savepoints.pop().is_none() {
            return Err(RumorError::NoActiveSavepoint);
        }
        Ok(())
    }
}
