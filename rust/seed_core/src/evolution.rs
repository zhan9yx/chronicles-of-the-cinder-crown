//! Deterministic species evolution DAG, naming-authority gate, temporary form
//! separation, and LIFO atomic evolution transactions.
//!
//! M3 Wave 306A adds read-only `preview_evolution` and atomic 6-gate
//! `commit_evolution` covering naming rights + jurisdiction, proximity,
//! evidence/witness chains, catalyst consumption, T4 unique-seat contention,
//! and body-fit / habitat clearance.

use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
use thiserror::Error;

/// Errors produced by evolution graph validation, naming checks, or transactions.
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum EvolutionError {
    #[error("species identifier in evolution edge must not be empty")]
    EmptySpeciesId,
    #[error("cycle detected in evolution graph: {cycle:?}")]
    CycleDetected { cycle: Vec<String> },
    #[error("no evolution edge from '{from}' to '{to}'")]
    EdgeNotFound { from: String, to: String },
    #[error("evolution condition not met: {reason}")]
    ConditionNotMet { reason: String },
    #[error("namer '{namer_id}' is not authorized to name species '{target_species}'")]
    NamingUnauthorized {
        namer_id: String,
        target_species: String,
    },
    #[error("evolution transaction has no recorded steps")]
    EmptyTransaction,
    #[error(
        "rollback state mismatch: expected current species '{expected}', found '{actual}'"
    )]
    RollbackStateMismatch { expected: String, actual: String },
    #[error("entity '{entity_id}' not found in evolution world state")]
    TargetNotFound { entity_id: String },
    #[error(
        "species mismatch for '{entity_id}': expected '{expected}', found '{actual}'"
    )]
    SpeciesMismatch {
        entity_id: String,
        expected: String,
        actual: String,
    },
    #[error(
        "namer '{namer_id}' jurisdiction '{actual_jurisdiction}' does not match required '{required_jurisdiction}'"
    )]
    NamingJurisdictionDenied {
        namer_id: String,
        required_jurisdiction: String,
        actual_jurisdiction: String,
    },
    #[error(
        "namer '{namer_id}' tier {actual_tier} is below required naming tier {required_tier}"
    )]
    NamingTierInsufficient {
        namer_id: String,
        required_tier: u8,
        actual_tier: u8,
    },
    #[error(
        "evolution ritual out of range: distance {distance_mm}mm exceeds max {max_distance_mm}mm"
    )]
    OutOfRange {
        distance_mm: u32,
        max_distance_mm: u32,
    },
    #[error(
        "insufficient evidence/witnesses: {actual_witnesses}/{required_witnesses} witnesses, missing evidence {missing_evidence_ids:?}"
    )]
    InsufficientEvidence {
        actual_witnesses: usize,
        required_witnesses: usize,
        missing_evidence_ids: Vec<String>,
    },
    #[error(
        "catalyst '{catalyst_id}' unavailable: need {required_qty}, have {available_qty}"
    )]
    CatalystUnavailable {
        catalyst_id: String,
        required_qty: u32,
        available_qty: u32,
    },
    #[error(
        "T4 unique seat '{seat_key}' is already occupied by '{holder_entity_id}'"
    )]
    UniqueSeatOccupied {
        seat_key: String,
        holder_entity_id: String,
    },
    #[error(
        "body-fit/habitat clearance denied: clearance {available_clearance_mm}mm < {required_clearance_mm}mm or habitat '{habitat}' unsuitable"
    )]
    BodyFitClearanceDenied {
        required_clearance_mm: u32,
        available_clearance_mm: u32,
        habitat: String,
    },
    #[error(
        "entity '{entity_id}' already committed an evolution on day {day_index}"
    )]
    DuplicateSameDayEvolution { entity_id: String, day_index: u64 },
}

/// Preconditions required to traverse an [`EvolutionEdge`].
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct EvolutionCondition {
    #[serde(default)]
    pub min_level: Option<u32>,
    #[serde(default)]
    pub min_kills: Option<u32>,
    #[serde(default)]
    pub required_biome: Option<String>,
    #[serde(default)]
    pub required_item: Option<String>,
    #[serde(default)]
    pub requires_naming: bool,
}

/// Directed edge in the species evolution graph.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct EvolutionEdge {
    pub from_species: String,
    pub to_species: String,
    #[serde(default)]
    pub condition: EvolutionCondition,
    #[serde(default)]
    pub reversible: bool,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum VisitState {
    Unvisited,
    Visiting,
    Visited,
}

/// Directed acyclic graph (DAG) of permanent species evolution paths.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct EvolutionGraph {
    edges: Vec<EvolutionEdge>,
}

impl EvolutionGraph {
    /// Create an empty evolution graph.
    pub fn new() -> Self {
        Self { edges: Vec::new() }
    }

    /// Add a directed evolution edge to the graph.
    ///
    /// Call [`EvolutionGraph::validate_dag`] at startup or before executing
    /// evolutions to reject cycles.
    pub fn add_edge(&mut self, edge: EvolutionEdge) {
        self.edges.push(edge);
    }

    /// Return all registered evolution edges.
    pub fn edges(&self) -> &[EvolutionEdge] {
        &self.edges
    }

    /// Return all outgoing evolution edges from a given species.
    pub fn edges_from(&self, species_id: &str) -> Vec<&EvolutionEdge> {
        self.edges
            .iter()
            .filter(|edge| edge.from_species == species_id)
            .collect()
    }

    /// Look up a direct evolution edge between two species.
    pub fn find_edge(&self, from_species: &str, to_species: &str) -> Option<&EvolutionEdge> {
        self.edges
            .iter()
            .find(|edge| edge.from_species == from_species && edge.to_species == to_species)
    }

    /// Run deterministic 3-color DFS cycle detection across the entire graph.
    ///
    /// Rejects both self-loops and multi-node cycles with
    /// [`EvolutionError::CycleDetected`].
    pub fn validate_dag(&self) -> Result<(), EvolutionError> {
        let mut nodes: BTreeSet<&str> = BTreeSet::new();
        let mut adjacency: BTreeMap<&str, Vec<&str>> = BTreeMap::new();

        for edge in &self.edges {
            let from = edge.from_species.trim();
            let to = edge.to_species.trim();
            if from.is_empty() || to.is_empty() {
                return Err(EvolutionError::EmptySpeciesId);
            }
            nodes.insert(from);
            nodes.insert(to);
            adjacency.entry(from).or_default().push(to);
        }

        let mut states: BTreeMap<&str, VisitState> = nodes
            .iter()
            .map(|&node| (node, VisitState::Unvisited))
            .collect();
        let mut stack: Vec<&str> = Vec::new();

        for node in nodes {
            if states.get(node) == Some(&VisitState::Unvisited) {
                dfs_check_cycle(node, &adjacency, &mut states, &mut stack)?;
            }
        }

        Ok(())
    }
}

fn dfs_check_cycle<'a>(
    node: &'a str,
    adjacency: &BTreeMap<&'a str, Vec<&'a str>>,
    states: &mut BTreeMap<&'a str, VisitState>,
    stack: &mut Vec<&'a str>,
) -> Result<(), EvolutionError> {
    states.insert(node, VisitState::Visiting);
    stack.push(node);

    if let Some(neighbors) = adjacency.get(node) {
        for &next in neighbors {
            match states.get(next).copied().unwrap_or(VisitState::Unvisited) {
                VisitState::Visiting => {
                    let start_idx = stack
                        .iter()
                        .position(|&item| item == next)
                        .unwrap_or(0);
                    let mut cycle: Vec<String> = stack[start_idx..]
                        .iter()
                        .map(|&s| s.to_string())
                        .collect();
                    cycle.push(next.to_string());
                    return Err(EvolutionError::CycleDetected { cycle });
                }
                VisitState::Unvisited => {
                    dfs_check_cycle(next, adjacency, states, stack)?;
                }
                VisitState::Visited => {}
            }
        }
    }

    stack.pop();
    states.insert(node, VisitState::Visited);
    Ok(())
}

/// Authority gate controlling who is permitted to grant a true name that
/// triggers naming-gated species evolutions.
pub trait NamingAuthority {
    fn can_name(&self, namer_id: &str, target_species: &str) -> bool;
}

/// Default deny-by-default allowlist implementation of [`NamingAuthority`].
///
/// Unauthorized players or entities are always denied unless explicitly added
/// to the global or species-scoped allowlist.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct AllowListNamingAuthority {
    global_namers: BTreeSet<String>,
    scoped_namers: BTreeMap<String, BTreeSet<String>>,
}

impl AllowListNamingAuthority {
    /// Create an empty allowlist that denies all naming attempts by default.
    pub fn new() -> Self {
        Self::default()
    }

    /// Grant a namer authority to name any target species.
    pub fn allow_namer(&mut self, namer_id: impl Into<String>) {
        let id = namer_id.into();
        if !id.trim().is_empty() {
            self.global_namers.insert(id);
        }
    }

    /// Grant a namer authority to name only a specific target species.
    pub fn allow_namer_for_species(
        &mut self,
        namer_id: impl Into<String>,
        target_species: impl Into<String>,
    ) {
        let namer = namer_id.into();
        let species = target_species.into();
        if !namer.trim().is_empty() && !species.trim().is_empty() {
            self.scoped_namers
                .entry(namer)
                .or_default()
                .insert(species);
        }
    }

    /// Revoke all naming permissions for the given namer.
    pub fn revoke_namer(&mut self, namer_id: &str) {
        self.global_namers.remove(namer_id);
        self.scoped_namers.remove(namer_id);
    }
}

impl NamingAuthority for AllowListNamingAuthority {
    fn can_name(&self, namer_id: &str, target_species: &str) -> bool {
        if namer_id.trim().is_empty() || target_species.trim().is_empty() {
            return false;
        }
        if self.global_namers.contains(namer_id) {
            return true;
        }
        self.scoped_namers
            .get(namer_id)
            .is_some_and(|allowed| allowed.contains(target_species))
    }
}

/// Time-bounded transformation that is strictly separated from permanent
/// species evolution.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct TemporaryForm {
    pub form_id: String,
    pub expires_tick: u64,
    pub base_species: String,
}

impl TemporaryForm {
    /// Create a new temporary form record anchored to a simulation tick.
    pub fn new(
        form_id: impl Into<String>,
        expires_tick: u64,
        base_species: impl Into<String>,
    ) -> Self {
        Self {
            form_id: form_id.into(),
            expires_tick,
            base_species: base_species.into(),
        }
    }

    /// Return true while the temporary form has not yet expired at `current_tick`.
    pub fn is_active_at(&self, current_tick: u64) -> bool {
        current_tick < self.expires_tick
    }

    /// Return true when the temporary form has expired at `current_tick`.
    pub fn is_expired_at(&self, current_tick: u64) -> bool {
        current_tick >= self.expires_tick
    }
}

/// Evaluation inputs for checking an [`EvolutionCondition`].
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct EvolutionContext {
    pub level: u32,
    pub kills: u32,
    #[serde(default)]
    pub current_biome: Option<String>,
    #[serde(default)]
    pub held_items: Vec<String>,
    #[serde(default)]
    pub namer_id: Option<String>,
    #[serde(default)]
    pub assigned_name: Option<String>,
}

/// Mutable entity state targeted by permanent evolutions.
///
/// `temporary_form` is tracked independently and is never overwritten by
/// permanent evolution transitions.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct EvolutionTarget {
    pub entity_id: String,
    pub current_species: String,
    #[serde(default)]
    pub given_name: Option<String>,
    #[serde(default)]
    pub temporary_form: Option<TemporaryForm>,
}

impl EvolutionTarget {
    /// Construct a new evolution target starting at `initial_species`.
    pub fn new(entity_id: impl Into<String>, initial_species: impl Into<String>) -> Self {
        Self {
            entity_id: entity_id.into(),
            current_species: initial_species.into(),
            given_name: None,
            temporary_form: None,
        }
    }
}

/// Immutable audit record for a single evolution step applied inside an
/// [`EvolutionTransaction`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct EvolutionStepRecord {
    pub previous_species: String,
    pub new_species: String,
    pub previous_given_name: Option<String>,
    pub new_given_name: Option<String>,
    pub reversible: bool,
}

/// Atomic transaction journal supporting multi-step permanent evolutions and
/// LIFO rollback on failure or cancellation.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct EvolutionTransaction {
    steps: Vec<EvolutionStepRecord>,
}

impl EvolutionTransaction {
    /// Start a new empty evolution transaction.
    pub fn new() -> Self {
        Self { steps: Vec::new() }
    }

    /// Return all evolution steps recorded so far in application order.
    pub fn history(&self) -> &[EvolutionStepRecord] {
        &self.steps
    }

    /// Validate conditions and naming authority, then apply one permanent
    /// evolution edge to `target` and push an undo record onto the LIFO stack.
    pub fn apply_evolution<A: NamingAuthority>(
        &mut self,
        graph: &EvolutionGraph,
        authority: &A,
        target: &mut EvolutionTarget,
        to_species: &str,
        ctx: &EvolutionContext,
    ) -> Result<&EvolutionStepRecord, EvolutionError> {
        graph.validate_dag()?;

        let edge = graph
            .find_edge(&target.current_species, to_species)
            .ok_or_else(|| EvolutionError::EdgeNotFound {
                from: target.current_species.clone(),
                to: to_species.to_string(),
            })?;

        check_condition(&edge.condition, authority, to_species, ctx)?;

        let previous_species = target.current_species.clone();
        let previous_given_name = target.given_name.clone();
        let new_given_name = if edge.condition.requires_naming {
            match &ctx.assigned_name {
                Some(name) if !name.trim().is_empty() => Some(name.trim().to_string()),
                _ => previous_given_name.clone(),
            }
        } else {
            previous_given_name.clone()
        };

        target.current_species = edge.to_species.clone();
        target.given_name = new_given_name.clone();

        self.steps.push(EvolutionStepRecord {
            previous_species,
            new_species: edge.to_species.clone(),
            previous_given_name,
            new_given_name,
            reversible: edge.reversible,
        });

        self.steps.last().ok_or(EvolutionError::EmptyTransaction)
    }

    /// Atomically roll back all applied evolution steps in strict LIFO order.
    ///
    /// Pre-validates the entire LIFO chain against `target.current_species`
    /// before mutating `target` so partial rollbacks cannot occur on mismatch.
    pub fn rollback(
        &mut self,
        target: &mut EvolutionTarget,
    ) -> Result<Vec<EvolutionStepRecord>, EvolutionError> {
        let mut expected_species = target.current_species.as_str();
        for step in self.steps.iter().rev() {
            if step.new_species != expected_species {
                return Err(EvolutionError::RollbackStateMismatch {
                    expected: step.new_species.clone(),
                    actual: expected_species.to_string(),
                });
            }
            expected_species = step.previous_species.as_str();
        }

        let mut rolled_back = Vec::with_capacity(self.steps.len());
        while let Some(step) = self.steps.pop() {
            target.current_species = step.previous_species.clone();
            target.given_name = step.previous_given_name.clone();
            rolled_back.push(step);
        }

        Ok(rolled_back)
    }

    /// Roll back only the most recent evolution step (single LIFO pop).
    pub fn rollback_last(
        &mut self,
        target: &mut EvolutionTarget,
    ) -> Result<Option<EvolutionStepRecord>, EvolutionError> {
        let Some(last) = self.steps.last() else {
            return Ok(None);
        };
        if last.new_species != target.current_species {
            return Err(EvolutionError::RollbackStateMismatch {
                expected: last.new_species.clone(),
                actual: target.current_species.clone(),
            });
        }
        if let Some(step) = self.steps.pop() {
            target.current_species = step.previous_species.clone();
            target.given_name = step.previous_given_name.clone();
            Ok(Some(step))
        } else {
            Ok(None)
        }
    }

    /// Finalize the transaction and return the committed step records.
    pub fn commit(self) -> Vec<EvolutionStepRecord> {
        self.steps
    }
}

fn check_condition<A: NamingAuthority>(
    cond: &EvolutionCondition,
    authority: &A,
    target_species: &str,
    ctx: &EvolutionContext,
) -> Result<(), EvolutionError> {
    if let Some(min_level) = cond.min_level {
        if ctx.level < min_level {
            return Err(EvolutionError::ConditionNotMet {
                reason: format!("level {} is below required {}", ctx.level, min_level),
            });
        }
    }

    if let Some(min_kills) = cond.min_kills {
        if ctx.kills < min_kills {
            return Err(EvolutionError::ConditionNotMet {
                reason: format!("kills {} is below required {}", ctx.kills, min_kills),
            });
        }
    }

    if let Some(required_biome) = &cond.required_biome {
        if ctx.current_biome.as_deref() != Some(required_biome.as_str()) {
            return Err(EvolutionError::ConditionNotMet {
                reason: format!("required biome '{required_biome}' not matched"),
            });
        }
    }

    if let Some(required_item) = &cond.required_item {
        if !ctx.held_items.iter().any(|item| item == required_item) {
            return Err(EvolutionError::ConditionNotMet {
                reason: format!("required item '{required_item}' not held"),
            });
        }
    }

    if cond.requires_naming {
        let namer_id = ctx.namer_id.as_deref().unwrap_or("");
        if !authority.can_name(namer_id, target_species) {
            return Err(EvolutionError::NamingUnauthorized {
                namer_id: namer_id.to_string(),
                target_species: target_species.to_string(),
            });
        }
    }

    Ok(())
}

// ============================================================================
// M3 Wave 306A: Atomic 6-Gate Preview & Commit Evolution Protocol
// ============================================================================

/// Precondition (a): high-tier naming rights and jurisdiction authority.
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct NamingGateSpec {
    pub namer_id: String,
    pub namer_tier: u8,
    pub required_tier: u8,
    pub namer_jurisdiction: String,
    pub required_jurisdiction: String,
    #[serde(default)]
    pub assigned_name: Option<String>,
}

/// Precondition (b): ritual distance / proximity check in millimeters.
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct ProximityGateSpec {
    pub distance_mm: u32,
    pub max_distance_mm: u32,
}

/// Precondition (c): required evidence and distinct witness chain.
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct EvidenceGateSpec {
    pub required_witness_count: usize,
    #[serde(default)]
    pub witness_ids: Vec<String>,
    #[serde(default)]
    pub required_evidence_ids: Vec<String>,
    #[serde(default)]
    pub presented_evidence_ids: Vec<String>,
}

/// Precondition (d): catalyst item and quantity consumed atomically on commit.
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct CatalystGateSpec {
    pub catalyst_id: String,
    pub required_qty: u32,
}

/// Precondition (e): optional T4 unique-seat key claimed atomically on commit.
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct UniqueSeatGateSpec {
    #[serde(default)]
    pub seat_key: Option<String>,
}

/// Precondition (f): physical body-fit clearance and habitat suitability.
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct BodyFitGateSpec {
    pub required_clearance_mm: u32,
    pub available_clearance_mm: u32,
    #[serde(default)]
    pub required_habitats: Vec<String>,
    pub current_habitat: String,
}

/// Full atomic evolution request validated by [`preview_evolution`] and
/// executed by [`commit_evolution`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct EvolutionRequest {
    pub entity_id: String,
    pub from_species: String,
    pub to_species: String,
    pub day_index: u64,
    pub tick: u64,
    pub naming: NamingGateSpec,
    pub proximity: ProximityGateSpec,
    pub evidence: EvidenceGateSpec,
    pub catalyst: CatalystGateSpec,
    pub unique_seat: UniqueSeatGateSpec,
    pub body_fit: BodyFitGateSpec,
}

/// Authoritative world state for atomic multi-contender evolution commits.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct EvolutionWorldState {
    pub targets: BTreeMap<String, EvolutionTarget>,
    pub catalysts_by_entity: BTreeMap<String, BTreeMap<String, u32>>,
    pub occupied_t4_seats: BTreeMap<String, String>,
    pub last_evolution_day_by_entity: BTreeMap<String, u64>,
    pub commit_seq: u64,
}

impl EvolutionWorldState {
    /// Create an empty evolution world state.
    pub fn new() -> Self {
        Self::default()
    }

    /// Register a candidate entity target.
    pub fn register_target(&mut self, target: EvolutionTarget) {
        self.targets.insert(target.entity_id.clone(), target);
    }

    /// Grant catalyst stock to an entity.
    pub fn grant_catalyst(
        &mut self,
        entity_id: impl Into<String>,
        catalyst_id: impl Into<String>,
        qty: u32,
    ) {
        let inv = self.catalysts_by_entity.entry(entity_id.into()).or_default();
        let entry = inv.entry(catalyst_id.into()).or_insert(0);
        *entry = entry.saturating_add(qty);
    }

    /// Read an entity's current catalyst quantity.
    pub fn catalyst_qty(&self, entity_id: &str, catalyst_id: &str) -> u32 {
        self.catalysts_by_entity
            .get(entity_id)
            .and_then(|inv| inv.get(catalyst_id))
            .copied()
            .unwrap_or(0)
    }

    /// Look up the current holder of a T4 unique seat, if any.
    pub fn seat_holder(&self, seat_key: &str) -> Option<&str> {
        self.occupied_t4_seats.get(seat_key).map(String::as_str)
    }
}

/// Pure read-only dry-run output returned by [`preview_evolution`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct EvolutionPreview {
    pub entity_id: String,
    pub from_species: String,
    pub to_species: String,
    pub catalyst_id: String,
    pub catalyst_to_consume: u32,
    pub seat_to_claim: Option<String>,
    pub validated_gates: Vec<String>,
}

/// Immutable atomic commit receipt returned by [`commit_evolution`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct EvolutionCommitReceipt {
    pub receipt_id: String,
    pub commit_seq: u64,
    pub entity_id: String,
    pub previous_species: String,
    pub new_species: String,
    pub assigned_name: Option<String>,
    pub consumed_catalyst_id: String,
    pub consumed_catalyst_qty: u32,
    pub claimed_unique_seat: Option<String>,
    pub day_index: u64,
    pub tick: u64,
}

/// Pure read-only dry-run validation of ALL 6 evolution preconditions.
///
/// Mutates ZERO state. Succeeds only if the DAG is acyclic, the directed edge
/// exists, the entity has not already evolved on `day_index`, and all 6 gates
/// pass:
/// (a) naming rights + jurisdiction,
/// (b) distance / proximity,
/// (c) evidence & witness chain,
/// (d) catalyst availability,
/// (e) T4 unique-seat contention,
/// (f) body-fit & habitat clearance.
pub fn preview_evolution<A: NamingAuthority>(
    graph: &EvolutionGraph,
    authority: &A,
    state: &EvolutionWorldState,
    request: &EvolutionRequest,
) -> Result<EvolutionPreview, EvolutionError> {
    graph.validate_dag()?;

    let target = state
        .targets
        .get(&request.entity_id)
        .ok_or_else(|| EvolutionError::TargetNotFound {
            entity_id: request.entity_id.clone(),
        })?;

    if target.current_species != request.from_species {
        return Err(EvolutionError::SpeciesMismatch {
            entity_id: request.entity_id.clone(),
            expected: request.from_species.clone(),
            actual: target.current_species.clone(),
        });
    }

    if state.last_evolution_day_by_entity.get(&request.entity_id) == Some(&request.day_index) {
        return Err(EvolutionError::DuplicateSameDayEvolution {
            entity_id: request.entity_id.clone(),
            day_index: request.day_index,
        });
    }

    let edge = graph
        .find_edge(&request.from_species, &request.to_species)
        .ok_or_else(|| EvolutionError::EdgeNotFound {
            from: request.from_species.clone(),
            to: request.to_species.clone(),
        })?;

    // Gate (a): High-tier naming rights + jurisdiction authority.
    let requires_naming_gate = edge.condition.requires_naming
        || request.naming.required_tier > 0
        || !request.naming.required_jurisdiction.trim().is_empty();
    if requires_naming_gate {
        if !authority.can_name(&request.naming.namer_id, &request.to_species) {
            return Err(EvolutionError::NamingUnauthorized {
                namer_id: request.naming.namer_id.clone(),
                target_species: request.to_species.clone(),
            });
        }
        if request.naming.namer_tier < request.naming.required_tier {
            return Err(EvolutionError::NamingTierInsufficient {
                namer_id: request.naming.namer_id.clone(),
                required_tier: request.naming.required_tier,
                actual_tier: request.naming.namer_tier,
            });
        }
        let req_jur = request.naming.required_jurisdiction.trim();
        let act_jur = request.naming.namer_jurisdiction.trim();
        if !req_jur.is_empty() && req_jur != act_jur {
            return Err(EvolutionError::NamingJurisdictionDenied {
                namer_id: request.naming.namer_id.clone(),
                required_jurisdiction: req_jur.to_string(),
                actual_jurisdiction: act_jur.to_string(),
            });
        }
    }

    // Gate (b): Distance / proximity.
    if request.proximity.distance_mm > request.proximity.max_distance_mm {
        return Err(EvolutionError::OutOfRange {
            distance_mm: request.proximity.distance_mm,
            max_distance_mm: request.proximity.max_distance_mm,
        });
    }

    // Gate (c): Required evidence & distinct witness chain.
    let unique_witnesses: BTreeSet<&str> = request
        .evidence
        .witness_ids
        .iter()
        .map(String::as_str)
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .collect();
    let presented_evidence: BTreeSet<&str> = request
        .evidence
        .presented_evidence_ids
        .iter()
        .map(String::as_str)
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .collect();
    let mut missing_evidence_ids: Vec<String> = request
        .evidence
        .required_evidence_ids
        .iter()
        .map(|s| s.trim())
        .filter(|s| !s.is_empty() && !presented_evidence.contains(*s))
        .map(ToString::to_string)
        .collect();
    missing_evidence_ids.sort();
    missing_evidence_ids.dedup();

    if unique_witnesses.len() < request.evidence.required_witness_count
        || !missing_evidence_ids.is_empty()
    {
        return Err(EvolutionError::InsufficientEvidence {
            actual_witnesses: unique_witnesses.len(),
            required_witnesses: request.evidence.required_witness_count,
            missing_evidence_ids,
        });
    }

    // Gate (d): Catalyst availability.
    if request.catalyst.required_qty > 0 {
        let available_qty =
            state.catalyst_qty(&request.entity_id, &request.catalyst.catalyst_id);
        if available_qty < request.catalyst.required_qty {
            return Err(EvolutionError::CatalystUnavailable {
                catalyst_id: request.catalyst.catalyst_id.clone(),
                required_qty: request.catalyst.required_qty,
                available_qty,
            });
        }
    }

    // Gate (e): T4 unique-seat contention.
    let seat_to_claim = request
        .unique_seat
        .seat_key
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(ToString::to_string);
    if let Some(seat_key) = &seat_to_claim {
        if let Some(holder) = state.occupied_t4_seats.get(seat_key) {
            return Err(EvolutionError::UniqueSeatOccupied {
                seat_key: seat_key.clone(),
                holder_entity_id: holder.clone(),
            });
        }
    }

    // Gate (f): Body-fit / habitat clearance.
    let habitat_ok = request.body_fit.required_habitats.is_empty()
        || request
            .body_fit
            .required_habitats
            .iter()
            .any(|h| h == &request.body_fit.current_habitat);
    if request.body_fit.available_clearance_mm < request.body_fit.required_clearance_mm
        || !habitat_ok
    {
        return Err(EvolutionError::BodyFitClearanceDenied {
            required_clearance_mm: request.body_fit.required_clearance_mm,
            available_clearance_mm: request.body_fit.available_clearance_mm,
            habitat: request.body_fit.current_habitat.clone(),
        });
    }

    Ok(EvolutionPreview {
        entity_id: request.entity_id.clone(),
        from_species: request.from_species.clone(),
        to_species: request.to_species.clone(),
        catalyst_id: request.catalyst.catalyst_id.clone(),
        catalyst_to_consume: request.catalyst.required_qty,
        seat_to_claim,
        validated_gates: vec![
            "naming_jurisdiction".to_string(),
            "proximity".to_string(),
            "evidence_witness".to_string(),
            "catalyst".to_string(),
            "t4_unique_seat".to_string(),
            "body_fit_habitat".to_string(),
        ],
    })
}

/// Atomically validate all 6 preconditions via [`preview_evolution`] and commit
/// the permanent evolution in a single all-or-nothing transition.
///
/// On any failure, ZERO state is mutated (catalyst stock, species, unique seat,
/// and same-day ledger remain completely unchanged).
pub fn commit_evolution<A: NamingAuthority>(
    graph: &EvolutionGraph,
    authority: &A,
    state: &mut EvolutionWorldState,
    request: &EvolutionRequest,
) -> Result<EvolutionCommitReceipt, EvolutionError> {
    let preview = preview_evolution(graph, authority, state, request)?;

    // All 6 gates passed — apply mutations atomically.
    if preview.catalyst_to_consume > 0 {
        if let Some(inv) = state.catalysts_by_entity.get_mut(&request.entity_id) {
            if let Some(qty) = inv.get_mut(&preview.catalyst_id) {
                *qty = qty.saturating_sub(preview.catalyst_to_consume);
            }
        }
    }

    if let Some(seat_key) = &preview.seat_to_claim {
        state
            .occupied_t4_seats
            .insert(seat_key.clone(), request.entity_id.clone());
    }

    let target = state
        .targets
        .get_mut(&request.entity_id)
        .ok_or_else(|| EvolutionError::TargetNotFound {
            entity_id: request.entity_id.clone(),
        })?;

    let previous_species = target.current_species.clone();
    target.current_species = request.to_species.clone();
    if let Some(name) = &request.naming.assigned_name {
        let trimmed = name.trim();
        if !trimmed.is_empty() {
            target.given_name = Some(trimmed.to_string());
        }
    }
    let assigned_name = target.given_name.clone();

    state
        .last_evolution_day_by_entity
        .insert(request.entity_id.clone(), request.day_index);

    state.commit_seq = state.commit_seq.saturating_add(1);
    let receipt_id = format!(
        "evo_{}_{}_{}",
        state.commit_seq, request.entity_id, request.to_species
    );

    Ok(EvolutionCommitReceipt {
        receipt_id,
        commit_seq: state.commit_seq,
        entity_id: request.entity_id.clone(),
        previous_species,
        new_species: request.to_species.clone(),
        assigned_name,
        consumed_catalyst_id: preview.catalyst_id,
        consumed_catalyst_qty: preview.catalyst_to_consume,
        claimed_unique_seat: preview.seat_to_claim,
        day_index: request.day_index,
        tick: request.tick,
    })
}
