//! Directional world-scoped relationship graph with lossless LIFO savepoints (Wave 304A).
//!
//! Replaces legacy JS `HiddenAffinityAndNpcLifeAI` lossy opaque bond snapshots and
//! player-centric keying with a strict directional `(world, owner) -> target` graph
//! storing `affinity`, `trust`, `fear`, and `evidence_ids`, plus secondary indices
//! restored bit-for-bit on rollback.

use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
use thiserror::Error;

/// Directional relationship identity key `(world, owner) -> target`.
#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub struct RelationshipKey {
    pub world: String,
    pub owner: String,
    pub target: String,
}

impl RelationshipKey {
    /// Constructs a new [`RelationshipKey`].
    pub fn new(
        world: impl Into<String>,
        owner: impl Into<String>,
        target: impl Into<String>,
    ) -> Self {
        Self {
            world: world.into(),
            owner: owner.into(),
            target: target.into(),
        }
    }
}

/// Directed relationship state from `owner` toward `target` within `world`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RelationshipEdge {
    pub affinity: f64,
    pub trust: f64,
    pub fear: f64,
    pub evidence_ids: Vec<String>,
    pub last_updated_tick: u64,
}

impl Default for RelationshipEdge {
    fn default() -> Self {
        Self {
            affinity: 0.0,
            trust: 0.0,
            fear: 0.0,
            evidence_ids: Vec::new(),
            last_updated_tick: 0,
        }
    }
}

impl RelationshipEdge {
    /// Clamps `affinity` to `-1.0..=1.0`, and `trust`/`fear` to `0.0..=1.0`,
    /// while deduplicating non-empty `evidence_ids`.
    pub fn sanitize_in_place(&mut self) {
        self.affinity = self.affinity.clamp(-1.0, 1.0);
        self.trust = self.trust.clamp(0.0, 1.0);
        self.fear = self.fear.clamp(0.0, 1.0);
        let mut seen = BTreeSet::new();
        let mut clean = Vec::with_capacity(self.evidence_ids.len());
        for id in &self.evidence_ids {
            let trimmed = id.trim();
            if !trimmed.is_empty() && seen.insert(trimmed.to_string()) {
                clean.push(trimmed.to_string());
            }
        }
        self.evidence_ids = clean;
    }

    /// Appends an evidence ID if non-empty and not already cited.
    pub fn push_evidence_id(&mut self, evidence_id: &str) {
        let trimmed = evidence_id.trim();
        if !trimmed.is_empty() && !self.evidence_ids.iter().any(|existing| existing == trimmed) {
            self.evidence_ids.push(trimmed.to_string());
        }
    }
}

/// Errors returned by [`RelationshipGraph`] operations.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Error, Serialize, Deserialize)]
pub enum RelationshipError {
    #[error("world, owner, and target identifiers must not be empty")]
    EmptyIdentifier,
    #[error("owner and target must be distinct actors")]
    SelfRelationshipForbidden,
    #[error("relationship values and deltas must be finite numbers")]
    NonFiniteValue,
    #[error("no active savepoint on stack")]
    NoActiveSavepoint,
}

#[derive(Debug, Clone, PartialEq)]
struct RelationshipSnapshot {
    edges: BTreeMap<RelationshipKey, RelationshipEdge>,
    outgoing_by_owner: BTreeMap<(String, String), BTreeSet<String>>,
    incoming_by_target: BTreeMap<(String, String), BTreeSet<String>>,
    edges_by_evidence: BTreeMap<String, BTreeSet<RelationshipKey>>,
}

#[derive(Serialize)]
struct CanonicalRelationshipState<'a> {
    edges: Vec<(&'a RelationshipKey, &'a RelationshipEdge)>,
    outgoing_by_owner: Vec<(&'a (String, String), &'a BTreeSet<String>)>,
    incoming_by_target: Vec<(&'a (String, String), &'a BTreeSet<String>)>,
    edges_by_evidence: Vec<(&'a String, &'a BTreeSet<RelationshipKey>)>,
}

/// Directional `(world, owner) -> target` relationship graph with secondary
/// adjacency and evidence indices, all restored bit-for-bit on LIFO rollback.
#[derive(Debug, Clone, PartialEq, Default, Serialize, Deserialize)]
pub struct RelationshipGraph {
    edges: BTreeMap<RelationshipKey, RelationshipEdge>,
    outgoing_by_owner: BTreeMap<(String, String), BTreeSet<String>>,
    incoming_by_target: BTreeMap<(String, String), BTreeSet<String>>,
    edges_by_evidence: BTreeMap<String, BTreeSet<RelationshipKey>>,
    #[serde(skip)]
    savepoints: Vec<RelationshipSnapshot>,
}

impl RelationshipGraph {
    /// Creates an empty [`RelationshipGraph`].
    pub fn new() -> Self {
        Self::default()
    }

    /// Returns the number of directed edges stored.
    pub fn len(&self) -> usize {
        self.edges.len()
    }

    /// Returns `true` if no edges are stored.
    pub fn is_empty(&self) -> bool {
        self.edges.is_empty()
    }

    /// Returns the current LIFO savepoint stack depth.
    pub fn savepoint_depth(&self) -> usize {
        self.savepoints.len()
    }

    /// Looks up the directed relationship from `(world, owner)` toward `target`.
    pub fn get(&self, world: &str, owner: &str, target: &str) -> Option<&RelationshipEdge> {
        let key = RelationshipKey::new(world, owner, target);
        self.edges.get(&key)
    }

    /// Inserts or replaces a directed relationship edge and synchronizes all
    /// secondary indices (`outgoing_by_owner`, `incoming_by_target`, `edges_by_evidence`).
    pub fn set_edge(
        &mut self,
        world: impl Into<String>,
        owner: impl Into<String>,
        target: impl Into<String>,
        mut edge: RelationshipEdge,
    ) -> Result<(), RelationshipError> {
        let world = world.into();
        let owner = owner.into();
        let target = target.into();
        validate_key_parts(&world, &owner, &target)?;
        if !edge.affinity.is_finite() || !edge.trust.is_finite() || !edge.fear.is_finite() {
            return Err(RelationshipError::NonFiniteValue);
        }
        edge.sanitize_in_place();

        let key = RelationshipKey::new(world, owner, target);
        self.remove_secondary_for_existing(&key);
        self.insert_secondary(&key, &edge);
        self.edges.insert(key, edge);
        Ok(())
    }

    /// Applies directional deltas to `(world, owner) -> target` without touching
    /// the reverse edge `(world, target) -> owner`.
    #[allow(clippy::too_many_arguments)]
    pub fn apply_delta(
        &mut self,
        world: impl Into<String>,
        owner: impl Into<String>,
        target: impl Into<String>,
        delta_affinity: f64,
        delta_trust: f64,
        delta_fear: f64,
        evidence_id: Option<&str>,
        tick: u64,
    ) -> Result<RelationshipEdge, RelationshipError> {
        let world = world.into();
        let owner = owner.into();
        let target = target.into();
        validate_key_parts(&world, &owner, &target)?;
        if !delta_affinity.is_finite() || !delta_trust.is_finite() || !delta_fear.is_finite() {
            return Err(RelationshipError::NonFiniteValue);
        }

        let key = RelationshipKey::new(world, owner, target);
        let mut updated = self.edges.get(&key).cloned().unwrap_or_default();
        updated.affinity += delta_affinity;
        updated.trust += delta_trust;
        updated.fear += delta_fear;
        updated.last_updated_tick = tick;
        if let Some(ev_id) = evidence_id {
            updated.push_evidence_id(ev_id);
        }
        updated.sanitize_in_place();

        self.remove_secondary_for_existing(&key);
        self.insert_secondary(&key, &updated);
        self.edges.insert(key, updated.clone());
        Ok(updated)
    }

    /// Removes a directed relationship edge and prunes all secondary index entries.
    pub fn remove_edge(
        &mut self,
        world: &str,
        owner: &str,
        target: &str,
    ) -> Option<RelationshipEdge> {
        let key = RelationshipKey::new(world, owner, target);
        self.remove_secondary_for_existing(&key);
        self.edges.remove(&key)
    }

    /// Returns all outgoing targets for `(world, owner)` from the secondary index.
    pub fn outgoing_targets(&self, world: &str, owner: &str) -> Vec<&str> {
        let Some(targets) = self
            .outgoing_by_owner
            .get(&(world.to_string(), owner.to_string()))
        else {
            return Vec::new();
        };
        targets.iter().map(String::as_str).collect()
    }

    /// Returns all incoming owners pointing to `(world, target)` from the secondary index.
    pub fn incoming_owners(&self, world: &str, target: &str) -> Vec<&str> {
        let Some(owners) = self
            .incoming_by_target
            .get(&(world.to_string(), target.to_string()))
        else {
            return Vec::new();
        };
        owners.iter().map(String::as_str).collect()
    }

    /// Returns all directed edges citing `evidence_id` from the secondary evidence index.
    pub fn edges_citing_evidence(&self, evidence_id: &str) -> Vec<&RelationshipKey> {
        let Some(keys) = self.edges_by_evidence.get(evidence_id) else {
            return Vec::new();
        };
        keys.iter().collect()
    }

    /// Verifies that every secondary index matches the primary `edges` table 1-to-1
    /// with zero orphaned or missing entries.
    pub fn verify_index_integrity(&self) -> bool {
        let mut expected_out: BTreeMap<(String, String), BTreeSet<String>> = BTreeMap::new();
        let mut expected_in: BTreeMap<(String, String), BTreeSet<String>> = BTreeMap::new();
        let mut expected_ev: BTreeMap<String, BTreeSet<RelationshipKey>> = BTreeMap::new();

        for (key, edge) in &self.edges {
            expected_out
                .entry((key.world.clone(), key.owner.clone()))
                .or_default()
                .insert(key.target.clone());
            expected_in
                .entry((key.world.clone(), key.target.clone()))
                .or_default()
                .insert(key.owner.clone());
            for ev_id in &edge.evidence_ids {
                expected_ev
                    .entry(ev_id.clone())
                    .or_default()
                    .insert(key.clone());
            }
        }

        self.outgoing_by_owner == expected_out
            && self.incoming_by_target == expected_in
            && self.edges_by_evidence == expected_ev
    }

    /// Pushes a full lossless snapshot of the primary table and all secondary indices
    /// onto the LIFO savepoint stack.
    pub fn push_savepoint(&mut self) -> usize {
        let index = self.savepoints.len();
        self.savepoints.push(RelationshipSnapshot {
            edges: self.edges.clone(),
            outgoing_by_owner: self.outgoing_by_owner.clone(),
            incoming_by_target: self.incoming_by_target.clone(),
            edges_by_evidence: self.edges_by_evidence.clone(),
        });
        index
    }

    /// Losslessly rolls back the top LIFO savepoint, restoring primary and all
    /// secondary indices bit-for-bit.
    pub fn rollback_savepoint(&mut self) -> Result<(), RelationshipError> {
        let Some(snapshot) = self.savepoints.pop() else {
            return Err(RelationshipError::NoActiveSavepoint);
        };
        self.edges = snapshot.edges;
        self.outgoing_by_owner = snapshot.outgoing_by_owner;
        self.incoming_by_target = snapshot.incoming_by_target;
        self.edges_by_evidence = snapshot.edges_by_evidence;
        Ok(())
    }

    /// Commits the top LIFO savepoint while retaining all mutations performed since it.
    pub fn commit_savepoint(&mut self) -> Result<(), RelationshipError> {
        if self.savepoints.pop().is_none() {
            return Err(RelationshipError::NoActiveSavepoint);
        }
        Ok(())
    }

    /// Serializes the primary table and all secondary indices into canonical JSON.
    pub fn canonical_state_json(&self) -> Result<String, serde_json::Error> {
        let state = CanonicalRelationshipState {
            edges: self.edges.iter().collect(),
            outgoing_by_owner: self.outgoing_by_owner.iter().collect(),
            incoming_by_target: self.incoming_by_target.iter().collect(),
            edges_by_evidence: self.edges_by_evidence.iter().collect(),
        };
        serde_json::to_string(&state)
    }

    fn insert_secondary(&mut self, key: &RelationshipKey, edge: &RelationshipEdge) {
        self.outgoing_by_owner
            .entry((key.world.clone(), key.owner.clone()))
            .or_default()
            .insert(key.target.clone());
        self.incoming_by_target
            .entry((key.world.clone(), key.target.clone()))
            .or_default()
            .insert(key.owner.clone());
        for ev_id in &edge.evidence_ids {
            self.edges_by_evidence
                .entry(ev_id.clone())
                .or_default()
                .insert(key.clone());
        }
    }

    fn remove_secondary_for_existing(&mut self, key: &RelationshipKey) {
        let Some(old_edge) = self.edges.get(key) else {
            return;
        };

        let out_key = (key.world.clone(), key.owner.clone());
        if let Some(set) = self.outgoing_by_owner.get_mut(&out_key) {
            set.remove(&key.target);
            if set.is_empty() {
                self.outgoing_by_owner.remove(&out_key);
            }
        }

        let in_key = (key.world.clone(), key.target.clone());
        if let Some(set) = self.incoming_by_target.get_mut(&in_key) {
            set.remove(&key.owner);
            if set.is_empty() {
                self.incoming_by_target.remove(&in_key);
            }
        }

        for ev_id in &old_edge.evidence_ids {
            if let Some(set) = self.edges_by_evidence.get_mut(ev_id) {
                set.remove(key);
                if set.is_empty() {
                    self.edges_by_evidence.remove(ev_id);
                }
            }
        }
    }
}

fn validate_key_parts(world: &str, owner: &str, target: &str) -> Result<(), RelationshipError> {
    if world.trim().is_empty() || owner.trim().is_empty() || target.trim().is_empty() {
        return Err(RelationshipError::EmptyIdentifier);
    }
    if owner == target {
        return Err(RelationshipError::SelfRelationshipForbidden);
    }
    Ok(())
}
