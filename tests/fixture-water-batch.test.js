import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BufferGeometry, Color, DoubleSide, Group, Matrix3, MeshBasicMaterial, Object3D, Plane, Vector3,
} from 'three';
import { MaterialChannels } from '../src/core/asset_runtime/MaterialChannels.js';
import { measureRenderCost } from '../src/core/asset_runtime/DesktopRenderBudgetManager.js';
import { bindWaterBatch } from '../src/core/water/WaterBatch.js';
import { readWaterLayout } from '../src/core/water/WaterLayout.js';
import { resolveShaderQualityConfig, SHADER_QUALITY_TIERS } from '../src/engine/ShaderQuality.js';
import { fixtureWaterMaterial } from '../src/engine/shaders/FixtureWaterMaterial.js';

const tiers = Object.values(SHADER_QUALITY_TIERS);
const roles = ['pool', 'jet', 'pour', 'cascade'];
const frame = { seconds: 2.375, focus: [1, 2, 3], visible: true };
const layout = readWaterLayout({
  version: 2,
  pools: [{ id: 'sink', outlineXZ: [[-0.8,-0.4],[0.8,-0.4],[0.8,0.4],[-0.8,0.4]],
    bottomY: 0.32, levelY: 0.51, rimY: 0.61, waveM: 0.015 }],
  flows: [{ id: 'tap', kind: 'pour', source: [0.25,0.9,-0.23],
    landingXZ: [0.25,-0.06], receiver: 'sink', widthM: 0.04 }],
});

// In-memory A -> B handoff. The receiving pool has an off-centre impact.
function basin(dx = 0) {
  const { outlineXZ, levelY, waveM } = layout.pools[0];
  const [tx, , tz] = layout.flows[0].target;
  const points = [...outlineXZ, [0, 0]];
  return {
    role: 'pool',
    positions: new Float32Array(points.flatMap(([x,z]) => [x + dx, levelY, z])),
    normals: new Float32Array(points.flatMap(() => [0, 1, 0])),
    uv: new Float32Array(points.flatMap(([x,z]) => [x + dx, z])),
    flow: new Float32Array(points.flatMap(([x,z], i) => [0, i === 4 ? 0.4 : 0, waveM, Math.hypot(x-tx, z-tz)])),
    indices: new Uint32Array([0,4,1, 1,4,2, 2,4,3, 3,4,0]),
  };
}

// A longitudinal strip on the falling side of a stream, in local metres.
function strip(role = 'pour') {
  const { source, target, widthM } = layout.flows[0];
  const end = new Vector3(...target);
  const direction = end.clone().sub(new Vector3(...source));
  const normal = new Vector3(1,0,0).cross(direction).normalize();
  const positions = [], normals = [], uv = [], flow = [];
  for (const s of [0, 0.5, 1]) {
    for (const u of [0, 1]) {
      const p = new Vector3(...source).lerp(end, s);
      p.x += (u - 0.5) * widthM;
      positions.push(...p.toArray());
      normals.push(...normal.toArray());
      uv.push(u, 1 - s);
      flow.push(s, widthM / 2, 0.006, p.distanceTo(end));
    }
  }
  return { role, positions: new Float32Array(positions), normals: new Float32Array(normals),
    uv: new Float32Array(uv), flow: new Float32Array(flow), indices: new Uint32Array([0,1,2, 2,1,3, 2,3,4, 4,3,5]) };
}

function registry(t, uniforms) {
  const materials = new Map();
  t.after(() => { for (const material of materials.values()) material.dispose(); });
  return (role, tier) => {
    const key = role + '/' + tier;
    if (!materials.has(key)) materials.set(key, fixtureWaterMaterial({ role, tier, uniforms }));
    return materials.get(key);
  };
}

function displaced(mesh, index, seconds) {
  const { position, normal, aFlow } = mesh.geometry.attributes;
  const p = new Vector3().fromBufferAttribute(position, index);
  const flow = aFlow.array.subarray(4 * index, 4 * index + 4);
  const amount = mesh.material.sampleDisplacement(p.toArray(), flow, seconds);
  return p.addScaledVector(new Vector3().fromBufferAttribute(normal, index).normalize(), amount);
}

test('interleaved parts merge once per role, preserve all four streams and rebase indices', t => {
  const root = new Group();
  const parts = [basin(), strip(), basin(3), strip('cascade'), strip(), strip('jet')];
  const calls = [], borrow = registry(t);
  const batch = bindWaterBatch(root, parts, { tier: 'HIGH', materialFor(role, tier) {
    calls.push([role, tier]);
    return borrow(role, tier);
  } });
  t.after(batch.dispose);
  assert.deepEqual(calls, [['pool','HIGH'], ['pour','HIGH'], ['cascade','HIGH'], ['jet','HIGH']]);
  assert.deepEqual(root.children, batch.meshes);
  assert.equal(measureRenderCost(root).calls, 4);
  assert.equal(measureRenderCost(root).shadows, 0);
  for (const mesh of batch.meshes) {
    const role = mesh.userData.role;
    assert.equal(mesh.material, borrow(role, 'HIGH'));
    const rows = parts.filter(p => p.role === role);
    const { attributes, index } = mesh.geometry;
    assert.deepEqual(Object.keys(attributes), ['position', 'normal', 'uv', 'aFlow']);
    for (const [source, attr, size] of [['positions','position',3],['normals','normal',3],['uv','uv',2],['flow','aFlow',4]]) {
      assert.equal(attributes[attr].itemSize, size);
      assert.deepEqual(attributes[attr].array, new Float32Array(rows.flatMap(p => [...p[source]])));
    }
    assert.ok(index.array instanceof Uint32Array);
    const expected = [];
    let base = 0;
    for (const row of rows) {
      expected.push(...row.indices.map(i => i + base));
      base += row.positions.length / 3;
    }
    assert.deepEqual([...index.array], expected);
  }
  parts[0].positions.fill(10);
  parts[0].indices.fill(10);
  assert.ok(batch.meshes[0].geometry.attributes.position.getX(0) < 0);
  assert.equal(batch.meshes[0].geometry.index.getX(0), 0);
});

test('a single LOW draw retains triangles past the 16-bit restart index', t => {
  const part = basin(), repeated = Array(13108).fill(part);
  const batch = bindWaterBatch(new Group(), repeated, { tier: 'LOW', materialFor: registry(t) });
  t.after(batch.dispose);
  const [mesh] = batch.meshes;
  assert.equal(mesh.geometry.attributes.position.count, 65540);
  assert.deepEqual([...mesh.geometry.index.array.slice(-3)], [65538, 65539, 65535]);
  assert.equal(batch.meshes.length, 1);
});

test('tier variants use static quality limits, clipping, linear tint, tone mapping and output conversion', t => {
  const uWaterColor = { value: new Color(0x246574) };
  const uThicknessM = { value: 0.12 };
  const borrow = registry(t, { uWaterColor, uThicknessM });
  for (const tier of tiers) for (const role of roles) {
    const m = borrow(role, tier), config = resolveShaderQualityConfig(tier);
    assert.ok(m.isShaderMaterial && m.clipping && m.toneMapped && m.transparent && m.depthTest);
    assert.equal(m.side, DoubleSide);
    assert.ok(m.forceSinglePass && !m.depthWrite && !m.lights);
    assert.equal(m.uniforms.uWaterColor, uWaterColor);
    assert.equal(m.uniforms.uThicknessM, uThicknessM);
    assert.ok(Object.isFrozen(m.defines));
    assert.equal(m.defines['SHADER_QUALITY_TIER_' + tier], 1);
    assert.equal(m.defines.HDR_CEILING, config.water.specularClamp.maxCombinedHdr);
    assert.equal('WATER_CAPILLARY_NORMALS' in m.defines, tier !== 'LOW');
    assert.equal('FIXTURE_SPRAY' in m.defines, tier === 'HIGH' && role !== 'pool');
    assert.equal('WATER_DYNAMIC_RIPPLES' in m.defines, tier !== 'LOW' && role === 'pool');
    assert.match(m.vertexShader, /#include <clipping_planes_pars_vertex>/);
    assert.match(m.vertexShader, /mvPosition = modelViewMatrix[\s\S]*#include <clipping_planes_vertex>/);
    assert.match(m.fragmentShader, /#include <clipping_planes_pars_fragment>/);
    assert.match(m.fragmentShader, /<clipping_planes_fragment>[\s\S]*<tonemapping_fragment>[\s\S]*<colorspace_fragment>/);
  }
});

test('all tiers move interior vertices, lock rims and both flow ends, and respect per-vertex clearance', t => {
  const borrow = registry(t);
  for (const tier of tiers) for (const role of roles) {
    const batch = bindWaterBatch(new Group(), [role === 'pool' ? basin() : strip(role)], { tier, materialFor: borrow });
    t.after(batch.dispose);
    const [mesh] = batch.meshes;
    const { position, aFlow } = mesh.geometry.attributes;
    const sample = role === 'pool' ? 4 : 2;
    assert.ok(displaced(mesh, sample, 0).distanceTo(displaced(mesh, sample, 0.37)) > 1e-5);
    for (let i = 0; i < position.count; i++) {
      const original = new Vector3().fromBufferAttribute(position, i);
      for (let step = 0; step <= 48; step++) {
        const p = displaced(mesh, i, step / 12);
        const delta = p.distanceTo(original);
        if (role === 'pool' ? i < 4 : i < 2 || i >= 4) assert.equal(delta, 0);
        assert.ok(delta <= aFlow.getZ(i) + 1e-10);
        assert.ok(mesh.geometry.boundingBox.containsPoint(p));
        assert.ok(mesh.geometry.boundingSphere.containsPoint(p));
      }
    }
  }
});

test('impact distance drives outward ripples independently of UV centre, with smooth falloff at the rim', t => {
  const borrow = registry(t);
  const { sampleDisplacement: high } = borrow('pool', 'HIGH');
  const { sampleDisplacement: low } = borrow('pool', 'LOW');
  const p = [0.15, 0.51, -0.06], time = 0.72;
  const at = (d, edge = 0.2) => high(p, [0, edge, 0.015, d], time);
  const ambient = low(p, [0, 0.2, 0.015, 0.1], time);
  assert.equal(at(1000), ambient);
  assert.notEqual(at(0.1), ambient);
  const expected = 0.25 * ambient + 0.75 * 0.015 * Math.sin(0.1 * 32 - time * 5.4);
  assert.ok(Math.abs(at(0.1) - expected) < 1e-10);
  assert.ok(Math.abs(at(0.1, 0.005)) < Math.abs(expected) * 0.1);
  assert.equal(high(p, [0, 0.2, 0, 0.1], time), 0);
  assert.equal(high(p, [0, 0.2, 0.015, 0.1], time), at(0.1));
});

test('shared registry cells, pause, rewind, hide and resume do not recompile or allocate geometry', t => {
  const channels = new MaterialChannels();
  t.after(() => channels.dispose());
  const root = new Group(), neighbour = new Object3D();
  root.add(neighbour);
  const batch = bindWaterBatch(root, [basin(), strip()], { materialFor: registry(t, channels.uniforms) });
  t.after(batch.dispose);
  const [pool, tap] = batch.meshes;
  const { uTime, uFocus } = channels.uniforms;
  const geometry = tap.geometry, originalFocus = uFocus.value, material = tap.material, version = material.version;
  assert.equal(material.uniforms.uTime, uTime);
  assert.equal(pool.material.uniforms.uFocus, uFocus);
  const sample = () => displaced(tap, 2, uTime.value);
  assert.ok(batch.update(frame).ok);
  const before = sample();
  assert.equal(uTime.value, frame.seconds);
  assert.deepEqual(uFocus.value.toArray(), frame.focus);
  assert.ok(batch.update(frame).ok);
  assert.ok(sample().equals(before));
  assert.ok(batch.update({ ...frame, visible: false, seconds: 3 }).ok);
  assert.ok(batch.meshes.every(m => !m.visible));
  assert.ok(root.visible && neighbour.visible);
  assert.ok(batch.update({ ...frame, seconds: 4 }).ok);
  assert.ok(!sample().equals(before));
  assert.ok(batch.update(frame).ok);
  assert.ok(sample().equals(before));
  assert.equal(uFocus.value, originalFocus);
  assert.equal(tap.geometry, geometry);
  assert.equal(tap.material, material);
  assert.equal(material.version, version);
  assert.ok(batch.meshes.every(m => m.visible));
});

test('whole-fixture cadence is continuous near, quantized at 35 metres and frozen at 95 metres', t => {
  const borrow = registry(t);
  for (const role of roles) {
    const sample = (t, range) => borrow(role, 'HIGH').sampleDisplacement([0.25,0.51,0], [0.4,0.1,0.01,0.08], t, range);
    assert.notEqual(sample(0.5, 34.9), sample(0.54, 34.9));
    assert.equal(sample(0.5, 35), sample(0.54, 94.9));
    assert.notEqual(sample(0.5, 35), sample(0.6, 35));
    assert.equal(sample(0.5, 95), sample(2, 200));
  }
});

test('parent rotation and nonuniform scale act once, normals remain perpendicular, bounds include wave peaks', t => {
  const parent = new Group(), root = new Group();
  parent.position.set(8, 2, -4);
  parent.rotation.y = Math.PI / 2;
  parent.scale.set(2, 3, 0.5);
  root.position.set(1, 0.2, 0.3);
  parent.add(root);
  const batch = bindWaterBatch(root, [strip(), basin()], { materialFor: registry(t) });
  t.after(batch.dispose);
  const [tap, pool] = batch.meshes;
  parent.updateMatrixWorld();
  const p = displaced(tap, 2, 0.45);
  const local = p.clone().add(root.position);
  const expected = new Vector3(8 + 0.5 * local.z, 2 + 3 * local.y, -4 - 2 * local.x);
  assert.ok(tap.localToWorld(p).distanceTo(expected) < 1e-12);
  const n = new Vector3().fromBufferAttribute(tap.geometry.attributes.normal, 0);
  const tangent = new Vector3(0, n.z, -n.y).transformDirection(tap.matrixWorld);
  assert.ok(Math.abs(n.clone().transformDirection(tap.matrixWorld).dot(tangent)) > 0.1);
  n.applyNormalMatrix(new Matrix3().getNormalMatrix(tap.matrixWorld));
  assert.ok(Math.abs(n.dot(tangent)) < 1e-10);
  assert.match(tap.material.vertexShader, /normalMatrix \* n/);
  const cut = new Plane(new Vector3(0,1,0), -0.52);
  assert.ok(pool.geometry.boundingBox.intersectsPlane(cut));
  assert.ok(pool.geometry.attributes.position.getY(4) < 0.52);
});

test('bad roles, tiers, optical settings and clock cells are rejected at startup', () => {
  const make = (uniforms, role = 'pool', tier = 'HIGH') => fixtureWaterMaterial({ role, tier, uniforms });
  for (const role of [null, 'surface', '__proto__', 'constructor']) assert.throws(() => make({}, role));
  for (const tier of [null, 'medium-ish', ['LOW']]) assert.throws(() => make({}, 'pool', tier));
  for (const uniforms of [null, [], { uTime: { value: NaN } }, { uTime: { value: Number.MAX_VALUE } },
    { uFocus: { value: [1,2,3] } },
    { uSunDir: { value: new Vector3() } }, { uWaterColor: { value: 'blue' } },
    { uWaterColor: { value: new Color(1, NaN, 1) } }, { uOpacity: { value: 1.5 } },
    { uThicknessM: { value: -1 } }]) assert.throws(() => make(uniforms), /fixture|uniforms/);
});

test('malformed late parts fail before borrowing anything or changing the root', () => {
  const root = new Group();
  let calls = 0;
  const options = { materialFor() { calls++; throw new Error('unexpected borrow'); } };
  for (const corrupt of [
    p => { p.role = 'surface'; }, p => { p.positions = Array.from(p.positions); },
    p => { p.normals[1] = NaN; }, p => { p.normals.fill(0, 0, 3); },
    p => { p.uv = p.uv.slice(1); }, p => { p.uv[2] = Infinity; },
    p => { p.flow = p.flow.slice(1); }, p => { p.flow[0] = 1.1; },
    p => { p.flow[1] = -0.2; }, p => { p.flow[2] = -0.1; }, p => { p.flow[3] = NaN; },
    p => { p.indices = Uint16Array.from(p.indices); }, p => { p.indices[0] = 5; },
    p => { p.indices = p.indices.slice(1); }, p => { p.indices[0] = p.indices[1]; },
    p => { p.positions.fill(0); },
  ]) {
    const part = basin();
    corrupt(part);
    assert.throws(() => bindWaterBatch(root, [strip(), part], options), /Water part 1/);
  }
  assert.throws(() => bindWaterBatch(root, Array(1), options), /Water part 0/);
  assert.throws(() => bindWaterBatch(root, [basin()], { ...options, tier: 'unknown' }), /batch/);
  assert.throws(() => bindWaterBatch(root, null, options), /batch/);
  assert.throws(() => bindWaterBatch({}, [], options), /batch/);
  assert.throws(() => bindWaterBatch(root, [], {}), /batch/);
  assert.equal(calls, 0);
  assert.equal(root.children.length, 0);
});

test('an explicit empty level borrows nothing and supports detached repeated disposal', () => {
  const batch = bindWaterBatch(new Group(), [], { materialFor: () => assert.fail('empty level') });
  assert.equal(batch.meshes.length, 0);
  assert.ok(batch.update(frame).ok);
  const { dispose } = batch;
  assert.ok(dispose().ok && dispose().ok);
  assert.deepEqual(batch.update(frame), { ok: false, reason: 'disposed' });
});

test('invalid frames never partially hide meshes or mutate borrowed uniforms', t => {
  const batch = bindWaterBatch(new Group(), [basin(), strip()], { materialFor: registry(t) });
  t.after(batch.dispose);
  batch.update(frame);
  for (const change of [{ seconds: NaN }, { seconds: Infinity }, { seconds: Number.MAX_VALUE },
    { seconds: -1 }, { visible: 0 }, { focus: [1, 2] }, { focus: [1, , 3] }, { focus: [0, NaN, 0] }]) {
    const result = batch.update({ seconds: 99, focus: [5,6,7], visible: false, ...change });
    assert.deepEqual(result, { ok: false, reason: 'invalid-frame' });
  }
  assert.equal(batch.update(null).ok, false);
  for (const mesh of batch.meshes) {
    assert.ok(mesh.visible);
    assert.equal(mesh.material.uniforms.uTime.value, frame.seconds);
    assert.deepEqual(mesh.material.uniforms.uFocus.value.toArray(), frame.focus);
  }
  assert.ok(batch.update({ ...frame, seconds: 0 }).ok);
});

test('invalid shared cells after checkout reject the frame and recover after replacement', t => {
  const batch = bindWaterBatch(new Group(), [basin(), strip()], { materialFor: registry(t) });
  t.after(batch.dispose);
  assert.ok(batch.update(frame).ok);
  const [first, second] = batch.meshes;
  const cells = second.material.uniforms;
  const next = { seconds: 6, focus: [7,8,9], visible: false };
  cells.uFocus.value = null;
  assert.deepEqual(batch.update(next), { ok: false, reason: 'invalid-uniform' });
  cells.uFocus.value = new Vector3();
  cells.uTime.value = NaN;
  assert.deepEqual(batch.update(next), { ok: false, reason: 'invalid-uniform' });
  assert.equal(first.material.uniforms.uTime.value, frame.seconds);
  assert.deepEqual(first.material.uniforms.uFocus.value.toArray(), frame.focus);
  assert.ok(first.visible && second.visible);
  cells.uTime.value = 0;
  assert.ok(batch.update(next).ok);
  assert.deepEqual(cells.uFocus.value.toArray(), next.focus);
});

test('a rejected partial frame restores independent clocks, focus vectors and visibility', t => {
  for (const lock of [
    mesh => Object.freeze(mesh.material.uniforms.uFocus.value),
    mesh => Object.defineProperty(mesh.material.uniforms.uFocus.value, 'z', { writable: false }),
    mesh => Object.defineProperty(mesh, 'visible', { writable: false }),
  ]) {
    const batch = bindWaterBatch(new Group(), [basin(), strip()], { materialFor: registry(t) });
    t.after(batch.dispose);
    assert.ok(batch.update(frame).ok);
    lock(batch.meshes[1]);
    assert.deepEqual(batch.update({ seconds: 6, focus: [7,8,9], visible: false }), { ok: false, reason: 'frame-write' });
    for (const mesh of batch.meshes) {
      assert.equal(mesh.material.uniforms.uTime.value, frame.seconds);
      assert.deepEqual(mesh.material.uniforms.uFocus.value.toArray(), frame.focus);
      assert.ok(mesh.visible);
    }
  }
});

test('late material lookup failure frees staged geometry without attaching or disposing a loan', t => {
  const root = new Group(), sibling = new Object3D(), loan = new MeshBasicMaterial();
  root.add(sibling);
  let released = 0, added = 0;
  loan.addEventListener('dispose', () => released++);
  root.addEventListener('childadded', () => added++);
  const cleanup = t.mock.method(BufferGeometry.prototype, 'dispose');
  for (const fail of [() => { throw new Error('registry closed'); }, () => null, () => ({})]) {
    assert.throws(() => bindWaterBatch(root, [basin(), strip()], {
      materialFor: role => role === 'pool' ? loan : fail(),
    }), /registry closed|Invalid water material/);
  }
  assert.equal(cleanup.mock.callCount(), 3);
  assert.equal(new Set(cleanup.mock.calls.map(c => c.this)).size, 3);
  assert.equal(released, 0);
  assert.equal(added, 0);
  assert.deepEqual(root.children, [sibling]);
  loan.dispose();
});

test('a childadded listener throwing after insertion rolls back every attachment including the failed one', t => {
  const root = new Group(), sibling = new Object3D(), attached = [], freed = [];
  root.add(sibling);
  let materialDisposals = 0;
  const fail = ({ child }) => {
    attached.push(child);
    child.geometry.addEventListener('dispose', () => freed.push(child.geometry));
    child.material.addEventListener('dispose', () => materialDisposals++);
    if (attached.length === 2) throw new Error('mount interrupted');
  };
  root.addEventListener('childadded', fail);
  const options = { materialFor: registry(t) };
  assert.throws(() => bindWaterBatch(root, [basin(), strip()], options), /mount interrupted/);
  assert.deepEqual(root.children, [sibling]);
  assert.equal(attached.length, 2);
  assert.ok(attached.every(m => m.parent === null));
  assert.deepEqual(freed, attached.map(m => m.geometry));
  assert.equal(materialDisposals, 0);
  root.removeEventListener('childadded', fail);
  const retry = bindWaterBatch(root, [basin(), strip()], options);
  assert.equal(root.children.length, 3);
  retry.dispose();
  assert.deepEqual(root.children, [sibling]);
});

test('two bindings release only owned geometry exactly once even after reparenting and last checkout', () => {
  const root = new Group(), other = new Group();
  const material = fixtureWaterMaterial({ role: 'pool' });
  const options = { materialFor: () => material };
  const a = bindWaterBatch(root, [basin()], options), b = bindWaterBatch(root, [basin()], options);
  const [first] = a.meshes, [second] = b.meshes;
  let releases = 0, materialReleases = 0;
  for (const mesh of [first, second]) mesh.geometry.addEventListener('dispose', () => releases++);
  material.addEventListener('dispose', () => materialReleases++);
  other.add(first);
  assert.ok(a.dispose().ok && a.dispose().ok);
  assert.equal(releases, 1);
  assert.equal(materialReleases, 0);
  assert.equal(other.children.length, 0);
  assert.deepEqual(root.children, [second]);
  assert.ok(b.update(frame).ok);
  assert.equal(a.update({ ...frame, seconds: 88 }).ok, false);
  assert.equal(material.uniforms.uTime.value, frame.seconds);
  assert.ok(b.dispose().ok && b.dispose().ok);
  assert.equal(releases, 2);
  assert.equal(root.children.length, 0);
  assert.equal(materialReleases, 0);
  material.dispose();
  assert.equal(materialReleases, 1);
});

test('throwing and reentrant disposal observers cannot strand another role', t => {
  const root = new Group();
  const batch = bindWaterBatch(root, [strip(), basin()], { materialFor: registry(t) });
  let releases = 0;
  batch.meshes[0].geometry.addEventListener('dispose', () => {
    releases++;
    batch.dispose();
    throw new Error('observer failed');
  });
  batch.meshes[1].geometry.addEventListener('dispose', () => releases++);
  const result = batch.dispose();
  assert.equal(result.ok, false);
  assert.equal(result.reason, 'cleanup');
  assert.match(result.errors[0].message, /observer failed/);
  assert.ok(batch.dispose().ok);
  assert.equal(releases, 2);
  assert.equal(root.children.length, 0);
});
