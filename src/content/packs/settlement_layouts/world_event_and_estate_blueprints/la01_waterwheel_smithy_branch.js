/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la01_waterwheel_smithy_branch.js
 * Session 4 - LA01 Large Building Mastercraft (Carbon-05):
 * Exclusive architectural resculpt for `c9_blp_waterwheel_smithy_branch` (Waterwheel Smithy Branch).
 *
 * Key functional & structural features:
 *  1. West Wet Side (x < a): elevated cut-stone aqueduct arcade with sluice-gate frame & maintenance steps,
 *     timber-and-iron headrace flume aligned to the waterwheel top tangent, sunken cut-stone wheel pit and
 *     tailrace channel, outer stone bearing pier, projecting hammer-drive gearbox bay, and full 360-degree
 *     rotational clearance (>= 4-5 cells / 0.25-0.31m) around the spoked overshot `'smithy_waterwheel'`.
 *  2. East & Northeast Hot Side (x > b, z < c): stepped refractory-brick forge chimney piercing the roof
 *     above the main ridge with dual exhaust ports & ember glow, ridge-top louvered clere-vent monitor,
 *     bellows intake louvers, side iron-stock double doors with quench steam hood & riser pipe.
 *  3. Clear Wet-vs-Hot surface storytelling: cool slate-teal damp ashlar & mossy splash-stain bands on the
 *     hydropower West flank vs. russet refractory brick & upward charcoal soot gradients on the East/Rear forge zones.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, strand, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_blp_waterwheel_smithy_branch';
const ID = entryId;
const VS = 1 / 16; // 0.0625m architectural grain
const GRADE = 14; // 14 * 0.0625m = 0.875m grounded stone plinth -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';
const MAT_WHEEL = 'smithy_waterwheel';

const PLAN_A = 62;
const PLAN_B = 206;
const PLAN_C = 26;
const PLAN_D = 150;
const PLATE = 110;
const TREADS = 17;
const RISE = 38;
const OVER = 5;

function makeMicroVariants(baseHex) {
  const base = baseHex & 0xf8f8f8;
  return [
    base | 0x010101,
    base | 0x030302,
    base | 0x050504,
    base | 0x070605,
  ];
}

function stoneBand(baseHex, altHex = null) {
  const pA = paint('ashlar', baseHex);
  const pB = paint('ashlar', altHex ?? shadeColorHex(baseHex, 0.9));
  return (x, y, z) => {
    const bandY = Math.floor(y / 16);
    return (bandY % 5 === 0 ? pB : pA)(x & ~15, y & ~15, z & ~15);
  };
}

function timberBand(baseHex) {
  const fn = paint('timber', baseHex);
  return (x, y, z) => fn(x & ~15, y & ~15, z & ~15);
}

function roofBand(baseHex, altHex = null) {
  const pA = paint('tile', baseHex);
  const pB = paint('tile', altHex ?? shadeColorHex(baseHex, 0.86));
  return (x, y, z) => {
    const course = Math.floor(y / 12);
    return (course % 5 === 0 ? pB : pA)(x & ~15, y & ~15, z & ~15);
  };
}

function makeSmithyMaterials() {
  const dryPlinth = stoneBand(0x4d4946, 0x3f3c39);
  const dryWainscot = stoneBand(0x69615a, 0x57504a);
  const dryWall = stoneBand(0xcbbca7, 0xb8a892);
  const dryQuoin = stoneBand(0x857a6f, 0x94897d);

  const wetPlinth = stoneBand(0x333f42, 0x283336);
  const wetMoss = stoneBand(0x2d463c, 0x243830);
  const wetSplash = stoneBand(0x3d5154, 0x324542);
  const wetAshlar = stoneBand(0x7c8b8f, 0x6b797d);
  const wetTrim = stoneBand(0x93a1a4, 0x808e91);

  const fireBrick = stoneBand(0x91402b, 0x7a3321);
  const darkBrick = stoneBand(0x6b2e20, 0x572419);
  const sootCore = stoneBand(0x252221, 0x1d1b1a);
  const sootMid = stoneBand(0x403936, 0x332d2b);
  const scorchedWall = stoneBand(0xa6917d, 0x8f7b69);

  // Quantized wet-vs-hot weathering wrapper:
  // West flank (x <= 92) shows splash water-stains & moss around wheel/flume (wy=44, wz=86);
  // East/Rear-East hot forge zones (x >= 152) show upward charcoal soot & refractory heat patina.
  const sootSources = [
    { cx: 178, cy: 158, cz: 23, rx: 22, ry: 26, rz: 18 }, // chimney crown smoke plume
    { cx: 178, cy: 64, cz: 18, rx: 20, ry: 34, rz: 14 }, // rear forge cleanout & lower flue
    { cx: 207, cy: 52, cz: 46, rx: 14, ry: 24, rz: 16 }, // east north bellows exhaust louver
    { cx: 207, cy: 52, cz: 78, rx: 14, ry: 22, rz: 16 }, // east mid forge louver
    { cx: 212, cy: 70, cz: 122, rx: 14, ry: 20, rz: 16 }, // quench steam & forge hood riser
    { cx: 128, cy: 56, cz: 24, rx: 18, ry: 18, rz: 12 }, // rear coal bunker hatch dust
  ];

  function sootLevel(x, y, z) {
    const qx = Math.floor(x / 6) * 6 + 3;
    const qy = Math.floor(y / 6) * 6 + 3;
    const qz = Math.floor(z / 6) * 6 + 3;
    let best = 0;
    for (let i = 0; i < sootSources.length; i += 1) {
      const s = sootSources[i];
      if (qy < s.cy - 10) continue;
      const dx = (qx - s.cx) / s.rx;
      const dy = (qy - s.cy) / s.ry;
      const dz = (qz - s.cz) / s.rz;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < 1.0) {
        const v = 1.0 - d2;
        if (v > best) best = v;
      }
    }
    return best;
  }

  function wetLevel(x, y, z) {
    if (x > 96) return 0;
    const qx = Math.floor(x / 6) * 6 + 3;
    const qy = Math.floor(y / 6) * 6 + 3;
    const qz = Math.floor(z / 6) * 6 + 3;
    const dWheel = Math.hypot((qx - 44) / 26, (qy - 34) / 34, (qz - 86) / 38);
    const dFlume = qx <= 66 && qz >= 24 && qz <= 88 && qy <= 76
      ? Math.hypot((qx - 46) / 22, Math.max(0, qy - 52) / 28)
      : 2;
    const dTail = qx <= 68 && qz >= 86 && qz <= 146 && qy <= 34
      ? Math.hypot((qx - 48) / 22, Math.max(0, qy - 18) / 18)
      : 2;
    const m = Math.min(dWheel, dFlume, dTail);
    return m < 1.0 ? 1.0 - m : 0;
  }

  return {
    plinth: (x, y, z) => (x < 98 ? wetPlinth(x, y, z) : dryPlinth(x, y, z)),
    wainscot: (x, y, z) => {
      const w = wetLevel(x, y, z);
      if (w > 0.42) return wetMoss(x, y, z);
      if (w > 0.12 || x < 84) return wetSplash(x, y, z);
      const s = sootLevel(x, y, z);
      if (s > 0.48) return sootCore(x, y, z);
      if (s > 0.18) return sootMid(x, y, z);
      return x > 162 && z < 98 ? darkBrick(x, y, z) : dryWainscot(x, y, z);
    },
    wall: (x, y, z) => {
      const w = wetLevel(x, y, z);
      if (w > 0.45) return wetMoss(x, y, z);
      if (w > 0.16) return wetSplash(x, y, z);
      if (x <= PLAN_A + 5) return wetAshlar(x, y, z);
      const s = sootLevel(x, y, z);
      if (s > 0.52) return sootCore(x, y, z);
      if (s > 0.22) return sootMid(x, y, z);
      if (x >= 164 && z <= 96 && y <= GRADE + 52) return scorchedWall(x, y, z);
      return dryWall(x, y, z);
    },
    quoin: (x, y, z) => {
      const w = wetLevel(x, y, z);
      if (w > 0.4) return wetSplash(x, y, z);
      if (x <= PLAN_A + 8) return wetTrim(x, y, z);
      const s = sootLevel(x, y, z);
      if (s > 0.45) return sootMid(x, y, z);
      return dryQuoin(x, y, z);
    },
    wetStone: wetAshlar,
    wetTrim,
    wetMoss,
    wetSplash,
    wetPlinth,
    brick: (x, y, z) => {
      const s = sootLevel(x, y, z);
      if (s > 0.52) return sootCore(x, y, z);
      if (s > 0.22) return sootMid(x, y, z);
      return fireBrick(x, y, z);
    },
    fireBrick,
    darkBrick,
    sootCore,
    sootMid,
    timber: timberBand(0x432d1f),
    wetTimber: timberBand(0x363d3b),
    plank: timberBand(0x845b3a),
    wheelOak: timberBand(0x6e4c30),
    wheelRim: timberBand(0x4b3321),
    floor1: stoneBand(0x5e5650, 0x4f4843),
    floor2: timberBand(0x785336),
    cobble: stoneBand(0x5c5752, 0x4c4743),
    shutter: timberBand(0x593a27),
    roof: (x, y, z) => {
      const s = sootLevel(x, y, z);
      if (s > 0.35) return sootCore(x, y, z);
      if (s > 0.14) return sootMid(x, y, z);
      return roofBand(0x38414a, 0x2c343c)(x, y, z);
    },
    roofAlt: roofBand(0x7a4936, 0x633a2a),
    iron: timberBand(0x363c44),
    darkIron: timberBand(0x262a30),
    brass: timberBand(0xc49644),
    ember: stoneBand(0xff6224, 0xe04814),
    lanternGlow: timberBand(0xffcf73),
    rawTrimWet: 0x8fa0a3,
    rawStoneWet: 0x738387,
    rawTrimDry: 0x9c8e7e,
    rawStoneDry: 0x827669,
    rawBrick: 0x8e3f2b,
    rawBrickDark: 0x5c271b,
    rawBrickKey: 0xa8553b,
  };
}

function fillSpanX(g, x0, x1, y, z, colFn, mat = 1) {
  const lo = Math.max(0, x0);
  const hi = Math.min(g.dimX - 1, x1);
  if (y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
  const isFn = typeof colFn === 'function';
  for (let x = lo; x <= hi; x += 1) {
    g.set(x, y, z, isFn ? colFn(x, y, z) : colFn, mat);
  }
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colFn, mat = 1) {
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  const ax = Math.min(x0, x1);
  const bx = Math.max(x0, x1);
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      fillSpanX(g, ax, bx, y, z, colFn, mat);
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
}

function roofHeightAt(x, z, x0, x1, z0, z1, plate, rise) {
  const cz = (z0 + z1) * 0.5;
  const v = Math.abs(z - cz) / Math.max(1, z1 - cz);
  return plate + 2 + Math.round(rise * Math.max(0, 1 - v) + 2 * Math.pow(v, 4));
}

function sculptPitchedRoof(g, { x0, x1, z0, z1, plate, rise, over, cover, gableWall, timber }) {
  for (let z = z0 - over; z <= z1 + over; z += 1) {
    for (let x = x0 - over; x <= x1 + over; x += 1) {
      const h = roofHeightAt(x, z, x0, x1, z0, z1, plate, rise);
      const low = Math.min(
        h - 2,
        roofHeightAt(x - 1, z, x0, x1, z0, z1, plate, rise),
        roofHeightAt(x, z - 1, x0, x1, z0, z1, plate, rise)
      );
      const inPlan = x >= x0 && x <= x1 && z >= z0 && z <= z1;
      const edge = inPlan && Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
      if (edge) {
        for (let y = Math.min(plate - 2, low); y <= Math.max(plate + 1, low); y += 1) {
          g.set(x, y, z, gableWall(x, y, z));
        }
        (g.roofSeams ??= []).push([x, z, plate, h]);
      }
      for (let y = low; y <= h; y += 1) {
        g.set(x, y, z, cover(x, y, z));
      }
    }
  }
  // Gable masonry infill on West (x0..x0+3) and East (x1-3..x1) walls up to roof underside
  for (let z = z0; z <= z1; z += 1) {
    const h = roofHeightAt(x0, z, x0, x1, z0, z1, plate, rise);
    fillBox(g, x0, plate, z, x0 + 3, h - 1, z, gableWall);
    fillBox(g, x1 - 3, plate, z, x1, h - 1, z, gableWall);
  }
  // Bargeboards & ridge beam
  for (let z = z0 - over; z <= z1 + over; z += 1) {
    const h = roofHeightAt(x0 - over, z, x0, x1, z0, z1, plate, rise);
    fillBox(g, x0 - over, h - 2, z, x0 - over + 1, h + 1, z, timber);
    fillBox(g, x1 + over - 1, h - 2, z, x1 + over, h + 1, z, timber);
  }
  const cz = Math.round((z0 + z1) * 0.5);
  const ridgeTop = plate + 2 + rise;
  fillBox(g, x0 - over, ridgeTop - 1, cz - 1, x1 + over, ridgeTop + 1, cz + 1, timber);
}

function carveOpenWindowZ(g, wx, wy, zWall, dirZ, halfW, height, m, panes, opts = {}) {
  const zIn = dirZ > 0 ? zWall - 4 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 4;
  const zMullion = dirZ > 0 ? zWall - 2 : zWall + 2;
  const zFace1 = zWall + dirZ;
  const zFace2 = zWall + dirZ * 2;
  const zFace3 = zWall + dirZ * 3;
  const frameFn = opts.frameFn || m.timber;
  const sillFn = opts.sillFn || m.quoin;
  const hoodFn = opts.hoodFn || m.quoin;

  for (let dx = -halfW; dx <= halfW; dx += 1) {
    const arch = Math.round((dx * dx) / Math.max(4, halfW * 2.0));
    const topY = wy + height - arch;
    clearBox(g, wx + dx, wy, Math.min(zIn, zOut) - 1, wx + dx, topY, Math.max(zIn, zOut) + 1);
    fillBox(
      g,
      wx + dx,
      topY + 1,
      Math.min(zWall, zFace2),
      wx + dx,
      topY + 3,
      Math.max(zWall, zFace2),
      hoodFn
    );
    if (dx === 0 || (halfW >= 8 && Math.abs(dx) === 5)) {
      fillBox(g, wx + dx, wy, zMullion, wx + dx, topY, zMullion, frameFn);
    }
  }
  const barY = wy + Math.floor(height * 0.52);
  fillBox(g, wx - halfW, barY, zMullion, wx + halfW, barY, zMullion, frameFn);

  // 3-cell projecting drip sill with under-corbels
  fillBox(
    g,
    wx - halfW - 3,
    wy - 2,
    Math.min(zMullion, zFace3),
    wx + halfW + 3,
    wy - 1,
    Math.max(zMullion, zFace3),
    sillFn
  );
  for (const s of [-1, 1]) {
    const cx = wx + s * (halfW - 1);
    fillBox(g, cx - 1, wy - 4, Math.min(zFace1, zFace2), cx + 1, wy - 3, Math.max(zFace1, zFace2), frameFn);
    const jx = wx + s * (halfW + 1);
    fillBox(g, jx, wy, Math.min(zWall, zFace2), jx, wy + height + 1, Math.max(zWall, zFace2), frameFn);
    if (opts.shutters !== false) {
      const sx0 = Math.min(wx + s * (halfW + 2), wx + s * (halfW + 5));
      const sx1 = Math.max(wx + s * (halfW + 2), wx + s * (halfW + 5));
      fillBox(
        g,
        sx0,
        wy,
        Math.min(zFace1, zFace2),
        sx1,
        wy + height - 1,
        Math.max(zFace1, zFace2),
        m.shutter
      );
    }
  }
  if (panes) {
    panes.push({
      gx: wx + 0.5,
      gy: wy + height * 0.48,
      gz: zMullion + (dirZ > 0 ? -0.35 : 1.35),
      rot: [0, 0, 0],
      size: [+((halfW * 2) * VS).toFixed(3), +((height - 1) * VS).toFixed(3)],
      tint: opts.tint ?? 0xd4ebf2,
    });
  }
}

function carveOpenWindowX(g, xWall, wy, wz, dirX, halfD, height, m, panes, opts = {}) {
  const xIn = dirX > 0 ? xWall - 4 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 4;
  const xMullion = dirX > 0 ? xWall - 2 : xWall + 2;
  const xFace1 = xWall + dirX;
  const xFace2 = xWall + dirX * 2;
  const xFace3 = xWall + dirX * 3;
  const frameFn = opts.frameFn || m.timber;
  const sillFn = opts.sillFn || m.quoin;
  const hoodFn = opts.hoodFn || m.quoin;

  for (let dz = -halfD; dz <= halfD; dz += 1) {
    const arch = Math.round((dz * dz) / Math.max(4, halfD * 2.0));
    const topY = wy + height - arch;
    clearBox(g, Math.min(xIn, xOut) - 1, wy, wz + dz, Math.max(xIn, xOut) + 1, topY, wz + dz);
    fillBox(
      g,
      Math.min(xWall, xFace2),
      topY + 1,
      wz + dz,
      Math.max(xWall, xFace2),
      topY + 3,
      wz + dz,
      hoodFn
    );
    if (dz === 0) {
      fillBox(g, xMullion, wy, wz, xMullion, topY, wz, frameFn);
    }
  }
  const barY = wy + Math.floor(height * 0.52);
  fillBox(g, xMullion, barY, wz - halfD, xMullion, barY, wz + halfD, frameFn);

  fillBox(
    g,
    Math.min(xMullion, xFace3),
    wy - 2,
    wz - halfD - 3,
    Math.max(xMullion, xFace3),
    wy - 1,
    wz + halfD + 3,
    sillFn
  );
  for (const s of [-1, 1]) {
    const cz = wz + s * (halfD - 1);
    fillBox(g, Math.min(xFace1, xFace2), wy - 4, cz - 1, Math.max(xFace1, xFace2), wy - 3, cz + 1, frameFn);
    const jz = wz + s * (halfD + 1);
    fillBox(g, Math.min(xWall, xFace2), wy, jz, Math.max(xWall, xFace2), wy + height + 1, jz, frameFn);
    if (opts.shutters !== false) {
      const sz0 = Math.min(wz + s * (halfD + 2), wz + s * (halfD + 5));
      const sz1 = Math.max(wz + s * (halfD + 2), wz + s * (halfD + 5));
      fillBox(
        g,
        Math.min(xFace1, xFace2),
        wy,
        sz0,
        Math.max(xFace1, xFace2),
        wy + height - 1,
        sz1,
        m.shutter
      );
    }
  }
  if (panes) {
    panes.push({
      gx: xMullion + (dirX > 0 ? -0.35 : 1.35),
      gy: wy + height * 0.48,
      gz: wz + 0.5,
      rot: [0, 1.570796, 0],
      size: [+((halfD * 2) * VS).toFixed(3), +((height - 1) * VS).toFixed(3)],
      tint: opts.tint ?? 0xd4ebf2,
    });
  }
}

function stampDormerOpenZ(g, cx, plate, zEdge, side, m, panes, tint = 0xd6eef6) {
  const zIn = zEdge - side * 17;
  const zOut = zEdge - side * 5;
  const za = Math.min(zIn, zOut);
  const zb = Math.max(zIn, zOut);
  fillBox(g, cx - 8, plate + 6, za, cx + 8, plate + 19, zb, m.wall);
  clearBox(g, cx - 5, plate + 9, za - 1, cx + 5, plate + 17, zb + 1);
  fillBox(g, cx, plate + 9, zOut, cx, plate + 17, zOut, m.timber);
  fillBox(g, cx - 5, plate + 13, zOut, cx + 5, plate + 13, zOut, m.timber);
  fillBox(g, cx - 7, plate + 7, zOut, cx + 7, plate + 8, zOut + side * 2, m.quoin);
  for (let r = 0; r <= 6; r += 1) {
    fillBox(g, cx - 10 + r, plate + 19 + r, za - 1, cx + 10 - r, plate + 20 + r, zb + 2, m.roof);
  }
  if (panes) {
    panes.push({
      gx: cx + 0.5,
      gy: plate + 13.5,
      gz: zOut + (side > 0 ? -0.3 : 1.3),
      rot: [0, 0, 0],
      size: [+(10 * VS).toFixed(3), +(8 * VS).toFixed(3)],
      tint,
    });
  }
}

function stampWallLanternZ(g, x, y, zWall, side, m) {
  const zArm = zWall + side * 4;
  fillBox(g, x, y + 4, Math.min(zWall + side, zArm), x + 1, y + 5, Math.max(zWall + side, zArm), m.iron, MAT_METAL);
  strand(g, [[x, y + 7, zWall + side], [x, y + 5, zArm]], m.iron, 0, MAT_METAL);
  fillBox(g, x - 1, y + 3, zArm - 1, x + 2, y + 3, zArm + 1, m.brass, MAT_METAL);
  fillBox(g, x - 1, y, zArm - 1, x + 2, y + 2, zArm + 1, m.lanternGlow, MAT_LAMP);
  fillBox(g, x - 1, y - 1, zArm - 1, x + 2, y - 1, zArm + 1, m.iron, MAT_METAL);
}

function stampWallLanternX(g, xWall, y, z, side, m) {
  const xArm = xWall + side * 4;
  fillBox(g, Math.min(xWall + side, xArm), y + 4, z, Math.max(xWall + side, xArm), y + 5, z + 1, m.iron, MAT_METAL);
  strand(g, [[xWall + side, y + 7, z], [xArm, y + 5, z]], m.iron, 0, MAT_METAL);
  fillBox(g, xArm - 1, y + 3, z - 1, xArm + 1, y + 3, z + 2, m.brass, MAT_METAL);
  fillBox(g, xArm - 1, y, z - 1, xArm + 1, y + 2, z + 2, m.lanternGlow, MAT_LAMP);
  fillBox(g, xArm - 1, y - 1, z - 1, xArm + 1, y - 1, z + 2, m.iron, MAT_METAL);
}

function computeOccupiedBoundsGrid(g) {
  let minX = g.dimX;
  let minY = g.dimY;
  let minZ = g.dimZ;
  let maxX = -1;
  let maxY = -1;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      const base = y * g._strideY + z * g._strideZ;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[base + x] !== 0) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (z < minZ) minZ = z;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    minX,
    minY,
    minZ,
    maxX,
    maxY,
    maxZ,
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function buildShellSpecAndFoundation(plan, treads, plate, occ, stairX, stairZ, stairWidth) {
  const { a, b, c, d, mid } = plan;
  const lx = (gx) => +(((gx - occ.cx) * VS).toFixed(4));
  const lz = (gz) => +(((gz - occ.cz) * VS).toFixed(4));
  const ly = (gy) => +(((gy - GRADE) * VS).toFixed(4));
  const upperY = +((treads * 3) * VS).toFixed(4);
  const floor = GRADE + treads * 3 - 1;
  const ceil1 = +(((floor - 2 - GRADE) * VS).toFixed(4));
  const ceil2 = +(((plate - floor - 1) * VS).toFixed(4));

  const rx0 = lx(a + 5);
  const rx1 = lx(b - 4);
  const rz0 = lz(c + 5);
  const rz1 = lz(d - 4);
  const roomX = +((rx0 + rx1) * 0.5).toFixed(4);
  const roomZ = +((rz0 + rz1) * 0.5).toFixed(4);
  const roomHx = +Math.max(1.5, (rx1 - rx0) * 0.5).toFixed(4);
  const roomHz = +Math.max(1.5, (rz1 - rz0) * 0.5).toFixed(4);

  const sEndZ = stairZ - treads * 4;
  const stairRect = Object.freeze({
    x: +(((stairX + stairWidth * 0.5 - occ.cx) * VS).toFixed(4)),
    z: +((((sEndZ + stairZ) * 0.5 - occ.cz) * VS).toFixed(4)),
    hx: +((stairWidth * 0.5 * VS).toFixed(4)),
    hz: +(((treads * 2) * VS).toFixed(4)),
  });

  const doorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: +(15 * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });

  const winRects1F = Object.freeze([
    Object.freeze({ x: lx(84.5), z: lz(d - 1), hx: +(8 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(184.5), z: lz(d - 1), hx: +(8 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(84.5), z: lz(c + 2), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
  ]);

  const winRects2F = Object.freeze([
    Object.freeze({ x: lx(84.5), z: lz(d - 1), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(mid + 0.5), z: lz(d - 1), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(184.5), z: lz(d - 1), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(a + 2), z: lz(43.5), hx: +(2.5 * VS).toFixed(4), hz: +(6 * VS).toFixed(4) }),
    Object.freeze({ x: lx(a + 2), z: lz(129.5), hx: +(2.5 * VS).toFixed(4), hz: +(6 * VS).toFixed(4) }),
    Object.freeze({ x: lx(b - 1), z: lz(47.5), hx: +(2.5 * VS).toFixed(4), hz: +(6 * VS).toFixed(4) }),
    Object.freeze({ x: lx(b - 1), z: lz(122.5), hx: +(2.5 * VS).toFixed(4), hz: +(6 * VS).toFixed(4) }),
  ]);

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'ground_hall_1f',
        kind: 'blueprint_ground_hall',
        floorId: 0,
        floorY: 0,
        ceiling: Math.max(2.65, ceil1),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([doorRect]),
        windows: winRects1F,
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'upper_gallery_2f',
        kind: 'blueprint_upper_loft',
        floorId: 1,
        floorY: upperY,
        ceiling: Math.max(2.65, ceil2),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: winRects2F,
        stairs: Object.freeze([stairRect]),
      }),
    ]),
  });

  const halfWM = +((occ.span[0] * VS) * 0.5).toFixed(4);
  const halfDM = +((occ.span[2] * VS) * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: +(GRADE * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  return { shellSpec, foundationMeta, lx, lz, ly };
}

export const spec = Object.freeze({
  id: ID,
  isW01: true,
  isHouse: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: TREADS,
  origin: Object.freeze([14, 14]),
  span: Object.freeze([205, 168, 151]),
  minY: ORIGIN_Y,
  doorW: 30 / 16,
  doorH: 45 / 16,
});

function _buildRoomKitBase(id = ID, ctx = {}) {
  const g = grid(236, 188, 178, VS);
  const m = makeSmithyMaterials();

  const a = PLAN_A;
  const b = PLAN_B;
  const c = PLAN_C;
  const d = PLAN_D;
  const mid = Math.floor((a + b) * 0.5); // 134
  const plate = PLATE;
  const treads = TREADS;
  const stairRise = 3;
  const stairRun = 4;
  const stairWidth = 18;
  const floor = GRADE + treads * stairRise - 1; // 64
  const upperMeters = +((treads * stairRise) * VS).toFixed(4);
  const doorHalf = 15;
  const doorTopY = GRADE + 45; // 59
  const panes = [];

  // =========================================================================
  // 1. Deepened 14-Cell (-0.875m) Grounded Plinth & Walkable 1F/2F Slabs
  // =========================================================================
  fillBox(g, a - 3, 0, c - 3, b + 3, GRADE - 1, d + 3, m.plinth);
  clearBox(g, a + 10, 4, c + 10, b - 10, GRADE - 4, d - 10);
  fillBox(g, a + 5, GRADE - 2, c + 5, b - 5, GRADE - 1, d - 5, m.floor1);

  // Exterior 5-cell masonry & half-timber envelope
  const buildWallShell = (x0, z0, x1, z1) => {
    fillBox(g, x0, GRADE, z0, x1, GRADE + 16, z1, m.wainscot);
    fillBox(g, x0, GRADE + 17, z0, x1, plate, z1, m.wall);
  };
  buildWallShell(a, c, b, c + 4);
  buildWallShell(a, d - 4, b, d);
  buildWallShell(a, c, a + 4, d);
  buildWallShell(b - 4, c, b, d);

  // Water-table base ledge (+2 cells) & wainscot drip coping (+2 cells) on all 4 faces
  fillBox(g, a - 2, GRADE, c - 2, b + 2, GRADE + 3, c - 1, m.quoin);
  fillBox(g, a - 2, GRADE, d + 1, b + 2, GRADE + 3, d + 2, m.quoin);
  fillBox(g, a - 2, GRADE, c - 2, a - 1, GRADE + 3, d + 2, m.wetTrim);
  fillBox(g, b + 1, GRADE, c - 2, b + 2, GRADE + 3, d + 2, m.brick);

  fillBox(g, a - 2, GRADE + 15, c - 2, b + 2, GRADE + 17, c - 1, m.quoin);
  fillBox(g, a - 2, GRADE + 15, d + 1, b + 2, GRADE + 17, d + 2, m.quoin);
  fillBox(g, a - 2, GRADE + 15, c - 2, a - 1, GRADE + 17, d + 2, m.wetTrim);
  fillBox(g, b + 1, GRADE + 15, c - 2, b + 2, GRADE + 17, d + 2, m.brick);

  // Projecting 2F structural jetty belt-beam (+3 cells) & bay corbel brackets
  fillBox(g, a - 3, floor - 2, c - 3, b + 3, floor + 1, c - 1, m.timber);
  fillBox(g, a - 3, floor - 2, d + 1, b + 3, floor + 1, d + 3, m.timber);
  fillBox(g, a - 3, floor - 2, c - 3, a - 1, floor + 1, d + 3, m.wetTimber);
  fillBox(g, b + 1, floor - 2, c - 3, b + 3, floor + 1, d + 3, m.timber);

  // Upper 2F frieze tie-beam (+2 cells) & eaves corbel cornice (+3 cells at 20-cell carpentry bays)
  const friezeY = floor + 28; // 92
  fillBox(g, a - 2, friezeY, c - 2, b + 2, friezeY + 2, c - 1, m.timber);
  fillBox(g, a - 2, friezeY, d + 1, b + 2, friezeY + 2, d + 2, m.timber);
  fillBox(g, a - 2, friezeY, c - 2, a - 1, friezeY + 2, d + 2, m.wetTimber);
  fillBox(g, b + 1, friezeY, c - 2, b + 2, friezeY + 2, d + 2, m.timber);

  for (let x = a + 8; x <= b - 8; x += 20) {
    fillBox(g, x - 1, floor - 5, c - 2, x + 1, floor - 3, c - 1, m.timber);
    fillBox(g, x - 1, plate - 5, c - 3, x + 1, plate - 2, c - 1, m.timber);
    if (Math.abs(x - mid) > 22) {
      fillBox(g, x - 1, floor - 5, d + 1, x + 1, floor - 3, d + 2, m.timber);
    }
    fillBox(g, x - 1, plate - 5, d + 1, x + 1, plate - 2, d + 3, m.timber);
  }
  for (let z = c + 10; z <= d - 10; z += 20) {
    fillBox(g, a - 2, floor - 5, z - 1, a - 1, floor - 3, z + 1, m.wetTimber);
    fillBox(g, a - 3, plate - 5, z - 1, a - 1, plate - 2, z + 1, m.wetTimber);
    fillBox(g, b + 1, floor - 5, z - 1, b + 2, floor - 3, z + 1, m.timber);
    fillBox(g, b + 1, plate - 5, z - 1, b + 3, plate - 2, z + 1, m.timber);
  }

  // 2F structural floor slab
  fillBox(g, a + 5, floor - 1, c + 5, b - 5, floor, d - 5, m.floor2);

  // Full-flight straight staircase (6 cells inboard of East wall so East openings stay clear)
  const sx = b - 28; // 178..195
  const sz = d - 18; // 132
  const stairEndZ = sz - treads * stairRun; // 64
  const stairs = {
    x: sx,
    z: sz,
    width: stairWidth,
    treads,
    rise: stairRise,
    run: stairRun,
  };

  clearBox(g, sx, floor - 3, stairEndZ + 1, sx + stairWidth - 1, floor + 2, sz + 1);
  fillBox(g, sx, GRADE, stairEndZ, sx + stairWidth - 1, floor - 1, stairEndZ + 2, m.timber);
  for (let i = 0; i < treads; i += 1) {
    const ty = GRADE - 1 + (i + 1) * stairRise;
    const tz = sz - i * stairRun;
    const botY = i === 0 ? GRADE : Math.max(GRADE, ty - stairRise - 2);
    fillBox(g, sx, botY, tz - stairRun, sx + stairWidth - 1, ty, tz, m.plank);
    fillBox(g, sx, botY, tz - stairRun, sx + 1, ty + 2, tz, m.timber);
    fillBox(g, sx + stairWidth - 2, botY, tz - stairRun, sx + stairWidth - 1, ty + 2, tz, m.timber);
  }
  fillBox(g, sx - 1, floor + 1, stairEndZ, sx - 1, floor + 13, sz + 2, m.timber);

  // Interior structural masonry & timber workshop partition wall with wide walk-through arch
  const partX = mid - 12; // 122..124 separating West Drive/Armory from East Hot Forge Hall
  fillBox(g, partX, GRADE, c + 5, partX + 2, floor - 2, d - 34, m.wall);
  clearBox(g, partX, GRADE, 68, partX + 2, GRADE + 36, 94);
  fillBox(g, partX, GRADE + 37, 66, partX + 2, GRADE + 39, 96, m.timber);

  // =========================================================================
  // 2. Main Pitched Roof + Dormers + Louvered Forge Clere-Vent Monitor
  // =========================================================================
  sculptPitchedRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: RISE,
    over: OVER,
    cover: m.roof,
    gableWall: m.wall,
    timber: m.timber,
  });

  stampDormerOpenZ(g, 92, plate, d, 1, m, panes, 0xd4ecf4);
  stampDormerOpenZ(g, 174, plate, d, 1, m, panes, 0xffe6c8);

  // Ridge-top Louvered Clere-Vent Monitor over East Hot Forge Hall (x=148..170, z=80..96)
  const cvX0 = 148;
  const cvX1 = 170;
  const cvCz = Math.round((c + d) * 0.5); // 88
  const ridgeBaseY = plate + 2 + RISE - 4; // 146
  fillBox(g, cvX0, ridgeBaseY, cvCz - 8, cvX1, ridgeBaseY + 10, cvCz + 8, m.timber);
  for (const lzOff of [-8, 8]) {
    for (let ly = ridgeBaseY + 2; ly <= ridgeBaseY + 8; ly += 3) {
      clearBox(g, cvX0 + 3, ly, cvCz + lzOff, cvX1 - 3, ly + 1, cvCz + lzOff);
    }
    for (let lx = cvX0 + 2; lx <= cvX1 - 2; lx += 6) {
      fillBox(g, lx, ridgeBaseY + 1, cvCz + lzOff, lx + 1, ridgeBaseY + 9, cvCz + lzOff, m.iron, MAT_METAL);
    }
  }
  for (let r = 0; r <= 6; r += 1) {
    fillBox(
      g,
      cvX0 - 2,
      ridgeBaseY + 10 + r,
      cvCz - 10 + r,
      cvX1 + 2,
      ridgeBaseY + 11 + r,
      cvCz + 10 - r,
      m.roofAlt
    );
  }

  // =========================================================================
  // 3. Facade Relief Piers via ArchitecturalRelief.js + Half-Timber Framing
  // =========================================================================
  const frontFace = wallFrame(g, 'front', d);
  const rearFace = wallFrame(g, 'rear', c);
  const leftFace = wallFrame(g, 'left', a);
  const rightFace = wallFrame(g, 'right', b);

  for (const px of [66, 102, 166, 202]) {
    const isWet = px < mid;
    steppedPier(frontFace, {
      center: px,
      base: GRADE,
      spring: floor - 3,
      half: 3,
      stone: isWet ? m.rawStoneWet : m.rawStoneDry,
      trim: isWet ? m.rawTrimWet : m.rawTrimDry,
    });
    fillBox(g, px - 2, floor + 2, d + 1, px + 2, plate - 3, d + 2, m.timber);
  }

  for (const px of [66, 102, 156, 202]) {
    const isHot = px >= 156;
    steppedPier(rearFace, {
      center: px,
      base: GRADE,
      spring: floor - 3,
      half: 3,
      stone: isHot ? m.rawBrick : m.rawStoneWet,
      trim: isHot ? m.rawBrickKey : m.rawTrimWet,
    });
    fillBox(g, px - 2, floor + 2, c - 2, px + 2, plate - 3, c - 1, isHot ? m.brick : m.timber);
  }

  for (const pz of [30, 60, 112, 146]) {
    steppedPier(leftFace, {
      center: pz,
      base: GRADE,
      spring: floor - 3,
      half: 3,
      stone: m.rawStoneWet,
      trim: m.rawTrimWet,
    });
  }
  for (const pz of [30, 56, 74, 100, 116, 144]) {
    fillBox(g, a - 2, floor + 2, pz - 1, a - 1, plate - 3, pz + 1, m.wetTimber);
  }
  strand(g, [[a - 2, floor + 3, 58], [a - 2, friezeY - 1, 72]], m.wetTimber, 0);
  strand(g, [[a - 1, floor + 3, 58], [a - 1, friezeY - 1, 72]], m.wetTimber, 0);
  strand(g, [[a - 2, friezeY - 1, 102], [a - 2, floor + 3, 114]], m.wetTimber, 0);
  strand(g, [[a - 1, friezeY - 1, 102], [a - 1, floor + 3, 114]], m.wetTimber, 0);

  for (const pz of [30, 62, 98, 144]) {
    steppedPier(rightFace, {
      center: pz,
      base: GRADE,
      spring: floor - 3,
      half: 3,
      stone: m.rawBrick,
      trim: m.rawBrickKey,
    });
  }
  for (const pz of [30, 64, 100, 144]) {
    fillBox(g, b + 1, floor + 2, pz - 2, b + 3, plate - 3, pz + 2, m.brick);
  }

  // Mid-story horizontal brick/timber tie-courses (+2 cells) breaking tall 1F panels
  fillBox(g, a - 2, GRADE + 30, c + 4, a - 1, GRADE + 32, d - 4, m.wetTrim);
  fillBox(g, b + 1, GRADE + 30, c + 4, b + 2, GRADE + 32, d - 4, m.brick);
  fillBox(g, a + 4, GRADE + 30, c - 2, b - 4, GRADE + 32, c - 1, m.timber);
  fillBox(g, a + 4, GRADE + 30, d + 1, mid - 22, GRADE + 32, d + 2, m.timber);
  fillBox(g, mid + 22, GRADE + 30, d + 1, b - 4, GRADE + 32, d + 2, m.timber);

  // =========================================================================
  // 4. Real Through-Wall Open Windows + GlassPanes (Zero Fake Glass Voxels)
  // =========================================================================
  const y1Win = GRADE + 16; // 30
  const y2Win = floor + 10; // 74

  carveOpenWindowZ(g, 84, y1Win, d, 1, 8, 17, m, panes, { sillFn: m.wetTrim, hoodFn: m.wetStone, tint: 0xd0eaf2 });
  carveOpenWindowZ(g, 184, y1Win, d, 1, 8, 17, m, panes, { sillFn: m.brick, hoodFn: m.brick, tint: 0xf6e4cc });
  carveOpenWindowZ(g, 84, y2Win, d, 1, 7, 16, m, panes, { sillFn: m.wetTrim, tint: 0xd4ecf4 });
  carveOpenWindowZ(g, mid, y2Win, d, 1, 7, 16, m, panes, { tint: 0xdceef5 });
  carveOpenWindowZ(g, 184, y2Win, d, 1, 7, 16, m, panes, { sillFn: m.brick, tint: 0xf4e3cd });

  carveOpenWindowZ(g, 84, y1Win, c, -1, 7, 16, m, panes, { sillFn: m.wetTrim, hoodFn: m.wetStone, tint: 0xcfe8f0 });
  carveOpenWindowZ(g, 84, y2Win, c, -1, 7, 16, m, panes, { sillFn: m.wetTrim, tint: 0xcfe8f0 });
  carveOpenWindowZ(g, 129, y2Win, c, -1, 7, 16, m, panes, { shutters: false, tint: 0xe6ecee });

  carveOpenWindowX(g, a, y2Win, 43, -1, 6, 15, m, panes, {
    frameFn: m.wetTimber,
    sillFn: m.wetTrim,
    hoodFn: m.wetStone,
    tint: 0xcbe6ee,
  });
  carveOpenWindowX(g, a, y2Win, 129, -1, 6, 15, m, panes, {
    frameFn: m.wetTimber,
    sillFn: m.wetTrim,
    hoodFn: m.wetStone,
    tint: 0xcbe6ee,
  });

  carveOpenWindowX(g, b, y2Win, 47, 1, 6, 15, m, panes, { sillFn: m.brick, hoodFn: m.brick, tint: 0xf5e1c8 });
  carveOpenWindowX(g, b, y2Win, 82, 1, 6, 15, m, panes, { sillFn: m.brick, hoodFn: m.brick, tint: 0xf5e1c8 });
  carveOpenWindowX(g, b, y2Win, 122, 1, 6, 15, m, panes, { sillFn: m.quoin, tint: 0xeae8e1 });

  // =========================================================================
  // 5. Front Guild Entrance Porch & Asymmetric Anvil-Wheel Signpost (Zero Twins)
  // =========================================================================
  archRing(frontFace, {
    center: mid,
    spring: 56,
    radius: 16,
    thickness: 5,
    depth: 5,
    stone: m.rawStoneDry,
    joint: 0x5e5349,
    key: m.rawBrickKey,
  });
  fillBox(g, mid - doorHalf - 5, GRADE, d - 4, mid - doorHalf - 1, doorTopY + 3, d + 3, m.wetTrim);
  fillBox(g, mid + doorHalf + 1, GRADE, d - 4, mid + doorHalf + 5, doorTopY + 3, d + 3, m.brick);

  fillBox(g, mid - 25, 0, d, mid + 28, GRADE - 1, d + 13, m.cobble);

  // Asymmetric porch supports -> guaranteed twins = []
  fillBox(g, mid - 23, GRADE, d + 8, mid - 18, doorTopY + 3, d + 12, m.wetStone);
  fillBox(g, mid - 24, GRADE, d + 7, mid - 17, GRADE + 6, d + 13, m.wetMoss);
  fillBox(g, mid - 31, GRADE, d + 4, mid - 24, GRADE + 7, d + 10, m.wetTrim);

  fillBox(g, mid + 19, GRADE, d + 9, mid + 21, doorTopY + 3, d + 11, m.timber);
  fillBox(g, mid + 18, GRADE, d + 8, mid + 22, GRADE + 4, d + 12, m.brick);
  fillBox(g, mid + 23, GRADE, d + 4, mid + 28, GRADE + 6, d + 9, m.brick);
  fillBox(g, mid + 24, GRADE + 7, d + 5, mid + 27, GRADE + 10, d + 8, m.iron, MAT_METAL);
  fillBox(g, mid + 22, GRADE + 10, d + 5, mid + 29, GRADE + 12, d + 8, m.iron, MAT_METAL);

  for (let r = 0; r <= 6; r += 1) {
    fillBox(
      g,
      mid - 25 + Math.floor(r * 0.5),
      doorTopY + 2 + r,
      d + 1,
      mid + 24 - Math.floor(r * 0.5),
      doorTopY + 3 + r,
      d + 13 - r * 2,
      m.roofAlt
    );
  }
  stampWallLanternZ(g, mid - doorHalf - 7, GRADE + 26, d + 1, 1, m);

  const signX = mid + doorHalf + 9;
  fillBox(g, signX, GRADE + 38, d + 1, signX + 1, GRADE + 40, d + 14, m.iron, MAT_METAL);
  strand(g, [[signX, GRADE + 45, d + 1], [signX, GRADE + 40, d + 12]], m.iron, 0, MAT_METAL);
  fillBox(g, signX, GRADE + 26, d + 4, signX + 1, GRADE + 36, d + 13, m.plank);
  fillBox(g, signX, GRADE + 29, d + 6, signX + 1, GRADE + 33, d + 11, m.brass, MAT_METAL);

  // =========================================================================
  // 6. West Wet Side (x < a): Aqueduct, Headrace Flume, Wheel Pit, Bearing Pier,
  //    Gearbox Drive Bay & Overshot Waterwheel ('smithy_waterwheel')
  // =========================================================================
  const wy = GRADE + 30; // 44 (wheel center Y)
  const wz = 86; // wheel center Z
  const wr = 23; // outer paddle tip radius = 23 cells (1.4375m -> 2.875m wheel diameter)

  // 6A. Sunken Cut-Stone Wheel Pit & Tailrace Foundation (x = 26..61, z = 26..144)
  fillBox(g, 26, 0, 26, a - 1, GRADE - 1, 144, m.wetPlinth);
  fillBox(g, 26, GRADE, 54, a - 1, GRADE + 5, 118, m.wetMoss);
  // Sunken wheel pit cavity: X = 29..49 (5-cell lateral clearance to X=34..44 paddles),
  // Z = 57..115 (6-cell end clearance to Z=63..109 paddles), floor at Y = 6 (14-cell bottom clearance)
  clearBox(g, 29, 7, 57, 49, GRADE + 8, 115);
  fillBox(g, 26, GRADE + 6, 54, 28, GRADE + 7, 118, m.wetTrim);

  // Tailrace discharge channel (z = 116..144)
  fillBox(g, 28, GRADE, 116, 52, GRADE + 6, 144, m.wetSplash);
  clearBox(g, 32, 9, 116, 46, GRADE + 8, 142);
  fillBox(g, 28, GRADE + 7, 126, 56, GRADE + 8, 132, m.wetTrim);
  for (let tx = 33; tx <= 45; tx += 3) {
    fillBox(g, tx, 9, 140, tx, GRADE + 5, 141, m.iron, MAT_METAL);
  }
  clearBox(g, a, GRADE + 8, 124, a + 1, GRADE + 24, 136);
  fillBox(g, a - 2, GRADE + 6, 122, a, GRADE + 7, 138, m.wetTrim);
  fillBox(g, a - 2, GRADE + 25, 122, a, GRADE + 27, 138, m.wetStone);
  fillBox(g, a - 2, GRADE + 10, 129, a - 1, GRADE + 23, 130, m.iron, MAT_METAL);

  // 6B. Outer Cut-Stone Bearing Pier (x = 14..28, z = 74..98)
  fillBox(g, 14, 0, 74, 28, GRADE - 1, 98, m.wetPlinth);
  fillBox(g, 15, GRADE, 76, 28, GRADE + 8, 96, m.wetMoss);
  fillBox(g, 17, GRADE + 9, 78, 28, wy - 3, 94, m.wetStone);
  fillBox(g, 15, GRADE + 18, 77, 18, GRADE + 20, 95, m.wetTrim);
  fillBox(g, 18, wy - 4, 79, 28, wy + 3, 93, m.wetTrim);
  fillBox(g, 23, wy - 3, wz - 4, 28, wy + 4, wz + 4, m.iron, MAT_METAL);

  // 6C. Projecting Gearbox Housing / Trip-Hammer Drive Bay on West Main Wall (x = 50..61, z = 68..104)
  fillBox(g, 50, GRADE, 68, a - 1, GRADE + 58, 104, m.wetStone);
  fillBox(g, 50, GRADE, 68, a - 1, GRADE + 16, 104, m.wetMoss);
  clearBox(g, 54, GRADE + 2, 74, a + 4, GRADE + 42, 98);
  fillBox(g, 50, GRADE, 68, 52, GRADE + 58, 71, m.wetTimber);
  fillBox(g, 50, GRADE, 101, 52, GRADE + 58, 104, m.wetTimber);
  fillBox(g, 49, GRADE + 20, 68, 51, GRADE + 22, 104, m.wetTrim);
  fillBox(g, 49, GRADE + 42, 68, 51, GRADE + 44, 104, m.wetTimber);
  clearBox(g, 50, GRADE + 46, 81, 53, GRADE + 53, 91);
  for (let ly = GRADE + 47; ly <= GRADE + 52; ly += 2) {
    fillBox(g, 50, ly, 81, 51, ly, 91, m.iron, MAT_METAL);
  }
  for (let dx = 0; dx <= 12; dx += 1) {
    const ry = GRADE + 58 + Math.round(dx * 0.9);
    fillBox(g, 49 + dx, GRADE + 58, 66, 49 + dx, ry, 106, dx === 0 ? m.wetTimber : m.roof);
  }
  fillBox(g, 49, wy - 4, wz - 4, 53, wy + 4, wz + 4, m.iron, MAT_METAL);

  // 6D. Elevated Cut-Stone Aqueduct Arcade & Timber-Iron Headrace Flume (z = 24..85)
  fillBox(g, 29, 0, 25, 49, GRADE - 1, 56, m.wetPlinth);
  fillBox(g, 30, GRADE, 26, 48, GRADE + 57, 34, m.wetStone);
  fillBox(g, 30, GRADE, 46, 48, GRADE + 57, 54, m.wetStone);
  fillBox(g, 29, GRADE, 25, 49, GRADE + 12, 35, m.wetMoss);
  fillBox(g, 29, GRADE, 45, 49, GRADE + 12, 55, m.wetMoss);
  fillBox(g, 29, GRADE + 30, 25, 49, GRADE + 32, 35, m.wetTrim);
  fillBox(g, 29, GRADE + 30, 45, 49, GRADE + 32, 55, m.wetTrim);
  for (let z = 35; z <= 45; z += 1) {
    const dz = z - 40;
    const archBot = GRADE + 36 + Math.ceil(Math.sqrt(Math.max(0, 36 - dz * dz)));
    fillBox(g, 31, archBot, z, 47, GRADE + 57, z, m.wetStone);
    fillBox(g, 30, archBot, z, 30, archBot + 2, z, m.wetTrim);
  }
  for (let s = 0; s < 8; s += 1) {
    const sy = GRADE + s * 3;
    const sz0 = 26 + s * 3;
    fillBox(g, 50, GRADE, sz0, a - 1, sy + 2, sz0 + 2, m.wetSplash);
    fillBox(g, 49, sy + 2, sz0, 51, sy + 8, sz0 + 1, m.wetTimber);
  }

  // Timber-and-Iron Headrace Flume aligned to waterwheel top tangent (y = wy + wr = 67, z = 86).
  // Flume floor underside at y = 73 guarantees >= 4.2 cells (0.26m+) clearance across the entire 360-deg sweep!
  const flumeBotY = wy + wr + 6; // 73
  fillBox(g, 33, flumeBotY, 24, 45, flumeBotY + 1, 85, m.wetTimber);
  fillBox(g, 33, flumeBotY + 2, 24, 34, flumeBotY + 6, 84, m.plank);
  fillBox(g, 44, flumeBotY + 2, 24, 45, flumeBotY + 6, 84, m.plank);
  for (const fz of [28, 39, 50, 61, 72]) {
    fillBox(g, 32, flumeBotY - 1, fz, 46, flumeBotY, fz + 1, m.iron, MAT_METAL);
    fillBox(g, 32, flumeBotY, fz, 32, flumeBotY + 7, fz + 1, m.iron, MAT_METAL);
    fillBox(g, 46, flumeBotY, fz, 46, flumeBotY + 7, fz + 1, m.iron, MAT_METAL);
  }
  // Top spout iron tie-bar at lip (z = 82..83) without protruding below flumeBotY
  fillBox(g, 32, flumeBotY + 6, 82, 46, flumeBotY + 7, 83, m.iron, MAT_METAL);
  fillBox(g, 32, flumeBotY, 82, 32, flumeBotY + 7, 83, m.iron, MAT_METAL);
  fillBox(g, 46, flumeBotY, 82, 46, flumeBotY + 7, 83, m.iron, MAT_METAL);

  strand(g, [[34, GRADE + 45, 54], [34, flumeBotY - 1, 68]], m.wetTimber, 0);
  strand(g, [[44, GRADE + 45, 54], [44, flumeBotY - 1, 68]], m.wetTimber, 0);

  fillBox(g, 32, flumeBotY + 1, 50, 33, flumeBotY + 17, 52, m.wetTimber);
  fillBox(g, 45, flumeBotY + 1, 50, 46, flumeBotY + 17, 52, m.wetTimber);
  fillBox(g, 32, flumeBotY + 16, 50, 46, flumeBotY + 18, 52, m.wetTimber);
  fillBox(g, 38, flumeBotY + 3, 51, 40, flumeBotY + 20, 51, m.iron, MAT_METAL);
  fillBox(g, 36, flumeBotY + 20, 49, 42, flumeBotY + 21, 53, m.brass, MAT_METAL);

  // 6E. Stationary Forged-Iron Main Axle & Isolated 'smithy_waterwheel' Submesh
  fillBox(g, 47, wy - 2, wz - 2, a + 3, wy + 2, wz + 2, m.iron, MAT_METAL);
  fillBox(g, 27, wy - 2, wz - 2, 31, wy + 2, wz + 2, m.iron, MAT_METAL);

  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      if (dy * dy + dz * dz <= 10) {
        fillSpanX(g, 32, 46, wy + dy, wz + dz, m.darkIron, MAT_WHEEL);
      }
    }
  }
  for (let dy = -wr; dy <= wr; dy += 1) {
    for (let dz = -wr; dz <= wr; dz += 1) {
      const dist = Math.hypot(dy, dz);
      if (dist >= wr - 4.2 && dist <= wr - 1.5) {
        fillSpanX(g, 35, 36, wy + dy, wz + dz, m.wheelRim, MAT_WHEEL);
        fillSpanX(g, 42, 43, wy + dy, wz + dz, m.wheelRim, MAT_WHEEL);
      }
      if (dist >= wr - 4.0 && dist <= wr - 2.8) {
        fillSpanX(g, 37, 41, wy + dy, wz + dz, m.wheelOak, MAT_WHEEL);
      }
      if (dist >= wr - 2.2 && dist <= wr) {
        const sector = Math.round(((Math.atan2(dy, dz) + Math.PI) * 16) / (Math.PI * 2)) & 15;
        const angTarget = (sector * Math.PI * 2) / 16 - Math.PI;
        let diff = Math.atan2(dy, dz) - angTarget;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        if (Math.abs(diff) * dist <= 1.25) {
          fillSpanX(g, 34, 44, wy + dy, wz + dz, m.plank, MAT_WHEEL);
        }
      }
    }
  }
  for (let aDeg = 0; aDeg < 180; aDeg += 45) {
    const rad = (aDeg * Math.PI) / 180;
    const sy = Math.round(Math.sin(rad) * (wr - 3));
    const szOff = Math.round(Math.cos(rad) * (wr - 3));
    for (const sxPlane of [36, 42]) {
      strand(g, [[sxPlane, wy - sy, wz - szOff], [sxPlane, wy + sy, wz + szOff]], m.wheelOak, 0, MAT_WHEEL);
      strand(
        g,
        [[sxPlane, wy - sy, wz - szOff + (sy !== 0 ? 1 : 0)], [sxPlane, wy + sy, wz + szOff + (sy !== 0 ? 1 : 0)]],
        m.wheelOak,
        0,
        MAT_WHEEL
      );
    }
  }

  // =========================================================================
  // 7. Rear & East Hot Forge Side: Refractory-Brick Chimney Stack Piercing Roof,
  //    Coal Delivery Portal, Bellows Louvers & Side Quench Steam Canopy Porch
  // =========================================================================

  // 7A. Massive Stepped Refractory-Brick Forge Hearth & Chimney Stack (cx = 178)
  const fx = 178;
  fillBox(g, fx - 15, 0, 14, fx + 15, GRADE - 1, c - 1, m.plinth);
  fillBox(g, fx - 14, GRADE, 16, fx + 14, GRADE + 38, c + 11, m.brick);
  fillBox(g, fx - 15, GRADE, 15, fx + 15, GRADE + 6, 17, m.darkBrick);
  fillBox(g, fx - 13, GRADE + 22, 15, fx + 13, GRADE + 24, 16, m.quoin);
  clearBox(g, fx - 4, GRADE + 8, 16, fx + 4, GRADE + 18, 18);
  fillBox(g, fx - 3, GRADE + 9, 17, fx + 3, GRADE + 17, 17, m.darkIron, MAT_METAL);
  fillBox(g, fx - 2, GRADE + 19, 17, fx + 2, GRADE + 20, 18, m.ember, MAT_LAMP);

  clearBox(g, fx - 8, GRADE + 3, c + 5, fx + 8, GRADE + 17, c + 12);
  fillBox(g, fx - 7, GRADE + 3, c + 6, fx + 7, GRADE + 5, c + 10, m.ember, MAT_LAMP);
  fillBox(g, fx - 15, GRADE + 18, c + 4, fx + 15, GRADE + 20, c + 12, m.iron, MAT_METAL);

  fillBox(g, fx - 11, GRADE + 39, 18, fx + 11, plate + 8, c + 8, m.brick);
  fillBox(g, fx - 12, floor - 1, 17, fx + 12, floor + 2, c + 8, m.quoin);
  fillBox(g, fx - 12, GRADE + 68, 17, fx + 12, GRADE + 70, c + 8, m.darkBrick);
  clearBox(g, fx - 7, floor + 6, 18, fx - 2, floor + 26, 19);
  clearBox(g, fx + 2, floor + 6, 18, fx + 7, floor + 26, 19);

  fillBox(g, fx - 9, plate + 9, 20, fx + 9, 162, c + 7, m.brick);
  fillBox(g, fx - 11, plate + 12, 19, fx + 11, plate + 15, c + 9, m.quoin);
  fillBox(g, fx - 11, 152, 19, fx + 11, 154, c + 8, m.sootMid);
  fillBox(g, fx - 10, 155, 19, fx + 10, 161, c + 8, m.sootCore);
  clearBox(g, fx - 6, 156, 19, fx - 2, 160, c + 8);
  clearBox(g, fx + 2, 156, 19, fx + 6, 160, c + 8);
  fillBox(g, fx - 5, 154, 23, fx + 5, 155, 29, m.ember, MAT_LAMP);
  fillBox(g, fx - 12, 162, 18, fx + 12, 164, c + 9, m.quoin);
  fillBox(g, fx - 9, 165, 20, fx + 9, 167, c + 7, m.iron, MAT_METAL);

  // 7B. Rear Center Coal & Pig-Iron Delivery Portal + Hoist Canopy (x = 110..148, z = 15..26)
  fillBox(g, 110, 0, 15, 148, GRADE - 1, c - 1, m.cobble);
  archRing(rearFace, {
    center: 129,
    spring: GRADE + 26,
    radius: 12,
    thickness: 4,
    depth: 4,
    stone: m.rawBrick,
    joint: 0x4d251b,
    key: m.rawBrickKey,
  });
  clearBox(g, 119, GRADE + 2, c - 1, 139, GRADE + 28, c + 1);
  fillBox(g, 119, GRADE + 2, c + 2, 139, GRADE + 30, c + 3, m.plank);
  fillBox(g, 129, GRADE + 2, c + 1, 129, GRADE + 30, c + 2, m.iron, MAT_METAL);
  for (const hy of [GRADE + 8, GRADE + 22]) {
    fillBox(g, 120, hy, c + 1, 138, hy + 1, c + 2, m.iron, MAT_METAL);
  }
  fillBox(g, 116, GRADE, 18, 142, GRADE + 4, c - 1, m.darkBrick);
  for (let r = 0; r <= 5; r += 1) {
    fillBox(g, 110 + r, floor - 5 + r, 15 + r * 2, 148 - r, floor - 4 + r, c - 1, m.roofAlt);
  }
  fillBox(g, 112, GRADE + 32, 18, 114, floor - 5, 20, m.timber);
  fillBox(g, 144, GRADE + 32, 18, 146, floor - 5, 20, m.timber);
  fillBox(g, 128, plate - 12, 14, 130, plate - 10, c - 1, m.iron, MAT_METAL);
  fillBox(g, 129, plate - 16, 15, 129, plate - 13, 16, m.brass, MAT_METAL);

  // 7C. East Hot Side 1F Bellows Intake & Heat-Exhaust Louver Bays (z = 46 and z = 78)
  for (const [lz, hasGlow] of [[46, true], [78, false]]) {
    clearBox(g, b - 2, GRADE + 16, lz - 8, b + 1, GRADE + 36, lz + 8);
    fillBox(g, b - 3, GRADE + 16, lz - 8, b - 3, GRADE + 36, lz + 8, m.darkBrick);
    if (hasGlow) {
      fillBox(g, b - 3, GRADE + 18, lz - 5, b - 3, GRADE + 21, lz + 5, m.ember, MAT_LAMP);
    }
    for (let ly = GRADE + 18; ly <= GRADE + 34; ly += 4) {
      fillBox(g, b - 1, ly, lz - 8, b + 1, ly + 1, lz + 8, m.iron, MAT_METAL);
    }
    fillBox(g, b + 1, GRADE + 14, lz - 10, b + 4, GRADE + 15, lz + 10, m.brick);
    fillBox(g, b + 1, GRADE + 37, lz - 10, b + 5, GRADE + 39, lz + 10, m.darkIron, MAT_METAL);
    fillBox(g, b + 1, GRADE + 40, lz - 9, b + 3, GRADE + 42, lz + 9, m.brick);
  }

  // 7D. East Side Iron-Stock Double Doors & Quench Steam Hood Canopy (z = 108..138, x = b+1..218)
  fillBox(g, b + 1, 0, 108, 216, GRADE - 1, 138, m.cobble);
  fillBox(g, b + 1, GRADE, 110, 214, GRADE + 1, 136, m.cobble);
  clearBox(g, b - 1, GRADE + 2, 115, b + 1, GRADE + 38, 131);
  fillBox(g, b - 2, GRADE + 2, 115, b - 2, GRADE + 38, 131, m.plank);
  fillBox(g, b - 1, GRADE + 2, 123, b - 1, GRADE + 38, 123, m.iron, MAT_METAL);
  for (const hy of [GRADE + 10, GRADE + 26]) {
    fillBox(g, b - 1, hy, 116, b - 1, hy + 1, 130, m.iron, MAT_METAL);
  }
  fillBox(g, b + 1, GRADE + 2, 112, b + 3, GRADE + 40, 114, m.brick);
  fillBox(g, b + 1, GRADE + 2, 132, b + 3, GRADE + 40, 134, m.brick);
  for (let r = 0; r <= 5; r += 1) {
    fillBox(g, b + 1, GRADE + 40 + r, 108 + r, 218 - r * 2, GRADE + 41 + r, 138 - r, m.roofAlt);
  }
  strand(g, [[b + 2, GRADE + 30, 112], [216, GRADE + 40, 112]], m.iron, 0, MAT_METAL);
  strand(g, [[b + 2, GRADE + 30, 134], [216, GRADE + 40, 134]], m.iron, 0, MAT_METAL);
  fillBox(g, 210, GRADE + 45, 121, 213, floor + 14, 125, m.darkIron, MAT_METAL);
  fillBox(g, 209, floor + 15, 120, 214, floor + 16, 126, m.iron, MAT_METAL);
  stampWallLanternX(g, b, GRADE + 26, 107, 1, m);

  // =========================================================================
  // 8. Final Clearance Enforcement, Ground Connectivity Prune & Handle Export
  // =========================================================================
  fillBox(g, mid - doorHalf, 0, d - 6, mid + doorHalf, GRADE - 1, d + 4, m.cobble);
  clearBox(g, mid - doorHalf, GRADE, d - 6, mid + doorHalf, doorTopY, d + 4);

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = GRADE - 1 + (i + 1) * stairs.rise;
    const tz = stairs.z - i * stairs.run;
    clearBox(g, stairs.x + 2, ty + 1, tz - stairs.run, stairs.x + stairs.width - 3, ty + 33, tz);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  const occ = computeOccupiedBoundsGrid(g);
  const { shellSpec, foundationMeta, lx, lz, ly } = buildShellSpecAndFoundation(
    { a, b, c, d, mid },
    treads,
    plate,
    occ,
    sx,
    sz,
    stairWidth
  );

  const glassPanes = Object.freeze(
    panes.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xd8eff6,
      })
    )
  );

  const kineticParts = Object.freeze([
    Object.freeze({
      node: 'smithy_waterwheel',
      mode: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([lx(39.5), ly(wy + 0.5), lz(wz + 0.5)]),
      speed: 0.78,
    }),
  ]);

  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec,
    floors: [0, upperMeters],
    rooms: ['waterwheel_forge_floor', 'armorer_display_counter', 'master_smith_quarters'],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: 152, z: 68, tag: 'horn_anvil_and_quench_trough', reservedOnly: true },
      { floor: 0, x: 88, z: 112, tag: 'forged_arms_counter', reservedOnly: true },
      { floor: 1, x: 92, z: 64, tag: 'smith_bedchamber', reservedOnly: true },
    ],
    doorClearanceMeters: { width: 30 / 16, height: 45 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [upperMeters, +((plate - floor) * VS).toFixed(4)],
    plan: { a, b, c, d, mid, grade: GRADE, plate },
    footprintMeters: [+((b - a - 9) * VS).toFixed(4), +((d - c - 9) * VS).toFixed(4)],
  };

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([lx(mid), ly(plate - 14), lz(d + 3)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([0.75, 1.35]),
      tint: 0x8f2d24,
      pin: 'top',
      amplitude: 0.055,
      phase: 0.0,
    }),
  ]);

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
  });

  const makeVec3 = (x = 0, y = 0, z = 0) => ({
    x, y, z,
    clone() { return makeVec3(this.x, this.y, this.z); },
    copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; },
    sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; },
    add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; },
    addScaledVector(v, sc) { this.x += v.x * sc; this.y += v.y * sc; this.z += v.z * sc; return this; },
    applyQuaternion(q) {
      const vx = this.x, vy = this.y, vz = this.z;
      const qx = q.x, qy = q.y, qz = q.z, qw = q.w;
      const ix = qw * vx + qy * vz - qz * vy;
      const iy = qw * vy + qz * vx - qx * vz;
      const iz = qw * vz + qx * vy - qy * vx;
      const iw = -qx * vx - qy * vy - qz * vz;
      this.x = ix * qw + iw * -qx + iy * -qz - iz * -qy;
      this.y = iy * qw + iw * -qy + iz * -qx - ix * -qz;
      this.z = iz * qw + iw * -qz + ix * -qy - iy * -qx;
      return this;
    },
    toArray() { return [this.x, this.y, this.z]; },
  });
  const makeQuat = (x = 0, y = 0, z = 0, w = 1) => ({
    x, y, z, w,
    clone() { return makeQuat(this.x, this.y, this.z, this.w); },
    copy(q) { this.x = q.x; this.y = q.y; this.z = q.z; this.w = q.w; return this; },
    multiply(q) {
      const ax = this.x, ay = this.y, az = this.z, aw = this.w;
      const bx = q.x, by = q.y, bz = q.z, bw = q.w;
      this.x = ax * bw + aw * bx + ay * bz - az * by;
      this.y = ay * bw + aw * by + az * bx - ax * bz;
      this.z = az * bw + aw * bz + ax * by - ay * bx;
      this.w = aw * bw - ax * bx - ay * by - az * bz;
      return this;
    },
  });

  if (!Array.isArray(h.object3D.children)) {
    h.object3D.children = h.object3D.buffers.map((b) => ({ name: b.name || '' }));
  }
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
    if (buf.materialKey === MAT_WHEEL) {
      buf.name = 'smithy_waterwheel';
      const child = h.object3D.children[bi] || (h.object3D.children[bi] = {});
      child.name = 'smithy_waterwheel';
      if (!child.position || typeof child.position.clone !== 'function') child.position = makeVec3(0, 0, 0);
      if (!child.quaternion || typeof child.quaternion.clone !== 'function') child.quaternion = makeQuat(0, 0, 0, 1);
      if (typeof child.updateMatrix !== 'function') child.updateMatrix = () => {};
    }
  }
  if (typeof h.object3D.getObjectByName !== 'function') {
    h.object3D.getObjectByName = (name) => (h.object3D.children || []).find((c) => c?.name === name) ?? null;
  }
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;
  return h;
}


export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'smithy_waterwheel',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([-4.8125, 1.9063, -0.1875]),
    speed: 0.78,
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_smithy_main_entry',
    role: 'enter_waterwheel_smithy',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.3 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.5 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.6 }) }),
  }),
  Object.freeze({
    id: 'sock_smithy_anvil_forge',
    role: 'forge_and_temper_steel',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 0, z: 0.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 0, z: -0.5 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 0, z: 1.0 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([12.8125, 9.4375]),
  heightM: 10.5,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'smithy_main_door',
      kind: 'door',
      socket: 'sock_smithy_main_entry',
      at: Object.freeze([0, 0, 3.5]),
    }),
    Object.freeze({
      id: 'smithy_forge_station',
      kind: 'station',
      domain: 'smithing',
      socket: 'sock_smithy_anvil_forge',
      at: Object.freeze([1.5, 0, -0.5]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.8125,10.5,9.4375],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0,3.5],"yaw":0,"sizeM":[1.875,2.8125,0.5],"options":["smithy_portal"]},{"id":"stair_1_2","kind":"stair","at":[1.5,0,0],"yaw":0,"sizeM":[1,3.6,4],"options":["smithy_stair"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"waterwheel_forge_floor","floorId":0,"kind":"smithy","x":0,"z":0,"hx":4.25,"hz":3.5,"floorY":0,"ceiling":3.125},{"roomId":"master_smith_quarters","floorId":1,"kind":"quarters","x":0,"z":0,"hx":4.25,"hz":3.5,"floorY":3.375,"ceiling":2.625}],"connectors":[{"id":"stair_1_2","kind":"stair","from":"waterwheel_forge_floor","to":"master_smith_quarters"}],"targets":[{"id":"forge_target","kind":"room","at":[0,0,0]},{"id":"quarters_target","kind":"room","at":[0,3.375,0]}],"parts":[{"id":"entry_door","roomId":"waterwheel_forge_floor"},{"id":"finish_trim","roomId":"waterwheel_forge_floor"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"waterwheel_forge_floor","floorId":0,"kind":"smithy","x":0,"z":0,"hx":4.125,"hz":3.5,"floorY":0,"ceiling":3.125},{"roomId":"master_smith_quarters","floorId":1,"kind":"quarters","x":0,"z":0,"hx":4.25,"hz":3.5,"floorY":3.375,"ceiling":2.625}],"connectors":[{"id":"stair_1_2","kind":"stair","from":"waterwheel_forge_floor","to":"master_smith_quarters"}],"targets":[{"id":"forge_target","kind":"room","at":[0.25,0,0]},{"id":"quarters_target","kind":"room","at":[0,3.375,0]}],"parts":[{"id":"entry_door","roomId":"waterwheel_forge_floor"},{"id":"finish_trim","roomId":"waterwheel_forge_floor"}]},{"id":"smithy_portal","kind":"door","frame":"stone_arch","sizeM":[1.875,2.8125,0.5]},{"id":"smithy_stair","kind":"stair","widthM":0.6,"points":[[0,0,1.5],[0,3.375,-1.5]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export default Object.freeze({
  entryId,
  spec,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  roomKit,
  build,
});

const _ROOMKIT_FLOORS = Object.freeze([0,1]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
  }
  return handle;
}
export const buildVisual = build;
