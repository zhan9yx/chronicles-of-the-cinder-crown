import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { sampleHearthParticles } from '../src/engine/effects/HearthParticles.js';
import { bindHearthBatch } from '../src/engine/effects/HearthBatch.js';
import { deriveRegionSeed } from '../src/world/generation/WorldRngStreams.js';
import { TIER_DISTANCE_THRESHOLDS } from '../src/engine/PerformanceAndCullingOptimizer3D.js';

// Public WP-13C projection only. Each kitchen has its own persistent ID,
// a firebox and an offset outlet, even when two share one building.
const hearth = (patch = {}) => ({
  id:'inn/west', revision:7, phase:'flame', heat:1,
  fireAt:[-2, 0.25, 1], smokeAt:[-1.75, 6, 0.5], ...patch,
});
const houses = [0, 40].flatMap((x, i) => [-3, 3].map(dx => hearth({
  id:'house-' + i + '/' + (dx < 0 ? 'left' : 'right'),
  fireAt:[x + dx, 0.25, 1], smokeAt:[x + dx + 0.5, 7 + i, -1],
})));
const seed = deriveRegionSeed({worldSeed:'winter', generatorVersion:2, regionId:'harbour'});
const frame = (patch = {}) => ({seconds:7.25, wind:[0, 0, 0], seed, budget:256, ...patch});
const sample = (p, patch) => sampleHearthParticles(p, frame(patch));
const ofKind = (samples, kind) => samples.filter(s => s.kind === kind);
const close = (a, b, epsilon = 1e-6) => assert.ok(Math.abs(a - b) < epsilon, a + ' vs ' + b);

test('same placement, seed and absolute time replay after pause, clock jumps and refuelling', () => {
  const p = hearth();
  const first = sample(p);
  assert.deepEqual(new Set(first.map(s => s.kind)), new Set(['flame', 'ember', 'smoke']));
  assert.notDeepEqual(sample(p, {seconds:7.35}), first);
  assert.notDeepEqual(sample(p, {seconds:1000000}), first);
  assert.deepEqual(sample({...p, revision:8}), first);
  assert.deepEqual(sample(structuredClone(p)), first);
  assert.notDeepEqual(sample(p, {seed:0}), first);
  assert.notDeepEqual(sample({...p, id:'inn/east'}).map(s => s.phase), first.map(s => s.phase));
  assert.deepEqual(JSON.parse(JSON.stringify(first)), first);
  first[0].position[0] = 100;
  assert.equal(p.fireAt[0], -2);
  assert.deepEqual(sample(p)[0].position, p.fireAt);
});

test('tongues stay in the firebox while the plume broadens, curls and fades above its own lip', () => {
  const p = hearth();
  const rows = sample(p, {tier:'HIGH'});
  assert.deepEqual(ofKind(rows, 'flame')[0].position, p.fireAt);
  const [mouth, ...cloud] = ofKind(rows, 'smoke');
  assert.deepEqual(mouth.position, p.smokeAt);
  const [x, y, z] = p.smokeAt;
  cloud.sort((a,b) => a.position[1] - b.position[1]);
  assert.ok(cloud.at(-1).position[1] > y + 2);
  assert.ok(cloud.at(-1).opacity < cloud[1].opacity);
  for (const [i,s] of cloud.entries()) {
    const h = s.position[1] - y;
    const spread = Math.hypot(s.position[0] - x, s.position[2] - z);
    assert.ok(h > 0 && spread > 0 && spread < 0.18 * h);
    if (i) assert.ok(s.size > cloud[i-1].size);
  }
  const later = ofKind(sample(p, {seconds:7.26, tier:'HIGH'}), 'smoke');
  for (const [i,s] of ofKind(rows, 'smoke').entries()) {
    if (i && s.phase < 0.99) assert.ok(later[i].position[1] > s.position[1]);
  }
});

test('opposing local winds reverse drift around the same turbulence, vertical wind changes rise', () => {
  const plume = wind => ofKind(sample(hearth(), {wind}), 'smoke');
  const calm = plume([0,0,0]);
  const east = plume([2,0,-1]);
  const west = plume([-2,0,1]);
  const up = plume([0,2,0]);
  const down = plume([0,-2,0]);
  for (let i = 1; i < calm.length; i++) {
    const [x,y,z] = calm[i].position;
    close(east[i].position[0] + west[i].position[0], 2*x);
    close(east[i].position[2] + west[i].position[2], 2*z);
    assert.ok(east[i].position[0] > x && east[i].position[2] < z);
    assert.ok(up[i].position[1] > y && down[i].position[1] < y);
  }
});

test('extreme gusts and large times keep all particles finite and inside their envelopes', () => {
  const p = hearth();
  const max = Number.MAX_VALUE;
  for (const seconds of [0, 0.001, 0.62, 2.8, 3600, max]) {
    const rows = sample(p, {seconds, wind:[max, -max, max], budget:Number.MAX_SAFE_INTEGER, tier:'HIGH'});
    assert.ok(rows.length > 0 && rows.length <= 48);
    for (const {kind, phase, position, size, opacity} of rows) {
      assert.ok(phase >= 0 && phase < 1 && size > 0 && size < 2 && opacity >= 0 && opacity <= 1);
      const smoke = kind === 'smoke';
      const [x,y,z] = smoke ? p.smokeAt : p.fireAt;
      const [a,b,c] = position;
      assert.ok(Math.hypot(a-x, c-z) < (smoke ? 11 : 0.22));
      assert.ok(b >= y && b - y < (smoke ? 4 : 0.5));
    }
  }
});

test('cold and empty hearths emit nothing, extinguishing leaves only cooling coals', () => {
  assert.deepEqual(sample(hearth({phase:'cold'})), []);
  assert.deepEqual(sample(hearth({phase:'cold', heat:0, fireAt:null, smokeAt:null})), []);
  for (const phase of ['embers', 'flame']) assert.deepEqual(sample(hearth({phase, heat:0})), []);
  const coals = heat => sample(hearth({phase:'embers', heat}));
  const hot = coals(0.9);
  const warm = coals(0.25);
  assert.ok(warm.length > 0 && hot.length > warm.length);
  assert.ok(hot.every(s => s.kind === 'ember'));
  for (const [i,s] of warm.entries()) {
    assert.deepEqual(s.position, hot[i].position);
    assert.ok(s.size < hot[i].size && s.opacity < hot[i].opacity);
  }
});

test('missing or unusable outlets never fall back to a guessed rooftop position', () => {
  for (const smokeAt of [null, undefined, [-2, 0.25, 1], [0,-1,0]]) {
    const rows = sample(hearth({smokeAt}));
    assert.ok(rows.some(s => s.kind === 'flame'));
    assert.equal(ofKind(rows, 'smoke').length, 0);
  }
});

test('distance and quality only thin a stable prefix and never advance combustion', () => {
  const p = Object.freeze(hearth());
  const before = structuredClone(p);
  const {tier0MaxMeters, tier1MaxMeters} = TIER_DISTANCE_THRESHOLDS;
  const high = sample(p, {tier:'HIGH'});
  const medium = sample(p);
  const low = sample(p, {tier:'LOW'});
  const mid = sample(p, {cameraDistanceM:tier0MaxMeters});
  assert.ok(high.length > medium.length && medium.length > low.length && low.length >= 3);
  assert.ok(mid.length > 0 && mid.length < medium.length);
  for (const rows of [medium, low, mid]) assert.deepEqual(rows, high.slice(0, rows.length));
  for (const budget of [0,1,2,3,5,11]) assert.deepEqual(sample(p, {budget}), high.slice(0, budget));
  assert.deepEqual(sample(p, {inFrustum:false}), []);
  assert.deepEqual(sample(p, {cameraDistanceM:tier1MaxMeters}), []);
  assert.deepEqual(sample(p), medium);
  assert.deepEqual(p, before);
});

test('invalid clocks, sparse triples, bad revisions and malformed heat reject even at zero budget', () => {
  for (const [field, value] of [
    ['seconds', Infinity], ['seconds', -1], ['wind', [0,,0]], ['wind', [0,NaN,1]], ['wind', [1,2]],
    ['seed', {}], ['seed', ' '], ['budget', -1], ['budget', 1.1], ['budget', '12'],
    ['tier', 'wrong'], ['cameraDistanceM', -1], ['inFrustum', 1],
  ]) {
    const result = sample(hearth(), {[field]:value});
    assert.equal(result.ok, false, field);
    assert.ok(result.reason);
  }
  for (const [field, value] of [
    ['id', ''], ['id', 9], ['revision', -1], ['revision', 0.5], ['revision', 2**53],
    ['phase', 'lit'], ['heat', -0.01], ['heat', 1.01], ['heat', NaN], ['heat', '1'],
    ['fireAt', null], ['fireAt', [0,0,Number.MAX_VALUE]], ['smokeAt', [0,0]], ['smokeAt', [0,1,,]],
  ]) assert.deepEqual(sample(hearth({[field]:value}), {budget:0}), {ok:false, reason:field});
});

function materials(t) {
  const cache = new Map();
  t.after(() => { for (const material of cache.values()) material.dispose(); });
  return (kind, parameters) => {
    if (!cache.has(kind)) cache.set(kind, new THREE.ShaderMaterial(parameters));
    return cache.get(kind);
  };
}

function bind(t, capacity = 256) {
  const root = new THREE.Group();
  const batch = bindHearthBatch(root, {capacity, materialFor:materials(t)});
  t.after(() => batch.dispose());
  const update = (hearths, patch) => batch.update({...frame(patch), hearths});
  const mesh = kind => batch.meshes.find(m => m.userData.kind === kind);
  return {root, batch, update, mesh};
}

function instances(mesh) {
  const {aOpacity, aPhase} = mesh.geometry.attributes;
  return Array.from({length:mesh.count}, (_,i) => {
    const matrix = new THREE.Matrix4();
    mesh.getMatrixAt(i, matrix);
    return {position:matrix.elements.slice(12,15), size:matrix.elements[0],
      phase:aPhase.getX(i), opacity:aOpacity.getX(i)};
  });
}

test('two buildings with twin chimneys each light and extinguish independently across three draws', t => {
  const {root, mesh, update} = bind(t);
  const original = structuredClone(houses);
  const count = houses.reduce((n,p) => n + sample(p).length, 0);
  assert.deepEqual(update(houses), {ok:true, count});
  assert.equal(root.children.length, 3);
  for (const p of houses) {
    for (const [kind, at] of [['flame', p.fireAt], ['smoke', p.smokeAt]]) {
      const positions = instances(mesh(kind)).map(s => s.position);
      assert.ok(positions.some(v => v.every((n,i) => n === at[i])));
    }
  }
  const previous = root.children.map(instances);
  assert.deepEqual(update([...houses].reverse()), {ok:true, count});
  assert.deepEqual(root.children.map(instances), previous);
  const changed = houses.map((p,i) => i % 2 ? p : {...p, revision:8, phase:'cold', heat:0});
  assert.deepEqual(update(changed), {ok:true, count:count/2});
  for (const kind of ['flame', 'smoke']) {
    assert.ok(instances(mesh(kind)).every(s => s.position[0] > 0 && (s.position[0] < 6 || s.position[0] > 40)));
  }
  update([hearth({phase:'embers', heat:0.6})]);
  assert.equal(mesh('flame').count + mesh('smoke').count, 0);
  assert.ok(mesh('ember').visible);
  assert.deepEqual(houses, original);
});

test('instance attributes follow CPU samples under one rotated, non-uniform parent transform', t => {
  const {root, batch, update} = bind(t);
  root.position.set(30, 13, -2);
  root.rotation.set(0, Math.PI/2, 0);
  root.scale.set(2, 0.5, 3);
  const p = hearth();
  const rows = sample(p);
  assert.deepEqual(update([p]), {ok:true, count:rows.length});
  root.updateMatrixWorld(true);
  for (const m of batch.meshes) {
    const kind = m.userData.kind;
    assert.ok(m.isInstancedMesh && m.visible && m.userData.isVfx && m.material.isShaderMaterial);
    assert.ok(m.material.transparent && !m.material.depthWrite && m.material.clipping);
    assert.equal(m.material.defines['HEARTH_' + kind.toUpperCase()], 1);
    assert.equal(m.material.blending, kind === 'smoke' ? THREE.NormalBlending : THREE.AdditiveBlending);
    const expected = ofKind(rows, kind);
    assert.equal(m.count, expected.length);
    assert.equal(m.instanceMatrix.usage, THREE.DynamicDrawUsage);
    for (const [i,instance] of instances(m).entries()) {
      const s = expected[i];
      close(instance.phase, s.phase);
      close(instance.size, s.size);
      close(instance.opacity, s.opacity);
      const local = new THREE.Vector3(...instance.position);
      assert.ok(m.boundingSphere.containsPoint(local));
      const world = local.applyMatrix4(m.matrixWorld);
      close(world.x, 30 + 3*s.position[2]);
      close(world.y, 13 + 0.5*s.position[1]);
      close(world.z, -2 - 2*s.position[0]);
    }
  }
});

test('a global capacity clips fairly across hot IDs and counts neither cold rows nor unused slots', t => {
  const {update, mesh, batch} = bind(t, 9);
  const list = Object.freeze([hearth({id:'0', phase:'cold'}), ...houses].reverse());
  assert.deepEqual(update(list), {ok:true, count:9});
  assert.equal(mesh('flame').count, 4);
  assert.equal(mesh('smoke').count, 4);
  assert.equal(mesh('ember').count, 1);
  assert.deepEqual(instances(mesh('smoke')).map(s => s.position), houses.map(p => p.smokeAt));
  const before = batch.meshes.map(instances);
  assert.deepEqual(update(list, {budget:2}), {ok:true, count:2});
  assert.deepEqual(instances(mesh('flame')), before[0].slice(0,2));
  assert.deepEqual(update(list, {budget:0}), {ok:true, count:0});
  assert.ok(batch.meshes.every(m => m.count === 0 && !m.visible));
  update(list);
  assert.deepEqual(batch.meshes.map(instances), before);
});

test('region exit, re-entry and camera culling replace all draws while reusing buffers and materials', t => {
  const {update, batch, mesh} = bind(t);
  const p = hearth();
  update([p]);
  const original = batch.meshes.map(instances);
  const buffers = batch.meshes.map(m => [m.instanceMatrix, m.geometry, m.material, m.material.version]);
  assert.deepEqual(update([]), {ok:true, count:0});
  assert.ok(batch.meshes.every(m => !m.visible && m.count === 0 && m.boundingSphere.isEmpty()));
  const other = hearth({fireAt:[100,0,0], smokeAt:null, revision:0});
  assert.ok(update([other], {seed:'second-region'}).ok);
  assert.equal(mesh('smoke').count, 0);
  assert.ok(mesh('flame').boundingSphere.center.x > 99);
  assert.deepEqual(update([p], {cameraDistanceM:1000}), {ok:true, count:0});
  update([p]);
  assert.deepEqual(batch.meshes.map(instances), original);
  for (const [i,m] of batch.meshes.entries()) {
    assert.equal(m.instanceMatrix, buffers[i][0]);
    assert.equal(m.geometry, buffers[i][1]);
    assert.equal(m.material, buffers[i][2]);
    assert.equal(m.material.version, buffers[i][3]);
  }
});

test('late invalid or duplicate rows cannot partially replace a frame even past the draw limit', t => {
  const {batch, update} = bind(t, 3);
  const p = hearth();
  update([p]);
  const before = batch.meshes.map(instances);
  for (const bad of [null, {}, {...frame(), hearths:{}}, frame({hearths:[], seconds:NaN}),
    frame({hearths:[...houses, p, p]}), frame({hearths:[...houses, hearth({heat:-1})]}),
    frame({hearths:new Array(2)}), frame({hearths:[p], budget:Infinity})]) {
    const result = batch.update(bad);
    assert.equal(result.ok, false);
    assert.ok(result.reason);
    assert.deepEqual(batch.meshes.map(instances), before);
  }
  assert.ok(update([p], {seconds:8}).ok);
  assert.notDeepEqual(batch.meshes.map(instances), before);
});

test('a failed instance write hides the whole draw and the next complete frame recovers', t => {
  const {mesh, batch, update} = bind(t);
  update(houses);
  const expected = batch.meshes.map(instances);
  const smoke = mesh('smoke');
  const writer = smoke.setMatrixAt;
  smoke.setMatrixAt = () => { throw Error('write failed'); };
  assert.deepEqual(update(houses), {ok:false, reason:'instance_update'});
  assert.ok(batch.meshes.every(m => m.count === 0 && !m.visible));
  smoke.setMatrixAt = writer;
  assert.ok(update(houses).ok);
  assert.deepEqual(batch.meshes.map(instances), expected);
});

test('bad startup arguments and a failed material lookup leave the original hierarchy untouched', t => {
  const root = new THREE.Group();
  const other = new THREE.Group();
  root.add(other);
  const materialFor = materials(t);
  assert.throws(() => bindHearthBatch({}, {capacity:4, materialFor}), TypeError);
  for (const capacity of [0, -1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER]) {
    assert.throws(() => bindHearthBatch(root, {capacity, materialFor}), RangeError);
  }
  for (const bad of [null, () => null, () => ({}), () => Promise.resolve()]) {
    assert.throws(() => bindHearthBatch(root, {capacity:4, materialFor:bad}), TypeError);
  }
  let releases = 0;
  assert.throws(() => bindHearthBatch(root, {capacity:4, materialFor(kind, params) {
    if (kind === 'smoke') throw Error('channel unavailable');
    const m = materialFor(kind, params);
    m.addEventListener('dispose', () => releases++);
    return m;
  }}), /channel unavailable/);
  assert.deepEqual(root.children, [other]);
  assert.equal(releases, 0);
});

test('throwing after the third attachment detaches every mesh and disposes each owned resource once', t => {
  const root = new THREE.Group();
  const materialFor = materials(t);
  const released = [];
  root.addEventListener('childadded', ({child}) => {
    child.addEventListener('dispose', () => released.push(child));
    child.geometry.addEventListener('dispose', () => released.push(child.geometry));
    if (root.children.length === 3) throw Error('mount interrupted');
  });
  assert.throws(() => bindHearthBatch(root, {capacity:9, materialFor}), /mount interrupted/);
  assert.equal(root.children.length, 0);
  assert.equal(released.length, 6);
  assert.equal(new Set(released).size, 6);
});

test('repeated and reentrant teardown preserves borrowed materials and a second live binding', t => {
  const root = new THREE.Group();
  const options = {capacity:12, materialFor:materials(t)};
  const a = bindHearthBatch(root, options);
  const b = bindHearthBatch(root, options);
  t.after(() => b.dispose());
  const packet = frame({hearths:houses});
  a.update(packet);
  let disposed = 0;
  let borrowed = 0;
  for (const [i,m] of a.meshes.entries()) {
    assert.equal(m.material, b.meshes[i].material);
    m.material.addEventListener('dispose', () => borrowed++);
    m.geometry.addEventListener('dispose', () => disposed++);
    m.addEventListener('dispose', () => { disposed++; a.dispose(); });
  }
  a.dispose();
  a.dispose();
  assert.equal(disposed, 6);
  assert.deepEqual(root.children, b.meshes);
  assert.deepEqual(a.update(packet), {ok:false, reason:'disposed'});
  assert.deepEqual(b.update(packet), {ok:true, count:12});
  b.dispose();
  assert.equal(root.children.length, 0);
  assert.equal(borrowed, 0);
});
