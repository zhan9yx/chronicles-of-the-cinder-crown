import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  PROVENANCE_HOST,
  PROVENANCE_SYNTHETIC,
  comparePerfSnapshots,
  summarizePerfTrace,
  summarizeSeries,
} from '../scripts/export/lib/perf-statistics.mjs';
import {
  DEFAULT_FIXTURE_PATH,
  HOST_RTX30_COMMANDS,
  buildSyntheticTrace,
  runSyntheticCheck,
} from '../scripts/engineering/measure-seed-frame.mjs';

test('summarizeSeries computes exact p50, p95, p99, max, mean, stddev and preserves unknown GPU status', () => {
  const vals = Array.from({ length: 100 }, (_, i) => i + 1);
  const stats = summarizeSeries(vals);
  assert.equal(stats.status, 'ok');
  assert.equal(stats.count, 100);
  assert.equal(stats.p50, 50.5);
  assert.equal(stats.median, 50.5);
  assert.equal(stats.p95, 95);
  assert.equal(stats.p99, 99);
  assert.equal(stats.max, 100);
  assert.equal(stats.mean, 50.5);
  assert.ok(stats.stddev > 28.8 && stats.stddev < 28.9);

  const gpuUnknown = summarizeSeries(['unknown', 'unknown', 'unknown']);
  assert.equal(gpuUnknown.status, 'unknown');
  assert.equal(gpuUnknown.p50, null);
  assert.equal(gpuUnknown.unknownCount, 3);
});

test('summarizePerfTrace strips warmup frames, counts drops > 16.67ms, and rejects missing samples', () => {
  const trace = buildSyntheticTrace({ warmup: 5, frames: 40, includeGpuUnknown: true });
  // Warmup frames have 22ms (> 16.67ms), active frames are ~8..13ms -> after warmup strip, 0 drops!
  const summary = summarizePerfTrace(trace);
  assert.equal(summary.ok, true);
  assert.equal(summary.warmupStripped, 5);
  assert.equal(summary.sampleCount, 40);
  assert.equal(summary.frameDropCount, 0);
  assert.equal(summary.provenance, PROVENANCE_SYNTHETIC);
  assert.equal(summary.hostMeasured, false);
  assert.equal(summary.hardwareGateEligible, false);
  assert.equal(summary.sections.gpu_ms.status, 'unknown');
  assert.equal(summary.sections.net_ms.max, 0);

  // Inject 2 slow frames (> 16.67ms) in active window
  trace.samples[10].frame_ms = 19.5;
  trace.samples[11].frame_ms = 24.0;
  const withDrops = summarizePerfTrace(trace);
  assert.equal(withDrops.frameDropCount, 2);

  // Truncated / missing samples must be rejected
  const missing = { ...trace, samples: trace.samples.slice(0, 30) };
  const missingRes = summarizePerfTrace(missing);
  assert.equal(missingRes.ok, false);
  assert.ok(missingRes.errors.some((e) => e.includes('Sample count mismatch')));
});

test('comparePerfSnapshots detects frame_ms and residency_mb regressions deterministically', () => {
  const baseTrace = buildSyntheticTrace({ warmup: 3, frames: 30, includeGpuUnknown: false });
  const candTrace = buildSyntheticTrace({ warmup: 3, frames: 30, includeGpuUnknown: false });
  for (let i = 3; i < candTrace.samples.length; i += 1) {
    candTrace.samples[i].frame_ms *= 1.35;
    candTrace.samples[i].residency_mb *= 1.25;
  }

  const baseSum = summarizePerfTrace({ ...baseTrace, provenance: PROVENANCE_HOST, hostMeasured: true });
  const candSum = summarizePerfTrace({ ...candTrace, provenance: PROVENANCE_HOST, hostMeasured: true });

  const cmp = comparePerfSnapshots(baseSum, candSum, {
    maxP50RegressionPct: 10.0,
    maxP95RegressionPct: 12.0,
    maxResidencyRegressionPct: 10.0,
  });
  assert.equal(cmp.passed, false);
  assert.equal(cmp.hostMeasured, true);
  assert.ok(cmp.regressions.some((r) => r.metric === 'frame_ms'));
  assert.ok(cmp.regressions.some((r) => r.metric === 'residency_mb'));
});

test('412b.json fixture exists, marks hostMeasured: false honestly, and lists host RTX 30 commands', () => {
  assert.ok(fs.existsSync(DEFAULT_FIXTURE_PATH), 'rust/seed_core/fixtures/native/412b.json must exist');
  const data = JSON.parse(fs.readFileSync(DEFAULT_FIXTURE_PATH, 'utf8'));
  assert.equal(data.ticket, '412B');
  assert.equal(data.provenance, PROVENANCE_SYNTHETIC);
  assert.equal(data.hostMeasured, false);
  assert.equal(data.hardwareGateEligible, false);
  assert.equal(data.negativeGuards.missingSamplesRejected, true);
  assert.equal(data.negativeGuards.gpuUnavailableMarkedUnknown, true);
  assert.deepEqual(data.hostRtx30MeasurementCommands, [...HOST_RTX30_COMMANDS]);

  const rerun = runSyntheticCheck({ write: false });
  assert.equal(rerun.ok, true);
  assert.equal(rerun.fixture.sha256, data.sha256);
});
