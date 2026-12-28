#!/usr/bin/env node
/**
 * M4-06 Final Release Soak & Native GPU Readiness Harness CLI + Verifier.
 *
 * Integrates seamlessly with:
 * - M4-02 (`PerfCapture`, `SeedPassBudgetModel`, `SeedSpikeAttributor`)
 * - M4-03 (`scripts/engineering/check-delivery-visuals.mjs`, 72-shot dual-track tour)
 * - M3-14 (`data/delivery/content_manifest.v1.json`, `check-game-completion.mjs`)
 * - R01A / R02A / R04B (`scripts/engineering/verify-release-receipt.mjs`)
 *
 * Modes:
 *   node scripts/engineering/run-m4-06-release-soak.mjs --verify <receipt.json...> [--allow-single-run] [--json]
 *   node scripts/engineering/run-m4-06-release-soak.mjs --check-readiness [--receipts a.json,b.json,...] [--visual-native p] [--visual-scaling p] [--json]
 *   node scripts/engineering/run-m4-06-release-soak.mjs --dry-run [--profile desktop_rtx30|apple_silicon] [--tier High|Ultra|Medium] [--out-dir dir] [--json]
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  EMPTY_SHA256,
  ZERO_SHA256,
  SHA256_HEX_RE,
  inspectNativeGpuProvenance,
} from './check-v07-visual-receipts.mjs';
import {
  REQUIRED_CAPITALS,
  loadDeliveryManifest,
  evaluateDeliveryVisuals,
} from './check-delivery-visuals.mjs';
import {
  loadRepoRawReceipts,
  verify_release,
} from './verify-release-receipt.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..', '..');

export const M4_06_RECEIPT_SCHEMA = 'seed_m4_06_soak_receipt_v1';
export const M4_06_READINESS_SCHEMA = 'seed_m4_06_release_readiness_v1';
export const TIMING_SEPARATION_POLICY = 'strict_cpu_gpu_separate_never_summed';

export const REQUIRED_WEATHER_TRANSITIONS = Object.freeze([
  'noon_clear',
  'overcast',
  'rain',
  'dusk',
  'wet_night',
]);

export const REQUIRED_RUN_IDS = Object.freeze(['1', '2', '3', 'soak']);
export const SUPPORTED_PROFILES = Object.freeze(['desktop_rtx30', 'apple_silicon']);

export const TIER_THRESHOLDS = Object.freeze({
  Low: Object.freeze({
    frameP95MaxMs: 14.5,
    frameP99MaxMs: 20.0,
    cpuProcessP95MaxMs: 8.0,
    maxSpikesOver50Ms: 0,
  }),
  Medium: Object.freeze({
    frameP95MaxMs: 16.0,
    frameP99MaxMs: 21.0,
    cpuProcessP95MaxMs: 9.0,
    maxSpikesOver50Ms: 0,
  }),
  High: Object.freeze({
    frameP95MaxMs: 16.67,
    frameP99MaxMs: 22.0,
    cpuProcessP95MaxMs: 10.0,
    maxSpikesOver50Ms: 0,
  }),
  Ultra: Object.freeze({
    frameP95MaxMs: 22.0,
    frameP99MaxMs: 28.0,
    cpuProcessP95MaxMs: 12.0,
    maxSpikesOver50Ms: 1,
  }),
});

export const SOAK_LIMITS = Object.freeze({
  minIndependentRuns: 3,
  minIndependentRunDurationSec: 180,
  minLongSoakDurationSec: 7200,
  minWarmupFrames: 60,
  maxVramDriftMb: 64.0,
  maxStaticMemDriftMb: 32.0,
  maxNodeCountDrift: 0,
  maxOrphanNodesEnd: 0,
  maxThermalDriftPct: 15.0,
});

const SOFTWARE_OR_FAKE_RE = /(dummy|mock|null|headless|swiftshader|llvmpipe|softpipe|lavapipe|mesa|microsoft basic render|warp|cpu_replay|synthetic|unknown)/i;
const VALID_NATIVE_APIS = new Set(['vulkan', 'd3d12', 'metal']);

export function canonicalJson(value) {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return '0';
    return JSON.stringify(Object.is(value, -0) ? 0 : value);
  }
  if (typeof value === 'string') return JSON.stringify(value);
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalJson(item)).join(',')}]`;
  }
  if (typeof value === 'object') {
    const keys = Object.keys(value).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    const entries = [];
    for (const k of keys) {
      if (value[k] === undefined) continue;
      entries.push(`${JSON.stringify(k)}:${canonicalJson(value[k])}`);
    }
    return `{${entries.join(',')}}`;
  }
  return JSON.stringify(String(value));
}

export function sha256Hex(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(String(input), 'utf8');
  return crypto.createHash('sha256').update(buf).digest('hex');
}

export function computeReceiptSha256(receipt) {
  if (!receipt || typeof receipt !== 'object') return '';
  const { sha256: _ignored, ...body } = receipt;
  return sha256Hex(canonicalJson(body));
}

export function signSoakReceipt(receiptBody) {
  const { sha256: _ignored, ...body } = receiptBody;
  return {
    ...body,
    sha256: sha256Hex(canonicalJson(body)),
  };
}

function makeIssue(code, severity, detail) {
  return { code, severity, detail };
}

function isFiniteNonNeg(val) {
  return typeof val === 'number' && Number.isFinite(val) && val >= 0;
}

function detectCpuGpuSummation(cpuMs, gpuMs, effectiveMs) {
  if (!isFiniteNonNeg(cpuMs) || !isFiniteNonNeg(gpuMs) || !isFiniteNonNeg(effectiveMs)) {
    return false;
  }
  if (cpuMs <= 0 || gpuMs <= 0) return false;
  const expectedMax = Math.max(cpuMs, gpuMs);
  const illegalSum = cpuMs + gpuMs;
  const closeToSum =
    effectiveMs > expectedMax + 0.25 &&
    Math.abs(effectiveMs - illegalSum) <= Math.max(0.5, illegalSum * 0.05);
  return closeToSum || effectiveMs > expectedMax + 0.5;
}

/**
 * Strictly verifies a single M4-06 soak receipt (`m4_06_soak_receipt.json`).
 * Enforces SHA-256 anti-tamper, hardware GPU honesty, strict CPU/GPU separation,
 * 60 FPS P95/P99 budgets, 0 unattributed >50ms spikes, 0 memory/node leak drift,
 * and 5-capital + post-road + all-weather visual parity.
 */
export function verifySoakReceipt(receipt, options = {}) {
  const requireHardware = options.requireHardware !== false;
  const requireDuration = Boolean(options.requireDuration);
  const errors = [];
  const tamperReasons = [];
  const warnings = [];

  if (!receipt || typeof receipt !== 'object') {
    const issue = makeIssue('INVALID_RECEIPT_OBJECT', 'error', 'Soak receipt must be a JSON object.');
    return {
      ok: false,
      hardwareVerified: false,
      tamperDetected: true,
      tamperReasons: [issue],
      errors: [issue],
      warnings,
      summary: null,
    };
  }

  // 1. Schema & SHA-256 tamper verification
  if (receipt.schema !== M4_06_RECEIPT_SCHEMA) {
    errors.push(makeIssue('INVALID_SCHEMA', 'error', `Expected schema ${M4_06_RECEIPT_SCHEMA}, got ${receipt.schema}`));
  }

  const declaredSha = String(receipt.sha256 || '').trim().toLowerCase();
  const recomputedSha = computeReceiptSha256(receipt);
  if (!SHA256_HEX_RE.test(declaredSha) || declaredSha === EMPTY_SHA256 || declaredSha === ZERO_SHA256) {
    const issue = makeIssue('RECEIPT_SHA256_INVALID', 'error', 'Receipt sha256 is missing, malformed, empty, or all-zero.');
    errors.push(issue);
    tamperReasons.push(issue);
  } else if (declaredSha !== recomputedSha) {
    const issue = makeIssue(
      'RECEIPT_SHA256_MISMATCH',
      'error',
      `Receipt sha256 mismatch: declared=${declaredSha.slice(0, 12)} recomputed=${recomputedSha.slice(0, 12)}`
    );
    errors.push(issue);
    tamperReasons.push(issue);
  }

  // 2. Native Forward+ GPU provenance & anti-forgery verification
  const device = receipt.device && typeof receipt.device === 'object' ? receipt.device : {};
  const gpuProv = inspectNativeGpuProvenance(device, {
    requireGraphicsApi: true,
    requireVerifiedFlag: true,
    requireDisplayServer: true,
  });

  const frameTiming = receipt.frameTiming && typeof receipt.frameTiming === 'object' ? receipt.frameTiming : {};
  const cpuFrame = frameTiming.cpu?.frame_ms || {};
  const cpuProcess = frameTiming.cpu?.process_ms || {};
  const gpuFrame = frameTiming.gpu?.frame_ms || {};
  const gpuVerified = frameTiming.gpu?.verified === true;
  const effFrame = frameTiming.effectiveFrame || {};

  const gpuDeviceStr = String(device.gpu_device || device.device || '').trim();
  const driverStr = String(device.driver || '').trim();
  const graphicsApiStr = String(device.graphics_api || '').trim().toLowerCase();
  const rendererStr = String(device.renderer || '').trim().toLowerCase();

  const hardwareProofFailures = [];
  if (!gpuProv.valid) hardwareProofFailures.push(...gpuProv.reasons);
  if (!VALID_NATIVE_APIS.has(graphicsApiStr)) hardwareProofFailures.push(`invalid_graphics_api:${graphicsApiStr || 'missing'}`);
  if (rendererStr !== 'forward_plus') hardwareProofFailures.push(`renderer_not_forward_plus:${rendererStr || 'missing'}`);
  if (!gpuDeviceStr || SOFTWARE_OR_FAKE_RE.test(gpuDeviceStr)) hardwareProofFailures.push(`fake_or_software_gpu:${gpuDeviceStr || 'missing'}`);
  if (!driverStr || SOFTWARE_OR_FAKE_RE.test(driverStr)) hardwareProofFailures.push(`fake_or_software_driver:${driverStr || 'missing'}`);
  if (receipt.provenance !== 'host_measured') hardwareProofFailures.push(`non_host_provenance:${receipt.provenance || 'missing'}`);
  if (!gpuVerified || !isFiniteNonNeg(gpuFrame.p95) || Number(gpuFrame.count || 0) <= 0 || gpuFrame.status === 'unknown') {
    hardwareProofFailures.push('gpu_timestamps_unavailable_or_unverified');
  }

  const genuinelyHardwareVerified = hardwareProofFailures.length === 0;
  if ((receipt.hardwareVerified === true || receipt.provenance === 'host_measured') && !genuinelyHardwareVerified) {
    const issue = makeIssue(
      'SPOOFED_HARDWARE_VERIFIED',
      'error',
      `Receipt claims hardwareVerified/host_measured but failed native GPU provenance: ${hardwareProofFailures.join(', ')}`
    );
    errors.push(issue);
    tamperReasons.push(issue);
  }
  if (requireHardware && !genuinelyHardwareVerified) {
    errors.push(
      makeIssue(
        'HARDWARE_GPU_NOT_VERIFIED',
        'error',
        `Physical non-headless Forward+ desktop GPU proof required: ${hardwareProofFailures.join(', ')}`
      )
    );
  }

  // 3. Strict CPU / GPU timing separation (never summed)
  if (receipt.timingSeparationPolicy !== TIMING_SEPARATION_POLICY) {
    errors.push(makeIssue('INVALID_TIMING_SEPARATION_POLICY', 'error', `Expected ${TIMING_SEPARATION_POLICY}`));
  }
  if (effFrame.cpu_gpu_summed !== false) {
    const issue = makeIssue('CPU_GPU_SUMMED_FLAG_VIOLATION', 'error', 'effectiveFrame.cpu_gpu_summed must strictly be false.');
    errors.push(issue);
    tamperReasons.push(issue);
  }
  if (detectCpuGpuSummation(cpuFrame.p95, gpuFrame.p95, effFrame.p95_ms)) {
    const issue = makeIssue(
      'CPU_GPU_SUMMATION_DETECTED',
      'error',
      `Illegal CPU+GPU summation detected: cpuP95=${cpuFrame.p95}, gpuP95=${gpuFrame.p95}, effectiveP95=${effFrame.p95_ms}`
    );
    errors.push(issue);
    tamperReasons.push(issue);
  }

  // 4. Tier frame-time P95 / P99 / CPU process P95 thresholds
  const tier = TIER_THRESHOLDS[receipt.tier] ? receipt.tier : 'High';
  const limits = TIER_THRESHOLDS[tier];

  if (!isFiniteNonNeg(effFrame.p95_ms) || effFrame.p95_ms > limits.frameP95MaxMs + 0.001) {
    errors.push(
      makeIssue(
        'FRAME_P95_OVER_BUDGET',
        'error',
        `Effective frame P95 ${effFrame.p95_ms}ms exceeds ${tier} budget ${limits.frameP95MaxMs}ms`
      )
    );
  }
  if (isFiniteNonNeg(cpuFrame.p95) && cpuFrame.p95 > limits.frameP95MaxMs + 0.001) {
    errors.push(
      makeIssue(
        'CPU_FRAME_P95_OVER_BUDGET',
        'error',
        `CPU frame P95 ${cpuFrame.p95}ms exceeds ${tier} budget ${limits.frameP95MaxMs}ms`
      )
    );
  }
  if (isFiniteNonNeg(gpuFrame.p95) && gpuFrame.p95 > limits.frameP95MaxMs + 0.001) {
    errors.push(
      makeIssue(
        'GPU_FRAME_P95_OVER_BUDGET',
        'error',
        `GPU frame P95 ${gpuFrame.p95}ms exceeds ${tier} budget ${limits.frameP95MaxMs}ms`
      )
    );
  }
  if (!isFiniteNonNeg(effFrame.p99_ms) || effFrame.p99_ms > limits.frameP99MaxMs + 0.001) {
    errors.push(
      makeIssue(
        'FRAME_P99_OVER_BUDGET',
        'error',
        `Effective frame P99 ${effFrame.p99_ms}ms exceeds ${tier} budget ${limits.frameP99MaxMs}ms`
      )
    );
  }
  if (isFiniteNonNeg(cpuProcess.p95) && cpuProcess.p95 > limits.cpuProcessP95MaxMs + 0.001) {
    errors.push(
      makeIssue(
        'CPU_PROCESS_P95_OVER_BUDGET',
        'error',
        `CPU process P95 ${cpuProcess.p95}ms exceeds ${tier} budget ${limits.cpuProcessP95MaxMs}ms`
      )
    );
  }

  // 5. >50ms spike attribution (0 unattributed >50ms spikes)
  const spikes = receipt.spikes && typeof receipt.spikes === 'object' ? receipt.spikes : {};
  const spikes50 = Number(spikes.count_over_50ms ?? 0);
  const unattrib50Explicit = Number(spikes.unattributed_over_50ms ?? 0);
  const unattrib50Sub = Number(spikes.subsystem_attribution?.unhandled_external_stall?.over_50ms ?? 0);
  const unattrib50 = Math.max(unattrib50Explicit, unattrib50Sub);

  if (unattrib50 > 0) {
    errors.push(
      makeIssue(
        'UNATTRIBUTED_SPIKE_OVER_50MS',
        'error',
        `Detected ${unattrib50} unattributed >50ms frame spikes (threshold: 0)`
      )
    );
  }
  if (spikes50 > limits.maxSpikesOver50Ms) {
    errors.push(
      makeIssue(
        'SEVERE_SPIKE_OVER_50MS',
        'error',
        `Detected ${spikes50} severe >50ms spikes (max allowed for ${tier}: ${limits.maxSpikesOver50Ms})`
      )
    );
  }

  // 6. Memory, VRAM, node count, orphan leaks & thermal steady-state drift
  const mem = receipt.memoryAndNodes && typeof receipt.memoryAndNodes === 'object' ? receipt.memoryAndNodes : {};
  const vramDrift = Number(mem.vram_drift_mb ?? 0);
  const staticDrift = Number(mem.static_mem_drift_mb ?? 0);
  const nodeDrift = Number(mem.node_count_drift ?? 0);
  const orphansEnd = Number(mem.orphan_nodes_end ?? 0);

  if (orphansEnd > SOAK_LIMITS.maxOrphanNodesEnd) {
    errors.push(makeIssue('ORPHAN_NODE_LEAK', 'error', `orphan_nodes_end=${orphansEnd} exceeds 0`));
  }
  if (vramDrift > SOAK_LIMITS.maxVramDriftMb) {
    errors.push(
      makeIssue(
        'MEMORY_LEAK_DRIFT',
        'error',
        `VRAM drift +${vramDrift} MB exceeds steady-state limit ${SOAK_LIMITS.maxVramDriftMb} MB`
      )
    );
  }
  if (staticDrift > SOAK_LIMITS.maxStaticMemDriftMb) {
    errors.push(
      makeIssue(
        'MEMORY_LEAK_DRIFT',
        'error',
        `Static memory drift +${staticDrift} MB exceeds steady-state limit ${SOAK_LIMITS.maxStaticMemDriftMb} MB`
      )
    );
  }
  if (nodeDrift > SOAK_LIMITS.maxNodeCountDrift) {
    errors.push(makeIssue('NODE_LEAK_DRIFT', 'error', `Scene node count drifted by +${nodeDrift} (limit: 0)`));
  }

  const thermal = receipt.thermalSteadyState && typeof receipt.thermalSteadyState === 'object' ? receipt.thermalSteadyState : {};
  if (thermal.throttlingDetected === true || Number(thermal.driftPct ?? 0) > SOAK_LIMITS.maxThermalDriftPct) {
    errors.push(
      makeIssue(
        'THERMAL_THROTTLING_DETECTED',
        'error',
        `Thermal steady-state drift ${thermal.driftPct}% (throttlingDetected=${thermal.throttlingDetected}) exceeds ${SOAK_LIMITS.maxThermalDriftPct}%`
      )
    );
  }

  // 7. Route coverage (all 5 capitals + wilderness post-roads + all weather transitions)
  const route = receipt.routeCoverage && typeof receipt.routeCoverage === 'object' ? receipt.routeCoverage : {};
  const capitalsVisited = new Set(Array.isArray(route.capitalsVisited) ? route.capitalsVisited : []);
  const missingCapitals = REQUIRED_CAPITALS.filter((c) => !capitalsVisited.has(c));
  if (missingCapitals.length > 0) {
    errors.push(
      makeIssue('MISSING_CAPITAL_SOAK_COVERAGE', 'error', `Missing capitals in soak route: ${missingCapitals.join(', ')}`)
    );
  }
  const postRoadsVisited = Array.isArray(route.postRoadsVisited) ? route.postRoadsVisited : [];
  if (postRoadsVisited.length < 1) {
    errors.push(makeIssue('MISSING_POST_ROAD_COVERAGE', 'error', 'Soak route must traverse at least one wilderness post-road.'));
  }
  const weatherVisited = new Set(Array.isArray(route.weatherTransitionsVisited) ? route.weatherTransitionsVisited : []);
  const missingWeather = REQUIRED_WEATHER_TRANSITIONS.filter((w) => !weatherVisited.has(w));
  if (missingWeather.length > 0) {
    errors.push(
      makeIssue('MISSING_WEATHER_TRANSITIONS', 'error', `Missing weather transitions: ${missingWeather.join(', ')}`)
    );
  }

  // 8. Visual parity (Teardown micro-voxel crispness + Shadows of Doubt all-weather readability)
  const vp = receipt.visualParity && typeof receipt.visualParity === 'object' ? receipt.visualParity : {};
  const crisp = vp.teardownCrispness && typeof vp.teardownCrispness === 'object' ? vp.teardownCrispness : {};
  if (crisp.teardown_micro_voxel_crispness_ok !== true || crisp.double_temporal_aa === true || crisp.bloom_zero_crisp !== true) {
    errors.push(
      makeIssue(
        'VISUAL_PARITY_CRISPNESS_FAILED',
        'error',
        'Teardown micro-voxel crispness audit failed (requires double_temporal_aa=false and bloom_zero_crisp=true).'
      )
    );
  }
  if (
    vp.allWeatherReadabilityOk !== true ||
    vp.wetMirrorGlazeDetected === true ||
    vp.duskMaskingDetected === true ||
    vp.wetNightReadable !== true
  ) {
    errors.push(
      makeIssue(
        'VISUAL_PARITY_WEATHER_FAILED',
        'error',
        `All-weather readability audit failed (allWeatherOk=${vp.allWeatherReadabilityOk}, wetMirrorGlaze=${vp.wetMirrorGlazeDetected}, duskMasking=${vp.duskMaskingDetected}, wetNightReadable=${vp.wetNightReadable})`
      )
    );
  }

  // 9. Optional duration / warmup check
  if (requireDuration) {
    const runId = String(receipt.runId || '');
    const minDur = runId === 'soak' ? SOAK_LIMITS.minLongSoakDurationSec : SOAK_LIMITS.minIndependentRunDurationSec;
    if (Number(receipt.actualDurationSec || 0) < minDur) {
      errors.push(
        makeIssue(
          'DURATION_BELOW_THRESHOLD',
          'error',
          `Run "${runId}" actualDurationSec=${receipt.actualDurationSec}s is below required ${minDur}s`
        )
      );
    }
    if (Number(receipt.warmupFrames || 0) < SOAK_LIMITS.minWarmupFrames) {
      errors.push(
        makeIssue(
          'WARMUP_BELOW_THRESHOLD',
          'error',
          `warmupFrames=${receipt.warmupFrames} is below minimum ${SOAK_LIMITS.minWarmupFrames}`
        )
      );
    }
  }

  const ok = errors.length === 0 && tamperReasons.length === 0;
  return {
    ok,
    hardwareVerified: genuinelyHardwareVerified,
    tamperDetected: tamperReasons.length > 0,
    tamperReasons,
    errors,
    warnings,
    summary: {
      runId: String(receipt.runId || ''),
      tier,
      profile: String(receipt.profile || ''),
      gpuDevice: gpuDeviceStr,
      graphicsApi: graphicsApiStr,
      effectiveP50Ms: effFrame.p50_ms ?? null,
      effectiveP95Ms: effFrame.p95_ms ?? null,
      effectiveP99Ms: effFrame.p99_ms ?? null,
      spikesOver50Ms: spikes50,
      unattributedOver50Ms: unattrib50,
      vramDriftMb: vramDrift,
      staticMemDriftMb: staticDrift,
      orphanNodesEnd: orphansEnd,
      actualDurationSec: Number(receipt.actualDurationSec || 0),
      sha256: declaredSha,
    },
  };
}

/**
 * Verifies a full M4-06 soak suite: 3 independent runs (>=180s each) + 1 long 2h soak (>=7200s).
 */
export function verifySoakSuite(receipts, options = {}) {
  const list = Array.isArray(receipts) ? receipts : [];
  const perRun = [];
  const errors = [];
  const tamperReasons = [];
  const seenRunIds = new Map();
  const seenShas = new Set();

  for (let i = 0; i < list.length; i++) {
    const r = list[i];
    const res = verifySoakReceipt(r, {
      requireHardware: options.requireHardware !== false,
      requireDuration: options.requireDuration !== false,
    });
    perRun.push(res);
    for (const e of res.errors) errors.push({ ...e, runIndex: i, runId: String(r?.runId || '') });
    for (const t of res.tamperReasons) tamperReasons.push({ ...t, runIndex: i, runId: String(r?.runId || '') });

    const rid = String(r?.runId || '');
    const sha = String(r?.sha256 || '');
    if (sha && seenShas.has(sha)) {
      const dup = makeIssue('DUPLICATE_RECEIPT_REPLAY', 'error', `Duplicate receipt sha256 replayed for run "${rid}"`);
      errors.push(dup);
      tamperReasons.push(dup);
    }
    if (sha) seenShas.add(sha);
    if (rid) {
      if (seenRunIds.has(rid)) {
        errors.push(makeIssue('DUPLICATE_RUN_ID', 'error', `Duplicate runId "${rid}" in soak suite`));
      }
      seenRunIds.set(rid, res);
    }
  }

  let independentRunCount = 0;
  for (const id of ['1', '2', '3']) {
    if (seenRunIds.has(id) && seenRunIds.get(id).ok) {
      independentRunCount++;
    } else if (!seenRunIds.has(id)) {
      errors.push(makeIssue('MISSING_INDEPENDENT_RUN', 'error', `Missing independent run "${id}" (3 independent >=180s runs required)`));
    }
  }

  const soakRes = seenRunIds.get('soak') || null;
  const longSoakCompleted = Boolean(soakRes && soakRes.ok);
  if (!soakRes) {
    errors.push(makeIssue('MISSING_LONG_SOAK_RUN', 'error', 'Missing 2-hour thermal soak run ("soak", duration >= 7200s)'));
  }

  const allHardwareVerified = perRun.length > 0 && perRun.every((r) => r.hardwareVerified === true);
  const ok =
    errors.length === 0 &&
    tamperReasons.length === 0 &&
    independentRunCount >= SOAK_LIMITS.minIndependentRuns &&
    longSoakCompleted &&
    allHardwareVerified;

  return {
    ok,
    hardwareVerified: ok && allHardwareVerified,
    tamperDetected: tamperReasons.length > 0,
    independentRunCount,
    longSoakCompleted,
    receiptCount: list.length,
    errors,
    tamperReasons,
    perRun,
  };
}

/**
 * Generates exact dry-run execution plan for Windows RTX 30/40-series or Apple Silicon hosts.
 */
export function buildDryRunPlan({
  profile = 'desktop_rtx30',
  tier = 'High',
  outDir = 'artifacts/delivery/m4_06_soak',
  godotBin = null,
} = {}) {
  const normProfile = SUPPORTED_PROFILES.includes(profile) ? profile : 'desktop_rtx30';
  const normTier = TIER_THRESHOLDS[tier] ? tier : 'High';
  const bin = godotBin || (normProfile === 'apple_silicon' ? '/Applications/Godot.app/Contents/MacOS/Godot' : 'godot.exe');
  const absOut = path.isAbsolute(outDir) ? outDir : path.join(REPO_ROOT, outDir);

  const runs = [
    { run: '1', duration: 180, warmup: 60, outSubdir: path.join(outDir, normProfile, 'run_1') },
    { run: '2', duration: 180, warmup: 60, outSubdir: path.join(outDir, normProfile, 'run_2') },
    { run: '3', duration: 180, warmup: 60, outSubdir: path.join(outDir, normProfile, 'run_3') },
    { run: 'soak', duration: 7200, warmup: 60, thermalLog: true, outSubdir: path.join(outDir, normProfile, 'soak_2h') },
  ];

  const soakCommands = runs.map((r) => {
    const thermalFlag = r.thermalLog ? ' --thermal-log' : '';
    return `${bin} --path godot --resolution 1920x1080 --script res://tests/live_m4_06_soak.gd -- --tier=${normTier} --run=${r.run} --duration=${r.duration} --warmup=${r.warmup} --profile=${normProfile} --out-dir=${r.outSubdir}${thermalFlag}`;
  });

  const visualCommand =
    normProfile === 'apple_silicon'
      ? `${bin} --path godot --resolution 1920x1080 -- --visual-tour=delivery --tour-profile=native_1080p --quality=${normTier} --visual-tour-out=${path.join(outDir, normProfile, 'visual_native_1080p')} --visual-tour-quit=1`
      : `powershell -ExecutionPolicy Bypass -File scripts\\visual\\verify-desktop.ps1 -Quality ${normTier} -Profile both -OutDir ${path.join(outDir, normProfile, 'visual_receipts')}`;

  const verifyReceiptPaths = runs.map((r) => path.join(r.outSubdir, 'm4_06_soak_receipt.json'));
  const verifyCommand = `node scripts/engineering/run-m4-06-release-soak.mjs --verify ${verifyReceiptPaths.join(' ')} --strict --json`;
  const readinessCommand = `node scripts/engineering/run-m4-06-release-soak.mjs --check-readiness --receipts ${verifyReceiptPaths.join(',')} --json`;

  return {
    schema: 'seed_m4_06_dry_run_plan_v1',
    profile: normProfile,
    tier: normTier,
    outputRoot: absOut,
    thresholds: {
      ...TIER_THRESHOLDS[normTier],
      ...SOAK_LIMITS,
    },
    soakCommands,
    visualCommand,
    verifyCommand,
    readinessCommand,
  };
}

function readJsonSafe(filePath) {
  try {
    return { ok: true, data: JSON.parse(fs.readFileSync(filePath, 'utf8')) };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

/**
 * Cross-checks M4-06 soak receipts against M4-03 72-shot visuals, R01A signing,
 * R04B independent review, and M3-14 game completion manifest.
 * Recommendation-only: strictly "Hold" or "ReadyForApproval" (zero publish authority).
 */
export function checkReleaseReadiness(options = {}) {
  const repoRoot = options.repoRoot || REPO_ROOT;
  const blockingReasons = [];
  const tamperReasons = [];

  // 1. M4-06 Soak Suite verification (or fallback inspection of R02A fixture)
  let soakResult = null;
  if (Array.isArray(options.soakReceipts) && options.soakReceipts.length > 0) {
    soakResult = verifySoakSuite(options.soakReceipts, {
      requireHardware: true,
      requireDuration: true,
    });
    if (soakResult.tamperDetected) {
      for (const t of soakResult.tamperReasons) tamperReasons.push(t.detail || t.code);
    }
    if (!soakResult.ok) {
      blockingReasons.push(`M4-06 native GPU soak suite failed (${soakResult.errors.map((e) => e.code).join(', ')})`);
    }
  } else {
    const r02aPath = path.join(repoRoot, 'rust/seed_core/fixtures/native/r02a.json');
    const r02aRead = readJsonSafe(r02aPath);
    const r02aHw = Boolean(r02aRead.ok && r02aRead.data?.hardwareVerified === true && r02aRead.data?.provenance === 'host_measured');
    soakResult = {
      ok: r02aHw,
      hardwareVerified: r02aHw,
      tamperDetected: false,
      independentRunCount: Number(r02aRead.data?.report?.build?.independentRunCount || 0),
      longSoakCompleted: Boolean(r02aRead.data?.report?.build?.longSoakCompleted),
      source: 'r02a_fixture_fallback',
    };
    if (!r02aHw) {
      blockingReasons.push('M4-06 native GPU soak receipts not supplied and R02A hardwareVerified=false');
    }
  }

  // 2. M4-03 72-Shot Delivery Visual Tour cross-check
  const manifestPath = path.join(repoRoot, 'godot/data/visual_tour_delivery.json');
  const manifestLoad = loadDeliveryManifest(manifestPath);
  let visualGate = {
    manifestValid: manifestLoad.ok,
    expectedBaseShots: manifestLoad.ok ? Number(manifestLoad.manifest?.expected_total_shots || 72) : 0,
    verified: false,
    status: 'pending_native_gpu_capture',
  };
  if (!manifestLoad.ok) {
    blockingReasons.push(`M4-03 delivery visual manifest invalid: ${manifestLoad.error}`);
  } else if (options.visualEvaluation && typeof options.visualEvaluation === 'object') {
    visualGate.verified = options.visualEvaluation.ok === true;
    visualGate.status = visualGate.verified ? 'verified' : 'failed';
    if (!visualGate.verified) {
      blockingReasons.push('M4-03 72-shot dual-track delivery visual gate failed');
    }
  } else if (options.visualNativePath || options.visualScalingPath) {
    const ev = evaluateDeliveryVisuals({
      manifestPath,
      nativeReceiptsPath: options.visualNativePath || null,
      scalingReceiptsPath: options.visualScalingPath || null,
      strict: true,
      verifyFiles: options.verifyVisualFiles !== false,
    });
    visualGate.verified = ev.ok === true;
    visualGate.status = visualGate.verified ? 'verified' : 'failed';
    visualGate.failureCount = Array.isArray(ev.failures) ? ev.failures.length : 0;
    if (!visualGate.verified) {
      blockingReasons.push(`M4-03 72-shot dual-track visual gate failed (${visualGate.failureCount} failures)`);
    }
  } else {
    blockingReasons.push('M4-03 native GPU 72-shot dual-track visual tour receipts not attached');
  }

  // 3. R01A External Signing & Notarization cross-check
  const r01aData =
    options.r01aData ||
    (readJsonSafe(path.join(repoRoot, 'rust/seed_core/fixtures/native/r01a.json')).data ?? null);
  const signingCompleted = Boolean(
    r01aData?.signingPolicy?.allSigningCompleted === true &&
      r01aData?.signingPolicy?.allNotarizationCompleted === true
  );
  if (!signingCompleted) {
    blockingReasons.push('R01A external release-holder code signing / notarization pending (signingCompleted=false)');
  }

  // 4. R04B Independent Release Review cross-check
  let r04bReview = null;
  if (options.r04bReview && typeof options.r04bReview === 'object') {
    r04bReview = options.r04bReview;
  } else {
    const { candidate, rawReceipts } = loadRepoRawReceipts();
    r04bReview = verify_release(candidate, rawReceipts);
  }
  if (r04bReview.tamperDetected) {
    for (const tr of r04bReview.tamperReasons || []) tamperReasons.push(`R04B: ${tr}`);
  }
  const r04bReady = r04bReview.recommendation === 'ReadyForApproval' && !r04bReview.tamperDetected;
  if (!r04bReady) {
    blockingReasons.push(`R04B independent release review is Hold (${(r04bReview.blockingReasons || []).length} blockers)`);
  }

  // 5. M3-14 Game Completion Manifest cross-check
  const manifestM314Path = path.join(repoRoot, 'data/delivery/content_manifest.v1.json');
  const m314Read = options.m314Manifest ? { ok: true, data: options.m314Manifest } : readJsonSafe(manifestM314Path);
  const m314Data = m314Read.ok ? m314Read.data : null;
  const m314Regions = m314Data?.regionsAndSettlements || {};
  const m314Quests = m314Data?.questsAndStorylines || {};
  const m314Econ = m314Data?.economyAndProgression || {};
  const m314Capitals = Array.isArray(m314Regions.capitals) ? m314Regions.capitals.length : 0;
  const m314Towns = Array.isArray(m314Regions.anchoredTowns) ? m314Regions.anchoredTowns.length : 0;
  const m314GraphQuests = Array.isArray(m314Quests.quests) ? m314Quests.quests.length : 0;
  const m314RecipesByKind = m314Econ.trophies?.recipesByKind || {};
  const m314Recipes = Object.values(m314RecipesByKind).reduce((sum, n) => sum + Number(n || 0), 0);
  const m314Professions = Array.isArray(m314Econ.professions) ? m314Econ.professions.length : 0;
  const m314Ok = Boolean(
    m314Data &&
      m314Capitals >= 5 &&
      m314Towns >= 9 &&
      m314Recipes >= 106 &&
      m314GraphQuests >= 73 &&
      m314Professions >= 21
  );
  if (!m314Ok) {
    blockingReasons.push('M3-14 game completion manifest missing or below frozen baseline counts');
  }

  const tamperDetected = tamperReasons.length > 0;
  const recommendation =
    !tamperDetected && blockingReasons.length === 0 ? 'ReadyForApproval' : 'Hold';

  const resultBody = {
    schema: M4_06_READINESS_SCHEMA,
    ticket: 'M4-06',
    publishAuthority: false,
    recommendation,
    tamperDetected,
    tamperReasons,
    blockingReasons,
    gates: {
      m4_06_soak: {
        ok: Boolean(soakResult?.ok),
        hardwareVerified: Boolean(soakResult?.hardwareVerified),
        independentRunCount: Number(soakResult?.independentRunCount || 0),
        longSoakCompleted: Boolean(soakResult?.longSoakCompleted),
      },
      m4_03_visuals: visualGate,
      r01a_signing: {
        ok: signingCompleted,
        signingCompleted,
      },
      r04b_review: {
        ok: r04bReady,
        recommendation: String(r04bReview?.recommendation || 'Hold'),
        tamperDetected: Boolean(r04bReview?.tamperDetected),
      },
      m3_14_completion: {
        ok: m314Ok,
        capitals: m314Capitals,
        towns: m314Towns,
        recipes: m314Recipes,
        graphQuests: m314GraphQuests,
        professions: m314Professions,
      },
    },
  };

  return {
    ...resultBody,
    readinessSha256: sha256Hex(canonicalJson(resultBody)),
  };
}

function parseCliArgs(argv) {
  const args = {
    mode: 'check-readiness',
    verifyPaths: [],
    receiptsList: [],
    visualNative: null,
    visualScaling: null,
    profile: 'desktop_rtx30',
    tier: 'High',
    outDir: 'artifacts/delivery/m4_06_soak',
    allowSingleRun: false,
    strict: false,
    json: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const tok = argv[i];
    if (tok === '--verify') {
      args.mode = 'verify';
      while (i + 1 < argv.length && !argv[i + 1].startsWith('--')) {
        args.verifyPaths.push(argv[++i]);
      }
    } else if (tok === '--check-readiness') {
      args.mode = 'check-readiness';
    } else if (tok === '--dry-run') {
      args.mode = 'dry-run';
    } else if (tok === '--receipts' && i + 1 < argv.length) {
      args.receiptsList.push(...argv[++i].split(',').map((s) => s.trim()).filter(Boolean));
    } else if (tok === '--visual-native' && i + 1 < argv.length) {
      args.visualNative = argv[++i];
    } else if (tok === '--visual-scaling' && i + 1 < argv.length) {
      args.visualScaling = argv[++i];
    } else if (tok === '--profile' && i + 1 < argv.length) {
      args.profile = argv[++i];
    } else if (tok === '--tier' && i + 1 < argv.length) {
      args.tier = argv[++i];
    } else if (tok === '--out-dir' && i + 1 < argv.length) {
      args.outDir = argv[++i];
    } else if (tok === '--allow-single-run') {
      args.allowSingleRun = true;
    } else if (tok === '--strict') {
      args.strict = true;
    } else if (tok === '--json') {
      args.json = true;
    }
  }
  return args;
}

function runCli() {
  const args = parseCliArgs(process.argv.slice(2));

  if (args.mode === 'dry-run') {
    const plan = buildDryRunPlan({
      profile: args.profile,
      tier: args.tier,
      outDir: args.outDir,
    });
    if (args.json) {
      process.stdout.write(`${JSON.stringify(plan, null, 2)}\n`);
    } else {
      process.stdout.write(`M4-06 Dry-Run Plan | profile=${plan.profile} | tier=${plan.tier}\n`);
      for (const cmd of plan.soakCommands) process.stdout.write(`  ${cmd}\n`);
      process.stdout.write(`  ${plan.visualCommand}\n`);
      process.stdout.write(`  ${plan.verifyCommand}\n`);
      process.stdout.write(`  ${plan.readinessCommand}\n`);
    }
    process.exit(0);
  }

  if (args.mode === 'verify') {
    if (args.verifyPaths.length === 0) {
      process.stderr.write('ERROR: --verify requires one or more m4_06_soak_receipt.json paths.\n');
      process.exit(2);
    }
    const loaded = [];
    for (const p of args.verifyPaths) {
      const resolved = path.resolve(p);
      const r = readJsonSafe(resolved);
      if (!r.ok) {
        process.stderr.write(`ERROR: Failed to read receipt ${resolved}: ${r.error}\n`);
        process.exit(1);
      }
      loaded.push(r.data);
    }

    const result =
      args.allowSingleRun && loaded.length === 1
        ? verifySoakReceipt(loaded[0], { requireHardware: true, requireDuration: args.strict })
        : verifySoakSuite(loaded, { requireHardware: true, requireDuration: true });

    if (args.json) {
      process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    } else {
      process.stdout.write(
        `M4-06 Verify | ok=${result.ok} | hardwareVerified=${result.hardwareVerified} | tamperDetected=${result.tamperDetected} | errors=${result.errors.length}\n`
      );
      for (const e of result.errors) {
        process.stdout.write(`  FAIL [${e.code}] ${e.detail}\n`);
      }
    }
    process.exit(result.ok ? 0 : 1);
  }

  // --check-readiness
  const soakReceipts = [];
  for (const p of args.receiptsList) {
    const r = readJsonSafe(path.resolve(p));
    if (r.ok) soakReceipts.push(r.data);
  }
  const readiness = checkReleaseReadiness({
    soakReceipts,
    visualNativePath: args.visualNative,
    visualScalingPath: args.visualScaling,
  });

  if (args.json) {
    process.stdout.write(`${JSON.stringify(readiness, null, 2)}\n`);
  } else {
    process.stdout.write(
      `M4-06 Release Readiness | recommendation=${readiness.recommendation} | tamperDetected=${readiness.tamperDetected} | blockers=${readiness.blockingReasons.length}\n`
    );
    for (const b of readiness.blockingReasons) {
      process.stdout.write(`  BLOCKER: ${b}\n`);
    }
  }
  if (args.strict && readiness.recommendation !== 'ReadyForApproval') {
    process.exit(1);
  }
  process.exit(readiness.tamperDetected ? 1 : 0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  runCli();
}
