/**
 * @file src/content/packs/flora/standalone/w7_flora_c5_flr_farmland_sunflower_pumpkin_ridge.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT1):
 * c5_flr_farmland_sunflower_pumpkin_ridge (Farmland Sunflower Pumpkin Ridge).
 * Cross-engine compliant: zero three imports, semantic materials, dry hollow aquatic beds,
 * pure-data sidecars, zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_flr_farmland_sunflower_pumpkin_ridge';

export const spec = Object.freeze({
  id: entryId,
  name: 'Farmland Sunflower Pumpkin Ridge',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'crop_ridge',
  voxelSizeMeters: 0.045,
  tags: Object.freeze(['flora', 'opt1', 'crop_ridge']),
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
        sizeM: Object.freeze([2.56, 1.4, 1.84]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([2.56, 1.4, 1.84]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt1',
  stiffness: 0.72,
  amplitudeM: 0.06,
  freqHz: 0.95,
  gustResponse: 0.85,
  phaseSeed: 911,
});

export function build(id = entryId, ctx = {}) {
  const VS = 0.045;
  const g = grid(64, 44, 52, VS);
  
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 3338965911 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };
  const barkDark = paint('timber', 0x4f3e2e);
  const leafSun = paint('scale', 0xffe46b);
  const leafMid = paint('scale', 0xf0b832);
  const leafCore = paint('scale', 0xc9861a);
  const leafShade = paint('scale', 0x7d4c0e);
  const acc2 = paint('scale', 0xfff2a6);
  const soilMid = paint('ashlar', 0x5e4631);
  const soilDark = paint('ashlar', 0x423020);
  const pickLeaf = (yNorm, dNorm) => yNorm > 0.65 && dNorm > 0.35 ? leafSun : yNorm > 0.38 ? leafMid : yNorm > 0.12 ? leafCore : leafShade;

  // Grounded timber-bordered furrowed soil ridge (minY = 0)
  g.box(4, 0, 6, 60, 4, 46, barkDark, 'timber');
  g.box(6, 1, 8, 58, 6, 44, soilDark, 'stone');
  for (let row = 0; row < 3; row++) {
    const rz = 14 + row * 12;
    g.box(8, 5, rz - 3, 56, 8, rz + 3, soilMid, 'stone');
    const plants = lod1 ? 5 : 8;
    for (let p = 0; p < plants; p++) {
      const px = 12 + (p / (plants - 1)) * 40 + (rnd() - 0.5) * 1.5;
      const ph = 14 + rnd() * 14;
      strand(g, [[px, 8, rz], [px + (rnd() - 0.5) * 2, ph, rz + (rnd() - 0.5) * 2]], acc2, 0.9, 'foliage');
      g.ellipsoid(px, 11 + rnd() * 4, rz, 3.4, 2.8, 3.4, pickLeaf(0.45, 0.5), 'foliage');
      g.ellipsoid(px + (rnd() - 0.5) * 2, ph + 1, rz + (rnd() - 0.5) * 2, 2.6, 2.4, 2.6, p % 2 === 0 ? leafSun : leafMid, 'blossom');
    }
  }
  return finish(id, g, ctx);
}

export default build;
