/**
 * @file src/content/packs/flora/temperate_and_birch_forests/standalone/w7_flora_c10_bir_leaf_litter_seedpod_mat.js
 * Wave-25B Mode 1 Rebuild (HARD_REJECT_REBUILD -> grounded forest-floor leaf litter & seedpod mat).
 * Removes radiating spider tripod arches; builds a low, lush, asymmetric carpet of overlapping
 * autumn leaves, fallen birch catkins, acorns/seedpods, twigs, and tiny mossy pebbles at minY = 0.
 * Zero three imports, canonical semantic materials, zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_bir_leaf_litter_seedpod_mat';

export const spec = Object.freeze({
  id: entryId,
  name: 'Leaf Litter Seedpod Mat',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'ground_litter_mat',
  voxelSizeMeters: 0.04,
  tags: Object.freeze(['flora', 'opt1', 'ground_litter_mat', 'birch_forest']),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['flora', 'opt1']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.68, 0.44, 1.6]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.68, 0.44, 1.6]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt1',
  stiffness: 0.92,
  amplitudeM: 0.015,
  freqHz: 0.7,
  gustResponse: 0.35,
  phaseSeed: 477,
});

export function build(id = entryId, ctx = {}) {
  const VS = 0.04;
  const g = grid(48, 18, 48, VS);
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 1782617477 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  const soilDark = paint('ashlar', 0x3b2a1d);
  const soilMid = paint('ashlar', 0x563d28);
  const mossDeep = paint('scale', 0x3d6628);
  const mossBright = paint('scale', 0x628f34);
  const leafRusset = paint('scale', 0xa84c28);
  const leafAmber = paint('scale', 0xcf7c2b);
  const leafGold = paint('scale', 0xe0ab3e);
  const leafDry = paint('thatch', 0x7d5834);
  const twigBark = paint('timber', 0x4f3827);
  const podCap = paint('timber', 0x5e4028);
  const podNut = paint('timber', 0x996b38);
  const pebble = paint('ashlar', 0x78746c);

  const cx = 24;
  const cz = 24;

  // Low irregular humus/soil bed grounded strictly at y = 0 (zero coaster rim)
  for (let z = 4; z < 44; z += 1) {
    for (let x = 4; x < 44; x += 1) {
      const dx = (x - cx) / 17.5;
      const dz = (z - cz) / 16.5;
      const ang = Math.atan2(dz, dx);
      const lobe = 1.0 + 0.18 * Math.sin(ang * 3 + 0.6) + 0.12 * Math.cos(ang * 5 - 1.1);
      const r = Math.hypot(dx, dz);
      if (r > lobe) continue;
      const h = Math.max(1, Math.round((1.0 - r / lobe) * 2.2 + (rnd() > 0.65 ? 1 : 0)));
      for (let y = 0; y < h; y += 1) {
        const col = y === 0 ? soilDark : (rnd() > 0.55 ? soilMid : leafDry);
        g.set(x, y, z, col, y === 0 ? 'soil' : 'thatch');
      }
      if (r < lobe * 0.78 && rnd() > 0.84) {
        g.set(x, h, z, rnd() > 0.4 ? mossDeep : mossBright, 'foliage');
      }
    }
  }

  // Soft undulating moss cushions nestled into the humus
  const mossCount = lod1 ? 5 : 9;
  for (let m = 0; m < mossCount; m += 1) {
    const a = (m / mossCount) * Math.PI * 2 + (rnd() - 0.5) * 0.5;
    const d = 3.5 + rnd() * 9.5;
    const mx = cx + Math.cos(a) * d;
    const mz = cz + Math.sin(a) * d;
    g.ellipsoid(mx, 1.5, mz, 2.6 + rnd() * 1.8, 1.1 + rnd() * 0.4, 2.2 + rnd() * 1.6, m % 2 === 0 ? mossDeep : mossBright, 'foliage');
  }

  // Overlapping fallen birch & autumn leaves scattered densely across the mat
  const leafCount = lod1 ? 24 : 44;
  const leafMats = [
    [leafGold, 'foliage'],
    [leafAmber, 'foliage'],
    [leafRusset, 'foliage'],
    [leafDry, 'thatch'],
  ];
  for (let i = 0; i < leafCount; i += 1) {
    const a = rnd() * Math.PI * 2;
    const d = Math.sqrt(rnd()) * 14.5;
    const lx = cx + Math.cos(a) * d;
    const lz = cz + Math.sin(a) * d;
    const ly = 2.0 + (1.0 - d / 16.0) * 1.1 + rnd() * 0.6;
    const [col, mat] = leafMats[i % leafMats.length];
    g.ellipsoid(lx, ly, lz, 2.1 + rnd() * 1.1, 0.75, 1.3 + rnd() * 0.8, col, mat);
  }

  // Fallen woody twigs bridging low across the mat
  const twigs = [
    [[13, 2, 19], [23, 3, 24], [34, 2, 29]],
    [[18, 2, 33], [26, 3, 26], [33, 2, 16]],
    [[11, 2, 27], [19, 2.5, 22]],
  ];
  for (const pts of twigs) {
    strand(g, pts, twigBark, 0.85, 'timber');
  }

  // Acorn / birch seedpod clusters resting directly on the litter
  const pods = [
    [19, 3, 21],
    [28, 3, 22],
    [24, 3, 29],
    [16, 2.5, 28],
    [31, 2.5, 27],
    [22, 3, 17],
  ];
  for (const [px, py, pz] of pods) {
    g.ellipsoid(px, py, pz, 1.5, 1.4, 1.5, podNut, 'timber');
    g.ellipsoid(px, py + 1.0, pz, 1.7, 0.9, 1.7, podCap, 'timber');
    g.set(Math.round(px), Math.round(py + 2), Math.round(pz), twigBark, 'timber');
  }

  // Two small mossy river pebbles partially sunk into the edge
  g.ellipsoid(15, 1.4, 18, 2.2, 1.4, 1.9, pebble, 'stone');
  g.ellipsoid(32, 1.4, 31, 2.4, 1.3, 2.0, pebble, 'stone');

  return finish(id, g, ctx);
}

export default build;
