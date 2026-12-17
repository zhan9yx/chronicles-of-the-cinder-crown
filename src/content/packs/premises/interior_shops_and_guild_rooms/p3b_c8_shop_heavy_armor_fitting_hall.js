/**
 * Phase 3 (S2_PHASE3) Wave P3B33 Seat 3 - Heavy Armor Fitting Hall
 * (c8_shop_heavy_armor_fitting_hall / 重甲试穿大厅与甲胄工坊)
 *
 * Independent standalone Voxel V3 architecture module:
 *  - Grounded Dark-Granite Plinth & Vaulted Stone Portal (0.16m): Grounded
 *    heavy flagged granite floor (minY = 0, groundOffsetY = 0), clearBox-excavated
 *    South main stone archway and North repair-workshop door (zero glass), twin
 *    front iron-framed showcase bay windows displaying standing steel plate-armor
 *    mannequins, and a cantilevered wrought-iron swinging helm-and-shield signboard
 *    (named child mesh armory_helm_shield_sign driven by kineticParts hinge).
 *  - 1F Fitting Dais, West Repair Forge & Dry Quenching Trough: Crimson-carpeted
 *    central fitting dais with standing bronze mirror, West stone repair forge
 *    with glowing embers and genuine continuous hollow chimney flue rising past
 *    the dark-slate roof, forged-iron anvil, and dry-carved granite quenching
 *    trough exported via 3D waterLayout v2 (zero baked static water voxels).
 *  - Continuous 1:2 Switchback Stone-and-Oak Staircase (0.16m -> 3.36m): Wide
 *    0.96m switchback staircase in the NE stairwell ascending smoothly from the
 *    1F fitting hall (0.16m) via a mid-landing (1.76m) to the 2F master armorer
 *    lounge and plate gallery (3.36m, >= 2.0m headroom throughout).
 *  - 2F Knight Plate Gallery & Inspection Balcony (3.36m): Standing gilded-steel
 *    armor racks, master armorer fitting desk, 16-slot plate vault chest, clearBox-
 *    excavated 2F South inspection balcony doorway, crimson velvet banners & drapes
 *    (clothParts), warm-amber arched windows (glassPanes), and night iron wall lamps.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_heavy_armor_fitting_hall';

const VS = 0.08;
const W = 152;
const H = 148;
const D = 128;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;

const PLAN_A = 24;
const PLAN_B = 130;
const PLAN_C = 20;
const PLAN_D = 96;
const MID_X = 77;
const MID_Z = 58;
const WALL_T = 4;

const GRADE = 0;
const FLOOR1_TOP = 2;       // 0.16m flagged granite fitting hall floor
const FLOOR2_SLAB_Y0 = 40;
const FLOOR2_SLAB_Y1 = 41;
const FLOOR2_TOP = 42;      // 3.36m 2F knight plate gallery & armorer lounge
const PLATE = 80;           // 6.40m main hall roof eave plate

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

// 3D waterLayout v2: Dry-carved granite quenching trough beside 1F West repair forge (zero baked water voxels)
export const WATER_LAYOUT_V2 = Object.freeze({
  version: 2,
  bakedWaterVoxels: false,
  basins: Object.freeze([
    Object.freeze({
      id: 'armory_forge_quenching_trough',
      shape: 'rect',
      minX: toX(31),
      maxX: toX(37),
      minZ: toZ(69),
      maxZ: toZ(77),
      floorY: toY(2),
      rimY: toY(7),
      surfaceY: toY(6),
      inlet: Object.freeze({ x: toX(31), y: toY(6), z: toZ(73) }),
      outlet: Object.freeze({ x: toX(37), y: toY(3), z: toZ(73) }),
    }),
  ]),
});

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
  doorW: +(25 * VS).toFixed(4),
  doorH: +(30 * VS).toFixed(4),
  waterLayout: WATER_LAYOUT_V2,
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
      clearWidthM: +(25 * VS).toFixed(4),
      clearHeightM: +(30 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_armory_workshop_door',
      side: 'rear',
      x: toX(MID_X),
      y: F1_M,
      z: toZ(PLAN_C),
      clearWidthM: +(17 * VS).toFixed(4),
      clearHeightM: +(28 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'upper_inspection_balcony_door',
      side: 'front',
      x: toX(MID_X),
      y: F2_M,
      z: toZ(PLAN_D),
      clearWidthM: +(19 * VS).toFixed(4),
      clearHeightM: +(28 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'fitting_hall_to_plate_gallery_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(116), y: F1_M, z: toZ(82) }),
      end: Object.freeze({ x: toX(104), y: F2_M, z: toZ(82) }),
      widthM: +(12 * VS).toFixed(4),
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
        min: Object.freeze({ x: toX(54), y: F2_M, z: toZ(PLAN_D) }),
        max: Object.freeze({ x: toX(100), y: PLATE_M, z: toZ(105) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'central_armor_fitting_dais', role: 'display', floor: 0, x: toX(MID_X), y: F1_M, z: toZ(MID_Z) }),
    Object.freeze({ id: 'west_repair_forge_anvil', role: 'workbench', floor: 0, x: toX(34), y: F1_M, z: toZ(MID_Z) }),
    Object.freeze({ id: 'upper_armorer_fitting_desk', role: 'desk', floor: 1, x: toX(56), y: F2_M, z: toZ(60) }),
    Object.freeze({ id: 'upper_plate_armor_vault', role: 'storage', floor: 1, x: toX(40), y: F2_M, z: toZ(78) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: MAT_SIGN,
    mode: 'hinge',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toX(99), toY(36), toZ(102)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_D + 8) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_D) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_D - 8) }) }),
    }),
    Object.freeze({
      id: 'armory_north_workshop_door_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_C - 6) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_C) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_C + 8) }) }),
    }),
    Object.freeze({
      id: 'armory_helm_shield_sign_socket',
      part: MAT_SIGN,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(99), y: F1_M, z: toZ(108) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(99), y: toY(30), z: toZ(102) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(99), y: F1_M, z: toZ(110) }) }),
    }),
    Object.freeze({
      id: 'armory_repair_anvil_station_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(42), y: F1_M, z: toZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(36), y: F1_M, z: toZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(44), y: F1_M, z: toZ(MID_Z) }) }),
    }),
    Object.freeze({
      id: 'armory_plate_vault_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(48), y: F2_M, z: toZ(78) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(42), y: F2_M, z: toZ(78) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(50), y: F2_M, z: toZ(78) }) }),
    }),
    Object.freeze({
      id: 'armory_quenching_trough_water_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(42), y: F1_M, z: toZ(73) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(37), y: toY(6), z: toZ(73) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(44), y: F1_M, z: toZ(73) }) }),
    }),
    Object.freeze({
      id: 'armory_portico_lanterns_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(60), y: F1_M, z: toZ(PLAN_D + 6) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(60), y: toY(26), z: toZ(PLAN_D + 2) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(60), y: F1_M, z: toZ(PLAN_D + 8) }) }),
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
      at: Object.freeze([toX(99), toY(30), toZ(102)]),
    }),
    Object.freeze({
      id: 'armory_repair_anvil_station',
      kind: 'station',
      domain: 'smithing',
      socket: 'armory_repair_anvil_station_socket',
      at: Object.freeze([toX(36), F1_M, toZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'armory_plate_vault',
      kind: 'storage',
      socket: 'armory_plate_vault_socket',
      accepts: Object.freeze(['armor', 'plate', 'helmet', 'gear']),
      slots: 16,
      at: Object.freeze([toX(42), F2_M, toZ(78)]),
    }),
    Object.freeze({
      id: 'armory_quenching_trough_water',
      kind: 'water',
      socket: 'armory_quenching_trough_water_socket',
      at: Object.freeze([toX(37), toY(6), toZ(73)]),
    }),
    Object.freeze({
      id: 'armory_portico_lanterns',
      kind: 'light',
      socket: 'armory_portico_lanterns_socket',
      at: Object.freeze([toX(60), toY(26), toZ(PLAN_D + 2)]),
    }),
  ]),
});

// Copperanvil Heavy Armory Palette (cold iron, deep steel, granite, crimson velvet, warm bronze gold)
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

function graniteTone(x, y, z) {
  return ((((x / 6) | 0) + ((y / 4) | 0) + ((z / 6) | 0)) & 1) === 0 ? PAL.plinthA : PAL.plinthB;
}

function flagstoneTone(x, _y, z) {
  return ((((x / 6) | 0) + ((z / 6) | 0)) & 1) === 0 ? PAL.cobbleA : PAL.cobbleB;
}

function wallStoneTone(x, y, z) {
  return ((((x / 8) | 0) + ((y / 6) | 0) + ((z / 8) | 0)) % 3) === 0 ? PAL.wallSecondary : PAL.wallPrimary;
}

function slateTone(x, y, _z) {
  return ((((x / 6) | 0) + ((y / 2) | 0)) & 1) === 0 ? PAL.roofMain : PAL.roofAlt;
}

function brickTone(x, y, z) {
  return ((((x / 4) | 0) + ((y / 2) | 0) + ((z / 4) | 0)) & 1) === 0 ? PAL.chimneyBrick : PAL.chimneyBrickAlt;
}

function addPlateArmorMannequin(g, cx, y0, cz, gilded = false) {
  const plateColor = gilded ? PAL.metalBronze : PAL.steelPlate;
  // Heavy wooden cross-base & stand post
  g.box(cx - 2, y0, cz - 2, cx + 2, y0 + 1, cz + 2, PAL.timberDark);
  g.box(cx, y0 + 2, cz, cx, y0 + 8, cz, PAL.timberDark);
  // Armored greaves & cuirass breastplate
  g.box(cx - 2, y0 + 8, cz - 1, cx + 2, y0 + 16, cz + 1, plateColor, MAT_METAL);
  // Broad pauldrons
  g.box(cx - 3, y0 + 14, cz - 1, cx + 3, y0 + 16, cz + 1, PAL.steelDark, MAT_METAL);
  // Great helm
  g.box(cx - 1, y0 + 17, cz - 1, cx + 1, y0 + 20, cz + 1, plateColor, MAT_METAL);
}

/**
 * 1. Grounded Dark-Granite Plinth, 1F Armor Fitting Hall, Showcase Bay Windows & Signboard.
 */
function buildGroundHallAndShowcase(g, isLod1) {
  // Grounded heavy dark-granite foundation & flagged floor (`y = 0..1`, minY = 0)
  g.box(PLAN_A - 8, 0, PLAN_C - 4, PLAN_B + 4, 0, PLAN_D + 12, PAL.plinthB);
  g.box(PLAN_A - 6, 1, PLAN_C - 2, PLAN_B + 2, 1, PLAN_D + 10, flagstoneTone);

  // 1F Heavy Dressed-Stone Perimeter Walls (`y = 2..39`)
  g.box(PLAN_A, 2, PLAN_D - WALL_T + 1, PLAN_B, 15, PLAN_D, graniteTone);
  g.box(PLAN_A, 16, PLAN_D - WALL_T + 1, PLAN_B, 17, PLAN_D, PAL.plinthTrim);
  g.box(PLAN_A, 18, PLAN_D - WALL_T + 1, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, wallStoneTone);

  g.box(PLAN_A, 2, PLAN_C, PLAN_B, 15, PLAN_C + WALL_T - 1, graniteTone);
  g.box(PLAN_A, 16, PLAN_C, PLAN_B, 17, PLAN_C + WALL_T - 1, PAL.plinthTrim);
  g.box(PLAN_A, 18, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_C + WALL_T - 1, wallStoneTone);

  g.box(PLAN_A, 2, PLAN_C, PLAN_A + WALL_T - 1, 15, PLAN_D, graniteTone);
  g.box(PLAN_A, 16, PLAN_C, PLAN_A + WALL_T - 1, 17, PLAN_D, PAL.plinthTrim);
  g.box(PLAN_A, 18, PLAN_C, PLAN_A + WALL_T - 1, FLOOR2_SLAB_Y0 - 1, PLAN_D, wallStoneTone);

  g.box(PLAN_B - WALL_T + 1, 2, PLAN_C, PLAN_B, 15, PLAN_D, graniteTone);
  g.box(PLAN_B - WALL_T + 1, 16, PLAN_C, PLAN_B, 17, PLAN_D, PAL.plinthTrim);
  g.box(PLAN_B - WALL_T + 1, 18, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, wallStoneTone);

  // Corner heavy dressed-stone quoins & iron-strapped pilasters
  for (const qx of [PLAN_A, PLAN_B - 4]) {
    for (const qz of [PLAN_C, PLAN_D - 4]) {
      g.box(qx, 2, qz, qx + 4, FLOOR2_SLAB_Y0 - 1, qz + 4, PAL.wallQuoin);
    }
  }

  // Clear South Vaulted Main Entrance Portal (`x = 65..89, y = 2..31`, 25v = 2.00m wide, 30v = 2.40m tall)
  g.clearBox(MID_X - 12, FLOOR1_TOP, PLAN_D - WALL_T - 1, MID_X + 12, 31, PLAN_D + 3);
  // Heavy grey-stone entrance portico piers & arched lintel
  g.box(MID_X - 15, 2, PLAN_D - 1, MID_X - 13, 33, PLAN_D + 3, PAL.plinthTrim);
  g.box(MID_X + 13, 2, PLAN_D - 1, MID_X + 15, 33, PLAN_D + 3, PAL.plinthTrim);
  g.box(MID_X - 15, 32, PLAN_D - 1, MID_X + 15, 35, PLAN_D + 3, PAL.plinthTrim);
  g.box(MID_X - 14, 34, PLAN_D + 2, MID_X + 14, 35, PLAN_D + 4, PAL.metalIron, MAT_METAL);

  // Clear North Rear Repair-Workshop Doorway (`x = 69..85, y = 2..29`, 17v = 1.36m wide, 28v = 2.24m tall)
  g.clearBox(MID_X - 8, FLOOR1_TOP, PLAN_C - 2, MID_X + 8, 29, PLAN_C + WALL_T + 1);
  g.box(MID_X - 10, 2, PLAN_C - 1, MID_X - 9, 30, PLAN_C + 1, PAL.plinthTrim);
  g.box(MID_X + 9, 2, PLAN_C - 1, MID_X + 10, 30, PLAN_C + 1, PAL.plinthTrim);
  g.box(MID_X - 10, 30, PLAN_C - 1, MID_X + 10, 32, PLAN_C + 1, PAL.plinthTrim);

  // Twin Projecting South Showcase Bay Windows (`x = 34..54` & `x = 100..120`, `z = PLAN_D..PLAN_D + 6`)
  for (const [bx0, bx1] of [[34, 54], [100, 120]]) {
    g.box(bx0, 2, PLAN_D, bx1, 9, PLAN_D + 6, graniteTone);
    g.box(bx0, 10, PLAN_D, bx1, 10, PLAN_D + 6, PAL.plinthTrim);
    g.box(bx0, 32, PLAN_D, bx1, 34, PLAN_D + 6, PAL.metalIron, MAT_METAL);
    g.box(bx0, 11, PLAN_D + 5, bx0 + 1, 31, PLAN_D + 6, PAL.metalIron, MAT_METAL);
    g.box(bx1 - 1, 11, PLAN_D + 5, bx1, 31, PLAN_D + 6, PAL.metalIron, MAT_METAL);
    // Clear inner showcase recess & place standing steel plate-armor mannequin inside
    g.clearBox(bx0 + 2, 11, PLAN_D - WALL_T + 1, bx1 - 2, 31, PLAN_D + 4);
    addPlateArmorMannequin(g, Math.round((bx0 + bx1) * 0.5), 11, PLAN_D + 2, bx0 > MID_X);
  }

  // 1F Recessed High Arched Stone Windows on North & East walls
  for (const wx of [40, 104]) {
    g.clearBox(wx, 18, PLAN_C - 1, wx + 10, 32, PLAN_C + WALL_T);
    g.box(wx - 1, 17, PLAN_C - 1, wx + 11, 17, PLAN_C + 2, PAL.plinthTrim);
  }
  for (const wz of [36, 72]) {
    g.clearBox(PLAN_B - WALL_T, 18, wz, PLAN_B + 1, 32, wz + 9);
    g.box(PLAN_B - 1, 17, wz - 1, PLAN_B + 2, 17, wz + 10, PAL.plinthTrim);
  }

  // South Portico Flanking Forged-Iron Wall Lanterns (`x = 60`, `x = 94`, `z = PLAN_D + 2`)
  for (const lx of [60, 94]) {
    g.box(lx, 28, PLAN_D, lx + 2, 29, PLAN_D + 4, PAL.metalIron, MAT_METAL);
    g.box(lx, 23, PLAN_D + 2, lx + 2, 28, PLAN_D + 4, PAL.metalIron, MAT_METAL);
    g.box(lx + 1, 24, PLAN_D + 3, lx + 1, 26, PLAN_D + 3, PAL.windowGlow, MAT_LAMP);
  }

  // Cantilevered Wrought-Iron Swinging Helm-and-Shield Signboard (`MAT_SIGN`, kinetic hinge)
  g.box(92, 35, PLAN_D + 2, 92, 37, PLAN_D + 6, PAL.metalIron, MAT_METAL);
  g.box(92, 36, PLAN_D + 5, 102, 37, PLAN_D + 6, PAL.metalIron, MAT_METAL);
  // Swinging iron bracket & sculpted gilded-steel heater shield + knight helm (`MAT_SIGN`)
  g.box(98, 33, PLAN_D + 5, 100, 36, PLAN_D + 6, PAL.metalIron, MAT_SIGN);
  g.box(96, 26, PLAN_D + 5, 102, 32, PLAN_D + 6, PAL.steelDark, MAT_SIGN);
  g.box(97, 27, PLAN_D + 5, 101, 31, PLAN_D + 7, PAL.metalBronze, MAT_SIGN);
  g.box(98, 31, PLAN_D + 5, 100, 33, PLAN_D + 7, PAL.steelPlate, MAT_SIGN);

  // 1F Interior Furnishings (Clear of NE stairwell `x = 98..122, z = 26..82`)
  // Central Crimson-Carpeted Armor Fitting Dais (`x = 66..86, z = 54..66, y = 2`, 1v low step)
  g.box(66, 2, 54, 86, 2, 66, PAL.crimsonVelvet);
  // Standing Full-Length Bronze Mirror beside dais (`x = 87..89, z = 56..64, y = 2..24`)
  g.box(87, 2, 56, 89, 24, 64, PAL.metalBronze, MAT_METAL);
  g.box(87, 4, 57, 87, 22, 63, PAL.steelPlate, MAT_METAL);
  // Forged-Iron Repair Anvil (`x = 32..36, z = 56..60, y = 2..9`)
  g.box(32, 2, 56, 36, 5, 60, PAL.timberDark);
  g.box(31, 6, 57, 37, 9, 59, PAL.metalIron, MAT_METAL);
  // Dry-Carved Granite Quenching Trough beside anvil (`x = 30..38, z = 68..78`, exported via WATER_LAYOUT_V2)
  g.box(30, 2, 68, 38, 7, 78, graniteTone);
  g.clearBox(31, 3, 69, 37, 7, 77);
  // Standing Armor Display Racks along North-West hall wall (`x = 46, 58, z = 30`)
  if (!isLod1) {
    addPlateArmorMannequin(g, 46, 2, 30, false);
    addPlateArmorMannequin(g, 58, 2, 30, true);
  }
}

/**
 * 2. West Armor-Repair Forge Fireplace & Continuous Hollow Chimney Flue.
 */
function buildWestRepairForgeAndChimney(g, isLod1) {
  const cz0 = MID_Z - 7;
  const cz1 = MID_Z + 7;
  // Battered granite hearth base (`x = 16..24, y = 2..46`)
  g.box(16, 2, cz0, PLAN_A, 46, cz1, graniteTone);
  g.box(15, 15, cz0 - 1, PLAN_A + 1, 16, cz1 + 1, PAL.plinthTrim);
  // Upper brick-and-stone forge chimney rising cleanly past dark-slate roof (`y = 47..134`)
  g.box(17, 47, cz0 + 2, PLAN_A - 1, 132, cz1 - 2, brickTone);
  g.box(16, 133, cz0 + 1, PLAN_A, 135, cz1 - 1, PAL.plinthTrim);
  if (!isLod1) {
    for (const cy of [66, 92, 118]) {
      g.box(16, cy, cz0 + 1, PLAN_A, cy + 1, cz1 - 1, PAL.metalIron, MAT_METAL);
    }
  }
  // Genuine continuous hollow smoke flue (`x = 19..21, z = MID_Z - 2..MID_Z + 2, y = 6..135`)
  g.clearBox(19, 6, MID_Z - 2, 21, 135, MID_Z + 2);
  // 1F Forge hearth firebox opening East (`x = 20..27, z = MID_Z - 3..MID_Z + 3, y = 3..14`)
  g.clearBox(20, 3, MID_Z - 3, PLAN_A + 3, 14, MID_Z + 3);
  // Glowing repair-forge coals (`y = 3..4`)
  g.box(19, 3, MID_Z - 2, 22, 4, MID_Z + 2, PAL.hearthGlow, MAT_LAMP);
}

/**
 * 3. Floor 2 Knight Plate Display Gallery, South Inspection Balcony & Stepped Slate Gable Roof.
 */
function buildUpperPlateGalleryAndRoof(g, isLod1) {
  // Floor 2 Heavy Flagstone & Oak Deck (`y = 40..41`) + South Inspection Balcony (`x = 54..100, z = 96..105`)
  g.box(PLAN_A - 1, FLOOR2_SLAB_Y0, PLAN_C - 1, PLAN_B + 1, FLOOR2_SLAB_Y1, PLAN_D + 1, PAL.timberLight);
  g.box(54, FLOOR2_SLAB_Y0, PLAN_D, 100, FLOOR2_SLAB_Y1, 105, PAL.plinthTrim);
  // Carved oak corbels supporting 2F jetty
  for (const cx of [32, 54, 100, 122]) {
    g.box(cx, 37, PLAN_D + 1, cx + 2, 39, PLAN_D + 2, PAL.timberDark);
    g.box(cx, 37, PLAN_C - 2, cx + 2, 39, PLAN_C - 1, PAL.timberDark);
  }

  // 2F Half-Timbered Dressed-Stone Walls (`y = 42..79`)
  g.box(PLAN_A, FLOOR2_TOP, PLAN_D - WALL_T + 1, PLAN_B, PLATE - 1, PLAN_D, wallStoneTone);
  g.box(PLAN_A, FLOOR2_TOP, PLAN_C, PLAN_B, PLATE - 1, PLAN_C + WALL_T - 1, wallStoneTone);
  g.box(PLAN_A, FLOOR2_TOP, PLAN_C, PLAN_A + WALL_T - 1, PLATE - 1, PLAN_D, wallStoneTone);
  g.box(PLAN_B - WALL_T + 1, FLOOR2_TOP, PLAN_C, PLAN_B, PLATE - 1, PLAN_D, wallStoneTone);

  // Dark-oak half-timbering bands & studs on 2F
  g.box(PLAN_A - 1, 58, PLAN_C - 1, PLAN_B + 1, 60, PLAN_C, PAL.timberDark);
  g.box(PLAN_A - 1, 58, PLAN_D, PLAN_B + 1, 60, PLAN_D + 1, PAL.timberDark);
  g.box(PLAN_A - 1, 58, PLAN_C, PLAN_A, 60, PLAN_D, PAL.timberDark);
  g.box(PLAN_B, 58, PLAN_C, PLAN_B + 1, 60, PLAN_D, PAL.timberDark);
  for (const tx of [PLAN_A, 44, 62, 92, 110, PLAN_B - 2]) {
    g.box(tx, FLOOR2_TOP, PLAN_C - 1, tx + 2, PLATE - 1, PLAN_C, PAL.timberDark);
    g.box(tx, FLOOR2_TOP, PLAN_D, tx + 2, PLATE - 1, PLAN_D + 1, PAL.timberDark);
  }

  // Clear 2F South Inspection Balcony Archway (`x = 68..86, y = 42..69`, 19v = 1.52m wide, 28v = 2.24m tall)
  g.clearBox(MID_X - 9, FLOOR2_TOP, PLAN_D - WALL_T - 1, MID_X + 9, 69, PLAN_D + 2);
  g.box(MID_X - 11, FLOOR2_TOP, PLAN_D - 1, MID_X - 10, 70, PLAN_D + 1, PAL.plinthTrim);
  g.box(MID_X + 10, FLOOR2_TOP, PLAN_D - 1, MID_X + 11, 70, PLAN_D + 1, PAL.plinthTrim);
  g.box(MID_X - 11, 70, PLAN_D - 1, MID_X + 11, 72, PLAN_D + 1, PAL.plinthTrim);

  // 2F South Balcony Stone-and-Iron Parapet Balustrade (`x = 54..100, z = 104..105`)
  g.box(54, 51, 104, 100, 53, 105, PAL.metalIron, MAT_METAL);
  g.box(54, 51, PLAN_D, 55, 53, 105, PAL.metalIron, MAT_METAL);
  g.box(99, 51, PLAN_D, 100, 53, 105, PAL.metalIron, MAT_METAL);
  for (let px = 54; px <= 100; px += 6) {
    g.box(px, FLOOR2_TOP, 104, px + 1, 51, 105, PAL.plinthTrim);
  }
  // 2F Balcony night iron lanterns (`x = 62`, `x = 92`)
  for (const lx of [62, 92]) {
    g.box(lx, 54, 104, lx + 1, 59, 105, PAL.metalIron, MAT_METAL);
    g.box(lx, 56, 104, lx + 1, 58, 105, PAL.windowGlow, MAT_LAMP);
  }

  // 2F Recessed Warm-Amber Arched Windows (South, North, East)
  for (const wx of [34, 108]) {
    g.clearBox(wx, 52, PLAN_D - WALL_T, wx + 10, 66, PLAN_D + 1);
    g.clearBox(wx, 52, PLAN_C - 1, wx + 10, 66, PLAN_C + WALL_T);
  }
  for (const wz of [36, 72]) {
    g.clearBox(PLAN_B - WALL_T, 52, wz, PLAN_B + 1, 66, wz + 9);
  }

  // Interior 2F Knight Plate Gallery Furnishings (West & Central half, clear of NE stairwell)
  // Standing gilded & steel knight armor stands along North gallery (`x = 38, 56, 74, z = 30`)
  addPlateArmorMannequin(g, 38, FLOOR2_TOP, 30, true);
  addPlateArmorMannequin(g, 56, FLOOR2_TOP, 30, false);
  addPlateArmorMannequin(g, 74, FLOOR2_TOP, 30, true);
  // Master Armorer Rivet & Strap Fitting Desk (`x = 46..68, z = 56..64`)
  g.box(46, FLOOR2_TOP, 56, 68, 50, 64, PAL.timberDark);
  g.box(45, 51, 55, 69, 52, 65, PAL.timberLight);
  g.box(55, 53, 59, 57, 55, 61, PAL.metalBronze, MAT_METAL);
  g.box(56, 56, 60, 56, 57, 60, PAL.windowGlow, MAT_LAMP);
  // Heavy Iron-Banded Plate Armor Vault Chest (`x = 34..44, z = 74..82`)
  g.box(34, FLOOR2_TOP, 74, 44, 50, 82, PAL.timberDark);
  g.box(34, 46, 74, 44, 47, 82, PAL.metalIron, MAT_METAL);
  g.box(43, 48, 77, 44, 50, 79, PAL.metalBronze, MAT_METAL);

  // Dark-Slate Steep Gable Roof (`z = 15..102`, ridge along `z = 58`, thick = 3)
  const roofHalfZ = 44;
  const roofRise = 35;
  const roofMidZ = 58;
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const ry = PLATE + Math.round(((roofHalfZ - dz) / roofHalfZ) * roofRise);
    const zN = roofMidZ - dz;
    const zS = roofMidZ + dz;
    g.box(PLAN_A - 4, ry, zN, PLAN_B + 4, ry + 2, zN, slateTone);
    g.box(PLAN_A - 4, ry, zS, PLAN_B + 4, ry + 2, zS, slateTone);
    if (zN >= PLAN_C && zN <= PLAN_D) {
      g.box(PLAN_A, PLATE, zN, PLAN_A + 2, ry, zN, wallStoneTone);
      g.box(PLAN_B - 2, PLATE, zN, PLAN_B, ry, zN, wallStoneTone);
    }
    if (zS >= PLAN_C && zS <= PLAN_D) {
      g.box(PLAN_A, PLATE, zS, PLAN_A + 2, ry, zS, wallStoneTone);
      g.box(PLAN_B - 2, PLATE, zS, PLAN_B, ry, zS, wallStoneTone);
    }
    if (!isLod1) {
      g.box(PLAN_A - 5, ry - 1, zN, PLAN_A - 4, ry + 3, zN, PAL.plinthTrim);
      g.box(PLAN_A - 5, ry - 1, zS, PLAN_A - 4, ry + 3, zS, PAL.plinthTrim);
      g.box(PLAN_B + 4, ry - 1, zN, PLAN_B + 5, ry + 3, zN, PAL.plinthTrim);
      g.box(PLAN_B + 4, ry - 1, zS, PLAN_B + 5, ry + 3, zS, PAL.plinthTrim);
    }
  }
  g.box(PLAN_A - 5, PLATE + roofRise + 1, roofMidZ - 2, PLAN_B + 5, PLATE + roofRise + 4, roofMidZ + 2, PAL.roofRidge);
}

/**
 * 4. Continuous Walkable 1:2 Switchback Stone-and-Oak Staircase in NE Stairwell (0.16m -> 3.36m).
 */
function buildSwitchbackStaircase(g) {
  // Carve full Floor 2 stairwell opening (`x = 98..122, z = 26..81, y = 40..41`) for >= 2.0m headroom
  g.clearBox(98, FLOOR2_SLAB_Y0, 26, 122, FLOOR2_SLAB_Y1, 81);

  // Flight 1: East run ascending South-to-North (`x = 111..122`, 12v = 0.96m wide, 20 steps, 1:2 slope)
  for (let s = 0; s < 20; s += 1) {
    const z1 = 82 - s * 2;
    const z0 = z1 - 2;
    const sy = FLOOR1_TOP + s;
    const baseY = Math.max(2, sy - 3);
    g.box(111, baseY, z0, 122, Math.max(baseY, sy - 1), z1, PAL.plinthA);
    g.box(111, sy, z0, 122, sy, z1, PAL.plinthTrim);
  }

  // Mid-Landing (`x = 98..122, z = 26..42, y = 20..21`, top = 22 = 1.76m)
  g.box(98, 19, 26, 122, 20, 42, PAL.plinthA);
  g.box(98, 21, 26, 122, 21, 42, PAL.plinthTrim);
  for (const [px, pz] of [[98, 26], [120, 26], [98, 40], [120, 40]]) {
    g.box(px, 2, pz, px + 2, 19, pz + 2, PAL.plinthA);
  }

  // Flight 2: West run ascending North-to-South (`x = 98..109`, 12v = 0.96m wide, 20 steps, 1:2 slope)
  for (let s = 0; s < 20; s += 1) {
    const z0 = 42 + s * 2;
    const z1 = z0 + 2;
    const sy = 22 + s;
    const baseY = Math.max(20, sy - 3);
    g.box(98, baseY, z0, 109, Math.max(baseY, sy - 1), z1, PAL.plinthA);
    g.box(98, sy, z0, 109, sy, z1, PAL.plinthTrim);
  }

  // Central divider iron post & 2F stairwell safety balustrades (leaving top landing `x = 98..109, z = 82` open)
  g.box(110, 2, 42, 110, 52, 43, PAL.metalIron, MAT_METAL);
  g.box(97, FLOOR2_TOP, 26, 97, 52, 81, PAL.metalIron, MAT_METAL);
  g.box(110, FLOOR2_TOP, 82, 122, 52, 82, PAL.metalIron, MAT_METAL);
  g.box(96, 51, 26, 97, 52, 82, PAL.timberDark);
  g.box(110, 51, 82, 122, 52, 83, PAL.timberDark);
}

function buildGlassPanes() {
  const panes = [];
  // 1F Twin Front Showcase Bay Windows (`x = 34..54`, `x = 100..120`, `z = PLAN_D + 5.5`)
  for (const bx of [44, 110]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(bx), toY(21), toZ(PLAN_D + 5.6)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(17 * VS).toFixed(4), +(20 * VS).toFixed(4)]),
        tint: 0xf2bc6a,
      })
    );
  }
  // 1F North & East arched stone windows
  for (const wx of [45, 109]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(wx), toY(25), toZ(PLAN_C + 1.5)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(10.5 * VS).toFixed(4), +(14.5 * VS).toFixed(4)]),
        tint: 0xf2bc6a,
      })
    );
  }
  for (const wz of [40.5, 76.5]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(PLAN_B - 1.5), toY(25), toZ(wz)]),
        rotation: Object.freeze([0, Math.PI * 0.5, 0]),
        size: Object.freeze([+(9.5 * VS).toFixed(4), +(14.5 * VS).toFixed(4)]),
        tint: 0xf2bc6a,
      })
    );
  }
  // 2F South, North & East windows
  for (const wx of [39, 113]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(wx), toY(59), toZ(PLAN_D - 1.5)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(10.5 * VS).toFixed(4), +(14.5 * VS).toFixed(4)]),
        tint: 0xffc875,
      }),
      Object.freeze({
        position: Object.freeze([toX(wx), toY(59), toZ(PLAN_C + 1.5)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(10.5 * VS).toFixed(4), +(14.5 * VS).toFixed(4)]),
        tint: 0xffc875,
      })
    );
  }
  for (const wz of [40.5, 76.5]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(PLAN_B - 1.5), toY(59), toZ(wz)]),
        rotation: Object.freeze([0, Math.PI * 0.5, 0]),
        size: Object.freeze([+(9.5 * VS).toFixed(4), +(14.5 * VS).toFixed(4)]),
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
      position: Object.freeze([toX(58), toY(72), toZ(PLAN_D + 1.2)]),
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
      position: Object.freeze([toX(96), toY(72), toZ(PLAN_D + 1.2)]),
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
      position: Object.freeze([toX(66), toY(26), toZ(54)]),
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
      position: Object.freeze([toX(86), toY(26), toZ(54)]),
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

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  buildGroundHallAndShowcase(g, isLod1);
  buildWestRepairForgeAndChimney(g, isLod1);
  buildUpperPlateGalleryAndRoof(g, isLod1);
  buildSwitchbackStaircase(g);

  effectiveCtx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, effectiveCtx, {
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: buildGlassPanes(),
    clothParts: buildClothParts(),
    kineticParts,
    waterLayout: WATER_LAYOUT_V2,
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
  handle.waterLayout = WATER_LAYOUT_V2;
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
  WATER_LAYOUT_V2,
  build,
};
