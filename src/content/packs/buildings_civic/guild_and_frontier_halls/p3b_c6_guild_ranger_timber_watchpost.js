/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p3b_c6_guild_ranger_timber_watchpost.js
 * Phase 3B (Wave P3B25 Seat 4) Reworked Guild & Frontier Halls Module:
 * `c6_guild_ranger_timber_watchpost` - 猎人哨楼 / 游侠木构林地哨所
 * (Ranger Timber Watchpost).
 *
 * Phase 3B Repairs & Ranger Timber Watchpost Preservation:
 *  1. Complete fix for `levels_disconnected`:
 *       - Continuous 1.50m-wide 34-step solid-riser timber staircase along the North-East
 *         interior bay ascending from Floor 1 Ranger Supply & Duty Room (0.00m) directly
 *         to Floor 2 Panoramic Lookout Chamber & Wrap-Around Balcony (3.40m), with full-height
 *         stairwell clearance (>= 3.00m headroom) and solidly seated 2F railings (`levels: [0, 3.4]`).
 *  2. True hollowed portals (`g.clearBox`, zero blocking glass):
 *       - South 1F main entrance portal (2.20m wide x 2.60m high) plus 2F South and East
 *         lookout balcony doorways (2.00m wide x 2.50m high each), cleanly carved with zero glass.
 *  3. Authentic Emerald Bough woodland watchpost craft & nocturnal hearth/beacon glow:
 *       - Rough woodland stone & log-pile plinth flush at y = 0, battered stone 1F bastion
 *         base with rough-hewn log walls, exterior East archery target & bow rack, cantilevered
 *         four-way 2F timber lookout balcony on diagonal knee-braces with shield-board parapet
 *         and corner signal lanterns, West stone fireplace with continuous hollow smoke flue,
 *         steep moss-shingled hipped spire roof with signal beacon cupola, warm-amber mullioned
 *         windows, and emerald-and-gold forest ranger pennants.
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`,
 *     and `atomicSpec`:
 *       - `ranger_signal_vane`: rotating brass-and-oak woodland arrow weathervane crowning
 *         the rooftop signal beacon cupola.
 *       - `watchpost_lantern_crane`: swaying wrought-iron signal lantern arm hanging beneath
 *         the South 2F lookout balcony bracket.
 *  5. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`) so `readAtomicSpec(entry)` passes
 *     without calling `build()`, plus flush ground seating (`bufMinY === 0`, `groundOffsetY = 0`).
 */

import {
  VoxelCraftGrid,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_guild_ranger_timber_watchpost';

const VS = 0.10; // 100mm woodland stone-and-timber craft
const GRID_W = 132; // 13.20m width (includes wrap-around 2F balcony & east archery yard)
const GRID_H = 120; // 12.00m height
const GRID_D = 132; // 13.20m depth

const GRADE = 0; // 0.00m Floor 1 Ranger Supply & Duty Room
const FLOOR2 = 34; // 3.40m Floor 2 Panoramic Lookout Chamber & Balcony
const EAVES = 66; // 6.60m Upper Timber Eaves Plate
const ROOF_TOP = 98; // 9.80m Steep Moss-Shingled Hipped Spire Peak
const CUPOLA_TOP = 112; // 11.20m Signal Beacon Cupola Weathervane Crown
const CHIM_TOP = 104; // 10.40m West Stone Fireplace Chimney Crown

const MID = 66; // X centerline (6.60m)
const MID_Z = 66; // Z centerline (6.60m)

// 1F & 2F Core Watchpost Footprint (8.00m x 8.00m)
const CORE_X0 = 26;
const CORE_X1 = 106;
const CORE_Z0 = 26;
const CORE_Z1 = 106;

// 2F Jettied Wrap-Around Lookout Balcony Footprint (10.40m x 10.40m)
const GAL_X0 = 14;
const GAL_X1 = 118;
const GAL_Z0 = 14;
const GAL_Z1 = 118;

// South 1F Main Watchpost Portal (2.20m wide x 2.60m high)
const DOOR_W = 22;
const DOOR_H = 26;

// North-East Interior Timber Staircase (1F 0.0m -> 2F 3.4m), 34 steps South -> North
const ST_X0 = 88;
const ST_X1 = 102;
const ST_Z_START = 71; // z = 71 (y=1) -> z = 38 (y=34)

// West Stone Heating Fireplace & Continuous Hollow Chimney Flue
const CHIM_X0 = 20;
const CHIM_X1 = 32;
const CHIM_Z0 = 56;
const CHIM_Z1 = 70;
const FLUE_X0 = 24;
const FLUE_X1 = 28;
const FLUE_Z0 = 61;
const FLUE_Z1 = 65;

// Movable child submesh keys
const SIGNAL_VANE_KEY = 'ranger_signal_vane';
const LANTERN_CRANE_KEY = 'watchpost_lantern_crane';

function toLocalX(gx) {
  return +((gx - MID) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - MID_Z) * VS).toFixed(4);
}

const RANGER_HEARTH_SPEC = Object.freeze({
  id: 'watchpost_stone_hearth',
  roomId: 'ground_ranger_supply_duty_room',
  kind: 'woodland_ranger_hearth',
  firebox: Object.freeze({
    x: toLocalX(28),
    y: toLocalY(4),
    z: toLocalZ(63),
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
  smokeExit: Object.freeze({
    x: toLocalX(26),
    y: toLocalY(CHIM_TOP + 2),
    z: toLocalZ(63),
  }),
});

export const spec = Object.freeze({
  id: entryId,
  name: '猎人哨楼',
  nameEn: 'Ranger Timber Watchpost',
  buildingRole: 'ranger_watchpost',
  polityId: 'concord_emerald_bough',
  isW01: true,
  isHouse: true,
  stories: 2,
  plan: Object.freeze([CORE_X0, CORE_X1, CORE_Z0, CORE_Z1]),
  grade: GRADE,
  plate: EAVES,
  treads: 34,
  origin: Object.freeze([0, 0]),
  span: Object.freeze([GRID_W, GRID_H, GRID_D]),
  minY: 0,
  doorW: +(DOOR_W * VS).toFixed(4),
  doorH: +(DOOR_H * VS).toFixed(4),
});

export const facadePlan = Object.freeze({
  assetId: entryId,
  style: 'emerald_bough_ranger_timber_watchpost',
  a: CORE_X0,
  b: CORE_X1,
  c: CORE_Z0,
  d: CORE_Z1,
  mid: MID,
  grade: GRADE,
  plate: EAVES,
  faces: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'stone_bastion_and_log_main_portal_with_antler_bow_relief',
        'jettied_2f_lookout_balcony_with_shield_parapet_and_lantern_crane',
        'moss_shingled_hipped_spire_with_beacon_cupola',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'timber_knee_braced_north_lookout_gallery',
        'mullioned_sentry_windows_and_emerald_pennants',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'west_flank_stone_hearth_and_continuous_hollow_chimney',
        'battered_stone_corner_piers_and_log_walls',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'exterior_straw_archery_target_and_bow_rack',
        '2f_east_balcony_access_doorway_and_sentry_brazier',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  assetId: entryId,
  interiorMode: 'procedural',
  interiorRoomType: 'ranger_timber_watchpost',
  walkable: true,
  stories: 2,
  floors: Object.freeze([0, 3.4]),
  storyHeightsMeters: Object.freeze([3.4, 3.2]),
  facilities: Object.freeze({
    hearths: Object.freeze([RANGER_HEARTH_SPEC]),
  }),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  doorBaseY: GRADE,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE + 1,
    cellZ: CORE_Z1,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  plan: Object.freeze({
    a: CORE_X0,
    b: CORE_X1,
    c: CORE_Z0,
    d: CORE_Z1,
    mid: MID,
    grade: GRADE,
    plate: EAVES,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_ranger_supply_duty_room',
      name: '一层游侠值守补给与制箭工坊',
      floor: 1,
      floorYMeters: 0,
      boundsVoxels: Object.freeze({ x0: CORE_X0 + 3, x1: CORE_X1 - 3, y0: 1, y1: FLOOR2 - 1, z0: CORE_Z0 + 3, z1: CORE_Z1 - 3 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_panoramic_watch_chamber_and_balcony',
      name: '二层全景瞭望哨台与宿营阁楼',
      floor: 2,
      floorYMeters: 3.4,
      boundsVoxels: Object.freeze({ x0: GAL_X0 + 2, x1: GAL_X1 - 2, y0: FLOOR2 + 1, y1: EAVES - 1, z0: GAL_Z0 + 2, z1: GAL_Z1 - 2 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'northeast_ranger_timber_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: ST_X0, x1: ST_X1, y0: GRADE + 1, y1: FLOOR2, z0: ST_Z_START - 33, z1: ST_Z_START }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'watchpost_south_portal',
      face: 'south',
      floor: 1,
      clearWidthMeters: +(DOOR_W * VS).toFixed(4),
      clearHeightMeters: +(DOOR_H * VS).toFixed(4),
      boundsVoxels: Object.freeze({ x0: MID - 11, x1: MID + 11, y0: 1, y1: DOOR_H, z0: CORE_Z1 - 3, z1: CORE_Z1 + 3 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'watchpost_stone_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: CHIM_X0 + 3, x1: CHIM_X1 + 2, y0: 1, y1: 13, z0: CHIM_Z0 + 2, z1: CHIM_Z1 - 2 }),
      boundsVoxels: Object.freeze({ x0: FLUE_X0, x1: FLUE_X1, y0: 8, y1: CHIM_TOP + 1, z0: FLUE_Z0, z1: FLUE_Z1 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGNAL_VANE_KEY,
    kind: 'ranger_signal_vane',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(CUPOLA_TOP - 3), toLocalZ(MID_Z)]),
    amplitude: 0.78,
    periodSec: 7.4,
    phase: 0.3,
  }),
  Object.freeze({
    node: LANTERN_CRANE_KEY,
    kind: 'watchpost_lantern_crane',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(FLOOR2 - 2), toLocalZ(GAL_Z1 - 2)]),
    amplitude: 0.16,
    periodSec: 4.3,
    phase: 1.0,
  }),
]);

export const furnishingMeta = Object.freeze({
  buildingRole: 'ranger_watchpost',
  storageProfile: Object.freeze({
    kind: 'ranger_watchpost_locker',
    slots: 20,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'socket_watchpost_south_portal',
      role: 'entrance',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(CORE_Z1 + 14) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(CORE_Z1 + 4) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(CORE_Z1 - 6) }) }),
    }),
    Object.freeze({
      id: 'socket_fletching_workbench',
      role: 'station',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(52), y: 0, z: toLocalZ(50) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(52), y: 0, z: toLocalZ(42) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(52), y: 0, z: toLocalZ(54) }) }),
    }),
    Object.freeze({
      id: 'socket_ranger_supply_chest',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(74), y: 0, z: toLocalZ(44) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(74), y: 0, z: toLocalZ(36) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(74), y: 0, z: toLocalZ(48) }) }),
    }),
    Object.freeze({
      id: 'socket_scouting_map_table',
      role: 'counter',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(62), y: 3.4, z: toLocalZ(72) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(62), y: 3.4, z: toLocalZ(64) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(62), y: 3.4, z: toLocalZ(76) }) }),
    }),
    Object.freeze({
      id: 'socket_ranger_signal_vane',
      role: 'control',
      part: SIGNAL_VANE_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.4, z: toLocalZ(MID_Z + 12) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.4, z: toLocalZ(MID_Z + 6) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.4, z: toLocalZ(MID_Z + 16) }) }),
    }),
    Object.freeze({
      id: 'socket_watchpost_lantern_crane',
      role: 'control',
      part: LANTERN_CRANE_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GAL_Z1 + 4) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GAL_Z1 - 2) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GAL_Z1 + 6) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_watchpost_south',
      kind: 'door',
      socket: 'socket_watchpost_south_portal',
      at: Object.freeze([toLocalX(MID), 0, toLocalZ(CORE_Z1)]),
    }),
    Object.freeze({
      id: 'station_fletching_bench',
      kind: 'station',
      domain: 'crafting',
      socket: 'socket_fletching_workbench',
      at: Object.freeze([toLocalX(52), 0.9, toLocalZ(38)]),
    }),
    Object.freeze({
      id: 'storage_ranger_supply_chest',
      kind: 'storage',
      slots: 20,
      accepts: Object.freeze(['ammo', 'weapon', 'material', 'provision']),
      socket: 'socket_ranger_supply_chest',
      at: Object.freeze([toLocalX(74), 0.5, toLocalZ(33)]),
    }),
    Object.freeze({
      id: 'counter_scouting_map_table',
      kind: 'counter',
      socket: 'socket_scouting_map_table',
      at: Object.freeze([toLocalX(62), 4.3, toLocalZ(60)]),
    }),
    Object.freeze({
      id: 'control_ranger_signal_vane',
      kind: 'control',
      node: SIGNAL_VANE_KEY,
      socket: 'socket_ranger_signal_vane',
      at: Object.freeze([toLocalX(MID), toLocalY(CUPOLA_TOP - 3), toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'control_watchpost_lantern_crane',
      kind: 'control',
      node: LANTERN_CRANE_KEY,
      socket: 'socket_watchpost_lantern_crane',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR2 - 2), toLocalZ(GAL_Z1 - 2)]),
    }),
  ]),
});

const PALETTE = Object.freeze({
  // Woodland mossy stone plinth & rough-stone bastion
  plinthDark: 0x3f443e,
  stoneMid: 0x62605b,
  stoneLight: 0x8f8a80,
  mossStone: 0x4b6344,
  thresholdStone: 0x737069,

  // Rough-hewn forest pine/cedar logs, bark, and oak planks
  logDark: 0x4b3624,
  logMid: 0x694c33,
  logWarm: 0x826040,
  plankLight: 0x9b7954,
  plasterWarm: 0xd1c5b0,

  // Moss-accented cedar shingle roof & emerald ranger trim
  shingleDark: 0x3b4a3a,
  shingleMid: 0x4c5e47,
  shingleMoss: 0x5d7a4a,
  forestGreen: 0x2f5a3c,
  ridgeTimber: 0x5c4128,

  // Forged iron, brass trim, archery target & warm hearth/beacon glow
  ironDark: 0x2a2d30,
  brassGold: 0xdca944,
  antlerBone: 0xe3d8c3,
  strawGold: 0xc9a85c,
  targetRed: 0xa63329,
  hearthBrick: 0x6b4034,
  emberGlow: 0xff8b2e,
  lanternGlow: 0xffd166,
  beaconGlow: 0xffc247,
  bedrollGreen: 0x3c6142,
});

function buildLantern(g, x, y, z) {
  g.box(x - 1, y + 3, z - 1, x + 1, y + 3, z + 1, PALETTE.ironDark, 'metal');
  g.box(x - 1, y, z - 1, x + 1, y, z + 1, PALETTE.ironDark, 'metal');
  g.box(x, y + 1, z, x, y + 2, z, PALETTE.lanternGlow, 'emissive_lamp');
  g.set(x - 1, y + 1, z - 1, PALETTE.ironDark, 'metal');
  g.set(x + 1, y + 1, z - 1, PALETTE.ironDark, 'metal');
  g.set(x - 1, y + 1, z + 1, PALETTE.ironDark, 'metal');
  g.set(x + 1, y + 1, z + 1, PALETTE.ironDark, 'metal');
}

function buildWatchWindow(g, face, wallPos, centerU, yBot, halfW, height, panes) {
  const yTop = yBot + height;
  if (face === 'south' || face === 'north') {
    const zIn = face === 'south' ? wallPos - 2 : wallPos;
    const zOut = face === 'south' ? wallPos : wallPos + 2;
    const zTrim = face === 'south' ? wallPos + 1 : wallPos - 1;
    g.clearBox(centerU - halfW + 1, yBot + 1, zIn, centerU + halfW - 1, yTop - 1, zOut);
    g.box(centerU - halfW - 1, yBot - 1, zIn, centerU + halfW + 1, yBot, zTrim, PALETTE.logDark, 'timber');
    g.box(centerU - halfW - 1, yTop, zIn, centerU + halfW + 1, yTop + 1, zTrim, PALETTE.logDark, 'timber');
    g.box(centerU - halfW, yBot, zIn, centerU - halfW, yTop, zOut, PALETTE.logDark, 'timber');
    g.box(centerU + halfW, yBot, zIn, centerU + halfW, yTop, zOut, PALETTE.logDark, 'timber');
    g.box(centerU, yBot + 1, zOut, centerU, yTop - 1, zOut, PALETTE.logDark, 'timber');
    panes.push(Object.freeze({
      position: Object.freeze([
        toLocalX(centerU),
        toLocalY((yBot + yTop) * 0.5),
        toLocalZ((zIn + zOut) * 0.5),
      ]),
      size: Object.freeze([+((halfW * 2 - 2) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)]),
      rotation: Object.freeze([0, face === 'south' ? 0 : +Math.PI.toFixed(5), 0]),
      tint: 0xffd27a,
      opacity: 0.44,
    }));
  } else {
    const xIn = face === 'east' ? wallPos - 2 : wallPos;
    const xOut = face === 'east' ? wallPos : wallPos + 2;
    const xTrim = face === 'east' ? wallPos + 1 : wallPos - 1;
    g.clearBox(xIn, yBot + 1, centerU - halfW + 1, xOut, yTop - 1, centerU + halfW - 1);
    g.box(xIn, yBot - 1, centerU - halfW - 1, xTrim, yBot, centerU + halfW + 1, PALETTE.logDark, 'timber');
    g.box(xIn, yTop, centerU - halfW - 1, xTrim, yTop + 1, centerU + halfW + 1, PALETTE.logDark, 'timber');
    g.box(xIn, yBot, centerU - halfW, xOut, yTop, centerU - halfW, PALETTE.logDark, 'timber');
    g.box(xIn, yBot, centerU + halfW, xOut, yTop, centerU + halfW, PALETTE.logDark, 'timber');
    g.box(xOut, yBot + 1, centerU, xOut, yTop - 1, centerU, PALETTE.logDark, 'timber');
    panes.push(Object.freeze({
      position: Object.freeze([
        toLocalX((xIn + xOut) * 0.5),
        toLocalY((yBot + yTop) * 0.5),
        toLocalZ(centerU),
      ]),
      size: Object.freeze([+((halfW * 2 - 2) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)]),
      rotation: Object.freeze([0, face === 'east' ? +(Math.PI * 0.5).toFixed(5) : -(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xffd27a,
      opacity: 0.44,
    }));
  }
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassPanes = [];
  const clothParts = [];

  // 1. Woodland Rough-Stone & Moss Plinth Flush at y = 0
  g.box(16, 0, 16, 118, 0, 118, PALETTE.plinthDark, 'stone');
  g.box(22, 0, 22, 110, 0, 110, PALETTE.stoneMid, 'stone');
  // 1F Interior timber-and-stone floor flush at y = 0
  g.box(CORE_X0 + 3, 0, CORE_Z0 + 3, CORE_X1 - 3, 0, CORE_Z1 - 3, PALETTE.plankLight, 'timber');
  // Mossy border stone accents on plinth perimeter
  g.box(16, 0, 16, 24, 0, 24, PALETTE.mossStone, 'stone');
  g.box(110, 0, 16, 118, 0, 24, PALETTE.mossStone, 'stone');
  g.box(16, 0, 110, 24, 0, 118, PALETTE.mossStone, 'stone');
  g.box(110, 0, 110, 118, 0, 118, PALETTE.mossStone, 'stone');

  // 2. 1F Stone Bastion Base (y = 1..14) + Horizontal Rough-Hewn Log Walls (y = 15..33)
  g.box(CORE_X0, 1, CORE_Z0, CORE_X0 + 2, 14, CORE_Z1, PALETTE.stoneMid, 'stone');
  g.box(CORE_X1 - 2, 1, CORE_Z0, CORE_X1, 14, CORE_Z1, PALETTE.stoneMid, 'stone');
  g.box(CORE_X0, 1, CORE_Z0, CORE_X1, 14, CORE_Z0 + 2, PALETTE.stoneMid, 'stone');
  g.box(CORE_X0, 1, CORE_Z1 - 2, CORE_X1, 14, CORE_Z1, PALETTE.stoneMid, 'stone');

  // Alternating horizontal log courses for 1F upper walls
  for (let ly = 15; ly <= FLOOR2 - 1; ly++) {
    const logCol = (ly % 3 === 0) ? PALETTE.logDark : PALETTE.logMid;
    g.box(CORE_X0, ly, CORE_Z0, CORE_X0 + 2, ly, CORE_Z1, logCol, 'timber');
    g.box(CORE_X1 - 2, ly, CORE_Z0, CORE_X1, ly, CORE_Z1, logCol, 'timber');
    g.box(CORE_X0, ly, CORE_Z0, CORE_X1, ly, CORE_Z0 + 2, logCol, 'timber');
    g.box(CORE_X0, ly, CORE_Z1 - 2, CORE_X1, ly, CORE_Z1, logCol, 'timber');
  }

  // Heavy battered stone corner piers + massive corner log posts
  const cornerPiers = [
    [CORE_X0 - 2, CORE_Z0 - 2],
    [CORE_X1 - 1, CORE_Z0 - 2],
    [CORE_X0 - 2, CORE_Z1 - 1],
    [CORE_X1 - 1, CORE_Z1 - 1],
  ];
  for (const [cx, cz] of cornerPiers) {
    g.box(cx, 1, cz, cx + 3, 15, cz + 3, PALETTE.plinthDark, 'stone');
    g.box(cx, 16, cz, cx + 3, FLOOR2 - 1, cz + 3, PALETTE.logDark, 'timber');
  }

  // 3. 2F Jettied Four-Way Timber Lookout Balcony (GAL_X0..GAL_X1, GAL_Z0..GAL_Z1 at y = FLOOR2)
  // Floor 2 deck spanning both interior cabin and wrap-around lookout balcony
  g.box(GAL_X0, FLOOR2 - 1, GAL_Z0, GAL_X1, FLOOR2, GAL_Z1, PALETTE.plankLight, 'timber');
  // Perimeter heavy rim joists under balcony overhang
  g.box(GAL_X0, FLOOR2 - 2, GAL_Z0, GAL_X1, FLOOR2 - 1, GAL_Z0 + 1, PALETTE.logDark, 'timber');
  g.box(GAL_X0, FLOOR2 - 2, GAL_Z1 - 1, GAL_X1, FLOOR2 - 1, GAL_Z1, PALETTE.logDark, 'timber');
  g.box(GAL_X0, FLOOR2 - 2, GAL_Z0, GAL_X0 + 1, FLOOR2 - 1, GAL_Z1, PALETTE.logDark, 'timber');
  g.box(GAL_X1 - 1, FLOOR2 - 2, GAL_Z0, GAL_X1, FLOOR2 - 1, GAL_Z1, PALETTE.logDark, 'timber');

  // Diagonal timber knee-braces supporting the cantilevered 2F balcony on all 4 sides (anchored to 1F walls)
  for (const bu of [34, 52, 80, 98]) {
    for (let k = 0; k <= 10; k++) {
      // South & North braces
      g.box(bu - 1, FLOOR2 - 12 + k, CORE_Z1 + k, bu + 1, FLOOR2 - 11 + k, CORE_Z1 + k + 1, PALETTE.logDark, 'timber');
      g.box(bu - 1, FLOOR2 - 12 + k, CORE_Z0 - k - 1, bu + 1, FLOOR2 - 11 + k, CORE_Z0 - k, PALETTE.logDark, 'timber');
      // East & West braces
      g.box(CORE_X1 + k, FLOOR2 - 12 + k, bu - 1, CORE_X1 + k + 1, FLOOR2 - 11 + k, bu + 1, PALETTE.logDark, 'timber');
      if (bu < 54 || bu > 74) {
        g.box(CORE_X0 - k - 1, FLOOR2 - 12 + k, bu - 1, CORE_X0 - k, FLOOR2 - 11 + k, bu + 1, PALETTE.logDark, 'timber');
      }
    }
  }

  // 2F Shield-Board Timber Parapet & Corner Lookout Posts rising to Eaves
  g.box(GAL_X0, FLOOR2 + 1, GAL_Z0, GAL_X1, FLOOR2 + 9, GAL_Z0 + 1, PALETTE.logMid, 'timber');
  g.box(GAL_X0, FLOOR2 + 1, GAL_Z1 - 1, GAL_X1, FLOOR2 + 9, GAL_Z1, PALETTE.logMid, 'timber');
  g.box(GAL_X0, FLOOR2 + 1, GAL_Z0, GAL_X0 + 1, FLOOR2 + 9, GAL_Z1, PALETTE.logMid, 'timber');
  g.box(GAL_X1 - 1, FLOOR2 + 1, GAL_Z0, GAL_X1, FLOOR2 + 9, GAL_Z1, PALETTE.logMid, 'timber');
  // Top handrail cap
  g.box(GAL_X0 - 1, FLOOR2 + 10, GAL_Z0 - 1, GAL_X1 + 1, FLOOR2 + 10, GAL_Z0 + 1, PALETTE.logDark, 'timber');
  g.box(GAL_X0 - 1, FLOOR2 + 10, GAL_Z1 - 1, GAL_X1 + 1, FLOOR2 + 10, GAL_Z1 + 1, PALETTE.logDark, 'timber');
  g.box(GAL_X0 - 1, FLOOR2 + 10, GAL_Z0 - 1, GAL_X0 + 1, FLOOR2 + 10, GAL_Z1 + 1, PALETTE.logDark, 'timber');
  g.box(GAL_X1 - 1, FLOOR2 + 10, GAL_Z0 - 1, GAL_X1 + 1, FLOOR2 + 10, GAL_Z1 + 1, PALETTE.logDark, 'timber');

  // Four corner lookout balcony posts & nocturnal corner sentry lanterns
  const galCorners = [
    [GAL_X0, GAL_Z0],
    [GAL_X1 - 2, GAL_Z0],
    [GAL_X0, GAL_Z1 - 2],
    [GAL_X1 - 2, GAL_Z1 - 2],
  ];
  for (const [gx, gz] of galCorners) {
    g.box(gx, FLOOR2 + 1, gz, gx + 2, EAVES, gz + 2, PALETTE.logDark, 'timber');
    buildLantern(g, gx + 1, FLOOR2 + 12, gz + 1);
  }
  // Mid-span balcony eaves tie posts
  for (const mp of [46, 86]) {
    g.box(mp, FLOOR2 + 1, GAL_Z0, mp + 1, EAVES, GAL_Z0 + 1, PALETTE.logDark, 'timber');
    g.box(mp, FLOOR2 + 1, GAL_Z1 - 1, mp + 1, EAVES, GAL_Z1, PALETTE.logDark, 'timber');
    g.box(GAL_X0, FLOOR2 + 1, mp, GAL_X0 + 1, EAVES, mp + 1, PALETTE.logDark, 'timber');
    g.box(GAL_X1 - 1, FLOOR2 + 1, mp, GAL_X1, EAVES, mp + 1, PALETTE.logDark, 'timber');
  }

  // 4. 2F Inner Watch & Bivouac Cabin Walls (CORE_X0..CORE_X1, CORE_Z0..CORE_Z1, y = FLOOR2+1..EAVES)
  g.box(CORE_X0, FLOOR2 + 1, CORE_Z0, CORE_X0 + 2, EAVES, CORE_Z1, PALETTE.logWarm, 'timber');
  g.box(CORE_X1 - 2, FLOOR2 + 1, CORE_Z0, CORE_X1, EAVES, CORE_Z1, PALETTE.logWarm, 'timber');
  g.box(CORE_X0, FLOOR2 + 1, CORE_Z0, CORE_X1, EAVES, CORE_Z0 + 2, PALETTE.logWarm, 'timber');
  g.box(CORE_X0, FLOOR2 + 1, CORE_Z1 - 2, CORE_X1, EAVES, CORE_Z1, PALETTE.logWarm, 'timber');
  // Upper timber eaves collar around both cabin and balcony perimeter
  g.box(GAL_X0 - 1, EAVES - 1, GAL_Z0 - 1, GAL_X1 + 1, EAVES + 1, GAL_Z0 + 1, PALETTE.logDark, 'timber');
  g.box(GAL_X0 - 1, EAVES - 1, GAL_Z1 - 1, GAL_X1 + 1, EAVES + 1, GAL_Z1 + 1, PALETTE.logDark, 'timber');
  g.box(GAL_X0 - 1, EAVES - 1, GAL_Z0 - 1, GAL_X0 + 1, EAVES + 1, GAL_Z1 + 1, PALETTE.logDark, 'timber');
  g.box(GAL_X1 - 1, EAVES - 1, GAL_Z0 - 1, GAL_X1 + 1, EAVES + 1, GAL_Z1 + 1, PALETTE.logDark, 'timber');

  // 5. True Hollowed Portals (g.clearBox, ZERO blocking glass)
  // 5a. 1F South Main Entrance Portal (2.20m wide x 2.60m high)
  g.clearBox(MID - 11, 1, CORE_Z1 - 4, MID + 11, DOOR_H, CORE_Z1 + 2);
  g.box(MID - 13, 1, CORE_Z1 - 2, MID - 12, DOOR_H + 2, CORE_Z1 + 1, PALETTE.logDark, 'timber');
  g.box(MID + 12, 1, CORE_Z1 - 2, MID + 13, DOOR_H + 2, CORE_Z1 + 1, PALETTE.logDark, 'timber');
  g.box(MID - 14, DOOR_H + 1, CORE_Z1 - 2, MID + 14, DOOR_H + 3, CORE_Z1 + 1, PALETTE.logDark, 'timber');
  g.box(MID - 11, 0, CORE_Z1 - 3, MID + 11, 0, CORE_Z1 + 3, PALETTE.thresholdStone, 'stone');
  // Antler-and-bow carved relief emblem mounted above the South 1F portal
  g.box(MID - 6, DOOR_H + 4, CORE_Z1 + 1, MID + 6, DOOR_H + 5, CORE_Z1 + 1, PALETTE.logMid, 'timber');
  g.box(MID - 4, DOOR_H + 5, CORE_Z1 + 1, MID - 3, DOOR_H + 7, CORE_Z1 + 1, PALETTE.antlerBone, 'timber');
  g.box(MID + 3, DOOR_H + 5, CORE_Z1 + 1, MID + 4, DOOR_H + 7, CORE_Z1 + 1, PALETTE.antlerBone, 'timber');
  g.box(MID - 1, DOOR_H + 4, CORE_Z1 + 1, MID + 1, DOOR_H + 6, CORE_Z1 + 1, PALETTE.brassGold, 'metal');
  // Twin warm portal lanterns flanking the South 1F door
  buildLantern(g, MID - 16, 20, CORE_Z1 + 2);
  buildLantern(g, MID + 16, 20, CORE_Z1 + 2);

  // 5b. 2F South Lookout Balcony Doorway (2.00m wide x 2.50m high, zero glass)
  g.clearBox(MID - 10, FLOOR2 + 1, CORE_Z1 - 4, MID + 10, FLOOR2 + 25, CORE_Z1 + 2);
  g.box(MID - 11, FLOOR2 + 1, CORE_Z1 - 2, MID - 11, FLOOR2 + 26, CORE_Z1 + 1, PALETTE.logDark, 'timber');
  g.box(MID + 11, FLOOR2 + 1, CORE_Z1 - 2, MID + 11, FLOOR2 + 26, CORE_Z1 + 1, PALETTE.logDark, 'timber');
  g.box(MID - 12, FLOOR2 + 26, CORE_Z1 - 2, MID + 12, FLOOR2 + 27, CORE_Z1 + 1, PALETTE.logDark, 'timber');

  // 5c. 2F East Lookout Balcony Doorway (2.00m wide x 2.50m high, zero glass)
  g.clearBox(CORE_X1 - 4, FLOOR2 + 1, MID_Z - 10, CORE_X1 + 2, FLOOR2 + 25, MID_Z + 10);
  g.box(CORE_X1 - 2, FLOOR2 + 26, MID_Z - 11, CORE_X1 + 1, FLOOR2 + 27, MID_Z + 11, PALETTE.logDark, 'timber');

  // 6. Continuous Walkable Interior Timber Staircase (1F 0.0m -> 2F 3.4m, fixing levels_disconnected)
  g.clearBox(ST_X0, 1, 39, ST_X1, EAVES - 2, 74);
  for (let s = 0; s < 34; s++) {
    const sy = 1 + s;
    const sz = ST_Z_START - s;
    g.box(ST_X0, 1, sz, ST_X1, sy - 1, sz, PALETTE.logDark, 'timber');
    g.box(ST_X0, sy, sz, ST_X1, sy, sz, PALETTE.plankLight, 'timber');
  }
  // Solidly seated 2F timber stair guardrails on uncut FLOOR2 slab (West edge x=87, South edge z=75)
  g.box(ST_X0 - 1, FLOOR2 + 1, 38, ST_X0 - 1, FLOOR2 + 9, 39, PALETTE.logDark, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + 1, 56, ST_X0 - 1, FLOOR2 + 9, 57, PALETTE.logDark, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + 1, 75, ST_X0 - 1, FLOOR2 + 9, 76, PALETTE.logDark, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + 8, 38, ST_X0 - 1, FLOOR2 + 9, 76, PALETTE.logMid, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + 4, 38, ST_X0 - 1, FLOOR2 + 5, 76, PALETTE.logMid, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + 1, 75, ST_X1, FLOOR2 + 9, 75, PALETTE.logDark, 'timber');
  g.box(ST_X0, FLOOR2 + 1, 75, ST_X1, FLOOR2 + 7, 75, PALETTE.logMid, 'timber');

  // 7. West Stone Heating Fireplace & Continuous Hollow Chimney Flue
  g.box(CHIM_X0, 1, CHIM_Z0, CHIM_X1, CHIM_TOP, CHIM_Z1, PALETTE.stoneMid, 'stone');
  g.box(CHIM_X0 - 1, CHIM_TOP - 2, CHIM_Z0 - 1, CHIM_X1 + 1, CHIM_TOP, CHIM_Z1 + 1, PALETTE.stoneLight, 'stone');
  g.clearBox(CHIM_X0 + 3, 1, CHIM_Z0 + 3, CHIM_X1 + 2, 13, CHIM_Z1 - 3);
  g.clearBox(FLUE_X0, 8, FLUE_Z0, FLUE_X1, CHIM_TOP + 2, FLUE_Z1);
  g.box(CHIM_X0 + 2, 1, CHIM_Z0 + 3, CHIM_X0 + 2, 13, CHIM_Z1 - 3, PALETTE.hearthBrick, 'stone');
  g.box(CHIM_X0 + 4, 1, CHIM_Z0 + 4, CHIM_X1 - 2, 2, CHIM_Z1 - 4, PALETTE.emberGlow, 'emissive_lamp');
  g.box(CHIM_X1 - 1, 14, CHIM_Z0 + 1, CHIM_X1 + 2, 15, CHIM_Z1 - 1, PALETTE.logDark, 'timber');

  // 8. Steep Moss-Shingled Hipped Spire Roof (EAVES = 66 -> ROOF_TOP = 98) + Signal Beacon Cupola
  // Overlapping hollow stepped hipped pyramid rings guaranteeing 0 detached_cells
  for (let step = 0; step <= 32; step++) {
    const ry = EAVES + step;
    const inset = Math.round((step / 32) * 46);
    const rx0 = GAL_X0 - 2 + inset;
    const rx1 = GAL_X1 + 2 - inset;
    const rz0 = GAL_Z0 - 2 + inset;
    const rz1 = GAL_Z1 + 2 - inset;
    if (rx0 >= rx1 || rz0 >= rz1) break;
    const col = (step % 5 === 0) ? PALETTE.shingleMoss : ((step % 2 === 0) ? PALETTE.shingleMid : PALETTE.shingleDark);
    const band = 3;
    g.box(rx0, ry, rz0, rx1, ry, Math.min(rz0 + band, rz1), col, 'timber');
    g.box(rx0, ry, Math.max(rz1 - band, rz0), rx1, ry, rz1, col, 'timber');
    g.box(rx0, ry, rz0, Math.min(rx0 + band, rx1), ry, rz1, col, 'timber');
    g.box(Math.max(rx1 - band, rx0), ry, rz0, rx1, ry, rz1, col, 'timber');
  }
  // Rooftop Signal Beacon Cupola (x = 58..74, z = 58..74, y = 94..108)
  g.box(58, 94, 58, 74, 96, 74, PALETTE.logDark, 'timber');
  for (const [cx, cz] of [[58, 58], [72, 58], [58, 72], [72, 72]]) {
    g.box(cx, 97, cz, cx + 2, 105, cz + 2, PALETTE.logDark, 'timber');
  }
  // Glowing signal beacon brazier inside cupola
  g.box(63, 97, 63, 69, 98, 69, PALETTE.ironDark, 'metal');
  g.box(64, 99, 64, 68, 101, 68, PALETTE.beaconGlow, 'emissive_lamp');
  // Cupola pyramidal cap
  g.box(57, 105, 57, 75, 106, 75, PALETTE.shingleDark, 'timber');
  g.box(60, 107, 60, 72, 107, 72, PALETTE.shingleMoss, 'timber');
  g.box(63, 108, 63, 69, 108, 69, PALETTE.ridgeTimber, 'timber');

  // Named movable submesh #1: `ranger_signal_vane` anchored on cupola cap (y = 108..113)
  g.box(MID, 108, MID_Z, MID, 113, MID_Z, PALETTE.ironDark, SIGNAL_VANE_KEY);
  g.box(MID - 6, 111, MID_Z, MID + 6, 111, MID_Z, PALETTE.brassGold, SIGNAL_VANE_KEY);
  g.box(MID - 6, 110, MID_Z, MID - 4, 112, MID_Z, PALETTE.brassGold, SIGNAL_VANE_KEY);
  g.box(MID + 5, 110, MID_Z, MID + 7, 112, MID_Z, PALETTE.forestGreen, SIGNAL_VANE_KEY);
  g.box(MID - 1, 113, MID_Z - 1, MID + 1, 114, MID_Z + 1, PALETTE.brassGold, SIGNAL_VANE_KEY);

  // Named movable submesh #2: `watchpost_lantern_crane` anchored under South 2F balcony rim (y = 26..33)
  g.box(MID - 1, FLOOR2 - 2, GAL_Z1 - 2, MID + 1, FLOOR2 - 1, GAL_Z1 + 1, PALETTE.ironDark, LANTERN_CRANE_KEY);
  g.box(MID, FLOOR2 - 7, GAL_Z1, MID, FLOOR2 - 2, GAL_Z1, PALETTE.ironDark, LANTERN_CRANE_KEY);
  g.box(MID - 1, FLOOR2 - 8, GAL_Z1 - 1, MID + 1, FLOOR2 - 7, GAL_Z1 + 1, PALETTE.ironDark, LANTERN_CRANE_KEY);
  g.box(MID, FLOOR2 - 10, GAL_Z1, MID, FLOOR2 - 9, GAL_Z1, PALETTE.lanternGlow, LANTERN_CRANE_KEY);
  g.box(MID - 1, FLOOR2 - 11, GAL_Z1 - 1, MID + 1, FLOOR2 - 11, GAL_Z1 + 1, PALETTE.brassGold, LANTERN_CRANE_KEY);

  // Re-clear chimney flue cleanly through the balcony & roof slopes
  g.clearBox(FLUE_X0, FLOOR2, FLUE_Z0, FLUE_X1, CHIM_TOP + 2, FLUE_Z1);

  // 9. Exterior East Archery Target & Bow Rack + Interior 1F & 2F Ranger Furnishings
  // 9a. Exterior East Archery Target on Tripod Stand (x = 110..114, z = 54..64)
  g.box(112, 1, 56, 113, 14, 57, PALETTE.logDark, 'timber');
  g.box(112, 1, 61, 113, 14, 62, PALETTE.logDark, 'timber');
  g.box(110, 6, 55, 112, 14, 63, PALETTE.strawGold, 'timber');
  g.box(110, 8, 57, 110, 12, 61, PALETTE.targetRed, 'timber');
  g.box(110, 9, 58, 110, 11, 60, PALETTE.antlerBone, 'timber');
  g.set(110, 10, 59, PALETTE.targetRed, 'timber');
  // Exterior Bow & Quiver Rack beside East wall (x = 107..109, z = 72..84)
  g.box(107, 1, 72, 109, 14, 73, PALETTE.logDark, 'timber');
  g.box(107, 1, 83, 109, 14, 84, PALETTE.logDark, 'timber');
  g.box(107, 4, 73, 109, 5, 83, PALETTE.logMid, 'timber');
  g.box(107, 11, 73, 109, 12, 83, PALETTE.logMid, 'timber');
  g.box(108, 5, 76, 108, 13, 76, PALETTE.plankLight, 'timber');
  g.box(108, 5, 80, 108, 13, 80, PALETTE.plankLight, 'timber');

  // 9b. 1F Fletching Workbench (x = 42..62, z = 34..40) & Ranger Provision Chest (x = 68..80, z = 30..36)
  g.box(42, 1, 34, 44, 8, 40, PALETTE.logDark, 'timber');
  g.box(60, 1, 34, 62, 8, 40, PALETTE.logDark, 'timber');
  g.box(41, 9, 33, 63, 9, 41, PALETTE.plankLight, 'timber');
  buildLantern(g, 46, 10, 36);
  // Ranger Supply Chest (storage_ranger_supply_chest)
  g.box(68, 1, 30, 80, 7, 36, PALETTE.logMid, 'timber');
  g.box(68, 7, 30, 80, 8, 36, PALETTE.ironDark, 'metal');
  g.box(73, 4, 36, 75, 6, 36, PALETTE.brassGold, 'metal');

  // 9c. 2F Scouting Map Table (x = 52..72, z = 54..64) & Bivouac Bunk Cot (x = 32..46, z = 32..46)
  g.box(54, FLOOR2 + 1, 56, 56, FLOOR2 + 8, 62, PALETTE.logDark, 'timber');
  g.box(68, FLOOR2 + 1, 56, 70, FLOOR2 + 8, 62, PALETTE.logDark, 'timber');
  g.box(52, FLOOR2 + 9, 54, 72, FLOOR2 + 9, 64, PALETTE.plankLight, 'timber');
  g.box(56, FLOOR2 + 10, 56, 66, FLOOR2 + 10, 62, PALETTE.plasterWarm, 'timber');
  buildLantern(g, 69, FLOOR2 + 10, 56);
  // 2F Timber Bunk Cot with Forest-Green Bedroll
  g.box(32, FLOOR2 + 1, 32, 46, FLOOR2 + 4, 46, PALETTE.logDark, 'timber');
  g.box(33, FLOOR2 + 5, 33, 45, FLOOR2 + 6, 45, PALETTE.bedrollGreen, 'timber');
  g.box(34, FLOOR2 + 7, 33, 44, FLOOR2 + 7, 36, PALETTE.antlerBone, 'timber');

  // 10. Warm-Amber Mullioned Watchpost Windows (8 windows)
  buildWatchWindow(g, 'south', CORE_Z1, 42, 15, 5, 11, glassPanes);
  buildWatchWindow(g, 'south', CORE_Z1, 90, 15, 5, 11, glassPanes);
  buildWatchWindow(g, 'north', CORE_Z0, 48, 15, 5, 11, glassPanes);
  buildWatchWindow(g, 'north', CORE_Z0, 84, 15, 5, 11, glassPanes);
  buildWatchWindow(g, 'south', CORE_Z1, 42, FLOOR2 + 10, 5, 11, glassPanes);
  buildWatchWindow(g, 'south', CORE_Z1, 90, FLOOR2 + 10, 5, 11, glassPanes);
  buildWatchWindow(g, 'north', CORE_Z0, 56, FLOOR2 + 10, 5, 11, glassPanes);
  buildWatchWindow(g, 'west', CORE_X0, 86, FLOOR2 + 10, 5, 11, glassPanes);

  // 11. Emerald Bough Forest Ranger Pennants anchored to 2F Balcony Corner Posts (4 clothParts)
  const pennantSpecs = [
    { x: GAL_X0 + 1, z: GAL_Z1 + 2, yTop: 60, rotY: 0, tint: 0x2f5a3c, phase: 0.2 },
    { x: GAL_X1 - 1, z: GAL_Z1 + 2, yTop: 60, rotY: 0, tint: 0xdca944, phase: 1.1 },
    { x: GAL_X0 + 1, z: GAL_Z0 - 2, yTop: 60, rotY: +Math.PI.toFixed(5), tint: 0xdca944, phase: 2.0 },
    { x: GAL_X1 - 1, z: GAL_Z0 - 2, yTop: 60, rotY: +Math.PI.toFixed(5), tint: 0x2f5a3c, phase: 2.9 },
  ];
  for (const p of pennantSpecs) {
    const zAnchor = p.rotY === 0 ? GAL_Z1 : GAL_Z0;
    const z0 = Math.min(zAnchor, p.z);
    const z1 = Math.max(zAnchor, p.z);
    g.box(p.x - 3, p.yTop, p.z, p.x + 3, p.yTop, p.z, PALETTE.ironDark, 'metal');
    g.box(p.x, p.yTop, z0, p.x, p.yTop, z1, PALETTE.ironDark, 'metal');
    clothParts.push(Object.freeze({
      position: Object.freeze([toLocalX(p.x), toLocalY(p.yTop), toLocalZ(p.z)]),
      size: Object.freeze([0.75, 1.70]),
      rotation: Object.freeze([0, p.rotY, 0]),
      tint: p.tint,
      pin: 'top',
      amplitude: 0.14,
      phase: p.phase,
    }));
  }

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id || entryId, g, effectiveCtx, {
    roughness: 0.86,
    metalness: 0.14,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts: Object.freeze(clothParts),
    kineticParts,
  });

  // Bind named movable submesh buffers, children, and getObjectByName(node)
  if (handle.object3D && Array.isArray(handle.object3D.buffers)) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && (buf.materialKey === SIGNAL_VANE_KEY || buf.materialKey === LANTERN_CRANE_KEY)) {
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
