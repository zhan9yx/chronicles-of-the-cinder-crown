/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/p3b_c8_str_livestock_trade_pen.js
 * Unified Variant B Sculptural Upgrade (VS = 0.0625m, S = 1.6):
 * `c8_str_livestock_trade_pen` (街市牲畜交易栏 / Timber-Rail Livestock Trading Paddock)
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_str_livestock_trade_pen';

const VS = 0.0625;
const W = 237;
const H = 157;
const D = 173;

const MID_X = 118;
const MID_Z = 86;

const PLAN_A = 22;
const PLAN_B = 214;
const PLAN_C = 26;
const PLAN_D = 147;
const BARN_B = 102;

const GATE_X0 = 144;
const GATE_X1 = 179;
const GATE_MID = 162;

const GRADE = 0;
const FLOOR2 = 54; // ~3.38m 2F hayloft & auction viewing gallery deck
const EAVES = 99;  // ~6.19m barn eaves plate
const RIDGE = 138; // ~8.63m hay barn gable roof ridge

// Continuous interior oak barn staircase: x = 32..54, ascending South (z=109, y=1) -> North (z=56, y=54)
const ST_X0 = 32;
const ST_X1 = 54;

const NOMINAL_CX = 118.5;
const NOMINAL_CZ = 86.5;

function toM(cells) {
  return +(cells * VS).toFixed(4);
}
function lx(gx) {
  return +((gx - NOMINAL_CX) * VS).toFixed(4);
}
function ly(gy) {
  return +(gy * VS).toFixed(4);
}
function lz(gz) {
  return +((gz - NOMINAL_CZ) * VS).toFixed(4);
}

const SIGN_NODE = 'paddock_broker_scale_sign';
const LANTERN_NODE = 'paddock_gate_stable_lantern';

const MAT_SIGN = 'kinetic_broker_scale_sign';
const MAT_LANTERN = 'kinetic_gate_stable_lantern';
const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';



const PAL = Object.freeze({
  stoneDeep: 0x42454a,
  stoneMid: 0x64686f,
  stoneLight: 0x868a91,
  stoneCap: 0xa2a5ab,
  paddockDirtA: 0x6b563e,
  paddockDirtB: 0x5c4934,
  strawGold: 0xd6b05c,
  strawShade: 0xb89042,
  plasterWarm: 0xd9cdb6,
  barkDeep: 0x422d1c,
  oakDark: 0x523722,
  oakMid: 0x704d2f,
  oakLight: 0x916740,
  plankWarm: 0xae8152,
  shingleA: 0x69462b,
  shingleB: 0x563822,
  shingleRidge: 0x3d2717,
  guildRust: 0x9c422c,
  guildOchre: 0xc48c32,
  canvasCream: 0xd6c9ae,
  ironDark: 0x2a2f37,
  ironMid: 0x4c5460,
  brassGold: 0xc69840,
  lanternWarm: 0xffc966,
});

// Painted surface functions replacing flat solid colors across all large surfaces
const P_STONE_DEEP = paint('ashlar', PAL.stoneDeep);
const P_STONE_MID = paint('ashlar', PAL.stoneMid);
const P_STONE_LIGHT = paint('ashlar', PAL.stoneLight);
const P_STONE_CAP = paint('ashlar', PAL.stoneCap);
const P_DIRT_A = paint('ashlar', PAL.paddockDirtA);
const P_DIRT_B = paint('ashlar', PAL.paddockDirtB);
const P_STRAW_GOLD = paint('thatch', PAL.strawGold);
const P_STRAW_SHADE = paint('thatch', PAL.strawShade);
const P_PLASTER_WARM = paint('plaster', PAL.plasterWarm);
const P_BARK_DEEP = paint('timber', PAL.barkDeep);
const P_OAK_DARK = paint('timber', PAL.oakDark);
const P_OAK_MID = paint('timber', PAL.oakMid);
const P_OAK_LIGHT = paint('timber', PAL.oakLight);
const P_PLANK_WARM = paint('timber', PAL.plankWarm);
const P_SHINGLE_A = paint('tile', PAL.shingleA);
const P_SHINGLE_B = paint('tile', PAL.shingleB);
const P_SHINGLE_RIDGE = paint('tile', PAL.shingleRidge);
const P_IRON_DARK = paint('metal', PAL.ironDark);
const P_IRON_MID = paint('metal', PAL.ironMid);
const P_BRASS_GOLD = paint('metal', PAL.brassGold);

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID_X,
  grade: GRADE,
  plate: EAVES,
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 818,
  name: '街市牲畜交易栏',
  nameEn: 'Timber-Rail Livestock Trading Paddock',
  districtId: 'living_town_streets_and_squares',
  paletteKey: 'street_timber_straw_fieldstone',
  buildingRole: 'street_livestock_trade_pen',
  compactStructure: true,
  tier: 1,
  stories: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: EAVES,
  ridge: RIDGE,
  span: Object.freeze([W, H, D]),
  minY: 0,
  doorW: toM(GATE_X1 - GATE_X0),
  doorH: toM(48),
  doorClearWidthM: toM(GATE_X1 - GATE_X0),
  doorClearHeightM: toM(48),
  tags: Object.freeze(['town_street', 'caravan_gate', 'livestock_pen', 'horse_market']),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  stories: 2,
  floors: 2,
  walkable: true,
  door: Object.freeze({
    cellX: GATE_MID,
    cellY: 1,
    cellZ: PLAN_D,
    widthCells: GATE_X1 - GATE_X0,
    heightCells: 48,
  }),
  doorClearanceMeters: toM(GATE_X1 - GATE_X0),
  doorBaseY: 0,
  plan: Object.freeze({
    minX: lx(PLAN_A + 3),
    maxX: lx(PLAN_B - 3),
    minZ: lz(PLAN_C + 3),
    maxZ: lz(PLAN_D - 3),
    a: PLAN_A,
    b: PLAN_B,
    c: PLAN_C,
    d: PLAN_D,
    mid: MID_X,
    grade: GRADE,
    plate: EAVES,
  }),
  storyHeightsMeters: Object.freeze([toM(FLOOR2), toM(EAVES - FLOOR2)]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_corral_double_gate',
      side: 'south',
      x: lx(GATE_MID),
      y: 0,
      z: lz(PLAN_D),
      clearWidthM: toM(GATE_X1 - GATE_X0),
      clearHeightM: toM(48),
    }),
    Object.freeze({
      id: 'south_appraisal_shed_entry',
      side: 'south',
      x: lx(64),
      y: 0,
      z: lz(PLAN_D),
      clearWidthM: toM(32),
      clearHeightM: toM(42),
    }),
    Object.freeze({
      id: 'barn_to_corral_passage',
      side: 'east',
      x: lx(BARN_B),
      y: 0,
      z: lz(99),
      clearWidthM: toM(26),
      clearHeightM: toM(42),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'barn_hayloft_oak_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: lx(43), y: 0, z: lz(109) }),
      end: Object.freeze({ x: lx(43), y: ly(FLOOR2), z: lz(56) }),
      widthM: toM(ST_X1 - ST_X0),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'livestock_corral_paddock_1f',
      name: '东侧原木牲畜交易围栏圈舍',
      floor: 0,
      floorY: 0,
      ceilingY: ly(EAVES),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: lx(BARN_B + 3), y: 0, z: lz(32) }),
        max: Object.freeze({ x: lx(PLAN_B - 3), y: ly(EAVES), z: lz(PLAN_D - 3) }),
      }),
    }),
    Object.freeze({
      id: 'fodder_barn_and_appraisal_1f',
      name: '西侧牲畜交易登记与草料棚',
      floor: 0,
      floorY: 0,
      ceilingY: ly(51),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: lx(PLAN_A + 5), y: 0, z: lz(32) }),
        max: Object.freeze({ x: lx(BARN_B - 3), y: ly(51), z: lz(PLAN_D - 3) }),
      }),
    }),
    Object.freeze({
      id: 'hayloft_auction_gallery_2f',
      name: '二层干草储料阁楼与拍卖观摩台',
      floor: 1,
      floorY: ly(FLOOR2),
      ceilingY: ly(EAVES),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: lx(PLAN_A + 3), y: ly(FLOOR2), z: lz(29) }),
        max: Object.freeze({ x: lx(BARN_B + 6), y: ly(EAVES), z: lz(PLAN_D) }),
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    speed: 1.1,
    amplitude: 0.16,
    pivot: Object.freeze([lx(GATE_MID), ly(50), lz(PLAN_D - 2)]),
  }),
  Object.freeze({
    node: LANTERN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    speed: 1.35,
    amplitude: 0.14,
    pivot: Object.freeze([lx(90), ly(46), lz(PLAN_D - 2)]),
  }),
]);

function makeSocket(id, approach, contact, exit, part) {
  const rec = {
    id,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }),
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }),
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }),
    }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({
    kind: 'livestock_fodder_tack_chest',
    slots: 24,
  }),
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_paddock_corral_gate',
      [lx(GATE_MID), 0, lz(PLAN_D + 16)],
      [lx(GATE_MID), 0, lz(PLAN_D)],
      [lx(GATE_MID), 0, lz(PLAN_D + 22)]
    ),
    makeSocket(
      'sock_livestock_appraisal_desk',
      [lx(74), 0, lz(128)],
      [lx(74), 0, lz(115)],
      [lx(74), 0, lz(134)]
    ),
    makeSocket(
      'sock_harness_branding_bench',
      [lx(77), 0, lz(70)],
      [lx(77), 0, lz(58)],
      [lx(77), 0, lz(77)]
    ),
    makeSocket(
      'sock_fodder_tack_chest',
      [lx(80), ly(FLOOR2), lz(58)],
      [lx(80), ly(FLOOR2), lz(45)],
      [lx(80), ly(FLOOR2), lz(64)]
    ),
    makeSocket(
      'sock_broker_scale_sign',
      [lx(GATE_MID), 0, lz(PLAN_D + 13)],
      [lx(GATE_MID), ly(43), lz(PLAN_D - 2)],
      [lx(GATE_MID), 0, lz(PLAN_D + 19)],
      SIGN_NODE
    ),
    makeSocket(
      'sock_gate_stable_lantern',
      [lx(90), 0, lz(PLAN_D + 10)],
      [lx(90), ly(40), lz(PLAN_D - 2)],
      [lx(90), 0, lz(PLAN_D + 16)],
      LANTERN_NODE
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_paddock_corral_south',
      kind: 'door',
      socket: 'sock_paddock_corral_gate',
      at: Object.freeze([lx(GATE_MID), 0, lz(PLAN_D)]),
    }),
    Object.freeze({
      id: 'counter_livestock_appraisal_desk',
      kind: 'counter',
      socket: 'sock_livestock_appraisal_desk',
      at: Object.freeze([lx(74), 0, lz(115)]),
    }),
    Object.freeze({
      id: 'station_harness_branding_bench',
      kind: 'station',
      domain: 'crafting',
      socket: 'sock_harness_branding_bench',
      at: Object.freeze([lx(77), 0, lz(58)]),
    }),
    Object.freeze({
      id: 'storage_fodder_tack_chest',
      kind: 'storage',
      socket: 'sock_fodder_tack_chest',
      at: Object.freeze([lx(80), ly(FLOOR2), lz(45)]),
      slots: 24,
      accepts: Object.freeze(['material', 'consumable', 'fodder']),
    }),
    Object.freeze({
      id: 'control_broker_scale_sign',
      kind: 'control',
      node: SIGN_NODE,
      socket: 'sock_broker_scale_sign',
      at: Object.freeze([lx(GATE_MID), ly(43), lz(PLAN_D - 2)]),
    }),
    Object.freeze({
      id: 'control_gate_stable_lantern',
      kind: 'control',
      node: LANTERN_NODE,
      socket: 'sock_gate_stable_lantern',
      at: Object.freeze([lx(90), ly(40), lz(PLAN_D - 2)]),
    }),
  ]),
});

const GLASS_PANES = Object.freeze([
  Object.freeze({ position: Object.freeze([lx(PLAN_A), ly(27), lz(61)]), size: Object.freeze([0.08, 1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc966 }),
  Object.freeze({ position: Object.freeze([lx(PLAN_A), ly(27), lz(118)]), size: Object.freeze([0.08, 1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc966 }),
  Object.freeze({ position: Object.freeze([lx(PLAN_A), ly(FLOOR2 + 22), lz(61)]), size: Object.freeze([0.08, 1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd074 }),
  Object.freeze({ position: Object.freeze([lx(PLAN_A), ly(FLOOR2 + 22), lz(118)]), size: Object.freeze([0.08, 1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd074 }),
  Object.freeze({ position: Object.freeze([lx(64), ly(FLOOR2 + 22), lz(PLAN_C)]), size: Object.freeze([1.4, 1.0, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc45e }),
  Object.freeze({ position: Object.freeze([lx(93), ly(FLOOR2 + 22), lz(PLAN_D)]), size: Object.freeze([1.0, 1.0, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd074 }),
]);

const CLOTH_PARTS = Object.freeze([
  Object.freeze({ position: Object.freeze([lx(51), ly(45), lz(PLAN_D + 8)]), size: Object.freeze([2.2, 1.0, 0.08]), rotation: Object.freeze([-0.40, 0, 0]), tint: PAL.guildRust, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(83), ly(45), lz(PLAN_D + 8)]), size: Object.freeze([2.2, 1.0, 0.08]), rotation: Object.freeze([-0.40, 0, 0]), tint: PAL.canvasCream, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(138), ly(48), lz(PLAN_D + 5)]), size: Object.freeze([0.75, 1.5, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.guildRust, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(186), ly(48), lz(PLAN_D + 5)]), size: Object.freeze([0.75, 1.5, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.guildOchre, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(195), ly(40), lz(77)]), size: Object.freeze([0.08, 1.0, 2.0]), rotation: Object.freeze([0, 0, 0.35]), tint: PAL.canvasCream, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(195), ly(40), lz(106)]), size: Object.freeze([0.08, 1.0, 2.0]), rotation: Object.freeze([0, 0, 0.35]), tint: PAL.guildOchre, pin: 'top' }),
]);

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function buildGroundAndPaddockFloor(g) {
  // Continuous ground-level fieldstone rim, cobble apron & compacted paddock earth (y = 0)
  g.box(16, 0, 19, 221, 0, 157, P_STONE_MID);
  for (let x = BARN_B; x <= PLAN_B - 3; x += 10) {
    for (let z = PLAN_C + 3; z <= PLAN_D - 3; z += 10) {
      const n = hash3(x >> 3, 0, z >> 3);
      const col = n < 0.18 ? P_STRAW_SHADE : n < 0.60 ? P_DIRT_A : P_DIRT_B;
      g.box(x, 0, z, Math.min(PLAN_B - 3, x + 9), 0, Math.min(PLAN_D - 3, z + 9), col);
    }
  }
  g.box(PLAN_A + 3, 0, PLAN_C + 3, BARN_B, 0, PLAN_D - 2, P_PLANK_WARM);
  for (let x = PLAN_A + 6; x <= BARN_B - 3; x += 12) {
    g.box(x, 0, PLAN_C + 3, x + 1, 0, PLAN_D - 2, P_OAK_MID);
  }
}

function buildBarnAndHayloft(g, isLod1) {
  // 1F West Hay Barn & Appraisal Shed Walls (x = PLAN_A..BARN_B, z = PLAN_C..PLAN_D, y = 1..51)
  g.box(PLAN_A, 1, PLAN_C, BARN_B, 16, PLAN_C + 3, P_STONE_MID);
  g.box(PLAN_A, 1, PLAN_C, PLAN_A + 3, 16, PLAN_D, P_STONE_MID);
  g.box(BARN_B - 3, 1, PLAN_C, BARN_B, 16, PLAN_D, P_STONE_MID);
  g.box(PLAN_A, 1, PLAN_D - 3, BARN_B, 16, PLAN_D, P_STONE_MID);
  g.box(PLAN_A, 17, PLAN_C, BARN_B, 51, PLAN_C + 3, P_PLASTER_WARM);
  g.box(PLAN_A, 17, PLAN_C, PLAN_A + 3, 51, PLAN_D, P_PLASTER_WARM);
  g.box(BARN_B - 3, 17, PLAN_C, BARN_B, 51, PLAN_D, P_PLASTER_WARM);
  g.box(PLAN_A, 17, PLAN_D - 3, BARN_B, 51, PLAN_D, P_PLASTER_WARM);

  for (const [px, pz] of [[PLAN_A, PLAN_C], [BARN_B - 3, PLAN_C], [PLAN_A, PLAN_D - 3], [BARN_B - 3, PLAN_D - 3]]) {
    g.box(px, 1, pz, px + 3, 51, pz + 3, P_BARK_DEEP);
  }
  for (const ry of [17, 35, 49, 51]) {
    g.box(PLAN_A, ry, PLAN_C, BARN_B, ry + 1, PLAN_C + 3, P_OAK_DARK);
    g.box(PLAN_A, ry, PLAN_C, PLAN_A + 3, ry + 1, PLAN_D, P_OAK_DARK);
    g.box(BARN_B - 3, ry, PLAN_C, BARN_B, ry + 1, PLAN_D, P_OAK_DARK);
    g.box(PLAN_A, ry, PLAN_D - 3, BARN_B, ry + 1, PLAN_D, P_OAK_DARK);
  }

  // 1F West Window Openings matching GLASS_PANES
  for (const wz of [61, 118]) {
    g.clearBox(PLAN_A, 19, wz - 10, PLAN_A + 3, 35, wz + 10);
    g.box(PLAN_A - 2, 17, wz - 11, PLAN_A + 3, 18, wz + 11, P_OAK_LIGHT);
    g.box(PLAN_A - 2, 36, wz - 11, PLAN_A + 3, 37, wz + 11, P_OAK_DARK);
    if (!isLod1) {
      g.box(PLAN_A + 1, 19, wz, PLAN_A + 1, 35, wz, P_OAK_DARK);
      g.box(PLAN_A + 1, 27, wz - 10, PLAN_A + 1, 27, wz + 10, P_OAK_DARK);
    }
  }

  // 2F Hayloft & East-Facing Auction Viewing Gallery Deck (y = 52..54, x = PLAN_A..BARN_B+6)
  for (let z = PLAN_C + 6; z <= PLAN_D - 6; z += 19) {
    g.box(BARN_B + 1, 50, z, BARN_B + 5, 53, z + 3, P_BARK_DEEP);
  }
  g.box(PLAN_A, FLOOR2 - 2, PLAN_C, BARN_B + 6, FLOOR2 - 1, PLAN_D, P_OAK_DARK);
  g.box(PLAN_A, FLOOR2, PLAN_C, BARN_B + 6, FLOOR2, PLAN_D, P_PLANK_WARM);

  // 2F Hayloft Walls
  g.box(PLAN_A, FLOOR2 + 1, PLAN_C, BARN_B, EAVES - 1, PLAN_C + 3, P_OAK_MID);
  g.box(PLAN_A, FLOOR2 + 1, PLAN_C, PLAN_A + 3, EAVES - 1, PLAN_D, P_OAK_MID);
  g.box(PLAN_A, FLOOR2 + 1, PLAN_D - 3, BARN_B, EAVES - 1, PLAN_D, P_OAK_MID);
  for (const ry of [FLOOR2 + 1, FLOOR2 + 16, EAVES - 3, EAVES - 1]) {
    g.box(PLAN_A, ry, PLAN_C, BARN_B, ry + 1, PLAN_C + 3, P_OAK_DARK);
    g.box(PLAN_A, ry, PLAN_C, PLAN_A + 3, ry + 1, PLAN_D, P_OAK_DARK);
    g.box(PLAN_A, ry, PLAN_D - 3, BARN_B, ry + 1, PLAN_D, P_OAK_DARK);
  }
  // East 2F Auction Viewing Gallery Balustrade & Supporting Roof Posts
  for (let z = PLAN_C; z <= PLAN_D; z += 22) {
    g.box(BARN_B + 4, FLOOR2 + 1, Math.min(PLAN_D - 2, z), BARN_B + 6, EAVES, Math.min(PLAN_D, z + 2), P_BARK_DEEP);
  }
  g.box(BARN_B + 4, FLOOR2 + 13, PLAN_C, BARN_B + 6, FLOOR2 + 15, PLAN_D, P_OAK_LIGHT);
  g.box(BARN_B + 4, FLOOR2 + 6, PLAN_C, BARN_B + 6, FLOOR2 + 8, PLAN_D, P_OAK_MID);
  g.box(BARN_B + 4, EAVES - 3, PLAN_C, BARN_B + 6, EAVES, PLAN_D, P_OAK_DARK);

  // 2F Window Openings matching GLASS_PANES
  for (const wz of [61, 118]) {
    g.clearBox(PLAN_A, FLOOR2 + 14, wz - 10, PLAN_A + 3, FLOOR2 + 30, wz + 10);
    g.box(PLAN_A - 2, FLOOR2 + 12, wz - 11, PLAN_A + 3, FLOOR2 + 13, wz + 11, P_OAK_LIGHT);
    if (!isLod1) {
      g.box(PLAN_A + 1, FLOOR2 + 14, wz, PLAN_A + 1, FLOOR2 + 30, wz, P_OAK_DARK);
    }
  }
  g.clearBox(53, FLOOR2 + 14, PLAN_C, 75, FLOOR2 + 30, PLAN_C + 3);
  g.box(51, FLOOR2 + 12, PLAN_C - 2, 77, FLOOR2 + 13, PLAN_C + 3, P_OAK_LIGHT);
  g.clearBox(85, FLOOR2 + 14, PLAN_D - 3, 101, FLOOR2 + 30, PLAN_D);
  g.box(83, FLOOR2 + 12, PLAN_D - 3, 103, FLOOR2 + 13, PLAN_D + 2, P_OAK_LIGHT);

  // ArchitecturalRelief on Barn South, West & North facades (LOD0)
  if (!isLod1) {
    const frontStamp = wallFrame(g, 'front', PLAN_D);
    const westStamp = wallFrame(g, 'left', PLAN_A);
    const rearStamp = wallFrame(g, 'rear', PLAN_C);
    steppedPier(frontStamp, { center: PLAN_A + 3, base: 1, spring: 28, half: 3, stone: P_STONE_LIGHT, trim: P_STONE_CAP });
    steppedPier(frontStamp, { center: BARN_B - 3, base: 1, spring: 28, half: 3, stone: P_STONE_LIGHT, trim: P_STONE_CAP });
    steppedPier(westStamp, { center: PLAN_C + 3, base: 1, spring: 28, half: 3, stone: P_STONE_LIGHT, trim: P_STONE_CAP });
    steppedPier(westStamp, { center: PLAN_D - 3, base: 1, spring: 28, half: 3, stone: P_STONE_LIGHT, trim: P_STONE_CAP });
    steppedPier(rearStamp, { center: PLAN_A + 3, base: 1, spring: 28, half: 3, stone: P_STONE_LIGHT, trim: P_STONE_CAP });
    westStamp(PLAN_C + 6, 16, 0, PLAN_D - 6, 17, 2, P_STONE_CAP);
    rearStamp(PLAN_A + 6, 16, 0, BARN_B - 6, 17, 2, P_STONE_CAP);
    archRing(frontStamp, {
      center: 64, spring: 28, radius: 14, thickness: 3, depth: 3,
      stone: P_OAK_LIGHT, joint: P_BARK_DEEP, key: P_BRASS_GOLD,
    });
    archRing(frontStamp, {
      center: 64, spring: FLOOR2 + 22, radius: 11, thickness: 3, depth: 3,
      stone: P_OAK_LIGHT, joint: P_BARK_DEEP, key: P_BRASS_GOLD,
    });
  }

  // Steep Thatched & Wood-Shingle Barn Gable Roof (ridge along x = 66)
  const barnMidX = 66;
  const roofHalfX = 50; // x = 16..116 at eaves
  const roofH = RIDGE - EAVES; // 39
  for (let dy = 0; dy <= roofH; dy += 2) {
    const y = EAVES + dy;
    const yTop = Math.min(RIDGE, y + 1);
    const inset = Math.floor((dy * roofHalfX) / roofH);
    const x0 = (barnMidX - roofHalfX) + inset;
    const x1 = (barnMidX + roofHalfX) - inset;
    const z0 = PLAN_C - 6;
    const z1 = PLAN_D + 6;
    const roofCol = dy < 10 ? (dy % 4 === 0 ? P_SHINGLE_A : P_SHINGLE_B) : (((dy >> 1) % 2 === 0) ? P_STRAW_GOLD : P_STRAW_SHADE);

    g.box(x0, y, PLAN_C, x1, yTop, PLAN_D, roofCol);
    g.box(x0, y, z0, Math.min(x1, x0 + 6), yTop, z1, roofCol);
    g.box(Math.max(x0, x1 - 6), y, z0, x1, yTop, z1, roofCol);

    if (x0 + 6 <= x1 - 6) {
      g.box(x0 + 6, y, PLAN_C, x1 - 6, yTop, PLAN_C + 2, P_OAK_MID);
      g.box(x0 + 6, y, PLAN_D - 2, x1 - 6, yTop, PLAN_D, P_OAK_MID);
    }
  }
  if (!isLod1) {
    // Exposed eaves rafters along West & East barn eaves
    for (let rz = PLAN_C - 4; rz <= PLAN_D + 4; rz += 9) {
      g.box(barnMidX - roofHalfX, EAVES - 2, rz, barnMidX - roofHalfX + 6, EAVES - 1, rz + 2, P_BARK_DEEP);
      g.box(barnMidX + roofHalfX - 6, EAVES - 2, rz, barnMidX + roofHalfX, EAVES - 1, rz + 2, P_BARK_DEEP);
    }
  }
  g.box(barnMidX - 2, RIDGE, PLAN_C - 8, barnMidX + 2, RIDGE + 3, PLAN_D + 8, P_SHINGLE_RIDGE);
}

function buildCorralTroughAndManger(g, isLod1) {
  // 1. North Rear Fieldstone Windbreak Wall with Stepped Pilasters (x = BARN_B..PLAN_B, z = PLAN_C..PLAN_C+5)
  g.box(BARN_B, 1, PLAN_C, PLAN_B, 35, PLAN_C + 3, P_STONE_MID);
  g.box(BARN_B, 36, PLAN_C - 2, PLAN_B, 38, PLAN_C + 5, P_STONE_CAP);
  for (let x = 122; x <= PLAN_B; x += 29) {
    g.box(x - 2, 1, PLAN_C - 2, x + 3, 38, PLAN_C + 5, P_STONE_LIGHT);
  }
  if (!isLod1) {
    const northWall = wallFrame(g, 'rear', PLAN_C);
    for (let x = 122; x <= PLAN_B - 6; x += 29) {
      steppedPier(northWall, { center: x, base: 1, spring: 28, half: 3, stone: P_STONE_LIGHT, trim: P_STONE_CAP });
    }
  }

  // 2. East & South Heavy-Timber Triple-Rail Livestock Corral Fence
  for (let z = PLAN_C + 6; z <= PLAN_D; z += 19) {
    g.box(PLAN_B - 3, 1, z - 2, PLAN_B, 8, z + 2, P_STONE_LIGHT);
    g.box(PLAN_B - 3, 9, z - 2, PLAN_B, 29, z + 2, P_BARK_DEEP);
  }
  for (const ry of [10, 18, 26]) {
    g.box(PLAN_B - 2, ry, PLAN_C + 3, PLAN_B - 1, ry + 2, PLAN_D, P_OAK_LIGHT);
  }
  for (const px of [115, 131, 141, 182, 198, 213]) {
    g.box(px - 2, 1, PLAN_D - 3, px + 2, 8, PLAN_D, P_STONE_LIGHT);
    g.box(px - 2, 9, PLAN_D - 3, px + 2, 29, PLAN_D, P_BARK_DEEP);
  }
  for (const ry of [10, 18, 26]) {
    g.box(BARN_B, ry, PLAN_D - 2, GATE_X0 - 2, ry + 2, PLAN_D - 1, P_OAK_LIGHT);
    g.box(GATE_X1 + 2, ry, PLAN_D - 2, PLAN_B, ry + 2, PLAN_D - 1, P_OAK_LIGHT);
  }

  // Tall Broker Gate Arch Posts & Overhead Crossbeam over Corral Entrance
  g.box(GATE_X0 - 5, 1, PLAN_D - 3, GATE_X0 - 2, 58, PLAN_D, P_BARK_DEEP);
  g.box(GATE_X1 + 2, 1, PLAN_D - 3, GATE_X1 + 5, 58, PLAN_D, P_BARK_DEEP);
  g.box(GATE_X0 - 6, 51, PLAN_D - 5, GATE_X1 + 6, 56, PLAN_D + 2, P_OAK_DARK);
  g.box(GATE_X0 - 5, 49, PLAN_D - 3, GATE_X1 + 5, 50, PLAN_D, P_IRON_DARK, MAT_METAL);
  g.box(GATE_X0 - 5, 5, PLAN_D + 2, GATE_X0 - 3, 27, PLAN_D + 13, P_OAK_MID);
  g.box(GATE_X1 + 3, 5, PLAN_D + 2, GATE_X1 + 5, 27, PLAN_D + 13, P_OAK_MID);

  // 3. East Shaded Hay-Manger Lean-To Canopy & Feed Trough (x = 195..213, z = 64..122)
  for (const pz of [67, 93, 118]) {
    g.box(195, 1, pz, 197, 40, pz + 2, P_BARK_DEEP);
    g.box(195, 38, pz, PLAN_B, 40, pz + 2, P_OAK_DARK);
  }
  g.box(194, 40, 64, 203, 43, 122, P_STRAW_SHADE);
  g.box(204, 43, 64, PLAN_B, 46, 122, P_STRAW_GOLD);
  g.box(202, 1, 70, 210, 10, 115, P_OAK_DARK);
  g.box(203, 8, 72, 208, 13, 114, P_STRAW_GOLD);

  // 4. Dry-Carved Granite Livestock Watering Trough (`WATER_LAYOUT_V2`, ZERO baked water voxels!)
  g.box(150, 1, 38, 186, 13, 51, P_STONE_LIGHT);
  g.box(150, 12, 38, 186, 13, 51, P_STONE_CAP);
  g.clearBox(154, 5, 42, 182, 16, 48);
  g.box(149, 1, 43, 152, 24, 46, P_OAK_DARK);
  g.box(150, 19, 44, 157, 21, 45, P_IRON_MID, MAT_METAL);
  g.box(146, 18, 44, 149, 20, 45, P_IRON_DARK, MAT_METAL);
}

function carvePortalsAndBuildStairs(g) {
  // 1. South Corral Double Stockade Gate
  g.clearBox(GATE_X0, 1, PLAN_D - 6, GATE_X1, 48, PLAN_D + 10);
  // 2. South Appraisal Shed Entrance
  g.clearBox(48, 1, PLAN_D - 6, 80, 42, PLAN_D + 10);
  g.box(46, 43, PLAN_D - 3, 82, 45, PLAN_D + 2, P_BARK_DEEP);
  // 3. East Barn-to-Corral Connecting Passage
  g.clearBox(BARN_B - 6, 1, 86, BARN_B + 6, 42, 112);
  g.box(BARN_B - 3, 43, 85, BARN_B, 45, 114, P_BARK_DEEP);
  // 4. 2F South Hayloft Pitching Doorway
  g.clearBox(51, FLOOR2 + 1, PLAN_D - 5, 77, FLOOR2 + 35, PLAN_D + 5);
  g.box(50, FLOOR2 + 36, PLAN_D - 3, 78, FLOOR2 + 38, PLAN_D + 2, P_BARK_DEEP);

  // 5. Full-height Stairwell Cutout in West-North Barn Bay BEFORE placing steps
  g.clearBox(ST_X0, 1, 56, ST_X1, EAVES - 3, 109);

  // 6. Continuous 54-step solid-riser oak barn staircase: South (z=109, y=1) -> North (z=56, y=54)
  for (let i = 0; i < 54; i++) {
    const sy = 1 + i;
    const sz = 109 - i;
    if (sy > 1) g.box(ST_X0, 1, sz, ST_X1, sy - 1, sz, P_OAK_DARK);
    g.box(ST_X0, sy, sz, ST_X1, sy, sz, P_PLANK_WARM);
    g.set(ST_X0, sy, sz, P_OAK_MID(ST_X0, sy, sz));
    g.set(ST_X1, sy, sz, P_OAK_MID(ST_X1, sy, sz));
  }
  // Ensure 2F North landing (z = 30..55) is flush & solid
  g.box(ST_X0 - 2, FLOOR2 - 2, 30, ST_X1 + 3, FLOOR2 - 1, 55, P_OAK_DARK);
  g.box(ST_X0 - 2, FLOOR2, 30, ST_X1 + 3, FLOOR2, 55, P_PLANK_WARM);

  // 7. 2F Stairwell safety guardrails seated cleanly on uncut FLOOR2 slab
  g.box(ST_X1 + 1, FLOOR2 + 1, 56, ST_X1 + 2, FLOOR2 + 14, 58, P_BARK_DEEP);
  g.box(ST_X1 + 1, FLOOR2 + 1, 83, ST_X1 + 2, FLOOR2 + 14, 85, P_BARK_DEEP);
  g.box(ST_X1 + 1, FLOOR2 + 1, 109, ST_X1 + 2, FLOOR2 + 14, 111, P_BARK_DEEP);
  g.box(ST_X1 + 1, FLOOR2 + 13, 56, ST_X1 + 2, FLOOR2 + 14, 111, P_OAK_LIGHT);
  g.box(ST_X1 + 1, FLOOR2 + 6, 56, ST_X1 + 2, FLOOR2 + 8, 111, P_OAK_MID);
  g.box(ST_X0, FLOOR2 + 13, 110, ST_X1 + 2, FLOOR2 + 14, 111, P_OAK_LIGHT);
  g.box(ST_X0, FLOOR2 + 1, 109, ST_X0 + 1, FLOOR2 + 14, 111, P_BARK_DEEP);
}

function buildFurnishingsAndLighting(g) {
  // 1F Appraisal Registration Desk & Oil Lamp
  g.box(64, 1, 115, 86, 14, 123, P_OAK_DARK);
  g.box(62, 15, 114, 88, 16, 125, P_PLANK_WARM);
  g.box(67, 17, 117, 74, 17, 122, PAL.canvasCream);
  g.box(80, 17, 118, 82, 19, 120, P_BRASS_GOLD, MAT_METAL);
  g.box(80, 20, 118, 82, 22, 120, PAL.lanternWarm, MAT_LAMP);

  // 1F Harness & Branding Workbench
  g.box(70, 1, 51, 90, 13, 61, P_OAK_DARK);
  g.box(69, 14, 50, 91, 15, 62, P_OAK_LIGHT);
  g.box(74, 16, 54, 80, 18, 58, P_IRON_MID, MAT_METAL);

  // Stacked Golden Hay Bales (1F NW & 2F Hayloft)
  g.box(67, 1, 32, 90, 13, 45, P_STRAW_GOLD);
  g.box(70, 14, 34, 86, 22, 43, P_STRAW_SHADE);
  g.box(70, FLOOR2 + 1, 38, 90, FLOOR2 + 11, 51, P_OAK_DARK);
  g.box(70, FLOOR2 + 6, 38, 90, FLOOR2 + 7, 51, P_IRON_DARK, MAT_METAL);
  g.box(78, FLOOR2 + 8, 51, 82, FLOOR2 + 11, 51, P_BRASS_GOLD, MAT_METAL);
  g.box(67, FLOOR2 + 1, 70, 90, FLOOR2 + 14, 86, P_STRAW_GOLD);
  g.box(70, FLOOR2 + 15, 74, 86, FLOOR2 + 24, 83, P_STRAW_SHADE);

  // Nighttime Gatepost, Lean-To & Hayloft Lanterns
  for (const gx of [GATE_X0 - 5, GATE_X1 + 5]) {
    g.box(gx, 38, PLAN_D, gx + 1, 40, PLAN_D + 5, P_IRON_DARK, MAT_METAL);
    g.box(gx - 2, 41, PLAN_D + 3, gx + 2, 45, PLAN_D + 6, PAL.lanternWarm, MAT_LAMP);
    g.box(gx - 2, 46, PLAN_D + 3, gx + 2, 47, PLAN_D + 6, P_IRON_DARK, MAT_METAL);
  }
  g.box(192, 34, 93, 195, 35, 94, P_IRON_DARK, MAT_METAL);
  g.box(190, 29, 91, 194, 33, 95, PAL.lanternWarm, MAT_LAMP);
  g.box(BARN_B + 5, EAVES - 8, 86, BARN_B + 6, EAVES - 3, 87, P_IRON_DARK, MAT_METAL);
  g.box(BARN_B + 3, EAVES - 13, 85, BARN_B + 7, EAVES - 9, 88, PAL.lanternWarm, MAT_LAMP);

  // Banner Poles & Support Brackets
  for (const bx of [138, 186]) {
    g.box(bx, 56, PLAN_D, bx + 1, 57, PLAN_D + 5, P_OAK_DARK);
    g.box(bx - 5, 56, PLAN_D + 5, bx + 5, 57, PLAN_D + 5, P_IRON_MID, MAT_METAL);
  }
  g.box(90, 46, PLAN_D - 3, 91, 50, PLAN_D + 3, P_IRON_DARK, MAT_METAL);
}

function buildMovableSubmeshes(g) {
  // 1. Named Movable Broker Brand & Balance-Scale Signboard (`paddock_broker_scale_sign`)
  const sz = PLAN_D - 2;
  g.box(GATE_MID, 46, sz, GATE_MID + 1, 49, sz, P_IRON_DARK, MAT_SIGN);
  g.box(GATE_MID - 6, 38, sz, GATE_MID + 6, 46, sz, P_OAK_DARK, MAT_SIGN);
  g.box(GATE_MID - 5, 40, sz - 1, GATE_MID + 5, 45, sz + 1, P_BRASS_GOLD, MAT_SIGN);

  // 2. Named Movable South Gate Stable Lantern (`paddock_gate_stable_lantern`)
  const lz0 = PLAN_D + 2;
  g.box(90, 43, lz0, 91, 46, lz0, P_IRON_DARK, MAT_LANTERN);
  g.box(88, 42, lz0 - 2, 92, 42, lz0 + 2, P_IRON_MID, MAT_LANTERN);
  g.box(88, 37, lz0 - 2, 92, 41, lz0 + 2, PAL.lanternWarm, MAT_LANTERN);
  g.box(88, 35, lz0 - 2, 92, 36, lz0 + 2, P_IRON_DARK, MAT_LANTERN);
}

function attachNamedKineticChildren(handle) {
  const obj = handle?.object3D;
  if (!obj || !Array.isArray(obj.buffers)) return;
  if (!Array.isArray(obj.children)) obj.children = [];

  const bindNode = (nodeName, matKey) => {
    const matched = obj.buffers.filter((b) => b && b.materialKey === matKey);
    if (matched.length === 0) return;
    obj.buffers = obj.buffers.filter((b) => !matched.includes(b));
    obj.children.push({
      name: nodeName,
      position: { x: 0, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      buffers: matched.map((b, bi) => ({ ...b, name: b.name && b.name !== nodeName ? b.name : `${nodeName}_mesh_${bi}` })),
      children: [],
    });
  };

  bindNode(SIGN_NODE, MAT_SIGN);
  bindNode(LANTERN_NODE, MAT_LANTERN);

  const prevGetByName = typeof obj.getObjectByName === 'function' ? obj.getObjectByName.bind(obj) : null;
  obj.getObjectByName = (name) => {
    const hit = obj.children.find((c) => c && c.name === name);
    if (hit) return hit;
    return prevGetByName ? prevGetByName(name) : null;
  };
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([{"id": "p3b_c8_str_livestock_trade_pen_basin", "closedShell": true, "initialMass": 0, "capacityL": 220, "spillRimY": 0.875, "allowedKinds": ["water"], "ports": [{"id": "p3b_c8_str_livestock_trade_pen_basin_open_top", "kind": "open_top", "localPos": {"x": 0, "y": 0.875, "z": 0}, "normal": {"x": 0, "y": 1, "z": 0}, "radiusM": 0.45}]}]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id ? id : entryId;
  const rawCtx = id && typeof id === 'object' ? id : (ctx || {});
  const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  buildGroundAndPaddockFloor(g);
  buildBarnAndHayloft(g, isLod1);
  buildCorralTroughAndManger(g, isLod1);
  carvePortalsAndBuildStairs(g);
  buildFurnishingsAndLighting(g);
  buildMovableSubmeshes(g);

  effectiveCtx?.inspectGrid?.(g, 'root');

  const handle = finish(effectiveId, g, effectiveCtx, {
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: GLASS_PANES,
    clothParts: CLOTH_PARTS,
    kineticParts,
  });

  if (handle) {
    handle.groundOffsetY = 0;
    handle.spec = spec;
    handle.facadePlan = facadePlan;
    handle.interiorMeta = interiorMeta;
    handle.atomicSpec = atomicSpec;
    handle.furnishingMeta = furnishingMeta;
    handle.kineticParts = kineticParts;
    handle.glassPanes = GLASS_PANES;
    handle.clothParts = CLOTH_PARTS;
    attachNamedKineticChildren(handle);
    fixInvertedWinding(handle.object3D);
  }

  return handle;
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

export default {
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
};

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.875,8.875,9],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":5.15,"hz":3.6,"floorY":0,"ceiling":7.5438}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
export const buildVisual = build;
