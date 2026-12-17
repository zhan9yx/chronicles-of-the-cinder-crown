/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p3b_c6_guild_adventurer_mess_hall.js
 * Phase 3B (Wave P3B23 Seat 1) Reworked Guild & Frontier Halls Module:
 * `c6_guild_adventurer_mess_hall` - 冒险者公会食堂大厅
 * (Adventurer Guild Mess Hall).
 *
 * Phase 3B Repairs & Guild Mess Hall Preservation:
 *  1. Complete fix for `levels_disconnected`:
 *       - Continuous 1.50m-wide 32-step solid-riser oak staircase along the East bay
 *         ascending from Floor 1 Mess Dining Hall & Serving Counter (0.00m) directly to
 *         Floor 2 Banquet Mezzanine & Larder Loft (3.20m), with generous stairwell
 *         cutout (>= 2.80m clear headroom) and solidly seated 2F railings (`levels: [0, 3.2]`).
 *  2. True hollowed portals (`g.clearBox`, zero blocking glass):
 *       - South porch main dining hall portal (2.40m wide x 2.60m high) and North
 *         rear kitchen service portal (2.00m wide x 2.50m high) cleanly carved with zero glass.
 *  3. Authentic Guild Mess Hall craft & nocturnal hearth glow:
 *       - Rough grey-stone plinth flush at y = 0, half-timbered warm cream plaster
 *         walls with dark oak framing, monumental West stone roasting hearth with
 *         continuous hollow vertical smoke flue, 1F long oak banquet tables, benches
 *         and serving counter, 2F mezzanine tasting table and larder chest, steep
 *         terracotta-brown tile roof with louvered ridge ventilation cupola, South
 *         timber porch with warm lanterns, and shuttered warm-amber windows.
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`,
 *     and `atomicSpec`:
 *       - `cauldron_porch_sign`: swaying forged-iron stew-cauldron & golden wheat
 *         signboard hanging beneath the South timber porch.
 *       - `mess_cupola_vane`: rotating brass-and-iron culinary weathervane crowning
 *         the louvered ridge ventilation cupola.
 *  5. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`) so `readAtomicSpec(entry)` passes
 *     without calling `build()`, plus flush ground seating (`bufMinY === 0`, `groundOffsetY = 0`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_guild_adventurer_mess_hall';

const VS = 0.10; // 100mm civic timber-frame & rough-stone craft
const GRID_W = 148; // 14.80m width
const GRID_H = 112; // 11.20m height
const GRID_D = 120; // 12.00m depth

const GRADE = 0; // 0.00m Floor 1 Mess Dining Hall & Kitchen
const FLOOR2 = 32; // 3.20m Floor 2 Banquet Mezzanine & Larder Loft
const EAVES = 64; // 6.40m Timber Eaves Plate
const RIDGE = 92; // 9.20m Steep Terracotta-Brown Tile Ridge
const CHIM_TOP = 104; // 10.40m West Roasting Hearth Chimney Crown
const CUPOLA_TOP = 106; // 10.60m Ridge Ventilation Cupola Vane Crown

const MID = 74; // X centerline (7.40m)
const MID_Z = 60; // Z centerline (6.00m)

// Main Mess Hall Footprint (11.20m wide x 7.20m deep)
const MH_X0 = 18;
const MH_X1 = 130;
const MH_Z0 = 20;
const MH_Z1 = 92;

// South Main Dining Portal (2.40m wide x 2.60m high)
const DOOR_W = 24;
const DOOR_H = 26;

// East Interior Oak Staircase (1F 0.0m -> 2F 3.2m), 32 steps South -> North
const ST_X0 = 110;
const ST_X1 = 124;
const ST_Z_START = 80; // z = 80 (y=1) -> z = 49 (y=32)

// West Monumental Stone Kitchen Roasting Hearth & Continuous Hollow Chimney Flue
const CHIM_X0 = 16;
const CHIM_X1 = 28;
const CHIM_Z0 = 50;
const CHIM_Z1 = 64;
const FLUE_X0 = 20;
const FLUE_X1 = 24;
const FLUE_Z0 = 55;
const FLUE_Z1 = 59;

// Movable child submesh keys
const CAULDRON_SIGN_KEY = 'cauldron_porch_sign';
const CUPOLA_VANE_KEY = 'mess_cupola_vane';

function toLocalX(gx) {
  return +((gx - MID) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - MID_Z) * VS).toFixed(4);
}

const KITCHEN_HEARTH_SPEC = Object.freeze({
  id: 'mess_hall_roasting_hearth',
  roomId: 'ground_mess_dining_hall',
  kind: 'guild_kitchen_roasting_hearth',
  firebox: Object.freeze({
    x: toLocalX(24),
    y: toLocalY(4),
    z: toLocalZ(57),
    minX: toLocalX(CHIM_X0 + 3),
    maxX: toLocalX(CHIM_X1 + 2),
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
  name: '冒险者公会食堂大厅',
  nameZh: '冒险者公会食堂大厅',
  nameEn: 'Adventurer Guild Mess Hall',
  capitalKey: 'morningstar',
  buildingRole: 'guild_mess_hall',
  tier: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  stories: 2,
  storyHeightsMeters: Object.freeze([3.2, 3.2]),
  doorClearWidthM: 2.4,
  doorClearHeightM: 2.6,
  footprintMeters: Object.freeze({ width: 11.4, depth: 8.4 }),
  palette: Object.freeze({
    stoneDeep: 0x45423f,
    stoneMid: 0x595552,
    stoneLight: 0x8c847d,
    plasterWarm: 0xe6dac7,
    oakDark: 0x4b311f,
    oakWarm: 0x614029,
    oakPlank: 0x96744f,
    shutterRed: 0x7a372b,
    roofTile: 0x73493d,
    roofRidge: 0x59382f,
    ironDark: 0x332c29,
    brassGold: 0xe09b3e,
    bannerCream: 0xe8dcc2,
    hearthGlow: 0xffb845,
    emberGlow: 0xff7020,
  }),
});

export const facadePlan = Object.freeze({
  style: 'guild_rough_stone_and_half_timbered_mess_hall',
  primaryEntrance: 'south',
  secondaryEntrance: 'north',
  facades: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'timber_front_porch_with_swaying_cauldron_signboard_and_lanterns',
        'half_timbered_warm_plaster_walls_with_burgundy_shuttered_windows',
        'steep_terracotta_brown_tile_roof_and_louvered_ridge_cupola',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'rear_kitchen_service_portal_and_stone_plinth',
        'recessed_loft_windows_and_burgundy_tavern_banners',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'monumental_west_stone_kitchen_roasting_hearth_and_hollow_flue',
        'half_timbered_gable_and_terracotta_eaves',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'rough_stone_buttresses_and_east_stair_gallery_window',
        'steep_terracotta_gable_with_brass_guild_banner',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  assetId: entryId,
  interiorMode: 'procedural',
  interiorRoomType: 'adventurer_guild_mess_hall',
  walkable: true,
  stories: 2,
  floors: Object.freeze([0, 3.2]),
  storyHeightsMeters: Object.freeze([3.2, 3.2]),
  facilities: Object.freeze({
    hearths: Object.freeze([KITCHEN_HEARTH_SPEC]),
  }),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  doorBaseY: GRADE,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE + 1,
    cellZ: MH_Z1,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  plan: Object.freeze({
    a: MH_X0,
    b: MH_X1,
    c: MH_Z0,
    d: MH_Z1,
    mid: MID,
    grade: GRADE,
    plate: EAVES,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_mess_dining_hall',
      name: '一层冒险者食堂大厅与后厨出餐台',
      floor: 1,
      floorYMeters: 0,
      boundsVoxels: Object.freeze({ x0: MH_X0 + 3, x1: MH_X1 - 3, y0: 1, y1: FLOOR2 - 1, z0: MH_Z0 + 3, z1: MH_Z1 - 3 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_banquet_larder_loft',
      name: '二层夹层宴饮看台与储粮备餐阁楼',
      floor: 2,
      floorYMeters: 3.2,
      boundsVoxels: Object.freeze({ x0: MH_X0 + 3, x1: MH_X1 - 3, y0: FLOOR2 + 1, y1: EAVES - 1, z0: MH_Z0 + 3, z1: MH_Z1 - 3 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'east_mess_hall_oak_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: ST_X0, x1: ST_X1, y0: GRADE + 1, y1: FLOOR2, z0: ST_Z_START - 31, z1: ST_Z_START }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'mess_hall_south_portal',
      face: 'south',
      floor: 1,
      clearWidthMeters: +(DOOR_W * VS).toFixed(4),
      clearHeightMeters: +(DOOR_H * VS).toFixed(4),
      boundsVoxels: Object.freeze({ x0: MID - 12, x1: MID + 12, y0: 1, y1: DOOR_H, z0: MH_Z1 - 3, z1: MH_Z1 + 3 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'mess_hall_roasting_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: CHIM_X0 + 3, x1: CHIM_X1 + 2, y0: 1, y1: 13, z0: CHIM_Z0 + 2, z1: CHIM_Z1 - 2 }),
      boundsVoxels: Object.freeze({ x0: FLUE_X0, x1: FLUE_X1, y0: 8, y1: CHIM_TOP + 1, z0: FLUE_Z0, z1: FLUE_Z1 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: CAULDRON_SIGN_KEY,
    kind: 'cauldron_porch_sign',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(DOOR_H + 3), toLocalZ(MH_Z1 + 8)]),
    amplitude: 0.18,
    periodSec: 4.1,
    phase: 0.2,
  }),
  Object.freeze({
    node: CUPOLA_VANE_KEY,
    kind: 'mess_cupola_vane',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(CUPOLA_TOP - 2), toLocalZ(MID_Z)]),
    amplitude: 0.85,
    periodSec: 7.9,
    phase: 1.1,
  }),
]);

export const furnishingMeta = Object.freeze({
  buildingRole: 'guild_mess_hall',
  storageProfile: Object.freeze({
    kind: 'mess_hall_larder',
    slots: 24,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'socket_mess_hall_south_portal',
      role: 'entrance',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(MH_Z1 + 14) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(MH_Z1 + 4) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(MH_Z1 - 6) }) }),
    }),
    Object.freeze({
      id: 'socket_kitchen_serving_counter',
      role: 'counter',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: 0, z: toLocalZ(48) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: 0, z: toLocalZ(42) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: 0, z: toLocalZ(50) }) }),
    }),
    Object.freeze({
      id: 'socket_roasting_hearth_station',
      role: 'station',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(36), y: 0, z: toLocalZ(57) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(30), y: 0, z: toLocalZ(57) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(40), y: 0, z: toLocalZ(57) }) }),
    }),
    Object.freeze({
      id: 'socket_mess_larder_storage',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(48), y: 3.2, z: toLocalZ(40) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(48), y: 3.2, z: toLocalZ(34) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(48), y: 3.2, z: toLocalZ(44) }) }),
    }),
    Object.freeze({
      id: 'socket_cauldron_porch_sign',
      role: 'control',
      part: CAULDRON_SIGN_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(MH_Z1 + 12) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(MH_Z1 + 8) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(MH_Z1 + 14) }) }),
    }),
    Object.freeze({
      id: 'socket_mess_cupola_vane',
      role: 'control',
      part: CUPOLA_VANE_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.2, z: toLocalZ(MID_Z + 12) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.2, z: toLocalZ(MID_Z + 8) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.2, z: toLocalZ(MID_Z + 16) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_mess_hall_south',
      kind: 'door',
      socket: 'socket_mess_hall_south_portal',
      at: Object.freeze([toLocalX(MID), 0, toLocalZ(MH_Z1)]),
    }),
    Object.freeze({
      id: 'counter_kitchen_serving',
      kind: 'counter',
      socket: 'socket_kitchen_serving_counter',
      at: Object.freeze([toLocalX(46), 1.0, toLocalZ(40)]),
    }),
    Object.freeze({
      id: 'station_roasting_hearth',
      kind: 'station',
      domain: 'cooking',
      socket: 'socket_roasting_hearth_station',
      at: Object.freeze([toLocalX(28), 0.4, toLocalZ(57)]),
    }),
    Object.freeze({
      id: 'storage_mess_larder',
      kind: 'storage',
      slots: 24,
      accepts: Object.freeze(['food', 'drink', 'grain', 'spice']),
      socket: 'socket_mess_larder_storage',
      at: Object.freeze([toLocalX(48), 3.7, toLocalZ(30)]),
    }),
    Object.freeze({
      id: 'control_cauldron_porch_sign',
      kind: 'control',
      node: CAULDRON_SIGN_KEY,
      socket: 'socket_cauldron_porch_sign',
      at: Object.freeze([toLocalX(MID), 2.5, toLocalZ(MH_Z1 + 8)]),
    }),
    Object.freeze({
      id: 'control_mess_cupola_vane',
      kind: 'control',
      node: CUPOLA_VANE_KEY,
      socket: 'socket_mess_cupola_vane',
      at: Object.freeze([toLocalX(MID), 10.4, toLocalZ(MID_Z)]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const P = spec.palette;

  const stoneDeep = P.stoneDeep;
  const stoneMid = P.stoneMid;
  const stoneLight = P.stoneLight;
  const plaster = P.plasterWarm;
  const oakDark = P.oakDark;
  const oakWarm = P.oakWarm;
  const oakPlank = P.oakPlank;
  const shutterRed = P.shutterRed;
  const roofTile = P.roofTile;
  const roofRidge = P.roofRidge;
  const iron = P.ironDark;
  const brass = P.brassGold;
  const hearthGlow = P.hearthGlow;
  const emberGlow = P.emberGlow;

  // =========================================================================
  // 1. ROUGH GREY-STONE PLINTH (y = 0) & HALF-TIMBERED MESS HALL WALLS
  // =========================================================================
  // Flush ground apron (bufMinY === 0)
  g.box(12, GRADE, 16, 136, GRADE, 108, stoneDeep, 'ashlar');
  g.box(MH_X0 + 2, GRADE, MH_Z0 + 2, MH_X1 - 2, GRADE, MH_Z1 - 2, oakPlank, 'timber');

  // 1F Rough Stone Lower Wall (y = 1..12) + Warm Plaster (y = 13..FLOOR2)
  g.box(MH_X0, 1, MH_Z0, MH_X1, 12, MH_Z0 + 2, stoneMid, 'ashlar');
  g.box(MH_X0, 1, MH_Z1 - 2, MH_X1, 12, MH_Z1, stoneMid, 'ashlar');
  g.box(MH_X0, 1, MH_Z0, MH_X0 + 2, 12, MH_Z1, stoneMid, 'ashlar');
  g.box(MH_X1 - 2, 1, MH_Z0, MH_X1, 12, MH_Z1, stoneMid, 'ashlar');

  g.box(MH_X0, 13, MH_Z0, MH_X1, EAVES, MH_Z0 + 2, plaster, 'plaster');
  g.box(MH_X0, 13, MH_Z1 - 2, MH_X1, EAVES, MH_Z1, plaster, 'plaster');
  g.box(MH_X0, 13, MH_Z0, MH_X0 + 2, EAVES, MH_Z1, plaster, 'plaster');
  g.box(MH_X1 - 2, 13, MH_Z0, MH_X1, EAVES, MH_Z1, plaster, 'plaster');

  // Stepped Stone Corner Buttresses & Half-Timber Dark-Oak Framing
  for (const [bx0, bx1] of [[MH_X0 - 2, MH_X0 + 2], [MH_X1 - 2, MH_X1 + 2]]) {
    for (const [bz0, bz1] of [[MH_Z0 - 2, MH_Z0 + 2], [MH_Z1 - 2, MH_Z1 + 2]]) {
      g.box(bx0, 1, bz0, bx1, 14, bz1, stoneLight, 'ashlar');
    }
  }
  for (const px of [MH_X0, 46, 102, MH_X1 - 2]) {
    g.box(px, 13, MH_Z0 - 1, px + 2, EAVES, MH_Z0 + 1, oakDark, 'timber');
    g.box(px, 13, MH_Z1 - 1, px + 2, EAVES, MH_Z1 + 1, oakDark, 'timber');
  }
  for (const pz of [MH_Z0, 44, 70, MH_Z1 - 2]) {
    g.box(MH_X0 - 1, 13, pz, MH_X0 + 1, EAVES, pz + 2, oakDark, 'timber');
    g.box(MH_X1 - 1, 13, pz, MH_X1 + 1, EAVES, pz + 2, oakDark, 'timber');
  }
  for (const by of [FLOOR2, EAVES - 2]) {
    g.box(MH_X0 - 1, by, MH_Z0 - 1, MH_X1 + 1, by + 2, MH_Z0 + 1, oakDark, 'timber');
    g.box(MH_X0 - 1, by, MH_Z1 - 1, MH_X1 + 1, by + 2, MH_Z1 + 1, oakDark, 'timber');
    g.box(MH_X0 - 1, by, MH_Z0 - 1, MH_X0 + 1, by + 2, MH_Z1 + 1, oakDark, 'timber');
    g.box(MH_X1 - 1, by, MH_Z0 - 1, MH_X1 + 1, by + 2, MH_Z1 + 1, oakDark, 'timber');
  }

  // =========================================================================
  // 2. SOUTH TIMBER PORCH & TRUE HOLLOWED PORTALS (ZERO GLASS)
  // =========================================================================
  const doorX0 = MID - Math.floor(DOOR_W / 2); // 62
  const doorX1 = MID + Math.floor(DOOR_W / 2); // 86

  // South Timber Porch Posts & Sloped Terracotta Canopy
  g.box(54, 1, MH_Z1 + 9, 57, DOOR_H + 3, MH_Z1 + 11, oakDark, 'timber');
  g.box(91, 1, MH_Z1 + 9, 94, DOOR_H + 3, MH_Z1 + 11, oakDark, 'timber');
  g.box(53, DOOR_H + 2, MH_Z1, 95, DOOR_H + 4, MH_Z1 + 12, oakDark, 'timber');
  for (let py = 0; py <= 6; py += 1) {
    const zEnd = MH_Z1 + 12 - py * 2;
    g.box(53, DOOR_H + 5 + py, MH_Z1, 95, DOOR_H + 6 + py, Math.max(MH_Z1, zEnd), roofTile, 'ashlar');
  }
  // True hollowed South Main Dining Portal & North Kitchen Service Door
  g.box(doorX0 - 2, 1, MH_Z1 - 2, doorX0 - 1, DOOR_H + 2, MH_Z1 + 1, oakDark, 'timber');
  g.box(doorX1 + 1, 1, MH_Z1 - 2, doorX1 + 2, DOOR_H + 2, MH_Z1 + 1, oakDark, 'timber');
  g.clearBox(doorX0, 1, MH_Z1 - 4, doorX1, DOOR_H, MH_Z1 + 12);

  g.box(MID - 12, 1, MH_Z0 - 1, MID - 11, 27, MH_Z0 + 2, oakDark, 'timber');
  g.box(MID + 11, 1, MH_Z0 - 1, MID + 12, 27, MH_Z0 + 2, oakDark, 'timber');
  g.box(MID - 12, 26, MH_Z0 - 1, MID + 12, 28, MH_Z0 + 2, oakDark, 'timber');
  g.clearBox(MID - 10, 1, MH_Z0 - 4, MID + 10, 25, MH_Z0 + 4);

  // Porch Tavern Sconce Lanterns (warm nocturnal glow)
  for (const lx of [55, 92]) {
    g.box(lx, 17, MH_Z1 + 11, lx, 21, MH_Z1 + 12, iron, 'metal');
    g.box(lx - 1, 18, MH_Z1 + 12, lx + 1, 20, MH_Z1 + 13, hearthGlow, 'emissive');
  }

  // =========================================================================
  // 3. FLOOR 2 LOFT SLAB & CONTINUOUS EAST OAK STAIRCASE (1F 0.0m -> 2F 3.2m)
  // =========================================================================
  g.box(MH_X0 + 1, FLOOR2 - 1, MH_Z0 + 1, MH_X1 - 1, FLOOR2, MH_Z1 - 1, oakPlank, 'timber');
  // Generous stairwell cutout in FLOOR2 slab above East stair
  g.clearBox(ST_X0, FLOOR2 - 1, ST_Z_START - 30, ST_X1, FLOOR2 + 1, ST_Z_START + 3);

  // 32 continuous solid-riser oak steps: z = 80 (y=1) -> z = 49 (y=32)
  for (let s = 0; s < 32; s += 1) {
    const sy = GRADE + 1 + s;
    const sz = ST_Z_START - s;
    g.box(ST_X0, GRADE + 1, sz, ST_X1, sy, sz, oakDark, 'timber');
    g.box(ST_X0, sy, sz, ST_X1, sy, sz, shadeColorHex(P.oakPlank, 0.96), 'timber');
  }
  // 2F stairwell guardrails solidly seated on uncut FLOOR2 slab
  g.box(ST_X0 - 2, FLOOR2 + 1, ST_Z_START - 31, ST_X0 - 1, FLOOR2 + 9, ST_Z_START + 3, oakDark, 'timber');
  g.box(ST_X0 - 2, FLOOR2 + 1, ST_Z_START + 4, ST_X1 + 1, FLOOR2 + 9, ST_Z_START + 5, oakDark, 'timber');

  // =========================================================================
  // 4. STEEP TERRACOTTA-BROWN TILE ROOF & LOUVERED RIDGE VENTILATION CUPOLA
  // =========================================================================
  const roofHalfZ = Math.floor((MH_Z1 - MH_Z0) / 2) + 4; // 40
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const ry = EAVES + Math.floor(((roofHalfZ - dz) * (RIDGE - EAVES)) / roofHalfZ);
    g.box(MH_X0 - 3, ry, MID_Z - dz, MH_X1 + 3, ry + 2, MID_Z - dz, roofTile, 'ashlar');
    g.box(MH_X0 - 3, ry, MID_Z + dz, MH_X1 + 3, ry + 2, MID_Z + dz, roofTile, 'ashlar');
    if (ry > EAVES + 1 && dz <= roofHalfZ - 4) {
      g.box(MH_X0, EAVES + 1, MID_Z - dz, MH_X0 + 2, ry, MID_Z - dz, plaster, 'plaster');
      g.box(MH_X0, EAVES + 1, MID_Z + dz, MH_X0 + 2, ry, MID_Z + dz, plaster, 'plaster');
      g.box(MH_X1 - 2, EAVES + 1, MID_Z - dz, MH_X1, ry, MID_Z - dz, plaster, 'plaster');
      g.box(MH_X1 - 2, EAVES + 1, MID_Z + dz, MH_X1, ry, MID_Z + dz, plaster, 'plaster');
    }
  }
  g.box(MH_X0 - 4, RIDGE + 1, MID_Z - 1, MH_X1 + 4, RIDGE + 3, MID_Z + 1, roofRidge, 'ashlar');

  // Louvered Ridge Ventilation Cupola (MID, MID_Z, y = RIDGE - 2 .. 103)
  g.box(MID - 5, RIDGE - 2, MID_Z - 5, MID + 5, RIDGE + 3, MID_Z + 5, oakDark, 'timber');
  g.box(MID - 3, RIDGE + 4, MID_Z - 3, MID + 3, RIDGE + 7, MID_Z + 3, hearthGlow, 'emissive');
  for (const [cx, cz] of [[MID - 4, MID_Z - 4], [MID + 4, MID_Z - 4], [MID - 4, MID_Z + 4], [MID + 4, MID_Z + 4]]) {
    g.box(cx, RIDGE + 4, cz, cx, RIDGE + 8, cz, oakDark, 'timber');
  }
  g.box(MID - 5, RIDGE + 8, MID_Z - 5, MID + 5, RIDGE + 10, MID_Z + 5, roofRidge, 'ashlar');
  g.box(MID, RIDGE + 10, MID_Z, MID, CUPOLA_TOP, MID_Z, iron, 'metal');

  // =========================================================================
  // 5. WEST MONUMENTAL ROASTING HEARTH (HOLLOW FLUE) & 1F / 2F FURNISHINGS
  // =========================================================================
  // West Stone Kitchen Roasting Hearth & Continuous Hollow Chimney Flue
  g.box(CHIM_X0, 1, CHIM_Z0, CHIM_X1, CHIM_TOP, CHIM_Z1, stoneDeep, 'ashlar');
  g.box(CHIM_X0 - 1, CHIM_TOP - 2, CHIM_Z0 - 1, CHIM_X1 + 1, CHIM_TOP, CHIM_Z1 + 1, stoneLight, 'ashlar');
  g.clearBox(CHIM_X0 + 3, 2, CHIM_Z0 + 2, CHIM_X1 + 2, 12, CHIM_Z1 - 2);
  g.box(CHIM_X0 + 4, 2, CHIM_Z0 + 3, CHIM_X1 - 1, 4, CHIM_Z1 - 3, emberGlow, 'emissive');
  g.clearBox(FLUE_X0, 8, FLUE_Z0, FLUE_X1, CHIM_TOP + 2, FLUE_Z1);

  // 1F Kitchen Serving Counter & Warm Lantern
  g.box(34, 1, 34, 58, 9, 42, oakWarm, 'timber');
  g.box(33, 10, 33, 59, 10, 43, oakDark, 'timber');
  g.box(45, 11, 37, 47, 14, 39, hearthGlow, 'emissive');

  // 1F Long Oak Banquet Dining Tables & Benches
  for (const tz of [56, 72]) {
    g.box(46, 1, tz, 96, 7, tz + 8, oakPlank, 'timber');
    g.box(48, 1, tz - 4, 94, 4, tz - 2, oakWarm, 'timber');
    g.box(48, 1, tz + 10, 94, 4, tz + 12, oakWarm, 'timber');
    g.box(70, 8, tz + 3, 72, 11, tz + 5, hearthGlow, 'emissive');
  }

  // 2F Banquet Mezzanine Tasting Table & Larder Storage Chest
  g.box(50, FLOOR2 + 1, 50, 86, FLOOR2 + 8, 62, oakPlank, 'timber');
  g.box(67, FLOOR2 + 9, 55, 69, FLOOR2 + 12, 57, hearthGlow, 'emissive');
  g.box(40, FLOOR2 + 1, 26, 56, FLOOR2 + 8, 34, oakDark, 'timber');
  g.box(40, FLOOR2 + 5, 26, 56, FLOOR2 + 6, 34, iron, 'metal');

  // =========================================================================
  // 6. TWO NAMED MOVABLE CHILD SUBMESHES (Solidly Anchored, Zero detached_cells)
  // =========================================================================
  // 6A. `cauldron_porch_sign`: Swaying Wrought-Iron Stew-Cauldron Signboard under Porch
  g.box(MID, DOOR_H - 1, MH_Z1 + 8, MID, DOOR_H + 2, MH_Z1 + 8, iron, CAULDRON_SIGN_KEY);
  g.box(MID - 2, DOOR_H - 5, MH_Z1 + 6, MID + 2, DOOR_H - 1, MH_Z1 + 10, iron, CAULDRON_SIGN_KEY);
  g.box(MID - 1, DOOR_H - 2, MH_Z1 + 7, MID + 1, DOOR_H - 1, MH_Z1 + 9, brass, CAULDRON_SIGN_KEY);

  // 6B. `mess_cupola_vane`: Rotating Culinary Weathervane on Ridge Cupola
  g.box(MID - 6, CUPOLA_TOP - 2, MID_Z, MID + 6, CUPOLA_TOP - 1, MID_Z, iron, CUPOLA_VANE_KEY);
  g.box(MID + 3, CUPOLA_TOP, MID_Z, MID + 6, CUPOLA_TOP + 1, MID_Z, brass, CUPOLA_VANE_KEY);

  // =========================================================================
  // 7. SHUTTERED WARM-AMBER TAVERN WINDOWS (`glassPanes` outside portals)
  // =========================================================================
  const glassPanes = [];
  const warmTavernGlass = 0xebd094;

  function carveWindowZ(wx0, wx1, wy0, wy1, wzWall, faceSign) {
    g.box(wx0 - 1, wy0 - 1, wzWall - 1, wx1 + 1, wy1 + 1, wzWall + 1, oakDark, 'timber');
    g.box(wx0 - 3, wy0, wzWall + faceSign, wx0 - 1, wy1, wzWall + faceSign, shutterRed, 'timber');
    g.box(wx1 + 1, wy0, wzWall + faceSign, wx1 + 3, wy1, wzWall + faceSign, shutterRed, 'timber');
    g.clearBox(wx0, wy0, wzWall - 2, wx1, wy1, wzWall + 2);
    const cx = (wx0 + wx1) * 0.5;
    const cy = (wy0 + wy1) * 0.5;
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(cx), toLocalY(cy), toLocalZ(wzWall)]),
      size: Object.freeze([+((wx1 - wx0 + 1) * VS).toFixed(3), +((wy1 - wy0 + 1) * VS).toFixed(3)]),
      rotation: Object.freeze([0, faceSign > 0 ? 0 : +Math.PI.toFixed(5), 0]),
      tint: warmTavernGlass,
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
      tint: warmTavernGlass,
      opacity: 0.42,
    }));
  }

  // 1F South flanking windows (clear of porch & portal)
  carveWindowZ(30, 40, 14, 24, MH_Z1 - 1, 1);
  carveWindowZ(108, 118, 14, 24, MH_Z1 - 1, 1);
  // 2F South & North windows
  carveWindowZ(30, 40, FLOOR2 + 10, FLOOR2 + 20, MH_Z1 - 1, 1);
  carveWindowZ(108, 118, FLOOR2 + 10, FLOOR2 + 20, MH_Z1 - 1, 1);
  carveWindowZ(66, 82, FLOOR2 + 10, FLOOR2 + 20, MH_Z1 - 1, 1);
  carveWindowZ(66, 82, FLOOR2 + 10, FLOOR2 + 20, MH_Z0 + 1, -1);
  // 2F East & North-West windows
  carveWindowX(MH_X1 - 1, 50, 64, FLOOR2 + 10, FLOOR2 + 20, 1);
  carveWindowZ(36, 48, FLOOR2 + 10, FLOOR2 + 20, MH_Z0 + 1, -1);

  // =========================================================================
  // 8. BRACKETED GUILD TAVERN BANNERS (`clothParts`, pin: 'top')
  // =========================================================================
  // South 2F solid piers at x = 52 & x = 96
  for (const bx of [52, 96]) {
    g.box(bx - 3, FLOOR2 + 24, MH_Z1 + 3, bx + 3, FLOOR2 + 25, MH_Z1 + 3, iron, 'metal');
    g.box(bx - 2, FLOOR2 + 24, MH_Z1, bx - 2, FLOOR2 + 25, MH_Z1 + 3, iron, 'metal');
    g.box(bx + 2, FLOOR2 + 24, MH_Z1, bx + 2, FLOOR2 + 25, MH_Z1 + 3, iron, 'metal');
  }
  // North 2F solid pier at x = 104 & East 2F solid pier at z = 76
  g.box(101, FLOOR2 + 24, MH_Z0 - 3, 107, FLOOR2 + 25, MH_Z0 - 3, iron, 'metal');
  g.box(102, FLOOR2 + 24, MH_Z0 - 3, 102, FLOOR2 + 25, MH_Z0, iron, 'metal');
  g.box(106, FLOOR2 + 24, MH_Z0 - 3, 106, FLOOR2 + 25, MH_Z0, iron, 'metal');

  g.box(MH_X1 + 3, FLOOR2 + 24, 72, MH_X1 + 3, FLOOR2 + 25, 80, iron, 'metal');
  g.box(MH_X1, FLOOR2 + 24, 73, MH_X1 + 3, FLOOR2 + 25, 73, iron, 'metal');
  g.box(MH_X1, FLOOR2 + 24, 79, MH_X1 + 3, FLOOR2 + 25, 79, iron, 'metal');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(52), toLocalY(FLOOR2 + 24), toLocalZ(MH_Z1 + 3)]),
      size: Object.freeze([0.70, 1.85]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.shutterRed,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(96), toLocalY(FLOOR2 + 24), toLocalZ(MH_Z1 + 3)]),
      size: Object.freeze([0.70, 1.85]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.brassGold,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.1,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(104), toLocalY(FLOOR2 + 24), toLocalZ(MH_Z0 - 3)]),
      size: Object.freeze([0.70, 1.85]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: P.bannerCream,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MH_X1 + 3), toLocalY(FLOOR2 + 24), toLocalZ(76)]),
      size: Object.freeze([0.70, 1.85]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.shutterRed,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.9,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.85,
    metalness: 0.15,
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
      if (buf && (buf.materialKey === CAULDRON_SIGN_KEY || buf.materialKey === CUPOLA_VANE_KEY)) {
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
