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
use crate::combat_rules::{CombatRuleError, ResourcePool};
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
