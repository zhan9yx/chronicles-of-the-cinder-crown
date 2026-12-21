/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p3b_c6_guild_caravan_customs_hall.js
 * Phase 3B (Wave P3B24 Seat 1) Reworked Guild & Frontier Halls Module (Upgraded to Unified Variant B 0.0625m):
 * `c6_guild_caravan_customs_hall` - 行商税馆 / 商队关务验货厅
 * (Caravan Customs Hall).
 *
 * Phase 3B Repairs & Caravan Customs Hall Preservation:
 *  1. Complete fix for `levels_disconnected`:
 *       - Continuous walkable solid-riser oak-and-stone staircase along the North-East interior bay
 *         ascending from Floor 1 Customs Tax Declaration Hall (0.00m) directly to Floor 2 Officer
 *         Ledger Chamber & Tariff Strongroom (3.375m), with generous stairwell cutout and solidly
 *         seated 2F railings.
 *  2. True hollowed portals (`g.clearBox`, zero blocking glass):
 *       - South portico main customs portal, East drive-through caravan inspection arcade North &
 *         South wagon arches, interior hall-to-arcade service doorway, and North rear courtyard
 *         doorway, all cleanly carved with zero glass.
 *  3. Authentic Greyharbor South Caravan Customs Hall craft & nocturnal lantern glow:
 *       - Ashlar grey-limestone plinth flush at y = 0, stepped corner buttresses, warm
 *         limestone-plaster upper walls with dark oak half-timbering, East side-wing drive-through
 *         caravan weighbridge arcade with inlaid stone-and-iron scale deck, 1F iron-barred customs
 *         tax declaration counter, West stone ledger hearth with continuous hollow smoke flue,
 *         2F tariff archive shelves and iron-bound strongbox, steep slate-blue roof with
 *         brass-ochre ridge crest, navy-shuttered warm-amber windows, and warm nocturnal customs
 *         inspection lanterns.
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
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_guild_caravan_customs_hall';

const S = 1.6;
const sc = (v) => Math.round(v * S);

const VS = 0.0625; // 62.5mm civic ashlar-and-timber customs craft
const GRID_W = 256; // 16.00m width
const GRID_H = 180; // 11.25m height
const GRID_D = 200; // 12.50m depth

const GRADE = 0; // 0.00m Floor 1 Customs Declaration Hall & Weighbridge Arcade
const FLOOR2 = sc(34); // 3.375m Floor 2 Officer Ledger Chamber & Tariff Strongroom
const EAVES = sc(66); // 6.625m Timber Eaves Plate
const RIDGE = sc(94); // 9.375m Steep Slate-Blue Roof Ridge
const CHIM_TOP = sc(106); // 10.625m West Ledger Hearth Chimney Crown

const MID = sc(80); // Grid X centerline (8.00m)
const MID_Z = sc(62); // Grid Z centerline (6.1875m)

// Main Customs Hall Footprint (9.1875m wide x 7.625m deep)
const HALL_X0 = sc(16);
const HALL_X1 = sc(108);
const HALL_Z0 = sc(20);
const HALL_Z1 = sc(96);
const HALL_MID = sc(62);

// East Drive-Through Caravan Inspection Arcade
const ARC_X0 = sc(108);
const ARC_X1 = sc(144);
const ARC_MID = sc(126);
const ARC_OPEN_X0 = sc(114);
const ARC_OPEN_X1 = sc(138);
const ARC_OPEN_H = sc(30);

// South Main Customs Portal
const DOOR_W = sc(24);
const DOOR_H = sc(26);

// North-East Interior Oak Staircase (1F -> 2F), 54 steps South -> North
const ST_X0 = sc(90);
const ST_X1 = sc(104);
const ST_Z_START = sc(67);

// West Stone Ledger Hearth & Continuous Hollow Chimney Flue
const CHIM_X0 = sc(14);
const CHIM_X1 = sc(26);
const CHIM_Z0 = sc(46);
const CHIM_Z1 = sc(60);
const FLUE_X0 = sc(18);
const FLUE_X1 = sc(22);
const FLUE_Z0 = sc(51);
const FLUE_Z1 = sc(55);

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
    x: toLocalX(sc(22)),
    y: toLocalY(sc(4)),
    z: toLocalZ(sc(53)),
    minX: toLocalX(CHIM_X0 + sc(3)),
    maxX: toLocalX(CHIM_X1 + sc(2)),
    minY: toLocalY(1),
    maxY: toLocalY(sc(13)),
    minZ: toLocalZ(CHIM_Z0 + sc(2)),
    maxZ: toLocalZ(CHIM_Z1 - sc(2)),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toLocalX(FLUE_X0),
    maxX: toLocalX(FLUE_X1),
    minZ: toLocalZ(FLUE_Z0),
    maxZ: toLocalZ(FLUE_Z1),
    bottomY: toLocalY(sc(8)),
    topY: toLocalY(CHIM_TOP + 1),
  }),
  smokeExit: Object.freeze({
    x: toLocalX(sc(20)),
    y: toLocalY(CHIM_TOP + 2),
    z: toLocalZ(sc(53)),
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
  treads: FLOOR2,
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
  floors: Object.freeze([0, toLocalY(FLOOR2)]),
  storyHeightsMeters: Object.freeze([toLocalY(FLOOR2), +((EAVES - FLOOR2) * VS).toFixed(4)]),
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
      boundsVoxels: Object.freeze({ x0: HALL_X0 + 4, x1: ARC_X1 - 6, y0: 1, y1: FLOOR2 - 1, z0: HALL_Z0 + 4, z1: HALL_Z1 - 4 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'customs_officer_ledger_chamber_2f',
      name: '二层税吏账房与封存税银档案室',
      floor: 2,
      floorYMeters: toLocalY(FLOOR2),
      boundsVoxels: Object.freeze({ x0: HALL_X0 + 4, x1: HALL_X1 - 4, y0: FLOOR2 + 1, y1: EAVES - 1, z0: HALL_Z0 + 4, z1: HALL_Z1 - 4 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'northeast_customs_hall_oak_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: ST_X0, x1: ST_X1, y0: GRADE + 1, y1: FLOOR2, z0: ST_Z_START - FLOOR2 + 1, z1: ST_Z_START }),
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
      boundsVoxels: Object.freeze({ x0: HALL_MID - sc(12), x1: HALL_MID + sc(12), y0: 1, y1: DOOR_H, z0: HALL_Z1 - 4, z1: HALL_Z1 + 4 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'customs_hall_ledger_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: CHIM_X0 + sc(3), x1: CHIM_X1 + sc(2), y0: 1, y1: sc(13), z0: CHIM_Z0 + sc(2), z1: CHIM_Z1 - sc(2) }),
      boundsVoxels: Object.freeze({ x0: FLUE_X0, x1: FLUE_X1, y0: sc(8), y1: CHIM_TOP + 1, z0: FLUE_Z0, z1: FLUE_Z1 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: BALANCE_BEAM_KEY,
    kind: 'customs_balance_beam',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(ARC_MID), toLocalY(sc(28)), toLocalZ(sc(58))]),
    amplitude: 0.08,
    periodSec: 5.2,
    phase: 0.0,
  }),
  Object.freeze({
    node: GATE_BARRIER_KEY,
    kind: 'customs_gate_barrier',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(ARC_OPEN_X1 + sc(2)), toLocalY(sc(12)), toLocalZ(HALL_Z1 + sc(5))]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(HALL_MID), y: 0, z: toLocalZ(HALL_Z1 + sc(14)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(HALL_MID), y: 0, z: toLocalZ(HALL_Z1 + sc(4)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(HALL_MID), y: 0, z: toLocalZ(HALL_Z1 - sc(6)) }) }),
    }),
    Object.freeze({
      id: 'socket_customs_declaration_counter',
      role: 'counter',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(46)), y: 0, z: toLocalZ(sc(54)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(46)), y: 0, z: toLocalZ(sc(48)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(46)), y: 0, z: toLocalZ(sc(56)) }) }),
    }),
    Object.freeze({
      id: 'socket_caravan_weighbridge_station',
      role: 'station',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(ARC_MID), y: 0, z: toLocalZ(sc(66)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(ARC_MID), y: 0, z: toLocalZ(sc(58)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(ARC_MID), y: 0, z: toLocalZ(sc(72)) }) }),
    }),
    Object.freeze({
      id: 'socket_tariff_strongbox_storage',
      role: 'storage',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(36)), y: toLocalY(FLOOR2), z: toLocalZ(sc(42)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(36)), y: toLocalY(FLOOR2), z: toLocalZ(sc(36)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(36)), y: toLocalY(FLOOR2), z: toLocalZ(sc(44)) }) }),
    }),
    Object.freeze({
      id: 'socket_customs_balance_beam',
      role: 'control',
      part: BALANCE_BEAM_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(ARC_MID), y: 0, z: toLocalZ(sc(64)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(ARC_MID), y: 0, z: toLocalZ(sc(58)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(ARC_MID), y: 0, z: toLocalZ(sc(68)) }) }),
    }),
    Object.freeze({
      id: 'socket_customs_gate_barrier',
      role: 'control',
      part: GATE_BARRIER_KEY,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(ARC_OPEN_X1 + sc(2)), y: 0, z: toLocalZ(HALL_Z1 + sc(11)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(ARC_OPEN_X1 + sc(2)), y: 0, z: toLocalZ(HALL_Z1 + sc(7)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(ARC_OPEN_X1 + sc(2)), y: 0, z: toLocalZ(HALL_Z1 + sc(13)) }) }),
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
      at: Object.freeze([toLocalX(sc(46)), 1.1, toLocalZ(sc(46))]),
    }),
    Object.freeze({
      id: 'station_caravan_weighbridge',
      kind: 'station',
      domain: 'trading',
      socket: 'socket_caravan_weighbridge_station',
      at: Object.freeze([toLocalX(ARC_MID), 0.2, toLocalZ(sc(58))]),
    }),
    Object.freeze({
      id: 'storage_tariff_strongbox',
      kind: 'storage',
      slots: 24,
      accepts: Object.freeze(['coin', 'document', 'trade_good', 'key']),
      socket: 'socket_tariff_strongbox_storage',
      at: Object.freeze([toLocalX(sc(36)), 3.9, toLocalZ(sc(33))]),
    }),
    Object.freeze({
      id: 'control_customs_balance_beam',
      kind: 'control',
      node: BALANCE_BEAM_KEY,
      socket: 'socket_customs_balance_beam',
      at: Object.freeze([toLocalX(ARC_MID), 2.5, toLocalZ(sc(58))]),
    }),
    Object.freeze({
      id: 'control_customs_gate_barrier',
      kind: 'control',
      node: GATE_BARRIER_KEY,
      socket: 'socket_customs_gate_barrier',
      at: Object.freeze([toLocalX(ARC_OPEN_X1 + sc(2)), 1.2, toLocalZ(HALL_Z1 + sc(5))]),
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
  stoneMoss: 0x55645a,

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

function makePaints() {
  const foundationDark = paint('ashlar', PALETTE.foundationDark);
  const foundationMid = paint('ashlar', PALETTE.foundationMid);
  const quoinStone = paint('ashlar', PALETTE.quoinStone);
  const thresholdStone = paint('ashlar', PALETTE.thresholdStone);
  const cobbleDark = paint('ashlar', PALETTE.cobbleDark);
  const cobbleLight = paint('ashlar', PALETTE.cobbleLight);
  const stoneMoss = paint('ashlar', PALETTE.stoneMoss);
  const wallPrimary = paint('plaster', PALETTE.wallPrimary);
  const wallSecondary = paint('plaster', PALETTE.wallSecondary);
  const timberDark = paint('timber', PALETTE.timberDark);
  const timberMid = paint('timber', PALETTE.timberMid);
  const plankLight = paint('timber', PALETTE.plankLight);
  const floorTileA = paint('ashlar', PALETTE.floorTileA);
  const floorTileB = paint('ashlar', PALETTE.floorTileB);
  const roofMain = paint('tile', PALETTE.roofMain);
  const roofAlt = paint('tile', PALETTE.roofAlt);
  const roofRidge = paint('ashlar', PALETTE.roofRidge);
  const shutterNavy = paint('timber', PALETTE.shutterNavy);
  const ironDark = paint('metal', PALETTE.ironDark);
  const ironPlate = paint('metal', PALETTE.ironPlate);
  const brassGold = paint('metal', PALETTE.brassGold);
  const bronzeMid = paint('metal', PALETTE.bronzeMid);
  const hearthBrick = paint('ashlar', PALETTE.hearthBrick);
  const parchment = paint('plaster', PALETTE.parchment);
  const crateOak = paint('timber', PALETTE.crateOak);
  const burlapSack = paint('plaster', PALETTE.burlapSack);

  return {
    foundationDark,
    foundationMid: (x, y, z) => (
      y <= 10 && (((x * 7 + z * 11) & 15) === 0) ? stoneMoss(x, y, z) : foundationMid(x, y, z)
    ),
    quoinStone,
    thresholdStone,
    cobbleDark,
    cobbleLight,
    wallPrimary,
    wallSecondary,
    timberDark,
    timberMid,
    plankLight,
    floorTileA,
    floorTileB,
    roofMain,
    roofAlt,
    roofRidge,
    shutterNavy,
    ironDark,
    ironPlate,
    brassGold,
    bronzeMid,
    hearthBrick,
    parchment,
    crateOak,
    burlapSack,
  };
}

function buildLantern(g, P, x, y, z) {
  g.box(x - 1, y + 4, z - 1, x + 1, y + 4, z + 1, P.ironDark, 'metal');
  g.box(x - 1, y, z - 1, x + 1, y, z + 1, P.ironDark, 'metal');
  g.box(x, y + 1, z, x, y + 3, z, PALETTE.lanternGlow, 'emissive_lamp');
  g.set(x - 1, y + 2, z - 1, PALETTE.ironDark, 'metal');
  g.set(x + 1, y + 2, z - 1, PALETTE.ironDark, 'metal');
  g.set(x - 1, y + 2, z + 1, PALETTE.ironDark, 'metal');
  g.set(x + 1, y + 2, z + 1, PALETTE.ironDark, 'metal');
}

function buildCustomsWindow(g, P, face, wallPos, centerU, yBot, halfW, height, panes, barred = false) {
  const yTop = yBot + height;
  if (face === 'south' || face === 'north') {
    const zIn = face === 'south' ? wallPos - 4 : wallPos;
    const zOut = face === 'south' ? wallPos : wallPos + 4;
    const zTrim = face === 'south' ? wallPos + 1 : wallPos - 1;
    g.clearBox(centerU - halfW + 1, yBot + 1, zIn, centerU + halfW - 1, yTop - 1, zOut);
    g.box(centerU - halfW - 1, yBot - 1, zIn, centerU + halfW + 1, yBot, zTrim, P.quoinStone, 'stone');
    g.box(centerU - halfW - 1, yTop, zIn, centerU + halfW + 1, yTop + 1, zTrim, P.timberDark, 'timber');
    g.box(centerU - halfW, yBot, zIn, centerU - halfW, yTop, zOut, P.timberDark, 'timber');
    g.box(centerU + halfW, yBot, zIn, centerU + halfW, yTop, zOut, P.timberDark, 'timber');
    if (barred) {
      for (let bx = centerU - halfW + 3; bx <= centerU + halfW - 3; bx += 3) {
        g.box(bx, yBot + 1, zOut, bx, yTop - 1, zOut, P.ironDark, 'metal');
      }
      const midY = Math.floor((yBot + yTop) / 2);
      g.box(centerU - halfW + 1, midY, zOut, centerU + halfW - 1, midY, zOut, P.ironDark, 'metal');
    } else {
      g.box(centerU - halfW - 4, yBot + 1, zTrim, centerU - halfW - 1, yTop - 1, zTrim, P.shutterNavy, 'timber');
      g.box(centerU + halfW + 1, yBot + 1, zTrim, centerU + halfW + 4, yTop - 1, zTrim, P.shutterNavy, 'timber');
      g.box(centerU, yBot + 1, zOut, centerU, yTop - 1, zOut, P.timberDark, 'timber');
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
    const xIn = face === 'east' ? wallPos - 4 : wallPos;
    const xOut = face === 'east' ? wallPos : wallPos + 4;
    const xTrim = face === 'east' ? wallPos + 1 : wallPos - 1;
    g.clearBox(xIn, yBot + 1, centerU - halfW + 1, xOut, yTop - 1, centerU + halfW - 1);
    g.box(xIn, yBot - 1, centerU - halfW - 1, xTrim, yBot, centerU + halfW + 1, P.quoinStone, 'stone');
    g.box(xIn, yTop, centerU - halfW - 1, xTrim, yTop + 1, centerU + halfW + 1, P.timberDark, 'timber');
    g.box(xIn, yBot, centerU - halfW, xOut, yTop, centerU - halfW, P.timberDark, 'timber');
    g.box(xIn, yBot, centerU + halfW, xOut, yTop, centerU + halfW, P.timberDark, 'timber');
    g.box(xTrim, yBot + 1, centerU - halfW - 4, xTrim, yTop - 1, centerU - halfW - 1, P.shutterNavy, 'timber');
    g.box(xTrim, yBot + 1, centerU + halfW + 1, xTrim, yTop - 1, centerU + halfW + 4, P.shutterNavy, 'timber');
    g.box(xOut, yBot + 1, centerU, xOut, yTop - 1, centerU, P.timberDark, 'timber');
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
  const P = makePaints();
  const glassPanes = [];
  const clothParts = [];
  const wallT = 4;

  // 1. Ground-flush ashlar stone plinth & cobble apron (y = 0)
  g.box(HALL_X0 - sc(4), 0, HALL_Z0 - sc(4), ARC_X1 + sc(4), 0, HALL_Z1 + sc(14), P.foundationDark, 'stone');
  g.box(HALL_X0 + wallT, 0, HALL_Z0 + wallT, HALL_X1 - wallT, 0, HALL_Z1 - wallT, P.floorTileA, 'stone');
  for (let fx = HALL_X0 + sc(4); fx <= HALL_X1 - sc(4); fx += sc(8)) {
    for (let fz = HALL_Z0 + sc(4); fz <= HALL_Z1 - sc(4); fz += sc(8)) {
      if ((((fx + fz) / sc(8)) | 0) % 2 === 0) {
        g.box(fx, 0, fz, Math.min(fx + sc(5), HALL_X1 - sc(4)), 0, Math.min(fz + sc(5), HALL_Z1 - sc(4)), P.floorTileB, 'stone');
      }
    }
  }
  // East Caravan Arcade cobbled wagon lane & inlaid weighbridge scale deck (y = 0)
  g.box(ARC_X0 + 1, 0, HALL_Z0 - sc(4), ARC_X1 - 1, 0, HALL_Z1 + sc(14), P.cobbleDark, 'stone');
  g.box(ARC_OPEN_X0 + sc(3), 0, HALL_Z0 - sc(2), ARC_OPEN_X0 + sc(6), 0, HALL_Z1 + sc(12), P.cobbleLight, 'stone');
  g.box(ARC_OPEN_X1 - sc(6), 0, HALL_Z0 - sc(2), ARC_OPEN_X1 - sc(3), 0, HALL_Z1 + sc(12), P.cobbleLight, 'stone');
  g.box(ARC_OPEN_X0 + sc(2), 0, sc(44), ARC_OPEN_X1 - sc(2), 0, sc(72), P.ironPlate, 'metal');
  g.box(ARC_OPEN_X0 + sc(4), 0, sc(46), ARC_OPEN_X1 - sc(4), 0, sc(70), P.plankLight, 'timber');
  g.box(ARC_MID - 1, 0, sc(46), ARC_MID + 1, 0, sc(70), P.ironDark, 'metal');
  g.box(ARC_OPEN_X0 + sc(4), 0, sc(57), ARC_OPEN_X1 - sc(4), 0, sc(59), P.ironDark, 'metal');

  // 2. Main Customs Hall Perimeter Walls (1F ashlar stone y = 1..FLOOR2-1, 2F warm plaster y = FLOOR2..EAVES)
  g.box(HALL_X0, 1, HALL_Z0, HALL_X0 + wallT, FLOOR2 - 1, HALL_Z1, P.foundationMid, 'stone');
  g.box(HALL_X0, FLOOR2, HALL_Z0, HALL_X0 + wallT, EAVES, HALL_Z1, P.wallPrimary, 'plaster');
  g.box(HALL_X1 - wallT, 1, HALL_Z0, HALL_X1, FLOOR2 - 1, HALL_Z1, P.foundationMid, 'stone');
  g.box(HALL_X1 - wallT, FLOOR2, HALL_Z0, HALL_X1, EAVES, HALL_Z1, P.wallPrimary, 'plaster');
  g.box(HALL_X0, 1, HALL_Z0, HALL_X1, FLOOR2 - 1, HALL_Z0 + wallT, P.foundationMid, 'stone');
  g.box(HALL_X0, FLOOR2, HALL_Z0, HALL_X1, EAVES, HALL_Z0 + wallT, P.wallPrimary, 'plaster');
  g.box(HALL_X0, 1, HALL_Z1 - wallT, HALL_X1, FLOOR2 - 1, HALL_Z1, P.foundationMid, 'stone');
  g.box(HALL_X0, FLOOR2, HALL_Z1 - wallT, HALL_X1, EAVES, HALL_Z1, P.wallPrimary, 'plaster');

  // Heavy ashlar base skirt & stepped corner buttresses
  g.box(HALL_X0 - 1, 1, HALL_Z0 - 1, HALL_X1 + 1, sc(8), HALL_Z0, P.foundationDark, 'stone');
  g.box(HALL_X0 - 1, 1, HALL_Z1, HALL_X1 + 1, sc(8), HALL_Z1 + 1, P.foundationDark, 'stone');
  g.box(HALL_X0 - 1, 1, HALL_Z0 - 1, HALL_X0, sc(8), HALL_Z1 + 1, P.foundationDark, 'stone');
  const buttressCorners = [
    [HALL_X0 - 3, HALL_Z0 - 3],
    [HALL_X0 - 3, HALL_Z1],
    [HALL_X1 - 2, HALL_Z0 - 3],
    [HALL_X1 - 2, HALL_Z1],
  ];
  for (const [bx, bz] of buttressCorners) {
    g.box(bx, 1, bz, bx + 4, sc(20), bz + 3, P.quoinStone, 'stone');
    g.box(bx, 1, bz, bx + 4, sc(10), bz + 3, P.foundationDark, 'stone');
  }

  // Timber stringcourse belt at FLOOR2 & EAVES plate plus vertical half-timber posts
  g.box(HALL_X0 - 1, FLOOR2 - 1, HALL_Z0 - 1, HALL_X1 + 1, FLOOR2 + 1, HALL_Z0, P.timberDark, 'timber');
  g.box(HALL_X0 - 1, FLOOR2 - 1, HALL_Z1, HALL_X1 + 1, FLOOR2 + 1, HALL_Z1 + 1, P.timberDark, 'timber');
  g.box(HALL_X0 - 1, FLOOR2 - 1, HALL_Z0 - 1, HALL_X0, FLOOR2 + 1, HALL_Z1 + 1, P.timberDark, 'timber');
  g.box(HALL_X0 - 1, EAVES - 1, HALL_Z0 - 1, HALL_X1 + 1, EAVES + 1, HALL_Z0, P.timberDark, 'timber');
  g.box(HALL_X0 - 1, EAVES - 1, HALL_Z1, HALL_X1 + 1, EAVES + 1, HALL_Z1 + 1, P.timberDark, 'timber');
  g.box(HALL_X0 - 1, EAVES - 1, HALL_Z0 - 1, HALL_X0, EAVES + 1, HALL_Z1 + 1, P.timberDark, 'timber');

  for (const px of [HALL_X0 + 1, sc(34), sc(50), sc(74), sc(90), HALL_X1 - 1]) {
    g.box(px, FLOOR2 + 1, HALL_Z1, px + 2, EAVES - 1, HALL_Z1 + 1, P.timberDark, 'timber');
    g.box(px, FLOOR2 + 1, HALL_Z0 - 1, px + 2, EAVES - 1, HALL_Z0, P.timberDark, 'timber');
  }
  for (const pz of [HALL_Z0 + 1, sc(38), sc(58), sc(78), HALL_Z1 - 1]) {
    g.box(HALL_X0 - 1, FLOOR2 + 1, pz, HALL_X0, EAVES - 1, pz + 2, P.timberDark, 'timber');
  }

  // 3. East Drive-Through Caravan Inspection Arcade
  const arcadePierZs = [HALL_Z0, sc(38), sc(56), sc(74), HALL_Z1 - sc(4)];
  for (const pz of arcadePierZs) {
    g.box(ARC_X1 - sc(4), 1, pz, ARC_X1, FLOOR2 + 2, pz + sc(4), P.foundationMid, 'stone');
    g.box(ARC_X1 - sc(5), 1, pz - 1, ARC_X1 + 1, sc(8), pz + sc(4) + 1, P.foundationDark, 'stone');
    g.box(ARC_X1 - sc(4), FLOOR2 - 3, pz, ARC_X1, FLOOR2 + 2, pz + sc(4), P.quoinStone, 'stone');
  }
  g.box(ARC_X1 - sc(3), 1, HALL_Z0 + sc(4), ARC_X1 - 1, sc(7), HALL_Z1 - sc(4), P.foundationMid, 'stone');
  g.box(ARC_X1 - sc(4), sc(8), HALL_Z0 + sc(4), ARC_X1, sc(9), HALL_Z1 - sc(4), P.quoinStone, 'stone');
  g.box(ARC_X0, ARC_OPEN_H + 1, HALL_Z0, ARC_X1, FLOOR2 + 2, HALL_Z0 + sc(3), P.quoinStone, 'stone');
  g.box(ARC_X0, ARC_OPEN_H + 1, HALL_Z1 - sc(3), ARC_X1, FLOOR2 + 2, HALL_Z1, P.quoinStone, 'stone');
  g.box(ARC_X1 - sc(4), ARC_OPEN_H + 1, HALL_Z0, ARC_X1, FLOOR2 + 2, HALL_Z1, P.timberDark, 'timber');
  for (const az of [HALL_Z0, HALL_Z1 - sc(3)]) {
    g.box(ARC_X0, 1, az, ARC_OPEN_X0 - 1, ARC_OPEN_H + 1, az + sc(3), P.foundationMid, 'stone');
    g.box(ARC_OPEN_X1 + 1, 1, az, ARC_X1, ARC_OPEN_H + 1, az + sc(3), P.foundationMid, 'stone');
    g.box(ARC_OPEN_X0, ARC_OPEN_H - sc(3), az, ARC_OPEN_X0 + sc(2), ARC_OPEN_H, az + sc(3), P.quoinStone, 'stone');
    g.box(ARC_OPEN_X1 - sc(2), ARC_OPEN_H - sc(3), az, ARC_OPEN_X1, ARC_OPEN_H, az + sc(3), P.quoinStone, 'stone');
    g.box(ARC_MID - sc(2), ARC_OPEN_H + 1, az - 1, ARC_MID + sc(2), ARC_OPEN_H + sc(4), az + sc(3) + 1, P.quoinStone, 'stone');
  }
  g.box(ARC_X0, FLOOR2 - 1, HALL_Z0, ARC_X1, FLOOR2, HALL_Z1, P.timberMid, 'timber');
  for (let rx = ARC_X0; rx <= ARC_X1 + sc(3); rx++) {
    const t = (rx - ARC_X0) / (ARC_X1 + sc(3) - ARC_X0);
    const ry = Math.round(FLOOR2 + 2 + (1 - t) * sc(18));
    g.box(rx, FLOOR2 + 1, HALL_Z0, rx, ry - 1, HALL_Z0 + 3, P.wallSecondary, 'plaster');
    g.box(rx, FLOOR2 + 1, HALL_Z1 - 3, rx, ry - 1, HALL_Z1, P.wallSecondary, 'plaster');
    g.box(rx, ry, HALL_Z0 - 3, rx, ry + 1, HALL_Z1 + 3, (rx % 3 === 0) ? P.roofAlt : P.roofMain, 'slate');
  }

  // 3b. 6.25cm ArchitecturalRelief: facade wallFrames, arcade & portal archRings, steppedPiers
  const front = wallFrame(g, 'front', HALL_Z1);
  const rear = wallFrame(g, 'rear', HALL_Z0);
  const left = wallFrame(g, 'left', HALL_X0);
  const right = wallFrame(g, 'right', ARC_X1);

  for (const [st, u0, u1] of [
    [front, HALL_X0, HALL_X1],
    [rear, HALL_X0, HALL_X1],
    [left, HALL_Z0, HALL_Z1],
  ]) {
    st(u0, 1, 1, u1, sc(7), 1, P.foundationDark, 'stone');
    st(u0, sc(8), 1, u1, sc(8), 1, P.quoinStone, 'stone');
    st(u0, FLOOR2 - 3, 1, u1, FLOOR2 - 2, 1, P.quoinStone, 'stone');
  }
  steppedPier(front, { center: HALL_X0 + 6, base: 1, spring: FLOOR2 - 2, half: 3, stone: P.foundationMid, trim: P.quoinStone });
  steppedPier(front, { center: HALL_X1 - 6, base: 1, spring: FLOOR2 - 2, half: 3, stone: P.foundationMid, trim: P.quoinStone });
  steppedPier(rear, { center: HALL_X0 + 6, base: 1, spring: FLOOR2 - 2, half: 3, stone: P.foundationMid, trim: P.quoinStone });
  for (const pz of [sc(40), sc(58), sc(76)]) {
    steppedPier(right, { center: pz, base: 1, spring: FLOOR2 - 2, half: 2, stone: P.foundationMid, trim: P.quoinStone });
  }
  // Wagon drive-through arcade arches (South & North)
  archRing(front, {
    center: ARC_MID,
    spring: sc(18),
    radius: sc(12),
    thickness: 3,
    depth: 3,
    stone: P.quoinStone,
    joint: P.foundationDark,
    key: P.brassGold,
  });
  archRing(rear, {
    center: ARC_MID,
    spring: sc(18),
    radius: sc(12),
    thickness: 3,
    depth: 3,
    stone: P.quoinStone,
    joint: P.foundationDark,
    key: P.brassGold,
  });
  // South Main Customs Portal & North Rear Service Door arch rings
  archRing(front, {
    center: HALL_MID,
    spring: sc(16),
    radius: sc(12),
    thickness: 3,
    depth: 3,
    stone: P.quoinStone,
    joint: P.foundationDark,
    key: P.brassGold,
  });
  archRing(rear, {
    center: HALL_MID,
    spring: sc(16),
    radius: sc(8),
    thickness: 2,
    depth: 2,
    stone: P.quoinStone,
    joint: P.foundationDark,
    key: P.brassGold,
  });

  // Overhead timber support beam inside arcade & named movable submesh #1: `customs_balance_beam`
  g.box(ARC_X0, sc(29), sc(57), ARC_X1 - 3, sc(31), sc(59), P.timberDark, 'timber');
  g.box(ARC_MID - 1, sc(24), sc(57), ARC_MID + 1, sc(29), sc(59), P.ironDark, BALANCE_BEAM_KEY);
  g.box(ARC_MID - sc(2), sc(24), sc(56), ARC_MID + sc(1), sc(26), sc(60), P.brassGold, BALANCE_BEAM_KEY);
  g.box(ARC_MID - sc(8), sc(25), sc(57), ARC_MID + sc(8), sc(26), sc(59), P.brassGold, BALANCE_BEAM_KEY);
  g.box(ARC_MID - sc(7), sc(20), sc(58), ARC_MID - sc(7), sc(24), sc(58), P.ironDark, BALANCE_BEAM_KEY);
  g.box(ARC_MID + sc(7), sc(20), sc(58), ARC_MID + sc(7), sc(24), sc(58), P.ironDark, BALANCE_BEAM_KEY);
  g.box(ARC_MID - sc(9), sc(19), sc(56), ARC_MID - sc(5), sc(20), sc(60), P.bronzeMid, BALANCE_BEAM_KEY);
  g.box(ARC_MID + sc(5), sc(19), sc(56), ARC_MID + sc(9), sc(20), sc(60), P.bronzeMid, BALANCE_BEAM_KEY);

  // South-East stone toll gatepost supporting named movable submesh #2: `customs_gate_barrier`
  g.box(ARC_OPEN_X1 + 1, 1, HALL_Z1 + sc(3), ARC_OPEN_X1 + sc(5), sc(16), HALL_Z1 + sc(7), P.foundationMid, 'stone');
  g.box(ARC_OPEN_X1, sc(16), HALL_Z1 + sc(2), ARC_OPEN_X1 + sc(6), sc(17), HALL_Z1 + sc(8), P.quoinStone, 'stone');
  buildLantern(g, P, ARC_OPEN_X1 + sc(3), sc(18), HALL_Z1 + sc(5));
  g.box(ARC_OPEN_X0 - sc(4), 1, HALL_Z1 + sc(3), ARC_OPEN_X0 - 1, sc(13), HALL_Z1 + sc(7), P.foundationMid, 'stone');
  g.box(ARC_OPEN_X0 - sc(3), sc(14), HALL_Z1 + sc(4), ARC_OPEN_X0 - sc(2), sc(15), HALL_Z1 + sc(6), P.ironDark, 'metal');
  g.box(ARC_OPEN_X1 + 1, sc(11), HALL_Z1 + sc(4), ARC_OPEN_X1 + sc(6), sc(14), HALL_Z1 + sc(6), P.ironDark, GATE_BARRIER_KEY);
  g.box(ARC_OPEN_X1 + sc(6), sc(11), HALL_Z1 + sc(4), ARC_OPEN_X1 + sc(9), sc(14), HALL_Z1 + sc(6), P.ironPlate, GATE_BARRIER_KEY);
  for (let b = 0; b < sc(14); b++) {
    const bx = ARC_OPEN_X1 - b;
    const by = sc(13) + b;
    const col = (b % 6 < 3) ? P.timberMid : P.brassGold;
    g.box(bx, by, HALL_Z1 + sc(4), bx + 1, by + 1, HALL_Z1 + sc(5), col, GATE_BARRIER_KEY);
  }

  // 4. Floor 2 Oak Plank Slab (y = FLOOR2 - 1 .. FLOOR2)
  g.box(HALL_X0 + 3, FLOOR2 - 1, HALL_Z0 + 3, HALL_X1 - 3, FLOOR2, HALL_Z1 - 3, P.plankLight, 'timber');
  for (let jz = HALL_Z0 + sc(12); jz <= HALL_Z1 - sc(12); jz += sc(14)) {
    g.box(HALL_X0 + wallT, FLOOR2 - 4, jz, HALL_X1 - wallT, FLOOR2 - 2, jz + 2, P.timberDark, 'timber');
  }

  // 5. True Hollowed Portals (g.clearBox, ZERO blocking glass)
  // 5a. South Main Customs Portal
  g.clearBox(HALL_MID - sc(12), 1, HALL_Z1 - 5, HALL_MID + sc(12), DOOR_H, HALL_Z1 + 3);
  g.box(HALL_MID - sc(14), 1, HALL_Z1 - 4, HALL_MID - sc(13), DOOR_H + 2, HALL_Z1 + 2, P.quoinStone, 'stone');
  g.box(HALL_MID + sc(13), 1, HALL_Z1 - 4, HALL_MID + sc(14), DOOR_H + 2, HALL_Z1 + 2, P.quoinStone, 'stone');
  g.box(HALL_MID - sc(12), 0, HALL_Z1 - 4, HALL_MID + sc(12), 0, HALL_Z1 + 3, P.thresholdStone, 'stone');

  // 5b. Interior East Doorway connecting Main Hall <-> Caravan Inspection Arcade
  g.clearBox(HALL_X1 - 5, 1, sc(72), HALL_X1 + 3, sc(25), sc(88));
  g.box(HALL_X1 - 4, sc(26), sc(71), HALL_X1 + 2, sc(27), sc(89), P.timberDark, 'timber');
  g.box(HALL_X1 - 4, 0, sc(72), HALL_X1 + 2, 0, sc(88), P.thresholdStone, 'stone');

  // 5c. North Rear Courtyard Service Doorway
  g.clearBox(sc(54), 1, HALL_Z0 - 3, sc(70), sc(25), HALL_Z0 + 5);
  g.box(sc(53), sc(26), HALL_Z0 - 1, sc(71), sc(27), HALL_Z0 + 4, P.timberDark, 'timber');
  g.box(sc(54), 0, HALL_Z0 - 1, sc(70), 0, HALL_Z0 + 4, P.thresholdStone, 'stone');

  // 5d. Ensure East Drive-Through Caravan Arcade wagon lane is completely clear
  g.clearBox(ARC_OPEN_X0, 1, HALL_Z0 - 3, ARC_OPEN_X1, sc(18), HALL_Z1 + 3);
  g.clearBox(ARC_OPEN_X0, sc(19), HALL_Z0 - 3, ARC_OPEN_X1, ARC_OPEN_H - sc(4), sc(54));
  g.clearBox(ARC_OPEN_X0, sc(19), sc(62), ARC_OPEN_X1, ARC_OPEN_H - sc(4), HALL_Z1 + 3);

  // 6. South Front Portico with Sculpted Bronze Balance-Scale Pediment Medallion & Lanterns
  const PORT_X0 = HALL_MID - sc(20);
  const PORT_X1 = HALL_MID + sc(20);
  const PORT_Z1 = HALL_Z1 + sc(12);
  for (const cx of [PORT_X0, PORT_X1 - sc(3)]) {
    g.box(cx, 1, PORT_Z1 - sc(3), cx + sc(3), sc(10), PORT_Z1, P.foundationMid, 'stone');
    g.box(cx + 1, sc(11), PORT_Z1 - sc(2), cx + sc(2), sc(31), PORT_Z1 - 1, P.timberDark, 'timber');
  }
  g.box(PORT_X0, sc(31), HALL_Z1, PORT_X1, sc(33), PORT_Z1, P.timberDark, 'timber');
  for (let py = 0; py <= sc(10); py++) {
    const hw = sc(21) - py * 2;
    if (hw < 1) break;
    g.box(HALL_MID - hw, sc(34) + py, HALL_Z1, HALL_MID + hw, sc(34) + py, PORT_Z1 - 1, P.wallSecondary, 'plaster');
    g.box(HALL_MID - hw - 1, sc(34) + py, HALL_Z1, HALL_MID - hw, sc(35) + py, PORT_Z1 + 1, P.roofMain, 'slate');
    g.box(HALL_MID + hw, sc(34) + py, HALL_Z1, HALL_MID + hw + 1, sc(35) + py, PORT_Z1 + 1, P.roofMain, 'slate');
  }
  g.box(HALL_MID - 1, sc(44), HALL_Z1, HALL_MID + 1, sc(45), PORT_Z1 + 1, P.roofRidge, 'stone');
  g.box(HALL_MID - sc(5), sc(36), PORT_Z1, HALL_MID + sc(5), sc(41), PORT_Z1, P.bronzeMid, 'metal');
  g.box(HALL_MID - sc(4), sc(38), PORT_Z1, HALL_MID + sc(4), sc(39), PORT_Z1, P.brassGold, 'metal');
  g.box(HALL_MID, sc(36), PORT_Z1, HALL_MID, sc(41), PORT_Z1, P.brassGold, 'metal');
  buildLantern(g, P, HALL_MID - sc(16), sc(21), HALL_Z1 + sc(2));
  buildLantern(g, P, HALL_MID + sc(16), sc(21), HALL_Z1 + sc(2));
  buildLantern(g, P, ARC_OPEN_X1 + sc(2), sc(22), HALL_Z0 - sc(2));

  // 7. Continuous Walkable Interior Staircase (1F -> 2F)
  const stZTop = ST_Z_START - FLOOR2 + 1;
  g.clearBox(ST_X0, 1, stZTop + 1, ST_X1, EAVES - 2, ST_Z_START + 2);
  for (let s = 0; s < FLOOR2; s++) {
    const sy = 1 + s;
    const sz = ST_Z_START - s;
    g.box(ST_X0, 1, sz, ST_X1, sy - 1, sz, P.timberDark, 'timber');
    g.box(ST_X0, sy, sz, ST_X1, sy, sz, P.plankLight, 'timber');
  }
  g.box(ST_X0 - 1, FLOOR2 + 1, stZTop, ST_X0 - 1, FLOOR2 + sc(9), stZTop + 1, P.timberDark, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + 1, sc(52), ST_X0 - 1, FLOOR2 + sc(9), sc(52) + 1, P.timberDark, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + 1, ST_Z_START + 3, ST_X0 - 1, FLOOR2 + sc(9), ST_Z_START + 4, P.timberDark, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + sc(8), stZTop, ST_X0 - 1, FLOOR2 + sc(9), ST_Z_START + 4, P.timberMid, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + sc(4), stZTop, ST_X0 - 1, FLOOR2 + sc(5), ST_Z_START + 4, P.timberMid, 'timber');
  g.box(ST_X0 - 1, FLOOR2 + 1, ST_Z_START + 3, ST_X1, FLOOR2 + sc(9), ST_Z_START + 3, P.timberDark, 'timber');
  g.box(ST_X0, FLOOR2 + 1, ST_Z_START + 3, ST_X1, FLOOR2 + sc(7), ST_Z_START + 3, P.timberMid, 'timber');

  // 8. West Stone Ledger Hearth & Continuous Hollow Chimney Flue
  g.box(CHIM_X0, 1, CHIM_Z0, CHIM_X1, CHIM_TOP, CHIM_Z1, P.foundationMid, 'stone');
  g.box(CHIM_X0 - 1, CHIM_TOP - 3, CHIM_Z0 - 1, CHIM_X1 + 1, CHIM_TOP, CHIM_Z1 + 1, P.quoinStone, 'stone');
  g.clearBox(CHIM_X0 + sc(3), 1, CHIM_Z0 + sc(3), CHIM_X1 + sc(2), sc(13), CHIM_Z1 - sc(3));
  g.clearBox(FLUE_X0, sc(8), FLUE_Z0, FLUE_X1, CHIM_TOP + 2, FLUE_Z1);
  g.box(CHIM_X0 + sc(2), 1, CHIM_Z0 + sc(3), CHIM_X0 + sc(2), sc(13), CHIM_Z1 - sc(3), P.hearthBrick, 'stone');
  g.box(CHIM_X0 + sc(4), 1, CHIM_Z0 + sc(4), CHIM_X1 - sc(2), sc(2), CHIM_Z1 - sc(4), PALETTE.emberGlow, 'emissive_lamp');
  g.box(CHIM_X1 - 1, sc(14), CHIM_Z0 + 1, CHIM_X1 + sc(2), sc(15), CHIM_Z1 - 1, P.timberDark, 'timber');

  // 9. Steep Slate-Blue Gable Roof over Main Customs Hall (EAVES -> RIDGE)
  const roofSteps = RIDGE - EAVES;
  const roofHalfZ = Math.floor((HALL_Z1 - HALL_Z0) / 2);
  for (let step = 0; step <= roofSteps; step++) {
    const ry = EAVES + step;
    const inset = Math.round((step / roofSteps) * (roofHalfZ - 1));
    const rz0 = HALL_Z0 - 3 + inset;
    const rz1 = HALL_Z1 + 3 - inset;
    if (rz0 > rz1) break;
    if (step < roofSteps - 1) {
      g.box(HALL_X0, ry, rz0 + 3, HALL_X0 + wallT, ry, rz1 - 3, P.wallSecondary, 'plaster');
      g.box(HALL_X1 - wallT, ry, rz0 + 3, HALL_X1, ry, rz1 - 3, P.wallSecondary, 'plaster');
    }
    const roofCol = step % 3 === 0 ? P.roofAlt : P.roofMain;
    g.box(HALL_X0 - 4, ry, rz0, HALL_X1 + 4, ry, rz0 + 3, roofCol, 'slate');
    g.box(HALL_X0 - 4, ry, rz1 - 3, HALL_X1 + 4, ry, rz1, roofCol, 'slate');
    g.box(HALL_X0 - 4, ry, rz0, HALL_X0 - 3, ry, rz0 + 3, P.timberDark, 'timber');
    g.box(HALL_X0 - 4, ry, rz1 - 3, HALL_X0 - 3, ry, rz1, P.timberDark, 'timber');
    g.box(HALL_X1 + 3, ry, rz0, HALL_X1 + 4, ry, rz0 + 3, P.timberDark, 'timber');
    g.box(HALL_X1 + 3, ry, rz1 - 3, HALL_X1 + 4, ry, rz1, P.timberDark, 'timber');
  }
  const ridgeZ = Math.round((HALL_Z0 + HALL_Z1) * 0.5);
  g.box(HALL_X0 - 4, RIDGE, ridgeZ - 1, HALL_X1 + 4, RIDGE + 3, ridgeZ + 1, P.roofRidge, 'stone');
  g.box(HALL_X0 - 3, RIDGE + 4, ridgeZ, HALL_X0 - 2, RIDGE + sc(6), ridgeZ, P.brassGold, 'metal');
  g.box(HALL_X1 + 2, RIDGE + 4, ridgeZ, HALL_X1 + 3, RIDGE + sc(6), ridgeZ, P.brassGold, 'metal');

  // Re-clear chimney flue cleanly through the roof slope
  g.clearBox(FLUE_X0, EAVES, FLUE_Z0, FLUE_X1, CHIM_TOP + 2, FLUE_Z1);

  // 10. Interior 1F & 2F Customs Furnishings
  g.box(sc(30), 1, sc(42), sc(64), sc(10), sc(47), P.timberDark, 'timber');
  g.box(sc(29), sc(11), sc(41), sc(65), sc(11), sc(48), P.plankLight, 'timber');
  for (let gx = sc(32); gx <= sc(62); gx += sc(4)) {
    g.box(gx, sc(12), sc(46), gx, sc(22), sc(46), P.ironDark, 'metal');
  }
  g.box(sc(30), sc(22), sc(46), sc(64), sc(23), sc(47), P.timberDark, 'timber');
  g.box(sc(44), sc(12), sc(43), sc(48), sc(12), sc(45), P.parchment, 'timber');
  g.set(sc(49), sc(12), sc(44), PALETTE.waxSealRed, 'timber');
  buildLantern(g, P, sc(36), sc(12), sc(44));
  buildLantern(g, P, sc(58), sc(12), sc(44));

  g.box(sc(28), 1, sc(26), sc(36), sc(8), sc(34), P.crateOak, 'timber');
  g.box(sc(38), 1, sc(26), sc(45), sc(7), sc(33), P.crateOak, 'timber');
  g.box(sc(30), sc(9), sc(27), sc(35), sc(14), sc(32), P.burlapSack, 'timber');

  g.box(sc(56), FLOOR2 + 1, sc(36), sc(58), FLOOR2 + sc(8), sc(44), P.timberDark, 'timber');
  g.box(sc(72), FLOOR2 + 1, sc(36), sc(74), FLOOR2 + sc(8), sc(44), P.timberDark, 'timber');
  g.box(sc(55), FLOOR2 + sc(9), sc(35), sc(75), FLOOR2 + sc(9), sc(45), P.plankLight, 'timber');
  g.box(sc(62), FLOOR2 + sc(10), sc(38), sc(67), FLOOR2 + sc(10), sc(42), P.parchment, 'timber');
  buildLantern(g, P, sc(71), FLOOR2 + sc(10), sc(38));

  g.box(sc(26), FLOOR2 + 1, sc(24), sc(50), FLOOR2 + sc(20), sc(27), P.timberDark, 'timber');
  for (let sy = FLOOR2 + sc(5); sy <= FLOOR2 + sc(17); sy += sc(4)) {
    g.box(sc(27), sy, sc(25), sc(49), sy, sc(27), P.plankLight, 'timber');
    g.box(sc(28), sy + 1, sc(26), sc(48), sy + 3, sc(27), P.parchment, 'timber');
  }
  g.box(sc(30), FLOOR2 + 1, sc(30), sc(42), FLOOR2 + sc(8), sc(36), P.ironPlate, 'metal');
  g.box(sc(30), FLOOR2 + sc(8), sc(30), sc(42), FLOOR2 + sc(9), sc(36), P.ironDark, 'metal');
  g.box(sc(35), FLOOR2 + sc(5), sc(36), sc(37), FLOOR2 + sc(7), sc(36), P.brassGold, 'metal');

  // 11. Shuttered Warm-Amber Mullioned Windows (8 windows)
  buildCustomsWindow(g, P, 'south', HALL_Z1, sc(34), sc(12), sc(6), sc(12), glassPanes, true);
  buildCustomsWindow(g, P, 'south', HALL_Z1, sc(90), sc(12), sc(6), sc(12), glassPanes, true);
  buildCustomsWindow(g, P, 'south', HALL_Z1, sc(36), FLOOR2 + sc(10), sc(6), sc(12), glassPanes, false);
  buildCustomsWindow(g, P, 'south', HALL_Z1, sc(62), FLOOR2 + sc(10), sc(6), sc(12), glassPanes, false);
  buildCustomsWindow(g, P, 'south', HALL_Z1, sc(88), FLOOR2 + sc(10), sc(6), sc(12), glassPanes, false);
  buildCustomsWindow(g, P, 'north', HALL_Z0, sc(42), FLOOR2 + sc(10), sc(6), sc(12), glassPanes, false);
  buildCustomsWindow(g, P, 'north', HALL_Z0, sc(74), FLOOR2 + sc(10), sc(6), sc(12), glassPanes, false);
  buildCustomsWindow(g, P, 'west', HALL_X0, sc(78), FLOOR2 + sc(10), sc(6), sc(12), glassPanes, false);

  // 12. Greyharbor Customs Heraldic Banners anchored to solid exterior piers (4 clothParts)
  const bannerSpecs = [
    { x: sc(24), z: HALL_Z1 + sc(2), yTop: sc(60), rotY: 0, tint: 0x2a4a66, phase: 0.2 },
    { x: sc(100), z: HALL_Z1 + sc(2), yTop: sc(60), rotY: 0, tint: 0x2a4a66, phase: 1.1 },
    { x: ARC_X1 + sc(2), z: sc(40), yTop: sc(32), rotY: +(Math.PI * 0.5).toFixed(5), tint: 0xa67c32, phase: 2.0 },
    { x: ARC_X1 + sc(2), z: sc(76), yTop: sc(32), rotY: +(Math.PI * 0.5).toFixed(5), tint: 0xa67c32, phase: 2.9 },
  ];
  for (const b of bannerSpecs) {
    if (b.rotY === 0) {
      g.box(b.x - sc(4), b.yTop, HALL_Z1, b.x + sc(4), b.yTop, HALL_Z1 + sc(2), P.ironDark, 'metal');
      g.box(b.x, b.yTop - 1, HALL_Z1, b.x, b.yTop + 1, HALL_Z1 + 1, P.brassGold, 'metal');
    } else {
      g.box(ARC_X1, b.yTop, b.z - sc(4), ARC_X1 + sc(2), b.yTop, b.z + sc(4), P.ironDark, 'metal');
      g.box(ARC_X1, b.yTop - 1, b.z, ARC_X1 + 1, b.yTop + 1, b.z, P.brassGold, 'metal');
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.625,10.75,9.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.209,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.752,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.209,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.752,"z":0,"hx":2.9605,"hz":3.65,"floorY":0,"ceiling":4.02},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.9805,"z":-1.689,"hx":2.732,"hz":1.961,"floorY":0,"ceiling":4.02},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.9805,"z":1.981,"hx":2.732,"hz":1.669,"floorY":0,"ceiling":4.02},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.752,"z":0,"hx":2.9605,"hz":3.65,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.9805,"z":0,"hx":2.732,"hz":3.65,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-0.9757,0,-1.689],[1.3413,0,-1.689]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.9805,0,-0.5124],[2.9805,0,0.9796]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-0.9757,4.2,0],[1.3413,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.752,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.9805,0,-1.689]},{"id":"target_f0_goods_vault","kind":"room","at":[2.9805,0,1.981]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.752,4.2,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.9805,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-3.209,"z":0,"hx":2.5035,"hz":3.65,"floorY":0,"ceiling":4.02},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.5235,"z":-1.981,"hx":3.189,"hz":1.669,"floorY":0,"ceiling":4.02},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.5235,"z":1.689,"hx":3.189,"hz":1.961,"floorY":0,"ceiling":4.02},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-3.209,"z":0,"hx":2.5035,"hz":3.65,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.5235,"z":0,"hx":3.189,"hz":3.65,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-1.7069,0,-1.981],[0.6101,0,-1.981]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.5235,0,-0.9796],[2.5235,0,0.5124]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-1.7069,4.2,0],[0.6101,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-3.209,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.5235,0,-1.981]},{"id":"target_f0_goods_vault","kind":"room","at":[2.5235,0,1.689]},{"id":"target_f1_merchant_office","kind":"room","at":[-3.209,4.2,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.5235,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
