/**
 * @file src/content/packs/settlement_layouts/p4s2_pastoral_hamlet.js
 * Session 2 Unified Variant B Micro-Voxel Upgrade (VS = 0.0625m):
 * `c1_settle_planner_pastoral_hamlet` (Pastoral River-Valley Hamlet Precinct / 河谷田园农牧村落建筑群)
 */

import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_settle_planner_pastoral_hamlet';

const VS = 0.0625; // 1/16m micro-voxel standard (S = 1.6 from 0.10m)
const s = (v) => Math.round(v * 1.6);

const DIM_X = s(160); // 256
const DIM_Y = s(120); // 192
const DIM_Z = s(144); // 230

// Exact occupied outer bounds
const OCC_MIN_X = s(4);   // 6
const OCC_MAX_X = s(155); // 248
const OCC_MIN_Z = s(4);   // 6
const OCC_MAX_Z = s(139); // 222
const CENTER_X = (OCC_MIN_X + OCC_MAX_X + 1) * 0.5;
const CENTER_Z = (OCC_MIN_Z + OCC_MAX_Z + 1) * 0.5;

// Key structural elevations (voxels)
const DECK_Y = s(5);     // 8 (0.50m village green & 1F barn floor)
const FLOOR2_Y = s(41);  // 66 (4.125m 2F granary & council loft floor)
const EAVES2_Y = s(72);  // 115 (7.1875m eaves plate)
const RIDGE_Y = s(104);  // 166 (10.375m thatched roof ridge)
const VANE_Y = s(111);   // 178 (11.125m ridge wind-vane pivot)

// Main assembly barn plan bounds (for facadePlan)
const PLAN_A = s(20);  // 32
const PLAN_B = s(140); // 224
const PLAN_C = s(14);  // 22
const PLAN_D = s(78);  // 125
const MID_X = s(80);   // 128

const MAT_STONE = 'stone_masonry';
const MAT_WOOD = 'timber_oak';
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';
// [dry-container] MAT_WATER removed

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
const PAINT_MEADOW = paint('thatch', PAL.meadowMoss);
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
    x: toLX(MID_X),
    y: toLY(DECK_Y + 1),
    z: toLZ(PLAN_D),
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
        minX: toLX(s(24)),
        maxX: toLX(s(136)),
        minZ: toLZ(s(18)),
        maxZ: toLZ(s(74)),
      }),
    }),
    Object.freeze({
      id: 'upper_granary_harvest_loft',
      name: '二层储粮与谷物晾晒阁楼',
      story: 2,
      floorY: toLY(FLOOR2_Y + 1),
      ceilingY: toLY(EAVES2_Y - 1),
      bounds: Object.freeze({
        minX: toLX(s(24)),
        maxX: toLX(s(136)),
        minZ: toLZ(s(18)),
        maxZ: toLZ(s(74)),
      }),
    }),
  ]),
});

// WaterLayout v2: carved stone village spring well basin + pouring spout


// Static top-level kineticParts (4 real named movable submeshes, strict schema)
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'hamlet_barn_gate_leaf',
    node: 'hamlet_barn_gate_leaf',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLX(s(66)), toLY(DECK_Y + 1), toLZ(s(77))]),
    position: Object.freeze([toLX(s(66)), toLY(DECK_Y + 1), toLZ(s(77))]),
    rangeRad: 1.4,
    speed: 0.9,
  }),
  Object.freeze({
    id: 'hamlet_loft_hoist_jib',
    node: 'hamlet_loft_hoist_jib',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLX(MID_X), toLY(EAVES2_Y - s(4)), toLZ(s(79))]),
    position: Object.freeze([toLX(MID_X), toLY(EAVES2_Y - s(4)), toLZ(s(79))]),
    rangeRad: 0.85,
    speed: 0.7,
  }),
  Object.freeze({
    id: 'hamlet_well_windlass',
    node: 'hamlet_well_windlass',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLX(s(33)), toLY(DECK_Y + s(23)), toLZ(s(113))]),
    position: Object.freeze([toLX(s(33)), toLY(DECK_Y + s(23)), toLZ(s(113))]),
    speed: 0.75,
  }),
  Object.freeze({
    id: 'hamlet_rooster_vane',
    node: 'hamlet_rooster_vane',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLX(MID_X), toLY(VANE_Y), toLZ(s(46))]),
    position: Object.freeze([toLX(MID_X), toLY(VANE_Y), toLZ(s(46))]),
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
      toLX(MID_X), toLY(DECK_Y + 1), toLZ(s(86)),
      toLX(s(74)), toLY(DECK_Y + 1), toLZ(s(79)),
      toLX(MID_X), toLY(DECK_Y + 1), toLZ(s(88)),
      'hamlet_barn_gate_leaf',
    ),
    makeSocket(
      'sock_sand_table',
      toLX(MID_X), toLY(DECK_Y + 1), toLZ(s(62)),
      toLX(MID_X), toLY(DECK_Y + 1), toLZ(s(56)),
      toLX(MID_X), toLY(DECK_Y + 1), toLZ(s(64)),
    ),
    makeSocket(
      'sock_grain_storage',
      toLX(s(40)), toLY(DECK_Y + 1), toLZ(s(48)),
      toLX(s(36)), toLY(DECK_Y + 1), toLZ(s(38)),
      toLX(s(40)), toLY(DECK_Y + 1), toLZ(s(50)),
    ),
    makeSocket(
      'sock_village_well',
      toLX(s(50)), toLY(DECK_Y + 1), toLZ(s(113)),
      toLX(s(45)), toLY(DECK_Y + 1), toLZ(s(113)),
      toLX(s(52)), toLY(DECK_Y + 1), toLZ(s(113)),
    ),
    makeSocket(
      'sock_loft_hoist',
      toLX(MID_X), toLY(FLOOR2_Y + 1), toLZ(s(68)),
      toLX(MID_X), toLY(FLOOR2_Y + 1), toLZ(s(74)),
      toLX(MID_X), toLY(FLOOR2_Y + 1), toLZ(s(66)),
      'hamlet_loft_hoist_jib',
    ),
    makeSocket(
      'sock_square_lantern',
      toLX(s(100)), toLY(DECK_Y + 1), toLZ(s(96)),
      toLX(s(103)), toLY(DECK_Y + 1), toLZ(s(96)),
      toLX(s(98)), toLY(DECK_Y + 1), toLZ(s(96)),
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
      at: Object.freeze([toLX(s(66)), toLY(DECK_Y + 1), toLZ(s(77))]),
    }),
    Object.freeze({
      id: 'port_hamlet_sand_table',
      kind: 'station',
      domain: 'cartography',
      socket: 'sock_sand_table',
      at: Object.freeze([toLX(MID_X), toLY(DECK_Y + s(11)), toLZ(s(48))]),
    }),
    Object.freeze({
      id: 'port_granary_sacks',
      kind: 'storage',
      socket: 'sock_grain_storage',
      at: Object.freeze([toLX(s(34)), toLY(DECK_Y + s(8)), toLZ(s(32))]),
      accepts: Object.freeze(['grain', 'produce', 'supply', 'seed']),
      slots: 24,
    }),
    Object.freeze({
      id: 'port_village_well',
      kind: 'water',
      socket: 'sock_village_well',
      at: Object.freeze([toLX(s(33)), toLY(DECK_Y + s(8)), toLZ(s(113))]),
    }),
    Object.freeze({
      id: 'port_loft_hay_hoist',
      kind: 'control',
      socket: 'sock_loft_hoist',
      node: 'hamlet_loft_hoist_jib',
      at: Object.freeze([toLX(MID_X), toLY(FLOOR2_Y + s(14)), toLZ(s(76))]),
    }),
    Object.freeze({
      id: 'port_square_lantern',
      kind: 'light',
      socket: 'sock_square_lantern',
      at: Object.freeze([toLX(s(104)), toLY(DECK_Y + s(18)), toLZ(s(96))]),
    }),
  ]),
});

function buildCourtyardWellAndCart(g) {
  // Full-perimeter flush cobble & sandstone yard slab (y = 0..DECK_Y)
  g.box(OCC_MIN_X, 0, OCC_MIN_Z, OCC_MAX_X, DECK_Y, OCC_MAX_Z, PAINT_COBBLE, MAT_STONE);
  // Textured grassy village-green border pads flanking South entrance
  g.box(s(10), DECK_Y, s(86), s(56), DECK_Y, s(132), PAINT_MEADOW, MAT_STONE);
  g.box(s(104), DECK_Y, s(86), s(149), DECK_Y, s(132), PAINT_MEADOW, MAT_STONE);

  // Low mossy dry-stone pastoral perimeter walls (leaving South lane open)
  g.box(s(8), DECK_Y + 1, s(6), s(151), DECK_Y + s(9), s(9), PAINT_MOSS, MAT_STONE);
  g.box(s(8), DECK_Y + 1, s(9), s(11), DECK_Y + s(9), s(134), PAINT_MOSS, MAT_STONE);
  g.box(s(148), DECK_Y + 1, s(9), s(151), DECK_Y + s(9), s(134), PAINT_MOSS, MAT_STONE);
  g.box(s(8), DECK_Y + 1, s(132), s(56), DECK_Y + s(8), s(135), PAINT_MOSS, MAT_STONE);
  g.box(s(104), DECK_Y + 1, s(132), s(151), DECK_Y + s(8), s(135), PAINT_MOSS, MAT_STONE);
  // Stone coping caps on perimeter walls
  g.box(s(8), DECK_Y + s(9), s(6), s(151), DECK_Y + s(9), s(9), PAINT_ASHLAR, MAT_STONE);
  // Twin timber entrance gateposts flanking South village lane
  for (const gx of [s(55), s(103)]) {
    g.box(gx, DECK_Y + 1, s(131), gx + 5, DECK_Y + s(22), s(135), PAINT_OAK, MAT_WOOD);
    g.box(gx - 2, DECK_Y + s(22), s(130), gx + 7, DECK_Y + s(24), s(136), PAINT_ASHLAR, MAT_STONE);
  }

  // Forecourt West: Carved Stone Village Spring Well & Basin
  g.box(s(21), DECK_Y + 1, s(101), s(45), DECK_Y + s(8), s(125), PAINT_ASHLAR, MAT_STONE);
  g.clearBox(s(24), DECK_Y + 3, s(104), s(42), DECK_Y + s(9), s(122));
  // [dry-container] static water_surface voxel removed
  // Well rim coping
  g.box(s(21), DECK_Y + s(8), s(101), s(45), DECK_Y + s(8), s(103), PAINT_MOSS, MAT_STONE);
  g.box(s(21), DECK_Y + s(8), s(123), s(45), DECK_Y + s(8), s(125), PAINT_MOSS, MAT_STONE);
  g.box(s(21), DECK_Y + s(8), s(101), s(23), DECK_Y + s(8), s(125), PAINT_MOSS, MAT_STONE);
  g.box(s(43), DECK_Y + s(8), s(101), s(45), DECK_Y + s(8), s(125), PAINT_MOSS, MAT_STONE);
  // Iron windlass uprights & top lintel
  g.box(s(22), DECK_Y + s(9), s(112), s(24), DECK_Y + s(28), s(114), PAINT_IRON, MAT_METAL);
  g.box(s(42), DECK_Y + s(9), s(112), s(44), DECK_Y + s(28), s(114), PAINT_IRON, MAT_METAL);
  g.box(s(22), DECK_Y + s(27), s(112), s(44), DECK_Y + s(29), s(114), PAINT_OAK, MAT_WOOD);
  // Stone spring spout head on North rim
  g.box(s(31), DECK_Y + s(9), s(102), s(35), DECK_Y + s(13), s(108), PAINT_ASHLAR, MAT_STONE);
  g.box(s(32), DECK_Y + s(11), s(107), s(34), DECK_Y + s(12), s(109), PAINT_BRASS, MAT_METAL);

  // Forecourt East: Rustic Harvest Timber Hay-Cart & Village Lantern Post
  g.box(s(112), DECK_Y + s(6), s(104), s(138), DECK_Y + s(13), s(122), PAINT_PINE, MAT_WOOD);
  g.box(s(114), DECK_Y + s(14), s(106), s(136), DECK_Y + s(20), s(120), PAINT_THATCH, MAT_WOOD);
  g.box(s(118), DECK_Y + s(21), s(109), s(132), DECK_Y + s(24), s(117), PAINT_THATCH_DARK, MAT_WOOD);
  // Timber cart shafts extending West (-X) with ground prop
  g.box(s(106), DECK_Y + s(6), s(108), s(112), DECK_Y + s(7), s(109), PAINT_OAK, MAT_WOOD);
  g.box(s(106), DECK_Y + s(6), s(117), s(112), DECK_Y + s(7), s(118), PAINT_OAK, MAT_WOOD);
  g.box(s(107), DECK_Y + 1, s(108), s(108), DECK_Y + s(6), s(109), PAINT_OAK, MAT_WOOD);
  g.box(s(107), DECK_Y + 1, s(117), s(108), DECK_Y + s(6), s(118), PAINT_OAK, MAT_WOOD);
  // Twin spoked wheels touching ground
  for (const wz of [s(102), s(123)]) {
    g.box(s(122), DECK_Y + 1, wz, s(128), DECK_Y + s(9), wz + 2, PAINT_OAK, MAT_WOOD);
    g.box(s(124), DECK_Y + s(4), wz - 1, s(126), DECK_Y + s(6), wz + 3, PAINT_IRON, MAT_METAL);
  }

  // Village Square Lantern Post (emissive_glow core >= 3x3x3)
  g.box(s(103), DECK_Y + 1, s(95), s(105), DECK_Y + s(5), s(97), PAINT_MOSS, MAT_STONE);
  g.box(s(104) - 1, DECK_Y + s(6), s(96) - 1, s(104), DECK_Y + s(23), s(96), PAINT_IRON, MAT_METAL);
  g.box(s(103), DECK_Y + s(24), s(95), s(105), DECK_Y + s(26), s(97), PAL.lanternGlow, MAT_GLOW);
  g.box(s(102), DECK_Y + s(27), s(94), s(106), DECK_Y + s(28), s(98), PAINT_IRON, MAT_METAL);
}

function carveMullionWindow(g, paneList, opts) {
  const { face, plane, u0, u1, v0, v1, tint = 0xffe6ad } = opts;
  const isSide = face === 'left' || face === 'right';
  const outSign = (face === 'front' || face === 'right') ? 1 : -1;
  const uMid = Math.round((u0 + u1) * 0.5);

  if (isSide) {
    g.clearBox(plane - 5, v0, u0, plane + 5, v1, u1);
    g.box(plane - 2, v0 - 3, u0 - 3, plane + outSign * 3, v0 - 1, u1 + 3, PAINT_OAK, MAT_WOOD);
    g.box(plane - 2, v1 + 1, u0 - 3, plane + outSign * 3, v1 + 3, u1 + 3, PAINT_OAK, MAT_WOOD);
    g.box(plane, v0, u0 - 2, plane + outSign * 2, v1, u0 - 1, PAINT_OAK, MAT_WOOD);
    g.box(plane, v0, u1 + 1, plane + outSign * 2, v1, u1 + 2, PAINT_OAK, MAT_WOOD);
    g.box(plane, v0, uMid, plane + outSign, v1, uMid, PAINT_OAK, MAT_WOOD);
  } else {
    g.clearBox(u0, v0, plane - 5, u1, v1, plane + 5);
    g.box(u0 - 3, v0 - 3, plane - 2, u1 + 3, v0 - 1, plane + outSign * 3, PAINT_OAK, MAT_WOOD);
    g.box(u0 - 3, v1 + 1, plane - 2, u1 + 3, v1 + 3, plane + outSign * 3, PAINT_OAK, MAT_WOOD);
    g.box(u0 - 2, v0, plane, u0 - 1, v1, plane + outSign * 2, PAINT_OAK, MAT_WOOD);
    g.box(u1 + 1, v0, plane, u1 + 2, v1, plane + outSign * 2, PAINT_OAK, MAT_WOOD);
    g.box(uMid, v0, plane, uMid, v1, plane + outSign, PAINT_OAK, MAT_WOOD);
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
  // 1F Assembly Barn shell
  g.box(PLAN_A, DECK_Y + 1, PLAN_C, PLAN_B, DECK_Y + s(12), PLAN_D, PAINT_SAND, MAT_STONE);
  g.box(PLAN_A, DECK_Y + s(12) + 1, PLAN_C, PLAN_B, FLOOR2_Y, PLAN_D, PAINT_PLASTER, MAT_STONE);
  // Hollow 1F walkable interior
  g.clearBox(s(24), DECK_Y + 1, s(18), s(136), FLOOR2_Y - 3, s(74));

  // 2F Granary & Council Loft shell
  g.box(PLAN_A, FLOOR2_Y + 1, PLAN_C, PLAN_B, EAVES2_Y, PLAN_D, PAINT_PLASTER, MAT_STONE);
  g.clearBox(s(24), FLOOR2_Y + 1, s(18), s(136), EAVES2_Y - 3, s(74));
  // 2F timber floor slab
  g.box(s(22), FLOOR2_Y - 2, s(16), s(138), FLOOR2_Y, s(76), PAINT_CAMPHOR, MAT_WOOD);

  // ArchitecturalRelief: Four-facade stepped piers, half-timber belt courses & arched portals
  const frontStamp = wallFrame(g, 'front', PLAN_D);
  const rearStamp = wallFrame(g, 'rear', PLAN_C);
  const leftStamp = wallFrame(g, 'left', PLAN_A);
  const rightStamp = wallFrame(g, 'right', PLAN_B);

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(PLAN_A, DECK_Y + 1, 0, PLAN_B, DECK_Y + 4, 2, PAINT_SAND);
    stamp(PLAN_A, FLOOR2_Y - 2, 0, PLAN_B, FLOOR2_Y + 2, 3, PAINT_OAK);
    stamp(PLAN_A, EAVES2_Y - 3, 0, PLAN_B, EAVES2_Y, 3, PAINT_OAK);
    for (const u of [PLAN_A + 4, s(64), s(96), PLAN_B - 4]) {
      steppedPier(stamp, {
        center: u, base: DECK_Y + 1, spring: FLOOR2_Y - 2, half: 3,
        stone: PAINT_SAND, trim: PAINT_OAK,
      });
    }
  }
  for (const stamp of [leftStamp, rightStamp]) {
    stamp(PLAN_C, DECK_Y + 1, 0, PLAN_D, DECK_Y + 4, 2, PAINT_SAND);
    stamp(PLAN_C, FLOOR2_Y - 2, 0, PLAN_D, FLOOR2_Y + 2, 3, PAINT_OAK);
    stamp(PLAN_C, EAVES2_Y - 3, 0, PLAN_D, EAVES2_Y, 3, PAINT_OAK);
    for (const u of [PLAN_C + 4, PLAN_D - 4]) {
      steppedPier(stamp, {
        center: u, base: DECK_Y + 1, spring: FLOOR2_Y - 2, half: 3,
        stone: PAINT_SAND, trim: PAINT_OAK,
      });
    }
  }

  // Dark-oak half-timber framing posts on all 4 facades
  for (const fx of [s(20), s(44), s(64), s(96), s(116), s(138)]) {
    g.box(fx, DECK_Y + 1, PLAN_D, fx + 3, EAVES2_Y, PLAN_D + 2, PAINT_OAK, MAT_WOOD);
    g.box(fx, DECK_Y + 1, PLAN_C - 2, fx + 3, EAVES2_Y, PLAN_C, PAINT_OAK, MAT_WOOD);
  }
  for (const fz of [s(14), s(34), s(54), s(76)]) {
    g.box(PLAN_A - 2, DECK_Y + 1, fz, PLAN_A, EAVES2_Y, fz + 3, PAINT_OAK, MAT_WOOD);
    g.box(PLAN_B, DECK_Y + 1, fz, PLAN_B + 2, EAVES2_Y, fz + 3, PAINT_OAK, MAT_WOOD);
  }

  // 1F Wide South (+Z) Barn Entrance Archway with ArchitecturalRelief archRing
  g.clearBox(s(66), DECK_Y + 1, s(73), s(94), s(32), s(81));
  archRing(frontStamp, {
    center: MID_X, spring: s(24), radius: s(14), thickness: 4, depth: 4,
    stone: PAINT_OAK, joint: PAINT_CAMPHOR, key: PAINT_ASHLAR,
  });

  // 1F North (-Z) Rear Garden Doorway with ArchitecturalRelief archRing
  g.clearBox(s(72), DECK_Y + 1, s(12), s(88), DECK_Y + s(25), s(19));
  archRing(rearStamp, {
    center: MID_X, spring: DECK_Y + s(18), radius: s(8), thickness: 3, depth: 3,
    stone: PAINT_OAK, joint: PAINT_CAMPHOR, key: PAINT_ASHLAR,
  });

  // 2F Overhanging South Hay-Hoist Loft Door & Timber Balcony
  g.clearBox(s(72), FLOOR2_Y + 1, s(73), s(88), FLOOR2_Y + s(24), s(81));
  archRing(frontStamp, {
    center: MID_X, spring: FLOOR2_Y + s(17), radius: s(8), thickness: 3, depth: 3,
    stone: PAINT_OAK, joint: PAINT_CAMPHOR, key: PAINT_BRASS,
  });
  g.box(s(68), FLOOR2_Y - 2, s(78), s(92), FLOOR2_Y, s(84), PAINT_CAMPHOR, MAT_WOOD);
  for (const bx of [s(70), s(89)]) {
    g.box(bx, FLOOR2_Y - s(7), s(79), bx + 2, FLOOR2_Y - 3, s(83), PAINT_OAK, MAT_WOOD);
    g.box(bx, FLOOR2_Y + 1, s(82), bx + 2, FLOOR2_Y + s(8), s(84), PAINT_OAK, MAT_WOOD);
  }
  g.box(s(68), FLOOR2_Y + s(7), s(83), s(74), FLOOR2_Y + s(8), s(84), PAINT_OAK, MAT_WOOD);
  g.box(s(86), FLOOR2_Y + s(7), s(83), s(92), FLOOR2_Y + s(8), s(84), PAINT_OAK, MAT_WOOD);

  // Clear full-height interior stairwell hatch in East bay & 58-step smooth oak granary staircase
  g.clearBox(s(118), FLOOR2_Y - 2, s(29), s(135), EAVES2_Y - 3, s(74));
  const stairSteps = FLOOR2_Y - DECK_Y; // 58
  for (let st = 0; st < stairSteps; st += 1) {
    const sy = DECK_Y + 1 + st;
    const sz = s(64) - st;
    g.box(s(119), DECK_Y + 1, sz, s(135), sy, sz, PAINT_CAMPHOR, MAT_WOOD);
    g.box(s(119), sy, sz, s(135), sy, sz, PAINT_PINE, MAT_WOOD);
  }
  // Protective 2F timber guardrail along West edge of stairwell hatch
  g.box(s(117), FLOOR2_Y + 1, s(29), s(117) + 1, FLOOR2_Y + s(9), s(74), PAINT_OAK, MAT_WOOD);

  // 1F & 2F Recessed Mullion Windows on all 4 facades (15 panes total, preserved verbatim)
  carveMullionWindow(g, glassPanes, { face: 'right', plane: PLAN_B - 1, u0: s(26), u1: s(38), v0: s(17), v1: s(29) });
  carveMullionWindow(g, glassPanes, { face: 'right', plane: PLAN_B - 1, u0: s(54), u1: s(66), v0: s(17), v1: s(29) });
  carveMullionWindow(g, glassPanes, { face: 'right', plane: PLAN_B - 1, u0: s(40), u1: s(52), v0: FLOOR2_Y + s(9), v1: FLOOR2_Y + s(20) });

  carveMullionWindow(g, glassPanes, { face: 'front', plane: PLAN_D - 1, u0: s(30), u1: s(42), v0: s(17), v1: s(29) });
  carveMullionWindow(g, glassPanes, { face: 'front', plane: PLAN_D - 1, u0: s(118), u1: s(130), v0: s(17), v1: s(29) });
  carveMullionWindow(g, glassPanes, { face: 'rear', plane: PLAN_C + 1, u0: s(32), u1: s(46), v0: s(17), v1: s(29) });
  carveMullionWindow(g, glassPanes, { face: 'rear', plane: PLAN_C + 1, u0: s(114), u1: s(128), v0: s(17), v1: s(29) });
  carveMullionWindow(g, glassPanes, { face: 'left', plane: PLAN_A + 1, u0: s(26), u1: s(38), v0: s(17), v1: s(29) });
  carveMullionWindow(g, glassPanes, { face: 'left', plane: PLAN_A + 1, u0: s(54), u1: s(66), v0: s(17), v1: s(29) });
  carveMullionWindow(g, glassPanes, { face: 'front', plane: PLAN_D - 1, u0: s(32), u1: s(44), v0: FLOOR2_Y + s(9), v1: FLOOR2_Y + s(20) });
  carveMullionWindow(g, glassPanes, { face: 'front', plane: PLAN_D - 1, u0: s(116), u1: s(128), v0: FLOOR2_Y + s(9), v1: FLOOR2_Y + s(20) });
  carveMullionWindow(g, glassPanes, { face: 'rear', plane: PLAN_C + 1, u0: s(34), u1: s(46), v0: FLOOR2_Y + s(9), v1: FLOOR2_Y + s(20) });
  carveMullionWindow(g, glassPanes, { face: 'rear', plane: PLAN_C + 1, u0: s(74), u1: s(86), v0: FLOOR2_Y + s(9), v1: FLOOR2_Y + s(20) });
  carveMullionWindow(g, glassPanes, { face: 'rear', plane: PLAN_C + 1, u0: s(114), u1: s(126), v0: FLOOR2_Y + s(9), v1: FLOOR2_Y + s(20) });
  carveMullionWindow(g, glassPanes, { face: 'left', plane: PLAN_A + 1, u0: s(40), u1: s(52), v0: FLOOR2_Y + s(9), v1: FLOOR2_Y + s(20) });

  // Interior 1F: Central Hamlet Topographic Sand-Table
  g.box(s(68), DECK_Y + 1, s(40), s(92), DECK_Y + s(9), s(54), PAINT_CAMPHOR, MAT_WOOD);
  g.box(s(66), DECK_Y + s(10), s(38), s(94), DECK_Y + s(11), s(56), PAINT_PINE, MAT_WOOD);
  g.box(s(69), DECK_Y + s(12), s(41), s(91), DECK_Y + s(12), s(53), PAINT_MEADOW, MAT_STONE);
  // [dry-container] static water_surface voxel removed
  for (const [mx, mz, col] of [[s(72), s(44), PAL.goldenThatch], [s(86), s(44), PAL.bannerTerracotta], [s(73), s(49), PAL.paleAshlar], [s(85), s(49), PAL.goldenThatch]]) {
    g.box(mx, DECK_Y + s(13), mz, mx + 3, DECK_Y + s(15), mz + 3, col, MAT_WOOD);
  }
  // Stacked harvest grain sacks (West) & timber granary crates (East)
  g.box(s(28), DECK_Y + 1, s(24), s(42), DECK_Y + s(10), s(38), PAINT_THATCH, MAT_WOOD);
  g.box(s(102), DECK_Y + 1, s(20), s(114), DECK_Y + s(11), s(32), PAINT_PINE, MAT_WOOD);
  // 1F & 2F interior ceiling lanterns
  for (const lx of [s(52), s(108)]) {
    g.box(lx, FLOOR2_Y - 3, s(46), lx + 1, FLOOR2_Y, s(46) + 1, PAINT_IRON, MAT_METAL);
    g.box(lx - 2, FLOOR2_Y - 8, s(46) - 2, lx + 2, FLOOR2_Y - 4, s(46) + 2, PAL.lanternGlow, MAT_GLOW);
  }
  g.box(MID_X, EAVES2_Y - 3, s(46), MID_X + 1, EAVES2_Y, s(46) + 1, PAINT_IRON, MAT_METAL);
  g.box(MID_X - 2, EAVES2_Y - 8, s(46) - 2, MID_X + 2, EAVES2_Y - 4, s(46) + 2, PAL.lanternGlow, MAT_GLOW);

  // Steep Watertight Golden-Thatch Gable Roof
  const roofH = RIDGE_Y - EAVES2_Y; // 51
  const roofHalfZ = s(37); // 59
  const midZ = s(46);      // 74
  const x0 = PLAN_A - 8;
  const x1 = PLAN_B + 8;
  for (let dy = 0; dy <= roofH; dy += 2) {
    const y = EAVES2_Y + dy;
    const yTop = Math.min(RIDGE_Y, y + 1);
    const inset = Math.floor((dy * roofHalfZ) / roofH);
    const z0 = (midZ - roofHalfZ) + inset;
    const z1 = (midZ + roofHalfZ) - inset;
    const colFn = ((dy >> 1) % 2 === 0) ? PAINT_THATCH : PAINT_THATCH_DARK;

    g.box(PLAN_A, y, z0, PLAN_B, yTop, z1, colFn, MAT_WOOD);
    g.box(x0, y, z0, x1, yTop, Math.min(z1, z0 + 6), colFn, MAT_WOOD);
    g.box(x0, y, Math.max(z0, z1 - 6), x1, yTop, z1, colFn, MAT_WOOD);

    if (z0 + 6 <= z1 - 6) {
      g.box(PLAN_A, y, z0 + 6, PLAN_A + 2, yTop, z1 - 6, PAINT_PLASTER, MAT_STONE);
      g.box(PLAN_B - 2, y, z0 + 6, PLAN_B, yTop, z1 - 6, PAINT_PLASTER, MAT_STONE);
    }
  }
  // Timber ridge beam, crossed pastoral ridge pins & central wind-vane finial mast
  g.box(x0, RIDGE_Y + 1, midZ - 2, x1, RIDGE_Y + 3, midZ + 2, PAINT_OAK, MAT_WOOD);
  for (const rx of [s(28), s(54), s(106), s(132)]) {
    g.box(rx, RIDGE_Y + 3, midZ - 3, rx + 2, RIDGE_Y + s(6), midZ + 3, PAINT_OAK, MAT_WOOD);
  }
  g.box(MID_X - 2, RIDGE_Y + 3, midZ - 2, MID_X + 2, VANE_Y, midZ + 2, PAINT_IRON, MAT_METAL);
}

function buildClothParts() {
  return Object.freeze([
    Object.freeze({
      position: Object.freeze([toLX(s(60)), toLY(s(30)), toLZ(s(80.2))]),
      size: Object.freeze([0.7, 1.6]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerGreen,
      pin: 'top',
      amplitude: 0.06,
      phase: 0.0,
    }),
    Object.freeze({
      position: Object.freeze([toLX(s(100)), toLY(s(30)), toLZ(s(80.2))]),
      size: Object.freeze([0.7, 1.6]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerGold,
      pin: 'top',
      amplitude: 0.06,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([toLX(s(56)), toLY(s(22)), toLZ(s(136.2))]),
      size: Object.freeze([0.6, 1.3]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerTerracotta,
      pin: 'top',
      amplitude: 0.065,
      phase: 1.6,
    }),
    Object.freeze({
      position: Object.freeze([toLX(s(104)), toLY(s(22)), toLZ(s(136.2))]),
      size: Object.freeze([0.6, 1.3]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerTerracotta,
      pin: 'top',
      amplitude: 0.065,
      phase: 2.4,
    }),
    Object.freeze({
      position: Object.freeze([toLX(s(62)), toLY(s(64)), toLZ(s(80.2))]),
      size: Object.freeze([0.65, 1.4]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerGold,
      pin: 'top',
      amplitude: 0.07,
      phase: 3.1,
    }),
    Object.freeze({
      position: Object.freeze([toLX(s(98)), toLY(s(64)), toLZ(s(80.2))]),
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

  // 1. Swinging Oak Barn Door Leaf (scaled 1.6x for VS = 0.0625)
  const gateBufs = buildLocalSubmeshBuffers(22, 35, 6, 2, 0, 3, (sg) => {
    sg.box(0, 0, 1, 19, 32, 4, PAINT_CAMPHOR, MAT_WOOD);
    sg.box(0, 5, 0, 19, 7, 5, PAINT_IRON, MAT_METAL);
    sg.box(0, 16, 0, 19, 18, 5, PAINT_IRON, MAT_METAL);
    sg.box(0, 27, 0, 19, 29, 5, PAINT_IRON, MAT_METAL);
    sg.box(14, 14, 0, 16, 18, 5, PAINT_BRASS, MAT_METAL);
  }, isLod1);

  // 2. 2F Overhanging Hay-Hoist Jib Beam
  const hoistBufs = buildLocalSubmeshBuffers(10, 19, 26, 5, 14, 2, (sg) => {
    sg.box(3, 13, 0, 6, 16, 22, PAINT_OAK, MAT_WOOD);
    sg.box(3, 3, 19, 6, 13, 21, PAINT_IRON, MAT_METAL);
    sg.box(2, 0, 18, 7, 3, 22, PAINT_BRASS, MAT_METAL);
  }, isLod1);

  // 3. Rotating Village Well Windlass Drum
  const windlassBufs = buildLocalSubmeshBuffers(32, 13, 13, 16, 6, 6, (sg) => {
    sg.box(2, 5, 5, 29, 8, 8, PAINT_PINE, MAT_WOOD);
    sg.box(0, 5, 5, 31, 7, 7, PAINT_IRON, MAT_METAL);
    sg.box(14, 0, 5, 17, 5, 7, PAINT_THATCH_DARK, MAT_WOOD);
  }, isLod1);

  // 4. Summit Pastoral Rooster Wind Vane
  const vaneBufs = buildLocalSubmeshBuffers(22, 11, 6, 11, 2, 3, (sg) => {
    sg.box(2, 3, 2, 19, 5, 3, PAINT_BRASS, MAT_METAL);
    sg.box(14, 5, 2, 19, 8, 3, PAINT_BRASS, MAT_METAL);
    sg.box(2, 5, 2, 6, 8, 3, PAINT_IRON, MAT_METAL);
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


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "village_spring_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 2300,
    spillRimY: 1.3,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "village_spring_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -4.6875,
          y: 1.3,
          z: 4.125,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.725,
      }),
      Object.freeze({
        id: "village_spring_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -4.6875,
          y: 1.45,
          z: 3.3688,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "village_spring_basin_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -4.6875,
      y: 1.55,
      z: 4.125,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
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
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
  buildVisual,
});

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[15.25,11.25,13.625],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":6.1,"hz":5.45,"floorY":0,"ceiling":9.5625}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
