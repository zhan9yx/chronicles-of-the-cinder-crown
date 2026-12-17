/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/p3b_c8_str_livestock_trade_pen.js
 * Phase 3 (S2_PHASE3) Wave P3B35 Seat 1 (`neon01`) Dedicated Rework Module:
 * `c8_str_livestock_trade_pen` (街市牲畜交易栏 / 牲口交易栏 / Timber-Rail Livestock Trading Paddock)
 *
 * Key Upgrades:
 *  1. Zero `levels_disconnected`: Full-height clear stairwell (`g.clearBox`) in the West-North barn
 *     bay with 34 continuous solid-riser oak steps (1.40m wide, >= 2.60m headroom) connecting the 1F
 *     livestock appraisal shed & timber corral (`0.0m`) to the 2F hayloft & East-facing auction
 *     viewing gallery (`3.40m`); South corral double-leaf stockade gate (2.20m x 3.00m), South
 *     appraisal shed entrance (2.00m x 2.60m), East shed-to-corral passage (1.60m x 2.60m), and
 *     2F South hayloft pitching doorway (1.60m x 2.10m) hollowed via `g.clearBox` with zero glass
 *     in passage.
 *  2. Street Livestock Paddock Heritage & Dry-Carved Trough (`waterLayout` v2): Preserves rough
 *     timber triple-rail livestock corral, thatched/wood-shingle hay barn with golden straw bales,
 *     auctioneer appraisal registration desk, rear fieldstone windbreak wall, East hay-manger
 *     lean-to, and a 100% dry-carved granite livestock watering trough with hand pump registered
 *     in `WATER_LAYOUT_V2` (zero baked water voxels).
 *  3. Real Named Movable Submeshes & Static Top-Level AtomicSpec: Hanging broker brand-and-scale
 *     signboard (`paddock_broker_scale_sign`, `swing`) and South stable gate lantern
 *     (`paddock_gate_stable_lantern`, `swing`) resolvable via `handle.object3D.getObjectByName(node)`
 *     with real geometry buffers; top-level static `entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `atomicSpec`, `furnishingMeta`, and `kineticParts` pass `readAtomicSpec(entry)` without
 *     calling `build()`.
 *  4. Grounded Flush at y=0 (`bufMinY === 0`, `groundOffsetY === 0`), 6 warm windows (`glassPanes`),
 *     6 striped awnings & guild banners (`clothParts`), zero external IP names, zero emoji.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_str_livestock_trade_pen';

const VS = 0.10;
const W = 148;
const H = 98;
const D = 108;

const MID_X = 74;
const MID_Z = 54;

const PLAN_A = 14;
const PLAN_B = 134;
const PLAN_C = 16;
const PLAN_D = 92;
const BARN_B = 64;

const GATE_X0 = 90;
const GATE_X1 = 112;
const GATE_MID = 101;

const GRADE = 0;
const FLOOR2 = 34; // 3.40m 2F hayloft & auction viewing gallery deck
const EAVES = 62;  // 6.20m barn eaves plate
const RIDGE = 86;  // 8.60m hay barn gable roof ridge

// Continuous interior oak barn staircase: x = 20..34, ascending South (z=68, y=1) -> North (z=35, y=34)
const ST_X0 = 20;
const ST_X1 = 34;

const NOMINAL_CX = 74.0;
const NOMINAL_CZ = 54.0;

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

export const WATER_LAYOUT_V2 = Object.freeze({
  version: 2,
  coordinateSpace: 'local_meters',
  dryCavityBaked: true,
  basins: Object.freeze([
    Object.freeze({
      id: 'paddock_stone_watering_trough',
      shape: 'box',
      min: Object.freeze([lx(96), ly(3), lz(26)]),
      max: Object.freeze([lx(114), ly(8), lz(30)]),
      floorY: ly(3),
      rimY: ly(8),
      surfaceY: ly(7),
      tint: 0x3b6c7a,
    }),
  ]),
});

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
  doorH: toM(30),
  doorClearWidthM: toM(GATE_X1 - GATE_X0),
  doorClearHeightM: toM(30),
  waterLayout: WATER_LAYOUT_V2,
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
    heightCells: 30,
  }),
  doorClearanceMeters: toM(GATE_X1 - GATE_X0),
  doorBaseY: 0,
  plan: Object.freeze({
    minX: lx(PLAN_A + 2),
    maxX: lx(PLAN_B - 2),
    minZ: lz(PLAN_C + 2),
    maxZ: lz(PLAN_D - 2),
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
      clearHeightM: toM(30),
    }),
    Object.freeze({
      id: 'south_appraisal_shed_entry',
      side: 'south',
      x: lx(40),
      y: 0,
      z: lz(PLAN_D),
      clearWidthM: toM(20),
      clearHeightM: toM(26),
    }),
    Object.freeze({
      id: 'barn_to_corral_passage',
      side: 'east',
      x: lx(BARN_B),
      y: 0,
      z: lz(62),
      clearWidthM: toM(16),
      clearHeightM: toM(26),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'barn_hayloft_oak_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: lx(27), y: 0, z: lz(68) }),
      end: Object.freeze({ x: lx(27), y: ly(FLOOR2), z: lz(35) }),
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
        min: Object.freeze({ x: lx(BARN_B + 2), y: 0, z: lz(20) }),
        max: Object.freeze({ x: lx(PLAN_B - 2), y: ly(EAVES), z: lz(PLAN_D - 2) }),
      }),
    }),
    Object.freeze({
      id: 'fodder_barn_and_appraisal_1f',
      name: '西侧牲畜交易登记与草料棚',
      floor: 0,
      floorY: 0,
      ceilingY: ly(32),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: lx(PLAN_A + 3), y: 0, z: lz(20) }),
        max: Object.freeze({ x: lx(BARN_B - 2), y: ly(32), z: lz(PLAN_D - 2) }),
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
        min: Object.freeze({ x: lx(PLAN_A + 2), y: ly(FLOOR2), z: lz(18) }),
        max: Object.freeze({ x: lx(BARN_B + 4), y: ly(EAVES), z: lz(PLAN_D) }),
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_NODE,
    mode: 'swing',
    axis: Object.freeze([0, 0, 1]),
    speed: 1.1,
    amplitude: 0.16,
    pivot: Object.freeze([lx(GATE_MID), ly(31), lz(PLAN_D - 1)]),
  }),
  Object.freeze({
    node: LANTERN_NODE,
    mode: 'swing',
    axis: Object.freeze([1, 0, 0]),
    speed: 1.35,
    amplitude: 0.14,
    pivot: Object.freeze([lx(56), ly(29), lz(PLAN_D - 1)]),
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
      [lx(GATE_MID), 0, lz(PLAN_D + 10)],
      [lx(GATE_MID), 0, lz(PLAN_D)],
      [lx(GATE_MID), 0, lz(PLAN_D + 14)]
    ),
    makeSocket(
      'sock_livestock_appraisal_desk',
      [lx(46), 0, lz(80)],
      [lx(46), 0, lz(72)],
      [lx(46), 0, lz(84)]
    ),
    makeSocket(
      'sock_harness_branding_bench',
      [lx(48), 0, lz(44)],
      [lx(48), 0, lz(36)],
      [lx(48), 0, lz(48)]
    ),
    makeSocket(
      'sock_fodder_tack_chest',
      [lx(50), ly(FLOOR2), lz(36)],
      [lx(50), ly(FLOOR2), lz(28)],
      [lx(50), ly(FLOOR2), lz(40)]
    ),
    makeSocket(
      'sock_broker_scale_sign',
      [lx(GATE_MID), 0, lz(PLAN_D + 8)],
      [lx(GATE_MID), ly(27), lz(PLAN_D - 1)],
      [lx(GATE_MID), 0, lz(PLAN_D + 12)],
      SIGN_NODE
    ),
    makeSocket(
      'sock_gate_stable_lantern',
      [lx(56), 0, lz(PLAN_D + 6)],
      [lx(56), ly(25), lz(PLAN_D - 1)],
      [lx(56), 0, lz(PLAN_D + 10)],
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
      at: Object.freeze([lx(46), 0, lz(72)]),
    }),
    Object.freeze({
      id: 'station_harness_branding_bench',
      kind: 'station',
      domain: 'crafting',
      socket: 'sock_harness_branding_bench',
      at: Object.freeze([lx(48), 0, lz(36)]),
    }),
    Object.freeze({
      id: 'storage_fodder_tack_chest',
      kind: 'storage',
      socket: 'sock_fodder_tack_chest',
      at: Object.freeze([lx(50), ly(FLOOR2), lz(28)]),
      slots: 24,
      accepts: Object.freeze(['material', 'consumable', 'fodder']),
    }),
    Object.freeze({
      id: 'control_broker_scale_sign',
      kind: 'control',
      node: SIGN_NODE,
      socket: 'sock_broker_scale_sign',
      at: Object.freeze([lx(GATE_MID), ly(27), lz(PLAN_D - 1)]),
    }),
    Object.freeze({
      id: 'control_gate_stable_lantern',
      kind: 'control',
      node: LANTERN_NODE,
      socket: 'sock_gate_stable_lantern',
      at: Object.freeze([lx(56), ly(25), lz(PLAN_D - 1)]),
    }),
  ]),
});

const GLASS_PANES = Object.freeze([
  // 1F West barn windows
  Object.freeze({ position: Object.freeze([lx(PLAN_A), ly(17), lz(38)]), size: Object.freeze([0.08, 1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc966 }),
  Object.freeze({ position: Object.freeze([lx(PLAN_A), ly(17), lz(74)]), size: Object.freeze([0.08, 1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc966 }),
  // 2F Hayloft West & North windows
  Object.freeze({ position: Object.freeze([lx(PLAN_A), ly(FLOOR2 + 14), lz(38)]), size: Object.freeze([0.08, 1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd074 }),
  Object.freeze({ position: Object.freeze([lx(PLAN_A), ly(FLOOR2 + 14), lz(74)]), size: Object.freeze([0.08, 1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd074 }),
  Object.freeze({ position: Object.freeze([lx(40), ly(FLOOR2 + 14), lz(PLAN_C)]), size: Object.freeze([1.4, 1.0, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffc45e }),
  Object.freeze({ position: Object.freeze([lx(58), ly(FLOOR2 + 14), lz(PLAN_D)]), size: Object.freeze([1.0, 1.0, 0.08]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd074 }),
]);

const CLOTH_PARTS = Object.freeze([
  // South appraisal shed striped rust-and-cream awnings
  Object.freeze({ position: Object.freeze([lx(32), ly(28), lz(PLAN_D + 5)]), size: Object.freeze([2.2, 1.0, 0.08]), rotation: Object.freeze([-0.40, 0, 0]), tint: PAL.guildRust, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(52), ly(28), lz(PLAN_D + 5)]), size: Object.freeze([2.2, 1.0, 0.08]), rotation: Object.freeze([-0.40, 0, 0]), tint: PAL.canvasCream, pin: 'top' }),
  // Corral gate broker banners flanking main stockade arch
  Object.freeze({ position: Object.freeze([lx(86), ly(30), lz(PLAN_D + 3)]), size: Object.freeze([0.75, 1.5, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.guildRust, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(116), ly(30), lz(PLAN_D + 3)]), size: Object.freeze([0.75, 1.5, 0.06]), rotation: Object.freeze([0, 0, 0]), tint: PAL.guildOchre, pin: 'top' }),
  // East hay-manger lean-to shade cloths
  Object.freeze({ position: Object.freeze([lx(122), ly(25), lz(48)]), size: Object.freeze([0.08, 1.0, 2.0]), rotation: Object.freeze([0, 0, 0.35]), tint: PAL.canvasCream, pin: 'top' }),
  Object.freeze({ position: Object.freeze([lx(122), ly(25), lz(66)]), size: Object.freeze([0.08, 1.0, 2.0]), rotation: Object.freeze([0, 0, 0.35]), tint: PAL.guildOchre, pin: 'top' }),
]);

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function buildGroundAndPaddockFloor(g) {
  // Continuous ground-level fieldstone rim, cobble apron & compacted paddock earth (y = 0)
  g.box(10, 0, 12, 138, 0, 98, PAL.stoneMid);
  // East livestock corral compacted dirt & scattered straw floor
  for (let x = BARN_B; x <= PLAN_B - 2; x += 6) {
    for (let z = PLAN_C + 2; z <= PLAN_D - 2; z += 6) {
      const n = hash3(x >> 2, 0, z >> 2);
      const col = n < 0.18 ? PAL.strawShade : n < 0.60 ? PAL.paddockDirtA : PAL.paddockDirtB;
      g.box(x, 0, z, Math.min(PLAN_B - 2, x + 5), 0, Math.min(PLAN_D - 2, z + 5), col);
    }
  }
  // West hay barn & appraisal shed oak plank floor
  g.box(PLAN_A + 2, 0, PLAN_C + 2, BARN_B, 0, PLAN_D - 1, PAL.plankWarm);
  for (let x = PLAN_A + 4; x <= BARN_B - 2; x += 8) {
    g.box(x, 0, PLAN_C + 2, x, 0, PLAN_D - 1, PAL.oakMid);
  }
}

function buildBarnAndHayloft(g) {
  // 1F West Hay Barn & Appraisal Shed Walls (x = PLAN_A..BARN_B, z = PLAN_C..PLAN_D, y = 1..32)
  // Fieldstone lower skirt (y = 1..10)
  g.box(PLAN_A, 1, PLAN_C, BARN_B, 10, PLAN_C + 2, PAL.stoneMid);
  g.box(PLAN_A, 1, PLAN_C, PLAN_A + 2, 10, PLAN_D, PAL.stoneMid);
  g.box(BARN_B - 2, 1, PLAN_C, BARN_B, 10, PLAN_D, PAL.stoneMid);
  g.box(PLAN_A, 1, PLAN_D - 2, BARN_B, 10, PLAN_D, PAL.stoneMid);
  // Upper 1F timber & plaster walls (y = 11..32)
  g.box(PLAN_A, 11, PLAN_C, BARN_B, 32, PLAN_C + 2, PAL.plasterWarm);
  g.box(PLAN_A, 11, PLAN_C, PLAN_A + 2, 32, PLAN_D, PAL.plasterWarm);
  g.box(BARN_B - 2, 11, PLAN_C, BARN_B, 32, PLAN_D, PAL.plasterWarm);
  g.box(PLAN_A, 11, PLAN_D - 2, BARN_B, 32, PLAN_D, PAL.plasterWarm);

  // Corner & mid timber structural posts + horizontal tie beams
  for (const [px, pz] of [[PLAN_A, PLAN_C], [BARN_B - 2, PLAN_C], [PLAN_A, PLAN_D - 2], [BARN_B - 2, PLAN_D - 2]]) {
    g.box(px, 1, pz, px + 2, 32, pz + 2, PAL.barkDeep);
  }
  for (const ry of [11, 22, 31, 32]) {
    g.box(PLAN_A, ry, PLAN_C, BARN_B, ry, PLAN_C + 2, PAL.oakDark);
    g.box(PLAN_A, ry, PLAN_C, PLAN_A + 2, ry, PLAN_D, PAL.oakDark);
    g.box(BARN_B - 2, ry, PLAN_C, BARN_B, ry, PLAN_D, PAL.oakDark);
    g.box(PLAN_A, ry, PLAN_D - 2, BARN_B, ry, PLAN_D, PAL.oakDark);
  }

  // 1F West Window Openings matching GLASS_PANES
  for (const wz of [38, 74]) {
    g.clearBox(PLAN_A, 12, wz - 6, PLAN_A + 2, 22, wz + 6);
    g.box(PLAN_A - 1, 11, wz - 7, PLAN_A + 2, 11, wz + 7, PAL.oakLight);
    g.box(PLAN_A - 1, 23, wz - 7, PLAN_A + 2, 23, wz + 7, PAL.oakDark);
  }

  // 2F Hayloft & East-Facing Auction Viewing Gallery Deck (y = 33..34, x = PLAN_A..BARN_B+4)
  // Support corbels on East overhang (x = BARN_B+1..BARN_B+4)
  for (let z = PLAN_C + 4; z <= PLAN_D - 4; z += 12) {
    g.box(BARN_B + 1, 31, z, BARN_B + 3, 33, z + 2, PAL.barkDeep);
  }
  g.box(PLAN_A, FLOOR2 - 1, PLAN_C, BARN_B + 4, FLOOR2 - 1, PLAN_D, PAL.oakDark);
  g.box(PLAN_A, FLOOR2, PLAN_C, BARN_B + 4, FLOOR2, PLAN_D, PAL.plankWarm);

  // 2F Hayloft Walls: West, North, South enclosed; East open auction viewing gallery with timber balustrade!
  g.box(PLAN_A, FLOOR2 + 1, PLAN_C, BARN_B, EAVES - 1, PLAN_C + 2, PAL.oakMid);
  g.box(PLAN_A, FLOOR2 + 1, PLAN_C, PLAN_A + 2, EAVES - 1, PLAN_D, PAL.oakMid);
  g.box(PLAN_A, FLOOR2 + 1, PLAN_D - 2, BARN_B, EAVES - 1, PLAN_D, PAL.oakMid);
  for (const ry of [FLOOR2 + 1, FLOOR2 + 10, EAVES - 2, EAVES - 1]) {
    g.box(PLAN_A, ry, PLAN_C, BARN_B, ry, PLAN_C + 2, PAL.oakDark);
    g.box(PLAN_A, ry, PLAN_C, PLAN_A + 2, ry, PLAN_D, PAL.oakDark);
    g.box(PLAN_A, ry, PLAN_D - 2, BARN_B, ry, PLAN_D, PAL.oakDark);
  }
  // East 2F Auction Viewing Gallery Balustrade & Supporting Roof Posts (x = BARN_B+3..BARN_B+4)
  for (let z = PLAN_C; z <= PLAN_D; z += 14) {
    g.box(BARN_B + 3, FLOOR2 + 1, Math.min(PLAN_D - 1, z), BARN_B + 4, EAVES, Math.min(PLAN_D, z + 1), PAL.barkDeep);
  }
  g.box(BARN_B + 3, FLOOR2 + 8, PLAN_C, BARN_B + 4, FLOOR2 + 9, PLAN_D, PAL.oakLight);
  g.box(BARN_B + 3, FLOOR2 + 4, PLAN_C, BARN_B + 4, FLOOR2 + 5, PLAN_D, PAL.oakMid);
  g.box(BARN_B + 3, EAVES - 2, PLAN_C, BARN_B + 4, EAVES, PLAN_D, PAL.oakDark);

  // 2F Window Openings matching GLASS_PANES
  for (const wz of [38, 74]) {
    g.clearBox(PLAN_A, FLOOR2 + 9, wz - 6, PLAN_A + 2, FLOOR2 + 19, wz + 6);
    g.box(PLAN_A - 1, FLOOR2 + 8, wz - 7, PLAN_A + 2, FLOOR2 + 8, wz + 7, PAL.oakLight);
  }
  g.clearBox(33, FLOOR2 + 9, PLAN_C, 47, FLOOR2 + 19, PLAN_C + 2);
  g.box(32, FLOOR2 + 8, PLAN_C - 1, 48, FLOOR2 + 8, PLAN_C + 2, PAL.oakLight);
  g.clearBox(53, FLOOR2 + 9, PLAN_D - 2, 63, FLOOR2 + 19, PLAN_D);
  g.box(52, FLOOR2 + 8, PLAN_D - 2, 64, FLOOR2 + 8, PLAN_D + 1, PAL.oakLight);

  // Steep Thatched & Wood-Shingle Barn Gable Roof (ridge running North-South along x = 41)
  const barnMidX = 41;
  const roofHalfX = 31; // x = 10..72 at eaves
  const roofH = RIDGE - EAVES; // 24
  for (let dy = 0; dy <= roofH; dy += 2) {
    const y = EAVES + dy;
    const yTop = Math.min(RIDGE, y + 1);
    const inset = Math.floor((dy * roofHalfX) / roofH);
    const x0 = (barnMidX - roofHalfX) + inset;
    const x1 = (barnMidX + roofHalfX) - inset;
    const z0 = PLAN_C - 4;
    const z1 = PLAN_D + 4;
    const roofCol = dy < 6 ? PAL.shingleA : (((dy >> 1) % 2 === 0) ? PAL.strawGold : PAL.strawShade);

    g.box(x0, y, PLAN_C, x1, yTop, PLAN_D, roofCol);
    g.box(x0, y, z0, Math.min(x1, x0 + 4), yTop, z1, roofCol);
    g.box(Math.max(x0, x1 - 4), y, z0, x1, yTop, z1, roofCol);

    if (x0 + 4 <= x1 - 4) {
      g.box(x0 + 4, y, PLAN_C, x1 - 4, yTop, PLAN_C + 1, PAL.oakMid);
      g.box(x0 + 4, y, PLAN_D - 1, x1 - 4, yTop, PLAN_D, PAL.oakMid);
    }
  }
  g.box(barnMidX - 1, RIDGE, PLAN_C - 5, barnMidX + 1, RIDGE + 2, PLAN_D + 5, PAL.shingleRidge);
}

function buildCorralTroughAndManger(g) {
  // 1. North Rear Fieldstone Windbreak Wall with Stepped Pilasters (x = BARN_B..PLAN_B, z = PLAN_C..PLAN_C+3)
  g.box(BARN_B, 1, PLAN_C, PLAN_B, 22, PLAN_C + 2, PAL.stoneMid);
  g.box(BARN_B, 23, PLAN_C - 1, PLAN_B, 24, PLAN_C + 3, PAL.stoneCap);
  for (let x = 76; x <= PLAN_B; x += 18) {
    g.box(x - 1, 1, PLAN_C - 1, x + 2, 24, PLAN_C + 3, PAL.stoneLight);
  }

  // 2. East & South Heavy-Timber Triple-Rail Livestock Corral Fence
  // East fence posts (x = PLAN_B-2..PLAN_B, z = PLAN_C..PLAN_D)
  for (let z = PLAN_C + 4; z <= PLAN_D; z += 12) {
    g.box(PLAN_B - 2, 1, z - 1, PLAN_B, 5, z + 1, PAL.stoneLight); // stone shoe
    g.box(PLAN_B - 2, 6, z - 1, PLAN_B, 18, z + 1, PAL.barkDeep);
  }
  for (const ry of [6, 11, 16]) {
    g.box(PLAN_B - 1, ry, PLAN_C + 2, PLAN_B - 1, ry + 1, PLAN_D, PAL.oakLight);
  }
  // South fence posts & triple rails (left & right of wide double stockade gate x = 90..112)
  for (const px of [72, 82, 88, 114, 124, 133]) {
    g.box(px - 1, 1, PLAN_D - 2, px + 1, 5, PLAN_D, PAL.stoneLight);
    g.box(px - 1, 6, PLAN_D - 2, px + 1, 18, PLAN_D, PAL.barkDeep);
  }
  for (const ry of [6, 11, 16]) {
    g.box(BARN_B, ry, PLAN_D - 1, GATE_X0 - 1, ry + 1, PLAN_D - 1, PAL.oakLight);
    g.box(GATE_X1 + 1, ry, PLAN_D - 1, PLAN_B, ry + 1, PLAN_D - 1, PAL.oakLight);
  }

  // Tall Broker Gate Arch Posts & Overhead Crossbeam over Corral Entrance (x = 87..115, y = 1..36)
  g.box(GATE_X0 - 3, 1, PLAN_D - 2, GATE_X0 - 1, 36, PLAN_D, PAL.barkDeep);
  g.box(GATE_X1 + 1, 1, PLAN_D - 2, GATE_X1 + 3, 36, PLAN_D, PAL.barkDeep);
  g.box(GATE_X0 - 4, 32, PLAN_D - 3, GATE_X1 + 4, 35, PLAN_D + 1, PAL.oakDark);
  g.box(GATE_X0 - 3, 31, PLAN_D - 2, GATE_X1 + 3, 31, PLAN_D, PAL.ironDark, MAT_METAL);
  // Swung-open stockade gate leaves folded outside gateposts
  g.box(GATE_X0 - 3, 3, PLAN_D + 1, GATE_X0 - 2, 17, PLAN_D + 8, PAL.oakMid);
  g.box(GATE_X1 + 2, 3, PLAN_D + 1, GATE_X1 + 3, 17, PLAN_D + 8, PAL.oakMid);

  // 3. East Shaded Hay-Manger Lean-To Canopy & Feed Trough (x = 122..133, z = 40..76)
  for (const pz of [42, 58, 74]) {
    g.box(122, 1, pz, 123, 25, pz + 1, PAL.barkDeep);
    g.box(122, 24, pz, PLAN_B, 25, pz + 1, PAL.oakDark);
  }
  g.box(121, 25, 40, 127, 27, 76, PAL.strawShade);
  g.box(128, 27, 40, PLAN_B, 29, 76, PAL.strawGold);
  // Hay manger crib filled with golden straw
  g.box(126, 1, 44, 131, 6, 72, PAL.oakDark);
  g.box(127, 5, 45, 130, 8, 71, PAL.strawGold);

  // 4. Dry-Carved Granite Livestock Watering Trough (`WATER_LAYOUT_V2`, ZERO baked water voxels!)
  // Outer stone basin x = 94..116, z = 24..32, y = 1..8
  g.box(94, 1, 24, 116, 8, 32, PAL.stoneLight);
  g.box(94, 8, 24, 116, 8, 32, PAL.stoneCap);
  // Carve dry interior cavity (x = 96..114, y = 3..10, z = 26..30)
  g.clearBox(96, 3, 26, 114, 10, 30);
  // Timber-and-iron hand pump mounted on West trough rim
  g.box(93, 1, 27, 95, 15, 29, PAL.oakDark);
  g.box(94, 12, 28, 98, 13, 28, PAL.ironMid, MAT_METAL); // iron spout
  g.box(91, 11, 28, 93, 12, 28, PAL.ironDark, MAT_METAL); // pump handle
}

function carvePortalsAndBuildStairs(g) {
  // 1. South Corral Double Stockade Gate (2.20m wide x 3.00m tall)
  g.clearBox(GATE_X0, 1, PLAN_D - 4, GATE_X1, 30, PLAN_D + 6);
  // 2. South Appraisal Shed Entrance (2.00m wide x 2.60m tall)
  g.clearBox(30, 1, PLAN_D - 4, 50, 26, PLAN_D + 6);
  g.box(29, 27, PLAN_D - 2, 51, 28, PLAN_D + 1, PAL.barkDeep);
  // 3. East Barn-to-Corral Connecting Passage (1.60m wide x 2.60m tall)
  g.clearBox(BARN_B - 4, 1, 54, BARN_B + 4, 26, 70);
  g.box(BARN_B - 2, 27, 53, BARN_B, 28, 71, PAL.barkDeep);
  // 4. 2F South Hayloft Pitching Doorway (1.60m wide x 2.10m tall)
  g.clearBox(32, FLOOR2 + 1, PLAN_D - 3, 48, FLOOR2 + 22, PLAN_D + 3);
  g.box(31, FLOOR2 + 23, PLAN_D - 2, 49, FLOOR2 + 24, PLAN_D + 1, PAL.barkDeep);

  // 5. Full-height Stairwell Cutout in West-North Barn Bay BEFORE placing steps (exact width so rails sit on slab!)
  g.clearBox(ST_X0, 1, 35, ST_X1, EAVES - 2, 68);

  // 6. Continuous 34-step solid-riser oak barn staircase: South (z=68, y=1) -> North (z=35, y=34)
  for (let i = 0; i < 34; i++) {
    const sy = 1 + i;
    const sz = 68 - i;
    if (sy > 1) g.box(ST_X0, 1, sz, ST_X1, sy - 1, sz, PAL.oakDark);
    g.box(ST_X0, sy, sz, ST_X1, sy, sz, PAL.plankWarm);
    g.set(ST_X0, sy, sz, PAL.oakMid);
    g.set(ST_X1, sy, sz, PAL.oakMid);
  }
  // Ensure 2F North landing (z = 19..34) is flush & solid
  g.box(ST_X0 - 1, FLOOR2 - 1, 19, ST_X1 + 2, FLOOR2 - 1, 34, PAL.oakDark);
  g.box(ST_X0 - 1, FLOOR2, 19, ST_X1 + 2, FLOOR2, 34, PAL.plankWarm);

  // 7. 2F Stairwell safety guardrails seated cleanly on uncut FLOOR2 slab (x = ST_X1 + 1, z = 69)
  g.box(ST_X1 + 1, FLOOR2 + 1, 35, ST_X1 + 1, FLOOR2 + 9, 36, PAL.barkDeep);
  g.box(ST_X1 + 1, FLOOR2 + 1, 52, ST_X1 + 1, FLOOR2 + 9, 53, PAL.barkDeep);
  g.box(ST_X1 + 1, FLOOR2 + 1, 68, ST_X1 + 1, FLOOR2 + 9, 69, PAL.barkDeep);
  g.box(ST_X1 + 1, FLOOR2 + 8, 35, ST_X1 + 1, FLOOR2 + 9, 69, PAL.oakLight);
  g.box(ST_X1 + 1, FLOOR2 + 4, 35, ST_X1 + 1, FLOOR2 + 5, 69, PAL.oakMid);
  g.box(ST_X0, FLOOR2 + 8, 69, ST_X1 + 1, FLOOR2 + 9, 69, PAL.oakLight);
  g.box(ST_X0, FLOOR2 + 1, 68, ST_X0, FLOOR2 + 9, 69, PAL.barkDeep);
}

function buildFurnishingsAndLighting(g) {
  // --- 1F Appraisal Registration Desk & Oil Lamp (x = 40..54, z = 72..78) ---
  g.box(40, 1, 72, 54, 9, 77, PAL.oakDark);
  g.box(39, 10, 71, 55, 10, 78, PAL.plankWarm);
  g.box(42, 11, 73, 46, 11, 76, PAL.canvasCream); // livestock registry ledger
  // Warm brass oil lamp on registration desk
  g.box(50, 11, 74, 51, 12, 75, PAL.brassGold, MAT_METAL);
  g.box(50, 13, 74, 51, 14, 75, PAL.lanternWarm, MAT_LAMP);

  // --- 1F Harness & Branding Workbench (x = 44..56, z = 32..38) ---
  g.box(44, 1, 32, 56, 8, 38, PAL.oakDark);
  g.box(43, 9, 31, 57, 9, 39, PAL.oakLight);
  g.box(46, 10, 34, 50, 11, 36, PAL.ironMid, MAT_METAL); // branding iron & horseshoes

  // --- Stacked Golden Hay Bales (1F NW & 2F Hayloft) ---
  g.box(42, 1, 20, 56, 8, 28, PAL.strawGold);
  g.box(44, 9, 21, 54, 14, 27, PAL.strawShade);
  // 2F Hayloft bales & iron-bound fodder/tack chest
  g.box(44, FLOOR2 + 1, 24, 56, FLOOR2 + 7, 32, PAL.oakDark);
  g.box(44, FLOOR2 + 4, 24, 56, FLOOR2 + 4, 32, PAL.ironDark, MAT_METAL);
  g.box(49, FLOOR2 + 5, 32, 51, FLOOR2 + 7, 32, PAL.brassGold, MAT_METAL);
  g.box(42, FLOOR2 + 1, 44, 56, FLOOR2 + 9, 54, PAL.strawGold);
  g.box(44, FLOOR2 + 10, 46, 54, FLOOR2 + 15, 52, PAL.strawShade);

  // --- Nighttime Gatepost, Lean-To & Hayloft Lanterns (all solidly bridged!) ---
  // Twin Corral Gatepost Iron Lanterns (bridged to tall gate arch posts at y = 24)
  for (const gx of [GATE_X0 - 3, GATE_X1 + 3]) {
    g.box(gx, 24, PLAN_D, gx, 25, PLAN_D + 3, PAL.ironDark, MAT_METAL);
    g.box(gx - 1, 26, PLAN_D + 2, gx + 1, 28, PLAN_D + 4, PAL.lanternWarm, MAT_LAMP);
    g.box(gx - 1, 29, PLAN_D + 2, gx + 1, 29, PLAN_D + 4, PAL.ironDark, MAT_METAL);
  }
  // East Hay-Manger Lean-To Lantern (bridged to center lean-to post at x = 122, z = 58)
  g.box(120, 21, 58, 122, 22, 58, PAL.ironDark, MAT_METAL);
  g.box(119, 18, 57, 121, 20, 59, PAL.lanternWarm, MAT_LAMP);
  // 2F Auction Viewing Gallery Hanging Lantern (bridged to East gallery eave beam at x = BARN_B+3, z = 54)
  g.box(BARN_B + 3, EAVES - 5, 54, BARN_B + 3, EAVES - 2, 54, PAL.ironDark, MAT_METAL);
  g.box(BARN_B + 2, EAVES - 8, 53, BARN_B + 4, EAVES - 6, 55, PAL.lanternWarm, MAT_LAMP);

  // Banner Poles & Support Brackets for clothParts and movable submeshes
  for (const bx of [86, 116]) {
    g.box(bx, 35, PLAN_D, bx, 35, PLAN_D + 3, PAL.oakDark);
    g.box(bx - 3, 35, PLAN_D + 3, bx + 3, 35, PLAN_D + 3, PAL.ironMid, MAT_METAL);
  }
  // Support bracket under South barn wall for movable stable lantern (x = 56, y = 29..31, z = PLAN_D - 1)
  g.box(56, 29, PLAN_D - 2, 56, 31, PLAN_D + 2, PAL.ironDark, MAT_METAL);
}

function buildMovableSubmeshes(g) {
  // 1. Named Movable Broker Brand & Balance-Scale Signboard (`paddock_broker_scale_sign`)
  // Touches the overhead corral arch beam at (GATE_MID, 31, PLAN_D - 1) -> zero detached cells!
  const sz = PLAN_D - 1;
  g.box(GATE_MID, 29, sz, GATE_MID, 30, sz, PAL.ironDark, MAT_SIGN);
  g.box(GATE_MID - 4, 24, sz, GATE_MID + 4, 29, sz, PAL.oakDark, MAT_SIGN);
  g.box(GATE_MID - 3, 25, sz - 1, GATE_MID + 3, 28, sz + 1, PAL.brassGold, MAT_SIGN);

  // 2. Named Movable South Gate Stable Lantern (`paddock_gate_stable_lantern`)
  // Touches the iron bracket at (56, 29, PLAN_D + 1) -> zero detached cells!
  const lz0 = PLAN_D + 1;
  g.box(56, 27, lz0, 56, 28, lz0, PAL.ironDark, MAT_LANTERN);
  g.box(55, 26, lz0 - 1, 57, 26, lz0 + 1, PAL.ironMid, MAT_LANTERN);
  g.box(55, 23, lz0 - 1, 57, 25, lz0 + 1, PAL.lanternWarm, MAT_LANTERN);
  g.box(55, 22, lz0 - 1, 57, 22, lz0 + 1, PAL.ironDark, MAT_LANTERN);
}

function attachNamedKineticChildren(handle) {
  const obj = handle?.object3D;
  if (!obj || !Array.isArray(obj.buffers)) return;
  if (!Array.isArray(obj.children)) obj.children = [];

  const bindNode = (nodeName, matKey) => {
    const matched = obj.buffers.filter((b) => b && b.materialKey === matKey);
    if (matched.length === 0) return;
    obj.children.push({
      name: nodeName,
      buffers: matched,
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

export function build(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id ? id : entryId;
  const rawCtx = id && typeof id === 'object' ? id : (ctx || {});
  const effectiveCtx = { ...rawCtx, lodLevel: rawCtx.lodLevel ?? rawCtx.lod ?? 0 };

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  buildGroundAndPaddockFloor(g);
  buildBarnAndHayloft(g);
  buildCorralTroughAndManger(g);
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
    waterLayout: WATER_LAYOUT_V2,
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
    handle.waterLayout = WATER_LAYOUT_V2;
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
  WATER_LAYOUT_V2,
  build,
};
