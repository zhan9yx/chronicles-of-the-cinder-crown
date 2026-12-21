#!/usr/bin/env node
/**
 * Ticket 412B: Seed Frame Performance Measurement CLI & Library.
 * Supports:
 *   --synthetic-check  : deterministic synthetic trace verification for CI/sandbox
 *                        (explicitly tagged hostMeasured: false, generates 412b.json)
 *   --input <file.json>: ingest and evaluate a real host Godot trace
 *   --baseline <file>  : compare candidate against baseline snapshot
 *   --out <file.json>  : custom fixture output path
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import {
  FRAME_BUDGET_60FPS_MS,
  PROVENANCE_SYNTHETIC,
  comparePerfSnapshots,
  summarizePerfTrace,
} from '../export/lib/perf-statistics.mjs';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const DEFAULT_FIXTURE_PATH = path.join(REPO_ROOT, 'rust/seed_core/fixtures/native/412b.json');

export const HOST_RTX30_COMMANDS = Object.freeze([
  'godot --headless --path godot --script res://tests/live_412b.gd -- --case 412b',
  'godot --path godot res://scenes/capital_slice.tscn -- --perf-route harbor_to_acropolis --warmup 60 --frames 180',
  'node scripts/engineering/measure-seed-frame.mjs --input <host_trace.json>',
]);

function sha256Hex(str) {
  return crypto.createHash('sha256').update(Buffer.from(str, 'utf8')).digest('hex');
}

/**
 * Generates a deterministic synthetic trace strictly for CI/sandbox schema & math verification.
 * Explicitly sets provenance = "synthetic_sandbox_verification" and hostMeasured = false.
 */
export function buildSyntheticTrace({ warmup = 5, frames = 60, includeGpuUnknown = true } = {}) {
  const samples = [];
  const total = warmup + frames;
  for (let i = 0; i < total; i += 1) {
    const isWarmup = i < warmup;
    const wave = (i % 10) * 0.18;
    const spike = !isWarmup && i === warmup + frames - 1 ? 3.2 : 0.0;
    const sim_ms = +(2.1 + wave * 0.4 + spike * 0.25).toFixed(4);
    const render_thread_ms = +(3.4 + wave * 0.6 + spike * 0.45).toFixed(4);
    const collision_ms = +(0.55 + (i % 5) * 0.05).toFixed(4);
    const io_load_ms = isWarmup ? 4.5 : +(i % 15 === 0 ? 0.4 : 0.05).toFixed(4);
    const sampling_overhead_ms = 0.08;
    const frame_ms = +(
      (isWarmup ? 22.0 : 8.2) +
      wave +
      spike +
      sampling_overhead_ms
    ).toFixed(4);

    samples.push({
      frame_index: i,
      frame_ms,
      sim_ms,
      render_thread_ms,
      gpu_ms: includeGpuUnknown ? 'unknown' : +(6.4 + wave * 0.8 + spike * 0.5).toFixed(4),
      alloc_kb: +(18.0 + (i % 4) * 2.5).toFixed(4),
      io_load_ms,
      collision_ms,
      net_ms: 0.0,
      residency_mb: +(1420.0 + (i % 7) * 3.5).toFixed(4),
      sampling_overhead_ms,
    });
  }

  return {
    scene: 'res://scenes/capital_slice.tscn',
    route: 'harbor_to_acropolis_synthetic',
    provenance: PROVENANCE_SYNTHETIC,
    hostMeasured: false,
    warmup,
    expectedFrames: frames,
    samples,
  };
}

export function runSyntheticCheck(options = {}) {
  const outPath = options.outPath ? path.resolve(options.outPath) : DEFAULT_FIXTURE_PATH;
  const baselineTrace = buildSyntheticTrace({ warmup: 5, frames: 60, includeGpuUnknown: true });
  const candidateTrace = buildSyntheticTrace({ warmup: 5, frames: 60, includeGpuUnknown: true });

  const baselineSummary = summarizePerfTrace(baselineTrace);
  const candidateSummary = summarizePerfTrace(candidateTrace);
  const comparison = comparePerfSnapshots(baselineSummary, candidateSummary, {
    maxP50RegressionPct: 10.0,
    maxP95RegressionPct: 12.0,
    maxP99RegressionPct: 15.0,
  });

  // Verify missing-sample rejection guard
  const droppedTrace = {
    ...baselineTrace,
    samples: baselineTrace.samples.slice(0, baselineTrace.samples.length - 3),
  };
  const droppedResult = summarizePerfTrace(droppedTrace);

  const fixtureWithoutHash = {
    ticket: '412B',
    module: 'perf_capture_412b',
    baseline_sha: '1564dc39426ed35417f3d57844c17180fd47a985',
    generatedAt: '2026-12-18',
    provenance: PROVENANCE_SYNTHETIC,
    hostMeasured: false,
    hardwareGateEligible: false,
    frameBudgetMs: FRAME_BUDGET_60FPS_MS,
    hostRtx30MeasurementCommands: [...HOST_RTX30_COMMANDS],
    syntheticSummary: baselineSummary,
    selfComparison: comparison,
    negativeGuards: {
      missingSamplesRejected: droppedResult.ok === false,
      gpuUnavailableMarkedUnknown: baselineSummary.sections.gpu_ms.status === 'unknown',
    },
  };

  const sha256 = sha256Hex(JSON.stringify(fixtureWithoutHash));
  const fixture = {
    ...fixtureWithoutHash,
    sha256,
  };

  if (options.write !== false) {
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, `${JSON.stringify(fixture, null, 2)}\n`, 'utf8');
  }

  return {
    ok:
      baselineSummary.ok &&
      comparison.passed &&
      fixture.negativeGuards.missingSamplesRejected &&
      fixture.negativeGuards.gpuUnavailableMarkedUnknown &&
      fixture.hostMeasured === false,
    outPath,
    fixture,
  };
}

export function evaluateHostTraceFile(inputPath, baselinePath = null) {
  const trace = JSON.parse(fs.readFileSync(path.resolve(inputPath), 'utf8'));
  const summary = summarizePerfTrace(trace);
  let comparison = null;
  if (baselinePath) {
    const baseTrace = JSON.parse(fs.readFileSync(path.resolve(baselinePath), 'utf8'));
    const baseSummary = summarizePerfTrace(baseTrace);
    comparison = comparePerfSnapshots(baseSummary, summary);
  }
  return {
    ok: summary.ok && (comparison === null || comparison.passed),
    summary,
    comparison,
  };
}

function parseCliArgs(argv) {
  const args = { syntheticCheck: false, input: null, baseline: null, out: null };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--synthetic-check') args.syntheticCheck = true;
    else if (a === '--input' && i + 1 < argv.length) {
      args.input = argv[i + 1];
      i += 1;
    } else if (a === '--baseline' && i + 1 < argv.length) {
      args.baseline = argv[i + 1];
      i += 1;
    } else if (a === '--out' && i + 1 < argv.length) {
      args.out = argv[i + 1];
      i += 1;
    }
  }
  return args;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const args = parseCliArgs(process.argv.slice(2));
  if (args.input) {
    const res = evaluateHostTraceFile(args.input, args.baseline);
    console.log(JSON.stringify(res));
    if (!res.ok) process.exit(1);
  } else {
    const res = runSyntheticCheck({ outPath: args.out || DEFAULT_FIXTURE_PATH });
    console.log(
      JSON.stringify({
        ok: res.ok,
        outPath: res.outPath,
        provenance: res.fixture.provenance,
        hostMeasured: res.fixture.hostMeasured,
        sampleCount: res.fixture.syntheticSummary.sampleCount,
        p50FrameMs: res.fixture.syntheticSummary.sections.frame_ms.p50,
        p95FrameMs: res.fixture.syntheticSummary.sections.frame_ms.p95,
        p99FrameMs: res.fixture.syntheticSummary.sections.frame_ms.p99,
        gpuStatus: res.fixture.syntheticSummary.sections.gpu_ms.status,
        sha256: res.fixture.sha256,
      })
    );
    if (!res.ok) process.exit(1);
  }
}
