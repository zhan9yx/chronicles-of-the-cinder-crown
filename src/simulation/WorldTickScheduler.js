/**
 * @file src/simulation/WorldTickScheduler.js
 * WP-01-05 Single Authoritative World Simulation Tick Scheduler & Frame Budget Governor.
 *
 * Enforces:
 * 1. tickOnce invariant: Within the same frameId, every registered system or tracked
 *    entity (mounts, entourage, pets, critters, npc, fauna, etc.) executes AT MOST ONCE.
 *    - strictMode: true (dev/test default) -> throws Error("Duplicate tick: <id>")
 *    - strictMode: false (production) -> increments duplicateSkippedCount and skips
 * 2. Frame budget & DeferredTaskQueue overflow:
 *    - Default world simulation budget <= 3.0 ms/frame.
 *    - Non-critical tasks (critical: false) exceeding remaining frame budget are
 *      automatically pushed into DeferredTaskQueue with aging priority so zero tasks starve.
 *    - RED LINE: Critical tasks (critical: true, e.g. near-field physics, economic
 *      transactions, quest rewards, combat adjudication) NEVER defer and NEVER drop.
 */

import { DeferredTaskQueue } from './DeferredTaskQueue.js';

export const DEFAULT_WORLD_FRAME_BUDGET_MS = 3.0;
export const DEFAULT_MAX_SYSTEM_STEP_DT_SEC = 0.25;

function defaultNow() {
  return typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();
}

function defaultStrictMode() {
  if (typeof process !== 'undefined' && process?.env?.NODE_ENV === 'production') {
    return false;
  }
  return true;
}

/**
 * Standalone tickOnce guard matching V19_DEEP_AUDIT_AND_REMEDIATION_PLAN.md P0-07.
 *
 * @param {{ id: string, lastFrameId?: any, update: Function, duplicateSkippedCount?: number }} system
 * @param {number | string} frameId
 * @param {number} [dtSec=0.016]
 * @param {any} [context=null]
 * @param {{ strictMode?: boolean }} [options]
 */
export function tickOnce(system, frameId, dtSec = 0.016, context = null, options = {}) {
  if (!system || typeof system !== 'object' || typeof system.update !== 'function') {
    throw new Error('tickOnce requires a system object with id and update(dt)');
  }
  const id = String(system.id || 'anonymous_system');
  const strict = options.strictMode !== undefined ? Boolean(options.strictMode) : defaultStrictMode();

  if (frameId !== undefined && frameId !== null && system.lastFrameId === frameId) {
    if (strict) {
      throw new Error(`Duplicate tick: ${id}`);
    }
    system.duplicateSkippedCount = (system.duplicateSkippedCount || 0) + 1;
    return {
      executed: false,
      skippedDuplicate: true,
      id,
      frameId,
    };
  }

  system.lastFrameId = frameId;
  const result = system.update(dtSec, context, frameId);
  return {
    executed: true,
    skippedDuplicate: false,
    id,
    frameId,
    result,
  };
}

export class WorldTickScheduler {
  /**
   * @param {{
   *   frameBudgetMs?: number,
   *   strictMode?: boolean,
   *   maxStepDtSec?: number,
   *   agingWeight?: number,
   *   maxAgeFrames?: number,
   *   minStarvedPerFrame?: number,
   *   deferredQueue?: DeferredTaskQueue,
   *   now?: () => number,
   * }} [options]
   */
  constructor(options = {}) {
    const rawBudget = Number(options.frameBudgetMs);
    this.frameBudgetMs =
      Number.isFinite(rawBudget) && rawBudget >= 0 ? rawBudget : DEFAULT_WORLD_FRAME_BUDGET_MS;

    this.strictMode =
      options.strictMode !== undefined ? Boolean(options.strictMode) : defaultStrictMode();

    const rawMaxDt = Number(options.maxStepDtSec);
    this.maxStepDtSec =
      Number.isFinite(rawMaxDt) && rawMaxDt > 0 ? rawMaxDt : DEFAULT_MAX_SYSTEM_STEP_DT_SEC;

    this._now = typeof options.now === 'function' ? options.now : defaultNow;

    this.deferredQueue =
      options.deferredQueue ||
      new DeferredTaskQueue({
        now: this._now,
        agingWeight: options.agingWeight,
        maxAgeFrames: options.maxAgeFrames,
        minStarvedPerFrame: options.minStarvedPerFrame,
      });

    /** @type {Map<string, object>} */
    this._systems = new Map();
    /** @type {Array<object>} */
    this._criticalSorted = [];
    /** @type {Array<object>} */
    this._nonCriticalSorted = [];
    this._orderDirty = true;
    this._regSeq = 0;

    // Ad-hoc entity tick tracking within active frame (tickEntityOnce)
    /** @type {Map<string, number | string>} */
    this._entityLastFrameMap = new Map();

    // Active frame state
    this._autoFrameSeq = 0;
    this._activeFrameId = null;
    this._activeFrameDtSec = 0.016;
    this._frameSpentMs = 0;
    this._frameExecutedIds = [];
    this._frameDeferredIds = [];
    this._disposed = false;

    // Cumulative telemetry
    this._totalFramesRun = 0;
    this._lastFrameSpentMs = 0;
    this._lastFrameExecutedCount = 0;
    this._lastFrameDeferredCount = 0;
    this._duplicateDetectedCount = 0;
    this._duplicateSkippedCount = 0;
    this._criticalExecutedCount = 0;
    this._nonCriticalExecutedCount = 0;
    this._totalDeferredCount = 0;
    this._budgetOverrunFrames = 0;
  }

  /**
   * Register or replace a world simulation subsystem.
   *
   * @param {{
   *   id: string,
   *   interval?: number,
   *   budgetMs?: number,
   *   priority?: number,
   *   critical?: boolean,
   *   update: (dtSec: number, context: any, meta: object) => any,
   *   phaseOffset?: number,
   *   maxAgeFrames?: number,
   *   fireOnFirstFrame?: boolean,
   *   enabled?: boolean,
   *   category?: string,
   * }} spec
   */
  register(spec) {
    if (this._disposed) throw Error('Cannot register on a disposed scheduler');
    if (!spec || typeof spec !== 'object') {
      throw new Error('WorldTickScheduler.register requires a system specification object');
    }
    const id = typeof spec.id === 'string' ? spec.id.trim() : '';
    if (!id) {
      throw new Error('WorldTickScheduler.register requires a non-empty string id');
    }
    if (typeof spec.update !== 'function') {
      throw new Error(`WorldTickScheduler.register requires an update function for "${id}"`);
    }

    if (this._systems.has(id)) {
      this.deferredQueue.remove(id);
    }

    const interval = Math.max(0, Number(spec.interval) || 0);
    const rawBudget = Number(spec.budgetMs);
    const budgetMs = Number.isFinite(rawBudget) && rawBudget >= 0 ? rawBudget : this.frameBudgetMs;
    const priority = Number.isFinite(Number(spec.priority)) ? Number(spec.priority) : 0;
    const critical = Boolean(spec.critical);
    const rawPhase = Number(spec.phaseOffset) || 0;
    const initialAccum =
      interval > 0 ? Math.max(0, Math.min(interval, ((rawPhase % interval) + interval) % interval)) : 0;

    const record = {
      id,
      interval,
      budgetMs,
      priority,
      critical,
      update: spec.update,
      category: typeof spec.category === 'string' ? spec.category : 'general',
      enabled: spec.enabled !== false,
      fireOnFirstFrame: Boolean(spec.fireOnFirstFrame),
      maxAgeFrames:
        Number.isInteger(spec.maxAgeFrames) && spec.maxAgeFrames >= 1 ? spec.maxAgeFrames : undefined,
      accumulatedDtSec: initialAccum,
      hasExecutedOnce: false,
      lastFrameId: null,
      seq: ++this._regSeq,

      // Per-system telemetry
      runCount: 0,
      lastDurationMs: 0,
      ewmaDurationMs: 0,
      maxDurationMs: 0,
      totalDurationMs: 0,
      overBudgetCount: 0,
      deferredCount: 0,
      duplicateDetectedCount: 0,
      duplicateSkippedCount: 0,
    };

    this._systems.set(id, record);
    this._orderDirty = true;
    return record;
  }

  /**
   * Unregister a system and purge any pending deferred queue entry.
   * @param {string} id
   * @returns {boolean}
   */
  unregister(id) {
    const existed = this._systems.delete(id);
    if (existed) {
      this.deferredQueue.remove(id);
      this._orderDirty = true;
    }
    return existed;
  }

  /**
   * @param {string} id
   * @returns {boolean}
   */
  hasSystem(id) {
    return this._systems.has(id);
  }

  /**
   * @param {string} id
   * @returns {object | null}
   */
  getSystem(id) {
    return this._systems.get(id) || null;
  }

  /**
   * @param {string} id
   * @param {boolean} enabled
   */
  setSystemEnabled(id, enabled) {
    const sys = this._systems.get(id);
    if (!sys) return false;
    sys.enabled = Boolean(enabled);
    if (!sys.enabled) {
      this.deferredQueue.remove(id);
    }
    return true;
  }

  _rebuildSortedLists() {
    if (!this._orderDirty) return;
    const crit = [];
    const nonCrit = [];
    for (const sys of this._systems.values()) {
      if (sys.critical) {
        crit.push(sys);
      } else {
        nonCrit.push(sys);
      }
    }
    const cmp = (a, b) => {
      if (b.priority !== a.priority) return b.priority - a.priority;
      return a.seq - b.seq;
    };
    crit.sort(cmp);
    nonCrit.sort(cmp);
    this._criticalSorted = crit;
    this._nonCriticalSorted = nonCrit;
    this._orderDirty = false;
  }

  /**
   * Begin a new simulation frame. Idempotent if called multiple times with the same frameId.
   *
   * @param {number | string | null} [frameId]
   * @param {number} [dtSec=0.016]
   */
  beginFrame(frameId, dtSec = 0.016) {
    const resolvedFrameId =
      frameId !== undefined && frameId !== null ? frameId : ++this._autoFrameSeq;
    const safeDt = Math.max(0, Number(dtSec) || 0);

    if (this._activeFrameId === resolvedFrameId) {
      return {
        frameId: resolvedFrameId,
        dtSec: this._activeFrameDtSec,
        isNewFrame: false,
      };
    }

    this._activeFrameId = resolvedFrameId;
    this._activeFrameDtSec = safeDt;
    this._frameSpentMs = 0;
    this._frameExecutedIds = [];
    this._frameDeferredIds = [];
    this.deferredQueue.agePendingTasks(resolvedFrameId);

    return {
      frameId: resolvedFrameId,
      dtSec: safeDt,
      isNewFrame: true,
    };
  }

  _handleDuplicateTick(id, sys = null) {
    this._duplicateDetectedCount += 1;
    if (sys) {
      sys.duplicateDetectedCount += 1;
    }
    if (this.strictMode) {
      throw new Error(`Duplicate tick: ${id}`);
    }
    this._duplicateSkippedCount += 1;
    if (sys) {
      sys.duplicateSkippedCount += 1;
    }
  }

  _executeSystemCore(sys, frameId, rawStepDt, context, fromDeferred = false) {
    const stepDt = Math.min(this.maxStepDtSec, Math.max(0, Number(rawStepDt) || 0));
    sys.lastFrameId = frameId;
    sys.hasExecutedOnce = true;

    const t0 = this._now();
    const result = sys.update(stepDt, context, {
      id: sys.id,
      frameId,
      critical: sys.critical,
      fromDeferred,
      scheduler: this,
    });
    const durationMs = Math.max(0, this._now() - t0);

    this._frameSpentMs += durationMs;
    this._frameExecutedIds.push(sys.id);

    sys.runCount += 1;
    sys.lastDurationMs = durationMs;
    sys.totalDurationMs += durationMs;
    sys.ewmaDurationMs =
      sys.runCount === 1 ? durationMs : sys.ewmaDurationMs * 0.8 + durationMs * 0.2;
    if (durationMs > sys.maxDurationMs) {
      sys.maxDurationMs = durationMs;
    }
    if (durationMs > sys.budgetMs) {
      sys.overBudgetCount += 1;
    }

    if (sys.critical) {
      this._criticalExecutedCount += 1;
    } else {
      this._nonCriticalExecutedCount += 1;
    }

    return {
      executed: true,
      skippedDuplicate: false,
      deferred: false,
      id: sys.id,
      frameId,
      durationMs,
      result,
    };
  }

  _enqueueSystemDeferred(sys, frameId, stepDt, context) {
    sys.deferredCount += 1;
    this._totalDeferredCount += 1;
    this._frameDeferredIds.push(sys.id);

    this.deferredQueue.enqueue({
      id: sys.id,
      priority: sys.priority,
      critical: false,
      dtSec: stepDt,
      frameId,
      context,
      maxAgeFrames: sys.maxAgeFrames,
      estimatedCostMs: sys.ewmaDurationMs,
      run: (accumDt, deferredCtx) => {
        const execFrameId = this._activeFrameId;
        if (execFrameId !== null && sys.lastFrameId === execFrameId) {
          return;
        }
        this._executeSystemCore(sys, execFrameId, accumDt, deferredCtx, true);
      },
    });
  }

  /**
   * Tick a specific registered system at most once for `frameId`.
   *
   * @param {string} id
   * @param {number | string} frameId
   * @param {number} [dtSec=0.016]
   * @param {any} [context=null]
   * @param {{ enforceBudget?: boolean, respectInterval?: boolean }} [options]
   */
  tickSystem(id, frameId, dtSec = 0.016, context = null, options = {}) {
    const sys = this._systems.get(id);
    if (!sys) {
      throw new Error(`Unknown scheduled system: ${id}`);
    }

    if (frameId !== undefined && frameId !== null && this._activeFrameId !== frameId) {
      this.beginFrame(frameId, dtSec);
    }
    const targetFrameId =
      frameId !== undefined && frameId !== null
        ? frameId
        : (this._activeFrameId ?? this.beginFrame(null, dtSec).frameId);

    if (sys.lastFrameId === targetFrameId) {
      this._handleDuplicateTick(sys.id, sys);
      return {
        executed: false,
        skippedDuplicate: true,
        deferred: false,
        id: sys.id,
        frameId: targetFrameId,
        durationMs: 0,
      };
    }

    if (!sys.enabled) {
      sys.lastFrameId = targetFrameId;
      return {
        executed: false,
        skippedDuplicate: false,
        skippedDisabled: true,
        deferred: false,
        id: sys.id,
        frameId: targetFrameId,
        durationMs: 0,
      };
    }

    const safeDt = Math.max(0, Number(dtSec) || 0);
    let stepDt = safeDt + sys.accumulatedDtSec;

    const pendingDeferred = this.deferredQueue.remove(sys.id);
    if (pendingDeferred) {
      stepDt += pendingDeferred.accumulatedDtSec;
    }

    if (options.respectInterval === true && sys.interval > 0) {
      const forceFirst = sys.fireOnFirstFrame && !sys.hasExecutedOnce;
      if (!forceFirst && stepDt + 1e-7 < sys.interval) {
        sys.accumulatedDtSec = stepDt;
        sys.lastFrameId = targetFrameId;
        return {
          executed: false,
          skippedDuplicate: false,
          skippedInterval: true,
          deferred: false,
          id: sys.id,
          frameId: targetFrameId,
          durationMs: 0,
        };
      }
    }

    sys.accumulatedDtSec = 0;

    // Critical tasks NEVER defer or drop, even when enforceBudget === true and budget is 0.
    if (!sys.critical && options.enforceBudget === true && this._frameSpentMs >= this.frameBudgetMs) {
      sys.lastFrameId = targetFrameId;
      this._enqueueSystemDeferred(sys, targetFrameId, stepDt, context);
      return {
        executed: false,
        skippedDuplicate: false,
        deferred: true,
        id: sys.id,
        frameId: targetFrameId,
        durationMs: 0,
      };
    }

    return this._executeSystemCore(sys, targetFrameId, stepDt, context, false);
  }

  /**
   * Guard an arbitrary entity or controller tick (e.g. "mount:royal_griffon", "pet:hound_1")
   * with the exact same per-frameId single-tick contract as registered systems.
   *
   * @param {string} entityKey
   * @param {number | string} frameId
   * @param {number} dtSec
   * @param {(dtSec: number, context: any, frameId: number | string) => any} fn
   * @param {any} [context=null]
   */
  tickEntityOnce(entityKey, frameId, dtSec, fn, context = null) {
    const key = String(entityKey || '').trim();
    if (!key) {
      throw new Error('WorldTickScheduler.tickEntityOnce requires a non-empty entityKey');
    }
    if (typeof fn !== 'function') {
      throw new Error(`WorldTickScheduler.tickEntityOnce requires a callback for "${key}"`);
    }
    if (frameId !== undefined && frameId !== null && this._activeFrameId !== frameId) {
      this.beginFrame(frameId, dtSec);
    }
    const targetFrameId =
      frameId !== undefined && frameId !== null
        ? frameId
        : (this._activeFrameId ?? this.beginFrame(null, dtSec).frameId);

    if (this._entityLastFrameMap.get(key) === targetFrameId) {
      this._handleDuplicateTick(key, null);
      return {
        executed: false,
        skippedDuplicate: true,
        id: key,
        frameId: targetFrameId,
      };
    }

    this._entityLastFrameMap.set(key, targetFrameId);
    if (this._entityLastFrameMap.size > 8192) {
      // Bound map growth across ephemeral dynamic entity IDs while preserving current frame
      for (const [k, fid] of this._entityLastFrameMap.entries()) {
        if (fid !== targetFrameId) {
          this._entityLastFrameMap.delete(k);
        }
      }
    }

    const t0 = this._now();
    const result = fn(dtSec, context, targetFrameId);
    const durationMs = Math.max(0, this._now() - t0);
    this._frameSpentMs += durationMs;

    return {
      executed: true,
      skippedDuplicate: false,
      id: key,
      frameId: targetFrameId,
      durationMs,
      result,
    };
  }

  /**
   * Run a full scheduled world simulation frame:
   *   Phase 1: Execute 100% of due critical systems (NEVER dropped or deferred).
   *   Phase 2: Drain starved (ageFrames >= maxAgeFrames) and top aged tasks from DeferredTaskQueue.
   *   Phase 3: Run due non-critical systems in priority order while within frameBudgetMs;
   *            push overflow non-critical tasks into DeferredTaskQueue.
   *   Phase 4: Use any remaining frame budget to drain additional queued deferred tasks.
   *
   * @param {number | string | null} frameId
   * @param {number} [dtSec=0.016]
   * @param {any} [context=null]
   */
  runFrame(frameId, dtSec = 0.016, context = null) {
    const { frameId: fid } = this.beginFrame(frameId, dtSec);
    const safeDt = Math.max(0, Number(dtSec) || 0);
    const forceAll = Boolean(context && typeof context === 'object' && context.forceAllSystems);
    const forceStreaming = Boolean(
      context && typeof context === 'object' && (context.forceStreaming || context.forceAllSystems)
    );

    this._rebuildSortedLists();

    // Phase 1: Critical systems (100% guaranteed execution when due; zero silent drops).
    for (let i = 0; i < this._criticalSorted.length; i++) {
      const sys = this._criticalSorted[i];
      if (!sys.enabled) {
        sys.lastFrameId = fid;
        continue;
      }
      if (sys.lastFrameId === fid) {
        this._handleDuplicateTick(sys.id, sys);
        continue;
      }

      sys.accumulatedDtSec += safeDt;
      const forceDue = forceAll || (sys.fireOnFirstFrame && !sys.hasExecutedOnce);
      if (sys.interval > 0 && !forceDue && sys.accumulatedDtSec + 1e-7 < sys.interval) {
        sys.lastFrameId = fid;
        continue;
      }

      const stepDt = Math.max(safeDt, sys.accumulatedDtSec);
      sys.accumulatedDtSec = 0;
      this._executeSystemCore(sys, fid, stepDt, context, false);
    }

    // Phase 2: Conserve dt on already-queued non-critical systems & drain starved / top aged tasks.
    const topFreshPriority =
      this._nonCriticalSorted.length > 0 ? this._nonCriticalSorted[0].priority : -Infinity;

    for (let i = 0; i < this._nonCriticalSorted.length; i++) {
      const sys = this._nonCriticalSorted[i];
      if (sys.enabled && this.deferredQueue.has(sys.id)) {
        this.deferredQueue.accumulatePendingDt(sys.id, safeDt, context);
      }
    }

    if (this.deferredQueue.size > 0) {
      const remBeforeFresh = Math.max(0, this.frameBudgetMs - this._frameSpentMs);
      this.deferredQueue.drain(remBeforeFresh, fid, context, {
        canExecute: (entry) => {
          const sys = this._systems.get(entry.id);
          if (sys && (!sys.enabled || sys.lastFrameId === fid)) {
            return false;
          }
          // Run starved tasks unconditionally, or aged tasks whose priority now beats fresh tasks.
          return (
            this.deferredQueue.isStarved(entry) ||
            this.deferredQueue.computeEffectivePriority(entry) >= topFreshPriority
          );
        },
      });
    }

    // Phase 3: Fresh due non-critical systems within remaining frameBudgetMs.
    for (let i = 0; i < this._nonCriticalSorted.length; i++) {
      const sys = this._nonCriticalSorted[i];
      if (!sys.enabled) {
        sys.lastFrameId = fid;
        continue;
      }
      if (sys.lastFrameId === fid) {
        // Already executed in Phase 2 (from DeferredTaskQueue) or ticked earlier in this frame.
        continue;
      }
      if (this.deferredQueue.has(sys.id)) {
        // Still waiting in DeferredTaskQueue; mark visited for this frameId so it isn't double-counted.
        sys.lastFrameId = fid;
        continue;
      }

      sys.accumulatedDtSec += safeDt;
      const forceDue =
        forceAll ||
        (forceStreaming && sys.category === 'streaming') ||
        (sys.fireOnFirstFrame && !sys.hasExecutedOnce);

      if (sys.interval > 0 && !forceDue && sys.accumulatedDtSec + 1e-7 < sys.interval) {
        sys.lastFrameId = fid;
        continue;
      }

      const stepDt = Math.max(safeDt, sys.accumulatedDtSec);
      sys.accumulatedDtSec = 0;

      if (this._frameSpentMs < this.frameBudgetMs || forceAll) {
        this._executeSystemCore(sys, fid, stepDt, context, false);
      } else {
        sys.lastFrameId = fid;
        this._enqueueSystemDeferred(sys, fid, stepDt, context);
      }
    }

    // Phase 4: Catch-up drain of any remaining deferred tasks if frame budget still permits.
    if (this.deferredQueue.size > 0 && this._frameSpentMs < this.frameBudgetMs) {
      const leftoverMs = Math.max(0, this.frameBudgetMs - this._frameSpentMs);
      this.deferredQueue.drain(leftoverMs, fid, context, {
        minStarvedPerFrame: 0,
        canExecute: (entry) => {
          const sys = this._systems.get(entry.id);
          return !sys || (sys.enabled && sys.lastFrameId !== fid);
        },
      });
    }

    this._totalFramesRun += 1;
    this._lastFrameSpentMs = this._frameSpentMs;
    this._lastFrameExecutedCount = this._frameExecutedIds.length;
    this._lastFrameDeferredCount = this._frameDeferredIds.length;
    if (this._frameSpentMs > this.frameBudgetMs) {
      this._budgetOverrunFrames += 1;
    }

    return {
      frameId: fid,
      spentMs: this._frameSpentMs,
      budgetMs: this.frameBudgetMs,
      executedIds: [...this._frameExecutedIds],
      deferredIds: [...this._frameDeferredIds],
      pendingDeferredCount: this.deferredQueue.size,
    };
  }

  getMetrics() {
    const systems = {};
    for (const [id, sys] of this._systems.entries()) {
      systems[id] = {
        id: sys.id,
        category: sys.category,
        enabled: sys.enabled,
        critical: sys.critical,
        priority: sys.priority,
        interval: sys.interval,
        budgetMs: sys.budgetMs,
        lastFrameId: sys.lastFrameId,
        runCount: sys.runCount,
        lastDurationMs: sys.lastDurationMs,
        ewmaDurationMs: sys.ewmaDurationMs,
        maxDurationMs: sys.maxDurationMs,
        totalDurationMs: sys.totalDurationMs,
        overBudgetCount: sys.overBudgetCount,
        deferredCount: sys.deferredCount,
        duplicateDetectedCount: sys.duplicateDetectedCount,
        duplicateSkippedCount: sys.duplicateSkippedCount,
      };
    }

    return {
      frameBudgetMs: this.frameBudgetMs,
      strictMode: this.strictMode,
      currentFrameId: this._activeFrameId,
      registeredSystemCount: this._systems.size,
      totalFramesRun: this._totalFramesRun,
      lastFrameSpentMs: this._lastFrameSpentMs,
      lastFrameExecutedCount: this._lastFrameExecutedCount,
      lastFrameDeferredCount: this._lastFrameDeferredCount,
      duplicateDetectedCount: this._duplicateDetectedCount,
      duplicateSkippedCount: this._duplicateSkippedCount,
      criticalExecutedCount: this._criticalExecutedCount,
      nonCriticalExecutedCount: this._nonCriticalExecutedCount,
      deferredCount: this._totalDeferredCount,
      budgetOverrunFrames: this._budgetOverrunFrames,
      systems,
      deferredQueue: this.deferredQueue.getMetrics(),
    };
  }

  get systemCount() { return this._systems.size; }
  get disposed() { return this._disposed; }

  dispose() {
    this.deferredQueue.dispose();
    this._systems.clear();
    this._criticalSorted.length = 0;
    this._nonCriticalSorted.length = 0;
    this._entityLastFrameMap.clear();
    this._activeFrameId = null;
    this._disposed = true;
  }
}

export default WorldTickScheduler;
