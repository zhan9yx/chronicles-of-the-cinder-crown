/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/la22_shop_chord_lute_atelier.js
 * Session 4 LA22 Seat 2 Dedicated Mastercraft Architecture Module:
 * `c8_shop_chord_lute_atelier` (Resonant Lute Atelier / 琴弦鲁特琴乐器工坊)
 *
 * Classical two-story walnut-and-ashlar musical instrument workshop featuring a deep grounded
 * dressed-stone plinth with stepped buttresses, twin bow-front ground-floor display windows
 * showcasing sculpted pearwood lutes, gilded harps, and brass horns, a cantilevered forged-iron
 * signboard bearing a gilded lute emblem, a second-story wooden acoustic audition balcony crowned
 * by a vaulted resonance canopy eave, a west-wing tonewood-drying kiln with a true continuous
 * hollow chimney flue rising cleanly through the verdigris-teal roof ridge, four skylight
 * dormers, musician guild pennants and striped awnings, and a walkable two-story interior with
 * a 1F showroom, luthier workbench, spruce audition dais, and solid 17-tread walnut staircase.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero baked water voxels, zero smooth Three.js primitives, zero fake emissive glass voxels.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const qPaint = (kind, hex, step = 4) => {
  const fn = paint(kind, hex);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
};
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_shop_chord_lute_atelier';

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.0m grounded ashlar plinth -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PLAN_A = 28; // West wall (x = 12..27 reserved for tonewood kiln & chimney stack)
const PLAN_B = 172; // East wall (144 voxels = 9.0m wide classical luthier atelier)
const PLAN_C = 24; // North rear wall
const PLAN_D = 140; // South front wall (116 voxels = 7.25m deep)
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 100
const Z_MID = Math.floor((PLAN_C + PLAN_D) / 2); // 82

const TREADS = 17;
const STAIR_RISE = 3;
const STAIR_RUN = 4;
const STAIR_WIDTH = 16;
const FLOOR2_Y = GRADE + TREADS * STAIR_RISE - 1; // 66
const PLATE = 114;

const UPPER_METERS = +((TREADS * STAIR_RISE) * VS).toFixed(4); // 3.1875m
const STORY2_METERS = +((PLATE - FLOOR2_Y) * VS).toFixed(4); // 3.0m

const DOOR_HALF = 14; // 28 voxels = 1.75m clear front atelier portal
const DOOR_H = 40; // 40 voxels = 2.5m clear front portal height

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  name: '琴弦鲁特琴乐器工坊',
  nameEn: 'Resonant Lute Atelier',
  buildingRole: 'premises_lute_atelier',
  premisesCategory: 'street_general_shop',
  tier: 1,
  isW01: true,
  isHouse: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: TREADS,
  origin: Object.freeze([10, 14]),
  span: Object.freeze([180, 174, 158]),
  minY: ORIGIN_Y,
  doorW: (DOOR_HALF * 2) * VS,
  doorH: DOOR_H * VS,
  chimneyFlue: Object.freeze({
    continuousHollowFlue: true,
    hearthOpeningFloorY: 0.125,
    chimneyCrownY: 9.75,
  }),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([0, UPPER_METERS]),
  rooms: Object.freeze([
    'lute_showroom_and_workbench_1f',
    'acoustic_audition_loft_2f',
    'front_audition_balcony_2f',
  ]),
  storyHeightsMeters: Object.freeze([UPPER_METERS, STORY2_METERS]),
  doorClearanceMeters: Object.freeze({
    width: (DOOR_HALF * 2) * VS,
    height: DOOR_H * VS,
  }),
  doorBaseY: 0,
  plan: facadePlan,
  footprintMeters: Object.freeze([
    +((PLAN_B - PLAN_A - 8) * VS).toFixed(4),
    +((PLAN_D - PLAN_C - 8) * VS).toFixed(4),
  ]),
});

function stoneBand(baseA, baseB, bandH = 9, blockW = 20) {
  return (x, y, z) => {
    const row = Math.floor(y / bandH);
    const col = Math.floor((x + z + (row & 1) * Math.floor(blockW * 0.5)) / blockW);
    return ((row + col) & 1) === 0 ? baseA : baseB;
  };
}

function parquetTile(colA, colB, tile = 8) {
  return (x, y, z) => ((Math.floor(x / tile) + Math.floor(z / tile)) & 1) === 0 ? colA : colB;
}

function createPalette(lodLevel) {
  const coarse = lodLevel >= 1;
  return {
    // Grounded warm-umber ashlar plinth & tonewood kiln chimney
    plinthDark: 0x48413c,
    plinthMid: coarse ? 0x615851 : qPaint('ashlar', 0x615851, 8),
    stoneMain: coarse ? 0x80756b : qPaint('ashlar', 0x80756b, 8),
    stoneTrim: 0xa69b8f,
    chimneySoot: 0x35312e,
    kilnBrick: 0x995338,

    // Warm ivory-sandstone plaster & acoustic walnut/spruce tonewoods
    plasterBase: coarse ? 0xebdcca : qPaint('plaster', 0xebdcca, 16),
    walnutDark: 0x52341e,
    walnutMid: 0x704829,
    spruceGold: 0xbf9565,
    pearwood: 0xb55e36,
    parquetFloor: coarse ? 0xab8256 : parquetTile(0xbf9565, 0x967147, 8),

    // Verdigris-teal glazed tile roof & musician-guild shutters/awnings
    roofTeal: coarse ? 0x425e5c : qPaint('tile', 0x425e5c, 16),
    roofDark: 0x2c4240,
    shutterTeal: 0x3b6e66,
    awningCream: 0xf5e8c8,
    crimsonVelvet: 0x963232,

    // Forged iron, gilded brass lutes/harps & warm parlor glow
    ironDark: 0x2c2927,
    ironMid: 0x47423f,
    brassGold: 0xe6b34c,
    copperSteam: 0xbf7242,
    amberGlow: 0xffcc57,
    hearthEmber: 0xe86c2c,
  };
}

function addWallLantern(g, x, y, z, dx, dz, P) {
  g.box(x, y, z, x + dx * 3, y + 1, z + dz * 3, P.ironDark, MAT_METAL);
  const lx = x + dx * 3;
  const lz = z + dz * 3;
  g.box(lx - 1, y - 4, lz - 1, lx + 1, y - 1, lz + 1, P.amberGlow, MAT_LAMP);
  g.box(lx - 1, y - 5, lz - 1, lx + 1, y - 5, lz + 1, P.ironDark, MAT_METAL);
}

function addBowInstrumentWindow(g, face, wallPos, centerU, yBot, halfW, height, P, panes, motif = 'lute') {
  // Projecting curved-sill bow display window showcasing sculpted lutes and concert harps
  const stamp = wallFrame(g, face, wallPos);
  const side = face === 'left' || face === 'right';
  const dir = face === 'left' || face === 'rear' ? -1 : 1;
  const yTop = yBot + height;
  const wallT = 5;

  if (!side) {
    const z0 = dir > 0 ? wallPos - wallT + 1 : wallPos;
    const z1 = dir > 0 ? wallPos : wallPos + wallT - 1;
    g.clearBox(centerU - halfW + 1, yBot + 1, z0, centerU + halfW - 1, yTop - 1, z1);
  } else {
    const x0 = dir > 0 ? wallPos - wallT + 1 : wallPos;
    const x1 = dir > 0 ? wallPos : wallPos + wallT - 1;
    g.clearBox(x0, yBot + 1, centerU - halfW + 1, x1, yTop - 1, centerU + halfW - 1);
  }

  // Stepped bow-window stone base & curved projecting cornice hood
  stamp(centerU - halfW - 2, yBot - 3, 0, centerU + halfW + 2, yBot, 4, P.stoneTrim);
  stamp(centerU - halfW + 2, yBot - 2, 4, centerU + halfW - 2, yBot, 5, P.stoneTrim);
  stamp(centerU - halfW - 1, yBot - 6, 0, centerU - halfW + 1, yBot - 3, 3, P.plinthMid);
  stamp(centerU + halfW - 1, yBot - 6, 0, centerU + halfW + 1, yBot - 3, 3, P.plinthMid);
  stamp(centerU - halfW - 2, yTop, 0, centerU + halfW + 2, yTop + 2, 4, P.walnutDark);
  stamp(centerU - halfW + 2, yTop, 4, centerU + halfW - 2, yTop + 2, 5, P.walnutDark);
  stamp(centerU - halfW - 1, yTop + 3, 0, centerU + halfW + 1, yTop + 4, 3, P.roofDark);

  // Walnut bay jambs & bow mullions
  stamp(centerU - halfW - 1, yBot, 0, centerU - halfW, yTop, 3, P.walnutDark);
  stamp(centerU + halfW, yBot, 0, centerU + halfW + 1, yTop, 3, P.walnutDark);
  stamp(centerU - Math.floor(halfW * 0.45), yBot + 1, 2, centerU - Math.floor(halfW * 0.45), yTop - 1, 2, P.walnutDark);
  stamp(centerU + Math.floor(halfW * 0.45), yBot + 1, 2, centerU + Math.floor(halfW * 0.45), yTop - 1, 2, P.walnutDark);
  stamp(centerU - halfW + 1, yTop - 6, 2, centerU + halfW - 1, yTop - 6, 2, P.walnutDark);

  // Interior velvet display podium behind glass holding sculpted lutes & concert harp!
  stamp(centerU - halfW + 2, yBot + 1, -3, centerU + halfW - 2, yBot + 3, 0, P.crimsonVelvet);
  if (motif === 'lute') {
    // Two sculpted pearwood lutes with walnut necks & brass sound-rosettes
    for (const du of [-5, 5]) {
      stamp(centerU + du - 2, yBot + 4, -2, centerU + du + 2, yBot + 10, -1, P.pearwood);
      stamp(centerU + du - 1, yBot + 7, -1, centerU + du + 1, yBot + 8, -1, P.brassGold, MAT_METAL);
      stamp(centerU + du, yBot + 11, -2, centerU + du, yBot + 17, -1, P.walnutDark);
      stamp(centerU + du - 1, yBot + 17, -2, centerU + du + 1, yBot + 18, -1, P.brassGold, MAT_METAL);
    }
  } else {
    // Sculpted gilded standing concert harp + brass hunting horn
    stamp(centerU - 5, yBot + 4, -2, centerU - 4, yBot + 17, -1, P.brassGold, MAT_METAL);
    stamp(centerU - 5, yBot + 15, -2, centerU + 2, yBot + 17, -1, P.brassGold, MAT_METAL);
    stamp(centerU + 1, yBot + 4, -2, centerU + 2, yBot + 15, -1, P.pearwood);
    for (let su = -3; su <= 0; su += 1) {
      stamp(centerU + su, yBot + 5, -2, centerU + su, yBot + 14, -2, P.spruceGold);
    }
    stamp(centerU + 5, yBot + 5, -2, centerU + 8, yBot + 10, -1, P.brassGold, MAT_METAL);
  }

  if (!side) {
    panes.push({
      gx: centerU,
      gy: (yBot + yTop) * 0.5,
      gz: wallPos + dir * 1.5,
      rot: [0, dir > 0 ? 0 : Math.PI, 0],
      size: [+(((halfW * 2) - 2) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)],
      tint: 0x9fd4dc,
    });
  } else {
    panes.push({
      gx: wallPos + dir * 1.5,
      gy: (yBot + yTop) * 0.5,
      gz: centerU,
      rot: [0, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [+(((halfW * 2) - 2) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)],
      tint: 0x9fd4dc,
    });
  }
}

function addTallWindow(g, face, wallPos, centerU, yBot, halfW, height, P, panes, opts = {}) {
  const { shutters = true, brassBox = true } = opts;
  const stamp = wallFrame(g, face, wallPos);
  const side = face === 'left' || face === 'right';
  const dir = face === 'left' || face === 'rear' ? -1 : 1;
  const yTop = yBot + height;
  const wallT = 5;

  if (!side) {
    const z0 = dir > 0 ? wallPos - wallT + 1 : wallPos;
    const z1 = dir > 0 ? wallPos : wallPos + wallT - 1;
    g.clearBox(centerU - halfW + 1, yBot + 1, z0, centerU + halfW - 1, yTop - 1, z1);
  } else {
    const x0 = dir > 0 ? wallPos - wallT + 1 : wallPos;
    const x1 = dir > 0 ? wallPos : wallPos + wallT - 1;
    g.clearBox(x0, yBot + 1, centerU - halfW + 1, x1, yTop - 1, centerU + halfW - 1);
  }

  stamp(centerU - halfW - 2, yBot - 2, 0, centerU + halfW + 2, yBot, 3, P.walnutMid);
  stamp(centerU - halfW - 2, yTop, 0, centerU + halfW + 2, yTop + 2, 3, P.walnutDark);
  stamp(centerU - halfW - 1, yTop + 3, 0, centerU + halfW + 1, yTop + 4, 2, P.roofDark);
  stamp(centerU - halfW - 1, yBot, 0, centerU - halfW, yTop, 2, P.walnutDark);
  stamp(centerU + halfW, yBot, 0, centerU + halfW + 1, yTop, 2, P.walnutDark);
  const yMid = Math.floor((yBot + yTop) * 0.5);
  stamp(centerU, yBot + 1, -1, centerU, yTop - 1, -1, P.walnutDark);
  stamp(centerU - halfW + 1, yMid, -1, centerU + halfW - 1, yMid, -1, P.walnutDark);

  if (shutters) {
    const shW = Math.max(4, Math.floor(halfW * 0.65));
    stamp(centerU - halfW - shW - 1, yBot + 1, 1, centerU - halfW - 2, yTop - 1, 2, P.shutterTeal);
    stamp(centerU + halfW + 2, yBot + 1, 1, centerU + halfW + shW + 1, yTop - 1, 2, P.shutterTeal);
    stamp(centerU - halfW - shW - 1, yBot + 3, 2, centerU - halfW - 2, yBot + 4, 3, P.ironDark, MAT_METAL);
    stamp(centerU + halfW + 2, yBot + 3, 2, centerU + halfW + shW + 1, yBot + 4, 3, P.ironDark, MAT_METAL);
  }

  if (brassBox) {
    stamp(centerU - halfW + 1, yBot - 4, 1, centerU + halfW - 1, yBot - 2, 3, P.walnutDark);
    stamp(centerU - halfW + 2, yBot - 2, 2, centerU + halfW - 2, yBot - 1, 3, P.brassGold, MAT_METAL);
  }

  if (!side) {
    panes.push({
      gx: centerU,
      gy: (yBot + yTop) * 0.5,
      gz: wallPos - dir * 1.5,
      rot: [0, dir > 0 ? 0 : Math.PI, 0],
      size: [+(((halfW * 2) - 2) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)],
      tint: 0xf4dca0,
    });
  } else {
    panes.push({
      gx: wallPos - dir * 1.5,
      gy: (yBot + yTop) * 0.5,
      gz: centerU,
      rot: [0, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [+(((halfW * 2) - 2) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)],
      tint: 0xf4dca0,
    });
  }
}

function addDiagonalBraceZ(g, x0, y0, x1, y1, z0, z1, col) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  if (steps <= 0) return;
  for (let i = 0; i <= steps; i += 2) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    g.box(x - 1, y - 1, z0, x + 1, y + 1, z1, col);
  }
}

function addDiagonalBraceX(g, x0, x1, y0, z0, y1, z1, col) {
  const steps = Math.max(Math.abs(z1 - z0), Math.abs(y1 - y0));
  if (steps <= 0) return;
  for (let i = 0; i <= steps; i += 2) {
    const t = i / steps;
    const z = Math.round(z0 + (z1 - z0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    g.box(x0, y - 1, z - 1, x1, y + 1, z + 1, col);
  }
}

function addDormerZ(g, panes, cx, zWall, zOut, yBase, wHalf, h, P) {
  const zFace = zWall + zOut * 6;
  const zBack = zWall - zOut * 16;
  const zMin = Math.min(zFace, zBack);
  const zMax = Math.max(zFace, zBack);

  g.box(cx - wHalf, yBase, zMin, cx - wHalf + 2, yBase + h, zMax, P.plasterBase);
  g.box(cx + wHalf - 2, yBase, zMin, cx + wHalf, yBase + h, zMax, P.plasterBase);
  g.box(cx - wHalf, yBase, zFace - zOut, cx + wHalf, yBase + h, zFace, P.plasterBase);
  g.box(cx - wHalf - 1, yBase, zFace - zOut, cx - wHalf + 1, yBase + h + 1, zFace + zOut, P.walnutDark);
  g.box(cx + wHalf - 1, yBase, zFace - zOut, cx + wHalf + 1, yBase + h + 1, zFace + zOut, P.walnutDark);
  g.box(cx - wHalf - 1, yBase + h - 1, zFace - zOut, cx + wHalf + 1, yBase + h + 1, zFace + zOut, P.walnutDark);

  g.clearBox(cx - wHalf + 3, yBase + 3, zMin, cx + wHalf - 3, yBase + h - 2, zFace + zOut);
  g.box(cx, yBase + 3, zFace - zOut, cx, yBase + h - 2, zFace - zOut, P.walnutDark);
  g.box(cx - wHalf + 3, yBase + Math.floor(h * 0.5), zFace - zOut, cx + wHalf - 3, yBase + Math.floor(h * 0.5), zFace - zOut, P.walnutDark);
  g.box(cx - wHalf - 1, yBase + 1, zFace, cx + wHalf + 1, yBase + 2, zFace + zOut * 2, P.walnutMid);

  const dRise = wHalf + 3;
  const zRoofMin = Math.min(zFace + zOut * 3, zBack);
  const zRoofMax = Math.max(zFace + zOut * 3, zBack);
  for (let dy = 0; dy <= dRise; dy += 1) {
    const span = Math.max(0, wHalf + 3 - dy);
    const y = yBase + h + dy;
    g.box(cx - span, y, zRoofMin, cx - span + 1, y, zRoofMax, P.roofTeal);
    g.box(cx + span - 1, y, zRoofMin, cx + span, y, zRoofMax, P.roofTeal);
    if (span > 2) {
      g.box(cx - span + 2, y, zFace - zOut, cx + span - 2, y, zFace, P.plasterBase);
    }
  }
  g.box(cx, yBase + h + dRise, zFace + zOut * 2, cx, yBase + h + dRise + 4, zFace + zOut * 2, P.brassGold, MAT_METAL);

  panes.push({
    gx: cx,
    gy: yBase + 3 + (h - 5) * 0.5,
    gz: zFace - zOut,
    rot: [0, zOut > 0 ? 0 : Math.PI, 0],
    size: [+(((wHalf * 2 - 6) * VS).toFixed(4)), +(((h - 5) * VS).toFixed(4))],
    tint: 0xf4dca0,
  });
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const P = createPalette(lodLevel);
  const g = grid(204, 182, 178, VS);

  const a = PLAN_A; // 28
  const b = PLAN_B; // 172
  const c = PLAN_C; // 24
  const d = PLAN_D; // 140
  const mid = PLAN_MID; // 100
  const zMid = Z_MID; // 82

  const panes = [];
  const clothRaw = [];

  const stampFront1 = wallFrame(g, 'front', d);
  const stampRear1 = wallFrame(g, 'rear', c);
  const stampLeft1 = wallFrame(g, 'left', a);
  const stampRight1 = wallFrame(g, 'right', b);

  // =========================================================================
  // 1. DEEP GROUNDED DRESSED-STONE PLINTH (y = 0..GRADE+11) -> minY = -1.0m
  // =========================================================================
  g.box(a - 4, 0, c - 4, b + 4, 6, d + 4, P.plinthDark);
  g.box(a - 2, 7, c - 2, b + 2, GRADE + 9, d + 2, P.plinthMid);
  g.box(a - 3, GRADE + 10, c - 3, b + 3, GRADE + 11, d + 3, P.stoneTrim);

  // Walkable 1F parquet tonewood showroom floor
  g.clearBox(a + 4, GRADE + 1, c + 4, b - 4, FLOOR2_Y - 1, d - 4);
  g.box(a + 4, GRADE - 1, c + 4, b - 4, GRADE, d - 4, P.parquetFloor);

  // =========================================================================
  // 2. GROUND FLOOR DRESSED-STONE WALLS & STEPPED BUTTRESSES
  // =========================================================================
  g.box(a, GRADE + 12, c, b, FLOOR2_Y - 3, c + 4, P.stoneMain);
  g.box(a, GRADE + 12, d - 4, b, FLOOR2_Y - 3, d, P.stoneMain);
  g.box(a, GRADE + 12, c, a + 4, FLOOR2_Y - 3, d, P.stoneMain);
  g.box(b - 4, GRADE + 12, c, b, FLOOR2_Y - 3, d, P.stoneMain);

  stampFront1(a - 1, GRADE + 13, 1, b + 1, GRADE + 14, 2, P.stoneTrim);
  stampRear1(a - 1, GRADE + 13, 1, b + 1, GRADE + 14, 2, P.stoneTrim);
  stampRight1(c - 1, GRADE + 13, 1, d + 1, GRADE + 14, 2, P.stoneTrim);
  stampLeft1(c - 1, GRADE + 13, 1, d + 1, GRADE + 14, 2, P.stoneTrim);

  const pierCfg = (center) => ({
    center,
    base: 0,
    spring: FLOOR2_Y - 4,
    half: 3,
    stone: P.stoneMain,
    trim: P.stoneTrim,
  });
  steppedPier(stampFront1, pierCfg(a + 2));
  steppedPier(stampFront1, pierCfg(b - 2));
  steppedPier(stampRear1, pierCfg(a + 2));
  steppedPier(stampRear1, pierCfg(mid - 38));
  steppedPier(stampRear1, pierCfg(mid + 38));
  steppedPier(stampRear1, pierCfg(b - 2));
  steppedPier(stampRight1, pierCfg(c + 2));
  steppedPier(stampRight1, pierCfg(zMid - 30));
  steppedPier(stampRight1, pierCfg(zMid + 30));
  steppedPier(stampRight1, pierCfg(d - 2));
  steppedPier(stampLeft1, pierCfg(c + 4));
  steppedPier(stampLeft1, pierCfg(d - 4));

  // =========================================================================
  // 3. JETTY BRESSUMMER & CARVED WALNUT CORBELS (y = FLOOR2_Y-7..FLOOR2_Y+1)
  // =========================================================================
  const jA = a;
  const jB = b + 3;
  const jC = c - 3;
  const jD = d + 3;
  g.box(jA - 1, FLOOR2_Y - 2, jC - 1, jB + 1, FLOOR2_Y + 1, jD + 1, P.walnutDark);
  g.clearBox(a + 4, FLOOR2_Y + 1, c + 4, b - 4, PLATE, d - 4);
  g.box(a + 4, FLOOR2_Y, c + 4, b - 4, FLOOR2_Y, d - 4, P.spruceGold);

  for (let x = a + 12; x <= b - 12; x += 16) {
    g.box(x - 1, FLOOR2_Y - 3, c + 4, x + 1, FLOOR2_Y - 1, d - 4, P.walnutDark);
  }
  for (let x = a + 6; x <= b - 4; x += 12) {
    stampFront1(x - 1, FLOOR2_Y - 8, 0, x + 1, FLOOR2_Y - 2, 2, P.walnutMid);
    stampFront1(x - 1, FLOOR2_Y - 5, 2, x + 1, FLOOR2_Y - 2, 4, P.walnutDark);
    stampRear1(x - 1, FLOOR2_Y - 8, 0, x + 1, FLOOR2_Y - 2, 2, P.walnutMid);
    stampRear1(x - 1, FLOOR2_Y - 5, 2, x + 1, FLOOR2_Y - 2, 4, P.walnutDark);
  }
  for (let z = c + 8; z <= d - 8; z += 12) {
    stampRight1(z - 1, FLOOR2_Y - 8, 0, z + 1, FLOOR2_Y - 2, 2, P.walnutMid);
    stampRight1(z - 1, FLOOR2_Y - 5, 2, z + 1, FLOOR2_Y - 2, 4, P.walnutDark);
  }
  for (const z of [c + 12, c + 24, d - 24, d - 12]) {
    stampLeft1(z - 1, FLOOR2_Y - 7, 0, z + 1, FLOOR2_Y - 2, 3, P.walnutDark);
  }

  // =========================================================================
  // 4. SECOND FLOOR HALF-TIMBERED ACOUSTIC AUDITION LOFT (y = 68..114)
  // =========================================================================
  g.box(jA, FLOOR2_Y + 2, jC, jB, PLATE, jC + 4, P.plasterBase);
  g.box(jA, FLOOR2_Y + 2, jD - 4, jB, PLATE, jD, P.plasterBase);
  g.box(jA, FLOOR2_Y + 2, jC, jA + 4, PLATE, jD, P.plasterBase);
  g.box(jB - 4, FLOOR2_Y + 2, jC, jB, PLATE, jD, P.plasterBase);

  const stampFront2 = wallFrame(g, 'front', jD);
  const stampRear2 = wallFrame(g, 'rear', jC);
  const stampRight2 = wallFrame(g, 'right', jB);
  const stampLeft2 = wallFrame(g, 'left', jA);

  for (let u = jA + 2; u <= jB - 2; u += 18) {
    stampFront2(u - 1, FLOOR2_Y + 2, 0, u + 1, PLATE, 2, P.walnutDark);
    stampRear2(u - 1, FLOOR2_Y + 2, 0, u + 1, PLATE, 2, P.walnutDark);
  }
  stampFront2(jB - 3, FLOOR2_Y + 2, 0, jB - 1, PLATE, 2, P.walnutDark);
  stampRear2(jB - 3, FLOOR2_Y + 2, 0, jB - 1, PLATE, 2, P.walnutDark);
  for (let u = jC + 2; u <= jD - 2; u += 18) {
    stampRight2(u - 1, FLOOR2_Y + 2, 0, u + 1, PLATE, 2, P.walnutDark);
    stampLeft2(u - 1, FLOOR2_Y + 2, 0, u + 1, PLATE, 2, P.walnutDark);
  }
  stampRight2(jD - 3, FLOOR2_Y + 2, 0, jD - 1, PLATE, 2, P.walnutDark);
  stampLeft2(jD - 3, FLOOR2_Y + 2, 0, jD - 1, PLATE, 2, P.walnutDark);

  const midRailY = FLOOR2_Y + 24;
  for (const ry of [FLOOR2_Y + 11, midRailY, PLATE - 3]) {
    stampFront2(jA, ry, 0, jB, ry + 2, 2, P.walnutDark);
    stampRear2(jA, ry, 0, jB, ry + 2, 2, P.walnutDark);
    stampRight2(jC, ry, 0, jD, ry + 2, 2, P.walnutDark);
    stampLeft2(jC, ry, 0, jD, ry + 2, 2, P.walnutDark);
  }

  addDiagonalBraceZ(g, jA + 4, FLOOR2_Y + 4, jA + 20, midRailY, jD, jD + 2, P.walnutDark);
  addDiagonalBraceZ(g, jB - 4, FLOOR2_Y + 4, jB - 20, midRailY, jD, jD + 2, P.walnutDark);
  addDiagonalBraceZ(g, jA + 4, FLOOR2_Y + 4, jA + 20, midRailY, jC - 2, jC, P.walnutDark);
  addDiagonalBraceZ(g, jB - 4, FLOOR2_Y + 4, jB - 20, midRailY, jC - 2, jC, P.walnutDark);
  addDiagonalBraceX(g, jB, jB + 2, FLOOR2_Y + 4, jC + 4, midRailY, jC + 20, P.walnutDark);
  addDiagonalBraceX(g, jB, jB + 2, FLOOR2_Y + 4, jD - 4, midRailY, jD - 20, P.walnutDark);
  addDiagonalBraceX(g, jA - 2, jA, FLOOR2_Y + 4, jC + 4, midRailY, jC + 20, P.walnutDark);
  addDiagonalBraceX(g, jA - 2, jA, FLOOR2_Y + 4, jD - 4, midRailY, jD - 20, P.walnutDark);

  g.box(jA - 2, PLATE - 2, jC - 2, jB + 2, PLATE + 1, jD + 2, P.walnutDark);
  g.clearBox(a + 4, PLATE - 2, c + 4, b - 4, PLATE + 1, d - 4);

  // =========================================================================
  // 5. VERDIGRIS-TEAL GABLE ROOF, FOUR DORMERS & GILDED LYRE FINIAL
  // =========================================================================
  const roofRise = 38;
  const halfRoofZ = Math.floor((jD - jC) * 0.5) + 8;
  for (let dy = 0; dy <= roofRise; dy += 1) {
    const zSpan = Math.max(1, Math.round(halfRoofZ * (1 - dy / roofRise)));
    const y = PLATE + dy;
    const zNorth = zMid - zSpan;
    const zSouth = zMid + zSpan;
    const roofCol = dy % 4 === 0 ? P.roofDark : P.roofTeal;
    g.box(jA - 7, y, zNorth, jB + 7, y, zNorth + 2, roofCol);
    g.box(jA - 7, y, zSouth - 2, jB + 7, y, zSouth, roofCol);

    if (zSpan > 4) {
      const gz0 = Math.max(jC, zNorth + 2);
      const gz1 = Math.min(jD, zSouth - 2);
      g.box(jA, y, gz0, jA + 4, y, gz1, P.plasterBase);
      g.box(jB - 4, y, gz0, jB, y, gz1, P.plasterBase);
      g.box(jA - 7, y, zNorth, jA - 5, y + 1, zNorth + 2, P.walnutDark);
      g.box(jA - 7, y, zSouth - 2, jA - 5, y + 1, zSouth, P.walnutDark);
      g.box(jB + 5, y, zNorth, jB + 7, y + 1, zNorth + 2, P.walnutDark);
      g.box(jB + 5, y, zSouth - 2, jB + 7, y + 1, zSouth, P.walnutDark);
    }
  }
  g.box(jA - 8, PLATE + roofRise, zMid - 2, jB + 8, PLATE + roofRise + 3, zMid + 2, P.walnutDark);
  g.box(jA - 7, PLATE + roofRise + 2, zMid - 1, jB + 7, PLATE + roofRise + 4, zMid + 1, P.brassGold, MAT_METAL);
  // Gilded brass lyre finial at east gable ridge peak
  g.box(jB + 6, PLATE + roofRise + 4, zMid, jB + 6, PLATE + roofRise + 11, zMid, P.brassGold, MAT_METAL);
  g.box(jB + 5, PLATE + roofRise + 7, zMid - 2, jB + 7, PLATE + roofRise + 10, zMid + 2, P.brassGold, MAT_METAL);

  for (const gx of [jA - 1, jB + 1]) {
    g.box(gx - 1, PLATE + 2, zMid - 2, gx + 1, PLATE + roofRise - 1, zMid + 2, P.walnutDark);
    addDiagonalBraceX(g, gx - 1, gx + 1, PLATE + 4, zMid, PLATE + 20, zMid - 18, P.walnutDark);
    addDiagonalBraceX(g, gx - 1, gx + 1, PLATE + 4, zMid, PLATE + 20, zMid + 18, P.walnutDark);
  }
  for (let x = jA - 4; x <= jB + 4; x += 8) {
    g.box(x, PLATE - 2, jD + 2, x + 1, PLATE, jD + 8, P.walnutDark);
    g.box(x, PLATE - 2, jC - 8, x + 1, PLATE, jC - 2, P.walnutDark);
  }
  // East gable acoustic rose-louvre medallion
  g.box(jB - 1, PLATE + 8, zMid - 6, jB + 2, PLATE + 20, zMid + 6, P.shutterTeal);
  g.box(jB, PLATE + 12, zMid - 2, jB + 2, PLATE + 16, zMid + 2, P.brassGold, MAT_METAL);

  addDormerZ(g, panes, mid - 34, jD - 6, 1, PLATE + 8, 10, 14, P);
  addDormerZ(g, panes, mid + 34, jD - 6, 1, PLATE + 8, 10, 14, P);
  addDormerZ(g, panes, mid - 34, jC + 6, -1, PLATE + 8, 10, 14, P);
  addDormerZ(g, panes, mid + 34, jC + 6, -1, PLATE + 8, 10, 14, P);

  // =========================================================================
  // 6. WEST-WING TONEWOOD-DRYING KILN & TRUE CONTINUOUS HOLLOW CHIMNEY FLUE
  // =========================================================================
  const chZ0 = zMid - 13;
  const chZ1 = zMid + 13;
  const chimneyTopY = 172;

  g.box(12, 0, chZ0 - 2, a + 4, GRADE + 10, chZ1 + 2, P.plinthDark);
  g.box(14, GRADE + 11, chZ0, a + 4, FLOOR2_Y - 2, chZ1, P.stoneMain);
  g.box(13, GRADE + 26, chZ0 - 1, a + 2, GRADE + 28, chZ1 + 1, P.stoneTrim);
  for (let s = 0; s < 5; s += 1) {
    g.box(14 + s, FLOOR2_Y - 2 + s * 2, chZ0 + s, a + 2, FLOOR2_Y + s * 2, chZ1 - s, P.stoneTrim);
  }
  g.box(18, FLOOR2_Y + 8, chZ0 + 5, a + 2, PLATE + 14, chZ1 - 5, P.stoneMain);
  g.box(17, FLOOR2_Y + 34, chZ0 + 4, a + 2, FLOOR2_Y + 36, chZ1 - 4, P.stoneTrim);
  g.box(20, PLATE + 15, chZ0 + 6, a + 1, chimneyTopY - 4, chZ1 - 6, P.stoneTrim);
  g.box(18, chimneyTopY - 4, chZ0 + 4, a + 3, chimneyTopY - 1, chZ1 - 4, P.stoneTrim);
  g.box(19, chimneyTopY, chZ0 + 5, a + 2, chimneyTopY + 1, chZ1 - 5, P.plinthMid);

  // TRUE CONTINUOUS HOLLOW FLUE SHAFT from 1F tonewood kiln firebox straight out chimney crown
  const flueX0 = 21;
  const flueX1 = 26;
  const flueZ0 = zMid - 3;
  const flueZ1 = zMid + 3;
  g.clearBox(flueX0, GRADE + 14, flueZ0, flueX1, chimneyTopY + 2, flueZ1);
  g.box(19, GRADE + 2, zMid - 7, 20, GRADE + 18, zMid + 7, P.chimneySoot);
  g.clearBox(21, GRADE + 2, zMid - 7, a + 5, GRADE + 20, zMid + 7);
  // 1F Brick Tonewood-Seasoning Kiln, Glowing Slow Embers & Copper Rib-Bending Steam Box
  g.box(a + 3, GRADE + 1, zMid - 10, a + 11, GRADE + 10, zMid + 10, P.kilnBrick);
  g.clearBox(a + 5, GRADE + 2, zMid - 4, a + 12, GRADE + 8, zMid + 4);
  g.box(22, GRADE + 2, zMid - 4, a + 7, GRADE + 4, zMid + 4, P.hearthEmber, MAT_LAMP);
  g.box(a + 4, GRADE + 11, zMid - 8, a + 10, GRADE + 16, zMid + 8, P.copperSteam, MAT_METAL);
  g.box(a + 3, GRADE + 21, zMid - 12, a + 8, GRADE + 24, zMid + 12, P.walnutDark);

  // =========================================================================
  // 7. FRONT PORTAL, 2F ACOUSTIC AUDITION BALCONY, VAULTED EAVE & GILDED LUTE SIGN
  // =========================================================================
  g.clearBox(mid - DOOR_HALF, GRADE + 1, d - 6, mid + DOOR_HALF - 1, GRADE + DOOR_H, d + 4);
  archRing(stampFront1, {
    center: mid,
    spring: GRADE + DOOR_H - 12,
    radius: DOOR_HALF,
    thickness: 4,
    depth: 4,
    stone: P.stoneTrim,
    joint: P.plinthMid,
    key: P.brassGold,
  });
  g.box(mid - DOOR_HALF - 2, GRADE + 1, d - 4, mid - DOOR_HALF - 1, GRADE + DOOR_H, d + 1, P.walnutDark);
  g.box(mid + DOOR_HALF, GRADE + 1, d - 4, mid + DOOR_HALF + 1, GRADE + DOOR_H, d + 1, P.walnutDark);
  g.box(mid - DOOR_HALF - 3, GRADE + DOOR_H, d - 4, mid + DOOR_HALF + 2, GRADE + DOOR_H + 3, d + 2, P.walnutDark);

  // Front stone entry terrace & steps + twin supporting columns for 2F acoustic balcony
  const balX0 = mid - 24;
  const balX1 = mid + 24;
  const balZ1 = jD + 16; // 159
  g.box(balX0 - 2, 0, d + 1, balX1 + 2, GRADE, balZ1 + 2, P.plinthMid);
  g.box(mid - 18, 0, balZ1 + 3, mid + 18, GRADE - 2, balZ1 + 6, P.stoneTrim);
  g.box(mid - 20, 0, balZ1 + 7, mid + 20, GRADE - 5, balZ1 + 10, P.stoneMain);

  for (const px of [balX0 + 2, balX1 - 2]) {
    g.box(px - 2, GRADE + 1, balZ1 - 2, px + 2, GRADE + 8, balZ1 + 2, P.stoneTrim);
    g.box(px - 1, GRADE + 9, balZ1 - 1, px + 1, FLOOR2_Y - 1, balZ1 + 1, P.walnutDark);
    addDiagonalBraceZ(g, px, FLOOR2_Y - 10, px + (px < mid ? 7 : -7), FLOOR2_Y - 2, balZ1 - 1, balZ1 + 1, P.walnutMid);
  }

  // 2F Wooden Acoustic Audition Balcony deck, turned balustrade & corner posts
  g.box(balX0, FLOOR2_Y - 2, jD, balX1, FLOOR2_Y + 1, balZ1 + 1, P.walnutDark);
  g.box(balX0 + 1, FLOOR2_Y + 1, jD + 1, balX1 - 1, FLOOR2_Y + 1, balZ1, P.spruceGold);
  // Turned balustrade rail around balcony (front & sides)
  g.box(balX0, FLOOR2_Y + 13, balZ1 - 1, balX1, FLOOR2_Y + 15, balZ1 + 1, P.walnutDark);
  g.box(balX0, FLOOR2_Y + 13, jD + 1, balX0 + 1, FLOOR2_Y + 15, balZ1, P.walnutDark);
  g.box(balX1 - 1, FLOOR2_Y + 13, jD + 1, balX1, FLOOR2_Y + 15, balZ1, P.walnutDark);
  for (let bx = balX0 + 4; bx <= balX1 - 4; bx += 4) {
    g.box(bx, FLOOR2_Y + 2, balZ1, bx + 1, FLOOR2_Y + 13, balZ1, P.spruceGold);
  }
  for (let bz = jD + 4; bz <= balZ1 - 3; bz += 4) {
    g.box(balX0, FLOOR2_Y + 2, bz, balX0 + 1, FLOOR2_Y + 13, bz, P.spruceGold);
    g.box(balX1 - 1, FLOOR2_Y + 2, bz, balX1, FLOOR2_Y + 13, bz, P.spruceGold);
  }
  // Slender balcony canopy columns supporting the Vaulted Resonance Canopy Eave (拱顶共振穹檐)
  for (const px of [balX0 + 1, balX1 - 1]) {
    g.box(px - 1, FLOOR2_Y + 15, balZ1 - 1, px + 1, PLATE - 2, balZ1 + 1, P.walnutDark);
  }
  // Barrel-vaulted acoustic resonance canopy over 2F audition balcony!
  const vaultR = 24;
  for (let dx = -vaultR; dx <= vaultR; dx += 1) {
    const vy = PLATE - 3 + Math.round(Math.sqrt(Math.max(0, vaultR * vaultR - dx * dx)) * 0.48);
    g.box(mid + dx, vy, jD, mid + dx, vy + 2, balZ1 + 3, Math.abs(dx) % 6 === 0 ? P.roofDark : P.roofTeal);
    // Warm spruce acoustic resonance coffered underside
    g.box(mid + dx, vy - 1, jD + 1, mid + dx, vy - 1, balZ1 + 1, P.spruceGold);
  }
  // Gilded brass lyre crest at center of vaulted resonance eave
  g.box(mid - 2, PLATE + 10, balZ1 + 2, mid + 2, PLATE + 14, balZ1 + 3, P.brassGold, MAT_METAL);

  // French tall arched balcony doors opening from 2F loft onto audition balcony
  g.clearBox(mid - 10, FLOOR2_Y + 2, jD - 5, mid + 10, FLOOR2_Y + 34, jD + 2);
  g.box(mid - 11, FLOOR2_Y + 2, jD - 2, mid - 10, FLOOR2_Y + 34, jD + 1, P.walnutDark);
  g.box(mid + 10, FLOOR2_Y + 2, jD - 2, mid + 11, FLOOR2_Y + 34, jD + 1, P.walnutDark);
  g.box(mid - 11, FLOOR2_Y + 34, jD - 2, mid + 11, FLOOR2_Y + 36, jD + 1, P.walnutDark);

  // Cantilevered Forged-Iron Gilded Lute Signboard on front-right balcony support column
  const signX = balX1 + 2;
  const signY = GRADE + 41;
  const signZ = balZ1;
  g.box(signX, signY, signZ, signX + 16, signY + 1, signZ, P.ironDark, MAT_METAL);
  g.box(signX, signY - 6, signZ, signX + 1, signY, signZ, P.ironDark, MAT_METAL);
  for (let i = 0; i <= 6; i += 1) {
    g.set(signX + i, signY - 6 + i, signZ, P.ironMid, MAT_METAL);
  }
  g.box(signX + 5, signY - 3, signZ, signX + 5, signY, signZ, P.ironMid, MAT_METAL);
  g.box(signX + 13, signY - 3, signZ, signX + 13, signY, signZ, P.ironMid, MAT_METAL);
  g.box(signX + 4, signY - 15, signZ - 1, signX + 14, signY - 4, signZ + 1, P.shutterTeal);
  g.box(signX + 3, signY - 16, signZ, signX + 15, signY - 15, signZ, P.ironDark, MAT_METAL);
  g.box(signX + 3, signY - 4, signZ, signX + 15, signY - 3, signZ, P.ironDark, MAT_METAL);
  // Sculpted gilded brass teardrop lute body + fret neck on signboard
  g.box(signX + 7, signY - 14, signZ - 1, signX + 11, signY - 10, signZ + 1, P.brassGold, MAT_METAL);
  g.box(signX + 8, signY - 10, signZ - 1, signX + 10, signY - 8, signZ + 1, P.brassGold, MAT_METAL);
  g.box(signX + 9, signY - 8, signZ - 1, signX + 9, signY - 5, signZ + 1, P.spruceGold);

  addWallLantern(g, mid - DOOR_HALF - 4, GRADE + 30, d + 1, 0, 1, P);
  addWallLantern(g, mid + DOOR_HALF + 4, GRADE + 30, d + 1, 0, 1, P);
  addWallLantern(g, balX0 + 2, GRADE + 34, balZ1 + 2, 0, 1, P);
  addWallLantern(g, balX1 - 2, GRADE + 34, balZ1 + 2, 0, 1, P);

  // Rear covered spruce tonewood seasoning rack lean-to
  g.box(mid - 16, 0, c - 9, mid + 16, GRADE, c - 1, P.plinthMid);
  for (let ly = 0; ly < 3; ly += 1) {
    g.box(mid - 14, GRADE + 2 + ly * 5, c - 7, mid + 14, GRADE + 4 + ly * 5, c - 2, P.spruceGold);
  }
  for (let dz = 0; dz <= 10; dz += 1) {
    const ry = GRADE + 33 + Math.round((10 - dz) * 0.45);
    g.box(mid - 16, ry, c - dz, mid + 16, ry + 1, c - dz, dz % 3 === 0 ? P.roofDark : P.roofTeal);
  }
  addWallLantern(g, mid + 16, GRADE + 26, c - 1, 0, -1, P);

  // =========================================================================
  // 8. BOW INSTRUMENT DISPLAY WINDOWS & UPPER TALL WINDOWS ON ALL FOUR FACADES
  // =========================================================================
  // South Front 1F bow display windows (lutes on left, concert harp on right) & 2F flanking windows
  addBowInstrumentWindow(g, 'front', d, a + 24, GRADE + 16, 12, 22, P, panes, 'lute');
  addBowInstrumentWindow(g, 'front', d, b - 24, GRADE + 16, 12, 22, P, panes, 'harp');
  addTallWindow(g, 'front', jD, a + 24, FLOOR2_Y + 14, 8, 18, P, panes);
  addTallWindow(g, 'front', jD, b - 24, FLOOR2_Y + 14, 8, 18, P, panes);

  // North Rear 1F & 2F tall windows
  addTallWindow(g, 'rear', c, a + 26, GRADE + 18, 8, 18, P, panes, { shutters: true, brassBox: false });
  addTallWindow(g, 'rear', c, b - 26, GRADE + 18, 8, 18, P, panes, { shutters: true, brassBox: false });
  addTallWindow(g, 'rear', jC, a + 26, FLOOR2_Y + 14, 8, 18, P, panes);
  addTallWindow(g, 'rear', jC, mid, FLOOR2_Y + 14, 8, 18, P, panes);
  addTallWindow(g, 'rear', jC, b - 26, FLOOR2_Y + 14, 8, 18, P, panes);

  // East Right 1F bow display window & 2F twin tall windows
  addBowInstrumentWindow(g, 'right', b, zMid, GRADE + 16, 12, 22, P, panes, 'lute');
  addTallWindow(g, 'right', jB, zMid - 26, FLOOR2_Y + 14, 8, 18, P, panes);
  addTallWindow(g, 'right', jB, zMid + 26, FLOOR2_Y + 14, 8, 18, P, panes);

  // West Left 1F & 2F windows flanking the tonewood-kiln chimney
  addTallWindow(g, 'left', a, c + 22, GRADE + 18, 6, 16, P, panes, { shutters: true, brassBox: false });
  addTallWindow(g, 'left', a, d - 22, GRADE + 18, 6, 16, P, panes, { shutters: true, brassBox: false });
  addTallWindow(g, 'left', jA, c + 22, FLOOR2_Y + 14, 6, 16, P, panes);
  addTallWindow(g, 'left', jA, d - 22, FLOOR2_Y + 14, 6, 16, P, panes);

  // =========================================================================
  // 9. WALKABLE 1F SHOWROOM, LUTHIER WORKBENCH, AUDITION DAIS & 17-TREAD STAIR
  // =========================================================================
  // Spruce acoustic wall paneling with hanging lutes along North wall
  g.box(a + 24, GRADE + 1, c + 5, mid + 24, GRADE + 38, c + 7, P.spruceGold);
  for (let lx = a + 32; lx <= mid + 16; lx += 14) {
    g.box(lx - 2, GRADE + 18, c + 8, lx + 2, GRADE + 25, c + 9, P.pearwood);
    g.box(lx, GRADE + 26, c + 8, lx, GRADE + 32, c + 9, P.walnutDark);
  }
  // Luthier's planing workbench tucked along north wall
  g.box(a + 28, GRADE + 1, c + 14, mid + 18, GRADE + 14, c + 20, P.walnutMid);
  g.box(a + 27, GRADE + 14, c + 13, mid + 19, GRADE + 15, c + 21, P.spruceGold);
  // Central low hollow spruce acoustic resonance audition dais (2 voxels high, non-blocking)
  g.box(mid - 16, GRADE + 1, zMid - 12, mid + 16, GRADE + 2, zMid + 12, P.spruceGold);

  // Solid 17-tread walnut staircase along East interior wall ascending South -> North
  const stairX0 = b - 22;
  const stairX1 = stairX0 + STAIR_WIDTH - 1;
  const stairStartZ = d - 26;
  const stairEndZ = stairStartZ - TREADS * STAIR_RUN;

  g.clearBox(stairX0 - 1, FLOOR2_Y - 1, Math.max(c + 6, stairEndZ - 8), stairX1 + 1, FLOOR2_Y + 18, stairStartZ - 10);

  for (let i = 0; i < TREADS; i += 1) {
    const ty = GRADE + 1 + i * STAIR_RISE;
    const tz1 = stairStartZ - i * STAIR_RUN;
    const tz0 = tz1 - STAIR_RUN + 1;
    g.box(stairX0, GRADE + 1, tz0, stairX1, ty + STAIR_RISE - 1, tz1, P.walnutMid);
    g.box(stairX0, ty + STAIR_RISE - 1, tz0, stairX1, ty + STAIR_RISE - 1, tz1, P.spruceGold);
    if (i % 4 === 0) {
      g.box(stairX0, ty + STAIR_RISE, tz0, stairX0 + 1, ty + STAIR_RISE + 12, tz0 + 1, P.walnutDark);
    }
  }
  g.box(stairX0 - 1, FLOOR2_Y + 12, Math.max(c + 6, stairEndZ - 8), stairX0, FLOOR2_Y + 14, stairStartZ - 10, P.walnutDark);
  for (let bz = Math.max(c + 8, stairEndZ - 6); bz <= stairStartZ - 12; bz += 6) {
    g.box(stairX0 - 1, FLOOR2_Y + 1, bz, stairX0, FLOOR2_Y + 12, bz, P.walnutMid);
  }

  // =========================================================================
  // 10. MUSICIAN GUILD BANNERS & STRIPED PORCH/BALCONY AWNINGS (clothParts)
  // =========================================================================
  clothRaw.push(
    { gx: a + 24, gy: GRADE + 40, gz: d + 5.5, size: [0.70, 0.46], tint: P.shutterTeal, amplitude: 0.045, phase: 0.2 },
    { gx: b - 24, gy: GRADE + 40, gz: d + 5.5, size: [0.70, 0.46], tint: P.awningCream, amplitude: 0.045, phase: 0.9 },
    { gx: mid, gy: FLOOR2_Y - 4, gz: balZ1 + 1.5, size: [0.70, 0.48], tint: P.crimsonVelvet, amplitude: 0.05, phase: 1.5 },
    { gx: a + 10, gy: FLOOR2_Y + 36, gz: jD + 2.5, size: [0.65, 1.55], tint: P.shutterTeal, amplitude: 0.075, phase: 0.5 },
    { gx: b - 10, gy: FLOOR2_Y + 36, gz: jD + 2.5, size: [0.65, 1.55], tint: P.brassGold, amplitude: 0.075, phase: 1.4 },
    { gx: jB + 2.5, gy: FLOOR2_Y + 34, gz: zMid, rot: [0, +(Math.PI * 0.5).toFixed(6), 0], size: [0.65, 1.45], tint: P.shutterTeal, amplitude: 0.07, phase: 2.2 },
  );

  // Clear solid backing voxels inside each window glass opening
  for (const p of panes) {
    const hw = Math.max(1, Math.ceil((p.size[0] * 0.45) / VS));
    const hh = Math.max(1, Math.ceil((p.size[1] * 0.45) / VS));
    const isSide = Math.abs(Math.sin(p.rot?.[1] || 0)) > 0.5;
    const gx = Math.round(p.gx);
    const gy = Math.round(p.gy);
    const gz = Math.round(p.gz);
    if (!isSide) g.clearBox(gx - hw, gy - hh, gz - 2, gx + hw, gy + hh, gz + 2);
    else g.clearBox(gx - 2, gy - hh, gz - hw, gx + 2, gy + hh, gz + hw);
  }
  // Anchor every clothPart top pin line with notched walnut & brass brackets
  for (const cp of clothRaw) {
    const ry = cp.rot?.[1] || 0;
    const isSide = Math.abs(Math.sin(ry)) > 0.5;
    const pinY = Math.round(cp.gy + (cp.size[1] * 0.5) / VS);
    for (const t of [-0.4, 0, 0.4]) {
      const off = (t * cp.size[0]) / VS;
      const px = Math.round(cp.gx + (isSide ? 0 : off));
      const pz = Math.round(cp.gz + (isSide ? off : 0));
      if (px >= 1 && px < g.dimX - 1 && pinY >= 1 && pinY < g.dimY - 1 && pz >= 1 && pz < g.dimZ - 1) {
        g.box(px - 1, pinY - 1, pz - 1, px + 1, pinY + 1, pz + 1, P.walnutDark);
        g.box(px, pinY, pz, px, pinY, pz, P.brassGold, MAT_METAL);
      }
    }
  }

  // Mandatory root grid inspection hook
  ctx.inspectGrid?.(g, 'root');

  const occ = (() => {
    let minX = g.dimX;
    let minY = g.dimY;
    let minZ = g.dimZ;
    let maxX = -1;
    let maxY = -1;
    let maxZ = -1;
    for (let y = 0; y < g.dimY; y += 1) {
      for (let z = 0; z < g.dimZ; z += 1) {
        for (let x = 0; x < g.dimX; x += 1) {
          if (g.get(x, y, z)) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
            if (z < minZ) minZ = z;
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
      cx: (minX + maxX + 1) * 0.5,
      cz: (minZ + maxZ + 1) * 0.5,
      span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    };
  })();

  const lx = (gx) => +(((gx - occ.cx) * VS).toFixed(4));
  const ly = (gy) => +(((gy - GRADE) * VS).toFixed(4));
  const lz = (gz) => +(((gz - occ.cz) * VS).toFixed(4));

  const rx0 = lx(a + 5);
  const rx1 = lx(b - 5);
  const rz0 = lz(c + 5);
  const rz1 = lz(d - 5);
  const roomX = +((rx0 + rx1) * 0.5).toFixed(4);
  const roomZ = +((rz0 + rz1) * 0.5).toFixed(4);
  const roomHx = +Math.max(1.5, (rx1 - rx0) * 0.5).toFixed(4);
  const roomHz = +Math.max(1.5, (rz1 - rz0) * 0.5).toFixed(4);

  const stairRect = Object.freeze({
    x: +((((stairX0 + stairX1) * 0.5 - occ.cx) * VS).toFixed(4)),
    z: +((((stairEndZ + stairStartZ) * 0.5 - occ.cz) * VS).toFixed(4)),
    hx: +((STAIR_WIDTH * 0.5 * VS).toFixed(4)),
    hz: +(((TREADS * STAIR_RUN * 0.5) * VS).toFixed(4)),
  });

  const doorFront = Object.freeze({
    x: lx(mid),
    z: lz(d - 1),
    hx: +(DOOR_HALF * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });

  const stairs = Object.freeze({
    type: 'straight_walnut_atelier_stair',
    x: stairX0,
    z: stairStartZ,
    width: STAIR_WIDTH,
    treads: TREADS,
    run: STAIR_RUN,
    rise: STAIR_RISE,
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'lute_showroom_and_workbench_1f',
        kind: 'premises_lute_atelier_ground',
        floorId: 0,
        floorY: 0,
        ceiling: UPPER_METERS,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([doorFront]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'acoustic_audition_loft_2f',
        kind: 'premises_lute_atelier_loft',
        floorId: 1,
        floorY: UPPER_METERS,
        ceiling: STORY2_METERS,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'front_audition_balcony_2f',
        kind: 'premises_lute_atelier_balcony',
        floorId: 1,
        floorY: UPPER_METERS,
        ceiling: STORY2_METERS,
        x: lx(mid),
        z: lz((jD + balZ1) * 0.5),
        hx: +(((balX1 - balX0) * 0.5 * VS).toFixed(4)),
        hz: +(((balZ1 - jD) * 0.5 * VS).toFixed(4)),
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([]),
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

  const glassPanes = Object.freeze(
    panes.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0x9fd4dc,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        ...(cp.rot ? { rotation: Object.freeze([...cp.rot]) } : {}),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.06,
        phase: cp.phase ?? +(idx * 0.67).toFixed(2),
      })
    )
  );

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    shellSpec,
    stairwell: stairs,
    chimneyFlue: Object.freeze({
      continuousHollowFlue: true,
      flueCenterX: lx((flueX0 + flueX1) * 0.5),
      flueCenterZ: lz(zMid),
      hearthFloorY: ly(GRADE + 2),
      chimneyCrownY: ly(chimneyTopY),
    }),
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: lx(mid), z: lz(zMid), tag: 'spruce_resonance_audition_dais', reservedOnly: true }),
      Object.freeze({ floor: 0, x: lx(a + 22), z: lz(zMid), tag: 'tonewood_kiln_bending_zone', reservedOnly: true }),
      Object.freeze({ floor: 1, x: lx(mid), z: lz(zMid), tag: 'acoustic_voicing_salon_zone', reservedOnly: true }),
    ]),
  });

  const h = finish(id, g, ctx, {
    interiorMeta: builtInteriorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
  });

  // Shift vertex buffers directly along Y so bufMinY aligns with bounds.min.y = ORIGIN_Y
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  h.groundOffsetY = 0;
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;
  h.kineticParts = kineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

export const kineticParts = [];

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'atelier_counter_threshold',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.2 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.9 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'lute_atelier_shop',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'atelier_station',
      kind: 'station',
      domain: 'craft',
      socket: 'atelier_counter_threshold',
      at: Object.freeze([0, 0, 3.2]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.75,9.88,9.82],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"lute_showroom_and_workbench_1f","floorId":0,"floorY":0,"ceiling":3.2,"kind":"workshop","x":0,"z":0,"hx":3.8,"hz":3.2}],"connectors":[],"targets":[{"id":"target_atelier_counter","kind":"craft","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"lute_showroom_and_workbench_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"lute_showroom_and_workbench_1f","floorId":0,"floorY":0,"ceiling":3.2,"kind":"workshop","x":-1.7345,"z":0,"hx":2.0655,"hz":3.2},{"roomId":"lute_showroom_and_workbench_1f_alcove","floorId":0,"floorY":0,"ceiling":3.2,"kind":"alcove","x":2.1905,"z":0,"hx":1.6095,"hz":3.2}],"connectors":[{"id":"door_alt_lute_showroom_and_workbench_1f_alcove","kind":"doorway","from":"lute_showroom_and_workbench_1f","to":"lute_showroom_and_workbench_1f_alcove","points":[[-0.4952,0,0],[1.2248,0,0]]}],"targets":[{"id":"target_atelier_counter","kind":"craft","at":[-1.7345,0,0]},{"id":"lute_showroom_and_workbench_1f_alcove_target","kind":"room","at":[2.1905,0,0]}],"parts":[{"id":"finish_trim","roomId":"lute_showroom_and_workbench_1f"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

const _ROOMKIT_FLOORS = Object.freeze([0]);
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
