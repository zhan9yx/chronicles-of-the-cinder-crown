/**
 * @file src/content/packs/flora/temperate_and_birch_forests/standalone/w7_flora_c10_bir_ivy_wrapped_tree_stump.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT1-HERO):
 * c10_bir_ivy_wrapped_tree_stump (Ivy-Wrapped Weathered Birch Stump).
 * Cross-engine compliant: zero three imports, semantic materials, dry hollow aquatic beds,
 * pure-data sidecars, zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_bir_ivy_wrapped_tree_stump';

export const spec = Object.freeze({
  id: entryId,
  name: 'Ivy Wrapped Tree Stump',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'opt1_hero_stump',
  voxelSizeMeters: 0.045,
  tags: Object.freeze(['flora', 'opt1', 'opt1_hero_stump', 'birch', 'ivy']),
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
        sizeM: Object.freeze([2.21, 2.07, 2.21]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([2.21, 2.07, 2.21]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt1',
  stiffness: 0.78,
  amplitudeM: 0.04,
  freqHz: 0.95,
  gustResponse: 0.8,
  phaseSeed: 543,
});

export function build(id = entryId, ctx = {}) {
  const VS = 0.045;
  const g = grid(62, 58, 62, VS);
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 403620543 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  const soilDark = paint('ashlar', 0x3b2c20);
  const soilMoss = paint('scale', 0x4d7330);
  const birchWhite = paint('plaster', 0xdfd8cc);
  const birchLenticel = paint('timber', 0x2c2825);
  const heartwood = paint('endgrain', 0x8a6443);
  const heartDark = paint('timber', 0x4a3424);
  const ivySun = paint('scale', 0x8cc748);
  const ivyMid = paint('scale', 0x4e8c2c);
  const ivyShade = paint('scale', 0x2a541b);
  const fungusCream = paint('glaze', 0xe5cca0);

  const cx = 31, cz = 31;
  // Grounded mossy forest loam mound (minY = 0)
  g.ellipsoid(cx, 1.5, cz, 24, 3.2, 23, soilDark, 'stone');
  g.ellipsoid(cx, 3.0, cz, 20, 2.5, 19, soilMoss, 'moss');

  // Six flared white-birch buttress roots gripping the mossy soil
  for (let r = 0; r < 6; r++) {
    const ang = (r / 6) * Math.PI * 2 + 0.22;
    const pts = [];
    for (let k = 0; k <= 7; k++) {
      const t = k / 7;
      pts.push([
        cx + Math.cos(ang) * (5 + t * 18),
        Math.max(1, 14 - t * 13 + Math.sin(t * Math.PI) * 2.2),
        cz + Math.sin(ang) * (5 + t * 18),
      ]);
    }
    strand(g, pts, r % 2 === 0 ? birchWhite : heartDark, 2.4, 'bark');
  }

  // Tall weathered hollow birch stump (y = 2..46) with slanted lightning-broken crown
  for (let y = 2; y <= 44; y++) {
    const t = y / 44;
    const rOuter = 11.2 - t * 2.4 + Math.sin(t * Math.PI * 2) * 0.7;
    const rMax = Math.ceil(rOuter + 1);
    for (let dz = -rMax; dz <= rMax; dz++) {
      for (let dx = -rMax; dx <= rMax; dx++) {
        const d = Math.hypot(dx, dz);
        const a = Math.atan2(dz, dx);
        const fluted = rOuter + Math.sin(a * 5 + y * 0.08) * 1.1;
        // Slanted fractured top rim
        const rimH = 38 + Math.round(Math.cos(a - 0.7) * 5.5 + Math.sin(a * 3) * 2.0);
        if (y > rimH || d > fluted) continue;
        // Hollow decayed heartwood cavity in upper half
        if (y > 22 && d < fluted - 3.6) continue;
        const isInner = d < fluted - 1.6 || y >= rimH - 1;
        const isLenticel = !isInner && (y % 5 === 0) && ((Math.floor(a * 4) + y) % 3 === 0);
        const col = isInner
          ? (d < fluted - 2.6 ? heartDark : heartwood)
          : isLenticel ? birchLenticel : birchWhite;
        g.set(cx + dx, y, cz + dz, col, 'bark');
      }
    }
  }

  // Spiraling lush emerald ivy vines wrapping the birch bark + cascading leaf clusters
  const vineCount = lod1 ? 4 : 7;
  for (let v = 0; v < vineCount; v++) {
    const startA = (v / vineCount) * Math.PI * 2;
    const pts = [];
    const steps = lod1 ? 10 : 16;
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const a = startA + f * 3.8;
      const y = 3 + f * 39;
      const r = 11.4 - f * 2.2;
      const px = cx + Math.cos(a) * r;
      const pz = cz + Math.sin(a) * r;
      pts.push([px, y, pz]);
      if (s % 2 === 1) {
        const lr = 2.4 + rnd() * 1.8;
        g.ellipsoid(px + Math.cos(a) * 1.2, y, pz + Math.sin(a) * 1.2, lr, lr * 0.78, lr, s > steps * 0.6 ? ivySun : s % 4 === 1 ? ivyMid : ivyShade, 'foliage');
      }
    }
    strand(g, pts, ivyShade, 0.9, 'foliage');
  }

  // Crown moss pillow, shelf fungi, and arching woodland fern fronds around root clefts
  g.ellipsoid(cx + 3, 41, cz - 2, 7.2, 3.2, 6.8, ivyMid, 'moss');
  g.ellipsoid(cx - 2, 43, cz + 1, 5.2, 2.5, 5.2, ivySun, 'moss');
  for (let f = 0; f < (lod1 ? 4 : 8); f++) {
    const fa = (f / 8) * Math.PI * 2 + 0.4;
    const fx = cx + Math.cos(fa) * 14;
    const fz = cz + Math.sin(fa) * 14;
    strand(g, [[fx, 3, fz], [fx + Math.cos(fa) * 6, 13, fz + Math.sin(fa) * 6], [fx + Math.cos(fa) * 11, 10, fz + Math.sin(fa) * 11]], f % 2 === 0 ? ivyMid : ivySun, 1.1, 'foliage');
  }
  for (let b = 0; b < 5; b++) {
    const ba = 0.6 + b * 0.42;
    const by = 12 + b * 4.5;
    g.ellipsoid(cx + Math.cos(ba) * 11.5, by, cz + Math.sin(ba) * 11.5, 3.4, 1.1, 2.8, fungusCream, 'foliage');
  }

  return finish(id, g, ctx);
}

export default build;
