/**
 * @file src/content/packs/premises/p3b_c1_prem_greyharbor_teak_fish_warehouse.js
 * Session 5 Unified Standard (Variant B, 0.0625m / 6.25cm) In-Place Relief Upgrade:
 * `c1_prem_greyharbor_teak_fish_warehouse` - 灰港柚木海产盐藏大货仓
 * (Greyharbor Teak Fish Warehouse).
 *
 * Upgraded in place from 0.10m (S = 1.6x -> 0.0625m):
 *  1. Preserves original silhouette, 2-story layout, open dock portals, West
 *     continuous solid-riser teak staircase (`levels: [0, 3.4]`), coastal
 *     granite & tung-oil teak palette, `entryId`, all named exports, `kineticParts`
 *     node names, `atomicSpec`/`furnishingMeta`/`interiorMeta` IDs, 8 `glassPanes`,
 *     and 4 `clothParts`.
 *  2. Surface craft via `paint()` from `VoxelV3SurfaceCraft.js` across granite
 *     quay plinth, ashlar masonry, tung-oil teak board-and-batten siding, slate
 *     roof courses, casks/crates, forged iron, brass trim, and harbor lanterns,
 *     with coastal waterline dampness and under-eave shadow gradients.
 *  3. 6.25cm facade relief via `wallFrame`, `steppedPier`, and `archRing` from
 *     `ArchitecturalRelief.js`, plus recessed shuttered windows, exposed eave
 *     rafters (`endgrain`), iron lintel straps, and ventilated cupola louvers.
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

export const entryId = 'c1_prem_greyharbor_teak_fish_warehouse';

const VS = 0.0625; // 62.5mm (1/16m) harbor granite & weathered teak timber craft
const GRID_W = 230; // 14.375m grid width
const GRID_H = 180; // 11.25m grid height
const GRID_D = 186; // 11.625m grid depth

const GRADE = 0; // 0.00m Floor 1 Salt-Curing & Cart Loading Hall
const FLOOR2 = 54; // 3.375m Floor 2 Dried-Fish Loft & Counting-Office
const EAVES = 106; // 6.625m Timber Eaves Plate
const RIDGE = 147; // 9.1875m Steep Slate-Grey Roof Ridge
const VANE_TOP = 173; // 10.8125m Maritime Weathervane Spire (finial reaches 11.00m)

const MID = 115; // X centerline
const MID_Z = 93; // Z centerline

// Main Warehouse Footprint (11.125m wide x 7.25m deep)
const WH_X0 = 26;
const WH_X1 = 204;
const WH_Z0 = 32;
const WH_Z1 = 148;

// Wide South Dock Cart Loading Portal (2.625m wide x 2.8125m high)
const DOOR_W = 42;
const DOOR_H = 45;

// West Interior Teak Staircase (1F 0.0m -> 2F 3.375m), 54 steps South -> North
const ST_X0 = 32;
const ST_X1 = 58;
const ST_Z_START = 131; // z = 131 (y=1) -> z = 78 (y=54)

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
  doorClearWidthM: +(DOOR_W * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H * VS).toFixed(4),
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
      boundsVoxels: Object.freeze({ x0: WH_X0 + 5, x1: WH_X1 - 5, y0: 1, y1: FLOOR2 - 1, z0: WH_Z0 + 5, z1: WH_Z1 - 5 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_dried_fish_loft',
      name: '二层咸鱼风干与账房阁楼',
      floor: 2,
      floorYMeters: 3.4,
      boundsVoxels: Object.freeze({ x0: WH_X0 + 5, x1: WH_X1 - 5, y0: FLOOR2 + 1, y1: EAVES - 1, z0: WH_Z0 + 5, z1: WH_Z1 - 5 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_warehouse_teak_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: ST_X0, x1: ST_X1, y0: GRADE + 1, y1: FLOOR2, z0: ST_Z_START - 53, z1: ST_Z_START }),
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
      boundsVoxels: Object.freeze({ x0: MID - 21, x1: MID + 21, y0: 1, y1: DOOR_H, z0: WH_Z1 - 5, z1: WH_Z1 + 5 }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: HOIST_PULLEY_KEY,
    kind: 'gable_hoist_pulley',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(EAVES + 6), toLocalZ(WH_Z1 + 14)]),
    amplitude: 0.14,
    periodSec: 4.8,
    phase: 0.3,
  }),
  Object.freeze({
    node: CUPOLA_VANE_KEY,
    kind: 'harbor_cupola_vane',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(VANE_TOP - 3), toLocalZ(MID_Z)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(WH_Z1 + 19) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(WH_Z1 + 5) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(WH_Z1 - 10) }) }),
    }),
    Object.freeze({
      id: 'socket_fish_tally_desk',
      role: 'counter',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(77), y: 0, z: toLocalZ(77) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(77), y: 0, z: toLocalZ(67) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(77), y: 0, z: toLocalZ(83) }) }),
    }),
    Object.freeze({
      id: 'socket_salted_fish_crates',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(166), y: 3.4, z: toLocalZ(90) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(166), y: 3.4, z: toLocalZ(99) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(166), y: 3.4, z: toLocalZ(83) }) }),
    }),
    Object.freeze({
      id: 'socket_loading_dock_pad',
      role: 'cargo',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(115) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(106) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(122) }) }),
    }),
    Object.freeze({
      id: 'socket_gable_hoist_pulley',
      role: 'control',
      part: HOIST_PULLEY_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(WH_Z1 + 16) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(WH_Z1 + 13) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(WH_Z1 + 19) }) }),
    }),
    Object.freeze({
      id: 'socket_harbor_cupola_vane',
      role: 'control',
      part: CUPOLA_VANE_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.4, z: toLocalZ(MID_Z + 19) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.4, z: toLocalZ(MID_Z + 13) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID), y: 3.4, z: toLocalZ(MID_Z + 26) }) }),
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
      at: Object.freeze([toLocalX(77), 1.0, toLocalZ(61)]),
    }),
    Object.freeze({
      id: 'storage_salted_fish_crates',
      kind: 'storage',
      slots: 32,
      accepts: Object.freeze(['fish', 'crate', 'barrel', 'cargo']),
      socket: 'socket_salted_fish_crates',
      at: Object.freeze([toLocalX(166), 3.9, toLocalZ(109)]),
    }),
    Object.freeze({
      id: 'cargo_loading_dock_pad',
      kind: 'cargo',
      accepts: Object.freeze(['fish', 'crate', 'cargo_crate', 'supply_box', 'barrel', 'wine_barrel', 'wooden_bucket', 'cargo']),
      clearanceM: Object.freeze([1.8, 1.8, 1.8]),
      socket: 'socket_loading_dock_pad',
      at: Object.freeze([toLocalX(MID), 0.1, toLocalZ(102)]),
    }),
    Object.freeze({
      id: 'control_gable_hoist_pulley',
      kind: 'control',
      node: HOIST_PULLEY_KEY,
      socket: 'socket_gable_hoist_pulley',
      at: Object.freeze([toLocalX(MID), 6.2, toLocalZ(WH_Z1 + 14)]),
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

function blockPaint(kind, baseHex, sx = 4, sy = 2, sz = 4, extra = null) {
  const fn = paint(kind, baseHex);
  return (x, y, z) => {
    const bx = Math.floor(x / sx) * sx;
    const by = Math.floor(y / sy) * sy;
    const bz = Math.floor(z / sz) * sz;
    let c = fn(bx, by, bz);
    if (extra) c = extra(c, x, y, z);
    return c;
  };
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  let assetId = id;
  let buildCtx = ctx;
  if (id && typeof id === 'object') {
    buildCtx = id;
    assetId = entryId;
  }

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const P = spec.palette;

  // Procedural paint() surface shaders with coastal harbor weathering
  const dampWaterline = (c, _x, y) => {
    if (y <= 6) return shadeColorHex(c, 0.80);
    if (y <= 14) return shadeColorHex(c, 0.90);
    return c;
  };
  const eaveShadow = (c, _x, y) => {
    if (y >= EAVES - 8 && y <= EAVES) return shadeColorHex(c, 0.86);
    return c;
  };

  const quayStone = blockPaint('ashlar', P.graniteDark, 6, 2, 6);
  const floorStone = blockPaint('ashlar', P.graniteMid, 6, 2, 6);
  const wallGranite = blockPaint('ashlar', P.graniteMid, 6, 3, 4, dampWaterline);
  const darkGranite = blockPaint('ashlar', P.graniteDark, 6, 3, 4, dampWaterline);
  const quoinStone = blockPaint('ashlar', P.quoinLight, 4, 4, 4, dampWaterline);

  const teakWall = blockPaint('timber', P.teakMid, 4, 8, 4, eaveShadow);
  const teakBeam = blockPaint('timber', P.teakDark, 4, 6, 4);
  const teakEnd = blockPaint('endgrain', P.teakDark, 2, 2, 2);
  const teakFloor = blockPaint('timber', P.teakPlank, 6, 2, 4);
  const teakStep = blockPaint('timber', shadeColorHex(P.teakPlank, 0.95), 4, 2, 2);

  const slateCourse = blockPaint('tile', P.slateRoof, 6, 2, 3);
  const slateTrim = blockPaint('tile', P.slateDark, 6, 2, 3);

  const caskTimber = blockPaint('timber', P.caskWood, 2, 4, 2);
  const caskLid = blockPaint('endgrain', shadeColorHex(P.caskWood, 0.90), 2, 2, 2);
  const wickerWeave = blockPaint('thatch', P.wickerTan, 2, 2, 2);
  const forgedIron = blockPaint('metal', P.ironDark, 2, 2, 2);
  const harborBrass = blockPaint('metal', P.brassTrim, 2, 2, 2);
  const harborGlow = P.harborGlow;

  // =========================================================================
  // 1. COASTAL GRANITE QUAY PLINTH (y = 0) & 1F ASHLAR WALLS
  // =========================================================================
  // Flush ground quay plinth (bufMinY === 0, 12.4375m x 9.50m)
  g.box(16, GRADE, 22, 214, GRADE, 173, quayStone, 'ashlar');
  // Raised chamfered stone quay coping edge along south apron
  g.box(16, GRADE, 171, 214, GRADE, 173, darkGranite, 'ashlar');
  g.box(WH_X0 + 3, GRADE, WH_Z0 + 3, WH_X1 - 3, GRADE, WH_Z1 - 3, floorStone, 'ashlar');

  // 1F Dressed Harbor Granite Ashlar Walls (y = 1 .. FLOOR2, 5-voxel thick masonry)
  g.box(WH_X0, 1, WH_Z0, WH_X1, FLOOR2, WH_Z0 + 4, wallGranite, 'ashlar'); // North
  g.box(WH_X0, 1, WH_Z1 - 4, WH_X1, FLOOR2, WH_Z1, wallGranite, 'ashlar'); // South
  g.box(WH_X0, 1, WH_Z0, WH_X0 + 4, FLOOR2, WH_Z1, wallGranite, 'ashlar'); // West
  g.box(WH_X1 - 4, 1, WH_Z0, WH_X1, FLOOR2, WH_Z1, wallGranite, 'ashlar'); // East

  // Molded coastal plinth water-table skirt (y = 1..9)
  g.box(WH_X0 - 1, 1, WH_Z0 - 1, WH_X1 + 1, 8, WH_Z0 + 1, darkGranite, 'ashlar');
  g.box(WH_X0 - 1, 1, WH_Z1 - 1, WH_X1 + 1, 8, WH_Z1 + 1, darkGranite, 'ashlar');
  g.box(WH_X0 - 1, 1, WH_Z0 - 1, WH_X0 + 1, 8, WH_Z1 + 1, darkGranite, 'ashlar');
  g.box(WH_X1 - 1, 1, WH_Z0 - 1, WH_X1 + 1, 8, WH_Z1 + 1, darkGranite, 'ashlar');

  // Alternating Granite Corner Quoins (rusticated long-and-short courses)
  for (let qy = 2; qy < FLOOR2 - 2; qy += 6) {
    const longCourse = ((qy - 2) / 6) % 2 === 0;
    const ext = longCourse ? 6 : 4;
    for (const [qx0, qx1] of [[WH_X0 - 2, WH_X0 + ext], [WH_X1 - ext, WH_X1 + 2]]) {
      for (const [qz0, qz1] of [[WH_Z0 - 2, WH_Z0 + 5], [WH_Z1 - 5, WH_Z1 + 2]]) {
        g.box(qx0, qy, qz0, qx1, Math.min(qy + 4, FLOOR2 - 2), qz1, quoinStone, 'ashlar');
      }
    }
  }

  // Moulded granite stringcourse belt at FLOOR2
  g.box(WH_X0 - 2, FLOOR2 - 2, WH_Z0 - 2, WH_X1 + 2, FLOOR2, WH_Z0 + 3, darkGranite, 'ashlar');
  g.box(WH_X0 - 2, FLOOR2 - 2, WH_Z1 - 3, WH_X1 + 2, FLOOR2, WH_Z1 + 2, darkGranite, 'ashlar');
  g.box(WH_X0 - 2, FLOOR2 - 2, WH_Z0 - 2, WH_X0 + 3, FLOOR2, WH_Z1 + 2, darkGranite, 'ashlar');
  g.box(WH_X1 - 3, FLOOR2 - 2, WH_Z0 - 2, WH_X1 + 2, FLOOR2, WH_Z1 + 2, darkGranite, 'ashlar');
  g.box(WH_X0 - 1, FLOOR2, WH_Z0 - 1, WH_X1 + 1, FLOOR2, WH_Z0 + 1, quoinStone, 'ashlar');
  g.box(WH_X0 - 1, FLOOR2, WH_Z1 - 1, WH_X1 + 1, FLOOR2, WH_Z1 + 1, quoinStone, 'ashlar');

  // =========================================================================
  // 2. 2F WEATHERED TUNG-OIL TEAK BOARD-AND-BATTEN STORAGE LOFT WALLS
  // =========================================================================
  g.box(WH_X0, FLOOR2 + 1, WH_Z0, WH_X1, EAVES, WH_Z0 + 4, teakWall, 'timber');
  g.box(WH_X0, FLOOR2 + 1, WH_Z1 - 4, WH_X1, EAVES, WH_Z1, teakWall, 'timber');
  g.box(WH_X0, FLOOR2 + 1, WH_Z0, WH_X0 + 4, EAVES, WH_Z1, teakWall, 'timber');
  g.box(WH_X1 - 4, FLOOR2 + 1, WH_Z0, WH_X1, EAVES, WH_Z1, teakWall, 'timber');

  // Vertical dark-teak board-and-batten timber framing & cross braces
  for (let bx = WH_X0; bx <= WH_X1 - 3; bx += 22) {
    g.box(bx, FLOOR2 + 1, WH_Z0 - 1, bx + 3, EAVES, WH_Z0 + 1, teakBeam, 'timber');
    g.box(bx, FLOOR2 + 1, WH_Z1 - 1, bx + 3, EAVES, WH_Z1 + 1, teakBeam, 'timber');
  }
  // Fine vertical batten ribs between major posts
  for (let bx = WH_X0 + 11; bx <= WH_X1 - 6; bx += 22) {
    g.box(bx, FLOOR2 + 2, WH_Z0 - 1, bx + 1, EAVES - 3, WH_Z0, teakBeam, 'timber');
    g.box(bx, FLOOR2 + 2, WH_Z1, bx + 1, EAVES - 3, WH_Z1 + 1, teakBeam, 'timber');
  }
  for (let bz = WH_Z0; bz <= WH_Z1 - 3; bz += 23) {
    g.box(WH_X0 - 1, FLOOR2 + 1, bz, WH_X0 + 1, EAVES, bz + 3, teakBeam, 'timber');
    g.box(WH_X1 - 1, FLOOR2 + 1, bz, WH_X1 + 1, EAVES, bz + 3, teakBeam, 'timber');
  }

  // Heavy moulded timber eaves plate & projecting rafter tail corbels (endgrain)
  g.box(WH_X0 - 2, EAVES - 3, WH_Z0 - 2, WH_X1 + 2, EAVES, WH_Z0 + 2, teakBeam, 'timber');
  g.box(WH_X0 - 2, EAVES - 3, WH_Z1 - 2, WH_X1 + 2, EAVES, WH_Z1 + 2, teakBeam, 'timber');
  g.box(WH_X0 - 2, EAVES - 3, WH_Z0 - 2, WH_X0 + 2, EAVES, WH_Z1 + 2, teakBeam, 'timber');
  g.box(WH_X1 - 2, EAVES - 3, WH_Z0 - 2, WH_X1 + 2, EAVES, WH_Z1 + 2, teakBeam, 'timber');
  for (let rx = WH_X0; rx <= WH_X1; rx += 12) {
    g.box(rx, EAVES - 3, WH_Z1 + 2, rx + 2, EAVES - 1, WH_Z1 + 5, teakEnd, 'endgrain');
    g.box(rx, EAVES - 3, WH_Z0 - 5, rx + 2, EAVES - 1, WH_Z0 - 2, teakEnd, 'endgrain');
  }

  // =========================================================================
  // 2B. ARCHITECTURAL RELIEF (wallFrame, steppedPier, archRing at 6.25cm)
  // =========================================================================
  const southStamp = wallFrame(g, 'front', WH_Z1);
  const northStamp = wallFrame(g, 'rear', WH_Z0);
  const westStamp = wallFrame(g, 'left', WH_X0);
  const eastStamp = wallFrame(g, 'right', WH_X1);

  // 1F Stepped Granite Piers flanking bays & corners (spring - base = 51 >= 14)
  for (const px of [WH_X0 + 5, 84, 146, WH_X1 - 5]) {
    steppedPier(southStamp, {
      center: px,
      base: 1,
      spring: FLOOR2 - 2,
      half: 3,
      stone: darkGranite,
      trim: quoinStone,
    });
  }
  for (const px of [WH_X0 + 5, 86, 144, WH_X1 - 5]) {
    steppedPier(northStamp, {
      center: px,
      base: 1,
      spring: FLOOR2 - 2,
      half: 3,
      stone: darkGranite,
      trim: quoinStone,
    });
  }
  for (const pz of [WH_Z0 + 5, MID_Z, WH_Z1 - 5]) {
    steppedPier(westStamp, {
      center: pz,
      base: 1,
      spring: FLOOR2 - 2,
      half: 3,
      stone: darkGranite,
      trim: quoinStone,
    });
    steppedPier(eastStamp, {
      center: pz,
      base: 1,
      spring: FLOOR2 - 2,
      half: 3,
      stone: darkGranite,
      trim: quoinStone,
    });
  }

  // 2F Stepped Teak Corner Pilasters (spring - base = 49 >= 14)
  for (const px of [WH_X0 + 4, WH_X1 - 4]) {
    steppedPier(southStamp, {
      center: px,
      base: FLOOR2 + 1,
      spring: EAVES - 2,
      half: 2,
      stone: teakBeam,
      trim: quoinStone,
    });
    steppedPier(northStamp, {
      center: px,
      base: FLOOR2 + 1,
      spring: EAVES - 2,
      half: 2,
      stone: teakBeam,
      trim: quoinStone,
    });
  }

  // Dressed Granite Relieving Arches crowning South Loading Portal & North Service Door
  archRing(southStamp, {
    center: MID,
    spring: 30,
    radius: 20,
    thickness: 3,
    depth: 3,
    stone: quoinStone,
    joint: darkGranite,
    key: 'ashlar',
  });
  archRing(northStamp, {
    center: MID,
    spring: 33,
    radius: 15,
    thickness: 3,
    depth: 3,
    stone: quoinStone,
    joint: darkGranite,
    key: 'ashlar',
  });
  // South 2F Timber-Framed Loft Relieving Arch centered under the cargo hoist beam
  archRing(southStamp, {
    center: MID,
    spring: FLOOR2 + 22,
    radius: 11,
    thickness: 2,
    depth: 2,
    stone: teakBeam,
    joint: harborBrass,
    key: 'timber',
  });

  // =========================================================================
  // 3. WIDE SOUTH DOCK LOADING PORTAL & NORTH SERVICE DOOR (ZERO GLASS)
  // =========================================================================
  const doorX0 = MID - Math.floor(DOOR_W / 2); // 94
  const doorX1 = MID + Math.floor(DOOR_W / 2); // 136

  // Heavy teak loading portal jambs, iron-strapped lintel & bolt bosses
  g.box(doorX0 - 5, 1, WH_Z1 - 4, doorX0 - 1, DOOR_H + 5, WH_Z1 + 3, teakBeam, 'timber');
  g.box(doorX1 + 1, 1, WH_Z1 - 4, doorX1 + 5, DOOR_H + 5, WH_Z1 + 3, teakBeam, 'timber');
  g.box(doorX0 - 6, DOOR_H + 1, WH_Z1 - 4, doorX1 + 6, DOOR_H + 6, WH_Z1 + 3, teakBeam, 'timber');
  g.box(doorX0 - 5, DOOR_H + 2, WH_Z1 + 3, doorX1 + 5, DOOR_H + 4, WH_Z1 + 4, forgedIron, 'metal');
  for (let bx = doorX0 - 3; bx <= doorX1 + 3; bx += 6) {
    g.box(bx, DOOR_H + 3, WH_Z1 + 4, bx + 1, DOOR_H + 3, WH_Z1 + 4, harborBrass, 'metal');
  }
  // Cleanly hollow full rectangular cart portal (unobstructed)
  g.clearBox(doorX0, 1, WH_Z1 - 6, doorX1, DOOR_H, WH_Z1 + 9);

  // North rear dock service door (2.06m wide x 2.625m high)
  g.box(MID - 20, 1, WH_Z0 - 2, MID - 17, 45, WH_Z0 + 4, teakBeam, 'timber');
  g.box(MID + 17, 1, WH_Z0 - 2, MID + 20, 45, WH_Z0 + 4, teakBeam, 'timber');
  g.box(MID - 20, 43, WH_Z0 - 2, MID + 20, 46, WH_Z0 + 4, teakBeam, 'timber');
  g.box(MID - 18, 44, WH_Z0 - 3, MID + 18, 45, WH_Z0 - 2, forgedIron, 'metal');
  g.clearBox(MID - 16, 1, WH_Z0 - 6, MID + 16, 42, WH_Z0 + 6);

  // Harbor Dock Entry Lanterns (warm nocturnal maritime glow with wrought-iron brackets)
  for (const lx of [doorX0 - 7, doorX1 + 7]) {
    g.box(lx, 28, WH_Z1 + 1, lx + 1, 36, WH_Z1 + 3, forgedIron, 'metal');
    g.box(lx - 1, 35, WH_Z1 + 2, lx + 2, 36, WH_Z1 + 6, forgedIron, 'metal');
    g.box(lx - 1, 30, WH_Z1 + 3, lx + 2, 34, WH_Z1 + 6, harborGlow, 'emissive');
    g.box(lx - 1, 29, WH_Z1 + 3, lx + 2, 29, WH_Z1 + 6, harborBrass, 'metal');
    g.box(lx - 1, 35, WH_Z1 + 3, lx + 2, 36, WH_Z1 + 6, forgedIron, 'metal');
  }

  // Quay Timber Mooring Bollards & Exterior Salt-Cured Fish Casks
  for (const bx of [34, 192]) {
    g.box(bx, 1, WH_Z1 + 14, bx + 5, 14, WH_Z1 + 19, teakBeam, 'timber');
    g.box(bx + 1, 15, WH_Z1 + 15, bx + 4, 16, WH_Z1 + 18, teakEnd, 'endgrain');
    g.box(bx, 9, WH_Z1 + 14, bx + 5, 11, WH_Z1 + 19, forgedIron, 'metal');
    g.box(bx, 4, WH_Z1 + 14, bx + 5, 5, WH_Z1 + 19, forgedIron, 'metal');
  }
  for (const [cx, cz] of [[50, WH_Z1 + 5], [60, WH_Z1 + 5], [164, WH_Z1 + 5], [174, WH_Z1 + 5]]) {
    g.box(cx, 1, cz, cx + 7, 13, cz + 7, caskTimber, 'timber');
    g.box(cx + 1, 13, cz + 1, cx + 6, 13, cz + 6, caskLid, 'endgrain');
    g.box(cx, 4, cz, cx + 7, 5, cz + 7, forgedIron, 'metal');
    g.box(cx, 10, cz, cx + 7, 11, cz + 7, forgedIron, 'metal');
  }

  // =========================================================================
  // 4. FLOOR 2 LOFT SLAB & CONTINUOUS WEST TEAK STAIRCASE (1F 0.0m -> 2F 3.375m)
  // =========================================================================
  g.box(WH_X0 + 2, FLOOR2 - 2, WH_Z0 + 2, WH_X1 - 2, FLOOR2, WH_Z1 - 2, teakFloor, 'timber');
  // Exposed 1F ceiling cross-joists supporting 2F loft slab
  for (let jz = WH_Z0 + 14; jz <= WH_Z1 - 14; jz += 16) {
    g.box(WH_X0 + 4, FLOOR2 - 5, jz, WH_X1 - 4, FLOOR2 - 3, jz + 2, teakBeam, 'timber');
  }
  // Generous stairwell cutout in FLOOR2 slab above West stair
  g.clearBox(ST_X0, FLOOR2 - 5, ST_Z_START - 51, ST_X1, FLOOR2 + 2, ST_Z_START + 5);

  // 54 continuous solid-riser teak steps: z = 131 (y=1) -> z = 78 (y=54)
  for (let s = 0; s < 54; s += 1) {
    const sy = GRADE + 1 + s;
    const sz = ST_Z_START - s;
    g.box(ST_X0, GRADE + 1, sz, ST_X1, sy, sz, teakBeam, 'timber');
    g.box(ST_X0, sy, sz, ST_X1, sy, sz, teakStep, 'timber');
  }
  // 2F stairwell guardrails solidly seated on uncut FLOOR2 slab (balusters + handrail)
  g.box(ST_X1 + 1, FLOOR2 + 1, ST_Z_START - 53, ST_X1 + 3, FLOOR2 + 3, ST_Z_START + 6, teakBeam, 'timber');
  g.box(ST_X1 + 1, FLOOR2 + 13, ST_Z_START - 53, ST_X1 + 3, FLOOR2 + 15, ST_Z_START + 6, teakBeam, 'timber');
  for (let bz = ST_Z_START - 53; bz <= ST_Z_START + 5; bz += 6) {
    g.box(ST_X1 + 1, FLOOR2 + 3, bz, ST_X1 + 2, FLOOR2 + 13, bz + 1, teakBeam, 'timber');
  }
  g.box(ST_X0 - 1, FLOOR2 + 1, ST_Z_START + 6, ST_X1 + 3, FLOOR2 + 3, ST_Z_START + 8, teakBeam, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + 13, ST_Z_START + 6, ST_X1 + 3, FLOOR2 + 15, ST_Z_START + 8, teakBeam, 'timber');
  for (let bx = ST_X0; bx <= ST_X1 + 2; bx += 6) {
    g.box(bx, FLOOR2 + 3, ST_Z_START + 6, bx + 1, FLOOR2 + 13, ST_Z_START + 7, teakBeam, 'timber');
  }

  // =========================================================================
  // 5. STEEP SLATE-GREY PITCHED ROOF, VENTILATED CUPOLA & GABLE HOIST BEAM
  // =========================================================================
  const roofHalfZ = Math.floor((WH_Z1 - WH_Z0) / 2) + 6; // 64
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const ry = EAVES + Math.floor(((roofHalfZ - dz) * (RIDGE - EAVES)) / roofHalfZ);
    const roofPaint = (dz % 5 === 0) ? slateTrim : slateCourse;
    g.box(WH_X0 - 5, ry, MID_Z - dz, WH_X1 + 5, ry + 3, MID_Z - dz, roofPaint, 'tile');
    g.box(WH_X0 - 5, ry, MID_Z + dz, WH_X1 + 5, ry + 3, MID_Z + dz, roofPaint, 'tile');
    // Dark-teak gable bargeboards framing West and East roof edges
    g.box(WH_X0 - 6, ry - 1, MID_Z - dz, WH_X0 - 5, ry + 2, MID_Z - dz, teakBeam, 'timber');
    g.box(WH_X0 - 6, ry - 1, MID_Z + dz, WH_X0 - 5, ry + 2, MID_Z + dz, teakBeam, 'timber');
    g.box(WH_X1 + 5, ry - 1, MID_Z - dz, WH_X1 + 6, ry + 2, MID_Z - dz, teakBeam, 'timber');
    g.box(WH_X1 + 5, ry - 1, MID_Z + dz, WH_X1 + 6, ry + 2, MID_Z + dz, teakBeam, 'timber');

    if (ry > EAVES + 1 && dz <= roofHalfZ - 6) {
      g.box(WH_X0, EAVES + 1, MID_Z - dz, WH_X0 + 4, ry, MID_Z - dz, teakWall, 'timber');
      g.box(WH_X0, EAVES + 1, MID_Z + dz, WH_X0 + 4, ry, MID_Z + dz, teakWall, 'timber');
      g.box(WH_X1 - 4, EAVES + 1, MID_Z - dz, WH_X1, ry, MID_Z - dz, teakWall, 'timber');
      g.box(WH_X1 - 4, EAVES + 1, MID_Z + dz, WH_X1, ry, MID_Z + dz, teakWall, 'timber');
    }
  }
  // Heavy stepped slate ridge cap
  g.box(WH_X0 - 6, RIDGE + 2, MID_Z - 2, WH_X1 + 6, RIDGE + 5, MID_Z + 2, slateTrim, 'tile');
  g.box(WH_X0 - 6, RIDGE + 5, MID_Z - 1, WH_X1 + 6, RIDGE + 6, MID_Z + 1, darkGranite, 'ashlar');

  // Ventilated Maritime Ridge Cupola (MID, MID_Z, y = RIDGE - 3 .. 166)
  g.box(MID - 8, RIDGE - 3, MID_Z - 8, MID + 8, RIDGE + 5, MID_Z + 8, teakBeam, 'timber');
  g.box(MID - 5, RIDGE + 6, MID_Z - 5, MID + 5, RIDGE + 12, MID_Z + 5, harborGlow, 'emissive');
  for (const [cx, cz] of [[MID - 7, MID_Z - 7], [MID + 6, MID_Z - 7], [MID - 7, MID_Z + 6], [MID + 6, MID_Z + 6]]) {
    g.box(cx, RIDGE + 6, cz, cx + 1, RIDGE + 14, cz + 1, teakBeam, 'timber');
  }
  // Louvered cupola cornice & stepped slate pyramid cap
  g.box(MID - 9, RIDGE + 13, MID_Z - 9, MID + 9, RIDGE + 16, MID_Z + 9, slateTrim, 'tile');
  g.box(MID - 6, RIDGE + 16, MID_Z - 6, MID + 6, RIDGE + 18, MID_Z + 6, slateCourse, 'tile');
  g.box(MID - 3, RIDGE + 18, MID_Z - 3, MID + 3, RIDGE + 19, MID_Z + 3, slateTrim, 'tile');
  g.box(MID, RIDGE + 19, MID_Z, MID, VANE_TOP, MID_Z, forgedIron, 'metal');
  g.box(MID - 1, RIDGE + 20, MID_Z - 1, MID + 1, RIDGE + 21, MID_Z + 1, harborBrass, 'metal');

  // Projecting South Gable Cargo Hoist Beam (solidly anchored into South 2F wall)
  g.box(MID - 3, EAVES + 3, WH_Z1 - 6, MID + 3, EAVES + 8, WH_Z1 + 18, teakBeam, 'timber');
  g.box(MID - 3, EAVES + 4, WH_Z1 + 18, MID + 3, EAVES + 7, WH_Z1 + 18, teakEnd, 'endgrain');
  g.box(MID - 4, EAVES + 3, WH_Z1 + 12, MID + 4, EAVES + 8, WH_Z1 + 14, forgedIron, 'metal');
  // Diagonal knee brace supporting hoist beam
  g.box(MID - 2, EAVES - 4, WH_Z1, MID + 2, EAVES + 2, WH_Z1 + 6, teakBeam, 'timber');
  g.box(MID - 2, EAVES - 1, WH_Z1 + 6, MID + 2, EAVES + 3, WH_Z1 + 10, teakBeam, 'timber');

  // =========================================================================
  // 6. 1F SALT-CURING BARRELS & TALLY DESK + 2F DRIED-FISH LOFT & CRATES
  // =========================================================================
  // 1F Harbor Clerk Tally Counter & Warm Desk Lantern
  g.box(64, 1, 48, 90, 13, 64, teakWall, 'timber');
  g.box(62, 14, 46, 92, 15, 66, teakBeam, 'timber');
  g.box(75, 16, 54, 79, 21, 58, harborGlow, 'emissive');
  g.box(75, 16, 54, 79, 16, 58, harborBrass, 'metal');
  g.box(75, 21, 54, 79, 22, 58, forgedIron, 'metal');

  // 1F East Salt-Curing Fish Casks & Wicker Baskets
  for (const [bx, bz] of [
    [154, 51], [166, 51], [178, 51],
    [154, 70], [166, 70], [178, 70],
    [166, 108], [178, 108],
  ]) {
    g.box(bx, 1, bz, bx + 8, 14, bz + 8, caskTimber, 'timber');
    g.box(bx + 1, 14, bz + 1, bx + 7, 14, bz + 7, caskLid, 'endgrain');
    g.box(bx, 5, bz, bx + 8, 6, bz + 8, forgedIron, 'metal');
    g.box(bx, 11, bz, bx + 8, 12, bz + 8, forgedIron, 'metal');
  }
  g.box(154, 1, 108, 162, 10, 120, wickerWeave, 'thatch');

  // 2F Dried-Fish Curing Racks, Counting-Office Desk & Cargo Storage Crates
  g.box(74, FLOOR2 + 1, 48, 128, FLOOR2 + 28, 51, teakBeam, 'timber');
  g.box(74, FLOOR2 + 1, 70, 128, FLOOR2 + 28, 73, teakBeam, 'timber');
  g.box(154, FLOOR2 + 1, 48, 189, FLOOR2 + 13, 67, teakFloor, 'timber');
  g.box(152, FLOOR2 + 13, 46, 191, FLOOR2 + 14, 69, teakBeam, 'timber');
  g.box(169, FLOOR2 + 15, 56, 173, FLOOR2 + 20, 60, harborGlow, 'emissive');
  g.box(169, FLOOR2 + 20, 56, 173, FLOOR2 + 21, 60, forgedIron, 'metal');
  // 2F Salted-Fish Cargo Storage Crates (bound to storage port)
  g.box(147, FLOOR2 + 1, 99, 189, FLOOR2 + 16, 125, caskTimber, 'timber');
  g.box(147, FLOOR2 + 9, 99, 189, FLOOR2 + 11, 125, forgedIron, 'metal');

  // =========================================================================
  // 7. TWO NAMED MOVABLE CHILD SUBMESHES (Solidly Anchored, Zero detached_cells)
  // =========================================================================
  // 7A. `gable_hoist_pulley`: Swinging Cargo Hoist Pulley & Suspended Fish Crate
  g.box(MID - 2, EAVES - 3, WH_Z1 + 12, MID + 2, EAVES + 2, WH_Z1 + 16, forgedIron, HOIST_PULLEY_KEY);
  g.box(MID - 1, EAVES - 2, WH_Z1 + 13, MID + 1, EAVES + 1, WH_Z1 + 15, harborBrass, HOIST_PULLEY_KEY);
  g.box(MID, EAVES - 14, WH_Z1 + 14, MID, EAVES - 4, WH_Z1 + 14, forgedIron, HOIST_PULLEY_KEY);
  g.box(MID - 5, EAVES - 22, WH_Z1 + 9, MID + 5, EAVES - 14, WH_Z1 + 19, wickerWeave, HOIST_PULLEY_KEY);
  g.box(MID - 5, EAVES - 19, WH_Z1 + 9, MID + 5, EAVES - 18, WH_Z1 + 19, forgedIron, HOIST_PULLEY_KEY);

  // 7B. `harbor_cupola_vane`: Rotating Maritime Weathervane on Ridge Cupola
  g.box(MID - 11, VANE_TOP - 3, MID_Z, MID + 11, VANE_TOP - 1, MID_Z, forgedIron, CUPOLA_VANE_KEY);
  g.box(MID + 6, VANE_TOP, MID_Z, MID + 11, VANE_TOP + 2, MID_Z, harborBrass, CUPOLA_VANE_KEY);
  g.box(MID - 11, VANE_TOP - 2, MID_Z, MID - 8, VANE_TOP + 1, MID_Z, harborBrass, CUPOLA_VANE_KEY);

  // =========================================================================
  // 8. COASTAL SHUTTERED WARM-AMBER WINDOWS (`glassPanes` outside portals)
  // =========================================================================
  const glassPanes = [];
  const warmHarborGlass = 0xe6c98e;

  function carveWindowZ(wx0, wx1, wy0, wy1, wzWall, faceSign) {
    const outZ = wzWall + faceSign * 2;
    // Molded teak surround & projecting stone/teak sill
    g.box(wx0 - 2, wy0 - 2, wzWall - 2, wx1 + 2, wy1 + 2, wzWall + 2, teakBeam, 'timber');
    g.box(wx0 - 3, wy0 - 3, Math.min(wzWall, outZ), wx1 + 3, wy0 - 2, Math.max(wzWall, outZ) + (faceSign > 0 ? 1 : 0), quoinStone, 'ashlar');
    // Flanking coastal shutters
    g.box(wx0 - 5, wy0 - 1, outZ, wx0 - 2, wy1 + 1, outZ, teakWall, 'timber');
    g.box(wx1 + 2, wy0 - 1, outZ, wx1 + 5, wy1 + 1, outZ, teakWall, 'timber');
    // Clean recessed window opening
    g.clearBox(wx0, wy0, wzWall - 3, wx1, wy1, wzWall + 3);
    // Fine teak mullions
    const mx = Math.floor((wx0 + wx1) * 0.5);
    const my = Math.floor((wy0 + wy1) * 0.5);
    g.box(mx, wy0, wzWall, mx, wy1, wzWall, teakBeam, 'timber');
    g.box(wx0, my, wzWall, wx1, my, wzWall, teakBeam, 'timber');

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
    const outX = wxWall + faceSign * 2;
    g.box(wxWall - 2, wy0 - 2, wz0 - 2, wxWall + 2, wy1 + 2, wz1 + 2, teakBeam, 'timber');
    g.box(Math.min(wxWall, outX), wy0 - 3, wz0 - 3, Math.max(wxWall, outX), wy0 - 2, wz1 + 3, quoinStone, 'ashlar');
    g.box(outX, wy0 - 1, wz0 - 5, outX, wy1 + 1, wz0 - 2, teakWall, 'timber');
    g.box(outX, wy0 - 1, wz1 + 2, outX, wy1 + 1, wz1 + 5, teakWall, 'timber');
    g.clearBox(wxWall - 3, wy0, wz0, wxWall + 3, wy1, wz1);
    const mz = Math.floor((wz0 + wz1) * 0.5);
    const my = Math.floor((wy0 + wy1) * 0.5);
    g.box(wxWall, wy0, mz, wxWall, wy1, mz, teakBeam, 'timber');
    g.box(wxWall, my, wz0, wxWall, my, wz1, teakBeam, 'timber');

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

  // 1F South flanking windows (clear of wide cart loading portal 94..136)
  carveWindowZ(48, 67, 19, 35, WH_Z1 - 2, 1);
  carveWindowZ(163, 182, 19, 35, WH_Z1 - 2, 1);
  // 2F South & North loft windows
  carveWindowZ(48, 67, FLOOR2 + 16, FLOOR2 + 32, WH_Z1 - 2, 1);
  carveWindowZ(163, 182, FLOOR2 + 16, FLOOR2 + 32, WH_Z1 - 2, 1);
  carveWindowZ(58, 77, FLOOR2 + 16, FLOOR2 + 32, WH_Z0 + 2, -1);
  carveWindowZ(153, 172, FLOOR2 + 16, FLOOR2 + 32, WH_Z0 + 2, -1);
  // 2F West & East gable windows
  carveWindowX(WH_X0 + 2, 80, 102, FLOOR2 + 16, FLOOR2 + 32, -1);
  carveWindowX(WH_X1 - 2, 80, 102, FLOOR2 + 16, FLOOR2 + 32, 1);

  // =========================================================================
  // 9. BRACKETED MARITIME SAILCLOTH AWNINGS & BANNERS (`clothParts`, pin: 'top')
  // =========================================================================
  // South 2F solid piers at x = 83 & x = 147 (clear of windows & hoist beam)
  for (const bx of [83, 147]) {
    g.box(bx - 5, FLOOR2 + 38, WH_Z1 + 5, bx + 5, FLOOR2 + 40, WH_Z1 + 5, forgedIron, 'metal');
    g.box(bx - 3, FLOOR2 + 38, WH_Z1, bx - 2, FLOOR2 + 40, WH_Z1 + 5, forgedIron, 'metal');
    g.box(bx + 2, FLOOR2 + 38, WH_Z1, bx + 3, FLOOR2 + 40, WH_Z1 + 5, forgedIron, 'metal');
  }
  // West & East 2F solid piers South of side windows (z = 125)
  g.box(WH_X0 - 5, FLOOR2 + 38, 118, WH_X0 - 5, FLOOR2 + 40, 132, forgedIron, 'metal');
  g.box(WH_X0 - 5, FLOOR2 + 38, 120, WH_X0, FLOOR2 + 40, 121, forgedIron, 'metal');
  g.box(WH_X0 - 5, FLOOR2 + 38, 129, WH_X0, FLOOR2 + 40, 130, forgedIron, 'metal');

  g.box(WH_X1 + 5, FLOOR2 + 38, 118, WH_X1 + 5, FLOOR2 + 40, 132, forgedIron, 'metal');
  g.box(WH_X1, FLOOR2 + 38, 120, WH_X1 + 5, FLOOR2 + 40, 121, forgedIron, 'metal');
  g.box(WH_X1, FLOOR2 + 38, 129, WH_X1 + 5, FLOOR2 + 40, 130, forgedIron, 'metal');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(83), toLocalY(FLOOR2 + 38), toLocalZ(WH_Z1 + 5)]),
      size: Object.freeze([0.75, 1.90]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.sailBlue,
      pin: 'top',
      amplitude: 0.14,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(147), toLocalY(FLOOR2 + 38), toLocalZ(WH_Z1 + 5)]),
      size: Object.freeze([0.75, 1.90]),
      rotation: Object.freeze([0, 0, 0]),
      tint: P.sailWhite,
      pin: 'top',
      amplitude: 0.14,
      phase: 1.1,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(WH_X0 - 5), toLocalY(FLOOR2 + 38), toLocalZ(125)]),
      size: Object.freeze([0.75, 1.90]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.sailBlue,
      pin: 'top',
      amplitude: 0.14,
      phase: 2.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(WH_X1 + 5), toLocalY(FLOOR2 + 38), toLocalZ(125)]),
      size: Object.freeze([0.75, 1.90]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: P.sailWhite,
      pin: 'top',
      amplitude: 0.14,
      phase: 2.9,
    }),
  ]);

  buildCtx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...buildCtx, lodLevel: buildCtx.lodLevel ?? buildCtx.lod ?? 0 };
  const handle = finish(assetId, g, effectiveCtx, {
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,3.4]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.5,11,9.5],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":5,"hz":3.8,"floorY":0,"ceiling":9.35}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
