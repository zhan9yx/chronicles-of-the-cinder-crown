/**
 * Unified Variant B (VS = 0.0625m) Building Upgrade:
 * Heavy Armor Fitting Hall (`c8_shop_heavy_armor_fitting_hall` / 重甲试穿大厅与甲胄工坊).
 *
 * In-place S = 1.28 micro-voxel refinement with `paint()` surface craft and
 * `ArchitecturalRelief` (`wallFrame`, `archRing`, `steppedPier`):
 *  - Grounded Dark-Granite Plinth & Vaulted Stone Portal (minY = 0, groundOffsetY = 0),
 *    South main portal with `archRing` and `steppedPier` pilasters, twin projecting showcase
 *    bay windows with standing steel plate-armor mannequins, and swinging wrought-iron
 *    helm-and-shield signboard (`armory_helm_shield_sign`).
 *  - 1F Fitting Dais, West Repair Forge with corbeled brick chimney & hollow vertical flue,
 *    dry-carved granite quenching trough (`WATER_LAYOUT_V2`), and continuous 1:2 switchback
 *    stone-and-oak staircase (0.1875m -> 3.375m) in NE stairwell.
 *  - 2F Knight Plate Gallery, South inspection balcony with `archRing`, eaves rafter tails,
 *    dark-slate pitched gable roof, warm windows (`glassPanes`), crimson banners (`clothParts`),
 *    and zero top-level build/grid side effects.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_shop_heavy_armor_fitting_hall';

const VS = 0.0625;
const W = 195;
const H = 190;
const D = 164;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;

const PLAN_A = 31;
const PLAN_B = 166;
const PLAN_C = 26;
const PLAN_D = 123;
const MID_X = 99;
const MID_Z = 74;
const WALL_T = 5;

const GRADE = 0;
const FLOOR1_TOP = 3; // 0.1875m flagged granite fitting hall floor
const FLOOR2_SLAB_Y0 = 51;
const FLOOR2_SLAB_Y1 = 53;
const FLOOR2_TOP = 54; // 3.375m 2F knight plate gallery & armorer lounge
const PLATE = 102; // 6.375m main hall roof eave plate

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';
const MAT_SIGN = 'armory_helm_shield_sign';

const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +(gy * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const F1_M = toY(FLOOR1_TOP);
const F2_M = toY(FLOOR2_TOP);
const PLATE_M = toY(PLATE);

const STORY1_H = +((FLOOR2_TOP - FLOOR1_TOP) * VS).toFixed(4);
const STORY2_H = +((PLATE - FLOOR2_TOP) * VS).toFixed(4);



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
  name: '重甲试穿大厅与甲胄工坊',
  nameEn: 'Heavy Armor Fitting Hall',
  premisesCategory: 'smithy_workshop',
  polityId: 'commonwealth_copperanvil',
  paletteKey: 'armory_steel_granite_crimson_gold',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([W, H, D]),
  minY: 0,
  doorW: +(32 * VS).toFixed(4),
  doorH: +(38 * VS).toFixed(4),
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_armory_main_portal',
      side: 'front',
      x: toX(MID_X),
      y: F1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(32 * VS).toFixed(4),
      clearHeightM: +(38 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_armory_workshop_door',
      side: 'rear',
      x: toX(MID_X),
      y: F1_M,
      z: toZ(PLAN_C),
      clearWidthM: +(22 * VS).toFixed(4),
      clearHeightM: +(36 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'upper_inspection_balcony_door',
      side: 'front',
      x: toX(MID_X),
      y: F2_M,
      z: toZ(PLAN_D),
      clearWidthM: +(24 * VS).toFixed(4),
      clearHeightM: +(36 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'fitting_hall_to_plate_gallery_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(149), y: F1_M, z: toZ(105) }),
      end: Object.freeze({ x: toX(133), y: F2_M, z: toZ(105) }),
      widthM: +(15 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'heavy_armor_fitting_hall_1f',
      name: '一层重甲陈列试穿大厅与修甲锻炉',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(FLOOR2_SLAB_Y0),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(PLAN_A + WALL_T), y: F1_M, z: toZ(PLAN_C + WALL_T) }),
        max: Object.freeze({ x: toX(PLAN_B - WALL_T), y: toY(FLOOR2_SLAB_Y0), z: toZ(PLAN_D - WALL_T) }),
      }),
    }),
    Object.freeze({
      id: 'knight_armor_display_gallery_2f',
      name: '二层名师量体试甲雅座与精品甲片阁',
      floor: 1,
      floorY: F2_M,
      ceilingY: PLATE_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(PLAN_A + WALL_T), y: F2_M, z: toZ(PLAN_C + WALL_T) }),
        max: Object.freeze({ x: toX(PLAN_B - WALL_T), y: PLATE_M, z: toZ(PLAN_D - WALL_T) }),
      }),
    }),
    Object.freeze({
      id: 'upper_armory_inspection_balcony',
      name: '二层南向检阅石栏阳台',
      floor: 1,
      floorY: F2_M,
      ceilingY: PLATE_M,
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(69), y: F2_M, z: toZ(PLAN_D) }),
        max: Object.freeze({ x: toX(128), y: PLATE_M, z: toZ(134) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'central_armor_fitting_dais', role: 'display', floor: 0, x: toX(MID_X), y: F1_M, z: toZ(MID_Z) }),
    Object.freeze({ id: 'west_repair_forge_anvil', role: 'workbench', floor: 0, x: toX(44), y: F1_M, z: toZ(MID_Z) }),
    Object.freeze({ id: 'upper_armorer_fitting_desk', role: 'desk', floor: 1, x: toX(72), y: F2_M, z: toZ(77) }),
    Object.freeze({ id: 'upper_plate_armor_vault', role: 'storage', floor: 1, x: toX(51), y: F2_M, z: toZ(100) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: MAT_SIGN,
    mode: 'hinge',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toX(127), toY(46), toZ(131)]),
    amplitude: 0.14,
    speed: 1.45,
  }),
]);

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({
    kind: 'chest',
    slots: 16,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'armory_south_main_portal_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_D + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_D) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_D - 10) }) }),
    }),
    Object.freeze({
      id: 'armory_north_workshop_door_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_C - 8) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_C) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_C + 10) }) }),
    }),
    Object.freeze({
      id: 'armory_helm_shield_sign_socket',
      part: MAT_SIGN,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(127), y: F1_M, z: toZ(138) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(127), y: toY(38), z: toZ(131) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(127), y: F1_M, z: toZ(141) }) }),
    }),
    Object.freeze({
      id: 'armory_repair_anvil_station_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(54), y: F1_M, z: toZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(46), y: F1_M, z: toZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(56), y: F1_M, z: toZ(MID_Z) }) }),
    }),
    Object.freeze({
      id: 'armory_plate_vault_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(61), y: F2_M, z: toZ(100) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(54), y: F2_M, z: toZ(100) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(64), y: F2_M, z: toZ(100) }) }),
    }),
    Object.freeze({
      id: 'armory_quenching_trough_water_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(54), y: F1_M, z: toZ(93) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(47), y: toY(8), z: toZ(93) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(56), y: F1_M, z: toZ(93) }) }),
    }),
    Object.freeze({
      id: 'armory_portico_lanterns_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(77), y: F1_M, z: toZ(PLAN_D + 8) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(77), y: toY(33), z: toZ(PLAN_D + 3) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(77), y: F1_M, z: toZ(PLAN_D + 10) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'armory_south_main_portal',
      kind: 'door',
      socket: 'armory_south_main_portal_socket',
      at: Object.freeze([toX(MID_X), F1_M, toZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'armory_north_workshop_door',
      kind: 'door',
      socket: 'armory_north_workshop_door_socket',
      at: Object.freeze([toX(MID_X), F1_M, toZ(PLAN_C)]),
    }),
    Object.freeze({
      id: 'armory_helm_shield_sign',
      kind: 'control',
      socket: 'armory_helm_shield_sign_socket',
      node: MAT_SIGN,
      at: Object.freeze([toX(127), toY(38), toZ(131)]),
    }),
    Object.freeze({
      id: 'armory_repair_anvil_station',
      kind: 'station',
      domain: 'smithing',
      socket: 'armory_repair_anvil_station_socket',
      at: Object.freeze([toX(46), F1_M, toZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'armory_plate_vault',
      kind: 'storage',
      socket: 'armory_plate_vault_socket',
      accepts: Object.freeze(['armor', 'plate', 'helmet', 'gear']),
      slots: 16,
      at: Object.freeze([toX(54), F2_M, toZ(100)]),
    }),
    Object.freeze({
      id: 'armory_quenching_trough_water',
      kind: 'water',
      socket: 'armory_quenching_trough_water_socket',
      at: Object.freeze([toX(47), toY(8), toZ(93)]),
    }),
    Object.freeze({
      id: 'armory_portico_lanterns',
      kind: 'light',
      socket: 'armory_portico_lanterns_socket',
      at: Object.freeze([toX(77), toY(33), toZ(PLAN_D + 3)]),
    }),
  ]),
});

const PAL = Object.freeze({
  plinthA: 0x444852,
  plinthB: 0x32353d,
  plinthTrim: 0x6f7582,
  cobbleA: 0x7d808a,
  cobbleB: 0x5e6169,
  wallPrimary: 0xc9c6be,
  wallSecondary: 0xa8a49c,
  wallQuoin: 0x6f7582,
  timberDark: 0x593d28,
  timberLight: 0x7a563a,
  roofMain: 0x3d434f,
  roofAlt: 0x2f343e,
  roofRidge: 0x6f7582,
  chimneyBrick: 0x78483c,
  chimneyBrickAlt: 0x61382e,
  crimsonVelvet: 0x8c342b,
  creamCloth: 0xd9d4c7,
  steelPlate: 0xb8c4d1,
  steelDark: 0x596270,
  metalIron: 0x363b45,
  metalBronze: 0xc49a4c,
  windowGlow: 0xffa63b,
  hearthGlow: 0xff621f,
});

function createMaterials() {
  const plinthA = paint('ashlar', PAL.plinthA);
  const plinthB = paint('ashlar', PAL.plinthB);
  const plinthTrim = paint('ashlar', PAL.plinthTrim);
  const cobbleA = paint('ashlar', PAL.cobbleA);
  const cobbleB = paint('ashlar', PAL.cobbleB);
  const wallPrimary = paint('plaster', PAL.wallPrimary);
  const wallSecondary = paint('ashlar', PAL.wallSecondary);
  const wallQuoin = paint('ashlar', PAL.wallQuoin);
  const timberDark = paint('timber', PAL.timberDark);
  const timberLight = paint('timber', PAL.timberLight);
  const roofMain = paint('tile', PAL.roofMain);
  const roofAlt = paint('tile', PAL.roofAlt);
  const roofRidge = paint('ashlar', PAL.roofRidge);
  const chimneyBrick = paint('ashlar', PAL.chimneyBrick);
  const chimneyBrickAlt = paint('ashlar', PAL.chimneyBrickAlt);
  const crimsonVelvet = paint('silk', PAL.crimsonVelvet);
  const steelPlate = paint('metal', PAL.steelPlate);
  const steelDark = paint('metal', PAL.steelDark);
  const metalIron = paint('metal', PAL.metalIron);
  const metalBronze = paint('metal', PAL.metalBronze);

  const graniteTone = (x, y, z) => (
    ((((x / 8) | 0) + ((y / 5) | 0) + ((z / 8) | 0)) & 1) === 0
      ? plinthA(x, y, z)
      : plinthB(x, y, z)
  );
  const flagstoneTone = (x, y, z) => (
    ((((x / 8) | 0) + ((z / 8) | 0)) & 1) === 0
      ? cobbleA(x, y, z)
      : cobbleB(x, y, z)
  );
  const wallStoneTone = (x, y, z) => (
    ((((x / 10) | 0) + ((y / 8) | 0) + ((z / 10) | 0)) % 3) === 0
      ? wallSecondary(x, y, z)
      : wallPrimary(x, y, z)
  );
  const slateTone = (x, y, z) => (
    ((((x / 8) | 0) + ((y / 3) | 0)) & 1) === 0
      ? roofMain(x, y, z)
      : roofAlt(x, y, z)
  );
  const brickTone = (x, y, z) => (
    ((((x / 5) | 0) + ((y / 3) | 0) + ((z / 5) | 0)) & 1) === 0
      ? chimneyBrick(x, y, z)
      : chimneyBrickAlt(x, y, z)
  );

  return {
    plinthA, plinthB, plinthTrim, wallQuoin,
    timberDark, timberLight, roofRidge, crimsonVelvet,
    steelPlate, steelDark, metalIron, metalBronze,
    graniteTone, flagstoneTone, wallStoneTone, slateTone, brickTone,
  };
}

function addPlateArmorMannequin(g, cx, y0, cz, gilded, M) {
  const plateColor = gilded ? M.metalBronze : M.steelPlate;
  g.box(cx - 3, y0, cz - 3, cx + 3, y0 + 1, cz + 3, M.timberDark);
  g.box(cx, y0 + 2, cz, cx + 1, y0 + 10, cz + 1, M.timberDark);
  g.box(cx - 3, y0 + 10, cz - 1, cx + 3, y0 + 20, cz + 1, plateColor, MAT_METAL);
  g.box(cx - 4, y0 + 18, cz - 1, cx + 4, y0 + 20, cz + 1, M.steelDark, MAT_METAL);
  g.box(cx - 1, y0 + 21, cz - 1, cx + 2, y0 + 26, cz + 1, plateColor, MAT_METAL);
}

function buildGroundHallAndShowcase(g, isLod1, M) {
  // Grounded heavy dark-granite foundation & flagged floor (y = 0..2, minY = 0)
  g.box(PLAN_A - 10, 0, PLAN_C - 5, PLAN_B + 5, 1, PLAN_D + 15, M.plinthB);
  g.box(PLAN_A - 8, 2, PLAN_C - 3, PLAN_B + 3, 2, PLAN_D + 13, M.flagstoneTone);

  // 1F Heavy Dressed-Stone Perimeter Walls (y = 3..50)
  g.box(PLAN_A, 3, PLAN_D - WALL_T + 1, PLAN_B, 19, PLAN_D, M.graniteTone);
  g.box(PLAN_A, 20, PLAN_D - WALL_T + 1, PLAN_B, 22, PLAN_D, M.plinthTrim);
  g.box(PLAN_A, 23, PLAN_D - WALL_T + 1, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, M.wallStoneTone);

  g.box(PLAN_A, 3, PLAN_C, PLAN_B, 19, PLAN_C + WALL_T - 1, M.graniteTone);
  g.box(PLAN_A, 20, PLAN_C, PLAN_B, 22, PLAN_C + WALL_T - 1, M.plinthTrim);
  g.box(PLAN_A, 23, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_C + WALL_T - 1, M.wallStoneTone);

  g.box(PLAN_A, 3, PLAN_C, PLAN_A + WALL_T - 1, 19, PLAN_D, M.graniteTone);
  g.box(PLAN_A, 20, PLAN_C, PLAN_A + WALL_T - 1, 22, PLAN_D, M.plinthTrim);
  g.box(PLAN_A, 23, PLAN_C, PLAN_A + WALL_T - 1, FLOOR2_SLAB_Y0 - 1, PLAN_D, M.wallStoneTone);

  g.box(PLAN_B - WALL_T + 1, 3, PLAN_C, PLAN_B, 19, PLAN_D, M.graniteTone);
  g.box(PLAN_B - WALL_T + 1, 20, PLAN_C, PLAN_B, 22, PLAN_D, M.plinthTrim);
  g.box(PLAN_B - WALL_T + 1, 23, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, M.wallStoneTone);

  // Corner heavy dressed-stone quoins
  for (const qx of [PLAN_A, PLAN_B - 5]) {
    for (const qz of [PLAN_C, PLAN_D - 5]) {
      g.box(qx, 3, qz, qx + 5, FLOOR2_SLAB_Y0 - 1, qz + 5, M.wallQuoin);
    }
  }

  // ArchitecturalRelief: wallFrame + steppedPier pilasters on South, North & East facades
  const frontW = wallFrame(g, 'front', PLAN_D);
  const rearW = wallFrame(g, 'rear', PLAN_C);
  const rightW = wallFrame(g, 'right', PLAN_B);
  if (!isLod1) {
    for (const px of [PLAN_A + 2, PLAN_B - 2]) {
      steppedPier(frontW, { center: px, base: GRADE, spring: FLOOR2_SLAB_Y0 - 2, half: 2, stone: M.plinthA, trim: M.plinthTrim });
      steppedPier(rearW, { center: px, base: GRADE, spring: FLOOR2_SLAB_Y0 - 2, half: 2, stone: M.plinthA, trim: M.plinthTrim });
    }
    steppedPier(rightW, { center: MID_Z, base: GRADE, spring: FLOOR2_SLAB_Y0 - 2, half: 2, stone: M.plinthA, trim: M.plinthTrim });
    steppedPier(frontW, { center: MID_X - 18, base: GRADE, spring: 34, half: 2, stone: M.plinthA, trim: M.plinthTrim });
    steppedPier(frontW, { center: MID_X + 18, base: GRADE, spring: 34, half: 2, stone: M.plinthA, trim: M.plinthTrim });
    archRing(frontW, {
      center: MID_X, spring: 28, radius: 16, thickness: 4, depth: 3,
      stone: M.plinthTrim, joint: M.plinthB, key: M.metalBronze,
    });
  }

  // Clear South Vaulted Main Entrance Portal (x = 83..115, y = 3..40)
  g.clearBox(MID_X - 16, FLOOR1_TOP, PLAN_D - WALL_T - 2, MID_X + 16, 40, PLAN_D + 4);
  g.box(MID_X - 19, 3, PLAN_D - 1, MID_X - 17, 42, PLAN_D + 4, M.plinthTrim);
  g.box(MID_X + 17, 3, PLAN_D - 1, MID_X + 19, 42, PLAN_D + 4, M.plinthTrim);
  g.box(MID_X - 19, 41, PLAN_D - 1, MID_X + 19, 45, PLAN_D + 4, M.plinthTrim);
  g.box(MID_X - 18, 43, PLAN_D + 3, MID_X + 18, 45, PLAN_D + 5, M.metalIron, MAT_METAL);

  // Clear North Rear Repair-Workshop Doorway
  g.clearBox(MID_X - 11, FLOOR1_TOP, PLAN_C - 3, MID_X + 11, 38, PLAN_C + WALL_T + 1);
  g.box(MID_X - 13, 3, PLAN_C - 1, MID_X - 12, 39, PLAN_C + 1, M.plinthTrim);
  g.box(MID_X + 12, 3, PLAN_C - 1, MID_X + 13, 39, PLAN_C + 1, M.plinthTrim);
  g.box(MID_X - 13, 39, PLAN_C - 1, MID_X + 13, 41, PLAN_C + 1, M.plinthTrim);

  // Twin Projecting South Showcase Bay Windows
  for (const [bx0, bx1] of [[44, 69], [128, 154]]) {
    g.box(bx0, 3, PLAN_D, bx1, 12, PLAN_D + 8, M.graniteTone);
    g.box(bx0, 13, PLAN_D, bx1, 13, PLAN_D + 8, M.plinthTrim);
    g.box(bx0, 41, PLAN_D, bx1, 44, PLAN_D + 8, M.metalIron, MAT_METAL);
    g.box(bx0, 14, PLAN_D + 6, bx0 + 2, 40, PLAN_D + 8, M.metalIron, MAT_METAL);
    g.box(bx1 - 2, 14, PLAN_D + 6, bx1, 40, PLAN_D + 8, M.metalIron, MAT_METAL);
    g.clearBox(bx0 + 3, 14, PLAN_D - WALL_T + 1, bx1 - 3, 40, PLAN_D + 5);
    addPlateArmorMannequin(g, Math.round((bx0 + bx1) * 0.5), 14, PLAN_D + 3, bx0 > MID_X, M);
  }

  // 1F Recessed High Arched Stone Windows on North & East walls
  for (const wx of [51, 133]) {
    g.clearBox(wx, 23, PLAN_C - 2, wx + 13, 41, PLAN_C + WALL_T);
    g.box(wx - 2, 21, PLAN_C - 2, wx + 15, 22, PLAN_C + 2, M.plinthTrim);
    g.box(wx - 2, 42, PLAN_C - 2, wx + 15, 43, PLAN_C + 2, M.plinthTrim);
  }
  for (const wz of [46, 92]) {
    g.clearBox(PLAN_B - WALL_T, 23, wz, PLAN_B + 2, 41, wz + 12);
    g.box(PLAN_B - 1, 21, wz - 2, PLAN_B + 3, 22, wz + 14, M.plinthTrim);
    g.box(PLAN_B - 1, 42, wz - 2, PLAN_B + 3, 43, wz + 14, M.plinthTrim);
  }

  // South Portico Flanking Forged-Iron Wall Lanterns
  for (const lx of [77, 120]) {
    g.box(lx, 36, PLAN_D, lx + 2, 37, PLAN_D + 5, M.metalIron, MAT_METAL);
    g.box(lx, 29, PLAN_D + 3, lx + 2, 36, PLAN_D + 5, M.metalIron, MAT_METAL);
    g.box(lx + 1, 31, PLAN_D + 4, lx + 1, 34, PLAN_D + 4, PAL.windowGlow, MAT_LAMP);
  }

  // Cantilevered Wrought-Iron Swinging Helm-and-Shield Signboard (`MAT_SIGN`)
  g.box(118, 45, PLAN_D + 3, 118, 47, PLAN_D + 8, M.metalIron, MAT_METAL);
  g.box(118, 46, PLAN_D + 6, 131, 47, PLAN_D + 8, M.metalIron, MAT_METAL);
  g.box(125, 42, PLAN_D + 6, 128, 46, PLAN_D + 8, M.metalIron, MAT_SIGN);
  g.box(123, 33, PLAN_D + 6, 131, 41, PLAN_D + 8, M.steelDark, MAT_SIGN);
  g.box(124, 35, PLAN_D + 6, 129, 40, PLAN_D + 9, M.metalBronze, MAT_SIGN);
  g.box(125, 40, PLAN_D + 6, 128, 42, PLAN_D + 9, M.steelPlate, MAT_SIGN);

  // 1F Interior Furnishings (Clear of NE stairwell)
  g.box(84, 3, 69, 110, 3, 84, M.crimsonVelvet);
  g.box(111, 3, 72, 114, 31, 82, M.metalBronze, MAT_METAL);
  g.box(111, 5, 73, 111, 28, 81, M.steelPlate, MAT_METAL);
  g.box(41, 3, 72, 46, 7, 77, M.timberDark);
  g.box(40, 8, 73, 47, 12, 76, M.metalIron, MAT_METAL);
  // Dry-Carved Granite Quenching Trough beside anvil (WATER_LAYOUT_V2)
  g.box(38, 3, 87, 49, 9, 100, M.graniteTone);
  g.clearBox(40, 4, 88, 47, 9, 99);
  if (!isLod1) {
    addPlateArmorMannequin(g, 59, 3, 38, false, M);
    addPlateArmorMannequin(g, 74, 3, 38, true, M);
  }
}

function buildWestRepairForgeAndChimney(g, isLod1, M) {
  const cz0 = MID_Z - 9;
  const cz1 = MID_Z + 9;
  g.box(20, 3, cz0, PLAN_A, 59, cz1, M.graniteTone);
  g.box(19, 19, cz0 - 1, PLAN_A + 1, 21, cz1 + 1, M.plinthTrim);
  g.box(22, 60, cz0 + 3, PLAN_A - 1, 169, cz1 - 3, M.brickTone);
  // Corbeled chimney crown
  g.box(21, 168, cz0 + 2, PLAN_A, 170, cz1 - 2, M.plinthTrim);
  g.box(20, 171, cz0 + 1, PLAN_A + 1, 173, cz1 - 1, M.plinthTrim);
  if (!isLod1) {
    for (const cy of [84, 118, 151]) {
      g.box(20, cy, cz0 + 2, PLAN_A, cy + 2, cz1 - 2, M.metalIron, MAT_METAL);
    }
  }
  g.clearBox(24, 8, MID_Z - 3, 27, 174, MID_Z + 3);
  g.clearBox(25, 4, MID_Z - 4, PLAN_A + 4, 18, MID_Z + 4);
  g.box(24, 4, MID_Z - 3, 28, 6, MID_Z + 3, PAL.hearthGlow, MAT_LAMP);
}

function buildUpperPlateGalleryAndRoof(g, isLod1, M) {
  g.box(PLAN_A - 1, FLOOR2_SLAB_Y0, PLAN_C - 1, PLAN_B + 1, FLOOR2_SLAB_Y1, PLAN_D + 1, M.timberLight);
  g.box(69, FLOOR2_SLAB_Y0, PLAN_D, 128, FLOOR2_SLAB_Y1, 134, M.plinthTrim);
  for (const cx of [41, 69, 128, 156]) {
    g.box(cx, 47, PLAN_D + 1, cx + 3, 50, PLAN_D + 3, M.timberDark);
    g.box(cx, 47, PLAN_C - 3, cx + 3, 50, PLAN_C - 1, M.timberDark);
  }

  // 2F Half-Timbered Dressed-Stone Walls (y = 54..101)
  g.box(PLAN_A, FLOOR2_TOP, PLAN_D - WALL_T + 1, PLAN_B, PLATE - 1, PLAN_D, M.wallStoneTone);
  g.box(PLAN_A, FLOOR2_TOP, PLAN_C, PLAN_B, PLATE - 1, PLAN_C + WALL_T - 1, M.wallStoneTone);
  g.box(PLAN_A, FLOOR2_TOP, PLAN_C, PLAN_A + WALL_T - 1, PLATE - 1, PLAN_D, M.wallStoneTone);
  g.box(PLAN_B - WALL_T + 1, FLOOR2_TOP, PLAN_C, PLAN_B, PLATE - 1, PLAN_D, M.wallStoneTone);

  // Dark-oak half-timbering bands & studs on 2F
  g.box(PLAN_A - 1, 74, PLAN_C - 1, PLAN_B + 1, 77, PLAN_C, M.timberDark);
  g.box(PLAN_A - 1, 74, PLAN_D, PLAN_B + 1, 77, PLAN_D + 1, M.timberDark);
  g.box(PLAN_A - 1, 74, PLAN_C, PLAN_A, 77, PLAN_D, M.timberDark);
  g.box(PLAN_B, 74, PLAN_C, PLAN_B + 1, 77, PLAN_D, M.timberDark);
  for (const tx of [PLAN_A, 56, 79, 118, 141, PLAN_B - 3]) {
    g.box(tx, FLOOR2_TOP, PLAN_C - 1, tx + 3, PLATE - 1, PLAN_C, M.timberDark);
    g.box(tx, FLOOR2_TOP, PLAN_D, tx + 3, PLATE - 1, PLAN_D + 1, M.timberDark);
  }

  // 2F South Inspection Balcony Archway + archRing relief
  if (!isLod1) {
    const front2W = wallFrame(g, 'front', PLAN_D);
    archRing(front2W, {
      center: MID_X, spring: 78, radius: 12, thickness: 3, depth: 2,
      stone: M.plinthTrim, joint: M.plinthB, key: M.metalBronze,
    });
  }
  g.clearBox(MID_X - 12, FLOOR2_TOP, PLAN_D - WALL_T - 2, MID_X + 12, 88, PLAN_D + 3);
  g.box(MID_X - 14, FLOOR2_TOP, PLAN_D - 1, MID_X - 13, 90, PLAN_D + 2, M.plinthTrim);
  g.box(MID_X + 13, FLOOR2_TOP, PLAN_D - 1, MID_X + 14, 90, PLAN_D + 2, M.plinthTrim);
  g.box(MID_X - 14, 90, PLAN_D - 1, MID_X + 14, 92, PLAN_D + 2, M.plinthTrim);

  // 2F South Balcony Stone-and-Iron Parapet Balustrade
  g.box(69, 65, 133, 128, 68, 134, M.metalIron, MAT_METAL);
  g.box(69, 65, PLAN_D, 71, 68, 134, M.metalIron, MAT_METAL);
  g.box(126, 65, PLAN_D, 128, 68, 134, M.metalIron, MAT_METAL);
  for (let px = 69; px <= 128; px += 8) {
    g.box(px, FLOOR2_TOP, 133, px + 1, 65, 134, M.plinthTrim);
  }
  for (const lx of [79, 118]) {
    g.box(lx, 69, 133, lx + 2, 76, 134, M.metalIron, MAT_METAL);
    g.box(lx, 72, 133, lx + 2, 74, 134, PAL.windowGlow, MAT_LAMP);
  }

  // 2F Recessed Warm-Amber Arched Windows (South, North, East)
  for (const wx of [44, 138]) {
    g.clearBox(wx, 67, PLAN_D - WALL_T, wx + 13, 84, PLAN_D + 2);
    g.box(wx - 2, 65, PLAN_D - 1, wx + 15, 66, PLAN_D + 2, M.plinthTrim);
    g.clearBox(wx, 67, PLAN_C - 2, wx + 13, 84, PLAN_C + WALL_T);
    g.box(wx - 2, 65, PLAN_C - 2, wx + 15, 66, PLAN_C + 1, M.plinthTrim);
  }
  for (const wz of [46, 92]) {
    g.clearBox(PLAN_B - WALL_T, 67, wz, PLAN_B + 2, 84, wz + 12);
    g.box(PLAN_B - 1, 65, wz - 2, PLAN_B + 3, 66, wz + 14, M.plinthTrim);
  }

  // Interior 2F Knight Plate Gallery Furnishings
  addPlateArmorMannequin(g, 49, FLOOR2_TOP, 38, true, M);
  addPlateArmorMannequin(g, 72, FLOOR2_TOP, 38, false, M);
  addPlateArmorMannequin(g, 95, FLOOR2_TOP, 38, true, M);
  g.box(59, FLOOR2_TOP, 72, 87, 64, 82, M.timberDark);
  g.box(58, 65, 70, 88, 67, 83, M.timberLight);
  g.box(70, 68, 76, 73, 70, 78, M.metalBronze, MAT_METAL);
  g.box(72, 71, 77, 72, 73, 77, PAL.windowGlow, MAT_LAMP);
  g.box(44, FLOOR2_TOP, 95, 56, 64, 105, M.timberDark);
  g.box(44, 59, 95, 56, 60, 105, M.metalIron, MAT_METAL);
  g.box(55, 61, 99, 56, 64, 101, M.metalBronze, MAT_METAL);

  // Dark-Slate Steep Gable Roof with Eaves Rafter Tails
  const roofHalfZ = 56;
  const roofRise = 45;
  const roofMidZ = 74;
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const ry = PLATE + Math.round(((roofHalfZ - dz) / roofHalfZ) * roofRise);
    const zN = roofMidZ - dz;
    const zS = roofMidZ + dz;
    g.box(PLAN_A - 5, ry, zN, PLAN_B + 5, ry + 2, zN, M.slateTone);
    g.box(PLAN_A - 5, ry, zS, PLAN_B + 5, ry + 2, zS, M.slateTone);
    if (zN >= PLAN_C && zN <= PLAN_D) {
      g.box(PLAN_A, PLATE, zN, PLAN_A + 3, ry, zN, M.wallStoneTone);
      g.box(PLAN_B - 3, PLATE, zN, PLAN_B, ry, zN, M.wallStoneTone);
    }
    if (zS >= PLAN_C && zS <= PLAN_D) {
      g.box(PLAN_A, PLATE, zS, PLAN_A + 3, ry, zS, M.wallStoneTone);
      g.box(PLAN_B - 3, PLATE, zS, PLAN_B, ry, zS, M.wallStoneTone);
    }
    if (!isLod1) {
      g.box(PLAN_A - 6, ry - 1, zN, PLAN_A - 5, ry + 3, zN, M.plinthTrim);
      g.box(PLAN_A - 6, ry - 1, zS, PLAN_A - 5, ry + 3, zS, M.plinthTrim);
      g.box(PLAN_B + 5, ry - 1, zN, PLAN_B + 6, ry + 3, zN, M.plinthTrim);
      g.box(PLAN_B + 5, ry - 1, zS, PLAN_B + 6, ry + 3, zS, M.plinthTrim);
    }
  }
  if (!isLod1) {
    for (let rx = PLAN_A - 3; rx <= PLAN_B + 3; rx += 10) {
      g.box(rx, PLATE - 2, roofMidZ - roofHalfZ, rx + 1, PLATE - 1, PLAN_C, M.timberDark);
      g.box(rx, PLATE - 2, PLAN_D, rx + 1, PLATE - 1, roofMidZ + roofHalfZ, M.timberDark);
    }
  }
  g.box(PLAN_A - 6, PLATE + roofRise + 1, roofMidZ - 2, PLAN_B + 6, PLATE + roofRise + 5, roofMidZ + 2, M.roofRidge);
}

function buildSwitchbackStaircase(g, M) {
  g.clearBox(125, FLOOR2_SLAB_Y0, 33, 156, FLOOR2_SLAB_Y1, 104);

  // Flight 1: East run ascending South-to-North (x = 142..156, 26 steps, 1:2 slope)
  for (let s = 0; s < 26; s += 1) {
    const z1 = 105 - s * 2;
    const z0 = z1 - 2;
    const sy = FLOOR1_TOP + s; // 3..28
    const baseY = Math.max(3, sy - 4);
    g.box(142, baseY, z0, 156, Math.max(baseY, sy - 1), z1, M.plinthA);
    g.box(142, sy, z0, 156, sy, z1, M.plinthTrim);
  }

  // Mid-Landing (x = 125..156, z = 33..54, top = 28)
  g.box(125, 25, 33, 156, 27, 54, M.plinthA);
  g.box(125, 28, 33, 156, 28, 54, M.plinthTrim);
  for (const [px, pz] of [[125, 33], [153, 33], [125, 51], [153, 51]]) {
    g.box(px, 3, pz, px + 3, 25, pz + 3, M.plinthA);
  }

  // Flight 2: West run ascending North-to-South (x = 125..140, 26 steps, 1:2 slope)
  for (let s = 0; s < 26; s += 1) {
    const z0 = 54 + s * 2;
    const z1 = z0 + 2;
    const sy = 29 + s; // 29..54
    const baseY = Math.max(26, sy - 4);
    g.box(125, baseY, z0, 140, Math.max(baseY, sy - 1), z1, M.plinthA);
    g.box(125, sy, z0, 140, sy, z1, M.plinthTrim);
  }

  // Central divider iron post & 2F stairwell safety balustrades
  g.box(141, 3, 54, 141, 66, 55, M.metalIron, MAT_METAL);
  g.box(124, FLOOR2_TOP, 33, 124, 66, 104, M.metalIron, MAT_METAL);
  g.box(141, FLOOR2_TOP, 105, 156, 66, 105, M.metalIron, MAT_METAL);
  g.box(123, 65, 33, 124, 67, 105, M.timberDark);
  g.box(141, 65, 105, 156, 67, 106, M.timberDark);
}

function buildGlassPanes() {
  const panes = [];
  for (const bx of [56, 141]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(bx), toY(27), toZ(PLAN_D + 7.2)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(22 * VS).toFixed(4), +(26 * VS).toFixed(4)]),
        tint: 0xf2bc6a,
      })
    );
  }
  for (const wx of [58, 140]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(wx), toY(32), toZ(PLAN_C + 2)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(13.5 * VS).toFixed(4), +(18.5 * VS).toFixed(4)]),
        tint: 0xf2bc6a,
      })
    );
  }
  for (const wz of [52, 98]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(PLAN_B - 2), toY(32), toZ(wz)]),
        rotation: Object.freeze([0, Math.PI * 0.5, 0]),
        size: Object.freeze([+(12 * VS).toFixed(4), +(18.5 * VS).toFixed(4)]),
        tint: 0xf2bc6a,
      })
    );
  }
  for (const wx of [50, 145]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(wx), toY(76), toZ(PLAN_D - 2)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(13.5 * VS).toFixed(4), +(18.5 * VS).toFixed(4)]),
        tint: 0xffc875,
      }),
      Object.freeze({
        position: Object.freeze([toX(wx), toY(76), toZ(PLAN_C + 2)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(13.5 * VS).toFixed(4), +(18.5 * VS).toFixed(4)]),
        tint: 0xffc875,
      })
    );
  }
  for (const wz of [52, 98]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(PLAN_B - 2), toY(76), toZ(wz)]),
        rotation: Object.freeze([0, Math.PI * 0.5, 0]),
        size: Object.freeze([+(12 * VS).toFixed(4), +(18.5 * VS).toFixed(4)]),
        tint: 0xffc875,
      })
    );
  }
  return Object.freeze(panes);
}

function buildClothParts() {
  return Object.freeze([
    Object.freeze({
      name: 'armory_guild_banner_south_west',
      position: Object.freeze([toX(74), toY(92), toZ(PLAN_D + 1.5)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([0.5, 1.38]),
      tint: PAL.crimsonVelvet,
      pin: 'top',
      amplitude: 0.055,
      frequency: 1.3,
      phase: 0.35,
    }),
    Object.freeze({
      name: 'armory_guild_banner_south_east',
      position: Object.freeze([toX(123), toY(92), toZ(PLAN_D + 1.5)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([0.5, 1.38]),
      tint: PAL.creamCloth,
      pin: 'top',
      amplitude: 0.055,
      frequency: 1.3,
      phase: 1.85,
    }),
    Object.freeze({
      name: 'armory_fitting_drape_west',
      position: Object.freeze([toX(84), toY(33), toZ(69)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([0.72, 1.65]),
      tint: PAL.crimsonVelvet,
      pin: 'top',
      amplitude: 0.03,
      frequency: 1.05,
      phase: 0.8,
    }),
    Object.freeze({
      name: 'armory_fitting_drape_east',
      position: Object.freeze([toX(110), toY(33), toZ(69)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([0.72, 1.65]),
      tint: PAL.crimsonVelvet,
      pin: 'top',
      amplitude: 0.03,
      frequency: 1.05,
      phase: 2.1,
    }),
  ]);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([{"id": "p3b_c8_shop_heavy_armor_fitting_hall_basin", "closedShell": true, "initialMass": 0, "capacityL": 220, "spillRimY": 0.875, "allowedKinds": ["water"], "ports": [{"id": "p3b_c8_shop_heavy_armor_fitting_hall_basin_open_top", "kind": "open_top", "localPos": {"x": 0, "y": 0.875, "z": 0}, "normal": {"x": 0, "y": 1, "z": 0}, "radiusM": 0.45}]}]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const M = createMaterials();

  buildGroundHallAndShowcase(g, isLod1, M);
  buildWestRepairForgeAndChimney(g, isLod1, M);
  buildUpperPlateGalleryAndRoof(g, isLod1, M);
  buildSwitchbackStaircase(g, M);

  effectiveCtx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, effectiveCtx, {
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: buildGlassPanes(),
    clothParts: buildClothParts(),
    kineticParts,
  });

  if (handle.object3D && Array.isArray(handle.object3D.buffers)) {
    const children = handle.object3D.children || [];
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && buf.materialKey) {
        buf.name = buf.materialKey;
        if (children[i]) {
          children[i].name = buf.materialKey;
        }
      }
    }
    handle.object3D.getObjectByName = (name) => {
      const list = handle.object3D.children || [];
      for (let i = 0; i < list.length; i += 1) {
        if (list[i] && list[i].name === name) return list[i];
      }
      return null;
    };
  }

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.paletteAccentHex = shadeColorHex(PAL.steelPlate, 1.0);

  return handle;
}

export default {
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  atomicSpec,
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
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.75,10.875,7.625],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.9,"hz":3.05,"floorY":0,"ceiling":9.2438}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
