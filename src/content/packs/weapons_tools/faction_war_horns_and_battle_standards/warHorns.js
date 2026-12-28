/**
 * @file src/content/packs/weapons_tools/faction_war_horns_and_battle_standards/warHorns.js
 * Museum-grade procedural micro-voxel builders for 3 faction rallying war-horns:
 *   1. std_morningstar_sunburst_warhorn      (Ivory & gilded-brass oliphant w/ crimson wrap & tassel)
 *   2. std_ironthorn_frost_ram_warhorn       (Spiral ridged ram horn w/ iron bands, wolf fur & frost rune)
 *   3. std_copperanvil_bronze_signal_trumpet (Twin-coiled dwarven bronze trumpet w/ hex bell & amber rune)
 *
 * Craft invariants:
 * - Explicit canonical materialKeys from docs/architecture_research/semantic_material_table.json
 * - Even grid dimensions with organic 2-vox boundary locks for 0.00% LOD0->LOD1 bounds drift
 * - Open hollow conical/hexagonal flared horn bells (never capped shut!)
 * - Grounded minY === 0 with 6-connected geometry (rawPruned === 0 at LOD0 & LOD1)
 * - Valid paint() presets only ('ashlar'|'plaster'|'timber'|'endgrain'|'tile'|'thatch'|'metal'|'silk'|'fur'|'feather'|'scale'|'glaze')
 * - Zero Three.js imports, zero static fluids, zero fallback matte materials
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import {
  MAT,
  boxVox,
  darken,
  discVox,
  ellipsoidVox,
  mixShade,
  pBone,
  pFabric,
  pGlaze,
  pLeather,
  pMetal,
  pTimber,
  setVox,
} from '../monster_race_arsenal/sculptHelpers.js';

function createScopedGrid(dimX, dimY, dimZ, vs, materialKeys) {
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: vs,
    materialKeys: [...materialKeys],
  });
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function smoothstep(t) {
  const u = clamp(t, 0, 1);
  return u * u * (3 - 2 * u);
}

/**
 * Stamps a strictly 6-connected 2x2x2-thick line between integer coordinates `a` and `b`.
 */
function line2Vox(g, a, b, colorFn, matKey) {
  const x0 = Math.round(a[0]);
  const y0 = Math.round(a[1]);
  const z0 = Math.round(a[2]);
  const x1 = Math.round(b[0]);
  const y1 = Math.round(b[1]);
  const z1 = Math.round(b[2]);
  const dist = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0));
  const steps = Math.max(1, dist * 2);
  let px = x0;
  let py = y0;
  let pz = z0;

  const stamp = (x, y, z) => {
    const c = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
    boxVox(g, x, y, z, x + 1, y + 1, z + 1, c, matKey);
  };

  stamp(px, py, pz);
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const nx = Math.round(x0 + (x1 - x0) * t);
    const ny = Math.round(y0 + (y1 - y0) * t);
    const nz = Math.round(z0 + (z1 - z0) * t);
    if (nx !== px) {
      px = nx;
      stamp(px, py, pz);
    }
    if (ny !== py) {
      py = ny;
      stamp(px, py, pz);
    }
    if (nz !== pz) {
      pz = nz;
      stamp(px, py, pz);
    }
  }
}

/**
 * Evaluates a cubic Bezier curve and approximate tangent at `t in [0, 1]`.
 */
function cubicBezier(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const u2 = u * u;
  const u3 = u2 * u;
  const t2 = t * t;
  const t3 = t2 * t;
  return [
    u3 * p0[0] + 3 * u2 * t * p1[0] + 3 * u * t2 * p2[0] + t3 * p3[0],
    u3 * p0[1] + 3 * u2 * t * p1[1] + 3 * u * t2 * p2[1] + t3 * p3[1],
    u3 * p0[2] + 3 * u2 * t * p1[2] + 3 * u * t2 * p2[2] + t3 * p3[2],
  ];
}

function cubicTangent(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const tx = 3 * u * u * (p1[0] - p0[0]) + 6 * u * t * (p2[0] - p1[0]) + 3 * t * t * (p3[0] - p2[0]);
  const ty = 3 * u * u * (p1[1] - p0[1]) + 6 * u * t * (p2[1] - p1[1]) + 3 * t * t * (p3[1] - p2[1]);
  const tz = 3 * u * u * (p1[2] - p0[2]) + 6 * u * t * (p2[2] - p1[2]) + 3 * t * t * (p3[2] - p2[2]);
  const len = Math.hypot(tx, ty, tz) || 1;
  return [tx / len, ty / len, tz / len];
}

function buildOrthoFrame(tangent) {
  const upHint = Math.abs(tangent[1]) < 0.85 ? [0, 1, 0] : [0, 0, 1];
  const n0 = [
    tangent[1] * upHint[2] - tangent[2] * upHint[1],
    tangent[2] * upHint[0] - tangent[0] * upHint[2],
    tangent[0] * upHint[1] - tangent[1] * upHint[0],
  ];
  const nl = Math.hypot(n0[0], n0[1], n0[2]) || 1;
  const n = [n0[0] / nl, n0[1] / nl, n0[2] / nl];
  const b = [
    tangent[1] * n[2] - tangent[2] * n[1],
    tangent[2] * n[0] - tangent[0] * n[2],
    tangent[0] * n[1] - tangent[1] * n[0],
  ];
  return { n, b };
}

/**
 * Stamps a thick hollow ring perpendicular to `tangent` at `center`, guaranteeing
 * a crisp open bore and LOD1-safe 2-voxel wall thickness.
 */
function stampHollowRing(g, center, tangent, rOut, wallThick, colorFn, matFn, clearInterior = true) {
  const { n, b } = buildOrthoFrame(tangent);
  const rIn = Math.max(0, rOut - wallThick);
  const segs = Math.max(36, Math.ceil(rOut * 14));
  const rSteps = Math.max(2, Math.ceil(wallThick * 1.6));

  if (clearInterior && rIn >= 0.9) {
    const irSteps = Math.ceil(rIn * 1.5);
    for (let ir = 0; ir < irSteps; ir += 1) {
      const rr = (ir / irSteps) * (rIn - 0.15);
      const cSegs = Math.max(10, Math.ceil(rr * 8));
      for (let s = 0; s < cSegs; s += 1) {
        const ang = (s / cSegs) * Math.PI * 2;
        const ca = Math.cos(ang) * rr;
        const sa = Math.sin(ang) * rr;
        const ix = Math.round(center[0] + n[0] * ca + b[0] * sa);
        const iy = Math.round(center[1] + n[1] * ca + b[1] * sa);
        const iz = Math.round(center[2] + n[2] * ca + b[2] * sa);
        if (ix >= 0 && ix < g.dimX && iy >= 0 && iy < g.dimY && iz >= 0 && iz < g.dimZ) {
          g.clear(ix, iy, iz);
        }
      }
    }
  }

  for (let s = 0; s < segs; s += 1) {
    const ang = (s / segs) * Math.PI * 2;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    for (let ir = 0; ir <= rSteps; ir += 1) {
      const rr = rIn + (ir / rSteps) * (rOut - rIn);
      const px = center[0] + (n[0] * ca + b[0] * sa) * rr;
      const py = center[1] + (n[1] * ca + b[1] * sa) * rr;
      const pz = center[2] + (n[2] * ca + b[2] * sa) * rr;
      const ix = Math.round(px);
      const iy = Math.round(py);
      const iz = Math.round(pz);
      const isInner = ir === 0;
      const col = typeof colorFn === 'function' ? colorFn(ang, rr, ix, iy, iz, isInner) : colorFn;
      const mat = typeof matFn === 'function' ? matFn(ang, rr, ix, iy, iz, isInner) : matFn;
      setVox(g, ix, iy, iz, col, mat);
    }
  }
}

/**
 * Sculpts a hollow flared conical or hexagonal horn bell opening cleanly along +X.
 */
function sculptOpenBellX(g, x0, x1, cy, cz, rStart, rEnd, wallThick, flarePow, opts) {
  const {
    hexagonal = false,
    outerColFn,
    outerMat = MAT.BRASS,
    innerColFn,
    innerMat = MAT.IRON,
    rimColFn = null,
    rimMat = MAT.BRASS,
    scallopAmp = 0,
    scallopCount = 8,
  } = opts;
  const span = Math.max(1, x1 - x0);
  const ix0 = Math.round(x0);
  const ix1 = Math.round(x1);
  for (let x = ix0; x <= ix1; x += 1) {
    const t = clamp((x - x0) / span, 0, 1);
    const rBase = rStart + (rEnd - rStart) * Math.pow(t, flarePow);
    const isRim = x >= ix1 - 1;
    const radBound = Math.ceil(rBase + scallopAmp + 1.5);
    for (let y = Math.floor(cy - radBound); y <= Math.ceil(cy + radBound); y += 1) {
      for (let z = Math.floor(cz - radBound); z <= Math.ceil(cz + radBound); z += 1) {
        const dy = y - cy;
        const dz = z - cz;
        let d;
        if (hexagonal) {
          const ady = Math.abs(dy);
          const adz = Math.abs(dz);
          d = Math.max(ady, ady * 0.5 + adz * 0.866025);
        } else {
          d = Math.hypot(dy, dz);
        }
        const ang = Math.atan2(dy, dz);
        const rOut = rBase + (t > 0.78 && scallopAmp > 0
          ? scallopAmp * smoothstep((t - 0.78) / 0.22) * (0.5 + 0.5 * Math.cos(ang * scallopCount))
          : 0);
        const rIn = Math.max(0.85, rOut - wallThick);
        if (d < rIn) {
          if (x >= 0 && x < g.dimX && y >= 0 && y < g.dimY && z >= 0 && z < g.dimZ) {
            g.clear(x, y, z);
          }
          continue;
        }
        if (d <= rOut + 0.35) {
          if (isRim && rimColFn) {
            setVox(g, x, y, z, rimColFn(ang, x, y, z), typeof rimMat === 'function' ? rimMat(ang, x, y, z) : rimMat);
          } else if (d < rIn + 0.95 && innerColFn) {
            setVox(g, x, y, z, innerColFn(t, x, y, z), typeof innerMat === 'function' ? innerMat(t, x, y, z) : innerMat);
          } else {
            setVox(g, x, y, z, outerColFn(t, ang, x, y, z), typeof outerMat === 'function' ? outerMat(t, ang, x, y, z) : outerMat);
          }
        }
      }
    }
  }
}

/**
 * Sculpts a lush braided silk cord tassel anchored directly to `(ax, ay, az)` dropping to `yBottom`.
 */
function sculptTassel(g, ax, ay, az, yBottom, radius, bodyFn, trimFn, matBody = MAT.SILK, matTrim = MAT.BRASS) {
  const iyTop = Math.round(ay);
  const iyBot = Math.round(yBottom);
  const span = Math.max(1, iyTop - iyBot);
  for (let y = iyTop; y >= iyBot; y -= 1) {
    const t = (iyTop - y) / span;
    if (t < 0.24) {
      // Gold-banded tassel knot collar
      const rr = radius * (0.72 + 0.28 * Math.sin(t * Math.PI / 0.24));
      discVox(g, ax, y, az, rr, rr, trimFn, matTrim);
    } else if (t < 0.36) {
      discVox(g, ax, y, az, radius * 0.92, radius * 0.92, trimFn, matTrim);
    } else {
      const flare = 0.78 + ((t - 0.36) / 0.64) * 0.62;
      const rr = radius * flare;
      for (let z = Math.floor(az - rr - 1); z <= Math.ceil(az + rr + 1); z += 1) {
        for (let x = Math.floor(ax - rr - 1); x <= Math.ceil(ax + rr + 1); x += 1) {
          const dx = x - ax;
          const dz = z - az;
          const d = Math.hypot(dx, dz);
          if (d <= rr + 0.25) {
            const ang = Math.atan2(dz, dx);
            const fluted = Math.sin(ang * 6) > 0.35 && t > 0.6;
            const c = fluted ? darken(bodyFn(x, y, z), 0.76) : bodyFn(x, y, z);
            setVox(g, x, y, z, c, y <= iyBot + 1 && d > rr * 0.55 ? matTrim : matBody);
          }
        }
      }
    }
  }
}

// ============================================================================
// 1. std_morningstar_sunburst_warhorn (kingdom_morningstar, vs = 0.009m)
//    Occupied bounds: W=56 (0.504m), H=36 (0.324m), D=24 (0.216m)
// ============================================================================
function morningstarSunburstWarhorn(vs) {
  const matKeys = [
    MAT.BONE,    // carved ivory tusk body (semantic 'ashlar')
    MAT.BRASS,   // gilded sunburst bell, collars & rays
    MAT.LEATHER, // crimson leather grip bands (semantic 'fur')
    MAT.GLAZE,   // royal cobalt enamel cabochons & inlays
    MAT.SILK,    // braided crimson suspension cord & bell tassel
    MAT.STEEL,   // silver-steel mouthpiece rim & rivet studs
  ];
  const g = createScopedGrid(56, 36, 24, vs, matKeys);
  const cz = 11.5;

  const ivory = pBone(0xeadec4, 0.07);
  const ivoryShade = 0xcbb998;
  const brass = pMetal(0xd9a438, 0.08);
  const brassBright = 0xf8de7a;
  const brassDeep = darken(0x9a6b1c, 0.80);
  const crimsonLeather = pLeather(0x8a1e28, 0.08);
  const crimsonSilk = pFabric(0xa6202c, 0.09);
  const cobalt = pGlaze(0x1f58ba, 0.07);
  const cobaltBright = 0x62a4ff;
  const silver = pMetal(0xc4d0dc, 0.06);
  const silverBright = 0xeaf2fa;

  const p0 = [3.5, 25.5, cz];
  const p1 = [9.0, 5.5, cz];
  const p2 = [31.5, 4.5, cz];
  const p3 = [45.0, 19.5, cz];

  // Sweep hollow carved ivory oliphant horn body with crisp solid gilded brass & crimson leather bands
  const steps = 124;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const pt = cubicBezier(p0, p1, p2, p3, t);
    const tan = cubicTangent(p0, p1, p2, p3, t);
    const rOut = 2.6 + 6.0 * Math.pow(t, 1.38);
    const wall = t < 0.15 ? 2.0 : 2.45;

    const isMouth = t < 0.10;
    const isGripBand = t >= 0.27 && t <= 0.43;
    const isBrassCollar = (t >= 0.10 && t < 0.15) || (t >= 0.43 && t < 0.50) || (t >= 0.72 && t < 0.80) || t >= 0.89;

    if (isMouth) {
      stampHollowRing(g, pt, tan, rOut + 0.55, wall, (_ang, _r, x, y, z, inner) => (
        inner ? brassDeep : (t < 0.03 ? silverBright : brass(x, y, z))
      ), () => (t < 0.03 ? MAT.STEEL : MAT.BRASS), true);
    } else if (isBrassCollar) {
      const collarExtra = (t >= 0.44 && t <= 0.49) || (t >= 0.73 && t <= 0.79) ? 0.95 : 0.65;
      stampHollowRing(g, pt, tan, rOut + collarExtra, wall + 0.4, (ang, _r, x, y, z, inner) => {
        if (inner) return brassDeep;
        return (Math.abs(Math.cos(ang * 4)) > 0.90) ? brassBright : brass(x, y, z);
      }, MAT.BRASS, true);
    } else if (isGripBand) {
      stampHollowRing(g, pt, tan, rOut + 0.45, wall + 0.25, (ang, _r, x, y, z, inner) => {
        if (inner) return ivoryShade;
        const isTrimRing = (t < 0.285 || t > 0.415 || (t >= 0.343 && t <= 0.357));
        if (isTrimRing) return brassBright;
        return crimsonLeather(x, y, z);
      }, (_ang, _r, _x, _y, _z, inner) => {
        if (inner) return MAT.BONE;
        return (t < 0.285 || t > 0.415 || (t >= 0.343 && t <= 0.357)) ? MAT.BRASS : MAT.LEATHER;
      }, true);
    } else {
      // Clean warm carved ivory oliphant body with subtle longitudinal flutes
      stampHollowRing(g, pt, tan, rOut, wall, (ang, _r, x, y, z, inner) => {
        if (inner) return darken(ivoryShade, 0.78);
        const flute = Math.sin(ang * 6) * 0.5 + 0.5;
        return mixShade(ivory(x, y, z), ivoryShade, flute * 0.14);
      }, MAT.BONE, true);
    }
  }

  // Grounded carved mouthpiece flare cup locking exact x = 0..1 with chamfered rim
  boxVox(g, 0, 23, 9, 2, 29, 14, brass, MAT.BRASS);
  boxVox(g, 0, 24, 10, 1, 28, 13, silverBright, MAT.STEEL);
  g.clear(0, 26, 11);
  g.clear(0, 26, 12);
  g.clear(1, 26, 11);
  g.clear(1, 26, 12);

  // Framed bold royal cobalt enamel medallions on main mid-belly brass collar (front & rear Z flanks)
  for (const mz of [5, 17]) {
    boxVox(g, 23, 6, mz, 28, 11, mz + 1, brassDeep, MAT.BRASS);
    boxVox(g, 24, 7, mz, 27, 10, mz + 1, cobalt, MAT.GLAZE);
    boxVox(g, 25, 8, mz, 26, 9, mz + 1, cobaltBright, MAT.GLAZE);
  }
  // Silver stud rivets framing mouthpiece and upper bell collar cleanly
  boxVox(g, 37, 13, 4, 38, 15, 5, silverBright, MAT.STEEL);
  boxVox(g, 37, 13, 18, 38, 15, 19, silverBright, MAT.STEEL);

  // Massive open flared gilded-brass sunburst bell mouth (x = 43..55, cy = 20.5, cz = 11.5)
  sculptOpenBellX(g, 43, 55, 20.5, cz, 7.8, 10.8, 2.5, 1.30, {
    hexagonal: false,
    outerColFn: (t, ang, x, y, z) => {
      if (t >= 0.36 && t <= 0.54 && Math.cos(ang * 4) > 0.82) return cobalt(x, y, z);
      return t > 0.72 ? brassBright : brass(x, y, z);
    },
    outerMat: (t, ang) => (t >= 0.36 && t <= 0.54 && Math.cos(ang * 4) > 0.82 ? MAT.GLAZE : MAT.BRASS),
    innerColFn: (t) => mixShade(brassDeep, darken(0x4a2e08, 0.75), 1 - t * 0.7),
    innerMat: MAT.BRASS,
    rimColFn: (ang) => (Math.cos(ang * 8) > 0.35 ? brassBright : silverBright),
    rimMat: (ang) => (Math.cos(ang * 8) > 0.35 ? MAT.BRASS : MAT.STEEL),
    scallopAmp: 1.05,
    scallopCount: 8,
  });
  // Solidly seal bell rear transition collar well past top shoulder (y=10..29) so ZERO top slit appears!
  boxVox(g, 39, 10, 5, 44, 29, 18, brass, MAT.BRASS);
  boxVox(g, 41, 14, 4, 43, 27, 19, brassDeep, MAT.BRASS);
  // Crisp cobalt crest medallion along top bell shoulder
  boxVox(g, 40, 28, 10, 43, 29, 13, cobaltBright, MAT.GLAZE);
  // Re-clear clean circular interior bore strictly inside thick brass collar walls
  for (let x = 40; x <= 55; x += 1) {
    const r = x < 44 ? 4.2 : 4.5 + (x - 44) * 0.34;
    for (let y = Math.floor(20.5 - r); y <= Math.ceil(20.5 + r); y += 1) {
      for (let z = Math.floor(cz - r); z <= Math.ceil(cz + r); z += 1) {
        if (Math.hypot(y - 20.5, z - cz) < r) {
          g.clear(x, y, z);
        }
      }
    }
  }

  // Sunburst gilded crest rays radiating around outer bell collar (locking y=34..35, z=0..1, z=22..23!)
  const rayAngles = [0, 0.785, 1.57, 2.356, Math.PI, -2.356, -1.57, -0.785];
  for (const ang of rayAngles) {
    const dy = Math.sin(ang);
    const dz = Math.cos(ang);
    const rBase = 9.0;
    const rTip = Math.abs(dy) > 0.9 ? 13.6 : 11.2;
    line2Vox(
      g,
      [51, Math.round(20.5 + dy * rBase - 0.5), Math.round(cz + dz * rBase - 0.5)],
      [52, Math.round(20.5 + dy * rTip - 0.5), Math.round(cz + dz * rTip - 0.5)],
      brassBright,
      MAT.BRASS
    );
  }
  // Organic top & side sunburst lock fins on bell rim (0.00% LOD1 drift, mouth stays gaping open!)
  boxVox(g, 52, 34, 10, 55, 35, 13, brassBright, MAT.BRASS);
  boxVox(g, 52, 19, 0, 55, 22, 1, brassBright, MAT.BRASS);
  boxVox(g, 52, 19, 22, 55, 22, 23, brassBright, MAT.BRASS);

  // Braided crimson silk carrying cord sweeping cleanly underneath mouthpiece -> grip -> bell collar
  line2Vox(g, [6, 21, 10], [10, 12, 10], crimsonSilk, MAT.SILK);
  line2Vox(g, [10, 12, 10], [19, 4, 10], crimsonSilk, MAT.SILK);
  line2Vox(g, [32, 6, 10], [40, 12, 10], crimsonSilk, MAT.SILK);

  // Sleek curved gilded-brass resting cradle strap & plush crimson-and-gold tassel flush at y = 0..1!
  boxVox(g, 19, 0, 8, 36, 1, 15, brassDeep, MAT.BRASS);
  boxVox(g, 20, 1, 7, 35, 3, 16, brass, MAT.BRASS);
  boxVox(g, 23, 2, 7, 32, 3, 16, cobalt, MAT.GLAZE);
  boxVox(g, 25, 2, 6, 30, 3, 17, cobaltBright, MAT.GLAZE);
  // Lush crimson-and-gold royal tassel hugging snugly against the cradle curve down to y = 0..1
  boxVox(g, 37, 9, 10, 41, 13, 13, brass, MAT.BRASS);
  sculptTassel(g, 39.0, 9, 11.5, 0, 2.35, crimsonSilk, brassBright, MAT.SILK, MAT.BRASS);
  discVox(g, 39.0, 0, 11.5, 2.8, 2.8, crimsonSilk, MAT.SILK);
  discVox(g, 39.0, 1, 11.5, 2.9, 2.9, brassBright, MAT.BRASS);

  return {
    grid: g,
    gripVox: [23, 8, 11],
    tipVox: [54, 34, 11],
    axis: [1, 0, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 2. std_ironthorn_frost_ram_warhorn (marches_ironthorn, vs = 0.009m)
//    Occupied bounds: W=52 (0.468m), H=40 (0.360m), D=28 (0.252m)
// ============================================================================
function ironthornFrostRamWarhorn(vs) {
  const matKeys = [
    MAT.BONE,     // slate-ivory ridged mountain-ram horn (semantic 'ashlar')
    MAT.IRON,     // dark forged-iron binding straps & flared bell mouth
    MAT.STEEL,    // hammered steel studs & lip bevels
    MAT.LEATHER,  // thick grey-white wolf-fur cuff & rawhide loop (semantic 'fur')
    MAT.ICE,      // frosted glacial rune border facets
    MAT.EMISSIVE, // ice-blue carved call-rune glyph
  ];
  const g = createScopedGrid(52, 40, 28, vs, matKeys);
  const cz = 13.5;

  const hornBase = pBone(0xd0c8b4, 0.08);
  const hornDark = 0x625c52;
  const iron = pMetal(0x2d333c, 0.09);
  const ironDark = darken(0x191d23, 0.84);
  const steel = pMetal(0x9eabba, 0.06);
  const steelBright = 0xe2ecf6;
  const wolfFur = pLeather(0x9ea3aa, 0.10);
  const wolfTip = 0xdce2e8;
  const rawhide = pLeather(0x523728, 0.09);
  const frostIce = pGlaze(0x59b8dc, 0.08);
  const frostGlow = 0x38d8ff;
  const frostCore = 0xd4f8ff;

  // Dramatic 3D helical curling mountain-ram battle-horn curve:
  // Narrow mouthpiece sweeps high-left -> coils gracefully back in Z -> plunges low -> flares wide +X!
  const hornPath = (t) => {
    // Parametric ram curl sweeping cleanly inside x=[2..43], y=[6..35], z=[6..21]
    if (t <= 0.42) {
      const u = t / 0.42;
      return [
        2.5 + u * 16.5,
        31.5 - Math.sin(u * Math.PI * 0.72) * 14.0 - u * 4.5,
        cz + Math.sin(u * Math.PI) * 5.2,
      ];
    }
    const u = (t - 0.42) / 0.58;
    return [
      19.0 + u * 23.0,
      14.0 - Math.sin(u * Math.PI * 0.9) * 5.5 + u * 11.5,
      cz - Math.sin(u * Math.PI * 0.95) * 4.2,
    ];
  };

  const hornTangent = (t) => {
    const dt = 0.01;
    const a = hornPath(clamp(t - dt, 0, 1));
    const b = hornPath(clamp(t + dt, 0, 1));
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const dz = b[2] - a[2];
    const l = Math.hypot(dx, dy, dz) || 1;
    return [dx / l, dy / l, dz / l];
  };

  const steps = 128;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const pt = hornPath(t);
    const tan = hornTangent(t);
    // Iconic deep corrugated ram-horn transverse growth ridges!
    const ridge = Math.sin(t * 72) * 0.48;
    const rBase = 2.4 + 6.4 * Math.pow(t, 1.32);
    const rOut = rBase + ((t > 0.14 && t < 0.85) ? ridge : 0);
    const wall = 2.15;

    const isMouth = t < 0.10;
    const isIronStrap = (t >= 0.10 && t < 0.16) || (t >= 0.43 && t < 0.50) || (t >= 0.72 && t < 0.79) || t >= 0.90;
    const isWolfFur = t >= 0.30 && t < 0.43;

    if (isMouth) {
      stampHollowRing(g, pt, tan, rOut + 0.55, wall, (ang, _r, x, y, z, inner) => (
        inner ? ironDark : (t < 0.04 ? steelBright : iron(x, y, z))
      ), () => (t < 0.04 ? MAT.STEEL : MAT.IRON), true);
    } else if (isIronStrap) {
      stampHollowRing(g, pt, tan, rOut + 0.95, wall + 0.4, (ang, _r, x, y, z, inner) => {
        if (inner) return ironDark;
        return Math.cos(ang * 4) > 0.86 ? steelBright : iron(x, y, z);
      }, (ang, _r, _x, _y, _z, inner) => (
        !inner && Math.cos(ang * 4) > 0.86 ? MAT.STEEL : MAT.IRON
      ), true);
    } else if (isWolfFur) {
      stampHollowRing(g, pt, tan, rOut + 1.45, wall + 0.6, (ang, r, x, y, z, inner) => {
        if (inner) return hornDark;
        const tuft = Math.sin(ang * 7 + t * 55);
        return tuft > 0.45 ? wolfTip : wolfFur(x, y, z);
      }, (ang, _r, _x, _y, _z, inner) => (inner ? MAT.BONE : MAT.LEATHER), true);
    } else {
      stampHollowRing(g, pt, tan, rOut, wall, (ang, _r, x, y, z, inner) => {
        if (inner) return darken(hornDark, 0.75);
        return ridge < -0.1 ? mixShade(hornBase(x, y, z), hornDark, 0.55) : hornBase(x, y, z);
      }, MAT.BONE, true);
    }
  }

  // Carved iron mouthpiece lip locking x = 0..1 cleanly with open mouth bore
  boxVox(g, 0, 29, 11, 2, 34, 16, ironDark, MAT.IRON);
  boxVox(g, 0, 30, 12, 1, 33, 15, steelBright, MAT.STEEL);
  g.clear(0, 31, 13);
  g.clear(0, 31, 14);
  g.clear(1, 31, 13);
  g.clear(1, 31, 14);

  // Sculpt extra shaggy wolf-fur dorsal crest tufts & thick curled ram-horn wrist-loop grounded y = 0..1!
  const furBase = hornPath(0.36);
  for (let k = 0; k < 6; k += 1) {
    const ang = (k / 6) * Math.PI * 2;
    ellipsoidVox(
      g,
      furBase[0] + (k % 2 ? 1.5 : -1.5),
      furBase[1] + Math.sin(ang) * 4.4,
      furBase[2] + Math.cos(ang) * 4.4,
      2.2,
      1.9,
      1.9,
      k % 2 === 0 ? wolfTip : wolfFur,
      MAT.LEATHER
    );
  }
  // Cohesive wolf-fur & dark forged-iron resting cradle band hugging lower belly (replaces twin peg legs!)
  boxVox(g, 18, 0, 10, 35, 1, 17, ironDark, MAT.IRON);
  boxVox(g, 19, 1, 9, 34, 5, 18, iron, MAT.IRON);
  boxVox(g, 20, 3, 9, 27, 7, 18, wolfFur, MAT.LEATHER);
  boxVox(g, 21, 5, 8, 26, 7, 19, wolfTip, MAT.LEATHER);
  // Braided rawhide wrist-loop curving tightly along lower flank
  line2Vox(g, [18, 13, 11], [19, 4, 11], rawhide, MAT.LEATHER);
  boxVox(g, 29, 2, 9, 33, 4, 18, steel, MAT.STEEL);

  // Flush beveled diamond carved ice-blue frost call-rune inlaid on BOTH horn cheeks (even 2x2 aligned!)
  boxVox(g, 27, 11, 6, 34, 20, 20, hornBase, MAT.BONE);
  for (const rz of [5, 19]) {
    // Chamfered iron bezel framing recessed glacial ice diamond
    boxVox(g, 28, 11, rz, 33, 20, rz + 1, ironDark, MAT.IRON);
    boxVox(g, 27, 13, rz, 34, 18, rz + 1, ironDark, MAT.IRON);
    boxVox(g, 29, 12, rz, 32, 19, rz + 1, frostIce, MAT.ICE);
    boxVox(g, 28, 14, rz, 33, 17, rz + 1, frostIce, MAT.ICE);
    // Crisp glowing frost-rune vertical stave + twin angled wings
    boxVox(g, 30, 12, rz, 31, 19, rz + 1, frostGlow, MAT.EMISSIVE);
    boxVox(g, 29, 15, rz, 32, 16, rz + 1, frostCore, MAT.EMISSIVE);
  }

  // Dramatic flared blackened forged-iron bell opening along +X (x = 39..51, cy = 24.5, cz = 13.5)
  sculptOpenBellX(g, 39, 51, 24.5, cz, 7.6, 12.6, 2.55, 1.28, {
    hexagonal: false,
    outerColFn: (t, ang, x, y, z) => {
      if (t >= 0.45 && t <= 0.65 && Math.abs(Math.sin(ang * 4)) < 0.25) return frostGlow;
      if (t >= 0.35 && t <= 0.45) return steel(x, y, z);
      return t > 0.78 ? ironDark : iron(x, y, z);
    },
    outerMat: (t, ang) => {
      if (t >= 0.45 && t <= 0.65 && Math.abs(Math.sin(ang * 4)) < 0.25) return MAT.EMISSIVE;
      return t >= 0.35 && t <= 0.45 ? MAT.STEEL : MAT.IRON;
    },
    innerColFn: (t) => mixShade(ironDark, 0x38424f, t * 0.5),
    innerMat: MAT.IRON,
    rimColFn: (ang) => (Math.cos(ang * 8) > 0.55 ? steelBright : iron(0, 0, 0)),
    rimMat: (ang) => (Math.cos(ang * 8) > 0.55 ? MAT.STEEL : MAT.IRON),
    scallopAmp: 0.9,
    scallopCount: 8,
  });
  // Solidly join bell collar onto swept horn tube without sealing mouth
  boxVox(g, 37, 16, 7, 41, 30, 19, ironDark, MAT.IRON);
  for (let x = 37; x <= 51; x += 1) {
    const r = x < 41 ? 4.4 : 4.8 + (x - 41) * 0.48;
    for (let y = Math.floor(24.5 - r); y <= Math.ceil(24.5 + r); y += 1) {
      for (let z = Math.floor(cz - r); z <= Math.ceil(cz + r); z += 1) {
        if (Math.hypot(y - 24.5, z - cz) < r) {
          g.clear(x, y, z);
        }
      }
    }
  }

  // Tapered forged-steel Ironthorn rim teeth locking y=38..39, z=0..1, z=26..27, x=50..51 (mouth stays open!)
  boxVox(g, 46, 36, 12, 50, 37, 15, steel, MAT.STEEL);
  boxVox(g, 47, 38, 13, 51, 39, 14, steelBright, MAT.STEEL);
  boxVox(g, 46, 23, 2, 50, 26, 3, steel, MAT.STEEL);
  boxVox(g, 47, 24, 0, 51, 25, 1, steelBright, MAT.STEEL);
  boxVox(g, 46, 23, 24, 50, 26, 25, steel, MAT.STEEL);
  boxVox(g, 47, 24, 26, 51, 25, 27, steelBright, MAT.STEEL);
  boxVox(g, 46, 11, 12, 50, 13, 15, steel, MAT.STEEL);
  boxVox(g, 47, 12, 13, 51, 13, 14, steelBright, MAT.STEEL);
  // 4 diagonal iron spikes around rim
  for (const [sy, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    line2Vox(
      g,
      [48, Math.round(24.5 + sy * 8.5), Math.round(cz + sz * 8.5)],
      [50, Math.round(24.5 + sy * 11.2), Math.round(cz + sz * 11.2)],
      steel,
      MAT.STEEL
    );
  }

  return {
    grid: g,
    gripVox: [20, 12, 13],
    tipVox: [50, 36, 13],
    axis: [1, 0, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 3. std_copperanvil_bronze_signal_trumpet (commonwealth_copperanvil, vs = 0.009m)
//    Occupied bounds: W=56 (0.504m), H=38 (0.342m), D=24 (0.216m)
// ============================================================================
function copperanvilBronzeSignalTrumpet(vs) {
  const matKeys = [
    MAT.BRASS,    // riveted dwarven burnished bronze coils & hex bell
    MAT.IRON,     // blackened forge-iron stays, rivets & hex frame
    MAT.STEEL,    // bright steel lip highlights & mouthpiece cup
    MAT.LEATHER,  // ribbed saddle-brown leather grip sleeve (semantic 'fur')
    MAT.TIMBER,   // hearth-oak grip backing blocks
    MAT.EMISSIVE, // glowing geometric amber dwarven rune collar
  ];
  const g = createScopedGrid(56, 38, 24, vs, matKeys);
  const cz = 11.5;

  const bronze = pMetal(0xc87f32, 0.08);
  const bronzeBright = 0xf2be5a;
  const bronzeDeep = darken(0x7c481a, 0.80);
  const iron = pMetal(0x2d323a, 0.09);
  const ironDark = darken(0x1b1f25, 0.85);
  const steelBright = 0xe4edf6;
  const leather = pLeather(0x663d24, 0.08);
  const oak = pTimber(0x52301b, 0.09);
  const amber = 0xff9b18;
  const amberCore = 0xffe87a;

  // Helper to stamp a clean gleaming closed oval bronze coil (zero speckled iron noise!)
  const stampCoil = (cx, cy, zOff, rx, ry, tubeR, matMain = MAT.BRASS) => {
    const segs = 76;
    let prev = null;
    for (let i = 0; i <= segs; i += 1) {
      const a = (i / segs) * Math.PI * 2;
      const x = cx + Math.cos(a) * rx;
      const y = cy + Math.sin(a) * ry;
      const z = zOff;
      const col = (Math.sin(a) > 0.65) ? bronzeBright : bronze(x, y, z);
      ellipsoidVox(g, x, y, z, tubeR, tubeR, tubeR, col, matMain);
      if (prev) {
        line2Vox(g, prev, [Math.round(x), Math.round(y), Math.round(z)], col, matMain);
      }
      prev = [Math.round(x), Math.round(y), Math.round(z)];
    }
  };

  // 1. Turned flared steel-and-bronze mouthpiece (x = 0..9, cy = 22.5, cz = 11.5, locking x = 0..1!)
  discVox(g, 0, 22.5, cz, 3.6, 3.6, bronze, MAT.BRASS);
  boxVox(g, 0, 20, 9, 2, 25, 14, steelBright, MAT.STEEL);
  g.clear(0, 22, 11);
  g.clear(0, 23, 11);
  g.clear(0, 22, 12);
  g.clear(0, 23, 12);
  boxVox(g, 2, 20, 9, 11, 25, 14, bronze, MAT.BRASS);
  boxVox(g, 6, 19, 8, 8, 26, 15, ironDark, MAT.IRON);

  // 2. Signature dwarven twin-coiled overlapping bronze resonance loops (distinct open eyes!)
  //    Back coil centered (22, 20, z=7.5), front coil centered (27, 17, z=15.5)
  stampCoil(21.5, 20.5, 7.5, 13.0, 10.5, 2.35, MAT.BRASS);
  stampCoil(26.5, 17.5, 15.5, 12.0, 10.0, 2.35, MAT.BRASS);

  // Heavy upper lead-pipe spanning x = 9..39 across cy = 22.5 tying mouthpiece -> both coils -> bell neck
  for (let x = 9; x <= 39; x += 1) {
    boxVox(g, x, 20, 9, x, 25, 14, (x % 8 < 2) ? iron : bronze, (x % 8 < 2) ? MAT.IRON : MAT.BRASS);
  }
  // Riveted iron bridge struts tying front & rear coils solidly across Z (rawPruned === 0!)
  for (const [bx, by] of [[14, 24], [24, 29], [34, 22], [18, 10], [31, 10]]) {
    boxVox(g, bx - 1, by - 1, 6, bx + 1, by + 1, 17, ironDark, MAT.IRON);
    boxVox(g, bx, by, 5, bx, by, 18, bronzeBright, MAT.BRASS);
  }
  // Tall dwarven brass saddle crest atop upper bridge locking y = 34..37? (We'll lock y = 36..37 via bell rim!)

  // Heavy continuous ribbed leather-and-oak grip barrel + beveled dwarven anvil-foot resting plinth!
  boxVox(g, 13, 4, 8, 33, 10, 15, oak, MAT.TIMBER);
  for (let x = 14; x <= 32; x += 1) {
    const isRib = (x % 4 === 0);
    if (isRib) {
      boxVox(g, x, 3, 7, x, 11, 16, bronze, MAT.BRASS);
    } else {
      boxVox(g, x, 4, 8, x, 10, 15, leather, MAT.LEATHER);
      // Bold exposed warm hearth-oak grip side cheek inlay (survives LOD0 & LOD1 cleanly!)
      boxVox(g, x, 5, 8, x, 9, 8, oak, MAT.TIMBER);
      boxVox(g, x, 5, 15, x, 9, 15, oak, MAT.TIMBER);
    }
  }
  // Iron ferrule end caps on ribbed grip barrel
  boxVox(g, 12, 3, 7, 14, 11, 16, ironDark, MAT.IRON);
  boxVox(g, 32, 3, 7, 34, 11, 16, ironDark, MAT.IRON);
  // Single cohesive beveled dwarven bronze-and-iron anvil cradle grounding y = 0..1 cleanly!
  boxVox(g, 12, 0, 6, 34, 1, 17, ironDark, MAT.IRON);
  boxVox(g, 14, 1, 7, 32, 3, 16, bronze, MAT.BRASS);
  boxVox(g, 19, 1, 6, 27, 2, 17, iron, MAT.IRON);
  // Geometric dwarven amber rune collar encircling bell neck (x = 35..41, cy = 22.5, cz = 11.5)
  boxVox(g, 35, 14, 4, 41, 30, 19, ironDark, MAT.IRON);
  boxVox(g, 36, 15, 3, 40, 29, 20, bronze, MAT.BRASS);
  // Crisp chamfered octagonal amber rune inlays on front/rear/top/bottom!
  for (const rz of [2, 20]) {
    boxVox(g, 36, 17, rz, 39, 27, rz + 1, amber, MAT.EMISSIVE);
    boxVox(g, 37, 19, rz, 38, 25, rz + 1, amberCore, MAT.EMISSIVE);
    boxVox(g, 36, 17, rz, 36, 18, rz + 1, ironDark, MAT.IRON);
    boxVox(g, 39, 17, rz, 39, 18, rz + 1, ironDark, MAT.IRON);
    boxVox(g, 36, 26, rz, 36, 27, rz + 1, ironDark, MAT.IRON);
    boxVox(g, 39, 26, rz, 39, 27, rz + 1, ironDark, MAT.IRON);
    boxVox(g, 37, 21, rz, 38, 23, rz + 1, ironDark, MAT.IRON);
  }
  boxVox(g, 36, 30, 9, 39, 31, 14, amber, MAT.EMISSIVE);
  boxVox(g, 37, 30, 10, 38, 31, 13, amberCore, MAT.EMISSIVE);
  boxVox(g, 36, 13, 9, 39, 14, 14, amber, MAT.EMISSIVE);

  // 5. Bold hexagonal flared riveted-bronze dwarven heraldic bell (x = 41..55, cy = 22.5, cz = 11.5)
  //    Locks y = 36..37, z = 0..1, z = 22..23, and x = 54..55!
  sculptOpenBellX(g, 41, 55, 22.5, cz, 6.8, 13.8, 2.55, 1.18, {
    hexagonal: true,
    outerColFn: (t, ang, x, y, z) => {
      if (t >= 0.62 && t <= 0.78) return iron(x, y, z);
      if (t >= 0.85 && Math.cos(ang * 6) > 0.7) return bronzeBright;
      return bronze(x, y, z);
    },
    outerMat: (t) => (t >= 0.62 && t <= 0.78 ? MAT.IRON : MAT.BRASS),
    innerColFn: (t) => mixShade(bronzeDeep, ironDark, 1 - t * 0.65),
    innerMat: MAT.IRON,
    rimColFn: (ang) => (Math.abs(Math.sin(ang * 3)) > 0.88 ? steelBright : bronzeBright),
    rimMat: (ang) => (Math.abs(Math.sin(ang * 3)) > 0.88 ? MAT.STEEL : MAT.BRASS),
  });
  // Clear clean hollow hexagonal bore through rune collar into neck
  for (let x = 35; x <= 55; x += 1) {
    const r = x < 41 ? 4.2 : 4.2 + (x - 41) * 0.56;
    for (let y = Math.floor(22.5 - r); y <= Math.ceil(22.5 + r); y += 1) {
      for (let z = Math.floor(cz - r); z <= Math.ceil(cz + r); z += 1) {
        const ady = Math.abs(y - 22.5);
        const adz = Math.abs(z - cz);
        const d = Math.max(ady, ady * 0.5 + adz * 0.866025);
        if (d < r) g.clear(x, y, z);
      }
    }
  }
  // Exact organic hexagonal bell-flange rivets locking x=54..55, y=36..37, z=0..1, z=22..23 on outer rim (mouth stays open!)
  boxVox(g, 52, 35, 10, 55, 37, 13, bronzeBright, MAT.BRASS);
  boxVox(g, 52, 21, 0, 55, 24, 1, bronzeBright, MAT.BRASS);
  boxVox(g, 52, 21, 22, 55, 24, 23, bronzeBright, MAT.BRASS);
  // Subtle lower bell rivet flange stud keeping visual balance
  boxVox(g, 52, 8, 10, 55, 10, 13, iron, MAT.IRON);

  return {
    grid: g,
    gripVox: [23, 7, 11],
    tipVox: [54, 36, 11],
    axis: [1, 0, 0],
    face: [0, 0, 1],
  };
}

export const WAR_HORN_BUILDERS = Object.freeze({
  std_morningstar_sunburst_warhorn: morningstarSunburstWarhorn,
  std_ironthorn_frost_ram_warhorn: ironthornFrostRamWarhorn,
  std_copperanvil_bronze_signal_trumpet: copperanvilBronzeSignalTrumpet,
});
