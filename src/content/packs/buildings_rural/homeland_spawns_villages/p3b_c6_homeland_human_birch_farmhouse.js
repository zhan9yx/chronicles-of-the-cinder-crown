/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p3b_c6_homeland_human_birch_farmhouse.js
 * Phase 3B (Wave P3B26 Seat 4) Reworked Homeland Spawns & Villages Module:
 * `c6_homeland_human_birch_farmhouse` - 白桦农舍
 * (White-Birch Homestead Farmhouse).
 *
 * Phase 3B Repairs & White-Birch Farmhouse Preservation:
 *  1. Complete fix for `levels_disconnected`:
 *       - Continuous 1.50m-wide 32-step solid-riser honey-birch staircase along the
 *         North-East interior bay ascending from Floor 1 Hearth Living & Kitchen Hall
 *         (0.00m) directly to Floor 2 Birch Loft Bedroom & Grain Store (3.20m), with
 *         full-height stairwell clearance (>= 3.00m headroom) and solidly seated 2F
 *         guardrails (`levels: [0, 3.2]`).
 *  2. True hollowed portals (`g.clearBox`, zero blocking glass):
 *       - South timber porch main entrance portal (2.00m wide x 2.50m high) and North
 *         backyard garden doorway (1.80m wide x 2.40m high), cleanly carved with zero glass.
 *  3. Authentic Morningstar Valley White-Birch Farmhouse craft & nocturnal hearth glow:
 *       - Cobblestone plinth flush at y = 0, pale white-birch timber framing with dark
 *         bark flecks and warm cream plaster infill, steep golden-thatch & terracotta-ridge
 *         gable roof, West brick-and-cobble hearth with continuous hollow smoke flue,
 *         South birch porch with window flower boxes, East open-post hay & firewood lean-to
 *         shed, forest-green shuttered warm-amber windows, and nocturnal hearth/lantern glow.
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`,
 *     and `atomicSpec`:
 *       - `birch_porch_lantern`: swaying wrought-iron homestead lantern hanging beneath
 *         the South birch porch gable tie-beam.
 *       - `farmhouse_rooster_vane`: rotating brass rooster weathervane crowning the
 *         West ridge finial.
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

export const entryId = 'c6_homeland_human_birch_farmhouse';

const VS = 0.10; // 100mm Morningstar Valley homestead craft
const GRID_W = 148; // 14.80m width (main birch farmhouse + east hay & firewood lean-to shed)
const GRID_H = 104; // 10.40m height
const GRID_D = 120; // 12.00m depth

const GRADE = 0; // 0.00m Floor 1 Hearth Living & Kitchen Hall
const FLOOR2 = 32; // 3.20m Floor 2 Birch Loft Bedroom & Grain Store
const EAVES = 62; // 6.20m Birch Timber Eaves Plate
const RIDGE = 90; // 9.00m Steep Golden-Thatch Roof Ridge
const CHIM_TOP = 100; // 10.00m West Brick-and-Cobble Chimney Crown

const MID = 74; // Grid X centerline (7.40m)
const MID_Z = 60; // Grid Z centerline (6.00m)

// Main Birch Farmhouse Footprint (8.60m wide x 7.20m deep)
const FH_X0 = 18;
const FH_X1 = 104;
const FH_Z0 = 20;
const FH_Z1 = 92;
const FH_MID = 61; // Main farmhouse X centerline

// East Open-Post Hay & Firewood Lean-To Shed (2.80m wide wing attached at x = 104..132)
const SHED_X0 = 104;
const SHED_X1 = 132;
const SHED_Z0 = 26;
const SHED_Z1 = 86;

// South Main Homestead Portal (2.00m wide x 2.50m high)
const DOOR_W = 20;
const DOOR_H = 25;

// North-East Interior Honey-Birch Staircase (1F 0.0m -> 2F 3.2m), 32 steps South -> North
const ST_X0 = 86;
const ST_X1 = 100;
const ST_Z_START = 66; // z = 66 (y=1) -> z = 35 (y=32)

// West Brick-and-Cobble Hearth & Continuous Hollow Chimney Flue
const CHIM_X0 = 14;
const CHIM_X1 = 26;
const CHIM_Z0 = 48;
const CHIM_Z1 = 62;
const FLUE_X0 = 18;
const FLUE_X1 = 22;
const FLUE_Z0 = 53;
const FLUE_Z1 = 57;

// Movable child submesh keys
const PORCH_LANTERN_KEY = 'birch_porch_lantern';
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

const HOMESTEAD_HEARTH_SPEC = Object.freeze({
  id: 'birch_farmhouse_hearth',
  roomId: 'ground_hearth_living_and_kitchen_hall',
  kind: 'morningstar_farmhouse_hearth',
  firebox: Object.freeze({
    x: toLocalX(22),
    y: toLocalY(4),
    z: toLocalZ(55),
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
    x: toLocalX(20),
    y: toLocalY(CHIM_TOP + 2),
    z: toLocalZ(55),
  }),
});

export const spec = Object.freeze({
  id: entryId,
  name: '白桦农舍',
  nameEn: 'White-Birch Homestead Farmhouse',
  buildingRole: 'homeland_spawn_dwelling',
  polityId: 'kingdom_morningstar',
  isW01: true,
  isHouse: true,
  stories: 2,
  plan: Object.freeze([FH_X0, SHED_X1, FH_Z0, FH_Z1]),
  grade: GRADE,
  plate: EAVES,
  treads: 32,
  origin: Object.freeze([0, 0]),
  span: Object.freeze([GRID_W, GRID_H, GRID_D]),
  minY: 0,
  doorW: +(DOOR_W * VS).toFixed(4),
  doorH: +(DOOR_H * VS).toFixed(4),
});

export const facadePlan = Object.freeze({
  assetId: entryId,
  style: 'morningstar_white_birch_farmhouse',
  a: FH_X0,
  b: SHED_X1,
  c: FH_Z0,
  d: FH_Z1,
  mid: FH_MID,
  grade: GRADE,
  plate: EAVES,
  faces: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'white_birch_timber_porch_with_hanging_lantern_and_flower_boxes',
        'green_shuttered_warm_amber_farmhouse_windows',
        'golden_thatch_gable_roof_with_terracotta_ridge_and_rooster_vane',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'north_backyard_garden_doorway_and_cobble_threshold',
        'birch_half_timbered_plaster_facade_with_shuttered_loft_windows',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'west_brick_and_cobble_hearth_chimney_with_hollow_flue',
        'birch_bargeboard_gable_and_stacked_kindling',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'east_covered_hay_bale_and_firewood_lean_to_shed',
        'sloped_golden_thatch_canopy_on_birch_posts',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  assetId: entryId,
  interiorMode: 'procedural',
  interiorRoomType: 'homeland_birch_farmhouse',
  walkable: true,
  stories: 2,
  floors: Object.freeze([0, 3.2]),
  storyHeightsMeters: Object.freeze([3.2, 3.0]),
  facilities: Object.freeze({
    hearths: Object.freeze([HOMESTEAD_HEARTH_SPEC]),
  }),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  doorBaseY: GRADE,
  door: Object.freeze({
    cellX: FH_MID,
    cellY: GRADE + 1,
    cellZ: FH_Z1,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  plan: Object.freeze({
    a: FH_X0,
    b: SHED_X1,
    c: FH_Z0,
    d: FH_Z1,
    mid: FH_MID,
    grade: GRADE,
    plate: EAVES,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_hearth_living_and_kitchen_hall',
      name: '一层暖炉起居与农家餐厨厅',
      floor: 1,
      floorYMeters: 0,
      boundsVoxels: Object.freeze({ x0: FH_X0 + 3, x1: FH_X1 - 3, y0: 1, y1: FLOOR2 - 1, z0: FH_Z0 + 3, z1: FH_Z1 - 3 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'upper_birch_loft_bedroom_and_grain_store',
      name: '二层白桦阁楼寝室与储粮层',
      floor: 2,
      floorYMeters: 3.2,
      boundsVoxels: Object.freeze({ x0: FH_X0 + 3, x1: FH_X1 - 3, y0: FLOOR2 + 1, y1: EAVES - 1, z0: FH_Z0 + 3, z1: FH_Z1 - 3 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'northeast_birch_loft_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: ST_X0, x1: ST_X1, y0: GRADE + 1, y1: FLOOR2, z0: ST_Z_START - 31, z1: ST_Z_START }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'birch_farmhouse_south_portal',
      face: 'south',
      floor: 1,
      clearWidthMeters: +(DOOR_W * VS).toFixed(4),
      clearHeightMeters: +(DOOR_H * VS).toFixed(4),
      boundsVoxels: Object.freeze({ x0: FH_MID - 10, x1: FH_MID + 10, y0: 1, y1: DOOR_H, z0: FH_Z1 - 3, z1: FH_Z1 + 3 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'birch_farmhouse_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: CHIM_X0 + 3, x1: CHIM_X1 + 2, y0: 1, y1: 13, z0: CHIM_Z0 + 2, z1: CHIM_Z1 - 2 }),
      boundsVoxels: Object.freeze({ x0: FLUE_X0, x1: FLUE_X1, y0: 8, y1: CHIM_TOP + 1, z0: FLUE_Z0, z1: FLUE_Z1 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: PORCH_LANTERN_KEY,
    kind: 'birch_porch_lantern',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(FH_MID), toLocalY(DOOR_H + 5), toLocalZ(FH_Z1 + 11)]),
    amplitude: 0.16,
    periodSec: 4.4,
    phase: 0.2,
  }),
  Object.freeze({
    node: ROOSTER_VANE_KEY,
    kind: 'farmhouse_rooster_vane',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(FH_X0 + 2), toLocalY(RIDGE + 4), toLocalZ(MID_Z - 4)]),
    amplitude: 0.72,
    periodSec: 7.6,
    phase: 1.0,
  }),
]);

export const furnishingMeta = Object.freeze({
  buildingRole: 'homeland_spawn_dwelling',
  storageProfile: Object.freeze({
    kind: 'homeland_farmhouse_chest',
    slots: 16,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'socket_farmhouse_south_portal',
      role: 'entrance',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(FH_MID), y: 0, z: toLocalZ(FH_Z1 + 14) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(FH_MID), y: 0, z: toLocalZ(FH_Z1 + 4) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(FH_MID), y: 0, z: toLocalZ(FH_Z1 - 6) }) }),
    }),
    Object.freeze({
      id: 'socket_homestead_hearth_station',
      role: 'station',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(36), y: 0, z: toLocalZ(55) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(29), y: 0, z: toLocalZ(55) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(40), y: 0, z: toLocalZ(55) }) }),
    }),
    Object.freeze({
      id: 'socket_farmhouse_pantry_counter',
      role: 'counter',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(44), y: 0, z: toLocalZ(38) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(44), y: 0, z: toLocalZ(32) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(44), y: 0, z: toLocalZ(42) }) }),
    }),
    Object.freeze({
      id: 'socket_birch_loft_chest_storage',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(62), y: 3.2, z: toLocalZ(38) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(62), y: 3.2, z: toLocalZ(32) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(62), y: 3.2, z: toLocalZ(42) }) }),
    }),
    Object.freeze({
      id: 'socket_birch_porch_lantern',
      role: 'control',
      part: PORCH_LANTERN_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(FH_MID), y: 0, z: toLocalZ(FH_Z1 + 14) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(FH_MID), y: 0, z: toLocalZ(FH_Z1 + 11) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(FH_MID), y: 0, z: toLocalZ(FH_Z1 + 16) }) }),
    }),
    Object.freeze({
      id: 'socket_farmhouse_rooster_vane',
      role: 'control',
      part: ROOSTER_VANE_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(FH_X0 + 2), y: 3.2, z: toLocalZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(FH_X0 + 2), y: 3.2, z: toLocalZ(MID_Z - 4) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(FH_X0 + 6), y: 3.2, z: toLocalZ(MID_Z) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_birch_farmhouse_south',
      kind: 'door',
      socket: 'socket_farmhouse_south_portal',
      at: Object.freeze([toLocalX(FH_MID), 0, toLocalZ(FH_Z1)]),
    }),
    Object.freeze({
      id: 'station_homestead_hearth',
      kind: 'station',
      domain: 'cooking',
      socket: 'socket_homestead_hearth_station',
      at: Object.freeze([toLocalX(27), 0.4, toLocalZ(55)]),
    }),
    Object.freeze({
      id: 'counter_farmhouse_pantry',
      kind: 'counter',
      socket: 'socket_farmhouse_pantry_counter',
      at: Object.freeze([toLocalX(44), 0.9, toLocalZ(28)]),
    }),
    Object.freeze({
      id: 'storage_birch_loft_chest',
      kind: 'storage',
      slots: 16,
      accepts: Object.freeze(['food', 'grain', 'material', 'provision']),
      socket: 'socket_birch_loft_chest_storage',
      at: Object.freeze([toLocalX(62), 3.7, toLocalZ(28)]),
    }),
    Object.freeze({
      id: 'control_birch_porch_lantern',
      kind: 'control',
      node: PORCH_LANTERN_KEY,
      socket: 'socket_birch_porch_lantern',
      at: Object.freeze([toLocalX(FH_MID), toLocalY(DOOR_H + 5), toLocalZ(FH_Z1 + 11)]),
    }),
    Object.freeze({
      id: 'control_farmhouse_rooster_vane',
      kind: 'control',
      node: ROOSTER_VANE_KEY,
      socket: 'socket_farmhouse_rooster_vane',
      at: Object.freeze([toLocalX(FH_X0 + 2), toLocalY(RIDGE + 4), toLocalZ(MID_Z - 4)]),
    }),
  ]),
});

const PALETTE = Object.freeze({
  // Cobblestone foundation & brick hearth chimney
  cobbleDark: 0x6c6b66,
  cobbleMid: 0x8a877f,
  cobbleLight: 0xa6a195,
  chimneyBrick: 0x9c5a44,
  chimneyMortar: 0xbcb3a4,

  // White-birch timber framing & warm cream plaster
  birchBark: 0xe2ddd2,
  birchFleck: 0x5c5349,
  birchHoney: 0xc9a875,
  birchDark: 0x8f6c43,
  timberOak: 0x6e4d2e,
  plasterCream: 0xf0e9da,
  plasterWarm: 0xe4dac6,

  // Forest-green shutters, golden thatch roof & terracotta ridge
  shutterGreen: 0x4d7354,
  shutterDark: 0x37543d,
  thatchGold: 0xc49c54,
  thatchMid: 0xa88240,
  thatchDark: 0x7d5e2d,
  terracottaRidge: 0xa65038,

  // Garden flower boxes, hay bales, grain sacks & warm hearth/lantern glow
  foliage: 0x4b7d42,
  flowerRed: 0xd15454,
  flowerYellow: 0xe6be45,
  hayBale: 0xd9b864,
  sackLinen: 0xc9bc9d,
  ironDark: 0x383a3c,
  brassGold: 0xdca944,
  emberGlow: 0xff8c2b,
  lanternGlow: 0xffd580,
  quiltGreen: 0x4f7854,
  pillowCream: 0xf4eee0,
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

function buildFarmWindow(g, face, wallPos, centerU, yBot, halfW, height, panes, withFlowerBox = false) {
  const yTop = yBot + height;
  if (face === 'south' || face === 'north') {
    const zIn = face === 'south' ? wallPos - 2 : wallPos;
    const zOut = face === 'south' ? wallPos : wallPos + 2;
    const zTrim = face === 'south' ? wallPos + 1 : wallPos - 1;
    g.clearBox(centerU - halfW + 1, yBot + 1, zIn, centerU + halfW - 1, yTop - 1, zOut);
    g.box(centerU - halfW - 1, yBot - 1, zIn, centerU + halfW + 1, yBot, zTrim, PALETTE.birchDark, 'timber');
    g.box(centerU - halfW - 1, yTop, zIn, centerU + halfW + 1, yTop + 1, zTrim, PALETTE.birchDark, 'timber');
    g.box(centerU - halfW, yBot, zIn, centerU - halfW, yTop, zOut, PALETTE.birchDark, 'timber');
    g.box(centerU + halfW, yBot, zIn, centerU + halfW, yTop, zOut, PALETTE.birchDark, 'timber');
    // Forest-green rustic shutters
    g.box(centerU - halfW - 3, yBot + 1, zTrim, centerU - halfW - 1, yTop - 1, zTrim, PALETTE.shutterGreen, 'timber');
    g.box(centerU + halfW + 1, yBot + 1, zTrim, centerU + halfW + 3, yTop - 1, zTrim, PALETTE.shutterGreen, 'timber');
    g.box(centerU, yBot + 1, zOut, centerU, yTop - 1, zOut, PALETTE.birchHoney, 'timber');
    if (withFlowerBox) {
      const zBox = face === 'south' ? wallPos + 2 : wallPos - 2;
      g.box(centerU - halfW, yBot - 3, zTrim, centerU + halfW, yBot - 1, zBox, PALETTE.timberOak, 'timber');
      g.box(centerU - halfW + 1, yBot, zBox, centerU + halfW - 1, yBot, zBox, PALETTE.foliage, 'timber');
      g.set(centerU - 2, yBot + 1, zBox, PALETTE.flowerRed, 'timber');
      g.set(centerU, yBot + 1, zBox, PALETTE.flowerYellow, 'timber');
      g.set(centerU + 2, yBot + 1, zBox, PALETTE.flowerRed, 'timber');
    }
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
    g.box(xIn, yBot - 1, centerU - halfW - 1, xTrim, yBot, centerU + halfW + 1, PALETTE.birchDark, 'timber');
    g.box(xIn, yTop, centerU - halfW - 1, xTrim, yTop + 1, centerU + halfW + 1, PALETTE.birchDark, 'timber');
    g.box(xIn, yBot, centerU - halfW, xOut, yTop, centerU - halfW, PALETTE.birchDark, 'timber');
    g.box(xIn, yBot, centerU + halfW, xOut, yTop, centerU + halfW, PALETTE.birchDark, 'timber');
    g.box(xTrim, yBot + 1, centerU - halfW - 3, xTrim, yTop - 1, centerU - halfW - 1, PALETTE.shutterGreen, 'timber');
    g.box(xTrim, yBot + 1, centerU + halfW + 1, xTrim, yTop - 1, centerU + halfW + 3, PALETTE.shutterGreen, 'timber');
    g.box(xOut, yBot + 1, centerU, xOut, yTop - 1, centerU, PALETTE.birchHoney, 'timber');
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

  // 1. Cobblestone Homestead Plinth Flush at y = 0
  g.box(12, 0, 14, 136, 0, 108, PALETTE.cobbleDark, 'stone');
  g.box(16, 0, 18, 132, 0, 104, PALETTE.cobbleMid, 'stone');
  // 1F Interior honey-birch plank floor flush at y = 0
  g.box(FH_X0 + 3, 0, FH_Z0 + 3, FH_X1 - 3, 0, FH_Z1 - 3, PALETTE.birchHoney, 'timber');
  // South porch stepping flagstone path
  g.box(FH_MID - 12, 0, FH_Z1, FH_MID + 12, 0, FH_Z1 + 15, PALETTE.cobbleLight, 'stone');

  // 2. Main Birch Farmhouse Perimeter Walls (Cobble skirt y=1..8, Cream Plaster y=9..62)
  g.box(FH_X0, 1, FH_Z0, FH_X0 + 2, 8, FH_Z1, PALETTE.cobbleMid, 'stone');
  g.box(FH_X1 - 2, 1, FH_Z0, FH_X1, 8, FH_Z1, PALETTE.cobbleMid, 'stone');
  g.box(FH_X0, 1, FH_Z0, FH_X1, 8, FH_Z0 + 2, PALETTE.cobbleMid, 'stone');
  g.box(FH_X0, 1, FH_Z1 - 2, FH_X1, 8, FH_Z1, PALETTE.cobbleMid, 'stone');

  g.box(FH_X0, 9, FH_Z0, FH_X0 + 2, EAVES, FH_Z1, PALETTE.plasterCream, 'plaster');
  g.box(FH_X1 - 2, 9, FH_Z0, FH_X1, EAVES, FH_Z1, PALETTE.plasterCream, 'plaster');
  g.box(FH_X0, 9, FH_Z0, FH_X1, EAVES, FH_Z0 + 2, PALETTE.plasterCream, 'plaster');
  g.box(FH_X0, 9, FH_Z1 - 2, FH_X1, EAVES, FH_Z1, PALETTE.plasterCream, 'plaster');

  // Pale white-birch half-timber framing with authentic dark bark flecks
  // Horizontal birch sill, FLOOR2 belt, and EAVES plate
  for (const by of [9, FLOOR2, EAVES - 1]) {
    g.box(FH_X0 - 1, by, FH_Z0 - 1, FH_X1 + 1, by + 1, FH_Z0, PALETTE.birchBark, 'timber');
    g.box(FH_X0 - 1, by, FH_Z1, FH_X1 + 1, by + 1, FH_Z1 + 1, PALETTE.birchBark, 'timber');
    g.box(FH_X0 - 1, by, FH_Z0 - 1, FH_X0, by + 1, FH_Z1 + 1, PALETTE.birchBark, 'timber');
    g.box(FH_X1, by, FH_Z0 - 1, FH_X1 + 1, by + 1, FH_Z1 + 1, PALETTE.birchBark, 'timber');
  }
  // Vertical white-birch corner & bay posts with bark flecks
  for (const px of [FH_X0, 38, 50, 72, 84, FH_X1 - 1]) {
    g.box(px, 9, FH_Z1, px + 1, EAVES, FH_Z1 + 1, PALETTE.birchBark, 'timber');
    g.box(px, 9, FH_Z0 - 1, px + 1, EAVES, FH_Z0, PALETTE.birchBark, 'timber');
    for (let fy = 14; fy < EAVES; fy += 9) {
      g.set(px, fy, FH_Z1 + 1, PALETTE.birchFleck, 'timber');
      g.set(px, fy, FH_Z0 - 1, PALETTE.birchFleck, 'timber');
    }
  }
  for (const pz of [FH_Z0, 38, 56, 74, FH_Z1 - 1]) {
    g.box(FH_X0 - 1, 9, pz, FH_X0, EAVES, pz + 1, PALETTE.birchBark, 'timber');
    g.box(FH_X1, 9, pz, FH_X1 + 1, EAVES, pz + 1, PALETTE.birchBark, 'timber');
    for (let fy = 14; fy < EAVES; fy += 9) {
      g.set(FH_X0 - 1, fy, pz, PALETTE.birchFleck, 'timber');
      g.set(FH_X1 + 1, fy, pz, PALETTE.birchFleck, 'timber');
    }
  }

  // 3. Floor 2 Honey-Birch Loft Deck (y = FLOOR2 - 1 .. FLOOR2)
  g.box(FH_X0 + 2, FLOOR2 - 1, FH_Z0 + 2, FH_X1 - 2, FLOOR2, FH_Z1 - 2, PALETTE.birchHoney, 'timber');
  for (let jz = FH_Z0 + 12; jz <= FH_Z1 - 12; jz += 14) {
    g.box(FH_X0 + 3, FLOOR2 - 3, jz, FH_X1 - 3, FLOOR2 - 2, jz + 1, PALETTE.timberOak, 'timber');
  }

  // 4. True Hollowed Portals (g.clearBox, ZERO blocking glass)
  // 4a. South Main Homestead Portal (2.00m wide x 2.50m high)
  g.clearBox(FH_MID - 10, 1, FH_Z1 - 4, FH_MID + 10, DOOR_H, FH_Z1 + 2);
  g.box(FH_MID - 12, 1, FH_Z1 - 2, FH_MID - 11, DOOR_H + 2, FH_Z1 + 1, PALETTE.birchDark, 'timber');
  g.box(FH_MID + 11, 1, FH_Z1 - 2, FH_MID + 12, DOOR_H + 2, FH_Z1 + 1, PALETTE.birchDark, 'timber');
  g.box(FH_MID - 13, DOOR_H + 1, FH_Z1 - 2, FH_MID + 13, DOOR_H + 3, FH_Z1 + 1, PALETTE.birchDark, 'timber');
  g.box(FH_MID - 10, 0, FH_Z1 - 3, FH_MID + 10, 0, FH_Z1 + 2, PALETTE.cobbleLight, 'stone');

  // 4b. North Backyard Garden Doorway (1.80m wide x 2.40m high)
  g.clearBox(52, 1, FH_Z0 - 2, 70, 24, FH_Z0 + 4);
  g.box(51, 25, FH_Z0 - 1, 71, 26, FH_Z0 + 3, PALETTE.birchDark, 'timber');
  g.box(52, 0, FH_Z0 - 2, 70, 0, FH_Z0 + 3, PALETTE.cobbleLight, 'stone');

  // 5. South White-Birch Timber Porch + Hanging Porch Lantern (`birch_porch_lantern`)
  const PORT_X0 = FH_MID - 15;
  const PORT_X1 = FH_MID + 15;
  const PORT_Z1 = FH_Z1 + 13;
  for (const cx of [PORT_X0, PORT_X1 - 2]) {
    g.box(cx, 1, PORT_Z1 - 2, cx + 2, 6, PORT_Z1, PALETTE.cobbleMid, 'stone');
    g.box(cx, 7, PORT_Z1 - 2, cx + 2, 30, PORT_Z1, PALETTE.birchBark, 'timber');
    g.set(cx, 16, PORT_Z1, PALETTE.birchFleck, 'timber');
    g.set(cx, 24, PORT_Z1, PALETTE.birchFleck, 'timber');
  }
  // Porch timber tie-beams & pitched golden-thatch porch roof
  g.box(PORT_X0, 30, FH_Z1, PORT_X1, 32, PORT_Z1, PALETTE.timberOak, 'timber');
  for (let py = 0; py <= 8; py++) {
    const hw = 16 - py * 2;
    if (hw < 1) break;
    g.box(FH_MID - hw, 33 + py, FH_Z1, FH_MID + hw, 33 + py, PORT_Z1 - 1, PALETTE.plasterWarm, 'plaster');
    const col = (py % 2 === 0) ? PALETTE.thatchGold : PALETTE.thatchMid;
    g.box(FH_MID - hw - 1, 33 + py, FH_Z1, FH_MID - hw, 34 + py, PORT_Z1 + 1, col, 'timber');
    g.box(FH_MID + hw, 33 + py, FH_Z1, FH_MID + hw + 1, 34 + py, PORT_Z1 + 1, col, 'timber');
  }
  g.box(FH_MID - 1, 41, FH_Z1, FH_MID + 1, 42, PORT_Z1 + 1, PALETTE.terracottaRidge, 'stone');

  // Named movable submesh #1: `birch_porch_lantern` hanging beneath South porch beam (touching y=30)
  g.box(FH_MID, 26, PORT_Z1 - 2, FH_MID, 30, PORT_Z1 - 2, PALETTE.ironDark, PORCH_LANTERN_KEY);
  g.box(FH_MID - 1, 25, PORT_Z1 - 3, FH_MID + 1, 26, PORT_Z1 - 1, PALETTE.ironDark, PORCH_LANTERN_KEY);
  g.box(FH_MID, 23, PORT_Z1 - 2, FH_MID, 24, PORT_Z1 - 2, PALETTE.lanternGlow, PORCH_LANTERN_KEY);
  g.box(FH_MID - 1, 22, PORT_Z1 - 3, FH_MID + 1, 22, PORT_Z1 - 1, PALETTE.brassGold, PORCH_LANTERN_KEY);

  // 6. East Open-Post Hay & Firewood Lean-To Shed (SHED_X0..SHED_X1, SHED_Z0..SHED_Z1)
  for (const sz of [SHED_Z0, 46, 66, SHED_Z1 - 2]) {
    g.box(SHED_X1 - 2, 1, sz, SHED_X1, 30, sz + 2, PALETTE.birchBark, 'timber');
    g.set(SHED_X1, 12, sz + 1, PALETTE.birchFleck, 'timber');
    g.set(SHED_X1, 22, sz + 1, PALETTE.birchFleck, 'timber');
  }
  g.box(SHED_X0, 29, SHED_Z0, SHED_X1, 31, SHED_Z0 + 2, PALETTE.timberOak, 'timber');
  g.box(SHED_X0, 29, SHED_Z1 - 2, SHED_X1, 31, SHED_Z1, PALETTE.timberOak, 'timber');
  g.box(SHED_X1 - 2, 29, SHED_Z0, SHED_X1, 31, SHED_Z1, PALETTE.timberOak, 'timber');
  // Sloped golden-thatch lean-to shed roof
  for (let sx = SHED_X0; sx <= SHED_X1 + 2; sx++) {
    const t = (sx - SHED_X0) / (SHED_X1 + 2 - SHED_X0);
    const sy = Math.round(31 + (1 - t) * 14);
    const col = (sx % 3 === 0) ? PALETTE.thatchMid : PALETTE.thatchGold;
    g.box(sx, sy, SHED_Z0 - 2, sx, sy + 1, SHED_Z1 + 2, col, 'timber');
  }
  // Stacked golden hay bales, grain sacks & split firewood logs under the East shed
  g.box(SHED_X0 + 4, 1, 32, SHED_X0 + 18, 9, 44, PALETTE.hayBale, 'timber');
  g.box(SHED_X0 + 6, 10, 34, SHED_X0 + 16, 16, 42, PALETTE.hayBale, 'timber');
  g.box(SHED_X0 + 4, 1, 50, SHED_X0 + 14, 8, 60, PALETTE.sackLinen, 'timber');
  g.box(SHED_X0 + 15, 1, 52, SHED_X0 + 22, 6, 60, PALETTE.sackLinen, 'timber');
  // Split firewood stack along main east wall
  g.box(SHED_X0 + 2, 1, 66, SHED_X0 + 10, 12, 80, PALETTE.timberOak, 'timber');
  g.box(SHED_X0 + 3, 2, 67, SHED_X0 + 9, 11, 79, PALETTE.birchDark, 'timber');

  // 7. Continuous Walkable Interior Honey-Birch Staircase (1F 0.0m -> 2F 3.2m, fixing levels_disconnected)
  g.clearBox(ST_X0, 1, 35, ST_X1, EAVES - 2, 68);
  for (let s = 0; s < 32; s++) {
    const sy = 1 + s;
    const sz = ST_Z_START - s;
    g.box(ST_X0, 1, sz, ST_X1, sy - 1, sz, PALETTE.timberOak, 'timber');
    g.box(ST_X0, sy, sz, ST_X1, sy, sz, PALETTE.birchHoney, 'timber');
  }
  // Solidly seated 2F birch stair guardrails on uncut FLOOR2 slab (West edge x=85, South edge z=69)
  g.box(ST_X0 - 1, FLOOR2 + 1, 35, ST_X0 - 1, FLOOR2 + 9, 36, PALETTE.timberOak, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + 1, 52, ST_X0 - 1, FLOOR2 + 9, 53, PALETTE.timberOak, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + 1, 69, ST_X0 - 1, FLOOR2 + 9, 70, PALETTE.timberOak, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + 8, 35, ST_X0 - 1, FLOOR2 + 9, 70, PALETTE.birchDark, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + 4, 35, ST_X0 - 1, FLOOR2 + 5, 70, PALETTE.birchDark, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + 1, 69, ST_X1, FLOOR2 + 9, 69, PALETTE.timberOak, 'timber');
  g.box(ST_X0, FLOOR2 + 1, 69, ST_X1, FLOOR2 + 7, 69, PALETTE.birchDark, 'timber');

  // 8. West Brick-and-Cobble Hearth & Continuous Hollow Chimney Flue
  g.box(CHIM_X0, 1, CHIM_Z0, CHIM_X1, 30, CHIM_Z1, PALETTE.cobbleMid, 'stone');
  g.box(CHIM_X0, 31, CHIM_Z0, CHIM_X1, CHIM_TOP, CHIM_Z1, PALETTE.chimneyBrick, 'stone');
  g.box(CHIM_X0 - 1, CHIM_TOP - 2, CHIM_Z0 - 1, CHIM_X1 + 1, CHIM_TOP, CHIM_Z1 + 1, PALETTE.chimneyMortar, 'stone');
  g.clearBox(CHIM_X0 + 3, 1, CHIM_Z0 + 3, CHIM_X1 + 2, 13, CHIM_Z1 - 3);
  g.clearBox(FLUE_X0, 8, FLUE_Z0, FLUE_X1, CHIM_TOP + 2, FLUE_Z1);
  g.box(CHIM_X0 + 2, 1, CHIM_Z0 + 3, CHIM_X0 + 2, 13, CHIM_Z1 - 3, PALETTE.chimneyBrick, 'stone');
  g.box(CHIM_X0 + 4, 1, CHIM_Z0 + 4, CHIM_X1 - 2, 2, CHIM_Z1 - 4, PALETTE.emberGlow, 'emissive_lamp');
  g.box(CHIM_X1 - 1, 14, CHIM_Z0 + 1, CHIM_X1 + 2, 15, CHIM_Z1 - 1, PALETTE.timberOak, 'timber');

  // 9. Steep Golden-Thatch Gable Roof with Terracotta Ridge & Brass Rooster Vane (`farmhouse_rooster_vane`)
  const roofHalfZ = Math.floor((FH_Z1 - FH_Z0) / 2); // 36
  for (let step = 0; step <= 28; step++) {
    const ry = EAVES + step;
    const inset = Math.round((step / 28) * (roofHalfZ - 1));
    const rz0 = FH_Z0 - 2 + inset;
    const rz1 = FH_Z1 + 2 - inset;
    if (rz0 > rz1) break;
    if (step < 27) {
      g.box(FH_X0, ry, rz0 + 2, FH_X0 + 2, ry, rz1 - 2, PALETTE.plasterWarm, 'plaster');
      g.box(FH_X1 - 2, ry, rz0 + 2, FH_X1, ry, rz1 - 2, PALETTE.plasterWarm, 'plaster');
    }
    const thatchCol = (step % 4 === 0) ? PALETTE.thatchDark : ((step % 2 === 0) ? PALETTE.thatchGold : PALETTE.thatchMid);
    g.box(FH_X0 - 3, ry, rz0, FH_X1 + 3, ry, rz0 + 2, thatchCol, 'timber');
    g.box(FH_X0 - 3, ry, rz1 - 2, FH_X1 + 3, ry, rz1, thatchCol, 'timber');
    // Birch gable bargeboards
    g.box(FH_X0 - 3, ry, rz0, FH_X0 - 2, ry, rz0 + 2, PALETTE.birchDark, 'timber');
    g.box(FH_X0 - 3, ry, rz1 - 2, FH_X0 - 2, ry, rz1, PALETTE.birchDark, 'timber');
    g.box(FH_X1 + 2, ry, rz0, FH_X1 + 3, ry, rz0 + 2, PALETTE.birchDark, 'timber');
    g.box(FH_X1 + 2, ry, rz1 - 2, FH_X1 + 3, ry, rz1, PALETTE.birchDark, 'timber');
  }
  // Terracotta ridge cap
  g.box(FH_X0 - 3, RIDGE, MID_Z - 5, FH_X1 + 3, RIDGE + 2, MID_Z - 3, PALETTE.terracottaRidge, 'stone');

  // Named movable submesh #2: `farmhouse_rooster_vane` anchored on West ridge cap (y = RIDGE+2..RIDGE+9)
  const vx = FH_X0 + 2;
  const vz = MID_Z - 4;
  g.box(vx, RIDGE + 2, vz, vx, RIDGE + 8, vz, PALETTE.ironDark, ROOSTER_VANE_KEY);
  g.box(vx - 4, RIDGE + 5, vz, vx + 4, RIDGE + 5, vz, PALETTE.brassGold, ROOSTER_VANE_KEY);
  g.box(vx - 2, RIDGE + 6, vz, vx + 2, RIDGE + 8, vz, PALETTE.brassGold, ROOSTER_VANE_KEY);
  g.set(vx - 3, RIDGE + 8, vz, PALETTE.terracottaRidge, ROOSTER_VANE_KEY);
  g.set(vx + 3, RIDGE + 7, vz, PALETTE.brassGold, ROOSTER_VANE_KEY);

  // Re-clear chimney flue cleanly through the thatch roof slope
  g.clearBox(FLUE_X0, EAVES, FLUE_Z0, FLUE_X1, CHIM_TOP + 2, FLUE_Z1);

  // 10. Interior 1F & 2F Homestead Furnishings
  // 10a. 1F Pantry Sideboard Counter along North-West wall (x = 34..50, z = 25..31)
  g.box(34, 1, 25, 50, 8, 31, PALETTE.timberOak, 'timber');
  g.box(33, 9, 24, 51, 9, 32, PALETTE.birchHoney, 'timber');
  buildLantern(g, 38, 10, 28);
  // 10b. 1F Birch Farmhouse Dining Table & Benches (x = 46..68, z = 56..66)
  g.box(48, 1, 58, 50, 7, 64, PALETTE.timberOak, 'timber');
  g.box(64, 1, 58, 66, 7, 64, PALETTE.timberOak, 'timber');
  g.box(46, 8, 56, 68, 8, 66, PALETTE.birchHoney, 'timber');
  g.box(48, 1, 50, 66, 4, 53, PALETTE.birchDark, 'timber');
  g.box(48, 1, 69, 66, 4, 72, PALETTE.birchDark, 'timber');
  buildLantern(g, 57, 9, 61);

  // 10c. 2F Birch Loft Bed with Green Quilt (x = 26..42, z = 26..44)
  g.box(26, FLOOR2 + 1, 26, 42, FLOOR2 + 4, 44, PALETTE.timberOak, 'timber');
  g.box(27, FLOOR2 + 5, 27, 41, FLOOR2 + 6, 43, PALETTE.quiltGreen, 'timber');
  g.box(28, FLOOR2 + 7, 27, 40, FLOOR2 + 7, 31, PALETTE.pillowCream, 'timber');
  // 10d. 2F Homestead Provision Chest (storage_birch_loft_chest) & Grain Sacks (x = 54..72, z = 25..32)
  g.box(56, FLOOR2 + 1, 25, 68, FLOOR2 + 7, 31, PALETTE.birchDark, 'timber');
  g.box(56, FLOOR2 + 7, 25, 68, FLOOR2 + 8, 31, PALETTE.ironDark, 'metal');
  g.box(61, FLOOR2 + 4, 31, 63, FLOOR2 + 6, 31, PALETTE.brassGold, 'metal');
  g.box(72, FLOOR2 + 1, 25, 80, FLOOR2 + 7, 32, PALETTE.sackLinen, 'timber');
  buildLantern(g, 46, FLOOR2 + 1, 27);

  // 11. Green-Shuttered Warm-Amber Mullioned Windows (8 windows)
  buildFarmWindow(g, 'south', FH_Z1, 34, 12, 5, 11, glassPanes, true);
  buildFarmWindow(g, 'south', FH_Z1, 88, 12, 5, 11, glassPanes, true);
  buildFarmWindow(g, 'south', FH_Z1, 36, FLOOR2 + 10, 5, 11, glassPanes, false);
  buildFarmWindow(g, 'south', FH_Z1, 61, FLOOR2 + 10, 5, 11, glassPanes, false);
  buildFarmWindow(g, 'south', FH_Z1, 86, FLOOR2 + 10, 5, 11, glassPanes, false);
  buildFarmWindow(g, 'north', FH_Z0, 38, FLOOR2 + 10, 5, 11, glassPanes, false);
  buildFarmWindow(g, 'north', FH_Z0, 74, FLOOR2 + 10, 5, 11, glassPanes, false);
  buildFarmWindow(g, 'west', FH_X0, 76, FLOOR2 + 10, 5, 11, glassPanes, false);

  // 12. Homestead Linen Harvest Banners anchored to solid 2F exterior brackets (2 clothParts)
  const bannerSpecs = [
    { x: 24, z: FH_Z1 + 2, yTop: 56, rotY: 0, tint: 0x4d7354, phase: 0.3 },
    { x: 98, z: FH_Z1 + 2, yTop: 56, rotY: 0, tint: 0xc49c54, phase: 1.4 },
  ];
  for (const b of bannerSpecs) {
    g.box(b.x - 3, b.yTop, FH_Z1, b.x + 3, b.yTop, FH_Z1 + 2, PALETTE.timberOak, 'timber');
    clothParts.push(Object.freeze({
      position: Object.freeze([toLocalX(b.x), toLocalY(b.yTop), toLocalZ(b.z)]),
      size: Object.freeze([0.70, 1.55]),
      rotation: Object.freeze([0, b.rotY, 0]),
      tint: b.tint,
      pin: 'top',
      amplitude: 0.12,
      phase: b.phase,
    }));
  }

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id || entryId, g, effectiveCtx, {
    roughness: 0.87,
    metalness: 0.12,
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
