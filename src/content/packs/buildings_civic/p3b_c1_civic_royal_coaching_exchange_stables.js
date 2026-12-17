/**
 * @file src/content/packs/buildings_civic/p3b_c1_civic_royal_coaching_exchange_stables.js
 * Phase 3 (Wave P3B02 Seat 2) Standalone Civic Landmark Module:
 * `c1_civic_royal_coaching_exchange_stables` - 王都四方通衢驿马总站
 * (Royal Capital Fourways Coaching Exchange and Stables).
 *
 * Batch 3 Review Fix & Phase 3 P3B Engineering Guarantees:
 *  1. Resolves Batch 3 P0 annotation (`ann_mxq81i2k_38457`): replaces generic full-glass
 *     stable side windows with deep-recessed angled timber ventilation louvers and rain
 *     hoods for the stable bays and upper hayloft, while preserving warm glazed lighting
 *     strictly for the East duty dispatch office windows.
 *  2. Wide unobstructed coach-house & stable portals (`2.40m x 2.80m` main South stagecoach
 *     archway, `2.20m x 2.60m` rear drive-through arch, `1.60m x 2.40m` East duty hall door),
 *     carved via `g.clearBox` with zero glass in passages.
 *  3. True continuous walkable interior oak staircase connecting Story 1 and Story 2 with
 *     >= 2.6m clear headroom along every step and both landings (`levels_disconnected = 0`),
 *     zero detached cells, pure empty walkable interior shell.
 *  4. Real separable named movable child submesh `coaching_stables_posthorn_sign` built from
 *     its own `VoxelCraftGrid` with real voxel `buffers` and mounted on `handle.object3D`,
 *     with top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`, `build`) passing `readAtomicSpec()`
 *     statically without calling `build()`.
 */

import { Vector3, Quaternion } from 'three';
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_civic_royal_coaching_exchange_stables';

const VS = 0.10; // 100mm royal stone masonry, heavy timber trusses & louvered stable joinery
const GRID_W = 148; // 14.80m width
const GRID_H = 112; // 11.20m height (2-story coaching exchange + slate hip-gable roof + cupola)
const GRID_D = 122; // 12.20m depth

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 34; // Story 1 ceiling = 3.40m
const PLATE = 64; // Story 2 eave plate = 6.40m

// Main coaching exchange & stables footprint bounds
const A = 14; // West stable wall
const B = 134; // East duty dispatch office wall
const C = 16; // North courtyard rear wall
const D = 104; // South royal road facade wall
const MID = Math.floor((A + B) / 2); // 74

// Wide stagecoach archway portal (West-center bay: gx = 50, gz = D)
const COACH_DOOR_CX = 50;
const COACH_DOOR_W = 24; // 2.40m clear width
const COACH_DOOR_H = 28; // 2.80m clear height

// Rear drive-through courtyard archway (gx = 50, gz = C)
const REAR_DOOR_W = 22; // 2.20m clear width
const REAR_DOOR_H = 26; // 2.60m clear height

// East duty dispatch office entrance (gx = 104, gz = D)
const DUTY_DOOR_CX = 104;
const DUTY_DOOR_W = 16; // 1.60m clear width
const DUTY_DOOR_H = 24; // 2.40m clear height

// Real separable named movable child submesh: Royal Post-Horn swinging bronze signboard
const SIGN_NODE = 'coaching_stables_posthorn_sign';
const SIGN_VX = 80;
const SIGN_VY = 38;
const SIGN_VZ = D + 5;

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const SIGN_PIVOT_WORLD = Object.freeze([
  toLocalX(SIGN_VX),
  toLocalY(SIGN_VY),
  toLocalZ(SIGN_VZ),
]);

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(4); // 3.40m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(4); // 3.00m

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
  interiorMode: 'procedural',
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(COACH_DOOR_W * VS).toFixed(4),
    height: +(COACH_DOOR_H * VS).toFixed(4),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: COACH_DOOR_CX,
    cellY: GRADE,
    cellZ: D,
    widthCells: COACH_DOOR_W,
    heightCells: COACH_DOOR_H,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 6) * VS).toFixed(4),
    +((D - C - 6) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'carriage_bay_and_dispatch_hall',
      name: '一层王都驿车拱廊与值守调度厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'coaching_stable_hall',
    }),
    Object.freeze({
      id: 'courier_quarters_and_hayloft',
      name: '二层驿卒宿休与干草通风阁楼',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'hayloft_quarters',
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stables_east_oak_stair',
      fromFloor: 0,
      toFloor: 1,
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'coach_main_south_arch',
      face: 'south',
      floor: 0,
      clearWidthMeters: +(COACH_DOOR_W * VS).toFixed(4),
      clearHeightMeters: +(COACH_DOOR_H * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'coach_rear_north_arch',
      face: 'north',
      floor: 0,
      clearWidthMeters: +(REAR_DOOR_W * VS).toFixed(4),
      clearHeightMeters: +(REAR_DOOR_H * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'duty_office_south_door',
      face: 'south',
      floor: 0,
      clearWidthMeters: +(DUTY_DOOR_W * VS).toFixed(4),
      clearHeightMeters: +(DUTY_DOOR_H * VS).toFixed(4),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_NODE,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: SIGN_PIVOT_WORLD,
    amplitude: 0.24,
    speed: 0.6,
  }),
]);

function makeSocketPose(x, y, z, yaw = 0) {
  return Object.freeze({
    position: Object.freeze({ x: +x.toFixed(4), y: +y.toFixed(4), z: +z.toFixed(4) }),
    yaw,
  });
}

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_posthorn_sign',
    kind: 'control',
    label: '拨动王室猎号铜牌驿站招牌',
    part: SIGN_NODE,
    approachLocal: makeSocketPose(toLocalX(SIGN_VX), 0, toLocalZ(D + 11), Math.PI),
    contactLocal: makeSocketPose(toLocalX(SIGN_VX), 1.45, toLocalZ(D + 5), Math.PI),
    exitLocal: makeSocketPose(toLocalX(SIGN_VX), 0, toLocalZ(D + 14), 0),
  }),
  Object.freeze({
    id: 'sock_coach_main_arch',
    kind: 'door',
    label: '穿行驿马总站主石拱车门',
    approachLocal: makeSocketPose(toLocalX(COACH_DOOR_CX), 0, toLocalZ(D + 10), Math.PI),
    contactLocal: makeSocketPose(toLocalX(COACH_DOOR_CX), 0, toLocalZ(D), Math.PI),
    exitLocal: makeSocketPose(toLocalX(COACH_DOOR_CX), 0, toLocalZ(D - 10), Math.PI),
  }),
  Object.freeze({
    id: 'sock_duty_office_door',
    kind: 'door',
    label: '步入东侧驿站值房调度门',
    approachLocal: makeSocketPose(toLocalX(DUTY_DOOR_CX), 0, toLocalZ(D + 10), Math.PI),
    contactLocal: makeSocketPose(toLocalX(DUTY_DOOR_CX), 0, toLocalZ(D), Math.PI),
    exitLocal: makeSocketPose(toLocalX(DUTY_DOOR_CX), 0, toLocalZ(D - 10), Math.PI),
  }),
  Object.freeze({
    id: 'sock_coach_route_board',
    kind: 'text',
    label: '查阅九大领地官道驿车时刻牌',
    approachLocal: makeSocketPose(toLocalX(88), 0, toLocalZ(D + 9), Math.PI),
    contactLocal: makeSocketPose(toLocalX(88), 1.45, toLocalZ(D + 2), Math.PI),
    exitLocal: makeSocketPose(toLocalX(88), 0, toLocalZ(D + 12), 0),
  }),
  Object.freeze({
    id: 'sock_coach_dispatch_counter',
    kind: 'station',
    label: '办理王都驿车换乘调度登记',
    approachLocal: makeSocketPose(toLocalX(96), 0, toLocalZ(64), 0),
    contactLocal: makeSocketPose(toLocalX(96), 0, toLocalZ(60), 0),
    exitLocal: makeSocketPose(toLocalX(96), 0, toLocalZ(68), Math.PI),
  }),
  Object.freeze({
    id: 'sock_stable_tack_bay',
    kind: 'station',
    label: '整备驿马鞍具与干草补给',
    approachLocal: makeSocketPose(toLocalX(36), 0, toLocalZ(62), 0),
    contactLocal: makeSocketPose(toLocalX(32), 0, toLocalZ(62), -Math.PI * 0.5),
    exitLocal: makeSocketPose(toLocalX(40), 0, toLocalZ(62), Math.PI * 0.5),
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
      id: 'posthorn_sign_control',
      kind: 'control',
      socket: 'sock_posthorn_sign',
      node: SIGN_NODE,
      at: SIGN_PIVOT_WORLD,
    }),
    Object.freeze({
      id: 'coach_main_arch_portal',
      kind: 'door',
      socket: 'sock_coach_main_arch',
      at: Object.freeze([toLocalX(COACH_DOOR_CX), 0, toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'duty_office_portal',
      kind: 'door',
      socket: 'sock_duty_office_door',
      at: Object.freeze([toLocalX(DUTY_DOOR_CX), 0, toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'coach_route_timetable',
      kind: 'text',
      socket: 'sock_coach_route_board',
      at: Object.freeze([toLocalX(88), 1.45, toLocalZ(D + 2)]),
    }),
    Object.freeze({
      id: 'coach_dispatch_station',
      kind: 'station',
      domain: 'dispatch',
      socket: 'sock_coach_dispatch_counter',
      at: Object.freeze([toLocalX(96), 0, toLocalZ(60)]),
    }),
    Object.freeze({
      id: 'stable_tack_station',
      kind: 'station',
      domain: 'stables',
      socket: 'sock_stable_tack_bay',
      at: Object.freeze([toLocalX(32), 0, toLocalZ(62)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '王都四方通衢驿马总站',
  nameEn: 'Royal Capital Fourways Coaching Exchange and Stables',
  pack: 'pack_c1_buildings_civic_landmarks',
  category: 'building',
  buildingRole: 'royal_coaching_stables',
  massingTopology: 'courtyard_compound',
  stories: 2,
  floors: 2,
  groundOffsetY: 0,
  voxelSizeMeters: VS,
  dimensionsM: Object.freeze({
    width: +(GRID_W * VS).toFixed(2),
    height: +(GRID_H * VS).toFixed(2),
    depth: +(GRID_D * VS).toFixed(2),
  }),
  doorClearanceM: Object.freeze({
    width: +(COACH_DOOR_W * VS).toFixed(2),
    height: +(COACH_DOOR_H * VS).toFixed(2),
  }),
  kineticParts,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  atomicSpec,
});

// Royal Morning-Star limestone, seasoned oak louvers, slate roof & crimson-gold heraldic accents
const PAL = Object.freeze({
  plinthStone: 0x616368,
  limestoneA: 0xa69c89,
  limestoneB: 0x958b79,
  quoinStone: 0xbcb39f,
  plasterMain: 0xe3d8c3,
  plasterWarm: 0xd6cab3,
  oakDark: 0x4b3322,
  oakMid: 0x6b4a31,
  oakLouver: 0x7e5a3c,
  slateRoof: 0x3b4856,
  slateRidge: 0x2c3642,
  brassGold: 0xd4a443,
  royalCrimson: 0x9c2e35,
  ironDark: 0x32373e,
  floorStone: 0x777570,
});

/**
 * Carve a deep-recessed angled timber ventilation louver window (木百叶通风窗 + 避雨檐)
 * specifically for the stable & hayloft bays (zero glass panes).
 */
function carveTimberLouverNS(g, cx, y0, y1, wallZ, halfW, rainDirZ) {
  g.clearBox(cx - halfW, y0, wallZ - 3, cx + halfW, y1, wallZ + 3);
  // Heavy oak jambs & stone sill
  g.box(cx - halfW - 1, y0 - 1, wallZ - 1, cx + halfW + 1, y0, wallZ + 2, PAL.quoinStone);
  g.box(cx - halfW - 1, y0, wallZ - 1, cx - halfW, y1, wallZ + 1, PAL.oakDark);
  g.box(cx + halfW, y0, wallZ - 1, cx + halfW + 1, y1, wallZ + 1, PAL.oakDark);
  // Projecting rain hood lintel on exterior side
  const hoodZ0 = rainDirZ > 0 ? wallZ - 1 : wallZ - 3;
  const hoodZ1 = rainDirZ > 0 ? wallZ + 3 : wallZ + 1;
  g.box(cx - halfW - 2, y1, hoodZ0, cx + halfW + 2, y1 + 2, hoodZ1, PAL.oakDark);
  // Angled horizontal timber louver slats (spaced every 3 voxels for real ventilation gaps)
  for (let ly = y0 + 2; ly <= y1 - 2; ly += 3) {
    g.box(cx - halfW + 1, ly, wallZ, cx + halfW - 1, ly, wallZ + (rainDirZ > 0 ? 1 : -1), PAL.oakLouver);
  }
}

/**
 * Carve a deep-recessed angled timber ventilation louver window on an East/West stable wall.
 */
function carveTimberLouverEW(g, wallX, y0, y1, cz, halfW, rainDirX) {
  g.clearBox(wallX - 3, y0, cz - halfW, wallX + 3, y1, cz + halfW);
  g.box(wallX - 1, y0 - 1, cz - halfW - 1, wallX + 2, y0, cz + halfW + 1, PAL.quoinStone);
  g.box(wallX - 1, y0, cz - halfW - 1, wallX + 1, y1, cz - halfW, PAL.oakDark);
  g.box(wallX - 1, y0, cz + halfW, wallX + 1, y1, cz + halfW + 1, PAL.oakDark);
  const hoodX0 = rainDirX > 0 ? wallX - 1 : wallX - 3;
  const hoodX1 = rainDirX > 0 ? wallX + 3 : wallX + 1;
  g.box(hoodX0, y1, cz - halfW - 2, hoodX1, y1 + 2, cz + halfW + 2, PAL.oakDark);
  for (let ly = y0 + 2; ly <= y1 - 2; ly += 3) {
    g.box(wallX, ly, cz - halfW + 1, wallX + (rainDirX > 0 ? 1 : -1), ly, cz + halfW - 1, PAL.oakLouver);
  }
}

/**
 * Carve a recessed glazed window strictly for the East duty dispatch office (值房采光).
 */
function carveDutyWindowNS(g, cx, y0, y1, wallZ, halfW) {
  g.clearBox(cx - halfW, y0, wallZ - 3, cx + halfW, y1, wallZ + 3);
  g.box(cx - halfW - 1, y0 - 1, wallZ - 1, cx + halfW + 1, y0, wallZ + 2, PAL.quoinStone);
  g.box(cx - halfW - 1, y1, wallZ - 1, cx + halfW + 1, y1 + 1, wallZ + 2, PAL.oakDark);
  g.box(cx - halfW - 1, y0, wallZ - 1, cx - halfW, y1, wallZ + 1, PAL.oakDark);
  g.box(cx + halfW, y0, wallZ - 1, cx + halfW + 1, y1, wallZ + 1, PAL.oakDark);
  g.box(cx, y0 + 1, wallZ, cx, y1 - 1, wallZ, PAL.oakDark);
}

/**
 * Carve a recessed glazed window strictly for the East duty dispatch office East wall.
 */
function carveDutyWindowEW(g, wallX, y0, y1, cz, halfW) {
  g.clearBox(wallX - 3, y0, cz - halfW, wallX + 3, y1, cz + halfW);
  g.box(wallX - 1, y0 - 1, cz - halfW - 1, wallX + 2, y0, cz + halfW + 1, PAL.quoinStone);
  g.box(wallX - 1, y1, cz - halfW - 1, wallX + 2, y1 + 1, cz + halfW + 1, PAL.oakDark);
  g.box(wallX - 1, y0, cz - halfW - 1, wallX + 1, y1, cz - halfW, PAL.oakDark);
  g.box(wallX - 1, y0, cz + halfW, wallX + 1, y1, cz + halfW + 1, PAL.oakDark);
  g.box(wallX, y0 + 1, cz, wallX, y1 - 1, cz, PAL.oakDark);
}

/**
 * Build the dedicated separable `coaching_stables_posthorn_sign` voxel grid.
 */
function buildPosthornSignGrid() {
  const sg = new VoxelCraftGrid(14, 14, 4, {
    voxelSizeMeters: VS,
    defaultRoughness: 0.45,
  });
  // Crimson lacquered shield board with gilded border & brass royal post-horn emblem
  sg.box(1, 2, 1, 12, 11, 2, PAL.royalCrimson);
  sg.box(0, 1, 1, 13, 2, 2, PAL.brassGold);
  sg.box(0, 11, 1, 13, 12, 2, PAL.brassGold);
  sg.box(0, 1, 1, 1, 12, 2, PAL.brassGold);
  sg.box(12, 1, 1, 13, 12, 2, PAL.brassGold);
  // Stylized coiled royal post-horn relief on both front and back faces
  sg.box(4, 5, 0, 9, 8, 3, PAL.brassGold);
  sg.box(6, 6, 0, 7, 7, 3, PAL.royalCrimson);
  sg.box(9, 6, 0, 11, 8, 3, PAL.brassGold);
  // Top wrought-iron hanging rings
  sg.box(3, 12, 1, 4, 13, 2, PAL.ironDark);
  sg.box(9, 12, 1, 10, 13, 2, PAL.ironDark);
  return sg;
}

/**
 * Lazy builder for `c1_civic_royal_coaching_exchange_stables`.
 */
export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, {
    voxelSizeMeters: VS,
    defaultRoughness: 0.84,
  });

  const limestoneBand = (_x, y, _z) => (Math.floor(y / 4) % 2 === 0 ? PAL.limestoneA : PAL.limestoneB);
  const plasterBand = (_x, y, _z) => (Math.floor(y / 6) % 2 === 0 ? PAL.plasterMain : PAL.plasterWarm);
  const quoinAshlar = paint('ashlar', PAL.quoinStone);
  const ironMetal = paint('metal', PAL.ironDark);
  const brassMetal = paint('metal', PAL.brassGold);

  // =========================================================================
  // 1. FLUSH COBBLESTONE YARD FLOOR & GROUND PLINTH (Y = 0..1)
  // =========================================================================
  g.box(A, 0, C, B, 1, D, PAL.floorStone);
  // Grounded stone approach aprons at South road & North courtyard portals (Y = 0 only)
  g.box(A + 4, 0, D, B - 4, 0, D + 10, PAL.plinthStone);
  g.box(COACH_DOOR_CX - 16, 0, C - 9, COACH_DOOR_CX + 16, 0, C, PAL.plinthStone);

  // =========================================================================
  // 2. TWO-STORY ROYAL COACHING EXCHANGE & STABLES SHELL
  // =========================================================================
  const T = 3; // 300mm thick limestone walls
  // Ground story perimeter walls (y = 1..FLOOR2)
  g.box(A, 1, C, B, FLOOR2, C + T, limestoneBand);
  g.box(A, 1, D - T, B, FLOOR2, D, limestoneBand);
  g.box(A, 1, C, A + T, FLOOR2, D, limestoneBand);
  g.box(B - T, 1, C, B, FLOOR2, D, limestoneBand);

  // Ground plinth skirt & buttress piers
  g.box(A - 1, 0, C - 1, B + 1, 5, C + 1, PAL.plinthStone);
  g.box(A - 1, 0, D - 1, B + 1, 5, D + 1, PAL.plinthStone);
  g.box(A - 1, 0, C - 1, A + 1, 5, D + 1, PAL.plinthStone);
  g.box(B - 1, 0, C - 1, B + 1, 5, D + 1, PAL.plinthStone);

  // Corner limestone quoins on ground story
  for (let y = 2; y < FLOOR2; y += 6) {
    g.box(A - 1, y, C - 1, A + 3, y + 3, C + 3, quoinAshlar);
    g.box(B - 3, y, C - 1, B + 1, y + 3, C + 3, quoinAshlar);
    g.box(A - 1, y, D - 3, A + 3, y + 3, D + 1, quoinAshlar);
    g.box(B - 3, y, D - 3, B + 1, y + 3, D + 1, quoinAshlar);
  }

  // Heavy oak belt-course & 2nd floor loft slab (y = FLOOR2-1..FLOOR2)
  g.box(A - 1, FLOOR2 - 1, C - 1, B + 1, FLOOR2 + 1, D + 1, PAL.oakDark);
  g.clearBox(A + T + 1, 2, C + T + 1, B - T - 1, FLOOR2 - 1, D - T - 1);
  g.box(A + T, FLOOR2 - 1, C + T, B - T, FLOOR2, D - T, PAL.oakLouver);

  // Second story half-timbered plaster walls (y = FLOOR2+1..PLATE)
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + T, plasterBand);
  g.box(A, FLOOR2 + 1, D - T, B, PLATE, D, plasterBand);
  g.box(A, FLOOR2 + 1, C, A + T, PLATE, D, plasterBand);
  g.box(B - T, FLOOR2 + 1, C, B, PLATE, D, plasterBand);
  g.clearBox(A + T + 1, FLOOR2 + 1, C + T + 1, B - T - 1, PLATE + 8, D - T - 1);

  // Half-timber posts & top eave plate
  g.box(A - 1, PLATE - 1, C - 1, B + 1, PLATE + 1, C + 2, PAL.oakDark);
  g.box(A - 1, PLATE - 1, D - 2, B + 1, PLATE + 1, D + 1, PAL.oakDark);
  g.box(A - 1, PLATE - 1, C - 1, A + 2, PLATE + 1, D + 1, PAL.oakDark);
  g.box(B - 2, PLATE - 1, C - 1, B + 1, PLATE + 1, D + 1, PAL.oakDark);
  for (let gx = A; gx <= B; gx += 20) {
    g.box(gx - 1, FLOOR2 + 1, C - 1, gx + 1, PLATE, C + 1, PAL.oakMid);
    g.box(gx - 1, FLOOR2 + 1, D - 1, gx + 1, PLATE, D + 1, PAL.oakMid);
  }
  for (let gz = C; gz <= D; gz += 18) {
    g.box(A - 1, FLOOR2 + 1, gz - 1, A + 1, PLATE, gz + 1, PAL.oakMid);
    g.box(B - 1, FLOOR2 + 1, gz - 1, B + 1, PLATE, gz + 1, PAL.oakMid);
  }

  // =========================================================================
  // 3. CONTINUOUS WALKABLE OAK STAIRCASE (1F -> 2F, HEADROOM >= 2.6M)
  // =========================================================================
  // Runs South-to-North along East interior wall: gx = B - 16 .. B - 4 (1.20m wide)
  // 17 solid oak steps: rise = 2 voxels (0.20m), tread = 3 voxels (0.30m)
  const STAIR_X0 = B - 16; // 118
  const STAIR_X1 = B - 4; // 130
  const STAIR_START_Z = 84;
  // Clear generous stairwell opening through Floor 2 deck
  g.clearBox(STAIR_X0 - 1, FLOOR2 - 1, 34, STAIR_X1, PLATE - 2, STAIR_START_Z + 4);
  for (let s = 0; s < 17; s++) {
    const stepTopY = 2 + s * 2;
    const zHi = STAIR_START_Z - s * 3;
    const zLo = zHi - 2;
    g.box(STAIR_X0, 1, zLo, STAIR_X1, stepTopY, zHi, PAL.oakLouver);
  }
  // Low protective guardrail along West edge of upper stairwell opening
  g.box(STAIR_X0 - 2, FLOOR2 + 1, 36, STAIR_X0 - 1, FLOOR2 + 9, STAIR_START_Z + 4, PAL.oakDark);

  // =========================================================================
  // 4. PITCHED SLATE ROOF, HAYLOFT HOIST BEAM & ROYAL CLOCK CUPOLA
  // =========================================================================
  const ROOF_MID_Z = Math.floor((C + D) / 2); // 60
  const ROOF_HALF_Z = Math.floor((D - C) / 2) + 5; // 49
  for (let step = 0; step <= ROOF_HALF_Z; step++) {
    const ry = PLATE + Math.floor(step * 0.56);
    const zN = C - 5 + step;
    const zS = D + 5 - step;
    if (zN > zS) break;
    g.box(A - 4, ry, zN, B + 4, ry + 2, zN + 2, PAL.slateRoof);
    g.box(A - 4, ry, zS - 2, B + 4, ry + 2, zS, PAL.slateRoof);
    if (step >= 5 && zN + 2 < zS - 2) {
      g.box(A, ry, zN + 2, A + T, ry + 1, zS - 2, plasterBand);
      g.box(B - T, ry, zN + 2, B, ry + 1, zS - 2, plasterBand);
    }
  }
  const RIDGE_Y = PLATE + Math.floor(ROOF_HALF_Z * 0.56); // 91
  g.box(A - 5, RIDGE_Y, ROOF_MID_Z - 1, B + 5, RIDGE_Y + 3, ROOF_MID_Z + 1, PAL.slateRidge);

  // Central Royal Dispatch Bell Cupola atop ridge (gx = MID, gz = ROOF_MID_Z)
  g.box(MID - 7, RIDGE_Y - 2, ROOF_MID_Z - 7, MID + 7, RIDGE_Y + 4, ROOF_MID_Z + 7, PAL.limestoneA);
  g.box(MID - 5, RIDGE_Y + 4, ROOF_MID_Z - 5, MID - 4, RIDGE_Y + 12, ROOF_MID_Z - 4, PAL.oakDark);
  g.box(MID + 4, RIDGE_Y + 4, ROOF_MID_Z - 5, MID + 5, RIDGE_Y + 12, ROOF_MID_Z - 4, PAL.oakDark);
  g.box(MID - 5, RIDGE_Y + 4, ROOF_MID_Z + 4, MID - 4, RIDGE_Y + 12, ROOF_MID_Z + 5, PAL.oakDark);
  g.box(MID + 4, RIDGE_Y + 4, ROOF_MID_Z + 4, MID + 5, RIDGE_Y + 12, ROOF_MID_Z + 5, PAL.oakDark);
  // Connected bronze cupola bell & pyramidal slate spire
  g.box(MID - 2, RIDGE_Y + 6, ROOF_MID_Z - 2, MID + 2, RIDGE_Y + 10, ROOF_MID_Z + 2, brassMetal);
  g.box(MID - 1, RIDGE_Y + 10, ROOF_MID_Z - 1, MID + 1, RIDGE_Y + 12, ROOF_MID_Z + 1, ironMetal);
  g.box(MID - 6, RIDGE_Y + 12, ROOF_MID_Z - 6, MID + 6, RIDGE_Y + 14, ROOF_MID_Z + 6, PAL.slateRidge);
  g.box(MID - 3, RIDGE_Y + 14, ROOF_MID_Z - 3, MID + 3, RIDGE_Y + 17, ROOF_MID_Z + 3, PAL.slateRoof);
  g.box(MID - 1, RIDGE_Y + 17, ROOF_MID_Z - 1, MID + 1, RIDGE_Y + 20, ROOF_MID_Z + 1, brassMetal);

  // Projecting Hayloft Hoist Beam & Knee Brace above South coach archway (gx = COACH_DOOR_CX)
  g.box(COACH_DOOR_CX - 1, PLATE - 2, D - 2, COACH_DOOR_CX + 1, PLATE + 1, D + 11, PAL.oakDark);
  g.box(COACH_DOOR_CX - 1, PLATE - 6, D, COACH_DOOR_CX + 1, PLATE - 2, D + 5, PAL.oakMid);

  // Real wrought-iron support brackets for the movable post-horn sign & royal banners
  // Sign bracket at (SIGN_VX = 80, gy = 45, gz = D..D+7)
  g.box(SIGN_VX - 1, 44, D - 1, SIGN_VX + 1, 46, D + 7, ironMetal);
  g.box(SIGN_VX - 1, 39, D, SIGN_VX + 1, 44, D + 3, ironMetal);
  // Banner support arms flanking main coach archway (gx = 32 & gx = 68, gy = 56, gz = D..D+5)
  for (const bx of [32, 68]) {
    g.box(bx - 5, 56, D - 1, bx + 5, 57, D + 4, ironMetal);
    g.box(bx - 1, 52, D, bx + 1, 56, D + 2, ironMetal);
  }

  // =========================================================================
  // 5. WIDE UNOBSTRUCTED PORTALS, TIMBER LOUVERS & DUTY OFFICE WINDOWS
  // =========================================================================
  // (A) Main South Stagecoach Archway (2.40m wide x 2.80m tall, zero glass, zero obstruction)
  const coachX0 = COACH_DOOR_CX - Math.floor(COACH_DOOR_W / 2); // 38
  const coachX1 = coachX0 + COACH_DOOR_W - 1; // 61
  g.clearBox(coachX0, 2, D - 6, coachX1, 1 + COACH_DOOR_H, D + 6);
  g.box(coachX0 - 3, 1, D - 2, coachX0 - 1, 2 + COACH_DOOR_H, D + 3, quoinAshlar);
  g.box(coachX1 + 1, 1, D - 2, coachX1 + 3, 2 + COACH_DOOR_H, D + 3, quoinAshlar);
  g.box(coachX0 - 3, 2 + COACH_DOOR_H, D - 2, coachX1 + 3, 5 + COACH_DOOR_H, D + 3, quoinAshlar);
  g.box(COACH_DOOR_CX - 2, 2 + COACH_DOOR_H, D + 2, COACH_DOOR_CX + 2, 5 + COACH_DOOR_H, D + 4, brassMetal);

  // (B) Rear North Courtyard Through-Archway (2.20m wide x 2.60m tall, zero glass)
  const rearX0 = COACH_DOOR_CX - Math.floor(REAR_DOOR_W / 2); // 39
  const rearX1 = rearX0 + REAR_DOOR_W - 1; // 60
  g.clearBox(rearX0, 2, C - 6, rearX1, 1 + REAR_DOOR_H, C + 6);
  g.box(rearX0 - 2, 1, C - 2, rearX0 - 1, 2 + REAR_DOOR_H, C + 2, quoinAshlar);
  g.box(rearX1 + 1, 1, C - 2, rearX1 + 2, 2 + REAR_DOOR_H, C + 2, quoinAshlar);
  g.box(rearX0 - 3, 2 + REAR_DOOR_H, C - 2, rearX1 + 3, 5 + REAR_DOOR_H, C + 2, quoinAshlar);

  // (C) East Duty Dispatch Office South Entrance (1.60m wide x 2.40m tall, zero glass)
  const dutyX0 = DUTY_DOOR_CX - Math.floor(DUTY_DOOR_W / 2); // 96
  const dutyX1 = dutyX0 + DUTY_DOOR_W - 1; // 111
  g.clearBox(dutyX0, 2, D - 6, dutyX1, 1 + DUTY_DOOR_H, D + 6);
  g.box(dutyX0 - 2, 1, D - 2, dutyX0 - 1, 2 + DUTY_DOOR_H, D + 2, PAL.oakDark);
  g.box(dutyX1 + 1, 1, D - 2, dutyX1 + 2, 2 + DUTY_DOOR_H, D + 2, PAL.oakDark);
  g.box(dutyX0 - 3, 2 + DUTY_DOOR_H, D - 2, dutyX1 + 3, 5 + DUTY_DOOR_H, D + 3, PAL.oakDark);
  // Royal coach route timetable board beside duty entrance (matched to text port)
  g.box(85, 11, D, 91, 18, D + 2, PAL.oakMid);

  // (D) 2F Hayloft Loading Hatch above main coach archway (clear opening for hay bales)
  g.clearBox(COACH_DOOR_CX - 6, FLOOR2 + 4, D - 4, COACH_DOOR_CX + 6, FLOOR2 + 22, D + 4);
  g.box(COACH_DOOR_CX - 8, FLOOR2 + 3, D - 1, COACH_DOOR_CX - 7, FLOOR2 + 23, D + 2, PAL.oakDark);
  g.box(COACH_DOOR_CX + 7, FLOOR2 + 3, D - 1, COACH_DOOR_CX + 8, FLOOR2 + 23, D + 2, PAL.oakDark);
  g.box(COACH_DOOR_CX - 8, FLOOR2 + 22, D - 1, COACH_DOOR_CX + 8, FLOOR2 + 24, D + 2, PAL.oakDark);

  // (E) BATCH 3 FIX: Timber Ventilation Louvers (木百叶) on Stable & Hayloft Elevations (ZERO glass!)
  // West stable wall (1F & 2F louvers with rain hoods)
  carveTimberLouverEW(g, A, 14, 25, 42, 6, -1);
  carveTimberLouverEW(g, A, 14, 25, 78, 6, -1);
  carveTimberLouverEW(g, A, 43, 55, 42, 6, -1);
  carveTimberLouverEW(g, A, 43, 55, 78, 6, -1);
  // North stable rear wall (1F & 2F louvers)
  carveTimberLouverNS(g, 92, 14, 25, C, 6, -1);
  carveTimberLouverNS(g, 50, 43, 55, C, 6, -1);
  carveTimberLouverNS(g, 92, 43, 55, C, 6, -1);
  // South stable upper hayloft louver flanking West side
  carveTimberLouverNS(g, 26, 43, 55, D, 5, 1);

  // (F) Glazed Duty Dispatch Office Windows (值房采光 ONLY, 6 panes strictly in East office frames)
  carveDutyWindowNS(g, 122, 12, 24, D, 5);
  carveDutyWindowNS(g, 104, 43, 55, D, 5);
  carveDutyWindowNS(g, 122, 43, 55, D, 5);
  carveDutyWindowEW(g, B, 12, 24, 60, 6);
  carveDutyWindowEW(g, B, 43, 55, 42, 5);
  carveDutyWindowEW(g, B, 43, 55, 78, 5);

  // =========================================================================
  // 6. COMPLIANT GLASS PANES (DUTY OFFICE ONLY) & SUPPORTED CLOTH BANNERS
  // =========================================================================
  const glassPanes = Object.freeze([
    // South duty office (3 panes)
    Object.freeze({ position: Object.freeze([toLocalX(122), toLocalY(18), toLocalZ(D)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xe2c388, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(104), toLocalY(49), toLocalZ(D)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xe2c388, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(122), toLocalY(49), toLocalZ(D)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xe2c388, opacity: 0.36 }),
    // East duty office (3 panes)
    Object.freeze({ position: Object.freeze([toLocalX(B), toLocalY(18), toLocalZ(60)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xe2c388, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(B), toLocalY(49), toLocalZ(42)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xe2c388, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(B), toLocalY(49), toLocalZ(78)]), size: Object.freeze([1.0, 1.2]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xe2c388, opacity: 0.36 }),
  ]);

  // Two royal coaching-post heraldic banners pinned to real wrought-iron bracket arms at gy = 56
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(32), toLocalY(46), toLocalZ(D + 3)]),
      size: Object.freeze([0.85, 2.00]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.royalCrimson,
      amplitude: 0.11,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(68), toLocalY(46), toLocalZ(D + 3)]),
      size: Object.freeze([0.85, 2.00]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.royalCrimson,
      amplitude: 0.11,
      phase: 1.6,
    }),
  ]);

  const signGrid = buildPosthornSignGrid();
  ctx.inspectGrid?.(g, 'root');
  ctx.inspectGrid?.(signGrid, SIGN_NODE);

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.82,
    metalness: 0.16,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts,
  });

  // Build & attach the real separable `coaching_stables_posthorn_sign` child mesh with real buffers
  const signHandle = buildCraftAssetHandle(SIGN_NODE, signGrid, {
    lodLevel: effectiveCtx.lodLevel,
    pivotOrigin: 'center',
  });
  const [px, py, pz] = SIGN_PIVOT_WORLD;
  for (const buf of signHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += px;
      pos[i + 1] += py;
      pos[i + 2] += pz;
    }
  }

  const signGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: SIGN_NODE,
    position: new Vector3(0, 0, 0),
    quaternion: new Quaternion(),
    buffers: signHandle.object3D.buffers,
    bounds: signHandle.bounds,
    children: signHandle.object3D.children ?? [],
    userData: {
      kineticNode: SIGN_NODE,
      pivot: SIGN_PIVOT_WORLD,
    },
    updateMatrix() {},
  };

  if (!Array.isArray(handle.object3D.children)) {
    handle.object3D.children = [];
  }
  handle.object3D.children.push(signGroup);

  if (typeof handle.object3D.getObjectByName !== 'function') {
    handle.object3D.getObjectByName = function getObjectByName(targetName) {
      const walk = (node) => {
        if (!node) return null;
        if (node.name === targetName) return node;
        for (const ch of node.children ?? []) {
          const hit = walk(ch);
          if (hit) return hit;
        }
        return null;
      };
      return walk(this);
    };
  }

  if (typeof handle.dispose === 'function' && typeof signHandle.dispose === 'function') {
    const baseDispose = handle.dispose.bind(handle);
    handle.dispose = () => {
      signHandle.dispose();
      baseDispose();
    };
  }

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;

  return handle;
}

export default build;
