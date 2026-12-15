import test from 'node:test';
import assert from 'node:assert/strict';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { GpuResourceRegistry } from '../src/resources/GpuResourceRegistry.js';
import { rig } from '../src/core/VoxelV3RigKernel.js';
import { createRuntimePackLoader } from '../src/core/asset_runtime/RuntimePackLoader.js';
import { copyVoxelGeometry } from '../src/core/asset_runtime/SpecialMaterialChannels.js';
import { convertLandmark, FREEPORT_SHOWCASE_PACK_ID } from '../src/dev/lightingPreviewApp.js';
import { visualBuffers } from '../src/core/geometry/VisualBuffers.js';
import { BufferOwnership } from '../src/core/geometry/BufferOwnership.js';

const srgb = {colorSpace:'srgb'};
const linear = {colorSpace:'linear'};

function triangle(overrides = {}) {
  return {
    materialKey:'glass_window',
    positions:new Float32Array([1,0,0, 1,2,0, 1,0,3]),
    normals:new Float32Array([1,0,0, 1,0,0, 1,0,0]),
    colors:new Float32Array([0,0.5,1, 0.01,0.25,0.75, 1,1,1]),
    indices:new Uint16Array([0,1,2]),
    ...overrides,
  };
}

function outward({positions:p, normals:n, indices}) {
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i] * 3, b = indices[i + 1] * 3, c = indices[i + 2] * 3;
    const dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2];
    const x = p[c] - p[b], y = p[c + 1] - p[b + 1], z = p[c + 2] - p[b + 2];
    const dot = (dy*z - dz*y)*n[a] + (dz*x - dx*z)*n[a + 1] + (dx*y - dy*x)*n[a + 2];
    if (!(dot > 0)) assert.fail('Face disagrees with normal at index ' + i);
  }
}

test('local X reflection changes positions, normals, bounds and winding only on copies', () => {
  const raw = triangle(), before = structuredClone(raw);
  const handle = {object3D:{buffers:[raw]}, mesh:{subMeshes:[raw]}};
  const [plain] = visualBuffers(handle, linear);
  const [mirror] = visualBuffers(handle, {...linear, mirrored:true});
  assert.deepEqual(mirror.positions, new Float32Array([-1,0,0, -1,2,0, -1,0,3]));
  assert.deepEqual(mirror.normals, new Float32Array([-1,0,0, -1,0,0, -1,0,0]));
  assert.deepEqual(mirror.bounds, {min:{x:-1,y:0,z:0}, max:{x:-1,y:2,z:3}});
  assert.deepEqual(mirror.indices, new Uint16Array([0,2,1]));
  assert.deepEqual(plain.indices, raw.indices);
  outward(plain);
  outward(mirror);
  for (const key of ['positions','normals','colors','indices']) {
    assert.notEqual(plain[key].buffer, raw[key].buffer);
    assert.notEqual(plain[key].buffer, mirror[key].buffer);
    mirror[key].fill(0);
  }
  assert.deepEqual(raw, before);
  assert.deepEqual(visualBuffers(handle, linear), [plain]);
});

test('legacy mesh fixes reversed faces individually and keeps separate same-material parts', () => {
  const raw = triangle({indices:[0,1,2, 0,2,1]});
  const mesh = {subMeshes:[raw, triangle()]};
  for (const mirrored of [true,false]) {
    const rows = visualBuffers({object3D:{mesh}}, {...srgb, mirrored});
    assert.deepEqual(rows.map(row => row.materialKey), ['glass_window','glass_window']);
    rows.forEach(outward);
    assert.deepEqual([...rows[0].indices], mirrored ? [0,2,1, 0,2,1] : [0,1,2, 0,1,2]);
  }
  assert.deepEqual(raw.indices, [0,1,2, 0,2,1]);
});

test('wrapped attributes compute missing normals after indexing, retaining uncolored surfaces', () => {
  const geometry = {
    attributes:{position:{itemSize:3, count:4, array:[0,0,0, 1,0,0, 1,1,0, 0,1,0]}},
    index:{itemSize:1, array:new Uint32Array([0,1,2, 2,3,0])},
  };
  const part = {sharedMaterialKey:'wood', geometry};
  const [row] = visualBuffers({mesh:{subMeshes:[part]}}, {...srgb, mirrored:true});
  assert.equal(row.materialKey, 'wood');
  assert.equal(row.colors, null);
  assert.deepEqual(row.normals, new Float32Array([0,0,1, 0,0,1, 0,0,1, 0,0,1]));
  assert.deepEqual(row.indices, new Uint16Array([0,2,1, 2,0,3]));
  outward(row);
  const [loose] = visualBuffers({positions:[1,0,0, 1,2,0, 1,0,3]}, {...linear, mirrored:true});
  assert.deepEqual(loose.indices, new Uint16Array([0,2,1]));
  assert.equal(loose.normals[0], -1);
  outward(loose);
});

test('sRGB decodes once, linear HDR stays linear and RGBA alpha never receives gamma', () => {
  const source = triangle({colors:[0.5,0.01,1,0.5, 0,0,0,0, 1,1,1,1]});
  const [decoded] = visualBuffers({buffers:[source]}, srgb);
  assert.ok(Math.abs(decoded.colors[0] - 0.21404114) < 1e-7);
  assert.ok(Math.abs(decoded.colors[1] - 0.01 / 12.92) < 1e-7);
  assert.equal(decoded.colors[3], 0.5);
  assert.deepEqual(visualBuffers({buffers:[source]}, srgb), [decoded]);
  assert.deepEqual(visualBuffers(decoded, linear), [decoded]);
  const bytes = new Uint8Array([1,128,255,85, 0,0,0,0, 0,0,0,0]);
  const [rgba] = visualBuffers(triangle({colors:bytes}), srgb);
  assert.ok(Math.abs(rgba.colors[1] - 0.2158605) < 1e-7);
  assert.equal(rgba.colors[3], Math.fround(1 / 3));
  const hdr = triangle();
  hdr.colors[0] = 1.5;
  assert.deepEqual(visualBuffers(hdr, {colorSpace:'srgb-linear'})[0].colors, hdr.colors);
});

test('index width follows the vertex count through the 16-bit restart boundary', () => {
  for (const count of [65535,65536,65537]) {
    const positions = new Float32Array(count * 3);
    positions[3] = 1;
    positions[positions.length - 2] = 1;
    const [row] = visualBuffers({positions, indices:[0,1,count - 1]}, linear);
    assert.equal(row.indices.constructor, count === 65535 ? Uint16Array : Uint32Array);
    assert.equal(row.indices[2], count - 1);
    outward(row);
  }
});

test('rejects missing or unknown input space, malformed attributes and empty geometry', () => {
  for (const opts of [undefined, {}, {colorSpace:'auto'}, {...srgb, mirrored:1}])
    assert.throws(() => visualBuffers(triangle(), opts), /colorSpace/);
  for (const handle of [null, {}, {buffers:[]}, {mesh:{subMeshes:[]}}, {buffers:{}},
    {buffers:[{}]}, {buffers:[triangle(), null]}, {disposed:true, buffers:[triangle()]}])
    assert.throws(() => visualBuffers(handle, srgb));
  for (const bad of [{positions:[]}, {positions:[0,0,0]}, {positions:new Float32Array(10)},
    {normals:[1,0,0]}, {colors:[]}, {colors:new Float32Array(10)}, {indices:[]},
    {indices:[0,1]}, {positions:{itemSize:2, array:triangle().positions}},
    {colors:{count:4, array:triangle().colors}}, {colors:new Float32Array(9).fill(5)}])
    assert.throws(() => visualBuffers(triangle(bad), srgb));
});

test('rejects non-finite and out-of-range input before typed array coercion', () => {
  for (const index of [-1,3,65536,2 ** 32,0.4,NaN,Infinity,'2'])
    assert.throws(() => visualBuffers(triangle({indices:[0,1,index]}), linear), /index/);
  for (const key of ['positions','normals','colors']) {
    for (const value of [Infinity,NaN,-Infinity,Number.MAX_VALUE,'0',null]) {
      const array = [...triangle()[key]];
      array[8] = value;
      assert.throws(() => visualBuffers(triangle({[key]:array}), linear), /finite/);
    }
  }
});

test('joint-local calls preserve empty pivots, independent wheels and their bindings', () => {
  const frame = rig('axle', 0.1, 'wagon');
  frame.bone('root', null, [0,0,0]);
  for (const x of [-4,4]) frame.bone(x < 0 ? 'wheel_L' : 'wheel_R', 'root',
    [x,0,0], [3,3,3], [1,1,1], g => g.box(0,0,0,2,2,2,0x554433));
  const handle = frame.complete();
  try {
    const [left, right] = handle.object3D.children;
    const pivot = {...left.position};
    left.object3D = {name:'bound pivot'};
    assert.deepEqual(visualBuffers(handle, srgb), []);
    const a = visualBuffers(left, srgb), b = visualBuffers(right, srgb);
    assert.equal(a.length, 1);
    assert.deepEqual(a, b);
    assert.notEqual(a[0].positions.buffer, b[0].positions.buffer);
    assert.deepEqual(left.position, pivot);
    assert.equal(left.object3D.name, 'bound pivot');
    assert.notEqual(left.position.x, right.position.x);
  } finally { handle.dispose(); }
});

test('budget counter keeps child materials and its copies survive raw handle disposal', async () => {
  const loader = createRuntimePackLoader();
  try {
    const {entries} = await loader.loadPack('pack_c1_furnishings_interior_fixtures');
    const entry = entries.find(e => e.id === 'c1_furn_oak_abacus_shop_counter');
    const handle = entry.buildVisual({contractBudget:true});
    const {children} = handle.object3D;
    const count = handle.stats.vertexCount;
    let rows;
    try {
      assert.deepEqual(visualBuffers(handle, srgb), []);
      rows = children.map(child => {
        const [row] = visualBuffers(child, srgb);
        assert.equal(row.materialKey, child.materialKey);
        assert.notEqual(row.positions.buffer, child.geometry.attributes.position.array.buffer);
        return row;
      });
    } finally { handle.dispose(); }
    assert.ok(rows.length > 1);
    rows.forEach(outward);
    assert.equal(rows.reduce((n,row) => n + row.positions.length / 3, 0), count);
  } finally { loader.dispose(); }
});

for (const id of ['c9_fpt_bronze_tide_clock_arch', 'c9_fpt_octagonal_auction_hall']) {
  for (const contractBudget of [false,true]) {
    test(id + (contractBudget ? ' legacy budget submeshes' : ' V3 buffers'), async () => {
      const loader = createRuntimePackLoader();
      try {
        const {entries} = await loader.loadPack(FREEPORT_SHOWCASE_PACK_ID);
        const entry = entries.find(e => e.id === id);
        const handle = entry.buildVisual({contractBudget, variantSeed:909});
        try {
          assert.equal(handle.assetId, id);
          assert.equal(handle.craftTier, contractBudget ? 'v2_sculpted' : 'v3_mastercraft');
          const source = contractBudget ? handle.mesh.subMeshes : handle.object3D.buffers;
          const rows = visualBuffers(handle, srgb);
          assert.deepEqual(rows.map(r => r.materialKey), source.map(b => b.materialKey));
          assert.equal(rows.length, handle.stats.drawCalls);
          assert.equal(rows.reduce((n,r) => n + r.positions.length / 3, 0), handle.stats.vertexCount);
          assert.equal(rows.reduce((n,r) => n + r.indices.length / 3, 0), handle.stats.triangleCount);
          assert.ok(rows.some(r => r.indices instanceof Uint16Array));
          if (!contractBudget) assert.ok(rows.some(r => r.indices instanceof Uint32Array));
          // Budget handles expose both shapes. Exercise the legacy-only path as well.
          const input = contractBudget ? {mesh:handle.mesh} : handle;
          if (contractBudget) assert.deepEqual(visualBuffers(input, srgb), rows);
          const {geometries} = convertLandmark(input, {pbr:null, emissive:null});
          try {
            assert.equal(geometries.length, rows.length);
            rows.forEach((row, i) => {
              const ref = geometries[i];
              outward(row);
              assert.deepEqual(row.positions, ref.attributes.position.array);
              assert.deepEqual(row.normals, ref.attributes.normal.array);
              for (const side of ['min','max'])
                assert.deepEqual(row.bounds[side], {...ref.boundingBox[side]});
              // Emissive gain and shader attributes remain lighting-preview policy.
              if (ref.attributes.aMetal) assert.deepEqual(row.colors, ref.attributes.color.array);
              for (const key of ['positions','normals','colors','indices'])
                assert.notEqual(row[key].buffer, source[i][key].buffer);
            });
          } finally { for (const geo of geometries) geo.dispose(); }
        } finally { handle.dispose(); }
      } finally { loader.dispose(); }
    });
  }
}

test('two instances share one geometry until their last release, then reacquire fresh', () => {
  const scope = new ResourceScope('world');
  const owner = new BufferOwnership({scope, createGeometry:copyVoxelGeometry});
  const [row] = visualBuffers(triangle(), srgb);
  const a = owner.acquire('arch/base', row), b = owner.acquire('arch/base', row);
  assert.equal(a.geometry, b.geometry);
  assert.equal(scope.getStats().countsByKind.geometry, 1);
  let disposals = 0;
  a.geometry.addEventListener('dispose', () => disposals++);
  a.release();
  a.release();
  assert.equal(disposals, 0);
  assert.deepEqual(b.geometry.attributes.color.array, row.colors);
  b.release();
  assert.equal(disposals, 1);
  assert.equal(scope.getStats().activeHandles, 0);
  const fresh = owner.acquire('arch/base', row);
  assert.notEqual(fresh.geometry, a.geometry);
  b.release();
  assert.equal(scope.getStats().activeHandles, 1);
  owner.dispose();
  owner.dispose();
  fresh.release();
  assert.equal(scope.getStats().activeHandles, 0);
  assert.equal(scope.getStats().activeCallbacks, 0);
  assert.equal(scope.disposed, false);
  scope.dispose();
  assert.equal(disposals, 1);
});

test('borrowed geometry is never registered or destroyed, including during scope shutdown', () => {
  const scope = new ResourceScope('gallery');
  let disposed = 0;
  const geometry = {dispose() { disposed++; }};
  const owner = new BufferOwnership({scope, createGeometry:() => ({geometry, owned:false})});
  const a = owner.acquire('library', triangle()), b = owner.acquire('library', triangle());
  assert.equal(a.geometry, geometry);
  assert.equal(b.geometry, geometry);
  assert.equal(scope.getStats().activeHandles, 0);
  b.release();
  a.release();
  const late = owner.acquire('library', triangle());
  scope.dispose();
  late.release();
  owner.dispose();
  assert.equal(disposed, 0);
  assert.throws(() => owner.acquire('library', triangle()), /disposed/);
});

test('an independent scope reference survives owner teardown with outstanding users', () => {
  const scope = new ResourceScope('interior');
  let disposed = 0;
  const owner = new BufferOwnership({scope, createGeometry:() => ({dispose() { disposed++; }})});
  const first = owner.acquire('room', triangle());
  const second = owner.acquire('room', triangle());
  const external = scope.retain(first.geometry, {kind:'geometry'});
  owner.dispose();
  first.release();
  second.release();
  assert.equal(disposed, 0);
  assert.equal(external.refCount, 1);
  external.release();
  scope.dispose();
  assert.equal(disposed, 1);
});

test('a disposal listener cannot reacquire the closing geometry before scope callbacks run', () => {
  const scope = new ResourceScope('closing');
  const owner = new BufferOwnership({scope, createGeometry:copyVoxelGeometry});
  const lease = owner.acquire('panel', triangle());
  let outcome;
  lease.geometry.addEventListener('dispose', () => {
    try { outcome = owner.acquire('panel', triangle()); }
    catch (error) { outcome = error; }
  });
  assert.deepEqual(scope.dispose().errors, []);
  assert.match(outcome?.message, /disposed/);
  lease.release();
});

test('session switch isolates identical keys and late releases in both scope implementations', () => {
  const registry = new GpuResourceRegistry();
  for (const open of [id => new ResourceScope(id), id => registry.createSessionScope(id)]) {
    const events = [];
    const session = id => {
      const scope = open(id);
      const owner = new BufferOwnership({scope, createGeometry:() => ({
        geometry:{dispose() { events.push(id); }}, owned:true,
      })});
      return {scope, owner, lease:owner.acquire('same', triangle())};
    };
    const a = session('first'), b = session('second');
    assert.notEqual(a.lease.geometry, b.lease.geometry);
    a.scope.dispose();
    a.scope.dispose();
    a.owner.dispose();
    a.lease.release();
    assert.deepEqual(events, ['first']);
    assert.throws(() => a.owner.acquire('same', triangle()), /disposed/);
    assert.equal(b.scope.getStats().activeHandles, 1);
    b.lease.release();
    b.scope.dispose();
    assert.deepEqual(events, ['first','second']);
  }
  assert.equal(registry.getStats().totalTrackedEntries, 0);
});

test('rejects invalid setup and failed or recursive factories leave the key available', () => {
  const scope = new ResourceScope();
  assert.throws(() => new BufferOwnership({scope}), /setup/);
  assert.throws(() => new BufferOwnership({scope:{}, createGeometry:copyVoxelGeometry}), /setup/);
  assert.equal(scope.getStats().activeCallbacks, 0);
  let attempts = 0, disposed = 0;
  const owner = new BufferOwnership({scope, createGeometry(row) {
    attempts++;
    if (attempts === 1) return owner.acquire('part', row);
    if (attempts === 2) throw Error('allocation failed');
    if (attempts === 3) return {geometry:{}};
    return {dispose() { disposed++; }};
  }});
  assert.throws(() => owner.acquire(' ', triangle()), /key/);
  assert.throws(() => owner.acquire('part', null), /row/);
  for (const error of [/Recursive/, /allocation/, /ownership/])
    assert.throws(() => owner.acquire('part', triangle()), error);
  assert.equal(scope.getStats().activeHandles, 0);
  owner.acquire('part', triangle());
  scope.dispose();
  assert.equal(disposed, 1);
  assert.throws(() => new BufferOwnership({scope, createGeometry:copyVoxelGeometry}), /disposed/);
});

test('teardown inside a factory rolls back only newly owned geometry', () => {
  for (const owned of [true,false]) {
    const scope = new ResourceScope();
    let disposed = 0;
    const owner = new BufferOwnership({scope, createGeometry() {
      scope.dispose();
      return {geometry:{dispose() { disposed++; }}, owned};
    }});
    assert.throws(() => owner.acquire('late', triangle()), /disposed/);
    owner.dispose();
    assert.equal(disposed, owned ? 1 : 0);
    assert.equal(scope.getStats().activeHandles, 0);
  }
});
