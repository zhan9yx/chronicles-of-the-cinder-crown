/**
 * @file src/content/packs/flora/temperate_and_birch_forests/standalone/w7_flora_c10_bir_wild_briar_rose_hedge.js
 * Wave-11A QA rebuild: c10_bir_wild_briar_rose_hedge (Wild Briar Rose Hedge).
 * Removes flat circular brown pedestal disk completely, grounding arching thorny briar canes
 * organically at minY=0. Builds elongated leafy hedge framing blush-pink/cream wild rose blooms.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_bir_wild_briar_rose_hedge';

export const spec = Object.freeze({
  id: entryId,
  name: 'Wild Briar Rose Hedge',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'shrub_hedge',
  voxelSizeMeters: 0.036,
  tags: Object.freeze(['flora', 'opt1', 'shrub_hedge', 'temperate']),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['flora', 'opt1']),
    mounts: Object.freeze([
      Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), rotation: Object.freeze([0, 0, 0, 1]), sizeM: Object.freeze([2.2, 1.32, 1.38]) }),
      Object.freeze({ kind: 'display', at: Object.freeze([0, 0, 0]), rotation: Object.freeze([0, 0, 0, 1]), sizeM: Object.freeze([2.2, 1.32, 1.38]) }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway', tier: 'opt1', stiffness: 0.72, amplitudeM: 0.055, freqHz: 0.95, gustResponse: 0.85, phaseSeed: 523,
});

export function build(id = entryId, ctx = {}) {
  const VS = 0.036;
  const g = grid(64, 42, 42, VS);
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 823523523 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  const caneDark = paint('timber', 0x453528);
  const caneOlive = paint('timber', 0x524c30);
  const soilRoot = paint('ashlar', 0x403328);
  const leafDeep = paint('scale', 0x1e4028);
  const leafMid = paint('scale', 0x33633a);
  const leafBright = paint('scale', 0x52884f);
  const rosePink = paint('scale', 0xea6a93);
  const roseBlush = paint('scale', 0xf9b4cb);
  const roseGold = paint('scale', 0xf5d05a);

  const cz = 21;
  const bases = [18, 32, 46];
  for (const bx of bases) {
    g.ellipsoid(bx, 0.7, cz, 3.8, 1.0, 3.4, soilRoot, 'soil');
    const canes = lod1 ? 3 : 5;
    for (let c = 0; c < canes; c++) {
      const side = c % 2 === 0 ? 1 : -1;
      const dx = (rnd() - 0.5) * 14;
      const dz = side * (6 + rnd() * 6);
      const h = 16 + rnd() * 14;
      strand(
        g,
        [[bx, 0.8, cz], [bx + dx * 0.5, h * 0.72, cz + dz * 0.45], [bx + dx, h * 0.85, cz + dz], [bx + dx * 1.12, h * 0.58, cz + dz * 1.12]],
        c % 2 === 0 ? caneDark : caneOlive,
        1.0,
        'bark',
      );
      const lx = bx + dx * 0.6;
      const ly = h * 0.72;
      const lz = cz + dz * 0.6;
      g.ellipsoid(lx, ly, lz, 5.2, 3.8, 4.6, c % 2 === 0 ? leafDeep : leafMid, 'foliage');
      g.ellipsoid(lx + 0.8, ly + 1.2, lz - 0.5, 4.0, 2.8, 3.6, leafBright, 'foliage');
      // Wild 5-petal rose blossoms dotted over arching briar canes
      for (let b = 0; b < (lod1 ? 1 : 2); b++) {
        const rx = lx + (rnd() - 0.5) * 5.0;
        const ry = ly + 2.6 + rnd() * 1.4;
        const rz = lz + (rnd() - 0.5) * 4.5;
        g.ellipsoid(rx, ry, rz, 1.7, 1.1, 1.7, b === 0 ? rosePink : roseBlush, 'blossom');
        g.set(Math.round(rx), Math.round(ry + 1), Math.round(rz), roseGold, 'blossom');
      }
    }
  }
  // Connective leafy hedge core so all 3 bases weave into one continuous briar hedge
  g.ellipsoid(24, 12, cz, 8.5, 5.5, 6.2, leafDeep, 'foliage');
  g.ellipsoid(39, 13, cz, 8.5, 5.8, 6.2, leafMid, 'foliage');
  if (typeof g.pruneFloatingVoxels === 'function') g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

export default build;
