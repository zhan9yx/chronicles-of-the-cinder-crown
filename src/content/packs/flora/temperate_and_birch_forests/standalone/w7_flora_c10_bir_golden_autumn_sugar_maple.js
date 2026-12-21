/**
 * @file src/content/packs/flora/temperate_and_birch_forests/standalone/w7_flora_c10_bir_golden_autumn_sugar_maple.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT2):
 * c10_bir_golden_autumn_sugar_maple (Golden Autumn Sugar Maple).
 * Cross-engine compliant: zero three imports, semantic materials, dry hollow aquatic beds,
 * pure-data sidecars, zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_bir_golden_autumn_sugar_maple';

export const spec = Object.freeze({
  id: entryId,
  name: 'Golden Autumn Sugar Maple',
  category: 'flora',
  botanicalTier: 'opt2',
  archetype: 'opt2_blossom_tree',
  voxelSizeMeters: 0.05,
  tags: Object.freeze(['flora', 'opt2', 'opt2_blossom_tree']),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['flora', 'opt2']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([3.45, 4.15, 3.05]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([3.45, 4.15, 3.05]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt2',
  stiffness: 0.55,
  amplitudeM: 0.11,
  freqHz: 0.95,
  gustResponse: 0.85,
  phaseSeed: 541,
});

export function build(id = entryId, ctx = {}) {
  const VS = 0.05;
  const g = grid(84, 96, 84, VS);
  
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 910479541 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };
  const barkMid = paint('timber', 0x5d4c42);
  const barkDark = paint('timber', 0x453730);
  const leafSun = paint('scale', 0xf4a236);
  const leafMid = paint('scale', 0xd94826);
  const leafCore = paint('scale', 0xa8241c);
  const leafShade = paint('scale', 0x611316);
  const acc0 = paint('glaze', 0xffd15c);
  const soilMid = paint('ashlar', 0x594230);
  const soilDark = paint('ashlar', 0x3f2e20);
  const pickLeaf = (yNorm, dNorm) => yNorm > 0.65 && dNorm > 0.35 ? leafSun : yNorm > 0.38 ? leafMid : yNorm > 0.12 ? leafCore : leafShade;

  const cx = 42, cz = 42;
  // Grounded mossy root mound (minY = 0)
  g.ellipsoid(cx, 1, cz, 14, 2.5, 14, soilDark, 'stone');
  g.ellipsoid(cx, 2, cz, 11, 2.0, 11, soilMid, 'moss');
  // Flared buttress roots gripping the mound
  for (let r = 0; r < 5; r++) {
    const ang = (r / 5) * Math.PI * 2 + rnd() * 0.4;
    const pts = [];
    for (let k = 0; k <= 6; k++) {
      const t = k / 6;
      pts.push([cx + Math.cos(ang) * (2 + t * 11), Math.max(0, 7 - t * 7), cz + Math.sin(ang) * (2 + t * 11)]);
    }
    strand(g, pts, barkDark, 1.5, 'bark');
  }
  // Fluted gnarled trunk with gentle organic curve
  const trunkTop = 46;
  for (let y = 0; y <= trunkTop; y++) {
    const t = y / trunkTop;
    const swayX = Math.sin(t * 2.4 + 6) * 3.2;
    const swayZ = Math.cos(t * 2.0 + 1) * 2.6;
    const rad = Math.max(1.3, (1 - t * 0.72) * 5.2);
    g.ellipsoid(cx + swayX, y, cz + swayZ, rad, 1.0, rad, y % 3 === 0 ? barkDark : barkMid, 'bark');
  }
  
  // Sweeping primary & secondary limbs
  const limbCount = 6;
  const domes = [];
  for (let i = 0; i < limbCount; i++) {
    const a = (i / limbCount) * Math.PI * 2 + rnd() * 0.35;
    const reach = 14 + rnd() * 12;
    const ly = 36 + rnd() * 14;
    const mx = cx + Math.cos(a) * reach * 0.55;
    const mz = cz + Math.sin(a) * reach * 0.55;
    const ex = cx + Math.cos(a) * reach;
    const ez = cz + Math.sin(a) * reach;
    strand(g, [[cx, 32, cz], [mx, ly - 2, mz], [ex, ly + 8, ez]], barkMid, 1.8, 'bark');
    domes.push([ex, ly + 13, ez, 11 + rnd() * 5, 9 + rnd() * 4]);
    domes.push([mx, ly + 17, mz, 10 + rnd() * 4, 8 + rnd() * 4]);
  }
  domes.push([cx, 68, cz, 15, 13]);
  domes.push([cx + 4, 74, cz - 3, 12, 10]);
  // Lush multi-dome organic canopy clusters with sky-light cavities (NEVER flat pancakes!)
  for (const [dx, dy, dz, rx, ry] of domes) {
    const sub = lod1 ? 3 : 6;
    for (let k = 0; k < sub; k++) {
      const ang = rnd() * Math.PI * 2;
      const ox = Math.cos(ang) * rx * 0.42;
      const oz = Math.sin(ang) * rx * 0.42;
      const oy = (rnd() - 0.35) * ry * 0.55;
      const sr = rx * (0.48 + rnd() * 0.32);
      const sy = ry * (0.52 + rnd() * 0.32);
      const yNorm = Math.min(1, Math.max(0, (dy + oy - 36) / 48));
      g.ellipsoid(dx + ox, dy + oy, dz + oz, sr, sy, sr, pickLeaf(yNorm, 0.7), 'blossom');
    }
    
    // Hanging blossom / weeping willow strands
    const strands = lod1 ? 2 : 4;
    for (let st = 0; st < strands; st++) {
      const sa = rnd() * Math.PI * 2;
      const sx = dx + Math.cos(sa) * rx * 0.65;
      const sz = dz + Math.sin(sa) * rx * 0.65;
      const drop = 6 + rnd() * 7;
      strand(g, [[sx, dy - 2, sz], [sx + (rnd() - 0.5) * 2, dy - drop * 0.5, sz + (rnd() - 0.5) * 2], [sx + (rnd() - 0.5) * 3, Math.max(8, dy - drop), sz + (rnd() - 0.5) * 3]], st % 2 === 0 ? leafSun : acc0, 0.7, 'blossom');
    }
    
  }
  
  return finish(id, g, ctx);
}

export default build;
