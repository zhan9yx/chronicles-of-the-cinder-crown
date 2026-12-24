/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la17_town_lumber_t2.js
 * Session 4 LA17 Batch A Seat 3 Dedicated Mastercraft Architecture Module:
 * `c7_town_lumber_t2` (Waterwheel Timber Sawmill / 伐木锯木坊二阶)
 *
 * Tier-2 hydraulic reciprocating timber sawmill featuring a deep grounded ashlar plinth with
 * stepped buttresses, a clean dry carved stone millrace flume and elevated stone headrace
 * aqueduct (strictly zero baked water voxels, with exact basin coordinates registered in
 * spec.waterBasin and interiorMeta.waterBasins), a giant exterior spoked oak overshot
 * waterwheel with forged-iron crank-rod linkage driving an interior frame saw, a front
 * iron-roller log infeed skidway under an overhanging timber loading canopy, a jettied 2F
 * louvered board-drying loft under a steep gabled roof with ridge ventilator, deeply recessed
 * mullioned windows, forestry guild banners and sawdust curtains, and a walkable two-story
 * interior connected by a solid 18-tread oak staircase.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero baked water voxels, zero smooth Three.js primitives, zero fake emissive glass voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_lumber_t2';

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.0m grounded stone plinth -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PLAN_A = 46; // West wall (x = 8..45 reserved for dry stone millrace flume & oak waterwheel)
const PLAN_B = 192; // East wall (146 voxels = 9.125m wide T2 sawmill hall)
const PLAN_C = 24; // North rear wall
const PLAN_D = 150; // South front wall (126 voxels = 7.875m deep T2 sawmill hall)
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 119
const Z_MID = Math.floor((PLAN_C + PLAN_D) / 2); // 87

const TREADS = 18;
const STAIR_RISE = 3;
const STAIR_RUN = 4;
const STAIR_WIDTH = 16;
const FLOOR2_Y = GRADE + TREADS * STAIR_RISE - 1; // 69
const PLATE = 114;

const UPPER_METERS = +((TREADS * STAIR_RISE) * VS).toFixed(4); // 3.375m
const STORY2_METERS = +((PLATE - FLOOR2_Y) * VS).toFixed(4); // 2.8125m

const DOOR_HALF = 17; // 34 voxels = 2.125m clear front sawmill portal width
const DOOR_H = 44; // 44 voxels = 2.75m clear front sawmill portal height

// Dry carved stone millrace flume geometry constants (zero baked water voxels)
const FLUME_X0 = 10;
const FLUME_X1 = PLAN_A - 1; // 45
const FLUME_Z0 = PLAN_C + 4; // 28
const FLUME_Z1 = PLAN_D - 4; // 146
const FLUME_FLOOR_Y_M = +(((GRADE - 7) - GRADE) * VS).toFixed(4); // -0.4375m
const FLUME_RIM_Y_M = +(((GRADE + 3) - GRADE) * VS).toFixed(4); // +0.1875m
const AQUEDUCT_FLOOR_Y_M = +(((GRADE + 49) - GRADE) * VS).toFixed(4); // +3.0625m
const AQUEDUCT_RIM_Y_M = +(((GRADE + 54) - GRADE) * VS).toFixed(4); // +3.375m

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
  name: '伐木锯木坊二阶',
  nameEn: 'Waterwheel Timber Sawmill',
  buildingRole: 'territory_lumber_t2',
  upgradeLineId: 'lumber_mill',
  tier: 2,
  isW01: true,
  isHouse: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: TREADS,
  origin: Object.freeze([10, 14]),
  span: Object.freeze([198, 174, 168]),
  minY: ORIGIN_Y,
  doorW: (DOOR_HALF * 2) * VS,
  doorH: DOOR_H * VS,
  waterBasin: Object.freeze({
    id: 'sawmill_west_stone_millrace',
    dryCarved: true,
    floorY: FLUME_FLOOR_Y_M,
    rimY: FLUME_RIM_Y_M,
    inlet: Object.freeze({ x: -4.875, y: AQUEDUCT_FLOOR_Y_M, z: -2.0 }),
    outlet: Object.freeze({ x: -4.875, y: FLUME_FLOOR_Y_M, z: 3.125 }),
  }),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([0, UPPER_METERS]),
  rooms: Object.freeze([
    'waterwheel_reciprocating_sawmill_hall_1f',
    'front_log_infeed_loading_porch_1f',
    'louvered_board_drying_loft_2f',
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
  waterBasins: Object.freeze([
    Object.freeze({
      id: 'sawmill_west_stone_millrace',
      dryCarved: true,
      floorY: FLUME_FLOOR_Y_M,
      rimY: FLUME_RIM_Y_M,
      outlet: Object.freeze({ x: -4.875, y: FLUME_FLOOR_Y_M, z: 3.125 }),
    }),
    Object.freeze({
      id: 'sawmill_overshot_headrace_channel',
      dryCarved: true,
      floorY: AQUEDUCT_FLOOR_Y_M,
      rimY: AQUEDUCT_RIM_Y_M,
      outlet: Object.freeze({ x: -4.875, y: AQUEDUCT_FLOOR_Y_M, z: -0.75 }),
    }),
  ]),
});

function makeMicroVariants(baseHex) {
  const base = baseHex & 0xf8f8f8;
  return [
    base | 0x010101,
    base | 0x040403,
    base | 0x060504,
    base | 0x030302,
  ];
}

function stoneBand(baseHex, altHex = null, stepY = 26, stepX = 36) {
  const pA = makeMicroVariants(baseHex);
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.9));
  return (x, y, z) => {
    const bandY = Math.floor(y / stepY);
    const blk = Math.floor((x + (bandY & 1) * (stepX >> 1)) / stepX) + Math.floor(z / stepX);
    const pal = bandY % 4 === 0 ? pB : pA;
    return pal[(bandY + blk) & 1];
  };
}

const qPaint = (kind, hex, step = 8) => {
  const fn = paint(kind, hex);
  return (x, y, z) => fn(x - (x % step), y - (y % step), z - (z % step));
};

function createPalette(lodLevel = 0) {
  const coarse = lodLevel >= 1;
  return {
    // Coarse ashlar stonework & dry stone millrace trough
    stoneDark: coarse ? 0x52565c : qPaint('ashlar', 0x52565c, 8),
    stoneMid: coarse ? 0x6c7178 : qPaint('ashlar', 0x6c7178, 8),
    stoneLight: coarse ? 0x898e96 : qPaint('ashlar', 0x898e96, 8),
    stoneTrim: coarse ? 0x9ea3ab : qPaint('ashlar', 0x9ea3ab, 8),
    flumeBed: coarse ? 0x41454b : qPaint('ashlar', 0x41454b, 8),

    // Fresh sawn pine, heavy oak framing & drying-loft timber siding
    pineSiding: coarse ? 0xa87c4f : qPaint('timber', 0xa87c4f, 8),
    oakDark: coarse ? 0x47301d : qPaint('timber', 0x47301d, 8),
    oakBeam: coarse ? 0x634328 : qPaint('timber', 0x634328, 8),
    oakHoney: coarse ? 0x8c633b : qPaint('timber', 0x8c633b, 8),
    pineFresh: coarse ? 0xc9a06b : qPaint('timber', 0xc9a06b, 8),
    barkLog: coarse ? 0x593d26 : paint('timber', 0x593d26),
    louverShadow: 0x2c1e12,

    // Slate-pine shingle gable roof & timber ridge
    roofSlate: coarse ? 0x475954 : qPaint('tile', 0x475954, 8),
    roofDark: coarse ? 0x364440 : qPaint('tile', 0x364440, 8),
    ridgeCap: coarse ? 0x8f5638 : paint('tile', 0x8f5638),

    // Forged iron sawblade, rollers, crank hardware, brass & warm lanterns
    ironDark: coarse ? 0x30353b : paint('metal', 0x30353b),
    steelBlade: coarse ? 0x8e98a3 : paint('metal', 0x8e98a3),
    brassGear: coarse ? 0xc99c42 : paint('metal', 0xc99c42),
    lanternWarm: 0xffe08a,
  };
}

function buildSawmillWindow(g, face, wallPos, centerU, yBot, halfW, height, P, panes, tint) {
  const stamp = wallFrame(g, face, wallPos);
  const side = face === 'left' || face === 'right';
  const dir = face === 'left' || face === 'rear' ? -1 : 1;
  const yTop = yBot + height;
  const wallT = 4;

  if (!side) {
    const z0 = dir > 0 ? wallPos - wallT + 1 : wallPos;
    const z1 = dir > 0 ? wallPos : wallPos + wallT - 1;
    g.clearBox(centerU - halfW + 1, yBot + 1, z0, centerU + halfW - 1, yTop - 1, z1);
  } else {
    const x0 = dir > 0 ? wallPos - wallT + 1 : wallPos;
    const x1 = dir > 0 ? wallPos : wallPos + wallT - 1;
    g.clearBox(x0, yBot + 1, centerU - halfW + 1, x1, yTop - 1, centerU + halfW - 1);
  }

  stamp(centerU - halfW - 2, yBot - 2, 0, centerU + halfW + 2, yBot, 3, P.stoneTrim);
  stamp(centerU - halfW - 1, yBot - 4, 0, centerU - halfW + 1, yBot - 2, 2, P.stoneDark);
  stamp(centerU + halfW - 1, yBot - 4, 0, centerU + halfW + 1, yBot - 2, 2, P.stoneDark);
  stamp(centerU - halfW - 2, yTop, 0, centerU + halfW + 2, yTop + 2, 3, P.oakDark);
  stamp(centerU - halfW - 1, yTop + 3, 0, centerU + halfW + 1, yTop + 4, 2, P.roofDark);

  stamp(centerU - halfW - 1, yBot, 0, centerU - halfW, yTop, 2, P.oakDark);
  stamp(centerU + halfW, yBot, 0, centerU + halfW + 1, yTop, 2, P.oakDark);
  const yMid = Math.floor((yBot + yTop) * 0.5);
  stamp(centerU, yBot + 1, -1, centerU, yTop - 1, -1, P.oakBeam);
  stamp(centerU - halfW + 1, yMid, -1, centerU + halfW - 1, yMid, -1, P.oakBeam);

  if (!side) {
    panes.push({
      gx: centerU,
      gy: (yBot + yTop) * 0.5,
      gz: wallPos + dir * 1.5,
      rot: [0, dir > 0 ? 0 : Math.PI, 0],
      size: [+(((halfW * 2) - 2) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)],
      tint,
    });
  } else {
    panes.push({
      gx: wallPos + dir * 1.5,
      gy: (yBot + yTop) * 0.5,
      gz: centerU,
      rot: [0, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [+(((halfW * 2) - 2) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)],
      tint,
    });
  }
}

function buildDryingLouver(g, face, wallPos, centerU, yBot, halfW, height, P) {
  const stamp = wallFrame(g, face, wallPos);
  const yTop = yBot + height;

  stamp(centerU - halfW - 2, yBot - 2, 0, centerU + halfW + 2, yBot, 3, P.oakDark);
  stamp(centerU - halfW - 2, yTop, 0, centerU + halfW + 2, yTop + 2, 3, P.oakDark);
  stamp(centerU - halfW - 2, yBot, 0, centerU - halfW, yTop, 2, P.oakDark);
  stamp(centerU + halfW, yBot, 0, centerU + halfW + 2, yTop, 2, P.oakDark);
  stamp(centerU - halfW + 1, yBot + 1, -1, centerU + halfW - 1, yTop - 1, 0, P.louverShadow);
  for (let y = yBot + 3; y <= yTop - 3; y += 4) {
    stamp(centerU - halfW + 1, y, 0, centerU + halfW - 1, y + 1, 2, P.pineFresh);
  }
  stamp(centerU, yBot + 1, 2, centerU, yTop - 1, 2, P.ironDark, MAT_METAL);
}

function buildWallLantern(g, x, y, z, dx, dz, P) {
  g.box(x, y, z, x + dx * 3, y + 1, z + dz * 3, P.ironDark, MAT_METAL);
  g.box(x + dx * 3 - 1, y - 4, z + dz * 3 - 1, x + dx * 3 + 1, y - 1, z + dz * 3 + 1, P.lanternWarm, MAT_LAMP);
  g.box(x + dx * 3 - 1, y - 5, z + dz * 3 - 1, x + dx * 3 + 1, y - 5, z + dz * 3 + 1, P.ironDark, MAT_METAL);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const P = createPalette(lodLevel);
  const g = grid(216, 182, 184, VS);

  const a = PLAN_A; // 46
  const b = PLAN_B; // 192
  const c = PLAN_C; // 24
  const d = PLAN_D; // 150
  const mid = PLAN_MID; // 119
  const zMid = Z_MID; // 87

  const panes = [];
  const clothRaw = [];

  // =========================================================================
  // 1. 100% SOLID GROUNDED ASHLAR PLINTH & FRONT LOG-INFEED DECK (minY = -1.0m)
  // =========================================================================
  g.box(a - 4, 0, c - 4, b + 4, 6, d + 4, P.stoneDark);
  g.box(a - 2, 7, c - 2, b + 2, GRADE - 2, d + 2, P.stoneMid);
  g.box(a - 3, GRADE - 1, c - 3, b + 3, GRADE, d + 3, P.stoneTrim);

  // Front Loading Deck & Iron-Roller Log Infeed Skidway (z = d..d+22)
  const deckX0 = a + 6; // 52
  const deckX1 = b - 6; // 186
  const deckZ1 = d + 22; // 172
  g.box(deckX0, 0, d, deckX1, GRADE - 1, deckZ1, P.stoneDark);
  g.box(deckX0 + 1, GRADE - 1, d, deckX1 - 1, GRADE, deckZ1 - 1, P.oakHoney);
  // Wide entry steps at front-east center
  for (let s = 0; s < 3; s += 1) {
    const sy = GRADE - 3 + s;
    const sz = deckZ1 + 5 - s * 2;
    g.box(mid - 20, 0, sz, mid + 24, sy, sz + 1, P.stoneTrim);
  }
  // West-front Log Infeed Roller Skidway (x = deckX0 + 6..mid - 24, z = d + 4..deckZ1 + 4)
  const skidX0 = deckX0 + 6; // 58
  const skidX1 = mid - 24; // 95
  g.box(skidX0, GRADE + 1, d + 4, skidX0 + 3, GRADE + 7, deckZ1 + 2, P.oakDark);
  g.box(skidX1 - 3, GRADE + 1, d + 4, skidX1, GRADE + 7, deckZ1 + 2, P.oakDark);
  for (let rz = d + 6; rz <= deckZ1; rz += 6) {
    g.box(skidX0 + 3, GRADE + 5, rz, skidX1 - 3, GRADE + 7, rz + 2, P.steelBlade, MAT_METAL);
  }
  // Staged debarked pine log resting on the iron roller skidway
  g.box(skidX0 + 8, GRADE + 8, d + 6, skidX0 + 18, GRADE + 15, deckZ1 + 1, P.barkLog);
  g.box(skidX0 + 10, GRADE + 9, deckZ1 + 1, skidX0 + 16, GRADE + 14, deckZ1 + 2, P.pineFresh);

  // Interior 1F heavy timber-and-flagstone floor
  g.box(a + 3, GRADE - 1, c + 3, b - 3, GRADE, d - 3, P.oakHoney);

  // =========================================================================
  // 2. WEST FLANK: CLEAN DRY STONE MILLRACE FLUME, WATERWHEEL & CRANK-ROD
  //    (STRICTLY ZERO BAKED WATER VOXELS - DRY CARVED STONE CAVITY ONLY)
  // =========================================================================
  g.box(FLUME_X0, 0, FLUME_Z0, FLUME_X1, GRADE, FLUME_Z1, P.stoneDark);
  // Carve clean dry U-shaped stone flume channel (x = 16..39, y = GRADE - 7..GRADE + 1)
  g.clearBox(16, GRADE - 7, FLUME_Z0 + 2, 39, GRADE + 1, FLUME_Z1 - 2);
  g.box(16, GRADE - 8, FLUME_Z0 + 2, 39, GRADE - 7, FLUME_Z1 - 2, P.flumeBed);
  g.box(FLUME_X0, GRADE + 1, FLUME_Z0, 15, GRADE + 3, FLUME_Z1, P.stoneTrim);
  g.box(40, GRADE + 1, FLUME_Z0, FLUME_X1, GRADE + 3, FLUME_Z1, P.stoneTrim);

  // Elevated dry stone overshot headrace aqueduct (north-west, z = 28..72)
  for (const pz of [30, 56]) {
    g.box(12, GRADE, pz, 18, GRADE + 48, pz + 7, P.stoneMid);
    g.box(34, GRADE, pz, 40, GRADE + 48, pz + 7, P.stoneMid);
  }
  g.box(11, GRADE + 46, 28, 41, GRADE + 54, 72, P.stoneLight);
  g.clearBox(16, GRADE + 50, 30, 36, GRADE + 55, 73);
  g.box(16, GRADE + 49, 30, 36, GRADE + 50, 72, P.flumeBed);
  // Forged-iron sluice gate frame at aqueduct mouth
  g.box(15, GRADE + 50, 68, 17, GRADE + 62, 70, P.ironDark, MAT_METAL);
  g.box(35, GRADE + 50, 68, 37, GRADE + 62, 70, P.ironDark, MAT_METAL);
  g.box(15, GRADE + 60, 68, 37, GRADE + 62, 70, P.oakDark);

  // Giant Exterior Spoked Oak Overshot Waterwheel (center y = 42, z = 94, radius = 26)
  const wheelY = GRADE + 26; // 42
  const wheelZ = 94;
  const wheelR = 26;
  const wheelX0 = 18;
  const wheelX1 = 35;
  for (let dy = -wheelR; dy <= wheelR; dy += 1) {
    for (let dz = -wheelR; dz <= wheelR; dz += 1) {
      const r2 = dy * dy + dz * dz;
      if (r2 >= 21 * 21 && r2 <= wheelR * wheelR) {
        const isOuterBand = r2 >= 24 * 24;
        const col = isOuterBand ? P.ironDark : P.oakDark;
        const mat = isOuterBand ? MAT_METAL : undefined;
        g.box(wheelX0, wheelY + dy, wheelZ + dz, wheelX0 + 2, wheelY + dy, wheelZ + dz, col, mat);
        g.box(wheelX1 - 2, wheelY + dy, wheelZ + dz, wheelX1, wheelY + dy, wheelZ + dz, col, mat);
      }
    }
  }
  const bucketCount = lodLevel >= 1 ? 8 : 12;
  for (let k = 0; k < bucketCount; k += 1) {
    const ang = (k / bucketCount) * Math.PI * 2;
    const py = wheelY + Math.round(Math.sin(ang) * 23);
    const pz = wheelZ + Math.round(Math.cos(ang) * 23);
    g.box(wheelX0 + 2, py - 1, pz - 1, wheelX1 - 2, py + 1, pz + 1, P.pineFresh);
    if (k % 2 === 0 || lodLevel === 0) {
      for (let t = 4; t <= 21; t += 2) {
        const sy = wheelY + Math.round(Math.sin(ang) * t);
        const sz = wheelZ + Math.round(Math.cos(ang) * t);
        g.box(wheelX0 + 1, sy - 1, sz - 1, wheelX0 + 2, sy + 1, sz + 1, P.oakBeam);
        g.box(wheelX1 - 2, sy - 1, sz - 1, wheelX1 - 1, sy + 1, sz + 1, P.oakBeam);
      }
    }
  }
  // Outer bearing pier, forged-iron crank wheel, eccentric crank-pin & connecting rod linkage
  g.box(11, GRADE, wheelZ - 5, 16, wheelY + 5, wheelZ + 5, P.stoneMid);
  g.box(13, wheelY - 4, wheelZ - 4, 17, wheelY + 4, wheelZ + 4, P.ironDark, MAT_METAL);
  g.box(14, wheelY - 2, wheelZ - 2, a + 14, wheelY + 2, wheelZ + 2, P.steelBlade, MAT_METAL);
  // Exterior crank-arm linkage rising from wheel hub into 1F saw-frame drive port
  g.box(36, wheelY - 1, wheelZ + 2, 41, wheelY + 12, wheelZ + 5, P.brassGear, MAT_METAL);
  g.box(38, wheelY + 10, wheelZ + 2, a + 10, wheelY + 13, wheelZ + 5, P.ironDark, MAT_METAL);

  // =========================================================================
  // 3. MAIN T2 SAWMILL SHELL (ASHLAR 1F + JETTIED LOUVERED 2F DRYING LOFT)
  // =========================================================================
  const wallT = 4;
  // 1F Heavy Ashlar Stone Walls (y = GRADE..FLOOR2_Y)
  g.box(a, GRADE, d - wallT + 1, b, FLOOR2_Y, d, P.stoneLight);
  g.box(a, GRADE, c, b, FLOOR2_Y, c + wallT - 1, P.stoneLight);
  g.box(a, GRADE, c, a + wallT - 1, FLOOR2_Y, d, P.stoneLight);
  g.box(b - wallT + 1, GRADE, c, b, FLOOR2_Y, d, P.stoneLight);

  // Heavy Oak Jetty Belt Beam & Corbels at 2F Line
  g.box(a - 2, FLOOR2_Y - 1, c - 2, b + 2, FLOOR2_Y + 2, d + 2, P.oakDark);
  g.clearBox(a + 3, FLOOR2_Y - 1, c + 3, b - 3, FLOOR2_Y + 2, d - 3);
  for (let x = a + 10; x <= b - 10; x += 16) {
    g.box(x - 1, FLOOR2_Y - 5, d + 1, x + 1, FLOOR2_Y - 1, d + 3, P.oakBeam);
    g.box(x - 1, FLOOR2_Y - 5, c - 3, x + 1, FLOOR2_Y - 1, c - 1, P.oakBeam);
  }
  for (let z = c + 12; z <= d - 12; z += 16) {
    g.box(a - 3, FLOOR2_Y - 5, z - 1, a - 1, FLOOR2_Y - 1, z + 1, P.oakBeam);
    g.box(b + 1, FLOOR2_Y - 5, z - 1, b + 3, FLOOR2_Y - 1, z + 1, P.oakBeam);
  }

  // 2F Timber-Sided Board-Drying Loft Walls (y = FLOOR2_Y + 1..PLATE)
  g.box(a, FLOOR2_Y + 1, d - wallT + 1, b, PLATE, d, P.pineSiding);
  g.box(a, FLOOR2_Y + 1, c, b, PLATE, c + wallT - 1, P.pineSiding);
  g.box(a, FLOOR2_Y + 1, c, a + wallT - 1, PLATE, d, P.pineSiding);
  g.box(b - wallT + 1, FLOOR2_Y + 1, c, b, PLATE, d, P.pineSiding);

  // Upper Wall-Plate Beam
  g.box(a - 2, PLATE - 2, c - 2, b + 2, PLATE + 1, d + 2, P.oakDark);
  g.clearBox(a + 3, PLATE - 2, c + 3, b - 3, PLATE + 1, d - 3);

  // =========================================================================
  // 4. FOUR-FACADE STEPPED BUTTRESSES & HALF-TIMBERED WIND-BRACING
  // =========================================================================
  const fFront = wallFrame(g, 'front', d);
  const fRear = wallFrame(g, 'rear', c);
  const fLeft = wallFrame(g, 'left', a);
  const fRight = wallFrame(g, 'right', b);

  for (const bx of [a + 2, a + 46, b - 46, b - 2]) {
    steppedPier(fFront, { center: bx, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: P.stoneMid, trim: P.stoneDark });
    steppedPier(fRear, { center: bx, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: P.stoneMid, trim: P.stoneDark });
    fFront(bx - 2, FLOOR2_Y + 2, 0, bx + 2, PLATE, 2, P.oakDark);
    fRear(bx - 2, FLOOR2_Y + 2, 0, bx + 2, PLATE, 2, P.oakDark);
  }
  for (const bz of [c + 2, c + 40, d - 40, d - 2]) {
    steppedPier(fLeft, { center: bz, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: P.stoneMid, trim: P.stoneDark });
    steppedPier(fRight, { center: bz, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: P.stoneMid, trim: P.stoneDark });
    fLeft(bz - 2, FLOOR2_Y + 2, 0, bz + 2, PLATE, 2, P.oakDark);
    fRight(bz - 2, FLOOR2_Y + 2, 0, bz + 2, PLATE, 2, P.oakDark);
  }
  const yRail2F = FLOOR2_Y + 22;
  fFront(a, yRail2F, 1, b, yRail2F + 2, 2, P.oakDark);
  fRear(a, yRail2F, 1, b, yRail2F + 2, 2, P.oakDark);
  fLeft(c, yRail2F, 1, d, yRail2F + 2, 2, P.oakDark);
  fRight(c, yRail2F, 1, d, yRail2F + 2, 2, P.oakDark);

  // =========================================================================
  // 5. FRONT ARCHED SAWMILL PORTAL, OVERHANGING LOADING CANOPY & HOIST JIB
  // =========================================================================
  const doorSpring = GRADE + DOOR_H - 12;
  g.clearBox(mid - DOOR_HALF, GRADE + 1, d - 6, mid + DOOR_HALF, doorSpring, d + 4);
  for (let dx = -DOOR_HALF; dx <= DOOR_HALF; dx += 1) {
    const hArc = Math.floor(Math.sqrt(Math.max(0, DOOR_HALF * DOOR_HALF - dx * dx)) * 0.65);
    g.clearBox(mid + dx, doorSpring, d - 6, mid + dx, doorSpring + hArc, d + 4);
  }
  g.box(mid - DOOR_HALF - 3, GRADE + 1, d - 1, mid - DOOR_HALF - 1, doorSpring + 2, d + 3, P.stoneTrim);
  g.box(mid + DOOR_HALF + 1, GRADE + 1, d - 1, mid + DOOR_HALF + 3, doorSpring + 2, d + 3, P.stoneTrim);
  archRing(fFront, {
    center: mid,
    spring: doorSpring,
    radius: DOOR_HALF,
    thickness: 3,
    depth: 3,
    stone: P.stoneTrim,
    joint: P.stoneDark,
    key: P.brassGear,
  });
  // Folded-back heavy iron-banded sawmill double doors
  g.box(mid - DOOR_HALF, GRADE + 1, d - 11, mid - DOOR_HALF + 2, doorSpring - 2, d - 3, P.oakDark);
  g.box(mid + DOOR_HALF - 2, GRADE + 1, d - 11, mid + DOOR_HALF, doorSpring - 2, d - 3, P.oakDark);

  // Overhanging Timber Loading Canopy spanning front log-infeed deck (z = d + 1..deckZ1)
  const canY = FLOOR2_Y - 4; // 65
  for (const px of [deckX0 + 4, mid - 24, mid + 24, deckX1 - 4]) {
    g.box(px - 2, GRADE + 1, deckZ1 - 4, px + 2, GRADE + 6, deckZ1, P.stoneMid);
    g.box(px - 1, GRADE + 7, deckZ1 - 3, px + 1, canY - 2, deckZ1 - 1, P.oakDark);
    g.box(px - 5, canY - 8, deckZ1 - 3, px + 5, canY - 5, deckZ1 - 1, P.oakBeam);
  }
  g.box(deckX0 + 2, canY - 3, deckZ1 - 4, deckX1 - 2, canY, deckZ1, P.oakDark);
  for (let dz = 0; dz <= 22; dz += 2) {
    const ry = canY + 8 - Math.floor(dz * 0.36);
    g.box(deckX0, ry - 1, d + 1 + dz, deckX1, ry + 1, d + 2 + dz, P.roofSlate);
  }
  buildWallLantern(g, mid - 22, GRADE + 38, d + 1, 0, 1, P);
  buildWallLantern(g, mid + 22, GRADE + 38, d + 1, 0, 1, P);

  // =========================================================================
  // 6. STEEP SLATE GABLE ROOF, RIDGE VENTILATOR & FRONT TIMBER HOIST DORMER
  // =========================================================================
  const roofRise = 42; // ridge at PLATE + 42 = 156
  const halfDepth = Math.floor((d - c) / 2); // 63
  for (let dy = 0; dy <= roofRise; dy += 2) {
    const zOff = Math.round(((roofRise - dy) / roofRise) * (halfDepth + 7));
    const y = PLATE + dy;
    if (zOff >= 2) {
      const z0Wall = Math.max(c, zMid - zOff + 5);
      const z1Wall = Math.min(d, zMid + zOff - 5);
      if (z1Wall > z0Wall) {
        g.box(a, y, z0Wall, a + 3, y + 1, z1Wall, P.pineSiding);
        g.box(b - 3, y, z0Wall, b, y + 1, z1Wall, P.pineSiding);
      }
    }
    const zSouth = zMid + zOff;
    const zNorth = zMid - zOff;
    g.box(a - 7, y, zSouth - 3, b + 7, y + 2, zSouth + 2, P.roofSlate);
    g.box(a - 7, y, zNorth - 2, b + 7, y + 2, zNorth + 3, P.roofSlate);
  }
  g.box(a - 8, PLATE + roofRise + 1, zMid - 2, b + 8, PLATE + roofRise + 4, zMid + 2, P.ridgeCap);

  // Raised Roof-Ridge Drying Ventilator Cupola (x = mid - 24..mid + 24, y = 152..170)
  const ventY0 = PLATE + roofRise - 4; // 152
  const ventY1 = ventY0 + 14; // 166
  g.box(mid - 24, ventY0, zMid - 10, mid + 24, ventY1, zMid + 10, P.oakDark);
  for (let vx = mid - 20; vx <= mid + 20; vx += 6) {
    g.box(vx, ventY0 + 4, zMid - 11, vx + 3, ventY1 - 3, zMid + 11, P.pineFresh);
  }
  for (let py = 0; py <= 8; py += 2) {
    const hs = Math.round(((8 - py) / 8) * 13);
    g.box(mid - 26, ventY1 + py, zMid - hs, mid + 26, ventY1 + py + 2, zMid + hs, P.roofDark);
  }

  // Front Cantilevered Timber Hoist Dormer & Crane Jib (x = mid - 14..mid + 14)
  g.box(mid - 14, PLATE + 2, d - 8, mid + 14, PLATE + 22, d + 6, P.pineSiding);
  for (let py = 0; py <= 12; py += 2) {
    const hs = Math.round(((12 - py) / 12) * 16);
    g.box(mid - hs, PLATE + 22 + py, d - 10, mid + hs, PLATE + 24 + py, d + 8, P.roofDark);
  }
  g.box(mid - 2, PLATE + 24, d - 2, mid + 2, PLATE + 27, d + 20, P.oakDark);
  g.box(mid - 1, PLATE + 18, d + 15, mid + 1, PLATE + 23, d + 19, P.brassGear, MAT_METAL);

  // =========================================================================
  // 7. FOUR-FACADE WINDOWS, 2F DRYING LOUVERS & FORESTRY GUILD BANNERS
  // =========================================================================
  // Front flanking bays: 1F windows + 2F drying louvers
  for (const fx of [a + 24, b - 24]) {
    buildSawmillWindow(g, 'front', d, fx, GRADE + 16, 7, 26, P, panes, 0xd8ecf5);
    buildDryingLouver(g, 'front', d, fx, FLOOR2_Y + 12, 8, 24, P);
  }
  buildSawmillWindow(g, 'front', d, mid, FLOOR2_Y + 12, 9, 24, P, panes, 0xf2dfaa);

  // Rear facade: 1F windows + 2F alternating louvers & central glazed window
  for (const rx of [a + 24, mid, b - 24]) {
    buildSawmillWindow(g, 'rear', c, rx, GRADE + 16, 7, 26, P, panes, 0xd8ecf5);
  }
  buildDryingLouver(g, 'rear', c, a + 24, FLOOR2_Y + 12, 8, 24, P);
  buildSawmillWindow(g, 'rear', c, mid, FLOOR2_Y + 12, 8, 24, P, panes, 0xf2dfaa);
  buildDryingLouver(g, 'rear', c, b - 24, FLOOR2_Y + 12, 8, 24, P);
  buildWallLantern(g, mid - 22, GRADE + 38, c - 1, 0, -1, P);
  buildWallLantern(g, mid + 22, GRADE + 38, c - 1, 0, -1, P);

  // East facade: 1F windows + 2F board-drying louvers & gable loft window
  for (const ez of [c + 22, zMid, d - 22]) {
    buildSawmillWindow(g, 'right', b, ez, GRADE + 16, 7, 26, P, panes, 0xd8ecf5);
    if (ez === zMid) {
      buildSawmillWindow(g, 'right', b, ez, FLOOR2_Y + 12, 7, 24, P, panes, 0xf2dfaa);
    } else {
      buildDryingLouver(g, 'right', b, ez, FLOOR2_Y + 12, 8, 24, P);
    }
  }
  buildSawmillWindow(g, 'right', b, zMid, PLATE + 8, 8, 20, P, panes, 0xf4e3b0);
  buildWallLantern(g, b + 1, GRADE + 38, zMid - 18, 1, 0, P);
  buildWallLantern(g, b + 1, GRADE + 38, zMid + 18, 1, 0, P);

  // West facade (above waterwheel): 2F drying louvers & gable loft window
  buildSawmillWindow(g, 'left', a, d - 20, GRADE + 16, 6, 24, P, panes, 0xd8ecf5);
  buildDryingLouver(g, 'left', a, c + 22, FLOOR2_Y + 12, 8, 24, P);
  buildSawmillWindow(g, 'left', a, zMid, FLOOR2_Y + 12, 7, 24, P, panes, 0xf2dfaa);
  buildDryingLouver(g, 'left', a, d - 22, FLOOR2_Y + 12, 8, 24, P);
  buildSawmillWindow(g, 'left', a, zMid, PLATE + 8, 8, 20, P, panes, 0xf4e3b0);

  // Forestry guild banners & canvas sawdust curtains (clothParts)
  for (const bx of [mid - 44, mid + 44]) {
    g.box(bx - 5, canY - 2, deckZ1 - 2, bx + 5, canY - 2, deckZ1 - 2, P.oakDark);
  }
  clothRaw.push(
    { gx: mid - 44, gy: canY - 11, gz: deckZ1 - 1.5, size: [0.70, 1.10], tint: 0xd9c8a4 },
    { gx: mid + 44, gy: canY - 11, gz: deckZ1 - 1.5, size: [0.70, 1.10], tint: 0xd9c8a4 },
    { gx: mid - 24, gy: FLOOR2_Y + 14, gz: d + 3.5, size: [0.58, 1.3], tint: 0x355c3c },
    { gx: mid + 24, gy: FLOOR2_Y + 14, gz: d + 3.5, size: [0.58, 1.3], tint: 0xd4a442 },
    { gx: b + 3.5, gy: FLOOR2_Y - 10, gz: zMid - 20, rot: [0, Math.PI * 0.5, 0], size: [0.58, 1.3], tint: 0x355c3c },
    { gx: b + 3.5, gy: FLOOR2_Y - 10, gz: zMid + 20, rot: [0, Math.PI * 0.5, 0], size: [0.58, 1.3], tint: 0xd4a442 }
  );

  // =========================================================================
  // 8. WALKABLE TWO-STORY INTERIOR: RECIPROCATING FRAME SAW & 18-TREAD STAIR
  // =========================================================================
  g.box(a + 3, FLOOR2_Y - 2, c + 3, b - 3, FLOOR2_Y, d - 3, P.oakHoney);
  for (let x = a + 16; x <= b - 16; x += 20) {
    g.box(x - 1, FLOOR2_Y - 5, c + 4, x + 1, FLOOR2_Y - 3, d - 4, P.oakDark);
  }

  // Interior West-Wall Reciprocating Iron Frame-Saw Rig (x = a + 8..a + 26, z = 78..108, keeping center wide open!)
  const sawX = a + 16; // 62
  // Heavy oak saw-gate upright posts & crosshead
  g.box(sawX - 7, GRADE + 1, wheelZ - 10, sawX - 4, GRADE + 42, wheelZ - 7, P.oakDark);
  g.box(sawX + 4, GRADE + 1, wheelZ - 10, sawX + 7, GRADE + 42, wheelZ - 7, P.oakDark);
  g.box(sawX - 8, GRADE + 40, wheelZ - 11, sawX + 8, GRADE + 43, wheelZ - 6, P.oakDark);
  // Forged-steel reciprocating vertical sawblade & brass flywheel
  g.box(sawX - 1, GRADE + 14, wheelZ - 9, sawX + 1, GRADE + 38, wheelZ - 8, P.steelBlade, MAT_METAL);
  g.box(a + 6, wheelY - 7, wheelZ - 7, a + 9, wheelY + 7, wheelZ + 7, P.brassGear, MAT_METAL);
  // Low timber saw-carriage bed extending along west-north bay
  g.box(sawX - 6, GRADE + 1, wheelZ - 26, sawX + 6, GRADE + 11, wheelZ + 12, P.oakBeam);
  g.box(sawX - 4, GRADE + 12, wheelZ - 22, sawX + 4, GRADE + 16, wheelZ + 8, P.pineFresh);

  // Solid 18-tread walkable oak staircase along east interior wall (ascending North)
  const stairX0 = b - 4 - STAIR_WIDTH; // 172
  const stairX1 = stairX0 + STAIR_WIDTH - 1; // 187
  const stairStartZ = d - 12; // 138
  const stairEndZ = stairStartZ - TREADS * STAIR_RUN; // 66
  g.clearBox(stairX0 - 1, FLOOR2_Y - 5, stairEndZ - 2, stairX1 + 1, FLOOR2_Y + 2, stairStartZ + 2);
  for (let i = 0; i < TREADS; i += 1) {
    const ty = GRADE + 2 + i * STAIR_RISE;
    const tz = stairStartZ - i * STAIR_RUN;
    g.box(stairX0, GRADE, tz - STAIR_RUN + 1, stairX1, ty, tz, P.oakBeam);
    g.box(stairX0, ty, tz - STAIR_RUN + 1, stairX1, ty, tz, P.pineFresh);
  }
  // 2F stairwell protective oak balustrade
  g.box(stairX0 - 2, FLOOR2_Y + 1, stairEndZ, stairX0 - 1, FLOOR2_Y + 13, stairStartZ, P.oakDark);
  g.clearBox(stairX0 - 2, FLOOR2_Y + 3, stairEndZ + 4, stairX0 - 1, FLOOR2_Y + 11, stairStartZ - 4);
  for (let bz = stairEndZ + 8; bz <= stairStartZ - 8; bz += 10) {
    g.box(stairX0 - 2, FLOOR2_Y + 1, bz, stairX0 - 1, FLOOR2_Y + 12, bz + 1, P.oakBeam);
  }

  // =========================================================================
  // 9. INSPECT GRID, COORDINATE NORMALIZATION & DIRECT BUFFER Y ALIGNMENT
  // =========================================================================
  ctx.inspectGrid?.(g, 'root');

  const occ = (() => {
    let minX = g.dimX;
    let maxX = -1;
    let minY = g.dimY;
    let maxY = -1;
    let minZ = g.dimZ;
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
      maxX,
      minY,
      maxY,
      minZ,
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
  const rx1 = lx(b - 4);
  const rz0 = lz(c + 5);
  const rz1 = lz(d - 4);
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
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: +(DOOR_HALF * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });

  const stairs = Object.freeze({
    type: 'straight_oak_sawmill_stair',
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
        id: 'waterwheel_reciprocating_sawmill_hall_1f',
        kind: 'territory_lumber_t2_ground',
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
        id: 'louvered_board_drying_loft_2f',
        kind: 'territory_lumber_t2_loft',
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
        tint: p.tint ?? 0xe8d8a4,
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
        amplitude: cp.amplitude ?? 0.065,
        phase: cp.phase ?? +(idx * 0.71).toFixed(2),
      })
    )
  );

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'overshot_sawmill_waterwheel',
      motion: 'rotate',
      pivot: Object.freeze([lx((wheelX0 + wheelX1) * 0.5), ly(wheelY), lz(wheelZ)]),
      axis: Object.freeze([1, 0, 0]),
      speedRadPerSec: 0.75,
    }),
    Object.freeze({
      id: 'reciprocating_frame_saw_crank',
      motion: 'reciprocate',
      pivot: Object.freeze([lx(sawX), ly(GRADE + 26), lz(wheelZ - 8)]),
      axis: Object.freeze([0, 1, 0]),
      amplitudeMeters: 0.25,
      frequencyHz: 1.2,
    }),
  ]);

  const builtWaterBasins = Object.freeze([
    Object.freeze({
      id: 'sawmill_west_stone_millrace',
      dryCarved: true,
      floorY: FLUME_FLOOR_Y_M,
      rimY: FLUME_RIM_Y_M,
      bounds: Object.freeze({
        minX: lx(16),
        maxX: lx(39),
        minZ: lz(FLUME_Z0 + 2),
        maxZ: lz(FLUME_Z1 - 2),
      }),
      outlet: Object.freeze({ x: lx(27.5), y: FLUME_FLOOR_Y_M, z: lz(FLUME_Z1 - 2) }),
    }),
    Object.freeze({
      id: 'sawmill_overshot_headrace_channel',
      dryCarved: true,
      floorY: AQUEDUCT_FLOOR_Y_M,
      rimY: AQUEDUCT_RIM_Y_M,
      bounds: Object.freeze({
        minX: lx(16),
        maxX: lx(36),
        minZ: lz(30),
        maxZ: lz(72),
      }),
      outlet: Object.freeze({ x: lx(26), y: AQUEDUCT_FLOOR_Y_M, z: lz(72) }),
    }),
  ]);

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    shellSpec,
    stairwell: stairs,
    waterBasins: builtWaterBasins,
    kineticMetadata,
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: mid, z: c + 28, tag: 'planing_workbench_zone', reservedOnly: true }),
      Object.freeze({ floor: 1, x: mid, z: zMid, tag: 'lumber_drying_rack_bay', reservedOnly: true }),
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
    kineticParts: Object.freeze([]),
    kineticMetadata,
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
  h.kineticMetadata = kineticMetadata;
  h.fluidContainers = fluidContainers;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: spec.waterBasin.id,
    kind: 'stone_millrace',
    closedShell: true,
    initialMass: 0,
    floorY: spec.waterBasin.floorY,
    rimY: spec.waterBasin.rimY,
    maxFillY: spec.waterBasin.rimY - 0.08,
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.5, y: spec.waterBasin.floorY, z: -2.0 }),
      max: Object.freeze({ x: -4.1, y: spec.waterBasin.rimY, z: 3.125 }),
    }),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'lumber_mill_south_porch',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.7 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.1 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.1 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'town_lumber_mill',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'lumber_mill_station',
      kind: 'station',
      domain: 'lumber',
      socket: 'lumber_mill_south_porch',
      at: Object.freeze([0, 0, 4.1]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.94,10.07,10.25],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"waterwheel_reciprocating_sawmill_hall_1f","floorId":0,"floorY":0,"ceiling":3.4,"kind":"sawmill","x":0,"z":0,"hx":4,"hz":3.4}],"connectors":[],"targets":[{"id":"target_lumber_mill","kind":"lumber","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"waterwheel_reciprocating_sawmill_hall_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"waterwheel_reciprocating_sawmill_hall_1f","floorId":0,"floorY":0,"ceiling":3.4,"kind":"sawmill","x":-1.8225,"z":0,"hx":2.1775,"hz":3.4},{"roomId":"waterwheel_reciprocating_sawmill_hall_1f_alcove","floorId":0,"floorY":0,"ceiling":3.4,"kind":"alcove","x":2.3025,"z":0,"hx":1.6975,"hz":3.4}],"connectors":[{"id":"door_alt_waterwheel_reciprocating_sawmill_hall_1f_alcove","kind":"doorway","from":"waterwheel_reciprocating_sawmill_hall_1f","to":"waterwheel_reciprocating_sawmill_hall_1f_alcove","points":[[-0.516,0,0],[1.284,0,0]]}],"targets":[{"id":"target_lumber_mill","kind":"lumber","at":[-1.8225,0,0]},{"id":"waterwheel_reciprocating_sawmill_hall_1f_alcove_target","kind":"room","at":[2.3025,0,0]}],"parts":[{"id":"finish_trim","roomId":"waterwheel_reciprocating_sawmill_hall_1f"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
    if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
