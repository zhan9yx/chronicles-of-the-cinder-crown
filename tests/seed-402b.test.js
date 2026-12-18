import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  buildBoxBasinGrid,
  buildVoxelGrid,
  classifyLiquidEvidence,
  surveyCavity3D,
  surveyMultiPoolCavity,
} from '../scripts/export/lib/cavity-survey.mjs';
import {
  createFluidContainer,
  createFluidSource,
  createHydroRotor,
  validateFluidTopology,
} from '../scripts/export/lib/fluid-ports.mjs';
import {
  convertAssetWaterLayouts,
  surveyLiquid,
} from '../scripts/export/convert-water-layouts.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust', 'seed_core', 'fixtures', 'native', '402b.json');
const BASELINE_SHA = 'befe693d8189ef45479a8b4b3a014020cbc8e0f8';

function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function canonicalStringify(value) {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalStringify(item)).join(',')}]`;
  }
  const keys = Object.keys(value).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalStringify(value[k])}`).join(',')}}`;
}

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function buildLinkedPoolsGrid({ breachRightWall = false } = {}) {
  // Two basins side by side:
  // Left pool interior: x=2..4, y=2..4, z=2..4
  // Right pool interior: x=6..8, y=2..4, z=2..4
  // Dividing wall at x=5 with a submerged culvert opening at (5, 2, 3).
  const solids = [];
  for (let x = 1; x <= 9; x += 1) {
    for (let y = 1; y <= 5; y += 1) {
      for (let z = 1; z <= 5; z += 1) {
        const isBottom = y === 1;
        const isOuterWall = x === 1 || x === 9 || z === 1 || z === 5;
        const isDivider = x === 5;
        if (!isBottom && !isOuterWall && !isDivider) continue;
        // Submerged culvert connecting left and right pools
        if (x === 5 && y === 2 && z === 3) continue;
        // Optional breach in right pool outer wall
        if (breachRightWall && x === 9 && y === 3 && z === 3) continue;
        solids.push([x, y, z]);
      }
    }
  }
  return buildVoxelGrid([11, 7, 7], 0.25, solids);
}

function buildStackedTierGrid() {
  // Lower sealed basin: x=1..6, y=1..3, z=1..6 (interior y=2)
  // Upper stacked basin: x=1..6, y=4..6, z=1..6 (interior y=5), with a floor hole at (3,4,3)
  // Note: A naive 2D horizontal ring check at y=5 would mistakenly say upper basin is closed!
  // 3D 6-connected survey drops through (3,4,3) into the lower chamber.
  const solids = [];
  for (let x = 1; x <= 6; x += 1) {
    for (let y = 1; y <= 6; y += 1) {
      for (let z = 1; z <= 6; z += 1) {
        const isOuterWall = x === 1 || x === 6 || z === 1 || z === 6;
        const isLowerFloor = y === 1;
        const isUpperFloor = y === 4;
        if (!isOuterWall && !isLowerFloor && !isUpperFloor) continue;
        // Breach on upper basin side wall at y=5? No, test a bottom-breach in a standalone upper floor:
        // Put an escape chute out of lower wall at (6, 2, 3) so leaking down from upper escapes!
        if (x === 3 && y === 4 && z === 3) continue;
        if (x === 6 && y === 2 && z === 3) continue;
        solids.push([x, y, z]);
      }
    }
  }
  return buildVoxelGrid([8, 8, 8], 0.25, solids);
}

function runSurveyScenarios() {
  // 1. Spike 1: Closed basin fountain/cistern (closedShell: true, initialMass: 0)
  const spike1Grid = buildBoxBasinGrid({
    dims: [8, 7, 8],
    voxelSizeM: 0.25,
    boxMin: [1, 1, 1],
    boxMax: [6, 5, 6],
  });
  const spike1 = convertAssetWaterLayouts({
    id: 'spike_customs_fountain',
    cavities: [
      {
        id: 'fc_fountain_basin',
        grid: spike1Grid,
        interiorSeed: [3, 2, 3],
        rimY: 4,
        ports: ['pipe_inlet', 'rim', 'overflow_drain'],
        initialMass: 0,
        allowedKinds: ['water'],
      },
    ],
  });

  // 2. Spike 2: Open aqueduct channel + fluidSource + hydroRotor (mill wheel)
  const spike2 = convertAssetWaterLayouts({
    id: 'spike_clockwork_aqueduct_mill',
    waterLayout: {
      version: 2,
      pools: [
        {
          id: 'aqueduct_specus_channel',
          outlineXZ: [[-3.5, -0.25], [3.5, -0.25], [3.5, 0.25], [-3.5, 0.25]],
          bottomY: 4.0,
          levelY: 4.5,
          rimY: 4.7,
        },
      ],
      flows: [],
    },
    fluidSources: [
      {
        id: 'src_aqueduct_head',
        upstream: 'highland_reservoir',
        rateLaw: 'gravity_weir',
        gate: 'bronze_sluice',
        energy: { headM: 4.5 },
      },
    ],
    hydroRotors: [
      {
        id: 'rotor_mill_wheel_01',
        axis: [0, 0, 1],
        pivot: [0, 3.2, 0],
        bladeShapes: [{ count: 12, radiusM: 1.4, widthM: 0.45 }],
        inertia: 48.5,
        load: 'millstone_shaft',
      },
    ],
  });

  // 3. Spike 3: Dual tidepool (one valid basin + one dry zero-depth hollow)
  const spike3 = convertAssetWaterLayouts({
    id: 'spike_greyharbor_tidepools',
    waterLayout: {
      version: 2,
      pools: [
        {
          id: 'west_tidepool_hollow',
          outlineXZ: [[0, 0], [2, 0], [2, 2], [0, 2]],
          bottomY: 0.35,
          levelY: 0.52,
          rimY: 0.65,
        },
        {
          id: 'dry_salt_shelf',
          outlineXZ: [[3, 0], [4, 0], [4, 1], [3, 1]],
          bottomY: 0.65,
          levelY: 0.65,
          rimY: 0.65,
        },
      ],
      flows: [],
    },
  });

  // 4. Multi-tier stacked pools (3D bottom breach drops through floor hole; 2D ring check would miss it!)
  const stackedGrid = buildStackedTierGrid();
  const stackedRes = surveyLiquid({
    id: 'multi_tier_stacked_cistern',
    cavities: [
      {
        id: 'upper_stacked_tier',
        grid: stackedGrid,
        interiorSeed: [3, 5, 3],
        rimY: 5,
      },
    ],
  });

  // 5. Blue glass (MUST be `dry`, zero strip) vs unproven color-only hint (MUST be `ambiguous`)
  const glassAndAmbiguous = surveyLiquid(
    { id: 'cathedral_stained_window' },
    [
      { id: 'pane_blue_glass', material: 'blue_glass', colorHex: '#1f6feb' },
      { id: 'mystery_cyan_slab', material: 'unknown_translucent', colorSuspectedLiquid: true },
    ]
  );

  // 6. Oil trough (density 850 kg/m3, allowedKinds: ['oil'], initialMass: 0)
  const oilGrid = buildBoxBasinGrid({
    dims: [8, 6, 8],
    voxelSizeM: 0.25,
    boxMin: [1, 1, 1],
    boxMax: [6, 4, 6],
  });
  const oilTrough = convertAssetWaterLayouts({
    id: 'alchemist_oil_trough',
    cavities: [
      {
        id: 'fc_oil_trough',
        grid: oilGrid,
        interiorSeed: [3, 2, 3],
        rimY: 3,
        ports: ['rim', 'drain_valve'],
        allowedKinds: ['oil'],
        initialMass: 0,
      },
    ],
  });

  // 7. Drain valve: sealed -> closedShell: true (removable); unsealed -> leak at exact drain path
  const drainGrid = buildBoxBasinGrid({
    dims: [8, 6, 8],
    voxelSizeM: 0.25,
    boxMin: [1, 1, 1],
    boxMax: [6, 4, 6],
    removeVoxels: [[6, 2, 3]],
    closeablePorts: [[6, 2, 3]],
  });
  const drainSealed = surveyCavity3D(drainGrid, [3, 2, 3], { rimY: 3, sealCloseablePorts: true });
  const drainOpen = surveyCavity3D(drainGrid, [3, 2, 3], { rimY: 3, sealCloseablePorts: false });

  // 8. Linked pools (submerged culvert): sealed linked pair vs breached right wall
  const linkedSealedGrid = buildLinkedPoolsGrid({ breachRightWall: false });
  const linkedSealed = surveyMultiPoolCavity(
    linkedSealedGrid,
    [
      { id: 'left_pool', interiorSeed: [3, 2, 3], rimY: 4 },
      { id: 'right_pool', interiorSeed: [7, 2, 3], rimY: 4 },
    ],
    { sealCloseablePorts: true }
  );

  const linkedBreachedGrid = buildLinkedPoolsGrid({ breachRightWall: true });
  const linkedBreached = surveyLiquid({
    id: 'linked_basins_breached',
    cavities: [
      {
        id: 'dual_chamber',
        grid: linkedBreachedGrid,
        pools: [
          { id: 'left_pool', interiorSeed: [3, 2, 3], rimY: 4 },
          { id: 'right_pool', interiorSeed: [7, 2, 3], rimY: 4 },
        ],
      },
    ],
  });

  // 9. Breached wall & breached bottom (strictly `leak`, `activatable: false`, `autoPatchAuthorGap: false`)
  const wallBreachGrid = buildBoxBasinGrid({
    dims: [8, 7, 8],
    voxelSizeM: 0.25,
    boxMin: [1, 1, 1],
    boxMax: [6, 5, 6],
    removeVoxels: [[6, 3, 3]],
  });
  const wallBreach = surveyLiquid({
    id: 'ruined_wall_basin',
    cavities: [
      { id: 'broken_trough', grid: wallBreachGrid, interiorSeed: [3, 2, 3], rimY: 4 },
    ],
  });

  // 10. Negative topology validations (non-zero initialMass, unclosed shell, zero rotor axis)
  const badTopology = validateFluidTopology({
    fluidContainers: [
      createFluidContainer({ id: 'bad_mass', closedShell: true, initialMass: 500, ports: ['rim'] }),
      createFluidContainer({ id: 'bad_shell', closedShell: false, initialMass: 0, ports: ['rim'] }),
    ],
    fluidSources: [createFluidSource({ id: 'bad_src', upstream: '' })],
    hydroRotors: [createHydroRotor({ id: 'bad_rotor', axis: [0, 0, 0], inertia: 0 })],
  });

  return {
    spike1_closed_fountain: {
      classification: spike1.candidates[0].classification,
      closedShell: spike1.candidates[0].closedShell,
      initialMass: spike1.candidates[0].initialMass,
      activatable: spike1.candidates[0].activatable,
      maxCapacityLiters: spike1.candidates[0].maxCapacityLiters,
      stripMasksCount: spike1.stripMasks.length,
      topologyOk: spike1.topologyValidation.ok,
    },
    spike2_aqueduct_mill: {
      classifications: spike2.candidates.map((c) => `${c.id}:${c.classification}`),
      fluidSourcesCount: spike2.fluidSources.length,
      hydroRotorsCount: spike2.hydroRotors.length,
      topologyOk: spike2.topologyValidation.ok,
    },
    spike3_tidepools: {
      classifications: spike3.candidates.map((c) => `${c.id}:${c.classification}`),
    },
    multi_tier_stacked: {
      classification: stackedRes[0].classification,
      closedShell: stackedRes[0].closedShell,
      firstLeakPoint: stackedRes[0].firstLeakPoint,
      firstLeakReason: stackedRes[0].firstLeakReason,
      autoPatchAuthorGap: stackedRes[0].autoPatchAuthorGap,
    },
    blue_glass_and_ambiguous: {
      classifications: glassAndAmbiguous.map((c) => `${c.id}:${c.classification}`),
      blueGlassStripMask: glassAndAmbiguous[0].stripMask,
      ambiguousIsolated: glassAndAmbiguous[1].isolated,
    },
    oil_trough: {
      classification: oilTrough.candidates[0].classification,
      allowedKinds: oilTrough.candidates[0].allowedKinds,
      maxCapacityLiters: oilTrough.candidates[0].maxCapacityLiters,
      maxCapacityMg: oilTrough.candidates[0].maxCapacityMg,
      initialMass: oilTrough.candidates[0].initialMass,
      topologyOk: oilTrough.topologyValidation.ok,
    },
    drain_valve: {
      sealedClosedShell: drainSealed.closedShell,
      sealedCapacityLiters: drainSealed.maxCapacityLiters,
      openClosedShell: drainOpen.closedShell,
      openFirstLeakPoint: drainOpen.firstLeakPoint,
    },
    linked_pools: {
      sealedConnected: linkedSealed.map((p) => `${p.poolId}->[${p.connectedPoolIds.join(',')}]`),
      sealedAllClosed: linkedSealed.every((p) => p.closedShell),
      breachedClassifications: linkedBreached.map((c) => `${c.id}:${c.classification}`),
      breachedFirstLeakPoints: linkedBreached.map((c) => c.firstLeakPoint),
    },
    wall_breach: {
      classification: wallBreach[0].classification,
      closedShell: wallBreach[0].closedShell,
      activatable: wallBreach[0].activatable,
      firstLeakPoint: wallBreach[0].firstLeakPoint,
      firstLeakReason: wallBreach[0].firstLeakReason,
      safeLevelsBeforeLeak: wallBreach[0].volumeCurve.length,
    },
    topology_negative_guards: {
      ok: badTopology.ok,
      errorCodes: badTopology.errors.map((e) => e.code),
    },
  };
}

function buildFixture() {
  const results = runSurveyScenarios();
  const payload = {
    ticket: '402B',
    module: 'water_layout_cavity_survey_402b',
    baseline_sha: BASELINE_SHA,
    results,
  };
  const sha256 = sha256Hex(canonicalStringify(payload));
  return { ...payload, sha256 };
}

function verifyFixtureObject(fixture) {
  assert.equal(fixture.ticket, '402B');
  assert.equal(fixture.baseline_sha, BASELINE_SHA);
  const { sha256, ...rest } = fixture;
  const computed = sha256Hex(canonicalStringify(rest));
  assert.equal(computed, sha256, 'fixture sha256 mismatch');
  const live = buildFixture();
  assert.equal(live.sha256, fixture.sha256, 'live 402B survey diverged from recorded fixture');
}

if (process.env.SEED_RECORD_402B === '1') {
  const recorded = buildFixture();
  fs.mkdirSync(path.dirname(FIXTURE_PATH), { recursive: true });
  fs.writeFileSync(FIXTURE_PATH, `${JSON.stringify(recorded, null, 2)}\n`, 'utf8');
}

test('402B deterministic native fixture matches live execution and double-record sha256', () => {
  assert.ok(fs.existsSync(FIXTURE_PATH), `Missing fixture at ${FIXTURE_PATH}`);
  const fixture = JSON.parse(fs.readFileSync(FIXTURE_PATH, 'utf8'));
  verifyFixtureObject(fixture);

  const run1 = buildFixture();
  const run2 = buildFixture();
  assert.equal(run1.sha256, run2.sha256);
});

test('402B three spikes + oil trough + drain valve + linked pools + stacked breach + blue glass invariants', () => {
  const { results } = buildFixture();

  // Spike 1: closedShell + initialMass: 0 + reversible strip mask
  assert.equal(results.spike1_closed_fountain.classification, 'removable');
  assert.equal(results.spike1_closed_fountain.closedShell, true);
  assert.equal(results.spike1_closed_fountain.initialMass, 0);
  assert.equal(results.spike1_closed_fountain.activatable, true);
  assert.equal(results.spike1_closed_fountain.topologyOk, true);
  assert.ok(results.spike1_closed_fountain.maxCapacityLiters > 0);

  // Spike 2: open aqueduct recipe + hydroRotor topology
  assert.equal(results.spike2_aqueduct_mill.topologyOk, true);
  assert.equal(results.spike2_aqueduct_mill.hydroRotorsCount, 1);
  assert.ok(results.spike2_aqueduct_mill.classifications.includes('aqueduct_specus_channel:recipe'));

  // Spike 3: wet tidepool vs dry shelf
  assert.deepEqual(results.spike3_tidepools.classifications, [
    'west_tidepool_hollow:removable',
    'dry_salt_shelf:dry',
  ]);

  // Multi-tier stacked: 3D 6-connected detects bottom drop-through leak
  assert.equal(results.multi_tier_stacked.classification, 'leak');
  assert.equal(results.multi_tier_stacked.closedShell, false);
  assert.equal(results.multi_tier_stacked.autoPatchAuthorGap, false);
  assert.ok(Array.isArray(results.multi_tier_stacked.firstLeakPoint));

  // Blue glass MUST NOT be stripped; color-only hint isolated as ambiguous
  assert.deepEqual(results.blue_glass_and_ambiguous.classifications, [
    'pane_blue_glass:dry',
    'mystery_cyan_slab:ambiguous',
  ]);
  assert.equal(results.blue_glass_and_ambiguous.blueGlassStripMask, null);
  assert.equal(results.blue_glass_and_ambiguous.ambiguousIsolated, true);

  // Oil trough density (850 kg/m3) vs water
  assert.equal(results.oil_trough.classification, 'removable');
  assert.deepEqual(results.oil_trough.allowedKinds, ['oil']);
  assert.equal(results.oil_trough.initialMass, 0);
  assert.equal(
    results.oil_trough.maxCapacityMg,
    Math.round(results.oil_trough.maxCapacityLiters * 850_000)
  );

  // Drain valve sealed vs open
  assert.equal(results.drain_valve.sealedClosedShell, true);
  assert.equal(results.drain_valve.openClosedShell, false);
  assert.ok(Array.isArray(results.drain_valve.openFirstLeakPoint));

  // Linked pools detect mutual connection and propagate breach detection to both pools
  assert.equal(results.linked_pools.sealedAllClosed, true);
  assert.deepEqual(results.linked_pools.sealedConnected, [
    'left_pool->[right_pool]',
    'right_pool->[left_pool]',
  ]);
  assert.deepEqual(results.linked_pools.breachedClassifications, [
    'dual_chamber:left_pool:leak',
    'dual_chamber:right_pool:leak',
  ]);

  // Wall breach records partial safe level before leak and refuses activation
  assert.equal(results.wall_breach.classification, 'leak');
  assert.equal(results.wall_breach.activatable, false);
  assert.equal(results.wall_breach.safeLevelsBeforeLeak, 1);

  // Topology negative guards catch non-zero initialMass, unclosed shell, missing upstream, zero rotor axis
  assert.equal(results.topology_negative_guards.ok, false);
  for (const code of [
    'NON_ZERO_INITIAL_MASS',
    'UNCLOSED_SHELL_ACTIVATION_FORBIDDEN',
    'MISSING_SOURCE_UPSTREAM',
    'ZERO_ROTOR_AXIS',
    'INVALID_ROTOR_INERTIA',
  ]) {
    assert.ok(results.topology_negative_guards.errorCodes.includes(code), `missing ${code}`);
  }
});

test('402B negative tamper test: mutating fixture payload MUST fail verification', () => {
  const fixture = JSON.parse(fs.readFileSync(FIXTURE_PATH, 'utf8'));
  const tampered = clone(fixture);
  tampered.results.oil_trough.maxCapacityMg += 1;

  const tmpPath = path.join(os.tmpdir(), `seed-402b-tamper-${process.pid}.json`);
  fs.writeFileSync(tmpPath, JSON.stringify(tampered), 'utf8');
  try {
    const loaded = JSON.parse(fs.readFileSync(tmpPath, 'utf8'));
    assert.throws(() => verifyFixtureObject(loaded), /sha256 mismatch/);
  } finally {
    fs.unlinkSync(tmpPath);
  }
});
