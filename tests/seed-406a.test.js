import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  CITY_PLAN_SCHEMA_VERSION,
  loadPilotSitePlanMetrics,
  compile_city,
} from '../scripts/export/compile-city-plan.mjs';
import {
  toGodotCoord,
  validateSitePlanMetrics,
} from '../scripts/export/lib/city-grammar.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE = JSON.parse(
  fs.readFileSync(path.join(REPO_ROOT, 'rust/seed_core/fixtures/native/406a.json'), 'utf8')
);
const SPATIAL_CONTRACT_PATH = path.join(REPO_ROOT, 'docs/city_bibles/pilot/spatial_contract.md');

test('406A: compiles real pilot site_plan_metrics.json with full §9 quantitative grounding', () => {
  const metrics = loadPilotSitePlanMetrics();
  const val = validateSitePlanMetrics(metrics);
  assert.equal(val.ok, true, JSON.stringify(val.errors));

  const plan = compile_city(metrics, [{ id: 'card_port_charter' }, { id: 'card_hydro_guild' }]);
  assert.equal(plan.schemaVersion, CITY_PLAN_SCHEMA_VERSION);
  assert.equal(plan.schemaVersion, FIXTURE.schemaVersion);
  assert.equal(plan.cityId, FIXTURE.cityId);
  assert.equal(plan.status, FIXTURE.expectedStatus);

  // Co-creation gate: unsigned draft MUST emit neutral greybox without locking canonical lore
  assert.equal(plan.buildMode, FIXTURE.expectedBuildModeDraft);
  assert.equal(plan.canonicalLoreLocked, false);
  assert.equal(plan.canonWriteAllowed, false);
  assert.ok(plan.plots.every((p) => p.greyboxOnly === true));

  // Anchor & domain grounding
  assert.equal(plan.anchor.coreDomainM.widthM, FIXTURE.coreDomainM.widthM);
  assert.equal(plan.anchor.coreDomainM.depthM, FIXTURE.coreDomainM.depthM);
  assert.equal(plan.anchor.coreDomainM.seabedMinYM, FIXTURE.coreDomainM.seabedMinYM);
  assert.equal(plan.anchor.coreDomainM.crownPeakYM, FIXTURE.coreDomainM.crownPeakYM);
  assert.equal(plan.anchor.baseVoxelSizeM, 0.0625);
  assert.equal(plan.anchor.structuralBayM, 4.0);

  // Terraces, districts, plots, viewCones, water, entryClass
  assert.deepEqual(
    plan.terraces.map((t) => t.datumYM),
    FIXTURE.tierDatumsYM
  );
  assert.deepEqual(
    plan.districts.map((d) => d.zoneId),
    FIXTURE.districtIds
  );
  assert.equal(plan.plots.length, FIXTURE.landmarkCount);
  assert.deepEqual(
    plan.viewCones.map((v) => v.id),
    FIXTURE.viewConeIds
  );
  assert.deepEqual(
    plan.water.gravityCascadeBranches.map((b) => b.branchId),
    FIXTURE.gravityBranchIds
  );
  assert.equal(plan.water.zeroBakedStaticWaterRule, true);
  assert.equal(plan.water.allBuiltContainersStartDry, true);

  for (const [k, expected] of Object.entries(FIXTURE.entryClassTotals)) {
    assert.equal(plan.entryClass[k], expected, `entryClass.${k} mismatch`);
  }
  assert.equal(plan.entryClass.facadeShellsNeverCountedAsEnterable, true);

  // Verify Godot right-handed coordinate conversion (+Z North -> -Z North, +X East preserved)
  const l17 = plan.plots.find((p) => p.id === 'L17');
  assert.deepEqual(l17.godotCenterCoordM, { x: 344, y: 136, z: -1120 });
  assert.deepEqual(toGodotCoord([0, 0, 0]), { x: 0, y: 0, z: 0 });

  // Verify spatial_contract.md exists and references key grounded anchors
  const contractMd = fs.readFileSync(SPATIAL_CONTRACT_PATH, 'utf8');
  assert.ok(contractMd.includes('pilot_port_hydro_megacity'));
  assert.ok(contractMd.includes('1,800 m'));
  assert.ok(contractMd.includes('initialMass === 0'));
});

test('406A: explainable urban axis, street naming, service radii, port/tax flow, and cross-seed determinism', () => {
  const metrics = loadPilotSitePlanMetrics();
  const planA = compile_city(metrics, ['card_b', 'card_a'], { worldSeed: 101 });
  const planB = compile_city(metrics, ['card_a', 'card_b'], { worldSeed: 999999 });

  // Fixed hub site plan must be 100% deterministic across world seeds and card ordering
  assert.equal(planA.planDigest, planB.planDigest);
  assert.deepEqual(planA.linkedWorldCardIds, ['card_a', 'card_b']);

  // Ceremonial spine & street naming
  assert.equal(planA.axes.ceremonialSpine.continuousWalkNoTeleport, true);
  assert.equal(
    planA.axes.ceremonialSpine.harborToCivicHallWalkLengthM,
    FIXTURE.ceremonialSpine.harborToCivicHallWalkLengthM
  );
  assert.equal(
    planA.axes.ceremonialSpine.harborToKeepWalkLengthM,
    FIXTURE.ceremonialSpine.harborToKeepWalkLengthM
  );
  assert.equal(planA.axes.ceremonialSpine.waypoints.length, FIXTURE.ceremonialSpine.waypointCount);
  assert.equal(planA.axes.streetHierarchy.length, 4);
  assert.ok(planA.axes.streetHierarchy.every((s) => s.rationale.length > 10));

  // Service radii & port/tax flow
  assert.equal(planA.serviceRadii.length, 8);
  assert.equal(planA.portAndTaxFlow.valid, true);
  assert.equal(planA.portAndTaxFlow.customsCheckpointId, FIXTURE.portAndTaxFlow.customsCheckpointId);
  assert.equal(planA.portAndTaxFlow.treasurySinkId, FIXTURE.portAndTaxFlow.treasurySinkId);
  assert.equal(planA.portAndTaxFlow.totalNominalTariffPct, FIXTURE.portAndTaxFlow.totalNominalTariffPct);

  // Signed-off plan unlocks canonical_city mode
  const signedMetrics = structuredClone(metrics);
  signedMetrics.status = 'SIGNED_OFF';
  const signedPlan = compile_city(signedMetrics, [], { visualSignoff: true });
  assert.equal(signedPlan.buildMode, 'canonical_city');
  assert.equal(signedPlan.canonicalLoreLocked, true);
  assert.equal(signedPlan.canonWriteAllowed, true);
});

test('406A: pre-flight validation rejects §9 counterexamples (tier overlap, out-of-bounds, exclusion, wet container, non-descending water)', () => {
  const base = loadPilotSitePlanMetrics();

  // 1. Overlapping tier elevation band
  const badTier = structuredClone(base);
  badTier.tiers[2].elevationRangeM[0] = 20.0; // overlaps Tier 1 max 24.0
  const rTier = validateSitePlanMetrics(badTier);
  assert.equal(rTier.ok, false);
  assert.ok(rTier.errors.some((e) => e.code === 'tier_elevation_range_overlap'));
  assert.throws(() => compile_city(badTier));

  // 2. Landmark outside assigned zone bounds
  const badBounds = structuredClone(base);
  badBounds.landmarks[0].footprintBoundsM.xMax = 999.0;
  const rBounds = validateSitePlanMetrics(badBounds);
  assert.equal(rBounds.ok, false);
  assert.ok(rBounds.errors.some((e) => e.code === 'landmark_outside_zone_bounds'));

  // 3. Zone E landmark violating Zone F exclusion zone
  const badExcl = structuredClone(base);
  const l15 = badExcl.landmarks.find((l) => l.id === 'L15');
  l15.footprintBoundsM = { xMin: 120, xMax: 160, zMin: 960, zMax: 990 };
  const rExcl = validateSitePlanMetrics(badExcl);
  assert.equal(rExcl.ok, false);
  assert.ok(rExcl.errors.some((e) => e.code === 'landmark_violates_exclusion_zone'));

  // 4. Pairwise overlapping landmarks
  const badOverlap = structuredClone(base);
  badOverlap.landmarks[1].footprintBoundsM = { ...badOverlap.landmarks[0].footprintBoundsM };
  const rOverlap = validateSitePlanMetrics(badOverlap);
  assert.equal(rOverlap.ok, false);
  assert.ok(rOverlap.errors.some((e) => e.code === 'landmark_pairwise_overlap'));

  // 5. Built fluid container with initialMass > 0 (baked static water forbidden!)
  const badWater = structuredClone(base);
  badWater.landmarks[1].hydraulicSlots.fluidContainers[0].initialMass = 500;
  const rWater = validateSitePlanMetrics(badWater);
  assert.equal(rWater.ok, false);
  assert.ok(rWater.errors.some((e) => e.code === 'fluid_container_not_dry_closed_shell'));

  // 6. Non-descending gravity water head
  const badHead = structuredClone(base);
  badHead.hydraulicNetwork.gravityCascadeBranches[0].nodes[2].headElevationYM = 140.0;
  const rHead = validateSitePlanMetrics(badHead);
  assert.equal(rHead.ok, false);
  assert.ok(rHead.errors.some((e) => e.code === 'gravity_head_not_descending'));

  // 7. Character hygiene violation
  const badHygiene = structuredClone(base);
  badHygiene.alignmentNote = 'bad \u00b7 dot';
  const rHygiene = validateSitePlanMetrics(badHygiene);
  assert.equal(rHygiene.ok, false);
  assert.ok(rHygiene.errors.some((e) => e.code === 'spaced_middle_dot_detected'));
});
