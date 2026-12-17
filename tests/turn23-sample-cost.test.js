/**
 * @file tests/turn23-sample-cost.test.js
 * WP-23I (Turn 23 / A15) verification for reproducible CPU-only cost sampling
 * across VoxelCraftKernel, VoxelMesherAndShaders, MicroVoxelDioramaBuilder,
 * and 24-unit RaidRuntime AI, strict input/output validation, fake GPU zero
 * rejection, mixed-device / cross-stage incomparability, and CLI behavior.
 */

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { BUDGET_PROFILES } from '../src/engine/RenderBudget.js';
import * as sampleLib from '../scripts/engineering/lib/world-sample-cost.mjs';
import {
  WORLD_SAMPLE_CASE_IDS,
  WORLD_SAMPLE_SCHEMA_VERSION,
  compareWorldSamples,
  formatWorldSampleText,
  listWorldSampleCases,
  runWorldSample,
  runWorldSampleSelfCheck,
  validateWorldSample,
} from '../scripts/engineering/lib/world-sample-cost.mjs';

const REPO_ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const CLI_PATH = path.join(REPO_ROOT, 'scripts/engineering/sample-world-cost.mjs');
const LIB_PATH = path.join(REPO_ROOT, 'scripts/engineering/lib/world-sample-cost.mjs');

function cloneMutable(value) {
  return JSON.parse(JSON.stringify(value));
}

function runCli(args) {
  return spawnSync(process.execPath, [CLI_PATH, ...args], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    timeout: 60000,
  });
}

function withTempDir(prefix, fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  try {
    return fn(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test('Turn 23I.1: Case catalog lists all 4 real entry points and stays frozen', () => {
  assert.equal(WORLD_SAMPLE_SCHEMA_VERSION, 1);
  assert.deepEqual(WORLD_SAMPLE_CASE_IDS, [
    'voxel_craft_kernel',
    'voxel_mesher_and_shaders',
    'micro_voxel_diorama',
    'raid_ai_24',
  ]);
  const cases = listWorldSampleCases();
  assert.equal(Object.isFrozen(cases), true);
  assert.equal(cases.length, 4);
  const byId = new Map(cases.map((c) => [c.id, c]));
  assert.equal(byId.get('voxel_craft_kernel').module, 'src/core/VoxelCraftKernel.js');
  assert.equal(byId.get('voxel_mesher_and_shaders').module, 'src/engine/VoxelMesherAndShaders.js');
  assert.equal(byId.get('micro_voxel_diorama').module, 'src/world/MicroVoxelDioramaBuilder.js');
  assert.equal(byId.get('micro_voxel_diorama').samplingStage, 'full_chunk_generation_and_meshing_pure_data');
  assert.match(byId.get('micro_voxel_diorama').privateEntryNote, /fastBuildGreedyGeometry/);
  assert.equal(byId.get('raid_ai_24').module, 'src/party/raid/RaidRuntime.js');
  assert.equal(byId.get('raid_ai_24').category, 'ai');
  assert.equal(Object.isFrozen(byId.get('raid_ai_24').defaults), true);
});

test('Turn 23I.2: Reference exemplar repeats all 4 real entry points with unknown GPU metrics and intact budgets', async () => {
  const budgetsBefore = JSON.stringify(BUDGET_PROFILES);

  const kernel1 = await runWorldSample({
    caseId: 'voxel_craft_kernel',
    seed: 'EXEMPLAR-23I',
    iterations: 3,
    warmup: 1,
    dims: { x: 8, y: 8, z: 8 },
  });
  const kernel2 = await runWorldSample({
    caseId: 'voxel_craft_kernel',
    seed: 'EXEMPLAR-23I',
    iterations: 3,
    warmup: 1,
    dims: { x: 8, y: 8, z: 8 },
  });
  assert.equal(kernel1.ok, true, kernel1.reason);
  assert.equal(kernel2.ok, true, kernel2.reason);
  assert.equal(Object.isFrozen(kernel1), true);
  assert.equal(kernel1.input.digest, kernel2.input.digest);
  assert.equal(kernel1.result.digest, kernel2.result.digest);
  assert.equal(kernel1.environment.fingerprint, kernel2.environment.fingerprint);
  assert.equal(kernel1.coldStart.firstCallDigest, kernel1.result.digest);
  assert.equal(kernel1.warmup.iterations, 1);
  assert.equal(kernel1.warmup.excludedFromPercentiles, true);
  assert.equal(kernel1.measured.sampleCount, 3);
  assert.ok(kernel1.geometry.quadCount.value > 0);
  assert.ok(kernel1.geometry.vertexCount.value > 0);
  assert.ok(kernel1.geometry.cpuBufferBytes.value > 0);
  assert.equal(kernel1.geometry.triangleCount.value, kernel1.geometry.quadCount.value * 2);
  assert.equal(kernel1.ai, null);

  const kPaths = new Map(kernel1.meshingPaths.map((p) => [p.id, p]));
  assert.equal(kPaths.get('meshWithBakedAO').sampled, true);
  assert.equal(kPaths.get('buildGreedyVoxelGeometry').sampled, false);
  assert.equal(kPaths.get('buildGreedyVoxelGeometry').accounting.outputQuads.status, 'unknown');
  assert.equal(kPaths.get('buildGreedyVoxelGeometry').accounting.outputQuads.value, null);
  assert.equal(kPaths.get('fastBuildGreedyGeometry').sampled, false);
  assert.equal(kPaths.get('fastBuildGreedyGeometry').accounting.outputQuads.value, null);

  const mesher1 = await runWorldSample({
    caseId: 'voxel_mesher_and_shaders',
    seed: 'EXEMPLAR-23I',
    iterations: 2,
    warmup: 1,
    dims: { x: 8, y: 8, z: 8 },
  });
  const mesher2 = await runWorldSample({
    caseId: 'voxel_mesher_and_shaders',
    seed: 'EXEMPLAR-23I',
    iterations: 2,
    warmup: 1,
    dims: { x: 8, y: 8, z: 8 },
  });
  assert.equal(mesher1.ok, true, mesher1.reason);
  assert.equal(mesher1.result.digest, mesher2.result.digest);
  assert.ok(mesher1.geometry.solidQuadCount.value > 0);
  assert.ok(mesher1.geometry.emissiveQuadCount.value > 0);
  assert.equal(
    mesher1.geometry.quadCount.value,
    mesher1.geometry.solidQuadCount.value + mesher1.geometry.emissiveQuadCount.value
  );
  assert.ok(mesher1.geometry.cpuBufferBytes.value > 0);

  const dioramaWarm = await runWorldSample({
    caseId: 'micro_voxel_diorama',
    seed: 'CINDER-7042-GORGE',
    iterations: 2,
    warmup: 1,
    cx: 0,
    cz: 0,
    lod: 0,
  });
  assert.equal(dioramaWarm.ok, true, dioramaWarm.reason);
  assert.ok(dioramaWarm.geometry.quadCount.value > 0);
  assert.equal(dioramaWarm.geometry.greedyTriangleCount.value, dioramaWarm.geometry.quadCount.value * 2);
  assert.equal(
    dioramaWarm.geometry.triangleCount.value,
    dioramaWarm.geometry.greedyTriangleCount.value + dioramaWarm.geometry.waterTriangleCount.value
  );
  assert.equal(
    dioramaWarm.geometry.vertexCount.value,
    dioramaWarm.geometry.greedyVertexCount.value + dioramaWarm.geometry.waterVertexCount.value
  );
  const dPaths = new Map(dioramaWarm.meshingPaths.map((p) => [p.id, p]));
  assert.equal(dPaths.get('fastBuildGreedyGeometry').sampled, true);
  assert.equal(
    dPaths.get('fastBuildGreedyGeometry').accounting.outputTriangles.value,
    dioramaWarm.geometry.greedyTriangleCount.value
  );
  assert.equal(dPaths.get('meshWithBakedAO').sampled, false);

  const dioramaCold = await runWorldSample({
    caseId: 'micro_voxel_diorama',
    seed: 'CINDER-7042-GORGE',
    iterations: 1,
    cacheState: 'cold',
    cx: 0,
    cz: 0,
    lod: 0,
  });
  assert.equal(dioramaCold.ok, true, dioramaCold.reason);
  assert.equal(dioramaCold.sampling.cacheState, 'cold');
  assert.equal(dioramaCold.sampling.warmupIterations, 0);
  assert.equal(dioramaCold.coldStart.cacheResetPerformed, true);
  assert.equal(dioramaCold.result.digest, dioramaWarm.result.digest);

  const raid1 = await runWorldSample({
    caseId: 'raid_ai_24',
    seed: 'EXEMPLAR-23I',
    iterations: 3,
    warmup: 1,
    unitCount: 24,
    humanCount: 4,
    stepsPerIteration: 4,
  });
  const raid2 = await runWorldSample({
    caseId: 'raid_ai_24',
    seed: 'EXEMPLAR-23I',
    iterations: 3,
    warmup: 1,
    unitCount: 24,
    humanCount: 4,
    stepsPerIteration: 4,
  });
  assert.equal(raid1.ok, true, raid1.reason);
  assert.equal(raid1.result.digest, raid2.result.digest);
  assert.equal(raid1.geometry, null);
  assert.equal(raid1.ai.unitCount.value, 24);
  assert.equal(raid1.ai.aiControlledCount.value, 20);
  assert.equal(raid1.ai.humanControlledCount.value, 4);
  assert.equal(raid1.ai.humanProposalCount.value, 0);
  assert.equal(raid1.ai.decisionCountPerIteration.value, 80);
  assert.equal(raid1.ai.totalDecisionsMeasured.value, 240);
  assert.ok(Object.keys(raid1.ai.proposalsByKind).length > 0);
  assert.equal(raid1.meshingPaths.every((p) => !p.sampled && p.metrics.status === 'unknown'), true);

  for (const s of [kernel1, mesher1, dioramaWarm, raid1]) {
    assert.equal(s.gpu.measured, false);
    assert.equal(s.gpu.hardwareEligible, false);
    assert.equal(s.gpu.timing.available, false);
    assert.equal(s.gpu.timing.status, 'unknown');
    assert.equal(s.gpu.timing.p50Ms.status, 'unknown');
    assert.equal(s.gpu.timing.p50Ms.value, null);
    assert.equal(s.gpu.vramBytes.status, 'unknown');
    assert.equal(s.gpu.vramBytes.value, null);
    assert.equal(s.gpu.drawCalls.value, null);
    assert.equal(s.gpu.submittedTriangles.value, null);
    assert.equal(s.gpu.overdrawRatio.value, null);
    assert.equal(s.budgetScopes.accounting.systemCount, 4);
    assert.equal(s.budgetScopes.accounting.additiveAcrossSystems, false);
    assert.equal(s.budgetScopes.accounting.combinedTotalBytes, null);
    assert.equal(s.budgetScopes.accounting.combinedTotalDrawCalls, null);
  }

  const noBudget = await runWorldSample({
    caseId: 'voxel_craft_kernel',
    iterations: 1,
    warmup: 0,
    dims: { x: 4, y: 4, z: 4 },
    includeBudgets: false,
  });
  assert.equal(noBudget.ok, true);
  assert.equal(noBudget.budgetScopes, null);

  assert.equal(JSON.stringify(BUDGET_PROFILES), budgetsBefore, 'default RenderBudget profiles must stay untouched');
});

test('Turn 23I.3: Integer vs string seeds stay distinct without implicit coercion', async () => {
  const sInt = await runWorldSample({
    caseId: 'voxel_craft_kernel',
    seed: 42,
    iterations: 1,
    warmup: 0,
    dims: { x: 6, y: 6, z: 6 },
    includeBudgets: false,
  });
  const sStr = await runWorldSample({
    caseId: 'voxel_craft_kernel',
    seed: '42',
    iterations: 1,
    warmup: 0,
    dims: { x: 6, y: 6, z: 6 },
    includeBudgets: false,
  });
  assert.equal(sInt.ok, true);
  assert.equal(sStr.ok, true);
  assert.notEqual(sInt.input.digest, sStr.input.digest);
  const cmp = compareWorldSamples(sInt, sStr);
  assert.equal(cmp.ok, false);
  assert.equal(cmp.comparable, false);
  assert.ok(cmp.incomparabilityReasons.includes('seed_mismatch'));
  assert.ok(cmp.incomparabilityReasons.includes('input_digest_mismatch'));
});

test('Turn 23I.4: Option validation rejects accessors, dangerous keys, coercions, and out-of-scope params', async () => {
  const badCases = [
    [null, 'invalid_options'],
    [[], 'invalid_options'],
    [new Date(), 'invalid_options'],
    [{}, 'missing_or_invalid_case_id'],
    [{ caseId: 'nope' }, 'unknown_case_id'],
    [{ caseId: ' voxel_craft_kernel ' }, 'missing_or_invalid_case_id'],
    [{ caseId: 'voxel_craft_kernel', extra: 1 }, 'unknown_option'],
    [{ caseId: 'raid_ai_24', dims: { x: 8, y: 8, z: 8 } }, 'unsupported_option_for_case'],
    [{ caseId: 'voxel_craft_kernel', cx: 1 }, 'unsupported_option_for_case'],
    [{ caseId: 'voxel_mesher_and_shaders', lodStep: 2 }, 'unsupported_option_for_case'],
    [{ caseId: 'micro_voxel_diorama', unitCount: 12 }, 'unsupported_option_for_case'],
    [{ caseId: 'voxel_craft_kernel', iterations: '5' }, 'invalid_option'],
    [{ caseId: 'voxel_craft_kernel', iterations: 0 }, 'invalid_option'],
    [{ caseId: 'voxel_craft_kernel', iterations: 1001 }, 'invalid_option'],
    [{ caseId: 'voxel_craft_kernel', warmup: -1 }, 'invalid_option'],
    [{ caseId: 'voxel_craft_kernel', cacheState: 'cold', warmup: 1 }, 'cold_mode_forbids_warmup'],
    [{ caseId: 'voxel_craft_kernel', cacheState: 'hot' }, 'invalid_cache_state'],
    [{ caseId: 'voxel_craft_kernel', seed: '' }, 'invalid_seed'],
    [{ caseId: 'voxel_craft_kernel', seed: ' padded ' }, 'invalid_seed'],
    [{ caseId: 'voxel_craft_kernel', seed: true }, 'invalid_seed'],
    [{ caseId: 'voxel_craft_kernel', seed: 1.5 }, 'invalid_seed'],
    [{ caseId: 'voxel_craft_kernel', dims: { x: 3, y: 8, z: 8 } }, 'invalid_option'],
    [{ caseId: 'voxel_craft_kernel', dims: { x: 65, y: 8, z: 8 } }, 'invalid_option'],
    [{ caseId: 'voxel_craft_kernel', dims: { x: '8', y: 8, z: 8 } }, 'invalid_option'],
    [{ caseId: 'voxel_craft_kernel', dims: { x: 8, y: 8, z: 8, w: 1 } }, 'invalid_option'],
    [{ caseId: 'voxel_craft_kernel', qualityTier: 'ultra' }, 'invalid_quality_tier'],
    [{ caseId: 'voxel_craft_kernel', includeBudgets: 'yes' }, 'invalid_option'],
    [{ caseId: 'raid_ai_24', unitCount: 25 }, 'invalid_option'],
    [{ caseId: 'raid_ai_24', unitCount: 4, humanCount: 5 }, 'invalid_option'],
    [{ caseId: 'micro_voxel_diorama', lod: 3 }, 'invalid_option'],
    [JSON.parse('{"caseId":"voxel_craft_kernel","__proto__":{"a":1}}'), 'dangerous_key'],
  ];
  for (const [opts, expectedReason] of badCases) {
    const res = await runWorldSample(opts);
    assert.equal(res.ok, false, `expected failure for ${JSON.stringify(opts)}`);
    assert.equal(res.reason, expectedReason, `opts=${JSON.stringify(opts)} got ${res.reason}`);
  }

  const withGetter = { caseId: 'voxel_craft_kernel' };
  Object.defineProperty(withGetter, 'iterations', { enumerable: true, get: () => 1 });
  assert.equal((await runWorldSample(withGetter)).reason, 'invalid_accessor');

  const withHidden = { caseId: 'voxel_craft_kernel' };
  Object.defineProperty(withHidden, 'hidden', { enumerable: false, value: 1 });
  assert.equal((await runWorldSample(withHidden)).reason, 'invalid_accessor');

  const withSym = { caseId: 'voxel_craft_kernel', [Symbol('s')]: 1 };
  assert.equal((await runWorldSample(withSym)).reason, 'invalid_symbol_key');
});

test('Turn 23I.5: validateWorldSample rejects fake GPU zeros, non-null unknowns, merged budgets, and malformed objects', async () => {
  const base = await runWorldSample({
    caseId: 'voxel_craft_kernel',
    iterations: 2,
    warmup: 0,
    dims: { x: 6, y: 6, z: 6 },
  });
  assert.equal(base.ok, true);
  assert.equal(validateWorldSample(base).ok, true);

  const mutations = [
    ['fake_gpu_obs_zero', (s) => { s.gpu.timing.p50Ms = { value: 0, unit: 'ms', status: 'observed', source: 'EXT_disjoint_timer_query_webgl2' }; }, 'fabricated_gpu_telemetry'],
    ['fake_gpu_bare_zero_timing', (s) => { s.gpu.timing.p50Ms = 0; }, 'fabricated_gpu_zero'],
    ['fake_gpu_bare_zero_vram', (s) => { s.gpu.vramBytes = 0; }, 'fabricated_gpu_zero'],
    ['unknown_zero_gpu', (s) => { s.gpu.drawCalls.value = 0; }, 'fabricated_zero_for_unknown'],
    ['unknown_nonzero_gpu', (s) => { s.gpu.drawCalls.value = 5; }, 'invalid_unknown_metric_value'],
    ['unknown_zero_nested_meshing', (s) => { s.meshingPaths[1].accounting.outputQuads.value = 0; }, 'fabricated_zero_for_unknown'],
    ['gpu_measured_headless', (s) => { s.gpu.measured = true; }, 'fabricated_gpu_telemetry'],
    ['gpu_hw_eligible_headless', (s) => { s.gpu.hardwareEligible = true; }, 'fabricated_gpu_telemetry'],
    ['gpu_runtime_mismatch', (s) => { s.gpu.runtimeEngine = 'chromium'; }, 'invalid_gpu_block'],
    ['software_renderer_hw_claim', (s) => {
      s.environment.runtimeEngine = 'chromium';
      s.environment.device.gpuRenderer = 'Google SwiftShader';
      s.environment.device.hardwareEligible = true;
      s.gpu.runtimeEngine = 'chromium';
      s.gpu.hardwareEligible = true;
    }, 'fabricated_gpu_telemetry'],
    ['gpu_source_cpu_on_hw', (s) => {
      s.environment.runtimeEngine = 'chromium';
      s.environment.device.gpuRenderer = 'Apple M3';
      s.environment.device.hardwareEligible = true;
      s.gpu.runtimeEngine = 'chromium';
      s.gpu.hardwareEligible = true;
      s.gpu.measured = true;
      s.gpu.timing.available = true;
      s.gpu.timing.status = 'observed';
      s.gpu.timing.p50Ms = { value: 1.2, unit: 'ms', status: 'observed', source: 'cpu' };
    }, 'fabricated_gpu_telemetry'],
    ['gpu_available_without_measured', (s) => {
      s.environment.runtimeEngine = 'chromium';
      s.environment.device.gpuRenderer = 'Apple M3';
      s.environment.device.hardwareEligible = true;
      s.gpu.runtimeEngine = 'chromium';
      s.gpu.hardwareEligible = true;
      s.gpu.measured = false;
      s.gpu.timing.available = true;
    }, 'fabricated_gpu_telemetry'],
    ['merged_budget_additive', (s) => { s.budgetScopes.accounting.additiveAcrossSystems = true; }, 'merged_budget_forbidden'],
    ['merged_budget_bytes', (s) => { s.budgetScopes.accounting.combinedTotalBytes = 1024; }, 'merged_budget_forbidden'],
    ['bad_schema', (s) => { s.schemaVersion = 99; }, 'incompatible_schema_version'],
    ['missing_field', (s) => { delete s.result; }, 'missing_sample_field'],
    ['extra_field', (s) => { s.unexpected = 1; }, 'unknown_sample_field'],
    ['bad_percentile_order', (s) => {
      s.measured.cpuMs.p50Ms.value = 10;
      s.measured.cpuMs.p95Ms.value = 5;
      s.measured.cpuMs.p99Ms.value = 5;
      s.measured.cpuMs.maxMs.value = 10;
    }, 'invalid_cpu_percentile_order'],
    ['cold_with_warmup', (s) => {
      s.sampling.cacheState = 'cold';
      s.sampling.warmupIterations = 1;
      s.warmup.iterations = 1;
      s.measured.phase = 'cold';
    }, 'cold_mode_forbids_warmup'],
    ['sparse_samples', (s) => {
      const arr = new Array(2);
      arr[0] = 1;
      s.measured.cpuMs.samplesMs = arr;
    }, 'sparse_array'],
    ['cycle', (s) => { s.result.summary.self = s; }, 'circular_reference'],
  ];

  for (const [label, mutate, expected] of mutations) {
    const copy = cloneMutable(base);
    mutate(copy);
    const res = validateWorldSample(copy);
    assert.equal(res.ok, false, `${label} should fail`);
    assert.equal(res.reason, expected, `${label} expected ${expected}, got ${res.reason}`);
  }
});

test('Turn 23I.6: compareWorldSamples enforces parity and reports explicit incomparability reasons', async () => {
  const k1 = await runWorldSample({
    caseId: 'voxel_craft_kernel',
    seed: 'CMP-1',
    iterations: 2,
    warmup: 1,
    dims: { x: 8, y: 8, z: 8 },
    voxelSizeMeters: 0.25,
    includeBudgets: false,
  });
  const k2 = await runWorldSample({
    caseId: 'voxel_craft_kernel',
    seed: 'CMP-1',
    iterations: 2,
    warmup: 1,
    dims: { x: 8, y: 8, z: 8 },
    voxelSizeMeters: 0.25,
    includeBudgets: false,
  });
  const same = compareWorldSamples(k1, k2);
  assert.equal(same.ok, true);
  assert.equal(same.comparable, true);
  assert.equal(same.outputEquivalent, true);
  assert.equal(same.deltas.cpuMs.p50Ms.status, 'observed');
  assert.equal(same.deltas.gpu.p50Ms.status, 'unknown');
  assert.equal(same.deltas.gpu.p50Ms.delta, null);
  assert.equal(same.evidenceSummary.canConcludeGpuSpeedup, false);
  assert.ok(same.evidenceSummary.blockingGaps.includes('gpu_timing_unknown'));

  // Even when dims, seed, and voxelSizeMeters (0.25m) match, kernel vs mesher stays incomparable.
  const m1 = await runWorldSample({
    caseId: 'voxel_mesher_and_shaders',
    seed: 'CMP-1',
    iterations: 2,
    warmup: 1,
    dims: { x: 8, y: 8, z: 8 },
    voxelSizeMeters: 0.25,
    includeBudgets: false,
  });
  const cross = compareWorldSamples(k1, m1);
  assert.equal(cross.ok, false);
  assert.equal(cross.comparable, false);
  for (const r of ['case_id_mismatch', 'entry_point_mismatch', 'topology_mismatch', 'lighting_mismatch', 'unit_mismatch', 'output_kind_mismatch']) {
    assert.ok(cross.incomparabilityReasons.includes(r), `missing ${r}`);
  }

  const singleMismatches = [
    ['device', (s) => { s.environment.device.machineModel = 'Other-Machine'; }, 'device_mismatch'],
    ['arch', (s) => { s.environment.device.arch = 'x64-other'; }, 'device_mismatch'],
    ['runtime', (s) => { s.environment.runtimeVersion = 'v99.0.0'; }, 'runtime_mismatch'],
    ['version', (s) => { s.environment.commit = 'deadbeef'; }, 'version_mismatch'],
    ['fingerprint', (s) => { s.environment.fingerprint = 'a'.repeat(64); }, 'environment_fingerprint_mismatch'],
    ['topology', (s) => { s.comparability.topology = 'other_topo'; }, 'topology_mismatch'],
    ['lighting', (s) => { s.comparability.lightingModel = 'other_lighting'; }, 'lighting_mismatch'],
    ['unit', (s) => { s.comparability.voxelSizeMeters = 0.125; }, 'unit_mismatch'],
    ['stage', (s) => { s.comparability.samplingStage = 'full_chunk'; }, 'sampling_stage_mismatch'],
    ['cache', (s) => { s.sampling.cacheState = 'cold'; s.sampling.warmupIterations = 0; s.warmup.iterations = 0; s.measured.phase = 'cold'; }, 'cache_state_mismatch'],
    ['seed', (s) => { s.input.seed = 'CMP-2'; }, 'seed_mismatch'],
    ['tier', (s) => { s.input.qualityTier = 'high'; }, 'quality_tier_mismatch'],
    ['inputDigest', (s) => { s.input.digest = 'b'.repeat(64); }, 'input_digest_mismatch'],
    ['resultDigest', (s) => { s.result.digest = 'c'.repeat(64); }, 'output_digest_mismatch'],
  ];
  for (const [label, mutate, expected] of singleMismatches) {
    const copy = cloneMutable(k1);
    mutate(copy);
    const res = compareWorldSamples(k1, copy);
    assert.equal(res.ok, false, `${label} must be incomparable`);
    assert.equal(res.comparable, false, `${label} must be incomparable`);
    assert.ok(res.incomparabilityReasons.includes(expected), `${label}: got ${res.incomparabilityReasons}`);
  }
});

test('Turn 23I.7: CLI modes, --self-check, --validate, --baseline/--candidate, and formatting work strictly', async () => {
  const selfReport = await runWorldSampleSelfCheck();
  assert.equal(selfReport.ok, true);
  assert.equal(selfReport.summary.casesPassed, 4);
  assert.equal(selfReport.summary.repeatsPassed, 4);
  assert.equal(selfReport.summary.rejectionsPassed, selfReport.summary.rejectionsTotal);
  assert.match(formatWorldSampleText(selfReport), /World Sample Self-Check: ok=true/);

  const listRes = runCli(['--list-cases', '--json']);
  assert.equal(listRes.status, 0, listRes.stderr);
  assert.equal(JSON.parse(listRes.stdout).caseList.length, 4);

  const repRes = runCli(['--case', 'voxel_craft_kernel', '--dims', '6,6,6', '--iterations', '2', '--warmup', '1', '--repeat', '--no-budgets', '--json']);
  assert.equal(repRes.status, 0, repRes.stderr);
  const repJson = JSON.parse(repRes.stdout);
  assert.equal(repJson.ok, true);
  assert.equal(repJson.comparison.comparable, true);
  assert.equal(repJson.comparison.outputEquivalent, true);

  const intSeedRes = runCli(['--case', 'raid_ai_24', '--seed-int', '77', '--iterations', '1', '--warmup', '0', '--steps', '2', '--no-budgets', '--json']);
  assert.equal(intSeedRes.status, 0, intSeedRes.stderr);
  const intSeedJson = JSON.parse(intSeedRes.stdout);
  assert.equal(intSeedJson.input.seed, 77);
  assert.equal(intSeedJson.ai.unitCount.value, 24);
  assert.equal(intSeedJson.budgetScopes, null);

  withTempDir('cinder-t23i-', (dir) => {
    const aPath = path.join(dir, 'a.json');
    const bPath = path.join(dir, 'b.json');
    const badPath = path.join(dir, 'bad.json');
    fs.writeFileSync(aPath, JSON.stringify(repJson.sample), 'utf8');
    const otherDev = cloneMutable(repJson.repeatSample);
    otherDev.environment.device.machineModel = 'Different-CLI-Box';
    fs.writeFileSync(bPath, JSON.stringify(otherDev), 'utf8');
    const fakeZero = cloneMutable(repJson.sample);
    fakeZero.gpu.vramBytes = 0;
    fs.writeFileSync(badPath, JSON.stringify(fakeZero), 'utf8');

    assert.equal(runCli(['--validate', aPath]).status, 0);
    const badVal = runCli(['--validate', badPath, '--json']);
    assert.equal(badVal.status, 1);
    assert.equal(JSON.parse(badVal.stdout).validation.reason, 'fabricated_gpu_zero');

    const cmpFail = runCli(['--baseline', aPath, '--candidate', bPath, '--json']);
    assert.equal(cmpFail.status, 1);
    const cmpJson = JSON.parse(cmpFail.stdout);
    assert.equal(cmpJson.reason, 'incomparable_samples');
    assert.ok(cmpJson.comparison.incomparabilityReasons.includes('device_mismatch'));
  });

  assert.equal(runCli([]).status, 1);
  assert.equal(runCli(['--self-check', '--list-cases']).status, 1);
  assert.equal(runCli(['--baseline', 'only.json']).status, 1);
  assert.equal(runCli(['--case', 'voxel_craft_kernel', '--iterations', '5abc']).status, 1);
  assert.equal(runCli(['--case', 'voxel_craft_kernel', '--seed', 'a', '--seed-int', '1']).status, 1);
  assert.equal(runCli(['--help']).status, 0);
});

test('Turn 23I.8: Every named export of world-sample-cost.mjs is consumed by CLI and CLI exports nothing', () => {
  const cliSource = fs.readFileSync(CLI_PATH, 'utf8');
  const libSource = fs.readFileSync(LIB_PATH, 'utf8');
  const exportNames = Object.keys(sampleLib).sort();
  assert.ok(exportNames.length > 0);
  for (const name of exportNames) {
    const importMatch = new RegExp(`\\b${name}\\b`).test(cliSource);
    assert.equal(importMatch, true, `export ${name} must be referenced by sample-world-cost.mjs`);
  }
  assert.equal(/^\s*export\s/m.test(cliSource), false, 'CLI must not add stray module exports');
  assert.equal(/sample-world-cost\.mjs/.test(libSource), false, 'lib must not import CLI');
  assert.equal(/\.\/world-cost\.mjs/.test(libSource), false, 'lib must stay acyclic with world-cost.mjs');
});
