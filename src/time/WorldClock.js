/**
 * @file src/time/WorldClock.js
 * Single-source-of-truth WorldClock and Four-Domain Clock Architecture
 * (RealClock, PresentationClock, SimulationClock, WorldClock).
 *
 * Contract conformance:
 * - Implements WorldClock and ReadonlyWorldClock from src/contracts/Time.d.ts 100%.
 * - WorldClock.getState() always passes validateWorldClockState and validateTextHygiene
 *   from src/contracts/validators.js.
 * - Default launch rate: baseRate = 60 (1 real second = 60 game seconds = 1 game minute;
 *   60 real seconds = 3,600 game seconds; 1 game day = 24 real minutes).
 * - Transactional rollback: if any subscriber throws during tick() or advanceBy(),
 *   totalGameSeconds, fractionalSecond, lastEventSequence, and scheduled triggers roll
 *   back atomically to their pre-call snapshot.
 */

import { validateWorldClockState, validateTextHygiene } from '../contracts/validators.js';
import {
  SECONDS_PER_HOUR,
  COMBAT_ROUND_SECONDS,
  DEFAULT_BASE_RATE,
  DEFAULT_CALENDAR_ID,
  deriveCalendarDate,
  deriveHourOfDayFloat,
} from './CalendarRules.js';
import { PauseReasonStack } from './PauseReasonStack.js';
import { TimeEventScheduler, assertValidTimeAdvanceReason } from './TimeEventScheduler.js';

const NEAR_INTEGER_EPSILON = 1e-11;

function normalizeFractionalSplit(rawTotalSeconds, rawFractionalSecond) {
  const totalNum = Number(rawTotalSeconds);
  const fracNum = Number(rawFractionalSecond);
  if (!Number.isFinite(totalNum) || totalNum < 0) {
    throw new RangeError(
      `totalGameSeconds must be a finite number >= 0, received ${String(rawTotalSeconds)}`
    );
  }
  if (!Number.isFinite(fracNum) || fracNum < 0 || fracNum >= 1) {
    throw new RangeError(
      `fractionalSecond must be in [0, 1), received ${String(rawFractionalSecond)}`
    );
  }

  let wholeSeconds = Math.floor(totalNum);
  let fraction = (totalNum - wholeSeconds) + fracNum;

  const nearestInt = Math.round(fraction);
  if (nearestInt >= 1 && Math.abs(fraction - nearestInt) <= NEAR_INTEGER_EPSILON) {
    wholeSeconds += nearestInt;
    fraction = 0;
  } else if (fraction >= 1) {
    const extra = Math.floor(fraction);
    wholeSeconds += extra;
    fraction -= extra;
  }

  if (fraction < NEAR_INTEGER_EPSILON) {
    fraction = 0;
  } else if (fraction >= 1 - NEAR_INTEGER_EPSILON) {
    wholeSeconds += 1;
    fraction = 0;
  }

  return {
    totalGameSeconds: wholeSeconds,
    fractionalSecond: fraction,
  };
}

/**
 * Domain 1: RealClock ('real') - wall-clock delta tracker for input, telemetry, and networking.
 * Never affected by WorldClock pause tokens.
 */
export class RealClock {
  constructor() {
    this.domain = 'real';
    this.affectedByPause = false;
    this._elapsedSeconds = 0;
    this._lastDtSeconds = 0;
    this._frameCount = 0;
  }

  get elapsedSeconds() {
    return this._elapsedSeconds;
  }

  get lastDtSeconds() {
    return this._lastDtSeconds;
  }

  get frameCount() {
    return this._frameCount;
  }

  tick(realDtSeconds) {
    const dt = Number(realDtSeconds);
    if (!Number.isFinite(dt) || dt < 0) {
      throw new RangeError(`RealClock.tick expects finite realDtSeconds >= 0, received ${String(realDtSeconds)}`);
    }
    this._lastDtSeconds = dt;
    this._elapsedSeconds += dt;
    this._frameCount += 1;
    return dt;
  }

  reset() {
    this._elapsedSeconds = 0;
    this._lastDtSeconds = 0;
    this._frameCount = 0;
  }
}

/**
 * Domain 2: PresentationClock ('presentation') - UI transitions, particles, title flythrough.
 * Runs independently of gameplay modal pauses unless explicitly paused for a scene cut.
 */
export class PresentationClock {
  constructor(options = {}) {
    this.domain = 'presentation';
    this._pauseWhenWorldPaused = Boolean(options.pauseWhenWorldPaused);
    this._explicitPaused = false;
    this._timeScale =
      options.timeScale !== undefined && Number.isFinite(Number(options.timeScale)) && Number(options.timeScale) >= 0
        ? Number(options.timeScale)
        : 1.0;
    this._elapsedSeconds = 0;
    this._lastDtSeconds = 0;
  }

  get elapsedSeconds() {
    return this._elapsedSeconds;
  }

  get lastDtSeconds() {
    return this._lastDtSeconds;
  }

  get timeScale() {
    return this._timeScale;
  }

  setPaused(paused) {
    this._explicitPaused = Boolean(paused);
  }

  isPaused(worldPaused = false) {
    return this._explicitPaused || (this._pauseWhenWorldPaused && Boolean(worldPaused));
  }

  setTimeScale(scale) {
    const s = Number(scale);
    if (!Number.isFinite(s) || s < 0) {
      throw new RangeError(`PresentationClock timeScale must be >= 0, received ${String(scale)}`);
    }
    this._timeScale = s;
  }

  tick(realDtSeconds, worldPaused = false) {
    const dt = Number(realDtSeconds);
    if (!Number.isFinite(dt) || dt < 0) {
      throw new RangeError(
        `PresentationClock.tick expects finite realDtSeconds >= 0, received ${String(realDtSeconds)}`
      );
    }
    if (this.isPaused(worldPaused)) {
      this._lastDtSeconds = 0;
      return 0;
    }
    const scaled = dt * this._timeScale;
    this._lastDtSeconds = scaled;
    this._elapsedSeconds += scaled;
    return scaled;
  }

  reset() {
    this._elapsedSeconds = 0;
    this._lastDtSeconds = 0;
    this._explicitPaused = false;
  }
}

/**
 * Domain 3: SimulationClock ('simulation') - character motor, AI steering, physics, animation.
 * Strictly halts whenever the linked WorldClock (or pause predicate) is paused.
 */
export class SimulationClock {
  constructor(options = {}) {
    this.domain = 'simulation';
    this.affectedByPause = true;
    this._worldClock = options.worldClock || null;
    this._maxStepSeconds =
      options.maxStepSeconds !== undefined && Number.isFinite(Number(options.maxStepSeconds)) && Number(options.maxStepSeconds) > 0
        ? Number(options.maxStepSeconds)
        : null;
    this._timeScale =
      options.timeScale !== undefined && Number.isFinite(Number(options.timeScale)) && Number(options.timeScale) >= 0
        ? Number(options.timeScale)
        : 1.0;
    this._elapsedSeconds = 0;
    this._lastDtSeconds = 0;
  }

  get elapsedSeconds() {
    return this._elapsedSeconds;
  }

  get lastDtSeconds() {
    return this._lastDtSeconds;
  }

  bindWorldClock(worldClock) {
    this._worldClock = worldClock || null;
  }

  isPaused() {
    return Boolean(this._worldClock && typeof this._worldClock.isPaused === 'function' && this._worldClock.isPaused());
  }

  tick(realDtSeconds) {
    const dt = Number(realDtSeconds);
    if (!Number.isFinite(dt) || dt < 0) {
      throw new RangeError(
        `SimulationClock.tick expects finite realDtSeconds >= 0, received ${String(realDtSeconds)}`
      );
    }
    if (this.isPaused()) {
      this._lastDtSeconds = 0;
      return 0;
    }
    const clamped = this._maxStepSeconds !== null ? Math.min(dt, this._maxStepSeconds) : dt;
    const scaled = clamped * this._timeScale;
    this._lastDtSeconds = scaled;
    this._elapsedSeconds += scaled;
    return scaled;
  }

  reset() {
    this._elapsedSeconds = 0;
    this._lastDtSeconds = 0;
  }
}

/**
 * Domain 4: Authoritative WorldClock ('world') - SOLE writer of game time and calendar progression.
 */
export class WorldClock {
  constructor(options = {}) {
    this.domain = 'world';
    this._disposed = false;

    const initialTotalRaw =
      options.totalGameSeconds !== undefined
        ? Number(options.totalGameSeconds)
        : options.initialHourOfDay !== undefined
          ? Math.round(Number(options.initialHourOfDay) * SECONDS_PER_HOUR)
          : 0;
    const initialFracRaw =
      options.fractionalSecond !== undefined ? Number(options.fractionalSecond) : 0;

    const split = normalizeFractionalSplit(initialTotalRaw, initialFracRaw);
    const epochDay = options.epochDay !== undefined ? Number(options.epochDay) : 0;
    const calendarId =
      options.calendarId !== undefined ? String(options.calendarId).trim() : DEFAULT_CALENDAR_ID;
    const baseRate =
      options.baseRate !== undefined ? Number(options.baseRate) : DEFAULT_BASE_RATE;
    const lastEventSequence =
      options.lastEventSequence !== undefined ? Number(options.lastEventSequence) : 0;

    const candidateState = {
      schemaVersion: 1,
      totalGameSeconds: split.totalGameSeconds,
      fractionalSecond: split.fractionalSecond,
      epochDay,
      calendarId,
      baseRate,
      lastEventSequence,
    };

    const validation = validateWorldClockState(candidateState, 'WorldClock.constructor');
    if (!validation.ok) {
      const msg = validation.errors.map((e) => `${e.path}: ${e.message}`).join('; ');
      throw new RangeError(`Invalid initial WorldClockState: ${msg}`);
    }
    const hygiene = validateTextHygiene(candidateState, 'WorldClock.constructor');
    if (!hygiene.ok) {
      const msg = hygiene.errors.map((e) => `${e.path}: ${e.message}`).join('; ');
      throw new RangeError(`WorldClockState failed text hygiene: ${msg}`);
    }

    this._totalGameSeconds = candidateState.totalGameSeconds;
    this._fractionalSecond = candidateState.fractionalSecond;
    this._epochDay = candidateState.epochDay;
    this._calendarId = candidateState.calendarId;
    this._baseRate = candidateState.baseRate;
    this._lastEventSequence = candidateState.lastEventSequence;

    this._pauseStack = new PauseReasonStack({ nowMs: options.nowMs });
    this._scheduler = new TimeEventScheduler();
    this._readonlyView = null;
  }

  /**
   * Internal scheduler accessor for RestAndTravelResolver interrupt coordination.
   */
  getScheduler() {
    return this._scheduler;
  }

  /**
   * Returns a strict ReadonlyWorldClock facade exposing zero mutating methods.
   */
  asReadonly() {
    if (!this._readonlyView) {
      this._readonlyView = Object.freeze({
        getState: () => this.getState(),
        getCalendarDate: () => this.getCalendarDate(),
        getTotalGameSeconds: () => this.getTotalGameSeconds(),
        isPaused: () => this.isPaused(),
        getActivePauseReasons: () => this.getActivePauseReasons(),
        subscribe: (handlers) => this.subscribe(handlers),
      });
    }
    return this._readonlyView;
  }

  /**
   * Returns a frozen, validated WorldClockState suitable for SaveEnvelope persistence.
   * Runtime pause tokens are NEVER included.
   */
  getState() {
    const state = Object.freeze({
      schemaVersion: 1,
      totalGameSeconds: this._totalGameSeconds,
      fractionalSecond: this._fractionalSecond,
      epochDay: this._epochDay,
      calendarId: this._calendarId,
      baseRate: this._baseRate,
      lastEventSequence: this._lastEventSequence,
    });
    const validation = validateWorldClockState(state, 'clock');
    if (!validation.ok) {
      const msg = validation.errors.map((e) => `${e.path}: ${e.message}`).join('; ');
      throw new Error(`Corrupted internal WorldClockState: ${msg}`);
    }
    return state;
  }

  /**
   * Pure CalendarDate projection computed from authoritative totalGameSeconds and epochDay.
   */
  getCalendarDate() {
    return deriveCalendarDate(this._totalGameSeconds, this._epochDay, this._calendarId);
  }

  /**
   * Convenience continuous hour-of-day in [0, 24) including sub-second fraction.
   */
  getHourOfDayFloat() {
    return deriveHourOfDayFloat(this._totalGameSeconds, this._fractionalSecond);
  }

  getTotalGameSeconds() {
    return this._totalGameSeconds;
  }

  isPaused() {
    return this._pauseStack.isPaused();
  }

  getActivePauseReasons() {
    return this._pauseStack.getActivePauseReasons();
  }

  subscribe(handlers) {
    if (this._disposed) {
      return () => {};
    }
    return this._scheduler.subscribe(handlers);
  }

  setBaseRate(gameSecondsPerRealSecond) {
    const rate = Number(gameSecondsPerRealSecond);
    if (!Number.isFinite(rate) || rate <= 0) {
      throw new RangeError(
        `baseRate must be a positive finite number, received ${String(gameSecondsPerRealSecond)}`
      );
    }
    this._baseRate = rate;
  }

  acquirePause(reason, owner) {
    return this._pauseStack.acquire(reason, owner);
  }

  releasePause(tokenOrId) {
    return this._pauseStack.release(tokenOrId);
  }

  releaseAllPausesForOwner(owner) {
    return this._pauseStack.releaseAllForOwner(owner);
  }

  /**
   * Advances real-time exploration cadence when unpaused.
   * Returns TimeInterval when >= 1 whole game second elapsed, or null when paused / sub-second.
   */
  tick(realDtSeconds) {
    if (this._disposed) return null;
    const dt = Number(realDtSeconds);
    if (!Number.isFinite(dt) || dt < 0) {
      throw new RangeError(
        `WorldClock.tick expects finite realDtSeconds >= 0, received ${String(realDtSeconds)}`
      );
    }
    if (dt === 0 || this.isPaused()) {
      return null;
    }

    const prevFraction = this._fractionalSecond;
    let accumulated = prevFraction + dt * this._baseRate;

    const nearestInt = Math.round(accumulated);
    if (nearestInt >= 1 && Math.abs(accumulated - nearestInt) <= NEAR_INTEGER_EPSILON) {
      accumulated = nearestInt;
    }

    const wholeSeconds = Math.floor(accumulated);
    let nextFraction = accumulated - wholeSeconds;
    if (nextFraction < NEAR_INTEGER_EPSILON) {
      nextFraction = 0;
    } else if (nextFraction >= 1 - NEAR_INTEGER_EPSILON) {
      return this._commitTransactionalAdvance(wholeSeconds + 1, 0, 'exploration', prevFraction);
    }

    if (wholeSeconds <= 0) {
      this._fractionalSecond = nextFraction;
      return null;
    }

    return this._commitTransactionalAdvance(wholeSeconds, nextFraction, 'exploration', prevFraction);
  }

  /**
   * Explicitly advances authoritative world time by `seconds` for `reason`.
   * Executes atomically: if any subscriber throws, clock state and sequence roll back.
   */
  advanceBy(seconds, reason) {
    assertValidTimeAdvanceReason(reason);
    const delta = Number(seconds);
    if (!Number.isFinite(delta) || delta < 0) {
      throw new RangeError(
        `WorldClock.advanceBy requires a finite non-negative seconds delta, received ${String(seconds)}`
      );
    }

    const prevFraction = this._fractionalSecond;
    if (Number.isInteger(delta)) {
      if (delta === 0) {
        return Object.freeze({
          fromSec: this._totalGameSeconds,
          toSec: this._totalGameSeconds,
          elapsedSec: 0,
          reason,
          sequence: this._lastEventSequence,
        });
      }
      return this._commitTransactionalAdvance(delta, prevFraction, reason, prevFraction);
    }

    let combined = prevFraction + delta;
    const nearestInt = Math.round(combined);
    if (nearestInt >= 1 && Math.abs(combined - nearestInt) <= NEAR_INTEGER_EPSILON) {
      combined = nearestInt;
    }
    let wholeSeconds = Math.floor(combined);
    let nextFraction = combined - wholeSeconds;
    if (nextFraction < NEAR_INTEGER_EPSILON) {
      nextFraction = 0;
    } else if (nextFraction >= 1 - NEAR_INTEGER_EPSILON) {
      wholeSeconds += 1;
      nextFraction = 0;
    }

    if (wholeSeconds === 0) {
      this._fractionalSecond = nextFraction;
      return Object.freeze({
        fromSec: this._totalGameSeconds,
        toSec: this._totalGameSeconds,
        elapsedSec: 0,
        reason,
        sequence: this._lastEventSequence,
      });
    }

    return this._commitTransactionalAdvance(wholeSeconds, nextFraction, reason, prevFraction);
  }

  /**
   * Explicit turn-based combat round advancement: 6 game seconds per full round.
   */
  advanceCombatRound(rounds = 1) {
    const count = Number(rounds);
    if (!Number.isInteger(count) || count < 1) {
      throw new RangeError(
        `WorldClock.advanceCombatRound expects integer rounds >= 1, received ${String(rounds)}`
      );
    }
    return this.advanceBy(count * COMBAT_ROUND_SECONDS, 'combat');
  }

  _commitTransactionalAdvance(wholeSeconds, nextFraction, reason, rollbackFraction) {
    const prevTotal = this._totalGameSeconds;
    const prevSeq = this._lastEventSequence;
    const prevScheduleSnap = this._scheduler.captureScheduleSnapshot();

    const fromSec = prevTotal;
    const toSec = prevTotal + wholeSeconds;
    const nextSeq = prevSeq + 1;

    const interval = Object.freeze({
      fromSec,
      toSec,
      elapsedSec: wholeSeconds,
      reason,
      sequence: nextSeq,
    });

    this._totalGameSeconds = toSec;
    this._fractionalSecond = nextFraction;
    this._lastEventSequence = nextSeq;

    try {
      this._scheduler.dispatchInterval(interval, this._epochDay, this._calendarId);
      return interval;
    } catch (err) {
      this._totalGameSeconds = prevTotal;
      this._fractionalSecond = rollbackFraction;
      this._lastEventSequence = prevSeq;
      this._scheduler.restoreScheduleSnapshot(prevScheduleSnap);
      throw err;
    }
  }

  /**
   * Restores authoritative WorldClockState from a validated save envelope.
   * Clears any stale runtime pause tokens and refuses invalid or unhygienic payloads.
   */
  restoreState(state) {
    const rawValidation = validateWorldClockState(state, 'restoreState');
    if (!rawValidation.ok) {
      const msg = rawValidation.errors.map((e) => `${e.path}: ${e.message}`).join('; ');
      throw new Error(`Cannot restore invalid WorldClockState: ${msg}`);
    }
    const hygiene = validateTextHygiene(state, 'restoreState');
    if (!hygiene.ok) {
      const msg = hygiene.errors.map((e) => `${e.path}: ${e.message}`).join('; ');
      throw new Error(`Cannot restore WorldClockState failing text hygiene: ${msg}`);
    }

    const split = normalizeFractionalSplit(state.totalGameSeconds, state.fractionalSecond);
    this._totalGameSeconds = split.totalGameSeconds;
    this._fractionalSecond = split.fractionalSecond;
    this._epochDay = state.epochDay;
    this._calendarId = state.calendarId.trim();
    this._baseRate = state.baseRate;
    this._lastEventSequence = state.lastEventSequence;

    // Runtime pause tokens are never carried across save restoration.
    this._pauseStack.clear();
  }

  /**
   * JSON serialization hook returning strictly validated WorldClockState with zero pause tokens.
   */
  toJSON() {
    return this.getState();
  }

  dispose() {
    this._disposed = true;
    this._pauseStack.clear();
    this._scheduler.clear();
  }
}

/**
 * Factory creating the wired 4-domain clock rig (real, presentation, simulation, world).
 */
export function createClockDomains(options = {}) {
  const world = options.worldClock instanceof WorldClock ? options.worldClock : new WorldClock(options);
  const real = new RealClock();
  const presentation = new PresentationClock(options.presentation || {});
  const simulation = new SimulationClock({
    ...(options.simulation || {}),
    worldClock: world.asReadonly(),
  });

  return Object.freeze({
    real,
    presentation,
    simulation,
    world,
    tickAll(realDtSeconds) {
      const realDt = real.tick(realDtSeconds);
      const paused = world.isPaused();
      const presentationDt = presentation.tick(realDt, paused);
      const simulationDt = simulation.tick(realDt);
      const worldInterval = world.tick(realDt);
      return {
        realDt,
        presentationDt,
        simulationDt,
        worldInterval,
        paused,
      };
    },
    dispose() {
      real.reset();
      presentation.reset();
      simulation.reset();
      world.dispose();
    },
  });
}
