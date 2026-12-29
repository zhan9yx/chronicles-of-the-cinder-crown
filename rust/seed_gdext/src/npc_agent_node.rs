//! Godot `Node3D` wrapper exposing read-only runtime epoch/revision binding,
//! command envelope construction targeting `SeedRuntimeNode.submit`, and
//! deterministic NPC/creature ecology planning (`PersonalityProfile`, `HabitFlags`,
//! `EcologyPlanner`, `ActionVocabulary`). Never acts as a second authoritative ledger.

use godot::prelude::*;
use seed_core::action_vocab::{ActionVocabulary, HeadLookMode};
use seed_core::combat_tactics::{TacticalUnit, TacticsPlanner};
use seed_core::crafting_and_enchanting;
use seed_core::daily_jobs::{
    choreograph_npc_action, daily_activity, DailyActivity, DutyHours, NpcChoreographyContext,
    NpcProfession, NpcSchedulePhase, NpcSocialMood, NpcStationKind, Occupation, ScheduleConditions,
    SocietyWeather, WarAlert,
};
use seed_core::ecology_ai::{
    classify_ecology_guild, decide_collective_camp_behavior, species_ai_doctrine,
    step_living_ecosystem_guilds, CampLifeContext, CampMemberSnapshot, CampRole, CampState,
    CollectiveCampInput, EcologyContext, EcologyGuild, EcologyPlanner, GuildActorInput,
    GuildWorldStimuli, WildMonsterContext, WildMonsterSpecies,
};
use seed_core::ecosystem_migration;
use seed_core::faction_economy_contracts;
use seed_core::formation::{
    compute_squad_formation, FormationAnchor, FormationKind, FormationMemberSpec, ObstacleCircle,
};
use seed_core::npc_social_group;
use seed_core::personality::{HabitFlags, PersonalityProfile};
use seed_core::raid_planner::{plan_four_squad_raid, CommanderStatus, RaidEncounterBrief, SquadState};
use seed_core::seasonal_weather_and_hazards;
use seed_core::serde_json::{self, Map, Value};
use seed_core::taxonomy::{CombatRole, Rank, SubTag};
use seed_core::world_event_scheduler;
use seed_core::world_quests_and_delves;
use std::collections::BTreeMap;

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

    /// Evaluate collective monster lair/pack coordination (weapon-rack grab, cross-lair
    /// alarm relay, formation pincer/wedge/kite slots, shaman/drummer support, alpha-fall
    /// morale break, and T2/T3 burrow reinforcements) via `ecology_ai::decide_collective_camp_behavior`.
    #[func]
    pub fn decide_camp_collective_json(&self, input_json: GString) -> GString {
        let raw = input_json.to_string();
        let val = match parse_json_object(&raw) {
            Ok(v) => v,
            Err(msg) => return error_json(&msg),
        };
        let input = build_collective_camp_input(&val, &self.family_id);
        let dec = decide_collective_camp_behavior(&input);

        let orders_arr: Vec<Value> = dec
            .member_orders
            .into_iter()
            .map(|o| {
                let mut m = Map::new();
                m.insert("actor_id".to_string(), Value::String(o.actor_id));
                m.insert("role".to_string(), Value::String(o.role.as_str().to_string()));
                m.insert(
                    "intent".to_string(),
                    Value::String(o.intent.as_str().to_string()),
                );
                m.insert("order_kind".to_string(), Value::String(o.order_kind));
                m.insert("target_pos".to_string(), vec3_to_json(o.target_pos));
                m.insert(
                    "formation_slot_index".to_string(),
                    match o.formation_slot_index {
                        Some(idx) => Value::from(idx as u64),
                        None => Value::Null,
                    },
                );
                m.insert(
                    "support_target_actor_id".to_string(),
                    match o.support_target_actor_id {
                        Some(tid) => Value::String(tid),
                        None => Value::Null,
                    },
                );
                m.insert("species_clip".to_string(), Value::String(o.species_clip));
                m.insert("reason".to_string(), Value::String(o.reason));
                Value::Object(m)
            })
            .collect();

        let mut obj = Map::new();
        obj.insert("ok".to_string(), Value::Bool(true));
        obj.insert("camp_id".to_string(), Value::String(dec.camp_id));
        obj.insert("lair_tier".to_string(), Value::from(dec.lair_tier as u64));
        obj.insert(
            "camp_state".to_string(),
            Value::String(dec.camp_state.as_str().to_string()),
        );
        obj.insert("member_orders".to_string(), Value::Array(orders_arr));
        obj.insert(
            "relay_alarm_to_camps".to_string(),
            Value::Array(
                dec.relay_alarm_to_camps
                    .into_iter()
                    .map(Value::String)
                    .collect(),
            ),
        );
        obj.insert(
            "spawn_burrow_reinforcements".to_string(),
            Value::from(dec.spawn_burrow_reinforcements as u64),
        );
        obj.insert("formation_kind".to_string(), Value::String(dec.formation_kind));
        obj.insert(
            "raid_pressure_delta".to_string(),
            json_f32(dec.raid_pressure_delta),
        );
        GString::from(Value::Object(obj).to_string().as_str())
    }

    /// Choreograph an NPC daily-life action via `daily_jobs::choreograph_npc_action`
    /// and resolve war-alert schedule priority via `daily_jobs::daily_activity`.
    #[func]
    pub fn choreograph_npc_daily_json(&self, input_json: GString) -> GString {
        let raw = input_json.to_string();
        let val = match parse_json_object(&raw) {
            Ok(v) => v,
            Err(msg) => return error_json(&msg),
        };
        let profession = parse_npc_profession(get_str(&val, "profession").unwrap_or("townsfolk"));
        let explicit_hour = val
            .get("hour")
            .and_then(Value::as_f64)
            .filter(|h| h.is_finite())
            .map(|h| (h.rem_euclid(24.0)) as u8);
        let schedule_phase = match get_str(&val, "schedule_phase")
            .or_else(|| get_str(&val, "phase"))
        {
            Some(p) if !p.trim().is_empty() => parse_npc_schedule_phase(p),
            _ => NpcSchedulePhase::from_hour(explicit_hour.unwrap_or(9)),
        };
        let hour = explicit_hour.unwrap_or_else(|| default_hour_for_phase(schedule_phase));
        let weather = parse_society_weather(get_str(&val, "weather").unwrap_or("clear"));
        let war_alert = parse_war_alert(
            get_str(&val, "war_alert")
                .or_else(|| get_str(&val, "alert"))
                .unwrap_or("peace"),
        );
        let station_kind = parse_station_kind(get_str(&val, "station_kind").unwrap_or("none"));
        let social_mood = parse_social_mood(
            get_str(&val, "social_mood")
                .or_else(|| get_str(&val, "mood"))
                .unwrap_or("neutral"),
        );
        let is_cold = val.get("is_cold").and_then(Value::as_bool).unwrap_or(false);
        let near_player = val
            .get("near_player")
            .and_then(Value::as_bool)
            .unwrap_or(false);
        let in_dialogue = val
            .get("in_dialogue")
            .and_then(Value::as_bool)
            .unwrap_or(false);
        let injured = val.get("injured").and_then(Value::as_bool).unwrap_or(false);
        let displaced = val
            .get("displaced")
            .and_then(Value::as_bool)
            .unwrap_or(false);
        let supply_blocked = val
            .get("supply_blocked")
            .and_then(Value::as_bool)
            .unwrap_or(false);
        let quest_duty = val
            .get("quest_duty")
            .and_then(Value::as_bool)
            .unwrap_or(false);
        let variant_seed = val
            .get("variant_seed")
            .and_then(Value::as_u64)
            .unwrap_or(0);

        let ctx = NpcChoreographyContext {
            profession,
            schedule_phase,
            weather,
            is_cold,
            station_kind,
            near_player,
            in_dialogue,
            social_mood,
            injured,
            variant_seed,
        };
        let plan = choreograph_npc_action(&ctx);
        let occ = profession_to_occupation(profession);
        let activity = daily_activity(
            hour,
            occ,
            DutyHours::default(),
            ScheduleConditions {
                weather,
                alert: war_alert,
                displaced,
                supply_blocked,
                quest_duty,
            },
        );

        let mut obj = Map::new();
        obj.insert("ok".to_string(), Value::Bool(true));
        obj.insert(
            "profession".to_string(),
            Value::String(profession.as_str().to_string()),
        );
        obj.insert(
            "schedule_phase".to_string(),
            Value::String(schedule_phase.as_str().to_string()),
        );
        obj.insert("hour".to_string(), Value::from(hour as u64));
        obj.insert(
            "weather".to_string(),
            Value::String(society_weather_str(weather).to_string()),
        );
        obj.insert(
            "war_alert".to_string(),
            Value::String(war_alert_str(war_alert).to_string()),
        );
        obj.insert(
            "social_mood".to_string(),
            Value::String(social_mood_str(social_mood).to_string()),
        );
        obj.insert(
            "daily_activity".to_string(),
            Value::String(daily_activity_str(activity).to_string()),
        );
        obj.insert(
            "primary_action".to_string(),
            Value::String(plan.primary_action.to_string()),
        );
        obj.insert(
            "upper_overlay".to_string(),
            match plan.upper_overlay {
                Some(ov) => Value::String(ov.to_string()),
                None => Value::Null,
            },
        );
        obj.insert(
            "facial_expression".to_string(),
            Value::String(plan.facial_expression.as_str().to_string()),
        );
        obj.insert(
            "head_look_mode".to_string(),
            Value::String(head_look_mode_str(plan.head_look_mode).to_string()),
        );
        obj.insert(
            "transition_blend_ms".to_string(),
            Value::from(plan.transition_blend_ms as u64),
        );
        GString::from(Value::Object(obj).to_string().as_str())
    }

    /// Compute deterministic world-space tactical formation slot offsets for both
    /// monster packs and town guard/caravan escorts via `seed_core::formation`.
    #[func]
    pub fn compute_formation_slots_json(&self, input_json: GString) -> GString {
        let raw = input_json.to_string();
        let val = match parse_json_object(&raw) {
            Ok(v) => v,
            Err(msg) => return error_json(&msg),
        };
        let raw_kind = get_str(&val, "formation_kind")
            .or_else(|| get_str(&val, "kind"))
            .unwrap_or("phalanx");
        let Some(kind) = parse_formation_kind(raw_kind) else {
            return error_json("unknown_formation_kind");
        };
        let squad_index = val
            .get("squad_index")
            .and_then(Value::as_u64)
            .unwrap_or(0) as usize;
        let origin = parse_vec3_field(&val, "origin", [0.0, 0.0, 0.0]);
        let facing_xz = parse_vec2_field(&val, "facing_xz", [0.0, 1.0]);
        let spacing_m = val
            .get("spacing_m")
            .and_then(Value::as_f64)
            .map(|v| v as f32)
            .unwrap_or(2.5);
        let anchor = FormationAnchor {
            origin,
            facing_xz,
            spacing_m,
        };
        let members = parse_formation_members(val.get("members"));
        let obstacles = parse_obstacles(val.get("obstacles"));
        let target_pos = val.get("target_pos").and_then(parse_vec3_opt);

        let layout = match compute_squad_formation(
            kind,
            squad_index,
            &anchor,
            &members,
            &obstacles,
            target_pos,
        ) {
            Ok(l) => l,
            Err(err) => return error_json(&err.to_string()),
        };

        let slots_arr: Vec<Value> = layout
            .slots
            .into_iter()
            .map(|s| {
                let mut m = Map::new();
                m.insert("seat_index".to_string(), Value::from(s.seat_index as u64));
                m.insert("member_id".to_string(), Value::String(s.member_id));
                m.insert(
                    "role".to_string(),
                    Value::String(combat_role_str(&s.role).to_string()),
                );
                m.insert("world_pos".to_string(), vec3_to_json(s.world_pos));
                m.insert(
                    "offset_xz".to_string(),
                    Value::Array(vec![
                        json_f32(s.world_pos[0] - origin[0]),
                        json_f32(s.world_pos[2] - origin[2]),
                    ]),
                );
                m.insert("is_frontline".to_string(), Value::Bool(s.is_frontline));
                m.insert("path_clear".to_string(), Value::Bool(s.path_clear));
                m.insert(
                    "line_of_fire_clear".to_string(),
                    Value::Bool(s.line_of_fire_clear),
                );
                Value::Object(m)
            })
            .collect();

        let ff_arr: Vec<Value> = layout
            .friendly_fire_conflicts
            .into_iter()
            .map(|(a, b)| Value::Array(vec![Value::String(a), Value::String(b)]))
            .collect();

        let mut obj = Map::new();
        obj.insert("ok".to_string(), Value::Bool(true));
        obj.insert(
            "kind".to_string(),
            Value::String(layout.kind.as_str().to_string()),
        );
        obj.insert(
            "squad_index".to_string(),
            Value::from(layout.squad_index as u64),
        );
        obj.insert("slots".to_string(), Value::Array(slots_arr));
        obj.insert(
            "blocked_slots".to_string(),
            Value::Array(
                layout
                    .blocked_slots
                    .into_iter()
                    .map(|idx| Value::from(idx as u64))
                    .collect(),
            ),
        );
        obj.insert("friendly_fire_conflicts".to_string(), Value::Array(ff_arr));
        GString::from(Value::Object(obj).to_string().as_str())
    }

    /// Plan coordinated guard-vs-raid or monster-squad directives via `seed_core::raid_planner`
    /// and optional per-unit `combat_tactics::TacticsPlanner::plan`.
    #[func]
    pub fn plan_squad_tactics_json(&self, input_json: GString) -> GString {
        let raw = input_json.to_string();
        let val = match parse_json_object(&raw) {
            Ok(v) => v,
            Err(msg) => return error_json(&msg),
        };
        let brief = build_raid_brief(&val);
        let plan = plan_four_squad_raid(&brief);

        let directives_arr: Vec<Value> = plan
            .squad_directives
            .into_iter()
            .map(|d| {
                let mut m = Map::new();
                m.insert("squad_index".to_string(), Value::from(d.squad_index as u64));
                m.insert(
                    "directive".to_string(),
                    Value::String(d.directive.as_str().to_string()),
                );
                m.insert(
                    "tactics_order".to_string(),
                    Value::String(d.tactics_order.as_str().to_string()),
                );
                m.insert(
                    "target_unit_id".to_string(),
                    match d.target_unit_id {
                        Some(id) => Value::String(id),
                        None => Value::Null,
                    },
                );
                m.insert(
                    "protect_unit_id".to_string(),
                    match d.protect_unit_id {
                        Some(id) => Value::String(id),
                        None => Value::Null,
                    },
                );
                m.insert(
                    "issued_by_commander".to_string(),
                    match d.issued_by_commander {
                        Some(id) => Value::String(id),
                        None => Value::Null,
                    },
                );
                m.insert("reason".to_string(), Value::String(d.reason));
                Value::Object(m)
            })
            .collect();

        // Optional per-unit tactical evaluation via TacticsPlanner::plan.
        let allies = parse_tactical_units(val.get("units"));
        let enemies = parse_tactical_units(val.get("enemies"));
        let unit_decisions: Vec<Value> = if !allies.is_empty() {
            allies
                .iter()
                .map(|unit| {
                    let dec = TacticsPlanner::plan_at_tick(
                        unit,
                        &self.personality,
                        &allies,
                        &enemies,
                        brief.tick,
                        None,
                    );
                    let mut m = Map::new();
                    m.insert("actor_id".to_string(), Value::String(dec.actor_id));
                    m.insert(
                        "tier".to_string(),
                        Value::String(dec.tier.as_str().to_string()),
                    );
                    m.insert(
                        "order".to_string(),
                        Value::String(dec.order.as_str().to_string()),
                    );
                    m.insert(
                        "target_unit_id".to_string(),
                        match dec.target_unit_id {
                            Some(id) => Value::String(id),
                            None => Value::Null,
                        },
                    );
                    m.insert("score".to_string(), json_f32(dec.score));
                    m.insert(
                        "reason_tags".to_string(),
                        Value::Array(dec.reason_tags.into_iter().map(Value::String).collect()),
                    );
                    Value::Object(m)
                })
                .collect()
        } else {
            Vec::new()
        };

        let mut obj = Map::new();
        obj.insert("ok".to_string(), Value::Bool(true));
        obj.insert("encounter_id".to_string(), Value::String(plan.encounter_id));
        obj.insert("tick".to_string(), Value::from(plan.tick));
        obj.insert(
            "commander_active".to_string(),
            Value::Bool(plan.commander_active),
        );
        obj.insert(
            "commander_id".to_string(),
            match plan.commander_id {
                Some(id) => Value::String(id),
                None => Value::Null,
            },
        );
        obj.insert("squad_directives".to_string(), Value::Array(directives_arr));
        obj.insert(
            "warnings".to_string(),
            Value::Array(plan.warnings.into_iter().map(Value::String).collect()),
        );
        obj.insert("unit_decisions".to_string(), Value::Array(unit_decisions));
        GString::from(Value::Object(obj).to_string().as_str())
    }

    // -------------------------------------------------------------------------
    // Wave 6B-1 Collective NPC Social & Crowd AI JSON Bridges (Zero Panic)
    // -------------------------------------------------------------------------

    /// Evaluate market and plaza gossip/bard rings via `npc_social_group::evaluate_social_clusters`.
    #[func]
    pub fn evaluate_social_clusters_json(&self, input_json: GString) -> GString {
        let raw = input_json.to_string();
        let val = match parse_json_object(&raw) {
            Ok(v) => v,
            Err(msg) => return error_json(&msg),
        };
        let input: npc_social_group::SocialClusterInput =
            match serde_json::from_value(Value::Object(val)) {
                Ok(parsed) => parsed,
                Err(err) => return error_json(&format!("invalid_social_cluster_input: {err}")),
            };
        let result = npc_social_group::evaluate_social_clusters(&input);
        wrap_ok_value(serde_json::to_value(&result))
    }

    /// Assign evening/inclement tavern hearth and bard stage slots via
    /// `npc_social_group::assign_tavern_hearth_seats`.
    #[func]
    pub fn assign_tavern_hearth_seats_json(&self, input_json: GString) -> GString {
        let raw = input_json.to_string();
        let val = match parse_json_object(&raw) {
            Ok(v) => v,
            Err(msg) => return error_json(&msg),
        };
        let input: npc_social_group::TavernGatheringInput =
            match serde_json::from_value(Value::Object(val)) {
                Ok(parsed) => parsed,
                Err(err) => return error_json(&format!("invalid_tavern_gathering_input: {err}")),
            };
        let result = npc_social_group::assign_tavern_hearth_seats(&input);
        wrap_ok_value(serde_json::to_value(&result))
    }

    /// Route exposed civilians toward covered shelters during rain, storm, snow, or ashfall
    /// while keeping uninjured guards patrolling under raised cloaks via
    /// `npc_social_group::compute_shelter_migration`.
    #[func]
    pub fn compute_shelter_migration_json(&self, input_json: GString) -> GString {
        let raw = input_json.to_string();
        let val = match parse_json_object(&raw) {
            Ok(v) => v,
            Err(msg) => return error_json(&msg),
        };
        let input: npc_social_group::ShelterMigrationInput =
            match serde_json::from_value(Value::Object(val)) {
                Ok(parsed) => parsed,
                Err(err) => return error_json(&format!("invalid_shelter_migration_input: {err}")),
            };
        let result = npc_social_group::compute_shelter_migration(&input);
        wrap_ok_value(serde_json::to_value(&result))
    }

    /// Split settlement crowds into raid defense muster, shop barricade, and shelter evacuation
    /// orders via `npc_social_group::compute_raid_civilian_response`.
    #[func]
    pub fn compute_raid_civilian_response_json(&self, input_json: GString) -> GString {
        let raw = input_json.to_string();
        let val = match parse_json_object(&raw) {
            Ok(v) => v,
            Err(msg) => return error_json(&msg),
        };
        let input: npc_social_group::RaidResponseInput =
            match serde_json::from_value(Value::Object(val)) {
                Ok(parsed) => parsed,
                Err(err) => return error_json(&format!("invalid_raid_response_input: {err}")),
            };
        let result = npc_social_group::compute_raid_civilian_response(&input);
        wrap_ok_value(serde_json::to_value(&result))
    }

    /// Compute caravan wagon and escort convoy slots along a corridor polyline via
    /// `npc_social_group::compute_caravan_convoy_slots`.
    #[func]
    pub fn compute_caravan_convoy_slots_json(&self, input_json: GString) -> GString {
        let raw = input_json.to_string();
        let val = match parse_json_object(&raw) {
            Ok(v) => v,
            Err(msg) => return error_json(&msg),
        };
        let input: npc_social_group::CaravanConvoyInput =
            match serde_json::from_value(Value::Object(val)) {
                Ok(parsed) => parsed,
                Err(err) => return error_json(&format!("invalid_caravan_convoy_input: {err}")),
            };
        let layout = match npc_social_group::compute_caravan_convoy_slots(&input) {
            Ok(res) => res,
            Err(err) => return error_json(&err.to_string()),
        };
        wrap_ok_value(serde_json::to_value(&layout))
    }

    // -------------------------------------------------------------------------
    // Wave 10B-1 Regional World Event Scheduler JSON Bridges (Zero Panic)
    // -------------------------------------------------------------------------

    /// Deterministically select regional open-world events via
    /// `world_event_scheduler::schedule_regional_world_events`.
    #[func]
    pub fn schedule_regional_world_events_json(
        &self,
        context_json: GString,
        max_concurrent: i64,
    ) -> GString {
        let raw = context_json.to_string();
        let val = match parse_json_object(&raw) {
            Ok(v) => v,
            Err(msg) => return error_json(&msg),
        };
        let ctx: world_event_scheduler::RegionalEventContext =
            match serde_json::from_value(Value::Object(val)) {
                Ok(parsed) => parsed,
                Err(err) => return error_json(&format!("invalid_regional_event_context: {err}")),
            };
        let cap = max_concurrent.clamp(0, 16) as usize;
        let decision = world_event_scheduler::schedule_regional_world_events(&ctx, cap);
        wrap_ok_value(serde_json::to_value(&decision))
    }

    /// Advance active regional world events monotonically through
    /// `Spawning -> Active -> Resolving -> Expired` via
    /// `world_event_scheduler::advance_world_event_lifecycle`.
    #[func]
    pub fn advance_world_event_lifecycle_json(
        &self,
        active_events_json: GString,
        dt_s: f64,
    ) -> GString {
        let raw = active_events_json.to_string();
        let trimmed = raw.trim();
        if trimmed.is_empty() {
            return error_json("empty_json");
        }
        let val = match serde_json::from_str::<Value>(trimmed) {
            Ok(v) => v,
            Err(err) => return error_json(&format!("invalid_json: {err}")),
        };
        let events: Vec<world_event_scheduler::ActiveWorldEvent> = match val {
            Value::Array(arr) => match serde_json::from_value(Value::Array(arr)) {
                Ok(parsed) => parsed,
                Err(err) => return error_json(&format!("invalid_active_events_input: {err}")),
            },
            _ => return error_json("expected_json_array"),
        };
        let dt = if dt_s.is_finite() && dt_s > 0.0 {
            dt_s.min(1_000_000.0) as f32
        } else {
            0.0
        };
        let result = world_event_scheduler::advance_world_event_lifecycle(&events, dt);
        wrap_ok_value(serde_json::to_value(&result))
    }

    // -------------------------------------------------------------------------
    // Wave 13B-2 Living Ecosystem Migration & Food-Chain JSON Bridges (Zero Panic)
    // -------------------------------------------------------------------------

    /// Resolve diurnal lair shift, visibility weight, and preferred cover distance via
    /// `ecosystem_migration::resolve_diurnal_lair_shift`.
    #[func]
    pub fn resolve_diurnal_lair_shift_json(&self, request_json: GString) -> GString {
        let raw = request_json.to_string();
        let val = match parse_json_object(&raw) {
            Ok(v) => v,
            Err(msg) => return error_json(&msg),
        };
        let req = match parse_diurnal_lair_shift_request(&val) {
            Ok(parsed) => parsed,
            Err(err) => return error_json(&format!("invalid_diurnal_lair_shift_input: {err}")),
        };
        let decision = ecosystem_migration::resolve_diurnal_lair_shift(
            req.species,
            req.tier,
            req.phase,
            req.weather,
            req.is_ashfall,
        );
        wrap_ok_value(serde_json::to_value(&decision))
    }

    /// Resolve downwind predator-prey encounter physics and behavior via
    /// `ecosystem_migration::resolve_predator_prey_encounter`.
    #[func]
    pub fn resolve_predator_prey_encounter_json(&self, request_json: GString) -> GString {
        let raw = request_json.to_string();
        let val = match parse_json_object(&raw) {
            Ok(v) => v,
            Err(msg) => return error_json(&msg),
        };
        let req = match parse_predator_prey_encounter_request(&val) {
            Ok(parsed) => parsed,
            Err(err) => {
                return error_json(&format!("invalid_predator_prey_encounter_input: {err}"))
            }
        };
        let decision = ecosystem_migration::resolve_predator_prey_encounter(
            req.predator,
            req.predator_tier,
            req.prey,
            req.prey_tier,
            req.prey_group_size,
            req.wind_dir_deg,
            req.distance_m,
            req.seed,
        );
        wrap_ok_value(serde_json::to_value(&decision))
    }

    /// Evaluate cross-sub-biome migration waves across connected corridors via
    /// `ecosystem_migration::step_biome_ecosystem_migration`.
    #[func]
    pub fn step_biome_ecosystem_migration_json(&self, request_json: GString) -> GString {
        let raw = request_json.to_string();
        let val = match parse_json_object(&raw) {
            Ok(v) => v,
            Err(msg) => return error_json(&msg),
        };
        let req = match parse_biome_ecosystem_migration_request(&val) {
            Ok(parsed) => parsed,
            Err(err) => return error_json(&format!("invalid_ecosystem_migration_input: {err}")),
        };
        let decisions = ecosystem_migration::step_biome_ecosystem_migration(
            &req.populations,
            req.weather,
            req.is_ashfall,
            req.active_event,
            req.day_index,
            req.seed,
        );
        match serde_json::to_value(&decisions) {
            Ok(arr) => {
                let mut obj = Map::new();
                obj.insert("decisions".to_string(), arr);
                wrap_ok_value(Ok(Value::Object(obj)))
            }
            Err(err) => error_json(&format!("serialize_failed: {err}")),
        }
    }

    // -------------------------------------------------------------------------
    // Wave 14F-2 Faction Diplomacy, Trade Route Economy & Bounty Board Bridges
    // -------------------------------------------------------------------------

    /// Evaluate pairwise diplomacy, tariffs, and caravan safety across all 6 core
    /// polities via `faction_economy_contracts::evaluate_polity_diplomacy_json`.
    #[func]
    pub fn evaluate_polity_diplomacy_json(&self, request_json: GString) -> GString {
        let raw = request_json.to_string();
        match faction_economy_contracts::evaluate_polity_diplomacy_json(&raw) {
            Ok(json) => wrap_ok_value(serde_json::from_str::<Value>(&json)),
            Err(err) => error_json(&format!("invalid_diplomacy_input: {err}")),
        }
    }

    /// Solve regional commodity prices, corridor conditions, and scheduled caravan
    /// dispatches via `faction_economy_contracts::solve_trade_route_prices_json`.
    #[func]
    pub fn solve_trade_route_prices_json(&self, request_json: GString) -> GString {
        let raw = request_json.to_string();
        match faction_economy_contracts::solve_trade_route_prices_json(&raw) {
            Ok(json) => wrap_ok_value(serde_json::from_str::<Value>(&json)),
            Err(err) => error_json(&format!("invalid_trade_route_input: {err}")),
        }
    }

    /// Generate 3 to 6 deterministic guild bounty board contracts via
    /// `faction_economy_contracts::generate_bounty_board_contracts_json`.
    #[func]
    pub fn generate_bounty_board_contracts_json(&self, request_json: GString) -> GString {
        let raw = request_json.to_string();
        match faction_economy_contracts::generate_bounty_board_contracts_json(&raw) {
            Ok(json) => wrap_ok_value(serde_json::from_str::<Value>(&json)),
            Err(err) => error_json(&format!("invalid_bounty_board_input: {err}")),
        }
    }

    // -------------------------------------------------------------------------
    // Wave 16B-1 World Quests, Dungeon Delves & Discovery Progression Bridges
    // -------------------------------------------------------------------------

    /// Generate a deterministic 5 to 9 chamber dungeon delve layout plan via
    /// `world_quests_and_delves::generate_dungeon_delve_plan_json`.
    #[func]
    pub fn generate_dungeon_delve_plan_json(&self, request_json: GString) -> GString {
        let raw = request_json.to_string();
        match world_quests_and_delves::generate_dungeon_delve_plan_json(&raw) {
            Ok(json) => wrap_ok_value(serde_json::from_str::<Value>(&json)),
            Err(err) => error_json(&format!("invalid_delve_plan_input: {err}")),
        }
    }

    /// Compose a deterministic 3 to 5 stage regional RPG quest chain via
    /// `world_quests_and_delves::compose_regional_quest_chain_json`.
    #[func]
    pub fn compose_regional_quest_chain_json(&self, request_json: GString) -> GString {
        let raw = request_json.to_string();
        match world_quests_and_delves::compose_regional_quest_chain_json(&raw) {
            Ok(json) => wrap_ok_value(serde_json::from_str::<Value>(&json)),
            Err(err) => error_json(&format!("invalid_quest_chain_input: {err}")),
        }
    }

    /// Evaluate region mastery, fast-travel waystones, codex completion, milestones,
    /// and frontier hints via `world_quests_and_delves::evaluate_exploration_discovery_json`.
    #[func]
    pub fn evaluate_exploration_discovery_json(&self, request_json: GString) -> GString {
        let raw = request_json.to_string();
        match world_quests_and_delves::evaluate_exploration_discovery_json(&raw) {
            Ok(json) => wrap_ok_value(serde_json::from_str::<Value>(&json)),
            Err(err) => error_json(&format!("invalid_discovery_progress_input: {err}")),
        }
    }

    // -------------------------------------------------------------------------
    // Wave 17A-1 Seasonal Weather Fronts, Hazards & Harvest Yield Bridges
    // -------------------------------------------------------------------------

    /// Forecast a deterministic 3-day regional weather front across all 12 canonical
    /// sub-biomes via `seasonal_weather_and_hazards::forecast_regional_weather_front_json`.
    #[func]
    pub fn forecast_regional_weather_front_json(&self, request_json: GString) -> GString {
        let raw = request_json.to_string();
        match seasonal_weather_and_hazards::forecast_regional_weather_front_json(&raw) {
            Ok(json) => wrap_ok_value(serde_json::from_str::<Value>(&json)),
            Err(err) => error_json(&format!("invalid_weather_front_input: {err}")),
        }
    }

    /// Evaluate environmental hazard exposure and monotonic shelter, lantern, mantle,
    /// and hearth attenuation via
    /// `seasonal_weather_and_hazards::evaluate_environmental_hazard_and_shelter_json`.
    #[func]
    pub fn evaluate_environmental_hazard_and_shelter_json(&self, request_json: GString) -> GString {
        let raw = request_json.to_string();
        match seasonal_weather_and_hazards::evaluate_environmental_hazard_and_shelter_json(&raw) {
            Ok(json) => wrap_ok_value(serde_json::from_str::<Value>(&json)),
            Err(err) => error_json(&format!("invalid_hazard_exposure_input: {err}")),
        }
    }

    /// Compute seasonal and weather-adjusted harvest yields and `recommended_stock_ratios`
    /// across all 6 polities and 8 trade commodities via
    /// `seasonal_weather_and_hazards::compute_seasonal_harvest_yields_json`.
    #[func]
    pub fn compute_seasonal_harvest_yields_json(&self, request_json: GString) -> GString {
        let raw = request_json.to_string();
        match seasonal_weather_and_hazards::compute_seasonal_harvest_yields_json(&raw) {
            Ok(json) => wrap_ok_value(serde_json::from_str::<Value>(&json)),
            Err(err) => error_json(&format!("invalid_seasonal_harvest_input: {err}")),
        }
    }

    // -------------------------------------------------------------------------
    // Wave 18A-1 Deterministic Crafting, Biome Alchemy & Equipment Enchanting Bridges
    // -------------------------------------------------------------------------

    /// Resolve a deterministic crafting recipe across all 6 canonical stations via
    /// `crafting_and_enchanting::resolve_crafting_recipe_json`.
    #[func]
    pub fn resolve_crafting_recipe_json(&self, request_json: GString) -> GString {
        let raw = request_json.to_string();
        match crafting_and_enchanting::resolve_crafting_recipe_json(&raw) {
            Ok(json) => wrap_ok_value(serde_json::from_str::<Value>(&json)),
            Err(err) => error_json(&format!("invalid_crafting_recipe_input: {err}")),
        }
    }

    /// Brew a deterministic biome-reagent alchemy tonic or hearth broth via
    /// `crafting_and_enchanting::brew_alchemy_tonic_json`.
    #[func]
    pub fn brew_alchemy_tonic_json(&self, request_json: GString) -> GString {
        let raw = request_json.to_string();
        match crafting_and_enchanting::brew_alchemy_tonic_json(&raw) {
            Ok(json) => wrap_ok_value(serde_json::from_str::<Value>(&json)),
            Err(err) => error_json(&format!("invalid_alchemy_brew_input: {err}")),
        }
    }

    /// Deterministically temper equipment (+0 -> +10) and infuse elemental runes via
    /// `crafting_and_enchanting::temper_and_enchant_equipment_json`.
    #[func]
    pub fn temper_and_enchant_equipment_json(&self, request_json: GString) -> GString {
        let raw = request_json.to_string();
        match crafting_and_enchanting::temper_and_enchant_equipment_json(&raw) {
            Ok(json) => wrap_ok_value(serde_json::from_str::<Value>(&json)),
            Err(err) => error_json(&format!("invalid_equipment_temper_input: {err}")),
        }
    }

    // -------------------------------------------------------------------------
    // Track #8 Wave 2 Living Ecosystem 9-Guild AI Bridges
    // -------------------------------------------------------------------------

    /// Deterministically classify any species/catalog ID and tag list into one of
    /// the 9 living ecosystem guilds (`snake_case` ID).
    #[func]
    pub fn classify_ecology_guild(&self, species_id: GString, tags_json: GString) -> GString {
        let raw_species = species_id.to_string();
        let lookup = if raw_species.trim().is_empty() {
            self.family_id.as_str()
        } else {
            raw_species.as_str()
        };
        let tags = parse_guild_tags_json(&tags_json.to_string());
        let guild = classify_ecology_guild(lookup, &tags);
        GString::from(guild.as_str())
    }

    /// Evaluate one deterministic tick of the 9-guild Living Ecosystem AI engine
    /// via `seed_core::ecology_ai::step_living_ecosystem_guilds`.
    #[func]
    pub fn step_living_ecosystem_guilds_json(
        &self,
        actors_json: GString,
        stimuli_json: GString,
    ) -> GString {
        let actors = match parse_guild_actors_json(&actors_json.to_string()) {
            Ok(list) => list,
            Err(err) => return error_json(&format!("invalid_guild_actors_json: {err}")),
        };
        let stimuli = match parse_guild_stimuli_json(&stimuli_json.to_string()) {
            Ok(s) => s,
            Err(err) => return error_json(&format!("invalid_guild_stimuli_json: {err}")),
        };
        let report = step_living_ecosystem_guilds(&actors, &stimuli);
        wrap_ok_value(serde_json::to_value(&report))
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

// -----------------------------------------------------------------------------
// Wave 1C Collective AI JSON Parsing & Serialization Helpers (Zero Panic)
// -----------------------------------------------------------------------------

fn error_json(message: &str) -> GString {
    let mut err = Map::new();
    err.insert("ok".to_string(), Value::Bool(false));
    err.insert("error".to_string(), Value::String(message.to_string()));
    GString::from(Value::Object(err).to_string().as_str())
}

fn wrap_ok_value(result: serde_json::Result<Value>) -> GString {
    match result {
        Ok(Value::Object(mut obj)) => {
            obj.insert("ok".to_string(), Value::Bool(true));
            GString::from(Value::Object(obj).to_string().as_str())
        }
        Ok(other) => {
            let mut obj = Map::new();
            obj.insert("ok".to_string(), Value::Bool(true));
            obj.insert("result".to_string(), other);
            GString::from(Value::Object(obj).to_string().as_str())
        }
        Err(err) => error_json(&format!("serialize_failed: {err}")),
    }
}

fn parse_json_object(raw: &str) -> Result<Map<String, Value>, String> {
    let trimmed = raw.trim();
    if trimmed.is_empty() {
        return Err("empty_json".to_string());
    }
    let val = serde_json::from_str::<Value>(trimmed)
        .map_err(|e| format!("invalid_json: {e}"))?;
    match val {
        Value::Object(map) => Ok(map),
        _ => Err("expected_json_object".to_string()),
    }
}

fn get_str<'a>(map: &'a Map<String, Value>, key: &str) -> Option<&'a str> {
    map.get(key).and_then(Value::as_str)
}

fn json_f32(v: f32) -> Value {
    if v.is_finite() {
        Value::from(v as f64)
    } else {
        Value::from(0.0)
    }
}

fn vec3_to_json(v: [f32; 3]) -> Value {
    Value::Array(vec![json_f32(v[0]), json_f32(v[1]), json_f32(v[2])])
}

fn parse_vec3_opt(val: &Value) -> Option<[f32; 3]> {
    match val {
        Value::Array(arr) if arr.len() >= 3 => {
            let x = arr.first().and_then(Value::as_f64).map(|v| v as f32)?;
            let y = arr.get(1).and_then(Value::as_f64).map(|v| v as f32)?;
            let z = arr.get(2).and_then(Value::as_f64).map(|v| v as f32)?;
            if x.is_finite() && y.is_finite() && z.is_finite() {
                Some([x, y, z])
            } else {
                None
            }
        }
        Value::Object(obj) => {
            let x = obj.get("x").and_then(Value::as_f64).map(|v| v as f32)?;
            let y = obj.get("y").and_then(Value::as_f64).map(|v| v as f32)?;
            let z = obj.get("z").and_then(Value::as_f64).map(|v| v as f32)?;
            if x.is_finite() && y.is_finite() && z.is_finite() {
                Some([x, y, z])
            } else {
                None
            }
        }
        _ => None,
    }
}

fn parse_vec3_field(map: &Map<String, Value>, key: &str, fallback: [f32; 3]) -> [f32; 3] {
    map.get(key).and_then(parse_vec3_opt).unwrap_or(fallback)
}

fn parse_vec2_field(map: &Map<String, Value>, key: &str, fallback: [f32; 2]) -> [f32; 2] {
    match map.get(key) {
        Some(Value::Array(arr)) if arr.len() >= 2 => {
            let x = arr
                .first()
                .and_then(Value::as_f64)
                .map(|v| v as f32)
                .unwrap_or(fallback[0]);
            let z = arr
                .get(1)
                .and_then(Value::as_f64)
                .map(|v| v as f32)
                .unwrap_or(fallback[1]);
            if x.is_finite() && z.is_finite() {
                [x, z]
            } else {
                fallback
            }
        }
        _ => fallback,
    }
}

fn build_collective_camp_input(
    map: &Map<String, Value>,
    default_family: &str,
) -> CollectiveCampInput {
    let camp_id = get_str(map, "camp_id").unwrap_or("").to_string();
    let camp_species_id = get_str(map, "camp_species_id")
        .or_else(|| get_str(map, "species_id"))
        .or_else(|| get_str(map, "archetype"))
        .unwrap_or(default_family)
        .to_string();
    let lair_tier = map
        .get("lair_tier")
        .and_then(Value::as_u64)
        .map(|v| v.clamp(1, 3) as u8)
        .unwrap_or(1);
    let camp_state = CampState::from_id(get_str(map, "camp_state").unwrap_or("calm_routine"));
    let alpha_alive = map
        .get("alpha_alive")
        .and_then(Value::as_bool)
        .unwrap_or(true);
    let intruder_pos = map.get("intruder_pos").and_then(parse_vec3_opt);
    let weapon_rack_pos = parse_vec3_field(map, "weapon_rack_pos", [0.0, 0.0, 0.0]);
    let burrow_entry_pos = parse_vec3_field(map, "burrow_entry_pos", [0.0, 0.0, 0.0]);
    let initial_member_count = map
        .get("initial_member_count")
        .and_then(Value::as_u64)
        .unwrap_or(0) as usize;
    let time_of_day_h = map
        .get("time_of_day_h")
        .or_else(|| map.get("hour"))
        .and_then(Value::as_f64)
        .map(|v| v as f32)
        .unwrap_or(12.0);
    let weather_rain = map
        .get("weather_rain")
        .or_else(|| map.get("is_raining"))
        .and_then(Value::as_bool)
        .unwrap_or(false);
    let elapsed_alarm_s = map
        .get("elapsed_alarm_s")
        .and_then(Value::as_f64)
        .map(|v| v as f32)
        .unwrap_or(0.0);
    let alarm_relay_range_m = map
        .get("alarm_relay_range_m")
        .and_then(Value::as_f64)
        .map(|v| v as f32)
        .unwrap_or(0.0);

    let mut nearby_camp_ids = Vec::new();
    if let Some(Value::Array(arr)) = map.get("nearby_camp_ids") {
        for item in arr {
            if let Some(s) = item.as_str() {
                if !s.trim().is_empty() {
                    nearby_camp_ids.push(s.trim().to_string());
                }
            }
        }
    }

    let mut nearby_camp_distances_m = BTreeMap::new();
    if let Some(Value::Object(dist_map)) = map.get("nearby_camp_distances_m") {
        for (k, v) in dist_map {
            if let Some(d) = v.as_f64() {
                if d.is_finite() && d >= 0.0 {
                    nearby_camp_distances_m.insert(k.clone(), d as f32);
                }
            }
        }
    }

    let mut members = Vec::new();
    if let Some(Value::Array(arr)) = map.get("members") {
        for (idx, item) in arr.iter().enumerate() {
            if let Value::Object(m) = item {
                let actor_id = get_str(m, "actor_id")
                    .filter(|s| !s.trim().is_empty())
                    .map(str::to_string)
                    .unwrap_or_else(|| format!("member_{idx}"));
                let species_id = get_str(m, "species_id")
                    .or_else(|| get_str(m, "species"))
                    .unwrap_or(camp_species_id.as_str())
                    .to_string();
                let role = CampRole::from_id(get_str(m, "role").unwrap_or("grunt"));
                let hp_ratio = m
                    .get("hp_ratio")
                    .and_then(Value::as_f64)
                    .map(|v| v as f32)
                    .unwrap_or(1.0);
                let pos = parse_vec3_field(m, "pos", [0.0, 0.0, 0.0]);
                let has_weapon = m.get("has_weapon").and_then(Value::as_bool).unwrap_or(true);
                members.push(CampMemberSnapshot {
                    actor_id,
                    species_id,
                    role,
                    hp_ratio,
                    pos,
                    has_weapon,
                });
            }
        }
    }

    CollectiveCampInput {
        camp_id,
        camp_species_id,
        lair_tier,
        camp_state,
        members,
        initial_member_count,
        intruder_pos,
        alpha_alive,
        weapon_rack_pos,
        burrow_entry_pos,
        nearby_camp_ids,
        nearby_camp_distances_m,
        alarm_relay_range_m,
        time_of_day_h,
        weather_rain,
        elapsed_alarm_s,
    }
}

fn parse_npc_profession(raw: &str) -> NpcProfession {
    match raw.trim().to_ascii_lowercase().as_str() {
        "blacksmith" | "smith" => NpcProfession::Blacksmith,
        "cook" | "chef" => NpcProfession::Cook,
        "woodcutter" | "lumberjack" => NpcProfession::Woodcutter,
        "miner" => NpcProfession::Miner,
        "fisher" | "fisherman" => NpcProfession::Fisher,
        "farmer" => NpcProfession::Farmer,
        "scholar" | "scribe" => NpcProfession::Scholar,
        "bard" | "minstrel" => NpcProfession::Bard,
        "guard" | "warden" | "soldier" => NpcProfession::Guard,
        "merchant" | "trader" | "vendor" => NpcProfession::Merchant,
        "innkeeper" | "bartender" => NpcProfession::Innkeeper,
        "sweeper" => NpcProfession::Sweeper,
        "courier" | "messenger" | "traveler" => NpcProfession::Courier,
        "alchemist" => NpcProfession::Alchemist,
        "healer" | "cleric" => NpcProfession::Healer,
        _ => NpcProfession::Townsfolk,
    }
}

fn profession_to_occupation(prof: NpcProfession) -> Occupation {
    match prof {
        NpcProfession::Guard => Occupation::Guard,
        NpcProfession::Merchant => Occupation::Merchant,
        NpcProfession::Blacksmith
        | NpcProfession::Cook
        | NpcProfession::Woodcutter
        | NpcProfession::Miner
        | NpcProfession::Alchemist => Occupation::Artisan,
        NpcProfession::Courier => Occupation::Traveler,
        _ => Occupation::Townsfolk,
    }
}

fn parse_npc_schedule_phase(raw: &str) -> NpcSchedulePhase {
    match raw.trim().to_ascii_lowercase().as_str() {
        "dawn" => NpcSchedulePhase::Dawn,
        "morning" => NpcSchedulePhase::Morning,
        "midday" | "afternoon" => NpcSchedulePhase::Midday,
        "evening" | "dusk" => NpcSchedulePhase::Evening,
        "night" | "midnight" => NpcSchedulePhase::Night,
        _ => NpcSchedulePhase::Morning,
    }
}

fn default_hour_for_phase(phase: NpcSchedulePhase) -> u8 {
    match phase {
        NpcSchedulePhase::Dawn => 6,
        NpcSchedulePhase::Morning => 9,
        NpcSchedulePhase::Midday => 13,
        NpcSchedulePhase::Evening => 18,
        NpcSchedulePhase::Night => 23,
    }
}

fn parse_society_weather(raw: &str) -> SocietyWeather {
    match raw.trim().to_ascii_lowercase().as_str() {
        "rain" | "heavy_rain" | "drizzle" => SocietyWeather::Rain,
        "storm" | "thunderstorm" => SocietyWeather::Storm,
        "snow" | "blizzard" | "frost" => SocietyWeather::Snow,
        _ => SocietyWeather::Clear,
    }
}

fn society_weather_str(w: SocietyWeather) -> &'static str {
    match w {
        SocietyWeather::Clear => "clear",
        SocietyWeather::Rain => "rain",
        SocietyWeather::Storm => "storm",
        SocietyWeather::Snow => "snow",
    }
}

fn parse_war_alert(raw: &str) -> WarAlert {
    match raw.trim().to_ascii_lowercase().as_str() {
        "alert" | "caution" | "elevated" => WarAlert::Alert,
        "raid" | "war" | "siege" => WarAlert::Raid,
        _ => WarAlert::Peace,
    }
}

fn war_alert_str(a: WarAlert) -> &'static str {
    match a {
        WarAlert::Peace => "peace",
        WarAlert::Alert => "alert",
        WarAlert::Raid => "raid",
    }
}

fn parse_station_kind(raw: &str) -> NpcStationKind {
    match raw.trim().to_ascii_lowercase().as_str() {
        "anvil" | "forge" | "forge_anvil" => NpcStationKind::Anvil,
        "cooking_pot" | "cooking_hearth" | "hearth" => NpcStationKind::CookingPot,
        "tree_stump" => NpcStationKind::TreeStump,
        "ore_vein" => NpcStationKind::OreVein,
        "fishing_dock" => NpcStationKind::FishingDock,
        "crop_field" => NpcStationKind::CropField,
        "lectern" => NpcStationKind::Lectern,
        "tavern_stage" => NpcStationKind::TavernStage,
        "chair" => NpcStationKind::Chair,
        "bed" => NpcStationKind::Bed,
        "wall" => NpcStationKind::Wall,
        "campfire" => NpcStationKind::Campfire,
        "market_stall" | "market_ledger" => NpcStationKind::MarketStall,
        "guard_post" => NpcStationKind::GuardPost,
        "crate_stack" => NpcStationKind::CrateStack,
        "lever" => NpcStationKind::Lever,
        "chest" => NpcStationKind::Chest,
        _ => NpcStationKind::None,
    }
}

fn parse_social_mood(raw: &str) -> NpcSocialMood {
    match raw.trim().to_ascii_lowercase().as_str() {
        "friendly" => NpcSocialMood::Friendly,
        "cheerful" | "happy" => NpcSocialMood::Cheerful,
        "focused" => NpcSocialMood::Focused,
        "stern" => NpcSocialMood::Stern,
        "suspicious" | "alert" => NpcSocialMood::Suspicious,
        "tired" | "drowsy" => NpcSocialMood::Tired,
        "fearful" | "fear" => NpcSocialMood::Fearful,
        "pained" | "pain" => NpcSocialMood::Pained,
        "reverent" => NpcSocialMood::Reverent,
        _ => NpcSocialMood::Neutral,
    }
}

fn social_mood_str(mood: NpcSocialMood) -> &'static str {
    match mood {
        NpcSocialMood::Neutral => "neutral",
        NpcSocialMood::Friendly => "friendly",
        NpcSocialMood::Cheerful => "cheerful",
        NpcSocialMood::Focused => "focused",
        NpcSocialMood::Stern => "stern",
        NpcSocialMood::Suspicious => "suspicious",
        NpcSocialMood::Tired => "tired",
        NpcSocialMood::Fearful => "fearful",
        NpcSocialMood::Pained => "pained",
        NpcSocialMood::Reverent => "reverent",
    }
}

fn head_look_mode_str(mode: HeadLookMode) -> &'static str {
    match mode {
        HeadLookMode::Free => "free",
        HeadLookMode::TrackPlayer => "track_player",
        HeadLookMode::TrackTarget => "track_target",
        HeadLookMode::FocusHands => "focus_hands",
        HeadLookMode::ScanHorizon => "scan_horizon",
        HeadLookMode::Downcast => "downcast",
        HeadLookMode::Locked => "locked",
    }
}

fn daily_activity_str(a: DailyActivity) -> &'static str {
    match a {
        DailyActivity::Sleep => "sleep",
        DailyActivity::CommuteOut => "commute_out",
        DailyActivity::Work => "work",
        DailyActivity::Shop => "shop",
        DailyActivity::Craft => "craft",
        DailyActivity::Patrol => "patrol",
        DailyActivity::Travel => "travel",
        DailyActivity::Market => "market",
        DailyActivity::CommuteHome => "commute_home",
        DailyActivity::Social => "social",
        DailyActivity::Shelter => "shelter",
        DailyActivity::Evacuate => "evacuate",
        DailyActivity::RespondToAlert => "respond_to_alert",
        DailyActivity::SeekSupplies => "seek_supplies",
        DailyActivity::QuestDuty => "quest_duty",
    }
}

fn parse_formation_kind(raw: &str) -> Option<FormationKind> {
    match raw.trim().to_ascii_lowercase().as_str() {
        "phalanx" => Some(FormationKind::Phalanx),
        "wedge" => Some(FormationKind::Wedge),
        "skirmish_line" | "skirmishline" => Some(FormationKind::SkirmishLine),
        "protective_ring" | "protectivering" => Some(FormationKind::ProtectiveRing),
        "flank_pincer" | "flankpincer" => Some(FormationKind::FlankPincer),
        "kite_stagger" | "kitestagger" => Some(FormationKind::KiteStagger),
        _ => None,
    }
}

fn parse_combat_role(raw: &str) -> CombatRole {
    match raw.trim().to_ascii_lowercase().as_str() {
        "tank" | "guard" | "warden" | "chief" | "alpha" => CombatRole::Tank,
        "warrior" | "grunt" | "melee" | "soldier" => CombatRole::Warrior,
        "assassin" | "ambusher" | "rogue" | "scout" => CombatRole::Assassin,
        "ranger" | "archer" | "fire_bomber" | "lookout" => CombatRole::Ranger,
        "mage" | "caster" | "drummer" => CombatRole::Mage,
        "healer" | "shaman" | "support" => CombatRole::Healer,
        _ => CombatRole::None,
    }
}

fn combat_role_str(role: &CombatRole) -> &str {
    match role {
        CombatRole::None => "none",
        CombatRole::Warrior => "warrior",
        CombatRole::Mage => "mage",
        CombatRole::Tank => "tank",
        CombatRole::Assassin => "assassin",
        CombatRole::Healer => "healer",
        CombatRole::Ranger => "ranger",
        CombatRole::Custom(label) => label.as_str(),
    }
}

fn parse_formation_members(val: Option<&Value>) -> Vec<FormationMemberSpec> {
    let mut out = Vec::new();
    let Some(Value::Array(arr)) = val else {
        return out;
    };
    for (idx, item) in arr.iter().enumerate() {
        match item {
            Value::String(id) => {
                out.push(FormationMemberSpec {
                    member_id: id.clone(),
                    role: CombatRole::Warrior,
                    alive: true,
                    legs_intact: true,
                });
            }
            Value::Object(m) => {
                let member_id = get_str(m, "member_id")
                    .or_else(|| get_str(m, "actor_id"))
                    .or_else(|| get_str(m, "id"))
                    .map(str::to_string)
                    .unwrap_or_else(|| format!("slot_{idx}"));
                let role = parse_combat_role(get_str(m, "role").unwrap_or("warrior"));
                let alive = m.get("alive").and_then(Value::as_bool).unwrap_or(true);
                let legs_intact = m
                    .get("legs_intact")
                    .and_then(Value::as_bool)
                    .unwrap_or(true);
                out.push(FormationMemberSpec {
                    member_id,
                    role,
                    alive,
                    legs_intact,
                });
            }
            _ => {}
        }
    }
    out
}

fn parse_obstacles(val: Option<&Value>) -> Vec<ObstacleCircle> {
    let mut out = Vec::new();
    let Some(Value::Array(arr)) = val else {
        return out;
    };
    for item in arr {
        if let Value::Object(m) = item {
            let center = parse_vec3_field(m, "center", [0.0, 0.0, 0.0]);
            let radius_m = m
                .get("radius_m")
                .and_then(Value::as_f64)
                .map(|v| v as f32)
                .unwrap_or(1.0);
            out.push(ObstacleCircle { center, radius_m });
        }
    }
    out
}

fn build_raid_brief(map: &Map<String, Value>) -> RaidEncounterBrief {
    let encounter_id = get_str(map, "encounter_id")
        .unwrap_or("squad_encounter")
        .to_string();
    let tick = map.get("tick").and_then(Value::as_u64).unwrap_or(0);
    let primary_target_id = get_str(map, "primary_target_id")
        .filter(|s| !s.trim().is_empty())
        .map(str::to_string);
    let enemy_healer_id = get_str(map, "enemy_healer_id")
        .filter(|s| !s.trim().is_empty())
        .map(str::to_string);
    let vip_ally_id = get_str(map, "vip_ally_id")
        .filter(|s| !s.trim().is_empty())
        .map(str::to_string);
    let trap_target_id = get_str(map, "trap_target_id")
        .filter(|s| !s.trim().is_empty())
        .map(str::to_string);

    let commander = match map.get("commander") {
        Some(Value::Object(c)) => Some(CommanderStatus {
            commander_id: get_str(c, "commander_id").unwrap_or("").to_string(),
            present_in_encounter: c
                .get("present_in_encounter")
                .and_then(Value::as_bool)
                .unwrap_or(true),
            alive: c.get("alive").and_then(Value::as_bool).unwrap_or(true),
            authorized: c
                .get("authorized")
                .and_then(Value::as_bool)
                .unwrap_or(true),
            squad_index: c.get("squad_index").and_then(Value::as_u64).unwrap_or(0) as usize,
        }),
        _ => None,
    };

    let mut squads = Vec::new();
    if let Some(Value::Array(arr)) = map.get("squads") {
        for (idx, item) in arr.iter().enumerate() {
            if let Value::Object(sq) = item {
                let member_ids: Vec<String> = match sq.get("member_ids") {
                    Some(Value::Array(m_arr)) => m_arr
                        .iter()
                        .filter_map(Value::as_str)
                        .map(str::to_string)
                        .collect(),
                    _ => Vec::new(),
                };
                let default_count = member_ids.len();
                squads.push(SquadState {
                    squad_index: sq
                        .get("squad_index")
                        .and_then(Value::as_u64)
                        .map(|v| v as usize)
                        .unwrap_or(idx),
                    living_count: sq
                        .get("living_count")
                        .and_then(Value::as_u64)
                        .map(|v| v as usize)
                        .unwrap_or(default_count),
                    member_ids,
                    has_healer: sq
                        .get("has_healer")
                        .and_then(Value::as_bool)
                        .unwrap_or(false),
                    has_tank: sq.get("has_tank").and_then(Value::as_bool).unwrap_or(true),
                    avg_hp_ratio01: sq
                        .get("avg_hp_ratio01")
                        .and_then(Value::as_f64)
                        .map(|v| v as f32)
                        .unwrap_or(1.0),
                    reachable_to_primary: sq
                        .get("reachable_to_primary")
                        .and_then(Value::as_bool)
                        .unwrap_or(true),
                    flank_corridor_open: sq
                        .get("flank_corridor_open")
                        .and_then(Value::as_bool)
                        .unwrap_or(false),
                    trap_hazard_available: sq
                        .get("trap_hazard_available")
                        .and_then(Value::as_bool)
                        .unwrap_or(false),
                    friendly_fire_safe: sq
                        .get("friendly_fire_safe")
                        .and_then(Value::as_bool)
                        .unwrap_or(true),
                });
            }
        }
    }

    RaidEncounterBrief {
        encounter_id,
        tick,
        primary_target_id,
        enemy_healer_id,
        vip_ally_id,
        trap_target_id,
        commander,
        squads,
    }
}

fn parse_rank(raw: &str) -> Rank {
    match raw.trim().to_ascii_lowercase().as_str() {
        "minion" => Rank::Minion,
        "elite" => Rank::Elite,
        "boss" => Rank::Boss,
        _ => Rank::Common,
    }
}

fn parse_tactical_units(val: Option<&Value>) -> Vec<TacticalUnit> {
    let mut out = Vec::new();
    let Some(Value::Array(arr)) = val else {
        return out;
    };
    for (idx, item) in arr.iter().enumerate() {
        if let Value::Object(u) = item {
            let sub_tags: Vec<SubTag> = match u.get("sub_tags") {
                Some(Value::Array(tags)) => tags
                    .iter()
                    .filter_map(Value::as_str)
                    .filter_map(|t| match t.trim().to_ascii_lowercase().as_str() {
                        "commander" => Some(SubTag::Commander),
                        "strategist" => Some(SubTag::Strategist),
                        _ => None,
                    })
                    .collect(),
                _ => Vec::new(),
            };
            out.push(TacticalUnit {
                unit_id: get_str(u, "unit_id")
                    .or_else(|| get_str(u, "actor_id"))
                    .map(str::to_string)
                    .unwrap_or_else(|| format!("unit_{idx}")),
                team: u.get("team").and_then(Value::as_u64).unwrap_or(0) as u32,
                hp_ratio01: u
                    .get("hp_ratio01")
                    .or_else(|| u.get("hp_ratio"))
                    .and_then(Value::as_f64)
                    .map(|v| v as f32)
                    .unwrap_or(1.0),
                rank: parse_rank(get_str(u, "rank").unwrap_or("common")),
                role: parse_combat_role(get_str(u, "role").unwrap_or("warrior")),
                sub_tags,
                position: parse_vec3_field(u, "position", [0.0, 0.0, 0.0]),
                is_wet: u.get("is_wet").and_then(Value::as_bool).unwrap_or(false),
                near_oil: u.get("near_oil").and_then(Value::as_bool).unwrap_or(false),
            });
        }
    }
    out
}

// -----------------------------------------------------------------------------
// Wave 13B-2 Ecosystem Migration Request Structs & Zero-Panic JSON Parsers
// -----------------------------------------------------------------------------
// Note: `seed_gdext` does not depend on `serde` directly, so request structs are
// parsed from `serde_json::Map` while reusing `serde_json::from_value` for canonical
// `seed_core` enums (`EcologicalTrophicTier`, `NpcSchedulePhase`, `SocietyWeather`,
// `WorldEventKind`, and `WildMonsterSpecies` PascalCase + snake_case aliases).

struct DiurnalLairShiftRequest {
    species: WildMonsterSpecies,
    tier: ecosystem_migration::EcologicalTrophicTier,
    phase: NpcSchedulePhase,
    weather: SocietyWeather,
    is_ashfall: bool,
}

struct PredatorPreyEncounterRequest {
    predator: WildMonsterSpecies,
    predator_tier: ecosystem_migration::EcologicalTrophicTier,
    prey: WildMonsterSpecies,
    prey_tier: ecosystem_migration::EcologicalTrophicTier,
    prey_group_size: u32,
    wind_dir_deg: f32,
    distance_m: f32,
    seed: u64,
}

struct BiomeEcosystemMigrationRequest {
    populations: Vec<ecosystem_migration::BiomeEcologyPopulation>,
    weather: SocietyWeather,
    is_ashfall: bool,
    active_event: Option<world_event_scheduler::WorldEventKind>,
    day_index: u64,
    seed: u64,
}

fn parse_ecosystem_species_value(val: &Value, field: &str) -> Result<WildMonsterSpecies, String> {
    let raw = val
        .as_str()
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .ok_or_else(|| format!("invalid_{field}_type"))?;
    if let Some(sp) = WildMonsterSpecies::from_id(raw) {
        return Ok(sp);
    }
    serde_json::from_value::<WildMonsterSpecies>(Value::String(raw.to_string()))
        .map_err(|_| format!("unknown_{field}: {raw}"))
}

fn parse_ecosystem_species_field(
    map: &Map<String, Value>,
    primary: &str,
    alias: &str,
) -> Result<WildMonsterSpecies, String> {
    let val = map
        .get(primary)
        .or_else(|| map.get(alias))
        .ok_or_else(|| format!("missing_{primary}"))?;
    parse_ecosystem_species_value(val, primary)
}

fn parse_trophic_tier_field(
    map: &Map<String, Value>,
    key: &str,
) -> Result<ecosystem_migration::EcologicalTrophicTier, String> {
    let val = map.get(key).ok_or_else(|| format!("missing_{key}"))?;
    serde_json::from_value::<ecosystem_migration::EcologicalTrophicTier>(val.clone())
        .map_err(|err| format!("invalid_{key}: {err}"))
}

fn parse_schedule_phase_field(
    map: &Map<String, Value>,
    primary: &str,
    alias: &str,
) -> Result<NpcSchedulePhase, String> {
    let val = map
        .get(primary)
        .or_else(|| map.get(alias))
        .ok_or_else(|| format!("missing_{primary}"))?;
    if let Some(raw) = val.as_str() {
        let lower = raw.trim().to_ascii_lowercase();
        let norm = match lower.as_str() {
            "afternoon" => "midday",
            "dusk" => "evening",
            "midnight" => "night",
            other => other,
        };
        return serde_json::from_value::<NpcSchedulePhase>(Value::String(norm.to_string()))
            .map_err(|err| format!("invalid_{primary}: {err}"));
    }
    Err(format!("invalid_{primary}_type"))
}

fn parse_optional_weather_field(
    map: &Map<String, Value>,
    key: &str,
) -> Result<SocietyWeather, String> {
    match map.get(key) {
        None | Some(Value::Null) => Ok(SocietyWeather::Clear),
        Some(val) => {
            if let Some(raw) = val.as_str() {
                let norm = raw.trim().to_ascii_lowercase();
                let canonical = match norm.as_str() {
                    "heavy_rain" | "drizzle" => "rain",
                    "thunderstorm" => "storm",
                    "blizzard" | "frost" => "snow",
                    "ashfall" | "ash" | "fog" | "foggy" | "mist" | "misty" => "clear",
                    other => other,
                };
                return serde_json::from_value::<SocietyWeather>(Value::String(
                    canonical.to_string(),
                ))
                .map_err(|err| format!("invalid_{key}: {err}"));
            }
            Err(format!("invalid_{key}_type"))
        }
    }
}

fn parse_optional_bool_field(
    map: &Map<String, Value>,
    key: &str,
    default_val: bool,
) -> Result<bool, String> {
    match map.get(key) {
        None | Some(Value::Null) => Ok(default_val),
        Some(Value::Bool(b)) => Ok(*b),
        Some(_) => Err(format!("invalid_{key}_type")),
    }
}

fn parse_optional_u64_field(
    map: &Map<String, Value>,
    key: &str,
    default_val: u64,
) -> Result<u64, String> {
    match map.get(key) {
        None | Some(Value::Null) => Ok(default_val),
        Some(val) => val
            .as_u64()
            .ok_or_else(|| format!("invalid_{key}_type")),
    }
}

fn parse_optional_u32_field(
    map: &Map<String, Value>,
    key: &str,
    default_val: u32,
) -> Result<u32, String> {
    let raw = parse_optional_u64_field(map, key, u64::from(default_val))?;
    Ok(raw.min(u64::from(u32::MAX)) as u32)
}

fn parse_optional_f32_field(
    map: &Map<String, Value>,
    key: &str,
    default_val: f32,
) -> Result<f32, String> {
    match map.get(key) {
        None | Some(Value::Null) => Ok(default_val),
        Some(val) => val
            .as_f64()
            .map(|v| v as f32)
            .ok_or_else(|| format!("invalid_{key}_type")),
    }
}

fn parse_required_f32_field(map: &Map<String, Value>, key: &str) -> Result<f32, String> {
    let val = map.get(key).ok_or_else(|| format!("missing_{key}"))?;
    val.as_f64()
        .map(|v| v as f32)
        .ok_or_else(|| format!("invalid_{key}_type"))
}

fn parse_optional_world_event_field(
    map: &Map<String, Value>,
    key: &str,
) -> Result<Option<world_event_scheduler::WorldEventKind>, String> {
    match map.get(key) {
        None | Some(Value::Null) => Ok(None),
        Some(Value::String(s)) if s.trim().is_empty() => Ok(None),
        Some(val) => serde_json::from_value::<world_event_scheduler::WorldEventKind>(val.clone())
            .map(Some)
            .map_err(|err| format!("invalid_{key}: {err}")),
    }
}

fn parse_diurnal_lair_shift_request(
    map: &Map<String, Value>,
) -> Result<DiurnalLairShiftRequest, String> {
    Ok(DiurnalLairShiftRequest {
        species: parse_ecosystem_species_field(map, "species", "species_id")?,
        tier: parse_trophic_tier_field(map, "tier")?,
        phase: parse_schedule_phase_field(map, "phase", "schedule_phase")?,
        weather: parse_optional_weather_field(map, "weather")?,
        is_ashfall: parse_optional_bool_field(map, "is_ashfall", false)?,
    })
}

fn parse_predator_prey_encounter_request(
    map: &Map<String, Value>,
) -> Result<PredatorPreyEncounterRequest, String> {
    Ok(PredatorPreyEncounterRequest {
        predator: parse_ecosystem_species_field(map, "predator", "predator_species")?,
        predator_tier: parse_trophic_tier_field(map, "predator_tier")?,
        prey: parse_ecosystem_species_field(map, "prey", "prey_species")?,
        prey_tier: parse_trophic_tier_field(map, "prey_tier")?,
        prey_group_size: parse_optional_u32_field(map, "prey_group_size", 1)?,
        wind_dir_deg: parse_optional_f32_field(map, "wind_dir_deg", 0.0)?,
        distance_m: parse_required_f32_field(map, "distance_m")?,
        seed: parse_optional_u64_field(map, "seed", 0)?,
    })
}

fn parse_biome_ecosystem_migration_request(
    map: &Map<String, Value>,
) -> Result<BiomeEcosystemMigrationRequest, String> {
    let pops_val = map
        .get("populations")
        .ok_or_else(|| "missing_populations".to_string())?;
    let pops_arr = pops_val
        .as_array()
        .ok_or_else(|| "expected_populations_array".to_string())?;

    let mut populations = Vec::with_capacity(pops_arr.len());
    for (idx, item) in pops_arr.iter().enumerate() {
        let obj = item
            .as_object()
            .ok_or_else(|| format!("populations[{idx}]_expected_object"))?;
        let sub_biome_id = get_str(obj, "sub_biome_id")
            .ok_or_else(|| format!("populations[{idx}]_missing_sub_biome_id"))?
            .to_string();
        let species = parse_ecosystem_species_field(obj, "species", "species_id")
            .map_err(|e| format!("populations[{idx}]_{e}"))?;
        let tier = parse_trophic_tier_field(obj, "tier")
            .map_err(|e| format!("populations[{idx}]_{e}"))?;
        let headcount = parse_optional_u32_field(obj, "headcount", 0)
            .map_err(|e| format!("populations[{idx}]_{e}"))?;
        let hunger_01 = parse_optional_f32_field(obj, "hunger_01", 0.0)
            .map_err(|e| format!("populations[{idx}]_{e}"))?;
        let threat_pressure_01 = parse_optional_f32_field(obj, "threat_pressure_01", 0.0)
            .map_err(|e| format!("populations[{idx}]_{e}"))?;
        let home_lair_tier = parse_optional_u64_field(obj, "home_lair_tier", 1)
            .map_err(|e| format!("populations[{idx}]_{e}"))?
            .min(u64::from(u8::MAX)) as u8;
        populations.push(ecosystem_migration::BiomeEcologyPopulation {
            sub_biome_id,
            species,
            tier,
            headcount,
            hunger_01,
            threat_pressure_01,
            home_lair_tier,
        });
    }

    Ok(BiomeEcosystemMigrationRequest {
        populations,
        weather: parse_optional_weather_field(map, "weather")?,
        is_ashfall: parse_optional_bool_field(map, "is_ashfall", false)?,
        active_event: parse_optional_world_event_field(map, "active_event")?,
        day_index: parse_optional_u64_field(map, "day_index", 0)?,
        seed: parse_optional_u64_field(map, "seed", 0)?,
    })
}

// -----------------------------------------------------------------------------
// Track #8 Wave 2 Living Ecosystem Guild AI Zero-Panic JSON Parsers
// -----------------------------------------------------------------------------

fn parse_guild_tags_json(raw: &str) -> Vec<String> {
    let trimmed = raw.trim();
    if trimmed.is_empty() {
        return Vec::new();
    }
    if let Ok(Value::Array(arr)) = serde_json::from_str::<Value>(trimmed) {
        return arr
            .into_iter()
            .filter_map(|v| match v {
                Value::String(s) => {
                    let t = s.trim().to_string();
                    if t.is_empty() {
                        None
                    } else {
                        Some(t)
                    }
                }
                _ => None,
            })
            .collect();
    }
    trimmed
        .split(',')
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(str::to_string)
        .collect()
}

fn parse_vec3_list(val: Option<&Value>) -> Vec<[f32; 3]> {
    let mut out = Vec::new();
    if let Some(Value::Array(arr)) = val {
        for item in arr {
            if let Some(v) = parse_vec3_opt(item) {
                out.push(v);
            }
        }
    }
    out
}

fn parse_guild_actors_json(raw: &str) -> Result<Vec<GuildActorInput>, String> {
    let trimmed = raw.trim();
    if trimmed.is_empty() || trimmed == "[]" {
        return Ok(Vec::new());
    }
    if let Ok(parsed) = serde_json::from_str::<Vec<GuildActorInput>>(trimmed) {
        return Ok(parsed);
    }
    let val = serde_json::from_str::<Value>(trimmed).map_err(|e| e.to_string())?;
    let arr = val
        .as_array()
        .ok_or_else(|| "expected_json_array".to_string())?;
    let mut out = Vec::with_capacity(arr.len());
    for (idx, item) in arr.iter().enumerate() {
        let obj = item
            .as_object()
            .ok_or_else(|| format!("actors[{idx}]_expected_object"))?;
        let id = get_str(obj, "id")
            .or_else(|| get_str(obj, "actor_id"))
            .map(str::to_string)
            .unwrap_or_else(|| format!("guild_actor_{idx}"));
        let tags: Vec<String> = match obj.get("tags") {
            Some(Value::Array(t_arr)) => t_arr
                .iter()
                .filter_map(Value::as_str)
                .map(str::to_string)
                .collect(),
            _ => Vec::new(),
        };
        let guild = match get_str(obj, "guild").and_then(EcologyGuild::from_str_id) {
            Some(g) => g,
            None => {
                let sp = get_str(obj, "species_id")
                    .or_else(|| get_str(obj, "family_id"))
                    .or_else(|| get_str(obj, "entry_id"))
                    .unwrap_or("");
                classify_ecology_guild(sp, &tags)
            }
        };
        let pos = parse_vec3_field(obj, "pos", [0.0, 0.0, 0.0]);
        let vel = parse_vec3_field(obj, "vel", [0.0, 0.0, 0.0]);
        let home_pos = parse_vec3_field(obj, "home_pos", pos);
        let hp_ratio = obj
            .get("hp_ratio")
            .and_then(Value::as_f64)
            .map(|v| v as f32)
            .unwrap_or(1.0);
        let energy01 = obj
            .get("energy01")
            .and_then(Value::as_f64)
            .map(|v| v as f32)
            .unwrap_or(0.8);
        let has_web_anchor = obj
            .get("has_web_anchor")
            .and_then(Value::as_bool)
            .unwrap_or(false);
        let scatter_timer_s = obj
            .get("scatter_timer_s")
            .and_then(Value::as_f64)
            .map(|v| v as f32)
            .unwrap_or(0.0);
        let role_index = obj
            .get("role_index")
            .and_then(Value::as_u64)
            .unwrap_or(idx as u64)
            .min(u64::from(u32::MAX)) as u32;
        let pack_size = obj
            .get("pack_size")
            .and_then(Value::as_u64)
            .unwrap_or(1)
            .clamp(1, u64::from(u32::MAX)) as u32;
        let is_venomous = obj
            .get("is_venomous")
            .and_then(Value::as_bool)
            .unwrap_or(false);
        out.push(GuildActorInput {
            id,
            guild,
            pos,
            vel,
            home_pos,
            hp_ratio,
            energy01,
            has_web_anchor,
            scatter_timer_s,
            role_index,
            pack_size,
            is_venomous,
        });
    }
    Ok(out)
}

fn parse_guild_stimuli_json(raw: &str) -> Result<GuildWorldStimuli, String> {
    let trimmed = raw.trim();
    if trimmed.is_empty() || trimmed == "{}" {
        return Ok(GuildWorldStimuli::default());
    }
    if let Ok(parsed) = serde_json::from_str::<GuildWorldStimuli>(trimmed) {
        return Ok(parsed);
    }
    let map = parse_json_object(trimmed)?;
    let mut stim = GuildWorldStimuli::default();
    if let Some(t) = map.get("tick").and_then(Value::as_u64) {
        stim.tick = t;
    }
    if let Some(dt) = map.get("dt_sec").and_then(Value::as_f64) {
        stim.dt_sec = dt as f32;
    }
    if let Some(dp) = map.get("day_phase01").and_then(Value::as_f64) {
        stim.day_phase01 = dp as f32;
    }
    if let Some(r) = map.get("is_raining").and_then(Value::as_bool) {
        stim.is_raining = r;
    }
    if let Some(p) = map.get("player_pos").and_then(parse_vec3_opt) {
        stim.player_pos = p;
    }
    if let Some(ps) = map.get("player_speed").and_then(Value::as_f64) {
        stim.player_speed = ps as f32;
    }
    if let Some(sp) = map.get("player_splashing").and_then(Value::as_bool) {
        stim.player_splashing = sp;
    }
    stim.nearby_fire_pos = map.get("nearby_fire_pos").and_then(parse_vec3_opt);
    stim.nearby_water_pos = map.get("nearby_water_pos").and_then(parse_vec3_opt);
    stim.treasure_nodes = parse_vec3_list(map.get("treasure_nodes"));
    stim.moving_chase_targets = parse_vec3_list(map.get("moving_chase_targets"));
    stim.flower_or_perch_nodes = parse_vec3_list(map.get("flower_or_perch_nodes"));
    stim.threat_pos = map.get("threat_pos").and_then(parse_vec3_opt);
    if let Some(tl) = map.get("threat_level01").and_then(Value::as_f64) {
        stim.threat_level01 = tl as f32;
    }
    stim.insect_prey_pos = map.get("insect_prey_pos").and_then(parse_vec3_opt);
    Ok(stim)
}
