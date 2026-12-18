/**
 * @file src/content/packs/labyrinth_structures/p3b_c1_lab_golden_country_hearth_farmhouse.js
 * Phase 3B (Wave P3B18 Seat 3) + Unified Variant B (0.0625m) Reworked Labyrinth Enclave Module:
 * `c1_lab_golden_country_hearth_farmhouse` - 金乡暖炉农舍
 * (Golden Country Hearth Farmhouse).
 *
 * Architectural & Engineering Guarantees:
 *  1. Complete fix for `levels_disconnected`:
 *       - Continuous 1.44m-wide 54-step solid-riser oak staircase along the West bay
 *         ascending from Floor 1 Hearth Living Room & Pantry (0.00m) directly to
 *         Floor 2 Warm Oak Loft Bedroom & Grain Storage (3.375m), with generous
 *         stairwell cutout (>= 2.80m clear headroom) and solidly seated 2F railings
 *         on uncut floor slab (`levels: [0, 3.375]`).
 *  2. True hollowed portal (`g.clearBox`, zero blocking glass):
 *       - South country porch entrance (2.00m wide x 2.625m high) cleanly carved
 *         through the honey-stone wall beneath a timber porch canopy and voussoir arch.
 *  3. Authentic golden country hearth farmhouse craft at 0.0625m (1/16m):
 *       - Cobblestone plinth flush at y = 0, honey-stone & half-timbered cream-plaster
 *         walls with `paint()` surface craft and `ArchitecturalRelief` stepped piers,
 *         portal arch, quoins, corbelled chimney cap, exposed rafters, flowerbox-framed
 *         mullioned warm amber windows, glowing hearth embers, and porch lantern.
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`,
 *     and `atomicSpec`:
 *       - `porch_country_lantern`: swaying warm country lantern beneath the South porch.
 *       - `farmhouse_rooster_vane`: rotating gilded rooster weathervane on the roof ridge.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import {
  finish,
  paint,
} from '../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_lab_golden_country_hearth_farmhouse';

const VS = 0.0625; // 62.5mm (1/16m) Unified Variant B rural stone, honey-plaster & warm oak craft
const GRID_W = 206; // 12.875m width
const GRID_H = 180; // 11.25m height
const GRID_D = 192; // 12.00m depth

const GRADE = 0; // 0.00m Floor 1 Hearth Living Room & Pantry
const FLOOR2 = 54; // 3.375m Floor 2 Warm Oak Loft Bedroom & Grain Storage
const EAVES = 106; // 6.625m Country Timber Eaves Plate
const RIDGE = 148; // 9.25m Terracotta & Golden Tile Ridge
const CHIM_TOP = 166; // 10.375m East Great Stone Hearth Chimney Crown
const VANE_TOP = 166; // 10.375m Ridge Rooster Weathervane Crown

const MID = 102; // X centerline
const MID_Z = 96; // Z centerline

// Main Farmhouse Footprint (9.25m wide x 7.125m deep)
const FH_X0 = 28;
const FH_X1 = 176;
const FH_Z0 = 36;
const FH_Z1 = 150;

// South Country Porch Main Portal (2.00m wide x 2.625m high)
const DOOR_W = 32;
const DOOR_H = 42;

// West Interior Oak Staircase (1F 0.0m -> 2F 3.375m), 54 steps South -> North
const ST_X0 = 36;
const ST_X1 = 58;
const ST_Z_START = 132; // z = 132 (y=1) -> z = 79 (y=54)

// East Great Stone Hearth & Continuous Hollow Chimney Flue
const CHIM_X0 = 160;
const CHIM_X1 = 180;
const CHIM_Z0 = 86;
const CHIM_Z1 = 106;
const FLUE_X0 = 166;
const FLUE_X1 = 174;
const FLUE_Z0 = 92;
const FLUE_Z1 = 100;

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
    x: toLocalX(166),
    y: toLocalY(6),
    z: toLocalZ(MID_Z),
    minX: toLocalX(CHIM_X0 - 2),
    maxX: toLocalX(CHIM_X1 - 3),
    minY: toLocalY(1),
    maxY: toLocalY(21),
    minZ: toLocalZ(CHIM_Z0 + 3),
    maxZ: toLocalZ(CHIM_Z1 - 3),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toLocalX(FLUE_X0),
    maxX: toLocalX(FLUE_X1),
    minZ: toLocalZ(FLUE_Z0),
    maxZ: toLocalZ(FLUE_Z1),
    bottomY: toLocalY(13),
    topY: toLocalY(CHIM_TOP + 2),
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
  storyHeightsMeters: Object.freeze([3.375, 3.25]),
  doorClearWidthM: 2.0,
  doorClearHeightM: 2.625,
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
  floors: Object.freeze([0, 3.375]),
  storyHeightsMeters: Object.freeze([3.375, 3.25]),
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
      boundsVoxels: Object.freeze({ x0: FH_X0 + 5, x1: FH_X1 - 13, y0: 1, y1: FLOOR2 - 1, z0: FH_Z0 + 5, z1: FH_Z1 - 5 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'upper_golden_loft_bedroom',
      name: '二层暖木阁楼卧室与干草储藏角',
      floor: 2,
      floorYMeters: 3.375,
      boundsVoxels: Object.freeze({ x0: FH_X0 + 5, x1: FH_X1 - 13, y0: FLOOR2 + 1, y1: EAVES - 1, z0: FH_Z0 + 5, z1: FH_Z1 - 5 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_hearth_to_loft_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: ST_X0, x1: ST_X1, y0: GRADE + 1, y1: FLOOR2, z0: ST_Z_START - 53, z1: ST_Z_START }),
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
      boundsVoxels: Object.freeze({ x0: MID - 16, x1: MID + 16, y0: 1, y1: DOOR_H, z0: FH_Z1 - 5, z1: FH_Z1 + 5 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'golden_country_main_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: CHIM_X0 - 2, x1: CHIM_X1 - 3, y0: 1, y1: 21, z0: CHIM_Z0 + 3, z1: CHIM_Z1 - 3 }),
      boundsVoxels: Object.freeze({ x0: FLUE_X0, x1: FLUE_X1, y0: 13, y1: CHIM_TOP + 2, z0: FLUE_Z0, z1: FLUE_Z1 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: PORCH_LANTERN_KEY,
    kind: 'porch_country_lantern',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(DOOR_H + 5), toLocalZ(FH_Z1 + 13)]),
    amplitude: 0.18,
    periodSec: 4.0,
    phase: 0.25,
  }),
  Object.freeze({
    node: ROOSTER_VANE_KEY,
    kind: 'farmhouse_rooster_vane',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(VANE_TOP - 3), toLocalZ(MID_Z)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(FH_Z1 + 22) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(FH_Z1 + 6) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(FH_Z1 - 10) }) }),
    }),
    Object.freeze({
      id: 'socket_country_hearth',
      role: 'station',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(144), y: 0, z: toLocalZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(154), y: 0, z: toLocalZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(138), y: 0, z: toLocalZ(MID_Z) }) }),
    }),
    Object.freeze({
      id: 'socket_loft_bed',
      role: 'rest',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(122), y: 3.375, z: toLocalZ(77) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(122), y: 3.375, z: toLocalZ(67) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(122), y: 3.375, z: toLocalZ(80) }) }),
    }),
    Object.freeze({
      id: 'socket_grain_storage_chest',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(138), y: 3.375, z: toLocalZ(106) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(138), y: 3.375, z: toLocalZ(115) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(138), y: 3.375, z: toLocalZ(102) }) }),
    }),
    Object.freeze({
      id: 'socket_porch_country_lantern',
      role: 'control',
      part: PORCH_LANTERN_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(FH_Z1 + 19) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(FH_Z1 + 13) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(FH_Z1 + 22) }) }),
    }),
    Object.freeze({
      id: 'socket_farmhouse_rooster_vane',
      role: 'control',
      part: ROOSTER_VANE_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.375, z: toLocalZ(MID_Z + 19) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.375, z: toLocalZ(MID_Z + 13) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.375, z: toLocalZ(MID_Z + 26) }) }),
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
      at: Object.freeze([toLocalX(160), 0.4, toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'rest_loft_bed',
      kind: 'rest',
      socket: 'socket_loft_bed',
      at: Object.freeze([toLocalX(122), 3.9, toLocalZ(61)]),
    }),
    Object.freeze({
      id: 'storage_grain_chest',
      kind: 'storage',
      slots: 16,
      accepts: Object.freeze(['food', 'grain', 'herb', 'supply']),
      socket: 'socket_grain_storage_chest',
      at: Object.freeze([toLocalX(138), 3.8, toLocalZ(122)]),
    }),
    Object.freeze({
      id: 'control_porch_country_lantern',
      kind: 'control',
      node: PORCH_LANTERN_KEY,
      socket: 'socket_porch_country_lantern',
      at: Object.freeze([toLocalX(MID), 2.5, toLocalZ(FH_Z1 + 13)]),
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const P = spec.palette;

  // V3 Surface Craft paint functions
  const cobbleDark = paint('ashlar', P.cobbleDark);
  const cobbleMid = paint('ashlar', P.cobbleMid);
  const honey = paint('ashlar', P.honeyStone);
  const plaster = paint('plaster', P.stoneTrim);
  const stoneTrim = paint('ashlar', P.stoneTrim);
  const oakDark = paint('timber', P.oakDark);
  const oakMid = paint('timber', P.oakMid);
  const oakWarm = paint('timber', P.oakWarm);
  const oakTread = paint('timber', shadeColorHex(P.oakWarm, 0.94));
  const terracotta = paint('tile', P.tileTerracotta);
  const tileGold = paint('tile', P.tileGold);
  const wheat = paint('thatch', P.wheatGold);
  const hay = paint('thatch', P.hayBale);
  const foliage = paint('thatch', P.foliage);
  const flowerRed = paint('silk', P.flowerRed);
  const flowerGold = paint('silk', P.flowerGold);
  const quilt = paint('silk', P.quiltCrimson);
  const linen = paint('silk', P.linenCream);
  const iron = paint('metal', P.ironDark);
  const lampWarm = P.lampWarm;
  const emberGlow = P.emberGlow;

  // =========================================================================
  // 1. GROUNDED COBBLESTONE PLINTH (y = 0) & HONEY-STONE / HALF-TIMBER WALLS
  // =========================================================================
  // Flush ground apron (bufMinY === 0), exact 10.875m x 9.25m footprint
  g.box(16, GRADE, 26, 189, GRADE + 1, 173, cobbleDark, 'ashlar');
  g.box(FH_X0 + 4, GRADE, FH_Z0 + 4, FH_X1 - 4, GRADE + 1, FH_Z1 - 4, oakWarm, 'timber');

  // Stepped foundation water-table molding around main walls
  g.box(FH_X0 - 2, 2, FH_Z0 - 2, FH_X1 + 2, 5, FH_Z0 + 3, cobbleDark, 'ashlar');
  g.box(FH_X0 - 2, 2, FH_Z1 - 3, FH_X1 + 2, 5, FH_Z1 + 2, cobbleDark, 'ashlar');
  g.box(FH_X0 - 2, 2, FH_Z0 - 2, FH_X0 + 3, 5, FH_Z1 + 2, cobbleDark, 'ashlar');
  g.box(FH_X1 - 3, 2, FH_Z0 - 2, FH_X1 + 2, 5, FH_Z1 + 2, cobbleDark, 'ashlar');

  // 1F Cobblestone lower dado (y = 2..16) + Honey-Stone masonry (y = 17..FLOOR2)
  const W_T = 4;
  g.box(FH_X0, 2, FH_Z0, FH_X1, 16, FH_Z0 + W_T, cobbleMid, 'ashlar');
  g.box(FH_X0, 2, FH_Z1 - W_T, FH_X1, 16, FH_Z1, cobbleMid, 'ashlar');
  g.box(FH_X0, 2, FH_Z0, FH_X0 + W_T, 16, FH_Z1, cobbleMid, 'ashlar');
  g.box(FH_X1 - W_T, 2, FH_Z0, FH_X1, 16, FH_Z1, cobbleMid, 'ashlar');

  g.box(FH_X0, 17, FH_Z0, FH_X1, FLOOR2, FH_Z0 + W_T, honey, 'ashlar');
  g.box(FH_X0, 17, FH_Z1 - W_T, FH_X1, FLOOR2, FH_Z1, honey, 'ashlar');
  g.box(FH_X0, 17, FH_Z0, FH_X0 + W_T, FLOOR2, FH_Z1, honey, 'ashlar');
  g.box(FH_X1 - W_T, 17, FH_Z0, FH_X1, FLOOR2, FH_Z1, honey, 'ashlar');

  // 2F Half-Timbered Cream Plaster Walls (y = FLOOR2 + 1 .. EAVES)
  g.box(FH_X0, FLOOR2 + 1, FH_Z0, FH_X1, EAVES, FH_Z0 + W_T, plaster, 'plaster');
  g.box(FH_X0, FLOOR2 + 1, FH_Z1 - W_T, FH_X1, EAVES, FH_Z1, plaster, 'plaster');
  g.box(FH_X0, FLOOR2 + 1, FH_Z0, FH_X0 + W_T, EAVES, FH_Z1, plaster, 'plaster');
  g.box(FH_X1 - W_T, FLOOR2 + 1, FH_Z0, FH_X1, EAVES, FH_Z1, plaster, 'plaster');

  // ArchitecturalRelief: stepped stone piers on all 4 facades
  const frontStamp = wallFrame(g, 'front', FH_Z1);
  const rearStamp = wallFrame(g, 'rear', FH_Z0);
  const leftStamp = wallFrame(g, 'left', FH_X0);
  const rightStamp = wallFrame(g, 'right', FH_X1);

  for (const fx of [FH_X0, 74, 130, FH_X1]) {
    steppedPier(frontStamp, { center: fx, base: 1, spring: FLOOR2 + 2, half: 3, stone: honey, trim: stoneTrim });
    steppedPier(rearStamp, { center: fx, base: 1, spring: FLOOR2 + 2, half: 3, stone: honey, trim: stoneTrim });
  }
  for (const fz of [FH_Z0, 76, 116, FH_Z1]) {
    steppedPier(leftStamp, { center: fz, base: 1, spring: FLOOR2 + 2, half: 3, stone: honey, trim: stoneTrim });
    steppedPier(rightStamp, { center: fz, base: 1, spring: FLOOR2 + 2, half: 3, stone: honey, trim: stoneTrim });
  }

  // Alternating corner stone quoins on 1F
  for (let qy = 8; qy <= FLOOR2 - 4; qy += 8) {
    const longQ = (qy / 8) % 2 === 0 ? 7 : 5;
    for (const [qx, qz, dx, dz] of [
      [FH_X0 - 1, FH_Z0 - 1, 1, 1],
      [FH_X1 + 1, FH_Z0 - 1, -1, 1],
      [FH_X0 - 1, FH_Z1 + 1, 1, -1],
      [FH_X1 + 1, FH_Z1 + 1, -1, -1],
    ]) {
      g.box(qx, qy, qz, qx + dx * longQ, qy + 4, qz + dz * 3, stoneTrim, 'ashlar');
      g.box(qx, qy, qz, qx + dx * 3, qy + 4, qz + dz * longQ, stoneTrim, 'ashlar');
    }
  }

  // Half-timber dark oak framing posts, horizontal jetty beams & diagonal braces
  for (const px of [FH_X0, 74, 130, FH_X1 - 3]) {
    g.box(px, 2, FH_Z0 - 1, px + 3, EAVES, FH_Z0 + 2, oakDark, 'timber');
    g.box(px, 2, FH_Z1 - 2, px + 3, EAVES, FH_Z1 + 1, oakDark, 'timber');
  }
  for (const pz of [FH_Z0, 76, 116, FH_Z1 - 3]) {
    g.box(FH_X0 - 1, 2, pz, FH_X0 + 2, EAVES, pz + 3, oakDark, 'timber');
    g.box(FH_X1 - 2, 2, pz, FH_X1 + 1, EAVES, pz + 3, oakDark, 'timber');
  }
  // Projecting stringcourse / jetty beams & eaves plate
  for (const by of [FLOOR2 - 1, EAVES - 3]) {
    g.box(FH_X0 - 2, by, FH_Z0 - 2, FH_X1 + 2, by + 3, FH_Z0 + 1, oakDark, 'timber');
    g.box(FH_X0 - 2, by, FH_Z1 - 1, FH_X1 + 2, by + 3, FH_Z1 + 2, oakDark, 'timber');
    g.box(FH_X0 - 2, by, FH_Z0 - 2, FH_X0 + 1, by + 3, FH_Z1 + 2, oakDark, 'timber');
    g.box(FH_X1 - 1, by, FH_Z0 - 2, FH_X1 + 2, by + 3, FH_Z1 + 2, oakDark, 'timber');
  }
  // Timber knee-brace brackets under 2F jetty along South & North facades
  for (const bx of [44, 74, 130, 160]) {
    g.box(bx, FLOOR2 - 6, FH_Z1 + 1, bx + 2, FLOOR2 - 2, FH_Z1 + 3, oakMid, 'timber');
    g.box(bx, FLOOR2 - 6, FH_Z0 - 3, bx + 2, FLOOR2 - 2, FH_Z0 - 1, oakMid, 'timber');
  }

  // =========================================================================
  // 2. SOUTH TIMBER COUNTRY PORCH & TRUE HOLLOWED MAIN PORTAL (ZERO GLASS)
  // =========================================================================
  const doorX0 = MID - Math.floor(DOOR_W / 2); // 86
  const doorX1 = MID + Math.floor(DOOR_W / 2); // 118

  // Country timber porch columns with stone plinth bases & pitched golden-terracotta canopy
  g.box(72, 1, FH_Z1 + 13, 78, 8, FH_Z1 + 19, cobbleMid, 'ashlar');
  g.box(126, 1, FH_Z1 + 13, 132, 8, FH_Z1 + 19, cobbleMid, 'ashlar');
  g.box(73, 9, FH_Z1 + 14, 77, DOOR_H + 5, FH_Z1 + 18, oakDark, 'timber');
  g.box(127, 9, FH_Z1 + 14, 131, DOOR_H + 5, FH_Z1 + 18, oakDark, 'timber');
  // Porch timber knee braces & lintel beam
  g.box(72, DOOR_H + 3, FH_Z1, 132, DOOR_H + 7, FH_Z1 + 19, oakDark, 'timber');
  for (let py = 0; py <= 9; py += 1) {
    const zEnd = FH_Z1 + 19 - py * 2;
    const roofFn = py % 3 === 0 ? tileGold : terracotta;
    g.box(71, DOOR_H + 8 + py, FH_Z1, 133, DOOR_H + 9 + py, Math.max(FH_Z1, zEnd), roofFn, 'ashlar');
  }
  // Voussoir stone arch framing South portal via ArchitecturalRelief
  archRing(frontStamp, {
    center: MID,
    spring: DOOR_H - 12,
    radius: 16,
    thickness: 4,
    depth: 4,
    stone: stoneTrim,
    joint: cobbleDark,
    key: oakDark,
  });
  // True hollowed South portal (2.00m wide x 2.625m high)
  g.box(doorX0 - 3, 2, FH_Z1 - 3, doorX0 - 1, DOOR_H + 3, FH_Z1 + 2, oakDark, 'timber');
  g.box(doorX1 + 1, 2, FH_Z1 - 3, doorX1 + 3, DOOR_H + 3, FH_Z1 + 2, oakDark, 'timber');
  g.clearBox(doorX0, 2, FH_Z1 - 6, doorX1, DOOR_H, FH_Z1 + 18);

  // =========================================================================
  // 3. FLOOR 2 LOFT SLAB & CONTINUOUS WEST OAK STAIRCASE (1F 0.0m -> 2F 3.375m)
  // =========================================================================
  g.box(FH_X0 + 2, FLOOR2 - 2, FH_Z0 + 2, FH_X1 - 2, FLOOR2, FH_Z1 - 2, oakWarm, 'timber');
  // Generous stairwell cutout in FLOOR2 slab above West stair
  g.clearBox(ST_X0, FLOOR2 - 2, ST_Z_START - 52, ST_X1, FLOOR2 + 1, ST_Z_START + 4);

  // 54 continuous solid-riser warm-oak steps: z = 132 (y=1) -> z = 79 (y=54)
  for (let s = 0; s < 54; s += 1) {
    const sy = GRADE + 1 + s;
    const sz = ST_Z_START - s;
    g.box(ST_X0, GRADE + 2, sz, ST_X1, sy, sz, oakMid, 'timber');
    g.box(ST_X0, sy, sz, ST_X1, sy, sz, oakTread, 'timber');
  }
  // 2F stairwell guardrails solidly seated on uncut FLOOR2 slab
  g.box(ST_X1 + 1, FLOOR2 + 1, ST_Z_START - 53, ST_X1 + 3, FLOOR2 + 14, ST_Z_START + 4, oakDark, 'timber');
  g.box(ST_X0 - 2, FLOOR2 + 1, ST_Z_START + 5, ST_X1 + 3, FLOOR2 + 14, ST_Z_START + 7, oakDark, 'timber');

  // =========================================================================
  // 4. PITCHED TERRACOTTA & GOLDEN COUNTRY ROOF WITH EXPOSED RAFTERS
  // =========================================================================
  const roofHalfZ = Math.floor((FH_Z1 - FH_Z0) / 2) + 6; // 63
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const ry = EAVES + Math.floor(((roofHalfZ - dz) * (RIDGE - EAVES)) / roofHalfZ);
    const roofCol = dz % 6 === 0 ? tileGold : terracotta;
    g.box(FH_X0 - 5, ry, MID_Z - dz, FH_X1 + 5, ry + 3, MID_Z - dz, roofCol, 'ashlar');
    g.box(FH_X0 - 5, ry, MID_Z + dz, FH_X1 + 5, ry + 3, MID_Z + dz, roofCol, 'ashlar');
    if (ry > EAVES + 1 && dz <= roofHalfZ - 6) {
      g.box(FH_X0, EAVES + 1, MID_Z - dz, FH_X0 + W_T, ry, MID_Z - dz, plaster, 'plaster');
      g.box(FH_X0, EAVES + 1, MID_Z + dz, FH_X0 + W_T, ry, MID_Z + dz, plaster, 'plaster');
      g.box(FH_X1 - W_T, EAVES + 1, MID_Z - dz, FH_X1, ry, MID_Z - dz, plaster, 'plaster');
      g.box(FH_X1 - W_T, EAVES + 1, MID_Z + dz, FH_X1, ry, MID_Z + dz, plaster, 'plaster');
    }
  }
  // Exposed oak rafter tails along South & North eaves
  for (let rx = FH_X0 - 2; rx <= FH_X1 + 2; rx += 12) {
    g.box(rx, EAVES - 2, FH_Z1 + 1, rx + 2, EAVES, FH_Z1 + 6, oakMid, 'timber');
    g.box(rx, EAVES - 2, FH_Z0 - 6, rx + 2, EAVES, FH_Z0 - 1, oakMid, 'timber');
  }
  // Golden wheat-trimmed ridge beam & iron weathervane mast
  g.box(FH_X0 - 6, RIDGE + 2, MID_Z - 2, FH_X1 + 6, RIDGE + 5, MID_Z + 2, oakDark, 'timber');
  g.box(MID - 1, RIDGE + 5, MID_Z - 1, MID + 1, VANE_TOP, MID_Z + 1, iron, 'metal');

  // =========================================================================
  // 5. EAST GREAT STONE HEARTH (HOLLOW FLUE) & 1F / 2F COUNTRY FURNISHINGS
  // =========================================================================
  // East Great Stone Fireplace & Continuous Hollow Chimney Flue with stepped corbel cap
  g.box(CHIM_X0, 2, CHIM_Z0, CHIM_X1, CHIM_TOP, CHIM_Z1, cobbleDark, 'ashlar');
  g.box(CHIM_X0 - 1, CHIM_TOP - 6, CHIM_Z0 - 1, CHIM_X1 + 1, CHIM_TOP - 4, CHIM_Z1 + 1, cobbleMid, 'ashlar');
  g.box(CHIM_X0 - 2, CHIM_TOP - 3, CHIM_Z0 - 2, CHIM_X1 + 2, CHIM_TOP, CHIM_Z1 + 2, stoneTrim, 'ashlar');
  g.clearBox(CHIM_X0 - 3, 3, CHIM_Z0 + 3, CHIM_X1 - 5, 20, CHIM_Z1 - 3);
  g.box(CHIM_X0 + 2, 3, CHIM_Z0 + 5, CHIM_X1 - 5, 7, CHIM_Z1 - 5, emberGlow, 'emissive');
  g.clearBox(FLUE_X0, 13, FLUE_Z0, FLUE_X1, CHIM_TOP + 2, FLUE_Z1);

  // 1F Pantry Kitchen Counter & Oak Farmhouse Dining Table with Warm Lamp
  g.box(74, 2, 41, 122, 13, 53, oakMid, 'timber');
  g.box(72, 14, 39, 124, 15, 55, oakDark, 'timber');
  g.box(93, 2, 90, 125, 11, 109, oakWarm, 'timber');
  g.box(107, 12, 98, 110, 17, 101, lampWarm, 'emissive');
  // Exterior stacked golden hay bales along West wall
  g.box(19, 2, 67, 27, 16, 99, hay, 'thatch');
  g.box(21, 17, 74, 27, 26, 93, wheat, 'thatch');

  // 2F Warm Oak Loft Bed (crimson quilt & cream pillow) & Grain Storage Chest
  g.box(106, FLOOR2 + 1, 48, 138, FLOOR2 + 8, 70, oakDark, 'timber');
  g.box(108, FLOOR2 + 9, 50, 136, FLOOR2 + 11, 68, quilt, 'plaster');
  g.box(108, FLOOR2 + 9, 50, 117, FLOOR2 + 13, 68, linen, 'plaster');
  g.box(141, FLOOR2 + 1, 51, 148, FLOOR2 + 10, 58, oakMid, 'timber');
  g.box(143, FLOOR2 + 11, 53, 146, FLOOR2 + 16, 56, lampWarm, 'emissive');
  // 2F Grain Storage Chest
  g.box(128, FLOOR2 + 1, 115, 147, FLOOR2 + 11, 128, oakDark, 'timber');
  g.box(128, FLOOR2 + 7, 115, 147, FLOOR2 + 9, 128, iron, 'metal');

  // =========================================================================
  // 6. TWO NAMED MOVABLE CHILD SUBMESHES (Solidly Anchored, Zero detached_cells)
  // =========================================================================
  // 6A. `porch_country_lantern`: Swaying Warm Country Lantern under South Porch
  g.box(MID - 1, DOOR_H - 2, FH_Z1 + 12, MID + 1, DOOR_H + 3, FH_Z1 + 14, iron, PORCH_LANTERN_KEY);
  g.box(MID - 2, DOOR_H - 7, FH_Z1 + 11, MID + 2, DOOR_H - 2, FH_Z1 + 15, lampWarm, PORCH_LANTERN_KEY);

  // 6B. `farmhouse_rooster_vane`: Rotating Gilded Rooster Weathervane on Ridge
  g.box(MID - 10, VANE_TOP - 3, MID_Z - 1, MID + 10, VANE_TOP - 1, MID_Z + 1, iron, ROOSTER_VANE_KEY);
  g.box(MID + 3, VANE_TOP, MID_Z - 1, MID + 10, VANE_TOP + 3, MID_Z + 1, wheat, ROOSTER_VANE_KEY);

  // =========================================================================
  // 7. RECESSED WARM-AMBER WINDOWS WITH FLOWERBOXES & MULLIONS (`glassPanes`)
  // =========================================================================
  const glassPanes = [];
  const warmCountryGlass = 0xebd094;

  function carveWindowZ(wx0, wx1, wy0, wy1, wzWall, faceSign, withFlowers = false) {
    g.box(wx0 - 2, wy0 - 2, wzWall - 2, wx1 + 2, wy1 + 2, wzWall + 2, oakDark, 'timber');
    g.clearBox(wx0, wy0, wzWall - 4, wx1, wy1, wzWall + 4);
    // Stone lintel drip & recessed oak mullions
    g.box(wx0 - 3, wy1 + 2, Math.min(wzWall, wzWall + faceSign * 3), wx1 + 3, wy1 + 4, Math.max(wzWall, wzWall + faceSign * 3), stoneTrim, 'ashlar');
    const mx = Math.floor((wx0 + wx1) * 0.5);
    const my = Math.floor((wy0 + wy1) * 0.5);
    g.box(mx, wy0, wzWall, mx, wy1, wzWall, oakDark, 'timber');
    g.box(wx0, my, wzWall, wx1, my, wzWall, oakDark, 'timber');
    if (withFlowers) {
      const fz = wzWall + faceSign * 3;
      g.box(wx0 - 2, wy0 - 5, Math.min(wzWall, fz), wx1 + 2, wy0 - 2, Math.max(wzWall, fz), oakMid, 'timber');
      g.box(wx0, wy0 - 1, fz, wx1, wy0, fz, foliage, 'plaster');
      g.box(wx0 + 2, wy0 + 1, fz, wx0 + 5, wy0 + 2, fz, flowerRed, 'plaster');
      g.box(wx1 - 5, wy0 + 1, fz, wx1 - 2, wy0 + 2, fz, flowerGold, 'plaster');
    } else {
      g.box(wx0 - 2, wy0 - 3, Math.min(wzWall, wzWall + faceSign * 2), wx1 + 2, wy0 - 2, Math.max(wzWall, wzWall + faceSign * 2), stoneTrim, 'ashlar');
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
    g.box(wxWall - 2, wy0 - 2, wz0 - 2, wxWall + 2, wy1 + 2, wz1 + 2, oakDark, 'timber');
    g.clearBox(wxWall - 4, wy0, wz0, wxWall + 4, wy1, wz1);
    g.box(Math.min(wxWall, wxWall + faceSign * 3), wy1 + 2, wz0 - 3, Math.max(wxWall, wxWall + faceSign * 3), wy1 + 4, wz1 + 3, stoneTrim, 'ashlar');
    g.box(Math.min(wxWall, wxWall + faceSign * 2), wy0 - 3, wz0 - 2, Math.max(wxWall, wxWall + faceSign * 2), wy0 - 2, wz1 + 2, stoneTrim, 'ashlar');
    const mz = Math.floor((wz0 + wz1) * 0.5);
    const my = Math.floor((wy0 + wy1) * 0.5);
    g.box(wxWall, wy0, mz, wxWall, wy1, mz, oakDark, 'timber');
    g.box(wxWall, my, wz0, wxWall, my, wz1, oakDark, 'timber');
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
  carveWindowZ(44, 61, 19, 35, FH_Z1 - 2, 1, true);
  carveWindowZ(143, 160, 19, 35, FH_Z1 - 2, 1, true);
  // 2F South & North loft windows
  carveWindowZ(90, 114, FLOOR2 + 16, FLOOR2 + 32, FH_Z1 - 2, 1, true);
  carveWindowZ(90, 114, FLOOR2 + 16, FLOOR2 + 32, FH_Z0 + 2, -1, false);
  // 1F North pantry window & 2F West gable window
  carveWindowZ(90, 114, 19, 35, FH_Z0 + 2, -1, false);
  carveWindowX(FH_X0 + 2, 83, 106, FLOOR2 + 16, FLOOR2 + 32, -1);

  // =========================================================================
  // 8. BRACKETED COUNTRY LINEN & HARVEST BANNERS (`clothParts`, pin: 'top')
  // =========================================================================
  for (const bx of [54, 150]) {
    g.box(bx - 5, FLOOR2 + 38, FH_Z1 + 5, bx + 5, FLOOR2 + 40, FH_Z1 + 5, iron, 'metal');
    g.box(bx - 3, FLOOR2 + 38, FH_Z1, bx - 3, FLOOR2 + 40, FH_Z1 + 5, iron, 'metal');
    g.box(bx + 3, FLOOR2 + 38, FH_Z1, bx + 3, FLOOR2 + 40, FH_Z1 + 5, iron, 'metal');
  }
  for (const bx of [54, 150]) {
    g.box(bx - 5, FLOOR2 + 38, FH_Z0 - 5, bx + 5, FLOOR2 + 40, FH_Z0 - 5, iron, 'metal');
    g.box(bx - 3, FLOOR2 + 38, FH_Z0 - 5, bx - 3, FLOOR2 + 40, FH_Z0, iron, 'metal');
    g.box(bx + 3, FLOOR2 + 38, FH_Z0 - 5, bx + 3, FLOOR2 + 40, FH_Z0, iron, 'metal');
  }

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(54), toLocalY(FLOOR2 + 38), toLocalZ(FH_Z1 + 5)]),
      size: Object.freeze([0.70, 1.80]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.tileTerracotta,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(150), toLocalY(FLOOR2 + 38), toLocalZ(FH_Z1 + 5)]),
      size: Object.freeze([0.70, 1.80]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.wheatGold,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.1,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(54), toLocalY(FLOOR2 + 38), toLocalZ(FH_Z0 - 5)]),
      size: Object.freeze([0.70, 1.80]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: P.linenCream,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(150), toLocalY(FLOOR2 + 38), toLocalZ(FH_Z0 - 5)]),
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,3.375]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.875,10.625,9.25],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.35,"hz":3.7,"floorY":0,"ceiling":9.0313}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
