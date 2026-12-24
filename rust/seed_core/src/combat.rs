//! Dual-mode (Realtime / TurnBased) deterministic combat engine with weapon
//! swing phase state machine, elemental status reactions, poise, and threat.

use crate::action_timeline::{ActionAim, ActionId, ActionPhase, ActionQueue, ActionTiming};
use crate::combat_rules::{
    CombatEnvironment, CoverKind, DefenseKind, DefenseWindow, TACTICAL_AP_PER_TURN,
    UnifiedDamageInput, UnifiedWeaponProfile, compute_movement_ap_cost, defense_at,
    resolve_unified_damage,
};
use crate::entity::{EntityId, TargetRef};
use crate::rng::SeedRng;
use crate::status::{StatusApplyOutcome, StatusRegistry, StatusStore};
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use thiserror::Error;

const FNV1A_OFFSET_BASIS: u64 = 0xCBF2_9CE4_8422_2325;
const FNV1A_PRIME: u64 = 0x0000_0100_0000_01B3;

/// Deterministically derive an `EntityId` from a string `actor_id` using FNV-1a 64-bit.
pub fn actor_entity_id(actor_id: &str) -> EntityId {
    let mut hash = FNV1A_OFFSET_BASIS;
    for byte in actor_id.as_bytes() {
        hash ^= u64::from(*byte);
        hash = hash.wrapping_mul(FNV1A_PRIME);
    }
    EntityId(hash)
}

/// Deterministically map a string `actor_id` to a `TargetRef::Entity`.
pub fn actor_target_ref(actor_id: &str) -> TargetRef {
    TargetRef::Entity(actor_entity_id(actor_id))
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum CombatMode {
    Realtime,
    TurnBased,
}

#[derive(Debug, Clone, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum WeaponSwingArchetype {
    SwordThrust,
    SwordSlash,
    SwordCleave,
    HammerSlam,
    StaffCast,
    BowShot,
    Custom(String),
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum SwingPhase {
    Idle,
    Windup,
    Active,
    Recovery,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SkillDef {
    pub skill_id: String,
    pub name: String,
    pub stamina_cost: f32,
    pub mana_cost: f32,
    pub cooldown_ticks: u64,
    pub base_damage: f32,
    pub poise_damage: f32,
    pub element: String,
    pub swing_archetype: WeaponSwingArchetype,
    pub windup_ticks: u64,
    pub active_ticks: u64,
    pub recovery_ticks: u64,
    pub range_m: f32,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CombatantState {
    pub actor_id: String,
    pub team: u8,
    pub hp: f32,
    pub max_hp: f32,
    pub stamina: f32,
    pub max_stamina: f32,
    pub mana: f32,
    pub max_mana: f32,
    pub poise: f32,
    pub max_poise: f32,
    pub attack_power: f32,
    pub defense: f32,
    pub crit_chance01: f32,
    pub position: [f32; 3],
    pub cooldowns: BTreeMap<String, u64>,
    pub threat_table: BTreeMap<String, f32>,
    pub swing_phase: SwingPhase,
    pub swing_ticks_remaining: u64,
    pub alive: bool,
}

#[derive(Debug, Clone, PartialEq, Error)]
pub enum CombatError {
    #[error("no active combat encounter")]
    NoActiveEncounter,
    #[error("unknown combatant '{0}'")]
    UnknownCombatant(String),
    #[error("combatant '{0}' is not alive")]
    CombatantDead(String),
    #[error("combatant '{actor_id}' is busy in swing phase {phase:?}")]
    CasterBusy {
        actor_id: String,
        phase: SwingPhase,
    },
    #[error("skill '{skill_id}' is on cooldown for {remaining_ticks} ticks")]
    SkillOnCooldown {
        skill_id: String,
        remaining_ticks: u64,
    },
    #[error("insufficient stamina: required {required:.2}, available {available:.2}")]
    InsufficientStamina { required: f32, available: f32 },
    #[error("insufficient mana: required {required:.2}, available {available:.2}")]
    InsufficientMana { required: f32, available: f32 },
    #[error("target out of range: distance {distance_m:.2}m exceeds range {range_m:.2}m")]
    OutOfRange { distance_m: f32, range_m: f32 },
    #[error("insufficient action points: required {required}, available {available}")]
    InsufficientActionPoints { required: u32, available: u32 },
    #[error("actor '{actor_id}' cannot act out of turn (active turn: '{active_actor_id}')")]
    NotActorsTurn {
        actor_id: String,
        active_actor_id: String,
    },
    #[error("unknown weapon '{0}'")]
    UnknownWeapon(String),
    #[error("line of sight to '{target_id}' is blocked by full cover")]
    BlockedByFullCover { target_id: String },
    #[error("action timeline rejected intent: {0}")]
    TimelineRejected(String),
    #[error("invalid combat intent: {0}")]
    InvalidIntent(String),
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SkillOutcome {
    pub caster_id: String,
    pub target_id: String,
    pub skill_id: String,
    pub damage_dealt: f32,
    pub poise_damage: f32,
    pub poise_broken: bool,
    pub is_crit: bool,
    pub element: String,
    pub element_multiplier: f32,
    pub elemental_reaction: Option<String>,
    pub applied_status_id: Option<String>,
    pub status_outcome: Option<StatusApplyOutcome>,
    pub threat_generated: f32,
    pub target_hp_remaining: f32,
    pub target_alive: bool,
    pub caster_swing_phase: SwingPhase,
    pub tick: u64,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct EncounterSummary {
    pub encounter_id: String,
    pub mode: CombatMode,
    pub started_tick: u64,
    pub ended_tick: u64,
    pub duration_ticks: u64,
    pub reason: String,
    pub total_actions: u64,
    pub mode_switches: u64,
    pub survivors: Vec<String>,
    pub defeated: Vec<String>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
struct SwingSchedule {
    archetype: WeaponSwingArchetype,
    active_ticks: u64,
    recovery_ticks: u64,
}

/// Queued combat action record stored by `CombatEngine::queue_action` (M3 Wave 309A).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct QueuedCombatAction {
    pub action_id: u64,
    pub actor_id: String,
    pub skill_id: String,
    pub target_id: String,
    pub queued_tick: u64,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CombatEngine {
    encounter_id: String,
    active: bool,
    mode: CombatMode,
    started_tick: u64,
    last_tick: u64,
    combatants: BTreeMap<String, CombatantState>,
    turn_order: Vec<String>,
    active_turn_index: usize,
    round_number: u64,
    swing_schedules: BTreeMap<String, SwingSchedule>,
    total_actions: u64,
    mode_switches: u64,
    #[serde(default)]
    queued_actions: BTreeMap<u64, QueuedCombatAction>,
    #[serde(default)]
    next_action_id: u64,
    #[serde(default)]
    last_end_summary: Option<EncounterSummary>,
}

impl Default for CombatEngine {
    fn default() -> Self {
        Self::new()
    }
}

impl CombatEngine {
    pub fn new() -> Self {
        Self {
            encounter_id: String::new(),
            active: false,
            mode: CombatMode::Realtime,
            started_tick: 0,
            last_tick: 0,
            combatants: BTreeMap::new(),
            turn_order: Vec::new(),
            active_turn_index: 0,
            round_number: 0,
            swing_schedules: BTreeMap::new(),
            total_actions: 0,
            mode_switches: 0,
            queued_actions: BTreeMap::new(),
            next_action_id: 1,
            last_end_summary: None,
        }
    }

    /// Initialize and start a new combat encounter in the requested mode.
    pub fn start_encounter(
        &mut self,
        encounter_id: String,
        mode: CombatMode,
        participants: Vec<CombatantState>,
        now_tick: u64,
    ) {
        self.encounter_id = encounter_id;
        self.active = true;
        self.mode = mode;
        self.started_tick = now_tick;
        self.last_tick = now_tick;
        self.combatants.clear();
        self.turn_order.clear();
        self.swing_schedules.clear();
        self.active_turn_index = 0;
        self.round_number = 1;
        self.total_actions = 0;
        self.mode_switches = 0;
        self.queued_actions.clear();
        self.next_action_id = 1;
        self.last_end_summary = None;

        for mut participant in participants {
            if !participant.hp.is_finite() {
                participant.hp = 0.0;
            }
            if !participant.max_hp.is_finite() || participant.max_hp < 0.0 {
                participant.max_hp = participant.hp.max(0.0);
            }
            participant.hp = participant.hp.clamp(0.0, participant.max_hp);
            participant.alive = participant.alive && participant.hp > 0.0;
            let actor_id = participant.actor_id.clone();
            if !self.combatants.contains_key(&actor_id) {
                self.turn_order.push(actor_id.clone());
            }
            self.combatants.insert(actor_id, participant);
        }
    }

    /// Seamlessly toggle between `Realtime` and `TurnBased` while preserving
    /// all combatant HP, resources, cooldowns, positions, threat tables, swing
    /// states, and turn order.
    pub fn toggle_mode(&mut self) -> CombatMode {
        let next = match self.mode {
            CombatMode::Realtime => CombatMode::TurnBased,
            CombatMode::TurnBased => CombatMode::Realtime,
        };
        self.set_mode(next);
        next
    }

    /// Seamlessly switch to `mode` while preserving all combatant and encounter state.
    pub fn set_mode(&mut self, mode: CombatMode) {
        if self.mode != mode {
            self.mode = mode;
            self.mode_switches = self.mode_switches.saturating_add(1);
        }
    }

    /// Execute a skill from `caster_id` against `target_id`, consuming stamina/mana,
    /// computing crits and elemental reactions, applying statuses via `status_store`,
    /// accumulating threat and poise damage, and entering the weapon swing state machine.
    #[allow(clippy::too_many_arguments)]
    pub fn execute_skill(
        &mut self,
        caster_id: &str,
        target_id: &str,
        skill: &SkillDef,
        status_store: &mut StatusStore,
        status_registry: &StatusRegistry,
        rng: &mut SeedRng,
        now_tick: u64,
    ) -> Result<SkillOutcome, CombatError> {
        if !self.active {
            return Err(CombatError::NoActiveEncounter);
        }

        let (caster_attack, caster_crit, caster_pos) = {
            let caster = self
                .combatants
                .get(caster_id)
                .ok_or_else(|| CombatError::UnknownCombatant(caster_id.to_string()))?;
            if !caster.alive {
                return Err(CombatError::CombatantDead(caster_id.to_string()));
            }
            if caster.swing_phase != SwingPhase::Idle {
                return Err(CombatError::CasterBusy {
                    actor_id: caster_id.to_string(),
                    phase: caster.swing_phase,
                });
            }
            if let Some(&remaining_ticks) = caster.cooldowns.get(&skill.skill_id) {
                if remaining_ticks > 0 {
                    return Err(CombatError::SkillOnCooldown {
                        skill_id: skill.skill_id.clone(),
                        remaining_ticks,
                    });
                }
            }
            let stamina_req = clean_non_negative(skill.stamina_cost);
            if stamina_req > 0.0 && caster.stamina < stamina_req {
                return Err(CombatError::InsufficientStamina {
                    required: stamina_req,
                    available: caster.stamina,
                });
            }
            let mana_req = clean_non_negative(skill.mana_cost);
            if mana_req > 0.0 && caster.mana < mana_req {
                return Err(CombatError::InsufficientMana {
                    required: mana_req,
                    available: caster.mana,
                });
            }
            (
                clean_non_negative(caster.attack_power),
                caster.crit_chance01.clamp(0.0, 1.0),
                caster.position,
            )
        };

        let (target_defense, target_pos) = {
            let target = self
                .combatants
                .get(target_id)
                .ok_or_else(|| CombatError::UnknownCombatant(target_id.to_string()))?;
            if !target.alive {
                return Err(CombatError::CombatantDead(target_id.to_string()));
            }
            (clean_non_negative(target.defense), target.position)
        };

        let range_m = clean_non_negative(skill.range_m);
        let distance_m = distance_3d(caster_pos, target_pos);
        if range_m > 0.0 && distance_m > range_m {
            return Err(CombatError::OutOfRange {
                distance_m,
                range_m,
            });
        }

        if now_tick > self.last_tick {
            self.last_tick = now_tick;
        }

        let target_ref = actor_target_ref(target_id);
        let caster_eid = actor_entity_id(caster_id);
        let element_norm = skill.element.trim().to_ascii_lowercase();

        let was_wet = status_store.has_status(&target_ref, "wet");
        let was_chilled = status_store.has_status(&target_ref, "chilled");
        let was_frozen = status_store.has_status(&target_ref, "frozen");
        let was_burning = status_store.has_status(&target_ref, "burning");

        let (element_multiplier, elemental_reaction, status_to_apply) = resolve_elemental_effect(
            &element_norm,
            was_wet,
            was_chilled,
            was_frozen,
            was_burning,
        );

        let is_crit = caster_crit > 0.0 && rng.next_f32() < caster_crit;
        let crit_multiplier = if is_crit { 1.5_f32 } else { 1.0_f32 };

        let base_damage = clean_non_negative(skill.base_damage);
        let damage_dealt = if base_damage <= 0.0 {
            0.0
        } else {
            let mitigated = (base_damage + caster_attack - target_defense * 0.5).max(1.0);
            mitigated * crit_multiplier * element_multiplier
        };

        let poise_damage = clean_non_negative(skill.poise_damage);
        let threat_generated = damage_dealt + poise_damage * 0.5;

        let mut applied_status_id = None;
        let mut status_outcome = None;
        if let Some(status_id) = status_to_apply {
            if status_registry.contains(status_id) {
                if let Ok(outcome) = status_store.apply(
                    status_registry,
                    target_ref,
                    status_id,
                    now_tick,
                    None,
                    1.0,
                    Some(caster_eid),
                ) {
                    let effective_id = match &outcome {
                        StatusApplyOutcome::Transformed {
                            spawned_status_id, ..
                        } => spawned_status_id.clone(),
                        _ => status_id.to_string(),
                    };
                    applied_status_id = Some(effective_id);
                    status_outcome = Some(outcome);
                }
            }
        }

        // Deduct caster resources, set cooldown, and enter swing phase state machine.
        let (initial_phase, initial_ticks) =
            initial_swing_state(skill.windup_ticks, skill.active_ticks, skill.recovery_ticks);

        if let Some(caster) = self.combatants.get_mut(caster_id) {
            let stamina_req = clean_non_negative(skill.stamina_cost);
            let mana_req = clean_non_negative(skill.mana_cost);
            caster.stamina = (caster.stamina - stamina_req).max(0.0);
            caster.mana = (caster.mana - mana_req).max(0.0);
            if skill.cooldown_ticks > 0 {
                caster
                    .cooldowns
                    .insert(skill.skill_id.clone(), skill.cooldown_ticks);
            }
            caster.swing_phase = initial_phase;
            caster.swing_ticks_remaining = initial_ticks;
        }

        if initial_phase != SwingPhase::Idle {
            self.swing_schedules.insert(
                caster_id.to_string(),
                SwingSchedule {
                    archetype: skill.swing_archetype.clone(),
                    active_ticks: skill.active_ticks,
                    recovery_ticks: skill.recovery_ticks,
                },
            );
        } else {
            self.swing_schedules.remove(caster_id);
        }

        // Apply damage, poise break, and threat to target.
        let mut poise_broken = false;
        let mut target_hp_remaining = 0.0;
        let mut target_alive = false;
        if let Some(target) = self.combatants.get_mut(target_id) {
            target.hp = (target.hp - damage_dealt).max(0.0);
            if target.hp <= 0.0 {
                target.alive = false;
            }
            if poise_damage > 0.0 {
                target.poise = (target.poise - poise_damage).max(0.0);
                if target.poise <= 0.0 {
                    poise_broken = true;
                }
            }
            if threat_generated > 0.0 {
                let entry = target
                    .threat_table
                    .entry(caster_id.to_string())
                    .or_insert(0.0);
                *entry += threat_generated;
            }
            target_hp_remaining = target.hp;
            target_alive = target.alive;
        }

        self.total_actions = self.total_actions.saturating_add(1);

        Ok(SkillOutcome {
            caster_id: caster_id.to_string(),
            target_id: target_id.to_string(),
            skill_id: skill.skill_id.clone(),
            damage_dealt,
            poise_damage,
            poise_broken,
            is_crit,
            element: element_norm,
            element_multiplier,
            elemental_reaction,
            applied_status_id,
            status_outcome,
            threat_generated,
            target_hp_remaining,
            target_alive,
            caster_swing_phase: initial_phase,
            tick: now_tick,
        })
    }

    /// Advance weapon swing phase state machines (`Windup -> Active -> Recovery -> Idle`)
    /// and decrement skill cooldown timers up to `now_tick`.
    pub fn step_tick(&mut self, now_tick: u64) {
        if !self.active || now_tick <= self.last_tick {
            return;
        }
        let delta = now_tick - self.last_tick;
        self.last_tick = now_tick;

        let mut completed_swings = Vec::new();
        for (actor_id, combatant) in &mut self.combatants {
            // Advance cooldowns and prune expired entries.
            combatant.cooldowns.retain(|_, remaining| {
                if *remaining <= delta {
                    false
                } else {
                    *remaining -= delta;
                    true
                }
            });

            // Advance swing phase state machine.
            if combatant.swing_phase != SwingPhase::Idle {
                let schedule = self.swing_schedules.get(actor_id);
                let finished = advance_swing_state(combatant, schedule, delta);
                if finished {
                    completed_swings.push(actor_id.clone());
                }
            }
        }

        for actor_id in completed_swings {
            self.swing_schedules.remove(&actor_id);
        }
    }

    /// Advance turn pointer in `TurnBased` mode to the next living combatant.
    pub fn advance_turn(&mut self) -> Option<&str> {
        if !self.active || self.turn_order.is_empty() {
            return None;
        }
        let len = self.turn_order.len();
        for offset in 1..=len {
            let raw_idx = self.active_turn_index + offset;
            if raw_idx == len {
                self.round_number = self.round_number.saturating_add(1);
            }
            let next_idx = raw_idx % len;
            if let Some(actor_id) = self.turn_order.get(next_idx) {
                if self.combatants.get(actor_id).map(|c| c.alive).unwrap_or(false) {
                    self.active_turn_index = next_idx;
                    return self.turn_order.get(next_idx).map(String::as_str);
                }
            }
        }
        None
    }

    /// Explicitly terminate the active encounter, returning an `EncounterSummary`
    /// and clearing all encounter-scoped state.
    pub fn end_encounter(&mut self, reason: &str, now_tick: u64) -> Option<EncounterSummary> {
        if !self.active {
            return None;
        }
        let ended_tick = now_tick.max(self.last_tick);
        let mut survivors = Vec::new();
        let mut defeated = Vec::new();
        for actor_id in &self.turn_order {
            if let Some(combatant) = self.combatants.get(actor_id) {
                if combatant.alive {
                    survivors.push(actor_id.clone());
                } else {
                    defeated.push(actor_id.clone());
                }
            }
        }

        let summary = EncounterSummary {
            encounter_id: self.encounter_id.clone(),
            mode: self.mode,
            started_tick: self.started_tick,
            ended_tick,
            duration_ticks: ended_tick.saturating_sub(self.started_tick),
            reason: reason.to_string(),
            total_actions: self.total_actions,
            mode_switches: self.mode_switches,
            survivors,
            defeated,
        };

        self.encounter_id.clear();
        self.active = false;
        self.started_tick = 0;
        self.last_tick = 0;
        self.combatants.clear();
        self.turn_order.clear();
        self.active_turn_index = 0;
        self.round_number = 0;
        self.swing_schedules.clear();
        self.total_actions = 0;
        self.mode_switches = 0;
        self.queued_actions.clear();
        self.last_end_summary = Some(summary.clone());

        Some(summary)
    }

    /// Serialize the full combat engine state to JSON.
    pub fn state_json(&self) -> Result<String, serde_json::Error> {
        serde_json::to_string(self)
    }

    pub fn is_active(&self) -> bool {
        self.active
    }

    pub fn encounter_id(&self) -> &str {
        &self.encounter_id
    }

    pub fn mode(&self) -> CombatMode {
        self.mode
    }

    pub fn combatant(&self, actor_id: &str) -> Option<&CombatantState> {
        self.combatants.get(actor_id)
    }

    pub fn combatants(&self) -> &BTreeMap<String, CombatantState> {
        &self.combatants
    }

    pub fn active_swing_archetype(&self, actor_id: &str) -> Option<&WeaponSwingArchetype> {
        self.swing_schedules.get(actor_id).map(|s| &s.archetype)
    }

    pub fn turn_order(&self) -> &[String] {
        &self.turn_order
    }

    pub fn current_turn_actor(&self) -> Option<&str> {
        if !self.active {
            return None;
        }
        self.turn_order
            .get(self.active_turn_index)
            .map(String::as_str)
    }

    pub fn round_number(&self) -> u64 {
        self.round_number
    }

    pub fn mode_switches(&self) -> u64 {
        self.mode_switches
    }

    pub fn total_actions(&self) -> u64 {
        self.total_actions
    }

    /// Queue a combat action on the active encounter and return its monotonic `action_id` (M3 Wave 309A).
    pub fn queue_action(
        &mut self,
        actor_id: &str,
        skill_id: &str,
        target_id: &str,
        now_tick: u64,
    ) -> Result<u64, CombatError> {
        if !self.active {
            return Err(CombatError::NoActiveEncounter);
        }
        let actor = self
            .combatants
            .get(actor_id)
            .ok_or_else(|| CombatError::UnknownCombatant(actor_id.to_string()))?;
        if !actor.alive {
            return Err(CombatError::CombatantDead(actor_id.to_string()));
        }
        let target = self
            .combatants
            .get(target_id)
            .ok_or_else(|| CombatError::UnknownCombatant(target_id.to_string()))?;
        if !target.alive {
            return Err(CombatError::CombatantDead(target_id.to_string()));
        }
        if self.next_action_id == 0 {
            self.next_action_id = 1;
        }
        let action_id = self.next_action_id;
        self.next_action_id = self.next_action_id.saturating_add(1);
        self.queued_actions.insert(
            action_id,
            QueuedCombatAction {
                action_id,
                actor_id: actor_id.to_string(),
                skill_id: skill_id.to_string(),
                target_id: target_id.to_string(),
                queued_tick: now_tick,
            },
        );
        Ok(action_id)
    }

    /// Look up a queued combat action by `action_id`.
    pub fn queued_action(&self, action_id: u64) -> Option<&QueuedCombatAction> {
        self.queued_actions.get(&action_id)
    }

    /// Return the cached summary from the most recently ended encounter.
    pub fn last_end_summary(&self) -> Option<&EncounterSummary> {
        self.last_end_summary.as_ref()
    }

    /// Idempotent encounter termination returning the cached summary on repeat calls.
    pub fn end_encounter_idempotent(
        &mut self,
        reason: &str,
        now_tick: u64,
    ) -> Option<EncounterSummary> {
        if self.active {
            self.end_encounter(reason, now_tick)
        } else {
            self.last_end_summary.clone()
        }
    }
}

fn clean_non_negative(value: f32) -> f32 {
    if value.is_finite() {
        value.max(0.0)
    } else {
        0.0
    }
}

fn distance_3d(a: [f32; 3], b: [f32; 3]) -> f32 {
    let dx = a[0] - b[0];
    let dy = a[1] - b[1];
    let dz = a[2] - b[2];
    (dx * dx + dy * dy + dz * dz).sqrt()
}

fn initial_swing_state(
    windup_ticks: u64,
    active_ticks: u64,
    recovery_ticks: u64,
) -> (SwingPhase, u64) {
    if windup_ticks > 0 {
        (SwingPhase::Windup, windup_ticks)
    } else if active_ticks > 0 {
        (SwingPhase::Active, active_ticks)
    } else if recovery_ticks > 0 {
        (SwingPhase::Recovery, recovery_ticks)
    } else {
        (SwingPhase::Idle, 0)
    }
}

fn advance_swing_state(
    combatant: &mut CombatantState,
    schedule: Option<&SwingSchedule>,
    mut delta: u64,
) -> bool {
    while delta > 0 && combatant.swing_phase != SwingPhase::Idle {
        if combatant.swing_ticks_remaining > delta {
            combatant.swing_ticks_remaining -= delta;
            return false;
        }
        delta -= combatant.swing_ticks_remaining;
        combatant.swing_ticks_remaining = 0;

        let (next_phase, next_ticks) = match combatant.swing_phase {
            SwingPhase::Windup => {
                let active = schedule.map(|s| s.active_ticks).unwrap_or(0);
                if active > 0 {
                    (SwingPhase::Active, active)
                } else {
                    let recovery = schedule.map(|s| s.recovery_ticks).unwrap_or(0);
                    if recovery > 0 {
                        (SwingPhase::Recovery, recovery)
                    } else {
                        (SwingPhase::Idle, 0)
                    }
                }
            }
            SwingPhase::Active => {
                let recovery = schedule.map(|s| s.recovery_ticks).unwrap_or(0);
                if recovery > 0 {
                    (SwingPhase::Recovery, recovery)
                } else {
                    (SwingPhase::Idle, 0)
                }
            }
            SwingPhase::Recovery | SwingPhase::Idle => (SwingPhase::Idle, 0),
        };
        combatant.swing_phase = next_phase;
        combatant.swing_ticks_remaining = next_ticks;
    }
    combatant.swing_phase == SwingPhase::Idle
}

fn resolve_elemental_effect(
    element_norm: &str,
    was_wet: bool,
    was_chilled: bool,
    was_frozen: bool,
    was_burning: bool,
) -> (f32, Option<String>, Option<&'static str>) {
    match element_norm {
        "lightning" | "electric" | "shock" => {
            if was_wet {
                (1.5, Some("electro_charged".to_string()), Some("shocked"))
            } else {
                (1.0, None, Some("shocked"))
            }
        }
        "fire" => {
            if was_frozen {
                (1.25, Some("melt".to_string()), Some("burning"))
            } else if was_wet {
                (0.8, Some("vaporize_dampen".to_string()), Some("burning"))
            } else {
                (1.0, None, Some("burning"))
            }
        }
        "water" => {
            if was_burning {
                (1.2, Some("extinguish".to_string()), Some("wet"))
            } else {
                (1.0, None, Some("wet"))
            }
        }
        "ice" | "frost" | "cold" => {
            if was_wet || was_chilled {
                (1.25, Some("freeze".to_string()), Some("frozen"))
            } else {
                (1.0, None, Some("chilled"))
            }
        }
        _ => (1.0, None, None),
    }
}

// ============================================================================
// M3-07 Astra §5.2 Unified Real-Time + Tactical Turn-Based Combat Engine
// ============================================================================

/// Milliseconds per logical status tick (50 ms = 20 Hz, aligned with `WorldClock`).
pub const DUAL_MODE_STATUS_TICK_MS: u64 = 50;

/// Authoritative Astra §5.2 decision clock mode sharing ONE combat truth.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum CombatClock {
    RealTime,
    TacticalTurns,
}

impl CombatClock {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::RealTime => "real_time",
            Self::TacticalTurns => "tactical_turns",
        }
    }

    pub fn from_label(label: &str) -> Option<Self> {
        match label.trim().to_ascii_lowercase().as_str() {
            "real_time" | "realtime" | "rt" => Some(Self::RealTime),
            "tactical_turns" | "tactical" | "turn_based" | "turnbased" | "tb" => {
                Some(Self::TacticalTurns)
            }
            _ => None,
        }
    }
}

impl From<CombatMode> for CombatClock {
    fn from(mode: CombatMode) -> Self {
        match mode {
            CombatMode::Realtime => Self::RealTime,
            CombatMode::TurnBased => Self::TacticalTurns,
        }
    }
}

impl From<CombatClock> for CombatMode {
    fn from(clock: CombatClock) -> Self {
        match clock {
            CombatClock::RealTime => Self::Realtime,
            CombatClock::TacticalTurns => Self::TurnBased,
        }
    }
}

/// Specific intent payload submitted to [`submit_action`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(tag = "kind", rename_all = "snake_case")]
pub enum CombatIntentKind {
    UseWeapon {
        weapon_id: String,
        target_id: String,
        #[serde(default)]
        target_point: Option<[f32; 3]>,
        #[serde(default)]
        part_id: Option<String>,
    },
    MoveTo {
        destination: [f32; 3],
    },
    Defend {
        defense_kind: DefenseKind,
        duration_ms: u64,
    },
    InterruptTarget {
        target_action_id: u64,
        reason: String,
    },
    EndTurn,
}

/// Unified combat intent submitted identically from Real-Time input or Tactical Turn UI.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CombatIntent {
    pub actor_id: String,
    pub kind: CombatIntentKind,
    /// When `true` in `TacticalTurns`, advances the unified simulation timeline to the
    /// action's impact timestamp immediately so the turn resolves on the exact same
    /// settlement path as `RealTime`. Set `false` to queue into `ActionTimeline` without
    /// stepping (e.g., for testing mid-windup or mid-flight clock switches).
    #[serde(default = "default_resolve_immediately")]
    pub resolve_immediately_in_turn: bool,
}

fn default_resolve_immediately() -> bool {
    true
}

impl CombatIntent {
    pub fn use_weapon(
        actor_id: impl Into<String>,
        weapon_id: impl Into<String>,
        target_id: impl Into<String>,
    ) -> Self {
        Self {
            actor_id: actor_id.into(),
            kind: CombatIntentKind::UseWeapon {
                weapon_id: weapon_id.into(),
                target_id: target_id.into(),
                target_point: None,
                part_id: None,
            },
            resolve_immediately_in_turn: true,
        }
    }

    pub fn move_to(actor_id: impl Into<String>, destination: [f32; 3]) -> Self {
        Self {
            actor_id: actor_id.into(),
            kind: CombatIntentKind::MoveTo { destination },
            resolve_immediately_in_turn: true,
        }
    }

    pub fn defend(
        actor_id: impl Into<String>,
        defense_kind: DefenseKind,
        duration_ms: u64,
    ) -> Self {
        Self {
            actor_id: actor_id.into(),
            kind: CombatIntentKind::Defend {
                defense_kind,
                duration_ms,
            },
            resolve_immediately_in_turn: true,
        }
    }

    pub fn interrupt_target(
        actor_id: impl Into<String>,
        target_action_id: u64,
        reason: impl Into<String>,
    ) -> Self {
        Self {
            actor_id: actor_id.into(),
            kind: CombatIntentKind::InterruptTarget {
                target_action_id,
                reason: reason.into(),
            },
            resolve_immediately_in_turn: true,
        }
    }

    pub fn end_turn(actor_id: impl Into<String>) -> Self {
        Self {
            actor_id: actor_id.into(),
            kind: CombatIntentKind::EndTurn,
            resolve_immediately_in_turn: true,
        }
    }
}

/// Authoritative per-combatant state shared across Real-Time and Tactical Turn-Based combat.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct DualModeCombatant {
    pub actor_id: String,
    pub team: u8,
    #[serde(default)]
    pub archetype: Option<String>,
    pub hp: f32,
    pub max_hp: f32,
    pub stamina: f32,
    pub max_stamina: f32,
    pub mana: f32,
    pub max_mana: f32,
    pub action_points: u32,
    pub max_action_points: u32,
    pub poise: f32,
    pub max_poise: f32,
    pub attack_power: f32,
    pub defense: f32,
    pub crit_chance01: f32,
    pub position: [f32; 3],
    #[serde(default)]
    pub velocity: [f32; 3],
    #[serde(default)]
    pub cooldowns_ms: BTreeMap<String, u64>,
    #[serde(default)]
    pub active_defense: Option<DefenseWindow>,
    #[serde(default)]
    pub threat_table: BTreeMap<String, f32>,
    #[serde(default)]
    pub loot_table: Vec<String>,
    #[serde(default = "default_boss_phase")]
    pub boss_phase: u8,
    pub alive: bool,
}

fn default_boss_phase() -> u8 {
    1
}

impl DualModeCombatant {
    /// Construct a living combatant with default tactical AP and empty cooldowns.
    pub fn new(
        actor_id: impl Into<String>,
        team: u8,
        max_hp: f32,
        position: [f32; 3],
    ) -> Self {
        let hp = clean_non_negative(max_hp);
        Self {
            actor_id: actor_id.into(),
            team,
            archetype: None,
            hp,
            max_hp: hp,
            stamina: 100.0,
            max_stamina: 100.0,
            mana: 80.0,
            max_mana: 80.0,
            action_points: TACTICAL_AP_PER_TURN,
            max_action_points: TACTICAL_AP_PER_TURN,
            poise: 60.0,
            max_poise: 60.0,
            attack_power: 20.0,
            defense: 8.0,
            crit_chance01: 0.15,
            position,
            velocity: [0.0, 0.0, 0.0],
            cooldowns_ms: BTreeMap::new(),
            active_defense: None,
            threat_table: BTreeMap::new(),
            loot_table: Vec::new(),
            boss_phase: 1,
            alive: hp > 0.0,
        }
    }

    pub fn hp_ratio01(&self) -> f32 {
        if self.max_hp <= 0.0 {
            0.0
        } else {
            (self.hp / self.max_hp).clamp(0.0, 1.0)
        }
    }
}

/// Real-time tactile feedback state preserved alongside simulation truth.
#[derive(Debug, Clone, PartialEq, Default, Serialize, Deserialize)]
pub struct RealTimeFeedbackState {
    pub hitstop_remaining_ms: u64,
    pub locked_target_id: Option<String>,
    pub last_hit_impulse: [f32; 3],
    pub hit_flash_actor_id: Option<String>,
    pub hit_flash_remaining_ms: u64,
}

/// Deterministic loot drop emitted when a combatant is defeated.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct LootDropRecord {
    pub drop_id: String,
    pub source_actor_id: String,
    pub killer_actor_id: Option<String>,
    pub item_ids: Vec<String>,
    pub sim_ms: u64,
}

/// Internal pending payload paired with an [`ActionId`] in `CombatState::timeline`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PendingActionPayload {
    pub action_id: u64,
    pub actor_id: String,
    pub target_id: String,
    pub weapon_id: String,
    pub target_point: Option<[f32; 3]>,
    pub part_id: Option<String>,
    pub submitted_clock: CombatClock,
}

/// Structured combat event emitted at the end of the shared pipeline.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(tag = "event_kind", rename_all = "snake_case")]
pub enum CombatEventKind {
    ActionQueued {
        action_id: u64,
        actor_id: String,
        target_id: String,
        weapon_id: String,
        impact_at_ms: u64,
        is_projectile: bool,
    },
    ActionResolved {
        action_id: u64,
        actor_id: String,
        target_id: String,
        weapon_id: String,
        damage_dealt: f32,
        poise_damage: f32,
        poise_broken: bool,
        is_crit: bool,
        cover: CoverKind,
        elevation_diff_m: f32,
        defense_triggered: DefenseKind,
        elemental_reaction: Option<String>,
        applied_status_id: Option<String>,
        knockback_m: f32,
        target_hp_remaining: f32,
    },
    MovementResolved {
        actor_id: String,
        from: [f32; 3],
        to: [f32; 3],
        distance_m: f32,
        ap_spent: u32,
    },
    DefenseRaised {
        actor_id: String,
        defense_kind: DefenseKind,
        start_ms: u64,
        end_ms: u64,
    },
    ActionInterrupted {
        actor_id: String,
        target_action_id: u64,
        reason: String,
    },
    LedgeFall {
        actor_id: String,
        ledge_id: String,
        drop_height_m: f32,
        fall_damage: f32,
        landing_position: [f32; 3],
    },
    ElementalChain {
        reaction: String,
        affected_patch_ids: Vec<String>,
        affected_actor_ids: Vec<String>,
        chain_damage: f32,
        chain_status_id: Option<String>,
    },
    CoverDestroyed {
        cover_id: String,
        destroyed_by: String,
    },
    StatusTick {
        actor_id: String,
        status_id: String,
        kind: String,
        magnitude: f32,
        hp_remaining: f32,
    },
    StatusExpired {
        actor_id: String,
        status_id: String,
    },
    CombatantDefeated {
        actor_id: String,
        killer_actor_id: Option<String>,
        loot_items: Vec<String>,
    },
    BossPhaseChanged {
        actor_id: String,
        previous_phase: u8,
        new_phase: u8,
    },
    TurnAdvanced {
        previous_actor_id: Option<String>,
        next_actor_id: Option<String>,
        round_number: u64,
    },
    ClockSwitched {
        from: CombatClock,
        to: CombatClock,
        preserved_cooldowns: usize,
        preserved_projectiles: usize,
        preserved_windups: usize,
        preserved_statuses: usize,
    },
}

/// Ordered event log entry emitted by the unified pipeline.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CombatEvent {
    pub seq: u64,
    pub sim_ms: u64,
    pub clock: CombatClock,
    pub kind: CombatEventKind,
}

/// Receipt returned by [`submit_action`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ActionReceipt {
    pub ok: bool,
    pub action_id: Option<u64>,
    pub actor_id: String,
    pub clock: CombatClock,
    pub sim_ms: u64,
    pub impact_at_ms: Option<u64>,
    pub settled_immediately: bool,
    pub ap_spent: u32,
    pub stamina_spent: f32,
    pub mana_spent: f32,
    pub damage_dealt: f32,
    pub ledge_fall_damage: f32,
    pub elemental_reaction: Option<String>,
    pub surface_chain_patches: Vec<String>,
    pub destroyed_covers: Vec<String>,
    pub target_defeated: bool,
    pub loot_dropped: Vec<String>,
    pub events: Vec<CombatEvent>,
}

/// Receipt returned by [`switch_clock`] proving lossless preservation.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ModeSwitchReceipt {
    pub from: CombatClock,
    pub to: CombatClock,
    pub switched: bool,
    pub sim_ms: u64,
    pub mode_switches: u64,
    pub preserved_cooldowns: usize,
    pub preserved_projectiles: usize,
    pub preserved_windups: usize,
    pub preserved_statuses: usize,
    pub settled_actions_count: usize,
}

/// Authoritative single-truth state for unified Real-Time and Tactical Turn-Based combat.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CombatState {
    pub encounter_id: String,
    pub active: bool,
    pub active_clock: CombatClock,
    pub sim_ms: u64,
    pub turn_order: Vec<String>,
    pub active_turn_index: usize,
    pub round_number: u64,
    pub mode_switches: u64,
    pub total_actions: u64,
    pub rng: SeedRng,
    pub combatants: BTreeMap<String, DualModeCombatant>,
    pub weapons: BTreeMap<String, UnifiedWeaponProfile>,
    pub timeline: ActionQueue,
    pub pending_intents: BTreeMap<u64, PendingActionPayload>,
    pub status_registry: StatusRegistry,
    pub status_store: StatusStore,
    pub environment: CombatEnvironment,
    pub realtime_feedback: RealTimeFeedbackState,
    pub event_log: Vec<CombatEvent>,
    pub loot_drops: Vec<LootDropRecord>,
    pub next_event_seq: u64,
    #[serde(default)]
    pub last_status_tick: u64,
}

impl CombatState {
    /// Construct a new active unified combat encounter.
    pub fn new(
        encounter_id: impl Into<String>,
        initial_clock: CombatClock,
        seed: u64,
        participants: Vec<DualModeCombatant>,
        weapons: BTreeMap<String, UnifiedWeaponProfile>,
        environment: CombatEnvironment,
    ) -> Self {
        let mut combatants = BTreeMap::new();
        let mut turn_order = Vec::new();
        for mut unit in participants {
            unit.hp = clean_non_negative(unit.hp).min(clean_non_negative(unit.max_hp));
            unit.alive = unit.alive && unit.hp > 0.0;
            let id = unit.actor_id.clone();
            if !combatants.contains_key(&id) {
                turn_order.push(id.clone());
            }
            combatants.insert(id, unit);
        }
        Self {
            encounter_id: encounter_id.into(),
            active: true,
            active_clock: initial_clock,
            sim_ms: 0,
            turn_order,
            active_turn_index: 0,
            round_number: 1,
            mode_switches: 0,
            total_actions: 0,
            rng: SeedRng::from_seed(seed),
            combatants,
            weapons,
            timeline: ActionQueue::new(),
            pending_intents: BTreeMap::new(),
            status_registry: StatusRegistry::with_builtin_rules(),
            status_store: StatusStore::new(),
            environment,
            realtime_feedback: RealTimeFeedbackState::default(),
            event_log: Vec::new(),
            loot_drops: Vec::new(),
            next_event_seq: 1,
            last_status_tick: 0,
        }
    }

    /// Return the currently active turn combatant ID (used in `TacticalTurns`).
    pub fn current_turn_actor(&self) -> Option<&str> {
        if !self.active {
            return None;
        }
        self.turn_order
            .get(self.active_turn_index)
            .map(String::as_str)
    }

    /// Serialize the full unified combat state deterministically to JSON.
    pub fn to_json(&self) -> Result<String, serde_json::Error> {
        serde_json::to_string(self)
    }

    /// Deterministically restore a saved unified combat state from JSON.
    pub fn from_json(json: &str) -> Result<Self, serde_json::Error> {
        serde_json::from_str(json)
    }

    fn emit_event(&mut self, kind: CombatEventKind, bucket: &mut Vec<CombatEvent>) {
        let seq = self.next_event_seq;
        self.next_event_seq = self.next_event_seq.saturating_add(1);
        let ev = CombatEvent {
            seq,
            sim_ms: self.sim_ms,
            clock: self.active_clock,
            kind,
        };
        self.event_log.push(ev.clone());
        bucket.push(ev);
    }

    fn actor_id_for_target_ref(&self, target: &TargetRef) -> Option<String> {
        self.combatants
            .keys()
            .find(|id| &actor_target_ref(id) == target)
            .cloned()
    }
}

/// Losslessly switch between `CombatClock::RealTime` and `CombatClock::TacticalTurns`
/// mid-combat WITHOUT resetting cooldowns, in-flight projectiles, active status effects,
/// partial action windups, or already-resolved hits.
pub fn switch_clock(state: &mut CombatState, target_clock: CombatClock) -> ModeSwitchReceipt {
    let from = state.active_clock;
    let switched = from != target_clock;

    let preserved_cooldowns = state
        .combatants
        .values()
        .map(|c| c.cooldowns_ms.values().filter(|&&v| v > 0).count())
        .sum();
    let preserved_projectiles = state.timeline.in_flight_projectiles(state.sim_ms).len();
    let preserved_windups = state.timeline.pending_windup_actions(state.sim_ms).len();
    let preserved_statuses = state
        .combatants
        .keys()
        .map(|id| state.status_store.query_target(&actor_target_ref(id)).len())
        .sum();

    if switched {
        state.active_clock = target_clock;
        state.mode_switches = state.mode_switches.saturating_add(1);

        // When entering TacticalTurns, ensure the active turn pointer is on a living actor
        // and that the active actor has AP ready if it had none initialized.
        if target_clock == CombatClock::TacticalTurns {
            if let Some(active_id) = state.current_turn_actor().map(str::to_string) {
                let alive = state
                    .combatants
                    .get(&active_id)
                    .is_some_and(|c| c.alive);
                if !alive {
                    advance_turn_pointer(state);
                }
            }
            if let Some(active_id) = state.current_turn_actor().map(str::to_string) {
                if let Some(actor) = state.combatants.get_mut(&active_id) {
                    if actor.max_action_points == 0 {
                        actor.max_action_points = TACTICAL_AP_PER_TURN;
                    }
                    if actor.action_points == 0 {
                        actor.action_points = actor.max_action_points;
                    }
                }
            }
        }

        let mut scratch = Vec::new();
        state.emit_event(
            CombatEventKind::ClockSwitched {
                from,
                to: target_clock,
                preserved_cooldowns,
                preserved_projectiles,
                preserved_windups,
                preserved_statuses,
            },
            &mut scratch,
        );
    }

    ModeSwitchReceipt {
        from,
        to: state.active_clock,
        switched,
        sim_ms: state.sim_ms,
        mode_switches: state.mode_switches,
        preserved_cooldowns,
        preserved_projectiles,
        preserved_windups,
        preserved_statuses,
        settled_actions_count: state.timeline.settled_count(),
    }
}

/// Authoritative Astra §5.2 unified combat action entry point.
///
/// Pipeline (shared identically by `RealTime` and `TacticalTurns`):
/// `CombatIntent -> ActionValidation -> ActionTimeline -> Hit/Status/Displacement -> EnvironmentInteraction -> Damage/Death/Loot -> CombatEvent`
pub fn submit_action(
    state: &mut CombatState,
    intent: CombatIntent,
    clock: CombatClock,
) -> Result<ActionReceipt, CombatError> {
    if !state.active {
        return Err(CombatError::NoActiveEncounter);
    }
    if state.active_clock != clock {
        let _ = switch_clock(state, clock);
    }

    let actor_id = intent.actor_id.clone();
    {
        let actor = state
            .combatants
            .get(&actor_id)
            .ok_or_else(|| CombatError::UnknownCombatant(actor_id.clone()))?;
        if !actor.alive {
            return Err(CombatError::CombatantDead(actor_id.clone()));
        }
    }

    match intent.kind {
        CombatIntentKind::EndTurn => {
            if clock != CombatClock::TacticalTurns {
                return Err(CombatError::InvalidIntent(
                    "end_turn is only valid in TacticalTurns clock mode".to_string(),
                ));
            }
            validate_turn_ownership(state, &actor_id)?;
            let prev_actor = state.current_turn_actor().map(str::to_string);
            let next_actor = advance_turn_pointer(state);
            if let Some(ref next_id) = next_actor {
                if let Some(next_unit) = state.combatants.get_mut(next_id) {
                    if next_unit.max_action_points == 0 {
                        next_unit.max_action_points = TACTICAL_AP_PER_TURN;
                    }
                    next_unit.action_points = next_unit.max_action_points;
                }
            }
            let mut events = Vec::new();
            state.emit_event(
                CombatEventKind::TurnAdvanced {
                    previous_actor_id: prev_actor,
                    next_actor_id: next_actor,
                    round_number: state.round_number,
                },
                &mut events,
            );
            state.total_actions = state.total_actions.saturating_add(1);
            Ok(ActionReceipt {
                ok: true,
                action_id: None,
                actor_id,
                clock,
                sim_ms: state.sim_ms,
                impact_at_ms: None,
                settled_immediately: true,
                ap_spent: 0,
                stamina_spent: 0.0,
                mana_spent: 0.0,
                damage_dealt: 0.0,
                ledge_fall_damage: 0.0,
                elemental_reaction: None,
                surface_chain_patches: Vec::new(),
                destroyed_covers: Vec::new(),
                target_defeated: false,
                loot_dropped: Vec::new(),
                events,
            })
        }

        CombatIntentKind::MoveTo { destination } => {
            if clock == CombatClock::TacticalTurns {
                validate_turn_ownership(state, &actor_id)?;
            }
            let from = state
                .combatants
                .get(&actor_id)
                .map(|c| c.position)
                .ok_or_else(|| CombatError::UnknownCombatant(actor_id.clone()))?;
            let dist = distance_3d(from, destination);
            let ap_cost = if clock == CombatClock::TacticalTurns {
                compute_movement_ap_cost(dist)
            } else {
                0
            };
            if clock == CombatClock::TacticalTurns {
                let avail_ap = state
                    .combatants
                    .get(&actor_id)
                    .map(|c| c.action_points)
                    .unwrap_or(0);
                if avail_ap < ap_cost {
                    return Err(CombatError::InsufficientActionPoints {
                        required: ap_cost,
                        available: avail_ap,
                    });
                }
            }
            let disp_xz = [destination[0] - from[0], destination[2] - from[2]];
            let (final_pos, ledge_fall) = state.environment.evaluate_ledge_push(from, disp_xz);
            let resolved_pos = if ledge_fall.is_some() {
                final_pos
            } else {
                destination
            };

            let mut events = Vec::new();
            let mut fall_dmg = 0.0;
            let mut defeated = false;
            let mut loot_dropped = Vec::new();
            if let Some(actor) = state.combatants.get_mut(&actor_id) {
                actor.position = resolved_pos;
                actor.velocity = [
                    resolved_pos[0] - from[0],
                    resolved_pos[1] - from[1],
                    resolved_pos[2] - from[2],
                ];
                actor.action_points = actor.action_points.saturating_sub(ap_cost);
            }
            state.emit_event(
                CombatEventKind::MovementResolved {
                    actor_id: actor_id.clone(),
                    from,
                    to: resolved_pos,
                    distance_m: dist,
                    ap_spent: ap_cost,
                },
                &mut events,
            );
            if let Some(fall) = ledge_fall {
                fall_dmg = fall.fall_damage;
                state.emit_event(
                    CombatEventKind::LedgeFall {
                        actor_id: actor_id.clone(),
                        ledge_id: fall.ledge_id,
                        drop_height_m: fall.drop_height_m,
                        fall_damage: fall.fall_damage,
                        landing_position: fall.landing_position,
                    },
                    &mut events,
                );
                let (died, loot) = apply_damage_and_check_death(
                    state,
                    &actor_id,
                    None,
                    fall.fall_damage,
                    &mut events,
                );
                defeated = died;
                loot_dropped = loot;
            }
            state.total_actions = state.total_actions.saturating_add(1);
            Ok(ActionReceipt {
                ok: true,
                action_id: None,
                actor_id,
                clock,
                sim_ms: state.sim_ms,
                impact_at_ms: Some(state.sim_ms),
                settled_immediately: true,
                ap_spent: ap_cost,
                stamina_spent: 0.0,
                mana_spent: 0.0,
                damage_dealt: 0.0,
                ledge_fall_damage: fall_dmg,
                elemental_reaction: None,
                surface_chain_patches: Vec::new(),
                destroyed_covers: Vec::new(),
                target_defeated: defeated,
                loot_dropped,
                events,
            })
        }

        CombatIntentKind::Defend {
            defense_kind,
            duration_ms,
        } => {
            let ap_cost = if clock == CombatClock::TacticalTurns { 1 } else { 0 };
            if clock == CombatClock::TacticalTurns {
                let avail_ap = state
                    .combatants
                    .get(&actor_id)
                    .map(|c| c.action_points)
                    .unwrap_or(0);
                if avail_ap < ap_cost {
                    return Err(CombatError::InsufficientActionPoints {
                        required: ap_cost,
                        available: avail_ap,
                    });
                }
            }
            let start_ms = state.sim_ms;
            let end_ms = start_ms.saturating_add(duration_ms.max(1));
            if let Some(actor) = state.combatants.get_mut(&actor_id) {
                actor.action_points = actor.action_points.saturating_sub(ap_cost);
                actor.active_defense = Some(DefenseWindow {
                    kind: defense_kind,
                    start_ms,
                    end_ms: Some(end_ms),
                });
            }
            let mut events = Vec::new();
            state.emit_event(
                CombatEventKind::DefenseRaised {
                    actor_id: actor_id.clone(),
                    defense_kind,
                    start_ms,
                    end_ms,
                },
                &mut events,
            );
            state.total_actions = state.total_actions.saturating_add(1);
            Ok(ActionReceipt {
                ok: true,
                action_id: None,
                actor_id,
                clock,
                sim_ms: state.sim_ms,
                impact_at_ms: Some(start_ms),
                settled_immediately: true,
                ap_spent: ap_cost,
                stamina_spent: 0.0,
                mana_spent: 0.0,
                damage_dealt: 0.0,
                ledge_fall_damage: 0.0,
                elemental_reaction: None,
                surface_chain_patches: Vec::new(),
                destroyed_covers: Vec::new(),
                target_defeated: false,
                loot_dropped: Vec::new(),
                events,
            })
        }

        CombatIntentKind::InterruptTarget {
            target_action_id,
            reason,
        } => {
            let ap_cost = if clock == CombatClock::TacticalTurns { 1 } else { 0 };
            if clock == CombatClock::TacticalTurns {
                let avail_ap = state
                    .combatants
                    .get(&actor_id)
                    .map(|c| c.action_points)
                    .unwrap_or(0);
                if avail_ap < ap_cost {
                    return Err(CombatError::InsufficientActionPoints {
                        required: ap_cost,
                        available: avail_ap,
                    });
                }
            }
            state
                .timeline
                .interrupt_action(ActionId(target_action_id), state.sim_ms, reason.clone())
                .map_err(|e| CombatError::TimelineRejected(e.to_string()))?;
            state.pending_intents.remove(&target_action_id);
            if let Some(actor) = state.combatants.get_mut(&actor_id) {
                actor.action_points = actor.action_points.saturating_sub(ap_cost);
            }
            let mut events = Vec::new();
            state.emit_event(
                CombatEventKind::ActionInterrupted {
                    actor_id: actor_id.clone(),
                    target_action_id,
                    reason,
                },
                &mut events,
            );
            state.total_actions = state.total_actions.saturating_add(1);
            Ok(ActionReceipt {
                ok: true,
                action_id: Some(target_action_id),
                actor_id,
                clock,
                sim_ms: state.sim_ms,
                impact_at_ms: Some(state.sim_ms),
                settled_immediately: true,
                ap_spent: ap_cost,
                stamina_spent: 0.0,
                mana_spent: 0.0,
                damage_dealt: 0.0,
                ledge_fall_damage: 0.0,
                elemental_reaction: None,
                surface_chain_patches: Vec::new(),
                destroyed_covers: Vec::new(),
                target_defeated: false,
                loot_dropped: Vec::new(),
                events,
            })
        }

        CombatIntentKind::UseWeapon {
            weapon_id,
            target_id,
            target_point,
            part_id,
        } => {
            // Stage 2: ActionValidation (shared rules across both clocks)
            if clock == CombatClock::TacticalTurns {
                validate_turn_ownership(state, &actor_id)?;
            }
            let weapon = state
                .weapons
                .get(&weapon_id)
                .cloned()
                .ok_or_else(|| CombatError::UnknownWeapon(weapon_id.clone()))?;

            let (caster_pos, stamina_req, mana_req, ap_req) = {
                let caster = state
                    .combatants
                    .get(&actor_id)
                    .ok_or_else(|| CombatError::UnknownCombatant(actor_id.clone()))?;
                if let Some(&rem_ms) = caster.cooldowns_ms.get(&weapon.skill_id) {
                    if rem_ms > 0 {
                        return Err(CombatError::SkillOnCooldown {
                            skill_id: weapon.skill_id.clone(),
                            remaining_ticks: rem_ms,
                        });
                    }
                }
                let stam = clean_non_negative(weapon.stamina_cost);
                if stam > 0.0 && caster.stamina < stam {
                    return Err(CombatError::InsufficientStamina {
                        required: stam,
                        available: caster.stamina,
                    });
                }
                let mana = clean_non_negative(weapon.mana_cost);
                if mana > 0.0 && caster.mana < mana {
                    return Err(CombatError::InsufficientMana {
                        required: mana,
                        available: caster.mana,
                    });
                }
                let ap = if clock == CombatClock::TacticalTurns {
                    weapon.effective_ap_cost()
                } else {
                    0
                };
                if clock == CombatClock::TacticalTurns && caster.action_points < ap {
                    return Err(CombatError::InsufficientActionPoints {
                        required: ap,
                        available: caster.action_points,
                    });
                }
                (caster.position, stam, mana, ap)
            };

            let target_pos = {
                let target = state
                    .combatants
                    .get(&target_id)
                    .ok_or_else(|| CombatError::UnknownCombatant(target_id.clone()))?;
                if !target.alive {
                    return Err(CombatError::CombatantDead(target_id.clone()));
                }
                target.position
            };

            let range_m = clean_non_negative(weapon.range_m);
            let distance_m = distance_3d(caster_pos, target_pos);
            if range_m > 0.0 && distance_m > range_m {
                return Err(CombatError::OutOfRange {
                    distance_m,
                    range_m,
                });
            }

            let cover = state
                .environment
                .evaluate_cover_and_los(caster_pos, target_pos);
            if weapon.can_be_blocked_by_cover && cover.blocks_direct_targeting() {
                return Err(CombatError::BlockedByFullCover {
                    target_id: target_id.clone(),
                });
            }

            // Stage 3: ActionTimeline (same Windup -> Active -> Recovery -> Done queue in BOTH modes)
            let aim = ActionAim {
                target_ids: vec![target_id.clone()],
                target_point: target_point.or(Some(target_pos)),
                part_id: part_id.clone(),
            };
            let mut timing = if weapon.is_projectile {
                ActionTiming::projectile(
                    weapon.windup_ms,
                    weapon.active_ms,
                    weapon.recovery_ms,
                    weapon.projectile_flight_ms,
                )
            } else {
                ActionTiming::melee(weapon.windup_ms, weapon.active_ms, weapon.recovery_ms)
            };
            timing.interruptible_during_windup = weapon.interruptible_during_windup;

            let action_id = state
                .timeline
                .queue_action(&actor_id, &weapon.skill_id, aim, timing, state.sim_ms)
                .map_err(|e| CombatError::TimelineRejected(e.to_string()))?;

            let impact_at_ms = state
                .timeline
                .get(action_id)
                .map(|tl| tl.impact_at_ms)
                .unwrap_or(state.sim_ms);

            // Deduct shared resources & set cooldown after timeline accepts the action.
            if let Some(caster) = state.combatants.get_mut(&actor_id) {
                caster.stamina = (caster.stamina - stamina_req).max(0.0);
                caster.mana = (caster.mana - mana_req).max(0.0);
                caster.action_points = caster.action_points.saturating_sub(ap_req);
                if weapon.cooldown_ms > 0 {
                    caster
                        .cooldowns_ms
                        .insert(weapon.skill_id.clone(), weapon.cooldown_ms);
                }
            }

            state.pending_intents.insert(
                action_id.0,
                PendingActionPayload {
                    action_id: action_id.0,
                    actor_id: actor_id.clone(),
                    target_id: target_id.clone(),
                    weapon_id: weapon_id.clone(),
                    target_point,
                    part_id,
                    submitted_clock: clock,
                },
            );
            state.realtime_feedback.locked_target_id = Some(target_id.clone());
            state.total_actions = state.total_actions.saturating_add(1);

            let mut events = Vec::new();
            state.emit_event(
                CombatEventKind::ActionQueued {
                    action_id: action_id.0,
                    actor_id: actor_id.clone(),
                    target_id: target_id.clone(),
                    weapon_id: weapon_id.clone(),
                    impact_at_ms,
                    is_projectile: weapon.is_projectile,
                },
                &mut events,
            );

            // Settle immediately if impact_at_ms == sim_ms, or if TacticalTurns requests
            // advancing the shared timeline through this action's impact.
            let should_advance_in_turn =
                clock == CombatClock::TacticalTurns && intent.resolve_immediately_in_turn;
            if should_advance_in_turn && impact_at_ms > state.sim_ms {
                let delta = impact_at_ms - state.sim_ms;
                let stepped = step_combat_ms(state, delta);
                events.extend(stepped);
            } else if impact_at_ms <= state.sim_ms {
                let settled = settle_due_actions(state);
                events.extend(settled);
            }

            let settled_now = state.timeline.is_settled(action_id);
            let mut damage_dealt = 0.0;
            let mut ledge_fall_damage = 0.0;
            let mut elemental_reaction = None;
            let mut surface_chain_patches = Vec::new();
            let mut destroyed_covers = Vec::new();
            let mut target_defeated = false;
            let mut loot_dropped = Vec::new();

            for ev in &events {
                match &ev.kind {
                    CombatEventKind::ActionResolved {
                        action_id: resolved_id,
                        damage_dealt: dmg,
                        elemental_reaction: rxn,
                        ..
                    } if *resolved_id == action_id.0 => {
                        damage_dealt = *dmg;
                        elemental_reaction = rxn.clone();
                    }
                    CombatEventKind::LedgeFall { fall_damage, .. } => {
                        ledge_fall_damage += *fall_damage;
                    }
                    CombatEventKind::ElementalChain {
                        affected_patch_ids, ..
                    } => {
                        surface_chain_patches.extend(affected_patch_ids.iter().cloned());
                    }
                    CombatEventKind::CoverDestroyed { cover_id, .. } => {
                        destroyed_covers.push(cover_id.clone());
                    }
                    CombatEventKind::CombatantDefeated {
                        actor_id: dead_id,
                        loot_items,
                        ..
                    } => {
                        if dead_id == &target_id {
                            target_defeated = true;
                        }
                        loot_dropped.extend(loot_items.iter().cloned());
                    }
                    _ => {}
                }
            }

            Ok(ActionReceipt {
                ok: true,
                action_id: Some(action_id.0),
                actor_id,
                clock,
                sim_ms: state.sim_ms,
                impact_at_ms: Some(impact_at_ms),
                settled_immediately: settled_now,
                ap_spent: ap_req,
                stamina_spent: stamina_req,
                mana_spent: mana_req,
                damage_dealt,
                ledge_fall_damage,
                elemental_reaction,
                surface_chain_patches,
                destroyed_covers,
                target_defeated,
                loot_dropped,
                events,
            })
        }
    }
}

/// Advance the unified combat simulation clock by `delta_ms`:
/// - Advances cooldowns, real-time hitstop timers, and status DOTs (1 status tick = 50 ms).
/// - Settles every due `ActionTimeline` impact strictly once through the shared pipeline.
/// Works identically in both `RealTime` and `TacticalTurns`.
pub fn step_combat_ms(state: &mut CombatState, delta_ms: u64) -> Vec<CombatEvent> {
    if !state.active {
        return Vec::new();
    }
    let mut events = Vec::new();

    if delta_ms > 0 {
        state.realtime_feedback.hitstop_remaining_ms = state
            .realtime_feedback
            .hitstop_remaining_ms
            .saturating_sub(delta_ms);
        state.realtime_feedback.hit_flash_remaining_ms = state
            .realtime_feedback
            .hit_flash_remaining_ms
            .saturating_sub(delta_ms);
        if state.realtime_feedback.hit_flash_remaining_ms == 0 {
            state.realtime_feedback.hit_flash_actor_id = None;
        }

        for unit in state.combatants.values_mut() {
            unit.cooldowns_ms.retain(|_, remaining| {
                if *remaining <= delta_ms {
                    false
                } else {
                    *remaining -= delta_ms;
                    true
                }
            });
            if let Some(def) = unit.active_defense {
                if let Some(end_ms) = def.end_ms {
                    if state.sim_ms.saturating_add(delta_ms) >= end_ms {
                        unit.active_defense = None;
                    }
                }
            }
        }

        state.sim_ms = state.sim_ms.saturating_add(delta_ms);

        // Advance status DOTs tick-by-tick so periodic damage fires identically whether stepped
        // incrementally in RealTime or jumped in TacticalTurns.
        let new_status_tick = state.sim_ms / DUAL_MODE_STATUS_TICK_MS;
        if new_status_tick > state.last_status_tick {
            let from_tick = state.last_status_tick;
            for tick in (from_tick + 1)..=new_status_tick {
                let tick_outputs = state.status_store.step(&state.status_registry, tick);
                for out in tick_outputs {
                    if let Some(target_actor_id) = state.actor_id_for_target_ref(&out.target) {
                        if out.expired {
                            state.emit_event(
                                CombatEventKind::StatusExpired {
                                    actor_id: target_actor_id,
                                    status_id: out.status_id,
                                },
                                &mut events,
                            );
                        } else if out.magnitude > 0.0 {
                            let hp_after = {
                                let (_, _) = apply_damage_and_check_death(
                                    state,
                                    &target_actor_id,
                                    None,
                                    out.magnitude,
                                    &mut events,
                                );
                                state
                                    .combatants
                                    .get(&target_actor_id)
                                    .map(|c| c.hp)
                                    .unwrap_or(0.0)
                            };
                            state.emit_event(
                                CombatEventKind::StatusTick {
                                    actor_id: target_actor_id,
                                    status_id: out.status_id,
                                    kind: out.kind,
                                    magnitude: out.magnitude,
                                    hp_remaining: hp_after,
                                },
                                &mut events,
                            );
                        }
                    }
                }
            }
            state.last_status_tick = new_status_tick;
        }
    }

    let settled_events = settle_due_actions(state);
    events.extend(settled_events);
    events
}

fn validate_turn_ownership(state: &CombatState, actor_id: &str) -> Result<(), CombatError> {
    if let Some(active) = state.current_turn_actor() {
        if active != actor_id {
            return Err(CombatError::NotActorsTurn {
                actor_id: actor_id.to_string(),
                active_actor_id: active.to_string(),
            });
        }
    }
    Ok(())
}

fn advance_turn_pointer(state: &mut CombatState) -> Option<String> {
    let len = state.turn_order.len();
    if len == 0 {
        return None;
    }
    for offset in 1..=len {
        let raw_idx = state.active_turn_index + offset;
        if raw_idx == len {
            state.round_number = state.round_number.saturating_add(1);
        }
        let next_idx = raw_idx % len;
        if let Some(actor_id) = state.turn_order.get(next_idx) {
            if state
                .combatants
                .get(actor_id)
                .is_some_and(|unit| unit.alive)
            {
                state.active_turn_index = next_idx;
                return Some(actor_id.clone());
            }
        }
    }
    None
}

fn settle_due_actions(state: &mut CombatState) -> Vec<CombatEvent> {
    let due_timelines = state.timeline.advance_and_collect_due_impacts(state.sim_ms);
    let mut events = Vec::new();

    for tl in due_timelines {
        if tl.phase == ActionPhase::Cancelled {
            state.pending_intents.remove(&tl.action_id.0);
            continue;
        }
        let Some(payload) = state.pending_intents.remove(&tl.action_id.0) else {
            continue;
        };
        let Some(weapon) = state.weapons.get(&payload.weapon_id).cloned() else {
            continue;
        };

        let Some((caster_pos, caster_atk, caster_crit)) = state
            .combatants
            .get(&payload.actor_id)
            .map(|c| (c.position, clean_non_negative(c.attack_power), c.crit_chance01.clamp(0.0, 1.0)))
        else {
            continue;
        };

        let Some((target_pos, target_def, target_defense_win, target_alive)) = state
            .combatants
            .get(&payload.target_id)
            .map(|c| (c.position, clean_non_negative(c.defense), c.active_defense, c.alive))
        else {
            continue;
        };

        if !target_alive {
            continue;
        }

        // Stage 4: Hit / Status / Displacement (single truth)
        let cover = if weapon.can_be_blocked_by_cover {
            state
                .environment
                .evaluate_cover_and_los(caster_pos, target_pos)
        } else {
            CoverKind::None
        };
        let elevation_diff_m = caster_pos[1] - target_pos[1];
        let active_defense = defense_at(target_defense_win.as_ref(), state.sim_ms);

        let target_ref = actor_target_ref(&payload.target_id);
        let caster_eid = actor_entity_id(&payload.actor_id);
        let was_wet = state.status_store.has_status(&target_ref, "wet")
            || state
                .environment
                .surface_at(target_pos)
                .is_some_and(|p| p.element.eq_ignore_ascii_case("water"));
        let was_chilled = state.status_store.has_status(&target_ref, "chilled");
        let was_frozen = state.status_store.has_status(&target_ref, "frozen");
        let was_burning = state.status_store.has_status(&target_ref, "burning");
        let was_oiled = state
            .environment
            .surface_at(target_pos)
            .is_some_and(|p| p.element.eq_ignore_ascii_case("oil"));

        let effective_crit_chance = if elevation_diff_m >= crate::combat_rules::ELEVATION_ADVANTAGE_THRESHOLD_M {
            (caster_crit + 0.10).min(1.0)
        } else {
            caster_crit
        };
        let is_crit = effective_crit_chance > 0.0 && state.rng.next_f32() < effective_crit_chance;

        let dmg_out = resolve_unified_damage(&UnifiedDamageInput {
            base_damage: weapon.base_damage,
            attack_power: caster_atk,
            target_defense: target_def,
            is_crit,
            cover,
            elevation_diff_m,
            element: weapon.element.clone(),
            was_wet,
            was_chilled,
            was_frozen,
            was_burning,
            was_oiled,
            active_defense,
            poise_damage: weapon.poise_damage,
            knockback_m: weapon.knockback_m,
        });

        let status_tick = state.sim_ms / DUAL_MODE_STATUS_TICK_MS;
        let mut applied_status = None;
        if let Some(ref sid) = dmg_out.applied_status_id {
            if state.status_registry.contains(sid) {
                if let Ok(outcome) = state.status_store.apply(
                    &state.status_registry,
                    target_ref,
                    sid,
                    status_tick,
                    None,
                    1.0,
                    Some(caster_eid),
                ) {
                    let effective_id = match outcome {
                        StatusApplyOutcome::Transformed {
                            spawned_status_id, ..
                        } => spawned_status_id,
                        _ => sid.clone(),
                    };
                    applied_status = Some(effective_id);
                }
            }
        }

        // Apply poise & threat to primary target.
        let mut poise_broken = false;
        let threat_generated = dmg_out.damage_dealt + dmg_out.poise_damage * 0.5;
        if let Some(target) = state.combatants.get_mut(&payload.target_id) {
            if dmg_out.poise_damage > 0.0 {
                let before = target.poise;
                target.poise = (target.poise - dmg_out.poise_damage).max(0.0);
                poise_broken = before > 0.0 && target.poise <= 0.0;
            }
            if threat_generated > 0.0 {
                *target
                    .threat_table
                    .entry(payload.actor_id.clone())
                    .or_insert(0.0) += threat_generated;
            }
        }

        // Apply primary damage and check death/loot.
        let (_died, _loot) = apply_damage_and_check_death(
            state,
            &payload.target_id,
            Some(&payload.actor_id),
            dmg_out.damage_dealt,
            &mut events,
        );

        let target_hp_after = state
            .combatants
            .get(&payload.target_id)
            .map(|c| c.hp)
            .unwrap_or(0.0);

        // Update RealTime feedback (hitstop, hit flash, impulse).
        if dmg_out.damage_dealt > 0.0 {
            state.realtime_feedback.hitstop_remaining_ms =
                state.realtime_feedback.hitstop_remaining_ms.max(weapon.hitstop_ms);
            state.realtime_feedback.hit_flash_actor_id = Some(payload.target_id.clone());
            state.realtime_feedback.hit_flash_remaining_ms = 120;
        }

        // Stage 7 (ActionResolved event)
        state.emit_event(
            CombatEventKind::ActionResolved {
                action_id: payload.action_id,
                actor_id: payload.actor_id.clone(),
                target_id: payload.target_id.clone(),
                weapon_id: payload.weapon_id.clone(),
                damage_dealt: dmg_out.damage_dealt,
                poise_damage: dmg_out.poise_damage,
                poise_broken,
                is_crit,
                cover,
                elevation_diff_m,
                defense_triggered: active_defense,
                elemental_reaction: dmg_out.elemental_reaction.clone(),
                applied_status_id: applied_status,
                knockback_m: dmg_out.knockback_m,
                target_hp_remaining: target_hp_after,
            },
            &mut events,
        );

        // Stage 5: EnvironmentInteraction (knockback + ledge push-off, destructible cover, surface chain)
        if dmg_out.knockback_m > 0.0 {
            let dx = target_pos[0] - caster_pos[0];
            let dz = target_pos[2] - caster_pos[2];
            let horiz = (dx * dx + dz * dz).sqrt();
            let (dir_x, dir_z) = if horiz > 1e-4 {
                (dx / horiz, dz / horiz)
            } else {
                (1.0, 0.0)
            };
            let disp = [dir_x * dmg_out.knockback_m, dir_z * dmg_out.knockback_m];
            state.realtime_feedback.last_hit_impulse = [disp[0], 0.0, disp[1]];
            let (pushed_pos, ledge_fall) = state.environment.evaluate_ledge_push(target_pos, disp);
            if let Some(target) = state.combatants.get_mut(&payload.target_id) {
                target.position = pushed_pos;
                target.velocity = [disp[0], 0.0, disp[1]];
            }
            if let Some(fall) = ledge_fall {
                state.emit_event(
                    CombatEventKind::LedgeFall {
                        actor_id: payload.target_id.clone(),
                        ledge_id: fall.ledge_id,
                        drop_height_m: fall.drop_height_m,
                        fall_damage: fall.fall_damage,
                        landing_position: fall.landing_position,
                    },
                    &mut events,
                );
                let _ = apply_damage_and_check_death(
                    state,
                    &payload.target_id,
                    Some(&payload.actor_id),
                    fall.fall_damage,
                    &mut events,
                );
            }
        }

        // Destructible cover damage around the strike impact point (pre-knockback target position).
        let impact_point = payload.target_point.unwrap_or(target_pos);
        if weapon.destructible_power > 0.0 {
            let destroyed = state.environment.damage_cover_near(
                impact_point,
                2.0,
                weapon.destructible_power,
            );
            for cover_id in destroyed {
                state.emit_event(
                    CombatEventKind::CoverDestroyed {
                        cover_id,
                        destroyed_by: payload.actor_id.clone(),
                    },
                    &mut events,
                );
            }
        }

        // Elemental surface chain reaction on shared environment state.
        let chain = state
            .environment
            .propagate_elemental_surface(impact_point, &weapon.element);
        if let Some(reaction) = chain.reaction {
            let mut affected_actors = Vec::new();
            let candidate_ids: Vec<String> = state.combatants.keys().cloned().collect();
            for cid in candidate_ids {
                let (pos, alive) = match state.combatants.get(&cid) {
                    Some(u) => (u.position, u.alive),
                    None => continue,
                };
                if !alive {
                    continue;
                }
                let on_chain = chain.affected_patch_ids.iter().any(|pid| {
                    state.environment.surfaces.get(pid).is_some_and(|patch| {
                        let dx = pos[0] - patch.center[0];
                        let dz = pos[2] - patch.center[2];
                        (dx * dx + dz * dz).sqrt() <= patch.radius_m.max(0.0)
                    })
                });
                if on_chain {
                    affected_actors.push(cid.clone());
                    if let Some(ref csid) = chain.chain_status_id {
                        if state.status_registry.contains(csid) {
                            let _ = state.status_store.apply(
                                &state.status_registry,
                                actor_target_ref(&cid),
                                csid,
                                status_tick,
                                None,
                                1.0,
                                Some(caster_eid),
                            );
                        }
                    }
                    let _ = apply_damage_and_check_death(
                        state,
                        &cid,
                        Some(&payload.actor_id),
                        chain.chain_damage,
                        &mut events,
                    );
                }
            }
            state.emit_event(
                CombatEventKind::ElementalChain {
                    reaction,
                    affected_patch_ids: chain.affected_patch_ids,
                    affected_actor_ids: affected_actors,
                    chain_damage: chain.chain_damage,
                    chain_status_id: chain.chain_status_id,
                },
                &mut events,
            );
        }
    }

    events
}

fn apply_damage_and_check_death(
    state: &mut CombatState,
    target_id: &str,
    killer_id: Option<&str>,
    damage: f32,
    events: &mut Vec<CombatEvent>,
) -> (bool, Vec<String>) {
    if !damage.is_finite() || damage <= 0.0 {
        return (false, Vec::new());
    }
    let mut newly_defeated = false;
    let mut loot_items = Vec::new();
    let mut boss_phase_change: Option<(u8, u8)> = None;

    if let Some(unit) = state.combatants.get_mut(target_id) {
        if !unit.alive {
            return (false, Vec::new());
        }
        unit.hp = (unit.hp - damage).max(0.0);
        if unit.hp <= 0.0 {
            unit.alive = false;
            newly_defeated = true;
            loot_items = unit.loot_table.clone();
        } else if unit.archetype.as_deref() == Some("apex_boss") {
            let ratio = unit.hp_ratio01();
            let desired_phase = if ratio <= 0.33 {
                3
            } else if ratio <= 0.66 {
                2
            } else {
                1
            };
            if desired_phase > unit.boss_phase {
                boss_phase_change = Some((unit.boss_phase, desired_phase));
                unit.boss_phase = desired_phase;
                // Boss phase escalation refreshes poise and grants slight rage attack boost.
                unit.poise = unit.max_poise;
                unit.attack_power += 4.0;
            }
        }
    }

    if let Some((prev, next)) = boss_phase_change {
        state.emit_event(
            CombatEventKind::BossPhaseChanged {
                actor_id: target_id.to_string(),
                previous_phase: prev,
                new_phase: next,
            },
            events,
        );
    }

    if newly_defeated {
        if !loot_items.is_empty() {
            let drop_id = format!("loot:{}:{}:{}", state.encounter_id, target_id, state.sim_ms);
            state.loot_drops.push(LootDropRecord {
                drop_id,
                source_actor_id: target_id.to_string(),
                killer_actor_id: killer_id.map(str::to_string),
                item_ids: loot_items.clone(),
                sim_ms: state.sim_ms,
            });
        }
        state.emit_event(
            CombatEventKind::CombatantDefeated {
                actor_id: target_id.to_string(),
                killer_actor_id: killer_id.map(str::to_string),
                loot_items: loot_items.clone(),
            },
            events,
        );
    }

    (newly_defeated, loot_items)
}
