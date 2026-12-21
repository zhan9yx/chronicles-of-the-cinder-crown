/**
 * @file src/content/packs/cultures/neutral_mistfen_apothecary_coven/standalone/w7_flora_c3_mf_flora_ghost_orchid_indigo_cluster.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT1):
 * c3_mf_flora_ghost_orchid_indigo_cluster (Flora Ghost Orchid Indigo Cluster).
 * Cross-engine compliant: zero three imports, semantic materials, dry hollow aquatic beds,
 * pure-data sidecars, zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_mf_flora_ghost_orchid_indigo_cluster';

export const spec = Object.freeze({
  id: entryId,
  name: 'Flora Ghost Orchid Indigo Cluster',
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
        sizeM: Object.freeze([1.3, 1.53, 1.3]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.3, 1.53, 1.3]),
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
  phaseSeed: 198,
});

export function build(id = entryId, ctx = {}) {
  const VS = 0.045;
  const g = grid(48, 42, 48, VS);
  
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 1978557198 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };
  const leafSun = paint('scale', 0xc89ef2);
  const leafMid = paint('scale', 0x9362cc);
  const leafCore = paint('scale', 0x623b96);
  const acc2 = paint('scale', 0xe8d4ff);
  const soilMid = paint('ashlar', 0x544030);
  const soilDark = paint('ashlar', 0x3b2c20);

  const cx = 24, cz = 24;
  g.ellipsoid(cx, 1, cz, 14, 2.2, 14, soilDark, 'stone');
  g.ellipsoid(cx, 2, cz, 11, 1.8, 11, soilMid, 'moss');
  // Radiating arching leaves & micro-voxel flower tufts
  const stems = lod1 ? 10 : 18;
  for (let i = 0; i < stems; i++) {
    const a = (i / stems) * Math.PI * 2 + rnd() * 0.35;
    const r = 3 + rnd() * 11;
    const h = 12 + rnd() * 18;
    const sx = cx + Math.cos(a) * (r * 0.35);
    const sz = cz + Math.sin(a) * (r * 0.35);
    const ex = cx + Math.cos(a) * r;
    const ez = cz + Math.sin(a) * r;
    strand(g, [[sx, 2, sz], [(sx + ex) * 0.5, h * 0.6, (sz + ez) * 0.5], [ex, h, ez]], acc2, 0.8, 'foliage');
    g.ellipsoid(ex, h + 1, ez, 2.5, 2.2, 2.5, i % 3 === 0 ? leafSun : leafMid, 'blossom');
    g.ellipsoid((sx + ex) * 0.5, 6 + rnd() * 4, (sz + ez) * 0.5, 3.0, 1.5, 3.0, leafCore, 'foliage');
  }
  return finish(id, g, ctx);
}

export default build;
