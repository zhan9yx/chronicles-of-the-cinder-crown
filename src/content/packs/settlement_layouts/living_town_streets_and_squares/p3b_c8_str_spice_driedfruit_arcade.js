/**
 * Phase 3 (S2_PHASE3) Wave P3B35 Seat 2 - Striped-Awning Spice and Dried-Fruit Arcade
 * (c8_str_spice_driedfruit_arcade / 香料干果拱廊市集)
 *
 * Independent standalone Voxel V3 architecture module:
 *  - Grounded Sandstone Plinth & Three-Bay Vaulted Arcade (0.16m): Grounded
 *    cobbled street apron (minY = 0, groundOffsetY = 0), three clearBox-excavated
 *    front sandstone arches and twin side end-arches forming a fully walkable
 *    bazaar colonnade (zero glass in passages), lined with heaped spice hoppers
 *    (saffron turmeric, crimson paprika, pistachio, raisin), celadon amphorae,
 *    burlap sacks, hanging chili-and-garlic garlands, and striped silk awnings
 *    (clothParts).
 *  - Swinging Filigreed Brass Bazaar Lantern & Rear Spice Shop: Three hanging
 *    warm brass arcade lanterns (central lantern named child mesh
 *    spice_arcade_brass_lantern driven by kineticParts hinge), clearBox-excavated
 *    shopfront portal and North courtyard door, brass balance weighing counter,
 *    and 16-slot spice storeroom sacks.
 *  - Continuous 1:2 Switchback Cedar Staircase (0.16m -> 3.36m): Wide 0.96m
 *    East-West switchback cedar staircase climbing smoothly from the 1F spice
 *    storeroom (0.16m) via a mid-landing (1.76m) to the 2F spice-merchant drying
 *    loft (3.36m, >= 2.0m headroom throughout).
 *  - Cantilevered 2F Drying Loft & Terracotta Gable Roof (3.36m): Slatted herb
 *    and dried-fruit drying racks, merchant ledger desk, clearBox-excavated 2F
 *    South balcony doorway opening onto the sunlit fruit-drying terrace, warm
 *    recessed bazaar windows (glassPanes) with azure shutters, and terracotta
 *    gable roof with gilded bronze ridge cresting.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_str_spice_driedfruit_arcade';

const VS = 0.08;
const W = 152;
const H = 140;
const D = 128;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;

const PLAN_A = 20;
const PLAN_B = 132;
const PLAN_C = 22;
const ARCADE_BACK_Z = 72;
const PLAN_D = 102;
const MID_X = 76;
const WALL_T = 4;

const GRADE = 0;
const FLOOR1_TOP = 2;       // 0.16m sandstone arcade & storeroom floor
const FLOOR2_SLAB_Y0 = 40;
const FLOOR2_SLAB_Y1 = 41;
const FLOOR2_TOP = 42;      // 3.36m 2F spice-merchant drying loft
const PLATE = 80;           // 6.40m terracotta roof eave plate

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';
const MAT_LANTERN = 'spice_arcade_brass_lantern';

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
  name: '香料干果拱廊市集',
  nameEn: 'Striped-Awning Spice and Dried-Fruit Arcade',
  districtRole: 'bazaar_street',
  paletteKey: 'bazaar_sandstone_saffron_ochre_gold',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([W, H, D]),
  minY: 0,
  doorW: +(21 * VS).toFixed(4),
  doorH: +(30 * VS).toFixed(4),
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'arcade_center_arch_entry',
      side: 'front',
      x: toX(MID_X),
      y: F1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(25 * VS).toFixed(4),
      clearHeightM: +(30 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'arcade_shopfront_door',
      side: 'front',
      x: toX(MID_X),
      y: F1_M,
      z: toZ(ARCADE_BACK_Z),
      clearWidthM: +(21 * VS).toFixed(4),
      clearHeightM: +(30 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_spice_courtyard_door',
      side: 'rear',
      x: toX(44),
      y: F1_M,
      z: toZ(PLAN_C),
      clearWidthM: +(17 * VS).toFixed(4),
      clearHeightM: +(28 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'upper_drying_terrace_door',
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
      id: 'storeroom_to_drying_loft_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(66), y: F1_M, z: toZ(44) }),
      end: Object.freeze({ x: toX(66), y: F2_M, z: toZ(32) }),
      widthM: +(12 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_spice_arcade_colonnade_1f',
      name: '一层香料干果拱廊市集',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(FLOOR2_SLAB_Y0),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(PLAN_A + WALL_T), y: F1_M, z: toZ(ARCADE_BACK_Z) }),
        max: Object.freeze({ x: toX(PLAN_B - WALL_T), y: toY(FLOOR2_SLAB_Y0), z: toZ(PLAN_D - WALL_T) }),
      }),
    }),
    Object.freeze({
      id: 'rear_spice_storeroom_1f',
      name: '一层后部香料库房与称量间',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(FLOOR2_SLAB_Y0),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(PLAN_A + WALL_T), y: F1_M, z: toZ(PLAN_C + WALL_T) }),
        max: Object.freeze({ x: toX(PLAN_B - WALL_T), y: toY(FLOOR2_SLAB_Y0), z: toZ(ARCADE_BACK_Z - WALL_T) }),
      }),
    }),
    Object.freeze({
      id: 'upper_merchant_drying_loft_2f',
      name: '二层干果晾晒与香料阁楼',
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
      id: 'upper_fruit_drying_terrace_2f',
      name: '二层南向干果晾晒露台',
      floor: 1,
      floorY: F2_M,
      ceilingY: PLATE_M,
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(54), y: F2_M, z: toZ(PLAN_D) }),
        max: Object.freeze({ x: toX(98), y: PLATE_M, z: toZ(110) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'arcade_spice_bins_west', role: 'stall', floor: 0, x: toX(44), y: F1_M, z: toZ(76) }),
    Object.freeze({ id: 'arcade_spice_bins_east', role: 'stall', floor: 0, x: toX(108), y: F1_M, z: toZ(76) }),
    Object.freeze({ id: 'rear_weighing_counter', role: 'counter', floor: 0, x: toX(44), y: F1_M, z: toZ(54) }),
    Object.freeze({ id: 'upper_drying_racks', role: 'rack', floor: 1, x: toX(38), y: F2_M, z: toZ(76) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: MAT_LANTERN,
    mode: 'hinge',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(MID_X), toY(37), toZ(94)]),
    amplitude: 0.14,
    speed: 1.5,
  }),
]);

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({
    kind: 'chest',
    slots: 16,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'spice_arcade_shop_door_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(ARCADE_BACK_Z + 8) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(ARCADE_BACK_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(ARCADE_BACK_Z - 8) }) }),
    }),
    Object.freeze({
      id: 'spice_arcade_north_door_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(44), y: F1_M, z: toZ(PLAN_C - 6) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(44), y: F1_M, z: toZ(PLAN_C) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(44), y: F1_M, z: toZ(PLAN_C + 8) }) }),
    }),
    Object.freeze({
      id: 'spice_arcade_brass_lantern_socket',
      part: MAT_LANTERN,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(90) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: toY(30), z: toZ(94) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(88) }) }),
    }),
    Object.freeze({
      id: 'spice_weighing_counter_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(54), y: F1_M, z: toZ(54) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(48), y: F1_M, z: toZ(54) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(56), y: F1_M, z: toZ(54) }) }),
    }),
    Object.freeze({
      id: 'spice_burlap_storage_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(38), y: F1_M, z: toZ(40) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(32), y: F1_M, z: toZ(38) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(40), y: F1_M, z: toZ(40) }) }),
    }),
    Object.freeze({
      id: 'spice_arcade_lights_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(40), y: F1_M, z: toZ(92) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(40), y: toY(30), z: toZ(94) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(40), y: F1_M, z: toZ(90) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'spice_arcade_shop_door',
      kind: 'door',
      socket: 'spice_arcade_shop_door_socket',
      at: Object.freeze([toX(MID_X), F1_M, toZ(ARCADE_BACK_Z)]),
    }),
    Object.freeze({
      id: 'spice_arcade_north_door',
      kind: 'door',
      socket: 'spice_arcade_north_door_socket',
      at: Object.freeze([toX(44), F1_M, toZ(PLAN_C)]),
    }),
    Object.freeze({
      id: 'spice_arcade_brass_lantern',
      kind: 'control',
      socket: 'spice_arcade_brass_lantern_socket',
      node: MAT_LANTERN,
      at: Object.freeze([toX(MID_X), toY(30), toZ(94)]),
    }),
    Object.freeze({
      id: 'spice_weighing_counter',
      kind: 'counter',
      socket: 'spice_weighing_counter_socket',
      at: Object.freeze([toX(48), F1_M, toZ(54)]),
    }),
    Object.freeze({
      id: 'spice_burlap_storage',
      kind: 'storage',
      socket: 'spice_burlap_storage_socket',
      accepts: Object.freeze(['spice', 'fruit', 'food', 'ingredient']),
      slots: 16,
      at: Object.freeze([toX(32), F1_M, toZ(38)]),
    }),
    Object.freeze({
      id: 'spice_arcade_lights',
      kind: 'light',
      socket: 'spice_arcade_lights_socket',
      at: Object.freeze([toX(40), toY(30), toZ(94)]),
    }),
  ]),
});

// Warm Sandstone & Exotic Bazaar Spice Palette (sandstone, saffron orange, ochre red, gilded bronze)
const PAL = Object.freeze({
  plinthA: 0x6b6154,
  plinthB: 0x544b40,
  plinthTrim: 0x877b6c,
  cobbleA: 0x706c64,
  cobbleB: 0x5c5851,
  sandstoneA: 0xd6c4a3,
  sandstoneB: 0xbfa986,
  sandstoneTrim: 0xe6d7bc,
  wallPrimary: 0xded6c6,
  wallSecondary: 0xc8bea9,
  timberDark: 0x473120,
  timberLight: 0x75543a,
  crateWood: 0x946d49,
  wickerStraw: 0xcca85c,
  terracotta: 0xab593b,
  roofAlt: 0x8c452c,
  roofRidge: 0xc99a47,
  celadon: 0x7da394,
  shutterBlue: 0x3b5c73,
  clothRed: 0x9c3b36,
  clothCream: 0xe8dec7,
  clothIndigo: 0x374e78,
  clothOchre: 0xcc8c3b,
  spiceTurmeric: 0xe6a825,
  spicePaprika: 0xb83728,
  spicePistachio: 0x5c8f4a,
  spiceRaisin: 0x63334d,
  metalIron: 0x383d47,
  metalBronze: 0xc99a47,
  windowGlow: 0xffcc73,
});

function sandstoneTone(x, y, z) {
  return ((((x / 6) | 0) + ((y / 4) | 0) + ((z / 6) | 0)) & 1) === 0 ? PAL.sandstoneA : PAL.sandstoneB;
}

function cobbleTone(x, _y, z) {
  return ((((x / 6) | 0) + ((z / 6) | 0)) & 1) === 0 ? PAL.cobbleA : PAL.cobbleB;
}

function plasterTone(x, y, z) {
  return ((((x / 8) | 0) + ((y / 6) | 0) + ((z / 8) | 0)) % 3) === 0 ? PAL.wallSecondary : PAL.wallPrimary;
}

function terracottaTone(x, y, _z) {
  return ((((x / 6) | 0) + ((y / 2) | 0)) & 1) === 0 ? PAL.terracotta : PAL.roofAlt;
}

function addSpiceHopper(g, x0, z0, spiceColor) {
  // Staggered oak display bin brimming with heaped colorful spice
  g.box(x0, 2, z0, x0 + 8, 7, z0 + 6, PAL.crateWood);
  g.box(x0 + 1, 7, z0 + 1, x0 + 7, 9, z0 + 5, spiceColor);
  g.box(x0 + 2, 10, z0 + 2, x0 + 6, 10, z0 + 4, spiceColor);
}

/**
 * 1. Grounded Sandstone Plinth, Three-Bay Front Arcade, Spice Stalls & Rear Storeroom.
 */
function buildGroundArcadeAndShop(g, isLod1) {
  // Grounded sandstone & cobble street apron (`y = 0..1`, minY = 0)
  g.box(PLAN_A - 4, 0, PLAN_C - 4, PLAN_B + 4, 0, PLAN_D + 10, PAL.plinthB);
  g.box(PLAN_A - 2, 1, PLAN_C - 2, PLAN_B + 2, 1, PLAN_D + 8, cobbleTone);
  // Warm sandstone arcade colonnade paving (`z = ARCADE_BACK_Z..PLAN_D`)
  g.box(PLAN_A, 1, ARCADE_BACK_Z, PLAN_B, 1, PLAN_D, sandstoneTone);

  // Front Three-Bay Sandstone Arcade Wall (`z = PLAN_D - WALL_T + 1..PLAN_D`, `y = 2..39`)
  g.box(PLAN_A, 2, PLAN_D - WALL_T + 1, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, sandstoneTone);
  // Carve Three Wide Walkable Front Sandstone Arches (`x = 28..52, 64..88, 100..124, y = 2..31`)
  for (const [ax0, ax1] of [[28, 52], [64, 88], [100, 124]]) {
    g.clearBox(ax0, FLOOR1_TOP, PLAN_D - WALL_T - 1, ax1, 31, PLAN_D + 2);
    // Sandstone arch impost trim & keystone
    g.box(ax0 - 2, 2, PLAN_D, ax0 - 1, 32, PLAN_D + 1, PAL.sandstoneTrim);
    g.box(ax1 + 1, 2, PLAN_D, ax1 + 2, 32, PLAN_D + 1, PAL.sandstoneTrim);
    g.box(ax0 - 1, 32, PLAN_D, ax1 + 1, 34, PLAN_D + 1, PAL.sandstoneTrim);
  }

  // West & East Side End-Arches of the Arcade (`z = 74..94, y = 2..31`)
  g.box(PLAN_A, 2, ARCADE_BACK_Z, PLAN_A + WALL_T - 1, FLOOR2_SLAB_Y0 - 1, PLAN_D, sandstoneTone);
  g.box(PLAN_B - WALL_T + 1, 2, ARCADE_BACK_Z, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, sandstoneTone);
  g.clearBox(PLAN_A - 1, FLOOR1_TOP, 76, PLAN_A + WALL_T + 1, 31, 95);
  g.clearBox(PLAN_B - WALL_T - 1, FLOOR1_TOP, 76, PLAN_B + 1, 31, 95);

  // Hanging Filigreed Brass Arcade Lanterns under the 3 Front Arches (`x = 40, 76, 112, z = 94`)
  // Side static brass lanterns (`x = 40`, `x = 112`)
  for (const lx of [40, 112]) {
    g.box(lx, 34, 94, lx + 1, 39, 95, PAL.metalIron, MAT_METAL);
    g.box(lx - 1, 29, 93, lx + 2, 34, 96, PAL.metalBronze, MAT_METAL);
    g.box(lx, 30, 94, lx + 1, 32, 95, PAL.windowGlow, MAT_LAMP);
  }
  // Central Swinging Filigreed Brass Bazaar Lantern (`MAT_LANTERN`, kinetic hinge)
  g.box(MID_X, 34, 94, MID_X + 1, 39, 95, PAL.metalIron, MAT_LANTERN);
  g.box(MID_X - 2, 28, 92, MID_X + 2, 34, 96, PAL.metalBronze, MAT_LANTERN);
  g.box(MID_X - 1, 29, 93, MID_X + 1, 32, 95, PAL.windowGlow, MAT_LANTERN);

  // Hanging Dried Chili & Garlic Garlands under West & East arcade beams (`y = 33..37`)
  if (!isLod1) {
    for (const gx of [34, 46, 106, 118]) {
      g.box(gx, 34, PLAN_D - 4, gx + 1, 39, PLAN_D - 3, PAL.spicePaprika);
      g.box(gx + 3, 35, PLAN_D - 4, gx + 4, 39, PLAN_D - 3, PAL.clothCream);
    }
  }

  // Shopfront Dividing Wall (`z = ARCADE_BACK_Z - WALL_T + 1..ARCADE_BACK_Z`) & Rear Storeroom Perimeter
  g.box(PLAN_A, 2, ARCADE_BACK_Z - WALL_T + 1, PLAN_B, FLOOR2_SLAB_Y0 - 1, ARCADE_BACK_Z, sandstoneTone);
  g.box(PLAN_A, 2, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_C + WALL_T - 1, sandstoneTone);
  g.box(PLAN_A, 2, PLAN_C, PLAN_A + WALL_T - 1, FLOOR2_SLAB_Y0 - 1, ARCADE_BACK_Z, sandstoneTone);
  g.box(PLAN_B - WALL_T + 1, 2, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, ARCADE_BACK_Z, sandstoneTone);

  // Clear Shopfront Main Doorway (`x = 66..86, y = 2..31`, 21v = 1.68m wide, 30v = 2.40m tall)
  g.clearBox(MID_X - 10, FLOOR1_TOP, ARCADE_BACK_Z - WALL_T - 1, MID_X + 10, 31, ARCADE_BACK_Z + 2);
  g.box(MID_X - 12, 2, ARCADE_BACK_Z, MID_X - 11, 32, ARCADE_BACK_Z + 1, PAL.timberDark);
  g.box(MID_X + 11, 2, ARCADE_BACK_Z, MID_X + 12, 32, ARCADE_BACK_Z + 1, PAL.timberDark);
  g.box(MID_X - 12, 32, ARCADE_BACK_Z, MID_X + 12, 34, ARCADE_BACK_Z + 1, PAL.timberDark);

  // Clear North Rear Courtyard Doorway (`x = 36..52, y = 2..29`, West of East-West stairwell)
  g.clearBox(36, FLOOR1_TOP, PLAN_C - 2, 52, 29, PLAN_C + WALL_T + 1);
  g.box(34, 2, PLAN_C - 1, 35, 30, PLAN_C + 1, PAL.sandstoneTrim);
  g.box(53, 2, PLAN_C - 1, 54, 30, PLAN_C + 1, PAL.sandstoneTrim);
  g.box(34, 30, PLAN_C - 1, 54, 32, PLAN_C + 1, PAL.sandstoneTrim);

  // Shopfront Display Windows flanking the shop doorway (`x = 34..54` & `x = 98..118`)
  for (const wx of [36, 100]) {
    g.clearBox(wx, 14, ARCADE_BACK_Z - WALL_T, wx + 14, 28, ARCADE_BACK_Z + 1);
    g.box(wx - 1, 13, ARCADE_BACK_Z, wx + 15, 13, ARCADE_BACK_Z + 2, PAL.sandstoneTrim);
  }
  // Heaped Colorful Spice & Dried-Fruit Hoppers lining the Arcade Shopfront (`z = ARCADE_BACK_Z + 2..78`)
  addSpiceHopper(g, 32, ARCADE_BACK_Z + 2, PAL.spiceTurmeric);
  addSpiceHopper(g, 44, ARCADE_BACK_Z + 2, PAL.spicePaprika);
  addSpiceHopper(g, 96, ARCADE_BACK_Z + 2, PAL.spicePistachio);
  addSpiceHopper(g, 108, ARCADE_BACK_Z + 2, PAL.spiceRaisin);
  // Celadon & Terracotta Glazed Spice Amphorae flanking the shop door (`x = 60, 90`)
  for (const ax of [60, 90]) {
    g.box(ax - 1, 2, ARCADE_BACK_Z + 2, ax + 1, 10, ARCADE_BACK_Z + 4, ax < MID_X ? PAL.celadon : PAL.terracotta);
    g.box(ax, 11, ARCADE_BACK_Z + 3, ax, 12, ARCADE_BACK_Z + 3, PAL.metalBronze, MAT_METAL);
  }

  // Rear 1F Spice Storeroom Furnishings (West half, clear of East-West stairwell `x = 66..124, z = 26..50`)
  // Brass Balance Weighing Counter (`x = 34..54, z = 50..56`)
  g.box(34, 2, 50, 54, 11, 56, PAL.timberDark);
  g.box(33, 12, 49, 55, 13, 57, PAL.crateWood);
  g.box(43, 14, 52, 45, 19, 54, PAL.metalBronze, MAT_METAL);
  g.box(40, 18, 53, 48, 18, 53, PAL.metalBronze, MAT_METAL);
  // Stacked Burlap Spice Sacks & Wicker Baskets (`x = 26..34, z = 32..46`)
  g.box(26, 2, 32, 33, 10, 44, PAL.wickerStraw);
  g.box(27, 11, 34, 32, 16, 42, PAL.sandstoneTrim);
}

/**
 * 2. Cantilevered 2F Spice-Merchant Drying Loft, Sunlit Balcony & Terracotta Gable Roof.
 */
function buildUpperDryingLoftAndRoof(g, isLod1) {
  // Floor 2 Cedar Deck (`y = 40..41`) + South Fruit-Drying Terrace Balcony (`x = 54..98, z = 102..110`)
  g.box(PLAN_A - 1, FLOOR2_SLAB_Y0, PLAN_C - 1, PLAN_B + 1, FLOOR2_SLAB_Y1, PLAN_D + 1, PAL.timberLight);
  g.box(54, FLOOR2_SLAB_Y0, PLAN_D, 98, FLOOR2_SLAB_Y1, 110, PAL.sandstoneTrim);
  // Carved cedar jetty corbels along front & rear
  for (const cx of [28, 54, 98, 124]) {
    g.box(cx, 37, PLAN_D + 1, cx + 2, 39, PLAN_D + 2, PAL.timberDark);
    g.box(cx, 37, PLAN_C - 2, cx + 2, 39, PLAN_C - 1, PAL.timberDark);
  }

  // 2F Warm-Sandstone & Cream-Plaster Half-Timbered Walls (`y = 42..79`)
  g.box(PLAN_A, FLOOR2_TOP, PLAN_D - WALL_T + 1, PLAN_B, PLATE - 1, PLAN_D, plasterTone);
  g.box(PLAN_A, FLOOR2_TOP, PLAN_C, PLAN_B, PLATE - 1, PLAN_C + WALL_T - 1, plasterTone);
  g.box(PLAN_A, FLOOR2_TOP, PLAN_C, PLAN_A + WALL_T - 1, PLATE - 1, PLAN_D, plasterTone);
  g.box(PLAN_B - WALL_T + 1, FLOOR2_TOP, PLAN_C, PLAN_B, PLATE - 1, PLAN_D, plasterTone);

  // Dark cedar half-timber framing bands & corner posts on 2F
  g.box(PLAN_A - 1, 58, PLAN_C - 1, PLAN_B + 1, 60, PLAN_C, PAL.timberDark);
  g.box(PLAN_A - 1, 58, PLAN_D, PLAN_B + 1, 60, PLAN_D + 1, PAL.timberDark);
  g.box(PLAN_A - 1, 58, PLAN_C, PLAN_A, 60, PLAN_D, PAL.timberDark);
  g.box(PLAN_B, 58, PLAN_C, PLAN_B + 1, 60, PLAN_D, PAL.timberDark);
  for (const tx of [PLAN_A, 48, 64, 88, 104, PLAN_B - 2]) {
    g.box(tx, FLOOR2_TOP, PLAN_C - 1, tx + 2, PLATE - 1, PLAN_C, PAL.timberDark);
    g.box(tx, FLOOR2_TOP, PLAN_D, tx + 2, PLATE - 1, PLAN_D + 1, PAL.timberDark);
  }

  // Clear 2F South Fruit-Drying Terrace Doorway (`x = 68..84, y = 42..69`, 17v = 1.36m wide, 28v = 2.24m tall)
  g.clearBox(MID_X - 8, FLOOR2_TOP, PLAN_D - WALL_T - 1, MID_X + 8, 69, PLAN_D + 2);
  g.box(MID_X - 10, FLOOR2_TOP, PLAN_D - 1, MID_X - 9, 70, PLAN_D + 1, PAL.timberDark);
  g.box(MID_X + 9, FLOOR2_TOP, PLAN_D - 1, MID_X + 10, 70, PLAN_D + 1, PAL.timberDark);
  g.box(MID_X - 10, 70, PLAN_D - 1, MID_X + 10, 72, PLAN_D + 1, PAL.timberDark);

  // 2F South Fruit-Drying Terrace Balustrade & Night Brass Lanterns (`x = 54..98, z = 109..110`)
  g.box(54, 51, 109, 98, 53, 110, PAL.timberDark);
  g.box(54, 51, PLAN_D, 55, 53, 110, PAL.timberDark);
  g.box(97, 51, PLAN_D, 98, 53, 110, PAL.timberDark);
  for (let px = 54; px <= 98; px += 6) {
    g.box(px, FLOOR2_TOP, 109, px + 1, 51, 110, PAL.sandstoneTrim);
  }
  for (const lx of [62, 90]) {
    g.box(lx, 54, 109, lx + 1, 59, 110, PAL.metalBronze, MAT_METAL);
    g.box(lx, 56, 109, lx + 1, 58, 110, PAL.windowGlow, MAT_LAMP);
  }

  // 2F Recessed Bazaar Windows with Azure Timber Shutters (South, North, West & East)
  for (const wx of [30, 110]) {
    g.clearBox(wx, 52, PLAN_D - WALL_T, wx + 10, 66, PLAN_D + 1);
    g.clearBox(wx, 52, PLAN_C - 1, wx + 10, 66, PLAN_C + WALL_T);
    if (!isLod1) {
      g.box(wx - 3, 52, PLAN_D + 1, wx - 1, 66, PLAN_D + 1, PAL.shutterBlue);
      g.box(wx + 11, 52, PLAN_D + 1, wx + 13, 66, PLAN_D + 1, PAL.shutterBlue);
    }
  }
  for (const wz of [38, 76]) {
    g.clearBox(PLAN_A - 1, 52, wz, PLAN_A + WALL_T, 65, wz + 9);
    g.clearBox(PLAN_B - WALL_T, 52, wz, PLAN_B + 1, 65, wz + 9);
  }

  // 2F Interior Dried-Fruit & Herb Drying Racks + Merchant Ledger Desk (South/West half, clear of NE stairwell)
  // Slatted herb & apricot/raisin drying racks (`x = 28..44, z = 62..88`)
  g.box(28, FLOOR2_TOP, 62, 42, 62, 86, PAL.timberDark);
  g.box(29, 48, 63, 41, 49, 85, PAL.spiceTurmeric);
  g.box(29, 55, 63, 41, 56, 85, PAL.spicePaprika);
  g.box(29, 61, 63, 41, 62, 85, PAL.spicePistachio);
  // Merchant Ledger Desk with warm brass lamp (`x = 96..118, z = 72..82`)
  g.box(96, FLOOR2_TOP, 72, 118, 50, 82, PAL.timberDark);
  g.box(95, 51, 71, 119, 52, 83, PAL.crateWood);
  g.box(106, 53, 76, 108, 55, 78, PAL.metalBronze, MAT_METAL);
  g.box(107, 56, 77, 107, 57, 77, PAL.windowGlow, MAT_LAMP);

  // Steep Terracotta Tile Gable Roof (`z = 17..107`, ridge along `z = 62`, thick = 3)
  const roofHalfZ = 45;
  const roofRise = 33;
  const roofMidZ = 62;
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const ry = PLATE + Math.round(((roofHalfZ - dz) / roofHalfZ) * roofRise);
    const zN = roofMidZ - dz;
    const zS = roofMidZ + dz;
    g.box(PLAN_A - 4, ry, zN, PLAN_B + 4, ry + 2, zN, terracottaTone);
    g.box(PLAN_A - 4, ry, zS, PLAN_B + 4, ry + 2, zS, terracottaTone);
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
  // Gilded bronze ridge cresting (`y = 114..117`)
  g.box(PLAN_A - 5, PLATE + roofRise + 1, roofMidZ - 2, PLAN_B + 5, PLATE + roofRise + 4, roofMidZ + 2, PAL.roofRidge, MAT_METAL);
}

/**
 * 3. Continuous Walkable 1:2 East-West Switchback Cedar Staircase (0.16m -> 3.36m).
 */
function buildSwitchbackStaircase(g) {
  // Carve full Floor 2 stairwell opening (`x = 67..124, z = 26..50, y = 40..41`) for >= 2.0m headroom
  g.clearBox(67, FLOOR2_SLAB_Y0, 26, 124, FLOOR2_SLAB_Y1, 50);

  // Flight 1: South run ascending West-to-East (`z = 39..50`, 12v = 0.96m wide, 20 steps, 1:2 slope)
  for (let s = 0; s < 20; s += 1) {
    const x0 = 66 + s * 2;
    const x1 = x0 + 2;
    const sy = FLOOR1_TOP + s; // s=0 at y=2 .. s=19 at y=21
    const baseY = Math.max(2, sy - 3);
    g.box(x0, baseY, 39, x1, Math.max(baseY, sy - 1), 50, PAL.timberDark);
    g.box(x0, sy, 39, x1, sy, 50, PAL.crateWood);
  }

  // East Mid-Landing (`x = 106..124, z = 26..50, y = 20..21`, top = 22 = 1.76m)
  g.box(106, 19, 26, 124, 20, 50, PAL.timberDark);
  g.box(106, 21, 26, 124, 21, 50, PAL.crateWood);
  for (const [px, pz] of [[106, 26], [122, 26], [106, 48], [122, 48]]) {
    g.box(px, 2, pz, px + 2, 19, pz + 2, PAL.timberDark);
  }

  // Flight 2: North run ascending East-to-West (`z = 26..37`, 12v = 0.96m wide, 20 steps, 1:2 slope)
  for (let s = 0; s < 20; s += 1) {
    const x1 = 106 - s * 2;
    const x0 = x1 - 2; // s=19 reaches x=66, y=41 (flush with FLOOR2_SLAB_Y1)
    const sy = 22 + s;
    const baseY = Math.max(20, sy - 3);
    g.box(x0, baseY, 26, x1, Math.max(baseY, sy - 1), 37, PAL.timberDark);
    g.box(x0, sy, 26, x1, sy, 37, PAL.crateWood);
  }

  // Divider newel post & 2F stairwell safety balustrades (leaving top landing `x = 66, z = 26..37` open)
  g.box(105, 2, 38, 106, 52, 38, PAL.timberDark);
  g.box(67, FLOOR2_TOP, 51, 124, 52, 51, PAL.timberDark);
  g.box(66, FLOOR2_TOP, 38, 66, 52, 51, PAL.timberDark);
  g.box(66, 51, 51, 124, 52, 52, PAL.timberLight);
  g.box(65, 51, 38, 66, 52, 51, PAL.timberLight);
}

function buildGlassPanes() {
  const panes = [];
  // 1F Shopfront warm bazaar display windows (`x = 36..50, 100..114, z = ARCADE_BACK_Z - 1.5`)
  for (const wx of [43, 107]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(wx), toY(21), toZ(ARCADE_BACK_Z - 1.5)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(14.5 * VS).toFixed(4), +(14.5 * VS).toFixed(4)]),
        tint: 0xffd078,
      })
    );
  }
  // 2F South & North warm merchant windows
  for (const wx of [35, 115]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(wx), toY(59), toZ(PLAN_D - 1.5)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(10.5 * VS).toFixed(4), +(14.5 * VS).toFixed(4)]),
        tint: 0xffd98a,
      }),
      Object.freeze({
        position: Object.freeze([toX(wx), toY(59), toZ(PLAN_C + 1.5)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(10.5 * VS).toFixed(4), +(14.5 * VS).toFixed(4)]),
        tint: 0xffd98a,
      })
    );
  }
  // 2F West & East gallery windows
  for (const wz of [42.5, 80.5]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(PLAN_A + 1.5), toY(58.5), toZ(wz)]),
        rotation: Object.freeze([0, Math.PI * 0.5, 0]),
        size: Object.freeze([+(9.5 * VS).toFixed(4), +(13.5 * VS).toFixed(4)]),
        tint: 0xffd98a,
      }),
      Object.freeze({
        position: Object.freeze([toX(PLAN_B - 1.5), toY(58.5), toZ(wz)]),
        rotation: Object.freeze([0, Math.PI * 0.5, 0]),
        size: Object.freeze([+(9.5 * VS).toFixed(4), +(13.5 * VS).toFixed(4)]),
        tint: 0xffd98a,
      })
    );
  }
  return Object.freeze(panes);
}

function buildClothParts() {
  return Object.freeze([
    Object.freeze({
      name: 'spice_arcade_awning_west',
      position: Object.freeze([toX(40), toY(34), toZ(PLAN_D + 1.6)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([1.95, 0.72]),
      tint: PAL.clothRed,
      pin: 'top',
      amplitude: 0.05,
      frequency: 1.3,
      phase: 0.2,
    }),
    Object.freeze({
      name: 'spice_arcade_awning_center',
      position: Object.freeze([toX(MID_X), toY(34), toZ(PLAN_D + 1.6)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([1.95, 0.72]),
      tint: PAL.clothOchre,
      pin: 'top',
      amplitude: 0.05,
      frequency: 1.3,
      phase: 1.35,
    }),
    Object.freeze({
      name: 'spice_arcade_awning_east',
      position: Object.freeze([toX(112), toY(34), toZ(PLAN_D + 1.6)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([1.95, 0.72]),
      tint: PAL.clothIndigo,
      pin: 'top',
      amplitude: 0.05,
      frequency: 1.3,
      phase: 2.5,
    }),
    Object.freeze({
      name: 'spice_bazaar_pennant_west',
      position: Object.freeze([toX(56), toY(72), toZ(PLAN_D + 1.2)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([0.46, 1.32]),
      tint: PAL.clothRed,
      pin: 'top',
      amplitude: 0.06,
      frequency: 1.4,
      phase: 0.7,
    }),
    Object.freeze({
      name: 'spice_bazaar_pennant_east',
      position: Object.freeze([toX(96), toY(72), toZ(PLAN_D + 1.2)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([0.46, 1.32]),
      tint: PAL.clothCream,
      pin: 'top',
      amplitude: 0.06,
      frequency: 1.4,
      phase: 2.1,
    }),
  ]);
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  buildGroundArcadeAndShop(g, isLod1);
  buildUpperDryingLoftAndRoof(g, isLod1);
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
  handle.paletteAccentHex = shadeColorHex(PAL.spiceTurmeric, 1.0);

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
