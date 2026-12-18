/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p3b_c6_guild_adventurer_mess_hall.js
 * Wave U1F08 Seat 4 In-Place Mastercraft Variant B Upgrade (0.0625m):
 * `c6_guild_adventurer_mess_hall` - 冒险者公会食堂大厅
 * (Adventurer Guild Mess Hall).
 *
 * Variant B 6.25cm Craft & Guild Mess Hall Preservation:
 *  1. Continuous 1.44m-wide 51-step solid-riser oak staircase along the East bay
 *     ascending from Floor 1 Mess Dining Hall & Serving Counter (0.00m) directly to
 *     Floor 2 Banquet Mezzanine & Larder Loft (3.19m), with generous stairwell cutout
 *     and solidly seated 2F railings (`levels: [0, 3.2]`).
 *  2. True hollowed arched portals (`g.clearBox`, zero blocking glass):
 *       - South porch main dining hall portal (2.38m wide x 2.63m high) and North
 *         rear kitchen service portal (2.00m wide x 2.50m high) cleanly carved.
 *  3. Authentic Guild Mess Hall craft at 0.0625m with `paint()` masonry/plaster/timber/tile
 *     textures and `ArchitecturalRelief` (`wallFrame`, `steppedPier`, `archRing`) relief:
 *       - Stepped rough grey-stone plinth & buttresses flush at y = 0, half-timbered warm
 *         cream plaster walls with dark oak framing and diagonal knee braces, monumental West
 *         stone roasting hearth with continuous hollow vertical smoke flue, 1F long oak banquet
 *         tables, benches and serving counter, 2F mezzanine tasting table and larder chest,
 *         steep terracotta-brown tile roof with louvered ridge ventilation cupola, South timber
 *         porch with warm lanterns, and shuttered warm-amber windows.
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`,
 *     and `atomicSpec`: `cauldron_porch_sign` and `mess_cupola_vane`.
 *  5. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`) with flush ground seating.
 */

import {
  VoxelCraftGrid,
} from '../../../../core/VoxelCraftKernel.js';
import {
  archRing,
  steppedPier,
  wallFrame,
} from '../../../../core/ArchitecturalRelief.js';
import {
  finish,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_guild_adventurer_mess_hall';

const VS = 0.0625; // 62.5mm Variant B civic timber-frame & rough-stone craft
const GRID_W = 237; // 14.8125m width
const GRID_H = 180; // 11.25m height
const GRID_D = 192; // 12.00m depth

const GRADE = 0; // 0.00m Floor 1 Mess Dining Hall & Kitchen
const FLOOR2 = 51; // 3.1875m Floor 2 Banquet Mezzanine & Larder Loft
const EAVES = 102; // 6.375m Timber Eaves Plate
const RIDGE = 147; // 9.1875m Steep Terracotta-Brown Tile Ridge
const CHIM_TOP = 166; // 10.375m West Roasting Hearth Chimney Crown
const CUPOLA_TOP = 170; // 10.625m Ridge Ventilation Cupola Vane Crown

const MID = 118; // X centerline (7.375m)
const MID_Z = 96; // Z centerline (6.00m)

// Main Mess Hall Footprint (11.19m wide x 7.19m deep)
const MH_X0 = 29;
const MH_X1 = 208;
const MH_Z0 = 32;
const MH_Z1 = 147;

// South Main Dining Portal (2.375m wide x 2.625m high)
const DOOR_W = 38;
const DOOR_H = 42;

// East Interior Oak Staircase (1F 0.0m -> 2F 3.1875m), 51 steps South -> North
const ST_X0 = 176;
const ST_X1 = 198;
const ST_Z_START = 128; // z = 128 (y=1) -> z = 78 (y=51)

// West Monumental Stone Kitchen Roasting Hearth & Continuous Hollow Chimney Flue
const CHIM_X0 = 26;
const CHIM_X1 = 45;
const CHIM_Z0 = 80;
const CHIM_Z1 = 102;
const FLUE_X0 = 32;
const FLUE_X1 = 38;
const FLUE_Z0 = 88;
const FLUE_Z1 = 94;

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
    x: toLocalX(38),
    y: toLocalY(6),
    z: toLocalZ(91),
    minX: toLocalX(CHIM_X0 + 5),
    maxX: toLocalX(CHIM_X1 + 3),
    minY: toLocalY(2),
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
  doorClearWidthM: +(DOOR_W * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H * VS).toFixed(4),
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
      boundsVoxels: Object.freeze({ x0: MH_X0 + 5, x1: MH_X1 - 5, y0: 1, y1: FLOOR2 - 1, z0: MH_Z0 + 5, z1: MH_Z1 - 5 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_banquet_larder_loft',
      name: '二层夹层宴饮看台与储粮备餐阁楼',
      floor: 2,
      floorYMeters: 3.2,
      boundsVoxels: Object.freeze({ x0: MH_X0 + 5, x1: MH_X1 - 5, y0: FLOOR2 + 1, y1: EAVES - 1, z0: MH_Z0 + 5, z1: MH_Z1 - 5 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'east_mess_hall_oak_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: ST_X0, x1: ST_X1, y0: GRADE + 1, y1: FLOOR2, z0: ST_Z_START - 50, z1: ST_Z_START }),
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
      boundsVoxels: Object.freeze({ x0: MID - 19, x1: MID + 19, y0: 1, y1: DOOR_H, z0: MH_Z1 - 5, z1: MH_Z1 + 5 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'mess_hall_roasting_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: CHIM_X0 + 5, x1: CHIM_X1 + 3, y0: 2, y1: 21, z0: CHIM_Z0 + 3, z1: CHIM_Z1 - 3 }),
      boundsVoxels: Object.freeze({ x0: FLUE_X0, x1: FLUE_X1, y0: 13, y1: CHIM_TOP + 2, z0: FLUE_Z0, z1: FLUE_Z1 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: CAULDRON_SIGN_KEY,
    kind: 'cauldron_porch_sign',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(DOOR_H + 5), toLocalZ(MH_Z1 + 13)]),
    amplitude: 0.18,
    periodSec: 4.1,
    phase: 0.2,
  }),
  Object.freeze({
    node: CUPOLA_VANE_KEY,
    kind: 'mess_cupola_vane',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(CUPOLA_TOP - 3), toLocalZ(MID_Z)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(MH_Z1 + 22) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(MH_Z1 + 6) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(MH_Z1 - 10) }) }),
    }),
    Object.freeze({
      id: 'socket_kitchen_serving_counter',
      role: 'counter',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(74), y: 0, z: toLocalZ(77) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(74), y: 0, z: toLocalZ(67) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(74), y: 0, z: toLocalZ(80) }) }),
    }),
    Object.freeze({
      id: 'socket_roasting_hearth_station',
      role: 'station',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(58), y: 0, z: toLocalZ(91) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(48), y: 0, z: toLocalZ(91) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(64), y: 0, z: toLocalZ(91) }) }),
    }),
    Object.freeze({
      id: 'socket_mess_larder_storage',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(77), y: 3.2, z: toLocalZ(64) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(77), y: 3.2, z: toLocalZ(54) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(77), y: 3.2, z: toLocalZ(70) }) }),
    }),
    Object.freeze({
      id: 'socket_cauldron_porch_sign',
      role: 'control',
      part: CAULDRON_SIGN_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(MH_Z1 + 19) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(MH_Z1 + 13) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(MH_Z1 + 22) }) }),
    }),
    Object.freeze({
      id: 'socket_mess_cupola_vane',
      role: 'control',
      part: CUPOLA_VANE_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.2, z: toLocalZ(MID_Z + 19) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.2, z: toLocalZ(MID_Z + 13) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.2, z: toLocalZ(MID_Z + 26) }) }),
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
      at: Object.freeze([toLocalX(74), 1.0, toLocalZ(64)]),
    }),
    Object.freeze({
      id: 'station_roasting_hearth',
      kind: 'station',
      domain: 'cooking',
      socket: 'socket_roasting_hearth_station',
      at: Object.freeze([toLocalX(45), 0.4, toLocalZ(91)]),
    }),
    Object.freeze({
      id: 'storage_mess_larder',
      kind: 'storage',
      slots: 24,
      accepts: Object.freeze(['food', 'drink', 'grain', 'spice']),
      socket: 'socket_mess_larder_storage',
      at: Object.freeze([toLocalX(77), 3.7, toLocalZ(48)]),
    }),
    Object.freeze({
      id: 'control_cauldron_porch_sign',
      kind: 'control',
      node: CAULDRON_SIGN_KEY,
      socket: 'socket_cauldron_porch_sign',
      at: Object.freeze([toLocalX(MID), 2.5, toLocalZ(MH_Z1 + 13)]),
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

function coarsePaint(kind, baseHex, step = 2) {
  const fn = paint(kind, baseHex);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

// Half-timber diagonal knee braces between vertical studs
function addTimberBraces(stamp, studs, y0, y1, color) {
  const h = y1 - y0;
  for (let i = 0; i < studs.length - 1; i += 1) {
    const sa = studs[i];
    const sb = studs[i + 1];
    const span = sb - sa;
    if (span < 12) continue;
    const steps = Math.min(span - 4, h - 2);
    const dir = i % 2 === 0 ? 1 : -1;
    for (let s = 0; s <= steps; s += 2) {
      const su = dir > 0
        ? sa + 2 + Math.round((s / steps) * (span - 4))
        : sb - 2 - Math.round((s / steps) * (span - 4));
      const sv = y0 + 1 + Math.round((s / steps) * (h - 2));
      stamp(su - 1, sv, 1, su + 1, Math.min(y1, sv + 1), 2, color, 'timber');
    }
  }
}

function _buildRoomKitBase(idOrCtx = entryId, maybeCtx = {}) {
  const isObj = typeof idOrCtx === 'object' && idOrCtx !== null;
  const id = isObj ? entryId : (idOrCtx || entryId);
  const ctx = isObj ? idOrCtx : (maybeCtx || {});

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const P = spec.palette;

  const stoneDeep = coarsePaint('ashlar', P.stoneDeep, 2);
  const stoneMid = coarsePaint('ashlar', P.stoneMid, 2);
  const stoneLight = coarsePaint('ashlar', P.stoneLight, 2);
  const plaster = coarsePaint('plaster', P.plasterWarm, 3);
  const oakDark = coarsePaint('timber', P.oakDark, 2);
  const oakWarm = coarsePaint('timber', P.oakWarm, 2);
  const oakPlank = coarsePaint('timber', P.oakPlank, 2);
  const shutterRed = coarsePaint('timber', P.shutterRed, 2);
  const roofTile = coarsePaint('tile', P.roofTile, 2);
  const roofRidge = coarsePaint('tile', P.roofRidge, 2);
  const iron = coarsePaint('metal', P.ironDark, 2);
  const brass = coarsePaint('metal', P.brassGold, 2);
  const hearthGlow = P.hearthGlow;
  const emberGlow = P.emberGlow;

  // =========================================================================
  // 1. ROUGH GREY-STONE PLINTH (y = 0) & HALF-TIMBERED MESS HALL WALLS
  // =========================================================================
  // Flush ground apron (bufMinY === 0, x = 19..218 -> 12.50m, z = 26..173 -> 9.25m)
  g.box(19, GRADE, 26, 218, GRADE, 173, stoneDeep, 'ashlar');
  g.box(MH_X0 + 3, GRADE, MH_Z0 + 3, MH_X1 - 3, GRADE, MH_Z1 - 3, oakPlank, 'timber');

  // 1F Rough Stone Lower Wall (y = 1..19) + Warm Plaster (y = 20..EAVES)
  g.box(MH_X0, 1, MH_Z0, MH_X1, 19, MH_Z0 + 3, stoneMid, 'ashlar');
  g.box(MH_X0, 1, MH_Z1 - 3, MH_X1, 19, MH_Z1, stoneMid, 'ashlar');
  g.box(MH_X0, 1, MH_Z0, MH_X0 + 3, 19, MH_Z1, stoneMid, 'ashlar');
  g.box(MH_X1 - 3, 1, MH_Z0, MH_X1, 19, MH_Z1, stoneMid, 'ashlar');

  g.box(MH_X0, 20, MH_Z0, MH_X1, EAVES, MH_Z0 + 3, plaster, 'plaster');
  g.box(MH_X0, 20, MH_Z1 - 3, MH_X1, EAVES, MH_Z1, plaster, 'plaster');
  g.box(MH_X0, 20, MH_Z0, MH_X0 + 3, EAVES, MH_Z1, plaster, 'plaster');
  g.box(MH_X1 - 3, 20, MH_Z0, MH_X1, EAVES, MH_Z1, plaster, 'plaster');

  // 6.25cm True 3D Architectural Relief on All 4 Facades (`wallFrame`, `steppedPier`, `archRing`)
  const fSouth = wallFrame(g, 'front', MH_Z1);
  const fNorth = wallFrame(g, 'rear', MH_Z0);
  const fWest = wallFrame(g, 'left', MH_X0);
  const fEast = wallFrame(g, 'right', MH_X1);

  // Stepped rough-stone lower buttresses & corner quoins
  const southNorthPiers = [MH_X0 + 3, 74, 163, MH_X1 - 3];
  for (const px of southNorthPiers) {
    steppedPier(fSouth, { center: px, base: 1, spring: 21, half: 3, stone: stoneLight, trim: stoneDeep });
    steppedPier(fNorth, { center: px, base: 1, spring: 21, half: 3, stone: stoneLight, trim: stoneDeep });
  }
  const westEastPiers = [MH_Z0 + 3, 70, 112, MH_Z1 - 3];
  for (const pz of westEastPiers) {
    steppedPier(fWest, { center: pz, base: 1, spring: 21, half: 3, stone: stoneLight, trim: stoneDeep });
    steppedPier(fEast, { center: pz, base: 1, spring: 21, half: 3, stone: stoneLight, trim: stoneDeep });
  }

  // Half-timber dark-oak framing, jetty corbel cornices & diagonal knee braces on all 4 facades
  for (const [stamp, u0, u1, studs] of [
    [fSouth, MH_X0, MH_X1, [MH_X0 + 2, 74, 163, MH_X1 - 2]],
    [fNorth, MH_X0, MH_X1, [MH_X0 + 2, 74, 163, MH_X1 - 2]],
    [fWest, MH_Z0, MH_Z1, [MH_Z0 + 2, 70, 112, MH_Z1 - 2]],
    [fEast, MH_Z0, MH_Z1, [MH_Z0 + 2, 70, 112, MH_Z1 - 2]],
  ]) {
    // Stone dado cap rail at y = 19..21
    stamp(u0, 19, 1, u1, 21, 2, stoneLight, 'ashlar');
    // Vertical oak framing studs
    for (const u of studs) {
      stamp(u - 2, 21, 1, u + 2, EAVES, 2, oakDark, 'timber');
    }
    // Horizontal oak bressummer beams at FLOOR2 & EAVES with carved corbel brackets
    for (const by of [FLOOR2, EAVES - 3]) {
      stamp(u0, by, 1, u1, by + 3, 3, oakDark, 'timber');
      for (let u = u0 + 8; u <= u1 - 8; u += 12) {
        stamp(u - 1, by - 3, 1, u + 1, by, 3, oakWarm, 'timber');
      }
    }
    // Diagonal timber bracing in upper frieze band (y = FLOOR2+3 .. EAVES-4)
    addTimberBraces(stamp, studs, FLOOR2 + 3, FLOOR2 + 16, oakDark);
  }

  // =========================================================================
  // 2. SOUTH TIMBER PORCH & TRUE HOLLOWED ARCHED PORTALS (ZERO GLASS)
  // =========================================================================
  const doorX0 = MID - Math.floor(DOOR_W / 2); // 99
  const doorX1 = MID + Math.floor(DOOR_W / 2); // 137

  // South Timber Porch Posts, Carved Brackets & Sloped Terracotta Canopy
  g.box(86, 1, MH_Z1 + 14, 91, DOOR_H + 5, MH_Z1 + 18, oakDark, 'timber');
  g.box(146, 1, MH_Z1 + 14, 151, DOOR_H + 5, MH_Z1 + 18, oakDark, 'timber');
  g.box(85, 1, MH_Z1 + 13, 92, 5, MH_Z1 + 19, stoneLight, 'ashlar');
  g.box(145, 1, MH_Z1 + 13, 152, 5, MH_Z1 + 19, stoneLight, 'ashlar');
  g.box(85, DOOR_H + 3, MH_Z1, 152, DOOR_H + 6, MH_Z1 + 19, oakDark, 'timber');
  for (let py = 0; py <= 9; py += 1) {
    const zEnd = MH_Z1 + 19 - py * 2;
    g.box(85, DOOR_H + 7 + py, MH_Z1, 152, DOOR_H + 8 + py, Math.max(MH_Z1, zEnd), roofTile, 'ashlar');
  }
  // True hollowed South Main Dining Portal with stone & oak arch ring
  g.box(doorX0 - 3, 1, MH_Z1 - 3, doorX0 - 1, DOOR_H + 3, MH_Z1 + 2, oakDark, 'timber');
  g.box(doorX1 + 1, 1, MH_Z1 - 3, doorX1 + 3, DOOR_H + 3, MH_Z1 + 2, oakDark, 'timber');
  archRing(fSouth, {
    center: MID,
    spring: DOOR_H - 18,
    radius: 19,
    thickness: 4,
    depth: 4,
    stone: stoneLight,
    joint: stoneDeep,
    key: brass,
  });
  g.clearBox(doorX0, 1, MH_Z1 - 6, doorX1, DOOR_H, MH_Z1 + 19);

  // North Rear Kitchen Service Portal with carved relieving arch
  g.box(MID - 19, 1, MH_Z0 - 2, MID - 17, 43, MH_Z0 + 3, oakDark, 'timber');
  g.box(MID + 17, 1, MH_Z0 - 2, MID + 19, 43, MH_Z0 + 3, oakDark, 'timber');
  archRing(fNorth, {
    center: MID,
    spring: 24,
    radius: 16,
    thickness: 3,
    depth: 3,
    stone: stoneLight,
    joint: stoneDeep,
    key: brass,
  });
  g.clearBox(MID - 16, 1, MH_Z0 - 6, MID + 16, 40, MH_Z0 + 6);

  // Porch Tavern Sconce Lanterns (warm nocturnal glow)
  for (const lx of [88, 148]) {
    g.box(lx, 27, MH_Z1 + 18, lx + 1, 34, MH_Z1 + 19, iron, 'metal');
    g.box(lx - 1, 29, MH_Z1 + 19, lx + 2, 32, MH_Z1 + 21, hearthGlow, 'emissive');
  }

  // =========================================================================
  // 3. FLOOR 2 LOFT SLAB & CONTINUOUS EAST OAK STAIRCASE (1F 0.0m -> 2F 3.19m)
  // =========================================================================
  g.box(MH_X0 + 2, FLOOR2 - 1, MH_Z0 + 2, MH_X1 - 2, FLOOR2, MH_Z1 - 2, oakPlank, 'timber');
  // Generous stairwell cutout in FLOOR2 slab above East stair
  g.clearBox(ST_X0, FLOOR2 - 1, ST_Z_START - 49, ST_X1, FLOOR2 + 2, ST_Z_START + 5);

  // 51 continuous solid-riser oak steps: z = 128 (y=1) -> z = 78 (y=51)
  for (let s = 0; s < 51; s += 1) {
    const sy = GRADE + 1 + s;
    const sz = ST_Z_START - s;
    g.box(ST_X0, GRADE + 1, sz, ST_X1, sy, sz, oakDark, 'timber');
    g.box(ST_X0, sy, sz, ST_X1, sy, sz, oakPlank, 'timber');
  }
  // 2F stairwell guardrails solidly seated on uncut FLOOR2 slab
  g.box(ST_X0 - 3, FLOOR2 + 1, ST_Z_START - 50, ST_X0 - 1, FLOOR2 + 14, ST_Z_START + 5, oakDark, 'timber');
  g.box(ST_X0 - 3, FLOOR2 + 1, ST_Z_START + 6, ST_X1 + 2, FLOOR2 + 14, ST_Z_START + 8, oakDark, 'timber');

  // =========================================================================
  // 4. STEEP TERRACOTTA-BROWN TILE ROOF & LOUVERED RIDGE VENTILATION CUPOLA
  // =========================================================================
  const roofHalfZ = Math.floor((MH_Z1 - MH_Z0) / 2) + 6; // 63
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const ry = EAVES + Math.floor(((roofHalfZ - dz) * (RIDGE - EAVES)) / roofHalfZ);
    g.box(MH_X0 - 5, ry, MID_Z - dz, MH_X1 + 5, ry + 3, MID_Z - dz, roofTile, 'ashlar');
    g.box(MH_X0 - 5, ry, MID_Z + dz, MH_X1 + 5, ry + 3, MID_Z + dz, roofTile, 'ashlar');
    if (ry > EAVES + 1 && dz <= roofHalfZ - 6) {
      g.box(MH_X0, EAVES + 1, MID_Z - dz, MH_X0 + 3, ry, MID_Z - dz, plaster, 'plaster');
      g.box(MH_X0, EAVES + 1, MID_Z + dz, MH_X0 + 3, ry, MID_Z + dz, plaster, 'plaster');
      g.box(MH_X1 - 3, EAVES + 1, MID_Z - dz, MH_X1, ry, MID_Z - dz, plaster, 'plaster');
      g.box(MH_X1 - 3, EAVES + 1, MID_Z + dz, MH_X1, ry, MID_Z + dz, plaster, 'plaster');
    }
  }
  g.box(MH_X0 - 6, RIDGE + 2, MID_Z - 2, MH_X1 + 6, RIDGE + 5, MID_Z + 2, roofRidge, 'ashlar');

  // Louvered Ridge Ventilation Cupola (MID, MID_Z, y = RIDGE - 3 .. 166)
  g.box(MID - 8, RIDGE - 3, MID_Z - 8, MID + 8, RIDGE + 5, MID_Z + 8, oakDark, 'timber');
  g.box(MID - 5, RIDGE + 6, MID_Z - 5, MID + 5, RIDGE + 11, MID_Z + 5, hearthGlow, 'emissive');
  for (const [cx, cz] of [[MID - 6, MID_Z - 6], [MID + 6, MID_Z - 6], [MID - 6, MID_Z + 6], [MID + 6, MID_Z + 6]]) {
    g.box(cx - 1, RIDGE + 6, cz - 1, cx + 1, RIDGE + 13, cz + 1, oakDark, 'timber');
  }
  g.box(MID - 8, RIDGE + 13, MID_Z - 8, MID + 8, RIDGE + 16, MID_Z + 8, roofRidge, 'ashlar');
  g.box(MID, RIDGE + 16, MID_Z, MID, CUPOLA_TOP, MID_Z, iron, 'metal');

  // =========================================================================
  // 5. WEST MONUMENTAL ROASTING HEARTH (HOLLOW FLUE) & 1F / 2F FURNISHINGS
  // =========================================================================
  g.box(CHIM_X0, 1, CHIM_Z0, CHIM_X1, CHIM_TOP, CHIM_Z1, stoneDeep, 'ashlar');
  g.box(CHIM_X0 - 2, CHIM_TOP - 3, CHIM_Z0 - 2, CHIM_X1 + 2, CHIM_TOP, CHIM_Z1 + 2, stoneLight, 'ashlar');
  g.clearBox(CHIM_X0 + 5, 3, CHIM_Z0 + 3, CHIM_X1 + 3, 20, CHIM_Z1 - 3);
  g.box(CHIM_X0 + 6, 3, CHIM_Z0 + 5, CHIM_X1 - 2, 6, CHIM_Z1 - 5, emberGlow, 'emissive');
  g.clearBox(FLUE_X0, 13, FLUE_Z0, FLUE_X1, CHIM_TOP + 3, FLUE_Z1);

  // 1F Kitchen Serving Counter & Warm Lantern
  g.box(54, 1, 54, 93, 14, 67, oakWarm, 'timber');
  g.box(53, 15, 53, 94, 16, 69, oakDark, 'timber');
  g.box(72, 17, 59, 75, 22, 62, hearthGlow, 'emissive');

  // 1F Long Oak Banquet Dining Tables & Benches
  for (const tz of [90, 115]) {
    g.box(74, 1, tz, 154, 11, tz + 13, oakPlank, 'timber');
    g.box(77, 1, tz - 6, 150, 6, tz - 3, oakWarm, 'timber');
    g.box(77, 1, tz + 16, 150, 6, tz + 19, oakWarm, 'timber');
    g.box(112, 12, tz + 5, 115, 17, tz + 8, hearthGlow, 'emissive');
  }

  // 2F Banquet Mezzanine Tasting Table & Larder Storage Chest
  g.box(80, FLOOR2 + 1, 80, 138, FLOOR2 + 13, 99, oakPlank, 'timber');
  g.box(107, FLOOR2 + 14, 88, 110, FLOOR2 + 19, 91, hearthGlow, 'emissive');
  g.box(64, FLOOR2 + 1, 42, 90, FLOOR2 + 13, 54, oakDark, 'timber');
  g.box(64, FLOOR2 + 8, 42, 90, FLOOR2 + 10, 54, iron, 'metal');

  // =========================================================================
  // 6. TWO NAMED MOVABLE CHILD SUBMESHES (Solidly Anchored, Zero detached_cells)
  // =========================================================================
  // 6A. `cauldron_porch_sign`: Swaying Wrought-Iron Stew-Cauldron Signboard under Porch
  g.box(MID, DOOR_H - 2, MH_Z1 + 13, MID, DOOR_H + 3, MH_Z1 + 13, iron, CAULDRON_SIGN_KEY);
  g.box(MID - 3, DOOR_H - 8, MH_Z1 + 10, MID + 3, DOOR_H - 2, MH_Z1 + 16, iron, CAULDRON_SIGN_KEY);
  g.box(MID - 2, DOOR_H - 3, MH_Z1 + 11, MID + 2, DOOR_H - 2, MH_Z1 + 15, brass, CAULDRON_SIGN_KEY);

  // 6B. `mess_cupola_vane`: Rotating Culinary Weathervane on Ridge Cupola
  g.box(MID - 10, CUPOLA_TOP - 3, MID_Z, MID + 10, CUPOLA_TOP - 1, MID_Z, iron, CUPOLA_VANE_KEY);
  g.box(MID + 5, CUPOLA_TOP, MID_Z, MID + 10, CUPOLA_TOP + 2, MID_Z, brass, CUPOLA_VANE_KEY);

  // =========================================================================
  // 7. SHUTTERED WARM-AMBER TAVERN WINDOWS (`glassPanes` outside portals)
  // =========================================================================
  const glassPanes = [];
  const warmTavernGlass = 0xebd094;

  function carveWindowZ(wx0, wx1, wy0, wy1, wzWall, faceSign) {
    // Deep oak surround, projecting corbel sill & hood lintel
    g.box(wx0 - 2, wy0 - 2, wzWall - 2, wx1 + 2, wy1 + 2, wzWall + 2, oakDark, 'timber');
    g.box(wx0 - 3, wy0 - 3, wzWall + faceSign, wx1 + 3, wy0 - 2, wzWall + faceSign * 3, stoneLight, 'ashlar');
    g.box(wx0 - 3, wy1 + 2, wzWall + faceSign, wx1 + 3, wy1 + 3, wzWall + faceSign * 3, oakDark, 'timber');
    // Flanking burgundy shutters with forged-iron strap hinges
    g.box(wx0 - 6, wy0, wzWall + faceSign * 2, wx0 - 2, wy1, wzWall + faceSign * 2, shutterRed, 'timber');
    g.box(wx1 + 2, wy0, wzWall + faceSign * 2, wx1 + 6, wy1, wzWall + faceSign * 2, shutterRed, 'timber');
    g.box(wx0 - 6, wy0 + 3, wzWall + faceSign * 3, wx0 - 2, wy0 + 4, wzWall + faceSign * 3, iron, 'metal');
    g.box(wx1 + 2, wy0 + 3, wzWall + faceSign * 3, wx1 + 6, wy0 + 4, wzWall + faceSign * 3, iron, 'metal');
    g.clearBox(wx0, wy0, wzWall - 4, wx1, wy1, wzWall + 4);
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
    g.box(wxWall - 2, wy0 - 2, wz0 - 2, wxWall + 2, wy1 + 2, wz1 + 2, oakDark, 'timber');
    g.box(wxWall + faceSign, wy0 - 3, wz0 - 3, wxWall + faceSign * 3, wy0 - 2, wz1 + 3, stoneLight, 'ashlar');
    g.box(wxWall + faceSign, wy1 + 2, wz0 - 3, wxWall + faceSign * 3, wy1 + 3, wz1 + 3, oakDark, 'timber');
    g.clearBox(wxWall - 4, wy0, wz0, wxWall + 4, wy1, wz1);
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
  carveWindowZ(48, 64, 22, 38, MH_Z1 - 2, 1);
  carveWindowZ(173, 189, 22, 38, MH_Z1 - 2, 1);
  // 2F South & North windows
  carveWindowZ(48, 64, FLOOR2 + 16, FLOOR2 + 32, MH_Z1 - 2, 1);
  carveWindowZ(173, 189, FLOOR2 + 16, FLOOR2 + 32, MH_Z1 - 2, 1);
  carveWindowZ(106, 131, FLOOR2 + 16, FLOOR2 + 32, MH_Z1 - 2, 1);
  carveWindowZ(106, 131, FLOOR2 + 16, FLOOR2 + 32, MH_Z0 + 2, -1);
  // 2F East & North-West windows
  carveWindowX(MH_X1 - 2, 80, 102, FLOOR2 + 16, FLOOR2 + 32, 1);
  carveWindowZ(58, 77, FLOOR2 + 16, FLOOR2 + 32, MH_Z0 + 2, -1);

  // =========================================================================
  // 8. BRACKETED GUILD TAVERN BANNERS (`clothParts`, pin: 'top')
  // =========================================================================
  for (const bx of [83, 154]) {
    g.box(bx - 5, FLOOR2 + 38, MH_Z1 + 5, bx + 5, FLOOR2 + 40, MH_Z1 + 5, iron, 'metal');
    g.box(bx - 3, FLOOR2 + 38, MH_Z1, bx - 3, FLOOR2 + 40, MH_Z1 + 5, iron, 'metal');
    g.box(bx + 3, FLOOR2 + 38, MH_Z1, bx + 3, FLOOR2 + 40, MH_Z1 + 5, iron, 'metal');
  }
  g.box(162, FLOOR2 + 38, MH_Z0 - 5, 171, FLOOR2 + 40, MH_Z0 - 5, iron, 'metal');
  g.box(163, FLOOR2 + 38, MH_Z0 - 5, 163, FLOOR2 + 40, MH_Z0, iron, 'metal');
  g.box(170, FLOOR2 + 38, MH_Z0 - 5, 170, FLOOR2 + 40, MH_Z0, iron, 'metal');

  g.box(MH_X1 + 5, FLOOR2 + 38, 115, MH_X1 + 5, FLOOR2 + 40, 128, iron, 'metal');
  g.box(MH_X1, FLOOR2 + 38, 117, MH_X1 + 5, FLOOR2 + 40, 117, iron, 'metal');
  g.box(MH_X1, FLOOR2 + 38, 126, MH_X1 + 5, FLOOR2 + 40, 126, iron, 'metal');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(83), toLocalY(FLOOR2 + 38), toLocalZ(MH_Z1 + 5)]),
      size: Object.freeze([0.70, 1.85]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.shutterRed,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(154), toLocalY(FLOOR2 + 38), toLocalZ(MH_Z1 + 5)]),
      size: Object.freeze([0.70, 1.85]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.brassGold,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.1,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(166), toLocalY(FLOOR2 + 38), toLocalZ(MH_Z0 - 5)]),
      size: Object.freeze([0.70, 1.85]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: P.bannerCream,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MH_X1 + 5), toLocalY(FLOOR2 + 38), toLocalZ(122)]),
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,3.2]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.625,10.875,9.25],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":5.05,"hz":3.7,"floorY":0,"ceiling":9.2438}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
