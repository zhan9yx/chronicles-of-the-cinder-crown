/**
 * @file src/content/packs/biomes/desert_oasis_and_volcanic_landforms/standalone/w7_flora_c10_dsv_cliff_draped_bramble_bush.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT1):
 * c10_dsv_cliff_draped_bramble_bush (Cliff Draped Bramble Bush).
 * Cross-engine compliant: zero three imports, semantic materials, dry hollow aquatic beds,
 * pure-data sidecars, zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_dsv_cliff_draped_bramble_bush';

export const spec = Object.freeze({
  id: entryId,
  name: 'Cliff Draped Bramble Bush',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'shrub_hedge',
  voxelSizeMeters: 0.045,
  tags: Object.freeze(['flora', 'opt1', 'shrub_hedge']),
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
        sizeM: Object.freeze([1.98, 1.67, 2.02]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.98, 1.67, 2.02]),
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
  phaseSeed: 778,
});

export function build(id = entryId, ctx = {}) {
  const VS = 0.045;
  const g = grid(60, 52, 56, VS);
  
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 3731277778 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };
  const barkDark = paint('timber', 0x4a3626);
  const leafSun = paint('scale', 0xa8d65c);
  const leafMid = paint('scale', 0x6fa63c);
  const leafCore = paint('scale', 0x457828);
  const leafShade = paint('scale', 0x274d18);
  const acc0 = paint('glaze', 0xebe078);
  const soilDark = paint('ashlar', 0x3d2c1e);
  const pickLeaf = (yNorm, dNorm) => yNorm > 0.65 && dNorm > 0.35 ? leafSun : yNorm > 0.38 ? leafMid : yNorm > 0.12 ? leafCore : leafShade;

  const cx = 30, cz = 28;
  g.ellipsoid(cx, 1, cz, 18, 2.2, 16, soilDark, 'stone');
  // Woody multi-stem core + irregular organic micro-voxel foliage clusters (ZERO blocky cubes!)
  for (let s = 0; s < 6; s++) {
    const a = (s / 6) * Math.PI * 2 + rnd() * 0.4;
    strand(g, [[cx, 1, cz], [cx + Math.cos(a) * 9, 14, cz + Math.sin(a) * 9], [cx + Math.cos(a) * 15, 24, cz + Math.sin(a) * 15]], barkDark, 1.2, 'bark');
  }
  const clusters = lod1 ? 10 : 18;
  for (let c = 0; c < clusters; c++) {
    const a = rnd() * Math.PI * 2;
    const dist = 3 + rnd() * 15;
    const y = 10 + rnd() * 22;
    const r = 5.5 + rnd() * 4.5;
    const px = cx + Math.cos(a) * dist;
    const pz = cz + Math.sin(a) * dist;
    g.ellipsoid(px, y, pz, r, r * 0.85, r, pickLeaf((y - 8) / 26, dist / 18), 'foliage');
    if (c % 2 === 0) g.ellipsoid(px, y + r * 0.55, pz, 2.0, 1.8, 2.0, c % 4 === 0 ? acc0 : leafSun, 'blossom');
  }
  return finish(id, g, ctx);
}

export default build;
