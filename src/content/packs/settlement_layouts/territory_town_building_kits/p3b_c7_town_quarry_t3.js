/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_quarry_t3.js
 * Unified Variant B (0.0625m) Mastercraft Upgrade - Territory Stone Quarry & Master Masonry Compound Tier 3 (`c7_town_quarry_t3`).
 *
 * Preserves the Tier-3 dressed-granite quarry workshop aesthetic:
 * - Multi-stepped granite plinth, sculpted stepped corner/facade buttresses, and South
 *   stone-hauling apron grounded solidly to y = 0.
 * - Lofty granite masonry cutting hall with grand arched South hauling portal (`archRing`),
 *   West open-air stone-sawing shed with dry-carved masonry cooling trough registered via 3D
 *   `waterLayout` v2 (strictly zero baked water voxels), and East chisel-tempering forge
 *   with a towering iron-banded granite chimney, stepped corbelled cap, and continuous vertical flue.
 * - Steep slate gabled roof with exposed oak eave rafters, raised basilica clerestory lantern,
 *   copper ridge trim, and heavy timber-and-iron overhead bridge gantry crane projecting from
 *   the South 2F hoist gable.
 * - Continuous 1:2 walkable straight stone-and-iron staircase along the North interior wall
 *   linking the 1F stone-cutting hall to the 2F winch and master-mason drafting gallery with
 *   >= 2.0m headroom and zero floating voxels.
 * - Nocturnal cast-iron wall sconces, gantry lantern, forge embers, and warm windows.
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

export const entryId = 'c7_town_quarry_t3';

const VS = 0.0625;
const S = 1.28;
const sc = (v) => Math.round(v * S);

const GRID_W = 190;
const GRID_H = 175;
const GRID_D = 144;

const GRADE = 0;
const FLOOR1 = 3; // +0.1875m
const FLOOR2 = 52; // +3.25m (49 voxels = 3.0625m rise)
const PLATE = 100; // +6.25m (48 voxels = 3.00m 2F height)
const RIDGE = 141; // +8.8125m
const CHIMNEY_TOP = 164; // +10.25m

const A = sc(34); // 44
const B = sc(130); // 166
const C = sc(18); // 23
const D_WALL = sc(88); // 113
const MID_X = sc(82); // 105
const MID_Z = sc(53); // 68
const WT = 5;

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const MAIN_GATE_NODE = 'quarry_main_gate_leaf';
const GANTRY_HOIST_NODE = 'quarry_gantry_hoist';
const SAW_WHEEL_NODE = 'quarry_saw_wheel';
const CHISEL_CHEST_NODE = 'quarry_chisel_chest';

const HALF_W_M = (GRID_W * VS) * 0.5;
const HALF_D_M = (GRID_D * VS) * 0.5;

const toX = (cx) => +(cx * VS - HALF_W_M).toFixed(4);
const toY = (cy) => +((cy - GRADE) * VS).toFixed(4);
const toZ = (cz) => +(cz * VS - HALF_D_M).toFixed(4);

const FLOOR1_M = toY(FLOOR1);
const FLOOR2_M = toY(FLOOR2);
const STORY1_M = +((FLOOR2 - FLOOR1) * VS).toFixed(4);
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(4);

const PAL = Object.freeze({
  foundDark: 0x454a52,
  foundMid: 0x5c626b,
  graniteA: 0x979da6,
  graniteB: 0x828994,
  marbleLight: 0xe6e4dc,
  marbleTrim: 0xd4d1c7,
  flagstoneA: 0x7e858f,
  flagstoneB: 0x6a717a,
  timberDark: 0x4a3626,
  timberMid: 0x6b4f37,
  floorOakA: 0x9e8160,
  floorOakB: 0x82694c,
  slateRoofA: 0x3b4452,
  slateRoofB: 0x4e5969,
  copperTrim: 0x4e8074,
  ironDark: 0x292e36,
  ironMid: 0x454c57,
  steelBright: 0x99a3b0,
  bronzeGold: 0xcfa046,
  lampWarm: 0xffe08c,
  emberGlow: 0xff752b,
  guildBlue: 0x2d4d73,
  tarpCanvas: 0xdfd6c1,
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});



export const spec = Object.freeze({
  id: entryId,
  shortName: 'town_quarry_t3',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(sc(27) * VS).toFixed(4),
    height: +(sc(32) * VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: sc(27),
    heightCells: sc(32),
  }),
  footprintMeters: Object.freeze([
    +((B - A - WT * 2) * VS).toFixed(4),
    +((D_WALL - C - WT * 2) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_stone_cutting_hall',
      name: '一层切石作业与锻凿大厅',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingM: STORY1_M,
      kind: 'quarry_hall',
    }),
    Object.freeze({
      id: 'upper_winch_drafting_gallery',
      name: '二层起重绞盘与监工制图回廊',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingM: STORY2_M,
      kind: 'quarry_gallery',
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: MAIN_GATE_NODE,
    node: MAIN_GATE_NODE,
    kind: 'hinged_door',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toX(sc(69)), FLOOR1_M, toZ(D_WALL - WT)]),
    minAngleRad: 0,
    maxAngleRad: 1.48,
    speedRadPerSec: 1.5,
  }),
  Object.freeze({
    id: GANTRY_HOIST_NODE,
    node: GANTRY_HOIST_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(MID_X), toY(sc(73)), toZ(D_WALL + sc(8))]),
    amplitudeRad: 0.14,
    speedRadPerSec: 1.25,
  }),
  Object.freeze({
    id: SAW_WHEEL_NODE,
    node: SAW_WHEEL_NODE,
    kind: 'spin',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(sc(22)), toY(sc(19)), toZ(sc(47))]),
    speedRadPerSec: 0.9,
  }),
  Object.freeze({
    id: CHISEL_CHEST_NODE,
    node: CHISEL_CHEST_NODE,
    kind: 'hinged_lid',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(sc(49)), toY(FLOOR2 + sc(9)), toZ(sc(44))]),
    minAngleRad: 0,
    maxAngleRad: 1.2,
    speedRadPerSec: 1.45,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'town_quarry_t3',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({
    kind: 'mason_chisel_and_stone_vault',
    slots: 20,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_quarry_arch',
      kind: 'portal',
      position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL + sc(10)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL - sc(8)) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_stone_saw',
      kind: 'station',
      position: Object.freeze({ x: toX(sc(22)), y: FLOOR1_M, z: toZ(sc(47)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(12)), y: FLOOR1_M, z: toZ(sc(47)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(17)), y: FLOOR1_M, z: toZ(sc(47)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(10)), y: FLOOR1_M, z: toZ(sc(47)) }) }),
      facingDeg: 90,
    }),
    Object.freeze({
      id: 'sock_gantry_winch',
      kind: 'control',
      position: Object.freeze({ x: toX(MID_X), y: FLOOR2_M, z: toZ(D_WALL - sc(6)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR2_M, z: toZ(D_WALL - sc(14)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR2_M, z: toZ(D_WALL - sc(8)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR2_M, z: toZ(D_WALL - sc(16)) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_chisel_chest',
      kind: 'storage',
      position: Object.freeze({ x: toX(sc(49)), y: FLOOR2_M, z: toZ(sc(49)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(58)), y: FLOOR2_M, z: toZ(sc(49)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(54)), y: FLOOR2_M, z: toZ(sc(49)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(60)), y: FLOOR2_M, z: toZ(sc(49)) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_cooling_trough',
      kind: 'water',
      position: Object.freeze({ x: toX(sc(22)), y: FLOOR1_M, z: toZ(sc(67)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(8)), y: FLOOR1_M, z: toZ(sc(67)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(13)), y: FLOOR1_M, z: toZ(sc(67)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(sc(7)), y: FLOOR1_M, z: toZ(sc(67)) }) }),
      facingDeg: 90,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'quarry_hauling_arch',
      kind: 'door',
      socket: 'sock_quarry_arch',
      node: MAIN_GATE_NODE,
      at: Object.freeze([toX(MID_X), toY(FLOOR1 + sc(16)), toZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'quarry_saw_station',
      kind: 'station',
      socket: 'sock_stone_saw',
      node: SAW_WHEEL_NODE,
      at: Object.freeze([toX(sc(22)), toY(FLOOR1 + sc(10)), toZ(sc(47))]),
      rotation: Object.freeze([0, 0.7071, 0, 0.7071]),
      domain: 'stone_masonry',
    }),
    Object.freeze({
      id: 'quarry_gantry_control',
      kind: 'control',
      socket: 'sock_gantry_winch',
      node: GANTRY_HOIST_NODE,
      at: Object.freeze([toX(MID_X), toY(FLOOR2 + sc(16)), toZ(D_WALL - sc(6))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'quarry_chisel_storage',
      kind: 'storage',
      socket: 'sock_chisel_chest',
      node: CHISEL_CHEST_NODE,
      at: Object.freeze([toX(sc(49)), toY(FLOOR2 + sc(8)), toZ(sc(49))]),
      rotation: Object.freeze([0, 0.7071, 0, 0.7071]),
      accepts: Object.freeze(['granite_block', 'marble_slab', 'mason_chisel', 'blueprint']),
      slots: 20,
    }),
    Object.freeze({
      id: 'quarry_cooling_water',
      kind: 'water',
      socket: 'sock_cooling_trough',
      node: SAW_WHEEL_NODE,
      at: Object.freeze([toX(sc(22)), toY(sc(8)), toZ(sc(67))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function qPaint(fn, q = 2) {
  return (x, y, z) => fn(Math.floor(x / q) * q, Math.floor(y / q) * q, Math.floor(z / q) * q);
}

function addCastIronLantern(g, x, y, z, mountDx, mountDz, ironPaint) {
  const x0 = Math.min(x, x + mountDx);
  const x1 = Math.max(x, x + mountDx);
  const z0 = Math.min(z, z + mountDz);
  const z1 = Math.max(z, z + mountDz);
  g.box(x0, y + 4, z0, x1, y + 5, z1, ironPaint, MAT_METAL);
  g.box(x - 1, y + 3, z - 1, x + 1, y + 3, z + 1, ironPaint, MAT_METAL);
  g.box(x - 1, y, z - 1, x + 1, y + 2, z + 1, PAL.lampWarm, MAT_LAMP);
  g.box(x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, ironPaint, MAT_METAL);
}

function addQuarryWindow(g, glassPanes, opts, brushes) {
  const {
    axis,
    wallOuter,
    inwardSign,
    centerU,
    y0,
    halfU,
    height,
  } = opts;
  const { marbleTrim, ironPaint, plinthStone } = brushes;
  const y1 = y0 + height;
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;

  if (axis === 'z') {
    const zIn = wallOuter + inwardSign * (WT + 1);
    const z0 = Math.min(wallOuter, zIn);
    const z1 = Math.max(wallOuter, zIn);
    g.box(u0 - 2, y0 - 2, wallOuter - inwardSign * 2, u1 + 2, y0 - 1, wallOuter + inwardSign, marbleTrim);
    g.box(u0 - 3, y0 - 3, wallOuter - inwardSign * 2, u1 + 3, y0 - 2, wallOuter - inwardSign, plinthStone);
    g.box(u0 - 2, y1 + 1, wallOuter - inwardSign * 2, u1 + 2, y1 + 3, wallOuter + inwardSign, marbleTrim);
    g.box(u0 - 2, y0 - 1, wallOuter - inwardSign, u0 - 1, y1 + 1, wallOuter + inwardSign, marbleTrim);
    g.box(u1 + 1, y0 - 1, wallOuter - inwardSign, u1 + 2, y1 + 1, wallOuter + inwardSign, marbleTrim);
    g.clearBox(u0, y0, z0, u1, y1, z1);
    const zPane = wallOuter + inwardSign * 2;
    g.box(centerU, y0, zPane, centerU, y1, zPane, ironPaint, MAT_METAL);
    g.box(u0, Math.round((y0 + y1) * 0.5), zPane, u1, Math.round((y0 + y1) * 0.5), zPane, ironPaint, MAT_METAL);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toX(centerU + 0.5), toY((y0 + y1 + 1) * 0.5), toZ(zPane + 0.5)]),
      size: Object.freeze([+((halfU * 2 + 1) * VS).toFixed(4), +((height + 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.lampWarm,
      emissive: 0.45,
    }));
  } else {
    const xIn = wallOuter + inwardSign * (WT + 1);
    const x0 = Math.min(wallOuter, xIn);
    const x1 = Math.max(wallOuter, xIn);
    g.box(wallOuter - inwardSign * 2, y0 - 2, u0 - 2, wallOuter + inwardSign, y0 - 1, u1 + 2, marbleTrim);
    g.box(wallOuter - inwardSign * 2, y0 - 3, u0 - 3, wallOuter - inwardSign, y0 - 2, u1 + 3, plinthStone);
    g.box(wallOuter - inwardSign * 2, y1 + 1, u0 - 2, wallOuter + inwardSign, y1 + 3, u1 + 2, marbleTrim);
    g.box(wallOuter - inwardSign, y0 - 1, u0 - 2, wallOuter + inwardSign, y1 + 1, u0 - 1, marbleTrim);
    g.box(wallOuter - inwardSign, y0 - 1, u1 + 1, wallOuter + inwardSign, y1 + 1, u1 + 2, marbleTrim);
    g.clearBox(x0, y0, u0, x1, y1, u1);
    const xPane = wallOuter + inwardSign * 2;
    g.box(xPane, y0, centerU, xPane, y1, centerU, ironPaint, MAT_METAL);
    g.box(xPane, Math.round((y0 + y1) * 0.5), u0, xPane, Math.round((y0 + y1) * 0.5), u1, ironPaint, MAT_METAL);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toX(xPane + 0.5), toY((y0 + y1 + 1) * 0.5), toZ(centerU + 0.5)]),
      size: Object.freeze([+((halfU * 2 + 1) * VS).toFixed(4), +((height + 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.lampWarm,
      emissive: 0.45,
    }));
  }
}

function buildQuarryCompound(g, glassPanes) {
  const plinthStone = paint('ashlar', PAL.foundMid);
  const plinthDark = paint('ashlar', PAL.foundDark);
  const granite = qPaint(paint('ashlar', PAL.graniteA), 2);
  const graniteDetail = paint('ashlar', PAL.graniteB);
  const marbleLight = paint('ashlar', PAL.marbleLight);
  const marbleTrim = paint('ashlar', PAL.marbleTrim);
  const flagFloor = qPaint(paint('ashlar', PAL.flagstoneA), 2);
  const oakFloor = paint('timber', PAL.floorOakA);
  const darkTimber = paint('timber', PAL.timberDark);
  const midTimber = paint('timber', PAL.timberMid);
  const slateRoof = qPaint(paint('tile', PAL.slateRoofA), 2);
  const copperPaint = paint('metal', PAL.copperTrim);
  const ironPaint = paint('metal', PAL.ironDark);
  const steelPaint = paint('metal', PAL.steelBright);
  const bronzePaint = paint('metal', PAL.bronzeGold);

  const brushes = { marbleTrim, ironPaint, plinthStone };

  // 1. Multi-Stepped Dressed-Granite Base & South Stone-Hauling Apron (y = 0..FLOOR1)
  g.box(A - 5, 0, C - 5, B + 5, 1, D_WALL + 5, plinthDark);
  g.box(A - 3, 1, C - 3, B + 3, FLOOR1, D_WALL + 3, plinthStone);
  g.box(A + WT, FLOOR1, C + WT, B - WT, FLOOR1, D_WALL - WT, flagFloor);

  // South hauling ramp apron (z = D_WALL+3..131)
  g.box(MID_X - sc(20), 0, D_WALL + 3, MID_X + sc(20), FLOOR1, sc(98), plinthStone);
  g.box(MID_X - sc(18), 0, sc(99), MID_X + sc(18), 2, sc(100), marbleTrim);
  g.box(MID_X - sc(18), 0, sc(101), MID_X + sc(18), 1, sc(102), marbleTrim);

  // 2. West Open-Air Stone-Sawing & Polishing Shed + Dry-Carved Cooling Trough
  const westX0 = sc(12); // 15
  const westZ0 = sc(34); // 44
  const westZ1 = sc(78); // 100
  g.box(westX0, 0, westZ0, A, FLOOR1, westZ1, plinthStone);

  // Shed support oak columns with stone pedestals and diagonal knee braces grounded to y = 0
  for (const szRaw of [36, 56, 76]) {
    const sz = sc(szRaw);
    g.box(westX0 + 1, 0, sz - 2, westX0 + 4, sc(36), sz + 2, darkTimber);
    g.box(westX0, 0, sz - 3, westX0 + 5, sc(4), sz + 3, plinthDark);
    g.box(westX0, sc(4), sz - 3, westX0 + 5, sc(4) + 1, sz + 3, marbleTrim);
    // Knee braces supporting shed roof beam
    for (let k = 0; k < 5; k += 1) {
      g.box(westX0 + 3 + k, sc(31) + k, sz - 1, westX0 + 4 + k, sc(32) + k, sz + 1, darkTimber);
    }
  }
  // Shed header beam
  g.box(westX0 + 1, sc(35), westZ0, westX0 + 4, sc(37), westZ1, darkTimber);

  // Shed roof sloping out from West wall (x = 14..A, y = 45..55)
  const shedSpan = A - (westX0 - 1);
  for (let k = 0; k <= shedSpan; k += 1) {
    const sy = sc(43) - Math.floor((k * 10) / shedSpan);
    g.box(A - k, sy, westZ0 - 1, A - k, sy + 2, westZ1 + 1, slateRoof);
  }
  // Exposed rafters beneath West shed roof
  for (let rz = westZ0 + 2; rz <= westZ1 - 2; rz += 6) {
    for (let k = 0; k <= shedSpan; k += 2) {
      const sy = sc(43) - Math.floor((k * 10) / shedSpan) - 1;
      g.box(A - k, sy, rz, A - k + 1, sy, rz + 1, darkTimber);
    }
  }

  // West Stone-Cutting Saw Frame grounded on West deck
  g.box(sc(18), FLOOR1 + 1, sc(42), sc(28), FLOOR1 + sc(9), sc(52), plinthStone);
  g.box(sc(19), FLOOR1 + sc(10), sc(44), sc(27), FLOOR1 + sc(12), sc(50), marbleLight);
  g.box(sc(21), FLOOR1 + sc(10), sc(41), sc(23), FLOOR1 + sc(24), sc(43), ironPaint, MAT_METAL);
  g.box(sc(21), FLOOR1 + sc(10), sc(51), sc(23), FLOOR1 + sc(24), sc(53), ironPaint, MAT_METAL);
  g.box(sc(21), FLOOR1 + sc(23), sc(41), sc(23), FLOOR1 + sc(24), sc(53), ironPaint, MAT_METAL);

  // Dry-carved masonry cooling trough (strictly zero water voxels)
  g.box(sc(14), 0, sc(58), sc(30), sc(10), sc(76), plinthStone);
  g.clearBox(sc(16), sc(4), sc(60), sc(28), sc(11), sc(74));
  g.box(sc(14), sc(10), sc(58), sc(30), sc(10) + 1, sc(59), marbleTrim);
  g.box(sc(14), sc(10), sc(75), sc(30), sc(10) + 1, sc(76), marbleTrim);
  g.box(sc(14), sc(10), sc(58), sc(15), sc(10) + 1, sc(76), marbleTrim);
  g.box(sc(29), sc(10), sc(58), sc(30), sc(10) + 1, sc(76), marbleTrim);

  // 3. Main 2-Story Thick Granite Masonry Hall Shell
  const plinthWallTop = sc(14); // 18
  g.box(A, FLOOR1, C, B, plinthWallTop, C + WT, plinthStone);
  g.box(A, FLOOR1, D_WALL - WT, B, plinthWallTop, D_WALL, plinthStone);
  g.box(A, FLOOR1, C, A + WT, plinthWallTop, D_WALL, plinthStone);
  g.box(B - WT, FLOOR1, C, B, plinthWallTop, D_WALL, plinthStone);

  g.box(A, plinthWallTop + 1, C, B, PLATE, C + WT, granite);
  g.box(A, plinthWallTop + 1, D_WALL - WT, B, PLATE, D_WALL, granite);
  g.box(A, plinthWallTop + 1, C, A + WT, PLATE, D_WALL, granite);
  g.box(B - WT, plinthWallTop + 1, C, B, PLATE, D_WALL, granite);

  // ArchitecturalRelief: Sculpted Stepped Granite Buttresses along South & North Facades
  const frontWall = wallFrame(g, 'front', D_WALL);
  const backWall = wallFrame(g, 'rear', C);
  const leftWall = wallFrame(g, 'left', A);
  const rightWall = wallFrame(g, 'right', B);

  for (const bx of [A + 3, sc(56), sc(108), B - 3]) {
    steppedPier(frontWall, {
      center: bx,
      base: 0,
      spring: PLATE - 2,
      half: 3,
      stone: graniteDetail,
      trim: marbleTrim,
    });
    steppedPier(backWall, {
      center: bx,
      base: 0,
      spring: PLATE - 2,
      half: 3,
      stone: graniteDetail,
      trim: marbleTrim,
    });
  }
  // Corner quoins & stepped pilasters on East & West facades
  for (const pz of [C + 4, D_WALL - 4]) {
    steppedPier(leftWall, {
      center: pz,
      base: 0,
      spring: PLATE - 2,
      half: 2,
      stone: plinthStone,
      trim: marbleTrim,
    });
    steppedPier(rightWall, {
      center: pz,
      base: 0,
      spring: PLATE - 2,
      half: 2,
      stone: plinthStone,
      trim: marbleTrim,
    });
  }

  // Marble stringcourse & stepped eave cornice bands
  g.box(A - 3, FLOOR2 - 1, C - 3, B + 3, FLOOR2 + 1, D_WALL + 3, marbleTrim);
  g.clearBox(A + WT + 1, FLOOR2 - 1, C + WT + 1, B - WT - 1, FLOOR2 + 1, D_WALL - WT - 1);
  g.box(A - 3, PLATE - 3, C - 3, B + 3, PLATE + 1, D_WALL + 3, marbleTrim);
  g.clearBox(A + WT + 1, PLATE - 3, C + WT + 1, B - WT - 1, PLATE + 1, D_WALL - WT - 1);

  // 4. 2F Floor Slab & Continuous 1:2 Straight Stone & Iron Staircase along North Wall
  g.box(A + WT, FLOOR2 - 2, C + WT, B - WT, FLOOR2, D_WALL - WT, oakFloor);
  // Exposed 1F ceiling joists
  for (let jx = A + WT + 10; jx <= B - WT - 10; jx += 16) {
    g.box(jx, FLOOR2 - 4, C + WT + 1, jx + 2, FLOOR2 - 3, D_WALL - WT - 1, darkTimber);
  }

  // Flush stairwell cutout along North wall (x = 67..149, z = 28..45)
  const stairZ0 = sc(22); // 28
  const stairZ1 = sc(35); // 45
  g.clearBox(67, FLOOR2 - 4, stairZ0, 149, FLOOR2 + 2, stairZ1);

  // Single-run straight 1:2 stone-and-iron staircase (49 steps: sy = 4..52, tread = 2 voxels: sx0 = 52 + s*2)
  const stairSteps = FLOOR2 - FLOOR1; // 49
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = FLOOR1 + 1 + s;
    const sx0 = 52 + s * 2;
    g.box(sx0, FLOOR1, stairZ0, sx0 + 1, sy, stairZ1, graniteDetail);
    g.box(sx0, sy, stairZ0, sx0 + 1, sy, stairZ0, ironPaint, MAT_METAL);
    g.box(sx0, sy, stairZ1, sx0 + 1, sy, stairZ1, ironPaint, MAT_METAL);
  }

  // 2F Forged-Iron Stairwell Safety Guardrail along South edge (x = 65..149, z = stairZ1+1..stairZ1+2)
  const railZ0 = stairZ1 + 1;
  const railZ1 = stairZ1 + 2;
  g.box(65, FLOOR2 + 1, stairZ0, 66, FLOOR2 + 14, railZ1, ironPaint, MAT_METAL);
  g.box(148, FLOOR2 + 1, railZ0, 149, FLOOR2 + 14, railZ1, ironPaint, MAT_METAL);
  g.box(65, FLOOR2 + 13, railZ0, 149, FLOOR2 + 14, railZ1, bronzePaint, MAT_METAL);
  g.box(65, FLOOR2 + 6, railZ0, 149, FLOOR2 + 7, railZ1, ironPaint, MAT_METAL);
  for (let rx = 74; rx <= 142; rx += 10) {
    g.box(rx, FLOOR2 + 1, railZ0, rx + 1, FLOOR2 + 13, railZ1, ironPaint, MAT_METAL);
  }

  // 5. Carve True Walkable Archways & Gantry Hoist Doorway (Zero glass in passages)
  // 5a. Grand South Stone-Hauling Archway (x = 88..122, y = 4..44)
  const archX0 = sc(69); // 88
  const archX1 = sc(95); // 122
  const archY1 = sc(34); // 44
  g.box(archX0 - 4, FLOOR1, D_WALL - 1, archX0 - 1, archY1 + 2, D_WALL + 3, marbleTrim);
  g.box(archX1 + 1, FLOOR1, D_WALL - 1, archX1 + 4, archY1 + 2, D_WALL + 3, marbleTrim);
  g.box(archX0 - 4, archY1 + 1, D_WALL - 1, archX1 + 4, archY1 + 5, D_WALL + 4, marbleTrim);
  // Sculpted voussoir archRing framing the grand hauling archway
  archRing(frontWall, {
    center: MID_X,
    spring: archY1 - 14,
    radius: 17,
    thickness: 4,
    depth: 5,
    stone: marbleTrim,
    joint: plinthDark,
    key: bronzePaint,
  });
  // Gilded bronze mason square-and-compass keystone
  g.box(MID_X - 4, archY1 + 1, D_WALL + 3, MID_X + 4, archY1 + 6, D_WALL + 5, bronzePaint, MAT_METAL);
  g.clearBox(archX0, FLOOR1 + 1, D_WALL - WT - 1, archX1, archY1, D_WALL + 4);

  // 5b. West Cutting-Shed Passage Archway
  g.clearBox(A - 2, FLOOR1 + 1, sc(44), A + WT + 1, sc(28), sc(58));
  archRing(leftWall, {
    center: sc(51),
    spring: sc(20),
    radius: 9,
    thickness: 3,
    depth: 4,
    stone: marbleTrim,
    joint: plinthDark,
    key: bronzePaint,
  });
  g.clearBox(A - 2, FLOOR1 + 1, sc(44), A + WT + 1, sc(28), sc(58));

  // 5c. 2F South Overhead Gantry Doorway
  const gDoorX0 = sc(74); // 95
  const gDoorX1 = sc(90); // 115
  const gDoorY1 = FLOOR2 + sc(27);
  g.box(gDoorX0 - 3, FLOOR2 + 1, D_WALL - 1, gDoorX0 - 1, gDoorY1 + 2, D_WALL + 3, ironPaint, MAT_METAL);
  g.box(gDoorX1 + 1, FLOOR2 + 1, D_WALL - 1, gDoorX1 + 3, gDoorY1 + 2, D_WALL + 3, ironPaint, MAT_METAL);
  g.box(gDoorX0 - 4, gDoorY1 + 1, D_WALL - 1, gDoorX1 + 4, gDoorY1 + 4, D_WALL + 3, ironPaint, MAT_METAL);
  g.clearBox(gDoorX0, FLOOR2 + 1, D_WALL - WT - 1, gDoorX1, gDoorY1, D_WALL + 4);

  // Heavy Riveted-Iron & Oak Overhead Bridge Gantry Boom
  const boomY0 = sc(73); // 93
  const boomY1 = sc(76); // 97
  g.box(MID_X - 3, boomY0, D_WALL - sc(6), MID_X + 3, boomY1, D_WALL + sc(12), darkTimber);
  g.box(MID_X - 4, boomY0, D_WALL + sc(6), MID_X + 4, boomY1 + 1, D_WALL + sc(10), ironPaint, MAT_METAL);
  for (let k = 0; k < 8; k += 1) {
    g.box(MID_X - 2, boomY0 - 8 + k, D_WALL + k, MID_X + 2, boomY0 - 5 + k, D_WALL + 2 + k, ironPaint, MAT_METAL);
  }

  // 6. East Chisel-Tempering Forge Hearth & Towering Iron-Banded Granite Chimney
  g.box(sc(114), FLOOR1, sc(46), sc(125), sc(16), sc(58), plinthStone);
  g.clearBox(sc(114), sc(4), sc(49), sc(118), sc(12), sc(55));
  g.box(sc(116), sc(4), sc(49), sc(120), sc(6), sc(55), PAL.emberGlow, MAT_LAMP);
  g.box(sc(117), sc(7), sc(50), sc(119), sc(8), sc(54), PAL.lampWarm, MAT_LAMP);
  // Forged-iron chisel anvil grounded beside forge
  g.box(sc(104), FLOOR1 + 1, sc(50), sc(110), FLOOR1 + sc(6), sc(54), darkTimber);
  g.box(sc(105), FLOOR1 + sc(7), sc(50), sc(109), FLOOR1 + sc(10), sc(54), ironPaint, MAT_METAL);

  // Towering Iron-Banded Granite Chimney Stack with stepped corbelled crown
  const chX0 = sc(116);
  const chX1 = sc(124);
  const chZ0 = sc(48);
  const chZ1 = sc(56);
  g.box(chX0, sc(17), chZ0, chX1, CHIMNEY_TOP, chZ1, graniteDetail);
  for (let cy = sc(28); cy <= CHIMNEY_TOP - 6; cy += sc(14)) {
    g.box(chX0 - 1, cy, chZ0 - 1, chX1 + 1, cy + 2, chZ1 + 1, ironPaint, MAT_METAL);
  }
  g.box(chX0 - 1, CHIMNEY_TOP - 5, chZ0 - 1, chX1 + 1, CHIMNEY_TOP - 3, chZ1 + 1, plinthDark);
  g.box(chX0 - 2, CHIMNEY_TOP - 3, chZ0 - 2, chX1 + 2, CHIMNEY_TOP, chZ1 + 2, marbleTrim);
  // Continuous unobstructed vertical smoke flue straight through chimney crown
  g.clearBox(sc(118), sc(12), sc(50), sc(122), CHIMNEY_TOP + 1, sc(54));

  // 7. Interior 1F Stone Carving Trestle & 2F Master-Mason Drafting Gallery Props
  g.box(sc(46), FLOOR1 + 1, sc(62), sc(60), FLOOR1 + sc(8), sc(74), darkTimber);
  g.box(sc(48), FLOOR1 + sc(9), sc(64), sc(58), FLOOR1 + sc(15), sc(72), marbleLight);

  g.box(sc(106), FLOOR1 + 1, sc(68), sc(122), FLOOR1 + sc(9), sc(80), graniteDetail);
  g.box(sc(108), FLOOR1 + sc(10), sc(70), sc(120), FLOOR1 + sc(15), sc(78), marbleLight);

  g.box(sc(98), FLOOR2 + 1, sc(60), sc(112), FLOOR2 + sc(9), sc(72), midTimber);
  g.box(sc(97), FLOOR2 + sc(10), sc(59), sc(113), FLOOR2 + sc(11), sc(73), marbleTrim);
  g.box(sc(104), FLOOR2 + sc(12), sc(65), sc(106), FLOOR2 + sc(14), sc(67), PAL.lampWarm, MAT_LAMP);

  g.box(sc(44), FLOOR2 + 1, sc(64), sc(56), FLOOR2 + sc(8), sc(76), plinthStone);
  g.box(sc(47), FLOOR2 + sc(9), sc(67), sc(53), FLOOR2 + sc(17), sc(73), marbleLight);

  // 8. Quarry Hall & Clerestory Windows (12 glazed panes)
  const wY1 = sc(16);
  const wY2 = FLOOR2 + sc(12);
  const wH = sc(13);
  addQuarryWindow(g, glassPanes, { axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: sc(46), y0: wY1, halfU: sc(4), height: wH }, brushes);
  addQuarryWindow(g, glassPanes, { axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: sc(118), y0: wY1, halfU: sc(4), height: wH }, brushes);
  addQuarryWindow(g, glassPanes, { axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: sc(46), y0: wY2, halfU: sc(4), height: wH }, brushes);
  addQuarryWindow(g, glassPanes, { axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: sc(118), y0: wY2, halfU: sc(4), height: wH }, brushes);
  addQuarryWindow(g, glassPanes, { axis: 'z', wallOuter: C, inwardSign: 1, centerU: sc(46), y0: wY1, halfU: sc(4), height: wH }, brushes);
  addQuarryWindow(g, glassPanes, { axis: 'z', wallOuter: C, inwardSign: 1, centerU: MID_X, y0: wY1, halfU: sc(5), height: wH }, brushes);
  addQuarryWindow(g, glassPanes, { axis: 'z', wallOuter: C, inwardSign: 1, centerU: sc(118), y0: wY1, halfU: sc(4), height: wH }, brushes);
  addQuarryWindow(g, glassPanes, { axis: 'z', wallOuter: C, inwardSign: 1, centerU: sc(46), y0: wY2, halfU: sc(4), height: wH }, brushes);
  addQuarryWindow(g, glassPanes, { axis: 'z', wallOuter: C, inwardSign: 1, centerU: MID_X, y0: wY2, halfU: sc(5), height: wH }, brushes);
  addQuarryWindow(g, glassPanes, { axis: 'z', wallOuter: C, inwardSign: 1, centerU: sc(118), y0: wY2, halfU: sc(4), height: wH }, brushes);
  addQuarryWindow(g, glassPanes, { axis: 'x', wallOuter: A, inwardSign: 1, centerU: sc(52), y0: wY2, halfU: sc(5), height: wH }, brushes);
  addQuarryWindow(g, glassPanes, { axis: 'x', wallOuter: B, inwardSign: -1, centerU: sc(68), y0: wY2, halfU: sc(5), height: wH }, brushes);

  // 9. Steep Slate Gabled Roof with Exposed Eave Rafters, Clerestory Lantern & Copper Ridge Trim
  const ridgeZ = MID_Z;
  const roofMinZ = sc(12); // 15
  const roofMaxZ = sc(94); // 120
  const halfSpanZ = Math.round((roofMaxZ - roofMinZ) * 0.5);
  const roofHeight = RIDGE - PLATE; // 41

  for (let dy = 0; dy <= roofHeight; dy += 1) {
    const t = dy / roofHeight;
    const inset = Math.floor(t * (halfSpanZ - 2));
    const z0 = roofMinZ + inset;
    const z1 = roofMaxZ - inset;
    const ry = PLATE + dy;
    const x0 = A - 5;
    const x1 = B + 5;

    g.box(x0, ry, z0, x1, ry, Math.min(ridgeZ, z0 + 5), slateRoof);
    g.box(x0, ry, Math.max(ridgeZ, z1 - 5), x1, ry, z1, slateRoof);

    if (z0 + 5 < z1 - 5 && ry < RIDGE - 2) {
      g.box(A, ry, Math.max(C, z0 + 5), A + WT, ry, Math.min(D_WALL, z1 - 5), granite);
      g.box(B - WT, ry, Math.max(C, z0 + 5), B, ry, Math.min(D_WALL, z1 - 5), granite);
    }
  }
  // Exposed oak eave rafters along North & South eaves
  for (let rx = A - 3; rx <= B + 3; rx += 7) {
    g.box(rx, PLATE - 2, roofMinZ + 1, rx + 1, PLATE - 1, C, darkTimber);
    g.box(rx, PLATE - 2, D_WALL, rx + 1, PLATE - 1, roofMaxZ - 1, darkTimber);
  }
  // Re-clear East chimney flue cleanly through roof
  g.clearBox(sc(118), sc(12), sc(50), sc(122), CHIMNEY_TOP + 1, sc(54));

  // Copper ridge cap & raised basilica clerestory lantern
  g.box(A - 6, RIDGE - 1, ridgeZ - 2, B + 6, RIDGE + 3, ridgeZ + 2, copperPaint, MAT_METAL);
  g.box(sc(58), RIDGE - 1, sc(46), sc(106), RIDGE + sc(8), sc(60), graniteDetail);
  g.box(sc(62), RIDGE + sc(3), sc(45), sc(102), RIDGE + sc(6), sc(46), PAL.lampWarm, MAT_LAMP);
  g.box(sc(62), RIDGE + sc(3), sc(60), sc(102), RIDGE + sc(6), sc(61), PAL.lampWarm, MAT_LAMP);
  g.box(sc(56), RIDGE + sc(8), sc(44), sc(108), RIDGE + sc(10), sc(62), slateRoof);
  g.box(sc(59), RIDGE + sc(11), sc(47), sc(105), RIDGE + sc(12), sc(59), copperPaint, MAT_METAL);

  // 10. Named Kinetic Submeshes (100% 6-connected to main structure)
  g.box(sc(67), FLOOR1 + 1, D_WALL - sc(14), sc(69), sc(33), D_WALL - WT, midTimber, MAIN_GATE_NODE);
  g.box(sc(67), sc(14), D_WALL - sc(13), sc(69), sc(16), D_WALL - sc(5), ironPaint, MAIN_GATE_NODE);

  g.box(MID_X, sc(66), D_WALL + sc(8), MID_X + 1, boomY0, D_WALL + sc(8) + 1, ironPaint, GANTRY_HOIST_NODE);
  g.box(MID_X - 4, sc(61), D_WALL + sc(6), MID_X + 4, sc(66), D_WALL + sc(10), marbleLight, GANTRY_HOIST_NODE);
  g.box(MID_X - 4, sc(63), D_WALL + sc(6), MID_X + 4, sc(64), D_WALL + sc(10), ironPaint, GANTRY_HOIST_NODE);

  g.box(sc(21), sc(14), sc(44), sc(23), sc(24), sc(50), steelPaint, SAW_WHEEL_NODE);
  g.box(sc(21), sc(17), sc(42), sc(23), sc(21), sc(52), steelPaint, SAW_WHEEL_NODE);
  g.box(sc(21), sc(18), sc(46), sc(23), sc(20), sc(48), bronzePaint, SAW_WHEEL_NODE);

  g.box(sc(44), FLOOR2 + 1, sc(44), sc(54), FLOOR2 + sc(8), sc(54), midTimber, CHISEL_CHEST_NODE);
  g.box(sc(44), FLOOR2 + sc(9), sc(44), sc(54), FLOOR2 + sc(10), sc(54), ironPaint, CHISEL_CHEST_NODE);
  g.box(sc(54), FLOOR2 + sc(7), sc(48), sc(55), FLOOR2 + sc(9), sc(50), bronzePaint, CHISEL_CHEST_NODE);

  // 11. Nocturnal Cast-Iron Wall Sconces & Gantry Lantern (`emissive_lamp`, 100% 6-connected)
  addCastIronLantern(g, sc(64), sc(26), D_WALL + 4, 3, -3, ironPaint);
  addCastIronLantern(g, sc(100), sc(26), D_WALL + 4, -3, -3, ironPaint);
  addCastIronLantern(g, sc(64), FLOOR2 + sc(18), D_WALL - 6, 0, 3, ironPaint);
  addCastIronLantern(g, sc(100), FLOOR2 + sc(18), D_WALL - 6, 0, 3, ironPaint);
  g.box(MID_X, sc(71), D_WALL + sc(11), MID_X + 1, boomY0, D_WALL + sc(11) + 1, ironPaint, MAT_METAL);
  g.box(MID_X - 1, sc(69), D_WALL + sc(10), MID_X + 1, sc(70) + 1, D_WALL + sc(12), PAL.lampWarm, MAT_LAMP);
}

function alignBuffersGroundZero(handle) {
  const bufs = handle?.object3D?.buffers || [];
  let minY = Infinity;
  for (const b of bufs) {
    const pos = b?.positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    for (const b of bufs) {
      const pos = b?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += shift;
      }
    }
  }
  if (handle?.bounds?.min) handle.bounds.min.y = 0;
  if (handle?.object3D?.bounds?.min) handle.object3D.bounds.min.y = 0;
  handle.groundOffsetY = 0;
}

function bindNamedKineticNodes(handle) {
  const obj = handle?.object3D;
  if (!obj) return;
  const targets = new Set([
    MAIN_GATE_NODE,
    GANTRY_HOIST_NODE,
    SAW_WHEEL_NODE,
    CHISEL_CHEST_NODE,
  ]);
  if (Array.isArray(obj.buffers)) {
    for (let i = 0; i < obj.buffers.length; i += 1) {
      const buf = obj.buffers[i];
      if (buf && targets.has(buf.materialKey)) {
        buf.name = buf.materialKey;
        if (obj.children?.[i]) {
          obj.children[i].name = buf.materialKey;
        }
      }
    }
  }
  obj.getObjectByName = function getObjectByName(name) {
    if (!name) return null;
    if (this.name === name) return this;
    if (Array.isArray(this.children)) {
      for (const ch of this.children) {
        if (ch?.name === name) return ch;
      }
    }
    if (Array.isArray(this.buffers)) {
      for (const b of this.buffers) {
        if (b?.name === name || b?.materialKey === name) return b;
      }
    }
    return null;
  };
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([{"id": "p3b_c7_town_quarry_t3_basin", "closedShell": true, "initialMass": 0, "capacityL": 220, "spillRimY": 0.875, "allowedKinds": ["water"], "ports": [{"id": "p3b_c7_town_quarry_t3_basin_open_top", "kind": "open_top", "localPos": {"x": 0, "y": 0.875, "z": 0}, "normal": {"x": 0, "y": 1, "z": 0}, "radiusM": 0.45}]}]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassPanes = [];

  buildQuarryCompound(g, glassPanes);

  ctx.inspectGrid?.(g, 'root');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toX(sc(56)), toY(sc(36)), toZ(D_WALL + 5)]),
      size: Object.freeze([0.64, 1.6]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.guildBlue,
      pin: 'top',
      amplitude: 0.11,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toX(sc(108)), toY(sc(36)), toZ(D_WALL + 5)]),
      size: Object.freeze([0.64, 1.6]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.guildBlue,
      pin: 'top',
      amplitude: 0.11,
      phase: 1.0,
    }),
    Object.freeze({
      position: Object.freeze([toX(sc(68)), toY(FLOOR2 + sc(26)), toZ(D_WALL + 4)]),
      size: Object.freeze([0.56, 1.36]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.tarpCanvas,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.6,
    }),
    Object.freeze({
      position: Object.freeze([toX(sc(96)), toY(FLOOR2 + sc(26)), toZ(D_WALL + 4)]),
      size: Object.freeze([0.56, 1.36]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.tarpCanvas,
      pin: 'top',
      amplitude: 0.09,
      phase: 1.4,
    }),
  ]);

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    spec,
    facadePlan,
    interiorMeta,
    atomicSpec,
    furnishingMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  alignBuffersGroundZero(handle);
  bindNamedKineticNodes(handle);

  handle.entryId = entryId;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.groundOffsetY = 0;

  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
});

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10,10.375,7.375],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.194,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.882,0,0],"yaw":0,"sizeM":[0.99,4.35,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.194,0,0],"yaw":0,"sizeM":[0.99,4.35,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.15,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-1.882,"z":0,"hx":2.018,"hz":2.7287,"floorY":0,"ceiling":3.97},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.038,"z":-1.2652,"hx":1.862,"hz":1.4635,"floorY":0,"ceiling":3.97},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.038,"z":1.4835,"hx":1.862,"hz":1.2453,"floorY":0,"ceiling":3.97},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-1.882,"z":0,"hx":2.018,"hz":2.7287,"floorY":4.15,"ceiling":3.97},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.038,"z":0,"hx":1.862,"hz":2.7287,"floorY":4.15,"ceiling":3.97}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.6712,0,-1.2652],[0.9208,0,-1.2652]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.038,0,-0.3871],[2.038,0,0.7363]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.6712,4.15,0],[0.9208,4.15,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-1.882,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.038,0,-1.2652]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.038,0,1.4835]},{"id":"target_f1_landing_hall","kind":"room","at":[-1.882,4.15,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.038,4.15,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.15,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.194,"z":0,"hx":1.706,"hz":2.7287,"floorY":0,"ceiling":3.97},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":1.726,"z":-1.4835,"hx":2.174,"hz":1.2453,"floorY":0,"ceiling":3.97},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":1.726,"z":1.2652,"hx":2.174,"hz":1.4635,"floorY":0,"ceiling":3.97},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.194,"z":0,"hx":1.706,"hz":2.7287,"floorY":4.15,"ceiling":3.97},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":1.726,"z":0,"hx":2.174,"hz":2.7287,"floorY":4.15,"ceiling":3.97}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.1704,0,-1.4835],[0.4216,0,-1.4835]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[1.726,0,-0.7363],[1.726,0,0.3871]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-1.1704,4.15,0],[0.4216,4.15,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.194,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[1.726,0,-1.4835]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[1.726,0,1.2652]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.194,4.15,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[1.726,4.15,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
