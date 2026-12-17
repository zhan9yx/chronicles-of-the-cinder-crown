/**
 * @file src/workers/StreamingPolicy.js
 * Budget-derived chunk worker streaming policy, canonical fallback reasons,
 * GPU geometry byte accounting, and worker/sync equivalence classification.
 *
 * Pure ESM with zero Three.js or DOM imports so policy evaluation stays
 * deterministic and lightweight in Node.js, Worker, and browser runtimes.
 */

import {
  BUDGET_PROFILES,
  RENDER_QUALITY_TIER,
  normalizeRenderQualityTier,
} from '../engine/RenderBudget.js';
import {
  SHADER_QUALITY_TIERS,
  toPerformanceQualityTier,
} from '../engine/ShaderQuality.js';
import { computeWorkerPoolSize } from './ChunkWorkerPool.js';

const MIB = 1024 * 1024;
const TIER_RANK = Object.freeze({
  [RENDER_QUALITY_TIER.LOW]: 0,
  [RENDER_QUALITY_TIER.STANDARD]: 1,
  [RENDER_QUALITY_TIER.HIGH]: 2,
});
const RANK_TO_TIER = Object.freeze([
  RENDER_QUALITY_TIER.LOW,
  RENDER_QUALITY_TIER.STANDARD,
  RENDER_QUALITY_TIER.HIGH,
]);
const KNOWN_TIER_STRINGS = new Set([
  'low', 'fast', 'performance', 'potato',
  'standard', 'balanced', 'medium', 'med', 'normal', 'default',
  'high', 'cinematic', 'ultra',
]);
const VALID_BACKENDS = new Set(['auto', 'web_worker', 'node_threads', 'microtask', 'custom']);
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const WORKER_SHARE_OF_GPU_BUDGET = 0.25;
const WORKER_SHARE_OF_DESKTOP_BYTES = 0.5;
const MIN_UPLOAD_BYTES_PER_FRAME = 1;
const MIN_GPU_BYTES = 1;

/**
 * Canonical per-tier streaming ceilings aligned with `BUDGET_PROFILES`.
 * Workers may only stay within or tighten these ceilings; they never upgrade a tier.
 */
export const STREAMING_TIER_LIMITS = Object.freeze({
  low: Object.freeze({
    maxWorkers: 1,
    maxQueueDepth: 6,
    maxInFlight: 1,
    maxPendingUploads: 4,
    maxUploadsPerFrame: 2,
    maxUploadBytesPerFrame: 1 * MIB,
    maxGpuBytes: Math.floor(BUDGET_PROFILES.low.maxEstimatedGpuMib * WORKER_SHARE_OF_GPU_BUDGET) * MIB,
    frameUploadBudgetMs: Number(Math.min(1.0, BUDGET_PROFILES.low.worldCpuMaxMs * 0.4).toFixed(2)),
    hardFrameCapMs: Number(Math.min(2.0, BUDGET_PROFILES.low.worldCpuMaxMs * 0.8).toFixed(2)),
    maxSyncFallbacksPerFrame: 1,
  }),
  standard: Object.freeze({
    maxWorkers: 2,
    maxQueueDepth: 12,
    maxInFlight: 2,
    maxPendingUploads: 8,
    maxUploadsPerFrame: 4,
    maxUploadBytesPerFrame: 2 * MIB,
    maxGpuBytes: Math.floor(BUDGET_PROFILES.standard.maxEstimatedGpuMib * WORKER_SHARE_OF_GPU_BUDGET) * MIB,
    frameUploadBudgetMs: Number(Math.min(1.5, BUDGET_PROFILES.standard.worldCpuMaxMs * 0.5).toFixed(2)),
    hardFrameCapMs: Number(Math.min(3.0, BUDGET_PROFILES.standard.worldCpuMaxMs).toFixed(2)),
    maxSyncFallbacksPerFrame: 1,
  }),
  high: Object.freeze({
    maxWorkers: 4,
    maxQueueDepth: 24,
    maxInFlight: 4,
    maxPendingUploads: 16,
    maxUploadsPerFrame: 8,
    maxUploadBytesPerFrame: 4 * MIB,
    maxGpuBytes: Math.floor(BUDGET_PROFILES.high.maxEstimatedGpuMib * WORKER_SHARE_OF_GPU_BUDGET) * MIB,
    frameUploadBudgetMs: Number(Math.min(2.0, BUDGET_PROFILES.high.worldCpuMaxMs * 0.5).toFixed(2)),
    hardFrameCapMs: Number(Math.min(3.0, BUDGET_PROFILES.high.worldCpuMaxMs * 0.75).toFixed(2)),
    maxSyncFallbacksPerFrame: 2,
  }),
});

export const STREAMING_FALLBACK_REASONS = Object.freeze({
  DISABLED: 'disabled',
  DISABLED_BY_DEFAULT: 'disabled_by_default',
  WORKERS_DISABLED_BY_CAPABILITY: 'workers_disabled_by_capability',
  WORKERS_UNAVAILABLE: 'workers_unavailable',
  HEADLESS_DATA_ONLY: 'headless_data_only',
  WONDER_CHUNK: 'wonder_chunk',
  WONDER_EDGE: 'wonder_edge',
  EXCLUSION_ZONE_OVERLAP: 'exclusion_zone_overlap',
  BUILTIN_EXCLUSIONS_MODIFIED: 'builtin_exclusions_modified',
  STRUCTURE_PROPS: 'structure_props',
  MICRO_FOLIAGE_REQUIRED: 'micro_foliage_required',
  MICRO_FOLIAGE_EVIDENCE_MISSING: 'micro_foliage_evidence_missing',
  MICRO_FOLIAGE_EVIDENCE_CONTRADICTORY: 'micro_foliage_evidence_contradictory',
  MICRO_FOLIAGE_EVIDENCE_STALE: 'micro_foliage_evidence_stale',
  NON_SHARED_MACRO_GRAPH: 'non_shared_macro_graph',
  UNSUPPORTED_LOD: 'unsupported_lod',
  INVALID_SEED: 'invalid_seed',
  GENERATOR_VERSION_MISMATCH: 'generator_version_mismatch',
  WORLD_MISMATCH: 'world_mismatch',
  INVALID_DISPATCH_CONTEXT: 'invalid_dispatch_context',
  POOL_QUEUE_FULL: 'pool_queue_full',
  POOL_ERROR: 'pool_error',
  POOL_DISPOSED: 'pool_disposed',
  UPLOAD_QUEUE_FULL: 'upload_queue_full',
  GPU_MEMORY_BUDGET_EXCEEDED: 'gpu_memory_budget_exceeded',
  WORKER_RESULT_INVALID: 'worker_result_invalid',
  STALE_EPOCH: 'stale_epoch',
  DUPLICATE_UPLOAD: 'duplicate_upload',
  EXPIRED_LEASE: 'expired_lease',
});

export const STREAMING_EXCLUSION_MARGIN_M = 32.0;

function isPlainObject(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isRenderBudgetInstance(value) {
  return Boolean(
    value &&
    typeof value === 'object' &&
    typeof value.getBudgetProfile === 'function' &&
    typeof value.getTier === 'function'
  );
}

function isDesktopBudgetManagerInstance(value) {
  return Boolean(
    value &&
    typeof value === 'object' &&
    value.caps &&
    typeof value.caps === 'object' &&
    typeof value.caps.bytes === 'number'
  );
}

function inspectOwnKeys(obj, allowTrustedSubObjects = false) {
  const names = Object.getOwnPropertyNames(obj);
  for (let i = 0; i < names.length; i++) {
    const key = names[i];
    if (DANGEROUS_KEYS.has(key)) {
      return { ok: false, reason: 'dangerous_key' };
    }
    const desc = Object.getOwnPropertyDescriptor(obj, key);
    if (!desc || desc.get || desc.set) {
      return { ok: false, reason: 'invalid_accessor' };
    }
    const val = desc.value;
    if (typeof val === 'function' || typeof val === 'symbol' || typeof val === 'bigint') {
      return { ok: false, reason: 'non_pure_value' };
    }
    if (val && typeof val === 'object' && !Array.isArray(val)) {
      if (allowTrustedSubObjects && (isRenderBudgetInstance(val) || isDesktopBudgetManagerInstance(val))) {
        continue;
      }
      if (!isPlainObject(val)) {
        return { ok: false, reason: 'non_pure_value' };
      }
    }
  }
  return { ok: true, reason: null };
}

function parseTierString(raw) {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const lower = trimmed.toLowerCase();
  if (!KNOWN_TIER_STRINGS.has(lower)) {
    const upper = trimmed.toUpperCase();
    if (upper === SHADER_QUALITY_TIERS.LOW || upper === SHADER_QUALITY_TIERS.MEDIUM || upper === SHADER_QUALITY_TIERS.HIGH) {
      return toPerformanceQualityTier(upper);
    }
    return null;
  }
  return normalizeRenderQualityTier(lower);
}

function minTier(a, b) {
  const ra = TIER_RANK[a] ?? 1;
  const rb = TIER_RANK[b] ?? 1;
  return RANK_TO_TIER[ra < rb ? ra : rb];
}

function isPositiveFinite(value) {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

function isPositiveInt(value) {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1;
}

function buildDisabledResult(ok, reason, tier = RENDER_QUALITY_TIER.STANDARD, limits = STREAMING_TIER_LIMITS.standard, clampedFields = []) {
  const frozenLimits = Object.freeze({ ...limits });
  return Object.freeze({
    ok,
    enabled: false,
    useWorkers: false,
    reason,
    tier,
    workerCount: 0,
    workerBackend: 'disabled',
    maxQueueDepth: 0,
    maxInFlight: 0,
    maxPendingUploads: 0,
    maxUploadsPerFrame: frozenLimits.maxUploadsPerFrame,
    maxUploadBytesPerFrame: frozenLimits.maxUploadBytesPerFrame,
    maxGpuBytes: frozenLimits.maxGpuBytes,
    frameUploadBudgetMs: frozenLimits.frameUploadBudgetMs,
    hardFrameCapMs: frozenLimits.hardFrameCapMs,
    maxSyncFallbacksPerFrame: frozenLimits.maxSyncFallbacksPerFrame,
    allowedLods: Object.freeze([0]),
    allowWholeMap: false,
    strictEquivalence: true,
    budgetProfile: BUDGET_PROFILES[tier],
    limits: frozenLimits,
    clampedFields: Object.freeze(clampedFields),
  });
}

function applyTierFromSource(source, state) {
  if (source === undefined || source === null) return { ok: true };
  if (typeof source === 'string') {
    const parsed = parseTierString(source);
    if (!parsed) return { ok: false, reason: 'invalid_budget_tier' };
    state.tier = state.hasTier ? minTier(state.tier, parsed) : parsed;
    state.hasTier = true;
    return { ok: true };
  }
  if (isRenderBudgetInstance(source)) {
    const profile = source.getBudgetProfile();
    const parsed = parseTierString(profile?.tier ?? source.getTier());
    if (!parsed) return { ok: false, reason: 'invalid_budget_tier' };
    state.tier = state.hasTier ? minTier(state.tier, parsed) : parsed;
    state.hasTier = true;
    if (isPositiveFinite(profile?.worldCpuMaxMs)) {
      state.worldCpuMaxMs = Math.min(state.worldCpuMaxMs, profile.worldCpuMaxMs);
    }
    if (isPositiveFinite(profile?.maxEstimatedGpuMib)) {
      state.maxEstimatedGpuMib = Math.min(state.maxEstimatedGpuMib, profile.maxEstimatedGpuMib);
    }
    return { ok: true };
  }
  if (isDesktopBudgetManagerInstance(source)) {
    const bytes = source.caps.bytes;
    if (!isPositiveFinite(bytes)) return { ok: false, reason: 'invalid_budget' };
    state.desktopBytes = Math.min(state.desktopBytes, bytes);
    return { ok: true };
  }
  if (!isPlainObject(source)) return { ok: false, reason: 'invalid_budget' };
  const keyCheck = inspectOwnKeys(source, true);
  if (!keyCheck.ok) return keyCheck;

  const rawTier = source.performanceTier ?? source.tier ?? source.qualityTier;
  if (rawTier !== undefined && rawTier !== null) {
    const parsed = parseTierString(rawTier);
    if (!parsed) return { ok: false, reason: 'invalid_budget_tier' };
    state.tier = state.hasTier ? minTier(state.tier, parsed) : parsed;
    state.hasTier = true;
  }
  if (source.worldCpuMaxMs !== undefined) {
    if (!isPositiveFinite(source.worldCpuMaxMs)) return { ok: false, reason: 'invalid_budget' };
    state.worldCpuMaxMs = Math.min(state.worldCpuMaxMs, source.worldCpuMaxMs);
  }
  if (source.maxEstimatedGpuMib !== undefined) {
    if (!isPositiveFinite(source.maxEstimatedGpuMib)) return { ok: false, reason: 'invalid_budget' };
    state.maxEstimatedGpuMib = Math.min(state.maxEstimatedGpuMib, source.maxEstimatedGpuMib);
  }
  if (source.bytes !== undefined) {
    if (!isPositiveFinite(source.bytes)) return { ok: false, reason: 'invalid_budget' };
    state.desktopBytes = Math.min(state.desktopBytes, source.bytes);
  }
  return { ok: true };
}

function clampOverride(name, rawValue, ceiling, minValue, integerOnly, clampedFields) {
  if (rawValue === undefined) return { ok: true, value: ceiling };
  const valid = integerOnly ? isPositiveInt(rawValue) : isPositiveFinite(rawValue);
  if (!valid || rawValue < minValue) {
    return { ok: false, reason: 'invalid_budget' };
  }
  if (rawValue > ceiling) {
    clampedFields.push(name);
    return { ok: true, value: ceiling };
  }
  return { ok: true, value: rawValue };
}

function resolveBudgetInput(budget) {
  const state = {
    tier: RENDER_QUALITY_TIER.STANDARD,
    hasTier: false,
    worldCpuMaxMs: Infinity,
    maxEstimatedGpuMib: Infinity,
    desktopBytes: Infinity,
  };

  if (budget !== undefined && budget !== null) {
    if (typeof budget !== 'string' && !isPlainObject(budget) && !isRenderBudgetInstance(budget) && !isDesktopBudgetManagerInstance(budget)) {
      return { ok: false, reason: 'invalid_budget' };
    }
    const baseRes = applyTierFromSource(budget, state);
    if (!baseRes.ok) return baseRes;

    if (isPlainObject(budget)) {
      const subSources = [budget.budgetProfile, budget.profile, budget.renderBudget, budget.shaderQuality, budget.desktopBudget, budget.caps];
      for (let i = 0; i < subSources.length; i++) {
        const sub = subSources[i];
        if (sub !== undefined && sub !== null) {
          const r = applyTierFromSource(sub, state);
          if (!r.ok) return r;
        }
      }
    }
  }

  const tier = state.tier;
  const profile = BUDGET_PROFILES[tier];
  const baseLimits = STREAMING_TIER_LIMITS[tier];
  const effCpuMs = Math.min(profile.worldCpuMaxMs, state.worldCpuMaxMs);
  const effGpuMib = Math.min(profile.maxEstimatedGpuMib, state.maxEstimatedGpuMib);
  let ceilingGpuBytes = Math.max(MIN_GPU_BYTES, Math.min(baseLimits.maxGpuBytes, Math.floor(effGpuMib * WORKER_SHARE_OF_GPU_BUDGET * MIB)));
  if (Number.isFinite(state.desktopBytes)) {
    ceilingGpuBytes = Math.max(MIN_GPU_BYTES, Math.min(ceilingGpuBytes, Math.floor(state.desktopBytes * WORKER_SHARE_OF_DESKTOP_BYTES)));
  }

  const ceilings = {
    maxWorkers: baseLimits.maxWorkers,
    maxQueueDepth: baseLimits.maxQueueDepth,
    maxInFlight: baseLimits.maxInFlight,
    maxPendingUploads: baseLimits.maxPendingUploads,
    maxUploadsPerFrame: baseLimits.maxUploadsPerFrame,
    maxUploadBytesPerFrame: Math.max(MIN_UPLOAD_BYTES_PER_FRAME, Math.min(baseLimits.maxUploadBytesPerFrame, ceilingGpuBytes)),
    maxGpuBytes: ceilingGpuBytes,
    frameUploadBudgetMs: Math.max(0.25, Math.min(baseLimits.frameUploadBudgetMs, Number((effCpuMs * 0.5).toFixed(2)))),
    hardFrameCapMs: Math.max(0.5, Math.min(baseLimits.hardFrameCapMs, effCpuMs)),
    maxSyncFallbacksPerFrame: baseLimits.maxSyncFallbacksPerFrame,
  };

  const clampedFields = [];
  const limits = { ...ceilings };
  if (isPlainObject(budget)) {
    const specs = [
      ['maxWorkers', budget.maxWorkers ?? budget.workerCount, 1, true],
      ['maxQueueDepth', budget.maxQueueDepth, 1, true],
      ['maxInFlight', budget.maxInFlight, 1, true],
      ['maxPendingUploads', budget.maxPendingUploads, 1, true],
      ['maxUploadsPerFrame', budget.maxUploadsPerFrame, 1, true],
      ['maxUploadBytesPerFrame', budget.maxUploadBytesPerFrame, MIN_UPLOAD_BYTES_PER_FRAME, true],
      ['maxGpuBytes', budget.maxGpuBytes, MIN_GPU_BYTES, true],
      ['frameUploadBudgetMs', budget.frameUploadBudgetMs, 0.25, false],
      ['hardFrameCapMs', budget.hardFrameCapMs, 0.5, false],
      ['maxSyncFallbacksPerFrame', budget.maxSyncFallbacksPerFrame, 1, true],
    ];
    for (let i = 0; i < specs.length; i++) {
      const [name, rawVal, minVal, intOnly] = specs[i];
      const r = clampOverride(name, rawVal, ceilings[name], minVal, intOnly, clampedFields);
      if (!r.ok) return r;
      limits[name] = r.value;
    }
    if (limits.frameUploadBudgetMs > limits.hardFrameCapMs) {
      limits.frameUploadBudgetMs = limits.hardFrameCapMs;
      clampedFields.push('frameUploadBudgetMs');
    }
    if (limits.maxUploadBytesPerFrame > limits.maxGpuBytes) {
      limits.maxUploadBytesPerFrame = limits.maxGpuBytes;
      clampedFields.push('maxUploadBytesPerFrame');
    }
  }

  return { ok: true, tier, limits, clampedFields };
}

function isRuntimeNode() {
  return Boolean(
    typeof process !== 'undefined' &&
    process.versions &&
    process.versions.node &&
    typeof window === 'undefined'
  );
}

function resolveCapabilitiesInput(capabilities) {
  if (capabilities === undefined || capabilities === null) {
    const hc =
      typeof globalThis.navigator !== 'undefined' && isPositiveFinite(globalThis.navigator.hardwareConcurrency)
        ? Math.floor(globalThis.navigator.hardwareConcurrency)
        : 4;
    return {
      ok: true,
      hardwareConcurrency: hc,
      workers: undefined,
      webWorker: typeof globalThis.Worker === 'function',
      nodeWorkerThreads: isRuntimeNode(),
      microtaskFallback: false,
      softwareRenderer: false,
      headlessDataOnly: false,
      isMobile: false,
      deviceMemoryGb: undefined,
      maxWorkers: undefined,
    };
  }
  if (!isPlainObject(capabilities)) return { ok: false, reason: 'invalid_capabilities' };
  const keyCheck = inspectOwnKeys(capabilities, false);
  if (!keyCheck.ok) return keyCheck;

  const boolFields = [
    'workers', 'webWorker', 'webWorkers', 'nodeWorkerThreads', 'workerThreads',
    'microtaskFallback', 'softwareRenderer', 'isSoftwareRenderer',
    'headless', 'headlessDataOnly', 'isMobile',
  ];
  for (let i = 0; i < boolFields.length; i++) {
    const k = boolFields[i];
    if (capabilities[k] !== undefined && typeof capabilities[k] !== 'boolean') {
      return { ok: false, reason: 'invalid_capabilities' };
    }
  }

  let hc = 4;
  if (capabilities.hardwareConcurrency !== undefined) {
    if (!isPositiveInt(capabilities.hardwareConcurrency)) {
      return { ok: false, reason: 'invalid_capabilities' };
    }
    hc = capabilities.hardwareConcurrency;
  } else if (typeof globalThis.navigator !== 'undefined' && isPositiveFinite(globalThis.navigator.hardwareConcurrency)) {
    hc = Math.floor(globalThis.navigator.hardwareConcurrency);
  }

  if (capabilities.deviceMemoryGb !== undefined && !isPositiveFinite(capabilities.deviceMemoryGb)) {
    return { ok: false, reason: 'invalid_capabilities' };
  }
  if (capabilities.maxWorkers !== undefined && !isPositiveInt(capabilities.maxWorkers)) {
    return { ok: false, reason: 'invalid_capabilities' };
  }

  const webWorker = capabilities.webWorker ?? capabilities.webWorkers;
  const nodeWorkerThreads = capabilities.nodeWorkerThreads ?? capabilities.workerThreads;

  return {
    ok: true,
    hardwareConcurrency: hc,
    workers: capabilities.workers,
    webWorker: webWorker !== undefined ? webWorker : typeof globalThis.Worker === 'function',
    nodeWorkerThreads: nodeWorkerThreads !== undefined ? nodeWorkerThreads : isRuntimeNode(),
    explicitWebWorker: webWorker,
    explicitNodeWorkerThreads: nodeWorkerThreads,
    microtaskFallback: Boolean(capabilities.microtaskFallback),
    softwareRenderer: Boolean(capabilities.softwareRenderer ?? capabilities.isSoftwareRenderer),
    headlessDataOnly: Boolean(capabilities.headlessDataOnly),
    isMobile: Boolean(capabilities.isMobile),
    deviceMemoryGb: capabilities.deviceMemoryGb,
    maxWorkers: capabilities.maxWorkers,
  };
}

/**
 * Resolves pure, frozen chunk-streaming options from `{ enabled, budget, capabilities }`.
 * Disabled by default (`enabled !== true`). Invalid inputs return `{ ok: false, enabled: false, useWorkers: false, reason }`.
 *
 * @param {{ enabled?: boolean, budget?: unknown, capabilities?: object, backend?: string, workerBackend?: string, allowWholeMap?: boolean, lod?: number }} [input={}]
 */
export function streamingOptions(input = {}) {
  if (input === null || typeof input !== 'object' || Array.isArray(input) || !isPlainObject(input)) {
    return buildDisabledResult(false, 'invalid_input');
  }
  const topCheck = inspectOwnKeys(input, true);
  if (!topCheck.ok) {
    return buildDisabledResult(false, topCheck.reason);
  }
  if (input.enabled !== undefined && typeof input.enabled !== 'boolean') {
    return buildDisabledResult(false, 'invalid_enabled');
  }
  if (input.allowWholeMap === true) {
    return buildDisabledResult(false, 'whole_map_forbidden');
  }
  if (input.allowWholeMap !== undefined && typeof input.allowWholeMap !== 'boolean') {
    return buildDisabledResult(false, 'invalid_input');
  }
  if (input.lod !== undefined && input.lod !== 0) {
    return buildDisabledResult(false, STREAMING_FALLBACK_REASONS.UNSUPPORTED_LOD);
  }

  const rawBackend = input.workerBackend ?? input.backend;
  if (rawBackend !== undefined && (typeof rawBackend !== 'string' || !VALID_BACKENDS.has(rawBackend))) {
    return buildDisabledResult(false, 'invalid_backend');
  }

  const budgetRes = resolveBudgetInput(input.budget);
  if (!budgetRes.ok) {
    return buildDisabledResult(false, budgetRes.reason);
  }
  const capsRes = resolveCapabilitiesInput(input.capabilities);
  if (!capsRes.ok) {
    return buildDisabledResult(false, capsRes.reason, budgetRes.tier, budgetRes.limits);
  }

  let effectiveTier = budgetRes.tier;
  const limits = { ...budgetRes.limits };
  const clampedFields = [...budgetRes.clampedFields];

  // Capability hints may only reduce (never upgrade) the active streaming tier.
  if (capsRes.softwareRenderer || capsRes.isMobile || (capsRes.deviceMemoryGb !== undefined && capsRes.deviceMemoryGb <= 2)) {
    const lowLimits = STREAMING_TIER_LIMITS.low;
    effectiveTier = RENDER_QUALITY_TIER.LOW;
    limits.maxWorkers = Math.min(limits.maxWorkers, lowLimits.maxWorkers);
    limits.maxQueueDepth = Math.min(limits.maxQueueDepth, lowLimits.maxQueueDepth);
    limits.maxInFlight = Math.min(limits.maxInFlight, lowLimits.maxInFlight);
    limits.maxPendingUploads = Math.min(limits.maxPendingUploads, lowLimits.maxPendingUploads);
    limits.maxUploadsPerFrame = Math.min(limits.maxUploadsPerFrame, lowLimits.maxUploadsPerFrame);
    limits.maxUploadBytesPerFrame = Math.min(limits.maxUploadBytesPerFrame, lowLimits.maxUploadBytesPerFrame);
    limits.maxGpuBytes = Math.min(limits.maxGpuBytes, lowLimits.maxGpuBytes);
    limits.frameUploadBudgetMs = Math.min(limits.frameUploadBudgetMs, lowLimits.frameUploadBudgetMs);
    limits.hardFrameCapMs = Math.min(limits.hardFrameCapMs, lowLimits.hardFrameCapMs);
  }

  if (input.enabled !== true) {
    const reason = input.enabled === false
      ? STREAMING_FALLBACK_REASONS.DISABLED
      : STREAMING_FALLBACK_REASONS.DISABLED_BY_DEFAULT;
    return buildDisabledResult(true, reason, effectiveTier, limits, clampedFields);
  }

  if (capsRes.headlessDataOnly) {
    return buildDisabledResult(true, STREAMING_FALLBACK_REASONS.HEADLESS_DATA_ONLY, effectiveTier, limits, clampedFields);
  }
  if (capsRes.workers === false) {
    return buildDisabledResult(true, STREAMING_FALLBACK_REASONS.WORKERS_DISABLED_BY_CAPABILITY, effectiveTier, limits, clampedFields);
  }

  let workerBackend = rawBackend || 'auto';
  if (rawBackend === undefined) {
    if (capsRes.explicitWebWorker === true && capsRes.explicitNodeWorkerThreads !== true) {
      workerBackend = 'web_worker';
    } else if (capsRes.explicitNodeWorkerThreads === true && capsRes.explicitWebWorker !== true) {
      workerBackend = 'node_threads';
    } else if (capsRes.explicitWebWorker === false && capsRes.explicitNodeWorkerThreads === false) {
      workerBackend = capsRes.microtaskFallback ? 'microtask' : 'disabled';
    } else if (!capsRes.webWorker && !capsRes.nodeWorkerThreads && capsRes.workers !== true) {
      workerBackend = capsRes.microtaskFallback ? 'microtask' : 'disabled';
    }
  }

  if (workerBackend === 'disabled') {
    return buildDisabledResult(true, STREAMING_FALLBACK_REASONS.WORKERS_UNAVAILABLE, effectiveTier, limits, clampedFields);
  }

  const hwPoolSize = computeWorkerPoolSize(capsRes.hardwareConcurrency);
  let workerCount = Math.min(hwPoolSize, limits.maxWorkers);
  if (capsRes.maxWorkers !== undefined) {
    workerCount = Math.min(workerCount, capsRes.maxWorkers);
  }
  workerCount = Math.max(1, workerCount);
  const maxInFlight = Math.max(1, Math.min(limits.maxInFlight, workerCount));
  limits.maxInFlight = maxInFlight;

  const frozenLimits = Object.freeze({ ...limits });
  return Object.freeze({
    ok: true,
    enabled: true,
    useWorkers: true,
    reason: null,
    tier: effectiveTier,
    workerCount,
    workerBackend,
    maxQueueDepth: frozenLimits.maxQueueDepth,
    maxInFlight,
    maxPendingUploads: frozenLimits.maxPendingUploads,
    maxUploadsPerFrame: frozenLimits.maxUploadsPerFrame,
    maxUploadBytesPerFrame: frozenLimits.maxUploadBytesPerFrame,
    maxGpuBytes: frozenLimits.maxGpuBytes,
    frameUploadBudgetMs: frozenLimits.frameUploadBudgetMs,
    hardFrameCapMs: frozenLimits.hardFrameCapMs,
    maxSyncFallbacksPerFrame: frozenLimits.maxSyncFallbacksPerFrame,
    allowedLods: Object.freeze([0]),
    allowWholeMap: false,
    strictEquivalence: true,
    budgetProfile: BUDGET_PROFILES[effectiveTier],
    limits: frozenLimits,
    clampedFields: Object.freeze(clampedFields),
  });
}

function addBufferViewBytes(view, seenBuffers) {
  if (!view || !ArrayBuffer.isView(view)) return 0;
  const buf = view.buffer;
  if (!buf || seenBuffers.has(buf)) return 0;
  seenBuffers.add(buf);
  return view.byteLength;
}

function addGeometryBytes(geom, seenBuffers) {
  if (!geom || typeof geom !== 'object') return 0;
  let total = 0;
  const attrs = geom.attributes;
  if (attrs && typeof attrs === 'object') {
    const keys = Object.keys(attrs);
    for (let i = 0; i < keys.length; i++) {
      total += addBufferViewBytes(attrs[keys[i]]?.array, seenBuffers);
    }
  }
  if (geom.index) {
    total += addBufferViewBytes(geom.index.array, seenBuffers);
  }
  return total;
}

function addLayerBytes(layer, seenBuffers) {
  if (!layer || typeof layer !== 'object') return 0;
  let total = 0;
  total += addBufferViewBytes(layer.positions, seenBuffers);
  total += addBufferViewBytes(layer.normals, seenBuffers);
  total += addBufferViewBytes(layer.colors, seenBuffers);
  total += addBufferViewBytes(layer.uvs, seenBuffers);
  total += addBufferViewBytes(layer.metals, seenBuffers);
  total += addBufferViewBytes(layer.waterDepths, seenBuffers);
  total += addBufferViewBytes(layer.indices, seenBuffers);
  return total;
}

/**
 * Computes deduplicated GPU geometry attribute/index byte length for a
 * `ChunkResult`, a single pure mesh layer, an assembled geometry bundle,
 * or a `THREE.BufferGeometry`.
 *
 * @param {object | null | undefined} target
 * @returns {number}
 */
export function estimateChunkGeometryBytes(target) {
  if (!target || typeof target !== 'object') return 0;
  const seen = new Set();
  if (target.isBufferGeometry || target.attributes) {
    return addGeometryBytes(target, seen);
  }
  if (
    target.solidGeometry ||
    target.emissiveGeometry ||
    target.subseaGeometry ||
    target.waterGeometry
  ) {
    let total = 0;
    total += addGeometryBytes(target.solidGeometry, seen);
    total += addGeometryBytes(target.emissiveGeometry, seen);
    total += addGeometryBytes(target.subseaGeometry, seen);
    total += addGeometryBytes(target.waterGeometry, seen);
    return total;
  }
  let total = addLayerBytes(target, seen);
  total += addLayerBytes(target.emissiveLayer, seen);
  total += addLayerBytes(target.subseaLayer, seen);
  total += addLayerBytes(target.waterLayer, seen);
  return total;
}

/**
 * Pure classification of whether a chunk can be built identically via the
 * frozen worker `ChunkRequest` contract (`{ epoch, seed, cx, cz, lod, priority, generatorVersion }`).
 *
 * @param {object} context
 * @returns {{ equivalent: boolean, reason: string | null }}
 */
export function classifyChunkWorkerEquivalence(context = {}) {
  if (!context || typeof context !== 'object') {
    return { equivalent: false, reason: STREAMING_FALLBACK_REASONS.DISABLED };
  }
  if (context.useWorkers === false) {
    return { equivalent: false, reason: context.disabledReason || STREAMING_FALLBACK_REASONS.DISABLED };
  }
  if (context.headlessDataOnly) {
    return { equivalent: false, reason: STREAMING_FALLBACK_REASONS.HEADLESS_DATA_ONLY };
  }
  if ((context.lod ?? 0) !== 0) {
    return { equivalent: false, reason: STREAMING_FALLBACK_REASONS.UNSUPPORTED_LOD };
  }
  if (!context.hasValidSeed) {
    return { equivalent: false, reason: STREAMING_FALLBACK_REASONS.INVALID_SEED };
  }
  if (context.isSharedMacroGraph === false) {
    return { equivalent: false, reason: STREAMING_FALLBACK_REASONS.NON_SHARED_MACRO_GRAPH };
  }
  if (context.isWonderChunk) {
    return { equivalent: false, reason: STREAMING_FALLBACK_REASONS.WONDER_CHUNK };
  }
  if (context.isWonderEdge) {
    return { equivalent: false, reason: STREAMING_FALLBACK_REASONS.WONDER_EDGE };
  }
  if (context.builtinsModified) {
    return { equivalent: false, reason: STREAMING_FALLBACK_REASONS.BUILTIN_EXCLUSIONS_MODIFIED };
  }
  if (context.hasExclusionOverlap) {
    return { equivalent: false, reason: STREAMING_FALLBACK_REASONS.EXCLUSION_ZONE_OVERLAP };
  }
  if (context.hasStructureProps) {
    return { equivalent: false, reason: STREAMING_FALLBACK_REASONS.STRUCTURE_PROPS };
  }
  if (context.microFoliageEnabled === true) {
    if (context.hasMicroFoliageAnchors === true || context.microFoliageProvenEmpty !== true) {
      return { equivalent: false, reason: STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_REQUIRED };
    }
  } else if (
    context.microFoliageEnabled !== false &&
    (context.hasMicroFoliageAnchors === true || context.microFoliageProvenEmpty === false)
  ) {
    return { equivalent: false, reason: STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_REQUIRED };
  }
  return { equivalent: true, reason: null };
}

const OPTIONAL_DISPATCH_BOOL_KEYS = Object.freeze([
  'headlessDataOnly',
  'isWonderChunk',
  'isWonderEdge',
  'builtinsModified',
  'hasExclusionOverlap',
  'hasStructureProps',
  'evidenceStale',
]);

function makeDispatchDecision(equivalent, reason, evidence) {
  return Object.freeze({ equivalent, reason, evidence });
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function checkDispatchIdentity(context) {
  if (context.expectedEpoch !== undefined) {
    if (
      !Number.isInteger(context.expectedEpoch) ||
      context.expectedEpoch < 0 ||
      !Number.isInteger(context.epoch) ||
      context.epoch !== context.expectedEpoch
    ) {
      return STREAMING_FALLBACK_REASONS.STALE_EPOCH;
    }
  } else if (context.epoch !== undefined && (!Number.isInteger(context.epoch) || context.epoch < 0)) {
    return STREAMING_FALLBACK_REASONS.STALE_EPOCH;
  }

  if (context.expectedSeed !== undefined) {
    if (!isNonEmptyString(context.expectedSeed) || !isNonEmptyString(context.seed) || context.seed.trim() !== context.expectedSeed.trim()) {
      return STREAMING_FALLBACK_REASONS.STALE_EPOCH;
    }
  } else if (context.seed !== undefined && !isNonEmptyString(context.seed)) {
    return STREAMING_FALLBACK_REASONS.STALE_EPOCH;
  }

  if (context.expectedWorldId !== undefined) {
    if (context.expectedWorldId === null) {
      if (context.worldId !== undefined && context.worldId !== null) {
        return STREAMING_FALLBACK_REASONS.WORLD_MISMATCH;
      }
    } else if (
      !isNonEmptyString(context.expectedWorldId) ||
      !isNonEmptyString(context.worldId) ||
      context.worldId.trim() !== context.expectedWorldId.trim()
    ) {
      return STREAMING_FALLBACK_REASONS.WORLD_MISMATCH;
    }
  } else if (context.worldId !== undefined && context.worldId !== null && !isNonEmptyString(context.worldId)) {
    return STREAMING_FALLBACK_REASONS.WORLD_MISMATCH;
  }

  if (context.expectedGeneratorVersion !== undefined) {
    if (
      !Number.isInteger(context.expectedGeneratorVersion) ||
      context.expectedGeneratorVersion < 1 ||
      !Number.isInteger(context.generatorVersion) ||
      context.generatorVersion !== context.expectedGeneratorVersion
    ) {
      return STREAMING_FALLBACK_REASONS.GENERATOR_VERSION_MISMATCH;
    }
  } else if (
    context.generatorVersion !== undefined &&
    (!Number.isInteger(context.generatorVersion) || context.generatorVersion < 1)
  ) {
    return STREAMING_FALLBACK_REASONS.GENERATOR_VERSION_MISMATCH;
  }

  return null;
}

/**
 * Strict final-dispatch and reply re-verification gate for worker chunk builds.
 * Unlike the legacy preliminary screen `classifyChunkWorkerEquivalence`, this only
 * allows dispatch when `useWorkers === true`, `hasValidSeed === true`,
 * `isSharedMacroGraph === true`, identity/freshness checks pass, and micro-foliage
 * evidence is either explicitly disabled without contradiction (`evidence: 'disabled'`)
 * or explicitly enabled with no anchors and proven empty (`evidence: 'proven_empty'`).
 * Omitted, partial, contradictory, or stale evidence falls back synchronously.
 *
 * @param {object} [context={}]
 * @returns {Readonly<{ equivalent: boolean, reason: string | null, evidence: 'disabled' | 'proven_empty' | 'required' | 'missing' | 'contradictory' | 'stale' | null }>}
 */
export function classifyChunkForDispatch(context = {}) {
  if (!isPlainObject(context)) {
    return makeDispatchDecision(false, STREAMING_FALLBACK_REASONS.INVALID_DISPATCH_CONTEXT, null);
  }
  const keyCheck = inspectOwnKeys(context, false);
  if (!keyCheck.ok) {
    return makeDispatchDecision(false, STREAMING_FALLBACK_REASONS.INVALID_DISPATCH_CONTEXT, null);
  }
  if (
    context.disabledReason !== undefined &&
    context.disabledReason !== null &&
    typeof context.disabledReason !== 'string'
  ) {
    return makeDispatchDecision(false, STREAMING_FALLBACK_REASONS.INVALID_DISPATCH_CONTEXT, null);
  }
  for (let i = 0; i < OPTIONAL_DISPATCH_BOOL_KEYS.length; i++) {
    const key = OPTIONAL_DISPATCH_BOOL_KEYS[i];
    if (context[key] !== undefined && typeof context[key] !== 'boolean') {
      return makeDispatchDecision(false, STREAMING_FALLBACK_REASONS.INVALID_DISPATCH_CONTEXT, null);
    }
  }
  if (context.useWorkers !== true) {
    const reason = isNonEmptyString(context.disabledReason)
      ? context.disabledReason
      : (context.useWorkers === false
        ? STREAMING_FALLBACK_REASONS.DISABLED
        : STREAMING_FALLBACK_REASONS.DISABLED_BY_DEFAULT);
    return makeDispatchDecision(false, reason, null);
  }
  if (context.headlessDataOnly === true) {
    return makeDispatchDecision(false, STREAMING_FALLBACK_REASONS.HEADLESS_DATA_ONLY, null);
  }
  if (context.lod !== undefined && context.lod !== 0) {
    return makeDispatchDecision(false, STREAMING_FALLBACK_REASONS.UNSUPPORTED_LOD, null);
  }
  if (context.hasValidSeed !== true) {
    return makeDispatchDecision(false, STREAMING_FALLBACK_REASONS.INVALID_SEED, null);
  }
  if (context.isSharedMacroGraph !== true) {
    return makeDispatchDecision(false, STREAMING_FALLBACK_REASONS.NON_SHARED_MACRO_GRAPH, null);
  }

  const identityReason = checkDispatchIdentity(context);
  if (identityReason !== null) {
    return makeDispatchDecision(false, identityReason, 'stale');
  }

  const baseCheck = classifyChunkWorkerEquivalence({
    useWorkers: true,
    disabledReason: context.disabledReason,
    headlessDataOnly: false,
    lod: 0,
    hasValidSeed: true,
    isSharedMacroGraph: true,
    isWonderChunk: context.isWonderChunk === true,
    isWonderEdge: context.isWonderEdge === true,
    builtinsModified: context.builtinsModified === true,
    hasExclusionOverlap: context.hasExclusionOverlap === true,
    hasStructureProps: context.hasStructureProps === true,
  });
  if (!baseCheck.equivalent) {
    return makeDispatchDecision(false, baseCheck.reason, null);
  }

  if (context.evidenceStale === true) {
    return makeDispatchDecision(false, STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_EVIDENCE_STALE, 'stale');
  }
  if (context.evidenceEpoch !== undefined) {
    const currentEpoch = context.expectedEpoch !== undefined ? context.expectedEpoch : context.epoch;
    if (
      !Number.isInteger(context.evidenceEpoch) ||
      context.evidenceEpoch < 0 ||
      !Number.isInteger(currentEpoch) ||
      currentEpoch < 0 ||
      context.evidenceEpoch !== currentEpoch
    ) {
      return makeDispatchDecision(false, STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_EVIDENCE_STALE, 'stale');
    }
  }
  if (context.expectedEvidenceRevision !== undefined) {
    if (
      !Number.isInteger(context.expectedEvidenceRevision) ||
      context.expectedEvidenceRevision < 0 ||
      !Number.isInteger(context.evidenceRevision) ||
      context.evidenceRevision !== context.expectedEvidenceRevision
    ) {
      return makeDispatchDecision(false, STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_EVIDENCE_STALE, 'stale');
    }
  } else if (
    context.evidenceRevision !== undefined &&
    (!Number.isInteger(context.evidenceRevision) || context.evidenceRevision < 0)
  ) {
    return makeDispatchDecision(false, STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_EVIDENCE_STALE, 'stale');
  }

  const enabled = context.microFoliageEnabled;
  const hasAnchors = context.hasMicroFoliageAnchors;
  const provenEmpty = context.microFoliageProvenEmpty;

  if (hasAnchors === true && provenEmpty === true) {
    return makeDispatchDecision(
      false,
      STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_EVIDENCE_CONTRADICTORY,
      'contradictory'
    );
  }

  if (enabled === false) {
    if (hasAnchors === true || provenEmpty === false) {
      return makeDispatchDecision(
        false,
        STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_EVIDENCE_CONTRADICTORY,
        'contradictory'
      );
    }
    if (
      (hasAnchors !== undefined && typeof hasAnchors !== 'boolean') ||
      (provenEmpty !== undefined && typeof provenEmpty !== 'boolean')
    ) {
      return makeDispatchDecision(false, STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_EVIDENCE_MISSING, 'missing');
    }
    return makeDispatchDecision(true, null, 'disabled');
  }

  if (enabled === true) {
    if (typeof hasAnchors !== 'boolean' || typeof provenEmpty !== 'boolean') {
      return makeDispatchDecision(false, STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_EVIDENCE_MISSING, 'missing');
    }
    if (hasAnchors === true || provenEmpty === false) {
      return makeDispatchDecision(false, STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_REQUIRED, 'required');
    }
    return makeDispatchDecision(true, null, 'proven_empty');
  }

  return makeDispatchDecision(false, STREAMING_FALLBACK_REASONS.MICRO_FOLIAGE_EVIDENCE_MISSING, 'missing');
}
