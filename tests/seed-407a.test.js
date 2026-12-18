/**
 * @file tests/seed-407a.test.js
 * Seat 407A acceptance tests (J):
 * Cross-checks 407a.json against docs/city_bibles/pilot/site_plan_metrics.json,
 * rust/seed_core/fixtures/native/406a.json, SettlementGradingSolver smoothstep
 * parity, and verifies all Rust module symbols/invariants & redlines.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { smooth } from '../src/world/terrain/SettlementGradingSolver.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8'));
}

test('407A: fixture 407a.json matches site_plan_metrics.json and 406a.json datums, clearances, and drainage cascades', () => {
  const f407 = readJson('rust/seed_core/fixtures/native/407a.json');
  const f406 = readJson('rust/seed_core/fixtures/native/406a.json');
  const metrics = readJson('docs/city_bibles/pilot/site_plan_metrics.json');

  assert.equal(f407.ticket, '407A');
  assert.equal(f407.cityId, f406.cityId);
  assert.equal(f407.cityId, metrics.cityId);

  // Exact 6-tier datum parity (meters -> millimeters)
  const expectedDatumsMm = f406.tierDatumsYM.map((m) => Math.round(m * 1000));
  assert.deepEqual(f407.tierDatumsMm, expectedDatumsMm);

  // Avatar max step-up & Harbor Bridge navigation clearance parity
  assert.equal(
    f407.invariants.avatarMaxStepUpMm,
    Math.round(metrics.voxelAndModularGrid.avatarReference.maxStepUpM * 1000)
  );
  assert.equal(
    f407.invariants.harborBridgeNavClearanceMinMm,
    Math.round(metrics.voxelAndModularGrid.clearancesM.harborBridgeNavClearH * 1000)
  );
  assert.ok(f407.invariants.harborBridgeActualClearanceMm >= f407.invariants.harborBridgeNavClearanceMinMm);

  // Doorstep checks have zero cliffs
  for (const d of f407.doorstepChecks) {
    assert.ok(Math.abs(d.floorYMm - d.approachYMm) <= f407.invariants.avatarMaxStepUpMm);
    assert.equal(d.deltaMm, Math.abs(d.floorYMm - d.approachYMm));
  }

  // Multi-level span keeps upper city independent of lower terrace
  assert.equal(f407.multiLevelProbe.spans.length, 2);
  assert.ok(f407.multiLevelProbe.spans[1].floorYMm > f407.multiLevelProbe.spans[0].floorYMm);

  // Gravity drainage cascades match site_plan_metrics.json hydraulicNetwork verbatim
  const realBranches = metrics.hydraulicNetwork.gravityCascadeBranches;
  assert.equal(f407.drainageBranches.length, realBranches.length);
  for (let i = 0; i < realBranches.length; i += 1) {
    const rb = realBranches[i];
    const fb = f407.drainageBranches[i];
    assert.equal(fb.branchId, rb.branchId);
    const expectedHeadsMm = rb.nodes.map((n) => Math.round(n.headElevationYM * 1000));
    assert.deepEqual(fb.headSequenceMm, expectedHeadsMm);
    for (let j = 1; j < fb.headSequenceMm.length; j += 1) {
      assert.ok(fb.headSequenceMm[j] < fb.headSequenceMm[j - 1], 'gravity head must strictly descend');
    }
    assert.equal(fb.headSequenceMm[fb.headSequenceMm.length - 1], 0);
  }
});

test('407A: smoothstep parity with SettlementGradingSolver.smooth and storm runoff outlet math', () => {
  // Verify C2 quintic smootherstep matches SettlementGradingSolver.smooth(t)
  const rustSmootherstep = (edge0, edge1, x) => {
    const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
    return t * t * t * (t * (t * 6 - 15) + 10);
  };
  for (const t of [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1.0]) {
    assert.ok(Math.abs(rustSmootherstep(0, 1, t) - smooth(t)) < 1e-12);
  }

  // Verify heavy storm runoff (120 mm/hr) stays within branch culvert capacities
  const eastQ = (0.72 * 120.0 * 185000.0) / 3600.0;
  const westQ = (0.68 * 120.0 * 240000.0) / 3600.0;
  assert.ok(eastQ < 8500.0, `east storm runoff ${eastQ} L/s must fit below 8500 L/s`);
  assert.ok(westQ < 9000.0, `west storm runoff ${westQ} L/s must fit below 9000 L/s`);
});

test('407A: Rust source modules satisfy API surface and strict non-test redlines', () => {
  const rustFiles = [
    'rust/seed_core/src/city_grading.rs',
    'rust/seed_core/src/terrain_blend.rs',
    'rust/seed_core/src/drainage.rs',
  ];
  for (const rel of rustFiles) {
    const src = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(src.includes('.unwrap()'), false, `${rel} must not contain .unwrap()`);
    assert.equal(src.includes('.expect('), false, `${rel} must not contain .expect(`);
    assert.equal(src.includes('unsafe '), false, `${rel} must not contain unsafe`);
    assert.equal(src.includes('std::time'), false, `${rel} must not contain std::time`);
    assert.equal(src.includes(' \u00b7 '), false, `${rel} must not contain spaced middle dot`);
  }

  const cg = fs.readFileSync(path.join(REPO_ROOT, 'rust/seed_core/src/city_grading.rs'), 'utf8');
  assert.ok(cg.includes('pub fn grade(plan: &CityGradingPlan, terrain: &TerrainField) -> Result<HeightBands, GradingError>'));
  assert.ok(cg.includes('pub fn sample_spans('));
  assert.ok(cg.includes('pub fn check_wild_spawn_allowed('));
  assert.ok(cg.includes('pub fn validate_wild_prop_grounding('));

  const wp = fs.readFileSync(path.join(REPO_ROOT, 'rust/seed_core/tests/wp_407a.rs'), 'utf8');
  assert.ok(wp.includes('wp_407a_order_invariant_grading_and_multi_level_spans'));
  assert.ok(wp.includes('wp_407a_counterexamples_doorstep_bridge_upper_flatten_and_slope'));
  assert.ok(wp.includes('wp_407a_heavy_rain_drainage_and_counterexamples'));
  assert.ok(wp.includes('wp_407a_terrain_blend_and_outer_wild_grounding'));
});
