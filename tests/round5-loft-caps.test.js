import test from 'node:test';
import assert from 'node:assert/strict';
import {
  axialProfile, createAnatomicalSculptor, loftAnatomical, loftAnatomicalPlug, loftSocketPlug, sculptor, sweepTransportTube,
} from '../src/core/creature_motion/AnatomyLoft.js';
import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';
import { buildVisual as buildDonkey } from '../src/content/packs/pets/p3f_pack_grey_donkey.js';
import { buildVisual as buildHound } from '../src/content/packs/pets/p3f_courtyard_yellow_hound.js';

const profile = axialProfile([[0, 0, 8, 7], [10, 0, 8, 7]]);

function layers(opts, start = 0, end = 10) {
  const counts = new Map();
  loftAnatomical((x, y, z, color, mat) => {
    assert.equal(color, 0xb58264);
    assert.equal(mat, 'fur');
    counts.set(z, (counts.get(z) ?? 0) + 1);
  }, profile, start, end, (x, y, z) => {
    // Pack shaders such as shadeJadeArmor sample their strict profile again.
    profile(z);
    return { color: 0xb58264, mat: 'fur' };
  }, opts);
  return counts;
}

test('axial caps round both ends, keep authored slices and respect direction and flat overrides', () => {
  const flat = layers({ capStart: false, capEnd: 'flat' });
  assert.deepEqual([...flat.keys()], Array.from({ length: 11 }, (_, i) => i));
  const both = layers();
  assert.deepEqual(both, layers({ capStart: true, capEnd: 'hemisphere' }));
  for (const [z, count] of flat) assert.equal(both.get(z), count);
  for (const [edge, dir] of [[0, -1], [10, 1]]) {
    assert.ok(both.get(edge + dir) > both.get(edge + dir * 4));
    assert.ok(both.get(edge + dir * 4) > 0);
  }
  const dome = layers({ capStart: 'dome', capEnd: false }, 10, 0);
  assert.equal(Math.min(...dome.keys()), 0);
  assert.ok(Math.max(...dome.keys()) > Math.max(...both.keys()));
  const bevel = layers({ capStart: false, capEnd: 'bevel' });
  assert.ok(Math.max(...bevel.keys()) < Math.max(...both.keys()));
  assert.ok(bevel.get(11) < both.get(11));
});

test('tight grid fits the cap to available depth without rounding a clipped interior slice', () => {
  const fit = layers({ clipBounds: { lo: [-10, -10, -2], hi: [10, 10, 7] } });
  assert.equal(Math.min(...fit.keys()), -2);
  assert.ok(fit.get(-2) < fit.get(0) / 3);
  assert.equal(Math.max(...fit.keys()), 7);
  assert.equal(fit.get(7), fit.get(0));
});

test('nonfinite relief, tuft and padding never hollow or inflate a loft or transported sweep', () => {
  for (const draw of [
    (point, shade, opts) => loftAnatomical(point, profile, 0, 10, shade, opts),
    (point, shade, opts) => sweepTransportTube(point, [
      { x: 0, y: 0, z: 0, rx: 4, ry: 5 }, { x: 0, y: 2, z: 8, rx: 4, ry: 5 },
    ], shade, opts),
  ]) {
    function sample(relief) {
      const voxels = [];
      draw((x, y, z) => voxels.push([x, y, z]), (x, y, z, v, u, info) => {
        assert.ok([v, u, info.rho, info.tuftVal].every(Number.isFinite));
        return 0xffaa77;
      }, { relief, maxReliefPad: NaN });
      return voxels;
    }
    const clean = sample(() => 0);
    assert.ok(clean.length > 100);
    for (const bad of [NaN, Infinity, -Infinity]) {
      assert.deepEqual(sample(() => bad), clean);
      assert.deepEqual(sample(() => ({ disp: bad, tuftVal: bad })), clean);
    }
  }
});

test('both socket generations follow a rising neck at each voxel and keep the bend allowance', () => {
  const slope = axialProfile([[-20, -20, 8, 8], [20, 20, 8, 8]]);
  for (const dir of [-1, 1]) {
    const socket = loftSocketPlug(slope, 0, dir, 0.35, 3);
    assert.equal(socket.length, Math.ceil(8 * Math.tan(0.35)) + 3);
    socket.draw((plug, from, to) => {
      assert.equal(to - from + 1, socket.length);
      for (let z = from; z <= to; z++) {
        const [cy, rx, ry] = plug(z);
        assert.equal(cy, slope(z)[0]);
        assert.ok(rx > 1 && rx < 8 && ry === rx);
      }
      assert.ok(plug(dir)[1] > 7);
    }, 0x332211);
    const crossSections = new Map();
    const collar = loftAnatomicalPlug((x, y, z) => {
      if (x === 0) {
        const row = crossSections.get(z) ?? [];
        row.push(y);
        crossSections.set(z, row);
      }
    }, slope, 0, dir, 0.35, 0x332211, 3);
    assert.equal(crossSections.size, collar.length);
    for (const [z, row] of crossSections) assert.equal((row[0] + row.at(-1)) / 2, z);
  }
});

test('drawing a dark socket after an anatomical shell leaves existing skin intact', () => {
  for (const factory of [sculptor, createAnatomicalSculptor]) {
    const grid = new VoxelCraftGrid(21, 21, 21);
    const part = factory({ bone: (name, parent, pivot, dims, offset, draw) => draw?.(grid) });
    const trunk = axialProfile([[-10, -10, 8, 8], [10, 10, 8, 8]]);
    part('torso', 'root', [0, 0, 0], [-10, -10, -10], [10, 10, 10], ({ loft, point, plug }) => {
      loftAnatomical(point, trunk, 0, 8, 0xeecbaa);
      const before = grid.get(10, 9, 9);
      assert.ok(before);
      assert.ok(grid.isSolid(10, 1, 6), 'cap follows the adjacent neck centreline');
      assert.ok(!grid.isSolid(10, 15, 6), 'cap does not project horizontally past the neck');
      loftSocketPlug(trunk, 0, -1, 0.35, 3).draw(loft, 0x332211);
      plug?.(trunk, 0, -1, 0.35, 0x332211, 3);
      assert.equal(grid.get(10, 9, 9), before);
    });
  }
});

test('production donkey and hound torso ends taper in actual near and far mesh grids', () => {
  for (const [build, start, end] of [[buildDonkey, -2, 32], [buildHound, -29, 26]]) {
    for (const lodLevel of [0, 1]) {
      const counts = new Map();
      const rig = build({
        lodLevel,
        inspectMeshGrid(grid, name, origin, step) {
          if (name !== 'torso') return;
          assert.equal(step, lodLevel ? 2 : 1);
          for (let z = 0; z < grid.dimZ; z++) {
            let count = 0;
            for (let y = 0; y < grid.dimY; y++) {
              for (let x = 0; x < grid.dimX; x++) count += grid.isSolid(x, y, z);
            }
            if (count) counts.set(origin[2] + z * step, count);
          }
        },
      });
      try {
        const first = Math.min(...counts.keys());
        const last = Math.max(...counts.keys());
        assert.ok(first < start && last > end);
        assert.ok(counts.get(first) < counts.get(first + rig.lodStep));
        assert.ok(counts.get(last) < counts.get(last - rig.lodStep));
        assert.equal(counts.size, (last - first) / rig.lodStep + 1);
      } finally {
        rig.dispose();
      }
    }
  }
});
