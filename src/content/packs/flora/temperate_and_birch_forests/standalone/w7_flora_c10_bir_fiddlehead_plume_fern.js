/**
 * @file src/content/packs/flora/temperate_and_birch_forests/standalone/w7_flora_c10_bir_fiddlehead_plume_fern.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT2) - Wave 25C1 Track A Rework:
 * c10_bir_fiddlehead_plume_fern (Fiddlehead Plume Fern).
 * Cross-engine compliant: zero three imports, semantic materials, pure-data sidecars,
 * zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_bir_fiddlehead_plume_fern';

export const spec = Object.freeze({
  id: entryId,
  name: 'Fiddlehead Plume Fern',
  category: 'flora',
  botanicalTier: 'opt2',
  archetype: 'flower_herb_tuft',
  voxelSizeMeters: 0.022,
  tags: Object.freeze(['flora', 'opt2', 'flower_herb_tuft']),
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
        sizeM: Object.freeze([1.68, 1.46, 1.68]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.68, 1.46, 1.68]),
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
  phaseSeed: 472,
});

function setSafe(g, x, y, z, color, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.w || iy < 0 || iy >= g.h || iz < 0 || iz >= g.d) return;
  g.set(ix, iy, iz, typeof color === 'function' ? color(ix, iy, iz) : color, mat);
}

function drawFiddlehead(g, bx, by, bz, yaw, stalkH, leanOut, coilRadius, turns, stemCol, coilCol, tipCol) {
  const dirX = Math.cos(yaw);
  const dirZ = Math.sin(yaw);

  // Rising stalk curving gently outward before the coiled crosier
  const stalkSteps = Math.max(18, Math.ceil(stalkH * 1.8));
  let headX = bx;
  let headY = by;
  let headZ = bz;
  for (let i = 0; i <= stalkSteps; i++) {
    const t = i / stalkSteps;
    const out = leanOut * Math.pow(t, 1.5);
    const sx = bx + dirX * out;
    const sy = by + stalkH * t;
    const sz = bz + dirZ * out;
    const r = t < 0.35 ? 0.95 : 0.72;
    g.ellipsoid(sx, sy, sz, r, r, r, t < 0.25 ? stemCol : coilCol, 'foliage');
    if (i === stalkSteps) {
      headX = sx;
      headY = sy;
      headZ = sz;
    }
  }

  // Tightly coiled spiral crosier curling back inward
  const centerX = headX - dirX * coilRadius;
  const centerY = headY + coilRadius * 0.22;
  const centerZ = headZ - dirZ * coilRadius;
  const coilSteps = 64;
  for (let i = 0; i <= coilSteps; i++) {
    const u = i / coilSteps;
    const ang = u * turns * Math.PI * 2;
    const cr = coilRadius * (1.0 - 0.82 * u);
    const px = centerX + dirX * (Math.cos(ang) * cr);
    const py = centerY + Math.sin(ang) * cr;
    const pz = centerZ + dirZ * (Math.cos(ang) * cr);
    const thickness = Math.max(0.5, 0.85 * (1.0 - 0.4 * u));
    g.ellipsoid(px, py, pz, thickness, thickness, thickness, u > 0.45 ? tipCol : coilCol, 'foliage');
  }
}

function drawPlumeFrond(g, bx, by, bz, yaw, reach, peakH, droopEnd, pinnaCount, maxPinnaLen, colors) {
  const dirX = Math.cos(yaw);
  const dirZ = Math.sin(yaw);
  const sideX = -dirZ;
  const sideZ = dirX;

  const rachisPts = [];
  const segs = 14;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const dist = reach * t;
    // Graceful vase-shaped outward arch with soft cascading tip
    const py = by + peakH * Math.sin(t * Math.PI * 0.62) - droopEnd * Math.pow(Math.max(0, t - 0.42) / 0.58, 1.85);
    rachisPts.push([bx + dirX * dist, py, bz + dirZ * dist]);
  }
  strand(g, rachisPts, colors.stem, 0.45, 'foliage');

  // Feathered opposite pinnae along the arching rachis with airy gaps between leaflets
  for (let p = 0; p < pinnaCount; p++) {
    const t = 0.16 + (p / Math.max(1, pinnaCount - 1)) * 0.8;
    const dist = reach * t;
    const ry = by + peakH * Math.sin(t * Math.PI * 0.62) - droopEnd * Math.pow(Math.max(0, t - 0.42) / 0.58, 1.85);
    const rx = bx + dirX * dist;
    const rz = bz + dirZ * dist;

    // Classic plume envelope: narrow base, broad feathery mid-section, pointed tip
    const env = Math.sin(Math.pow((t - 0.12) / 0.88, 0.72) * Math.PI);
    const pLen = Math.max(1.8, maxPinnaLen * env);
    const forwardSweep = 0.35 + t * 0.45;
    const droopPinna = 0.25 + t * 0.55;

    for (const side of [-1, 1]) {
      const steps = Math.max(3, Math.ceil(pLen * 1.4));
      for (let s = 1; s <= steps; s++) {
        const u = s / steps;
        const along = pLen * u;
        const lx = rx + (sideX * side + dirX * forwardSweep) * along * 0.88;
        const ly = ry + (1 - u) * 0.45 - u * u * droopPinna * 1.35;
        const lz = rz + (sideZ * side + dirZ * forwardSweep) * along * 0.88;
        const col = u > 0.72 || t > 0.76 ? colors.sun : t < 0.34 ? colors.deep : colors.mid;
        setSafe(g, lx, ly, lz, col, 'foliage');
        // Tiny sub-serration barbs along the broader middle pinnae for feathery silhouette
        if (u > 0.22 && u < 0.78 && s % 2 === 0 && pLen > 4.2) {
          setSafe(g, lx + dirX * 0.65, ly + 0.15, lz + dirZ * 0.65, colors.sun, 'foliage');
          setSafe(g, lx - dirX * 0.55, ly - 0.2, lz - dirZ * 0.55, colors.deep, 'foliage');
        }
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const VS = 0.022;
  const g = grid(78, 68, 78, VS);

  g.materialKeys = [];
  g._matIndexByKey.clear();
  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 2145844472 >>> 0;
  const rnd = () => {
    _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0;
    return _s / 4294967296;
  };

  // Valid paint kinds only: scale, ashlar, timber, glaze, etc.
  const leafSun = paint('scale', 0xa2d457);
  const leafMid = paint('scale', 0x5d9c35);
  const leafDeep = paint('scale', 0x356422);
  const stemGreen = paint('scale', 0x4b742a);
  const fiddleScale = paint('timber', 0x7e6b35);
  const fiddleCoil = paint('scale', 0x89c445);
  const fiddleTip = paint('scale', 0xc2e66b);

  const soilDark = paint('ashlar', 0x362619);
  const soilMid = paint('ashlar', 0x4b3523);
  const mossHigh = paint('scale', 0x59822e);
  const mossDeep = paint('scale', 0x38571f);
  const stoneChip = paint('ashlar', 0x6f736b);

  const cx = 39;
  const cz = 39;

  // 1. Organic irregular mossy woodland soil hummock grounded flush at y=0 (no flat cookie disc)
  for (let z = cz - 24; z <= cz + 24; z++) {
    for (let x = cx - 24; x <= cx + 24; x++) {
      const dx = x - cx;
      const dz = z - cz;
      const dist = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      const edgeR =
        16.5 +
        3.8 * Math.sin(ang * 3 + 0.9) +
        2.5 * Math.cos(ang * 5 - 0.7) +
        1.8 * Math.sin(ang * 2 - 1.4);
      if (dist > edgeR) continue;
      const u = dist / Math.max(1, edgeR);
      const bump = 0.8 * Math.sin(x * 0.28 + z * 0.22) + 0.5 * Math.cos(x * 0.45 - z * 0.37);
      const maxH = Math.max(0, Math.round(5.6 * Math.pow(1 - u * u, 1.25) + bump * (1 - u * 0.6)));
      for (let y = 0; y <= maxH; y++) {
        const isTop = y === maxH;
        const mossWave = Math.sin(x * 0.25 + z * 0.33) + Math.cos(x * 0.19 - z * 0.27);
        if (isTop && (u < 0.78 || mossWave > 0.25)) {
          setSafe(g, x, y, z, mossWave > 0.65 ? mossHigh : mossDeep, 'foliage');
        } else if (y === 0) {
          setSafe(g, x, y, z, soilDark, 'soil');
        } else {
          setSafe(g, x, y, z, (x + y + z) % 2 === 0 ? soilDark : soilMid, 'soil');
        }
      }
    }
  }

  // Small mossy pebbles around the fern mound perimeter
  const stoneCount = lod1 ? 3 : 6;
  for (let i = 0; i < stoneCount; i++) {
    const a = (i / stoneCount) * Math.PI * 2 + 0.4 + (rnd() - 0.5) * 0.4;
    const d = 11.5 + rnd() * 5.5;
    g.ellipsoid(
      cx + Math.cos(a) * d,
      1.1,
      cz + Math.sin(a) * d,
      1.5 + rnd() * 1.1,
      0.95 + rnd() * 0.55,
      1.3 + rnd() * 0.9,
      stoneChip,
      'stone'
    );
  }

  // Fibrous dark fern crown center
  g.ellipsoid(cx, 5.2, cz, 4.2, 2.2, 4.2, soilDark, 'soil');

  // 2. Distinct coiled young fiddlehead spiral shoots (crosiers) emerging from the crown
  const fiddleCount = lod1 ? 5 : 8;
  for (let i = 0; i < fiddleCount; i++) {
    const a = (i / fiddleCount) * Math.PI * 2 + (rnd() - 0.5) * 0.32;
    const r = 1.6 + rnd() * 2.4;
    const isTall = i % 2 === 0;
    drawFiddlehead(
      g,
      cx + Math.cos(a) * r,
      4.5,
      cz + Math.sin(a) * r,
      a,
      isTall ? 20 + rnd() * 8 : 13 + rnd() * 6,
      isTall ? 5.5 + rnd() * 3.5 : 3.5 + rnd() * 2.5,
      isTall ? 4.4 + rnd() * 1.1 : 3.6 + rnd() * 0.9,
      1.95 + rnd() * 0.25,
      fiddleScale,
      fiddleCoil,
      fiddleTip
    );
  }

  // 3. Radiating shuttlecock rosette of delicate arching feathery plume fronds
  const frondColors = { stem: stemGreen, deep: leafDeep, mid: leafMid, sun: leafSun };
  const outerFronds = lod1 ? 6 : 11;
  for (let i = 0; i < outerFronds; i++) {
    const a = (i / outerFronds) * Math.PI * 2 + (rnd() - 0.5) * 0.24;
    drawPlumeFrond(
      g,
      cx + Math.cos(a) * 2.5,
      4.4,
      cz + Math.sin(a) * 2.5,
      a,
      25 + rnd() * 9,
      19 + rnd() * 8,
      7 + rnd() * 5,
      lod1 ? 9 : 13,
      6.8 + rnd() * 2.4,
      frondColors
    );
  }

  const innerFronds = lod1 ? 4 : 7;
  for (let i = 0; i < innerFronds; i++) {
    const a = (i / innerFronds) * Math.PI * 2 + Math.PI / innerFronds + (rnd() - 0.5) * 0.26;
    drawPlumeFrond(
      g,
      cx + Math.cos(a) * 1.8,
      4.8,
      cz + Math.sin(a) * 1.8,
      a,
      18 + rnd() * 6,
      28 + rnd() * 8,
      4.5 + rnd() * 3.5,
      lod1 ? 8 : 11,
      5.4 + rnd() * 1.9,
      frondColors
    );
  }

  return finish(id, g, ctx);
}

export default build;
