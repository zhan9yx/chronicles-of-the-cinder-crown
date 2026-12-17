/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p3b_c6_guild_caravan_customs_hall.js
 * Phase 3B (Wave P3B24 Seat 1) Reworked Guild & Frontier Halls Module:
 * `c6_guild_caravan_customs_hall` - 行商税馆 / 商队关务验货厅
 * (Caravan Customs Hall).
 *
 * Phase 3B Repairs & Caravan Customs Hall Preservation:
 *  1. Complete fix for `levels_disconnected`:
 *       - Continuous 1.50m-wide 34-step solid-riser oak-and-stone staircase along the
 *         North-East interior bay ascending from Floor 1 Customs Tax Declaration Hall
 *         (0.00m) directly to Floor 2 Officer Ledger Chamber & Tariff Strongroom (3.40m),
 *         with generous stairwell cutout (>= 3.00m clear headroom) and solidly seated
 *         2F railings (`levels: [0, 3.4]`).
 *  2. True hollowed portals (`g.clearBox`, zero blocking glass):
 *       - South portico main customs portal (2.40m wide x 2.60m high), East drive-through
 *         caravan inspection arcade North & South wagon arches (2.40m wide x 3.00m high),
 *         interior hall-to-arcade service doorway (1.60m wide x 2.50m high), and North
 *         rear courtyard doorway (1.60m wide x 2.50m high), all cleanly carved with zero glass.
 *  3. Authentic Greyharbor South Caravan Customs Hall craft & nocturnal lantern glow:
 *       - Ashlar grey-limestone plinth flush at y = 0, stepped corner buttresses,
 *         warm limestone-plaster upper walls with dark oak half-timbering, East side-wing
 *         drive-through caravan weighbridge arcade with inlaid stone-and-iron scale deck,
 *         1F iron-barred customs tax declaration counter, West stone ledger hearth with
 *         continuous hollow smoke flue, 2F tariff archive shelves and iron-bound strongbox,
 *         steep slate-blue roof with brass-ochre ridge crest, navy-shuttered warm-amber
 *         windows, and warm nocturnal customs inspection lanterns.
 *  4. Two real named movable child submeshes bound in `handle.object3D`, `kineticParts`,
 *     and `atomicSpec`:
 *       - `customs_balance_beam`: overhead forged-brass caravan weighbridge balance beam
 *         suspended beneath the East inspection arcade lintel.
 *       - `customs_gate_barrier`: counterweighted oak-and-iron customs toll barrier arm
 *         pivoted on the South-East arcade stone gatepost.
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

export const entryId = 'c6_guild_caravan_customs_hall';

const VS = 0.10; // 100mm civic ashlar-and-timber customs craft
const GRID_W = 160; // 16.00m width (main hall + east drive-through inspection arcade)
const GRID_H = 112; // 11.20m height
const GRID_D = 124; // 12.40m depth

const GRADE = 0; // 0.00m Floor 1 Customs Declaration Hall & Weighbridge Arcade
const FLOOR2 = 34; // 3.40m Floor 2 Officer Ledger Chamber & Tariff Strongroom
const EAVES = 66; // 6.60m Timber Eaves Plate
const RIDGE = 94; // 9.40m Steep Slate-Blue Roof Ridge
const CHIM_TOP = 106; // 10.60m West Ledger Hearth Chimney Crown

const MID = 80; // Grid X centerline (8.00m)
const MID_Z = 62; // Grid Z centerline (6.20m)

// Main Customs Hall Footprint (9.20m wide x 7.60m deep)
const HALL_X0 = 16;
const HALL_X1 = 108;
const HALL_Z0 = 20;
const HALL_Z1 = 96;
const HALL_MID = 62; // Main hall X centerline

// East Drive-Through Caravan Inspection Arcade (3.60m wide wing attached at x = 108..144)
const ARC_X0 = 108;
const ARC_X1 = 144;
const ARC_MID = 126;
const ARC_OPEN_X0 = 114;
const ARC_OPEN_X1 = 138; // 2.40m clear wagon drive-through width
const ARC_OPEN_H = 30; // 3.00m clear wagon drive-through height

// South Main Customs Portal (2.40m wide x 2.60m high)
const DOOR_W = 24;
const DOOR_H = 26;

// North-East Interior Oak Staircase (1F 0.0m -> 2F 3.4m), 34 steps South -> North
const ST_X0 = 90;
const ST_X1 = 104;
const ST_Z_START = 67; // z = 67 (y=1) -> z = 34 (y=34)

// West Stone Ledger Hearth & Continuous Hollow Chimney Flue
const CHIM_X0 = 14;
const CHIM_X1 = 26;
const CHIM_Z0 = 46;
const CHIM_Z1 = 60;
const FLUE_X0 = 18;
const FLUE_X1 = 22;
const FLUE_Z0 = 51;
const FLUE_Z1 = 55;

// Movable child submesh keys
const BALANCE_BEAM_KEY = 'customs_balance_beam';
const GATE_BARRIER_KEY = 'customs_gate_barrier';

function toLocalX(gx) {
  return +((gx - MID) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - MID_Z) * VS).toFixed(4);
}

const LEDGER_HEARTH_SPEC = Object.freeze({
  id: 'customs_hall_ledger_hearth',
  roomId: 'customs_tax_declaration_hall_1f',
  kind: 'customs_office_stone_hearth',
  firebox: Object.freeze({
    x: toLocalX(22),
    y: toLocalY(4),
    z: toLocalZ(53),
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
    z: toLocalZ(53),
  }),
});

export const spec = Object.freeze({
  id: entryId,
  name: '行商税馆',
  nameEn: 'Caravan Customs Hall',
  buildingRole: 'customs_tax_hall',
  polityId: 'kingdom_greyharbor_south',
  throughPassageWing: true,
  isW01: true,
  isHouse: true,
  stories: 2,
  plan: Object.freeze([HALL_X0, ARC_X1, HALL_Z0, HALL_Z1]),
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
  style: 'greyharbor_south_caravan_customs_hall',
  a: HALL_X0,
  b: ARC_X1,
  c: HALL_Z0,
  d: HALL_Z1,
  mid: HALL_MID,
  grade: GRADE,
  plate: EAVES,
  faces: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'ashlar_portico_with_bronze_balance_pediment_medallion',
        'east_drive_through_caravan_arcade_and_counterweighted_toll_barrier',
        'forged_iron_barred_customs_teller_windows_and_inspection_lanterns',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'north_arcade_wagon_exit_arch_and_courtyard_service_doorway',
        'navy_shuttered_tariff_archive_windows',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'west_stone_ledger_hearth_and_continuous_hollow_chimney',
        'steep_slate_gable_and_ashlar_buttresses',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'open_colonnade_weighbridge_inspection_arcade',
        'lean_to_slate_roof_and_customs_heraldic_banners',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  assetId: entryId,
  interiorMode: 'procedural',
  interiorRoomType: 'caravan_customs_hall',
  walkable: true,
  stories: 2,
  floors: Object.freeze([0, 3.4]),
  storyHeightsMeters: Object.freeze([3.4, 3.2]),
  facilities: Object.freeze({
    hearths: Object.freeze([LEDGER_HEARTH_SPEC]),
  }),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  doorBaseY: GRADE,
  door: Object.freeze({
    cellX: HALL_MID,
    cellY: GRADE + 1,
    cellZ: HALL_Z1,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  plan: Object.freeze({
    a: HALL_X0,
    b: ARC_X1,
    c: HALL_Z0,
    d: HALL_Z1,
    mid: HALL_MID,
    grade: GRADE,
    plate: EAVES,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'customs_tax_declaration_hall_1f',
      name: '一层商队关务申报厅与地磅验货拱廊',
      floor: 1,
      floorYMeters: 0,
      boundsVoxels: Object.freeze({ x0: HALL_X0 + 3, x1: ARC_X1 - 4, y0: 1, y1: FLOOR2 - 1, z0: HALL_Z0 + 3, z1: HALL_Z1 - 3 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'customs_officer_ledger_chamber_2f',
      name: '二层税吏账房与封存税银档案室',
      floor: 2,
      floorYMeters: 3.4,
      boundsVoxels: Object.freeze({ x0: HALL_X0 + 3, x1: HALL_X1 - 3, y0: FLOOR2 + 1, y1: EAVES - 1, z0: HALL_Z0 + 3, z1: HALL_Z1 - 3 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'northeast_customs_hall_oak_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: ST_X0, x1: ST_X1, y0: GRADE + 1, y1: FLOOR2, z0: ST_Z_START - 33, z1: ST_Z_START }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'customs_hall_south_portal',
      face: 'south',
      floor: 1,
      clearWidthMeters: +(DOOR_W * VS).toFixed(4),
      clearHeightMeters: +(DOOR_H * VS).toFixed(4),
      boundsVoxels: Object.freeze({ x0: HALL_MID - 12, x1: HALL_MID + 12, y0: 1, y1: DOOR_H, z0: HALL_Z1 - 3, z1: HALL_Z1 + 3 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'customs_hall_ledger_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: CHIM_X0 + 3, x1: CHIM_X1 + 2, y0: 1, y1: 13, z0: CHIM_Z0 + 2, z1: CHIM_Z1 - 2 }),
      boundsVoxels: Object.freeze({ x0: FLUE_X0, x1: FLUE_X1, y0: 8, y1: CHIM_TOP + 1, z0: FLUE_Z0, z1: FLUE_Z1 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: BALANCE_BEAM_KEY,
    kind: 'customs_balance_beam',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(ARC_MID), toLocalY(28), toLocalZ(58)]),
    amplitude: 0.08,
    periodSec: 5.2,
    phase: 0.0,
  }),
  Object.freeze({
    node: GATE_BARRIER_KEY,
    kind: 'customs_gate_barrier',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(ARC_OPEN_X1 + 2), toLocalY(12), toLocalZ(HALL_Z1 + 5)]),
    amplitude: 0.14,
    periodSec: 6.4,
    phase: 0.85,
  }),
]);

export const furnishingMeta = Object.freeze({
  buildingRole: 'customs_tax_hall',
  storageProfile: Object.freeze({
    kind: 'customs_tariff_strongbox',
    slots: 24,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'socket_customs_hall_south_portal',
      role: 'entrance',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(HALL_MID), y: 0, z: toLocalZ(HALL_Z1 + 14) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(HALL_MID), y: 0, z: toLocalZ(HALL_Z1 + 4) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(HALL_MID), y: 0, z: toLocalZ(HALL_Z1 - 6) }) }),
    }),
    Object.freeze({
      id: 'socket_customs_declaration_counter',
      role: 'counter',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: 0, z: toLocalZ(54) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: 0, z: toLocalZ(48) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: 0, z: toLocalZ(56) }) }),
    }),
    Object.freeze({
      id: 'socket_caravan_weighbridge_station',
      role: 'station',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(ARC_MID), y: 0, z: toLocalZ(66) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(ARC_MID), y: 0, z: toLocalZ(58) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(ARC_MID), y: 0, z: toLocalZ(72) }) }),
    }),
    Object.freeze({
      id: 'socket_tariff_strongbox_storage',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(36), y: 3.4, z: toLocalZ(42) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(36), y: 3.4, z: toLocalZ(36) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(36), y: 3.4, z: toLocalZ(44) }) }),
    }),
    Object.freeze({
      id: 'socket_customs_balance_beam',
      role: 'control',
      part: BALANCE_BEAM_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(ARC_MID), y: 0, z: toLocalZ(64) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(ARC_MID), y: 0, z: toLocalZ(58) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(ARC_MID), y: 0, z: toLocalZ(68) }) }),
    }),
    Object.freeze({
      id: 'socket_customs_gate_barrier',
      role: 'control',
      part: GATE_BARRIER_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(ARC_OPEN_X1 + 2), y: 0, z: toLocalZ(HALL_Z1 + 11) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(ARC_OPEN_X1 + 2), y: 0, z: toLocalZ(HALL_Z1 + 7) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(ARC_OPEN_X1 + 2), y: 0, z: toLocalZ(HALL_Z1 + 13) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_customs_hall_south',
      kind: 'door',
      socket: 'socket_customs_hall_south_portal',
      at: Object.freeze([toLocalX(HALL_MID), 0, toLocalZ(HALL_Z1)]),
    }),
    Object.freeze({
      id: 'counter_customs_declaration',
      kind: 'counter',
      socket: 'socket_customs_declaration_counter',
      at: Object.freeze([toLocalX(46), 1.1, toLocalZ(46)]),
    }),
    Object.freeze({
      id: 'station_caravan_weighbridge',
      kind: 'station',
      domain: 'trading',
      socket: 'socket_caravan_weighbridge_station',
      at: Object.freeze([toLocalX(ARC_MID), 0.2, toLocalZ(58)]),
    }),
    Object.freeze({
      id: 'storage_tariff_strongbox',
      kind: 'storage',
      slots: 24,
      accepts: Object.freeze(['coin', 'document', 'trade_good', 'key']),
      socket: 'socket_tariff_strongbox_storage',
      at: Object.freeze([toLocalX(36), 3.9, toLocalZ(33)]),
    }),
    Object.freeze({
      id: 'control_customs_balance_beam',
      kind: 'control',
      node: BALANCE_BEAM_KEY,
      socket: 'socket_customs_balance_beam',
      at: Object.freeze([toLocalX(ARC_MID), 2.5, toLocalZ(58)]),
    }),
    Object.freeze({
      id: 'control_customs_gate_barrier',
      kind: 'control',
      node: GATE_BARRIER_KEY,
      socket: 'socket_customs_gate_barrier',
      at: Object.freeze([toLocalX(ARC_OPEN_X1 + 2), 1.2, toLocalZ(HALL_Z1 + 5)]),
    }),
  ]),
});

const PALETTE = Object.freeze({
  // Greyharbor South ashlar stone plinth & quoins
  foundationDark: 0x3e454d,
  foundationMid: 0x505861,
  quoinStone: 0x7e8891,
  thresholdStone: 0x656e78,
  cobbleDark: 0x454d55,
  cobbleLight: 0x6c757e,

  // Warm frontier limestone-plaster masonry & heavy oak timbers
  wallPrimary: 0xdcd7c9,
  wallSecondary: 0xc2bba9,
  timberDark: 0x523e2d,
  timberMid: 0x6b513b,
  plankLight: 0x8d6c4e,
  floorTileA: 0xb0a38e,
  floorTileB: 0x877b68,

  // Steep slate-blue roof, navy shutters & brass-ochre ridge crest
  roofMain: 0x404e59,
  roofAlt: 0x516270,
  roofRidge: 0x998052,
  shutterNavy: 0x325266,

  // Forged iron grates, bronze balance scales, brass trim & warm hearth/lantern glow
  ironDark: 0x2b3138,
  ironPlate: 0x47525e,
  brassGold: 0xe0b24c,
  bronzeMid: 0xa67c32,
  hearthBrick: 0x6c4338,
  emberGlow: 0xff9b38,
  lanternGlow: 0xffd578,
  parchment: 0xe8dcc2,
  waxSealRed: 0x9c2e28,
  crateOak: 0x7a5c3c,
  burlapSack: 0xb39b74,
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

function buildCustomsWindow(g, face, wallPos, centerU, yBot, halfW, height, panes, barred = false) {
  const yTop = yBot + height;
  if (face === 'south' || face === 'north') {
    const zIn = face === 'south' ? wallPos - 2 : wallPos;
    const zOut = face === 'south' ? wallPos : wallPos + 2;
    const zTrim = face === 'south' ? wallPos + 1 : wallPos - 1;
    g.clearBox(centerU - halfW + 1, yBot + 1, zIn, centerU + halfW - 1, yTop - 1, zOut);
    g.box(centerU - halfW - 1, yBot - 1, zIn, centerU + halfW + 1, yBot, zTrim, PALETTE.quoinStone, 'stone');
    g.box(centerU - halfW - 1, yTop, zIn, centerU + halfW + 1, yTop + 1, zTrim, PALETTE.timberDark, 'timber');
    g.box(centerU - halfW, yBot, zIn, centerU - halfW, yTop, zOut, PALETTE.timberDark, 'timber');
    g.box(centerU + halfW, yBot, zIn, centerU + halfW, yTop, zOut, PALETTE.timberDark, 'timber');
    if (barred) {
      for (let bx = centerU - halfW + 2; bx <= centerU + halfW - 2; bx += 2) {
        g.box(bx, yBot + 1, zOut, bx, yTop - 1, zOut, PALETTE.ironDark, 'metal');
      }
      const midY = Math.floor((yBot + yTop) / 2);
      g.box(centerU - halfW + 1, midY, zOut, centerU + halfW - 1, midY, zOut, PALETTE.ironDark, 'metal');
    } else {
      g.box(centerU - halfW - 3, yBot + 1, zTrim, centerU - halfW - 1, yTop - 1, zTrim, PALETTE.shutterNavy, 'timber');
      g.box(centerU + halfW + 1, yBot + 1, zTrim, centerU + halfW + 3, yTop - 1, zTrim, PALETTE.shutterNavy, 'timber');
      g.box(centerU, yBot + 1, zOut, centerU, yTop - 1, zOut, PALETTE.timberDark, 'timber');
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
    g.box(xIn, yBot - 1, centerU - halfW - 1, xTrim, yBot, centerU + halfW + 1, PALETTE.quoinStone, 'stone');
    g.box(xIn, yTop, centerU - halfW - 1, xTrim, yTop + 1, centerU + halfW + 1, PALETTE.timberDark, 'timber');
    g.box(xIn, yBot, centerU - halfW, xOut, yTop, centerU - halfW, PALETTE.timberDark, 'timber');
    g.box(xIn, yBot, centerU + halfW, xOut, yTop, centerU + halfW, PALETTE.timberDark, 'timber');
    g.box(xTrim, yBot + 1, centerU - halfW - 3, xTrim, yTop - 1, centerU - halfW - 1, PALETTE.shutterNavy, 'timber');
    g.box(xTrim, yBot + 1, centerU + halfW + 1, xTrim, yTop - 1, centerU + halfW + 3, PALETTE.shutterNavy, 'timber');
    g.box(xOut, yBot + 1, centerU, xOut, yTop - 1, centerU, PALETTE.timberDark, 'timber');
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

  // 1. Ground-flush ashlar stone plinth & cobble apron (y = 0)
  g.box(HALL_X0 - 4, 0, HALL_Z0 - 4, ARC_X1 + 4, 0, HALL_Z1 + 14, PALETTE.foundationDark, 'stone');
  g.box(HALL_X0 + 3, 0, HALL_Z0 + 3, HALL_X1 - 3, 0, HALL_Z1 - 3, PALETTE.floorTileA, 'stone');
  for (let fx = HALL_X0 + 4; fx <= HALL_X1 - 4; fx += 8) {
    for (let fz = HALL_Z0 + 4; fz <= HALL_Z1 - 4; fz += 8) {
      if (((fx + fz) >> 3) % 2 === 0) {
        g.box(fx, 0, fz, Math.min(fx + 5, HALL_X1 - 4), 0, Math.min(fz + 5, HALL_Z1 - 4), PALETTE.floorTileB, 'stone');
      }
    }
  }
  // East Caravan Arcade cobbled wagon lane & inlaid weighbridge scale deck (y = 0)
  g.box(ARC_X0 + 1, 0, HALL_Z0 - 4, ARC_X1 - 1, 0, HALL_Z1 + 14, PALETTE.cobbleDark, 'stone');
  g.box(ARC_OPEN_X0 + 3, 0, HALL_Z0 - 2, ARC_OPEN_X0 + 6, 0, HALL_Z1 + 12, PALETTE.cobbleLight, 'stone');
  g.box(ARC_OPEN_X1 - 6, 0, HALL_Z0 - 2, ARC_OPEN_X1 - 3, 0, HALL_Z1 + 12, PALETTE.cobbleLight, 'stone');
  g.box(ARC_OPEN_X0 + 2, 0, 44, ARC_OPEN_X1 - 2, 0, 72, PALETTE.ironPlate, 'metal');
  g.box(ARC_OPEN_X0 + 4, 0, 46, ARC_OPEN_X1 - 4, 0, 70, PALETTE.plankLight, 'timber');
  g.box(ARC_MID - 1, 0, 46, ARC_MID + 1, 0, 70, PALETTE.ironDark, 'metal');
  g.box(ARC_OPEN_X0 + 4, 0, 57, ARC_OPEN_X1 - 4, 0, 59, PALETTE.ironDark, 'metal');

  // 2. Main Customs Hall Perimeter Walls (1F ashlar stone y = 1..33, 2F warm plaster y = 34..66)
  g.box(HALL_X0, 1, HALL_Z0, HALL_X0 + 2, FLOOR2 - 1, HALL_Z1, PALETTE.foundationMid, 'stone');
  g.box(HALL_X0, FLOOR2, HALL_Z0, HALL_X0 + 2, EAVES, HALL_Z1, PALETTE.wallPrimary, 'plaster');
  g.box(HALL_X1 - 2, 1, HALL_Z0, HALL_X1, FLOOR2 - 1, HALL_Z1, PALETTE.foundationMid, 'stone');
  g.box(HALL_X1 - 2, FLOOR2, HALL_Z0, HALL_X1, EAVES, HALL_Z1, PALETTE.wallPrimary, 'plaster');
  g.box(HALL_X0, 1, HALL_Z0, HALL_X1, FLOOR2 - 1, HALL_Z0 + 2, PALETTE.foundationMid, 'stone');
  g.box(HALL_X0, FLOOR2, HALL_Z0, HALL_X1, EAVES, HALL_Z0 + 2, PALETTE.wallPrimary, 'plaster');
  g.box(HALL_X0, 1, HALL_Z1 - 2, HALL_X1, FLOOR2 - 1, HALL_Z1, PALETTE.foundationMid, 'stone');
  g.box(HALL_X0, FLOOR2, HALL_Z1 - 2, HALL_X1, EAVES, HALL_Z1, PALETTE.wallPrimary, 'plaster');

  // Heavy ashlar base skirt & stepped corner buttresses
  g.box(HALL_X0 - 1, 1, HALL_Z0 - 1, HALL_X1 + 1, 8, HALL_Z0, PALETTE.foundationDark, 'stone');
  g.box(HALL_X0 - 1, 1, HALL_Z1, HALL_X1 + 1, 8, HALL_Z1 + 1, PALETTE.foundationDark, 'stone');
  g.box(HALL_X0 - 1, 1, HALL_Z0 - 1, HALL_X0, 8, HALL_Z1 + 1, PALETTE.foundationDark, 'stone');
  const buttressCorners = [
    [HALL_X0 - 2, HALL_Z0 - 2],
    [HALL_X0 - 2, HALL_Z1],
    [HALL_X1 - 1, HALL_Z0 - 2],
    [HALL_X1 - 1, HALL_Z1],
  ];
  for (const [bx, bz] of buttressCorners) {
    g.box(bx, 1, bz, bx + 3, 20, bz + 2, PALETTE.quoinStone, 'stone');
    g.box(bx, 1, bz, bx + 3, 10, bz + 2, PALETTE.foundationDark, 'stone');
  }

  // Timber stringcourse belt at FLOOR2 & EAVES plate plus vertical half-timber posts
  g.box(HALL_X0 - 1, FLOOR2 - 1, HALL_Z0 - 1, HALL_X1 + 1, FLOOR2 + 1, HALL_Z0, PALETTE.timberDark, 'timber');
  g.box(HALL_X0 - 1, FLOOR2 - 1, HALL_Z1, HALL_X1 + 1, FLOOR2 + 1, HALL_Z1 + 1, PALETTE.timberDark, 'timber');
  g.box(HALL_X0 - 1, FLOOR2 - 1, HALL_Z0 - 1, HALL_X0, FLOOR2 + 1, HALL_Z1 + 1, PALETTE.timberDark, 'timber');
  g.box(HALL_X0 - 1, EAVES - 1, HALL_Z0 - 1, HALL_X1 + 1, EAVES + 1, HALL_Z0, PALETTE.timberDark, 'timber');
  g.box(HALL_X0 - 1, EAVES - 1, HALL_Z1, HALL_X1 + 1, EAVES + 1, HALL_Z1 + 1, PALETTE.timberDark, 'timber');
  g.box(HALL_X0 - 1, EAVES - 1, HALL_Z0 - 1, HALL_X0, EAVES + 1, HALL_Z1 + 1, PALETTE.timberDark, 'timber');

  for (const px of [HALL_X0 + 1, 34, 50, 74, 90, HALL_X1 - 1]) {
    g.box(px, FLOOR2 + 1, HALL_Z1, px + 1, EAVES - 1, HALL_Z1 + 1, PALETTE.timberDark, 'timber');
    g.box(px, FLOOR2 + 1, HALL_Z0 - 1, px + 1, EAVES - 1, HALL_Z0, PALETTE.timberDark, 'timber');
  }
  for (const pz of [HALL_Z0 + 1, 38, 58, 78, HALL_Z1 - 1]) {
    g.box(HALL_X0 - 1, FLOOR2 + 1, pz, HALL_X0, EAVES - 1, pz + 1, PALETTE.timberDark, 'timber');
  }

  // 3. East Drive-Through Caravan Inspection Arcade (x = ARC_X0..ARC_X1, z = HALL_Z0..HALL_Z1)
  const arcadePierZs = [HALL_Z0, 38, 56, 74, HALL_Z1 - 4];
  for (const pz of arcadePierZs) {
    g.box(ARC_X1 - 4, 1, pz, ARC_X1, FLOOR2 + 2, pz + 4, PALETTE.foundationMid, 'stone');
    g.box(ARC_X1 - 5, 1, pz - 1, ARC_X1 + 1, 8, pz + 5, PALETTE.foundationDark, 'stone');
    g.box(ARC_X1 - 4, FLOOR2 - 2, pz, ARC_X1, FLOOR2 + 2, pz + 4, PALETTE.quoinStone, 'stone');
  }
  g.box(ARC_X1 - 3, 1, HALL_Z0 + 4, ARC_X1 - 1, 7, HALL_Z1 - 4, PALETTE.foundationMid, 'stone');
  g.box(ARC_X1 - 4, 8, HALL_Z0 + 4, ARC_X1, 9, HALL_Z1 - 4, PALETTE.quoinStone, 'stone');
  g.box(ARC_X0, ARC_OPEN_H + 1, HALL_Z0, ARC_X1, FLOOR2 + 2, HALL_Z0 + 3, PALETTE.quoinStone, 'stone');
  g.box(ARC_X0, ARC_OPEN_H + 1, HALL_Z1 - 3, ARC_X1, FLOOR2 + 2, HALL_Z1, PALETTE.quoinStone, 'stone');
  g.box(ARC_X1 - 4, ARC_OPEN_H + 1, HALL_Z0, ARC_X1, FLOOR2 + 2, HALL_Z1, PALETTE.timberDark, 'timber');
  for (const az of [HALL_Z0, HALL_Z1 - 3]) {
    g.box(ARC_X0, 1, az, ARC_OPEN_X0 - 1, ARC_OPEN_H + 1, az + 3, PALETTE.foundationMid, 'stone');
    g.box(ARC_OPEN_X1 + 1, 1, az, ARC_X1, ARC_OPEN_H + 1, az + 3, PALETTE.foundationMid, 'stone');
    g.box(ARC_OPEN_X0, ARC_OPEN_H - 3, az, ARC_OPEN_X0 + 2, ARC_OPEN_H, az + 3, PALETTE.quoinStone, 'stone');
    g.box(ARC_OPEN_X1 - 2, ARC_OPEN_H - 3, az, ARC_OPEN_X1, ARC_OPEN_H, az + 3, PALETTE.quoinStone, 'stone');
    g.box(ARC_MID - 2, ARC_OPEN_H + 1, az - 1, ARC_MID + 2, ARC_OPEN_H + 4, az + 4, PALETTE.quoinStone, 'stone');
  }
  g.box(ARC_X0, FLOOR2 - 1, HALL_Z0, ARC_X1, FLOOR2, HALL_Z1, PALETTE.timberMid, 'timber');
  for (let rx = ARC_X0; rx <= ARC_X1 + 3; rx++) {
    const t = (rx - ARC_X0) / (ARC_X1 + 3 - ARC_X0);
    const ry = Math.round(FLOOR2 + 2 + (1 - t) * 18);
    g.box(rx, FLOOR2 + 1, HALL_Z0, rx, ry - 1, HALL_Z0 + 2, PALETTE.wallSecondary, 'plaster');
    g.box(rx, FLOOR2 + 1, HALL_Z1 - 2, rx, ry - 1, HALL_Z1, PALETTE.wallSecondary, 'plaster');
    g.box(rx, ry, HALL_Z0 - 2, rx, ry + 1, HALL_Z1 + 2, (rx % 3 === 0) ? PALETTE.roofAlt : PALETTE.roofMain, 'slate');
  }

  // Overhead timber support beam inside arcade & named movable submesh #1: `customs_balance_beam`
  g.box(ARC_X0, 29, 57, ARC_X1 - 2, 31, 59, PALETTE.timberDark, 'timber');
  g.box(ARC_MID - 1, 24, 57, ARC_MID, 29, 59, PALETTE.ironDark, BALANCE_BEAM_KEY);
  g.box(ARC_MID - 2, 24, 56, ARC_MID + 1, 26, 60, PALETTE.brassGold, BALANCE_BEAM_KEY);
  g.box(ARC_MID - 8, 25, 57, ARC_MID + 8, 26, 59, PALETTE.brassGold, BALANCE_BEAM_KEY);
  g.box(ARC_MID - 7, 20, 58, ARC_MID - 7, 24, 58, PALETTE.ironDark, BALANCE_BEAM_KEY);
  g.box(ARC_MID + 7, 20, 58, ARC_MID + 7, 24, 58, PALETTE.ironDark, BALANCE_BEAM_KEY);
  g.box(ARC_MID - 9, 19, 56, ARC_MID - 5, 20, 60, PALETTE.bronzeMid, BALANCE_BEAM_KEY);
  g.box(ARC_MID + 5, 19, 56, ARC_MID + 9, 20, 60, PALETTE.bronzeMid, BALANCE_BEAM_KEY);

  // South-East stone toll gatepost supporting named movable submesh #2: `customs_gate_barrier`
  g.box(ARC_OPEN_X1 + 1, 1, HALL_Z1 + 3, ARC_OPEN_X1 + 5, 16, HALL_Z1 + 7, PALETTE.foundationMid, 'stone');
  g.box(ARC_OPEN_X1, 16, HALL_Z1 + 2, ARC_OPEN_X1 + 6, 17, HALL_Z1 + 8, PALETTE.quoinStone, 'stone');
  buildLantern(g, ARC_OPEN_X1 + 3, 18, HALL_Z1 + 5);
  g.box(ARC_OPEN_X0 - 4, 1, HALL_Z1 + 3, ARC_OPEN_X0 - 1, 13, HALL_Z1 + 7, PALETTE.foundationMid, 'stone');
  g.box(ARC_OPEN_X0 - 3, 14, HALL_Z1 + 4, ARC_OPEN_X0 - 2, 15, HALL_Z1 + 6, PALETTE.ironDark, 'metal');
  g.box(ARC_OPEN_X1 + 1, 11, HALL_Z1 + 4, ARC_OPEN_X1 + 6, 14, HALL_Z1 + 6, PALETTE.ironDark, GATE_BARRIER_KEY);
  g.box(ARC_OPEN_X1 + 6, 11, HALL_Z1 + 4, ARC_OPEN_X1 + 9, 14, HALL_Z1 + 6, PALETTE.ironPlate, GATE_BARRIER_KEY);
  for (let b = 0; b < 14; b++) {
    const bx = ARC_OPEN_X1 - b;
    const by = 13 + b;
    const col = (b % 4 < 2) ? PALETTE.timberMid : PALETTE.brassGold;
    g.box(bx, by, HALL_Z1 + 4, bx + 1, by + 1, HALL_Z1 + 5, col, GATE_BARRIER_KEY);
  }

  // 4. Floor 2 Oak Plank Slab (y = FLOOR2 - 1 .. FLOOR2)
  g.box(HALL_X0 + 2, FLOOR2 - 1, HALL_Z0 + 2, HALL_X1 - 2, FLOOR2, HALL_Z1 - 2, PALETTE.plankLight, 'timber');
  for (let jz = HALL_Z0 + 12; jz <= HALL_Z1 - 12; jz += 14) {
    g.box(HALL_X0 + 3, FLOOR2 - 3, jz, HALL_X1 - 3, FLOOR2 - 2, jz + 1, PALETTE.timberDark, 'timber');
  }

  // 5. True Hollowed Portals (g.clearBox, ZERO blocking glass)
  // 5a. South Main Customs Portal (2.40m wide x 2.60m high)
  g.clearBox(HALL_MID - 12, 1, HALL_Z1 - 4, HALL_MID + 12, DOOR_H, HALL_Z1 + 2);
  g.box(HALL_MID - 14, 1, HALL_Z1 - 3, HALL_MID - 13, DOOR_H + 2, HALL_Z1 + 1, PALETTE.quoinStone, 'stone');
  g.box(HALL_MID + 13, 1, HALL_Z1 - 3, HALL_MID + 14, DOOR_H + 2, HALL_Z1 + 1, PALETTE.quoinStone, 'stone');
  g.box(HALL_MID - 15, DOOR_H + 1, HALL_Z1 - 3, HALL_MID + 15, DOOR_H + 3, HALL_Z1 + 1, PALETTE.timberDark, 'timber');
  g.box(HALL_MID - 12, 0, HALL_Z1 - 3, HALL_MID + 12, 0, HALL_Z1 + 2, PALETTE.thresholdStone, 'stone');

  // 5b. Interior East Doorway connecting Main Hall <-> Caravan Inspection Arcade (z = 72..88, 1.60m x 2.50m)
  g.clearBox(HALL_X1 - 4, 1, 72, HALL_X1 + 2, 25, 88);
  g.box(HALL_X1 - 3, 26, 71, HALL_X1 + 1, 27, 89, PALETTE.timberDark, 'timber');
  g.box(HALL_X1 - 3, 0, 72, HALL_X1 + 1, 0, 88, PALETTE.thresholdStone, 'stone');

  // 5c. North Rear Courtyard Service Doorway (x = 54..70, 1.60m x 2.50m)
  g.clearBox(54, 1, HALL_Z0 - 2, 70, 25, HALL_Z0 + 4);
  g.box(53, 26, HALL_Z0 - 1, 71, 27, HALL_Z0 + 3, PALETTE.timberDark, 'timber');
  g.box(54, 0, HALL_Z0 - 1, 70, 0, HALL_Z0 + 3, PALETTE.thresholdStone, 'stone');

  // 5d. Ensure East Drive-Through Caravan Arcade wagon lane is completely clear
  g.clearBox(ARC_OPEN_X0, 1, HALL_Z0 - 2, ARC_OPEN_X1, 18, HALL_Z1 + 2);
  g.clearBox(ARC_OPEN_X0, 19, HALL_Z0 - 2, ARC_OPEN_X1, ARC_OPEN_H - 4, 54);
  g.clearBox(ARC_OPEN_X0, 19, 62, ARC_OPEN_X1, ARC_OPEN_H - 4, HALL_Z1 + 2);

  // 6. South Front Portico with Sculpted Bronze Balance-Scale Pediment Medallion & Lanterns
  const PORT_X0 = HALL_MID - 20;
  const PORT_X1 = HALL_MID + 20;
  const PORT_Z1 = HALL_Z1 + 12;
  for (const cx of [PORT_X0, PORT_X1 - 3]) {
    g.box(cx, 1, PORT_Z1 - 3, cx + 3, 10, PORT_Z1, PALETTE.foundationMid, 'stone');
    g.box(cx + 1, 11, PORT_Z1 - 2, cx + 2, 31, PORT_Z1 - 1, PALETTE.timberDark, 'timber');
  }
  g.box(PORT_X0, 31, HALL_Z1, PORT_X1, 33, PORT_Z1, PALETTE.timberDark, 'timber');
  for (let py = 0; py <= 10; py++) {
    const hw = 21 - py * 2;
    if (hw < 1) break;
    g.box(HALL_MID - hw, 34 + py, HALL_Z1, HALL_MID + hw, 34 + py, PORT_Z1 - 1, PALETTE.wallSecondary, 'plaster');
    g.box(HALL_MID - hw - 1, 34 + py, HALL_Z1, HALL_MID - hw, 35 + py, PORT_Z1 + 1, PALETTE.roofMain, 'slate');
    g.box(HALL_MID + hw, 34 + py, HALL_Z1, HALL_MID + hw + 1, 35 + py, PORT_Z1 + 1, PALETTE.roofMain, 'slate');
  }
  g.box(HALL_MID - 1, 44, HALL_Z1, HALL_MID + 1, 45, PORT_Z1 + 1, PALETTE.roofRidge, 'stone');
  g.box(HALL_MID - 5, 36, PORT_Z1, HALL_MID + 5, 41, PORT_Z1, PALETTE.bronzeMid, 'metal');
  g.box(HALL_MID - 4, 38, PORT_Z1, HALL_MID + 4, 39, PORT_Z1, PALETTE.brassGold, 'metal');
  g.box(HALL_MID, 36, PORT_Z1, HALL_MID, 41, PORT_Z1, PALETTE.brassGold, 'metal');
  buildLantern(g, HALL_MID - 16, 21, HALL_Z1 + 2);
  buildLantern(g, HALL_MID + 16, 21, HALL_Z1 + 2);
  buildLantern(g, ARC_OPEN_X1 + 2, 22, HALL_Z0 - 2);

  // 7. Continuous Walkable Interior Staircase (1F 0.0m -> 2F 3.4m, fixing levels_disconnected)
  g.clearBox(ST_X0, 1, 35, ST_X1, EAVES - 2, 69);
  for (let s = 0; s < 34; s++) {
    const sy = 1 + s;
    const sz = ST_Z_START - s;
    g.box(ST_X0, 1, sz, ST_X1, sy - 1, sz, PALETTE.timberDark, 'timber');
    g.box(ST_X0, sy, sz, ST_X1, sy, sz, PALETTE.plankLight, 'timber');
  }
  g.box(ST_X0 - 1, FLOOR2 + 1, 34, ST_X0 - 1, FLOOR2 + 9, 35, PALETTE.timberDark, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + 1, 52, ST_X0 - 1, FLOOR2 + 9, 53, PALETTE.timberDark, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + 1, 70, ST_X0 - 1, FLOOR2 + 9, 71, PALETTE.timberDark, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + 8, 34, ST_X0 - 1, FLOOR2 + 9, 71, PALETTE.timberMid, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + 4, 34, ST_X0 - 1, FLOOR2 + 5, 71, PALETTE.timberMid, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + 1, 70, ST_X1, FLOOR2 + 9, 70, PALETTE.timberDark, 'timber');
  g.box(ST_X0, FLOOR2 + 1, 70, ST_X1, FLOOR2 + 7, 70, PALETTE.timberMid, 'timber');

  // 8. West Stone Ledger Hearth & Continuous Hollow Chimney Flue
  g.box(CHIM_X0, 1, CHIM_Z0, CHIM_X1, CHIM_TOP, CHIM_Z1, PALETTE.foundationMid, 'stone');
  g.box(CHIM_X0 - 1, CHIM_TOP - 2, CHIM_Z0 - 1, CHIM_X1 + 1, CHIM_TOP, CHIM_Z1 + 1, PALETTE.quoinStone, 'stone');
  g.clearBox(CHIM_X0 + 3, 1, CHIM_Z0 + 3, CHIM_X1 + 2, 13, CHIM_Z1 - 3);
  g.clearBox(FLUE_X0, 8, FLUE_Z0, FLUE_X1, CHIM_TOP + 2, FLUE_Z1);
  g.box(CHIM_X0 + 2, 1, CHIM_Z0 + 3, CHIM_X0 + 2, 13, CHIM_Z1 - 3, PALETTE.hearthBrick, 'stone');
  g.box(CHIM_X0 + 4, 1, CHIM_Z0 + 4, CHIM_X1 - 2, 2, CHIM_Z1 - 4, PALETTE.emberGlow, 'emissive_lamp');
  g.box(CHIM_X1 - 1, 14, CHIM_Z0 + 1, CHIM_X1 + 2, 15, CHIM_Z1 - 1, PALETTE.timberDark, 'timber');

  // 9. Steep Slate-Blue Gable Roof over Main Customs Hall (EAVES = 66 -> RIDGE = 94)
  const roofHalfZ = Math.floor((HALL_Z1 - HALL_Z0) / 2); // 38
  for (let step = 0; step <= 28; step++) {
    const ry = EAVES + step;
    const inset = Math.round((step / 28) * (roofHalfZ - 1));
    const rz0 = HALL_Z0 - 2 + inset;
    const rz1 = HALL_Z1 + 2 - inset;
    if (rz0 > rz1) break;
    if (step < 27) {
      g.box(HALL_X0, ry, rz0 + 2, HALL_X0 + 2, ry, rz1 - 2, PALETTE.wallSecondary, 'plaster');
      g.box(HALL_X1 - 2, ry, rz0 + 2, HALL_X1, ry, rz1 - 2, PALETTE.wallSecondary, 'plaster');
    }
    const roofCol = step % 3 === 0 ? PALETTE.roofAlt : PALETTE.roofMain;
    g.box(HALL_X0 - 3, ry, rz0, HALL_X1 + 3, ry, rz0 + 2, roofCol, 'slate');
    g.box(HALL_X0 - 3, ry, rz1 - 2, HALL_X1 + 3, ry, rz1, roofCol, 'slate');
    g.box(HALL_X0 - 3, ry, rz0, HALL_X0 - 2, ry, rz0 + 2, PALETTE.timberDark, 'timber');
    g.box(HALL_X0 - 3, ry, rz1 - 2, HALL_X0 - 2, ry, rz1, PALETTE.timberDark, 'timber');
    g.box(HALL_X1 + 2, ry, rz0, HALL_X1 + 3, ry, rz0 + 2, PALETTE.timberDark, 'timber');
    g.box(HALL_X1 + 2, ry, rz1 - 2, HALL_X1 + 3, ry, rz1, PALETTE.timberDark, 'timber');
  }
  g.box(HALL_X0 - 3, RIDGE, MID_Z - 5, HALL_X1 + 3, RIDGE + 2, MID_Z - 3, PALETTE.roofRidge, 'stone');
  g.box(HALL_X0 - 2, RIDGE + 3, MID_Z - 4, HALL_X0 - 1, RIDGE + 6, MID_Z - 4, PALETTE.brassGold, 'metal');
  g.box(HALL_X1 + 1, RIDGE + 3, MID_Z - 4, HALL_X1 + 2, RIDGE + 6, MID_Z - 4, PALETTE.brassGold, 'metal');

  // Re-clear chimney flue cleanly through the roof slope
  g.clearBox(FLUE_X0, EAVES, FLUE_Z0, FLUE_X1, CHIM_TOP + 2, FLUE_Z1);

  // 10. Interior 1F & 2F Customs Furnishings
  g.box(30, 1, 42, 64, 10, 47, PALETTE.timberDark, 'timber');
  g.box(29, 11, 41, 65, 11, 48, PALETTE.plankLight, 'timber');
  for (let gx = 32; gx <= 62; gx += 4) {
    g.box(gx, 12, 46, gx, 22, 46, PALETTE.ironDark, 'metal');
  }
  g.box(30, 22, 46, 64, 23, 47, PALETTE.timberDark, 'timber');
  g.box(44, 12, 43, 48, 12, 45, PALETTE.parchment, 'timber');
  g.set(49, 12, 44, PALETTE.waxSealRed, 'timber');
  buildLantern(g, 36, 12, 44);
  buildLantern(g, 58, 12, 44);

  g.box(28, 1, 26, 36, 8, 34, PALETTE.crateOak, 'timber');
  g.box(38, 1, 26, 45, 7, 33, PALETTE.crateOak, 'timber');
  g.box(30, 9, 27, 35, 14, 32, PALETTE.burlapSack, 'timber');

  g.box(56, FLOOR2 + 1, 36, 58, FLOOR2 + 8, 44, PALETTE.timberDark, 'timber');
  g.box(72, FLOOR2 + 1, 36, 74, FLOOR2 + 8, 44, PALETTE.timberDark, 'timber');
  g.box(55, FLOOR2 + 9, 35, 75, FLOOR2 + 9, 45, PALETTE.plankLight, 'timber');
  g.box(62, FLOOR2 + 10, 38, 67, FLOOR2 + 10, 42, PALETTE.parchment, 'timber');
  buildLantern(g, 71, FLOOR2 + 10, 38);

  g.box(26, FLOOR2 + 1, 24, 50, FLOOR2 + 20, 27, PALETTE.timberDark, 'timber');
  for (let sy = FLOOR2 + 5; sy <= FLOOR2 + 17; sy += 4) {
    g.box(27, sy, 25, 49, sy, 27, PALETTE.plankLight, 'timber');
    g.box(28, sy + 1, 26, 48, sy + 2, 27, PALETTE.parchment, 'timber');
  }
  g.box(30, FLOOR2 + 1, 30, 42, FLOOR2 + 8, 36, PALETTE.ironPlate, 'metal');
  g.box(30, FLOOR2 + 8, 30, 42, FLOOR2 + 9, 36, PALETTE.ironDark, 'metal');
  g.box(35, FLOOR2 + 5, 36, 37, FLOOR2 + 7, 36, PALETTE.brassGold, 'metal');

  // 11. Shuttered Warm-Amber Mullioned Windows (8 windows)
  buildCustomsWindow(g, 'south', HALL_Z1, 34, 12, 6, 12, glassPanes, true);
  buildCustomsWindow(g, 'south', HALL_Z1, 90, 12, 6, 12, glassPanes, true);
  buildCustomsWindow(g, 'south', HALL_Z1, 36, FLOOR2 + 10, 6, 12, glassPanes, false);
  buildCustomsWindow(g, 'south', HALL_Z1, 62, FLOOR2 + 10, 6, 12, glassPanes, false);
  buildCustomsWindow(g, 'south', HALL_Z1, 88, FLOOR2 + 10, 6, 12, glassPanes, false);
  buildCustomsWindow(g, 'north', HALL_Z0, 42, FLOOR2 + 10, 6, 12, glassPanes, false);
  buildCustomsWindow(g, 'north', HALL_Z0, 74, FLOOR2 + 10, 6, 12, glassPanes, false);
  buildCustomsWindow(g, 'west', HALL_X0, 78, FLOOR2 + 10, 6, 12, glassPanes, false);

  // 12. Greyharbor Customs Heraldic Banners anchored to solid exterior piers (4 clothParts)
  const bannerSpecs = [
    { x: 24, z: HALL_Z1 + 2, yTop: 60, rotY: 0, tint: 0x2a4a66, phase: 0.2 },
    { x: 100, z: HALL_Z1 + 2, yTop: 60, rotY: 0, tint: 0x2a4a66, phase: 1.1 },
    { x: ARC_X1 + 2, z: 40, yTop: 32, rotY: +(Math.PI * 0.5).toFixed(5), tint: 0xa67c32, phase: 2.0 },
    { x: ARC_X1 + 2, z: 76, yTop: 32, rotY: +(Math.PI * 0.5).toFixed(5), tint: 0xa67c32, phase: 2.9 },
  ];
  for (const b of bannerSpecs) {
    if (b.rotY === 0) {
      g.box(b.x - 4, b.yTop, HALL_Z1, b.x + 4, b.yTop, HALL_Z1 + 2, PALETTE.ironDark, 'metal');
      g.box(b.x, b.yTop - 1, HALL_Z1, b.x, b.yTop + 1, HALL_Z1 + 1, PALETTE.brassGold, 'metal');
    } else {
      g.box(ARC_X1, b.yTop, b.z - 4, ARC_X1 + 2, b.yTop, b.z + 4, PALETTE.ironDark, 'metal');
      g.box(ARC_X1, b.yTop - 1, b.z, ARC_X1 + 1, b.yTop + 1, b.z, PALETTE.brassGold, 'metal');
    }
    clothParts.push(Object.freeze({
      position: Object.freeze([toLocalX(b.x), toLocalY(b.yTop), toLocalZ(b.z)]),
      size: Object.freeze([0.85, 1.75]),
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
    roughness: 0.85,
    metalness: 0.15,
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
      if (buf && (buf.materialKey === BALANCE_BEAM_KEY || buf.materialKey === GATE_BARRIER_KEY)) {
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
