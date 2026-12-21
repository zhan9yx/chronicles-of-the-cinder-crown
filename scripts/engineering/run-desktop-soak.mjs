#!/usr/bin/env node
/**
 * Ticket R02A: Desktop release soak summarizer (`summarize(samples, device, build)`)
 * and synthetic schema-verification fixture generator (`rust/seed_core/fixtures/native/r02a.json`).
 *
 * Guarantees:
 * - Separates CPU, GPU, I/O, shader first-compile, streaming residency, and unified memory.
 * - Computes thermal steady-state drift (first-quarter vs last-quarter median) and worst-frame spikes.
 * - NEVER marks missing/synthetic/incomplete runs as hardware PASS; returns
 *   `hardwareVerified: false, status: "pending_host_rtx30_measurement"` and rejects spoofed claims.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  FRAME_BUDGET_60FPS_MS,
  PROVENANCE_HOST,
  PROVENANCE_SYNTHETIC,
  summarizeSeries,
} from '../export/lib/perf-statistics.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../..');
const FIXTURE_OUT_PATH = path.join(REPO_ROOT, 'rust/seed_core/fixtures/native/r02a.json');
const BASELINE_SHA = '1564dc39426ed35417f3d57844c17180fd47a985';

export const HOST_RTX30_SOAK_COMMANDS = Object.freeze([
  'godot --path godot --script res://tests/live_r02a.gd -- --run=1 --tier=High --warmup=60 --duration=180',
  'godot --path godot --script res://tests/live_r02a.gd -- --run=2 --tier=High --warmup=60 --duration=180',
  'godot --path godot --script res://tests/live_r02a.gd -- --run=3 --tier=High --warmup=60 --duration=180',
  'godot --path godot --script res://tests/live_r02a.gd -- --run=soak --tier=High --duration=7200 --thermal-log',
]);

function sha256Hex(input) {
  return crypto.createHash('sha256').update(String(input), 'utf8').digest('hex');
}

function round4(n) {
  return Math.round(n * 10000) / 10000;
}

export function summarize(samples, device = {}, build = {}) {
  if (!Array.isArray(samples)) {
    throw new Error('samples must be an array');
  }

  const provenance = build?.provenance === PROVENANCE_HOST ? PROVENANCE_HOST : PROVENANCE_SYNTHETIC;
  const independentRunCount = Number(build?.independentRunCount || 0);
  const longSoakCompleted = Boolean(build?.longSoakCompleted);

  const sections = {
    frame_ms: summarizeSeries(samples.map((s) => s?.frame_ms)),
    cpu_ms: summarizeSeries(samples.map((s) => s?.cpu_ms)),
    gpu_ms: summarizeSeries(samples.map((s) => s?.gpu_ms)),
    io_ms: summarizeSeries(samples.map((s) => s?.io_ms)),
    shader_first_compile_ms: summarizeSeries(samples.map((s) => s?.shader_first_compile_ms)),
    stream_residency_mb: summarizeSeries(samples.map((s) => s?.stream_residency_mb)),
    unified_memory_mb: summarizeSeries(samples.map((s) => s?.unified_memory_mb)),
  };

  // Thermal steady-state drift: compare first-quarter vs last-quarter median frame_ms
  const numericFrames = samples
    .map((s, idx) => ({
      frameIndex: Number.isInteger(s?.frame_index) ? s.frame_index : idx,
      tier: String(s?.tier || 'unknown'),
      frameMs: Number(s?.frame_ms),
    }))
    .filter((x) => Number.isFinite(x.frameMs) && x.frameMs >= 0);

  let thermalSteadyState = {
    status: 'insufficient_samples',
    earlyMedianMs: null,
    lateMedianMs: null,
    driftMs: null,
    driftPct: null,
    throttlingDetected: false,
  };

  if (numericFrames.length >= 4) {
    const q = Math.max(1, Math.floor(numericFrames.length / 4));
    const earlyStats = summarizeSeries(numericFrames.slice(0, q).map((x) => x.frameMs));
    const lateStats = summarizeSeries(numericFrames.slice(-q).map((x) => x.frameMs));
    const driftMs = round4((lateStats.median ?? 0) - (earlyStats.median ?? 0));
    const base = earlyStats.median && earlyStats.median > 0 ? earlyStats.median : 1;
    const driftPct = round4((driftMs / base) * 100);
    thermalSteadyState = {
      status: 'ok',
      earlyMedianMs: earlyStats.median,
      lateMedianMs: lateStats.median,
      driftMs,
      driftPct,
      throttlingDetected: driftPct > 10.0,
    };
  }

  let worstFrame = {
    frameIndex: null,
    tier: null,
    frameMs: null,
    spikeOver50Ms: false,
  };
  for (const item of numericFrames) {
    if (worstFrame.frameMs === null || item.frameMs > worstFrame.frameMs) {
      worstFrame = {
        frameIndex: item.frameIndex,
        tier: item.tier,
        frameMs: round4(item.frameMs),
        spikeOver50Ms: item.frameMs > 50.0,
      };
    }
  }

  const missingProofReasons = [];
  if (samples.length === 0) missingProofReasons.push('zero_samples');
  if (provenance !== PROVENANCE_HOST) missingProofReasons.push('non_host_provenance');
  if (independentRunCount < 3) missingProofReasons.push('fewer_than_3_independent_host_runs');
  if (!longSoakCompleted) missingProofReasons.push('long_thermal_soak_not_completed');
  if (sections.gpu_ms.status !== 'ok') missingProofReasons.push('gpu_timestamps_unavailable');

  const hardwareVerified = missingProofReasons.length === 0;
  if (build?.claimHardwarePass === true && !hardwareVerified) {
    throw new Error(
      `Hardware PASS claim rejected: missing proof (${missingProofReasons.join(', ')})`
    );
  }

  const meetsFrameBudget =
    sections.frame_ms.p95 !== null && sections.frame_ms.p95 <= FRAME_BUDGET_60FPS_MS;

  const summaryBody = {
    provenance,
    hardwareVerified,
    status: hardwareVerified
      ? meetsFrameBudget && !thermalSteadyState.throttlingDetected
        ? 'hardware_verified_pass'
        : 'hardware_verified_regression'
      : 'pending_host_rtx30_measurement',
    missingProofReasons,
    device: {
      gpu: String(device?.gpu || 'unmeasured_sandbox_vm'),
      os: String(device?.os || process.platform),
      backend: String(device?.backend || 'vulkan'),
      vramGb: device?.vramGb ?? null,
    },
    build: {
      tag: String(build?.tag || 'v0.1.0-rc1'),
      baseSha: String(build?.baseSha || BASELINE_SHA),
      independentRunCount,
      longSoakCompleted,
    },
    sampleCount: samples.length,
    sections,
    thermalSteadyState,
    worstFrame,
    meets60FpsP95Budget: meetsFrameBudget,
    hostRtx30Commands: [...HOST_RTX30_SOAK_COMMANDS],
  };

  return {
    ...summaryBody,
    summarySha256: sha256Hex(JSON.stringify(summaryBody)),
  };
}

function buildSyntheticSamples() {
  const tiers = ['Low', 'Med', 'High', 'Ultra'];
  const baseMs = { Low: 8.2, Med: 10.6, High: 13.1, Ultra: 15.2 };
  const samples = [];
  let idx = 0;
  for (const tier of tiers) {
    for (let cycle = 0; cycle < 4; cycle += 1) {
      const cpuMs = round4(baseMs[tier] * 0.58 + cycle * 0.08);
      const ioMs = round4(0.35 + (cycle === 0 ? 0.6 : 0.05));
      const shaderMs = cycle === 0 ? 1.8 : 0.0;
      const frameMs = round4(cpuMs + ioMs + shaderMs + baseMs[tier] * 0.35);
      samples.push({
        frame_index: idx,
        tier,
        cycle,
        frame_ms: frameMs,
        cpu_ms: cpuMs,
        gpu_ms: 'unknown',
        io_ms: ioMs,
        shader_first_compile_ms: shaderMs,
        stream_residency_mb: 1024 + tiers.indexOf(tier) * 512 + cycle * 12,
        unified_memory_mb: 2048 + tiers.indexOf(tier) * 384 + cycle * 8,
      });
      idx += 1;
    }
  }
  return samples;
}

export function generateR02AFixture({ write = true } = {}) {
  const samples = buildSyntheticSamples();
  const report = summarize(
    samples,
    {
      gpu: 'synthetic_sandbox_no_gpu',
      os: 'linux-x86_64',
      backend: 'vulkan',
      vramGb: null,
    },
    {
      tag: 'v0.1.0-rc1',
      baseSha: BASELINE_SHA,
      provenance: PROVENANCE_SYNTHETIC,
      independentRunCount: 0,
      longSoakCompleted: false,
    }
  );

  const payload = {
    ticket: 'R02A',
    module: 'desktop_soak_benchmark_r02a',
    baseline_sha: BASELINE_SHA,
    generatedAt: '2026-12-18',
    provenance: PROVENANCE_SYNTHETIC,
    hardwareVerified: report.hardwareVerified,
    status: report.status,
    report,
  };

  const out = {
    ...payload,
    sha256: sha256Hex(JSON.stringify(payload)),
  };

  if (write) {
    fs.mkdirSync(path.dirname(FIXTURE_OUT_PATH), { recursive: true });
    fs.writeFileSync(FIXTURE_OUT_PATH, `${JSON.stringify(out, null, 2)}\n`, 'utf8');
  }
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const fixture = generateR02AFixture({ write: true });
  process.stdout.write(
    `R02A synthetic soak check complete (samples=${fixture.report.sampleCount}, hardwareVerified=${fixture.hardwareVerified}, status=${fixture.status}, sha256=${fixture.sha256.slice(0, 12)})\n`
  );
}
