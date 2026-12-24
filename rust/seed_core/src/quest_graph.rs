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
use crate::campaign_rewards::{IdempotentRewardLedger, RewardPayoutReceipt, RewardPayoutSpec};
use crate::entity::EntityId;
use crate::event_bus::WorldEvent;
use crate::quest::{
    ContentOrigin, DiscoveryPolicy, DiscoveryStatus, DiscoveryTriggerId, GrowthTrack, GuidanceMode,
    LEGACY_GODOT_STARTER_QUEST_IDS, LEGACY_STARTER_CAPITAL_TOUR_ID, LEGACY_STARTER_HYDRO_MILL_ID,
    LEGACY_STARTER_WILDS_HUNT_ID, QuestCategory, QuestError, QuestLayer, QuestLifecycleStatus,
};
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
                let reward_key = if quest.repeatable && !quest.scarce_unique {
                    format!("{quest_id}::tick_{tick}::{reward_id}")
                } else {
                    format!("{quest_id}::{reward_id}")
                };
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

    /// Tick when a quest was last completed, if any.
    pub fn completed_at_tick(&self, quest_id: &str) -> Option<u64> {
        self.completed_at_tick.get(quest_id).copied()
    }

    /// Tick when a declined quest becomes eligible for reoffer, if any.
    pub fn declined_until_tick(&self, quest_id: &str) -> Option<u64> {
        self.declined_until_tick.get(quest_id).copied()
    }

    /// Active deadline tick for a timed quest, if any.
    pub fn deadline_tick(&self, quest_id: &str) -> Option<u64> {
        self.deadlines.get(quest_id).copied()
    }

    /// Read-only map of all recorded completed endings (`quest_id -> ending_id`).
    pub fn completed_endings_map(&self) -> &BTreeMap<String, String> {
        &self.completed_endings
    }

    /// Read-only set of claimed reward keys recorded by the underlying story graph runtime.
    pub fn claimed_rewards_set(&self) -> &BTreeSet<String> {
        &self.claimed_rewards
    }

    /// Inject a follow-up hook and/or unlock flag emitted by a failure or world consequence.
    pub fn record_consequence_hooks(&mut self, hook: Option<&str>, flag: Option<&str>) {
        if let Some(h) = hook {
            if !h.trim().is_empty() {
                self.active_hooks.insert(h.to_string());
            }
        }
        if let Some(f) = flag {
            if !f.trim().is_empty() {
                self.unlock_flags.insert(f.to_string());
            }
        }
    }

    /// Mark an active quest closed after an explicit failure consequence (clearing active deadline).
    pub(crate) fn mark_closed_failed(&mut self, quest_id: &str) {
        self.statuses
            .insert(quest_id.to_string(), DiscoveryStatus::Expired);
        self.deadlines.remove(quest_id);
        if self.tracked_quest_id.as_deref() == Some(quest_id) {
            self.tracked_quest_id = None;
        }
    }
}

// =============================================================================
// M3-06 Unified Full-World Quest Graph, Campaign & Runtime API (Astra §5.1)
// =============================================================================

/// Event-driven stage transition rule binding an organic [`WorldEvent`] to a stage edge.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct StageEventRule {
    pub from_stage: String,
    pub event_kind: String,
    #[serde(default)]
    pub target_match: Option<String>,
    pub to_stage: String,
    #[serde(default)]
    pub route_label: Option<String>,
    #[serde(default)]
    pub is_failure_transition: bool,
}

/// Deterministic consequence applied when a quest fails (by combat loss, wrong action,
/// escort destruction, or explicit failure event), unlocking fallback recovery paths.
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct FailureConsequenceSpec {
    pub reason_code: String,
    #[serde(default)]
    pub faction_id: Option<String>,
    #[serde(default)]
    pub faction_delta: i32,
    #[serde(default)]
    pub spawn_followup_hook: Option<String>,
    #[serde(default)]
    pub unlock_fallback_quest_id: Option<String>,
    #[serde(default)]
    pub unlock_flag: Option<String>,
}

/// Rich full-world metadata layered over [`QuestSpec`] without breaking M1/M2 struct literals.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct QuestCatalogMeta {
    pub quest_id: String,
    pub category: QuestCategory,
    pub region_id: String,
    #[serde(default)]
    pub faction_id: Option<String>,
    #[serde(default)]
    pub companion_id: Option<String>,
    #[serde(default)]
    pub growth_tracks: Vec<GrowthTrack>,
    #[serde(default)]
    pub summary_zh: String,
    #[serde(default)]
    pub discovery_event_kinds: Vec<String>,
    #[serde(default)]
    pub discovery_target_filter: Option<String>,
    #[serde(default)]
    pub stage_event_rules: Vec<StageEventRule>,
    #[serde(default)]
    pub failure_consequence: Option<FailureConsequenceSpec>,
    #[serde(default)]
    pub reward_specs: BTreeMap<String, RewardPayoutSpec>,
    #[serde(default)]
    pub is_world_ending: bool,
    #[serde(default)]
    pub ending_labels_zh: BTreeMap<String, String>,
}

impl QuestCatalogMeta {
    fn fallback_for(spec: &QuestSpec) -> Self {
        let mut reward_specs = BTreeMap::new();
        for reward_id in &spec.declared_rewards {
            reward_specs.insert(
                reward_id.clone(),
                RewardPayoutSpec {
                    reward_id: reward_id.clone(),
                    gold: 25,
                    xp: 50,
                    items: Vec::new(),
                    faction_standing: BTreeMap::new(),
                    unlock_flags: Vec::new(),
                    growth_track: None,
                },
            );
        }
        Self {
            quest_id: spec.id.clone(),
            category: if spec.repeatable {
                QuestCategory::RepeatableContract
            } else if spec.storyline_id.is_some() {
                QuestCategory::MainStoryline
            } else {
                QuestCategory::RegionalSide
            },
            region_id: "capital_morningstar_dawncrest".to_string(),
            faction_id: None,
            companion_id: None,
            growth_tracks: vec![GrowthTrack::Exploration],
            summary_zh: spec.title_zh.clone(),
            discovery_event_kinds: vec![
                "quest_discover".to_string(),
                "npc_talk".to_string(),
                "enter_region".to_string(),
            ],
            discovery_target_filter: None,
            stage_event_rules: Vec::new(),
            failure_consequence: None,
            reward_specs,
            is_world_ending: false,
            ending_labels_zh: BTreeMap::new(),
        }
    }
}

/// Recorded failure aftermath for a failed quest.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct QuestFailureRecord {
    pub quest_id: String,
    pub failed_at_tick: u64,
    pub from_stage: String,
    pub reason_code: String,
    #[serde(default)]
    pub spawned_hook: Option<String>,
    #[serde(default)]
    pub unlocked_fallback_quest_id: Option<String>,
    #[serde(default)]
    pub faction_id: Option<String>,
    #[serde(default)]
    pub faction_delta: i32,
}

/// Deterministic offer returned by [`discover`] when a [`WorldEvent`] surfaces an eligible quest.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct QuestOffer {
    pub quest_id: String,
    pub title_zh: String,
    pub summary_zh: String,
    pub category: QuestCategory,
    pub region_id: String,
    pub actor: EntityId,
    pub trigger: DiscoveryTriggerId,
    pub initial_status: DiscoveryStatus,
    pub guidance_mode: GuidanceMode,
    pub can_decline: bool,
    pub repeatable: bool,
    pub growth_tracks: Vec<GrowthTrack>,
    pub declared_rewards: Vec<String>,
    pub matched_event_kind: String,
    pub offered_at_tick: u64,
}

/// Kind of state transition emitted by [`advance`].
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum QuestDeltaKind {
    Discovered,
    Accepted,
    Declined,
    Reoffered,
    StageAdvanced,
    AlternateRouteTaken,
    Completed,
    Failed,
    Expired,
    FallbackUnlocked,
    RewardPaid,
    RewardAlreadyPaidIdempotent,
    FactionStandingChanged,
    EndingRecorded,
    ProceduralTriggered,
    Tracked,
}

/// Structured state delta returned by [`advance`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct QuestDelta {
    pub kind: QuestDeltaKind,
    pub quest_id: String,
    pub tick: u64,
    #[serde(default)]
    pub actor: Option<EntityId>,
    #[serde(default)]
    pub from_stage: Option<String>,
    #[serde(default)]
    pub to_stage: Option<String>,
    #[serde(default)]
    pub ending_id: Option<String>,
    #[serde(default)]
    pub reward_receipt: Option<RewardPayoutReceipt>,
    #[serde(default)]
    pub faction_id: Option<String>,
    #[serde(default)]
    pub faction_delta: i32,
    #[serde(default)]
    pub hook_id: Option<String>,
    #[serde(default)]
    pub fallback_quest_id: Option<String>,
    #[serde(default)]
    pub route_label: Option<String>,
    #[serde(default)]
    pub detail: String,
}

/// HUD-ready journal entry exposing only player-needed state (Astra §5.1).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct QuestJournalEntry {
    pub quest_id: String,
    pub title_zh: String,
    pub summary_zh: String,
    pub category: QuestCategory,
    pub region_id: String,
    pub lifecycle: QuestLifecycleStatus,
    pub tracked: bool,
    #[serde(default)]
    pub current_stage: Option<String>,
    #[serde(default)]
    pub available_routes: Vec<String>,
    #[serde(default)]
    pub deadline_tick: Option<u64>,
    #[serde(default)]
    pub completed_ending: Option<String>,
    pub completion_count: u32,
    pub growth_tracks: Vec<GrowthTrack>,
}

/// Recorded quest or world ending summary returned by [`QuestState::completed_endings`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CompletedEndingRecord {
    pub quest_id: String,
    pub title_zh: String,
    pub ending_id: String,
    pub ending_label_zh: String,
    pub region_id: String,
    pub category: QuestCategory,
    pub is_world_ending: bool,
    pub completed_at_tick: u64,
}

/// Portable compiled quest bundle loaded by `QuestState::from_compiled_json` and
/// emitted by `scripts/export/export-quests.mjs`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct UnifiedQuestBundle {
    #[serde(default)]
    pub topology: Option<StoryTopology>,
    #[serde(default)]
    pub compiled: Option<CompiledStory>,
    #[serde(default)]
    pub quest_meta: BTreeMap<String, QuestCatalogMeta>,
    #[serde(default)]
    pub known_assets: Vec<String>,
    #[serde(default)]
    pub allow_fallback_assets: bool,
}

/// Verification report emitted by [`QuestState::verify_reachability_and_manifest`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct QuestReachabilityReport {
    pub quest_count: usize,
    pub region_counts: BTreeMap<String, usize>,
    pub starter_quest_ids: Vec<String>,
    pub world_ending_quests: Vec<String>,
    pub fallback_links: Vec<(String, String)>,
    pub content_digest: String,
}

/// Unified authoritative full-world quest runtime state consumed by [`discover`] and [`advance`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct QuestState {
    pub runtime: QuestGraphRuntime,
    #[serde(default)]
    pub quest_meta: BTreeMap<String, QuestCatalogMeta>,
    #[serde(default)]
    pub reward_ledger: IdempotentRewardLedger,
    #[serde(default)]
    pub failed_quests: BTreeMap<String, QuestFailureRecord>,
    #[serde(default)]
    pub unlocked_fallback_quests: BTreeSet<String>,
    #[serde(default)]
    pub completion_counts: BTreeMap<String, u32>,
    #[serde(default)]
    pub actor_active_owners: BTreeMap<String, EntityId>,
    #[serde(default)]
    pub processed_event_keys: BTreeSet<String>,
    #[serde(default)]
    pub current_tick: u64,
}

impl Default for QuestState {
    fn default() -> Self {
        Self::with_full_world_defaults()
    }
}

impl QuestState {
    /// Construct a unified quest state from a validated [`CompiledStory`] and metadata map.
    pub fn from_compiled_story(
        compiled: CompiledStory,
        mut quest_meta: BTreeMap<String, QuestCatalogMeta>,
    ) -> Self {
        for (qid, spec) in &compiled.quests {
            quest_meta
                .entry(qid.clone())
                .or_insert_with(|| QuestCatalogMeta::fallback_for(spec));
        }
        Self {
            runtime: QuestGraphRuntime::new(compiled),
            quest_meta,
            reward_ledger: IdempotentRewardLedger::new(),
            failed_quests: BTreeMap::new(),
            unlocked_fallback_quests: BTreeSet::new(),
            completion_counts: BTreeMap::new(),
            actor_active_owners: BTreeMap::new(),
            processed_event_keys: BTreeSet::new(),
            current_tick: 0,
        }
    }

    /// Load a compiled quest graph from JSON (accepts [`UnifiedQuestBundle`], [`CompiledStory`],
    /// or [`StoryTopology`]).
    pub fn from_compiled_json(json: &str) -> Result<Self, QuestError> {
        let trimmed = json.trim();
        if trimmed.is_empty() || trimmed == "default" {
            return Ok(Self::with_full_world_defaults());
        }

        let value: serde_json::Value = serde_json::from_str(trimmed)
            .map_err(|err| QuestError::InvalidJson(err.to_string()))?;

        // 1. UnifiedQuestBundle (has `compiled`, `topology`, or `quest_meta`)
        if value.get("quest_meta").is_some()
            || value.get("compiled").is_some()
            || value.get("topology").is_some()
        {
            let bundle: UnifiedQuestBundle = serde_json::from_value(value)
                .map_err(|err| QuestError::InvalidJson(err.to_string()))?;
            let compiled = if let Some(c) = bundle.compiled {
                c
            } else if let Some(topo) = bundle.topology {
                let registry = StoryAssetRegistry {
                    known_asset_ids: bundle.known_assets.into_iter().collect(),
                    allow_fallback: bundle.allow_fallback_assets,
                };
                compile_story(&topo, &registry)
                    .map_err(|err| QuestError::GraphError(err.to_string()))?
            } else {
                return Err(QuestError::InvalidJson(
                    "UnifiedQuestBundle requires either 'compiled' or 'topology'".to_string(),
                ));
            };
            let state = Self::from_compiled_story(compiled, bundle.quest_meta);
            state.verify_reachability_and_manifest()?;
            return Ok(state);
        }

        // 2. CompiledStory directly (has `topo_order` and `content_digest`)
        if value.get("topo_order").is_some() && value.get("content_digest").is_some() {
            let compiled: CompiledStory = serde_json::from_value(value)
                .map_err(|err| QuestError::InvalidJson(err.to_string()))?;
            return Ok(Self::from_compiled_story(compiled, BTreeMap::new()));
        }

        // 3. Raw StoryTopology (has `quests` array)
        if value.get("quests").is_some() {
            let topo: StoryTopology = serde_json::from_value(value)
                .map_err(|err| QuestError::InvalidJson(err.to_string()))?;
            let mut assets = BTreeSet::new();
            for q in &topo.quests {
                for req in &q.custom_asset_requests {
                    assets.insert(req.asset_id.clone());
                    assets.insert(req.fallback_asset_id.clone());
                }
            }
            let registry = StoryAssetRegistry {
                known_asset_ids: assets,
                allow_fallback: true,
            };
            let compiled = compile_story(&topo, &registry)
                .map_err(|err| QuestError::GraphError(err.to_string()))?;
            return Ok(Self::from_compiled_story(compiled, BTreeMap::new()));
        }

        Err(QuestError::InvalidJson(
            "expected UnifiedQuestBundle, CompiledStory, or StoryTopology JSON".to_string(),
        ))
    }

    /// Build the authoritative full-world default quest graph containing:
    /// - The 3 migrated legacy Godot main-entry starter quests (`q_hydro_mill`, `q_capital_tour`, `q_wilds_hunt`)
    /// - Main storyline with alternate route + failure consequence + fallback recovery + 3 world endings
    /// - Regional side quests, faction arc, companion arc, repeatable regional contract, and ecological event
    pub fn with_full_world_defaults() -> Self {
        build_full_world_quest_state()
    }

    /// Serialize full quest runtime state deterministically for save games.
    pub fn capture_state_json(&self) -> Result<String, QuestError> {
        let value = serde_json::to_value(self)
            .map_err(|err| QuestError::InvalidJson(err.to_string()))?;
        Ok(canonical_json(&value))
    }

    /// Restore full quest runtime state from a JSON snapshot without losing claimed
    /// reward keys or faction standing mutations.
    pub fn restore_state_json(json: &str) -> Result<Self, QuestError> {
        serde_json::from_str(json).map_err(|err| QuestError::InvalidJson(err.to_string()))
    }

    /// Unified lifecycle status of `quest_id` (distinguishing `Failed` from `Expired`).
    pub fn lifecycle_status(&self, quest_id: &str) -> Option<QuestLifecycleStatus> {
        if !self.runtime.compiled().quests.contains_key(quest_id) {
            return None;
        }
        if self.failed_quests.contains_key(quest_id) {
            return Some(QuestLifecycleStatus::Failed);
        }
        Some(match self.runtime.status(quest_id)? {
            DiscoveryStatus::Hidden => QuestLifecycleStatus::Hidden,
            DiscoveryStatus::Lead => QuestLifecycleStatus::Lead,
            DiscoveryStatus::Offered => QuestLifecycleStatus::Offered,
            DiscoveryStatus::Active => QuestLifecycleStatus::Active,
            DiscoveryStatus::Declined => QuestLifecycleStatus::Declined,
            DiscoveryStatus::Completed => QuestLifecycleStatus::Completed,
            DiscoveryStatus::Expired => QuestLifecycleStatus::Expired,
        })
    }

    /// Check whether `quest_id` is ready for discovery/acceptance at `now_tick`.
    pub fn is_quest_ready(&self, quest_id: &str, now_tick: u64) -> bool {
        if self.unlocked_fallback_quests.contains(quest_id) {
            let Some(spec) = self.runtime.compiled().quests.get(quest_id) else {
                return false;
            };
            if let Some(hook) = &spec.after_hook {
                if !self.runtime.active_hooks().contains(hook) {
                    return false;
                }
            }
            return true;
        }
        self.runtime.is_ready(quest_id, now_tick)
    }

    /// Return the metadata record for `quest_id`, if registered.
    pub fn meta(&self, quest_id: &str) -> Option<&QuestCatalogMeta> {
        self.quest_meta.get(quest_id)
    }

    /// Build the HUD-ready active journal (only player-relevant offered/lead/active quests,
    /// ordered deterministically with tracked quest first, then topological order).
    pub fn active_journal(&self) -> Vec<QuestJournalEntry> {
        let tracked = self.runtime.tracked_quest();
        let mut entries = Vec::new();

        for qid in &self.runtime.compiled().topo_order {
            let Some(spec) = self.runtime.compiled().quests.get(qid) else {
                continue;
            };
            let lifecycle = self
                .lifecycle_status(qid)
                .unwrap_or(QuestLifecycleStatus::Hidden);
            if !matches!(
                lifecycle,
                QuestLifecycleStatus::Active
                    | QuestLifecycleStatus::Offered
                    | QuestLifecycleStatus::Lead
            ) {
                continue;
            }
            let meta = self.quest_meta.get(qid);
            let current_stage = self.runtime.current_stage(qid).map(ToString::to_string);
            let available_routes = match (&current_stage, meta) {
                (Some(stage_id), Some(m)) => m
                    .stage_event_rules
                    .iter()
                    .filter(|r| r.from_stage == *stage_id && !r.is_failure_transition)
                    .map(|r| {
                        r.route_label
                            .clone()
                            .unwrap_or_else(|| r.event_kind.clone())
                    })
                    .collect(),
                _ => Vec::new(),
            };

            entries.push(QuestJournalEntry {
                quest_id: qid.clone(),
                title_zh: spec.title_zh.clone(),
                summary_zh: meta
                    .map(|m| m.summary_zh.clone())
                    .unwrap_or_else(|| spec.title_zh.clone()),
                category: meta
                    .map(|m| m.category)
                    .unwrap_or(QuestCategory::RegionalSide),
                region_id: meta
                    .map(|m| m.region_id.clone())
                    .unwrap_or_else(|| "capital_morningstar_dawncrest".to_string()),
                lifecycle,
                tracked: tracked == Some(qid.as_str()),
                current_stage,
                available_routes,
                deadline_tick: self.runtime.deadline_tick(qid),
                completed_ending: self.runtime.completed_ending(qid).map(ToString::to_string),
                completion_count: self.completion_counts.get(qid).copied().unwrap_or(0),
                growth_tracks: meta
                    .map(|m| m.growth_tracks.clone())
                    .unwrap_or_default(),
            });
        }

        // Deterministic sort: tracked quest first, preserving topological order among the rest.
        entries.sort_by_key(|e| (!e.tracked,));
        entries
    }

    /// Return all completed endings recorded across the full world, in deterministic order.
    pub fn completed_endings(&self) -> Vec<CompletedEndingRecord> {
        let mut records = Vec::new();
        for (qid, ending_id) in self.runtime.completed_endings_map() {
            let Some(spec) = self.runtime.compiled().quests.get(qid) else {
                continue;
            };
            let meta = self.quest_meta.get(qid);
            let ending_label_zh = meta
                .and_then(|m| m.ending_labels_zh.get(ending_id).cloned())
                .unwrap_or_else(|| ending_id.clone());
            records.push(CompletedEndingRecord {
                quest_id: qid.clone(),
                title_zh: spec.title_zh.clone(),
                ending_id: ending_id.clone(),
                ending_label_zh,
                region_id: meta
                    .map(|m| m.region_id.clone())
                    .unwrap_or_else(|| "capital_morningstar_dawncrest".to_string()),
                category: meta
                    .map(|m| m.category)
                    .unwrap_or(QuestCategory::RegionalSide),
                is_world_ending: meta.map(|m| m.is_world_ending).unwrap_or(false),
                completed_at_tick: self.runtime.completed_at_tick(qid).unwrap_or(0),
            });
        }
        records
    }

    /// Audit regional ownership, fallback links, stage event rules, and reward manifest integrity.
    pub fn verify_reachability_and_manifest(&self) -> Result<QuestReachabilityReport, QuestError> {
        let compiled = self.runtime.compiled();
        let mut region_counts: BTreeMap<String, usize> = BTreeMap::new();
        let mut world_ending_quests = Vec::new();
        let mut fallback_links = Vec::new();
        let mut starter_quest_ids = Vec::new();

        for qid in &compiled.topo_order {
            let Some(spec) = compiled.quests.get(qid) else {
                return Err(QuestError::QuestNotFound(qid.clone()));
            };
            let Some(meta) = self.quest_meta.get(qid) else {
                return Err(QuestError::GraphError(format!(
                    "quest '{qid}' missing QuestCatalogMeta"
                )));
            };
            if meta.region_id.trim().is_empty() {
                return Err(QuestError::GraphError(format!(
                    "quest '{qid}' missing regional ownership (region_id)"
                )));
            }
            *region_counts.entry(meta.region_id.clone()).or_insert(0) += 1;

            if LEGACY_GODOT_STARTER_QUEST_IDS.contains(&qid.as_str()) {
                starter_quest_ids.push(qid.clone());
            }
            if meta.is_world_ending {
                world_ending_quests.push(qid.clone());
            }

            let stage_ids: BTreeSet<&str> = spec.stages.iter().map(|s| s.id.as_str()).collect();
            for rule in &meta.stage_event_rules {
                if !stage_ids.contains(rule.from_stage.as_str()) {
                    return Err(QuestError::GraphError(format!(
                        "quest '{qid}' stage rule references unknown from_stage '{}'",
                        rule.from_stage
                    )));
                }
                if !rule.is_failure_transition && !stage_ids.contains(rule.to_stage.as_str()) {
                    return Err(QuestError::GraphError(format!(
                        "quest '{qid}' stage rule references unknown to_stage '{}'",
                        rule.to_stage
                    )));
                }
            }

            if let Some(fc) = &meta.failure_consequence {
                if let Some(fb_id) = &fc.unlock_fallback_quest_id {
                    if !compiled.quests.contains_key(fb_id) {
                        return Err(QuestError::GraphError(format!(
                            "quest '{qid}' failure fallback references unknown quest '{fb_id}'"
                        )));
                    }
                    fallback_links.push((qid.clone(), fb_id.clone()));
                }
            }

            for stage in &spec.stages {
                if stage.kind == StageKind::Ending {
                    if let Some(reward_id) = &stage.reward_id {
                        if !spec.declared_rewards.iter().any(|r| r == reward_id) {
                            return Err(QuestError::GraphError(format!(
                                "quest '{qid}' ending '{}' references undeclared reward '{reward_id}'",
                                stage.id
                            )));
                        }
                    }
                }
            }
        }

        starter_quest_ids.sort();
        world_ending_quests.sort();
        fallback_links.sort();

        Ok(QuestReachabilityReport {
            quest_count: compiled.quests.len(),
            region_counts,
            starter_quest_ids,
            world_ending_quests,
            fallback_links,
            content_digest: compiled.content_digest.clone(),
        })
    }
}

/// Authoritative M3-06 quest discovery query (Astra §5.1).
///
/// Pure and deterministic: inspects `event` against the full-world compiled quest graph
/// in topological order and returns every eligible [`QuestOffer`] for `actor`.
pub fn discover(actor: EntityId, event: &WorldEvent, state: &QuestState) -> Vec<QuestOffer> {
    let payload: serde_json::Value = serde_json::from_str(&event.payload_json)
        .unwrap_or(serde_json::Value::Null);
    let explicit_quest_id = payload.get("quest_id").and_then(|v| v.as_str());
    let payload_region = payload
        .get("region_id")
        .and_then(|v| v.as_str())
        .or_else(|| payload.get("region").and_then(|v| v.as_str()));
    let payload_target = payload
        .get("target")
        .and_then(|v| v.as_str())
        .or_else(|| payload.get("npc_id").and_then(|v| v.as_str()))
        .or_else(|| {
            if !event.entity_key.is_empty() {
                Some(event.entity_key.as_str())
            } else {
                None
            }
        });
    let payload_trigger = payload
        .get("trigger")
        .and_then(|v| v.as_str())
        .and_then(DiscoveryTriggerId::from_id);

    let compiled = state.runtime.compiled();
    let mut offers = Vec::new();

    for qid in &compiled.topo_order {
        if let Some(wanted) = explicit_quest_id {
            if wanted != qid.as_str() {
                continue;
            }
        }
        let Some(spec) = compiled.quests.get(qid) else {
            continue;
        };
        let Some(meta) = state.quest_meta.get(qid) else {
            continue;
        };

        // Eligibility by current lifecycle status
        let lifecycle = state
            .lifecycle_status(qid)
            .unwrap_or(QuestLifecycleStatus::Hidden);
        match lifecycle {
            QuestLifecycleStatus::Hidden => {
                if !state.is_quest_ready(qid, event.tick) {
                    continue;
                }
            }
            QuestLifecycleStatus::Declined => {
                let ready_at = state.runtime.declined_until_tick(qid).unwrap_or(0);
                if event.tick < ready_at {
                    continue;
                }
            }
            QuestLifecycleStatus::Completed => {
                if !spec.repeatable || spec.scarce_unique {
                    continue;
                }
                let cd_ticks =
                    u64::from(spec.cooldown_hours).saturating_mul(compiled.ticks_per_hour);
                let finished = state.runtime.completed_at_tick(qid).unwrap_or(0);
                if event.tick < finished.saturating_add(cd_ticks) {
                    continue;
                }
                if !state.is_quest_ready(qid, event.tick) {
                    continue;
                }
            }
            QuestLifecycleStatus::Lead
            | QuestLifecycleStatus::Offered
            | QuestLifecycleStatus::Active
            | QuestLifecycleStatus::Failed
            | QuestLifecycleStatus::Expired => continue,
        }

        // Event matching
        let event_matches = if event.kind == "quest_discover" {
            let trigger_ok = payload_trigger
                .map(|t| t == spec.discovery.mode)
                .unwrap_or(true);
            let region_ok = payload_region
                .map(|r| r == meta.region_id)
                .unwrap_or(true);
            trigger_ok && region_ok
        } else {
            let kind_ok = meta
                .discovery_event_kinds
                .iter()
                .any(|k| k == &event.kind);
            if !kind_ok {
                continue;
            }
            let trigger_ok = payload_trigger
                .map(|t| t == spec.discovery.mode)
                .unwrap_or(true);
            let region_ok = payload_region
                .map(|r| r == meta.region_id)
                .unwrap_or(true);
            let target_ok = match &meta.discovery_target_filter {
                Some(filter) => payload_target == Some(filter.as_str()),
                None => true,
            };
            trigger_ok && region_ok && target_ok
        };

        if !event_matches {
            continue;
        }

        offers.push(QuestOffer {
            quest_id: qid.clone(),
            title_zh: spec.title_zh.clone(),
            summary_zh: meta.summary_zh.clone(),
            category: meta.category,
            region_id: meta.region_id.clone(),
            actor,
            trigger: spec.discovery.mode,
            initial_status: spec.discovery.initial_status,
            guidance_mode: spec.discovery.guidance_mode,
            can_decline: spec.discovery.can_decline,
            repeatable: spec.repeatable,
            growth_tracks: meta.growth_tracks.clone(),
            declared_rewards: spec.declared_rewards.clone(),
            matched_event_kind: event.kind.clone(),
            offered_at_tick: event.tick,
        });
    }

    offers
}

/// Authoritative M3-06 quest progression step (Astra §5.1).
///
/// Consumes any [`WorldEvent`] (explicit quest control or organic gameplay event),
/// mutates `state` deterministically, enforces strict idempotent reward payout and
/// faction standing updates across replays and save/restore, and returns every emitted
/// [`QuestDelta`].
pub fn advance(state: &mut QuestState, event: &WorldEvent) -> Result<Vec<QuestDelta>, QuestError> {
    if event.seq > 0 {
        let dedup_key = format!(
            "evt:{}:{}:{}:{}",
            event.seq, event.tick, event.kind, event.entity_key
        );
        if state.processed_event_keys.contains(&dedup_key) {
            return Ok(Vec::new());
        }
        state.processed_event_keys.insert(dedup_key);
    }

    state.current_tick = state.current_tick.max(event.tick);
    let actor = event.actor_id.unwrap_or(EntityId(0));
    let payload: serde_json::Value = serde_json::from_str(&event.payload_json)
        .unwrap_or(serde_json::Value::Null);
    let mut deltas = Vec::new();

    // Always process due deadlines first so expired quests trigger aftermath deterministically.
    step_deadlines_into_deltas(state, event.tick, &mut deltas)?;

    match event.kind.as_str() {
        "world_tick" | "tick" => {
            return Ok(deltas);
        }
        "quest_discover" => {
            let offers = discover(actor, event, state);
            for offer in offers {
                discover_offer_into_state(state, &offer, event.tick, &mut deltas)?;
            }
            return Ok(deltas);
        }
        "quest_accept" => {
            let quest_id = extract_required_str(&payload, "quest_id", &event.entity_key)?;
            accept_quest_into_state(state, actor, &quest_id, event.tick, &mut deltas)?;
            return Ok(deltas);
        }
        "quest_decline" => {
            let quest_id = extract_required_str(&payload, "quest_id", &event.entity_key)?;
            state
                .runtime
                .on_event(&QuestEvent::Decline {
                    quest_id: quest_id.clone(),
                    tick: event.tick,
                })
                .map_err(map_story_error)?;
            deltas.push(QuestDelta {
                kind: QuestDeltaKind::Declined,
                quest_id,
                tick: event.tick,
                actor: Some(actor),
                from_stage: None,
                to_stage: None,
                ending_id: None,
                reward_receipt: None,
                faction_id: None,
                faction_delta: 0,
                hook_id: None,
                fallback_quest_id: None,
                route_label: None,
                detail: "quest_declined".to_string(),
            });
            return Ok(deltas);
        }
        "quest_reoffer" => {
            let quest_id = extract_required_str(&payload, "quest_id", &event.entity_key)?;
            state
                .runtime
                .on_event(&QuestEvent::Reoffer {
                    quest_id: quest_id.clone(),
                    tick: event.tick,
                })
                .map_err(map_story_error)?;
            deltas.push(QuestDelta {
                kind: QuestDeltaKind::Reoffered,
                quest_id,
                tick: event.tick,
                actor: Some(actor),
                from_stage: None,
                to_stage: None,
                ending_id: None,
                reward_receipt: None,
                faction_id: None,
                faction_delta: 0,
                hook_id: None,
                fallback_quest_id: None,
                route_label: None,
                detail: "quest_reoffered".to_string(),
            });
            return Ok(deltas);
        }
        "quest_track" => {
            let quest_id = extract_required_str(&payload, "quest_id", &event.entity_key)?;
            state
                .runtime
                .on_event(&QuestEvent::Track {
                    quest_id: quest_id.clone(),
                })
                .map_err(map_story_error)?;
            deltas.push(QuestDelta {
                kind: QuestDeltaKind::Tracked,
                quest_id,
                tick: event.tick,
                actor: Some(actor),
                from_stage: None,
                to_stage: None,
                ending_id: None,
                reward_receipt: None,
                faction_id: None,
                faction_delta: 0,
                hook_id: None,
                fallback_quest_id: None,
                route_label: None,
                detail: "quest_tracked".to_string(),
            });
            return Ok(deltas);
        }
        "quest_advance_stage" | "quest_complete_ending" => {
            let quest_id = extract_required_str(&payload, "quest_id", &event.entity_key)?;
            let next_stage = payload
                .get("next_stage_id")
                .or_else(|| payload.get("ending_id"))
                .and_then(|v| v.as_str())
                .ok_or_else(|| {
                    QuestError::InvalidEventPayload(
                        "quest_advance_stage requires 'next_stage_id' or 'ending_id'".to_string(),
                    )
                })?
                .to_string();
            let route_label = payload
                .get("route_label")
                .and_then(|v| v.as_str())
                .map(ToString::to_string);
            advance_quest_stage_idempotent(
                state,
                actor,
                &quest_id,
                &next_stage,
                route_label,
                event.tick,
                &mut deltas,
            )?;
            return Ok(deltas);
        }
        "quest_fail" => {
            let quest_id = extract_required_str(&payload, "quest_id", &event.entity_key)?;
            let reason = payload
                .get("reason")
                .and_then(|v| v.as_str())
                .unwrap_or("explicit_failure")
                .to_string();
            fail_quest_with_consequence(state, actor, &quest_id, &reason, event.tick, &mut deltas)?;
            return Ok(deltas);
        }
        "quest_trigger_procedural" => {
            let generator_id = extract_required_str(&payload, "generator_id", &event.entity_key)?;
            state
                .runtime
                .on_event(&QuestEvent::TriggerProcedural {
                    generator_id: generator_id.clone(),
                    tick: event.tick,
                })
                .map_err(map_story_error)?;
            deltas.push(QuestDelta {
                kind: QuestDeltaKind::ProceduralTriggered,
                quest_id: generator_id,
                tick: event.tick,
                actor: Some(actor),
                from_stage: None,
                to_stage: None,
                ending_id: None,
                reward_receipt: None,
                faction_id: None,
                faction_delta: 0,
                hook_id: None,
                fallback_quest_id: None,
                route_label: None,
                detail: "procedural_contract_triggered".to_string(),
            });
            return Ok(deltas);
        }
        _ => {}
    }

    // Organic world event flow:
    // 1. Auto-discover any matching offers whose initial status is Active (e.g. ambush, eco event, starter auto-hook).
    let offers = discover(actor, event, state);
    for offer in offers {
        if offer.initial_status == DiscoveryStatus::Active {
            discover_offer_into_state(state, &offer, event.tick, &mut deltas)?;
        }
    }

    // 2. Advance every active quest whose stage_event_rules match this event.
    let target = payload
        .get("target")
        .and_then(|v| v.as_str())
        .or_else(|| payload.get("npc_id").and_then(|v| v.as_str()))
        .or_else(|| payload.get("ending_id").and_then(|v| v.as_str()))
        .or_else(|| {
            if !event.entity_key.is_empty() {
                Some(event.entity_key.as_str())
            } else {
                None
            }
        });
    let explicit_quest_filter = payload.get("quest_id").and_then(|v| v.as_str());

    let candidate_ids: Vec<String> = state.runtime.compiled().topo_order.clone();
    for qid in candidate_ids {
        if let Some(wanted) = explicit_quest_filter {
            if wanted != qid.as_str() {
                continue;
            }
        }
        if state.lifecycle_status(&qid) != Some(QuestLifecycleStatus::Active) {
            continue;
        }
        let Some(current_stage) = state.runtime.current_stage(&qid).map(ToString::to_string) else {
            continue;
        };
        let matched_rule = state.quest_meta.get(&qid).and_then(|meta| {
            meta.stage_event_rules
                .iter()
                .find(|r| {
                    r.from_stage == current_stage
                        && r.event_kind == event.kind
                        && match &r.target_match {
                            Some(expected) => target == Some(expected.as_str()),
                            None => true,
                        }
                })
                .cloned()
        });

        let Some(rule) = matched_rule else {
            continue;
        };

        if rule.is_failure_transition {
            let reason = rule
                .route_label
                .unwrap_or_else(|| format!("event_{}", event.kind));
            fail_quest_with_consequence(state, actor, &qid, &reason, event.tick, &mut deltas)?;
        } else {
            advance_quest_stage_idempotent(
                state,
                actor,
                &qid,
                &rule.to_stage,
                rule.route_label,
                event.tick,
                &mut deltas,
            )?;
        }
    }

    Ok(deltas)
}

fn extract_required_str(
    payload: &serde_json::Value,
    field: &str,
    fallback_entity_key: &str,
) -> Result<String, QuestError> {
    if let Some(s) = payload.get(field).and_then(|v| v.as_str()) {
        if !s.trim().is_empty() {
            return Ok(s.to_string());
        }
    }
    if !fallback_entity_key.trim().is_empty() {
        return Ok(fallback_entity_key.to_string());
    }
    Err(QuestError::InvalidEventPayload(format!(
        "missing required string field '{field}'"
    )))
}

fn map_story_error(err: StoryGraphError) -> QuestError {
    match err {
        StoryGraphError::UnknownQuest(id) => QuestError::QuestNotFound(id),
        StoryGraphError::PrerequisiteNotMet { quest_id } => QuestError::PrerequisiteNotMet {
            quest_id,
            prerequisite_id: "upstream_prerequisite".to_string(),
        },
        StoryGraphError::AlreadyClaimed(id) => QuestError::AlreadyClaimed(id),
        StoryGraphError::CooldownActive {
            quest_id,
            ready_at_tick,
            ..
        } => QuestError::CooldownActive {
            quest_id,
            ready_at_tick,
        },
        other => QuestError::GraphError(other.to_string()),
    }
}

fn step_deadlines_into_deltas(
    state: &mut QuestState,
    tick: u64,
    deltas: &mut Vec<QuestDelta>,
) -> Result<(), QuestError> {
    let outcome = state
        .runtime
        .on_event(&QuestEvent::Tick { tick })
        .map_err(map_story_error)?;
    for (idx, qid) in outcome.expired_quests.iter().enumerate() {
        let aftermath = outcome
            .applied_aftermath
            .get(idx)
            .cloned()
            .unwrap_or_default();
        if let Some(faction_id) = &aftermath.faction_id {
            let mut_key = format!("expiry::{qid}::faction::{faction_id}");
            if state
                .reward_ledger
                .apply_faction_delta_once(mut_key, faction_id, aftermath.faction_delta)
            {
                deltas.push(QuestDelta {
                    kind: QuestDeltaKind::FactionStandingChanged,
                    quest_id: qid.clone(),
                    tick,
                    actor: None,
                    from_stage: None,
                    to_stage: None,
                    ending_id: None,
                    reward_receipt: None,
                    faction_id: Some(faction_id.clone()),
                    faction_delta: aftermath.faction_delta,
                    hook_id: aftermath.spawn_followup_hook.clone(),
                    fallback_quest_id: None,
                    route_label: Some("expiry_aftermath".to_string()),
                    detail: "expired_faction_consequence".to_string(),
                });
            }
        }
        deltas.push(QuestDelta {
            kind: QuestDeltaKind::Expired,
            quest_id: qid.clone(),
            tick,
            actor: None,
            from_stage: None,
            to_stage: None,
            ending_id: Some("expired".to_string()),
            reward_receipt: None,
            faction_id: aftermath.faction_id.clone(),
            faction_delta: aftermath.faction_delta,
            hook_id: aftermath.spawn_followup_hook.clone(),
            fallback_quest_id: None,
            route_label: Some("timeout".to_string()),
            detail: "deadline_expired".to_string(),
        });
    }
    for unlocked_id in outcome.unlocked_quests {
        deltas.push(QuestDelta {
            kind: QuestDeltaKind::FallbackUnlocked,
            quest_id: unlocked_id.clone(),
            tick,
            actor: None,
            from_stage: None,
            to_stage: None,
            ending_id: None,
            reward_receipt: None,
            faction_id: None,
            faction_delta: 0,
            hook_id: None,
            fallback_quest_id: Some(unlocked_id),
            route_label: Some("aftermath_unlock".to_string()),
            detail: "unlocked_by_expiry_aftermath".to_string(),
        });
    }
    Ok(())
}

fn discover_offer_into_state(
    state: &mut QuestState,
    offer: &QuestOffer,
    tick: u64,
    deltas: &mut Vec<QuestDelta>,
) -> Result<(), QuestError> {
    let status = state.lifecycle_status(&offer.quest_id);
    if status == Some(QuestLifecycleStatus::Declined) {
        state
            .runtime
            .on_event(&QuestEvent::Reoffer {
                quest_id: offer.quest_id.clone(),
                tick,
            })
            .map_err(map_story_error)?;
        deltas.push(QuestDelta {
            kind: QuestDeltaKind::Reoffered,
            quest_id: offer.quest_id.clone(),
            tick,
            actor: Some(offer.actor),
            from_stage: None,
            to_stage: None,
            ending_id: None,
            reward_receipt: None,
            faction_id: None,
            faction_delta: 0,
            hook_id: None,
            fallback_quest_id: None,
            route_label: None,
            detail: "reoffered_after_cooldown".to_string(),
        });
        return Ok(());
    }

    let out = state
        .runtime
        .on_event(&QuestEvent::Discover {
            quest_id: offer.quest_id.clone(),
            trigger: offer.trigger,
            tick,
        })
        .map_err(map_story_error)?;
    if out.new_status == Some(DiscoveryStatus::Active) {
        state
            .actor_active_owners
            .insert(offer.quest_id.clone(), offer.actor);
    }
    deltas.push(QuestDelta {
        kind: QuestDeltaKind::Discovered,
        quest_id: offer.quest_id.clone(),
        tick,
        actor: Some(offer.actor),
        from_stage: None,
        to_stage: out.current_stage,
        ending_id: None,
        reward_receipt: None,
        faction_id: None,
        faction_delta: 0,
        hook_id: None,
        fallback_quest_id: None,
        route_label: None,
        detail: format!("discovered_via_{}", offer.trigger.as_id()),
    });
    Ok(())
}

fn accept_quest_into_state(
    state: &mut QuestState,
    actor: EntityId,
    quest_id: &str,
    tick: u64,
    deltas: &mut Vec<QuestDelta>,
) -> Result<(), QuestError> {
    let spec = state
        .runtime
        .compiled()
        .quests
        .get(quest_id)
        .ok_or_else(|| QuestError::QuestNotFound(quest_id.to_string()))?
        .clone();

    let current = state
        .lifecycle_status(quest_id)
        .ok_or_else(|| QuestError::QuestNotFound(quest_id.to_string()))?;

    match current {
        QuestLifecycleStatus::Active => {
            // Idempotent accept on already-active quest.
            return Ok(());
        }
        QuestLifecycleStatus::Completed if !spec.repeatable || spec.scarce_unique => {
            // Idempotent no-op when replaying an accept on an already completed non-repeatable quest.
            return Ok(());
        }
        QuestLifecycleStatus::Hidden | QuestLifecycleStatus::Completed => {
            if !state.is_quest_ready(quest_id, tick) {
                return Err(QuestError::PrerequisiteNotMet {
                    quest_id: quest_id.to_string(),
                    prerequisite_id: "upstream_prerequisite".to_string(),
                });
            }
            let out = state
                .runtime
                .on_event(&QuestEvent::Discover {
                    quest_id: quest_id.to_string(),
                    trigger: spec.discovery.mode,
                    tick,
                })
                .map_err(map_story_error)?;
            deltas.push(QuestDelta {
                kind: QuestDeltaKind::Discovered,
                quest_id: quest_id.to_string(),
                tick,
                actor: Some(actor),
                from_stage: None,
                to_stage: out.current_stage.clone(),
                ending_id: None,
                reward_receipt: None,
                faction_id: None,
                faction_delta: 0,
                hook_id: None,
                fallback_quest_id: None,
                route_label: None,
                detail: format!("discovered_via_{}", spec.discovery.mode.as_id()),
            });
            if out.new_status == Some(DiscoveryStatus::Active) {
                state.actor_active_owners.insert(quest_id.to_string(), actor);
                deltas.push(QuestDelta {
                    kind: QuestDeltaKind::Accepted,
                    quest_id: quest_id.to_string(),
                    tick,
                    actor: Some(actor),
                    from_stage: None,
                    to_stage: out.current_stage,
                    ending_id: None,
                    reward_receipt: None,
                    faction_id: None,
                    faction_delta: 0,
                    hook_id: None,
                    fallback_quest_id: None,
                    route_label: None,
                    detail: "accepted_immediately".to_string(),
                });
                return Ok(());
            }
        }
        QuestLifecycleStatus::Lead
        | QuestLifecycleStatus::Offered
        | QuestLifecycleStatus::Declined => {}
        QuestLifecycleStatus::Failed | QuestLifecycleStatus::Expired => {
            return Err(QuestError::GraphError(format!(
                "quest '{quest_id}' is closed ({current:?}) and cannot be accepted directly"
            )));
        }
    }

    let out = state
        .runtime
        .on_event(&QuestEvent::Accept {
            quest_id: quest_id.to_string(),
            tick,
        })
        .map_err(map_story_error)?;
    state.actor_active_owners.insert(quest_id.to_string(), actor);
    deltas.push(QuestDelta {
        kind: QuestDeltaKind::Accepted,
        quest_id: quest_id.to_string(),
        tick,
        actor: Some(actor),
        from_stage: None,
        to_stage: out.current_stage,
        ending_id: None,
        reward_receipt: None,
        faction_id: None,
        faction_delta: 0,
        hook_id: None,
        fallback_quest_id: None,
        route_label: None,
        detail: "quest_accepted".to_string(),
    });
    Ok(())
}

fn advance_quest_stage_idempotent(
    state: &mut QuestState,
    actor: EntityId,
    quest_id: &str,
    next_stage_id: &str,
    route_label: Option<String>,
    tick: u64,
    deltas: &mut Vec<QuestDelta>,
) -> Result<(), QuestError> {
    let spec = state
        .runtime
        .compiled()
        .quests
        .get(quest_id)
        .ok_or_else(|| QuestError::QuestNotFound(quest_id.to_string()))?
        .clone();

    let lifecycle = state
        .lifecycle_status(quest_id)
        .ok_or_else(|| QuestError::QuestNotFound(quest_id.to_string()))?;

    // Strict replay idempotency: replaying a completion event for an already completed
    // non-repeatable quest NEVER pays duplicate rewards or errors out.
    if lifecycle == QuestLifecycleStatus::Completed && !spec.repeatable {
        if let Some(existing_ending) = state.runtime.completed_ending(quest_id) {
            if existing_ending == next_stage_id {
                let stage = spec.stages.iter().find(|s| s.id == next_stage_id);
                if let Some(reward_id) = stage.and_then(|s| s.reward_id.as_ref()) {
                    let payout_key = format!("quest::{quest_id}::{reward_id}");
                    if let Some(existing_receipt) = state.reward_ledger.receipt(&payout_key) {
                        let mut replay_receipt = existing_receipt.clone();
                        replay_receipt.newly_paid = false;
                        deltas.push(QuestDelta {
                            kind: QuestDeltaKind::RewardAlreadyPaidIdempotent,
                            quest_id: quest_id.to_string(),
                            tick,
                            actor: Some(actor),
                            from_stage: Some(next_stage_id.to_string()),
                            to_stage: Some(next_stage_id.to_string()),
                            ending_id: Some(existing_ending.to_string()),
                            reward_receipt: Some(replay_receipt),
                            faction_id: None,
                            faction_delta: 0,
                            hook_id: None,
                            fallback_quest_id: None,
                            route_label,
                            detail: "idempotent_completion_replay_skipped".to_string(),
                        });
                    }
                }
                return Ok(());
            }
        }
        return Ok(());
    }

    let from_stage = state.runtime.current_stage(quest_id).map(ToString::to_string);
    let outcome = state
        .runtime
        .on_event(&QuestEvent::AdvanceStage {
            quest_id: quest_id.to_string(),
            next_stage_id: next_stage_id.to_string(),
            tick,
        })
        .map_err(map_story_error)?;

    let is_alternate = route_label
        .as_deref()
        .map(|label| label.starts_with("alternate"))
        .unwrap_or(false);
    if is_alternate {
        deltas.push(QuestDelta {
            kind: QuestDeltaKind::AlternateRouteTaken,
            quest_id: quest_id.to_string(),
            tick,
            actor: Some(actor),
            from_stage: from_stage.clone(),
            to_stage: Some(next_stage_id.to_string()),
            ending_id: outcome.completed_ending.clone(),
            reward_receipt: None,
            faction_id: None,
            faction_delta: 0,
            hook_id: None,
            fallback_quest_id: None,
            route_label: route_label.clone(),
            detail: "alternate_completion_route".to_string(),
        });
    } else {
        deltas.push(QuestDelta {
            kind: QuestDeltaKind::StageAdvanced,
            quest_id: quest_id.to_string(),
            tick,
            actor: Some(actor),
            from_stage: from_stage.clone(),
            to_stage: Some(next_stage_id.to_string()),
            ending_id: outcome.completed_ending.clone(),
            reward_receipt: None,
            faction_id: None,
            faction_delta: 0,
            hook_id: None,
            fallback_quest_id: None,
            route_label: route_label.clone(),
            detail: "stage_advanced".to_string(),
        });
    }

    if let Some(ending_id) = outcome.completed_ending {
        let cycle = {
            let count = state
                .completion_counts
                .entry(quest_id.to_string())
                .or_insert(0);
            *count = count.saturating_add(1);
            *count
        };
        let stage_spec = spec.stages.iter().find(|s| s.id == ending_id);

        // Idempotent reward payout via IdempotentRewardLedger.
        if let Some(reward_id) = outcome.claimed_reward.as_ref() {
            let payout_key = if spec.repeatable && !spec.scarce_unique {
                format!("quest::{quest_id}::cycle_{cycle}::{reward_id}")
            } else {
                format!("quest::{quest_id}::{reward_id}")
            };
            let reward_spec = state
                .quest_meta
                .get(quest_id)
                .and_then(|m| m.reward_specs.get(reward_id).cloned())
                .unwrap_or_else(|| RewardPayoutSpec {
                    reward_id: reward_id.clone(),
                    gold: 25,
                    xp: 50,
                    items: Vec::new(),
                    faction_standing: BTreeMap::new(),
                    unlock_flags: Vec::new(),
                    growth_track: None,
                });
            let receipt = state.reward_ledger.payout_once(
                payout_key,
                quest_id,
                &ending_id,
                actor.0,
                tick,
                &reward_spec,
            );
            deltas.push(QuestDelta {
                kind: if receipt.newly_paid {
                    QuestDeltaKind::RewardPaid
                } else {
                    QuestDeltaKind::RewardAlreadyPaidIdempotent
                },
                quest_id: quest_id.to_string(),
                tick,
                actor: Some(actor),
                from_stage: from_stage.clone(),
                to_stage: Some(ending_id.clone()),
                ending_id: Some(ending_id.clone()),
                reward_receipt: Some(receipt),
                faction_id: None,
                faction_delta: 0,
                hook_id: None,
                fallback_quest_id: None,
                route_label: route_label.clone(),
                detail: format!("reward_{reward_id}"),
            });
        }

        // Idempotent stage faction standing delta (separate from reward_spec faction standing).
        if let Some(st) = stage_spec {
            if let Some(faction_id) = &st.faction_id {
                let standing_key = if spec.repeatable && !spec.scarce_unique {
                    format!("stage_standing::{quest_id}::cycle_{cycle}::{ending_id}::{faction_id}")
                } else {
                    format!("stage_standing::{quest_id}::{ending_id}::{faction_id}")
                };
                if state
                    .reward_ledger
                    .apply_faction_delta_once(standing_key, faction_id, st.faction_delta)
                {
                    deltas.push(QuestDelta {
                        kind: QuestDeltaKind::FactionStandingChanged,
                        quest_id: quest_id.to_string(),
                        tick,
                        actor: Some(actor),
                        from_stage: from_stage.clone(),
                        to_stage: Some(ending_id.clone()),
                        ending_id: Some(ending_id.clone()),
                        reward_receipt: None,
                        faction_id: Some(faction_id.clone()),
                        faction_delta: st.faction_delta,
                        hook_id: None,
                        fallback_quest_id: None,
                        route_label: route_label.clone(),
                        detail: "ending_faction_standing".to_string(),
                    });
                }
            }
        }

        deltas.push(QuestDelta {
            kind: QuestDeltaKind::Completed,
            quest_id: quest_id.to_string(),
            tick,
            actor: Some(actor),
            from_stage: from_stage.clone(),
            to_stage: Some(ending_id.clone()),
            ending_id: Some(ending_id.clone()),
            reward_receipt: None,
            faction_id: None,
            faction_delta: 0,
            hook_id: outcome.spawned_hooks.first().cloned(),
            fallback_quest_id: None,
            route_label: route_label.clone(),
            detail: "quest_completed".to_string(),
        });
        deltas.push(QuestDelta {
            kind: QuestDeltaKind::EndingRecorded,
            quest_id: quest_id.to_string(),
            tick,
            actor: Some(actor),
            from_stage,
            to_stage: Some(ending_id.clone()),
            ending_id: Some(ending_id),
            reward_receipt: None,
            faction_id: None,
            faction_delta: 0,
            hook_id: None,
            fallback_quest_id: None,
            route_label,
            detail: "ending_recorded".to_string(),
        });

        for unlocked in outcome.unlocked_quests {
            deltas.push(QuestDelta {
                kind: QuestDeltaKind::FallbackUnlocked,
                quest_id: unlocked.clone(),
                tick,
                actor: Some(actor),
                from_stage: None,
                to_stage: None,
                ending_id: None,
                reward_receipt: None,
                faction_id: None,
                faction_delta: 0,
                hook_id: None,
                fallback_quest_id: Some(unlocked),
                route_label: Some("downstream_unlock".to_string()),
                detail: "downstream_quest_ready".to_string(),
            });
        }
    }

    Ok(())
}

fn fail_quest_with_consequence(
    state: &mut QuestState,
    actor: EntityId,
    quest_id: &str,
    reason: &str,
    tick: u64,
    deltas: &mut Vec<QuestDelta>,
) -> Result<(), QuestError> {
    if !state.runtime.compiled().quests.contains_key(quest_id) {
        return Err(QuestError::QuestNotFound(quest_id.to_string()));
    }
    let lifecycle = state
        .lifecycle_status(quest_id)
        .unwrap_or(QuestLifecycleStatus::Hidden);

    // Idempotent replay: already failed quest never double-penalizes faction standing!
    if lifecycle == QuestLifecycleStatus::Failed {
        return Ok(());
    }
    if lifecycle != QuestLifecycleStatus::Active {
        return Err(QuestError::GraphError(format!(
            "quest '{quest_id}' cannot fail from state {lifecycle:?}"
        )));
    }

    let from_stage = state
        .runtime
        .current_stage(quest_id)
        .unwrap_or_default()
        .to_string();
    let consequence = state
        .quest_meta
        .get(quest_id)
        .and_then(|m| m.failure_consequence.clone());

    state.runtime.mark_closed_failed(quest_id);

    let (spawned_hook, unlocked_fallback, faction_id, faction_delta, unlock_flag, reason_code) =
        if let Some(fc) = consequence {
            (
                fc.spawn_followup_hook,
                fc.unlock_fallback_quest_id,
                fc.faction_id,
                fc.faction_delta,
                fc.unlock_flag,
                if fc.reason_code.is_empty() {
                    reason.to_string()
                } else {
                    fc.reason_code
                },
            )
        } else {
            (None, None, None, 0, None, reason.to_string())
        };

    state
        .runtime
        .record_consequence_hooks(spawned_hook.as_deref(), unlock_flag.as_deref());

    if let Some(ref fid) = faction_id {
        let mut_key = format!("failure::{quest_id}::faction::{fid}");
        if state
            .reward_ledger
            .apply_faction_delta_once(mut_key, fid, faction_delta)
        {
            deltas.push(QuestDelta {
                kind: QuestDeltaKind::FactionStandingChanged,
                quest_id: quest_id.to_string(),
                tick,
                actor: Some(actor),
                from_stage: Some(from_stage.clone()),
                to_stage: None,
                ending_id: None,
                reward_receipt: None,
                faction_id: Some(fid.clone()),
                faction_delta,
                hook_id: spawned_hook.clone(),
                fallback_quest_id: unlocked_fallback.clone(),
                route_label: Some("failure_consequence".to_string()),
                detail: reason_code.clone(),
            });
        }
    }

    state.failed_quests.insert(
        quest_id.to_string(),
        QuestFailureRecord {
            quest_id: quest_id.to_string(),
            failed_at_tick: tick,
            from_stage: from_stage.clone(),
            reason_code: reason_code.clone(),
            spawned_hook: spawned_hook.clone(),
            unlocked_fallback_quest_id: unlocked_fallback.clone(),
            faction_id: faction_id.clone(),
            faction_delta,
        },
    );

    deltas.push(QuestDelta {
        kind: QuestDeltaKind::Failed,
        quest_id: quest_id.to_string(),
        tick,
        actor: Some(actor),
        from_stage: Some(from_stage),
        to_stage: None,
        ending_id: None,
        reward_receipt: None,
        faction_id,
        faction_delta,
        hook_id: spawned_hook.clone(),
        fallback_quest_id: unlocked_fallback.clone(),
        route_label: Some("failure_consequence".to_string()),
        detail: reason_code,
    });

    if let Some(fb_id) = unlocked_fallback {
        state.unlocked_fallback_quests.insert(fb_id.clone());
        deltas.push(QuestDelta {
            kind: QuestDeltaKind::FallbackUnlocked,
            quest_id: fb_id.clone(),
            tick,
            actor: Some(actor),
            from_stage: None,
            to_stage: None,
            ending_id: None,
            reward_receipt: None,
            faction_id: None,
            faction_delta: 0,
            hook_id: spawned_hook,
            fallback_quest_id: Some(fb_id),
            route_label: Some("failure_fallback_route".to_string()),
            detail: format!("fallback_unlocked_from_{quest_id}"),
        });
    }

    Ok(())
}

/// Build the authoritative full-world default [`QuestState`], migrating the 3 legacy Godot
/// main-entry starter quests (`q_hydro_mill`, `q_capital_tour`, `q_wilds_hunt`) into standard
/// data-driven graph nodes alongside the full-world main storyline, regional side quests,
/// faction/companion arcs, repeatable regional contracts, and ecological events.
pub fn build_full_world_quest_state() -> QuestState {
    let storylines = vec![
        StorylineSpec {
            id: "sl_cinder_crown_main".to_string(),
            title_zh: "烬冠编年史：王权与灰潮".to_string(),
        },
        StorylineSpec {
            id: "sl_capital_awakening".to_string(),
            title_zh: "晨星初临：水力与荒野启程".to_string(),
        },
    ];

    let arcs = vec![
        ArcSpec {
            id: "arc_starter_onboarding".to_string(),
            title_zh: "启程：灰帆港与王城六区".to_string(),
            storyline_id: Some("sl_capital_awakening".to_string()),
        },
        ArcSpec {
            id: "arc_cinder_reckoning".to_string(),
            title_zh: "主线：港务暗账与烬冠裁断".to_string(),
            storyline_id: Some("sl_cinder_crown_main".to_string()),
        },
        ArcSpec {
            id: "arc_regional_society".to_string(),
            title_zh: "四境风物：阵营、同伴与生态".to_string(),
            storyline_id: Some("sl_cinder_crown_main".to_string()),
        },
    ];

    let series = vec![
        SeriesSpec {
            id: "ser_starter_three".to_string(),
            title_zh: "初临三试".to_string(),
            arc_id: Some("arc_starter_onboarding".to_string()),
            total_chapters: 3,
        },
        SeriesSpec {
            id: "ser_main_cinder".to_string(),
            title_zh: "烬冠主线".to_string(),
            arc_id: Some("arc_cinder_reckoning".to_string()),
            total_chapters: 3,
        },
    ];

    let mut quests = Vec::new();
    let mut meta_map = BTreeMap::new();

    // -------------------------------------------------------------------------
    // 1. Three migrated legacy Godot starter quests (replaces hardcoded GDScript array)
    // -------------------------------------------------------------------------
    quests.push(QuestSpec {
        id: LEGACY_STARTER_HYDRO_MILL_ID.to_string(),
        title_zh: "重启灰帆港水磨坊并交付首批面粉".to_string(),
        layer: QuestLayer::Quest,
        origin: ContentOrigin::FixedAuthored,
        series_id: Some("ser_starter_three".to_string()),
        arc_id: Some("arc_starter_onboarding".to_string()),
        storyline_id: Some("sl_capital_awakening".to_string()),
        discovery: DiscoveryTriggerId::NpcHail.default_policy(),
        cooldown_hours: 0,
        min_delay_hours: 0,
        repeatable: false,
        scarce_unique: false,
        after_hook: None,
        prereq_quests: Vec::new(),
        prereq_endings: Vec::new(),
        start_stage: "stg_mill_inspect".to_string(),
        stages: vec![
            QuestStageSpec {
                id: "stg_mill_inspect".to_string(),
                kind: StageKind::Objective,
                next_stages: vec!["end_mill_restored".to_string(), "end_mill_trough_alt".to_string()],
                reward_id: None,
                spawn_followup_hook: None,
                faction_id: None,
                faction_delta: 0,
                unlock_flag: None,
            },
            QuestStageSpec {
                id: "end_mill_restored".to_string(),
                kind: StageKind::Ending,
                next_stages: Vec::new(),
                reward_id: Some("rew_q_hydro_mill".to_string()),
                spawn_followup_hook: Some("hook_hydro_mill_online".to_string()),
                faction_id: Some("polity_cinder_crown".to_string()),
                faction_delta: 8,
                unlock_flag: Some("flag_hydro_mill_restored".to_string()),
            },
            QuestStageSpec {
                id: "end_mill_trough_alt".to_string(),
                kind: StageKind::Ending,
                next_stages: Vec::new(),
                reward_id: Some("rew_q_hydro_mill_alt".to_string()),
                spawn_followup_hook: Some("hook_hydro_mill_online".to_string()),
                faction_id: Some("polity_cinder_crown".to_string()),
                faction_delta: 6,
                unlock_flag: Some("flag_hydro_mill_restored".to_string()),
            },
        ],
        declared_rewards: vec![
            "rew_q_hydro_mill".to_string(),
            "rew_q_hydro_mill_alt".to_string(),
        ],
        custom_asset_requests: Vec::new(),
        time_limit: None,
    });
    meta_map.insert(
        LEGACY_STARTER_HYDRO_MILL_ID.to_string(),
        QuestCatalogMeta {
            quest_id: LEGACY_STARTER_HYDRO_MILL_ID.to_string(),
            category: QuestCategory::StarterGuide,
            region_id: "capital_morningstar_dawncrest".to_string(),
            faction_id: Some("polity_cinder_crown".to_string()),
            companion_id: None,
            growth_tracks: vec![GrowthTrack::Crafting, GrowthTrack::Stewardship],
            summary_zh: "向磨坊总监托马斯承接委托，开启水闸令水轮做功研磨面粉，并用橡木水桶注满蓝石石槽后回报结算".to_string(),
            discovery_event_kinds: vec![
                "npc_talk".to_string(),
                "enter_region".to_string(),
                "mill_contract_ready".to_string(),
            ],
            discovery_target_filter: None,
            stage_event_rules: vec![
                StageEventRule {
                    from_stage: "stg_mill_inspect".to_string(),
                    event_kind: "mill_settled".to_string(),
                    target_match: None,
                    to_stage: "end_mill_restored".to_string(),
                    route_label: Some("primary_hydro_mill".to_string()),
                    is_failure_transition: false,
                },
                StageEventRule {
                    from_stage: "stg_mill_inspect".to_string(),
                    event_kind: "trough_manual_supply".to_string(),
                    target_match: None,
                    to_stage: "end_mill_trough_alt".to_string(),
                    route_label: Some("alternate_manual_water".to_string()),
                    is_failure_transition: false,
                },
            ],
            failure_consequence: None,
            reward_specs: BTreeMap::from([
                (
                    "rew_q_hydro_mill".to_string(),
                    RewardPayoutSpec {
                        reward_id: "rew_q_hydro_mill".to_string(),
                        gold: 40,
                        xp: 120,
                        items: vec![("milled_flour_sack".to_string(), 2)],
                        faction_standing: BTreeMap::new(),
                        unlock_flags: vec!["flag_hydro_mill_restored".to_string()],
                        growth_track: Some("crafting".to_string()),
                    },
                ),
                (
                    "rew_q_hydro_mill_alt".to_string(),
                    RewardPayoutSpec {
                        reward_id: "rew_q_hydro_mill_alt".to_string(),
                        gold: 35,
                        xp: 110,
                        items: vec![("hearth_bread".to_string(), 2)],
                        faction_standing: BTreeMap::new(),
                        unlock_flags: vec!["flag_hydro_mill_restored".to_string()],
                        growth_track: Some("stewardship".to_string()),
                    },
                ),
            ]),
            is_world_ending: false,
            ending_labels_zh: BTreeMap::from([
                ("end_mill_restored".to_string(), "水轮复工与首批面粉交付".to_string()),
                ("end_mill_trough_alt".to_string(), "应急提水保供结算".to_string()),
            ]),
        },
    );

    quests.push(QuestSpec {
        id: LEGACY_STARTER_CAPITAL_TOUR_ID.to_string(),
        title_zh: "巡行烬冠王城六大城区".to_string(),
        layer: QuestLayer::Quest,
        origin: ContentOrigin::FixedAuthored,
        series_id: Some("ser_starter_three".to_string()),
        arc_id: Some("arc_starter_onboarding".to_string()),
        storyline_id: Some("sl_capital_awakening".to_string()),
        discovery: DiscoveryTriggerId::BoardNotice.default_policy(),
        cooldown_hours: 0,
        min_delay_hours: 0,
        repeatable: false,
        scarce_unique: false,
        after_hook: None,
        prereq_quests: Vec::new(),
        prereq_endings: Vec::new(),
        start_stage: "stg_tour_districts".to_string(),
        stages: vec![
            QuestStageSpec {
                id: "stg_tour_districts".to_string(),
                kind: StageKind::Objective,
                next_stages: vec!["end_capital_surveyed".to_string()],
                reward_id: None,
                spawn_followup_hook: None,
                faction_id: None,
                faction_delta: 0,
                unlock_flag: None,
            },
            QuestStageSpec {
                id: "end_capital_surveyed".to_string(),
                kind: StageKind::Ending,
                next_stages: Vec::new(),
                reward_id: Some("rew_q_capital_tour".to_string()),
                spawn_followup_hook: None,
                faction_id: Some("polity_cinder_crown".to_string()),
                faction_delta: 4,
                unlock_flag: Some("flag_capital_districts_charted".to_string()),
            },
        ],
        declared_rewards: vec!["rew_q_capital_tour".to_string()],
        custom_asset_requests: Vec::new(),
        time_limit: None,
    });
    meta_map.insert(
        LEGACY_STARTER_CAPITAL_TOUR_ID.to_string(),
        QuestCatalogMeta {
            quest_id: LEGACY_STARTER_CAPITAL_TOUR_ID.to_string(),
            category: QuestCategory::StarterGuide,
            region_id: "capital_morningstar_dawncrest".to_string(),
            faction_id: Some("polity_cinder_crown".to_string()),
            companion_id: None,
            growth_tracks: vec![GrowthTrack::Exploration],
            summary_zh: "打开王城舆图并巡览港湾、集市、公会台地与王城穹顶六大城区".to_string(),
            discovery_event_kinds: vec![
                "inspect_board".to_string(),
                "enter_region".to_string(),
                "world_map_opened".to_string(),
            ],
            discovery_target_filter: None,
            stage_event_rules: vec![
                StageEventRule {
                    from_stage: "stg_tour_districts".to_string(),
                    event_kind: "world_map_opened".to_string(),
                    target_match: None,
                    to_stage: "end_capital_surveyed".to_string(),
                    route_label: Some("primary_atlas_survey".to_string()),
                    is_failure_transition: false,
                },
                StageEventRule {
                    from_stage: "stg_tour_districts".to_string(),
                    event_kind: "district_tour_completed".to_string(),
                    target_match: None,
                    to_stage: "end_capital_surveyed".to_string(),
                    route_label: Some("alternate_on_foot_survey".to_string()),
                    is_failure_transition: false,
                },
            ],
            failure_consequence: None,
            reward_specs: BTreeMap::from([(
                "rew_q_capital_tour".to_string(),
                RewardPayoutSpec {
                    reward_id: "rew_q_capital_tour".to_string(),
                    gold: 25,
                    xp: 80,
                    items: vec![("capital_district_charter".to_string(), 1)],
                    faction_standing: BTreeMap::new(),
                    unlock_flags: vec!["flag_capital_districts_charted".to_string()],
                    growth_track: Some("exploration".to_string()),
                },
            )]),
            is_world_ending: false,
            ending_labels_zh: BTreeMap::from([(
                "end_capital_surveyed".to_string(),
                "王城六区堪舆入册".to_string(),
            )]),
        },
    );

    quests.push(QuestSpec {
        id: LEGACY_STARTER_WILDS_HUNT_ID.to_string(),
        title_zh: "演武林缘狼群与元素作业".to_string(),
        layer: QuestLayer::Quest,
        origin: ContentOrigin::FixedAuthored,
        series_id: Some("ser_starter_three".to_string()),
        arc_id: Some("arc_starter_onboarding".to_string()),
        storyline_id: Some("sl_capital_awakening".to_string()),
        discovery: DiscoveryTriggerId::AmbushEncounter.default_policy(),
        cooldown_hours: 0,
        min_delay_hours: 0,
        repeatable: false,
        scarce_unique: false,
        after_hook: None,
        prereq_quests: Vec::new(),
        prereq_endings: Vec::new(),
        start_stage: "stg_wilds_drill".to_string(),
        stages: vec![
            QuestStageSpec {
                id: "stg_wilds_drill".to_string(),
                kind: StageKind::Combat,
                next_stages: vec!["end_wilds_secured".to_string()],
                reward_id: None,
                spawn_followup_hook: None,
                faction_id: None,
                faction_delta: 0,
                unlock_flag: None,
            },
            QuestStageSpec {
                id: "end_wilds_secured".to_string(),
                kind: StageKind::Ending,
                next_stages: Vec::new(),
                reward_id: Some("rew_q_wilds_hunt".to_string()),
                spawn_followup_hook: None,
                faction_id: Some("polity_deepwell_wardens".to_string()),
                faction_delta: 5,
                unlock_flag: Some("flag_wilds_perimeter_cleared".to_string()),
            },
        ],
        declared_rewards: vec!["rew_q_wilds_hunt".to_string()],
        custom_asset_requests: Vec::new(),
        time_limit: None,
    });
    meta_map.insert(
        LEGACY_STARTER_WILDS_HUNT_ID.to_string(),
        QuestCatalogMeta {
            quest_id: LEGACY_STARTER_WILDS_HUNT_ID.to_string(),
            category: QuestCategory::StarterGuide,
            region_id: "region_wilderness_frontier".to_string(),
            faction_id: Some("polity_deepwell_wardens".to_string()),
            companion_id: None,
            growth_tracks: vec![GrowthTrack::Combat, GrowthTrack::Exploration],
            summary_zh: "在城外荒野或广场使用长剑、水火术或精铁矿镐完成林缘演武作业".to_string(),
            discovery_event_kinds: vec![
                "wilds_ambush".to_string(),
                "enter_region".to_string(),
                "combat_action".to_string(),
            ],
            discovery_target_filter: None,
            stage_event_rules: vec![
                StageEventRule {
                    from_stage: "stg_wilds_drill".to_string(),
                    event_kind: "wilds_hunt_completed".to_string(),
                    target_match: None,
                    to_stage: "end_wilds_secured".to_string(),
                    route_label: Some("primary_combat_hunt".to_string()),
                    is_failure_transition: false,
                },
                StageEventRule {
                    from_stage: "stg_wilds_drill".to_string(),
                    event_kind: "elemental_drill_completed".to_string(),
                    target_match: None,
                    to_stage: "end_wilds_secured".to_string(),
                    route_label: Some("alternate_elemental_drill".to_string()),
                    is_failure_transition: false,
                },
            ],
            failure_consequence: None,
            reward_specs: BTreeMap::from([(
                "rew_q_wilds_hunt".to_string(),
                RewardPayoutSpec {
                    reward_id: "rew_q_wilds_hunt".to_string(),
                    gold: 30,
                    xp: 100,
                    items: vec![("wolf_pelt".to_string(), 2)],
                    faction_standing: BTreeMap::new(),
                    unlock_flags: vec!["flag_wilds_perimeter_cleared".to_string()],
                    growth_track: Some("combat".to_string()),
                },
            )]),
            is_world_ending: false,
            ending_labels_zh: BTreeMap::from([(
                "end_wilds_secured".to_string(),
                "林缘演武与狼患清肃".to_string(),
            )]),
        },
    );

    // -------------------------------------------------------------------------
    // 2. Main Storyline: Primary, Alternate Diplomacy, Failure -> Fallback -> Multi-Ending Finale
    // -------------------------------------------------------------------------
    quests.push(QuestSpec {
        id: "q_main_01_cinder_ledger".to_string(),
        title_zh: "第一章：灰帆港密账核查".to_string(),
        layer: QuestLayer::Quest,
        origin: ContentOrigin::FixedAuthored,
        series_id: Some("ser_main_cinder".to_string()),
        arc_id: Some("arc_cinder_reckoning".to_string()),
        storyline_id: Some("sl_cinder_crown_main".to_string()),
        discovery: DiscoveryTriggerId::NpcHail.default_policy(),
        cooldown_hours: 0,
        min_delay_hours: 0,
        repeatable: false,
        scarce_unique: true,
        after_hook: None,
        prereq_quests: Vec::new(),
        prereq_endings: Vec::new(),
        start_stage: "stg_ledger_probe".to_string(),
        stages: vec![
            QuestStageSpec {
                id: "stg_ledger_probe".to_string(),
                kind: StageKind::Dialogue,
                next_stages: vec![
                    "end_ledger_audited".to_string(),
                    "end_ledger_brokered".to_string(),
                ],
                reward_id: None,
                spawn_followup_hook: None,
                faction_id: None,
                faction_delta: 0,
                unlock_flag: None,
            },
            QuestStageSpec {
                id: "end_ledger_audited".to_string(),
                kind: StageKind::Ending,
                next_stages: Vec::new(),
                reward_id: Some("rew_main_01_audit".to_string()),
                spawn_followup_hook: Some("hook_harbor_convoy_brief".to_string()),
                faction_id: Some("polity_cinder_crown".to_string()),
                faction_delta: 10,
                unlock_flag: Some("flag_ledger_audited".to_string()),
            },
            QuestStageSpec {
                id: "end_ledger_brokered".to_string(),
                kind: StageKind::Ending,
                next_stages: Vec::new(),
                reward_id: Some("rew_main_01_broker".to_string()),
                spawn_followup_hook: Some("hook_harbor_convoy_brief".to_string()),
                faction_id: Some("polity_freeport_league".to_string()),
                faction_delta: 10,
                unlock_flag: Some("flag_ledger_brokered".to_string()),
            },
        ],
        declared_rewards: vec![
            "rew_main_01_audit".to_string(),
            "rew_main_01_broker".to_string(),
        ],
        custom_asset_requests: Vec::new(),
        time_limit: None,
    });
    meta_map.insert(
        "q_main_01_cinder_ledger".to_string(),
        QuestCatalogMeta {
            quest_id: "q_main_01_cinder_ledger".to_string(),
            category: QuestCategory::MainStoryline,
            region_id: "region_freeport_harbor".to_string(),
            faction_id: Some("polity_cinder_crown".to_string()),
            companion_id: None,
            growth_tracks: vec![GrowthTrack::Exploration, GrowthTrack::Trade],
            summary_zh: "核对灰帆港海关密账，查明流向铁棘边疆的异常火晶货单".to_string(),
            discovery_event_kinds: vec!["npc_talk".to_string(), "enter_region".to_string()],
            discovery_target_filter: Some("npc_harbor_auditor".to_string()),
            stage_event_rules: vec![
                StageEventRule {
                    from_stage: "stg_ledger_probe".to_string(),
                    event_kind: "ledger_audited".to_string(),
                    target_match: None,
                    to_stage: "end_ledger_audited".to_string(),
                    route_label: Some("primary_audit".to_string()),
                    is_failure_transition: false,
                },
                StageEventRule {
                    from_stage: "stg_ledger_probe".to_string(),
                    event_kind: "trade_brokered".to_string(),
                    target_match: None,
                    to_stage: "end_ledger_brokered".to_string(),
                    route_label: Some("alternate_trade_broker".to_string()),
                    is_failure_transition: false,
                },
            ],
            failure_consequence: None,
            reward_specs: BTreeMap::from([
                (
                    "rew_main_01_audit".to_string(),
                    RewardPayoutSpec {
                        reward_id: "rew_main_01_audit".to_string(),
                        gold: 80,
                        xp: 200,
                        items: vec![("customs_warrant_seal".to_string(), 1)],
                        faction_standing: BTreeMap::new(),
                        unlock_flags: vec!["flag_ledger_audited".to_string()],
                        growth_track: Some("exploration".to_string()),
                    },
                ),
                (
                    "rew_main_01_broker".to_string(),
                    RewardPayoutSpec {
                        reward_id: "rew_main_01_broker".to_string(),
                        gold: 110,
                        xp: 180,
                        items: vec![("freeport_trade_pass".to_string(), 1)],
                        faction_standing: BTreeMap::new(),
                        unlock_flags: vec!["flag_ledger_brokered".to_string()],
                        growth_track: Some("trade".to_string()),
                    },
                ),
            ]),
            is_world_ending: false,
            ending_labels_zh: BTreeMap::from([
                ("end_ledger_audited".to_string(), "王室稽核令封存密账".to_string()),
                ("end_ledger_brokered".to_string(), "自由港商会换取暗线清单".to_string()),
            ]),
        },
    );

    quests.push(QuestSpec {
        id: "q_main_02_harbor_convoy".to_string(),
        title_zh: "第二章：灰路火晶车队护送".to_string(),
        layer: QuestLayer::Quest,
        origin: ContentOrigin::FixedAuthored,
        series_id: Some("ser_main_cinder".to_string()),
        arc_id: Some("arc_cinder_reckoning".to_string()),
        storyline_id: Some("sl_cinder_crown_main".to_string()),
        discovery: DiscoveryTriggerId::CourierFollowup.default_policy(),
        cooldown_hours: 0,
        min_delay_hours: 0,
        repeatable: false,
        scarce_unique: true,
        after_hook: Some("hook_harbor_convoy_brief".to_string()),
        prereq_quests: vec!["q_main_01_cinder_ledger".to_string()],
        prereq_endings: Vec::new(),
        start_stage: "stg_convoy_road".to_string(),
        stages: vec![
            QuestStageSpec {
                id: "stg_convoy_road".to_string(),
                kind: StageKind::Combat,
                next_stages: vec![
                    "end_convoy_escorted".to_string(),
                    "end_convoy_negotiated".to_string(),
                ],
                reward_id: None,
                spawn_followup_hook: None,
                faction_id: None,
                faction_delta: 0,
                unlock_flag: None,
            },
            QuestStageSpec {
                id: "end_convoy_escorted".to_string(),
                kind: StageKind::Ending,
                next_stages: Vec::new(),
                reward_id: Some("rew_main_02_escort".to_string()),
                spawn_followup_hook: Some("hook_crown_reckoning_ready".to_string()),
                faction_id: Some("polity_cinder_crown".to_string()),
                faction_delta: 12,
                unlock_flag: Some("flag_convoy_delivered".to_string()),
            },
            QuestStageSpec {
                id: "end_convoy_negotiated".to_string(),
                kind: StageKind::Ending,
                next_stages: Vec::new(),
                reward_id: Some("rew_main_02_truce".to_string()),
                spawn_followup_hook: Some("hook_crown_reckoning_ready".to_string()),
                faction_id: Some("polity_ironthorn_marches".to_string()),
                faction_delta: 10,
                unlock_flag: Some("flag_convoy_parleyed".to_string()),
            },
        ],
        declared_rewards: vec![
            "rew_main_02_escort".to_string(),
            "rew_main_02_truce".to_string(),
        ],
        custom_asset_requests: Vec::new(),
        time_limit: None,
    });
    meta_map.insert(
        "q_main_02_harbor_convoy".to_string(),
        QuestCatalogMeta {
            quest_id: "q_main_02_harbor_convoy".to_string(),
            category: QuestCategory::MainStoryline,
            region_id: "region_ironthorn_marches".to_string(),
            faction_id: Some("polity_cinder_crown".to_string()),
            companion_id: None,
            growth_tracks: vec![GrowthTrack::Combat, GrowthTrack::Diplomacy],
            summary_zh: "护送火晶车队穿越铁棘隘口，或通过外交斡旋换取安全通行权".to_string(),
            discovery_event_kinds: vec!["courier_arrival".to_string(), "npc_talk".to_string()],
            discovery_target_filter: None,
            stage_event_rules: vec![
                StageEventRule {
                    from_stage: "stg_convoy_road".to_string(),
                    event_kind: "convoy_combat_victory".to_string(),
                    target_match: None,
                    to_stage: "end_convoy_escorted".to_string(),
                    route_label: Some("primary_combat_escort".to_string()),
                    is_failure_transition: false,
                },
                StageEventRule {
                    from_stage: "stg_convoy_road".to_string(),
                    event_kind: "convoy_diplomacy_settled".to_string(),
                    target_match: None,
                    to_stage: "end_convoy_negotiated".to_string(),
                    route_label: Some("alternate_diplomacy_passage".to_string()),
                    is_failure_transition: false,
                },
                StageEventRule {
                    from_stage: "stg_convoy_road".to_string(),
                    event_kind: "convoy_destroyed".to_string(),
                    target_match: None,
                    to_stage: "failed_convoy".to_string(),
                    route_label: Some("failure_convoy_lost".to_string()),
                    is_failure_transition: true,
                },
            ],
            failure_consequence: Some(FailureConsequenceSpec {
                reason_code: "convoy_destroyed".to_string(),
                faction_id: Some("polity_cinder_crown".to_string()),
                faction_delta: -6,
                spawn_followup_hook: Some("hook_convoy_lost_fallback".to_string()),
                unlock_fallback_quest_id: Some("q_main_02b_smuggler_detour".to_string()),
                unlock_flag: Some("flag_convoy_failed".to_string()),
            }),
            reward_specs: BTreeMap::from([
                (
                    "rew_main_02_escort".to_string(),
                    RewardPayoutSpec {
                        reward_id: "rew_main_02_escort".to_string(),
                        gold: 150,
                        xp: 320,
                        items: vec![("cinder_escort_medallion".to_string(), 1)],
                        faction_standing: BTreeMap::new(),
                        unlock_flags: vec!["flag_convoy_delivered".to_string()],
                        growth_track: Some("combat".to_string()),
                    },
                ),
                (
                    "rew_main_02_truce".to_string(),
                    RewardPayoutSpec {
                        reward_id: "rew_main_02_truce".to_string(),
                        gold: 130,
                        xp: 300,
                        items: vec![("ironthorn_parley_writ".to_string(), 1)],
                        faction_standing: BTreeMap::new(),
                        unlock_flags: vec!["flag_convoy_parleyed".to_string()],
                        growth_track: Some("diplomacy".to_string()),
                    },
                ),
            ]),
            is_world_ending: false,
            ending_labels_zh: BTreeMap::from([
                ("end_convoy_escorted".to_string(), "强攻破围保车抵城".to_string()),
                ("end_convoy_negotiated".to_string(), "铁棘边军和谈放行".to_string()),
            ]),
        },
    );

    // Fallback recovery quest unlocked when q_main_02_harbor_convoy fails!
    quests.push(QuestSpec {
        id: "q_main_02b_smuggler_detour".to_string(),
        title_zh: "第二章补线：暗渠走私密道夺回火晶".to_string(),
        layer: QuestLayer::Quest,
        origin: ContentOrigin::FixedAuthored,
        series_id: Some("ser_main_cinder".to_string()),
        arc_id: Some("arc_cinder_reckoning".to_string()),
        storyline_id: Some("sl_cinder_crown_main".to_string()),
        discovery: DiscoveryTriggerId::RumorOverhear.default_policy(),
        cooldown_hours: 0,
        min_delay_hours: 0,
        repeatable: false,
        scarce_unique: true,
        after_hook: Some("hook_convoy_lost_fallback".to_string()),
        prereq_quests: vec!["q_main_01_cinder_ledger".to_string()],
        prereq_endings: Vec::new(),
        start_stage: "stg_smuggler_trace".to_string(),
        stages: vec![
            QuestStageSpec {
                id: "stg_smuggler_trace".to_string(),
                kind: StageKind::Objective,
                next_stages: vec!["end_smuggler_recovered".to_string()],
                reward_id: None,
                spawn_followup_hook: None,
                faction_id: None,
                faction_delta: 0,
                unlock_flag: None,
            },
            QuestStageSpec {
                id: "end_smuggler_recovered".to_string(),
                kind: StageKind::Ending,
                next_stages: Vec::new(),
                reward_id: Some("rew_main_02b_recovery".to_string()),
                spawn_followup_hook: Some("hook_crown_reckoning_ready".to_string()),
                faction_id: Some("polity_freeport_league".to_string()),
                faction_delta: 5,
                unlock_flag: Some("flag_smuggler_shards_recovered".to_string()),
            },
        ],
        declared_rewards: vec!["rew_main_02b_recovery".to_string()],
        custom_asset_requests: Vec::new(),
        time_limit: None,
    });
    meta_map.insert(
        "q_main_02b_smuggler_detour".to_string(),
        QuestCatalogMeta {
            quest_id: "q_main_02b_smuggler_detour".to_string(),
            category: QuestCategory::MainStoryline,
            region_id: "region_freeport_harbor".to_string(),
            faction_id: Some("polity_freeport_league".to_string()),
            companion_id: None,
            growth_tracks: vec![GrowthTrack::Exploration, GrowthTrack::Trade],
            summary_zh: "车队覆没后沿走私暗渠追回残余火晶样本，重开烬冠王庭裁断通路".to_string(),
            discovery_event_kinds: vec![
                "rumor_heard".to_string(),
                "npc_talk".to_string(),
                "enter_region".to_string(),
            ],
            discovery_target_filter: None,
            stage_event_rules: vec![StageEventRule {
                from_stage: "stg_smuggler_trace".to_string(),
                event_kind: "smuggler_cache_recovered".to_string(),
                target_match: None,
                to_stage: "end_smuggler_recovered".to_string(),
                route_label: Some("alternate_fallback_recovery".to_string()),
                is_failure_transition: false,
            }],
            failure_consequence: None,
            reward_specs: BTreeMap::from([(
                "rew_main_02b_recovery".to_string(),
                RewardPayoutSpec {
                    reward_id: "rew_main_02b_recovery".to_string(),
                    gold: 95,
                    xp: 260,
                    items: vec![("recovered_ember_manifest".to_string(), 1)],
                    faction_standing: BTreeMap::new(),
                    unlock_flags: vec!["flag_smuggler_shards_recovered".to_string()],
                    growth_track: Some("exploration".to_string()),
                },
            )]),
            is_world_ending: false,
            ending_labels_zh: BTreeMap::from([(
                "end_smuggler_recovered".to_string(),
                "暗渠截获残余火晶补齐证物".to_string(),
            )]),
        },
    );

    // Multi-ending World Finale (reachable from BOTH primary/alternate q_main_02 AND fallback q_main_02b!)
    quests.push(QuestSpec {
        id: "q_main_03_crown_reckoning".to_string(),
        title_zh: "终章：烬冠王庭三途裁断".to_string(),
        layer: QuestLayer::Quest,
        origin: ContentOrigin::FixedAuthored,
        series_id: Some("ser_main_cinder".to_string()),
        arc_id: Some("arc_cinder_reckoning".to_string()),
        storyline_id: Some("sl_cinder_crown_main".to_string()),
        discovery: DiscoveryTriggerId::HiddenUniqueTrigger.default_policy(),
        cooldown_hours: 0,
        min_delay_hours: 0,
        repeatable: false,
        scarce_unique: true,
        after_hook: Some("hook_crown_reckoning_ready".to_string()),
        prereq_quests: vec!["q_main_01_cinder_ledger".to_string()],
        prereq_endings: Vec::new(),
        start_stage: "stg_throne_conclave".to_string(),
        stages: vec![
            QuestStageSpec {
                id: "stg_throne_conclave".to_string(),
                kind: StageKind::Dialogue,
                next_stages: vec![
                    "end_crown_restored".to_string(),
                    "end_free_charter".to_string(),
                    "end_cinder_exile".to_string(),
                ],
                reward_id: None,
                spawn_followup_hook: None,
                faction_id: None,
                faction_delta: 0,
                unlock_flag: None,
            },
            QuestStageSpec {
                id: "end_crown_restored".to_string(),
                kind: StageKind::Ending,
                next_stages: Vec::new(),
                reward_id: Some("rew_ending_crown".to_string()),
                spawn_followup_hook: None,
                faction_id: Some("polity_cinder_crown".to_string()),
                faction_delta: 25,
                unlock_flag: Some("world_ending_crown_restored".to_string()),
            },
            QuestStageSpec {
                id: "end_free_charter".to_string(),
                kind: StageKind::Ending,
                next_stages: Vec::new(),
                reward_id: Some("rew_ending_charter".to_string()),
                spawn_followup_hook: None,
                faction_id: Some("polity_freeport_league".to_string()),
                faction_delta: 25,
                unlock_flag: Some("world_ending_free_charter".to_string()),
            },
            QuestStageSpec {
                id: "end_cinder_exile".to_string(),
                kind: StageKind::Ending,
                next_stages: Vec::new(),
                reward_id: Some("rew_ending_exile".to_string()),
                spawn_followup_hook: None,
                faction_id: Some("polity_deepwell_wardens".to_string()),
                faction_delta: 25,
                unlock_flag: Some("world_ending_cinder_exile".to_string()),
            },
        ],
        declared_rewards: vec![
            "rew_ending_crown".to_string(),
            "rew_ending_charter".to_string(),
            "rew_ending_exile".to_string(),
        ],
        custom_asset_requests: Vec::new(),
        time_limit: None,
    });
    meta_map.insert(
        "q_main_03_crown_reckoning".to_string(),
        QuestCatalogMeta {
            quest_id: "q_main_03_crown_reckoning".to_string(),
            category: QuestCategory::MainStoryline,
            region_id: "capital_morningstar_dawncrest".to_string(),
            faction_id: Some("polity_cinder_crown".to_string()),
            companion_id: None,
            growth_tracks: vec![
                GrowthTrack::Diplomacy,
                GrowthTrack::Combat,
                GrowthTrack::Stewardship,
            ],
            summary_zh: "在晨星王城穹顶议事厅决定烬冠王权、自由港宪章或深井守望的最终归宿".to_string(),
            discovery_event_kinds: vec!["throne_summons".to_string(), "enter_region".to_string()],
            discovery_target_filter: None,
            stage_event_rules: vec![
                StageEventRule {
                    from_stage: "stg_throne_conclave".to_string(),
                    event_kind: "choose_ending_crown".to_string(),
                    target_match: None,
                    to_stage: "end_crown_restored".to_string(),
                    route_label: Some("primary_crown_ending".to_string()),
                    is_failure_transition: false,
                },
                StageEventRule {
                    from_stage: "stg_throne_conclave".to_string(),
                    event_kind: "choose_ending_charter".to_string(),
                    target_match: None,
                    to_stage: "end_free_charter".to_string(),
                    route_label: Some("alternate_charter_ending".to_string()),
                    is_failure_transition: false,
                },
                StageEventRule {
                    from_stage: "stg_throne_conclave".to_string(),
                    event_kind: "choose_ending_exile".to_string(),
                    target_match: None,
                    to_stage: "end_cinder_exile".to_string(),
                    route_label: Some("alternate_exile_ending".to_string()),
                    is_failure_transition: false,
                },
            ],
            failure_consequence: None,
            reward_specs: BTreeMap::from([
                (
                    "rew_ending_crown".to_string(),
                    RewardPayoutSpec {
                        reward_id: "rew_ending_crown".to_string(),
                        gold: 500,
                        xp: 1000,
                        items: vec![("crown_warden_signet".to_string(), 1)],
                        faction_standing: BTreeMap::new(),
                        unlock_flags: vec!["world_ending_crown_restored".to_string()],
                        growth_track: Some("stewardship".to_string()),
                    },
                ),
                (
                    "rew_ending_charter".to_string(),
                    RewardPayoutSpec {
                        reward_id: "rew_ending_charter".to_string(),
                        gold: 550,
                        xp: 950,
                        items: vec![("free_charter_seal".to_string(), 1)],
                        faction_standing: BTreeMap::new(),
                        unlock_flags: vec!["world_ending_free_charter".to_string()],
                        growth_track: Some("trade".to_string()),
                    },
                ),
                (
                    "rew_ending_exile".to_string(),
                    RewardPayoutSpec {
                        reward_id: "rew_ending_exile".to_string(),
                        gold: 450,
                        xp: 1050,
                        items: vec![("deepwell_oath_lantern".to_string(), 1)],
                        faction_standing: BTreeMap::new(),
                        unlock_flags: vec!["world_ending_cinder_exile".to_string()],
                        growth_track: Some("exploration".to_string()),
                    },
                ),
            ]),
            is_world_ending: true,
            ending_labels_zh: BTreeMap::from([
                ("end_crown_restored".to_string(), "结局一：烬冠重明".to_string()),
                ("end_free_charter".to_string(), "结局二：自由港宪章".to_string()),
                ("end_cinder_exile".to_string(), "结局三：守望者远行".to_string()),
            ]),
        },
    );

    // -------------------------------------------------------------------------
    // 3. Regional Side Quest, Faction Arc, Companion Arc, Repeatable Contract & Ecological Event
    // -------------------------------------------------------------------------
    quests.push(QuestSpec {
        id: "q_side_harbor_bell".to_string(),
        title_zh: "地区支线：半拍雾钟校准".to_string(),
        layer: QuestLayer::Quest,
        origin: ContentOrigin::FixedAuthored,
        series_id: None,
        arc_id: Some("arc_regional_society".to_string()),
        storyline_id: Some("sl_cinder_crown_main".to_string()),
        discovery: DiscoveryTriggerId::ObjectInspect.default_policy(),
        cooldown_hours: 0,
        min_delay_hours: 0,
        repeatable: false,
        scarce_unique: false,
        after_hook: None,
        prereq_quests: Vec::new(),
        prereq_endings: Vec::new(),
        start_stage: "stg_bell_diagnose".to_string(),
        stages: vec![
            QuestStageSpec {
                id: "stg_bell_diagnose".to_string(),
                kind: StageKind::Objective,
                next_stages: vec![
                    "end_bell_recast".to_string(),
                    "end_bell_tuned_ear".to_string(),
                ],
                reward_id: None,
                spawn_followup_hook: None,
                faction_id: None,
                faction_delta: 0,
                unlock_flag: None,
            },
            QuestStageSpec {
                id: "end_bell_recast".to_string(),
                kind: StageKind::Ending,
                next_stages: Vec::new(),
                reward_id: Some("rew_side_bell_craft".to_string()),
                spawn_followup_hook: None,
                faction_id: Some("polity_freeport_league".to_string()),
                faction_delta: 7,
                unlock_flag: Some("flag_harbor_bell_calibrated".to_string()),
            },
            QuestStageSpec {
                id: "end_bell_tuned_ear".to_string(),
                kind: StageKind::Ending,
                next_stages: Vec::new(),
                reward_id: Some("rew_side_bell_trade".to_string()),
                spawn_followup_hook: None,
                faction_id: Some("polity_freeport_league".to_string()),
                faction_delta: 5,
                unlock_flag: Some("flag_harbor_bell_calibrated".to_string()),
            },
        ],
        declared_rewards: vec![
            "rew_side_bell_craft".to_string(),
            "rew_side_bell_trade".to_string(),
        ],
        custom_asset_requests: Vec::new(),
        time_limit: None,
    });
    meta_map.insert(
        "q_side_harbor_bell".to_string(),
        QuestCatalogMeta {
            quest_id: "q_side_harbor_bell".to_string(),
            category: QuestCategory::RegionalSide,
            region_id: "region_freeport_harbor".to_string(),
            faction_id: Some("polity_freeport_league".to_string()),
            companion_id: None,
            growth_tracks: vec![GrowthTrack::Crafting, GrowthTrack::Trade],
            summary_zh: "检视灰帆港外堤失准雾钟，通过重铸钟舌或收购旧黄铜配重恢复海雾报时".to_string(),
            discovery_event_kinds: vec!["object_inspect".to_string(), "enter_region".to_string()],
            discovery_target_filter: Some("obj_fog_bell".to_string()),
            stage_event_rules: vec![
                StageEventRule {
                    from_stage: "stg_bell_diagnose".to_string(),
                    event_kind: "item_crafted".to_string(),
                    target_match: Some("bronze_bell_clapper".to_string()),
                    to_stage: "end_bell_recast".to_string(),
                    route_label: Some("primary_craft_clapper".to_string()),
                    is_failure_transition: false,
                },
                StageEventRule {
                    from_stage: "stg_bell_diagnose".to_string(),
                    event_kind: "trade_settled".to_string(),
                    target_match: Some("brass_counterweight".to_string()),
                    to_stage: "end_bell_tuned_ear".to_string(),
                    route_label: Some("alternate_trade_counterweight".to_string()),
                    is_failure_transition: false,
                },
            ],
            failure_consequence: None,
            reward_specs: BTreeMap::from([
                (
                    "rew_side_bell_craft".to_string(),
                    RewardPayoutSpec {
                        reward_id: "rew_side_bell_craft".to_string(),
                        gold: 65,
                        xp: 150,
                        items: vec![("fog_bell_blueprint".to_string(), 1)],
                        faction_standing: BTreeMap::new(),
                        unlock_flags: vec!["flag_harbor_bell_calibrated".to_string()],
                        growth_track: Some("crafting".to_string()),
                    },
                ),
                (
                    "rew_side_bell_trade".to_string(),
                    RewardPayoutSpec {
                        reward_id: "rew_side_bell_trade".to_string(),
                        gold: 85,
                        xp: 120,
                        items: vec![("harbor_toll_discount".to_string(), 1)],
                        faction_standing: BTreeMap::new(),
                        unlock_flags: vec!["flag_harbor_bell_calibrated".to_string()],
                        growth_track: Some("trade".to_string()),
                    },
                ),
            ]),
            is_world_ending: false,
            ending_labels_zh: BTreeMap::from([
                ("end_bell_recast".to_string(), "锻造新钟舌校音".to_string()),
                ("end_bell_tuned_ear".to_string(), "商路配重急修".to_string()),
            ]),
        },
    );

    quests.push(QuestSpec {
        id: "q_faction_wardens_accord".to_string(),
        title_zh: "阵营线：深井守望团补给盟约".to_string(),
        layer: QuestLayer::Quest,
        origin: ContentOrigin::FixedAuthored,
        series_id: None,
        arc_id: Some("arc_regional_society".to_string()),
        storyline_id: Some("sl_cinder_crown_main".to_string()),
        discovery: DiscoveryTriggerId::NpcHail.default_policy(),
        cooldown_hours: 0,
        min_delay_hours: 0,
        repeatable: false,
        scarce_unique: false,
        after_hook: None,
        prereq_quests: Vec::new(),
        prereq_endings: Vec::new(),
        start_stage: "stg_warden_council".to_string(),
        stages: vec![
            QuestStageSpec {
                id: "stg_warden_council".to_string(),
                kind: StageKind::Dialogue,
                next_stages: vec![
                    "end_accord_signed".to_string(),
                    "end_accord_armed_escort".to_string(),
                ],
                reward_id: None,
                spawn_followup_hook: None,
                faction_id: None,
                faction_delta: 0,
                unlock_flag: None,
            },
            QuestStageSpec {
                id: "end_accord_signed".to_string(),
                kind: StageKind::Ending,
                next_stages: Vec::new(),
                reward_id: Some("rew_faction_accord_diplomacy".to_string()),
                spawn_followup_hook: None,
                faction_id: Some("polity_deepwell_wardens".to_string()),
                faction_delta: 15,
                unlock_flag: Some("flag_wardens_allied".to_string()),
            },
            QuestStageSpec {
                id: "end_accord_armed_escort".to_string(),
                kind: StageKind::Ending,
                next_stages: Vec::new(),
                reward_id: Some("rew_faction_accord_combat".to_string()),
                spawn_followup_hook: None,
                faction_id: Some("polity_deepwell_wardens".to_string()),
                faction_delta: 18,
                unlock_flag: Some("flag_wardens_allied".to_string()),
            },
        ],
        declared_rewards: vec![
            "rew_faction_accord_diplomacy".to_string(),
            "rew_faction_accord_combat".to_string(),
        ],
        custom_asset_requests: Vec::new(),
        time_limit: None,
    });
    meta_map.insert(
        "q_faction_wardens_accord".to_string(),
        QuestCatalogMeta {
            quest_id: "q_faction_wardens_accord".to_string(),
            category: QuestCategory::FactionArc,
            region_id: "region_deepwell_collar".to_string(),
            faction_id: Some("polity_deepwell_wardens".to_string()),
            companion_id: None,
            growth_tracks: vec![GrowthTrack::Diplomacy, GrowthTrack::Combat],
            summary_zh: "为深井守望团稳住补给线，选择外交签约或武装清道".to_string(),
            discovery_event_kinds: vec!["faction_dispatch".to_string(), "npc_talk".to_string()],
            discovery_target_filter: Some("npc_warden_captain".to_string()),
            stage_event_rules: vec![
                StageEventRule {
                    from_stage: "stg_warden_council".to_string(),
                    event_kind: "diplomacy_choice".to_string(),
                    target_match: Some("sign_supply_accord".to_string()),
                    to_stage: "end_accord_signed".to_string(),
                    route_label: Some("primary_diplomacy".to_string()),
                    is_failure_transition: false,
                },
                StageEventRule {
                    from_stage: "stg_warden_council".to_string(),
                    event_kind: "combat_victory".to_string(),
                    target_match: Some("collar_raiders".to_string()),
                    to_stage: "end_accord_armed_escort".to_string(),
                    route_label: Some("alternate_combat_clear".to_string()),
                    is_failure_transition: false,
                },
            ],
            failure_consequence: None,
            reward_specs: BTreeMap::from([
                (
                    "rew_faction_accord_diplomacy".to_string(),
                    RewardPayoutSpec {
                        reward_id: "rew_faction_accord_diplomacy".to_string(),
                        gold: 120,
                        xp: 220,
                        items: vec![("warden_supply_seal".to_string(), 1)],
                        faction_standing: BTreeMap::new(),
                        unlock_flags: vec!["flag_wardens_allied".to_string()],
                        growth_track: Some("diplomacy".to_string()),
                    },
                ),
                (
                    "rew_faction_accord_combat".to_string(),
                    RewardPayoutSpec {
                        reward_id: "rew_faction_accord_combat".to_string(),
                        gold: 140,
                        xp: 260,
                        items: vec![("warden_bastion_cloak".to_string(), 1)],
                        faction_standing: BTreeMap::new(),
                        unlock_flags: vec!["flag_wardens_allied".to_string()],
                        growth_track: Some("combat".to_string()),
                    },
                ),
            ]),
            is_world_ending: false,
            ending_labels_zh: BTreeMap::from([
                ("end_accord_signed".to_string(), "守望团补给盟约签署".to_string()),
                ("end_accord_armed_escort".to_string(), "铁血清道立威结盟".to_string()),
            ]),
        },
    );

    quests.push(QuestSpec {
        id: "q_companion_ash_vow".to_string(),
        title_zh: "同伴线：灰袍剑士的旧誓".to_string(),
        layer: QuestLayer::Quest,
        origin: ContentOrigin::FixedAuthored,
        series_id: None,
        arc_id: Some("arc_regional_society".to_string()),
        storyline_id: Some("sl_cinder_crown_main".to_string()),
        discovery: DiscoveryTriggerId::RumorOverhear.default_policy(),
        cooldown_hours: 0,
        min_delay_hours: 0,
        repeatable: false,
        scarce_unique: false,
        after_hook: None,
        prereq_quests: Vec::new(),
        prereq_endings: Vec::new(),
        start_stage: "stg_companion_hearth".to_string(),
        stages: vec![
            QuestStageSpec {
                id: "stg_companion_hearth".to_string(),
                kind: StageKind::Dialogue,
                next_stages: vec!["end_vow_sworn".to_string()],
                reward_id: None,
                spawn_followup_hook: None,
                faction_id: None,
                faction_delta: 0,
                unlock_flag: None,
            },
            QuestStageSpec {
                id: "end_vow_sworn".to_string(),
                kind: StageKind::Ending,
                next_stages: Vec::new(),
                reward_id: Some("rew_companion_vow".to_string()),
                spawn_followup_hook: None,
                faction_id: Some("polity_deepwell_wardens".to_string()),
                faction_delta: 8,
                unlock_flag: Some("flag_companion_lyra_sworn".to_string()),
            },
        ],
        declared_rewards: vec!["rew_companion_vow".to_string()],
        custom_asset_requests: Vec::new(),
        time_limit: None,
    });
    meta_map.insert(
        "q_companion_ash_vow".to_string(),
        QuestCatalogMeta {
            quest_id: "q_companion_ash_vow".to_string(),
            category: QuestCategory::CompanionArc,
            region_id: "region_ironthorn_marches".to_string(),
            faction_id: None,
            companion_id: Some("comp_lyra_ashward".to_string()),
            growth_tracks: vec![GrowthTrack::Combat, GrowthTrack::Diplomacy],
            summary_zh: "倾听同伴莱拉在灰烬边疆的往事并见证她重铸誓言之剑".to_string(),
            discovery_event_kinds: vec!["companion_talk".to_string(), "rumor_heard".to_string()],
            discovery_target_filter: Some("comp_lyra_ashward".to_string()),
            stage_event_rules: vec![StageEventRule {
                from_stage: "stg_companion_hearth".to_string(),
                event_kind: "companion_oath_completed".to_string(),
                target_match: None,
                to_stage: "end_vow_sworn".to_string(),
                route_label: Some("primary_companion_vow".to_string()),
                is_failure_transition: false,
            }],
            failure_consequence: None,
            reward_specs: BTreeMap::from([(
                "rew_companion_vow".to_string(),
                RewardPayoutSpec {
                    reward_id: "rew_companion_vow".to_string(),
                    gold: 50,
                    xp: 180,
                    items: vec![("ashward_oath_charm".to_string(), 1)],
                    faction_standing: BTreeMap::new(),
                    unlock_flags: vec!["flag_companion_lyra_sworn".to_string()],
                    growth_track: Some("combat".to_string()),
                },
            )]),
            is_world_ending: false,
            ending_labels_zh: BTreeMap::from([(
                "end_vow_sworn".to_string(),
                "同伴旧誓重燃".to_string(),
            )]),
        },
    );

    // Repeatable regional contract (cooldown 4 hours)
    quests.push(QuestSpec {
        id: "q_contract_frontier_patrol".to_string(),
        title_zh: "可重复委托：边疆哨路巡防".to_string(),
        layer: QuestLayer::Quest,
        origin: ContentOrigin::FixedAuthored,
        series_id: None,
        arc_id: Some("arc_regional_society".to_string()),
        storyline_id: Some("sl_cinder_crown_main".to_string()),
        discovery: DiscoveryTriggerId::BoardNotice.default_policy(),
        cooldown_hours: 4,
        min_delay_hours: 0,
        repeatable: true,
        scarce_unique: false,
        after_hook: None,
        prereq_quests: Vec::new(),
        prereq_endings: Vec::new(),
        start_stage: "stg_patrol_sweep".to_string(),
        stages: vec![
            QuestStageSpec {
                id: "stg_patrol_sweep".to_string(),
                kind: StageKind::Objective,
                next_stages: vec!["end_patrol_reported".to_string()],
                reward_id: None,
                spawn_followup_hook: None,
                faction_id: None,
                faction_delta: 0,
                unlock_flag: None,
            },
            QuestStageSpec {
                id: "end_patrol_reported".to_string(),
                kind: StageKind::Ending,
                next_stages: Vec::new(),
                reward_id: Some("rew_contract_patrol".to_string()),
                spawn_followup_hook: None,
                faction_id: Some("polity_cinder_crown".to_string()),
                faction_delta: 3,
                unlock_flag: None,
            },
        ],
        declared_rewards: vec!["rew_contract_patrol".to_string()],
        custom_asset_requests: Vec::new(),
        time_limit: None,
    });
    meta_map.insert(
        "q_contract_frontier_patrol".to_string(),
        QuestCatalogMeta {
            quest_id: "q_contract_frontier_patrol".to_string(),
            category: QuestCategory::RepeatableContract,
            region_id: "region_wilderness_frontier".to_string(),
            faction_id: Some("polity_cinder_crown".to_string()),
            companion_id: None,
            growth_tracks: vec![GrowthTrack::Combat, GrowthTrack::Exploration],
            summary_zh: "巡查边疆商道并驱离游荡掠食者，可按周期重复承接".to_string(),
            discovery_event_kinds: vec!["inspect_board".to_string(), "contract_board_open".to_string()],
            discovery_target_filter: None,
            stage_event_rules: vec![StageEventRule {
                from_stage: "stg_patrol_sweep".to_string(),
                event_kind: "patrol_report_submitted".to_string(),
                target_match: None,
                to_stage: "end_patrol_reported".to_string(),
                route_label: Some("primary_patrol".to_string()),
                is_failure_transition: false,
            }],
            failure_consequence: None,
            reward_specs: BTreeMap::from([(
                "rew_contract_patrol".to_string(),
                RewardPayoutSpec {
                    reward_id: "rew_contract_patrol".to_string(),
                    gold: 45,
                    xp: 90,
                    items: vec![("frontier_ration".to_string(), 2)],
                    faction_standing: BTreeMap::new(),
                    unlock_flags: Vec::new(),
                    growth_track: Some("combat".to_string()),
                },
            )]),
            is_world_ending: false,
            ending_labels_zh: BTreeMap::from([(
                "end_patrol_reported".to_string(),
                "边疆巡防结报".to_string(),
            )]),
        },
    );

    // Timed ecological event with expiry aftermath -> unlocks eco flood relief fallback
    quests.push(QuestSpec {
        id: "q_eco_ash_storm_sluice".to_string(),
        title_zh: "生态事件：灰暴泄洪闸急修".to_string(),
        layer: QuestLayer::Quest,
        origin: ContentOrigin::FixedAuthored,
        series_id: None,
        arc_id: Some("arc_regional_society".to_string()),
        storyline_id: Some("sl_cinder_crown_main".to_string()),
        discovery: DiscoveryTriggerId::EnvironmentalEvent.default_policy(),
        cooldown_hours: 0,
        min_delay_hours: 0,
        repeatable: false,
        scarce_unique: false,
        after_hook: None,
        prereq_quests: Vec::new(),
        prereq_endings: Vec::new(),
        start_stage: "stg_sluice_brace".to_string(),
        stages: vec![
            QuestStageSpec {
                id: "stg_sluice_brace".to_string(),
                kind: StageKind::Objective,
                next_stages: vec!["end_sluice_saved".to_string()],
                reward_id: None,
                spawn_followup_hook: None,
                faction_id: None,
                faction_delta: 0,
                unlock_flag: None,
            },
            QuestStageSpec {
                id: "end_sluice_saved".to_string(),
                kind: StageKind::Ending,
                next_stages: Vec::new(),
                reward_id: Some("rew_eco_sluice_saved".to_string()),
                spawn_followup_hook: None,
                faction_id: Some("polity_cinder_crown".to_string()),
                faction_delta: 10,
                unlock_flag: Some("flag_sluice_saved".to_string()),
            },
        ],
        declared_rewards: vec!["rew_eco_sluice_saved".to_string()],
        custom_asset_requests: Vec::new(),
        time_limit: Some(TimeLimitSpec {
            duration_ticks: Some(600),
            duration_hours: None,
            expired_aftermath: ExpiredAftermath {
                spawn_followup_hook: Some("hook_eco_flood_recovery".to_string()),
                faction_id: Some("polity_cinder_crown".to_string()),
                faction_delta: -5,
                price_delta_bps: 400,
                unlock_flag: Some("flag_sluice_flooded".to_string()),
            },
        }),
    });
    meta_map.insert(
        "q_eco_ash_storm_sluice".to_string(),
        QuestCatalogMeta {
            quest_id: "q_eco_ash_storm_sluice".to_string(),
            category: QuestCategory::EcologicalEvent,
            region_id: "capital_morningstar_dawncrest".to_string(),
            faction_id: Some("polity_cinder_crown".to_string()),
            companion_id: None,
            growth_tracks: vec![GrowthTrack::Stewardship, GrowthTrack::Crafting],
            summary_zh: "灰暴骤雨冲击渠首水闸，在汛峰抵达前加固泄洪闸门".to_string(),
            discovery_event_kinds: vec!["ecology_alert".to_string(), "ash_storm_started".to_string()],
            discovery_target_filter: None,
            stage_event_rules: vec![StageEventRule {
                from_stage: "stg_sluice_brace".to_string(),
                event_kind: "sluice_reinforced".to_string(),
                target_match: None,
                to_stage: "end_sluice_saved".to_string(),
                route_label: Some("primary_sluice_save".to_string()),
                is_failure_transition: false,
            }],
            failure_consequence: Some(FailureConsequenceSpec {
                reason_code: "sluice_breached".to_string(),
                faction_id: Some("polity_cinder_crown".to_string()),
                faction_delta: -5,
                spawn_followup_hook: Some("hook_eco_flood_recovery".to_string()),
                unlock_fallback_quest_id: Some("q_eco_flood_relief".to_string()),
                unlock_flag: Some("flag_sluice_flooded".to_string()),
            }),
            reward_specs: BTreeMap::from([(
                "rew_eco_sluice_saved".to_string(),
                RewardPayoutSpec {
                    reward_id: "rew_eco_sluice_saved".to_string(),
                    gold: 90,
                    xp: 180,
                    items: vec![("hydro_engineer_badge".to_string(), 1)],
                    faction_standing: BTreeMap::new(),
                    unlock_flags: vec!["flag_sluice_saved".to_string()],
                    growth_track: Some("stewardship".to_string()),
                },
            )]),
            is_world_ending: false,
            ending_labels_zh: BTreeMap::from([(
                "end_sluice_saved".to_string(),
                "泄洪闸抢修成功护住下渠".to_string(),
            )]),
        },
    );

    quests.push(QuestSpec {
        id: "q_eco_flood_relief".to_string(),
        title_zh: "生态善后：下渠灾后清淤赈济".to_string(),
        layer: QuestLayer::Quest,
        origin: ContentOrigin::FixedAuthored,
        series_id: None,
        arc_id: Some("arc_regional_society".to_string()),
        storyline_id: Some("sl_cinder_crown_main".to_string()),
        discovery: DiscoveryTriggerId::CourierFollowup.default_policy(),
        cooldown_hours: 0,
        min_delay_hours: 0,
        repeatable: false,
        scarce_unique: false,
        after_hook: Some("hook_eco_flood_recovery".to_string()),
        prereq_quests: Vec::new(),
        prereq_endings: Vec::new(),
        start_stage: "stg_flood_relief".to_string(),
        stages: vec![
            QuestStageSpec {
                id: "stg_flood_relief".to_string(),
                kind: StageKind::Objective,
                next_stages: vec!["end_flood_relieved".to_string()],
                reward_id: None,
                spawn_followup_hook: None,
                faction_id: None,
                faction_delta: 0,
                unlock_flag: None,
            },
            QuestStageSpec {
                id: "end_flood_relieved".to_string(),
                kind: StageKind::Ending,
                next_stages: Vec::new(),
                reward_id: Some("rew_eco_flood_relief".to_string()),
                spawn_followup_hook: None,
                faction_id: Some("polity_cinder_crown".to_string()),
                faction_delta: 6,
                unlock_flag: Some("flag_lower_canal_restored".to_string()),
            },
        ],
        declared_rewards: vec!["rew_eco_flood_relief".to_string()],
        custom_asset_requests: Vec::new(),
        time_limit: None,
    });
    meta_map.insert(
        "q_eco_flood_relief".to_string(),
        QuestCatalogMeta {
            quest_id: "q_eco_flood_relief".to_string(),
            category: QuestCategory::EcologicalEvent,
            region_id: "capital_morningstar_dawncrest".to_string(),
            faction_id: Some("polity_cinder_crown".to_string()),
            companion_id: None,
            growth_tracks: vec![GrowthTrack::Stewardship, GrowthTrack::Trade],
            summary_zh: "水闸失守后组织清淤与粮草补给，平复下渠物价与民心".to_string(),
            discovery_event_kinds: vec!["courier_arrival".to_string(), "ecology_alert".to_string()],
            discovery_target_filter: None,
            stage_event_rules: vec![StageEventRule {
                from_stage: "stg_flood_relief".to_string(),
                event_kind: "flood_relief_completed".to_string(),
                target_match: None,
                to_stage: "end_flood_relieved".to_string(),
                route_label: Some("alternate_disaster_recovery".to_string()),
                is_failure_transition: false,
            }],
            failure_consequence: None,
            reward_specs: BTreeMap::from([(
                "rew_eco_flood_relief".to_string(),
                RewardPayoutSpec {
                    reward_id: "rew_eco_flood_relief".to_string(),
                    gold: 70,
                    xp: 160,
                    items: vec![("canal_relief_writ".to_string(), 1)],
                    faction_standing: BTreeMap::new(),
                    unlock_flags: vec!["flag_lower_canal_restored".to_string()],
                    growth_track: Some("stewardship".to_string()),
                },
            )]),
            is_world_ending: false,
            ending_labels_zh: BTreeMap::from([(
                "end_flood_relieved".to_string(),
                "下渠清淤通流与粮价回稳".to_string(),
            )]),
        },
    );

    let procedural_generators = vec![
        ProceduralGeneratorSpec {
            id: "proc_frontier_bounty".to_string(),
            title_zh: "边境遗迹清剿委托".to_string(),
            origin: ContentOrigin::ProceduralGenerator,
            discovery_mode: DiscoveryTriggerId::BoardNotice,
            cooldown_hours: 4,
            max_concurrent: 2,
        },
        ProceduralGeneratorSpec {
            id: "proc_harbor_manifest_escort".to_string(),
            title_zh: "灰帆港商船护航委托".to_string(),
            origin: ContentOrigin::ProceduralGenerator,
            discovery_mode: DiscoveryTriggerId::CourierFollowup,
            cooldown_hours: 6,
            max_concurrent: 2,
        },
    ];

    let topology = StoryTopology {
        ticks_per_hour: DEFAULT_TICKS_PER_HOUR,
        storylines,
        arcs,
        series,
        quests,
        procedural_generators,
    };
    let registry = StoryAssetRegistry::strict(Vec::<String>::new());
    let compiled = compile_story(&topology, &registry).unwrap_or_else(|err| {
        panic!("built-in full-world quest topology must always compile: {err}");
    });
    QuestState::from_compiled_story(compiled, meta_map)
}
