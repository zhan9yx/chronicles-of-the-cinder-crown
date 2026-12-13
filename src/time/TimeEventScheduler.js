/**
 * @file src/time/TimeEventScheduler.js
 * Deterministic boundary-crossing event dispatcher and scheduled interrupt registry
 * for WorldClock.
 *
 * Contract invariants (src/contracts/Time.d.ts):
 * - Emits onMinuteTick, onHourChange, onDayPhaseChange, onDayRollover, and onTimeAdvanced
 *   strictly derived from [fromSec, toSec].
 * - Propagates subscriber errors synchronously so WorldClock.advanceBy() can roll back
 *   its transactional state without half-committed split-brain drift.
 */

import {
  SECONDS_PER_DAY,
  DEFAULT_CALENDAR_ID,
  deriveCalendarDate,
  countCrossedMinutes,
  countCrossedHours,
  countCrossedDays,
  enumerateCrossedPhaseBoundaries,
} from './CalendarRules.js';

export const VALID_TIME_ADVANCE_REASONS = Object.freeze([
  'exploration',
  'rest',
  'travel',
  'combat',
]);

const VALID_ADVANCE_REASON_SET = new Set(VALID_TIME_ADVANCE_REASONS);

export function assertValidTimeAdvanceReason(reason) {
  if (!VALID_ADVANCE_REASON_SET.has(reason)) {
    throw new RangeError(
      `Invalid TimeAdvanceReason "${String(reason)}". Expected one of: ${VALID_TIME_ADVANCE_REASONS.join(', ')}`
    );
  }
}

export class TimeEventScheduler {
  constructor() {
    this._subscribers = new Map();
    this._nextSubId = 1;
    this._scheduledEvents = new Map();
    this._nextScheduledId = 1;
  }

  get subscriberCount() {
    return this._subscribers.size;
  }

  get scheduledEventCount() {
    return this._scheduledEvents.size;
  }

  /**
   * Registers a WorldTimeEvents listener set and returns an idempotent unsubscribe closure.
   */
  subscribe(handlers) {
    if (!handlers || typeof handlers !== 'object') {
      throw new TypeError('WorldTimeEvents subscriber must be an object');
    }
    const subId = this._nextSubId;
    this._nextSubId += 1;

    const record = {
      onMinuteTick: typeof handlers.onMinuteTick === 'function' ? handlers.onMinuteTick : null,
      onHourChange: typeof handlers.onHourChange === 'function' ? handlers.onHourChange : null,
      onDayPhaseChange:
        typeof handlers.onDayPhaseChange === 'function' ? handlers.onDayPhaseChange : null,
      onDayRollover: typeof handlers.onDayRollover === 'function' ? handlers.onDayRollover : null,
      onTimeAdvanced:
        typeof handlers.onTimeAdvanced === 'function' ? handlers.onTimeAdvanced : null,
    };

    this._subscribers.set(subId, record);

    let active = true;
    return () => {
      if (!active) return;
      active = false;
      this._subscribers.delete(subId);
    };
  }

  /**
   * Schedules a deterministic world-time trigger (e.g. story beat, ambush, contract due)
   * at an exact authoritative totalGameSeconds timestamp.
   */
  scheduleAt(triggerAtSec, spec = {}) {
    const atSec = Math.floor(Number(triggerAtSec));
    if (!Number.isFinite(atSec) || atSec < 0) {
      throw new RangeError(
        `scheduleAt requires a finite non-negative triggerAtSec, received ${String(triggerAtSec)}`
      );
    }

    const seq = this._nextScheduledId;
    this._nextScheduledId += 1;
    const id =
      typeof spec.id === 'string' && spec.id.trim().length > 0
        ? spec.id.trim()
        : `sched_evt_${seq}`;

    const entry = {
      id,
      seq,
      triggerAtSec: atSec,
      kind: typeof spec.kind === 'string' && spec.kind.trim() ? spec.kind.trim() : 'scheduled',
      priority: Number.isFinite(Number(spec.priority)) ? Number(spec.priority) : 0,
      interruptsRest: spec.interruptsRest !== false,
      interruptsTravel: spec.interruptsTravel !== false,
      appliesToReasons: Array.isArray(spec.appliesToReasons)
        ? [...spec.appliesToReasons]
        : null,
      consumeOnTrigger: spec.consumeOnTrigger !== false,
      consumed: false,
      cancelled: false,
      condition: typeof spec.condition === 'function' ? spec.condition : null,
      onTrigger: typeof spec.onTrigger === 'function' ? spec.onTrigger : null,
      payload: spec.payload ?? null,
    };

    this._scheduledEvents.set(id, entry);

    return Object.freeze({
      id,
      triggerAtSec: atSec,
      kind: entry.kind,
      cancel: () => this.cancelScheduled(id),
    });
  }

  cancelScheduled(id) {
    const entry = this._scheduledEvents.get(id);
    if (!entry || entry.cancelled) return false;
    entry.cancelled = true;
    this._scheduledEvents.delete(id);
    return true;
  }

  /**
   * Finds the earliest active scheduled interrupt strictly within (fromSec, toSec]
   * that applies to `reason`. Does not mutate consumption state.
   */
  findEarliestInterrupt(fromSec, toSec, reason = 'rest', context = {}) {
    const candidates = [];
    for (const entry of this._scheduledEvents.values()) {
      if (entry.cancelled || entry.consumed) continue;
      if (entry.triggerAtSec <= fromSec || entry.triggerAtSec > toSec) continue;
      if (entry.appliesToReasons) {
        if (!entry.appliesToReasons.includes(reason)) continue;
      } else {
        if (reason === 'rest' && !entry.interruptsRest) continue;
        if (reason === 'travel' && !entry.interruptsTravel) continue;
      }
      if (entry.condition && !entry.condition({ fromSec, toSec, reason, ...context, entry })) {
        continue;
      }
      candidates.push(entry);
    }

    if (candidates.length === 0) return null;

    candidates.sort((a, b) => {
      if (a.triggerAtSec !== b.triggerAtSec) return a.triggerAtSec - b.triggerAtSec;
      if (a.priority !== b.priority) return b.priority - a.priority;
      return a.seq - b.seq;
    });

    return candidates[0];
  }

  /**
   * Snapshots scheduled-event consumption flags so transactional rollback restores them.
   */
  captureScheduleSnapshot() {
    const snap = [];
    for (const [id, entry] of this._scheduledEvents.entries()) {
      snap.push([id, entry, entry.consumed, entry.cancelled]);
    }
    return snap;
  }

  restoreScheduleSnapshot(snapshot) {
    this._scheduledEvents.clear();
    for (let i = 0; i < snapshot.length; i += 1) {
      const [id, entry, consumed, cancelled] = snapshot[i];
      entry.consumed = consumed;
      entry.cancelled = cancelled;
      if (!cancelled) {
        this._scheduledEvents.set(id, entry);
      }
    }
  }

  /**
   * Marks a scheduled entry consumed (if consumeOnTrigger !== false) and returns a summary.
   */
  consumeScheduledEntry(id) {
    const entry = this._scheduledEvents.get(id);
    if (!entry) return null;
    if (entry.consumeOnTrigger) {
      entry.consumed = true;
      this._scheduledEvents.delete(id);
    }
    return Object.freeze({
      id: entry.id,
      triggerAtSec: entry.triggerAtSec,
      kind: entry.kind,
      priority: entry.priority,
      payload: entry.payload,
    });
  }

  /**
   * Dispatches all boundary crossing events and onTimeAdvanced for an atomic TimeInterval.
   * Any exception thrown by a subscriber propagates immediately to trigger caller rollback.
   */
  dispatchInterval(interval, epochDay = 0, calendarId = DEFAULT_CALENDAR_ID) {
    const { fromSec, toSec, elapsedSec } = interval;
    if (elapsedSec <= 0) return;

    const listenerSnapshot = [...this._subscribers.values()];
    if (listenerSnapshot.length === 0 && this._scheduledEvents.size === 0) {
      return;
    }

    const endDate = deriveCalendarDate(toSec, epochDay, calendarId);
    const crossedMinutes = countCrossedMinutes(fromSec, toSec);
    const crossedHours = countCrossedHours(fromSec, toSec);
    const crossedPhases = enumerateCrossedPhaseBoundaries(fromSec, toSec, epochDay, calendarId);
    const crossedDays = countCrossedDays(fromSec, toSec);

    if (crossedMinutes > 0) {
      const minuteEvent = Object.freeze({
        interval,
        date: endDate,
        crossedMinutes,
      });
      for (let i = 0; i < listenerSnapshot.length; i += 1) {
        const sub = listenerSnapshot[i];
        if (sub.onMinuteTick) sub.onMinuteTick(minuteEvent);
      }
    }

    if (crossedHours > 0) {
      const hourEvent = Object.freeze({
        interval,
        date: endDate,
        crossedHours,
      });
      for (let i = 0; i < listenerSnapshot.length; i += 1) {
        const sub = listenerSnapshot[i];
        if (sub.onHourChange) sub.onHourChange(hourEvent);
      }
    }

    if (crossedPhases.length > 0) {
      for (let p = 0; p < crossedPhases.length; p += 1) {
        const transition = crossedPhases[p];
        const phaseEvent = Object.freeze({
          interval,
          previousPhase: transition.previousPhase,
          nextPhase: transition.nextPhase,
          date: transition.date,
        });
        for (let i = 0; i < listenerSnapshot.length; i += 1) {
          const sub = listenerSnapshot[i];
          if (sub.onDayPhaseChange) sub.onDayPhaseChange(phaseEvent);
        }
      }
    }

    if (crossedDays > 0) {
      const previousDay = epochDay + Math.floor(fromSec / SECONDS_PER_DAY);
      const nextDay = epochDay + Math.floor(toSec / SECONDS_PER_DAY);
      const dayEvent = Object.freeze({
        interval,
        previousDay,
        nextDay,
        crossedDays,
        date: endDate,
      });
      for (let i = 0; i < listenerSnapshot.length; i += 1) {
        const sub = listenerSnapshot[i];
        if (sub.onDayRollover) sub.onDayRollover(dayEvent);
      }
    }

    // Trigger any non-interrupting scheduled callbacks whose timestamp fell in (fromSec, toSec]
    if (this._scheduledEvents.size > 0) {
      const dueEntries = [];
      for (const entry of this._scheduledEvents.values()) {
        if (!entry.cancelled && !entry.consumed && entry.triggerAtSec > fromSec && entry.triggerAtSec <= toSec) {
          dueEntries.push(entry);
        }
      }
      dueEntries.sort((a, b) => a.triggerAtSec - b.triggerAtSec || b.priority - a.priority || a.seq - b.seq);
      for (let i = 0; i < dueEntries.length; i += 1) {
        const due = dueEntries[i];
        if (due.onTrigger) {
          due.onTrigger({
            id: due.id,
            kind: due.kind,
            triggerAtSec: due.triggerAtSec,
            payload: due.payload,
            interval,
            date: deriveCalendarDate(due.triggerAtSec, epochDay, calendarId),
          });
        }
        if (due.consumeOnTrigger) {
          due.consumed = true;
          this._scheduledEvents.delete(due.id);
        }
      }
    }

    for (let i = 0; i < listenerSnapshot.length; i += 1) {
      const sub = listenerSnapshot[i];
      if (sub.onTimeAdvanced) sub.onTimeAdvanced(interval);
    }
  }

  clear() {
    this._subscribers.clear();
    this._scheduledEvents.clear();
  }
}
