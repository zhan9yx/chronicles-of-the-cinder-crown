/**
 * @file src/simulation/DeferredTaskQueue.js
 * WP-01-05 Non-Critical Frame-Budget Overflow Queue with Aging Priority & Anti-Starvation.
 *
 * Design invariants:
 * - Accepts ONLY non-critical tasks (critical !== true). Critical tasks (near-field
 *   physics, economic transactions, quest rewards, combat adjudication) are strictly
 *   rejected if passed to enqueue() so they can never be deferred or silently dropped.
 * - Coalesces repeated deferrals of the same task id by accumulating dtSec and preserving
 *   its waiting ageFrames counter.
 * - Increments ageFrames once per new frameId, boosting effectivePriority =
 *   basePriority + ageFrames * agingWeight.
 * - Guarantees zero starvation: once ageFrames >= maxAgeFrames, at least
 *   minStarvedPerFrame starved tasks are force-drained on the next drain() pass.
 */

export const DEFAULT_AGING_WEIGHT = 1.5;
export const DEFAULT_MAX_AGE_FRAMES = 8;
export const DEFAULT_MAX_ACCUMULATED_DT_SEC = 0.5;
export const DEFAULT_MIN_STARVED_PER_FRAME = 1;

function defaultNow() {
  return typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();
}

export class DeferredTaskQueue {
  /**
   * @param {{
   *   agingWeight?: number,
   *   maxAgeFrames?: number,
   *   maxAccumulatedDtSec?: number,
   *   minStarvedPerFrame?: number,
   *   now?: () => number,
   * }} [options]
   */
  constructor(options = {}) {
    const rawAging = Number(options.agingWeight);
    this.agingWeight = Number.isFinite(rawAging) && rawAging > 0 ? rawAging : DEFAULT_AGING_WEIGHT;

    const rawMaxAge = Number(options.maxAgeFrames);
    this.maxAgeFrames =
      Number.isInteger(rawMaxAge) && rawMaxAge >= 1 ? rawMaxAge : DEFAULT_MAX_AGE_FRAMES;

    const rawMaxDt = Number(options.maxAccumulatedDtSec);
    this.maxAccumulatedDtSec =
      Number.isFinite(rawMaxDt) && rawMaxDt > 0 ? rawMaxDt : DEFAULT_MAX_ACCUMULATED_DT_SEC;

    const rawMinStarved = Number(options.minStarvedPerFrame);
    this.minStarvedPerFrame =
      Number.isInteger(rawMinStarved) && rawMinStarved >= 0
        ? rawMinStarved
        : DEFAULT_MIN_STARVED_PER_FRAME;

    this._now = typeof options.now === 'function' ? options.now : defaultNow;

    /** @type {Array<object>} */
    this._entries = [];
    /** @type {Map<string, object>} */
    this._entriesById = new Map();
    this._seq = 0;
    this._disposed = false;

    // Telemetry counters
    this._totalEnqueued = 0;
    this._totalCoalesced = 0;
    this._totalExecuted = 0;
    this._totalStarvationForced = 0;
    this._maxObservedAgeFrames = 0;
    this._lastDrainSpentMs = 0;
  }

  /** @returns {number} Number of currently pending deferred tasks. */
  get size() {
    return this._entries.length;
  }

  /**
   * @param {string} id
   * @returns {boolean}
   */
  has(id) {
    return this._entriesById.has(id);
  }

  /**
   * @param {string} id
   * @returns {object | null}
   */
  get(id) {
    return this._entriesById.get(id) || null;
  }

  /**
   * Compute current aged priority of a queued entry.
   * @param {object} entry
   * @returns {number}
   */
  computeEffectivePriority(entry) {
    if (!entry) return -Infinity;
    const weight = Number.isFinite(entry.agingWeight) ? entry.agingWeight : this.agingWeight;
    return entry.basePriority + entry.ageFrames * weight;
  }

  /**
   * Determine whether an entry has reached its anti-starvation ceiling.
   * @param {object} entry
   * @returns {boolean}
   */
  isStarved(entry) {
    if (!entry) return false;
    const limit = Number.isInteger(entry.maxAgeFrames) ? entry.maxAgeFrames : this.maxAgeFrames;
    return entry.ageFrames >= limit;
  }

  /**
   * Enqueue or coalesce a non-critical deferred task.
   * Throws immediately if critical === true to uphold the zero-drop critical redline.
   *
   * @param {{
   *   id: string,
   *   run: (dtSec: number, context: any, meta: object) => any,
   *   priority?: number,
   *   critical?: boolean,
   *   dtSec?: number,
   *   frameId?: number | string | null,
   *   context?: any,
   *   agingWeight?: number,
   *   maxAgeFrames?: number,
   *   maxAccumulatedDtSec?: number,
   *   estimatedCostMs?: number,
   * }} spec
   */
  enqueue(spec) {
    if (!spec || typeof spec !== 'object') {
      throw new Error('DeferredTaskQueue.enqueue requires a task specification object');
    }
    const id = typeof spec.id === 'string' ? spec.id.trim() : '';
    if (!id) {
      throw new Error('DeferredTaskQueue.enqueue requires a non-empty string id');
    }
    if (spec.critical === true) {
      throw new Error(`Critical task cannot be deferred: ${id}`);
    }
    if (typeof spec.run !== 'function') {
      throw new Error(`DeferredTaskQueue.enqueue requires a run function for task "${id}"`);
    }

    const addDt = Math.max(0, Number(spec.dtSec) || 0);
    const maxDt =
      Number.isFinite(Number(spec.maxAccumulatedDtSec)) && Number(spec.maxAccumulatedDtSec) > 0
        ? Number(spec.maxAccumulatedDtSec)
        : this.maxAccumulatedDtSec;
    const prio = Number.isFinite(Number(spec.priority)) ? Number(spec.priority) : 0;
    const frameId = spec.frameId !== undefined ? spec.frameId : null;

    const existing = this._entriesById.get(id);
    if (existing) {
      existing.accumulatedDtSec = Math.min(maxDt, existing.accumulatedDtSec + addDt);
      existing.basePriority = Math.max(existing.basePriority, prio);
      existing.run = spec.run;
      if (spec.context !== undefined) {
        existing.context = spec.context;
      }
      if (Number.isFinite(Number(spec.estimatedCostMs)) && Number(spec.estimatedCostMs) >= 0) {
        existing.estimatedCostMs = Number(spec.estimatedCostMs);
      }
      existing.deferralCount += 1;
      existing.lastDeferredFrameId = frameId;
      this._totalCoalesced += 1;
      return existing;
    }

    const entry = {
      id,
      basePriority: prio,
      agingWeight:
        Number.isFinite(Number(spec.agingWeight)) && Number(spec.agingWeight) > 0
          ? Number(spec.agingWeight)
          : this.agingWeight,
      maxAgeFrames:
        Number.isInteger(spec.maxAgeFrames) && spec.maxAgeFrames >= 1
          ? spec.maxAgeFrames
          : this.maxAgeFrames,
      ageFrames: 0,
      deferralCount: 1,
      enqueuedFrameId: frameId,
      lastAgedFrameId: frameId,
      lastDeferredFrameId: frameId,
      accumulatedDtSec: Math.min(maxDt, addDt),
      maxAccumulatedDtSec: maxDt,
      estimatedCostMs:
        Number.isFinite(Number(spec.estimatedCostMs)) && Number(spec.estimatedCostMs) >= 0
          ? Number(spec.estimatedCostMs)
          : 0,
      context: spec.context !== undefined ? spec.context : null,
      run: spec.run,
      seq: ++this._seq,
    };

    this._entries.push(entry);
    this._entriesById.set(id, entry);
    this._totalEnqueued += 1;
    return entry;
  }

  /**
   * Accumulate extra delta time into an already-pending task without re-creating it.
   * @param {string} id
   * @param {number} dtSec
   * @param {any} [context]
   * @returns {boolean}
   */
  accumulatePendingDt(id, dtSec, context) {
    const entry = this._entriesById.get(id);
    if (!entry) return false;
    const addDt = Math.max(0, Number(dtSec) || 0);
    entry.accumulatedDtSec = Math.min(entry.maxAccumulatedDtSec, entry.accumulatedDtSec + addDt);
    if (context !== undefined) {
      entry.context = context;
    }
    return true;
  }

  /**
   * Advance waiting age by 1 frame for all tasks enqueued prior to frameId.
   * Idempotent within the same frameId.
   *
   * @param {number | string} frameId
   */
  agePendingTasks(frameId) {
    for (let i = 0; i < this._entries.length; i++) {
      const entry = this._entries[i];
      if (entry.enqueuedFrameId === frameId || entry.lastAgedFrameId === frameId) {
        continue;
      }
      entry.ageFrames += 1;
      entry.lastAgedFrameId = frameId;
      if (entry.ageFrames > this._maxObservedAgeFrames) {
        this._maxObservedAgeFrames = entry.ageFrames;
      }
    }
  }

  /**
   * Remove a task by id without executing it.
   * @param {string} id
   * @returns {object | null}
   */
  remove(id) {
    const entry = this._entriesById.get(id);
    if (!entry) return null;
    this._entriesById.delete(id);
    const idx = this._entries.indexOf(entry);
    if (idx !== -1) {
      this._entries.splice(idx, 1);
    }
    return entry;
  }

  /**
   * Inspect the highest-priority runnable task without removing it.
   * Starved tasks (ageFrames >= maxAgeFrames) strictly precede non-starved tasks.
   *
   * @param {((entry: object) => boolean) | null} [canExecute=null]
   * @returns {object | null}
   */
  peekNext(canExecute = null) {
    let best = null;
    let bestStarved = false;
    let bestEffPrio = -Infinity;

    for (let i = 0; i < this._entries.length; i++) {
      const cand = this._entries[i];
      if (canExecute && !canExecute(cand)) continue;

      const candStarved = this.isStarved(cand);
      const candEffPrio = this.computeEffectivePriority(cand);

      if (!best) {
        best = cand;
        bestStarved = candStarved;
        bestEffPrio = candEffPrio;
        continue;
      }

      if (candStarved !== bestStarved) {
        if (candStarved) {
          best = cand;
          bestStarved = true;
          bestEffPrio = candEffPrio;
        }
        continue;
      }

      if (candEffPrio > bestEffPrio + 1e-9) {
        best = cand;
        bestEffPrio = candEffPrio;
      } else if (Math.abs(candEffPrio - bestEffPrio) <= 1e-9) {
        if (cand.ageFrames > best.ageFrames || (cand.ageFrames === best.ageFrames && cand.seq < best.seq)) {
          best = cand;
          bestEffPrio = candEffPrio;
        }
      }
    }

    return best;
  }

  /**
   * Drain queued deferred tasks in aged-priority order within budgetMs.
   * Enforces anti-starvation by guaranteeing up to minStarvedPerFrame starved tasks
   * execute even when budgetMs is exhausted.
   *
   * @param {number} budgetMs
   * @param {number | string | null} frameId
   * @param {any} [sharedContext=null]
   * @param {{
   *   minStarvedPerFrame?: number,
   *   canExecute?: ((entry: object) => boolean) | null,
   *   maxTasks?: number,
   * }} [options]
   */
  drain(budgetMs, frameId = null, sharedContext = null, options = {}) {
    const startMs = this._now();
    const safeBudgetMs = Math.max(0, Number(budgetMs) || 0);
    const minStarved =
      Number.isInteger(options.minStarvedPerFrame) && options.minStarvedPerFrame >= 0
        ? options.minStarvedPerFrame
        : this.minStarvedPerFrame;
    const canExecute = typeof options.canExecute === 'function' ? options.canExecute : null;
    const maxTasks =
      Number.isInteger(options.maxTasks) && options.maxTasks >= 1 ? options.maxTasks : Infinity;

    const executedIds = [];
    let executedCount = 0;
    let forcedStarvedCount = 0;

    while (this._entries.length > 0 && executedCount < maxTasks) {
      const next = this.peekNext(canExecute);
      if (!next) break;

      const elapsedSoFar = this._now() - startMs;
      const starved = this.isStarved(next);
      const forceForStarvation = starved && forcedStarvedCount < minStarved;

      if (!forceForStarvation && elapsedSoFar >= safeBudgetMs) {
        break;
      }

      if (starved && elapsedSoFar >= safeBudgetMs) {
        this._totalStarvationForced += 1;
      }
      if (starved) {
        forcedStarvedCount += 1;
      }

      this.remove(next.id);
      const effectivePrio = this.computeEffectivePriority(next);
      const ctx = next.context !== null && next.context !== undefined ? next.context : sharedContext;

      next.run(next.accumulatedDtSec, ctx, {
        id: next.id,
        frameId,
        ageFrames: next.ageFrames,
        deferralCount: next.deferralCount,
        effectivePriority: effectivePrio,
        starved,
      });

      executedIds.push(next.id);
      executedCount += 1;
      this._totalExecuted += 1;
    }

    const spentMs = Math.max(0, this._now() - startMs);
    this._lastDrainSpentMs = spentMs;

    return {
      executedCount,
      executedIds,
      spentMs,
      remainingCount: this._entries.length,
      forcedStarvedCount,
    };
  }

  /**
   * Return an ordered snapshot of all pending entries for diagnostics and tests.
   */
  getSnapshot() {
    return this._entries
      .map((e) => ({
        id: e.id,
        basePriority: e.basePriority,
        effectivePriority: this.computeEffectivePriority(e),
        ageFrames: e.ageFrames,
        maxAgeFrames: e.maxAgeFrames,
        starved: this.isStarved(e),
        deferralCount: e.deferralCount,
        accumulatedDtSec: e.accumulatedDtSec,
        enqueuedFrameId: e.enqueuedFrameId,
        lastDeferredFrameId: e.lastDeferredFrameId,
      }))
      .sort((a, b) => {
        if (a.starved !== b.starved) return a.starved ? -1 : 1;
        return b.effectivePriority - a.effectivePriority;
      });
  }

  getMetrics() {
    return {
      pendingCount: this._entries.length,
      totalEnqueued: this._totalEnqueued,
      totalCoalesced: this._totalCoalesced,
      totalExecuted: this._totalExecuted,
      totalStarvationForced: this._totalStarvationForced,
      maxObservedAgeFrames: this._maxObservedAgeFrames,
      lastDrainSpentMs: this._lastDrainSpentMs,
    };
  }

  clear() {
    this._entries.length = 0;
    this._entriesById.clear();
  }

  dispose() {
    this.clear();
    this._disposed = true;
  }
}

export default DeferredTaskQueue;
