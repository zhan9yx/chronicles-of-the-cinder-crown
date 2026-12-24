//! Godot `Node` wrapper exposing read-only runtime epoch/revision binding and
//! command envelope construction targeting `SeedRuntimeNode.submit`, alongside
//! M1 backwards-compatible local demo encounter helpers.
//! Never acts as a second authoritative world ledger.

use crate::character_motion_node::{json_to_variant, variant_to_json};
use godot::prelude::*;
use seed_core::combat::{
    CombatClock, CombatEngine, CombatIntent, CombatIntentKind, CombatMode, CombatState,
    CombatantState, DualModeCombatant, SkillDef, SwingPhase, WeaponSwingArchetype, step_combat_ms,
    submit_action, switch_clock,
};
use seed_core::combat_rules::{CombatEnvironment, DefenseKind};
use seed_core::combat_tactics::build_tactical_preview;
use seed_core::encounter::{compose_full_8_archetype_showcase, default_archetype_weapons};
use seed_core::rng::SeedRng;
use seed_core::serde_json::{self, Map, Value};
use seed_core::status::{StatusRegistry, StatusStore};
use std::collections::BTreeMap;

#[derive(GodotClass)]
#[class(base=Node)]
pub struct SeedCombatNode {
    base: Base<Node>,
    engine: CombatEngine,
    dual_state: Option<CombatState>,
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
            dual_state: None,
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
        let clock = CombatClock::from(mode);
        let mut dual_hero = DualModeCombatant::new("hero", 0, 120.0, [0.0, 0.0, 0.0]);
        dual_hero.attack_power = 24.0;
        dual_hero.defense = 8.0;
        dual_hero.crit_chance01 = 0.15;
        let mut dual_raider = DualModeCombatant::new("cinder_raider", 1, 100.0, [2.0, 0.0, 0.0]);
        dual_raider.archetype = Some("melee_bruiser".to_string());
        dual_raider.attack_power = 18.0;
        dual_raider.defense = 6.0;
        dual_raider.crit_chance01 = 0.10;
        self.dual_state = Some(CombatState::new(
            format!("demo_encounter_{seed}"),
            clock,
            seed as u64,
            vec![dual_hero, dual_raider],
            default_archetype_weapons(),
            CombatEnvironment::new(),
        ));
        true
    }

    /// Seamlessly toggle between real-time and turn-based combat modes.
    #[func]
    pub fn toggle_mode(&mut self) -> GString {
        let mode = self.engine.toggle_mode();
        if let Some(ref mut state) = self.dual_state {
            let _ = switch_clock(state, CombatClock::from(mode));
        }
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

    // -------------------------------------------------------------------------
    // M3-07 Astra §5.2 Unified Real-Time + Tactical Turn-Based Bridge
    // -------------------------------------------------------------------------

    /// Start a full 8-archetype dual-mode showcase encounter on the unified `CombatState`.
    #[func]
    pub fn start_dual_mode_encounter(&mut self, seed: i64, tactical_turns: bool) -> VarDictionary {
        let clock = if tactical_turns {
            CombatClock::TacticalTurns
        } else {
            CombatClock::RealTime
        };
        let state = compose_full_8_archetype_showcase(seed as u64, clock);
        let encounter_id = state.encounter_id.clone();
        let count = state.combatants.len() as u64;
        self.dual_state = Some(state);
        self.engine.set_mode(CombatMode::from(clock));

        let mut out = Map::new();
        out.insert("ok".to_string(), Value::Bool(true));
        out.insert("encounter_id".to_string(), Value::String(encounter_id));
        out.insert(
            "active_clock".to_string(),
            Value::String(clock.as_str().to_string()),
        );
        out.insert("combatant_count".to_string(), Value::from(count));
        value_to_dict(&Value::Object(out))
    }

    /// Submit a unified combat intent dictionary through `seed_core::combat::submit_action`.
    #[func]
    pub fn submit_action_dict(&mut self, intent_dict: VarDictionary) -> VarDictionary {
        let Some(ref mut state) = self.dual_state else {
            return error_dict("no_active_encounter", "no active dual-mode combat state");
        };
        let raw_val = variant_to_json(&intent_dict.to_variant());
        let (intent, clock) = match parse_intent_from_json(&raw_val, state.active_clock) {
            Ok(parsed) => parsed,
            Err(msg) => return error_dict("invalid_intent", &msg),
        };
        match submit_action(state, intent, clock) {
            Ok(receipt) => {
                self.engine.set_mode(CombatMode::from(state.active_clock));
                match serde_json::to_value(&receipt) {
                    Ok(v) => value_to_dict(&v),
                    Err(e) => error_dict("serialization_failed", &e.to_string()),
                }
            }
            Err(err) => error_dict("action_rejected", &err.to_string()),
        }
    }

    /// Losslessly switch combat clock (`"real_time"`, `"tactical_turns"`, or `"toggle"`).
    #[func]
    pub fn switch_combat_clock(&mut self, target_clock: GString) -> VarDictionary {
        let label = target_clock.to_string();
        let Some(ref mut state) = self.dual_state else {
            return error_dict("no_active_encounter", "no active dual-mode combat state");
        };
        let next_clock = if label.trim().eq_ignore_ascii_case("toggle") {
            match state.active_clock {
                CombatClock::RealTime => CombatClock::TacticalTurns,
                CombatClock::TacticalTurns => CombatClock::RealTime,
            }
        } else {
            match CombatClock::from_label(&label) {
                Some(c) => c,
                None => {
                    return error_dict(
                        "invalid_clock",
                        &format!("unknown combat clock label '{label}'"),
                    );
                }
            }
        };
        let receipt = switch_clock(state, next_clock);
        self.engine.set_mode(CombatMode::from(receipt.to));
        let mut out = match serde_json::to_value(&receipt) {
            Ok(Value::Object(map)) => map,
            _ => Map::new(),
        };
        out.insert("ok".to_string(), Value::Bool(true));
        out.insert(
            "active_clock".to_string(),
            Value::String(receipt.to.as_str().to_string()),
        );
        value_to_dict(&Value::Object(out))
    }

    /// Return the currently active combat clock label (`"real_time"` or `"tactical_turns"`).
    #[func]
    pub fn get_active_clock(&self) -> GString {
        let clock = self
            .dual_state
            .as_ref()
            .map(|s| s.active_clock)
            .unwrap_or_else(|| CombatClock::from(self.engine.mode()));
        GString::from(clock.as_str())
    }

    /// Build tactical UI preview metadata (path cost, AP/resource cost, hit/crit expectation,
    /// elemental chain, ledge hazard, and destructible cover) from a request dictionary.
    #[func]
    pub fn get_tactical_preview(&self, request: VarDictionary) -> VarDictionary {
        let Some(ref state) = self.dual_state else {
            return error_dict("no_active_encounter", "no active dual-mode combat state");
        };
        let raw = variant_to_json(&request.to_variant());
        let actor_id = raw
            .get("actor_id")
            .and_then(Value::as_str)
            .unwrap_or_default();
        if actor_id.trim().is_empty() {
            return error_dict("invalid_request", "actor_id is required");
        }
        let weapon_id = raw
            .get("weapon_id")
            .and_then(Value::as_str)
            .filter(|s| !s.trim().is_empty());
        let target_id = raw
            .get("target_id")
            .and_then(Value::as_str)
            .filter(|s| !s.trim().is_empty());
        let move_dest = raw.get("move_destination").and_then(parse_vec3_json);

        let preview = build_tactical_preview(state, actor_id, weapon_id, target_id, move_dest);
        match serde_json::to_value(&preview) {
            Ok(Value::Object(mut map)) => {
                map.insert("ok".to_string(), Value::Bool(true));
                value_to_dict(&Value::Object(map))
            }
            Ok(v) => value_to_dict(&v),
            Err(e) => error_dict("serialization_failed", &e.to_string()),
        }
    }

    /// Advance the unified dual-mode combat simulation clock by `delta_ms` milliseconds.
    #[func]
    pub fn step_dual_combat_ms(&mut self, delta_ms: i64) -> VarDictionary {
        let Some(ref mut state) = self.dual_state else {
            return error_dict("no_active_encounter", "no active dual-mode combat state");
        };
        let events = step_combat_ms(state, delta_ms.max(0) as u64);
        let mut out = Map::new();
        out.insert("ok".to_string(), Value::Bool(true));
        out.insert("sim_ms".to_string(), Value::from(state.sim_ms));
        out.insert(
            "active_clock".to_string(),
            Value::String(state.active_clock.as_str().to_string()),
        );
        out.insert(
            "events".to_string(),
            serde_json::to_value(&events).unwrap_or(Value::Array(Vec::new())),
        );
        value_to_dict(&Value::Object(out))
    }

    /// Capture the full deterministic dual-mode `CombatState` snapshot as JSON.
    #[func]
    pub fn capture_combat_state_json(&self) -> GString {
        if let Some(ref state) = self.dual_state {
            match state.to_json() {
                Ok(json) => GString::from(json.as_str()),
                Err(err) => {
                    godot_error!("SeedCombatNode::capture_combat_state_json failed: {}", err);
                    GString::from("{}")
                }
            }
        } else {
            self.state_json()
        }
    }

    /// Deterministically restore a previously captured dual-mode `CombatState` JSON snapshot.
    #[func]
    pub fn restore_combat_state_json(&mut self, snapshot_json: GString) -> VarDictionary {
        let raw = snapshot_json.to_string();
        match CombatState::from_json(&raw) {
            Ok(restored) => {
                let encounter_id = restored.encounter_id.clone();
                let clock = restored.active_clock;
                let sim_ms = restored.sim_ms;
                let mode_switches = restored.mode_switches;
                self.engine.set_mode(CombatMode::from(clock));
                self.dual_state = Some(restored);

                let mut out = Map::new();
                out.insert("ok".to_string(), Value::Bool(true));
                out.insert("encounter_id".to_string(), Value::String(encounter_id));
                out.insert(
                    "active_clock".to_string(),
                    Value::String(clock.as_str().to_string()),
                );
                out.insert("sim_ms".to_string(), Value::from(sim_ms));
                out.insert("mode_switches".to_string(), Value::from(mode_switches));
                value_to_dict(&Value::Object(out))
            }
            Err(err) => error_dict("invalid_snapshot_json", &err.to_string()),
        }
    }
}

fn value_to_dict(val: &Value) -> VarDictionary {
    json_to_variant(val).try_to().unwrap_or_default()
}

fn error_dict(code: &str, message: &str) -> VarDictionary {
    let mut map = Map::new();
    map.insert("ok".to_string(), Value::Bool(false));
    map.insert("code".to_string(), Value::String(code.to_string()));
    map.insert("error".to_string(), Value::String(message.to_string()));
    value_to_dict(&Value::Object(map))
}

fn parse_vec3_json(val: &Value) -> Option<[f32; 3]> {
    if let Some(arr) = val.as_array() {
        if arr.len() >= 3 {
            let x = arr[0].as_f64()? as f32;
            let y = arr[1].as_f64()? as f32;
            let z = arr[2].as_f64()? as f32;
            if x.is_finite() && y.is_finite() && z.is_finite() {
                return Some([x, y, z]);
            }
        }
    } else if let Some(obj) = val.as_object() {
        let x = obj.get("x")?.as_f64()? as f32;
        let y = obj.get("y")?.as_f64()? as f32;
        let z = obj.get("z")?.as_f64()? as f32;
        if x.is_finite() && y.is_finite() && z.is_finite() {
            return Some([x, y, z]);
        }
    }
    None
}

fn parse_intent_from_json(
    raw: &Value,
    default_clock: CombatClock,
) -> Result<(CombatIntent, CombatClock), String> {
    let actor_id = raw
        .get("actor_id")
        .and_then(Value::as_str)
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .ok_or_else(|| "missing non-empty actor_id".to_string())?
        .to_string();

    let clock = match raw.get("clock").and_then(Value::as_str) {
        Some(lbl) if !lbl.trim().is_empty() => CombatClock::from_label(lbl)
            .ok_or_else(|| format!("unknown combat clock '{lbl}'"))?,
        _ => default_clock,
    };

    let resolve_immediately_in_turn = raw
        .get("resolve_immediately_in_turn")
        .and_then(Value::as_bool)
        .unwrap_or(true);

    let kind_str = raw
        .get("kind")
        .and_then(Value::as_str)
        .unwrap_or("use_weapon")
        .trim()
        .to_ascii_lowercase();

    let kind = match kind_str.as_str() {
        "use_weapon" | "attack" | "skill" => {
            let weapon_id = raw
                .get("weapon_id")
                .or_else(|| raw.get("skill_id"))
                .and_then(Value::as_str)
                .map(str::trim)
                .filter(|s| !s.is_empty())
                .ok_or_else(|| "missing weapon_id for use_weapon intent".to_string())?
                .to_string();
            let target_id = raw
                .get("target_id")
                .and_then(Value::as_str)
                .map(str::trim)
                .filter(|s| !s.is_empty())
                .ok_or_else(|| "missing target_id for use_weapon intent".to_string())?
                .to_string();
            let target_point = raw.get("target_point").and_then(parse_vec3_json);
            let part_id = raw
                .get("part_id")
                .and_then(Value::as_str)
                .map(str::to_string);
            CombatIntentKind::UseWeapon {
                weapon_id,
                target_id,
                target_point,
                part_id,
            }
        }
        "move_to" | "move" => {
            let destination = raw
                .get("destination")
                .and_then(parse_vec3_json)
                .ok_or_else(|| "missing destination [x, y, z] for move_to intent".to_string())?;
            CombatIntentKind::MoveTo { destination }
        }
        "defend" | "guard" | "parry" | "dodge" => {
            let def_str = raw
                .get("defense_kind")
                .and_then(Value::as_str)
                .unwrap_or(kind_str.as_str())
                .trim()
                .to_ascii_lowercase();
            let defense_kind = match def_str.as_str() {
                "dodge" => DefenseKind::Dodge,
                "parry" => DefenseKind::Parry,
                "guard" | "defend" => DefenseKind::Guard,
                _ => DefenseKind::None,
            };
            let duration_ms = raw
                .get("duration_ms")
                .and_then(Value::as_u64)
                .unwrap_or(1_200);
            CombatIntentKind::Defend {
                defense_kind,
                duration_ms,
            }
        }
        "interrupt_target" | "interrupt" => {
            let target_action_id = raw
                .get("target_action_id")
                .and_then(Value::as_u64)
                .ok_or_else(|| "missing target_action_id for interrupt_target intent".to_string())?;
            let reason = raw
                .get("reason")
                .and_then(Value::as_str)
                .unwrap_or("interrupted")
                .to_string();
            CombatIntentKind::InterruptTarget {
                target_action_id,
                reason,
            }
        }
        "end_turn" => CombatIntentKind::EndTurn,
        other => return Err(format!("unsupported intent kind '{other}'")),
    };

    Ok((
        CombatIntent {
            actor_id,
            kind,
            resolve_immediately_in_turn,
        },
        clock,
    ))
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
