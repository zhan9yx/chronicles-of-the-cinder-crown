/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p3b_c6_guild_ranger_timber_watchpost.js
 * Unified Variant B (0.0625m + ArchitecturalRelief + paint()) Precision Upgrade:
 * `c6_guild_ranger_timber_watchpost` - 猎人哨楼 / 游侠木构林地哨所
 * (Ranger Timber Watchpost).
 *
 * Upgraded Emerald Bough woodland watchpost at VS = 0.0625m (S = 1.6):
 *  1. Preserves continuous interior timber staircase (1F 0.00m -> 2F 3.375m, 1.44m clear width,
 *     generous headroom, `levels_disconnected = 0`), unobstructed 1F South & 2F South/East
 *     portals, jettied 4-way 2F lookout balcony on diagonal knee-braces, West stone hearth with
 *     hollow chimney flue, East archery target & bow rack, steep moss-shingled hipped spire with
 *     beacon cupola, 8 mullioned windows (`glassPanes`), and 4 emerald-and-gold pennants (`clothParts`).
 *  2. Replaces flat colors with `paint()` + woodland elevation/temperature weathering, and adds
 *     6.25cm `ArchitecturalRelief` (`wallFrame`, `steppedPier`, `archRing`) with battered stone
 *     corner piers, arched timber portals, exposed eave rafter tails, and corbelled chimney crown.
 *  3. Preserves 100% of static exports & named movable submeshes (`ranger_signal_vane`,
 *     `watchpost_lantern_crane`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_guild_ranger_timber_watchpost';

const VS = 0.0625;
const S = 1.6;
const sc = (n) => Math.round(n * S);

const GRID_W = sc(132); // 211 (13.1875m)
const GRID_H = sc(120); // 192 (12.0m)
const GRID_D = sc(132); // 211 (13.1875m)

const GRADE = 0;
const FLOOR2 = sc(34);     // 54 (3.375m)
const EAVES = sc(66);      // 106 (6.625m)
const ROOF_TOP = sc(98);   // 157 (9.8125m)
const CUPOLA_TOP = sc(112); // 179 (11.1875m)
const CHIM_TOP = sc(104);  // 166 (10.375m)

const MID = sc(66);   // 106
const MID_Z = sc(66); // 106

// 1F & 2F Core Watchpost Footprint
const CORE_X0 = sc(26); // 42
const CORE_X1 = sc(106); // 170
const CORE_Z0 = sc(26); // 42
const CORE_Z1 = sc(106); // 170

// 2F Jettied Wrap-Around Lookout Balcony Footprint
const GAL_X0 = sc(14);  // 22
const GAL_X1 = sc(118); // 189
const GAL_Z0 = sc(14);  // 22
const GAL_Z1 = sc(118); // 189

// South 1F Main Watchpost Portal
const DOOR_W = sc(22); // 35
const DOOR_H = sc(26); // 42

// North-East Interior Timber Staircase (1F 0.0m -> 2F 3.375m), 54 steps South -> North
const ST_X0 = sc(88);      // 141
const ST_X1 = sc(102);     // 163
const ST_Z_START = sc(71); // 114 (z = 114..61, y = 1..54)

// West Stone Heating Fireplace & Continuous Hollow Chimney Flue
const CHIM_X0 = sc(20); // 32
const CHIM_X1 = sc(32); // 51
const CHIM_Z0 = sc(56); // 90
const CHIM_Z1 = sc(70); // 112
const FLUE_X0 = sc(24); // 38
const FLUE_X1 = sc(28); // 45
const FLUE_Z0 = sc(61); // 98
const FLUE_Z1 = sc(65); // 104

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
    x: toLocalX(sc(28)),
    y: toLocalY(sc(4)),
    z: toLocalZ(sc(63)),
    minX: toLocalX(CHIM_X0 + 5),
    maxX: toLocalX(CHIM_X1 + 3),
    minY: toLocalY(2),
    maxY: toLocalY(sc(13)),
    minZ: toLocalZ(CHIM_Z0 + 3),
    maxZ: toLocalZ(CHIM_Z1 - 3),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toLocalX(FLUE_X0),
    maxX: toLocalX(FLUE_X1),
    minZ: toLocalZ(FLUE_Z0),
    maxZ: toLocalZ(FLUE_Z1),
    bottomY: toLocalY(sc(8)),
    topY: toLocalY(CHIM_TOP + 2),
  }),
  smokeExit: Object.freeze({
    x: toLocalX(sc(26)),
    y: toLocalY(CHIM_TOP + 3),
    z: toLocalZ(sc(63)),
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
  treads: FLOOR2,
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
  floors: Object.freeze([0, toLocalY(FLOOR2)]),
  storyHeightsMeters: Object.freeze([toLocalY(FLOOR2), +((EAVES - FLOOR2) * VS).toFixed(4)]),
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
      boundsVoxels: Object.freeze({ x0: CORE_X0 + 5, x1: CORE_X1 - 5, y0: 2, y1: FLOOR2 - 2, z0: CORE_Z0 + 5, z1: CORE_Z1 - 5 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_panoramic_watch_chamber_and_balcony',
      name: '二层全景瞭望哨台与宿营阁楼',
      floor: 2,
      floorYMeters: toLocalY(FLOOR2),
      boundsVoxels: Object.freeze({ x0: GAL_X0 + 3, x1: GAL_X1 - 3, y0: FLOOR2 + 1, y1: EAVES - 2, z0: GAL_Z0 + 3, z1: GAL_Z1 - 3 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'northeast_ranger_timber_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: ST_X0, x1: ST_X1, y0: GRADE + 1, y1: FLOOR2, z0: ST_Z_START - FLOOR2 + 1, z1: ST_Z_START }),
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
      boundsVoxels: Object.freeze({ x0: MID - 17, x1: MID + 17, y0: 2, y1: DOOR_H, z0: CORE_Z1 - 5, z1: CORE_Z1 + 5 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'watchpost_stone_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: CHIM_X0 + 5, x1: CHIM_X1 + 3, y0: 2, y1: sc(13), z0: CHIM_Z0 + 3, z1: CHIM_Z1 - 3 }),
      boundsVoxels: Object.freeze({ x0: FLUE_X0, x1: FLUE_X1, y0: sc(8), y1: CHIM_TOP + 2, z0: FLUE_Z0, z1: FLUE_Z1 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGNAL_VANE_KEY,
    kind: 'ranger_signal_vane',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(CUPOLA_TOP - 5), toLocalZ(MID_Z)]),
    amplitude: 0.78,
    periodSec: 7.4,
    phase: 0.3,
  }),
  Object.freeze({
    node: LANTERN_CRANE_KEY,
    kind: 'watchpost_lantern_crane',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(FLOOR2 - 3), toLocalZ(GAL_Z1 - 3)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(CORE_Z1 + sc(14)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(CORE_Z1 + sc(4)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(CORE_Z1 - sc(6)) }) }),
    }),
    Object.freeze({
      id: 'socket_fletching_workbench',
      role: 'station',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(52)), y: 0, z: toLocalZ(sc(50)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(52)), y: 0, z: toLocalZ(sc(42)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(52)), y: 0, z: toLocalZ(sc(54)) }) }),
    }),
    Object.freeze({
      id: 'socket_ranger_supply_chest',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(74)), y: 0, z: toLocalZ(sc(44)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(74)), y: 0, z: toLocalZ(sc(36)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(74)), y: 0, z: toLocalZ(sc(48)) }) }),
    }),
    Object.freeze({
      id: 'socket_scouting_map_table',
      role: 'counter',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(62)), y: toLocalY(FLOOR2), z: toLocalZ(sc(72)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(62)), y: toLocalY(FLOOR2), z: toLocalZ(sc(64)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(62)), y: toLocalY(FLOOR2), z: toLocalZ(sc(76)) }) }),
    }),
    Object.freeze({
      id: 'socket_ranger_signal_vane',
      role: 'control',
      part: SIGNAL_VANE_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(MID_Z + sc(12)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(MID_Z + sc(6)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR2), z: toLocalZ(MID_Z + sc(16)) }) }),
    }),
    Object.freeze({
      id: 'socket_watchpost_lantern_crane',
      role: 'control',
      part: LANTERN_CRANE_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GAL_Z1 + sc(4)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GAL_Z1 - sc(2)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(GAL_Z1 + sc(6)) }) }),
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
      at: Object.freeze([toLocalX(sc(52)), 0.9, toLocalZ(sc(38))]),
    }),
    Object.freeze({
      id: 'storage_ranger_supply_chest',
      kind: 'storage',
      slots: 20,
      accepts: Object.freeze(['ammo', 'weapon', 'material', 'provision']),
      socket: 'socket_ranger_supply_chest',
      at: Object.freeze([toLocalX(sc(74)), 0.5, toLocalZ(sc(33))]),
    }),
    Object.freeze({
      id: 'counter_scouting_map_table',
      kind: 'counter',
      socket: 'socket_scouting_map_table',
      at: Object.freeze([toLocalX(sc(62)), 4.3, toLocalZ(sc(60))]),
    }),
    Object.freeze({
      id: 'control_ranger_signal_vane',
      kind: 'control',
      node: SIGNAL_VANE_KEY,
      socket: 'socket_ranger_signal_vane',
      at: Object.freeze([toLocalX(MID), toLocalY(CUPOLA_TOP - 5), toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'control_watchpost_lantern_crane',
      kind: 'control',
      node: LANTERN_CRANE_KEY,
      socket: 'socket_watchpost_lantern_crane',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR2 - 3), toLocalZ(GAL_Z1 - 3)]),
    }),
  ]),
});

const PALETTE = Object.freeze({
  plinthDark: 0x3f443e,
  stoneMid: 0x62605b,
  stoneLight: 0x8f8a80,
  mossStone: 0x4b6344,
  thresholdStone: 0x737069,
  logDark: 0x4b3624,
  logMid: 0x694c33,
  logWarm: 0x826040,
  plankLight: 0x9b7954,
  plasterWarm: 0xd1c5b0,
  shingleDark: 0x3b4a3a,
  shingleMid: 0x4c5e47,
  shingleMoss: 0x5d7a4a,
  forestGreen: 0x2f5a3c,
  ridgeTimber: 0x5c4128,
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

function tintHex(hex, dr, dg, db) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + dr));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + dg));
  const b = Math.max(0, Math.min(255, (hex & 255) + db));
  return (r << 16) | (g << 8) | b;
}

function q2Weather(fn) {
  return (x, y, z) => {
    const c = fn(x & ~1, y & ~1, z & ~1);
    if (y <= 10) return tintHex(shadeColorHex(c, 0.89), -3, 3, -1);
    if (y >= FLOOR2 - 6 && y <= FLOOR2 + 2) return tintHex(shadeColorHex(c, 0.93), 3, 1, -2);
    if (y >= EAVES - 8 && y <= EAVES) return tintHex(shadeColorHex(c, 0.91), -2, 3, -1);
    if (y >= EAVES + 24) return tintHex(shadeColorHex(c, 1.03), 3, 2, -2);
    return c;
  };
}

function buildLantern(g, x, y, z, ironMat) {
  g.box(x - 2, y + 4, z - 2, x + 2, y + 5, z + 2, ironMat, 'metal');
  g.box(x - 2, y, z - 2, x + 2, y + 1, z + 2, ironMat, 'metal');
  g.box(x - 1, y + 2, z - 1, x + 1, y + 3, z + 1, PALETTE.lanternGlow, 'emissive_lamp');
  g.box(x - 2, y + 2, z - 2, x - 2, y + 3, z - 2, ironMat, 'metal');
  g.box(x + 2, y + 2, z - 2, x + 2, y + 3, z - 2, ironMat, 'metal');
  g.box(x - 2, y + 2, z + 2, x - 2, y + 3, z + 2, ironMat, 'metal');
  g.box(x + 2, y + 2, z + 2, x + 2, y + 3, z + 2, ironMat, 'metal');
}

function buildWatchWindow(g, face, wallPos, centerU, yBot, halfW, height, panes, M) {
  const yTop = yBot + height;
  if (face === 'south' || face === 'north') {
    const zIn = face === 'south' ? wallPos - 4 : wallPos;
    const zOut = face === 'south' ? wallPos : wallPos + 4;
    const zTrim = face === 'south' ? wallPos + 2 : wallPos - 2;
    g.clearBox(centerU - halfW + 1, yBot + 1, zIn, centerU + halfW - 1, yTop - 1, zOut);
    g.box(centerU - halfW - 2, yBot - 2, zIn, centerU + halfW + 2, yBot, zTrim, M.logDark, 'timber');
    g.box(centerU - halfW - 2, yTop, zIn, centerU + halfW + 2, yTop + 2, zTrim, M.logDark, 'timber');
    g.box(centerU - halfW - 1, yBot, zIn, centerU - halfW, yTop, zOut, M.logDark, 'timber');
    g.box(centerU + halfW, yBot, zIn, centerU + halfW + 1, yTop, zOut, M.logDark, 'timber');
    g.box(centerU, yBot + 1, zOut, centerU, yTop - 1, zOut, M.logDark, 'timber');
    const ym = Math.floor((yBot + yTop) * 0.5);
    g.box(centerU - halfW + 1, ym, zOut, centerU + halfW - 1, ym, zOut, M.logDark, 'timber');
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
    const xIn = face === 'east' ? wallPos - 4 : wallPos;
    const xOut = face === 'east' ? wallPos : wallPos + 4;
    const xTrim = face === 'east' ? wallPos + 2 : wallPos - 2;
    g.clearBox(xIn, yBot + 1, centerU - halfW + 1, xOut, yTop - 1, centerU + halfW - 1);
    g.box(xIn, yBot - 2, centerU - halfW - 2, xTrim, yBot, centerU + halfW + 2, M.logDark, 'timber');
    g.box(xIn, yTop, centerU - halfW - 2, xTrim, yTop + 2, centerU + halfW + 2, M.logDark, 'timber');
    g.box(xIn, yBot, centerU - halfW - 1, xOut, yTop, centerU - halfW, M.logDark, 'timber');
    g.box(xIn, yBot, centerU + halfW, xOut, yTop, centerU + halfW + 1, M.logDark, 'timber');
    g.box(xOut, yBot + 1, centerU, xOut, yTop - 1, centerU, M.logDark, 'timber');
    const ym = Math.floor((yBot + yTop) * 0.5);
    g.box(xOut, ym, centerU - halfW + 1, xOut, ym, centerU + halfW - 1, M.logDark, 'timber');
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassPanes = [];
  const clothParts = [];

  const M = {
    plinthDark: q2Weather(paint('ashlar', PALETTE.plinthDark)),
    stoneMid: q2Weather(paint('ashlar', PALETTE.stoneMid)),
    stoneLight: q2Weather(paint('ashlar', PALETTE.stoneLight)),
    mossStone: q2Weather(paint('ashlar', PALETTE.mossStone)),
    thresholdStone: q2Weather(paint('ashlar', PALETTE.thresholdStone)),
    logDark: q2Weather(paint('timber', PALETTE.logDark)),
    logMid: q2Weather(paint('timber', PALETTE.logMid)),
    logWarm: q2Weather(paint('timber', PALETTE.logWarm)),
    plankLight: q2Weather(paint('timber', PALETTE.plankLight)),
    plasterWarm: q2Weather(paint('plaster', PALETTE.plasterWarm)),
    shingleDark: q2Weather(paint('tile', PALETTE.shingleDark)),
    shingleMid: q2Weather(paint('tile', PALETTE.shingleMid)),
    shingleMoss: q2Weather(paint('tile', PALETTE.shingleMoss)),
    forestGreen: q2Weather(paint('timber', PALETTE.forestGreen)),
    ridgeTimber: q2Weather(paint('timber', PALETTE.ridgeTimber)),
    ironDark: q2Weather(paint('metal', PALETTE.ironDark)),
    brassGold: q2Weather(paint('metal', PALETTE.brassGold)),
    antlerBone: q2Weather(paint('plaster', PALETTE.antlerBone)),
    strawGold: q2Weather(paint('thatch', PALETTE.strawGold)),
    targetRed: q2Weather(paint('silk', PALETTE.targetRed)),
    hearthBrick: q2Weather(paint('ashlar', PALETTE.hearthBrick)),
    bedrollGreen: q2Weather(paint('silk', PALETTE.bedrollGreen)),
  };

  // 1. Woodland Rough-Stone & Moss Plinth Flush at y = 0
  g.box(sc(16), 0, sc(16), sc(118), 1, sc(118), M.plinthDark, 'stone');
  g.box(sc(22), 0, sc(22), sc(110), 1, sc(110), M.stoneMid, 'stone');
  g.box(CORE_X0 + 5, 0, CORE_Z0 + 5, CORE_X1 - 5, 1, CORE_Z1 - 5, M.plankLight, 'timber');
  g.box(sc(16), 0, sc(16), sc(24), 1, sc(24), M.mossStone, 'stone');
  g.box(sc(110), 0, sc(16), sc(118), 1, sc(24), M.mossStone, 'stone');
  g.box(sc(16), 0, sc(110), sc(24), 1, sc(118), M.mossStone, 'stone');
  g.box(sc(110), 0, sc(110), sc(118), 1, sc(118), M.mossStone, 'stone');

  // 2. 1F Stone Bastion Base (y = 2..sc(14)) + Horizontal Rough-Hewn Log Walls (y = sc(15)..FLOOR2-1)
  const WALL_T = 4;
  const BASTION_TOP = sc(14); // 22
  g.box(CORE_X0, 2, CORE_Z0, CORE_X0 + WALL_T, BASTION_TOP, CORE_Z1, M.stoneMid, 'stone');
  g.box(CORE_X1 - WALL_T, 2, CORE_Z0, CORE_X1, BASTION_TOP, CORE_Z1, M.stoneMid, 'stone');
  g.box(CORE_X0, 2, CORE_Z0, CORE_X1, BASTION_TOP, CORE_Z0 + WALL_T, M.stoneMid, 'stone');
  g.box(CORE_X0, 2, CORE_Z1 - WALL_T, CORE_X1, BASTION_TOP, CORE_Z1, M.stoneMid, 'stone');
  // Moulded stone coping ledge atop bastion
  g.box(CORE_X0 - 1, BASTION_TOP, CORE_Z0 - 1, CORE_X1 + 1, BASTION_TOP + 1, CORE_Z0 + 1, M.stoneLight, 'stone');
  g.box(CORE_X0 - 1, BASTION_TOP, CORE_Z1 - 1, CORE_X1 + 1, BASTION_TOP + 1, CORE_Z1 + 1, M.stoneLight, 'stone');
  g.box(CORE_X0 - 1, BASTION_TOP, CORE_Z0 - 1, CORE_X0 + 1, BASTION_TOP + 1, CORE_Z1 + 1, M.stoneLight, 'stone');
  g.box(CORE_X1 - 1, BASTION_TOP, CORE_Z0 - 1, CORE_X1 + 1, BASTION_TOP + 1, CORE_Z1 + 1, M.stoneLight, 'stone');

  // Alternating horizontal log courses for 1F upper walls
  for (let ly = BASTION_TOP + 2; ly <= FLOOR2 - 1; ly++) {
    const logMat = (ly % 5 === 0) ? M.logDark : M.logMid;
    g.box(CORE_X0, ly, CORE_Z0, CORE_X0 + WALL_T, ly, CORE_Z1, logMat, 'timber');
    g.box(CORE_X1 - WALL_T, ly, CORE_Z0, CORE_X1, ly, CORE_Z1, logMat, 'timber');
    g.box(CORE_X0, ly, CORE_Z0, CORE_X1, ly, CORE_Z0 + WALL_T, logMat, 'timber');
    g.box(CORE_X0, ly, CORE_Z1 - WALL_T, CORE_X1, ly, CORE_Z1, logMat, 'timber');
  }

  // ArchitecturalRelief 6.25cm Stepped Battered Stone Corner Piers & Timber Posts
  const stampS = wallFrame(g, 'front', CORE_Z1);
  const stampN = wallFrame(g, 'rear', CORE_Z0);
  const stampW = wallFrame(g, 'left', CORE_X0);
  const stampE = wallFrame(g, 'right', CORE_X1);
  for (const cx of [CORE_X0 + 2, CORE_X1 - 2]) {
    steppedPier(stampS, { center: cx, base: 1, spring: BASTION_TOP + 2, half: 4, stone: M.plinthDark, trim: M.stoneLight });
    steppedPier(stampN, { center: cx, base: 1, spring: BASTION_TOP + 2, half: 4, stone: M.plinthDark, trim: M.stoneLight });
  }
  for (const cz of [CORE_Z0 + 2, CORE_Z1 - 2]) {
    steppedPier(stampW, { center: cz, base: 1, spring: BASTION_TOP + 2, half: 4, stone: M.plinthDark, trim: M.stoneLight });
    steppedPier(stampE, { center: cz, base: 1, spring: BASTION_TOP + 2, half: 4, stone: M.plinthDark, trim: M.stoneLight });
  }
  const cornerPiers = [
    [CORE_X0 - 3, CORE_Z0 - 3],
    [CORE_X1 - 2, CORE_Z0 - 3],
    [CORE_X0 - 3, CORE_Z1 - 2],
    [CORE_X1 - 2, CORE_Z1 - 2],
  ];
  for (const [cx, cz] of cornerPiers) {
    g.box(cx, BASTION_TOP + 2, cz, cx + 5, FLOOR2 - 1, cz + 5, M.logDark, 'timber');
  }

  // 3. 2F Jettied Four-Way Timber Lookout Balcony
  g.box(GAL_X0, FLOOR2 - 2, GAL_Z0, GAL_X1, FLOOR2, GAL_Z1, M.plankLight, 'timber');
  g.box(GAL_X0, FLOOR2 - 3, GAL_Z0, GAL_X1, FLOOR2 - 1, GAL_Z0 + 2, M.logDark, 'timber');
  g.box(GAL_X0, FLOOR2 - 3, GAL_Z1 - 2, GAL_X1, FLOOR2 - 1, GAL_Z1, M.logDark, 'timber');
  g.box(GAL_X0, FLOOR2 - 3, GAL_Z0, GAL_X0 + 2, FLOOR2 - 1, GAL_Z1, M.logDark, 'timber');
  g.box(GAL_X1 - 2, FLOOR2 - 3, GAL_Z0, GAL_X1, FLOOR2 - 1, GAL_Z1, M.logDark, 'timber');

  // Diagonal timber knee-braces supporting cantilevered 2F balcony on all 4 sides
  const braceSteps = sc(10); // 16
  for (const bu of [sc(34), sc(52), sc(80), sc(98)]) {
    for (let k = 0; k <= braceSteps; k++) {
      const by = FLOOR2 - sc(12) + k;
      g.box(bu - 2, by, CORE_Z1 + k, bu + 2, by + 1, CORE_Z1 + k + 2, M.logDark, 'timber');
      g.box(bu - 2, by, CORE_Z0 - k - 2, bu + 2, by + 1, CORE_Z0 - k, M.logDark, 'timber');
      g.box(CORE_X1 + k, by, bu - 2, CORE_X1 + k + 2, by + 1, bu + 2, M.logDark, 'timber');
      if (bu < sc(54) || bu > sc(74)) {
        g.box(CORE_X0 - k - 2, by, bu - 2, CORE_X0 - k, by + 1, bu + 2, M.logDark, 'timber');
      }
    }
  }

  // 2F Shield-Board Timber Parapet & Corner Lookout Posts rising to Eaves
  const PAR_H = sc(9); // 14
  g.box(GAL_X0, FLOOR2 + 1, GAL_Z0, GAL_X1, FLOOR2 + PAR_H, GAL_Z0 + 2, M.logMid, 'timber');
  g.box(GAL_X0, FLOOR2 + 1, GAL_Z1 - 2, GAL_X1, FLOOR2 + PAR_H, GAL_Z1, M.logMid, 'timber');
  g.box(GAL_X0, FLOOR2 + 1, GAL_Z0, GAL_X0 + 2, FLOOR2 + PAR_H, GAL_Z1, M.logMid, 'timber');
  g.box(GAL_X1 - 2, FLOOR2 + 1, GAL_Z0, GAL_X1, FLOOR2 + PAR_H, GAL_Z1, M.logMid, 'timber');
  // Top handrail cap
  g.box(GAL_X0 - 1, FLOOR2 + PAR_H + 1, GAL_Z0 - 1, GAL_X1 + 1, FLOOR2 + PAR_H + 2, GAL_Z0 + 2, M.logDark, 'timber');
  g.box(GAL_X0 - 1, FLOOR2 + PAR_H + 1, GAL_Z1 - 2, GAL_X1 + 1, FLOOR2 + PAR_H + 2, GAL_Z1 + 1, M.logDark, 'timber');
  g.box(GAL_X0 - 1, FLOOR2 + PAR_H + 1, GAL_Z0 - 1, GAL_X0 + 2, FLOOR2 + PAR_H + 2, GAL_Z1 + 1, M.logDark, 'timber');
  g.box(GAL_X1 - 2, FLOOR2 + PAR_H + 1, GAL_Z0 - 1, GAL_X1 + 1, FLOOR2 + PAR_H + 2, GAL_Z1 + 1, M.logDark, 'timber');

  // Four corner lookout balcony posts & nocturnal corner sentry lanterns
  const galCorners = [
    [GAL_X0, GAL_Z0],
    [GAL_X1 - 3, GAL_Z0],
    [GAL_X0, GAL_Z1 - 3],
    [GAL_X1 - 3, GAL_Z1 - 3],
  ];
  for (const [gx, gz] of galCorners) {
    g.box(gx, FLOOR2 + 1, gz, gx + 3, EAVES, gz + 3, M.logDark, 'timber');
    buildLantern(g, gx + 2, FLOOR2 + sc(12), gz + 2, M.ironDark);
  }
  for (const mp of [sc(46), sc(86)]) {
    g.box(mp, FLOOR2 + 1, GAL_Z0, mp + 2, EAVES, GAL_Z0 + 2, M.logDark, 'timber');
    g.box(mp, FLOOR2 + 1, GAL_Z1 - 2, mp + 2, EAVES, GAL_Z1, M.logDark, 'timber');
    g.box(GAL_X0, FLOOR2 + 1, mp, GAL_X0 + 2, EAVES, mp + 2, M.logDark, 'timber');
    g.box(GAL_X1 - 2, FLOOR2 + 1, mp, GAL_X1, EAVES, mp + 2, M.logDark, 'timber');
  }

  // 4. 2F Inner Watch & Bivouac Cabin Walls
  g.box(CORE_X0, FLOOR2 + 1, CORE_Z0, CORE_X0 + WALL_T, EAVES, CORE_Z1, M.logWarm, 'timber');
  g.box(CORE_X1 - WALL_T, FLOOR2 + 1, CORE_Z0, CORE_X1, EAVES, CORE_Z1, M.logWarm, 'timber');
  g.box(CORE_X0, FLOOR2 + 1, CORE_Z0, CORE_X1, EAVES, CORE_Z0 + WALL_T, M.logWarm, 'timber');
  g.box(CORE_X0, FLOOR2 + 1, CORE_Z1 - WALL_T, CORE_X1, EAVES, CORE_Z1, M.logWarm, 'timber');
  // Upper timber eaves collar around balcony perimeter
  g.box(GAL_X0 - 1, EAVES - 2, GAL_Z0 - 1, GAL_X1 + 1, EAVES + 1, GAL_Z0 + 2, M.logDark, 'timber');
  g.box(GAL_X0 - 1, EAVES - 2, GAL_Z1 - 2, GAL_X1 + 1, EAVES + 1, GAL_Z1 + 1, M.logDark, 'timber');
  g.box(GAL_X0 - 1, EAVES - 2, GAL_Z0 - 1, GAL_X0 + 2, EAVES + 1, GAL_Z1 + 1, M.logDark, 'timber');
  g.box(GAL_X1 - 2, EAVES - 2, GAL_Z0 - 1, GAL_X1 + 1, EAVES + 1, GAL_Z1 + 1, M.logDark, 'timber');

  // 5. True Hollowed Portals with 6.25cm Arch Rings (ZERO blocking glass)
  // 5a. 1F South Main Entrance Portal
  archRing(stampS, {
    center: MID,
    spring: DOOR_H - 12,
    radius: 19,
    thickness: 4,
    depth: 3,
    stone: M.logDark,
    joint: M.plinthDark,
    key: M.brassGold,
  });
  g.clearBox(MID - 17, 2, CORE_Z1 - 6, MID + 17, DOOR_H, CORE_Z1 + 4);
  g.box(MID - 20, 2, CORE_Z1 - 3, MID - 18, DOOR_H + 3, CORE_Z1 + 2, M.logDark, 'timber');
  g.box(MID + 18, 2, CORE_Z1 - 3, MID + 20, DOOR_H + 3, CORE_Z1 + 2, M.logDark, 'timber');
  g.box(MID - 22, DOOR_H + 1, CORE_Z1 - 3, MID + 22, DOOR_H + 4, CORE_Z1 + 2, M.logDark, 'timber');
  g.box(MID - 17, 0, CORE_Z1 - 5, MID + 17, 1, CORE_Z1 + 5, M.thresholdStone, 'stone');
  // Antler-and-bow carved relief emblem mounted above South 1F portal
  g.box(MID - 9, DOOR_H + 5, CORE_Z1 + 1, MID + 9, DOOR_H + 7, CORE_Z1 + 2, M.logMid, 'timber');
  g.box(MID - 6, DOOR_H + 7, CORE_Z1 + 1, MID - 4, DOOR_H + 11, CORE_Z1 + 2, M.antlerBone, 'timber');
  g.box(MID + 4, DOOR_H + 7, CORE_Z1 + 1, MID + 6, DOOR_H + 11, CORE_Z1 + 2, M.antlerBone, 'timber');
  g.box(MID - 2, DOOR_H + 5, CORE_Z1 + 1, MID + 2, DOOR_H + 9, CORE_Z1 + 2, M.brassGold, 'metal');
  buildLantern(g, MID - sc(16), sc(20), CORE_Z1 + 3, M.ironDark);
  buildLantern(g, MID + sc(16), sc(20), CORE_Z1 + 3, M.ironDark);

  // 5b. 2F South Lookout Balcony Doorway
  archRing(stampS, {
    center: MID,
    spring: FLOOR2 + sc(16),
    radius: 17,
    thickness: 3,
    depth: 2,
    stone: M.logDark,
    joint: M.plinthDark,
    key: M.brassGold,
  });
  g.clearBox(MID - 16, FLOOR2 + 1, CORE_Z1 - 6, MID + 16, FLOOR2 + sc(25), CORE_Z1 + 4);
  g.box(MID - 18, FLOOR2 + 1, CORE_Z1 - 3, MID - 17, FLOOR2 + sc(26), CORE_Z1 + 2, M.logDark, 'timber');
  g.box(MID + 17, FLOOR2 + 1, CORE_Z1 - 3, MID + 18, FLOOR2 + sc(26), CORE_Z1 + 2, M.logDark, 'timber');
  g.box(MID - 19, FLOOR2 + sc(26), CORE_Z1 - 3, MID + 19, FLOOR2 + sc(27), CORE_Z1 + 2, M.logDark, 'timber');

  // 5c. 2F East Lookout Balcony Doorway
  archRing(stampE, {
    center: MID_Z,
    spring: FLOOR2 + sc(16),
    radius: 17,
    thickness: 3,
    depth: 2,
    stone: M.logDark,
    joint: M.plinthDark,
    key: M.brassGold,
  });
  g.clearBox(CORE_X1 - 6, FLOOR2 + 1, MID_Z - 16, CORE_X1 + 4, FLOOR2 + sc(25), MID_Z + 16);
  g.box(CORE_X1 - 3, FLOOR2 + sc(26), MID_Z - 18, CORE_X1 + 2, FLOOR2 + sc(27), MID_Z + 18, M.logDark, 'timber');

  // 6. Continuous Walkable Interior Timber Staircase (1F y = 1 -> 2F y = FLOOR2 = 54)
  g.clearBox(ST_X0, 2, ST_Z_START - FLOOR2 + 1, ST_X1, EAVES - 3, ST_Z_START + 4);
  for (let s = 0; s < FLOOR2; s++) {
    const sy = 1 + s;
    const sz = ST_Z_START - s;
    if (sy > 1) {
      g.box(ST_X0, 2, sz, ST_X1, sy - 1, sz, M.logDark, 'timber');
    }
    g.box(ST_X0, sy, sz, ST_X1, sy, sz, M.plankLight, 'timber');
  }
  // Solidly seated 2F timber stair guardrails on uncut FLOOR2 slab
  const ST_Z_END = ST_Z_START - FLOOR2;
  const ST_Z_GUARD = ST_Z_START + 5;
  g.box(ST_X0 - 2, FLOOR2 + 1, ST_Z_END, ST_X0 - 1, FLOOR2 + 14, ST_Z_END + 2, M.logDark, 'timber');
  g.box(ST_X0 - 2, FLOOR2 + 1, Math.floor((ST_Z_END + ST_Z_GUARD) * 0.5), ST_X0 - 1, FLOOR2 + 14, Math.floor((ST_Z_END + ST_Z_GUARD) * 0.5) + 2, M.logDark, 'timber');
  g.box(ST_X0 - 2, FLOOR2 + 1, ST_Z_GUARD, ST_X0 - 1, FLOOR2 + 14, ST_Z_GUARD + 2, M.logDark, 'timber');
  g.box(ST_X0 - 2, FLOOR2 + 13, ST_Z_END, ST_X0 - 1, FLOOR2 + 14, ST_Z_GUARD + 2, M.logMid, 'timber');
  g.box(ST_X0 - 2, FLOOR2 + 6, ST_Z_END, ST_X0 - 1, FLOOR2 + 8, ST_Z_GUARD + 2, M.logMid, 'timber');
  g.box(ST_X0 - 2, FLOOR2 + 1, ST_Z_GUARD, ST_X1, FLOOR2 + 14, ST_Z_GUARD + 1, M.logDark, 'timber');

  // 7. West Stone Heating Fireplace & Continuous Hollow Chimney Flue with Corbelled Cap
  g.box(CHIM_X0, 2, CHIM_Z0, CHIM_X1, CHIM_TOP, CHIM_Z1, M.stoneMid, 'stone');
  g.box(CHIM_X0 - 1, CHIM_TOP - 6, CHIM_Z0 - 1, CHIM_X1 + 1, CHIM_TOP - 4, CHIM_Z1 + 1, M.plinthDark, 'stone');
  g.box(CHIM_X0 - 2, CHIM_TOP - 3, CHIM_Z0 - 2, CHIM_X1 + 2, CHIM_TOP, CHIM_Z1 + 2, M.stoneLight, 'stone');
  g.clearBox(CHIM_X0 + 5, 2, CHIM_Z0 + 5, CHIM_X1 + 3, sc(13), CHIM_Z1 - 5);
  g.clearBox(FLUE_X0, sc(8), FLUE_Z0, FLUE_X1, CHIM_TOP + 3, FLUE_Z1);
  g.box(CHIM_X0 + 3, 2, CHIM_Z0 + 5, CHIM_X0 + 4, sc(13), CHIM_Z1 - 5, M.hearthBrick, 'stone');
  g.box(CHIM_X0 + 6, 2, CHIM_Z0 + 6, CHIM_X1 - 3, 4, CHIM_Z1 - 6, PALETTE.emberGlow, 'emissive_lamp');
  g.box(CHIM_X1 - 2, sc(14), CHIM_Z0 + 2, CHIM_X1 + 3, sc(15) + 1, CHIM_Z1 - 2, M.logDark, 'timber');

  // 8. Steep Moss-Shingled Hipped Spire Roof + Signal Beacon Cupola
  const roofSteps = ROOF_TOP - EAVES; // 51
  const maxInset = sc(46); // 74
  for (let step = 0; step <= roofSteps; step++) {
    const ry = EAVES + step;
    const inset = Math.round((step / roofSteps) * maxInset);
    const rx0 = GAL_X0 - 3 + inset;
    const rx1 = GAL_X1 + 3 - inset;
    const rz0 = GAL_Z0 - 3 + inset;
    const rz1 = GAL_Z1 + 3 - inset;
    if (rx0 >= rx1 || rz0 >= rz1) break;
    const col = (step % 7 === 0) ? M.shingleMoss : ((step % 3 === 0) ? M.shingleMid : M.shingleDark);
    const band = 5;
    g.box(rx0, ry, rz0, rx1, ry, Math.min(rz0 + band, rz1), col, 'timber');
    g.box(rx0, ry, Math.max(rz1 - band, rz0), rx1, ry, rz1, col, 'timber');
    g.box(rx0, ry, rz0, Math.min(rx0 + band, rx1), ry, rz1, col, 'timber');
    g.box(Math.max(rx1 - band, rx0), ry, rz0, rx1, ry, rz1, col, 'timber');
  }
  // Exposed timber eave rafter tails around balcony roof overhang
  for (let u = GAL_X0 + 4; u <= GAL_X1 - 4; u += 12) {
    g.box(u, EAVES - 3, GAL_Z0 - 3, u + 1, EAVES - 2, GAL_Z0 + 1, M.logDark, 'timber');
    g.box(u, EAVES - 3, GAL_Z1 - 1, u + 1, EAVES - 2, GAL_Z1 + 3, M.logDark, 'timber');
    g.box(GAL_X0 - 3, EAVES - 3, u, GAL_X0 + 1, EAVES - 2, u + 1, M.logDark, 'timber');
    g.box(GAL_X1 - 1, EAVES - 3, u, GAL_X1 + 3, EAVES - 2, u + 1, M.logDark, 'timber');
  }

  // Rooftop Signal Beacon Cupola
  g.box(sc(58), sc(94), sc(58), sc(74), sc(96), sc(74), M.logDark, 'timber');
  for (const [cx, cz] of [[sc(58), sc(58)], [sc(72), sc(58)], [sc(58), sc(72)], [sc(72), sc(72)]]) {
    g.box(cx, sc(97), cz, cx + 3, sc(105), cz + 3, M.logDark, 'timber');
  }
  g.box(sc(63), sc(97), sc(63), sc(69), sc(98), sc(69), M.ironDark, 'metal');
  g.box(sc(64), sc(99), sc(64), sc(68), sc(101), sc(68), PALETTE.beaconGlow, 'emissive_lamp');
  g.box(sc(57), sc(105), sc(57), sc(75), sc(106), sc(75), M.shingleDark, 'timber');
  g.box(sc(60), sc(107), sc(60), sc(72), sc(107) + 1, sc(72), M.shingleMoss, 'timber');
  g.box(sc(63), sc(108) + 1, sc(63), sc(69), sc(108) + 2, sc(69), M.ridgeTimber, 'timber');

  // Named movable submesh #1: `ranger_signal_vane`
  g.box(MID, sc(108), MID_Z, MID + 1, sc(113), MID_Z + 1, M.ironDark, SIGNAL_VANE_KEY);
  g.box(MID - 9, sc(111), MID_Z, MID + 9, sc(111) + 1, MID_Z + 1, M.brassGold, SIGNAL_VANE_KEY);
  g.box(MID - 9, sc(110), MID_Z, MID - 6, sc(112), MID_Z + 1, M.brassGold, SIGNAL_VANE_KEY);
  g.box(MID + 8, sc(110), MID_Z, MID + 11, sc(112), MID_Z + 1, M.forestGreen, SIGNAL_VANE_KEY);
  g.box(MID - 1, sc(113), MID_Z - 1, MID + 2, sc(114), MID_Z + 2, M.brassGold, SIGNAL_VANE_KEY);

  // Named movable submesh #2: `watchpost_lantern_crane`
  g.box(MID - 2, FLOOR2 - 3, GAL_Z1 - 3, MID + 2, FLOOR2 - 1, GAL_Z1 + 2, M.ironDark, LANTERN_CRANE_KEY);
  g.box(MID, FLOOR2 - sc(7), GAL_Z1, MID + 1, FLOOR2 - 3, GAL_Z1 + 1, M.ironDark, LANTERN_CRANE_KEY);
  g.box(MID - 2, FLOOR2 - sc(8), GAL_Z1 - 2, MID + 2, FLOOR2 - sc(7), GAL_Z1 + 2, M.ironDark, LANTERN_CRANE_KEY);
  g.box(MID - 1, FLOOR2 - sc(10), GAL_Z1 - 1, MID + 1, FLOOR2 - sc(9), GAL_Z1 + 1, PALETTE.lanternGlow, LANTERN_CRANE_KEY);
  g.box(MID - 2, FLOOR2 - sc(11), GAL_Z1 - 2, MID + 2, FLOOR2 - sc(11) + 1, GAL_Z1 + 2, M.brassGold, LANTERN_CRANE_KEY);

  // Re-clear chimney flue cleanly through balcony & roof slopes
  g.clearBox(FLUE_X0, FLOOR2, FLUE_Z0, FLUE_X1, CHIM_TOP + 3, FLUE_Z1);

  // 9. Exterior East Archery Target & Bow Rack + Interior 1F & 2F Ranger Furnishings
  g.box(sc(112), 2, sc(56), sc(113), sc(14), sc(57), M.logDark, 'timber');
  g.box(sc(112), 2, sc(61), sc(113), sc(14), sc(62), M.logDark, 'timber');
  g.box(sc(110), sc(6), sc(55), sc(112), sc(14), sc(63), M.strawGold, 'timber');
  g.box(sc(110), sc(8), sc(57), sc(110), sc(12), sc(61), M.targetRed, 'timber');
  g.box(sc(110), sc(9), sc(58), sc(110), sc(11), sc(60), M.antlerBone, 'timber');
  g.box(sc(110), sc(10), sc(59), sc(110), sc(10) + 1, sc(59) + 1, M.targetRed, 'timber');
  g.box(sc(107), 2, sc(72), sc(109), sc(14), sc(73), M.logDark, 'timber');
  g.box(sc(107), 2, sc(83), sc(109), sc(14), sc(84), M.logDark, 'timber');
  g.box(sc(107), sc(4), sc(73), sc(109), sc(5), sc(83), M.logMid, 'timber');
  g.box(sc(107), sc(11), sc(73), sc(109), sc(12), sc(83), M.logMid, 'timber');
  g.box(sc(108), sc(5), sc(76), sc(108) + 1, sc(13), sc(76) + 1, M.plankLight, 'timber');
  g.box(sc(108), sc(5), sc(80), sc(108) + 1, sc(13), sc(80) + 1, M.plankLight, 'timber');

  // 1F Fletching Workbench & Ranger Provision Chest
  g.box(sc(42), 2, sc(34), sc(44), sc(8), sc(40), M.logDark, 'timber');
  g.box(sc(60), 2, sc(34), sc(62), sc(8), sc(40), M.logDark, 'timber');
  g.box(sc(41), sc(9), sc(33), sc(63), sc(9) + 1, sc(41), M.plankLight, 'timber');
  buildLantern(g, sc(46), sc(10) + 1, sc(36), M.ironDark);
  g.box(sc(68), 2, sc(30), sc(80), sc(7), sc(36), M.logMid, 'timber');
  g.box(sc(68), sc(7), sc(30), sc(80), sc(8), sc(36), M.ironDark, 'metal');
  g.box(sc(73), sc(4), sc(36), sc(75), sc(6), sc(36) + 1, M.brassGold, 'metal');

  // 2F Scouting Map Table & Bivouac Bunk Cot
  g.box(sc(54), FLOOR2 + 1, sc(56), sc(56), FLOOR2 + sc(8), sc(62), M.logDark, 'timber');
  g.box(sc(68), FLOOR2 + 1, sc(56), sc(70), FLOOR2 + sc(8), sc(62), M.logDark, 'timber');
  g.box(sc(52), FLOOR2 + sc(9), sc(54), sc(72), FLOOR2 + sc(9) + 1, sc(64), M.plankLight, 'timber');
  g.box(sc(56), FLOOR2 + sc(10) + 1, sc(56), sc(66), FLOOR2 + sc(10) + 1, sc(62), M.plasterWarm, 'timber');
  buildLantern(g, sc(69), FLOOR2 + sc(10) + 1, sc(56), M.ironDark);
  g.box(sc(32), FLOOR2 + 1, sc(32), sc(46), FLOOR2 + sc(4), sc(46), M.logDark, 'timber');
  g.box(sc(33), FLOOR2 + sc(5), sc(33), sc(45), FLOOR2 + sc(6), sc(45), M.bedrollGreen, 'timber');
  g.box(sc(34), FLOOR2 + sc(7), sc(33), sc(44), FLOOR2 + sc(7) + 1, sc(36), M.antlerBone, 'timber');

  // 10. Warm-Amber Mullioned Watchpost Windows (8 windows)
  const WHW = sc(5);
  const WH = sc(11);
  buildWatchWindow(g, 'south', CORE_Z1, sc(42), sc(15), WHW, WH, glassPanes, M);
  buildWatchWindow(g, 'south', CORE_Z1, sc(90), sc(15), WHW, WH, glassPanes, M);
  buildWatchWindow(g, 'north', CORE_Z0, sc(48), sc(15), WHW, WH, glassPanes, M);
  buildWatchWindow(g, 'north', CORE_Z0, sc(84), sc(15), WHW, WH, glassPanes, M);
  buildWatchWindow(g, 'south', CORE_Z1, sc(42), FLOOR2 + sc(10), WHW, WH, glassPanes, M);
  buildWatchWindow(g, 'south', CORE_Z1, sc(90), FLOOR2 + sc(10), WHW, WH, glassPanes, M);
  buildWatchWindow(g, 'north', CORE_Z0, sc(56), FLOOR2 + sc(10), WHW, WH, glassPanes, M);
  buildWatchWindow(g, 'west', CORE_X0, sc(86), FLOOR2 + sc(10), WHW, WH, glassPanes, M);

  // 11. Emerald Bough Forest Ranger Pennants anchored to 2F Balcony Corner Posts (4 clothParts)
  const pennantSpecs = [
    { x: GAL_X0 + 2, z: GAL_Z1 + 3, yTop: sc(60), rotY: 0, tint: 0x2f5a3c, phase: 0.2 },
    { x: GAL_X1 - 2, z: GAL_Z1 + 3, yTop: sc(60), rotY: 0, tint: 0xdca944, phase: 1.1 },
    { x: GAL_X0 + 2, z: GAL_Z0 - 3, yTop: sc(60), rotY: +Math.PI.toFixed(5), tint: 0xdca944, phase: 2.0 },
    { x: GAL_X1 - 2, z: GAL_Z0 - 3, yTop: sc(60), rotY: +Math.PI.toFixed(5), tint: 0x2f5a3c, phase: 2.9 },
  ];
  for (const p of pennantSpecs) {
    const zAnchor = p.rotY === 0 ? GAL_Z1 : GAL_Z0;
    const z0 = Math.min(zAnchor, p.z);
    const z1 = Math.max(zAnchor, p.z);
    g.box(p.x - 5, p.yTop, p.z, p.x + 5, p.yTop + 1, p.z, M.ironDark, 'metal');
    g.box(p.x, p.yTop, z0, p.x + 1, p.yTop + 1, z1, M.ironDark, 'metal');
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11,11.5,11],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.122,0,-2.474],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.122,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-2.474],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":-2.122,"z":0,"hx":2.278,"hz":4.4,"floorY":0,"ceiling":4.02},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":2.298,"z":-2.034,"hx":2.102,"hz":2.366,"floorY":0,"ceiling":4.02},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":2.298,"z":2.386,"hx":2.102,"hz":2.014,"floorY":0,"ceiling":4.02},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":-2.122,"z":0,"hx":2.278,"hz":4.4,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":2.298,"z":0,"hx":2.102,"hz":4.4,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-0.7552,0,-2.034],[1.0368,0,-2.034]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[2.298,0,-0.6144],[2.298,0,1.1776]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[-0.7552,4.2,0],[1.0368,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[-2.122,0,0]},{"id":"target_f0_guard_room","kind":"room","at":[2.298,0,-2.034]},{"id":"target_f0_armory_store","kind":"room","at":[2.298,0,2.386]},{"id":"target_f1_watch_deck","kind":"room","at":[-2.122,4.2,0]},{"id":"target_f1_captain_office","kind":"room","at":[2.298,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":0,"z":-2.474,"hx":4.4,"hz":1.926,"floorY":0,"ceiling":4.02},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":-2.386,"z":1.946,"hx":2.014,"hz":2.454,"floorY":0,"ceiling":4.02},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":2.034,"z":1.946,"hx":2.366,"hz":2.454,"floorY":0,"ceiling":4.02},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":0,"z":-2.474,"hx":4.4,"hz":1.926,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":0,"z":1.946,"hx":4.4,"hz":2.454,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-2.386,0,-1.3184],[-2.386,0,0.4736]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[-1.1776,0,1.946],[0.6144,0,1.946]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[0,4.2,-1.3184],[0,4.2,0.4736]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[0,0,-2.474]},{"id":"target_f0_guard_room","kind":"room","at":[-2.386,0,1.946]},{"id":"target_f0_armory_store","kind":"room","at":[2.034,0,1.946]},{"id":"target_f1_watch_deck","kind":"room","at":[0,4.2,-2.474]},{"id":"target_f1_captain_office","kind":"room","at":[0,4.2,1.946]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
