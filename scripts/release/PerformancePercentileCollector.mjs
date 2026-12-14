/**
 * @file scripts/release/PerformancePercentileCollector.mjs
 * CPU frame percentile, subsystem span timing, and Node V8 heap trajectory
 * collector wrapping `FrameProbe` (`src/diagnostics/FrameProbe.js`) and
 * conforming strictly to `src/contracts/Performance.d.ts` (contractVersion = 1).
 *
 * Honesty rules:
 * - `gpuMeasured` is strictly `false` and `gpuTimeMs` is strictly `null` unless
 *   real hardware WebGL2 `EXT_disjoint_timer_query_webgl2` samples are provided.
 * - Records real wall-clock execution durations via `performance.now()` across
 *   >= 3,600 post-warmup frames and computes nearest-rank P50 / P95 / P99.
 */

import { performance } from 'node:perf_hooks';
import {
  DEFAULT_FRAME_PROBE_CAPACITY,
  FrameProbe,
  computePercentileSorted,
} from '../../src/diagnostics/FrameProbe.js';

/**
 * Frozen standard quality tier budget profile from Blueprint Section 4.11.1
 * (`src/contracts/Performance.d.ts` `BudgetProfile`).
 */
export const STANDARD_QUALITY_BUDGET_PROFILE = Object.freeze({
  tier: 'standard',
  coldBootTitleMaxMs: 2000,
  worldReadyMaxMs: 3000,
  minSteadyFps: 60,
  p95FrameMaxMs: 16.7,
  p99FrameMaxMs: 25.0,
  worldCpuMaxMs: 3.0,
  physicsMaxMs: 2.0,
  uiUpdateP95MaxMs: 1.0,
  gpuFrameMaxMs: 11.0,
  maxDrawCalls: 220,
  maxVisibleTriangles: 600000,
  maxShadowCalls: 60,
  maxEstimatedGpuMib: 384,
  maxSteadyJsHeapMib: 384,
  maxLongTaskMs: 50,
  titleWorldTicksAllowed: 0,
  bootIconRasterizationsAllowed: 0,
});

function readNodeHeapUsedBytes() {
  if (typeof process !== 'undefined' && typeof process.memoryUsage === 'function') {
    const mem = process.memoryUsage();
    return Number.isFinite(mem.heapUsed) ? mem.heapUsed : null;
  }
  return null;
}

function bytesToMib(bytes) {
  if (typeof bytes !== 'number' || !Number.isFinite(bytes)) return null;
  return Number((bytes / (1024 * 1024)).toFixed(3));
}

export class PerformancePercentileCollector {
  /**
   * @param {object} [options]
   * @param {number} [options.capacity=3600]
   * @param {object} [options.meta]
   * @param {boolean} [options.gpuMeasured=false]
   */
  constructor(options = {}) {
    const capacity =
      Number.isInteger(options.capacity) && options.capacity > 0
        ? options.capacity
        : DEFAULT_FRAME_PROBE_CAPACITY;

    this.capacity = capacity;
    this.gpuMeasured = Boolean(options.gpuMeasured ?? false);
    this._meta = options.meta ? { contractVersion: 1, ...options.meta } : null;

    this.frameProbe = new FrameProbe({
      capacity,
      meta: this._meta,
      now: () => performance.now(),
      getJsHeapBytes: readNodeHeapUsedBytes,
    });

    this._cpuWorkDurationsMs = [];
    this._heapSamplesBytes = [];
    this._warmupFramesExecuted = 0;
    this._measuredFramesExecuted = 0;
  }

  recordHeapCheckpoint(label = 'checkpoint') {
    const heapBytes = readNodeHeapUsedBytes();
    const entry = {
      label,
      capturedAtMs: Number(performance.now().toFixed(3)),
      heapUsedBytes: heapBytes,
      heapUsedMib: bytesToMib(heapBytes),
    };
    this._heapSamplesBytes.push(entry);
    return entry;
  }

  /**
   * Measures a single synchronous frame callback and records subsystem spans into FrameProbe.
   *
   * @param {(spanTimer: { measure: <T>(spanName: string, fn: () => T) => T }) => void} frameWorkFn
   * @param {object} [frameOptions]
   * @param {number} [frameOptions.simStepMs=16.6667]
   * @param {boolean} [frameOptions.isWarmup=false]
   * @param {{ info?: object }} [frameOptions.renderer]
   */
  measureFrame(frameWorkFn, frameOptions = {}) {
    const isWarmup = Boolean(frameOptions.isWarmup);
    const simStepMs =
      typeof frameOptions.simStepMs === 'number' && Number.isFinite(frameOptions.simStepMs)
        ? frameOptions.simStepMs
        : 16.6667;

    if (isWarmup) {
      const dummyTimer = {
        measure(_spanName, fn) {
          return fn();
        },
      };
      frameWorkFn(dummyTimer);
      this._warmupFramesExecuted += 1;
      return null;
    }

    const t0 = performance.now();
    this.frameProbe.begin(t0);

    const spanTimer = {
      measure: (spanName, fn) => {
        const s0 = this.frameProbe.start();
        try {
          return fn();
        } finally {
          this.frameProbe.end(spanName, s0);
        }
      },
    };

    frameWorkFn(spanTimer);
    const t1 = performance.now();
    const cpuWorkMs = Math.max(0.0001, t1 - t0);
    this._cpuWorkDurationsMs.push(cpuWorkMs);

    const rendererStub = frameOptions.renderer || {
      info: {
        render: { calls: 0, triangles: 0 },
        memory: { geometries: 0, textures: 0 },
        programs: null,
      },
    };

    const sample = this.frameProbe.finish(rendererStub, simStepMs);
    this._measuredFramesExecuted += 1;
    return sample;
  }

  /**
   * Produces a structured, machine-readable performance summary strictly adhering
   * to `src/contracts/Performance.d.ts`.
   */
  buildSummary(budgetProfile = STANDARD_QUALITY_BUDGET_PROFILE) {
    const probeSnap = this.frameProbe.snapshot();
    const sortedCpu = Float64Array.from(this._cpuWorkDurationsMs).sort();

    const cpuP50 = sortedCpu.length > 0 ? Number(computePercentileSorted(sortedCpu, 0.5).toFixed(4)) : null;
    const cpuP95 = sortedCpu.length > 0 ? Number(computePercentileSorted(sortedCpu, 0.95).toFixed(4)) : null;
    const cpuP99 = sortedCpu.length > 0 ? Number(computePercentileSorted(sortedCpu, 0.99).toFixed(4)) : null;
    const cpuMax = sortedCpu.length > 0 ? Number(sortedCpu[sortedCpu.length - 1].toFixed(4)) : null;

    const validHeaps = this._heapSamplesBytes
      .map((s) => s.heapUsedBytes)
      .filter((v) => typeof v === 'number' && Number.isFinite(v));

    const initialHeapMib = validHeaps.length > 0 ? bytesToMib(validHeaps[0]) : null;
    const finalHeapMib = validHeaps.length > 0 ? bytesToMib(validHeaps[validHeaps.length - 1]) : null;
    const peakHeapMib = validHeaps.length > 0 ? bytesToMib(Math.max(...validHeaps)) : null;
    const netHeapDeltaMib =
      initialHeapMib !== null && finalHeapMib !== null
        ? Number((finalHeapMib - initialHeapMib).toFixed(3))
        : null;

    const worldP95Ms = Number((probeSnap.spanP95Ms?.world ?? 0).toFixed(4));
    const physicsP95Ms = Number((probeSnap.spanP95Ms?.physics ?? 0).toFixed(4));
    const uiP95Ms = Number((probeSnap.spanP95Ms?.ui ?? 0).toFixed(4));

    const withinCpuBudgets =
      cpuP95 !== null &&
      cpuP95 <= budgetProfile.p95FrameMaxMs &&
      worldP95Ms <= budgetProfile.worldCpuMaxMs &&
      physicsP95Ms <= budgetProfile.physicsMaxMs &&
      uiP95Ms <= budgetProfile.uiUpdateP95MaxMs &&
      (peakHeapMib === null || peakHeapMib <= budgetProfile.maxSteadyJsHeapMib);

    return {
      contractVersion: 1,
      meta: this._meta,
      gpuMeasured: this.gpuMeasured,
      gpuTimeMs: this.gpuMeasured ? probeSnap.gpuTimeMs : null,
      warmupFrames: this._warmupFramesExecuted,
      measuredFrames: this._measuredFramesExecuted,
      cpuFrameStats: {
        count: sortedCpu.length,
        p50Ms: cpuP50,
        p95Ms: cpuP95,
        p99Ms: cpuP99,
        maxMs: cpuMax,
      },
      frameIntervalPercentiles: probeSnap.percentiles,
      spanAveragesMs: probeSnap.spanAveragesMs,
      spanP95Ms: probeSnap.spanP95Ms,
      memoryTrajectory: {
        initialHeapMib,
        peakHeapMib,
        finalHeapMib,
        netHeapDeltaMib,
        checkpoints: this._heapSamplesBytes,
      },
      budgetEvaluation: {
        tier: budgetProfile.tier,
        withinCpuBudgets,
        p95FrameMaxMs: budgetProfile.p95FrameMaxMs,
        worldCpuMaxMs: budgetProfile.worldCpuMaxMs,
        physicsMaxMs: budgetProfile.physicsMaxMs,
        uiUpdateP95MaxMs: budgetProfile.uiUpdateP95MaxMs,
        maxSteadyJsHeapMib: budgetProfile.maxSteadyJsHeapMib,
      },
    };
  }
}

export default {
  STANDARD_QUALITY_BUDGET_PROFILE,
  PerformancePercentileCollector,
};
