/**
 * @file src/content/packs/premises/p3b_c1_prem_bridgehead_stone_general_shop.js
 * Session 5 Unified Variant B In-Place 6.25cm Refinement Module:
 * `c1_prem_bridgehead_stone_general_shop` (Bridgehead Stone General Shop / 桥头青石临街百货铺)
 *
 * Morningstar Bridgehead L-Wing Corner Bluestone & Half-Timber General Shop:
 *  1. Upgraded to 0.0625m (1/16m) micro-voxel precision (S = 1.28) preserving the exact
 *     L-wing dressed bluestone 1F massing, jettied half-timbered 2F merchant quarters and
 *     wing storeroom, intersecting steep slate gable roofs with terracotta ridge and
 *     hollow-flue north stone chimney, cobble corner market apron, striped storefront
 *     awnings, and forged-iron balance-scale hanging signboard.
 *  2. ArchitecturalRelief (`wallFrame`, `archRing`, `steppedPier`) adds 6.25cm stepped
 *     corner pilasters, arched stone main corner shop portal & rear loading door,
 *     recessed mullioned display windows with arched stone lintels, chamfered quoins,
 *     jettied timber corbels, and exposed rafter tails under the slate eaves.
 *  3. Full `paint()` surface craft across bluestone ashlar (with wall-base dampness and
 *     moss tinting), cobble apron, weathered cream plaster (with under-eave shadow),
 *     dark oak timber & endgrain, slate roof tiles, terracotta ridge, shutters, crates,
 *     and forged metalwork.
 *  4. Preserves unobstructed portals, continuous 1:2 walkable L-shaped oak staircase
 *     (`1F +0.1875m -> 2F +3.25m`, >= 2.0m headroom), 14 `glassPanes`, 6 `clothParts`,
 *     3 named submesh `kineticParts`, 5 `interactionSockets`, `storageProfile` (slots = 24),
 *     and all 9 top-level exports passing `readAtomicSpec(entry)` without invoking `build()`.
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_prem_bridgehead_stone_general_shop';

const VS = 0.0625;
const W = 216;
const H = 160;
const D = 164;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;
const toLocalX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toLocalY = (gy) => +(gy * VS).toFixed(4);
const toLocalZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

// L-wing corner footprint (scaled S = 1.28 from 0.08m baseline):
// Main block (x = 23..197, z = 20..108) + West corner wing (x = 23..110, z = 108..141)
const A = 23;
const B = 197;
const C = 20;
const MAIN_D = 108;
const WING_X1 = 110;
const WING_D = 141;
const MAIN_MID_Z = 64;
const WING_MID_X = 67;
const WT = 5; // 0.3125m exterior wall thickness

const FLOOR1 = 3; // +0.1875m ground sales hall floor
const FLOOR2 = 52; // +3.2500m 2F merchant quarters & wing storeroom
const PLATE = 102; // +6.3750m slate roof eaves plate
const RIDGE_Y = 136; // +8.5000m intersecting gable roof ridge
const CHIMNEY_TOP = 154; // +9.6250m north stone hearth chimney crown

// North hearth hollow vertical smoke flue
const FLUE = Object.freeze({ x0: 59, x1: 64, z0: 15, z1: 19, topY: CHIMNEY_TOP + 2 });

const FLOOR1_M = toLocalY(FLOOR1);
const FLOOR2_M = toLocalY(FLOOR2);

const FRONT_DOOR_NODE = 'shop_oak_front_door';
const SIGNBOARD_NODE = 'shop_balance_signboard';
const ROOF_VANE_NODE = 'shop_roof_vane';

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: WING_D,
  mid: 137,
  midZ: MAIN_MID_Z,
  grade: 0,
  floor1Top: FLOOR1,
  floor2Top: FLOOR2,
  plate: PLATE,
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([W, H, D]),
});

const HEARTH_FACILITY = Object.freeze({
  id: 'north_shop_hearth',
  roomId: 'ground_shop_sales_hall_1f',
  positionMeters: Object.freeze([toLocalX(61), toLocalY(8), toLocalZ(23)]),
  flueExitMeters: Object.freeze([toLocalX(61), toLocalY(FLUE.topY), toLocalZ(17)]),
  throughFlue: true,
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([HEARTH_FACILITY]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '桥头青石临街百货铺',
  nameEn: 'Bridgehead Stone General Shop',
  lore: '坐落于晨星王都石拱桥头的L翼转角青石半木百货商铺，底层砌筑交错隅石与暖光橱窗，檐下张设红白条纹布棚与锻铁天平悬招，室内双跑橡木阶连通一层营业正厅与二层账房干货仓。',
  category: 'building',
  domain: 'premises',
  premisesCategory: 'street_general_shop',
  polityId: 'kingdom_morningstar',
  archetype: 'LeasablePremisesArchetypeBase',
  baseClass: 'LeasablePremisesArchetypeBase',
  buildingRole: 'bridgehead_stone_general_shop',
  massingTopology: 'L_wing',
  defaultConditionGrade: 'prosperous_civic',
  stories: 2,
  voxelSizeMeters: VS,
  grade: 0,
  primaryWidthM: +((B - A) * VS).toFixed(4),
  primaryDepthM: +((WING_D - C) * VS).toFixed(4),
  primaryWallHeightM: +(PLATE * VS).toFixed(4),
  doorClearWidthM: +(29 * VS).toFixed(4),
  doorClearHeightM: +(39 * VS).toFixed(4),
  facilities: FACILITIES,
  tags: Object.freeze([
    'premises',
    'general_shop',
    'bridgehead',
    'half_timber',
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
    width: +(29 * VS).toFixed(4),
    height: +(39 * VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: 137,
    cellY: FLOOR1,
    cellZ: MAIN_D,
    widthCells: 29,
    heightCells: 39,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'main_corner_shop_door',
      wall: 'south',
      cellX: 137,
      cellY: FLOOR1,
      cellZ: MAIN_D,
      widthCells: 29,
      heightCells: 39,
      clearWidthM: +(29 * VS).toFixed(4),
      clearHeightM: +(39 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'rear_alley_loading_door',
      wall: 'north',
      cellX: 99,
      cellY: FLOOR1,
      cellZ: C,
      widthCells: 24,
      heightCells: 37,
      clearWidthM: +(24 * VS).toFixed(4),
      clearHeightM: +(37 * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - WT * 2) * VS).toFixed(4),
    +((MAIN_D - C - WT * 2) * VS).toFixed(4),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'east_l_oak_shop_stair_1f_to_2f',
      fromRoom: 'ground_shop_sales_hall_1f',
      toRoom: 'second_merchant_quarters_2f',
      clearWidthM: +(18 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  hearth: HEARTH_FACILITY,
  smokeFlue: Object.freeze({
    id: 'north_shop_hearth_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toLocalX(61), y: toLocalY(8), z: toLocalZ(17) }),
    outlet: Object.freeze({ x: toLocalX(61), y: toLocalY(FLUE.topY), z: toLocalZ(17) }),
  }),
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_shop_sales_hall_1f',
      name: '一层青石百货营业正厅与转角橱窗翼厅',
      floor: 1,
      floorY: FLOOR1_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + WT), y: FLOOR1_M, z: toLocalZ(C + WT) }),
        max: Object.freeze({ x: toLocalX(B - WT), y: FLOOR2_M, z: toLocalZ(WING_D - WT) }),
      }),
    }),
    Object.freeze({
      id: 'second_merchant_quarters_2f',
      name: '二层掌柜账房与西翼干货储备仓',
      floor: 2,
      floorY: FLOOR2_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + WT), y: FLOOR2_M, z: toLocalZ(C + WT) }),
        max: Object.freeze({ x: toLocalX(B - WT), y: toLocalY(PLATE), z: toLocalZ(WING_D - WT) }),
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'shop_oak_front_door',
    node: FRONT_DOOR_NODE,
    kind: 'hinged_door',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(123), toLocalY(4), toLocalZ(MAIN_D - 3)]),
    minAngleRad: 0,
    maxAngleRad: 1.55,
    speedRadPerSec: 1.8,
  }),
  Object.freeze({
    id: 'shop_balance_signboard',
    node: SIGNBOARD_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(WING_X1 + 8), toLocalY(49), toLocalZ(WING_D - 3)]),
    amplitudeRad: 0.14,
    speedRadPerSec: 1.6,
  }),
  Object.freeze({
    id: 'shop_roof_vane',
    node: ROOF_VANE_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(WING_MID_X), toLocalY(RIDGE_Y + 4), toLocalZ(MAIN_MID_Z)]),
    speedRadPerSec: 0.4,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'bridgehead_stone_general_shop',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({
    kind: 'general_shop_inventory',
    slots: 24,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_main_corner_shop_door',
      kind: 'portal',
      position: Object.freeze({ x: toLocalX(137), y: FLOOR1_M, z: toLocalZ(MAIN_D) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(137), y: FLOOR1_M, z: toLocalZ(MAIN_D + 13) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(137), y: FLOOR1_M, z: toLocalZ(MAIN_D) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(137), y: FLOOR1_M, z: toLocalZ(MAIN_D - 10) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_balance_signboard',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(WING_X1 + 8), y: FLOOR1_M, z: toLocalZ(WING_D) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(WING_X1 + 8), y: FLOOR1_M, z: toLocalZ(WING_D + 8) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(WING_X1 + 8), y: FLOOR1_M, z: toLocalZ(WING_D) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(WING_X1 + 8), y: FLOOR1_M, z: toLocalZ(WING_D + 8) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_shop_sales_counter',
      kind: 'counter',
      position: Object.freeze({ x: toLocalX(108), y: FLOOR1_M, z: toLocalZ(69) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(118), y: FLOOR1_M, z: toLocalZ(74) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(108), y: FLOOR1_M, z: toLocalZ(69) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(120), y: FLOOR1_M, z: toLocalZ(77) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_ground_shelf_storage',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(41), y: FLOOR1_M, z: toLocalZ(69) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(51), y: FLOOR1_M, z: toLocalZ(69) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(41), y: FLOOR1_M, z: toLocalZ(69) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(54), y: FLOOR1_M, z: toLocalZ(74) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_upper_wing_storeroom',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(61), y: FLOOR2_M, z: toLocalZ(120) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(61), y: FLOOR2_M, z: toLocalZ(108) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(61), y: FLOOR2_M, z: toLocalZ(120) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(61), y: FLOOR2_M, z: toLocalZ(105) }) }),
      facingDeg: 180,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'main_corner_shop_portal',
      kind: 'door',
      node: FRONT_DOOR_NODE,
      socket: 'sock_main_corner_shop_door',
      at: Object.freeze([toLocalX(137), toLocalY(FLOOR1 + 19), toLocalZ(MAIN_D)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'balance_signboard_lantern',
      kind: 'control',
      node: SIGNBOARD_NODE,
      socket: 'sock_balance_signboard',
      at: Object.freeze([toLocalX(WING_X1 + 8), toLocalY(44), toLocalZ(WING_D - 3)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'shop_sales_counter',
      kind: 'counter',
      socket: 'sock_shop_sales_counter',
      at: Object.freeze([toLocalX(102), toLocalY(FLOOR1 + 15), toLocalZ(67)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'ground_shelf_storage',
      kind: 'storage',
      socket: 'sock_ground_shelf_storage',
      accepts: Object.freeze(['spice_jar', 'salt_pouch', 'candle_pack', 'rope_coil']),
      slots: 12,
      at: Object.freeze([toLocalX(33), toLocalY(FLOOR1 + 13), toLocalZ(69)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'upper_wing_storeroom',
      kind: 'storage',
      socket: 'sock_upper_wing_storeroom',
      accepts: Object.freeze(['trade_crate', 'linen_bolt', 'grain_sack', 'wine_cask']),
      slots: 12,
      at: Object.freeze([toLocalX(61), toLocalY(FLOOR2 + 10), toLocalZ(125)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

// Morningstar Dressed Bluestone, Half-Timber Cream Plaster, Slate Roof & Crimson Awning Palette
const PAL = Object.freeze({
  plinthDark: 0x474e57,
  bluestoneA: 0x626b75,
  bluestoneB: 0x76808a,
  quoinStone: 0x8f98a1,
  quoinKey: 0x9ca6b0,
  mossTint: 0x4d5d4b,
  cobbleA: 0x6b7178,
  cobbleB: 0x585e66,
  plasterCream: 0xe6decb,
  plasterShade: 0xd1c7b2,
  timberDark: 0x422d1e,
  timberMid: 0x63452d,
  plankOak: 0x87603e,
  slateMain: 0x3e4b59,
  slateAlt: 0x323d48,
  terracottaRidge: 0x994c36,
  shutterBlue: 0x35536b,
  awningRed: 0xa63333,
  awningCream: 0xefe8d8,
  ironDark: 0x2e3338,
  bronzeWarm: 0xc99c47,
  crateWood: 0x9c7448,
  saltBarrel: 0x785638,
  windowWarm: 0xffd078,
  lanternWarm: 0xffe094,
  hearthEmber: 0xff6b24,
});

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

// Surface craft paint functions (no large flat fills)
const plinthPaintBase = paint('ashlar', PAL.plinthDark, { courseH: 4, blockW: 9, variance: 0.08 });
const bluestonePaintBase = paint('ashlar', PAL.bluestoneA, { courseH: 5, blockW: 11, variance: 0.1 });
const bluestoneWarmBase = paint('ashlar', PAL.bluestoneB, { courseH: 5, blockW: 10, variance: 0.09 });
const quoinPaint = paint('ashlar', PAL.quoinStone, { courseH: 4, blockW: 8, variance: 0.07 });
const quoinKeyPaint = paint('ashlar', PAL.quoinKey, { courseH: 4, blockW: 6, variance: 0.06 });
const cobblePaintBase = paint('ashlar', PAL.cobbleA, { courseH: 4, blockW: 6, variance: 0.11 });
const plasterPaintBase = paint('plaster', PAL.plasterCream, { variance: 0.07 });
const plasterGableBase = paint('plaster', PAL.plasterShade, { variance: 0.07 });
const timberDarkPaint = paint('timber', PAL.timberDark, { variance: 0.08 });
const timberMidPaint = paint('timber', PAL.timberMid, { variance: 0.08 });
const timberEndPaint = paint('endgrain', PAL.timberDark, { variance: 0.09 });
const oakPlankPaint = paint('timber', PAL.plankOak, { variance: 0.08 });
const slateRoofPaint = paint('tile', PAL.slateMain, { variance: 0.1 });
const ridgeTilePaint = paint('tile', PAL.terracottaRidge, { variance: 0.08 });
const shutterBluePaint = paint('timber', PAL.shutterBlue, { variance: 0.07 });
const ironMetalPaint = paint('metal', PAL.ironDark, { variance: 0.07 });
const bronzeMetalPaint = paint('metal', PAL.bronzeWarm, { variance: 0.08 });
const crateWoodPaint = paint('timber', PAL.crateWood, { variance: 0.09 });
const barrelWoodPaint = paint('timber', PAL.saltBarrel, { variance: 0.09 });
const linenClothPaint = paint('silk', PAL.awningCream, { variance: 0.06 });

function bluestoneWallPaint(x, y, z) {
  const base = (((x >> 4) + (y >> 3) + (z >> 4)) & 1) === 0
    ? bluestonePaintBase(x, y, z)
    : bluestoneWarmBase(x, y, z);
  // Subtle dampness & mossy darkening near bridgehead ground plinth
  if (y <= FLOOR1 + 7) {
    const t = Math.max(0, 1 - (y - FLOOR1) / 8);
    const damp = shadeColorHex(base, 1 - 0.16 * t);
    if (y <= FLOOR1 + 4 && (((x * 13 + z * 7 + y * 5) & 15) < 3)) {
      return shadeColorHex(PAL.mossTint, 0.92 + ((x + z) & 3) * 0.04);
    }
    return damp;
  }
  // Subtle shadow under 2F timber jetty
  if (y >= FLOOR2 - 4) {
    return shadeColorHex(base, 0.9);
  }
  return base;
}

function plasterWallPaint(x, y, z) {
  const base = plasterPaintBase(x, y, z);
  // Under-eave shadow band beneath roof plate
  if (y >= PLATE - 7) {
    const t = (y - (PLATE - 7)) / 7;
    return shadeColorHex(base, 1 - 0.14 * t);
  }
  return base;
}

function cobbleApronPaint(x, y, z) {
  const base = cobblePaintBase(x, y, z);
  return (((x >> 3) + (z >> 3)) & 1) === 0 ? base : shadeColorHex(base, 0.9);
}

function oakFloorPaint(x, y, z) {
  const base = oakPlankPaint(x, y, z);
  return ((z >> 2) & 1) === 0 ? base : shadeColorHex(base, 0.93);
}

function slateTilePaint(x, y, z) {
  const base = slateRoofPaint(x, y, z);
  return (((x >> 3) + (z >> 2)) & 1) === 0 ? base : shadeColorHex(base, 0.88);
}

/**
 * 1. Continuous Grounded Bluestone Bridgehead Plinth, Cobble Market Apron & Trade Crates.
 */
function buildFoundationAndApron(g) {
  // Continuous ground slab covering entire L-wing + inner-corner market apron (`gy = 0..3`, `bufMinY = 0`)
  g.box(A - 3, 0, C - 3, B + 3, 2, WING_D + 8, plinthPaintBase);
  g.box(A - 3, FLOOR1, C - 3, B + 3, FLOOR1, WING_D + 8, cobbleApronPaint);
  // Chamfered bluestone curb trim around market apron perimeter
  g.box(A - 3, FLOOR1, WING_D + 7, B + 3, FLOOR1, WING_D + 8, quoinPaint);
  g.box(B + 2, FLOOR1, C - 3, B + 3, FLOOR1, WING_D + 8, quoinPaint);
  g.box(A - 3, FLOOR1, C - 3, A - 2, FLOOR1, WING_D + 8, quoinPaint);

  // Wall-side trade crates & iron-hooped salt barrels in inner-corner cobble apron (clear of main door x = 123..151)
  g.box(164, 4, MAIN_D + 3, 177, 13, MAIN_D + 13, crateWoodPaint);
  g.box(164, 4, MAIN_D + 3, 177, 5, MAIN_D + 13, timberMidPaint);
  g.box(164, 12, MAIN_D + 3, 177, 13, MAIN_D + 13, timberMidPaint);
  g.box(166, 14, MAIN_D + 4, 174, 20, MAIN_D + 11, oakPlankPaint);
  g.box(180, 4, MAIN_D + 3, 189, 14, MAIN_D + 12, barrelWoodPaint);
  g.box(180, 6, MAIN_D + 3, 189, 7, MAIN_D + 12, ironMetalPaint, MAT_METAL);
  g.box(180, 11, MAIN_D + 3, 189, 12, MAIN_D + 12, ironMetalPaint, MAT_METAL);
  // Display crates & barrel beside West corner wing front
  g.box(28, 4, WING_D + 2, 41, 12, WING_D + 8, crateWoodPaint);
  g.box(28, 11, WING_D + 2, 41, 12, WING_D + 8, timberMidPaint);
  g.box(92, 4, WING_D + 2, 102, 12, WING_D + 8, barrelWoodPaint);
  g.box(92, 6, WING_D + 2, 102, 7, WING_D + 8, ironMetalPaint, MAT_METAL);
  g.box(92, 10, WING_D + 2, 102, 11, WING_D + 8, ironMetalPaint, MAT_METAL);
}

/**
 * 2. L-Wing Dressed Bluestone 1F + Jettied Half-Timber 2F Shell, Relief Pilasters, North Chimney & Roofs.
 */
function buildLWingShellAndRoof(g) {
  // --- 1F Dressed Bluestone Outer Walls (`y = FLOOR1 + 1..FLOOR2`, WT = 5 voxels thick) ---
  // North main wall (`z = C..C+4`, `x = A..B`)
  g.box(A, FLOOR1 + 1, C, B, FLOOR2, C + WT - 1, bluestoneWallPaint);
  // West full wall (`x = A..A+4`, `z = C..WING_D`)
  g.box(A, FLOOR1 + 1, C, A + WT - 1, FLOOR2, WING_D, bluestoneWallPaint);
  // East main wall (`x = B-4..B`, `z = C..MAIN_D`)
  g.box(B - WT + 1, FLOOR1 + 1, C, B, FLOOR2, MAIN_D, bluestoneWallPaint);
  // South wing front wall (`z = WING_D-4..WING_D`, `x = A..WING_X1`)
  g.box(A, FLOOR1 + 1, WING_D - WT + 1, WING_X1, FLOOR2, WING_D, bluestoneWallPaint);
  // Inner-corner East face of West wing (`x = WING_X1-4..WING_X1`, `z = MAIN_D..WING_D`)
  g.box(WING_X1 - WT + 1, FLOOR1 + 1, MAIN_D, WING_X1, FLOOR2, WING_D, bluestoneWallPaint);
  // South main wall in inner nook (`z = MAIN_D-4..MAIN_D`, `x = WING_X1..B`)
  g.box(WING_X1, FLOOR1 + 1, MAIN_D - WT + 1, B, FLOOR2, MAIN_D, bluestoneWallPaint);

  // Moulded bluestone base water-table plinth along 1F exterior walls
  g.box(A - 1, FLOOR1 + 1, C - 1, B + 1, FLOOR1 + 4, C, plinthPaintBase);
  g.box(A - 1, FLOOR1 + 1, C - 1, A, FLOOR1 + 4, WING_D + 1, plinthPaintBase);
  g.box(B, FLOOR1 + 1, C - 1, B + 1, FLOOR1 + 4, MAIN_D + 1, plinthPaintBase);
  g.box(A - 1, FLOOR1 + 1, WING_D, WING_X1 + 1, FLOOR1 + 4, WING_D + 1, plinthPaintBase);
  g.box(WING_X1, FLOOR1 + 1, MAIN_D, WING_X1 + 1, FLOOR1 + 4, WING_D + 1, plinthPaintBase);
  g.box(WING_X1, FLOOR1 + 1, MAIN_D, B + 1, FLOOR1 + 4, MAIN_D + 1, plinthPaintBase);

  // Corner alternating dressed stone quoins
  const corners = [
    [A - 1, C - 1, A + 4, C + 4],
    [B - 4, C - 1, B + 1, C + 4],
    [A - 1, WING_D - 4, A + 4, WING_D + 1],
    [WING_X1 - 4, WING_D - 4, WING_X1 + 1, WING_D + 1],
    [B - 4, MAIN_D - 4, B + 1, MAIN_D + 1],
  ];
  for (const [x0, z0, x1, z1] of corners) {
    for (let y = FLOOR1 + 2; y <= FLOOR2 - 3; y += 10) {
      g.box(x0, y, z0, x1, y + 4, z1, quoinPaint);
    }
  }

  // ArchitecturalRelief 1F Stepped Pilasters on primary storefront facades
  const frontWingStamp = wallFrame(g, 'front', WING_D);
  steppedPier(frontWingStamp, { center: WING_MID_X, base: FLOOR1 + 1, spring: FLOOR2 - 3, half: 2, stone: bluestoneWarmBase, trim: quoinPaint });
  const frontMainStamp = wallFrame(g, 'front', MAIN_D);
  steppedPier(frontMainStamp, { center: B - 3, base: FLOOR1 + 1, spring: FLOOR2 - 3, half: 2, stone: bluestoneWarmBase, trim: quoinPaint });
  const rightEastStamp = wallFrame(g, 'right', B);
  steppedPier(rightEastStamp, { center: C + 4, base: FLOOR1 + 1, spring: FLOOR2 - 3, half: 2, stone: bluestoneWarmBase, trim: quoinPaint });
  steppedPier(rightEastStamp, { center: MAIN_D - 4, base: FLOOR1 + 1, spring: FLOOR2 - 3, half: 2, stone: bluestoneWarmBase, trim: quoinPaint });
  const leftWestStamp = wallFrame(g, 'left', A);
  steppedPier(leftWestStamp, { center: MAIN_D, base: FLOOR1 + 1, spring: FLOOR2 - 3, half: 2, stone: bluestoneWarmBase, trim: quoinPaint });

  // --- 2F Jettied Cream-Plaster & Dark-Oak Half-Timber Walls (`y = FLOOR2 + 1..PLATE`) ---
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + WT - 1, plasterWallPaint);
  g.box(A, FLOOR2 + 1, C, A + WT - 1, PLATE, WING_D, plasterWallPaint);
  g.box(B - WT + 1, FLOOR2 + 1, C, B, PLATE, MAIN_D, plasterWallPaint);
  g.box(A, FLOOR2 + 1, WING_D - WT + 1, WING_X1, PLATE, WING_D, plasterWallPaint);
  g.box(WING_X1 - WT + 1, FLOOR2 + 1, MAIN_D, WING_X1, PLATE, WING_D, plasterWallPaint);
  g.box(WING_X1, FLOOR2 + 1, MAIN_D - WT + 1, B, PLATE, MAIN_D, plasterWallPaint);

  // Dark-oak jettied timber belt courses at 2F floor & roof eaves
  for (const by of [FLOOR2 - 2, PLATE - 3]) {
    g.box(A - 2, by, C - 2, B + 2, by + 3, C + 1, timberDarkPaint);
    g.box(A - 2, by, C - 2, A + 1, by + 3, WING_D + 2, timberDarkPaint);
    g.box(B - 1, by, C - 2, B + 2, by + 3, MAIN_D + 2, timberDarkPaint);
    g.box(A - 2, by, WING_D - 1, WING_X1 + 2, by + 3, WING_D + 2, timberDarkPaint);
    g.box(WING_X1 - 1, by, MAIN_D - 1, WING_X1 + 2, by + 3, WING_D + 2, timberDarkPaint);
    g.box(WING_X1 - 1, by, MAIN_D - 1, B + 2, by + 3, MAIN_D + 2, timberDarkPaint);
  }
  // Carved timber jetty corbel brackets beneath 2F belt course
  for (let kx = A + 10; kx <= WING_X1 - 10; kx += 16) {
    g.box(kx, FLOOR2 - 6, WING_D, kx + 2, FLOOR2 - 3, WING_D + 2, timberEndPaint);
  }
  for (let kx = WING_X1 + 10; kx <= B - 10; kx += 18) {
    g.box(kx, FLOOR2 - 6, MAIN_D, kx + 2, FLOOR2 - 3, MAIN_D + 2, timberEndPaint);
  }
  for (let kx = A + 12; kx <= B - 12; kx += 20) {
    g.box(kx, FLOOR2 - 6, C - 2, kx + 2, FLOOR2 - 3, C, timberEndPaint);
  }

  // Half-timber vertical studs & mid-rail on 2F exterior walls
  for (let tx = A + 20; tx <= B - 20; tx += 20) {
    g.box(tx, FLOOR2 + 1, C - 1, tx + 2, PLATE, C + 1, timberDarkPaint);
    if (tx >= WING_X1 + 10) {
      g.box(tx, FLOOR2 + 1, MAIN_D - 1, tx + 2, PLATE, MAIN_D + 1, timberDarkPaint);
    } else {
      g.box(tx, FLOOR2 + 1, WING_D - 1, tx + 2, PLATE, WING_D + 1, timberDarkPaint);
    }
  }
  for (let tz = C + 20; tz <= MAIN_D - 20; tz += 20) {
    g.box(A - 1, FLOOR2 + 1, tz, A + 1, PLATE, tz + 2, timberDarkPaint);
    g.box(B - 1, FLOOR2 + 1, tz, B + 1, PLATE, tz + 2, timberDarkPaint);
  }
  // Exposed timber corner posts on 2F
  for (const [cx, cz] of [[A - 1, C - 1], [B - 1, C - 1], [A - 1, WING_D - 1], [WING_X1 - 1, WING_D - 1], [B - 1, MAIN_D - 1]]) {
    g.box(cx, FLOOR2 + 1, cz, cx + 2, PLATE, cz + 2, timberDarkPaint);
  }

  // North Projecting Stone Hearth & Hollow-Flue Chimney (`x = 54..69`, `z = 14..23`)
  g.box(54, 0, 14, 69, 56, 23, bluestoneWallPaint);
  g.box(55, 57, 14, 68, CHIMNEY_TOP, 22, bluestoneWallPaint);
  g.box(54, CHIMNEY_TOP - 3, 13, 69, CHIMNEY_TOP, 23, quoinPaint);
  g.box(53, CHIMNEY_TOP - 1, 13, 70, CHIMNEY_TOP, 23, quoinKeyPaint);
  g.clearBox(56, 4, 17, 67, 24, 27);
  g.clearBox(FLUE.x0, 15, FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
  g.box(55, 25, 20, 68, 29, 28, timberDarkPaint);
  g.box(57, 4, 18, 65, 8, 22, timberDarkPaint);
  g.box(59, 8, 18, 64, 10, 20, PAL.hearthEmber, MAT_LAMP);

  // --- Intersecting Steep Slate Gable Roofs ---
  const ov = 4;
  // 1. Main East-West block gable roof (ridge along X at z = MAIN_MID_Z = 64)
  for (let y = PLATE + 1; y <= RIDGE_Y; y++) {
    const t = (y - PLATE) / (RIDGE_Y - PLATE);
    const halfSpan = Math.max(0, Math.round((MAIN_MID_Z - C) * (1 - t)));
    const z0 = MAIN_MID_Z - halfSpan;
    const z1 = MAIN_MID_Z + halfSpan;
    if (z0 <= z1) {
      g.box(A, y, z0, A + WT - 1, y, z1, plasterGableBase);
      g.box(B - WT + 1, y, z0, B, y, z1, plasterGableBase);
    }
  }
  // Half-timber king-post accents on East & West gables
  g.box(A - 1, PLATE + 1, MAIN_MID_Z - 1, A + 1, RIDGE_Y - 2, MAIN_MID_Z + 1, timberDarkPaint);
  g.box(B - 1, PLATE + 1, MAIN_MID_Z - 1, B + 1, RIDGE_Y - 2, MAIN_MID_Z + 1, timberDarkPaint);

  const maxHalfZ = MAIN_MID_Z - C + ov;
  for (let dz = 0; dz <= maxHalfZ; dz++) {
    const frac = dz / (MAIN_MID_Z - C);
    const yRoof = Math.round(RIDGE_Y - frac * (RIDGE_Y - PLATE));
    const yBot = Math.max(PLATE - 4, yRoof);
    const zN = MAIN_MID_Z - dz;
    const zS = MAIN_MID_Z + dz;
    if (zN >= C - ov) g.box(A - ov, yBot, zN, B + ov, yBot + 2, zN, slateTilePaint);
    if (zS <= MAIN_D + ov) g.box(A - ov, yBot, zS, B + ov, yBot + 2, zS, slateTilePaint);
  }
  // Exposed dark-oak endgrain rafter tails along North & South eaves
  for (let rx = A - 2; rx <= B + 2; rx += 12) {
    g.box(rx, PLATE - 5, C - ov, rx + 1, PLATE - 4, C - 1, timberEndPaint);
    if (rx >= WING_X1 + 2) {
      g.box(rx, PLATE - 5, MAIN_D + 1, rx + 1, PLATE - 4, MAIN_D + ov, timberEndPaint);
    }
  }
  g.box(A - ov, RIDGE_Y + 1, MAIN_MID_Z - 1, B + ov, RIDGE_Y + 3, MAIN_MID_Z + 1, ridgeTilePaint);

  // 2. Projecting West Corner Wing intersecting gable roof (ridge along Z at x = WING_MID_X = 67)
  for (let y = PLATE + 1; y <= RIDGE_Y; y++) {
    const t = (y - PLATE) / (RIDGE_Y - PLATE);
    const halfSpan = Math.max(0, Math.round((WING_MID_X - A) * (1 - t)));
    const x0 = WING_MID_X - halfSpan;
    const x1 = WING_MID_X + halfSpan;
    if (x0 <= x1) {
      g.box(x0, y, WING_D - WT + 1, x1, y, WING_D, plasterGableBase);
    }
  }
  // Half-timber king-post accent on South wing gable
  g.box(WING_MID_X - 1, PLATE + 1, WING_D - 1, WING_MID_X + 1, RIDGE_Y - 2, WING_D + 1, timberDarkPaint);

  const maxHalfX = WING_MID_X - A + ov;
  for (let dx = 0; dx <= maxHalfX; dx++) {
    const frac = dx / (WING_MID_X - A);
    const yRoof = Math.round(RIDGE_Y - frac * (RIDGE_Y - PLATE));
    const yBot = Math.max(PLATE - 4, yRoof);
    const xW = WING_MID_X - dx;
    const xE = WING_MID_X + dx;
    if (xW >= A - ov) g.box(xW, yBot, MAIN_MID_Z, xW, yBot + 2, WING_D + ov, slateTilePaint);
    if (xE <= WING_X1 + ov) g.box(xE, yBot, MAIN_MID_Z, xE, yBot + 2, WING_D + ov, slateTilePaint);
  }
  // Exposed rafter tails along West wing East & West eaves
  for (let rz = MAIN_D + 4; rz <= WING_D + 2; rz += 12) {
    g.box(A - ov, PLATE - 5, rz, A - 1, PLATE - 4, rz + 1, timberEndPaint);
    g.box(WING_X1 + 1, PLATE - 5, rz, WING_X1 + ov, PLATE - 4, rz + 1, timberEndPaint);
  }
  g.box(WING_MID_X - 1, RIDGE_Y + 1, MAIN_MID_Z, WING_MID_X + 1, RIDGE_Y + 3, WING_D + ov, ridgeTilePaint);

  // Re-clear North chimney flue cleanly through roof slope
  g.clearBox(FLUE.x0, 15, FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
}

/**
 * 3. True Portals (`g.clearBox` + `ArchitecturalRelief`), L-Wing 2F Floor & Continuous 1:2 Oak Staircase.
 */
function buildFloorsPortalsAndStair(g) {
  // South Inner-Corner Main Shop Portal (`x = 123..151`, `y = 4..42`, 1.8125m x 2.4375m, zero glass)
  const frontMainStamp = wallFrame(g, 'front', MAIN_D);
  steppedPier(frontMainStamp, { center: 120, base: FLOOR1 + 1, spring: 34, half: 2, stone: quoinPaint, trim: quoinKeyPaint });
  steppedPier(frontMainStamp, { center: 154, base: FLOOR1 + 1, spring: 34, half: 2, stone: quoinPaint, trim: quoinKeyPaint });
  archRing(frontMainStamp, {
    center: 137,
    spring: 34,
    radius: 15,
    thickness: 3,
    depth: 3,
    stone: quoinPaint,
    joint: plinthPaintBase,
    key: quoinKeyPaint,
  });
  g.clearBox(123, FLOOR1 + 1, MAIN_D - 5, 151, 42, MAIN_D + 5);

  // North Rear Alley Loading Door (`x = 87..110`, `y = 4..40`, 1.50m x 2.3125m, zero glass)
  const rearNorthStamp = wallFrame(g, 'rear', C);
  steppedPier(rearNorthStamp, { center: 84, base: FLOOR1 + 1, spring: 34, half: 2, stone: quoinPaint, trim: quoinKeyPaint });
  steppedPier(rearNorthStamp, { center: 113, base: FLOOR1 + 1, spring: 34, half: 2, stone: quoinPaint, trim: quoinKeyPaint });
  archRing(rearNorthStamp, {
    center: 99,
    spring: 34,
    radius: 12,
    thickness: 2,
    depth: 2,
    stone: quoinPaint,
    joint: plinthPaintBase,
    key: quoinKeyPaint,
  });
  g.clearBox(87, FLOOR1 + 1, C - 5, 110, 40, C + 5);

  // 2F Floor Slab covering both main block & West corner wing (`gy = 50..52`, `floor2Top = 52`)
  g.box(A + WT, FLOOR2 - 2, C + WT, B - WT, FLOOR2, MAIN_D - WT, oakFloorPaint);
  g.box(A + WT, FLOOR2 - 2, MAIN_D - WT, WING_X1 - WT, FLOOR2, WING_D - WT, oakFloorPaint);

  // --- Continuous 1:2 Walkable L-Shaped Oak Staircase (`1F y = 3 -> 2F y = 52`) ---
  // Carve 2F stairwell opening flush with East/North walls (`x = 192`, `z = 25`) & top step (`x = 125..126`)
  g.clearBox(174, FLOOR2 - 4, 25, 192, FLOOR2 + 42, 93);
  g.clearBox(127, FLOOR2 - 4, 25, 175, FLOOR2 + 42, 44);

  // Flight 1A: climbing North along East interior wall (`x = 175..192`, 18 voxels = 1.125m wide)
  // 24 steps (2-voxel tread, 1-voxel rise): topY = 4..27, z = 92 down to z = 45
  for (let i = 0; i < 24; i++) {
    const topY = 4 + i;
    const z1 = 92 - i * 2;
    const z0 = z1 - 1;
    g.box(175, Math.max(4, topY - 2), z0, 192, topY, z1, oakPlankPaint);
  }
  g.box(175, 4, 45, 176, 25, 92, timberDarkPaint);
  g.box(191, 4, 45, 192, 25, 92, timberDarkPaint);

  // Mid-landing at NE corner (`x = 175..192`, `z = 25..44`, `topY = 27`)
  g.box(175, 25, 25, 192, 27, 44, oakFloorPaint);
  g.box(175, 4, 25, 177, 26, 27, timberDarkPaint);
  g.box(175, 4, 42, 177, 26, 44, timberDarkPaint);
  g.box(190, 4, 25, 192, 26, 27, timberDarkPaint);

  // Flight 1B: turning West along North interior wall (`z = 25..44`, 20 voxels = 1.25m wide)
  // 25 steps (2-voxel tread, 1-voxel rise): topY = 28..52, x = 174 down to x = 125 (flush with 2F slab `x = 28..124`)
  for (let j = 0; j < 25; j++) {
    const topY = 28 + j;
    const x1 = 174 - j * 2;
    const x0 = x1 - 1;
    g.box(x0, Math.max(4, topY - 2), 25, x1, topY, 44, oakPlankPaint);
  }
  g.box(149, 4, 25, 151, 38, 27, timberDarkPaint);
  g.box(149, 4, 42, 151, 38, 44, timberDarkPaint);
  g.box(125, 4, 25, 127, 50, 27, timberDarkPaint);
  g.box(125, 4, 42, 127, 50, 44, timberDarkPaint);

  // 2F stairwell oak guardrail (leaving top exit `x = 28..124, z = 25..44` unobstructed)
  g.box(173, FLOOR2 + 1, 45, 174, FLOOR2 + 13, 93, timberMidPaint);
  g.box(127, FLOOR2 + 1, 45, 173, FLOOR2 + 13, 46, timberMidPaint);
  g.box(173, FLOOR2 + 13, 45, 174, FLOOR2 + 14, 93, timberDarkPaint);
  g.box(127, FLOOR2 + 13, 45, 173, FLOOR2 + 14, 46, timberDarkPaint);
}

/**
 * 4. Shop Counter, Goods Shelves, Nocturnal Display Windows, Striped Awnings & Kinetic Submeshes.
 */
function buildShopFurnishingsAndWindows(g, panesRaw, clothRaw) {
  // 1F Oak Sales Counter (`x = 87..108`, `z = 56..74`) & Brass Display Scales
  g.box(87, 4, 56, 108, 17, 74, timberDarkPaint);
  g.box(86, 17, 55, 109, 18, 75, oakPlankPaint);
  g.box(96, 19, 63, 99, 24, 65, bronzeMetalPaint, MAT_METAL);

  // 1F West Wall Goods Shelving (`x = 28..36`, `z = 46..92`)
  g.box(28, 4, 46, 36, 28, 92, timberMidPaint);
  g.box(29, 12, 48, 37, 13, 90, oakPlankPaint);
  g.box(29, 20, 48, 37, 21, 90, oakPlankPaint);

  // 2F West Wing Storeroom Crates & Linen Bolts (`x = 41..82`, `z = 117..133`)
  g.box(41, FLOOR2 + 1, 118, 59, FLOOR2 + 13, 133, crateWoodPaint);
  g.box(64, FLOOR2 + 1, 120, 82, FLOOR2 + 10, 133, linenClothPaint);
  // 2F Merchant Ledger Desk (`x = 74..100`, `z = 59..72`)
  g.box(74, FLOOR2 + 1, 59, 100, FLOOR2 + 13, 72, timberMidPaint);
  g.box(73, FLOOR2 + 13, 58, 101, FLOOR2 + 14, 73, oakPlankPaint);

  // Nocturnal Warm Forged-Iron Wall Lanterns (anchored into solid walls clear of windows)
  for (const [lx, ly, lz] of [
    [118, 28, MAIN_D + 2],
    [156, 28, MAIN_D + 2],
    [WING_X1 + 2, 28, WING_D - 10],
    [67, 28, WING_D + 2],
    [113, FLOOR2 + 23, MAIN_D - 5],
  ]) {
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 3, lz + 1, ironMetalPaint, MAT_METAL);
    g.box(lx, ly, lz, lx, ly + 1, lz, PAL.lanternWarm, MAT_LAMP);
  }

  // Corner-mounted forged-iron signboard bracket embedded in West Wing SE corner (`x = WING_X1..WING_X1 + 12`)
  g.box(WING_X1 - 2, 49, WING_D - 4, WING_X1 + 12, 51, WING_D - 2, ironMetalPaint, MAT_METAL);
  g.box(WING_X1, 44, WING_D - 4, WING_X1 + 2, 49, WING_D - 2, ironMetalPaint, MAT_METAL);

  // Named Kinetic Submeshes baked cleanly as dedicated material buffers
  // 1. Open South Oak Shop Door leaf parked inside west jamb
  g.box(120, 4, MAIN_D - 18, 122, 41, MAIN_D - 4, oakPlankPaint, FRONT_DOOR_NODE);
  // 2. Hanging Forged-Iron & Bronze Balance-Scale Signboard suspended from corner bracket (`y = 38..49`)
  g.box(WING_X1 + 5, 38, WING_D - 4, WING_X1 + 10, 49, WING_D - 2, bronzeMetalPaint, SIGNBOARD_NODE);
  // 3. Bronze Weathervane atop intersecting gable roof crossing (`y = RIDGE_Y + 4..RIDGE_Y + 14`)
  g.box(WING_MID_X, RIDGE_Y + 4, MAIN_MID_Z, WING_MID_X + 1, RIDGE_Y + 14, MAIN_MID_Z + 1, bronzeMetalPaint, ROOF_VANE_NODE);
  g.box(WING_MID_X - 5, RIDGE_Y + 10, MAIN_MID_Z, WING_MID_X + 6, RIDGE_Y + 11, MAIN_MID_Z + 1, bronzeMetalPaint, ROOF_VANE_NODE);

  const addNSWin = (cx, y0, y1, zWall, sign, awningTint = 0, arched = false) => {
    const hw = 6;
    g.clearBox(cx - hw, y0, zWall - 4, cx + hw, y1, zWall + 4);
    // Projecting stone sill + dark timber lintel
    g.box(cx - hw - 2, y0 - 2, zWall - 3, cx + hw + 2, y0 - 1, zWall + 3, quoinPaint);
    g.box(cx - hw - 2, y1 + 1, zWall - 3, cx + hw + 2, y1 + 2, zWall + 3, timberDarkPaint);
    // Recessed window mullions (cross-bar inside frame)
    g.box(cx, y0, zWall, cx, y1, zWall, timberDarkPaint);
    g.box(cx - hw, Math.round((y0 + y1) * 0.5), zWall, cx + hw, Math.round((y0 + y1) * 0.5), zWall, timberDarkPaint);
    if (arched) {
      const face = sign > 0 ? 'front' : 'rear';
      const st = wallFrame(g, face, sign > 0 ? zWall + 2 : zWall - 2);
      archRing(st, {
        center: cx,
        spring: y1 - 2,
        radius: hw + 1,
        thickness: 2,
        depth: 2,
        stone: quoinPaint,
        joint: plinthPaintBase,
        key: quoinKeyPaint,
      });
    }
    const sz = sign > 0 ? zWall + 2 : zWall - 2;
    g.box(cx - hw - 4, y0, sz, cx - hw - 1, y1, sz, shutterBluePaint);
    g.box(cx + hw + 1, y0, sz, cx + hw + 4, y1, sz, shutterBluePaint);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY((y0 + y1) * 0.5), toLocalZ(zWall)]),
        size: Object.freeze([+((hw * 2) * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? 0 : Math.PI, 0]),
        tint: PAL.windowWarm,
        emissive: 0.52,
      })
    );
    if (awningTint) {
      g.box(cx - hw - 3, y1 + 2, zWall, cx + hw + 3, y1 + 3, zWall + 4, ironMetalPaint, MAT_METAL);
      clothRaw.push(
        Object.freeze({
          position: Object.freeze([toLocalX(cx), toLocalY(y1 + 2.5), toLocalZ(zWall + 3.6)]),
          size: Object.freeze([+(18 * VS).toFixed(4), 0.58]),
          rotation: Object.freeze([-0.42, 0, 0]),
          pin: 'top',
          tint: awningTint,
          amplitude: 0.06,
          frequency: 1.8,
          phase: 0.7,
        })
      );
    }
  };

  const addEWWin = (xWall, y0, y1, cz, sign, awningTint = 0) => {
    const hw = 6;
    g.clearBox(xWall - 4, y0, cz - hw, xWall + 4, y1, cz + hw);
    g.box(xWall - 3, y0 - 2, cz - hw - 2, xWall + 3, y0 - 1, cz + hw + 2, quoinPaint);
    g.box(xWall - 3, y1 + 1, cz - hw - 2, xWall + 3, y1 + 2, cz + hw + 2, timberDarkPaint);
    g.box(xWall, y0, cz, xWall, y1, cz, timberDarkPaint);
    g.box(xWall, Math.round((y0 + y1) * 0.5), cz - hw, xWall, Math.round((y0 + y1) * 0.5), cz + hw, timberDarkPaint);
    const sx = sign > 0 ? xWall + 2 : xWall - 2;
    g.box(sx, y0, cz - hw - 4, sx, y1, cz - hw - 1, shutterBluePaint);
    g.box(sx, y0, cz + hw + 1, sx, y1, cz + hw + 4, shutterBluePaint);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(xWall), toLocalY((y0 + y1) * 0.5), toLocalZ(cz)]),
        size: Object.freeze([+((hw * 2) * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        tint: PAL.windowWarm,
        emissive: 0.48,
      })
    );
    if (awningTint) {
      g.box(xWall, y1 + 2, cz - hw - 3, xWall + sign * 4, y1 + 3, cz + hw + 3, ironMetalPaint, MAT_METAL);
      clothRaw.push(
        Object.freeze({
          position: Object.freeze([toLocalX(xWall + sign * 3.6), toLocalY(y1 + 2.5), toLocalZ(cz)]),
          size: Object.freeze([+(18 * VS).toFixed(4), 0.58]),
          rotation: Object.freeze([0, sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, -0.42]),
          pin: 'top',
          tint: awningTint,
          amplitude: 0.06,
          frequency: 1.9,
          phase: 1.4,
        })
      );
    }
  };

  // 1F Storefront Display Windows with Red-and-Cream Striped Awnings & arched hoods
  addNSWin(48, 18, 36, WING_D - 2, 1, PAL.awningRed, true);
  addNSWin(86, 18, 36, WING_D - 2, 1, PAL.awningCream, true);
  addNSWin(174, 18, 36, MAIN_D - 2, 1, PAL.awningRed, true);
  addEWWin(WING_X1 - 2, 18, 36, 124, 1, PAL.awningCream);

  // 2F Shuttered Casement Windows
  addNSWin(67, 69, 85, WING_D - 2, 1, 0);
  addNSWin(137, 69, 85, MAIN_D - 2, 1, 0);
  addNSWin(174, 69, 85, MAIN_D - 2, 1, 0);
  // North 1F & 2F windows (clear of hearth x = 54..69 and rear door x = 87..110)
  addNSWin(146, 20, 36, C + 2, -1, 0);
  addNSWin(97, 69, 85, C + 2, -1, 0);
  addNSWin(146, 69, 85, C + 2, -1, 0);
  // East 1F & 2F windows
  addEWWin(B - 2, 20, 36, 64, 1, 0);
  addEWWin(B - 2, 69, 85, 64, 1, 0);
  // West 2F windows
  addEWWin(A + 2, 69, 85, 61, -1, 0);
  addEWWin(A + 2, 69, 85, 120, -1, 0);

  // Two Morningstar Guild Trade Banners hung from grounded 2F front brackets
  for (const [bx, tint, phase] of [[44, PAL.awningRed, 2.2], [90, PAL.awningCream, 3.1]]) {
    g.box(bx - 2, FLOOR2 + 15, WING_D - 1, bx + 2, FLOOR2 + 17, WING_D + 4, ironMetalPaint, MAT_METAL);
    clothRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(bx), toLocalY(FLOOR2 + 16), toLocalZ(WING_D + 4.1)]),
        size: Object.freeze([0.44, 1.16]),
        rotation: Object.freeze([0, 0, 0]),
        pin: 'top',
        tint,
        amplitude: 0.1,
        frequency: 2.0,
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
  const targets = new Set([FRONT_DOOR_NODE, SIGNBOARD_NODE, ROOF_VANE_NODE]);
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
  let resolvedId = id;
  let resolvedCtx = ctx;
  if (typeof id === 'object' && id !== null) {
    resolvedCtx = id;
    resolvedId = entryId;
  }
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const panesRaw = [];
  const clothRaw = [];

  buildFoundationAndApron(g);
  buildLWingShellAndRoof(g);
  buildFloorsPortalsAndStair(g);
  buildShopFurnishingsAndWindows(g, panesRaw, clothRaw);

  resolvedCtx.inspectGrid?.(g, 'root');

  const effectiveCtx = { ...resolvedCtx, lodLevel: resolvedCtx.lodLevel ?? resolvedCtx.lod ?? 0 };
  const handle = finish(resolvedId, g, effectiveCtx, {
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
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.5,9.75,8.625],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.6,"hz":3.45,"floorY":0,"ceiling":8.2875}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
