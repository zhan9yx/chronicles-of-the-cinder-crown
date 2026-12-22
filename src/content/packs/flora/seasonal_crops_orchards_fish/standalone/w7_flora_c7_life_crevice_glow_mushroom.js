/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/standalone/w7_flora_c7_life_crevice_glow_mushroom.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT1):
 * c7_life_crevice_glow_mushroom (Crevice Glow Mushroom).
 * Cross-engine compliant: zero three imports, semantic materials, dry hollow aquatic beds,
 * pure-data sidecars, zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_life_crevice_glow_mushroom';

export const spec = Object.freeze({
  id: entryId,
  name: 'Crevice Glow Mushroom',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'mushroom',
  voxelSizeMeters: 0.045,
  tags: Object.freeze(['flora', 'opt1', 'mushroom']),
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
        sizeM: Object.freeze([1.57, 1.84, 1.49]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.57, 1.84, 1.49]),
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
  phaseSeed: 839,
});

export function build(id = entryId, ctx = {}) {
  const VS = 0.045;
  const g = grid(52, 48, 52, VS);
  
  g.materialKeys = [];
  g._matIndexByKey.clear();
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 1903893839 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };
  const barkMid = paint('timber', 0x4c5866);
  const leafSun = paint('scale', 0x9cf0ff);
  const leafMid = paint('scale', 0x48b8e0);
  const acc0 = paint('glaze', 0xd6fbff);
  const acc1 = paint('glaze', 0x56d8c4);
  const acc2 = paint('scale', 0x4b8052);
  const soilDark = paint('ashlar', 0x2e353a);

  const cx = 26, cz = 26;
  g.ellipsoid(cx, 1, cz, 16, 2.5, 16, soilDark, 'stone_basalt');
  g.ellipsoid(cx, 2, cz, 14, 1.8, 14, acc2, 'moss_tuft');
  const caps = [
    [0, 0, Math.round(28 + rnd() * 6), 10.2 + rnd() * 2.2, 6.0 + rnd() * 1.4],
    [-10, 6, Math.round(18 + rnd() * 5), 7.0 + rnd() * 1.6, 4.4 + rnd() * 1.0],
    [10, -5, Math.round(20 + rnd() * 5), 7.5 + rnd() * 1.6, 4.6 + rnd() * 1.0],
    [-6, -9, Math.round(14 + rnd() * 4), 5.6 + rnd() * 1.2, 3.8 + rnd() * 0.8],
    [7, 9, Math.round(13 + rnd() * 4), 5.2 + rnd() * 1.2, 3.6 + rnd() * 0.8],
  ];
  const capCount = lod1 ? 3 : caps.length;
  for (let ci = 0; ci < capCount; ci++) {
    const [ox, oz, h, cr, ch] = caps[ci];
    const pts = [[cx + ox, 1, cz + oz], [cx + ox * 0.82, h * 0.5, cz + oz * 0.82], [cx + ox, h - 2, cz + oz]];
    strand(g, pts, barkMid, Math.max(1.3, cr * 0.22), 'bark');
    // Domed mushroom cap with warm/glowing gill underside
    g.ellipsoid(cx + ox, h - 1, cz + oz, cr * 0.92, ch * 0.45, cr * 0.92, acc0, 'fungus_cap');
    g.ellipsoid(cx + ox, h + 1, cz + oz, cr, ch, cr, leafMid, 'fungus_cap');
    g.ellipsoid(cx + ox, h + ch * 0.45, cz + oz, cr * 0.7, ch * 0.55, cr * 0.7, leafSun, 'fungus_cap');
    const spots = lod1 ? 2 : 5;
    for (let sp = 0; sp < spots; sp++) {
      const sa = rnd() * Math.PI * 2;
      g.ellipsoid(cx + ox + Math.cos(sa) * cr * 0.55, h + ch * 0.4, cz + oz + Math.sin(sa) * cr * 0.55, 1.2, 1.0, 1.2, acc1, 'fungus_cap');
    }
  }
  // Wave-22C: organic mossy shelf lobes & glowing spore-gill rims
  for (let m = 0; m < 5; m++) {
    const ma = (m / 5) * Math.PI * 2 + 0.3;
    g.ellipsoid(24 + Math.cos(ma) * 9.5, 1.0, 24 + Math.sin(ma) * 9.5, 4.0, 1.6, 3.6, acc2, 'moss_tuft');
  }
  return finish(id, g, ctx);
}

export default build;
