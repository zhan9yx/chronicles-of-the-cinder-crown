#!/usr/bin/env node
/**
 * @file scripts/engineering/p0-baseline-benchmark.mjs
 * Local Task L11-3: Astra P0 Three-Track Reproducible Baseline Benchmark Harness
 * & Cold-Start Boot Profiler.
 *
 * Implements Astra P0 #1 (`docs/ASTRA_UI_LIGHTING_PERF_AND_NEXT_STEPS.md`):
 * freezes a reproducible cross-track baseline JSON snapshot covering:
 *   1. Git metadata (HEAD, branch, working tree clean status, timestamp) & frozen route config
 *   2. Contract & Asset Pack inventory (reusing check-contracts.mjs, validate-asset-packs.mjs,
 *      and check-asset-craft.mjs without duplicating validation or craft logic)
 *   3. Module graph & cold-start static import fan-out audit of src/main.js & src/title/
 *      (reusing scan-modules.mjs) to quantify concrete P1 bundle-split targets
 *   4. Headless Engine Micro-Benchmark (Node CPU-only, gpuMeasured: false):
 *      - RenderBudget pixel ceiling & Retina DPR clamp matrix
 *      - WarmLightPool 300-frame draw-order-invariant lamp ranking, zero-realloc & timing probe
 *      - DirtyShadowTracker 300-frame stationary shadow-commit count & transition checks
 *      - HudLayoutMetrics exploration/combat occlusion across 1280x800, 1440x900, 1920x1080
 *   5. Optional dist/assets/ production bundle byte inventory (when present)
 *
 * Usage:
 *   node scripts/engineering/p0-baseline-benchmark.mjs
 *   node scripts/engineering/p0-baseline-benchmark.mjs --out /tmp/p0-baseline.json
 *   node scripts/engineering/p0-baseline-benchmark.mjs --compare /tmp/p0-baseline.json
 *   node scripts/engineering/p0-baseline-benchmark.mjs --compare /tmp/p0-baseline.json --out /tmp/p0-after-b7.json --label after-b7
 *   node scripts/engineering/p0-baseline-benchmark.mjs --json [--sample 3] [--frames 300]
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import { checkContracts } from './check-contracts.mjs';
import { validateAssetPacks } from './validate-asset-packs.mjs';
import { runAssetCraftAudit } from './check-asset-craft.mjs';
import { scanModules, parseModuleImports } from './scan-modules.mjs';
import {
  RenderBudget,
  DirtyShadowTracker,
  computeViewportBudget,
  getRenderQualityPreset,
  RENDER_QUALITY_TIER_ORDER,
} from '../../src/engine/RenderBudget.js';
import { WarmLightPool, bakeLampAnchors } from '../../src/engine/WarmLightPool.js';
import {
  CANONICAL_VIEWPORT_PRESETS,
  LIVE_HUD_BUDGETS,
  computeHudModeLayoutMetrics,
  computeCreatorWizardLayoutMetrics,
} from '../../src/ui/hud/HudLayoutMetrics.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const DEFAULT_REPO_ROOT = path.resolve(__dirname, '../..');

export const DEFAULT_BENCHMARK_OPTIONS = Object.freeze({
  root: DEFAULT_REPO_ROOT,
  out: null,
  compare: null,
  current: null,
  label: null,
  seed: 'CINDER-7042-GORGE',
  samplePerPack: 3,
  frames: 300,
  json: false,
  strictWarnings: false,
});

export const CANONICAL_FROZEN_ROUTE = Object.freeze({
  seed: 'CINDER-7042-GORGE',
  timeOfDayHour: 17.5,
  season: 'autumn',
  weather: 'falling_leaves',
  cameraPath: Object.freeze([
    Object.freeze({ waypoint: 'freeport_harbor_gate', pos: [0, 6.5, 18], target: [0, 2.2, 5] }),
    Object.freeze({ waypoint: 'freeport_market_square', pos: [-14, 7.2, 2], target: [-4, 1.8, -6] }),
    Object.freeze({ waypoint: 'freeport_lantern_alley', pos: [12, 5.4, -10], target: [6, 1.6, -16] }),
    Object.freeze({ waypoint: 'outer_wild_trailhead', pos: [42, 8.0, -34], target: [34, 1.5, -42] }),
  ]),
});

function round2(n) {
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
}

function round4(n) {
  return Number.isFinite(n) ? Math.round(n * 10000) / 10000 : null;
}

function percentileSorted(sorted, p) {
  if (!sorted || sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil(sorted.length * p) - 1));
  return sorted[idx];
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes)) return 'n/a';
  const sign = bytes < 0 ? '-' : '';
  const abs = Math.abs(bytes);
  if (abs >= 1024 * 1024) return `${sign}${(abs / (1024 * 1024)).toFixed(2)} MB`;
  if (abs >= 1024) return `${sign}${(abs / 1024).toFixed(1)} KB`;
  return `${sign}${Math.round(abs)} B`;
}

function formatSignedDelta(delta, suffix = '') {
  if (!Number.isFinite(delta)) return 'n/a';
  if (Math.abs(delta) < 1e-9) return `0${suffix}`;
  const sign = delta > 0 ? '+' : '';
  const formatted = Number.isInteger(delta) ? String(delta) : delta.toFixed(2);
  return `${sign}${formatted}${suffix}`;
}

/**
 * Collect git HEAD, branch, clean status, and capture timestamp.
 */
export function collectGitMetadata(repoRoot = DEFAULT_REPO_ROOT) {
  const capturedAtUtc = new Date().toISOString();
  const runGit = (args) =>
    execFileSync('git', args, {
      cwd: repoRoot,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();

  try {
    const head = runGit(['rev-parse', 'HEAD']);
    const shortHead = runGit(['rev-parse', '--short', 'HEAD']);
    const branch = runGit(['rev-parse', '--abbrev-ref', 'HEAD']);
    const statusOutput = runGit(['status', '--porcelain']);
    const dirtyLines = statusOutput ? statusOutput.split(/\r?\n/).filter(Boolean) : [];
    const commitSubject = runGit(['log', '-1', '--pretty=%s']);
    return {
      head,
      shortHead,
      branch,
      clean: dirtyLines.length === 0,
      dirtyFileCount: dirtyLines.length,
      commitSubject,
      capturedAtUtc,
    };
  } catch {
    return {
      head: null,
      shortHead: 'unknown',
      branch: null,
      clean: null,
      dirtyFileCount: null,
      commitSubject: null,
      capturedAtUtc,
    };
  }
}

/**
 * Collect frozen contract lock summary via check-contracts.mjs.
 */
export function collectContractSummary(repoRoot = DEFAULT_REPO_ROOT) {
  const res = checkContracts({ root: repoRoot });
  return {
    ok: res.ok,
    contractVersion: res.stats.contractVersion,
    lockedFilesCount: res.stats.lockedFilesCount,
    verifiedFilesCount: res.stats.verifiedFilesCount,
    polymorphicClassesVerified: res.stats.polymorphicClassesVerified,
    errorCount: res.errors.length,
    errors: res.errors.slice(0, 10),
  };
}

/**
 * Collect Track C pack inventory and visual craft tier summary by reusing
 * validate-asset-packs.mjs and check-asset-craft.mjs without duplicating logic.
 */
export async function collectPackAndCraftSummary(repoRoot = DEFAULT_REPO_ROOT, samplePerPack = 3) {
  const manifestPath = path.join(repoRoot, 'src/content/packs/manifest.json');
  let manifestPackCount = 0;
  const domainBreakdown = {};
  if (fs.existsSync(manifestPath)) {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const packs = Array.isArray(manifest.packs) ? manifest.packs : [];
    manifestPackCount = packs.length;
    for (const p of packs) {
      const dom = String(p.domain || 'unknown');
      domainBreakdown[dom] = (domainBreakdown[dom] || 0) + 1;
    }
  }

  const valRes = await validateAssetPacks({ root: repoRoot });
  const craftRes = await runAssetCraftAudit({ samplePerPack, strictV2: false });
  const cs = craftRes.summary;
  const sampled = cs.entriesSampled;
  const v2Count = cs.v2SculptedCount;
  const v1Count = Math.max(0, sampled - v2Count);
  const aoCount = cs.bakedAoCount;
  const v2Pct = sampled > 0 ? round2((v2Count / sampled) * 100) : 0;
  const aoPct = sampled > 0 ? round2((aoCount / sampled) * 100) : 0;

  return {
    validationOk: valRes.ok,
    manifestPackCount,
    packsValidated: valRes.stats.packsValidated,
    totalAssetEntries: valRes.stats.entriesValidated,
    filesAudited: valRes.stats.filesAudited,
    validationErrorCount: valRes.errors.length,
    domainBreakdown,
    craft: {
      samplePerPack,
      packsAudited: cs.packsAudited,
      entriesSampled: sampled,
      v2SculptedCount: v2Count,
      v1LegacyCount: v1Count,
      v2SculptedPct: v2Pct,
      bakedAoCount: aoCount,
      bakedAoPct: aoPct,
      passingCraftCount: cs.passingCraftCount,
      violationsCount: cs.violations.length,
    },
  };
}

/**
 * Compute static reachability closure from `start`, optionally skipping one direct edge
 * `(start -> skipDirectTarget)` to measure immediate single-edge P1 split savings.
 */
function computeStaticReachableSet(start, adjacency, skipDirectTarget = null) {
  const visited = new Set();
  if (!adjacency.has(start)) return visited;
  visited.add(start);
  const queue = [start];
  while (queue.length > 0) {
    const cur = queue.shift();
    const neighbors = adjacency.get(cur) || [];
    for (const nxt of neighbors) {
      if (skipDirectTarget && cur === start && nxt === skipDirectTarget) continue;
      if (!visited.has(nxt) && adjacency.has(nxt)) {
        visited.add(nxt);
        queue.push(nxt);
      }
    }
  }
  return visited;
}

/**
 * Collect module graph hygiene and cold-start static dependency fan-out of
 * src/main.js and src/title/ using scan-modules.mjs.
 */
export function collectModuleAndColdStartAudit(repoRoot = DEFAULT_REPO_ROOT) {
  const inv = scanModules({ root: repoRoot });
  const modules = inv.modules;
  const adj = new Map();
  for (const [relPath, mod] of Object.entries(modules)) {
    adj.set(relPath, mod.staticImports || []);
  }

  const mainEntry = 'src/main.js';
  const mainMod = modules[mainEntry] || null;
  const mainReachable = computeStaticReachableSet(mainEntry, adj);
  let staticReachableBytesFromMain = 0;
  const reachableByDomainMap = new Map();

  for (const f of mainReachable) {
    const m = modules[f];
    if (!m) continue;
    staticReachableBytesFromMain += m.byteSize;
    const dom = m.domain || 'root';
    const cur = reachableByDomainMap.get(dom) || { modules: 0, bytes: 0 };
    cur.modules += 1;
    cur.bytes += m.byteSize;
    reachableByDomainMap.set(dom, cur);
  }

  const reachableByDomain = Object.fromEntries(
    [...reachableByDomainMap.entries()].sort((a, b) => b[1].bytes - a[1].bytes)
  );

  // Detect duplicate static import declarations targeting the same module in src/main.js
  const mainDuplicateImportTargets = [];
  const mainAbsPath = path.join(repoRoot, mainEntry);
  if (fs.existsSync(mainAbsPath)) {
    const mainSource = fs.readFileSync(mainAbsPath, 'utf8');
    const parsedMain = parseModuleImports(mainSource, mainEntry, repoRoot);
    const byTarget = new Map();
    for (const imp of parsedMain.staticImports) {
      const target = imp.resolved || imp.specifier;
      if (!byTarget.has(target)) byTarget.set(target, []);
      byTarget.get(target).push(imp.line);
    }
    for (const [target, lines] of [...byTarget.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
      if (lines.length > 1) {
        mainDuplicateImportTargets.push({ target, lines });
      }
    }
  }

  // Quantify every direct static import of src/main.js by transitive subgraph and single-edge exclusive savings
  const directFanOutEntries = [];
  if (mainMod) {
    for (const dep of mainMod.staticImports) {
      const depClosure = computeStaticReachableSet(dep, adj);
      let transitiveBytes = 0;
      for (const f of depClosure) {
        transitiveBytes += modules[f]?.byteSize || 0;
      }

      const withoutEdge = computeStaticReachableSet(mainEntry, adj, dep);
      let exclusiveModules = 0;
      let exclusiveBytes = 0;
      for (const f of mainReachable) {
        if (!withoutEdge.has(f)) {
          exclusiveModules += 1;
          exclusiveBytes += modules[f]?.byteSize || 0;
        }
      }

      directFanOutEntries.push({
        target: dep,
        domain: modules[dep]?.domain || 'root',
        selfBytes: modules[dep]?.byteSize || 0,
        transitiveModules: depClosure.size,
        transitiveBytes,
        exclusiveModules,
        exclusiveBytes,
      });
    }
  }

  const topDirectStaticFanOut = [...directFanOutEntries]
    .sort((a, b) => b.transitiveBytes - a.transitiveBytes || a.target.localeCompare(b.target))
    .slice(0, 20);

  const topExclusiveSplitTargets = [...directFanOutEntries]
    .filter((entry) => entry.exclusiveModules > 0)
    .sort((a, b) => b.exclusiveBytes - a.exclusiveBytes || a.target.localeCompare(b.target))
    .slice(0, 15);

  // Audit src/title/ cold-start isolation
  const titleEntry = 'src/title/index.js';
  const titleModules = Object.keys(modules)
    .filter((p) => p.startsWith('src/title/'))
    .sort();
  const titleReachable = computeStaticReachableSet(titleEntry, adj);
  let titleTransitiveBytes = 0;
  let importsMain = false;
  let importsWorldOrUi = false;
  for (const f of titleReachable) {
    titleTransitiveBytes += modules[f]?.byteSize || 0;
    if (f === mainEntry) importsMain = true;
    if (
      f.startsWith('src/world/') ||
      f.startsWith('src/ui/') ||
      f.startsWith('src/systems/') ||
      f.startsWith('src/dungeons/') ||
      f.startsWith('src/rules/')
    ) {
      importsWorldOrUi = true;
    }
  }

  const titleModuleSummaries = titleModules.map((tm) => {
    const cl = computeStaticReachableSet(tm, adj);
    let bytes = 0;
    for (const f of cl) bytes += modules[f]?.byteSize || 0;
    return {
      path: tm,
      selfBytes: modules[tm]?.byteSize || 0,
      directStaticImports: modules[tm]?.staticImports?.length || 0,
      transitiveModules: cl.size,
      transitiveBytes: bytes,
    };
  });

  return {
    totalJsFiles: inv.summary.totalJsFiles,
    totalLines: inv.summary.totalLines,
    totalBytes: inv.summary.totalBytes,
    uniqueStaticLocalEdges: inv.summary.uniqueStaticLocalEdges,
    dynamicImportCount: inv.summary.dynamicImportCount,
    staticReachableFromMain: mainReachable.size,
    staticReachableBytesFromMain,
    allReachableFromMain: inv.summary.allReachableFromEntry,
    circularStaticSccCount: inv.summary.circularStaticSccCount,
    circularAllSccCount: inv.summary.circularAllSccCount,
    circularStaticCycles: inv.circularDependencies.static.cycles,
    unresolvedImportCount: inv.summary.unresolvedImportCount,
    unresolvedImports: inv.unresolvedImports.slice(0, 20),
    coldStart: {
      mainEntry,
      mainSelfBytes: mainMod?.byteSize || 0,
      mainSelfLines: mainMod?.lineCount || 0,
      mainDirectStaticImportCount: mainMod?.staticImports?.length || 0,
      mainDirectDynamicImportCount: mainMod?.dynamicImports?.length || 0,
      mainDuplicateImportTargets,
      reachableByDomain,
      topDirectStaticFanOut,
      topExclusiveSplitTargets,
      titleIsolation: {
        entry: titleEntry,
        titleModules: titleModuleSummaries,
        directStaticImports: modules[titleEntry]?.staticImports?.length || 0,
        transitiveModules: titleReachable.size,
        transitiveBytes: titleTransitiveBytes,
        importsMain,
        importsWorldOrUi,
      },
    },
  };
}

/**
 * Headless RenderBudget verification across quality tiers and Retina/6K displays.
 */
export function runRenderBudgetProbe() {
  const budget = new RenderBudget({ tier: 'standard' });
  const testViewports = [
    [1280, 800, 1],
    [1280, 800, 2],
    [1440, 900, 2],
    [1920, 1080, 1],
    [1920, 1080, 2],
    [2560, 1440, 2],
    [6016, 3384, 2],
  ];

  let allWithinPixelCeiling = true;
  const matrix = [];

  for (const tier of RENDER_QUALITY_TIER_ORDER) {
    budget.setTier(tier);
    const preset = getRenderQualityPreset(tier);
    for (const [w, h, dpr] of testViewports) {
      const vp = budget.computeViewport(w, h, dpr);
      const withinCeiling =
        vp.effectiveDpr > 0 &&
        vp.internalPixels <= preset.pixelBudget &&
        vp.cssWidth === w &&
        vp.cssHeight === h &&
        vp.shadowUpdatePolicy === 'dirty';
      if (!withinCeiling) allWithinPixelCeiling = false;
      matrix.push({
        tier,
        viewport: `${w}x${h}@${dpr}x`,
        effectiveDpr: vp.effectiveDpr,
        internalWidth: vp.internalWidth,
        internalHeight: vp.internalHeight,
        internalPixels: vp.internalPixels,
        pixelBudget: preset.pixelBudget,
        pixelBudgetClamped: vp.pixelBudgetClamped,
        pixelSavingsRatio: round2(vp.pixelSavingsRatio),
        shadowMapSize: vp.shadowMapSize,
        bloomEnabled: vp.bloomEnabled,
        withinCeiling,
      });
    }
  }

  const std1440 = computeViewportBudget('standard', 1440, 900, 2);
  const std6k = computeViewportBudget('standard', 6016, 3384, 2);

  return {
    allWithinPixelCeiling,
    tiersTested: RENDER_QUALITY_TIER_ORDER.length,
    casesTested: matrix.length,
    standard1440x900Retina2x: {
      effectiveDpr: std1440.effectiveDpr,
      internalWidth: std1440.internalWidth,
      internalHeight: std1440.internalHeight,
      internalPixels: std1440.internalPixels,
      pixelSavingsRatio: round2(std1440.pixelSavingsRatio),
      shadowMapSize: std1440.shadowMapSize,
      bloomEnabled: std1440.bloomEnabled,
    },
    standard6016x3384Retina2x: {
      effectiveDpr: std6k.effectiveDpr,
      internalWidth: std6k.internalWidth,
      internalHeight: std6k.internalHeight,
      internalPixels: std6k.internalPixels,
      pixelBudgetClamped: std6k.pixelBudgetClamped,
    },
    matrix,
  };
}

/**
 * Headless WarmLightPool 300-frame lamp-ranking stability, zero-reallocation,
 * draw-order invariance, and CPU timing probe.
 */
export function runWarmLightPoolProbe(frames = 300) {
  const scene = new THREE.Scene();
  const pool = new WarmLightPool(scene);
  const initialPacked = pool.packed;
  const initialPositions = pool.positions;

  const focus = new THREE.Vector3(0, 1.5, 0);
  const camera = new THREE.Vector3(0, 4.0, 10.0);
  const dt = 1 / 60;

  // Deterministic 12-lamp Freeport street/alley fixture set:
  // includes 4 equidistant tie-break lamps, 1 sub-meter clustered pane, 5 mid-range, 2 out-of-range
  const baseLamps = [
    [-3, 1.5, 0],
    [3, 1.5, 0],
    [0, 1.5, 3],
    [0, 1.5, -3],
    [0, 1.5, -3.1],
    [7, 2.0, -4],
    [-8, 2.0, 5],
    [11, 2.0, 2],
    [-5, 2.0, -9],
    [4, 2.0, 8],
    [0, 2.0, -60],
    [45, 2.0, 45],
  ];

  // Warmup pass on a disposable pool to stabilize JIT before timing
  {
    const warmPool = new WarmLightPool(new THREE.Scene());
    for (let w = 0; w < 30; w += 1) {
      warmPool.beginFrame(focus, camera, 1.0, w * dt, dt);
      for (let k = 0; k < baseLamps.length; k += 1) {
        const l = baseLamps[k];
        warmPool.submit(l[0], l[1], l[2]);
      }
    }
  }

  let sameBackingBuffers = true;
  let rankingStable = true;
  let slotChanges = 0;
  let hasExpectedCoords = false;
  const expectedSlotCoords = new Float32Array(12);
  const frameDurationsUs = new Float64Array(frames);

  const heapBefore = process.memoryUsage().heapUsed;
  const totalStart = performance.now();

  for (let frame = 0; frame < frames; frame += 1) {
    const t0 = performance.now();
    pool.beginFrame(focus, camera, 1.0, frame * dt, dt);

    // Deterministic order rotation + alternating reversal to verify draw-order invariance
    const reverse = (frame & 1) === 1;
    const offset = frame % baseLamps.length;
    for (let i = 0; i < baseLamps.length; i += 1) {
      const rawIdx = reverse ? baseLamps.length - 1 - i : i;
      const idx = (rawIdx + offset) % baseLamps.length;
      const l = baseLamps[idx];
      pool.submit(l[0], l[1], l[2]);
    }
    const t1 = performance.now();
    frameDurationsUs[frame] = (t1 - t0) * 1000;

    if (pool.packed !== initialPacked || pool.positions !== initialPositions) {
      sameBackingBuffers = false;
    }

    // Frame 0 primes positions; Frame 1+ exposes ranked lamps in pool.packed (1-frame latency design)
    if (frame >= 1) {
      const packed = pool.packed;
      if (!hasExpectedCoords) {
        for (let s = 0; s < 4; s += 1) {
          const j = s * 4;
          const k = s * 3;
          expectedSlotCoords[k] = packed[j];
          expectedSlotCoords[k + 1] = packed[j + 1];
          expectedSlotCoords[k + 2] = packed[j + 2];
        }
        hasExpectedCoords = true;
      } else {
        let changed = false;
        for (let s = 0; s < 4; s += 1) {
          const j = s * 4;
          const k = s * 3;
          if (
            packed[j] !== expectedSlotCoords[k] ||
            packed[j + 1] !== expectedSlotCoords[k + 1] ||
            packed[j + 2] !== expectedSlotCoords[k + 2]
          ) {
            changed = true;
            break;
          }
        }
        if (changed) {
          rankingStable = false;
          slotChanges += 1;
        }
      }
      // Every active lamp slot must maintain positive finite gain
      for (let g = 3; g < 16; g += 4) {
        if (!(packed[g] > 0 && Number.isFinite(packed[g]))) {
          rankingStable = false;
        }
      }
    }
  }

  const totalCpuMs = performance.now() - totalStart;
  const heapDeltaBytes = process.memoryUsage().heapUsed - heapBefore;

  const finalPackedSlots = [];
  for (let s = 0; s < 4; s += 1) {
    const j = s * 4;
    finalPackedSlots.push([
      round4(pool.packed[j]),
      round4(pool.packed[j + 1]),
      round4(pool.packed[j + 2]),
      round4(pool.packed[j + 3]),
    ]);
  }

  // Verify warp teleport clears gain immediately
  pool.beginFrame(new THREE.Vector3(240, 1.5, 0), camera, 1.0, frames * dt, dt);
  let warpClearsGain = true;
  for (let g = 3; g < 16; g += 4) {
    if (pool.packed[g] !== 0) warpClearsGain = false;
  }

  // Verify daytime (strength = 0) clears gain immediately
  pool.submit(240, 1.5, 0);
  pool.beginFrame(pool.focus, camera, 0, (frames + 1) * dt, dt);
  const daytimeClearsGain = pool.packed[3] === 0 && pool.packed[7] === 0;

  // Verify bakeLampAnchors cold-light exclusion & warm-light extraction
  const planeGeo = new THREE.PlaneGeometry(1, 1);
  planeGeo.setAttribute('color', new THREE.Float32BufferAttribute([0.1, 0.7, 1, 0.1, 0.7, 1, 0.1, 0.7, 1, 0.1, 0.7, 1], 3));
  const coldCount = bakeLampAnchors(planeGeo).length;
  planeGeo.setAttribute('color', new THREE.Float32BufferAttribute([1, 0.5, 0.1, 1, 0.5, 0.1, 1, 0.5, 0.1, 1, 0.5, 0.1], 3));
  const warmCount = bakeLampAnchors(planeGeo).length;
  planeGeo.dispose();
  const coldFilterOk = coldCount === 0 && warmCount === 3;

  const sortedUs = Float64Array.from(frameDurationsUs).sort();
  const sumUs = frameDurationsUs.reduce((acc, v) => acc + v, 0);

  return {
    frames,
    lampsSubmittedPerFrame: baseLamps.length,
    rankingStable,
    slotChanges,
    sameBackingBuffers,
    warpClearsGain,
    daytimeClearsGain,
    coldFilterOk,
    finalPackedSlots,
    totalCpuMs: round4(totalCpuMs),
    avgFrameUs: round2(sumUs / frames),
    p50FrameUs: round2(percentileSorted(sortedUs, 0.5)),
    p95FrameUs: round2(percentileSorted(sortedUs, 0.95)),
    heapDeltaBytes,
  };
}

/**
 * Headless DirtyShadowTracker 300-frame stationary shadow-commit probe
 * plus slow-frame coalescing and immediate invalidation checks.
 */
export function runDirtyShadowProbe(frames = 300) {
  const stdPreset = getRenderQualityPreset('standard');
  const tracker = new DirtyShadowTracker({
    policy: stdPreset.shadowUpdatePolicy,
    thresholds: stdPreset.shadowThresholds,
  });

  const frameDurationsUs = new Float64Array(frames);
  const totalStart = performance.now();
  let stationaryCommits = 0;
  let stationarySkips = 0;

  for (let frame = 0; frame < frames; frame += 1) {
    const t0 = performance.now();
    const shouldUpdate = tracker.evaluateAndCommit(
      0.45, 0.78, 0.43,
      0, 6.5, 18,
      0, 2.2, 5,
      true, 0, 0, 5,
      28, 1024, false, 1
    );
    const t1 = performance.now();
    frameDurationsUs[frame] = (t1 - t0) * 1000;
    if (shouldUpdate) stationaryCommits += 1;
    else stationarySkips += 1;
  }

  const totalCpuMs = performance.now() - totalStart;
  const sortedUs = Float64Array.from(frameDurationsUs).sort();
  const sumUs = frameDurationsUs.reduce((acc, v) => acc + v, 0);

  // Secondary tracker for coalescing & immediate invalidation contract checks
  const transitionTracker = new DirtyShadowTracker();
  const tick = (x, mapSize = 1024) =>
    transitionTracker.evaluateAndCommit(0, 1, 0, x, 0, 0, x, 0, 0, false, 0, 0, 0, 28, mapSize, false, 3);
  const seq = [tick(0), tick(0.8), tick(0.9), tick(1.0)];
  const slowFrameCoalesceOk = seq[0] === true && seq[1] === false && seq[2] === false && seq[3] === true;
  const teleportImmediateOk = tick(100) === true;
  const resizeImmediateOk = tick(100, 512) === true;
  transitionTracker.markDirty('chunk_loaded');
  const manualDirtyImmediateOk = tick(100, 512) === true;

  return {
    frames,
    stationaryCommits,
    stationarySkips,
    slowFrameCoalesceOk,
    teleportImmediateOk,
    resizeImmediateOk,
    manualDirtyImmediateOk,
    totalCpuMs: round4(totalCpuMs),
    avgFrameUs: round2(sumUs / frames),
    p95FrameUs: round2(percentileSorted(sortedUs, 0.95)),
  };
}

/**
 * Headless HudLayoutMetrics audit across 1280x800, 1440x900, and 1920x1080
 * for both exploration (<= 14%) and combat (<= 22%) plus 1280x800 creator wizard.
 */
export function runHudLayoutProbe() {
  const exploreCapPct = round2(LIVE_HUD_BUDGETS.exploration * 100);
  const combatCapPct = round2(LIVE_HUD_BUDGETS.combat * 100);
  const viewports = {};

  let allWithinCaps = true;
  let maxExploreCoveragePct = 0;
  let maxCombatCoveragePct = 0;
  let totalOverlapCount = 0;
  let totalCenterOcclusionPx2 = 0;

  for (const preset of CANONICAL_VIEWPORT_PRESETS) {
    const exp = computeHudModeLayoutMetrics({
      mode: 'exploration',
      viewportWidth: preset.width,
      viewportHeight: preset.height,
      includeMinimap: true,
      includeOptionalCombatOverlays: false,
    });
    const cbt = computeHudModeLayoutMetrics({
      mode: 'combat',
      viewportWidth: preset.width,
      viewportHeight: preset.height,
      includeMinimap: true,
      includeOptionalCombatOverlays: true,
    });

    const expUnionPct = round2(exp.unionCoverageRatio * 100);
    const expSumPct = round2(exp.rawSumCoverageRatio * 100);
    const cbtUnionPct = round2(cbt.unionCoverageRatio * 100);
    const cbtSumPct = round2(cbt.rawSumCoverageRatio * 100);

    maxExploreCoveragePct = Math.max(maxExploreCoveragePct, expUnionPct, expSumPct);
    maxCombatCoveragePct = Math.max(maxCombatCoveragePct, cbtUnionPct, cbtSumPct);
    totalOverlapCount += exp.overlapCount + cbt.overlapCount;
    totalCenterOcclusionPx2 = round2(totalCenterOcclusionPx2 + exp.centerOcclusionPx2 + cbt.centerOcclusionPx2);

    const expOk = exp.withinBudget && exp.overlapCount === 0 && exp.centerOcclusionPx2 === 0;
    const cbtOk = cbt.withinBudget && cbt.overlapCount === 0 && cbt.centerOcclusionPx2 === 0;
    if (!expOk || !cbtOk) allWithinCaps = false;

    viewports[preset.id] = {
      exploration: {
        unionCoveragePct: expUnionPct,
        rawSumCoveragePct: expSumPct,
        capPct: exploreCapPct,
        withinBudget: exp.withinBudget,
        overlapCount: exp.overlapCount,
        centerOcclusionPx2: exp.centerOcclusionPx2,
      },
      combat: {
        unionCoveragePct: cbtUnionPct,
        rawSumCoveragePct: cbtSumPct,
        capPct: combatCapPct,
        withinBudget: cbt.withinBudget,
        overlapCount: cbt.overlapCount,
        centerOcclusionPx2: cbt.centerOcclusionPx2,
      },
    };
  }

  const creator1280 = computeCreatorWizardLayoutMetrics({
    viewportWidth: 1280,
    viewportHeight: 800,
    step: 1,
  });
  const creatorWizardOk = creator1280.zeroBottomClipping && creator1280.zeroVerticalButtonTextWrap;
  if (!creatorWizardOk) allWithinCaps = false;

  return {
    allWithinCaps,
    exploreCapPct,
    combatCapPct,
    maxExploreCoveragePct,
    maxCombatCoveragePct,
    totalOverlapCount,
    totalCenterOcclusionPx2,
    creator1280x800Ok: creatorWizardOk,
    viewports,
  };
}

/**
 * Optional dist/assets/ bundle byte inventory when production build output exists.
 */
export function collectDistBundleSummary(repoRoot = DEFAULT_REPO_ROOT) {
  const assetsDir = path.join(repoRoot, 'dist/assets');
  if (!fs.existsSync(assetsDir) || !fs.statSync(assetsDir).isDirectory()) {
    return {
      present: false,
      assetsDir: 'dist/assets',
      totalBytes: 0,
      totalJsBytes: 0,
      totalCssBytes: 0,
      totalMediaBytes: 0,
      entryJsFile: null,
      entryJsBytes: 0,
      entryCssFile: null,
      entryCssBytes: 0,
      vendorThreeFile: null,
      vendorThreeBytes: 0,
      chunkCount: 0,
      assets: [],
    };
  }

  const entries = fs.readdirSync(assetsDir, { withFileTypes: true })
    .filter((d) => d.isFile())
    .map((d) => d.name)
    .sort();

  const assets = [];
  let totalBytes = 0;
  let totalJsBytes = 0;
  let totalCssBytes = 0;
  let totalMediaBytes = 0;
  let entryJsFile = null;
  let entryJsBytes = 0;
  let entryCssFile = null;
  let entryCssBytes = 0;
  let vendorThreeFile = null;
  let vendorThreeBytes = 0;

  for (const name of entries) {
    const abs = path.join(assetsDir, name);
    const bytes = fs.statSync(abs).size;
    const ext = path.extname(name).toLowerCase();
    let kind = 'other';
    if (ext === '.js' || ext === '.mjs') {
      kind = 'js';
      totalJsBytes += bytes;
      if (/^index-.*\.js$/.test(name) && bytes >= entryJsBytes) {
        entryJsFile = name;
        entryJsBytes = bytes;
      }
      if (/^vendor-three-.*\.js$/.test(name) && bytes >= vendorThreeBytes) {
        vendorThreeFile = name;
        vendorThreeBytes = bytes;
      }
    } else if (ext === '.css') {
      kind = 'css';
      totalCssBytes += bytes;
      if (/^index-.*\.css$/.test(name) && bytes >= entryCssBytes) {
        entryCssFile = name;
        entryCssBytes = bytes;
      }
    } else if (['.webp', '.png', '.jpg', '.jpeg', '.svg', '.woff2'].includes(ext)) {
      kind = 'media';
      totalMediaBytes += bytes;
    }
    totalBytes += bytes;
    assets.push({ name, bytes, kind });
  }

  assets.sort((a, b) => b.bytes - a.bytes || a.name.localeCompare(b.name));

  return {
    present: true,
    assetsDir: 'dist/assets',
    totalBytes,
    totalJsBytes,
    totalCssBytes,
    totalMediaBytes,
    entryJsFile,
    entryJsBytes,
    entryCssFile,
    entryCssBytes,
    vendorThreeFile,
    vendorThreeBytes,
    chunkCount: assets.length,
    assets,
  };
}

/**
 * Evaluate intrinsic non-negotiable P0 hard gates on a snapshot.
 */
export function evaluateHardGates(snapshot) {
  const failures = [];

  if (!snapshot.contracts?.ok) {
    failures.push({
      code: 'CONTRACT_LOCK_FAILED',
      metric: 'contracts.ok',
      message: `Frozen contract lock verification failed (${snapshot.contracts?.errorCount ?? 'unknown'} errors)`,
      current: snapshot.contracts?.ok ?? false,
    });
  }
  if (!snapshot.packs?.validationOk) {
    failures.push({
      code: 'PACK_VALIDATION_FAILED',
      metric: 'packs.validationOk',
      message: `Asset pack structural validation failed (${snapshot.packs?.validationErrorCount ?? 'unknown'} errors)`,
      current: snapshot.packs?.validationOk ?? false,
    });
  }
  if ((snapshot.modules?.circularStaticSccCount ?? 0) > 0) {
    failures.push({
      code: 'STATIC_CYCLE_DETECTED',
      metric: 'modules.circularStaticSccCount',
      message: `Static circular dependency cycles detected: ${snapshot.modules.circularStaticSccCount}`,
      current: snapshot.modules.circularStaticSccCount,
    });
  }
  if ((snapshot.modules?.unresolvedImportCount ?? 0) > 0) {
    failures.push({
      code: 'UNRESOLVED_IMPORT_DETECTED',
      metric: 'modules.unresolvedImportCount',
      message: `Unresolved imports detected: ${snapshot.modules.unresolvedImportCount}`,
      current: snapshot.modules.unresolvedImportCount,
    });
  }
  if (!snapshot.engine?.renderBudget?.allWithinPixelCeiling) {
    failures.push({
      code: 'RENDER_BUDGET_PIXEL_CEILING_FAILED',
      metric: 'engine.renderBudget.allWithinPixelCeiling',
      message: 'One or more viewport/tier combinations exceeded RenderBudget pixel ceiling',
      current: snapshot.engine?.renderBudget?.allWithinPixelCeiling ?? false,
    });
  }
  const wlp = snapshot.engine?.warmLightPool;
  if (!wlp?.rankingStable || !wlp?.sameBackingBuffers || !wlp?.warpClearsGain || !wlp?.daytimeClearsGain || !wlp?.coldFilterOk) {
    failures.push({
      code: 'WARM_LIGHT_POOL_INVARIANT_FAILED',
      metric: 'engine.warmLightPool',
      message: `WarmLightPool invariant failed (stable=${wlp?.rankingStable}, sameBuf=${wlp?.sameBackingBuffers}, warp=${wlp?.warpClearsGain}, day=${wlp?.daytimeClearsGain}, cold=${wlp?.coldFilterOk})`,
      current: wlp,
    });
  }
  const ds = snapshot.engine?.dirtyShadow;
  if ((ds?.stationaryCommits ?? 999) > 1 || (ds?.stationaryCommits ?? 0) < 1) {
    failures.push({
      code: 'SHADOW_STATIONARY_COMMIT_REGRESSION',
      metric: 'engine.dirtyShadow.stationaryCommits',
      message: `Stationary shadow commits must equal 1 across ${ds?.frames ?? 300} frames (got ${ds?.stationaryCommits})`,
      current: ds?.stationaryCommits,
    });
  }
  if (!ds?.slowFrameCoalesceOk || !ds?.teleportImmediateOk || !ds?.resizeImmediateOk || !ds?.manualDirtyImmediateOk) {
    failures.push({
      code: 'SHADOW_TRANSITION_INVARIANT_FAILED',
      metric: 'engine.dirtyShadow.transitions',
      message: 'DirtyShadowTracker coalescing or immediate invalidation invariant failed',
      current: {
        slowFrameCoalesceOk: ds?.slowFrameCoalesceOk,
        teleportImmediateOk: ds?.teleportImmediateOk,
        resizeImmediateOk: ds?.resizeImmediateOk,
        manualDirtyImmediateOk: ds?.manualDirtyImmediateOk,
      },
    });
  }
  const hud = snapshot.engine?.hudLayout;
  if (!hud?.allWithinCaps || (hud?.totalOverlapCount ?? 1) > 0 || (hud?.totalCenterOcclusionPx2 ?? 1) > 0) {
    failures.push({
      code: 'HUD_OCCLUSION_CAP_VIOLATION',
      metric: 'engine.hudLayout.allWithinCaps',
      message: `HUD occlusion or overlap cap violated (maxExplore=${hud?.maxExploreCoveragePct}% <= ${hud?.exploreCapPct}%, maxCombat=${hud?.maxCombatCoveragePct}% <= ${hud?.combatCapPct}%, overlaps=${hud?.totalOverlapCount}, centerOcclusion=${hud?.totalCenterOcclusionPx2})`,
      current: {
        allWithinCaps: hud?.allWithinCaps,
        maxExploreCoveragePct: hud?.maxExploreCoveragePct,
        maxCombatCoveragePct: hud?.maxCombatCoveragePct,
        totalOverlapCount: hud?.totalOverlapCount,
        totalCenterOcclusionPx2: hud?.totalCenterOcclusionPx2,
      },
    });
  }
  const titleIso = snapshot.modules?.coldStart?.titleIsolation;
  if (titleIso && (titleIso.importsMain || titleIso.importsWorldOrUi)) {
    failures.push({
      code: 'TITLE_ISOLATION_BROKEN',
      metric: 'modules.coldStart.titleIsolation',
      message: 'src/title/ statically imports main/world/ui/systems/rules/dungeons',
      current: titleIso,
    });
  }

  return {
    ok: failures.length === 0,
    failures,
  };
}

/**
 * Capture a complete P0 baseline benchmark snapshot.
 */
export async function captureBaselineSnapshot(userOptions = {}) {
  const opts = { ...DEFAULT_BENCHMARK_OPTIONS, ...userOptions };
  const repoRoot = path.resolve(opts.root || DEFAULT_REPO_ROOT);
  const frames = Math.max(10, Math.floor(Number(opts.frames) || 300));
  const samplePerPack = Number.isInteger(Number(opts.samplePerPack)) ? Number(opts.samplePerPack) : 3;

  const git = collectGitMetadata(repoRoot);
  const contracts = collectContractSummary(repoRoot);
  const packs = await collectPackAndCraftSummary(repoRoot, samplePerPack);
  const modules = collectModuleAndColdStartAudit(repoRoot);
  const renderBudget = runRenderBudgetProbe();
  const warmLightPool = runWarmLightPoolProbe(frames);
  const dirtyShadow = runDirtyShadowProbe(frames);
  const hudLayout = runHudLayoutProbe();
  const dist = collectDistBundleSummary(repoRoot);

  const snapshot = {
    schemaVersion: 1,
    generatedBy: 'scripts/engineering/p0-baseline-benchmark.mjs',
    label: opts.label || git.shortHead || 'snapshot',
    route: {
      seed: opts.seed || CANONICAL_FROZEN_ROUTE.seed,
      timeOfDayHour: CANONICAL_FROZEN_ROUTE.timeOfDayHour,
      season: CANONICAL_FROZEN_ROUTE.season,
      weather: CANONICAL_FROZEN_ROUTE.weather,
      cameraPath: CANONICAL_FROZEN_ROUTE.cameraPath,
      frames,
      samplePerPack,
    },
    git,
    contracts,
    packs,
    modules,
    engine: {
      environment: 'node-cpu-only',
      gpuMeasured: false,
      note: 'Headless Node CPU micro-benchmarks only; never report these timings as real GPU FPS.',
      renderBudget,
      warmLightPool,
      dirtyShadow,
      hudLayout,
    },
    dist,
  };

  snapshot.gates = evaluateHardGates(snapshot);
  return snapshot;
}

/**
 * Compare a current snapshot against a frozen baseline snapshot.
 * Returns structured rows, improvements, warnings, and hard regressions.
 */
export function compareSnapshots(baseline, current, options = {}) {
  const strictWarnings = Boolean(options.strictWarnings);
  const currentGates = evaluateHardGates(current);
  const hardRegressions = currentGates.failures.map((f) => ({ ...f, source: 'hard_gate' }));
  const warnings = [];
  const improvements = [];
  const rows = [];

  const pushRow = (category, metric, baseVal, curVal, deltaStr, status) => {
    rows.push({ category, metric, baseline: baseVal, current: curVal, delta: deltaStr, status });
  };

  // 1. Contracts
  const baseContracts = `${baseline.contracts.verifiedFilesCount}/${baseline.contracts.lockedFilesCount}`;
  const curContracts = `${current.contracts.verifiedFilesCount}/${current.contracts.lockedFilesCount}`;
  pushRow(
    'Contracts',
    'Locked files verified',
    baseContracts,
    curContracts,
    formatSignedDelta(current.contracts.verifiedFilesCount - baseline.contracts.verifiedFilesCount),
    current.contracts.ok ? 'OK' : 'REGRESSION'
  );

  // 2. Packs & Visual Craft
  const bp = baseline.packs;
  const cp = current.packs;
  const bc = bp.craft;
  const cc = cp.craft;

  const packDelta = cp.manifestPackCount - bp.manifestPackCount;
  const entryDelta = cp.totalAssetEntries - bp.totalAssetEntries;
  if (packDelta < 0) {
    warnings.push({
      code: 'PACK_COUNT_DROP',
      metric: 'packs.manifestPackCount',
      message: `Manifest pack count dropped from ${bp.manifestPackCount} to ${cp.manifestPackCount}`,
      baseline: bp.manifestPackCount,
      current: cp.manifestPackCount,
    });
  }
  if (entryDelta < 0) {
    warnings.push({
      code: 'ASSET_ENTRY_COUNT_DROP',
      metric: 'packs.totalAssetEntries',
      message: `Total asset entries dropped from ${bp.totalAssetEntries} to ${cp.totalAssetEntries}`,
      baseline: bp.totalAssetEntries,
      current: cp.totalAssetEntries,
    });
  }
  pushRow('Packs', 'Manifest packs', bp.manifestPackCount, cp.manifestPackCount, formatSignedDelta(packDelta), packDelta < 0 ? 'WARN' : packDelta > 0 ? 'IMPROVED' : 'OK');
  pushRow('Packs', 'Total asset entries', bp.totalAssetEntries, cp.totalAssetEntries, formatSignedDelta(entryDelta), entryDelta < 0 ? 'WARN' : entryDelta > 0 ? 'IMPROVED' : 'OK');

  // v2_sculpted regression gate (hard fail on drop!)
  const sameSampleSize = cc.entriesSampled === bc.entriesSampled;
  const v2Delta = cc.v2SculptedCount - bc.v2SculptedCount;
  const v2PctDelta = round2(cc.v2SculptedPct - bc.v2SculptedPct);
  const v2Dropped = (sameSampleSize && v2Delta < 0) || v2PctDelta < 0;
  let v2Status = 'OK';
  if (v2Dropped) {
    v2Status = 'REGRESSION';
    hardRegressions.push({
      code: 'V2_SCULPTED_DROP',
      metric: 'packs.craft.v2SculptedCount',
      message: `v2_sculpted coverage regressed from ${bc.v2SculptedCount}/${bc.entriesSampled} (${bc.v2SculptedPct}%) to ${cc.v2SculptedCount}/${cc.entriesSampled} (${cc.v2SculptedPct}%)`,
      baseline: bc.v2SculptedCount,
      current: cc.v2SculptedCount,
      source: 'delta_regression',
    });
  } else if (v2Delta > 0 || v2PctDelta > 0) {
    v2Status = 'IMPROVED';
    improvements.push({
      code: 'V2_SCULPTED_GAIN',
      metric: 'packs.craft.v2SculptedCount',
      message: `v2_sculpted improved by ${formatSignedDelta(v2Delta)} (${formatSignedDelta(v2PctDelta, '%')})`,
      baseline: bc.v2SculptedCount,
      current: cc.v2SculptedCount,
    });
  }
  pushRow(
    'Craft',
    'v2_sculpted (sampled)',
    `${bc.v2SculptedCount}/${bc.entriesSampled} (${bc.v2SculptedPct}%)`,
    `${cc.v2SculptedCount}/${cc.entriesSampled} (${cc.v2SculptedPct}%)`,
    `${formatSignedDelta(v2Delta)} (${formatSignedDelta(v2PctDelta, ' pp')})`,
    v2Status
  );

  // bakedAO regression gate
  const aoDelta = cc.bakedAoCount - bc.bakedAoCount;
  const aoPctDelta = round2(cc.bakedAoPct - bc.bakedAoPct);
  const aoDropped = (sameSampleSize && aoDelta < 0) || aoPctDelta < 0;
  let aoStatus = 'OK';
  if (aoDropped) {
    aoStatus = 'REGRESSION';
    hardRegressions.push({
      code: 'BAKED_AO_DROP',
      metric: 'packs.craft.bakedAoCount',
      message: `bakedAO coverage regressed from ${bc.bakedAoCount}/${bc.entriesSampled} (${bc.bakedAoPct}%) to ${cc.bakedAoCount}/${cc.entriesSampled} (${cc.bakedAoPct}%)`,
      baseline: bc.bakedAoCount,
      current: cc.bakedAoCount,
      source: 'delta_regression',
    });
  } else if (aoDelta > 0 || aoPctDelta > 0) {
    aoStatus = 'IMPROVED';
    improvements.push({
      code: 'BAKED_AO_GAIN',
      metric: 'packs.craft.bakedAoCount',
      message: `bakedAO improved by ${formatSignedDelta(aoDelta)} (${formatSignedDelta(aoPctDelta, ' pp')})`,
      baseline: bc.bakedAoCount,
      current: cc.bakedAoCount,
    });
  }
  pushRow(
    'Craft',
    'bakedAO (sampled)',
    `${bc.bakedAoCount}/${bc.entriesSampled} (${bc.bakedAoPct}%)`,
    `${cc.bakedAoCount}/${cc.entriesSampled} (${cc.bakedAoPct}%)`,
    `${formatSignedDelta(aoDelta)} (${formatSignedDelta(aoPctDelta, ' pp')})`,
    aoStatus
  );

  const v1Delta = cc.v1LegacyCount - bc.v1LegacyCount;
  pushRow('Craft', 'v1_legacy (sampled)', bc.v1LegacyCount, cc.v1LegacyCount, formatSignedDelta(v1Delta), v1Delta < 0 ? 'IMPROVED' : v1Delta > 0 ? 'WARN' : 'OK');

  const passDelta = cc.passingCraftCount - bc.passingCraftCount;
  if (passDelta > 0) {
    improvements.push({
      code: 'CRAFT_PASS_GAIN',
      metric: 'packs.craft.passingCraftCount',
      message: `Craft-passing entries increased by ${formatSignedDelta(passDelta)}`,
      baseline: bc.passingCraftCount,
      current: cc.passingCraftCount,
    });
  }
  pushRow('Craft', 'Craft gate passing', bc.passingCraftCount, cc.passingCraftCount, formatSignedDelta(passDelta), passDelta > 0 ? 'IMPROVED' : passDelta < 0 ? 'WARN' : 'OK');

  // 3. Module Graph & Cold-Start
  const bm = baseline.modules;
  const cm = current.modules;
  const cycleDelta = cm.circularStaticSccCount - bm.circularStaticSccCount;
  const unresolvedDelta = cm.unresolvedImportCount - bm.unresolvedImportCount;
  pushRow('Modules', 'Total src JS files', bm.totalJsFiles, cm.totalJsFiles, formatSignedDelta(cm.totalJsFiles - bm.totalJsFiles), 'OK');
  pushRow('Modules', 'Static circular cycles', bm.circularStaticSccCount, cm.circularStaticSccCount, formatSignedDelta(cycleDelta), cm.circularStaticSccCount > 0 ? 'REGRESSION' : 'OK');
  pushRow('Modules', 'Unresolved imports', bm.unresolvedImportCount, cm.unresolvedImportCount, formatSignedDelta(unresolvedDelta), cm.unresolvedImportCount > 0 ? 'REGRESSION' : 'OK');

  const reachModDelta = cm.staticReachableFromMain - bm.staticReachableFromMain;
  const reachBytesDelta = cm.staticReachableBytesFromMain - bm.staticReachableBytesFromMain;
  const mainDirectDelta = cm.coldStart.mainDirectStaticImportCount - bm.coldStart.mainDirectStaticImportCount;

  if (reachModDelta > 0 || mainDirectDelta > 0) {
    warnings.push({
      code: 'COLD_START_FANOUT_GROWTH',
      metric: 'modules.staticReachableFromMain',
      message: `Cold-start static fan-out grew (reachable: ${bm.staticReachableFromMain} -> ${cm.staticReachableFromMain}, main direct: ${bm.coldStart.mainDirectStaticImportCount} -> ${cm.coldStart.mainDirectStaticImportCount})`,
      baseline: bm.staticReachableFromMain,
      current: cm.staticReachableFromMain,
    });
  } else if (reachModDelta < 0 || reachBytesDelta < -10240) {
    improvements.push({
      code: 'COLD_START_REDUCTION',
      metric: 'modules.staticReachableBytesFromMain',
      message: `Cold-start static footprint reduced by ${formatBytes(-reachBytesDelta)} (${formatSignedDelta(reachModDelta)} modules)`,
      baseline: bm.staticReachableBytesFromMain,
      current: cm.staticReachableBytesFromMain,
    });
  }
  pushRow('ColdStart', 'main.js direct static imports', bm.coldStart.mainDirectStaticImportCount, cm.coldStart.mainDirectStaticImportCount, formatSignedDelta(mainDirectDelta), mainDirectDelta < 0 ? 'IMPROVED' : mainDirectDelta > 0 ? 'WARN' : 'OK');
  pushRow('ColdStart', 'Static reachable from main', bm.staticReachableFromMain, cm.staticReachableFromMain, formatSignedDelta(reachModDelta), reachModDelta < 0 ? 'IMPROVED' : reachModDelta > 0 ? 'WARN' : 'OK');
  pushRow('ColdStart', 'Cold-start static JS source', formatBytes(bm.staticReachableBytesFromMain), formatBytes(cm.staticReachableBytesFromMain), formatBytes(reachBytesDelta), reachBytesDelta < 0 ? 'IMPROVED' : reachBytesDelta > 0 ? 'WARN' : 'OK');
  pushRow(
    'ColdStart',
    'src/title/ transitive modules',
    `${bm.coldStart.titleIsolation.transitiveModules} (${formatBytes(bm.coldStart.titleIsolation.transitiveBytes)})`,
    `${cm.coldStart.titleIsolation.transitiveModules} (${formatBytes(cm.coldStart.titleIsolation.transitiveBytes)})`,
    formatSignedDelta(cm.coldStart.titleIsolation.transitiveModules - bm.coldStart.titleIsolation.transitiveModules),
    cm.coldStart.titleIsolation.importsMain || cm.coldStart.titleIsolation.importsWorldOrUi ? 'REGRESSION' : 'OK'
  );

  // 4. Engine Micro-Benchmarks
  const be = baseline.engine;
  const ce = current.engine;
  pushRow('Engine', 'RenderBudget pixel ceiling', be.renderBudget.allWithinPixelCeiling ? 'PASS' : 'FAIL', ce.renderBudget.allWithinPixelCeiling ? 'PASS' : 'FAIL', '-', ce.renderBudget.allWithinPixelCeiling ? 'OK' : 'REGRESSION');

  const shadowCommitDelta = ce.dirtyShadow.stationaryCommits - be.dirtyShadow.stationaryCommits;
  pushRow(
    'Engine',
    `DirtyShadow commits (${ce.dirtyShadow.frames}f static)`,
    be.dirtyShadow.stationaryCommits,
    ce.dirtyShadow.stationaryCommits,
    formatSignedDelta(shadowCommitDelta),
    ce.dirtyShadow.stationaryCommits > 1 || ce.dirtyShadow.stationaryCommits < 1 ? 'REGRESSION' : 'OK'
  );

  const wlpOk = ce.warmLightPool.rankingStable && ce.warmLightPool.sameBackingBuffers && ce.warmLightPool.warpClearsGain && ce.warmLightPool.daytimeClearsGain && ce.warmLightPool.coldFilterOk;
  pushRow(
    'Engine',
    `WarmLightPool stability (${ce.warmLightPool.frames}f)`,
    be.warmLightPool.rankingStable ? 'STABLE' : 'UNSTABLE',
    wlpOk ? 'STABLE' : 'UNSTABLE',
    `slots=${ce.warmLightPool.slotChanges}`,
    wlpOk ? 'OK' : 'REGRESSION'
  );

  const wlpUsDelta = round2((ce.warmLightPool.avgFrameUs ?? 0) - (be.warmLightPool.avgFrameUs ?? 0));
  pushRow('Engine', 'WarmLightPool avg frame (info)', `${be.warmLightPool.avgFrameUs} us`, `${ce.warmLightPool.avgFrameUs} us`, formatSignedDelta(wlpUsDelta, ' us'), 'OK');

  // 5. HUD Layout Occlusion
  const bh = be.hudLayout;
  const ch = ce.hudLayout;
  const expDelta = round2(ch.maxExploreCoveragePct - bh.maxExploreCoveragePct);
  const cbtDelta = round2(ch.maxCombatCoveragePct - bh.maxCombatCoveragePct);
  if (expDelta > 0 && ch.maxExploreCoveragePct <= ch.exploreCapPct) {
    warnings.push({
      code: 'HUD_EXPLORE_COVERAGE_INCREASE',
      metric: 'engine.hudLayout.maxExploreCoveragePct',
      message: `Max exploration HUD coverage increased from ${bh.maxExploreCoveragePct}% to ${ch.maxExploreCoveragePct}% (cap ${ch.exploreCapPct}%)`,
      baseline: bh.maxExploreCoveragePct,
      current: ch.maxExploreCoveragePct,
    });
  } else if (expDelta < 0) {
    improvements.push({
      code: 'HUD_EXPLORE_COVERAGE_REDUCTION',
      metric: 'engine.hudLayout.maxExploreCoveragePct',
      message: `Max exploration HUD coverage decreased by ${Math.abs(expDelta).toFixed(2)} pp`,
      baseline: bh.maxExploreCoveragePct,
      current: ch.maxExploreCoveragePct,
    });
  }
  if (cbtDelta > 0 && ch.maxCombatCoveragePct <= ch.combatCapPct) {
    warnings.push({
      code: 'HUD_COMBAT_COVERAGE_INCREASE',
      metric: 'engine.hudLayout.maxCombatCoveragePct',
      message: `Max combat HUD coverage increased from ${bh.maxCombatCoveragePct}% to ${ch.maxCombatCoveragePct}% (cap ${ch.combatCapPct}%)`,
      baseline: bh.maxCombatCoveragePct,
      current: ch.maxCombatCoveragePct,
    });
  } else if (cbtDelta < 0) {
    improvements.push({
      code: 'HUD_COMBAT_COVERAGE_REDUCTION',
      metric: 'engine.hudLayout.maxCombatCoveragePct',
      message: `Max combat HUD coverage decreased by ${Math.abs(cbtDelta).toFixed(2)} pp`,
      baseline: bh.maxCombatCoveragePct,
      current: ch.maxCombatCoveragePct,
    });
  }
  pushRow(
    'HUD',
    `Explore max occlusion (cap ${ch.exploreCapPct}%)`,
    `${bh.maxExploreCoveragePct}%`,
    `${ch.maxExploreCoveragePct}%`,
    formatSignedDelta(expDelta, ' pp'),
    !ch.allWithinCaps || ch.maxExploreCoveragePct > ch.exploreCapPct ? 'REGRESSION' : expDelta < 0 ? 'IMPROVED' : expDelta > 0 ? 'WARN' : 'OK'
  );
  pushRow(
    'HUD',
    `Combat max occlusion (cap ${ch.combatCapPct}%)`,
    `${bh.maxCombatCoveragePct}%`,
    `${ch.maxCombatCoveragePct}%`,
    formatSignedDelta(cbtDelta, ' pp'),
    !ch.allWithinCaps || ch.maxCombatCoveragePct > ch.combatCapPct ? 'REGRESSION' : cbtDelta < 0 ? 'IMPROVED' : cbtDelta > 0 ? 'WARN' : 'OK'
  );
  pushRow(
    'HUD',
    'Widget overlaps / center occl.',
    `${bh.totalOverlapCount} / ${bh.totalCenterOcclusionPx2} px2`,
    `${ch.totalOverlapCount} / ${ch.totalCenterOcclusionPx2} px2`,
    `${formatSignedDelta(ch.totalOverlapCount - bh.totalOverlapCount)} / ${formatSignedDelta(ch.totalCenterOcclusionPx2 - bh.totalCenterOcclusionPx2)}`,
    ch.totalOverlapCount > 0 || ch.totalCenterOcclusionPx2 > 0 ? 'REGRESSION' : 'OK'
  );

  // 6. Optional dist/ bundle comparison
  if (baseline.dist?.present || current.dist?.present) {
    const bd = baseline.dist || { present: false, entryJsBytes: 0, entryCssBytes: 0, totalBytes: 0 };
    const cd = current.dist || { present: false, entryJsBytes: 0, entryCssBytes: 0, totalBytes: 0 };
    if (bd.present && cd.present) {
      const jsDelta = cd.entryJsBytes - bd.entryJsBytes;
      const jsPct = bd.entryJsBytes > 0 ? round2((jsDelta / bd.entryJsBytes) * 100) : 0;
      const cssDelta = cd.entryCssBytes - bd.entryCssBytes;
      const totDelta = cd.totalBytes - bd.totalBytes;

      if (jsPct > 5) {
        warnings.push({
          code: 'DIST_ENTRY_JS_BLOAT',
          metric: 'dist.entryJsBytes',
          message: `dist entry JS grew by ${formatBytes(jsDelta)} (+${jsPct}%)`,
          baseline: bd.entryJsBytes,
          current: cd.entryJsBytes,
        });
      } else if (jsDelta < -10240) {
        improvements.push({
          code: 'DIST_ENTRY_JS_REDUCTION',
          metric: 'dist.entryJsBytes',
          message: `dist entry JS shrank by ${formatBytes(-jsDelta)} (${jsPct}%)`,
          baseline: bd.entryJsBytes,
          current: cd.entryJsBytes,
        });
      }

      pushRow('Dist', 'Entry JS bundle', formatBytes(bd.entryJsBytes), formatBytes(cd.entryJsBytes), `${formatBytes(jsDelta)} (${formatSignedDelta(jsPct, '%')})`, jsPct > 5 ? 'WARN' : jsDelta < 0 ? 'IMPROVED' : 'OK');
      pushRow('Dist', 'Entry CSS bundle', formatBytes(bd.entryCssBytes), formatBytes(cd.entryCssBytes), formatBytes(cssDelta), cssDelta < 0 ? 'IMPROVED' : 'OK');
      pushRow('Dist', 'Total dist/assets/', formatBytes(bd.totalBytes), formatBytes(cd.totalBytes), formatBytes(totDelta), totDelta < 0 ? 'IMPROVED' : 'OK');
    } else {
      pushRow('Dist', 'dist/assets/ present', String(bd.present), String(cd.present), '-', 'OK');
    }
  }

  const ok = hardRegressions.length === 0 && (!strictWarnings || warnings.length === 0);

  return {
    ok,
    strictWarnings,
    baseline: {
      label: baseline.label,
      shortHead: baseline.git?.shortHead || 'unknown',
      capturedAtUtc: baseline.git?.capturedAtUtc || null,
    },
    current: {
      label: current.label,
      shortHead: current.git?.shortHead || 'unknown',
      capturedAtUtc: current.git?.capturedAtUtc || null,
    },
    rows,
    improvements,
    warnings,
    hardRegressions,
  };
}

/**
 * Format a crisp standalone human-readable snapshot summary including top P1 cold-start split targets.
 */
export function formatSnapshotReport(snapshot) {
  const g = snapshot.git;
  const c = snapshot.contracts;
  const p = snapshot.packs;
  const cr = p.craft;
  const m = snapshot.modules;
  const cs = m.coldStart;
  const e = snapshot.engine;
  const d = snapshot.dist;

  const lines = [
    '================================================================================',
    `  ASTRA P0 THREE-TRACK BASELINE BENCHMARK [${snapshot.gates.ok ? 'PASS' : 'FAIL'}]`,
    '  Environment: node-cpu-only (gpuMeasured=false; never cite CPU timings as GPU FPS)',
    '================================================================================',
    `Git          : ${g.shortHead} (${g.branch || 'detached'}) | clean=${g.clean} (dirty=${g.dirtyFileCount ?? 'n/a'}) | label=${snapshot.label}`,
    `Frozen Route : seed=${snapshot.route.seed} | hour=${snapshot.route.timeOfDayHour} | season=${snapshot.route.season} | weather=${snapshot.route.weather} | frames=${snapshot.route.frames}`,
    `Contracts    : ${c.ok ? 'PASS' : 'FAIL'} | v${c.contractVersion} | ${c.verifiedFilesCount}/${c.lockedFilesCount} locked SHA-256 | ${c.polymorphicClassesVerified} polymorphic bases`,
    `Asset Packs  : ${p.validationOk ? 'PASS' : 'FAIL'} | ${p.manifestPackCount} packs | ${p.totalAssetEntries} entries | ${p.filesAudited} files audited`,
    `Visual Craft : sampled=${cr.entriesSampled} (${cr.samplePerPack}/pack) | v2_sculpted=${cr.v2SculptedCount} (${cr.v2SculptedPct}%) | v1_legacy=${cr.v1LegacyCount} | bakedAO=${cr.bakedAoCount} (${cr.bakedAoPct}%) | craftPass=${cr.passingCraftCount}`,
    `Module Graph : ${m.totalJsFiles} src JS files | static cycles=${m.circularStaticSccCount} | unresolved=${m.unresolvedImportCount} | dynamic imports=${m.dynamicImportCount}`,
    `Cold-Start   : main.js pulls ${m.staticReachableFromMain}/${m.totalJsFiles} static modules (${formatBytes(m.staticReachableBytesFromMain)}) via ${cs.mainDirectStaticImportCount} direct static imports (${cs.mainDirectDynamicImportCount} dynamic)`,
    `               src/title/index.js isolated: ${cs.titleIsolation.transitiveModules} transitive modules (${formatBytes(cs.titleIsolation.transitiveBytes)}), importsWorldOrUi=${cs.titleIsolation.importsWorldOrUi}`,
    `               main.js duplicate static import targets: ${cs.mainDuplicateImportTargets.length}`,
    '',
    'Engine Micro-Benchmarks (Headless Node CPU-only):',
    `  RenderBudget   : ${e.renderBudget.allWithinPixelCeiling ? 'PASS' : 'FAIL'} (${e.renderBudget.casesTested} tier/viewport cases) | Std 1440x900@2x=${e.renderBudget.standard1440x900Retina2x.effectiveDpr} DPR (${e.renderBudget.standard1440x900Retina2x.internalPixels.toLocaleString('en-US')} px, ${e.renderBudget.standard1440x900Retina2x.pixelSavingsRatio}x savings) | Std 6K@2x=${e.renderBudget.standard6016x3384Retina2x.effectiveDpr} DPR (${e.renderBudget.standard6016x3384Retina2x.internalPixels.toLocaleString('en-US')} px)`,
    `  WarmLightPool  : ${e.warmLightPool.rankingStable && e.warmLightPool.sameBackingBuffers ? 'STABLE' : 'FAIL'} (${e.warmLightPool.frames}f, ${e.warmLightPool.lampsSubmittedPerFrame} lamps/f, slotChanges=${e.warmLightPool.slotChanges}, sameBuf=${e.warmLightPool.sameBackingBuffers}, warpClear=${e.warmLightPool.warpClearsGain}, dayClear=${e.warmLightPool.daytimeClearsGain}) | avg=${e.warmLightPool.avgFrameUs} us, p95=${e.warmLightPool.p95FrameUs} us`,
    `  DirtyShadow    : commits=${e.dirtyShadow.stationaryCommits}/${e.dirtyShadow.frames} stationary frames (skips=${e.dirtyShadow.stationarySkips}) | coalesce=${e.dirtyShadow.slowFrameCoalesceOk}, teleport=${e.dirtyShadow.teleportImmediateOk}, resize=${e.dirtyShadow.resizeImmediateOk}, manual=${e.dirtyShadow.manualDirtyImmediateOk}`,
    `  HUD Occlusion  : ${e.hudLayout.allWithinCaps ? 'PASS' : 'FAIL'} | explore max=${e.hudLayout.maxExploreCoveragePct}% (cap ${e.hudLayout.exploreCapPct}%) | combat max=${e.hudLayout.maxCombatCoveragePct}% (cap ${e.hudLayout.combatCapPct}%) | overlaps=${e.hudLayout.totalOverlapCount} | centerOcclusion=${e.hudLayout.totalCenterOcclusionPx2} px2`,
  ];

  for (const [vpId, vpData] of Object.entries(e.hudLayout.viewports)) {
    lines.push(
      `                   ${vpId.padEnd(10)} explore=${vpData.exploration.unionCoveragePct.toFixed(2)}% (sum ${vpData.exploration.rawSumCoveragePct.toFixed(2)}%) | combat=${vpData.combat.unionCoveragePct.toFixed(2)}% (sum ${vpData.combat.rawSumCoveragePct.toFixed(2)}%)`
    );
  }

  if (d.present) {
    lines.push(
      `Dist Bundle    : entry JS=${d.entryJsFile || 'none'} (${formatBytes(d.entryJsBytes)}) | entry CSS=${d.entryCssFile || 'none'} (${formatBytes(d.entryCssBytes)}) | vendor-three=${formatBytes(d.vendorThreeBytes)} | total=${formatBytes(d.totalBytes)} (${d.chunkCount} files)`
    );
  } else {
    lines.push('Dist Bundle    : dist/assets/ not present (run npm run build to include production bundle sizes)');
  }

  lines.push('');
  lines.push('Top 10 Heaviest Static Direct Imports of src/main.js (P1 Cold-Start Split Targets):');
  for (const item of cs.topDirectStaticFanOut.slice(0, 10)) {
    lines.push(
      `  ${formatBytes(item.transitiveBytes).padStart(9)} (${String(item.transitiveModules).padStart(3)} mods; excl ${formatBytes(item.exclusiveBytes).padStart(9)} / ${String(item.exclusiveModules).padStart(2)} mods) <- ${item.target}`
    );
  }

  lines.push('');
  lines.push('Top 8 Immediate Single-Edge Split Savings (deferring one import in src/main.js):');
  for (const item of cs.topExclusiveSplitTargets.slice(0, 8)) {
    lines.push(
      `  -${formatBytes(item.exclusiveBytes).padStart(9)} (-${String(item.exclusiveModules).padStart(2)} mods) if deferred: ${item.target}`
    );
  }

  if (snapshot.gates.failures.length > 0) {
    lines.push('');
    lines.push(`Hard Gate Failures (${snapshot.gates.failures.length}):`);
    for (const f of snapshot.gates.failures) {
      lines.push(`  [FAIL] ${f.code}: ${f.message}`);
    }
  }

  lines.push('================================================================================');
  return lines.join('\n');
}

/**
 * Format a crisp ASCII Delta Table comparing baseline vs current snapshot.
 */
export function formatComparisonReport(comparison) {
  const headers = ['Category', 'Metric', 'Baseline', 'Current', 'Delta', 'Status'];
  const widths = headers.map((h) => h.length);
  const strRows = comparison.rows.map((r) => [
    String(r.category),
    String(r.metric),
    String(r.baseline),
    String(r.current),
    String(r.delta),
    String(r.status),
  ]);

  for (const row of strRows) {
    for (let i = 0; i < row.length; i += 1) {
      if (row[i].length > widths[i]) widths[i] = row[i].length;
    }
  }

  const sep = `+-${widths.map((w) => '-'.repeat(w)).join('-+-')}-+`;
  const fmtRow = (cells) => `| ${cells.map((c, i) => c.padEnd(widths[i])).join(' | ')} |`;

  const lines = [
    '',
    '================================================================================',
    `  P0 THREE-TRACK DELTA AUDIT: ${comparison.baseline.shortHead} (${comparison.baseline.label}) -> ${comparison.current.shortHead} (${comparison.current.label})`,
    '================================================================================',
    sep,
    fmtRow(headers),
    sep,
    ...strRows.map(fmtRow),
    sep,
  ];

  if (comparison.improvements.length > 0) {
    lines.push(`Improvements (${comparison.improvements.length}):`);
    for (const imp of comparison.improvements) {
      lines.push(`  [+] ${imp.code}: ${imp.message}`);
    }
  }

  if (comparison.warnings.length > 0) {
    lines.push(`Warnings (${comparison.warnings.length}):`);
    for (const warn of comparison.warnings) {
      lines.push(`  [!] ${warn.code}: ${warn.message}`);
    }
  }

  if (comparison.hardRegressions.length > 0) {
    lines.push(`HARD REGRESSIONS / GATE FAILURES (${comparison.hardRegressions.length}):`);
    for (const reg of comparison.hardRegressions) {
      lines.push(`  [FAIL] ${reg.code}: ${reg.message}`);
    }
  }

  lines.push(
    `Verdict: ${comparison.ok ? 'PASS (zero hard regressions)' : `FAIL (${comparison.hardRegressions.length} hard regression(s), ${comparison.warnings.length} warning(s))`}`
  );
  lines.push('================================================================================');
  return lines.join('\n');
}

export function parseCliArgs(argv) {
  const opts = { ...DEFAULT_BENCHMARK_OPTIONS, help: false };

  for (let i = 0; i < argv.length; i += 1) {
    const raw = argv[i];
    if (raw === '--help' || raw === '-h') {
      opts.help = true;
      continue;
    }
    if (raw === '--json') {
      opts.json = true;
      continue;
    }
    if (raw === '--strict-warnings') {
      opts.strictWarnings = true;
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
      case '--out':
        if (!val) throw new Error('--out requires a file path');
        opts.out = path.resolve(val);
        break;
      case '--compare':
        if (!val) throw new Error('--compare requires a baseline JSON path');
        opts.compare = path.resolve(val);
        break;
      case '--current':
        if (!val) throw new Error('--current requires a snapshot JSON path');
        opts.current = path.resolve(val);
        break;
      case '--label':
        if (!val) throw new Error('--label requires a string value');
        opts.label = String(val);
        break;
      case '--seed':
        if (!val) throw new Error('--seed requires a string value');
        opts.seed = String(val);
        break;
      case '--root':
        if (!val) throw new Error('--root requires a directory path');
        opts.root = path.resolve(val);
        break;
      case '--sample': {
        const parsed = Number.parseInt(val, 10);
        if (!Number.isInteger(parsed) || parsed < 0) {
          throw new Error(`Invalid --sample value: "${val}" (expected integer >= 0)`);
        }
        opts.samplePerPack = parsed;
        break;
      }
      case '--frames': {
        const parsed = Number.parseInt(val, 10);
        if (!Number.isInteger(parsed) || parsed < 10) {
          throw new Error(`Invalid --frames value: "${val}" (expected integer >= 10)`);
        }
        opts.frames = parsed;
        break;
      }
      default:
        throw new Error(`Unknown CLI argument: "${raw}" (use --help for usage)`);
    }
  }

  return opts;
}

function printHelp() {
  console.log(
    [
      'Usage: node scripts/engineering/p0-baseline-benchmark.mjs [options]',
      '',
      'Astra P0 Three-Track Reproducible Baseline Benchmark & Delta Audit CLI.',
      '',
      'Options:',
      '  --out <jsonPath>         Write frozen baseline JSON snapshot to path',
      '  --compare <baselineJson> Compare current snapshot against baseline JSON and emit Delta Table',
      '  --current <snapshotJson> Optional pre-captured current snapshot JSON to diff against --compare',
      '  --label <name>           Optional label for this run (e.g. baseline, after-b7, after-r4)',
      '  --sample <N>             Entries sampled per pack in craft audit (default: 3; 0 = all)',
      '  --frames <N>             Frames for WarmLightPool & DirtyShadow probes (default: 300)',
      '  --seed <SEED>            Frozen route world seed (default: CINDER-7042-GORGE)',
      '  --root <dir>             Repository root override',
      '  --json                   Emit machine-readable JSON to stdout',
      '  --strict-warnings        Treat comparison warnings as non-zero exit',
      '  -h, --help               Show this help text',
    ].join('\n')
  );
}

async function main() {
  const opts = parseCliArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }

  let snapshot;
  if (opts.current) {
    if (!fs.existsSync(opts.current)) {
      throw new Error(`Current snapshot file not found for --current: ${opts.current}`);
    }
    snapshot = JSON.parse(fs.readFileSync(opts.current, 'utf8'));
  } else {
    snapshot = await captureBaselineSnapshot(opts);
  }

  if (opts.out) {
    fs.mkdirSync(path.dirname(opts.out), { recursive: true });
    fs.writeFileSync(opts.out, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');
  }

  let comparison = null;
  if (opts.compare) {
    if (!fs.existsSync(opts.compare)) {
      throw new Error(`Baseline file not found for --compare: ${opts.compare}`);
    }
    const baseline = JSON.parse(fs.readFileSync(opts.compare, 'utf8'));
    comparison = compareSnapshots(baseline, snapshot, {
      strictWarnings: opts.strictWarnings,
    });
  }

  if (opts.json) {
    const payload = comparison ? { snapshot, comparison } : snapshot;
    process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
  } else {
    process.stdout.write(`${formatSnapshotReport(snapshot)}\n`);
    if (opts.out) {
      process.stdout.write(`[p0-baseline-benchmark] Wrote baseline snapshot: ${opts.out}\n`);
    }
    if (comparison) {
      process.stdout.write(`${formatComparisonReport(comparison)}\n`);
    }
  }

  const passed = comparison ? comparison.ok : snapshot.gates.ok;
  process.exitCode = passed ? 0 : 1;
}

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectRun) {
  main().catch((err) => {
    console.error(`[p0-baseline-benchmark] Error: ${err?.stack || err}`);
    process.exitCode = 1;
  });
}
