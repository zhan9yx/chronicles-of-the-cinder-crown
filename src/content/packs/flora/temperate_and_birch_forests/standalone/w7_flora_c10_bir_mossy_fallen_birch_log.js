/**
 * @file src/content/packs/flora/temperate_and_birch_forests/standalone/w7_flora_c10_bir_mossy_fallen_birch_log.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT1):
 * c10_bir_mossy_fallen_birch_log (Mossy Fallen Birch Log).
 * Cross-engine compliant: zero three imports, semantic materials, dry hollow aquatic beds,
 * pure-data sidecars, zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_bir_mossy_fallen_birch_log';

export const spec = Object.freeze({
  id: entryId,
  name: 'Mossy Fallen Birch Log',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'fallen_birch_log',
  voxelSizeMeters: 0.045,
  tags: Object.freeze(['flora', 'opt1', 'fallen_birch_log', 'birch']),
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
        sizeM: Object.freeze([2.56, 1.17, 1.67]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([2.56, 1.17, 1.67]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt1',
  stiffness: 0.88,
  amplitudeM: 0.025,
  freqHz: 0.9,
  gustResponse: 0.5,
  phaseSeed: 829,
});

export function build(id = entryId, ctx = {}) {
  const VS = 0.045;
  const g = grid(72, 42, 54, VS);
  g.materialKeys = [];
  g._matIndexByKey.clear();
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 2817392829 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  const soilDark = paint('ashlar', 0x3b2c1e);
  const leafLitter = paint('ashlar', 0x5c462e);
  const birchWhite = paint('plaster', 0xe2dcd0);
  const birchPeel = paint('plaster', 0xc7bfb0);
  const birchLenticel = paint('timber', 0x2c2824);
  const heartwood = paint('endgrain', 0x825e3f);
  const rotDark = paint('timber', 0x3f2d20);
  const mossDeep = paint('scale', 0x346121);
  const mossMid = paint('scale', 0x5c9634);
  const mossSun = paint('scale', 0x92cc4e);
  const shelfCap = paint('glaze', 0xe2c088);

  const cx = 36, cz = 27;
  // Forest floor humus & fallen leaf bed (minY = 0)
  g.ellipsoid(cx, 1.2, cz, 29, 2.5, 19, soilDark, 'stone');
  g.ellipsoid(cx + 2, 2.0, cz - 1, 24, 1.8, 15, leafLitter, 'moss');

  // Hollowed fallen silver-birch trunk along X axis with organic bend & white lenticel bark
  for (let ix = -25; ix <= 24; ix++) {
    const f = (ix + 25) / 49;
    const yBase = 8.5 + Math.cos(ix * 0.1) * 1.4 - f * 1.2;
    const zBase = cz + Math.sin(ix * 0.13) * 3.2;
    const rad = 8.4 - f * 1.8 + Math.sin(ix * 0.28) * 0.6;
    const rMax = Math.ceil(rad + 1);
    for (let dy = -rMax; dy <= rMax; dy++) {
      for (let dz = -rMax; dz <= rMax; dz++) {
        const d = Math.hypot(dy, dz);
        if (d > rad) continue;
        // Hollow decayed end-grain cavity at both ends
        if ((ix < -14 || ix > 15) && d < rad - 2.6) continue;
        const isEnd = ix <= -23 || ix >= 22 || d < rad - 1.5;
        const ang = Math.atan2(dy, dz);
        const isLenticel = !isEnd && (Math.abs(ix) % 4 === 0) && (Math.abs(Math.round(ang * 3)) % 2 === 0);
        const col = isEnd
          ? (d < rad - 2.0 ? rotDark : heartwood)
          : isLenticel ? birchLenticel : (ix + dy) % 7 === 0 ? birchPeel : birchWhite;
        g.set(cx + ix, Math.round(yBase + dy), Math.round(zBase + dz), col, 'bark');
      }
    }
  }

  // Broken side stub branch sticking upward
  strand(g, [[cx - 6, 11, cz + 2], [cx - 10, 19, cz + 7], [cx - 13, 23, cz + 10]], birchWhite, 2.0, 'bark');

  // Plush moss pillows draped along the upper spine & tiered bracket fungi on shaded flank
  const mossCount = lod1 ? 7 : 14;
  for (let m = 0; m < mossCount; m++) {
    const mx = cx - 20 + (m / (mossCount - 1)) * 40;
    const mz = cz + Math.sin((mx - cx) * 0.13) * 3.2 + (rnd() - 0.5) * 4;
    const my = 15 + Math.cos((mx - cx) * 0.1) * 1.2;
    g.ellipsoid(mx, my, mz, 3.8, 2.2, 3.6, m % 3 === 0 ? mossSun : m % 2 === 0 ? mossMid : mossDeep, 'moss');
    if (m % 2 === 0) {
      g.ellipsoid(mx, 9 + rnd() * 4, mz + 7.2, 3.4, 1.1, 2.6, shelfCap, 'foliage');
    }
  }

  // Arching wood-fern fronds tucked beside the fallen log
  const ferns = lod1 ? 4 : 8;
  for (let f = 0; f < ferns; f++) {
    const side = f % 2 === 0 ? 1 : -1;
    const fx = cx - 18 + f * 5.2;
    const fz = cz + side * 9.5;
    strand(g, [[fx, 2, fz], [fx + (rnd() - 0.5) * 4, 12, fz + side * 4], [fx + (rnd() - 0.5) * 5, 9, fz + side * 8]], f % 2 === 0 ? mossMid : mossSun, 0.9, 'foliage');
  }

  // Wave-22C: richer layered moss cushions along log crown & flanks
  const mCount = lod1 ? 8 : 16;
  for (let mi = 0; mi < mCount; mi++) {
    const mx = 10 + (mi / mCount) * (g.dimX - 20);
    const mz = g.dimZ * 0.5 + (rnd() - 0.5) * 8;
    g.ellipsoid(mx, 7 + rnd() * 4, mz, 3.2 + rnd() * 2.0, 2.0, 2.8 + rnd() * 1.8, mi % 2 === 0 ? mossSun : mossMid, 'moss_tuft');
  }
  return finish(id, g, ctx);
}

export default build;
