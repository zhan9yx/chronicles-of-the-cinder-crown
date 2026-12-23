/**
 * @file src/content/packs/flora/temperate_and_birch_forests/standalone/w7_flora_c10_bir_viburnum_white_bloom_shrub.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT1):
 * c10_bir_viburnum_white_bloom_shrub (Viburnum White Bloom Shrub).
 * Wave-25C1 P0 Track A rework: asymmetric woody viburnum branches, deep green
 * layered foliage, varied snowy-white snowball/corymb clusters, mossy soil mound,
 * grounded flush at minY === 0. Cross-engine compliant: zero three imports,
 * semantic materials, pure-data sidecars, zero top-level eager build().
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_bir_viburnum_white_bloom_shrub';

export const spec = Object.freeze({
  id: entryId,
  name: 'Viburnum White Bloom Shrub',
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
        sizeM: Object.freeze([1.94, 1.67, 2.07]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.94, 1.67, 2.07]),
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
  phaseSeed: 321,
});

function bezier3(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const u2 = u * u, u3 = u2 * u;
  const t2 = t * t, t3 = t2 * t;
  return [
    u3 * p0[0] + 3 * u2 * t * p1[0] + 3 * u * t2 * p2[0] + t3 * p3[0],
    u3 * p0[1] + 3 * u2 * t * p1[1] + 3 * u * t2 * p2[1] + t3 * p3[1],
    u3 * p0[2] + 3 * u2 * t * p1[2] + 3 * u * t2 * p2[2] + t3 * p3[2],
  ];
}

function stampClampedSphere(g, cx, cy, cz, r, colorFn, mat) {
  const ri = Math.ceil(r);
  const r2 = r * r;
  const ix0 = Math.max(0, Math.floor(cx - ri));
  const ix1 = Math.min(g.dimX - 1, Math.ceil(cx + ri));
  const iy0 = Math.max(0, Math.floor(cy - ri));
  const iy1 = Math.min(g.dimY - 1, Math.ceil(cy + ri));
  const iz0 = Math.max(0, Math.floor(cz - ri));
  const iz1 = Math.min(g.dimZ - 1, Math.ceil(cz + ri));
  for (let y = iy0; y <= iy1; y++) {
    const dy = y - cy;
    for (let z = iz0; z <= iz1; z++) {
      const dz = z - cz;
      for (let x = ix0; x <= ix1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy + dz * dz <= r2) {
          g.set(x, y, z, colorFn(x, y, z), mat);
        }
      }
    }
  }
}

function stampClampedEllipsoid(g, cx, cy, cz, rx, ry, rz, colorFn, mat) {
  const ix0 = Math.max(0, Math.floor(cx - rx));
  const ix1 = Math.min(g.dimX - 1, Math.ceil(cx + rx));
  const iy0 = Math.max(0, Math.floor(cy - ry));
  const iy1 = Math.min(g.dimY - 1, Math.ceil(cy + ry));
  const iz0 = Math.max(0, Math.floor(cz - rz));
  const iz1 = Math.min(g.dimZ - 1, Math.ceil(cz + rz));
  for (let y = iy0; y <= iy1; y++) {
    const ny = (y - cy) / ry;
    const ny2 = ny * ny;
    for (let z = iz0; z <= iz1; z++) {
      const nz = (z - cz) / rz;
      const nz2 = nz * nz;
      for (let x = ix0; x <= ix1; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny2 + nz2 <= 1.0) {
          g.set(x, y, z, colorFn(x, y, z), mat);
        }
      }
    }
  }
}

function drawCurvedBranch(g, p0, p1, p2, p3, r0, r1, colorAtT, mat, steps) {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const p = bezier3(p0, p1, p2, p3, t);
    const r = r0 + (r1 - r0) * t;
    const py = Math.max(r * 0.5, p[1]);
    stampClampedSphere(g, p[0], py, p[2], r, colorAtT(t), mat);
  }
}

function placeViburnumLeafSpray(g, tx, ty, tz, scale, pickLeaf, rnd, cx, cz, lod1) {
  const puffCount = lod1 ? 5 : 8;
  for (let k = 0; k < puffCount; k++) {
    const a = (k / puffCount) * Math.PI * 2 + (rnd() - 0.5) * 0.85;
    const dist = k === 0 ? 0 : (1.2 + rnd() * 2.9) * scale;
    const px = tx + Math.cos(a) * dist;
    const pz = tz + Math.sin(a) * dist;
    const py = ty + (rnd() - 0.5) * 2.8 * scale;
    const rx = (1.6 + rnd() * 1.5) * scale;
    const ry = (1.1 + rnd() * 1.1) * scale;
    const rz = (1.5 + rnd() * 1.4) * scale;
    const yNorm = Math.max(0, Math.min(1, (py - 7) / 26));
    const dNorm = Math.max(0, Math.min(1, Math.hypot(px - cx, pz - cz) / 18));
    stampClampedEllipsoid(g, px, py, pz, rx, ry, rz, pickLeaf(yNorm, dNorm, rnd()), 'foliage');

    const edgeTips = lod1 ? 1 : 2;
    for (let j = 0; j < edgeTips; j++) {
      const ta = a + (rnd() - 0.5) * 1.1;
      const lx = Math.round(px + Math.cos(ta) * (rx + 0.45));
      const lz = Math.round(pz + Math.sin(ta) * (rz + 0.45));
      const ly = Math.round(py + (rnd() - 0.5) * (ry + 0.8));
      if (lx >= 0 && lx < g.dimX && ly >= 0 && ly < g.dimY && lz >= 0 && lz < g.dimZ) {
        g.set(lx, ly, lz, pickLeaf(Math.min(1, yNorm + 0.12), dNorm, rnd())(lx, ly, lz), 'foliage');
      }
    }
  }
}

function placeSnowballCluster(g, tx, ty, tz, radius, bloomPalette, rnd, isFlatCorymb) {
  // Varied organic snowball globes & lacy corymbs nested cleanly into branch tips
  const subCount = isFlatCorymb ? 7 : 10;
  for (let i = 0; i < subCount; i++) {
    const u = rnd() * Math.PI * 2;
    const elev = isFlatCorymb ? (0.15 + rnd() * 0.55) : ((rnd() - 0.32) * 1.35);
    const d = i === 0 ? 0 : radius * (0.35 + rnd() * 0.55);
    const fx = tx + Math.cos(u) * Math.cos(elev) * d;
    const fz = tz + Math.sin(u) * Math.cos(elev) * d;
    const fy = ty + Math.sin(elev) * d * (isFlatCorymb ? 0.5 : 0.85);
    const r = radius * (i === 0 ? 0.58 : 0.32 + rnd() * 0.25);
    const isTop = fy >= ty + radius * 0.12;
    const isBottom = fy <= ty - radius * 0.2;
    const fn = isBottom ? bloomPalette.shade : isTop && rnd() < 0.7 ? bloomPalette.pure : bloomPalette.ivory;
    stampClampedSphere(g, fx, fy, fz, r, fn, 'foliage');
  }
}

export function build(id = entryId, ctx = {}) {
  const VS = 0.045;
  const g = grid(64, 52, 64, VS);

  g.materialKeys = [];
  g._matIndexByKey.clear();
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 817365321 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  // Warm grey-brown woody viburnum bark
  const barkDark = paint('timber', 0x45372b);
  const barkMid = paint('timber', 0x614f3f);
  const barkTwig = paint('timber', 0x786552);
  const barkAtT = (t) => (t < 0.35 ? barkDark : t < 0.75 ? barkMid : barkTwig);

  // Rich deciduous viburnum foliage (high contrast against snowy-white blooms)
  const leafSun = paint('scale', 0x79ab50);
  const leafMid = paint('scale', 0x4f843e);
  const leafCore = paint('scale', 0x315c2f);
  const leafShade = paint('scale', 0x1e3b21);
  const pickLeaf = (yNorm, dNorm, jitter) => {
    const score = yNorm * 0.68 + dNorm * 0.32 + (jitter - 0.5) * 0.22;
    if (score > 0.70) return leafSun;
    if (score > 0.46) return leafMid;
    if (score > 0.24) return leafCore;
    return leafShade;
  };

  // Snowy-white snowball / corymb flower clusters with soft shaded undersides
  const bloomPalette = {
    pure: paint('glaze', 0xfbfcfa),
    ivory: paint('glaze', 0xede8dc),
    shade: paint('glaze', 0xcfd9d6),
  };

  // Organic mossy woodland soil mound (replaces grey stone disc, strictly y >= 0)
  const soilDark = paint('ashlar', 0x392b1f);
  const soilWarm = paint('ashlar', 0x4d3a2a);
  const mossDeep = paint('scale', 0x385729);
  const mossFresh = paint('scale', 0x567b39);

  const cx = 32, cz = 32;

  stampClampedEllipsoid(g, cx, 1.0, cz, 8.6, 2.2, 8.4, soilDark, 'soil');
  for (let m = 0; m < 8; m++) {
    const ma = (m / 8) * Math.PI * 2 + (rnd() - 0.5) * 0.42;
    const md = 4.0 + rnd() * 4.6;
    const mx = cx + Math.cos(ma) * md;
    const mz = cz + Math.sin(ma) * md;
    const rx = 3.5 + rnd() * 2.4;
    const rz = 3.3 + rnd() * 2.2;
    stampClampedEllipsoid(g, mx, 0.6, mz, rx, 1.15 + rnd() * 0.6, rz, m % 2 === 0 ? soilDark : soilWarm, 'soil');
    stampClampedEllipsoid(g, mx + (rnd() - 0.5) * 1.5, 1.2, mz + (rnd() - 0.5) * 1.5, rx * 0.66, 0.8, rz * 0.62, m % 3 === 0 ? mossFresh : mossDeep, 'foliage');
  }
  for (let dz = -5; dz <= 5; dz++) {
    for (let dx = -5; dx <= 5; dx++) {
      if (dx * dx + dz * dz <= 25) {
        g.set(cx + dx, 0, cz + dz, soilDark(cx + dx, 0, cz + dz), 'soil');
      }
    }
  }

  // Root buttresses cleanly seated at y = 0..2
  const rootCount = lod1 ? 4 : 6;
  for (let r = 0; r < rootCount; r++) {
    const ra = (r / rootCount) * Math.PI * 2 + (rnd() - 0.5) * 0.35;
    const p0 = [cx + Math.cos(ra) * 1.3, 2.4, cz + Math.sin(ra) * 1.3];
    const p1 = [cx + Math.cos(ra) * 4.0, 2.0, cz + Math.sin(ra) * 4.0];
    const p2 = [cx + Math.cos(ra) * 6.5, 0.95, cz + Math.sin(ra) * 6.5];
    const p3 = [cx + Math.cos(ra) * (8.4 + rnd() * 2.0), 0.25, cz + Math.sin(ra) * (8.4 + rnd() * 2.0)];
    drawCurvedBranch(g, p0, p1, p2, p3, 1.15, 0.5, () => barkDark, 'timber', 12);
  }

  // Asymmetric woody viburnum branches at varied heights and lean angles
  const stemCount = lod1 ? 6 : 9;
  const leafNodes = [];
  const bloomNodes = [];

  for (let s = 0; s < stemCount; s++) {
    const a = (s / stemCount) * Math.PI * 2 + (rnd() - 0.5) * 0.42;
    const lean = (rnd() - 0.5) * 0.4;
    const tier = s % 3; // 0 = low outer, 1 = mid sweeping, 2 = tall crown
    const targetH = tier === 0 ? (15 + rnd() * 6) : tier === 1 ? (22 + rnd() * 6) : (27 + rnd() * 8);
    const targetR = tier === 0 ? (12 + rnd() * 6) : tier === 1 ? (10 + rnd() * 6.5) : (5.5 + rnd() * 6.5);
    const sr = 0.9 + rnd() * 2.1;

    const p0 = [cx + Math.cos(a) * sr, 1.5, cz + Math.sin(a) * sr];
    const p1 = [
      cx + Math.cos(a + lean * 0.3) * (sr + targetR * 0.28),
      targetH * 0.36,
      cz + Math.sin(a + lean * 0.3) * (sr + targetR * 0.28),
    ];
    const p2 = [
      cx + Math.cos(a + lean * 0.8) * (targetR * 0.82),
      targetH * 0.78,
      cz + Math.sin(a + lean * 0.8) * (targetR * 0.82),
    ];
    const p3 = [
      cx + Math.cos(a + lean) * targetR,
      targetH,
      cz + Math.sin(a + lean) * targetR,
    ];
    drawCurvedBranch(g, p0, p1, p2, p3, 1.25, 0.62, barkAtT, 'timber', 22);

    leafNodes.push({ pos: bezier3(p0, p1, p2, p3, 0.68), scale: 0.88 + rnd() * 0.26 });
    leafNodes.push({ pos: p3, scale: 0.96 + rnd() * 0.34 });

    // Side shoots carrying varied foliage & flower clusters
    const forks = lod1 ? 1 : 2;
    for (let f = 0; f < forks; f++) {
      const ft = 0.44 + f * 0.28 + (rnd() - 0.5) * 0.08;
      const fp0 = bezier3(p0, p1, p2, p3, ft);
      const fa = a + lean * 0.5 + (f === 0 ? 1 : -1) * (0.55 + rnd() * 0.45);
      const flen = 4.8 + rnd() * 4.2;
      const fp1 = [fp0[0] + Math.cos(fa) * flen * 0.45, fp0[1] + 1.8 + rnd() * 2.0, fp0[2] + Math.sin(fa) * flen * 0.45];
      const fp2 = [fp0[0] + Math.cos(fa) * flen * 0.85, fp0[1] + 2.8 + rnd() * 2.4, fp0[2] + Math.sin(fa) * flen * 0.85];
      const fp3 = [fp0[0] + Math.cos(fa) * flen, fp0[1] + 3.2 + (rnd() - 0.4) * 2.8, fp0[2] + Math.sin(fa) * flen];
      drawCurvedBranch(g, fp0, fp1, fp2, fp3, 0.82, 0.44, () => barkTwig, 'timber', 13);
      leafNodes.push({ pos: fp3, scale: 0.82 + rnd() * 0.28 });

      if (rnd() < 0.72) {
        const outShift = 1.2 + rnd() * 1.1;
        bloomNodes.push({
          pos: [fp3[0] + Math.cos(fa) * outShift, fp3[1] + 1.2 + (rnd() - 0.35) * 1.4, fp3[2] + Math.sin(fa) * outShift],
          radius: 1.7 + rnd() * 1.35,
          isFlat: rnd() < 0.4,
        });
      }
    }

    // Main tip snowball / corymb bloom with asymmetric size and nesting offset
    bloomNodes.push({
      pos: [
        p3[0] + Math.cos(a + lean) * (1.0 + rnd() * 1.4),
        p3[1] + 1.4 + (rnd() - 0.25) * 1.8,
        p3[2] + Math.sin(a + lean) * (1.0 + rnd() * 1.4),
      ],
      radius: tier === 2 ? (2.3 + rnd() * 1.3) : (1.85 + rnd() * 1.25),
      isFlat: tier === 0 ? rnd() < 0.55 : rnd() < 0.28,
    });
  }

  for (const node of leafNodes) {
    placeViburnumLeafSpray(g, node.pos[0], node.pos[1], node.pos[2], node.scale, pickLeaf, rnd, cx, cz, lod1);
  }

  for (const bn of bloomNodes) {
    placeSnowballCluster(g, bn.pos[0], bn.pos[1], bn.pos[2], bn.radius, bloomPalette, rnd, bn.isFlat);
  }

  return finish(id, g, ctx);
}

export default build;
