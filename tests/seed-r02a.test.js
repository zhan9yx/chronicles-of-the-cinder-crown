import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HOST_RTX30_SOAK_COMMANDS, summarize } from '../scripts/engineering/run-desktop-soak.mjs';
import { PROVENANCE_HOST, PROVENANCE_SYNTHETIC } from '../scripts/export/lib/perf-statistics.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust/seed_core/fixtures/native/r02a.json');

function sha256Hex(s) {
  return crypto.createHash('sha256').update(s, 'utf8').digest('hex');
}

test('R02A summarize computes CPU/GPU/IO/shader/memory sections, thermal drift, and worst frame', () => {
  const samples = [
    { frame_index: 0, tier: 'High', frame_ms: 11.0, cpu_ms: 6.0, gpu_ms: 9.0, io_ms: 0.4, shader_first_compile_ms: 2.0, stream_residency_mb: 1400, unified_memory_mb: 2400 },
    { frame_index: 1, tier: 'High', frame_ms: 11.2, cpu_ms: 6.1, gpu_ms: 9.1, io_ms: 0.3, shader_first_compile_ms: 0.0, stream_residency_mb: 1410, unified_memory_mb: 2410 },
    { frame_index: 2, tier: 'High', frame_ms: 13.5, cpu_ms: 7.4, gpu_ms: 11.0, io_ms: 0.3, shader_first_compile_ms: 0.0, stream_residency_mb: 1420, unified_memory_mb: 2420 },
    { frame_index: 3, tier: 'High', frame_ms: 14.0, cpu_ms: 7.8, gpu_ms: 11.5, io_ms: 0.3, shader_first_compile_ms: 0.0, stream_residency_mb: 1430, unified_memory_mb: 2430 },
  ];

  const res = summarize(
    samples,
    { gpu: 'NVIDIA GeForce RTX 3070', os: 'windows-x86_64', backend: 'vulkan', vramGb: 8 },
    {
      tag: 'v0.1.0-rc1',
      provenance: PROVENANCE_HOST,
      independentRunCount: 3,
      longSoakCompleted: true,
    }
  );

  assert.equal(res.hardwareVerified, true);
  assert.equal(res.thermalSteadyState.throttlingDetected, true);
  assert.equal(res.status, 'hardware_verified_regression');
  assert.equal(res.worstFrame.frameIndex, 3);
  assert.equal(res.worstFrame.frameMs, 14.0);
  assert.equal(res.sections.gpu_ms.status, 'ok');
  assert.equal(res.sections.shader_first_compile_ms.max, 2.0);
});

test('R02A rejects hardware PASS spoofing and flags missing RTX 30 runs honestly', () => {
  const synthSamples = [
    { frame_index: 0, tier: 'High', frame_ms: 12.0, cpu_ms: 6.0, gpu_ms: 'unknown', io_ms: 0.4, shader_first_compile_ms: 1.0, stream_residency_mb: 1200, unified_memory_mb: 2100 },
  ];

  const report = summarize(
    synthSamples,
    { gpu: 'sandbox' },
    { provenance: PROVENANCE_SYNTHETIC, independentRunCount: 0, longSoakCompleted: false }
  );
  assert.equal(report.hardwareVerified, false);
  assert.equal(report.status, 'pending_host_rtx30_measurement');
  assert.equal(report.sections.gpu_ms.status, 'unknown');
  assert.ok(report.missingProofReasons.includes('non_host_provenance'));
  assert.ok(report.missingProofReasons.includes('fewer_than_3_independent_host_runs'));
  assert.ok(report.missingProofReasons.includes('long_thermal_soak_not_completed'));
  assert.ok(HOST_RTX30_SOAK_COMMANDS.length >= 4);

  assert.throws(
    () =>
      summarize(
        synthSamples,
        { gpu: 'sandbox' },
        { provenance: PROVENANCE_SYNTHETIC, claimHardwarePass: true }
      ),
    /Hardware PASS claim rejected/
  );
});

test('R02A fixture r02a.json has valid SHA-256 and honest synthetic provenance', () => {
  assert.ok(fs.existsSync(FIXTURE_PATH), 'r02a.json must exist');
  const raw = JSON.parse(fs.readFileSync(FIXTURE_PATH, 'utf8'));
  assert.equal(raw.ticket, 'R02A');
  assert.equal(raw.provenance, PROVENANCE_SYNTHETIC);
  assert.equal(raw.hardwareVerified, false);
  assert.equal(raw.status, 'pending_host_rtx30_measurement');

  const { sha256, ...body } = raw;
  assert.equal(sha256, sha256Hex(JSON.stringify(body)));
});
