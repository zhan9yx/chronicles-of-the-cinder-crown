import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';

import {
  V5_THRESHOLDS,
  REQUIRED_BENCHMARK_SHOTS,
  REQUIRED_PLAYER_EYE_SHOTS,
  REQUIRED_WEATHER_BASELINES,
  verifySurfaceAndFacadeArrays,
  verifyLiveWiringContracts,
  verifyDeliveryGateRejectsCpuReplay,
  evaluateV5ParityCheckpoint,
  runV5VisualParityGate,
} from '../../scripts/engineering/check-v5-visual-parity.mjs';
import { V5_RENDER_BACKEND, WATERMARK_LINES } from '../../scripts/engineering/lib/v5-preview/provenance.mjs';

function makeValidCheckpointDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'v5-15-gate-test-'));
  const fakePng = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 0]);
  const fakeSha = crypto.createHash('sha256').update(fakePng).digest('hex');

  const shots = [];
  for (const id of [...REQUIRED_BENCHMARK_SHOTS, ...REQUIRED_PLAYER_EYE_SHOTS]) {
    const aovs = {};
    const list = REQUIRED_BENCHMARK_SHOTS.includes(id) ? ['beauty', 'albedo', 'kit_id', 'owner_id'] : ['beauty'];
    for (const aov of list) {
      const fn = `${id}.${aov}.png`;
      fs.writeFileSync(path.join(dir, fn), fakePng);
      aovs[aov] = { file: fn, sha256: fakeSha };
    }
    shots.push({
      id,
      stream: { horizon_rings: 3, horizon_tris: 95000, settled: true },
      aovs,
    });
  }
  for (const bid of REQUIRED_WEATHER_BASELINES) {
    const id = `p07_commercial_street_eye__${bid}`;
    const fn = `${id}.beauty.png`;
    fs.writeFileSync(path.join(dir, fn), fakePng);
    shots.push({
      id,
      stream: { horizon_rings: 3, horizon_tris: 95000, settled: true },
      aovs: { beauty: { file: fn, sha256: fakeSha } },
    });
  }

  fs.writeFileSync(path.join(dir, 'v5_checkpoint_manifest.json'), JSON.stringify({
    schema: 'seed_v5_15_visual_checkpoint_v1',
    render_backend: V5_RENDER_BACKEND,
    is_native_godot_gpu: false,
    is_cpu_replay: true,
    watermark_lines: [...WATERMARK_LINES],
    shots,
  }, null, 2));

  fs.writeFileSync(path.join(dir, 'v5_live_status.json'), JSON.stringify({
    status: {
      ok: true,
      v5_02_v5_13_materials: { ok: true, surface_array_layers: 24, facade_array_layers: 16, isolated_arrays: true },
      v5_07_streetwalls: { mounted: true, placement_count: 42, commercial_coverage_ratio: 0.91, urban_coverage_ratio: 0.84, max_unplanned_gap_m: 3.6 },
      v5_08_plaza: {
        market_plaza: {
          ok: true,
          frontage_arcs_realized: 3,
          paving_rings_realized: 4,
          clusters_realized: 6,
          event_ring_intrusions: 0,
        },
      },
      v5_09_retaining: { max_unarticulated_run_m: 5.2, unarticulated_tall_walls: 0 },
      v5_10_surface_ownership: { unowned_cells: 0, exposed_covered_triangles: 0 },
    },
  }, null, 2));

  fs.writeFileSync(path.join(dir, 'v5_48_env_matrix.json'), JSON.stringify({
    ok: true,
    combination_count: 48,
    replay_deterministic: true,
    violation_count: 0,
    max_sun_dir_error_deg: 0.02,
    total_duplicate_shadow_lights: 0,
    total_unmatched_fixtures: 0,
    any_double_fog: false,
  }, null, 2));

  return dir;
}

test('V5-02 24-layer ground + V5-13 16-layer isolated facade arrays pass SHA-256 verification', () => {
  const res = verifySurfaceAndFacadeArrays();
  assert.equal(res.ok, true, JSON.stringify(res.failures));
  assert.equal(res.surfaceLayersVerified, 24);
  assert.equal(res.facadeLayersVerified, 16);
  assert.equal(res.isolatedArrays, true);
});

test('Live Wave 5 wiring contracts exist across SeedWorldMain, WorldServices, Probe, and Rust', () => {
  const res = verifyLiveWiringContracts();
  assert.equal(res.ok, true, JSON.stringify(res.failures));
});

test('check-delivery-visuals.mjs strictly rejects offline CPU replay receipts as non-native GPU', () => {
  const res = verifyDeliveryGateRejectsCpuReplay();
  assert.equal(res.ok, true, JSON.stringify(res));
  assert.equal(res.rejected, true);
  assert.equal(res.hasNonGpuFailure, true);
});

test('evaluateV5ParityCheckpoint accepts complete 12-shot x 4-time checkpoint and rejects regressions', () => {
  const dir = makeValidCheckpointDir();
  try {
    const passRes = evaluateV5ParityCheckpoint(dir);
    assert.equal(passRes.ok, true, JSON.stringify(passRes.failures));
    assert.equal(passRes.shotsVerified, 16);
    assert.equal(passRes.metrics.env_matrix_count, 48);

    // Regression 1: commercial streetwall coverage drops below 0.85
    const statusPath = path.join(dir, 'v5_live_status.json');
    const st = JSON.parse(fs.readFileSync(statusPath, 'utf8'));
    st.status.v5_07_streetwalls.commercial_coverage_ratio = 0.72;
    fs.writeFileSync(statusPath, JSON.stringify(st, null, 2));
    const failSw = evaluateV5ParityCheckpoint(dir);
    assert.equal(failSw.ok, false);
    assert.ok(failSw.failures.some((f) => f.code === 'COMMERCIAL_STREETWALL_COVERAGE_LOW'));

    // Regression 2: macro_near drops horizon ring count below 3
    st.status.v5_07_streetwalls.commercial_coverage_ratio = 0.92;
    fs.writeFileSync(statusPath, JSON.stringify(st, null, 2));
    const manPath = path.join(dir, 'v5_checkpoint_manifest.json');
    const man = JSON.parse(fs.readFileSync(manPath, 'utf8'));
    const macroNear = man.shots.find((s) => s.id === 'macro_near');
    macroNear.stream.horizon_rings = 0;
    macroNear.stream.horizon_tris = 0;
    fs.writeFileSync(manPath, JSON.stringify(man, null, 2));
    const failHz = evaluateV5ParityCheckpoint(dir);
    assert.equal(failHz.ok, false);
    assert.ok(failHz.failures.some((f) => f.code === 'HORIZON_RING_INTEGRITY_FAILED'));

    // Regression 3: dishonest native GPU claim in offline replay manifest
    macroNear.stream.horizon_rings = 3;
    macroNear.stream.horizon_tris = 95000;
    man.is_native_godot_gpu = true;
    fs.writeFileSync(manPath, JSON.stringify(man, null, 2));
    const failDishonest = evaluateV5ParityCheckpoint(dir);
    assert.equal(failDishonest.ok, false);
    assert.ok(failDishonest.failures.some((f) => f.code === 'PROVENANCE_DISHONEST'));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('runV5VisualParityGate passes repo baseline checks with honest non-GPU verdict', () => {
  const res = runV5VisualParityGate();
  assert.equal(res.ok, true, JSON.stringify(res.failures));
  assert.equal(res.is_native_gpu_verified, false);
  assert.equal(V5_THRESHOLDS.requiredHorizonRings, 3);
});
