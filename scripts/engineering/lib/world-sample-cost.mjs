/**
 * @file scripts/engineering/lib/world-sample-cost.mjs
 * Turn 23 (WP-23I / A15) reproducible CPU-only world cost sampling, validation,
 * comparability enforcement, and self-check helper across four real entry points:
 *   1. `voxel_craft_kernel`       -> `src/core/VoxelCraftKernel.js` (`VoxelCraftGrid.prototype.meshWithBakedAO`)
 *   2. `voxel_mesher_and_shaders` -> `src/engine/VoxelMesherAndShaders.js` (`buildGreedyVoxelGeometry`)
 *   3. `micro_voxel_diorama`      -> `src/world/MicroVoxelDioramaBuilder.js` (`buildPureChunkPayload`,
 *                                    delegating to module-private `fastBuildGreedyGeometry` via
 *                                    `ChunkStreamer3D.prototype.buildChunkDataPure`)
 *   4. `raid_ai_24`               -> `src/party/raid/RaidRuntime.js` (`RaidRuntime.prototype.step`)
 *
 * Design invariants:
 * - Never modifies production runtime modules, default budgets, or global state.
 * - Strictly separates `observed`, `estimated`, and `unknown` using helpers from
 *   `./world-cost-meshing.mjs`. Missing GPU telemetry in `node_headless` stays
 *   `status: 'unknown', value: null` (never fabricated as `0`).
 * - Separates `coldStart`, `warmup`, and `measured` (`warm` or `cold`) phases.
 * - Rejects accessors, symbol keys, dangerous keys, sparse arrays, cycles,
 *   implicit numeric coercions, unknown versions, and unsupported per-case options.
 * - Only compares two valid samples when device, runtime, version, case, entry
 *   point, topology, lighting model, units, output kind, sampling stage, cache
 *   state, seed, quality tier, and input digest all match; otherwise reports
 *   `comparable: false` with explicit `incomparabilityReasons`.
 */

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';

import { computePercentileSorted } from '../../../src/diagnostics/FrameProbe.js';
import { normalizeRenderQualityTier } from '../../../src/engine/RenderBudget.js';
import {
  DEFAULT_CHUNK_GENERATOR_VERSION,
  VALID_CHUNK_LODS,
  createChunkRequest,
  validateChunkRequest,
} from '../../../src/workers/ChunkBuildProtocol.js';
import { estimateChunkGeometryBytes } from '../../../src/workers/StreamingPolicy.js';

import {
  collectGpuBudgetSnapshot,
  describeMeshingPaths,
  observed,
  unknown,
} from './world-cost-meshing.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACKAGE_JSON_PATH = path.join(REPO_ROOT, 'package.json');

export const WORLD_SAMPLE_SCHEMA_VERSION = 1;

export const WORLD_SAMPLE_CASE_IDS = Object.freeze([
  'voxel_craft_kernel',
  'voxel_mesher_and_shaders',
  'micro_voxel_diorama',
  'raid_ai_24',
]);

const CASE_ID_SET = new Set(WORLD_SAMPLE_CASE_IDS);
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_METRIC_STATUSES = new Set(['observed', 'estimated', 'unknown']);
const VALID_CACHE_STATES = new Set(['warm', 'cold']);
const VALID_TIERS = new Set(['low', 'standard', 'balanced', 'medium', 'high']);
const FORBIDDEN_GPU_SOURCES = new Set([
  'cpu',
  'cpu_render_submit',
  'triangles',
  'estimated',
  'simulated',
  'software',
  'source_bytes',
]);
const SOFTWARE_RENDERER_RE = /\b(?:swiftshader|llvmpipe|softpipe|lavapipe|software|microsoft basic render|warp|subzero)\b/i;
const HEX_SHA256_RE = /^[0-9a-f]{64}$/;

const MAX_JSON_DEPTH = 32;
const MAX_SEED_LENGTH = 128;
const MAX_ITERATIONS = 1000;
const MAX_WARMUP = 200;
const MIN_GRID_DIM = 4;
const MAX_GRID_DIM = 64;
const MAX_CHUNK_COORD = 10000;
const MAX_RAID_UNITS = 24;
const MAX_RAID_STEPS = 100;

const DEFAULT_SEED = 'CINDER-7042-GORGE';
const DEFAULT_ITERATIONS = 5;
const DEFAULT_WARMUP_FOR_WARM = 2;
const DEFAULT_QUALITY_TIER = 'standard';

const ALLOWED_OPTION_KEYS = new Set([
  'caseId',
  'seed',
  'iterations',
  'warmup',
  'cacheState',
  'qualityTier',
  'includeBudgets',
  'dims',
  'voxelSizeMeters',
  'lodStep',
  'aoStrength',
  'heightGroundShade',
  'cx',
  'cz',
  'lod',
  'epoch',
  'generatorVersion',
  'unitCount',
  'humanCount',
  'stepsPerIteration',
]);

const CASE_SPECIFIC_OPTION_KEYS = Object.freeze({
  voxel_craft_kernel: new Set(['dims', 'voxelSizeMeters', 'lodStep', 'aoStrength', 'heightGroundShade']),
  voxel_mesher_and_shaders: new Set(['dims', 'voxelSizeMeters']),
  micro_voxel_diorama: new Set(['cx', 'cz', 'lod', 'epoch', 'generatorVersion']),
  raid_ai_24: new Set(['unitCount', 'humanCount', 'stepsPerIteration']),
});

const ALL_CASE_SPECIFIC_KEYS = new Set(
  Object.values(CASE_SPECIFIC_OPTION_KEYS).flatMap((set) => Array.from(set))
);

const DIMS_KEYS = new Set(['x', 'y', 'z']);

const GPU_TIMING_FIELDS = Object.freeze(['p50Ms', 'p95Ms', 'p99Ms', 'maxMs', 'meanMs']);
const GPU_SCALAR_FIELDS = Object.freeze(['vramBytes', 'drawCalls', 'submittedTriangles', 'overdrawRatio']);
const CPU_STAT_FIELDS = Object.freeze(['minMs', 'p50Ms', 'p95Ms', 'p99Ms', 'maxMs', 'meanMs']);
const GEOMETRY_METRIC_FIELDS = Object.freeze([
  'quadCount',
  'triangleCount',
  'vertexCount',
  'rawExposedFaceCount',
  'cpuBufferBytes',
  'voxelSizeMeters',
]);
const AI_METRIC_FIELDS = Object.freeze([
  'unitCount',
  'aiControlledCount',
  'humanControlledCount',
  'enemyCount',
  'stepsPerIteration',
  'evaluatedAiSeatsPerIteration',
  'decisionCountPerIteration',
  'totalDecisionsMeasured',
  'humanProposalCount',
]);

const SAMPLE_REQUIRED_KEYS = new Set([
  'ok',
  'schemaVersion',
  'caseId',
  'category',
  'entryPoint',
  'comparability',
  'environment',
  'input',
  'sampling',
  'coldStart',
  'warmup',
  'measured',
  'gpu',
  'memory',
  'geometry',
  'ai',
  'result',
  'meshingPaths',
  'budgetScopes',
  'capturedAtUtc',
]);

const CASE_REGISTRY = Object.freeze({
  voxel_craft_kernel: Object.freeze({
    id: 'voxel_craft_kernel',
    category: 'meshing',
    title: 'VoxelCraftKernel baked-AO greedy mesher',
    module: 'src/core/VoxelCraftKernel.js',
    symbol: 'VoxelCraftGrid.prototype.meshWithBakedAO',
    meshingPathId: 'meshWithBakedAO',
    requiresThree: false,
    samplingStage: 'mesher_only',
    topology: 'voxel_craft_grid_packed_u32_multi_material_quads',
    lightingModel: 'baked_26_neighbor_vertex_ao_and_directional_height_shade',
    units: 'meters_and_plain_typed_array_buffers',
    outputKind: 'plain_buffers_and_stats',
    defaults: Object.freeze({
      seed: DEFAULT_SEED,
      iterations: DEFAULT_ITERATIONS,
      warmup: DEFAULT_WARMUP_FOR_WARM,
      cacheState: 'warm',
      qualityTier: DEFAULT_QUALITY_TIER,
      dims: Object.freeze({ x: 16, y: 16, z: 16 }),
      voxelSizeMeters: 0.0625,
      lodStep: 1,
      aoStrength: 1.0,
      heightGroundShade: 0.1,
    }),
    notDirectlyComparableWith: Object.freeze({
      voxel_mesher_and_shaders: [
        'different_entry_point',
        'different_topology',
        'different_lighting_model',
        'different_output_kind_plain_buffers_vs_three_buffer_geometry',
      ],
      micro_voxel_diorama: [
        'different_entry_point',
        'different_topology',
        'different_lighting_model',
        'different_sampling_stage_mesher_only_vs_full_chunk_generation',
      ],
      raid_ai_24: ['different_category_meshing_vs_ai'],
    }),
  }),
  voxel_mesher_and_shaders: Object.freeze({
    id: 'voxel_mesher_and_shaders',
    category: 'meshing',
    title: 'VoxelMesherAndShaders greedy volume mesher',
    module: 'src/engine/VoxelMesherAndShaders.js',
    symbol: 'buildGreedyVoxelGeometry',
    meshingPathId: 'buildGreedyVoxelGeometry',
    requiresThree: true,
    samplingStage: 'mesher_only',
    topology: 'micro_voxel_volume_u32_solid_and_emissive_quads',
    lightingModel: 'per_vertex_ao_and_face_bounce_linear_rgb',
    units: 'meters_and_three_buffer_geometry',
    outputKind: 'three_buffer_geometry_and_stats',
    defaults: Object.freeze({
      seed: DEFAULT_SEED,
      iterations: DEFAULT_ITERATIONS,
      warmup: DEFAULT_WARMUP_FOR_WARM,
      cacheState: 'warm',
      qualityTier: DEFAULT_QUALITY_TIER,
      dims: Object.freeze({ x: 16, y: 16, z: 16 }),
      voxelSizeMeters: 0.25,
    }),
    notDirectlyComparableWith: Object.freeze({
      voxel_craft_kernel: [
        'different_entry_point',
        'different_topology',
        'different_lighting_model',
        'different_output_kind_three_buffer_geometry_vs_plain_buffers',
      ],
      micro_voxel_diorama: [
        'different_entry_point',
        'different_topology',
        'different_lighting_model',
        'different_sampling_stage_mesher_only_vs_full_chunk_generation',
      ],
      raid_ai_24: ['different_category_meshing_vs_ai'],
    }),
  }),
  micro_voxel_diorama: Object.freeze({
    id: 'micro_voxel_diorama',
    category: 'meshing',
    title: 'MicroVoxelDioramaBuilder pure chunk pipeline (fastBuildGreedyGeometry)',
    module: 'src/world/MicroVoxelDioramaBuilder.js',
    symbol: 'buildPureChunkPayload -> ChunkStreamer3D.prototype.buildChunkDataPure -> fastBuildGreedyGeometry',
    meshingPathId: 'fastBuildGreedyGeometry',
    requiresThree: true,
    samplingStage: 'full_chunk_generation_and_meshing_pure_data',
    topology: 'terrain_chunk_64x64_macro_painted_solid_emissive_subsea_water',
    lightingModel: 'face_bounce_no_baked_26_neighbor_ao',
    units: 'meters_and_chunk_result_typed_arrays',
    outputKind: 'pure_chunk_payload_typed_arrays',
    privateEntryNote:
      'fastBuildGreedyGeometry is module-private (unexported) in src/world/MicroVoxelDioramaBuilder.js; sampled via exported buildPureChunkPayload, which includes macro sampling, terrain/flora/structure painting, support grids, surface spans, greedy meshing, and checksum.',
    defaults: Object.freeze({
      seed: DEFAULT_SEED,
      iterations: DEFAULT_ITERATIONS,
      warmup: DEFAULT_WARMUP_FOR_WARM,
      cacheState: 'warm',
      qualityTier: DEFAULT_QUALITY_TIER,
      cx: 0,
      cz: 0,
      lod: 0,
      epoch: 1,
      generatorVersion: DEFAULT_CHUNK_GENERATOR_VERSION,
    }),
    notDirectlyComparableWith: Object.freeze({
      voxel_craft_kernel: [
        'different_entry_point',
        'different_topology',
        'different_lighting_model',
        'different_sampling_stage_full_chunk_generation_vs_mesher_only',
      ],
      voxel_mesher_and_shaders: [
        'different_entry_point',
        'different_topology',
        'different_lighting_model',
        'different_sampling_stage_full_chunk_generation_vs_mesher_only',
      ],
      raid_ai_24: ['different_category_meshing_vs_ai'],
    }),
  }),
  raid_ai_24: Object.freeze({
    id: 'raid_ai_24',
    category: 'ai',
    title: 'RaidRuntime 24-unit mixed raid AI coordination',
    module: 'src/party/raid/RaidRuntime.js',
    symbol: 'RaidRuntime.prototype.step',
    meshingPathId: null,
    requiresThree: false,
    samplingStage: 'ai_coordination_step_only',
    topology: 'raid_roster_4_squads_mixed_human_and_npc_ai',
    lightingModel: 'not_applicable_ai_logic',
    units: 'decisions_and_proposals_per_iteration',
    outputKind: 'raid_ai_proposals',
    defaults: Object.freeze({
      seed: DEFAULT_SEED,
      iterations: DEFAULT_ITERATIONS,
      warmup: DEFAULT_WARMUP_FOR_WARM,
      cacheState: 'warm',
      qualityTier: DEFAULT_QUALITY_TIER,
      unitCount: 24,
      humanCount: 4,
      stepsPerIteration: 4,
    }),
    notDirectlyComparableWith: Object.freeze({
      voxel_craft_kernel: ['different_category_ai_vs_meshing'],
      voxel_mesher_and_shaders: ['different_category_ai_vs_meshing'],
      micro_voxel_diorama: ['different_category_ai_vs_meshing'],
    }),
  }),
});

const _loadedModules = new Set();
let _cachedStaticRepoMeta = null;

function compareStrings(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function hasOwn(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function cleanZero(v) {
  return v === 0 ? 0 : v;
}

function round3(v) {
  return cleanZero(Number(v.toFixed(3)));
}

function round4(v) {
  return cleanZero(Number(v.toFixed(4)));
}

function round6(v) {
  return cleanZero(Number(v.toFixed(6)));
}

function fail(reason, extra) {
  return Object.assign({ ok: false, reason }, extra || {});
}

function isPlainObject(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isTrimmedNonEmpty(value, maxLen = 4096) {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= maxLen &&
    value === value.trim() &&
    !value.includes('\0')
  );
}

function isNonNegFinite(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function isNonNegSafeInt(value) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function isSha256Hex(value) {
  return typeof value === 'string' && HEX_SHA256_RE.test(value);
}

function deepFreeze(value, seen = new Set()) {
  if (!value || typeof value !== 'object' || seen.has(value)) return value;
  seen.add(value);
  Object.freeze(value);
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) deepFreeze(value[i], seen);
  } else {
    const keys = Object.keys(value);
    for (let i = 0; i < keys.length; i += 1) deepFreeze(value[keys[i]], seen);
  }
  return value;
}

function inspectPureData(value, depth = 0, stack = new Set(), verified = new Set(), allowUndefinedProp = false) {
  if (depth > MAX_JSON_DEPTH) return fail('max_depth_exceeded');
  if (value === null || typeof value === 'boolean' || typeof value === 'string') return { ok: true };
  if (typeof value === 'number') {
    return Number.isFinite(value) ? { ok: true } : fail('non_finite_number');
  }
  if (typeof value === 'undefined') {
    return allowUndefinedProp ? { ok: true } : fail('non_pure_value');
  }
  if (typeof value === 'function' || typeof value === 'symbol' || typeof value === 'bigint') {
    return fail('non_pure_value');
  }
  if (stack.has(value)) return fail('circular_reference');
  if (verified.has(value)) return { ok: true };
  if (Array.isArray(value)) {
    stack.add(value);
    for (let i = 0; i < value.length; i += 1) {
      if (!(i in value)) {
        stack.delete(value);
        return fail('sparse_array');
      }
      if (value[i] === undefined) {
        stack.delete(value);
        return fail('non_pure_value');
      }
      const r = inspectPureData(value[i], depth + 1, stack, verified, allowUndefinedProp);
      if (!r.ok) {
        stack.delete(value);
        return r;
      }
    }
    stack.delete(value);
    verified.add(value);
    return { ok: true };
  }
  if (!isPlainObject(value)) return fail('non_plain_object');
  stack.add(value);
  const keys = Reflect.ownKeys(value);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string') {
      stack.delete(value);
      return fail('invalid_symbol_key');
    }
    if (DANGEROUS_KEYS.has(key)) {
      stack.delete(value);
      return fail('dangerous_key', { key });
    }
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) {
      stack.delete(value);
      return fail('invalid_accessor', { key });
    }
    const r = inspectPureData(desc.value, depth + 1, stack, verified, allowUndefinedProp);
    if (!r.ok) {
      stack.delete(value);
      return r;
    }
  }
  stack.delete(value);
  verified.add(value);
  return { ok: true };
}

function canonicalJson(value) {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(typeof value === 'number' ? cleanZero(value) : value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalJson(item)).join(',')}]`;
  }
  const keys = Object.keys(value).sort(compareStrings);
  const parts = [];
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (value[k] === undefined) continue;
    parts.push(`${JSON.stringify(k)}:${canonicalJson(value[k])}`);
  }
  return `{${parts.join(',')}}`;
}

function sha256Text(text) {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

function sha256Canonical(value) {
  return sha256Text(canonicalJson(value));
}

function createSeededRng(seedValue, salt = '') {
  const hash = createHash('sha256')
    .update(`${typeof seedValue}:${String(seedValue)}:${salt}`, 'utf8')
    .digest();
  let state = hash.readUInt32LE(0) >>> 0;
  if (state === 0) state = 0x9e3779b9;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashTypedArray(hasher, view) {
  if (!view || !ArrayBuffer.isView(view)) {
    hasher.update('null;');
    return;
  }
  hasher.update(`${view.constructor.name}:${view.byteLength}:`);
  hasher.update(Buffer.from(view.buffer, view.byteOffset, view.byteLength));
  hasher.update(';');
}

function sumBufferBytes(views) {
  const seen = new Set();
  let total = 0;
  for (let i = 0; i < views.length; i += 1) {
    const view = views[i];
    if (!view || !ArrayBuffer.isView(view)) continue;
    const key = view.buffer;
    if (!key || seen.has(key)) continue;
    seen.add(key);
    total += view.byteLength;
  }
  return total;
}

function readStaticRepoMeta() {
  if (_cachedStaticRepoMeta) return _cachedStaticRepoMeta;
  let appVersion = 'unknown';
  try {
    const pkg = JSON.parse(fs.readFileSync(PACKAGE_JSON_PATH, 'utf8'));
    if (isTrimmedNonEmpty(pkg?.version, 64)) appVersion = pkg.version;
  } catch {
    appVersion = 'unknown';
  }
  let commit = null;
  try {
    const out = execFileSync('git', ['rev-parse', '--short=8', 'HEAD'], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 3000,
    }).trim();
    if (/^[0-9a-f]{7,40}$/i.test(out)) commit = out.toLowerCase();
  } catch {
    commit = null;
  }
  _cachedStaticRepoMeta = Object.freeze({ appVersion, commit });
  return _cachedStaticRepoMeta;
}

function computeEnvironmentFingerprint(env) {
  return sha256Canonical({
    runtimeEngine: env.runtimeEngine,
    runtimeVersion: env.runtimeVersion,
    v8Version: env.v8Version,
    appVersion: env.appVersion,
    commit: env.commit,
    generatorVersion: env.generatorVersion,
    samplerVersion: env.samplerVersion,
    device: {
      machineModel: env.device.machineModel,
      cpuCount: env.device.cpuCount,
      osType: env.device.osType,
      osRelease: env.device.osRelease,
      osPlatform: env.device.osPlatform,
      arch: env.device.arch,
      totalMemoryBytes: env.device.totalMemoryBytes,
      gpuRenderer: env.device.gpuRenderer,
      isSoftwareRenderer: env.device.isSoftwareRenderer,
    },
  });
}

function captureEnvironment(generatorVersion) {
  const repo = readStaticRepoMeta();
  const cpus = os.cpus();
  const firstModel = cpus && cpus[0] && typeof cpus[0].model === 'string' ? cpus[0].model.trim() : '';
  const device = {
    machineModel: firstModel || 'unknown',
    cpuCount: Array.isArray(cpus) ? cpus.length : 0,
    osType: os.type(),
    osRelease: os.release(),
    osPlatform: process.platform,
    arch: process.arch,
    totalMemoryBytes: os.totalmem(),
    gpuRenderer: null,
    isSoftwareRenderer: false,
    hardwareEligible: false,
  };
  const env = {
    runtimeEngine: 'node_headless',
    runtimeVersion: process.version,
    v8Version: typeof process.versions?.v8 === 'string' ? process.versions.v8 : 'unknown',
    appVersion: repo.appVersion,
    commit: repo.commit,
    generatorVersion,
    samplerVersion: WORLD_SAMPLE_SCHEMA_VERSION,
    device,
    fingerprint: '',
  };
  env.fingerprint = computeEnvironmentFingerprint(env);
  return env;
}

function buildUnknownGpuBlock() {
  const reason = 'node_headless_no_webgl2_context';
  return {
    measured: false,
    hardwareEligible: false,
    runtimeEngine: 'node_headless',
    timing: {
      available: false,
      status: 'unknown',
      p50Ms: unknown('ms', 'EXT_disjoint_timer_query_webgl2', reason),
      p95Ms: unknown('ms', 'EXT_disjoint_timer_query_webgl2', reason),
      p99Ms: unknown('ms', 'EXT_disjoint_timer_query_webgl2', reason),
      maxMs: unknown('ms', 'EXT_disjoint_timer_query_webgl2', reason),
      meanMs: unknown('ms', 'EXT_disjoint_timer_query_webgl2', reason),
    },
    vramBytes: unknown('bytes', 'WebGLRenderer', reason),
    drawCalls: unknown('calls', 'WebGLRenderer.info.render.calls', reason),
    submittedTriangles: unknown('triangles', 'WebGLRenderer.info.render.triangles', reason),
    overdrawRatio: unknown('ratio', 'gpu_overdraw_probe', reason),
    note: 'Node headless CPU-only sample. Missing GPU telemetry is strictly unknown (null), never 0.',
  };
}

function summarizeCpuDurations(samplesMs, source) {
  const sorted = Float64Array.from(samplesMs).sort();
  let sum = 0;
  for (let i = 0; i < samplesMs.length; i += 1) sum += samplesMs[i];
  const mean = samplesMs.length > 0 ? sum / samplesMs.length : 0;
  return {
    count: samplesMs.length,
    minMs: observed(round4(sorted[0]), 'ms', source),
    p50Ms: observed(round4(computePercentileSorted(sorted, 0.5)), 'ms', source),
    p95Ms: observed(round4(computePercentileSorted(sorted, 0.95)), 'ms', source),
    p99Ms: observed(round4(computePercentileSorted(sorted, 0.99)), 'ms', source),
    maxMs: observed(round4(sorted[sorted.length - 1]), 'ms', source),
    meanMs: observed(round4(mean), 'ms', source),
    totalMs: observed(round4(sum), 'ms', source),
    samplesMs: samplesMs.map((v) => round4(v)),
  };
}

function isMissingThreeError(err) {
  const code = err && typeof err === 'object' ? err.code : '';
  const msg = err instanceof Error ? err.message : String(err);
  return code === 'ERR_MODULE_NOT_FOUND' && /['"]three['"]/.test(msg);
}

async function importTrackedModule(specifier) {
  const wasLoaded = _loadedModules.has(specifier);
  const t0 = performance.now();
  const mod = await import(specifier);
  const importMs = performance.now() - t0;
  _loadedModules.add(specifier);
  return { mod, importMs, moduleCacheState: wasLoaded ? 'warm' : 'cold' };
}

function populateDeterministicPattern(dimX, dimY, dimZ, seed, onVoxel) {
  const rng = createSeededRng(seed, `voxel:${dimX}x${dimY}x${dimZ}`);
  const palette = [0x6f7378, 0x8a7967, 0x5c6b52, 0x4b5563, 0xa08c73, 0x627358];
  const metalPalette = [0x9ca3af, 0x7a828e];
  const emissiveColor = 0xffb347;
  const baseH = Math.max(2, Math.floor(dimY * 0.25));
  const midH = Math.max(baseH + 1, Math.floor(dimY * 0.6));
  const topH = Math.max(midH + 1, dimY - 1);

  for (let y = 0; y < baseH; y += 1) {
    for (let z = 0; z < dimZ; z += 1) {
      for (let x = 0; x < dimX; x += 1) {
        const idx = ((x >> 1) + (z >> 1) + y + Math.floor(rng() * 2)) % palette.length;
        onVoxel(x, y, z, palette[idx], 'matte');
      }
    }
  }

  for (let y = baseH; y < midH; y += 1) {
    for (let z = 1; z < dimZ - 1; z += 1) {
      for (let x = 1; x < dimX - 1; x += 1) {
        const isWall = x === 1 || x === dimX - 2 || z === 1 || z === dimZ - 2;
        const isWindow = ((x + y) & 3) === 0 && (z === 1 || z === dimZ - 2);
        if (isWall && !isWindow) {
          const r = rng();
          const isMetal = r > 0.88;
          const color = isMetal ? metalPalette[(x + z) & 1] : palette[(x + y + z) % palette.length];
          onVoxel(x, y, z, color, isMetal ? 'metal' : 'matte');
        } else if (!isWall && rng() > 0.92 && y < midH - 1) {
          onVoxel(x, y, z, palette[Math.floor(rng() * palette.length)], 'matte');
        }
      }
    }
  }

  const corners = [
    [1, 1],
    [dimX - 2, 1],
    [1, dimZ - 2],
    [dimX - 2, dimZ - 2],
  ];
  for (let i = 0; i < corners.length; i += 1) {
    const [cx, cz] = corners[i];
    for (let y = midH; y < topH; y += 1) {
      const isLamp = y === topH - 1 && (i & 1) === 0;
      onVoxel(cx, y, cz, isLamp ? emissiveColor : metalPalette[0], isLamp ? 'emissive' : 'metal');
    }
  }
}

function readIntRange(obj, key, min, max, defaultValue) {
  if (!hasOwn(obj, key) || obj[key] === undefined) {
    return { ok: true, value: defaultValue };
  }
  const raw = obj[key];
  if (typeof raw !== 'number' || !Number.isSafeInteger(raw) || raw < min || raw > max) {
    return fail('invalid_option', { field: key, expected: `integer_${min}_to_${max}` });
  }
  return { ok: true, value: cleanZero(raw) };
}

function readFiniteRange(obj, key, min, max, defaultValue) {
  if (!hasOwn(obj, key) || obj[key] === undefined) {
    return { ok: true, value: defaultValue };
  }
  const raw = obj[key];
  if (typeof raw !== 'number' || !Number.isFinite(raw) || raw < min || raw > max) {
    return fail('invalid_option', { field: key, expected: `finite_${min}_to_${max}` });
  }
  return { ok: true, value: cleanZero(raw) };
}

function readDims(raw, fallback) {
  if (raw === undefined) return { ok: true, value: { ...fallback } };
  if (!isPlainObject(raw)) return fail('invalid_option', { field: 'dims' });
  const keys = Object.keys(raw);
  for (let i = 0; i < keys.length; i += 1) {
    if (!DIMS_KEYS.has(keys[i])) return fail('invalid_option', { field: `dims.${keys[i]}` });
  }
  const x = readIntRange(raw, 'x', MIN_GRID_DIM, MAX_GRID_DIM, null);
  const y = readIntRange(raw, 'y', MIN_GRID_DIM, MAX_GRID_DIM, null);
  const z = readIntRange(raw, 'z', MIN_GRID_DIM, MAX_GRID_DIM, null);
  if (!x.ok || x.value === null) return fail('invalid_option', { field: 'dims.x' });
  if (!y.ok || y.value === null) return fail('invalid_option', { field: 'dims.y' });
  if (!z.ok || z.value === null) return fail('invalid_option', { field: 'dims.z' });
  return { ok: true, value: { x: x.value, y: y.value, z: z.value } };
}

function normalizeRunOptions(options) {
  if (!isPlainObject(options)) return fail('invalid_options');
  const pure = inspectPureData(options, 0, new Set(), new Set(), true);
  if (!pure.ok) return pure;

  const keys = Object.keys(options);
  for (let i = 0; i < keys.length; i += 1) {
    if (!ALLOWED_OPTION_KEYS.has(keys[i])) {
      return fail('unknown_option', { field: keys[i] });
    }
  }

  if (!isTrimmedNonEmpty(options.caseId, 64)) return fail('missing_or_invalid_case_id');
  if (!CASE_ID_SET.has(options.caseId)) {
    return fail('unknown_case_id', { caseId: options.caseId, supportedCases: WORLD_SAMPLE_CASE_IDS });
  }
  const caseDef = CASE_REGISTRY[options.caseId];
  const allowedSpecific = CASE_SPECIFIC_OPTION_KEYS[options.caseId];
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (options[k] !== undefined && ALL_CASE_SPECIFIC_KEYS.has(k) && !allowedSpecific.has(k)) {
      return fail('unsupported_option_for_case', { caseId: options.caseId, field: k });
    }
  }

  let seed = DEFAULT_SEED;
  if (options.seed !== undefined) {
    if (isTrimmedNonEmpty(options.seed, MAX_SEED_LENGTH)) {
      seed = options.seed;
    } else if (typeof options.seed === 'number' && Number.isSafeInteger(options.seed)) {
      seed = cleanZero(options.seed);
    } else {
      return fail('invalid_seed');
    }
  }

  const cacheState = options.cacheState === undefined ? 'warm' : options.cacheState;
  if (typeof cacheState !== 'string' || !VALID_CACHE_STATES.has(cacheState)) {
    return fail('invalid_cache_state', { cacheState });
  }

  const iterations = readIntRange(options, 'iterations', 1, MAX_ITERATIONS, DEFAULT_ITERATIONS);
  if (!iterations.ok) return iterations;

  const defaultWarmup = cacheState === 'cold' ? 0 : DEFAULT_WARMUP_FOR_WARM;
  const warmup = readIntRange(options, 'warmup', 0, MAX_WARMUP, defaultWarmup);
  if (!warmup.ok) return warmup;
  if (cacheState === 'cold' && warmup.value > 0) {
    return fail('cold_mode_forbids_warmup', { warmup: warmup.value });
  }

  let qualityTier = DEFAULT_QUALITY_TIER;
  if (options.qualityTier !== undefined) {
    if (typeof options.qualityTier !== 'string' || !VALID_TIERS.has(options.qualityTier.trim().toLowerCase())) {
      return fail('invalid_quality_tier', { qualityTier: options.qualityTier });
    }
    qualityTier = normalizeRenderQualityTier(options.qualityTier.trim().toLowerCase());
  }

  const includeBudgets = options.includeBudgets === undefined ? true : options.includeBudgets;
  if (typeof includeBudgets !== 'boolean') {
    return fail('invalid_option', { field: 'includeBudgets' });
  }

  const base = {
    caseId: options.caseId,
    seed,
    iterations: iterations.value,
    warmup: warmup.value,
    cacheState,
    qualityTier,
    includeBudgets,
    params: {},
  };

  if (options.caseId === 'voxel_craft_kernel') {
    const dims = readDims(options.dims, caseDef.defaults.dims);
    if (!dims.ok) return dims;
    const voxelSizeMeters = readFiniteRange(options, 'voxelSizeMeters', 0.005, 0.25, caseDef.defaults.voxelSizeMeters);
    if (!voxelSizeMeters.ok) return voxelSizeMeters;
    const lodStep = readIntRange(options, 'lodStep', 1, 8, caseDef.defaults.lodStep);
    if (!lodStep.ok) return lodStep;
    const aoStrength = readFiniteRange(options, 'aoStrength', 0, 1, caseDef.defaults.aoStrength);
    if (!aoStrength.ok) return aoStrength;
    const heightGroundShade = readFiniteRange(options, 'heightGroundShade', 0, 1, caseDef.defaults.heightGroundShade);
    if (!heightGroundShade.ok) return heightGroundShade;
    base.params = {
      dims: dims.value,
      voxelSizeMeters: voxelSizeMeters.value,
      lodStep: lodStep.value,
      aoStrength: aoStrength.value,
      heightGroundShade: heightGroundShade.value,
    };
  } else if (options.caseId === 'voxel_mesher_and_shaders') {
    const dims = readDims(options.dims, caseDef.defaults.dims);
    if (!dims.ok) return dims;
    const voxelSizeMeters = readFiniteRange(options, 'voxelSizeMeters', 0.01, 1.0, caseDef.defaults.voxelSizeMeters);
    if (!voxelSizeMeters.ok) return voxelSizeMeters;
    base.params = {
      dims: dims.value,
      voxelSizeMeters: voxelSizeMeters.value,
    };
  } else if (options.caseId === 'micro_voxel_diorama') {
    const cx = readIntRange(options, 'cx', -MAX_CHUNK_COORD, MAX_CHUNK_COORD, caseDef.defaults.cx);
    if (!cx.ok) return cx;
    const cz = readIntRange(options, 'cz', -MAX_CHUNK_COORD, MAX_CHUNK_COORD, caseDef.defaults.cz);
    if (!cz.ok) return cz;
    const lod = readIntRange(options, 'lod', 0, 2, caseDef.defaults.lod);
    if (!lod.ok || !VALID_CHUNK_LODS.includes(lod.value)) return fail('invalid_option', { field: 'lod' });
    const epoch = readIntRange(options, 'epoch', 0, 1000000, caseDef.defaults.epoch);
    if (!epoch.ok) return epoch;
    const generatorVersion = readIntRange(options, 'generatorVersion', 1, 1000, caseDef.defaults.generatorVersion);
    if (!generatorVersion.ok) return generatorVersion;
    const req = createChunkRequest({
      epoch: epoch.value,
      seed: String(seed),
      cx: cx.value,
      cz: cz.value,
      lod: lod.value,
      generatorVersion: generatorVersion.value,
    });
    const reqCheck = validateChunkRequest(req);
    if (!reqCheck.ok) return fail('invalid_chunk_request', { errors: reqCheck.errors });
    base.params = {
      cx: cx.value,
      cz: cz.value,
      lod: lod.value,
      epoch: epoch.value,
      generatorVersion: generatorVersion.value,
      requestSeed: req.seed,
    };
  } else if (options.caseId === 'raid_ai_24') {
    const unitCount = readIntRange(options, 'unitCount', 1, MAX_RAID_UNITS, caseDef.defaults.unitCount);
    if (!unitCount.ok) return unitCount;
    const defaultHumans = Math.min(caseDef.defaults.humanCount, unitCount.value);
    const humanCount = readIntRange(options, 'humanCount', 0, unitCount.value, defaultHumans);
    if (!humanCount.ok) return humanCount;
    const stepsPerIteration = readIntRange(options, 'stepsPerIteration', 1, MAX_RAID_STEPS, caseDef.defaults.stepsPerIteration);
    if (!stepsPerIteration.ok) return stepsPerIteration;
    base.params = {
      unitCount: unitCount.value,
      humanCount: humanCount.value,
      stepsPerIteration: stepsPerIteration.value,
    };
  }

  return { ok: true, config: base, caseDef };
}

async function createVoxelCraftRunner(config) {
  const loaded = await importTrackedModule('../../../src/core/VoxelCraftKernel.js');
  const { VoxelCraftGrid } = loaded.mod;
  const { dims, voxelSizeMeters, lodStep, aoStrength, heightGroundShade } = config.params;
  const tSetup0 = performance.now();
  const grid = new VoxelCraftGrid(dims.x, dims.y, dims.z, {
    voxelSizeMeters,
    materialKeys: ['matte_voxel', 'metal_voxel', 'emissive_voxel'],
  });
  let filledVoxels = 0;
  populateDeterministicPattern(dims.x, dims.y, dims.z, config.seed, (x, y, z, color, kind) => {
    const matKey = kind === 'metal' ? 'metal_voxel' : (kind === 'emissive' ? 'emissive_voxel' : 'matte_voxel');
    grid.set(x, y, z, color, matKey);
    filledVoxels += 1;
  });
  const setupMs = performance.now() - tSetup0;
  const meshOpts = { lodStep, aoStrength, heightGroundShade, pivotOrigin: 'feet_bottom_center' };
  const source = 'VoxelCraftGrid.prototype.meshWithBakedAO';

  return {
    importMs: loaded.importMs,
    moduleCacheState: loaded.moduleCacheState,
    setupMs,
    cacheResetPerformed: false,
    effectiveVoxelSizeMeters: voxelSizeMeters * lodStep,
    execute() {
      return grid.meshWithBakedAO(meshOpts);
    },
    summarize(res) {
      const views = [];
      const sortedBuffers = [...res.buffers].sort((a, b) => compareStrings(a.materialKey, b.materialKey));
      const hasher = createHash('sha256');
      hasher.update(canonicalJson({ stats: res.stats, bounds: res.bounds }));
      for (let i = 0; i < sortedBuffers.length; i += 1) {
        const b = sortedBuffers[i];
        hasher.update(`|${b.materialKey}:`);
        hashTypedArray(hasher, b.positions);
        hashTypedArray(hasher, b.normals);
        hashTypedArray(hasher, b.colors);
        hashTypedArray(hasher, b.indices);
        views.push(b.positions, b.normals, b.colors, b.indices);
      }
      const cpuBufferBytes = sumBufferBytes(views);
      return {
        digest: hasher.digest('hex'),
        geometry: {
          quadCount: observed(res.stats.quadCount, 'quads', source),
          triangleCount: observed(res.stats.triangleCount, 'triangles', source),
          vertexCount: observed(res.stats.vertexCount, 'vertices', source),
          rawExposedFaceCount: observed(res.stats.rawExposedFaceCount, 'faces', source),
          cpuBufferBytes: observed(cpuBufferBytes, 'bytes', 'typed_array_byteLength_deduplicated', 'cpu_buffer_bytes_not_gpu_vram'),
          drawCallBuckets: observed(res.stats.drawCalls, 'buckets', source, 'material_bucket_count_not_live_webgl_draw_calls'),
          solidVoxels: observed(res.stats.solidVoxels, 'voxels', source),
          distinctColorCount: observed(res.stats.distinctColorCount, 'colors', source),
          voxelSizeMeters: observed(res.stats.voxelSizeMeters, 'meters', source),
          greedyCompressionRatio: observed(res.stats.greedyCompressionRatio, 'ratio', source),
          aoModulatedVertexRatio: observed(res.stats.aoModulatedVertexRatio, 'ratio', source),
        },
        ai: null,
        summary: {
          filledInputVoxels: filledVoxels,
          materialBuckets: sortedBuffers.length,
          quadCount: res.stats.quadCount,
          triangleCount: res.stats.triangleCount,
          vertexCount: res.stats.vertexCount,
          cpuBufferBytes,
        },
      };
    },
    release(res) {
      if (res && Array.isArray(res.children)) {
        for (let i = 0; i < res.children.length; i += 1) {
          res.children[i]?.geometry?.dispose?.();
        }
      }
    },
  };
}

function hashThreeGeometry(hasher, label, geom) {
  hasher.update(`|${label}:`);
  if (!geom) {
    hasher.update('none');
    return;
  }
  const attrNames = Object.keys(geom.attributes || {}).sort(compareStrings);
  for (let i = 0; i < attrNames.length; i += 1) {
    const name = attrNames[i];
    hasher.update(`${name}=`);
    hashTypedArray(hasher, geom.attributes[name]?.array);
  }
  hasher.update('index=');
  hashTypedArray(hasher, geom.index?.array);
}

function geometryVertexCount(geom) {
  return geom?.attributes?.position?.count ?? 0;
}

function geometryTriangleCount(geom) {
  if (!geom) return 0;
  if (geom.index && typeof geom.index.count === 'number') return Math.floor(geom.index.count / 3);
  return Math.floor(geometryVertexCount(geom) / 3);
}

async function createVoxelMesherRunner(config) {
  let loaded;
  try {
    loaded = await importTrackedModule('../../../src/engine/VoxelMesherAndShaders.js');
  } catch (err) {
    if (isMissingThreeError(err)) {
      return fail('missing_dependency', {
        caseId: config.caseId,
        dependency: 'three',
        detail: err instanceof Error ? err.message : String(err),
      });
    }
    return fail('module_import_failed', {
      caseId: config.caseId,
      detail: err instanceof Error ? err.message : String(err),
    });
  }
  const {
    MAT_EMISSIVE,
    MAT_MATTE,
    MAT_METAL,
    MicroVoxelVolume,
    buildGreedyVoxelGeometry,
  } = loaded.mod;
  const { dims, voxelSizeMeters } = config.params;
  const tSetup0 = performance.now();
  const volume = new MicroVoxelVolume(dims.x, dims.y, dims.z);
  let filledVoxels = 0;
  populateDeterministicPattern(dims.x, dims.y, dims.z, config.seed, (x, y, z, color, kind) => {
    const matFlag = kind === 'metal' ? MAT_METAL : (kind === 'emissive' ? MAT_EMISSIVE : MAT_MATTE);
    volume.set(x, y, z, color, matFlag);
    filledVoxels += 1;
  });
  const setupMs = performance.now() - tSetup0;
  const originOffset = { x: 0, y: 0, z: 0 };
  const source = 'VoxelMesherAndShaders.buildGreedyVoxelGeometry';

  return {
    importMs: loaded.importMs,
    moduleCacheState: loaded.moduleCacheState,
    setupMs,
    cacheResetPerformed: false,
    effectiveVoxelSizeMeters: voxelSizeMeters,
    execute() {
      return buildGreedyVoxelGeometry(volume, voxelSizeMeters, originOffset);
    },
    summarize(res) {
      const hasher = createHash('sha256');
      hasher.update(canonicalJson({ stats: res.stats, hasEmissive: Boolean(res.hasEmissive) }));
      hashThreeGeometry(hasher, 'solid', res.geometry);
      hashThreeGeometry(hasher, 'emissive', res.emissiveGeometry);
      const solidVerts = geometryVertexCount(res.geometry);
      const emissiveVerts = geometryVertexCount(res.emissiveGeometry);
      const solidTris = geometryTriangleCount(res.geometry);
      const emissiveTris = geometryTriangleCount(res.emissiveGeometry);
      const totalQuads = res.stats.solidQuads + res.stats.emissiveQuads;
      const cpuBufferBytes = estimateChunkGeometryBytes({
        solidGeometry: res.geometry,
        emissiveGeometry: res.emissiveGeometry,
      });
      return {
        digest: hasher.digest('hex'),
        geometry: {
          quadCount: observed(totalQuads, 'quads', source),
          solidQuadCount: observed(res.stats.solidQuads, 'quads', source),
          emissiveQuadCount: observed(res.stats.emissiveQuads, 'quads', source),
          triangleCount: observed(solidTris + emissiveTris, 'triangles', source),
          vertexCount: observed(solidVerts + emissiveVerts, 'vertices', source),
          rawExposedFaceCount: observed(res.stats.rawExposedFaces, 'faces', source),
          cpuBufferBytes: observed(cpuBufferBytes, 'bytes', 'StreamingPolicy.estimateChunkGeometryBytes', 'cpu_buffer_bytes_not_gpu_vram'),
          voxelSizeMeters: observed(voxelSizeMeters, 'meters', source),
          reductionRatio: observed(round6(res.stats.reductionRatio), 'ratio', source),
        },
        ai: null,
        summary: {
          filledInputVoxels: filledVoxels,
          hasEmissive: Boolean(res.hasEmissive),
          solidQuads: res.stats.solidQuads,
          emissiveQuads: res.stats.emissiveQuads,
          quadCount: totalQuads,
          triangleCount: solidTris + emissiveTris,
          vertexCount: solidVerts + emissiveVerts,
          cpuBufferBytes,
        },
      };
    },
    release(res) {
      res?.geometry?.dispose?.();
      res?.emissiveGeometry?.dispose?.();
    },
  };
}

function layerVertexCount(layer) {
  return layer && layer.positions ? Math.floor(layer.positions.length / 3) : 0;
}

function layerTriangleCount(layer) {
  return layer && layer.indices ? Math.floor(layer.indices.length / 3) : 0;
}

async function createDioramaRunner(config) {
  let dioramaLoaded;
  let macroLoaded;
  try {
    dioramaLoaded = await importTrackedModule('../../../src/world/MicroVoxelDioramaBuilder.js');
    macroLoaded = await importTrackedModule('../../../src/world/MacroWorldGraph.js');
  } catch (err) {
    if (isMissingThreeError(err)) {
      return fail('missing_dependency', {
        caseId: config.caseId,
        dependency: 'three',
        detail: err instanceof Error ? err.message : String(err),
      });
    }
    return fail('module_import_failed', {
      caseId: config.caseId,
      detail: err instanceof Error ? err.message : String(err),
    });
  }
  const {
    buildPureChunkPayload,
    clearHeadlessPureChunkBuilderCache,
    getHeadlessPureChunkBuilder,
  } = dioramaLoaded.mod;
  const { MacroWorldGraph } = macroLoaded.mod;
  const { cx, cz, lod, epoch, generatorVersion, requestSeed } = config.params;
  const req = { cx, cz, lod, epoch, generatorVersion, seed: requestSeed };
  const isCold = config.cacheState === 'cold';

  const tSetup0 = performance.now();
  if (isCold) {
    clearHeadlessPureChunkBuilderCache();
    MacroWorldGraph.clearSharedPool();
  } else {
    getHeadlessPureChunkBuilder(requestSeed);
  }
  const setupMs = performance.now() - tSetup0;
  const source = 'MicroVoxelDioramaBuilder.buildPureChunkPayload';
  const expectedVoxelSize = lod === 0 ? 0.25 : (lod === 1 ? 0.5 : 1.0);

  return {
    importMs: dioramaLoaded.importMs + macroLoaded.importMs,
    moduleCacheState: dioramaLoaded.moduleCacheState === 'cold' || macroLoaded.moduleCacheState === 'cold' ? 'cold' : 'warm',
    setupMs,
    cacheResetPerformed: isCold,
    effectiveVoxelSizeMeters: expectedVoxelSize,
    prepareIteration(phase) {
      if (isCold && phase === 'measured') {
        clearHeadlessPureChunkBuilderCache();
        MacroWorldGraph.clearSharedPool();
      }
    },
    execute() {
      return buildPureChunkPayload(req);
    },
    summarize(payload) {
      const solidVerts = layerVertexCount(payload);
      const emissiveVerts = layerVertexCount(payload.emissiveLayer);
      const subseaVerts = layerVertexCount(payload.subseaLayer);
      const waterVerts = layerVertexCount(payload.waterLayer);
      const solidTris = layerTriangleCount(payload);
      const emissiveTris = layerTriangleCount(payload.emissiveLayer);
      const subseaTris = layerTriangleCount(payload.subseaLayer);
      const waterTris = layerTriangleCount(payload.waterLayer);
      const greedyVerts = solidVerts + emissiveVerts + subseaVerts;
      const greedyTris = solidTris + emissiveTris + subseaTris;
      const totalVerts = greedyVerts + waterVerts;
      const totalTris = greedyTris + waterTris;
      const totalQuads = payload.stats.solidQuads + payload.stats.emissiveQuads;
      const cpuBufferBytes = estimateChunkGeometryBytes(payload);
      const digest = sha256Canonical({
        checksum: payload.checksum,
        key: payload.key,
        lod: payload.lod,
        voxelSize: payload.voxelSize,
        occupancySy: payload.occupancySy,
        stats: payload.stats,
        solidVerts,
        emissiveVerts,
        subseaVerts,
        waterVerts,
        solidTris,
        emissiveTris,
        subseaTris,
        waterTris,
        cpuBufferBytes,
      });
      return {
        digest,
        meshingOnly: {
          quads: totalQuads,
          triangles: greedyTris,
          vertices: greedyVerts,
        },
        geometry: {
          quadCount: observed(totalQuads, 'quads', source, 'greedy_solid_emissive_and_subsea_quads_excludes_water_layer'),
          solidQuadCount: observed(payload.stats.solidQuads, 'quads', source),
          emissiveQuadCount: observed(payload.stats.emissiveQuads, 'quads', source),
          triangleCount: observed(totalTris, 'triangles', source, 'all_chunk_layers_including_water_layer'),
          vertexCount: observed(totalVerts, 'vertices', source, 'all_chunk_layers_including_water_layer'),
          greedyTriangleCount: observed(greedyTris, 'triangles', source, 'fastBuildGreedyGeometry_layers_only'),
          greedyVertexCount: observed(greedyVerts, 'vertices', source, 'fastBuildGreedyGeometry_layers_only'),
          waterTriangleCount: observed(waterTris, 'triangles', 'ChunkStreamer3D._buildChunkWaterAndWaterfallLayerData'),
          waterVertexCount: observed(waterVerts, 'vertices', 'ChunkStreamer3D._buildChunkWaterAndWaterfallLayerData'),
          rawExposedFaceCount: observed(payload.stats.rawExposedFaces, 'faces', source),
          cpuBufferBytes: observed(cpuBufferBytes, 'bytes', 'StreamingPolicy.estimateChunkGeometryBytes', 'cpu_buffer_bytes_not_gpu_vram'),
          voxelSizeMeters: observed(payload.voxelSize, 'meters', source),
          reductionRatio: observed(round6(payload.stats.reductionRatio), 'ratio', source),
        },
        ai: null,
        summary: {
          chunkKey: payload.key,
          chunkChecksum: payload.checksum,
          occupancySy: payload.occupancySy,
          hasEmissive: Boolean(payload.emissiveLayer),
          hasSubsea: Boolean(payload.subseaLayer),
          hasWater: Boolean(payload.waterLayer),
          quadCount: totalQuads,
          triangleCount: totalTris,
          vertexCount: totalVerts,
          cpuBufferBytes,
        },
      };
    },
    release() {},
  };
}

function buildRaidCatalog() {
  const entries = [
    { skillId: 'attack', actionId: 'basic_melee', cost: 'action', rangeM: 3 },
    { skillId: 'burst', actionId: 'cleave_strike', cost: 'action', rangeM: 3 },
    { skillId: 'heal', actionId: 'healing_word', cost: 'bonus', healAmount: 25, rangeM: 18 },
    { skillId: 'group_heal', actionId: 'mass_healing_word', cost: 'bonus', healAmount: 15, rangeM: 18 },
    { skillId: 'cleanse', actionId: 'cleanse', cost: 'action', rangeM: 12 },
    { skillId: 'resurrect', actionId: 'revivify', cost: 'action', allowDowned: true, rangeM: 6 },
    { skillId: 'taunt', actionId: 'taunt', cost: 'bonus', rangeM: 12 },
    { skillId: 'interrupt', actionId: 'counterspell', cost: 'reaction', rangeM: 18 },
    { skillId: 'mitigation', actionId: 'mitigation', cost: 'bonus', rangeM: 12 },
    { skillId: 'haste', actionId: 'haste', cost: 'action', rangeM: 12 },
    { skillId: 'restore_mana', actionId: 'restore_mana', cost: 'action', rangeM: 12 },
    { skillId: 'root', actionId: 'entangle', cost: 'action', rangeM: 18 },
    { skillId: 'reduce_threat', actionId: 'reduce_threat', cost: 'free', rangeM: 12 },
  ];
  const map = new Map();
  for (let i = 0; i < entries.length; i += 1) {
    const e = entries[i];
    map.set(e.skillId, Object.freeze({
      skillId: e.skillId,
      actionId: e.actionId,
      clip: e.skillId,
      cost: e.cost,
      requires: Object.freeze({}),
      requiresLOS: true,
      allowDowned: Boolean(e.allowDowned),
      rangeM: e.rangeM,
      ...(e.healAmount !== undefined ? { healAmount: e.healAmount } : {}),
    }));
  }
  return map;
}

const ROLE_ACTIONS = Object.freeze({
  TANK: Object.freeze(['basic_melee', 'taunt', 'mitigation']),
  HEALER: Object.freeze(['healing_word', 'mass_healing_word', 'cleanse', 'basic_melee']),
  DPS: Object.freeze(['basic_melee', 'cleave_strike', 'reduce_threat']),
  SUPPORT: Object.freeze(['haste', 'restore_mana', 'mitigation', 'basic_melee']),
  CC: Object.freeze(['entangle', 'counterspell', 'basic_melee']),
});

const RAID_ROLE_CYCLE = Object.freeze(['TANK', 'HEALER', 'DPS', 'DPS', 'SUPPORT', 'CC']);

function pickHumanIndices(unitCount, humanCount) {
  const set = new Set();
  for (let sq = 0; sq < 4 && set.size < humanCount; sq += 1) {
    const leader = sq * 6;
    if (leader < unitCount) set.add(leader);
  }
  for (let i = 0; i < unitCount && set.size < humanCount; i += 1) {
    set.add(i);
  }
  return set;
}

async function createRaidAiRunner(config) {
  const loaded = await importTrackedModule('../../../src/party/raid/RaidRuntime.js');
  const { RaidRuntime } = loaded.mod;
  const { unitCount, humanCount, stepsPerIteration } = config.params;
  const aiControlledCount = unitCount - humanCount;
  const tSetup0 = performance.now();
  const rng = createSeededRng(config.seed, `raid:${unitCount}:${humanCount}:${stepsPerIteration}`);
  const catalog = buildRaidCatalog();
  const humanSet = pickHumanIndices(unitCount, humanCount);

  const memberSpecs = [];
  for (let i = 0; i < unitCount; i += 1) {
    const actorId = `m${String(i).padStart(2, '0')}`;
    const squadIndex = Math.floor(i / 6);
    const role = RAID_ROLE_CYCLE[i % RAID_ROLE_CYCLE.length];
    const isHuman = humanSet.has(i);
    const angle = (2 * Math.PI * i) / unitCount + (rng() - 0.5) * 0.2;
    const radius = 2.0 + rng() * 3.0;
    const injured = !isHuman && rng() < 0.28;
    const maxHp = role === 'TANK' ? 160 : 100;
    const hp = injured ? Math.max(15, Math.round(maxHp * (0.25 + rng() * 0.3))) : maxHp;
    memberSpecs.push({
      actorId,
      peerId: isHuman ? `peer_${String(i).padStart(2, '0')}` : null,
      role,
      squadIndex,
      pos: { x: round3(Math.cos(angle) * radius), y: 0, z: round3(Math.sin(angle) * radius) },
      hp,
      maxHp,
      hpRatio: round6(hp / maxHp),
      knownActions: ROLE_ACTIONS[role],
    });
  }

  const enemySpecs = [
    {
      actorId: 'boss_0',
      isBoss: true,
      pos: { x: 0, y: 0, z: 0 },
      hp: 4000,
      maxHp: 4000,
      hpRatio: 1,
    },
    {
      actorId: 'guard_1',
      isBoss: false,
      pos: { x: round3(1.5 + rng() * 1.5), y: 0, z: round3(-1.5 + rng() * 3.0) },
      hp: 900,
      maxHp: 900,
      hpRatio: 1,
    },
  ];

  const isWalkable = (p) => !(p.x > 10 && p.z > 10 && p.x < 16 && p.z < 16);
  const frames = [];
  for (let s = 0; s < stepsPerIteration; s += 1) {
    const simMs = (s + 1) * 100;
    const telegraphs = [];
    if (s % 2 === 0) {
      telegraphs.push({
        id: `sp_${s}`,
        sourceId: 'boss_0',
        commandId: `sp_${s}`,
        shape: 'spread',
        origin: { x: 0, y: 0, z: 0 },
        radiusM: 4.5,
        innerM: 0,
        angleRad: 0,
        resolvesAtMs: simMs + 900,
        targetActorIds: [],
      });
    } else {
      const hzAngle = rng() * Math.PI * 2;
      telegraphs.push({
        id: `hz_${s}`,
        sourceId: 'boss_0',
        commandId: `hz_${s}`,
        shape: 'circle',
        origin: { x: round3(Math.cos(hzAngle) * 2.5), y: 0, z: round3(Math.sin(hzAngle) * 2.5) },
        radiusM: 2.0,
        innerM: 0,
        angleRad: 0,
        resolvesAtMs: simMs + 600,
        targetActorIds: [],
      });
    }
    frames.push({
      tick: s + 1,
      simMs,
      dtMs: 100,
      revision: 3,
      includeIdle: true,
      telegraphs,
    });
  }

  function buildFreshInstance() {
    const raid = new RaidRuntime(`sample_raid_${config.seed}`, memberSpecs[0].actorId);
    const actorMap = new Map();
    for (let i = 0; i < memberSpecs.length; i += 1) {
      const spec = memberSpecs[i];
      const joined = raid.join({
        actorId: spec.actorId,
        peerId: spec.peerId,
        role: spec.role,
        squadIndex: spec.squadIndex,
      });
      if (!joined.ok) {
        throw new Error(`raid_join_failed:${spec.actorId}:${joined.reason}`);
      }
      actorMap.set(spec.actorId, {
        actorId: spec.actorId,
        pos: { ...spec.pos },
        alive: true,
        hp: spec.hp,
        maxHp: spec.maxHp,
        hpRatio: spec.hpRatio,
        role: spec.role,
        squadIndex: spec.squadIndex,
        parts: [],
        brokenParts: [],
        equippedIds: [],
        knownActions: spec.knownActions,
      });
    }
    for (let i = 0; i < enemySpecs.length; i += 1) {
      const e = enemySpecs[i];
      actorMap.set(e.actorId, {
        actorId: e.actorId,
        isBoss: e.isBoss,
        pos: { ...e.pos },
        alive: true,
        hp: e.hp,
        maxHp: e.maxHp,
        hpRatio: e.hpRatio,
        parts: [],
        brokenParts: [],
        equippedIds: [],
        knownActions: ['basic_melee'],
      });
    }
    raid.begin(enemySpecs.map((e) => ({ id: e.actorId, faction: 'hostile', isBoss: e.isBoss })));
    const battle = {
      actors: actorMap,
      catalog,
      epoch: 3,
      turnBased: false,
      mode: 'REALTIME',
      activeActorId: null,
      pipeline: { queue: new Map() },
      isWalkable,
      actor(id) {
        const a = actorMap.get(id);
        return a ? { ...a, pos: { ...a.pos } } : null;
      },
      ready(id, skillId) {
        const a = actorMap.get(id);
        if (!a || !a.alive) return false;
        const skill = catalog.get(skillId);
        if (!skill) return false;
        return a.knownActions.includes(skill.actionId);
      },
    };
    return { raid, battle };
  }

  let currentInstance = buildFreshInstance();
  const setupMs = performance.now() - tSetup0;
  const source = 'RaidRuntime.prototype.step';
  const humanActorIds = new Set(memberSpecs.filter((m) => m.peerId !== null).map((m) => m.actorId));

  return {
    importMs: loaded.importMs,
    moduleCacheState: loaded.moduleCacheState,
    setupMs,
    cacheResetPerformed: false,
    effectiveVoxelSizeMeters: null,
    prepareIteration() {
      currentInstance = buildFreshInstance();
    },
    execute() {
      const { raid, battle } = currentInstance;
      const stepOutputs = new Array(frames.length);
      for (let s = 0; s < frames.length; s += 1) {
        stepOutputs[s] = raid.step(frames[s], battle, { includeIdle: true });
      }
      return stepOutputs;
    },
    summarize(stepOutputs) {
      let decisionCount = 0;
      let nonIdleCount = 0;
      let telegraphCount = 0;
      let calloutCount = 0;
      let humanProposalCount = 0;
      const byKind = Object.create(null);
      const bySkill = Object.create(null);
      const normalizedSteps = [];

      for (let s = 0; s < stepOutputs.length; s += 1) {
        const out = stepOutputs[s];
        telegraphCount += out.telegraphs.length;
        calloutCount += out.callouts.length;
        const normProps = [];
        for (let i = 0; i < out.proposals.length; i += 1) {
          const p = out.proposals[i];
          decisionCount += 1;
          if (p.kind !== 'idle') nonIdleCount += 1;
          if (humanActorIds.has(p.actorId)) humanProposalCount += 1;
          byKind[p.kind] = (byKind[p.kind] || 0) + 1;
          const skillId = p.action?.skillId ?? null;
          if (skillId) bySkill[skillId] = (bySkill[skillId] || 0) + 1;
          normProps.push({
            actorId: p.actorId,
            kind: p.kind,
            skillId,
            targetIds: Array.isArray(p.action?.targetIds) ? p.action.targetIds : [],
            destination: p.destination
              ? { x: round4(p.destination.x), y: round4(p.destination.y ?? 0), z: round4(p.destination.z) }
              : null,
          });
        }
        normalizedSteps.push({
          step: s,
          enemyTargets: out.enemies.map((e) => [e.actorId, e.targetActorId ?? null]),
          telegraphIds: out.telegraphs.map((t) => t.id),
          calloutCount: out.callouts.length,
          proposals: normProps,
        });
      }

      const sortedByKind = {};
      for (const k of Object.keys(byKind).sort(compareStrings)) sortedByKind[k] = byKind[k];
      const sortedBySkill = {};
      for (const k of Object.keys(bySkill).sort(compareStrings)) sortedBySkill[k] = bySkill[k];

      const evaluatedAiSeats = aiControlledCount * stepsPerIteration;
      const digest = sha256Canonical({
        unitCount,
        aiControlledCount,
        humanCount,
        enemyCount: enemySpecs.length,
        stepsPerIteration,
        normalizedSteps,
      });

      return {
        digest,
        geometry: null,
        ai: {
          unitCount: observed(unitCount, 'units', 'RaidRoster'),
          aiControlledCount: observed(aiControlledCount, 'units', 'RaidRoster'),
          humanControlledCount: observed(humanCount, 'units', 'RaidRoster'),
          enemyCount: observed(enemySpecs.length, 'units', source),
          stepsPerIteration: observed(stepsPerIteration, 'steps', source),
          evaluatedAiSeatsPerIteration: observed(evaluatedAiSeats, 'evaluations', source),
          decisionCountPerIteration: observed(decisionCount, 'decisions', source),
          nonIdleProposalCountPerIteration: observed(nonIdleCount, 'proposals', source),
          totalDecisionsMeasured: observed(decisionCount * config.iterations, 'decisions', source),
          telegraphCountPerIteration: observed(telegraphCount, 'telegraphs', source),
          calloutCountPerIteration: observed(calloutCount, 'callouts', source),
          humanProposalCount: observed(humanProposalCount, 'proposals', source),
          proposalsByKind: sortedByKind,
          proposalsBySkill: sortedBySkill,
        },
        summary: {
          unitCount,
          aiControlledCount,
          humanControlledCount: humanCount,
          enemyCount: enemySpecs.length,
          stepsPerIteration,
          decisionCountPerIteration: decisionCount,
          nonIdleProposalCountPerIteration: nonIdleCount,
          humanProposalCount,
          proposalsByKind: sortedByKind,
        },
      };
    },
    release() {},
  };
}

async function createRunner(config) {
  if (config.caseId === 'voxel_craft_kernel') return createVoxelCraftRunner(config);
  if (config.caseId === 'voxel_mesher_and_shaders') return createVoxelMesherRunner(config);
  if (config.caseId === 'micro_voxel_diorama') return createDioramaRunner(config);
  if (config.caseId === 'raid_ai_24') return createRaidAiRunner(config);
  return fail('unknown_case_id', { caseId: config.caseId });
}

async function buildBudgetScopes(tier) {
  const snap = await collectGpuBudgetSnapshot({ tier });
  if (!snap.ok) return snap;
  return {
    ok: true,
    tier: snap.tier,
    shaderTier: snap.shaderTier,
    accounting: {
      systemCount: snap.accounting.systemCount,
      systemIds: [...snap.accounting.systemIds],
      additiveAcrossSystems: snap.accounting.additiveAcrossSystems,
      combinedTotalBytes: snap.accounting.combinedTotalBytes,
      combinedTotalDrawCalls: snap.accounting.combinedTotalDrawCalls,
      combinedTotalStatus: snap.accounting.combinedTotalStatus,
      rules: [...snap.accounting.rules],
    },
    systems: snap.budgetSystems.map((sys) => ({
      id: sys.id,
      owner: sys.owner,
      scope: sys.scope,
      modules: [...sys.modules],
      tierNaming: {
        canonical: [...sys.tierNaming.canonical],
        activeForRequestedTier: sys.tierNaming.activeForRequestedTier,
      },
      ceilings: {
        status: sys.ceilings.status,
        kind: sys.ceilings.kind,
        isLiveMeasurement: sys.ceilings.isLiveMeasurement,
        profileKey: sys.ceilings.profileKey,
        ...(sys.ceilings.reason ? { reason: sys.ceilings.reason } : {}),
        ...(sys.ceilings.basis ? { basis: sys.ceilings.basis } : {}),
      },
      measured: {
        status: sys.measured.status,
        isLiveMeasurement: sys.measured.isLiveMeasurement,
        value: sys.measured.value,
        reason: sys.measured.reason,
      },
      nonAdditiveWith: [...sys.nonAdditiveWith],
    })),
  };
}

/**
 * List metadata and defaults for all four supported sampling cases.
 */
export function listWorldSampleCases() {
  return deepFreeze(WORLD_SAMPLE_CASE_IDS.map((id) => {
    const def = CASE_REGISTRY[id];
    return {
      id: def.id,
      category: def.category,
      title: def.title,
      module: def.module,
      symbol: def.symbol,
      meshingPathId: def.meshingPathId,
      requiresThree: def.requiresThree,
      samplingStage: def.samplingStage,
      topology: def.topology,
      lightingModel: def.lightingModel,
      units: def.units,
      outputKind: def.outputKind,
      ...(def.privateEntryNote ? { privateEntryNote: def.privateEntryNote } : {}),
      defaults: structuredClone(def.defaults),
      notDirectlyComparableWith: structuredClone(def.notDirectlyComparableWith),
    };
  }));
}

/**
 * Execute a reproducible CPU-only cost sample on one real entry point.
 * Returns a deeply frozen validated sample report, or frozen `{ ok: false, reason }`.
 */
export async function runWorldSample(options) {
  const parsed = normalizeRunOptions(options);
  if (!parsed.ok) return deepFreeze(parsed);
  const { config, caseDef } = parsed;

  const runner = await createRunner(config);
  if (runner && runner.ok === false) return deepFreeze(runner);

  const generatorVersion = config.caseId === 'micro_voxel_diorama'
    ? config.params.generatorVersion
    : DEFAULT_CHUNK_GENERATOR_VERSION;
  const environment = captureEnvironment(generatorVersion);
  const inputPayload = {
    caseId: config.caseId,
    seed: config.seed,
    seedType: typeof config.seed,
    qualityTier: config.qualityTier,
    params: config.params,
  };
  const inputDigest = sha256Canonical(inputPayload);

  const memBefore = process.memoryUsage();
  let coldFirstCallMs = null;
  let coldFirstDigest = null;
  let warmupTotalMs = 0;
  const durationsMs = new Array(config.iterations);
  let referenceSummary = null;

  try {
    if (config.cacheState === 'warm') {
      if (typeof runner.prepareIteration === 'function') runner.prepareIteration('cold_first');
      const tc0 = performance.now();
      const coldRes = runner.execute();
      coldFirstCallMs = performance.now() - tc0;
      const coldSum = runner.summarize(coldRes);
      coldFirstDigest = coldSum.digest;
      runner.release(coldRes);

      const tw0 = performance.now();
      for (let w = 0; w < config.warmup; w += 1) {
        if (typeof runner.prepareIteration === 'function') runner.prepareIteration('warmup');
        const wRes = runner.execute();
        runner.release(wRes);
      }
      warmupTotalMs = performance.now() - tw0;
    }

    for (let i = 0; i < config.iterations; i += 1) {
      if (typeof runner.prepareIteration === 'function') runner.prepareIteration('measured');
      const t0 = performance.now();
      const res = runner.execute();
      const elapsed = performance.now() - t0;
      durationsMs[i] = elapsed;

      const sum = runner.summarize(res);
      runner.release(res);

      if (i === 0) {
        referenceSummary = sum;
        if (config.cacheState === 'cold') {
          coldFirstCallMs = elapsed;
          coldFirstDigest = sum.digest;
        }
      } else if (sum.digest !== referenceSummary.digest) {
        return deepFreeze(fail('nondeterministic_sample_output', {
          caseId: config.caseId,
          iteration: i,
          expectedDigest: referenceSummary.digest,
          actualDigest: sum.digest,
        }));
      }
    }

    if (coldFirstDigest !== null && referenceSummary && coldFirstDigest !== referenceSummary.digest) {
      return deepFreeze(fail('nondeterministic_cold_vs_measured_output', {
        caseId: config.caseId,
        coldDigest: coldFirstDigest,
        measuredDigest: referenceSummary.digest,
      }));
    }
  } catch (err) {
    return deepFreeze(fail('sample_execution_failed', {
      caseId: config.caseId,
      detail: err instanceof Error ? err.message : String(err),
    }));
  }

  const memAfter = process.memoryUsage();
  const cpuSource = `${caseDef.symbol}#perf_hooks.performance.now`;
  const cpuStats = summarizeCpuDurations(durationsMs, cpuSource);

  let meshingRuntimeInput = null;
  if (caseDef.meshingPathId && referenceSummary.geometry) {
    const mo = referenceSummary.meshingOnly;
    meshingRuntimeInput = {
      meshing: {
        [caseDef.meshingPathId]: {
          calls: config.iterations,
          durationMs: cpuStats.totalMs.value,
          outputQuads: mo ? mo.quads : referenceSummary.geometry.quadCount.value,
          outputTriangles: mo ? mo.triangles : referenceSummary.geometry.triangleCount.value,
          outputVertices: mo ? mo.vertices : referenceSummary.geometry.vertexCount.value,
        },
      },
    };
  }
  const meshingPaths = describeMeshingPaths(meshingRuntimeInput);

  let budgetScopes = null;
  if (config.includeBudgets) {
    const budgets = await buildBudgetScopes(config.qualityTier);
    if (!budgets.ok) return deepFreeze(budgets);
    budgetScopes = {
      tier: budgets.tier,
      shaderTier: budgets.shaderTier,
      accounting: budgets.accounting,
      systems: budgets.systems,
    };
  }

  const sample = {
    ok: true,
    schemaVersion: WORLD_SAMPLE_SCHEMA_VERSION,
    caseId: config.caseId,
    category: caseDef.category,
    entryPoint: {
      id: caseDef.id,
      module: caseDef.module,
      symbol: caseDef.symbol,
      meshingPathId: caseDef.meshingPathId,
      requiresThree: caseDef.requiresThree,
      ...(caseDef.privateEntryNote ? { privateEntryNote: caseDef.privateEntryNote } : {}),
      notDirectlyComparableWith: structuredClone(caseDef.notDirectlyComparableWith),
    },
    comparability: {
      topology: caseDef.topology,
      lightingModel: caseDef.lightingModel,
      units: caseDef.units,
      outputKind: caseDef.outputKind,
      samplingStage: caseDef.samplingStage,
      voxelSizeMeters: runner.effectiveVoxelSizeMeters,
      sameInputRequired: true,
      note: 'Compare only against another sample with matching device, runtime, version, case, entry point, topology, lighting, units, sampling stage, cache state, seed, quality tier, and input digest.',
    },
    environment,
    input: {
      seed: config.seed,
      seedType: typeof config.seed,
      qualityTier: config.qualityTier,
      params: structuredClone(config.params),
      digest: inputDigest,
    },
    sampling: {
      cacheState: config.cacheState,
      warmupIterations: config.warmup,
      measuredIterations: config.iterations,
      sampleCount: cpuStats.count,
      includeBudgets: config.includeBudgets,
    },
    coldStart: {
      moduleCacheState: runner.moduleCacheState,
      cacheResetPerformed: runner.cacheResetPerformed,
      importMs: observed(round4(runner.importMs), 'ms', 'dynamic_import_perf_now'),
      setupMs: observed(round4(runner.setupMs), 'ms', 'fixture_setup_perf_now'),
      firstCallMs: observed(round4(coldFirstCallMs), 'ms', cpuSource),
      firstCallDigest: coldFirstDigest,
      note: 'In-process V8 JIT may retain prior compilation across calls within one Node process; launch a fresh process for cold-JIT isolation.',
    },
    warmup: {
      iterations: config.warmup,
      totalMs: observed(round4(warmupTotalMs), 'ms', cpuSource),
      excludedFromPercentiles: true,
    },
    measured: {
      phase: config.cacheState,
      sampleCount: cpuStats.count,
      cpuMs: cpuStats,
      outputDeterministicAcrossIterations: true,
    },
    gpu: buildUnknownGpuBlock(),
    memory: {
      rssBytesBefore: observed(memBefore.rss, 'bytes', 'process.memoryUsage.rss'),
      rssBytesAfter: observed(memAfter.rss, 'bytes', 'process.memoryUsage.rss'),
      heapUsedBytesBefore: observed(memBefore.heapUsed, 'bytes', 'process.memoryUsage.heapUsed'),
      heapUsedBytesAfter: observed(memAfter.heapUsed, 'bytes', 'process.memoryUsage.heapUsed'),
      heapDeltaBytes: observed(memAfter.heapUsed - memBefore.heapUsed, 'bytes', 'process.memoryUsage.heapUsed', 'includes_v8_gc_noise_not_gpu_vram'),
      note: 'Node.js process memory only; not GPU VRAM.',
    },
    geometry: referenceSummary.geometry,
    ai: referenceSummary.ai,
    result: {
      digest: referenceSummary.digest,
      summary: referenceSummary.summary,
    },
    meshingPaths,
    budgetScopes,
    capturedAtUtc: new Date().toISOString(),
  };

  const selfValid = validateWorldSample(sample, 'sample');
  if (!selfValid.ok) return deepFreeze(selfValid);
  return deepFreeze(sample);
}

function validateMetricRecord(rec, field, side, { allowNegative = false } = {}) {
  if (!isPlainObject(rec)) return fail('invalid_metric_record', { side, field });
  if (typeof rec.status !== 'string' || !VALID_METRIC_STATUSES.has(rec.status)) {
    return fail('invalid_metric_status', { side, field, status: rec.status });
  }
  if (!isTrimmedNonEmpty(rec.unit, 64)) return fail('invalid_metric_unit', { side, field });
  if (!isTrimmedNonEmpty(rec.source, 256)) return fail('invalid_metric_source', { side, field });
  if (rec.status === 'unknown') {
    if (rec.value === 0) return fail('fabricated_zero_for_unknown', { side, field });
    if (rec.value !== null) return fail('invalid_unknown_metric_value', { side, field });
    if (!isTrimmedNonEmpty(rec.reason, 256)) return fail('missing_unknown_reason', { side, field });
    return { ok: true };
  }
  if (typeof rec.value !== 'number' || !Number.isFinite(rec.value)) {
    return fail('invalid_metric_value', { side, field });
  }
  if (!allowNegative && rec.value < 0) {
    return fail('negative_metric_value', { side, field, value: rec.value });
  }
  if (rec.status === 'estimated' && !isTrimmedNonEmpty(rec.basis, 256)) {
    return fail('missing_estimate_basis', { side, field });
  }
  return { ok: true };
}

function scanUnknownRecordsDeep(value, side, pathPrefix = '', seen = new Set()) {
  if (!value || typeof value !== 'object' || seen.has(value)) return { ok: true };
  seen.add(value);
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      const r = scanUnknownRecordsDeep(value[i], side, `${pathPrefix}[${i}]`, seen);
      if (!r.ok) return r;
    }
    return { ok: true };
  }
  if (isPlainObject(value) && value.status === 'unknown' && hasOwn(value, 'value')) {
    if (value.value === 0) return fail('fabricated_zero_for_unknown', { side, field: pathPrefix || 'root' });
    if (value.value !== null) return fail('invalid_unknown_metric_value', { side, field: pathPrefix || 'root' });
  }
  const keys = Object.keys(value);
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    const nextPath = pathPrefix ? `${pathPrefix}.${k}` : k;
    const r = scanUnknownRecordsDeep(value[k], side, nextPath, seen);
    if (!r.ok) return r;
  }
  return { ok: true };
}

function validateGpuBlock(gpu, env, side) {
  if (!isPlainObject(gpu)) return fail('invalid_gpu_block', { side });
  const isHeadless = env.runtimeEngine === 'node_headless';
  const isSoftware =
    env.device.isSoftwareRenderer === true ||
    (typeof env.device.gpuRenderer === 'string' && SOFTWARE_RENDERER_RE.test(env.device.gpuRenderer));
  const hardwareEligible = !isHeadless && !isSoftware && env.device.hardwareEligible === true;

  if (typeof gpu.measured !== 'boolean') return fail('invalid_gpu_block', { side, field: 'gpu.measured' });
  if (typeof gpu.hardwareEligible !== 'boolean') return fail('invalid_gpu_block', { side, field: 'gpu.hardwareEligible' });
  if (gpu.runtimeEngine !== env.runtimeEngine) {
    return fail('invalid_gpu_block', { side, field: 'gpu.runtimeEngine' });
  }
  if (gpu.hardwareEligible !== hardwareEligible || (!hardwareEligible && gpu.measured)) {
    return fail('fabricated_gpu_telemetry', { side, field: 'gpu.measured' });
  }
  if (!isPlainObject(gpu.timing)) return fail('invalid_gpu_block', { side, field: 'gpu.timing' });
  if (typeof gpu.timing.available !== 'boolean') return fail('invalid_gpu_block', { side, field: 'gpu.timing.available' });
  if (typeof gpu.timing.status !== 'string' || !VALID_METRIC_STATUSES.has(gpu.timing.status)) {
    return fail('invalid_gpu_block', { side, field: 'gpu.timing.status' });
  }
  if (gpu.timing.available && !gpu.measured) {
    return fail('fabricated_gpu_telemetry', { side, field: 'gpu.timing.available' });
  }
  if (!gpu.timing.available && gpu.timing.status !== 'unknown') {
    return fail('fabricated_gpu_telemetry', { side, field: 'gpu.timing.status' });
  }
  if (!hardwareEligible && (gpu.timing.available || gpu.timing.status !== 'unknown')) {
    return fail('fabricated_gpu_telemetry', { side, field: 'gpu.timing' });
  }

  for (let i = 0; i < GPU_TIMING_FIELDS.length; i += 1) {
    const key = GPU_TIMING_FIELDS[i];
    const field = `gpu.timing.${key}`;
    const rec = gpu.timing[key];
    if (typeof rec === 'number') {
      return fail(rec === 0 ? 'fabricated_gpu_zero' : 'invalid_gpu_metric', { side, field });
    }
    const r = validateMetricRecord(rec, field, side);
    if (!r.ok) return r;
    if (rec.status !== 'unknown') {
      if (!hardwareEligible || !gpu.timing.available) {
        return fail('fabricated_gpu_telemetry', { side, field });
      }
      if (FORBIDDEN_GPU_SOURCES.has(rec.source.toLowerCase())) {
        return fail('fabricated_gpu_telemetry', { side, field, source: rec.source });
      }
    }
  }

  for (let i = 0; i < GPU_SCALAR_FIELDS.length; i += 1) {
    const key = GPU_SCALAR_FIELDS[i];
    const field = `gpu.${key}`;
    const rec = gpu[key];
    if (typeof rec === 'number') {
      return fail(rec === 0 ? 'fabricated_gpu_zero' : 'invalid_gpu_metric', { side, field });
    }
    const r = validateMetricRecord(rec, field, side);
    if (!r.ok) return r;
    if (rec.status !== 'unknown' && !hardwareEligible) {
      return fail('fabricated_gpu_telemetry', { side, field });
    }
  }

  return { ok: true, hardwareEligible };
}

/**
 * Strictly validate a serialized or in-memory world sample report.
 * Rejects malformed envelopes, fake GPU zeros, non-null unknown values,
 * accessors/dangerous keys, unknown schema versions, and merged budgets.
 */
export function validateWorldSample(sample, side = 'sample') {
  if (!isPlainObject(sample)) return deepFreeze(fail('invalid_sample', { side }));
  const pure = inspectPureData(sample, 0, new Set(), new Set(), false);
  if (!pure.ok) return deepFreeze(fail(pure.reason, { side, ...(pure.key ? { key: pure.key } : {}) }));

  for (const key of SAMPLE_REQUIRED_KEYS) {
    if (!hasOwn(sample, key)) return deepFreeze(fail('missing_sample_field', { side, field: key }));
  }
  const ownKeys = Object.keys(sample);
  for (let i = 0; i < ownKeys.length; i += 1) {
    if (!SAMPLE_REQUIRED_KEYS.has(ownKeys[i])) {
      return deepFreeze(fail('unknown_sample_field', { side, field: ownKeys[i] }));
    }
  }

  if (sample.ok !== true) return deepFreeze(fail('sample_not_ok', { side }));
  if (sample.schemaVersion !== WORLD_SAMPLE_SCHEMA_VERSION) {
    return deepFreeze(fail('incompatible_schema_version', { side, schemaVersion: sample.schemaVersion }));
  }
  if (typeof sample.caseId !== 'string' || !CASE_ID_SET.has(sample.caseId)) {
    return deepFreeze(fail('unknown_case_id', { side, caseId: sample.caseId }));
  }
  const expectedCategory = CASE_REGISTRY[sample.caseId].category;
  if (sample.category !== expectedCategory) {
    return deepFreeze(fail('category_mismatch', { side, category: sample.category, expectedCategory }));
  }

  if (
    !isPlainObject(sample.entryPoint) ||
    sample.entryPoint.id !== sample.caseId ||
    !isTrimmedNonEmpty(sample.entryPoint.module, 256) ||
    !isTrimmedNonEmpty(sample.entryPoint.symbol, 256)
  ) {
    return deepFreeze(fail('invalid_entry_point', { side }));
  }

  if (
    !isPlainObject(sample.comparability) ||
    !isTrimmedNonEmpty(sample.comparability.topology, 256) ||
    !isTrimmedNonEmpty(sample.comparability.lightingModel, 256) ||
    !isTrimmedNonEmpty(sample.comparability.units, 256) ||
    !isTrimmedNonEmpty(sample.comparability.outputKind, 256) ||
    !isTrimmedNonEmpty(sample.comparability.samplingStage, 256)
  ) {
    return deepFreeze(fail('invalid_comparability', { side }));
  }
  if (
    sample.comparability.voxelSizeMeters !== null &&
    (typeof sample.comparability.voxelSizeMeters !== 'number' ||
      !Number.isFinite(sample.comparability.voxelSizeMeters) ||
      sample.comparability.voxelSizeMeters <= 0)
  ) {
    return deepFreeze(fail('invalid_comparability', { side, field: 'voxelSizeMeters' }));
  }

  const env = sample.environment;
  if (
    !isPlainObject(env) ||
    !isTrimmedNonEmpty(env.runtimeEngine, 64) ||
    !isTrimmedNonEmpty(env.runtimeVersion, 64) ||
    !isTrimmedNonEmpty(env.v8Version, 64) ||
    !isTrimmedNonEmpty(env.appVersion, 64) ||
    !isNonNegSafeInt(env.generatorVersion) ||
    env.generatorVersion < 1 ||
    !isNonNegSafeInt(env.samplerVersion) ||
    env.samplerVersion < 1 ||
    !isSha256Hex(env.fingerprint) ||
    !isPlainObject(env.device) ||
    !isTrimmedNonEmpty(env.device.machineModel, 256) ||
    !isNonNegSafeInt(env.device.cpuCount) ||
    !isTrimmedNonEmpty(env.device.osType, 64) ||
    !isTrimmedNonEmpty(env.device.osRelease, 128) ||
    !isTrimmedNonEmpty(env.device.osPlatform, 64) ||
    !isTrimmedNonEmpty(env.device.arch, 64) ||
    !isNonNegSafeInt(env.device.totalMemoryBytes) ||
    typeof env.device.isSoftwareRenderer !== 'boolean' ||
    typeof env.device.hardwareEligible !== 'boolean'
  ) {
    return deepFreeze(fail('invalid_environment', { side }));
  }
  if (env.commit !== null && !isTrimmedNonEmpty(env.commit, 64)) {
    return deepFreeze(fail('invalid_environment', { side, field: 'commit' }));
  }
  if (env.device.gpuRenderer !== null && !isTrimmedNonEmpty(env.device.gpuRenderer, 256)) {
    return deepFreeze(fail('invalid_environment', { side, field: 'device.gpuRenderer' }));
  }

  if (
    !isPlainObject(sample.input) ||
    (!isTrimmedNonEmpty(sample.input.seed, MAX_SEED_LENGTH) && !Number.isSafeInteger(sample.input.seed)) ||
    !isTrimmedNonEmpty(sample.input.qualityTier, 32) ||
    !isPlainObject(sample.input.params) ||
    !isSha256Hex(sample.input.digest)
  ) {
    return deepFreeze(fail('invalid_input', { side }));
  }

  if (
    !isPlainObject(sample.sampling) ||
    !VALID_CACHE_STATES.has(sample.sampling.cacheState) ||
    !isNonNegSafeInt(sample.sampling.warmupIterations) ||
    !isNonNegSafeInt(sample.sampling.measuredIterations) ||
    sample.sampling.measuredIterations < 1 ||
    sample.sampling.sampleCount !== sample.sampling.measuredIterations
  ) {
    return deepFreeze(fail('invalid_sampling', { side }));
  }
  if (sample.sampling.cacheState === 'cold' && sample.sampling.warmupIterations > 0) {
    return deepFreeze(fail('cold_mode_forbids_warmup', { side }));
  }

  if (!isPlainObject(sample.coldStart) || !VALID_CACHE_STATES.has(sample.coldStart.moduleCacheState)) {
    return deepFreeze(fail('invalid_cold_start', { side }));
  }
  for (const k of ['importMs', 'setupMs', 'firstCallMs']) {
    const r = validateMetricRecord(sample.coldStart[k], `coldStart.${k}`, side);
    if (!r.ok) return deepFreeze(r);
  }
  if (!isSha256Hex(sample.coldStart.firstCallDigest)) {
    return deepFreeze(fail('invalid_cold_start', { side, field: 'firstCallDigest' }));
  }

  if (!isPlainObject(sample.warmup) || sample.warmup.iterations !== sample.sampling.warmupIterations) {
    return deepFreeze(fail('invalid_warmup', { side }));
  }
  const wt = validateMetricRecord(sample.warmup.totalMs, 'warmup.totalMs', side);
  if (!wt.ok) return deepFreeze(wt);

  if (
    !isPlainObject(sample.measured) ||
    sample.measured.phase !== sample.sampling.cacheState ||
    sample.measured.sampleCount !== sample.sampling.measuredIterations ||
    !isPlainObject(sample.measured.cpuMs) ||
    sample.measured.cpuMs.count !== sample.sampling.measuredIterations
  ) {
    return deepFreeze(fail('invalid_measured', { side }));
  }
  for (let i = 0; i < CPU_STAT_FIELDS.length; i += 1) {
    const k = CPU_STAT_FIELDS[i];
    const r = validateMetricRecord(sample.measured.cpuMs[k], `measured.cpuMs.${k}`, side);
    if (!r.ok) return deepFreeze(r);
  }
  const c = sample.measured.cpuMs;
  if (
    c.minMs.status === 'observed' &&
    c.p50Ms.status === 'observed' &&
    c.p95Ms.status === 'observed' &&
    c.p99Ms.status === 'observed' &&
    c.maxMs.status === 'observed'
  ) {
    if (
      c.minMs.value > c.p50Ms.value ||
      c.p50Ms.value > c.p95Ms.value ||
      c.p95Ms.value > c.p99Ms.value ||
      c.p99Ms.value > c.maxMs.value
    ) {
      return deepFreeze(fail('invalid_cpu_percentile_order', { side }));
    }
  }
  if (
    !Array.isArray(c.samplesMs) ||
    c.samplesMs.length !== sample.sampling.measuredIterations ||
    c.samplesMs.some((v) => !isNonNegFinite(v))
  ) {
    return deepFreeze(fail('invalid_cpu_samples', { side }));
  }

  const gpuCheck = validateGpuBlock(sample.gpu, env, side);
  if (!gpuCheck.ok) return deepFreeze(gpuCheck);

  if (!isPlainObject(sample.memory)) return deepFreeze(fail('invalid_memory', { side }));
  for (const k of ['rssBytesBefore', 'rssBytesAfter', 'heapUsedBytesBefore', 'heapUsedBytesAfter']) {
    const r = validateMetricRecord(sample.memory[k], `memory.${k}`, side);
    if (!r.ok) return deepFreeze(r);
  }
  const hd = validateMetricRecord(sample.memory.heapDeltaBytes, 'memory.heapDeltaBytes', side, { allowNegative: true });
  if (!hd.ok) return deepFreeze(hd);

  if (expectedCategory === 'meshing') {
    if (!isPlainObject(sample.geometry)) return deepFreeze(fail('missing_geometry_metrics', { side }));
    for (let i = 0; i < GEOMETRY_METRIC_FIELDS.length; i += 1) {
      const k = GEOMETRY_METRIC_FIELDS[i];
      const r = validateMetricRecord(sample.geometry[k], `geometry.${k}`, side);
      if (!r.ok) return deepFreeze(r);
    }
  } else if (sample.geometry !== null) {
    return deepFreeze(fail('unexpected_geometry_metrics', { side }));
  }

  if (expectedCategory === 'ai') {
    if (!isPlainObject(sample.ai)) return deepFreeze(fail('missing_ai_metrics', { side }));
    for (let i = 0; i < AI_METRIC_FIELDS.length; i += 1) {
      const k = AI_METRIC_FIELDS[i];
      const r = validateMetricRecord(sample.ai[k], `ai.${k}`, side);
      if (!r.ok) return deepFreeze(r);
    }
  } else if (sample.ai !== null) {
    return deepFreeze(fail('unexpected_ai_metrics', { side }));
  }

  if (!isPlainObject(sample.result) || !isSha256Hex(sample.result.digest) || !isPlainObject(sample.result.summary)) {
    return deepFreeze(fail('invalid_result', { side }));
  }

  if (!Array.isArray(sample.meshingPaths) || sample.meshingPaths.length !== 3) {
    return deepFreeze(fail('invalid_meshing_paths', { side }));
  }

  if (sample.budgetScopes !== null) {
    if (!isPlainObject(sample.budgetScopes) || !isPlainObject(sample.budgetScopes.accounting)) {
      return deepFreeze(fail('invalid_budget_scopes', { side }));
    }
    const acc = sample.budgetScopes.accounting;
    if (acc.additiveAcrossSystems !== false || acc.combinedTotalBytes !== null || acc.combinedTotalDrawCalls !== null) {
      return deepFreeze(fail('merged_budget_forbidden', { side }));
    }
    if (!Array.isArray(sample.budgetScopes.systems) || sample.budgetScopes.systems.length !== 4) {
      return deepFreeze(fail('invalid_budget_scopes', { side, field: 'systems' }));
    }
  }

  if (!isTrimmedNonEmpty(sample.capturedAtUtc, 64)) {
    return deepFreeze(fail('invalid_timestamp', { side }));
  }

  const deepUnknown = scanUnknownRecordsDeep(sample, side);
  if (!deepUnknown.ok) return deepFreeze(deepUnknown);

  return deepFreeze({ ok: true, caseId: sample.caseId, category: sample.category, hardwareEligible: gpuCheck.hardwareEligible });
}

function metricDelta(baseRec, candRec, unit) {
  const bOk = baseRec && baseRec.status === 'observed' && typeof baseRec.value === 'number' && Number.isFinite(baseRec.value);
  const cOk = candRec && candRec.status === 'observed' && typeof candRec.value === 'number' && Number.isFinite(candRec.value);
  if (!bOk || !cOk) {
    return {
      status: 'unknown',
      unit,
      before: bOk ? baseRec.value : null,
      after: cOk ? candRec.value : null,
      delta: null,
      deltaPct: null,
    };
  }
  const delta = round6(candRec.value - baseRec.value);
  const deltaPct = baseRec.value === 0 ? null : round3((delta / baseRec.value) * 100);
  return {
    status: 'observed',
    unit,
    before: baseRec.value,
    after: candRec.value,
    delta,
    deltaPct,
  };
}

/**
 * Compare two world samples strictly. Rejects invalid samples (including fake
 * GPU zeros) and marks samples incomparable whenever device, runtime, version,
 * case, entry point, topology, lighting, units, output kind, sampling stage,
 * cache state, seed, quality tier, input digest, or output digest differs.
 */
export function compareWorldSamples(baseline, candidate) {
  const bv = validateWorldSample(baseline, 'baseline');
  if (!bv.ok) return deepFreeze(Object.assign({}, bv, { comparable: false, deltas: null }));
  const cv = validateWorldSample(candidate, 'candidate');
  if (!cv.ok) return deepFreeze(Object.assign({}, cv, { comparable: false, deltas: null }));

  const deviceProjection = (s) => ({
    machineModel: s.environment.device.machineModel,
    cpuCount: s.environment.device.cpuCount,
    osType: s.environment.device.osType,
    osRelease: s.environment.device.osRelease,
    osPlatform: s.environment.device.osPlatform,
    arch: s.environment.device.arch,
    totalMemoryBytes: s.environment.device.totalMemoryBytes,
    gpuRenderer: s.environment.device.gpuRenderer,
    isSoftwareRenderer: s.environment.device.isSoftwareRenderer,
  });
  const runtimeProjection = (s) => ({
    runtimeEngine: s.environment.runtimeEngine,
    runtimeVersion: s.environment.runtimeVersion,
    v8Version: s.environment.v8Version,
  });
  const versionProjection = (s) => ({
    appVersion: s.environment.appVersion,
    commit: s.environment.commit,
    generatorVersion: s.environment.generatorVersion,
    samplerVersion: s.environment.samplerVersion,
  });
  const entryProjection = (s) => ({
    id: s.entryPoint.id,
    module: s.entryPoint.module,
    symbol: s.entryPoint.symbol,
  });
  const unitProjection = (s) => ({
    units: s.comparability.units,
    voxelSizeMeters: s.comparability.voxelSizeMeters,
  });

  const checks = [
    ['caseId', 'case_id_mismatch', baseline.caseId, candidate.caseId],
    ['entryPoint', 'entry_point_mismatch', entryProjection(baseline), entryProjection(candidate)],
    ['device', 'device_mismatch', deviceProjection(baseline), deviceProjection(candidate)],
    ['runtime', 'runtime_mismatch', runtimeProjection(baseline), runtimeProjection(candidate)],
    ['version', 'version_mismatch', versionProjection(baseline), versionProjection(candidate)],
    ['environmentFingerprint', 'environment_fingerprint_mismatch', baseline.environment.fingerprint, candidate.environment.fingerprint],
    ['topology', 'topology_mismatch', baseline.comparability.topology, candidate.comparability.topology],
    ['lightingModel', 'lighting_mismatch', baseline.comparability.lightingModel, candidate.comparability.lightingModel],
    ['units', 'unit_mismatch', unitProjection(baseline), unitProjection(candidate)],
    ['outputKind', 'output_kind_mismatch', baseline.comparability.outputKind, candidate.comparability.outputKind],
    ['samplingStage', 'sampling_stage_mismatch', baseline.comparability.samplingStage, candidate.comparability.samplingStage],
    ['cacheState', 'cache_state_mismatch', baseline.sampling.cacheState, candidate.sampling.cacheState],
    ['seed', 'seed_mismatch', { value: baseline.input.seed, type: typeof baseline.input.seed }, { value: candidate.input.seed, type: typeof candidate.input.seed }],
    ['qualityTier', 'quality_tier_mismatch', baseline.input.qualityTier, candidate.input.qualityTier],
    ['inputDigest', 'input_digest_mismatch', baseline.input.digest, candidate.input.digest],
    ['resultDigest', 'output_digest_mismatch', baseline.result.digest, candidate.result.digest],
  ];

  const mismatches = [];
  for (let i = 0; i < checks.length; i += 1) {
    const [field, reason, a, b] = checks[i];
    if (canonicalJson(a) !== canonicalJson(b)) {
      mismatches.push({ field, reason, baseline: a, candidate: b });
    }
  }
  mismatches.sort((a, b) => compareStrings(a.field, b.field));

  if (mismatches.length > 0) {
    const reasons = Array.from(new Set(mismatches.map((m) => m.reason))).sort(compareStrings);
    return deepFreeze(fail('incomparable_samples', {
      comparable: false,
      outputEquivalent: baseline.result.digest === candidate.result.digest,
      mismatchCount: mismatches.length,
      incomparabilityReasons: reasons,
      mismatches,
      deltas: null,
    }));
  }

  const cpuDeltas = {};
  for (let i = 0; i < CPU_STAT_FIELDS.length; i += 1) {
    const k = CPU_STAT_FIELDS[i];
    cpuDeltas[k] = metricDelta(baseline.measured.cpuMs[k], candidate.measured.cpuMs[k], 'ms');
  }

  const gpuDeltas = {};
  for (let i = 0; i < GPU_TIMING_FIELDS.length; i += 1) {
    const k = GPU_TIMING_FIELDS[i];
    gpuDeltas[k] = metricDelta(baseline.gpu.timing[k], candidate.gpu.timing[k], 'ms');
  }
  for (let i = 0; i < GPU_SCALAR_FIELDS.length; i += 1) {
    const k = GPU_SCALAR_FIELDS[i];
    gpuDeltas[k] = metricDelta(baseline.gpu[k], candidate.gpu[k], baseline.gpu[k].unit);
  }

  let geometryDeltas = null;
  if (baseline.geometry && candidate.geometry) {
    geometryDeltas = {};
    for (let i = 0; i < GEOMETRY_METRIC_FIELDS.length; i += 1) {
      const k = GEOMETRY_METRIC_FIELDS[i];
      geometryDeltas[k] = metricDelta(baseline.geometry[k], candidate.geometry[k], baseline.geometry[k].unit);
    }
  }

  let aiDeltas = null;
  if (baseline.ai && candidate.ai) {
    aiDeltas = {};
    for (let i = 0; i < AI_METRIC_FIELDS.length; i += 1) {
      const k = AI_METRIC_FIELDS[i];
      aiDeltas[k] = metricDelta(baseline.ai[k], candidate.ai[k], baseline.ai[k].unit);
    }
  }

  const gpuMeasuredOnBoth =
    baseline.gpu.measured === true &&
    candidate.gpu.measured === true &&
    baseline.gpu.timing.status === 'observed' &&
    candidate.gpu.timing.status === 'observed';
  const hardwareVerified = bv.hardwareEligible && cv.hardwareEligible;
  const blockingGaps = [];
  if (!gpuMeasuredOnBoth) blockingGaps.push('gpu_timing_unknown');
  if (!hardwareVerified) blockingGaps.push('software_or_headless_runtime');
  blockingGaps.sort(compareStrings);

  return deepFreeze({
    ok: true,
    comparable: true,
    caseId: baseline.caseId,
    inputDigest: baseline.input.digest,
    resultDigest: baseline.result.digest,
    outputEquivalent: true,
    incomparabilityReasons: [],
    mismatches: [],
    deltas: {
      cpuMs: cpuDeltas,
      gpu: gpuDeltas,
      geometry: geometryDeltas,
      ai: aiDeltas,
    },
    evidenceSummary: {
      hardwareVerified,
      gpuMeasuredOnBoth,
      canConcludeGpuSpeedup: gpuMeasuredOnBoth && hardwareVerified,
      blockingGaps,
    },
  });
}

function cloneSampleMutable(sample) {
  return JSON.parse(JSON.stringify(sample));
}

/**
 * Run a compact deterministic self-check across all four real entry points:
 * - runs each case twice with identical inputs and verifies matching digests
 * - verifies GPU telemetry is strictly unknown (null, never 0)
 * - verifies all 4 budget systems remain non-additive
 * - verifies rejection of fake GPU zeros, non-null unknown values, mixed-device
 *   comparisons, cross-case meshing comparisons, cache-state mismatches, seed
 *   mismatches, accessors, dangerous keys, and merged budgets.
 */
export async function runWorldSampleSelfCheck() {
  const caseConfigs = [
    { caseId: 'voxel_craft_kernel', seed: DEFAULT_SEED, iterations: 2, warmup: 1, dims: { x: 8, y: 8, z: 8 } },
    { caseId: 'voxel_mesher_and_shaders', seed: DEFAULT_SEED, iterations: 2, warmup: 1, dims: { x: 8, y: 8, z: 8 } },
    { caseId: 'micro_voxel_diorama', seed: DEFAULT_SEED, iterations: 2, warmup: 1, cx: 0, cz: 0, lod: 0 },
    { caseId: 'raid_ai_24', seed: DEFAULT_SEED, iterations: 2, warmup: 1, unitCount: 24, humanCount: 4, stepsPerIteration: 2 },
  ];

  const firstSamples = {};
  const cases = [];
  const repeats = [];
  let allPassed = true;

  for (let i = 0; i < caseConfigs.length; i += 1) {
    const cfg = caseConfigs[i];
    const r1 = await runWorldSample(cfg);
    if (!r1.ok) {
      allPassed = false;
      cases.push({ caseId: cfg.caseId, ok: false, reason: r1.reason, detail: r1.detail ?? null });
      continue;
    }
    firstSamples[cfg.caseId] = r1;
    const gpuUnknownOk =
      r1.gpu.measured === false &&
      r1.gpu.timing.available === false &&
      r1.gpu.timing.status === 'unknown' &&
      GPU_TIMING_FIELDS.every((k) => r1.gpu.timing[k].status === 'unknown' && r1.gpu.timing[k].value === null) &&
      GPU_SCALAR_FIELDS.every((k) => r1.gpu[k].status === 'unknown' && r1.gpu[k].value === null);
    const aiOk = cfg.caseId !== 'raid_ai_24' || (
      r1.ai.unitCount.value === 24 &&
      r1.ai.humanProposalCount.value === 0 &&
      r1.ai.decisionCountPerIteration.value > 0
    );
    const caseOk = r1.ok && gpuUnknownOk && aiOk;
    if (!caseOk) allPassed = false;
    cases.push({
      caseId: cfg.caseId,
      ok: caseOk,
      gpuUnknownOk,
      aiOk,
      p50Ms: r1.measured.cpuMs.p50Ms.value,
      p95Ms: r1.measured.cpuMs.p95Ms.value,
      inputDigest: r1.input.digest.slice(0, 12),
      resultDigest: r1.result.digest.slice(0, 12),
      summary: r1.result.summary,
    });

    const r2 = await runWorldSample(cfg);
    const cmp = r2.ok ? compareWorldSamples(r1, r2) : { ok: false, comparable: false, reason: r2.reason };
    const repOk = Boolean(cmp.ok && cmp.comparable && cmp.outputEquivalent);
    if (!repOk) allPassed = false;
    repeats.push({
      caseId: cfg.caseId,
      ok: repOk,
      comparable: Boolean(cmp.comparable),
      outputEquivalent: Boolean(cmp.outputEquivalent),
      reason: cmp.ok ? null : cmp.reason,
    });
  }

  const refSample = firstSamples.voxel_craft_kernel || firstSamples.raid_ai_24 || null;
  const budgetScopes = refSample ? refSample.budgetScopes : null;
  const budgetCheck = {
    ok: Boolean(
      budgetScopes &&
      budgetScopes.accounting.systemCount === 4 &&
      budgetScopes.accounting.additiveAcrossSystems === false &&
      budgetScopes.accounting.combinedTotalBytes === null &&
      budgetScopes.accounting.combinedTotalDrawCalls === null
    ),
    systemCount: budgetScopes ? budgetScopes.accounting.systemCount : null,
    additiveAcrossSystems: budgetScopes ? budgetScopes.accounting.additiveAcrossSystems : null,
  };
  if (!budgetCheck.ok) allPassed = false;

  const rejectionChecks = [];
  const recordRejection = (id, passed, actualReason) => {
    if (!passed) allPassed = false;
    rejectionChecks.push({ id, ok: passed, reason: actualReason ?? null });
  };

  if (refSample) {
    const fakeGpuObsZero = cloneSampleMutable(refSample);
    fakeGpuObsZero.gpu.timing.p50Ms = { value: 0, unit: 'ms', status: 'observed', source: 'EXT_disjoint_timer_query_webgl2' };
    const res1 = validateWorldSample(fakeGpuObsZero);
    recordRejection('reject_fake_gpu_zero_observed', !res1.ok && res1.reason === 'fabricated_gpu_telemetry', res1.reason);

    const fakeGpuBareZero = cloneSampleMutable(refSample);
    fakeGpuBareZero.gpu.vramBytes = 0;
    const res1b = validateWorldSample(fakeGpuBareZero);
    recordRejection('reject_fake_gpu_bare_zero', !res1b.ok && res1b.reason === 'fabricated_gpu_zero', res1b.reason);

    const fakeUnknownZero = cloneSampleMutable(refSample);
    fakeUnknownZero.gpu.vramBytes = { value: 0, unit: 'bytes', status: 'unknown', source: 'WebGLRenderer', reason: 'missing' };
    const res2 = validateWorldSample(fakeUnknownZero);
    recordRejection('reject_unknown_with_zero_value', !res2.ok && res2.reason === 'fabricated_zero_for_unknown', res2.reason);

    const fakeGpuAvail = cloneSampleMutable(refSample);
    fakeGpuAvail.gpu.measured = true;
    const res3 = validateWorldSample(fakeGpuAvail);
    recordRejection('reject_gpu_measured_on_headless', !res3.ok && res3.reason === 'fabricated_gpu_telemetry', res3.reason);

    const otherDevice = cloneSampleMutable(refSample);
    otherDevice.environment.device.machineModel = 'Synthetic-Different-CPU-Model';
    otherDevice.environment.fingerprint = computeEnvironmentFingerprint(otherDevice.environment);
    const res4 = compareWorldSamples(refSample, otherDevice);
    recordRejection(
      'reject_mixed_device_comparison',
      !res4.ok && res4.comparable === false && Array.isArray(res4.incomparabilityReasons) && res4.incomparabilityReasons.includes('device_mismatch'),
      res4.incomparabilityReasons ? res4.incomparabilityReasons.join(',') : res4.reason
    );

    const coldCand = cloneSampleMutable(refSample);
    coldCand.sampling.cacheState = 'cold';
    coldCand.sampling.warmupIterations = 0;
    coldCand.warmup.iterations = 0;
    coldCand.measured.phase = 'cold';
    const res5 = compareWorldSamples(refSample, coldCand);
    recordRejection(
      'reject_cache_state_mismatch',
      !res5.ok && res5.comparable === false && Array.isArray(res5.incomparabilityReasons) && res5.incomparabilityReasons.includes('cache_state_mismatch'),
      res5.incomparabilityReasons ? res5.incomparabilityReasons.join(',') : res5.reason
    );

    const otherSeed = cloneSampleMutable(refSample);
    otherSeed.input.seed = 'DIFFERENT-SEED-9999';
    const res6 = compareWorldSamples(refSample, otherSeed);
    recordRejection(
      'reject_seed_mismatch',
      !res6.ok && res6.comparable === false && Array.isArray(res6.incomparabilityReasons) && res6.incomparabilityReasons.includes('seed_mismatch'),
      res6.incomparabilityReasons ? res6.incomparabilityReasons.join(',') : res6.reason
    );

    const mergedBudget = cloneSampleMutable(refSample);
    mergedBudget.budgetScopes.accounting.additiveAcrossSystems = true;
    const res7 = validateWorldSample(mergedBudget);
    recordRejection('reject_merged_budget', !res7.ok && res7.reason === 'merged_budget_forbidden', res7.reason);
  } else {
    recordRejection('reference_sample_available', false, 'no_reference_sample');
  }

  if (firstSamples.voxel_craft_kernel && firstSamples.voxel_mesher_and_shaders) {
    const cross = compareWorldSamples(firstSamples.voxel_craft_kernel, firstSamples.voxel_mesher_and_shaders);
    const hasExpected =
      Array.isArray(cross.incomparabilityReasons) &&
      cross.incomparabilityReasons.includes('topology_mismatch') &&
      cross.incomparabilityReasons.includes('lighting_mismatch') &&
      cross.incomparabilityReasons.includes('unit_mismatch');
    recordRejection(
      'reject_cross_mesher_comparison',
      !cross.ok && cross.comparable === false && hasExpected,
      cross.incomparabilityReasons ? cross.incomparabilityReasons.join(',') : cross.reason
    );
  }

  if (firstSamples.voxel_mesher_and_shaders && firstSamples.micro_voxel_diorama) {
    const crossStage = compareWorldSamples(firstSamples.voxel_mesher_and_shaders, firstSamples.micro_voxel_diorama);
    recordRejection(
      'reject_cross_stage_diorama_comparison',
      !crossStage.ok && crossStage.comparable === false && Array.isArray(crossStage.incomparabilityReasons) && crossStage.incomparabilityReasons.includes('sampling_stage_mismatch'),
      crossStage.incomparabilityReasons ? crossStage.incomparabilityReasons.join(',') : crossStage.reason
    );
  }

  const accessorOpts = { caseId: 'voxel_craft_kernel' };
  Object.defineProperty(accessorOpts, 'seed', { enumerable: true, get() { return 'evil'; } });
  const accRes = await runWorldSample(accessorOpts);
  recordRejection('reject_accessor_option', !accRes.ok && accRes.reason === 'invalid_accessor', accRes.reason);

  const protoOpts = JSON.parse('{"caseId":"voxel_craft_kernel","__proto__":{"polluted":true}}');
  const protoRes = await runWorldSample(protoOpts);
  recordRejection('reject_dangerous_key_option', !protoRes.ok && protoRes.reason === 'dangerous_key', protoRes.reason);

  return deepFreeze({
    ok: allPassed,
    schemaVersion: WORLD_SAMPLE_SCHEMA_VERSION,
    checkedAtUtc: new Date().toISOString(),
    cases,
    repeats,
    budgetCheck,
    rejectionChecks,
    summary: {
      casesPassed: cases.filter((c) => c.ok).length,
      casesTotal: cases.length,
      repeatsPassed: repeats.filter((r) => r.ok).length,
      repeatsTotal: repeats.length,
      rejectionsPassed: rejectionChecks.filter((r) => r.ok).length,
      rejectionsTotal: rejectionChecks.length,
    },
  });
}

function formatSingleSampleText(sample, lines) {
  lines.push(`Case: ${sample.caseId} (${sample.category}) | ok=${sample.ok}`);
  lines.push(`  entry: ${sample.entryPoint.module} :: ${sample.entryPoint.symbol}`);
  lines.push(`  env: ${sample.environment.runtimeEngine} ${sample.environment.runtimeVersion} | ${sample.environment.device.machineModel} (${sample.environment.device.osPlatform}/${sample.environment.device.arch}) | commit=${sample.environment.commit ?? 'none'}`);
  lines.push(`  fingerprint: ${sample.environment.fingerprint.slice(0, 16)} | seed=${JSON.stringify(sample.input.seed)} | inputDigest=${sample.input.digest.slice(0, 16)}`);
  lines.push(`  coldStart: module=${sample.coldStart.moduleCacheState} import=${sample.coldStart.importMs.value}ms setup=${sample.coldStart.setupMs.value}ms firstCall=${sample.coldStart.firstCallMs.value}ms`);
  lines.push(`  warmup: iterations=${sample.warmup.iterations} total=${sample.warmup.totalMs.value}ms (excluded)`);
  const cpu = sample.measured.cpuMs;
  lines.push(`  measured (${sample.sampling.cacheState}, n=${cpu.count}): min=${cpu.minMs.value}ms p50=${cpu.p50Ms.value}ms p95=${cpu.p95Ms.value}ms p99=${cpu.p99Ms.value}ms max=${cpu.maxMs.value}ms mean=${cpu.meanMs.value}ms [observed]`);
  if (sample.geometry) {
    lines.push(`  geometry: quads=${sample.geometry.quadCount.value} tris=${sample.geometry.triangleCount.value} verts=${sample.geometry.vertexCount.value} rawFaces=${sample.geometry.rawExposedFaceCount.value} cpuBytes=${sample.geometry.cpuBufferBytes.value} voxelSize=${sample.geometry.voxelSizeMeters.value}m`);
  }
  if (sample.ai) {
    lines.push(`  ai: units=${sample.ai.unitCount.value} (ai=${sample.ai.aiControlledCount.value}, human=${sample.ai.humanControlledCount.value}) steps=${sample.ai.stepsPerIteration.value} decisions=${sample.ai.decisionCountPerIteration.value}/iter total=${sample.ai.totalDecisionsMeasured.value} humanProposals=${sample.ai.humanProposalCount.value}`);
  }
  lines.push(`  gpu: measured=${sample.gpu.measured} timing=${sample.gpu.timing.status} vram=${sample.gpu.vramBytes.status} (never 0 when unavailable)`);
  lines.push(`  resultDigest: ${sample.result.digest.slice(0, 16)} | stage=${sample.comparability.samplingStage}`);
  if (sample.budgetScopes) {
    lines.push(`  budgets: systems=${sample.budgetScopes.accounting.systemCount} additive=${sample.budgetScopes.accounting.additiveAcrossSystems} tier=${sample.budgetScopes.tier}`);
  }
}

function formatComparisonText(cmp, lines) {
  lines.push(`Comparison: comparable=${cmp.comparable} | ok=${cmp.ok}`);
  if (!cmp.ok) {
    lines.push(`  reason: ${cmp.reason}`);
    if (Array.isArray(cmp.incomparabilityReasons) && cmp.incomparabilityReasons.length > 0) {
      lines.push(`  incomparabilityReasons: ${cmp.incomparabilityReasons.join(', ')}`);
    }
    return;
  }
  lines.push(`  case: ${cmp.caseId} | outputEquivalent=${cmp.outputEquivalent} | inputDigest=${cmp.inputDigest.slice(0, 16)}`);
  const d = cmp.deltas.cpuMs;
  lines.push(`  cpuDelta: p50=${d.p50Ms.before}ms -> ${d.p50Ms.after}ms (${d.p50Ms.delta >= 0 ? '+' : ''}${d.p50Ms.delta}ms), p95=${d.p95Ms.before}ms -> ${d.p95Ms.after}ms (${d.p95Ms.delta >= 0 ? '+' : ''}${d.p95Ms.delta}ms)`);
  lines.push(`  gpuDelta: p50=${cmp.deltas.gpu.p50Ms.status} | canConcludeGpuSpeedup=${cmp.evidenceSummary.canConcludeGpuSpeedup}`);
}

/**
 * Format any CLI payload (single sample, repeat wrapper, comparison, validation,
 * case list, self-check, or error envelope) into concise deterministic text.
 */
export function formatWorldSampleText(payload) {
  const lines = [];
  if (!payload || typeof payload !== 'object') return 'invalid payload';
  if (Array.isArray(payload.cases) && payload.rejectionChecks) {
    lines.push(`World Sample Self-Check: ok=${payload.ok} (schema=${payload.schemaVersion})`);
    for (let i = 0; i < payload.cases.length; i += 1) {
      const c = payload.cases[i];
      if (!c.ok) {
        lines.push(`  [FAIL] case ${c.caseId}: ${c.reason ?? 'check_failed'}`);
      } else {
        lines.push(`  [PASS] case ${c.caseId}: p50=${c.p50Ms}ms p95=${c.p95Ms}ms gpuUnknown=${c.gpuUnknownOk} digest=${c.resultDigest}`);
      }
    }
    for (let i = 0; i < payload.repeats.length; i += 1) {
      const r = payload.repeats[i];
      lines.push(`  [${r.ok ? 'PASS' : 'FAIL'}] repeat ${r.caseId}: comparable=${r.comparable} outputEquivalent=${r.outputEquivalent}`);
    }
    lines.push(`  [${payload.budgetCheck.ok ? 'PASS' : 'FAIL'}] budgets: systems=${payload.budgetCheck.systemCount} additive=${payload.budgetCheck.additiveAcrossSystems}`);
    for (let i = 0; i < payload.rejectionChecks.length; i += 1) {
      const r = payload.rejectionChecks[i];
      lines.push(`  [${r.ok ? 'PASS' : 'FAIL'}] ${r.id}: ${r.reason}`);
    }
    const s = payload.summary;
    lines.push(`Summary: cases=${s.casesPassed}/${s.casesTotal} repeats=${s.repeatsPassed}/${s.repeatsTotal} rejections=${s.rejectionsPassed}/${s.rejectionsTotal}`);
    return lines.join('\n');
  }
  if (Array.isArray(payload.caseList)) {
    lines.push(`World Sample Cases (schema=${payload.schemaVersion}):`);
    for (let i = 0; i < payload.caseList.length; i += 1) {
      const c = payload.caseList[i];
      lines.push(`  - ${c.id} [${c.category}] (${c.samplingStage}): ${c.module} :: ${c.symbol}`);
    }
    return lines.join('\n');
  }
  if (payload.sample && payload.repeatSample) {
    formatSingleSampleText(payload.sample, lines);
    lines.push('');
    formatSingleSampleText(payload.repeatSample, lines);
    lines.push('');
    formatComparisonText(payload.comparison, lines);
    return lines.join('\n');
  }
  if (payload.comparison && !payload.sample) {
    formatComparisonText(payload.comparison, lines);
    return lines.join('\n');
  }
  if (payload.validation) {
    lines.push(`Validation: ok=${payload.validation.ok}${payload.validation.reason ? ` reason=${payload.validation.reason}` : ''}`);
    return lines.join('\n');
  }
  if (payload.ok === true && payload.caseId && payload.measured) {
    formatSingleSampleText(payload, lines);
    return lines.join('\n');
  }
  if (payload.ok === false) {
    lines.push(`Error: ${payload.reason || 'unknown_error'}`);
    if (payload.field) lines.push(`  field: ${payload.field}`);
    if (payload.caseId) lines.push(`  caseId: ${payload.caseId}`);
    if (Array.isArray(payload.incomparabilityReasons) && payload.incomparabilityReasons.length > 0) {
      lines.push(`  incomparabilityReasons: ${payload.incomparabilityReasons.join(', ')}`);
    }
    if (payload.detail) lines.push(`  detail: ${payload.detail}`);
    return lines.join('\n');
  }
  return JSON.stringify(payload, null, 2);
}
