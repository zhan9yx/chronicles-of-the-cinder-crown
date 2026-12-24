import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HERO_CAGE } from '../src/avatar/hero/HeroBody.js';
import { fitHeroOutfit } from '../src/avatar/hero/HeroFit.js';
import { discoverWearableCatalog } from '../scripts/export/lib/wardrobe-catalog.mjs';
import { checkCompatibility, inspectWearableDescriptor } from '../scripts/export/wardrobe/compile-wardrobe-index.mjs';
import { duplicateBindCells, findBodyProximity, indexAnatomyGrid, measureNeutralOverlap }
  from '../scripts/export/wardrobe/bind-fit.mjs';

const index = JSON.parse(readFileSync(new URL('../godot/data/wardrobe_index_v1.json', import.meta.url), 'utf8'));

function fixtureBody(coordinates, origin = [2, 0, 2]) {
  const size = 6;
  const cells = new Uint32Array(size ** 3);
  for (const [x, y, z] of coordinates) {
    cells[x + origin[0] + (z + origin[2]) * size + (y + origin[1]) * size ** 2] = 0x01010101;
  }
  return indexAnatomyGrid({ dimX: size, dimY: size, dimZ: size, voxelSizeMeters: 0.01, cells }, origin);
}

test('neutral bind measurement uses filled cubes and preserves phase and contact boundaries', () => {
  const body = fixtureBody([[0, 1, 0], [0, 2, 0], [-1, 0, 0]]);
  const garment = [{ x: 0, y: 0, dy: 0.25, z: 0 }, { x: 0, y: 2, dy: 0.5, z: 0 },
    { x: 0, y: 0, z: 0 }, { x: -1, y: -1, z: 0 }];
  assert.deepEqual(measureNeutralOverlap(garment, body), {
    sampleCount: 4, overlapCells: 2, belowSoleCells: 1, maxPenetrationM: 0.005,
    firstOverlap: { garment: [0, 0.25, 0], body: [0, 1, 0] },
  });
  assert.equal(duplicateBindCells([{ x: 0, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }]), 0);
  assert.equal(duplicateBindCells([{ x: 0, y: 0, dy: 0.25, z: 0 }, { x: 0, y: 1, z: 0 }]), 1);
  assert.equal(findBodyProximity([{ x: 2, y: 1, z: 0 }], body, 0.01)?.gapM, 0.01);
  assert.equal(findBodyProximity([{ x: 2, y: 1, z: 0 }], body, 0.009), null);
});

test('declared socket adaptation uses the real fitter while raw penetration fails', () => {
  const originCell = { x: 0, y: 166, z: 0, bone: 'head', region: 'HEAD', color: 0x999999, material: 'fabric' };
  const wearable = {
    id: 'wardrobe_test_fit', rigSchema: 'voxel_v3_wearable', cageId: HERO_CAGE.id, voxelSizeMeters: 0.01,
    hostSlot: 'face_accessory', mountSlot: 'mask', layer: 2, occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels: [originCell] }],
  };
  const socket = HERO_CAGE.sockets.find(entry => entry.id === 'head.face');
  const socketPosition = [socket.position[0] + 0.02, ...socket.position.slice(1)];
  const target = { ...HERO_CAGE, sockets: HERO_CAGE.sockets.map(entry =>
    entry.id === socket.id ? { ...entry, position: socketPosition } : entry) };
  const race = {
    record: { id: 'fixture', anatomicalTraits: [] },
    anatomy: fixtureBody([[0, 166, 0]], [2, -164, 2]),
    bones: { head: {} }, boneVolumes: new Map([['head', { min: [-1, 164, -1], max: [1, 168, 1] }]]),
    socketCage: target,
  };
  const item = descriptor => {
    const { issues, bones, cells } = inspectWearableDescriptor(descriptor, wearable.id);
    assert.deepEqual(issues, []);
    return { record: { schema: { status: 'passed' } }, descriptor, bones, cells };
  };
  const noAdaptation = checkCompatibility(item(wearable), race);
  assert.equal(noAdaptation.status, 'incompatible_anatomy');
  assert.equal(noAdaptation.neutral.maxPenetrationM, 0.01);
  assert.equal(noAdaptation.neutral.overlapCells,
    fitHeroOutfit({ cage: target, voxels: [originCell] }, [wearable]).report.bindBodyConflicts);

  const adapted = { ...wearable, fit: { socketId: socket.id, referencePositionM: socket.position,
    referenceHeightM: HERO_CAGE.heightM } };
  const fit = checkCompatibility(item(adapted), race);
  assert.equal(fit.status, 'adapted_fit');
  assert.equal(fit.evidence, 'socket_resampled_neutral_voxels');
  assert.equal(fit.neutral.overlapCells, 0);
  assert.equal(fit.proximity.nearBoneSegments, 1);
  assert.equal(fit.proximity.maxWitnessGapM, 0.01);
  const absentSocket = checkCompatibility(item(adapted), { ...race, socketCage: { ...target, sockets: [] } });
  assert.equal(absentSocket.status, 'unverified');
  assert.equal(absentSocket.neutral.overlapCells, 1);
});

test('the checked-in index covers the actual live catalog and every standalone race', async () => {
  const sources = await discoverWearableCatalog();
  assert.deepEqual(index.wearables.map(item => item.id), sources.map(source => source.entryId));
  assert.equal(new Set(index.races.map(race => race.standalone.occupancySha256)).size, 17);
  assert.equal(index.summary.standaloneBuilds, 17);
  assert.equal(index.summary.wearableBuilds, 287);
  assert.equal(index.summary.garments, 271);
  assert.equal(index.summary.hair, 16);
  assert.equal(index.summary.measuredPairs, 4879);

  const statusCounts = Object.fromEntries(Object.keys(index.summary.byStatus).map(status => [status, 0]));
  for (const item of index.wearables) {
    assert.deepEqual(item.compatibility.map(row => row.raceId), index.races.map(race => race.id));
    assert.ok(item.build.voxelCount > 0, item.id);
    assert.match(item.build.descriptorSha256, /^[a-f0-9]{64}$/);
    for (const row of item.compatibility) {
      assert.equal(row.neutral.sampleCount, item.build.voxelCount);
      statusCounts[row.status]++;
      if (row.status === 'native_fit') {
        assert.equal(item.schema.status, 'passed');
        assert.equal(row.neutral.overlapCells, 0);
        assert.equal(row.neutral.belowSoleCells, 0);
        assert.equal(row.proximity.boneSegments, row.proximity.nearBoneSegments);
      }
    }
  }
  assert.deepEqual(statusCounts, index.summary.byStatus);
  assert.equal(index.summary.wearablesWithDeclaredSocketFit, 0);
  assert.equal(statusCounts.adapted_fit, 0);
  assert.ok(statusCounts.native_fit > 0);
});

test('saltcrust failure is visible for every body and species-split cases retain their exact IDs', () => {
  const saltcrust = index.wearables.find(item => item.id === 'c11_mhg_saltcrust_seahunter_waistguard');
  assert.equal(saltcrust.schema.pending.owner, 'cloud');
  assert.deepEqual(saltcrust.schema.issues.filter(issue => issue.code === 'MOUNT_BONE_BINDING').map(issue => issue.message),
    ['invalid belt binding thigh.L', 'invalid belt binding thigh.R']);
  assert.ok(saltcrust.schema.issues.some(issue => issue.code === 'HERO_DESCRIPTOR' && /mismatch for pelvis/.test(issue.message)));
  assert.ok(saltcrust.compatibility.every(row => row.status === 'schema_failed' && row.neutral.sampleCount > 0));

  const split = index.races.filter(race => race.profileModularity === 'needs_sculpt_split');
  assert.deepEqual(split.map(race => race.id), [
    'c2_rc_race_dawn_aasimar',
    'c2_rc_race_cinder_tiefling',
    'c2_rc_race_ancient_dragonborn',
    'c2_rc_race_astral_bladekin',
    'c2_rc_race_sporelight_myconid_kin',
  ]);
  for (const race of split) {
    assert.equal(race.standalone.status, 'built');
    assert.equal(race.sculptSplit.status, 'parity_unverified');
    assert.equal(race.sculptSplit.strictAdapterCode, 'SPECIES_SCULPT_SPLIT_REQUIRED');
    assert.ok(race.sculptSplit.adapterRequiredSpeciesParts.length >= 1);
    assert.ok(race.sculptSplit.profileMissingParts.length >= 1);
    assert.ok(index.wearables.every(item =>
      !['native_fit', 'adapted_fit'].includes(item.compatibility.find(row => row.raceId === race.id).status)));
  }
});
