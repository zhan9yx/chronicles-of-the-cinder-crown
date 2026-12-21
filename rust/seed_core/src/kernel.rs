//! Frozen cross-wave kernel contract types (`Scope`, `EntityKey`, `Frame`,
//! `Draft`, `Reject`, `RejectCode`), `SeedSystem` trait, and deterministic
//! `SystemRegistry` installation hub (Blueprint §3.1 and §3.3).

use crate::clock::{Step, Tick};
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
use thiserror::Error;

/// Canonical world-space coordinate and epoch fence.
#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Hash, Default, Serialize, Deserialize)]
pub struct Scope {
    pub world: String,
    pub domain: i32,
    pub floor: i32,
    pub region: String,
    pub epoch: u64,
}

impl Scope {
    /// Construct a new scope descriptor.
    pub fn new(
        world: impl Into<String>,
        domain: i32,
        floor: i32,
        region: impl Into<String>,
        epoch: u64,
    ) -> Self {
        Self {
            world: world.into(),
            domain,
            floor,
            region: region.into(),
            epoch,
        }
    }
}

/// Generational entity handle preventing stale-ID reuse across epochs or scopes.
#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub struct EntityKey {
    pub scope: Scope,
    pub id: u64,
    pub generation: u32,
}

/// Authenticated input record carried into a fixed simulation frame.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct FrameInput {
    pub sequence: u64,
    pub principal: String,
    pub kind: String,
    pub payload: String,
}

/// Quantized physics contact or boundary flux sample recorded by the authoritative host.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct FrameContact {
    pub body_a: u64,
    pub body_b: u64,
    pub impulse_n_s: [f32; 3],
    pub flux_mg: i64,
}

/// Immutable per-tick simulation frame handed to every installed `SeedSystem`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Frame {
    pub scope: Scope,
    pub tick: Tick,
    pub calendar_sec: u64,
    pub sim_step: Step,
    pub inputs: Vec<FrameInput>,
    pub contacts: Vec<FrameContact>,
    pub visible_revisions: BTreeMap<String, u64>,
}

impl Frame {
    /// Construct a minimal frame for a single rational step.
    pub fn new(scope: Scope, tick: Tick, calendar_sec: u64, sim_step: Step) -> Self {
        Self {
            scope,
            tick,
            calendar_sec,
            sim_step,
            inputs: Vec::new(),
            contacts: Vec::new(),
            visible_revisions: BTreeMap::new(),
        }
    }
}

/// Single proposed state patch emitted into a `Draft`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct DraftPatch {
    pub system: String,
    pub domain: String,
    pub key: String,
    pub value: String,
}

/// Single proposed domain event emitted into a `Draft`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct DraftEvent {
    pub system: String,
    pub kind: String,
    pub payload: String,
}

/// Mutable per-tick staging buffer populated by `SeedSystem::step`.
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct Draft {
    pub scope: Scope,
    pub tick: u64,
    pub patches: Vec<DraftPatch>,
    pub events: Vec<DraftEvent>,
    pub executed_systems: Vec<String>,
}

impl Draft {
    /// Create a fresh empty draft bound to `(scope, tick)`.
    pub fn new(scope: Scope, tick: u64) -> Self {
        Self {
            scope,
            tick,
            patches: Vec::new(),
            events: Vec::new(),
            executed_systems: Vec::new(),
        }
    }

    /// Append a proposed state patch.
    pub fn push_patch(
        &mut self,
        system: impl Into<String>,
        domain: impl Into<String>,
        key: impl Into<String>,
        value: impl Into<String>,
    ) {
        self.patches.push(DraftPatch {
            system: system.into(),
            domain: domain.into(),
            key: key.into(),
            value: value.into(),
        });
    }

    /// Append a proposed domain event.
    pub fn push_event(
        &mut self,
        system: impl Into<String>,
        kind: impl Into<String>,
        payload: impl Into<String>,
    ) {
        self.events.push(DraftEvent {
            system: system.into(),
            kind: kind.into(),
            payload: payload.into(),
        });
    }
}

/// Stable cross-wave rejection codes defined in Blueprint §3.1.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum RejectCode {
    InvalidSchema,
    StaleEpoch,
    StaleRevision,
    ScopeMismatch,
    NotAuthorized,
    PayloadConflict,
    Unavailable,
    BudgetExceeded,
    ResyncRequired,
}

impl RejectCode {
    /// Canonical snake_case code string.
    pub fn as_str(self) -> &'static str {
        match self {
            Self::InvalidSchema => "invalid_schema",
            Self::StaleEpoch => "stale_epoch",
            Self::StaleRevision => "stale_revision",
            Self::ScopeMismatch => "scope_mismatch",
            Self::NotAuthorized => "not_authorized",
            Self::PayloadConflict => "payload_conflict",
            Self::Unavailable => "unavailable",
            Self::BudgetExceeded => "budget_exceeded",
            Self::ResyncRequired => "resync_required",
        }
    }
}

/// Structured rejection returned by systems, commands, and commit barriers.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, Error)]
#[error("{code:?} at {path} (scope_rev={scope_rev}, retryable={retryable})")]
pub struct Reject {
    pub code: RejectCode,
    pub path: String,
    pub scope_rev: u64,
    pub retryable: bool,
}

impl Reject {
    /// Construct a structured `Reject`.
    pub fn new(
        code: RejectCode,
        path: impl Into<String>,
        scope_rev: u64,
        retryable: bool,
    ) -> Self {
        Self {
            code,
            path: path.into(),
            scope_rev,
            retryable,
        }
    }
}

/// Errors produced during static or runtime system registration.
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum RegisterError {
    #[error("system name must be non-empty")]
    EmptyName,
    #[error("system already installed: {name}")]
    DuplicateSystem { name: String },
    #[error("system {name} cannot depend on itself")]
    SelfDependency { name: String },
    #[error("system {system} requires missing dependency: {dependency}")]
    MissingDependency { system: String, dependency: String },
    #[error("cyclic system dependency detected: {}", cycle.join(" -> "))]
    CyclicDependency { cycle: Vec<String> },
}

/// Contract implemented by every deterministic simulation module installed in `SystemRegistry`.
pub trait SeedSystem {
    /// Globally unique static system name.
    fn name(&self) -> &'static str;

    /// Execution barrier phase (lower phases run earlier).
    fn phase(&self) -> u32;

    /// Blueprint ticket identifier owning this system.
    fn ticket(&self) -> &'static str {
        "201A"
    }

    /// Monotonic schema/logic version of this system.
    fn version(&self) -> u32 {
        1
    }

    /// Names of systems that must run before (or be installed alongside) this system.
    fn dependencies(&self) -> &'static [&'static str] {
        &[]
    }

    /// Declared read domains for audit and conflict checks.
    fn inputs(&self) -> &'static [&'static str] {
        &[]
    }

    /// Declared write domains for audit and conflict checks.
    fn outputs(&self) -> &'static [&'static str] {
        &[]
    }

    /// Advance this system for one fixed simulation frame into `draft`.
    fn step(&mut self, frame: &Frame, draft: &mut Draft) -> Result<(), Reject>;
}

/// Deterministic single-install registry preventing duplicate installations and dependency cycles.
#[derive(Default)]
pub struct SystemRegistry {
    systems: Vec<Box<dyn SeedSystem>>,
    names: BTreeSet<&'static str>,
}

impl std::fmt::Debug for SystemRegistry {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.debug_struct("SystemRegistry")
            .field("ordered_names", &self.ordered_names())
            .finish()
    }
}

impl SystemRegistry {
    /// Create an empty `SystemRegistry`.
    pub fn new() -> Self {
        Self {
            systems: Vec::new(),
            names: BTreeSet::new(),
        }
    }

    /// Number of installed systems.
    pub fn len(&self) -> usize {
        self.systems.len()
    }

    /// Whether zero systems are currently installed.
    pub fn is_empty(&self) -> bool {
        self.systems.is_empty()
    }

    /// Check whether a system with `name` is already installed.
    pub fn contains(&self, name: &str) -> bool {
        self.names.contains(name)
    }

    /// Install a `SeedSystem` once, rejecting empty names, duplicates, self-dependencies,
    /// and dependency cycles. Maintains stable `(phase, name)` execution ordering.
    pub fn register(&mut self, system: Box<dyn SeedSystem>) -> Result<(), RegisterError> {
        let name = system.name();
        if name.trim().is_empty() {
            return Err(RegisterError::EmptyName);
        }
        if self.names.contains(name) {
            return Err(RegisterError::DuplicateSystem {
                name: name.to_string(),
            });
        }
        for &dep in system.dependencies() {
            if dep == name {
                return Err(RegisterError::SelfDependency {
                    name: name.to_string(),
                });
            }
        }

        // Build tentative adjacency list to detect any dependency cycle before committing.
        let mut graph: BTreeMap<&'static str, Vec<&'static str>> = BTreeMap::new();
        for existing in &self.systems {
            graph.insert(existing.name(), existing.dependencies().to_vec());
        }
        graph.insert(name, system.dependencies().to_vec());

        if let Some(cycle) = find_cycle(&graph) {
            return Err(RegisterError::CyclicDependency { cycle });
        }

        self.names.insert(name);
        self.systems.push(system);
        self.reorder_topologically();
        Ok(())
    }

    /// Reorder installed systems deterministically so every present dependency
    /// runs strictly before its dependents, breaking ties by `(phase, name)`.
    fn reorder_topologically(&mut self) {
        let count = self.systems.len();
        if count <= 1 {
            return;
        }

        let mut index_by_name: BTreeMap<&'static str, usize> = BTreeMap::new();
        for (idx, sys) in self.systems.iter().enumerate() {
            index_by_name.insert(sys.name(), idx);
        }

        let mut in_degree = vec![0usize; count];
        let mut dependents: Vec<Vec<usize>> = vec![Vec::new(); count];

        for (idx, sys) in self.systems.iter().enumerate() {
            let mut seen_deps: BTreeSet<usize> = BTreeSet::new();
            for &dep_name in sys.dependencies() {
                if let Some(&dep_idx) = index_by_name.get(dep_name) {
                    if seen_deps.insert(dep_idx) {
                        in_degree[idx] += 1;
                        dependents[dep_idx].push(idx);
                    }
                }
            }
        }

        let mut ready: BTreeSet<(u32, &'static str, usize)> = BTreeSet::new();
        for (idx, &deg) in in_degree.iter().enumerate() {
            if deg == 0 {
                let sys = &self.systems[idx];
                ready.insert((sys.phase(), sys.name(), idx));
            }
        }

        let mut order: Vec<usize> = Vec::with_capacity(count);
        while let Some(first) = ready.iter().next().copied() {
            ready.remove(&first);
            let (_, _, idx) = first;
            order.push(idx);
            for &dep_of in &dependents[idx] {
                if in_degree[dep_of] > 0 {
                    in_degree[dep_of] -= 1;
                    if in_degree[dep_of] == 0 {
                        let sys = &self.systems[dep_of];
                        ready.insert((sys.phase(), sys.name(), dep_of));
                    }
                }
            }
        }

        // Fallback safety (cycles are already rejected on register).
        if order.len() != count {
            self.systems
                .sort_by(|a, b| a.phase().cmp(&b.phase()).then_with(|| a.name().cmp(b.name())));
            return;
        }

        let mut slots: Vec<Option<Box<dyn SeedSystem>>> =
            self.systems.drain(..).map(Some).collect();
        for idx in order {
            if let Some(sys) = slots[idx].take() {
                self.systems.push(sys);
            }
        }
    }

    /// Verify that every declared dependency of every installed system is present and acyclic.
    pub fn validate_dependencies(&self) -> Result<(), RegisterError> {
        let mut graph: BTreeMap<&'static str, Vec<&'static str>> = BTreeMap::new();
        for sys in &self.systems {
            for &dep in sys.dependencies() {
                if !self.names.contains(dep) {
                    return Err(RegisterError::MissingDependency {
                        system: sys.name().to_string(),
                        dependency: dep.to_string(),
                    });
                }
            }
            graph.insert(sys.name(), sys.dependencies().to_vec());
        }
        if let Some(cycle) = find_cycle(&graph) {
            return Err(RegisterError::CyclicDependency { cycle });
        }
        Ok(())
    }

    /// Return installed system names in deterministic `(phase, name)` execution order.
    pub fn ordered_names(&self) -> Vec<&'static str> {
        self.systems.iter().map(|s| s.name()).collect()
    }

    /// Return deduplicated, deterministically sorted ticket IDs of all installed systems.
    pub fn installed_tickets(&self) -> Vec<&'static str> {
        let mut set: BTreeSet<&'static str> = BTreeSet::new();
        for sys in &self.systems {
            set.insert(sys.ticket());
        }
        set.into_iter().collect()
    }

    /// Execute all installed systems in deterministic topological `(dependency, phase, name)`
    /// order against `frame` and `draft`.
    ///
    /// Enforces:
    /// - Declared write-scope validation: any system declaring non-empty `outputs()` may only
    ///   emit `DraftPatch` records targeting one of its declared output domains.
    /// - Atomic draft staging: if any system returns `Err(Reject)` or violates its write scope,
    ///   `draft` is left completely untouched (zero partial effects).
    pub fn step_all(&mut self, frame: &Frame, draft: &mut Draft) -> Result<(), Reject> {
        let mut staged = draft.clone();
        for sys in &mut self.systems {
            let patches_before = staged.patches.len();
            sys.step(frame, &mut staged)?;
            let declared_outputs = sys.outputs();
            if !declared_outputs.is_empty() {
                for patch in &staged.patches[patches_before..] {
                    if !declared_outputs.iter().any(|&out| out == patch.domain) {
                        return Err(Reject::new(
                            RejectCode::NotAuthorized,
                            format!("system.{}.write_scope.{}", sys.name(), patch.domain),
                            frame.scope.epoch,
                            false,
                        ));
                    }
                }
            }
            staged.executed_systems.push(sys.name().to_string());
        }
        *draft = staged;
        Ok(())
    }
}

fn find_cycle(graph: &BTreeMap<&'static str, Vec<&'static str>>) -> Option<Vec<String>> {
    // 0 = unvisited, 1 = visiting, 2 = visited
    let mut state: BTreeMap<&'static str, u8> = BTreeMap::new();
    let mut stack: Vec<&'static str> = Vec::new();

    for &node in graph.keys() {
        if state.get(node).copied().unwrap_or(0) == 0 {
            if let Some(cycle) = dfs_cycle(node, graph, &mut state, &mut stack) {
                return Some(cycle);
            }
        }
    }
    None
}

fn dfs_cycle(
    node: &'static str,
    graph: &BTreeMap<&'static str, Vec<&'static str>>,
    state: &mut BTreeMap<&'static str, u8>,
    stack: &mut Vec<&'static str>,
) -> Option<Vec<String>> {
    state.insert(node, 1);
    stack.push(node);

    if let Some(neighbors) = graph.get(node) {
        for &next in neighbors {
            let next_state = state.get(next).copied().unwrap_or(0);
            if next_state == 1 {
                let start_idx = stack.iter().position(|&n| n == next).unwrap_or(0);
                let mut cycle: Vec<String> = stack[start_idx..]
                    .iter()
                    .map(|s| (*s).to_string())
                    .collect();
                cycle.push(next.to_string());
                return Some(cycle);
            }
            if next_state == 0 && graph.contains_key(next) {
                if let Some(cycle) = dfs_cycle(next, graph, state, stack) {
                    return Some(cycle);
                }
            }
        }
    }

    stack.pop();
    state.insert(node, 2);
    None
}

/// Minimal reference system owned by `201A` that validates frame scope and records tick telemetry.
#[derive(Debug, Default)]
pub struct ClockTickSystem;

impl SeedSystem for ClockTickSystem {
    fn name(&self) -> &'static str {
        "clock_tick"
    }

    fn phase(&self) -> u32 {
        0
    }

    fn ticket(&self) -> &'static str {
        "201A"
    }

    fn inputs(&self) -> &'static [&'static str] {
        &["clock", "scope"]
    }

    fn outputs(&self) -> &'static [&'static str] {
        &["clock_telemetry"]
    }

    fn step(&mut self, frame: &Frame, draft: &mut Draft) -> Result<(), Reject> {
        if frame.sim_step.dt_den == 0 {
            return Err(Reject::new(
                RejectCode::InvalidSchema,
                "frame.sim_step.dt_den",
                frame.scope.epoch,
                false,
            ));
        }
        if frame.scope != draft.scope {
            return Err(Reject::new(
                RejectCode::ScopeMismatch,
                "frame.scope",
                frame.scope.epoch,
                false,
            ));
        }
        draft.push_patch(
            self.name(),
            "clock_telemetry",
            "tick",
            frame.tick.value().to_string(),
        );
        Ok(())
    }
}
