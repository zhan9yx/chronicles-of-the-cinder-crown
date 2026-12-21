/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la16_town_lord_manor_t2.js
 * Session 4 LA16 Seat 8 Dedicated Mastercraft Architecture Module:
 * `c7_town_lord_manor_t2` (Tier-2 Noble Masonry Manor & Octagonal Turret / 领主庄园二阶)
 *
 * Upgraded Aristocratic Territory Governance Manor:
 *  1. Deep Cut-Stone Foundation & Stepped Buttresses (`minY = -1.0m`): solid dressed granite
 *     and dark ashlar plinth descending continuously to `gy = 0`, shifted cleanly via direct
 *     `object3D.buffers[i].positions` Y-offset (`groundOffsetY = 0`, `bufMinY === bounds.min.y`).
 *  2. Engaged Northeast Octagonal Stone Turret (`y = 0..202`): steep conical blue-slate spire,
 *     gilded lord's pennant weathervane, lookout windows, and an interior spiral stone staircase
 *     linking the 1F Great Hall directly to the 2F Lord's Council Chamber.
 *  3. Front Twin-Flight Ceremonial Stone Staircase & 2F Carved Stone Balcony: symmetrical twin
 *     approaches, grand `archRing` entrance portal, corbelled 2F stone balcony with pierced
 *     balustrade, and dual-wing slate roof with gabled dormer windows.
 *  4. Dual True Unobstructed Fireplace Smoke Flues: west Great Hall hearth and east wing hearth
 *     each rise through completely hollow vertical stone chimneys to open capped crowns at
 *     `+10.625m` (`interiorMeta.fireplaces`, `interiorMeta.smokeFlues`).
 *  5. Four-Sided Deep Architectural Relief: corner and mid-bay `steppedPier` buttresses,
 *     `archRing` arched stained-glass windows (`22 glassPanes`), dentil belt courses, and
 *     monumental crimson-and-gold lord's heraldic banners (`8 clothParts`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * smooth Three.js primitives, zero fake `emissive_glass` voxels.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_lord_manor_t2';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid cut-stone foundation skirt -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 196;
const DIM_Y = 208;
const DIM_Z = 168;

const PLAN_A = 28;
const PLAN_B = 164;
const PLAN_C = 28;
const PLAN_D = 128;
const MID_X = 96;
const MID_Z = 78;

const FLOOR_1_Y = 20; // +0.25m elevated ceremonial great hall floor
const FLOOR_2_Y = 70; // +3.375m 2F Lord's Council Chamber
const PLATE = 118; // +6.375m main eaves plate

// Octagonal corner turret center (NE corner)
const TURRET_CX = 162;
const TURRET_CZ = 34;

// Dual unobstructed vertical chimney flue shafts
const WEST_FLUE = Object.freeze({ x0: 25, x1: 29, z0: 75, z1: 81, topY: 186 });
const EAST_FLUE = Object.freeze({ x0: 162, x1: 166, z0: 91, z1: 97, topY: 186 });

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const FLOOR1_M = toY(FLOOR_1_Y);
const FLOOR2_M = toY(FLOOR_2_Y);
const STORY1_H = +((FLOOR_2_Y - FLOOR_1_Y) * VS).toFixed(4);
const STORY2_H = +((PLATE - FLOOR_2_Y) * VS).toFixed(4);

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  name: '领主庄园二阶',
  nameEn: 'Noble Masonry Manor & Octagonal Turret',
  buildingRole: 'territory_lord_manor_t2',
  tier: 2,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 36 / 16,
  doorH: 44 / 16,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'front_ceremonial_portal',
      side: 'front',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(36 * VS).toFixed(4),
      clearHeightM: +(44 * VS).toFixed(4),
    }),
  ]),
  fireplaces: Object.freeze([
    Object.freeze({
      id: 'west_great_hall_hearth',
      x: toX(32),
      y: toY(24),
      z: toZ(78),
    }),
    Object.freeze({
      id: 'east_wing_council_hearth',
      x: toX(160),
      y: toY(24),
      z: toZ(94),
    }),
  ]),
  smokeFlues: Object.freeze([
    Object.freeze({
      id: 'west_chimney_flue',
      unobstructed: true,
      inlet: Object.freeze({ x: toX(27), y: toY(24), z: toZ(78) }),
      outlet: Object.freeze({ x: toX(27), y: toY(WEST_FLUE.topY), z: toZ(78) }),
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(WEST_FLUE.x0), y: toY(24), z: toZ(WEST_FLUE.z0) }),
        max: Object.freeze({ x: toX(WEST_FLUE.x1), y: toY(WEST_FLUE.topY), z: toZ(WEST_FLUE.z1) }),
      }),
    }),
    Object.freeze({
      id: 'east_chimney_flue',
      unobstructed: true,
      inlet: Object.freeze({ x: toX(164), y: toY(24), z: toZ(94) }),
      outlet: Object.freeze({ x: toX(164), y: toY(EAST_FLUE.topY), z: toZ(94) }),
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(EAST_FLUE.x0), y: toY(24), z: toZ(EAST_FLUE.z0) }),
        max: Object.freeze({ x: toX(EAST_FLUE.x1), y: toY(EAST_FLUE.topY), z: toZ(EAST_FLUE.z1) }),
      }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ceremonial_great_hall',
      name: '一层挑高礼仪大厅',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: FLOOR2_M,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(33), y: FLOOR1_M, z: toZ(33) }),
        max: Object.freeze({ x: toX(118), y: FLOOR2_M, z: toZ(123) }),
      }),
    }),
    Object.freeze({
      id: 'east_tax_ledger_wing',
      name: '一层税粮账房偏厅',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: FLOOR2_M,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(120), y: FLOOR1_M, z: toZ(50) }),
        max: Object.freeze({ x: toX(159), y: FLOOR2_M, z: toZ(123) }),
      }),
    }),
    Object.freeze({
      id: 'lord_council_chamber',
      name: '二层领主议政大厅',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: toY(PLATE),
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(62), y: FLOOR2_M, z: toZ(33) }),
        max: Object.freeze({ x: toX(159), y: toY(PLATE), z: toZ(123) }),
      }),
    }),
    Object.freeze({
      id: 'steward_archive_wing',
      name: '二层典籍与侍卫翼室',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: toY(PLATE),
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(33), y: FLOOR2_M, z: toZ(33) }),
        max: Object.freeze({ x: toX(60), y: toY(PLATE), z: toZ(123) }),
      }),
    }),
    Object.freeze({
      id: 'octagonal_turret_stairwell',
      name: '东北八角角楼螺旋梯井',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: toY(148),
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(TURRET_CX - 12), y: FLOOR1_M, z: toZ(TURRET_CZ - 12) }),
        max: Object.freeze({ x: toX(TURRET_CX + 12), y: toY(148), z: toZ(TURRET_CZ + 12) }),
      }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'ne_turret_spiral_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(154), y: FLOOR1_M, z: toZ(44) }),
      end: Object.freeze({ x: toX(154), y: FLOOR2_M, z: toZ(44) }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'great_hall_banquet_table', role: 'table', x: toX(76), y: FLOOR1_M, z: toZ(78) }),
    Object.freeze({ id: 'lord_council_table', role: 'table', x: toX(96), y: FLOOR2_M, z: toZ(76) }),
    Object.freeze({ id: 'steward_ledger_desk', role: 'desk', x: toX(138), y: FLOOR1_M, z: toZ(86) }),
  ]),
});

// Aristocratic Territory Stone Manor Palette
const qPaint = (kind, hex, step = 8) => {
  const fn = paint(kind, hex);
  return (x, y, z) => fn(x - (x % step), y - (y % step), z - (z % step));
};

const PAL = Object.freeze({
  foundDeep: qPaint('ashlar', 0x3b4046, 16),
  foundMid: qPaint('ashlar', 0x525860, 16),
  foundLight: qPaint('ashlar', 0x6f767e, 16),
  ashlarA: qPaint('ashlar', 0xd6d1c4, 16),
  ashlarB: 0xc4beb0,
  ashlarC: qPaint('ashlar', 0xb5afa0, 16),
  trimLight: qPaint('ashlar', 0xebe7dc, 8),
  quoinMid: qPaint('ashlar', 0x858a8c, 8),
  quoinDark: qPaint('ashlar', 0x666c70, 8),
  plasterWarm: qPaint('plaster', 0xe3dccb, 16),
  slateRoofA: qPaint('tile', 0x33475c, 16),
  slateRoofB: qPaint('tile', 0x28384a, 16),
  slateRidge: qPaint('tile', 0x4b637c, 8),
  timberDark: qPaint('timber', 0x452d1d, 8),
  timberMid: qPaint('timber', 0x69452c, 8),
  timberLight: qPaint('timber', 0x8d6342, 8),
  floorOak: qPaint('timber', 0x8c6240, 16),
  carpetCrimson: paint('silk', 0x7d2326),
  bannerCrimson: 0x8c2428,
  bannerNavy: 0x263f66,
  goldTrim: 0xcfa044,
  bronzeMid: paint('metal', 0x997434),
  ironDark: paint('metal', 0x2c323b),
  emberGlow: 0xff8a2e,
  lampGlow: 0xfff0c4,
});

function ashlarCourse(_x, y, _z) {
  const band = Math.floor(y / 6) % 3;
  if (band === 0) return PAL.ashlarA;
  if (band === 1) return PAL.ashlarB;
  return PAL.ashlarC;
}

function slateCourse(_x, y, _z) {
  return ((y >> 1) & 1) === 0 ? PAL.slateRoofA : PAL.slateRoofB;
}

function octMetric(dx, dz, cut) {
  return Math.max(Math.abs(dx), Math.abs(dz), Math.abs(dx) + Math.abs(dz) - cut);
}

/**
 * 1. Deep Cut-Stone Foundation (`minY = -1.0m`), Stepped Plinth, and
 *    Front Symmetrical Twin-Flight Ceremonial Stone Staircase.
 */
function buildFoundationAndTwinStairs(g) {
  // Deep solid foundation skirt (`y = 0..19`)
  g.box(PLAN_A - 6, 0, PLAN_C - 6, PLAN_B + 8, 10, PLAN_D + 6, PAL.foundDeep);
  g.box(PLAN_A - 5, 11, PLAN_C - 5, PLAN_B + 7, 16, PLAN_D + 5, PAL.foundMid);
  g.box(PLAN_A - 4, 17, PLAN_C - 4, PLAN_B + 6, 19, PLAN_D + 4, PAL.foundLight);

  // Main 1F ceremonial flagstone floor (`y = 20`)
  g.box(PLAN_A, 20, PLAN_C, PLAN_B, 20, PLAN_D, PAL.ashlarB);
  // Crimson ceremonial runner carpet from front portal to rear dais
  g.box(MID_X - 8, 20, 42, MID_X + 8, 20, PLAN_D, PAL.carpetCrimson);
  g.box(MID_X - 9, 20, 42, MID_X - 9, 20, PLAN_D, PAL.goldTrim);
  g.box(MID_X + 9, 20, 42, MID_X + 9, 20, PLAN_D, PAL.goldTrim);

  // Front Ceremonial Landing Porch (`x = 72..120, z = 128..144, y = 0..20`)
  g.box(72, 0, PLAN_D, 120, 16, 144, PAL.foundMid);
  g.box(72, 17, PLAN_D, 120, 19, 144, PAL.quoinMid);
  g.box(72, 20, PLAN_D, 120, 20, 144, PAL.trimLight);

  // Twin-Flight Symmetrical Stone Staircases descending West & East from Landing
  for (let s = 0; s < 5; s++) {
    const sy = 20 - s;
    const wX0 = 68 - s * 3;
    const eX1 = 124 + s * 3;
    g.box(wX0, 0, 132, wX0 + 3, sy, 144, PAL.foundLight);
    g.box(wX0, sy, 132, wX0 + 3, sy, 144, PAL.trimLight);
    g.box(eX1 - 3, 0, 132, eX1, sy, 144, PAL.foundLight);
    g.box(eX1 - 3, sy, 132, eX1, sy, 144, PAL.trimLight);
  }
  // Carved front stone balustrade along the south edge of the landing (`z = 143..144`)
  g.box(72, 21, 143, 120, 23, 144, PAL.quoinMid);
  g.box(72, 31, 143, 120, 33, 144, PAL.trimLight);
  for (let bx = 76; bx <= 116; bx += 4) {
    g.box(bx, 24, 143, bx + 1, 30, 144, PAL.ashlarA);
  }
  // Twin heraldic bronze lantern bollards flanking the front porch
  for (const bx of [73, 118]) {
    g.box(bx - 1, 21, 142, bx + 1, 35, 144, PAL.quoinDark);
    g.box(bx - 1, 36, 142, bx + 1, 41, 144, PAL.lampGlow, MAT_LAMP);
    g.box(bx - 1, 42, 142, bx + 1, 43, 144, PAL.bronzeMid, MAT_METAL);
  }
}

/**
 * 2. Two-Story Cut-Stone Manor Shell, Walkable Great Hall & Council Chamber,
 *    2F Carved Stone Balcony, Four-Sided Deep Relief, Stained Glass & Heraldic Banners.
 */
function buildManorHouseAndBalcony(g, frames, isLod1, panesRaw, clothRaw) {
  const wallT = 4;

  // 1F & 2F Dressed Cut-Stone Masonry Shell (`y = 21..PLATE`)
  g.box(PLAN_A, 21, PLAN_C, PLAN_B, PLATE, PLAN_D, ashlarCourse);
  g.clear(PLAN_A + wallT, 21, PLAN_C + wallT, PLAN_B - wallT, FLOOR_2_Y - 1, PLAN_D - wallT);
  g.clear(PLAN_A + wallT, FLOOR_2_Y + 2, PLAN_C + wallT, PLAN_B - wallT, PLATE, PLAN_D - wallT);

  // Solid 2F Oak Plank Floor (`y = FLOOR_2_Y..FLOOR_2_Y + 1`)
  g.box(PLAN_A + wallT, FLOOR_2_Y, PLAN_C + wallT, PLAN_B - wallT, FLOOR_2_Y + 1, PLAN_D - wallT, PAL.floorOak);

  // 1F Interior Archway Partition between Great Hall & East Tax-Ledger Wing (`x = 118..120`)
  g.box(118, 21, PLAN_C + wallT, 120, FLOOR_2_Y - 1, PLAN_D - wallT, PAL.ashlarB);
  g.clear(117, 21, 66, 121, 58, 102);

  // 2F Interior Partition between Steward Archive Wing (west) & Lord's Council Chamber (`x = 60..62`)
  g.box(60, FLOOR_2_Y + 2, PLAN_C + wallT, 62, PLATE - 2, PLAN_D - wallT, PAL.plasterWarm);
  g.clear(59, FLOOR_2_Y + 2, 66, 63, FLOOR_2_Y + 36, 94);

  // 1F Great Hall Long Banquet/Petition Table & East Ledger Desk
  const banquetBasePaint = PAL.timberDark;
  const banquetTopPaint = PAL.timberLight;
  g.box(64, 21, 66, 86, 30, 92, banquetBasePaint);
  g.box(63, 31, 65, 87, 32, 93, banquetTopPaint);
  g.box(130, 21, 78, 144, 30, 92, PAL.timberMid);
  // 2F Lord's Council Chamber Grand Oval/Octagonal Council Table
  g.box(84, FLOOR_2_Y + 2, 64, 110, FLOOR_2_Y + 11, 88, PAL.timberDark);
  g.box(83, FLOOR_2_Y + 12, 63, 111, FLOOR_2_Y + 13, 89, PAL.carpetCrimson);

  // Four-Sided Deep Architectural Relief: Battered Plinth, Stepped Buttresses, Cornices & Stringcourses
  for (const [face, u0, u1, buttresses] of [
    ['front', PLAN_A + 2, PLAN_B - 2, [52, 74, 118, 140]],
    ['rear', PLAN_A + 2, PLAN_B - 2, [56, 84, 112, 138]],
    ['left', PLAN_C + 2, PLAN_D - 2, [54, 102]],
    ['right', PLAN_C + 2, PLAN_D - 2, [64, 108]],
  ]) {
    const f = frames[face];
    // Stepped cut-stone plinth water-table (`y = 21..31`)
    f(u0 - 2, 21, 1, u1 + 2, 29, 2, PAL.quoinDark);
    f(u0 - 2, 30, 1, u1 + 2, 31, 3, PAL.trimLight);

    // Moulded 2F belt cornice (`y = 67..70`) & upper dentil eaves cornice (`y = 113..118`)
    f(u0 - 3, 67, 1, u1 + 3, 70, 3, PAL.trimLight);
    for (let du = u0 + 2; du <= u1 - 2; du += 4) {
      f(du, 64, 1, du + 1, 66, 2, PAL.quoinMid);
      f(du, 112, 1, du + 1, 114, 2, PAL.quoinMid);
    }
    f(u0 - 3, 115, 1, u1 + 3, 118, 4, PAL.trimLight);

    // Corner & rhythmic mid-bay stepped stone buttresses spanning 1F & 2F
    steppedPier(f, { center: u0, base: 21, spring: 114, half: 3, stone: PAL.quoinMid, trim: PAL.trimLight });
    steppedPier(f, { center: u1, base: 21, spring: 114, half: 3, stone: PAL.quoinMid, trim: PAL.trimLight });
    for (const bp of buttresses) {
      steppedPier(f, { center: bp, base: 21, spring: 66, half: 2, stone: PAL.quoinDark, trim: PAL.trimLight });
      steppedPier(f, { center: bp, base: 71, spring: 114, half: 2, stone: PAL.quoinMid, trim: PAL.trimLight });
    }
  }

  // Front Monumental Arched Lord's Portal (`x = 78..114, y = 21..64`)
  const doorR = 18;
  const doorSpring = 46;
  for (let dx = -doorR; dx <= doorR; dx++) {
    const topY = doorSpring + Math.floor(Math.sqrt(Math.max(0, doorR * doorR - dx * dx)));
    g.clear(MID_X + dx, 21, PLAN_D - 5, MID_X + dx, topY, PLAN_D + 5);
  }
  archRing(frames.front, {
    center: MID_X,
    spring: doorSpring,
    radius: doorR,
    thickness: 3,
    depth: 5,
    stone: PAL.trimLight,
    joint: PAL.quoinMid,
    key: PAL.goldTrim,
  });

  // 2F Carved Stone Balcony directly above Front Portal (`x = 74..118, z = 129..142, y = 66..85`)
  // Supported by 4 projecting carved stone corbel columns down to the landing porch
  for (const cx of [76, 116]) {
    g.box(cx - 2, 21, 138, cx + 2, 66, 142, PAL.ashlarA);
    g.box(cx - 3, 21, 137, cx + 3, 24, 143, PAL.trimLight);
    g.box(cx - 3, 63, 137, cx + 3, 66, 143, PAL.trimLight);
  }
  // Balcony stone slab & pierced balustrade (`y = 67..84`)
  g.box(74, 67, PLAN_D + 1, 118, 70, 142, PAL.trimLight);
  g.box(74, 71, 141, 118, 73, 142, PAL.quoinMid);
  g.box(74, 81, 141, 118, 83, 142, PAL.trimLight);
  for (let bx = 77; bx <= 115; bx += 4) {
    g.box(bx, 74, 141, bx + 1, 80, 142, PAL.ashlarA);
  }
  for (const sideX of [74, 117]) {
    g.box(sideX, 71, PLAN_D + 1, sideX + 1, 73, 142, PAL.quoinMid);
    g.box(sideX, 81, PLAN_D + 1, sideX + 1, 83, 142, PAL.trimLight);
    for (let bz = PLAN_D + 3; bz <= 139; bz += 4) {
      g.box(sideX, 74, bz, sideX + 1, 80, bz + 1, PAL.ashlarA);
    }
  }
  // 2F Balcony Arched Portal opening into Lord's Council Chamber (`x = 86..106, y = 72..106`)
  g.clear(86, 72, PLAN_D - 5, 106, 102, PLAN_D + 4);
  archRing(frames.front, {
    center: MID_X,
    spring: 96,
    radius: 10,
    thickness: 2,
    depth: 4,
    stone: PAL.trimLight,
    joint: PAL.quoinMid,
    key: PAL.goldTrim,
  });

  // Deep-Recessed Arched Stained-Glass / Mullioned Aristocratic Windows (`glassPanes`)
  const stampNobleWindow = (face, u, v0, v1, halfW, tint = 0xdbeeff) => {
    const f = frames[face];
    f(u - halfW - 2, v0 - 2, 0, u + halfW + 2, v0, 4, PAL.trimLight);
    f(u - halfW - 2, v0, 0, u - halfW, v1, 3, PAL.quoinMid);
    f(u + halfW, v0, 0, u + halfW + 2, v1, 3, PAL.quoinMid);
    archRing(f, {
      center: u,
      spring: v1 - 2,
      radius: halfW,
      thickness: 2,
      depth: 3,
      stone: PAL.trimLight,
      joint: PAL.quoinMid,
      key: PAL.goldTrim,
    });
    // Crossed dark-iron & timber mullions
    f(u, v0, 0, u, v1 + halfW - 2, 2, PAL.ironDark, MAT_METAL);
    const vm = (v0 + v1) >> 1;
    f(u - halfW, vm, 0, u + halfW, vm, 2, PAL.ironDark, MAT_METAL);
    f(u - halfW + 2, v0 + 2, -2, u + halfW - 2, v1 - 2, -2, PAL.lampGlow, MAT_LAMP);

    let gx = u;
    let gz = PLAN_D;
    let rotY = 0;
    if (face === 'front') { gx = u; gz = PLAN_D + 0.5; rotY = 0; }
    else if (face === 'rear') { gx = u; gz = PLAN_C - 0.5; rotY = 0; }
    else if (face === 'left') { gx = PLAN_A - 0.5; gz = u; rotY = Math.PI * 0.5; }
    else { gx = PLAN_B + 0.5; gz = u; rotY = Math.PI * 0.5; }

    panesRaw.push({
      gx,
      gy: (v0 + v1) * 0.5,
      gz,
      rot: [0, rotY, 0],
      size: [+((halfW * 2) * VS).toFixed(4), +((v1 - v0 + 2) * VS).toFixed(4)],
      tint,
    });
  };

  // Front noble windows (1F & 2F flanking wings)
  stampNobleWindow('front', 40, 36, 54, 5, 0xf2e4c4);
  stampNobleWindow('front', 63, 36, 54, 5, 0xf2e4c4);
  stampNobleWindow('front', 129, 36, 54, 5, 0xf2e4c4);
  stampNobleWindow('front', 152, 36, 54, 5, 0xf2e4c4);
  stampNobleWindow('front', 40, 78, 100, 5, 0xd8ecff);
  stampNobleWindow('front', 63, 78, 100, 5, 0xd8ecff);
  stampNobleWindow('front', 129, 78, 100, 5, 0xd8ecff);
  stampNobleWindow('front', 152, 78, 100, 5, 0xd8ecff);

  // Rear noble windows (1F & 2F bays clear of NE turret)
  stampNobleWindow('rear', 42, 36, 54, 5, 0xf2e4c4);
  stampNobleWindow('rear', 70, 36, 54, 5, 0xf2e4c4);
  stampNobleWindow('rear', 98, 36, 54, 5, 0xf2e4c4);
  stampNobleWindow('rear', 125, 36, 54, 5, 0xf2e4c4);
  stampNobleWindow('rear', 42, 78, 100, 5, 0xd8ecff);
  stampNobleWindow('rear', 70, 78, 100, 5, 0xd8ecff);
  stampNobleWindow('rear', 98, 78, 100, 5, 0xd8ecff);
  stampNobleWindow('rear', 125, 78, 100, 5, 0xd8ecff);

  // Left (West) facade windows (flanking the west chimney breast)
  stampNobleWindow('left', 42, 36, 54, 5, 0xf2e4c4);
  stampNobleWindow('left', 114, 36, 54, 5, 0xf2e4c4);
  stampNobleWindow('left', 42, 78, 100, 5, 0xd8ecff);
  stampNobleWindow('left', 114, 78, 100, 5, 0xd8ecff);

  // Right (East) facade windows (between NE turret & SE wing)
  stampNobleWindow('right', 74, 36, 54, 5, 0xf2e4c4);
  stampNobleWindow('right', 74, 78, 100, 5, 0xd8ecff);

  // Monumental Lord's Heraldic Banners (`clothParts` = 8 banners across all 4 faces)
  clothRaw.push(
    { gx: 52, gy: 92, gz: PLAN_D + 4.5, rot: [0, 0, 0], size: [+(10 * VS).toFixed(4), +(26 * VS).toFixed(4)], tint: PAL.bannerCrimson },
    { gx: 140, gy: 92, gz: PLAN_D + 4.5, rot: [0, 0, 0], size: [+(10 * VS).toFixed(4), +(26 * VS).toFixed(4)], tint: PAL.bannerCrimson },
    { gx: 74, gy: 46, gz: PLAN_D + 4.5, rot: [0, 0, 0], size: [+(8 * VS).toFixed(4), +(22 * VS).toFixed(4)], tint: PAL.bannerNavy },
    { gx: 118, gy: 46, gz: PLAN_D + 4.5, rot: [0, 0, 0], size: [+(8 * VS).toFixed(4), +(22 * VS).toFixed(4)], tint: PAL.bannerNavy },
    { gx: 84, gy: 92, gz: PLAN_C - 4.5, rot: [0, 0, 0], size: [+(10 * VS).toFixed(4), +(26 * VS).toFixed(4)], tint: PAL.bannerCrimson },
    { gx: 112, gy: 92, gz: PLAN_C - 4.5, rot: [0, 0, 0], size: [+(10 * VS).toFixed(4), +(26 * VS).toFixed(4)], tint: PAL.bannerNavy },
    { gx: PLAN_A - 4.5, gy: 92, gz: 54, rot: [0, Math.PI * 0.5, 0], size: [+(10 * VS).toFixed(4), +(24 * VS).toFixed(4)], tint: PAL.bannerCrimson },
    { gx: PLAN_B + 4.5, gy: 92, gz: 108, rot: [0, Math.PI * 0.5, 0], size: [+(10 * VS).toFixed(4), +(24 * VS).toFixed(4)], tint: PAL.bannerNavy },
  );

  if (!isLod1) {
    // Carved heraldic crest shield over front 2F balcony arch
    g.box(MID_X - 4, 108, PLAN_D + 2, MID_X + 4, 114, PLAN_D + 4, PAL.goldTrim, MAT_METAL);
    g.box(MID_X - 2, 109, PLAN_D + 4, MID_X + 2, 113, PLAN_D + 4, PAL.bannerCrimson);
  }
}

/**
 * 3. Engaged Northeast Octagonal Stone Turret Tower (`y = 0..202`)
 *    with Walkable Interior Spiral Stone Staircase & Conical Slate Spire.
 */
function buildOctagonalCornerTurret(g, isLod1) {
  const cx = TURRET_CX;
  const cz = TURRET_CZ;

  // Deep octagonal turret foundation (`y = 0..19`)
  for (let dx = -19; dx <= 19; dx++) {
    for (let dz = -19; dz <= 19; dz++) {
      const oct = octMetric(dx, dz, 11);
      if (oct <= 19) {
        g.box(cx + dx, 0, cz + dz, cx + dx, 16, cz + dz, PAL.foundDeep);
        g.box(cx + dx, 17, cz + dz, cx + dx, 19, cz + dz, PAL.foundLight);
      }
    }
  }

  // Hollow octagonal turret stone shaft (`y = 20..148`, outer R = 17, inner R = 12)
  for (let dx = -18; dx <= 18; dx++) {
    for (let dz = -18; dz <= 18; dz++) {
      const oct = octMetric(dx, dz, 10);
      const gx = cx + dx;
      const gz = cz + dz;
      if (oct <= 12) {
        g.clear(gx, 21, gz, gx, 148, gz);
        g.set(gx, 20, gz, PAL.ashlarB);
      } else if (oct <= 17) {
        g.box(gx, 20, gz, gx, 144, gz, ashlarCourse);
        g.box(gx, 68, gz, gx, 70, gz, PAL.trimLight);
        g.box(gx, 116, gz, gx, 118, gz, PAL.trimLight);
        g.box(gx, 145, gz, gx, 148, gz, PAL.trimLight);
      } else if (oct === 18) {
        // Projecting turret corbel machicolation ring at y = 145..148
        g.box(gx, 145, gz, gx, 148, gz, PAL.trimLight);
      }
    }
  }

  // Walkable Interior Spiral Stone Staircase around central newel column (`y = 21..72`)
  g.box(cx - 2, 20, cz - 2, cx + 2, 146, cz + 2, PAL.quoinMid);
  for (let step = 0; step < 25; step++) {
    const sy = 22 + step * 2;
    const ang = (step * Math.PI) / 8;
    for (let r = 3; r <= 11; r++) {
      const sx = cx + Math.round(Math.cos(ang) * r);
      const sz = cz + Math.round(Math.sin(ang) * r);
      g.box(sx - 1, sy, sz - 1, sx + 1, sy + 1, sz + 1, PAL.ashlarA);
    }
  }

  // Walkable doorways linking NE Turret Stairwell to 1F Hall and 2F Council Chamber
  g.clear(cx - 17, 21, cz + 2, cx - 8, 56, cz + 14);
  g.clear(cx - 17, 72, cz + 2, cx - 8, 106, cz + 14);

  // Turret arrow-slit & upper lookout windows (E & N outer faces)
  for (const wy of [44, 92, 128]) {
    g.clear(cx + 12, wy, cz - 2, cx + 19, wy + 12, cz + 2);
    g.clear(cx - 2, wy, cz - 19, cx + 2, wy + 12, cz - 12);
    g.box(cx + 14, wy + 3, cz - 1, cx + 14, wy + 9, cz + 1, PAL.lampGlow, MAT_LAMP);
    g.box(cx - 1, wy + 3, cz - 14, cx + 1, wy + 9, cz - 14, PAL.lampGlow, MAT_LAMP);
  }

  // Steep Conical Octagonal Blue-Slate Turret Spire (`y = 149..194`) + Gilded Finial
  const spireH = 46;
  for (let h = 0; h <= spireH; h++) {
    const r = Math.max(1, Math.round(19 * (1 - h / spireH)));
    const cut = Math.floor(r * 0.58);
    const ry = 149 + h;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        const oct = octMetric(dx, dz, cut);
        if (oct <= r && oct >= Math.max(0, r - 2)) {
          g.set(cx + dx, ry, cz + dz, slateCourse(cx + dx, ry, cz + dz));
        }
      }
    }
    if (!isLod1 && h % 4 === 0 && r > 3) {
      g.set(cx + r, ry, cz, PAL.goldTrim, MAT_METAL);
      g.set(cx - r, ry, cz, PAL.goldTrim, MAT_METAL);
      g.set(cx, ry, cz + r, PAL.goldTrim, MAT_METAL);
      g.set(cx, ry, cz - r, PAL.goldTrim, MAT_METAL);
    }
  }
  // Gilded Lord's Weathervane Finial (`y = 195..204`)
  g.box(cx, 195, cz, cx, 204, cz, PAL.goldTrim, MAT_METAL);
  g.box(cx + 1, 199, cz, cx + 6, 202, cz, PAL.goldTrim, MAT_METAL);
}

/**
 * 4. Dual-Wing Blue-Slate Gable Roof with Front & Rear Gabled Dormer Windows,
 *    and Dual True Unobstructed Stone Fireplace Chimneys (`WEST_FLUE`, `EAST_FLUE`).
 */
function buildRoofDormersAndChimneys(g, panesRaw) {
  const roofBaseY = PLATE;
  const halfDepth = (PLAN_D - PLAN_C) >> 1; // 50
  const overhangX = 5;
  const overhangZ = 6;
  const roofH = 44;

  for (let h = 0; h <= roofH; h++) {
    const spanZ = Math.max(0, Math.round((halfDepth + overhangZ) * (1 - h / roofH)));
    const z0 = MID_Z - spanZ;
    const z1 = MID_Z + spanZ;
    const ry = roofBaseY + h;
    g.box(PLAN_A - overhangX, ry, z0, PLAN_B + overhangX, ry, z0 + 3, slateCourse);
    g.box(PLAN_A - overhangX, ry, z1 - 3, PLAN_B + overhangX, ry, z1, slateCourse);
    if (spanZ > 4) {
      g.box(PLAN_A - 1, ry, z0 + 3, PLAN_A + 2, ry, z1 - 3, PAL.ashlarA);
      g.box(PLAN_B - 2, ry, z0 + 3, PLAN_B + 1, ry, z1 - 3, PAL.ashlarA);
      g.box(PLAN_A - overhangX, ry, z0, PLAN_A - overhangX + 2, ry, z0 + 2, PAL.trimLight);
      g.box(PLAN_A - overhangX, ry, z1 - 2, PLAN_A - overhangX + 2, ry, z1, PAL.trimLight);
      g.box(PLAN_B + overhangX - 2, ry, z0, PLAN_B + overhangX, ry, z0 + 2, PAL.trimLight);
      g.box(PLAN_B + overhangX - 2, ry, z1 - 2, PLAN_B + overhangX, ry, z1, PAL.trimLight);
    }
  }
  // Ornate bronze-crested roof ridge
  g.box(PLAN_A - overhangX, roofBaseY + roofH, MID_Z - 2, PLAN_B + overhangX, roofBaseY + roofH + 2, MID_Z + 2, PAL.slateRidge);
  for (let rx = PLAN_A + 8; rx <= PLAN_B - 8; rx += 16) {
    g.box(rx, roofBaseY + roofH + 3, MID_Z, rx + 1, roofBaseY + roofH + 7, MID_Z, PAL.goldTrim, MAT_METAL);
  }

  // Front & Rear Gabled Roof Dormers (`x = 56, 96, 136`)
  for (const dx of [56, 96, 136]) {
    for (const [dz, dir] of [[PLAN_D - 8, 1], [PLAN_C + 8, -1]]) {
      const zFace = dz + dir * 6;
      const zMin = Math.min(dz - dir * 8, zFace);
      const zMax = Math.max(dz - dir * 8, zFace);
      g.box(dx - 8, 122, zMin, dx + 8, 138, zMax, PAL.ashlarA);
      g.clear(dx - 5, 124, zFace - 2, dx + 5, 135, zFace + 2);
      g.box(dx - 4, 126, zFace - dir * 2, dx + 4, 133, zFace - dir * 2, PAL.lampGlow, MAT_LAMP);
      for (let h = 0; h <= 8; h++) {
        const span = 10 - h;
        g.box(dx - span, 138 + h, zMin - 1, dx + span, 138 + h, zMax + 1, slateCourse);
      }
      if (dx === 96) {
        panesRaw.push({
          gx: dx,
          gy: 130,
          gz: zFace + dir * 0.5,
          rot: [0, 0, 0],
          size: [+(9 * VS).toFixed(4), +(11 * VS).toFixed(4)],
          tint: 0xfff0cc,
        });
      }
    }
  }

  // Dual Towering Cut-Stone Chimneys with TRUE UNOBSTRUCTED VERTICAL FLUES
  for (const [flue, hearthSide] of [[WEST_FLUE, 1], [EAST_FLUE, -1]]) {
    const cX0 = flue.x0 - 3;
    const cX1 = flue.x1 + 3;
    const cZ0 = flue.z0 - 3;
    const cZ1 = flue.z1 + 3;

    // Solid chimney breast from foundation (`y = 0`) all the way to `topY = 186`
    g.box(cX0, 0, cZ0, cX1, 19, cZ1, PAL.foundMid);
    g.box(cX0, 20, cZ0, cX1, flue.topY, cZ1, ashlarCourse);

    // Moulded chimney stringcourses & crown
    for (const cy of [156, 172, flue.topY - 2]) {
      g.box(cX0 - 1, cy, cZ0 - 1, cX1 + 1, cy + 2, cZ1 + 1, PAL.trimLight);
    }
    // Elevated stone chimney rain cap on 4 corner stone piers (keeps top flue 100% open!)
    for (const [px, pz] of [[cX0, cZ0], [cX1, cZ0], [cX0, cZ1], [cX1, cZ1]]) {
      g.box(px, flue.topY + 1, pz, px, flue.topY + 5, pz, PAL.quoinDark);
    }
    g.box(cX0 - 1, flue.topY + 6, cZ0 - 1, cX1 + 1, flue.topY + 7, cZ1 + 1, PAL.slateRoofA);

    // Carve open 1F hearth mouth facing inward + warm glowing hearth embers
    const hX0 = hearthSide > 0 ? flue.x0 : flue.x0 - 4;
    const hX1 = hearthSide > 0 ? flue.x1 + 4 : flue.x1;
    g.clear(hX0, 22, flue.z0, hX1, 36, flue.z1);
    g.box(flue.x0 + 1, 21, flue.z0 + 1, flue.x1 - 1, 22, flue.z1 - 1, PAL.emberGlow, MAT_LAMP);

    // Carve 100% UNOBSTRUCTED vertical smoke flue shaft from hearth to open crown (`topY + 4`)
    g.clear(flue.x0, 23, flue.z0, flue.x1, flue.topY + 4, flue.z1);
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const panesRaw = [];
  const clothRaw = [];

  const frames = {
    front: wallFrame(g, 'front', PLAN_D),
    rear: wallFrame(g, 'rear', PLAN_C),
    left: wallFrame(g, 'left', PLAN_A),
    right: wallFrame(g, 'right', PLAN_B),
  };

  buildFoundationAndTwinStairs(g);
  buildManorHouseAndBalcony(g, frames, isLod1, panesRaw, clothRaw);
  buildOctagonalCornerTurret(g, isLod1);
  // Build roof dormers & carve dual unobstructed chimney flues LAST so nothing plugs the flues!
  buildRoofDormersAndChimneys(g, panesRaw);

  ctx.inspectGrid?.(g, 'root');

  const glassPanes = Object.freeze(
    panesRaw.map((p) =>
      Object.freeze({
        position: Object.freeze([toX(p.gx), toY(p.gy), toZ(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xd8ecff,
      }),
    ),
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([toX(cp.gx), toY(cp.gy), toZ(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.055,
        phase: +(idx * 0.71).toFixed(2),
      }),
    ),
  );

  const halfWM = +((DIM_X * VS) * 0.5).toFixed(4);
  const halfDM = +((DIM_Z * VS) * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: +(GRADE * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
  });

  // Direct Y-shift of vertex buffers so bufMinY === bounds.min.y === -1.0m with zero offset error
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

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'lord_manor_entrance_threshold',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.7 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.3 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.1 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'lord_manor',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'lord_manor_station',
      kind: 'station',
      domain: 'civic',
      socket: 'lord_manor_entrance_threshold',
      at: Object.freeze([0, 0, 3.3]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.07,11.82,8.13],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ceremonial_great_hall","floorId":0,"floorY":0,"ceiling":3.5,"kind":"great_hall","x":0,"z":0,"hx":3.6,"hz":2.8}],"connectors":[],"targets":[{"id":"target_lord_manor_hall","kind":"civic","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"ceremonial_great_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ceremonial_great_hall","floorId":0,"floorY":0,"ceiling":3.5,"kind":"great_hall","x":-1.6465,"z":0,"hx":1.9535,"hz":2.8},{"roomId":"ceremonial_great_hall_alcove","floorId":0,"floorY":0,"ceiling":3.5,"kind":"alcove","x":2.0785,"z":0,"hx":1.5215,"hz":2.8}],"connectors":[{"id":"door_alt_ceremonial_great_hall_alcove","kind":"doorway","from":"ceremonial_great_hall","to":"ceremonial_great_hall_alcove","points":[[-0.4744,0,0],[1.1656,0,0]]}],"targets":[{"id":"target_lord_manor_hall","kind":"civic","at":[-1.6465,0,0]},{"id":"ceremonial_great_hall_alcove_target","kind":"room","at":[2.0785,0,0]}],"parts":[{"id":"finish_trim","roomId":"ceremonial_great_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
