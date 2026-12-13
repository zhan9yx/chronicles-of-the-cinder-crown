/**
 * @file src/time/RestAndTravelResolver.js
 * Unified batch rest, travel, and turn-based combat round time progression with
 * mid-window scheduled interrupt truncation.
 *
 * Root-cause remediation (Blueprint 3.2.2 & 3.2.6):
 * - Long rest advances WorldClock ONCE by strictly 8 * 3600 = 28,800 game seconds ('rest').
 * - Short rest advances WorldClock ONCE by strictly 1 * 3600 = 3,600 game seconds ('rest').
 * - Eliminates legacy weather.advanceHours(8) (+8/24 day) + main.js dayCount += 1 (+1 day)
 *   = 1.333333 days (32 hours) duplicate calendar inflation.
 * - Mid-rest/travel interrupts (e.g. ambush at hour 3 = 10,800s) commit ONLY the
 *   actually elapsed seconds prior to interruption.
 */

import {
  COMBAT_ROUND_SECONDS,
  SHORT_REST_SECONDS,
  LONG_REST_SECONDS,
  countCrossedDays,
  countCrossedHours,
  countCrossedMinutes,
} from './CalendarRules.js';
import { assertValidTimeAdvanceReason } from './TimeEventScheduler.js';

export class RestAndTravelResolver {
  constructor(worldClock) {
    if (!worldClock || typeof worldClock.advanceBy !== 'function') {
      throw new TypeError('RestAndTravelResolver requires an authoritative WorldClock instance');
    }
    this.clock = worldClock;
    this._localInterrupts = new Map();
    this._nextInterruptSeq = 1;
  }

  /**
   * Schedules an interrupt event that truncates an overlapping rest or travel window.
   * Accepts either absolute `triggerAtSec` or relative `offsetSec` from current clock seconds.
   */
  scheduleInterrupt(spec = {}) {
    const nowSec = this.clock.getTotalGameSeconds();
    let triggerAtSec = null;

    if (spec.triggerAtSec !== undefined) {
      triggerAtSec = Math.floor(Number(spec.triggerAtSec));
    } else if (spec.offsetSec !== undefined) {
      triggerAtSec = nowSec + Math.floor(Number(spec.offsetSec));
    } else if (spec.atElapsedSec !== undefined) {
      triggerAtSec = nowSec + Math.floor(Number(spec.atElapsedSec));
    }

    if (!Number.isFinite(triggerAtSec) || triggerAtSec < 0) {
      throw new RangeError(
        'scheduleInterrupt requires a finite non-negative triggerAtSec or offsetSec'
      );
    }

    const seq = this._nextInterruptSeq;
    this._nextInterruptSeq += 1;
    const id =
      typeof spec.id === 'string' && spec.id.trim().length > 0
        ? spec.id.trim()
        : `interrupt_${seq}`;

    const entry = {
      id,
      seq,
      triggerAtSec,
      kind: typeof spec.kind === 'string' && spec.kind.trim() ? spec.kind.trim() : 'ambush',
      priority: Number.isFinite(Number(spec.priority)) ? Number(spec.priority) : 0,
      appliesToReasons: Array.isArray(spec.appliesToReasons)
        ? [...spec.appliesToReasons]
        : ['rest', 'travel'],
      consumeOnTrigger: spec.consumeOnTrigger !== false,
      consumed: false,
      cancelled: false,
      condition: typeof spec.condition === 'function' ? spec.condition : null,
      payload: spec.payload ?? null,
    };

    this._localInterrupts.set(id, entry);

    return Object.freeze({
      id,
      triggerAtSec,
      kind: entry.kind,
      cancel: () => this.cancelInterrupt(id),
    });
  }

  cancelInterrupt(id) {
    const entry = this._localInterrupts.get(id);
    if (!entry || entry.cancelled) return false;
    entry.cancelled = true;
    this._localInterrupts.delete(id);
    return true;
  }

  clearInterrupts() {
    this._localInterrupts.clear();
  }

  _resolveEarliestInterrupt(fromSec, plannedToSec, reason, inlineInterrupts, context) {
    const candidates = [];

    for (const entry of this._localInterrupts.values()) {
      if (entry.cancelled || entry.consumed) continue;
      if (entry.triggerAtSec <= fromSec || entry.triggerAtSec > plannedToSec) continue;
      if (entry.appliesToReasons && !entry.appliesToReasons.includes(reason)) continue;
      if (entry.condition && !entry.condition({ fromSec, toSec: plannedToSec, reason, ...context })) {
        continue;
      }
      candidates.push({
        source: 'resolver',
        id: entry.id,
        seq: entry.seq,
        triggerAtSec: entry.triggerAtSec,
        kind: entry.kind,
        priority: entry.priority,
        payload: entry.payload,
        entryRef: entry,
      });
    }

    const scheduler = this.clock.getScheduler?.() || null;
    if (scheduler && typeof scheduler.findEarliestInterrupt === 'function') {
      const schedHit = scheduler.findEarliestInterrupt(fromSec, plannedToSec, reason, context);
      if (schedHit) {
        candidates.push({
          source: 'scheduler',
          id: schedHit.id,
          seq: schedHit.seq,
          triggerAtSec: schedHit.triggerAtSec,
          kind: schedHit.kind,
          priority: schedHit.priority,
          payload: schedHit.payload,
          entryRef: schedHit,
        });
      }
    }

    if (Array.isArray(inlineInterrupts)) {
      for (let i = 0; i < inlineInterrupts.length; i += 1) {
        const raw = inlineInterrupts[i];
        if (!raw || typeof raw !== 'object') continue;
        let triggerAtSec = null;
        if (raw.triggerAtSec !== undefined) {
          triggerAtSec = Math.floor(Number(raw.triggerAtSec));
        } else if (raw.atElapsedSec !== undefined) {
          triggerAtSec = fromSec + Math.floor(Number(raw.atElapsedSec));
        } else if (raw.offsetSec !== undefined) {
          triggerAtSec = fromSec + Math.floor(Number(raw.offsetSec));
        } else if (raw.atHourOffset !== undefined) {
          triggerAtSec = fromSec + Math.round(Number(raw.atHourOffset) * 3600);
        }
        if (!Number.isFinite(triggerAtSec)) continue;
        if (triggerAtSec <= fromSec || triggerAtSec > plannedToSec) continue;
        if (Array.isArray(raw.appliesToReasons) && !raw.appliesToReasons.includes(reason)) {
          continue;
        }
        if (typeof raw.condition === 'function' && !raw.condition({ fromSec, toSec: plannedToSec, reason, ...context })) {
          continue;
        }
        candidates.push({
          source: 'inline',
          id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : `inline_interrupt_${i + 1}`,
          seq: i + 1,
          triggerAtSec,
          kind: typeof raw.kind === 'string' && raw.kind.trim() ? raw.kind.trim() : 'interrupt',
          priority: Number.isFinite(Number(raw.priority)) ? Number(raw.priority) : 0,
          payload: raw.payload ?? null,
          entryRef: null,
        });
      }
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
   * Advances WorldClock across a batch span (rest, travel, combat, exploration),
   * truncating cleanly at the earliest scheduled interrupt if one occurs mid-span.
   */
  advance(request = {}) {
    const durationRaw = Number(request.durationSec);
    if (!Number.isFinite(durationRaw) || durationRaw < 0) {
      throw new RangeError(
        `RestAndTravelResolver.advance requires durationSec >= 0, received ${String(request.durationSec)}`
      );
    }
    const requestedDurationSec = Math.floor(durationRaw);
    const reason = request.reason ?? 'rest';
    assertValidTimeAdvanceReason(reason);

    const actorIds = Array.isArray(request.actorIds) ? [...request.actorIds] : [];
    const startSec = this.clock.getTotalGameSeconds();
    const startDate = this.clock.getCalendarDate();
    const plannedToSec = startSec + requestedDurationSec;

    const earliest =
      requestedDurationSec > 0
        ? this._resolveEarliestInterrupt(startSec, plannedToSec, reason, request.interrupts, {
            actorIds,
          })
        : null;

    const interrupted = Boolean(earliest);
    const targetToSec = interrupted ? earliest.triggerAtSec : plannedToSec;
    const committedElapsedSec = targetToSec - startSec;
    const remainingSec = plannedToSec - targetToSec;

    // Advance WorldClock first; only mark interrupt consumed AFTER commit succeeds so
    // subscriber rollback leaves interrupt queues completely uncorrupted.
    const interval = this.clock.advanceBy(committedElapsedSec, reason);

    let interruptSummary = null;
    if (interrupted) {
      if (earliest.source === 'resolver' && earliest.entryRef) {
        if (earliest.entryRef.consumeOnTrigger) {
          earliest.entryRef.consumed = true;
          this._localInterrupts.delete(earliest.entryRef.id);
        }
      } else if (earliest.source === 'scheduler') {
        const scheduler = this.clock.getScheduler?.();
        scheduler?.consumeScheduledEntry?.(earliest.id);
      }
      interruptSummary = Object.freeze({
        id: earliest.id,
        kind: earliest.kind,
        triggerAtSec: earliest.triggerAtSec,
        elapsedBeforeInterruptSec: committedElapsedSec,
        priority: earliest.priority,
        payload: earliest.payload,
      });
    }

    const endDate = this.clock.getCalendarDate();

    return Object.freeze({
      completed: !interrupted,
      interrupted,
      reason,
      requestedDurationSec,
      committedElapsedSec,
      remainingSec,
      fromSec: startSec,
      toSec: targetToSec,
      crossedDays: countCrossedDays(startSec, targetToSec),
      crossedHours: countCrossedHours(startSec, targetToSec),
      crossedMinutes: countCrossedMinutes(startSec, targetToSec),
      startDate,
      endDate,
      interval,
      interrupt: interruptSummary,
      actorIds: Object.freeze(actorIds),
    });
  }

  /**
   * Executes a canonical 8-hour (28,800s) D&D 5e Long Rest via single-source WorldClock.
   */
  longRest(options = {}) {
    const durationSec =
      options.durationSec !== undefined ? Number(options.durationSec) : LONG_REST_SECONDS;
    const res = this.advance({
      ...options,
      durationSec,
      reason: 'rest',
    });
    return Object.freeze({
      ...res,
      restKind: 'long',
      longRestBenefitsGranted: res.completed,
    });
  }

  /**
   * Executes a canonical 1-hour (3,600s) D&D 5e Short Rest via single-source WorldClock.
   */
  shortRest(options = {}) {
    const durationSec =
      options.durationSec !== undefined ? Number(options.durationSec) : SHORT_REST_SECONDS;
    const res = this.advance({
      ...options,
      durationSec,
      reason: 'rest',
    });
    return Object.freeze({
      ...res,
      restKind: 'short',
      shortRestBenefitsGranted: res.completed,
    });
  }

  /**
   * Executes overland or maritime travel across `durationSec` game seconds ('travel').
   */
  travel(durationSec, options = {}) {
    return this.advance({
      ...options,
      durationSec,
      reason: 'travel',
    });
  }

  /**
   * Settles `rounds` complete turn-based combat rounds (6 game seconds per full round).
   */
  advanceCombatRound(rounds = 1) {
    const count = Number(rounds);
    if (!Number.isInteger(count) || count < 1) {
      throw new RangeError(`advanceCombatRound requires a positive integer round count, received ${String(rounds)}`);
    }
    return this.clock.advanceBy(count * COMBAT_ROUND_SECONDS, 'combat');
  }
}
