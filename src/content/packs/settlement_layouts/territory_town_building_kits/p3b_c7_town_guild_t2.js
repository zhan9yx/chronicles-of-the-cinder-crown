/**
 * Phase 3 (S2_PHASE3) Wave P3B31 Seat 2 - Territory Town Guild Hall Tier 2
 * (c7_town_guild_t2 / 领地公会大厅二阶 / 城镇大公会总部)
 *
 * Independent standalone Voxel V3 architecture module:
 *  - Grounded Ashlar Plinth & Covered Bounty Notice Gallery (0.16m): Grounded
 *    dressed-stone base (minY = 0, groundOffsetY = 0), twin-column semicircular
 *    South entrance portico crowned by a gilded-bronze sword-and-shield guild
 *    crest, flanking covered bounty boards with parchment scrolls, wax seals,
 *    and brass reading lanterns, plus clearBox-excavated South main archway and
 *    North courier door (zero glass in passages).
 *  - Commission Hall & Twin Continuous-Flue Hearths: Walkable 1F reception and
 *    appraisal counter hall with symmetric East/West dressed-stone fireplaces
 *    and genuine continuous hollow chimney flues rising cleanly past the slate
 *    eaves, plus an archive vault chest (16 storage slots).
 *  - Continuous 1:2 Switchback Oak Staircase (0.16m -> 3.36m): Wide 1.04m
 *    switchback staircase in the NW stairwell ascending smoothly from Floor 1
 *    (0.16m) via a mid-landing (1.76m) to Floor 2 (3.36m) with >= 2.0m headroom
 *    throughout.
 *  - Upper Council Gallery, Knight's Balcony & Bell-Spire Cupola (3.36m):
 *    Half-timbered warm-plaster council chamber with long council table, ledger
 *    shelves, clearBox-excavated South balcony archway opening onto the full-width
 *    colonnaded Knight's Balcony, warm stained-glass windows (glassPanes), royal
 *    crimson-and-blue guild banners (clothParts), steep slate gable roof, and a
 *    verdigris-copper bell-spire cupola housing a swinging bronze muster bell
 *    (named child mesh guild_t2_muster_bell driven by kineticParts hinge).
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_town_guild_t2';

const VS = 0.08;
const W = 152;
const H = 156;
const D = 128;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;

const PLAN_A = 20;
const PLAN_B = 132;
const PLAN_C = 22;
const PLAN_D = 92;
const LOGGIA_D = 106;
const MID_X = 76;
const MID_Z = 57;
const WALL_T = 4;

const GRADE = 0;
const FLOOR1_TOP = 2;       // 0.16m ground commission hall & bounty gallery
const FLOOR2_SLAB_Y0 = 40;
const FLOOR2_SLAB_Y1 = 41;
const FLOOR2_TOP = 42;      // 3.36m upper council gallery & knight's balcony
const PLATE = 80;           // 6.40m main hall roof eave plate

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
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, LOGGIA_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([W, H, D]),
  minY: 0,
  doorW: +(23 * VS).toFixed(4),
  doorH: +(30 * VS).toFixed(4),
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
      clearWidthM: +(23 * VS).toFixed(4),
      clearHeightM: +(30 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_guild_courier_door',
      side: 'rear',
      x: toX(MID_X),
      y: F1_M,
      z: toZ(PLAN_C),
      clearWidthM: +(17 * VS).toFixed(4),
      clearHeightM: +(28 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'upper_knights_balcony_arch',
      side: 'front',
      x: toX(MID_X),
      y: F2_M,
      z: toZ(PLAN_D),
      clearWidthM: +(21 * VS).toFixed(4),
      clearHeightM: +(28 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'commission_hall_to_council_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(30), y: F1_M, z: toZ(84) }),
      end: Object.freeze({ x: toX(44), y: F2_M, z: toZ(84) }),
      widthM: +(13 * VS).toFixed(4),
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
        min: Object.freeze({ x: toX(PLAN_A + 2), y: F1_M, z: toZ(PLAN_D) }),
        max: Object.freeze({ x: toX(PLAN_B - 2), y: toY(FLOOR2_SLAB_Y0), z: toZ(LOGGIA_D) }),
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
        min: Object.freeze({ x: toX(PLAN_A + 2), y: F2_M, z: toZ(PLAN_D) }),
        max: Object.freeze({ x: toX(PLAN_B - 2), y: PLATE_M, z: toZ(LOGGIA_D) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'appraisal_reception_counter', role: 'counter', floor: 0, x: toX(92), y: F1_M, z: toZ(40) }),
    Object.freeze({ id: 'guild_archive_vault_chest', role: 'storage', floor: 0, x: toX(116), y: F1_M, z: toZ(34) }),
    Object.freeze({ id: 'east_hall_hearth', role: 'hearth', floor: 0, x: toX(126), y: F1_M, z: toZ(MID_Z) }),
    Object.freeze({ id: 'upper_council_long_table', role: 'table', floor: 1, x: toX(90), y: F2_M, z: toZ(MID_Z) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: MAT_BELL,
    mode: 'hinge',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(MID_X), toY(126), toZ(MID_Z)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(LOGGIA_D + 4) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_D) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_D - 8) }) }),
    }),
    Object.freeze({
      id: 'guild_north_courier_door_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_C - 6) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_C) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_C + 8) }) }),
    }),
    Object.freeze({
      id: 'guild_appraisal_counter_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(92), y: F1_M, z: toZ(48) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(92), y: F1_M, z: toZ(42) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(92), y: F1_M, z: toZ(50) }) }),
    }),
    Object.freeze({
      id: 'guild_archive_vault_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(116), y: F1_M, z: toZ(42) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(116), y: F1_M, z: toZ(36) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(116), y: F1_M, z: toZ(44) }) }),
    }),
    Object.freeze({
      id: 'guild_bell_spire_control_socket',
      part: MAT_BELL,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F2_M, z: toZ(MID_Z + 8) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: toY(120), z: toZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F2_M, z: toZ(MID_Z + 10) }) }),
    }),
    Object.freeze({
      id: 'guild_portico_lanterns_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(60), y: F1_M, z: toZ(LOGGIA_D) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(60), y: toY(28), z: toZ(LOGGIA_D - 2) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(60), y: F1_M, z: toZ(LOGGIA_D + 2) }) }),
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
      at: Object.freeze([toX(92), F1_M, toZ(42)]),
    }),
    Object.freeze({
      id: 'guild_archive_vault',
      kind: 'storage',
      socket: 'guild_archive_vault_socket',
      accepts: Object.freeze(['scroll', 'document', 'gear', 'supply']),
      slots: 16,
      at: Object.freeze([toX(116), F1_M, toZ(36)]),
    }),
    Object.freeze({
      id: 'guild_bell_spire_control',
      kind: 'control',
      socket: 'guild_bell_spire_control_socket',
      node: MAT_BELL,
      at: Object.freeze([toX(MID_X), toY(120), toZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'guild_portico_lanterns',
      kind: 'light',
      socket: 'guild_portico_lanterns_socket',
      at: Object.freeze([toX(60), toY(28), toZ(LOGGIA_D - 2)]),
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

function ashlarTone(x, y, z) {
  const h = (((x / 6) | 0) + ((y / 4) | 0) + ((z / 6) | 0)) & 1;
  return h === 0 ? PAL.ashlarA : PAL.ashlarB;
}

function plasterTone(x, y, z) {
  const h = (((x / 8) | 0) + ((y / 6) | 0) + ((z / 8) | 0)) % 3;
  return h === 0 ? PAL.plasterWarm : PAL.plasterCream;
}

function slateTone(x, y, _z) {
  return ((((x / 6) | 0) + ((y / 2) | 0)) & 1) === 0 ? PAL.roofSlateA : PAL.roofSlateB;
}

function flagstoneTone(x, _y, z) {
  return ((((x / 6) | 0) + ((z / 6) | 0)) & 1) === 0 ? PAL.flagstoneA : PAL.flagstoneB;
}

function oakFloorTone(x, _y, z) {
  return ((((x / 6) | 0) + ((z / 4) | 0)) & 1) === 0 ? PAL.floorOakA : PAL.floorOakB;
}

/**
 * 1. Grounded Dressed-Ashlar Foundation, Flagstone Hall Floor & South Bounty Loggia.
 */
function buildFoundationAndGroundFloor(g, isLod1) {
  // Full grounded ashlar plinth (`y = 0..1`, minY = 0)
  g.box(PLAN_A - 4, 0, PLAN_C - 4, PLAN_B + 4, 0, LOGGIA_D + 6, PAL.foundDark);
  g.box(PLAN_A - 2, 1, PLAN_C - 2, PLAN_B + 2, 1, LOGGIA_D + 4, flagstoneTone);

  // Inner commission hall polished oak-and-flagstone floor (`y = 1`)
  g.box(PLAN_A + WALL_T, 1, PLAN_C + WALL_T, PLAN_B - WALL_T, 1, PLAN_D - WALL_T, oakFloorTone);
  // Central ceremonial flagstone aisle from South portico to North courier door
  g.box(MID_X - 9, 1, PLAN_C + 2, MID_X + 9, 1, LOGGIA_D + 3, flagstoneTone);

  // Flanking South ceremonial stone bollards with warm embers (`x = 56`, `x = 96`, `z = LOGGIA_D + 3`)
  for (const bx of [56, 96]) {
    g.box(bx - 2, 2, LOGGIA_D + 1, bx + 2, 8, LOGGIA_D + 5, PAL.foundMid);
    g.box(bx - 2, 9, LOGGIA_D + 1, bx + 2, 10, LOGGIA_D + 5, PAL.stoneTrim);
    g.box(bx - 1, 11, LOGGIA_D + 2, bx + 1, 12, LOGGIA_D + 4, PAL.ironDark, MAT_METAL);
    g.box(bx, 12, LOGGIA_D + 3, bx, 13, LOGGIA_D + 3, PAL.emberGlow, MAT_LAMP);
  }

  // Ground-floor perimeter walls (`y = 2..39`): dressed ashlar lower wainscoting + warm plaster upper
  // South main wall (`z = PLAN_D - WALL_T + 1..PLAN_D`)
  g.box(PLAN_A, 2, PLAN_D - WALL_T + 1, PLAN_B, 14, PLAN_D, ashlarTone);
  g.box(PLAN_A, 15, PLAN_D - WALL_T + 1, PLAN_B, 16, PLAN_D, PAL.stoneTrim);
  g.box(PLAN_A, 17, PLAN_D - WALL_T + 1, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, plasterTone);
  // North wall (`z = PLAN_C..PLAN_C + WALL_T - 1`)
  g.box(PLAN_A, 2, PLAN_C, PLAN_B, 14, PLAN_C + WALL_T - 1, ashlarTone);
  g.box(PLAN_A, 15, PLAN_C, PLAN_B, 16, PLAN_C + WALL_T - 1, PAL.stoneTrim);
  g.box(PLAN_A, 17, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_C + WALL_T - 1, plasterTone);
  // West wall (`x = PLAN_A..PLAN_A + WALL_T - 1`)
  g.box(PLAN_A, 2, PLAN_C, PLAN_A + WALL_T - 1, 14, PLAN_D, ashlarTone);
  g.box(PLAN_A, 15, PLAN_C, PLAN_A + WALL_T - 1, 16, PLAN_D, PAL.stoneTrim);
  g.box(PLAN_A, 17, PLAN_C, PLAN_A + WALL_T - 1, FLOOR2_SLAB_Y0 - 1, PLAN_D, plasterTone);
  // East wall (`x = PLAN_B - WALL_T + 1..PLAN_B`)
  g.box(PLAN_B - WALL_T + 1, 2, PLAN_C, PLAN_B, 14, PLAN_D, ashlarTone);
  g.box(PLAN_B - WALL_T + 1, 15, PLAN_C, PLAN_B, 16, PLAN_D, PAL.stoneTrim);
  g.box(PLAN_B - WALL_T + 1, 17, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, plasterTone);

  // Corner dressed-stone quoins & dark oak half-timber framing posts on 1F
  for (const qx of [PLAN_A, PLAN_B - 4]) {
    for (const qz of [PLAN_C, PLAN_D - 4]) {
      g.box(qx, 2, qz, qx + 4, FLOOR2_SLAB_Y0 - 1, qz + 4, PAL.stoneTrim);
    }
  }
  for (const tx of [36, 56, 96, 116]) {
    g.box(tx, 17, PLAN_C, tx + 2, FLOOR2_SLAB_Y0 - 1, PLAN_C + 1, PAL.timberDark);
    g.box(tx, 17, PLAN_D - 1, tx + 2, FLOOR2_SLAB_Y0 - 1, PLAN_D, PAL.timberDark);
  }
  for (const tz of [38, 56, 74]) {
    g.box(PLAN_A, 17, tz, PLAN_A + 1, FLOOR2_SLAB_Y0 - 1, tz + 2, PAL.timberDark);
    g.box(PLAN_B - 1, 17, tz, PLAN_B, FLOOR2_SLAB_Y0 - 1, tz + 2, PAL.timberDark);
  }

  // Clear South Main Entrance Archway (`x = 65..87`, `y = 2..31`, 23v = 1.84m wide, 30v = 2.40m tall)
  g.clearBox(MID_X - 11, FLOOR1_TOP, PLAN_D - WALL_T - 1, MID_X + 11, 31, PLAN_D + 2);
  // Dressed stone arch surround around South main doorway
  g.box(MID_X - 13, 2, PLAN_D - 1, MID_X - 12, 32, PLAN_D + 1, PAL.stoneTrim);
  g.box(MID_X + 12, 2, PLAN_D - 1, MID_X + 13, 32, PLAN_D + 1, PAL.stoneTrim);
  g.box(MID_X - 13, 32, PLAN_D - 1, MID_X + 13, 34, PLAN_D + 1, PAL.stoneTrim);

  // Clear North Courier Doorway (`x = 68..84`, `y = 2..29`, 17v = 1.36m wide, 28v = 2.24m tall)
  g.clearBox(MID_X - 8, FLOOR1_TOP, PLAN_C - 2, MID_X + 8, 29, PLAN_C + WALL_T + 1);
  g.box(MID_X - 10, 2, PLAN_C - 1, MID_X - 9, 30, PLAN_C + 1, PAL.stoneTrim);
  g.box(MID_X + 9, 2, PLAN_C - 1, MID_X + 10, 30, PLAN_C + 1, PAL.stoneTrim);
  g.box(MID_X - 10, 30, PLAN_C - 1, MID_X + 10, 32, PLAN_C + 1, PAL.stoneTrim);

  // Ground-floor recessed windows on North, East & West walls (recessed with timber frames, glazed via glassPanes)
  for (const wx of [42, 104]) {
    g.clearBox(wx, 17, PLAN_C - 1, wx + 9, 30, PLAN_C + WALL_T);
    g.box(wx - 1, 16, PLAN_C, wx + 10, 16, PLAN_C + 3, PAL.stoneTrim);
    g.box(wx - 1, 31, PLAN_C, wx + 10, 31, PLAN_C + 3, PAL.timberDark);
  }
  for (const wz of [34, 72]) {
    g.clearBox(PLAN_A - 1, 17, wz, PLAN_A + WALL_T, 29, wz + 8);
    g.clearBox(PLAN_B - WALL_T, 17, wz, PLAN_B + 1, 29, wz + 8);
    g.box(PLAN_A, 16, wz - 1, PLAN_A + 3, 16, wz + 9, PAL.stoneTrim);
    g.box(PLAN_B - 3, 16, wz - 1, PLAN_B, 16, wz + 9, PAL.stoneTrim);
  }

  // South Covered Bounty Notice Loggia Columns (`z = LOGGIA_D - 2..LOGGIA_D`, supporting 2F Knight's Balcony)
  for (const cx of [PLAN_A + 2, 42, 60, 92, 110, PLAN_B - 4]) {
    g.box(cx - 1, 2, LOGGIA_D - 3, cx + 2, 7, LOGGIA_D, PAL.stoneTrim);
    g.box(cx, 8, LOGGIA_D - 2, cx + 1, FLOOR2_SLAB_Y0 - 1, LOGGIA_D - 1, PAL.timberDark);
    g.box(cx - 1, 36, LOGGIA_D - 3, cx + 2, FLOOR2_SLAB_Y0 - 1, LOGGIA_D, PAL.timberMid);
  }
  // Longitudinal loggia beam carrying 2F balcony slab
  g.box(PLAN_A, 37, LOGGIA_D - 3, PLAN_B, FLOOR2_SLAB_Y0 - 1, LOGGIA_D, PAL.timberDark);

  // Dual Exterior Covered Bounty Notice Boards flanking the South entrance (`x = 28..52` & `x = 100..124`)
  for (const [bx0, bx1] of [[28, 52], [100, 124]]) {
    g.box(bx0, 10, PLAN_D + 1, bx1, 24, PLAN_D + 2, PAL.timberDark);
    g.box(bx0 + 1, 11, PLAN_D + 2, bx1 - 1, 23, PLAN_D + 2, PAL.timberMid);
    if (!isLod1) {
      // Pinned parchment quest notices with red wax seals
      for (let px = bx0 + 3; px <= bx1 - 5; px += 6) {
        g.box(px, 13, PLAN_D + 2, px + 3, 21, PLAN_D + 2, PAL.parchment);
        g.box(px + 1, 20, PLAN_D + 2, px + 2, 21, PLAN_D + 2, PAL.waxRed);
      }
    }
    // Overhead brass bounty-board reading lantern
    const midB = Math.round((bx0 + bx1) * 0.5);
    g.box(midB - 1, 26, PLAN_D + 1, midB + 1, 27, PLAN_D + 4, PAL.ironDark, MAT_METAL);
    g.box(midB, 24, PLAN_D + 3, midB, 25, PLAN_D + 3, PAL.lampWarm, MAT_LAMP);
    // Wooden waiting bench below bounty board
    g.box(bx0 + 3, 2, PLAN_D + 5, bx0 + 5, 5, PLAN_D + 8, PAL.timberDark);
    g.box(bx1 - 5, 2, PLAN_D + 5, bx1 - 3, 5, PLAN_D + 8, PAL.timberDark);
    g.box(bx0 + 2, 6, PLAN_D + 4, bx1 - 2, 7, PLAN_D + 9, PAL.floorOakB);
  }

  // Flanking South Portico Hanging Iron Lanterns (`x = 60, 92`, `z = LOGGIA_D - 2`)
  for (const lx of [60, 92]) {
    g.box(lx, 30, LOGGIA_D - 4, lx + 1, 31, LOGGIA_D - 2, PAL.ironDark, MAT_METAL);
    g.box(lx, 26, LOGGIA_D - 4, lx + 1, 29, LOGGIA_D - 3, PAL.ironDark, MAT_METAL);
    g.box(lx, 27, LOGGIA_D - 4, lx + 1, 28, LOGGIA_D - 3, PAL.lampWarm, MAT_LAMP);
  }

  // Interior 1F Furnishings (East side, completely clear of NW stairwell `x = 24..50`)
  // Reception & Appraisal Counter (`x = 80..108, z = 34..42, y = 2..14`)
  g.box(80, 2, 36, 108, 12, 42, PAL.timberDark);
  g.box(79, 13, 35, 109, 14, 43, PAL.floorOakA);
  // Brass appraisal scale & parchment ledger on counter
  g.box(86, 15, 38, 90, 15, 41, PAL.parchment);
  g.box(100, 15, 38, 102, 20, 40, PAL.bronzeGold, MAT_METAL);
  g.box(98, 19, 39, 104, 19, 39, PAL.bronzeBright, MAT_METAL);
  // Guild Archive Vault Chest (`x = 112..122, z = 30..36, y = 2..11`)
  g.box(112, 2, 30, 122, 10, 36, PAL.timberDark);
  g.box(112, 5, 30, 122, 6, 36, PAL.ironDark, MAT_METAL);
  g.box(116, 8, 36, 118, 10, 36, PAL.bronzeGold, MAT_METAL);
}

/**
 * 2. Symmetric East & West Dressed-Stone Hearths with Continuous Hollow Flue Chimneys.
 */
function buildTwinChimneysAndHearths(g) {
  for (const [cx0, cx1, isWest] of [
    [PLAN_A - 4, PLAN_A + 2, true],
    [PLAN_B - 2, PLAN_B + 4, false],
  ]) {
    const cz0 = MID_Z - 6;
    const cz1 = MID_Z + 6;
    // Lower hearth massif (`y = 2..46`)
    g.box(cx0, 2, cz0, cx1, 46, cz1, ashlarTone);
    g.box(cx0 - 1, 2, cz0 - 1, cx1 + 1, 14, cz1 + 1, PAL.foundMid);
    g.box(cx0 - 1, 15, cz0 - 1, cx1 + 1, 16, cz1 + 1, PAL.stoneTrim);
    // Tapered upper stack rising past roof eaves (`y = 47..128`)
    g.box(cx0 + 1, 47, cz0 + 2, cx1 - 1, 126, cz1 - 2, ashlarTone);
    g.box(cx0, 127, cz0 + 1, cx1, 129, cz1 - 1, PAL.stoneTrim);
    // Continuous hollow smoke flue (`y = 6..129`)
    const fx0 = cx0 + 2;
    const fx1 = cx1 - 2;
    g.clearBox(fx0, 6, MID_Z - 2, fx1, 129, MID_Z + 2);
    // Interior firebox opening facing into 1F hall (East hearth opens West; West hearth opens East)
    if (isWest) {
      g.clearBox(cx1 - 2, 4, MID_Z - 3, cx1 + 1, 15, MID_Z + 3);
    } else {
      g.clearBox(cx0 - 1, 4, MID_Z - 3, cx0 + 2, 15, MID_Z + 3);
    }
    // Glowing hearth embers at firebox base (`y = 3..4`)
    g.box(fx0, 3, MID_Z - 2, fx1, 4, MID_Z + 2, PAL.emberGlow, MAT_LAMP);
  }
}

/**
 * 3. Floor 2 Council Gallery, Knight's Balcony, Steep Slate Roof & Bell-Spire Cupola.
 */
function buildUpperCouncilAndRoof(g, isLod1) {
  // Floor 2 oak deck spanning main hall and full-width South Knight's Balcony (`y = 40..41`)
  g.box(PLAN_A, FLOOR2_SLAB_Y0, PLAN_C, PLAN_B, FLOOR2_SLAB_Y1, LOGGIA_D, oakFloorTone);
  // Timber fascia molding along perimeter floor line
  g.box(PLAN_A - 1, FLOOR2_SLAB_Y0, PLAN_C - 1, PLAN_B + 1, FLOOR2_SLAB_Y1, PLAN_C, PAL.timberDark);
  g.box(PLAN_A - 1, FLOOR2_SLAB_Y0, LOGGIA_D - 1, PLAN_B + 1, FLOOR2_SLAB_Y1, LOGGIA_D + 1, PAL.timberDark);

  // Upper half-timbered cream-plaster walls (`y = 42..79`)
  g.box(PLAN_A, FLOOR2_TOP, PLAN_D - WALL_T + 1, PLAN_B, PLATE - 1, PLAN_D, plasterTone);
  g.box(PLAN_A, FLOOR2_TOP, PLAN_C, PLAN_B, PLATE - 1, PLAN_C + WALL_T - 1, plasterTone);
  g.box(PLAN_A, FLOOR2_TOP, PLAN_C, PLAN_A + WALL_T - 1, PLATE - 1, PLAN_D, plasterTone);
  g.box(PLAN_B - WALL_T + 1, FLOOR2_TOP, PLAN_C, PLAN_B, PLATE - 1, PLAN_D, plasterTone);

  // Timber vertical studs & mid-rail half-timbering bands on 2F
  g.box(PLAN_A - 1, 58, PLAN_C - 1, PLAN_B + 1, 60, PLAN_C, PAL.timberDark);
  g.box(PLAN_A - 1, 58, PLAN_D, PLAN_B + 1, 60, PLAN_D + 1, PAL.timberDark);
  g.box(PLAN_A - 1, 58, PLAN_C, PLAN_A, 60, PLAN_D, PAL.timberDark);
  g.box(PLAN_B, 58, PLAN_C, PLAN_B + 1, 60, PLAN_D, PAL.timberDark);
  for (const tx of [PLAN_A, 36, 56, 96, 116, PLAN_B - 2]) {
    g.box(tx, FLOOR2_TOP, PLAN_C - 1, tx + 2, PLATE - 1, PLAN_C, PAL.timberDark);
    g.box(tx, FLOOR2_TOP, PLAN_D, tx + 2, PLATE - 1, PLAN_D + 1, PAL.timberDark);
  }
  for (const tz of [PLAN_C, 38, 56, 74, PLAN_D - 2]) {
    g.box(PLAN_A - 1, FLOOR2_TOP, tz, PLAN_A, PLATE - 1, tz + 2, PAL.timberDark);
    g.box(PLAN_B, FLOOR2_TOP, tz, PLAN_B + 1, PLATE - 1, tz + 2, PAL.timberDark);
  }

  // Clear 2F South Knight's Balcony Archway (`x = 66..86`, `y = 42..69`, 21v = 1.68m wide, 28v = 2.24m tall)
  g.clearBox(MID_X - 10, FLOOR2_TOP, PLAN_D - WALL_T - 1, MID_X + 10, 69, PLAN_D + 2);
  g.box(MID_X - 12, FLOOR2_TOP, PLAN_D - 1, MID_X - 11, 70, PLAN_D + 1, PAL.timberDark);
  g.box(MID_X + 11, FLOOR2_TOP, PLAN_D - 1, MID_X + 12, 70, PLAN_D + 1, PAL.timberDark);
  g.box(MID_X - 12, 70, PLAN_D - 1, MID_X + 12, 72, PLAN_D + 1, PAL.timberDark);

  // 2F Stained-Glass Recessed Windows (South flanking balcony, North, East & West)
  for (const wx of [34, 108]) {
    g.clearBox(wx, 52, PLAN_D - WALL_T, wx + 10, 66, PLAN_D + 1);
    g.box(wx - 1, 51, PLAN_D - 1, wx + 11, 51, PLAN_D + 1, PAL.stoneTrim);
    g.clearBox(wx, 52, PLAN_C - 1, wx + 10, 66, PLAN_C + WALL_T);
    g.box(wx - 1, 51, PLAN_C - 1, wx + 11, 51, PLAN_C + 1, PAL.stoneTrim);
  }
  for (const wz of [34, 72]) {
    g.clearBox(PLAN_A - 1, 52, wz, PLAN_A + WALL_T, 65, wz + 8);
    g.clearBox(PLAN_B - WALL_T, 52, wz, PLAN_B + 1, 65, wz + 8);
  }

  // South Colonnaded Knight's Balcony Balustrade & Upper Timber Columns (`z = LOGGIA_D - 2..LOGGIA_D`)
  g.box(PLAN_A + 2, 52, LOGGIA_D - 2, PLAN_B - 2, 54, LOGGIA_D, PAL.timberDark);
  for (let bx = PLAN_A + 4; bx <= PLAN_B - 4; bx += 4) {
    g.box(bx, FLOOR2_TOP, LOGGIA_D - 2, bx + 1, 52, LOGGIA_D - 1, PAL.timberMid);
  }
  // West & East balcony end-railings
  g.box(PLAN_A + 1, 52, PLAN_D, PLAN_A + 3, 54, LOGGIA_D, PAL.timberDark);
  g.box(PLAN_B - 3, 52, PLAN_D, PLAN_B - 1, 54, LOGGIA_D, PAL.timberDark);
  // Balcony upper columns carrying the main roof overhang & guild crest gable
  for (const cx of [PLAN_A + 2, 42, 60, 92, 110, PLAN_B - 4]) {
    g.box(cx, FLOOR2_TOP, LOGGIA_D - 2, cx + 1, PLATE - 1, LOGGIA_D - 1, PAL.timberDark);
  }
  g.box(PLAN_A, PLATE - 2, LOGGIA_D - 3, PLAN_B, PLATE, LOGGIA_D, PAL.timberDark);

  // Gilded-Bronze Sword-and-Shield Guild Crest centered on South Balcony Pediment (`x = 70..82, y = 70..86`)
  g.box(MID_X - 6, 71, LOGGIA_D, MID_X + 6, 82, LOGGIA_D + 1, PAL.ironDark, MAT_METAL);
  g.box(MID_X - 5, 72, LOGGIA_D + 1, MID_X + 5, 81, LOGGIA_D + 1, PAL.bronzeGold, MAT_METAL);
  g.box(MID_X - 1, 69, LOGGIA_D + 1, MID_X + 1, 86, LOGGIA_D + 2, PAL.bronzeBright, MAT_METAL);
  g.box(MID_X - 5, 76, LOGGIA_D + 1, MID_X + 5, 77, LOGGIA_D + 2, PAL.bronzeBright, MAT_METAL);

  // 2F Knight's Balcony Guard Wall Lanterns (`x = 60, 92`, `z = LOGGIA_D - 2`)
  for (const lx of [60, 92]) {
    g.box(lx, 68, LOGGIA_D - 3, lx + 1, 69, LOGGIA_D + 1, PAL.ironDark, MAT_METAL);
    g.box(lx, 64, LOGGIA_D, lx + 1, 67, LOGGIA_D + 1, PAL.ironDark, MAT_METAL);
    g.box(lx, 65, LOGGIA_D + 1, lx + 1, 66, LOGGIA_D + 1, PAL.lampWarm, MAT_LAMP);
  }

  // Interior 2F Council Gallery Furnishings (East half, clear of NW stairwell)
  // Long Elder Council Table (`x = 74..108, z = 48..66, y = 42..52`)
  g.box(76, FLOOR2_TOP, 50, 79, 50, 64, PAL.timberDark);
  g.box(103, FLOOR2_TOP, 50, 106, 50, 64, PAL.timberDark);
  g.box(74, 51, 48, 108, 52, 66, PAL.floorOakB);
  // Parchment maps & brass candlestick on council table
  g.box(84, 53, 53, 98, 53, 61, PAL.parchment);
  g.box(90, 53, 56, 92, 56, 58, PAL.bronzeGold, MAT_METAL);
  g.box(91, 57, 57, 91, 58, 57, PAL.lampWarm, MAT_LAMP);
  // North wall archive bookshelves (`x = 76..118, z = 27..32, y = 42..68`)
  g.box(76, FLOOR2_TOP, 27, 118, 68, 31, PAL.timberDark);
  if (!isLod1) {
    for (const sy of [48, 55, 62]) {
      g.box(78, sy, 30, 116, sy + 2, 31, PAL.parchment);
    }
  }

  // Steep Blue-Grey Slate Gable Roof (`z = 18..110`, ridge along `z = 64`, thick = 3 for zero detached cells)
  const roofHalfZ = 46;
  const roofRise = 36;
  const roofMidZ = 64;
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const ry = PLATE + Math.round(((roofHalfZ - dz) / roofHalfZ) * roofRise);
    const zN = roofMidZ - dz;
    const zS = roofMidZ + dz;
    g.box(PLAN_A - 4, ry, zN, PLAN_B + 4, ry + 2, zN, slateTone);
    g.box(PLAN_A - 4, ry, zS, PLAN_B + 4, ry + 2, zS, slateTone);
    // West & East plaster gable infill triangles
    if (zN >= PLAN_C && zN <= PLAN_D) {
      g.box(PLAN_A, PLATE, zN, PLAN_A + 2, ry, zN, plasterTone);
      g.box(PLAN_B - 2, PLATE, zN, PLAN_B, ry, zN, plasterTone);
    }
    if (zS >= PLAN_C && zS <= PLAN_D) {
      g.box(PLAN_A, PLATE, zS, PLAN_A + 2, ry, zS, plasterTone);
      g.box(PLAN_B - 2, PLATE, zS, PLAN_B, ry, zS, plasterTone);
    }
    // Gable timber bargeboards
    if (!isLod1) {
      g.box(PLAN_A - 5, ry - 1, zN, PLAN_A - 4, ry + 3, zN, PAL.timberDark);
      g.box(PLAN_A - 5, ry - 1, zS, PLAN_A - 4, ry + 3, zS, PAL.timberDark);
      g.box(PLAN_B + 4, ry - 1, zN, PLAN_B + 5, ry + 3, zN, PAL.timberDark);
      g.box(PLAN_B + 4, ry - 1, zS, PLAN_B + 5, ry + 3, zS, PAL.timberDark);
    }
  }
  // Roof ridge crest beam (`y = 117..120, z = 62..66`)
  g.box(PLAN_A - 5, PLATE + roofRise + 1, roofMidZ - 2, PLAN_B + 5, PLATE + roofRise + 4, roofMidZ + 2, PAL.roofRidge);

  // Central Verdigris-Copper Bell-Spire Cupola (`x = 68..84, z = 56..72, y = 112..152`)
  g.box(MID_X - 8, 110, roofMidZ - 8, MID_X + 8, 118, roofMidZ + 8, PAL.timberDark);
  // Four cupola corner columns (`y = 119..132`)
  for (const [kx, kz] of [
    [MID_X - 7, roofMidZ - 7],
    [MID_X + 5, roofMidZ - 7],
    [MID_X - 7, roofMidZ + 5],
    [MID_X + 5, roofMidZ + 5],
  ]) {
    g.box(kx, 119, kz, kx + 2, 132, kz + 2, PAL.stoneTrim);
  }
  // Cupola top ring & swinging bronze muster bell (`MAT_BELL`, connected to top beam)
  g.box(MID_X - 8, 132, roofMidZ - 8, MID_X + 8, 134, roofMidZ + 8, PAL.timberDark);
  g.box(MID_X - 1, 127, roofMidZ - 1, MID_X + 1, 132, roofMidZ + 1, PAL.ironDark, MAT_BELL);
  g.box(MID_X - 3, 121, roofMidZ - 3, MID_X + 3, 126, roofMidZ + 3, PAL.bronzeGold, MAT_BELL);
  g.box(MID_X - 4, 119, roofMidZ - 4, MID_X + 4, 121, roofMidZ + 4, PAL.bronzeBright, MAT_BELL);

  // Verdigris-copper pyramidal spire roof over cupola (`y = 135..149`)
  for (let sy = 0; sy <= 14; sy += 1) {
    const r = Math.max(1, Math.round(9 - sy * 0.6));
    g.box(MID_X - r, 135 + sy, roofMidZ - r, MID_X + r, 135 + sy, roofMidZ + r, PAL.copperSpire);
  }
  // Gilded finial spire tip (`y = 150..153`)
  g.box(MID_X, 150, roofMidZ, MID_X, 153, roofMidZ, PAL.bronzeBright, MAT_METAL);
}

/**
 * 4. Continuous Walkable 1:2 Switchback Oak Staircase in NW Stairwell (0.16m -> 3.36m).
 */
function buildSwitchbackStaircase(g) {
  // Carve full Floor 2 stairwell opening (`x = 24..50, z = 28..83, y = 40..41`) for >= 2.0m headroom
  g.clearBox(24, FLOOR2_SLAB_Y0, 28, 50, FLOOR2_SLAB_Y1, 83);

  // Flight 1: West run ascending South-to-North (`x = 24..36`, 13v = 1.04m wide, 20 steps, 1:2 slope)
  for (let s = 0; s < 20; s += 1) {
    const z1 = 84 - s * 2;
    const z0 = z1 - 2; // 1v overlap for continuous solid stringer
    const sy = FLOOR1_TOP + s; // top surface: s=0 at y=2 .. s=19 at y=21
    const baseY = Math.max(2, sy - 3);
    g.box(24, baseY, z0, 36, Math.max(baseY, sy - 1), z1, PAL.timberMid);
    g.box(24, sy, z0, 36, sy, z1, PAL.floorOakA);
  }

  // Mid-Landing (`x = 24..50, z = 28..44, y = 20..21`, top = 22 = 1.76m)
  g.box(24, 19, 28, 50, 20, 44, PAL.timberDark);
  g.box(24, 21, 28, 50, 21, 44, PAL.floorOakA);
  // Grounded oak support posts beneath mid-landing
  for (const [px, pz] of [[24, 28], [48, 28], [24, 42], [48, 42]]) {
    g.box(px, 2, pz, px + 2, 19, pz + 2, PAL.timberDark);
  }

  // Flight 2: East run ascending North-to-South (`x = 38..50`, 13v = 1.04m wide, 20 steps, 1:2 slope)
  for (let s = 0; s < 20; s += 1) {
    const z0 = 44 + s * 2;
    const z1 = z0 + 2; // 1v overlap; s=19 reaches z=84, y=41 (flush with FLOOR2_SLAB_Y1)
    const sy = 22 + s; // s=0 at y=22 .. s=19 at y=41
    const baseY = Math.max(20, sy - 3);
    g.box(38, baseY, z0, 50, Math.max(baseY, sy - 1), z1, PAL.timberMid);
    g.box(38, sy, z0, 50, sy, z1, PAL.floorOakA);
  }

  // Central stair divider post & 2F stairwell safety balustrades (leaving top landing `x = 38..50, z = 84` open)
  g.box(37, 2, 44, 37, 52, 45, PAL.timberDark);
  g.box(51, FLOOR2_TOP, 28, 51, 52, 83, PAL.timberDark);
  g.box(24, FLOOR2_TOP, 84, 37, 52, 84, PAL.timberDark);
  g.box(51, 51, 28, 52, 52, 84, PAL.timberMid);
  g.box(24, 51, 84, 37, 52, 85, PAL.timberMid);
}

function buildGlassPanes() {
  const panes = [];
  // 1F North windows (`x = 42..51, 104..113`)
  for (const wx of [46.5, 108.5]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(wx), toY(23.5), toZ(PLAN_C + 1.5)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(9.5 * VS).toFixed(4), +(13.5 * VS).toFixed(4)]),
        tint: 0xffd98e,
      })
    );
  }
  // 1F West & East windows (`z = 34..42, 72..80`)
  for (const wz of [38, 76]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(PLAN_A + 1.5), toY(23), toZ(wz)]),
        rotation: Object.freeze([0, Math.PI * 0.5, 0]),
        size: Object.freeze([+(8.5 * VS).toFixed(4), +(12.5 * VS).toFixed(4)]),
        tint: 0xffd98e,
      }),
      Object.freeze({
        position: Object.freeze([toX(PLAN_B - 1.5), toY(23), toZ(wz)]),
        rotation: Object.freeze([0, Math.PI * 0.5, 0]),
        size: Object.freeze([+(8.5 * VS).toFixed(4), +(12.5 * VS).toFixed(4)]),
        tint: 0xffd98e,
      })
    );
  }
  // 2F South & North warm stained-glass windows (`x = 34..44, 108..118`)
  for (const wx of [39, 113]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(wx), toY(59), toZ(PLAN_D - 1.5)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(10.5 * VS).toFixed(4), +(14.5 * VS).toFixed(4)]),
        tint: 0xffe09a,
      }),
      Object.freeze({
        position: Object.freeze([toX(wx), toY(59), toZ(PLAN_C + 1.5)]),
        rotation: Object.freeze([0, 0, 0]),
        size: Object.freeze([+(10.5 * VS).toFixed(4), +(14.5 * VS).toFixed(4)]),
        tint: 0xffe09a,
      })
    );
  }
  // 2F West & East windows (`z = 38, 76`)
  for (const wz of [38, 76]) {
    panes.push(
      Object.freeze({
        position: Object.freeze([toX(PLAN_A + 1.5), toY(58.5), toZ(wz)]),
        rotation: Object.freeze([0, Math.PI * 0.5, 0]),
        size: Object.freeze([+(8.5 * VS).toFixed(4), +(13.5 * VS).toFixed(4)]),
        tint: 0xffe09a,
      }),
      Object.freeze({
        position: Object.freeze([toX(PLAN_B - 1.5), toY(58.5), toZ(wz)]),
        rotation: Object.freeze([0, Math.PI * 0.5, 0]),
        size: Object.freeze([+(8.5 * VS).toFixed(4), +(13.5 * VS).toFixed(4)]),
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
      position: Object.freeze([toX(42), toY(34), toZ(LOGGIA_D + 0.6)]),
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
      position: Object.freeze([toX(110), toY(34), toZ(LOGGIA_D + 0.6)]),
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
      position: Object.freeze([toX(60), toY(72), toZ(LOGGIA_D + 0.6)]),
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
      position: Object.freeze([toX(92), toY(72), toZ(LOGGIA_D + 0.6)]),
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

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  buildFoundationAndGroundFloor(g, isLod1);
  buildTwinChimneysAndHearths(g);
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
