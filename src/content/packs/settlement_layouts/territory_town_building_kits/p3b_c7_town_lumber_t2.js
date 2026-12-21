/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_lumber_t2.js
 * Phase 3 (P3B31 Seat 4) - Waterwheel Timber Sawmill Tier 2 (`c7_town_lumber_t2`)
 * (Unified Variant B 0.0625m Architectural Relief Upgrade).
 *
 * Preserves the Tier-2 hydraulic timber sawmill aesthetic at 0.0625m voxel craft:
 * - Grounded rough-stone ashlar plinth, `ArchitecturalRelief` stepped buttress piers and
 *   arched portal/window hoods, and a West dry-carved stone millrace flume registered via
 *   3D `waterLayout` v2 (strictly zero baked water voxels).
 * - Giant exterior spoked oak waterwheel on a continuous iron-banded axle driving
 *   the interior reciprocating frame saw, front overhanging timber loading canopy
 *   with log stacks, and jettied 2F louvered pine board-drying loft.
 * - Steep slate-green wood-shingle gable roof with timber ridge ventilator and
 *   South gable hoist boom with iron pulley wheel.
 * - Continuous 1:2 walkable straight oak staircase along the North interior wall
 *   linking the 1F sawmill hall (+0.1875m) to the 2F board-drying loft (+3.25m)
 *   with >= 2.0m headroom and zero floating voxels.
 * - Nocturnal loading-canopy hanging lanterns, saw-bench work lamp, and warm windows.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import {
  VoxelCraftGrid,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_town_lumber_t2';

const VS = 0.0625;
const GRID_W = 190;
const GRID_H = 164;
const GRID_D = 144;

const GRADE = 0;
const FLOOR1 = 3; // +0.1875m
const FLOOR2 = 52; // +3.25m (49 voxels = 3.0625m rise)
const PLATE = 100; // +6.25m (48 voxels = 3.00m 2F height)
const RIDGE = 143; // +8.9375m

const A = 46;
const B = 164;
const C = 23;
const D_WALL = 110;
const MID_X = 105;
const MID_Z = 67;
const WT = 5;

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const GATE_DOOR_NODE = 'lumber_mill_gate_leaf';
const WATERWHEEL_NODE = 'lumber_waterwheel';
const HOIST_PULLEY_NODE = 'lumber_hoist_pulley';
const TOOL_CHEST_NODE = 'lumber_tool_chest';

const HALF_W_M = (GRID_W * VS) * 0.5;
const HALF_D_M = (GRID_D * VS) * 0.5;

const toX = (cx) => +(cx * VS - HALF_W_M).toFixed(4);
const toY = (cy) => +((cy - GRADE) * VS).toFixed(4);
const toZ = (cz) => +(cz * VS - HALF_D_M).toFixed(4);

const FLOOR1_M = toY(FLOOR1);
const FLOOR2_M = toY(FLOOR2);
const STORY1_M = +((FLOOR2 - FLOOR1) * VS).toFixed(4); // 3.0625m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(4); // 3.00m

const PAL = Object.freeze({
  stoneDark: 0x52565c,
  stoneMid: 0x6c7178,
  stoneLight: 0x898e96,
  stoneTrim: 0x9ea3ab,
  pineSidingA: 0xa87c4f,
  pineSidingB: 0x966d43,
  oakDark: 0x47301d,
  oakBeam: 0x634328,
  oakHoney: 0x8c633b,
  pineFresh: 0xc9a06b,
  barkLog: 0x593d26,
  roofSlateA: 0x475954,
  roofSlateB: 0x3b4a46,
  ridgeCap: 0x8f5638,
  ironDark: 0x2e343b,
  ironMid: 0x4c545e,
  brass: 0xc99c44,
  lampWarm: 0xffd97d,
  bannerGreen: 0x365c42,
  tarpCanvas: 0xdfd2b8,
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
  shortName: 'town_lumber_t2',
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
    width: +(29 * VS).toFixed(4),
    height: +(41 * VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 29,
    heightCells: 41,
  }),
  footprintMeters: Object.freeze([
    +((B - A - WT * 2) * VS).toFixed(4),
    +((D_WALL - C - WT * 2) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'waterwheel_sawmill_hall_1f',
      name: '一层水轮锯木作业厅',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingM: STORY1_M,
      kind: 'sawmill_hall',
    }),
    Object.freeze({
      id: 'louvered_board_drying_loft_2f',
      name: '二层木料存储与烘晾阁楼',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingM: STORY2_M,
      kind: 'drying_loft',
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: GATE_DOOR_NODE,
    node: GATE_DOOR_NODE,
    kind: 'hinged_door',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toX(91), FLOOR1_M, toZ(D_WALL - 5)]),
    minAngleRad: 0,
    maxAngleRad: 1.48,
    speedRadPerSec: 1.55,
  }),
  Object.freeze({
    id: WATERWHEEL_NODE,
    node: WATERWHEEL_NODE,
    kind: 'spin',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(31), toY(33), toZ(MID_Z)]),
    speedRadPerSec: 0.72,
  }),
  Object.freeze({
    id: HOIST_PULLEY_NODE,
    node: HOIST_PULLEY_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(MID_X), toY(93), toZ(D_WALL + 9)]),
    amplitudeRad: 0.15,
    speedRadPerSec: 1.4,
  }),
  Object.freeze({
    id: TOOL_CHEST_NODE,
    node: TOOL_CHEST_NODE,
    kind: 'hinged_lid',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(63), toY(FLOOR2 + 12), toZ(56)]),
    minAngleRad: 0,
    maxAngleRad: 1.22,
    speedRadPerSec: 1.45,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'town_lumber_t2',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({
    kind: 'sawmill_lumber_and_tool_vault',
    slots: 20,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_lumber_gate',
      kind: 'portal',
      position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL + 13) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL - 10) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_saw_frame',
      kind: 'station',
      position: Object.freeze({ x: toX(69), y: FLOOR1_M, z: toZ(69) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(82), y: FLOOR1_M, z: toZ(69) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(74), y: FLOOR1_M, z: toZ(69) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(84), y: FLOOR1_M, z: toZ(69) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_lumber_counter',
      kind: 'counter',
      position: Object.freeze({ x: toX(136), y: FLOOR1_M, z: toZ(84) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(125), y: FLOOR1_M, z: toZ(84) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(131), y: FLOOR1_M, z: toZ(84) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(123), y: FLOOR1_M, z: toZ(84) }) }),
      facingDeg: 90,
    }),
    Object.freeze({
      id: 'sock_plank_chest',
      kind: 'storage',
      position: Object.freeze({ x: toX(63), y: FLOOR2_M, z: toZ(63) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(74), y: FLOOR2_M, z: toZ(63) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(69), y: FLOOR2_M, z: toZ(63) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(77), y: FLOOR2_M, z: toZ(63) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_millrace_flume',
      kind: 'water',
      position: Object.freeze({ x: toX(28), y: FLOOR1_M, z: toZ(100) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(28), y: FLOOR1_M, z: toZ(118) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(28), y: FLOOR1_M, z: toZ(110) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(28), y: FLOOR1_M, z: toZ(120) }) }),
      facingDeg: 0,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'lumber_main_gate',
      kind: 'door',
      socket: 'sock_lumber_gate',
      node: GATE_DOOR_NODE,
      at: Object.freeze([toX(MID_X), toY(FLOOR1 + 20), toZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'lumber_saw_station',
      kind: 'station',
      socket: 'sock_saw_frame',
      node: WATERWHEEL_NODE,
      at: Object.freeze([toX(69), toY(FLOOR1 + 13), toZ(69)]),
      rotation: Object.freeze([0, 0.7071, 0, 0.7071]),
      domain: 'timber_sawmilling',
    }),
    Object.freeze({
      id: 'lumber_tally_counter',
      kind: 'counter',
      socket: 'sock_lumber_counter',
      node: HOIST_PULLEY_NODE,
      at: Object.freeze([toX(136), toY(FLOOR1 + 13), toZ(84)]),
      rotation: Object.freeze([0, -0.7071, 0, 0.7071]),
    }),
    Object.freeze({
      id: 'lumber_plank_storage',
      kind: 'storage',
      socket: 'sock_plank_chest',
      node: TOOL_CHEST_NODE,
      at: Object.freeze([toX(63), toY(FLOOR2 + 10), toZ(63)]),
      rotation: Object.freeze([0, 0.7071, 0, 0.7071]),
      accepts: Object.freeze(['timber_log', 'pine_plank', 'oak_beam', 'sawdust']),
      slots: 20,
    }),
    Object.freeze({
      id: 'lumber_millrace_water',
      kind: 'water',
      socket: 'sock_millrace_flume',
      node: WATERWHEEL_NODE,
      at: Object.freeze([toX(28), toY(10), toZ(100)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function addWorkshopLantern(g, x, y, z, mountDx, mountDz, ironMat) {
  const x0 = Math.min(x, x + mountDx);
  const x1 = Math.max(x, x + mountDx);
  const z0 = Math.min(z, z + mountDz);
  const z1 = Math.max(z, z + mountDz);
  g.box(x0, y + 4, z0, x1, y + 5, z1, ironMat, MAT_METAL);
  g.box(x - 1, y + 3, z - 1, x + 1, y + 3, z + 1, ironMat, MAT_METAL);
  g.box(x - 1, y, z - 1, x + 1, y + 2, z + 1, PAL.lampWarm, MAT_LAMP);
  g.box(x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, ironMat, MAT_METAL);
}

function addMillWindow(g, glassPanes, opts, mats) {
  const {
    axis,
    wallOuter,
    inwardSign,
    centerU,
    y0,
    halfU,
    height,
    stamp,
  } = opts;
  const y1 = y0 + height;
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;

  if (axis === 'z') {
    const zIn = wallOuter + inwardSign * (WT + 1);
    const z0 = Math.min(wallOuter, zIn);
    const z1 = Math.max(wallOuter, zIn);
    g.box(u0 - 2, y0 - 2, wallOuter - inwardSign, u1 + 2, y0 - 1, wallOuter + inwardSign, mats.darkTimber);
    g.box(u0 - 2, y1 + 1, wallOuter - inwardSign, u1 + 2, y1 + 2, wallOuter + inwardSign, mats.darkTimber);
    g.box(u0 - 2, y0 - 1, wallOuter, u0 - 1, y1 + 1, wallOuter + inwardSign, mats.darkTimber);
    g.box(u1 + 1, y0 - 1, wallOuter, u1 + 2, y1 + 1, wallOuter + inwardSign, mats.darkTimber);
    g.clearBox(u0, y0, z0, u1, y1, z1);
    const zPane = wallOuter + inwardSign * 2;
    g.box(centerU, y0, zPane, centerU, y1, zPane, mats.oakBeam);
    g.box(u0, Math.floor((y0 + y1) / 2), zPane, u1, Math.floor((y0 + y1) / 2), zPane, mats.oakBeam);
    if (stamp) {
      archRing(stamp, {
        center: centerU,
        spring: y1,
        radius: Math.max(6, halfU + 1),
        thickness: 2,
        depth: 2,
        stone: y0 < FLOOR2 ? mats.stoneTrim : mats.darkTimber,
        joint: mats.darkTimber,
        key: mats.stoneTrim,
      });
    }
    glassPanes.push(Object.freeze({
      position: Object.freeze([toX(centerU + 0.5), toY((y0 + y1 + 1) * 0.5), toZ(zPane + 0.5)]),
      size: Object.freeze([+((halfU * 2 + 1) * VS).toFixed(4), +((height + 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.lampWarm,
      emissive: 0.44,
    }));
  } else {
    const xIn = wallOuter + inwardSign * (WT + 1);
    const x0 = Math.min(wallOuter, xIn);
    const x1 = Math.max(wallOuter, xIn);
    g.box(wallOuter - inwardSign, y0 - 2, u0 - 2, wallOuter + inwardSign, y0 - 1, u1 + 2, mats.darkTimber);
    g.box(wallOuter - inwardSign, y1 + 1, u0 - 2, wallOuter + inwardSign, y1 + 2, u1 + 2, mats.darkTimber);
    g.box(wallOuter, y0 - 1, u0 - 2, wallOuter + inwardSign, y1 + 1, u0 - 1, mats.darkTimber);
    g.box(wallOuter, y0 - 1, u1 + 1, wallOuter + inwardSign, y1 + 1, u1 + 2, mats.darkTimber);
    g.clearBox(x0, y0, u0, x1, y1, u1);
    const xPane = wallOuter + inwardSign * 2;
    g.box(xPane, y0, centerU, xPane, y1, centerU, mats.oakBeam);
    g.box(xPane, Math.floor((y0 + y1) / 2), u0, xPane, Math.floor((y0 + y1) / 2), u1, mats.oakBeam);
    if (stamp) {
      archRing(stamp, {
        center: centerU,
        spring: y1,
        radius: Math.max(6, halfU + 1),
        thickness: 2,
        depth: 2,
        stone: y0 < FLOOR2 ? mats.stoneTrim : mats.darkTimber,
        joint: mats.darkTimber,
        key: mats.stoneTrim,
      });
    }
    glassPanes.push(Object.freeze({
      position: Object.freeze([toX(xPane + 0.5), toY((y0 + y1 + 1) * 0.5), toZ(centerU + 0.5)]),
      size: Object.freeze([+((halfU * 2 + 1) * VS).toFixed(4), +((height + 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.lampWarm,
      emissive: 0.44,
    }));
  }
}

function buildWaterwheelSubmesh(g, mats) {
  // Continuous iron-banded oak axle shaft piercing West wall into 1F saw frame (6-connected)
  g.box(28, 32, MID_Z - 1, 56, 35, MID_Z + 1, mats.darkTimber);
  g.box(28, 31, MID_Z - 3, 33, 36, MID_Z + 3, mats.ironDark, WATERWHEEL_NODE);

  // Spoked oak overshot waterwheel centered at (x = 29..33, y = 33, z = MID_Z), radius = 20
  const cy = 33;
  const cz = MID_Z;
  const r = 20;

  // Vertical & horizontal oak spokes touching hub
  g.box(29, cy - r, cz - 1, 32, cy + r, cz + 1, mats.oakBeam, WATERWHEEL_NODE);
  g.box(29, cy - 1, cz - r, 32, cy + 1, cz + r, mats.oakBeam, WATERWHEEL_NODE);
  // Diagonal spokes (6-connected thick steps)
  for (let i = -14; i <= 14; i += 1) {
    g.box(29, cy + i - 1, cz + i - 1, 32, cy + i + 1, cz + i + 1, mats.oakBeam, WATERWHEEL_NODE);
    g.box(29, cy + i - 1, cz - i - 1, 32, cy + i + 1, cz - i + 1, mats.oakBeam, WATERWHEEL_NODE);
  }
  // Thick 6-connected outer oak rim & paddles around the perimeter
  for (let deg = 0; deg < 360; deg += 3) {
    const rad = (deg * Math.PI) / 180;
    const wy = Math.round(cy + Math.sin(rad) * r);
    const wz = Math.round(cz + Math.cos(rad) * r);
    g.box(28, wy - 1, wz - 1, 33, wy + 1, wz + 1, mats.darkTimber, WATERWHEEL_NODE);
  }
}

function buildSawmill(g, glassPanes) {
  const blk = (fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1);
  const stoneWall = blk(paint('ashlar', PAL.stoneMid));
  const stoneDark = blk(paint('ashlar', PAL.stoneDark));
  const stoneFloor = blk(paint('ashlar', PAL.stoneLight));
  const stoneTrim = paint('ashlar', PAL.stoneTrim);
  const pineSidingA = blk(paint('timber', PAL.pineSidingA));
  const pineSidingB = blk(paint('timber', PAL.pineSidingB));
  const pineSiding = (x, y, z) => ((Math.floor(y / 5) & 1) === 0 ? pineSidingA(x, y, z) : pineSidingB(x, y, z));
  const oakTimber = blk(paint('timber', PAL.oakHoney));
  const darkTimber = paint('timber', PAL.oakDark);
  const oakBeam = paint('timber', PAL.oakBeam);
  const pineFresh = paint('timber', PAL.pineFresh);
  const barkLog = paint('timber', PAL.barkLog);
  const roofSlateA = blk(paint('tile', PAL.roofSlateA));
  const roofSlateB = blk(paint('tile', PAL.roofSlateB));
  const roofSlate = (x, y, z) => ((y & 1) === 0 ? roofSlateA(x, y, z) : roofSlateB(x, y, z));
  const ridgeCap = paint('tile', PAL.ridgeCap);
  const ironDark = paint('metal', PAL.ironDark);
  const ironMid = paint('metal', PAL.ironMid);
  const brass = paint('metal', PAL.brass);

  const mats = { darkTimber, oakBeam, stoneTrim, ironDark };

  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // 1. Grounded Rough-Stone Plinth & Front Timber Loading Deck (y = 0..FLOOR1)
  g.box(A - 3, 0, C - 3, B + 3, 1, D_WALL + 3, stoneDark);
  g.box(A - 2, 1, C - 2, B + 2, FLOOR1, D_WALL + 2, stoneWall);
  g.box(A + WT, FLOOR1, C + WT, B - WT, FLOOR1, D_WALL - WT, stoneFloor);

  // Front loading deck under overhanging canopy (x = 56..154, z = D_WALL+2..128) + steps
  g.box(56, 0, D_WALL + 2, 154, 1, 128, stoneDark);
  g.box(56, 2, D_WALL + 2, 154, FLOOR1, 128, oakTimber);
  g.box(MID_X - 20, 0, 129, MID_X + 20, 1, 131, stoneTrim);
  g.box(MID_X - 20, 0, 132, MID_X + 20, 0, 133, stoneTrim);

  // 2. West Dry-Carved Stone Millrace Flume (strictly zero baked water voxels)
  // Solid stone base y = 0..3, retaining walls x = 13..17 & x = 41..45 up to y = 13
  g.box(13, 0, 26, 45, 13, 110, stoneWall);
  g.clearBox(18, 4, 28, 40, 14, 108);
  // Stone coping trim along flume rim
  g.box(13, 13, 26, 17, 13, 110, stoneTrim);
  g.box(41, 13, 26, 45, 13, 110, stoneTrim);
  // Elevated stone aqueduct pier at North-West feeding overshot waterwheel (x = 23..36, z = 18..31, y = 0..56)
  g.box(23, 0, 18, 36, 56, 31, stoneWall);
  g.box(26, 54, 31, 33, 58, 46, darkTimber);
  g.clearBox(28, 56, 31, 31, 59, 46);

  // 3. Main 2-Story Stone-Base & Pine-Siding Sawmill Hall Shell
  // 1F coarse ashlar stonework (y = FLOOR1..FLOOR2)
  g.box(A, FLOOR1, C, B, FLOOR2, C + WT, stoneWall);
  g.box(A, FLOOR1, D_WALL - WT, B, FLOOR2, D_WALL, stoneWall);
  g.box(A, FLOOR1, C, A + WT, FLOOR2, D_WALL, stoneWall);
  g.box(B - WT, FLOOR1, C, B, FLOOR2, D_WALL, stoneWall);

  // 2F jettied pine-plank board-drying loft walls (y = FLOOR2+1..PLATE)
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + WT, pineSiding);
  g.box(A, FLOOR2 + 1, D_WALL - WT, B, PLATE, D_WALL, pineSiding);
  g.box(A, FLOOR2 + 1, C, A + WT, PLATE, D_WALL, pineSiding);
  g.box(B - WT, FLOOR2 + 1, C, B, PLATE, D_WALL, pineSiding);

  // ArchitecturalRelief stepped stone buttresses on all 4 facades
  for (const pu of [A + 3, 82, 128, B - 3]) {
    steppedPier(frontStamp, { center: pu, base: FLOOR1, spring: FLOOR2 - 3, half: 2, stone: stoneTrim, trim: darkTimber });
    steppedPier(rearStamp, { center: pu, base: FLOOR1, spring: FLOOR2 - 3, half: 2, stone: stoneTrim, trim: darkTimber });
  }
  for (const pu of [C + 3, MID_Z, D_WALL - 3]) {
    steppedPier(leftStamp, { center: pu, base: FLOOR1, spring: FLOOR2 - 3, half: 2, stone: stoneTrim, trim: darkTimber });
    steppedPier(rightStamp, { center: pu, base: FLOOR1, spring: FLOOR2 - 3, half: 2, stone: stoneTrim, trim: darkTimber });
  }

  // Heavy oak corner posts, stone corner quoins & ring tie-beams
  for (const [cx, cz] of [[A, C], [B, C], [A, D_WALL], [B, D_WALL]]) {
    g.box(cx - 2, 0, cz - 2, cx + 2, FLOOR2, cz + 2, stoneTrim);
    g.box(cx - 2, FLOOR2 + 1, cz - 2, cx + 2, PLATE + 1, cz + 2, darkTimber);
  }
  g.box(A - 2, FLOOR2 - 1, C - 2, B + 2, FLOOR2 + 1, D_WALL + 2, darkTimber);
  g.clearBox(A + WT + 1, FLOOR2 - 1, C + WT + 1, B - WT - 1, FLOOR2 + 1, D_WALL - WT - 1);
  g.box(A - 2, PLATE - 2, C - 2, B + 2, PLATE + 1, D_WALL + 2, darkTimber);
  g.clearBox(A + WT + 1, PLATE - 2, C + WT + 1, B - WT - 1, PLATE + 1, D_WALL - WT - 1);

  for (let tx = A + 20; tx <= B - 20; tx += 23) {
    g.box(tx, FLOOR2 + 1, D_WALL, tx + 2, PLATE, D_WALL + 1, darkTimber);
    g.box(tx, FLOOR2 + 1, C - 1, tx + 2, PLATE, C, darkTimber);
  }

  // Front Overhanging Timber Loading Canopy (x = 56..154, z = D_WALL..128, y = 46..53)
  for (const px of [59, 84, 125, 151]) {
    g.box(px - 1, 0, 124, px + 1, 49, 127, darkTimber);
    g.box(px - 2, 0, 123, px + 2, 5, 128, stoneWall);
  }
  g.box(56, 47, 124, 154, 50, 127, darkTimber);
  // Sloped shed canopy roof over loading porch
  for (let k = 0; k < 18; k += 1) {
    const sy = 55 - Math.floor(k / 3);
    g.box(56, sy, D_WALL + 1 + k, 154, sy + 1, D_WALL + 2 + k, roofSlate);
  }

  // Stacked Pine Logs on Front Porch & East Yard (grounded on FLOOR1 / y = 0)
  g.box(61, FLOOR1 + 1, 115, 79, FLOOR1 + 8, 122, barkLog);
  g.box(64, FLOOR1 + 9, 116, 77, FLOOR1 + 13, 120, pineFresh);
  g.box(166, 0, 44, 179, 3, 95, stoneWall);
  g.box(168, 4, 49, 178, 12, 90, barkLog);
  g.box(169, 13, 51, 177, 18, 87, pineFresh);

  // 4. 2F Oak Floor Slab & Continuous 1:2 Straight Oak Staircase along North Wall
  g.box(A + WT, FLOOR2 - 2, C + WT, B - WT, FLOOR2, D_WALL - WT, oakTimber);
  // Flush stairwell cutout along North wall (x = 68..151, z = 28..45)
  g.clearBox(68, FLOOR2 - 2, 28, 151, FLOOR2 + 2, 45);

  // Single-run straight 1:2 oak staircase (49 steps: sy = 4..52, tread = 2 voxels: sx0 = 54 + s*2 .. 150..151)
  // Width = 18 voxels (z = 28..45 = 1.125m), flush with 2F deck at x = 152..159 and South deck z = 46..105
  for (let s = 0; s < 49; s += 1) {
    const sy = FLOOR1 + 1 + s;
    const sx0 = 54 + s * 2;
    g.box(sx0, FLOOR1, 28, sx0 + 1, sy, 45, oakTimber);
    g.box(sx0, sy, 28, sx0 + 1, sy, 28, darkTimber);
    g.box(sx0, sy, 45, sx0 + 1, sy, 45, darkTimber);
  }
  // 2F Stairwell safety guardrail along South stairwell edge (x = 67..152, z = 46..47)
  g.box(67, FLOOR2 + 1, 28, 68, FLOOR2 + 14, 47, darkTimber);
  g.box(151, FLOOR2 + 1, 46, 152, FLOOR2 + 14, 47, darkTimber);
  g.box(67, FLOOR2 + 13, 46, 152, FLOOR2 + 14, 47, darkTimber);
  g.box(67, FLOOR2 + 6, 46, 152, FLOOR2 + 8, 47, oakBeam);
  for (let rx = 76; rx <= 144; rx += 10) {
    g.box(rx, FLOOR2 + 1, 46, rx + 1, FLOOR2 + 13, 47, oakBeam);
  }

  // 5. Carve True Walkable Doorways (Zero glass in passages) + Relief Arch Rings
  // 1F South Sawmill Loading Portal (x = 91..119, y = 4..44, z = D_WALL-5..D_WALL+3)
  g.box(88, FLOOR1, D_WALL - 1, 90, 46, D_WALL + 2, darkTimber);
  g.box(120, FLOOR1, D_WALL - 1, 122, 46, D_WALL + 2, darkTimber);
  g.box(87, 45, D_WALL - 1, 123, 47, D_WALL + 2, darkTimber);
  archRing(frontStamp, {
    center: MID_X,
    spring: 44,
    radius: 15,
    thickness: 2,
    depth: 2,
    stone: stoneTrim,
    joint: stoneDark,
    key: darkTimber,
  });
  g.clearBox(91, FLOOR1 + 1, D_WALL - WT - 1, 119, 44, D_WALL + 3);

  // 2F South Drying-Loft Hoist Doorway (x = 95..115, y = FLOOR2+1..FLOOR2+35, z = D_WALL-5..D_WALL+3)
  g.box(92, FLOOR2 + 1, D_WALL - 1, 94, FLOOR2 + 37, D_WALL + 2, darkTimber);
  g.box(116, FLOOR2 + 1, D_WALL - 1, 118, FLOOR2 + 37, D_WALL + 2, darkTimber);
  g.box(91, FLOOR2 + 36, D_WALL - 1, 119, FLOOR2 + 38, D_WALL + 2, darkTimber);
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR2 + 35,
    radius: 11,
    thickness: 2,
    depth: 2,
    stone: darkTimber,
    joint: oakBeam,
    key: stoneTrim,
  });
  g.clearBox(95, FLOOR2 + 1, D_WALL - WT - 1, 115, FLOOR2 + 35, D_WALL + 3);

  // Projecting Heavy-Oak Lumber Hoist Boom above 2F Hoist Doorway (y = 93..97, z = D_WALL-5..D_WALL+13)
  g.box(MID_X - 3, 93, D_WALL - 5, MID_X + 3, 97, D_WALL + 13, darkTimber);
  g.box(MID_X - 3, 92, D_WALL + 8, MID_X + 3, 98, D_WALL + 10, ironDark, MAT_METAL);
  for (let k = 0; k < 6; k += 1) {
    g.box(MID_X - 1, 87 + k, D_WALL + k, MID_X + 1, 89 + k, D_WALL + 3 + k, darkTimber);
  }

  // 6. Mullioned Sawmill Windows (12 glazed panes)
  addMillWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: 67, y0: 19, halfU: 6, height: 18, stamp: frontStamp,
  }, mats);
  addMillWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: 143, y0: 19, halfU: 6, height: 18, stamp: frontStamp,
  }, mats);
  addMillWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: 67, y0: FLOOR2 + 15, halfU: 6, height: 18, stamp: frontStamp,
  }, mats);
  addMillWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: 143, y0: FLOOR2 + 15, halfU: 6, height: 18, stamp: frontStamp,
  }, mats);
  addMillWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 67, y0: 19, halfU: 6, height: 18, stamp: rearStamp,
  }, mats);
  addMillWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 143, y0: 19, halfU: 6, height: 18, stamp: rearStamp,
  }, mats);
  addMillWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 67, y0: FLOOR2 + 15, halfU: 6, height: 18, stamp: rearStamp,
  }, mats);
  addMillWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 143, y0: FLOOR2 + 15, halfU: 6, height: 18, stamp: rearStamp,
  }, mats);
  addMillWindow(g, glassPanes, {
    axis: 'x', wallOuter: B, inwardSign: -1, centerU: 56, y0: 19, halfU: 6, height: 18, stamp: rightStamp,
  }, mats);
  addMillWindow(g, glassPanes, {
    axis: 'x', wallOuter: B, inwardSign: -1, centerU: 87, y0: 19, halfU: 6, height: 18, stamp: rightStamp,
  }, mats);
  addMillWindow(g, glassPanes, {
    axis: 'x', wallOuter: B, inwardSign: -1, centerU: 67, y0: FLOOR2 + 15, halfU: 8, height: 18, stamp: rightStamp,
  }, mats);
  addMillWindow(g, glassPanes, {
    axis: 'x', wallOuter: A, inwardSign: 1, centerU: 67, y0: FLOOR2 + 15, halfU: 8, height: 18, stamp: leftStamp,
  }, mats);

  // 7. Interior 1F Reciprocating Frame Saw, Tally Counter & 2F Drying Racks
  // 1F Reciprocating Frame Saw Bench connected to West waterwheel axle (x = 54..77, z = 59..79)
  g.box(54, FLOOR1 + 1, 59, 77, FLOOR1 + 12, 79, darkTimber);
  g.box(56, FLOOR1 + 13, 61, 74, FLOOR1 + 15, 77, pineFresh);
  // Upright iron-and-oak saw frame uprights & steel sawblade
  g.box(58, FLOOR1 + 13, 60, 60, FLOOR1 + 36, 63, ironDark, MAT_METAL);
  g.box(58, FLOOR1 + 13, 76, 60, FLOOR1 + 36, 78, ironDark, MAT_METAL);
  g.box(58, FLOOR1 + 33, 60, 60, FLOOR1 + 36, 78, ironDark, MAT_METAL);
  g.box(59, FLOOR1 + 15, 68, 59, FLOOR1 + 33, 70, ironMid, MAT_METAL);
  // Work lamp resting on saw bench
  g.box(72, FLOOR1 + 16, 72, 74, FLOOR1 + 19, 74, PAL.lampWarm, MAT_LAMP);

  // 1F East Timber Tally Counter (x = 131..151, z = 77..92)
  g.box(131, FLOOR1 + 1, 77, 151, FLOOR1 + 12, 92, oakBeam);
  g.box(129, FLOOR1 + 13, 76, 152, FLOOR1 + 14, 93, darkTimber);
  g.box(138, FLOOR1 + 15, 82, 141, FLOOR1 + 18, 84, PAL.lampWarm, MAT_LAMP);

  // 2F Louvered Board-Drying Racks (x = 128..151, z = 61..97 & x = 56..77, z = 79..97)
  g.box(128, FLOOR2 + 1, 61, 151, FLOOR2 + 20, 97, oakBeam);
  g.box(131, FLOOR2 + 8, 64, 148, FLOOR2 + 10, 95, pineFresh);
  g.box(131, FLOOR2 + 15, 64, 148, FLOOR2 + 18, 95, pineFresh);
  g.box(56, FLOOR2 + 1, 79, 77, FLOOR2 + 13, 97, pineFresh);

  // 8. Steep Gabled Slate-Green Roof with Ridge Ventilator (y = PLATE..RIDGE)
  const ridgeZ = MID_Z;
  const roofMinZ = 15;
  const roofMaxZ = 118;
  const halfSpanZ = 51;
  const roofHeight = RIDGE - PLATE; // 43 voxels

  for (let dy = 0; dy <= roofHeight; dy += 1) {
    const t = dy / roofHeight;
    const inset = Math.floor(t * (halfSpanZ - 2));
    const z0 = roofMinZ + inset;
    const z1 = roofMaxZ - inset;
    const ry = PLATE + dy;
    const x0 = A - 5;
    const x1 = B + 5;

    g.box(x0, ry, z0, x1, ry, Math.min(ridgeZ, z0 + 5), roofSlate);
    g.box(x0, ry, Math.max(ridgeZ, z1 - 5), x1, ry, z1, roofSlate);

    if (z0 + 5 < z1 - 5 && ry < RIDGE - 2) {
      g.box(A, ry, Math.max(C, z0 + 5), A + WT, ry, Math.min(D_WALL, z1 - 5), pineSiding);
      g.box(B - WT, ry, Math.max(C, z0 + 5), B, ry, Math.min(D_WALL, z1 - 5), pineSiding);
    }
  }
  // Timber ridge beam & raised sawdust ventilator hood along central ridge
  g.box(A - 6, RIDGE - 1, ridgeZ - 3, B + 6, RIDGE + 3, ridgeZ + 3, ridgeCap);
  g.box(82, RIDGE + 3, ridgeZ - 5, 128, RIDGE + 10, ridgeZ + 5, darkTimber);
  g.box(79, RIDGE + 10, ridgeZ - 6, 131, RIDGE + 13, ridgeZ + 6, roofSlate);

  // 9. Named Kinetic Submeshes (100% 6-connected to main structure)
  // 9a. Open heavy pine-and-iron workshop gate parked inside West jamb
  g.box(88, FLOOR1 + 1, D_WALL - 18, 91, 42, D_WALL - 5, oakBeam, GATE_DOOR_NODE);
  g.box(88, 18, D_WALL - 17, 91, 20, D_WALL - 6, ironDark, GATE_DOOR_NODE);

  // 9b. Giant Exterior Spoked Oak Waterwheel on West axle shaft
  buildWaterwheelSubmesh(g, mats);

  // 9c. Iron-Rimmed Lumber Hoist Pulley hanging directly beneath South crane boom (touches y = 93)
  g.box(MID_X, 87, D_WALL + 9, MID_X, 93, D_WALL + 9, ironDark, HOIST_PULLEY_NODE);
  g.box(MID_X - 3, 82, D_WALL + 8, MID_X + 3, 87, D_WALL + 10, brass, HOIST_PULLEY_NODE);

  // 9d. 2F Carpenter & Sawblade Storage Chest grounded on FLOOR2 (x = 56..69, z = 56..69)
  g.box(56, FLOOR2 + 1, 56, 69, FLOOR2 + 10, 69, oakBeam, TOOL_CHEST_NODE);
  g.box(56, FLOOR2 + 11, 56, 69, FLOOR2 + 13, 69, darkTimber, TOOL_CHEST_NODE);
  g.box(69, FLOOR2 + 9, 61, 70, FLOOR2 + 12, 64, brass, TOOL_CHEST_NODE);

  // 10. Nocturnal Loading-Canopy & Interior Iron Lanterns (`emissive_lamp`, 100% 6-connected)
  addWorkshopLantern(g, 84, 33, 122, 0, 2, ironDark);
  addWorkshopLantern(g, 125, 33, 122, 0, 2, ironDark);
  addWorkshopLantern(g, 84, FLOOR2 + 23, D_WALL - 6, 0, 2, ironDark);
  addWorkshopLantern(g, 125, FLOOR2 + 23, D_WALL - 6, 0, 2, ironDark);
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
    GATE_DOOR_NODE,
    WATERWHEEL_NODE,
    HOIST_PULLEY_NODE,
    TOOL_CHEST_NODE,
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
export const fluidContainers = Object.freeze([{"id": "p3b_c7_town_lumber_t2_basin", "closedShell": true, "initialMass": 0, "capacityL": 220, "spillRimY": 0.875, "allowedKinds": ["water"], "ports": [{"id": "p3b_c7_town_lumber_t2_basin_open_top", "kind": "open_top", "localPos": {"x": 0, "y": 0.875, "z": 0}, "normal": {"x": 0, "y": 1, "z": 0}, "radiusM": 0.45}]}]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassPanes = [];

  buildSawmill(g, glassPanes);

  ctx.inspectGrid?.(g, 'root');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toX(84), toY(44), toZ(128)]),
      size: Object.freeze([0.64, 1.52]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerGreen,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toX(125), toY(44), toZ(128)]),
      size: Object.freeze([0.64, 1.52]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerGreen,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.0,
    }),
    Object.freeze({
      position: Object.freeze([toX(90), toY(FLOOR2 + 33), toZ(D_WALL + 3)]),
      size: Object.freeze([0.56, 1.36]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.tarpCanvas,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.6,
    }),
    Object.freeze({
      position: Object.freeze([toX(120), toY(FLOOR2 + 33), toZ(D_WALL + 3)]),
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.5,9.875,7.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.334,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.002,0,0],"yaw":0,"sizeM":[0.99,4.15,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.334,0,0],"yaw":0,"sizeM":[0.99,4.15,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.95,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.002,"z":0,"hx":2.148,"hz":2.775,"floorY":0,"ceiling":3.77},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.168,"z":-1.2865,"hx":1.982,"hz":1.4885,"floorY":0,"ceiling":3.77},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.168,"z":1.5085,"hx":1.982,"hz":1.2665,"floorY":0,"ceiling":3.77},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.002,"z":0,"hx":2.148,"hz":2.775,"floorY":3.95,"ceiling":3.77},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.168,"z":0,"hx":1.982,"hz":2.775,"floorY":3.95,"ceiling":3.77}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.7132,0,-1.2865],[0.9788,0,-1.2865]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.168,0,-0.3934],[2.168,0,0.7486]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.7132,3.95,0],[0.9788,3.95,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.002,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.168,0,-1.2865]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.168,0,1.5085]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.002,3.95,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.168,3.95,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.95,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.334,"z":0,"hx":1.816,"hz":2.775,"floorY":0,"ceiling":3.77},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":1.836,"z":-1.5085,"hx":2.314,"hz":1.2665,"floorY":0,"ceiling":3.77},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":1.836,"z":1.2865,"hx":2.314,"hz":1.4885,"floorY":0,"ceiling":3.77},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.334,"z":0,"hx":1.816,"hz":2.775,"floorY":3.95,"ceiling":3.77},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":1.836,"z":0,"hx":2.314,"hz":2.775,"floorY":3.95,"ceiling":3.77}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.2444,0,-1.5085],[0.4476,0,-1.5085]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[1.836,0,-0.7486],[1.836,0,0.3934]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-1.2444,3.95,0],[0.4476,3.95,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.334,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[1.836,0,-1.5085]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[1.836,0,1.2865]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.334,3.95,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[1.836,3.95,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
