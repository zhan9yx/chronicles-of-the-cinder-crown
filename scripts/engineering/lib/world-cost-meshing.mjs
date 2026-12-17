/**
 * @file scripts/engineering/lib/world-cost-meshing.mjs
 * Meshing-path accounting (3 greedy meshers), isolated pack descriptor import
 * probing (reusing `intake-catalog.mjs#observe`), 4-system GPU/render/shader/culling
 * budget attribution, and telemetry availability reporting.
 *
 * Design notes:
 * - Zero dependencies on sibling `world-cost*.mjs` modules (acyclic DAG).
 * - Heavy Three.js modules (`DesktopRenderBudgetManager.js`,
 *   `PerformanceAndCullingOptimizer3D.js`) are dynamically imported inside
 *   `try/catch` so callers without `node_modules` degrade honestly to `unknown`.
 * - Strictly separates `observed`, `estimated`, and `unknown`. Unsampled meshing
 *   paths and offline live budget measurements stay `value: null, status: 'unknown'`
 *   (never fabricated as `0`), and configured ceilings are never labeled as live
 *   measurements or summed across overlapping budget systems.
 */

import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';

import {
  BUDGET_PROFILES,
  computeViewportBudget,
  getRenderQualityPreset,
  normalizeRenderQualityTier,
} from '../../../src/engine/RenderBudget.js';
import { SHADER_QUALITY_PRESETS } from '../../../src/engine/ShaderQuality.js';
import {
  STREAMING_FALLBACK_REASONS,
  STREAMING_TIER_LIMITS,
  streamingOptions,
} from '../../../src/workers/StreamingPolicy.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CLI_SCRIPT_PATH = path.resolve(__dirname, '../inspect-world-cost.mjs');
const REPO_ROOT = path.resolve(__dirname, '../../..');

export const PROBE_SENTINEL = '__WORLD_COST_PROBE__=';

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const KNOWN_TIERS = new Set(['low', 'standard', 'balanced', 'medium', 'high']);
const TIER_TO_SHADER = Object.freeze({
  low: 'LOW',
  standard: 'MEDIUM',
  high: 'HIGH',
});
const TIER_TO_DESKTOP = Object.freeze({
  low: 'low',
  standard: 'balanced',
  high: 'high',
});
const SORTED_STREAMING_FALLBACK_REASONS = Object.freeze(
  Array.from(new Set(Object.values(STREAMING_FALLBACK_REASONS))).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
);

// Matches `src/core/asset_runtime/AssetCadence.js` (`distanceLevel`, `animationDue`, `wantsInterior`).
const ASSET_CADENCE_THRESHOLDS_M = Object.freeze({
  lod0MaxM: 35,
  lod1MaxM: 95,
  lod2MaxM: 240,
  midRateIntervalSec: Number((1 / 12).toFixed(6)),
  interiorEnterDefaultM: 8,
  interiorLeaveDefaultM: 13,
});

const MESHING_DOUBLE_COUNT_NOTE =
  'Do not sum meshWithBakedAO, buildGreedyVoxelGeometry, and fastBuildGreedyGeometry into one total when any path is unknown; keep separate until sampled together on the same scene.';

const BUDGET_SYSTEM_IDS = Object.freeze([
  'desktop_asset_runtime',
  'render_budget',
  'shader_quality',
  'performance_and_culling_optimizer',
]);

function fail(reason, extra) {
  return Object.assign({ ok: false, reason }, extra || {});
}

function hasOwn(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function cleanZero(v) {
  return v === 0 ? 0 : v;
}

function isPlainObject(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isSafePlainSample(value, seen = new Set()) {
  if (!isPlainObject(value)) return false;
  if (seen.has(value)) return false;
  seen.add(value);
  const keys = Reflect.ownKeys(value);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string') return false;
    if (DANGEROUS_KEYS.has(key)) return false;
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return false;
    const v = desc.value;
    if (v && typeof v === 'object') {
      if (Array.isArray(v)) {
        for (let j = 0; j < v.length; j += 1) {
          if (!(j in v)) return false;
          if (v[j] && typeof v[j] === 'object' && !isSafePlainSample(v[j], seen)) return false;
        }
      } else if (!isSafePlainSample(v, seen)) {
        return false;
      }
    }
  }
  return true;
}

export function observed(value, unit, source, note) {
  const rec = { value, unit, status: 'observed', source };
  if (note) rec.note = note;
  return rec;
}

export function estimated(value, unit, source, basis) {
  return { value, unit, status: 'estimated', source, basis };
}

export function unknown(unit, source, reason) {
  return { value: null, unit, status: 'unknown', source, reason };
}

function readOptionalNonNegMetric(sample, keys, unit, source, { integer = false, unsampledReason }) {
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (!hasOwn(sample, key) || sample[key] === undefined || sample[key] === null) continue;
    const val = sample[key];
    if (typeof val !== 'number' || !Number.isFinite(val) || val < 0) {
      return { valid: false, record: unknown(unit, source, `invalid_sample_${key}`) };
    }
    if (integer && !Number.isSafeInteger(val)) {
      return { valid: false, record: unknown(unit, source, `invalid_sample_${key}`) };
    }
    return { valid: true, supplied: true, record: observed(cleanZero(val), unit, source) };
  }
  return { valid: true, supplied: false, record: unknown(unit, source, unsampledReason) };
}

function normalizeMeshingSample(rawSample, source) {
  if (rawSample === undefined || rawSample === null) {
    return {
      sampled: false,
      metrics: { status: 'unknown', source, reason: 'no_live_meshing_sample_supplied', data: null },
      accounting: {
        sampled: false,
        calls: unknown('calls', source, 'no_live_meshing_sample_supplied'),
        durationMs: unknown('ms', source, 'no_live_meshing_sample_supplied'),
        outputQuads: unknown('quads', source, 'no_live_meshing_sample_supplied'),
        outputTriangles: unknown('triangles', source, 'no_live_meshing_sample_supplied'),
        outputVertices: unknown('vertices', source, 'no_live_meshing_sample_supplied'),
        doubleCountNote: MESHING_DOUBLE_COUNT_NOTE,
      },
    };
  }
  if (!isSafePlainSample(rawSample)) {
    return {
      sampled: false,
      metrics: { status: 'unknown', source, reason: 'invalid_meshing_sample', data: null },
      accounting: {
        sampled: false,
        calls: unknown('calls', source, 'invalid_meshing_sample'),
        durationMs: unknown('ms', source, 'invalid_meshing_sample'),
        outputQuads: unknown('quads', source, 'invalid_meshing_sample'),
        outputTriangles: unknown('triangles', source, 'invalid_meshing_sample'),
        outputVertices: unknown('vertices', source, 'invalid_meshing_sample'),
        doubleCountNote: MESHING_DOUBLE_COUNT_NOTE,
      },
    };
  }
  const ownKeys = Object.keys(rawSample);
  if (ownKeys.length === 0) {
    return {
      sampled: false,
      metrics: { status: 'unknown', source, reason: 'empty_meshing_sample', data: null },
      accounting: {
        sampled: false,
        calls: unknown('calls', source, 'empty_meshing_sample'),
        durationMs: unknown('ms', source, 'empty_meshing_sample'),
        outputQuads: unknown('quads', source, 'empty_meshing_sample'),
        outputTriangles: unknown('triangles', source, 'empty_meshing_sample'),
        outputVertices: unknown('vertices', source, 'empty_meshing_sample'),
        doubleCountNote: MESHING_DOUBLE_COUNT_NOTE,
      },
    };
  }

  const calls = readOptionalNonNegMetric(rawSample, ['calls', 'count'], 'calls', source, {
    integer: true,
    unsampledReason: 'metric_not_supplied',
  });
  const durationMs = readOptionalNonNegMetric(rawSample, ['durationMs', 'totalMs'], 'ms', source, {
    integer: false,
    unsampledReason: 'metric_not_supplied',
  });
  const outputQuads = readOptionalNonNegMetric(rawSample, ['outputQuads', 'quads', 'solidQuads'], 'quads', source, {
    integer: true,
    unsampledReason: 'metric_not_supplied',
  });
  const outputTriangles = readOptionalNonNegMetric(rawSample, ['outputTriangles', 'triangles'], 'triangles', source, {
    integer: true,
    unsampledReason: 'metric_not_supplied',
  });
  const outputVertices = readOptionalNonNegMetric(rawSample, ['outputVertices', 'vertices', 'vertexCount'], 'vertices', source, {
    integer: true,
    unsampledReason: 'metric_not_supplied',
  });

  if (!calls.valid || !durationMs.valid || !outputQuads.valid || !outputTriangles.valid || !outputVertices.valid) {
    return {
      sampled: false,
      metrics: { status: 'unknown', source, reason: 'invalid_meshing_sample_metric', data: null },
      accounting: {
        sampled: false,
        calls: calls.record,
        durationMs: durationMs.record,
        outputQuads: outputQuads.record,
        outputTriangles: outputTriangles.record,
        outputVertices: outputVertices.record,
        doubleCountNote: MESHING_DOUBLE_COUNT_NOTE,
      },
    };
  }

  return {
    sampled: true,
    metrics: { status: 'observed', source, data: Object.assign({}, rawSample) },
    accounting: {
      sampled: true,
      calls: calls.record,
      durationMs: durationMs.record,
      outputQuads: outputQuads.record,
      outputTriangles: outputTriangles.record,
      outputVertices: outputVertices.record,
      doubleCountNote: MESHING_DOUBLE_COUNT_NOTE,
    },
  };
}

/**
 * Measure a single pack descriptor import in the current process by reusing
 * `observe` from `./intake-catalog.mjs` (never copying the probe).
 * Production callers must NOT invoke this; use `inspectPackInSubprocess`.
 */
export async function probePackDescriptor(record, options = {}) {
  if (!record || typeof record !== 'object' || typeof record.packId !== 'string' || !record.packId.trim()) {
    return fail('invalid_pack_record');
  }
  const [{ observe }, { VoxelCraftGrid }] = await Promise.all([
    import('./intake-catalog.mjs'),
    import('../../../src/core/VoxelCraftKernel.js'),
  ]);

  const proto = VoxelCraftGrid.prototype;
  const originalMesh = proto.meshWithBakedAO;
  const startedAt = performance.now();
  let probeRestored = false;

  try {
    const result = await observe(record, options.loadDescriptor);
    probeRestored = proto.meshWithBakedAO === originalMesh;
    const durationMs = Number((performance.now() - startedAt).toFixed(3));
    if (!probeRestored) {
      return fail('probe_not_restored', {
        packId: record.packId,
        modulePath: record.modulePath ?? null,
        pid: process.pid,
        durationMs,
        probeRestored: false,
      });
    }
    return {
      ok: true,
      packId: result.descriptor?.packId ?? record.packId,
      domain: result.descriptor?.domain ?? record.domain ?? null,
      modulePath: record.modulePath ?? null,
      entryCount: Array.isArray(result.descriptor?.entries) ? result.descriptor.entries.length : 0,
      pid: process.pid,
      calls: result.calls,
      sites: result.sites,
      durationMs,
      probeRestored: true,
      instrumentedTarget: 'VoxelCraftGrid.prototype.meshWithBakedAO',
      scope: 'meshWithBakedAO_only',
      caveat: 'Only VoxelCraftGrid.prototype.meshWithBakedAO is instrumented via intake-catalog.observe; buildGreedyVoxelGeometry and fastBuildGreedyGeometry are not patched.',
      meshingPathCoverage: {
        meshWithBakedAO: {
          status: 'observed',
          instrumented: true,
          sampled: true,
          calls: result.calls,
          sites: result.sites,
          source: 'src/core/VoxelCraftKernel.js',
        },
        buildGreedyVoxelGeometry: {
          status: 'unknown',
          instrumented: false,
          sampled: false,
          calls: null,
          sites: null,
          source: 'src/engine/VoxelMesherAndShaders.js',
          reason: 'not_instrumented_by_intake_catalog_observe',
        },
        fastBuildGreedyGeometry: {
          status: 'unknown',
          instrumented: false,
          sampled: false,
          calls: null,
          sites: null,
          source: 'src/world/MicroVoxelDioramaBuilder.js',
          reason: 'module_private_not_instrumented_by_intake_catalog_observe',
        },
      },
      provenance: {
        calls: 'observed',
        sites: 'observed',
        durationMs: 'observed',
        entryCount: 'observed',
        buildGreedyVoxelGeometryCalls: 'unknown',
        fastBuildGreedyGeometryCalls: 'unknown',
      },
    };
  } catch (err) {
    probeRestored = proto.meshWithBakedAO === originalMesh;
    const durationMs = Number((performance.now() - startedAt).toFixed(3));
    return fail('descriptor_import_failed', {
      packId: record.packId,
      modulePath: record.modulePath ?? null,
      pid: process.pid,
      durationMs,
      probeRestored,
      error: err instanceof Error ? err.message : String(err),
    });
  }
}

/**
 * Probe a pack descriptor import in a fresh isolated Node child process so the
 * ESM cache starts clean and the parent process prototype is never touched.
 */
export function inspectPackInSubprocess(packId, options = {}) {
  if (typeof packId !== 'string' || !packId.trim() || /\s/.test(packId)) {
    return fail('invalid_pack_id', { packId });
  }
  const opts = isPlainObject(options) ? options : {};
  const args = [CLI_SCRIPT_PATH, '--internal-probe-pack', packId];
  if (typeof opts.manifestPath === 'string' && opts.manifestPath.trim()) {
    args.push('--manifest', path.resolve(opts.manifestPath));
  }
  const timeoutMs = Number.isFinite(opts.timeoutMs) && opts.timeoutMs > 0 ? opts.timeoutMs : 30000;
  const child = spawnSync(process.execPath, args, {
    cwd: opts.cwd || REPO_ROOT,
    encoding: 'utf8',
    timeout: timeoutMs,
    maxBuffer: 16 * 1024 * 1024,
  });

  if (child.error) {
    return fail('probe_subprocess_error', {
      packId,
      isolated: true,
      parentPid: process.pid,
      error: child.error.message,
    });
  }

  const lines = String(child.stdout || '').split(/\r?\n/);
  let payloadLine = null;
  for (let i = lines.length - 1; i >= 0; i -= 1) {
    if (lines[i].startsWith(PROBE_SENTINEL)) {
      payloadLine = lines[i].slice(PROBE_SENTINEL.length);
      break;
    }
  }
  if (!payloadLine) {
    return fail('probe_subprocess_failed', {
      packId,
      isolated: true,
      parentPid: process.pid,
      exitCode: child.status,
      signal: child.signal,
      stderr: String(child.stderr || '').trim().slice(0, 1000),
    });
  }

  let parsed;
  try {
    parsed = JSON.parse(payloadLine);
  } catch (err) {
    return fail('probe_output_invalid_json', {
      packId,
      isolated: true,
      parentPid: process.pid,
      error: err instanceof Error ? err.message : String(err),
    });
  }

  return Object.assign({}, parsed, {
    isolated: true,
    parentPid: process.pid,
    childPid: parsed.pid ?? null,
    sameProcess: parsed.pid === process.pid,
  });
}

export function parseViewportOption(raw) {
  if (raw === undefined || raw === null) return { ok: true, width: 1440, height: 900 };
  if (isPlainObject(raw)) {
    const w = Number(raw.width);
    const h = Number(raw.height);
    if (!Number.isInteger(w) || !Number.isInteger(h) || w <= 0 || h <= 0) {
      return fail('invalid_viewport');
    }
    return { ok: true, width: w, height: h };
  }
  const m = /^(\d+)x(\d+)$/i.exec(String(raw).trim());
  if (!m) return fail('invalid_viewport');
  const width = Number(m[1]);
  const height = Number(m[2]);
  if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0) {
    return fail('invalid_viewport');
  }
  return { ok: true, width, height };
}

async function loadDesktopProfiles() {
  try {
    const mod = await import('../../../src/core/asset_runtime/DesktopRenderBudgetManager.js');
    return {
      status: 'observed',
      source: 'src/core/asset_runtime/DesktopRenderBudgetManager.js#desktopProfiles',
      note: 'Configured static desktop caps; standard maps to balanced naming.',
      profiles: mod.desktopProfiles,
    };
  } catch (err) {
    return {
      status: 'unknown',
      source: 'src/core/asset_runtime/DesktopRenderBudgetManager.js#desktopProfiles',
      reason: 'desktop_budget_module_unavailable',
      detail: err instanceof Error ? err.message : String(err),
    };
  }
}

async function loadPerformanceOptimizerSnapshot() {
  const source = 'src/engine/PerformanceAndCullingOptimizer3D.js';
  try {
    const mod = await import('../../../src/engine/PerformanceAndCullingOptimizer3D.js');
    return {
      status: 'observed',
      source,
      note: 'Configured static LOD distance thresholds, decimation strides, and population design targets; not live runtime counts.',
      tierDistanceThresholds: mod.TIER_DISTANCE_THRESHOLDS,
      domainCullingThresholds: mod.V19_DOMAIN_CULLING_THRESHOLDS,
      aiParticleDecimationStrides: mod.AI_PARTICLE_DECIMATION_STRIDES,
      streamingChunkSizeM: mod.STREAMING_CHUNK_SIZE_M,
      populationTargetsV19: mod.WORLD_POPULATION_BUDGET_TARGETS_V19,
      populationTargetsV18: mod.WORLD_POPULATION_BUDGET_TARGETS_V18
        ? {
            vramPoolSoftCapBytes: mod.WORLD_POPULATION_BUDGET_TARGETS_V18.vramPoolSoftCapBytes,
            broadphaseCullCpuBudgetMs: mod.WORLD_POPULATION_BUDGET_TARGETS_V18.broadphaseCullCpuBudgetMs,
            frameCpuScheduleBudgetMs: mod.WORLD_POPULATION_BUDGET_TARGETS_V18.frameCpuScheduleBudgetMs,
          }
        : null,
    };
  } catch (err) {
    return {
      status: 'unknown',
      source,
      reason: 'performance_optimizer_module_unavailable',
      detail: err instanceof Error ? err.message : String(err),
    };
  }
}

function buildBudgetSystemsLedger({ tier, shaderKey, desktop, profile, preset, viewportBudget, shaderPreset, optimizer }) {
  const desktopKey = TIER_TO_DESKTOP[tier];
  const desktopActiveCaps = desktop.status === 'observed' && desktop.profiles
    ? {
        status: 'observed',
        kind: 'configured_ceiling',
        isLiveMeasurement: false,
        profileKey: desktopKey,
        values: desktop.profiles[desktopKey] ?? null,
      }
    : {
        status: 'unknown',
        kind: 'configured_ceiling',
        isLiveMeasurement: false,
        profileKey: desktopKey,
        reason: desktop.reason || 'desktop_budget_module_unavailable',
        values: null,
      };

  const optimizerThresholds = optimizer.status === 'observed' && optimizer.tierDistanceThresholds
    ? optimizer.tierDistanceThresholds
    : null;
  const optimizerVramCap = optimizer.status === 'observed' && optimizer.populationTargetsV18
    ? optimizer.populationTargetsV18.vramPoolSoftCapBytes
    : null;

  const budgetSystems = [
    {
      id: 'desktop_asset_runtime',
      modules: [
        'src/core/asset_runtime/DesktopRenderBudgetManager.js',
        'src/core/asset_runtime/AssetCadence.js',
        'src/core/asset_runtime/PackAssetRuntime.js',
      ],
      owner: 'PackWorldHydrator.assetRuntime (src/world/PackWorldHydrator.js)',
      scope: 'hydrated_pack_exterior_assets_and_rigs',
      tierNaming: {
        canonical: ['low', 'balanced', 'high'],
        activeForRequestedTier: desktopKey,
      },
      units: {
        vertices: 'vertices',
        triangles: 'triangles',
        calls: 'draw_calls',
        shadows: 'shadow_meshes',
        rigs: 'active_rigs',
        bytes: 'bytes',
        distanceThresholds: 'meters',
        animationCadence: 'seconds',
        interiorHysteresis: 'meters',
      },
      measurementSource: {
        configured: 'src/core/asset_runtime/DesktopRenderBudgetManager.js#desktopProfiles',
        live: 'src/core/asset_runtime/DesktopRenderBudgetManager.js#measureRenderCost,update',
        cadence: 'src/core/asset_runtime/AssetCadence.js',
      },
      ceilings: desktopActiveCaps,
      cadenceThresholds: {
        status: 'observed',
        kind: 'configured_threshold',
        isLiveMeasurement: false,
        values: ASSET_CADENCE_THRESHOLDS_M,
      },
      measured: {
        status: 'unknown',
        isLiveMeasurement: true,
        value: null,
        reason: 'requires_live_desktop_budget_manager_frame',
      },
      nonAdditiveWith: ['render_budget', 'performance_and_culling_optimizer'],
      overlapNote: 'Hydrated pack exterior draw calls, triangles, shadows, and attribute bytes are a subset of whole-scene WebGL totals governed by RenderBudget and overlap with PerformanceAndCullingOptimizer3D.',
    },
    {
      id: 'render_budget',
      modules: ['src/engine/RenderBudget.js'],
      owner: 'SceneRenderer3D.renderBudget (src/engine/SceneRenderer3D.js)',
      scope: 'whole_scene_renderer_and_acceptance_ceilings',
      tierNaming: {
        canonical: ['low', 'standard', 'high'],
        activeForRequestedTier: tier,
      },
      units: {
        dpr: 'ratio',
        effectiveDpr: 'ratio',
        pixelBudget: 'pixels',
        internalPixels: 'pixels',
        shadowMapSize: 'px',
        maxDrawCalls: 'draw_calls',
        maxShadowCalls: 'draw_calls',
        maxVisibleTriangles: 'triangles',
        maxTransparentPasses: 'passes',
        maxEstimatedGpuMib: 'MiB',
        maxSteadyJsHeapMib: 'MiB',
        estimatedFramebufferBytes: 'bytes',
        frameAndBootBudgets: 'ms',
        minSteadyFps: 'fps',
      },
      measurementSource: {
        configured: 'src/engine/RenderBudget.js#BUDGET_PROFILES,getRenderQualityPreset',
        analyticalEstimate: 'src/engine/RenderBudget.js#computeViewportBudget',
        live: 'src/engine/RenderBudget.js#getSnapshot',
      },
      ceilings: {
        status: 'observed',
        kind: 'configured_ceiling',
        isLiveMeasurement: false,
        profileKey: tier,
        values: {
          maxDrawCalls: preset.maxDrawCalls,
          maxShadowCalls: preset.maxShadowCalls,
          maxVisibleTriangles: preset.maxVisibleTriangles,
          maxTransparentPasses: preset.maxTransparentPasses,
          maxEstimatedGpuMib: profile.maxEstimatedGpuMib,
          maxSteadyJsHeapMib: profile.maxSteadyJsHeapMib,
          pixelBudget: preset.pixelBudget,
          shadowMapSize: preset.shadowMapSize,
          p95FrameMaxMs: profile.p95FrameMaxMs,
          p99FrameMaxMs: profile.p99FrameMaxMs,
          gpuFrameMaxMs: profile.gpuFrameMaxMs,
        },
        estimatedFramebufferBytes: viewportBudget.estimatedFramebufferBytes,
      },
      measured: {
        status: 'unknown',
        isLiveMeasurement: true,
        value: null,
        reason: 'requires_live_webgl_renderer_and_render_budget_snapshot',
      },
      nonAdditiveWith: ['desktop_asset_runtime', 'shader_quality', 'performance_and_culling_optimizer'],
      overlapNote: 'Whole-scene acceptance ceilings envelope hydrated packs, terrain, particles, and UI; do not add RenderBudget maxEstimatedGpuMib (MiB) to DesktopRenderBudgetManager bytes or optimizer vramPoolSoftCapBytes.',
    },
    {
      id: 'shader_quality',
      modules: [
        'src/engine/ShaderQuality.js',
        'src/engine/shaders/index.js',
      ],
      owner: 'SceneRenderer3D.shaderQualityTier (src/engine/SceneRenderer3D.js) & ShaderQualityController (src/engine/shaders/index.js)',
      scope: 'shader_defines_material_cache_and_compile_guard',
      tierNaming: {
        canonical: ['LOW', 'MEDIUM', 'HIGH'],
        activeForRequestedTier: shaderKey,
      },
      units: {
        relativeGpuCost: 'relative_weight',
        relativeCpuCost: 'relative_weight',
        targetPrograms: 'programs',
        featureMask: 'bitmask_6bit',
        compileTimeMs: 'ms',
        perFrameDefineMutations: 'count',
        perFrameRecompiles: 'count',
      },
      measurementSource: {
        configured: 'src/engine/ShaderQuality.js#SHADER_QUALITY_PRESETS',
        live: 'src/engine/ShaderQuality.js#ShaderQualityController.getDiagnostics',
      },
      ceilings: {
        status: 'estimated',
        kind: 'configured_relative_weight',
        isLiveMeasurement: false,
        profileKey: shaderKey,
        basis: 'configured_relative_weights_not_gpu_timer_query',
        values: {
          relativeGpuCost: shaderPreset.costProfile.relativeGpuCost,
          relativeCpuCost: shaderPreset.costProfile.relativeCpuCost,
          targetPrograms: shaderPreset.costProfile.targetPrograms,
        },
      },
      measured: {
        status: 'unknown',
        isLiveMeasurement: true,
        value: null,
        reason: 'requires_live_shader_quality_controller_diagnostics',
      },
      nonAdditiveWith: ['desktop_asset_runtime', 'render_budget', 'performance_and_culling_optimizer'],
      overlapNote: 'relativeGpuCost and relativeCpuCost are dimensionless configured weights, not milliseconds or GPU timer queries; never add them to RenderBudget ms budgets.',
    },
    {
      id: 'performance_and_culling_optimizer',
      modules: ['src/engine/PerformanceAndCullingOptimizer3D.js'],
      owner: 'Game.perfOptimizer (src/main.js)',
      scope: 'scene_entity_scheduler_adaptive_governor_and_culling',
      tierNaming: {
        canonical: ['LOD_TIER_0_FULL', 'LOD_TIER_1_MEDIUM', 'LOD_TIER_2_LOW', 'LOD_TIER_3_DORMANT'],
        activeForRequestedTier: 'distance_based_0_to_3',
      },
      units: {
        distanceThresholds: 'meters',
        decimationStrides: 'frames_per_tick',
        ringFrequencies: 'Hz',
        targetFps: 'fps',
        frameCpuScheduleBudgetMs: 'ms',
        broadphaseCullCpuBudgetMs: 'ms',
        vramPoolSoftCapBytes: 'bytes',
        maxDynamicSpellPointLights: 'lights',
        populationTargets: 'count',
      },
      measurementSource: {
        configured: 'src/engine/PerformanceAndCullingOptimizer3D.js#TIER_DISTANCE_THRESHOLDS,WORLD_POPULATION_BUDGET_TARGETS_V19',
        live: 'src/engine/PerformanceAndCullingOptimizer3D.js#PerformanceAndCullingOptimizer3D.getStats',
      },
      ceilings: optimizer.status === 'observed'
        ? {
            status: 'observed',
            kind: 'configured_target_and_threshold',
            isLiveMeasurement: false,
            profileKey: 'distance_based_0_to_3',
            values: {
              tier0MaxMeters: optimizerThresholds?.tier0MaxMeters ?? null,
              tier1MaxMeters: optimizerThresholds?.tier1MaxMeters ?? null,
              tier2MaxMeters: optimizerThresholds?.tier2MaxMeters ?? null,
              vramPoolSoftCapBytes: optimizerVramCap,
              frameCpuScheduleBudgetMs: optimizer.populationTargetsV19?.frameCpuScheduleBudgetMs ?? null,
              maxDynamicSpellPointLights: optimizer.populationTargetsV19?.maxDynamicSpellPointLights ?? null,
              targetFps: optimizer.populationTargetsV19?.targetFps ?? null,
            },
          }
        : {
            status: 'unknown',
            kind: 'configured_target_and_threshold',
            isLiveMeasurement: false,
            profileKey: 'distance_based_0_to_3',
            reason: optimizer.reason || 'performance_optimizer_module_unavailable',
            values: null,
          },
      measured: {
        status: 'unknown',
        isLiveMeasurement: true,
        value: null,
        reason: 'requires_live_performance_optimizer_instance',
      },
      nonAdditiveWith: ['desktop_asset_runtime', 'render_budget', 'shader_quality'],
      overlapNote: 'Uses its own 28/56/105 m entity LOD tiers and 512 MiB vramPoolSoftCapBytes; distinct from AssetCadence (35/95/240 m) and RenderBudget maxEstimatedGpuMib (MiB).',
    },
  ];

  const accounting = {
    systemCount: budgetSystems.length,
    systemIds: BUDGET_SYSTEM_IDS,
    additiveAcrossSystems: false,
    combinedTotalBytes: null,
    combinedTotalDrawCalls: null,
    combinedTotalStatus: 'not_additive_across_overlapping_budgets',
    rules: [
      'do_not_sum_ceilings_across_budget_systems',
      'do_not_treat_configured_ceilings_as_observed_live_usage',
      'keep_unknown_live_measurements_null_never_zero',
      'respect_per_system_units_and_tier_naming',
    ],
    distanceThresholdDivergences: {
      assetCadenceMeters: {
        lod0Max: ASSET_CADENCE_THRESHOLDS_M.lod0MaxM,
        lod1Max: ASSET_CADENCE_THRESHOLDS_M.lod1MaxM,
        lod2Max: ASSET_CADENCE_THRESHOLDS_M.lod2MaxM,
      },
      optimizerEntityLodMeters: optimizerThresholds
        ? {
            lod0Max: optimizerThresholds.tier0MaxMeters,
            lod1Max: optimizerThresholds.tier1MaxMeters,
            lod2Max: optimizerThresholds.tier2MaxMeters,
          }
        : {
            status: 'unknown',
            reason: optimizer.reason || 'performance_optimizer_module_unavailable',
          },
      note: 'AssetCadence (35/95/240 m) and PerformanceAndCullingOptimizer3D (28/56/105 m) govern different populations; do not conflate.',
    },
  };

  return { budgetSystems, accounting };
}

/**
 * Gather configured GPU, viewport, shader, desktop, optimizer, and streaming
 * budget ceilings from the repository's existing budget modules, separating
 * configured limits, analytical estimates, and unknown live values across all
 * four budget systems without double counting.
 */
export async function collectGpuBudgetSnapshot(options = {}) {
  const opts = isPlainObject(options) ? options : {};
  const rawTier = opts.tier === undefined ? 'standard' : String(opts.tier).trim().toLowerCase();
  if (!KNOWN_TIERS.has(rawTier)) {
    return fail('invalid_tier', { tier: opts.tier });
  }
  const tier = normalizeRenderQualityTier(rawTier);

  const vp = parseViewportOption(opts.viewport);
  if (!vp.ok) return vp;

  const dpr = opts.dpr === undefined ? 2 : Number(opts.dpr);
  if (!Number.isFinite(dpr) || dpr <= 0) {
    return fail('invalid_dpr', { dpr: opts.dpr });
  }

  const profile = BUDGET_PROFILES[tier];
  const preset = getRenderQualityPreset(tier);
  const viewportBudget = computeViewportBudget(tier, vp.width, vp.height, dpr);
  const shaderKey = TIER_TO_SHADER[tier];
  const shaderPreset = SHADER_QUALITY_PRESETS[shaderKey];
  const streamDefault = streamingOptions({ enabled: false, budget: { tier } });
  const streamEnabledRef = streamingOptions({
    enabled: true,
    budget: { tier },
    capabilities: { hardwareConcurrency: 8, workers: true, webWorker: true, nodeWorkerThreads: false },
  });

  const [desktop, optimizer] = await Promise.all([
    loadDesktopProfiles(),
    loadPerformanceOptimizerSnapshot(),
  ]);

  const { budgetSystems, accounting } = buildBudgetSystemsLedger({
    tier,
    shaderKey,
    desktop,
    profile,
    preset,
    viewportBudget,
    shaderPreset,
    optimizer,
  });

  return {
    ok: true,
    tier,
    shaderTier: shaderKey,
    renderBudget: {
      status: 'observed',
      source: 'src/engine/RenderBudget.js',
      note: 'Configured static tier limits and acceptance ceilings.',
      profile,
      preset: {
        id: preset.id,
        dpr: preset.dpr,
        pixelBudget: preset.pixelBudget,
        antialias: preset.antialias,
        shadowEnabled: preset.shadowEnabled,
        shadowMapSize: preset.shadowMapSize,
        shadowUpdatePolicy: preset.shadowUpdatePolicy,
        bloomEnabled: preset.bloomEnabled,
        maxDrawCalls: preset.maxDrawCalls,
        maxShadowCalls: preset.maxShadowCalls,
        maxTransparentPasses: preset.maxTransparentPasses,
        maxVisibleTriangles: preset.maxVisibleTriangles,
      },
    },
    viewportBudget: {
      cssWidth: viewportBudget.cssWidth,
      cssHeight: viewportBudget.cssHeight,
      devicePixelRatio: viewportBudget.devicePixelRatio,
      effectiveDpr: observed(viewportBudget.effectiveDpr, 'ratio', 'RenderBudget.computeViewportBudget'),
      internalWidth: observed(viewportBudget.internalWidth, 'px', 'RenderBudget.computeViewportBudget'),
      internalHeight: observed(viewportBudget.internalHeight, 'px', 'RenderBudget.computeViewportBudget'),
      internalPixels: observed(viewportBudget.internalPixels, 'px', 'RenderBudget.computeViewportBudget'),
      pixelBudgetClamped: observed(viewportBudget.pixelBudgetClamped, 'boolean', 'RenderBudget.computeViewportBudget'),
      shadowMapSize: observed(viewportBudget.shadowMapSize, 'px', 'RenderBudget.computeViewportBudget'),
      bloomEnabled: observed(viewportBudget.bloomEnabled, 'boolean', 'RenderBudget.computeViewportBudget'),
      estimatedFramebufferBytes: estimated(
        viewportBudget.estimatedFramebufferBytes,
        'bytes',
        'RenderBudget.computeViewportBudget',
        'analytical_swapchain_depth_shadow_and_optional_bloom_pyramid'
      ),
    },
    shaderQuality: {
      source: 'src/engine/ShaderQuality.js#SHADER_QUALITY_PRESETS',
      features: shaderPreset.features,
      costProfile: {
        status: 'estimated',
        basis: 'configured_relative_weights_not_gpu_timer_query',
        relativeGpuCost: shaderPreset.costProfile.relativeGpuCost,
        relativeCpuCost: shaderPreset.costProfile.relativeCpuCost,
        targetPrograms: shaderPreset.costProfile.targetPrograms,
      },
    },
    desktopProfiles: desktop,
    performanceOptimizer: optimizer,
    budgetSystems,
    accounting,
    streamingPolicy: {
      status: 'observed',
      source: 'src/workers/StreamingPolicy.js',
      defaultEnabled: streamDefault.enabled,
      defaultUseWorkers: streamDefault.useWorkers,
      defaultReason: streamDefault.reason,
      tierLimits: STREAMING_TIER_LIMITS[tier],
      enabledReference8Core: {
        workerCount: streamEnabledRef.workerCount,
        maxInFlight: streamEnabledRef.maxInFlight,
        maxQueueDepth: streamEnabledRef.maxQueueDepth,
        maxUploadsPerFrame: streamEnabledRef.maxUploadsPerFrame,
        maxUploadBytesPerFrame: streamEnabledRef.maxUploadBytesPerFrame,
        maxGpuBytes: streamEnabledRef.maxGpuBytes,
      },
    },
  };
}

const INVALID_ACCESSOR_SENTINEL = Symbol('invalid_accessor_sentinel');

function readOwnSafeProp(obj, key) {
  if (!isPlainObject(obj) || DANGEROUS_KEYS.has(key)) return undefined;
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return undefined;
  if (!desc.enumerable || !hasOwn(desc, 'value')) return INVALID_ACCESSOR_SENTINEL;
  return desc.value;
}

/**
 * Describe all three greedy meshing paths separately and promote caller-supplied
 * live samples from `unknown` to `observed`. Unsampled paths remain strictly
 * `unknown` with `value: null` (never `0`).
 */
export function describeMeshingPaths(runtimeSamples = null) {
  const meshingRaw = readOwnSafeProp(runtimeSamples, 'meshing');
  const samples = isPlainObject(meshingRaw) ? meshingRaw : null;

  const baked = normalizeMeshingSample(
    samples ? readOwnSafeProp(samples, 'meshWithBakedAO') : null,
    'VoxelCraftGrid.prototype.meshWithBakedAO'
  );
  const greedy = normalizeMeshingSample(
    samples ? readOwnSafeProp(samples, 'buildGreedyVoxelGeometry') : null,
    'VoxelMesherAndShaders.buildGreedyVoxelGeometry'
  );
  const fast = normalizeMeshingSample(
    samples ? readOwnSafeProp(samples, 'fastBuildGreedyGeometry') : null,
    'MicroVoxelDioramaBuilder.fastBuildGreedyGeometry'
  );

  return [
    {
      id: 'meshWithBakedAO',
      source: 'src/core/VoxelCraftKernel.js',
      symbol: 'VoxelCraftGrid.prototype.meshWithBakedAO',
      exported: true,
      role: 'asset_baked_ao',
      outputKind: 'plain_buffers_and_stats',
      sampled: baked.sampled,
      instrumentation: {
        importProbeAvailable: true,
        via: 'scripts/engineering/lib/intake-catalog.mjs#observe',
        threePhaseProbe: 'scripts/engineering/lib/pack-imports.mjs#inspectPackImports',
        runtimeCountersAvailable: false,
        reason: 'No global production counter; observed via per-call return stats or isolated CLI observe/pack-imports probes.',
      },
      metrics: baked.metrics,
      accounting: baked.accounting,
    },
    {
      id: 'buildGreedyVoxelGeometry',
      source: 'src/engine/VoxelMesherAndShaders.js',
      symbol: 'buildGreedyVoxelGeometry',
      exported: true,
      role: 'engine_voxel_volume_with_ao',
      outputKind: 'three_buffer_geometry_and_stats',
      sampled: greedy.sampled,
      instrumentation: {
        importProbeAvailable: false,
        runtimeCountersAvailable: false,
        reason: 'Exported ESM function binding; not patched by intake-catalog.observe and has no built-in global counter.',
      },
      metrics: greedy.metrics,
      accounting: greedy.accounting,
    },
    {
      id: 'fastBuildGreedyGeometry',
      source: 'src/world/MicroVoxelDioramaBuilder.js',
      symbol: 'fastBuildGreedyGeometry',
      exported: false,
      role: 'terrain_chunk_fast_preview',
      outputKind: 'three_buffer_geometry_and_stats',
      sampled: fast.sampled,
      instrumentation: {
        importProbeAvailable: false,
        runtimeCountersAvailable: false,
        reason: 'Module-private (unexported) helper inside MicroVoxelDioramaBuilder.js; cannot be intercepted externally.',
      },
      metrics: fast.metrics,
      accounting: fast.accounting,
    },
  ];
}

/**
 * Record availability and current status of upload, instancing, render pass,
 * desktop budget, shader quality, performance optimizer, and hardware VRAM metrics.
 */
export function summarizeTelemetryAvailability(runtimeSamples = null) {
  const s = isPlainObject(runtimeSamples) ? runtimeSamples : null;

  const upload = {
    source: 'src/workers/FrameUploadQueue.js#getStats',
    apiAvailable: true,
    leaseEstimatorAvailable: true,
    leaseEstimatorSource: 'src/workers/StreamingPolicy.js#estimateChunkGeometryBytes',
    bufferOwnershipGlobalCounterAvailable: false,
    fields: [
      'pendingCount', 'maxPendingUploads', 'maxUploadsPerFrame',
      'maxUploadBytesPerFrame', 'maxGpuBytes', 'leasedGpuBytes', 'activeLeases',
      'frameBudgetMs', 'hardFrameCapMs', 'enqueued', 'rejectedQueueFull',
      'uploadedChunks', 'uploadedBytesTotal', 'lastFlushBytes', 'maxFlushBytes',
      'droppedStaleChunks', 'cancelledChunks', 'budgetTruncations',
      'byteBudgetTruncations', 'oversizedUploads', 'memoryBudgetRejections',
      'peakLeasedGpuBytes', 'releasedLeases', 'totalFlushCalls',
      'lastFlushMs', 'maxFlushMs',
    ],
    sample: s && isPlainObject(s.upload)
      ? { status: 'observed', data: s.upload }
      : { status: 'unknown', reason: 'requires_live_frame_upload_queue_instance', data: null },
  };

  const instancing = {
    source: 'src/world/InstancedMicroFoliage3D.js#getStats',
    foliageStatsApiAvailable: true,
    subtreeCostApiAvailable: true,
    subtreeCostSource: 'src/core/asset_runtime/DesktopRenderBudgetManager.js#measureRenderCost',
    sceneWideInstancingCounterAvailable: false,
    reason: 'No global registry aggregates all THREE.InstancedMesh instances across foliage, diorama backdrop, props, and structures; measureRenderCost deduplicates buffers per traversed Object3D subtree.',
    foliageFields: ['trackedChunks', 'drawCalls', 'maxDrawCalls', 'archetypeCount', 'totalInstances'],
    sample: s && isPlainObject(s.instancing)
      ? { status: 'observed', data: s.instancing }
      : { status: 'unknown', reason: 'requires_live_scene_or_foliage_instance', data: null },
  };

  const renderPass = {
    source: 'src/engine/RenderBudget.js#getSnapshot',
    shadowTrackerApiAvailable: true,
    liveWebglInfoAvailable: false,
    sample: s && isPlainObject(s.renderPass)
      ? { status: 'observed', data: s.renderPass }
      : { status: 'unknown', reason: 'requires_live_webgl_renderer_context', data: null },
  };

  const desktopBudget = {
    source: 'src/core/asset_runtime/DesktopRenderBudgetManager.js#update',
    apiAvailable: true,
    fields: [
      'vertices', 'triangles', 'calls', 'shadows', 'rigs', 'bytes',
      'lod0', 'lod1', 'lod2', 'culled', 'demoted', 'interiors', 'frozen',
    ],
    sample: s && isPlainObject(s.desktopBudget)
      ? { status: 'observed', data: s.desktopBudget }
      : { status: 'unknown', reason: 'requires_live_desktop_budget_manager_frame', data: null },
  };

  const shaderQuality = {
    source: 'src/engine/ShaderQuality.js#ShaderQualityController.getDiagnostics',
    apiAvailable: true,
    fields: ['tier', 'featureMask', 'costProfile', 'cache', 'thrashGuard'],
    sample: s && isPlainObject(s.shaderQuality)
      ? { status: 'observed', data: s.shaderQuality }
      : { status: 'unknown', reason: 'requires_live_shader_quality_controller_diagnostics', data: null },
  };

  const performanceOptimizer = {
    source: 'src/engine/PerformanceAndCullingOptimizer3D.js#getStats',
    apiAvailable: true,
    fields: [
      'scheduler', 'governor', 'raycast', 'chunkStreaming', 'clusters',
      'clusterBroadphase', 'domainGuard', 'weatherBudget', 'vramPool',
      'fiveDomainMask', 'microEntityScheduler', 'leakAuditor', 'telemetry',
    ],
    sample: s && isPlainObject(s.performanceOptimizer)
      ? { status: 'observed', data: s.performanceOptimizer }
      : { status: 'unknown', reason: 'requires_live_performance_optimizer_instance', data: null },
  };

  const gpuHardwareVram = {
    apiAvailable: false,
    sample: unknown(
      'bytes',
      'WebGLRenderer',
      'webgl_does_not_expose_exact_driver_vram_use_viewport_framebuffer_estimate_instead'
    ),
  };

  let gpuTimingSample = unknown(
    'ms',
    'EXT_disjoint_timer_query_webgl2',
    'requires_live_webgl2_disjoint_timer_query'
  );
  if (s && isPlainObject(s.gpuTiming) && s.gpuTiming.available === true && s.gpuTiming.disjoint !== true) {
    gpuTimingSample = { status: 'observed', data: s.gpuTiming };
  } else if (s && isPlainObject(s.gpuTiming) && s.gpuTiming.disjoint === true) {
    gpuTimingSample = unknown('ms', 'EXT_disjoint_timer_query_webgl2', 'gpu_timer_query_disjoint');
  }
  const gpuTiming = {
    source: 'EXT_disjoint_timer_query_webgl2',
    apiAvailable: false,
    sample: gpuTimingSample,
  };

  const streaming = {
    source: 'src/world/MicroVoxelDioramaBuilder.js#getStreamingStats',
    apiAvailable: true,
    knownFallbackReasons: SORTED_STREAMING_FALLBACK_REASONS,
    sample: s && isPlainObject(s.streaming)
      ? { status: 'observed', data: s.streaming }
      : { status: 'unknown', reason: 'requires_live_chunk_streamer_instance', data: null },
  };

  const plantBatch = {
    source: 'src/world/botany/PlantBatch.js#stats',
    apiAvailable: true,
    sample: s && isPlainObject(s.plantBatch)
      ? { status: 'observed', data: s.plantBatch }
      : { status: 'unknown', reason: 'requires_live_plant_batch_instance', data: null },
  };

  return {
    upload,
    instancing,
    renderPass,
    desktopBudget,
    shaderQuality,
    performanceOptimizer,
    gpuHardwareVram,
    gpuTiming,
    streaming,
    plantBatch,
  };
}
