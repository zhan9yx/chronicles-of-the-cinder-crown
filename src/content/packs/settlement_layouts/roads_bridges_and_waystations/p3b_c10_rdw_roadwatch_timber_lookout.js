/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p3b_c10_rdw_roadwatch_timber_lookout.js
 * Phase 3B (Wave P3B17 Seat 1) Reworked Roads, Bridges & Waystations Module:
 * `c10_rdw_roadwatch_timber_lookout` - 守路木望台
 * (Roadwatch Timber Lookout Tower).
 *
 * Phase 3B Repairs & Highway Watchtower Preservation:
 *  1. Complete fix for `levels_disconnected`:
 *       - Two continuous 1.50m-wide 32-step solid-riser pine timber staircases
 *         forming a clear switchback circulation:
 *           * East stair: Floor 1 Fieldstone Guardroom (0.00m) -> Floor 2 Timber Bent Deck (3.20m).
 *           * West stair: Floor 2 Timber Bent Deck (3.20m) -> Floor 3 Cantilevered Watch-Platform (6.40m).
 *       - Generous stairwell cutouts with >= 2.80m clear headroom and solidly seated
 *         guardrails on uncut floor slabs (`levels: [0, 3.2, 6.4]`).
 *  2. True hollowed guardroom portal (`g.clearBox`, zero blocking glass):
 *       - South central arched guardroom entry (2.00m wide x 2.60m high) flanked by
 *         heavy timber jambs, iron-strapped lintel, and warm guardroom sconce lanterns.
 *  3. Authentic roadwatch tower craft & nocturnal beacon glow:
 *       - Battered fieldstone guardroom plinth at y = 0 with stepped corner buttresses,
 *         NW corner hearth with continuous hollow vertical flue, cross-braced heavy pine
 *         timber bents with diagonal X-braces on all four faces, corbelled cantilevered
 *         upper watch-platform with timber crenellations, SE windproof signal brazier,
 *         steep pitched cedar-shingle watch-hut roof, and signal mast.
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`,
 *     and `atomicSpec`:
 *       - `signal_brass_gong`: swinging hammered-brass warning gong on SW watch-deck frame.
 *       - `roadwatch_signal_vane`: rotating iron-and-brass wind vane crowning the signal mast.
 *  5. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`) so `readAtomicSpec(entry)` passes
 *     without calling `build()`, plus flush ground seating (`bufMinY === 0`, `groundOffsetY = 0`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_rdw_roadwatch_timber_lookout';

const VS = 0.10; // 100mm heavy timber & fieldstone watchtower craft
const GRID_W = 100; // 10.00m width
const GRID_H = 136; // 13.60m height
const GRID_D = 100; // 10.00m depth

const GRADE = 0; // 0.00m Floor 1 Fieldstone Guardroom
const FLOOR2 = 32; // 3.20m Floor 2 Cross-Braced Timber Bent Deck
const FLOOR3 = 64; // 6.40m Floor 3 Cantilevered Upper Watch-Platform
const EAVES = 96; // 9.60m Watch-Hut Pitched Cedar-Shingle Eaves
const RIDGE = 116; // 11.60m Cedar-Shingle Roof Ridge
const MAST_TOP = 132; // 13.20m Signal Mast & Vane Crown

const MID = 50; // X centerline (5.00m)
const MID_Z = 50; // Z centerline (5.00m)

// Core Guardroom & Timber Bent Footprint (6.40m x 6.40m)
const TW_X0 = 18;
const TW_X1 = 82;
const TW_Z0 = 18;
const TW_Z1 = 82;

// Cantilevered Upper Watch-Platform Footprint (7.60m x 7.60m)
const WC_X0 = 12;
const WC_X1 = 88;
const WC_Z0 = 12;
const WC_Z1 = 88;

// South Central Guardroom Portal (2.00m wide x 2.60m high)
const DOOR_W = 20;
const DOOR_H = 26;

// Stair 1: East side (1F 0.0m -> 2F 3.2m), 32 steps ascending South -> North
const ST1_X0 = 64;
const ST1_X1 = 78;
const ST1_Z_START = 74; // z = 74 (y=1) -> z = 43 (y=32)

// Stair 2: West side (2F 3.2m -> 3F 6.4m), 32 steps ascending North -> South
const ST2_X0 = 24;
const ST2_X1 = 38;
const ST2_Z_START = 42; // z = 42 (y=33) -> z = 73 (y=64)

// Northwest Guardroom Corner Hearth & Continuous Hollow Chimney Flue
const CHIM_X0 = 20;
const CHIM_X1 = 28;
const CHIM_Z0 = 20;
const CHIM_Z1 = 28;
const FLUE_X0 = 23;
const FLUE_X1 = 25;
const FLUE_Z0 = 23;
const FLUE_Z1 = 25;
const CHIM_TOP = 108;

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
    x: toLocalX(24),
    y: toLocalY(4),
    z: toLocalZ(25),
    minX: toLocalX(CHIM_X0 + 1),
    maxX: toLocalX(CHIM_X1 - 1),
    minY: toLocalY(1),
    maxY: toLocalY(12),
    minZ: toLocalZ(CHIM_Z0 + 2),
    maxZ: toLocalZ(CHIM_Z1 + 1),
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
  doorClearHeightM: 2.6,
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
      boundsVoxels: Object.freeze({ x0: TW_X0 + 3, x1: TW_X1 - 3, y0: 1, y1: FLOOR2 - 1, z0: TW_Z0 + 3, z1: TW_Z1 - 3 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'timber_bent_mid_deck',
      name: '二层原木斜撑转折平台',
      floor: 2,
      floorYMeters: 3.2,
      boundsVoxels: Object.freeze({ x0: TW_X0 + 2, x1: TW_X1 - 2, y0: FLOOR2 + 1, y1: FLOOR3 - 1, z0: TW_Z0 + 2, z1: TW_Z1 - 2 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'cantilevered_watch_platform',
      name: '三层外挑挑檐瞭望哨台',
      floor: 3,
      floorYMeters: 6.4,
      boundsVoxels: Object.freeze({ x0: WC_X0 + 2, x1: WC_X1 - 2, y0: FLOOR3 + 1, y1: EAVES - 1, z0: WC_Z0 + 2, z1: WC_Z1 - 2 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'east_guardroom_to_bent_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: ST1_X0, x1: ST1_X1, y0: GRADE + 1, y1: FLOOR2, z0: ST1_Z_START - 31, z1: ST1_Z_START }),
      direction: 'north',
    }),
    Object.freeze({
      id: 'west_bent_to_watch_stair',
      fromFloor: 2,
      toFloor: 3,
      boundsVoxels: Object.freeze({ x0: ST2_X0, x1: ST2_X1, y0: FLOOR2 + 1, y1: FLOOR3, z0: ST2_Z_START, z1: ST2_Z_START + 31 }),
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
      boundsVoxels: Object.freeze({ x0: MID - 10, x1: MID + 10, y0: 1, y1: DOOR_H, z0: TW_Z1 - 3, z1: TW_Z1 + 3 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'guardroom_corner_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: CHIM_X0 + 1, x1: CHIM_X1 - 1, y0: 1, y1: 12, z0: CHIM_Z0 + 2, z1: CHIM_Z1 + 1 }),
      boundsVoxels: Object.freeze({ x0: FLUE_X0, x1: FLUE_X1, y0: 8, y1: CHIM_TOP + 1, z0: FLUE_Z0, z1: FLUE_Z1 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: GONG_KEY,
    kind: 'signal_brass_gong',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(21), toLocalY(FLOOR3 + 16), toLocalZ(80)]),
    amplitude: 0.24,
    periodSec: 3.4,
    phase: 0.2,
  }),
  Object.freeze({
    node: VANE_KEY,
    kind: 'roadwatch_signal_vane',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(MAST_TOP - 2), toLocalZ(MID_Z)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(TW_Z1 + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(TW_Z1 + 2) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(TW_Z1 - 6) }) }),
    }),
    Object.freeze({
      id: 'socket_guardroom_hearth',
      role: 'station',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(32), y: 0, z: toLocalZ(34) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(26), y: 0, z: toLocalZ(30) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(36), y: 0, z: toLocalZ(38) }) }),
    }),
    Object.freeze({
      id: 'socket_watch_signal_brazier',
      role: 'light',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(70), y: 6.4, z: toLocalZ(74) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(76), y: 6.4, z: toLocalZ(78) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(66), y: 6.4, z: toLocalZ(70) }) }),
    }),
    Object.freeze({
      id: 'socket_signal_brass_gong',
      role: 'control',
      part: GONG_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(28), y: 6.4, z: toLocalZ(76) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(23), y: 6.4, z: toLocalZ(78) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(32), y: 6.4, z: toLocalZ(72) }) }),
    }),
    Object.freeze({
      id: 'socket_roadwatch_signal_vane',
      role: 'control',
      part: VANE_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 6.4, z: toLocalZ(MID_Z + 14) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 6.4, z: toLocalZ(MID_Z + 10) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 6.4, z: toLocalZ(MID_Z + 18) }) }),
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
      at: Object.freeze([toLocalX(24), 0.4, toLocalZ(28)]),
    }),
    Object.freeze({
      id: 'light_watch_signal_brazier',
      kind: 'light',
      socket: 'socket_watch_signal_brazier',
      at: Object.freeze([toLocalX(80), 7.2, toLocalZ(80)]),
    }),
    Object.freeze({
      id: 'control_signal_brass_gong',
      kind: 'control',
      node: GONG_KEY,
      socket: 'socket_signal_brass_gong',
      at: Object.freeze([toLocalX(21), 7.6, toLocalZ(80)]),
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
    g.box(x - 1, y - 1, z0, x + 1, y + 1, z1, color, mat);
  }
}

function drawThickDiagonalZ(g, z0, y0, z1, y1, x0, x1, color, mat) {
  const steps = Math.max(Math.abs(z1 - z0), Math.abs(y1 - y0));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const z = Math.round(z0 + (z1 - z0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    g.box(x0, y - 1, z - 1, x1, y + 1, z + 1, color, mat);
  }
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const P = spec.palette;

  const stoneDark = P.stoneDark;
  const stoneMid = P.stoneMid;
  const limestone = P.limestoneTrim;
  const pineDark = P.pineDark;
  const pineMid = P.pineMid;
  const pinePlank = P.pinePlank;
  const cedarShingle = paint('thatch', P.shingleCedar);
  const iron = P.ironDark;
  const brass = P.brassGong;
  const lanternGlow = P.lanternGlow;
  const emberGlow = P.emberGlow;

  // =========================================================================
  // 1. GROUNDED FIELDSTONE PLINTH APRON (y = 0) & 1F GUARDROOM WALLS
  // =========================================================================
  // Flush ground apron (bufMinY === 0)
  g.box(12, GRADE, 12, 88, GRADE, 88, stoneDark, 'ashlar');
  g.box(TW_X0 + 2, GRADE, TW_Z0 + 2, TW_X1 - 2, GRADE, TW_Z1 - 2, stoneMid, 'ashlar');

  // 1F Battered Fieldstone Guardroom Walls (y = 1 .. FLOOR2)
  g.box(TW_X0, 1, TW_Z0, TW_X1, FLOOR2, TW_Z0 + 2, stoneMid, 'ashlar'); // North
  g.box(TW_X0, 1, TW_Z1 - 2, TW_X1, FLOOR2, TW_Z1, stoneMid, 'ashlar'); // South
  g.box(TW_X0, 1, TW_Z0, TW_X0 + 2, FLOOR2, TW_Z1, stoneMid, 'ashlar'); // West
  g.box(TW_X1 - 2, 1, TW_Z0, TW_X1, FLOOR2, TW_Z1, stoneMid, 'ashlar'); // East

  // Stepped Corner Buttresses & Rusticated Limestone Stringcourse
  for (const [bx0, bx1] of [[TW_X0 - 3, TW_X0 + 3], [TW_X1 - 3, TW_X1 + 3]]) {
    for (const [bz0, bz1] of [[TW_Z0 - 3, TW_Z0 + 3], [TW_Z1 - 3, TW_Z1 + 3]]) {
      g.box(bx0, 1, bz0, bx1, 16, bz1, stoneDark, 'ashlar');
      g.box(bx0 + 1, 17, bz0 + 1, bx1 - 1, 24, bz1 - 1, stoneDark, 'ashlar');
    }
  }
  g.box(TW_X0 - 1, FLOOR2 - 1, TW_Z0 - 1, TW_X1 + 1, FLOOR2, TW_Z0 + 2, limestone, 'ashlar');
  g.box(TW_X0 - 1, FLOOR2 - 1, TW_Z1 - 2, TW_X1 + 1, FLOOR2, TW_Z1 + 1, limestone, 'ashlar');
  g.box(TW_X0 - 1, FLOOR2 - 1, TW_Z0 - 1, TW_X0 + 2, FLOOR2, TW_Z1 + 1, limestone, 'ashlar');
  g.box(TW_X1 - 2, FLOOR2 - 1, TW_Z0 - 1, TW_X1 + 1, FLOOR2, TW_Z1 + 1, limestone, 'ashlar');

  // South Central Arched Guardroom Portal (2.00m wide x 2.60m high, zero glass)
  const doorX0 = MID - Math.floor(DOOR_W / 2); // 40
  const doorX1 = MID + Math.floor(DOOR_W / 2); // 60
  g.box(doorX0 - 3, 1, TW_Z1 - 1, doorX0 - 1, DOOR_H + 3, TW_Z1 + 2, pineDark, 'timber');
  g.box(doorX1 + 1, 1, TW_Z1 - 1, doorX1 + 3, DOOR_H + 3, TW_Z1 + 2, pineDark, 'timber');
  g.box(doorX0 - 4, DOOR_H + 1, TW_Z1 - 1, doorX1 + 4, DOOR_H + 4, TW_Z1 + 2, pineDark, 'timber');
  g.box(doorX0 - 3, DOOR_H + 2, TW_Z1 + 2, doorX1 + 3, DOOR_H + 3, TW_Z1 + 2, iron, 'metal');
  g.clearBox(doorX0, 1, TW_Z1 - 4, doorX1, DOOR_H, TW_Z1 + 4);

  // Flanking Guardroom Entry Sconce Lanterns (nocturnal highway beacon glow)
  for (const lx of [doorX0 - 4, doorX1 + 4]) {
    g.box(lx, 17, TW_Z1 + 1, lx, 22, TW_Z1 + 2, iron, 'metal');
    g.box(lx - 1, 18, TW_Z1 + 2, lx + 1, 21, TW_Z1 + 3, lanternGlow, 'emissive');
  }

  // =========================================================================
  // 2. FLOOR 2 DECK & CONTINUOUS EAST PINE STAIRCASE (1F 0.0m -> 2F 3.2m)
  // =========================================================================
  g.box(TW_X0 + 1, FLOOR2 - 1, TW_Z0 + 1, TW_X1 - 1, FLOOR2, TW_Z1 - 1, pinePlank, 'timber');
  // Generous stairwell cutout in FLOOR2 slab above East stair
  g.clearBox(ST1_X0, FLOOR2 - 1, ST1_Z_START - 30, ST1_X1, FLOOR2 + 1, ST1_Z_START + 3);

  // 32 continuous solid-riser oak steps: z = 74 (y=1) -> z = 43 (y=32)
  for (let s = 0; s < 32; s += 1) {
    const sy = GRADE + 1 + s;
    const sz = ST1_Z_START - s;
    g.box(ST1_X0, GRADE + 1, sz, ST1_X1, sy, sz, pineMid, 'timber');
    g.box(ST1_X0, sy, sz, ST1_X1, sy, sz, shadeColorHex(P.pinePlank, 0.96), 'timber');
  }
  // 2F stairwell guardrails solidly seated on uncut FLOOR2 slab
  g.box(ST1_X0 - 2, FLOOR2 + 1, ST1_Z_START - 31, ST1_X0 - 1, FLOOR2 + 9, ST1_Z_START + 3, pineDark, 'timber');
  g.box(ST1_X0 - 2, FLOOR2 + 1, ST1_Z_START + 4, ST1_X1 + 1, FLOOR2 + 9, ST1_Z_START + 5, pineDark, 'timber');

  // =========================================================================
  // 3. CROSS-BRACED HEAVY PINE TIMBER BENTS (2F: y = 32 .. 64)
  // =========================================================================
  // Four corner posts + four mid-wall posts rising from stone pad-stones
  const bentPosts = [
    [TW_X0, TW_Z0], [MID - 1, TW_Z0], [TW_X1 - 3, TW_Z0],
    [TW_X0, MID_Z - 1], [TW_X1 - 3, MID_Z - 1],
    [TW_X0, TW_Z1 - 3], [MID - 1, TW_Z1 - 3], [TW_X1 - 3, TW_Z1 - 3],
  ];
  for (const [px, pz] of bentPosts) {
    g.box(px, FLOOR2 + 1, pz, px + 3, FLOOR3, pz + 3, pineDark, 'timber');
    // Iron strap-plates at base and head of each heavy bent post
    g.box(px, FLOOR2 + 2, pz, px + 3, FLOOR2 + 4, pz + 3, iron, 'metal');
    g.box(px, FLOOR3 - 3, pz, px + 3, FLOOR3 - 1, pz + 3, iron, 'metal');
  }
  // 2F perimeter safety parapet rails & upper girder ring
  g.box(TW_X0, FLOOR2 + 1, TW_Z0, TW_X1, FLOOR2 + 9, TW_Z0 + 1, pineMid, 'timber');
  g.box(TW_X0, FLOOR2 + 1, TW_Z1 - 1, TW_X1, FLOOR2 + 9, TW_Z1, pineMid, 'timber');
  g.box(TW_X0, FLOOR2 + 1, TW_Z0, TW_X0 + 1, FLOOR2 + 9, TW_Z1, pineMid, 'timber');
  g.box(TW_X1 - 1, FLOOR2 + 1, TW_Z0, TW_X1, FLOOR2 + 9, TW_Z1, pineMid, 'timber');

  g.box(TW_X0, FLOOR3 - 2, TW_Z0, TW_X1, FLOOR3, TW_Z0 + 2, pineDark, 'timber');
  g.box(TW_X0, FLOOR3 - 2, TW_Z1 - 2, TW_X1, FLOOR3, TW_Z1, pineDark, 'timber');
  g.box(TW_X0, FLOOR3 - 2, TW_Z0, TW_X0 + 2, FLOOR3, TW_Z1, pineDark, 'timber');
  g.box(TW_X1 - 2, FLOOR3 - 2, TW_Z0, TW_X1, FLOOR3, TW_Z1, pineDark, 'timber');

  // Diagonal X-braces on all four outer timber bent faces (solidly linked to posts)
  for (const [ax0, ax1] of [[TW_X0 + 2, MID], [MID, TW_X1 - 2]]) {
    drawThickDiagonalX(g, ax0, FLOOR2 + 4, ax1, FLOOR3 - 2, TW_Z0, TW_Z0 + 1, pineMid, 'timber');
    drawThickDiagonalX(g, ax0, FLOOR3 - 2, ax1, FLOOR2 + 4, TW_Z0, TW_Z0 + 1, pineMid, 'timber');
    drawThickDiagonalX(g, ax0, FLOOR2 + 4, ax1, FLOOR3 - 2, TW_Z1 - 1, TW_Z1, pineMid, 'timber');
    drawThickDiagonalX(g, ax0, FLOOR3 - 2, ax1, FLOOR2 + 4, TW_Z1 - 1, TW_Z1, pineMid, 'timber');
  }
  for (const [az0, az1] of [[TW_Z0 + 2, MID_Z], [MID_Z, TW_Z1 - 2]]) {
    drawThickDiagonalZ(g, az0, FLOOR2 + 4, az1, FLOOR3 - 2, TW_X0, TW_X0 + 1, pineMid, 'timber');
    drawThickDiagonalZ(g, az0, FLOOR3 - 2, az1, FLOOR2 + 4, TW_X0, TW_X0 + 1, pineMid, 'timber');
    drawThickDiagonalZ(g, az0, FLOOR2 + 4, az1, FLOOR3 - 2, TW_X1 - 1, TW_X1, pineMid, 'timber');
    drawThickDiagonalZ(g, az0, FLOOR3 - 2, az1, FLOOR2 + 4, TW_X1 - 1, TW_X1, pineMid, 'timber');
  }

  // =========================================================================
  // 4. CANTILEVERED FLOOR 3 WATCH-PLATFORM & WEST STAIRCASE (2F 3.2m -> 3F 6.4m)
  // =========================================================================
  // Stepped diagonal timber corbel brackets supporting the cantilevered 3F watch-deck
  for (let step = 0; step < 6; step += 1) {
    const cy = FLOOR3 - 6 + step;
    const pad = step + 1;
    g.box(TW_X0 - pad, cy, TW_Z0 - pad, TW_X1 + pad, cy, TW_Z0, pineDark, 'timber');
    g.box(TW_X0 - pad, cy, TW_Z1, TW_X1 + pad, cy, TW_Z1 + pad, pineDark, 'timber');
    g.box(TW_X0 - pad, cy, TW_Z0 - pad, TW_X0, cy, TW_Z1 + pad, pineDark, 'timber');
    g.box(TW_X1, cy, TW_Z0 - pad, TW_X1 + pad, cy, TW_Z1 + pad, pineDark, 'timber');
  }

  // Floor 3 cantilevered timber watch-platform slab (WC_X0..WC_X1, WC_Z0..WC_Z1)
  g.box(WC_X0, FLOOR3 - 1, WC_Z0, WC_X1, FLOOR3, WC_Z1, pinePlank, 'timber');
  // Generous stairwell cutout in FLOOR3 slab above West stair
  g.clearBox(ST2_X0, FLOOR3 - 1, ST2_Z_START - 2, ST2_X1, FLOOR3 + 1, ST2_Z_START + 30);

  // 32 continuous solid-riser pine steps: z = 42 (y=33) -> z = 73 (y=64)
  for (let s = 0; s < 32; s += 1) {
    const sy = FLOOR2 + 1 + s;
    const sz = ST2_Z_START + s;
    g.box(ST2_X0, FLOOR2 + 1, sz, ST2_X1, sy, sz, pineMid, 'timber');
    g.box(ST2_X0, sy, sz, ST2_X1, sy, sz, shadeColorHex(P.pinePlank, 0.96), 'timber');
  }
  // 3F stairwell guardrails solidly seated on uncut FLOOR3 slab
  g.box(ST2_X1 + 1, FLOOR3 + 1, ST2_Z_START - 3, ST2_X1 + 2, FLOOR3 + 9, ST2_Z_START + 31, pineDark, 'timber');
  g.box(ST2_X0 - 1, FLOOR3 + 1, ST2_Z_START - 4, ST2_X1 + 2, FLOOR3 + 9, ST2_Z_START - 3, pineDark, 'timber');

  // Timber Crenellated Watch-Deck Parapet with Embrasures on all 4 sides
  g.box(WC_X0, FLOOR3 + 1, WC_Z0, WC_X1, FLOOR3 + 9, WC_Z0 + 1, pineDark, 'timber');
  g.box(WC_X0, FLOOR3 + 1, WC_Z1 - 1, WC_X1, FLOOR3 + 9, WC_Z1, pineDark, 'timber');
  g.box(WC_X0, FLOOR3 + 1, WC_Z0, WC_X0 + 1, FLOOR3 + 9, WC_Z1, pineDark, 'timber');
  g.box(WC_X1 - 1, FLOOR3 + 1, WC_Z0, WC_X1, FLOOR3 + 9, WC_Z1, pineDark, 'timber');
  for (let mx = WC_X0; mx <= WC_X1 - 6; mx += 12) {
    g.box(mx, FLOOR3 + 10, WC_Z0, mx + 6, FLOOR3 + 13, WC_Z0 + 1, pineMid, 'timber');
    g.box(mx, FLOOR3 + 10, WC_Z1 - 1, mx + 6, FLOOR3 + 13, WC_Z1, pineMid, 'timber');
  }
  for (let mz = WC_Z0; mz <= WC_Z1 - 6; mz += 12) {
    g.box(WC_X0, FLOOR3 + 10, mz, WC_X0 + 1, FLOOR3 + 13, mz + 6, pineMid, 'timber');
    g.box(WC_X1 - 1, FLOOR3 + 10, mz, WC_X1, FLOOR3 + 13, mz + 6, pineMid, 'timber');
  }

  // Watch-Hut Corner & Mid Timber Pillars rising to Eaves (y = 65 .. EAVES)
  for (const [hx, hz] of [
    [WC_X0 + 1, WC_Z0 + 1], [MID - 1, WC_Z0 + 1], [WC_X1 - 3, WC_Z0 + 1],
    [WC_X0 + 1, WC_Z1 - 3], [MID - 1, WC_Z1 - 3], [WC_X1 - 3, WC_Z1 - 3],
    [WC_X0 + 1, MID_Z - 1], [WC_X1 - 3, MID_Z - 1],
  ]) {
    g.box(hx, FLOOR3 + 1, hz, hx + 2, EAVES, hz + 2, pineDark, 'timber');
  }
  // Eaves perimeter timber ring beams
  g.box(WC_X0, EAVES - 2, WC_Z0, WC_X1, EAVES, WC_Z0 + 2, pineDark, 'timber');
  g.box(WC_X0, EAVES - 2, WC_Z1 - 2, WC_X1, EAVES, WC_Z1, pineDark, 'timber');
  g.box(WC_X0, EAVES - 2, WC_Z0, WC_X0 + 2, EAVES, WC_Z1, pineDark, 'timber');
  g.box(WC_X1 - 2, EAVES - 2, WC_Z0, WC_X1, EAVES, WC_Z1, pineDark, 'timber');

  // =========================================================================
  // 5. STEEP PITCHED CEDAR-SHINGLE WATCH-HUT ROOF & SIGNAL MAST
  // =========================================================================
  const roofHalf = Math.floor((WC_X1 - WC_X0) / 2) + 4; // 42
  for (let d = 0; d <= roofHalf; d += 1) {
    const ry = EAVES + Math.floor(((roofHalf - d) * (RIDGE - EAVES)) / roofHalf);
    // Hip-pyramid cedar-shingle roof shell with vertical overlap (zero detached_cells)
    g.box(MID - d, ry, MID_Z - d, MID + d, ry + 2, MID_Z - d, cedarShingle, 'thatch');
    g.box(MID - d, ry, MID_Z + d, MID + d, ry + 2, MID_Z + d, cedarShingle, 'thatch');
    g.box(MID - d, ry, MID_Z - d, MID - d, ry + 2, MID_Z + d, cedarShingle, 'thatch');
    g.box(MID + d, ry, MID_Z - d, MID + d, ry + 2, MID_Z + d, cedarShingle, 'thatch');
  }
  // Crown ridge cap & sturdy timber/iron signal mast
  g.box(MID - 4, RIDGE + 1, MID_Z - 4, MID + 4, RIDGE + 3, MID_Z + 4, pineDark, 'timber');
  g.box(MID - 1, RIDGE + 3, MID_Z - 1, MID + 1, MAST_TOP - 4, MID_Z + 1, pineDark, 'timber');
  g.box(MID, MAST_TOP - 4, MID_Z, MID, MAST_TOP, MID_Z, iron, 'metal');

  // =========================================================================
  // 6. NW HEARTH (HOLLOW FLUE), GUARDROOM PROPS, BRAZIER & NIGHT LANTERNS
  // =========================================================================
  // Northwest Fieldstone Hearth & Continuous Hollow Chimney Flue
  g.box(CHIM_X0, 1, CHIM_Z0, CHIM_X1, CHIM_TOP, CHIM_Z1, stoneDark, 'ashlar');
  g.box(CHIM_X0 - 1, CHIM_TOP - 2, CHIM_Z0 - 1, CHIM_X1 + 1, CHIM_TOP, CHIM_Z1 + 1, limestone, 'ashlar');
  g.clearBox(CHIM_X0 + 2, 2, CHIM_Z0 + 3, CHIM_X1 - 2, 11, CHIM_Z1 + 2);
  g.box(CHIM_X0 + 2, 2, CHIM_Z0 + 3, CHIM_X1 - 2, 4, CHIM_Z1 - 1, emberGlow, 'emissive');
  g.clearBox(FLUE_X0, 8, FLUE_Z0, FLUE_X1, CHIM_TOP + 2, FLUE_Z1);

  // 1F Guardroom Duty Desk, Warm Oil Lamp & North Weapon Rack
  g.box(22, 1, 46, 32, 8, 66, pineMid, 'timber');
  g.box(21, 9, 45, 33, 9, 67, pineDark, 'timber');
  g.box(26, 10, 54, 28, 13, 56, lanternGlow, 'emissive');
  g.box(34, 1, 21, 56, 14, 24, pineDark, 'timber');

  // 2F Supply Crates & Hanging Timber-Post Lantern
  g.box(44, FLOOR2 + 1, 70, 54, FLOOR2 + 7, 78, pinePlank, 'timber');
  g.box(MID - 1, FLOOR2 + 18, TW_Z1 - 4, MID + 1, FLOOR2 + 21, TW_Z1 - 2, lanternGlow, 'emissive');

  // 3F Southeast Windproof Wrought-Iron Signal Brazier & Watch-Hut Lanterns
  g.box(76, FLOOR3 + 1, 76, 84, FLOOR3 + 7, 84, stoneDark, 'ashlar');
  g.box(77, FLOOR3 + 8, 77, 83, FLOOR3 + 11, 83, iron, 'metal');
  g.box(78, FLOOR3 + 10, 78, 82, FLOOR3 + 13, 82, emberGlow, 'emissive');
  // Four corner watch-hut oil lanterns anchored directly under eaves ring
  for (const [lx, lz] of [
    [WC_X0 + 4, WC_Z0 + 4], [WC_X1 - 4, WC_Z0 + 4],
    [WC_X0 + 4, WC_Z1 - 4], [WC_X1 - 4, WC_Z1 - 4],
  ]) {
    g.box(lx, EAVES - 6, lz, lx, EAVES - 2, lz, iron, 'metal');
    g.box(lx - 1, EAVES - 9, lz - 1, lx + 1, EAVES - 6, lz + 1, lanternGlow, 'emissive');
  }

  // =========================================================================
  // 7. TWO NAMED MOVABLE CHILD SUBMESHES (Solidly Anchored, Zero detached_cells)
  // =========================================================================
  // 7A. `signal_brass_gong`: Swinging Hammered-Brass Warning Gong on SW Watch-Deck
  g.box(16, FLOOR3 + 1, 79, 17, FLOOR3 + 19, 81, pineDark, 'timber');
  g.box(25, FLOOR3 + 1, 79, 26, FLOOR3 + 19, 81, pineDark, 'timber');
  g.box(16, FLOOR3 + 18, 79, 26, FLOOR3 + 19, 81, pineDark, 'timber');
  g.box(20, FLOOR3 + 15, 80, 22, FLOOR3 + 17, 80, iron, GONG_KEY);
  g.box(18, FLOOR3 + 8, 79, 24, FLOOR3 + 14, 81, brass, GONG_KEY);

  // 7B. `roadwatch_signal_vane`: Rotating Forged-Iron & Brass Vane on Signal Mast
  g.box(MID - 7, MAST_TOP - 2, MID_Z, MID + 7, MAST_TOP - 1, MID_Z, iron, VANE_KEY);
  g.box(MID + 4, MAST_TOP, MID_Z, MID + 7, MAST_TOP + 2, MID_Z, brass, VANE_KEY);

  // =========================================================================
  // 8. RECESSED GUARDROOM WINDOWS (`glassPanes`, strictly outside portal)
  // =========================================================================
  const glassPanes = [];
  const warmGuardGlass = 0xd9be8a;

  function carveWindowZ(wx0, wx1, wy0, wy1, wzWall, faceSign) {
    g.box(wx0 - 1, wy0 - 1, wzWall - 1, wx1 + 1, wy1 + 1, wzWall + 1, pineDark, 'timber');
    g.clearBox(wx0, wy0, wzWall - 2, wx1, wy1, wzWall + 2);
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
    g.box(wxWall - 1, wy0 - 1, wz0 - 1, wxWall + 1, wy1 + 1, wz1 + 1, pineDark, 'timber');
    g.clearBox(wxWall - 2, wy0, wz0, wxWall + 2, wy1, wz1);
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

  // 1F Guardroom Recessed Arched Windows (North, West, East, and South-West clear of door)
  carveWindowZ(44, 56, 12, 23, TW_Z0 + 1, -1);
  carveWindowZ(25, 33, 12, 23, TW_Z1 - 1, 1);
  carveWindowX(TW_X0 + 1, 44, 56, 12, 23, -1);
  carveWindowX(TW_X1 - 1, 28, 38, 12, 23, 1);

  // =========================================================================
  // 9. BRACKETED ROAD-GUARD HERALDIC BANNERS (`clothParts`, pin: 'top')
  // =========================================================================
  // Anchored cleanly to solid 3F watch-platform parapet walls on all 4 facades
  // South (MID, y = FLOOR3 + 7, z = WC_Z1 + 3)
  g.box(MID - 3, FLOOR3 + 7, WC_Z1 + 3, MID + 3, FLOOR3 + 8, WC_Z1 + 3, iron, 'metal');
  g.box(MID - 2, FLOOR3 + 7, WC_Z1, MID - 2, FLOOR3 + 8, WC_Z1 + 3, iron, 'metal');
  g.box(MID + 2, FLOOR3 + 7, WC_Z1, MID + 2, FLOOR3 + 8, WC_Z1 + 3, iron, 'metal');
  // North (MID, y = FLOOR3 + 7, z = WC_Z0 - 3)
  g.box(MID - 3, FLOOR3 + 7, WC_Z0 - 3, MID + 3, FLOOR3 + 8, WC_Z0 - 3, iron, 'metal');
  g.box(MID - 2, FLOOR3 + 7, WC_Z0 - 3, MID - 2, FLOOR3 + 8, WC_Z0, iron, 'metal');
  g.box(MID + 2, FLOOR3 + 7, WC_Z0 - 3, MID + 2, FLOOR3 + 8, WC_Z0, iron, 'metal');
  // West (x = WC_X0 - 3, y = FLOOR3 + 7, z = MID_Z)
  g.box(WC_X0 - 3, FLOOR3 + 7, MID_Z - 3, WC_X0 - 3, FLOOR3 + 8, MID_Z + 3, iron, 'metal');
  g.box(WC_X0 - 3, FLOOR3 + 7, MID_Z - 2, WC_X0, FLOOR3 + 8, MID_Z - 2, iron, 'metal');
  g.box(WC_X0 - 3, FLOOR3 + 7, MID_Z + 2, WC_X0, FLOOR3 + 8, MID_Z + 2, iron, 'metal');
  // East (x = WC_X1 + 3, y = FLOOR3 + 7, z = MID_Z)
  g.box(WC_X1 + 3, FLOOR3 + 7, MID_Z - 3, WC_X1 + 3, FLOOR3 + 8, MID_Z + 3, iron, 'metal');
  g.box(WC_X1, FLOOR3 + 7, MID_Z - 2, WC_X1 + 3, FLOOR3 + 8, MID_Z - 2, iron, 'metal');
  g.box(WC_X1, FLOOR3 + 7, MID_Z + 2, WC_X1 + 3, FLOOR3 + 8, MID_Z + 2, iron, 'metal');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(MID), toLocalY(FLOOR3 + 7), toLocalZ(WC_Z1 + 3)]),
      size: Object.freeze([0.72, 2.00]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.bannerCrimson,
      pin: 'top',
      amplitude: 0.14,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID), toLocalY(FLOOR3 + 7), toLocalZ(WC_Z0 - 3)]),
      size: Object.freeze([0.72, 2.00]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      tint: P.bannerOchre,
      pin: 'top',
      amplitude: 0.14,
      phase: 1.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(WC_X0 - 3), toLocalY(FLOOR3 + 7), toLocalZ(MID_Z)]),
      size: Object.freeze([0.72, 2.00]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.bannerSlate,
      pin: 'top',
      amplitude: 0.14,
      phase: 2.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(WC_X1 + 3), toLocalY(FLOOR3 + 7), toLocalZ(MID_Z)]),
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
