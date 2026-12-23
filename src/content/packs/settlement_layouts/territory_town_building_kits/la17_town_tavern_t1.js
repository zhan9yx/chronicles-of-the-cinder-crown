/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la17_town_tavern_t1.js
 * Session 4 LA17 Seat 8 Dedicated Mastercraft Architecture Module:
 * `c7_town_tavern_t1` (Warm-Timber Country Tavern / 城镇酒馆一阶)
 *
 * Cozy two-story territory country tavern featuring a deep grounded fieldstone plinth with
 * stepped buttresses, a jettied half-timbered upper story supported on carved oak corbels,
 * a front rain-sheltered timber porch with striped awning cloth and a cantilevered forged-iron
 * ale tankard signboard, a monumental west-wall fieldstone fireplace with a true continuous
 * hollow flue rising cleanly through the roof ridge to an arched stone chimney crown, steep
 * clay-shingle gable roofs with four skylight dormers, deeply recessed warm-amber mullioned
 * windows with hinged shutters, tavern banners, and a walkable two-story interior with a
 * spacious 1F taproom hearth hall and solid 17-tread oak staircase to the 2F traveler corridor.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero baked water voxels, zero smooth Three.js primitives, zero fake emissive glass voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const qPaint = (kind, hex, step = 12) => {
  const fn = paint(kind, hex);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
};
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_tavern_t1';

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.0m grounded stone plinth -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PLAN_A = 28; // West wall (x = 12..27 reserved for stepped stone fireplace & chimney breast)
const PLAN_B = 168; // East wall (140 voxels = 8.75m wide country tavern)
const PLAN_C = 24; // North rear wall
const PLAN_D = 138; // South front wall (114 voxels = 7.125m deep country tavern)
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 98
const Z_MID = Math.floor((PLAN_C + PLAN_D) / 2); // 81

const TREADS = 17;
const STAIR_RISE = 3;
const STAIR_RUN = 4;
const STAIR_WIDTH = 16;
const FLOOR2_Y = GRADE + TREADS * STAIR_RISE - 1; // 66
const PLATE = 114;

const UPPER_METERS = +((TREADS * STAIR_RISE) * VS).toFixed(4); // 3.1875m
const STORY2_METERS = +((PLATE - FLOOR2_Y) * VS).toFixed(4); // 3.0m

const DOOR_HALF = 14; // 28 voxels = 1.75m clear front tavern portal width
const DOOR_H = 40; // 40 voxels = 2.5m clear front tavern portal height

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
  name: '城镇酒馆一阶',
  nameEn: 'Warm-Timber Country Tavern',
  buildingRole: 'territory_tavern_t1',
  upgradeLineId: 'town_tavern',
  tier: 1,
  isW01: true,
  isHouse: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: TREADS,
  origin: Object.freeze([10, 14]),
  span: Object.freeze([176, 174, 152]),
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
    'tavern_hearth_taproom_1f',
    'front_rain_porch_entry_1f',
    'traveller_guest_corridor_2f',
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

function stoneBand(baseA, baseB, bandH = 10, blockW = 24) {
  return (x, y, z) => {
    const row = Math.floor(y / bandH);
    const col = Math.floor((x + z + (row & 1) * Math.floor(blockW * 0.5)) / blockW);
    return ((row + col) & 1) === 0 ? baseA : baseB;
  };
}

function createPalette(lodLevel) {
  const coarse = lodLevel >= 1;
  return {
    // Grounded fieldstone & hearth chimney masonry
    plinthDark: 0x57524b,
    plinthMid: coarse ? 0x6f685f : qPaint('ashlar', 0x6f685f, 12),
    stoneMain: coarse ? 0x867e72 : qPaint('ashlar', 0x867e72, 12),
    stoneLight: 0x9e9587,
    stoneTrim: 0xb1a898,
    chimneySoot: 0x3b3733,

    // Warm cream plaster & aged half-timber oak
    plasterBase: coarse ? 0xe3d6bd : qPaint('plaster', 0xe3d6bd, 12),
    timberDark: 0x452d1d,
    timberMid: 0x66442a,
    timberLight: 0x875d3b,
    plankFloor: coarse ? 0x7c5737 : qPaint('timber', 0x7c5737, 12),

    // Clay shingle roof & shutters
    shingleBase: coarse ? 0x7d3b2b : qPaint('tile', 0x7d3b2b, 12),
    shingleDark: 0x5c281b,
    shingleLight: 0x944936,
    shutterGreen: 0x3b5941,
    shutterDark: 0x2a402e,
    flowerBox: 0x8f4c32,
    foliage: 0x4b7438,
    blossom: 0xd47d3e,

    // Forged iron, ale brass & warm lantern glow
    ironDark: 0x2c2f34,
    ironMid: 0x454a52,
    brassGold: 0xc29346,
    amberGlow: 0xffc668,
    hearthEmber: 0xe86b2c,

    // Tavern cloth accents
    clothCrimson: 0x98302a,
    clothCream: 0xe4d5b2,
    clothGold: 0xc89a42,
  };
}

function addWallLantern(g, x, y, z, dx, dz, P) {
  g.box(x, y, z, x + dx * 3, y + 1, z + dz * 3, P.ironDark, MAT_METAL);
  const lx = x + dx * 3;
  const lz = z + dz * 3;
  g.box(lx - 1, y - 4, lz - 1, lx + 1, y - 1, lz + 1, P.amberGlow, MAT_LAMP);
  g.box(lx - 1, y - 5, lz - 1, lx + 1, y - 5, lz + 1, P.ironDark, MAT_METAL);
}

function addOakBarrel(g, cx, y0, cz, P) {
  g.box(cx - 3, y0, cz - 3, cx + 3, y0 + 10, cz + 3, P.timberMid);
  g.box(cx - 4, y0 + 2, cz - 3, cx + 4, y0 + 8, cz + 3, P.timberLight);
  g.box(cx - 3, y0 + 2, cz - 4, cx + 3, y0 + 8, cz + 4, P.timberLight);
  g.box(cx - 4, y0 + 2, cz - 4, cx + 4, y0 + 2, cz + 4, P.ironDark, MAT_METAL);
  g.box(cx - 4, y0 + 8, cz - 4, cx + 4, y0 + 8, cz + 4, P.ironDark, MAT_METAL);
}

function addTavernWindow(g, face, wallPos, centerU, yBot, halfW, height, P, panes, opts = {}) {
  const { shutters = true, flowerBox = false, stoneSill = true } = opts;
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

  // Deeply projecting sill + corbel brackets + heavy timber lintel hood
  stamp(centerU - halfW - 2, yBot - 2, 0, centerU + halfW + 2, yBot, 3, stoneSill ? P.stoneTrim : P.timberMid);
  stamp(centerU - halfW - 1, yBot - 4, 0, centerU - halfW + 1, yBot - 2, 2, P.plinthMid);
  stamp(centerU + halfW - 1, yBot - 4, 0, centerU + halfW + 1, yBot - 2, 2, P.plinthMid);
  stamp(centerU - halfW - 2, yTop, 0, centerU + halfW + 2, yTop + 2, 3, P.timberDark);
  stamp(centerU - halfW - 1, yTop + 3, 0, centerU + halfW + 1, yTop + 4, 2, P.shingleDark);

  // Outer timber jambs & recessed mullion cross
  stamp(centerU - halfW - 1, yBot, 0, centerU - halfW, yTop, 2, P.timberDark);
  stamp(centerU + halfW, yBot, 0, centerU + halfW + 1, yTop, 2, P.timberDark);
  const yMid = Math.floor((yBot + yTop) * 0.5);
  stamp(centerU, yBot + 1, -1, centerU, yTop - 1, -1, P.timberDark);
  stamp(centerU - halfW + 1, yMid, -1, centerU + halfW - 1, yMid, -1, P.timberDark);

  // Projecting hinged forest-green tavern shutters with iron strap hinges
  if (shutters) {
    const shW = Math.max(4, Math.floor(halfW * 0.65));
    stamp(centerU - halfW - shW - 1, yBot + 1, 1, centerU - halfW - 2, yTop - 1, 2, P.shutterGreen);
    stamp(centerU + halfW + 2, yBot + 1, 1, centerU + halfW + shW + 1, yTop - 1, 2, P.shutterGreen);
    stamp(centerU - halfW - shW - 1, yBot + 3, 2, centerU - halfW - 2, yBot + 4, 3, P.ironDark, MAT_METAL);
    stamp(centerU - halfW - shW - 1, yTop - 4, 2, centerU - halfW - 2, yTop - 3, 3, P.ironDark, MAT_METAL);
    stamp(centerU + halfW + 2, yBot + 3, 2, centerU + halfW + shW + 1, yBot + 4, 3, P.ironDark, MAT_METAL);
    stamp(centerU + halfW + 2, yTop - 4, 2, centerU + halfW + shW + 1, yTop - 3, 3, P.ironDark, MAT_METAL);
  }

  // Cozy terracotta flower box under upper windows
  if (flowerBox) {
    stamp(centerU - halfW + 1, yBot - 4, 1, centerU + halfW - 1, yBot - 1, 4, P.flowerBox);
    stamp(centerU - halfW + 2, yBot - 1, 2, centerU + halfW - 2, yBot + 1, 4, P.foliage);
    stamp(centerU - halfW + 3, yBot + 1, 3, centerU - halfW + 5, yBot + 2, 4, P.blossom);
    stamp(centerU + halfW - 5, yBot + 1, 3, centerU + halfW - 3, yBot + 2, 4, P.clothCream);
  }

  if (!side) {
    panes.push({
      gx: centerU,
      gy: (yBot + yTop) * 0.5,
      gz: wallPos - dir * 1.5,
      rot: [0, dir > 0 ? 0 : Math.PI, 0],
      size: [+(((halfW * 2) - 2) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)],
      tint: 0xf0c97a,
    });
  } else {
    panes.push({
      gx: wallPos - dir * 1.5,
      gy: (yBot + yTop) * 0.5,
      gz: centerU,
      rot: [0, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [+(((halfW * 2) - 2) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)],
      tint: 0xf0c97a,
    });
  }
}

function addDiagonalBraceZ(g, x0, y0, x1, y1, z0, z1, color) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  if (steps <= 0) return;
  for (let i = 0; i <= steps; i += 2) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    g.box(x - 1, y - 1, z0, x + 1, y + 1, z1, color);
  }
}

function addDiagonalBraceX(g, x0, x1, y0, z0, y1, z1, color) {
  const steps = Math.max(Math.abs(z1 - z0), Math.abs(y1 - y0));
  if (steps <= 0) return;
  for (let i = 0; i <= steps; i += 2) {
    const t = i / steps;
    const z = Math.round(z0 + (z1 - z0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    g.box(x0, y - 1, z - 1, x1, y + 1, z + 1, color);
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
  g.box(cx - wHalf - 1, yBase, zFace - zOut, cx - wHalf + 1, yBase + h + 1, zFace + zOut, P.timberDark);
  g.box(cx + wHalf - 1, yBase, zFace - zOut, cx + wHalf + 1, yBase + h + 1, zFace + zOut, P.timberDark);
  g.box(cx - wHalf - 1, yBase + h - 1, zFace - zOut, cx + wHalf + 1, yBase + h + 1, zFace + zOut, P.timberDark);

  g.clearBox(cx - wHalf + 3, yBase + 3, zMin, cx + wHalf - 3, yBase + h - 2, zFace + zOut);
  g.box(cx, yBase + 3, zFace - zOut, cx, yBase + h - 2, zFace - zOut, P.timberDark);
  g.box(cx - wHalf + 3, yBase + Math.floor(h * 0.5), zFace - zOut, cx + wHalf - 3, yBase + Math.floor(h * 0.5), zFace - zOut, P.timberDark);
  g.box(cx - wHalf - 1, yBase + 1, zFace, cx + wHalf + 1, yBase + 2, zFace + zOut * 2, P.timberMid);

  const dRise = wHalf + 3;
  const zRoofMin = Math.min(zFace + zOut * 3, zBack);
  const zRoofMax = Math.max(zFace + zOut * 3, zBack);
  for (let dy = 0; dy <= dRise; dy += 1) {
    const span = Math.max(0, wHalf + 3 - dy);
    const y = yBase + h + dy;
    g.box(cx - span, y, zRoofMin, cx - span + 1, y, zRoofMax, P.shingleBase);
    g.box(cx + span - 1, y, zRoofMin, cx + span, y, zRoofMax, P.shingleBase);
    if (span > 2) {
      g.box(cx - span + 2, y, zFace - zOut, cx + span - 2, y, zFace, P.plasterBase);
    }
  }
  g.box(cx, yBase + h + dRise, zFace + zOut * 2, cx, yBase + h + dRise + 4, zFace + zOut * 2, P.ironDark, MAT_METAL);

  panes.push({
    gx: cx,
    gy: yBase + 3 + (h - 5) * 0.5,
    gz: zFace - zOut,
    rot: [0, zOut > 0 ? 0 : Math.PI, 0],
    size: [+(((wHalf * 2 - 6) * VS).toFixed(4)), +(((h - 5) * VS).toFixed(4))],
    tint: 0xf0c97a,
  });
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const P = createPalette(lodLevel);
  const g = grid(200, 182, 176, VS);

  const a = PLAN_A; // 28
  const b = PLAN_B; // 168
  const c = PLAN_C; // 24
  const d = PLAN_D; // 138
  const mid = PLAN_MID; // 98
  const zMid = Z_MID; // 81

  const panes = [];
  const clothRaw = [];

  const stampFront1 = wallFrame(g, 'front', d);
  const stampRear1 = wallFrame(g, 'rear', c);
  const stampLeft1 = wallFrame(g, 'left', a);
  const stampRight1 = wallFrame(g, 'right', b);

  // =========================================================================
  // 1. DEEP GROUNDED FIELDSTONE PLINTH (y = 0..GRADE+11) -> minY = -1.0m
  // =========================================================================
  g.box(a - 4, 0, c - 4, b + 4, 6, d + 4, P.plinthDark);
  g.box(a - 2, 7, c - 2, b + 2, GRADE + 9, d + 2, P.plinthMid);
  g.box(a - 3, GRADE + 10, c - 3, b + 3, GRADE + 11, d + 3, P.stoneTrim);

  // Clear walkable 1F interior hall & lay warm oak floorboards
  g.clearBox(a + 4, GRADE + 1, c + 4, b - 4, FLOOR2_Y - 1, d - 4);
  g.box(a + 4, GRADE - 1, c + 4, b - 4, GRADE, d - 4, P.plankFloor);

  // =========================================================================
  // 2. GROUND FLOOR FIELDSTONE WALLS & STEPPED BUTTRESSES (y = GRADE+12..63)
  // =========================================================================
  g.box(a, GRADE + 12, c, b, FLOOR2_Y - 3, c + 4, P.stoneMain);
  g.box(a, GRADE + 12, d - 4, b, FLOOR2_Y - 3, d, P.stoneMain);
  g.box(a, GRADE + 12, c, a + 4, FLOOR2_Y - 3, d, P.stoneMain);
  g.box(b - 4, GRADE + 12, c, b, FLOOR2_Y - 3, d, P.stoneMain);

  // Projecting stone belt-course stringer at mid-1F height on all 4 facades
  stampFront1(a - 1, GRADE + 14, 1, b + 1, GRADE + 15, 2, P.stoneTrim);
  stampRear1(a - 1, GRADE + 14, 1, b + 1, GRADE + 15, 2, P.stoneTrim);
  stampRight1(c - 1, GRADE + 14, 1, d + 1, GRADE + 15, 2, P.stoneTrim);
  stampLeft1(c - 1, GRADE + 14, 1, d + 1, GRADE + 15, 2, P.stoneTrim);

  // Stepped masonry buttresses on all four ground-floor facades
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
  steppedPier(stampRight1, pierCfg(zMid - 28));
  steppedPier(stampRight1, pierCfg(zMid + 28));
  steppedPier(stampRight1, pierCfg(d - 2));
  steppedPier(stampLeft1, pierCfg(c + 4));
  steppedPier(stampLeft1, pierCfg(d - 4));

  // =========================================================================
  // 3. JETTY BRESSUMMER BEAMS & CARVED OAK CORBELS (y = FLOOR2_Y-7..FLOOR2_Y+1)
  // =========================================================================
  const jA = a;
  const jB = b + 3;
  const jC = c - 3;
  const jD = d + 3;
  g.box(jA - 1, FLOOR2_Y - 2, jC - 1, jB + 1, FLOOR2_Y + 1, jD + 1, P.timberDark);
  g.clearBox(a + 4, FLOOR2_Y + 1, c + 4, b - 4, PLATE, d - 4);
  g.box(a + 4, FLOOR2_Y, c + 4, b - 4, FLOOR2_Y, d - 4, P.plankFloor);

  // Exposed 1F interior oak ceiling joists
  for (let x = a + 12; x <= b - 12; x += 16) {
    g.box(x - 1, FLOOR2_Y - 3, c + 4, x + 1, FLOOR2_Y - 1, d - 4, P.timberDark);
  }
  // Carved stepped oak corbels supporting jetty along Front, Rear, and East
  for (let x = a + 6; x <= b - 4; x += 12) {
    stampFront1(x - 1, FLOOR2_Y - 8, 0, x + 1, FLOOR2_Y - 2, 2, P.timberMid);
    stampFront1(x - 1, FLOOR2_Y - 5, 2, x + 1, FLOOR2_Y - 2, 4, P.timberDark);
    stampRear1(x - 1, FLOOR2_Y - 8, 0, x + 1, FLOOR2_Y - 2, 2, P.timberMid);
    stampRear1(x - 1, FLOOR2_Y - 5, 2, x + 1, FLOOR2_Y - 2, 4, P.timberDark);
  }
  for (let z = c + 8; z <= d - 8; z += 12) {
    stampRight1(z - 1, FLOOR2_Y - 8, 0, z + 1, FLOOR2_Y - 2, 2, P.timberMid);
    stampRight1(z - 1, FLOOR2_Y - 5, 2, z + 1, FLOOR2_Y - 2, 4, P.timberDark);
  }
  // West 2F timber cornice corbels flanking chimney
  for (const z of [c + 12, c + 24, d - 24, d - 12]) {
    stampLeft1(z - 1, FLOOR2_Y - 7, 0, z + 1, FLOOR2_Y - 2, 3, P.timberDark);
  }

  // =========================================================================
  // 4. SECOND FLOOR JETTIED HALF-TIMBERED WALLS (y = FLOOR2_Y+2..PLATE)
  // =========================================================================
  g.box(jA, FLOOR2_Y + 2, jC, jB, PLATE, jC + 4, P.plasterBase);
  g.box(jA, FLOOR2_Y + 2, jD - 4, jB, PLATE, jD, P.plasterBase);
  g.box(jA, FLOOR2_Y + 2, jC, jA + 4, PLATE, jD, P.plasterBase);
  g.box(jB - 4, FLOOR2_Y + 2, jC, jB, PLATE, jD, P.plasterBase);

  const stampFront2 = wallFrame(g, 'front', jD);
  const stampRear2 = wallFrame(g, 'rear', jC);
  const stampRight2 = wallFrame(g, 'right', jB);
  const stampLeft2 = wallFrame(g, 'left', jA);

  // Projecting half-timber vertical studs (d = 0..2) on all 4 upper facades
  for (let u = jA + 2; u <= jB - 2; u += 18) {
    stampFront2(u - 1, FLOOR2_Y + 2, 0, u + 1, PLATE, 2, P.timberDark);
    stampRear2(u - 1, FLOOR2_Y + 2, 0, u + 1, PLATE, 2, P.timberDark);
  }
  stampFront2(jB - 3, FLOOR2_Y + 2, 0, jB - 1, PLATE, 2, P.timberDark);
  stampRear2(jB - 3, FLOOR2_Y + 2, 0, jB - 1, PLATE, 2, P.timberDark);
  for (let u = jC + 2; u <= jD - 2; u += 18) {
    stampRight2(u - 1, FLOOR2_Y + 2, 0, u + 1, PLATE, 2, P.timberDark);
    stampLeft2(u - 1, FLOOR2_Y + 2, 0, u + 1, PLATE, 2, P.timberDark);
  }
  stampRight2(jD - 3, FLOOR2_Y + 2, 0, jD - 1, PLATE, 2, P.timberDark);
  stampLeft2(jD - 3, FLOOR2_Y + 2, 0, jD - 1, PLATE, 2, P.timberDark);

  // Mid-height & sill horizontal oak rails projecting +2 voxels on all 4 2F facades
  const midRailY = FLOOR2_Y + 24;
  for (const ry of [FLOOR2_Y + 11, midRailY, PLATE - 3]) {
    stampFront2(jA, ry, 0, jB, ry + 2, 2, P.timberDark);
    stampRear2(jA, ry, 0, jB, ry + 2, 2, P.timberDark);
    stampRight2(jC, ry, 0, jD, ry + 2, 2, P.timberDark);
    stampLeft2(jC, ry, 0, jD, ry + 2, 2, P.timberDark);
  }

  // Diagonal timber braces on front, rear, east & west 2F corner bays
  addDiagonalBraceZ(g, jA + 4, FLOOR2_Y + 4, jA + 20, midRailY, jD, jD + 2, P.timberDark);
  addDiagonalBraceZ(g, jB - 4, FLOOR2_Y + 4, jB - 20, midRailY, jD, jD + 2, P.timberDark);
  addDiagonalBraceZ(g, jA + 4, FLOOR2_Y + 4, jA + 20, midRailY, jC - 2, jC, P.timberDark);
  addDiagonalBraceZ(g, jB - 4, FLOOR2_Y + 4, jB - 20, midRailY, jC - 2, jC, P.timberDark);
  addDiagonalBraceX(g, jB, jB + 2, FLOOR2_Y + 4, jC + 4, midRailY, jC + 20, P.timberDark);
  addDiagonalBraceX(g, jB, jB + 2, FLOOR2_Y + 4, jD - 4, midRailY, jD - 20, P.timberDark);
  addDiagonalBraceX(g, jA - 2, jA, FLOOR2_Y + 4, jC + 4, midRailY, jC + 20, P.timberDark);
  addDiagonalBraceX(g, jA - 2, jA, FLOOR2_Y + 4, jD - 4, midRailY, jD - 20, P.timberDark);

  // Top wall-plate cornice beam
  g.box(jA - 2, PLATE - 2, jC - 2, jB + 2, PLATE + 1, jD + 2, P.timberDark);
  g.clearBox(a + 4, PLATE - 2, c + 4, b - 4, PLATE + 1, d - 4);

  // =========================================================================
  // 5. STEEP CLAY-SHINGLE GABLE ROOF & FOUR SKYLIGHT DORMERS
  // =========================================================================
  const roofRise = 38;
  const halfRoofZ = Math.floor((jD - jC) * 0.5) + 8;
  for (let dy = 0; dy <= roofRise; dy += 1) {
    const zSpan = Math.max(1, Math.round(halfRoofZ * (1 - dy / roofRise)));
    const y = PLATE + dy;
    const zNorth = zMid - zSpan;
    const zSouth = zMid + zSpan;
    const roofCol = dy % 4 === 0 ? P.shingleDark : P.shingleBase;
    g.box(jA - 7, y, zNorth, jB + 7, y, zNorth + 2, roofCol);
    g.box(jA - 7, y, zSouth - 2, jB + 7, y, zSouth, roofCol);

    if (zSpan > 4) {
      const gz0 = Math.max(jC, zNorth + 2);
      const gz1 = Math.min(jD, zSouth - 2);
      g.box(jA, y, gz0, jA + 4, y, gz1, P.plasterBase);
      g.box(jB - 4, y, gz0, jB, y, gz1, P.plasterBase);
      g.box(jA - 7, y, zNorth, jA - 5, y + 1, zNorth + 2, P.timberDark);
      g.box(jA - 7, y, zSouth - 2, jA - 5, y + 1, zSouth, P.timberDark);
      g.box(jB + 5, y, zNorth, jB + 7, y + 1, zNorth + 2, P.timberDark);
      g.box(jB + 5, y, zSouth - 2, jB + 7, y + 1, zSouth, P.timberDark);
    }
  }
  g.box(jA - 8, PLATE + roofRise, zMid - 2, jB + 8, PLATE + roofRise + 3, zMid + 2, P.timberDark);
  g.box(jA - 7, PLATE + roofRise + 2, zMid - 1, jB + 7, PLATE + roofRise + 4, zMid + 1, P.shingleDark);
  g.box(jB + 6, PLATE + roofRise + 4, zMid, jB + 6, PLATE + roofRise + 10, zMid, P.ironDark, MAT_METAL);
  g.box(jB + 5, PLATE + roofRise + 7, zMid - 1, jB + 7, PLATE + roofRise + 8, zMid + 1, P.brassGold, MAT_METAL);

  // Exposed oak king-post gable trusses on East & West gables
  for (const gx of [jA - 1, jB + 1]) {
    g.box(gx - 1, PLATE + 2, zMid - 2, gx + 1, PLATE + roofRise - 1, zMid + 2, P.timberDark);
    addDiagonalBraceX(g, gx - 1, gx + 1, PLATE + 4, zMid, PLATE + 20, zMid - 18, P.timberDark);
    addDiagonalBraceX(g, gx - 1, gx + 1, PLATE + 4, zMid, PLATE + 20, zMid + 18, P.timberDark);
  }
  // Exposed rafter tails under South & North eaves
  for (let x = jA - 4; x <= jB + 4; x += 8) {
    g.box(x, PLATE - 2, jD + 2, x + 1, PLATE, jD + 8, P.timberDark);
    g.box(x, PLATE - 2, jC - 8, x + 1, PLATE, jC - 2, P.timberDark);
  }
  // East gable hay/keg hoist beam + shuttered loft hatch
  g.box(jB, PLATE + 26, zMid - 1, jB + 12, PLATE + 28, zMid + 1, P.timberDark);
  g.box(jB + 10, PLATE + 20, zMid, jB + 10, PLATE + 26, zMid, P.ironDark, MAT_METAL);
  g.box(jB - 1, PLATE + 6, zMid - 7, jB + 2, PLATE + 20, zMid + 7, P.shutterGreen);
  g.box(jB - 1, PLATE + 5, zMid - 8, jB + 2, PLATE + 21, zMid - 7, P.timberDark);
  g.box(jB - 1, PLATE + 5, zMid + 7, jB + 2, PLATE + 21, zMid + 8, P.timberDark);

  // Four gabled skylight dormers (2 South front, 2 North rear)
  addDormerZ(g, panes, mid - 30, jD - 6, 1, PLATE + 8, 10, 14, P);
  addDormerZ(g, panes, mid + 30, jD - 6, 1, PLATE + 8, 10, 14, P);
  addDormerZ(g, panes, mid - 30, jC + 6, -1, PLATE + 8, 10, 14, P);
  addDormerZ(g, panes, mid + 30, jC + 6, -1, PLATE + 8, 10, 14, P);

  // =========================================================================
  // 6. MONUMENTAL WEST-WALL FIELDSTONE HEARTH & CONTINUOUS HOLLOW CHIMNEY FLUE
  // =========================================================================
  const chZ0 = zMid - 14;
  const chZ1 = zMid + 14;
  const chimneyTopY = 172;

  g.box(12, 0, chZ0 - 2, a + 4, GRADE + 10, chZ1 + 2, P.plinthDark);
  g.box(14, GRADE + 11, chZ0, a + 4, FLOOR2_Y - 2, chZ1, P.stoneMain);
  // Decorative stone weathering bands & stepped shoulders on chimney breast
  g.box(13, GRADE + 26, chZ0 - 1, a + 2, GRADE + 28, chZ1 + 1, P.stoneTrim);
  for (let s = 0; s < 5; s += 1) {
    g.box(14 + s, FLOOR2_Y - 2 + s * 2, chZ0 + s, a + 2, FLOOR2_Y + s * 2, chZ1 - s, P.stoneTrim);
  }
  g.box(18, FLOOR2_Y + 8, chZ0 + 5, a + 2, PLATE + 14, chZ1 - 5, P.stoneMain);
  g.box(17, FLOOR2_Y + 34, chZ0 + 4, a + 2, FLOOR2_Y + 36, chZ1 - 4, P.stoneTrim);
  g.box(20, PLATE + 15, chZ0 + 7, a + 1, chimneyTopY - 4, chZ1 - 7, P.stoneLight);
  g.box(18, chimneyTopY - 4, chZ0 + 5, a + 3, chimneyTopY - 1, chZ1 - 5, P.stoneTrim);
  g.box(19, chimneyTopY, chZ0 + 6, a + 2, chimneyTopY + 1, chZ1 - 6, P.plinthMid);

  // TRUE CONTINUOUS HOLLOW FLUE SHAFT from 1F firebox straight out the chimney crown
  const flueX0 = 22;
  const flueX1 = 27;
  const flueZ0 = zMid - 3;
  const flueZ1 = zMid + 3;
  g.clearBox(flueX0, GRADE + 14, flueZ0, flueX1, chimneyTopY + 2, flueZ1);
  g.box(20, GRADE + 2, zMid - 8, 21, GRADE + 18, zMid + 8, P.chimneySoot);
  g.clearBox(22, GRADE + 2, zMid - 8, a + 5, GRADE + 20, zMid + 8);
  g.box(a + 3, GRADE, zMid - 11, a + 10, GRADE + 1, zMid + 11, P.stoneTrim);
  g.box(a + 3, GRADE + 21, zMid - 12, a + 8, GRADE + 24, zMid + 12, P.timberDark);
  g.box(24, GRADE + 12, zMid - 7, 24, GRADE + 12, zMid + 7, P.ironDark, MAT_METAL);
  g.box(24, GRADE + 7, zMid - 2, 26, GRADE + 10, zMid + 2, P.ironDark, MAT_METAL);
  g.box(23, GRADE + 2, zMid - 4, 26, GRADE + 4, zMid + 4, P.hearthEmber, MAT_LAMP);

  // =========================================================================
  // 7. FRONT ENTRANCE PORTAL, COVERED RAIN-PORCH & IRON ALE MUG SIGNBOARD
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
    key: P.stoneLight,
  });
  g.box(mid - DOOR_HALF - 2, GRADE + 1, d - 4, mid - DOOR_HALF - 1, GRADE + DOOR_H, d + 1, P.timberDark);
  g.box(mid + DOOR_HALF, GRADE + 1, d - 4, mid + DOOR_HALF + 1, GRADE + DOOR_H, d + 1, P.timberDark);
  g.box(mid - DOOR_HALF - 3, GRADE + DOOR_H, d - 4, mid + DOOR_HALF + 2, GRADE + DOOR_H + 3, d + 2, P.timberDark);

  const pX0 = mid - 34;
  const pX1 = mid + 34;
  const pZ1 = d + 22;
  g.box(pX0 - 2, 0, d + 1, pX1 + 2, GRADE, pZ1 + 2, P.plinthMid);
  g.box(mid - 18, 0, pZ1 + 3, mid + 18, GRADE - 2, pZ1 + 6, P.stoneLight);
  g.box(mid - 20, 0, pZ1 + 7, mid + 20, GRADE - 5, pZ1 + 10, P.stoneMain);

  const porchPostsX = [pX0 + 2, mid - 17, mid + 17, pX1 - 2];
  for (const px of porchPostsX) {
    g.box(px - 2, GRADE + 1, pZ1 - 2, px + 2, GRADE + 8, pZ1 + 2, P.stoneTrim);
    g.box(px - 1, GRADE + 9, pZ1 - 1, px + 1, GRADE + 42, pZ1 + 1, P.timberDark);
    addDiagonalBraceZ(g, px, GRADE + 34, px + (px < mid ? 6 : -6), GRADE + 41, pZ1 - 1, pZ1 + 1, P.timberMid);
  }
  g.box(pX0, GRADE + 41, pZ1 - 2, pX1, GRADE + 44, pZ1 + 2, P.timberDark);
  g.box(pX0, GRADE + 15, pZ1 - 1, mid - 17, GRADE + 17, pZ1 + 1, P.timberMid);
  g.box(mid + 17, GRADE + 15, pZ1 - 1, pX1, GRADE + 17, pZ1 + 1, P.timberMid);
  for (let bx = pX0 + 6; bx <= mid - 22; bx += 5) {
    g.box(bx, GRADE + 1, pZ1, bx + 1, GRADE + 15, pZ1, P.timberLight);
  }
  for (let bx = mid + 22; bx <= pX1 - 6; bx += 5) {
    g.box(bx, GRADE + 1, pZ1, bx + 1, GRADE + 15, pZ1, P.timberLight);
  }

  // Sloping clay-shingle porch rain roof
  for (let dz = 0; dz <= 25; dz += 1) {
    const ry = GRADE + 42 + Math.round((25 - dz) * 0.42);
    g.box(pX0 - 3, ry, d + dz, pX1 + 3, ry + 1, d + dz, dz % 4 === 0 ? P.shingleDark : P.shingleBase);
  }
  addOakBarrel(g, pX0 + 8, GRADE + 1, d + 8, P);
  addOakBarrel(g, pX1 - 8, GRADE + 1, d + 8, P);
  g.box(pX1 - 14, GRADE + 4, d + 14, pX1 - 5, GRADE + 6, d + 18, P.timberLight);
  g.box(pX1 - 13, GRADE + 1, d + 15, pX1 - 12, GRADE + 4, d + 17, P.timberDark);
  g.box(pX1 - 7, GRADE + 1, d + 15, pX1 - 6, GRADE + 4, d + 17, P.timberDark);

  // Cantilevered Forged-Iron Ale Tankard (Mug) Signboard on front-right porch post
  const signX = pX1 + 2;
  const signY = GRADE + 41;
  const signZ = pZ1;
  g.box(signX, signY, signZ, signX + 14, signY + 1, signZ, P.ironDark, MAT_METAL);
  g.box(signX, signY - 6, signZ, signX + 1, signY, signZ, P.ironDark, MAT_METAL);
  for (let i = 0; i <= 6; i += 1) {
    g.set(signX + i, signY - 6 + i, signZ, P.ironMid, MAT_METAL);
  }
  g.box(signX + 5, signY - 3, signZ, signX + 5, signY, signZ, P.ironMid, MAT_METAL);
  g.box(signX + 11, signY - 3, signZ, signX + 11, signY, signZ, P.ironMid, MAT_METAL);
  g.box(signX + 4, signY - 14, signZ - 1, signX + 12, signY - 4, signZ + 1, P.timberDark);
  g.box(signX + 3, signY - 15, signZ, signX + 13, signY - 14, signZ, P.ironDark, MAT_METAL);
  g.box(signX + 3, signY - 4, signZ, signX + 13, signY - 3, signZ, P.ironDark, MAT_METAL);
  g.box(signX + 6, signY - 12, signZ - 1, signX + 9, signY - 7, signZ + 1, P.brassGold, MAT_METAL);
  g.box(signX + 6, signY - 6, signZ - 1, signX + 9, signY - 5, signZ + 1, P.clothCream);
  g.box(signX + 10, signY - 11, signZ, signX + 11, signY - 8, signZ, P.brassGold, MAT_METAL);

  addWallLantern(g, mid - DOOR_HALF - 4, GRADE + 30, d + 1, 0, 1, P);
  addWallLantern(g, mid + DOOR_HALF + 4, GRADE + 30, d + 1, 0, 1, P);
  addWallLantern(g, mid - 17, GRADE + 35, pZ1 + 2, 0, 1, P);
  addWallLantern(g, mid + 17, GRADE + 35, pZ1 + 2, 0, 1, P);

  // =========================================================================
  // 8. REAR COURTYARD SERVICE HOOD, WOODPILE SHELTER & EAST BARREL ALCOVE
  // =========================================================================
  g.box(mid - 14, 0, c - 10, mid + 14, GRADE, c - 1, P.plinthMid);
  g.box(mid - 12, GRADE + 1, c - 9, mid - 10, GRADE + 34, c - 7, P.timberDark);
  g.box(mid + 10, GRADE + 1, c - 9, mid + 12, GRADE + 34, c - 7, P.timberDark);
  for (let dz = 0; dz <= 12; dz += 1) {
    const ry = GRADE + 33 + Math.round((12 - dz) * 0.45);
    g.box(mid - 14, ry, c - dz, mid + 14, ry + 1, c - dz, dz % 3 === 0 ? P.shingleDark : P.shingleBase);
  }
  for (let ly = 0; ly < 4; ly += 1) {
    for (let lx = a + 10; lx <= a + 28; lx += 3) {
      g.box(lx, GRADE + 1 + ly * 3, c - 7, lx + 2, GRADE + 3 + ly * 3, c - 2, P.timberLight);
    }
  }
  addWallLantern(g, mid + 13, GRADE + 26, c - 1, 0, -1, P);

  g.box(b + 1, 0, zMid - 18, b + 10, GRADE, zMid + 18, P.plinthMid);
  g.box(b + 8, GRADE + 1, zMid - 16, b + 9, GRADE + 34, zMid - 15, P.timberDark);
  g.box(b + 8, GRADE + 1, zMid + 15, b + 9, GRADE + 34, zMid + 16, P.timberDark);
  for (let dx = 0; dx <= 11; dx += 1) {
    const ry = GRADE + 33 + Math.round((11 - dx) * 0.45);
    g.box(b + dx, ry, zMid - 19, b + dx, ry + 1, zMid + 19, dx % 3 === 0 ? P.shingleDark : P.shingleBase);
  }
  addOakBarrel(g, b + 5, GRADE + 1, zMid - 9, P);
  addOakBarrel(g, b + 5, GRADE + 1, zMid + 9, P);

  // =========================================================================
  // 9. RECESSED WARM-AMBER MULLIONED WINDOWS ON ALL FOUR FACADES
  // =========================================================================
  // South Front 1F & 2F
  addTavernWindow(g, 'front', d, a + 22, GRADE + 18, 8, 18, P, panes, { shutters: true, flowerBox: false, stoneSill: true });
  addTavernWindow(g, 'front', d, b - 22, GRADE + 18, 8, 18, P, panes, { shutters: true, flowerBox: false, stoneSill: true });
  addTavernWindow(g, 'front', jD, a + 24, FLOOR2_Y + 14, 8, 18, P, panes, { shutters: true, flowerBox: true, stoneSill: false });
  addTavernWindow(g, 'front', jD, mid, FLOOR2_Y + 14, 9, 18, P, panes, { shutters: true, flowerBox: true, stoneSill: false });
  addTavernWindow(g, 'front', jD, b - 24, FLOOR2_Y + 14, 8, 18, P, panes, { shutters: true, flowerBox: true, stoneSill: false });

  // North Rear 1F & 2F
  addTavernWindow(g, 'rear', c, a + 24, GRADE + 18, 8, 18, P, panes, { shutters: true, flowerBox: false, stoneSill: true });
  addTavernWindow(g, 'rear', c, b - 24, GRADE + 18, 8, 18, P, panes, { shutters: true, flowerBox: false, stoneSill: true });
  addTavernWindow(g, 'rear', jC, a + 24, FLOOR2_Y + 14, 8, 18, P, panes, { shutters: true, flowerBox: true, stoneSill: false });
  addTavernWindow(g, 'rear', jC, mid, FLOOR2_Y + 14, 8, 18, P, panes, { shutters: true, flowerBox: false, stoneSill: false });
  addTavernWindow(g, 'rear', jC, b - 24, FLOOR2_Y + 14, 8, 18, P, panes, { shutters: true, flowerBox: true, stoneSill: false });

  // East Right 1F & 2F
  addTavernWindow(g, 'right', b, zMid, GRADE + 18, 8, 16, P, panes, { shutters: false, flowerBox: false, stoneSill: true });
  addTavernWindow(g, 'right', jB, zMid - 24, FLOOR2_Y + 14, 8, 18, P, panes, { shutters: true, flowerBox: true, stoneSill: false });
  addTavernWindow(g, 'right', jB, zMid + 24, FLOOR2_Y + 14, 8, 18, P, panes, { shutters: true, flowerBox: true, stoneSill: false });

  // West Left 1F & 2F (flanking monumental stone fireplace & chimney stack)
  addTavernWindow(g, 'left', a, c + 22, GRADE + 18, 6, 16, P, panes, { shutters: true, flowerBox: false, stoneSill: true });
  addTavernWindow(g, 'left', a, d - 22, GRADE + 18, 6, 16, P, panes, { shutters: true, flowerBox: false, stoneSill: true });
  addTavernWindow(g, 'left', jA, c + 22, FLOOR2_Y + 14, 6, 16, P, panes, { shutters: true, flowerBox: true, stoneSill: false });
  addTavernWindow(g, 'left', jA, d - 22, FLOOR2_Y + 14, 6, 16, P, panes, { shutters: true, flowerBox: true, stoneSill: false });

  // =========================================================================
  // 10. WALKABLE 1F TAPROOM, OAK ALE BAR & SOLID 17-TREAD OAK STAIRCASE
  // =========================================================================
  g.box(a + 16, GRADE + 1, c + 16, a + 54, GRADE + 16, c + 20, P.timberMid);
  g.box(a + 15, GRADE + 16, c + 15, a + 55, GRADE + 17, c + 21, P.timberLight);
  addOakBarrel(g, a + 22, GRADE + 1, c + 9, P);
  addOakBarrel(g, a + 36, GRADE + 1, c + 9, P);

  const stairX0 = b - 22;
  const stairX1 = stairX0 + STAIR_WIDTH - 1;
  const stairStartZ = d - 26;
  const stairEndZ = stairStartZ - TREADS * STAIR_RUN;

  g.clearBox(stairX0 - 1, FLOOR2_Y - 1, Math.max(c + 6, stairEndZ - 8), stairX1 + 1, FLOOR2_Y + 18, stairStartZ - 10);

  for (let i = 0; i < TREADS; i += 1) {
    const ty = GRADE + 1 + i * STAIR_RISE;
    const tz1 = stairStartZ - i * STAIR_RUN;
    const tz0 = tz1 - STAIR_RUN + 1;
    g.box(stairX0, GRADE + 1, tz0, stairX1, ty + STAIR_RISE - 1, tz1, P.timberMid);
    g.box(stairX0, ty + STAIR_RISE - 1, tz0, stairX1, ty + STAIR_RISE - 1, tz1, P.timberLight);
    if (i % 4 === 0) {
      g.box(stairX0, ty + STAIR_RISE, tz0, stairX0 + 1, ty + STAIR_RISE + 12, tz0 + 1, P.timberDark);
    }
  }
  g.box(stairX0 - 1, FLOOR2_Y + 12, Math.max(c + 6, stairEndZ - 8), stairX0, FLOOR2_Y + 14, stairStartZ - 10, P.timberDark);
  for (let bz = Math.max(c + 8, stairEndZ - 6); bz <= stairStartZ - 12; bz += 6) {
    g.box(stairX0 - 1, FLOOR2_Y + 1, bz, stairX0, FLOOR2_Y + 12, bz, P.timberMid);
  }

  // 2F Guestroom Corridor Partition Archway
  g.box(mid - 20, FLOOR2_Y + 1, c + 4, mid - 18, PLATE - 2, zMid - 14, P.timberMid);
  g.box(mid - 20, FLOOR2_Y + 1, zMid + 14, mid - 18, PLATE - 2, d - 4, P.timberMid);
  g.box(mid - 20, FLOOR2_Y + 34, zMid - 14, mid - 18, PLATE - 2, zMid + 14, P.timberDark);

  // =========================================================================
  // 11. TAVERN BANNERS & STRIPED PORCH AWNING CLOTH PARTS
  // =========================================================================
  clothRaw.push(
    { gx: mid - 25.5, gy: GRADE + 38.5, gz: pZ1 + 2.5, size: [0.70, 0.55], tint: P.clothCrimson, amplitude: 0.045, phase: 0.2 },
    { gx: mid + 25.5, gy: GRADE + 38.5, gz: pZ1 + 2.5, size: [0.70, 0.55], tint: P.clothCrimson, amplitude: 0.045, phase: 0.9 },
    { gx: a + 10, gy: FLOOR2_Y + 36, gz: jD + 2.5, size: [0.65, 1.55], tint: P.clothGold, amplitude: 0.075, phase: 0.45 },
    { gx: b - 10, gy: FLOOR2_Y + 36, gz: jD + 2.5, size: [0.65, 1.55], tint: P.clothCrimson, amplitude: 0.075, phase: 1.35 },
    { gx: jB + 2.5, gy: FLOOR2_Y + 34, gz: zMid, rot: [0, +(Math.PI * 0.5).toFixed(6), 0], size: [0.65, 1.45], tint: P.clothGold, amplitude: 0.07, phase: 2.0 },
    { gx: mid, gy: FLOOR2_Y + 34, gz: jC - 2.5, size: [0.65, 1.4], tint: P.clothCrimson, amplitude: 0.07, phase: 2.7 },
  );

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
    type: 'straight_oak_tavern_stair',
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
        id: 'tavern_hearth_taproom_1f',
        kind: 'territory_tavern_t1_taproom',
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
        id: 'traveller_guest_corridor_2f',
        kind: 'territory_tavern_t1_guestrooms',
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
        tint: p.tint ?? 0xf0c97a,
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
        phase: cp.phase ?? +(idx * 0.71).toFixed(2),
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
      Object.freeze({ floor: 0, x: lx(a + 35), z: lz(c + 24), tag: 'tavern_ale_bar_zone', reservedOnly: true }),
      Object.freeze({ floor: 0, x: lx(mid), z: lz(zMid + 8), tag: 'taproom_dining_tables_zone', reservedOnly: true }),
      Object.freeze({ floor: 1, x: lx(a + 32), z: lz(zMid), tag: 'west_traveller_bunk_zone', reservedOnly: true }),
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
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.kineticParts = kineticParts;
  h.roomKit = roomKit;
  return h;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_tavern_t1_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.9 }) }),
  }),
  Object.freeze({
    id: 'sock_tavern_t1_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.7 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 0.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.1 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  functionalSlotType: 'workbench_anvil',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'town_tavern_t1_station',
      kind: 'station',
      domain: 'tavern_hearth',
      socket: 'sock_tavern_t1_station',
      at: Object.freeze([0, 0.9, 0.9]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.5,9,9],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"tavern_common_hall_1f","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.6,"hz":2.8,"floorY":0,"ceiling":3.5}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"tavern_common_hall_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"tavern_common_hall_1f","floorId":0,"kind":"hall","x":-1.6465,"z":0,"hx":1.9535,"hz":2.8,"floorY":0,"ceiling":3.5},{"roomId":"tavern_common_hall_1f_alcove","floorId":0,"floorY":0,"ceiling":3.5,"kind":"alcove","x":2.0785,"z":0,"hx":1.5215,"hz":2.8}],"connectors":[{"id":"door_alt_tavern_common_hall_1f_alcove","kind":"doorway","from":"tavern_common_hall_1f","to":"tavern_common_hall_1f_alcove","points":[[-0.4744,0,0],[1.1656,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.6465,0,0]},{"id":"tavern_common_hall_1f_alcove_target","kind":"room","at":[2.0785,0,0]}],"parts":[{"id":"finish_trim","roomId":"tavern_common_hall_1f"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
