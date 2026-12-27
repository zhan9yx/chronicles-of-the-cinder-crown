//! Godot `Node3D` wrapper exposing read-only runtime epoch/revision binding,
//! command envelope construction targeting `SeedRuntimeNode.submit`, and
//! deterministic NPC/creature ecology planning (`PersonalityProfile`, `HabitFlags`,
//! `EcologyPlanner`, `ActionVocabulary`). Never acts as a second authoritative ledger.

use godot::prelude::*;
use seed_core::action_vocab::ActionVocabulary;
use seed_core::ecology_ai::{
    species_ai_doctrine, CampLifeContext, CampRole, EcologyContext, EcologyPlanner,
    WildMonsterContext, WildMonsterSpecies,
};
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

    /// Evaluate BotW-style camp-life intent, startled wake, alarm emission, and canonical
    /// `ActionCue` from a JSON payload (supporting full `CampLifeContext` JSON or flat
    /// snake_case Godot dictionaries).
    #[func]
    pub fn decide_camp_life_json(&self, context_json: GString) -> GString {
        let raw = context_json.to_string();
        let ctx = parse_camp_life_context(&raw, &self.family_id, self);
        let decision = EcologyPlanner::decide_camp_life(
            &self.actor_id,
            &self.personality,
            &self.habits,
            &ctx,
            None,
        );
        let mut obj = Map::new();
        obj.insert("ok".to_string(), Value::Bool(true));
        obj.insert("actor_id".to_string(), Value::String(decision.actor_id));
        obj.insert("tick".to_string(), Value::from(decision.tick));
        obj.insert(
            "intent".to_string(),
            Value::String(decision.intent.as_str().to_string()),
        );
        obj.insert("score".to_string(), Value::from(decision.score));
        obj.insert(
            "action_cue".to_string(),
            serde_json::to_value(&decision.action_cue).unwrap_or(Value::Null),
        );
        obj.insert(
            "camp_alert_emission".to_string(),
            Value::from(decision.camp_alert_emission),
        );
        obj.insert(
            "startled_wake".to_string(),
            Value::Bool(decision.startled_wake),
        );
        obj.insert(
            "reason_tags".to_string(),
            Value::Array(
                decision
                    .reason_tags
                    .into_iter()
                    .map(Value::String)
                    .collect(),
            ),
        );
        let json = Value::Object(obj).to_string();
        GString::from(json.as_str())
    }

    /// Resolve any species ID, catalog entry ID, or camp archetype into its canonical
    /// snake_case doctrine ID across all 35 monster species (empty string if unknown).
    #[func]
    pub fn resolve_species_doctrine_id(&self, raw_id: GString) -> GString {
        let raw = raw_id.to_string();
        match WildMonsterSpecies::from_id(&raw) {
            Some(sp) => GString::from(sp.as_str()),
            None => GString::from(""),
        }
    }

    /// Return the authoritative `SpeciesAiDoctrine` JSON for any of the 35 monster species
    /// (including `signal_clip`, `engage_clip`, `retreat_clip`, and `parley_ransom`).
    #[func]
    pub fn species_ai_doctrine_json(&self, species_id: GString) -> GString {
        let raw = species_id.to_string();
        let key = if raw.trim().is_empty() {
            self.family_id.as_str()
        } else {
            raw.as_str()
        };
        let Some(species) = WildMonsterSpecies::from_id(key) else {
            return GString::from("{\"ok\":false,\"species_id\":\"\"}");
        };
        let doc = species_ai_doctrine(species);
        let mut obj = Map::new();
        obj.insert("ok".to_string(), Value::Bool(true));
        obj.insert(
            "species_id".to_string(),
            Value::String(doc.species.as_str().to_string()),
        );
        obj.insert(
            "social".to_string(),
            Value::String(doc.social.as_str().to_string()),
        );
        obj.insert(
            "circadian".to_string(),
            Value::String(doc.circadian.as_str().to_string()),
        );
        obj.insert("fearless".to_string(), Value::Bool(doc.fearless));
        obj.insert("needs_food".to_string(), Value::Bool(doc.needs_food));
        obj.insert("needs_sleep".to_string(), Value::Bool(doc.needs_sleep));
        obj.insert("combat_style".to_string(), Value::String(doc.combat_style));
        obj.insert(
            "preferred_role".to_string(),
            Value::String(doc.preferred_role),
        );
        obj.insert("primary_clip".to_string(), Value::String(doc.primary_clip));
        obj.insert(
            "secondary_clip".to_string(),
            Value::String(doc.secondary_clip),
        );
        obj.insert(
            "fallback_clip".to_string(),
            Value::String(doc.fallback_clip),
        );
        obj.insert("signal_clip".to_string(), Value::String(doc.signal_clip));
        obj.insert("engage_clip".to_string(), Value::String(doc.engage_clip));
        obj.insert("retreat_clip".to_string(), Value::String(doc.retreat_clip));
        obj.insert("parley_ransom".to_string(), Value::Bool(doc.parley_ransom));
        obj.insert("alert_radius_m".to_string(), Value::from(doc.alert_radius_m));
        obj.insert(
            "split_hp_threshold".to_string(),
            Value::from(doc.split_hp_threshold),
        );
        obj.insert(
            "regen_hp_threshold".to_string(),
            Value::from(doc.regen_hp_threshold),
        );
        obj.insert(
            "fire_blocks_regen_sec".to_string(),
            Value::from(doc.fire_blocks_regen_sec),
        );
        obj.insert(
            "swarm_courage_min".to_string(),
            Value::from(doc.swarm_courage_min),
        );
        obj.insert("aversion_fire".to_string(), Value::Bool(doc.aversion_fire));
        obj.insert(
            "aversion_light".to_string(),
            Value::Bool(doc.aversion_light),
        );
        obj.insert("aversion_salt".to_string(), Value::Bool(doc.aversion_salt));
        let json = Value::Object(obj).to_string();
        GString::from(json.as_str())
    }

    /// Evaluate the authoritative 35-species monster AI doctrine in Rust `seed_core` and return
    /// deterministic behavior, clip, fallback clip, habit, tactical flags, and canonical `ActionCue`.
    #[func]
    pub fn decide_species_behavior_json(
        &self,
        species_id: GString,
        context_json: GString,
    ) -> GString {
        let raw_sp = species_id.to_string();
        let lookup = if raw_sp.trim().is_empty() {
            self.family_id.as_str()
        } else {
            raw_sp.as_str()
        };
        let Some(species) = WildMonsterSpecies::from_id(lookup) else {
            return GString::from("{\"ok\":false,\"species_id\":\"\",\"behavior\":\"none\"}");
        };
        let ctx = parse_wild_monster_context(&context_json.to_string());
        let dec = EcologyPlanner::decide_species_behavior(&self.actor_id, species, &ctx, None);
        let mut obj = Map::new();
        obj.insert("ok".to_string(), Value::Bool(true));
        obj.insert(
            "species_id".to_string(),
            Value::String(dec.species.as_str().to_string()),
        );
        obj.insert(
            "behavior".to_string(),
            Value::String(dec.behavior.as_str().to_string()),
        );
        obj.insert("clip".to_string(), Value::String(dec.clip));
        obj.insert(
            "fallback_clip".to_string(),
            Value::String(dec.fallback_clip),
        );
        obj.insert("habit".to_string(), Value::String(dec.habit));
        obj.insert(
            "action_cue".to_string(),
            serde_json::to_value(&dec.action_cue).unwrap_or(Value::Null),
        );
        obj.insert("alert_radius_m".to_string(), Value::from(dec.alert_radius_m));
        obj.insert("fearless".to_string(), Value::Bool(dec.morale_break_immune));
        obj.insert(
            "morale_break_immune".to_string(),
            Value::Bool(dec.morale_break_immune),
        );
        obj.insert("rally_allies".to_string(), Value::Bool(dec.rally_allies));
        obj.insert(
            "triggers_split".to_string(),
            Value::Bool(dec.triggers_split),
        );
        obj.insert(
            "triggers_regen".to_string(),
            Value::Bool(dec.triggers_regen),
        );
        obj.insert(
            "regen_blocked_by_fire".to_string(),
            Value::Bool(dec.regen_blocked_by_fire),
        );
        obj.insert(
            "aversion_retreat".to_string(),
            Value::Bool(dec.aversion_retreat),
        );
        obj.insert("knockback".to_string(), Value::Bool(dec.knockback));
        obj.insert("disorient".to_string(), Value::Bool(dec.disorient));
        obj.insert("bleed".to_string(), Value::Bool(dec.bleed));
        obj.insert(
            "parley_ransom".to_string(),
            Value::Bool(dec.parley_ransom),
        );
        obj.insert(
            "swarm_courage".to_string(),
            Value::Bool(dec.swarm_courage),
        );
        obj.insert("frenzy".to_string(), Value::Bool(dec.frenzy));
        obj.insert("cautious".to_string(), Value::Bool(dec.cautious));
        obj.insert("reason".to_string(), Value::String(dec.reason));
        let json = Value::Object(obj).to_string();
        GString::from(json.as_str())
    }
}

fn parse_wild_monster_context(raw: &str) -> WildMonsterContext {
    let trimmed = raw.trim();
    if trimmed.is_empty() {
        return WildMonsterContext::default();
    }
    let Ok(mut val) = serde_json::from_str::<Value>(trimmed) else {
        return WildMonsterContext::default();
    };
    if let Some(obj) = val.as_object_mut() {
        if let Some(d) = obj.get("target_distance_m").and_then(Value::as_f64) {
            if !d.is_finite() || d < 0.0 {
                obj.insert("target_distance_m".to_string(), Value::Null);
            }
        }
        if let Some(sec) = obj.get("recent_fire_hit_sec").and_then(Value::as_f64) {
            if !sec.is_finite() || sec < 0.0 || sec >= 999.0 {
                obj.insert("recent_fire_hit_sec".to_string(), Value::Null);
            }
        }
        if let Some(hour) = obj.get("hour").and_then(Value::as_f64) {
            if hour.is_finite() {
                let h = hour.rem_euclid(24.0);
                if !obj.contains_key("day_phase01") {
                    obj.insert("day_phase01".to_string(), Value::from(h / 24.0));
                }
                if !obj.contains_key("is_night") {
                    obj.insert(
                        "is_night".to_string(),
                        Value::Bool(!(5.5..19.5).contains(&h)),
                    );
                }
            }
        }
    }
    serde_json::from_value(val).unwrap_or_default()
}

fn parse_camp_life_context(
    raw: &str,
    default_family: &str,
    node: &SeedNpcAgentNode,
) -> CampLifeContext {
    let mut ctx = CampLifeContext {
        base: EcologyContext {
            nearby_food: node.nearby_food,
            nearby_allies: node.nearby_allies,
            nearby_rivals: node.nearby_rivals,
            nearby_loot: node.nearby_loot,
            ..EcologyContext::default()
        },
        family_id: default_family.to_string(),
        ..CampLifeContext::default()
    };
    let trimmed = raw.trim();
    if trimmed.is_empty() {
        return ctx;
    }
    let Ok(val) = serde_json::from_str::<Value>(trimmed) else {
        return ctx;
    };
    if let Ok(direct) = serde_json::from_value::<CampLifeContext>(val.clone()) {
        ctx = direct;
    }
    if let Some(obj) = val.as_object() {
        if let Some(fam) = obj.get("family_id").and_then(Value::as_str) {
            if !fam.trim().is_empty() {
                ctx.family_id = fam.to_string();
            }
        }
        if let Some(role) = obj.get("role").and_then(Value::as_str) {
            ctx.role = CampRole::from_id(role);
        }
        if let Some(tick) = obj.get("tick").and_then(Value::as_u64) {
            ctx.base.tick = tick;
        }
        if let Some(hour) = obj.get("hour").and_then(Value::as_f64) {
            if hour.is_finite() {
                ctx.base.day_phase01 = (hour.rem_euclid(24.0) / 24.0) as f32;
            }
        }
        if let Some(dp) = obj.get("day_phase01").and_then(Value::as_f64) {
            ctx.base.day_phase01 = dp as f32;
        }
        if let Some(v) = obj.get("is_raining").and_then(Value::as_bool) {
            ctx.base.is_raining = v;
        }
        if let Some(v) = obj.get("nearby_fire").and_then(Value::as_bool) {
            ctx.base.nearby_fire = v;
        }
        if let Some(v) = obj.get("hunger01").and_then(Value::as_f64) {
            ctx.base.hunger01 = v as f32;
        }
        if let Some(v) = obj.get("thirst01").and_then(Value::as_f64) {
            ctx.base.thirst01 = v as f32;
        }
        if let Some(v) = obj.get("threat_level01").and_then(Value::as_f64) {
            ctx.base.threat_level01 = v as f32;
        }
        if let Some(v) = obj.get("nearby_food").and_then(Value::as_bool) {
            ctx.base.nearby_food = v;
        }
        if let Some(v) = obj.get("nearby_allies").and_then(Value::as_u64) {
            ctx.base.nearby_allies = v as u32;
        }
        if let Some(v) = obj.get("nearby_rivals").and_then(Value::as_u64) {
            ctx.base.nearby_rivals = v as u32;
        }
        if let Some(v) = obj.get("nearby_loot").and_then(Value::as_bool) {
            ctx.base.nearby_loot = v;
        }
    }
    ctx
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
