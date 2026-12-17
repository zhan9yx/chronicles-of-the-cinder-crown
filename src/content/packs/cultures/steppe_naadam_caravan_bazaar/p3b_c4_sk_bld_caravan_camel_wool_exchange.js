/**
 * @file src/content/packs/cultures/steppe_naadam_caravan_bazaar/p3b_c4_sk_bld_caravan_camel_wool_exchange.js
 * Phase 3 Wave P3B22 Seat 3 Dedicated Architecture Module:
 * `c4_sk_bld_caravan_camel_wool_exchange` (Caravan Camel Wool Exchange / 草原商队驼毛交易所)
 *
 * Steppe Naadam Caravan Bazaar Sandstone, Painted Cedar & Double-Tier Felt Pavilion Exchange:
 *  1. Preserves the signature Steppe Khanate rammed-earth and warm sandstone plinth, painted
 *     cedar colonnade posts, turquoise glazed frieze bands, stacked camel-wool bales and rolled
 *     kilim carpets, central timber wool-weighing gantry, stepped cream-felt pavilion dome with
 *     turquoise ribs, and crimson/saffron brocade caravan banners.
 *  2. Fixes `levels_disconnected`: carves unobstructed tall South arched caravan portal and North
 *     loading gate via `g.clearBox` (zero glass in passage), and builds a continuous 1:2 walkable
 *     two-flight L-shaped solid cedar staircase with flush stairwell top edge linking 1F Weighing
 *     & Trading Hall (`+0.16m`) to 2F Carpet Tasting & Ledger Gallery (`+3.28m`) with >= 2.0m
 *     headroom throughout.
 *  3. Nocturnal grounded bronze caravan fire braziers, wall lanterns, pavilion lantern glow
 *     (`emissive_lamp`), 14 arched warm-lit `glassPanes`, 6 brocade `clothParts` (strict
 *     `pin: 'top'`), 3 named submesh `kineticParts`, `storageProfile` (`kind` + exact `slots`
 *     sum = 24), and full top-level static exports passing `readAtomicSpec(entry)` without
 *     invoking `build()`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_sk_bld_caravan_camel_wool_exchange';

const VS = 0.08;
const W = 152;
const H = 128;
const D = 128;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;
const toLocalX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toLocalY = (gy) => +(gy * VS).toFixed(4);
const toLocalZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

// Main Caravan Exchange Footprint (x = 18..134, z = 18..106)
const A = 18;
const B = 134;
const C = 18;
const D_WALL = 106;
const MID_X = 76;
const MID_Z = 62;

const FLOOR1 = 2; // +0.16m 1F weighing & wool trading hall
const FLOOR2 = 41; // +3.28m 2F carpet tasting & caravan ledger gallery
const PLATE = 80; // +6.40m painted cedar eaves cornice
const DOME_TOP = 110; // +8.80m double-tier felt pavilion crown
const LANTERN_TOP = 118; // +9.44m gilded cupola lantern top

const FLOOR1_M = toLocalY(FLOOR1);
const FLOOR2_M = toLocalY(FLOOR2);

const FRONT_DOOR_NODE = 'exchange_caravan_door';
const WOOL_SCALE_NODE = 'exchange_wool_scale';
const DOME_FINIAL_NODE = 'exchange_dome_finial';

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_X,
  midZ: MID_Z,
  grade: 0,
  floor1Top: FLOOR1,
  floor2Top: FLOOR2,
  plate: PLATE,
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([W, H, D]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '草原商队驼毛交易所',
  nameEn: 'Caravan Camel Wool Exchange',
  lore: '坐落于那达慕丝路商队大巴扎核心的夯土暖沙岩双层毡棚交易所，朱红彩绘杉木柱廊环绕成捆驼毛货垛与铜质吊秤架，二层设织锦毛毯品鉴阁与商队账房，夜燃铜盆商灯照亮草原互市。',
  category: 'building',
  culture: 'steppe_naadam_caravan_bazaar',
  archetype: 'caravan_commodity_exchange',
  massingTopology: 'pavilion_hall',
  defaultConditionGrade: 'prosperous_bazaar',
  stories: 2,
  voxelSizeMeters: VS,
  grade: 0,
  primaryWidthM: +((B - A) * VS).toFixed(4),
  primaryDepthM: +((D_WALL - C) * VS).toFixed(4),
  primaryWallHeightM: +(PLATE * VS).toFixed(4),
  doorClearWidthM: +(25 * VS).toFixed(4),
  doorClearHeightM: +(33 * VS).toFixed(4),
  tags: Object.freeze([
    'steppe',
    'caravan_bazaar',
    'camel_wool_exchange',
    'felt_pavilion',
    'p3b',
  ]),
});

export const interiorMeta = Object.freeze({
  entryId,
  plan: facadePlan,
  stories: 2,
  floors: 2,
  walkable: true,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2 - FLOOR1) * VS).toFixed(4),
    +((PLATE - FLOOR2) * VS).toFixed(4),
  ]),
  doorClearanceMeters: Object.freeze({
    width: +(25 * VS).toFixed(4),
    height: +(33 * VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 25,
    heightCells: 33,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_caravan_arched_portal',
      wall: 'south',
      cellX: MID_X,
      cellY: FLOOR1,
      cellZ: D_WALL,
      widthCells: 25,
      heightCells: 33,
      clearWidthM: +(25 * VS).toFixed(4),
      clearHeightM: +(33 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_wool_loading_gate',
      wall: 'north',
      cellX: 49,
      cellY: FLOOR1,
      cellZ: C,
      widthCells: 19,
      heightCells: 29,
      clearWidthM: +(19 * VS).toFixed(4),
      clearHeightM: +(29 * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - 8) * VS).toFixed(4),
    +((D_WALL - C - 8) * VS).toFixed(4),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'east_l_cedar_exchange_stair_1f_to_2f',
      fromRoom: 'ground_wool_weighing_hall_1f',
      toRoom: 'upper_kilim_ledger_gallery_2f',
      clearWidthM: +(14 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_wool_weighing_hall_1f',
      name: '一层驼毛称重交易大厅与货垛区',
      floor: 1,
      floorY: FLOOR1_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: FLOOR1_M, z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: FLOOR2_M, z: toLocalZ(D_WALL - 4) }),
      }),
    }),
    Object.freeze({
      id: 'upper_kilim_ledger_gallery_2f',
      name: '二层毛毯品鉴阁与商队账房平台',
      floor: 2,
      floorY: FLOOR2_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: FLOOR2_M, z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: toLocalY(PLATE), z: toLocalZ(D_WALL - 4) }),
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'exchange_caravan_door',
    node: FRONT_DOOR_NODE,
    kind: 'hinged_door',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(64), toLocalY(3), toLocalZ(D_WALL - 2)]),
    minAngleRad: 0,
    maxAngleRad: 1.55,
    speedRadPerSec: 1.7,
  }),
  Object.freeze({
    id: 'exchange_wool_scale',
    node: WOOL_SCALE_NODE,
    kind: 'pendulum',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(22), toLocalZ(60)]),
    amplitudeRad: 0.16,
    speedRadPerSec: 1.9,
  }),
  Object.freeze({
    id: 'exchange_dome_finial',
    node: DOME_FINIAL_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(LANTERN_TOP + 1), toLocalZ(MID_Z)]),
    speedRadPerSec: 0.45,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'caravan_camel_wool_exchange',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({
    kind: 'camel_wool_bale_depot',
    slots: 24,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_caravan_portal',
      kind: 'portal',
      position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL - 8) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_wool_weighing_scale',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(66) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(74) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(66) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(76) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_caravan_broker_counter',
      kind: 'counter',
      position: Object.freeze({ x: toLocalX(54), y: FLOOR1_M, z: toLocalZ(62) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(64), y: FLOOR1_M, z: toLocalZ(68) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(54), y: FLOOR1_M, z: toLocalZ(62) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(66), y: FLOOR1_M, z: toLocalZ(72) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_ground_wool_bale_stack',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(32), y: FLOOR1_M, z: toLocalZ(62) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(42), y: FLOOR1_M, z: toLocalZ(62) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(32), y: FLOOR1_M, z: toLocalZ(62) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(44), y: FLOOR1_M, z: toLocalZ(66) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_upper_kilim_archive',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(38), y: FLOOR2_M, z: toLocalZ(64) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(48), y: FLOOR2_M, z: toLocalZ(64) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(38), y: FLOOR2_M, z: toLocalZ(64) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(50), y: FLOOR2_M, z: toLocalZ(68) }) }),
      facingDeg: 270,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'south_caravan_portal',
      kind: 'door',
      node: FRONT_DOOR_NODE,
      socket: 'sock_south_caravan_portal',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 16), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'wool_weighing_scale',
      kind: 'control',
      node: WOOL_SCALE_NODE,
      socket: 'sock_wool_weighing_scale',
      at: Object.freeze([toLocalX(MID_X), toLocalY(18), toLocalZ(60)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'caravan_broker_counter',
      kind: 'counter',
      socket: 'sock_caravan_broker_counter',
      at: Object.freeze([toLocalX(50), toLocalY(FLOOR1 + 10), toLocalZ(62)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'ground_wool_bale_stack',
      kind: 'storage',
      socket: 'sock_ground_wool_bale_stack',
      accepts: Object.freeze(['camel_wool_bale', 'felt_roll', 'spice_sack', 'leather_hide']),
      slots: 12,
      at: Object.freeze([toLocalX(26), toLocalY(FLOOR1 + 10), toLocalZ(62)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'upper_kilim_archive',
      kind: 'storage',
      socket: 'sock_upper_kilim_archive',
      accepts: Object.freeze(['kilim_carpet', 'silk_brocade', 'caravan_ledger', 'tea_brick']),
      slots: 12,
      at: Object.freeze([toLocalX(32), toLocalY(FLOOR2 + 8), toLocalZ(64)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

// Steppe Caravan Sandstone, Painted Cedar, Wool Felt, Turquoise Glaze & Kilim Crimson Palette
const PAL = Object.freeze({
  sandstoneDark: 0xa68963,
  sandstoneMid: 0xc9ab81,
  sandstoneLight: 0xdec49e,
  adobeWarm: 0xe6d4b5,
  cedarDark: 0x5c3722,
  cedarPainted: 0x8f3a29,
  plankCedar: 0x8a613d,
  turquoiseTile: 0x2c8c8a,
  turquoiseLight: 0x4db5b0,
  crimsonKilim: 0xa8332c,
  saffronGold: 0xe0a938,
  brassWarm: 0xd4a442,
  feltCream: 0xede5d3,
  feltShade: 0xd9ceb8,
  woolTan: 0xc9b493,
  ironDark: 0x33302e,
  lampWarm: 0xffd880,
  brazierEmber: 0xff7024,
});

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

function sandstoneAshlar(x, y, z) {
  const h = ((x >> 3) + (y >> 2) + (z >> 3)) % 3;
  if (h === 0) return PAL.sandstoneMid;
  if (h === 1) return PAL.sandstoneLight;
  return PAL.adobeWarm;
}

function feltCanopy(x, y, z) {
  const dx = Math.abs(x - MID_X);
  const dz = Math.abs(z - MID_Z);
  if (dx <= 1 || dz <= 1) return PAL.turquoiseTile;
  return ((y >> 2) & 1) === 0 ? PAL.feltCream : PAL.feltShade;
}

function cedarFloor(_x, _y, z) {
  return ((z >> 2) & 1) === 0 ? PAL.plankCedar : shadeColorHex(PAL.plankCedar, 0.92);
}

/**
 * 1. Grounded Rammed-Earth & Sandstone Terrace, Exterior Wool Bales & Caravan Fire Braziers.
 */
function buildTerraceAndBazaarApron(g) {
  // Continuous grounded sandstone & rammed-earth terrace (`gy = 0..2`, `bufMinY = 0`)
  g.box(A - 4, 0, C - 4, B + 4, 1, D_WALL + 12, PAL.sandstoneDark);
  g.box(A - 4, 2, C - 4, B + 4, 2, D_WALL + 12, sandstoneAshlar);
  // Decorative crimson-and-saffron kilim runner along central entry axis (`x = 68..84`)
  g.box(68, 2, C + 4, 84, 2, D_WALL + 8, PAL.crimsonKilim);
  g.box(72, 2, C + 6, 80, 2, D_WALL + 6, PAL.saffronGold);

  // Exterior Stacked Camel-Wool Bales & Rolled Kilims flanking South facade (clear of portal x = 64..88)
  g.box(24, 3, D_WALL + 2, 40, 10, D_WALL + 9, PAL.woolTan);
  g.box(26, 11, D_WALL + 3, 38, 16, D_WALL + 8, PAL.feltCream);
  g.box(112, 3, D_WALL + 2, 128, 10, D_WALL + 9, PAL.woolTan);
  g.box(114, 11, D_WALL + 3, 126, 15, D_WALL + 8, PAL.crimsonKilim);

  // Twin Grounded Bronze Caravan Fire Braziers flanking South entrance (`x = 52` & `x = 100`, `z = D_WALL + 6`)
  for (const bx of [52, 100]) {
    g.box(bx - 2, 3, D_WALL + 4, bx + 2, 6, D_WALL + 8, PAL.sandstoneDark);
    g.box(bx - 3, 7, D_WALL + 3, bx + 3, 9, D_WALL + 9, PAL.brassWarm, MAT_METAL);
    g.box(bx - 2, 10, D_WALL + 4, bx + 2, 11, D_WALL + 8, PAL.brazierEmber, MAT_LAMP);
  }
}

/**
 * 2. Sandstone Base, Painted Cedar Colonnade, Upper Felt Pavilion Walls & Stepped Canopy Dome.
 */
function buildExchangeShellAndDome(g) {
  // 1F Sandstone & Adobe Outer Walls (`y = 3..FLOOR2`, 4 voxels thick)
  g.box(A, 3, C, B, FLOOR2, C + 3, sandstoneAshlar);
  g.box(A, 3, D_WALL - 3, B, FLOOR2, D_WALL, sandstoneAshlar);
  g.box(A, 3, C, A + 3, FLOOR2, D_WALL, sandstoneAshlar);
  g.box(B - 3, 3, C, B, FLOOR2, D_WALL, sandstoneAshlar);

  // 2F Cream-Felt & Timber-Framed Gallery Walls (`y = FLOOR2 + 1..PLATE`)
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + 3, PAL.feltCream);
  g.box(A, FLOOR2 + 1, D_WALL - 3, B, PLATE, D_WALL, PAL.feltCream);
  g.box(A, FLOOR2 + 1, C, A + 3, PLATE, D_WALL, PAL.feltCream);
  g.box(B - 3, FLOOR2 + 1, C, B, PLATE, D_WALL, PAL.feltCream);

  // Painted Cedar & Turquoise Glazed Belt Courses (`y = FLOOR2 - 1..FLOOR2 + 1` and `y = PLATE - 2..PLATE`)
  for (const [by, col] of [
    [FLOOR2 - 1, PAL.turquoiseTile],
    [PLATE - 2, PAL.cedarPainted],
  ]) {
    g.box(A - 2, by, C - 2, B + 2, by + 2, C + 1, col);
    g.box(A - 2, by, D_WALL - 1, B + 2, by + 2, D_WALL + 2, col);
    g.box(A - 2, by, C - 2, A + 1, by + 2, D_WALL + 2, col);
    g.box(B - 1, by, C - 2, B + 2, by + 2, D_WALL + 2, col);
  }
  // Crimson-painted cedar vertical colonnade posts around all 4 facades
  for (let px = A; px <= B; px += 19) {
    const x1 = Math.min(B, px + 2);
    g.box(px, 3, C - 1, x1, PLATE, C + 1, PAL.cedarPainted);
    g.box(px, 3, D_WALL - 1, x1, PLATE, D_WALL + 1, PAL.cedarPainted);
  }
  for (let pz = C; pz <= D_WALL; pz += 22) {
    const z1 = Math.min(D_WALL, pz + 2);
    g.box(A - 1, 3, pz, A + 1, PLATE, z1, PAL.cedarPainted);
    g.box(B - 1, 3, pz, B + 1, PLATE, z1, PAL.cedarPainted);
  }

  // Sweeping Double-Tier Cream-Felt & Turquoise-Ribbed Stepped Pavilion Dome (`y = PLATE + 1..DOME_TOP`)
  // Guaranteed >= 3-voxel overlap between consecutive 2-voxel tiers for 100% 6-connected solidity
  const baseHalfX = Math.floor((B - A) / 2) + 2; // 60
  const baseHalfZ = Math.floor((D_WALL - C) / 2) + 2; // 46
  for (let y = PLATE + 1; y <= DOME_TOP; y += 2) {
    const t = (y - PLATE) / (DOME_TOP - PLATE);
    const tNext = Math.min(1, (y + 2 - PLATE) / (DOME_TOP - PLATE));
    const s = 1 - t * 0.72;
    const sNext = 1 - tNext * 0.72;
    const hx = Math.max(14, Math.round(baseHalfX * s));
    const hz = Math.max(12, Math.round(baseHalfZ * s));
    const hxNext = Math.max(12, Math.round(baseHalfX * sNext));
    const hzNext = Math.max(10, Math.round(baseHalfZ * sNext));
    const ihx = Math.max(6, Math.min(hx - 4, hxNext - 2));
    const ihz = Math.max(6, Math.min(hz - 4, hzNext - 2));
    const yEnd = Math.min(DOME_TOP, y + 1);
    for (let x = MID_X - hx; x <= MID_X + hx; x++) {
      for (let z = MID_Z - hz; z <= MID_Z + hz; z++) {
        if (y < DOME_TOP - 4 && Math.abs(x - MID_X) <= ihx && Math.abs(z - MID_Z) <= ihz) continue;
        const col = feltCanopy(x, y, z);
        for (let yy = y; yy <= yEnd; yy++) {
          g.set(x, yy, z, col);
        }
      }
    }
  }

  // Crowned Turquoise & Brass Skylight Lantern Cupola (`y = DOME_TOP + 1..LANTERN_TOP`)
  g.box(MID_X - 12, DOME_TOP + 1, MID_Z - 10, MID_X + 12, DOME_TOP + 2, MID_Z + 10, PAL.turquoiseTile);
  g.box(MID_X - 8, DOME_TOP + 3, MID_Z - 6, MID_X + 8, LANTERN_TOP - 2, MID_Z + 6, PAL.lampWarm, MAT_LAMP);
  g.box(MID_X - 10, DOME_TOP + 3, MID_Z - 8, MID_X - 8, LANTERN_TOP - 2, MID_Z - 6, PAL.brassWarm, MAT_METAL);
  g.box(MID_X + 8, DOME_TOP + 3, MID_Z - 8, MID_X + 10, LANTERN_TOP - 2, MID_Z - 6, PAL.brassWarm, MAT_METAL);
  g.box(MID_X - 10, DOME_TOP + 3, MID_Z + 6, MID_X - 8, LANTERN_TOP - 2, MID_Z + 8, PAL.brassWarm, MAT_METAL);
  g.box(MID_X + 8, DOME_TOP + 3, MID_Z + 6, MID_X + 10, LANTERN_TOP - 2, MID_Z + 8, PAL.brassWarm, MAT_METAL);
  g.box(MID_X - 13, LANTERN_TOP - 1, MID_Z - 11, MID_X + 13, LANTERN_TOP, MID_Z + 11, PAL.crimsonKilim);
  g.box(MID_X - 7, LANTERN_TOP + 1, MID_Z - 6, MID_X + 7, LANTERN_TOP + 1, MID_Z + 6, PAL.brassWarm, MAT_METAL);
}

/**
 * 3. True Portals (`g.clearBox`), 2F Kilim Gallery Floor & Continuous 1:2 Two-Flight Cedar Staircase.
 */
function buildPortalsFloorAndStair(g) {
  // Carve South Tall Caravan Arched Portal (`x = 64..88`, `y = 3..35`, 2.00m x 2.64m, zero glass)
  g.clearBox(64, 3, D_WALL - 4, 88, 35, D_WALL + 4);
  g.box(62, 3, D_WALL - 3, 63, 35, D_WALL + 2, PAL.cedarPainted);
  g.box(89, 3, D_WALL - 3, 90, 35, D_WALL + 2, PAL.cedarPainted);
  g.box(62, 36, D_WALL - 3, 90, 38, D_WALL + 2, PAL.turquoiseTile);

  // Carve North Wool Loading Gate (`x = 40..58`, `y = 3..31`, 1.52m x 2.32m, zero glass)
  g.clearBox(40, 3, C - 4, 58, 31, C + 4);
  g.box(38, 3, C - 1, 39, 31, C + 3, PAL.cedarDark);
  g.box(59, 3, C - 1, 60, 31, C + 3, PAL.cedarDark);
  g.box(38, 32, C - 1, 60, 34, C + 3, PAL.cedarPainted);

  // 2F Carpet Tasting & Ledger Gallery Floor (`gy = 40..41`, `floor2Top = 41`)
  g.box(A + 4, FLOOR2 - 1, C + 4, B - 4, FLOOR2, D_WALL - 4, cedarFloor);

  // --- Continuous 1:2 Walkable L-Shaped Cedar Staircase (`1F y = 2 -> 2F y = 41`) ---
  // Carve 2F stairwell opening flush with East/North walls (`x = 130`, `z = 22`) & top step (`x = 77..78`)
  g.clearBox(116, FLOOR2 - 3, 22, 130, FLOOR2 + 34, 75);
  g.clearBox(79, FLOOR2 - 3, 22, 117, FLOOR2 + 34, 36);

  // Flight 1A: climbing North along East interior wall (`x = 117..130`, 14 voxels = 1.12m wide)
  // 19 steps (2-voxel tread, 1-voxel rise): topY = 3..21, z = 74 down to z = 37
  for (let i = 0; i < 19; i++) {
    const topY = 3 + i;
    const z1 = 74 - i * 2;
    const z0 = z1 - 1;
    g.box(117, Math.max(3, topY - 2), z0, 130, topY, z1, PAL.plankCedar);
  }
  g.box(117, 3, 37, 118, 20, 74, PAL.cedarDark);
  g.box(129, 3, 37, 130, 20, 74, PAL.cedarDark);

  // Mid-landing at NE corner (`x = 117..130`, `z = 22..36`, `topY = 21`)
  g.box(117, 19, 22, 130, 21, 36, cedarFloor);
  g.box(117, 3, 22, 119, 20, 24, PAL.cedarDark);
  g.box(117, 3, 34, 119, 20, 36, PAL.cedarDark);
  g.box(128, 3, 22, 130, 20, 24, PAL.cedarDark);

  // Flight 1B: turning West along North interior wall (`z = 22..36`, 15 voxels = 1.20m wide)
  // 20 steps (2-voxel tread, 1-voxel rise): topY = 22..41, x = 116 down to x = 77 (flush with 2F slab `x = 22..78`)
  for (let j = 0; j < 20; j++) {
    const topY = 22 + j;
    const x1 = 116 - j * 2;
    const x0 = x1 - 1;
    g.box(x0, Math.max(3, topY - 2), 22, x1, topY, 36, PAL.plankCedar);
  }
  g.box(96, 3, 22, 98, 30, 24, PAL.cedarDark);
  g.box(96, 3, 34, 98, 30, 36, PAL.cedarDark);
  g.box(77, 3, 22, 79, 40, 24, PAL.cedarDark);
  g.box(77, 3, 34, 79, 40, 36, PAL.cedarDark);

  // 2F stairwell painted cedar guardrail (leaving top exit `x = 22..78, z = 22..36` unobstructed)
  g.box(115, FLOOR2 + 1, 37, 116, FLOOR2 + 10, 75, PAL.cedarPainted);
  g.box(79, FLOOR2 + 1, 37, 115, FLOOR2 + 10, 38, PAL.cedarPainted);
}

/**
 * 4. Wool Weighing Gantry, Broker Counter, Bales, Nocturnal Lanterns, Windows & Kinetics.
 */
function buildFurnishingsLightingAndKinetics(g, panesRaw, clothRaw) {
  // 1F Central Timber Camel-Wool Weighing Gantry (`x = 68..84`, `z = 58..62`)
  g.box(68, 3, 59, 70, 24, 61, PAL.cedarDark);
  g.box(82, 3, 59, 84, 24, 61, PAL.cedarDark);
  g.box(68, 23, 59, 84, 24, 61, PAL.cedarPainted);

  // 1F Caravan Broker Counter (`x = 44..56`, `z = 54..70`) & West Wool Bale Stacks (`x = 22..32`, `z = 50..74`)
  g.box(46, 3, 54, 56, 13, 70, PAL.cedarDark);
  g.box(45, 13, 53, 57, 14, 71, PAL.plankCedar);
  g.box(22, 3, 50, 32, 12, 74, PAL.woolTan);
  g.box(23, 13, 52, 31, 18, 72, PAL.feltCream);

  // 2F Kilim Carpet Tasting Dais (`x = 50..76`, `z = 56..78`) & Ledger Chests (`x = 24..36`, `z = 56..72`)
  g.box(50, FLOOR2 + 1, 56, 76, FLOOR2 + 3, 78, PAL.crimsonKilim);
  g.box(54, FLOOR2 + 3, 60, 72, FLOOR2 + 4, 74, PAL.saffronGold);
  g.box(24, FLOOR2 + 1, 56, 36, FLOOR2 + 10, 72, PAL.cedarDark);
  g.box(24, FLOOR2 + 10, 56, 36, FLOOR2 + 11, 72, PAL.brassWarm, MAT_METAL);

  // Nocturnal Caravan Wall Lanterns (anchored directly against solid walls)
  for (const [lx, ly, lz] of [
    [60, 24, D_WALL + 1],
    [92, 24, D_WALL + 1],
    [60, FLOOR2 + 18, D_WALL - 4],
    [92, FLOOR2 + 18, D_WALL - 4],
  ]) {
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 2, lz + 1, PAL.ironDark, MAT_METAL);
    g.box(lx, ly, lz, lx, ly + 1, lz, PAL.lampWarm, MAT_LAMP);
  }

  // Named Kinetic Submeshes baked cleanly as dedicated material buffers
  // 1. Open South Caravan Cedar-and-Brass Door leaf parked inside west jamb
  g.box(62, 3, D_WALL - 16, 64, 34, D_WALL - 4, PAL.plankCedar, FRONT_DOOR_NODE);
  // 2. Swinging Bronze Camel-Wool Weighing Beam suspended from gantry crossbeam (`y = 17..22`, touches `y = 23`)
  g.box(MID_X - 1, 19, 59, MID_X + 1, 22, 61, PAL.brassWarm, WOOL_SCALE_NODE);
  g.box(MID_X - 5, 17, 59, MID_X + 5, 19, 61, PAL.brassWarm, WOOL_SCALE_NODE);
  // 3. Gilded Brass Pavilion Crown Wind Finial (`y = LANTERN_TOP + 2..LANTERN_TOP + 9`)
  g.box(MID_X, LANTERN_TOP + 2, MID_Z, MID_X + 1, LANTERN_TOP + 9, MID_Z + 1, PAL.brassWarm, DOME_FINIAL_NODE);
  g.box(MID_X - 4, LANTERN_TOP + 6, MID_Z, MID_X + 5, LANTERN_TOP + 7, MID_Z + 1, PAL.brassWarm, DOME_FINIAL_NODE);

  const addNSWin = (cx, y0, y1, zWall, sign) => {
    g.clearBox(cx - 5, y0, zWall - 3, cx + 5, y1, zWall + 3);
    g.box(cx - 6, y0 - 1, zWall - 2, cx + 6, y0 - 1, zWall + 2, PAL.turquoiseTile);
    g.box(cx - 6, y1 + 1, zWall - 2, cx + 6, y1 + 2, zWall + 2, PAL.cedarPainted);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY((y0 + y1) * 0.5), toLocalZ(zWall)]),
        size: Object.freeze([+(10 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? 0 : Math.PI, 0]),
        tint: PAL.lampWarm,
        emissive: 0.54,
      })
    );
  };

  const addEWWin = (xWall, y0, y1, cz, sign) => {
    g.clearBox(xWall - 3, y0, cz - 5, xWall + 3, y1, cz + 5);
    g.box(xWall - 2, y0 - 1, cz - 6, xWall + 2, y0 - 1, cz + 6, PAL.turquoiseTile);
    g.box(xWall - 2, y1 + 1, cz - 6, xWall + 2, y1 + 2, cz + 6, PAL.cedarPainted);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(xWall), toLocalY((y0 + y1) * 0.5), toLocalZ(cz)]),
        size: Object.freeze([+(10 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        tint: PAL.lampWarm,
        emissive: 0.5,
      })
    );
  };

  // 1F & 2F Caravan Arched Windows (strictly clear of South & North portals)
  addNSWin(42, 16, 28, D_WALL - 1, 1);
  addNSWin(110, 16, 28, D_WALL - 1, 1);
  addNSWin(42, 54, 66, D_WALL - 1, 1);
  addNSWin(76, 54, 66, D_WALL - 1, 1);
  addNSWin(110, 54, 66, D_WALL - 1, 1);
  addNSWin(98, 16, 28, C + 1, -1);
  addNSWin(49, 54, 66, C + 1, -1);
  addNSWin(98, 54, 66, C + 1, -1);
  addEWWin(A + 1, 16, 28, 62, -1);
  addEWWin(A + 1, 54, 66, 62, -1);
  addEWWin(B - 1, 16, 28, 62, 1);
  addEWWin(B - 1, 54, 66, 62, 1);
  // Two Upper Clerestory Skylight Panes
  panesRaw.push(
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X), toLocalY(LANTERN_TOP - 4), toLocalZ(MID_Z + 8)]),
      size: Object.freeze([0.88, 0.56]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.lampWarm,
      emissive: 0.62,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X), toLocalY(LANTERN_TOP - 4), toLocalZ(MID_Z - 8)]),
      size: Object.freeze([0.88, 0.56]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: PAL.lampWarm,
      emissive: 0.62,
    })
  );

  // 6 Steppe Brocade & Kilim Caravan Banners (`clothParts`, strict `pin: 'top'`)
  const banners = [
    [56, 38, D_WALL + 2, 0, PAL.crimsonKilim, 0.5],
    [96, 38, D_WALL + 2, 0, PAL.saffronGold, 1.3],
    [32, 66, D_WALL + 2, 0, PAL.turquoiseTile, 2.0],
    [120, 66, D_WALL + 2, 0, PAL.crimsonKilim, 2.8],
    [A - 2, 66, 44, -Math.PI * 0.5, PAL.saffronGold, 3.5],
    [B + 2, 66, 44, Math.PI * 0.5, PAL.turquoiseTile, 4.2],
  ];
  for (const [bx, by, bz, ry, tint, phase] of banners) {
    clothRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(bx), toLocalY(by), toLocalZ(bz)]),
        size: Object.freeze([0.48, 1.36]),
        rotation: Object.freeze([0, ry, 0]),
        pin: 'top',
        tint,
        amplitude: 0.1,
        frequency: 1.9,
        phase,
      })
    );
  }
}

function alignBuffersGroundZero(handle) {
  const bufs = handle?.object3D?.buffers || [];
  let minY = Infinity;
  for (const b of bufs) {
    const pos = b?.positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    for (const b of bufs) {
      const pos = b?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += shift;
      }
    }
  }
  if (handle?.bounds?.min) handle.bounds.min.y = 0;
  if (handle?.object3D?.bounds?.min) handle.object3D.bounds.min.y = 0;
  handle.groundOffsetY = 0;
}

function bindNamedKineticNodes(handle) {
  const obj = handle?.object3D;
  if (!obj) return;
  const targets = new Set([FRONT_DOOR_NODE, WOOL_SCALE_NODE, DOME_FINIAL_NODE]);
  if (Array.isArray(obj.buffers)) {
    for (let i = 0; i < obj.buffers.length; i += 1) {
      const buf = obj.buffers[i];
      if (buf && targets.has(buf.materialKey)) {
        buf.name = buf.materialKey;
        if (obj.children?.[i]) {
          obj.children[i].name = buf.materialKey;
        }
      }
    }
  }
  obj.getObjectByName = function getObjectByName(name) {
    if (!name) return null;
    if (this.name === name) return this;
    if (Array.isArray(this.children)) {
      for (const ch of this.children) {
        if (ch?.name === name) return ch;
      }
    }
    if (Array.isArray(this.buffers)) {
      for (const b of this.buffers) {
        if (b?.name === name || b?.materialKey === name) return b;
      }
    }
    return null;
  };
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const panesRaw = [];
  const clothRaw = [];

  buildTerraceAndBazaarApron(g);
  buildExchangeShellAndDome(g);
  buildPortalsFloorAndStair(g);
  buildFurnishingsLightingAndKinetics(g, panesRaw, clothRaw);

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    spec,
    facadePlan,
    interiorMeta,
    atomicSpec,
    furnishingMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: Object.freeze(panesRaw),
    clothParts: Object.freeze(clothRaw),
    kineticParts,
  });

  alignBuffersGroundZero(handle);
  bindNamedKineticNodes(handle);

  handle.entryId = entryId;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.groundOffsetY = 0;

  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
});
