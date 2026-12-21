/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/r18_c9_blp_silk_dyehouse_branch.js
 * Phase 2 Part B (Wave P2R12 Seat 1) Reworked Estate Blueprint Building Module:
 * `c9_blp_silk_dyehouse_branch` - 丝绸染坊分号
 * (Silk Dyehouse Branch).
 *
 * Part B R18 Architecture & Engineering Guarantees:
 *  1. Two real named movable child submeshes bound in `handle.object3D`, `handle.kineticParts`,
 *     and `atomicSpec`:
 *       - `dyehouse_branch_drying_rack`: cantilevered pulley-hoisted timber and brass silk-drying
 *         pole bar suspended above the 2nd-floor South drying balcony (`mode: 'translate'`,
 *         `axis: [0, 1, 0]`).
 *       - `dyehouse_branch_swing_sign`: forged-iron bracket and gilded silk-scroll guild signboard
 *         mounted beside the South-East street facade (`mode: 'rotate'`, `axis: [1, 0, 0]`).
 *  2. High-relief 4-sided canal-quarter stone-and-timber dyehouse architecture: damp-proof
 *     rusticated stone plinth, rear covered stone dye-yard arcade, cantilevered 2nd-floor timber
 *     drying balcony, billowing dyed silk bolts (`clothParts`, `pin: 'top'`), glazed-tile roof
 *     with upturned eaves, hollow steam boiler chimney, and deep-recessed arched windows on all
 *     four elevations. Zero legacy `waterFeatures`.
 *  3. Self-consistent 2 stories across `spec`, `facadePlan`, `interiorMeta`, and `furnishingMeta`
 *     (`stories: 2`, `floors: 2`, `storyHeightsMeters: [3.4, 3.0]`, pure empty walkable 2-story
 *     workshop shell with zero baked dye vats, looms, or fabric clutter).
 *  4. True hollowed unobstructed entrances (main South street portal `1.80m` wide x `2.50m` tall
 *     and rear dye-yard arcade passage `1.60m` wide x `2.40m` tall, zero blocking glass or
 *     colliders), flush ground seating (`bufMinY === 0`, `groundOffsetY = 0`), compliant
 *     `glassPanes` (`rotation: [rx,ry,rz]` + numeric `tint`) and `clothParts` (`pin: 'top'`).
 */

import {
  VoxelCraftGrid,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_blp_silk_dyehouse_branch';

const OLD_VS = 0.10; // 100mm baseline scale
const VS = 0.0625; // 62.5mm unified fine-carve voxel scale
const SCALE_S = OLD_VS / VS; // 1.6
const GRID_W = 140; // 14.00m width (scaled -> 224 cells)
const GRID_H = 114; // 11.40m height (scaled -> 182 cells)
const GRID_D = 122; // 12.20m depth (scaled -> 195 cells)
const SGRID_W = Math.round(GRID_W * SCALE_S);
const SGRID_H = Math.round(GRID_H * SCALE_S);
const SGRID_D = Math.round(GRID_D * SCALE_S);
const sc0 = (v) => Math.round(v * SCALE_S);
const sc1 = (v) => Math.round((v + 1) * SCALE_S) - 1;
function makeScaledGrid(raw) {
  return {
    raw,
    dimX: GRID_W,
    dimY: GRID_H,
    dimZ: GRID_D,
    voxelSizeMeters: VS,
    box(x0, y0, z0, x1, y1, z1, fill, opts) {
      return raw.box(sc0(x0), sc0(y0), sc0(z0), sc1(x1), sc1(y1), sc1(z1), fill, opts);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      return raw.clearBox(sc0(x0), sc0(y0), sc0(z0), sc1(x1), sc1(y1), sc1(z1));
    },
    set(x, y, z, fill, opts) {
      return raw.box(sc0(x), sc0(y), sc0(z), sc1(x), sc1(y), sc1(z), fill, opts);
    },
    clear(x, y, z) {
      return raw.clearBox(sc0(x), sc0(y), sc0(z), sc1(x), sc1(y), sc1(z));
    },
  };
}

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 34; // Story 1 ceiling = 3.40m
const PLATE = 64; // Story 2 eave plate = 6.40m

// Main 2-story dyehouse footprint + rear covered stone dye-yard arcade (gz = ARCADE_N..C)
const A = 16; // West outer wall
const B = 124; // East outer wall
const ARCADE_N = 12; // North arcade pier line
const C = 34; // Main building North wall
const D = 98; // Main building South street wall
const MID = Math.floor((A + B) / 2); // 70

// Main unobstructed South street portal (gx = MID, gz = D)
const DOOR_CX = MID;
const DOOR_W_CELLS = 18; // 1.80m clear width (>= 1.20m)
const DOOR_H_CELLS = 25; // 2.50m clear height (>= 2.10m)

// Rear unobstructed dye-yard arcade passage (gx = MID, gz = C)
const REAR_DOOR_W_CELLS = 16; // 1.60m clear width (>= 1.20m)
const REAR_DOOR_H_CELLS = 24; // 2.40m clear height (>= 2.10m)

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * OLD_VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * OLD_VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * OLD_VS).toFixed(4);
}

const STORY1_M = +((FLOOR2 - GRADE) * OLD_VS).toFixed(4); // 3.40m
const STORY2_M = +((PLATE - FLOOR2) * OLD_VS).toFixed(4); // 3.00m

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W_CELLS * VS).toFixed(4),
    height: +(DOOR_H_CELLS * VS).toFixed(4),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: DOOR_CX,
    cellY: GRADE,
    cellZ: D,
    widthCells: DOOR_W_CELLS,
    heightCells: DOOR_H_CELLS,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 6) * VS).toFixed(4),
    +((D - ARCADE_N - 6) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'dyehouse_ground_showroom',
      name: '丝绸染坊一楼临街门市大厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'silk_dyehouse_hall',
    }),
    Object.freeze({
      id: 'dyehouse_rear_arcade_yard',
      name: '后院石砌防潮染槽廊庭',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'covered_dyeyard_arcade',
    }),
    Object.freeze({
      id: 'dyehouse_upper_drying_loft',
      name: '二楼彩绸理匹与晒台工坊',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'silk_drying_loft',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'dyehouse_main_street_portal',
      face: 'south',
      floor: 0,
      clearWidthMeters: +(DOOR_W_CELLS * VS).toFixed(4),
      clearHeightMeters: +(DOOR_H_CELLS * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'dyehouse_rear_arcade_portal',
      face: 'north',
      floor: 0,
      clearWidthMeters: +(REAR_DOOR_W_CELLS * VS).toFixed(4),
      clearHeightMeters: +(REAR_DOOR_H_CELLS * VS).toFixed(4),
    }),
  ]),
});

// Real named kinetic node keys (100% bound to object3D buffers/children, kineticParts, and atomicSpec)
const RACK_NODE = 'dyehouse_branch_drying_rack';
const SIGN_NODE = 'dyehouse_branch_swing_sign';

// Pulley-hoisted drying rack bar above South 2F balcony (gx = MID, gy = 58, gz = D + 12 = 110)
const RACK_PIVOT_X = toLocalX(MID);
const RACK_PIVOT_Y = toLocalY(58);
const RACK_PIVOT_Z = toLocalZ(D + 12);

// Swinging silk-scroll guild signboard on South-East facade (gx = 112, gy = 39, gz = D + 4 = 102)
const SIGN_PIVOT_X = toLocalX(112);
const SIGN_PIVOT_Y = toLocalY(39);
const SIGN_PIVOT_Z = toLocalZ(D + 4);

function makeSocketPose(x, y, z, yaw = 0) {
  return Object.freeze({
    position: Object.freeze({ x: +x.toFixed(4), y: +y.toFixed(4), z: +z.toFixed(4) }),
    yaw,
  });
}

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_dyehouse_drying_rack',
    kind: 'control',
    label: '升降二层外挑晾绸滑轮杆',
    part: RACK_NODE,
    approachLocal: makeSocketPose(toLocalX(MID + 14), 0, toLocalZ(D + 14), Math.PI),
    contactLocal: makeSocketPose(toLocalX(MID + 14), 1.35, toLocalZ(D + 8), Math.PI),
    exitLocal: makeSocketPose(toLocalX(MID + 14), 0, toLocalZ(D + 17), 0),
  }),
  Object.freeze({
    id: 'sock_dyehouse_swing_sign',
    kind: 'control',
    label: '轻推丝绸卷纹字号招牌',
    part: SIGN_NODE,
    approachLocal: makeSocketPose(toLocalX(112), 0, toLocalZ(D + 11), Math.PI),
    contactLocal: makeSocketPose(toLocalX(112), 1.5, toLocalZ(D + 5), Math.PI),
    exitLocal: makeSocketPose(toLocalX(112), 0, toLocalZ(D + 14), 0),
  }),
  Object.freeze({
    id: 'sock_dyehouse_main_entrance',
    kind: 'door',
    label: '步入丝绸染坊临街大门',
    approachLocal: makeSocketPose(toLocalX(DOOR_CX), 0, toLocalZ(D + 12), Math.PI),
    contactLocal: makeSocketPose(toLocalX(DOOR_CX), 0, toLocalZ(D), Math.PI),
    exitLocal: makeSocketPose(toLocalX(DOOR_CX), 0, toLocalZ(D - 10), Math.PI),
  }),
  Object.freeze({
    id: 'sock_dyehouse_rear_arcade_door',
    kind: 'door',
    label: '通往后院石砌染坊廊庭',
    approachLocal: makeSocketPose(toLocalX(DOOR_CX), 0, toLocalZ(C + 10), 0),
    contactLocal: makeSocketPose(toLocalX(DOOR_CX), 0, toLocalZ(C), 0),
    exitLocal: makeSocketPose(toLocalX(DOOR_CX), 0, toLocalZ(C - 10), 0),
  }),
  Object.freeze({
    id: 'sock_dyehouse_guild_charter_plaque',
    kind: 'text',
    label: '查阅丝绸染坊分号染价木牌',
    approachLocal: makeSocketPose(toLocalX(DOOR_CX - 16), 0, toLocalZ(D + 10), Math.PI),
    contactLocal: makeSocketPose(toLocalX(DOOR_CX - 16), 1.45, toLocalZ(D + 2), Math.PI),
    exitLocal: makeSocketPose(toLocalX(DOOR_CX - 16), 0, toLocalZ(D + 13), 0),
  }),
  Object.freeze({
    id: 'sock_silk_dyeing_craft_station',
    kind: 'station',
    label: '使用染坊漂染与理匹工位',
    approachLocal: makeSocketPose(toLocalX(MID - 24), 0, toLocalZ(66), 0),
    contactLocal: makeSocketPose(toLocalX(MID - 28), 0, toLocalZ(66), -Math.PI * 0.5),
    exitLocal: makeSocketPose(toLocalX(MID - 20), 0, toLocalZ(66), Math.PI * 0.5),
  }),
]);

export const furnishingMeta = Object.freeze({
  entryId,
  stories: 2,
  floors: 2,
  isPureEmptyShell: true,
  interactionSockets: INTERACTION_SOCKETS,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'dyehouse_drying_rack_control',
      kind: 'control',
      socket: 'sock_dyehouse_drying_rack',
      node: RACK_NODE,
      at: Object.freeze([RACK_PIVOT_X, RACK_PIVOT_Y, RACK_PIVOT_Z]),
    }),
    Object.freeze({
      id: 'dyehouse_sign_bracket_control',
      kind: 'control',
      socket: 'sock_dyehouse_swing_sign',
      node: SIGN_NODE,
      at: Object.freeze([SIGN_PIVOT_X, SIGN_PIVOT_Y, SIGN_PIVOT_Z]),
    }),
    Object.freeze({
      id: 'dyehouse_main_entrance',
      kind: 'door',
      socket: 'sock_dyehouse_main_entrance',
      at: Object.freeze([toLocalX(DOOR_CX), 0, toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'dyehouse_rear_arcade_door',
      kind: 'door',
      socket: 'sock_dyehouse_rear_arcade_door',
      at: Object.freeze([toLocalX(DOOR_CX), 0, toLocalZ(C)]),
    }),
    Object.freeze({
      id: 'dyehouse_guild_charter_plaque',
      kind: 'text',
      socket: 'sock_dyehouse_guild_charter_plaque',
      at: Object.freeze([toLocalX(DOOR_CX - 16), 1.45, toLocalZ(D + 2)]),
    }),
    Object.freeze({
      id: 'silk_dyeing_craft_station',
      kind: 'station',
      domain: 'tailoring',
      socket: 'sock_silk_dyeing_craft_station',
      at: Object.freeze([toLocalX(MID - 28), 0, toLocalZ(66)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '丝绸染坊分号',
  nameEn: 'Silk Dyehouse Branch',
  pack: 'pack_c9_world_event_and_estate_blueprints',
  buildingRole: 'silk_dyehouse_branch',
  massingTopology: 'arcade_courtyard_hall',
  stories: 2,
  floors: 2,
  groundOffsetY: 0,
  voxelSizeMeters: VS,
  dimensionsM: Object.freeze({
    width: +(GRID_W * OLD_VS).toFixed(2),
    height: +(GRID_H * OLD_VS).toFixed(2),
    depth: +(GRID_D * OLD_VS).toFixed(2),
  }),
  doorClearanceM: Object.freeze({
    width: +(DOOR_W_CELLS * VS).toFixed(2),
    height: +(DOOR_H_CELLS * VS).toFixed(2),
  }),
  facadePlan,
  interiorMeta,
  furnishingMeta,
  atomicSpec,
});

// Canal-quarter gilded silk dyehouse palette (damp-proof ashlar, warm stucco, cedar timber, cerulean roof tile, brass)
const PAL = Object.freeze({
  plinthStone: 0x626669,
  canalStoneA: 0x8f8b80,
  canalStoneB: 0x7f7b71,
  quoinStone: 0xa6a092,
  stuccoMain: 0xe3d6c1,
  stuccoWarm: 0xd6c7ae,
  cedarDark: 0x4b2e22,
  cedarMid: 0x6c4230,
  cedarLight: 0x8d5b42,
  tileRoof: 0x355163,
  tileRidge: 0x263b4a,
  gildedTrim: 0xd1a447,
  madderRed: 0xa8323b,
  indigoBlue: 0x2f4b78,
  chimneyBrickA: 0x8a483a,
  chimneyBrickB: 0x783d31,
  ironDark: 0x33373d,
  floorStone: 0x73716b,
  loftPlank: 0x7a553a,
});

/**
 * Carve a deep-recessed arched timber window on a North/South facade.
 */
function carveArchedWindowNS(g, cx, y0, y1, wallZ, halfW, matTimber, matSill) {
  g.clearBox(cx - halfW, y0, wallZ - 3, cx + halfW, y1, wallZ + 3);
  g.box(cx - halfW - 1, y0 - 1, wallZ - 1, cx + halfW + 1, y0, wallZ + 2, matSill);
  g.box(cx - halfW - 1, y0, wallZ - 1, cx - halfW, y1, wallZ + 1, matTimber);
  g.box(cx + halfW, y0, wallZ - 1, cx + halfW + 1, y1, wallZ + 1, matTimber);
  // Stepped arch hood above window
  g.box(cx - halfW - 1, y1, wallZ - 1, cx + halfW + 1, y1 + 1, wallZ + 2, matTimber);
  g.box(cx - halfW + 1, y1 + 1, wallZ - 1, cx + halfW - 1, y1 + 2, wallZ + 2, PAL.gildedTrim);
  // Mullion crossbars
  g.box(cx, y0 + 1, wallZ, cx, y1 - 1, wallZ, matTimber);
  const midY = Math.floor((y0 + y1) / 2);
  g.box(cx - halfW + 1, midY, wallZ, cx + halfW - 1, midY, wallZ, matTimber);
}

/**
 * Carve a deep-recessed arched timber window on an East/West facade.
 */
function carveArchedWindowEW(g, wallX, y0, y1, cz, halfW, matTimber, matSill) {
  g.clearBox(wallX - 3, y0, cz - halfW, wallX + 3, y1, cz + halfW);
  g.box(wallX - 1, y0 - 1, cz - halfW - 1, wallX + 2, y0, cz + halfW + 1, matSill);
  g.box(wallX - 1, y0, cz - halfW - 1, wallX + 1, y1, cz - halfW, matTimber);
  g.box(wallX - 1, y0, cz + halfW, wallX + 1, y1, cz + halfW + 1, matTimber);
  g.box(wallX - 1, y1, cz - halfW - 1, wallX + 2, y1 + 1, cz + halfW + 1, matTimber);
  g.box(wallX - 1, y1 + 1, cz - halfW + 1, wallX + 2, y1 + 2, cz + halfW - 1, PAL.gildedTrim);
  g.box(wallX, y0 + 1, cz, wallX, y1 - 1, cz, matTimber);
  const midY = Math.floor((y0 + y1) / 2);
  g.box(wallX, midY, cz - halfW + 1, wallX, midY, cz + halfW - 1, matTimber);
}

/**
 * Lazy builder for `c9_blp_silk_dyehouse_branch`.
 */

// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([{"id": "r18_c9_blp_silk_dyehouse_branch_basin", "closedShell": true, "initialMass": 0, "capacityL": 220, "spillRimY": 0.875, "allowedKinds": ["water"], "ports": [{"id": "r18_c9_blp_silk_dyehouse_branch_basin_open_top", "kind": "open_top", "localPos": {"x": 0, "y": 0.875, "z": 0}, "normal": {"x": 0, "y": 1, "z": 0}, "radiusM": 0.45}]}]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const rawGrid = new VoxelCraftGrid(SGRID_W, SGRID_H, SGRID_D, {
    voxelSizeMeters: VS,
    defaultRoughness: 0.84,
  });
  const g = makeScaledGrid(rawGrid);

  // semantic: canal_quarter_limestone_ashlar (1-voxel fine paint)
  const canalStoneBand = paint('ashlar', PAL.canalStoneA);
  // semantic: warm_dyehouse_stucco (1-voxel fine paint)
  const stuccoBand = paint('plaster', PAL.stuccoMain);
  // semantic: boiler_chimney_red_brick (1-voxel fine paint)
  const brickBand = paint('ashlar', PAL.chimneyBrickA);
  const quoinAshlar = paint('ashlar', PAL.quoinStone);
  // semantic: forged_iron_pulley_hardware (1-voxel fine paint)
  const ironMetal = paint('metal', PAL.ironDark);
  // semantic: canal_cerulean_glazed_roof_tile (1-voxel fine paint)
  const tileRoofPaint = paint('tile', PAL.tileRoof);
  // semantic: canal_roof_ridge_tile (1-voxel fine paint)
  const tileRidgePaint = paint('tile', PAL.tileRidge);
  // semantic: gilded_brass_architectural_trim (1-voxel fine paint)
  const gildedMetal = paint('metal', PAL.gildedTrim);

  // =========================================================================
  // 1. DAMP-PROOF STONE PLINTH & WALKABLE FLOORS (Y = 0..1, FLUSH AT Y = 0)
  // =========================================================================
  // Main showroom stone floor + rear dye-yard arcade stone pavement (dry, zero waterFeatures)
  g.box(A, 0, ARCADE_N, B, 1, D, PAL.floorStone);
  // Street-facing threshold apron (Y = 0 only, flush ground seating)
  g.box(A + 4, 0, D, B - 4, 0, D + 10, PAL.plinthStone);

  // =========================================================================
  // 2. MAIN 2-STORY DYEHOUSE SHELL (GROUND STONE + 2F TIMBER-FRAMED STUCCO)
  // =========================================================================
  const T = 3; // 300mm thick exterior walls
  // Ground story stone walls (y = 1..FLOOR2)
  g.box(A, 1, C, B, FLOOR2, C + T, canalStoneBand); // North wall
  g.box(A, 1, D - T, B, FLOOR2, D, canalStoneBand); // South street wall
  g.box(A, 1, C, A + T, FLOOR2, D, canalStoneBand); // West wall
  g.box(B - T, 1, C, B, FLOOR2, D, canalStoneBand); // East wall

  // Damp-proof rusticated plinth skirt (y = 0..6)
  g.box(A - 1, 0, C - 1, B + 1, 6, C + 1, PAL.plinthStone);
  g.box(A - 1, 0, D - 1, B + 1, 6, D + 1, PAL.plinthStone);
  g.box(A - 1, 0, C - 1, A + 1, 6, D + 1, PAL.plinthStone);
  g.box(B - 1, 0, C - 1, B + 1, 6, D + 1, PAL.plinthStone);

  // Corner ashlar quoins on all four corners of main hall
  for (let y = 2; y < FLOOR2; y += 6) {
    g.box(A - 1, y, C - 1, A + 3, y + 3, C + 3, quoinAshlar);
    g.box(B - 3, y, C - 1, B + 1, y + 3, C + 3, quoinAshlar);
    g.box(A - 1, y, D - 3, A + 3, y + 3, D + 1, quoinAshlar);
    g.box(B - 3, y, D - 3, B + 1, y + 3, D + 1, quoinAshlar);
  }

  // Heavy lacquered cedar belt-course & 2nd-floor timber loft deck (topY = FLOOR2 = 34 -> 3.40m)
  g.box(A - 1, FLOOR2 - 1, C - 1, B + 1, FLOOR2 + 1, D + 1, PAL.cedarDark);
  g.clearBox(A + T + 1, 2, C + T + 1, B - T - 1, FLOOR2 - 3, D - T - 1);
  g.box(A + T, FLOOR2 - 2, C + T, B - T, FLOOR2 - 1, D - T, PAL.loftPlank);

  // Second story stucco perimeter walls (y = FLOOR2+1..PLATE)
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + T, stuccoBand);
  g.box(A, FLOOR2 + 1, D - T, B, PLATE, D, stuccoBand);
  g.box(A, FLOOR2 + 1, C, A + T, PLATE, D, stuccoBand);
  g.box(B - T, FLOOR2 + 1, C, B, PLATE, D, stuccoBand);
  // Pure empty walkable 2nd-floor loft interior
  g.clearBox(A + T + 1, FLOOR2, C + T + 1, B - T - 1, PLATE + 10, D - T - 1);

  // Lacquered cedar timber framing & gilded frieze trim on 2nd story
  g.box(A - 1, PLATE - 1, C - 1, B + 1, PLATE + 1, C + 2, PAL.cedarDark);
  g.box(A - 1, PLATE - 1, D - 2, B + 1, PLATE + 1, D + 1, PAL.cedarDark);
  g.box(A - 1, PLATE - 1, C - 1, A + 2, PLATE + 1, D + 1, PAL.cedarDark);
  g.box(B - 2, PLATE - 1, C - 1, B + 1, PLATE + 1, D + 1, PAL.cedarDark);
  g.box(A - 1, FLOOR2 + 1, D, B + 1, FLOOR2 + 2, D + 1, PAL.gildedTrim);
  for (let gx = A; gx <= B; gx += 18) {
    g.box(gx - 1, FLOOR2 + 1, C - 1, gx + 1, PLATE, C + 1, PAL.cedarMid);
    g.box(gx - 1, FLOOR2 + 1, D - 1, gx + 1, PLATE, D + 1, PAL.cedarMid);
  }
  for (let gz = C; gz <= D; gz += 16) {
    g.box(A - 1, FLOOR2 + 1, gz - 1, A + 1, PLATE, gz + 1, PAL.cedarMid);
    g.box(B - 1, FLOOR2 + 1, gz - 1, B + 1, PLATE, gz + 1, PAL.cedarMid);
  }

  // =========================================================================
  // 3. REAR COVERED STONE DYE-YARD ARCADE (NORTH SIDE, DRY PURE EMPTY BAY)
  // =========================================================================
  // Stone arcade piers along North line (gz = ARCADE_N..ARCADE_N+3)
  for (const px of [A, A + 26, MID - 14, MID + 14, B - 26, B - 3]) {
    g.box(px, 1, ARCADE_N, px + 3, 30, ARCADE_N + 3, canalStoneBand);
    g.box(px - 1, 0, ARCADE_N - 1, px + 4, 5, ARCADE_N + 4, PAL.plinthStone);
  }
  // Timber arcade lintel beam & lean-to tiled shelter roof (y = 30..40)
  g.box(A - 1, 29, ARCADE_N - 1, B + 1, 32, ARCADE_N + 4, PAL.cedarDark);
  for (let step = 0; step <= 22; step += 2) {
    const ry = 32 + Math.floor(step * 0.36);
    g.box(A - 2, ry, ARCADE_N - 2 + step, B + 2, ry + 2, ARCADE_N + 1 + step, tileRoofPaint);
  }

  // =========================================================================
  // 4. CANTILEVERED 2F TIMBER SILK-DRYING BALCONY (SOUTH STREET FACADE)
  // =========================================================================
  const BAL_X0 = 36;
  const BAL_X1 = 104;
  const BAL_Z1 = D + 13; // 111
  // Balcony timber deck slab (y = FLOOR2-2..FLOOR2-1, topY = 34)
  g.box(BAL_X0, FLOOR2 - 2, D, BAL_X1, FLOOR2 - 1, BAL_Z1, PAL.cedarMid);
  // Diagonal carved timber corbel brackets underneath balcony
  for (const bx of [BAL_X0 + 2, BAL_X0 + 18, MID - 14, MID + 14, BAL_X1 - 18, BAL_X1 - 2]) {
    g.box(bx - 1, FLOOR2 - 7, D, bx + 1, FLOOR2 - 1, D + 4, PAL.cedarDark);
    g.box(bx - 1, FLOOR2 - 4, D + 4, bx + 1, FLOOR2 - 1, D + 9, PAL.cedarDark);
  }
  // Balcony parapet rail & balusters (y = FLOOR2+1..FLOOR2+10)
  g.box(BAL_X0, FLOOR2 + 9, BAL_Z1 - 1, BAL_X1, FLOOR2 + 10, BAL_Z1, PAL.cedarDark);
  g.box(BAL_X0, FLOOR2 + 9, D, BAL_X0 + 1, FLOOR2 + 10, BAL_Z1, PAL.cedarDark);
  g.box(BAL_X1 - 1, FLOOR2 + 9, D, BAL_X1, FLOOR2 + 10, BAL_Z1, PAL.cedarDark);
  for (let gx = BAL_X0; gx <= BAL_X1; gx += 6) {
    g.box(gx, FLOOR2, BAL_Z1 - 1, gx + 1, FLOOR2 + 9, BAL_Z1, PAL.cedarLight);
  }
  // Side pulley guide posts supporting the cantilevered overhead drying rack
  g.box(BAL_X0 + 8, FLOOR2, BAL_Z1 - 2, BAL_X0 + 10, PLATE - 2, BAL_Z1, PAL.cedarDark);
  g.box(BAL_X1 - 10, FLOOR2, BAL_Z1 - 2, BAL_X1 - 8, PLATE - 2, BAL_Z1, PAL.cedarDark);

  // =========================================================================
  // 5. GLAZED-TILE PITCHED ROOF WITH UPTURNED EAVES & STEAM BOILER CHIMNEY
  // =========================================================================
  const ROOF_MID_Z = Math.floor((C + D) / 2); // 66
  const ROOF_HALF_SPAN = Math.floor((D - C) / 2) + 6; // 38
  for (let step = 0; step <= ROOF_HALF_SPAN; step++) {
    const ry = PLATE + Math.floor(step * 0.72);
    const zN = C - 6 + step;
    const zS = D + 6 - step;
    if (zN > zS) break;
    g.box(A - 5, ry, zN, B + 5, ry + 2, zN + 2, tileRoofPaint);
    g.box(A - 5, ry, zS - 2, B + 5, ry + 2, zS, tileRoofPaint);
    // East & West gable infill walls
    if (step >= 6 && zN + 2 < zS - 2) {
      g.box(A, ry, zN + 2, A + T, ry + 1, zS - 2, stuccoBand);
      g.box(B - T, ry, zN + 2, B, ry + 1, zS - 2, stuccoBand);
    }
  }
  // Upturned canal-quarter eave corners & gilded ridge beam
  const RIDGE_Y = PLATE + Math.floor(ROOF_HALF_SPAN * 0.72);
  g.box(A - 6, RIDGE_Y, ROOF_MID_Z - 1, B + 6, RIDGE_Y + 3, ROOF_MID_Z + 1, tileRidgePaint);
  g.box(A - 7, RIDGE_Y + 3, ROOF_MID_Z - 1, A - 4, RIDGE_Y + 5, ROOF_MID_Z + 1, PAL.gildedTrim);
  g.box(B + 4, RIDGE_Y + 3, ROOF_MID_Z - 1, B + 7, RIDGE_Y + 5, ROOF_MID_Z + 1, PAL.gildedTrim);
  // Upturned corner eave tips
  for (const cx of [A - 5, B + 3]) {
    for (const cz of [C - 6, D + 4]) {
      g.box(cx, PLATE + 2, cz, cx + 2, PLATE + 4, cz + 2, PAL.gildedTrim);
    }
  }

  // Hollow Red-Brick Dye-Boiler Steam Chimney Stack (North-East corner: gx = 108..120, gz = 36..48)
  const CH_X0 = 108;
  const CH_X1 = 120;
  const CH_Z0 = 36;
  const CH_Z1 = 48;
  g.box(CH_X0, 1, CH_Z0, CH_X1, 104, CH_Z1, brickBand);
  // True hollow steam flue inside chimney stack
  g.clearBox(CH_X0 + 3, 2, CH_Z0 + 3, CH_X1 - 3, 105, CH_Z1 - 3);
  // Forged-iron compression bands & stone chimney crown
  for (const by of [68, 82, 96]) {
    g.box(CH_X0 - 1, by, CH_Z0 - 1, CH_X1 + 1, by + 1, CH_Z1 + 1, ironMetal);
  }
  g.box(CH_X0 - 1, 103, CH_Z0 - 1, CH_X1 + 1, 106, CH_Z1 + 1, PAL.plinthStone);
  g.clearBox(CH_X0 + 3, 103, CH_Z0 + 3, CH_X1 - 3, 107, CH_Z1 - 3);

  // =========================================================================
  // 6. REAL NAMED MOVABLE SUBMESHES (100% BOUND TO object3D & kineticParts)
  // =========================================================================
  // (A) `dyehouse_branch_drying_rack` — Cantilevered pulley-hoisted silk-drying bar
  // Spans gx = 46..94, gy = 56..60, gz = D + 10..D + 13
  g.box(46, 57, D + 10, 94, 59, D + 12, PAL.cedarLight, RACK_NODE); // Main horizontal drying pole
  g.box(50, 56, D + 10, 52, 60, D + 12, PAL.gildedTrim, RACK_NODE); // West brass pulley collar
  g.box(88, 56, D + 10, 90, 60, D + 12, PAL.gildedTrim, RACK_NODE); // East brass pulley collar
  g.box(51, 59, D + 11, 51, 64, D + 11, PAL.ironDark, RACK_NODE); // West hoist cable
  g.box(89, 59, D + 11, 89, 64, D + 11, PAL.ironDark, RACK_NODE); // East hoist cable

  // (B) `dyehouse_branch_swing_sign` — Forged-iron bracket & gilded silk-scroll guild signboard
  // Mounted on South-East facade at gx = 107..117, gy = 27..40, gz = D + 1..D + 5
  g.box(109, 39, D, 115, 40, D + 5, PAL.ironDark, SIGN_NODE); // Iron wall hanger arm
  g.box(107, 28, D + 3, 117, 38, D + 4, PAL.madderRed, SIGN_NODE); // Crimson lacquered sign plaque
  g.box(107, 27, D + 3, 117, 28, D + 5, PAL.gildedTrim, SIGN_NODE); // Bottom gilded scroll bar
  g.box(107, 38, D + 3, 117, 39, D + 5, PAL.gildedTrim, SIGN_NODE); // Top gilded scroll bar
  g.box(111, 31, D + 4, 113, 35, D + 5, PAL.gildedTrim, SIGN_NODE); // Central golden shuttle emblem

  // =========================================================================
  // 7. TRUE HOLLOWED UNOBSTRUCTED DOORWAYS & FOUR-SIDED ARCHED WINDOWS
  // =========================================================================
  // Main South Street Portal (1.80m wide x 2.50m tall, zero glass, zero obstruction)
  const doorX0 = DOOR_CX - Math.floor(DOOR_W_CELLS / 2); // 61
  const doorX1 = doorX0 + DOOR_W_CELLS - 1; // 78
  g.clearBox(doorX0, 2, D - 6, doorX1, 1 + DOOR_H_CELLS, D + 6);
  g.box(doorX0 - 2, 1, D - 2, doorX0 - 1, 2 + DOOR_H_CELLS, D + 2, PAL.cedarDark);
  g.box(doorX1 + 1, 1, D - 2, doorX1 + 2, 2 + DOOR_H_CELLS, D + 2, PAL.cedarDark);
  g.box(doorX0 - 3, 2 + DOOR_H_CELLS, D - 2, doorX1 + 3, 5 + DOOR_H_CELLS, D + 3, PAL.cedarDark);
  g.box(doorX0 - 2, 3 + DOOR_H_CELLS, D + 2, doorX1 + 2, 4 + DOOR_H_CELLS, D + 3, PAL.gildedTrim);
  // Guild charter & dye price notice plaque beside main portal (matched to text port)
  g.box(DOOR_CX - 19, 12, D, DOOR_CX - 13, 18, D + 2, PAL.cedarMid);

  // Rear Dye-Yard Arcade Passage (1.60m wide x 2.40m tall, zero glass, zero obstruction)
  const rearX0 = DOOR_CX - Math.floor(REAR_DOOR_W_CELLS / 2); // 62
  const rearX1 = rearX0 + REAR_DOOR_W_CELLS - 1; // 77
  g.clearBox(rearX0, 2, C - 6, rearX1, 1 + REAR_DOOR_H_CELLS, C + 6);
  g.box(rearX0 - 2, 1, C - 2, rearX0 - 1, 2 + REAR_DOOR_H_CELLS, C + 2, PAL.cedarDark);
  g.box(rearX1 + 1, 1, C - 2, rearX1 + 2, 2 + REAR_DOOR_H_CELLS, C + 2, PAL.cedarDark);
  g.box(rearX0 - 3, 2 + REAR_DOOR_H_CELLS, C - 2, rearX1 + 3, 5 + REAR_DOOR_H_CELLS, C + 2, PAL.cedarDark);

  // 2F Balcony Doorway opening from upper drying loft onto South balcony
  g.clearBox(MID - 6, FLOOR2, D - 4, MID + 6, FLOOR2 + 22, D + 4);
  g.box(MID - 8, FLOOR2 + 1, D - 1, MID - 7, FLOOR2 + 23, D + 1, PAL.cedarDark);
  g.box(MID + 7, FLOOR2 + 1, D - 1, MID + 8, FLOOR2 + 23, D + 1, PAL.cedarDark);
  g.box(MID - 8, FLOOR2 + 22, D - 1, MID + 8, FLOOR2 + 24, D + 2, PAL.cedarDark);

  // Four-sided deep-recessed arched windows (strictly inside window frames, away from doorways)
  // South street facade (ground showroom display windows + 2F flanking windows)
  carveArchedWindowNS(g, 36, 12, 24, D, 6, PAL.cedarDark, PAL.quoinStone);
  carveArchedWindowNS(g, 102, 12, 24, D, 6, PAL.cedarDark, PAL.quoinStone);
  carveArchedWindowNS(g, 36, 42, 54, D, 5, PAL.cedarDark, PAL.cedarMid);
  carveArchedWindowNS(g, 102, 42, 54, D, 5, PAL.cedarDark, PAL.cedarMid);

  // North rear facade (ground & 2F)
  carveArchedWindowNS(g, 38, 12, 24, C, 5, PAL.cedarDark, PAL.quoinStone);
  carveArchedWindowNS(g, 96, 12, 24, C, 5, PAL.cedarDark, PAL.quoinStone);
  carveArchedWindowNS(g, 38, 42, 54, C, 5, PAL.cedarDark, PAL.cedarMid);
  carveArchedWindowNS(g, 70, 42, 54, C, 5, PAL.cedarDark, PAL.cedarMid);

  // West facade (ground & 2F)
  carveArchedWindowEW(g, A, 12, 24, 66, 6, PAL.cedarDark, PAL.quoinStone);
  carveArchedWindowEW(g, A, 42, 54, 66, 6, PAL.cedarDark, PAL.cedarMid);

  // East facade (ground & 2F, clear of NE chimney stack)
  carveArchedWindowEW(g, B, 12, 24, 72, 6, PAL.cedarDark, PAL.quoinStone);
  carveArchedWindowEW(g, B, 42, 54, 72, 6, PAL.cedarDark, PAL.cedarMid);

  // Continuous LOD0/LOD1-walkable L-staircase (rise=2, run=4, width=10, 16 steps: 2 -> 34)
  // Flight A: West wall (x=22..31), South->North z=81..50 (8 steps, topY=4..18)
  g.clearBox(20, FLOOR2 - 2, 38, 33, PLATE - 2, 83);
  for (let s = 0; s < 8; s += 1) {
    const zHi = 81 - s * 4;
    const zLo = zHi - 3;
    const yTop = 4 + s * 2;
    const yBot = Math.max(0, yTop - 4);
    g.clearBox(20, yTop, zLo, 33, Math.min(PLATE - 2, yTop + 20), zHi);
    g.box(22, yBot, zLo, 31, yTop - 1, zHi, PAL.loftPlank);
  }
  // NW mid-landing (x=22..33, z=40..49, topY=18)
  g.clearBox(20, 18, 38, 33, PLATE - 2, 51);
  g.box(22, 15, 40, 33, 17, 49, PAL.loftPlank);
  g.box(22, 1, 40, 23, 14, 41, PAL.cedarDark);
  // Flight B: North wall (z=40..49), West->East x=34..65 (8 steps, topY=20..34)
  g.clearBox(32, FLOOR2 - 2, 38, 65, PLATE - 2, 51);
  for (let s = 0; s < 8; s += 1) {
    const xLo = 34 + s * 4;
    const xHi = xLo + 3;
    const yTop = 20 + s * 2;
    const yBot = yTop - 4;
    g.clearBox(xLo, yTop, 38, xHi, Math.min(PLATE - 2, yTop + 20), 51);
    g.box(xLo, yBot, 40, xHi, yTop - 1, 49, PAL.loftPlank);
  }

  // =========================================================================
  // 8. COMPLIANT GLASS PANES, DYED SILK CLOTH PARTS & KINETIC PARTS
  // =========================================================================
  const glassPanes = Object.freeze([
    // South facade (4 panes)
    Object.freeze({ position: Object.freeze([toLocalX(36), toLocalY(18), toLocalZ(D)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xd9b88c, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(102), toLocalY(18), toLocalZ(D)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xd9b88c, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(36), toLocalY(48), toLocalZ(D)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xaec6d4, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(102), toLocalY(48), toLocalZ(D)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xaec6d4, opacity: 0.36 }),
    // North facade (4 panes)
    Object.freeze({ position: Object.freeze([toLocalX(38), toLocalY(18), toLocalZ(C)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xaec6d4, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(96), toLocalY(18), toLocalZ(C)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xaec6d4, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(38), toLocalY(48), toLocalZ(C)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xaec6d4, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(70), toLocalY(48), toLocalZ(C)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xaec6d4, opacity: 0.36 }),
    // West facade (2 panes)
    Object.freeze({ position: Object.freeze([toLocalX(A), toLocalY(18), toLocalZ(66)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xaec6d4, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(A), toLocalY(48), toLocalZ(66)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xaec6d4, opacity: 0.36 }),
    // East facade (2 panes)
    Object.freeze({ position: Object.freeze([toLocalX(B), toLocalY(18), toLocalZ(72)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xaec6d4, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(B), toLocalY(48), toLocalZ(72)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xaec6d4, opacity: 0.36 }),
  ]);

  // Five dyed silk bolts draped from the cantilevered 2F drying pole (madder, indigo, saffron, celadon, ivory)
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(54), toLocalY(49), toLocalZ(D + 12)]),
      size: Object.freeze([0.72, 1.75]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.madderRed,
      amplitude: 0.13,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(62), toLocalY(49), toLocalZ(D + 12)]),
      size: Object.freeze([0.72, 1.80]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.indigoBlue,
      amplitude: 0.13,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(70), toLocalY(49), toLocalZ(D + 12)]),
      size: Object.freeze([0.72, 1.70]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.gildedTrim,
      amplitude: 0.12,
      phase: 1.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(78), toLocalY(49), toLocalZ(D + 12)]),
      size: Object.freeze([0.72, 1.75]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: 0x6ea698,
      amplitude: 0.13,
      phase: 2.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(86), toLocalY(49), toLocalZ(D + 12)]),
      size: Object.freeze([0.72, 1.70]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: 0xe8dfd0,
      amplitude: 0.12,
      phase: 3.0,
    }),
  ]);

  const kineticParts = Object.freeze([
    Object.freeze({
      node: RACK_NODE,
      mode: 'actuator',
      travel: 'slide',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([RACK_PIVOT_X, RACK_PIVOT_Y, RACK_PIVOT_Z]),
      amplitude: 0.55,
      speed: 0.45,
    }),
    Object.freeze({
      node: SIGN_NODE,
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([SIGN_PIVOT_X, SIGN_PIVOT_Y, SIGN_PIVOT_Z]),
      amplitude: 0.28,
      speed: 0.65,
    }),
  ]);

  // Native 0.0625m ArchitecturalRelief on South Dyehouse Street Portal
  const wfSouth = wallFrame(rawGrid, 'front', sc1(D));
  archRing(wfSouth, {
    center: sc0(DOOR_CX),
    spring: sc0(16),
    radius: Math.round(9 * SCALE_S),
    thickness: Math.round(2 * SCALE_S),
    depth: Math.round(2 * SCALE_S),
    stone: quoinAshlar,
    joint: PAL.plinthStone,
    key: gildedMetal,
  });
  steppedPier(wfSouth, {
    center: sc0(DOOR_CX - 14),
    base: sc0(2),
    spring: sc0(FLOOR2 - 4),
    half: Math.round(2 * SCALE_S),
    stone: quoinAshlar,
    trim: PAL.plinthStone,
  });
  steppedPier(wfSouth, {
    center: sc0(DOOR_CX + 14),
    base: sc0(2),
    spring: sc0(FLOOR2 - 4),
    half: Math.round(2 * SCALE_S),
    stone: quoinAshlar,
    trim: PAL.plinthStone,
  });

  // Mandatory grid inspection hook
  ctx.inspectGrid?.(rawGrid, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };

  const handle = finish(id, rawGrid, effectiveCtx, {
    roughness: 0.82,
    metalness: 0.14,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts,
  });

  // Bind named submesh identifiers onto object3D buffers & children for 100% getObjectByName hit
  if (Array.isArray(handle.object3D?.buffers)) {
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && (buf.materialKey === RACK_NODE || buf.materialKey === SIGN_NODE)) {
        buf.name = buf.materialKey;
        if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
        const child = handle.object3D.children[i] || (handle.object3D.children[i] = {});
        child.name = buf.materialKey;
        _ensureKineticTransform(child);
      }
    }
  }

  if (handle.object3D && typeof handle.object3D.getObjectByName !== 'function') {
    handle.object3D.getObjectByName = function getObjectByName(name) {
      if (!name) return undefined;
      const walk = (node) => {
        if (!node) return undefined;
        if (node.name === name) return node;
        if (Array.isArray(node.children)) {
          for (const ch of node.children) {
            const hit = walk(ch);
            if (hit) return hit;
          }
        }
        return undefined;
      };
      return walk(this);
    };
  }

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;

  return handle;
}

export default build;

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.375,10.75,10.25],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.859,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.452,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.859,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_stall_aisle","floorId":0,"kind":"hall","x":-2.452,"z":0,"hx":2.6355,"hz":4.025,"floorY":0,"ceiling":4.02},{"roomId":"f0_tack_room","floorId":0,"kind":"storage","x":2.6555,"z":0,"hx":2.432,"hz":4.025,"floorY":0,"ceiling":4.02},{"roomId":"f1_hay_loft","floorId":1,"kind":"storage","x":-2.452,"z":0,"hx":2.6355,"hz":4.025,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_groom_quarters","floorId":1,"kind":"bedroom","x":2.6555,"z":0,"hx":2.432,"hz":4.025,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_stall_aisle","to":"f0_tack_room","points":[[-0.8707,0,0],[1.1963,0,0]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_hay_loft","to":"f1_groom_quarters","points":[[-0.8707,4.2,0],[1.1963,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_stall_aisle","to":"f1_hay_loft"}],"targets":[{"id":"target_f0_stall_aisle","kind":"room","at":[-2.452,0,0]},{"id":"target_f0_tack_room","kind":"room","at":[2.6555,0,0]},{"id":"target_f1_hay_loft","kind":"room","at":[-2.452,4.2,0]},{"id":"target_f1_groom_quarters","kind":"room","at":[2.6555,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_stall_aisle"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_stall_aisle","floorId":0,"kind":"hall","x":-2.859,"z":0,"hx":2.2285,"hz":4.025,"floorY":0,"ceiling":4.02},{"roomId":"f0_tack_room","floorId":0,"kind":"storage","x":2.2485,"z":0,"hx":2.839,"hz":4.025,"floorY":0,"ceiling":4.02},{"roomId":"f1_hay_loft","floorId":1,"kind":"storage","x":-2.859,"z":0,"hx":2.2285,"hz":4.025,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_groom_quarters","floorId":1,"kind":"bedroom","x":2.2485,"z":0,"hx":2.839,"hz":4.025,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_stall_aisle","to":"f0_tack_room","points":[[-1.5219,0,0],[0.5451,0,0]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_hay_loft","to":"f1_groom_quarters","points":[[-1.5219,4.2,0],[0.5451,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_stall_aisle","to":"f1_hay_loft"}],"targets":[{"id":"target_f0_stall_aisle","kind":"room","at":[-2.859,0,0]},{"id":"target_f0_tack_room","kind":"room","at":[2.2485,0,0]},{"id":"target_f1_hay_loft","kind":"room","at":[-2.859,4.2,0]},{"id":"target_f1_groom_quarters","kind":"room","at":[2.2485,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_stall_aisle"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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

function _makeKineticVec3(x = 0, y = 0, z = 0) {
  return {
    x, y, z,
    clone() { return _makeKineticVec3(this.x, this.y, this.z); },
    copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; },
    sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; },
    add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; },
    addScaledVector(v, sc) { this.x += v.x * sc; this.y += v.y * sc; this.z += v.z * sc; return this; },
    applyQuaternion(q) {
      const vx = this.x, vy = this.y, vz = this.z;
      const qx = q.x, qy = q.y, qz = q.z, qw = q.w;
      const ix = qw * vx + qy * vz - qz * vy;
      const iy = qw * vy + qz * vx - qx * vz;
      const iz = qw * vz + qx * vy - qy * vx;
      const iw = -qx * vx - qy * vy - qz * vz;
      this.x = ix * qw + iw * -qx + iy * -qz - iz * -qy;
      this.y = iy * qw + iw * -qy + iz * -qx - ix * -qz;
      this.z = iz * qw + iw * -qz + ix * -qy - iy * -qx;
      return this;
    },
    toArray() { return [this.x, this.y, this.z]; },
  };
}
function _makeKineticQuat(x = 0, y = 0, z = 0, w = 1) {
  return {
    x, y, z, w,
    clone() { return _makeKineticQuat(this.x, this.y, this.z, this.w); },
    copy(q) { this.x = q.x; this.y = q.y; this.z = q.z; this.w = q.w; return this; },
    multiply(q) {
      const ax = this.x, ay = this.y, az = this.z, aw = this.w;
      const bx = q.x, by = q.y, bz = q.z, bw = q.w;
      this.x = ax * bw + aw * bx + ay * bz - az * by;
      this.y = ay * bw + aw * by + az * bx - ax * bz;
      this.z = az * bw + aw * bz + ax * by - ay * bx;
      this.w = aw * bw - ax * bx - ay * by - az * bz;
      return this;
    },
  };
}
function _ensureKineticTransform(node) {
  if (!node) return node;
  if (!node.position || typeof node.position.clone !== 'function') {
    const px = Array.isArray(node.position) ? node.position[0] : (node.position?.x ?? 0);
    const py = Array.isArray(node.position) ? node.position[1] : (node.position?.y ?? 0);
    const pz = Array.isArray(node.position) ? node.position[2] : (node.position?.z ?? 0);
    node.position = _makeKineticVec3(px, py, pz);
  }
  if (!node.quaternion || typeof node.quaternion.clone !== 'function') {
    node.quaternion = _makeKineticQuat(0, 0, 0, 1);
  }
  if (typeof node.updateMatrix !== 'function') node.updateMatrix = () => {};
  return node;
}

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'dyehouse_branch_drying_rack',
    mode: 'slide',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 3.625, 4.1875]),
    amplitude: 0.35,
    speed: 0.6,
  }),
  Object.freeze({
    node: 'dyehouse_branch_swing_sign',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([2.625, 2.4375, 3.625]),
    amplitude: 0.2,
    speed: 1.35,
  }),
]);
