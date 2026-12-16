import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Group, Vector3 } from 'three';

import { ASSET_PACK_DOMAINS, CONTRACT_VERSION } from '../src/contracts/validators.js';
import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';
import { surfaceFrame } from '../src/core/asset_runtime/SurfaceFrame.js';
import { FrameProbe, computePercentileSorted } from '../src/diagnostics/FrameProbe.js';
import { readFrame } from '../src/domain/world/WorldContext.js';
import { RenderBudget } from '../src/engine/RenderBudget.js';
import { ShaderCompileThrashGuard, ShaderMaterialCache } from '../src/engine/ShaderQuality.js';
import { WorldClock } from '../src/time/WorldClock.js';
import { STREAMING_FALLBACK_REASONS, STREAMING_TIER_LIMITS } from '../src/workers/StreamingPolicy.js';
import { sampleEnvironment } from '../src/world/EnvironmentSample.js';
import { bindPlantBatch } from '../src/world/botany/PlantBatch.js';
import { buildPlant } from '../src/world/botany/PlantStand.js';
import {
  WORLD_COST_SCHEMA_VERSION,
  collectGpuBudgetSnapshot,
  comparePairedRenderSamples,
  compareWorldCostReports,
  formatWorldCostText,
  inspectDist,
  inspectSourceModules,
  summarizeTelemetryAvailability,
} from '../scripts/engineering/lib/world-cost.mjs';

const REPO_ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const CLI_PATH = path.join(REPO_ROOT, 'scripts/engineering/inspect-world-cost.mjs');
const KERNEL_URL = pathToFileURL(path.join(REPO_ROOT, 'src/core/VoxelCraftKernel.js')).href;

function withTempDir(prefix, fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  try {
    return fn(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function writeFiles(rootDir, files) {
  for (const [rel, content] of Object.entries(files)) {
    const abs = path.join(rootDir, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content, 'utf8');
  }
}

function makeBaseMeta(overrides = {}) {
  return {
    machineModel: 'MacBookPro18,2',
    osVersion: 'macOS 15.2',
    runtimeEngine: 'chromium',
    runtimeVersion: '132.0.0',
    gpuRenderer: 'Apple M1 Max',
    cssWidth: 1440,
    cssHeight: 900,
    dpr: 2,
    version: { commit: '39d0a21', generator: 1 },
    worldSeed: 'CINDER-7042-GORGE',
    cameraPose: {
      position: { x: 4, y: 3.5, z: 12 },
      target: { x: 4, y: 1.5, z: 4 },
      fov: 50,
    },
    qualityTier: 'standard',
    cacheState: 'warm',
    scenarioId: 'custom',
    chunks: ['0,0', '0,1'],
    ...overrides,
  };
}

function makeHeadlessMeta(overrides = {}) {
  return makeBaseMeta({
    runtimeEngine: 'node_headless',
    runtimeVersion: process.version,
    gpuRenderer: null,
    cssWidth: 0,
    cssHeight: 0,
    dpr: 0,
    ...overrides,
  });
}

function makeSurfaceFrameFixture(tier = 'MEDIUM', simMs = 2000) {
  const clock = new WorldClock({ totalGameSeconds: 13 * 3600 });
  const frame = readFrame({
    worldId: 'world_turn19_cost',
    authority: 'solo',
    clock,
    tick: 120,
    simMs,
    round: 0,
    paused: false,
  });
  assert.notEqual(frame.ok, false);
  const env = sampleEnvironment({
    position: { x: 4, y: 0, z: 4 },
    climate01: 0.5,
    hour: 13,
    weather: 'rain',
    shelter: 0,
    wind: { x: 4, z: 1.5 },
    heatSources: [],
  });
  assert.notEqual(env.ok, false);
  const sf = surfaceFrame({
    frame,
    sample: env,
    tier,
    sunDirection: { x: 0.36, y: 0.8, z: 0.48 },
  });
  assert.notEqual(sf.ok, false, JSON.stringify(sf));
  return sf;
}

function makeRealPlantRows() {
  const dry = (x, z) => ({
    groundY: (x - 4) * 0.02 + (z - 4) * 0.01,
    normal: [-0.02, 1, -0.01],
    material: 'loam',
    waterY: null,
  });
  const wet = () => ({
    groundY: 0,
    normal: [0, 1, 0],
    material: 'silt',
    waterY: 0.14,
  });
  const maple = buildPlant('turn19-cost-seed', 'world_turn19_cost', {
    regionId: '0,0',
    placementId: 'maple_01',
    species: 'maple',
    at: [4, 0, 4],
    yaw: 0.25,
    age: 1.2,
  }, dry);
  assert.equal(maple.ok, true, JSON.stringify(maple));
  const reed = buildPlant('turn19-cost-seed', 'world_turn19_cost', {
    regionId: '0,0',
    placementId: 'cattail_01',
    species: 'cattail',
    at: [6, 0, 5],
    yaw: 0.8,
    age: 1.0,
  }, wet);
  assert.equal(reed.ok, true, JSON.stringify(reed));
  return [
    { plant: maple, visible: true, lod: 0, stage: 'ready' },
    { plant: reed, visible: true, lod: 0, stage: 'ready' },
  ];
}

function createTinyPackManifest(tmpRoot) {
  const packsDir = path.join(tmpRoot, 'src/content/packs');
  const domain = ASSET_PACK_DOMAINS[0];
  writeFiles(packsDir, {
    'manifest.json': JSON.stringify({
      schemaVersion: 1,
      contractVersion: CONTRACT_VERSION,
      packs: [
        { packId: 'tiny_eager', domain, modulePath: './tiny_eager/index.js' },
      ],
    }),
    'tiny_eager/mastercraftPart1.js': [
      `import { VoxelCraftGrid } from ${JSON.stringify(KERNEL_URL)};`,
      'const g = new VoxelCraftGrid(2, 2, 2);',
      'g.set(0, 0, 0, 0x779955, "matte_voxel");',
      'export const MESH = g.meshWithBakedAO();',
    ].join('\n'),
    'tiny_eager/index.js': [
      'import { MESH } from "./mastercraftPart1.js";',
      'export const pack = {',
      '  packId: "tiny_eager",',
      `  domain: ${JSON.stringify(domain)},`,
      '  entries: [{ id: "tiny_eager_twig", verts: MESH.stats.vertexCount }],',
      '};',
    ].join('\n'),
  });
  return path.join(packsDir, 'manifest.json');
}

function createSourceAndDistFixture(tmp) {
  const srcRoot = path.join(tmp, 'src-repo');
  const distDir = path.join(tmp, 'dist');
  writeFiles(tmp, { 'outside.js': 'export const secret = 1;\n' });
  writeFiles(srcRoot, {
    'ui-preview.html': '<!doctype html><script type="module" src="/entries/boot.js"></script>',
    'entries/boot.js': [
      'import { title } from "../shared/title.js";',
      'export const openHeavy = () => import("../shared/heavy.js");',
      'export const run = () => title;',
    ].join('\n'),
    'entries/legacy.js': [
      'import { title } from "../shared/title.js";',
      'import { heavy } from "../shared/heavy.js";',
      'export const run = () => title + heavy;',
    ].join('\n'),
    'shared/title.js': 'export const title = "ok";\n',
    'shared/heavy.js': `export const heavy = "${'H'.repeat(400)}";\n`,
  });
  writeFiles(distDir, {
    'ui-preview.html': '<!doctype html><script type="module" src="./assets/boot-AAA111.js"></script>',
    'assets/boot-AAA111.js': 'export const run=()=>"ok";export const open=()=>import("./heavy-BBB222.js");',
    'assets/heavy-BBB222.js': `export const heavy="${'H'.repeat(400)}";`,
  });
  return { srcRoot, distDir };
}

test('CLI wires inspectSourceModules separately from built dist and fixes nested string paths', () => {
  withTempDir('cinder-t19-src-', (tmp) => {
    const { srcRoot, distDir } = createSourceAndDistFixture(tmp);

    // Direct API: plain string with subdirectory resolves relative to rootDir (not doubled).
    const direct = inspectSourceModules(srcRoot, [
      'entries/boot.js',
      { label: 'entries/boot.js', modulePath: './entries/boot.js' }, // duplicate identical entry deduplicated
    ], { includeGzip: false });
    assert.equal(direct.ok, true, JSON.stringify(direct));
    assert.equal(direct.entryCount, 1);
    assert.equal(direct.entries[0].file, 'entries/boot.js');
    assert.deepEqual(
      direct.entries[0].staticModules.map((m) => m.file),
      ['entries/boot.js', 'shared/title.js']
    );
    assert.deepEqual(direct.entries[0].unresolved.missing, []);

    // Rejections in inspectSourceModules.
    assert.equal(inspectSourceModules(srcRoot, ['../outside.js']).reason, 'module_outside_root');
    assert.equal(inspectSourceModules(srcRoot, ['entries/missing.js']).reason, 'module_not_found');
    assert.equal(
      inspectSourceModules(srcRoot, [
        { label: 'same', modulePath: 'entries/boot.js' },
        { label: 'same', modulePath: 'entries/legacy.js' },
      ]).reason,
      'duplicate_module_label'
    );
    const poisonedEntry = JSON.parse('{"modulePath":"entries/boot.js","__proto__":{"x":1}}');
    assert.equal(inspectSourceModules(srcRoot, [poisonedEntry]).reason, 'dangerous_key');
    const sparse = [];
    sparse[1] = 'entries/boot.js';
    assert.equal(inspectSourceModules(srcRoot, sparse).reason, 'invalid_module_entry');

    // Combined CLI run: built dist AND sourceModules listed separately in one report.
    const combined = spawnSync(process.execPath, [
      CLI_PATH,
      '--dist', distDir,
      '--source-root', srcRoot,
      '--source-module', 'boot=entries/boot.js',
      '--source-module', 'legacy=entries/legacy.js',
      '--no-gzip',
      '--json',
    ], { cwd: REPO_ROOT, encoding: 'utf8' });
    assert.equal(combined.status, 0, combined.stderr || combined.stdout);
    const rep = JSON.parse(combined.stdout);
    assert.equal(rep.ok, true);
    assert.equal(rep.schemaVersion, WORLD_COST_SCHEMA_VERSION);
    assert.equal(rep.dist.scope, 'built');
    assert.equal(rep.sourceModules.scope, 'source_unbundled');
    assert.equal(rep.sourceGraph, undefined);
    const bootSrc = rep.sourceModules.entries.find((e) => e.file === 'boot');
    const legacySrc = rep.sourceModules.entries.find((e) => e.file === 'legacy');
    assert.ok(bootSrc.totals.staticJsBytes < legacySrc.totals.staticJsBytes);
    assert.equal(rep.dist.entries[0].file, 'ui-preview.html');

    // Text output distinguishes built dist from unbundled sourceModules.
    const text = formatWorldCostText(rep);
    assert.match(text, /dist \(built\):/);
    assert.match(text, /sourceModules \(source_unbundled, NOT built artifact\):/);

    // Source-only CLI run never populates report.dist.
    const srcOnly = spawnSync(process.execPath, [
      CLI_PATH,
      '--source-root', srcRoot,
      '--source-module', 'entries/boot.js',
      '--json',
    ], { cwd: REPO_ROOT, encoding: 'utf8' });
    assert.equal(srcOnly.status, 0, srcOnly.stderr || srcOnly.stdout);
    const srcRep = JSON.parse(srcOnly.stdout);
    assert.equal(srcRep.dist, null);
    assert.equal(srcRep.sourceModules.entryCount, 1);

    // --source-root alone populates report.sourceGraph (never report.dist).
    const htmlSrcOnly = spawnSync(process.execPath, [
      CLI_PATH,
      '--source-root', srcRoot,
      '--entry', 'ui-preview.html',
      '--json',
    ], { cwd: REPO_ROOT, encoding: 'utf8' });
    assert.equal(htmlSrcOnly.status, 0, htmlSrcOnly.stderr || htmlSrcOnly.stdout);
    const htmlSrcRep = JSON.parse(htmlSrcOnly.stdout);
    assert.equal(htmlSrcRep.dist, null);
    assert.equal(htmlSrcRep.sourceGraph.scope, 'source_unbundled');
    assert.equal(htmlSrcRep.sourceGraph.entries[0].file, 'ui-preview.html');

    // Invalid --source-module specs exit non-zero.
    for (const bad of ['=entries/boot.js', 'boot=', '']) {
      const r = spawnSync(process.execPath, [CLI_PATH, '--source-module', bad, '--json'], {
        cwd: REPO_ROOT,
        encoding: 'utf8',
      });
      assert.equal(r.status, 1);
      assert.equal(JSON.parse(r.stdout).reason, 'invalid_source_module_spec');
    }

    // Source graph cannot substitute for built dist in report comparison.
    const builtOnly = { schemaVersion: 1, dist: inspectDist(distDir, { includeGzip: false }), packs: [] };
    assert.equal(compareWorldCostReports(builtOnly, srcRep).reason, 'scope_mismatch');
    assert.equal(compareWorldCostReports(srcRep, builtOnly).reason, 'scope_mismatch');
    assert.equal(compareWorldCostReports(builtOnly, htmlSrcRep).reason, 'scope_mismatch');

    // Legacy built-only baseline vs enriched report (with sourceModules) remains compatible.
    const compat = compareWorldCostReports(builtOnly, rep);
    assert.equal(compat.ok, true);
    assert.equal(compat.dist.entries[0].metrics.staticJsBytes.delta, 0);
    assert.equal(compat.sourceModules, undefined);

    // Comparing two reports with sourceModules emits sourceModules delta.
    const srcCmp = compareWorldCostReports(rep, rep);
    assert.equal(srcCmp.ok, true);
    assert.equal(srcCmp.sourceModules.matchedEntryCount, 2);
    assert.equal(srcCmp.sourceModules.entries[0].metrics.staticJsBytes.delta, 0);

    // --dist alone omits optional sourceGraph/sourceModules/pairedSamples keys for legacy compatibility.
    const distOnly = spawnSync(process.execPath, [CLI_PATH, '--dist', distDir, '--json'], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
    });
    assert.equal(distOnly.status, 0, distOnly.stderr || distOnly.stdout);
    const distRep = JSON.parse(distOnly.stdout);
    assert.equal('sourceGraph' in distRep, false);
    assert.equal('sourceModules' in distRep, false);
    assert.equal('pairedSamples' in distRep, false);
  });
});

test('Real PlantBatch box vs hybrid paired report captures CPU percentiles, unknown GPU, overdraw, fallbacks, and post-release residuals', () => {
  const sf = makeSurfaceFrameFixture('MEDIUM', 2000);
  const rows = makeRealPlantRows();
  const boxRoot = new Group();
  const hybridRoot = new Group();
  const boxBatch = bindPlantBatch(boxRoot, { tier: 'MEDIUM' });
  const hybridBatch = bindPlantBatch(hybridRoot, { hybrid: { enabled: true, tier: 'MEDIUM', alphaTest: 0.45 } });

  assert.equal(boxBatch.sync(rows).ok, true);
  assert.equal(hybridBatch.sync(rows).ok, true);
  assert.equal(boxBatch.update({ surfaceFrame: sf }).ok, true);
  assert.equal(hybridBatch.update({ surfaceFrame: sf }).ok, true);

  const boxStats = boxBatch.stats;
  const hybridStats = hybridBatch.stats;
  assert.equal(boxStats.mode, 'legacy');
  assert.equal(hybridStats.mode, 'hybrid');
  assert.ok(hybridStats.banks.foliage.instances > 0);
  assert.ok(hybridStats.banks.blade.instances > 0);

  boxBatch.dispose();
  hybridBatch.dispose();
  const boxAfter = boxBatch.stats;
  const hybridAfter = hybridBatch.stats;

  const boxFrames = [4.2, 2.8, 3.1, 5.0, 3.6, 52.4, 3.3, 4.0, 3.5, 3.9];
  const boxFramesCopy = boxFrames.slice();
  const hybridFrames = [4.8, 3.2, 3.7, 5.5, 4.1, 4.3, 3.9, 4.4, 4.0, 4.6];

  const rb = new RenderBudget({ tier: 'standard' });
  rb.beginFrame();
  rb.requestTransparentPass();

  const guard = new ShaderCompileThrashGuard();
  const cache = new ShaderMaterialCache({ thrashGuard: guard });
  const guardStats = guard.getStats();
  const cacheStats = cache.getStats();

  const baseSample = {
    label: 'box_legacy',
    meta: makeHeadlessMeta({ qualityTier: 'standard' }),
    surfaceFrame: sf,
    cpuFrameMs: boxFrames,
    plantBatch: boxStats,
    plantBatchAfterRelease: boxAfter,
    upload: {
      uploadedBytesTotal: 16384,
      uploadedChunks: 2,
      activeLeases: 2,
      leasedGpuBytes: 16384,
      peakLeasedGpuBytes: 16384,
      releasedLeases: 0,
    },
    renderPass: rb.getSnapshot(),
    streaming: {
      enabled: true,
      fallbackTotal: 1,
      fallbackCounts: { [STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_REQUIRED]: 1 },
      rejectedUploadTotal: 1,
      rejectedUploadCounts: { [STREAMING_FALLBACK_REASONS.STALE_EPOCH]: 1 },
    },
    capabilityGaps: [{ id: 'atmosphere_thermal_uniform' }, 'no_standard_derivatives'],
    shaderCompile: {
      compileSamplesCount: guardStats.compileSamplesCount,
      totalCompileTimeMs: guardStats.totalCompileTimeMs,
      perFrameDefineMutations: guardStats.perFrameDefineMutations,
      perFrameRecompiles: guardStats.perFrameRecompiles,
      cacheActiveCount: cacheStats.activeCount,
    },
    postRelease: {
      unloadCycles: 3,
      activeLeases: 0,
      leasedGpuBytes: 0,
      jsHeapBytesBefore: 40_000_000,
      jsHeapBytesAfter: 41_500_000,
    },
  };

  const candSample = {
    label: 'hybrid_foliage',
    // Equivalent tier alias ('MEDIUM') and reversed chunk ordering must match parity.
    meta: makeHeadlessMeta({ qualityTier: 'MEDIUM', chunks: ['0,1', '0,0'] }),
    surfaceFrame: sf,
    cpuFrameMs: hybridFrames,
    plantBatch: hybridStats,
    plantBatchAfterRelease: hybridAfter,
    upload: {
      uploadedBytesTotal: 16384,
      uploadedChunks: 2,
      activeLeases: 2,
      leasedGpuBytes: 16384,
      peakLeasedGpuBytes: 16384,
      releasedLeases: 0,
    },
    renderPass: rb.getSnapshot(),
    streaming: {
      enabled: true,
      fallbackTotal: 1,
      fallbackCounts: { [STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_REQUIRED]: 1 },
      rejectedUploadTotal: 2,
      rejectedUploadCounts: {
        [STREAMING_FALLBACK_REASONS.DUPLICATE_UPLOAD]: 1,
        [STREAMING_FALLBACK_REASONS.EXPIRED_LEASE]: 1,
      },
    },
    fallbacks: {
      counts: { missing_anchor: 2 },
    },
    postRelease: {
      unloadCycles: 3,
      activeLeases: 0,
      leasedGpuBytes: 0,
    },
  };

  const res = comparePairedRenderSamples(baseSample, candSample);
  assert.equal(res.ok, true, JSON.stringify(res));
  assert.equal(Object.isFrozen(res), true);
  assert.deepEqual(boxFrames, boxFramesCopy, 'caller frame array is never mutated');

  // Verify nearest-rank percentiles match FrameProbe.computePercentileSorted.
  const sortedBox = Float64Array.from(boxFramesCopy).sort();
  assert.equal(res.baseline.cpuFrameMs.p50Ms.value, Number(computePercentileSorted(sortedBox, 0.5).toFixed(3)));
  assert.equal(res.baseline.cpuFrameMs.p95Ms.value, Number(computePercentileSorted(sortedBox, 0.95).toFixed(3)));
  assert.equal(res.baseline.cpuFrameMs.p99Ms.value, Number(computePercentileSorted(sortedBox, 0.99).toFixed(3)));
  assert.equal(res.baseline.cpuFrameMs.longFramesOver50Ms.value, 1);

  // GPU timing strictly unknown; never fabricated from triangles or draw calls.
  assert.equal(res.baseline.gpuTiming.available, false);
  assert.equal(res.baseline.gpuTiming.status, 'unknown');
  assert.equal(res.baseline.gpuTiming.p95Ms.status, 'unknown');
  assert.equal(res.candidate.gpuTiming.status, 'unknown');
  assert.equal(res.deltas.gpuTiming.p95Ms.status, 'unknown');
  assert.equal(res.evidenceSummary.canConcludeGpuSpeedup, false);
  assert.equal(res.evidenceSummary.hardwareVerified, false);
  assert.equal(res.baseline.batches.note, 'geometry_and_draw_call_counts_do_not_substitute_for_gpu_time');

  // Hybrid foliage overdraw explicitly flagged as requiring hardware verification.
  assert.equal(res.candidate.transparentOverdraw.measurementStatus, 'unknown');
  assert.equal(res.candidate.transparentOverdraw.requiresHardwareCheck, true);
  assert.equal(
    res.candidate.transparentOverdraw.alphaTestedInstances.value,
    hybridStats.banks.foliage.instances + hybridStats.banks.blade.instances
  );
  assert.equal(res.candidate.transparentOverdraw.alphaTestCutoff, 0.45);
  assert.ok(res.evidenceSummary.blockingGaps.includes('gpu_timing_unknown'));
  assert.ok(res.evidenceSummary.blockingGaps.includes('overdraw_requires_hardware_check'));
  assert.ok(res.evidenceSummary.blockingGaps.includes('software_or_headless_runtime'));

  // Fallbacks and rejected uploads stay separate; known vs custom reasons classified.
  assert.equal(res.baseline.fallbacks.fallbackTotal.value, 1);
  assert.equal(res.baseline.fallbacks.rejectedUploadTotal.value, 1);
  assert.equal(res.candidate.fallbacks.fallbackTotal.value, 3);
  assert.equal(res.candidate.fallbacks.rejectedUploadTotal.value, 2);
  const mf = res.candidate.fallbacks.byReason.find((r) => r.reason === 'micro_foliage_required');
  const ma = res.candidate.fallbacks.byReason.find((r) => r.reason === 'missing_anchor');
  assert.equal(mf.knownStreamingReason, true);
  assert.equal(ma.knownStreamingReason, false);
  assert.deepEqual(res.baseline.fallbacks.capabilityGaps, ['atmosphere_thermal_uniform', 'no_standard_derivatives']);

  // Clean post-release (JS heap delta alone does not trigger hasResidual).
  assert.equal(res.baseline.postRelease.hasResidual, false);
  assert.equal(res.baseline.postRelease.jsHeapDeltaBytes.value, 1_500_000);
  assert.equal(res.baseline.postRelease.jsHeapDeltaBytes.note, 'js_heap_subject_to_gc_non_determinism');
  assert.equal(res.candidate.postRelease.hasResidual, false);
  assert.equal(res.evidenceSummary.postReleaseClean, true);

  // Unified CLI run: dist + source-module + paired-samples + isolated pack probe.
  withTempDir('cinder-t19-unified-', (tmp) => {
    const { srcRoot, distDir } = createSourceAndDistFixture(tmp);
    const manifestPath = createTinyPackManifest(tmp);
    const pairFile = path.join(tmp, 'pair.json');
    const baseFile = path.join(tmp, 'base.json');
    const candFile = path.join(tmp, 'cand.json');
    fs.writeFileSync(pairFile, JSON.stringify({ baseline: baseSample, candidate: candSample }), 'utf8');
    fs.writeFileSync(baseFile, JSON.stringify(baseSample), 'utf8');
    fs.writeFileSync(candFile, JSON.stringify(candSample), 'utf8');

    const origMesh = VoxelCraftGrid.prototype.meshWithBakedAO;
    const run = spawnSync(process.execPath, [
      CLI_PATH,
      '--dist', distDir,
      '--source-root', srcRoot,
      '--source-module', 'boot=entries/boot.js',
      '--paired-samples', pairFile,
      '--pack', 'tiny_eager',
      '--manifest', manifestPath,
      '--no-gzip',
      '--json',
    ], { cwd: REPO_ROOT, encoding: 'utf8' });
    assert.equal(run.status, 0, run.stderr || run.stdout);
    assert.equal(VoxelCraftGrid.prototype.meshWithBakedAO, origMesh);

    const unified = JSON.parse(run.stdout);
    assert.equal(unified.ok, true);
    assert.equal(unified.dist.scope, 'built');
    assert.equal(unified.sourceModules.scope, 'source_unbundled');
    assert.equal(unified.pairedSamples.ok, true);
    assert.equal(unified.budgets.tier, 'standard');
    assert.equal(unified.packs[0].calls, 1);
    assert.equal(unified.packs[0].sameProcess, false);

    // Separate --sample-baseline and --sample-candidate produce the same paired result.
    const splitRun = spawnSync(process.execPath, [
      CLI_PATH,
      '--sample-baseline', baseFile,
      '--sample-candidate', candFile,
    ], { cwd: REPO_ROOT, encoding: 'utf8' });
    assert.equal(splitRun.status, 0, splitRun.stderr || splitRun.stdout);
    assert.match(splitRun.stdout, /pairedSamples: box_legacy vs hybrid_foliage/);
    assert.match(splitRun.stdout, /gpuTiming: base=unknown/);
    assert.match(splitRun.stdout, /canConcludeGpuSpeedup=false/);
    assert.match(splitRun.stdout, /overdraw_requires_hardware_check/);

    // Explicit CLI --tier contradicting sample qualityTier exits non-zero.
    const tierErr = spawnSync(process.execPath, [
      CLI_PATH,
      '--tier', 'high',
      '--paired-samples', pairFile,
      '--json',
    ], { cwd: REPO_ROOT, encoding: 'utf8' });
    assert.equal(tierErr.status, 1);
    assert.equal(JSON.parse(tierErr.stdout).reason, 'tier_mismatch_with_cli');

    // Incomplete or mutually exclusive sample flags exit non-zero.
    const inc = spawnSync(process.execPath, [CLI_PATH, '--sample-baseline', baseFile, '--json'], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
    });
    assert.equal(inc.status, 1);
    assert.equal(JSON.parse(inc.stdout).reason, 'paired_sample_incomplete');

    const mux = spawnSync(process.execPath, [
      CLI_PATH,
      '--paired-samples', pairFile,
      '--sample-baseline', baseFile,
      '--sample-candidate', candFile,
      '--json',
    ], { cwd: REPO_ROOT, encoding: 'utf8' });
    assert.equal(mux.status, 1);
    assert.equal(JSON.parse(mux.stdout).reason, 'mutually_exclusive_sample_inputs');
  });
});

test('Hardware GPU timing, disjoint timer query, post-release leaks, and single-sample FrameProbe behave accurately', () => {
  const probe = new FrameProbe({ capacity: 16 });
  probe.begin(0);
  probe.finish(null, 16.6);
  probe.begin(10);
  probe.finish(null, 16.6);
  const snap = probe.snapshot();
  probe.dispose();

  const hwBase = {
    label: 'box',
    meta: makeBaseMeta(),
    cpuFrameMs: [6.0, 6.2, 6.5, 6.1],
    gpuTiming: {
      available: true,
      timerQueryExtension: 'EXT_disjoint_timer_query_webgl2',
      samplesMs: [4.0, 4.2, 4.4, 4.1],
    },
    transparentOverdraw: {
      measured: true,
      avgOverdrawRatio: 1.4,
      maxOverdrawLayers: 4,
      overdrawPixelPct: 18.5,
      evidenceFiles: ['captures/box_overdraw.png'],
      captureTool: 'RenderDoc',
    },
    batches: { drawCalls: 80, shadowCalls: 20, triangles: 120000, transparentPassesUsed: 1 },
    postRelease: { disposed: true, liveGeometries: 0, liveMaterials: 0, liveTextures: 0, liveBytes: 0, activeLeases: 0 },
  };
  const hwCand = {
    ...hwBase,
    label: 'hybrid',
    gpuTiming: {
      available: true,
      timerQueryExtension: 'EXT_disjoint_timer_query_webgl2',
      samplesMs: [4.6, 4.8, 5.0, 4.7],
    },
    transparentOverdraw: {
      measured: true,
      avgOverdrawRatio: 1.9,
      maxOverdrawLayers: 6,
      overdrawPixelPct: 24.0,
      evidenceFiles: ['captures/hybrid_overdraw.png'],
      captureTool: 'RenderDoc',
    },
    batches: { drawCalls: 82, shadowCalls: 22, triangles: 95000, transparentPassesUsed: 1 },
  };

  const okHw = comparePairedRenderSamples(hwBase, hwCand);
  assert.equal(okHw.ok, true, JSON.stringify(okHw));
  assert.equal(okHw.evidenceSummary.hardwareVerified, true);
  assert.equal(okHw.evidenceSummary.gpuMeasuredOnBoth, true);
  assert.equal(okHw.evidenceSummary.canConcludeGpuSpeedup, true);
  assert.equal(okHw.evidenceSummary.overdrawMeasuredOnBoth, true);
  assert.equal(okHw.evidenceSummary.postReleaseClean, true);
  assert.deepEqual(okHw.evidenceSummary.blockingGaps, []);
  assert.equal(okHw.deltas.gpuTiming.p95Ms.status, 'observed');
  assert.equal(okHw.deltas.gpuTiming.p95Ms.delta, 0.6);

  // Disjoint GPU timer query stays unknown.
  const disjoint = comparePairedRenderSamples(hwBase, {
    ...hwCand,
    gpuTiming: { available: true, disjoint: true, samplesMs: [4.6, 4.8] },
  });
  assert.equal(disjoint.ok, true);
  assert.equal(disjoint.candidate.gpuTiming.status, 'unknown');
  assert.equal(disjoint.candidate.gpuTiming.reason, 'gpu_timer_query_disjoint');
  assert.equal(disjoint.evidenceSummary.canConcludeGpuSpeedup, false);

  // Available GPU timer without completed samples stays unknown.
  const emptyGpu = comparePairedRenderSamples(hwBase, {
    ...hwCand,
    gpuTiming: { available: true, samplesMs: [] },
  });
  assert.equal(emptyGpu.ok, true);
  assert.equal(emptyGpu.candidate.gpuTiming.status, 'unknown');
  assert.equal(emptyGpu.candidate.gpuTiming.reason, 'gpu_timer_no_completed_samples');

  // Single FrameProbe gpuTimeMs exposes lastMs only (percentiles remain unknown).
  const singleProbe = comparePairedRenderSamples(
    { meta: makeBaseMeta(), frameProbe: { ...snap, gpuTimeMs: 3.7 } },
    { meta: makeBaseMeta(), frameProbe: { ...snap, gpuTimeMs: null } }
  );
  assert.equal(singleProbe.ok, true);
  assert.equal(singleProbe.baseline.gpuTiming.lastMs.value, 3.7);
  assert.equal(singleProbe.baseline.gpuTiming.p95Ms.status, 'unknown');
  assert.equal(singleProbe.candidate.gpuTiming.status, 'unknown');

  // Post-release residual detection (counters + leakedKeys + disposed=false).
  const leaked = comparePairedRenderSamples(hwBase, {
    ...hwCand,
    postRelease: { disposed: false, liveGeometries: 2, activeLeases: 1, leakedKeys: ['chunk:1,0', 'chunk:0,0'] },
  });
  assert.equal(leaked.ok, true);
  assert.equal(leaked.candidate.postRelease.hasResidual, true);
  assert.deepEqual(leaked.candidate.postRelease.residualFields.map((r) => r.field), ['activeLeases', 'liveGeometries']);
  assert.deepEqual(leaked.candidate.postRelease.leakedKeys, ['chunk:0,0', 'chunk:1,0']);
  assert.equal(leaked.evidenceSummary.postReleaseClean, false);
  assert.ok(leaked.evidenceSummary.blockingGaps.includes('post_release_residual_detected'));

  // One-sided fallback telemetry does not fabricate 0 on the missing side.
  const oneSideFb = comparePairedRenderSamples(
    { meta: makeBaseMeta(), streaming: { fallbackCounts: { wonder_chunk: 2 } } },
    { meta: makeBaseMeta() }
  );
  assert.equal(oneSideFb.ok, true);
  assert.equal(oneSideFb.deltas.fallbacks.byReason[0].before, 2);
  assert.equal(oneSideFb.deltas.fallbacks.byReason[0].after, null);
  assert.equal(oneSideFb.deltas.fallbacks.byReason[0].delta, null);
});

test('Paired comparison rejects parity mismatches, fabricated GPU/overdraw, and unsafe/malformed inputs', () => {
  const base = { meta: makeBaseMeta() };

  // All 6 required parity axes + optional viewport/chunks/surfaceFrame.
  const multiMismatch = comparePairedRenderSamples(base, {
    meta: makeBaseMeta({
      machineModel: 'OtherMachine',
      version: { commit: 'deadbeef', generator: 2 },
      worldSeed: 'OTHER-SEED',
      cameraPose: { position: { x: 0, y: 0, z: 0 }, target: { x: 1, y: 0, z: 0 }, fov: 50 },
      qualityTier: 'high',
      cacheState: 'cold',
      chunks: ['0,0'],
    }),
  });
  assert.equal(multiMismatch.ok, false);
  assert.equal(multiMismatch.reason, 'paired_sample_mismatch');
  assert.equal(multiMismatch.deltas, null);
  assert.deepEqual(multiMismatch.mismatchFields, [
    'cacheState', 'camera', 'chunks', 'device', 'qualityTier', 'seed', 'version',
  ]);

  // SurfaceFrame mismatch rejected.
  const sf1 = makeSurfaceFrameFixture('MEDIUM', 1000);
  const sf2 = makeSurfaceFrameFixture('MEDIUM', 2000);
  assert.equal(
    comparePairedRenderSamples({ ...base, surfaceFrame: sf1 }, { ...base, surfaceFrame: sf2 }).reason,
    'paired_sample_mismatch'
  );
  // SurfaceFrame tier mismatch vs meta qualityTier rejected.
  const sfHigh = makeSurfaceFrameFixture('HIGH', 1000);
  assert.equal(
    comparePairedRenderSamples({ ...base, surfaceFrame: sfHigh }, base).reason,
    'surface_frame_tier_mismatch'
  );

  // Fabricated GPU timing and overdraw rejections.
  assert.equal(
    comparePairedRenderSamples(
      { meta: makeHeadlessMeta(), gpuTiming: { available: true, p50Ms: 2.5 } },
      { meta: makeHeadlessMeta() }
    ).reason,
    'fabricated_gpu_timing_on_non_hardware_runtime'
  );
  assert.equal(
    comparePairedRenderSamples(
      { meta: makeBaseMeta({ gpuRenderer: 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device))' }), gpuTiming: { available: true, p50Ms: 8 } },
      { meta: makeBaseMeta({ gpuRenderer: 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device))' }) }
    ).reason,
    'fabricated_gpu_timing_on_non_hardware_runtime'
  );
  assert.equal(
    comparePairedRenderSamples(
      { meta: makeHeadlessMeta(), frameProbe: { gpuTimeMs: 3.1 } },
      { meta: makeHeadlessMeta() }
    ).reason,
    'fabricated_gpu_timing_on_non_hardware_runtime'
  );
  assert.equal(
    comparePairedRenderSamples(
      { meta: makeBaseMeta(), gpuTiming: { available: true, source: 'triangles', p50Ms: 3.0 } },
      base
    ).reason,
    'fabricated_gpu_timing'
  );
  assert.equal(
    comparePairedRenderSamples(
      { meta: makeBaseMeta(), gpuTiming: { available: false, p50Ms: 3.0 } },
      base
    ).reason,
    'inconsistent_gpu_timing'
  );
  assert.equal(
    comparePairedRenderSamples(
      { meta: makeBaseMeta(), gpuTiming: { available: false }, frameProbe: { gpuTimeMs: 3.0 } },
      base
    ).reason,
    'inconsistent_gpu_timing'
  );
  assert.equal(
    comparePairedRenderSamples(
      { meta: makeBaseMeta(), plantBatch: { gpuTimeMs: 1.5 } },
      base
    ).reason,
    'invalid_plant_batch_gpu_time'
  );
  assert.equal(
    comparePairedRenderSamples(
      { meta: makeHeadlessMeta(), transparentOverdraw: { measured: true, avgOverdrawRatio: 1.5 } },
      { meta: makeHeadlessMeta() }
    ).reason,
    'invalid_overdraw_evidence_for_runtime'
  );

  // Purity, bounds, and schema rejections.
  const poisoned = JSON.parse('{"meta":{},"__proto__":{"polluted":1}}');
  assert.equal(comparePairedRenderSamples(poisoned, base).reason, 'dangerous_key');
  const withGetter = { meta: makeBaseMeta(), get label() { return 'x'; } };
  assert.equal(comparePairedRenderSamples(withGetter, base).reason, 'invalid_accessor');
  const withVec3 = { meta: makeBaseMeta({ cameraPose: { position: new Vector3(1, 2, 3), target: { x: 0, y: 0, z: 0 } } }) };
  assert.equal(comparePairedRenderSamples(withVec3, base).reason, 'non_pure_value');
  const cyclic = { meta: makeBaseMeta() };
  cyclic.loop = cyclic;
  assert.equal(comparePairedRenderSamples(cyclic, base).reason, 'circular_reference');
  assert.equal(
    comparePairedRenderSamples({ meta: makeBaseMeta({ qualityTier: 'ultra' }) }, base).reason,
    'invalid_quality_tier'
  );
  assert.equal(
    comparePairedRenderSamples({ meta: makeBaseMeta({ cacheState: 'hot' }) }, base).reason,
    'invalid_cache_state'
  );
  assert.equal(
    comparePairedRenderSamples({ meta: makeBaseMeta(), cpuFrameMs: [1, -0.5] }, base).reason,
    'invalid_cpu_frame_samples'
  );
  assert.equal(
    comparePairedRenderSamples({ meta: makeBaseMeta(), cpuPercentiles: { p50Ms: 10, p95Ms: 5 } }, base).reason,
    'invalid_cpu_percentile_order'
  );
  assert.equal(
    comparePairedRenderSamples({ meta: makeBaseMeta(), streaming: { fallbackTotal: 5, fallbackCounts: { wonder_chunk: 2 } } }, base).reason,
    'inconsistent_fallback_total'
  );
  assert.equal(
    comparePairedRenderSamples({
      meta: makeBaseMeta(),
      streaming: { fallbackCounts: { wonder_chunk: 1 } },
      fallbacks: { counts: { wonder_chunk: 1 } },
    }, base).reason,
    'duplicate_fallback_reason'
  );
  assert.equal(
    comparePairedRenderSamples({
      meta: makeBaseMeta(),
      transparentOverdraw: { evidenceFiles: ['../secret.png'] },
    }, base).reason,
    'invalid_evidence_path'
  );
  assert.equal(
    comparePairedRenderSamples({
      meta: makeBaseMeta(),
      plantBatch: { allocations: 2, releases: 1, liveGeometries: 5 },
    }, base).reason,
    'inconsistent_plant_batch_counters'
  );
  assert.equal(
    comparePairedRenderSamples({
      meta: makeBaseMeta(),
      unknownTopKey: true,
    }, base).reason,
    'unknown_sample_field'
  );
  assert.equal(
    comparePairedRenderSamples({ meta: makeBaseMeta({ unknownMetaKey: 1 }) }, base).reason,
    'unknown_meta_field'
  );
});

test('collectGpuBudgetSnapshot forwards tier to streamingOptions and telemetry/legacy formatting stay compatible', async () => {
  const low = await collectGpuBudgetSnapshot({ tier: 'low' });
  const high = await collectGpuBudgetSnapshot({ tier: 'high' });
  assert.equal(low.ok, true);
  assert.equal(high.ok, true);
  assert.equal(low.streamingPolicy.enabledReference8Core.maxGpuBytes, STREAMING_TIER_LIMITS.low.maxGpuBytes);
  assert.equal(high.streamingPolicy.enabledReference8Core.maxGpuBytes, STREAMING_TIER_LIMITS.high.maxGpuBytes);
  assert.equal(high.streamingPolicy.enabledReference8Core.maxUploadsPerFrame, STREAMING_TIER_LIMITS.high.maxUploadsPerFrame);
  assert.ok(high.streamingPolicy.enabledReference8Core.workerCount >= low.streamingPolicy.enabledReference8Core.workerCount);

  const telemetry = summarizeTelemetryAvailability();
  assert.equal(telemetry.gpuTiming.sample.status, 'unknown');
  assert.equal(telemetry.streaming.sample.status, 'unknown');
  assert.ok(telemetry.streaming.knownFallbackReasons.includes(STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_REQUIRED));
  assert.ok(telemetry.streaming.knownFallbackReasons.includes(STREAMING_FALLBACK_REASONS.DUPLICATE_UPLOAD));
  assert.ok(telemetry.streaming.knownFallbackReasons.includes(STREAMING_FALLBACK_REASONS.EXPIRED_LEASE));

  // Legacy schema v1 report without new telemetry keys still formats cleanly.
  const legacyReport = {
    ok: true,
    schemaVersion: 1,
    dist: null,
    packs: [],
    budgets: low,
    meshingPaths: [],
    telemetry: {
      upload: { sample: { status: 'unknown' } },
      instancing: { sample: { status: 'unknown' } },
      renderPass: { sample: { status: 'unknown' } },
      desktopBudget: { sample: { status: 'unknown' } },
      gpuHardwareVram: { sample: { status: 'unknown' } },
    },
  };
  const legacyText = formatWorldCostText(legacyReport);
  assert.match(legacyText, /world-cost v1 \| ok=true/);
  assert.match(legacyText, /gpuTiming=unknown/);

  // Paired envelope rejects extra keys or dangerous keys via CLI.
  withTempDir('cinder-t19-env-', (tmp) => {
    const badEnv = path.join(tmp, 'bad.json');
    fs.writeFileSync(badEnv, JSON.stringify({ baseline: {}, candidate: {}, extra: 1 }), 'utf8');
    const r = spawnSync(process.execPath, [CLI_PATH, '--paired-samples', badEnv, '--json'], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
    });
    assert.equal(r.status, 1);
    assert.equal(JSON.parse(r.stdout).reason, 'invalid_paired_samples_file');

    const mismatchEnv = path.join(tmp, 'mismatch.json');
    fs.writeFileSync(mismatchEnv, JSON.stringify({
      baseline: { meta: makeBaseMeta() },
      candidate: { meta: makeBaseMeta({ cacheState: 'cold' }) },
    }), 'utf8');
    const mr = spawnSync(process.execPath, [CLI_PATH, '--paired-samples', mismatchEnv], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
    });
    assert.equal(mr.status, 1);
    assert.match(mr.stdout, /mismatch\[cacheState\]: cache_state_mismatch/);
  });
});
