/**
 * @file tests/wp/WP-00-03/frame-probe.test.js
 * WP-00-03 FrameProbe & Performance Regression Harness verification suite.
 * Run with: node --test tests/wp/WP-00-03/frame-probe.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

import {
  FrameProbe,
  createGlobalFrameProbe,
  computePercentileSorted,
  DEFAULT_FRAME_PROBE_CAPACITY,
  GLOBAL_FRAME_PROBE_KEY,
  BUILTIN_SPAN_NAMES,
} from '../../../src/diagnostics/index.js';
import { parseCliArgs } from '../../../scripts/perf/baseline-world-bench.mjs';

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const BENCH_SCRIPT = path.join(REPO_ROOT, 'scripts/perf/baseline-world-bench.mjs');

function createMockRenderer(opts = {}) {
  const {
    calls = 142,
    triangles = 320000,
    geometries = 210,
    textures = 48,
    shadowCalls = undefined,
    autoReset = false,
    gl = null,
  } = opts;
  const programs = Object.prototype.hasOwnProperty.call(opts, 'programs')
    ? opts.programs
    : [{ id: 1 }, { id: 2 }, { id: 3 }];
  let resetCount = 0;
  const render = { calls, triangles };
  if (shadowCalls !== undefined) {
    render.shadowCalls = shadowCalls;
  }
  return {
    info: {
      autoReset,
      render,
      memory: { geometries, textures },
      programs,
      reset() {
        resetCount += 1;
      },
    },
    getContext() {
      return gl;
    },
    get resetCallCount() {
      return resetCount;
    },
  };
}

function createMockWebGL2Context({ disjoint = false, elapsedNsQueue = [] } = {}) {
  let querySeq = 0;
  let extLookups = 0;
  let deletedCount = 0;
  let disjointFlag = disjoint;
  const readyByQuery = new Map();
  const resultByQuery = new Map();
  const ext = {
    TIME_ELAPSED_EXT: 0x88bf,
    GPU_DISJOINT_EXT: 0x8fbb,
  };

  return {
    QUERY_RESULT_AVAILABLE: 0x8867,
    QUERY_RESULT: 0x8866,
    getExtension(name) {
      extLookups += 1;
      return name === 'EXT_disjoint_timer_query_webgl2' ? ext : null;
    },
    createQuery() {
      return { id: ++querySeq };
    },
    beginQuery(target, query) {
      assert.equal(target, ext.TIME_ELAPSED_EXT);
      readyByQuery.set(query, false);
    },
    endQuery(target) {
      assert.equal(target, ext.TIME_ELAPSED_EXT);
      const nextNs = elapsedNsQueue.length > 0 ? elapsedNsQueue.shift() : null;
      // Mark the most recently begun query ready with queued result (if provided).
      const keys = Array.from(readyByQuery.keys());
      const latest = keys[keys.length - 1];
      if (latest && nextNs !== null) {
        readyByQuery.set(latest, true);
        resultByQuery.set(latest, nextNs);
      }
    },
    getQueryParameter(query, pname) {
      if (pname === this.QUERY_RESULT_AVAILABLE) {
        return Boolean(readyByQuery.get(query));
      }
      if (pname === this.QUERY_RESULT) {
        return resultByQuery.get(query) ?? 0;
      }
      return 0;
    },
    getParameter(pname) {
      if (pname === ext.GPU_DISJOINT_EXT) {
        return disjointFlag;
      }
      return 0;
    },
    deleteQuery() {
      deletedCount += 1;
    },
    setDisjoint(v) {
      disjointFlag = Boolean(v);
    },
    get extensionLookupCount() {
      return extLookups;
    },
    get deletedQueryCount() {
      return deletedCount;
    },
  };
}

/* ============================================================================
 * 1. Ring Buffer Capacity (3,600 frames) & FIFO Wrap-Around
 * ========================================================================== */

test('WP-00-03: captures continuous 3,600-frame ring buffer and wraps FIFO accurately', () => {
  let fakeNow = 0;
  const probe = new FrameProbe({ now: () => fakeNow });

  assert.equal(probe.capacity, DEFAULT_FRAME_PROBE_CAPACITY);
  assert.equal(probe.capacity, 3600);
  assert.ok(probe.frames instanceof Float32Array);
  assert.equal(probe.frames.length, 3600);

  const renderer = createMockRenderer({ calls: 185, triangles: 410000, geometries: 120, textures: 32 });

  // Frame 0 establishes the clock anchor and must return null (never fabricates 0ms frame).
  probe.begin(fakeNow);
  const firstResult = probe.finish(renderer, 16);
  assert.equal(firstResult, null);
  assert.equal(probe.count, 0);

  // Feed 3,600 measured frames with exact integer inter-frame intervals [1..3600].
  let frameClock = 0;
  for (let i = 1; i <= 3600; i++) {
    frameClock += i;
    fakeNow = frameClock;
    probe.begin(frameClock);
    const w0 = probe.start();
    fakeNow += 0.25;
    probe.end('world', w0);
    const r0 = probe.start();
    fakeNow += 0.5;
    probe.end('renderSubmit', r0);
    const sample = probe.finish(renderer, Math.min(50, i));
    assert.ok(sample !== null);
    assert.equal(sample.frameIndex, i - 1);
    assert.equal(sample.rawFrameMs, i);
  }

  const snap = probe.snapshot();
  assert.equal(snap.percentiles.count, 3600);
  assert.equal(snap.percentiles.p50Ms, 1800);
  assert.equal(snap.percentiles.p95Ms, 3420);
  assert.equal(snap.percentiles.p99Ms, 3564);
  assert.equal(snap.percentiles.maxMs, 3600);
  assert.equal(snap.percentiles.longFrames, 3550); // 51..3600

  const samples = probe.getSamples();
  assert.equal(samples.length, 3600);
  assert.equal(samples[0].frameIndex, 0);
  assert.equal(samples[0].rawFrameMs, 1);
  assert.equal(samples[3599].frameIndex, 3599);
  assert.equal(samples[3599].rawFrameMs, 3600);

  // Push 400 smooth 16ms frames to verify ring-buffer wrap-around and sliding-window longFrames.
  let t = frameClock;
  for (let i = 0; i < 400; i++) {
    t += 16;
    probe.begin(t);
    probe.finish(renderer, 16);
  }

  const wrappedSnap = probe.snapshot();
  assert.equal(wrappedSnap.percentiles.count, 3600);
  assert.equal(wrappedSnap.totalFrames, 4000);
  // Oldest 400 frames (1..400) evicted: 1..50 were non-long (50), 51..400 were long (350).
  // Remaining long frames in window: 3550 - 350 = 3200.
  assert.equal(wrappedSnap.percentiles.longFrames, 3200);

  const wrappedSamples = probe.getSamples();
  assert.equal(wrappedSamples.length, 3600);
  assert.equal(wrappedSamples[0].frameIndex, 400);
  assert.equal(wrappedSamples[0].rawFrameMs, 401);
  assert.equal(wrappedSamples[3599].frameIndex, 3999);
  assert.equal(wrappedSamples[3599].rawFrameMs, 16);
});

/* ============================================================================
 * 2. Exact Percentile Math (P50 / P95 / P99 / Max / FPS) & Per-Span Stats
 * ========================================================================== */

test('WP-00-03: computes exact P50/P95/P99/FPS and per-span P95/max/averages', () => {
  const probe = new FrameProbe(256);
  const renderer = createMockRenderer();

  // Anchor frame at t = 1000.
  probe.begin(1000);
  probe.finish(renderer, 16);

  // Feed 100 frames with rawFrameMs = 1, 2, ..., 100 ms.
  let t = 1000;
  for (let i = 1; i <= 100; i++) {
    t += i;
    probe.begin(t);
    probe.end('raf', 0, i * 0.5);
    probe.end('simulation', 0, i * 0.25);
    probe.end('world', 0, i * 0.5);
    probe.end('npc', 0, i * 0.125);
    probe.end('animation', 0, 1.5);
    // Test multiple calls to the same span accumulating within one frame.
    probe.end('raycast', 10, 10.5);
    probe.end('raycast', 20, 21.0); // total raycast = 1.5 ms, 2 calls
    probe.end('physics', 0, 0.75);
    probe.end('ui', 0, 0.5);
    probe.end('renderSubmit', 0, 2.0);
    probe.end('customWaterPass', 0, i * 0.25);
    probe.finish(renderer, Math.min(50, i));
  }

  const snap = probe.snapshot();
  const sum1To100 = (100 * 101) / 2; // 5050
  const expectedFps = (1000 * 100) / sum1To100;

  assert.equal(snap.percentiles.count, 100);
  assert.equal(snap.percentiles.p50Ms, 50);
  assert.equal(snap.percentiles.p95Ms, 95);
  assert.equal(snap.percentiles.p99Ms, 99);
  assert.equal(snap.percentiles.maxMs, 100);
  assert.equal(snap.percentiles.longFrames, 50); // 51..100 strictly > 50
  assert.ok(Math.abs(snap.percentiles.fps - expectedFps) < 1e-6);

  // Per-span P95 / max / avg verification.
  assert.equal(snap.spanP95Ms.world, 47.5); // 95 * 0.5
  assert.equal(snap.spanMaxMs.world, 50);   // 100 * 0.5
  assert.ok(Math.abs(snap.spanAveragesMs.world - 25.25) < 1e-6);

  assert.equal(snap.spanP95Ms.simulation, 23.75);
  assert.equal(snap.spanMaxMs.simulation, 25);

  assert.equal(snap.spanP95Ms.npc, 11.875);
  assert.equal(snap.spanMaxMs.npc, 12.5);

  assert.equal(snap.spanAveragesMs.raycast, 1.5);
  assert.equal(snap.spanP95Ms.raycast, 1.5);
  assert.equal(snap.spanMaxMs.raycast, 1.5);
  assert.equal(snap.spanCallsAvg.raycast, 2);

  assert.equal(snap.spanP95Ms.renderSubmit, 2);
  assert.equal(snap.spanMaxMs.renderSubmit, 2);

  // Custom span verified in both snapshot and materialized FrameSample.
  assert.equal(snap.spanP95Ms.customWaterPass, 23.75);
  assert.equal(snap.spanMaxMs.customWaterPass, 25);

  const lastSample = probe.getSamples(1)[0];
  assert.equal(lastSample.spans.rafMs, 50);
  assert.equal(lastSample.spans.simulationMs, 25);
  assert.equal(lastSample.spans.worldMs, 50);
  assert.equal(lastSample.spans.npcMs, 12.5);
  assert.equal(lastSample.spans.animationMs, 1.5);
  assert.equal(lastSample.spans.raycastMs, 1.5);
  assert.equal(lastSample.spans.physicsMs, 0.75);
  assert.equal(lastSample.spans.uiMs, 0.5);
  assert.equal(lastSample.spans.renderMs, 2);
  assert.equal(lastSample.spans.customWaterPass, 25);

  // Helper edge cases.
  assert.equal(computePercentileSorted([], 0.95), null);
  assert.equal(computePercentileSorted([42], 0.5), 42);
  assert.equal(computePercentileSorted([42], 0.99), 42);
});

/* ============================================================================
 * 3. Unclamped rawFrameMs vs Clamped simStepMs Separation
 * ========================================================================== */

test('WP-00-03: separates real unclamped wall-clock frame delta from clamped simStepMs', () => {
  const probe = new FrameProbe(16);
  const renderer = createMockRenderer();

  probe.begin(0);
  probe.finish(renderer, 16);

  // Simulate a 120ms stutter where main.js clamps dt to 50ms.
  probe.begin(120);
  const s1 = probe.finish(renderer, 50);
  assert.equal(s1.rawFrameMs, 120);
  assert.equal(s1.simStepMs, 50);
  assert.equal(s1.longTask, true);

  // Simulate a normal 20ms frame.
  probe.begin(140);
  const s2 = probe.finish(renderer, 20);
  assert.equal(s2.rawFrameMs, 20);
  assert.equal(s2.simStepMs, 20);
  assert.equal(s2.longTask, false);

  const snap = probe.snapshot();
  assert.equal(snap.percentiles.count, 2);
  assert.equal(snap.percentiles.maxMs, 120);
  assert.equal(snap.percentiles.longFrames, 1);
  // Real FPS = 2000 / (120 + 20) = 14.2857..., NOT distorted by clamped simStepMs (50 + 20 = 70 -> 28.57).
  assert.ok(Math.abs(snap.percentiles.fps - 2000 / 140) < 1e-5);
  assert.equal(snap.simStepAvgMs, 35);
  assert.equal(snap.simStepMaxMs, 50);
});

/* ============================================================================
 * 4. Honest Null Handling (GPU / JS Heap / ShadowCalls / Programs) + WebGL2 Query
 * ========================================================================== */

test('WP-00-03: records null when GPU timer and performance.memory are unavailable (never fakes GPU time)', () => {
  // Default FrameProbe in Node has no performance.memory and no WebGL2 timer query.
  const probe = new FrameProbe({ capacity: 32 });
  const renderer = createMockRenderer({
    calls: 210,
    triangles: 480000,
    geometries: 140,
    textures: 55,
    programs: undefined,
    gl: null,
  });

  probe.begin(0);
  probe.finish(renderer, 16);

  probe.begin(16);
  // Large JS renderSubmit time MUST NOT leak into gpuTimeMs.
  probe.end('renderSubmit', 100, 114.5);
  const sample = probe.finish(renderer, 16);

  assert.equal(sample.spans.renderMs, 14.5);
  assert.equal(sample.gpuTimeMs, null);
  assert.equal(sample.usedJsHeapBytes, null);
  assert.equal(sample.shadowCalls, null);
  assert.equal(sample.programs, null);
  assert.equal(renderer.resetCallCount, 0, 'FrameProbe MUST NOT call renderer.info.reset()');

  const snap = probe.snapshot();
  assert.equal(snap.gpuTimeMs, null);
  assert.equal(snap.usedJsHeapBytes, null);
  assert.equal(snap.shadowCalls, null);
  assert.equal(snap.programs, null);
  assert.equal(snap.calls, 210);
  assert.equal(snap.triangles, 480000);
  assert.equal(snap.geometries, 140);
  assert.equal(snap.textures, 55);
});

test('WP-00-03: supports async EXT_disjoint_timer_query_webgl2 and discards disjoint readings', () => {
  const mockGl = createMockWebGL2Context({
    disjoint: false,
    elapsedNsQueue: [8_500_000, 12_250_000],
  });
  const renderer = createMockRenderer({ gl: mockGl, shadowCalls: 42 });
  const probe = new FrameProbe({
    capacity: 32,
    getJsHeapBytes: () => 128 * 1024 * 1024,
  });

  // Anchor frame
  probe.begin(0);
  probe.finish(renderer, 16);

  // Frame 1: valid GPU timer result (8.5 ms)
  probe.begin(16);
  assert.equal(probe.beginGpuQuery(renderer), true);
  probe.endGpuQuery();
  const s1 = probe.finish(renderer, 16);
  assert.equal(s1.gpuTimeMs, 8.5);
  assert.equal(s1.usedJsHeapBytes, 128 * 1024 * 1024);
  assert.equal(s1.shadowCalls, 42);
  assert.equal(mockGl.extensionLookupCount, 1, 'gl.getExtension must be cached, not called per frame');

  // Frame 2: GPU disjoint event occurs -> MUST discard result (record null)
  mockGl.setDisjoint(true);
  probe.begin(32);
  assert.equal(probe.beginGpuQuery(renderer), true);
  probe.endGpuQuery();
  const s2 = probe.finish(renderer, 16);
  assert.equal(s2.gpuTimeMs, null);
  assert.equal(mockGl.extensionLookupCount, 1);

  probe.dispose();
  assert.ok(mockGl.deletedQueryCount >= 1);
});

/* ============================================================================
 * 5. Performance.d.ts Contract Compliance, exportJson(), reset(), Global Hook
 * ========================================================================== */

test('WP-00-03: snapshot(), FrameSample, exportJson(), and reset() match Performance.d.ts', () => {
  const meta = {
    contractVersion: 1,
    machineModel: 'Apple M3 Max',
    osVersion: 'macOS 15.0',
    runtimeEngine: 'webkit_tauri',
    runtimeVersion: '2.1.1',
    cssWidth: 1440,
    cssHeight: 900,
    dpr: 2,
    qualityTier: 'standard',
    worldSeed: 'CINDER-7042-GORGE',
    spawnCoords: { x: 0, y: 0, z: 5 },
    cameraPose: { position: { x: 0, y: 12, z: 24 }, target: { x: 0, y: 0, z: 5 } },
    replayId: null,
    cacheState: 'cold',
    scenarioId: 'town',
    warmupFrames: 0,
    measuredFrames: 0,
    capturedAtUtc: '2026-12-13T00:00:00.000Z',
  };

  const probe = new FrameProbe({ capacity: 64, meta });
  const renderer = createMockRenderer({ calls: 150, triangles: 250000, geometries: 90, textures: 30, programs: [1, 2] });

  // Empty snapshot check
  const emptySnap = probe.snapshot();
  assert.equal(emptySnap.percentiles.count, 0);
  assert.equal(emptySnap.percentiles.fps, null);
  assert.equal(emptySnap.percentiles.p50Ms, null);
  assert.equal(emptySnap.percentiles.p95Ms, null);
  assert.equal(emptySnap.percentiles.p99Ms, null);
  assert.equal(emptySnap.percentiles.maxMs, null);
  assert.equal(emptySnap.percentiles.longFrames, 0);
  for (const name of BUILTIN_SPAN_NAMES) {
    assert.equal(emptySnap.spanAveragesMs[name], 0);
    assert.equal(emptySnap.spanP95Ms[name], 0);
    assert.equal(emptySnap.spanMaxMs[name], 0);
  }

  // Record 5 frames (anchor + 5)
  probe.begin(0);
  probe.finish(renderer, 16);
  for (let i = 1; i <= 5; i++) {
    probe.begin(i * 16);
    probe.recordShadowCalls(24);
    probe.end('world', 0, 2.5);
    probe.end('render', 0, 3.0); // alias for renderSubmit -> spans.renderMs
    probe.finish(renderer, 16);
  }

  const snap = probe.snapshot();
  assert.equal(snap.meta.contractVersion, 1);
  assert.equal(snap.meta.worldSeed, 'CINDER-7042-GORGE');
  assert.equal(snap.meta.measuredFrames, 5);
  assert.equal(snap.calls, 150);
  assert.equal(snap.shadowCalls, 24);
  assert.equal(snap.triangles, 250000);
  assert.equal(snap.geometries, 90);
  assert.equal(snap.textures, 30);
  assert.equal(snap.programs, 2);
  assert.equal(snap.spanP95Ms.renderSubmit, 3);
  assert.equal(snap.spanMaxMs.renderSubmit, 3);

  // exportJson round-trip check
  const parsed = JSON.parse(probe.exportJson({ includeSamples: true }));
  assert.equal(parsed.schemaVersion, 1);
  assert.equal(parsed.snapshot.percentiles.count, 5);
  assert.equal(parsed.samples.length, 5);
  for (const s of parsed.samples) {
    for (const key of [
      'frameIndex',
      'timestampMs',
      'rawFrameMs',
      'simStepMs',
      'spans',
      'calls',
      'shadowCalls',
      'triangles',
      'geometries',
      'textures',
      'programs',
      'usedJsHeapBytes',
      'gpuTimeMs',
      'longTask',
    ]) {
      assert.ok(key in s, `FrameSample missing required key: ${key}`);
    }
    for (const spanKey of [
      'rafMs',
      'simulationMs',
      'worldMs',
      'npcMs',
      'animationMs',
      'raycastMs',
      'physicsMs',
      'uiMs',
      'renderMs',
    ]) {
      assert.equal(typeof s.spans[spanKey], 'number', `FrameSpanTimings missing number key: ${spanKey}`);
    }
  }

  // reset() clears everything cleanly
  probe.reset();
  const afterReset = probe.snapshot();
  assert.equal(afterReset.percentiles.count, 0);
  assert.equal(afterReset.percentiles.fps, null);
  assert.equal(afterReset.percentiles.longFrames, 0);
  assert.equal(afterReset.calls, 0);
  assert.equal(afterReset.shadowCalls, null);
  assert.equal(afterReset.programs, null);
  assert.equal(afterReset.gpuTimeMs, null);
  assert.equal(probe.getSamples().length, 0);
});

test('WP-00-03: createGlobalFrameProbe() exposes window.__CINDER_FRAME_PROBE__ cleanly', () => {
  const mockWindow = {};
  const p1 = createGlobalFrameProbe({ target: mockWindow });
  assert.ok(p1 instanceof FrameProbe);
  assert.equal(mockWindow[GLOBAL_FRAME_PROBE_KEY], p1);
  assert.equal(mockWindow.__CINDER_FRAME_PROBE__, p1);

  // Calling again returns existing instance unless replace: true.
  const p2 = createGlobalFrameProbe({ target: mockWindow });
  assert.strictEqual(p2, p1);

  const p3 = createGlobalFrameProbe({ target: mockWindow, replace: true, capacity: 120 });
  assert.notStrictEqual(p3, p1);
  assert.equal(p3.capacity, 120);
  assert.strictEqual(mockWindow.__CINDER_FRAME_PROBE__, p3);

  // Safe in Node when window is absent.
  const nodeProbe = createGlobalFrameProbe();
  assert.ok(nodeProbe instanceof FrameProbe);
});

/* ============================================================================
 * 6. Hot-Path Self-Overhead (<= 0.3ms/frame) & Zero Per-Frame Object Allocation
 * ========================================================================== */

test('WP-00-03: hot path (begin/start/end/finish) reuses sample object and stays <= 0.3ms/frame', () => {
  const probe = new FrameProbe(3600);
  const renderer = createMockRenderer();

  // Warmup JIT
  probe.begin(performance.now());
  probe.finish(renderer, 16.67);
  for (let i = 0; i < 200; i++) {
    probe.begin(performance.now());
    const t0 = probe.start();
    probe.end('world', t0);
    probe.end('renderSubmit', t0);
    probe.finish(renderer, 16.67);
  }
  probe.reset();

  // Measure 3,600 full hot-loop iterations covering all 8 named spans.
  probe.begin(performance.now());
  probe.finish(renderer, 16.67);

  let firstSampleRef = null;
  let firstSpansRef = null;
  const benchStart = performance.now();

  for (let i = 0; i < 3600; i++) {
    const frameNow = benchStart + (i + 1) * 16.666;
    probe.begin(frameNow);

    const sSim = probe.start();
    probe.end('simulation', sSim);
    const sWorld = probe.start();
    probe.end('world', sWorld);
    const sNpc = probe.start();
    probe.end('npc', sNpc);
    const sAnim = probe.start();
    probe.end('animation', sAnim);
    const sRay = probe.start();
    probe.end('raycast', sRay);
    const sPhys = probe.start();
    probe.end('physics', sPhys);
    const sUi = probe.start();
    probe.end('ui', sUi);
    const sRender = probe.start();
    probe.end('renderSubmit', sRender);

    const sample = probe.finish(renderer, 16.666);
    if (i === 0) {
      firstSampleRef = sample;
      firstSpansRef = sample.spans;
    } else {
      assert.strictEqual(sample, firstSampleRef, 'finish() must reuse sample object (zero hot-path allocations)');
      assert.strictEqual(sample.spans, firstSpansRef, 'finish() must reuse spans object (zero hot-path allocations)');
    }
  }

  const totalElapsedMs = performance.now() - benchStart;
  const perFrameOverheadMs = totalElapsedMs / 3600;

  assert.equal(probe.count, 3600);
  assert.ok(
    perFrameOverheadMs <= 0.3,
    `FrameProbe self-overhead ${perFrameOverheadMs.toFixed(5)}ms/frame exceeded 0.3ms budget`
  );
});

/* ============================================================================
 * 7. Baseline World Bench CLI & Honest CPU-Only Labeling
 * ========================================================================== */

test('WP-00-03: baseline-world-bench CLI defaults and end-to-end --frames=2 --json smoke check', async () => {
  const defaults = parseCliArgs([]);
  assert.equal(defaults.seed, 'CINDER-7042-GORGE');
  assert.equal(defaults.focusX, 0);
  assert.equal(defaults.focusZ, 5);
  assert.equal(defaults.frames, 25);
  assert.equal(defaults.fastBoot, true);
  assert.equal(defaults.renderRadius, 3);
  assert.equal(defaults.json, false);

  const parsed = parseCliArgs(['--frames=10', '--json', '--seed=TEST-SEED']);
  assert.equal(parsed.frames, 10);
  assert.equal(parsed.json, true);
  assert.equal(parsed.seed, 'TEST-SEED');

  const { stdout } = await execFileAsync(process.execPath, [BENCH_SCRIPT, '--frames=2', '--json'], {
    cwd: REPO_ROOT,
    timeout: 180000,
    maxBuffer: 10 * 1024 * 1024,
  });

  const report = JSON.parse(stdout);
  assert.equal(report.environment, 'node-cpu-only');
  assert.equal(report.gpuMeasured, false);
  assert.equal(report.isRealGpuFps, false);
  assert.equal(report.config.seed, 'CINDER-7042-GORGE');
  assert.deepEqual(report.config.focus, { x: 0, z: 5 });
  assert.equal(report.config.frames, 2);
  assert.equal(report.meta.runtimeEngine, 'node_headless');
  assert.equal(report.meta.worldSeed, 'CINDER-7042-GORGE');
  assert.equal(report.frameProbeSnapshot.percentiles.count, 2);
  assert.equal(report.frameProbeSnapshot.gpuTimeMs, null);
  assert.equal(report.frameProbeSnapshot.usedJsHeapBytes, null);
  assert.equal(report.frameProbeSnapshot.calls, 0);
  assert.ok(report.worldTickSummary.firstUpdateMs > 0);
  assert.ok(report.sceneInventory.sceneNodes > 0);
  assert.ok(report.sceneInventory.theoreticalSceneTriangles > 0);
});
