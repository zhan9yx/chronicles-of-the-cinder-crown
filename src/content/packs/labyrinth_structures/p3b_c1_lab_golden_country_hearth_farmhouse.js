/**
 * @file src/content/packs/labyrinth_structures/p3b_c1_lab_golden_country_hearth_farmhouse.js
 * Phase 3B (Wave P3B18 Seat 3) Reworked Labyrinth Enclave Module:
 * `c1_lab_golden_country_hearth_farmhouse` - 金乡暖炉农舍
 * (Golden Country Hearth Farmhouse).
 *
 * Phase 3B Repairs & Golden Country Farmhouse Preservation:
 *  1. Complete fix for `levels_disconnected`:
 *       - Continuous 1.50m-wide 34-step solid-riser oak staircase along the West bay
 *         ascending from Floor 1 Hearth Living Room & Pantry (0.00m) directly to
 *         Floor 2 Warm Oak Loft Bedroom & Grain Storage (3.40m), with generous
 *         stairwell cutout (>= 2.80m clear headroom) and solidly seated 2F railings
 *         on uncut floor slab (`levels: [0, 3.4]`).
 *  2. True hollowed portal (`g.clearBox`, zero blocking glass):
 *       - South country porch entrance (2.00m wide x 2.60m high) cleanly carved
 *         through the honey-stone wall beneath a timber porch canopy.
 *  3. Authentic golden country hearth farmhouse craft & nocturnal glow:
 *       - Cobblestone plinth flush at y = 0, honey-stone & half-timbered cream-plaster
 *         walls, East great stone fireplace with continuous hollow vertical flue,
 *         pitched terracotta-and-gold country roof, timber porch, outdoor hay bales,
 *         flowerbox-framed warm amber windows, glowing hearth embers, and porch lantern.
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`,
 *     and `atomicSpec`:
 *       - `porch_country_lantern`: swaying warm country lantern beneath the South porch.
 *       - `farmhouse_rooster_vane`: rotating gilded rooster weathervane on the roof ridge.
 *  5. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`) so `readAtomicSpec(entry)` passes
 *     without calling `build()`, plus flush ground seating (`bufMinY === 0`, `groundOffsetY = 0`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import {
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_lab_golden_country_hearth_farmhouse';

const VS = 0.10; // 100mm rural stone, honey-plaster & warm oak craft
const GRID_W = 128; // 12.80m width
const GRID_H = 112; // 11.20m height
const GRID_D = 120; // 12.00m depth

const GRADE = 0; // 0.00m Floor 1 Hearth Living Room & Pantry
const FLOOR2 = 34; // 3.40m Floor 2 Warm Oak Loft Bedroom & Grain Storage
const EAVES = 66; // 6.60m Country Timber Eaves Plate
const RIDGE = 92; // 9.20m Terracotta & Golden Tile Ridge
const CHIM_TOP = 104; // 10.40m East Great Stone Hearth Chimney Crown
const VANE_TOP = 104; // 10.40m Ridge Rooster Weathervane Crown

const MID = 64; // X centerline (6.40m)
const MID_Z = 60; // Z centerline (6.00m)

// Main Farmhouse Footprint (9.20m wide x 7.20m deep)
const FH_X0 = 18;
const FH_X1 = 110;
const FH_Z0 = 22;
const FH_Z1 = 94;

// South Country Porch Main Portal (2.00m wide x 2.60m high)
const DOOR_W = 20;
const DOOR_H = 26;

// West Interior Oak Staircase (1F 0.0m -> 2F 3.4m), 34 steps South -> North
const ST_X0 = 22;
const ST_X1 = 36;
const ST_Z_START = 82; // z = 82 (y=1) -> z = 49 (y=34)

// East Great Stone Hearth & Continuous Hollow Chimney Flue
const CHIM_X0 = 100;
const CHIM_X1 = 112;
const CHIM_Z0 = 54;
const CHIM_Z1 = 66;
const FLUE_X0 = 104;
const FLUE_X1 = 108;
const FLUE_Z0 = 58;
const FLUE_Z1 = 62;

// Movable child submesh keys
const PORCH_LANTERN_KEY = 'porch_country_lantern';
const ROOSTER_VANE_KEY = 'farmhouse_rooster_vane';

function toLocalX(gx) {
  return +((gx - MID) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - MID_Z) * VS).toFixed(4);
}

const FARMHOUSE_HEARTH_SPEC = Object.freeze({
  id: 'golden_country_main_hearth',
  roomId: 'ground_hearth_living_and_pantry',
  kind: 'country_stone_hearth',
  firebox: Object.freeze({
    x: toLocalX(104),
    y: toLocalY(4),
    z: toLocalZ(60),
    minX: toLocalX(CHIM_X0 - 1),
    maxX: toLocalX(CHIM_X1 - 2),
    minY: toLocalY(1),
    maxY: toLocalY(13),
    minZ: toLocalZ(CHIM_Z0 + 2),
    maxZ: toLocalZ(CHIM_Z1 - 2),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toLocalX(FLUE_X0),
    maxX: toLocalX(FLUE_X1),
    minZ: toLocalZ(FLUE_Z0),
    maxZ: toLocalZ(FLUE_Z1),
    bottomY: toLocalY(8),
    topY: toLocalY(CHIM_TOP + 1),
  }),
  chimneyCapY: toLocalY(CHIM_TOP),
});

export const spec = Object.freeze({
  id: entryId,
  name: '金乡暖炉农舍',
  nameZh: '金乡暖炉农舍',
  nameEn: 'Golden Country Hearth Farmhouse',
  buildingRole: 'country_hearth_farmhouse',
  category: 'enclave_dwelling',
  tier: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  stories: 2,
  storyHeightsMeters: Object.freeze([3.4, 3.2]),
  doorClearWidthM: 2.0,
  doorClearHeightM: 2.6,
  footprintMeters: Object.freeze({ width: 9.8, depth: 8.4 }),
  palette: Object.freeze({
    cobbleDark: 0x6b675e,
    cobbleMid: 0x8c8578,
    honeyStone: 0xdec895,
    stoneTrim: 0xede0be,
    oakDark: 0x593c23,
    oakMid: 0x7d5634,
    oakWarm: 0x9e7146,
    tileTerracotta: 0xb05336,
    tileGold: 0xc97b3c,
    wheatGold: 0xe3b94b,
    hayBale: 0xd1a949,
    foliage: 0x4b7d42,
    flowerRed: 0xd4524e,
    flowerGold: 0xf0c446,
    quiltCrimson: 0x9e322c,
    linenCream: 0xe8dcc2,
    ironDark: 0x35373b,
    lampWarm: 0xffd578,
    emberGlow: 0xff7024,
  }),
});

export const facadePlan = Object.freeze({
  style: 'golden_country_honey_stone_half_timber_hearth_farmhouse',
  primaryEntrance: 'south',
  facades: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'timber_country_porch_with_swaying_porch_lantern',
        'honey_stone_plinth_and_half_timbered_cream_plaster_upper_wall',
        'flowerbox_framed_warm_amber_windows_and_terracotta_banners',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'recessed_pantry_and_loft_windows_with_timber_shutters',
        'golden_terracotta_pitched_roof_eaves_and_linen_banner',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'stacked_golden_hay_bales_and_firewood_under_eave',
        'half_timbered_west_gable_wall_with_loft_window',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'great_east_cobblestone_hearth_chimney_with_hollow_flue',
        'steep_terracotta_and_gold_gable_with_rooster_weathervane',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  assetId: entryId,
  interiorMode: 'procedural',
  interiorRoomType: 'golden_country_hearth_farmhouse',
  walkable: true,
  stories: 2,
  floors: Object.freeze([0, 3.4]),
  storyHeightsMeters: Object.freeze([3.4, 3.2]),
  facilities: Object.freeze({
    hearths: Object.freeze([FARMHOUSE_HEARTH_SPEC]),
  }),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  doorBaseY: GRADE,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE + 1,
    cellZ: FH_Z1,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  plan: Object.freeze({
    a: FH_X0,
    b: FH_X1,
    c: FH_Z0,
    d: FH_Z1,
    mid: MID,
    grade: GRADE,
    plate: EAVES,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_hearth_living_and_pantry',
      name: '一层金乡石壁炉起居厅与储粮厨台',
      floor: 1,
      floorYMeters: 0,
      boundsVoxels: Object.freeze({ x0: FH_X0 + 3, x1: FH_X1 - 8, y0: 1, y1: FLOOR2 - 1, z0: FH_Z0 + 3, z1: FH_Z1 - 3 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'upper_golden_loft_bedroom',
      name: '二层暖木阁楼卧室与干草储藏角',
      floor: 2,
      floorYMeters: 3.4,
      boundsVoxels: Object.freeze({ x0: FH_X0 + 3, x1: FH_X1 - 8, y0: FLOOR2 + 1, y1: EAVES - 1, z0: FH_Z0 + 3, z1: FH_Z1 - 3 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_hearth_to_loft_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: ST_X0, x1: ST_X1, y0: GRADE + 1, y1: FLOOR2, z0: ST_Z_START - 33, z1: ST_Z_START }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'farmhouse_south_porch_portal',
      face: 'south',
      floor: 1,
      clearWidthMeters: +(DOOR_W * VS).toFixed(4),
      clearHeightMeters: +(DOOR_H * VS).toFixed(4),
      boundsVoxels: Object.freeze({ x0: MID - 10, x1: MID + 10, y0: 1, y1: DOOR_H, z0: FH_Z1 - 3, z1: FH_Z1 + 3 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'golden_country_main_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: CHIM_X0 - 1, x1: CHIM_X1 - 2, y0: 1, y1: 13, z0: CHIM_Z0 + 2, z1: CHIM_Z1 - 2 }),
      boundsVoxels: Object.freeze({ x0: FLUE_X0, x1: FLUE_X1, y0: 8, y1: CHIM_TOP + 1, z0: FLUE_Z0, z1: FLUE_Z1 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: PORCH_LANTERN_KEY,
    kind: 'porch_country_lantern',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(DOOR_H + 3), toLocalZ(FH_Z1 + 8)]),
    amplitude: 0.18,
    periodSec: 4.0,
    phase: 0.25,
  }),
  Object.freeze({
    node: ROOSTER_VANE_KEY,
    kind: 'farmhouse_rooster_vane',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(VANE_TOP - 2), toLocalZ(MID_Z)]),
    amplitude: 0.85,
    periodSec: 7.8,
    phase: 1.1,
  }),
]);

export const furnishingMeta = Object.freeze({
  buildingRole: 'country_hearth_farmhouse',
  storageProfile: Object.freeze({
    kind: 'farmhouse_grain_chest',
    slots: 16,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'socket_farmhouse_south_portal',
      role: 'entrance',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(FH_Z1 + 14) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(FH_Z1 + 4) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(FH_Z1 - 6) }) }),
    }),
    Object.freeze({
      id: 'socket_country_hearth',
      role: 'station',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(90), y: 0, z: toLocalZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(96), y: 0, z: toLocalZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(86), y: 0, z: toLocalZ(MID_Z) }) }),
    }),
    Object.freeze({
      id: 'socket_loft_bed',
      role: 'rest',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(76), y: 3.4, z: toLocalZ(48) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(76), y: 3.4, z: toLocalZ(42) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(76), y: 3.4, z: toLocalZ(50) }) }),
    }),
    Object.freeze({
      id: 'socket_grain_storage_chest',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(86), y: 3.4, z: toLocalZ(66) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(86), y: 3.4, z: toLocalZ(72) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(86), y: 3.4, z: toLocalZ(64) }) }),
    }),
    Object.freeze({
      id: 'socket_porch_country_lantern',
      role: 'control',
      part: PORCH_LANTERN_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(FH_Z1 + 12) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(FH_Z1 + 8) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(FH_Z1 + 14) }) }),
    }),
    Object.freeze({
      id: 'socket_farmhouse_rooster_vane',
      role: 'control',
      part: ROOSTER_VANE_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.4, z: toLocalZ(MID_Z + 12) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.4, z: toLocalZ(MID_Z + 8) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.4, z: toLocalZ(MID_Z + 16) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_farmhouse_south',
      kind: 'door',
      socket: 'socket_farmhouse_south_portal',
      at: Object.freeze([toLocalX(MID), 0, toLocalZ(FH_Z1)]),
    }),
    Object.freeze({
      id: 'station_country_hearth',
      kind: 'station',
      domain: 'cooking',
      socket: 'socket_country_hearth',
      at: Object.freeze([toLocalX(100), 0.4, toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'rest_loft_bed',
      kind: 'rest',
      socket: 'socket_loft_bed',
      at: Object.freeze([toLocalX(76), 3.9, toLocalZ(38)]),
    }),
    Object.freeze({
      id: 'storage_grain_chest',
      kind: 'storage',
      slots: 16,
      accepts: Object.freeze(['food', 'grain', 'herb', 'supply']),
      socket: 'socket_grain_storage_chest',
      at: Object.freeze([toLocalX(86), 3.8, toLocalZ(76)]),
    }),
    Object.freeze({
      id: 'control_porch_country_lantern',
      kind: 'control',
      node: PORCH_LANTERN_KEY,
      socket: 'socket_porch_country_lantern',
      at: Object.freeze([toLocalX(MID), 2.5, toLocalZ(FH_Z1 + 8)]),
    }),
    Object.freeze({
      id: 'control_farmhouse_rooster_vane',
      kind: 'control',
      node: ROOSTER_VANE_KEY,
      socket: 'socket_farmhouse_rooster_vane',
      at: Object.freeze([toLocalX(MID), 10.2, toLocalZ(MID_Z)]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const P = spec.palette;

  const cobbleDark = P.cobbleDark;
  const cobbleMid = P.cobbleMid;
  const honey = P.honeyStone;
  const plaster = P.stoneTrim;
  const oakDark = P.oakDark;
  const oakMid = P.oakMid;
  const oakWarm = P.oakWarm;
  const terracotta = P.tileTerracotta;
  const tileGold = P.tileGold;
  const wheat = P.wheatGold;
  const hay = P.hayBale;
  const foliage = P.foliage;
  const flowerRed = P.flowerRed;
  const flowerGold = P.flowerGold;
  const quilt = P.quiltCrimson;
  const linen = P.linenCream;
  const iron = P.ironDark;
  const lampWarm = P.lampWarm;
  const emberGlow = P.emberGlow;

  // =========================================================================
  // 1. GROUNDED COBBLESTONE PLINTH (y = 0) & HONEY-STONE / HALF-TIMBER WALLS
  // =========================================================================
  // Flush ground apron (bufMinY === 0)
  g.box(10, GRADE, 16, 118, GRADE, 108, cobbleDark, 'ashlar');
  g.box(FH_X0 + 2, GRADE, FH_Z0 + 2, FH_X1 - 2, GRADE, FH_Z1 - 2, oakWarm, 'timber');

  // 1F Cobblestone lower dado (y = 1..10) + Honey-Stone masonry (y = 11..FLOOR2)
  g.box(FH_X0, 1, FH_Z0, FH_X1, 10, FH_Z0 + 2, cobbleMid, 'ashlar');
  g.box(FH_X0, 1, FH_Z1 - 2, FH_X1, 10, FH_Z1, cobbleMid, 'ashlar');
  g.box(FH_X0, 1, FH_Z0, FH_X0 + 2, 10, FH_Z1, cobbleMid, 'ashlar');
  g.box(FH_X1 - 2, 1, FH_Z0, FH_X1, 10, FH_Z1, cobbleMid, 'ashlar');

  g.box(FH_X0, 11, FH_Z0, FH_X1, FLOOR2, FH_Z0 + 2, honey, 'ashlar');
  g.box(FH_X0, 11, FH_Z1 - 2, FH_X1, FLOOR2, FH_Z1, honey, 'ashlar');
  g.box(FH_X0, 11, FH_Z0, FH_X0 + 2, FLOOR2, FH_Z1, honey, 'ashlar');
  g.box(FH_X1 - 2, 11, FH_Z0, FH_X1, FLOOR2, FH_Z1, honey, 'ashlar');

  // 2F Half-Timbered Cream Plaster Walls (y = FLOOR2 + 1 .. EAVES)
  g.box(FH_X0, FLOOR2 + 1, FH_Z0, FH_X1, EAVES, FH_Z0 + 2, plaster, 'plaster');
  g.box(FH_X0, FLOOR2 + 1, FH_Z1 - 2, FH_X1, EAVES, FH_Z1, plaster, 'plaster');
  g.box(FH_X0, FLOOR2 + 1, FH_Z0, FH_X0 + 2, EAVES, FH_Z1, plaster, 'plaster');
  g.box(FH_X1 - 2, FLOOR2 + 1, FH_Z0, FH_X1, EAVES, FH_Z1, plaster, 'plaster');

  // Half-timber dark oak framing posts & horizontal beams
  for (const px of [FH_X0, 46, 82, FH_X1 - 2]) {
    g.box(px, 1, FH_Z0 - 1, px + 2, EAVES, FH_Z0 + 1, oakDark, 'timber');
    g.box(px, 1, FH_Z1 - 1, px + 2, EAVES, FH_Z1 + 1, oakDark, 'timber');
  }
  for (const pz of [FH_Z0, 48, 72, FH_Z1 - 2]) {
    g.box(FH_X0 - 1, 1, pz, FH_X0 + 1, EAVES, pz + 2, oakDark, 'timber');
    g.box(FH_X1 - 1, 1, pz, FH_X1 + 1, EAVES, pz + 2, oakDark, 'timber');
  }
  for (const by of [FLOOR2, EAVES - 2]) {
    g.box(FH_X0 - 1, by, FH_Z0 - 1, FH_X1 + 1, by + 2, FH_Z0 + 1, oakDark, 'timber');
    g.box(FH_X0 - 1, by, FH_Z1 - 1, FH_X1 + 1, by + 2, FH_Z1 + 1, oakDark, 'timber');
    g.box(FH_X0 - 1, by, FH_Z0 - 1, FH_X0 + 1, by + 2, FH_Z1 + 1, oakDark, 'timber');
    g.box(FH_X1 - 1, by, FH_Z0 - 1, FH_X1 + 1, by + 2, FH_Z1 + 1, oakDark, 'timber');
  }

  // =========================================================================
  // 2. SOUTH TIMBER COUNTRY PORCH & TRUE HOLLOWED MAIN PORTAL (ZERO GLASS)
  // =========================================================================
  const doorX0 = MID - Math.floor(DOOR_W / 2); // 54
  const doorX1 = MID + Math.floor(DOOR_W / 2); // 74

  // Country timber porch columns & pitched golden-terracotta canopy
  g.box(46, 1, FH_Z1 + 9, 48, DOOR_H + 3, FH_Z1 + 11, oakDark, 'timber');
  g.box(80, 1, FH_Z1 + 9, 82, DOOR_H + 3, FH_Z1 + 11, oakDark, 'timber');
  g.box(45, DOOR_H + 2, FH_Z1, 83, DOOR_H + 4, FH_Z1 + 12, oakDark, 'timber');
  for (let py = 0; py <= 6; py += 1) {
    const zEnd = FH_Z1 + 12 - py * 2;
    g.box(45, DOOR_H + 5 + py, FH_Z1, 83, DOOR_H + 6 + py, Math.max(FH_Z1, zEnd), terracotta, 'ashlar');
  }
  // True hollowed South portal (2.00m wide x 2.60m high)
  g.box(doorX0 - 2, 1, FH_Z1 - 2, doorX0 - 1, DOOR_H + 2, FH_Z1 + 1, oakDark, 'timber');
  g.box(doorX1 + 1, 1, FH_Z1 - 2, doorX1 + 2, DOOR_H + 2, FH_Z1 + 1, oakDark, 'timber');
  g.clearBox(doorX0, 1, FH_Z1 - 4, doorX1, DOOR_H, FH_Z1 + 12);

  // =========================================================================
  // 3. FLOOR 2 LOFT SLAB & CONTINUOUS WEST OAK STAIRCASE (1F 0.0m -> 2F 3.4m)
  // =========================================================================
  g.box(FH_X0 + 1, FLOOR2 - 1, FH_Z0 + 1, FH_X1 - 1, FLOOR2, FH_Z1 - 1, oakWarm, 'timber');
  // Generous stairwell cutout in FLOOR2 slab above West stair
  g.clearBox(ST_X0, FLOOR2 - 1, ST_Z_START - 32, ST_X1, FLOOR2 + 1, ST_Z_START + 3);

  // 34 continuous solid-riser warm-oak steps: z = 82 (y=1) -> z = 49 (y=34)
  for (let s = 0; s < 34; s += 1) {
    const sy = GRADE + 1 + s;
    const sz = ST_Z_START - s;
    g.box(ST_X0, GRADE + 1, sz, ST_X1, sy, sz, oakMid, 'timber');
    g.box(ST_X0, sy, sz, ST_X1, sy, sz, shadeColorHex(P.oakWarm, 0.96), 'timber');
  }
  // 2F stairwell guardrails solidly seated on uncut FLOOR2 slab
  g.box(ST_X1 + 1, FLOOR2 + 1, ST_Z_START - 33, ST_X1 + 2, FLOOR2 + 9, ST_Z_START + 3, oakDark, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + 1, ST_Z_START + 4, ST_X1 + 2, FLOOR2 + 9, ST_Z_START + 5, oakDark, 'timber');

  // =========================================================================
  // 4. PITCHED TERRACOTTA & GOLDEN COUNTRY ROOF
  // =========================================================================
  const roofHalfZ = Math.floor((FH_Z1 - FH_Z0) / 2) + 4; // 40
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const ry = EAVES + Math.floor(((roofHalfZ - dz) * (RIDGE - EAVES)) / roofHalfZ);
    const roofCol = dz % 4 === 0 ? tileGold : terracotta;
    g.box(FH_X0 - 3, ry, MID_Z - dz, FH_X1 + 3, ry + 2, MID_Z - dz, roofCol, 'ashlar');
    g.box(FH_X0 - 3, ry, MID_Z + dz, FH_X1 + 3, ry + 2, MID_Z + dz, roofCol, 'ashlar');
    if (ry > EAVES + 1 && dz <= roofHalfZ - 4) {
      g.box(FH_X0, EAVES + 1, MID_Z - dz, FH_X0 + 2, ry, MID_Z - dz, plaster, 'plaster');
      g.box(FH_X0, EAVES + 1, MID_Z + dz, FH_X0 + 2, ry, MID_Z + dz, plaster, 'plaster');
      g.box(FH_X1 - 2, EAVES + 1, MID_Z - dz, FH_X1, ry, MID_Z - dz, plaster, 'plaster');
      g.box(FH_X1 - 2, EAVES + 1, MID_Z + dz, FH_X1, ry, MID_Z + dz, plaster, 'plaster');
    }
  }
  // Golden wheat-trimmed ridge beam & iron weathervane mast
  g.box(FH_X0 - 4, RIDGE + 1, MID_Z - 1, FH_X1 + 4, RIDGE + 3, MID_Z + 1, oakDark, 'timber');
  g.box(MID, RIDGE + 3, MID_Z, MID, VANE_TOP, MID_Z, iron, 'metal');

  // =========================================================================
  // 5. EAST GREAT STONE HEARTH (HOLLOW FLUE) & 1F / 2F COUNTRY FURNISHINGS
  // =========================================================================
  // East Great Stone Fireplace & Continuous Hollow Chimney Flue
  g.box(CHIM_X0, 1, CHIM_Z0, CHIM_X1, CHIM_TOP, CHIM_Z1, cobbleDark, 'ashlar');
  g.box(CHIM_X0 - 1, CHIM_TOP - 2, CHIM_Z0 - 1, CHIM_X1 + 1, CHIM_TOP, CHIM_Z1 + 1, cobbleMid, 'ashlar');
  g.clearBox(CHIM_X0 - 2, 2, CHIM_Z0 + 2, CHIM_X1 - 3, 12, CHIM_Z1 - 2);
  g.box(CHIM_X0 + 1, 2, CHIM_Z0 + 3, CHIM_X1 - 3, 4, CHIM_Z1 - 3, emberGlow, 'emissive');
  g.clearBox(FLUE_X0, 8, FLUE_Z0, FLUE_X1, CHIM_TOP + 2, FLUE_Z1);

  // 1F Pantry Kitchen Counter & Oak Farmhouse Dining Table with Warm Lamp
  g.box(46, 1, 25, 76, 8, 33, oakMid, 'timber');
  g.box(45, 9, 24, 77, 9, 34, oakDark, 'timber');
  g.box(58, 1, 56, 78, 7, 68, oakWarm, 'timber');
  g.box(67, 8, 61, 69, 11, 63, lampWarm, 'emissive');
  // Exterior stacked golden hay bales along West wall
  g.box(12, 1, 42, 17, 10, 62, hay, 'thatch');
  g.box(13, 11, 46, 17, 16, 58, wheat, 'thatch');

  // 2F Warm Oak Loft Bed (crimson quilt & cream pillow) & Grain Storage Chest
  g.box(66, FLOOR2 + 1, 30, 86, FLOOR2 + 5, 44, oakDark, 'timber');
  g.box(67, FLOOR2 + 6, 31, 85, FLOOR2 + 7, 43, quilt, 'plaster');
  g.box(67, FLOOR2 + 6, 31, 73, FLOOR2 + 8, 43, linen, 'plaster');
  g.box(88, FLOOR2 + 1, 32, 92, FLOOR2 + 6, 36, oakMid, 'timber');
  g.box(89, FLOOR2 + 7, 33, 91, FLOOR2 + 10, 35, lampWarm, 'emissive');
  // 2F Grain Storage Chest
  g.box(80, FLOOR2 + 1, 72, 92, FLOOR2 + 7, 80, oakDark, 'timber');
  g.box(80, FLOOR2 + 5, 72, 92, FLOOR2 + 6, 80, iron, 'metal');

  // =========================================================================
  // 6. TWO NAMED MOVABLE CHILD SUBMESHES (Solidly Anchored, Zero detached_cells)
  // =========================================================================
  // 6A. `porch_country_lantern`: Swaying Warm Country Lantern under South Porch
  g.box(MID, DOOR_H - 1, FH_Z1 + 8, MID, DOOR_H + 2, FH_Z1 + 8, iron, PORCH_LANTERN_KEY);
  g.box(MID - 1, DOOR_H - 4, FH_Z1 + 7, MID + 1, DOOR_H - 1, FH_Z1 + 9, lampWarm, PORCH_LANTERN_KEY);

  // 6B. `farmhouse_rooster_vane`: Rotating Gilded Rooster Weathervane on Ridge
  g.box(MID - 6, VANE_TOP - 2, MID_Z, MID + 6, VANE_TOP - 1, MID_Z, iron, ROOSTER_VANE_KEY);
  g.box(MID + 2, VANE_TOP, MID_Z, MID + 6, VANE_TOP + 2, MID_Z, wheat, ROOSTER_VANE_KEY);

  // =========================================================================
  // 7. RECESSED WARM-AMBER WINDOWS WITH FLOWERBOXES (`glassPanes`)
  // =========================================================================
  const glassPanes = [];
  const warmCountryGlass = 0xebd094;

  function carveWindowZ(wx0, wx1, wy0, wy1, wzWall, faceSign, withFlowers = false) {
    g.box(wx0 - 1, wy0 - 1, wzWall - 1, wx1 + 1, wy1 + 1, wzWall + 1, oakDark, 'timber');
    g.clearBox(wx0, wy0, wzWall - 2, wx1, wy1, wzWall + 2);
    if (withFlowers) {
      const fz = wzWall + faceSign * 2;
      g.box(wx0 - 1, wy0 - 3, Math.min(wzWall, fz), wx1 + 1, wy0 - 1, Math.max(wzWall, fz), oakMid, 'timber');
      g.box(wx0, wy0, fz, wx1, wy0, fz, foliage, 'plaster');
      g.box(wx0 + 1, wy0 + 1, fz, wx0 + 3, wy0 + 1, fz, flowerRed, 'plaster');
      g.box(wx1 - 3, wy0 + 1, fz, wx1 - 1, wy0 + 1, fz, flowerGold, 'plaster');
    }
    const cx = (wx0 + wx1) * 0.5;
    const cy = (wy0 + wy1) * 0.5;
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(cx), toLocalY(cy), toLocalZ(wzWall)]),
      size: Object.freeze([+((wx1 - wx0 + 1) * VS).toFixed(3), +((wy1 - wy0 + 1) * VS).toFixed(3)]),
      rotation: Object.freeze([0, faceSign > 0 ? 0 : +Math.PI.toFixed(5), 0]),
      tint: warmCountryGlass,
      opacity: 0.42,
    }));
  }

  function carveWindowX(wxWall, wz0, wz1, wy0, wy1, faceSign) {
    g.box(wxWall - 1, wy0 - 1, wz0 - 1, wxWall + 1, wy1 + 1, wz1 + 1, oakDark, 'timber');
    g.clearBox(wxWall - 2, wy0, wz0, wxWall + 2, wy1, wz1);
    const cz = (wz0 + wz1) * 0.5;
    const cy = (wy0 + wy1) * 0.5;
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wxWall), toLocalY(cy), toLocalZ(cz)]),
      size: Object.freeze([+((wz1 - wz0 + 1) * VS).toFixed(3), +((wy1 - wy0 + 1) * VS).toFixed(3)]),
      rotation: Object.freeze([0, faceSign > 0 ? +(Math.PI * 0.5).toFixed(5) : -(Math.PI * 0.5).toFixed(5), 0]),
      tint: warmCountryGlass,
      opacity: 0.42,
    }));
  }

  // 1F South flanking flowerbox windows (clear of porch & portal)
  carveWindowZ(28, 38, 12, 22, FH_Z1 - 1, 1, true);
  carveWindowZ(90, 100, 12, 22, FH_Z1 - 1, 1, true);
  // 2F South & North loft windows
  carveWindowZ(56, 72, FLOOR2 + 10, FLOOR2 + 20, FH_Z1 - 1, 1, true);
  carveWindowZ(56, 72, FLOOR2 + 10, FLOOR2 + 20, FH_Z0 + 1, -1, false);
  // 1F North pantry window & 2F West gable window
  carveWindowZ(56, 72, 12, 22, FH_Z0 + 1, -1, false);
  carveWindowX(FH_X0 + 1, 52, 66, FLOOR2 + 10, FLOOR2 + 20, -1);

  // =========================================================================
  // 8. BRACKETED COUNTRY LINEN & HARVEST BANNERS (`clothParts`, pin: 'top')
  // =========================================================================
  // South 2F solid piers at x = 34 & x = 94 (clear of center 2F window 56..72)
  for (const bx of [34, 94]) {
    g.box(bx - 3, FLOOR2 + 24, FH_Z1 + 3, bx + 3, FLOOR2 + 25, FH_Z1 + 3, iron, 'metal');
    g.box(bx - 2, FLOOR2 + 24, FH_Z1, bx - 2, FLOOR2 + 25, FH_Z1 + 3, iron, 'metal');
    g.box(bx + 2, FLOOR2 + 24, FH_Z1, bx + 2, FLOOR2 + 25, FH_Z1 + 3, iron, 'metal');
  }
  // North 2F solid piers at x = 34 & x = 94
  for (const bx of [34, 94]) {
    g.box(bx - 3, FLOOR2 + 24, FH_Z0 - 3, bx + 3, FLOOR2 + 25, FH_Z0 - 3, iron, 'metal');
    g.box(bx - 2, FLOOR2 + 24, FH_Z0 - 3, bx - 2, FLOOR2 + 25, FH_Z0, iron, 'metal');
    g.box(bx + 2, FLOOR2 + 24, FH_Z0 - 3, bx + 2, FLOOR2 + 25, FH_Z0, iron, 'metal');
  }

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(34), toLocalY(FLOOR2 + 24), toLocalZ(FH_Z1 + 3)]),
      size: Object.freeze([0.70, 1.80]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.tileTerracotta,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(94), toLocalY(FLOOR2 + 24), toLocalZ(FH_Z1 + 3)]),
      size: Object.freeze([0.70, 1.80]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.wheatGold,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.1,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(34), toLocalY(FLOOR2 + 24), toLocalZ(FH_Z0 - 3)]),
      size: Object.freeze([0.70, 1.80]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: P.linenCream,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(94), toLocalY(FLOOR2 + 24), toLocalZ(FH_Z0 - 3)]),
      size: Object.freeze([0.70, 1.80]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: P.tileGold,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.9,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.86,
    metalness: 0.14,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  // Bind named movable submesh buffers, children, and getObjectByName(node)
  if (handle.object3D && Array.isArray(handle.object3D.buffers)) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && (buf.materialKey === PORCH_LANTERN_KEY || buf.materialKey === ROOSTER_VANE_KEY)) {
        buf.name = buf.materialKey;
        let child = handle.object3D.children.find((c) => c?.name === buf.materialKey);
        if (!child) {
          child = { name: buf.materialKey, buffers: [buf], children: [] };
          handle.object3D.children.push(child);
        } else if (!child.geometry && !Array.isArray(child.buffers)) {
          child.buffers = [buf];
        }
      }
    }
    if (typeof handle.object3D.getObjectByName !== 'function') {
      handle.object3D.getObjectByName = function getObjectByName(targetName) {
        if (this.name === targetName) return this;
        for (const ch of (this.children || [])) {
          if (ch?.name === targetName) return ch;
          if (typeof ch?.getObjectByName === 'function') {
            const hit = ch.getObjectByName(targetName);
            if (hit) return hit;
          }
        }
        return null;
      };
    }
  }

  handle.entryId = entryId;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.atomicSpec = atomicSpec;
  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
});
