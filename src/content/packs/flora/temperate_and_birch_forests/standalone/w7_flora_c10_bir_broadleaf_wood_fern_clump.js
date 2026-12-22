/**
 * @file src/content/packs/flora/temperate_and_birch_forests/standalone/w7_flora_c10_bir_broadleaf_wood_fern_clump.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT1):
 * c10_bir_broadleaf_wood_fern_clump (Broadleaf Wood Fern Clump).
 * Cross-engine compliant: zero three imports, semantic materials, dry hollow aquatic beds,
 * pure-data sidecars, zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_bir_broadleaf_wood_fern_clump';

export const spec = Object.freeze({
  id: entryId,
  name: 'Broadleaf Wood Fern Clump',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'flower_herb_tuft',
  voxelSizeMeters: 0.045,
  tags: Object.freeze(['flora', 'opt1', 'flower_herb_tuft']),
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
        sizeM: Object.freeze([1.3, 1.49, 1.35]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.3, 1.49, 1.35]),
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
  phaseSeed: 830,
});

export function build(id = entryId, ctx = {}) {
  const VS = 0.045;
  const g = grid(48, 42, 48, VS);
  
  g.materialKeys = [];
  g._matIndexByKey.clear();
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 4050041830 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };
  const leafSun = paint('scale', 0xa8d65c);
  const leafMid = paint('scale', 0x6fa63c);
  const leafCore = paint('scale', 0x457828);
  const acc2 = paint('scale', 0x8cc752);
  const soilMid = paint('ashlar', 0x57412e);
  const soilDark = paint('ashlar', 0x3d2c1e);

  const cx = 24, cz = 24;
  // Wave-22C: organic irregular soil & moss tufts grounded flush at y=0 (zero flat coaster disc!)
  for (let m = 0; m < 6; m++) {
    const ma = (m / 6) * Math.PI * 2 + (rnd() - 0.5) * 0.4;
    const md = m === 0 ? 0 : 3.2 + rnd() * 3.8;
    const mx = cx + Math.cos(ma) * md;
    const mz = cz + Math.sin(ma) * md;
    g.ellipsoid(mx, 0.7, mz, 4.2 + rnd() * 2.5, 1.4, 3.8 + rnd() * 2.2, soilDark, 'soil_loam');
    g.ellipsoid(mx, 1.7, mz, 3.2 + rnd() * 1.8, 1.1, 3.0 + rnd() * 1.6, soilMid, 'moss_tuft');
  }
  // Radiating arching fronds with layered leaflet lobes & blossom accents
  const stems = lod1 ? 12 : 20;
  for (let i = 0; i < stems; i++) {
    const a = (i / stems) * Math.PI * 2 + (rnd() - 0.5) * 0.32;
    const reach = 5.5 + rnd() * 10.5;
    const h = 11 + rnd() * 16;
    const sx = cx + Math.cos(a) * 1.8;
    const sz = cz + Math.sin(a) * 1.8;
    const mx = cx + Math.cos(a) * (reach * 0.55);
    const mz = cz + Math.sin(a) * (reach * 0.55);
    const ex = cx + Math.cos(a) * reach;
    const ez = cz + Math.sin(a) * reach;
    strand(g, [[sx, 1.4, sz], [mx, h * 0.72, mz], [ex, h * 0.85, ez]], acc2, 0.9, 'foliage_leaf');
    // Feathered lateral leaflet clusters along arching rachis
    const px = -Math.sin(a), pz = Math.cos(a);
    for (let lf = 1; lf <= 3; lf++) {
      const t = lf / 4;
      const lx = sx + (ex - sx) * t;
      const ly = 2 + h * (0.35 + t * 0.45);
      const lz = sz + (ez - sz) * t;
      const w = 1.6 + (1 - t) * 1.2;
      g.ellipsoid(lx + px * w, ly, lz + pz * w, 1.9, 1.0, 1.6, lf === 1 ? leafCore : leafMid, 'foliage_leaf');
      g.ellipsoid(lx - px * w, ly, lz - pz * w, 1.9, 1.0, 1.6, lf === 1 ? leafCore : leafMid, 'foliage_leaf');
    }
    g.ellipsoid(ex, h * 0.92, ez, 2.0 + rnd() * 0.7, 1.5, 2.0 + rnd() * 0.7, i % 3 === 0 ? leafSun : leafMid, 'petal_blossom');
  }
  return finish(id, g, ctx);
}

export default build;
