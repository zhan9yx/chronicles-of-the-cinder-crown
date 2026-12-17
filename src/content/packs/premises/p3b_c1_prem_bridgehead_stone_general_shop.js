/**
 * @file src/content/packs/premises/p3b_c1_prem_bridgehead_stone_general_shop.js
 * Phase 3 Wave P3B19 Seat 1 Dedicated Architecture Module:
 * `c1_prem_bridgehead_stone_general_shop` (Bridgehead Stone General Shop / 桥头青石临街百货铺)
 *
 * Morningstar Bridgehead L-Wing Corner Bluestone & Half-Timber General Shop:
 *  1. Preserves the dressed bluestone L-wing ground shop with alternating corner quoins,
 *     recessed cross-mullion storefront display windows, cobble corner market apron with
 *     trade crates and salt barrels, jettied half-timbered 2F merchant quarters and wing
 *     storeroom, intersecting steep slate gable roofs with terracotta ridge and hollow-flue
 *     north stone chimney, red-and-cream striped storefront awnings, and forged-iron
 *     balance-scale hanging signboard.
 *  2. Fixes `levels_disconnected`: carves unobstructed South inner-corner shop portal and
 *     North rear alley loading door via `g.clearBox` (zero glass in passage), and builds a
 *     continuous 1:2 walkable two-flight L-shaped solid oak staircase with flush stairwell
 *     top edge linking 1F Sales Hall (`+0.16m`) to 2F Merchant Quarters & Storeroom
 *     (`+3.28m`) with >= 2.0m headroom throughout.
 *  3. Nocturnal warm storefront window glow, signboard and wall lanterns (`emissive_lamp`),
 *     14 shuttered and display `glassPanes`, 6 striped awnings and trade banners
 *     (`clothParts`, strict `pin: 'top'`), 3 named submesh `kineticParts`, `storageProfile`
 *     (`kind` + exact `slots` sum = 24), and full top-level static exports passing
 *     `readAtomicSpec(entry)` without invoking `build()`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_prem_bridgehead_stone_general_shop';

const VS = 0.08;
const W = 168;
const H = 124;
const D = 128;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;
const toLocalX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toLocalY = (gy) => +(gy * VS).toFixed(4);
const toLocalZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

// L-wing corner footprint: Main block (x = 18..154, z = 16..84) + West corner wing (x = 18..86, z = 84..110)
const A = 18;
const B = 154;
const C = 16;
const MAIN_D = 84;
const WING_X1 = 86;
const WING_D = 110;
const MAIN_MID_Z = 50;
const WING_MID_X = 52;

const FLOOR1 = 2; // +0.16m ground sales hall floor
const FLOOR2 = 41; // +3.28m 2F merchant quarters & wing storeroom
const PLATE = 80; // +6.40m slate roof eaves plate
const RIDGE_Y = 106; // +8.48m intersecting gable roof ridge
const CHIMNEY_TOP = 120; // +9.60m north stone hearth chimney crown

// North hearth hollow vertical smoke flue
const FLUE = Object.freeze({ x0: 46, x1: 50, z0: 12, z1: 15, topY: CHIMNEY_TOP + 2 });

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
  mid: 107,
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
  positionMeters: Object.freeze([toLocalX(48), toLocalY(6), toLocalZ(18)]),
  flueExitMeters: Object.freeze([toLocalX(48), toLocalY(FLUE.topY), toLocalZ(14)]),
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
  doorClearWidthM: +(23 * VS).toFixed(4),
  doorClearHeightM: +(31 * VS).toFixed(4),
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
    width: +(23 * VS).toFixed(4),
    height: +(31 * VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: 107,
    cellY: FLOOR1,
    cellZ: MAIN_D,
    widthCells: 23,
    heightCells: 31,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'main_corner_shop_door',
      wall: 'south',
      cellX: 107,
      cellY: FLOOR1,
      cellZ: MAIN_D,
      widthCells: 23,
      heightCells: 31,
      clearWidthM: +(23 * VS).toFixed(4),
      clearHeightM: +(31 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'rear_alley_loading_door',
      wall: 'north',
      cellX: 77,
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
    +((MAIN_D - C - 8) * VS).toFixed(4),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'east_l_oak_shop_stair_1f_to_2f',
      fromRoom: 'ground_shop_sales_hall_1f',
      toRoom: 'second_merchant_quarters_2f',
      clearWidthM: +(14 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  hearth: HEARTH_FACILITY,
  smokeFlue: Object.freeze({
    id: 'north_shop_hearth_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toLocalX(48), y: toLocalY(6), z: toLocalZ(14) }),
    outlet: Object.freeze({ x: toLocalX(48), y: toLocalY(FLUE.topY), z: toLocalZ(14) }),
  }),
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_shop_sales_hall_1f',
      name: '一层青石百货营业正厅与转角橱窗翼厅',
      floor: 1,
      floorY: FLOOR1_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: FLOOR1_M, z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: FLOOR2_M, z: toLocalZ(WING_D - 4) }),
      }),
    }),
    Object.freeze({
      id: 'second_merchant_quarters_2f',
      name: '二层掌柜账房与西翼干货储备仓',
      floor: 2,
      floorY: FLOOR2_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: FLOOR2_M, z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: toLocalY(PLATE), z: toLocalZ(WING_D - 4) }),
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
    pivot: Object.freeze([toLocalX(96), toLocalY(3), toLocalZ(MAIN_D - 2)]),
    minAngleRad: 0,
    maxAngleRad: 1.55,
    speedRadPerSec: 1.8,
  }),
  Object.freeze({
    id: 'shop_balance_signboard',
    node: SIGNBOARD_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(WING_X1 + 6), toLocalY(38), toLocalZ(WING_D - 2)]),
    amplitudeRad: 0.14,
    speedRadPerSec: 1.6,
  }),
  Object.freeze({
    id: 'shop_roof_vane',
    node: ROOF_VANE_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(WING_MID_X), toLocalY(RIDGE_Y + 3), toLocalZ(MAIN_MID_Z)]),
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
      position: Object.freeze({ x: toLocalX(107), y: FLOOR1_M, z: toLocalZ(MAIN_D) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(107), y: FLOOR1_M, z: toLocalZ(MAIN_D + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(107), y: FLOOR1_M, z: toLocalZ(MAIN_D) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(107), y: FLOOR1_M, z: toLocalZ(MAIN_D - 8) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_balance_signboard',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(WING_X1 + 6), y: FLOOR1_M, z: toLocalZ(WING_D) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(WING_X1 + 6), y: FLOOR1_M, z: toLocalZ(WING_D + 6) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(WING_X1 + 6), y: FLOOR1_M, z: toLocalZ(WING_D) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(WING_X1 + 6), y: FLOOR1_M, z: toLocalZ(WING_D + 6) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_shop_sales_counter',
      kind: 'counter',
      position: Object.freeze({ x: toLocalX(84), y: FLOOR1_M, z: toLocalZ(54) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(92), y: FLOOR1_M, z: toLocalZ(58) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(84), y: FLOOR1_M, z: toLocalZ(54) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(94), y: FLOOR1_M, z: toLocalZ(60) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_ground_shelf_storage',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(32), y: FLOOR1_M, z: toLocalZ(54) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(40), y: FLOOR1_M, z: toLocalZ(54) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(32), y: FLOOR1_M, z: toLocalZ(54) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(42), y: FLOOR1_M, z: toLocalZ(58) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_upper_wing_storeroom',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(48), y: FLOOR2_M, z: toLocalZ(94) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(48), y: FLOOR2_M, z: toLocalZ(84) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(48), y: FLOOR2_M, z: toLocalZ(94) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(48), y: FLOOR2_M, z: toLocalZ(82) }) }),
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
      at: Object.freeze([toLocalX(107), toLocalY(FLOOR1 + 15), toLocalZ(MAIN_D)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'balance_signboard_lantern',
      kind: 'control',
      node: SIGNBOARD_NODE,
      socket: 'sock_balance_signboard',
      at: Object.freeze([toLocalX(WING_X1 + 6), toLocalY(34), toLocalZ(WING_D - 2)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'shop_sales_counter',
      kind: 'counter',
      socket: 'sock_shop_sales_counter',
      at: Object.freeze([toLocalX(80), toLocalY(FLOOR1 + 12), toLocalZ(52)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'ground_shelf_storage',
      kind: 'storage',
      socket: 'sock_ground_shelf_storage',
      accepts: Object.freeze(['spice_jar', 'salt_pouch', 'candle_pack', 'rope_coil']),
      slots: 12,
      at: Object.freeze([toLocalX(26), toLocalY(FLOOR1 + 10), toLocalZ(54)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'upper_wing_storeroom',
      kind: 'storage',
      socket: 'sock_upper_wing_storeroom',
      accepts: Object.freeze(['trade_crate', 'linen_bolt', 'grain_sack', 'wine_cask']),
      slots: 12,
      at: Object.freeze([toLocalX(48), toLocalY(FLOOR2 + 8), toLocalZ(98)]),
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

function bluestoneAshlar(x, y, z) {
  const h = ((x >> 3) + (y >> 2) + (z >> 3)) % 3;
  if (h === 0) return PAL.bluestoneA;
  if (h === 1) return PAL.bluestoneB;
  return PAL.quoinStone;
}

function slateRoof(x, _y, z) {
  return (((x >> 3) + (z >> 2)) & 1) === 0 ? PAL.slateMain : PAL.slateAlt;
}

function cobbleApron(x, _y, z) {
  return (((x >> 3) + (z >> 3)) & 1) === 0 ? PAL.cobbleA : PAL.cobbleB;
}

function oakPlank(_x, _y, z) {
  return ((z >> 2) & 1) === 0 ? PAL.plankOak : shadeColorHex(PAL.plankOak, 0.92);
}

/**
 * 1. Continuous Grounded Bluestone Bridgehead Plinth, Cobble Market Apron & Trade Crates.
 */
function buildFoundationAndApron(g) {
  // Continuous ground slab covering entire L-wing + inner-corner market apron (`gy = 0..2`, `bufMinY = 0`)
  g.box(A - 2, 0, C - 2, B + 2, 1, WING_D + 6, PAL.plinthDark);
  g.box(A - 2, 2, C - 2, B + 2, 2, WING_D + 6, cobbleApron);

  // Wall-side trade crates & salt barrels in inner-corner cobble apron (clear of main door x = 96..118)
  g.box(128, 3, MAIN_D + 2, 138, 10, MAIN_D + 10, PAL.crateWood);
  g.box(130, 11, MAIN_D + 3, 136, 16, MAIN_D + 9, PAL.plankOak);
  g.box(141, 3, MAIN_D + 2, 148, 11, MAIN_D + 9, PAL.saltBarrel);
  g.box(141, 5, MAIN_D + 2, 148, 5, MAIN_D + 9, PAL.ironDark, MAT_METAL);
  g.box(141, 9, MAIN_D + 2, 148, 9, MAIN_D + 9, PAL.ironDark, MAT_METAL);
  // Display crates beside West corner wing front
  g.box(22, 3, WING_D + 1, 32, 9, WING_D + 6, PAL.crateWood);
  g.box(72, 3, WING_D + 1, 80, 9, WING_D + 6, PAL.saltBarrel);
}

/**
 * 2. L-Wing Dressed Bluestone 1F + Jettied Half-Timber 2F Shell, North Chimney & Intersecting Roofs.
 */
function buildLWingShellAndRoof(g) {
  // --- 1F Dressed Bluestone Outer Walls (`y = 3..FLOOR2`, 4 voxels thick) ---
  // North main wall (`z = C..C+3`, `x = A..B`)
  g.box(A, 3, C, B, FLOOR2, C + 3, bluestoneAshlar);
  // West full wall (`x = A..A+3`, `z = C..WING_D`)
  g.box(A, 3, C, A + 3, FLOOR2, WING_D, bluestoneAshlar);
  // East main wall (`x = B-3..B`, `z = C..MAIN_D`)
  g.box(B - 3, 3, C, B, FLOOR2, MAIN_D, bluestoneAshlar);
  // South wing front wall (`z = WING_D-3..WING_D`, `x = A..WING_X1`)
  g.box(A, 3, WING_D - 3, WING_X1, FLOOR2, WING_D, bluestoneAshlar);
  // Inner-corner East face of West wing (`x = WING_X1-3..WING_X1`, `z = MAIN_D..WING_D`)
  g.box(WING_X1 - 3, 3, MAIN_D, WING_X1, FLOOR2, WING_D, bluestoneAshlar);
  // South main wall in inner nook (`z = MAIN_D-3..MAIN_D`, `x = WING_X1..B`)
  g.box(WING_X1, 3, MAIN_D - 3, B, FLOOR2, MAIN_D, bluestoneAshlar);

  // Corner alternating stone quoins
  const corners = [
    [A - 1, C - 1, A + 3, C + 3],
    [B - 3, C - 1, B + 1, C + 3],
    [A - 1, WING_D - 3, A + 3, WING_D + 1],
    [WING_X1 - 3, WING_D - 3, WING_X1 + 1, WING_D + 1],
    [B - 3, MAIN_D - 3, B + 1, MAIN_D + 1],
  ];
  for (const [x0, z0, x1, z1] of corners) {
    for (let y = 4; y <= FLOOR2 - 2; y += 8) {
      g.box(x0, y, z0, x1, y + 3, z1, PAL.quoinStone);
    }
  }

  // --- 2F Jettied Cream-Plaster & Dark-Oak Half-Timber Walls (`y = FLOOR2 + 1..PLATE`) ---
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + 3, PAL.plasterCream);
  g.box(A, FLOOR2 + 1, C, A + 3, PLATE, WING_D, PAL.plasterCream);
  g.box(B - 3, FLOOR2 + 1, C, B, PLATE, MAIN_D, PAL.plasterCream);
  g.box(A, FLOOR2 + 1, WING_D - 3, WING_X1, PLATE, WING_D, PAL.plasterCream);
  g.box(WING_X1 - 3, FLOOR2 + 1, MAIN_D, WING_X1, PLATE, WING_D, PAL.plasterCream);
  g.box(WING_X1, FLOOR2 + 1, MAIN_D - 3, B, PLATE, MAIN_D, PAL.plasterCream);

  // Dark-oak jettied timber belt courses at 2F & eaves
  for (const by of [FLOOR2 - 1, PLATE - 2]) {
    g.box(A - 2, by, C - 2, B + 2, by + 2, C + 1, PAL.timberDark);
    g.box(A - 2, by, C - 2, A + 1, by + 2, WING_D + 2, PAL.timberDark);
    g.box(B - 1, by, C - 2, B + 2, by + 2, MAIN_D + 2, PAL.timberDark);
    g.box(A - 2, by, WING_D - 1, WING_X1 + 2, by + 2, WING_D + 2, PAL.timberDark);
    g.box(WING_X1 - 1, by, MAIN_D - 1, WING_X1 + 2, by + 2, WING_D + 2, PAL.timberDark);
    g.box(WING_X1 - 1, by, MAIN_D - 1, B + 2, by + 2, MAIN_D + 2, PAL.timberDark);
  }
  // Half-timber vertical studs on 2F exterior walls
  for (let tx = A + 16; tx <= B - 16; tx += 16) {
    g.box(tx, FLOOR2 + 1, C - 1, tx + 2, PLATE, C + 1, PAL.timberDark);
    if (tx >= WING_X1 + 8) {
      g.box(tx, FLOOR2 + 1, MAIN_D - 1, tx + 2, PLATE, MAIN_D + 1, PAL.timberDark);
    } else {
      g.box(tx, FLOOR2 + 1, WING_D - 1, tx + 2, PLATE, WING_D + 1, PAL.timberDark);
    }
  }
  for (let tz = C + 16; tz <= MAIN_D - 16; tz += 16) {
    g.box(A - 1, FLOOR2 + 1, tz, A + 1, PLATE, tz + 2, PAL.timberDark);
    g.box(B - 1, FLOOR2 + 1, tz, B + 1, PLATE, tz + 2, PAL.timberDark);
  }

  // North Projecting Stone Hearth & Hollow-Flue Chimney (`x = 42..54`, `z = 11..18`)
  g.box(42, 0, 11, 54, 44, 18, bluestoneAshlar);
  g.box(43, 45, 11, 53, CHIMNEY_TOP, 17, bluestoneAshlar);
  g.box(42, CHIMNEY_TOP - 2, 10, 54, CHIMNEY_TOP, 18, PAL.quoinStone);
  g.clearBox(44, 3, 13, 52, 19, 21);
  g.clearBox(FLUE.x0, 12, FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
  g.box(43, 20, 16, 53, 23, 22, PAL.timberDark);
  g.box(45, 3, 14, 51, 6, 17, PAL.timberDark);
  g.box(46, 6, 14, 50, 8, 16, PAL.hearthEmber, MAT_LAMP);

  // --- Intersecting Steep Slate Gable Roofs ---
  // 1. Main East-West block gable roof (ridge along X at z = MAIN_MID_Z = 50)
  for (let y = PLATE + 1; y <= RIDGE_Y; y++) {
    const t = (y - PLATE) / (RIDGE_Y - PLATE);
    const halfSpan = Math.max(0, Math.round((MAIN_MID_Z - C) * (1 - t)));
    const z0 = MAIN_MID_Z - halfSpan;
    const z1 = MAIN_MID_Z + halfSpan;
    if (z0 <= z1) {
      g.box(A, y, z0, A + 3, y, z1, PAL.plasterShade);
      g.box(B - 3, y, z0, B, y, z1, PAL.plasterShade);
    }
  }
  const ov = 3;
  const maxHalfZ = MAIN_MID_Z - C + ov;
  for (let dz = 0; dz <= maxHalfZ; dz++) {
    const frac = dz / (MAIN_MID_Z - C);
    const yRoof = Math.round(RIDGE_Y - frac * (RIDGE_Y - PLATE));
    const yBot = Math.max(PLATE - 3, yRoof);
    const zN = MAIN_MID_Z - dz;
    const zS = MAIN_MID_Z + dz;
    if (zN >= C - ov) g.box(A - ov, yBot, zN, B + ov, yBot + 2, zN, slateRoof);
    if (zS <= MAIN_D + ov) g.box(A - ov, yBot, zS, B + ov, yBot + 2, zS, slateRoof);
  }
  g.box(A - ov, RIDGE_Y + 1, MAIN_MID_Z - 1, B + ov, RIDGE_Y + 3, MAIN_MID_Z + 1, PAL.terracottaRidge);

  // 2. Projecting West Corner Wing intersecting gable roof (ridge along Z at x = WING_MID_X = 52)
  for (let y = PLATE + 1; y <= RIDGE_Y; y++) {
    const t = (y - PLATE) / (RIDGE_Y - PLATE);
    const halfSpan = Math.max(0, Math.round((WING_MID_X - A) * (1 - t)));
    const x0 = WING_MID_X - halfSpan;
    const x1 = WING_MID_X + halfSpan;
    if (x0 <= x1) {
      g.box(x0, y, WING_D - 3, x1, y, WING_D, PAL.plasterShade);
    }
  }
  const maxHalfX = WING_MID_X - A + ov;
  for (let dx = 0; dx <= maxHalfX; dx++) {
    const frac = dx / (WING_MID_X - A);
    const yRoof = Math.round(RIDGE_Y - frac * (RIDGE_Y - PLATE));
    const yBot = Math.max(PLATE - 3, yRoof);
    const xW = WING_MID_X - dx;
    const xE = WING_MID_X + dx;
    if (xW >= A - ov) g.box(xW, yBot, MAIN_MID_Z, xW, yBot + 2, WING_D + ov, slateRoof);
    if (xE <= WING_X1 + ov) g.box(xE, yBot, MAIN_MID_Z, xE, yBot + 2, WING_D + ov, slateRoof);
  }
  g.box(WING_MID_X - 1, RIDGE_Y + 1, MAIN_MID_Z, WING_MID_X + 1, RIDGE_Y + 3, WING_D + ov, PAL.terracottaRidge);

  // Re-clear North chimney flue cleanly through roof slope
  g.clearBox(FLUE.x0, 12, FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
}

/**
 * 3. True Portals (`g.clearBox`), L-Wing 2F Floor & Continuous 1:2 Two-Flight Oak Staircase.
 */
function buildFloorsPortalsAndStair(g) {
  // Carve South Inner-Corner Main Shop Portal (`x = 96..118`, `y = 3..33`, 1.84m x 2.48m, zero glass)
  g.clearBox(96, 3, MAIN_D - 4, 118, 33, MAIN_D + 4);
  g.box(94, 34, MAIN_D - 3, 120, 36, MAIN_D + 2, PAL.quoinStone);
  g.box(94, 3, MAIN_D - 3, 95, 33, MAIN_D + 2, PAL.quoinStone);
  g.box(119, 3, MAIN_D - 3, 120, 33, MAIN_D + 2, PAL.quoinStone);

  // Carve North Rear Alley Loading Door (`x = 68..86`, `y = 3..31`, 1.52m x 2.32m, zero glass)
  g.clearBox(68, 3, C - 4, 86, 31, C + 4);
  g.box(66, 32, C - 1, 88, 34, C + 3, PAL.timberDark);
  g.box(66, 3, C - 1, 67, 31, C + 3, PAL.quoinStone);
  g.box(87, 3, C - 1, 88, 31, C + 3, PAL.quoinStone);

  // 2F Floor Slab covering both main block & West corner wing (`gy = 40..41`, `floor2Top = 41`)
  g.box(A + 4, FLOOR2 - 1, C + 4, B - 4, FLOOR2, MAIN_D - 4, oakPlank);
  g.box(A + 4, FLOOR2 - 1, MAIN_D - 4, WING_X1 - 4, FLOOR2, WING_D - 4, oakPlank);

  // --- Continuous 1:2 Walkable L-Shaped Oak Staircase (`1F y = 2 -> 2F y = 41`) ---
  // Carve 2F stairwell opening flush with East/North walls (`x = 150`, `z = 20`) & top step (`x = 97..98`)
  g.clearBox(136, FLOOR2 - 3, 20, 150, FLOOR2 + 34, 73);
  g.clearBox(99, FLOOR2 - 3, 20, 137, FLOOR2 + 34, 34);

  // Flight 1A: climbing North along East interior wall (`x = 137..150`, 14 voxels = 1.12m wide)
  // 19 steps (2-voxel tread, 1-voxel rise): topY = 3..21, z = 72 down to z = 35
  for (let i = 0; i < 19; i++) {
    const topY = 3 + i;
    const z1 = 72 - i * 2;
    const z0 = z1 - 1;
    g.box(137, Math.max(3, topY - 2), z0, 150, topY, z1, PAL.plankOak);
  }
  g.box(137, 3, 35, 138, 20, 72, PAL.timberDark);
  g.box(149, 3, 35, 150, 20, 72, PAL.timberDark);

  // Mid-landing at NE corner (`x = 137..150`, `z = 20..34`, `topY = 21`)
  g.box(137, 19, 20, 150, 21, 34, oakPlank);
  g.box(137, 3, 20, 139, 20, 22, PAL.timberDark);
  g.box(137, 3, 32, 139, 20, 34, PAL.timberDark);
  g.box(148, 3, 20, 150, 20, 22, PAL.timberDark);

  // Flight 1B: turning West along North interior wall (`z = 20..34`, 15 voxels = 1.20m wide)
  // 20 steps (2-voxel tread, 1-voxel rise): topY = 22..41, x = 136 down to x = 97 (flush with 2F slab `x = 22..96`)
  for (let j = 0; j < 20; j++) {
    const topY = 22 + j;
    const x1 = 136 - j * 2;
    const x0 = x1 - 1;
    g.box(x0, Math.max(3, topY - 2), 20, x1, topY, 34, PAL.plankOak);
  }
  g.box(116, 3, 20, 118, 30, 22, PAL.timberDark);
  g.box(116, 3, 32, 118, 30, 34, PAL.timberDark);
  g.box(97, 3, 20, 99, 40, 22, PAL.timberDark);
  g.box(97, 3, 32, 99, 40, 34, PAL.timberDark);

  // 2F stairwell oak guardrail (leaving top exit `x = 22..96, z = 20..34` unobstructed)
  g.box(135, FLOOR2 + 1, 35, 136, FLOOR2 + 10, 73, PAL.timberMid);
  g.box(99, FLOOR2 + 1, 35, 135, FLOOR2 + 10, 36, PAL.timberMid);
}

/**
 * 4. Shop Counter, Goods Shelves, Nocturnal Display Windows, Striped Awnings & Kinetic Submeshes.
 */
function buildShopFurnishingsAndWindows(g, panesRaw, clothRaw) {
  // 1F Oak Sales Counter (`x = 64..84`, `z = 44..62`) & Display Scales
  g.box(68, 3, 44, 84, 13, 58, PAL.timberDark);
  g.box(67, 13, 43, 85, 14, 59, PAL.plankOak);
  g.box(75, 15, 49, 77, 19, 51, PAL.bronzeWarm, MAT_METAL);

  // 1F West Wall Goods Shelving (`x = 22..28`, `z = 36..72`)
  g.box(22, 3, 36, 28, 22, 72, PAL.timberMid);
  g.box(23, 9, 38, 29, 10, 70, PAL.plankOak);
  g.box(23, 16, 38, 29, 17, 70, PAL.plankOak);

  // 2F West Wing Storeroom Crates & Linen Bolts (`x = 30..70`, `z = 88..104`)
  g.box(32, FLOOR2 + 1, 92, 46, FLOOR2 + 10, 104, PAL.crateWood);
  g.box(50, FLOOR2 + 1, 94, 64, FLOOR2 + 8, 104, PAL.awningCream);
  // 2F Merchant Ledger Desk (`x = 58..78`, `z = 44..56`)
  g.box(58, FLOOR2 + 1, 46, 78, FLOOR2 + 10, 56, PAL.timberMid);

  // Nocturnal Warm Forged-Iron Wall Lanterns (anchored into solid walls clear of windows)
  for (const [lx, ly, lz] of [
    [92, 22, MAIN_D + 1],
    [122, 22, MAIN_D + 1],
    [WING_X1 + 1, 22, WING_D - 8],
    [52, 22, WING_D + 1],
    [88, FLOOR2 + 18, MAIN_D - 4],
  ]) {
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 2, lz + 1, PAL.ironDark, MAT_METAL);
    g.box(lx, ly, lz, lx, ly + 1, lz, PAL.lanternWarm, MAT_LAMP);
  }

  // Corner-mounted forged-iron signboard bracket embedded in West Wing SE corner (`x = WING_X1..WING_X1 + 9`)
  g.box(WING_X1 - 1, 38, WING_D - 3, WING_X1 + 9, 40, WING_D - 1, PAL.ironDark, MAT_METAL);
  g.box(WING_X1, 34, WING_D - 3, WING_X1 + 2, 38, WING_D - 1, PAL.ironDark, MAT_METAL);

  // Named Kinetic Submeshes baked cleanly as dedicated material buffers
  // 1. Open South Oak Shop Door leaf parked inside west jamb
  g.box(94, 3, MAIN_D - 14, 96, 32, MAIN_D - 3, PAL.plankOak, FRONT_DOOR_NODE);
  // 2. Hanging Forged-Iron & Bronze Balance-Scale Signboard suspended from corner bracket (`y = 30..38`)
  g.box(WING_X1 + 4, 30, WING_D - 3, WING_X1 + 8, 38, WING_D - 1, PAL.bronzeWarm, SIGNBOARD_NODE);
  // 3. Bronze Weathervane atop intersecting gable roof crossing (`y = RIDGE_Y + 3..RIDGE_Y + 11`)
  g.box(WING_MID_X, RIDGE_Y + 3, MAIN_MID_Z, WING_MID_X + 1, RIDGE_Y + 11, MAIN_MID_Z + 1, PAL.bronzeWarm, ROOF_VANE_NODE);
  g.box(WING_MID_X - 4, RIDGE_Y + 8, MAIN_MID_Z, WING_MID_X + 5, RIDGE_Y + 9, MAIN_MID_Z + 1, PAL.bronzeWarm, ROOF_VANE_NODE);

  const addNSWin = (cx, y0, y1, zWall, sign, awningTint = 0) => {
    g.clearBox(cx - 5, y0, zWall - 3, cx + 5, y1, zWall + 3);
    g.box(cx - 6, y0 - 1, zWall - 2, cx + 6, y0 - 1, zWall + 2, PAL.quoinStone);
    g.box(cx - 6, y1 + 1, zWall - 2, cx + 6, y1 + 2, zWall + 2, PAL.timberDark);
    const sz = sign > 0 ? zWall + 1 : zWall - 1;
    g.box(cx - 8, y0, sz, cx - 6, y1, sz, PAL.shutterBlue);
    g.box(cx + 6, y0, sz, cx + 8, y1, sz, PAL.shutterBlue);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY((y0 + y1) * 0.5), toLocalZ(zWall)]),
        size: Object.freeze([+(10 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? 0 : Math.PI, 0]),
        tint: PAL.windowWarm,
        emissive: 0.52,
      })
    );
    if (awningTint) {
      g.box(cx - 7, y1 + 2, zWall, cx + 7, y1 + 3, zWall + 3, PAL.ironDark, MAT_METAL);
      clothRaw.push(
        Object.freeze({
          position: Object.freeze([toLocalX(cx), toLocalY(y1 + 2.5), toLocalZ(zWall + 2.8)]),
          size: Object.freeze([+(14 * VS).toFixed(4), 0.58]),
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
    g.clearBox(xWall - 3, y0, cz - 5, xWall + 3, y1, cz + 5);
    g.box(xWall - 2, y0 - 1, cz - 6, xWall + 2, y0 - 1, cz + 6, PAL.quoinStone);
    g.box(xWall - 2, y1 + 1, cz - 6, xWall + 2, y1 + 2, cz + 6, PAL.timberDark);
    const sx = sign > 0 ? xWall + 1 : xWall - 1;
    g.box(sx, y0, cz - 8, sx, y1, cz - 6, PAL.shutterBlue);
    g.box(sx, y0, cz + 6, sx, y1, cz + 8, PAL.shutterBlue);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(xWall), toLocalY((y0 + y1) * 0.5), toLocalZ(cz)]),
        size: Object.freeze([+(10 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        tint: PAL.windowWarm,
        emissive: 0.48,
      })
    );
    if (awningTint) {
      g.box(xWall, y1 + 2, cz - 7, xWall + sign * 3, y1 + 3, cz + 7, PAL.ironDark, MAT_METAL);
      clothRaw.push(
        Object.freeze({
          position: Object.freeze([toLocalX(xWall + sign * 2.8), toLocalY(y1 + 2.5), toLocalZ(cz)]),
          size: Object.freeze([+(14 * VS).toFixed(4), 0.58]),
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

  // 1F Storefront Display Windows with Red-and-Cream Striped Awnings
  addNSWin(40, 14, 28, WING_D - 1, 1, PAL.awningRed);
  addNSWin(66, 14, 28, WING_D - 1, 1, PAL.awningCream);
  addNSWin(136, 14, 28, MAIN_D - 1, 1, PAL.awningRed);
  addEWWin(WING_X1 - 1, 14, 28, 97, 1, PAL.awningCream);

  // 2F Shuttered Casement Windows
  addNSWin(52, 54, 66, WING_D - 1, 1, 0);
  addNSWin(107, 54, 66, MAIN_D - 1, 1, 0);
  addNSWin(136, 54, 66, MAIN_D - 1, 1, 0);
  // North 1F & 2F windows (clear of hearth x = 42..54 and rear door x = 68..86)
  addNSWin(114, 16, 28, C + 1, -1, 0);
  addNSWin(76, 54, 66, C + 1, -1, 0);
  addNSWin(114, 54, 66, C + 1, -1, 0);
  // East 1F & 2F windows
  addEWWin(B - 1, 16, 28, 50, 1, 0);
  addEWWin(B - 1, 54, 66, 50, 1, 0);
  // West 2F windows
  addEWWin(A + 1, 54, 66, 48, -1, 0);
  addEWWin(A + 1, 54, 66, 94, -1, 0);

  // Two Morningstar Guild Trade Banners hung from grounded 2F front brackets
  for (const [bx, tint, phase] of [[34, PAL.awningRed, 2.2], [70, PAL.awningCream, 3.1]]) {
    g.box(bx - 2, FLOOR2 + 12, WING_D - 1, bx + 2, FLOOR2 + 13, WING_D + 3, PAL.ironDark, MAT_METAL);
    clothRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(bx), toLocalY(FLOOR2 + 12.5), toLocalZ(WING_D + 3.2)]),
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

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const panesRaw = [];
  const clothRaw = [];

  buildFoundationAndApron(g);
  buildLWingShellAndRoof(g);
  buildFloorsPortalsAndStair(g);
  buildShopFurnishingsAndWindows(g, panesRaw, clothRaw);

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
