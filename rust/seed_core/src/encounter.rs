//! Hybrid combat encounter coordinator with barrier mode switching
//! (`ActivePause` / `TurnBased` / `Realtime`), single-judgment active-frame settlement,
//! bow projectile flight tracking, cast interruption, idempotent `end_encounter(reason)`,
//! and long-rest preservation of unsettled receipts for M3 Wave 309 (Seat 309A).
//!
//! Aligns with `CombatClockController.js`, `CombatActionPipeline.js`, and `CombatImpact.js`.
//! Zero `.unwrap()`, zero `.expect()`, zero `unsafe`, and zero wall-clock dependencies.

use crate::action_timeline::{
    ActionAim, ActionId, ActionQueue, ActionTimeline, ActionTiming, TimelineError,
};
use crate::clock::{ClockError, CombatClock, CombatClockMode, CombatClockStep, LONG_REST_SECONDS};
use crate::combat::{CombatClock as DualCombatClock, CombatState, DualModeCombatant};
use crate::combat_rules::{
    CombatEnvironment, CombatRuleError, CoverKind, CoverObstacle, ResourcePool, SurfacePatch,
    TACTICAL_AP_PER_TURN, TerrainLedge, UnifiedWeaponProfile,
};
use crate::combat_tactics::EnemyArchetype;
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use thiserror::Error;

/// Errors returned by [`EncounterController`] operations.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, Error)]
pub enum EncounterError {
    #[error("encounter '{0}' has already ended")]
    EncounterEnded(String),
    #[error("unknown combatant '{0}' in encounter")]
    UnknownCombatant(String),
    #[error("combatant '{0}' is defeated and cannot act")]
    CombatantDefeated(String),
    #[error("clock error: {0}")]
    Clock(String),
    #[error("timeline error: {0}")]
    Timeline(#[from] TimelineError),
    #[error("combat rule error: {0}")]
    Rule(#[from] CombatRuleError),
}

/// Per-actor encounter state (HP and combat resources).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct EncounterActor {
    pub actor_id: String,
    pub hp: u32,
    pub max_hp: u32,
    pub resources: ResourcePool,
    pub max_resources: ResourcePool,
    pub alive: bool,
}

impl EncounterActor {
    /// Construct a living encounter actor with full HP and resources.
    pub fn new(actor_id: impl Into<String>, max_hp: u32, max_resources: ResourcePool) -> Self {
        Self {
            actor_id: actor_id.into(),
            hp: max_hp,
            max_hp,
            resources: max_resources,
            max_resources,
            alive: max_hp > 0,
        }
    }
}

/// Unsettled combat impact receipt awaiting downstream ledger/quest/loot acknowledgment.
/// Long rest MUST NEVER clear or reset unsettled receipts.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct UnsettledReceipt {
    pub receipt_id: String,
    pub action_id: ActionId,
    pub actor_id: String,
    pub skill_id: String,
    pub impact_sim_ms: u64,
    pub is_projectile: bool,
    pub mode_at_settlement: CombatClockMode,
    pub acknowledged: bool,
}

/// Result of one [`EncounterController::step`] barrier advance.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct EncounterStepReport {
    pub active_mode: CombatClockMode,
    pub barrier_switched_mode: Option<CombatClockMode>,
    pub clock_step: CombatClockStep,
    pub settled_actions: Vec<ActionId>,
    pub emitted_receipt_ids: Vec<String>,
    pub in_flight_projectiles: Vec<ActionId>,
}

/// Outcome of applying a long rest; proves unsettled receipts are preserved verbatim.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct LongRestOutcome {
    pub rest_seconds: u64,
    pub is_full_long_rest: bool,
    pub restored_actor_count: usize,
    pub preserved_unsettled_receipt_count: usize,
    pub long_rest_count: u64,
}

/// Idempotent summary receipt returned by [`EncounterController::end_encounter`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct EncounterEndReceipt {
    pub encounter_id: String,
    pub reason: String,
    pub ended_sim_ms: u64,
    pub final_mode: CombatClockMode,
    pub mode_switches: u64,
    pub settled_action_count: u64,
    pub unsettled_receipt_count: usize,
    pub was_already_ended: bool,
}

/// Authoritative hybrid combat encounter controller enforcing:
/// - Barrier-only switching among `ActivePause`, `TurnBased`, and `Realtime`.
/// - Single-judgment settlement on active frames (mode switch on active frame never double-judges).
/// - In-flight bow/spell projectile resolution and windup cast interruption.
/// - Idempotent `end_encounter(reason)`.
/// - Long rest never resets unsettled receipts.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct EncounterController {
    pub encounter_id: String,
    pub active: bool,
    pub clock: CombatClock,
    pub pending_mode_switch: Option<CombatClockMode>,
    pub mode_switches: u64,
    pub queue: ActionQueue,
    pub actors: BTreeMap<String, EncounterActor>,
    pub unsettled_receipts: BTreeMap<String, UnsettledReceipt>,
    pub settled_action_count: u64,
    pub long_rest_count: u64,
    #[serde(default)]
    pub cached_end_receipt: Option<EncounterEndReceipt>,
}

impl EncounterController {
    /// Start a new encounter in `initial_mode` with the given participants.
    pub fn start(
        encounter_id: impl Into<String>,
        initial_mode: CombatClockMode,
        participants: Vec<EncounterActor>,
    ) -> Self {
        let mut actors = BTreeMap::new();
        for actor in participants {
            actors.insert(actor.actor_id.clone(), actor);
        }
        Self {
            encounter_id: encounter_id.into(),
            active: true,
            clock: CombatClock::new(initial_mode),
            pending_mode_switch: None,
            mode_switches: 0,
            queue: ActionQueue::new(),
            actors,
            unsettled_receipts: BTreeMap::new(),
            settled_action_count: 0,
            long_rest_count: 0,
            cached_end_receipt: None,
        }
    }

    /// Queue a combat action (`queue_action(actor, skill, aim) -> ActionId`) at the current
    /// encounter `sim_ms`.
    pub fn queue_action(
        &mut self,
        actor: &str,
        skill: &str,
        aim: ActionAim,
        timing: ActionTiming,
    ) -> Result<ActionId, EncounterError> {
        if !self.active {
            return Err(EncounterError::EncounterEnded(self.encounter_id.clone()));
        }
        let Some(unit) = self.actors.get(actor) else {
            return Err(EncounterError::UnknownCombatant(actor.to_string()));
        };
        if !unit.alive {
            return Err(EncounterError::CombatantDefeated(actor.to_string()));
        }
        let id = self
            .queue
            .queue_action(actor, skill, aim, timing, self.clock.sim_ms)?;
        Ok(id)
    }

    /// Request a mode switch (`ActivePause`, `TurnBased`, or `Realtime`) to take effect
    /// strictly at the next step barrier. Validates host authorization immediately.
    pub fn request_mode_switch(
        &mut self,
        target_mode: CombatClockMode,
        authorized: bool,
    ) -> Result<CombatClockMode, EncounterError> {
        if !self.active {
            return Err(EncounterError::EncounterEnded(self.encounter_id.clone()));
        }
        if !authorized && target_mode != CombatClockMode::Realtime {
            return Err(EncounterError::Clock(
                ClockError::UnauthorizedModeChange.to_string(),
            ));
        }
        self.pending_mode_switch = Some(target_mode);
        Ok(target_mode)
    }

    /// Interrupt a casting/winding-up action at the current `sim_ms`.
    pub fn interrupt_cast(
        &mut self,
        action_id: ActionId,
        reason: impl Into<String>,
    ) -> Result<ActionTimeline, EncounterError> {
        if !self.active {
            return Err(EncounterError::EncounterEnded(self.encounter_id.clone()));
        }
        let cancelled = self
            .queue
            .interrupt_action(action_id, self.clock.sim_ms, reason)?;
        Ok(cancelled)
    }

    /// Advance the encounter by `real_dt_ms`:
    /// 1. Commits any pending mode switch strictly at the barrier.
    /// 2. Advances [`CombatClock`].
    /// 3. Settles each due action impact strictly once and records its [`UnsettledReceipt`].
    pub fn step(
        &mut self,
        real_dt_ms: f64,
        planning: bool,
        speed: f64,
    ) -> Result<EncounterStepReport, EncounterError> {
        if !self.active {
            return Err(EncounterError::EncounterEnded(self.encounter_id.clone()));
        }

        // 1. Barrier mode switch before stepping clock.
        let mut barrier_switched_mode = None;
        if let Some(next_mode) = self.pending_mode_switch.take() {
            if next_mode != self.clock.mode {
                self.clock
                    .set_mode(next_mode, true)
                    .map_err(|e| EncounterError::Clock(e.to_string()))?;
                self.mode_switches = self.mode_switches.saturating_add(1);
                barrier_switched_mode = Some(next_mode);
            }
        }

        // 2. Advance hybrid combat clock.
        let clock_step = self
            .clock
            .advance(real_dt_ms, planning, speed)
            .map_err(|e| EncounterError::Clock(e.to_string()))?;

        // 3. Collect newly due action impacts (strictly once per ActionId).
        let due_actions = self.queue.advance_and_collect_due_impacts(clock_step.sim_ms);
        let mut settled_actions = Vec::with_capacity(due_actions.len());
        let mut emitted_receipt_ids = Vec::with_capacity(due_actions.len());

        for timeline in due_actions {
            let receipt_id = format!(
                "rcpt:{}:{}:{}",
                self.encounter_id, timeline.action_id.0, timeline.impact_at_ms
            );
            let receipt = UnsettledReceipt {
                receipt_id: receipt_id.clone(),
                action_id: timeline.action_id,
                actor_id: timeline.actor_id,
                skill_id: timeline.skill_id,
                impact_sim_ms: timeline.impact_at_ms,
                is_projectile: timeline.is_projectile,
                mode_at_settlement: self.clock.mode,
                acknowledged: false,
            };
            self.unsettled_receipts.insert(receipt_id.clone(), receipt);
            self.settled_action_count = self.settled_action_count.saturating_add(1);
            settled_actions.push(timeline.action_id);
            emitted_receipt_ids.push(receipt_id);
        }

        let in_flight_projectiles = self.queue.in_flight_projectiles(clock_step.sim_ms);

        Ok(EncounterStepReport {
            active_mode: self.clock.mode,
            barrier_switched_mode,
            clock_step,
            settled_actions,
            emitted_receipt_ids,
            in_flight_projectiles,
        })
    }

    /// Explicitly acknowledge and remove an unsettled receipt after downstream settlement.
    pub fn acknowledge_receipt(&mut self, receipt_id: &str) -> bool {
        self.unsettled_receipts.remove(receipt_id).is_some()
    }

    /// Apply a long rest (`rest_seconds >= LONG_REST_SECONDS` restores full HP/resources for
    /// living actors). Strictly NEVER clears or resets `unsettled_receipts`.
    pub fn apply_long_rest(&mut self, rest_seconds: u64) -> LongRestOutcome {
        let is_full_long_rest = rest_seconds >= LONG_REST_SECONDS;
        let mut restored_actor_count = 0usize;
        if is_full_long_rest {
            for actor in self.actors.values_mut() {
                if actor.alive {
                    actor.hp = actor.max_hp;
                    actor.resources = actor.max_resources;
                    restored_actor_count += 1;
                }
            }
            self.long_rest_count = self.long_rest_count.saturating_add(1);
        }
        LongRestOutcome {
            rest_seconds,
            is_full_long_rest,
            restored_actor_count,
            preserved_unsettled_receipt_count: self.unsettled_receipts.len(),
            long_rest_count: self.long_rest_count,
        }
    }

    /// Idempotent `end_encounter(reason)`:
    /// - First call transitions `active -> false`, clears pending mode switches, and caches the
    ///   [`EncounterEndReceipt`] with `was_already_ended == false`.
    /// - Repeated calls return the exact cached receipt with `was_already_ended == true` without
    ///   overwriting `reason`, `ended_sim_ms`, or unsettled receipts.
    pub fn end_encounter(&mut self, reason: &str) -> EncounterEndReceipt {
        if let Some(mut cached) = self.cached_end_receipt.clone() {
            cached.was_already_ended = true;
            return cached;
        }
        self.active = false;
        self.pending_mode_switch = None;
        let receipt = EncounterEndReceipt {
            encounter_id: self.encounter_id.clone(),
            reason: reason.to_string(),
            ended_sim_ms: self.clock.sim_ms,
            final_mode: self.clock.mode,
            mode_switches: self.mode_switches,
            settled_action_count: self.settled_action_count,
            unsettled_receipt_count: self.unsettled_receipts.len(),
            was_already_ended: false,
        };
        self.cached_end_receipt = Some(receipt.clone());
        receipt
    }
}

// ============================================================================
// M3-07 Astra §5.2: 8-Archetype Encounter Composition & Shared Weapon Catalog
// ============================================================================

/// Specification for composing a dual-mode combat encounter with any subset of the 8 archetypes.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ArchetypeEncounterSpec {
    pub encounter_id: String,
    pub seed: u64,
    pub initial_clock: DualCombatClock,
    pub player_party: Vec<DualModeCombatant>,
    pub archetype_slots: Vec<(String, EnemyArchetype, [f32; 3])>,
    pub environment: CombatEnvironment,
}

/// Construct a canonically tuned [`DualModeCombatant`] for any of the 8 Astra §5.2 enemy archetypes.
pub fn build_archetype_combatant(
    actor_id: impl Into<String>,
    team: u8,
    archetype: EnemyArchetype,
    position: [f32; 3],
) -> DualModeCombatant {
    let mut unit = DualModeCombatant::new(actor_id, team, 100.0, position);
    unit.archetype = Some(archetype.as_str().to_string());
    unit.action_points = TACTICAL_AP_PER_TURN;
    unit.max_action_points = TACTICAL_AP_PER_TURN;

    match archetype {
        EnemyArchetype::MeleeBruiser => {
            unit.hp = 150.0;
            unit.max_hp = 150.0;
            unit.poise = 85.0;
            unit.max_poise = 85.0;
            unit.attack_power = 26.0;
            unit.defense = 10.0;
            unit.crit_chance01 = 0.12;
            unit.loot_table = vec!["cinder_iron_plate".to_string(), "bruiser_axe_head".to_string()];
        }
        EnemyArchetype::ShieldWarden => {
            unit.hp = 175.0;
            unit.max_hp = 175.0;
            unit.poise = 110.0;
            unit.max_poise = 110.0;
            unit.attack_power = 18.0;
            unit.defense = 18.0;
            unit.crit_chance01 = 0.08;
            unit.loot_table = vec!["tower_shield_rim".to_string()];
        }
        EnemyArchetype::RangedArcher => {
            unit.hp = 90.0;
            unit.max_hp = 90.0;
            unit.poise = 40.0;
            unit.max_poise = 40.0;
            unit.attack_power = 22.0;
            unit.defense = 6.0;
            unit.crit_chance01 = 0.22;
            unit.loot_table = vec!["ashwood_arrows".to_string()];
        }
        EnemyArchetype::ElementalCaster => {
            unit.hp = 85.0;
            unit.max_hp = 85.0;
            unit.mana = 140.0;
            unit.max_mana = 140.0;
            unit.poise = 35.0;
            unit.max_poise = 35.0;
            unit.attack_power = 25.0;
            unit.defense = 5.0;
            unit.crit_chance01 = 0.18;
            unit.loot_table = vec!["storm_focus_shard".to_string()];
        }
        EnemyArchetype::SkirmisherMobile => {
            unit.hp = 95.0;
            unit.max_hp = 95.0;
            unit.stamina = 130.0;
            unit.max_stamina = 130.0;
            unit.poise = 45.0;
            unit.max_poise = 45.0;
            unit.attack_power = 23.0;
            unit.defense = 7.0;
            unit.crit_chance01 = 0.28;
            unit.loot_table = vec!["flank_dagger".to_string()];
        }
        EnemyArchetype::CrowdController => {
            unit.hp = 100.0;
            unit.max_hp = 100.0;
            unit.mana = 130.0;
            unit.max_mana = 130.0;
            unit.poise = 45.0;
            unit.max_poise = 45.0;
            unit.attack_power = 19.0;
            unit.defense = 7.0;
            unit.crit_chance01 = 0.14;
            unit.loot_table = vec!["frost_binding_sigil".to_string()];
        }
        EnemyArchetype::PackEcologySwarm => {
            unit.hp = 55.0;
            unit.max_hp = 55.0;
            unit.stamina = 110.0;
            unit.max_stamina = 110.0;
            unit.poise = 25.0;
            unit.max_poise = 25.0;
            unit.attack_power = 16.0;
            unit.defense = 4.0;
            unit.crit_chance01 = 0.20;
            unit.loot_table = vec!["ember_wolf_fang".to_string()];
        }
        EnemyArchetype::ApexBoss => {
            unit.hp = 420.0;
            unit.max_hp = 420.0;
            unit.stamina = 180.0;
            unit.max_stamina = 180.0;
            unit.mana = 160.0;
            unit.max_mana = 160.0;
            unit.poise = 160.0;
            unit.max_poise = 160.0;
            unit.attack_power = 32.0;
            unit.defense = 14.0;
            unit.crit_chance01 = 0.20;
            unit.boss_phase = 1;
            unit.loot_table = vec![
                "cinder_sovereign_core".to_string(),
                "crown_fracture_signet".to_string(),
            ];
        }
    }
    unit
}

/// Authoritative weapon/skill catalog shared identically by Real-Time and Tactical Turn-Based combat.
pub fn default_archetype_weapons() -> BTreeMap<String, UnifiedWeaponProfile> {
    let mut map = BTreeMap::new();
    let entries = vec![
        UnifiedWeaponProfile {
            weapon_id: "cinder_blade".to_string(),
            skill_id: "cinder_blade".to_string(),
            name: "Cinder Blade".to_string(),
            range_m: 3.2,
            stamina_cost: 14.0,
            mana_cost: 0.0,
            ap_cost: 1,
            cooldown_ms: 800,
            windup_ms: 200,
            active_ms: 120,
            recovery_ms: 220,
            is_projectile: false,
            projectile_flight_ms: 0,
            base_damage: 24.0,
            poise_damage: 18.0,
            knockback_m: 1.5,
            element: "fire".to_string(),
            hitstop_ms: 65,
            destructible_power: 15.0,
            can_be_blocked_by_cover: true,
            interruptible_during_windup: true,
            swing_archetype: "sword_slash".to_string(),
            vfx_school: "fire".to_string(),
            delivery_shape: "slash_arc".to_string(),
        },
        UnifiedWeaponProfile {
            weapon_id: "iron_shove".to_string(),
            skill_id: "iron_shove".to_string(),
            name: "Iron Shove".to_string(),
            range_m: 3.0,
            stamina_cost: 16.0,
            mana_cost: 0.0,
            ap_cost: 1,
            cooldown_ms: 1_200,
            windup_ms: 180,
            active_ms: 100,
            recovery_ms: 200,
            is_projectile: false,
            projectile_flight_ms: 0,
            base_damage: 14.0,
            poise_damage: 28.0,
            knockback_m: 4.5,
            element: "physical".to_string(),
            hitstop_ms: 80,
            destructible_power: 25.0,
            can_be_blocked_by_cover: true,
            interruptible_during_windup: true,
            swing_archetype: "shield_bash".to_string(),
            vfx_school: "physical".to_string(),
            delivery_shape: "shield_bash".to_string(),
        },
        UnifiedWeaponProfile {
            weapon_id: "bruiser_cleave".to_string(),
            skill_id: "bruiser_cleave".to_string(),
            name: "Bruiser Cleave".to_string(),
            range_m: 3.4,
            stamina_cost: 22.0,
            mana_cost: 0.0,
            ap_cost: 2,
            cooldown_ms: 1_400,
            windup_ms: 350,
            active_ms: 140,
            recovery_ms: 300,
            is_projectile: false,
            projectile_flight_ms: 0,
            base_damage: 32.0,
            poise_damage: 35.0,
            knockback_m: 3.0,
            element: "physical".to_string(),
            hitstop_ms: 90,
            destructible_power: 40.0,
            can_be_blocked_by_cover: true,
            interruptible_during_windup: true,
            swing_archetype: "heavy_cleave".to_string(),
            vfx_school: "physical".to_string(),
            delivery_shape: "heavy_cleave".to_string(),
        },
        UnifiedWeaponProfile {
            weapon_id: "warden_bash".to_string(),
            skill_id: "warden_bash".to_string(),
            name: "Warden Shield Bash".to_string(),
            range_m: 2.8,
            stamina_cost: 16.0,
            mana_cost: 0.0,
            ap_cost: 1,
            cooldown_ms: 1_000,
            windup_ms: 220,
            active_ms: 120,
            recovery_ms: 240,
            is_projectile: false,
            projectile_flight_ms: 0,
            base_damage: 18.0,
            poise_damage: 32.0,
            knockback_m: 2.8,
            element: "physical".to_string(),
            hitstop_ms: 75,
            destructible_power: 20.0,
            can_be_blocked_by_cover: true,
            interruptible_during_windup: true,
            swing_archetype: "shield_bash".to_string(),
            vfx_school: "physical".to_string(),
            delivery_shape: "shield_bash".to_string(),
        },
        UnifiedWeaponProfile {
            weapon_id: "longbow_shot".to_string(),
            skill_id: "longbow_shot".to_string(),
            name: "Longbow Shot".to_string(),
            range_m: 20.0,
            stamina_cost: 12.0,
            mana_cost: 0.0,
            ap_cost: 1,
            cooldown_ms: 900,
            windup_ms: 220,
            active_ms: 60,
            recovery_ms: 180,
            is_projectile: true,
            projectile_flight_ms: 400,
            base_damage: 22.0,
            poise_damage: 12.0,
            knockback_m: 0.8,
            element: "physical".to_string(),
            hitstop_ms: 45,
            destructible_power: 5.0,
            can_be_blocked_by_cover: true,
            interruptible_during_windup: true,
            swing_archetype: "bow_shot".to_string(),
            vfx_school: "physical".to_string(),
            delivery_shape: "bow_trail".to_string(),
        },
        UnifiedWeaponProfile {
            weapon_id: "storm_arc".to_string(),
            skill_id: "storm_arc".to_string(),
            name: "Storm Arc".to_string(),
            range_m: 16.0,
            stamina_cost: 0.0,
            mana_cost: 18.0,
            ap_cost: 2,
            cooldown_ms: 1_500,
            windup_ms: 360,
            active_ms: 80,
            recovery_ms: 220,
            is_projectile: true,
            projectile_flight_ms: 300,
            base_damage: 24.0,
            poise_damage: 16.0,
            knockback_m: 0.5,
            element: "lightning".to_string(),
            hitstop_ms: 60,
            destructible_power: 10.0,
            can_be_blocked_by_cover: true,
            interruptible_during_windup: true,
            swing_archetype: "staff_cast".to_string(),
            vfx_school: "lightning".to_string(),
            delivery_shape: "spell_lightning_chain".to_string(),
        },
        UnifiedWeaponProfile {
            weapon_id: "cinder_bolt".to_string(),
            skill_id: "cinder_bolt".to_string(),
            name: "Cinder Bolt".to_string(),
            range_m: 16.0,
            stamina_cost: 0.0,
            mana_cost: 14.0,
            ap_cost: 1,
            cooldown_ms: 1_100,
            windup_ms: 280,
            active_ms: 80,
            recovery_ms: 200,
            is_projectile: true,
            projectile_flight_ms: 320,
            base_damage: 22.0,
            poise_damage: 12.0,
            knockback_m: 0.6,
            element: "fire".to_string(),
            hitstop_ms: 55,
            destructible_power: 18.0,
            can_be_blocked_by_cover: true,
            interruptible_during_windup: true,
            swing_archetype: "staff_cast".to_string(),
            vfx_school: "fire".to_string(),
            delivery_shape: "spell_orb".to_string(),
        },
        UnifiedWeaponProfile {
            weapon_id: "skirmish_fang".to_string(),
            skill_id: "skirmish_fang".to_string(),
            name: "Skirmish Fang".to_string(),
            range_m: 3.0,
            stamina_cost: 10.0,
            mana_cost: 0.0,
            ap_cost: 1,
            cooldown_ms: 600,
            windup_ms: 140,
            active_ms: 80,
            recovery_ms: 140,
            is_projectile: false,
            projectile_flight_ms: 0,
            base_damage: 19.0,
            poise_damage: 10.0,
            knockback_m: 0.6,
            element: "physical".to_string(),
            hitstop_ms: 40,
            destructible_power: 5.0,
            can_be_blocked_by_cover: true,
            interruptible_during_windup: true,
            swing_archetype: "dual_flurry".to_string(),
            vfx_school: "physical".to_string(),
            delivery_shape: "dual_flurry_x".to_string(),
        },
        UnifiedWeaponProfile {
            weapon_id: "frost_snare".to_string(),
            skill_id: "frost_snare".to_string(),
            name: "Frost Snare".to_string(),
            range_m: 14.0,
            stamina_cost: 0.0,
            mana_cost: 16.0,
            ap_cost: 2,
            cooldown_ms: 1_300,
            windup_ms: 300,
            active_ms: 90,
            recovery_ms: 200,
            is_projectile: true,
            projectile_flight_ms: 280,
            base_damage: 18.0,
            poise_damage: 18.0,
            knockback_m: 0.4,
            element: "ice".to_string(),
            hitstop_ms: 55,
            destructible_power: 8.0,
            can_be_blocked_by_cover: true,
            interruptible_during_windup: true,
            swing_archetype: "staff_cast".to_string(),
            vfx_school: "frost".to_string(),
            delivery_shape: "spell_cone".to_string(),
        },
        UnifiedWeaponProfile {
            weapon_id: "gale_push".to_string(),
            skill_id: "gale_push".to_string(),
            name: "Gale Push".to_string(),
            range_m: 12.0,
            stamina_cost: 0.0,
            mana_cost: 14.0,
            ap_cost: 1,
            cooldown_ms: 1_100,
            windup_ms: 200,
            active_ms: 80,
            recovery_ms: 180,
            is_projectile: false,
            projectile_flight_ms: 0,
            base_damage: 12.0,
            poise_damage: 22.0,
            knockback_m: 5.0,
            element: "wind".to_string(),
            hitstop_ms: 50,
            destructible_power: 20.0,
            can_be_blocked_by_cover: false,
            interruptible_during_windup: true,
            swing_archetype: "staff_cast".to_string(),
            vfx_school: "arcane".to_string(),
            delivery_shape: "spell_cone".to_string(),
        },
        UnifiedWeaponProfile {
            weapon_id: "pack_bite".to_string(),
            skill_id: "pack_bite".to_string(),
            name: "Pack Rend".to_string(),
            range_m: 2.6,
            stamina_cost: 8.0,
            mana_cost: 0.0,
            ap_cost: 1,
            cooldown_ms: 550,
            windup_ms: 130,
            active_ms: 80,
            recovery_ms: 140,
            is_projectile: false,
            projectile_flight_ms: 0,
            base_damage: 15.0,
            poise_damage: 10.0,
            knockback_m: 0.5,
            element: "physical".to_string(),
            hitstop_ms: 35,
            destructible_power: 4.0,
            can_be_blocked_by_cover: true,
            interruptible_during_windup: true,
            swing_archetype: "dagger_stab".to_string(),
            vfx_school: "physical".to_string(),
            delivery_shape: "slash_arc".to_string(),
        },
        UnifiedWeaponProfile {
            weapon_id: "boss_halberd_sweep".to_string(),
            skill_id: "boss_halberd_sweep".to_string(),
            name: "Sovereign Halberd Sweep".to_string(),
            range_m: 4.5,
            stamina_cost: 22.0,
            mana_cost: 0.0,
            ap_cost: 2,
            cooldown_ms: 1_400,
            windup_ms: 380,
            active_ms: 160,
            recovery_ms: 320,
            is_projectile: false,
            projectile_flight_ms: 0,
            base_damage: 36.0,
            poise_damage: 42.0,
            knockback_m: 3.5,
            element: "physical".to_string(),
            hitstop_ms: 110,
            destructible_power: 55.0,
            can_be_blocked_by_cover: false,
            interruptible_during_windup: false,
            swing_archetype: "heavy_cleave".to_string(),
            vfx_school: "physical".to_string(),
            delivery_shape: "heavy_cleave".to_string(),
        },
        UnifiedWeaponProfile {
            weapon_id: "boss_cataclysm_slam".to_string(),
            skill_id: "boss_cataclysm_slam".to_string(),
            name: "Cataclysm Slam".to_string(),
            range_m: 5.0,
            stamina_cost: 28.0,
            mana_cost: 15.0,
            ap_cost: 3,
            cooldown_ms: 2_200,
            windup_ms: 480,
            active_ms: 180,
            recovery_ms: 360,
            is_projectile: false,
            projectile_flight_ms: 0,
            base_damage: 46.0,
            poise_damage: 60.0,
            knockback_m: 5.5,
            element: "fire".to_string(),
            hitstop_ms: 130,
            destructible_power: 120.0,
            can_be_blocked_by_cover: false,
            interruptible_during_windup: false,
            swing_archetype: "overhead_slam".to_string(),
            vfx_school: "fire".to_string(),
            delivery_shape: "overhead_slam".to_string(),
        },
        UnifiedWeaponProfile {
            weapon_id: "boss_cinder_nova".to_string(),
            skill_id: "boss_cinder_nova".to_string(),
            name: "Cinder Crown Nova".to_string(),
            range_m: 9.0,
            stamina_cost: 15.0,
            mana_cost: 30.0,
            ap_cost: 3,
            cooldown_ms: 2_600,
            windup_ms: 520,
            active_ms: 150,
            recovery_ms: 350,
            is_projectile: false,
            projectile_flight_ms: 0,
            base_damage: 52.0,
            poise_damage: 55.0,
            knockback_m: 4.5,
            element: "fire".to_string(),
            hitstop_ms: 140,
            destructible_power: 150.0,
            can_be_blocked_by_cover: false,
            interruptible_during_windup: true,
            swing_archetype: "staff_cast".to_string(),
            vfx_school: "fire".to_string(),
            delivery_shape: "spell_nova".to_string(),
        },
    ];
    for w in entries {
        map.insert(w.weapon_id.clone(), w);
    }
    map
}

/// Compose an authoritative [`CombatState`] from an [`ArchetypeEncounterSpec`].
pub fn compose_dual_mode_encounter(spec: ArchetypeEncounterSpec) -> CombatState {
    let mut participants = spec.player_party;
    for (id, archetype, pos) in spec.archetype_slots {
        participants.push(build_archetype_combatant(id, 1, archetype, pos));
    }
    CombatState::new(
        spec.encounter_id,
        spec.initial_clock,
        spec.seed,
        participants,
        default_archetype_weapons(),
        spec.environment,
    )
}

/// Compose a full showcase encounter containing a player hero, all 8 Astra §5.2 enemy archetypes,
/// elevated cliff ledges, destructible cover, and connected water/oil elemental surface chains.
pub fn compose_full_8_archetype_showcase(
    seed: u64,
    initial_clock: DualCombatClock,
) -> CombatState {
    let mut hero = DualModeCombatant::new("hero", 0, 260.0, [0.0, 2.0, 0.0]);
    hero.attack_power = 28.0;
    hero.defense = 12.0;
    hero.crit_chance01 = 0.20;

    let mut env = CombatEnvironment::new();
    env.add_ledge(TerrainLedge {
        id: "watch_ledge".to_string(),
        min_xz: [-4.0, -4.0],
        max_xz: [6.0, 4.0],
        top_y: 2.0,
        drop_y: -3.0,
    });
    env.add_cover(CoverObstacle {
        id: "wooden_barricade".to_string(),
        center: [6.5, 0.0, 0.0],
        radius_m: 1.2,
        cover: CoverKind::Half,
        hp: 40.0,
        max_hp: 40.0,
        destructible: true,
    });
    env.add_cover(CoverObstacle {
        id: "stone_pillar".to_string(),
        center: [4.0, 0.0, 5.0],
        radius_m: 1.1,
        cover: CoverKind::Full,
        hp: 200.0,
        max_hp: 200.0,
        destructible: false,
    });
    env.add_surface(SurfacePatch {
        id: "puddle_a".to_string(),
        center: [8.0, 0.0, -2.0],
        radius_m: 2.5,
        element: "water".to_string(),
        neighbors: vec!["puddle_b".to_string()],
    });
    env.add_surface(SurfacePatch {
        id: "puddle_b".to_string(),
        center: [10.5, 0.0, -2.0],
        radius_m: 2.5,
        element: "water".to_string(),
        neighbors: vec!["puddle_a".to_string()],
    });
    env.add_surface(SurfacePatch {
        id: "oil_slick_a".to_string(),
        center: [2.5, 2.0, 1.5],
        radius_m: 2.0,
        element: "oil".to_string(),
        neighbors: vec!["oil_slick_b".to_string()],
    });
    env.add_surface(SurfacePatch {
        id: "oil_slick_b".to_string(),
        center: [4.5, 2.0, 1.5],
        radius_m: 2.0,
        element: "oil".to_string(),
        neighbors: vec!["oil_slick_a".to_string()],
    });

    compose_dual_mode_encounter(ArchetypeEncounterSpec {
        encounter_id: format!("m3_showcase_{seed}"),
        seed,
        initial_clock,
        player_party: vec![hero],
        archetype_slots: vec![
            ("bruiser_1".to_string(), EnemyArchetype::MeleeBruiser, [2.5, 2.0, 0.0]),
            ("warden_1".to_string(), EnemyArchetype::ShieldWarden, [2.8, 2.0, 1.5]),
            ("archer_1".to_string(), EnemyArchetype::RangedArcher, [10.0, 2.0, 0.0]),
            ("caster_1".to_string(), EnemyArchetype::ElementalCaster, [9.0, 0.0, -2.0]),
            ("skirmisher_1".to_string(), EnemyArchetype::SkirmisherMobile, [3.0, 2.0, -2.0]),
            ("controller_1".to_string(), EnemyArchetype::CrowdController, [8.0, 0.0, 2.5]),
            ("swarm_1".to_string(), EnemyArchetype::PackEcologySwarm, [2.2, 2.0, -1.2]),
            ("apex_boss_1".to_string(), EnemyArchetype::ApexBoss, [11.0, 0.0, 0.0]),
        ],
        environment: env,
    })
}
