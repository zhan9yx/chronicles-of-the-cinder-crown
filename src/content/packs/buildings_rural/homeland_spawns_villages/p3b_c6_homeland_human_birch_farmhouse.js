/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p3b_c6_homeland_human_birch_farmhouse.js
 * Phase 3B (Wave U1F10 Seat 5) Variant B 0.0625m Mastercraft Upgrade:
 * `c6_homeland_human_birch_farmhouse` - 白桦农舍
 * (White-Birch Homestead Farmhouse).
 *
 * Variant B 0.0625m Upgrades & White-Birch Farmhouse Preservation (S = 1.6):
 *  1. Continuous 1.44m-wide 26-step solid-riser honey-birch staircase along the
 *     North-East interior bay ascending from Floor 1 Hearth Living & Kitchen Hall
 *     (0.00m) directly to Floor 2 Birch Loft Bedroom & Grain Store (3.19m), with
 *     full-height stairwell clearance and solidly seated 2F guardrails.
 *  2. True hollowed arched portals (`g.clearBox`, zero blocking glass):
 *     South timber porch main entrance portal (2.00m wide x 2.50m high) and North
 *     backyard garden doorway (1.81m wide x 2.38m high).
 *  3. Authentic 6.25cm Morningstar Valley White-Birch Farmhouse craft using `paint()`
 *     and `ArchitecturalRelief` (`wallFrame`, `archRing`, `steppedPier`): cobblestone
 *     plinth flush at y = 0, alternating corner quoins, pale white-birch timber framing
 *     with bark flecks, corbelled jetty beams, warm cream plaster infill, steep golden-thatch
 *     & terracotta-ridge gable roof, West brick-and-cobble hearth with hollow flue, South
 *     birch porch with flower boxes, East open-post hay & firewood lean-to shed, and 8
 *     louvered forest-green shuttered windows (`glassPanes`) + 2 linen banners (`clothParts`).
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`,
 *     and `atomicSpec`: `birch_porch_lantern` and `farmhouse_rooster_vane`.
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

export const entryId = 'c6_homeland_human_birch_farmhouse';

const VS = 0.0625; // 1/16m (upgraded from 0.10m, scale S = 1.6)
const S = 1.6;
const sc = (n) => Math.round(n * S);

const GRID_W = sc(148); // 237 (14.8125m)
const GRID_H = sc(104); // 166 (10.375m)
const GRID_D = sc(120); // 192 (12.0m)

const GRADE = 0; // 0.00m Floor 1 Hearth Living & Kitchen Hall
const FLOOR2 = sc(32); // 51 (3.1875m) Floor 2 Birch Loft Bedroom & Grain Store
const EAVES = sc(62); // 99 (6.1875m) Birch Timber Eaves Plate
const RIDGE = sc(90); // 144 (9.00m) Steep Golden-Thatch Roof Ridge
const CHIM_TOP = sc(100); // 160 (10.00m) West Brick-and-Cobble Chimney Crown

const MID = sc(74); // 118
const MID_Z = sc(60); // 96

// Main Birch Farmhouse Footprint
const FH_X0 = sc(18); // 29
const FH_X1 = sc(104); // 166
const FH_Z0 = sc(20); // 32
const FH_Z1 = sc(92); // 147
const FH_MID = sc(61); // 98

// East Open-Post Hay & Firewood Lean-To Shed
const SHED_X0 = FH_X1; // 166
const SHED_X1 = sc(132); // 211
const SHED_Z0 = sc(26); // 42
const SHED_Z1 = sc(86); // 138

// South Main Homestead Portal (2.00m wide x 2.50m high)
const DOOR_W = sc(20); // 32
const DOOR_H = sc(25); // 40

// North-East Interior Honey-Birch Staircase (1F 0.0m -> 2F 3.19m)
const ST_X0 = sc(86); // 138
const ST_X1 = sc(100); // 160
const ST_Z_START = sc(66); // 106

// West Brick-and-Cobble Hearth & Continuous Hollow Chimney Flue
const CHIM_X0 = sc(14); // 22
const CHIM_X1 = sc(26); // 42
const CHIM_Z0 = sc(48); // 77
const CHIM_Z1 = sc(62); // 99
const FLUE_X0 = sc(18); // 29
const FLUE_X1 = sc(22); // 35
const FLUE_Z0 = sc(53); // 85
const FLUE_Z1 = sc(57); // 91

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
    x: toLocalX(sc(22)),
    y: toLocalY(sc(4)),
    z: toLocalZ(sc(55)),
    minX: toLocalX(CHIM_X0 + 5),
    maxX: toLocalX(CHIM_X1 + 3),
    minY: toLocalY(1),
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
    x: toLocalX(sc(20)),
    y: toLocalY(CHIM_TOP + 3),
    z: toLocalZ(sc(55)),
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
  voxelSizeMeters: VS,
  plan: Object.freeze([FH_X0, SHED_X1, FH_Z0, FH_Z1]),
  grade: GRADE,
  plate: EAVES,
  treads: 26,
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
  voxelSizeMeters: VS,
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
      boundsVoxels: Object.freeze({ x0: FH_X0 + 5, x1: FH_X1 - 5, y0: 1, y1: FLOOR2 - 1, z0: FH_Z0 + 5, z1: FH_Z1 - 5 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'upper_birch_loft_bedroom_and_grain_store',
      name: '二层白桦阁楼寝室与储粮层',
      floor: 2,
      floorYMeters: 3.2,
      boundsVoxels: Object.freeze({ x0: FH_X0 + 5, x1: FH_X1 - 5, y0: FLOOR2 + 1, y1: EAVES - 1, z0: FH_Z0 + 5, z1: FH_Z1 - 5 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'northeast_birch_loft_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: ST_X0, x1: ST_X1, y0: GRADE + 1, y1: FLOOR2, z0: ST_Z_START - 51, z1: ST_Z_START }),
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
      boundsVoxels: Object.freeze({ x0: FH_MID - 16, x1: FH_MID + 16, y0: 1, y1: DOOR_H, z0: FH_Z1 - 5, z1: FH_Z1 + 5 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'birch_farmhouse_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: CHIM_X0 + 5, x1: CHIM_X1 + 3, y0: 1, y1: sc(13), z0: CHIM_Z0 + 3, z1: CHIM_Z1 - 3 }),
      boundsVoxels: Object.freeze({ x0: FLUE_X0, x1: FLUE_X1, y0: sc(8), y1: CHIM_TOP + 2, z0: FLUE_Z0, z1: FLUE_Z1 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: PORCH_LANTERN_KEY,
    kind: 'birch_porch_lantern',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(FH_MID), toLocalY(DOOR_H + 8), toLocalZ(FH_Z1 + sc(11))]),
    amplitude: 0.16,
    periodSec: 4.4,
    phase: 0.2,
  }),
  Object.freeze({
    node: ROOSTER_VANE_KEY,
    kind: 'farmhouse_rooster_vane',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(FH_X0 + 3), toLocalY(RIDGE + 6), toLocalZ(MID_Z - 6)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(FH_MID), y: 0, z: toLocalZ(FH_Z1 + sc(14)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(FH_MID), y: 0, z: toLocalZ(FH_Z1 + sc(4)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(FH_MID), y: 0, z: toLocalZ(FH_Z1 - sc(6)) }) }),
    }),
    Object.freeze({
      id: 'socket_homestead_hearth_station',
      role: 'station',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(36)), y: 0, z: toLocalZ(sc(55)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(29)), y: 0, z: toLocalZ(sc(55)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(40)), y: 0, z: toLocalZ(sc(55)) }) }),
    }),
    Object.freeze({
      id: 'socket_farmhouse_pantry_counter',
      role: 'counter',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(44)), y: 0, z: toLocalZ(sc(38)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(44)), y: 0, z: toLocalZ(sc(32)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(44)), y: 0, z: toLocalZ(sc(42)) }) }),
    }),
    Object.freeze({
      id: 'socket_birch_loft_chest_storage',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(62)), y: 3.2, z: toLocalZ(sc(38)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(62)), y: 3.2, z: toLocalZ(sc(32)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(62)), y: 3.2, z: toLocalZ(sc(42)) }) }),
    }),
    Object.freeze({
      id: 'socket_birch_porch_lantern',
      role: 'control',
      part: PORCH_LANTERN_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(FH_MID), y: 0, z: toLocalZ(FH_Z1 + sc(14)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(FH_MID), y: 0, z: toLocalZ(FH_Z1 + sc(11)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(FH_MID), y: 0, z: toLocalZ(FH_Z1 + sc(16)) }) }),
    }),
    Object.freeze({
      id: 'socket_farmhouse_rooster_vane',
      role: 'control',
      part: ROOSTER_VANE_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(FH_X0 + 3), y: 3.2, z: toLocalZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(FH_X0 + 3), y: 3.2, z: toLocalZ(MID_Z - 6) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(FH_X0 + 10), y: 3.2, z: toLocalZ(MID_Z) }) }),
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
      at: Object.freeze([toLocalX(sc(27)), 0.4, toLocalZ(sc(55))]),
    }),
    Object.freeze({
      id: 'counter_farmhouse_pantry',
      kind: 'counter',
      socket: 'socket_farmhouse_pantry_counter',
      at: Object.freeze([toLocalX(sc(44)), 0.9, toLocalZ(sc(28))]),
    }),
    Object.freeze({
      id: 'storage_birch_loft_chest',
      kind: 'storage',
      slots: 16,
      accepts: Object.freeze(['food', 'grain', 'material', 'provision']),
      socket: 'socket_birch_loft_chest_storage',
      at: Object.freeze([toLocalX(sc(62)), 3.7, toLocalZ(sc(28))]),
    }),
    Object.freeze({
      id: 'control_birch_porch_lantern',
      kind: 'control',
      node: PORCH_LANTERN_KEY,
      socket: 'socket_birch_porch_lantern',
      at: Object.freeze([toLocalX(FH_MID), toLocalY(DOOR_H + 8), toLocalZ(FH_Z1 + sc(11))]),
    }),
    Object.freeze({
      id: 'control_farmhouse_rooster_vane',
      kind: 'control',
      node: ROOSTER_VANE_KEY,
      socket: 'socket_farmhouse_rooster_vane',
      at: Object.freeze([toLocalX(FH_X0 + 3), toLocalY(RIDGE + 6), toLocalZ(MID_Z - 6)]),
    }),
  ]),
});

function coarsePaint(kind, baseHex, step = 3) {
  const fn = paint(kind, baseHex);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function createPalette() {
  return {
    cobbleDark: coarsePaint('ashlar', 0x6c6b66, 3),
    cobbleMid: coarsePaint('ashlar', 0x8a877f, 3),
    cobbleLight: coarsePaint('ashlar', 0xa6a195, 3),
    chimneyBrick: coarsePaint('ashlar', 0x9c5a44, 2),
    chimneyMortar: coarsePaint('ashlar', 0xbcb3a4, 2),

    birchBark: coarsePaint('timber', 0xe2ddd2, 3),
    birchFleck: 0x5c5349,
    birchHoney: coarsePaint('timber', 0xc9a875, 3),
    birchDark: coarsePaint('timber', 0x8f6c43, 2),
    timberOak: coarsePaint('timber', 0x6e4d2e, 2),
    plasterCream: coarsePaint('plaster', 0xf0e9da, 4),
    plasterWarm: coarsePaint('plaster', 0xe4dac6, 4),

    shutterGreen: paint('timber', 0x4d7354),
    shutterDark: 0x37543d,
    thatchGold: coarsePaint('thatch', 0xc49c54, 3),
    thatchMid: coarsePaint('thatch', 0xa88240, 3),
    thatchDark: coarsePaint('thatch', 0x7d5e2d, 3),
    terracottaRidge: coarsePaint('tile', 0xa65038, 2),

    foliage: paint('thatch', 0x4b7d42),
    flowerRed: 0xd15454,
    flowerYellow: 0xe6be45,
    hayBale: coarsePaint('thatch', 0xd9b864, 2),
    sackLinen: coarsePaint('plaster', 0xc9bc9d, 2),
    ironDark: paint('metal', 0x383a3c),
    brassGold: paint('metal', 0xdca944),
    emberGlow: 0xff8c2b,
    lanternGlow: 0xffd580,
    quiltGreen: coarsePaint('silk', 0x4f7854, 2),
    pillowCream: 0xf4eee0,
  };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function buildLantern(g, x, y, z, P) {
  clampBox(g, x - 2, y + 4, z - 2, x + 2, y + 5, z + 2, P.ironDark, 'metal');
  clampBox(g, x - 2, y, z - 2, x + 2, y + 1, z + 2, P.ironDark, 'metal');
  clampBox(g, x - 1, y + 2, z - 1, x + 1, y + 3, z + 1, P.lanternGlow, 'emissive_lamp');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, x + dx, y + 2, z + dz, x + dx, y + 3, z + dz, P.ironDark, 'metal');
    }
  }
}

function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 3; y += 4) {
    const longCourse = Math.floor((y - y0) / 4) % 2 === 0;
    const len = longCourse ? 6 : 4;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 2, longCourse ? 2 : 1, longCourse ? P.cobbleLight : P.cobbleDark, 'stone');
  }
}

function buildFarmWindow(g, stamp, face, wallPos, centerU, yBot, halfW, height, P, panes, withFlowerBox = false) {
  const side = face === 'west' || face === 'east';
  const sign = face === 'west' || face === 'north' ? -1 : 1;
  const u0 = centerU - halfW;
  const u1 = centerU + halfW;
  const yTop = yBot + height;
  const yMid = Math.round((yBot + yTop) * 0.5);

  const c0 = side ? [wallPos + sign * -5, yBot + 1, u0 + 1] : [u0 + 1, yBot + 1, wallPos + sign * -5];
  const c1 = side ? [wallPos + sign * 2, yTop - 1, u1 - 1] : [u1 - 1, yTop - 1, wallPos + sign * 2];
  g.clearBox(
    Math.min(c0[0], c1[0]),
    Math.min(c0[1], c1[1]),
    Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]),
    Math.max(c0[1], c1[1]),
    Math.max(c0[2], c1[2])
  );

  // Projecting birch timber sill, jambs, drip hood & cross-mullions
  stamp(u0 - 2, yBot - 2, -2, u1 + 2, yBot, 3, P.birchDark, 'timber');
  stamp(u0 - 2, yTop, -2, u1 + 2, yTop + 2, 3, P.birchDark, 'timber');
  stamp(u0 - 1, yBot, -2, u0 + 1, yTop, 2, P.birchDark, 'timber');
  stamp(u1 - 1, yBot, -2, u1 + 1, yTop, 2, P.birchDark, 'timber');
  stamp(centerU, yBot + 1, -1, centerU, yTop - 1, -1, P.birchHoney, 'timber');
  stamp(u0 + 1, yMid, -1, u1 - 1, yMid, -1, P.birchHoney, 'timber');

  // Louvered forest-green rustic shutters with iron hinges
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 6 : u1 + 2;
    const su1 = dir < 0 ? u0 - 2 : u1 + 6;
    stamp(su0, yBot + 1, 1, su1, yTop - 1, 2, P.shutterGreen, 'timber');
    for (let lv = yBot + 3; lv <= yTop - 3; lv += 3) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.shutterDark, 'timber');
    }
    stamp(dir < 0 ? su1 - 1 : su0, yBot + 3, 3, dir < 0 ? su1 : su0 + 1, yBot + 4, 3, P.ironDark, 'metal');
    stamp(dir < 0 ? su1 - 1 : su0, yTop - 4, 3, dir < 0 ? su1 : su0 + 1, yTop - 3, 3, P.ironDark, 'metal');
  }

  if (withFlowerBox && !side) {
    stamp(u0, yBot - 5, 1, u1, yBot - 2, 4, P.timberOak, 'timber');
    stamp(u0 + 1, yBot - 1, 2, u1 - 1, yBot, 4, P.foliage, 'timber');
    stamp(centerU - 4, yBot + 1, 3, centerU - 3, yBot + 1, 4, P.flowerRed, 'timber');
    stamp(centerU - 1, yBot + 1, 3, centerU + 1, yBot + 1, 4, P.flowerYellow, 'timber');
    stamp(centerU + 3, yBot + 1, 3, centerU + 4, yBot + 1, 4, P.flowerRed, 'timber');
  }

  const px = side ? wallPos + sign * -1 : centerU;
  const pz = side ? centerU : wallPos + sign * -1;
  const rotY = face === 'south' ? 0 : face === 'north' ? +Math.PI.toFixed(5) : face === 'east' ? +(Math.PI * 0.5).toFixed(5) : -(Math.PI * 0.5).toFixed(5);
  panes.push(Object.freeze({
    position: Object.freeze([toLocalX(px), toLocalY((yBot + yTop) * 0.5), toLocalZ(pz)]),
    size: Object.freeze([+((halfW * 2 - 2) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)]),
    rotation: Object.freeze([0, rotY, 0]),
    tint: 0xffd27a,
    opacity: 0.44,
  }));
}

function _buildRoomKitBase(idOrCtx = entryId, maybeCtx = {}) {
  const isCtxFirst = idOrCtx && typeof idOrCtx === 'object';
  const id = isCtxFirst ? (idOrCtx.id || entryId) : (idOrCtx || entryId);
  const ctx = isCtxFirst ? idOrCtx : (maybeCtx || {});

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const P = createPalette();
  const glassPanes = [];
  const clothParts = [];

  const fSouth = wallFrame(g, 'front', FH_Z1);
  const fNorth = wallFrame(g, 'rear', FH_Z0);
  const fWest = wallFrame(g, 'left', FH_X0);
  const fEast = wallFrame(g, 'right', FH_X1);

  // 1. Cobblestone Homestead Plinth Flush at y = 0 (exact 12.5m x 9.5m footprint)
  clampBox(g, sc(12), 0, sc(14), sc(136), 0, sc(108), P.cobbleDark, 'stone');
  clampBox(g, sc(16), 0, sc(18), sc(132), 0, sc(104), P.cobbleMid, 'stone');
  // 1F Interior honey-birch plank floor flush at y = 0
  clampBox(g, FH_X0 + 5, 0, FH_Z0 + 5, FH_X1 - 5, 0, FH_Z1 - 5, P.birchHoney, 'timber');
  // South porch stepping flagstone path
  clampBox(g, FH_MID - 19, 0, FH_Z1, FH_MID + 19, 0, FH_Z1 + sc(15), P.cobbleLight, 'stone');

  // 2. Main Birch Farmhouse Perimeter Walls (Cobble skirt y=1..13, Cream Plaster y=14..EAVES)
  clampBox(g, FH_X0, 1, FH_Z0, FH_X0 + 4, 13, FH_Z1, P.cobbleMid, 'stone');
  clampBox(g, FH_X1 - 4, 1, FH_Z0, FH_X1, 13, FH_Z1, P.cobbleMid, 'stone');
  clampBox(g, FH_X0, 1, FH_Z0, FH_X1, 13, FH_Z0 + 4, P.cobbleMid, 'stone');
  clampBox(g, FH_X0, 1, FH_Z1 - 4, FH_X1, 13, FH_Z1, P.cobbleMid, 'stone');

  clampBox(g, FH_X0, 14, FH_Z0, FH_X0 + 4, EAVES, FH_Z1, P.plasterCream, 'plaster');
  clampBox(g, FH_X1 - 4, 14, FH_Z0, FH_X1, EAVES, FH_Z1, P.plasterCream, 'plaster');
  clampBox(g, FH_X0, 14, FH_Z0, FH_X1, EAVES, FH_Z0 + 4, P.plasterCream, 'plaster');
  clampBox(g, FH_X0, 14, FH_Z1 - 4, FH_X1, EAVES, FH_Z1, P.plasterCream, 'plaster');

  // 3. 6.25cm Architectural Relief: Corner Quoins, Stepped Piers & White-Birch Half-Timbering
  const southNorthPosts = [FH_X0 + 2, sc(38), sc(50), sc(72), sc(84), FH_X1 - 2];
  const westEastPosts = [FH_Z0 + 2, sc(38), sc(56), sc(74), FH_Z1 - 2];

  for (const [stamp, u0, u1, posts] of [
    [fSouth, FH_X0, FH_X1, southNorthPosts],
    [fNorth, FH_X0, FH_X1, southNorthPosts],
    [fWest, FH_Z0, FH_Z1, westEastPosts],
    [fEast, FH_Z0, FH_Z1, westEastPosts],
  ]) {
    // Cobblestone water-table coping & corner quoins
    stamp(u0, 12, 1, u1, 13, 2, P.cobbleLight, 'stone');
    addCornerQuoins(stamp, u0, 1, 1, 11, P);
    addCornerQuoins(stamp, u1, -1, 1, 11, P);

    // Horizontal white-birch sill, FLOOR2 jetty belt beam with corbels & EAVES plate
    stamp(u0, 14, 1, u1, 16, 2, P.birchBark, 'timber');
    stamp(u0, FLOOR2 - 1, 1, u1, FLOOR2 + 2, 3, P.birchBark, 'timber');
    stamp(u0, EAVES - 2, 1, u1, EAVES, 3, P.birchBark, 'timber');
    for (let cu = u0 + 8; cu <= u1 - 8; cu += 12) {
      stamp(cu - 1, FLOOR2 - 4, 1, cu + 1, FLOOR2 - 2, 2, P.birchDark, 'timber');
      stamp(cu - 1, EAVES - 5, 1, cu + 1, EAVES - 3, 2, P.birchDark, 'timber');
    }

    // Stepped cobblestone plinth piers & vertical white-birch pilasters with dark bark flecks
    for (const pu of posts) {
      steppedPier(stamp, { center: pu, base: 14, spring: EAVES - 2, half: 2, stone: P.birchBark, trim: P.birchDark });
      for (let fy = 22; fy < EAVES - 4; fy += 12) {
        stamp(pu - 1, fy, 2, pu + 1, fy, 2, P.birchFleck, 'timber');
      }
    }
  }

  // 4. Floor 2 Honey-Birch Loft Deck (y = FLOOR2 - 2 .. FLOOR2)
  clampBox(g, FH_X0 + 4, FLOOR2 - 2, FH_Z0 + 4, FH_X1 - 4, FLOOR2, FH_Z1 - 4, P.birchHoney, 'timber');
  for (let jz = FH_Z0 + 18; jz <= FH_Z1 - 18; jz += 22) {
    clampBox(g, FH_X0 + 5, FLOOR2 - 5, jz, FH_X1 - 5, FLOOR2 - 3, jz + 2, P.timberOak, 'timber');
  }

  // 5. True Hollowed Arched Portals (g.clearBox, ZERO blocking glass)
  // 5a. South Main Homestead Portal (2.00m wide x 2.50m high)
  g.clearBox(FH_MID - 16, 1, FH_Z1 - 6, FH_MID + 16, DOOR_H, FH_Z1 + 5);
  archRing(fSouth, {
    center: FH_MID,
    spring: DOOR_H - 13,
    radius: 16,
    thickness: 3,
    depth: 4,
    stone: P.birchDark,
    joint: P.timberOak,
    key: P.cobbleLight,
  });
  fSouth(FH_MID - 19, 1, -2, FH_MID - 17, DOOR_H, 2, P.birchDark, 'timber');
  fSouth(FH_MID + 17, 1, -2, FH_MID + 19, DOOR_H, 2, P.birchDark, 'timber');
  clampBox(g, FH_MID - 16, 0, FH_Z1 - 5, FH_MID + 16, 0, FH_Z1 + 3, P.cobbleLight, 'stone');

  // 5b. North Backyard Garden Doorway (1.81m wide x 2.38m high)
  const northCx = sc(61);
  g.clearBox(northCx - 14, 1, FH_Z0 - 5, northCx + 15, 38, FH_Z0 + 6);
  archRing(fNorth, {
    center: northCx,
    spring: 26,
    radius: 14,
    thickness: 3,
    depth: 4,
    stone: P.birchDark,
    joint: P.timberOak,
    key: P.cobbleLight,
  });
  clampBox(g, northCx - 14, 0, FH_Z0 - 3, northCx + 15, 0, FH_Z0 + 5, P.cobbleLight, 'stone');

  // 6. South White-Birch Timber Porch + Hanging Porch Lantern (`birch_porch_lantern`)
  const PORT_X0 = FH_MID - 24;
  const PORT_X1 = FH_MID + 24;
  const PORT_Z1 = FH_Z1 + sc(13); // 168
  for (const cx of [PORT_X0, PORT_X1 - 3]) {
    clampBox(g, cx, 1, PORT_Z1 - 3, cx + 3, 10, PORT_Z1, P.cobbleMid, 'stone');
    clampBox(g, cx, 11, PORT_Z1 - 3, cx + 3, 48, PORT_Z1, P.birchBark, 'timber');
    clampBox(g, cx, 24, PORT_Z1, cx + 2, 24, PORT_Z1, P.birchFleck, 'timber');
    clampBox(g, cx, 38, PORT_Z1, cx + 2, 38, PORT_Z1, P.birchFleck, 'timber');
  }
  clampBox(g, PORT_X0, 48, FH_Z1, PORT_X1, 51, PORT_Z1, P.timberOak, 'timber');
  for (let py = 0; py <= 13; py += 1) {
    const hw = 25 - Math.round(py * 1.9);
    if (hw < 1) break;
    clampBox(g, FH_MID - hw, 52 + py, FH_Z1, FH_MID + hw, 52 + py, PORT_Z1 - 2, P.plasterWarm, 'plaster');
    const col = (py % 2 === 0) ? P.thatchGold : P.thatchMid;
    clampBox(g, FH_MID - hw - 2, 52 + py, FH_Z1, FH_MID - hw, 53 + py, PORT_Z1 + 2, col, 'timber');
    clampBox(g, FH_MID + hw, 52 + py, FH_Z1, FH_MID + hw + 2, 53 + py, PORT_Z1 + 2, col, 'timber');
  }
  clampBox(g, FH_MID - 2, 65, FH_Z1, FH_MID + 2, 67, PORT_Z1 + 2, P.terracottaRidge, 'stone');

  // Named movable submesh #1: `birch_porch_lantern` hanging beneath South porch beam (touching y=48)
  clampBox(g, FH_MID, 42, PORT_Z1 - 3, FH_MID, 48, PORT_Z1 - 3, P.ironDark, PORCH_LANTERN_KEY);
  clampBox(g, FH_MID - 2, 40, PORT_Z1 - 5, FH_MID + 2, 42, PORT_Z1 - 1, P.ironDark, PORCH_LANTERN_KEY);
  clampBox(g, FH_MID - 1, 37, PORT_Z1 - 4, FH_MID + 1, 39, PORT_Z1 - 2, P.lanternGlow, PORCH_LANTERN_KEY);
  clampBox(g, FH_MID - 2, 35, PORT_Z1 - 5, FH_MID + 2, 36, PORT_Z1 - 1, P.brassGold, PORCH_LANTERN_KEY);

  // 7. East Open-Post Hay & Firewood Lean-To Shed (SHED_X0..SHED_X1, SHED_Z0..SHED_Z1)
  for (const sz of [SHED_Z0, sc(46), sc(66), SHED_Z1 - 3]) {
    clampBox(g, SHED_X1 - 3, 1, sz, SHED_X1, 48, sz + 3, P.birchBark, 'timber');
    clampBox(g, SHED_X1, 19, sz + 1, SHED_X1, 19, sz + 2, P.birchFleck, 'timber');
    clampBox(g, SHED_X1, 35, sz + 1, SHED_X1, 35, sz + 2, P.birchFleck, 'timber');
  }
  clampBox(g, SHED_X0, 46, SHED_Z0, SHED_X1, 49, SHED_Z0 + 3, P.timberOak, 'timber');
  clampBox(g, SHED_X0, 46, SHED_Z1 - 3, SHED_X1, 49, SHED_Z1, P.timberOak, 'timber');
  clampBox(g, SHED_X1 - 3, 46, SHED_Z0, SHED_X1, 49, SHED_Z1, P.timberOak, 'timber');
  for (let sx = SHED_X0; sx <= SHED_X1 + 3; sx += 1) {
    const t = (sx - SHED_X0) / (SHED_X1 + 3 - SHED_X0);
    const sy = Math.round(50 + (1 - t) * 22);
    const col = (sx % 4 === 0) ? P.thatchMid : P.thatchGold;
    clampBox(g, sx, sy, SHED_Z0 - 3, sx, sy + 2, SHED_Z1 + 3, col, 'timber');
  }
  // Stacked golden hay bales, grain sacks & split firewood logs under the East shed
  clampBox(g, SHED_X0 + 6, 1, sc(32), SHED_X0 + 29, 14, sc(44), P.hayBale, 'timber');
  clampBox(g, SHED_X0 + 10, 15, sc(34), SHED_X0 + 26, 26, sc(42), P.hayBale, 'timber');
  clampBox(g, SHED_X0 + 6, 1, sc(50), SHED_X0 + 22, 13, sc(60), P.sackLinen, 'timber');
  clampBox(g, SHED_X0 + 24, 1, sc(52), SHED_X0 + 35, 10, sc(60), P.sackLinen, 'timber');
  clampBox(g, SHED_X0 + 3, 1, sc(66), SHED_X0 + 16, 19, sc(80), P.timberOak, 'timber');
  clampBox(g, SHED_X0 + 5, 3, sc(67), SHED_X0 + 14, 17, sc(79), P.birchDark, 'timber');

  // 8. Continuous Walkable Interior Honey-Birch Staircase (1F 0.0m -> 2F 3.19m)
  g.clearBox(ST_X0, 1, 55, ST_X1, EAVES - 3, 108);
  const stairSteps = 26;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = Math.min(FLOOR2, 1 + s * 2);
    const sz1 = ST_Z_START - s * 2;
    const sz0 = sz1 - 1;
    clampBox(g, ST_X0, 1, sz0, ST_X1, sy - 1, sz1, P.timberOak, 'timber');
    clampBox(g, ST_X0, sy, sz0, ST_X1, sy, sz1, P.birchHoney, 'timber');
  }
  // Solidly seated 2F birch stair guardrails on uncut FLOOR2 slab
  clampBox(g, ST_X0 - 2, FLOOR2 + 1, 56, ST_X0 - 1, FLOOR2 + 14, 58, P.timberOak, 'timber');
  clampBox(g, ST_X0 - 2, FLOOR2 + 1, 82, ST_X0 - 1, FLOOR2 + 14, 84, P.timberOak, 'timber');
  clampBox(g, ST_X0 - 2, FLOOR2 + 1, 109, ST_X0 - 1, FLOOR2 + 14, 111, P.timberOak, 'timber');
  clampBox(g, ST_X0 - 2, FLOOR2 + 13, 56, ST_X0 - 1, FLOOR2 + 14, 111, P.birchDark, 'timber');
  clampBox(g, ST_X0 - 2, FLOOR2 + 7, 56, ST_X0 - 1, FLOOR2 + 8, 111, P.birchDark, 'timber');
  clampBox(g, ST_X0 - 2, FLOOR2 + 1, 109, ST_X1, FLOOR2 + 14, 110, P.timberOak, 'timber');

  // 9. West Brick-and-Cobble Hearth & Continuous Hollow Chimney Flue
  clampBox(g, CHIM_X0, 1, CHIM_Z0, CHIM_X1, 48, CHIM_Z1, P.cobbleMid, 'stone');
  clampBox(g, CHIM_X0, 49, CHIM_Z0, CHIM_X1, CHIM_TOP, CHIM_Z1, P.chimneyBrick, 'stone');
  clampBox(g, CHIM_X0 - 2, CHIM_TOP - 3, CHIM_Z0 - 2, CHIM_X1 + 2, CHIM_TOP, CHIM_Z1 + 2, P.chimneyMortar, 'stone');
  g.clearBox(CHIM_X0 + 5, 1, CHIM_Z0 + 5, CHIM_X1 + 3, 21, CHIM_Z1 - 5);
  g.clearBox(FLUE_X0, 13, FLUE_Z0, FLUE_X1, CHIM_TOP + 3, FLUE_Z1);
  clampBox(g, CHIM_X0 + 3, 1, CHIM_Z0 + 5, CHIM_X0 + 4, 21, CHIM_Z1 - 5, P.chimneyBrick, 'stone');
  clampBox(g, CHIM_X0 + 6, 1, CHIM_Z0 + 6, CHIM_X1 - 3, 4, CHIM_Z1 - 6, P.emberGlow, 'emissive_lamp');
  clampBox(g, CHIM_X1 - 2, 22, CHIM_Z0 + 2, CHIM_X1 + 3, 24, CHIM_Z1 - 2, P.timberOak, 'timber');

  // 10. Steep Golden-Thatch Gable Roof with Terracotta Ridge & Brass Rooster Vane (`farmhouse_rooster_vane`)
  const roofHalfZ = Math.floor((FH_Z1 - FH_Z0) / 2); // 57
  const roofSteps = RIDGE - EAVES; // 45
  for (let step = 0; step <= roofSteps; step += 1) {
    const ry = EAVES + step;
    const inset = Math.round((step / roofSteps) * (roofHalfZ - 2));
    const rz0 = FH_Z0 - 3 + inset;
    const rz1 = FH_Z1 + 3 - inset;
    if (rz0 > rz1) break;
    if (step < roofSteps - 1) {
      clampBox(g, FH_X0, ry, rz0 + 3, FH_X0 + 4, ry, rz1 - 3, P.plasterWarm, 'plaster');
      clampBox(g, FH_X1 - 4, ry, rz0 + 3, FH_X1, ry, rz1 - 3, P.plasterWarm, 'plaster');
    }
    const thatchCol = (step % 5 === 0) ? P.thatchDark : ((step % 2 === 0) ? P.thatchGold : P.thatchMid);
    clampBox(g, FH_X0 - 5, ry, rz0, FH_X1 + 5, ry, rz0 + 4, thatchCol, 'timber');
    clampBox(g, FH_X0 - 5, ry, rz1 - 4, FH_X1 + 5, ry, rz1, thatchCol, 'timber');
    // Birch gable bargeboards
    clampBox(g, FH_X0 - 5, ry, rz0, FH_X0 - 3, ry, rz0 + 4, P.birchDark, 'timber');
    clampBox(g, FH_X0 - 5, ry, rz1 - 4, FH_X0 - 3, ry, rz1, P.birchDark, 'timber');
    clampBox(g, FH_X1 + 3, ry, rz0, FH_X1 + 5, ry, rz0 + 4, P.birchDark, 'timber');
    clampBox(g, FH_X1 + 3, ry, rz1 - 4, FH_X1 + 5, ry, rz1, P.birchDark, 'timber');
  }
  // Terracotta ridge cap
  const ridgeZ = Math.round((FH_Z0 + FH_Z1) * 0.5); // 90
  clampBox(g, FH_X0 - 5, RIDGE, ridgeZ - 2, FH_X1 + 5, RIDGE + 3, ridgeZ + 2, P.terracottaRidge, 'stone');

  // Named movable submesh #2: `farmhouse_rooster_vane` anchored on West ridge cap
  const vx = FH_X0 + 3;
  const vz = ridgeZ;
  clampBox(g, vx, RIDGE + 3, vz, vx + 1, RIDGE + 13, vz, P.ironDark, ROOSTER_VANE_KEY);
  clampBox(g, vx - 6, RIDGE + 8, vz, vx + 6, RIDGE + 9, vz, P.brassGold, ROOSTER_VANE_KEY);
  clampBox(g, vx - 3, RIDGE + 10, vz, vx + 3, RIDGE + 13, vz, P.brassGold, ROOSTER_VANE_KEY);
  clampBox(g, vx - 5, RIDGE + 12, vz, vx - 4, RIDGE + 14, vz, P.terracottaRidge, ROOSTER_VANE_KEY);
  clampBox(g, vx + 4, RIDGE + 11, vz, vx + 5, RIDGE + 12, vz, P.brassGold, ROOSTER_VANE_KEY);

  // Re-clear chimney flue cleanly through the thatch roof slope
  g.clearBox(FLUE_X0, EAVES, FLUE_Z0, FLUE_X1, CHIM_TOP + 3, FLUE_Z1);

  // 11. Interior 1F & 2F Homestead Furnishings
  clampBox(g, sc(34), 1, sc(25), sc(50), 13, sc(31), P.timberOak, 'timber');
  clampBox(g, sc(33), 14, sc(24), sc(51), 15, sc(32), P.birchHoney, 'timber');
  buildLantern(g, sc(38), 16, sc(28), P);
  clampBox(g, sc(48), 1, sc(58), sc(50), 11, sc(64), P.timberOak, 'timber');
  clampBox(g, sc(64), 1, sc(58), sc(66), 11, sc(64), P.timberOak, 'timber');
  clampBox(g, sc(46), 12, sc(56), sc(68), 13, sc(66), P.birchHoney, 'timber');
  clampBox(g, sc(48), 1, sc(50), sc(66), 6, sc(53), P.birchDark, 'timber');
  clampBox(g, sc(48), 1, sc(69), sc(66), 6, sc(72), P.birchDark, 'timber');
  buildLantern(g, sc(57), 14, sc(61), P);

  clampBox(g, sc(26), FLOOR2 + 1, sc(26), sc(42), FLOOR2 + 6, sc(44), P.timberOak, 'timber');
  clampBox(g, sc(27), FLOOR2 + 7, sc(27), sc(41), FLOOR2 + 10, sc(43), P.quiltGreen, 'timber');
  clampBox(g, sc(28), FLOOR2 + 11, sc(27), sc(40), FLOOR2 + 12, sc(31), P.pillowCream, 'timber');
  clampBox(g, sc(56), FLOOR2 + 1, sc(25), sc(68), FLOOR2 + 11, sc(31), P.birchDark, 'timber');
  clampBox(g, sc(56), FLOOR2 + 11, sc(25), sc(68), FLOOR2 + 13, sc(31), P.ironDark, 'metal');
  clampBox(g, sc(61), FLOOR2 + 6, sc(31), sc(63), FLOOR2 + 9, sc(32), P.brassGold, 'metal');
  clampBox(g, sc(72), FLOOR2 + 1, sc(25), sc(80), FLOOR2 + 11, sc(32), P.sackLinen, 'timber');
  buildLantern(g, sc(46), FLOOR2 + 1, sc(27), P);

  // 12. Green-Shuttered Warm-Amber Mullioned Windows (8 windows)
  buildFarmWindow(g, fSouth, 'south', FH_Z1, sc(34), 19, 8, 18, P, glassPanes, true);
  buildFarmWindow(g, fSouth, 'south', FH_Z1, sc(88), 19, 8, 18, P, glassPanes, true);
  buildFarmWindow(g, fSouth, 'south', FH_Z1, sc(36), FLOOR2 + 16, 8, 18, P, glassPanes, false);
  buildFarmWindow(g, fSouth, 'south', FH_Z1, FH_MID, FLOOR2 + 16, 8, 18, P, glassPanes, false);
  buildFarmWindow(g, fSouth, 'south', FH_Z1, sc(86), FLOOR2 + 16, 8, 18, P, glassPanes, false);
  buildFarmWindow(g, fNorth, 'north', FH_Z0, sc(38), FLOOR2 + 16, 8, 18, P, glassPanes, false);
  buildFarmWindow(g, fNorth, 'north', FH_Z0, sc(74), FLOOR2 + 16, 8, 18, P, glassPanes, false);
  buildFarmWindow(g, fWest, 'west', FH_X0, sc(76), FLOOR2 + 16, 8, 18, P, glassPanes, false);

  // 13. Homestead Linen Harvest Banners anchored to solid 2F exterior brackets (2 clothParts)
  const bannerSpecs = [
    { x: sc(24), z: FH_Z1 + 3, yTop: sc(56), rotY: 0, tint: 0x4d7354, phase: 0.3 },
    { x: sc(98), z: FH_Z1 + 3, yTop: sc(56), rotY: 0, tint: 0xc49c54, phase: 1.4 },
  ];
  for (const b of bannerSpecs) {
    clampBox(g, b.x - 5, b.yTop, FH_Z1, b.x + 5, b.yTop + 1, FH_Z1 + 3, P.timberOak, 'timber');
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

  // Re-assert clear portals
  g.clearBox(FH_MID - 16, 1, FH_Z1 - 6, FH_MID + 16, DOOR_H, FH_Z1 + 5);
  g.clearBox(northCx - 14, 1, FH_Z0 - 5, northCx + 15, 38, FH_Z0 + 6);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id || entryId, g, effectiveCtx, {
    roughness: 0.87,
    metalness: 0.12,
    voxelSizeMeters: VS,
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
  handle.voxelSizeMeters = VS;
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.625,10.125,9.5],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":5.05,"hz":3.8,"floorY":0,"ceiling":8.6062}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
