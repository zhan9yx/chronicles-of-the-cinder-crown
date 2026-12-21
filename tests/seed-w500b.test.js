import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import {
  SPIKE_ASSETS,
  auditContainerWatertightness,
  exportSingleAsset,
  extractFluidDescriptors,
} from '../scripts/export/export-assets.mjs';

function makeBoxGrid(dimX, dimY, dimZ, solidPredicate, voxelSizeMeters = 0.1) {
  const packedCells = new Uint16Array(dimX * dimY * dimZ);
  const strideY = dimX * dimZ;
  for (let y = 0; y < dimY; y += 1) {
    for (let z = 0; z < dimZ; z += 1) {
      for (let x = 0; x < dimX; x += 1) {
        if (solidPredicate(x, y, z)) {
          packedCells[y * strideY + z * dimX + x] = 1;
        }
      }
    }
  }
  return { dimX, dimY, dimZ, voxelSizeMeters, packedCells };
}

test('extractFluidDescriptors prioritizes native fluidContainers, fluidSources, and hydroRotors over legacy fields', () => {
  const handle = {
    fluidContainers: [
      {
        id: 'native_atrium_pool',
        closedShell: true,
        initialMass: 0,
        capacityL: 480,
        spillRimY: 0.75,
        allowedKinds: ['water'],
        ports: [
          {
            id: 'native_atrium_pool_open_top',
            kind: 'open_top',
            localPos: { x: 0, y: 0.75, z: 0 },
            normal: { x: 0, y: 1, z: 0 },
            radiusM: 0.5,
          },
        ],
      },
      {
        id: 'native_forge_oil_basin',
        closedShell: true,
        initialMass: 0,
        capacityL: 120,
        spillRimY: 0.6,
        allowedKinds: ['oil'],
        ports: [
          {
            id: 'native_forge_oil_open_top',
            kind: 'open_top',
            localPos: { x: 1.2, y: 0.6, z: 0 },
            normal: { x: 0, y: 1, z: 0 },
            radiusM: 0.3,
          },
        ],
      },
    ],
    fluidSources: [
      {
        id: 'native_fountain_jet',
        kind: 'fountain_jet',
        flowRateLs: 3.2,
        localPos: { x: 0, y: 1.1, z: 0 },
        normal: { x: 0, y: -1, z: 0 },
      },
    ],
    hydroRotors: [
      {
        id: 'mill_undershot_wheel',
        axis: [0, 0, 1],
        radiusM: 1.4,
        ratedFlowLs: 12,
      },
    ],
    // Legacy fields present simultaneously must NOT duplicate or override native sidecars
    waterLayout: {
      pools: [{ id: 'legacy_pool_should_be_ignored', levelY: 0.5, rimY: 0.7 }],
      flows: [{ id: 'legacy_flow_should_be_ignored', kind: 'cascade', source: [0, 1, 0] }],
    },
    waterFeatures: [
      { id: 'legacy_surface_ignored', kind: 'surface', position: [0, 0.5, 0], size: [1, 1] },
      { id: 'legacy_jet_ignored', kind: 'jet', position: [0, 1, 0] },
    ],
  };

  const result = extractFluidDescriptors(handle, null, null);
  assert.equal(result.fluidContainers.length, 2);
  assert.equal(result.fluidContainers[0].id, 'native_atrium_pool');
  assert.equal(result.fluidContainers[0].fluidKind, 'water');
  assert.equal(result.fluidContainers[0].closedShell, true);
  assert.equal(result.fluidContainers[0].initialMass, 0);
  assert.equal(result.fluidContainers[0].initialVolumeLiters, 0);
  assert.equal(result.fluidContainers[0].sourceSchema, 'native_fluidContainers');
  assert.deepEqual(result.fluidContainers[0].centerMeters, [0, 0.75, 0]);

  assert.equal(result.fluidContainers[1].id, 'native_forge_oil_basin');
  assert.equal(result.fluidContainers[1].fluidKind, 'oil');
  assert.equal(result.fluidContainers[1].initialVolumeLiters, 0);

  assert.equal(result.fluidSources.length, 1);
  assert.equal(result.fluidSources[0].id, 'native_fountain_jet');
  assert.equal(result.fluidSources[0].flowRateLs, 3.2);
  assert.deepEqual(result.fluidSources[0].position, [0, 1.1, 0]);
  assert.equal(result.fluidSources[0].sourceSchema, 'native_fluidSources');

  assert.equal(result.hydroRotors.length, 1);
  assert.equal(result.hydroRotors[0].id, 'mill_undershot_wheel');
  assert.equal(result.hydroRotors[0].sourceSchema, 'native_hydroRotors');
});

test('extractFluidDescriptors reads native sidecars from entry when handle omits them', () => {
  const entry = {
    fluidContainers: [
      {
        id: 'entry_level_cistern',
        closedShell: true,
        initialMass: 0,
        capacityL: 950,
        spillRimY: 1.2,
        allowedKinds: ['water'],
      },
    ],
    fluidSources: [
      {
        id: 'entry_rain_inlet',
        kind: 'inlet',
        localPos: { x: 0, y: 1.4, z: 0 },
      },
    ],
    hydroRotors: [
      {
        id: 'entry_turbine',
        axis: [1, 0, 0],
        radiusM: 0.8,
      },
    ],
  };

  const result = extractFluidDescriptors({}, null, entry);
  assert.equal(result.fluidContainers.length, 1);
  assert.equal(result.fluidContainers[0].id, 'entry_level_cistern');
  assert.equal(result.fluidContainers[0].initialVolumeLiters, 0);
  assert.equal(result.fluidContainers[0].closedShell, true);
  assert.equal(result.fluidSources.length, 1);
  assert.equal(result.fluidSources[0].id, 'entry_rain_inlet');
  assert.equal(result.hydroRotors.length, 1);
  assert.equal(result.hydroRotors[0].id, 'entry_turbine');
});

test('extractFluidDescriptors falls back cleanly to legacy schemas when native sidecars are absent', () => {
  // 1. waterLayout v2 fallback
  const layoutRes = extractFluidDescriptors(
    {
      waterLayout: {
        pools: [{ id: 'legacy_courtyard_pool', levelY: 0.4, bottomY: 0.1, rimY: 0.55, outlineXZ: [[-1, -1], [1, -1], [1, 1], [-1, 1]] }],
        flows: [{ id: 'legacy_cascade', kind: 'cascade', source: [0, 1.5, 0], receiver: 'legacy_courtyard_pool' }],
      },
    },
    null,
    null
  );
  assert.equal(layoutRes.fluidContainers.length, 1);
  assert.equal(layoutRes.fluidContainers[0].sourceSchema, 'waterLayout_v2');
  assert.equal(layoutRes.fluidContainers[0].initialVolumeLiters, 0);
  assert.equal(layoutRes.fluidSources.length, 1);
  assert.equal(layoutRes.fluidSources[0].sourceSchema, 'waterLayout_v2');

  // 2. interiorMeta.waterCavities fallback
  const cavityRes = extractFluidDescriptors(
    {
      interiorMeta: {
        waterCavities: [
          {
            id: 'legacy_magma_channel',
            kind: 'magma_trough',
            bedYMeters: 0.2,
            rimYMeters: 0.65,
            boundsVoxels: { x0: 2, x1: 8, y0: 2, y1: 6, z0: 2, z1: 8 },
          },
        ],
      },
    },
    null,
    null
  );
  assert.equal(cavityRes.fluidContainers.length, 1);
  assert.equal(cavityRes.fluidContainers[0].fluidKind, 'magma');
  assert.equal(cavityRes.fluidContainers[0].sourceSchema, 'waterCavities');
  assert.equal(cavityRes.fluidContainers[0].initialVolumeLiters, 0);

  // 3. spec.waterBasin fallback
  const basinRes = extractFluidDescriptors(
    {
      spec: {
        waterBasin: {
          id: 'legacy_oil_trough',
          kind: 'quenching_oil',
          floorY: 0.2,
          rimY: 0.7,
          boundsVoxels: { x0: 2, x1: 8, y0: 2, y1: 7, z0: 2, z1: 8 },
        },
      },
    },
    null,
    null
  );
  assert.equal(basinRes.fluidContainers.length, 1);
  assert.equal(basinRes.fluidContainers[0].fluidKind, 'oil');
  assert.equal(basinRes.fluidContainers[0].sourceSchema, 'waterBasin');
  assert.equal(basinRes.fluidContainers[0].initialVolumeLiters, 0);

  // 4. waterFeatures fallback
  const featRes = extractFluidDescriptors(
    {
      waterFeatures: [
        { id: 'legacy_basin_surface', kind: 'surface', position: [0, 0.5, 0], size: [1.0, 1.0] },
        { id: 'legacy_spout', kind: 'jet', position: [0, 1.2, 0] },
      ],
    },
    null,
    null
  );
  assert.equal(featRes.fluidContainers.length, 1);
  assert.equal(featRes.fluidContainers[0].sourceSchema, 'waterFeatures_surface');
  assert.equal(featRes.fluidContainers[0].initialVolumeLiters, 0);
  assert.equal(featRes.fluidSources.length, 1);
  assert.equal(featRes.fluidSources[0].sourceSchema, 'waterFeatures');
});

test('auditContainerWatertightness validates watertight cavity and reports firstLeakVoxel on synthetic leaky cavity', () => {
  // 12x10x12 grid with a hollow stone tub at x:[2..9], y:[1..6], z:[2..9]
  const isTubWall = (x, y, z) => {
    if (x < 2 || x > 9 || z < 2 || z > 9 || y < 1 || y > 6) return false;
    return y === 1 || x === 2 || x === 9 || z === 2 || z === 9;
  };
  const sealedGrid = makeBoxGrid(12, 10, 12, isTubWall);
  const container = {
    id: 'synthetic_basin',
    fluidKind: 'water',
    closedShell: true,
    initialVolumeLiters: 0,
    boundsVoxels: { x0: 3, x1: 8, y0: 2, y1: 6, z0: 3, z1: 8 },
    sourceSchema: 'native_fluidContainers',
  };

  const sealedAudit = auditContainerWatertightness(sealedGrid, container, null);
  assert.equal(sealedAudit.watertight, true);
  assert.equal(sealedAudit.firstLeakVoxel, null);
  assert.ok(sealedAudit.cavityEmptyVoxels > 0);

  // Punch a 1-voxel leak hole in the east wall at (9, 3, 5)
  const leakyGrid = makeBoxGrid(
    12,
    10,
    12,
    (x, y, z) => isTubWall(x, y, z) && !(x === 9 && y === 3 && z === 5)
  );
  const leakyAudit = auditContainerWatertightness(leakyGrid, container, null);
  assert.equal(leakyAudit.watertight, false);
  assert.ok(Array.isArray(leakyAudit.firstLeakVoxel) && leakyAudit.firstLeakVoxel.length === 3);

  // Native container explicitly marked closedShell: false also fails watertightness on leaky grid
  const unclosedAudit = auditContainerWatertightness(
    leakyGrid,
    {
      id: 'unclosed_native',
      closedShell: false,
      initialVolumeLiters: 0,
      centerMeters: [0, 0.35, 0],
      rimY: 0.6,
      sourceSchema: 'native_fluidContainers',
    },
    null
  );
  assert.equal(unclosedAudit.watertight, false);
  assert.ok(Array.isArray(unclosedAudit.firstLeakVoxel) && unclosedAudit.firstLeakVoxel.length === 3);
});

test('exportSingleAsset extracts native fluidContainers and fluidSources for c9_blp_fountain_atrium_courtyard', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-w500b-fountain-'));
  try {
    const spikeFountain = SPIKE_ASSETS.find((a) => a.entryId === 'c9_blp_fountain_atrium_courtyard');
    assert.ok(spikeFountain, 'c9_blp_fountain_atrium_courtyard must be listed in SPIKE_ASSETS');
    assert.ok(
      spikeFountain.modulePath.endsWith('p4b_fountain_atrium_courtyard.js'),
      `Expected migrated p4b modulePath, got ${spikeFountain.modulePath}`
    );

    const res = await exportSingleAsset(spikeFountain, { outDir: tmpDir, skipCvox: true });
    assert.ok(res.meta.fluidContainers.length >= 2, `Expected >=2 fluidContainers, got ${res.meta.fluidContainers.length}`);
    assert.ok(res.meta.fluidSources.length >= 1, `Expected >=1 fluidSources, got ${res.meta.fluidSources.length}`);

    for (const fc of res.meta.fluidContainers) {
      assert.equal(fc.sourceSchema, 'native_fluidContainers');
      assert.equal(fc.closedShell, true);
      assert.equal(fc.initialMass, 0);
      assert.equal(fc.initialVolumeLiters, 0);
      assert.equal(fc.watertight, true);
      assert.equal(fc.firstLeakVoxel, null);
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
