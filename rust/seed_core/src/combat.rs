//! Dual-mode (Realtime / TurnBased) deterministic combat engine with weapon
//! swing phase state machine, elemental status reactions, poise, and threat.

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
