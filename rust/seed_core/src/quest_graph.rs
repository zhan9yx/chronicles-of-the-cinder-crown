//! Deterministic four-layer story graph compiler and event-driven runtime (Ticket 307A).
//!
//! Covers:
//! - Four-layer hierarchy (`Quest`, `Series`, `Arc`, `Storyline`)
//! - Separation of fixed authored quests vs. reusable procedural generators
//! - Bespoke quest asset validation against `StoryAssetRegistry`
//! - Stage reachability, acyclicity, dead-end detection, and quest DAG topological ordering
//! - Prerequisite logic: AND across distinct prerequisite quests, OR across endings of the same quest
//! - Discovery (`QuestDiscovery.js` 8 trigger IDs), accept/decline/reoffer, HUD tracking view state,
//!   same-tick deadline expiry with `expired_aftermath`, follow-up hooks, and duplicate reward rejection.

use crate::asset_id::resolve_canonical_asset_id;
use crate::quest::{ContentOrigin, DiscoveryPolicy, DiscoveryStatus, DiscoveryTriggerId, QuestLayer};
use crate::rule_pack::{canonical_json, sha256_hex};
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet, VecDeque};
use thiserror::Error;

/// Default simulation ticks per in-game hour (60 Hz * 60 s = 3600 ticks/hour).
pub const DEFAULT_TICKS_PER_HOUR: u64 = 3_600;

/// Kind of stage within a quest's internal state graph.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum StageKind {
    Dialogue,
    Objective,
    Combat,
    Ending,
}

/// Bespoke quest asset request validated against [`StoryAssetRegistry`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CustomAssetRequest {
    pub asset_id: String,
    pub target_pack_id: String,
    pub fallback_asset_id: String,
    pub fallback_pack_id: String,
}

/// Prerequisite requiring a specific ending on an upstream quest.
/// Multiple entries for the same `quest_id` combine with OR; distinct `quest_id`s combine with AND.
#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
pub struct PrereqEnding {
    pub quest_id: String,
    pub ending_id: String,
}

/// Consequences applied when a timed quest expires at or after its deadline tick.
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct ExpiredAftermath {
    #[serde(default)]
    pub spawn_followup_hook: Option<String>,
    #[serde(default)]
    pub faction_id: Option<String>,
    #[serde(default)]
    pub faction_delta: i32,
    #[serde(default)]
    pub price_delta_bps: i32,
    #[serde(default)]
    pub unlock_flag: Option<String>,
}

/// Optional deadline specification for a timed quest.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct TimeLimitSpec {
    /// Duration in ticks from activation (takes precedence over `duration_hours` if `Some`).
    #[serde(default)]
    pub duration_ticks: Option<u64>,
    /// Duration in in-game hours (multiplied by `ticks_per_hour` when `duration_ticks` is `None`).
    #[serde(default)]
    pub duration_hours: Option<u32>,
    #[serde(default)]
    pub expired_aftermath: ExpiredAftermath,
}

/// Single stage inside a quest's internal stage graph.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct QuestStageSpec {
    pub id: String,
    pub kind: StageKind,
    #[serde(default)]
    pub next_stages: Vec<String>,
    #[serde(default)]
    pub reward_id: Option<String>,
    #[serde(default)]
    pub spawn_followup_hook: Option<String>,
    #[serde(default)]
    pub faction_id: Option<String>,
    #[serde(default)]
    pub faction_delta: i32,
    #[serde(default)]
    pub unlock_flag: Option<String>,
}

/// Authored quest specification (Layer 1: `Quest`).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct QuestSpec {
    pub id: String,
    pub title_zh: String,
    #[serde(default = "default_quest_layer")]
    pub layer: QuestLayer,
    #[serde(default = "default_fixed_origin")]
    pub origin: ContentOrigin,
    #[serde(default)]
    pub series_id: Option<String>,
    #[serde(default)]
    pub arc_id: Option<String>,
    #[serde(default)]
    pub storyline_id: Option<String>,
    pub discovery: DiscoveryPolicy,
    #[serde(default)]
    pub cooldown_hours: u32,
    #[serde(default)]
    pub min_delay_hours: u32,
    #[serde(default)]
    pub repeatable: bool,
    #[serde(default)]
    pub scarce_unique: bool,
    #[serde(default)]
    pub after_hook: Option<String>,
    #[serde(default)]
    pub prereq_quests: Vec<String>,
    #[serde(default)]
    pub prereq_endings: Vec<PrereqEnding>,
    pub start_stage: String,
    pub stages: Vec<QuestStageSpec>,
    #[serde(default)]
    pub declared_rewards: Vec<String>,
    #[serde(default)]
    pub custom_asset_requests: Vec<CustomAssetRequest>,
    #[serde(default)]
    pub time_limit: Option<TimeLimitSpec>,
}

fn default_quest_layer() -> QuestLayer {
    QuestLayer::Quest
}

fn default_fixed_origin() -> ContentOrigin {
    ContentOrigin::FixedAuthored
}

/// Series container specification (Layer 2: `Series`).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SeriesSpec {
    pub id: String,
    pub title_zh: String,
    #[serde(default)]
    pub arc_id: Option<String>,
    #[serde(default)]
    pub total_chapters: u32,
}

/// Arc container specification (Layer 3: `Arc`).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ArcSpec {
    pub id: String,
    pub title_zh: String,
    #[serde(default)]
    pub storyline_id: Option<String>,
}

/// Storyline container specification (Layer 4: `Storyline`).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct StorylineSpec {
    pub id: String,
    pub title_zh: String,
}

/// Reusable procedural quest generator definition, kept separate from fixed authored quests.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ProceduralGeneratorSpec {
    pub id: String,
    pub title_zh: String,
    #[serde(default = "default_procedural_origin")]
    pub origin: ContentOrigin,
    pub discovery_mode: DiscoveryTriggerId,
    #[serde(default)]
    pub cooldown_hours: u32,
    #[serde(default = "default_max_concurrent")]
    pub max_concurrent: u32,
}

fn default_procedural_origin() -> ContentOrigin {
    ContentOrigin::ProceduralGenerator
}

fn default_max_concurrent() -> u32 {
    1
}

/// Complete four-layer story topology submitted to [`compile_story`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct StoryTopology {
    #[serde(default = "default_ticks_per_hour")]
    pub ticks_per_hour: u64,
    #[serde(default)]
    pub storylines: Vec<StorylineSpec>,
    #[serde(default)]
    pub arcs: Vec<ArcSpec>,
    #[serde(default)]
    pub series: Vec<SeriesSpec>,
    pub quests: Vec<QuestSpec>,
    #[serde(default)]
    pub procedural_generators: Vec<ProceduralGeneratorSpec>,
}

fn default_ticks_per_hour() -> u64 {
    DEFAULT_TICKS_PER_HOUR
}

/// Asset registry consulted by [`compile_story`] to verify bespoke quest assets.
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct StoryAssetRegistry {
    pub known_asset_ids: BTreeSet<String>,
    #[serde(default)]
    pub allow_fallback: bool,
}

impl StoryAssetRegistry {
    /// Construct a strict registry requiring primary bespoke asset IDs to be present.
    pub fn strict<I, S>(asset_ids: I) -> Self
    where
        I: IntoIterator<Item = S>,
        S: Into<String>,
    {
        Self {
            known_asset_ids: asset_ids.into_iter().map(Into::into).collect(),
            allow_fallback: false,
        }
    }

    /// Check whether a bespoke asset request can be resolved by this registry.
    pub fn resolves(&self, req: &CustomAssetRequest) -> bool {
        if self.known_asset_ids.contains(resolve_canonical_asset_id(&req.asset_id)) {
            return true;
        }
        self.allow_fallback
            && self.known_asset_ids.contains(resolve_canonical_asset_id(&req.fallback_asset_id))
    }
}

/// Errors produced by [`compile_story`] and [`QuestGraphRuntime::on_event`].
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum StoryGraphError {
    #[error("identifier must not be empty in {context}")]
    EmptyId { context: String },
    #[error("duplicate {kind} id '{id}'")]
    DuplicateId { kind: String, id: String },
    #[error("invalid content origin for '{id}': expected {expected:?}, got {actual:?}")]
    InvalidContentOrigin {
        id: String,
        expected: ContentOrigin,
        actual: ContentOrigin,
    },
    #[error("invalid layer reference on '{owner_id}': missing {target_layer} '{target_id}'")]
    MissingLayerParent {
        owner_id: String,
        target_layer: String,
        target_id: String,
    },
    #[error("quest '{quest_id}' references missing bespoke quest asset '{asset_id}'")]
    MissingQuestAsset { quest_id: String, asset_id: String },
    #[error("quest '{quest_id}' has invalid discovery policy: {reason}")]
    InvalidDiscoveryPolicy { quest_id: String, reason: String },
    #[error("quest '{quest_id}' is missing start stage '{stage_id}'")]
    MissingStartStage { quest_id: String, stage_id: String },
    #[error("quest '{quest_id}' has no ending stage")]
    MissingEndingStage { quest_id: String },
    #[error("quest '{quest_id}' stage '{from_stage}' references unknown stage '{to_stage}'")]
    UnknownStageTarget {
        quest_id: String,
        from_stage: String,
        to_stage: String,
    },
    #[error("quest '{quest_id}' has unreachable stage '{stage_id}'")]
    UnreachableStage { quest_id: String, stage_id: String },
    #[error("quest '{quest_id}' has dead-end stage '{stage_id}' that cannot reach any ending")]
    DeadEndStage { quest_id: String, stage_id: String },
    #[error("quest '{quest_id}' has a cycle involving stage '{stage_id}'")]
    StageCycle { quest_id: String, stage_id: String },
    #[error("quest '{quest_id}' references unknown prerequisite quest '{prereq_id}'")]
    UnknownPrerequisiteQuest { quest_id: String, prereq_id: String },
    #[error(
        "quest '{quest_id}' references unknown prerequisite ending '{ending_id}' on '{prereq_id}'"
    )]
    UnknownPrerequisiteEnding {
        quest_id: String,
        prereq_id: String,
        ending_id: String,
    },
    #[error("quest dependency cycle detected involving {involved:?}")]
    DependencyCycle { involved: Vec<String> },
    #[error("quest '{0}' not found")]
    UnknownQuest(String),
    #[error("procedural generator '{0}' not found")]
    UnknownGenerator(String),
    #[error("quest '{quest_id}' discovery trigger mismatch: expected {expected:?}, got {actual:?}")]
    TriggerMismatch {
        quest_id: String,
        expected: DiscoveryTriggerId,
        actual: DiscoveryTriggerId,
    },
    #[error("quest '{quest_id}' prerequisites are not satisfied")]
    PrerequisiteNotMet { quest_id: String },
    #[error("quest '{quest_id}' cannot be declined")]
    CannotDecline { quest_id: String },
    #[error("quest '{quest_id}' is on cooldown until tick {ready_at_tick} (current {tick})")]
    CooldownActive {
        quest_id: String,
        tick: u64,
        ready_at_tick: u64,
    },
    #[error("invalid state transition for quest '{quest_id}' from {from:?} during {action}")]
    InvalidState {
        quest_id: String,
        from: DiscoveryStatus,
        action: String,
    },
    #[error("quest '{quest_id}' stage '{from_stage}' cannot advance to '{to_stage}'")]
    InvalidStageTransition {
        quest_id: String,
        from_stage: String,
        to_stage: String,
    },
    #[error("quest '{quest_id}' deadline expired at tick {tick} (deadline {deadline_tick})")]
    DeadlineExpired {
        quest_id: String,
        tick: u64,
        deadline_tick: u64,
    },
    #[error("duplicate reward claim rejected for quest '{quest_id}' reward '{reward_id}'")]
    DuplicateRewardClaim { quest_id: String, reward_id: String },
    #[error("unique quest '{0}' has already been claimed/completed")]
    AlreadyClaimed(String),
    #[error("reward '{reward_id}' is not declared on quest '{quest_id}'")]
    UndeclaredReward { quest_id: String, reward_id: String },
    #[error("procedural generator '{generator_id}' reached max concurrent limit {limit}")]
    GeneratorCapacityReached { generator_id: String, limit: u32 },
    #[error("failed to serialize compiled story for digest: {0}")]
    SerializationError(String),
}

/// Validated, deterministically ordered story graph produced by [`compile_story`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CompiledStory {
    pub ticks_per_hour: u64,
    pub storylines: BTreeMap<String, StorylineSpec>,
    pub arcs: BTreeMap<String, ArcSpec>,
    pub series: BTreeMap<String, SeriesSpec>,
    pub quests: BTreeMap<String, QuestSpec>,
    pub procedural_generators: BTreeMap<String, ProceduralGeneratorSpec>,
    pub topo_order: Vec<String>,
    pub depths: BTreeMap<String, usize>,
    pub max_chain_depth: usize,
    pub content_digest: String,
}

/// Compile and validate a four-layer [`StoryTopology`] against [`StoryAssetRegistry`].
pub fn compile_story(
    topology: &StoryTopology,
    registry: &StoryAssetRegistry,
) -> Result<CompiledStory, StoryGraphError> {
    let ticks_per_hour = if topology.ticks_per_hour == 0 {
        DEFAULT_TICKS_PER_HOUR
    } else {
        topology.ticks_per_hour
    };

    let mut storylines = BTreeMap::new();
    for sl in &topology.storylines {
        if sl.id.trim().is_empty() {
            return Err(StoryGraphError::EmptyId {
                context: "storyline".to_string(),
            });
        }
        if storylines.insert(sl.id.clone(), sl.clone()).is_some() {
            return Err(StoryGraphError::DuplicateId {
                kind: "storyline".to_string(),
                id: sl.id.clone(),
            });
        }
    }

    let mut arcs = BTreeMap::new();
    for arc in &topology.arcs {
        if arc.id.trim().is_empty() {
            return Err(StoryGraphError::EmptyId {
                context: "arc".to_string(),
            });
        }
        if let Some(sl_id) = &arc.storyline_id {
            if !storylines.contains_key(sl_id) {
                return Err(StoryGraphError::MissingLayerParent {
                    owner_id: arc.id.clone(),
                    target_layer: "storyline".to_string(),
                    target_id: sl_id.clone(),
                });
            }
        }
        if arcs.insert(arc.id.clone(), arc.clone()).is_some() {
            return Err(StoryGraphError::DuplicateId {
                kind: "arc".to_string(),
                id: arc.id.clone(),
            });
        }
    }

    let mut series = BTreeMap::new();
    for ser in &topology.series {
        if ser.id.trim().is_empty() {
            return Err(StoryGraphError::EmptyId {
                context: "series".to_string(),
            });
        }
        if let Some(arc_id) = &ser.arc_id {
            if !arcs.contains_key(arc_id) {
                return Err(StoryGraphError::MissingLayerParent {
                    owner_id: ser.id.clone(),
                    target_layer: "arc".to_string(),
                    target_id: arc_id.clone(),
                });
            }
        }
        if series.insert(ser.id.clone(), ser.clone()).is_some() {
            return Err(StoryGraphError::DuplicateId {
                kind: "series".to_string(),
                id: ser.id.clone(),
            });
        }
    }

    let mut procedural_generators = BTreeMap::new();
    for gen_spec in &topology.procedural_generators {
        if gen_spec.id.trim().is_empty() {
            return Err(StoryGraphError::EmptyId {
                context: "procedural_generator".to_string(),
            });
        }
        if gen_spec.origin != ContentOrigin::ProceduralGenerator {
            return Err(StoryGraphError::InvalidContentOrigin {
                id: gen_spec.id.clone(),
                expected: ContentOrigin::ProceduralGenerator,
                actual: gen_spec.origin,
            });
        }
        if procedural_generators
            .insert(gen_spec.id.clone(), gen_spec.clone())
            .is_some()
        {
            return Err(StoryGraphError::DuplicateId {
                kind: "procedural_generator".to_string(),
                id: gen_spec.id.clone(),
            });
        }
    }

    let mut quests = BTreeMap::new();
    let mut ending_ids_by_quest: BTreeMap<String, BTreeSet<String>> = BTreeMap::new();

    for quest in &topology.quests {
        if quest.id.trim().is_empty() {
            return Err(StoryGraphError::EmptyId {
                context: "quest".to_string(),
            });
        }
        if quest.origin != ContentOrigin::FixedAuthored {
            return Err(StoryGraphError::InvalidContentOrigin {
                id: quest.id.clone(),
                expected: ContentOrigin::FixedAuthored,
                actual: quest.origin,
            });
        }
        if procedural_generators.contains_key(&quest.id) {
            return Err(StoryGraphError::DuplicateId {
                kind: "quest_vs_generator".to_string(),
                id: quest.id.clone(),
            });
        }
        if let Some(series_id) = &quest.series_id {
            if !series.contains_key(series_id) {
                return Err(StoryGraphError::MissingLayerParent {
                    owner_id: quest.id.clone(),
                    target_layer: "series".to_string(),
                    target_id: series_id.clone(),
                });
            }
        }
        if let Some(arc_id) = &quest.arc_id {
            if !arcs.contains_key(arc_id) {
                return Err(StoryGraphError::MissingLayerParent {
                    owner_id: quest.id.clone(),
                    target_layer: "arc".to_string(),
                    target_id: arc_id.clone(),
                });
            }
        }
        if let Some(storyline_id) = &quest.storyline_id {
            if !storylines.contains_key(storyline_id) {
                return Err(StoryGraphError::MissingLayerParent {
                    owner_id: quest.id.clone(),
                    target_layer: "storyline".to_string(),
                    target_id: storyline_id.clone(),
                });
            }
        }

        validate_discovery_policy(quest)?;
        validate_quest_assets(quest, registry)?;
        let endings = validate_quest_stages(quest)?;
        ending_ids_by_quest.insert(quest.id.clone(), endings);

        if quests.insert(quest.id.clone(), quest.clone()).is_some() {
            return Err(StoryGraphError::DuplicateId {
                kind: "quest".to_string(),
                id: quest.id.clone(),
            });
        }
    }

    // Validate quest-level prerequisites (AND across prereq_quests, OR across same-quest endings).
    let mut in_degree: BTreeMap<String, usize> = BTreeMap::new();
    let mut dependents: BTreeMap<String, BTreeSet<String>> = BTreeMap::new();
    let mut prereqs_by_quest: BTreeMap<String, BTreeSet<String>> = BTreeMap::new();

    for quest_id in quests.keys() {
        in_degree.insert(quest_id.clone(), 0);
        dependents.insert(quest_id.clone(), BTreeSet::new());
        prereqs_by_quest.insert(quest_id.clone(), BTreeSet::new());
    }

    for (quest_id, quest) in &quests {
        let mut upstream = BTreeSet::new();
        for prereq_id in &quest.prereq_quests {
            if !quests.contains_key(prereq_id) {
                return Err(StoryGraphError::UnknownPrerequisiteQuest {
                    quest_id: quest_id.clone(),
                    prereq_id: prereq_id.clone(),
                });
            }
            upstream.insert(prereq_id.clone());
        }
        for pe in &quest.prereq_endings {
            let Some(endings) = ending_ids_by_quest.get(&pe.quest_id) else {
                return Err(StoryGraphError::UnknownPrerequisiteQuest {
                    quest_id: quest_id.clone(),
                    prereq_id: pe.quest_id.clone(),
                });
            };
            if !endings.contains(&pe.ending_id) {
                return Err(StoryGraphError::UnknownPrerequisiteEnding {
                    quest_id: quest_id.clone(),
                    prereq_id: pe.quest_id.clone(),
                    ending_id: pe.ending_id.clone(),
                });
            }
            upstream.insert(pe.quest_id.clone());
        }

        if let Some(deg) = in_degree.get_mut(quest_id) {
            *deg = upstream.len();
        }
        for up in &upstream {
            if let Some(children) = dependents.get_mut(up) {
                children.insert(quest_id.clone());
            }
        }
        prereqs_by_quest.insert(quest_id.clone(), upstream);
    }

    // Deterministic Kahn's topological sort using BTreeSet as priority queue.
    let mut ready: BTreeSet<String> = in_degree
        .iter()
        .filter(|(_, deg)| **deg == 0)
        .map(|(id, _)| id.clone())
        .collect();
    let mut topo_order = Vec::with_capacity(quests.len());
    let mut remaining_deg = in_degree;

    while let Some(next_id) = ready.iter().next().cloned() {
        ready.remove(&next_id);
        topo_order.push(next_id.clone());
        if let Some(children) = dependents.get(&next_id) {
            for child_id in children {
                if let Some(deg) = remaining_deg.get_mut(child_id) {
                    *deg = deg.saturating_sub(1);
                    if *deg == 0 {
                        ready.insert(child_id.clone());
                    }
                }
            }
        }
    }

    if topo_order.len() != quests.len() {
        let involved: Vec<String> = remaining_deg
            .into_iter()
            .filter(|(_, deg)| *deg > 0)
            .map(|(id, _)| id)
            .collect();
        return Err(StoryGraphError::DependencyCycle { involved });
    }

    // Compute longest dependency chain depth for every quest.
    let mut depths: BTreeMap<String, usize> = BTreeMap::new();
    let mut max_chain_depth = 0usize;
    for quest_id in &topo_order {
        let mut depth = 0usize;
        if let Some(ups) = prereqs_by_quest.get(quest_id) {
            for up in ups {
                let up_depth = depths.get(up).copied().unwrap_or(0);
                if up_depth + 1 > depth {
                    depth = up_depth + 1;
                }
            }
        }
        depths.insert(quest_id.clone(), depth);
        if depth > max_chain_depth {
            max_chain_depth = depth;
        }
    }

    let digest_payload = serde_json::json!({
        "ticks_per_hour": ticks_per_hour,
        "storylines": &storylines,
        "arcs": &arcs,
        "series": &series,
        "quests": &quests,
        "procedural_generators": &procedural_generators,
        "topo_order": &topo_order,
        "depths": &depths,
        "max_chain_depth": max_chain_depth,
    });
    let canonical = canonical_json(&digest_payload);
    let content_digest = sha256_hex(canonical.as_bytes());

    Ok(CompiledStory {
        ticks_per_hour,
        storylines,
        arcs,
        series,
        quests,
        procedural_generators,
        topo_order,
        depths,
        max_chain_depth,
        content_digest,
    })
}

fn validate_discovery_policy(quest: &QuestSpec) -> Result<(), StoryGraphError> {
    match quest.discovery.initial_status {
        DiscoveryStatus::Lead | DiscoveryStatus::Offered | DiscoveryStatus::Active => {}
        other => {
            return Err(StoryGraphError::InvalidDiscoveryPolicy {
                quest_id: quest.id.clone(),
                reason: format!("initial_status {other:?} must be Lead, Offered, or Active"),
            });
        }
    }
    if let Some(reoffer) = quest.discovery.reoffer_hours {
        if reoffer == 0 {
            return Err(StoryGraphError::InvalidDiscoveryPolicy {
                quest_id: quest.id.clone(),
                reason: "reoffer_hours must be > 0 when present".to_string(),
            });
        }
    }
    Ok(())
}

fn validate_quest_assets(
    quest: &QuestSpec,
    registry: &StoryAssetRegistry,
) -> Result<(), StoryGraphError> {
    for req in &quest.custom_asset_requests {
        if req.asset_id.trim().is_empty() {
            return Err(StoryGraphError::EmptyId {
                context: format!("quest '{}' custom_asset_request", quest.id),
            });
        }
        if !registry.resolves(req) {
            return Err(StoryGraphError::MissingQuestAsset {
                quest_id: quest.id.clone(),
                asset_id: req.asset_id.clone(),
            });
        }
    }
    Ok(())
}

fn validate_quest_stages(quest: &QuestSpec) -> Result<BTreeSet<String>, StoryGraphError> {
    let mut stage_map: BTreeMap<String, &QuestStageSpec> = BTreeMap::new();
    let mut endings = BTreeSet::new();

    for stage in &quest.stages {
        if stage.id.trim().is_empty() {
            return Err(StoryGraphError::EmptyId {
                context: format!("quest '{}' stage", quest.id),
            });
        }
        if stage_map.insert(stage.id.clone(), stage).is_some() {
            return Err(StoryGraphError::DuplicateId {
                kind: format!("stage on quest '{}'", quest.id),
                id: stage.id.clone(),
            });
        }
        if stage.kind == StageKind::Ending {
            endings.insert(stage.id.clone());
        }
    }

    if !stage_map.contains_key(&quest.start_stage) {
        return Err(StoryGraphError::MissingStartStage {
            quest_id: quest.id.clone(),
            stage_id: quest.start_stage.clone(),
        });
    }
    if endings.is_empty() {
        return Err(StoryGraphError::MissingEndingStage {
            quest_id: quest.id.clone(),
        });
    }

    let mut reverse_edges: BTreeMap<String, BTreeSet<String>> = BTreeMap::new();
    for id in stage_map.keys() {
        reverse_edges.insert(id.clone(), BTreeSet::new());
    }

    for (stage_id, stage) in &stage_map {
        if stage.kind != StageKind::Ending && stage.next_stages.is_empty() {
            return Err(StoryGraphError::DeadEndStage {
                quest_id: quest.id.clone(),
                stage_id: stage_id.clone(),
            });
        }
        for target in &stage.next_stages {
            if !stage_map.contains_key(target) {
                return Err(StoryGraphError::UnknownStageTarget {
                    quest_id: quest.id.clone(),
                    from_stage: stage_id.clone(),
                    to_stage: target.clone(),
                });
            }
            if let Some(rev) = reverse_edges.get_mut(target) {
                rev.insert(stage_id.clone());
            }
        }
    }

    // Forward reachability BFS from start_stage.
    let mut reachable = BTreeSet::new();
    let mut queue = VecDeque::new();
    reachable.insert(quest.start_stage.clone());
    queue.push_back(quest.start_stage.clone());
    while let Some(curr) = queue.pop_front() {
        if let Some(stage) = stage_map.get(&curr) {
            for next in &stage.next_stages {
                if reachable.insert(next.clone()) {
                    queue.push_back(next.clone());
                }
            }
        }
    }
    for stage_id in stage_map.keys() {
        if !reachable.contains(stage_id) {
            return Err(StoryGraphError::UnreachableStage {
                quest_id: quest.id.clone(),
                stage_id: stage_id.clone(),
            });
        }
    }

    // Cycle check via 3-color DFS (0 = unvisited, 1 = visiting, 2 = done).
    let mut color: BTreeMap<String, u8> = BTreeMap::new();
    for stage_id in stage_map.keys() {
        if color.get(stage_id).copied().unwrap_or(0) == 0 {
            dfs_stage_cycle(&quest.id, stage_id, &stage_map, &mut color)?;
        }
    }

    // Reverse reachability from endings: every stage must be able to reach at least one ending.
    let mut can_reach_ending = BTreeSet::new();
    let mut rev_queue = VecDeque::new();
    for end_id in &endings {
        can_reach_ending.insert(end_id.clone());
        rev_queue.push_back(end_id.clone());
    }
    while let Some(curr) = rev_queue.pop_front() {
        if let Some(preds) = reverse_edges.get(&curr) {
            for pred in preds {
                if can_reach_ending.insert(pred.clone()) {
                    rev_queue.push_back(pred.clone());
                }
            }
        }
    }
    for stage_id in stage_map.keys() {
        if !can_reach_ending.contains(stage_id) {
            return Err(StoryGraphError::DeadEndStage {
                quest_id: quest.id.clone(),
                stage_id: stage_id.clone(),
            });
        }
    }

    Ok(endings)
}

fn dfs_stage_cycle(
    quest_id: &str,
    stage_id: &str,
    stage_map: &BTreeMap<String, &QuestStageSpec>,
    color: &mut BTreeMap<String, u8>,
) -> Result<(), StoryGraphError> {
    color.insert(stage_id.to_string(), 1);
    if let Some(stage) = stage_map.get(stage_id) {
        for next in &stage.next_stages {
            match color.get(next).copied().unwrap_or(0) {
                1 => {
                    return Err(StoryGraphError::StageCycle {
                        quest_id: quest_id.to_string(),
                        stage_id: next.clone(),
                    });
                }
                0 => {
                    dfs_stage_cycle(quest_id, next, stage_map, color)?;
                }
                _ => {}
            }
        }
    }
    color.insert(stage_id.to_string(), 2);
    Ok(())
}

/// Event processed by [`QuestGraphRuntime::on_event`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(tag = "type", rename_all = "snake_case")]
pub enum QuestEvent {
    Discover {
        quest_id: String,
        trigger: DiscoveryTriggerId,
        tick: u64,
    },
    Accept {
        quest_id: String,
        tick: u64,
    },
    Decline {
        quest_id: String,
        tick: u64,
    },
    Reoffer {
        quest_id: String,
        tick: u64,
    },
    Track {
        quest_id: String,
    },
    Untrack,
    Pin {
        quest_id: String,
    },
    Unpin {
        quest_id: String,
    },
    AdvanceStage {
        quest_id: String,
        next_stage_id: String,
        tick: u64,
    },
    ClaimReward {
        quest_id: String,
        reward_id: String,
        tick: u64,
    },
    Tick {
        tick: u64,
    },
    TriggerProcedural {
        generator_id: String,
        tick: u64,
    },
}

/// Structured outcome returned by [`QuestGraphRuntime::on_event`].
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct QuestEventOutcome {
    #[serde(default)]
    pub quest_id: Option<String>,
    #[serde(default)]
    pub new_status: Option<DiscoveryStatus>,
    #[serde(default)]
    pub current_stage: Option<String>,
    #[serde(default)]
    pub completed_ending: Option<String>,
    #[serde(default)]
    pub claimed_reward: Option<String>,
    #[serde(default)]
    pub spawned_hooks: Vec<String>,
    #[serde(default)]
    pub unlocked_quests: Vec<String>,
    #[serde(default)]
    pub expired_quests: Vec<String>,
    #[serde(default)]
    pub applied_aftermath: Vec<ExpiredAftermath>,
    #[serde(default)]
    pub tracked_quest_id: Option<String>,
}

/// Deterministic event-driven runtime over a [`CompiledStory`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct QuestGraphRuntime {
    compiled: CompiledStory,
    statuses: BTreeMap<String, DiscoveryStatus>,
    current_stages: BTreeMap<String, String>,
    completed_endings: BTreeMap<String, String>,
    completed_at_tick: BTreeMap<String, u64>,
    declined_until_tick: BTreeMap<String, u64>,
    deadlines: BTreeMap<String, u64>,
    claimed_rewards: BTreeSet<String>,
    active_hooks: BTreeSet<String>,
    unlock_flags: BTreeSet<String>,
    faction_deltas: BTreeMap<String, i32>,
    price_deltas_bps: BTreeMap<String, i32>,
    tracked_quest_id: Option<String>,
    pinned_quest_ids: BTreeSet<String>,
    procedural_active_counts: BTreeMap<String, u32>,
    procedural_last_tick: BTreeMap<String, u64>,
}

impl QuestGraphRuntime {
    /// Construct a fresh runtime with all authored quests starting in `DiscoveryStatus::Hidden`.
    pub fn new(compiled: CompiledStory) -> Self {
        let mut statuses = BTreeMap::new();
        for quest_id in compiled.quests.keys() {
            statuses.insert(quest_id.clone(), DiscoveryStatus::Hidden);
        }
        Self {
            compiled,
            statuses,
            current_stages: BTreeMap::new(),
            completed_endings: BTreeMap::new(),
            completed_at_tick: BTreeMap::new(),
            declined_until_tick: BTreeMap::new(),
            deadlines: BTreeMap::new(),
            claimed_rewards: BTreeSet::new(),
            active_hooks: BTreeSet::new(),
            unlock_flags: BTreeSet::new(),
            faction_deltas: BTreeMap::new(),
            price_deltas_bps: BTreeMap::new(),
            tracked_quest_id: None,
            pinned_quest_ids: BTreeSet::new(),
            procedural_active_counts: BTreeMap::new(),
            procedural_last_tick: BTreeMap::new(),
        }
    }

    /// Borrow the underlying compiled story graph.
    pub fn compiled(&self) -> &CompiledStory {
        &self.compiled
    }

    /// Look up the current discovery/lifecycle status of a quest.
    pub fn status(&self, quest_id: &str) -> Option<DiscoveryStatus> {
        self.statuses.get(quest_id).copied()
    }

    /// Look up the current stage of an active quest.
    pub fn current_stage(&self, quest_id: &str) -> Option<&str> {
        self.current_stages.get(quest_id).map(String::as_str)
    }

    /// Look up the recorded ending of a completed quest.
    pub fn completed_ending(&self, quest_id: &str) -> Option<&str> {
        self.completed_endings.get(quest_id).map(String::as_str)
    }

    /// Currently tracked HUD quest ID (pure view state).
    pub fn tracked_quest(&self) -> Option<&str> {
        self.tracked_quest_id.as_deref()
    }

    /// All pinned HUD quest IDs (pure view state).
    pub fn pinned_quests(&self) -> &BTreeSet<String> {
        &self.pinned_quest_ids
    }

    /// Active follow-up hooks emitted by quest endings or expired aftermath.
    pub fn active_hooks(&self) -> &BTreeSet<String> {
        &self.active_hooks
    }

    /// World unlock flags set by quest endings or expired aftermath.
    pub fn unlock_flags(&self) -> &BTreeSet<String> {
        &self.unlock_flags
    }

    /// Accumulated faction reputation deltas.
    pub fn faction_deltas(&self) -> &BTreeMap<String, i32> {
        &self.faction_deltas
    }

    /// Accumulated price deltas in basis points from expired aftermath.
    pub fn price_deltas_bps(&self) -> &BTreeMap<String, i32> {
        &self.price_deltas_bps
    }

    /// Check whether a quest's prerequisites (AND across quests, OR across endings of the same
    /// quest), follow-up hooks, and min-delay/cooldown are satisfied at `now_tick`.
    pub fn is_ready(&self, quest_id: &str, now_tick: u64) -> bool {
        let Some(quest) = self.compiled.quests.get(quest_id) else {
            return false;
        };

        // AND across all explicit prerequisite quests.
        for prereq_id in &quest.prereq_quests {
            if self.statuses.get(prereq_id).copied() != Some(DiscoveryStatus::Completed) {
                return false;
            }
            if quest.min_delay_hours > 0 {
                let delay_ticks = u64::from(quest.min_delay_hours)
                    .saturating_mul(self.compiled.ticks_per_hour);
                let finished = self.completed_at_tick.get(prereq_id).copied().unwrap_or(0);
                if now_tick < finished.saturating_add(delay_ticks) {
                    return false;
                }
            }
        }

        // Group prereq_endings by upstream quest_id: AND across quests, OR within same quest.
        let mut endings_by_quest: BTreeMap<&str, Vec<&str>> = BTreeMap::new();
        for pe in &quest.prereq_endings {
            endings_by_quest
                .entry(pe.quest_id.as_str())
                .or_default()
                .push(pe.ending_id.as_str());
        }
        for (up_id, admitted_endings) in endings_by_quest {
            if self.statuses.get(up_id).copied() != Some(DiscoveryStatus::Completed) {
                return false;
            }
            let Some(actual_ending) = self.completed_endings.get(up_id) else {
                return false;
            };
            if !admitted_endings.iter().any(|e| *e == actual_ending.as_str()) {
                return false;
            }
            if quest.min_delay_hours > 0 {
                let delay_ticks = u64::from(quest.min_delay_hours)
                    .saturating_mul(self.compiled.ticks_per_hour);
                let finished = self.completed_at_tick.get(up_id).copied().unwrap_or(0);
                if now_tick < finished.saturating_add(delay_ticks) {
                    return false;
                }
            }
        }

        if let Some(hook) = &quest.after_hook {
            if !self.active_hooks.contains(hook) {
                return false;
            }
        }

        true
    }

    /// Execute a single deterministic story-graph event.
    pub fn on_event(&mut self, evt: &QuestEvent) -> Result<QuestEventOutcome, StoryGraphError> {
        match evt {
            QuestEvent::Discover {
                quest_id,
                trigger,
                tick,
            } => self.handle_discover(quest_id, *trigger, *tick),
            QuestEvent::Accept { quest_id, tick } => self.handle_accept(quest_id, *tick),
            QuestEvent::Decline { quest_id, tick } => self.handle_decline(quest_id, *tick),
            QuestEvent::Reoffer { quest_id, tick } => self.handle_reoffer(quest_id, *tick),
            QuestEvent::Track { quest_id } => self.handle_track(quest_id),
            QuestEvent::Untrack => {
                self.tracked_quest_id = None;
                Ok(QuestEventOutcome {
                    tracked_quest_id: None,
                    ..QuestEventOutcome::default()
                })
            }
            QuestEvent::Pin { quest_id } => {
                if !self.compiled.quests.contains_key(quest_id) {
                    return Err(StoryGraphError::UnknownQuest(quest_id.clone()));
                }
                self.pinned_quest_ids.insert(quest_id.clone());
                Ok(QuestEventOutcome {
                    quest_id: Some(quest_id.clone()),
                    tracked_quest_id: self.tracked_quest_id.clone(),
                    ..QuestEventOutcome::default()
                })
            }
            QuestEvent::Unpin { quest_id } => {
                if !self.compiled.quests.contains_key(quest_id) {
                    return Err(StoryGraphError::UnknownQuest(quest_id.clone()));
                }
                self.pinned_quest_ids.remove(quest_id);
                Ok(QuestEventOutcome {
                    quest_id: Some(quest_id.clone()),
                    tracked_quest_id: self.tracked_quest_id.clone(),
                    ..QuestEventOutcome::default()
                })
            }
            QuestEvent::AdvanceStage {
                quest_id,
                next_stage_id,
                tick,
            } => self.handle_advance_stage(quest_id, next_stage_id, *tick),
            QuestEvent::ClaimReward {
                quest_id,
                reward_id,
                tick,
            } => self.handle_claim_reward(quest_id, reward_id, *tick),
            QuestEvent::Tick { tick } => self.handle_tick(*tick),
            QuestEvent::TriggerProcedural { generator_id, tick } => {
                self.handle_trigger_procedural(generator_id, *tick)
            }
        }
    }

    fn handle_discover(
        &mut self,
        quest_id: &str,
        trigger: DiscoveryTriggerId,
        tick: u64,
    ) -> Result<QuestEventOutcome, StoryGraphError> {
        let quest = self
            .compiled
            .quests
            .get(quest_id)
            .ok_or_else(|| StoryGraphError::UnknownQuest(quest_id.to_string()))?
            .clone();

        if quest.discovery.mode != trigger {
            return Err(StoryGraphError::TriggerMismatch {
                quest_id: quest_id.to_string(),
                expected: quest.discovery.mode,
                actual: trigger,
            });
        }

        let current_status = self
            .statuses
            .get(quest_id)
            .copied()
            .unwrap_or(DiscoveryStatus::Hidden);

        if current_status == DiscoveryStatus::Completed {
            if !quest.repeatable || quest.scarce_unique {
                return Err(StoryGraphError::AlreadyClaimed(quest_id.to_string()));
            }
            if quest.cooldown_hours > 0 {
                let cd_ticks = u64::from(quest.cooldown_hours)
                    .saturating_mul(self.compiled.ticks_per_hour);
                let finished = self.completed_at_tick.get(quest_id).copied().unwrap_or(0);
                let ready_at = finished.saturating_add(cd_ticks);
                if tick < ready_at {
                    return Err(StoryGraphError::CooldownActive {
                        quest_id: quest_id.to_string(),
                        tick,
                        ready_at_tick: ready_at,
                    });
                }
            }
        } else if current_status != DiscoveryStatus::Hidden {
            return Err(StoryGraphError::InvalidState {
                quest_id: quest_id.to_string(),
                from: current_status,
                action: "discover".to_string(),
            });
        }

        if !self.is_ready(quest_id, tick) {
            return Err(StoryGraphError::PrerequisiteNotMet {
                quest_id: quest_id.to_string(),
            });
        }

        let next_status = quest.discovery.initial_status;
        self.statuses.insert(quest_id.to_string(), next_status);

        let mut current_stage = None;
        if next_status == DiscoveryStatus::Active {
            self.activate_quest_internals(&quest, tick);
            current_stage = Some(quest.start_stage.clone());
        }

        Ok(QuestEventOutcome {
            quest_id: Some(quest_id.to_string()),
            new_status: Some(next_status),
            current_stage,
            tracked_quest_id: self.tracked_quest_id.clone(),
            ..QuestEventOutcome::default()
        })
    }

    fn handle_accept(
        &mut self,
        quest_id: &str,
        tick: u64,
    ) -> Result<QuestEventOutcome, StoryGraphError> {
        let quest = self
            .compiled
            .quests
            .get(quest_id)
            .ok_or_else(|| StoryGraphError::UnknownQuest(quest_id.to_string()))?
            .clone();

        let status = self
            .statuses
            .get(quest_id)
            .copied()
            .unwrap_or(DiscoveryStatus::Hidden);

        match status {
            DiscoveryStatus::Lead | DiscoveryStatus::Offered => {}
            DiscoveryStatus::Declined => {
                let ready_at = self.declined_until_tick.get(quest_id).copied().unwrap_or(0);
                if tick < ready_at {
                    return Err(StoryGraphError::CooldownActive {
                        quest_id: quest_id.to_string(),
                        tick,
                        ready_at_tick: ready_at,
                    });
                }
            }
            other => {
                return Err(StoryGraphError::InvalidState {
                    quest_id: quest_id.to_string(),
                    from: other,
                    action: "accept".to_string(),
                });
            }
        }

        self.statuses
            .insert(quest_id.to_string(), DiscoveryStatus::Active);
        self.declined_until_tick.remove(quest_id);
        self.activate_quest_internals(&quest, tick);

        Ok(QuestEventOutcome {
            quest_id: Some(quest_id.to_string()),
            new_status: Some(DiscoveryStatus::Active),
            current_stage: Some(quest.start_stage),
            tracked_quest_id: self.tracked_quest_id.clone(),
            ..QuestEventOutcome::default()
        })
    }

    fn handle_decline(
        &mut self,
        quest_id: &str,
        tick: u64,
    ) -> Result<QuestEventOutcome, StoryGraphError> {
        let quest = self
            .compiled
            .quests
            .get(quest_id)
            .ok_or_else(|| StoryGraphError::UnknownQuest(quest_id.to_string()))?
            .clone();

        if !quest.discovery.can_decline {
            return Err(StoryGraphError::CannotDecline {
                quest_id: quest_id.to_string(),
            });
        }

        let status = self
            .statuses
            .get(quest_id)
            .copied()
            .unwrap_or(DiscoveryStatus::Hidden);
        if status != DiscoveryStatus::Offered && status != DiscoveryStatus::Lead {
            return Err(StoryGraphError::InvalidState {
                quest_id: quest_id.to_string(),
                from: status,
                action: "decline".to_string(),
            });
        }

        self.statuses
            .insert(quest_id.to_string(), DiscoveryStatus::Declined);
        let reoffer_ticks = u64::from(quest.discovery.reoffer_hours.unwrap_or(0))
            .saturating_mul(self.compiled.ticks_per_hour);
        self.declined_until_tick
            .insert(quest_id.to_string(), tick.saturating_add(reoffer_ticks));

        Ok(QuestEventOutcome {
            quest_id: Some(quest_id.to_string()),
            new_status: Some(DiscoveryStatus::Declined),
            tracked_quest_id: self.tracked_quest_id.clone(),
            ..QuestEventOutcome::default()
        })
    }

    fn handle_reoffer(
        &mut self,
        quest_id: &str,
        tick: u64,
    ) -> Result<QuestEventOutcome, StoryGraphError> {
        if !self.compiled.quests.contains_key(quest_id) {
            return Err(StoryGraphError::UnknownQuest(quest_id.to_string()));
        }
        let status = self
            .statuses
            .get(quest_id)
            .copied()
            .unwrap_or(DiscoveryStatus::Hidden);
        if status != DiscoveryStatus::Declined {
            return Err(StoryGraphError::InvalidState {
                quest_id: quest_id.to_string(),
                from: status,
                action: "reoffer".to_string(),
            });
        }

        let ready_at = self.declined_until_tick.get(quest_id).copied().unwrap_or(0);
        if tick < ready_at {
            return Err(StoryGraphError::CooldownActive {
                quest_id: quest_id.to_string(),
                tick,
                ready_at_tick: ready_at,
            });
        }

        self.statuses
            .insert(quest_id.to_string(), DiscoveryStatus::Offered);
        self.declined_until_tick.remove(quest_id);

        Ok(QuestEventOutcome {
            quest_id: Some(quest_id.to_string()),
            new_status: Some(DiscoveryStatus::Offered),
            tracked_quest_id: self.tracked_quest_id.clone(),
            ..QuestEventOutcome::default()
        })
    }

    fn handle_track(&mut self, quest_id: &str) -> Result<QuestEventOutcome, StoryGraphError> {
        if !self.compiled.quests.contains_key(quest_id) {
            return Err(StoryGraphError::UnknownQuest(quest_id.to_string()));
        }
        // Pure HUD view state: does not alter quest lifecycle status.
        self.tracked_quest_id = Some(quest_id.to_string());
        Ok(QuestEventOutcome {
            quest_id: Some(quest_id.to_string()),
            new_status: self.statuses.get(quest_id).copied(),
            tracked_quest_id: self.tracked_quest_id.clone(),
            ..QuestEventOutcome::default()
        })
    }

    fn handle_advance_stage(
        &mut self,
        quest_id: &str,
        next_stage_id: &str,
        tick: u64,
    ) -> Result<QuestEventOutcome, StoryGraphError> {
        let quest = self
            .compiled
            .quests
            .get(quest_id)
            .ok_or_else(|| StoryGraphError::UnknownQuest(quest_id.to_string()))?
            .clone();

        let status = self
            .statuses
            .get(quest_id)
            .copied()
            .unwrap_or(DiscoveryStatus::Hidden);
        if status != DiscoveryStatus::Active {
            return Err(StoryGraphError::InvalidState {
                quest_id: quest_id.to_string(),
                from: status,
                action: "advance_stage".to_string(),
            });
        }

        // Same-tick deadline check: tick >= deadline_tick expires immediately and rejects completion.
        if let Some(deadline_tick) = self.deadlines.get(quest_id).copied() {
            if tick >= deadline_tick {
                self.expire_single_quest(&quest);
                return Err(StoryGraphError::DeadlineExpired {
                    quest_id: quest_id.to_string(),
                    tick,
                    deadline_tick,
                });
            }
        }

        let current_stage_id = self
            .current_stages
            .get(quest_id)
            .cloned()
            .unwrap_or_else(|| quest.start_stage.clone());

        let current_stage = quest
            .stages
            .iter()
            .find(|s| s.id == current_stage_id)
            .ok_or_else(|| StoryGraphError::MissingStartStage {
                quest_id: quest_id.to_string(),
                stage_id: current_stage_id.clone(),
            })?;

        if !current_stage.next_stages.iter().any(|s| s == next_stage_id) {
            return Err(StoryGraphError::InvalidStageTransition {
                quest_id: quest_id.to_string(),
                from_stage: current_stage_id,
                to_stage: next_stage_id.to_string(),
            });
        }

        let next_stage = quest
            .stages
            .iter()
            .find(|s| s.id == next_stage_id)
            .ok_or_else(|| StoryGraphError::UnknownStageTarget {
                quest_id: quest_id.to_string(),
                from_stage: current_stage_id,
                to_stage: next_stage_id.to_string(),
            })?
            .clone();

        self.current_stages
            .insert(quest_id.to_string(), next_stage.id.clone());

        let mut outcome = QuestEventOutcome {
            quest_id: Some(quest_id.to_string()),
            new_status: Some(DiscoveryStatus::Active),
            current_stage: Some(next_stage.id.clone()),
            tracked_quest_id: self.tracked_quest_id.clone(),
            ..QuestEventOutcome::default()
        };

        if next_stage.kind == StageKind::Ending {
            if let Some(reward_id) = &next_stage.reward_id {
                let reward_key = format!("{quest_id}::{reward_id}");
                if !self.claimed_rewards.insert(reward_key) {
                    return Err(StoryGraphError::DuplicateRewardClaim {
                        quest_id: quest_id.to_string(),
                        reward_id: reward_id.clone(),
                    });
                }
                outcome.claimed_reward = Some(reward_id.clone());
            }

            self.statuses
                .insert(quest_id.to_string(), DiscoveryStatus::Completed);
            self.completed_endings
                .insert(quest_id.to_string(), next_stage.id.clone());
            self.completed_at_tick.insert(quest_id.to_string(), tick);
            self.deadlines.remove(quest_id);

            if let Some(hook) = &next_stage.spawn_followup_hook {
                self.active_hooks.insert(hook.clone());
                outcome.spawned_hooks.push(hook.clone());
            }
            if let Some(faction_id) = &next_stage.faction_id {
                let entry = self.faction_deltas.entry(faction_id.clone()).or_insert(0);
                *entry = entry.saturating_add(next_stage.faction_delta);
            }
            if let Some(flag) = &next_stage.unlock_flag {
                self.unlock_flags.insert(flag.clone());
            }

            outcome.new_status = Some(DiscoveryStatus::Completed);
            outcome.completed_ending = Some(next_stage.id);
            outcome.unlocked_quests = self.collect_newly_ready_quests(tick);
        }

        Ok(outcome)
    }

    fn handle_claim_reward(
        &mut self,
        quest_id: &str,
        reward_id: &str,
        _tick: u64,
    ) -> Result<QuestEventOutcome, StoryGraphError> {
        let quest = self
            .compiled
            .quests
            .get(quest_id)
            .ok_or_else(|| StoryGraphError::UnknownQuest(quest_id.to_string()))?;

        let status = self
            .statuses
            .get(quest_id)
            .copied()
            .unwrap_or(DiscoveryStatus::Hidden);
        if status != DiscoveryStatus::Completed {
            return Err(StoryGraphError::InvalidState {
                quest_id: quest_id.to_string(),
                from: status,
                action: "claim_reward".to_string(),
            });
        }

        let declared = quest.declared_rewards.iter().any(|r| r == reward_id)
            || quest
                .stages
                .iter()
                .any(|s| s.reward_id.as_deref() == Some(reward_id));
        if !declared {
            return Err(StoryGraphError::UndeclaredReward {
                quest_id: quest_id.to_string(),
                reward_id: reward_id.to_string(),
            });
        }

        let reward_key = format!("{quest_id}::{reward_id}");
        if !self.claimed_rewards.insert(reward_key) {
            return Err(StoryGraphError::DuplicateRewardClaim {
                quest_id: quest_id.to_string(),
                reward_id: reward_id.to_string(),
            });
        }

        Ok(QuestEventOutcome {
            quest_id: Some(quest_id.to_string()),
            new_status: Some(DiscoveryStatus::Completed),
            claimed_reward: Some(reward_id.to_string()),
            tracked_quest_id: self.tracked_quest_id.clone(),
            ..QuestEventOutcome::default()
        })
    }

    fn handle_tick(&mut self, tick: u64) -> Result<QuestEventOutcome, StoryGraphError> {
        let due_ids: Vec<String> = self
            .deadlines
            .iter()
            .filter(|(qid, deadline)| {
                tick >= **deadline
                    && matches!(
                        self.statuses.get(*qid).copied(),
                        Some(DiscoveryStatus::Active | DiscoveryStatus::Offered | DiscoveryStatus::Lead)
                    )
            })
            .map(|(qid, _)| qid.clone())
            .collect();

        let mut outcome = QuestEventOutcome {
            tracked_quest_id: self.tracked_quest_id.clone(),
            ..QuestEventOutcome::default()
        };

        for qid in due_ids {
            if let Some(quest) = self.compiled.quests.get(&qid).cloned() {
                let aftermath = self.expire_single_quest(&quest);
                if let Some(hook) = &aftermath.spawn_followup_hook {
                    outcome.spawned_hooks.push(hook.clone());
                }
                outcome.expired_quests.push(qid);
                outcome.applied_aftermath.push(aftermath);
            }
        }

        if !outcome.expired_quests.is_empty() {
            outcome.unlocked_quests = self.collect_newly_ready_quests(tick);
        }

        Ok(outcome)
    }

    fn handle_trigger_procedural(
        &mut self,
        generator_id: &str,
        tick: u64,
    ) -> Result<QuestEventOutcome, StoryGraphError> {
        let gen_spec = self
            .compiled
            .procedural_generators
            .get(generator_id)
            .ok_or_else(|| StoryGraphError::UnknownGenerator(generator_id.to_string()))?
            .clone();

        if gen_spec.cooldown_hours > 0 {
            if let Some(last) = self.procedural_last_tick.get(generator_id).copied() {
                let ready_at = last.saturating_add(
                    u64::from(gen_spec.cooldown_hours).saturating_mul(self.compiled.ticks_per_hour),
                );
                if tick < ready_at {
                    return Err(StoryGraphError::CooldownActive {
                        quest_id: generator_id.to_string(),
                        tick,
                        ready_at_tick: ready_at,
                    });
                }
            }
        }

        let active = self
            .procedural_active_counts
            .get(generator_id)
            .copied()
            .unwrap_or(0);
        if active >= gen_spec.max_concurrent {
            return Err(StoryGraphError::GeneratorCapacityReached {
                generator_id: generator_id.to_string(),
                limit: gen_spec.max_concurrent,
            });
        }

        self.procedural_active_counts
            .insert(generator_id.to_string(), active.saturating_add(1));
        self.procedural_last_tick
            .insert(generator_id.to_string(), tick);

        Ok(QuestEventOutcome {
            quest_id: Some(generator_id.to_string()),
            new_status: Some(DiscoveryStatus::Active),
            tracked_quest_id: self.tracked_quest_id.clone(),
            ..QuestEventOutcome::default()
        })
    }

    fn activate_quest_internals(&mut self, quest: &QuestSpec, tick: u64) {
        self.current_stages
            .insert(quest.id.clone(), quest.start_stage.clone());
        if let Some(tl) = &quest.time_limit {
            let duration = tl.duration_ticks.unwrap_or_else(|| {
                u64::from(tl.duration_hours.unwrap_or(0))
                    .saturating_mul(self.compiled.ticks_per_hour)
            });
            if duration > 0 {
                self.deadlines
                    .insert(quest.id.clone(), tick.saturating_add(duration));
            }
        }
    }

    fn expire_single_quest(&mut self, quest: &QuestSpec) -> ExpiredAftermath {
        self.statuses
            .insert(quest.id.clone(), DiscoveryStatus::Expired);
        self.deadlines.remove(&quest.id);

        let aftermath = quest
            .time_limit
            .as_ref()
            .map(|tl| tl.expired_aftermath.clone())
            .unwrap_or_default();

        if let Some(hook) = &aftermath.spawn_followup_hook {
            self.active_hooks.insert(hook.clone());
        }
        if let Some(faction_id) = &aftermath.faction_id {
            let entry = self.faction_deltas.entry(faction_id.clone()).or_insert(0);
            *entry = entry.saturating_add(aftermath.faction_delta);
        }
        if aftermath.price_delta_bps != 0 {
            let entry = self
                .price_deltas_bps
                .entry(quest.id.clone())
                .or_insert(0);
            *entry = entry.saturating_add(aftermath.price_delta_bps);
        }
        if let Some(flag) = &aftermath.unlock_flag {
            self.unlock_flags.insert(flag.clone());
        }

        aftermath
    }

    fn collect_newly_ready_quests(&self, tick: u64) -> Vec<String> {
        self.compiled
            .topo_order
            .iter()
            .filter(|qid| {
                self.statuses.get(*qid).copied() == Some(DiscoveryStatus::Hidden)
                    && self.is_ready(qid, tick)
            })
            .cloned()
            .collect()
    }
}
