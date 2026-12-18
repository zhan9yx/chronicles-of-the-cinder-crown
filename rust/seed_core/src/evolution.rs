//! Deterministic species evolution DAG, naming-authority gate, temporary form
//! separation, and LIFO atomic evolution transactions.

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
