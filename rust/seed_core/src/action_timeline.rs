//! Deterministic combat action timeline (`Windup -> Active -> Recovery -> Done`),
//! projectile flight windows, cast interruption, and single-judgment active-frame
//! settlement for M3 Wave 309 (Seat 309A).
//!
//! Aligns with `src/combat/hybrid/ActionTimeline.js` and `CombatActionPipeline.js`.
//! Zero `.unwrap()`, zero `.expect()`, zero `unsafe`, and zero wall-clock dependencies.

use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
use thiserror::Error;

/// Monotonic deterministic identifier for a queued combat action.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub struct ActionId(pub u64);

/// Phase of a combat action timeline (`Windup -> Active -> Recovery -> Done`, or `Cancelled`).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "SCREAMING_SNAKE_CASE")]
pub enum ActionPhase {
    Windup,
    Active,
    Recovery,
    Done,
    Cancelled,
}

/// Targeting and aim descriptor supplied to `queue_action(actor, skill, aim)`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ActionAim {
    #[serde(default)]
    pub target_ids: Vec<String>,
    #[serde(default)]
    pub target_point: Option<[f32; 3]>,
    #[serde(default)]
    pub part_id: Option<String>,
}

impl ActionAim {
    /// Construct a single-target aim descriptor.
    pub fn single_target(target_id: impl Into<String>) -> Self {
        Self {
            target_ids: vec![target_id.into()],
            target_point: None,
            part_id: None,
        }
    }

    /// Construct a targeted body-part aim descriptor.
    pub fn target_part(target_id: impl Into<String>, part_id: impl Into<String>) -> Self {
        Self {
            target_ids: vec![target_id.into()],
            target_point: None,
            part_id: Some(part_id.into()),
        }
    }

    /// Construct a point-aimed descriptor (for example, bow projectile or AoE).
    pub fn point(target_ids: Vec<String>, target_point: [f32; 3]) -> Self {
        Self {
            target_ids,
            target_point: Some(target_point),
            part_id: None,
        }
    }
}

/// Timing specification for a queued combat action (milliseconds in simulation time).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct ActionTiming {
    pub windup_ms: u64,
    pub active_ms: u64,
    pub recovery_ms: u64,
    #[serde(default)]
    pub cancel_after_ms: u64,
    /// When `true`, impact occurs after `projectile_flight_ms` past `active_at_ms`.
    #[serde(default)]
    pub is_projectile: bool,
    #[serde(default)]
    pub projectile_flight_ms: u64,
    #[serde(default = "default_true")]
    pub interruptible_during_windup: bool,
}

fn default_true() -> bool {
    true
}

impl ActionTiming {
    /// Construct a melee or instant-active timing specification.
    pub const fn melee(windup_ms: u64, active_ms: u64, recovery_ms: u64) -> Self {
        Self {
            windup_ms,
            active_ms,
            recovery_ms,
            cancel_after_ms: windup_ms.saturating_add(active_ms),
            is_projectile: false,
            projectile_flight_ms: 0,
            interruptible_during_windup: true,
        }
    }

    /// Construct a projectile (e.g., bow arrow) timing specification whose impact resolves
    /// at `start_ms + windup_ms + projectile_flight_ms` after release.
    pub const fn projectile(
        windup_ms: u64,
        active_ms: u64,
        recovery_ms: u64,
        projectile_flight_ms: u64,
    ) -> Self {
        Self {
            windup_ms,
            active_ms,
            recovery_ms,
            cancel_after_ms: windup_ms.saturating_add(active_ms),
            is_projectile: true,
            projectile_flight_ms,
            interruptible_during_windup: true,
        }
    }
}

/// Errors returned by action timeline creation, queuing, cancellation, and interruption.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, Error)]
pub enum TimelineError {
    #[error("actor_id and skill_id must not be empty")]
    EmptyIdentifier,
    #[error("timeline timestamp overflow for action {0}")]
    TimingOverflow(u64),
    #[error("actor '{actor_id}' is busy with action {blocking_action_id} until {busy_until_ms} ms")]
    ActorBusy {
        actor_id: String,
        blocking_action_id: u64,
        busy_until_ms: u64,
    },
    #[error("unknown action id {0}")]
    UnknownAction(u64),
    #[error("action {0} has already settled its impact and cannot be interrupted")]
    AlreadySettled(u64),
    #[error("action {action_id} cannot be interrupted in phase {phase:?}")]
    NotInterruptible { action_id: u64, phase: ActionPhase },
    #[error("action {action_id} is cancel-locked until {cancel_after_ms} ms elapsed (now {elapsed_ms} ms)")]
    CancelLocked {
        action_id: u64,
        cancel_after_ms: u64,
        elapsed_ms: u64,
    },
}

/// Stateful timeline record for a single queued action.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ActionTimeline {
    pub action_id: ActionId,
    pub command_id: String,
    pub actor_id: String,
    pub skill_id: String,
    pub aim: ActionAim,
    pub start_ms: u64,
    pub active_at_ms: u64,
    pub recover_at_ms: u64,
    pub end_ms: u64,
    pub cancel_after_ms: u64,
    pub is_projectile: bool,
    pub projectile_flight_ms: u64,
    /// Exact simulation timestamp at which impact is judged (equals `active_at_ms` for melee,
    /// or `active_at_ms + projectile_flight_ms` for bow/spell projectiles).
    pub impact_at_ms: u64,
    pub interruptible_during_windup: bool,
    pub phase: ActionPhase,
    pub elapsed_ms: u64,
    pub settled: bool,
    #[serde(default)]
    pub cancelled_reason: Option<String>,
}

/// Create a new [`ActionTimeline`] aligned with `ActionTimeline.js::startTimeline`.
pub fn start_timeline(
    action_id: ActionId,
    command_id: impl Into<String>,
    actor_id: impl Into<String>,
    skill_id: impl Into<String>,
    aim: ActionAim,
    timing: ActionTiming,
    start_ms: u64,
) -> Result<ActionTimeline, TimelineError> {
    let actor_id = actor_id.into();
    let skill_id = skill_id.into();
    if actor_id.trim().is_empty() || skill_id.trim().is_empty() {
        return Err(TimelineError::EmptyIdentifier);
    }
    let active_at_ms = start_ms
        .checked_add(timing.windup_ms)
        .ok_or(TimelineError::TimingOverflow(action_id.0))?;
    let recover_at_ms = active_at_ms
        .checked_add(timing.active_ms)
        .ok_or(TimelineError::TimingOverflow(action_id.0))?;
    let end_ms = recover_at_ms
        .checked_add(timing.recovery_ms)
        .ok_or(TimelineError::TimingOverflow(action_id.0))?;
    let flight = if timing.is_projectile {
        timing.projectile_flight_ms
    } else {
        0
    };
    let impact_at_ms = active_at_ms
        .checked_add(flight)
        .ok_or(TimelineError::TimingOverflow(action_id.0))?;

    let raw = ActionTimeline {
        action_id,
        command_id: command_id.into(),
        actor_id,
        skill_id,
        aim,
        start_ms,
        active_at_ms,
        recover_at_ms,
        end_ms,
        cancel_after_ms: timing.cancel_after_ms,
        is_projectile: timing.is_projectile,
        projectile_flight_ms: flight,
        impact_at_ms,
        interruptible_during_windup: timing.interruptible_during_windup,
        phase: ActionPhase::Windup,
        elapsed_ms: 0,
        settled: false,
        cancelled_reason: None,
    };
    Ok(sample_timeline(&raw, start_ms))
}

/// Sample the phase and elapsed milliseconds of `timeline` at `sim_ms`, matching
/// `ActionTimeline.js::sampleTimeline`.
pub fn sample_timeline(timeline: &ActionTimeline, sim_ms: u64) -> ActionTimeline {
    if timeline.phase == ActionPhase::Cancelled {
        return timeline.clone();
    }
    let phase = if sim_ms < timeline.active_at_ms {
        ActionPhase::Windup
    } else if sim_ms < timeline.recover_at_ms {
        ActionPhase::Active
    } else if sim_ms < timeline.end_ms {
        ActionPhase::Recovery
    } else {
        ActionPhase::Done
    };
    let clamped = sim_ms.min(timeline.end_ms);
    let elapsed_ms = clamped.saturating_sub(timeline.start_ms);
    let mut next = timeline.clone();
    next.phase = phase;
    next.elapsed_ms = elapsed_ms;
    next
}

/// Return all phase boundaries crossed in `(from_ms, to_ms]`, matching
/// `ActionTimeline.js::crossedPhases`. Simultaneous boundaries still carry `Active`.
pub fn crossed_phases(timeline: &ActionTimeline, from_ms: u64, to_ms: u64) -> Vec<ActionPhase> {
    if timeline.phase == ActionPhase::Cancelled || to_ms <= from_ms {
        return Vec::new();
    }
    let boundaries = [
        (ActionPhase::Windup, timeline.start_ms),
        (ActionPhase::Active, timeline.active_at_ms),
        (ActionPhase::Recovery, timeline.recover_at_ms),
        (ActionPhase::Done, timeline.end_ms),
    ];
    let mut out = Vec::new();
    for (phase, at) in boundaries {
        let include_windup = phase != ActionPhase::Windup || timeline.start_ms < timeline.active_at_ms;
        if include_windup && from_ms < at && at <= to_ms {
            out.push(phase);
        }
    }
    out
}

/// Deterministic queue of combat action timelines guaranteeing:
/// - Strict `Windup -> Active -> Recovery -> Done` progression.
/// - Single-judgment impact settlement (switching modes on the active frame never double-judges).
/// - In-flight projectile resolution at `impact_at_ms = active_at_ms + projectile_flight_ms`.
/// - Cast interruption during `Windup` cancels cleanly with zero impact.
#[derive(Debug, Clone, PartialEq, Default, Serialize, Deserialize)]
pub struct ActionQueue {
    next_id: u64,
    actions: BTreeMap<ActionId, ActionTimeline>,
    settled_actions: BTreeSet<ActionId>,
}

impl ActionQueue {
    /// Create an empty action queue with action IDs starting at 1.
    pub fn new() -> Self {
        Self {
            next_id: 1,
            actions: BTreeMap::new(),
            settled_actions: BTreeSet::new(),
        }
    }

    /// Queue a new combat action (`queue_action(actor, skill, aim) -> ActionId`).
    pub fn queue_action(
        &mut self,
        actor_id: impl Into<String>,
        skill_id: impl Into<String>,
        aim: ActionAim,
        timing: ActionTiming,
        start_ms: u64,
    ) -> Result<ActionId, TimelineError> {
        let actor_id = actor_id.into();
        let skill_id = skill_id.into();
        if actor_id.trim().is_empty() || skill_id.trim().is_empty() {
            return Err(TimelineError::EmptyIdentifier);
        }

        // Reject overlapping active/windup actions by the same actor.
        for existing in self.actions.values() {
            if existing.actor_id != actor_id || existing.phase == ActionPhase::Cancelled {
                continue;
            }
            let sampled = sample_timeline(existing, start_ms);
            if sampled.phase != ActionPhase::Done && start_ms < existing.end_ms {
                return Err(TimelineError::ActorBusy {
                    actor_id,
                    blocking_action_id: existing.action_id.0,
                    busy_until_ms: existing.end_ms,
                });
            }
        }

        let id = ActionId(self.next_id);
        self.next_id = self.next_id.saturating_add(1);
        let cmd_id = format!("act:{}:{}:{}", actor_id, skill_id, id.0);
        let timeline = start_timeline(id, cmd_id, actor_id, skill_id, aim, timing, start_ms)?;
        self.actions.insert(id, timeline);
        Ok(id)
    }

    /// Look up a queued action timeline by `ActionId`.
    pub fn get(&self, action_id: ActionId) -> Option<&ActionTimeline> {
        self.actions.get(&action_id)
    }

    /// Returns `true` if `action_id` has already settled its impact.
    pub fn is_settled(&self, action_id: ActionId) -> bool {
        self.settled_actions.contains(&action_id)
    }

    /// Interrupt a casting/winding-up action at `sim_ms`.
    /// Succeeds only if the action has not yet settled and is still in `Windup`
    /// (with `interruptible_during_windup == true`).
    pub fn interrupt_action(
        &mut self,
        action_id: ActionId,
        sim_ms: u64,
        reason: impl Into<String>,
    ) -> Result<ActionTimeline, TimelineError> {
        if self.settled_actions.contains(&action_id) {
            return Err(TimelineError::AlreadySettled(action_id.0));
        }
        let Some(entry) = self.actions.get_mut(&action_id) else {
            return Err(TimelineError::UnknownAction(action_id.0));
        };
        if entry.phase == ActionPhase::Cancelled {
            return Ok(entry.clone());
        }
        let sampled = sample_timeline(entry, sim_ms);
        if sampled.phase != ActionPhase::Windup || !entry.interruptible_during_windup {
            return Err(TimelineError::NotInterruptible {
                action_id: action_id.0,
                phase: sampled.phase,
            });
        }
        *entry = sampled;
        entry.phase = ActionPhase::Cancelled;
        entry.cancelled_reason = Some(reason.into());
        Ok(entry.clone())
    }

    /// Cancel an action voluntarily once `elapsed_ms >= cancel_after_ms`, matching
    /// `CombatActionPipeline.js::cancel`.
    pub fn cancel_action(
        &mut self,
        action_id: ActionId,
        sim_ms: u64,
        reason: impl Into<String>,
    ) -> Result<ActionTimeline, TimelineError> {
        let Some(entry) = self.actions.get_mut(&action_id) else {
            return Err(TimelineError::UnknownAction(action_id.0));
        };
        if entry.phase == ActionPhase::Cancelled {
            return Ok(entry.clone());
        }
        let sampled = sample_timeline(entry, sim_ms);
        if sim_ms >= sampled.start_ms && sampled.elapsed_ms < sampled.cancel_after_ms {
            return Err(TimelineError::CancelLocked {
                action_id: action_id.0,
                cancel_after_ms: sampled.cancel_after_ms,
                elapsed_ms: sampled.elapsed_ms,
            });
        }
        *entry = sampled;
        entry.phase = ActionPhase::Cancelled;
        entry.cancelled_reason = Some(reason.into());
        Ok(entry.clone())
    }

    /// Advance all timelines to `to_ms` and return all newly due action impacts in
    /// deterministic order (`impact_at_ms`, then `action_id`).
    ///
    /// Marks every returned `ActionId` as settled immediately so re-sampling or
    /// mode-switching on the exact active frame NEVER double-judges the same action.
    pub fn advance_and_collect_due_impacts(&mut self, to_ms: u64) -> Vec<ActionTimeline> {
        let mut due: Vec<(u64, ActionId)> = Vec::new();
        for (&id, entry) in &mut self.actions {
            if entry.phase == ActionPhase::Cancelled {
                continue;
            }
            let sampled = sample_timeline(entry, to_ms);
            *entry = sampled;
            if !entry.settled && !self.settled_actions.contains(&id) && to_ms >= entry.impact_at_ms {
                due.push((entry.impact_at_ms, id));
            }
        }
        due.sort_by(|a, b| a.0.cmp(&b.0).then_with(|| a.1.cmp(&b.1)));

        let mut settled_now = Vec::with_capacity(due.len());
        for (_, id) in due {
            if let Some(entry) = self.actions.get_mut(&id) {
                entry.settled = true;
                self.settled_actions.insert(id);
                settled_now.push(entry.clone());
            }
        }
        settled_now
    }

    /// Returns all currently in-flight projectile actions (released past `active_at_ms`,
    /// not cancelled, and not yet settled at `impact_at_ms`).
    pub fn in_flight_projectiles(&self, sim_ms: u64) -> Vec<ActionId> {
        self.actions
            .values()
            .filter(|a| {
                a.is_projectile
                    && a.phase != ActionPhase::Cancelled
                    && !a.settled
                    && sim_ms >= a.active_at_ms
                    && sim_ms < a.impact_at_ms
            })
            .map(|a| a.action_id)
            .collect()
    }

    /// Returns all currently winding-up actions at `sim_ms` (not cancelled, not settled).
    pub fn pending_windup_actions(&self, sim_ms: u64) -> Vec<ActionId> {
        self.actions
            .values()
            .filter(|a| {
                a.phase != ActionPhase::Cancelled && !a.settled && sim_ms < a.active_at_ms
            })
            .map(|a| a.action_id)
            .collect()
    }

    /// Returns all in-flight projectile timelines at `sim_ms`.
    pub fn in_flight_projectile_timelines(&self, sim_ms: u64) -> Vec<&ActionTimeline> {
        self.actions
            .values()
            .filter(|a| {
                a.is_projectile
                    && a.phase != ActionPhase::Cancelled
                    && !a.settled
                    && sim_ms >= a.active_at_ms
                    && sim_ms < a.impact_at_ms
            })
            .collect()
    }

    /// Returns all non-cancelled timelines that have not yet finished (`phase != Done`)
    /// or still have an unsettled projectile impact.
    pub fn active_timelines(&self, sim_ms: u64) -> Vec<&ActionTimeline> {
        self.actions
            .values()
            .filter(|a| {
                a.phase != ActionPhase::Cancelled
                    && (sim_ms < a.end_ms || (!a.settled && sim_ms < a.impact_at_ms))
            })
            .collect()
    }

    /// Inspect all stored timelines in deterministic `ActionId` order.
    pub fn all_actions(&self) -> &BTreeMap<ActionId, ActionTimeline> {
        &self.actions
    }

    /// Total count of settled action impacts (strictly monotonic; never reset on clock switch).
    pub fn settled_count(&self) -> usize {
        self.settled_actions.len()
    }

    /// Next upcoming impact or recovery completion timestamp strictly greater than `sim_ms`.
    pub fn next_event_ms(&self, sim_ms: u64) -> Option<u64> {
        let mut best: Option<u64> = None;
        for a in self.actions.values() {
            if a.phase == ActionPhase::Cancelled {
                continue;
            }
            for ts in [a.active_at_ms, a.impact_at_ms, a.recover_at_ms, a.end_ms] {
                if ts > sim_ms {
                    best = Some(match best {
                        Some(cur) => cur.min(ts),
                        None => ts,
                    });
                }
            }
        }
        best
    }
}
