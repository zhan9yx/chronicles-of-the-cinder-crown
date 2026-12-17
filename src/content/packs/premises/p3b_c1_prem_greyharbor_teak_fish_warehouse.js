/**
 * @file src/content/packs/premises/p3b_c1_prem_greyharbor_teak_fish_warehouse.js
 * Phase 3B (Wave P3B19 Seat 3) Reworked Leasable Premises Module:
 * `c1_prem_greyharbor_teak_fish_warehouse` - 灰港柚木海产盐藏大货仓
 * (Greyharbor Teak Fish Warehouse).
 *
 * Phase 3B Repairs & Greyharbor Fish Warehouse Preservation:
 *  1. Complete fix for `levels_disconnected`:
 *       - Continuous 1.70m-wide 34-step solid-riser dark-teak warehouse staircase
 *         along the West bay ascending from Floor 1 Salt-Curing & Cart Loading Hall (0.00m)
 *         directly to Floor 2 Dried-Fish Loft & Wharf Counting-Office (3.40m), with
 *         generous stairwell cutout (>= 2.80m clear headroom) and solidly seated 2F
 *         guardrails on uncut floor slab (`levels: [0, 3.4]`).
 *  2. True hollowed dock portals (`g.clearBox`, zero blocking glass):
 *       - Wide South quay cart loading portal (2.60m wide x 2.80m high) and North
 *         rear service door (2.00m wide x 2.60m high) cleanly carved with zero glass.
 *  3. Authentic Greyharbor maritime timber craft & nocturnal harbor glow:
 *       - Coastal granite quay plinth flush at y = 0 with mooring bollards and stacked
 *         salt-cured fish casks, dressed ashlar 1F stone walls, weathered tung-oil
 *         dark-teak board-and-batten 2F storage loft, steep slate-grey roof with
 *         ventilated ridge cupola, projecting South gable hoist beam, warm harbor
 *         dock lanterns, and coastal shuttered warm-amber windows.
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`,
 *     and `atomicSpec`:
 *       - `gable_hoist_pulley`: swinging forged-iron cargo hoist pulley & suspended
 *         fish crate hanging beneath the South gable hoist beam.
 *       - `harbor_cupola_vane`: rotating maritime brass-and-iron weathervane crowning
 *         the ventilated slate ridge cupola.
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

export const entryId = 'c1_prem_greyharbor_teak_fish_warehouse';

const VS = 0.10; // 100mm harbor granite & weathered teak timber craft
const GRID_W = 144; // 14.40m width
const GRID_H = 112; // 11.20m height
const GRID_D = 116; // 11.60m depth

const GRADE = 0; // 0.00m Floor 1 Salt-Curing & Cart Loading Hall
const FLOOR2 = 34; // 3.40m Floor 2 Dried-Fish Loft & Counting-Office
const EAVES = 66; // 6.60m Timber Eaves Plate
const RIDGE = 92; // 9.20m Steep Slate-Grey Roof Ridge
const VANE_TOP = 108; // 10.80m Maritime Weathervane Crown

const MID = 72; // X centerline (7.20m)
const MID_Z = 58; // Z centerline (5.80m)

// Main Warehouse Footprint (11.20m wide x 7.20m deep)
const WH_X0 = 16;
const WH_X1 = 128;
const WH_Z0 = 20;
const WH_Z1 = 92;

// Wide South Dock Cart Loading Portal (2.60m wide x 2.80m high)
const DOOR_W = 26;
const DOOR_H = 28;

// West Interior Teak Staircase (1F 0.0m -> 2F 3.4m), 34 steps South -> North
const ST_X0 = 20;
const ST_X1 = 36;
const ST_Z_START = 82; // z = 82 (y=1) -> z = 49 (y=34)

// Movable child submesh keys
const HOIST_PULLEY_KEY = 'gable_hoist_pulley';
const CUPOLA_VANE_KEY = 'harbor_cupola_vane';

function toLocalX(gx) {
  return +((gx - MID) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - MID_Z) * VS).toFixed(4);
}

export const spec = Object.freeze({
  id: entryId,
  name: '灰港柚木海产盐藏大货仓',
  nameZh: '灰港柚木海产盐藏大货仓',
  nameEn: 'Greyharbor Teak Fish Warehouse',
  buildingRole: 'harbor_fish_warehouse',
  premisesCategory: 'harbor_fish_warehouse',
  polityId: 'kingdom_greyharbor_south',
  tier: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  stories: 2,
  storyHeightsMeters: Object.freeze([3.4, 3.2]),
  doorClearWidthM: 2.6,
  doorClearHeightM: 2.8,
  footprintMeters: Object.freeze({ width: 11.2, depth: 8.6 }),
  palette: Object.freeze({
    graniteDark: 0x565b61,
    graniteMid: 0x767c82,
    quoinLight: 0x9aa0a6,
    teakDark: 0x473020,
    teakMid: 0x69472e,
    teakPlank: 0x825b3d,
    slateRoof: 0x3b444f,
    slateDark: 0x2c333c,
    caskWood: 0x8a6440,
    wickerTan: 0xc29e67,
    ironDark: 0x2d3138,
    brassTrim: 0xc99c3e,
    sailBlue: 0x2f5a82,
    sailWhite: 0xe8e2d2,
    harborGlow: 0xffbc54,
  }),
});

export const facadePlan = Object.freeze({
  style: 'greyharbor_coastal_granite_and_tung_oil_teak_warehouse',
  primaryEntrance: 'south',
  secondaryEntrance: 'north',
  facades: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'coastal_granite_quay_apron_with_mooring_bollards_and_fish_casks',
        'wide_south_cart_loading_portal_flanked_by_harbor_lanterns',
        'projecting_gable_cargo_hoist_beam_with_swinging_pulley_and_crate',
        'maritime_blue_and_white_sailcloth_awnings',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'rear_dock_service_portal_and_ashlar_ground_plinth',
        'weathered_teak_board_and_batten_upper_loft_windows',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'dressed_granite_quoins_and_shuttered_coastal_windows',
        'steep_slate_gable_wall_with_sailcloth_banner',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'stacked_salt_cured_fish_barrels_and_wicker_baskets',
        'steep_slate_gable_wall_and_cupola_weathervane',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  assetId: entryId,
  interiorMode: 'procedural',
  interiorRoomType: 'greyharbor_teak_fish_warehouse',
  walkable: true,
  stories: 2,
  floors: Object.freeze([0, 3.4]),
  storyHeightsMeters: Object.freeze([3.4, 3.2]),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  doorBaseY: GRADE,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE + 1,
    cellZ: WH_Z1,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  plan: Object.freeze({
    a: WH_X0,
    b: WH_X1,
    c: WH_Z0,
    d: WH_Z1,
    mid: MID,
    grade: GRADE,
    plate: EAVES,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_salt_curing_floor',
      name: '一层海产盐藏装卸主货厅',
      floor: 1,
      floorYMeters: 0,
      boundsVoxels: Object.freeze({ x0: WH_X0 + 3, x1: WH_X1 - 3, y0: 1, y1: FLOOR2 - 1, z0: WH_Z0 + 3, z1: WH_Z1 - 3 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_dried_fish_loft',
      name: '二层咸鱼风干与账房阁楼',
      floor: 2,
      floorYMeters: 3.4,
      boundsVoxels: Object.freeze({ x0: WH_X0 + 3, x1: WH_X1 - 3, y0: FLOOR2 + 1, y1: EAVES - 1, z0: WH_Z0 + 3, z1: WH_Z1 - 3 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_warehouse_teak_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: ST_X0, x1: ST_X1, y0: GRADE + 1, y1: FLOOR2, z0: ST_Z_START - 33, z1: ST_Z_START }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'front_cart_loading_portal',
      face: 'south',
      floor: 1,
      clearWidthMeters: +(DOOR_W * VS).toFixed(4),
      clearHeightMeters: +(DOOR_H * VS).toFixed(4),
      boundsVoxels: Object.freeze({ x0: MID - 13, x1: MID + 13, y0: 1, y1: DOOR_H, z0: WH_Z1 - 3, z1: WH_Z1 + 3 }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: HOIST_PULLEY_KEY,
    kind: 'gable_hoist_pulley',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(EAVES + 4), toLocalZ(WH_Z1 + 9)]),
    amplitude: 0.14,
    periodSec: 4.8,
    phase: 0.3,
  }),
  Object.freeze({
    node: CUPOLA_VANE_KEY,
    kind: 'harbor_cupola_vane',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(VANE_TOP - 2), toLocalZ(MID_Z)]),
    amplitude: 0.85,
    periodSec: 7.4,
    phase: 1.2,
  }),
]);

export const furnishingMeta = Object.freeze({
  buildingRole: 'harbor_fish_warehouse',
  storageProfile: Object.freeze({
    kind: 'harbor_fish_cargo_hold',
    slots: 32,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'socket_wharf_loading_south',
      role: 'entrance',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(WH_Z1 + 12) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(WH_Z1 + 3) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(WH_Z1 - 6) }) }),
    }),
    Object.freeze({
      id: 'socket_fish_tally_desk',
      role: 'counter',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(48), y: 0, z: toLocalZ(48) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(48), y: 0, z: toLocalZ(42) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(48), y: 0, z: toLocalZ(52) }) }),
    }),
    Object.freeze({
      id: 'socket_salted_fish_crates',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(104), y: 3.4, z: toLocalZ(56) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(104), y: 3.4, z: toLocalZ(62) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(104), y: 3.4, z: toLocalZ(52) }) }),
    }),
    Object.freeze({
      id: 'socket_loading_dock_pad',
      role: 'cargo',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(72) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(66) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(76) }) }),
    }),
    Object.freeze({
      id: 'socket_gable_hoist_pulley',
      role: 'control',
      part: HOIST_PULLEY_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(WH_Z1 + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(WH_Z1 + 8) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(WH_Z1 + 12) }) }),
    }),
    Object.freeze({
      id: 'socket_harbor_cupola_vane',
      role: 'control',
      part: CUPOLA_VANE_KEY,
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
      id: 'door_wharf_loading_south',
      kind: 'door',
      socket: 'socket_wharf_loading_south',
      at: Object.freeze([toLocalX(MID), 0, toLocalZ(WH_Z1)]),
    }),
    Object.freeze({
      id: 'counter_fish_tally_desk',
      kind: 'counter',
      socket: 'socket_fish_tally_desk',
      at: Object.freeze([toLocalX(48), 1.0, toLocalZ(38)]),
    }),
    Object.freeze({
      id: 'storage_salted_fish_crates',
      kind: 'storage',
      slots: 32,
      accepts: Object.freeze(['fish', 'crate', 'barrel', 'cargo']),
      socket: 'socket_salted_fish_crates',
      at: Object.freeze([toLocalX(104), 3.9, toLocalZ(68)]),
    }),
    Object.freeze({
      id: 'cargo_loading_dock_pad',
      kind: 'cargo',
      accepts: Object.freeze(['fish', 'crate', 'barrel', 'cargo']),
      clearanceM: Object.freeze([1.6, 1.4, 1.6]),
      socket: 'socket_loading_dock_pad',
      at: Object.freeze([toLocalX(MID), 0.1, toLocalZ(64)]),
    }),
    Object.freeze({
      id: 'control_gable_hoist_pulley',
      kind: 'control',
      node: HOIST_PULLEY_KEY,
      socket: 'socket_gable_hoist_pulley',
      at: Object.freeze([toLocalX(MID), 6.2, toLocalZ(WH_Z1 + 9)]),
    }),
    Object.freeze({
      id: 'control_harbor_cupola_vane',
      kind: 'control',
      node: CUPOLA_VANE_KEY,
      socket: 'socket_harbor_cupola_vane',
      at: Object.freeze([toLocalX(MID), 10.6, toLocalZ(MID_Z)]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const P = spec.palette;

  const graniteDark = P.graniteDark;
  const graniteMid = P.graniteMid;
  const quoinLight = P.quoinLight;
  const teakDark = P.teakDark;
  const teakMid = P.teakMid;
  const teakPlank = P.teakPlank;
  const slateRoof = P.slateRoof;
  const slateDark = P.slateDark;
  const caskWood = P.caskWood;
  const wicker = P.wickerTan;
  const iron = P.ironDark;
  const brass = P.brassTrim;
  const harborGlow = P.harborGlow;

  // =========================================================================
  // 1. COASTAL GRANITE QUAY PLINTH (y = 0) & 1F ASHLAR WALLS
  // =========================================================================
  // Flush ground quay plinth (bufMinY === 0)
  g.box(10, GRADE, 14, 134, GRADE, 108, graniteDark, 'ashlar');
  g.box(WH_X0 + 2, GRADE, WH_Z0 + 2, WH_X1 - 2, GRADE, WH_Z1 - 2, graniteMid, 'ashlar');

  // 1F Dressed Harbor Granite Ashlar Walls (y = 1 .. FLOOR2)
  g.box(WH_X0, 1, WH_Z0, WH_X1, FLOOR2, WH_Z0 + 2, graniteMid, 'ashlar'); // North
  g.box(WH_X0, 1, WH_Z1 - 2, WH_X1, FLOOR2, WH_Z1, graniteMid, 'ashlar'); // South
  g.box(WH_X0, 1, WH_Z0, WH_X0 + 2, FLOOR2, WH_Z1, graniteMid, 'ashlar'); // West
  g.box(WH_X1 - 2, 1, WH_Z0, WH_X1, FLOOR2, WH_Z1, graniteMid, 'ashlar'); // East

  // Alternating Granite Corner Quoins & Stringcourse
  for (const [qx0, qx1] of [[WH_X0 - 1, WH_X0 + 3], [WH_X1 - 3, WH_X1 + 1]]) {
    for (const [qz0, qz1] of [[WH_Z0 - 1, WH_Z0 + 3], [WH_Z1 - 3, WH_Z1 + 1]]) {
      g.box(qx0, 1, qz0, qx1, FLOOR2, qz1, quoinLight, 'ashlar');
    }
  }
  g.box(WH_X0 - 1, FLOOR2 - 1, WH_Z0 - 1, WH_X1 + 1, FLOOR2, WH_Z0 + 2, graniteDark, 'ashlar');
  g.box(WH_X0 - 1, FLOOR2 - 1, WH_Z1 - 2, WH_X1 + 1, FLOOR2, WH_Z1 + 1, graniteDark, 'ashlar');
  g.box(WH_X0 - 1, FLOOR2 - 1, WH_Z0 - 1, WH_X0 + 2, FLOOR2, WH_Z1 + 1, graniteDark, 'ashlar');
  g.box(WH_X1 - 2, FLOOR2 - 1, WH_Z0 - 1, WH_X1 + 1, FLOOR2, WH_Z1 + 1, graniteDark, 'ashlar');

  // =========================================================================
  // 2. 2F WEATHERED TUNG-OIL TEAK BOARD-AND-BATTEN STORAGE LOFT WALLS
  // =========================================================================
  g.box(WH_X0, FLOOR2 + 1, WH_Z0, WH_X1, EAVES, WH_Z0 + 2, teakMid, 'timber');
  g.box(WH_X0, FLOOR2 + 1, WH_Z1 - 2, WH_X1, EAVES, WH_Z1, teakMid, 'timber');
  g.box(WH_X0, FLOOR2 + 1, WH_Z0, WH_X0 + 2, EAVES, WH_Z1, teakMid, 'timber');
  g.box(WH_X1 - 2, FLOOR2 + 1, WH_Z0, WH_X1, EAVES, WH_Z1, teakMid, 'timber');

  // Vertical dark-teak board-and-batten timber framing & eaves beams
  for (let bx = WH_X0; bx <= WH_X1 - 2; bx += 16) {
    g.box(bx, FLOOR2 + 1, WH_Z0 - 1, bx + 2, EAVES, WH_Z0 + 1, teakDark, 'timber');
    g.box(bx, FLOOR2 + 1, WH_Z1 - 1, bx + 2, EAVES, WH_Z1 + 1, teakDark, 'timber');
  }
  for (let bz = WH_Z0; bz <= WH_Z1 - 2; bz += 18) {
    g.box(WH_X0 - 1, FLOOR2 + 1, bz, WH_X0 + 1, EAVES, bz + 2, teakDark, 'timber');
    g.box(WH_X1 - 1, FLOOR2 + 1, bz, WH_X1 + 1, EAVES, bz + 2, teakDark, 'timber');
  }
  g.box(WH_X0 - 1, EAVES - 2, WH_Z0 - 1, WH_X1 + 1, EAVES, WH_Z0 + 1, teakDark, 'timber');
  g.box(WH_X0 - 1, EAVES - 2, WH_Z1 - 1, WH_X1 + 1, EAVES, WH_Z1 + 1, teakDark, 'timber');
  g.box(WH_X0 - 1, EAVES - 2, WH_Z0 - 1, WH_X0 + 1, EAVES, WH_Z1 + 1, teakDark, 'timber');
  g.box(WH_X1 - 1, EAVES - 2, WH_Z0 - 1, WH_X1 + 1, EAVES, WH_Z1 + 1, teakDark, 'timber');

  // =========================================================================
  // 3. WIDE SOUTH DOCK LOADING PORTAL & NORTH SERVICE DOOR (ZERO GLASS)
  // =========================================================================
  const doorX0 = MID - Math.floor(DOOR_W / 2); // 59
  const doorX1 = MID + Math.floor(DOOR_W / 2); // 85

  // Heavy teak loading portal jambs & iron-strapped lintel
  g.box(doorX0 - 3, 1, WH_Z1 - 2, doorX0 - 1, DOOR_H + 3, WH_Z1 + 2, teakDark, 'timber');
  g.box(doorX1 + 1, 1, WH_Z1 - 2, doorX1 + 3, DOOR_H + 3, WH_Z1 + 2, teakDark, 'timber');
  g.box(doorX0 - 4, DOOR_H + 1, WH_Z1 - 2, doorX1 + 4, DOOR_H + 4, WH_Z1 + 2, teakDark, 'timber');
  g.box(doorX0 - 3, DOOR_H + 2, WH_Z1 + 2, doorX1 + 3, DOOR_H + 3, WH_Z1 + 2, iron, 'metal');
  g.clearBox(doorX0, 1, WH_Z1 - 4, doorX1, DOOR_H, WH_Z1 + 6);

  // North rear dock service door (2.00m wide x 2.60m high)
  g.box(MID - 12, 1, WH_Z0 - 1, MID - 11, 28, WH_Z0 + 2, teakDark, 'timber');
  g.box(MID + 11, 1, WH_Z0 - 1, MID + 12, 28, WH_Z0 + 2, teakDark, 'timber');
  g.box(MID - 12, 27, WH_Z0 - 1, MID + 12, 29, WH_Z0 + 2, teakDark, 'timber');
  g.clearBox(MID - 10, 1, WH_Z0 - 4, MID + 10, 26, WH_Z0 + 4);

  // Harbor Dock Entry Lanterns (warm nocturnal maritime glow)
  for (const lx of [doorX0 - 4, doorX1 + 4]) {
    g.box(lx, 18, WH_Z1 + 1, lx, 22, WH_Z1 + 2, iron, 'metal');
    g.box(lx - 1, 19, WH_Z1 + 2, lx + 1, 21, WH_Z1 + 3, harborGlow, 'emissive');
  }

  // Quay Timber Mooring Bollards & Exterior Salt-Cured Fish Casks
  for (const bx of [22, 122]) {
    g.box(bx, 1, WH_Z1 + 9, bx + 3, 9, WH_Z1 + 12, teakDark, 'timber');
    g.box(bx, 6, WH_Z1 + 9, bx + 3, 7, WH_Z1 + 12, iron, 'metal');
  }
  for (const [cx, cz] of [[32, WH_Z1 + 3], [38, WH_Z1 + 3], [104, WH_Z1 + 3], [110, WH_Z1 + 3]]) {
    g.box(cx, 1, cz, cx + 4, 8, cz + 4, caskWood, 'timber');
    g.box(cx, 3, cz, cx + 4, 3, cz + 4, iron, 'metal');
    g.box(cx, 6, cz, cx + 4, 6, cz + 4, iron, 'metal');
  }

  // =========================================================================
  // 4. FLOOR 2 LOFT SLAB & CONTINUOUS WEST TEAK STAIRCASE (1F 0.0m -> 2F 3.4m)
  // =========================================================================
  g.box(WH_X0 + 1, FLOOR2 - 1, WH_Z0 + 1, WH_X1 - 1, FLOOR2, WH_Z1 - 1, teakPlank, 'timber');
  // Generous stairwell cutout in FLOOR2 slab above West stair
  g.clearBox(ST_X0, FLOOR2 - 1, ST_Z_START - 32, ST_X1, FLOOR2 + 1, ST_Z_START + 3);

  // 34 continuous solid-riser teak steps: z = 82 (y=1) -> z = 49 (y=34)
  for (let s = 0; s < 34; s += 1) {
    const sy = GRADE + 1 + s;
    const sz = ST_Z_START - s;
    g.box(ST_X0, GRADE + 1, sz, ST_X1, sy, sz, teakDark, 'timber');
    g.box(ST_X0, sy, sz, ST_X1, sy, sz, shadeColorHex(P.teakPlank, 0.96), 'timber');
  }
  // 2F stairwell guardrails solidly seated on uncut FLOOR2 slab
  g.box(ST_X1 + 1, FLOOR2 + 1, ST_Z_START - 33, ST_X1 + 2, FLOOR2 + 9, ST_Z_START + 3, teakDark, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + 1, ST_Z_START + 4, ST_X1 + 2, FLOOR2 + 9, ST_Z_START + 5, teakDark, 'timber');

  // =========================================================================
  // 5. STEEP SLATE-GREY PITCHED ROOF, VENTILATED CUPOLA & GABLE HOIST BEAM
  // =========================================================================
  const roofHalfZ = Math.floor((WH_Z1 - WH_Z0) / 2) + 4; // 40
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const ry = EAVES + Math.floor(((roofHalfZ - dz) * (RIDGE - EAVES)) / roofHalfZ);
    g.box(WH_X0 - 3, ry, MID_Z - dz, WH_X1 + 3, ry + 2, MID_Z - dz, slateRoof, 'ashlar');
    g.box(WH_X0 - 3, ry, MID_Z + dz, WH_X1 + 3, ry + 2, MID_Z + dz, slateRoof, 'ashlar');
    if (ry > EAVES + 1 && dz <= roofHalfZ - 4) {
      g.box(WH_X0, EAVES + 1, MID_Z - dz, WH_X0 + 2, ry, MID_Z - dz, teakMid, 'timber');
      g.box(WH_X0, EAVES + 1, MID_Z + dz, WH_X0 + 2, ry, MID_Z + dz, teakMid, 'timber');
      g.box(WH_X1 - 2, EAVES + 1, MID_Z - dz, WH_X1, ry, MID_Z - dz, teakMid, 'timber');
      g.box(WH_X1 - 2, EAVES + 1, MID_Z + dz, WH_X1, ry, MID_Z + dz, teakMid, 'timber');
    }
  }
  g.box(WH_X0 - 4, RIDGE + 1, MID_Z - 1, WH_X1 + 4, RIDGE + 3, MID_Z + 1, slateDark, 'ashlar');

  // Ventilated Maritime Ridge Cupola (MID, MID_Z, y = RIDGE - 2 .. 104)
  g.box(MID - 5, RIDGE - 2, MID_Z - 5, MID + 5, RIDGE + 3, MID_Z + 5, teakDark, 'timber');
  g.box(MID - 3, RIDGE + 4, MID_Z - 3, MID + 3, RIDGE + 7, MID_Z + 3, harborGlow, 'emissive');
  for (const [cx, cz] of [[MID - 4, MID_Z - 4], [MID + 4, MID_Z - 4], [MID - 4, MID_Z + 4], [MID + 4, MID_Z + 4]]) {
    g.box(cx, RIDGE + 4, cz, cx, RIDGE + 8, cz, teakDark, 'timber');
  }
  g.box(MID - 5, RIDGE + 8, MID_Z - 5, MID + 5, RIDGE + 10, MID_Z + 5, slateDark, 'ashlar');
  g.box(MID, RIDGE + 10, MID_Z, MID, VANE_TOP, MID_Z, iron, 'metal');

  // Projecting South Gable Cargo Hoist Beam (solidly anchored into South 2F wall)
  g.box(MID - 2, EAVES + 2, WH_Z1 - 4, MID + 2, EAVES + 5, WH_Z1 + 11, teakDark, 'timber');
  g.box(MID - 1, EAVES - 2, WH_Z1, MID + 1, EAVES + 1, WH_Z1 + 4, teakDark, 'timber');

  // =========================================================================
  // 6. 1F SALT-CURING BARRELS & TALLY DESK + 2F DRIED-FISH LOFT & CRATES
  // =========================================================================
  // 1F Harbor Clerk Tally Counter & Warm Desk Lantern
  g.box(40, 1, 30, 56, 8, 40, teakMid, 'timber');
  g.box(39, 9, 29, 57, 9, 41, teakDark, 'timber');
  g.box(47, 10, 34, 49, 13, 36, harborGlow, 'emissive');

  // 1F East Salt-Curing Fish Casks & Wicker Baskets
  for (const [bx, bz] of [[96, 32], [104, 32], [112, 32], [96, 44], [104, 44], [112, 44], [104, 68], [112, 68]]) {
    g.box(bx, 1, bz, bx + 5, 9, bz + 5, caskWood, 'timber');
    g.box(bx, 4, bz, bx + 5, 4, bz + 5, iron, 'metal');
  }
  g.box(96, 1, 68, 101, 6, 75, wicker, 'thatch');

  // 2F Dried-Fish Curing Racks, Counting-Office Desk & Cargo Storage Crates
  g.box(46, FLOOR2 + 1, 30, 80, FLOOR2 + 18, 32, teakDark, 'timber');
  g.box(46, FLOOR2 + 1, 44, 80, FLOOR2 + 18, 46, teakDark, 'timber');
  g.box(96, FLOOR2 + 1, 30, 118, FLOOR2 + 8, 42, teakPlank, 'timber');
  g.box(106, FLOOR2 + 9, 35, 108, FLOOR2 + 12, 37, harborGlow, 'emissive');
  // 2F Salted-Fish Cargo Storage Crates (bound to storage port)
  g.box(92, FLOOR2 + 1, 62, 118, FLOOR2 + 10, 78, caskWood, 'timber');
  g.box(92, FLOOR2 + 6, 62, 118, FLOOR2 + 7, 78, iron, 'metal');

  // =========================================================================
  // 7. TWO NAMED MOVABLE CHILD SUBMESHES (Solidly Anchored, Zero detached_cells)
  // =========================================================================
  // 7A. `gable_hoist_pulley`: Swinging Cargo Hoist Pulley & Suspended Fish Crate
  g.box(MID - 1, EAVES - 2, WH_Z1 + 8, MID + 1, EAVES + 1, WH_Z1 + 10, iron, HOIST_PULLEY_KEY);
  g.box(MID, EAVES - 9, WH_Z1 + 9, MID, EAVES - 3, WH_Z1 + 9, iron, HOIST_PULLEY_KEY);
  g.box(MID - 3, EAVES - 14, WH_Z1 + 6, MID + 3, EAVES - 9, WH_Z1 + 12, wicker, HOIST_PULLEY_KEY);

  // 7B. `harbor_cupola_vane`: Rotating Maritime Weathervane on Ridge Cupola
  g.box(MID - 7, VANE_TOP - 2, MID_Z, MID + 7, VANE_TOP - 1, MID_Z, iron, CUPOLA_VANE_KEY);
  g.box(MID + 4, VANE_TOP, MID_Z, MID + 7, VANE_TOP + 1, MID_Z, brass, CUPOLA_VANE_KEY);

  // =========================================================================
  // 8. COASTAL SHUTTERED WARM-AMBER WINDOWS (`glassPanes` outside portals)
  // =========================================================================
  const glassPanes = [];
  const warmHarborGlass = 0xe6c98e;

  function carveWindowZ(wx0, wx1, wy0, wy1, wzWall, faceSign) {
    g.box(wx0 - 1, wy0 - 1, wzWall - 1, wx1 + 1, wy1 + 1, wzWall + 1, teakDark, 'timber');
    g.clearBox(wx0, wy0, wzWall - 2, wx1, wy1, wzWall + 2);
    const cx = (wx0 + wx1) * 0.5;
    const cy = (wy0 + wy1) * 0.5;
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(cx), toLocalY(cy), toLocalZ(wzWall)]),
      size: Object.freeze([+((wx1 - wx0 + 1) * VS).toFixed(3), +((wy1 - wy0 + 1) * VS).toFixed(3)]),
      rotation: Object.freeze([0, faceSign > 0 ? 0 : +Math.PI.toFixed(5), 0]),
      tint: warmHarborGlass,
      opacity: 0.42,
    }));
  }

  function carveWindowX(wxWall, wz0, wz1, wy0, wy1, faceSign) {
    g.box(wxWall - 1, wy0 - 1, wz0 - 1, wxWall + 1, wy1 + 1, wz1 + 1, teakDark, 'timber');
    g.clearBox(wxWall - 2, wy0, wz0, wxWall + 2, wy1, wz1);
    const cz = (wz0 + wz1) * 0.5;
    const cy = (wy0 + wy1) * 0.5;
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wxWall), toLocalY(cy), toLocalZ(cz)]),
      size: Object.freeze([+((wz1 - wz0 + 1) * VS).toFixed(3), +((wy1 - wy0 + 1) * VS).toFixed(3)]),
      rotation: Object.freeze([0, faceSign > 0 ? +(Math.PI * 0.5).toFixed(5) : -(Math.PI * 0.5).toFixed(5), 0]),
      tint: warmHarborGlass,
      opacity: 0.42,
    }));
  }

  // 1F South flanking windows (clear of wide cart loading portal 59..85)
  carveWindowZ(30, 42, 12, 22, WH_Z1 - 1, 1);
  carveWindowZ(102, 114, 12, 22, WH_Z1 - 1, 1);
  // 2F South & North loft windows
  carveWindowZ(30, 42, FLOOR2 + 10, FLOOR2 + 20, WH_Z1 - 1, 1);
  carveWindowZ(102, 114, FLOOR2 + 10, FLOOR2 + 20, WH_Z1 - 1, 1);
  carveWindowZ(36, 48, FLOOR2 + 10, FLOOR2 + 20, WH_Z0 + 1, -1);
  carveWindowZ(96, 108, FLOOR2 + 10, FLOOR2 + 20, WH_Z0 + 1, -1);
  // 2F West & East gable windows
  carveWindowX(WH_X0 + 1, 50, 64, FLOOR2 + 10, FLOOR2 + 20, -1);
  carveWindowX(WH_X1 - 1, 50, 64, FLOOR2 + 10, FLOOR2 + 20, 1);

  // =========================================================================
  // 9. BRACKETED MARITIME SAILCLOTH AWNINGS & BANNERS (`clothParts`, pin: 'top')
  // =========================================================================
  // South 2F solid piers at x = 52 & x = 92 (clear of windows 30..42, 102..114 & hoist beam MID)
  for (const bx of [52, 92]) {
    g.box(bx - 3, FLOOR2 + 24, WH_Z1 + 3, bx + 3, FLOOR2 + 25, WH_Z1 + 3, iron, 'metal');
    g.box(bx - 2, FLOOR2 + 24, WH_Z1, bx - 2, FLOOR2 + 25, WH_Z1 + 3, iron, 'metal');
    g.box(bx + 2, FLOOR2 + 24, WH_Z1, bx + 2, FLOOR2 + 25, WH_Z1 + 3, iron, 'metal');
  }
  // West & East 2F solid piers South of side windows (z = 78)
  g.box(WH_X0 - 3, FLOOR2 + 24, 74, WH_X0 - 3, FLOOR2 + 25, 82, iron, 'metal');
  g.box(WH_X0 - 3, FLOOR2 + 24, 75, WH_X0, FLOOR2 + 25, 75, iron, 'metal');
  g.box(WH_X0 - 3, FLOOR2 + 24, 81, WH_X0, FLOOR2 + 25, 81, iron, 'metal');

  g.box(WH_X1 + 3, FLOOR2 + 24, 74, WH_X1 + 3, FLOOR2 + 25, 82, iron, 'metal');
  g.box(WH_X1, FLOOR2 + 24, 75, WH_X1 + 3, FLOOR2 + 25, 75, iron, 'metal');
  g.box(WH_X1, FLOOR2 + 24, 81, WH_X1 + 3, FLOOR2 + 25, 81, iron, 'metal');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(52), toLocalY(FLOOR2 + 24), toLocalZ(WH_Z1 + 3)]),
      size: Object.freeze([0.75, 1.90]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.sailBlue,
      pin: 'top',
      amplitude: 0.14,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(92), toLocalY(FLOOR2 + 24), toLocalZ(WH_Z1 + 3)]),
      size: Object.freeze([0.75, 1.90]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.sailWhite,
      pin: 'top',
      amplitude: 0.14,
      phase: 1.1,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(WH_X0 - 3), toLocalY(FLOOR2 + 24), toLocalZ(78)]),
      size: Object.freeze([0.75, 1.90]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.sailBlue,
      pin: 'top',
      amplitude: 0.14,
      phase: 2.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(WH_X1 + 3), toLocalY(FLOOR2 + 24), toLocalZ(78)]),
      size: Object.freeze([0.75, 1.90]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.sailWhite,
      pin: 'top',
      amplitude: 0.14,
      phase: 2.9,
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
      if (buf && (buf.materialKey === HOIST_PULLEY_KEY || buf.materialKey === CUPOLA_VANE_KEY)) {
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
