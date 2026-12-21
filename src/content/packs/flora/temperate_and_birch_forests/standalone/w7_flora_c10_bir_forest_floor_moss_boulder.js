/**
 * @file src/content/packs/flora/temperate_and_birch_forests/standalone/w7_flora_c10_bir_forest_floor_moss_boulder.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT1):
 * c10_bir_forest_floor_moss_boulder (Forest Floor Moss Boulder).
 * Cross-engine compliant: zero three imports, semantic materials, dry hollow aquatic beds,
 * pure-data sidecars, zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_bir_forest_floor_moss_boulder';

export const spec = Object.freeze({
  id: entryId,
  name: 'Forest Floor Moss Boulder',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'moss_boulder',
  voxelSizeMeters: 0.045,
  tags: Object.freeze(['flora', 'opt1', 'moss_boulder', 'temperate']),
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
        sizeM: Object.freeze([2.21, 1.13, 2.12]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([2.21, 1.13, 2.12]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt1',
  stiffness: 0.9,
  amplitudeM: 0.02,
  freqHz: 0.9,
  gustResponse: 0.45,
  phaseSeed: 704,
});

export function build(id = entryId, ctx = {}) {
  const VS = 0.045;
  const g = grid(62, 42, 58, VS);
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 1984231704 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  const soilDark = paint('ashlar', 0x3b2e22);
  const graniteDark = paint('ashlar', 0x4c5257);
  const graniteMid = paint('ashlar', 0x6b7278);
  const graniteLight = paint('ashlar', 0x899096);
  const lichenPale = paint('plaster', 0xa6b59a);
  const mossDeep = paint('scale', 0x2f5920);
  const mossMid = paint('scale', 0x528c30);
  const mossSun = paint('scale', 0x8bc24a);

  const cx = 31, cz = 29;
  // Forest loam bedding at y = 0
  g.ellipsoid(cx, 1.5, cz, 25, 3.0, 22, soilDark, 'stone');

  // Primary weathered granite boulder & flanking glacial cobbles
  const rocks = [
    [cx - 3, 11, cz - 1, 17, 13, 15],
    [cx + 12, 7, cz + 5, 11, 9, 10],
    [cx - 14, 6, cz + 9, 9, 7.5, 8],
    [cx + 8, 5, cz - 11, 8, 7, 8],
  ];
  for (let i = 0; i < rocks.length; i++) {
    const [rx, ry, rz, sx, sy, sz] = rocks[i];
    g.ellipsoid(rx, ry, rz, sx, sy, sz, i === 0 ? graniteMid : graniteDark, 'stone');
    g.ellipsoid(rx - 2, ry + sy * 0.25, rz - 1, sx * 0.82, sy * 0.65, sz * 0.78, graniteLight, 'stone');
    // Thick plush moss blanket draped over upper boulder dome
    g.ellipsoid(rx, ry + sy * 0.72, rz, sx * 0.84, 3.2, sz * 0.8, mossMid, 'moss');
    g.ellipsoid(rx + 2, ry + sy * 0.88, rz - 1, sx * 0.56, 2.2, sz * 0.54, mossSun, 'moss');
  }

  // Crustose pale lichen flecks & hanging moss skirts
  const cushions = lod1 ? 8 : 16;
  for (let k = 0; k < cushions; k++) {
    const a = (k / cushions) * Math.PI * 2 + rnd() * 0.3;
    const rad = 11 + rnd() * 7;
    const px = cx - 2 + Math.cos(a) * rad;
    const pz = cz + Math.sin(a) * rad;
    const py = 5 + rnd() * 14;
    g.ellipsoid(px, py, pz, 2.8, 1.8, 2.8, k % 3 === 0 ? lichenPale : k % 2 === 0 ? mossDeep : mossMid, 'moss');
  }

  // Arching wood-fern fronds sprouting from boulder clefts
  const fronds = lod1 ? 5 : 10;
  for (let f = 0; f < fronds; f++) {
    const fa = (f / fronds) * Math.PI * 2 + 0.25;
    const sx = cx + Math.cos(fa) * 14;
    const sz = cz + Math.sin(fa) * 12;
    const h = 11 + rnd() * 9;
    strand(g, [[sx, 3, sz], [sx + Math.cos(fa) * 5, h, sz + Math.sin(fa) * 5], [sx + Math.cos(fa) * 10, h - 3, sz + Math.sin(fa) * 10]], f % 2 === 0 ? mossMid : mossSun, 1.0, 'foliage');
  }

  return finish(id, g, ctx);
}

export default build;
