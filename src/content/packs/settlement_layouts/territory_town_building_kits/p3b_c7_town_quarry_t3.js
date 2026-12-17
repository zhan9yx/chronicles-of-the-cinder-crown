/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_quarry_t3.js
 * Phase 3 (P3B32 Seat 3) - Territory Stone Quarry & Master Masonry Compound Tier 3 (`c7_town_quarry_t3`).
 *
 * Preserves the Tier-3 dressed-granite quarry workshop aesthetic:
 * - Multi-stepped granite plinth, sculpted corner buttresses, and South stone-hauling
 *   apron grounded solidly to y = 0.
 * - Lofty granite masonry cutting hall with grand South hauling archway, West open-air
 *   stone-sawing shed with dry-carved masonry cooling trough registered via 3D
 *   `waterLayout` v2 (strictly zero baked water voxels), and East chisel-tempering
 *   forge with a towering iron-banded granite chimney and continuous vertical flue.
 * - Steep slate gabled roof with raised basilica clerestory lantern, copper ridge trim,
 *   and heavy timber-and-iron overhead bridge gantry crane projecting from the South
 *   2F hoist gable.
 * - Fixes `levels_disconnected` with a continuous 1:2 walkable straight stone-and-iron
 *   staircase along the North interior wall linking the 1F stone-cutting hall (+0.16m)
 *   to the 2F winch and master-mason drafting gallery (+3.28m) with >= 2.0m headroom
 *   and zero floating voxels.
 * - Nocturnal cast-iron wall sconces, gantry lantern, forge embers, and warm windows.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_town_quarry_t3';

const VS = 0.08;
const GRID_W = 148;
const GRID_H = 136;
const GRID_D = 112;

const GRADE = 0;
const FLOOR1 = 2; // +0.16m
const FLOOR2 = 41; // +3.28m (39 voxels = 3.12m rise)
const PLATE = 78; // +6.24m (37 voxels = 2.96m 2F height)
const RIDGE = 110; // +8.80m
const CHIMNEY_TOP = 128; // +10.24m

const A = 34;
const B = 130;
const C = 18;
const D_WALL = 88;
const MID_X = 82;
const MID_Z = 53;
const WT = 4;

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
const STORY1_M = +((FLOOR2 - FLOOR1) * VS).toFixed(4); // 3.12m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(4); // 2.96m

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

export const waterLayout = Object.freeze({
  version: 2,
  basins: Object.freeze([
    Object.freeze({
      id: 'stone_saw_cooling_trough',
      kind: 'cooling_trough',
      waterLevelY: toY(8),
      floorY: toY(3),
      rimY: toY(10),
      bounds: Object.freeze({
        minX: toX(16),
        maxX: toX(28),
        minZ: toZ(60),
        maxZ: toZ(74),
      }),
      tint: 0x4a7f8a,
      opacity: 0.72,
      flowSpeed: 0.22,
    }),
  ]),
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
  waterLayout,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(27 * VS).toFixed(4),
    height: +(32 * VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 27,
    heightCells: 32,
  }),
  footprintMeters: Object.freeze([
    +((B - A - WT * 2) * VS).toFixed(4),
    +((D_WALL - C - WT * 2) * VS).toFixed(4),
  ]),
  waterLayout,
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
    pivot: Object.freeze([toX(69), FLOOR1_M, toZ(D_WALL - 4)]),
    minAngleRad: 0,
    maxAngleRad: 1.48,
    speedRadPerSec: 1.5,
  }),
  Object.freeze({
    id: GANTRY_HOIST_NODE,
    node: GANTRY_HOIST_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(MID_X), toY(73), toZ(D_WALL + 8)]),
    amplitudeRad: 0.14,
    speedRadPerSec: 1.25,
  }),
  Object.freeze({
    id: SAW_WHEEL_NODE,
    node: SAW_WHEEL_NODE,
    kind: 'spin',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(22), toY(19), toZ(47)]),
    speedRadPerSec: 0.9,
  }),
  Object.freeze({
    id: CHISEL_CHEST_NODE,
    node: CHISEL_CHEST_NODE,
    kind: 'hinged_lid',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(49), toY(FLOOR2 + 9), toZ(44)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL - 8) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_stone_saw',
      kind: 'station',
      position: Object.freeze({ x: toX(22), y: FLOOR1_M, z: toZ(47) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(12), y: FLOOR1_M, z: toZ(47) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(17), y: FLOOR1_M, z: toZ(47) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(10), y: FLOOR1_M, z: toZ(47) }) }),
      facingDeg: 90,
    }),
    Object.freeze({
      id: 'sock_gantry_winch',
      kind: 'control',
      position: Object.freeze({ x: toX(MID_X), y: FLOOR2_M, z: toZ(D_WALL - 6) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR2_M, z: toZ(D_WALL - 14) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR2_M, z: toZ(D_WALL - 8) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR2_M, z: toZ(D_WALL - 16) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_chisel_chest',
      kind: 'storage',
      position: Object.freeze({ x: toX(49), y: FLOOR2_M, z: toZ(49) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(58), y: FLOOR2_M, z: toZ(49) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(54), y: FLOOR2_M, z: toZ(49) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(60), y: FLOOR2_M, z: toZ(49) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_cooling_trough',
      kind: 'water',
      position: Object.freeze({ x: toX(22), y: FLOOR1_M, z: toZ(67) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(8), y: FLOOR1_M, z: toZ(67) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(13), y: FLOOR1_M, z: toZ(67) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(7), y: FLOOR1_M, z: toZ(67) }) }),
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
      at: Object.freeze([toX(MID_X), toY(FLOOR1 + 16), toZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'quarry_saw_station',
      kind: 'station',
      socket: 'sock_stone_saw',
      node: SAW_WHEEL_NODE,
      at: Object.freeze([toX(22), toY(FLOOR1 + 10), toZ(47)]),
      rotation: Object.freeze([0, 0.7071, 0, 0.7071]),
      domain: 'stone_masonry',
    }),
    Object.freeze({
      id: 'quarry_gantry_control',
      kind: 'control',
      socket: 'sock_gantry_winch',
      node: GANTRY_HOIST_NODE,
      at: Object.freeze([toX(MID_X), toY(FLOOR2 + 16), toZ(D_WALL - 6)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'quarry_chisel_storage',
      kind: 'storage',
      socket: 'sock_chisel_chest',
      node: CHISEL_CHEST_NODE,
      at: Object.freeze([toX(49), toY(FLOOR2 + 8), toZ(49)]),
      rotation: Object.freeze([0, 0.7071, 0, 0.7071]),
      accepts: Object.freeze(['granite_block', 'marble_slab', 'mason_chisel', 'blueprint']),
      slots: 20,
    }),
    Object.freeze({
      id: 'quarry_cooling_water',
      kind: 'water',
      socket: 'sock_cooling_trough',
      node: SAW_WHEEL_NODE,
      at: Object.freeze([toX(22), toY(8), toZ(67)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function makeGranite(hiHex, loHex) {
  const dark = shadeColorHex(loHex, 0.9);
  return (x, y, z) => {
    const course = Math.floor(y / 5);
    if (y % 5 === 0) return dark;
    return (((Math.floor(x / 7) + Math.floor(z / 7) + course) & 1) === 0) ? hiHex : loHex;
  };
}

function makeCourseRoof(hexA, hexB) {
  return (x, y) => ((y & 1) === 0 ? hexA : hexB);
}

function addCastIronLantern(g, x, y, z, mountDx, mountDz) {
  const x0 = Math.min(x, x + mountDx);
  const x1 = Math.max(x, x + mountDx);
  const z0 = Math.min(z, z + mountDz);
  const z1 = Math.max(z, z + mountDz);
  g.box(x0, y + 3, z0, x1, y + 4, z1, PAL.ironDark, MAT_METAL);
  g.box(x - 1, y + 2, z - 1, x + 1, y + 2, z + 1, PAL.ironDark, MAT_METAL);
  g.box(x - 1, y, z - 1, x + 1, y + 1, z + 1, PAL.lampWarm, MAT_LAMP);
  g.box(x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, PAL.ironDark, MAT_METAL);
}

function addQuarryWindow(g, glassPanes, opts) {
  const {
    axis,
    wallOuter,
    inwardSign,
    centerU,
    y0,
    halfU,
    height,
  } = opts;
  const y1 = y0 + height;
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;

  if (axis === 'z') {
    const zIn = wallOuter + inwardSign * (WT + 1);
    const z0 = Math.min(wallOuter, zIn);
    const z1 = Math.max(wallOuter, zIn);
    g.box(u0 - 2, y0 - 2, wallOuter - inwardSign, u1 + 2, y0 - 1, wallOuter + inwardSign, PAL.marbleTrim);
    g.box(u0 - 2, y1 + 1, wallOuter - inwardSign, u1 + 2, y1 + 2, wallOuter + inwardSign, PAL.marbleTrim);
    g.box(u0 - 2, y0 - 1, wallOuter, u0 - 1, y1 + 1, wallOuter + inwardSign, PAL.marbleTrim);
    g.box(u1 + 1, y0 - 1, wallOuter, u1 + 2, y1 + 1, wallOuter + inwardSign, PAL.marbleTrim);
    g.clearBox(u0, y0, z0, u1, y1, z1);
    const zPane = wallOuter + inwardSign * 2;
    g.box(centerU, y0, zPane, centerU, y1, zPane, PAL.ironDark, MAT_METAL);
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
    g.box(wallOuter - inwardSign, y0 - 2, u0 - 2, wallOuter + inwardSign, y0 - 1, u1 + 2, PAL.marbleTrim);
    g.box(wallOuter - inwardSign, y1 + 1, u0 - 2, wallOuter + inwardSign, y1 + 2, u1 + 2, PAL.marbleTrim);
    g.box(wallOuter, y0 - 1, u0 - 2, wallOuter + inwardSign, y1 + 1, u0 - 1, PAL.marbleTrim);
    g.box(wallOuter, y0 - 1, u1 + 1, wallOuter + inwardSign, y1 + 1, u1 + 2, PAL.marbleTrim);
    g.clearBox(x0, y0, u0, x1, y1, u1);
    const xPane = wallOuter + inwardSign * 2;
    g.box(xPane, y0, centerU, xPane, y1, centerU, PAL.ironDark, MAT_METAL);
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
  const plinthStone = makeGranite(PAL.foundMid, PAL.foundDark);
  const granite = makeGranite(PAL.graniteA, PAL.graniteB);
  const flagFloor = makeGranite(PAL.flagstoneA, PAL.flagstoneB);
  const oakFloor = makeGranite(PAL.floorOakA, PAL.floorOakB);
  const darkTimber = paint('timber', PAL.timberDark);
  const slateRoof = makeCourseRoof(PAL.slateRoofA, PAL.slateRoofB);

  // 1. Multi-Stepped Dressed-Granite Base & South Stone-Hauling Apron (y = 0..FLOOR1)
  g.box(A - 4, 0, C - 4, B + 4, 1, D_WALL + 4, plinthStone);
  g.box(A - 2, 1, C - 2, B + 2, FLOOR1, D_WALL + 2, plinthStone);
  g.box(A + WT, FLOOR1, C + WT, B - WT, FLOOR1, D_WALL - WT, flagFloor);

  // South hauling ramp apron (z = D_WALL+2..102)
  g.box(MID_X - 20, 0, D_WALL + 2, MID_X + 20, FLOOR1, 98, plinthStone);
  g.box(MID_X - 18, 0, 99, MID_X + 18, 1, 100, PAL.marbleTrim);
  g.box(MID_X - 18, 0, 101, MID_X + 18, 0, 102, PAL.marbleTrim);

  // 2. West Open-Air Stone-Sawing & Polishing Shed + Dry-Carved Cooling Trough
  // Grounded granite deck under West wing (x = 12..A, z = 34..78, y = 0..FLOOR1)
  g.box(12, 0, 34, A, FLOOR1, 78, plinthStone);
  // Shed support oak columns grounded to y = 0
  for (const sz of [36, 56, 76]) {
    g.box(13, 0, sz - 1, 15, 36, sz + 1, darkTimber);
    g.box(12, 0, sz - 2, 16, 4, sz + 2, plinthStone);
  }
  // Shed roof sloping out from West wall (x = 11..A, y = 35..43)
  for (let k = 0; k <= 23; k += 1) {
    const sy = 43 - Math.floor(k / 3);
    g.box(A - k, sy, 34, A - k, sy + 1, 78, slateRoof);
  }
  // West Stone-Cutting Saw Frame grounded on West deck (x = 18..28, z = 42..52)
  g.box(18, FLOOR1 + 1, 42, 28, FLOOR1 + 9, 52, plinthStone);
  g.box(19, FLOOR1 + 10, 44, 27, FLOOR1 + 12, 50, PAL.marbleLight);
  g.box(21, FLOOR1 + 10, 41, 23, FLOOR1 + 24, 43, PAL.ironDark, MAT_METAL);
  g.box(21, FLOOR1 + 10, 51, 23, FLOOR1 + 24, 53, PAL.ironDark, MAT_METAL);
  g.box(21, FLOOR1 + 23, 41, 23, FLOOR1 + 24, 53, PAL.ironDark, MAT_METAL);

  // Dry-carved masonry cooling trough (x = 14..30, z = 58..76, y = 0..10; strictly zero water voxels)
  g.box(14, 0, 58, 30, 10, 76, plinthStone);
  g.clearBox(16, 4, 60, 28, 11, 74);
  g.box(14, 10, 58, 30, 10, 59, PAL.marbleTrim);
  g.box(14, 10, 75, 30, 10, 76, PAL.marbleTrim);
  g.box(14, 10, 58, 15, 10, 76, PAL.marbleTrim);
  g.box(29, 10, 58, 30, 10, 76, PAL.marbleTrim);

  // 3. Main 2-Story Thick Granite Masonry Hall Shell
  g.box(A, FLOOR1, C, B, 14, C + WT, plinthStone);
  g.box(A, FLOOR1, D_WALL - WT, B, 14, D_WALL, plinthStone);
  g.box(A, FLOOR1, C, A + WT, 14, D_WALL, plinthStone);
  g.box(B - WT, FLOOR1, C, B, 14, D_WALL, plinthStone);

  g.box(A, 15, C, B, PLATE, C + WT, granite);
  g.box(A, 15, D_WALL - WT, B, PLATE, D_WALL, granite);
  g.box(A, 15, C, A + WT, PLATE, D_WALL, granite);
  g.box(B - WT, 15, C, B, PLATE, D_WALL, granite);

  // Sculpted Stepped Granite Buttresses along South & North Facades
  for (const bx of [A + 2, 56, 108, B - 2]) {
    g.box(bx - 2, 0, D_WALL, bx + 2, 26, D_WALL + 4, plinthStone);
    g.box(bx - 2, 27, D_WALL, bx + 2, PLATE - 2, D_WALL + 2, PAL.marbleTrim);
    g.box(bx - 2, 0, C - 4, bx + 2, 26, C, plinthStone);
    g.box(bx - 2, 27, C - 2, bx + 2, PLATE - 2, C, PAL.marbleTrim);
  }
  // Marble stringcourse & eave cornice bands
  g.box(A - 2, FLOOR2 - 1, C - 2, B + 2, FLOOR2 + 1, D_WALL + 2, PAL.marbleTrim);
  g.clearBox(A + WT + 1, FLOOR2 - 1, C + WT + 1, B - WT - 1, FLOOR2 + 1, D_WALL - WT - 1);
  g.box(A - 2, PLATE - 2, C - 2, B + 2, PLATE + 1, D_WALL + 2, PAL.marbleTrim);
  g.clearBox(A + WT + 1, PLATE - 2, C + WT + 1, B - WT - 1, PLATE + 1, D_WALL - WT - 1);

  // 4. 2F Floor Slab & Continuous 1:2 Straight Stone & Iron Staircase along North Wall
  g.box(A + WT, FLOOR2 - 2, C + WT, B - WT, FLOOR2, D_WALL - WT, oakFloor);
  // Flush stairwell cutout along North wall (x = 52..117, z = 22..35)
  g.clearBox(52, FLOOR2 - 2, 22, 117, FLOOR2 + 2, 35);

  // Single-run straight 1:2 stone-and-iron staircase (39 steps: sy = 3..41, tread = 2 voxels: sx0 = 40 + s*2)
  // Width = 14 voxels (z = 22..35 = 1.12m), flush with 2F deck at x = 118..126 and South deck z = 36..84
  for (let s = 0; s < 39; s += 1) {
    const sy = FLOOR1 + 1 + s;
    const sx0 = 40 + s * 2;
    g.box(sx0, FLOOR1, 22, sx0 + 1, sy, 35, granite);
    g.box(sx0, sy, 22, sx0 + 1, sy, 22, PAL.ironDark, MAT_METAL);
    g.box(sx0, sy, 35, sx0 + 1, sy, 35, PAL.ironDark, MAT_METAL);
  }
  // 2F Forged-Iron Stairwell Safety Guardrail along South edge (x = 51..117, z = 36..37)
  g.box(51, FLOOR2 + 1, 22, 52, FLOOR2 + 11, 37, PAL.ironDark, MAT_METAL);
  g.box(116, FLOOR2 + 1, 36, 117, FLOOR2 + 11, 37, PAL.ironDark, MAT_METAL);
  g.box(51, FLOOR2 + 10, 36, 117, FLOOR2 + 11, 37, PAL.bronzeGold, MAT_METAL);
  g.box(51, FLOOR2 + 5, 36, 117, FLOOR2 + 6, 37, PAL.ironDark, MAT_METAL);
  for (let rx = 58; rx <= 110; rx += 8) {
    g.box(rx, FLOOR2 + 1, 36, rx + 1, FLOOR2 + 10, 37, PAL.ironDark, MAT_METAL);
  }

  // 5. Carve True Walkable Archways & Gantry Hoist Doorway (Zero glass in passages)
  // 5a. Grand South Stone-Hauling Archway (x = 69..95, y = 3..34, z = D_WALL-4..D_WALL+3)
  g.box(66, FLOOR1, D_WALL - 1, 68, 36, D_WALL + 2, PAL.marbleTrim);
  g.box(96, FLOOR1, D_WALL - 1, 98, 36, D_WALL + 2, PAL.marbleTrim);
  g.box(66, 35, D_WALL - 1, 98, 38, D_WALL + 3, PAL.marbleTrim);
  // Gilded bronze mason square-and-compass keystone
  g.box(MID_X - 3, 35, D_WALL + 2, MID_X + 3, 39, D_WALL + 4, PAL.bronzeGold, MAT_METAL);
  g.clearBox(69, FLOOR1 + 1, D_WALL - WT - 1, 95, 34, D_WALL + 3);

  // 5b. West Cutting-Shed Passage Archway (x = A-1..A+WT+1, y = 3..28, z = 44..58)
  g.clearBox(A - 1, FLOOR1 + 1, 44, A + WT + 1, 28, 58);

  // 5c. 2F South Overhead Gantry Doorway (x = 74..90, y = FLOOR2+1..FLOOR2+27, z = D_WALL-4..D_WALL+3)
  g.box(72, FLOOR2 + 1, D_WALL - 1, 73, FLOOR2 + 29, D_WALL + 2, PAL.ironDark, MAT_METAL);
  g.box(91, FLOOR2 + 1, D_WALL - 1, 92, FLOOR2 + 29, D_WALL + 2, PAL.ironDark, MAT_METAL);
  g.box(71, FLOOR2 + 28, D_WALL - 1, 93, FLOOR2 + 30, D_WALL + 2, PAL.ironDark, MAT_METAL);
  g.clearBox(74, FLOOR2 + 1, D_WALL - WT - 1, 90, FLOOR2 + 27, D_WALL + 3);

  // Heavy Riveted-Iron & Oak Overhead Bridge Gantry Boom (y = 73..76, z = D_WALL-6..D_WALL+12)
  g.box(MID_X - 2, 73, D_WALL - 6, MID_X + 2, 76, D_WALL + 12, darkTimber);
  g.box(MID_X - 3, 73, D_WALL + 6, MID_X + 3, 77, D_WALL + 10, PAL.ironDark, MAT_METAL);
  for (let k = 0; k < 6; k += 1) {
    g.box(MID_X - 1, 67 + k, D_WALL + k, MID_X + 1, 69 + k, D_WALL + 2 + k, PAL.ironDark, MAT_METAL);
  }

  // 6. East Chisel-Tempering Forge Hearth & Towering Iron-Banded Granite Chimney
  // Grounded granite forge base (x = 114..125, z = 46..58, y = 2..16)
  g.box(114, FLOOR1, 46, 125, 16, 58, plinthStone);
  g.clearBox(114, 4, 49, 118, 12, 55);
  g.box(116, 4, 49, 120, 6, 55, PAL.emberGlow, MAT_LAMP);
  g.box(117, 7, 50, 119, 8, 54, PAL.lampWarm, MAT_LAMP);
  // Forged-iron chisel anvil grounded beside forge (x = 104..110, z = 50..54)
  g.box(104, FLOOR1 + 1, 50, 110, FLOOR1 + 6, 54, darkTimber);
  g.box(105, FLOOR1 + 7, 50, 109, FLOOR1 + 10, 54, PAL.ironDark, MAT_METAL);

  // Towering Iron-Banded Granite Chimney Stack (x = 116..124, z = 48..56, y = 17..CHIMNEY_TOP)
  g.box(116, 17, 48, 124, CHIMNEY_TOP, 56, granite);
  for (let cy = 28; cy <= CHIMNEY_TOP - 4; cy += 14) {
    g.box(115, cy, 47, 125, cy + 1, 57, PAL.ironDark, MAT_METAL);
  }
  g.box(115, CHIMNEY_TOP - 2, 47, 125, CHIMNEY_TOP, 57, PAL.marbleTrim);
  // Continuous unobstructed vertical smoke flue straight through chimney crown
  g.clearBox(118, 12, 50, 122, CHIMNEY_TOP, 54);

  // 7. Interior 1F Stone Carving Trestle & 2F Master-Mason Drafting Gallery Props
  // 1F Cut Marble Block & Carving Trestle (x = 46..60, z = 62..74)
  g.box(46, FLOOR1 + 1, 62, 60, FLOOR1 + 8, 74, darkTimber);
  g.box(48, FLOOR1 + 9, 64, 58, FLOOR1 + 15, 72, PAL.marbleLight);

  // 1F East Dressed Ashlar Block Stack (x = 106..122, z = 68..80)
  g.box(106, FLOOR1 + 1, 68, 122, FLOOR1 + 9, 80, granite);
  g.box(108, FLOOR1 + 10, 70, 120, FLOOR1 + 15, 78, PAL.marbleLight);

  // 2F Master Mason Drafting & Sculpture Desk (x = 98..112, z = 60..72)
  g.box(98, FLOOR2 + 1, 60, 112, FLOOR2 + 9, 72, PAL.timberMid);
  g.box(97, FLOOR2 + 10, 59, 113, FLOOR2 + 11, 73, PAL.marbleTrim);
  g.box(104, FLOOR2 + 12, 65, 106, FLOOR2 + 14, 67, PAL.lampWarm, MAT_LAMP);

  // 2F Marble Sculpture Pedestals (x = 44..56, z = 64..76)
  g.box(44, FLOOR2 + 1, 64, 56, FLOOR2 + 8, 76, plinthStone);
  g.box(47, FLOOR2 + 9, 67, 53, FLOOR2 + 17, 73, PAL.marbleLight);

  // 8. Quarry Hall & Clerestory Windows (12 glazed panes)
  addQuarryWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: 46, y0: 16, halfU: 4, height: 13,
  });
  addQuarryWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: 118, y0: 16, halfU: 4, height: 13,
  });
  addQuarryWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: 46, y0: FLOOR2 + 12, halfU: 4, height: 13,
  });
  addQuarryWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: 118, y0: FLOOR2 + 12, halfU: 4, height: 13,
  });
  addQuarryWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 46, y0: 16, halfU: 4, height: 13,
  });
  addQuarryWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 82, y0: 16, halfU: 5, height: 13,
  });
  addQuarryWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 118, y0: 16, halfU: 4, height: 13,
  });
  addQuarryWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 46, y0: FLOOR2 + 12, halfU: 4, height: 13,
  });
  addQuarryWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 82, y0: FLOOR2 + 12, halfU: 5, height: 13,
  });
  addQuarryWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 118, y0: FLOOR2 + 12, halfU: 4, height: 13,
  });
  addQuarryWindow(g, glassPanes, {
    axis: 'x', wallOuter: A, inwardSign: 1, centerU: 52, y0: FLOOR2 + 12, halfU: 5, height: 13,
  });
  addQuarryWindow(g, glassPanes, {
    axis: 'x', wallOuter: B, inwardSign: -1, centerU: 68, y0: FLOOR2 + 12, halfU: 5, height: 13,
  });

  // 9. Steep Slate Gabled Roof with Raised Basilica Clerestory Lantern & Copper Ridge Trim
  const ridgeZ = MID_Z;
  const roofMinZ = 12;
  const roofMaxZ = 94;
  const halfSpanZ = 41;
  const roofHeight = RIDGE - PLATE; // 32 voxels

  for (let dy = 0; dy <= roofHeight; dy += 1) {
    const t = dy / roofHeight;
    const inset = Math.floor(t * (halfSpanZ - 2));
    const z0 = roofMinZ + inset;
    const z1 = roofMaxZ - inset;
    const ry = PLATE + dy;
    const x0 = A - 4;
    const x1 = B + 4;

    g.box(x0, ry, z0, x1, ry, Math.min(ridgeZ, z0 + 4), slateRoof);
    g.box(x0, ry, Math.max(ridgeZ, z1 - 4), x1, ry, z1, slateRoof);

    if (z0 + 4 < z1 - 4 && ry < RIDGE - 2) {
      g.box(A, ry, Math.max(C, z0 + 4), A + WT, ry, Math.min(D_WALL, z1 - 4), granite);
      g.box(B - WT, ry, Math.max(C, z0 + 4), B, ry, Math.min(D_WALL, z1 - 4), granite);
    }
  }
  // Re-clear East chimney flue cleanly through roof
  g.clearBox(118, 12, 50, 122, CHIMNEY_TOP, 54);

  // Copper ridge cap & raised basilica clerestory lantern (x = 58..106, z = 46..60, y = RIDGE-1..RIDGE+12)
  g.box(A - 5, RIDGE - 1, ridgeZ - 2, B + 5, RIDGE + 2, ridgeZ + 2, PAL.copperTrim);
  g.box(58, RIDGE - 1, 46, 106, RIDGE + 8, 60, granite);
  g.box(62, RIDGE + 3, 45, 102, RIDGE + 6, 46, PAL.lampWarm, MAT_LAMP);
  g.box(62, RIDGE + 3, 60, 102, RIDGE + 6, 61, PAL.lampWarm, MAT_LAMP);
  g.box(56, RIDGE + 8, 44, 108, RIDGE + 10, 62, slateRoof);
  g.box(59, RIDGE + 11, 47, 105, RIDGE + 12, 59, PAL.copperTrim);

  // 10. Named Kinetic Submeshes (100% 6-connected to main structure)
  // 10a. Open iron-reinforced oak hauling gate leaf parked inside West jamb
  g.box(67, FLOOR1 + 1, D_WALL - 14, 69, 33, D_WALL - 4, PAL.timberMid, MAIN_GATE_NODE);
  g.box(67, 14, D_WALL - 13, 69, 16, D_WALL - 5, PAL.ironDark, MAIN_GATE_NODE);

  // 10b. Overhead Gantry Chain & Suspended Cut-Marble Block hanging beneath South gantry boom (touches y = 73)
  g.box(MID_X, 66, D_WALL + 8, MID_X, 73, D_WALL + 8, PAL.ironDark, GANTRY_HOIST_NODE);
  g.box(MID_X - 3, 61, D_WALL + 6, MID_X + 3, 66, D_WALL + 10, PAL.marbleLight, GANTRY_HOIST_NODE);
  g.box(MID_X - 3, 63, D_WALL + 6, MID_X + 3, 64, D_WALL + 10, PAL.ironDark, GANTRY_HOIST_NODE);

  // 10c. Geared Stone-Cutting Saw Wheel mounted directly on West saw frame (touches y = 14 & frame uprights)
  g.box(21, 14, 44, 23, 24, 50, PAL.steelBright, SAW_WHEEL_NODE);
  g.box(21, 17, 42, 23, 21, 52, PAL.steelBright, SAW_WHEEL_NODE);
  g.box(21, 18, 46, 23, 20, 48, PAL.bronzeGold, SAW_WHEEL_NODE);

  // 10d. 2F Master-Mason Chisel & Blueprint Chest grounded on FLOOR2 (x = 44..54, z = 44..54)
  g.box(44, FLOOR2 + 1, 44, 54, FLOOR2 + 8, 54, PAL.timberMid, CHISEL_CHEST_NODE);
  g.box(44, FLOOR2 + 9, 44, 54, FLOOR2 + 10, 54, PAL.ironDark, CHISEL_CHEST_NODE);
  g.box(54, FLOOR2 + 7, 48, 55, FLOOR2 + 9, 50, PAL.bronzeGold, CHISEL_CHEST_NODE);

  // 11. Nocturnal Cast-Iron Wall Sconces & Gantry Lantern (`emissive_lamp`, 100% 6-connected)
  addCastIronLantern(g, 64, 26, D_WALL + 3, 2, -2);
  addCastIronLantern(g, 100, 26, D_WALL + 3, -2, -2);
  addCastIronLantern(g, 64, FLOOR2 + 18, D_WALL - 5, 0, 2);
  addCastIronLantern(g, 100, FLOOR2 + 18, D_WALL - 5, 0, 2);
  // Gantry boom hanging work lantern anchored directly to gantry boom at y = 73, z = D_WALL + 11
  g.box(MID_X, 71, D_WALL + 11, MID_X, 73, D_WALL + 11, PAL.ironDark, MAT_METAL);
  g.box(MID_X - 1, 69, D_WALL + 10, MID_X + 1, 70, D_WALL + 12, PAL.lampWarm, MAT_LAMP);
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

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassPanes = [];

  buildQuarryCompound(g, glassPanes);

  ctx.inspectGrid?.(g, 'root');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toX(56), toY(36), toZ(D_WALL + 4)]),
      size: Object.freeze([0.64, 1.6]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.guildBlue,
      pin: 'top',
      amplitude: 0.11,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toX(108), toY(36), toZ(D_WALL + 4)]),
      size: Object.freeze([0.64, 1.6]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.guildBlue,
      pin: 'top',
      amplitude: 0.11,
      phase: 1.0,
    }),
    Object.freeze({
      position: Object.freeze([toX(68), toY(FLOOR2 + 26), toZ(D_WALL + 3)]),
      size: Object.freeze([0.56, 1.36]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.tarpCanvas,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.6,
    }),
    Object.freeze({
      position: Object.freeze([toX(96), toY(FLOOR2 + 26), toZ(D_WALL + 3)]),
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
    waterLayout,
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
  handle.waterLayout = waterLayout;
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
  waterLayout,
  kineticParts,
  build,
});
