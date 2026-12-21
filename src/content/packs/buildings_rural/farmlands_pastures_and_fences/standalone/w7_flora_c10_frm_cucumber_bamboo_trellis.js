/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/standalone/w7_flora_c10_frm_cucumber_bamboo_trellis.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT1):
 * c10_frm_cucumber_bamboo_trellis (Cucumber Bamboo Trellis).
 * Cross-engine compliant: zero three imports, semantic materials, dry hollow aquatic beds,
 * pure-data sidecars, zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_frm_cucumber_bamboo_trellis';

export const spec = Object.freeze({
  id: entryId,
  name: 'Cucumber Bamboo Trellis',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'trellis_pergola',
  voxelSizeMeters: 0.045,
  tags: Object.freeze(['flora', 'opt1', 'trellis_pergola']),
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
        sizeM: Object.freeze([2.21, 2.65, 1.3]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([2.21, 2.65, 1.3]),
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
  phaseSeed: 219,
});

export function build(id = entryId, ctx = {}) {
  const VS = 0.045;
  const g = grid(64, 64, 56, VS);
  
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 2624501219 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };
  const barkMid = paint('timber', 0x664d38);
  const barkDark = paint('timber', 0x4a3626);
  const leafSun = paint('scale', 0xa8d65c);
  const leafMid = paint('scale', 0x6fa63c);
  const leafCore = paint('scale', 0x457828);
  const leafShade = paint('scale', 0x274d18);
  const acc2 = paint('scale', 0x8cc752);
  const soilMid = paint('ashlar', 0x57412e);
  const soilDark = paint('ashlar', 0x3d2c1e);
  const pickLeaf = (yNorm, dNorm) => yNorm > 0.65 && dNorm > 0.35 ? leafSun : yNorm > 0.38 ? leafMid : yNorm > 0.12 ? leafCore : leafShade;

  // Raised soil planter base at y = 0..4
  g.box(8, 0, 14, 56, 3, 42, soilDark, 'stone');
  g.box(10, 3, 16, 54, 5, 40, soilMid, 'moss');
  // Four mortised timber posts + crossbeam pergola roof
  for (const px of [12, 52]) for (const pz of [18, 38]) {
    g.box(px - 1, 0, pz - 1, px + 1, 52, pz + 1, barkMid, 'timber');
  }
  g.box(9, 50, 16, 55, 53, 20, barkDark, 'timber');
  g.box(9, 50, 36, 55, 53, 40, barkDark, 'timber');
  for (let x = 12; x <= 52; x += 8) g.box(x - 1, 52, 15, x + 1, 54, 41, barkMid, 'timber');
  // Climbing micro-voxel vines & hanging fruit/blossom clusters
  const vines = lod1 ? 6 : 12;
  for (let v = 0; v < vines; v++) {
    const vx = 14 + (v / (vines - 1)) * 36;
    const vz = v % 2 === 0 ? 18 : 38;
    strand(g, [[vx, 5, vz], [vx + (rnd() - 0.5) * 4, 28, vz + (rnd() - 0.5) * 3], [vx, 54, 28]], acc2, 1.5, 'foliage');
    g.ellipsoid(vx, 55, 28 + (rnd() - 0.5) * 14, 5.5, 3.8, 5.5, pickLeaf(0.8, 0.7), 'foliage');
    // Hanging grape/wisteria/tomato cluster
    strand(g, [[vx, 52, 28 + (rnd() - 0.5) * 12], [vx, 38 + rnd() * 6, 28 + (rnd() - 0.5) * 12]], v % 2 === 0 ? leafSun : leafMid, 1.4, 'blossom');
  }
  return finish(id, g, ctx);
}

export default build;
