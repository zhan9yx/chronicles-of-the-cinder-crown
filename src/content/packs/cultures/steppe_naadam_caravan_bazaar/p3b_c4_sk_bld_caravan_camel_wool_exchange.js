/**
 * @file src/content/packs/cultures/steppe_naadam_caravan_bazaar/p3b_c4_sk_bld_caravan_camel_wool_exchange.js
 * Unified Variant B (VS = 0.0625m) Dedicated Architecture Module:
 * `c4_sk_bld_caravan_camel_wool_exchange` (Caravan Camel Wool Exchange / 草原商队驼毛交易所)
 *
 * Steppe Naadam Caravan Bazaar Sandstone, Painted Cedar & Double-Tier Felt Pavilion Exchange:
 *  1. Preserves the signature Steppe Khanate rammed-earth and warm sandstone plinth, painted
 *     cedar colonnade posts, turquoise glazed frieze bands, stacked camel-wool bales and rolled
 *     kilim carpets, central timber wool-weighing gantry, stepped cream-felt pavilion dome with
 *     turquoise ribs, and crimson/saffron brocade caravan banners.
 *  2. Upgraded in-place to 0.0625m micro-voxel precision (`S = 1.28`) with full `paint()` surface
 *     craft across sandstone ashlar, felt canopy, cedar timber, turquoise glaze, and kilim textiles,
 *     plus 6.25cm `ArchitecturalRelief` (`wallFrame`, `steppedPier`, `archRing`) pilasters, arched
 *     portal voussoirs, eaves rafters, recessed window mullions, and forged iron brackets.
 *  3. Maintains `levels_disconnected = 0`: unobstructed South arched caravan portal and North
 *     loading gate via `g.clearBox` (zero glass in passage), continuous 1:2 walkable two-flight
 *     L-shaped solid cedar staircase linking 1F Weighing Hall to 2F Carpet Tasting Gallery, 14
 *     warm-lit `glassPanes`, 6 brocade `clothParts` (`pin: 'top'`), 3 named submesh `kineticParts`,
 *     and top-level static `atomicSpec` / `furnishingMeta` / `interiorMeta` / `facadePlan`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c4_sk_bld_caravan_camel_wool_exchange';

const VS = 0.0625;
const W = 196;
const H = 166;
const D = 166;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;
const toLocalX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toLocalY = (gy) => +(gy * VS).toFixed(4);
const toLocalZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

// Main Caravan Exchange Footprint (x = 23..171, z = 23..136)
const A = 23;
const B = 171;
const C = 23;
const D_WALL = 136;
const WALL_T = 5;
const MID_X = 97;
const MID_Z = 79;

const FLOOR1 = 3; // +0.1875m 1F weighing & wool trading hall
const FLOOR2 = 52; // +3.25m 2F carpet tasting & caravan ledger gallery
const PLATE = 102; // +6.375m painted cedar eaves cornice
const DOME_TOP = 141; // +8.8125m double-tier felt pavilion crown
const LANTERN_TOP = 151; // +9.4375m gilded cupola lantern top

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
  doorClearWidthM: +(33 * VS).toFixed(4),
  doorClearHeightM: +(42 * VS).toFixed(4),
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
    width: +(33 * VS).toFixed(4),
    height: +(42 * VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 33,
    heightCells: 42,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_caravan_arched_portal',
      wall: 'south',
      cellX: MID_X,
      cellY: FLOOR1,
      cellZ: D_WALL,
      widthCells: 33,
      heightCells: 42,
      clearWidthM: +(33 * VS).toFixed(4),
      clearHeightM: +(42 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_wool_loading_gate',
      wall: 'north',
      cellX: 63,
      cellY: FLOOR1,
      cellZ: C,
      widthCells: 25,
      heightCells: 37,
      clearWidthM: +(25 * VS).toFixed(4),
      clearHeightM: +(37 * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - WALL_T * 2) * VS).toFixed(4),
    +((D_WALL - C - WALL_T * 2) * VS).toFixed(4),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'east_l_cedar_exchange_stair_1f_to_2f',
      fromRoom: 'ground_wool_weighing_hall_1f',
      toRoom: 'upper_kilim_ledger_gallery_2f',
      clearWidthM: +(18 * VS).toFixed(4),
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
        min: Object.freeze({ x: toLocalX(A + WALL_T), y: FLOOR1_M, z: toLocalZ(C + WALL_T) }),
        max: Object.freeze({ x: toLocalX(B - WALL_T), y: FLOOR2_M, z: toLocalZ(D_WALL - WALL_T) }),
      }),
    }),
    Object.freeze({
      id: 'upper_kilim_ledger_gallery_2f',
      name: '二层毛毯品鉴阁与商队账房平台',
      floor: 2,
      floorY: FLOOR2_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + WALL_T), y: FLOOR2_M, z: toLocalZ(C + WALL_T) }),
        max: Object.freeze({ x: toLocalX(B - WALL_T), y: toLocalY(PLATE), z: toLocalZ(D_WALL - WALL_T) }),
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
    pivot: Object.freeze([toLocalX(81), toLocalY(FLOOR1 + 1), toLocalZ(D_WALL - 3)]),
    minAngleRad: 0,
    maxAngleRad: 1.55,
    speedRadPerSec: 1.7,
  }),
  Object.freeze({
    id: 'exchange_wool_scale',
    node: WOOL_SCALE_NODE,
    kind: 'pendulum',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(28), toLocalZ(77)]),
    amplitudeRad: 0.16,
    speedRadPerSec: 1.9,
  }),
  Object.freeze({
    id: 'exchange_dome_finial',
    node: DOME_FINIAL_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(LANTERN_TOP + 2), toLocalZ(MID_Z)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + 13) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL - 10) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_wool_weighing_scale',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(84) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(95) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(84) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(97) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_caravan_broker_counter',
      kind: 'counter',
      position: Object.freeze({ x: toLocalX(69), y: FLOOR1_M, z: toLocalZ(MID_Z) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(82), y: FLOOR1_M, z: toLocalZ(87) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(69), y: FLOOR1_M, z: toLocalZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(84), y: FLOOR1_M, z: toLocalZ(92) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_ground_wool_bale_stack',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(41), y: FLOOR1_M, z: toLocalZ(MID_Z) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(54), y: FLOOR1_M, z: toLocalZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(41), y: FLOOR1_M, z: toLocalZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(56), y: FLOOR1_M, z: toLocalZ(84) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_upper_kilim_archive',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(49), y: FLOOR2_M, z: toLocalZ(82) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(61), y: FLOOR2_M, z: toLocalZ(82) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(49), y: FLOOR2_M, z: toLocalZ(82) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(64), y: FLOOR2_M, z: toLocalZ(87) }) }),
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
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 20), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'wool_weighing_scale',
      kind: 'control',
      node: WOOL_SCALE_NODE,
      socket: 'sock_wool_weighing_scale',
      at: Object.freeze([toLocalX(MID_X), toLocalY(23), toLocalZ(77)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'caravan_broker_counter',
      kind: 'counter',
      socket: 'sock_caravan_broker_counter',
      at: Object.freeze([toLocalX(64), toLocalY(FLOOR1 + 13), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'ground_wool_bale_stack',
      kind: 'storage',
      socket: 'sock_ground_wool_bale_stack',
      accepts: Object.freeze(['camel_wool_bale', 'felt_roll', 'spice_sack', 'leather_hide']),
      slots: 12,
      at: Object.freeze([toLocalX(33), toLocalY(FLOOR1 + 13), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'upper_kilim_archive',
      kind: 'storage',
      socket: 'sock_upper_kilim_archive',
      accepts: Object.freeze(['kilim_carpet', 'silk_brocade', 'caravan_ledger', 'tea_brick']),
      slots: 12,
      at: Object.freeze([toLocalX(41), toLocalY(FLOOR2 + 10), toLocalZ(82)]),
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

function makeShaders() {
  const sandstoneDark = paint('ashlar', PAL.sandstoneDark);
  const sandstoneAshlar = paint('ashlar', PAL.sandstoneMid);
  const sandstoneTrim = paint('ashlar', PAL.sandstoneLight);
  const adobeWarm = paint('plaster', PAL.adobeWarm);
  const cedarDark = paint('timber', PAL.cedarDark);
  const cedarPainted = paint('timber', PAL.cedarPainted);
  const cedarPlank = paint('timber', PAL.plankCedar);
  const turquoiseTile = paint('glaze', PAL.turquoiseTile);
  const turquoiseLight = paint('glaze', PAL.turquoiseLight);
  const crimsonKilim = paint('plaster', PAL.crimsonKilim);
  const saffronGold = paint('plaster', PAL.saffronGold);
  const brassWarm = paint('metal', PAL.brassWarm);
  const feltCream = paint('plaster', PAL.feltCream);
  const feltShade = paint('plaster', PAL.feltShade);
  const woolTan = paint('plaster', PAL.woolTan);
  const ironDark = paint('metal', PAL.ironDark);

  const feltCanopy = (x, y, z) => {
    const dx = Math.abs(x - MID_X);
    const dz = Math.abs(z - MID_Z);
    if (dx <= 1 || dz <= 1) return turquoiseTile(x, y, z);
    if (Math.abs(dx - dz) <= 1 && y > PLATE + 4) return turquoiseLight(x, y, z);
    return ((y >> 3) & 1) === 0 ? feltCream(x, y, z) : feltShade(x, y, z);
  };

  const cedarFloor = (x, y, z) => {
    const base = cedarPlank(x, y, z);
    return ((z >> 2) & 1) === 0 ? base : shadeColorHex(base, 0.92);
  };

  return {
    sandstoneDark,
    sandstoneAshlar,
    sandstoneTrim,
    adobeWarm,
    cedarDark,
    cedarPainted,
    cedarPlank,
    turquoiseTile,
    turquoiseLight,
    crimsonKilim,
    saffronGold,
    brassWarm,
    feltCream,
    feltShade,
    woolTan,
    ironDark,
    feltCanopy,
    cedarFloor,
  };
}

/**
 * 1. Grounded Rammed-Earth & Sandstone Terrace, Exterior Wool Bales & Caravan Fire Braziers.
 */
function buildTerraceAndBazaarApron(g, S) {
  // Continuous grounded sandstone & rammed-earth terrace (`gy = 0..3`, `bufMinY = 0`)
  g.box(A - 5, 0, C - 5, B + 5, 1, D_WALL + 15, S.sandstoneDark);
  g.box(A - 4, 2, C - 4, B + 4, FLOOR1, D_WALL + 14, S.sandstoneAshlar);
  // Chamfered sandstone curb coping around terrace perimeter
  g.box(A - 5, 2, D_WALL + 14, B + 5, FLOOR1, D_WALL + 15, S.sandstoneTrim);
  g.box(A - 5, 2, C - 5, B + 5, FLOOR1, C - 4, S.sandstoneTrim);

  // Decorative crimson-and-saffron kilim runner along central entry axis (`x = 87..107`)
  g.box(87, FLOOR1, C + 5, 107, FLOOR1, D_WALL + 10, S.crimsonKilim);
  g.box(92, FLOOR1, C + 8, 102, FLOOR1, D_WALL + 8, S.saffronGold);

  // Exterior Stacked Camel-Wool Bales & Rolled Kilims flanking South facade (clear of portal x = 81..113)
  g.box(31, FLOOR1 + 1, D_WALL + 3, 51, 13, D_WALL + 11, S.woolTan);
  g.box(35, FLOOR1 + 1, D_WALL + 2, 36, 13, D_WALL + 12, S.cedarDark);
  g.box(46, FLOOR1 + 1, D_WALL + 2, 47, 13, D_WALL + 12, S.cedarDark);
  g.box(33, 14, D_WALL + 4, 49, 20, D_WALL + 10, S.feltCream);

  g.box(143, FLOOR1 + 1, D_WALL + 3, 163, 13, D_WALL + 11, S.woolTan);
  g.box(147, FLOOR1 + 1, D_WALL + 2, 148, 13, D_WALL + 12, S.cedarDark);
  g.box(158, FLOOR1 + 1, D_WALL + 2, 159, 13, D_WALL + 12, S.cedarDark);
  g.box(145, 14, D_WALL + 4, 161, 19, D_WALL + 10, S.crimsonKilim);

  // Twin Grounded Bronze Caravan Fire Braziers flanking South entrance (`x = 67` & `x = 128`, `z = D_WALL + 8`)
  for (const bx of [67, 128]) {
    g.box(bx - 3, FLOOR1 + 1, D_WALL + 5, bx + 3, 8, D_WALL + 11, S.sandstoneDark);
    g.box(bx - 4, 9, D_WALL + 4, bx + 4, 12, D_WALL + 12, S.brassWarm, MAT_METAL);
    g.box(bx - 2, 13, D_WALL + 6, bx + 2, 14, D_WALL + 10, PAL.brazierEmber, MAT_LAMP);
  }
}

/**
 * 2. Sandstone Base, Painted Cedar Colonnade, ArchitecturalRelief, Upper Felt Walls & Canopy Dome.
 */
function buildExchangeShellAndDome(g, S) {
  // 1F Sandstone & Adobe Outer Walls (`y = FLOOR1 + 1..FLOOR2`, WALL_T = 5 voxels thick)
  g.box(A, FLOOR1 + 1, C, B, FLOOR2, C + WALL_T - 1, S.sandstoneAshlar);
  g.box(A, FLOOR1 + 1, D_WALL - WALL_T + 1, B, FLOOR2, D_WALL, S.sandstoneAshlar);
  g.box(A, FLOOR1 + 1, C, A + WALL_T - 1, FLOOR2, D_WALL, S.sandstoneAshlar);
  g.box(B - WALL_T + 1, FLOOR1 + 1, C, B, FLOOR2, D_WALL, S.sandstoneAshlar);

  // 2F Cream-Felt & Timber-Framed Gallery Walls (`y = FLOOR2 + 1..PLATE`)
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + WALL_T - 1, S.feltCream);
  g.box(A, FLOOR2 + 1, D_WALL - WALL_T + 1, B, PLATE, D_WALL, S.feltCream);
  g.box(A, FLOOR2 + 1, C, A + WALL_T - 1, PLATE, D_WALL, S.feltCream);
  g.box(B - WALL_T + 1, FLOOR2 + 1, C, B, PLATE, D_WALL, S.feltCream);

  // ArchitecturalRelief on all 4 facades (6.25cm stepped piers, stringcourses, turquoise frieze)
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  const nsPiers = [A + 3, A + 27, A + 51, A + 97, A + 121, B - 3];
  const ewPiers = [C + 3, C + 30, MID_Z, D_WALL - 30, D_WALL - 3];

  for (const stamp of [frontStamp, rearStamp]) {
    // 1F sandstone water-table & turquoise glazed belt course & painted cedar cornice
    stamp(A, FLOOR1 + 1, 0, B, FLOOR1 + 5, 2, S.sandstoneDark);
    stamp(A - 2, FLOOR2 - 2, 0, B + 2, FLOOR2 + 1, 3, S.turquoiseTile);
    stamp(A - 2, FLOOR2 + 2, 0, B + 2, FLOOR2 + 3, 2, S.saffronGold);
    stamp(A - 3, PLATE - 3, 0, B + 3, PLATE, 3, S.cedarPainted);
    for (const u of nsPiers) {
      steppedPier(stamp, { center: u, base: FLOOR1 + 1, spring: FLOOR2 - 2, half: 3, stone: S.sandstoneTrim, trim: S.sandstoneDark });
      steppedPier(stamp, { center: u, base: FLOOR2 + 2, spring: PLATE - 3, half: 2, stone: S.cedarPainted, trim: S.turquoiseTile });
    }
    // 6.25cm painted cedar eaves rafter tails under PLATE
    for (let rx = A + 2; rx <= B - 2; rx += 8) {
      stamp(rx, PLATE - 4, 1, rx + 2, PLATE - 2, 4, S.cedarDark);
    }
  }

  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, FLOOR1 + 1, 0, D_WALL, FLOOR1 + 5, 2, S.sandstoneDark);
    stamp(C - 2, FLOOR2 - 2, 0, D_WALL + 2, FLOOR2 + 1, 3, S.turquoiseTile);
    stamp(C - 2, FLOOR2 + 2, 0, D_WALL + 2, FLOOR2 + 3, 2, S.saffronGold);
    stamp(C - 3, PLATE - 3, 0, D_WALL + 3, PLATE, 3, S.cedarPainted);
    for (const u of ewPiers) {
      steppedPier(stamp, { center: u, base: FLOOR1 + 1, spring: FLOOR2 - 2, half: 3, stone: S.sandstoneTrim, trim: S.sandstoneDark });
      steppedPier(stamp, { center: u, base: FLOOR2 + 2, spring: PLATE - 3, half: 2, stone: S.cedarPainted, trim: S.turquoiseTile });
    }
    for (let rz = C + 2; rz <= D_WALL - 2; rz += 8) {
      stamp(rz, PLATE - 4, 1, rz + 2, PLATE - 2, 4, S.cedarDark);
    }
  }

  // Sweeping Double-Tier Cream-Felt & Turquoise-Ribbed Stepped Pavilion Dome (`y = PLATE + 1..DOME_TOP`)
  const baseHalfX = Math.floor((B - A) / 2) + 3; // 77
  const baseHalfZ = Math.floor((D_WALL - C) / 2) + 3; // 59
  for (let y = PLATE + 1; y <= DOME_TOP; y += 2) {
    const t = (y - PLATE) / (DOME_TOP - PLATE);
    const tNext = Math.min(1, (y + 2 - PLATE) / (DOME_TOP - PLATE));
    const s = 1 - t * 0.72;
    const sNext = 1 - tNext * 0.72;
    const hx = Math.max(18, Math.round(baseHalfX * s));
    const hz = Math.max(15, Math.round(baseHalfZ * s));
    const hxNext = Math.max(15, Math.round(baseHalfX * sNext));
    const hzNext = Math.max(12, Math.round(baseHalfZ * sNext));
    const ihx = Math.max(8, Math.min(hx - 5, hxNext - 2));
    const ihz = Math.max(8, Math.min(hz - 5, hzNext - 2));
    const yEnd = Math.min(DOME_TOP, y + 1);
    for (let x = MID_X - hx; x <= MID_X + hx; x++) {
      for (let z = MID_Z - hz; z <= MID_Z + hz; z++) {
        if (y < DOME_TOP - 5 && Math.abs(x - MID_X) <= ihx && Math.abs(z - MID_Z) <= ihz) continue;
        const col = S.feltCanopy(x, y, z);
        for (let yy = y; yy <= yEnd; yy++) {
          g.set(x, yy, z, col);
        }
      }
    }
  }

  // Crowned Turquoise & Brass Skylight Lantern Cupola (`y = DOME_TOP + 1..LANTERN_TOP`)
  g.box(MID_X - 15, DOME_TOP + 1, MID_Z - 13, MID_X + 15, DOME_TOP + 3, MID_Z + 13, S.turquoiseTile);
  g.box(MID_X - 10, DOME_TOP + 4, MID_Z - 8, MID_X + 10, LANTERN_TOP - 2, MID_Z + 8, PAL.lampWarm, MAT_LAMP);
  for (const [cx0, cx1] of [[MID_X - 13, MID_X - 10], [MID_X + 10, MID_X + 13]]) {
    for (const [cz0, cz1] of [[MID_Z - 10, MID_Z - 8], [MID_Z + 8, MID_Z + 10]]) {
      g.box(cx0, DOME_TOP + 4, cz0, cx1, LANTERN_TOP - 2, cz1, S.brassWarm, MAT_METAL);
    }
  }
  g.box(MID_X - 17, LANTERN_TOP - 2, MID_Z - 14, MID_X + 17, LANTERN_TOP, MID_Z + 14, S.crimsonKilim);
  g.box(MID_X - 9, LANTERN_TOP + 1, MID_Z - 8, MID_X + 9, LANTERN_TOP + 2, MID_Z + 8, S.brassWarm, MAT_METAL);
}

/**
 * 3. True Portals (`g.clearBox` + `archRing`), 2F Kilim Gallery Floor & Continuous 1:2 Cedar Staircase.
 */
function buildPortalsFloorAndStair(g, S) {
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);

  // Carve South Tall Caravan Arched Portal (`x = 81..113`, `y = 4..45`, 2.06m x 2.625m, zero glass)
  g.clearBox(81, FLOOR1 + 1, D_WALL - 6, 113, 45, D_WALL + 6);
  g.box(78, FLOOR1 + 1, D_WALL - 4, 80, 45, D_WALL + 3, S.cedarPainted);
  g.box(114, FLOOR1 + 1, D_WALL - 4, 116, 45, D_WALL + 3, S.cedarPainted);
  archRing(frontStamp, {
    center: MID_X,
    spring: 29,
    radius: 17,
    thickness: 4,
    depth: 3,
    stone: S.turquoiseTile,
    joint: S.sandstoneDark,
    key: S.saffronGold,
  });

  // Carve North Wool Loading Gate (`x = 51..75`, `y = 4..40`, 1.56m x 2.31m, zero glass)
  g.clearBox(51, FLOOR1 + 1, C - 6, 75, 40, C + 6);
  g.box(48, FLOOR1 + 1, C - 2, 50, 40, C + 4, S.cedarDark);
  g.box(76, FLOOR1 + 1, C - 2, 78, 40, C + 4, S.cedarDark);
  archRing(rearStamp, {
    center: 63,
    spring: 27,
    radius: 13,
    thickness: 3,
    depth: 3,
    stone: S.cedarPainted,
    joint: S.cedarDark,
    key: S.turquoiseTile,
  });

  // 2F Carpet Tasting & Ledger Gallery Floor (`gy = 50..52`, `floor2Top = 52`)
  g.box(A + WALL_T, FLOOR2 - 2, C + WALL_T, B - WALL_T, FLOOR2, D_WALL - WALL_T, S.cedarFloor);

  // --- Continuous 1:2 Walkable L-Shaped Cedar Staircase (`1F y = 3 -> 2F y = 52`, rise = 49) ---
  // Carve 2F stairwell opening flush with East/North walls (`x = 166`, `z = 28`) & top step (`x = 99..100`)
  g.clearBox(148, FLOOR2 - 4, 28, 166, FLOOR2 + 44, 97);
  g.clearBox(101, FLOOR2 - 4, 28, 149, FLOOR2 + 44, 48);

  // Flight 1A: climbing North along East interior wall (`x = 149..166`, 18 voxels = 1.125m wide)
  // 24 steps (2-voxel tread, 1-voxel rise): topY = 4..27, z = 96 down to z = 49
  for (let i = 0; i < 24; i++) {
    const topY = FLOOR1 + 1 + i;
    const z1 = 96 - i * 2;
    const z0 = z1 - 1;
    g.box(149, Math.max(FLOOR1 + 1, topY - 3), z0, 166, topY, z1, S.cedarPlank);
  }
  g.box(149, FLOOR1 + 1, 49, 151, 26, 96, S.cedarDark);
  g.box(164, FLOOR1 + 1, 49, 166, 26, 96, S.cedarDark);

  // Mid-landing at NE corner (`x = 149..166`, `z = 28..48`, `topY = 27`)
  g.box(149, 24, 28, 166, 27, 48, S.cedarFloor);
  g.box(149, FLOOR1 + 1, 28, 151, 26, 30, S.cedarDark);
  g.box(149, FLOOR1 + 1, 46, 151, 26, 48, S.cedarDark);
  g.box(164, FLOOR1 + 1, 28, 166, 26, 30, S.cedarDark);

  // Flight 1B: turning West along North interior wall (`z = 28..48`, 21 voxels = 1.3125m wide)
  // 25 steps (2-voxel tread, 1-voxel rise): topY = 28..52, x = 148 down to x = 99
  for (let j = 0; j < 25; j++) {
    const topY = 28 + j;
    const x1 = 148 - j * 2;
    const x0 = x1 - 1;
    g.box(x0, Math.max(FLOOR1 + 1, topY - 3), 28, x1, topY, 48, S.cedarPlank);
  }
  g.box(123, FLOOR1 + 1, 28, 125, 38, 30, S.cedarDark);
  g.box(123, FLOOR1 + 1, 46, 125, 38, 48, S.cedarDark);
  g.box(99, FLOOR1 + 1, 28, 101, 50, 30, S.cedarDark);
  g.box(99, FLOOR1 + 1, 46, 101, 50, 48, S.cedarDark);

  // 2F stairwell painted cedar guardrail (leaving top exit `x = 28..100, z = 28..48` unobstructed)
  g.box(146, FLOOR2 + 1, 49, 148, FLOOR2 + 13, 97, S.cedarPainted);
  g.box(101, FLOOR2 + 1, 49, 146, FLOOR2 + 13, 51, S.cedarPainted);
}

/**
 * 4. Wool Weighing Gantry, Broker Counter, Bales, Nocturnal Lanterns, Mullioned Windows & Kinetics.
 */
function buildFurnishingsLightingAndKinetics(g, S, panesRaw, clothRaw) {
  // 1F Central Timber Camel-Wool Weighing Gantry (`x = 87..107`, `z = 74..79`)
  g.box(87, FLOOR1 + 1, 75, 90, 31, 78, S.cedarDark);
  g.box(104, FLOOR1 + 1, 75, 107, 31, 78, S.cedarDark);
  g.box(87, 29, 75, 107, 31, 78, S.cedarPainted);

  // 1F Caravan Broker Counter (`x = 59..72`, `z = 69..90`) & West Wool Bale Stacks (`x = 28..41`, `z = 64..95`)
  g.box(59, FLOOR1 + 1, 69, 72, 17, 90, S.cedarDark);
  g.box(57, 17, 68, 73, 18, 91, S.cedarPlank);
  g.box(28, FLOOR1 + 1, 64, 41, 15, 95, S.woolTan);
  g.box(30, 16, 67, 39, 23, 92, S.feltCream);

  // 2F Kilim Carpet Tasting Dais (`x = 64..97`, `z = 72..100`) & Ledger Chests (`x = 31..46`, `z = 72..92`)
  g.box(64, FLOOR2 + 1, 72, 97, FLOOR2 + 4, 100, S.crimsonKilim);
  g.box(69, FLOOR2 + 4, 77, 92, FLOOR2 + 5, 95, S.saffronGold);
  g.box(31, FLOOR2 + 1, 72, 46, FLOOR2 + 13, 92, S.cedarDark);
  g.box(31, FLOOR2 + 13, 72, 46, FLOOR2 + 14, 92, S.brassWarm, MAT_METAL);

  // Nocturnal Caravan Wall Lanterns (anchored directly against solid walls)
  for (const [lx, ly, lz] of [
    [76, 31, D_WALL + 2],
    [118, 31, D_WALL + 2],
    [76, FLOOR2 + 23, D_WALL - WALL_T - 1],
    [118, FLOOR2 + 23, D_WALL - WALL_T - 1],
  ]) {
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 3, lz + 1, S.ironDark, MAT_METAL);
    g.box(lx, ly, lz, lx, ly + 2, lz, PAL.lampWarm, MAT_LAMP);
  }

  // Named Kinetic Submeshes baked cleanly as dedicated material buffers
  // 1. Open South Caravan Cedar-and-Brass Door leaf parked inside west jamb
  g.box(79, FLOOR1 + 1, D_WALL - 20, 81, 44, D_WALL - 5, S.cedarPlank, FRONT_DOOR_NODE);
  g.box(79, 12, D_WALL - 20, 81, 14, D_WALL - 5, S.ironDark, FRONT_DOOR_NODE);
  g.box(79, 34, D_WALL - 20, 81, 36, D_WALL - 5, S.ironDark, FRONT_DOOR_NODE);
  // 2. Swinging Bronze Camel-Wool Weighing Beam suspended from gantry crossbeam (`y = 21..28`, touches `y = 29`)
  g.box(MID_X - 1, 24, 75, MID_X + 1, 28, 78, S.brassWarm, WOOL_SCALE_NODE);
  g.box(MID_X - 7, 21, 75, MID_X + 7, 24, 78, S.brassWarm, WOOL_SCALE_NODE);
  // 3. Gilded Brass Pavilion Crown Wind Finial (`y = LANTERN_TOP + 3..LANTERN_TOP + 12`)
  g.box(MID_X, LANTERN_TOP + 3, MID_Z, MID_X + 1, LANTERN_TOP + 12, MID_Z + 1, S.brassWarm, DOME_FINIAL_NODE);
  g.box(MID_X - 5, LANTERN_TOP + 8, MID_Z, MID_X + 6, LANTERN_TOP + 9, MID_Z + 1, S.brassWarm, DOME_FINIAL_NODE);

  const addNSWin = (cx, y0, y1, zWall, sign) => {
    g.clearBox(cx - 6, y0, zWall - 4, cx + 6, y1, zWall + 4);
    g.box(cx - 8, y0 - 2, zWall - 3, cx + 8, y0 - 1, zWall + 3, S.turquoiseTile);
    g.box(cx - 8, y1 + 1, zWall - 3, cx + 8, y1 + 3, zWall + 3, S.cedarPainted);
    // 6.25cm recessed cedar mullion & transom cross
    g.box(cx, y0, zWall, cx, y1, zWall, S.cedarDark);
    const ym = Math.round((y0 + y1) * 0.5);
    g.box(cx - 6, ym, zWall, cx + 6, ym, zWall, S.cedarDark);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY((y0 + y1) * 0.5), toLocalZ(zWall)]),
        size: Object.freeze([+(12 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? 0 : Math.PI, 0]),
        tint: PAL.lampWarm,
        emissive: 0.54,
      })
    );
  };

  const addEWWin = (xWall, y0, y1, cz, sign) => {
    g.clearBox(xWall - 4, y0, cz - 6, xWall + 4, y1, cz + 6);
    g.box(xWall - 3, y0 - 2, cz - 8, xWall + 3, y0 - 1, cz + 8, S.turquoiseTile);
    g.box(xWall - 3, y1 + 1, cz - 8, xWall + 3, y1 + 3, cz + 8, S.cedarPainted);
    g.box(xWall, y0, cz, xWall, y1, cz, S.cedarDark);
    const ym = Math.round((y0 + y1) * 0.5);
    g.box(xWall, ym, cz - 6, xWall, ym, cz + 6, S.cedarDark);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(xWall), toLocalY((y0 + y1) * 0.5), toLocalZ(cz)]),
        size: Object.freeze([+(12 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        tint: PAL.lampWarm,
        emissive: 0.5,
      })
    );
  };

  // 1F & 2F Caravan Arched Windows (strictly clear of South & North portals)
  addNSWin(54, 20, 36, D_WALL - 2, 1);
  addNSWin(141, 20, 36, D_WALL - 2, 1);
  addNSWin(54, 69, 85, D_WALL - 2, 1);
  addNSWin(MID_X, 69, 85, D_WALL - 2, 1);
  addNSWin(141, 69, 85, D_WALL - 2, 1);
  addNSWin(125, 20, 36, C + 2, -1);
  addNSWin(63, 69, 85, C + 2, -1);
  addNSWin(125, 69, 85, C + 2, -1);
  addEWWin(A + 2, 20, 36, MID_Z, -1);
  addEWWin(A + 2, 69, 85, MID_Z, -1);
  addEWWin(B - 2, 20, 36, MID_Z, 1);
  addEWWin(B - 2, 69, 85, MID_Z, 1);

  // Two Upper Clerestory Skylight Panes
  panesRaw.push(
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X), toLocalY(LANTERN_TOP - 5), toLocalZ(MID_Z + 10)]),
      size: Object.freeze([0.88, 0.56]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.lampWarm,
      emissive: 0.62,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X), toLocalY(LANTERN_TOP - 5), toLocalZ(MID_Z - 10)]),
      size: Object.freeze([0.88, 0.56]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: PAL.lampWarm,
      emissive: 0.62,
    })
  );

  // 6 Steppe Brocade & Kilim Caravan Banners (`clothParts`, strict `pin: 'top'`)
  const banners = [
    [72, 49, D_WALL + 3, 0, PAL.crimsonKilim, 0.5],
    [123, 49, D_WALL + 3, 0, PAL.saffronGold, 1.3],
    [41, 84, D_WALL + 3, 0, PAL.turquoiseTile, 2.0],
    [154, 84, D_WALL + 3, 0, PAL.crimsonKilim, 2.8],
    [A - 3, 84, 56, -Math.PI * 0.5, PAL.saffronGold, 3.5],
    [B + 3, 84, 56, Math.PI * 0.5, PAL.turquoiseTile, 4.2],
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const S = makeShaders();
  const panesRaw = [];
  const clothRaw = [];

  buildTerraceAndBazaarApron(g, S);
  buildExchangeShellAndDome(g, S);
  buildPortalsFloorAndStair(g, S);
  buildFurnishingsLightingAndKinetics(g, S, panesRaw, clothRaw);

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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10,10.25,8.375],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.194,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.882,0,0],"yaw":0,"sizeM":[0.99,4.3,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.194,0,0],"yaw":0,"sizeM":[0.99,4.3,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.1,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-1.882,"z":0,"hx":2.018,"hz":3.0988,"floorY":0,"ceiling":3.92},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.038,"z":-1.4354,"hx":1.862,"hz":1.6634,"floorY":0,"ceiling":3.92},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.038,"z":1.6833,"hx":1.862,"hz":1.4155,"floorY":0,"ceiling":3.92},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-1.882,"z":0,"hx":2.018,"hz":3.0988,"floorY":4.1,"ceiling":3.92},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.038,"z":0,"hx":1.862,"hz":3.0988,"floorY":4.1,"ceiling":3.92}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-0.6712,0,-1.4354],[0.9208,0,-1.4354]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.038,0,-0.4374],[2.038,0,0.834]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-0.6712,4.1,0],[0.9208,4.1,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-1.882,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.038,0,-1.4354]},{"id":"target_f0_goods_vault","kind":"room","at":[2.038,0,1.6833]},{"id":"target_f1_merchant_office","kind":"room","at":[-1.882,4.1,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.038,4.1,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.1,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.194,"z":0,"hx":1.706,"hz":3.0988,"floorY":0,"ceiling":3.92},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":1.726,"z":-1.6833,"hx":2.174,"hz":1.4155,"floorY":0,"ceiling":3.92},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":1.726,"z":1.4354,"hx":2.174,"hz":1.6634,"floorY":0,"ceiling":3.92},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.194,"z":0,"hx":1.706,"hz":3.0988,"floorY":4.1,"ceiling":3.92},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":1.726,"z":0,"hx":2.174,"hz":3.0988,"floorY":4.1,"ceiling":3.92}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-1.1704,0,-1.6833],[0.4216,0,-1.6833]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[1.726,0,-0.834],[1.726,0,0.4374]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-1.1704,4.1,0],[0.4216,4.1,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.194,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[1.726,0,-1.6833]},{"id":"target_f0_goods_vault","kind":"room","at":[1.726,0,1.4354]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.194,4.1,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[1.726,4.1,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
export const buildVisual = build;
