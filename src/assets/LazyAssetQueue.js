/**
 * @file src/assets/LazyAssetQueue.js
 * WP-01-07 Frame-sliced, priority-preempting, deduplicating lazy asset loading queue
 * implementing LazyAssetQueueContract from src/contracts/Assets.d.ts.
 *
 * Guarantees:
 * - Four strict priority tiers: 'critical' > 'high' > 'normal' > 'idle' (FIFO within tier).
 * - In-flight & queued key deduplication: N concurrent enqueue(key, ...) calls invoke
 *   loader(signal) at most once and automatically promote priority when a higher-priority
 *   caller joins.
 * - Optional bounded LRU result cache to avoid redundant PNG/WebP/Canvas decoding.
 * - Bounded concurrency (default maxConcurrency = 4) combined with per-slice CPU frame
 *   budgeting (default frameBudgetMs = 2.0ms) that yields the macrotask event loop once
 *   budget is reached, preventing >50ms synchronous batch Long Tasks.
 * - Single-key cancel(key), panel/group cancelByOwner(ownerId), and cancelAll() wired to
 *   AbortController.abort() and structured ASSET_LOAD_CANCELLED errors (or silent
 *   prefetch reclamation when silentCancel is enabled).
 */

export const ASSET_LOAD_PRIORITIES = Object.freeze([
  'critical',
  'high',
  'normal',
  'idle',
]);

export const ASSET_PRIORITY_RANK = Object.freeze({
  critical: 0,
  high: 1,
  normal: 2,
  idle: 3,
});

export const ASSET_LOAD_CANCELLED_CODE = 'ASSET_LOAD_CANCELLED';
export const ASSET_QUEUE_DISPOSED_CODE = 'ASSET_QUEUE_DISPOSED';

export class AssetLoadCancelledError extends Error {
  /**
   * @param {string} key
   * @param {string} [reason='Asset load cancelled']
   */
  constructor(key, reason = 'Asset load cancelled') {
    super(`${reason} (key="${key}")`);
    this.name = 'AssetLoadCancelledError';
    this.code = ASSET_LOAD_CANCELLED_CODE;
    this.key = key;
    this.reason = reason;
    this.aborted = true;
  }
}

/**
 * Checks whether an error represents an intentional asset queue cancellation.
 * @param {unknown} err
 * @returns {boolean}
 */
export function isAssetLoadCancelledError(err) {
  return Boolean(
    err &&
      typeof err === 'object' &&
      (err.code === ASSET_LOAD_CANCELLED_CODE || err instanceof AssetLoadCancelledError)
  );
}

function defaultNow() {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    return performance.now();
  }
  return Date.now();
}

function defaultScheduleNextSlice(callback, useAnimationFrame = false) {
  if (
    useAnimationFrame &&
    typeof requestAnimationFrame === 'function' &&
    typeof cancelAnimationFrame === 'function' &&
    (typeof document === 'undefined' || document.visibilityState !== 'hidden')
  ) {
    const rafId = requestAnimationFrame(() => {
      callback();
    });
    return () => {
      cancelAnimationFrame(rafId);
    };
  }
  const timerId = setTimeout(callback, 0);
  return () => {
    clearTimeout(timerId);
  };
}

function normalizePriority(priority) {
  const candidate = priority === undefined ? 'normal' : priority;
  if (typeof candidate !== 'string' || !(candidate in ASSET_PRIORITY_RANK)) {
    throw new RangeError(
      `Invalid AssetLoadPriority ${JSON.stringify(priority)}; expected one of ${ASSET_LOAD_PRIORITIES.join(', ')}`
    );
  }
  return candidate;
}

function normalizeKey(key) {
  if (typeof key !== 'string' || key.trim().length === 0) {
    throw new TypeError(`LazyAssetQueue key must be a non-empty string, received ${JSON.stringify(key)}`);
  }
  return key;
}

export class LazyAssetQueue {
  /**
   * @param {object} [options]
   * @param {number} [options.maxConcurrency=4]
   * @param {number} [options.frameBudgetMs=2.0]
   * @param {number} [options.cacheCapacity=512]
   * @param {boolean} [options.useAnimationFrame=false]
   * @param {() => number} [options.now]
   * @param {(cb: () => void) => (() => void) | void} [options.scheduleNextSlice]
   * @param {{ onDispose?: (cb: () => void) => (() => void) | void } | null} [options.resourceScope=null]
   */
  constructor(options = {}) {
    const maxConcurrency =
      options.maxConcurrency === undefined ? 4 : Math.floor(Number(options.maxConcurrency));
    if (!Number.isInteger(maxConcurrency) || maxConcurrency < 1) {
      throw new RangeError(
        `LazyAssetQueue maxConcurrency must be an integer >= 1, received ${JSON.stringify(options.maxConcurrency)}`
      );
    }

    const frameBudgetMs =
      options.frameBudgetMs === undefined ? 2.0 : Number(options.frameBudgetMs);
    if (!Number.isFinite(frameBudgetMs) || frameBudgetMs <= 0) {
      throw new RangeError(
        `LazyAssetQueue frameBudgetMs must be a positive finite number, received ${JSON.stringify(options.frameBudgetMs)}`
      );
    }

    const cacheCapacity =
      options.cacheCapacity === undefined ? 512 : Math.floor(Number(options.cacheCapacity));
    if (!Number.isInteger(cacheCapacity) || cacheCapacity < 0) {
      throw new RangeError(
        `LazyAssetQueue cacheCapacity must be an integer >= 0, received ${JSON.stringify(options.cacheCapacity)}`
      );
    }

    this._maxConcurrency = maxConcurrency;
    this._frameBudgetMs = frameBudgetMs;
    this._cacheCapacity = cacheCapacity;
    this._useAnimationFrame = Boolean(options.useAnimationFrame);
    this._now = typeof options.now === 'function' ? options.now : defaultNow;
    this._customScheduler =
      typeof options.scheduleNextSlice === 'function' ? options.scheduleNextSlice : null;

    /** @type {Record<string, Map<string, object>>} */
    this._buckets = {
      critical: new Map(),
      high: new Map(),
      normal: new Map(),
      idle: new Map(),
    };

    /** @type {Map<string, object>} key -> queued entry */
    this._queuedEntries = new Map();
    /** @type {Map<string, object>} key -> active (in-flight) entry */
    this._activeEntries = new Map();
    /** @type {Map<string, unknown>} key -> cached resolved value (LRU ordered) */
    this._cache = new Map();

    this._macroTimerCancel = null;
    this._activeSliceStart = null;
    this._sliceBudgetExhausted = false;
    this._sliceDispatchedCount = 0;
    this._inPump = false;
    this._disposed = false;
    this._detachScopeDispose = null;

    this._stats = {
      enqueued: 0,
      started: 0,
      completed: 0,
      failed: 0,
      cancelled: 0,
      dedupHits: 0,
      cacheHits: 0,
      promoted: 0,
      demoted: 0,
      slicesExecuted: 0,
      slicesYielded: 0,
      maxSingleSliceMs: 0,
      lastSliceMs: 0,
    };

    if (options.resourceScope && typeof options.resourceScope.onDispose === 'function') {
      const detach = options.resourceScope.onDispose(() => {
        this.dispose();
      });
      this._detachScopeDispose = typeof detach === 'function' ? detach : null;
    }
  }

  get disposed() {
    return this._disposed;
  }

  get maxConcurrency() {
    return this._maxConcurrency;
  }

  get frameBudgetMs() {
    return this._frameBudgetMs;
  }

  get cacheCapacity() {
    return this._cacheCapacity;
  }

  /**
   * Enqueues or deduplicates an asynchronous asset load task.
   *
   * @template T
   * @param {string} key
   * @param {(signal: AbortSignal) => Promise<T> | T} loader
   * @param {'critical' | 'high' | 'normal' | 'idle' | object} [priorityOrOptions='normal']
   * @param {object} [extraOptions]
   * @param {string | null} [extraOptions.ownerId=null]
   * @param {boolean} [extraOptions.silentCancel=false]
   * @param {boolean} [extraOptions.bypassCache=false]
   * @param {unknown} [extraOptions.cancelValue=undefined]
   * @returns {Promise<T>}
   */
  enqueue(key, loader, priorityOrOptions = 'normal', extraOptions = {}) {
    if (this._disposed) {
      const disposedErr = new Error(`LazyAssetQueue is disposed (cannot enqueue "${String(key)}")`);
      disposedErr.code = ASSET_QUEUE_DISPOSED_CODE;
      return Promise.reject(disposedErr);
    }

    let normalizedKey;
    let priority;
    let opts;
    try {
      normalizedKey = normalizeKey(key);
      if (typeof loader !== 'function') {
        throw new TypeError('LazyAssetQueue loader must be a function receiving (signal: AbortSignal)');
      }
      if (priorityOrOptions !== null && typeof priorityOrOptions === 'object') {
        opts = priorityOrOptions;
        priority = normalizePriority(opts.priority);
      } else {
        opts = extraOptions && typeof extraOptions === 'object' ? extraOptions : {};
        priority = normalizePriority(priorityOrOptions);
      }
    } catch (validationErr) {
      return Promise.reject(validationErr);
    }

    const ownerId =
      typeof opts.ownerId === 'string' && opts.ownerId.trim().length > 0 ? opts.ownerId : null;
    const silentCancel = Boolean(opts.silentCancel);
    const bypassCache = Boolean(opts.bypassCache);
    const cancelValue = opts.cancelValue;
    const priorityRank = ASSET_PRIORITY_RANK[priority];

    this._stats.enqueued += 1;

    // 1. Check LRU result cache first
    if (!bypassCache && this._cacheCapacity > 0 && this._cache.has(normalizedKey)) {
      const cached = this._cache.get(normalizedKey);
      this._cache.delete(normalizedKey);
      this._cache.set(normalizedKey, cached);
      this._stats.cacheHits += 1;
      return Promise.resolve(cached);
    }

    // 2. Deduplicate against active in-flight entry
    const existingActive = this._activeEntries.get(normalizedKey);
    if (existingActive) {
      this._stats.dedupHits += 1;
      return new Promise((resolve, reject) => {
        existingActive.waiters.add({
          resolve,
          reject,
          ownerId,
          silentCancel,
          cancelValue,
          priority,
          priorityRank,
        });
      });
    }

    // 3. Deduplicate against queued (not-yet-started) entry & promote priority if needed
    const existingQueued = this._queuedEntries.get(normalizedKey);
    if (existingQueued) {
      this._stats.dedupHits += 1;
      const promise = new Promise((resolve, reject) => {
        existingQueued.waiters.add({
          resolve,
          reject,
          ownerId,
          silentCancel,
          cancelValue,
          priority,
          priorityRank,
        });
      });
      if (priorityRank < existingQueued.priorityRank) {
        this._moveQueuedEntryPriority(existingQueued, priority, true);
      }
      this._ensureSliceScheduled();
      return promise;
    }

    // 4. Create new queued entry
    const abortController = new AbortController();
    const waiters = new Set();
    const entry = {
      key: normalizedKey,
      loader,
      priority,
      priorityRank,
      bypassCache,
      abortController,
      waiters,
      started: false,
      settled: false,
      cancelled: false,
    };

    const promise = new Promise((resolve, reject) => {
      waiters.add({
        resolve,
        reject,
        ownerId,
        silentCancel,
        cancelValue,
        priority,
        priorityRank,
      });
    });

    this._buckets[priority].set(normalizedKey, entry);
    this._queuedEntries.set(normalizedKey, entry);
    this._ensureSliceScheduled();

    return promise;
  }

  /**
   * Explicitly updates the priority of a not-yet-started queued task (used for
   * viewport scroll promotion/demotion).
   *
   * @param {string} key
   * @param {'critical' | 'high' | 'normal' | 'idle'} nextPriority
   * @param {string | null} [ownerId=null]
   * @returns {boolean} true if a queued entry existed and was updated/matched
   */
  setPriority(key, nextPriority, ownerId = null) {
    if (this._disposed || typeof key !== 'string') return false;
    const normalizedPriority = normalizePriority(nextPriority);
    const nextRank = ASSET_PRIORITY_RANK[normalizedPriority];
    const entry = this._queuedEntries.get(key);
    if (!entry || entry.started || entry.cancelled) {
      return false;
    }

    let updatedAny = false;
    for (const waiter of entry.waiters) {
      if (ownerId === null || waiter.ownerId === ownerId) {
        waiter.priority = normalizedPriority;
        waiter.priorityRank = nextRank;
        updatedAny = true;
      }
    }

    if (!updatedAny && ownerId !== null) {
      return false;
    }

    const targetPriority = this._computeEffectiveWaiterPriority(entry);
    const targetRank = ASSET_PRIORITY_RANK[targetPriority];
    if (targetRank !== entry.priorityRank) {
      const isPromotion = targetRank < entry.priorityRank;
      this._moveQueuedEntryPriority(entry, targetPriority, isPromotion);
    }
    return true;
  }

  /**
   * Cancels a single pending (queued or in-flight) task by key.
   *
   * @param {string} key
   * @param {string} [reason='Asset load cancelled by key']
   * @returns {boolean}
   */
  cancel(key, reason = 'Asset load cancelled by key') {
    if (typeof key !== 'string' || key.length === 0) return false;

    const queued = this._queuedEntries.get(key);
    if (queued) {
      this._buckets[queued.priority].delete(key);
      this._queuedEntries.delete(key);
      this._abortAndSettleCancelledEntry(queued, reason);
      if (this._queuedEntries.size === 0) {
        this._clearMacroSchedule();
      }
      return true;
    }

    const active = this._activeEntries.get(key);
    if (active) {
      this._activeEntries.delete(key);
      this._abortAndSettleCancelledEntry(active, reason);
      if (this._queuedEntries.size > 0 && !this._disposed) {
        this._ensureSliceScheduled();
      }
      return true;
    }

    return false;
  }

  /**
   * Cancels pending tasks belonging to a specific ownerId (e.g. a modal/panel ID).
   * If another owner is concurrently waiting on the same deduplicated key, only the
   * specified owner's waiters are cancelled while the shared load continues for the
   * remaining owner(s).
   *
   * @param {string} ownerId
   * @param {object} [options]
   * @param {boolean} [options.queuedOnly=false]
   * @param {string | null} [options.key=null] Optional single key filter within ownerId
   * @returns {number} Number of owner task bindings cancelled
   */
  cancelByOwner(ownerId, options = {}) {
    if (typeof ownerId !== 'string' || ownerId.trim().length === 0) {
      return 0;
    }
    const queuedOnly = Boolean(options.queuedOnly);
    const singleKey = typeof options.key === 'string' && options.key.length > 0 ? options.key : null;
    const reason = `Asset load cancelled for owner "${ownerId}"`;
    let cancelledBindings = 0;

    const inspectCollection = (map, isQueuedMap) => {
      const entries = singleKey
        ? map.has(singleKey)
          ? [map.get(singleKey)]
          : []
        : Array.from(map.values());

      for (const entry of entries) {
        if (!entry || entry.cancelled || entry.settled) continue;
        const matchingWaiters = [];
        for (const waiter of entry.waiters) {
          if (waiter.ownerId === ownerId) {
            matchingWaiters.push(waiter);
          }
        }
        if (matchingWaiters.length === 0) continue;

        for (const waiter of matchingWaiters) {
          entry.waiters.delete(waiter);
          cancelledBindings += 1;
          this._settleCancelledWaiter(waiter, entry.key, reason);
        }

        if (entry.waiters.size === 0) {
          if (isQueuedMap) {
            this._buckets[entry.priority].delete(entry.key);
            this._queuedEntries.delete(entry.key);
          } else {
            this._activeEntries.delete(entry.key);
          }
          entry.cancelled = true;
          entry.settled = true;
          this._stats.cancelled += 1;
          const cancelErr = new AssetLoadCancelledError(entry.key, reason);
          try {
            entry.abortController.abort(cancelErr);
          } catch (_err) {
            // Ignore secondary listener errors during AbortController.abort
          }
        } else if (isQueuedMap) {
          const effectivePriority = this._computeEffectiveWaiterPriority(entry);
          if (ASSET_PRIORITY_RANK[effectivePriority] !== entry.priorityRank) {
            const isPromotion = ASSET_PRIORITY_RANK[effectivePriority] < entry.priorityRank;
            this._moveQueuedEntryPriority(entry, effectivePriority, isPromotion);
          }
        }
      }
    };

    inspectCollection(this._queuedEntries, true);
    if (!queuedOnly) {
      inspectCollection(this._activeEntries, false);
    }

    if (this._queuedEntries.size === 0) {
      this._clearMacroSchedule();
    } else if (!this._disposed && this._activeEntries.size < this._maxConcurrency) {
      this._ensureSliceScheduled();
    }

    return cancelledBindings;
  }

  /**
   * Cancels all queued and in-flight tasks immediately.
   */
  cancelAll() {
    this._clearMacroSchedule();
    const reason = 'All pending asset loads cancelled';

    const queuedList = Array.from(this._queuedEntries.values());
    for (const p of ASSET_LOAD_PRIORITIES) {
      this._buckets[p].clear();
    }
    this._queuedEntries.clear();

    const activeList = Array.from(this._activeEntries.values());
    this._activeEntries.clear();

    for (const entry of queuedList) {
      this._abortAndSettleCancelledEntry(entry, reason);
    }
    for (const entry of activeList) {
      this._abortAndSettleCancelledEntry(entry, reason);
    }
  }

  /**
   * Returns total count of pending tasks (queued + currently active in-flight).
   * @returns {number}
   */
  getPendingCount() {
    return this._queuedEntries.size + this._activeEntries.size;
  }

  /**
   * Returns count of tasks waiting in priority queues (not yet started).
   * @returns {number}
   */
  getQueuedCount() {
    return this._queuedEntries.size;
  }

  /**
   * Returns count of tasks currently in-flight.
   * @returns {number}
   */
  getActiveCount() {
    return this._activeEntries.size;
  }

  /**
   * Checks if a key is either queued or in-flight.
   * @param {string} key
   * @returns {boolean}
   */
  isPending(key) {
    return this._queuedEntries.has(key) || this._activeEntries.has(key);
  }

  /**
   * Checks if a key is waiting in a priority queue (unstarted).
   * @param {string} key
   * @returns {boolean}
   */
  isQueued(key) {
    return this._queuedEntries.has(key);
  }

  /**
   * Checks if a key is currently executing in-flight.
   * @param {string} key
   * @returns {boolean}
   */
  isActive(key) {
    return this._activeEntries.has(key);
  }

  /**
   * Returns the current priority of a pending key, or null if not pending.
   * @param {string} key
   * @returns {'critical' | 'high' | 'normal' | 'idle' | null}
   */
  getPriority(key) {
    const queued = this._queuedEntries.get(key);
    if (queued) return queued.priority;
    const active = this._activeEntries.get(key);
    if (active) return active.priority;
    return null;
  }

  /**
   * Checks whether a resolved asset result is currently stored in the LRU cache.
   * @param {string} key
   * @returns {boolean}
   */
  hasCached(key) {
    return this._cacheCapacity > 0 && this._cache.has(key);
  }

  /**
   * Reads a cached value (refreshing LRU recency) or returns undefined.
   * @param {string} key
   * @returns {unknown}
   */
  getCached(key) {
    if (this._cacheCapacity <= 0 || !this._cache.has(key)) {
      return undefined;
    }
    const val = this._cache.get(key);
    this._cache.delete(key);
    this._cache.set(key, val);
    return val;
  }

  /**
   * Removes a single key from the LRU result cache.
   * @param {string} key
   * @returns {boolean}
   */
  invalidate(key) {
    return this._cache.delete(key);
  }

  /**
   * Clears all cached results.
   */
  clearCache() {
    this._cache.clear();
  }

  /**
   * Returns an immutable telemetry snapshot of queue counters and priority depths.
   */
  getStats() {
    return Object.freeze({
      enqueued: this._stats.enqueued,
      started: this._stats.started,
      completed: this._stats.completed,
      failed: this._stats.failed,
      cancelled: this._stats.cancelled,
      dedupHits: this._stats.dedupHits,
      cacheHits: this._stats.cacheHits,
      promoted: this._stats.promoted,
      demoted: this._stats.demoted,
      slicesExecuted: this._stats.slicesExecuted,
      slicesYielded: this._stats.slicesYielded,
      maxSingleSliceMs: this._stats.maxSingleSliceMs,
      lastSliceMs: this._stats.lastSliceMs,
      pendingCount: this.getPendingCount(),
      queuedCount: this._queuedEntries.size,
      activeCount: this._activeEntries.size,
      cacheSize: this._cache.size,
      queuedByPriority: Object.freeze({
        critical: this._buckets.critical.size,
        high: this._buckets.high.size,
        normal: this._buckets.normal.size,
        idle: this._buckets.idle.size,
      }),
      disposed: this._disposed,
    });
  }

  /**
   * Deterministic teardown: cancels all pending loads, clears timers and LRU cache.
   */
  dispose() {
    if (this._disposed) return;
    this.cancelAll();
    this._cache.clear();
    this._disposed = true;
    if (this._detachScopeDispose) {
      const detach = this._detachScopeDispose;
      this._detachScopeDispose = null;
      try {
        detach();
      } catch (_err) {
        // Ignore scope detach errors during disposal
      }
    }
  }

  _computeEffectiveWaiterPriority(entry) {
    let bestPriority = 'idle';
    let bestRank = ASSET_PRIORITY_RANK.idle;
    for (const waiter of entry.waiters) {
      if (waiter.priorityRank < bestRank) {
        bestRank = waiter.priorityRank;
        bestPriority = waiter.priority;
      }
    }
    return bestPriority;
  }

  _moveQueuedEntryPriority(entry, nextPriority, isPromotion) {
    if (entry.priority === nextPriority) return;
    this._buckets[entry.priority].delete(entry.key);
    entry.priority = nextPriority;
    entry.priorityRank = ASSET_PRIORITY_RANK[nextPriority];
    this._buckets[nextPriority].set(entry.key, entry);
    if (isPromotion) {
      this._stats.promoted += 1;
    } else {
      this._stats.demoted += 1;
    }
  }

  _settleCancelledWaiter(waiter, key, reason) {
    if (waiter.silentCancel) {
      waiter.resolve(waiter.cancelValue);
    } else {
      waiter.reject(new AssetLoadCancelledError(key, reason));
    }
  }

  _abortAndSettleCancelledEntry(entry, reason) {
    if (entry.cancelled || entry.settled) return;
    entry.cancelled = true;
    entry.settled = true;
    this._stats.cancelled += 1;
    const cancelErr = new AssetLoadCancelledError(entry.key, reason);
    try {
      entry.abortController.abort(cancelErr);
    } catch (_err) {
      // Ignore abort listener exceptions
    }
    const waiters = Array.from(entry.waiters);
    entry.waiters.clear();
    for (const waiter of waiters) {
      this._settleCancelledWaiter(waiter, entry.key, reason);
    }
  }

  _ensureSliceScheduled() {
    if (this._disposed || this._queuedEntries.size === 0 || this._macroTimerCancel !== null) {
      return;
    }
    const runMacro = () => {
      this._onMacroSlice();
    };
    if (this._customScheduler) {
      const maybeCancel = this._customScheduler(runMacro);
      this._macroTimerCancel = typeof maybeCancel === 'function' ? maybeCancel : () => {};
    } else {
      this._macroTimerCancel = defaultScheduleNextSlice(runMacro, this._useAnimationFrame);
    }
  }

  _clearMacroSchedule() {
    if (this._macroTimerCancel !== null) {
      const cancelFn = this._macroTimerCancel;
      this._macroTimerCancel = null;
      try {
        cancelFn();
      } catch (_err) {
        // Ignore scheduler cancellation errors
      }
    }
  }

  _dequeueNextHighestPriority() {
    for (const priority of ASSET_LOAD_PRIORITIES) {
      const bucket = this._buckets[priority];
      if (bucket.size > 0) {
        const firstKey = bucket.keys().next().value;
        const entry = bucket.get(firstKey);
        bucket.delete(firstKey);
        this._queuedEntries.delete(firstKey);
        return entry;
      }
    }
    return null;
  }

  _onMacroSlice() {
    this._macroTimerCancel = null;
    if (this._disposed || this._queuedEntries.size === 0) {
      return;
    }

    this._activeSliceStart = this._now();
    this._sliceBudgetExhausted = false;
    this._sliceDispatchedCount = 0;
    this._stats.slicesExecuted += 1;

    this._pumpCurrentSlice();
  }

  _recordSliceDuration() {
    if (this._activeSliceStart === null) return;
    const elapsed = Math.max(0, this._now() - this._activeSliceStart);
    this._stats.lastSliceMs = elapsed;
    if (elapsed > this._stats.maxSingleSliceMs) {
      this._stats.maxSingleSliceMs = elapsed;
    }
  }

  _pumpCurrentSlice() {
    if (this._inPump || this._disposed || this._sliceBudgetExhausted) {
      return;
    }
    this._inPump = true;
    try {
      while (
        !this._disposed &&
        !this._sliceBudgetExhausted &&
        this._activeEntries.size < this._maxConcurrency &&
        this._queuedEntries.size > 0
      ) {
        if (
          this._sliceDispatchedCount > 0 &&
          this._activeSliceStart !== null &&
          this._now() - this._activeSliceStart >= this._frameBudgetMs
        ) {
          this._sliceBudgetExhausted = true;
          this._stats.slicesYielded += 1;
          this._recordSliceDuration();
          this._ensureSliceScheduled();
          break;
        }

        const entry = this._dequeueNextHighestPriority();
        if (!entry) break;
        if (entry.cancelled) continue;

        this._sliceDispatchedCount += 1;
        this._dispatchEntry(entry);

        if (
          this._activeSliceStart !== null &&
          this._now() - this._activeSliceStart >= this._frameBudgetMs
        ) {
          this._sliceBudgetExhausted = true;
          this._recordSliceDuration();
          if (this._queuedEntries.size > 0 && !this._disposed) {
            this._stats.slicesYielded += 1;
            this._ensureSliceScheduled();
          }
          break;
        }
      }
      this._recordSliceDuration();
    } finally {
      this._inPump = false;
    }
  }

  _dispatchEntry(entry) {
    entry.started = true;
    this._activeEntries.set(entry.key, entry);
    this._stats.started += 1;

    let loaderPromise;
    try {
      loaderPromise = Promise.resolve(entry.loader(entry.abortController.signal));
    } catch (syncErr) {
      loaderPromise = Promise.reject(syncErr);
    }

    loaderPromise.then(
      (value) => {
        this._onEntryResolved(entry, value);
      },
      (err) => {
        this._onEntryRejected(entry, err);
      }
    );
  }

  _storeInLruCache(key, value) {
    if (this._cacheCapacity <= 0 || this._disposed) return;
    if (this._cache.has(key)) {
      this._cache.delete(key);
    }
    this._cache.set(key, value);
    while (this._cache.size > this._cacheCapacity) {
      const oldestKey = this._cache.keys().next().value;
      this._cache.delete(oldestKey);
    }
  }

  _onEntryResolved(entry, value) {
    if (entry.cancelled || entry.settled || this._disposed) {
      return;
    }
    entry.settled = true;
    this._activeEntries.delete(entry.key);
    this._stats.completed += 1;

    if (!entry.bypassCache && value !== undefined) {
      this._storeInLruCache(entry.key, value);
    }

    const waiters = Array.from(entry.waiters);
    entry.waiters.clear();
    for (const waiter of waiters) {
      waiter.resolve(value);
    }

    this._continueAfterSettlement();
  }

  _onEntryRejected(entry, err) {
    if (entry.cancelled || entry.settled || this._disposed) {
      return;
    }
    entry.settled = true;
    this._activeEntries.delete(entry.key);

    if (entry.abortController.signal.aborted || isAssetLoadCancelledError(err)) {
      this._stats.cancelled += 1;
      const reason = err && typeof err.message === 'string' ? err.message : 'Asset load aborted';
      const waiters = Array.from(entry.waiters);
      entry.waiters.clear();
      for (const waiter of waiters) {
        this._settleCancelledWaiter(waiter, entry.key, reason);
      }
    } else {
      this._stats.failed += 1;
      const waiters = Array.from(entry.waiters);
      entry.waiters.clear();
      for (const waiter of waiters) {
        waiter.reject(err);
      }
    }

    this._continueAfterSettlement();
  }

  _continueAfterSettlement() {
    if (this._disposed || this._queuedEntries.size === 0) {
      return;
    }
    if (
      !this._sliceBudgetExhausted &&
      this._activeSliceStart !== null &&
      this._now() - this._activeSliceStart < this._frameBudgetMs
    ) {
      this._pumpCurrentSlice();
    } else {
      this._sliceBudgetExhausted = true;
      this._recordSliceDuration();
      this._ensureSliceScheduled();
    }
  }
}

export function createLazyAssetQueue(options = {}) {
  return new LazyAssetQueue(options);
}

export default LazyAssetQueue;
