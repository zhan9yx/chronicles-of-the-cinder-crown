/**
 * @file src/diagnostics/FrameProbe.js
 * WP-00-03 FrameProbe & Performance Telemetry Ring Buffer.
 *
 * Strictly implements FrameProbeContract, FrameSample, PercentileStats, and
 * FrameProbeSnapshot from src/contracts/Performance.d.ts.
 *
 * Design invariants:
 * - Fixed-capacity Float32Array/TypedArray ring buffer (default 3,600 frames)
 *   with ZERO per-frame allocations in the hot path (begin / start / end / finish).
 * - Separates real unclamped wall-clock frame interval (rawFrameMs) from
 *   clamped simulation step (simStepMs).
 * - Never fabricates unavailable metrics:
 *     - usedJsHeapBytes is strictly null when performance.memory is unavailable
 *       (e.g. WKWebView / Safari / Firefox / Node).
 *     - gpuTimeMs is strictly null when EXT_disjoint_timer_query_webgl2 is
 *       unavailable or no non-disjoint query has completed (NEVER substituted
 *       with JS renderSubmit time).
 *     - shadowCalls is strictly null when shadow-pass draw calls are not
 *       explicitly reported.
 * - Never calls renderer.info.reset() — preserves SceneRenderer3D's manual
 *   multi-pass reset discipline (autoReset = false) so shadow and composer
 *   post-processing draw calls are fully accumulated.
 * - All percentile sorting and aggregation run ONLY in snapshot() / exportJson(),
 *   never inside the frame hot loop.
 */

export const DEFAULT_FRAME_PROBE_CAPACITY = 3600;
export const DEFAULT_LONG_FRAME_THRESHOLD_MS = 50;
export const GLOBAL_FRAME_PROBE_KEY = '__CINDER_FRAME_PROBE__';

/**
 * Canonical built-in subsystem span names.
 * Maps cleanly to FrameSpanTimings in src/contracts/Performance.d.ts.
 */
export const BUILTIN_SPAN_NAMES = Object.freeze([
  'raf',
  'simulation',
  'world',
  'npc',
  'animation',
  'raycast',
  'physics',
  'ui',
  'renderSubmit',
]);

/**
 * Mapping from canonical built-in span name to FrameSample.spans key
 * required by src/contracts/Performance.d.ts (FrameSpanTimings).
 */
export const SPAN_SAMPLE_KEYS = Object.freeze({
  raf: 'rafMs',
  simulation: 'simulationMs',
  world: 'worldMs',
  npc: 'npcMs',
  animation: 'animationMs',
  raycast: 'raycastMs',
  physics: 'physicsMs',
  ui: 'uiMs',
  renderSubmit: 'renderMs',
});

const SPAN_ALIASES = Object.freeze({
  rafMs: 'raf',
  simulationMs: 'simulation',
  worldMs: 'world',
  npcMs: 'npc',
  animationMs: 'animation',
  raycastMs: 'raycast',
  physicsMs: 'physics',
  uiMs: 'ui',
  render: 'renderSubmit',
  renderMs: 'renderSubmit',
});

const MAX_PENDING_GPU_QUERIES = 8;

function defaultNow() {
  return performance.now();
}

function defaultReadJsHeapBytes() {
  if (typeof performance === 'undefined' || !performance) return null;
  const mem = performance.memory;
  if (!mem || typeof mem.usedJSHeapSize !== 'number' || !Number.isFinite(mem.usedJSHeapSize)) {
    return null;
  }
  return mem.usedJSHeapSize;
}

/**
 * Nearest-rank percentile over a pre-sorted ascending array or TypedArray.
 * Matches V19_DEEP_AUDIT_AND_REMEDIATION_PLAN.md section 1.5.2:
 *   index = Math.ceil(n * p) - 1, clamped to [0, n - 1].
 *
 * @param {ArrayLike<number>} sortedAscending
 * @param {number} p - Percentile in (0, 1], e.g. 0.5, 0.95, 0.99.
 * @returns {number | null}
 */
export function computePercentileSorted(sortedAscending, p) {
  const n = sortedAscending ? sortedAscending.length : 0;
  if (n === 0) return null;
  const rawIdx = Math.ceil(n * p) - 1;
  const idx = rawIdx < 0 ? 0 : (rawIdx >= n ? n - 1 : rawIdx);
  return sortedAscending[idx];
}

export class FrameProbe {
  /**
   * @param {number | {
   *   capacity?: number,
   *   longFrameThresholdMs?: number,
   *   meta?: object | null,
   *   now?: (() => number) | null,
   *   getJsHeapBytes?: (() => number | null) | null,
   * }} [capacityOrOptions=3600]
   */
  constructor(capacityOrOptions = DEFAULT_FRAME_PROBE_CAPACITY) {
    const opts =
      typeof capacityOrOptions === 'number'
        ? { capacity: capacityOrOptions }
        : (capacityOrOptions && typeof capacityOrOptions === 'object' ? capacityOrOptions : {});

    const rawCap = opts.capacity ?? DEFAULT_FRAME_PROBE_CAPACITY;
    const cap = Number.isInteger(rawCap) && rawCap > 0 ? rawCap : DEFAULT_FRAME_PROBE_CAPACITY;

    const rawLongThreshold = opts.longFrameThresholdMs ?? DEFAULT_LONG_FRAME_THRESHOLD_MS;
    this._capacity = cap;
    this._longFrameThresholdMs =
      typeof rawLongThreshold === 'number' && Number.isFinite(rawLongThreshold) && rawLongThreshold > 0
        ? rawLongThreshold
        : DEFAULT_LONG_FRAME_THRESHOLD_MS;

    this._now = typeof opts.now === 'function' ? opts.now : defaultNow;
    this._readJsHeapBytes =
      typeof opts.getJsHeapBytes === 'function' ? opts.getJsHeapBytes : defaultReadJsHeapBytes;
    this._meta = opts.meta ? { ...opts.meta } : null;

    // Primary 3,600-frame TypedArray ring buffers (allocated once, zero per-frame GC).
    this.frames = new Float32Array(cap);
    this._simSteps = new Float32Array(cap);
    this._timestamps = new Float64Array(cap);
    this._frameIndices = new Uint32Array(cap);
    this._calls = new Uint32Array(cap);
    this._shadowCalls = new Int32Array(cap);
    this._triangles = new Uint32Array(cap);
    this._geometries = new Uint32Array(cap);
    this._textures = new Uint32Array(cap);
    this._programs = new Int32Array(cap);
    this._heapBytes = new Float64Array(cap);
    this._gpuTimeMs = new Float32Array(cap);
    this._longTaskFlags = new Uint8Array(cap);

    this._shadowCalls.fill(-1);
    this._programs.fill(-1);
    this._heapBytes.fill(Number.NaN);
    this._gpuTimeMs.fill(Number.NaN);

    // Span registry: Map for O(1) lookup + dense array for zero-allocation iteration.
    this._spanMap = new Map();
    this._spanList = [];
    this._rafSpan = null;

    // Reusable hot-path sample view (mutated in place in finish() for zero allocations).
    this._reusableSpans = {
      rafMs: 0,
      simulationMs: 0,
      worldMs: 0,
      npcMs: 0,
      animationMs: 0,
      raycastMs: 0,
      physicsMs: 0,
      uiMs: 0,
      renderMs: 0,
    };
    this._reusableSample = {
      frameIndex: 0,
      timestampMs: 0,
      rawFrameMs: 0,
      simStepMs: 0,
      spans: this._reusableSpans,
      calls: 0,
      shadowCalls: null,
      triangles: 0,
      geometries: 0,
      textures: 0,
      programs: null,
      usedJsHeapBytes: null,
      gpuTimeMs: null,
      longTask: false,
    };

    for (let i = 0; i < BUILTIN_SPAN_NAMES.length; i++) {
      const name = BUILTIN_SPAN_NAMES[i];
      const entry = this._registerSpan(name, SPAN_SAMPLE_KEYS[name]);
      if (name === 'raf') {
        this._rafSpan = entry;
      }
    }
    const aliasKeys = Object.keys(SPAN_ALIASES);
    for (let i = 0; i < aliasKeys.length; i++) {
      const alias = aliasKeys[i];
      const canonical = SPAN_ALIASES[alias];
      const entry = this._spanMap.get(canonical);
      if (entry) {
        this._spanMap.set(alias, entry);
      }
    }

    // Ring cursor & scalar counters.
    this._index = 0;
    this._count = 0;
    this._totalFrames = 0;
    this._windowLongFrames = 0;
    this._totalLongFrames = 0;
    this._lastNowMs = null;
    this._inFrame = false;
    this._hasDelta = false;
    this._currentRawFrameMs = 0;
    this._currentTimestampMs = 0;
    this._frameBeginPerfMs = 0;
    this._currentShadowCalls = null;

    // Latest snapshot-ready renderer/memory counters (mutated in place).
    this._latestCalls = 0;
    this._latestShadowCalls = null;
    this._latestTriangles = 0;
    this._latestGeometries = 0;
    this._latestTextures = 0;
    this._latestPrograms = null;
    this._latestHeapBytes = null;
    this._latestGpuTimeMs = null;

    // WebGL2 EXT_disjoint_timer_query_webgl2 state (zero per-frame allocations).
    this._gpuGl = null;
    this._gpuExt = null;
    this._gpuExtChecked = false;
    this._gpuQueryActive = false;
    this._gpuActiveQuery = null;
    this._gpuPendingQueries = new Array(MAX_PENDING_GPU_QUERIES).fill(null);
    this._gpuPendingHead = 0;
    this._gpuPendingTail = 0;
    this._gpuPendingCount = 0;
    this._gpuFreeQueries = new Array(MAX_PENDING_GPU_QUERIES).fill(null);
    this._gpuFreeCount = 0;
    this._frameGpuTimeMs = Number.NaN;
  }

  /** @returns {number} Fixed ring buffer capacity (default 3600). */
  get capacity() {
    return this._capacity;
  }

  /** @returns {number} Number of valid frames currently stored in the ring buffer. */
  get count() {
    return this._count;
  }

  /** @returns {number} Monotonic total frames recorded since creation/reset. */
  get totalFrames() {
    return this._totalFrames;
  }

  /** @returns {number} Long frame (> longFrameThresholdMs) count in current ring window. */
  get longFrames() {
    return this._windowLongFrames;
  }

  /** @returns {number} Threshold in ms above which a frame is counted as a long frame. */
  get longFrameThresholdMs() {
    return this._longFrameThresholdMs;
  }

  /**
   * Internal helper to register a span buffer once (never called in steady-state hot path).
   * @param {string} name
   * @param {string} sampleKey
   */
  _registerSpan(name, sampleKey) {
    const entry = {
      name,
      sampleKey,
      buffer: new Float32Array(this._capacity),
      callsBuffer: new Uint16Array(this._capacity),
      currentAccum: 0,
      currentCalls: 0,
    };
    this._spanMap.set(name, entry);
    this._spanList.push(entry);
    if (!(sampleKey in this._reusableSpans)) {
      this._reusableSpans[sampleKey] = 0;
    }
    return entry;
  }

  /**
   * Resolve or lazily bind WebGL2 timer query extension ONCE per context.
   * Never calls gl.getExtension on every frame.
   * @param {any} renderer
   */
  _ensureGpuTimerContext(renderer) {
    if (!renderer || typeof renderer.getContext !== 'function') {
      return null;
    }
    const gl = renderer.getContext();
    if (!gl) return null;

    if (this._gpuGl === gl && this._gpuExtChecked) {
      return this._gpuExt;
    }

    // Context changed: drop previous context references (without deleting across contexts).
    if (this._gpuGl !== null && this._gpuGl !== gl) {
      this._clearGpuQueryBookkeeping();
    }

    this._gpuGl = gl;
    this._gpuExtChecked = true;
    this._gpuExt = null;

    const hasWebGL2Queries =
      typeof gl.createQuery === 'function' &&
      typeof gl.beginQuery === 'function' &&
      typeof gl.endQuery === 'function' &&
      typeof gl.getQueryParameter === 'function' &&
      typeof gl.getExtension === 'function';

    if (!hasWebGL2Queries) {
      return null;
    }

    const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
    if (ext && typeof ext.TIME_ELAPSED_EXT === 'number') {
      this._gpuExt = ext;
    }
    return this._gpuExt;
  }

  _clearGpuQueryBookkeeping() {
    this._gpuQueryActive = false;
    this._gpuActiveQuery = null;
    for (let i = 0; i < MAX_PENDING_GPU_QUERIES; i++) {
      this._gpuPendingQueries[i] = null;
      this._gpuFreeQueries[i] = null;
    }
    this._gpuPendingHead = 0;
    this._gpuPendingTail = 0;
    this._gpuPendingCount = 0;
    this._gpuFreeCount = 0;
  }

  _releaseGpuQueries() {
    const gl = this._gpuGl;
    if (gl && typeof gl.deleteQuery === 'function') {
      if (this._gpuActiveQuery) {
        if (this._gpuQueryActive && this._gpuExt && typeof gl.endQuery === 'function') {
          try {
            gl.endQuery(this._gpuExt.TIME_ELAPSED_EXT);
          } catch {
            // Ignore context-loss errors on teardown.
          }
        }
        try {
          gl.deleteQuery(this._gpuActiveQuery);
        } catch {
          // Ignore context-loss errors on teardown.
        }
      }
      for (let i = 0; i < MAX_PENDING_GPU_QUERIES; i++) {
        const pq = this._gpuPendingQueries[i];
        if (pq) {
          try {
            gl.deleteQuery(pq);
          } catch {
            // Ignore context-loss errors on teardown.
          }
        }
        const fq = this._gpuFreeQueries[i];
        if (fq) {
          try {
            gl.deleteQuery(fq);
          } catch {
            // Ignore context-loss errors on teardown.
          }
        }
      }
    }
    this._clearGpuQueryBookkeeping();
  }

  /**
   * Non-blocking poll of pending WebGL2 EXT_disjoint_timer_query_webgl2 queries.
   * Zero allocations. Discards disjoint GPU results instead of fabricating values.
   */
  _pollGpuQueries() {
    const gl = this._gpuGl;
    const ext = this._gpuExt;
    if (!gl || !ext || this._gpuPendingCount === 0) return;

    const availableEnum = gl.QUERY_RESULT_AVAILABLE;
    const resultEnum = gl.QUERY_RESULT;
    const disjointEnum = ext.GPU_DISJOINT_EXT;

    while (this._gpuPendingCount > 0) {
      const q = this._gpuPendingQueries[this._gpuPendingHead];
      if (!q) break;

      const available = gl.getQueryParameter(q, availableEnum);
      if (!available) break;

      const disjoint =
        typeof disjointEnum === 'number' && typeof gl.getParameter === 'function'
          ? Boolean(gl.getParameter(disjointEnum))
          : false;

      if (!disjoint) {
        const elapsedNs = gl.getQueryParameter(q, resultEnum);
        if (typeof elapsedNs === 'number' && Number.isFinite(elapsedNs) && elapsedNs >= 0) {
          const ms = elapsedNs / 1e6;
          this._frameGpuTimeMs = ms;
          this._latestGpuTimeMs = ms;
        }
      }

      // Pop from pending ring and recycle into free pool.
      this._gpuPendingQueries[this._gpuPendingHead] = null;
      this._gpuPendingHead = (this._gpuPendingHead + 1) % MAX_PENDING_GPU_QUERIES;
      this._gpuPendingCount -= 1;

      if (this._gpuFreeCount < MAX_PENDING_GPU_QUERIES) {
        this._gpuFreeQueries[this._gpuFreeCount] = q;
        this._gpuFreeCount += 1;
      } else if (typeof gl.deleteQuery === 'function') {
        gl.deleteQuery(q);
      }
    }
  }

  /**
   * Optional WebGL2 GPU timer bracket start (call immediately before render/composer submit).
   * Safe no-op when EXT_disjoint_timer_query_webgl2 is unavailable.
   * @param {any} renderer
   * @returns {boolean} True if a real GPU timer query was started.
   */
  beginGpuQuery(renderer) {
    const ext = this._ensureGpuTimerContext(renderer);
    if (!ext || this._gpuQueryActive) return false;

    this._pollGpuQueries();

    if (this._gpuPendingCount >= MAX_PENDING_GPU_QUERIES) {
      return false;
    }

    const gl = this._gpuGl;
    let query = null;
    if (this._gpuFreeCount > 0) {
      this._gpuFreeCount -= 1;
      query = this._gpuFreeQueries[this._gpuFreeCount];
      this._gpuFreeQueries[this._gpuFreeCount] = null;
    } else {
      query = gl.createQuery();
    }

    if (!query) return false;

    gl.beginQuery(ext.TIME_ELAPSED_EXT, query);
    this._gpuActiveQuery = query;
    this._gpuQueryActive = true;
    return true;
  }

  /**
   * Optional WebGL2 GPU timer bracket end (call immediately after render/composer submit).
   * Safe no-op when no GPU query is active.
   */
  endGpuQuery() {
    if (!this._gpuQueryActive || !this._gpuGl || !this._gpuExt || !this._gpuActiveQuery) {
      return;
    }
    this._gpuGl.endQuery(this._gpuExt.TIME_ELAPSED_EXT);
    this._gpuPendingQueries[this._gpuPendingTail] = this._gpuActiveQuery;
    this._gpuPendingTail = (this._gpuPendingTail + 1) % MAX_PENDING_GPU_QUERIES;
    this._gpuPendingCount += 1;
    this._gpuActiveQuery = null;
    this._gpuQueryActive = false;
  }

  /**
   * Attach or update BenchmarkMeta included in snapshot() / exportJson().
   * @param {object | null} meta
   */
  setMeta(meta) {
    this._meta = meta ? { ...meta } : null;
  }

  /**
   * Optional explicit shadow-pass draw call count for the current frame.
   * @param {number | null} shadowCalls
   */
  recordShadowCalls(shadowCalls) {
    if (typeof shadowCalls === 'number' && Number.isFinite(shadowCalls) && shadowCalls >= 0) {
      this._currentShadowCalls = shadowCalls | 0;
    } else {
      this._currentShadowCalls = null;
    }
  }

  /**
   * Begin a new frame measurement.
   * Computes real unclamped wall-clock delta against the previous begin(nowMs).
   * Zero allocations.
   *
   * @param {number} [nowMs] - Monotonic frame timestamp in ms (e.g. RAF callback timestamp).
   */
  begin(nowMs) {
    const perfNow = this._now();
    const ts = typeof nowMs === 'number' && Number.isFinite(nowMs) ? nowMs : perfNow;

    const list = this._spanList;
    const len = list.length;
    for (let i = 0; i < len; i++) {
      const entry = list[i];
      entry.currentAccum = 0;
      entry.currentCalls = 0;
    }

    this._currentShadowCalls = null;
    this._frameGpuTimeMs = Number.NaN;
    this._frameBeginPerfMs = perfNow;

    if (this._lastNowMs !== null) {
      const delta = ts - this._lastNowMs;
      this._currentRawFrameMs = delta >= 0 ? delta : 0;
      this._hasDelta = true;
    } else {
      this._currentRawFrameMs = 0;
      this._hasDelta = false;
    }

    this._currentTimestampMs = ts;
    this._lastNowMs = ts;
    this._inFrame = true;
  }

  /**
   * Capture a high-resolution span start timestamp in ms.
   * Zero allocations.
   *
   * @returns {number}
   */
  start() {
    return this._now();
  }

  /**
   * Record elapsed duration for a named span in the current frame.
   * Multiple calls for the same span within one frame accumulate cleanly.
   * Zero allocations for all built-in spans and after first registration for custom spans.
   *
   * @param {string} spanName
   * @param {number} startMs
   * @param {number} [endMs] - Optional explicit end timestamp for deterministic tests.
   */
  end(spanName, startMs, endMs) {
    const finishMs = typeof endMs === 'number' && Number.isFinite(endMs) ? endMs : this._now();
    const rawDur = finishMs - startMs;
    const dur = rawDur >= 0 ? rawDur : 0;

    let entry = this._spanMap.get(spanName);
    if (!entry) {
      entry = this._registerSpan(spanName, spanName);
    }

    entry.currentAccum += dur;
    entry.currentCalls += 1;
  }

  /**
   * Complete the current frame, commit metrics into the ring buffer, and return
   * a reusable FrameSample view (or null on the initial anchor frame before the
   * first inter-frame interval can be measured).
   *
   * Zero per-frame allocations. Does NOT mutate or reset renderer.info.
   *
   * @param {{ info?: any, getContext?: Function } | null} [renderer=null]
   * @param {number} [simStepMs] - Clamped simulation step duration in ms (e.g. dt * 1000).
   * @returns {import('../contracts/Performance.d.ts').FrameSample | null}
   */
  finish(renderer = null, simStepMs) {
    if (!this._inFrame) {
      return null;
    }
    this._inFrame = false;

    // Poll any pending WebGL2 GPU timer queries (never fakes GPU time if unsupported).
    if (renderer) {
      this._ensureGpuTimerContext(renderer);
    }
    if (this._gpuExt && this._gpuPendingCount > 0) {
      this._pollGpuQueries();
    }

    // Extract renderer.info (read-only; preserves SceneRenderer3D manual multi-pass reset).
    const info = renderer && typeof renderer === 'object' ? renderer.info : null;
    const renderInfo = info && info.render ? info.render : null;
    const memoryInfo = info && info.memory ? info.memory : null;

    const calls =
      renderInfo && typeof renderInfo.calls === 'number' && Number.isFinite(renderInfo.calls)
        ? renderInfo.calls
        : 0;
    const triangles =
      renderInfo && typeof renderInfo.triangles === 'number' && Number.isFinite(renderInfo.triangles)
        ? renderInfo.triangles
        : 0;
    const geometries =
      memoryInfo && typeof memoryInfo.geometries === 'number' && Number.isFinite(memoryInfo.geometries)
        ? memoryInfo.geometries
        : 0;
    const textures =
      memoryInfo && typeof memoryInfo.textures === 'number' && Number.isFinite(memoryInfo.textures)
        ? memoryInfo.textures
        : 0;

    let programs = null;
    if (info && Array.isArray(info.programs)) {
      programs = info.programs.length;
    } else if (info && typeof info.programs === 'number' && Number.isFinite(info.programs)) {
      programs = info.programs;
    }

    let shadowCalls = this._currentShadowCalls;
    if (
      shadowCalls === null &&
      renderInfo &&
      typeof renderInfo.shadowCalls === 'number' &&
      Number.isFinite(renderInfo.shadowCalls)
    ) {
      shadowCalls = renderInfo.shadowCalls | 0;
    }

    const heapBytes = this._readJsHeapBytes();
    const gpuTimeMs = Number.isFinite(this._frameGpuTimeMs) ? this._frameGpuTimeMs : null;

    this._latestCalls = calls;
    this._latestShadowCalls = shadowCalls;
    this._latestTriangles = triangles;
    this._latestGeometries = geometries;
    this._latestTextures = textures;
    this._latestPrograms = programs;
    this._latestHeapBytes = heapBytes;
    if (gpuTimeMs !== null) {
      this._latestGpuTimeMs = gpuTimeMs;
    }

    // Frame 0 only anchors _lastNowMs; no real inter-frame interval exists yet.
    if (!this._hasDelta) {
      return null;
    }

    // Auto-record total RAF callback CPU time if caller did not explicitly end('raf', ...).
    if (this._rafSpan && this._rafSpan.currentCalls === 0) {
      const rafCpu = this._now() - this._frameBeginPerfMs;
      this._rafSpan.currentAccum = rafCpu >= 0 ? rafCpu : 0;
      this._rafSpan.currentCalls = 1;
    }

    const idx = this._index;
    const rawFrameMs = this._currentRawFrameMs;
    const clampedSimMs =
      typeof simStepMs === 'number' && Number.isFinite(simStepMs) && simStepMs >= 0 ? simStepMs : 0;
    const frameIndex = this._totalFrames;

    // Maintain exact sliding-window long-frame count in O(1).
    if (this._count === this._capacity && this._longTaskFlags[idx] === 1) {
      this._windowLongFrames -= 1;
    }
    const isLong = rawFrameMs > this._longFrameThresholdMs;
    this._longTaskFlags[idx] = isLong ? 1 : 0;
    if (isLong) {
      this._windowLongFrames += 1;
      this._totalLongFrames += 1;
    }

    this.frames[idx] = rawFrameMs;
    this._simSteps[idx] = clampedSimMs;
    this._timestamps[idx] = this._currentTimestampMs;
    this._frameIndices[idx] = frameIndex;
    this._calls[idx] = calls;
    this._shadowCalls[idx] = shadowCalls === null ? -1 : shadowCalls;
    this._triangles[idx] = triangles;
    this._geometries[idx] = geometries;
    this._textures[idx] = textures;
    this._programs[idx] = programs === null ? -1 : programs;
    this._heapBytes[idx] = heapBytes === null ? Number.NaN : heapBytes;
    this._gpuTimeMs[idx] = gpuTimeMs === null ? Number.NaN : gpuTimeMs;

    const list = this._spanList;
    const spanCount = list.length;
    const reusableSpans = this._reusableSpans;
    for (let i = 0; i < spanCount; i++) {
      const entry = list[i];
      entry.buffer[idx] = entry.currentAccum;
      entry.callsBuffer[idx] = entry.currentCalls > 65535 ? 65535 : entry.currentCalls;
      reusableSpans[entry.sampleKey] = entry.currentAccum;
    }

    this._totalFrames = frameIndex + 1;
    if (this._count < this._capacity) {
      this._count += 1;
    }
    this._index = (idx + 1) % this._capacity;

    // Populate reusable FrameSample view in place (zero allocation).
    const sample = this._reusableSample;
    sample.frameIndex = frameIndex;
    sample.timestampMs = this._currentTimestampMs;
    sample.rawFrameMs = rawFrameMs;
    sample.simStepMs = clampedSimMs;
    sample.calls = calls;
    sample.shadowCalls = shadowCalls;
    sample.triangles = triangles;
    sample.geometries = geometries;
    sample.textures = textures;
    sample.programs = programs;
    sample.usedJsHeapBytes = heapBytes;
    sample.gpuTimeMs = gpuTimeMs;
    sample.longTask = isLong;

    return sample;
  }

  /**
   * Compute full percentile statistics and per-span averages / P95 / max.
   * Cold-path only — NEVER called during begin/start/end/finish.
   *
   * @returns {import('../contracts/Performance.d.ts').FrameProbeSnapshot & {
   *   spanMaxMs: Record<string, number>,
   *   spanCallsAvg: Record<string, number>,
   *   simStepAvgMs: number | null,
   *   simStepMaxMs: number | null,
   *   longFrameThresholdMs: number,
   *   totalFrames: number,
   *   capacity: number,
   * }}
   */
  snapshot() {
    const count = this._count;
    const cap = this._capacity;
    const startSlot = count < cap ? 0 : this._index;

    let fps = null;
    let p50Ms = null;
    let p95Ms = null;
    let p99Ms = null;
    let maxMs = null;
    let simStepAvgMs = null;
    let simStepMaxMs = null;
    let latestValidGpuMs = null;

    if (count > 0) {
      const sortedFrames = new Float32Array(count);
      let totalFrameMs = 0;
      let totalSimMs = 0;
      let maxSim = 0;

      for (let i = 0; i < count; i++) {
        const slot = (startSlot + i) % cap;
        const f = this.frames[slot];
        sortedFrames[i] = f;
        totalFrameMs += f;

        const s = this._simSteps[slot];
        totalSimMs += s;
        if (s > maxSim) maxSim = s;

        const g = this._gpuTimeMs[slot];
        if (!Number.isNaN(g)) {
          latestValidGpuMs = g;
        }
      }

      sortedFrames.sort();

      fps = totalFrameMs > 0 ? (1000 * count) / totalFrameMs : null;
      p50Ms = computePercentileSorted(sortedFrames, 0.50);
      p95Ms = computePercentileSorted(sortedFrames, 0.95);
      p99Ms = computePercentileSorted(sortedFrames, 0.99);
      maxMs = sortedFrames[count - 1];
      simStepAvgMs = totalSimMs / count;
      simStepMaxMs = maxSim;
    }

    const spanAveragesMs = {};
    const spanP95Ms = {};
    const spanMaxMs = {};
    const spanCallsAvg = {};

    const scratch = count > 0 ? new Float32Array(count) : null;
    const list = this._spanList;
    for (let s = 0; s < list.length; s++) {
      const entry = list[s];
      if (count === 0) {
        spanAveragesMs[entry.name] = 0;
        spanP95Ms[entry.name] = 0;
        spanMaxMs[entry.name] = 0;
        spanCallsAvg[entry.name] = 0;
        continue;
      }

      const buf = entry.buffer;
      const callsBuf = entry.callsBuffer;
      let sum = 0;
      let callSum = 0;
      for (let i = 0; i < count; i++) {
        const slot = (startSlot + i) % cap;
        const v = buf[slot];
        scratch[i] = v;
        sum += v;
        callSum += callsBuf[slot];
      }
      scratch.sort();

      spanAveragesMs[entry.name] = sum / count;
      spanP95Ms[entry.name] = computePercentileSorted(scratch, 0.95);
      spanMaxMs[entry.name] = scratch[count - 1];
      spanCallsAvg[entry.name] = callSum / count;
    }

    const out = {
      percentiles: {
        count,
        fps,
        p50Ms,
        p95Ms,
        p99Ms,
        maxMs,
        longFrames: this._windowLongFrames,
      },
      spanAveragesMs,
      spanP95Ms,
      spanMaxMs,
      spanCallsAvg,
      calls: this._latestCalls,
      shadowCalls: this._latestShadowCalls,
      triangles: this._latestTriangles,
      geometries: this._latestGeometries,
      textures: this._latestTextures,
      programs: this._latestPrograms,
      usedJsHeapBytes: this._latestHeapBytes,
      gpuTimeMs: latestValidGpuMs !== null ? latestValidGpuMs : this._latestGpuTimeMs,
      simStepAvgMs,
      simStepMaxMs,
      longFrameThresholdMs: this._longFrameThresholdMs,
      totalFrames: this._totalFrames,
      capacity: cap,
    };

    if (this._meta) {
      out.meta = {
        ...this._meta,
        measuredFrames: count,
      };
    }

    return out;
  }

  /**
   * Materialize chronological FrameSample objects from the ring buffer.
   * Cold-path only (safe for exporting up to 3,600 structured samples).
   *
   * @param {number} [limit] - Maximum number of most recent samples to return.
   * @returns {import('../contracts/Performance.d.ts').FrameSample[]}
   */
  getSamples(limit = this._count) {
    const count = this._count;
    if (count === 0) return [];
    const cap = this._capacity;
    const take = Math.max(0, Math.min(count, Number.isFinite(limit) ? Math.floor(limit) : count));
    const startSlot = count < cap ? 0 : this._index;
    const skip = count - take;

    const list = this._spanList;
    const spanCount = list.length;
    const samples = new Array(take);

    for (let i = 0; i < take; i++) {
      const slot = (startSlot + skip + i) % cap;
      const spans = {
        rafMs: 0,
        simulationMs: 0,
        worldMs: 0,
        npcMs: 0,
        animationMs: 0,
        raycastMs: 0,
        physicsMs: 0,
        uiMs: 0,
        renderMs: 0,
      };
      for (let s = 0; s < spanCount; s++) {
        const entry = list[s];
        spans[entry.sampleKey] = entry.buffer[slot];
      }

      const rawShadow = this._shadowCalls[slot];
      const rawPrograms = this._programs[slot];
      const rawHeap = this._heapBytes[slot];
      const rawGpu = this._gpuTimeMs[slot];

      samples[i] = {
        frameIndex: this._frameIndices[slot],
        timestampMs: this._timestamps[slot],
        rawFrameMs: this.frames[slot],
        simStepMs: this._simSteps[slot],
        spans,
        calls: this._calls[slot],
        shadowCalls: rawShadow < 0 ? null : rawShadow,
        triangles: this._triangles[slot],
        geometries: this._geometries[slot],
        textures: this._textures[slot],
        programs: rawPrograms < 0 ? null : rawPrograms,
        usedJsHeapBytes: Number.isNaN(rawHeap) ? null : rawHeap,
        gpuTimeMs: Number.isNaN(rawGpu) ? null : rawGpu,
        longTask: this._longTaskFlags[slot] === 1,
      };
    }

    return samples;
  }

  /**
   * Export snapshot (and optionally all buffered FrameSamples) as JSON.
   * Cold-path only.
   *
   * @param {{ includeSamples?: boolean, pretty?: boolean }} [options]
   * @returns {string}
   */
  exportJson(options = {}) {
    const { includeSamples = false, pretty = false } = options || {};
    const payload = {
      schemaVersion: 1,
      exportedAtUtc: new Date().toISOString(),
      snapshot: this.snapshot(),
    };
    if (includeSamples) {
      payload.samples = this.getSamples();
    }
    return JSON.stringify(payload, null, pretty ? 2 : 0);
  }

  /**
   * Reset all buffered samples, counters, and active GPU timer queries.
   */
  reset() {
    this.frames.fill(0);
    this._simSteps.fill(0);
    this._timestamps.fill(0);
    this._frameIndices.fill(0);
    this._calls.fill(0);
    this._shadowCalls.fill(-1);
    this._triangles.fill(0);
    this._geometries.fill(0);
    this._textures.fill(0);
    this._programs.fill(-1);
    this._heapBytes.fill(Number.NaN);
    this._gpuTimeMs.fill(Number.NaN);
    this._longTaskFlags.fill(0);

    for (let i = 0; i < this._spanList.length; i++) {
      const entry = this._spanList[i];
      entry.buffer.fill(0);
      entry.callsBuffer.fill(0);
      entry.currentAccum = 0;
      entry.currentCalls = 0;
    }

    this._index = 0;
    this._count = 0;
    this._totalFrames = 0;
    this._windowLongFrames = 0;
    this._totalLongFrames = 0;
    this._lastNowMs = null;
    this._inFrame = false;
    this._hasDelta = false;
    this._currentRawFrameMs = 0;
    this._currentTimestampMs = 0;
    this._frameBeginPerfMs = 0;
    this._currentShadowCalls = null;

    this._latestCalls = 0;
    this._latestShadowCalls = null;
    this._latestTriangles = 0;
    this._latestGeometries = 0;
    this._latestTextures = 0;
    this._latestPrograms = null;
    this._latestHeapBytes = null;
    this._latestGpuTimeMs = null;
    this._frameGpuTimeMs = Number.NaN;

    this._releaseGpuQueries();
  }

  /**
   * Release any allocated WebGL2 timer query handles.
   */
  dispose() {
    this._releaseGpuQueries();
    this._gpuGl = null;
    this._gpuExt = null;
    this._gpuExtChecked = false;
  }
}

/**
 * Create (or retrieve) the global FrameProbe instance and expose it on
 * `window.__CINDER_FRAME_PROBE__` when executing in a browser environment.
 *
 * @param {{
 *   target?: Record<string, any> | null,
 *   replace?: boolean,
 *   capacity?: number,
 *   longFrameThresholdMs?: number,
 *   meta?: object | null,
 *   now?: (() => number) | null,
 *   getJsHeapBytes?: (() => number | null) | null,
 * }} [options]
 * @returns {FrameProbe}
 */
export function createGlobalFrameProbe(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const hasExplicitTarget = Object.prototype.hasOwnProperty.call(opts, 'target');
  const target = hasExplicitTarget
    ? opts.target
    : (typeof window !== 'undefined' ? window : null);
  const replace = Boolean(opts.replace);

  if (!replace && target && target[GLOBAL_FRAME_PROBE_KEY] instanceof FrameProbe) {
    return target[GLOBAL_FRAME_PROBE_KEY];
  }

  const probe = new FrameProbe(opts);
  if (target && (typeof target === 'object' || typeof target === 'function')) {
    target[GLOBAL_FRAME_PROBE_KEY] = probe;
  }
  return probe;
}

export default FrameProbe;
