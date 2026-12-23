import assert from 'node:assert/strict';
import test from 'node:test';
import cage from '../data/characters/body_cage_8head_v1.json' with { type: 'json' };
import {
  applyHeroMotionSeams,
  auditHeroPose,
  bakeHeroMotionSeams,
  fitHeroOutfit,
  heroDrapeOffset,
  occupancyHash,
  solveHeroDrape,
} from '../src/avatar/hero/HeroFit.js';

const identity = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const cell = (x, y, z, bone = 'chest', region = 'CHEST', extra = {}) =>
  ({ x, y, z, bone, region, color: 0x684e34, material: 'fabric', ...extra });
const body = (voxels, raceTraits = []) => ({ cage, voxels, raceTraits });
const garment = (id, mountSlot, wearableParts, extra = {}) => ({
  id, rigSchema: 'voxel_v3_wearable', cageId: cage.id, mountSlot, layer: 2,
  occludesBodyRegions: [], wearableParts, ...extra,
});
const part = (bone, voxels) => ({ bone, voxels });

test('bind fitting preserves body and reports fractional body, clothing, and intra-piece conflicts', () => {
  const skin = cell(0, 100, 0, 'neck', 'NECK', { dy: 0.5 });
  const first = garment('first_layer', 'outer_top', [part('chest', [
    cell(0, 101, 0), cell(1, 101, 0), cell(1, 101, 0),
  ])]);
  const second = garment('second_layer', 'armor_chest', [part('chest', [cell(1, 101, 0), cell(2, 101, 0)])],
    { layer: 3 });
  const fitted = fitHeroOutfit(body([skin]), [second, first]);
  assert.equal(fitted.report.passed, false);
  assert.equal(fitted.report.bindBodyConflicts, 1);
  assert.equal(fitted.report.bindLayerConflicts, 1);
  assert.equal(fitted.report.bindSelfConflicts, 1);
  assert.equal(fitted.report.protectedRegionsIntact, true);
  assert.equal(fitted.report.retainedProtectedBodyCells, 1);
  assert.deepEqual(fitted.voxels.map(v => [v.x, v.garmentId]), [
    [0, undefined], [1, 'first_layer'], [2, 'second_layer'],
  ]);
  assert.equal(occupancyHash(fitted.voxels), occupancyHash(fitHeroOutfit(body([skin]), [first, second]).voxels));
});

test('a claimed complete region needs a closed same-bone shell and cannot erase protected anatomy', () => {
  const target = cell(0, 120, 0);
  const neck = cell(0, 154, 0, 'neck', 'NECK');
  const shell = [];
  for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) for (let z = -2; z <= 2; z++) {
    if ([x, y, z].some(axis => Math.abs(axis) === 2)) shell.push(cell(x, 120 + y, z));
  }
  const coat = garment('fully_enclosed_shell', 'outer_top', [part('chest', shell)], { occludesBodyRegions: ['CHEST'] });
  const fitted = fitHeroOutfit(body([target, neck]), [coat]);
  assert.equal(fitted.report.passed, true);
  assert.deepEqual(fitted.report.occludedRegions, ['CHEST']);
  assert.equal(fitted.report.occludedBodyCells, 1);
  assert.equal(fitted.voxels[0], neck);

  const axialCaps = shell.filter(v => [v.x, v.y - 120, v.z].filter(value => value !== 0).length === 1);
  const partial = fitHeroOutfit(body([target, neck]), [{ ...coat, wearableParts: [part('chest', axialCaps)] }]);
  assert.equal(partial.report.passed, false);
  assert.equal(partial.report.occludedBodyCells, 0);
  assert.deepEqual(partial.report.failedOcclusions, [{ garmentId: coat.id, region: 'CHEST' }]);
  assert.throws(() => fitHeroOutfit(body([target, neck]), [{ ...coat, occludesBodyRegions: ['NECK'] }]),
    { code: 'INVALID_HERO_DESCRIPTOR' });
});

test('socket fitting samples the scaled source grid and checks traits and exclusive slots', () => {
  const socket = cage.sockets.find(({ id }) => id === 'head.crown');
  const crown = garment('slotted_crown', 'crown', [part('head', [
    cell(5, 180, 1, 'head', 'HEAD'),
  ])], {
    exclusions: ['feline_ears'],
    fit: {
      socketId: socket.id,
      referenceHeightM: cage.heightM / 1.1,
      referencePositionM: socket.position.map(coordinate => coordinate / 1.1),
    },
  });
  assert.throws(() => fitHeroOutfit(body([], ['feline_ears']), [crown]), { code: 'INCOMPATIBLE_TRAIT' });
  const fitted = fitHeroOutfit(body([], ['feline_ears']), [{ ...crown, accommodations: ['feline_ears'] }]);
  assert.equal(fitted.report.passed, true);
  assert.equal(fitted.report.socketScales[0].scale, 1.1);
  assert.deepEqual(fitted.voxels.map(({ x, y, z }) => [x, y, z]), [[5, 198, 1], [6, 198, 1]]);
  assert.throws(() => fitHeroOutfit(body([]), [crown, { ...crown, id: 'other_hat', mountSlot: 'hat' }]),
    { code: 'EXCLUSIVE_SLOT' });
});

test('posed separating axes report intersections that were absent in the bind', () => {
  const worn = garment('moving_sleeve', 'outer_top', [part('upperArm.L', [
    cell(2, 120, 0, 'upperArm.L', 'UPPER_ARM_L'),
  ])]);
  const fitted = fitHeroOutfit(body([cell(0, 120, 0)]), [worn]);
  assert.equal(auditHeroPose(fitted).passed, true);
  const sleeve = [...identity];
  sleeve[12] = -0.015;
  const report = auditHeroPose(fitted, { chest: identity, 'upperArm.L': sleeve });
  assert.equal(report.passed, false);
  assert.equal(report.bodyIntersections, 1);
  assert.equal(report.visibleBodyIntersections, 1);
  assert.ok(Math.abs(report.maxPenetrationM - 0.005) < 1e-9);
});

test('cape bends rearward, fixes its top edge, and measures the cleared body projection', () => {
  const cloth = (x, y) => cell(x, y, -7, 'chest', 'BACK', { cloth: true });
  const cape = garment('rear_cape', 'cape', [part('chest', [cloth(0, 135), cloth(1, 135), cloth(0, 130), cloth(0, 125)])], {
    layer: 4, clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
  });
  const fitted = fitHeroOutfit(body([cell(0, 130, -6)]), [cape]);
  const panels = solveHeroDrape(fitted);
  const panel = panels.rear_cape;
  assert.ok(panel.travelM > 0);
  assert.equal(heroDrapeOffset(panel, panel.pinYM), 0);
  assert.equal(heroDrapeOffset(panel, panel.hemYM), panel.travelM);
  assert.ok(Math.abs(panel.measuredMinClearanceM - 0.025) < 1e-9);
  const report = auditHeroPose(fitted, undefined, { drape: panels });
  assert.equal(report.passed, true);
  assert.equal(report.clothIntersections, 0);

  const loose = fitHeroOutfit(body([cell(0, 130, -1)]), [cape]);
  const thigh = [...identity];
  thigh[6] = 0.4;
  const traveling = solveHeroDrape(loose, { chest: identity, 'thigh.L': thigh }).rear_cape;
  assert.equal(traveling.requiredTravelM, 0);
  assert.ok(Math.abs(traveling.travelM - 0.01) < 1e-9);
  assert.equal(heroDrapeOffset(traveling, traveling.pinYM), 0);
});

test('authoring sweeps rebind touching joint cells and preserve the exact body across the bake', () => {
  const source = body([cell(0, 120, 0)]);
  const worn = garment('jointed_shell', 'outer_top', [
    part('chest', [cell(6, 120, 0)]),
    part('upperArm.L', [cell(2, 120, 0, 'upperArm.L', 'UPPER_ARM_L')]),
  ]);
  const translated = [...identity];
  translated[12] = -0.015;
  const poses = [{ id: 'move', matrices: { chest: identity, 'upperArm.L': translated } }];
  const baked = bakeHeroMotionSeams(source, [worn], poses);
  assert.equal(baked.before[0].bodyIntersections, 1);
  assert.equal(baked.after[0].passed, true);
  assert.deepEqual(baked.corrections.jointed_shell, [[2, 120, 0, 'chest', 'CHEST']]);
  const applied = applyHeroMotionSeams([worn], baked.corrections);
  const fitted = fitHeroOutfit(source, applied);
  assert.equal(fitted.report.fittedGarmentCells, 2);
  assert.equal(fitted.voxels[0], source.voxels[0]);
  assert.equal(auditHeroPose(fitted, poses[0].matrices).passed, true);
});

test('seam trim clears its detached fragment but preserves separate authored detail', () => {
  const worn = garment('sleeve_edge', 'outer_top', [part('upperArm.L',
    [2, 3, 6, 7, 9].map(x => cell(x, 120, 0, 'upperArm.L', 'UPPER_ARM_L')))]);
  const translated = [...identity];
  translated[12] = -0.015;
  const { corrections, after } = bakeHeroMotionSeams(body([cell(0, 120, 0)]), [worn], [{
    id: 'move', matrices: { chest: identity, 'upperArm.L': translated },
  }]);
  assert.deepEqual(corrections.sleeve_edge, [[2, 120, 0, null, null], [3, 120, 0, null, null]]);
  assert.deepEqual(applyHeroMotionSeams([worn], corrections)[0].wearableParts[0].voxels.map(v => v.x), [6, 7, 9]);
  assert.equal(after[0].passed, true);
});
