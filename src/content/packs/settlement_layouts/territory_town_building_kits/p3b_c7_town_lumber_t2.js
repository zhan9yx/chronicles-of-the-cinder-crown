/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_lumber_t2.js
 * Phase 3 (P3B31 Seat 4) - Waterwheel Timber Sawmill Tier 2 (`c7_town_lumber_t2`).
 *
 * Preserves the Tier-2 hydraulic timber sawmill aesthetic:
 * - Grounded rough-stone ashlar plinth, stepped buttresses, and a West dry-carved
 *   stone millrace flume registered via 3D `waterLayout` v2 (strictly zero baked
 *   water voxels).
 * - Giant exterior spoked oak waterwheel on a continuous iron-banded axle driving
 *   the interior reciprocating frame saw, front overhanging timber loading canopy
 *   with log stacks, and jettied 2F louvered pine board-drying loft.
 * - Steep slate-green wood-shingle gable roof with timber ridge ventilator and
 *   South gable hoist boom with iron pulley wheel.
 * - Fixes `levels_disconnected` with a continuous 1:2 walkable straight oak staircase
 *   along the North interior wall linking the 1F sawmill hall (+0.16m) to the 2F
 *   board-drying loft (+3.28m) with >= 2.0m headroom and zero floating voxels.
 * - Nocturnal loading-canopy hanging lanterns, saw-bench work lamp, and warm windows.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_town_lumber_t2';

const VS = 0.08;
const GRID_W = 148;
const GRID_H = 128;
const GRID_D = 112;

const GRADE = 0;
const FLOOR1 = 2; // +0.16m
const FLOOR2 = 41; // +3.28m (39 voxels = 3.12m rise)
const PLATE = 78; // +6.24m (37 voxels = 2.96m 2F height)
const RIDGE = 112; // +8.96m

const A = 36;
const B = 128;
const C = 18;
const D_WALL = 86;
const MID_X = 82;
const MID_Z = 52;
const WT = 4;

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
const STORY1_M = +((FLOOR2 - FLOOR1) * VS).toFixed(4); // 3.12m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(4); // 2.96m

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

export const waterLayout = Object.freeze({
  version: 2,
  basins: Object.freeze([
    Object.freeze({
      id: 'sawmill_west_stone_millrace',
      kind: 'millrace_flume',
      waterLevelY: toY(8),
      floorY: toY(2),
      rimY: toY(10),
      bounds: Object.freeze({
        minX: toX(14),
        maxX: toX(32),
        minZ: toZ(22),
        maxZ: toZ(85),
      }),
      tint: 0x3b7a8c,
      opacity: 0.72,
      flowSpeed: 0.65,
    }),
  ]),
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
  waterLayout,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(23 * VS).toFixed(4),
    height: +(32 * VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 23,
    heightCells: 32,
  }),
  footprintMeters: Object.freeze([
    +((B - A - WT * 2) * VS).toFixed(4),
    +((D_WALL - C - WT * 2) * VS).toFixed(4),
  ]),
  waterLayout,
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
    pivot: Object.freeze([toX(71), FLOOR1_M, toZ(D_WALL - 4)]),
    minAngleRad: 0,
    maxAngleRad: 1.48,
    speedRadPerSec: 1.55,
  }),
  Object.freeze({
    id: WATERWHEEL_NODE,
    node: WATERWHEEL_NODE,
    kind: 'spin',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(24), toY(26), toZ(MID_Z)]),
    speedRadPerSec: 0.72,
  }),
  Object.freeze({
    id: HOIST_PULLEY_NODE,
    node: HOIST_PULLEY_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(MID_X), toY(73), toZ(D_WALL + 7)]),
    amplitudeRad: 0.15,
    speedRadPerSec: 1.4,
  }),
  Object.freeze({
    id: TOOL_CHEST_NODE,
    node: TOOL_CHEST_NODE,
    kind: 'hinged_lid',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(49), toY(FLOOR2 + 9), toZ(44)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(D_WALL - 8) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_saw_frame',
      kind: 'station',
      position: Object.freeze({ x: toX(54), y: FLOOR1_M, z: toZ(54) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(64), y: FLOOR1_M, z: toZ(54) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(58), y: FLOOR1_M, z: toZ(54) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(66), y: FLOOR1_M, z: toZ(54) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_lumber_counter',
      kind: 'counter',
      position: Object.freeze({ x: toX(106), y: FLOOR1_M, z: toZ(66) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(98), y: FLOOR1_M, z: toZ(66) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(102), y: FLOOR1_M, z: toZ(66) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(96), y: FLOOR1_M, z: toZ(66) }) }),
      facingDeg: 90,
    }),
    Object.freeze({
      id: 'sock_plank_chest',
      kind: 'storage',
      position: Object.freeze({ x: toX(49), y: FLOOR2_M, z: toZ(49) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(58), y: FLOOR2_M, z: toZ(49) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(54), y: FLOOR2_M, z: toZ(49) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(60), y: FLOOR2_M, z: toZ(49) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_millrace_flume',
      kind: 'water',
      position: Object.freeze({ x: toX(22), y: FLOOR1_M, z: toZ(78) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(22), y: FLOOR1_M, z: toZ(92) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(22), y: FLOOR1_M, z: toZ(86) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(22), y: FLOOR1_M, z: toZ(94) }) }),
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
      at: Object.freeze([toX(MID_X), toY(FLOOR1 + 16), toZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'lumber_saw_station',
      kind: 'station',
      socket: 'sock_saw_frame',
      node: WATERWHEEL_NODE,
      at: Object.freeze([toX(54), toY(FLOOR1 + 10), toZ(54)]),
      rotation: Object.freeze([0, 0.7071, 0, 0.7071]),
      domain: 'timber_sawmilling',
    }),
    Object.freeze({
      id: 'lumber_tally_counter',
      kind: 'counter',
      socket: 'sock_lumber_counter',
      node: HOIST_PULLEY_NODE,
      at: Object.freeze([toX(106), toY(FLOOR1 + 10), toZ(66)]),
      rotation: Object.freeze([0, -0.7071, 0, 0.7071]),
    }),
    Object.freeze({
      id: 'lumber_plank_storage',
      kind: 'storage',
      socket: 'sock_plank_chest',
      node: TOOL_CHEST_NODE,
      at: Object.freeze([toX(49), toY(FLOOR2 + 8), toZ(49)]),
      rotation: Object.freeze([0, 0.7071, 0, 0.7071]),
      accepts: Object.freeze(['timber_log', 'pine_plank', 'oak_beam', 'sawdust']),
      slots: 20,
    }),
    Object.freeze({
      id: 'lumber_millrace_water',
      kind: 'water',
      socket: 'sock_millrace_flume',
      node: WATERWHEEL_NODE,
      at: Object.freeze([toX(22), toY(8), toZ(78)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function makeAshlar(hiHex, loHex) {
  const dark = shadeColorHex(loHex, 0.9);
  return (x, y, z) => {
    const course = Math.floor(y / 5);
    if (y % 5 === 0) return dark;
    return (((Math.floor(x / 7) + Math.floor(z / 7) + course) & 1) === 0) ? hiHex : loHex;
  };
}

function makePineSiding(hiHex, loHex) {
  return (x, y) => ((Math.floor(y / 4) & 1) === 0 ? hiHex : loHex);
}

function makeCourseRoof(hexA, hexB) {
  return (x, y) => ((y & 1) === 0 ? hexA : hexB);
}

function addWorkshopLantern(g, x, y, z, mountDx, mountDz) {
  const x0 = Math.min(x, x + mountDx);
  const x1 = Math.max(x, x + mountDx);
  const z0 = Math.min(z, z + mountDz);
  const z1 = Math.max(z, z + mountDz);
  g.box(x0, y + 3, z0, x1, y + 4, z1, PAL.ironDark, MAT_METAL);
  g.box(x - 1, y + 2, z - 1, x + 1, y + 2, z + 1, PAL.ironDark, MAT_METAL);
  g.box(x - 1, y, z - 1, x + 1, y + 1, z + 1, PAL.lampWarm, MAT_LAMP);
  g.box(x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, PAL.ironDark, MAT_METAL);
}

function addMillWindow(g, glassPanes, opts) {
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
    g.box(u0 - 2, y0 - 2, wallOuter - inwardSign, u1 + 2, y0 - 1, wallOuter + inwardSign, PAL.oakDark);
    g.box(u0 - 2, y1 + 1, wallOuter - inwardSign, u1 + 2, y1 + 2, wallOuter + inwardSign, PAL.oakDark);
    g.box(u0 - 2, y0 - 1, wallOuter, u0 - 1, y1 + 1, wallOuter + inwardSign, PAL.oakDark);
    g.box(u1 + 1, y0 - 1, wallOuter, u1 + 2, y1 + 1, wallOuter + inwardSign, PAL.oakDark);
    g.clearBox(u0, y0, z0, u1, y1, z1);
    const zPane = wallOuter + inwardSign * 2;
    g.box(centerU, y0, zPane, centerU, y1, zPane, PAL.oakBeam);
    g.box(u0, Math.floor((y0 + y1) / 2), zPane, u1, Math.floor((y0 + y1) / 2), zPane, PAL.oakBeam);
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
    g.box(wallOuter - inwardSign, y0 - 2, u0 - 2, wallOuter + inwardSign, y0 - 1, u1 + 2, PAL.oakDark);
    g.box(wallOuter - inwardSign, y1 + 1, u0 - 2, wallOuter + inwardSign, y1 + 2, u1 + 2, PAL.oakDark);
    g.box(wallOuter, y0 - 1, u0 - 2, wallOuter + inwardSign, y1 + 1, u0 - 1, PAL.oakDark);
    g.box(wallOuter, y0 - 1, u1 + 1, wallOuter + inwardSign, y1 + 1, u1 + 2, PAL.oakDark);
    g.clearBox(x0, y0, u0, x1, y1, u1);
    const xPane = wallOuter + inwardSign * 2;
    g.box(xPane, y0, centerU, xPane, y1, centerU, PAL.oakBeam);
    g.box(xPane, Math.floor((y0 + y1) / 2), u0, xPane, Math.floor((y0 + y1) / 2), u1, PAL.oakBeam);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toX(xPane + 0.5), toY((y0 + y1 + 1) * 0.5), toZ(centerU + 0.5)]),
      size: Object.freeze([+((halfU * 2 + 1) * VS).toFixed(4), +((height + 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.lampWarm,
      emissive: 0.44,
    }));
  }
}

function buildWaterwheelSubmesh(g) {
  // Continuous iron-banded oak axle shaft piercing West wall into 1F saw frame (6-connected)
  g.box(22, 25, MID_Z - 1, 44, 27, MID_Z + 1, PAL.oakDark);
  g.box(22, 24, MID_Z - 2, 26, 28, MID_Z + 2, PAL.ironDark, WATERWHEEL_NODE);

  // Spoked oak overshot waterwheel centered at (x = 23..26, y = 26, z = MID_Z), radius = 16
  const cy = 26;
  const cz = MID_Z;
  const r = 16;

  // Vertical & horizontal oak spokes touching hub
  g.box(23, cy - r, cz - 1, 25, cy + r, cz + 1, PAL.oakBeam, WATERWHEEL_NODE);
  g.box(23, cy - 1, cz - r, 25, cy + 1, cz + r, PAL.oakBeam, WATERWHEEL_NODE);
  // Diagonal spokes (6-connected thick steps)
  for (let i = -11; i <= 11; i += 1) {
    g.box(23, cy + i - 1, cz + i - 1, 25, cy + i + 1, cz + i + 1, PAL.oakBeam, WATERWHEEL_NODE);
    g.box(23, cy + i - 1, cz - i - 1, 25, cy + i + 1, cz - i + 1, PAL.oakBeam, WATERWHEEL_NODE);
  }
  // Thick 6-connected outer oak rim & paddles around the perimeter
  for (let deg = 0; deg < 360; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    const wy = Math.round(cy + Math.sin(rad) * r);
    const wz = Math.round(cz + Math.cos(rad) * r);
    g.box(22, wy - 1, wz - 1, 26, wy + 1, wz + 1, PAL.oakDark, WATERWHEEL_NODE);
  }
}

function buildSawmill(g, glassPanes) {
  const stoneWall = makeAshlar(PAL.stoneMid, PAL.stoneDark);
  const stoneFloor = makeAshlar(PAL.stoneLight, PAL.stoneMid);
  const pineSiding = makePineSiding(PAL.pineSidingA, PAL.pineSidingB);
  const oakTimber = paint('timber', PAL.oakHoney);
  const darkTimber = paint('timber', PAL.oakDark);
  const roofSlate = makeCourseRoof(PAL.roofSlateA, PAL.roofSlateB);

  // 1. Grounded Rough-Stone Plinth & Front Timber Loading Deck (y = 0..FLOOR1)
  g.box(A - 2, 0, C - 2, B + 2, 1, D_WALL + 2, stoneWall);
  g.box(A - 1, 1, C - 1, B + 1, FLOOR1, D_WALL + 1, stoneWall);
  g.box(A + WT, FLOOR1, C + WT, B - WT, FLOOR1, D_WALL - WT, stoneFloor);

  // Front loading deck under overhanging canopy (x = 44..120, z = D_WALL+2..100) + steps
  g.box(44, 0, D_WALL + 2, 120, 1, 100, stoneWall);
  g.box(44, FLOOR1, D_WALL + 2, 120, FLOOR1, 100, oakTimber);
  g.box(MID_X - 16, 0, 101, MID_X + 16, 1, 102, PAL.stoneTrim);
  g.box(MID_X - 16, 0, 103, MID_X + 16, 0, 104, PAL.stoneTrim);

  // 2. West Dry-Carved Stone Millrace Flume (strictly zero baked water voxels)
  // Solid stone base y = 0..2, retaining walls x = 10..13 & x = 32..35 up to y = 10
  g.box(10, 0, 20, 35, 10, 86, stoneWall);
  g.clearBox(14, 3, 22, 31, 11, 84);
  // Stone coping trim along flume rim
  g.box(10, 10, 20, 13, 10, 86, PAL.stoneTrim);
  g.box(32, 10, 20, 35, 10, 86, PAL.stoneTrim);
  // Elevated stone aqueduct pier at North-West feeding overshot waterwheel (x = 18..28, z = 14..32, y = 0..46)
  g.box(18, 0, 14, 28, 44, 24, stoneWall);
  g.box(20, 42, 24, 26, 45, 36, darkTimber);
  g.clearBox(22, 44, 24, 24, 46, 36);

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

  // Heavy oak corner posts, stepped stone buttresses & ring tie-beams
  for (const [cx, cz] of [[A, C], [B, C], [A, D_WALL], [B, D_WALL]]) {
    g.box(cx - 2, 0, cz - 2, cx + 2, FLOOR2, cz + 2, PAL.stoneTrim);
    g.box(cx - 2, FLOOR2 + 1, cz - 2, cx + 2, PLATE + 1, cz + 2, darkTimber);
  }
  g.box(A - 2, FLOOR2 - 1, C - 2, B + 2, FLOOR2 + 1, D_WALL + 2, darkTimber);
  g.clearBox(A + WT + 1, FLOOR2 - 1, C + WT + 1, B - WT - 1, FLOOR2 + 1, D_WALL - WT - 1);
  g.box(A - 2, PLATE - 2, C - 2, B + 2, PLATE + 1, D_WALL + 2, darkTimber);
  g.clearBox(A + WT + 1, PLATE - 2, C + WT + 1, B - WT - 1, PLATE + 1, D_WALL - WT - 1);

  for (let tx = A + 16; tx <= B - 16; tx += 18) {
    g.box(tx, FLOOR2 + 1, D_WALL, tx + 1, PLATE, D_WALL + 1, darkTimber);
    g.box(tx, FLOOR2 + 1, C - 1, tx + 1, PLATE, C, darkTimber);
  }

  // Front Overhanging Timber Loading Canopy (x = 44..120, z = D_WALL..100, y = 36..41)
  for (const px of [46, 66, 98, 118]) {
    g.box(px - 1, 0, 97, px + 1, 38, 99, darkTimber);
    g.box(px - 2, 0, 96, px + 2, 4, 100, stoneWall);
  }
  g.box(44, 37, 97, 120, 39, 99, darkTimber);
  // Sloped shed canopy roof over loading porch
  for (let k = 0; k < 14; k += 1) {
    const sy = 43 - Math.floor(k / 3);
    g.box(44, sy, D_WALL + 1 + k, 120, sy + 1, D_WALL + 2 + k, roofSlate);
  }

  // Stacked Pine Logs on Front Porch & East Yard (grounded on FLOOR1 / y = 0)
  g.box(48, FLOOR1 + 1, 90, 62, FLOOR1 + 6, 95, PAL.barkLog);
  g.box(50, FLOOR1 + 7, 91, 60, FLOOR1 + 10, 94, PAL.pineFresh);
  g.box(130, 0, 34, 140, 2, 74, stoneWall);
  g.box(131, 3, 38, 139, 9, 70, PAL.barkLog);
  g.box(132, 10, 40, 138, 14, 68, PAL.pineFresh);

  // 4. 2F Oak Floor Slab & Continuous 1:2 Straight Oak Staircase along North Wall
  g.box(A + WT, FLOOR2 - 2, C + WT, B - WT, FLOOR2, D_WALL - WT, oakTimber);
  // Flush stairwell cutout along North wall (x = 54..119, z = 22..35)
  g.clearBox(54, FLOOR2 - 2, 22, 119, FLOOR2 + 2, 35);

  // Single-run straight 1:2 oak staircase (39 steps: sy = 3..41, tread = 2 voxels: sx0 = 42 + s*2 .. 118..119)
  // Width = 14 voxels (z = 22..35 = 1.12m), flush with 2F deck at x = 120..124 and South deck z = 36..82
  for (let s = 0; s < 39; s += 1) {
    const sy = FLOOR1 + 1 + s;
    const sx0 = 42 + s * 2;
    g.box(sx0, FLOOR1, 22, sx0 + 1, sy, 35, oakTimber);
    g.box(sx0, sy, 22, sx0 + 1, sy, 22, darkTimber);
    g.box(sx0, sy, 35, sx0 + 1, sy, 35, darkTimber);
  }
  // 2F Stairwell safety guardrail along South stairwell edge (x = 53..119, z = 36..37)
  g.box(53, FLOOR2 + 1, 22, 54, FLOOR2 + 11, 37, darkTimber);
  g.box(118, FLOOR2 + 1, 36, 119, FLOOR2 + 11, 37, darkTimber);
  g.box(53, FLOOR2 + 10, 36, 119, FLOOR2 + 11, 37, darkTimber);
  g.box(53, FLOOR2 + 5, 36, 119, FLOOR2 + 6, 37, PAL.oakBeam);
  for (let rx = 60; rx <= 112; rx += 8) {
    g.box(rx, FLOOR2 + 1, 36, rx + 1, FLOOR2 + 10, 37, PAL.oakBeam);
  }

  // 5. Carve True Walkable Doorways (Zero glass in passages)
  // 1F South Sawmill Loading Portal (x = 71..93, y = 3..34, z = D_WALL-4..D_WALL+3)
  g.box(69, FLOOR1, D_WALL - 1, 70, 36, D_WALL + 2, darkTimber);
  g.box(94, FLOOR1, D_WALL - 1, 95, 36, D_WALL + 2, darkTimber);
  g.box(68, 35, D_WALL - 1, 96, 37, D_WALL + 2, darkTimber);
  g.clearBox(71, FLOOR1 + 1, D_WALL - WT - 1, 93, 34, D_WALL + 3);

  // 2F South Drying-Loft Hoist Doorway (x = 74..90, y = FLOOR2+1..FLOOR2+27, z = D_WALL-4..D_WALL+3)
  g.box(72, FLOOR2 + 1, D_WALL - 1, 73, FLOOR2 + 29, D_WALL + 2, darkTimber);
  g.box(91, FLOOR2 + 1, D_WALL - 1, 92, FLOOR2 + 29, D_WALL + 2, darkTimber);
  g.box(71, FLOOR2 + 28, D_WALL - 1, 93, FLOOR2 + 30, D_WALL + 2, darkTimber);
  g.clearBox(74, FLOOR2 + 1, D_WALL - WT - 1, 90, FLOOR2 + 27, D_WALL + 3);

  // Projecting Heavy-Oak Lumber Hoist Boom above 2F Hoist Doorway (y = 73..76, z = D_WALL-4..D_WALL+10)
  g.box(MID_X - 2, 73, D_WALL - 4, MID_X + 2, 76, D_WALL + 10, darkTimber);
  g.box(MID_X - 2, 72, D_WALL + 6, MID_X + 2, 77, D_WALL + 8, PAL.ironDark, MAT_METAL);
  for (let k = 0; k < 5; k += 1) {
    g.box(MID_X - 1, 68 + k, D_WALL + k, MID_X + 1, 70 + k, D_WALL + 2 + k, darkTimber);
  }

  // 6. Mullioned Sawmill Windows (12 glazed panes)
  addMillWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: 52, y0: 15, halfU: 5, height: 14,
  });
  addMillWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: 112, y0: 15, halfU: 5, height: 14,
  });
  addMillWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: 52, y0: FLOOR2 + 12, halfU: 5, height: 14,
  });
  addMillWindow(g, glassPanes, {
    axis: 'z', wallOuter: D_WALL, inwardSign: -1, centerU: 112, y0: FLOOR2 + 12, halfU: 5, height: 14,
  });
  addMillWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 52, y0: 15, halfU: 5, height: 14,
  });
  addMillWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 112, y0: 15, halfU: 5, height: 14,
  });
  addMillWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 52, y0: FLOOR2 + 12, halfU: 5, height: 14,
  });
  addMillWindow(g, glassPanes, {
    axis: 'z', wallOuter: C, inwardSign: 1, centerU: 112, y0: FLOOR2 + 12, halfU: 5, height: 14,
  });
  addMillWindow(g, glassPanes, {
    axis: 'x', wallOuter: B, inwardSign: -1, centerU: 44, y0: 15, halfU: 5, height: 14,
  });
  addMillWindow(g, glassPanes, {
    axis: 'x', wallOuter: B, inwardSign: -1, centerU: 68, y0: 15, halfU: 5, height: 14,
  });
  addMillWindow(g, glassPanes, {
    axis: 'x', wallOuter: B, inwardSign: -1, centerU: 52, y0: FLOOR2 + 12, halfU: 6, height: 14,
  });
  addMillWindow(g, glassPanes, {
    axis: 'x', wallOuter: A, inwardSign: 1, centerU: 52, y0: FLOOR2 + 12, halfU: 6, height: 14,
  });

  // 7. Interior 1F Reciprocating Frame Saw, Tally Counter & 2F Drying Racks
  // 1F Reciprocating Frame Saw Bench connected to West waterwheel axle (x = 42..60, z = 46..62)
  g.box(42, FLOOR1 + 1, 46, 60, FLOOR1 + 9, 62, darkTimber);
  g.box(44, FLOOR1 + 10, 48, 58, FLOOR1 + 12, 60, PAL.pineFresh);
  // Upright iron-and-oak saw frame uprights & steel sawblade
  g.box(45, FLOOR1 + 10, 47, 47, FLOOR1 + 28, 49, PAL.ironDark, MAT_METAL);
  g.box(45, FLOOR1 + 10, 59, 47, FLOOR1 + 28, 61, PAL.ironDark, MAT_METAL);
  g.box(45, FLOOR1 + 26, 47, 47, FLOOR1 + 28, 61, PAL.ironDark, MAT_METAL);
  g.box(46, FLOOR1 + 12, 53, 46, FLOOR1 + 26, 55, PAL.ironMid, MAT_METAL);
  // Work lamp resting on saw bench
  g.box(56, FLOOR1 + 13, 56, 58, FLOOR1 + 15, 58, PAL.lampWarm, MAT_LAMP);

  // 1F East Timber Tally Counter (x = 102..118, z = 60..72)
  g.box(102, FLOOR1 + 1, 60, 118, FLOOR1 + 9, 72, PAL.oakBeam);
  g.box(101, FLOOR1 + 10, 59, 119, FLOOR1 + 11, 73, darkTimber);
  g.box(108, FLOOR1 + 12, 64, 110, FLOOR1 + 14, 66, PAL.lampWarm, MAT_LAMP);

  // 2F Louvered Board-Drying Racks (x = 100..118, z = 48..76 & x = 44..60, z = 62..76)
  g.box(100, FLOOR2 + 1, 48, 118, FLOOR2 + 16, 76, PAL.oakBeam);
  g.box(102, FLOOR2 + 6, 50, 116, FLOOR2 + 8, 74, PAL.pineFresh);
  g.box(102, FLOOR2 + 12, 50, 116, FLOOR2 + 14, 74, PAL.pineFresh);
  g.box(44, FLOOR2 + 1, 62, 60, FLOOR2 + 10, 76, PAL.pineFresh);

  // 8. Steep Gabled Slate-Green Roof with Ridge Ventilator (y = PLATE..RIDGE)
  const ridgeZ = MID_Z;
  const roofMinZ = 12;
  const roofMaxZ = 92;
  const halfSpanZ = 40;
  const roofHeight = RIDGE - PLATE; // 34 voxels

  for (let dy = 0; dy <= roofHeight; dy += 1) {
    const t = dy / roofHeight;
    const inset = Math.floor(t * (halfSpanZ - 2));
    const z0 = roofMinZ + inset;
    const z1 = roofMaxZ - inset;
    const ry = PLATE + dy;
    const x0 = A - 4;
    const x1 = B + 4;

    g.box(x0, ry, z0, x1, ry, Math.min(ridgeZ, z0 + 4), roofSlate);
    g.box(x0, ry, Math.max(ridgeZ, z1 - 4), x1, ry, z1, roofSlate);

    if (z0 + 4 < z1 - 4 && ry < RIDGE - 2) {
      g.box(A, ry, Math.max(C, z0 + 4), A + WT, ry, Math.min(D_WALL, z1 - 4), pineSiding);
      g.box(B - WT, ry, Math.max(C, z0 + 4), B, ry, Math.min(D_WALL, z1 - 4), pineSiding);
    }
  }
  // Timber ridge beam & raised sawdust ventilator hood along central ridge
  g.box(A - 5, RIDGE - 1, ridgeZ - 2, B + 5, RIDGE + 2, ridgeZ + 2, PAL.ridgeCap);
  g.box(64, RIDGE + 2, ridgeZ - 4, 100, RIDGE + 8, ridgeZ + 4, darkTimber);
  g.box(62, RIDGE + 8, ridgeZ - 5, 102, RIDGE + 10, ridgeZ + 5, roofSlate);

  // 9. Named Kinetic Submeshes (100% 6-connected to main structure)
  // 9a. Open heavy pine-and-iron workshop gate parked inside West jamb
  g.box(69, FLOOR1 + 1, D_WALL - 14, 71, 33, D_WALL - 4, PAL.oakBeam, GATE_DOOR_NODE);
  g.box(69, 14, D_WALL - 13, 71, 16, D_WALL - 5, PAL.ironDark, GATE_DOOR_NODE);

  // 9b. Giant Exterior Spoked Oak Waterwheel on West axle shaft
  buildWaterwheelSubmesh(g);

  // 9c. Iron-Rimmed Lumber Hoist Pulley hanging directly beneath South crane boom (touches y = 73)
  g.box(MID_X, 68, D_WALL + 7, MID_X, 73, D_WALL + 7, PAL.ironDark, HOIST_PULLEY_NODE);
  g.box(MID_X - 2, 64, D_WALL + 6, MID_X + 2, 68, D_WALL + 8, PAL.brass, HOIST_PULLEY_NODE);

  // 9d. 2F Carpenter & Sawblade Storage Chest grounded on FLOOR2 (x = 44..54, z = 44..54)
  g.box(44, FLOOR2 + 1, 44, 54, FLOOR2 + 8, 54, PAL.oakBeam, TOOL_CHEST_NODE);
  g.box(44, FLOOR2 + 9, 44, 54, FLOOR2 + 10, 54, PAL.oakDark, TOOL_CHEST_NODE);
  g.box(54, FLOOR2 + 7, 48, 55, FLOOR2 + 9, 50, PAL.brass, TOOL_CHEST_NODE);

  // 10. Nocturnal Loading-Canopy & Interior Iron Lanterns (`emissive_lamp`, 100% 6-connected)
  addWorkshopLantern(g, 66, 26, 95, 0, 2);
  addWorkshopLantern(g, 98, 26, 95, 0, 2);
  addWorkshopLantern(g, 66, FLOOR2 + 18, D_WALL - 5, 0, 2);
  addWorkshopLantern(g, 98, FLOOR2 + 18, D_WALL - 5, 0, 2);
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

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassPanes = [];

  buildSawmill(g, glassPanes);

  ctx.inspectGrid?.(g, 'root');

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toX(66), toY(34), toZ(100)]),
      size: Object.freeze([0.64, 1.52]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerGreen,
      pin: 'top',
      amplitude: 0.12,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toX(98), toY(34), toZ(100)]),
      size: Object.freeze([0.64, 1.52]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerGreen,
      pin: 'top',
      amplitude: 0.12,
      phase: 1.0,
    }),
    Object.freeze({
      position: Object.freeze([toX(70), toY(FLOOR2 + 26), toZ(D_WALL + 2)]),
      size: Object.freeze([0.56, 1.36]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.tarpCanvas,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.6,
    }),
    Object.freeze({
      position: Object.freeze([toX(94), toY(FLOOR2 + 26), toZ(D_WALL + 2)]),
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
