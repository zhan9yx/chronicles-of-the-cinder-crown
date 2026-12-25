import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  M4_06_RECEIPT_SCHEMA,
  TIMING_SEPARATION_POLICY,
  REQUIRED_WEATHER_TRANSITIONS,
  buildDryRunPlan,
  checkReleaseReadiness,
  signSoakReceipt,
  verifySoakReceipt,
  verifySoakSuite,
} from '../scripts/engineering/run-m4-06-release-soak.mjs';
import { REQUIRED_CAPITALS } from '../scripts/engineering/check-delivery-visuals.mjs';

const REPO_ROOT = fileURLToPath(new URL('../', import.meta.url));
const CLI_PATH = path.join(REPO_ROOT, 'scripts/engineering/run-m4-06-release-soak.mjs');
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

function buildValidHardwareReceipt(overrides = {}) {
  const runId = overrides.runId ?? '1';
  const profile = overrides.profile ?? 'desktop_rtx30';
  const isApple = profile === 'apple_silicon';
  const duration = overrides.actualDurationSec ?? (runId === 'soak' ? 7205.4 : 184.2);

  const base = {
    schema: M4_06_RECEIPT_SCHEMA,
    ticket: 'M4-06',
    runId,
    tier: overrides.tier ?? 'High',
    profile,
    commit: '5590c0f',
    capturedAtUtc: overrides.capturedAtUtc ?? `2026-12-25T18:0${runId === 'soak' ? '9' : runId}:00Z`,
    provenance: 'host_measured',
    hardwareVerified: true,
    status: 'host_measured_complete',
    missingProofReasons: [],
    requestedDurationSec: runId === 'soak' ? 7200 : 180,
    actualDurationSec: duration,
    warmupFrames: 60,
    measuredFrames: runId === 'soak' ? 432000 : 10800,
    timingSeparationPolicy: TIMING_SEPARATION_POLICY,
    device: {
      os_name: isApple ? 'macOS' : 'Windows',
      platform_class: isApple ? 'macos_metal' : 'windows_desktop',
      cpu_name: isApple ? 'Apple M3 Pro' : 'AMD Ryzen 7 7800X3D',
      cpu_count: 16,
      engine_version: '4.7.2-stable',
      proof_backend: 'godot_native_forward_plus',
      native_godot_forward_plus: true,
      is_native_gpu_verified: true,
      display_server: isApple ? 'macOS' : 'Windows',
      renderer: 'forward_plus',
      driver: isApple ? 'metal' : 'vulkan',
      graphics_api: isApple ? 'metal' : 'vulkan',
      gpu_device: isApple ? 'Apple M3 Pro' : 'NVIDIA GeForce RTX 4060',
      device: isApple ? 'Apple M3 Pro' : 'NVIDIA GeForce RTX 4060',
      gpu_vendor: isApple ? 'Apple' : 'NVIDIA',
      is_headless: false,
      is_dummy: false,
      is_mock_test: false,
      is_cpu_replay: false,
      is_software_renderer: false,
    },
    resolution: {
      viewport_resolution: [1920, 1080],
      internal_resolution: [1920, 1080],
      scaling_3d_scale: 1,
      scaling_mode: 'BILINEAR',
      is_native_resolution: true,
      aa_mode: 'taa',
      use_taa: true,
      fsr2_enabled: false,
      msaa_3d: 0,
      double_temporal_aa: false,
    },
    frameTiming: {
      cpu: {
        frame_ms: { status: 'ok', count: 10800, p50: 7.4, p95: 9.2, p99: 11.4, max: 14.8, mean: 7.6 },
        process_ms: { status: 'ok', count: 10800, p50: 6.1, p95: 8.1, p99: 9.9, max: 12.1, mean: 6.4 },
      },
      gpu: {
        frame_ms: { status: 'ok', count: 10800, p50: 11.2, p95: 14.6, p99: 17.8, max: 20.5, mean: 11.5 },
        verified: true,
      },
      effectiveFrame: {
        p50_ms: 11.2,
        p95_ms: 14.6,
        p99_ms: 17.8,
        bottleneck_domain: 'gpu',
        basis: 'pipelined_max_cpu_gpu',
        cpu_gpu_summed: false,
      },
    },
    spikes: {
      frames_observed: runId === 'soak' ? 432000 : 10800,
      count_over_33ms: 0,
      count_over_50ms: 0,
      unattributed_over_50ms: 0,
      rate_per_1000_frames_33ms: 0,
      rate_per_1000_frames_50ms: 0,
      subsystem_attribution: {
        terrain_chunk_upload: { over_33ms: 0, over_50ms: 0, max_ms: 1.4 },
        surface_patch_build: { over_33ms: 0, over_50ms: 0, max_ms: 1.1 },
        asset_hydration: { over_33ms: 0, over_50ms: 0, max_ms: 1.8 },
        npc_crowd_lod: { over_33ms: 0, over_50ms: 0, max_ms: 0.9 },
        fluid_fracture_sync: { over_33ms: 0, over_50ms: 0, max_ms: 0.7 },
        shader_gi_update: { over_33ms: 0, over_50ms: 0, max_ms: 1.6 },
        unhandled_external_stall: { over_33ms: 0, over_50ms: 0, max_ms: 0 },
      },
      worst_spike: null,
    },
    memoryAndNodes: {
      vram_start_mb: 2420.5,
      vram_end_mb: 2438.2,
      vram_peak_mb: 2590.0,
      vram_drift_mb: 17.7,
      static_mem_start_mb: 412.4,
      static_mem_end_mb: 418.1,
      static_mem_peak_mb: 446.8,
      static_mem_drift_mb: 5.7,
      node_count_start: 1420,
      node_count_end: 1420,
      node_count_drift: 0,
      orphan_nodes_start: 0,
      orphan_nodes_end: 0,
      multimesh_nodes: 38,
      multimesh_total_instances: 18420,
      multimesh_visible_instances: 14110,
      draw_calls: 940,
      primitives: 1120000,
    },
    thermalSteadyState: {
      status: 'ok',
      earlyMedianMs: 11.1,
      lateMedianMs: 11.5,
      driftMs: 0.4,
      driftPct: 3.6,
      throttlingDetected: false,
      windows: [],
    },
    visualParity: {
      teardownCrispness: {
        teardown_micro_voxel_crispness_ok: true,
        double_temporal_aa: false,
        bloom_zero_crisp: true,
        ssao_enabled: true,
        aa_mode: 'taa',
        scaling_3d_scale: 1,
      },
      allWeatherReadabilityOk: true,
      wetMirrorGlazeDetected: false,
      duskMaskingDetected: false,
      wetNightReadable: true,
      conditions: {},
      passBudgetVerdict: 'pass',
      verdictReasons: [],
    },
    routeCoverage: {
      capitalsVisited: [...REQUIRED_CAPITALS],
      postRoadsVisited: ['west_trade', 'north_pass', 'east_forest', 'grain_road', 'cross_biome_valley'],
      weatherTransitionsVisited: [...REQUIRED_WEATHER_TRANSITIONS],
    },
    perfCaptureValidation: { ok: true, errors: [] },
  };

  const merged = structuredClone(base);
  for (const [k, v] of Object.entries(overrides)) {
    if (v && typeof v === 'object' && !Array.isArray(v) && merged[k] && typeof merged[k] === 'object' && !Array.isArray(merged[k])) {
      merged[k] = { ...merged[k], ...v };
    } else {
      merged[k] = v;
    }
  }
  return signSoakReceipt(merged);
}

test('positive: valid RTX 4060 Forward+ single receipt and Apple Silicon 3-run + 2h soak suite pass strictly', () => {
  const rtxReceipt = buildValidHardwareReceipt({ runId: '1', profile: 'desktop_rtx30' });
  const single = verifySoakReceipt(rtxReceipt, { requireHardware: true, requireDuration: true });
  assert.equal(single.ok, true, JSON.stringify(single.errors));
  assert.equal(single.hardwareVerified, true);
  assert.equal(single.tamperDetected, false);
  assert.equal(single.errors.length, 0);

  const appleSuite = ['1', '2', '3', 'soak'].map((runId) =>
    buildValidHardwareReceipt({
      runId,
      profile: 'apple_silicon',
      capturedAtUtc: `2026-12-25T19:0${runId === 'soak' ? '9' : runId}:00Z`,
    })
  );
  const suiteRes = verifySoakSuite(appleSuite);
  assert.equal(suiteRes.ok, true, JSON.stringify(suiteRes.errors));
  assert.equal(suiteRes.hardwareVerified, true);
  assert.equal(suiteRes.tamperDetected, false);
  assert.equal(suiteRes.independentRunCount, 3);
  assert.equal(suiteRes.longSoakCompleted, true);
});

test('negative anti-forgery: rejects headless, Dummy, SwiftShader, llvmpipe, CPU replay, and synthetic receipts claiming hardwareVerified=true', () => {
  const vectors = [
    { name: 'headless_display', patch: { device: { is_headless: true, display_server: 'headless' } } },
    { name: 'dummy_driver', patch: { device: { driver: 'dummy', graphics_api: 'dummy', is_dummy: true } } },
    { name: 'swiftshader', patch: { device: { gpu_device: 'Google SwiftShader', device: 'Google SwiftShader' } } },
    { name: 'llvmpipe_mesa', patch: { device: { gpu_device: 'llvmpipe (LLVM 17.0, Mesa)', device: 'llvmpipe (LLVM 17.0, Mesa)' } } },
    { name: 'cpu_replay', patch: { device: { is_cpu_replay: true } } },
    { name: 'synthetic_provenance', patch: { provenance: 'synthetic_sandbox_verification' } },
    {
      name: 'missing_gpu_timestamps',
      patch: {
        frameTiming: {
          cpu: {
            frame_ms: { status: 'ok', count: 10800, p50: 7.4, p95: 9.2, p99: 11.4, max: 14.8, mean: 7.6 },
            process_ms: { status: 'ok', count: 10800, p50: 6.1, p95: 8.1, p99: 9.9, max: 12.1, mean: 6.4 },
          },
          gpu: { frame_ms: { status: 'unknown', count: 0, p50: null, p95: null, p99: null }, verified: false },
          effectiveFrame: { p50_ms: 7.4, p95_ms: 9.2, p99_ms: 11.4, cpu_gpu_summed: false },
        },
      },
    },
  ];

  for (const vec of vectors) {
    const forged = buildValidHardwareReceipt({ ...vec.patch, hardwareVerified: true });
    const res = verifySoakReceipt(forged, { requireHardware: true });
    assert.equal(res.ok, false, `Expected vector ${vec.name} to fail`);
    assert.equal(res.hardwareVerified, false, `Expected vector ${vec.name} hardwareVerified=false`);
    assert.equal(res.tamperDetected, true, `Expected vector ${vec.name} tamperDetected=true`);
    assert.ok(
      res.tamperReasons.some((r) => r.code === 'SPOOFED_HARDWARE_VERIFIED'),
      `Expected SPOOFED_HARDWARE_VERIFIED for ${vec.name}`
    );
  }
});

test('negative anti-forgery: rejects SHA-256 tamper after signing and duplicate receipt replay across runs', () => {
  const valid = buildValidHardwareReceipt({ runId: '1' });
  const tampered = structuredClone(valid);
  tampered.frameTiming.effectiveFrame.p95_ms = 12.0; // mutate without re-signing
  const res = verifySoakReceipt(tampered);
  assert.equal(res.ok, false);
  assert.equal(res.tamperDetected, true);
  assert.ok(res.tamperReasons.some((r) => r.code === 'RECEIPT_SHA256_MISMATCH'));

  // Replaying identical receipt SHA twice in a suite must fail as duplicate replay
  const suiteRes = verifySoakSuite([valid, valid]);
  assert.equal(suiteRes.ok, false);
  assert.equal(suiteRes.tamperDetected, true);
  assert.ok(suiteRes.tamperReasons.some((r) => r.code === 'DUPLICATE_RECEIPT_REPLAY'));
});

test('negative budgets: rejects >16.67ms P95, illegal CPU+GPU summation, >50ms unattributed spikes, memory/node leaks, and visual parity failures', () => {
  // 1. P95 > 16.67ms
  const slow = buildValidHardwareReceipt();
  slow.frameTiming.gpu.frame_ms.p95 = 17.85;
  slow.frameTiming.effectiveFrame.p95_ms = 17.85;
  const slowRes = verifySoakReceipt(signSoakReceipt(slow));
  assert.equal(slowRes.ok, false);
  assert.ok(slowRes.errors.some((e) => e.code === 'FRAME_P95_OVER_BUDGET'));

  // 2. Illegal CPU + GPU summation
  const summed = buildValidHardwareReceipt();
  summed.frameTiming.cpu.frame_ms.p95 = 7.0;
  summed.frameTiming.gpu.frame_ms.p95 = 8.0;
  summed.frameTiming.effectiveFrame.p95_ms = 15.0; // illegally summed 7 + 8 instead of max(7, 8) = 8
  const sumRes = verifySoakReceipt(signSoakReceipt(summed));
  assert.equal(sumRes.ok, false);
  assert.equal(sumRes.tamperDetected, true);
  assert.ok(sumRes.errors.some((e) => e.code === 'CPU_GPU_SUMMATION_DETECTED'));

  // 3. Unattributed >50ms spike
  const spiked = buildValidHardwareReceipt();
  spiked.spikes.count_over_50ms = 1;
  spiked.spikes.unattributed_over_50ms = 1;
  spiked.spikes.subsystem_attribution.unhandled_external_stall.over_50ms = 1;
  const spikeRes = verifySoakReceipt(signSoakReceipt(spiked));
  assert.equal(spikeRes.ok, false);
  assert.ok(spikeRes.errors.some((e) => e.code === 'UNATTRIBUTED_SPIKE_OVER_50MS'));

  // 4. VRAM drift + orphan node leak + thermal throttling
  const leaky = buildValidHardwareReceipt();
  leaky.memoryAndNodes.vram_drift_mb = 185.0;
  leaky.memoryAndNodes.orphan_nodes_end = 4;
  leaky.thermalSteadyState.driftPct = 24.5;
  leaky.thermalSteadyState.throttlingDetected = true;
  const leakRes = verifySoakReceipt(signSoakReceipt(leaky));
  assert.equal(leakRes.ok, false);
  assert.ok(leakRes.errors.some((e) => e.code === 'MEMORY_LEAK_DRIFT'));
  assert.ok(leakRes.errors.some((e) => e.code === 'ORPHAN_NODE_LEAK'));
  assert.ok(leakRes.errors.some((e) => e.code === 'THERMAL_THROTTLING_DETECTED'));

  // 5. Visual parity failure (wet mirror-glaze & missing capital)
  const badVisual = buildValidHardwareReceipt();
  badVisual.visualParity.wetMirrorGlazeDetected = true;
  badVisual.routeCoverage.capitalsVisited = ['pilot_port_hydro_megacity'];
  const visRes = verifySoakReceipt(signSoakReceipt(badVisual));
  assert.equal(visRes.ok, false);
  assert.ok(visRes.errors.some((e) => e.code === 'VISUAL_PARITY_WEATHER_FAILED'));
  assert.ok(visRes.errors.some((e) => e.code === 'MISSING_CAPITAL_SOAK_COVERAGE'));

  // 6. Short soak duration (< 7200s) rejected in suite gate
  const shortSuite = ['1', '2', '3', 'soak'].map((runId) =>
    buildValidHardwareReceipt({
      runId,
      actualDurationSec: runId === 'soak' ? 600 : 185,
      capturedAtUtc: `2026-12-25T20:0${runId === 'soak' ? '9' : runId}:00Z`,
    })
  );
  const shortRes = verifySoakSuite(shortSuite);
  assert.equal(shortRes.ok, false);
  assert.ok(shortRes.errors.some((e) => e.code === 'DURATION_BELOW_THRESHOLD'));
});

test('CLI --dry-run, --verify, and --check-readiness integrate cleanly with M4-03, R01A, R04B, and M3-14', () => {
  // 1. --dry-run CLI
  const dryOut = execFileSync(process.execPath, [CLI_PATH, '--dry-run', '--profile', 'desktop_rtx30', '--tier', 'High', '--json'], {
    encoding: 'utf8',
  });
  const dryPlan = JSON.parse(dryOut);
  assert.equal(dryPlan.profile, 'desktop_rtx30');
  assert.equal(dryPlan.soakCommands.length, 4);
  assert.ok(dryPlan.soakCommands[3].includes('--duration=7200'));
  assert.ok(dryPlan.visualCommand.includes('verify-desktop.ps1'));

  const applePlan = buildDryRunPlan({ profile: 'apple_silicon', tier: 'High' });
  assert.equal(applePlan.soakCommands.length, 4);
  assert.ok(applePlan.soakCommands[0].includes('--profile=apple_silicon'));

  // 2. --verify CLI on temp hardware suite
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'm4-06-soak-test-'));
  try {
    const files = ['1', '2', '3', 'soak'].map((runId) => {
      const p = path.join(tmpDir, `run_${runId}.json`);
      const rec = buildValidHardwareReceipt({
        runId,
        capturedAtUtc: `2026-12-25T21:0${runId === 'soak' ? '9' : runId}:00Z`,
      });
      fs.writeFileSync(p, `${JSON.stringify(rec, null, 2)}\n`, 'utf8');
      return p;
    });
    const verOut = execFileSync(process.execPath, [CLI_PATH, '--verify', ...files, '--strict', '--json'], {
      encoding: 'utf8',
    });
    const verJson = JSON.parse(verOut);
    assert.equal(verJson.ok, true);
    assert.equal(verJson.hardwareVerified, true);
    assert.equal(verJson.independentRunCount, 3);
    assert.equal(verJson.longSoakCompleted, true);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  // 3. --check-readiness CLI on current repo (honestly Hold because physical GPU & signing are pending)
  const readyOut = execFileSync(process.execPath, [CLI_PATH, '--check-readiness', '--json'], {
    encoding: 'utf8',
  });
  const repoReadiness = JSON.parse(readyOut);
  assert.equal(repoReadiness.publishAuthority, false);
  assert.equal(repoReadiness.recommendation, 'Hold');
  assert.equal(repoReadiness.tamperDetected, false);
  assert.equal(repoReadiness.gates.m3_14_completion.ok, true);
  assert.equal(repoReadiness.gates.m4_03_visuals.manifestValid, true);
  assert.equal(repoReadiness.gates.m4_03_visuals.expectedBaseShots, 72);

  // 4. Full-evidence ReadyForApproval simulation (zero publish authority preserved)
  const fullSuite = ['1', '2', '3', 'soak'].map((runId) =>
    buildValidHardwareReceipt({
      runId,
      capturedAtUtc: `2026-12-25T22:0${runId === 'soak' ? '9' : runId}:00Z`,
    })
  );
  const fullReadiness = checkReleaseReadiness({
    soakReceipts: fullSuite,
    visualEvaluation: { ok: true },
    r01aData: { signingPolicy: { allSigningCompleted: true, allNotarizationCompleted: true } },
    r04bReview: { recommendation: 'ReadyForApproval', tamperDetected: false, blockingReasons: [] },
  });
  assert.equal(fullReadiness.recommendation, 'ReadyForApproval');
  assert.equal(fullReadiness.publishAuthority, false);
  assert.equal(fullReadiness.tamperDetected, false);
  assert.equal(fullReadiness.blockingReasons.length, 0);
});

test('hygiene and GDScript integrity: live_m4_06_soak.gd preloads resolve and all new files obey strict hygiene', () => {
  const gdPath = path.join(REPO_ROOT, 'godot/tests/live_m4_06_soak.gd');
  const gdSrc = fs.readFileSync(gdPath, 'utf8');

  for (const m of gdSrc.matchAll(/preload\("(res:\/\/[^"]+)"\)/g)) {
    const abs = path.join(REPO_ROOT, 'godot', m[1].slice('res://'.length));
    assert.ok(fs.existsSync(abs), `live_m4_06_soak.gd broken preload: ${m[1]}`);
  }
  for (const reqSymbol of ['PerfCaptureScript', 'PassBudgetModelScript', 'SpikeAttributorScript', 'LightingFrameScript']) {
    assert.ok(gdSrc.includes(reqSymbol), `live_m4_06_soak.gd must integrate ${reqSymbol}`);
  }
  for (const cap of REQUIRED_CAPITALS) {
    assert.ok(gdSrc.includes(cap), `live_m4_06_soak.gd must visit capital ${cap}`);
  }

  for (const rel of [
    'godot/tests/live_m4_06_soak.gd',
    'scripts/engineering/run-m4-06-release-soak.mjs',
    'docs/architecture_research/m4_06_soak_runbook.md',
  ]) {
    const text = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(text.includes(' \u00b7 '), false, `${rel} must not contain spaced middots`);
    assert.equal(EMOJI_RE.test(text), false, `${rel} must not contain Unicode emoji`);
  }
});
