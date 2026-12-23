import test from 'node:test';
import assert from 'node:assert/strict';
import cage from '../data/characters/body_cage_8head_v1.json' with { type: 'json' };
import schema from '../data/characters/hero_wearable.schema.json' with { type: 'json' };
import slots from '../data/characters/slot_mapping.json' with { type: 'json' };
import { assertHeroDescriptor, validateHeroDescriptor } from '../src/avatar/hero/HeroDescriptor.js';
import { buildHeroBody } from '../src/avatar/hero/HeroBody.js';
import { buildHeroOutfit } from '../src/avatar/hero/HeroOutfits.js';
import { checkHeroWearable } from '../scripts/engineering/check-hero-wearable.mjs';

function piece() {
  return {
    id: 'test.crown', rigSchema: 'voxel_v3_wearable', cageId: cage.id,
    mountSlot: 'crown', layer: 2, occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels: [
      { x: 0, y: 181, z: 0, color: 0x996633, material: 'brass', bone: 'head', region: 'HEAD' },
    ] }],
  };
}

function panel() {
  const voxels = [139, 140].flatMap(y => [-1, 0].map(x => ({
    x, y, z: -18, color: 0xb7242a, material: 'fabric', bone: 'chest', region: 'BACK', cloth: true,
  })));
  return {
    ...piece(), id: 'test.cape', mountSlot: 'cape', layer: 4,
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 }, wearableParts: [{ bone: 'chest', voxels }],
  };
}

test('hero slots and masks track the actual cage and slot registry, with one explicit paired-foot extension', () => {
  assert.deepEqual(new Set(schema.properties.mountSlot.enum), new Set([...Object.keys(slots.mountSlots), 'footwear']));
  assert.deepEqual(new Set(schema.$defs.voxel.properties.region.enum), new Set(cage.bodyRegions));
  assert.deepEqual(new Set(schema.properties.occludesBodyRegions.items.enum),
    new Set(cage.bodyRegions.filter(r => !cage.protectedRegions.includes(r))));
  const item = piece();
  assert.equal(assertHeroDescriptor(item), item);
  for (const change of [
    { mountSlots: ['crown'] }, { mountSlot: ['crown'] }, { mountSlot: 'headwear_hat' },
    { hostSlot: 'lower_outfit' }, { layer: '2' }, { layer: 0 }, { layer: 4 }, { layer: 5 },
    { rigSchema: 'avatar20_face5_v2' }, { cageId: 'standard' }, { voxelSizeMeters: 0.02 },
    { wearableParts: [] }, { wearableParts: { head: [] } }, { wearableParts: [{ bone: 'head', voxels: [] }] },
    { displayStand: true }, { mode: 'exhibit' }, { occludesBodyRegions: ['CHEST', 'CHEST'] },
  ]) assert.throws(() => assertHeroDescriptor({ ...item, ...change }), { code: 'INVALID_HERO_DESCRIPTOR' });
  for (const region of [...cage.protectedRegions, 'INNER_SHELL', 'NECKLINE', 'SEAM_WRIST', 'head']) {
    assert.throws(() => assertHeroDescriptor({ ...item, occludesBodyRegions: [region] }), /protected/);
  }
});

test('bone segments carry real cells on the canonical grid and semantic palette', () => {
  for (const change of [
    { bone: 'head.L' }, { region: 'HAND_L' }, { x: 0.1 }, { y: NaN }, { dy: 1 },
    { color: 0x1000000 }, { material: 'unknown_solid' }, { material: 'skin_living' }, { material: 'fake' },
    { isDisplayStand: true }, { cloth: true }, { cloth: 'true' },
  ]) {
    const item = piece();
    Object.assign(item.wearableParts[0].voxels[0], change);
    assert.equal(validateHeroDescriptor(item).ok, false, JSON.stringify(change));
  }
  const duplicate = piece();
  duplicate.wearableParts.push(duplicate.wearableParts[0]);
  assert.throws(() => assertHeroDescriptor(duplicate), /distinct/);
  const missing = { ...cage, bones: cage.bones.filter(b => b.id !== 'head') };
  assert.throws(() => assertHeroDescriptor(piece(), missing), /head/);
});

test('socket fitting rejects missing anchors, non-finite positions and unbounded scale before resampling', () => {
  const fit = { socketId: 'head.crown', referencePositionM: [0, 1.79, 0], referenceHeightM: 1.79 };
  for (const scale of [0.88, 1, 1.14]) {
    assertHeroDescriptor({ ...piece(), fit: { ...fit, referenceHeightM: cage.heightM / scale } });
  }
  for (const change of [
    { socketId: 'unknown' }, { referencePositionM: [0, NaN, 0] }, { referenceHeightM: 0 },
    { referenceHeightM: 0.001 }, { referenceHeightM: 3 },
  ]) assert.throws(() => assertHeroDescriptor({ ...piece(), fit: { ...fit, ...change } }), /fit/);
});

test('a cape requires real moving cells on the back below a pinned top edge', () => {
  assertHeroDescriptor(panel());
  for (const mutate of [
    g => delete g.clothPanel,
    g => { g.clothPanel.pinnedEdge = 'bottom'; },
    g => { g.clothPanel.minClearanceM = 0; },
    g => { g.wearableParts[0].voxels[0].z = 12; },
    g => { g.wearableParts[0].voxels[0].region = 'CHEST'; },
    g => g.wearableParts[0].voxels.splice(2),
    g => g.wearableParts[0].voxels.forEach(v => { v.cloth = false; }),
  ]) {
    const item = panel();
    mutate(item);
    assert.equal(validateHeroDescriptor(item).ok, false);
  }
});

test('machine gate measures the real crown in four poses and rejects a disguised display stand and front cape wall', () => {
  const body = buildHeroBody();
  const items = buildHeroOutfit('lion', body);
  const crown = items.find(g => g.mountSlot === 'crown');
  const result = checkHeroWearable(crown, { body });
  assert.equal(result.ok, true, result.errors.join(', '));
  assert.deepEqual(Object.keys(result.poses), ['neutral', 'raise', 'step', 'stride']);
  assert.ok(Object.values(result.poses).every(p => p.passed));
  assert.ok(result.measurements.vertexCount > 0);
  assert.equal(result.measurements.voxelCount, crown.wearableParts[0].voxels.length);
  assert.equal(result.measurements.materials.reduce((n, m) => n + m.voxelCount, 0), result.measurements.voxelCount);
  const crownCells = crown.wearableParts[0].voxels;
  crownCells.push({ ...crownCells[0], x: 0, y: 0, z: 0, material: 'timber' });
  assert.match(checkHeroWearable(crown, { body }).errors.join(), /pedestal/);

  const cape = items.find(g => g.mountSlot === 'cape');
  const cells = cape.wearableParts.find(part => part.bone === 'chest').voxels;
  const closure = { ...cells[0], cloth: false, region: 'CHEST', color: 0xad1313, z: 20 };
  for (let x = -18; x <= 18; x++) cells.push({ ...closure, x, y: 113 });
  assert.match(checkHeroWearable(cape, { body }).errors.join(), /open front/);
});
