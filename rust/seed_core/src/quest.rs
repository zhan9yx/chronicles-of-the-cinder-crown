//! Four-layer deterministic quest topology, trigger consumption, and deadline expiration.

use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use thiserror::Error;

/// Default vertical-slice quest identifier: helping the blacksmith draw water for quenching.
pub const VERTICAL_SLICE_QUEST_ID: &str = "quest_blacksmith_quench_water";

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

/// Errors produced by quest registration, transitions, or JSON import.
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
