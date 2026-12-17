/**
 * @file src/workers/ChunkWorkerPool.js
 * Isomorphic multi-platform Worker pool for deterministic off-main-thread chunk building
 * with strict epoch isolation, dynamic observer priority sorting, and clean thread disposal.
 *
 * Supported backends:
 * - Browser / Tauri WebView: injected ESM `workerFactory` (such as `createWebChunkWorker` in `src/app/WebChunkWorker.js`) or an explicit `workerUrl`
 * - Node.js test & headless runtime: `node:worker_threads` real OS Worker threads
 * - Minimal threadless sandbox: asynchronous time-sliced microtask fallback
 */

import {
  CHUNK_MSG,
  assertStructuredCloneSafe,
  computeChunkPriority,
  createChunkRequest,
  formatChunkKey,
  getDefaultFallbackChunkBuilder,
  validateChunkRequest,
  validateChunkResult,
} from './ChunkBuildProtocol.js';

function clampInt(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

/**
 * Blueprint 1.1 P1-01 concurrency formula: clamp(hardwareConcurrency - 2, 1, 4).
 */
export function computeWorkerPoolSize(hardwareConcurrency) {
  const hc = Number(hardwareConcurrency);
  if (!Number.isFinite(hc) || hc <= 0) {
    return 2;
  }
  return clampInt(Math.floor(hc) - 2, 1, 4);
}

function isNodeRuntime() {
  return (
    typeof process !== 'undefined' &&
    Boolean(process.versions && process.versions.node) &&
    typeof window === 'undefined'
  );
}

let _cachedNodeWorkerModPromise = null;
let _cachedNodeOsModPromise = null;
let _cachedNodeWorkerUrlPromise = null;

function normalizeWorkerUrl(workerUrl) {
  if (workerUrl === undefined || workerUrl === null) {
    return null;
  }
  if (workerUrl instanceof URL) {
    return workerUrl;
  }
  if (typeof workerUrl === 'string' && workerUrl.trim().length > 0) {
    return workerUrl;
  }
  throw new TypeError('[ChunkWorkerPool] workerUrl must be a non-empty string or URL');
}

function loadNodeWorkerThreadsModule() {
  if (!_cachedNodeWorkerModPromise) {
    const spec = 'node:' + 'worker_threads';
    _cachedNodeWorkerModPromise = import(/* @vite-ignore */ spec).catch((err) => {
      _cachedNodeWorkerModPromise = null;
      throw err;
    });
  }
  return _cachedNodeWorkerModPromise;
}

function loadNodeOsModule() {
  if (!_cachedNodeOsModPromise) {
    const spec = 'node:' + 'os';
    _cachedNodeOsModPromise = import(/* @vite-ignore */ spec).catch((err) => {
      _cachedNodeOsModPromise = null;
      throw err;
    });
  }
  return _cachedNodeOsModPromise;
}

function resolveNodeDefaultWorkerUrl() {
  if (!_cachedNodeWorkerUrlPromise) {
    const urlSpec = 'node:' + 'url';
    const pathSpec = 'node:' + 'path';
    _cachedNodeWorkerUrlPromise = Promise.all([
      import(/* @vite-ignore */ urlSpec),
      import(/* @vite-ignore */ pathSpec),
    ])
      .then(([urlMod, pathMod]) => {
        const dir = pathMod.dirname(urlMod.fileURLToPath(import.meta.url));
        return urlMod.pathToFileURL(pathMod.join(dir, 'VoxelChunkWorker.js'));
      })
      .catch((err) => {
        _cachedNodeWorkerUrlPromise = null;
        throw err;
      });
  }
  return _cachedNodeWorkerUrlPromise;
}

async function detectHardwareConcurrency(explicitValue) {
  if (Number.isFinite(explicitValue) && explicitValue > 0) {
    return Math.floor(explicitValue);
  }
  if (typeof globalThis.navigator !== 'undefined' && Number.isFinite(globalThis.navigator.hardwareConcurrency)) {
    return Math.floor(globalThis.navigator.hardwareConcurrency);
  }
  if (isNodeRuntime()) {
    try {
      const osMod = await loadNodeOsModule();
      if (typeof osMod.availableParallelism === 'function') {
        return osMod.availableParallelism();
      }
      const cpus = typeof osMod.cpus === 'function' ? osMod.cpus() : null;
      if (Array.isArray(cpus) && cpus.length > 0) {
        return cpus.length;
      }
    } catch {
      // Fallback below
    }
  }
  return 4;
}

export class ChunkWorkerPool {
  /**
   * @param {object} [options]
   * @param {number} [options.workerCount]
   * @param {number} [options.hardwareConcurrency]
   * @param {string} [options.seed='CINDER-7042-GORGE']
   * @param {number} [options.initialEpoch=0]
   * @param {'auto'|'custom'|'node_threads'|'web_worker'|'microtask'} [options.backend='auto']
   * @param {URL|string|null} [options.workerUrl]
   * @param {(workerIndex: number, workerUrl: URL|string|null) => object} [options.workerFactory]
   * @param {(request: object) => Promise<object>|object} [options.fallbackBuildFn]
   * @param {(result: object, meta: object) => void} [options.onChunkReady]
   * @param {(info: object) => void} [options.onStaleDrop]
   */
  constructor(options = {}) {
    this._explicitWorkerCount =
      Number.isInteger(options.workerCount) && options.workerCount >= 1
        ? clampInt(options.workerCount, 1, 8)
        : null;
    this._hardwareConcurrencyHint = options.hardwareConcurrency;
    this.workerCount = this._explicitWorkerCount ?? computeWorkerPoolSize(options.hardwareConcurrency ?? 4);
    this.maxQueueDepth =
      Number.isInteger(options.maxQueueDepth) && options.maxQueueDepth >= 0
        ? options.maxQueueDepth
        : Infinity;
    this._explicitMaxInFlight =
      Number.isInteger(options.maxInFlight) && options.maxInFlight >= 1
        ? options.maxInFlight
        : null;
    this.maxInFlight =
      this._explicitMaxInFlight !== null
        ? clampInt(this._explicitMaxInFlight, 1, this.workerCount)
        : this.workerCount;
    this._workerFactory = typeof options.workerFactory === 'function' ? options.workerFactory : null;

    this.seed =
      typeof options.seed === 'string' && options.seed.trim().length > 0
        ? options.seed.trim()
        : 'CINDER-7042-GORGE';
    this._epoch =
      Number.isInteger(options.initialEpoch) && options.initialEpoch >= 0 ? options.initialEpoch : 0;

    this.requestedBackend = options.backend || 'auto';
    this.activeBackend = 'uninitialized';
    this.workerUrl = normalizeWorkerUrl(options.workerUrl);
    this._fallbackBuildFn = typeof options.fallbackBuildFn === 'function' ? options.fallbackBuildFn : null;

    this.onChunkReady = typeof options.onChunkReady === 'function' ? options.onChunkReady : null;
    this.onStaleDrop = typeof options.onStaleDrop === 'function' ? options.onStaleDrop : null;

    this._observer = {
      x: 0,
      z: 0,
      spawnX: undefined,
      spawnZ: undefined,
      forwardX: 0,
      forwardZ: 1,
      vx: 0,
      vz: 0,
    };

    this._initPromise = null;
    this._workers = []; // Array of { id, handle, kind, busy, currentTask }
    this._pendingQueue = []; // Sorted descending by priority
    this._pendingByKey = new Map(); // "epoch:key:lod" -> task
    this._inFlightByTaskId = new Map(); // taskId -> task
    this._cancelledEpochs = new Set();
    this._cancelledChunkKeys = new Map(); // key -> cancelledAtEpoch
    this._nextTaskId = 1;
    this.disposed = false;

    this.stats = {
      submitted: 0,
      dispatched: 0,
      completed: 0,
      droppedStaleResults: 0,
      cancelledQueued: 0,
      cancelledInFlight: 0,
      errors: 0,
      epochBumps: 0,
      rejectedQueueFull: 0,
    };
  }

  get epoch() {
    return this._epoch;
  }

  get pendingCount() {
    return this._pendingQueue.length;
  }

  get inFlightCount() {
    return this._inFlightByTaskId.size;
  }

  /**
   * Initializes Worker threads lazily or eagerly and resolves once the pool is ready.
   */
  async init() {
    if (this.disposed) {
      throw new Error('[ChunkWorkerPool] Cannot initialize a disposed pool');
    }
    if (this._initPromise) return this._initPromise;
    this._initPromise = this._initializeBackend().catch((err) => {
      this._initPromise = null;
      this.stats.errors += 1;
      const pending = this._pendingQueue.splice(0, this._pendingQueue.length);
      this._pendingByKey.clear();
      for (let i = 0; i < pending.length; i++) {
        this._rejectTaskError(pending[i], err);
      }
      throw err;
    });
    return this._initPromise;
  }

  async _initializeBackend() {
    const hc = await detectHardwareConcurrency(this._hardwareConcurrencyHint);
    if (this.disposed) return this;
    if (this._explicitWorkerCount === null) {
      this.workerCount = computeWorkerPoolSize(hc);
    }
    this.maxInFlight =
      this._explicitMaxInFlight !== null
        ? clampInt(this._explicitMaxInFlight, 1, this.workerCount)
        : this.workerCount;

    const mode = this.requestedBackend;
    let triedFactory = false;

    if (mode === 'custom' || (mode === 'auto' && this._workerFactory)) {
      triedFactory = true;
      try {
        if (!this._workerFactory) {
          throw new Error('Missing workerFactory');
        }
        this._spawnCustomWorkers(this._workerFactory);
        this.activeBackend = 'custom';
        this._pumpQueue();
        return this;
      } catch (err) {
        if (mode === 'custom') {
          throw new Error(`[ChunkWorkerPool] Failed to initialize requested custom Worker backend: ${err?.message || err}`);
        }
      }
    }

    if (mode === 'microtask') {
      await this._initMicrotaskBackend();
      if (this.disposed) return this;
      this._pumpQueue();
      return this;
    }

    if (mode === 'node_threads' || (mode === 'auto' && isNodeRuntime())) {
      try {
        const wt = await loadNodeWorkerThreadsModule();
        if (this.disposed) return this;
        if (!wt || typeof wt.Worker !== 'function') {
          throw new Error('node:worker_threads Worker constructor is unavailable');
        }
        const workerUrl = this.workerUrl ?? (await resolveNodeDefaultWorkerUrl());
        if (this.disposed) return this;
        this._spawnNodeWorkers(wt.Worker, workerUrl);
        this.activeBackend = 'node_threads';
        this._pumpQueue();
        return this;
      } catch (err) {
        if (mode === 'node_threads') {
          throw new Error(`[ChunkWorkerPool] Failed to initialize requested node:worker_threads backend: ${err?.message || err}`);
        }
      }
    }

    if (
      mode === 'web_worker' ||
      (mode === 'auto' && !triedFactory && this.workerUrl !== null && typeof globalThis.Worker === 'function')
    ) {
      try {
        if (this._workerFactory) {
          this._spawnCustomWorkers(this._workerFactory);
        } else {
          if (typeof globalThis.Worker !== 'function') {
            throw new Error('globalThis.Worker is unavailable');
          }
          if (this.workerUrl === null) {
            throw new Error('Missing explicit workerUrl or workerFactory');
          }
          this._spawnWebWorkers(globalThis.Worker);
        }
        this.activeBackend = 'web_worker';
        this._pumpQueue();
        return this;
      } catch (err) {
        if (mode === 'web_worker') {
          throw new Error(`[ChunkWorkerPool] Failed to initialize requested Web Worker backend: ${err?.message || err}`);
        }
      }
    }

    await this._initMicrotaskBackend();
    if (this.disposed) return this;
    this._pumpQueue();
    return this;
  }

  async _initMicrotaskBackend() {
    if (!this._fallbackBuildFn) {
      const registered = getDefaultFallbackChunkBuilder();
      if (registered) {
        this._fallbackBuildFn = registered;
      } else {
        const workerUrl = this.workerUrl ?? (isNodeRuntime() ? await resolveNodeDefaultWorkerUrl() : null);
        if (this.disposed) return;
        if (!workerUrl) {
          throw new Error(
            '[ChunkWorkerPool] Microtask backend requires fallbackBuildFn, a registered default builder, or an explicit workerUrl'
          );
        }
        const mod = await import(/* @vite-ignore */ String(workerUrl));
        if (this.disposed) return;
        if (typeof mod?.executeChunkRequestDirect !== 'function') {
          throw new TypeError('[ChunkWorkerPool] Worker module must export executeChunkRequestDirect()');
        }
        this._fallbackBuildFn = mod.executeChunkRequestDirect;
      }
    }
    this.activeBackend = 'microtask';
    this._workers = [];
    for (let i = 0; i < this.workerCount; i++) {
      this._workers.push({
        id: i,
        kind: 'microtask',
        handle: null,
        busy: false,
        currentTask: null,
      });
    }
  }

  _spawnNodeWorkers(NodeWorkerClass, workerUrl) {
    const created = [];
    try {
      for (let i = 0; i < this.workerCount; i++) {
        const rawExecArgv = Array.isArray(process.execArgv) ? process.execArgv : [];
        const safeExecArgv = [];
        for (let k = 0; k < rawExecArgv.length; k++) {
          const arg = rawExecArgv[k];
          if (arg === '--input-type' || arg === '-e' || arg === '--eval' || arg === '-p' || arg === '--print') {
            k += 1;
            continue;
          }
          if (arg.startsWith('--input-type=')) continue;
          safeExecArgv.push(arg);
        }
        const handle = new NodeWorkerClass(workerUrl, { execArgv: safeExecArgv });
        const slot = {
          id: i,
          kind: 'node_threads',
          handle,
          busy: false,
          currentTask: null,
        };
        created.push(slot);
        handle.on('message', (msg) => this._handleWorkerMessage(slot, msg));
        handle.on('error', (err) => this._handleWorkerError(slot, err));
      }
    } catch (err) {
      for (let i = 0; i < created.length; i++) {
        this._terminateSlot(created[i]);
      }
      throw err;
    }
    this._workers = created;
  }

  _spawnWebWorkers(WebWorkerClass) {
    const created = [];
    try {
      for (let i = 0; i < this.workerCount; i++) {
        const handle = new WebWorkerClass(this.workerUrl, { type: 'module' });
        if (!handle || typeof handle.postMessage !== 'function') {
          throw new TypeError(`Web Worker constructor(${i}) must return an endpoint with postMessage()`);
        }
        const slot = {
          id: i,
          kind: 'web_worker',
          handle,
          busy: false,
          currentTask: null,
        };
        created.push(slot);
        handle.onmessage = (ev) => this._handleWorkerMessage(slot, ev && typeof ev === 'object' && 'data' in ev ? ev.data : ev);
        handle.onerror = (ev) => this._handleWorkerError(slot, ev?.error || new Error(ev?.message || 'WebWorker error'));
      }
    } catch (err) {
      for (let i = 0; i < created.length; i++) {
        this._terminateSlot(created[i]);
      }
      throw err;
    }
    this._workers = created;
  }

  _spawnCustomWorkers(workerFactory) {
    const created = [];
    try {
      for (let i = 0; i < this.workerCount; i++) {
        const handle = workerFactory(i, this.workerUrl);
        if (!handle || typeof handle.postMessage !== 'function') {
          throw new TypeError(`workerFactory(${i}) must return an endpoint with postMessage()`);
        }
        const slot = {
          id: i,
          kind: 'custom',
          handle,
          busy: false,
          currentTask: null,
          onMessageListener: null,
          onErrorListener: null,
        };
        created.push(slot);
        if (typeof handle.on === 'function') {
          slot.onMessageListener = (msg) => this._handleWorkerMessage(slot, msg);
          slot.onErrorListener = (err) => this._handleWorkerError(slot, err);
          handle.on('message', slot.onMessageListener);
          handle.on('error', slot.onErrorListener);
        } else if (typeof handle.addEventListener === 'function') {
          slot.onMessageListener = (ev) => this._handleWorkerMessage(slot, ev && typeof ev === 'object' && 'data' in ev ? ev.data : ev);
          slot.onErrorListener = (ev) => this._handleWorkerError(slot, ev?.error || new Error(ev?.message || 'Worker error'));
          handle.addEventListener('message', slot.onMessageListener);
          handle.addEventListener('error', slot.onErrorListener);
        } else {
          handle.onmessage = (ev) => this._handleWorkerMessage(slot, ev && typeof ev === 'object' && 'data' in ev ? ev.data : ev);
          handle.onerror = (ev) => this._handleWorkerError(slot, ev?.error || new Error(ev?.message || 'Worker error'));
        }
      }
    } catch (err) {
      for (let i = 0; i < created.length; i++) {
        this._terminateSlot(created[i]);
      }
      throw err;
    }
    this._workers = created;
  }

  _terminateSlot(slot) {
    if (!slot || !slot.handle) return null;
    if (slot.kind === 'node_threads') {
      try {
        if (typeof slot.handle.removeAllListeners === 'function') {
          slot.handle.removeAllListeners('message');
          slot.handle.removeAllListeners('error');
        }
        if (typeof slot.handle.unref === 'function') {
          slot.handle.unref();
        }
        if (typeof slot.handle.terminate === 'function') {
          return Promise.resolve(slot.handle.terminate()).catch(() => {});
        }
        return null;
      } catch {
        return null;
      }
    }
    if (slot.kind === 'web_worker') {
      try {
        slot.handle.onmessage = null;
        slot.handle.onerror = null;
        if (typeof slot.handle.terminate === 'function') {
          slot.handle.terminate();
        }
      } catch {
        // Ignore termination race
      }
      return null;
    }
    if (slot.kind === 'custom') {
      try {
        if (typeof slot.handle.removeAllListeners === 'function') {
          slot.handle.removeAllListeners('message');
          slot.handle.removeAllListeners('error');
        } else if (typeof slot.handle.removeEventListener === 'function') {
          if (slot.onMessageListener) slot.handle.removeEventListener('message', slot.onMessageListener);
          if (slot.onErrorListener) slot.handle.removeEventListener('error', slot.onErrorListener);
        } else {
          slot.handle.onmessage = null;
          slot.handle.onerror = null;
        }
        if (typeof slot.handle.terminate === 'function') {
          return Promise.resolve(slot.handle.terminate()).catch(() => {});
        }
        if (typeof slot.handle.close === 'function') {
          slot.handle.close();
        }
      } catch {
        // Ignore termination race
      }
    }
    return null;
  }

  /**
   * Updates observer pose & velocity and dynamically re-sorts all queued chunk requests.
   */
  updateObserver(observer = {}) {
    if (!observer || typeof observer !== 'object') return;
    if (Number.isFinite(observer.x)) this._observer.x = observer.x;
    if (Number.isFinite(observer.z)) this._observer.z = observer.z;
    if (observer.spawnX === null) this._observer.spawnX = undefined;
    else if (Number.isFinite(observer.spawnX)) this._observer.spawnX = observer.spawnX;
    if (observer.spawnZ === null) this._observer.spawnZ = undefined;
    else if (Number.isFinite(observer.spawnZ)) this._observer.spawnZ = observer.spawnZ;
    if (Number.isFinite(observer.forwardX)) this._observer.forwardX = observer.forwardX;
    if (Number.isFinite(observer.forwardZ)) this._observer.forwardZ = observer.forwardZ;
    if (Number.isFinite(observer.vx)) this._observer.vx = observer.vx;
    if (Number.isFinite(observer.vz)) this._observer.vz = observer.vz;

    if (this._pendingQueue.length > 1) {
      for (let i = 0; i < this._pendingQueue.length; i++) {
        const task = this._pendingQueue[i];
        if (!task.explicitPriority) {
          task.request.priority = computeChunkPriority(task.request.cx, task.request.cz, this._observer);
        }
      }
      this._sortPendingQueue();
    }
  }

  _sortPendingQueue() {
    this._pendingQueue.sort((a, b) => {
      if (b.request.priority !== a.request.priority) {
        return b.request.priority - a.request.priority;
      }
      return a.taskId - b.taskId;
    });
  }

  _taskDedupKey(epoch, key, lod) {
    return `${epoch}:${key}:${lod}`;
  }

  /**
   * Increments active epoch (used when changing world seed, loading a save, or entering a dungeon).
   * Immediately cancels queued older-epoch tasks and quarantines any in-flight old-epoch worker results.
   */
  bumpEpoch(newSeed = undefined) {
    const prevEpoch = this._epoch;
    this._epoch += 1;
    this.stats.epochBumps += 1;
    if (typeof newSeed === 'string' && newSeed.trim().length > 0) {
      this.seed = newSeed.trim();
    }
    this._cancelledChunkKeys.clear();
    this.cancelEpoch(prevEpoch);
    return this._epoch;
  }

  /**
   * Cancels all queued tasks at or below `oldEpoch` and marks `oldEpoch` so any in-flight
   * worker response from that epoch is 100% dropped on arrival.
   */
  cancelEpoch(oldEpoch) {
    if (!Number.isInteger(oldEpoch) || oldEpoch < 0) return 0;
    this._cancelledEpochs.add(oldEpoch);

    let purged = 0;
    const kept = [];
    for (let i = 0; i < this._pendingQueue.length; i++) {
      const task = this._pendingQueue[i];
      if (task.request.epoch <= oldEpoch) {
        this._pendingByKey.delete(task.dedupKey);
        purged += 1;
        this.stats.cancelledQueued += 1;
        this._resolveTaskCancelled(task, 'stale_epoch');
      } else {
        kept.push(task);
      }
    }
    this._pendingQueue = kept;

    for (const slot of this._workers) {
      if (slot.handle && (slot.kind === 'node_threads' || slot.kind === 'web_worker' || slot.kind === 'custom')) {
        try {
          slot.handle.postMessage({ type: CHUNK_MSG.CANCEL_EPOCH, epoch: oldEpoch });
        } catch {
          // Ignore send failures on closing or broken worker endpoints
        }
      }
    }

    return purged;
  }

  /**
   * Cancels a single chunk by key ("cx,cz") in the current epoch (both queued and in-flight).
   */
  cancelChunk(key) {
    if (typeof key !== 'string') return false;
    let affected = false;

    const kept = [];
    for (let i = 0; i < this._pendingQueue.length; i++) {
      const task = this._pendingQueue[i];
      if (task.key === key) {
        this._pendingByKey.delete(task.dedupKey);
        this.stats.cancelledQueued += 1;
        affected = true;
        this._resolveTaskCancelled(task, 'cancelled_chunk');
      } else {
        kept.push(task);
      }
    }
    this._pendingQueue = kept;

    for (const task of this._inFlightByTaskId.values()) {
      if (task.key === key && task.request.epoch === this._epoch) {
        task.cancelled = true;
        this._cancelledChunkKeys.set(key, this._epoch);
        this.stats.cancelledInFlight += 1;
        affected = true;
        for (let i = 0; i < this._workers.length; i++) {
          const slot = this._workers[i];
          if (slot.currentTask === task && slot.handle && (slot.kind === 'node_threads' || slot.kind === 'web_worker' || slot.kind === 'custom')) {
            try {
              slot.handle.postMessage({ type: CHUNK_MSG.CANCEL_CHUNK, epoch: this._epoch, key });
            } catch {
              // Ignore send failures on closing or broken worker endpoints
            }
          }
        }
      }
    }

    return affected;
  }

  _resolveTaskCancelled(task, reason) {
    const outcome = {
      ok: false,
      status: 'cancelled',
      reason,
      epoch: task.request.epoch,
      key: task.key,
      result: null,
    };
    for (let i = 0; i < task.waiters.length; i++) {
      task.waiters[i].resolve(outcome);
    }
    task.waiters.length = 0;
  }

  _resolveTaskCompleted(task, chunkResult) {
    const outcome = {
      ok: true,
      status: 'completed',
      reason: null,
      epoch: chunkResult.epoch,
      key: chunkResult.key,
      result: chunkResult,
    };
    for (let i = 0; i < task.waiters.length; i++) {
      task.waiters[i].resolve(outcome);
    }
    task.waiters.length = 0;
  }

  _rejectTaskError(task, error) {
    for (let i = 0; i < task.waiters.length; i++) {
      task.waiters[i].reject(error);
    }
    task.waiters.length = 0;
  }

  /**
   * Submits a ChunkRequest to the pool.
   * Resolves to `{ status: 'completed', result: ChunkResult }` or `{ status: 'cancelled', reason, result: null }`.
   */
  submitChunk(rawInput = {}) {
    if (this.disposed) {
      return Promise.resolve({
        ok: false,
        status: 'cancelled',
        reason: 'pool_disposed',
        epoch: this._epoch,
        key: formatChunkKey(rawInput.cx ?? 0, rawInput.cz ?? 0),
        result: null,
      });
    }

    const explicitPriority = Number.isFinite(rawInput.priority);
    const request = createChunkRequest({
      epoch: rawInput.epoch ?? this._epoch,
      seed: rawInput.seed ?? this.seed,
      cx: rawInput.cx,
      cz: rawInput.cz,
      lod: rawInput.lod ?? 0,
      priority: explicitPriority
        ? Number(rawInput.priority)
        : computeChunkPriority(rawInput.cx ?? 0, rawInput.cz ?? 0, this._observer),
      generatorVersion: rawInput.generatorVersion,
    });

    const reqCheck = validateChunkRequest(request);
    if (!reqCheck.ok) {
      const first = reqCheck.errors[0];
      return Promise.reject(
        new TypeError(`[ChunkWorkerPool] Invalid ChunkRequest (${first.code} at ${first.path}): ${first.message}`)
      );
    }
    assertStructuredCloneSafe(request, 'request');

    const key = formatChunkKey(request.cx, request.cz);

    // Reject stale epoch submissions immediately without dispatching to workers
    if (request.epoch !== this._epoch || this._cancelledEpochs.has(request.epoch)) {
      this.stats.droppedStaleResults += 1;
      if (this.onStaleDrop) {
        this.onStaleDrop({ key, epoch: request.epoch, activeEpoch: this._epoch, stage: 'submit' });
      }
      return Promise.resolve({
        ok: false,
        status: 'cancelled',
        reason: 'stale_epoch',
        epoch: request.epoch,
        key,
        result: null,
      });
    }

    // Clear previous per-key cancellation if re-requested in the active epoch
    if (this._cancelledChunkKeys.get(key) === this._epoch) {
      this._cancelledChunkKeys.delete(key);
    }

    const dedupKey = this._taskDedupKey(request.epoch, key, request.lod);
    const existingQueued = this._pendingByKey.get(dedupKey);
    if (existingQueued) {
      if (request.priority > existingQueued.request.priority) {
        existingQueued.request.priority = request.priority;
        existingQueued.explicitPriority = existingQueued.explicitPriority || explicitPriority;
        this._sortPendingQueue();
      }
      return new Promise((resolve, reject) => {
        existingQueued.waiters.push({ resolve, reject });
      });
    }

    for (const inFlight of this._inFlightByTaskId.values()) {
      if (inFlight.dedupKey === dedupKey && !inFlight.cancelled) {
        return new Promise((resolve, reject) => {
          inFlight.waiters.push({ resolve, reject });
        });
      }
    }

    const hasIdleSlot =
      this._inFlightByTaskId.size < this.maxInFlight &&
      this._workers.some((slot) => !slot.busy);
    const canDispatchImmediately = this._pendingQueue.length === 0 && hasIdleSlot;
    if (!canDispatchImmediately && this._pendingQueue.length >= this.maxQueueDepth) {
      this.stats.rejectedQueueFull += 1;
      return Promise.resolve({
        ok: false,
        status: 'cancelled',
        reason: 'queue_full',
        epoch: request.epoch,
        key,
        result: null,
      });
    }

    const taskId = this._nextTaskId++;
    const task = {
      taskId,
      key,
      dedupKey,
      request,
      explicitPriority,
      cancelled: false,
      waiters: [],
    };

    const promise = new Promise((resolve, reject) => {
      task.waiters.push({ resolve, reject });
    });

    this.stats.submitted += 1;
    this._pendingQueue.push(task);
    this._pendingByKey.set(dedupKey, task);
    this._sortPendingQueue();

    if (!this._initPromise) {
      this.init().catch(() => {
        // Pending tasks are rejected inside init()
      });
    } else {
      this._pumpQueue();
    }

    return promise;
  }

  _pumpQueue() {
    if (this.disposed || this._workers.length === 0 || this._pendingQueue.length === 0) {
      return;
    }

    for (
      let i = 0;
      i < this._workers.length &&
      this._pendingQueue.length > 0 &&
      this._inFlightByTaskId.size < this.maxInFlight;
      i++
    ) {
      const slot = this._workers[i];
      if (slot.busy) continue;

      const task = this._pendingQueue.shift();
      this._pendingByKey.delete(task.dedupKey);

      if (
        task.cancelled ||
        task.request.epoch !== this._epoch ||
        this._cancelledEpochs.has(task.request.epoch)
      ) {
        this.stats.droppedStaleResults += 1;
        this._resolveTaskCancelled(task, 'stale_epoch');
        i -= 1;
        continue;
      }

      slot.busy = true;
      slot.currentTask = task;
      this._inFlightByTaskId.set(task.taskId, task);
      this.stats.dispatched += 1;

      if (slot.kind === 'microtask') {
        this._dispatchMicrotask(slot, task);
      } else {
        const msg = {
          type: CHUNK_MSG.BUILD_CHUNK,
          taskId: task.taskId,
          request: task.request,
        };
        try {
          assertStructuredCloneSafe(msg, 'workerMessage');
          slot.handle.postMessage(msg);
        } catch (err) {
          slot.busy = false;
          slot.currentTask = null;
          this._inFlightByTaskId.delete(task.taskId);
          this.stats.errors += 1;
          this._rejectTaskError(task, err instanceof Error ? err : new Error(String(err)));
        }
      }
    }
  }

  _dispatchMicrotask(slot, task) {
    Promise.resolve()
      .then(() => new Promise((r) => setTimeout(r, 0)))
      .then(() => {
        if (
          this.disposed ||
          task.cancelled ||
          task.request.epoch !== this._epoch ||
          this._cancelledEpochs.has(task.request.epoch)
        ) {
          this._handleWorkerMessage(slot, {
            type: CHUNK_MSG.CHUNK_RESULT,
            taskId: task.taskId,
            cancelled: true,
            epoch: task.request.epoch,
            key: task.key,
          });
          return;
        }
        return Promise.resolve(this._fallbackBuildFn(task.request)).then((result) => {
          this._handleWorkerMessage(slot, {
            type: CHUNK_MSG.CHUNK_RESULT,
            taskId: task.taskId,
            result,
          });
        });
      })
      .catch((err) => {
        this._handleWorkerMessage(slot, {
          type: CHUNK_MSG.CHUNK_ERROR,
          taskId: task.taskId,
          error: err?.message || String(err),
        });
      });
  }

  _handleWorkerMessage(slot, msg) {
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === CHUNK_MSG.PONG) return;

    const matchesSlot = Boolean(
      slot.currentTask && (msg.taskId === undefined || slot.currentTask.taskId === msg.taskId)
    );
    const task = matchesSlot ? slot.currentTask : this._inFlightByTaskId.get(msg.taskId);
    if (matchesSlot) {
      slot.busy = false;
      slot.currentTask = null;
    }
    if (task) {
      this._inFlightByTaskId.delete(task.taskId);
    }

    if (this.disposed) {
      if (task) this._resolveTaskCancelled(task, 'pool_disposed');
      return;
    }

    if (msg.type === CHUNK_MSG.CHUNK_ERROR) {
      this.stats.errors += 1;
      if (task) {
        this._rejectTaskError(task, new Error(`[VoxelChunkWorker] ${msg.error || 'Unknown chunk build failure'}`));
      }
      this._pumpQueue();
      return;
    }

    if (msg.type === CHUNK_MSG.CHUNK_RESULT) {
      if (!task) {
        this._pumpQueue();
        return;
      }

      const result = msg.result;
      const resEpoch = result ? result.epoch : msg.epoch;
      const isStaleEpoch =
        resEpoch !== this._epoch ||
        this._cancelledEpochs.has(resEpoch) ||
        Boolean(result && result.seed !== undefined && result.seed !== task.request.seed);

      if (isStaleEpoch) {
        this.stats.droppedStaleResults += 1;
        if (this.onStaleDrop) {
          this.onStaleDrop({
            key: task.key,
            epoch: resEpoch ?? task.request.epoch,
            activeEpoch: this._epoch,
            stage: 'worker_return',
          });
        }
        this._resolveTaskCancelled(task, 'stale_epoch');
        this._pumpQueue();
        return;
      }

      const isChunkCancelled =
        task.cancelled || this._cancelledChunkKeys.get(task.key) === this._epoch;
      if (isChunkCancelled) {
        this._resolveTaskCancelled(task, 'cancelled_chunk');
        this._pumpQueue();
        return;
      }

      if (msg.cancelled === true || !result) {
        this.stats.droppedStaleResults += 1;
        if (this.onStaleDrop) {
          this.onStaleDrop({
            key: task.key,
            epoch: resEpoch ?? task.request.epoch,
            activeEpoch: this._epoch,
            stage: 'worker_return',
          });
        }
        this._resolveTaskCancelled(task, 'stale_epoch');
        this._pumpQueue();
        return;
      }

      const validation = validateChunkResult(result);
      if (!validation.ok) {
        this.stats.errors += 1;
        const first = validation.errors[0];
        this._rejectTaskError(
          task,
          new TypeError(`[ChunkWorkerPool] Invalid Worker ChunkResult (${first.code} at ${first.path}): ${first.message}`)
        );
        this._pumpQueue();
        return;
      }

      this.stats.completed += 1;
      if (this.onChunkReady) {
        try {
          this.onChunkReady(result, {
            priority: task.request.priority,
            workerId: slot.id,
            backend: this.activeBackend,
          });
        } catch (err) {
          this.stats.errors += 1;
          this._rejectTaskError(task, err instanceof Error ? err : new Error(String(err)));
          this._pumpQueue();
          return;
        }
      }
      this._resolveTaskCompleted(task, result);
      this._pumpQueue();
    }
  }

  _handleWorkerError(slot, err) {
    this.stats.errors += 1;
    const task = slot.currentTask;
    slot.busy = false;
    slot.currentTask = null;
    if (task) {
      this._inFlightByTaskId.delete(task.taskId);
      this._rejectTaskError(task, err instanceof Error ? err : new Error(String(err)));
    }
    if (!this.disposed) {
      this._pumpQueue();
    }
  }

  getStats() {
    let busyWorkers = 0;
    for (let i = 0; i < this._workers.length; i++) {
      if (this._workers[i].busy) busyWorkers += 1;
    }
    return {
      epoch: this._epoch,
      seed: this.seed,
      backend: this.activeBackend,
      workerCount: this.workerCount,
      maxQueueDepth: this.maxQueueDepth,
      maxInFlight: this.maxInFlight,
      spawnedWorkers: this._workers.length,
      busyWorkers,
      pendingCount: this._pendingQueue.length,
      inFlightCount: this._inFlightByTaskId.size,
      disposed: this.disposed,
      ...this.stats,
    };
  }

  /**
   * Cleanly shuts down and terminates all Worker threads so Node.js / browser processes
   * exit immediately with zero dangling event-loop handles.
   */
  async dispose() {
    if (this.disposed) return;
    this.disposed = true;

    const pendingInit = this._initPromise;
    if (pendingInit) {
      try {
        await pendingInit;
      } catch {
        // Ignore init errors during teardown
      }
    }

    for (let i = 0; i < this._pendingQueue.length; i++) {
      this._resolveTaskCancelled(this._pendingQueue[i], 'pool_disposed');
    }
    this._pendingQueue.length = 0;
    this._pendingByKey.clear();

    for (const task of this._inFlightByTaskId.values()) {
      this._resolveTaskCancelled(task, 'pool_disposed');
    }
    this._inFlightByTaskId.clear();

    const terminations = [];
    for (const slot of this._workers) {
      const term = this._terminateSlot(slot);
      if (term) terminations.push(term);
    }
    this._workers.length = 0;
    this.onChunkReady = null;
    this.onStaleDrop = null;

    if (terminations.length > 0) {
      await Promise.all(terminations);
    }
  }
}
