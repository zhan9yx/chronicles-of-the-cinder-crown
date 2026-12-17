/**
 * @file src/content/packs/settlement_layouts/p4s2_pastoral_hamlet.js
 * Phase 4 (Wave P4B02 Seat neon04) Complex Precinct Upgrade Module:
 * `c1_settle_planner_pastoral_hamlet` (Pastoral River-Valley Hamlet Precinct / 河谷田园农牧村落建筑群)
 *
 * Complex Precinct Architecture & Craft Systems:
 *  1. Grounded Pastoral Courtyard & Stone Perimeter (y = 0..5, flush bufMinY === 0):
 *     Mossy dry-stone perimeter walls, cobble village green forecourt, unobstructed South (+Z)
 *     central village lane, rustic harvest hay-cart, and warm village square lantern post.
 *  2. Half-Timbered Village Elder Assembly Barn & 2F Granary Loft (1F y = 6..41, 2F y = 42..72):
 *     Warm sandstone plinth, cream lime-plaster upper walls, dark-oak half-timber framing on all
 *     four facades, unobstructed South/North barn doorways with swinging oak gate leaf
 *     (`hamlet_barn_gate_leaf`), central carved Hamlet Topographic Sand-Table, 18-step continuous
 *     East stone-and-timber granary staircase (`levels_disconnected = false`), 2F overhanging
 *     hay-hoist loft balcony (`hamlet_loft_hoist_jib`), and watertight golden-thatch gable roof
 *     crowned by crossed ridge pins and rotating barn wind vane (`hamlet_rooster_vane`).
 *  3. Village Spring Well & WaterLayout v2 Basin (West Forecourt):
 *     Carved stone village spring basin (`village_spring_basin`) with iron-framed well arch,
 *     rotating timber windlass drum (`hamlet_well_windlass`), and spring spout (`well_spout_pour`).
 *  4. Static Top-Level Contracts:
 *     Exports `entryId`, `spec`, `facadePlan`, `interiorMeta`, `waterLayout`, `furnishingMeta`,
 *     `kineticParts`, and `atomicSpec` (`version: 1`) passing `readAtomicSpec(entry)` and
 *     `readWaterLayout(entry.waterLayout)` without invoking `build()`.
 */

import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_settle_planner_pastoral_hamlet';

const VS = 0.1; // 0.10m per voxel -> 15.2m x 11.4m x 13.6m pastoral hamlet precinct
const DIM_X = 160;
const DIM_Y = 120;
const DIM_Z = 144;

// Exact occupied outer bounds: x = 4..155, y = 0..113, z = 4..139
const OCC_MIN_X = 4;
const OCC_MAX_X = 155;
const OCC_MIN_Z = 4;
const OCC_MAX_Z = 139;
const CENTER_X = (OCC_MIN_X + OCC_MAX_X + 1) * 0.5; // 80.0
const CENTER_Z = (OCC_MIN_Z + OCC_MAX_Z + 1) * 0.5; // 72.0

// Key structural elevations (voxels)
const DECK_Y = 5; // 0.50m village green & 1F barn floor
const FLOOR2_Y = 41; // 4.10m 2F granary & council loft floor
const EAVES2_Y = 72; // 7.20m eaves plate
const RIDGE_Y = 104; // 10.40m thatched roof ridge
const VANE_Y = 111; // 11.10m ridge wind-vane pivot

// Main assembly barn plan bounds (for facadePlan)
const PLAN_A = 20;
const PLAN_B = 140;
const PLAN_C = 14;
const PLAN_D = 78;
const MID_X = 80;

const MAT_STONE = 'stone_masonry';
const MAT_WOOD = 'timber_oak';
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';
const MAT_WATER = 'water_surface';

// Immediate paint() calls with integer hex values (>= 12 distinct colors)
const PAL = Object.freeze({
  sandstone: 0xd4be96,
  mossStone: 0x7d8471,
  paleAshlar: 0xe3dac6,
  cobbleWarm: 0x918878,
  limePlaster: 0xf0e7d5,
  darkOak: 0x4d321e,
  camphorWood: 0x7c5330,
  pinePlank: 0xb88b54,
  goldenThatch: 0xcfa44e,
  thatchShade: 0xa67e35,
  meadowMoss: 0x5c8546,
  wroughtIron: 0x3b4046,
  brassWarm: 0xc99c44,
  springWater: 0x2c839e,
  lanternGlow: 0xffcf6e,
  bannerGreen: 0x3e7343,
  bannerGold: 0xd9a12b,
  bannerTerracotta: 0xb04832,
});

const PAINT_SAND = paint('ashlar', PAL.sandstone);
const PAINT_MOSS = paint('ashlar', PAL.mossStone);
const PAINT_ASHLAR = paint('ashlar', PAL.paleAshlar);
const PAINT_COBBLE = paint('ashlar', PAL.cobbleWarm);
const PAINT_PLASTER = paint('plaster', PAL.limePlaster);
const PAINT_OAK = paint('timber', PAL.darkOak);
const PAINT_CAMPHOR = paint('timber', PAL.camphorWood);
const PAINT_PINE = paint('timber', PAL.pinePlank);
const PAINT_THATCH = paint('thatch', PAL.goldenThatch);
const PAINT_THATCH_DARK = paint('thatch', PAL.thatchShade);
const PAINT_IRON = paint('metal', PAL.wroughtIron);
const PAINT_BRASS = paint('metal', PAL.brassWarm);

function toLX(gx) {
  return +((gx - CENTER_X) * VS).toFixed(4);
}
function toLY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLZ(gz) {
  return +((gz - CENTER_Z) * VS).toFixed(4);
}

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID_X,
  grade: DECK_Y,
  plate: EAVES2_Y,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'pastoral_hamlet',
  category: 'complex',
  stories: 2,
  voxelSizeMeters: VS,
  grade: DECK_Y,
  plate: EAVES2_Y,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  minY: 0,
  groundOffsetY: 0,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([3.6, 3.1]),
  door: Object.freeze({
    face: 'front',
    x: toLX(80),
    y: toLY(DECK_Y + 1),
    z: toLZ(78),
    widthMeters: 2.8,
    heightMeters: 2.6,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_elder_assembly_barn',
      name: '一层村长议事与沙盘谷仓厅',
      story: 1,
      floorY: toLY(DECK_Y + 1),
      ceilingY: toLY(FLOOR2_Y - 1),
      bounds: Object.freeze({
        minX: toLX(24),
        maxX: toLX(136),
        minZ: toLZ(18),
        maxZ: toLZ(74),
      }),
    }),
    Object.freeze({
      id: 'upper_granary_harvest_loft',
      name: '二层储粮与谷物晾晒阁楼',
      story: 2,
      floorY: toLY(FLOOR2_Y + 1),
      ceilingY: toLY(EAVES2_Y - 1),
      bounds: Object.freeze({
        minX: toLX(24),
        maxX: toLX(136),
        minZ: toLZ(18),
        maxZ: toLZ(74),
      }),
    }),
  ]),
});

// WaterLayout v2: carved stone village spring well basin (x = 22..44, z = 102..124) + pouring spout
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'village_spring_basin',
      outlineXZ: Object.freeze([
        Object.freeze([toLX(24), toLZ(104)]),
        Object.freeze([toLX(42), toLZ(104)]),
        Object.freeze([toLX(42), toLZ(122)]),
        Object.freeze([toLX(24), toLZ(122)]),
      ]),
      bottomY: 0.6,
      levelY: 1.05,
      rimY: 1.3,
      waveM: 0.03,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'well_spout_pour',
      kind: 'pour',
      source: Object.freeze([toLX(33), 1.65, toLZ(108)]),
      receiver: 'village_spring_basin',
      landingXZ: Object.freeze([toLX(33), toLZ(113)]),
      widthM: 0.25,
    }),
  ]),
});

// Static top-level kineticParts (4 real named movable submeshes, strict schema)
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'hamlet_barn_gate_leaf',
    node: 'hamlet_barn_gate_leaf',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLX(66), toLY(DECK_Y + 1), toLZ(77)]),
    position: Object.freeze([toLX(66), toLY(DECK_Y + 1), toLZ(77)]),
    rangeRad: 1.4,
    speed: 0.9,
  }),
  Object.freeze({
    id: 'hamlet_loft_hoist_jib',
    node: 'hamlet_loft_hoist_jib',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLX(80), toLY(EAVES2_Y - 4), toLZ(79)]),
    position: Object.freeze([toLX(80), toLY(EAVES2_Y - 4), toLZ(79)]),
    rangeRad: 0.85,
    speed: 0.7,
  }),
  Object.freeze({
    id: 'hamlet_well_windlass',
    node: 'hamlet_well_windlass',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLX(33), toLY(DECK_Y + 23), toLZ(113)]),
    position: Object.freeze([toLX(33), toLY(DECK_Y + 23), toLZ(113)]),
    speed: 0.75,
  }),
  Object.freeze({
    id: 'hamlet_rooster_vane',
    node: 'hamlet_rooster_vane',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLX(80), toLY(VANE_Y), toLZ(46)]),
    position: Object.freeze([toLX(80), toLY(VANE_Y), toLZ(46)]),
    speed: 0.85,
  }),
]);

function makeSocket(id, ax, ay, az, cx, cy, cz, ex, ey, ez, part) {
  const rec = {
    id,
    approachLocal: Object.freeze({ position: Object.freeze({ x: ax, y: ay, z: az }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: cx, y: cy, z: cz }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: ex, y: ey, z: ez }) }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({ slots: 24 }),
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_barn_gate',
      toLX(80), toLY(DECK_Y + 1), toLZ(86),
      toLX(74), toLY(DECK_Y + 1), toLZ(79),
      toLX(80), toLY(DECK_Y + 1), toLZ(88),
      'hamlet_barn_gate_leaf',
    ),
    makeSocket(
      'sock_sand_table',
      toLX(80), toLY(DECK_Y + 1), toLZ(62),
      toLX(80), toLY(DECK_Y + 1), toLZ(56),
      toLX(80), toLY(DECK_Y + 1), toLZ(64),
    ),
    makeSocket(
      'sock_grain_storage',
      toLX(40), toLY(DECK_Y + 1), toLZ(48),
      toLX(36), toLY(DECK_Y + 1), toLZ(38),
      toLX(40), toLY(DECK_Y + 1), toLZ(50),
    ),
    makeSocket(
      'sock_village_well',
      toLX(50), toLY(DECK_Y + 1), toLZ(113),
      toLX(45), toLY(DECK_Y + 1), toLZ(113),
      toLX(52), toLY(DECK_Y + 1), toLZ(113),
    ),
    makeSocket(
      'sock_loft_hoist',
      toLX(80), toLY(FLOOR2_Y + 1), toLZ(68),
      toLX(80), toLY(FLOOR2_Y + 1), toLZ(74),
      toLX(80), toLY(FLOOR2_Y + 1), toLZ(66),
      'hamlet_loft_hoist_jib',
    ),
    makeSocket(
      'sock_square_lantern',
      toLX(100), toLY(DECK_Y + 1), toLZ(96),
      toLX(103), toLY(DECK_Y + 1), toLZ(96),
      toLX(98), toLY(DECK_Y + 1), toLZ(96),
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_barn_gate',
      kind: 'door',
      socket: 'sock_barn_gate',
      node: 'hamlet_barn_gate_leaf',
      at: Object.freeze([toLX(66), toLY(DECK_Y + 1), toLZ(77)]),
    }),
    Object.freeze({
      id: 'port_hamlet_sand_table',
      kind: 'station',
      domain: 'cartography',
      socket: 'sock_sand_table',
      at: Object.freeze([toLX(80), toLY(DECK_Y + 11), toLZ(48)]),
    }),
    Object.freeze({
      id: 'port_granary_sacks',
      kind: 'storage',
      socket: 'sock_grain_storage',
      at: Object.freeze([toLX(34), toLY(DECK_Y + 8), toLZ(32)]),
      accepts: Object.freeze(['grain', 'produce', 'supply', 'seed']),
      slots: 24,
    }),
    Object.freeze({
      id: 'port_village_well',
      kind: 'water',
      socket: 'sock_village_well',
      at: Object.freeze([toLX(33), toLY(DECK_Y + 8), toLZ(113)]),
    }),
    Object.freeze({
      id: 'port_loft_hay_hoist',
      kind: 'control',
      socket: 'sock_loft_hoist',
      node: 'hamlet_loft_hoist_jib',
      at: Object.freeze([toLX(80), toLY(FLOOR2_Y + 14), toLZ(76)]),
    }),
    Object.freeze({
      id: 'port_square_lantern',
      kind: 'light',
      socket: 'sock_square_lantern',
      at: Object.freeze([toLX(104), toLY(DECK_Y + 18), toLZ(96)]),
    }),
  ]),
});

function buildCourtyardWellAndCart(g) {
  // Full-perimeter flush cobble & sandstone yard slab (y = 0..DECK_Y, exact bounds 4..155, 4..139)
  g.box(OCC_MIN_X, 0, OCC_MIN_Z, OCC_MAX_X, DECK_Y, OCC_MAX_Z, PAINT_COBBLE, MAT_STONE);
  // Subtle grassy village-green border pads flanking South entrance
  g.box(10, DECK_Y, 86, 56, DECK_Y, 132, PAL.meadowMoss, MAT_STONE);
  g.box(104, DECK_Y, 86, 149, DECK_Y, 132, PAL.meadowMoss, MAT_STONE);

  // Low mossy dry-stone pastoral perimeter walls (North, West, East, leaving South lane x = 58..102 open!)
  g.box(8, DECK_Y + 1, 6, 151, DECK_Y + 9, 9, PAINT_MOSS, MAT_STONE);
  g.box(8, DECK_Y + 1, 9, 11, DECK_Y + 9, 134, PAINT_MOSS, MAT_STONE);
  g.box(148, DECK_Y + 1, 9, 151, DECK_Y + 9, 134, PAINT_MOSS, MAT_STONE);
  g.box(8, DECK_Y + 1, 132, 56, DECK_Y + 8, 135, PAINT_MOSS, MAT_STONE);
  g.box(104, DECK_Y + 1, 132, 151, DECK_Y + 8, 135, PAINT_MOSS, MAT_STONE);
  // Twin timber entrance gateposts flanking South village lane (x = 56 & 104, z = 132..135)
  for (const gx of [55, 103]) {
    g.box(gx, DECK_Y + 1, 131, gx + 3, DECK_Y + 22, 135, PAINT_OAK, MAT_WOOD);
    g.box(gx - 1, DECK_Y + 22, 130, gx + 4, DECK_Y + 24, 136, PAINT_ASHLAR, MAT_STONE);
  }

  // Forecourt West: Carved Stone Village Spring Well & Basin (x = 21..45, z = 101..125)
  g.box(21, DECK_Y + 1, 101, 45, DECK_Y + 8, 125, PAINT_ASHLAR, MAT_STONE);
  g.clearBox(24, DECK_Y + 2, 104, 42, DECK_Y + 9, 122);
  g.box(24, DECK_Y + 2, 104, 42, DECK_Y + 5, 122, PAL.springWater, MAT_WATER);
  // Well rim coping & iron windlass arch spanning x = 22..44 at z = 112..114
  g.box(21, DECK_Y + 8, 101, 45, DECK_Y + 8, 103, PAINT_MOSS, MAT_STONE);
  g.box(21, DECK_Y + 8, 123, 45, DECK_Y + 8, 125, PAINT_MOSS, MAT_STONE);
  g.box(21, DECK_Y + 8, 101, 23, DECK_Y + 8, 125, PAINT_MOSS, MAT_STONE);
  g.box(43, DECK_Y + 8, 101, 45, DECK_Y + 8, 125, PAINT_MOSS, MAT_STONE);
  // Iron windlass uprights & top lintel (connected to rim)
  g.box(22, DECK_Y + 9, 112, 24, DECK_Y + 28, 114, PAINT_IRON, MAT_METAL);
  g.box(42, DECK_Y + 9, 112, 44, DECK_Y + 28, 114, PAINT_IRON, MAT_METAL);
  g.box(22, DECK_Y + 27, 112, 44, DECK_Y + 29, 114, PAINT_OAK, MAT_WOOD);
  // Stone spring spout head on North rim (x = 31..35, z = 102..108, y = DECK_Y+9..12)
  g.box(31, DECK_Y + 9, 102, 35, DECK_Y + 13, 108, PAINT_ASHLAR, MAT_STONE);
  g.box(32, DECK_Y + 11, 107, 34, DECK_Y + 12, 109, PAINT_BRASS, MAT_METAL);

  // Forecourt East: Rustic Harvest Timber Hay-Cart & Village Lantern Post
  // Cart bed (x = 112..138, z = 104..122, supported on solid spoked oak wheels touching DECK_Y+1)
  g.box(112, DECK_Y + 6, 104, 138, DECK_Y + 13, 122, PAINT_PINE, MAT_WOOD);
  g.box(114, DECK_Y + 14, 106, 136, DECK_Y + 20, 120, PAINT_THATCH, MAT_WOOD);
  g.box(118, DECK_Y + 21, 109, 132, DECK_Y + 24, 117, PAINT_THATCH_DARK, MAT_WOOD);
  // Timber cart shafts extending West (-X) with ground prop
  g.box(106, DECK_Y + 6, 108, 112, DECK_Y + 7, 109, PAINT_OAK, MAT_WOOD);
  g.box(106, DECK_Y + 6, 117, 112, DECK_Y + 7, 118, PAINT_OAK, MAT_WOOD);
  g.box(107, DECK_Y + 1, 108, 108, DECK_Y + 6, 109, PAINT_OAK, MAT_WOOD);
  g.box(107, DECK_Y + 1, 117, 108, DECK_Y + 6, 118, PAINT_OAK, MAT_WOOD);
  // Twin spoked wheels touching ground (z = 102..103 & z = 123..124)
  for (const wz of [102, 123]) {
    g.box(122, DECK_Y + 1, wz, 128, DECK_Y + 9, wz + 1, PAINT_OAK, MAT_WOOD);
    g.box(124, DECK_Y + 4, wz - 1, 126, DECK_Y + 6, wz + 2, PAINT_IRON, MAT_METAL);
  }

  // Village Square Lantern Post (x = 104, z = 96, 3x3x3 emissive_glow core)
  g.box(103, DECK_Y + 1, 95, 105, DECK_Y + 5, 97, PAINT_MOSS, MAT_STONE);
  g.box(104, DECK_Y + 6, 96, 104, DECK_Y + 23, 96, PAINT_IRON, MAT_METAL);
  g.box(103, DECK_Y + 24, 95, 105, DECK_Y + 26, 97, PAL.lanternGlow, MAT_GLOW);
  g.box(102, DECK_Y + 27, 94, 106, DECK_Y + 28, 98, PAINT_IRON, MAT_METAL);
}

function carveMullionWindow(g, paneList, opts) {
  const { face, plane, u0, u1, v0, v1, tint = 0xffe6ad } = opts;
  const isSide = face === 'left' || face === 'right';
  const outSign = (face === 'front' || face === 'right') ? 1 : -1;

  if (isSide) {
    g.clearBox(plane - 3, v0, u0, plane + 3, v1, u1);
    g.box(plane - 1, v0 - 2, u0 - 2, plane + outSign * 2, v0 - 1, u1 + 2, PAINT_OAK, MAT_WOOD);
    g.box(plane - 1, v1 + 1, u0 - 2, plane + outSign * 2, v1 + 2, u1 + 2, PAINT_OAK, MAT_WOOD);
    g.box(plane, v0, u0 - 1, plane + outSign, v1, u0 - 1, PAINT_OAK, MAT_WOOD);
    g.box(plane, v0, u1 + 1, plane + outSign, v1, u1 + 1, PAINT_OAK, MAT_WOOD);
  } else {
    g.clearBox(u0, v0, plane - 3, u1, v1, plane + 3);
    g.box(u0 - 2, v0 - 2, plane - 1, u1 + 2, v0 - 1, plane + outSign * 2, PAINT_OAK, MAT_WOOD);
    g.box(u0 - 2, v1 + 1, plane - 1, u1 + 2, v1 + 2, plane + outSign * 2, PAINT_OAK, MAT_WOOD);
    g.box(u0 - 1, v0, plane, u0 - 1, v1, plane + outSign, PAINT_OAK, MAT_WOOD);
    g.box(u1 + 1, v0, plane, u1 + 1, v1, plane + outSign, PAINT_OAK, MAT_WOOD);
  }

  const wM = +((u1 - u0 + 1) * VS).toFixed(4);
  const hM = +((v1 - v0 + 1) * VS).toFixed(4);
  const cy = (v0 + v1 + 1) * 0.5;
  const cu = (u0 + u1 + 1) * 0.5;
  paneList.push(Object.freeze({
    position: Object.freeze(isSide
      ? [toLX(plane + 0.5), toLY(cy), toLZ(cu)]
      : [toLX(cu), toLY(cy), toLZ(plane + 0.5)]),
    size: Object.freeze([wM, hM]),
    rotation: Object.freeze([0, isSide ? +(Math.PI * 0.5).toFixed(4) : 0, 0]),
    tint,
  }));
}

function buildAssemblyBarnAndLoft(g, glassPanes) {
  // 1F Assembly Barn shell (x = PLAN_A..PLAN_B, z = PLAN_C..PLAN_D, y = DECK_Y+1..FLOOR2_Y)
  g.box(PLAN_A, DECK_Y + 1, PLAN_C, PLAN_B, DECK_Y + 12, PLAN_D, PAINT_SAND, MAT_STONE);
  g.box(PLAN_A, DECK_Y + 13, PLAN_C, PLAN_B, FLOOR2_Y, PLAN_D, PAINT_PLASTER, MAT_STONE);
  // Hollow 1F walkable interior (x = 24..136, z = 18..74, y = 6..39)
  g.clearBox(24, DECK_Y + 1, 18, 136, FLOOR2_Y - 2, 74);

  // 2F Granary & Council Loft shell (x = PLAN_A..PLAN_B, z = PLAN_C..PLAN_D, y = FLOOR2_Y+1..EAVES2_Y)
  g.box(PLAN_A, FLOOR2_Y + 1, PLAN_C, PLAN_B, EAVES2_Y, PLAN_D, PAINT_PLASTER, MAT_STONE);
  g.clearBox(24, FLOOR2_Y + 1, 18, 136, EAVES2_Y - 2, 74);
  // 2F timber floor slab
  g.box(22, FLOOR2_Y - 1, 16, 138, FLOOR2_Y, 76, PAINT_CAMPHOR, MAT_WOOD);

  // Dark-oak half-timber framing posts, belt beams & eaves plates on all 4 facades
  for (const fx of [20, 44, 64, 96, 116, 138]) {
    g.box(fx, DECK_Y + 1, PLAN_D, fx + 2, EAVES2_Y, PLAN_D + 1, PAINT_OAK, MAT_WOOD);
    g.box(fx, DECK_Y + 1, PLAN_C - 1, fx + 2, EAVES2_Y, PLAN_C, PAINT_OAK, MAT_WOOD);
  }
  for (const fz of [14, 34, 54, 76]) {
    g.box(PLAN_A - 1, DECK_Y + 1, fz, PLAN_A, EAVES2_Y, fz + 2, PAINT_OAK, MAT_WOOD);
    g.box(PLAN_B, DECK_Y + 1, fz, PLAN_B + 1, EAVES2_Y, fz + 2, PAINT_OAK, MAT_WOOD);
  }
  // Horizontal timber stringcourses at FLOOR2_Y and EAVES2_Y
  g.box(PLAN_A - 1, FLOOR2_Y - 1, PLAN_C - 1, PLAN_B + 1, FLOOR2_Y + 1, PLAN_D + 1, PAINT_OAK, MAT_WOOD);
  g.box(PLAN_A - 1, EAVES2_Y - 2, PLAN_C - 1, PLAN_B + 1, EAVES2_Y, PLAN_D + 1, PAINT_OAK, MAT_WOOD);

  // 1F Wide South (+Z) Barn Entrance Archway (x = 66..94, y = 6..32, z = 73..81)
  for (let x = 66; x <= 94; x += 1) {
    const dx = Math.abs(x - 80);
    const archTop = 27 + Math.round(Math.sqrt(Math.max(0, 196 - dx * dx)) * 0.38);
    g.clearBox(x, DECK_Y + 1, 73, x, archTop, 81);
    g.box(x, archTop + 1, 77, x, archTop + 2, 80, PAINT_OAK, MAT_WOOD);
  }
  // 1F North (-Z) Rear Garden Doorway (x = 72..88, y = 6..30, z = 12..19)
  g.clearBox(72, DECK_Y + 1, 12, 88, DECK_Y + 25, 19);
  g.box(71, DECK_Y + 26, 13, 89, DECK_Y + 28, 15, PAINT_OAK, MAT_WOOD);

  // 2F Overhanging South Hay-Hoist Loft Door & Timber Balcony (x = 70..90, z = 74..84)
  g.clearBox(72, FLOOR2_Y + 1, 73, 88, FLOOR2_Y + 24, 81);
  g.box(68, FLOOR2_Y - 1, 78, 92, FLOOR2_Y, 84, PAINT_CAMPHOR, MAT_WOOD);
  // Balcony brackets & low side railings
  for (const bx of [70, 89]) {
    g.box(bx, FLOOR2_Y - 7, 79, bx + 1, FLOOR2_Y - 2, 83, PAINT_OAK, MAT_WOOD);
    g.box(bx, FLOOR2_Y + 1, 82, bx + 1, FLOOR2_Y + 8, 84, PAINT_OAK, MAT_WOOD);
  }
  g.box(68, FLOOR2_Y + 7, 83, 74, FLOOR2_Y + 8, 84, PAINT_OAK, MAT_WOOD);
  g.box(86, FLOOR2_Y + 7, 83, 92, FLOOR2_Y + 8, 84, PAINT_OAK, MAT_WOOD);

  // Clear full-height interior stairwell hatch in East bay (x = 118..135, z = 29..74)
  g.clearBox(118, FLOOR2_Y - 1, 29, 135, EAVES2_Y - 2, 74);
  // Continuous 36-Step Solid-Riser Interior Oak Granary Staircase (x = 119..135, 1.70m wide, 0.10m rise x 0.10m run)
  // Climbs from 1F floor (y = 5, z = 65..74) northward to 2F top landing (y = FLOOR2_Y = 41, z = 18..28)
  for (let s = 0; s < 36; s += 1) {
    const sy = DECK_Y + 1 + s; // 6 .. 41
    const sz = 64 - s; // 64 .. 29
    g.box(119, DECK_Y + 1, sz, 135, sy, sz, PAINT_CAMPHOR, MAT_WOOD);
    g.box(119, sy, sz, 135, sy, sz, PAINT_PINE, MAT_WOOD);
  }
  // Protective 2F timber guardrail along West edge of stairwell hatch (x = 117, z = 29..74)
  g.box(117, FLOOR2_Y + 1, 29, 117, FLOOR2_Y + 9, 74, PAINT_OAK, MAT_WOOD);
  // Add East facade 1F & 2F mullion windows for rich four-facade relief
  carveMullionWindow(g, glassPanes, { face: 'right', plane: 139, u0: 26, u1: 38, v0: 17, v1: 29 });
  carveMullionWindow(g, glassPanes, { face: 'right', plane: 139, u0: 54, u1: 66, v0: 17, v1: 29 });
  carveMullionWindow(g, glassPanes, { face: 'right', plane: 139, u0: 40, u1: 52, v0: FLOOR2_Y + 9, v1: FLOOR2_Y + 20 });

  // 1F & 2F Recessed Mullion Windows on all 4 facades (12 panes total)
  carveMullionWindow(g, glassPanes, { face: 'front', plane: 77, u0: 30, u1: 42, v0: 17, v1: 29 });
  carveMullionWindow(g, glassPanes, { face: 'front', plane: 77, u0: 118, u1: 130, v0: 17, v1: 29 });
  carveMullionWindow(g, glassPanes, { face: 'rear', plane: 15, u0: 32, u1: 46, v0: 17, v1: 29 });
  carveMullionWindow(g, glassPanes, { face: 'rear', plane: 15, u0: 114, u1: 128, v0: 17, v1: 29 });
  carveMullionWindow(g, glassPanes, { face: 'left', plane: 21, u0: 26, u1: 38, v0: 17, v1: 29 });
  carveMullionWindow(g, glassPanes, { face: 'left', plane: 21, u0: 54, u1: 66, v0: 17, v1: 29 });
  carveMullionWindow(g, glassPanes, { face: 'front', plane: 77, u0: 32, u1: 44, v0: FLOOR2_Y + 9, v1: FLOOR2_Y + 20 });
  carveMullionWindow(g, glassPanes, { face: 'front', plane: 77, u0: 116, u1: 128, v0: FLOOR2_Y + 9, v1: FLOOR2_Y + 20 });
  carveMullionWindow(g, glassPanes, { face: 'rear', plane: 15, u0: 34, u1: 46, v0: FLOOR2_Y + 9, v1: FLOOR2_Y + 20 });
  carveMullionWindow(g, glassPanes, { face: 'rear', plane: 15, u0: 74, u1: 86, v0: FLOOR2_Y + 9, v1: FLOOR2_Y + 20 });
  carveMullionWindow(g, glassPanes, { face: 'rear', plane: 15, u0: 114, u1: 126, v0: FLOOR2_Y + 9, v1: FLOOR2_Y + 20 });
  carveMullionWindow(g, glassPanes, { face: 'left', plane: 21, u0: 40, u1: 52, v0: FLOOR2_Y + 9, v1: FLOOR2_Y + 20 });

  // Interior 1F: Central Hamlet Topographic Sand-Table (x = 68..92, z = 40..54)
  g.box(68, DECK_Y + 1, 40, 92, DECK_Y + 9, 54, PAINT_CAMPHOR, MAT_WOOD);
  g.box(66, DECK_Y + 10, 38, 94, DECK_Y + 11, 56, PAINT_PINE, MAT_WOOD);
  g.box(69, DECK_Y + 12, 41, 91, DECK_Y + 12, 53, PAL.meadowMoss, MAT_STONE);
  g.box(78, DECK_Y + 12, 41, 82, DECK_Y + 12, 53, PAL.springWater, MAT_WATER);
  for (const [mx, mz, col] of [[72, 44, PAL.goldenThatch], [86, 44, PAL.bannerTerracotta], [73, 49, PAL.paleAshlar], [85, 49, PAL.goldenThatch]]) {
    g.box(mx, DECK_Y + 13, mz, mx + 2, DECK_Y + 15, mz + 2, col, MAT_WOOD);
  }
  // Stacked harvest grain sacks (West) & timber granary crates (East)
  g.box(28, DECK_Y + 1, 24, 42, DECK_Y + 10, 38, PAINT_THATCH, MAT_WOOD);
  g.box(102, DECK_Y + 1, 20, 114, DECK_Y + 11, 32, PAINT_PINE, MAT_WOOD);
  // 1F & 2F interior ceiling lanterns (3x3x3 emissive_glow with iron chain to ceiling, zero detached cells)
  for (const lx of [52, 108]) {
    g.box(lx, FLOOR2_Y - 2, 46, lx, FLOOR2_Y, 46, PAINT_IRON, MAT_METAL);
    g.box(lx - 1, FLOOR2_Y - 5, 45, lx + 1, FLOOR2_Y - 3, 47, PAL.lanternGlow, MAT_GLOW);
  }
  g.box(80, EAVES2_Y - 2, 46, 80, EAVES2_Y, 46, PAINT_IRON, MAT_METAL);
  g.box(79, EAVES2_Y - 5, 45, 81, EAVES2_Y - 3, 47, PAL.lanternGlow, MAT_GLOW);

  // Steep Watertight Golden-Thatch Gable Roof (solid attic core above EAVES2_Y, overhanging eaves)
  const roofH = RIDGE_Y - EAVES2_Y; // 32
  const roofHalfZ = 37; // z = 9..83 at eaves
  const midZ = 46;
  const x0 = PLAN_A - 5;
  const x1 = PLAN_B + 5;
  for (let dy = 0; dy <= roofH; dy += 2) {
    const y = EAVES2_Y + dy;
    const yTop = Math.min(RIDGE_Y, y + 1);
    const inset = Math.floor((dy * roofHalfZ) / roofH);
    const z0 = (midZ - roofHalfZ) + inset;
    const z1 = (midZ + roofHalfZ) - inset;
    const colFn = ((dy >> 1) % 2 === 0) ? PAINT_THATCH : PAINT_THATCH_DARK;

    // Solid attic core between gable walls (PLAN_A..PLAN_B) + overhanging eaves slopes
    g.box(PLAN_A, y, z0, PLAN_B, yTop, z1, colFn, MAT_WOOD);
    g.box(x0, y, z0, x1, yTop, Math.min(z1, z0 + 4), colFn, MAT_WOOD);
    g.box(x0, y, Math.max(z0, z1 - 4), x1, yTop, z1, colFn, MAT_WOOD);

    // Cream plaster gable triangles framed by dark oak bargeboards
    if (z0 + 4 <= z1 - 4) {
      g.box(PLAN_A, y, z0 + 4, PLAN_A + 1, yTop, z1 - 4, PAINT_PLASTER, MAT_STONE);
      g.box(PLAN_B - 1, y, z0 + 4, PLAN_B, yTop, z1 - 4, PAINT_PLASTER, MAT_STONE);
    }
  }
  // Timber ridge beam, crossed pastoral ridge pins & central wind-vane finial mast
  g.box(x0, RIDGE_Y + 1, midZ - 1, x1, RIDGE_Y + 2, midZ + 1, PAINT_OAK, MAT_WOOD);
  for (const rx of [28, 54, 106, 132]) {
    g.box(rx, RIDGE_Y + 2, midZ - 2, rx + 1, RIDGE_Y + 6, midZ + 2, PAINT_OAK, MAT_WOOD);
  }
  g.box(79, RIDGE_Y + 2, midZ - 1, 81, VANE_Y, midZ + 1, PAINT_IRON, MAT_METAL);
}

function buildClothParts() {
  return Object.freeze([
    Object.freeze({
      position: Object.freeze([toLX(60), toLY(30), toLZ(80.2)]),
      size: Object.freeze([0.7, 1.6]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerGreen,
      pin: 'top',
      amplitude: 0.06,
      phase: 0.0,
    }),
    Object.freeze({
      position: Object.freeze([toLX(100), toLY(30), toLZ(80.2)]),
      size: Object.freeze([0.7, 1.6]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerGold,
      pin: 'top',
      amplitude: 0.06,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([toLX(56), toLY(22), toLZ(136.2)]),
      size: Object.freeze([0.6, 1.3]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerTerracotta,
      pin: 'top',
      amplitude: 0.065,
      phase: 1.6,
    }),
    Object.freeze({
      position: Object.freeze([toLX(104), toLY(22), toLZ(136.2)]),
      size: Object.freeze([0.6, 1.3]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerTerracotta,
      pin: 'top',
      amplitude: 0.065,
      phase: 2.4,
    }),
    Object.freeze({
      position: Object.freeze([toLX(62), toLY(64), toLZ(80.2)]),
      size: Object.freeze([0.65, 1.4]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerGold,
      pin: 'top',
      amplitude: 0.07,
      phase: 3.1,
    }),
    Object.freeze({
      position: Object.freeze([toLX(98), toLY(64), toLZ(80.2)]),
      size: Object.freeze([0.65, 1.4]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerGreen,
      pin: 'top',
      amplitude: 0.07,
      phase: 3.9,
    }),
  ]);
}

function measureOccupied(g) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = g;
  let minX = X, maxX = -1, minY = Y, maxY = -1, minZ = Z, maxZ = -1;
  const strideY = X * Z;
  for (let y = 0; y < Y; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < Z; z += 1) {
      const zOff = yOff + z * X;
      for (let x = 0; x < X; x += 1) {
        if (!cells[zOff + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function buildLocalSubmeshBuffers(dimX, dimY, dimZ, pivotGx, pivotGy, pivotGz, fillFn, isLod1) {
  const sg = new VoxelCraftGrid(dimX, dimY, dimZ, { voxelSizeMeters: VS });
  fillFn(sg);
  const meshed = sg.meshWithBakedAO({ lodStep: isLod1 ? 2 : 1 });
  const raw = Array.isArray(meshed) ? meshed : (meshed.buffers || []);
  const occ = measureOccupied(sg);
  const meshCenterX = (occ.minX + occ.maxX + 1) * 0.5;
  const meshCenterZ = (occ.minZ + occ.maxZ + 1) * 0.5;
  const dx = (meshCenterX - pivotGx) * VS;
  const dy = (occ.minY - pivotGy) * VS;
  const dz = (meshCenterZ - pivotGz) * VS;

  return raw.map((b) => {
    const pos = new Float32Array(b.positions);
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
    const idx = b.indices ? new Uint32Array(b.indices) : undefined;
    return {
      ...b,
      name: b.materialKey || 'default',
      positions: pos,
      indices: idx,
    };
  });
}

function attachKineticChildren(handle, isLod1) {
  const root = handle?.object3D;
  if (!root) return;
  if (!Array.isArray(root.children)) root.children = [];

  // 1. Swinging Oak Barn Door Leaf (hinge at x=66, y=6, z=77)
  const gateBufs = buildLocalSubmeshBuffers(14, 22, 4, 1, 0, 2, (sg) => {
    sg.box(0, 0, 1, 12, 20, 2, PAINT_CAMPHOR, MAT_WOOD);
    sg.box(0, 3, 0, 12, 4, 3, PAINT_IRON, MAT_METAL);
    sg.box(0, 10, 0, 12, 11, 3, PAINT_IRON, MAT_METAL);
    sg.box(0, 17, 0, 12, 18, 3, PAINT_IRON, MAT_METAL);
    sg.box(9, 9, 0, 10, 11, 3, PAINT_BRASS, MAT_METAL);
  }, isLod1);

  // 2. 2F Overhanging Hay-Hoist Jib Beam (pivot at x=80, y=EAVES2_Y-4, z=79)
  const hoistBufs = buildLocalSubmeshBuffers(6, 12, 16, 3, 9, 1, (sg) => {
    sg.box(2, 8, 0, 4, 10, 14, PAINT_OAK, MAT_WOOD);
    sg.box(2, 2, 12, 4, 8, 13, PAINT_IRON, MAT_METAL);
    sg.box(1, 0, 11, 4, 2, 14, PAINT_BRASS, MAT_METAL);
  }, isLod1);

  // 3. Rotating Village Well Windlass Drum (pivot at x=33, y=DECK_Y+23, z=113)
  const windlassBufs = buildLocalSubmeshBuffers(20, 8, 8, 10, 4, 4, (sg) => {
    sg.box(1, 3, 3, 18, 5, 5, PAINT_PINE, MAT_WOOD);
    sg.box(0, 3, 3, 19, 4, 4, PAINT_IRON, MAT_METAL);
    sg.box(9, 0, 3, 10, 3, 4, PAINT_THATCH_DARK, MAT_WOOD);
  }, isLod1);

  // 4. Summit Pastoral Rooster Wind Vane (pivot at x=80, y=VANE_Y, z=46)
  const vaneBufs = buildLocalSubmeshBuffers(14, 7, 4, 7, 1, 2, (sg) => {
    sg.box(1, 2, 1, 12, 3, 2, PAINT_BRASS, MAT_METAL);
    sg.box(9, 3, 1, 12, 5, 2, PAINT_BRASS, MAT_METAL);
    sg.box(1, 3, 1, 4, 5, 2, PAINT_IRON, MAT_METAL);
  }, isLod1);

  const defs = [
    { kp: kineticParts[0], buffers: gateBufs },
    { kp: kineticParts[1], buffers: hoistBufs },
    { kp: kineticParts[2], buffers: windlassBufs },
    { kp: kineticParts[3], buffers: vaneBufs },
  ];

  for (const { kp, buffers } of defs) {
    root.children.push({
      name: kp.node,
      isBone: true,
      position: [...kp.position],
      pivot: [...kp.pivot],
      rotation: [0, 0, 0],
      buffers,
      children: [],
    });
  }
}

function fixInvertedWinding(node) {
  if (!node) return;
  if (Array.isArray(node.buffers)) {
    for (const buf of node.buffers) {
      const p = buf?.positions;
      const n = buf?.normals;
      const idx = buf?.indices;
      if (!p || !n || !idx || idx.length < 3) continue;
      for (let t = 0; t + 2 < idx.length; t += 3) {
        const i0 = idx[t];
        const i1 = idx[t + 1];
        const i2 = idx[t + 2];
        const o0 = i0 * 3;
        const o1 = i1 * 3;
        const o2 = i2 * 3;
        const ax = p[o1] - p[o0];
        const ay = p[o1 + 1] - p[o0 + 1];
        const az = p[o1 + 2] - p[o0 + 2];
        const bx = p[o2] - p[o0];
        const by = p[o2 + 1] - p[o0 + 1];
        const bz = p[o2 + 2] - p[o0 + 2];
        const dot = (ay * bz - az * by) * n[o0]
          + (az * bx - ax * bz) * n[o0 + 1]
          + (ax * by - ay * bx) * n[o0 + 2];
        if (dot < 0) {
          idx[t + 1] = i2;
          idx[t + 2] = i1;
        }
      }
    }
  }
  if (Array.isArray(node.children)) {
    for (const ch of node.children) fixInvertedWinding(ch);
  }
}

export function build(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? (effectiveCtx.detail === 'lod1' ? 1 : 0);
  const isLod1 = lodLevel >= 1;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  const glassPanes = [];

  buildCourtyardWellAndCart(g);
  buildAssemblyBarnAndLoft(g, glassPanes);

  const clothParts = buildClothParts();

  effectiveCtx?.inspectGrid?.(g, 'root');

  const handle = finish(effectiveId, g, { ...effectiveCtx, lodLevel, inspectGrid: undefined }, {
    entryId: effectiveId,
    spec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    waterLayout,
    furnishingMeta,
    kineticParts,
    atomicSpec,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    groundOffsetY: 0,
  });

  attachKineticChildren(handle, isLod1);
  fixInvertedWinding(handle?.object3D);
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default Object.freeze({
  entryId,
  id: entryId,
  spec,
  facadePlan,
  interiorMeta,
  waterLayout,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
  buildVisual,
});
