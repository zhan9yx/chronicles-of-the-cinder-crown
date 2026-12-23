/**
 * @file src/content/packs/flora/temperate_and_birch_forests/standalone/w7_flora_c10_bir_mottled_saxifrage_rosette.js
 * Wave-25B Mode 1 Rebuild (HARD_REJECT_REBUILD -> grounded mottled saxifrage rosettes among mossy rocks).
 * Removes spider arches and brick pillars; builds compact layered silver-mottled fleshy leaf rosettes
 * with delicate blush-pink star flowers nestled cleanly among irregular mossy granite stones at minY = 0.
 * Zero three imports, canonical semantic materials, zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_bir_mottled_saxifrage_rosette';

export const spec = Object.freeze({
  id: entryId,
  name: 'Mottled Saxifrage Rosette',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'rock_rosette_cluster',
  voxelSizeMeters: 0.04,
  tags: Object.freeze(['flora', 'opt1', 'rock_rosette_cluster', 'alpine_rock']),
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
        sizeM: Object.freeze([1.48, 0.88, 1.48]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.48, 0.88, 1.48]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt1',
  stiffness: 0.86,
  amplitudeM: 0.025,
  freqHz: 0.9,
  gustResponse: 0.5,
  phaseSeed: 199,
});

function buildRosette(g, cx, cy, cz, scale, leafDark, leafMid, leafMottle, flowerPink, flowerCream, stemCol, withStalk) {
  const rings = [
    { count: 8, rad: 4.0 * scale, yOff: 0.4, sx: 2.2 * scale, sy: 0.9, sz: 1.5 * scale, col: leafDark },
    { count: 6, rad: 2.6 * scale, yOff: 1.3, sx: 1.8 * scale, sy: 0.9, sz: 1.3 * scale, col: leafMid },
    { count: 5, rad: 1.3 * scale, yOff: 2.2, sx: 1.3 * scale, sy: 0.8, sz: 1.0 * scale, col: leafMottle },
  ];
  for (const ring of rings) {
    for (let i = 0; i < ring.count; i += 1) {
      const a = (i / ring.count) * Math.PI * 2 + ring.yOff * 0.4;
      const lx = cx + Math.cos(a) * ring.rad;
      const lz = cz + Math.sin(a) * ring.rad;
      g.ellipsoid(lx, cy + ring.yOff, lz, ring.sx, ring.sy, ring.sz, ring.col, 'foliage');
      if (ring.col === leafMid && i % 2 === 0) {
        g.set(Math.round(lx), Math.round(cy + ring.yOff + 1), Math.round(lz), leafMottle, 'foliage');
      }
    }
  }
  g.ellipsoid(cx, cy + 2.4, cz, 1.1 * scale, 1.0, 1.1 * scale, leafDark, 'foliage');
  if (withStalk) {
    const h = 8.5 * scale;
    strand(g, [[cx, cy + 2.0, cz], [cx + 0.8, cy + h * 0.6, cz - 0.6], [cx + 1.2, cy + h, cz + 0.4]], stemCol, 0.72, 'foliage');
    g.ellipsoid(cx + 1.2, cy + h + 0.8, cz + 0.4, 1.6, 0.9, 1.6, flowerPink, 'foliage');
    g.ellipsoid(cx + 1.2, cy + h + 1.3, cz + 0.4, 0.9, 0.6, 0.9, flowerCream, 'plaster');
    strand(g, [[cx + 0.4, cy + h * 0.55, cz - 0.2], [cx - 2.2, cy + h * 0.88, cz + 1.4]], stemCol, 0.65, 'foliage');
    g.ellipsoid(cx - 2.2, cy + h * 0.92, cz + 1.4, 1.3, 0.8, 1.3, flowerCream, 'plaster');
  }
}

export function build(id = entryId, ctx = {}) {
  const VS = 0.04;
  const g = grid(44, 28, 44, VS);
  let _s = 2538192199 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  const soilDark = paint('ashlar', 0x3b2c20);
  const stoneDark = paint('ashlar', 0x52575e);
  const stoneMid = paint('ashlar', 0x767c85);
  const mossDeep = paint('scale', 0x38612b);
  const leafDark = paint('scale', 0x2d5432);
  const leafMid = paint('scale', 0x4b7d4c);
  const leafMottle = paint('scale', 0x9ec29d);
  const stemCol = paint('scale', 0x6b474f);
  const flowerPink = paint('scale', 0xe893ad);
  const flowerCream = paint('plaster', 0xfcecf1);

  const cx = 22;
  const cz = 22;

  // Grounded soil & mossy pebble bed strictly at y = 0
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const d = i === 0 ? 0 : 4.5 + rnd() * 4.5;
    g.ellipsoid(cx + Math.cos(a) * d, 1.0, cz + Math.sin(a) * d, 5.2 + rnd() * 2.0, 1.5, 4.8 + rnd() * 2.0, soilDark, 'soil');
  }

  // Irregular low granite boulders framing the rosettes (grounded at y = 0)
  const rocks = [
    [cx - 6.5, 2.5, cz - 5.5, 5.0, 3.6, 4.4, stoneDark],
    [cx + 6.5, 2.2, cz - 4.5, 4.6, 3.2, 4.0, stoneMid],
    [cx + 5.5, 1.8, cz + 6.5, 4.2, 2.6, 3.6, stoneDark],
    [cx - 7.5, 1.6, cz + 4.8, 3.8, 2.4, 3.4, stoneMid],
  ];
  for (const [rx, ry, rz, sx, sy, sz, col] of rocks) {
    g.ellipsoid(rx, ry, rz, sx, sy, sz, col, 'stone');
    g.ellipsoid(rx, 0.8, rz, sx * 0.9, 1.4, sz * 0.9, stoneDark, 'stone');
    g.ellipsoid(rx + 1.0, ry + sy * 0.68, rz - 0.8, sx * 0.52, 0.9, sz * 0.48, mossDeep, 'foliage');
  }

  // Three nestled mottled saxifrage rosettes of varied sizes
  buildRosette(g, cx, 2.2, cz + 1.0, 1.05, leafDark, leafMid, leafMottle, flowerPink, flowerCream, stemCol, true);
  buildRosette(g, cx - 4.2, 2.0, cz + 2.5, 0.78, leafDark, leafMid, leafMottle, flowerPink, flowerCream, stemCol, true);
  buildRosette(g, cx + 4.5, 1.8, cz + 1.2, 0.72, leafDark, leafMid, leafMottle, flowerPink, flowerCream, stemCol, false);
  buildRosette(g, cx - 0.8, 2.6, cz - 4.6, 0.68, leafDark, leafMid, leafMottle, flowerPink, flowerCream, stemCol, true);

  return finish(id, g, ctx);
}

export default build;
