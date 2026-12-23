/**
 * @file src/content/packs/flora/temperate_and_birch_forests/standalone/w7_flora_c10_bir_woodshade_honeysuckle_bush.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT1):
 * c10_bir_woodshade_honeysuckle_bush (Woodshade Honeysuckle Bush).
 * Wave-25C1 P0 Track A rework: draping vine-like woodshade arching branches,
 * cascading layered green leaves, asymmetric cream-gold honeysuckle flower sprays,
 * grounded flush at minY === 0 with zero stray grey cube artifacts.
 * Cross-engine compliant: zero three imports, semantic materials, pure-data sidecars,
 * zero top-level eager build().
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_bir_woodshade_honeysuckle_bush';

export const spec = Object.freeze({
  id: entryId,
  name: 'Woodshade Honeysuckle Bush',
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
        sizeM: Object.freeze([2.12, 1.75, 2.02]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([2.12, 1.75, 2.02]),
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
  phaseSeed: 476,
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

function drawArchingVine(g, p0, p1, p2, p3, r0, r1, colorAtT, mat, steps) {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const p = bezier3(p0, p1, p2, p3, t);
    const r = r0 + (r1 - r0) * t;
    const py = Math.max(r * 0.5, p[1]);
    stampClampedSphere(g, p[0], py, p[2], r, colorAtT(t), mat);
  }
}

function placeCascadingLeaf(g, px, py, pz, outAngle, scale, pickLeaf, rnd, cx, cz) {
  const perpX = -Math.sin(outAngle);
  const perpZ = Math.cos(outAngle);
  const ox = Math.cos(outAngle);
  const oz = Math.sin(outAngle);
  const yNorm = Math.max(0, Math.min(1, (py - 6) / 26));
  const dNorm = Math.max(0, Math.min(1, Math.hypot(px - cx, pz - cz) / 20));

  // Opposite-paired woodland honeysuckle leaf sprays flanking the arching vine
  for (const side of [-1, 1]) {
    const lat = (1.1 + rnd() * 0.9) * scale;
    const lx = px + perpX * side * lat + ox * (rnd() - 0.3) * 1.1;
    const lz = pz + perpZ * side * lat + oz * (rnd() - 0.3) * 1.1;
    const ly = py - 0.35 + (rnd() - 0.45) * 1.6 * scale;
    const rx = (1.35 + rnd() * 1.0) * scale;
    const ry = (0.78 + rnd() * 0.65) * scale;
    const rz = (1.25 + rnd() * 0.95) * scale;
    stampClampedEllipsoid(g, lx, ly, lz, rx, ry, rz, pickLeaf(yNorm, dNorm, rnd()), 'foliage');

    // Draping pointed tip voxel
    const tx = Math.round(lx + ox * (rx + 0.5) + perpX * side * 0.6);
    const tz = Math.round(lz + oz * (rz + 0.5) + perpZ * side * 0.6);
    const ty = Math.round(ly - 0.7);
    if (tx >= 0 && tx < g.dimX && ty >= 0 && ty < g.dimY && tz >= 0 && tz < g.dimZ) {
      g.set(tx, ty, tz, pickLeaf(Math.min(1, yNorm + 0.14), dNorm, rnd())(tx, ty, tz), 'foliage');
    }
  }
}

function placeHoneysuckleSpray(g, tx, ty, tz, outAngle, scale, bloomPalette, rnd) {
  // Asymmetric cream-gold tubular honeysuckle flower sprays flaring & drooping outward
  const count = Math.round(5 + rnd() * 4);
  for (let i = 0; i < count; i++) {
    const fan = outAngle + (rnd() - 0.5) * 1.65;
    const dist = (0.6 + rnd() * 2.1) * scale;
    const fx = tx + Math.cos(fan) * dist;
    const fz = tz + Math.sin(fan) * dist;
    const fy = ty + (0.9 - i * 0.25) * scale + (rnd() - 0.45) * 1.2 * scale;
    const colorFn = i === 0 || rnd() < 0.35
      ? bloomPalette.cream
      : rnd() < 0.68 ? bloomPalette.gold : bloomPalette.amber;
    stampClampedEllipsoid(
      g,
      fx,
      fy,
      fz,
      (0.68 + rnd() * 0.42) * scale,
      (0.55 + rnd() * 0.38) * scale,
      (0.68 + rnd() * 0.42) * scale,
      colorFn,
      'foliage',
    );
  }
}

export function build(id = entryId, ctx = {}) {
  const VS = 0.045;
  const g = grid(64, 52, 64, VS);

  g.materialKeys = [];
  g._matIndexByKey.clear();
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 1365190476 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  // Weathered woodshade vine bark
  const vineDark = paint('timber', 0x453322);
  const vineMid = paint('timber', 0x624a32);
  const vineTip = paint('timber', 0x7a6042);
  const vineAtT = (t) => (t < 0.38 ? vineDark : t < 0.78 ? vineMid : vineTip);

  // Lush deep woodshade greens (fixing prior inverted all-yellow canopy!)
  const leafTip = paint('scale', 0x86b34b);
  const leafMid = paint('scale', 0x51853b);
  const leafCore = paint('scale', 0x32602d);
  const leafShade = paint('scale', 0x1e3e20);
  const pickLeaf = (yNorm, dNorm, jitter) => {
    const score = yNorm * 0.65 + dNorm * 0.35 + (jitter - 0.5) * 0.24;
    if (score > 0.72) return leafTip;
    if (score > 0.47) return leafMid;
    if (score > 0.24) return leafCore;
    return leafShade;
  };

  // Asymmetric cream-gold honeysuckle flower spray palette
  const bloomPalette = {
    cream: paint('glaze', 0xfbf3da),
    gold: paint('glaze', 0xf3d05c),
    amber: paint('glaze', 0xde9a32),
  };

  // Organic humus & mossy root mound (zero grey cube artifacts, strictly y >= 0)
  const soilDark = paint('ashlar', 0x3a2a1d);
  const soilWarm = paint('ashlar', 0x4e3928);
  const mossDeep = paint('scale', 0x395826);
  const mossLight = paint('scale', 0x577b36);

  const cx = 32, cz = 32;

  stampClampedEllipsoid(g, cx, 1.0, cz, 8.6, 2.2, 8.2, soilDark, 'soil');
  for (let m = 0; m < 8; m++) {
    const ma = (m / 8) * Math.PI * 2 + (rnd() - 0.5) * 0.44;
    const md = 4.0 + rnd() * 4.8;
    const mx = cx + Math.cos(ma) * md;
    const mz = cz + Math.sin(ma) * md;
    const rx = 3.5 + rnd() * 2.5;
    const rz = 3.2 + rnd() * 2.2;
    stampClampedEllipsoid(g, mx, 0.55, mz, rx, 1.15 + rnd() * 0.55, rz, m % 2 === 0 ? soilDark : soilWarm, 'soil');
    if (m % 2 === 1) {
      stampClampedEllipsoid(g, mx + (rnd() - 0.5) * 1.4, 1.18, mz + (rnd() - 0.5) * 1.4, rx * 0.62, 0.72, rz * 0.58, rnd() < 0.5 ? mossDeep : mossLight, 'foliage');
    }
  }
  for (let dz = -5; dz <= 5; dz++) {
    for (let dx = -5; dx <= 5; dx++) {
      if (dx * dx + dz * dz <= 25) {
        g.set(cx + dx, 0, cz + dz, soilDark(cx + dx, 0, cz + dz), 'soil');
      }
    }
  }

  // Grounded twisting root flares tucked cleanly at y = 0..2
  const rootCount = lod1 ? 4 : 6;
  for (let r = 0; r < rootCount; r++) {
    const ra = (r / rootCount) * Math.PI * 2 + (rnd() - 0.5) * 0.38;
    const p0 = [cx + Math.cos(ra) * 1.2, 2.2, cz + Math.sin(ra) * 1.2];
    const p1 = [cx + Math.cos(ra + 0.14) * 3.8, 1.85, cz + Math.sin(ra + 0.14) * 3.8];
    const p2 = [cx + Math.cos(ra - 0.08) * 6.5, 0.9, cz + Math.sin(ra - 0.08) * 6.5];
    const p3 = [cx + Math.cos(ra) * (8.5 + rnd() * 2.1), 0.25, cz + Math.sin(ra) * (8.5 + rnd() * 2.1)];
    drawArchingVine(g, p0, p1, p2, p3, 1.1, 0.45, () => vineDark, 'timber', 12);
  }

  // Fountain-like draping woodshade arching vine canes
  const vineCount = lod1 ? 7 : 10;
  const leafAnchors = [];
  const bloomAnchors = [];

  for (let v = 0; v < vineCount; v++) {
    const a = (v / vineCount) * Math.PI * 2 + (rnd() - 0.5) * 0.36;
    const twist = (rnd() - 0.5) * 0.6;
    const isTall = v % 3 === 0;
    const peakH = isTall ? (29 + rnd() * 7) : (21 + rnd() * 8);
    const reachR = isTall ? (14 + rnd() * 6) : (16 + rnd() * 6);
    const drapeDrop = isTall ? (7 + rnd() * 5) : (8 + rnd() * 5);
    const sr = 0.8 + rnd() * 2.0;

    const p0 = [cx + Math.cos(a) * sr, 1.4, cz + Math.sin(a) * sr];
    const p1 = [
      cx + Math.cos(a + twist * 0.28) * (sr + reachR * 0.24),
      peakH * 0.62,
      cz + Math.sin(a + twist * 0.28) * (sr + reachR * 0.24),
    ];
    const p2 = [
      cx + Math.cos(a + twist * 0.72) * (reachR * 0.78),
      peakH + 2.5,
      cz + Math.sin(a + twist * 0.72) * (reachR * 0.78),
    ];
    const p3 = [
      cx + Math.cos(a + twist) * reachR,
      Math.max(7.5, peakH - drapeDrop),
      cz + Math.sin(a + twist) * reachR,
    ];
    drawArchingVine(g, p0, p1, p2, p3, 1.12, 0.45, vineAtT, 'timber', 26);

    // Sample cascading leaf pairs along the arch & drooping tail
    const sampleCount = lod1 ? 3 : 5;
    for (let si = 0; si < sampleCount; si++) {
      const t = 0.34 + (si / Math.max(1, sampleCount - 1)) * 0.62;
      const pt = bezier3(p0, p1, p2, p3, t);
      const scale = (t > 0.78 ? 0.74 : 0.94) + rnd() * 0.28;
      leafAnchors.push({ pos: pt, angle: a + twist * t, scale });

      if (t > 0.5 && (si % 2 === 1 || rnd() < 0.42)) {
        bloomAnchors.push({
          pos: [pt[0] + Math.cos(a + twist) * 1.1, pt[1] + 0.65, pt[2] + Math.sin(a + twist) * 1.1],
          angle: a + twist * t,
          scale: 0.9 + rnd() * 0.42,
        });
      }
    }

    // Secondary trailing tendril shooting off the arch crest
    if (!lod1 || v % 2 === 0) {
      const tp0 = bezier3(p0, p1, p2, p3, 0.58);
      const ta = a + twist * 0.6 + (v % 2 === 0 ? 0.62 : -0.62);
      const tlen = 6.0 + rnd() * 4.2;
      const tp1 = [tp0[0] + Math.cos(ta) * tlen * 0.42, tp0[1] + 2.6, tp0[2] + Math.sin(ta) * tlen * 0.42];
      const tp2 = [tp0[0] + Math.cos(ta) * tlen * 0.85, tp0[1] + 1.2, tp0[2] + Math.sin(ta) * tlen * 0.85];
      const tp3 = [tp0[0] + Math.cos(ta) * tlen, Math.max(6.5, tp0[1] - 4.8 - rnd() * 2.5), tp0[2] + Math.sin(ta) * tlen];
      drawArchingVine(g, tp0, tp1, tp2, tp3, 0.72, 0.38, () => vineTip, 'timber', 14);
      leafAnchors.push({ pos: bezier3(tp0, tp1, tp2, tp3, 0.5), angle: ta, scale: 0.82 });
      leafAnchors.push({ pos: tp3, angle: ta, scale: 0.72 });
      bloomAnchors.push({ pos: [tp3[0], tp3[1] + 0.75, tp3[2]], angle: ta, scale: 0.95 });
    }
  }

  for (const la of leafAnchors) {
    placeCascadingLeaf(g, la.pos[0], la.pos[1], la.pos[2], la.angle, la.scale, pickLeaf, rnd, cx, cz);
  }

  for (const ba of bloomAnchors) {
    placeHoneysuckleSpray(g, ba.pos[0], ba.pos[1], ba.pos[2], ba.angle, ba.scale, bloomPalette, rnd);
  }

  return finish(id, g, ctx);
}

export default build;
