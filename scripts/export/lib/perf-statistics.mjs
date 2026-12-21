/**
 * Ticket 412B: Pure Node ESM performance statistics & regression comparator.
 * Computes median (p50), p95, p99, max, mean, stddev, and frameDropCount (> 16.67ms)
 * across CPU/GPU/memory sections. Never fakes unavailable GPU timestamps as 1000/FPS
 * and strictly distinguishes synthetic_sandbox_verification from host_measured traces.
 */

export const FRAME_BUDGET_60FPS_MS = 16.67;

export const PERF_METRIC_KEYS = Object.freeze([
  'frame_ms',
  'sim_ms',
  'render_thread_ms',
  'gpu_ms',
  'alloc_kb',
  'io_load_ms',
  'collision_ms',
  'net_ms',
  'residency_mb',
  'sampling_overhead_ms',
]);

export const PROVENANCE_SYNTHETIC = 'synthetic_sandbox_verification';
export const PROVENANCE_HOST = 'host_measured';

function round4(n) {
  return Math.round(n * 10000) / 10000;
}

/**
 * Deterministic nearest-rank percentile on an already-sorted numeric array.
 */
export function percentileSorted(sortedValues, p) {
  if (!Array.isArray(sortedValues) || sortedValues.length === 0) {
    return null;
  }
  const clamped = Math.max(0, Math.min(100, Number(p)));
  if (clamped === 0) return sortedValues[0];
  if (clamped === 100) return sortedValues[sortedValues.length - 1];
  const idx = Math.ceil((clamped / 100) * sortedValues.length) - 1;
  return sortedValues[Math.max(0, Math.min(sortedValues.length - 1, idx))];
}

/**
 * Computes summary statistics for a single metric series.
 * If values are marked "unknown" (e.g., unavailable GPU timestamps), preserves
 * `status: "unknown"` instead of fabricating a number from 1000/FPS.
 */
export function summarizeSeries(values) {
  if (!Array.isArray(values) || values.length === 0) {
    return {
      status: 'unknown',
      count: 0,
      unknownCount: 0,
      median: null,
      p50: null,
      p95: null,
      p99: null,
      max: null,
      mean: null,
      stddev: null,
    };
  }

  const numeric = [];
  let unknownCount = 0;
  for (const v of values) {
    if (v === 'unknown' || v === null || v === undefined) {
      unknownCount += 1;
      continue;
    }
    const num = Number(v);
    if (!Number.isFinite(num) || num < 0) {
      unknownCount += 1;
      continue;
    }
    numeric.push(num);
  }

  if (numeric.length === 0) {
    return {
      status: 'unknown',
      count: 0,
      unknownCount,
      median: null,
      p50: null,
      p95: null,
      p99: null,
      max: null,
      mean: null,
      stddev: null,
    };
  }

  const sorted = [...numeric].sort((a, b) => a - b);
  const n = sorted.length;
  const sum = sorted.reduce((acc, x) => acc + x, 0);
  const mean = sum / n;
  const variance = sorted.reduce((acc, x) => acc + (x - mean) * (x - mean), 0) / n;
  const stddev = Math.sqrt(variance);
  const p50 =
    n % 2 === 1
      ? sorted[(n - 1) / 2]
      : (sorted[n / 2 - 1] + sorted[n / 2]) * 0.5;
  const p95 = percentileSorted(sorted, 95);
  const p99 = percentileSorted(sorted, 99);
  const max = sorted[n - 1];

  return {
    status: unknownCount > 0 ? 'partial_unknown' : 'ok',
    count: n,
    unknownCount,
    median: round4(p50),
    p50: round4(p50),
    p95: round4(p95),
    p99: round4(p99),
    max: round4(max),
    mean: round4(mean),
    stddev: round4(stddev),
  };
}

/**
 * Strips warmup frames, validates completeness (rejects dropped/missing samples),
 * and computes per-section statistics and frame drop counts (> 16.67ms).
 */
export function summarizePerfTrace(trace, options = {}) {
  const errors = [];
  if (!trace || typeof trace !== 'object') {
    return { ok: false, errors: ['Trace must be a non-null object'] };
  }

  const warmup = Number.isInteger(trace.warmup) ? trace.warmup : Number(options.warmup ?? 0);
  const expectedFrames = Number.isInteger(trace.expectedFrames)
    ? trace.expectedFrames
    : Number.isInteger(options.expectedFrames)
      ? options.expectedFrames
      : null;

  const rawSamples = Array.isArray(trace.samples) ? trace.samples : [];
  if (rawSamples.length === 0) {
    errors.push('Trace contains zero samples');
  }
  if (warmup < 0 || warmup >= rawSamples.length) {
    errors.push(`Invalid warmup count (${warmup}) for ${rawSamples.length} raw samples`);
  }

  const activeSamples = warmup >= 0 && warmup < rawSamples.length ? rawSamples.slice(warmup) : [];
  if (expectedFrames !== null && activeSamples.length !== expectedFrames) {
    errors.push(
      `Sample count mismatch after warmup: expected ${expectedFrames}, got ${activeSamples.length}`
    );
  }

  for (let i = 0; i < activeSamples.length; i += 1) {
    const s = activeSamples[i];
    if (!s || typeof s !== 'object') {
      errors.push(`Sample[${i}] is missing or null`);
      continue;
    }
    if (!Number.isFinite(Number(s.frame_ms)) || Number(s.frame_ms) < 0) {
      errors.push(`Sample[${i}] has invalid frame_ms`);
    }
    if (!Number.isFinite(Number(s.sim_ms)) || Number(s.sim_ms) < 0) {
      errors.push(`Sample[${i}] has invalid sim_ms`);
    }
  }

  const sections = {};
  for (const key of PERF_METRIC_KEYS) {
    const series = activeSamples.map((s) => (s && key in s ? s[key] : 'unknown'));
    sections[key] = summarizeSeries(series);
  }

  const dropThresholdMs = Number(options.frameBudgetMs ?? FRAME_BUDGET_60FPS_MS);
  let frameDropCount = 0;
  for (const s of activeSamples) {
    if (s && Number.isFinite(Number(s.frame_ms)) && Number(s.frame_ms) > dropThresholdMs) {
      frameDropCount += 1;
    }
  }

  const provenance =
    trace.provenance === PROVENANCE_HOST ? PROVENANCE_HOST : PROVENANCE_SYNTHETIC;
  const hostMeasured = provenance === PROVENANCE_HOST && trace.hostMeasured === true;

  return {
    ok: errors.length === 0,
    errors,
    provenance,
    hostMeasured,
    hardwareGateEligible: hostMeasured,
    scene: String(trace.scene || 'unknown'),
    route: String(trace.route || 'unknown'),
    warmupStripped: Math.max(0, warmup),
    sampleCount: activeSamples.length,
    frameBudgetMs: dropThresholdMs,
    frameDropCount,
    frameDropRate: activeSamples.length > 0 ? round4(frameDropCount / activeSamples.length) : 0,
    sections,
  };
}

/**
 * Deterministic regression comparator between a baseline summary and a candidate summary.
 */
export function comparePerfSnapshots(baseline, candidate, budget = {}) {
  const maxP50RegressionPct = Number(budget.maxP50RegressionPct ?? 10.0);
  const maxP95RegressionPct = Number(budget.maxP95RegressionPct ?? 12.0);
  const maxP99RegressionPct = Number(budget.maxP99RegressionPct ?? 15.0);
  const maxResidencyRegressionPct = Number(budget.maxResidencyRegressionPct ?? 10.0);
  const maxFrameDropCount =
    budget.maxFrameDropCount != null ? Number(budget.maxFrameDropCount) : null;

  const deltas = {};
  const regressions = [];

  for (const key of PERF_METRIC_KEYS) {
    const bSec = baseline?.sections?.[key];
    const cSec = candidate?.sections?.[key];
    if (!bSec || !cSec || bSec.p50 === null || cSec.p50 === null) {
      deltas[key] = { status: 'unknown' };
      continue;
    }
    const pct = (baseVal, candVal) =>
      baseVal > 0 ? round4(((candVal - baseVal) / baseVal) * 100.0) : candVal > 0 ? 100.0 : 0.0;

    const p50DeltaPct = pct(bSec.p50, cSec.p50);
    const p95DeltaPct = pct(bSec.p95, cSec.p95);
    const p99DeltaPct = pct(bSec.p99, cSec.p99);

    deltas[key] = {
      status: 'ok',
      p50Delta: round4(cSec.p50 - bSec.p50),
      p50DeltaPct,
      p95Delta: round4(cSec.p95 - bSec.p95),
      p95DeltaPct,
      p99Delta: round4(cSec.p99 - bSec.p99),
      p99DeltaPct,
      maxDelta: round4(cSec.max - bSec.max),
    };

    if (key === 'residency_mb') {
      if (p95DeltaPct > maxResidencyRegressionPct) {
        regressions.push({
          metric: key,
          stat: 'p95',
          deltaPct: p95DeltaPct,
          limitPct: maxResidencyRegressionPct,
        });
      }
    } else if (key === 'frame_ms' || key === 'sim_ms' || key === 'render_thread_ms' || key === 'gpu_ms') {
      if (p50DeltaPct > maxP50RegressionPct) {
        regressions.push({ metric: key, stat: 'p50', deltaPct: p50DeltaPct, limitPct: maxP50RegressionPct });
      }
      if (p95DeltaPct > maxP95RegressionPct) {
        regressions.push({ metric: key, stat: 'p95', deltaPct: p95DeltaPct, limitPct: maxP95RegressionPct });
      }
      if (p99DeltaPct > maxP99RegressionPct) {
        regressions.push({ metric: key, stat: 'p99', deltaPct: p99DeltaPct, limitPct: maxP99RegressionPct });
      }
    }
  }

  if (maxFrameDropCount !== null && Number(candidate?.frameDropCount ?? 0) > maxFrameDropCount) {
    regressions.push({
      metric: 'frameDropCount',
      stat: 'count',
      actual: candidate.frameDropCount,
      limit: maxFrameDropCount,
    });
  }

  return {
    passed: regressions.length === 0,
    hostMeasured: Boolean(baseline?.hostMeasured && candidate?.hostMeasured),
    regressions,
    deltas,
  };
}
