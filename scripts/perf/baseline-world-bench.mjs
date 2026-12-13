#!/usr/bin/env node
/**
 * @file scripts/perf/baseline-world-bench.mjs
 * WP-00-03 Reproducible Node CPU-Only World Tick Harness.
 *
 * Reproduces the baseline world construction and streaming benchmark from
 * V19_DEEP_AUDIT_AND_REMEDIATION_PLAN.md (Section 1.0.1 & WP-00-03):
 *   - Fixed default seed: CINDER-7042-GORGE
 *   - Fixed default focus: (0, 5)
 *   - Real THREE.Scene, MacroWorldGraph, UnifiedOpenWorldDirector
 *   - fastBoot: true, renderRadius: 3, dt: 1/60 s
 *
 * RED LINE:
 *   This harness runs strictly in Node.js CPU-only mode (`environment: 'node-cpu-only'`,
 *   `gpuMeasured: false`). It executes NO WebGL2 draw calls, NO shader compilation,
 *   NO compositor/vsync, and NO main.js UI/render loop.
 *   Node CPU world tick timings MUST NEVER be reported as real GPU FPS.
 *
 * Usage:
 *   node scripts/perf/baseline-world-bench.mjs [--frames=25] [--json]
 *   node scripts/perf/baseline-world-bench.mjs --frames=55 --seed=CINDER-7042-GORGE --json
 */

import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FrameProbe, computePercentileSorted } from '../../src/diagnostics/FrameProbe.js';

export const DEFAULT_BENCH_CONFIG = Object.freeze({
  seed: 'CINDER-7042-GORGE',
  focusX: 0,
  focusZ: 5,
  frames: 25,
  renderRadius: 3,
  fastBoot: true,
  dtSec: 1 / 60,
  json: false,
  includeTicks: false,
});

function round2(v) {
  return typeof v === 'number' && Number.isFinite(v) ? Math.round(v * 100) / 100 : null;
}

function round3(v) {
  return typeof v === 'number' && Number.isFinite(v) ? Math.round(v * 1000) / 1000 : null;
}

export function parseCliArgs(argv) {
  const cfg = { ...DEFAULT_BENCH_CONFIG, help: false };

  for (let i = 0; i < argv.length; i++) {
    const raw = argv[i];
    if (raw === '--help' || raw === '-h') {
      cfg.help = true;
      continue;
    }
    if (raw === '--json') {
      cfg.json = true;
      continue;
    }
    if (raw === '--include-ticks') {
      cfg.includeTicks = true;
      continue;
    }

    let key = raw;
    let val = null;
    const eqIdx = raw.indexOf('=');
    if (eqIdx !== -1) {
      key = raw.slice(0, eqIdx);
      val = raw.slice(eqIdx + 1);
    } else if (raw.startsWith('--') && i + 1 < argv.length && !argv[i + 1].startsWith('--')) {
      val = argv[++i];
    }

    switch (key) {
      case '--frames': {
        const parsed = Number.parseInt(val, 10);
        if (!Number.isInteger(parsed) || parsed < 1) {
          throw new Error(`Invalid --frames value: "${val}" (expected positive integer)`);
        }
        cfg.frames = parsed;
        break;
      }
      case '--seed':
        if (val) cfg.seed = String(val);
        break;
      case '--focus-x': {
        const parsed = Number(val);
        if (!Number.isFinite(parsed)) throw new Error(`Invalid --focus-x value: "${val}"`);
        cfg.focusX = parsed;
        break;
      }
      case '--focus-z': {
        const parsed = Number(val);
        if (!Number.isFinite(parsed)) throw new Error(`Invalid --focus-z value: "${val}"`);
        cfg.focusZ = parsed;
        break;
      }
      case '--render-radius': {
        const parsed = Number.parseInt(val, 10);
        if (!Number.isInteger(parsed) || parsed < 1) {
          throw new Error(`Invalid --render-radius value: "${val}"`);
        }
        cfg.renderRadius = parsed;
        break;
      }
      case '--fast-boot':
        cfg.fastBoot = val !== 'false' && val !== '0';
        break;
      case '--dt': {
        const parsed = Number(val);
        if (!Number.isFinite(parsed) || parsed <= 0) {
          throw new Error(`Invalid --dt value: "${val}"`);
        }
        cfg.dtSec = parsed;
        break;
      }
      default:
        throw new Error(`Unknown CLI argument: "${raw}" (use --help for usage)`);
    }
  }

  return cfg;
}

function printHelp() {
  console.log(
    [
      'Usage: node scripts/perf/baseline-world-bench.mjs [options]',
      '',
      'Reproducible Node.js CPU-only world tick harness (environment: node-cpu-only, gpuMeasured: false).',
      'NEVER report output timings as real GPU FPS.',
      '',
      'Options:',
      '  --frames=N           Number of world update ticks to execute (default: 25)',
      '  --seed=SEED          World seed string (default: CINDER-7042-GORGE)',
      '  --focus-x=X          Fixed world focus X coordinate (default: 0)',
      '  --focus-z=Z          Fixed world focus Z coordinate (default: 5)',
      '  --render-radius=R    Chunk render radius (default: 3)',
      '  --fast-boot=BOOL     UnifiedOpenWorldDirector fastBoot flag (default: true)',
      '  --dt=SECONDS         Fixed simulation step in seconds (default: 0.0166667)',
      '  --json               Emit pure JSON report to stdout',
      '  --include-ticks      Include every per-tick duration in JSON output',
      '  -h, --help           Show this help text',
    ].join('\n')
  );
}

function collectSceneInventory(scene) {
  let sceneNodes = 0;
  let meshCount = 0;
  let instancedMeshCount = 0;
  let shadowCastingMeshCount = 0;
  let theoreticalSceneTriangles = 0;
  const uniqueGeometries = new Set();

  scene.traverse((obj) => {
    sceneNodes += 1;
    if (!obj || !obj.isMesh) return;

    if (obj.isInstancedMesh) {
      instancedMeshCount += 1;
    } else {
      meshCount += 1;
    }

    if (obj.castShadow) {
      shadowCastingMeshCount += 1;
    }

    const geom = obj.geometry;
    if (!geom) return;
    if (geom.uuid) {
      uniqueGeometries.add(geom.uuid);
    }

    let baseTriangles = 0;
    if (geom.index && typeof geom.index.count === 'number') {
      baseTriangles = geom.index.count / 3;
    } else if (geom.attributes?.position && typeof geom.attributes.position.count === 'number') {
      baseTriangles = geom.attributes.position.count / 3;
    }

    const instanceMul = obj.isInstancedMesh ? Math.max(0, Number(obj.count) || 0) : 1;
    theoreticalSceneTriangles += baseTriangles * instanceMul;
  });

  return {
    note: 'Scene graph geometry inventory (NOT GPU visible draw calls or submitted triangles)',
    sceneNodes,
    meshCount,
    instancedMeshCount,
    shadowCastingMeshCount,
    uniqueGeometryCount: uniqueGeometries.size,
    theoreticalSceneTriangles: Math.round(theoreticalSceneTriangles),
  };
}

export async function runBaselineWorldBench(userOptions = {}) {
  const cfg = { ...DEFAULT_BENCH_CONFIG, ...userOptions };
  const simStepMs = cfg.dtSec * 1000;

  const tImport0 = performance.now();
  const [THREE, { MacroWorldGraph }, { UnifiedOpenWorldDirector }] = await Promise.all([
    import('three'),
    import('../../src/world/MacroWorldGraph.js'),
    import('../../src/world/UnifiedOpenWorldDirector.js'),
  ]);
  const importMs = performance.now() - tImport0;

  const scene = new THREE.Scene();

  const tMacro0 = performance.now();
  const macroGraph = new MacroWorldGraph(cfg.seed);
  const macroGraphMs = performance.now() - tMacro0;

  const tDir0 = performance.now();
  const director = new UnifiedOpenWorldDirector({
    scene,
    seed: cfg.seed,
    macroGraph,
    fastBoot: cfg.fastBoot,
    renderRadius: cfg.renderRadius,
  });
  const directorConstructMs = performance.now() - tDir0;

  const cpus = os.cpus();
  const meta = {
    contractVersion: 1,
    machineModel: cpus?.[0]?.model || 'unknown',
    osVersion: `${os.type()} ${os.release()} (${os.arch()})`,
    runtimeEngine: 'node_headless',
    runtimeVersion: process.version,
    cssWidth: 0,
    cssHeight: 0,
    dpr: 0,
    qualityTier: 'standard',
    worldSeed: cfg.seed,
    spawnCoords: { x: cfg.focusX, y: 0, z: cfg.focusZ },
    cameraPose: {
      position: { x: cfg.focusX, y: 0, z: cfg.focusZ },
      target: { x: cfg.focusX, y: 0, z: cfg.focusZ },
    },
    replayId: null,
    cacheState: 'cold',
    scenarioId: 'custom',
    warmupFrames: 0,
    measuredFrames: cfg.frames,
    capturedAtUtc: new Date().toISOString(),
  };

  const probe = new FrameProbe({
    capacity: Math.max(3600, cfg.frames),
    meta,
  });

  // Establish frame-0 clock anchor immediately before Tick 1 so every tick 1..N
  // records its exact wall-clock CPU duration and aligned 'world' span.
  const loopAnchorMs = performance.now();
  probe.begin(loopAnchorMs);
  probe.finish(null, 0);

  const tickDurationsMs = new Array(cfg.frames);
  let elapsedSec = 0;

  for (let i = 0; i < cfg.frames; i++) {
    elapsedSec += cfg.dtSec;
    const worldStart = probe.start();
    director.update(cfg.focusX, cfg.focusZ, cfg.dtSec, elapsedSec);
    const tickEnd = performance.now();

    probe.begin(tickEnd);
    probe.end('world', worldStart, tickEnd);
    probe.finish(null, simStepMs);

    tickDurationsMs[i] = tickEnd - worldStart;
  }

  const snapshot = probe.snapshot();
  const sortedTicks = Float64Array.from(tickDurationsMs).sort();
  const longTicksOver50Ms = tickDurationsMs.filter((ms) => ms > 50).length;

  // Steady-state slice: ticks after initial streaming burst (ticks 15..N, or last 5 ticks if N <= 15).
  const steadyStartIdx = cfg.frames > 15 ? 14 : Math.max(0, cfg.frames - Math.min(5, cfg.frames));
  const steadySlice = tickDurationsMs.slice(steadyStartIdx);
  const steadyAvgMs =
    steadySlice.length > 0
      ? steadySlice.reduce((sum, v) => sum + v, 0) / steadySlice.length
      : null;

  const sceneInventory = collectSceneInventory(scene);
  const rawStreamingStats =
    typeof director.getStreamingStats === 'function' ? director.getStreamingStats() : null;
  const streamingStats = rawStreamingStats
    ? {
        focusX: rawStreamingStats.focusX,
        focusZ: rawStreamingStats.focusZ,
        activeRenderRadiusChunks: rawStreamingStats.activeRenderRadiusChunks,
        loadedChunks: rawStreamingStats.loadedChunks,
        loadedComplexes: rawStreamingStats.loadedComplexes,
        loadedKingdomSettlements: rawStreamingStats.loadedKingdomSettlements,
        loadedScenicLandmarks: rawStreamingStats.loadedScenicLandmarks,
        loadedWonders: rawStreamingStats.loadedWonders,
        activePatrolSquads: rawStreamingStats.activePatrolSquads,
        totalFaunaPopulation: rawStreamingStats.totalFaunaPopulation,
        materializedFaunaRigs: rawStreamingStats.materializedFaunaRigs,
        distantHorizonsActiveLodChunks: rawStreamingStats.distantHorizons?.activeLodChunks ?? null,
      }
    : null;

  const mem = process.memoryUsage();
  const nodeProcessMemory = {
    note: 'Node.js process.memoryUsage() — separate from browser performance.memory / WKWebView JS heap',
    rssBytes: mem.rss,
    heapTotalBytes: mem.heapTotal,
    heapUsedBytes: mem.heapUsed,
    externalBytes: mem.external,
  };

  if (typeof director.dispose === 'function') {
    try {
      director.dispose();
    } catch {
      // Ignore cleanup errors during headless Node teardown.
    }
  }
  probe.dispose();

  const report = {
    schemaVersion: 1,
    environment: 'node-cpu-only',
    gpuMeasured: false,
    isRealGpuFps: false,
    warning:
      'Node.js CPU-only world tick harness (no WebGL2 rendering, no compositor/vsync, no UI). Never report these CPU timings as real GPU FPS.',
    config: {
      seed: cfg.seed,
      focus: { x: cfg.focusX, z: cfg.focusZ },
      frames: cfg.frames,
      renderRadius: cfg.renderRadius,
      fastBoot: cfg.fastBoot,
      dtSec: cfg.dtSec,
    },
    meta,
    startupMs: {
      importMs: round2(importMs),
      macroGraphMs: round2(macroGraphMs),
      directorConstructMs: round2(directorConstructMs),
      totalBootMs: round2(importMs + macroGraphMs + directorConstructMs),
    },
    worldTickSummary: {
      frames: cfg.frames,
      firstUpdateMs: round2(tickDurationsMs[0] ?? null),
      secondUpdateMs: round2(tickDurationsMs[1] ?? null),
      tick14Ms: round2(tickDurationsMs[13] ?? null),
      steadyRangeLabel: `ticks ${steadyStartIdx + 1}..${cfg.frames}`,
      steadyAvgMs: round2(steadyAvgMs),
      minMs: round2(sortedTicks[0] ?? null),
      p50Ms: round2(computePercentileSorted(sortedTicks, 0.50)),
      p95Ms: round2(computePercentileSorted(sortedTicks, 0.95)),
      p99Ms: round2(computePercentileSorted(sortedTicks, 0.99)),
      maxMs: round2(sortedTicks[sortedTicks.length - 1] ?? null),
      longTicksOver50Ms,
    },
    frameProbeSnapshot: snapshot,
    sceneInventory,
    streamingStats,
    nodeProcessMemory,
  };

  if (cfg.includeTicks) {
    report.tickDurationsMs = tickDurationsMs.map(round3);
  }

  return report;
}

function formatHumanReport(report) {
  const s = report.startupMs;
  const w = report.worldTickSummary;
  const inv = report.sceneInventory;
  const p = report.frameProbeSnapshot;

  return [
    '========================================================================',
    '  WP-00-03 Baseline World Benchmark [NODE CPU-ONLY | GPU NOT MEASURED]',
    '  WARNING: Do NOT report Node CPU world tick timings as real GPU FPS.',
    '========================================================================',
    `Environment      : ${report.environment} (gpuMeasured=${report.gpuMeasured}, runtime=${report.meta.runtimeEngine} ${report.meta.runtimeVersion})`,
    `Host             : ${report.meta.machineModel} | ${report.meta.osVersion}`,
    `Config           : seed=${report.config.seed}, focus=(${report.config.focus.x}, ${report.config.focus.z}), frames=${report.config.frames}, renderRadius=${report.config.renderRadius}, fastBoot=${report.config.fastBoot}`,
    '',
    'Startup (CPU-only):',
    `  Module Import  : ${s.importMs} ms`,
    `  MacroWorldGraph: ${s.macroGraphMs} ms`,
    `  WorldDirector  : ${s.directorConstructMs} ms`,
    `  Total Boot     : ${s.totalBootMs} ms`,
    '',
    `World Update Ticks (${w.frames} ticks @ dt=${round3(report.config.dtSec * 1000)}ms):`,
    `  Tick 1 (first) : ${w.firstUpdateMs} ms`,
    `  Tick 2         : ${w.secondUpdateMs ?? 'n/a'} ms`,
    `  Tick 14        : ${w.tick14Ms ?? 'n/a'} ms`,
    `  Steady (${w.steadyRangeLabel}) avg : ${w.steadyAvgMs} ms`,
    `  P50 / P95 / P99 / Max : ${w.p50Ms} / ${w.p95Ms} / ${w.p99Ms} / ${w.maxMs} ms`,
    `  Long ticks (>50ms)    : ${w.longTicksOver50Ms} / ${w.frames}`,
    '',
    'FrameProbe Snapshot (CPU-only telemetry; gpuTimeMs & usedJsHeapBytes explicitly null):',
    `  Buffered count : ${p.percentiles.count}`,
    `  world span P95 : ${round2(p.spanP95Ms.world)} ms (max ${round2(p.spanMaxMs.world)} ms)`,
    `  gpuTimeMs      : ${p.gpuTimeMs}`,
    `  usedJsHeapBytes: ${p.usedJsHeapBytes}`,
    `  renderer calls : ${p.calls} (no WebGL renderer attached)`,
    '',
    'Scene Graph Inventory (NOT GPU draw calls / NOT visible triangles):',
    `  Nodes          : ${inv.sceneNodes}`,
    `  Meshes / Inst  : ${inv.meshCount} / ${inv.instancedMeshCount}`,
    `  Shadow Casters : ${inv.shadowCastingMeshCount}`,
    `  Unique Geoms   : ${inv.uniqueGeometryCount}`,
    `  Theory Tris    : ${inv.theoreticalSceneTriangles.toLocaleString('en-US')}`,
    '========================================================================',
  ].join('\n');
}

async function main() {
  const cfg = parseCliArgs(process.argv.slice(2));
  if (cfg.help) {
    printHelp();
    return;
  }

  const report = await runBaselineWorldBench(cfg);
  if (cfg.json) {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  } else {
    process.stdout.write(`${formatHumanReport(report)}\n`);
  }
}

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirectRun) {
  main().catch((err) => {
    console.error(`[baseline-world-bench] Error: ${err?.stack || err}`);
    process.exitCode = 1;
  });
}
