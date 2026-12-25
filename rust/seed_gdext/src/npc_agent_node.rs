//! Godot `Node3D` wrapper exposing read-only runtime epoch/revision binding,
//! command envelope construction targeting `SeedRuntimeNode.submit`, and
//! deterministic NPC/creature ecology planning (`PersonalityProfile`, `HabitFlags`,
//! `EcologyPlanner`, `ActionVocabulary`). Never acts as a second authoritative ledger.

use godot::prelude::*;
use seed_core::action_vocab::ActionVocabulary;
use seed_core::ecology_ai::{EcologyContext, EcologyPlanner};
use seed_core::personality::{HabitFlags, PersonalityProfile};
use seed_core::serde_json::{self, Map, Value};

#[derive(GodotClass)]
#[class(base=Node3D)]
pub struct SeedNpcAgentNode {
    base: Base<Node3D>,
    actor_id: String,
    family_id: String,
    personality: PersonalityProfile,
    habits: HabitFlags,
    bound_epoch: u64,
    bound_revision: u64,
    nearby_food: bool,
    nearby_allies: u32,
    nearby_rivals: u32,
    nearby_loot: bool,
}

#[godot_api]
impl INode3D for SeedNpcAgentNode {
    fn init(base: Base<Node3D>) -> Self {
        Self {
            base,
            actor_id: "npc_default".to_string(),
            family_id: "humanoid".to_string(),
            personality: PersonalityProfile::default(),
            habits: HabitFlags::default(),
            bound_epoch: 0,
            bound_revision: 0,
            nearby_food: false,
            nearby_allies: 0,
            nearby_rivals: 0,
            nearby_loot: false,
        }
    }
}

#[godot_api]
impl SeedNpcAgentNode {
    // -------------------------------------------------------------------------
    // Blueprint 3.1 / 204B Read-Only Binding & Command Envelope Forwarding
    // -------------------------------------------------------------------------

    /// Bind this NPC agent projection node to the authoritative runtime epoch and revision.
    #[func]
    pub fn bind_runtime_epoch(&mut self, epoch: i64, rev: i64) -> bool {
        if epoch < 0 || rev < 0 {
            return false;
        }
        self.bound_epoch = epoch as u64;
        self.bound_revision = rev as u64;
        true
    }

    /// Return the bound authoritative runtime epoch.
    #[func]
    pub fn get_bound_epoch(&self) -> i64 {
        self.bound_epoch as i64
    }

    /// Return the bound authoritative runtime revision.
    #[func]
    pub fn get_bound_revision(&self) -> i64 {
        self.bound_revision as i64
    }

    /// Explicitly declare that this node is not an authoritative world writer.
    #[func]
    pub fn is_authoritative_writer(&self) -> bool {
        false
    }

    /// Build a canonical Command JSON envelope to forward to `SeedRuntimeNode.submit`.
    #[func]
    pub fn build_command_envelope_json(
        &self,
        command_id: GString,
        kind: GString,
        body_json: GString,
    ) -> GString {
        build_envelope_json(
            "SeedNpcAgentNode",
            self.bound_epoch,
            self.bound_revision,
            &command_id.to_string(),
            &kind.to_string(),
            &body_json.to_string(),
        )
    }

    // -------------------------------------------------------------------------
    // M1 Backwards-Compatible Ecology & Action Vocabulary Helpers
    // -------------------------------------------------------------------------

    /// Configure agent identity, species family, and primary personality axes.
    #[func]
    pub fn configure_agent(
        &mut self,
        actor_id: GString,
        family_id: GString,
        aggression: f32,
        curiosity: f32,
        sociability: f32,
        intelligence: f32,
    ) {
        self.actor_id = actor_id.to_string();
        self.family_id = family_id.to_string();
        self.personality = PersonalityProfile::new(
            aggression,
            curiosity,
            sociability,
            self.personality.courage,
            self.personality.greed,
            self.personality.loyalty,
            intelligence,
        );
    }

    /// Update live local perception stimuli consumed by `decide_ecology_json`.
    #[func]
    pub fn set_local_stimuli(
        &mut self,
        nearby_food: bool,
        nearby_allies: i64,
        nearby_rivals: i64,
        nearby_loot: bool,
    ) {
        self.nearby_food = nearby_food;
        self.nearby_allies = nearby_allies.clamp(0, u32::MAX as i64) as u32;
        self.nearby_rivals = nearby_rivals.clamp(0, u32::MAX as i64) as u32;
        self.nearby_loot = nearby_loot;
    }

    /// Reset cached local perception stimuli back to empty defaults.
    #[func]
    pub fn clear_local_stimuli(&mut self) {
        self.nearby_food = false;
        self.nearby_allies = 0;
        self.nearby_rivals = 0;
        self.nearby_loot = false;
    }

    /// Return current cached local perception stimuli serialized as JSON.
    #[func]
    pub fn get_local_stimuli_json(&self) -> GString {
        let mut obj = Map::new();
        obj.insert("nearby_food".to_string(), Value::Bool(self.nearby_food));
        obj.insert(
            "nearby_allies".to_string(),
            Value::from(self.nearby_allies as u64),
        );
        obj.insert(
            "nearby_rivals".to_string(),
            Value::from(self.nearby_rivals as u64),
        );
        obj.insert("nearby_loot".to_string(), Value::Bool(self.nearby_loot));
        let json = Value::Object(obj).to_string();
        GString::from(json.as_str())
    }

    /// Evaluate the deterministic non-combat ecology utility planner using the
    /// agent's stateful local stimuli and return the resulting `EcologyDecision`
    /// serialized as JSON. Preserves the legacy M1 parameter signature.
    #[allow(clippy::too_many_arguments)]
    #[func]
    pub fn decide_ecology_json(
        &self,
        tick: i64,
        day_phase01: f32,
        is_raining: bool,
        nearby_fire: bool,
        hunger01: f32,
        thirst01: f32,
        threat01: f32,
    ) -> GString {
        let ctx = EcologyContext {
            tick: tick.max(0) as u64,
            day_phase01,
            is_raining,
            nearby_fire,
            hunger01,
            thirst01,
            threat_level01: threat01,
            nearby_food: self.nearby_food,
            nearby_allies: self.nearby_allies,
            nearby_rivals: self.nearby_rivals,
            nearby_loot: self.nearby_loot,
        };
        let decision = EcologyPlanner::decide(
            &self.actor_id,
            &self.personality,
            &self.habits,
            &ctx,
            None,
        );
        match serde_json::to_string(&decision) {
            Ok(json) => GString::from(json.as_str()),
            Err(err) => {
                godot_error!("SeedNpcAgentNode::decide_ecology_json failed: {}", err);
                GString::from("{}")
            }
        }
    }

    /// Update live local perception stimuli and evaluate one deterministic
    /// ecology planning step in a single call, returning the `EcologyDecision` JSON.
    #[allow(clippy::too_many_arguments)]
    #[func]
    pub fn step_agent_with_stimuli(
        &mut self,
        tick: i64,
        day_phase01: f32,
        is_raining: bool,
        nearby_fire: bool,
        hunger01: f32,
        thirst01: f32,
        threat01: f32,
        nearby_food: bool,
        nearby_allies: i64,
        nearby_rivals: i64,
        nearby_loot: bool,
    ) -> GString {
        self.set_local_stimuli(nearby_food, nearby_allies, nearby_rivals, nearby_loot);
        self.decide_ecology_json(
            tick,
            day_phase01,
            is_raining,
            nearby_fire,
            hunger01,
            thirst01,
            threat01,
        )
    }

    /// Resolve a semantic activity token into a deterministic `ActionCue` JSON payload.
    #[func]
    pub fn resolve_action_cue_json(&self, activity: GString, seed: i64) -> GString {
        let cue = ActionVocabulary::resolve_activity(
            &self.family_id,
            &activity.to_string(),
            seed as u64,
        );
        match serde_json::to_string(&cue) {
            Ok(json) => GString::from(json.as_str()),
            Err(err) => {
                godot_error!("SeedNpcAgentNode::resolve_action_cue_json failed: {}", err);
                GString::from("{}")
            }
        }
    }
}

fn build_envelope_json(
    source_node: &str,
    bound_epoch: u64,
    bound_rev: u64,
    command_id: &str,
    kind: &str,
    body_json: &str,
) -> GString {
    let cid = command_id.trim();
    let k = kind.trim();
    if cid.is_empty() || k.is_empty() {
        let mut err = Map::new();
        err.insert("ok".to_string(), Value::Bool(false));
        err.insert("code".to_string(), Value::String("invalid_schema".to_string()));
        err.insert(
            "error".to_string(),
            Value::String("command_id and kind must be non-empty".to_string()),
        );
        let json = Value::Object(err).to_string();
        return GString::from(json.as_str());
    }
    let body_val: Value = if body_json.trim().is_empty() {
        Value::Object(Map::new())
    } else {
        match serde_json::from_str(body_json) {
            Ok(v) => v,
            Err(parse_err) => {
                let mut err = Map::new();
                err.insert("ok".to_string(), Value::Bool(false));
                err.insert("code".to_string(), Value::String("invalid_schema".to_string()));
                err.insert(
                    "error".to_string(),
                    Value::String(format!("invalid body_json: {parse_err}")),
                );
                let json = Value::Object(err).to_string();
                return GString::from(json.as_str());
            }
        }
    };

    let mut scope = Map::new();
    scope.insert("epoch".to_string(), Value::from(bound_epoch));

    let mut env = Map::new();
    env.insert("v".to_string(), Value::from(1_u64));
    env.insert("scope".to_string(), Value::Object(scope));
    env.insert("commandId".to_string(), Value::String(cid.to_string()));
    env.insert("expectedRev".to_string(), Value::from(bound_rev));
    env.insert("kind".to_string(), Value::String(k.to_string()));
    env.insert(
        "sourceNode".to_string(),
        Value::String(source_node.to_string()),
    );
    env.insert("body".to_string(), body_val);

    let json = Value::Object(env).to_string();
    GString::from(json.as_str())
}
