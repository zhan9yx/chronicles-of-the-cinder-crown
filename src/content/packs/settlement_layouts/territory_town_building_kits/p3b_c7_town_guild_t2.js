/**
 * Unified Variant B Sculptural Upgrade (VS = 0.0625m, S = 1.28) - Territory Town Guild Hall Tier 2
 * (c7_town_guild_t2 / 领地公会大厅二阶 / 城镇大公会总部)
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_guild_t2';

const VS = 0.0625;
const W = 195;
const H = 200;
const D = 164;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;

const PLAN_A = 26;
const PLAN_B = 169;
const PLAN_C = 28;
const PLAN_D = 118;
const LOGGIA_D = 136;
const MID_X = 97;
const MID_Z = 73;
const WALL_T = 5;

const GRADE = 0;
const FLOOR1_TOP = 3;       // ~0.19m ground commission hall & bounty gallery
const FLOOR2_SLAB_Y0 = 51;
const FLOOR2_SLAB_Y1 = 53;
const FLOOR2_TOP = 54;      // ~3.38m upper council gallery & knight's balcony
const PLATE = 102;          // ~6.38m main hall roof eave plate

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';
const MAT_BELL = 'guild_t2_muster_bell';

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
  d: LOGGIA_D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  name: '领地公会大厅二阶',
  nameEn: 'Town Guild Grand Lodge (Tier 2)',
  districtId: 'territory_town_civic_guild',
  buildingRole: 'territory_guild_t2',
  tier: 2,
  paletteKey: 'guild_ashlar_timber_royal',
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, LOGGIA_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([W, H, D]),
  minY: 0,
  doorW: +(29 * VS).toFixed(4),
  doorH: +(38 * VS).toFixed(4),
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, LOGGIA_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_guild_portico_arch',
      side: 'front',
      x: toX(MID_X),
      y: F1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(29 * VS).toFixed(4),
      clearHeightM: +(38 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_guild_courier_door',
      side: 'rear',
      x: toX(MID_X),
      y: F1_M,
      z: toZ(PLAN_C),
      clearWidthM: +(21 * VS).toFixed(4),
      clearHeightM: +(35 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'upper_knights_balcony_arch',
      side: 'front',
      x: toX(MID_X),
      y: F2_M,
      z: toZ(PLAN_D),
      clearWidthM: +(27 * VS).toFixed(4),
      clearHeightM: +(35 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'commission_hall_to_council_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(38), y: F1_M, z: toZ(108) }),
      end: Object.freeze({ x: toX(56), y: F2_M, z: toZ(108) }),
      widthM: +(16 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_commission_main_hall',
      name: '一层委托与接待大厅',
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
      id: 'south_bounty_notice_loggia',
      name: '南向悬赏告示廊与仪仗门廊',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(FLOOR2_SLAB_Y0),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(PLAN_A + 3), y: F1_M, z: toZ(PLAN_D) }),
        max: Object.freeze({ x: toX(PLAN_B - 3), y: toY(FLOOR2_SLAB_Y0), z: toZ(LOGGIA_D) }),
      }),
    }),
    Object.freeze({
      id: 'upper_council_gallery_hall',
      name: '二层长老议事与档案大厅',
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
      id: 'upper_knights_balcony_gallery',
      name: '二层骑士长廊阳台',
      floor: 1,
      floorY: F2_M,
      ceilingY: PLATE_M,
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(PLAN_A + 3), y: F2_M, z: toZ(PLAN_D) }),
        max: Object.freeze({ x: toX(PLAN_B - 3), y: PLATE_M, z: toZ(LOGGIA_D) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'appraisal_reception_counter', role: 'counter', floor: 0, x: toX(118), y: F1_M, z: toZ(51) }),
    Object.freeze({ id: 'guild_archive_vault_chest', role: 'storage', floor: 0, x: toX(148), y: F1_M, z: toZ(44) }),
    Object.freeze({ id: 'east_hall_hearth', role: 'hearth', floor: 0, x: toX(161), y: F1_M, z: toZ(MID_Z) }),
    Object.freeze({ id: 'upper_council_long_table', role: 'table', floor: 1, x: toX(115), y: F2_M, z: toZ(MID_Z) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: MAT_BELL,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(MID_X), toY(161), toZ(MID_Z)]),
    amplitude: 0.16,
    speed: 1.4,
  }),
]);

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({
    kind: 'chest',
    slots: 16,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'guild_south_portico_door_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(LOGGIA_D + 5) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_D) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_D - 10) }) }),
    }),
    Object.freeze({
      id: 'guild_north_courier_door_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_C - 8) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_C) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_C + 10) }) }),
    }),
    Object.freeze({
      id: 'guild_appraisal_counter_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(118), y: F1_M, z: toZ(61) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(118), y: F1_M, z: toZ(54) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(118), y: F1_M, z: toZ(64) }) }),
    }),
    Object.freeze({
      id: 'guild_archive_vault_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(148), y: F1_M, z: toZ(54) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(148), y: F1_M, z: toZ(46) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(148), y: F1_M, z: toZ(56) }) }),
    }),
    Object.freeze({
      id: 'guild_bell_spire_control_socket',
      part: MAT_BELL,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F2_M, z: toZ(MID_Z + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: toY(154), z: toZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F2_M, z: toZ(MID_Z + 13) }) }),
    }),
    Object.freeze({
      id: 'guild_portico_lanterns_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(77), y: F1_M, z: toZ(LOGGIA_D) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(77), y: toY(36), z: toZ(LOGGIA_D - 3) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(77), y: F1_M, z: toZ(LOGGIA_D + 3) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'guild_south_portico_door',
      kind: 'door',
      socket: 'guild_south_portico_door_socket',
      at: Object.freeze([toX(MID_X), F1_M, toZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'guild_north_courier_door',
      kind: 'door',
      socket: 'guild_north_courier_door_socket',
      at: Object.freeze([toX(MID_X), F1_M, toZ(PLAN_C)]),
    }),
    Object.freeze({
      id: 'guild_appraisal_counter',
      kind: 'counter',
      socket: 'guild_appraisal_counter_socket',
      at: Object.freeze([toX(118), F1_M, toZ(54)]),
    }),
    Object.freeze({
      id: 'guild_archive_vault',
      kind: 'storage',
      socket: 'guild_archive_vault_socket',
      accepts: Object.freeze(['scroll', 'document', 'gear', 'supply']),
      slots: 16,
      at: Object.freeze([toX(148), F1_M, toZ(46)]),
    }),
    Object.freeze({
      id: 'guild_bell_spire_control',
      kind: 'control',
      socket: 'guild_bell_spire_control_socket',
      node: MAT_BELL,
      at: Object.freeze([toX(MID_X), toY(154), toZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'guild_portico_lanterns',
      kind: 'light',
      socket: 'guild_portico_lanterns_socket',
      at: Object.freeze([toX(77), toY(36), toZ(LOGGIA_D - 3)]),
    }),
  ]),
});

// Royal guild dressed ashlar, warm cream plaster, dark oak, blue-grey slate roof, verdigris cupola, gilded crest
const PAL = Object.freeze({
  foundDark: 0x484e57,
  foundMid: 0x5f6772,
  foundLight: 0x7b838f,
  ashlarA: 0xbcb8ae,
  ashlarB: 0xa6a298,
  stoneTrim: 0xe3dfd2,
  plasterCream: 0xe8e0cf,
  plasterWarm: 0xd4cab6,
  timberDark: 0x4a3423,
  timberMid: 0x6b4d33,
  floorOakA: 0xb29067,
  floorOakB: 0x8f704b,
  flagstoneA: 0x838a94,
  flagstoneB: 0x6d747e,
  roofSlateA: 0x3b4554,
  roofSlateB: 0x4f5c6e,
  roofRidge: 0x2a323d,
  copperSpire: 0x4c8274,
  bronzeDark: 0x755728,
  bronzeGold: 0xd4a448,
  bronzeBright: 0xedd072,
  ironDark: 0x2a2f36,
  ironMid: 0x454d57,
  lampWarm: 0xffe08a,
  emberGlow: 0xff772e,
  parchment: 0xf2e6c9,
  waxRed: 0xb32e2e,
  bannerRed: 0x99262b,
  bannerBlue: 0x264878,
});

// Painted surface functions (replaces flat solid colors across all large surfaces)
const P_FOUND_DARK = paint('ashlar', PAL.foundDark);
const P_FOUND_MID = paint('ashlar', PAL.foundMid);
const P_ASHLAR_A = paint('ashlar', PAL.ashlarA);
const P_ASHLAR_B = paint('ashlar', PAL.ashlarB);
const P_STONE_TRIM = paint('ashlar', PAL.stoneTrim);
const P_PLASTER_CREAM = paint('plaster', PAL.plasterCream);
const P_PLASTER_WARM = paint('plaster', PAL.plasterWarm);
const P_TIMBER_DARK = paint('timber', PAL.timberDark);
const P_TIMBER_MID = paint('timber', PAL.timberMid);
const P_FLOOR_OAK_A = paint('timber', PAL.floorOakA);
const P_FLOOR_OAK_B = paint('timber', PAL.floorOakB);
const P_FLAGSTONE_A = paint('ashlar', PAL.flagstoneA);
const P_FLAGSTONE_B = paint('ashlar', PAL.flagstoneB);
const P_ROOF_SLATE_A = paint('tile', PAL.roofSlateA);
const P_ROOF_SLATE_B = paint('tile', PAL.roofSlateB);
const P_ROOF_RIDGE = paint('tile', PAL.roofRidge);
const P_COPPER_SPIRE = paint('tile', PAL.copperSpire);
const P_BRONZE_GOLD = paint('metal', PAL.bronzeGold);
const P_BRONZE_BRIGHT = paint('metal', PAL.bronzeBright);
const P_IRON_DARK = paint('metal', PAL.ironDark);

function ashlarTone(x, y, z) {
  const h = (((x / 8) | 0) + ((y / 5) | 0) + ((z / 8) | 0)) & 1;
  return h === 0 ? P_ASHLAR_A(x, y, z) : P_ASHLAR_B(x, y, z);
}

function plasterTone(x, y, z) {
  const h = (((x / 10) | 0) + ((y / 8) | 0) + ((z / 10) | 0)) % 3;
  return h === 0 ? P_PLASTER_WARM(x, y, z) : P_PLASTER_CREAM(x, y, z);
}

function slateTone(x, y, z) {
  return ((((x / 8) | 0) + ((y / 3) | 0)) & 1) === 0 ? P_ROOF_SLATE_A(x, y, z) : P_ROOF_SLATE_B(x, y, z);
}

function flagstoneTone(x, y, z) {
  return ((((x / 8) | 0) + ((z / 8) | 0)) & 1) === 0 ? P_FLAGSTONE_A(x, y, z) : P_FLAGSTONE_B(x, y, z);
}

function oakFloorTone(x, y, z) {
  return ((((x / 8) | 0) + ((z / 5) | 0)) & 1) === 0 ? P_FLOOR_OAK_A(x, y, z) : P_FLOOR_OAK_B(x, y, z);
}

/**
 * 1. Grounded Dressed-Ashlar Foundation, Flagstone Hall Floor & South Bounty Loggia.
 */
function buildFoundationAndGroundFloor(g, isLod1) {
  // Full grounded ashlar plinth (`y = 0..2`, minY = 0)
  g.box(PLAN_A - 5, 0, PLAN_C - 5, PLAN_B + 5, 1, LOGGIA_D + 8, P_FOUND_DARK);
  g.box(PLAN_A - 3, 2, PLAN_C - 3, PLAN_B + 3, 2, LOGGIA_D + 5, flagstoneTone);

  // Inner commission hall polished oak-and-flagstone floor (`y = 2`)
  g.box(PLAN_A + WALL_T, 2, PLAN_C + WALL_T, PLAN_B - WALL_T, 2, PLAN_D - WALL_T, oakFloorTone);
  // Central ceremonial flagstone aisle from South portico to North courier door
  g.box(MID_X - 12, 2, PLAN_C + 3, MID_X + 12, 2, LOGGIA_D + 4, flagstoneTone);

  // Flanking South ceremonial stone bollards with warm embers (`x = 72`, `x = 123`, `z = LOGGIA_D + 4`)
  for (const bx of [72, 123]) {
    g.box(bx - 3, 3, LOGGIA_D + 1, bx + 3, 10, LOGGIA_D + 6, P_FOUND_MID);
    g.box(bx - 3, 11, LOGGIA_D + 1, bx + 3, 13, LOGGIA_D + 6, P_STONE_TRIM);
    g.box(bx - 1, 14, LOGGIA_D + 3, bx + 1, 15, LOGGIA_D + 5, P_IRON_DARK, MAT_METAL);
    g.box(bx, 15, LOGGIA_D + 4, bx + 1, 17, LOGGIA_D + 5, PAL.emberGlow, MAT_LAMP);
  }

  // Ground-floor perimeter walls (`y = 3..50`): dressed ashlar lower wainscoting + warm plaster upper
  g.box(PLAN_A, 3, PLAN_D - WALL_T + 1, PLAN_B, 18, PLAN_D, ashlarTone);
  g.box(PLAN_A, 19, PLAN_D - WALL_T + 1, PLAN_B, 20, PLAN_D, P_STONE_TRIM);
  g.box(PLAN_A, 21, PLAN_D - WALL_T + 1, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, plasterTone);
  g.box(PLAN_A, 3, PLAN_C, PLAN_B, 18, PLAN_C + WALL_T - 1, ashlarTone);
  g.box(PLAN_A, 19, PLAN_C, PLAN_B, 20, PLAN_C + WALL_T - 1, P_STONE_TRIM);
  g.box(PLAN_A, 21, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_C + WALL_T - 1, plasterTone);
  g.box(PLAN_A, 3, PLAN_C, PLAN_A + WALL_T - 1, 18, PLAN_D, ashlarTone);
  g.box(PLAN_A, 19, PLAN_C, PLAN_A + WALL_T - 1, 20, PLAN_D, P_STONE_TRIM);
  g.box(PLAN_A, 21, PLAN_C, PLAN_A + WALL_T - 1, FLOOR2_SLAB_Y0 - 1, PLAN_D, plasterTone);
  g.box(PLAN_B - WALL_T + 1, 3, PLAN_C, PLAN_B, 18, PLAN_D, ashlarTone);
  g.box(PLAN_B - WALL_T + 1, 19, PLAN_C, PLAN_B, 20, PLAN_D, P_STONE_TRIM);
  g.box(PLAN_B - WALL_T + 1, 21, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, plasterTone);

  // Corner dressed-stone quoins & dark oak half-timber framing posts on 1F
  for (const qx of [PLAN_A, PLAN_B - 5]) {
    for (const qz of [PLAN_C, PLAN_D - 5]) {
      g.box(qx, 3, qz, qx + 5, FLOOR2_SLAB_Y0 - 1, qz + 5, P_STONE_TRIM);
    }
  }
  for (const tx of [46, 72, 123, 148]) {
    g.box(tx, 21, PLAN_C, tx + 3, FLOOR2_SLAB_Y0 - 1, PLAN_C + 1, P_TIMBER_DARK);
    g.box(tx, 21, PLAN_D - 1, tx + 3, FLOOR2_SLAB_Y0 - 1, PLAN_D, P_TIMBER_DARK);
  }
  for (const tz of [49, 72, 95]) {
    g.box(PLAN_A, 21, tz, PLAN_A + 1, FLOOR2_SLAB_Y0 - 1, tz + 3, P_TIMBER_DARK);
    g.box(PLAN_B - 1, 21, tz, PLAN_B, FLOOR2_SLAB_Y0 - 1, tz + 3, P_TIMBER_DARK);
  }

  // Clear South Main Entrance Archway (`x = 83..111`, `y = 3..40`, 29v = 1.81m wide, 38v = 2.38m tall)
  g.clearBox(MID_X - 14, FLOOR1_TOP, PLAN_D - WALL_T - 1, MID_X + 14, 40, PLAN_D + 2);
  g.box(MID_X - 17, 3, PLAN_D - 1, MID_X - 15, 41, PLAN_D + 1, P_STONE_TRIM);
  g.box(MID_X + 15, 3, PLAN_D - 1, MID_X + 17, 41, PLAN_D + 1, P_STONE_TRIM);
  g.box(MID_X - 17, 41, PLAN_D - 1, MID_X + 17, 43, PLAN_D + 1, P_STONE_TRIM);

  // Clear North Courier Doorway (`x = 87..107`, `y = 3..37`, 21v = 1.31m wide, 35v = 2.19m tall)
  g.clearBox(MID_X - 10, FLOOR1_TOP, PLAN_C - 2, MID_X + 10, 37, PLAN_C + WALL_T + 1);
  g.box(MID_X - 13, 3, PLAN_C - 1, MID_X - 11, 38, PLAN_C + 1, P_STONE_TRIM);
  g.box(MID_X + 11, 3, PLAN_C - 1, MID_X + 13, 38, PLAN_C + 1, P_STONE_TRIM);
  g.box(MID_X - 13, 38, PLAN_C - 1, MID_X + 13, 41, PLAN_C + 1, P_STONE_TRIM);

  // ArchitecturalRelief on 1F Front, Rear, West & East facades
  if (!isLod1) {
    const frontStamp = wallFrame(g, 'front', PLAN_D);
    const rearStamp = wallFrame(g, 'rear', PLAN_C);
    const westStamp = wallFrame(g, 'left', PLAN_A);
    const eastStamp = wallFrame(g, 'right', PLAN_B);

    steppedPier(frontStamp, { center: MID_X - 16, base: FLOOR1_TOP, spring: 28, half: 3, stone: P_ASHLAR_B, trim: P_STONE_TRIM });
    steppedPier(frontStamp, { center: MID_X + 16, base: FLOOR1_TOP, spring: 28, half: 3, stone: P_ASHLAR_B, trim: P_STONE_TRIM });
    archRing(frontStamp, {
      center: MID_X, spring: 27, radius: 14, thickness: 3, depth: 3,
      stone: P_STONE_TRIM, joint: P_FOUND_DARK, key: P_BRONZE_GOLD,
    });

    steppedPier(rearStamp, { center: MID_X - 12, base: FLOOR1_TOP, spring: 26, half: 3, stone: P_ASHLAR_B, trim: P_STONE_TRIM });
    steppedPier(rearStamp, { center: MID_X + 12, base: FLOOR1_TOP, spring: 26, half: 3, stone: P_ASHLAR_B, trim: P_STONE_TRIM });
    archRing(rearStamp, {
      center: MID_X, spring: 25, radius: 10, thickness: 3, depth: 3,
      stone: P_STONE_TRIM, joint: P_FOUND_DARK, key: P_BRONZE_GOLD,
    });

    // Corner stepped piers & dressed stringcourse belt moldings
    for (const st of [rearStamp, frontStamp]) {
      steppedPier(st, { center: PLAN_A + 3, base: FLOOR1_TOP, spring: 22, half: 3, stone: P_FOUND_MID, trim: P_STONE_TRIM });
      steppedPier(st, { center: PLAN_B - 3, base: FLOOR1_TOP, spring: 22, half: 3, stone: P_FOUND_MID, trim: P_STONE_TRIM });
      st(PLAN_A + 6, 19, 0, PLAN_B - 6, 20, 2, P_STONE_TRIM);
    }
    for (const st of [westStamp, eastStamp]) {
      steppedPier(st, { center: PLAN_C + 3, base: FLOOR1_TOP, spring: 22, half: 3, stone: P_FOUND_MID, trim: P_STONE_TRIM });
      steppedPier(st, { center: PLAN_D - 3, base: FLOOR1_TOP, spring: 22, half: 3, stone: P_FOUND_MID, trim: P_STONE_TRIM });
      st(PLAN_C + 6, 19, 0, PLAN_D - 6, 20, 2, P_STONE_TRIM);
    }
  }

  // Ground-floor recessed windows on North, East & West walls
  for (const wx of [54, 133]) {
    g.clearBox(wx, 22, PLAN_C - 1, wx + 12, 38, PLAN_C + WALL_T);
    g.box(wx - 1, 20, PLAN_C - 1, wx + 13, 21, PLAN_C + 4, P_STONE_TRIM);
    g.box(wx - 1, 39, PLAN_C - 1, wx + 13, 40, PLAN_C + 4, P_TIMBER_DARK);
    if (!isLod1) {
      g.box(wx + 6, 22, PLAN_C + 1, wx + 6, 38, PLAN_C + 2, P_TIMBER_DARK);
      g.box(wx, 30, PLAN_C + 1, wx + 12, 30, PLAN_C + 2, P_TIMBER_DARK);
    }
  }
  for (const wz of [44, 92]) {
    g.clearBox(PLAN_A - 1, 22, wz, PLAN_A + WALL_T, 37, wz + 10);
    g.clearBox(PLAN_B - WALL_T, 22, wz, PLAN_B + 1, 37, wz + 10);
    g.box(PLAN_A - 1, 20, wz - 1, PLAN_A + 4, 21, wz + 11, P_STONE_TRIM);
    g.box(PLAN_B - 4, 20, wz - 1, PLAN_B + 1, 21, wz + 11, P_STONE_TRIM);
    if (!isLod1) {
      g.box(PLAN_A + 1, 22, wz + 5, PLAN_A + 2, 37, wz + 5, P_TIMBER_DARK);
      g.box(PLAN_B - 2, 22, wz + 5, PLAN_B - 1, 37, wz + 5, P_TIMBER_DARK);
    }
  }

  // South Covered Bounty Notice Loggia Columns (`z = LOGGIA_D - 3..LOGGIA_D`, supporting 2F Knight's Balcony)
  for (const cx of [PLAN_A + 3, 54, 77, 118, 141, PLAN_B - 5]) {
    g.box(cx - 1, 3, LOGGIA_D - 4, cx + 3, 9, LOGGIA_D, P_STONE_TRIM);
    g.box(cx, 10, LOGGIA_D - 3, cx + 2, FLOOR2_SLAB_Y0 - 1, LOGGIA_D - 1, P_TIMBER_DARK);
    g.box(cx - 1, 46, LOGGIA_D - 4, cx + 3, FLOOR2_SLAB_Y0 - 1, LOGGIA_D, P_TIMBER_MID);
  }
  // Longitudinal loggia beam carrying 2F balcony slab
  g.box(PLAN_A, 47, LOGGIA_D - 4, PLAN_B, FLOOR2_SLAB_Y0 - 1, LOGGIA_D, P_TIMBER_DARK);

  // Dual Exterior Covered Bounty Notice Boards flanking the South entrance (`x = 36..67` & `x = 128..159`)
  for (const [bx0, bx1] of [[36, 67], [128, 159]]) {
    g.box(bx0, 13, PLAN_D + 1, bx1, 31, PLAN_D + 3, P_TIMBER_DARK);
    g.box(bx0 + 1, 14, PLAN_D + 3, bx1 - 1, 30, PLAN_D + 3, P_TIMBER_MID);
    if (!isLod1) {
      for (let px = bx0 + 4; px <= bx1 - 6; px += 8) {
        g.box(px, 17, PLAN_D + 3, px + 4, 27, PLAN_D + 3, PAL.parchment);
        g.box(px + 1, 25, PLAN_D + 3, px + 3, 27, PLAN_D + 3, PAL.waxRed);
      }
    }
    const midB = Math.round((bx0 + bx1) * 0.5);
    g.box(midB - 1, 33, PLAN_D + 1, midB + 1, 35, PLAN_D + 5, P_IRON_DARK, MAT_METAL);
    g.box(midB, 31, PLAN_D + 4, midB + 1, 32, PLAN_D + 4, PAL.lampWarm, MAT_LAMP);
    g.box(bx0 + 4, 3, PLAN_D + 6, bx0 + 6, 6, PLAN_D + 10, P_TIMBER_DARK);
    g.box(bx1 - 6, 3, PLAN_D + 6, bx1 - 4, 6, PLAN_D + 10, P_TIMBER_DARK);
    g.box(bx0 + 3, 7, PLAN_D + 5, bx1 - 3, 9, PLAN_D + 12, P_FLOOR_OAK_B);
  }

  // Flanking South Portico Hanging Iron Lanterns (`x = 77, 118`, `z = LOGGIA_D - 3`)
  for (const lx of [77, 118]) {
    g.box(lx, 38, LOGGIA_D - 5, lx + 2, 40, LOGGIA_D - 3, P_IRON_DARK, MAT_METAL);
    g.box(lx, 33, LOGGIA_D - 5, lx + 2, 37, LOGGIA_D - 4, P_IRON_DARK, MAT_METAL);
    g.box(lx, 34, LOGGIA_D - 5, lx + 2, 36, LOGGIA_D - 4, PAL.lampWarm, MAT_LAMP);
  }

  // Interior 1F Furnishings (East side, completely clear of NW stairwell)
  g.box(102, 3, 46, 138, 15, 54, P_TIMBER_DARK);
  g.box(101, 16, 45, 140, 18, 55, P_FLOOR_OAK_A);
  g.box(110, 19, 49, 115, 19, 52, PAL.parchment);
  g.box(128, 19, 49, 131, 26, 51, P_BRONZE_GOLD, MAT_METAL);
  g.box(125, 24, 50, 133, 25, 50, P_BRONZE_BRIGHT, MAT_METAL);
  g.box(143, 3, 38, 156, 13, 46, P_TIMBER_DARK);
  g.box(143, 6, 38, 156, 8, 46, P_IRON_DARK, MAT_METAL);
  g.box(148, 10, 46, 151, 13, 46, P_BRONZE_GOLD, MAT_METAL);
}

/**
 * 2. Symmetric East & West Dressed-Stone Hearths with Continuous Hollow Flue Chimneys.
 */
function buildTwinChimneysAndHearths(g, isLod1) {
  for (const [cx0, cx1, isWest] of [
    [PLAN_A - 5, PLAN_A + 3, true],
    [PLAN_B - 3, PLAN_B + 5, false],
  ]) {
    const cz0 = MID_Z - 8;
    const cz1 = MID_Z + 8;
    // Lower hearth massif (`y = 3..59`)
    g.box(cx0, 3, cz0, cx1, 59, cz1, ashlarTone);
    g.box(cx0 - 1, 3, cz0 - 1, cx1 + 1, 18, cz1 + 1, P_FOUND_MID);
    g.box(cx0 - 1, 19, cz0 - 1, cx1 + 1, 20, cz1 + 1, P_STONE_TRIM);
    // Tapered upper stack rising past roof eaves (`y = 60..164`)
    g.box(cx0 + 1, 60, cz0 + 3, cx1 - 1, 161, cz1 - 3, ashlarTone);
    g.box(cx0, 162, cz0 + 1, cx1, 165, cz1 - 1, P_STONE_TRIM);
    if (!isLod1) {
      g.box(cx0, 156, cz0 + 2, cx1, 158, cz1 - 2, P_FOUND_MID);
      g.box(cx0, 112, cz0 + 2, cx1, 114, cz1 - 2, P_STONE_TRIM);
    }
    // Continuous hollow smoke flue (`y = 8..165`)
    const fx0 = cx0 + 3;
    const fx1 = cx1 - 3;
    g.clearBox(fx0, 8, MID_Z - 3, fx1, 165, MID_Z + 3);
    if (isWest) {
      g.clearBox(cx1 - 3, 5, MID_Z - 4, cx1 + 1, 19, MID_Z + 4);
    } else {
      g.clearBox(cx0 - 1, 5, MID_Z - 4, cx0 + 3, 19, MID_Z + 4);
    }
    g.box(fx0, 4, MID_Z - 3, fx1, 5, MID_Z + 3, PAL.emberGlow, MAT_LAMP);
  }
}

/**
 * 3. Floor 2 Council Gallery, Knight's Balcony, Steep Slate Roof & Bell-Spire Cupola.
 */
function buildUpperCouncilAndRoof(g, isLod1) {
  // Floor 2 oak deck spanning main hall and full-width South Knight's Balcony (`y = 51..53`)
  g.box(PLAN_A, FLOOR2_SLAB_Y0, PLAN_C, PLAN_B, FLOOR2_SLAB_Y1, LOGGIA_D, oakFloorTone);
  g.box(PLAN_A - 1, FLOOR2_SLAB_Y0, PLAN_C - 1, PLAN_B + 1, FLOOR2_SLAB_Y1, PLAN_C, P_TIMBER_DARK);
  g.box(PLAN_A - 1, FLOOR2_SLAB_Y0, LOGGIA_D - 1, PLAN_B + 1, FLOOR2_SLAB_Y1, LOGGIA_D + 1, P_TIMBER_DARK);

  // Upper half-timbered cream-plaster walls (`y = 54..101`)
  g.box(PLAN_A, FLOOR2_TOP, PLAN_D - WALL_T + 1, PLAN_B, PLATE - 1, PLAN_D, plasterTone);
  g.box(PLAN_A, FLOOR2_TOP, PLAN_C, PLAN_B, PLATE - 1, PLAN_C + WALL_T - 1, plasterTone);
  g.box(PLAN_A, FLOOR2_TOP, PLAN_C, PLAN_A + WALL_T - 1, PLATE - 1, PLAN_D, plasterTone);
  g.box(PLAN_B - WALL_T + 1, FLOOR2_TOP, PLAN_C, PLAN_B, PLATE - 1, PLAN_D, plasterTone);

  // Timber vertical studs & mid-rail half-timbering bands on 2F
  g.box(PLAN_A - 1, 74, PLAN_C - 1, PLAN_B + 1, 77, PLAN_C, P_TIMBER_DARK);
  g.box(PLAN_A - 1, 74, PLAN_D, PLAN_B + 1, 77, PLAN_D + 1, P_TIMBER_DARK);
  g.box(PLAN_A - 1, 74, PLAN_C, PLAN_A, 77, PLAN_D, P_TIMBER_DARK);
  g.box(PLAN_B, 74, PLAN_C, PLAN_B + 1, 77, PLAN_D, P_TIMBER_DARK);
  for (const tx of [PLAN_A, 46, 72, 123, 148, PLAN_B - 3]) {
    g.box(tx, FLOOR2_TOP, PLAN_C - 1, tx + 3, PLATE - 1, PLAN_C, P_TIMBER_DARK);
    g.box(tx, FLOOR2_TOP, PLAN_D, tx + 3, PLATE - 1, PLAN_D + 1, P_TIMBER_DARK);
  }
  for (const tz of [PLAN_C, 49, 72, 95, PLAN_D - 3]) {
    g.box(PLAN_A - 1, FLOOR2_TOP, tz, PLAN_A, PLATE - 1, tz + 3, P_TIMBER_DARK);
    g.box(PLAN_B, FLOOR2_TOP, tz, PLAN_B + 1, PLATE - 1, tz + 3, P_TIMBER_DARK);
  }

  // Clear 2F South Knight's Balcony Archway (`x = 84..110`, `y = 54..88`)
  g.clearBox(MID_X - 13, FLOOR2_TOP, PLAN_D - WALL_T - 1, MID_X + 13, 88, PLAN_D + 2);
  g.box(MID_X - 15, FLOOR2_TOP, PLAN_D - 1, MID_X - 14, 90, PLAN_D + 1, P_TIMBER_DARK);
  g.box(MID_X + 14, FLOOR2_TOP, PLAN_D - 1, MID_X + 15, 90, PLAN_D + 1, P_TIMBER_DARK);
  g.box(MID_X - 15, 90, PLAN_D - 1, MID_X + 15, 92, PLAN_D + 1, P_TIMBER_DARK);

  if (!isLod1) {
    const front2F = wallFrame(g, 'front', PLAN_D);
    archRing(front2F, {
      center: MID_X, spring: 76, radius: 13, thickness: 3, depth: 3,
      stone: P_STONE_TRIM, joint: P_TIMBER_DARK, key: P_BRONZE_GOLD,
    });
  }

  // 2F Stained-Glass Recessed Windows (South flanking balcony, North, East & West)
  for (const wx of [44, 138]) {
    g.clearBox(wx, 67, PLAN_D - WALL_T, wx + 13, 84, PLAN_D + 1);
    g.box(wx - 1, 65, PLAN_D - 1, wx + 14, 66, PLAN_D + 2, P_STONE_TRIM);
    g.clearBox(wx, 67, PLAN_C - 1, wx + 13, 84, PLAN_C + WALL_T);
    g.box(wx - 1, 65, PLAN_C - 2, wx + 14, 66, PLAN_C + 1, P_STONE_TRIM);
    if (!isLod1) {
      g.box(wx + 6, 67, PLAN_D - 2, wx + 7, 84, PLAN_D - 1, P_TIMBER_DARK);
      g.box(wx + 6, 67, PLAN_C + 1, wx + 7, 84, PLAN_C + 2, P_TIMBER_DARK);
    }
  }
  for (const wz of [44, 92]) {
    g.clearBox(PLAN_A - 1, 67, wz, PLAN_A + WALL_T, 83, wz + 10);
    g.clearBox(PLAN_B - WALL_T, 67, wz, PLAN_B + 1, 83, wz + 10);
    if (!isLod1) {
      g.box(PLAN_A - 1, 65, wz - 1, PLAN_A + 4, 66, wz + 11, P_STONE_TRIM);
      g.box(PLAN_B - 4, 65, wz - 1, PLAN_B + 1, 66, wz + 11, P_STONE_TRIM);
    }
  }

  // South Colonnaded Knight's Balcony Balustrade & Upper Timber Columns (`z = LOGGIA_D - 3..LOGGIA_D`)
  g.box(PLAN_A + 3, 67, LOGGIA_D - 3, PLAN_B - 3, 69, LOGGIA_D, P_TIMBER_DARK);
  for (let bx = PLAN_A + 5; bx <= PLAN_B - 5; bx += 5) {
    g.box(bx, FLOOR2_TOP, LOGGIA_D - 3, bx + 1, 67, LOGGIA_D - 1, P_TIMBER_MID);
  }
  g.box(PLAN_A + 1, 67, PLAN_D, PLAN_A + 4, 69, LOGGIA_D, P_TIMBER_DARK);
  g.box(PLAN_B - 4, 67, PLAN_D, PLAN_B - 1, 69, LOGGIA_D, P_TIMBER_DARK);
  for (const cx of [PLAN_A + 3, 54, 77, 118, 141, PLAN_B - 5]) {
    g.box(cx, FLOOR2_TOP, LOGGIA_D - 3, cx + 2, PLATE - 1, LOGGIA_D - 1, P_TIMBER_DARK);
  }
  g.box(PLAN_A, PLATE - 3, LOGGIA_D - 4, PLAN_B, PLATE, LOGGIA_D, P_TIMBER_DARK);

  // Gilded-Bronze Sword-and-Shield Guild Crest centered on South Balcony Pediment
  g.box(MID_X - 8, 91, LOGGIA_D, MID_X + 8, 105, LOGGIA_D + 1, P_IRON_DARK, MAT_METAL);
  g.box(MID_X - 6, 92, LOGGIA_D + 1, MID_X + 6, 104, LOGGIA_D + 2, P_BRONZE_GOLD, MAT_METAL);
  g.box(MID_X - 1, 88, LOGGIA_D + 1, MID_X + 1, 110, LOGGIA_D + 3, P_BRONZE_BRIGHT, MAT_METAL);
  g.box(MID_X - 6, 97, LOGGIA_D + 1, MID_X + 6, 99, LOGGIA_D + 3, P_BRONZE_BRIGHT, MAT_METAL);

  // 2F Knight's Balcony Guard Wall Lanterns (`x = 77, 118`, `z = LOGGIA_D - 3`)
  for (const lx of [77, 118]) {
    g.box(lx, 87, LOGGIA_D - 4, lx + 2, 88, LOGGIA_D + 1, P_IRON_DARK, MAT_METAL);
    g.box(lx, 82, LOGGIA_D, lx + 2, 86, LOGGIA_D + 2, P_IRON_DARK, MAT_METAL);
    g.box(lx, 83, LOGGIA_D + 1, lx + 2, 85, LOGGIA_D + 2, PAL.lampWarm, MAT_LAMP);
  }

  // Interior 2F Council Gallery Furnishings (East half, clear of NW stairwell)
  g.box(97, FLOOR2_TOP, 64, 101, 64, 82, P_TIMBER_DARK);
  g.box(132, FLOOR2_TOP, 64, 136, 64, 82, P_TIMBER_DARK);
  g.box(95, 65, 61, 138, 67, 84, P_FLOOR_OAK_B);
  g.box(108, 68, 68, 125, 68, 78, paint('plaster', PAL.parchment));
  g.box(115, 68, 72, 118, 72, 74, P_BRONZE_GOLD, MAT_METAL);
  g.box(116, 73, 73, 117, 74, 73, PAL.lampWarm, MAT_LAMP);
  g.box(97, FLOOR2_TOP, 35, 151, 87, 40, P_TIMBER_DARK);
  if (!isLod1) {
    for (const sy of [61, 70, 79]) {
      g.box(100, sy, 38, 148, sy + 3, 40, PAL.parchment);
    }
  }

  // Steep Blue-Grey Slate Gable Roof (`z = 23..141`, ridge along `z = 82`, thick = 4)
  const roofHalfZ = 59;
  const roofRise = 46;
  const roofMidZ = 82;
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const ry = PLATE + Math.round(((roofHalfZ - dz) / roofHalfZ) * roofRise);
    const zN = roofMidZ - dz;
    const zS = roofMidZ + dz;
    g.box(PLAN_A - 5, ry, zN, PLAN_B + 5, ry + 3, zN, slateTone);
    g.box(PLAN_A - 5, ry, zS, PLAN_B + 5, ry + 3, zS, slateTone);
    if (zN >= PLAN_C && zN <= PLAN_D) {
      g.box(PLAN_A, PLATE, zN, PLAN_A + 3, ry, zN, plasterTone);
      g.box(PLAN_B - 3, PLATE, zN, PLAN_B, ry, zN, plasterTone);
    }
    if (zS >= PLAN_C && zS <= PLAN_D) {
      g.box(PLAN_A, PLATE, zS, PLAN_A + 3, ry, zS, plasterTone);
      g.box(PLAN_B - 3, PLATE, zS, PLAN_B, ry, zS, plasterTone);
    }
    if (!isLod1) {
      g.box(PLAN_A - 6, ry - 1, zN, PLAN_A - 5, ry + 4, zN, P_TIMBER_DARK);
      g.box(PLAN_A - 6, ry - 1, zS, PLAN_A - 5, ry + 4, zS, P_TIMBER_DARK);
      g.box(PLAN_B + 5, ry - 1, zN, PLAN_B + 6, ry + 4, zN, P_TIMBER_DARK);
      g.box(PLAN_B + 5, ry - 1, zS, PLAN_B + 6, ry + 4, zS, P_TIMBER_DARK);
    }
  }
  // Exposed timber eaves rafters on North & South eaves (LOD0)
  if (!isLod1) {
    for (let rx = PLAN_A - 3; rx <= PLAN_B + 3; rx += 8) {
      g.box(rx, PLATE - 2, roofMidZ - roofHalfZ, rx + 2, PLATE, roofMidZ - roofHalfZ + 5, P_TIMBER_MID);
      g.box(rx, PLATE - 2, roofMidZ + roofHalfZ - 5, rx + 2, PLATE, roofMidZ + roofHalfZ, P_TIMBER_MID);
    }
  }
  // Roof ridge crest beam (`y = 149..153, z = 79..85`)
  g.box(PLAN_A - 6, PLATE + roofRise + 1, roofMidZ - 3, PLAN_B + 6, PLATE + roofRise + 5, roofMidZ + 3, P_ROOF_RIDGE);

  // Central Verdigris-Copper Bell-Spire Cupola (`x = 87..107, z = 72..92, y = 141..196`)
  g.box(MID_X - 10, 141, roofMidZ - 10, MID_X + 10, 151, roofMidZ + 10, P_TIMBER_DARK);
  for (const [kx, kz] of [
    [MID_X - 9, roofMidZ - 9],
    [MID_X + 6, roofMidZ - 9],
    [MID_X - 9, roofMidZ + 6],
    [MID_X + 6, roofMidZ + 6],
  ]) {
    g.box(kx, 152, kz, kx + 3, 169, kz + 3, P_STONE_TRIM);
  }
  g.box(MID_X - 10, 169, roofMidZ - 10, MID_X + 10, 172, roofMidZ + 10, P_TIMBER_DARK);
  g.box(MID_X - 1, 163, roofMidZ - 1, MID_X + 1, 169, roofMidZ + 1, P_IRON_DARK, MAT_BELL);
  g.box(MID_X - 4, 155, roofMidZ - 4, MID_X + 4, 162, roofMidZ + 4, P_BRONZE_GOLD, MAT_BELL);
  g.box(MID_X - 5, 152, roofMidZ - 5, MID_X + 5, 155, roofMidZ + 5, P_BRONZE_BRIGHT, MAT_BELL);

  // Verdigris-copper pyramidal spire roof over cupola (`y = 173..191`)
  for (let sy = 0; sy <= 18; sy += 1) {
    const r = Math.max(1, Math.round(12 - sy * 0.6));
    g.box(MID_X - r, 173 + sy, roofMidZ - r, MID_X + r, 173 + sy, roofMidZ + r, P_COPPER_SPIRE);
  }
  // Gilded finial spire tip (`y = 192..196`)
  g.box(MID_X, 192, roofMidZ, MID_X + 1, 196, roofMidZ + 1, P_BRONZE_BRIGHT, MAT_METAL);
}

/**
 * 4. Continuous Walkable 1:2 Switchback Oak Staircase in NW Stairwell.
 */
function buildSwitchbackStaircase(g) {
  // Carve full Floor 2 stairwell opening (`x = 31..64, z = 36..108, y = 51..53`)
  g.clearBox(31, FLOOR2_SLAB_Y0, 36, 64, FLOOR2_SLAB_Y1, 108);

  // Flight 1: West run ascending South-to-North (`x = 31..46`, 25 steps, 1:2 slope)
  for (let s = 0; s < 25; s += 1) {
    const z1 = 108 - s * 2;
    const z0 = z1 - 2;
    const sy = FLOOR1_TOP + s; // s=0 at y=3 .. s=24 at y=27
    const baseY = Math.max(3, sy - 4);
    g.box(31, baseY, z0, 46, Math.max(baseY, sy - 1), z1, P_TIMBER_MID);
    g.box(31, sy, z0, 46, sy, z1, P_FLOOR_OAK_A);
  }

  // Mid-Landing (`x = 31..64, z = 36..58, y = 25..27`)
  g.box(31, 24, 36, 64, 26, 58, P_TIMBER_DARK);
  g.box(31, 27, 36, 64, 27, 58, P_FLOOR_OAK_A);
  for (const [px, pz] of [[31, 36], [61, 36], [31, 55], [61, 55]]) {
    g.box(px, 3, pz, px + 3, 24, pz + 3, P_TIMBER_DARK);
  }

  // Flight 2: East run ascending North-to-South (`x = 49..64`, 26 steps, 1:2 slope)
  for (let s = 0; s < 26; s += 1) {
    const z0 = 57 + s * 2;
    const z1 = z0 + 2; // s=25 reaches z=109, y=53 (flush with FLOOR2_SLAB_Y1)
    const sy = 28 + s; // s=0 at y=28 .. s=25 at y=53
    const baseY = Math.max(26, sy - 4);
    g.box(49, baseY, z0, 64, Math.max(baseY, sy - 1), z1, P_TIMBER_MID);
    g.box(49, sy, z0, 64, sy, z1, P_FLOOR_OAK_A);
  }

  // Central stair divider post & 2F stairwell safety balustrades
  g.box(47, 3, 56, 48, 67, 58, P_TIMBER_DARK);
  g.box(65, FLOOR2_TOP, 36, 66, 67, 107, P_TIMBER_DARK);
  g.box(31, FLOOR2_TOP, 108, 48, 67, 109, P_TIMBER_DARK);
  g.box(65, 65, 36, 67, 67, 108, P_TIMBER_MID);
  g.box(31, 65, 108, 48, 67, 110, P_TIMBER_MID);
}

function buildGlassPanes() {
  const panes = [];
  for (const wx of [60, 139]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(wx), toY(30), toZ(PLAN_C + 2)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(12.5 * VS).toFixed(4), +(17 * VS).toFixed(4)]),
        tint: 0xffd98e,
      })
    );
  }
  for (const wz of [49, 97]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(PLAN_A + 2), toY(29.5), toZ(wz)]),
        rotation: Object.freeze([0, Math.PI * 0.5, 0]),
        size: Object.freeze([+(10.5 * VS).toFixed(4), +(16 * VS).toFixed(4)]),
        tint: 0xffd98e,
      }),
      Object.freeze({
        position: Object.freeze([toX(PLAN_B - 2), toY(29.5), toZ(wz)]),
        rotation: Object.freeze([0, Math.PI * 0.5, 0]),
        size: Object.freeze([+(10.5 * VS).toFixed(4), +(16 * VS).toFixed(4)]),
        tint: 0xffd98e,
      })
    );
  }
  for (const wx of [50.5, 144.5]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(wx), toY(75.5), toZ(PLAN_D - 2)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(13.5 * VS).toFixed(4), +(18 * VS).toFixed(4)]),
        tint: 0xffe09a,
      }),
      Object.freeze({
        position: Object.freeze([toX(wx), toY(75.5), toZ(PLAN_C + 2)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(13.5 * VS).toFixed(4), +(18 * VS).toFixed(4)]),
        tint: 0xffe09a,
      })
    );
  }
  for (const wz of [49, 97]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(PLAN_A + 2), toY(75), toZ(wz)]),
        rotation: Object.freeze([0, Math.PI * 0.5, 0]),
        size: Object.freeze([+(10.5 * VS).toFixed(4), +(17 * VS).toFixed(4)]),
        tint: 0xffe09a,
      }),
      Object.freeze({
        position: Object.freeze([toX(PLAN_B - 2), toY(75), toZ(wz)]),
        rotation: Object.freeze([0, Math.PI * 0.5, 0]),
        size: Object.freeze([+(10.5 * VS).toFixed(4), +(17 * VS).toFixed(4)]),
        tint: 0xffe09a,
      })
    );
  }
  return Object.freeze(panes);
}

function buildClothParts() {
  return Object.freeze([
    Object.freeze({
      name: 'guild_portico_banner_west',
      position: Object.freeze([toX(54), toY(44), toZ(LOGGIA_D + 0.8)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([0.52, 1.45]),
      tint: PAL.bannerRed,
      pin: 'top',
      amplitude: 0.055,
      frequency: 1.25,
      phase: 0.25,
    }),
    Object.freeze({
      name: 'guild_portico_banner_east',
      position: Object.freeze([toX(141), toY(44), toZ(LOGGIA_D + 0.8)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([0.52, 1.45]),
      tint: PAL.bannerBlue,
      pin: 'top',
      amplitude: 0.055,
      frequency: 1.25,
      phase: 1.75,
    }),
    Object.freeze({
      name: 'guild_balcony_banner_west',
      position: Object.freeze([toX(77), toY(92), toZ(LOGGIA_D + 0.8)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([0.48, 1.35]),
      tint: PAL.bannerBlue,
      pin: 'top',
      amplitude: 0.06,
      frequency: 1.35,
      phase: 0.9,
    }),
    Object.freeze({
      name: 'guild_balcony_banner_east',
      position: Object.freeze([toX(118), toY(92), toZ(LOGGIA_D + 0.8)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([0.48, 1.35]),
      tint: PAL.bannerRed,
      pin: 'top',
      amplitude: 0.06,
      frequency: 1.35,
      phase: 2.35,
    }),
  ]);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  buildFoundationAndGroundFloor(g, isLod1);
  buildTwinChimneysAndHearths(g, isLod1);
  buildUpperCouncilAndRoof(g, isLod1);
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
  handle.paletteAccentHex = shadeColorHex(PAL.bronzeGold, 1.0);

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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.75,12.375,7.75],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.124,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.822,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.124,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-1.822,"z":0,"hx":1.953,"hz":2.8675,"floorY":0,"ceiling":4.02},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":1.973,"z":-1.329,"hx":1.802,"hz":1.5385,"floorY":0,"ceiling":4.02},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":1.973,"z":1.5585,"hx":1.802,"hz":1.3091,"floorY":0,"ceiling":4.02},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-1.822,"z":0,"hx":1.953,"hz":2.8675,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":1.973,"z":0,"hx":1.802,"hz":2.8675,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-0.6502,0,-1.329],[0.8918,0,-1.329]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[1.973,0,-0.4059],[1.973,0,0.773]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-0.6502,4.2,0],[0.8918,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-1.822,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[1.973,0,-1.329]},{"id":"target_f0_goods_vault","kind":"room","at":[1.973,0,1.5585]},{"id":"target_f1_merchant_office","kind":"room","at":[-1.822,4.2,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[1.973,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.124,"z":0,"hx":1.651,"hz":2.8675,"floorY":0,"ceiling":4.02},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":1.671,"z":-1.5585,"hx":2.104,"hz":1.3091,"floorY":0,"ceiling":4.02},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":1.671,"z":1.3291,"hx":2.104,"hz":1.5385,"floorY":0,"ceiling":4.02},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.124,"z":0,"hx":1.651,"hz":2.8675,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":1.671,"z":0,"hx":2.104,"hz":2.8675,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-1.1334,0,-1.5585],[0.4086,0,-1.5585]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[1.671,0,-0.773],[1.671,0,0.406]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-1.1334,4.2,0],[0.4086,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.124,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[1.671,0,-1.5585]},{"id":"target_f0_goods_vault","kind":"room","at":[1.671,0,1.3291]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.124,4.2,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[1.671,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
