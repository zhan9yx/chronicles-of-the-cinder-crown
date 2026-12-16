import test from 'node:test';
import assert from 'node:assert/strict';
import { Matrix4, Vector3 } from 'three';
import { evaluateLayer3WaterSurfaceWaveAt } from '../src/world/InstancedMicroFoliage3D.js';
import { fitPlantRoots } from '../src/world/botany/RootContact.js';
import { plantWindBinding } from '../src/world/botany/PlantWind.js';

// WP-13E handoff in local metres. The placement identity includes its world,
// generator version and region. No skeleton, material or scene dependencies.
function habit(form = 'tree', changes = {}) {
  return {
    id: 'valley/v3/west/' + form + '/17', form, heightM: 4, radiusM: 1.2, firstBranchM: 1.8,
    rootOffsets: [[-1, -0.08, 0], [0, 0, 0], [0.4, -0.15, 0.8], [1, 0, 0]],
    branchCount: 8, leafDensity: 0.62, flex: 0.7, ...changes,
  };
}
const soil = (groundY = 0, waterY = null) => ({ groundY, normal: [0, 1, 0], material: 'silt', waterY });
const fit = (plant, sample, options) => fitPlantRoots(plant, { at: [0, 42, 0], yaw: 0, sample, ...options });
const close = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, a + ' vs ' + b);
const still = [0, 0, 0];
const gust = { seconds: 1.75, wind: [3, 0, 4], waveY: 0.012 };

function rejected(result, reason, status = 'failed') {
  assert.equal(result.ok, false);
  assert.equal(result.reason, reason);
  assert.equal(result.status, status);
  assert.equal(result.findings[0].code, reason);
  assert.ok(result.findings[0].subjectId);
  assert.ok(!('contacts' in result));
  assert.deepEqual(JSON.parse(JSON.stringify(result)), result);
  return result.findings[0];
}

test('both slope directions fit each rotated root in world metres and keep its own soil', () => {
  for (const sign of [1, -1]) {
    const plant = habit('shrub'), yaw = sign * 0.83, at = [-12, -90, 8];
    const before = structuredClone({ plant, at });
    const calls = [], scratch = soil();
    const height = (x, z) => 4 + sign * (0.18 * (x + 12) - 0.24 * (z - 8));
    const result = fit(plant, (x, z) => {
      calls.push([x, z]);
      scratch.groundY = height(x, z);
      scratch.normal.splice(0, 3, -0.18 * sign, 1, 0.24 * sign);
      scratch.material = x < -12 ? 'peat' : 0;
      return scratch;
    }, { at, yaw });
    scratch.normal.fill(0);
    assert.equal(result.ok, true);
    assert.equal(result.status, 'passed');
    assert.deepEqual(result.findings, []);
    assert.deepEqual(result.at, [-12, 4, 8]);
    assert.equal(result.waterlineY, null);
    assert.equal(calls.length, 4); // The stem and central root share a sample.
    assert.deepEqual(calls[0], [-12, 8]);
    assert.equal(result.contacts.length, plant.rootOffsets.length);
    const matrix = new Matrix4().makeRotationY(yaw).setPosition(...result.at);
    for (const [i, contact] of result.contacts.entries()) {
      const [u, y, v] = plant.rootOffsets[i];
      const world = new Vector3(u, y + contact.deltaY, v).applyMatrix4(matrix);
      close(contact.at[0], world.x);
      close(contact.at[1], world.y);
      close(contact.at[2], world.z);
      close(world.y, height(world.x, world.z));
      close(new Vector3(...contact.local).applyMatrix4(matrix).distanceTo(world), 0);
      close(Math.hypot(...contact.normal), 1);
      close(contact.normal[0] / contact.normal[1], -0.18 * sign);
      assert.equal(contact.material, world.x < -12 ? 'peat' : 0);
    }
    assert.deepEqual(new Set(result.contacts.map(p => p.material)), new Set(['peat', 0]));
    assert.deepEqual({ plant, at }, before);
    assert.deepEqual(JSON.parse(JSON.stringify(result)), result);
  }
});

test('a hollow ring still checks its centre and a late missing sample rejects the entire fit', () => {
  const plant = habit('stump', { rootOffsets: [[-1, 0, 0], [1, 0, 0]] });
  for (const [hole, rootIndex] of [[0, -1], [1, 1]]) {
    const failed = fit(plant, x => x === hole ? null : soil());
    const finding = rejected(failed, 'unknown_surface', 'unverified');
    assert.deepEqual(finding.at, [hole, 42, 0]);
    assert.equal(finding.measured.rootIndex, rootIndex);
  }
  const broken = fit(plant, x => {
    if (x > 0) throw Error('chunk unavailable');
    return soil();
  });
  assert.equal(rejected(broken, 'sample_error', 'unverified').measured.rootIndex, 1);
  assert.ok(fit(plant, () => soil()).ok);
});

test('unknown, incomplete or non-finite terrain differs from a measured overhang', () => {
  for (const bad of [{ groundY: NaN }, { waterY: Infinity }, { waterY: undefined },
    { normal: [0, 0, 0] }, { normal: [1, 2] }, { normal: [0, , 0] },
    { material: '' }, { material: null }, { material: () => 'sand' }]) {
    rejected(fit(habit(), () => ({ ...soil(), ...bad })), 'unknown_surface', 'unverified');
  }
  for (const normal of [[1, 0, 0], [0, -1, 0]]) {
    const evidence = rejected(fit(habit(), () => ({ ...soil(), normal })), 'unsupported_surface');
    assert.deepEqual(evidence.measured.normal, normal);
  }
});

test('terrestrial forms reject flooding even at one outer root, including sea level zero', () => {
  for (const form of ['tree', 'shrub', 'log', 'stump']) {
    const plant = habit(form);
    const dry = fit(plant, x => soil(0.3 + 0.2 * x, 0));
    assert.ok(dry.ok);
    assert.equal(dry.waterlineY, 0);
    close(dry.contacts[0].at[1], 0.1);
    close(dry.contacts.at(-1).at[1], 0.5);
    const wet = fit(plant, x => soil(0, x === 1 ? 0 : null));
    const edge = rejected(wet, 'flooded');
    assert.equal(edge.measured.rootIndex, 3);
    assert.deepEqual(edge.at, [1, 0, 0]);
    rejected(fit(plant, () => soil(-0.01, 0)), 'flooded');
  }
});

test('the freshwater bands include both limits and reject dry beds, deep water and submerged reeds', () => {
  for (const [form, min, max] of [['reed', -0.105, 0.28], ['floating', 0.04, 0.35]]) {
    const plant = habit(form);
    for (const depth of [min, max]) assert.ok(fit(plant, () => soil(7 - depth, 7)).ok);
    for (const depth of [min - 0.001, max + 0.001]) {
      rejected(fit(plant, () => soil(7 - depth, 7)), form + '_depth');
    }
    rejected(fit(plant, () => soil()), 'no_water');
    rejected(fit(plant, x => soil(-0.2, x < 0 ? null : 0)), 'no_water');
  }
  rejected(fit(habit('reed', { heightM: 0.15 }), () => soil(0, 0.15)), 'reed_depth');
});

test('a single pad cannot span two levels or a protruding shoal', () => {
  const plant = habit('floating');
  const split = fit(plant, x => soil(-0.16, x === 1 ? 0.08 : 0));
  const { measured } = rejected(split, 'split_waterline');
  assert.equal(measured.waterY, 0.08);
  assert.equal(measured.waterlineY, 0);
  assert.equal(measured.depthM, 0.24);
  rejected(fit(plant, x => x < 0 ? soil(-0.03, 0.01) : soil(-0.16, 0)), 'split_waterline');
  rejected(fit(plant, x => x < 0 ? soil(-0.36, -0.01) : soil(-0.16, 0)), 'split_waterline');
  rejected(fit(plant, x => soil(x > 0.9 ? -0.37 : -0.16, 0)), 'floating_depth');
});

test('the shallowest accepted bed stays pinned after float32 conversion', () => {
  const pad = habit('floating');
  const site = fit(pad, () => soil(4.06, 4.1));
  const binding = plantWindBinding(pad, site);
  assert.deepEqual(binding.offset(site.contacts[0].local, gust), still);
  binding.dispose();
  rejected(fit(pad, () => soil(-0.039999991, 0)), 'floating_depth');
});

test('rising and falling static water moves pads, never the sloping bed or reed stems', () => {
  const roots = [[-1, 0, 0], [1, 0, 0]];
  const reed = habit('reed', { rootOffsets: roots }), pad = habit('floating', { rootOffsets: roots });
  for (const water of [-0.04, 0, 0.03, -0.04]) {
    const bed = x => soil(-0.18 + x * 0.06, water);
    const reeds = fit(reed, bed), pads = fit(pad, bed);
    assert.deepEqual(reeds.at, [0, -0.18, 0]);
    assert.deepEqual(pads.at, [0, water, 0]);
    for (const [plant, placement] of [[reed, reeds], [pad, pads]]) {
      assert.equal(placement.waterlineY, water);
      const wind = plantWindBinding(plant, { lod: 0, ...placement });
      for (const contact of placement.contacts) {
        close(contact.at[1], bed(contact.at[0]).groundY);
        close(contact.local[1] + placement.at[1], contact.at[1]);
        assert.deepEqual(wind.offset(contact.local, gust), still);
      }
      wind.dispose();
    }
  }
});

test('bad declarations and poses are rejected before the sampler runs', () => {
  let calls = 0;
  const count = () => { calls++; return soil(); };
  for (const patch of [{ rootOffsets: [] }, { rootOffsets: [[1, 0, Infinity]] },
    { rootOffsets: Array(1) }, { id: ' ' }, { form: 'unknown' }, { heightM: 0 }]) {
    const bad = habit('tree', patch);
    assert.throws(() => fit(bad, count), TypeError);
    assert.throws(() => plantWindBinding(bad), TypeError);
  }
  assert.throws(() => fit(habit(), undefined), TypeError);
  for (const options of [{ at: [0, 0] }, { at: [1, NaN, 2] }, { yaw: Infinity }]) {
    rejected(fit(habit(), count, options), 'invalid_pose');
  }
  assert.equal(calls, 0);
});

test('real Layer-3 heave is applied once to the pad and tapers to zero at the bed', () => {
  const plant = habit('floating'), at = [-1.2, 13, 2];
  const placement = fit(plant, () => soil(0.25, 0.5), { at });
  const binding = plantWindBinding(plant, { lod: 0, ...placement });
  const heights = [];
  for (let i = 0; i < 60; i++) {
    const seconds = i / 4;
    const wave = evaluateLayer3WaterSurfaceWaveAt(at[0], at[2], placement.waterlineY, seconds, { depthM: 0.25 });
    const frame = { seconds, wind: still, waveY: wave.waveHeaveM };
    assert.ok(binding.update(frame).ok);
    const delta = binding.offset([0.15, 0, 0.08]);
    heights.push(delta[1]);
    close(placement.at[1] + delta[1], wave.surfaceY);
    close(binding.attributes.aPlantSite[3], wave.waveHeaveM, 1e-7);
    close(binding.offset([0, -0.02, 0])[1], wave.waveHeaveM / 2, 1e-7);
    assert.deepEqual(binding.offset([0, -0.04, 0]), still);
    assert.deepEqual(binding.offset(placement.contacts[0].local), still);
    assert.deepEqual(binding.offset([0.15, 0, 0.08], frame), delta);
    close(binding.offset([0, 0.2, 0], { ...frame, wind: gust.wind })[1], wave.waveHeaveM);
  }
  assert.ok(Math.min(...heights) < 0 && Math.max(...heights) > 0);
  binding.update({ seconds: 20, wind: still });
  assert.deepEqual(binding.offset([0, 0, 0]), still);
  assert.equal(binding.attributes.aPlantSite[3], 0);
  binding.dispose();
});

test('calm, rigid wood, buried and fractional uphill roots have exactly zero displacement', () => {
  const plant = habit('reed', { heightM: 1.8, rootOffsets: [[1, 0.12, 0], [0, -0.12, 1]] });
  const wind = plantWindBinding(plant);
  for (const root of [...plant.rootOffsets, [0, 0, 0], [0, -1, 0]]) {
    assert.deepEqual(wind.offset(root, gust), still);
  }
  assert.deepEqual(wind.offset([0, 1.8, 0], { ...gust, wind: still }), still);
  assert.deepEqual(wind.offset([0, 1.8, 0], gust), wind.offset([0, 1.8, 0], { ...gust, waveY: -5 }));
  assert.ok(Math.hypot(...wind.offset([0, 1.8, 0], gust)) > 0);
  wind.dispose();
  for (const rigid of [habit('stump'), habit('log'), habit('tree', { flex: 0 })]) {
    const binding = plantWindBinding(rigid);
    assert.deepEqual(binding.offset([1, 4, 0], gust), still);
    binding.dispose();
  }
});

test('world wind follows the micro-foliage gust bands and is not rotated again by a turned instance', () => {
  const plant = habit(), yaw = Math.PI / 2;
  const placed = fit(plant, () => soil(1), { at: [-9, 30, 13], yaw });
  const binding = plantWindBinding(plant, { lod: 0, ...placed });
  const tip = [1, 4, -0.5], frame = { seconds: 2.25, wind: [4, 0, 0], waveY: 0 };
  const delta = binding.offset(tip, frame);
  const phase = -9 * 0.26 - frame.seconds * 2.08;
  const bands = Math.sin(phase + Math.sin(13 * 0.14) * 0.55) * 0.68
    + Math.sin(phase * 1.82 - frame.seconds * 0.64 + 0.75) * 0.32;
  const envelope = 0.78 + 0.36 * Math.sin(phase * 0.38 - frame.seconds * 0.45);
  const along = (0.08 + bands * envelope * 0.068) * plant.heightM * Math.fround(plant.flex) * 4 / 7;
  close(delta[0], along);
  const worldTip = new Vector3(...tip).applyMatrix4(new Matrix4().makeRotationY(yaw).setPosition(...placed.at));
  worldTip.add(new Vector3(...delta));
  close(worldTip.x, -9.5 + along);
  close(worldTip.z, 12 + delta[2]);
  assert.ok(binding.offset(tip, { ...frame, wind: [-4, 0, 0] })[0] < 0);
  assert.ok(binding.offset(tip, { ...frame, wind: [0, 0, 4] })[2] > 0);
  assert.ok(binding.offset(tip, { ...frame, wind: [0, 4, 0] })[1] > 0);
  binding.dispose();
});

test('soft tips flutter independently while shared joints, pause, time rewind and LOD swaps agree', () => {
  const plant = habit(), other = habit('tree', { id: 'valley/v3/east/tree/17' });
  const near = plantWindBinding(plant, { lod: 0 });
  const neighbour = plantWindBinding(other, { lod: 0 });
  const far = plantWindBinding(plant, { lod: 1 });
  const a = [1, 4, 0], b = [-1, 4, 0], joint = [0, 2, 0];
  const first = near.offset(a, gust);
  assert.notDeepEqual(first, near.offset(b, gust));
  assert.notDeepEqual(first, neighbour.offset(a, gust));
  assert.notDeepEqual(first, near.offset(a, { ...gust, seconds: gust.seconds + 0.5 }));
  assert.deepEqual(near.attributes, far.attributes);
  for (const seconds of [0, 1.75, 1.75, 15, 8, 1.75]) {
    const frame = { ...gust, seconds };
    near.update(frame);
    for (const p of [a, b, joint]) assert.deepEqual(near.offset(p), far.offset(p, frame));
    const [x, , z] = near.offset(a), [jx, , jz] = near.offset(joint);
    close(jx * 3 + jz * 4, (x * 3 + z * 4) / 4);
  }
  assert.deepEqual(near.offset(a), first);
  near.dispose();
  assert.deepEqual(far.offset(a, gust), first);
  far.dispose();
  neighbour.dispose();
});

test('bad frames leave the last complete snapshot usable, disposal is final and idempotent', () => {
  const plant = habit('floating');
  const binding = plantWindBinding(plant);
  const frame = structuredClone(gust), p = [0.5, 1, 0];
  assert.ok(binding.update(frame).ok);
  const before = binding.offset(p), attrs = structuredClone(binding.attributes);
  frame.wind.fill(0);
  frame.waveY = 10;
  plant.flex = 0;
  assert.deepEqual(binding.offset(p), before);
  for (const bad of [null, {}, { ...gust, seconds: -1 }, { ...gust, wind: [1, 0] },
    { ...gust, wind: [1, NaN, 0] }, { ...gust, seconds: Infinity }, { ...gust, waveY: null }]) {
    assert.deepEqual(binding.update(bad), { ok: false, reason: 'invalid_frame' });
    assert.deepEqual(binding.offset(p, bad), { ok: false, reason: 'invalid_frame' });
    assert.deepEqual(binding.attributes, attrs);
    assert.deepEqual(binding.offset(p), before);
  }
  assert.deepEqual(binding.offset([0, 1, NaN]), { ok: false, reason: 'invalid_point' });
  binding.dispose();
  binding.dispose();
  assert.deepEqual(binding.update(gust), { ok: false, reason: 'disposed' });
  assert.deepEqual(binding.offset(p, gust), { ok: false, reason: 'disposed' });
  assert.notEqual(frame.wind, gust.wind);
  assert.deepEqual(gust.wind, [3, 0, 4]);
});

test('binding rejects broken shapes, invalid placement and mismatched contact rows', () => {
  for (const options of [{ lod: -1 }, { lod: 0.5 }, { at: [1, 2, Infinity] }, { contacts: [] },
    { contacts: Array(4).fill({ local: [1, 2] }) }]) {
    assert.throws(() => plantWindBinding(habit(), options), TypeError);
  }
  for (const flex of [NaN, -1, Infinity, '0.5']) {
    assert.throws(() => plantWindBinding(habit('tree', { flex })), TypeError);
  }
  const plant = habit(), site = fit(plant, () => soil());
  site.contacts.reverse();
  assert.throws(() => plantWindBinding(plant, site), /misordered/);
});

test('a mixed stand reuses one shader, 32 bytes of vertex attributes per plant and bounded storm offsets', () => {
  const count = 1024, phases = new Set(), rows = [];
  const frame = { seconds: 300, wind: [1e6, -1e6, 2e6], waveY: -0.02 };
  for (let i = 0; i < count; i++) {
    const form = ['tree', 'shrub', 'reed', 'floating'][i % 4];
    const plant = habit(form, { id: 'coast/v1/r3/' + i });
    const binding = plantWindBinding(plant, { lod: i % 3, at: [i, 1, -i] });
    const { aPlantWind, aPlantSite } = binding.attributes;
    assert.equal(aPlantWind.byteLength + aPlantSite.byteLength, 32);
    assert.equal(binding.shader, rows[0]?.shader ?? binding.shader);
    phases.add(aPlantWind[3]);
    for (const time of [1, 4, 12]) {
      assert.ok(binding.update({ ...frame, seconds: time }).ok);
      assert.equal(binding.attributes.aPlantWind, aPlantWind);
      assert.equal(binding.attributes.aPlantSite, aPlantSite);
      const offset = binding.offset([0.2, plant.heightM, 0.4]);
      assert.ok(Math.hypot(...offset) <= 0.17 * plant.heightM + Math.abs(frame.waveY));
    }
    rows.push(binding);
  }
  assert.ok(phases.size > count * 0.95);
  assert.match(rows[0].shader, /vec3 plantWindOffset\(/);
  assert.match(rows[0].shader, /attribute vec4 aPlantWind/);
  assert.match(rows[0].shader, /attribute vec4 aPlantSite/);
  for (const row of rows.reverse()) row.dispose();
});
