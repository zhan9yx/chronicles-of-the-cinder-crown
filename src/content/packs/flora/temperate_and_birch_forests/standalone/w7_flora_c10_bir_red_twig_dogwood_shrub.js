/**
 * @file src/content/packs/flora/temperate_and_birch_forests/standalone/w7_flora_c10_bir_red_twig_dogwood_shrub.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT1):
 * c10_bir_red_twig_dogwood_shrub (Red Twig Dogwood Shrub).
 * Wave-25C1 P0 Track A rework: organic crimson curving canes, ragged layered
 * foliage clusters, irregular white corymb blossoms, grounded flush at minY === 0.
 * Cross-engine compliant: zero three imports, semantic materials, pure-data sidecars,
 * zero top-level eager build().
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_bir_red_twig_dogwood_shrub';

export const spec = Object.freeze({
  id: entryId,
  name: 'Red Twig Dogwood Shrub',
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
        sizeM: Object.freeze([2.07, 1.75, 2.07]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([2.07, 1.75, 2.07]),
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
  phaseSeed: 420,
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

function drawCurvedStem(g, p0, p1, p2, p3, r0, r1, colorAtT, mat, steps) {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const p = bezier3(p0, p1, p2, p3, t);
    const r = r0 + (r1 - r0) * t;
    const py = Math.max(r * 0.5, p[1]);
    stampClampedSphere(g, p[0], py, p[2], r, colorAtT(t), mat);
  }
}

function placeLeafCluster(g, tx, ty, tz, scale, pickLeaf, rnd, cx, cz, lod1) {
  const puffCount = lod1 ? 4 : 7;
  for (let k = 0; k < puffCount; k++) {
    const a = (k / puffCount) * Math.PI * 2 + (rnd() - 0.5) * 0.9;
    const dist = k === 0 ? 0 : (1.1 + rnd() * 2.6) * scale;
    const px = tx + Math.cos(a) * dist;
    const pz = tz + Math.sin(a) * dist;
    const py = ty + (rnd() - 0.45) * 2.6 * scale;
    const rx = (1.3 + rnd() * 1.4) * scale;
    const ry = (0.9 + rnd() * 1.0) * scale;
    const rz = (1.2 + rnd() * 1.3) * scale;
    const yNorm = Math.max(0, Math.min(1, (py - 8) / 26));
    const dNorm = Math.max(0, Math.min(1, Math.hypot(px - cx, pz - cz) / 19));
    stampClampedEllipsoid(g, px, py, pz, rx, ry, rz, pickLeaf(yNorm, dNorm, rnd()), 'foliage');

    // Ragged outer leaf tips breaking up any rounded edge
    const tipCount = lod1 ? 1 : 2;
    for (let j = 0; j < tipCount; j++) {
      const ta = a + (rnd() - 0.5) * 1.2;
      const lx = Math.round(px + Math.cos(ta) * (rx + 0.5));
      const lz = Math.round(pz + Math.sin(ta) * (rz + 0.5));
      const ly = Math.round(py + (rnd() - 0.5) * (ry + 0.9));
      if (lx >= 0 && lx < g.dimX && ly >= 0 && ly < g.dimY && lz >= 0 && lz < g.dimZ) {
        g.set(lx, ly, lz, pickLeaf(Math.min(1, yNorm + 0.14), dNorm, rnd())(lx, ly, lz), 'foliage');
      }
    }
  }
}

function placeCorymbBlossom(g, tx, ty, tz, scale, florets, rnd) {
  const count = Math.round(6 + rnd() * 6);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + (rnd() - 0.5) * 0.7;
    const r = (i === 0 ? 0 : 0.6 + rnd() * 1.9) * scale;
    const fx = tx + Math.cos(a) * r;
    const fz = tz + Math.sin(a) * r;
    const fy = ty + (i === 0 ? 0.5 : (rnd() - 0.35) * 1.1) * scale;
    const fColor = i === 0 && rnd() < 0.45
      ? florets.center
      : rnd() < 0.62 ? florets.bright : florets.ivory;
    const rad = (0.55 + rnd() * 0.45) * scale;
    stampClampedEllipsoid(g, fx, fy, fz, rad * 1.1, rad * 0.72, rad * 1.1, fColor, 'foliage');
  }
}

export function build(id = entryId, ctx = {}) {
  const VS = 0.045;
  const g = grid(64, 52, 64, VS);

  g.materialKeys = [];
  g._matIndexByKey.clear();
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 2807800420 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  // Crimson-red dogwood stem palette (defining hallmark of Cornus sericea)
  const stemBase = paint('timber', 0x5c141c);
  const stemMid = paint('timber', 0x9c1f28);
  const stemTip = paint('timber', 0xcc3638);
  const stemAtT = (t) => (t < 0.32 ? stemBase : t < 0.72 ? stemMid : stemTip);

  // Layered deciduous green foliage
  const leafSun = paint('scale', 0x9cc754);
  const leafMid = paint('scale', 0x629636);
  const leafCore = paint('scale', 0x3b6926);
  const leafShade = paint('scale', 0x224217);
  const pickLeaf = (yNorm, dNorm, jitter) => {
    const score = yNorm * 0.72 + dNorm * 0.28 + (jitter - 0.5) * 0.22;
    if (score > 0.72) return leafSun;
    if (score > 0.48) return leafMid;
    if (score > 0.26) return leafCore;
    return leafShade;
  };

  // Delicate white corymb blossoms
  const florets = {
    bright: paint('glaze', 0xf8f6ee),
    ivory: paint('glaze', 0xe5e0cf),
    center: paint('glaze', 0xd6d489),
  };

  // Organic woodland soil & mossy base (zero grey cube artifact, strictly y >= 0)
  const soilDark = paint('ashlar', 0x3d2c1e);
  const soilWarm = paint('ashlar', 0x523b28);
  const mossDeep = paint('scale', 0x3b5825);
  const mossBright = paint('scale', 0x5b7f36);

  const cx = 32, cz = 32;

  // Sculpted organic humus mound anchored flush at y = 0
  stampClampedEllipsoid(g, cx, 1.0, cz, 8.8, 2.2, 8.2, soilDark, 'soil');
  for (let m = 0; m < 8; m++) {
    const ma = (m / 8) * Math.PI * 2 + (rnd() - 0.5) * 0.45;
    const md = 4.2 + rnd() * 4.8;
    const mx = cx + Math.cos(ma) * md;
    const mz = cz + Math.sin(ma) * md;
    const rx = 3.6 + rnd() * 2.4;
    const rz = 3.2 + rnd() * 2.2;
    stampClampedEllipsoid(g, mx, 0.55, mz, rx, 1.15 + rnd() * 0.55, rz, m % 2 === 0 ? soilDark : soilWarm, 'soil');
    if (m % 2 === 0) {
      stampClampedEllipsoid(g, mx + (rnd() - 0.5) * 1.4, 1.15, mz + (rnd() - 0.5) * 1.4, rx * 0.62, 0.72, rz * 0.58, rnd() < 0.5 ? mossDeep : mossBright, 'foliage');
    }
  }
  // Ensure clean flat contact patch across core base at y = 0
  for (let dz = -5; dz <= 5; dz++) {
    for (let dx = -5; dx <= 5; dx++) {
      if (dx * dx + dz * dz <= 25) {
        g.set(cx + dx, 0, cz + dz, soilDark(cx + dx, 0, cz + dz), 'soil');
      }
    }
  }

  // Anchored crimson root flares sweeping into soil mound at y = 0..2
  const rootCount = lod1 ? 4 : 6;
  for (let r = 0; r < rootCount; r++) {
    const ra = (r / rootCount) * Math.PI * 2 + (rnd() - 0.5) * 0.35;
    const p0 = [cx + Math.cos(ra) * 1.2, 2.2, cz + Math.sin(ra) * 1.2];
    const p1 = [cx + Math.cos(ra) * 3.8, 1.9, cz + Math.sin(ra) * 3.8];
    const p2 = [cx + Math.cos(ra) * 6.5, 0.9, cz + Math.sin(ra) * 6.5];
    const p3 = [cx + Math.cos(ra) * (8.5 + rnd() * 2.2), 0.25, cz + Math.sin(ra) * (8.5 + rnd() * 2.2)];
    drawCurvedStem(g, p0, p1, p2, p3, 1.05, 0.45, () => stemBase, 'timber', 12);
  }

  // Multi-cane curving crimson dogwood framework
  const stemCount = lod1 ? 6 : 10;
  const foliageTips = [];
  const blossomTips = [];

  for (let s = 0; s < stemCount; s++) {
    const baseAngle = (s / stemCount) * Math.PI * 2 + (rnd() - 0.5) * 0.34;
    const swirl = (rnd() - 0.5) * 0.52;
    const isOuter = s % 2 === 0;
    const peakH = isOuter ? (20 + rnd() * 11) : (26 + rnd() * 12);
    const outR = isOuter ? (13 + rnd() * 7) : (7.5 + rnd() * 6.5);
    const startR = 0.8 + rnd() * 2.4;

    const p0 = [cx + Math.cos(baseAngle) * startR, 1.4, cz + Math.sin(baseAngle) * startR];
    const p1 = [
      cx + Math.cos(baseAngle + swirl * 0.35) * (startR + outR * 0.26),
      peakH * 0.38,
      cz + Math.sin(baseAngle + swirl * 0.35) * (startR + outR * 0.26),
    ];
    const p2 = [
      cx + Math.cos(baseAngle + swirl * 0.85) * (outR * 0.78),
      peakH * 0.78 + (rnd() - 0.5) * 4,
      cz + Math.sin(baseAngle + swirl * 0.85) * (outR * 0.78),
    ];
    const p3 = [
      cx + Math.cos(baseAngle + swirl) * outR,
      peakH + (isOuter ? -2.5 : 1.0) + (rnd() - 0.5) * 3.0,
      cz + Math.sin(baseAngle + swirl) * outR,
    ];
    drawCurvedStem(g, p0, p1, p2, p3, 1.15, 0.58, stemAtT, 'timber', 24);

    // Side forks radiating off mid-to-upper crimson canes
    const forkCount = lod1 ? 1 : 2;
    for (let f = 0; f < forkCount; f++) {
      const ft = 0.48 + f * 0.24 + (rnd() - 0.5) * 0.08;
      const fp0 = bezier3(p0, p1, p2, p3, ft);
      const fa = baseAngle + swirl * 0.7 + (f % 2 === 0 ? 1 : -1) * (0.48 + rnd() * 0.45);
      const flen = 5.5 + rnd() * 4.5;
      const fp1 = [fp0[0] + Math.cos(fa) * flen * 0.4, fp0[1] + 2.2 + rnd() * 2.2, fp0[2] + Math.sin(fa) * flen * 0.4];
      const fp2 = [fp0[0] + Math.cos(fa) * flen * 0.82, fp0[1] + 4.0 + rnd() * 2.5, fp0[2] + Math.sin(fa) * flen * 0.82];
      const fp3 = [fp0[0] + Math.cos(fa) * flen, fp0[1] + 4.5 + (rnd() - 0.35) * 3.2, fp0[2] + Math.sin(fa) * flen];
      drawCurvedStem(g, fp0, fp1, fp2, fp3, 0.78, 0.42, (t) => (t < 0.35 ? stemMid : stemTip), 'timber', 14);
      foliageTips.push({ pos: fp3, scale: 0.78 + rnd() * 0.38 });
      if (rnd() < 0.52 && fp3[1] > 16) {
        blossomTips.push({ pos: [fp3[0] + Math.cos(fa) * 0.8, fp3[1] + 1.8, fp3[2] + Math.sin(fa) * 0.8], scale: 0.82 + rnd() * 0.36 });
      }
    }

    foliageTips.push({ pos: p3, scale: 0.92 + rnd() * 0.38 });
    const midPt = bezier3(p0, p1, p2, p3, 0.72);
    if (midPt[1] > 11 && rnd() < 0.65) {
      foliageTips.push({ pos: midPt, scale: 0.72 + rnd() * 0.25 });
    }
    if (s % 2 === 0 || rnd() < 0.45) {
      blossomTips.push({ pos: [p3[0] + (rnd() - 0.5) * 1.6, p3[1] + 2.2, p3[2] + (rnd() - 0.5) * 1.6], scale: 0.9 + rnd() * 0.42 });
    }
  }

  // Place ragged asymmetric foliage clusters along branch tips
  for (const tip of foliageTips) {
    placeLeafCluster(g, tip.pos[0], tip.pos[1], tip.pos[2], tip.scale, pickLeaf, rnd, cx, cz, lod1);
  }

  // Place irregular delicate white corymb blossoms asymmetrically on outer/upper sprays
  for (const bt of blossomTips) {
    placeCorymbBlossom(g, bt.pos[0], bt.pos[1], bt.pos[2], bt.scale, florets, rnd);
  }

  return finish(id, g, ctx);
}

export default build;
