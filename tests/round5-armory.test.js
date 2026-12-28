import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { readArmoryGeometry } from '../scripts/export/round5-armory-geometry.mjs';
import { WAVE26_PACKS } from '../scripts/export/sync-wave2-6-armory.mjs';

const read = (file) => JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'));
const armory = read('../godot/data/armory_v1.json');
const records = read('../godot/data/full_catalog_registry.json').entries.filter(({ category }) => category === 'weapon_tool');
const expansionRecords = WAVE26_PACKS.flatMap(({ packId, entries }) =>
  entries.map(({ id }) => ({ id, packId }))
);
const baselineIds = new Set(records.map(({ id }) => id));
const expansionIds = new Set(expansionRecords.map(({ id }) => id));
const { combatSets } = read('../data/motion_library/v2/combat_sets.json');
const bakeDir = fileURLToPath(new URL('../godot/assets/catalog/', import.meta.url));
const hasBake = records.some(({ id }) => [
  path.join(bakeDir, `${id}.cvox`), path.join(bakeDir, 'cvox', `${id}.cvox`),
].some(existsSync));
const geometryOptions = { skip: hasBake ? false : 'Local catalog GLB/CVOX assets are absent' };
const eps = 0.000002;
const diff = (a, b) => a.map((n, i) => n - b[i]);
const dot = (a, b) => a.reduce((sum, n, i) => sum + n * b[i], 0);

function assertVector(vector, name) {
  assert.equal(vector.length, 3, name);
  assert.ok(vector.every(Number.isFinite), name);
}

function assertFrame(axis, face, id) {
  assertVector(axis, id);
  assertVector(face, id);
  assert.ok(Math.abs(Math.hypot(...axis) - 1) < eps, id);
  assert.ok(Math.abs(Math.hypot(...face) - 1) < eps, id);
  assert.ok(Math.abs(dot(axis, face)) < eps, id);
}

function assertSolid(geometry, point, label) {
  const halfVoxel = geometry.unit / 2 + eps;
  assert.ok(geometry.occupied.some((cell) => point.every((n, i) => Math.abs(n - cell.point[i]) <= halfVoxel)), label);
}

test('armory preserves all 190 baseline weapon_tool registry IDs plus synced Wave 2-12 expansion entries', () => {
  assert.equal(armory.schemaVersion, 1);
  assert.equal(armory.coordinateSpace, 'gltf_local_meters');
  assert.equal(records.length, 190);
  const expectedExpansionCount = WAVE26_PACKS.reduce((sum, pack) => sum + pack.entries.length, 0);
  assert.equal(expansionRecords.length, expectedExpansionCount);
  assert.ok(expansionRecords.length >= 92, `Expected >= 92 synced expansion entries, got ${expansionRecords.length}`);
  for (const { id } of expansionRecords) {
    assert.equal(baselineIds.has(id), false, `Expansion ID collides with baseline registry: ${id}`);
  }
  const allExpected = [...records, ...expansionRecords];
  assert.equal(armory.count, allExpected.length);
  assert.deepEqual(Object.keys(armory.entries), allExpected.map(({ id }) => id).sort());
  for (const { id, packId } of allExpected) {
    const profile = armory.entries[id];
    assert.equal(profile.id, id);
    assert.equal(profile.pack_id, packId, id);
    assert.equal(profile.glb_path, `res://assets/catalog/${id}.glb`, id);
    assert.ok(profile.label.trim(), id);
  }
});

test('instruments and artisan tools have no combat set, and conflicting IDs follow the active sculpt', () => {
  const profiles = Object.values(armory.entries);
  const baselineProfiles = profiles.filter(({ id }) => baselineIds.has(id));
  const expansionProfiles = profiles.filter(({ id }) => expansionIds.has(id));
  const setIds = new Set(combatSets.map(({ setId }) => setId));
  const baselineInstruments = baselineProfiles.filter(({ kind }) => kind === 'instrument').length;
  const baselineTools = baselineProfiles.filter(({ kind }) => kind === 'tool').length;
  const expansionInstruments = expansionProfiles.filter(({ kind }) => kind === 'instrument').length;
  const expansionTools = expansionProfiles.filter(({ kind }) => kind === 'tool').length;
  assert.equal(baselineInstruments, 46);
  assert.equal(baselineTools, 12);
  assert.ok(expansionInstruments >= 9, `Expected >= 9 expansion instruments, got ${expansionInstruments}`);
  assert.ok(expansionTools >= 6, `Expected >= 6 expansion tools, got ${expansionTools}`);
  assert.equal(profiles.filter(({ kind }) => kind === 'instrument').length, baselineInstruments + expansionInstruments);
  assert.equal(profiles.filter(({ kind }) => kind === 'tool').length, baselineTools + expansionTools);
  for (const { id, kind, combat_set: set } of profiles) {
    if (kind === 'instrument' || kind === 'tool') assert.equal(set, '', id);
    else assert.ok(setIds.has(set), id);
  }
  const cases = [
    ['c11_col_ironthorn_oxhorn_bugle', 'instrument', ''],
    ['c2_wep_tool_dungeon_chef_butcher_cleaver', 'tool', ''],
    ['c2_wep_tool_blast_furnace_smith_hammer', 'tool', ''],
    ['c11_mhg_frostshell_armadillo_shieldmaul', 'hammer', '2h_hammer'],
    ['c5_wt_wep_steppe_wolfhead_recurved_chakram_whip', 'whip', '1h_axe'],
  ];
  for (const [id, kind, set] of cases) {
    const profile = armory.entries[id];
    assert.equal(profile.kind, kind, id);
    assert.equal(profile.combat_set, set, id);
  }
  const whip = armory.entries.c5_wt_wep_steppe_wolfhead_recurved_chakram_whip;
  assert.equal(whip.label, '草原狼首反曲刃环鞭');
  assert.ok(dot(whip.axis_m, diff(whip.tip_m, whip.grip_m)) > 0.2);
});

test('local frames stay orthonormal and crossed blades preserve separate hand poses', () => {
  for (const profile of Object.values(armory.entries)) {
    const { id, grip_m: grip, secondary_m: secondary, axis_m: axis, face_m: face, hand, primary_side: side } = profile;
    assertFrame(axis, face, id);
    assertVector(grip, id);
    assert.ok(['left', 'right'].includes(side), id);
    assert.ok(['one', 'two', 'offhand'].includes(hand), id);
    if (hand === 'two') {
      assertVector(secondary, id);
      assert.ok(Math.hypot(...diff(grip, secondary)) >= 0.03, id);
    }
    if (profile.kind === 'dual_blades') {
      assert.ok(['separable', 'fused'].includes(profile.paired_mesh), id);
      assertFrame(profile.secondary_axis_m, profile.secondary_face_m, id);
      assertVector(profile.secondary_tip_m, id);
    }
  }
  assert.equal(armory.entries.c9_wpn_woodshadow_twin_huntknife.paired_mesh, 'separable');
  const crossed = armory.entries.c9_wpn_nightstalk_raven_twindaggers;
  assert.equal(crossed.paired_mesh, 'fused');
  assert.ok(dot(crossed.axis_m, crossed.secondary_axis_m) < 0.8);
});

test('LOD0 grip points and bowstrings are supported by the actual exported geometry', geometryOptions, () => {
  for (const record of records) {
    const { id } = record;
    const profile = armory.entries[id];
    const geometry = readArmoryGeometry(bakeDir, record);
    assert.equal(geometry.resourcePath, profile.glb_path, id);
    assertSolid(geometry, profile.grip_m, `${id} primary grip`);
    if (profile.secondary_m.length) assertSolid(geometry, profile.secondary_m, `${id} secondary grip`);
    if (profile.kind !== 'bow') continue;
    const { string_tip_lo_m: lo, string_tip_hi_m: hi, nock_m: nock } = profile;
    assert.equal(profile.string_baked, true, id);
    assert.ok(profile.string_cut_radius_m >= geometry.unit, id);
    assert.ok(dot(profile.face_m, diff(nock, profile.grip_m)) < -0.026, id);
    const delta = diff(hi, lo);
    const axis = profile.axis_m.indexOf(1);
    const steps = Math.round(delta[axis] / geometry.unit);
    assert.ok(delta[axis] > geometry.meshExtent[axis] * 0.55, id);
    for (let i = 0; i <= steps; i += 1) {
      const point = lo.map((n, axisIndex) => n + delta[axisIndex] * i / steps);
      assertSolid(geometry, point, `${id} main string at slice ${i}`);
    }
  }
});

test('source-nocked bows keep their authored main filament and shooting side', geometryOptions, () => {
  // The endpoint on each export may include the solid string loop extension
  // where it meets the sculpted limb. Coordinates are in the baked lattice.
  const cases = [
    ['c11_mhg_hooktalon_vulture_longbow', 38.5, 10.5, 10, 174, [-1, 0, 0]],
    ['c11_mhg_windblade_wyvern_greatbow', 44, 11, 14, 170, [-1, 0, 0]],
    ['c6_mhg_wep_gale_hawk_bow', 12, 6, 4, 109, [0, 0, 1]],
    ['c6_mhg_wep_sandstone_boa_bow', 1, 3, 5, 86, [1, 0, 0]],
    ['c6_mhg_wep_silversilk_spider_bow', 14, 12, 13, 99, [0, 0, 1]],
    ['c8_end_gear_silvercrest_galehawk', 12, 10, 4, 101, [0, 0, 1]],
  ];
  for (const [id, x, z, yLo, yHi, front] of cases) {
    const profile = armory.entries[id];
    const geometry = readArmoryGeometry(bakeDir, records.find((record) => record.id === id));
    assert.ok(dot(profile.face_m, front) > 0.99, id);
    const toGrid = (p) => p.map((n, i) => (n - geometry.bounds.min[i]) / geometry.unit + geometry.gridBounds.min[i] - 0.5);
    const lo = toGrid(profile.string_tip_lo_m);
    const hi = toGrid(profile.string_tip_hi_m);
    for (const [point, y] of [[lo, yLo], [hi, yHi]]) {
      assert.ok(Math.abs(point[0] - x) < eps / geometry.unit, id);
      assert.ok(Math.abs(point[2] - z) < eps / geometry.unit, id);
      assert.ok(Math.abs(point[1] - y) <= 4.001, id);
    }
  }
});

test('six crossbows place their nock on the baked bolt and keep cuts off grip geometry', geometryOptions, () => {
  const crossbows = records.filter(({ id }) => armory.entries[id].kind === 'crossbow');
  assert.equal(crossbows.length, 6);
  for (const record of crossbows) {
    const { id } = record;
    const profile = armory.entries[id];
    const { baked_bolt_start_m: start, baked_bolt_end_m: end, baked_bolt_boxes_m: boxes } = profile;
    const geometry = readArmoryGeometry(bakeDir, record);
    assert.deepEqual(profile.nock_m, start, id);
    assert.ok(dot(diff(end, start), profile.axis_m) > 0.2, id);
    assertSolid(geometry, start, `${id} bolt nock`);
    assertSolid(geometry, end, `${id} bolt tip`);
    const inMask = (point) => boxes.some(([min, max]) => point.every((n, i) => n >= min[i] - eps && n <= max[i] + eps));
    for (const [min, max] of boxes) {
      assertVector(min, id);
      assertVector(max, id);
      assert.ok(max.every((n, i) => n > min[i]), id);
    }
    assert.ok(inMask(start) && inMask(end), id);
    assert.ok(!inMask(profile.grip_m) && !inMask(profile.secondary_m), id);
    const maskedCells = geometry.occupied.filter(({ point }) => inMask(point)).length;
    assert.ok(maskedCells > 15 && maskedCells < geometry.occupied.length * 0.1, id);
  }
  const polyboa = armory.entries.c8_end_gear_blackmire_polyboa;
  const [x, y, z] = polyboa.nock_m;
  for (const offset of [-3 / 64, 0, 3 / 64]) {
    assert.ok(polyboa.baked_bolt_boxes_m.some(([min, max]) => [x + offset, y, z].every((n, i) => min[i] < n && n < max[i])));
  }
});
