/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p3b_c10_rdw_roadwatch_timber_lookout.js
 * Phase 3B -> Unified Variant B Precision Upgrade (0.0625m / 1/16m):
 * `c10_rdw_roadwatch_timber_lookout` - 守路木望台
 * (Roadwatch Timber Lookout Tower).
 *
 * Unified Variant B Precision Craft & Highway Watchtower Preservation:
 *  1. Complete `levels_disconnected` preservation at 0.0625m resolution:
 *       - Two continuous 1.50m-wide 51-step solid-riser pine timber staircases
 *         forming a clear switchback circulation:
 *           * East stair: Floor 1 Fieldstone Guardroom (0.00m) -> Floor 2 Timber Bent Deck (3.20m).
 *           * West stair: Floor 2 Timber Bent Deck (3.20m) -> Floor 3 Cantilevered Watch-Platform (6.40m).
 *       - Generous stairwell cutouts with >= 2.80m clear headroom and solidly seated
 *         guardrails on uncut floor slabs (`levels: [0, 3.2, 6.4]`).
 *  2. True hollowed guardroom portal (`g.clearBox`, zero blocking glass):
 *       - South central arched guardroom entry (2.00m wide x 2.625m high) framed by
 *         `ArchitecturalRelief` (`wallFrame`, `archRing`, `steppedPier`), heavy timber
 *         jambs, iron-strapped lintel, and warm guardroom sconce lanterns.
 *  3. Authentic roadwatch tower craft & nocturnal beacon glow:
 *       - Battered fieldstone guardroom plinth at y = 0 with waterline moisture shading,
 *         stepped corner buttresses, NW corner hearth with continuous hollow vertical flue
 *         and stepped chimney cap, cross-braced heavy pine timber bents with iron tie-plates,
 *         corbelled cantilevered upper watch-platform with timber crenellations, SE windproof
 *         signal brazier, steep pitched cedar-shingle watch-hut roof with hip ribs and rafter
 *         tails, and signal mast.
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`,
 *     and `atomicSpec`:
 *       - `signal_brass_gong`: swinging hammered-brass warning gong on SW watch-deck frame.
 *       - `roadwatch_signal_vane`: rotating iron-and-brass wind vane crowning the signal mast.
 *  5. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`) with flush ground seating (`bufMinY === 0`).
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

export const entryId = 'c10_rdw_roadwatch_timber_lookout';

const VS = 0.0625; // 1/16m (62.5mm) Unified Variant B micro-voxel craft
const GRID_W = 160; // 10.00m width
const GRID_H = 220; // 13.75m height
const GRID_D = 160; // 10.00m depth

const GRADE = 0; // 0.00m Floor 1 Fieldstone Guardroom
const FLOOR2 = 51; // 3.1875m Floor 2 Cross-Braced Timber Bent Deck
const FLOOR3 = 102; // 6.375m Floor 3 Cantilevered Upper Watch-Platform
const EAVES = 154; // 9.625m Watch-Hut Pitched Cedar-Shingle Eaves
const RIDGE = 186; // 11.625m Cedar-Shingle Roof Ridge
const MAST_TOP = 212; // 13.25m Signal Mast & Vane Crown

const MID = 80; // X centerline (5.00m)
const MID_Z = 80; // Z centerline (5.00m)

// Core Guardroom & Timber Bent Footprint (6.44m x 6.44m)
const TW_X0 = 29;
const TW_X1 = 131;
const TW_Z0 = 29;
const TW_Z1 = 131;

// Cantilevered Upper Watch-Platform Footprint (7.69m x 7.69m)
const WC_X0 = 19;
const WC_X1 = 141;
const WC_Z0 = 19;
const WC_Z1 = 141;

// South Central Guardroom Portal (2.00m wide x 2.625m high)
const DOOR_W = 32;
const DOOR_H = 42;

// Stair 1: East side (1F 0.0m -> 2F 3.19m), 51 steps ascending South -> North
const ST1_X0 = 102;
const ST1_X1 = 125;
const ST1_Z_START = 118; // z = 118 (y=1) -> z = 68 (y=51)

// Stair 2: West side (2F 3.19m -> 3F 6.38m), 51 steps ascending North -> South
const ST2_X0 = 38;
const ST2_X1 = 61;
const ST2_Z_START = 67; // z = 67 (y=52) -> z = 117 (y=102)

// Northwest Guardroom Corner Hearth & Continuous Hollow Chimney Flue
const CHIM_X0 = 32;
const CHIM_X1 = 45;
const CHIM_Z0 = 32;
const CHIM_Z1 = 45;
const FLUE_X0 = 37;
const FLUE_X1 = 40;
const FLUE_Z0 = 37;
const FLUE_Z1 = 40;
const CHIM_TOP = 173;

// Movable child submesh keys
const GONG_KEY = 'signal_brass_gong';
const VANE_KEY = 'roadwatch_signal_vane';

function toLocalX(gx) {
  return +((gx - MID) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - MID_Z) * VS).toFixed(4);
}

const GUARDROOM_HEARTH_SPEC = Object.freeze({
  id: 'guardroom_corner_warming_hearth',
  roomId: 'fieldstone_guardroom',
  kind: 'watchtower_stone_hearth',
  firebox: Object.freeze({
    x: toLocalX(38),
    y: toLocalY(6),
    z: toLocalZ(40),
    minX: toLocalX(CHIM_X0 + 2),
    maxX: toLocalX(CHIM_X1 - 2),
    minY: toLocalY(2),
    maxY: toLocalY(19),
    minZ: toLocalZ(CHIM_Z0 + 3),
    maxZ: toLocalZ(CHIM_Z1 + 2),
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
  name: '守路木望台',
  nameZh: '守路木望台',
  nameEn: 'Roadwatch Timber Lookout Tower',
  buildingRole: 'highway_timber_watchtower',
  polityId: 'kingdom_central_highway',
  tier: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  stories: 3,
  storyHeightsMeters: Object.freeze([3.2, 3.2, 3.2]),
  doorClearWidthM: 2.0,
  doorClearHeightM: 2.625,
  footprintMeters: Object.freeze({ width: 7.6, depth: 7.6 }),
  palette: Object.freeze({
    stoneDark: 0x67655e,
    stoneMid: 0x868278,
    limestoneTrim: 0xb2ab99,
    pineDark: 0x523925,
    pineMid: 0x795638,
    pinePlank: 0x8f6947,
    shingleCedar: 0x5c3626,
    shingleDark: 0x45281c,
    ironDark: 0x2f333a,
    brassGong: 0xd4a442,
    bannerCrimson: 0x8f2924,
    bannerOchre: 0xc98a2c,
    bannerSlate: 0x3b4a59,
    lanternGlow: 0xffb347,
    emberGlow: 0xff7020,
  }),
});

export const facadePlan = Object.freeze({
  style: 'highway_fieldstone_plinth_and_cross_braced_timber_lookout',
  primaryEntrance: 'south',
  facades: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'arched_south_guardroom_entry_with_iron_strapped_lintel',
        'cross_braced_pine_timber_bent_frame_and_diagonal_x_braces',
        'cantilevered_crenellated_watch_platform_with_brass_signal_gong',
        'steep_cedar_shingle_watch_hut_roof_and_road_guard_banners',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'battered_fieldstone_rear_plinth_and_nw_hearth_chimney',
        'recessed_north_guardroom_window_and_x_braced_timber_bents',
        'crenellated_north_watch_deck_with_ochre_banner',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'stepped_fieldstone_corner_buttresses_and_recessed_window',
        'cross_braced_west_timber_bents_enclosing_upper_stair',
        'cantilevered_corbel_brackets_and_slate_banner',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'stepped_fieldstone_corner_buttresses_and_recessed_window',
        'cross_braced_east_timber_bents_and_southeast_signal_brazier',
        'cantilevered_watch_platform_with_crimson_banner',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  assetId: entryId,
  interiorMode: 'procedural',
  interiorRoomType: 'roadwatch_timber_lookout',
  walkable: true,
  stories: 3,
  floors: Object.freeze([0, 3.2, 6.4]),
  storyHeightsMeters: Object.freeze([3.2, 3.2, 3.2]),
  facilities: Object.freeze({
    hearths: Object.freeze([GUARDROOM_HEARTH_SPEC]),
  }),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  doorBaseY: GRADE,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE + 1,
    cellZ: TW_Z1,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  plan: Object.freeze({
    a: TW_X0,
    b: TW_X1,
    c: TW_Z0,
    d: TW_Z1,
    mid: MID,
    grade: GRADE,
    plate: EAVES,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'fieldstone_guardroom',
      name: '一层毛石守路值班室',
      floor: 1,
      floorYMeters: 0,
      boundsVoxels: Object.freeze({ x0: TW_X0 + 5, x1: TW_X1 - 5, y0: 1, y1: FLOOR2 - 1, z0: TW_Z0 + 5, z1: TW_Z1 - 5 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'timber_bent_mid_deck',
      name: '二层原木斜撑转折平台',
      floor: 2,
      floorYMeters: 3.2,
      boundsVoxels: Object.freeze({ x0: TW_X0 + 4, x1: TW_X1 - 4, y0: FLOOR2 + 1, y1: FLOOR3 - 1, z0: TW_Z0 + 4, z1: TW_Z1 - 4 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'cantilevered_watch_platform',
      name: '三层外挑挑檐瞭望哨台',
      floor: 3,
      floorYMeters: 6.4,
      boundsVoxels: Object.freeze({ x0: WC_X0 + 4, x1: WC_X1 - 4, y0: FLOOR3 + 1, y1: EAVES - 1, z0: WC_Z0 + 4, z1: WC_Z1 - 4 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'east_guardroom_to_bent_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: ST1_X0, x1: ST1_X1, y0: GRADE + 1, y1: FLOOR2, z0: ST1_Z_START - 50, z1: ST1_Z_START }),
      direction: 'north',
    }),
    Object.freeze({
      id: 'west_bent_to_watch_stair',
      fromFloor: 2,
      toFloor: 3,
      boundsVoxels: Object.freeze({ x0: ST2_X0, x1: ST2_X1, y0: FLOOR2 + 1, y1: FLOOR3, z0: ST2_Z_START, z1: ST2_Z_START + 50 }),
      direction: 'south',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'guardroom_south_portal',
      face: 'south',
      floor: 1,
      clearWidthMeters: +(DOOR_W * VS).toFixed(4),
      clearHeightMeters: +(DOOR_H * VS).toFixed(4),
      boundsVoxels: Object.freeze({ x0: MID - 16, x1: MID + 16, y0: 1, y1: DOOR_H, z0: TW_Z1 - 5, z1: TW_Z1 + 5 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'guardroom_corner_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: CHIM_X0 + 2, x1: CHIM_X1 - 2, y0: 2, y1: 19, z0: CHIM_Z0 + 3, z1: CHIM_Z1 + 2 }),
      boundsVoxels: Object.freeze({ x0: FLUE_X0, x1: FLUE_X1, y0: 13, y1: CHIM_TOP + 2, z0: FLUE_Z0, z1: FLUE_Z1 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: GONG_KEY,
    kind: 'signal_brass_gong',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(34), toLocalY(FLOOR3 + 26), toLocalZ(128)]),
    amplitude: 0.24,
    periodSec: 3.4,
    phase: 0.2,
  }),
  Object.freeze({
    node: VANE_KEY,
    kind: 'roadwatch_signal_vane',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(MAST_TOP - 3), toLocalZ(MID_Z)]),
    amplitude: 0.85,
    periodSec: 8.2,
    phase: 1.1,
  }),
]);

export const furnishingMeta = Object.freeze({
  buildingRole: 'highway_timber_watchtower',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'socket_guardroom_south_portal',
      role: 'entrance',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(TW_Z1 + 16) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(TW_Z1 + 3) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(TW_Z1 - 10) }) }),
    }),
    Object.freeze({
      id: 'socket_guardroom_hearth',
      role: 'station',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(51), y: 0, z: toLocalZ(54) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(42), y: 0, z: toLocalZ(48) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(58), y: 0, z: toLocalZ(61) }) }),
    }),
    Object.freeze({
      id: 'socket_watch_signal_brazier',
      role: 'light',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(112), y: 6.4, z: toLocalZ(118) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(122), y: 6.4, z: toLocalZ(125) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(106), y: 6.4, z: toLocalZ(112) }) }),
    }),
    Object.freeze({
      id: 'socket_signal_brass_gong',
      role: 'control',
      part: GONG_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(45), y: 6.4, z: toLocalZ(122) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(37), y: 6.4, z: toLocalZ(125) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(51), y: 6.4, z: toLocalZ(115) }) }),
    }),
    Object.freeze({
      id: 'socket_roadwatch_signal_vane',
      role: 'control',
      part: VANE_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 6.4, z: toLocalZ(MID_Z + 22) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 6.4, z: toLocalZ(MID_Z + 16) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 6.4, z: toLocalZ(MID_Z + 29) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_guardroom_south',
      kind: 'door',
      socket: 'socket_guardroom_south_portal',
      at: Object.freeze([toLocalX(MID), 0, toLocalZ(TW_Z1)]),
    }),
    Object.freeze({
      id: 'station_guardroom_hearth',
      kind: 'station',
      domain: 'cooking',
      socket: 'socket_guardroom_hearth',
      at: Object.freeze([toLocalX(38), 0.4, toLocalZ(45)]),
    }),
    Object.freeze({
      id: 'light_watch_signal_brazier',
      kind: 'light',
      socket: 'socket_watch_signal_brazier',
      at: Object.freeze([toLocalX(128), 7.2, toLocalZ(128)]),
    }),
    Object.freeze({
      id: 'control_signal_brass_gong',
      kind: 'control',
      node: GONG_KEY,
      socket: 'socket_signal_brass_gong',
      at: Object.freeze([toLocalX(34), 7.6, toLocalZ(128)]),
    }),
    Object.freeze({
      id: 'control_roadwatch_signal_vane',
      kind: 'control',
      node: VANE_KEY,
      socket: 'socket_roadwatch_signal_vane',
      at: Object.freeze([toLocalX(MID), 13.0, toLocalZ(MID_Z)]),
    }),
  ]),
});

function drawThickDiagonalX(g, x0, y0, x1, y1, z0, z1, color, mat) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    g.box(x - 1, y - 1, z0, x + 2, y + 2, z1, color, mat);
  }
}

function drawThickDiagonalZ(g, z0, y0, z1, y1, x0, x1, color, mat) {
  const steps = Math.max(Math.abs(z1 - z0), Math.abs(y1 - y0));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const z = Math.round(z0 + (z1 - z0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    g.box(x0, y - 1, z - 1, x1, y + 2, z + 2, color, mat);
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const P = spec.palette;

  // Surface-crafted paint() palettes (zero large flat solid fills)
  const stoneDark = paint('ashlar', P.stoneDark);
  const stoneDamp = paint('ashlar', 0x52524a);
  const stoneMid = paint('ashlar', P.stoneMid);
  const stoneShadow = paint('ashlar', 0x6f6c64);
  const limestone = paint('ashlar', P.limestoneTrim);
  const pineDark = paint('timber', P.pineDark);
  const pineMid = paint('timber', P.pineMid);
  const pinePlank = paint('timber', P.pinePlank);
  const pineTread = paint('timber', shadeColorHex(P.pinePlank, 0.94));
  const pineEnd = paint('endgrain', 0x5f422b);
  const cedarShingle = paint('thatch', P.shingleCedar);
  const cedarRib = paint('tile', P.shingleDark);
  const iron = paint('metal', P.ironDark);
  const brass = paint('metal', P.brassGong);
  const lanternGlow = paint('plaster', P.lanternGlow);
  const emberGlow = paint('plaster', P.emberGlow);

  // =========================================================================
  // 1. GROUNDED FIELDSTONE PLINTH APRON (y = 0) & 1F GUARDROOM WALLS
  // =========================================================================
  // Flush ground apron (bufMinY === 0)
  g.box(19, GRADE, 19, 141, GRADE, 141, stoneDark, 'ashlar');
  g.box(TW_X0 + 3, GRADE, TW_Z0 + 3, TW_X1 - 3, GRADE, TW_Z1 - 3, stoneMid, 'ashlar');

  // 1F Battered Fieldstone Guardroom Walls (y = 1 .. FLOOR2, 5 voxels thick)
  g.box(TW_X0, 1, TW_Z0, TW_X1, FLOOR2, TW_Z0 + 4, stoneMid, 'ashlar'); // North
  g.box(TW_X0, 1, TW_Z1 - 4, TW_X1, FLOOR2, TW_Z1, stoneMid, 'ashlar'); // South
  g.box(TW_X0, 1, TW_Z0, TW_X0 + 4, FLOOR2, TW_Z1, stoneMid, 'ashlar'); // West
  g.box(TW_X1 - 4, 1, TW_Z0, TW_X1, FLOOR2, TW_Z1, stoneMid, 'ashlar'); // East

  // Base-wall moisture darkening (y = 1 .. 10) & under-cornice shadow (y = FLOOR2 - 5 .. FLOOR2 - 3)
  g.box(TW_X0, 1, TW_Z0, TW_X1, 10, TW_Z0 + 1, stoneDamp, 'ashlar');
  g.box(TW_X0, 1, TW_Z1 - 1, TW_X1, 10, TW_Z1, stoneDamp, 'ashlar');
  g.box(TW_X0, 1, TW_Z0, TW_X0 + 1, 10, TW_Z1, stoneDamp, 'ashlar');
  g.box(TW_X1 - 1, 1, TW_Z0, TW_X1, 10, TW_Z1, stoneDamp, 'ashlar');

  g.box(TW_X0, FLOOR2 - 5, TW_Z0, TW_X1, FLOOR2 - 3, TW_Z0 + 1, stoneShadow, 'ashlar');
  g.box(TW_X0, FLOOR2 - 5, TW_Z1 - 1, TW_X1, FLOOR2 - 3, TW_Z1, stoneShadow, 'ashlar');
  g.box(TW_X0, FLOOR2 - 5, TW_Z0, TW_X0 + 1, FLOOR2 - 3, TW_Z1, stoneShadow, 'ashlar');
  g.box(TW_X1 - 1, FLOOR2 - 5, TW_Z0, TW_X1, FLOOR2 - 3, TW_Z1, stoneShadow, 'ashlar');

  // Stepped Corner Buttresses & Rusticated Limestone Stringcourse
  for (const [bx0, bx1] of [[TW_X0 - 5, TW_X0 + 5], [TW_X1 - 5, TW_X1 + 5]]) {
    for (const [bz0, bz1] of [[TW_Z0 - 5, TW_Z0 + 5], [TW_Z1 - 5, TW_Z1 + 5]]) {
      g.box(bx0, 1, bz0, bx1, 25, bz1, stoneDark, 'ashlar');
      g.box(bx0, 1, bz0, bx1, 9, bz1, stoneDamp, 'ashlar');
      g.box(bx0 + 2, 26, bz0 + 2, bx1 - 2, 38, bz1 - 2, stoneDark, 'ashlar');
      g.box(bx0 + 2, 39, bz0 + 2, bx1 - 2, 40, bz1 - 2, limestone, 'ashlar');
    }
  }

  // ArchitecturalRelief: stepped corner pilasters on all 4 facades + south portal arch ring
  const southWall = wallFrame(g, 'front', TW_Z1);
  const northWall = wallFrame(g, 'rear', TW_Z0);
  const westWall = wallFrame(g, 'left', TW_X0);
  const eastWall = wallFrame(g, 'right', TW_X1);
  for (const frame of [southWall, northWall, westWall, eastWall]) {
    steppedPier(frame, {
      center: 38,
      base: 1,
      spring: FLOOR2 - 2,
      half: 3,
      stone: stoneDark,
      trim: limestone,
    });
    steppedPier(frame, {
      center: 122,
      base: 1,
      spring: FLOOR2 - 2,
      half: 3,
      stone: stoneDark,
      trim: limestone,
    });
  }

  // Rusticated limestone stringcourse + dentils at FLOOR2
  g.box(TW_X0 - 2, FLOOR2 - 2, TW_Z0 - 2, TW_X1 + 2, FLOOR2, TW_Z0 + 4, limestone, 'ashlar');
  g.box(TW_X0 - 2, FLOOR2 - 2, TW_Z1 - 4, TW_X1 + 2, FLOOR2, TW_Z1 + 2, limestone, 'ashlar');
  g.box(TW_X0 - 2, FLOOR2 - 2, TW_Z0 - 2, TW_X0 + 4, FLOOR2, TW_Z1 + 2, limestone, 'ashlar');
  g.box(TW_X1 - 4, FLOOR2 - 2, TW_Z0 - 2, TW_X1 + 2, FLOOR2, TW_Z1 + 2, limestone, 'ashlar');

  // South Central Arched Guardroom Portal (2.00m wide x 2.625m high, zero glass)
  const doorX0 = MID - Math.floor(DOOR_W / 2); // 64
  const doorX1 = MID + Math.floor(DOOR_W / 2); // 96
  g.box(doorX0 - 5, 1, TW_Z1 - 2, doorX0 - 1, DOOR_H + 5, TW_Z1 + 3, pineDark, 'timber');
  g.box(doorX1 + 1, 1, TW_Z1 - 2, doorX1 + 5, DOOR_H + 5, TW_Z1 + 3, pineDark, 'timber');
  g.box(doorX0 - 6, DOOR_H + 1, TW_Z1 - 2, doorX1 + 6, DOOR_H + 6, TW_Z1 + 3, pineDark, 'timber');
  g.box(doorX0 - 5, DOOR_H + 3, TW_Z1 + 3, doorX1 + 5, DOOR_H + 5, TW_Z1 + 3, iron, 'metal');
  archRing(southWall, {
    center: MID,
    spring: DOOR_H - 13,
    radius: 17,
    thickness: 3,
    depth: 2,
    stone: limestone,
    joint: stoneDark,
  });
  g.clearBox(doorX0, 1, TW_Z1 - 6, doorX1, DOOR_H, TW_Z1 + 6);

  // Flanking Guardroom Entry Sconce Lanterns (nocturnal highway beacon glow)
  for (const lx of [doorX0 - 7, doorX1 + 7]) {
    g.box(lx - 1, 27, TW_Z1 + 1, lx + 1, 36, TW_Z1 + 3, iron, 'metal');
    g.box(lx - 2, 29, TW_Z1 + 3, lx + 2, 34, TW_Z1 + 5, lanternGlow, 'emissive');
  }

  // =========================================================================
  // 2. FLOOR 2 DECK & CONTINUOUS EAST PINE STAIRCASE (1F 0.0m -> 2F 3.19m)
  // =========================================================================
  g.box(TW_X0 + 2, FLOOR2 - 2, TW_Z0 + 2, TW_X1 - 2, FLOOR2, TW_Z1 - 2, pinePlank, 'timber');
  // Generous stairwell cutout in FLOOR2 slab above East stair
  g.clearBox(ST1_X0, FLOOR2 - 2, ST1_Z_START - 49, ST1_X1, FLOOR2 + 2, ST1_Z_START + 5);

  // 51 continuous solid-riser pine steps: z = 118 (y=1) -> z = 68 (y=51)
  for (let s = 0; s < 51; s += 1) {
    const sy = GRADE + 1 + s;
    const sz = ST1_Z_START - s;
    g.box(ST1_X0, GRADE + 1, sz, ST1_X1, sy, sz, pineMid, 'timber');
    g.box(ST1_X0, sy, sz, ST1_X1, sy, sz, pineTread, 'timber');
  }
  // 2F stairwell guardrails solidly seated on uncut FLOOR2 slab
  g.box(ST1_X0 - 3, FLOOR2 + 1, ST1_Z_START - 50, ST1_X0 - 1, FLOOR2 + 14, ST1_Z_START + 5, pineDark, 'timber');
  g.box(ST1_X0 - 3, FLOOR2 + 1, ST1_Z_START + 6, ST1_X1 + 2, FLOOR2 + 14, ST1_Z_START + 8, pineDark, 'timber');

  // =========================================================================
  // 3. CROSS-BRACED HEAVY PINE TIMBER BENTS (2F: y = 51 .. 102)
  // =========================================================================
  const bentPosts = [
    [TW_X0, TW_Z0], [MID - 2, TW_Z0], [TW_X1 - 5, TW_Z0],
    [TW_X0, MID_Z - 2], [TW_X1 - 5, MID_Z - 2],
    [TW_X0, TW_Z1 - 5], [MID - 2, TW_Z1 - 5], [TW_X1 - 5, TW_Z1 - 5],
  ];
  for (const [px, pz] of bentPosts) {
    g.box(px, FLOOR2 + 1, pz, px + 5, FLOOR3, pz + 5, pineDark, 'timber');
    // Iron strap-plates at base and head of each heavy bent post
    g.box(px, FLOOR2 + 3, pz, px + 5, FLOOR2 + 6, pz + 5, iron, 'metal');
    g.box(px, FLOOR3 - 5, pz, px + 5, FLOOR3 - 2, pz + 5, iron, 'metal');
  }
  // 2F perimeter safety parapet rails & upper girder ring
  g.box(TW_X0, FLOOR2 + 1, TW_Z0, TW_X1, FLOOR2 + 14, TW_Z0 + 2, pineMid, 'timber');
  g.box(TW_X0, FLOOR2 + 1, TW_Z1 - 2, TW_X1, FLOOR2 + 14, TW_Z1, pineMid, 'timber');
  g.box(TW_X0, FLOOR2 + 1, TW_Z0, TW_X0 + 2, FLOOR2 + 14, TW_Z1, pineMid, 'timber');
  g.box(TW_X1 - 2, FLOOR2 + 1, TW_Z0, TW_X1, FLOOR2 + 14, TW_Z1, pineMid, 'timber');

  g.box(TW_X0, FLOOR3 - 4, TW_Z0, TW_X1, FLOOR3, TW_Z0 + 3, pineDark, 'timber');
  g.box(TW_X0, FLOOR3 - 4, TW_Z1 - 3, TW_X1, FLOOR3, TW_Z1, pineDark, 'timber');
  g.box(TW_X0, FLOOR3 - 4, TW_Z0, TW_X0 + 3, FLOOR3, TW_Z1, pineDark, 'timber');
  g.box(TW_X1 - 3, FLOOR3 - 4, TW_Z0, TW_X1, FLOOR3, TW_Z1, pineDark, 'timber');

  // Diagonal X-braces on all four outer timber bent faces + iron cross tie-plates
  const midY2 = Math.floor((FLOOR2 + FLOOR3) * 0.5);
  for (const [ax0, ax1] of [[TW_X0 + 3, MID], [MID, TW_X1 - 3]]) {
    drawThickDiagonalX(g, ax0, FLOOR2 + 6, ax1, FLOOR3 - 4, TW_Z0, TW_Z0 + 2, pineMid, 'timber');
    drawThickDiagonalX(g, ax0, FLOOR3 - 4, ax1, FLOOR2 + 6, TW_Z0, TW_Z0 + 2, pineMid, 'timber');
    drawThickDiagonalX(g, ax0, FLOOR2 + 6, ax1, FLOOR3 - 4, TW_Z1 - 2, TW_Z1, pineMid, 'timber');
    drawThickDiagonalX(g, ax0, FLOOR3 - 4, ax1, FLOOR2 + 6, TW_Z1 - 2, TW_Z1, pineMid, 'timber');
    const mx = Math.floor((ax0 + ax1) * 0.5);
    g.box(mx - 2, midY2 - 2, TW_Z0 - 1, mx + 2, midY2 + 2, TW_Z0 + 2, iron, 'metal');
    g.box(mx - 2, midY2 - 2, TW_Z1 - 2, mx + 2, midY2 + 2, TW_Z1 + 1, iron, 'metal');
  }
  for (const [az0, az1] of [[TW_Z0 + 3, MID_Z], [MID_Z, TW_Z1 - 3]]) {
    drawThickDiagonalZ(g, az0, FLOOR2 + 6, az1, FLOOR3 - 4, TW_X0, TW_X0 + 2, pineMid, 'timber');
    drawThickDiagonalZ(g, az0, FLOOR3 - 4, az1, FLOOR2 + 6, TW_X0, TW_X0 + 2, pineMid, 'timber');
    drawThickDiagonalZ(g, az0, FLOOR2 + 6, az1, FLOOR3 - 4, TW_X1 - 2, TW_X1, pineMid, 'timber');
    drawThickDiagonalZ(g, az0, FLOOR3 - 4, az1, FLOOR2 + 6, TW_X1 - 2, TW_X1, pineMid, 'timber');
    const mz = Math.floor((az0 + az1) * 0.5);
    g.box(TW_X0 - 1, midY2 - 2, mz - 2, TW_X0 + 2, midY2 + 2, mz + 2, iron, 'metal');
    g.box(TW_X1 - 2, midY2 - 2, mz - 2, TW_X1 + 1, midY2 + 2, mz + 2, iron, 'metal');
  }

  // =========================================================================
  // 4. CANTILEVERED FLOOR 3 WATCH-PLATFORM & WEST STAIRCASE (2F 3.19m -> 3F 6.38m)
  // =========================================================================
  // Stepped diagonal timber corbel brackets supporting the cantilevered 3F watch-deck
  for (let step = 0; step < 10; step += 1) {
    const cy = FLOOR3 - 10 + step;
    const pad = step + 1;
    g.box(TW_X0 - pad, cy, TW_Z0 - pad, TW_X1 + pad, cy, TW_Z0, pineDark, 'timber');
    g.box(TW_X0 - pad, cy, TW_Z1, TW_X1 + pad, cy, TW_Z1 + pad, pineDark, 'timber');
    g.box(TW_X0 - pad, cy, TW_Z0 - pad, TW_X0, cy, TW_Z1 + pad, pineDark, 'timber');
    g.box(TW_X1, cy, TW_Z0 - pad, TW_X1 + pad, cy, TW_Z1 + pad, pineDark, 'timber');
  }
  // Exposed timber joist endgrain pegs under the 3F cantilever
  for (let jx = WC_X0 + 4; jx <= WC_X1 - 4; jx += 12) {
    g.box(jx, FLOOR3 - 3, WC_Z0 - 1, jx + 2, FLOOR3 - 1, WC_Z0, pineEnd, 'timber');
    g.box(jx, FLOOR3 - 3, WC_Z1, jx + 2, FLOOR3 - 1, WC_Z1 + 1, pineEnd, 'timber');
  }

  // Floor 3 cantilevered timber watch-platform slab (WC_X0..WC_X1, WC_Z0..WC_Z1)
  g.box(WC_X0, FLOOR3 - 2, WC_Z0, WC_X1, FLOOR3, WC_Z1, pinePlank, 'timber');
  // Generous stairwell cutout in FLOOR3 slab above West stair
  g.clearBox(ST2_X0, FLOOR3 - 2, ST2_Z_START - 3, ST2_X1, FLOOR3 + 2, ST2_Z_START + 49);

  // 51 continuous solid-riser pine steps: z = 67 (y=52) -> z = 117 (y=102)
  for (let s = 0; s < 51; s += 1) {
    const sy = FLOOR2 + 1 + s;
    const sz = ST2_Z_START + s;
    g.box(ST2_X0, FLOOR2 + 1, sz, ST2_X1, sy, sz, pineMid, 'timber');
    g.box(ST2_X0, sy, sz, ST2_X1, sy, sz, pineTread, 'timber');
  }
  // 3F stairwell guardrails solidly seated on uncut FLOOR3 slab
  g.box(ST2_X1 + 1, FLOOR3 + 1, ST2_Z_START - 5, ST2_X1 + 3, FLOOR3 + 14, ST2_Z_START + 50, pineDark, 'timber');
  g.box(ST2_X0 - 2, FLOOR3 + 1, ST2_Z_START - 6, ST2_X1 + 3, FLOOR3 + 14, ST2_Z_START - 4, pineDark, 'timber');

  // Timber Crenellated Watch-Deck Parapet with Embrasures on all 4 sides
  g.box(WC_X0, FLOOR3 + 1, WC_Z0, WC_X1, FLOOR3 + 14, WC_Z0 + 2, pineDark, 'timber');
  g.box(WC_X0, FLOOR3 + 1, WC_Z1 - 2, WC_X1, FLOOR3 + 14, WC_Z1, pineDark, 'timber');
  g.box(WC_X0, FLOOR3 + 1, WC_Z0, WC_X0 + 2, FLOOR3 + 14, WC_Z1, pineDark, 'timber');
  g.box(WC_X1 - 2, FLOOR3 + 1, WC_Z0, WC_X1, FLOOR3 + 14, WC_Z1, pineDark, 'timber');
  for (let mx = WC_X0; mx <= WC_X1 - 10; mx += 19) {
    g.box(mx, FLOOR3 + 15, WC_Z0, mx + 10, FLOOR3 + 21, WC_Z0 + 2, pineMid, 'timber');
    g.box(mx, FLOOR3 + 15, WC_Z1 - 2, mx + 10, FLOOR3 + 21, WC_Z1, pineMid, 'timber');
    g.box(mx, FLOOR3 + 21, WC_Z0 - 1, mx + 10, FLOOR3 + 22, WC_Z0 + 3, pineDark, 'timber');
    g.box(mx, FLOOR3 + 21, WC_Z1 - 3, mx + 10, FLOOR3 + 22, WC_Z1 + 1, pineDark, 'timber');
  }
  for (let mz = WC_Z0; mz <= WC_Z1 - 10; mz += 19) {
    g.box(WC_X0, FLOOR3 + 15, mz, WC_X0 + 2, FLOOR3 + 21, mz + 10, pineMid, 'timber');
    g.box(WC_X1 - 2, FLOOR3 + 15, mz, WC_X1, FLOOR3 + 21, mz + 10, pineMid, 'timber');
    g.box(WC_X0 - 1, FLOOR3 + 21, mz, WC_X0 + 3, FLOOR3 + 22, mz + 10, pineDark, 'timber');
    g.box(WC_X1 - 3, FLOOR3 + 21, mz, WC_X1 + 1, FLOOR3 + 22, mz + 10, pineDark, 'timber');
  }

  // Watch-Hut Corner & Mid Timber Pillars rising to Eaves (y = 103 .. EAVES)
  for (const [hx, hz] of [
    [WC_X0 + 2, WC_Z0 + 2], [MID - 2, WC_Z0 + 2], [WC_X1 - 5, WC_Z0 + 2],
    [WC_X0 + 2, WC_Z1 - 5], [MID - 2, WC_Z1 - 5], [WC_X1 - 5, WC_Z1 - 5],
    [WC_X0 + 2, MID_Z - 2], [WC_X1 - 5, MID_Z - 2],
  ]) {
    g.box(hx, FLOOR3 + 1, hz, hx + 3, EAVES, hz + 3, pineDark, 'timber');
    g.box(hx, EAVES - 6, hz, hx + 3, EAVES - 4, hz + 3, iron, 'metal');
  }
  // Eaves perimeter timber ring beams
  g.box(WC_X0, EAVES - 3, WC_Z0, WC_X1, EAVES, WC_Z0 + 3, pineDark, 'timber');
  g.box(WC_X0, EAVES - 3, WC_Z1 - 3, WC_X1, EAVES, WC_Z1, pineDark, 'timber');
  g.box(WC_X0, EAVES - 3, WC_Z0, WC_X0 + 3, EAVES, WC_Z1, pineDark, 'timber');
  g.box(WC_X1 - 3, EAVES - 3, WC_Z0, WC_X1, EAVES, WC_Z1, pineDark, 'timber');

  // =========================================================================
  // 5. STEEP PITCHED CEDAR-SHINGLE WATCH-HUT ROOF & SIGNAL MAST
  // =========================================================================
  const roofHalf = Math.floor((WC_X1 - WC_X0) / 2) + 6; // 67 (135 voxels = 8.44m)
  for (let d = 0; d <= roofHalf; d += 1) {
    const ry = EAVES + Math.floor(((roofHalf - d) * (RIDGE - EAVES)) / roofHalf);
    // Hip-pyramid cedar-shingle roof shell with vertical overlap (zero detached_cells)
    g.box(MID - d, ry, MID_Z - d, MID + d, ry + 3, MID_Z - d, cedarShingle, 'thatch');
    g.box(MID - d, ry, MID_Z + d, MID + d, ry + 3, MID_Z + d, cedarShingle, 'thatch');
    g.box(MID - d, ry, MID_Z - d, MID - d, ry + 3, MID_Z + d, cedarShingle, 'thatch');
    g.box(MID + d, ry, MID_Z - d, MID + d, ry + 3, MID_Z + d, cedarShingle, 'thatch');
    // Raised corner hip ridge ribs
    g.box(MID - d, ry + 3, MID_Z - d, MID - d, ry + 4, MID_Z - d, cedarRib, 'tile');
    g.box(MID + d, ry + 3, MID_Z - d, MID + d, ry + 4, MID_Z - d, cedarRib, 'tile');
    g.box(MID - d, ry + 3, MID_Z + d, MID - d, ry + 4, MID_Z + d, cedarRib, 'tile');
    g.box(MID + d, ry + 3, MID_Z + d, MID + d, ry + 4, MID_Z + d, cedarRib, 'tile');
  }
  // Exposed eave rafter tails under watch-hut overhang
  for (let rx = MID - roofHalf + 4; rx <= MID + roofHalf - 4; rx += 10) {
    g.box(rx, EAVES - 2, MID_Z - roofHalf, rx + 1, EAVES - 1, MID_Z - roofHalf + 5, pineEnd, 'timber');
    g.box(rx, EAVES - 2, MID_Z + roofHalf - 5, rx + 1, EAVES - 1, MID_Z + roofHalf, pineEnd, 'timber');
  }
  // Crown ridge cap & sturdy timber/iron signal mast
  g.box(MID - 6, RIDGE + 2, MID_Z - 6, MID + 6, RIDGE + 5, MID_Z + 6, pineDark, 'timber');
  g.box(MID - 2, RIDGE + 5, MID_Z - 2, MID + 2, MAST_TOP - 6, MID_Z + 2, pineDark, 'timber');
  g.box(MID - 1, MAST_TOP - 6, MID_Z - 1, MID + 1, MAST_TOP, MID_Z + 1, iron, 'metal');

  // =========================================================================
  // 6. NW HEARTH (HOLLOW FLUE), GUARDROOM PROPS, BRAZIER & NIGHT LANTERNS
  // =========================================================================
  // Northwest Fieldstone Hearth & Continuous Hollow Chimney Flue with stepped cap
  g.box(CHIM_X0, 1, CHIM_Z0, CHIM_X1, CHIM_TOP, CHIM_Z1, stoneDark, 'ashlar');
  g.box(CHIM_X0 - 1, CHIM_TOP - 6, CHIM_Z0 - 1, CHIM_X1 + 1, CHIM_TOP - 4, CHIM_Z1 + 1, stoneMid, 'ashlar');
  g.box(CHIM_X0 - 2, CHIM_TOP - 3, CHIM_Z0 - 2, CHIM_X1 + 2, CHIM_TOP, CHIM_Z1 + 2, limestone, 'ashlar');
  g.clearBox(CHIM_X0 + 3, 3, CHIM_Z0 + 5, CHIM_X1 - 3, 18, CHIM_Z1 + 3);
  g.box(CHIM_X0 + 3, 3, CHIM_Z0 + 5, CHIM_X1 - 3, 6, CHIM_Z1 - 2, emberGlow, 'emissive');
  g.clearBox(FLUE_X0, 13, FLUE_Z0, FLUE_X1, CHIM_TOP + 3, FLUE_Z1);

  // 1F Guardroom Duty Desk, Warm Oil Lamp & North Weapon Rack
  g.box(35, 1, 74, 51, 13, 106, pineMid, 'timber');
  g.box(34, 14, 72, 53, 15, 107, pineDark, 'timber');
  g.box(42, 16, 86, 45, 21, 90, lanternGlow, 'emissive');
  g.box(54, 1, 34, 90, 22, 38, pineDark, 'timber');

  // 2F Supply Crates & Hanging Timber-Post Lantern
  g.box(70, FLOOR2 + 1, 112, 86, FLOOR2 + 11, 125, pinePlank, 'timber');
  g.box(MID - 2, FLOOR2 + 29, TW_Z1 - 6, MID + 2, FLOOR2 + 34, TW_Z1 - 3, lanternGlow, 'emissive');

  // 3F Southeast Windproof Wrought-Iron Signal Brazier & Watch-Hut Lanterns
  g.box(122, FLOOR3 + 1, 122, 134, FLOOR3 + 11, 134, stoneDark, 'ashlar');
  g.box(123, FLOOR3 + 12, 123, 133, FLOOR3 + 18, 133, iron, 'metal');
  g.box(125, FLOOR3 + 16, 125, 131, FLOOR3 + 21, 131, emberGlow, 'emissive');
  // Four corner watch-hut oil lanterns anchored directly under eaves ring
  for (const [lx, lz] of [
    [WC_X0 + 6, WC_Z0 + 6], [WC_X1 - 6, WC_Z0 + 6],
    [WC_X0 + 6, WC_Z1 - 6], [WC_X1 - 6, WC_Z1 - 6],
  ]) {
    g.box(lx, EAVES - 10, lz, lx + 1, EAVES - 3, lz + 1, iron, 'metal');
    g.box(lx - 2, EAVES - 14, lz - 2, lx + 2, EAVES - 10, lz + 2, lanternGlow, 'emissive');
  }

  // =========================================================================
  // 7. TWO NAMED MOVABLE CHILD SUBMESHES (Solidly Anchored, Zero detached_cells)
  // =========================================================================
  // 7A. `signal_brass_gong`: Swinging Hammered-Brass Warning Gong on SW Watch-Deck
  g.box(26, FLOOR3 + 1, 126, 28, FLOOR3 + 30, 130, pineDark, 'timber');
  g.box(40, FLOOR3 + 1, 126, 42, FLOOR3 + 30, 130, pineDark, 'timber');
  g.box(26, FLOOR3 + 29, 126, 42, FLOOR3 + 31, 130, pineDark, 'timber');
  g.box(32, FLOOR3 + 24, 128, 36, FLOOR3 + 28, 128, iron, GONG_KEY);
  g.box(29, FLOOR3 + 13, 126, 39, FLOOR3 + 23, 130, brass, GONG_KEY);

  // 7B. `roadwatch_signal_vane`: Rotating Forged-Iron & Brass Vane on Signal Mast
  g.box(MID - 11, MAST_TOP - 3, MID_Z, MID + 11, MAST_TOP - 1, MID_Z, iron, VANE_KEY);
  g.box(MID + 6, MAST_TOP, MID_Z, MID + 11, MAST_TOP + 3, MID_Z, brass, VANE_KEY);

  // =========================================================================
  // 8. RECESSED GUARDROOM WINDOWS (`glassPanes`, strictly outside portal)
  // =========================================================================
  const glassPanes = [];
  const warmGuardGlass = 0xd9be8a;

  function carveWindowZ(wx0, wx1, wy0, wy1, wzWall, faceSign) {
    g.box(wx0 - 2, wy0 - 2, wzWall - 2, wx1 + 2, wy1 + 2, wzWall + 2, pineDark, 'timber');
    g.box(wx0 - 3, wy0 - 3, wzWall - 2, wx1 + 3, wy0 - 2, wzWall + 3 * faceSign, limestone, 'ashlar');
    g.box(wx0 - 3, wy1 + 2, wzWall - 2, wx1 + 3, wy1 + 4, wzWall + 2, limestone, 'ashlar');
    g.clearBox(wx0, wy0, wzWall - 4, wx1, wy1, wzWall + 4);
    const midX = Math.floor((wx0 + wx1) * 0.5);
    g.box(midX, wy0, wzWall, midX, wy1, wzWall, pineDark, 'timber');
    const cx = (wx0 + wx1) * 0.5;
    const cy = (wy0 + wy1) * 0.5;
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(cx), toLocalY(cy), toLocalZ(wzWall)]),
      size: Object.freeze([+((wx1 - wx0 + 1) * VS).toFixed(3), +((wy1 - wy0 + 1) * VS).toFixed(3)]),
      rotation: Object.freeze([0, faceSign > 0 ? 0 : +Math.PI.toFixed(5), 0]),
      tint: warmGuardGlass,
      opacity: 0.42,
    }));
  }

  function carveWindowX(wxWall, wz0, wz1, wy0, wy1, faceSign) {
    g.box(wxWall - 2, wy0 - 2, wz0 - 2, wxWall + 2, wy1 + 2, wz1 + 2, pineDark, 'timber');
    g.box(wxWall - 2, wy0 - 3, wz0 - 3, wxWall + 3 * faceSign, wy0 - 2, wz1 + 3, limestone, 'ashlar');
    g.box(wxWall - 2, wy1 + 2, wz0 - 3, wxWall + 2, wy1 + 4, wz1 + 3, limestone, 'ashlar');
    g.clearBox(wxWall - 4, wy0, wz0, wxWall + 4, wy1, wz1);
    const midZ = Math.floor((wz0 + wz1) * 0.5);
    g.box(wxWall, wy0, midZ, wxWall, wy1, midZ, pineDark, 'timber');
    const cz = (wz0 + wz1) * 0.5;
    const cy = (wy0 + wy1) * 0.5;
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wxWall), toLocalY(cy), toLocalZ(cz)]),
      size: Object.freeze([+((wz1 - wz0 + 1) * VS).toFixed(3), +((wy1 - wy0 + 1) * VS).toFixed(3)]),
      rotation: Object.freeze([0, faceSign > 0 ? +(Math.PI * 0.5).toFixed(5) : -(Math.PI * 0.5).toFixed(5), 0]),
      tint: warmGuardGlass,
      opacity: 0.42,
    }));
  }

  // 1F Guardroom Recessed Windows (North, West, East, and South-West clear of door)
  carveWindowZ(70, 90, 19, 37, TW_Z0 + 2, -1);
  carveWindowZ(40, 53, 19, 37, TW_Z1 - 2, 1);
  carveWindowX(TW_X0 + 2, 70, 90, 19, 37, -1);
  carveWindowX(TW_X1 - 2, 45, 61, 19, 37, 1);

  // =========================================================================
  // 9. BRACKETED ROAD-GUARD HERALDIC BANNERS (`clothParts`, pin: 'top')
  // =========================================================================
  // South (MID, y = FLOOR3 + 11, z = WC_Z1 + 5)
  g.box(MID - 5, FLOOR3 + 11, WC_Z1 + 5, MID + 5, FLOOR3 + 13, WC_Z1 + 5, iron, 'metal');
  g.box(MID - 3, FLOOR3 + 11, WC_Z1, MID - 3, FLOOR3 + 13, WC_Z1 + 5, iron, 'metal');
  g.box(MID + 3, FLOOR3 + 11, WC_Z1, MID + 3, FLOOR3 + 13, WC_Z1 + 5, iron, 'metal');
  // North (MID, y = FLOOR3 + 11, z = WC_Z0 - 5)
  g.box(MID - 5, FLOOR3 + 11, WC_Z0 - 5, MID + 5, FLOOR3 + 13, WC_Z0 - 5, iron, 'metal');
  g.box(MID - 3, FLOOR3 + 11, WC_Z0 - 5, MID - 3, FLOOR3 + 13, WC_Z0, iron, 'metal');
  g.box(MID + 3, FLOOR3 + 11, WC_Z0 - 5, MID + 3, FLOOR3 + 13, WC_Z0, iron, 'metal');
  // West (x = WC_X0 - 5, y = FLOOR3 + 11, z = MID_Z)
  g.box(WC_X0 - 5, FLOOR3 + 11, MID_Z - 5, WC_X0 - 5, FLOOR3 + 13, MID_Z + 5, iron, 'metal');
  g.box(WC_X0 - 5, FLOOR3 + 11, MID_Z - 3, WC_X0, FLOOR3 + 13, MID_Z - 3, iron, 'metal');
  g.box(WC_X0 - 5, FLOOR3 + 11, MID_Z + 3, WC_X0, FLOOR3 + 13, MID_Z + 3, iron, 'metal');
  // East (x = WC_X1 + 5, y = FLOOR3 + 11, z = MID_Z)
  g.box(WC_X1 + 5, FLOOR3 + 11, MID_Z - 5, WC_X1 + 5, FLOOR3 + 13, MID_Z + 5, iron, 'metal');
  g.box(WC_X1, FLOOR3 + 11, MID_Z - 3, WC_X1 + 5, FLOOR3 + 13, MID_Z - 3, iron, 'metal');
  g.box(WC_X1, FLOOR3 + 11, MID_Z + 3, WC_X1 + 5, FLOOR3 + 13, MID_Z + 3, iron, 'metal');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(MID), toLocalY(FLOOR3 + 11), toLocalZ(WC_Z1 + 5)]),
      size: Object.freeze([0.72, 2.00]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.bannerCrimson,
      pin: 'top',
      amplitude: 0.14,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID), toLocalY(FLOOR3 + 11), toLocalZ(WC_Z0 - 5)]),
      size: Object.freeze([0.72, 2.00]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: P.bannerOchre,
      pin: 'top',
      amplitude: 0.14,
      phase: 1.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(WC_X0 - 5), toLocalY(FLOOR3 + 11), toLocalZ(MID_Z)]),
      size: Object.freeze([0.72, 2.00]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.bannerSlate,
      pin: 'top',
      amplitude: 0.14,
      phase: 2.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(WC_X1 + 5), toLocalY(FLOOR3 + 11), toLocalZ(MID_Z)]),
      size: Object.freeze([0.72, 2.00]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.bannerCrimson,
      pin: 'top',
      amplitude: 0.14,
      phase: 3.5,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.86,
    metalness: 0.16,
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
      if (buf && (buf.materialKey === GONG_KEY || buf.materialKey === VANE_KEY)) {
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
const _ROOMKIT_FLOORS = Object.freeze([0,3.2,6.4]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.5,13.5,8.5],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":3.4,"hz":3.4,"floorY":0,"ceiling":11.475}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
