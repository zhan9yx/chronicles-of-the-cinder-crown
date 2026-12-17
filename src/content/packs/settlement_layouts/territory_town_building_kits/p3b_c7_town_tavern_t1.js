/**
 * Phase 3 (S2_PHASE3) Wave P3B32 Seat 4 - Warm-Timber Country Tavern (Tier 1)
 * (c7_town_tavern_t1 / 城镇一级原木酒馆)
 *
 * Independent standalone Voxel V3 architecture module:
 *  - Grounded Fieldstone Plinth & Rain-Sheltered Front Porch (0.16m): Grounded
 *    fieldstone base (minY = 0, groundOffsetY = 0), timber front porch with oak
 *    ale barrels, benches, striped crimson-and-cream awning (clothParts), and a
 *    cantilevered forged-iron swinging ale-barrel signboard (named child mesh
 *    tavern_t1_ale_signboard driven by kineticParts hinge).
 *  - Taproom Hearth Hall & Continuous-Flue West Fireplace: clearBox-excavated
 *    South main tavern doorway and North kitchen/cellar doorway (zero glass),
 *    monumental West fieldstone hearth with glowing embers and continuous hollow
 *    chimney flue rising past the brick-red clay-shingle roof, oak taproom bar
 *    counter with brass taps & candle lamps, ale larder (12 storage slots), and
 *    dining tables.
 *  - Continuous 1:2 Switchback Oak Staircase (0.16m -> 3.36m): Wide 0.96m
 *    switchback oak staircase climbing smoothly from the 1F taproom (0.16m) via
 *    a mid-landing (1.76m) to the 2F traveler guest loft (3.36m, >= 2.0m headroom).
 *  - Upper Half-Timbered Guest Loft & Balcony (3.36m): Jettied warm-cream plaster
 *    and dark oak half-timber upper story with forest-green shutters, flower boxes,
 *    warm-amber recessed windows (glassPanes), traveler beds, clearBox-excavated
 *    2F South balcony doorway, and night porch/bar/hearth warm lighting.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_town_tavern_t1';

const VS = 0.08;
const W = 148;
const H = 144;
const D = 128;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;

const PLAN_A = 24;
const PLAN_B = 128;
const PLAN_C = 20;
const PLAN_D = 96;
const PORCH_D = 110;
const MID_X = 76;
const MID_Z = 58;
const WALL_T = 4;

const GRADE = 0;
const FLOOR1_TOP = 2;       // 0.16m fieldstone & oak taproom floor
const FLOOR2_SLAB_Y0 = 40;
const FLOOR2_SLAB_Y1 = 41;
const FLOOR2_TOP = 42;      // 3.36m 2F traveler guest corridor & loft
const PLATE = 80;           // 6.40m roof eave plate

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';
const MAT_SIGN = 'tavern_t1_ale_signboard';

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
  d: PORCH_D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  name: '城镇一级原木酒馆',
  nameEn: 'Warm-Timber Country Tavern (Tier 1)',
  districtId: 'territory_town_hospitality_tavern',
  buildingRole: 'territory_tavern_t1',
  tier: 1,
  paletteKey: 'tavern_warm_timber_amber_brick',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PORCH_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([W, H, D]),
  minY: 0,
  doorW: +(23 * VS).toFixed(4),
  doorH: +(30 * VS).toFixed(4),
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PORCH_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_tavern_main_portal',
      side: 'front',
      x: toX(MID_X),
      y: F1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(23 * VS).toFixed(4),
      clearHeightM: +(30 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_tavern_kitchen_door',
      side: 'rear',
      x: toX(MID_X),
      y: F1_M,
      z: toZ(PLAN_C),
      clearWidthM: +(17 * VS).toFixed(4),
      clearHeightM: +(28 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'upper_guest_balcony_door',
      side: 'front',
      x: toX(MID_X),
      y: F2_M,
      z: toZ(PLAN_D),
      clearWidthM: +(17 * VS).toFixed(4),
      clearHeightM: +(28 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'taproom_to_guest_loft_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(38), y: F1_M, z: toZ(82) }),
      end: Object.freeze({ x: toX(50), y: F2_M, z: toZ(82) }),
      widthM: +(12 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'tavern_hearth_taproom_1f',
      name: '一层壁炉吧台饮酒大厅',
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
      id: 'front_rain_porch_entry_1f',
      name: '南向遮雨木构门廊',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(FLOOR2_SLAB_Y0),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(46), y: F1_M, z: toZ(PLAN_D) }),
        max: Object.freeze({ x: toX(106), y: toY(FLOOR2_SLAB_Y0), z: toZ(PORCH_D) }),
      }),
    }),
    Object.freeze({
      id: 'traveller_guest_loft_2f',
      name: '二层旅人客房阁楼与走廊',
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
      id: 'upper_porch_balcony_2f',
      name: '二层木栏观景阳台',
      floor: 1,
      floorY: F2_M,
      ceilingY: PLATE_M,
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(54), y: F2_M, z: toZ(PLAN_D) }),
        max: Object.freeze({ x: toX(98), y: PLATE_M, z: toZ(106) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'tavern_taproom_bar_counter', role: 'counter', floor: 0, x: toX(100), y: F1_M, z: toZ(38) }),
    Object.freeze({ id: 'west_stone_hearth', role: 'hearth', floor: 0, x: toX(26), y: F1_M, z: toZ(MID_Z) }),
    Object.freeze({ id: 'east_ale_keg_larder', role: 'storage', floor: 0, x: toX(118), y: F1_M, z: toZ(34) }),
    Object.freeze({ id: 'upper_traveler_bed_east', role: 'bed', floor: 1, x: toX(108), y: F2_M, z: toZ(42) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: MAT_SIGN,
    mode: 'hinge',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toX(112), toY(34), toZ(106)]),
    amplitude: 0.16,
    speed: 1.55,
  }),
]);

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({
    kind: 'chest',
    slots: 12,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'tavern_south_main_door_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PORCH_D + 4) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_D) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_D - 8) }) }),
    }),
    Object.freeze({
      id: 'tavern_north_kitchen_door_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_C - 6) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_C) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_C + 8) }) }),
    }),
    Object.freeze({
      id: 'tavern_ale_signboard_socket',
      part: MAT_SIGN,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(112), y: F1_M, z: toZ(112) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(112), y: toY(28), z: toZ(106) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(112), y: F1_M, z: toZ(114) }) }),
    }),
    Object.freeze({
      id: 'tavern_taproom_counter_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(100), y: F1_M, z: toZ(48) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(100), y: F1_M, z: toZ(42) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(100), y: F1_M, z: toZ(50) }) }),
    }),
    Object.freeze({
      id: 'tavern_ale_larder_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(114), y: F1_M, z: toZ(44) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(118), y: F1_M, z: toZ(36) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(112), y: F1_M, z: toZ(46) }) }),
    }),
    Object.freeze({
      id: 'tavern_guest_bed_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(98), y: F2_M, z: toZ(44) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(106), y: F2_M, z: toZ(42) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(96), y: F2_M, z: toZ(44) }) }),
    }),
    Object.freeze({
      id: 'tavern_porch_lanterns_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(60), y: F1_M, z: toZ(PORCH_D) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(60), y: toY(26), z: toZ(PORCH_D - 2) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(60), y: F1_M, z: toZ(PORCH_D + 2) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'tavern_south_main_door',
      kind: 'door',
      socket: 'tavern_south_main_door_socket',
      at: Object.freeze([toX(MID_X), F1_M, toZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'tavern_north_kitchen_door',
      kind: 'door',
      socket: 'tavern_north_kitchen_door_socket',
      at: Object.freeze([toX(MID_X), F1_M, toZ(PLAN_C)]),
    }),
    Object.freeze({
      id: 'tavern_ale_signboard',
      kind: 'control',
      socket: 'tavern_ale_signboard_socket',
      node: MAT_SIGN,
      at: Object.freeze([toX(112), toY(28), toZ(106)]),
    }),
    Object.freeze({
      id: 'tavern_taproom_counter',
      kind: 'counter',
      socket: 'tavern_taproom_counter_socket',
      at: Object.freeze([toX(100), F1_M, toZ(42)]),
    }),
    Object.freeze({
      id: 'tavern_ale_larder',
      kind: 'storage',
      socket: 'tavern_ale_larder_socket',
      accepts: Object.freeze(['food', 'drink', 'ingredient', 'supply']),
      slots: 12,
      at: Object.freeze([toX(118), F1_M, toZ(36)]),
    }),
    Object.freeze({
      id: 'tavern_guest_bed',
      kind: 'rest',
      socket: 'tavern_guest_bed_socket',
      at: Object.freeze([toX(106), F2_M, toZ(42)]),
    }),
    Object.freeze({
      id: 'tavern_porch_lanterns',
      kind: 'light',
      socket: 'tavern_porch_lanterns_socket',
      at: Object.freeze([toX(60), toY(26), toZ(PORCH_D - 2)]),
    }),
  ]),
});

// Warm Country Tavern Palette (fieldstone, cream plaster, aged oak, brick-red clay shingle, forest shutters, amber glow)
const PAL = Object.freeze({
  plinthDark: 0x57524b,
  plinthMid: 0x6f685f,
  stoneMain: 0x867e72,
  stoneLight: 0x9e9587,
  stoneTrim: 0xb1a898,
  plasterBase: 0xe3d6bd,
  plasterWarm: 0xd5c6a8,
  timberDark: 0x452d1d,
  timberMid: 0x66442a,
  timberLight: 0x875d3b,
  plankA: 0x7c5737,
  plankB: 0x6c4a2e,
  shingleA: 0x7d3b2b,
  shingleB: 0x693022,
  shingleRidge: 0x4d2217,
  shutterGreen: 0x3b5941,
  flowerBox: 0x8f4c32,
  foliage: 0x4b7438,
  blossom: 0xd47d3e,
  ironDark: 0x2c2f34,
  brassGold: 0xc29346,
  amberGlow: 0xffc668,
  hearthEmber: 0xe86b2c,
  clothCrimson: 0x98302a,
  clothCream: 0xe4d5b2,
  clothGold: 0xc89a42,
});

function stoneTone(x, y, z) {
  const h = (((x / 6) | 0) + ((y / 4) | 0) + ((z / 6) | 0)) % 3;
  if (h === 0) return PAL.plinthMid;
  if (h === 1) return PAL.stoneMain;
  return PAL.stoneLight;
}

function plasterTone(x, y, z) {
  return ((((x / 8) | 0) + ((y / 6) | 0) + ((z / 8) | 0)) % 3) === 0 ? PAL.plasterWarm : PAL.plasterBase;
}

function plankTone(x, _y, z) {
  return ((((x / 6) | 0) + ((z / 4) | 0)) & 1) === 0 ? PAL.plankA : PAL.plankB;
}

function shingleTone(x, y, _z) {
  return ((((x / 6) | 0) + ((y / 2) | 0)) & 1) === 0 ? PAL.shingleA : PAL.shingleB;
}

function addOakBarrel(g, cx, y0, cz) {
  g.box(cx - 2, y0, cz - 2, cx + 2, y0 + 7, cz + 2, PAL.timberMid);
  g.box(cx - 3, y0 + 2, cz - 2, cx + 3, y0 + 5, cz + 2, PAL.timberLight);
  g.box(cx - 2, y0 + 2, cz - 3, cx + 2, y0 + 5, cz + 3, PAL.timberLight);
  g.box(cx - 3, y0 + 2, cz - 3, cx + 3, y0 + 2, cz + 3, PAL.ironDark, MAT_METAL);
  g.box(cx - 3, y0 + 5, cz - 3, cx + 3, y0 + 5, cz + 3, PAL.ironDark, MAT_METAL);
}

/**
 * 1. Grounded Fieldstone Plinth, 1F Taproom Hall, Front Rain Porch & Swinging Ale Signboard.
 */
function buildTaproomAndPorch(g, isLod1) {
  // Grounded fieldstone foundation apron (`y = 0..1`, minY = 0)
  g.box(PLAN_A - 8, 0, PLAN_C - 4, PLAN_B + 4, 0, PORCH_D + 6, PAL.plinthDark);
  g.box(PLAN_A - 6, 1, PLAN_C - 2, PLAN_B + 2, 1, PORCH_D + 4, stoneTone);
  // Inner warm oak plank taproom floor (`y = 1`)
  g.box(PLAN_A + WALL_T, 1, PLAN_C + WALL_T, PLAN_B - WALL_T, 1, PLAN_D - WALL_T, plankTone);

  // 1F Perimeter Walls (`y = 2..39`): fieldstone dado (`y = 2..14`) + warm cream plaster upper
  g.box(PLAN_A, 2, PLAN_D - WALL_T + 1, PLAN_B, 14, PLAN_D, stoneTone);
  g.box(PLAN_A, 15, PLAN_D - WALL_T + 1, PLAN_B, 16, PLAN_D, PAL.stoneTrim);
  g.box(PLAN_A, 17, PLAN_D - WALL_T + 1, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, plasterTone);

  g.box(PLAN_A, 2, PLAN_C, PLAN_B, 14, PLAN_C + WALL_T - 1, stoneTone);
  g.box(PLAN_A, 15, PLAN_C, PLAN_B, 16, PLAN_C + WALL_T - 1, PAL.stoneTrim);
  g.box(PLAN_A, 17, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_C + WALL_T - 1, plasterTone);

  g.box(PLAN_A, 2, PLAN_C, PLAN_A + WALL_T - 1, 14, PLAN_D, stoneTone);
  g.box(PLAN_A, 15, PLAN_C, PLAN_A + WALL_T - 1, 16, PLAN_D, PAL.stoneTrim);
  g.box(PLAN_A, 17, PLAN_C, PLAN_A + WALL_T - 1, FLOOR2_SLAB_Y0 - 1, PLAN_D, plasterTone);

  g.box(PLAN_B - WALL_T + 1, 2, PLAN_C, PLAN_B, 14, PLAN_D, stoneTone);
  g.box(PLAN_B - WALL_T + 1, 15, PLAN_C, PLAN_B, 16, PLAN_D, PAL.stoneTrim);
  g.box(PLAN_B - WALL_T + 1, 17, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, plasterTone);

  // Half-timber corner posts & vertical studs on 1F
  for (const tx of [PLAN_A, 46, 62, 90, 106, PLAN_B - 2]) {
    g.box(tx, 17, PLAN_C - 1, tx + 2, FLOOR2_SLAB_Y0 - 1, PLAN_C, PAL.timberDark);
    g.box(tx, 17, PLAN_D, tx + 2, FLOOR2_SLAB_Y0 - 1, PLAN_D + 1, PAL.timberDark);
  }
  for (const tz of [PLAN_C, 38, 76, PLAN_D - 2]) {
    g.box(PLAN_A - 1, 17, tz, PLAN_A, FLOOR2_SLAB_Y0 - 1, tz + 2, PAL.timberDark);
    g.box(PLAN_B, 17, tz, PLAN_B + 1, FLOOR2_SLAB_Y0 - 1, tz + 2, PAL.timberDark);
  }

  // Clear South Main Tavern Portal (`x = 65..87, y = 2..31`, 23v = 1.84m wide, 30v = 2.40m tall)
  g.clearBox(MID_X - 11, FLOOR1_TOP, PLAN_D - WALL_T - 1, MID_X + 11, 31, PLAN_D + 2);
  g.box(MID_X - 13, 2, PLAN_D - 1, MID_X - 12, 32, PLAN_D + 1, PAL.timberDark);
  g.box(MID_X + 12, 2, PLAN_D - 1, MID_X + 13, 32, PLAN_D + 1, PAL.timberDark);
  g.box(MID_X - 13, 32, PLAN_D - 1, MID_X + 13, 34, PLAN_D + 1, PAL.timberDark);

  // Clear North Kitchen/Cellar Rear Doorway (`x = 68..84, y = 2..29`, 17v = 1.36m wide, 28v = 2.24m tall)
  g.clearBox(MID_X - 8, FLOOR1_TOP, PLAN_C - 2, MID_X + 8, 29, PLAN_C + WALL_T + 1);
  g.box(MID_X - 10, 2, PLAN_C - 1, MID_X - 9, 30, PLAN_C + 1, PAL.timberDark);
  g.box(MID_X + 9, 2, PLAN_C - 1, MID_X + 10, 30, PLAN_C + 1, PAL.timberDark);
  g.box(MID_X - 10, 30, PLAN_C - 1, MID_X + 10, 32, PLAN_C + 1, PAL.timberDark);

  // 1F Recessed Mullioned Windows with forest-green hinged shutters
  for (const wx of [34, 108]) {
    g.clearBox(wx, 18, PLAN_D - WALL_T, wx + 9, 30, PLAN_D + 1);
    g.box(wx - 1, 17, PLAN_D - 1, wx + 10, 17, PLAN_D + 2, PAL.stoneTrim);
    g.clearBox(wx, 18, PLAN_C - 1, wx + 9, 30, PLAN_C + WALL_T);
    g.box(wx - 1, 17, PLAN_C - 2, wx + 10, 17, PLAN_C + 1, PAL.stoneTrim);
    if (!isLod1) {
      g.box(wx - 3, 18, PLAN_D + 1, wx - 1, 30, PLAN_D + 1, PAL.shutterGreen);
      g.box(wx + 10, 18, PLAN_D + 1, wx + 12, 30, PLAN_D + 1, PAL.shutterGreen);
    }
  }
  for (const wz of [34, 72]) {
    g.clearBox(PLAN_B - WALL_T, 18, wz, PLAN_B + 1, 30, wz + 9);
    g.box(PLAN_B - 1, 17, wz - 1, PLAN_B + 2, 17, wz + 10, PAL.stoneTrim);
  }

  // Front Rain-Sheltered Timber Porch (`x = 46..106, z = PLAN_D..PORCH_D, y = 2..39`)
  for (const px of [46, 62, 90, 106]) {
    g.box(px, 2, PORCH_D - 2, px + 2, 7, PORCH_D, PAL.stoneTrim);
    g.box(px, 8, PORCH_D - 2, px + 2, FLOOR2_SLAB_Y0 - 1, PORCH_D, PAL.timberDark);
  }
  g.box(46, 36, PORCH_D - 2, 108, FLOOR2_SLAB_Y0 - 1, PORCH_D, PAL.timberDark);
  // Porch side oak ale barrels & resting bench
  addOakBarrel(g, 52, 2, PLAN_D + 5);
  addOakBarrel(g, 100, 2, PLAN_D + 5);
  // Porch hanging iron lanterns flanking entrance (`x = 62, 90`)
  for (const lx of [62, 90]) {
    g.box(lx, 29, PORCH_D - 4, lx + 2, 30, PORCH_D - 2, PAL.ironDark, MAT_METAL);
    g.box(lx, 24, PORCH_D - 4, lx + 2, 28, PORCH_D - 2, PAL.ironDark, MAT_METAL);
    g.box(lx + 1, 25, PORCH_D - 3, lx + 1, 27, PORCH_D - 3, PAL.amberGlow, MAT_LAMP);
  }

  // Cantilevered Forged-Iron Swinging Ale-Barrel Tavern Signboard (`MAT_SIGN`, kinetic hinge)
  // Horizontal iron bracket projecting East from porch corner (`x = 108..116, y = 34..35, z = 106`)
  g.box(108, 34, 106, 116, 35, 107, PAL.ironDark, MAT_METAL);
  // Swinging sign hanger chains + sculpted ale-barrel & brass-tankard signboard (`MAT_SIGN`)
  g.box(111, 31, 106, 113, 34, 107, PAL.ironDark, MAT_SIGN);
  g.box(109, 25, 106, 115, 30, 107, PAL.timberLight, MAT_SIGN);
  g.box(110, 26, 105, 114, 29, 108, PAL.brassGold, MAT_SIGN);

  // 1F Taproom Interior Furnishings (East half, clear of NW stairwell `x = 32..56`)
  // Oak Taproom Bar Counter (`x = 88..116, z = 34..42, y = 2..13`)
  g.box(88, 2, 36, 116, 11, 42, PAL.timberDark);
  g.box(87, 12, 35, 117, 13, 43, PAL.timberLight);
  // Brass ale taps & glowing bar candle lamps on counter
  g.box(94, 14, 38, 96, 17, 40, PAL.brassGold, MAT_METAL);
  g.box(106, 14, 38, 108, 15, 40, PAL.brassGold, MAT_METAL);
  g.box(107, 16, 39, 107, 17, 39, PAL.amberGlow, MAT_LAMP);
  // Stacked ale kegs & larder barrels behind bar (`x = 116..122, z = 30..36`)
  addOakBarrel(g, 118, 2, 30);
  addOakBarrel(g, 118, 2, 50);
  // Cozy taproom communal oak table & benches (`x = 92..112, z = 64..74`)
  g.box(94, 2, 66, 96, 10, 72, PAL.timberDark);
  g.box(108, 2, 66, 110, 10, 72, PAL.timberDark);
  g.box(92, 11, 64, 112, 12, 74, PAL.plankA);
  g.box(101, 13, 68, 102, 14, 69, PAL.amberGlow, MAT_LAMP);
  // Benches flanking table
  g.box(94, 2, 60, 110, 6, 62, PAL.timberMid);
  g.box(94, 2, 76, 110, 6, 78, PAL.timberMid);
}

/**
 * 2. Monumental West Fieldstone Hearth Fireplace & Continuous Hollow Chimney Flue.
 */
function buildWestHearthAndChimney(g) {
  const cz0 = MID_Z - 7;
  const cz1 = MID_Z + 7;
  // Lower fieldstone fireplace massif (`x = 16..24, y = 2..46`)
  g.box(16, 2, cz0, PLAN_A, 46, cz1, stoneTone);
  g.box(15, 2, cz0 - 1, PLAN_A + 1, 14, cz1 + 1, PAL.plinthMid);
  g.box(15, 15, cz0 - 1, PLAN_A + 1, 16, cz1 + 1, PAL.stoneTrim);
  // Tapered upper stone chimney stack rising cleanly past roof (`y = 47..130`)
  g.box(17, 47, cz0 + 2, PLAN_A - 1, 128, cz1 - 2, stoneTone);
  g.box(16, 129, cz0 + 1, PLAN_A, 131, cz1 - 1, PAL.stoneTrim);
  // Continuous hollow smoke flue (`x = 19..21, z = MID_Z - 2..MID_Z + 2, y = 6..131`)
  g.clearBox(19, 6, MID_Z - 2, 21, 131, MID_Z + 2);
  // 1F Taproom fireplace firebox arch opening East (`x = 20..27, z = MID_Z - 3..MID_Z + 3, y = 3..14`)
  g.clearBox(20, 3, MID_Z - 3, PLAN_A + 3, 14, MID_Z + 3);
  // Glowing hearth fire embers (`y = 3..4`)
  g.box(19, 3, MID_Z - 2, 22, 4, MID_Z + 2, PAL.hearthEmber, MAT_LAMP);
}

/**
 * 3. Jettied 2F Half-Timbered Guest Loft, South Balcony & Brick-Red Clay-Shingle Roof.
 */
function buildUpperGuestLoftAndRoof(g, isLod1) {
  // Floor 2 oak deck (`y = 40..41`), slightly jettied 1v on North/East/South + upper porch balcony
  g.box(PLAN_A - 1, FLOOR2_SLAB_Y0, PLAN_C - 1, PLAN_B + 1, FLOOR2_SLAB_Y1, PLAN_D + 1, plankTone);
  g.box(54, FLOOR2_SLAB_Y0, PLAN_D, 98, FLOOR2_SLAB_Y1, 106, plankTone);
  // Carved oak jetty corbels supporting 2F overhang
  for (const cx of [32, 54, 98, 120]) {
    g.box(cx, 37, PLAN_D + 1, cx + 2, 39, PLAN_D + 2, PAL.timberDark);
    g.box(cx, 37, PLAN_C - 2, cx + 2, 39, PLAN_C - 1, PAL.timberDark);
  }

  // 2F Warm-Cream Plaster & Dark-Oak Half-Timber Walls (`y = 42..79`)
  g.box(PLAN_A, FLOOR2_TOP, PLAN_D - WALL_T + 1, PLAN_B, PLATE - 1, PLAN_D, plasterTone);
  g.box(PLAN_A, FLOOR2_TOP, PLAN_C, PLAN_B, PLATE - 1, PLAN_C + WALL_T - 1, plasterTone);
  g.box(PLAN_A, FLOOR2_TOP, PLAN_C, PLAN_A + WALL_T - 1, PLATE - 1, PLAN_D, plasterTone);
  g.box(PLAN_B - WALL_T + 1, FLOOR2_TOP, PLAN_C, PLAN_B, PLATE - 1, PLAN_D, plasterTone);

  // Horizontal mid-rail & vertical half-timber studs on 2F
  g.box(PLAN_A - 1, 58, PLAN_C - 1, PLAN_B + 1, 60, PLAN_C, PAL.timberDark);
  g.box(PLAN_A - 1, 58, PLAN_D, PLAN_B + 1, 60, PLAN_D + 1, PAL.timberDark);
  g.box(PLAN_A - 1, 58, PLAN_C, PLAN_A, 60, PLAN_D, PAL.timberDark);
  g.box(PLAN_B, 58, PLAN_C, PLAN_B + 1, 60, PLAN_D, PAL.timberDark);
  for (const tx of [PLAN_A, 46, 62, 90, 106, PLAN_B - 2]) {
    g.box(tx, FLOOR2_TOP, PLAN_C - 1, tx + 2, PLATE - 1, PLAN_C, PAL.timberDark);
    g.box(tx, FLOOR2_TOP, PLAN_D, tx + 2, PLATE - 1, PLAN_D + 1, PAL.timberDark);
  }

  // Clear 2F South Balcony Doorway (`x = 68..84, y = 42..69`, 17v = 1.36m wide, 28v = 2.24m tall)
  g.clearBox(MID_X - 8, FLOOR2_TOP, PLAN_D - WALL_T - 1, MID_X + 8, 69, PLAN_D + 2);
  g.box(MID_X - 10, FLOOR2_TOP, PLAN_D - 1, MID_X - 9, 70, PLAN_D + 1, PAL.timberDark);
  g.box(MID_X + 9, FLOOR2_TOP, PLAN_D - 1, MID_X + 10, 70, PLAN_D + 1, PAL.timberDark);
  g.box(MID_X - 10, 70, PLAN_D - 1, MID_X + 10, 72, PLAN_D + 1, PAL.timberDark);

  // 2F South Balcony Timber Balustrade (`x = 54..98, z = 105..106`)
  g.box(54, 51, 105, 98, 53, 106, PAL.timberDark);
  g.box(54, 51, PLAN_D, 55, 53, 106, PAL.timberDark);
  g.box(97, 51, PLAN_D, 98, 53, 106, PAL.timberDark);
  for (let px = 54; px <= 98; px += 6) {
    g.box(px, FLOOR2_TOP, 105, px + 1, 51, 106, PAL.timberMid);
  }

  // 2F Recessed Warm-Amber Windows with flower boxes & shutters
  for (const wx of [34, 108]) {
    g.clearBox(wx, 52, PLAN_D - WALL_T, wx + 9, 65, PLAN_D + 1);
    g.clearBox(wx, 52, PLAN_C - 1, wx + 9, 65, PLAN_C + WALL_T);
    if (!isLod1) {
      // Terracotta flower box under 2F South windows
      g.box(wx, 49, PLAN_D + 1, wx + 9, 51, PLAN_D + 3, PAL.flowerBox);
      g.box(wx + 1, 52, PLAN_D + 1, wx + 8, 53, PLAN_D + 3, PAL.foliage);
      g.box(wx + 2, 53, PLAN_D + 2, wx + 3, 54, PLAN_D + 3, PAL.blossom);
      g.box(wx + 6, 53, PLAN_D + 2, wx + 7, 54, PLAN_D + 3, PAL.clothCream);
    }
  }
  for (const wz of [34, 72]) {
    g.clearBox(PLAN_B - WALL_T, 52, wz, PLAN_B + 1, 65, wz + 9);
  }

  // Interior 2F Traveler Guest Beds & Bedside Lanterns (East half, clear of NW stairwell)
  for (const bz of [34, 68]) {
    g.box(102, FLOOR2_TOP, bz, 120, 47, bz + 12, PAL.timberDark);
    g.box(103, 48, bz + 1, 119, 49, bz + 11, PAL.clothCream);
    g.box(108, 48, bz + 1, 119, 50, bz + 11, PAL.clothCrimson);
    // Bedside nightstand & warm candle lamp
    g.box(112, FLOOR2_TOP, bz - 6, 118, 48, bz - 2, PAL.timberMid);
    g.box(115, 49, bz - 4, 115, 51, bz - 4, PAL.amberGlow, MAT_LAMP);
  }

  // Steep Brick-Red Clay-Shingle Gable Roof (`z = 15..102`, ridge along `z = 58`, thick = 3)
  const roofHalfZ = 44;
  const roofRise = 34;
  const roofMidZ = 58;
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const ry = PLATE + Math.round(((roofHalfZ - dz) / roofHalfZ) * roofRise);
    const zN = roofMidZ - dz;
    const zS = roofMidZ + dz;
    g.box(PLAN_A - 4, ry, zN, PLAN_B + 4, ry + 2, zN, shingleTone);
    g.box(PLAN_A - 4, ry, zS, PLAN_B + 4, ry + 2, zS, shingleTone);
    if (zN >= PLAN_C && zN <= PLAN_D) {
      g.box(PLAN_A, PLATE, zN, PLAN_A + 2, ry, zN, plasterTone);
      g.box(PLAN_B - 2, PLATE, zN, PLAN_B, ry, zN, plasterTone);
    }
    if (zS >= PLAN_C && zS <= PLAN_D) {
      g.box(PLAN_A, PLATE, zS, PLAN_A + 2, ry, zS, plasterTone);
      g.box(PLAN_B - 2, PLATE, zS, PLAN_B, ry, zS, plasterTone);
    }
    if (!isLod1) {
      g.box(PLAN_A - 5, ry - 1, zN, PLAN_A - 4, ry + 3, zN, PAL.timberDark);
      g.box(PLAN_A - 5, ry - 1, zS, PLAN_A - 4, ry + 3, zS, PAL.timberDark);
      g.box(PLAN_B + 4, ry - 1, zN, PLAN_B + 5, ry + 3, zN, PAL.timberDark);
      g.box(PLAN_B + 4, ry - 1, zS, PLAN_B + 5, ry + 3, zS, PAL.timberDark);
    }
  }
  g.box(PLAN_A - 5, PLATE + roofRise + 1, roofMidZ - 2, PLAN_B + 5, PLATE + roofRise + 4, roofMidZ + 2, PAL.shingleRidge);
}

/**
 * 4. Continuous Walkable 1:2 Switchback Oak Staircase in NW Taproom (0.16m -> 3.36m).
 */
function buildSwitchbackStaircase(g) {
  // Carve full Floor 2 stairwell opening (`x = 32..56, z = 26..81, y = 40..41`) for >= 2.0m headroom
  g.clearBox(32, FLOOR2_SLAB_Y0, 26, 56, FLOOR2_SLAB_Y1, 81);

  // Flight 1: West run ascending South-to-North (`x = 32..43`, 12v = 0.96m wide, 20 steps, 1:2 slope)
  for (let s = 0; s < 20; s += 1) {
    const z1 = 82 - s * 2;
    const z0 = z1 - 2;
    const sy = FLOOR1_TOP + s;
    const baseY = Math.max(2, sy - 3);
    g.box(32, baseY, z0, 43, Math.max(baseY, sy - 1), z1, PAL.timberMid);
    g.box(32, sy, z0, 43, sy, z1, PAL.plankA);
  }

  // Mid-Landing (`x = 32..56, z = 26..42, y = 20..21`, top = 22 = 1.76m)
  g.box(32, 19, 26, 56, 20, 42, PAL.timberDark);
  g.box(32, 21, 26, 56, 21, 42, PAL.plankA);
  for (const [px, pz] of [[32, 26], [54, 26], [32, 40], [54, 40]]) {
    g.box(px, 2, pz, px + 2, 19, pz + 2, PAL.timberDark);
  }

  // Flight 2: East run ascending North-to-South (`x = 45..56`, 12v = 0.96m wide, 20 steps, 1:2 slope)
  for (let s = 0; s < 20; s += 1) {
    const z0 = 42 + s * 2;
    const z1 = z0 + 2;
    const sy = 22 + s;
    const baseY = Math.max(20, sy - 3);
    g.box(45, baseY, z0, 56, Math.max(baseY, sy - 1), z1, PAL.timberMid);
    g.box(45, sy, z0, 56, sy, z1, PAL.plankA);
  }

  // Divider post & 2F stairwell safety balustrades (leaving top landing `x = 45..56, z = 82` open)
  g.box(44, 2, 42, 44, 52, 43, PAL.timberDark);
  g.box(57, FLOOR2_TOP, 26, 57, 52, 81, PAL.timberDark);
  g.box(32, FLOOR2_TOP, 82, 44, 52, 82, PAL.timberDark);
  g.box(57, 51, 26, 58, 52, 82, PAL.timberLight);
  g.box(32, 51, 82, 44, 52, 83, PAL.timberLight);
}

function buildGlassPanes() {
  const panes = [];
  // 1F South & North warm amber mullioned windows
  for (const wx of [38.5, 112.5]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(wx), toY(24), toZ(PLAN_D - 1.5)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(9.5 * VS).toFixed(4), +(12.5 * VS).toFixed(4)]),
        tint: 0xf5c874,
      }),
      Object.freeze({
        position: Object.freeze([toX(wx), toY(24), toZ(PLAN_C + 1.5)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(9.5 * VS).toFixed(4), +(12.5 * VS).toFixed(4)]),
        tint: 0xf5c874,
      })
    );
  }
  // 1F East taproom windows
  for (const wz of [38.5, 76.5]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(PLAN_B - 1.5), toY(24), toZ(wz)]),
        rotation: Object.freeze([0, Math.PI * 0.5, 0]),
        size: Object.freeze([+(9.5 * VS).toFixed(4), +(12.5 * VS).toFixed(4)]),
        tint: 0xf5c874,
      })
    );
  }
  // 2F South & North guest-loft warm windows
  for (const wx of [38.5, 112.5]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(wx), toY(58.5), toZ(PLAN_D - 1.5)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(9.5 * VS).toFixed(4), +(13.5 * VS).toFixed(4)]),
        tint: 0xffd785,
      }),
      Object.freeze({
        position: Object.freeze([toX(wx), toY(58.5), toZ(PLAN_C + 1.5)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(9.5 * VS).toFixed(4), +(13.5 * VS).toFixed(4)]),
        tint: 0xffd785,
      })
    );
  }
  // 2F East guest windows
  for (const wz of [38.5, 76.5]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(PLAN_B - 1.5), toY(58.5), toZ(wz)]),
        rotation: Object.freeze([0, Math.PI * 0.5, 0]),
        size: Object.freeze([+(9.5 * VS).toFixed(4), +(13.5 * VS).toFixed(4)]),
        tint: 0xffd785,
      })
    );
  }
  return Object.freeze(panes);
}

function buildClothParts() {
  return Object.freeze([
    Object.freeze({
      name: 'tavern_porch_awning_west',
      position: Object.freeze([toX(55), toY(35), toZ(PORCH_D + 0.5)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([1.25, 0.55]),
      tint: PAL.clothCrimson,
      pin: 'top',
      amplitude: 0.045,
      frequency: 1.25,
      phase: 0.3,
    }),
    Object.freeze({
      name: 'tavern_porch_awning_east',
      position: Object.freeze([toX(97), toY(35), toZ(PORCH_D + 0.5)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([1.25, 0.55]),
      tint: PAL.clothGold,
      pin: 'top',
      amplitude: 0.045,
      frequency: 1.25,
      phase: 1.6,
    }),
    Object.freeze({
      name: 'tavern_ale_pennant_west',
      position: Object.freeze([toX(48), toY(68), toZ(PLAN_D + 1.2)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([0.46, 1.22]),
      tint: PAL.clothCrimson,
      pin: 'top',
      amplitude: 0.06,
      frequency: 1.35,
      phase: 0.85,
    }),
    Object.freeze({
      name: 'tavern_ale_pennant_east',
      position: Object.freeze([toX(104), toY(68), toZ(PLAN_D + 1.2)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([0.46, 1.22]),
      tint: PAL.clothGold,
      pin: 'top',
      amplitude: 0.06,
      frequency: 1.35,
      phase: 2.25,
    }),
  ]);
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  buildTaproomAndPorch(g, isLod1);
  buildWestHearthAndChimney(g);
  buildUpperGuestLoftAndRoof(g, isLod1);
  buildSwitchbackStaircase(g);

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
  handle.paletteAccentHex = shadeColorHex(PAL.shingleA, 1.0);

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
