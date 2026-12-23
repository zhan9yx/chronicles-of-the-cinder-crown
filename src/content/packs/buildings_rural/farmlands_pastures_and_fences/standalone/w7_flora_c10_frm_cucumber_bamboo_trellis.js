/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/standalone/w7_flora_c10_frm_cucumber_bamboo_trellis.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT1):
 * c10_frm_cucumber_bamboo_trellis (Cucumber Bamboo Trellis).
 * Rebuilt with articulated bamboo A-frame poles, distinct culm node rings, hemp cross-lashings,
 * diagonal creeping vine tendrils, broad scalloped leaf tufts, yellow blossoms, and hanging
 * green cucumber pods. Grounded flush at minY = 0.
 * Cross-engine compliant: zero three imports, semantic materials, dry hollow aquatic beds,
 * pure-data sidecars, zero top-level eager build().
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_frm_cucumber_bamboo_trellis';

export const spec = Object.freeze({
  id: entryId,
  name: 'Cucumber Bamboo Trellis',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'trellis_pergola',
  voxelSizeMeters: 0.036,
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
        sizeM: Object.freeze([2.45, 2.38, 1.58]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([2.45, 2.38, 1.58]),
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
  const VS = 0.036;
  const g = grid(76, 72, 56, VS);
  const lod1 = (ctx.lodLevel ?? 0) >= 1;

  const soilDark = paint('ashlar', 0x3f2e1f);
  const soilMid = paint('ashlar', 0x5c4430);
  const timberEdging = paint('timber', 0x593d27);
  const mulch = paint('thatch', 0xb59152);
  const bambooPole = paint('thatch', 0x89b04a);
  const bambooNode = paint('timber', 0x597328);
  const hempLash = paint('timber', 0x4f351e);
  const hempLight = paint('thatch', 0x8f663c);
  const vineStem = paint('timber', 0x3c6b27);
  const leafDark = paint('thatch', 0x265c23);
  const leafMid = paint('thatch', 0x3d8234);
  const leafSun = paint('thatch', 0x62a844);
  const cukeDark = paint('glaze', 0x1b5224);
  const cukeMid = paint('glaze', 0x2f7d34);
  const cukeRidge = paint('thatch', 0x529c44);
  const blossom = paint('silk', 0xfacc15);

  const sweepSeg = (pts, r0, r1, colorFn, mat) => {
    for (let i = 1; i < pts.length; i += 1) {
      const a = pts[i - 1];
      const b = pts[i];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const steps = Math.max(2, Math.ceil(len * 1.3));
      for (let s = 0; s <= steps; s += 1) {
        const u = s / steps;
        const gt = (i - 1 + u) / (pts.length - 1);
        const r = Math.max(0.75, r0 + (r1 - r0) * gt);
        const px = a[0] + (b[0] - a[0]) * u;
        const py = a[1] + (b[1] - a[1]) * u;
        const pz = a[2] + (b[2] - a[2]) * u;
        g.ellipsoid(px, py, pz, r, r, r, colorFn, mat);
      }
    }
  };

  const buildBambooPole = (pts, r0, r1, nodeInterval = 8) => {
    for (let i = 1; i < pts.length; i += 1) {
      const a = pts[i - 1];
      const b = pts[i];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const steps = Math.max(2, Math.ceil(len * 1.4));
      for (let s = 0; s <= steps; s += 1) {
        const u = s / steps;
        const gt = (i - 1 + u) / (pts.length - 1);
        const r = Math.max(0.95, r0 + (r1 - r0) * gt);
        const px = a[0] + (b[0] - a[0]) * u;
        const py = a[1] + (b[1] - a[1]) * u;
        const pz = a[2] + (b[2] - a[2]) * u;
        const dAlong = u * len;
        const isNode = dAlong > 2.5 && Math.abs((dAlong % nodeInterval) - 0.5) < 0.7;
        if (isNode) {
          g.ellipsoid(px, py, pz, r + 0.55, r + 0.45, r + 0.55, bambooNode, 'bamboo');
        } else {
          g.ellipsoid(px, py, pz, r, r, r, bambooPole, 'bamboo');
        }
      }
    }
  };

  const stampScallopedLeaf = (cx, cy, cz, dirZ, scale = 1.0, seed = 0) => {
    const lobeAngles = [-1.05, -0.48, 0, 0.48, 1.05];
    for (let l = 0; l < lobeAngles.length; l += 1) {
      const ang = lobeAngles[l] + Math.sin(seed * 1.7) * 0.14;
      const reach = (l === 2 ? 3.5 : l === 1 || l === 3 ? 2.7 : 1.9) * scale;
      const lx = cx + Math.sin(ang) * reach;
      const ly = cy + Math.cos(ang) * reach * 0.65 - 0.8;
      const lz = cz + dirZ * (0.9 + Math.abs(Math.cos(ang)) * 1.1);
      const col = l === 2 ? leafSun : l === 1 || l === 3 ? leafMid : leafDark;
      g.ellipsoid(lx, ly, lz, 1.45 * scale, 1.0 * scale, 0.95 * scale, col, 'foliage');
    }
    g.ellipsoid(cx, cy - 0.3, cz - dirZ * 0.4, 0.9, 0.85, 0.9, vineStem, 'foliage');
  };

  const stampCucumber = (tx, ty, tz, len, swayX = 1) => {
    const segs = Math.max(7, Math.round(len * 1.3));
    for (let s = 0; s <= segs; s += 1) {
      const u = s / segs;
      const px = tx + Math.sin(u * Math.PI) * 1.1 * swayX;
      const py = ty - u * len;
      const pz = tz + Math.sin(u * Math.PI * 0.8) * 0.4;
      const r = u < 0.14 ? 0.95 : u > 0.86 ? 1.15 : 1.45 + Math.sin(u * Math.PI) * 0.3;
      const col = s % 3 === 0 ? cukeDark : s % 3 === 1 ? cukeMid : cukeRidge;
      g.ellipsoid(px, py, pz, r, 0.95, r, col, 'foliage');
    }
    g.box(Math.round(tx), Math.round(ty), Math.round(tz), Math.round(tx), Math.round(ty + 2), Math.round(tz), vineStem, 'foliage');
    g.ellipsoid(tx, ty - len - 0.9, tz + 0.3, 1.0, 0.85, 1.0, blossom, 'blossom');
  };

  // Grounded timber-framed raised garden bed at y = 0..5
  g.box(4, 0, 8, 71, 4, 47, timberEdging, 'timber');
  g.box(6, 1, 10, 69, 4, 45, soilDark, 'soil');
  g.box(7, 4, 11, 68, 5, 22, soilMid, 'soil');
  g.box(7, 4, 33, 68, 5, 44, soilMid, 'soil');
  // Straw mulch along twin planting rows
  g.box(8, 5, 12, 67, 6, 20, mulch, 'soil');
  g.box(8, 5, 35, 67, 6, 43, mulch, 'soil');

  // 4-bay crossed bamboo A-frame trellis (y = 5..64) with culm nodes & hemp cross-lashings
  const bayXs = lod1 ? [14, 38, 62] : [12, 29, 46, 63];
  for (const px of bayXs) {
    buildBambooPole([[px, 5, 15], [px, 57, 28], [px, 64, 32]], 1.45, 1.05, 8);
    buildBambooPole([[px, 5, 41], [px, 57, 28], [px, 64, 24]], 1.45, 1.05, 8);
    // Bold hemp X-lashing at ridge apex
    g.box(px - 2, 54, 25, px + 2, 59, 31, hempLash, 'timber');
    g.box(px - 1, 55, 24, px + 1, 58, 32, hempLight, 'timber');
  }
  // Horizontal ridge pole & two pairs of horizontal bamboo purlins
  buildBambooPole([[8, 57, 28], [67, 57, 28]], 1.3, 1.3, 9);
  buildBambooPole([[8, 26, 20], [67, 26, 20]], 1.05, 1.05, 9);
  buildBambooPole([[8, 26, 36], [67, 26, 36]], 1.05, 1.05, 9);
  buildBambooPole([[8, 43, 24], [67, 43, 24]], 1.05, 1.05, 9);
  buildBambooPole([[8, 43, 32], [67, 43, 32]], 1.05, 1.05, 9);

  // Hemp cross-lashings at every rail crossing
  for (const px of bayXs) {
    for (const [ry, rz] of [[26, 20], [26, 36], [43, 24], [43, 32]]) {
      g.box(px - 1, ry - 1, rz - 1, px + 1, ry + 1, rz + 1, hempLash, 'timber');
      g.set(px, ry, rz + 1, hempLight, 'timber');
      g.set(px, ry, rz - 1, hempLight, 'timber');
    }
  }

  // Diagonal creeping vine tendrils with broad scalloped leaf tufts (no vertical curtain ribbons!)
  const vines = [
    [[14, 6, 16], [23, 26, 20], [34, 42, 24], [42, 56, 27]],
    [[30, 6, 16], [40, 27, 20], [50, 44, 24], [58, 56, 27]],
    [[60, 6, 16], [51, 26, 20], [42, 43, 24], [32, 56, 27]],
    [[16, 6, 40], [26, 27, 36], [36, 43, 32], [44, 56, 29]],
    [[38, 6, 40], [48, 25, 36], [56, 42, 32], [62, 56, 29]],
    [[62, 6, 40], [52, 26, 36], [40, 44, 32], [30, 56, 29]],
  ];
  const useVines = lod1 ? vines.slice(0, 4) : vines;
  for (let i = 0; i < useVines.length; i += 1) {
    const pts = useVines[i];
    sweepSeg(pts, 1.0, 0.72, vineStem, 'foliage');
    const dirZ = pts[0][2] < 28 ? -1 : 1;
    for (let k = 1; k < pts.length; k += 1) {
      const p = pts[k];
      stampScallopedLeaf(p[0], p[1] + 1.5, p[2] + dirZ * 1.3, dirZ, k === pts.length - 1 ? 0.92 : 1.02, i * 5 + k);
    }
    const mid = pts[1];
    g.ellipsoid(mid[0] + 2, mid[1] + 2, mid[2] + dirZ * 2, 1.15, 1.05, 1.05, blossom, 'blossom');
  }

  // Distinct hanging green cucumber pods under both slopes
  const cukes = [
    [20, 42, 22, 12, 1], [38, 42, 22, 14, -1], [54, 42, 22, 11, 1],
    [24, 42, 34, 13, -1], [43, 42, 34, 14, 1], [56, 42, 34, 11, -1],
  ];
  for (const [cx, cy, cz, len, sway] of cukes) {
    stampCucumber(cx, cy, cz, len, sway);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

export default build;
