/**
 * @file tests/turn22-voxel-paint.test.js
 * Turn 22 WP-22D verification suite: synchronous color callback support on
 * VoxelCraftGrid.set, strict validation before material/cell mutation,
 * constant fast-path and packColorHex fallback preservation, box/ellipsoid
 * sampling parity, 0.25 m voxelSizeMeters cap, AO/LOD consistency, and real
 * production asset callers.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import * as kernel from '../src/core/VoxelCraftKernel.js';
import { VoxelCraftGrid, buildCraftAssetHandle, packColorHex } from '../src/core/VoxelCraftKernel.js';
import { paint } from '../src/core/VoxelV3SurfaceCraft.js';
import {
  build as buildLamppost,
  entryId as lamppostEntryId,
} from '../src/content/packs/furnishings/urban_streets_lanterns_and_clutter/p5f_twinarm_iron_lamppost.js';
import {
  build as buildWatermill,
  entryId as watermillEntryId,
} from '../src/content/packs/labyrinth_structures/p4s2_karst_river_stonewheel_watermill.js';

function snapshotGrid(grid) {
  return {
    materialKeys: [...grid.materialKeys],
    matEntries: [...grid._matIndexByKey.entries()],
    cells: new Uint32Array(grid.cells),
  };
}

function assertGridUnchanged(grid, snap, label) {
  assert.deepEqual(grid.materialKeys, snap.materialKeys, `${label}: materialKeys mutated`);
  assert.deepEqual([...grid._matIndexByKey.entries()], snap.matEntries, `${label}: _matIndexByKey mutated`);
  assert.deepEqual(grid.cells, snap.cells, `${label}: cells mutated`);
}

function inspectUniqueRootFallback(buildFn, id, lodLevel) {
  const seen = new Set();
  let solid = 0;
  let fallback = 0;
  const handle = buildFn(id, {
    lodLevel,
    inspectGrid(grid, tag) {
      if (tag !== 'root' || seen.has(grid)) return;
      seen.add(grid);
      for (let i = 0; i < grid.cells.length; i += 1) {
        const val = grid.cells[i];
        if (val !== 0) {
          solid += 1;
          if ((val & 0x00ffffff) === 0xb8afa0) fallback += 1;
        }
      }
    },
  });
  return { handle, solid, fallback };
}

test('WP-22D-1: metal brush at (0,0,0) and all cells matches across set, box, and ellipsoid', () => {
  const metal = paint('metal', 0x654321);
  assert.equal(metal(0, 0, 0), 0x734c26);

  const tiny = new VoxelCraftGrid(2, 2, 2);
  tiny.set(0, 0, 0, metal);
  assert.equal(tiny.get(0, 0, 0) & 0x00ffffff, 0x734c26);
  assert.equal(tiny.get(0, 0, 0) >>> 24, 1);

  const kinds = ['metal', 'ashlar', 'timber', 'plaster', 'tile', 'silk', 'glaze'];
  for (const kind of kinds) {
    const brush = paint(kind, 0x654321);
    const gSet = new VoxelCraftGrid(4, 4, 4, { materialKeys: ['matte_voxel', 'iron'] });
    const gBox = new VoxelCraftGrid(4, 4, 4, { materialKeys: ['matte_voxel', 'iron'] });
    const gEll = new VoxelCraftGrid(4, 4, 4, { materialKeys: ['matte_voxel', 'iron'] });

    for (let y = 0; y < 4; y += 1) {
      for (let z = 0; z < 4; z += 1) {
        for (let x = 0; x < 4; x += 1) {
          gSet.set(x, y, z, brush, 'iron');
        }
      }
    }
    gBox.box(0, 0, 0, 3, 3, 3, brush, 'iron');
    gEll.ellipsoid(1.5, 1.5, 1.5, 4, 4, 4, brush, 'iron');

    assert.deepEqual(gSet.cells, gBox.cells, `${kind}: set must match box`);
    assert.deepEqual(gSet.cells, gEll.cells, `${kind}: set must match ellipsoid`);
  }
});

test('WP-22D-2: set rounds coordinates, normalizes -0, invokes once with 3 args, and skips out-of-bounds', () => {
  const grid = new VoxelCraftGrid(4, 4, 4);
  const calls = [];

  grid.set(0.6, 1.4, -0.4, function sample(...args) {
    calls.push({ self: this, args });
    return 0x224466;
  }, 'bronze');

  assert.equal(calls.length, 1);
  assert.equal(calls[0].self, undefined);
  assert.equal(calls[0].args.length, 3);
  assert.equal(Object.is(calls[0].args[0], 1), true);
  assert.equal(Object.is(calls[0].args[1], 1), true);
  assert.equal(Object.is(calls[0].args[2], 0), true);
  assert.equal(grid.get(1, 1, 0) & 0x00ffffff, 0x224466);
  assert.equal(grid.materialKeys[1], 'bronze');

  // -0.5 rounds to -0 in JS, which is in bounds at 0 and normalized to +0.
  calls.length = 0;
  grid.set(-0.5, 0, 0, (x, y, z) => {
    calls.push([x, y, z]);
    return 0x102030;
  });
  assert.equal(calls.length, 1);
  assert.equal(Object.is(calls[0][0], 0), true);
  assert.equal(grid.get(0, 0, 0) & 0x00ffffff, 0x102030);

  const snap = snapshotGrid(grid);
  let oobCalls = 0;
  const oobCoords = [
    [-1, 0, 0],
    [-0.6, 0, 0],
    [4, 0, 0],
    [3.5, 0, 0],
    [0, -0.6, 0],
    [0, 3.5, 0],
    [0, 0, -1],
    [0, 0, 4],
    [Number.NaN, 0, 0],
    [0, Number.POSITIVE_INFINITY, 0],
    [0, 0, Number.NEGATIVE_INFINITY],
  ];
  for (const [x, y, z] of oobCoords) {
    grid.set(x, y, z, () => {
      oobCalls += 1;
      throw new Error('must not run out of bounds');
    }, 'never_allocated_oob');
  }
  assert.equal(oobCalls, 0);
  assertGridUnchanged(grid, snap, 'out-of-bounds set');
});

test('WP-22D-3: set accepts finite numbers, valid 6-digit hex strings, and 3-element finite RGB arrays', () => {
  const grid = new VoxelCraftGrid(8, 2, 2);
  const validCases = [
    [0, 0x000000],
    [-0, 0x000000],
    [0x734c26, 0x734c26],
    [0xffffff, 0xffffff],
    [0x12345678, 0x345678],
    [-1, 0xffffff],
    [0x112233 + 0.9, packColorHex(0x112233 + 0.9)],
    ['#734c26', 0x734c26],
    ['#734C26', 0x734c26],
    ['  #734c26  ', 0x734c26],
    ['0x734c26', 0x734c26],
    ['0X734C26', 0x734c26],
    ['734c26', 0x734c26],
    ['#000000', 0x000000],
    ['ffffff', 0xffffff],
    [[0, 0, 0], 0x000000],
    [[1, 0, 0], 0xff0000],
    [[0.2, 0.4, 0.6], packColorHex([0.2, 0.4, 0.6])],
    [[115, 76, 38], 0x734c26],
    [[255, 128, 0], 0xff8000],
    [[0, 1, 2], 0x000102],
    [[-10, 300, 128], packColorHex([-10, 300, 128])],
  ];

  for (let i = 0; i < validCases.length; i += 1) {
    const [raw, expected] = validCases[i];
    const x = i % 8;
    const y = Math.floor(i / 8) % 2;
    const z = Math.floor(i / 16);
    grid.set(x, y, z, () => raw, 'painted');
    const packed = grid.get(x, y, z);
    assert.notEqual(packed, 0, `case ${i} must occupy cell even for pure black`);
    assert.equal(packed >>> 24, 2, `case ${i} matId`);
    assert.equal(packed & 0x00ffffff, expected, `case ${i} rgb`);
  }

  // Each RGB array slot is read once to avoid TOCTOU mismatch with getters.
  let reads = 0;
  const rgbWithGetter = [0, 128, 255];
  Object.defineProperty(rgbWithGetter, '0', {
    enumerable: true,
    get() {
      reads += 1;
      return reads === 1 ? 64 : Number.NaN;
    },
  });
  grid.set(0, 0, 0, () => rgbWithGetter, 'painted');
  assert.equal(reads, 1);
  assert.equal(grid.get(0, 0, 0) & 0x00ffffff, 0x4080ff);
});

test('WP-22D-4: set rejects bad values, nested functions, async/thenables, and throws without mutating state', async () => {
  const unhandled = [];
  const onUnhandled = (reason) => unhandled.push(reason);
  process.on('unhandledRejection', onUnhandled);

  try {
    const grid = new VoxelCraftGrid(3, 3, 3);
    grid.set(1, 1, 1, 0xaabbcc, 'existing_mat');
    const initialSnap = snapshotGrid(grid);

    let nestedCalls = 0;
    let thenCalls = 0;
    const nestedFn = () => {
      nestedCalls += 1;
      return 0x112233;
    };
    const nestedThenableFn = Object.assign(() => {
      nestedCalls += 1;
      return 0x112233;
    }, {
      then() {
        thenCalls += 1;
      },
    });
    const sparse = [1, 2, 3];
    delete sparse[1];

    const invalidReturns = [
      ['NaN', () => Number.NaN],
      ['Infinity', () => Number.POSITIVE_INFINITY],
      ['-Infinity', () => Number.NEGATIVE_INFINITY],
      ['empty string', () => ''],
      ['blank string', () => '   '],
      ['hash only', () => '#'],
      ['0x only', () => '0x'],
      ['2-digit hex', () => '#12'],
      ['3-digit hex', () => '#123'],
      ['5-digit hex', () => '#12345'],
      ['7-digit hex', () => '#1234567'],
      ['8-digit hex', () => '#12345678'],
      ['short word bad', () => 'bad'],
      ['color name', () => 'red'],
      ['non-hex chars', () => '#gggggg'],
      ['trailing garbage', () => '#12zzzz'],
      ['trailing suffix', () => '123456xyz'],
      ['double prefix #0x', () => '#0x123456'],
      ['double prefix ##', () => '##123456'],
      ['negative hex string', () => '-0x123456'],
      ['plus hex string', () => '+123456'],
      ['space after hash', () => '# 123456'],
      ['css rgb()', () => 'rgb(1,2,3)'],
      ['empty array', () => []],
      ['2-element array', () => [1, 2]],
      ['4-element array', () => [1, 2, 3, 4]],
      ['array NaN', () => [Number.NaN, 0, 0]],
      ['array Infinity', () => [0, Number.POSITIVE_INFINITY, 0]],
      ['array -Infinity', () => [0, 0, Number.NEGATIVE_INFINITY]],
      ['array strings', () => ['1', '2', '3']],
      ['array null', () => [null, 0, 0]],
      ['array undefined', () => [undefined, 0, 0]],
      ['array booleans', () => [true, false, 0]],
      ['sparse array', () => sparse],
      ['unfilled Array(3)', () => new Array(3)],
      ['null', () => null],
      ['undefined', () => undefined],
      ['true', () => true],
      ['false', () => false],
      ['plain object', () => ({})],
      ['null-proto object', () => Object.create(null)],
      ['rgb object', () => ({ r: 255, g: 0, b: 0 })],
      ['Uint8Array', () => new Uint8Array([1, 2, 3])],
      ['boxed Number', () => new Number(0x123456)],
      ['boxed String', () => new String('#123456')],
      ['bigint', () => 0x123456n],
      ['symbol', () => Symbol('color')],
      ['generator', function* gen() { yield 0x123456; }],
      ['class constructor', () => class ColorClass {}],
      ['nested function', () => nestedFn],
      ['nested function with then', () => nestedThenableFn],
      ['async resolved', async () => 0x123456],
      ['async rejected', async () => { throw new Error('async-boom'); }],
      ['Promise.resolve', () => Promise.resolve(0x123456)],
      ['Promise.reject', () => Promise.reject(new Error('reject-boom'))],
      ['pending Promise', () => new Promise(() => {})],
      ['thenable object', () => ({ then() { thenCalls += 1; } })],
      ['thenable rgb array', () => Object.assign([255, 0, 0], { then() { thenCalls += 1; } })],
      ['fake Promise.prototype', () => Object.create(Promise.prototype)],
    ];

    for (const [label, fn] of invalidReturns) {
      let invokeCount = 0;
      const wrapped = (x, y, z) => {
        invokeCount += 1;
        return fn(x, y, z);
      };
      // Test both empty cell (0,0,0) and pre-occupied cell (1,1,1).
      assert.throws(() => grid.set(0, 0, 0, wrapped, `bad_${label}`), TypeError, `${label} empty`);
      assert.throws(() => grid.set(1, 1, 1, wrapped, `bad_${label}`), TypeError, `${label} occupied`);
      assert.equal(invokeCount, 2, `${label}: callback must be invoked once per in-bounds set`);
      assertGridUnchanged(grid, initialSnap, label);
    }

    assert.equal(nestedCalls, 0, 'nested returned function must never be invoked');
    assert.equal(thenCalls, 0, 'custom thenable.then must never be invoked');

    // Synchronous throw propagates the exact original error and skips _resolveMatId.
    const boom = new Error('sync-boom');
    let matCoerced = 0;
    const matKeyProbe = {
      toString() {
        matCoerced += 1;
        return 'should_not_exist';
      },
    };
    assert.throws(
      () => grid.set(1, 1, 1, () => { throw boom; }, matKeyProbe),
      (err) => err === boom
    );
    assert.equal(matCoerced, 0, '_resolveMatId must not run when callback throws');
    assertGridUnchanged(grid, initialSnap, 'sync throw');

    // Getter on then throwing also propagates cleanly without mutation.
    const getterErr = new Error('then-getter-boom');
    assert.throws(
      () => grid.set(1, 1, 1, () => ({ get then() { throw getterErr; } }), matKeyProbe),
      (err) => err === getterErr
    );
    assert.equal(matCoerced, 0);
    assertGridUnchanged(grid, initialSnap, 'then getter throw');

    // Passing a class constructor directly throws TypeError without mutating state.
    class ColorCtor {}
    assert.throws(() => grid.set(1, 1, 1, ColorCtor, matKeyProbe), TypeError);
    assert.equal(matCoerced, 0);
    assertGridUnchanged(grid, initialSnap, 'class constructor callback');

    // Let microtasks/check phase drain to confirm zero unhandled rejections.
    await new Promise((resolve) => setImmediate(resolve));
    assert.deepEqual(unhandled, []);
  } finally {
    process.off('unhandledRejection', onUnhandled);
  }
});

test('WP-22D-5: global packColorHex fallback and constant set fast path remain unchanged', () => {
  assert.equal(packColorHex(null), 0xb8afa0);
  assert.equal(packColorHex(undefined), 0xb8afa0);
  assert.equal(packColorHex('invalid'), 0xb8afa0);
  assert.equal(packColorHex(() => 0x112233), 0xb8afa0);
  assert.equal(packColorHex(Number.NaN), 0xb8afa0);
  assert.equal(packColorHex('#12zzzz'), 0x12);
  assert.equal(packColorHex([Number.NaN, 0, 0]), 0);

  const grid = new VoxelCraftGrid(3, 3, 3);
  grid.set(0, 0, 0, null, 'fallback_mat');
  assert.equal(grid.get(0, 0, 0) & 0x00ffffff, 0xb8afa0);
  assert.equal(grid.materialKeys[1], 'fallback_mat');

  grid.set(1, 0, 0, 0x336699, 'steel');
  assert.equal(grid.get(1, 0, 0) & 0x00ffffff, 0x336699);
  assert.equal(grid.materialKeys[2], 'steel');
});

test('WP-22D-6: box, ellipsoid, sculptThinMembrane, and sculptTaperedSpine keep sampling counts, args, and do not invoke nested functions', () => {
  const gBox = new VoxelCraftGrid(4, 4, 4);
  const boxArgs = [];
  gBox.box(1, 1, 1, 2, 2, 1, (...args) => {
    boxArgs.push(args);
    return 0x445566;
  });
  assert.equal(boxArgs.length, 4);
  for (const args of boxArgs) assert.equal(args.length, 3);

  const gEll = new VoxelCraftGrid(5, 5, 5);
  let setWrapperCalls = 0;
  const origSet = gEll.set.bind(gEll);
  gEll.set = (...args) => {
    setWrapperCalls += 1;
    return origSet(...args);
  };
  const ellArgs = [];
  gEll.ellipsoid(2, 2, 2, 1.0, 1.0, 1.0, (...args) => {
    ellArgs.push(args);
    return '#734c26';
  });
  // Unit sphere of radius 1 centered at (2,2,2) contains center + 6 axis neighbors = 7 cells.
  assert.equal(ellArgs.length, 7);
  assert.equal(setWrapperCalls, 7);
  for (const args of ellArgs) assert.equal(args.length, 6);
  const centerCall = ellArgs.find(([x, y, z]) => x === 2 && y === 2 && z === 2);
  assert.deepEqual(centerCall, [2, 2, 2, 0, 0, 0]);
  assert.equal(gEll.get(2, 2, 2) & 0x00ffffff, 0x734c26);

  // Fully out-of-bounds ellipsoid must not invoke callback.
  let oobEllCalls = 0;
  gEll.ellipsoid(-10, 2, 2, 1, 1, 1, () => {
    oobEllCalls += 1;
    return 0xffffff;
  });
  assert.equal(oobEllCalls, 0);

  // Returning a nested function from ellipsoid must not be double-invoked by set.
  let nestedEllCalls = 0;
  const gEllNested = new VoxelCraftGrid(3, 3, 3);
  gEllNested.ellipsoid(1, 1, 1, 0.5, 0.5, 0.5, () => () => {
    nestedEllCalls += 1;
    return 0x112233;
  });
  assert.equal(nestedEllCalls, 0);
  assert.equal(gEllNested.get(1, 1, 1) & 0x00ffffff, 0xb8afa0);

  // Returning a nested function from sculptThinMembrane (thickness 2) must not be invoked.
  let nestedMemCalls = 0;
  const gMem = new VoxelCraftGrid(6, 6, 6);
  gMem.sculptThinMembrane(
    { x: 1, y: 1, z: 1 },
    { x: 4, y: 1, z: 1 },
    { x: 1, y: 4, z: 1 },
    {
      steps: 8,
      thickness: 2,
      colorFn: () => () => {
        nestedMemCalls += 1;
        return 0x112233;
      },
    }
  );
  assert.equal(nestedMemCalls, 0);

  // sculptTaperedSpine keeps all 7 args (x, y, z, globalT, dx, dy, dz) and skips nested functions.
  const gSpine = new VoxelCraftGrid(6, 6, 6);
  let nestedSpineCalls = 0;
  const spineArgLengths = new Set();
  gSpine.sculptTaperedSpine(
    [
      { x: 2, y: 2, z: 2, r: 0.6 },
      { x: 3, y: 2, z: 2, r: 0.6 },
    ],
    {
      stepsPerSeg: 4,
      colorFn: (...args) => {
        spineArgLengths.add(args.length);
        return () => {
          nestedSpineCalls += 1;
          return 0x112233;
        };
      },
    }
  );
  assert.deepEqual([...spineArgLengths], [7]);
  assert.equal(nestedSpineCalls, 0);
});

test('WP-22D-7: voxelSizeMeters 0.25 m cap and bounds remain preserved', () => {
  assert.equal(new VoxelCraftGrid(4, 4, 4, { voxelSizeMeters: 0.4 }).voxelSizeMeters, 0.25);
  assert.equal(new VoxelCraftGrid(4, 4, 4, { voxelSizeMeters: 1.0 }).voxelSizeMeters, 0.25);
  assert.equal(new VoxelCraftGrid(4, 4, 4, { voxelSizeMeters: 0.25 }).voxelSizeMeters, 0.25);
  assert.equal(new VoxelCraftGrid(4, 4, 4, { voxelSizeMeters: 0.001 }).voxelSizeMeters, 0.005);
  assert.equal(new VoxelCraftGrid(4, 4, 4, { voxelSizeMeters: 0 }).voxelSizeMeters, 0.04);
});

test('WP-22D-8: concave L-volume painted via set matches box across AO, greedy meshing, and LOD0/1/2', () => {
  const brush = paint('ashlar', 0x7c7468);
  const gSet = new VoxelCraftGrid(8, 8, 8, { voxelSizeMeters: 0.05 });
  const gBox = new VoxelCraftGrid(8, 8, 8, { voxelSizeMeters: 0.05 });
  const gFlat = new VoxelCraftGrid(8, 8, 8, { voxelSizeMeters: 0.05 });

  // Fill an L-shaped concave solid to exercise 26-neighbor AO corners.
  const inShape = (x, y, z) => (y < 4) || (x < 4 && z < 4);
  for (let y = 0; y < 8; y += 1) {
    for (let z = 0; z < 8; z += 1) {
      for (let x = 0; x < 8; x += 1) {
        if (!inShape(x, y, z)) continue;
        gSet.set(x, y, z, brush, 'stone');
        gFlat.set(x, y, z, 0xb8afa0, 'stone');
      }
    }
  }
  gBox.box(0, 0, 0, 7, 3, 7, brush, 'stone');
  gBox.box(0, 4, 0, 3, 7, 3, brush, 'stone');

  assert.deepEqual(gSet.cells, gBox.cells);

  for (const lodLevel of [0, 1, 2]) {
    const hSet = buildCraftAssetHandle('t22_set', gSet, { lodLevel });
    const hBox = buildCraftAssetHandle('t22_box', gBox, { lodLevel });
    assert.deepEqual(hSet.stats, hBox.stats, `LOD${lodLevel} stats mismatch`);
    assert.deepEqual(hSet.bounds, hBox.bounds, `LOD${lodLevel} bounds mismatch`);
    assert.equal(hSet.object3D.buffers.length, hBox.object3D.buffers.length);
    for (let i = 0; i < hSet.object3D.buffers.length; i += 1) {
      const a = hSet.object3D.buffers[i];
      const b = hBox.object3D.buffers[i];
      assert.equal(a.materialKey, b.materialKey);
      assert.deepEqual(a.positions, b.positions);
      assert.deepEqual(a.normals, b.normals);
      assert.deepEqual(a.colors, b.colors);
      assert.deepEqual(a.indices, b.indices);
    }
    hSet.dispose();
    hBox.dispose();
    assert.equal(hSet.isDisposed(), true);
    hSet.dispose();
    assert.equal(hSet.isDisposed(), true);
  }

  // Multi-color brush preserves occupancy, raw faces, and bounds while splitting greedy quads.
  const mSet = gSet.meshWithBakedAO({ lodStep: 1 });
  const mFlat = gFlat.meshWithBakedAO({ lodStep: 1 });
  assert.equal(mSet.stats.solidVoxels, mFlat.stats.solidVoxels);
  assert.equal(mSet.stats.rawExposedFaceCount, mFlat.stats.rawExposedFaceCount);
  assert.deepEqual(mSet.bounds, mFlat.bounds);
  assert.ok(mSet.stats.distinctColorCount > 1);
  assert.equal(mFlat.stats.distinctColorCount, 1);
  assert.ok(mSet.stats.quadCount > mFlat.stats.quadCount);
  assert.ok(mSet.stats.aoModulatedVertexRatio > 0);
});

test('WP-22D-9: real production asset callers recover brush colors without altering occupancy or raw faces', () => {
  const lamp0 = inspectUniqueRootFallback(buildLamppost, lamppostEntryId, 0);
  const lamp1 = inspectUniqueRootFallback(buildLamppost, lamppostEntryId, 1);
  try {
    assert.equal(lamp0.solid, 12025);
    assert.equal(lamp0.fallback, 0, 'lamppost must eliminate all 0xb8afa0 fallback cells from set(fn)');
    assert.equal(lamp0.handle.stats.rawExposedFaceCount, 9428);
    assert.equal(lamp0.handle.stats.drawCalls, 2);
    assert.ok(lamp0.handle.stats.distinctColorCount >= 80);
    assert.equal(lamp0.handle.stats.hasBakedAO, true);
    assert.ok(lamp0.handle.stats.aoModulatedVertexRatio > 0);

    assert.equal(lamp1.solid, 12025);
    assert.equal(lamp1.fallback, 0);
    assert.equal(lamp1.handle.stats.solidVoxels, 1995);
    assert.equal(lamp1.handle.stats.rawExposedFaceCount, 2712);
    assert.equal(lamp1.handle.stats.drawCalls, 2);
    assert.ok(lamp1.handle.stats.vertexCount < lamp0.handle.stats.vertexCount);
  } finally {
    lamp0.handle.dispose();
    lamp1.handle.dispose();
  }

  const mill0 = inspectUniqueRootFallback(buildWatermill, watermillEntryId, 0);
  const mill1 = inspectUniqueRootFallback(buildWatermill, watermillEntryId, 1);
  try {
    assert.equal(mill0.solid, 255228);
    // Remaining 36 cells come from ArchitecturalRelief.archRing passing constant undefined to box().
    assert.ok(mill0.fallback <= 36, `expected <= 36 constant-undefined fallback cells, got ${mill0.fallback}`);
    assert.equal(mill0.handle.stats.rawExposedFaceCount, 124446);
    assert.equal(mill0.handle.stats.drawCalls, 3);
    assert.ok(mill0.handle.stats.distinctColorCount > 112);
    assert.equal(mill0.handle.stats.hasBakedAO, true);
    assert.ok(mill0.handle.stats.aoModulatedVertexRatio > 0);

    assert.equal(mill1.solid, 255228);
    assert.equal(mill1.fallback, mill0.fallback);
    assert.equal(mill1.handle.stats.solidVoxels, 38976);
    assert.equal(mill1.handle.stats.rawExposedFaceCount, 31274);
    assert.equal(mill1.handle.stats.drawCalls, 3);
    assert.ok(mill1.handle.stats.vertexCount < mill0.handle.stats.vertexCount);
  } finally {
    mill0.handle.dispose();
    mill1.handle.dispose();
  }
});

test('WP-22D-10: VoxelCraftKernel adds zero new named exports and passes strict text hygiene', () => {
  assert.deepEqual(Object.keys(kernel).sort(), [
    'VoxelCraftGrid',
    'buildCraftAssetHandle',
    'computeCornerAOIndex',
    'default',
    'lerpColorHex',
    'packColorHex',
    'shadeColorHex',
    'translucentMask',
  ]);
  const src = fs.readFileSync(path.join(process.cwd(), 'src/core/VoxelCraftKernel.js'), 'utf8');
  assert.equal(/\s\u00b7|\u00b7\s/.test(src), false);
  assert.equal(/(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u.test(src), false);
});
