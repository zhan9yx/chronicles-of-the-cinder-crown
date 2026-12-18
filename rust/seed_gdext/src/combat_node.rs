//! Godot `Node` wrapper exposing read-only runtime epoch/revision binding and
//! command envelope construction targeting `SeedRuntimeNode.submit`, alongside
//! M1 backwards-compatible local demo encounter helpers.
//! Never acts as a second authoritative world ledger.

use godot::prelude::*;
use seed_core::combat::{
    CombatEngine, CombatMode, CombatantState, SkillDef, SwingPhase, WeaponSwingArchetype,
};
use seed_core::rng::SeedRng;
use seed_core::serde_json::{self, Map, Value};
use seed_core::status::{StatusRegistry, StatusStore};
use std::collections::BTreeMap;

#[derive(GodotClass)]
#[class(base=Node)]
pub struct SeedCombatNode {
    base: Base<Node>,
    engine: CombatEngine,
    status_registry: StatusRegistry,
    status_store: StatusStore,
    rng: SeedRng,
    bound_epoch: u64,
    bound_revision: u64,
}

#[godot_api]
impl INode for SeedCombatNode {
    fn init(base: Base<Node>) -> Self {
        Self {
            base,
            engine: CombatEngine::new(),
            status_registry: StatusRegistry::with_builtin_rules(),
            status_store: StatusStore::new(),
            rng: SeedRng::from_seed(1),
            bound_epoch: 0,
            bound_revision: 0,
        }
    }
}

#[godot_api]
impl SeedCombatNode {
    // -------------------------------------------------------------------------
    // Blueprint 3.1 / 204B Read-Only Binding & Command Envelope Forwarding
    // -------------------------------------------------------------------------

    /// Bind this combat projection/forwarding node to the authoritative runtime epoch and revision.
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
            "SeedCombatNode",
            self.bound_epoch,
            self.bound_revision,
            &command_id.to_string(),
            &kind.to_string(),
            &body_json.to_string(),
        )
    }

    // -------------------------------------------------------------------------
    // M1 Backwards-Compatible Demo Helpers
    // -------------------------------------------------------------------------

    /// Start a deterministic 2-combatant demo encounter (`hero` vs `cinder_raider`).
    #[func]
    pub fn start_demo_encounter(&mut self, seed: i64, turn_based: bool) -> bool {
        self.rng = SeedRng::from_seed(seed as u64);
        self.status_store = StatusStore::new();
        let mode = if turn_based {
            CombatMode::TurnBased
        } else {
            CombatMode::Realtime
        };

        let hero = CombatantState {
            actor_id: "hero".to_string(),
            team: 0,
            hp: 120.0,
            max_hp: 120.0,
            stamina: 100.0,
            max_stamina: 100.0,
            mana: 80.0,
            max_mana: 80.0,
            poise: 60.0,
            max_poise: 60.0,
            attack_power: 24.0,
            defense: 8.0,
            crit_chance01: 0.15,
            position: [0.0, 0.0, 0.0],
            cooldowns: BTreeMap::new(),
            threat_table: BTreeMap::new(),
            swing_phase: SwingPhase::Idle,
            swing_ticks_remaining: 0,
            alive: true,
        };

        let raider = CombatantState {
            actor_id: "cinder_raider".to_string(),
            team: 1,
            hp: 100.0,
            max_hp: 100.0,
            stamina: 90.0,
            max_stamina: 90.0,
            mana: 40.0,
            max_mana: 40.0,
            poise: 50.0,
            max_poise: 50.0,
            attack_power: 18.0,
            defense: 6.0,
            crit_chance01: 0.10,
            position: [2.0, 0.0, 0.0],
            cooldowns: BTreeMap::new(),
            threat_table: BTreeMap::new(),
            swing_phase: SwingPhase::Idle,
            swing_ticks_remaining: 0,
            alive: true,
        };

        self.engine.start_encounter(
            format!("demo_encounter_{seed}"),
            mode,
            vec![hero, raider],
            0,
        );
        true
    }

    /// Seamlessly toggle between real-time and turn-based combat modes.
    #[func]
    pub fn toggle_mode(&mut self) -> GString {
        let mode = self.engine.toggle_mode();
        let label = match mode {
            CombatMode::Realtime => "realtime",
            CombatMode::TurnBased => "turn_based",
        };
        GString::from(label)
    }

    /// Execute a built-in demo skill (`slash`, `fire_bolt`, `heavy_cleave`) from
    /// `caster_id` against `target_id`, returning the outcome or error as JSON.
    #[func]
    pub fn execute_demo_skill(
        &mut self,
        caster_id: GString,
        target_id: GString,
        skill_id: GString,
        now_tick: i64,
    ) -> GString {
        let skill_key = skill_id.to_string();
        let skill = build_demo_skill(&skill_key);
        let tick = now_tick.max(0) as u64;
        match self.engine.execute_skill(
            &caster_id.to_string(),
            &target_id.to_string(),
            &skill,
            &mut self.status_store,
            &self.status_registry,
            &mut self.rng,
            tick,
        ) {
            Ok(outcome) => match serde_json::to_string(&outcome) {
                Ok(json) => GString::from(json.as_str()),
                Err(err) => {
                    godot_error!("SeedCombatNode::execute_demo_skill serialize error: {}", err);
                    GString::from("{\"ok\":false,\"error\":\"serialization_failed\"}")
                }
            },
            Err(err) => {
                let mut map = Map::new();
                map.insert("ok".to_string(), Value::Bool(false));
                map.insert("error".to_string(), Value::String(err.to_string()));
                let json = Value::Object(map).to_string();
                GString::from(json.as_str())
            }
        }
    }

    /// Advance combat swing phases, cooldowns, and active combatant statuses to `now_tick`.
    #[func]
    pub fn step_tick(&mut self, now_tick: i64) {
        let tick = now_tick.max(0) as u64;
        self.engine.step_tick(tick);
        let _ = self.status_store.step(&self.status_registry, tick);
    }

    /// End the active encounter and return the `EncounterSummary` as JSON.
    #[func]
    pub fn end_encounter(&mut self, reason: GString, now_tick: i64) -> GString {
        let tick = now_tick.max(0) as u64;
        match self.engine.end_encounter(&reason.to_string(), tick) {
            Some(summary) => match serde_json::to_string(&summary) {
                Ok(json) => GString::from(json.as_str()),
                Err(err) => {
                    godot_error!("SeedCombatNode::end_encounter serialize error: {}", err);
                    GString::from("{\"ok\":false,\"error\":\"serialization_failed\"}")
                }
            },
            None => GString::from("{\"ok\":false,\"error\":\"no_active_encounter\"}"),
        }
    }

    /// Serialize the full combat engine state as JSON.
    #[func]
    pub fn state_json(&self) -> GString {
        match self.engine.state_json() {
            Ok(json) => GString::from(json.as_str()),
            Err(err) => {
                godot_error!("SeedCombatNode::state_json failed: {}", err);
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

fn build_demo_skill(skill_id: &str) -> SkillDef {
    match skill_id {
        "fire_bolt" => SkillDef {
            skill_id: "fire_bolt".to_string(),
            name: "Fire Bolt".to_string(),
            stamina_cost: 0.0,
            mana_cost: 12.0,
            cooldown_ticks: 20,
            base_damage: 22.0,
            poise_damage: 10.0,
            element: "fire".to_string(),
            swing_archetype: WeaponSwingArchetype::StaffCast,
            windup_ticks: 3,
            active_ticks: 2,
            recovery_ticks: 4,
            range_m: 12.0,
        },
        "heavy_cleave" => SkillDef {
            skill_id: "heavy_cleave".to_string(),
            name: "Heavy Cleave".to_string(),
            stamina_cost: 24.0,
            mana_cost: 0.0,
            cooldown_ticks: 30,
            base_damage: 34.0,
            poise_damage: 30.0,
            element: "physical".to_string(),
            swing_archetype: WeaponSwingArchetype::SwordCleave,
            windup_ticks: 5,
            active_ticks: 3,
            recovery_ticks: 6,
            range_m: 3.5,
        },
        _ => SkillDef {
            skill_id: if skill_id.trim().is_empty() {
                "slash".to_string()
            } else {
                skill_id.to_string()
            },
            name: "Slash".to_string(),
            stamina_cost: 10.0,
            mana_cost: 0.0,
            cooldown_ticks: 8,
            base_damage: 16.0,
            poise_damage: 14.0,
            element: "physical".to_string(),
            swing_archetype: WeaponSwingArchetype::SwordSlash,
            windup_ticks: 2,
            active_ticks: 2,
            recovery_ticks: 3,
            range_m: 3.0,
        },
    }
}
