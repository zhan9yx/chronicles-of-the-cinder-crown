//! Four-layer deterministic quest topology, trigger consumption, and deadline expiration.

use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
use thiserror::Error;

/// Default vertical-slice quest identifier: helping the blacksmith draw water for quenching.
pub const VERTICAL_SLICE_QUEST_ID: &str = "quest_blacksmith_quench_water";

/// Canonical quest IDs migrated from the legacy 3-quest Godot main-entry scaffold
/// into standard data-driven graph nodes (M3-06).
pub const LEGACY_STARTER_HYDRO_MILL_ID: &str = "q_hydro_mill";
pub const LEGACY_STARTER_CAPITAL_TOUR_ID: &str = "q_capital_tour";
pub const LEGACY_STARTER_WILDS_HUNT_ID: &str = "q_wilds_hunt";
pub const LEGACY_GODOT_STARTER_QUEST_IDS: [&str; 3] = [
    LEGACY_STARTER_HYDRO_MILL_ID,
    LEGACY_STARTER_CAPITAL_TOUR_ID,
    LEGACY_STARTER_WILDS_HUNT_ID,
];

/// High-level narrative/gameplay domain classification for unified quest nodes.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum QuestCategory {
    MainStoryline,
    RegionalSide,
    FactionArc,
    CompanionArc,
    RepeatableContract,
    EcologicalEvent,
    StarterGuide,
}

/// Multi-track player progression routes supported by unified quests (Astra 5.1).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum GrowthTrack {
    Combat,
    Crafting,
    Trade,
    Exploration,
    Diplomacy,
    Stewardship,
}

/// Unified player-facing lifecycle status across discovery, active play, failure, and expiry.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum QuestLifecycleStatus {
    Hidden,
    Lead,
    Offered,
    Active,
    Completed,
    Failed,
    Expired,
    Declined,
}

/// Four-layer quest hierarchy from atomic quest to overarching storyline.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum QuestLayer {
    Quest,
    Series,
    Arc,
    Storyline,
}

/// Eight categories of triggers that can advance or complete a quest node.
#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum QuestTriggerKind {
    TalkNpc,
    EnterRegion,
    CollectItem,
    DefeatTarget,
    CraftItem,
    TimeElapsed,
    WorldEvent,
    Custom(String),
}

/// Six-state deterministic lifecycle for every quest node.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum QuestState {
    Locked,
    Available,
    Active,
    Completed,
    Failed,
    Expired,
}

/// Eight verbatim discovery trigger IDs mirrored from `QuestDiscovery.js`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum DiscoveryTriggerId {
    BoardNotice,
    RumorOverhear,
    NpcHail,
    ObjectInspect,
    AmbushEncounter,
    EnvironmentalEvent,
    HiddenUniqueTrigger,
    CourierFollowup,
}

impl DiscoveryTriggerId {
    /// All eight canonical discovery trigger IDs in `QuestDiscovery.js` order.
    pub const ALL: [DiscoveryTriggerId; 8] = [
        DiscoveryTriggerId::BoardNotice,
        DiscoveryTriggerId::RumorOverhear,
        DiscoveryTriggerId::NpcHail,
        DiscoveryTriggerId::ObjectInspect,
        DiscoveryTriggerId::AmbushEncounter,
        DiscoveryTriggerId::EnvironmentalEvent,
        DiscoveryTriggerId::HiddenUniqueTrigger,
        DiscoveryTriggerId::CourierFollowup,
    ];

    /// Canonical snake_case trigger identifier string.
    pub fn as_id(self) -> &'static str {
        match self {
            DiscoveryTriggerId::BoardNotice => "board_notice",
            DiscoveryTriggerId::RumorOverhear => "rumor_overhear",
            DiscoveryTriggerId::NpcHail => "npc_hail",
            DiscoveryTriggerId::ObjectInspect => "object_inspect",
            DiscoveryTriggerId::AmbushEncounter => "ambush_encounter",
            DiscoveryTriggerId::EnvironmentalEvent => "environmental_event",
            DiscoveryTriggerId::HiddenUniqueTrigger => "hidden_unique_trigger",
            DiscoveryTriggerId::CourierFollowup => "courier_followup",
        }
    }

    /// Parse a canonical snake_case trigger identifier string.
    pub fn from_id(id: &str) -> Option<Self> {
        match id {
            "board_notice" => Some(DiscoveryTriggerId::BoardNotice),
            "rumor_overhear" => Some(DiscoveryTriggerId::RumorOverhear),
            "npc_hail" => Some(DiscoveryTriggerId::NpcHail),
            "object_inspect" => Some(DiscoveryTriggerId::ObjectInspect),
            "ambush_encounter" => Some(DiscoveryTriggerId::AmbushEncounter),
            "environmental_event" => Some(DiscoveryTriggerId::EnvironmentalEvent),
            "hidden_unique_trigger" => Some(DiscoveryTriggerId::HiddenUniqueTrigger),
            "courier_followup" => Some(DiscoveryTriggerId::CourierFollowup),
            _ => None,
        }
    }

    /// Default discovery policy matching `QuestDiscovery.js` `DISCOVERY_DEFAULTS`.
    pub fn default_policy(self) -> DiscoveryPolicy {
        match self {
            DiscoveryTriggerId::BoardNotice => DiscoveryPolicy {
                mode: self,
                initial_status: DiscoveryStatus::Offered,
                guidance_mode: GuidanceMode::ExactAnchor,
                can_decline: true,
                reoffer_hours: None,
            },
            DiscoveryTriggerId::RumorOverhear | DiscoveryTriggerId::ObjectInspect => {
                DiscoveryPolicy {
                    mode: self,
                    initial_status: DiscoveryStatus::Lead,
                    guidance_mode: GuidanceMode::RegionHint,
                    can_decline: false,
                    reoffer_hours: None,
                }
            }
            DiscoveryTriggerId::NpcHail | DiscoveryTriggerId::CourierFollowup => DiscoveryPolicy {
                mode: self,
                initial_status: DiscoveryStatus::Offered,
                guidance_mode: GuidanceMode::RegionHint,
                can_decline: true,
                reoffer_hours: None,
            },
            DiscoveryTriggerId::AmbushEncounter | DiscoveryTriggerId::EnvironmentalEvent => {
                DiscoveryPolicy {
                    mode: self,
                    initial_status: DiscoveryStatus::Active,
                    guidance_mode: GuidanceMode::RegionHint,
                    can_decline: false,
                    reoffer_hours: None,
                }
            }
            DiscoveryTriggerId::HiddenUniqueTrigger => DiscoveryPolicy {
                mode: self,
                initial_status: DiscoveryStatus::Active,
                guidance_mode: GuidanceMode::FuzzyMystery,
                can_decline: false,
                reoffer_hours: None,
            },
        }
    }
}

/// Discovery and acquisition status for story-graph quests.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum DiscoveryStatus {
    Hidden,
    Lead,
    Offered,
    Active,
    Declined,
    Completed,
    Expired,
}

/// Map / HUD guidance precision mode from `QuestDiscovery.js`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum GuidanceMode {
    ExactAnchor,
    RegionHint,
    FuzzyMystery,
}

/// Policy describing how a quest enters the player's journal and whether it can be declined.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct DiscoveryPolicy {
    pub mode: DiscoveryTriggerId,
    pub initial_status: DiscoveryStatus,
    pub guidance_mode: GuidanceMode,
    pub can_decline: bool,
    #[serde(default)]
    pub reoffer_hours: Option<u32>,
}

/// Separation between fixed authored content and reusable procedural quest generators.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ContentOrigin {
    FixedAuthored,
    ProceduralGenerator,
}

/// Errors produced by quest registration, transitions, reward claims, or JSON import.
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum QuestError {
    #[error("quest id must not be empty")]
    EmptyQuestId,
    #[error("quest '{0}' is already registered")]
    DuplicateQuest(String),
    #[error("quest '{0}' not found")]
    QuestNotFound(String),
    #[error("invalid quest state transition for '{quest_id}': {from:?} -> {to:?}")]
    InvalidTransition {
        quest_id: String,
        from: QuestState,
        to: QuestState,
    },
    #[error("quest '{quest_id}' requires completed prerequisite '{prerequisite_id}'")]
    PrerequisiteNotMet {
        quest_id: String,
        prerequisite_id: String,
    },
    #[error("failed to parse quest json: {0}")]
    InvalidJson(String),
    #[error("reward '{0}' has already been claimed")]
    AlreadyClaimed(String),
    #[error("story graph error: {0}")]
    GraphError(String),
    #[error("invalid quest event payload: {0}")]
    InvalidEventPayload(String),
    #[error("quest '{quest_id}' is on cooldown until tick {ready_at_tick}")]
    CooldownActive {
        quest_id: String,
        ready_at_tick: u64,
    },
}

/// Single node in the four-layer quest topology.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct QuestNode {
    pub id: String,
    pub layer: QuestLayer,
    pub title_zh: String,
    #[serde(default)]
    pub parent_id: Option<String>,
    pub trigger: QuestTriggerKind,
    #[serde(default)]
    pub trigger_target: String,
    pub state: QuestState,
    #[serde(default)]
    pub deadline_tick: Option<u64>,
    #[serde(default)]
    pub timeout_consequence: Option<String>,
    #[serde(default)]
    pub prerequisites: Vec<String>,
}

/// Event consumed by [`QuestEngine::consume_event`] to advance active quests.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct QuestTriggerEvent {
    pub kind: QuestTriggerKind,
    pub target: String,
    pub tick: u64,
}

/// Record emitted when a quest node expires past its `deadline_tick`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct QuestTimeoutOutcome {
    pub quest_id: String,
    pub expired_at_tick: u64,
    pub consequence: Option<String>,
}

/// Deterministic four-layer quest engine.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct QuestEngine {
    nodes: BTreeMap<String, QuestNode>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    tracked_quest_id: Option<String>,
    #[serde(default, skip_serializing_if = "BTreeSet::is_empty")]
    claimed_rewards: BTreeSet<String>,
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    recorded_endings: BTreeMap<String, String>,
}

impl Default for QuestEngine {
    fn default() -> Self {
        Self::with_vertical_slice_defaults()
    }
}

impl QuestEngine {
    /// Create an empty quest engine with no registered nodes.
    pub fn new() -> Self {
        Self {
            nodes: BTreeMap::new(),
            tracked_quest_id: None,
            claimed_rewards: BTreeSet::new(),
            recorded_endings: BTreeMap::new(),
        }
    }

    /// Create a quest engine pre-populated with the vertical-slice blacksmith quench quest chain.
    pub fn with_vertical_slice_defaults() -> Self {
        let mut engine = Self::new();

        let storyline = QuestNode {
            id: "storyline_cinder_gate".to_string(),
            layer: QuestLayer::Storyline,
            title_zh: "烬冠之门：炉火与渠水".to_string(),
            parent_id: None,
            trigger: QuestTriggerKind::WorldEvent,
            trigger_target: "cinder_gate_awakened".to_string(),
            state: QuestState::Active,
            deadline_tick: None,
            timeout_consequence: None,
            prerequisites: Vec::new(),
        };

        let arc = QuestNode {
            id: "arc_forge_quarter".to_string(),
            layer: QuestLayer::Arc,
            title_zh: "锻造坊的燃眉之急".to_string(),
            parent_id: Some("storyline_cinder_gate".to_string()),
            trigger: QuestTriggerKind::WorldEvent,
            trigger_target: "forge_quarter_stabilized".to_string(),
            state: QuestState::Active,
            deadline_tick: None,
            timeout_consequence: None,
            prerequisites: Vec::new(),
        };

        let series = QuestNode {
            id: "series_blacksmith_hearth".to_string(),
            layer: QuestLayer::Series,
            title_zh: "老铁匠的石槽淬火".to_string(),
            parent_id: Some("arc_forge_quarter".to_string()),
            trigger: QuestTriggerKind::WorldEvent,
            trigger_target: "blacksmith_trough_restored".to_string(),
            state: QuestState::Active,
            deadline_tick: None,
            timeout_consequence: None,
            prerequisites: Vec::new(),
        };

        let vertical_slice_quest = QuestNode {
            id: VERTICAL_SLICE_QUEST_ID.to_string(),
            layer: QuestLayer::Quest,
            title_zh: "接取石槽水样助铁匠淬火".to_string(),
            parent_id: Some("series_blacksmith_hearth".to_string()),
            trigger: QuestTriggerKind::CollectItem,
            trigger_target: "stone_trough_water_sample".to_string(),
            state: QuestState::Available,
            deadline_tick: Some(48_000),
            timeout_consequence: Some("blacksmith_forge_cooled_down".to_string()),
            prerequisites: Vec::new(),
        };

        let _ = engine.register_quest(storyline);
        let _ = engine.register_quest(arc);
        let _ = engine.register_quest(series);
        let _ = engine.register_quest(vertical_slice_quest);
        engine
    }

    /// Register a single quest node. Rejects empty or duplicate quest IDs.
    pub fn register_quest(&mut self, node: QuestNode) -> Result<(), QuestError> {
        if node.id.trim().is_empty() {
            return Err(QuestError::EmptyQuestId);
        }
        if self.nodes.contains_key(&node.id) {
            return Err(QuestError::DuplicateQuest(node.id));
        }
        self.nodes.insert(node.id.clone(), node);
        Ok(())
    }

    /// Import one quest node (JSON object) or a list of quest nodes (JSON array).
    /// Returns the number of newly registered nodes.
    pub fn import_from_json_str(&mut self, json: &str) -> Result<usize, QuestError> {
        let value: serde_json::Value = serde_json::from_str(json)
            .map_err(|err| QuestError::InvalidJson(err.to_string()))?;

        let imported: Vec<QuestNode> = match value {
            serde_json::Value::Array(_) => serde_json::from_value(value)
                .map_err(|err| QuestError::InvalidJson(err.to_string()))?,
            serde_json::Value::Object(_) => {
                let single: QuestNode = serde_json::from_value(value)
                    .map_err(|err| QuestError::InvalidJson(err.to_string()))?;
                vec![single]
            }
            _ => {
                return Err(QuestError::InvalidJson(
                    "expected a quest object or array of quest objects".to_string(),
                ));
            }
        };

        // Validate batch before mutating state so failed imports remain atomic.
        let mut seen = BTreeMap::new();
        for node in &imported {
            if node.id.trim().is_empty() {
                return Err(QuestError::EmptyQuestId);
            }
            if self.nodes.contains_key(&node.id) || seen.contains_key(&node.id) {
                return Err(QuestError::DuplicateQuest(node.id.clone()));
            }
            seen.insert(node.id.clone(), ());
        }

        let count = imported.len();
        for node in imported {
            self.nodes.insert(node.id.clone(), node);
        }
        Ok(count)
    }

    /// Look up a quest node by ID.
    pub fn get_quest(&self, quest_id: &str) -> Option<&QuestNode> {
        self.nodes.get(quest_id)
    }

    /// Inspect all registered quest nodes in deterministic ID order.
    pub fn all_quests(&self) -> &BTreeMap<String, QuestNode> {
        &self.nodes
    }

    /// Transition an `Available` quest to `Active` after verifying all prerequisites.
    pub fn accept_quest(&mut self, quest_id: &str) -> Result<&QuestNode, QuestError> {
        let (state, prerequisites) = {
            let node = self
                .nodes
                .get(quest_id)
                .ok_or_else(|| QuestError::QuestNotFound(quest_id.to_string()))?;
            (node.state, node.prerequisites.clone())
        };

        if state != QuestState::Available {
            return Err(QuestError::InvalidTransition {
                quest_id: quest_id.to_string(),
                from: state,
                to: QuestState::Active,
            });
        }

        for prereq_id in &prerequisites {
            let satisfied = self
                .nodes
                .get(prereq_id)
                .map(|n| n.state == QuestState::Completed)
                .unwrap_or(false);
            if !satisfied {
                return Err(QuestError::PrerequisiteNotMet {
                    quest_id: quest_id.to_string(),
                    prerequisite_id: prereq_id.clone(),
                });
            }
        }

        let node = self
            .nodes
            .get_mut(quest_id)
            .ok_or_else(|| QuestError::QuestNotFound(quest_id.to_string()))?;
        node.state = QuestState::Active;
        Ok(node)
    }

    /// Transition an `Active` quest to `Failed`.
    pub fn fail_quest(&mut self, quest_id: &str) -> Result<&QuestNode, QuestError> {
        let node = self
            .nodes
            .get_mut(quest_id)
            .ok_or_else(|| QuestError::QuestNotFound(quest_id.to_string()))?;

        if node.state != QuestState::Active {
            return Err(QuestError::InvalidTransition {
                quest_id: quest_id.to_string(),
                from: node.state,
                to: QuestState::Failed,
            });
        }

        node.state = QuestState::Failed;
        Ok(node)
    }

    /// Consume a trigger event, completing matching `Active` quests and unlocking
    /// any `Locked` quests whose prerequisites are now satisfied.
    /// Returns the deterministically sorted list of quest IDs completed by this event.
    pub fn consume_event(&mut self, event: &QuestTriggerEvent) -> Vec<String> {
        let mut completed_ids = Vec::new();

        for node in self.nodes.values_mut() {
            if node.state != QuestState::Active {
                continue;
            }
            if node.trigger != event.kind {
                continue;
            }
            if !node.trigger_target.is_empty() && node.trigger_target != event.target {
                continue;
            }
            node.state = QuestState::Completed;
            completed_ids.push(node.id.clone());
        }

        if !completed_ids.is_empty() {
            self.unlock_ready_quests();
        }

        completed_ids
    }

    /// Expire any `Available` or `Active` quests whose `deadline_tick <= now_tick`.
    pub fn step_deadlines(&mut self, now_tick: u64) -> Vec<QuestTimeoutOutcome> {
        let mut outcomes = Vec::new();

        for node in self.nodes.values_mut() {
            if node.state != QuestState::Active && node.state != QuestState::Available {
                continue;
            }
            if let Some(deadline) = node.deadline_tick {
                if now_tick >= deadline {
                    node.state = QuestState::Expired;
                    outcomes.push(QuestTimeoutOutcome {
                        quest_id: node.id.clone(),
                        expired_at_tick: now_tick,
                        consequence: node.timeout_consequence.clone(),
                    });
                }
            }
        }

        outcomes
    }

    /// Return all currently `Active` quest nodes in deterministic ID order.
    pub fn active_quests(&self) -> Vec<&QuestNode> {
        self.nodes
            .values()
            .filter(|node| node.state == QuestState::Active)
            .collect()
    }

    /// Pin/track a registered quest in HUD view state without altering its lifecycle state.
    pub fn track_quest(&mut self, quest_id: &str) -> Result<(), QuestError> {
        if !self.nodes.contains_key(quest_id) {
            return Err(QuestError::QuestNotFound(quest_id.to_string()));
        }
        self.tracked_quest_id = Some(quest_id.to_string());
        Ok(())
    }

    /// Clear the currently tracked quest from view state.
    pub fn untrack_quest(&mut self) {
        self.tracked_quest_id = None;
    }

    /// Return the currently tracked quest ID, if any.
    pub fn tracked_quest(&self) -> Option<&str> {
        self.tracked_quest_id.as_deref()
    }

    /// Claim a unique reward key once; rejects duplicate claims with [`QuestError::AlreadyClaimed`].
    pub fn claim_unique_reward(&mut self, reward_key: &str) -> Result<(), QuestError> {
        let trimmed = reward_key.trim();
        if trimmed.is_empty() {
            return Err(QuestError::EmptyQuestId);
        }
        if !self.claimed_rewards.insert(trimmed.to_string()) {
            return Err(QuestError::AlreadyClaimed(trimmed.to_string()));
        }
        Ok(())
    }

    /// Check whether a unique reward key has already been claimed.
    pub fn has_claimed_reward(&self, reward_key: &str) -> bool {
        self.claimed_rewards.contains(reward_key)
    }

    /// Record the resolved ending identifier for a registered quest.
    pub fn record_ending(&mut self, quest_id: &str, ending_id: &str) -> Result<(), QuestError> {
        if !self.nodes.contains_key(quest_id) {
            return Err(QuestError::QuestNotFound(quest_id.to_string()));
        }
        self.recorded_endings
            .insert(quest_id.to_string(), ending_id.to_string());
        Ok(())
    }

    /// Look up the recorded ending identifier for a quest, if any.
    pub fn ending_for(&self, quest_id: &str) -> Option<&str> {
        self.recorded_endings.get(quest_id).map(String::as_str)
    }

    fn unlock_ready_quests(&mut self) {
        let unlockable: Vec<String> = self
            .nodes
            .values()
            .filter(|node| node.state == QuestState::Locked)
            .filter(|node| {
                node.prerequisites.iter().all(|prereq_id| {
                    self.nodes
                        .get(prereq_id)
                        .map(|prereq| prereq.state == QuestState::Completed)
                        .unwrap_or(false)
                })
            })
            .map(|node| node.id.clone())
            .collect();

        for id in unlockable {
            if let Some(node) = self.nodes.get_mut(&id) {
                node.state = QuestState::Available;
            }
        }
    }
}
