/**
 * @file src/content/packs/labyrinth_structures/p3b_c1_lab_sunken_stone_timber_cottage.js
 * Phase 3 Wave P3B18 Seat 4 Dedicated Architecture Module:
 * `c1_lab_sunken_stone_timber_cottage` (Sunken Stone-and-Timber Cottage / 下沉石木农舍)
 *
 * Underground Labyrinth Shelter, Sunken Bluestone Cellar Hall & Half-Timbered Attic Cottage:
 *  1. Preserves the mossy sunken bluestone masonry plinth, sunken forecourt with damp-proof
 *     boardwalk and rain-canopy porch, East projecting stone hearth and chimney with true
 *     vertical unobstructed smoke flue, jettied half-timbered 2F damp-plaster living quarters,
 *     steep blue-slate gable roof with twin South dormers, heavy curtains, and awnings.
 *  2. Fixes `levels_disconnected`: carves unobstructed South main porch portal and West
 *     labyrinth side arch via `g.clearBox` (zero glass in passage), and builds a continuous
 *     1:2 walkable two-flight L-shaped timber-and-stone staircase with flush stairwell top
 *     edge linking 1F Sunken Hearth & Cellar Hall (`+0.16m`) to 2F Attic Living Quarters
 *     (`+3.28m`) with >= 2.0m headroom throughout.
 *  3. Nocturnal warm hearth ember and lantern glow (`emissive_lamp`), 12 shuttered warm
 *     `glassPanes`, 6 rain-porch curtains and awnings (`clothParts`, strict `pin: 'top'`),
 *     3 named submesh `kineticParts`, `storageProfile` (`kind` + exact `slots` sum = 18), and
 *     full top-level static exports passing `readAtomicSpec(entry)` without invoking `build()`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_lab_sunken_stone_timber_cottage';

const VS = 0.08;
const W = 160;
const H = 124;
const D = 148;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;
const toLocalX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toLocalY = (gy) => +(gy * VS).toFixed(4);
const toLocalZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

// Main cottage footprint (x = 26..136, z = 20..112) + Sunken forecourt porch (z = 113..136)
const A = 26;
const B = 136;
const C = 20;
const D_WALL = 112;
const MID_X = 81;
const MID_Z = 66;

const FLOOR1 = 2; // +0.16m sunken bluestone hearth & cellar hall floor
const FLOOR2 = 41; // +3.28m jettied half-timber attic quarters floor
const PLATE = 78; // +6.24m steep slate roof eaves plate
const RIDGE_Y = 108; // +8.64m roof ridge
const CHIMNEY_TOP = 120; // +9.60m hollow-flue stone chimney crown

// East projecting stone hearth flue (true vertical unobstructed bore)
const FLUE = Object.freeze({ x0: 138, x1: 141, z0: 64, z1: 68, topY: CHIMNEY_TOP + 2 });

const FLOOR1_M = toLocalY(FLOOR1);
const FLOOR2_M = toLocalY(FLOOR2);

const FRONT_DOOR_NODE = 'cottage_oak_front_door';
const PORCH_LANTERN_NODE = 'cottage_porch_lantern';
const ROOF_VANE_NODE = 'cottage_roof_vane';

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_X,
  midZ: MID_Z,
  grade: 0,
  floor1Top: FLOOR1,
  floor2Top: FLOOR2,
  plate: PLATE,
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([W, H, D]),
});

const HEARTH_FACILITY = Object.freeze({
  id: 'cottage_east_stone_hearth',
  roomId: 'sunken_stone_hearth_hall_1f',
  positionMeters: Object.freeze([toLocalX(134), toLocalY(6), toLocalZ(MID_Z)]),
  flueExitMeters: Object.freeze([toLocalX(140), toLocalY(FLUE.topY), toLocalZ(MID_Z)]),
  throughFlue: true,
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([HEARTH_FACILITY]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '下沉石木农舍',
  nameEn: 'Sunken Stone-and-Timber Cottage',
  lore: '迷宫地穴边缘的下沉式苔藓青石与原木半木双层庇护农舍，前设下沉防潮木栈道雨棚庭院，东墙砌直通烟道大石炉，室内双跑橡木阶连通半地下石砌壁炉厅与二层悬挑半木阁楼寝室。',
  category: 'building',
  domain: 'labyrinth_structures',
  baseClass: 'LabyrinthShelterArchitectureBase',
  buildingRole: 'sunken_stone_timber_cottage',
  massingTopology: 'sunken_stone_base_half_timber_cottage',
  defaultConditionGrade: 'mossy_weathered',
  stories: 2,
  voxelSizeMeters: VS,
  grade: 0,
  primaryWidthM: +((B - A) * VS).toFixed(4),
  primaryDepthM: +((D_WALL - C) * VS).toFixed(4),
  primaryWallHeightM: +(PLATE * VS).toFixed(4),
  doorClearWidthM: +(25 * VS).toFixed(4),
  doorClearHeightM: +(31 * VS).toFixed(4),
  facilities: FACILITIES,
  tags: Object.freeze([
    'labyrinth_structures',
    'sunken_cottage',
    'stone_timber',
    'shelter',
    'p3b',
  ]),
});

export const interiorMeta = Object.freeze({
  entryId,
  plan: facadePlan,
  stories: 2,
  floors: 2,
  walkable: true,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2 - FLOOR1) * VS).toFixed(4),
    +((PLATE - FLOOR2) * VS).toFixed(4),
  ]),
  doorClearanceMeters: Object.freeze({
    width: +(25 * VS).toFixed(4),
    height: +(31 * VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 25,
    heightCells: 31,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_sunken_porch_portal',
      wall: 'south',
      cellX: MID_X,
      cellY: FLOOR1,
      cellZ: D_WALL,
      widthCells: 25,
      heightCells: 31,
      clearWidthM: +(25 * VS).toFixed(4),
      clearHeightM: +(31 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'west_labyrinth_side_arch',
      wall: 'west',
      cellX: A,
      cellY: FLOOR1,
      cellZ: 90,
      widthCells: 17,
      heightCells: 29,
      clearWidthM: +(17 * VS).toFixed(4),
      clearHeightM: +(29 * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - 8) * VS).toFixed(4),
    +((D_WALL - C - 8) * VS).toFixed(4),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'nw_l_oak_cellar_to_attic_stair',
      fromRoom: 'sunken_stone_hearth_hall_1f',
      toRoom: 'attic_living_quarters_2f',
      clearWidthM: +(13 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  hearth: HEARTH_FACILITY,
  smokeFlue: Object.freeze({
    id: 'cottage_east_chimney_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toLocalX(140), y: toLocalY(6), z: toLocalZ(MID_Z) }),
    outlet: Object.freeze({ x: toLocalX(140), y: toLocalY(FLUE.topY), z: toLocalZ(MID_Z) }),
  }),
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'sunken_stone_hearth_hall_1f',
      name: '一层下沉青石壁炉储藏厅',
      floor: 1,
      floorY: FLOOR1_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: FLOOR1_M, z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: FLOOR2_M, z: toLocalZ(D_WALL - 4) }),
      }),
    }),
    Object.freeze({
      id: 'attic_living_quarters_2f',
      name: '二层悬挑半木阁楼寝室',
      floor: 2,
      floorY: FLOOR2_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: FLOOR2_M, z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: toLocalY(PLATE), z: toLocalZ(D_WALL - 4) }),
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'cottage_oak_front_door',
    node: FRONT_DOOR_NODE,
    kind: 'hinged_door',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(69), toLocalY(3), toLocalZ(D_WALL - 2)]),
    minAngleRad: 0,
    maxAngleRad: 1.55,
    speedRadPerSec: 1.8,
  }),
  Object.freeze({
    id: 'cottage_porch_lantern',
    node: PORCH_LANTERN_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(34), toLocalZ(D_WALL + 8)]),
    amplitudeRad: 0.14,
    speedRadPerSec: 1.7,
  }),
  Object.freeze({
    id: 'cottage_roof_vane',
    node: ROOF_VANE_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(RIDGE_Y + 3), toLocalZ(MID_Z)]),
    speedRadPerSec: 0.4,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'sunken_stone_timber_cottage',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({
    kind: 'cellar_and_attic_storage',
    slots: 18,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_cottage_portal',
      kind: 'portal',
      position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL - 8) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_porch_lantern',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID_X + 10), y: FLOOR1_M, z: toLocalZ(D_WALL + 8) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X + 10), y: FLOOR1_M, z: toLocalZ(D_WALL + 14) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X + 10), y: FLOOR1_M, z: toLocalZ(D_WALL + 8) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X + 10), y: FLOOR1_M, z: toLocalZ(D_WALL + 14) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_east_hearth_firebox',
      kind: 'hearth',
      position: Object.freeze({ x: toLocalX(124), y: FLOOR1_M, z: toLocalZ(MID_Z) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(116), y: FLOOR1_M, z: toLocalZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(124), y: FLOOR1_M, z: toLocalZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(116), y: FLOOR1_M, z: toLocalZ(MID_Z) }) }),
      facingDeg: 90,
    }),
    Object.freeze({
      id: 'sock_cellar_provision_shelf',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(110), y: FLOOR1_M, z: toLocalZ(32) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(110), y: FLOOR1_M, z: toLocalZ(40) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(110), y: FLOOR1_M, z: toLocalZ(32) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(110), y: FLOOR1_M, z: toLocalZ(42) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_attic_travel_chest',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(118), y: FLOOR2_M, z: toLocalZ(88) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(110), y: FLOOR2_M, z: toLocalZ(88) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(118), y: FLOOR2_M, z: toLocalZ(88) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(110), y: FLOOR2_M, z: toLocalZ(84) }) }),
      facingDeg: 90,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'south_cottage_portal',
      kind: 'door',
      node: FRONT_DOOR_NODE,
      socket: 'sock_south_cottage_portal',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 15), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'porch_lantern_control',
      kind: 'control',
      node: PORCH_LANTERN_NODE,
      socket: 'sock_porch_lantern',
      at: Object.freeze([toLocalX(MID_X), toLocalY(31), toLocalZ(D_WALL + 8)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'east_hearth_firebox',
      kind: 'fuel',
      socket: 'sock_east_hearth_firebox',
      accepts: Object.freeze(['firewood', 'peat', 'coal']),
      slots: 4,
      at: Object.freeze([toLocalX(132), toLocalY(FLOOR1 + 6), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'cellar_provision_shelf',
      kind: 'storage',
      socket: 'sock_cellar_provision_shelf',
      accepts: Object.freeze(['ration_crate', 'ale_bottle', 'dried_herb']),
      slots: 10,
      at: Object.freeze([toLocalX(110), toLocalY(FLOOR1 + 10), toLocalZ(28)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'attic_travel_chest',
      kind: 'storage',
      socket: 'sock_attic_travel_chest',
      accepts: Object.freeze(['cloth_roll', 'relic_map', 'lantern_oil']),
      slots: 8,
      at: Object.freeze([toLocalX(122), toLocalY(FLOOR2 + 6), toLocalZ(88)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

// Mossy Sunken Bluestone, Damp Plaster, Dark Oak Timber & Blue-Slate Roof Palette
const PAL = Object.freeze({
  stoneDark: 0x45494a,
  stoneMid: 0x5c6161,
  stoneLight: 0x767b78,
  mossStone: 0x485946,
  mossDeep: 0x354736,
  plasterDamp: 0xb6b09c,
  plasterWarm: 0xc7bfa8,
  timberDark: 0x3d2c20,
  timberMid: 0x59402d,
  timberWarm: 0x76573c,
  slateDark: 0x343d47,
  slateMid: 0x46525e,
  slateLight: 0x596673,
  ironDark: 0x2c3035,
  brassTrim: 0x8f7443,
  curtainMoss: 0x3e523f,
  curtainRust: 0x753c2e,
  quiltWarm: 0x8a4836,
  lanternGlow: 0xffd27a,
  hearthGlow: 0xff6e26,
  windowWarm: 0xf2c977,
});

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

function mossyBluestone(x, y, z) {
  if (y <= 16 && ((x >> 3) + (z >> 3)) % 7 === 0 && (y & 3) === 0) return PAL.mossStone;
  const h = ((x >> 3) + (y >> 2) + (z >> 3)) % 3;
  if (h === 0) return PAL.stoneDark;
  if (h === 1) return PAL.stoneMid;
  return PAL.stoneLight;
}

function slateRoof(x, y, z) {
  if (((x >> 3) + (z >> 3)) % 11 === 0 && (y & 3) === 0) return PAL.mossDeep;
  return (((x >> 3) + (z >> 2)) & 1) === 0 ? PAL.slateMid : PAL.slateDark;
}

function flagstoneDeck(x, _y, z) {
  return (((x >> 3) + (z >> 3)) & 1) === 0 ? PAL.stoneMid : PAL.stoneDark;
}

function oakPlank(_x, _y, z) {
  return ((z >> 2) & 1) === 0 ? PAL.timberWarm : shadeColorHex(PAL.timberWarm, 0.9);
}

/**
 * 1. Grounded Sunken Bluestone Plinth, Forecourt Retaining Curbs & Damp-Proof Porch Boardwalk.
 */
function buildFoundationAndForecourt(g) {
  // Continuous ground slab under cottage & sunken forecourt (`gy = 0..2`, `bufMinY = 0`)
  g.box(A - 4, 0, C - 2, B + 10, 1, D_WALL + 26, PAL.stoneDark);
  g.box(A - 4, 2, C - 2, B + 10, 2, D_WALL + 26, flagstoneDeck);

  // Sunken forecourt low mossy retaining walls flanking South entry approach
  g.box(A - 2, 3, D_WALL + 1, A + 1, 13, D_WALL + 24, mossyBluestone);
  g.box(B - 1, 3, D_WALL + 1, B + 2, 13, D_WALL + 24, mossyBluestone);
  g.box(A - 2, 3, D_WALL + 22, 62, 13, D_WALL + 25, mossyBluestone);
  g.box(100, 3, D_WALL + 22, B + 2, 13, D_WALL + 25, mossyBluestone);
  // Mossy stone coping along retaining walls
  g.box(A - 2, 14, D_WALL + 1, A + 1, 15, D_WALL + 24, PAL.mossDeep);
  g.box(B - 1, 14, D_WALL + 1, B + 2, 15, D_WALL + 24, PAL.mossDeep);
  g.box(A - 2, 14, D_WALL + 22, 62, 15, D_WALL + 25, PAL.mossStone);
  g.box(100, 14, D_WALL + 22, B + 2, 15, D_WALL + 25, PAL.mossStone);

  // Damp-proof timber boardwalk planks leading straight into South portal (`x = 66..96, z = 113..132`)
  g.box(66, 2, D_WALL + 1, 96, 2, D_WALL + 20, oakPlank);

  // Front rain-canopy porch supported by heavy grounded oak posts (`x = 64, 98`)
  for (const px of [64, 98]) {
    g.box(px, 3, D_WALL + 10, px + 2, 34, D_WALL + 12, PAL.timberDark);
  }
  g.box(62, 33, D_WALL, 102, 35, D_WALL + 13, PAL.timberMid);
  for (let z = D_WALL + 1; z <= D_WALL + 14; z++) {
    const t = (z - (D_WALL + 1)) / 13;
    const yRoof = Math.round(41 - t * 6);
    g.box(61, yRoof, z, 103, yRoof + 1, z, slateRoof);
  }
}

/**
 * 2. 1F Mossy Bluestone Walls, East Projecting Hearth & Chimney, 2F Jettied Half-Timber & Slate Roof.
 */
function buildShellChimneyAndRoof(g) {
  // 1F Sunken Mossy Bluestone Walls (`y = 3..FLOOR2`, 4 voxels thick)
  g.box(A, 3, C, B, FLOOR2, C + 3, mossyBluestone);
  g.box(A, 3, D_WALL - 3, B, FLOOR2, D_WALL, mossyBluestone);
  g.box(A, 3, C, A + 3, FLOOR2, D_WALL, mossyBluestone);
  g.box(B - 3, 3, C, B, FLOOR2, D_WALL, mossyBluestone);

  // Stepped battered bluestone corner buttresses (grounded cleanly at gy = 0)
  const corners = [
    [A - 2, C - 2, A + 3, C + 3],
    [B - 3, C - 2, B + 2, C + 3],
    [A - 2, D_WALL - 3, A + 3, D_WALL + 2],
    [B - 3, D_WALL - 3, B + 2, D_WALL + 2],
  ];
  for (const [x0, z0, x1, z1] of corners) {
    g.box(x0, 0, z0, x1, 20, z1, PAL.stoneDark);
    g.box(x0, 21, z0, x1, FLOOR2, z1, PAL.stoneLight);
  }

  // 2F Jettied Half-Timber Damp-Plaster Living Quarters (`y = FLOOR2 + 1..PLATE`)
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + 3, PAL.plasterDamp);
  g.box(A, FLOOR2 + 1, D_WALL - 3, B, PLATE, D_WALL, PAL.plasterDamp);
  g.box(A, FLOOR2 + 1, C, A + 3, PLATE, D_WALL, PAL.plasterDamp);
  g.box(B - 3, FLOOR2 + 1, C, B, PLATE, D_WALL, PAL.plasterDamp);

  // Dark-oak jettied timber belt courses & vertical half-timber studs
  for (const by of [FLOOR2 - 1, PLATE - 2]) {
    g.box(A - 2, by, C - 2, B + 2, by + 2, C + 1, PAL.timberDark);
    g.box(A - 2, by, D_WALL - 1, B + 2, by + 2, D_WALL + 2, PAL.timberDark);
    g.box(A - 2, by, C - 2, A + 1, by + 2, D_WALL + 2, PAL.timberDark);
    g.box(B - 1, by, C - 2, B + 2, by + 2, D_WALL + 2, PAL.timberDark);
  }
  for (let tx = A + 16; tx <= B - 16; tx += 16) {
    g.box(tx, FLOOR2 + 1, D_WALL - 1, tx + 2, PLATE, D_WALL + 1, PAL.timberDark);
    g.box(tx, FLOOR2 + 1, C - 1, tx + 2, PLATE, C + 1, PAL.timberDark);
  }
  for (let tz = C + 16; tz <= D_WALL - 16; tz += 16) {
    g.box(A - 1, FLOOR2 + 1, tz, A + 1, PLATE, tz + 2, PAL.timberDark);
    g.box(B - 1, FLOOR2 + 1, tz, B + 1, PLATE, tz + 2, PAL.timberDark);
  }

  // East Projecting Stone Hearth & Hollow-Flue Chimney Stack (`x = 135..145`, `z = 60..72`)
  g.box(135, 0, 60, 145, 44, 72, mossyBluestone);
  g.box(136, 45, 61, 144, CHIMNEY_TOP, 71, mossyBluestone);
  g.box(135, CHIMNEY_TOP - 2, 60, 145, CHIMNEY_TOP, 72, PAL.stoneLight);
  // 1F Hearth Firebox inside East wall + TRUE unobstructed vertical smoke flue
  g.clearBox(131, 3, 61, 141, 20, 71);
  g.clearBox(FLUE.x0, 12, FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
  // Timber mantel lintel & warm glowing hearth embers
  g.box(130, 21, 59, 136, 24, 73, PAL.timberDark);
  g.box(129, 3, 60, 136, 4, 72, PAL.stoneDark);
  g.box(135, 4, 63, 139, 6, 69, PAL.timberDark);
  g.box(135, 6, 64, 138, 8, 68, PAL.hearthGlow, MAT_LAMP);

  // Steep Blue-Slate Gable Roof (ridge along X at z = MID_Z)
  for (let y = PLATE + 1; y <= RIDGE_Y; y++) {
    const t = (y - PLATE) / (RIDGE_Y - PLATE);
    const halfSpan = Math.max(0, Math.round((MID_Z - C) * (1 - t)));
    const z0 = MID_Z - halfSpan;
    const z1 = MID_Z + halfSpan;
    if (z0 <= z1) {
      g.box(A, y, z0, A + 3, y, z1, PAL.plasterWarm);
      g.box(B - 3, y, z0, B, y, z1, PAL.plasterWarm);
    }
  }
  const ovX = 4;
  const ovZ = 4;
  const maxHalfZ = MID_Z - C + ovZ;
  for (let dz = 0; dz <= maxHalfZ; dz++) {
    const frac = dz / (MID_Z - C);
    const yRoof = Math.round(RIDGE_Y - frac * (RIDGE_Y - PLATE));
    const yBot = Math.max(PLATE - 3, yRoof);
    const zN = MID_Z - dz;
    const zS = MID_Z + dz;
    if (zN >= C - ovZ) {
      g.box(A - ovX, yBot, zN, B + ovX, yBot + 2, zN, slateRoof);
    }
    if (zS <= D_WALL + ovZ) {
      g.box(A - ovX, yBot, zS, B + ovX, yBot + 2, zS, slateRoof);
    }
  }
  g.box(A - ovX, RIDGE_Y + 1, MID_Z - 1, B + ovX, RIDGE_Y + 3, MID_Z + 1, PAL.slateLight);

  // Twin South roof dormers
  for (const dx of [54, 108]) {
    g.box(dx - 8, 54, D_WALL - 2, dx - 6, 72, D_WALL + 2, PAL.timberDark);
    g.box(dx + 6, 54, D_WALL - 2, dx + 8, 72, D_WALL + 2, PAL.timberDark);
    g.box(dx - 9, 71, D_WALL - 3, dx + 9, 74, D_WALL + 3, PAL.slateDark);
    g.box(dx - 6, 75, D_WALL - 2, dx + 6, 77, D_WALL + 3, PAL.slateMid);
    g.box(dx - 3, 78, D_WALL - 1, dx + 3, 79, D_WALL + 3, PAL.slateLight);
  }

  // Re-clear East chimney flue cleanly through roof eaves
  g.clearBox(FLUE.x0, 12, FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
}

/**
 * 3. True Portals (`g.clearBox`), 2F Attic Floor & Continuous 1:2 Two-Flight Oak Staircase.
 */
function buildFloorsPortalsAndStair(g) {
  // Carve South Main Porch Portal (`x = 69..93`, `y = 3..33`, 2.00m x 2.48m, zero glass)
  g.clearBox(69, 3, D_WALL - 4, 93, 33, D_WALL + 4);
  g.box(67, 3, D_WALL - 3, 68, 33, D_WALL + 1, PAL.stoneLight);
  g.box(94, 3, D_WALL - 3, 95, 33, D_WALL + 1, PAL.stoneLight);

  // Carve West Labyrinth Garden Side Arch (`z = 82..98`, `y = 3..31`, 1.36m x 2.32m, zero glass)
  g.clearBox(A - 4, 3, 82, A + 4, 31, 98);
  g.box(A - 1, 32, 80, A + 3, 34, 100, PAL.timberDark);
  g.box(A - 1, 3, 80, A + 3, 31, 81, PAL.stoneLight);
  g.box(A - 1, 3, 99, A + 3, 31, 100, PAL.stoneLight);

  // 2F Attic Living Quarters Floor Slab (`gy = 40..41`, `floor2Top = 41`)
  g.box(A + 4, FLOOR2 - 1, C + 4, B - 4, FLOOR2, D_WALL - 4, oakPlank);
  for (let jz = C + 14; jz <= D_WALL - 14; jz += 16) {
    g.box(A + 4, FLOOR2 - 3, jz, B - 4, FLOOR2 - 2, jz + 1, PAL.timberDark);
  }

  // --- Continuous 1:2 Walkable L-Shaped Oak Staircase (`1F y = 2 -> 2F y = 41`) ---
  // Carve 2F stairwell opening flush with West/North interior walls (`x = 30`, `z = 24`) & top step (`x = 82..83`)
  g.clearBox(30, FLOOR2 - 3, 24, 44, FLOOR2 + 34, 75);
  g.clearBox(43, FLOOR2 - 3, 24, 81, FLOOR2 + 34, 36);

  // Flight 1A: climbing North along West interior wall (`x = 30..43`, 14 voxels = 1.12m wide)
  // 19 steps (2-voxel tread, 1-voxel rise): topY = 3..21, z = 74 down to z = 37
  for (let i = 0; i < 19; i++) {
    const topY = 3 + i;
    const z1 = 74 - i * 2;
    const z0 = z1 - 1;
    g.box(30, Math.max(3, topY - 2), z0, 43, topY, z1, PAL.timberWarm);
  }
  g.box(30, 3, 37, 31, 20, 74, PAL.timberDark);
  g.box(42, 3, 37, 43, 20, 74, PAL.timberDark);

  // Mid-landing at NW corner (`x = 30..43`, `z = 24..36`, `topY = 21`)
  g.box(30, 19, 24, 43, 21, 36, oakPlank);
  g.box(30, 3, 24, 32, 20, 26, PAL.timberDark);
  g.box(30, 3, 34, 32, 20, 36, PAL.timberDark);
  g.box(41, 3, 24, 43, 20, 26, PAL.timberDark);

  // Flight 1B: turning East along North interior wall (`z = 24..36`, 13 voxels = 1.04m wide)
  // 20 steps (2-voxel tread, 1-voxel rise): topY = 22..41, x = 44 up to x = 83 (flush with 2F slab `x = 84..132`)
  for (let j = 0; j < 20; j++) {
    const topY = 22 + j;
    const x0 = 44 + j * 2;
    const x1 = x0 + 1;
    g.box(x0, Math.max(3, topY - 2), 24, x1, topY, 36, PAL.timberWarm);
  }
  g.box(62, 3, 24, 64, 30, 26, PAL.timberDark);
  g.box(62, 3, 34, 64, 30, 36, PAL.timberDark);
  g.box(82, 3, 24, 84, 40, 26, PAL.timberDark);
  g.box(82, 3, 34, 84, 40, 36, PAL.timberDark);

  // 2F stairwell oak guardrail (leaving top exit `x = 84..132, z = 24..36` unobstructed)
  g.box(44, FLOOR2 + 1, 37, 45, FLOOR2 + 10, 75, PAL.timberMid);
  g.box(45, FLOOR2 + 1, 37, 81, FLOOR2 + 10, 38, PAL.timberMid);
}

/**
 * 4. Furnishings, Nocturnal Warm Lamps, Shuttered Windows, Curtains & Named Kinetic Submeshes.
 */
function buildFurnishingsWindowsAndKinetic(g, panesRaw, clothRaw) {
  // 1F Cellar Provision Shelf & Casks along NE wall (`x = 98..122`, `z = 25..31`)
  g.box(98, 3, 25, 122, 18, 30, PAL.timberDark);
  g.box(100, 7, 26, 120, 8, 30, PAL.timberWarm);
  g.box(100, 14, 26, 120, 15, 30, PAL.timberWarm);
  // 1F Hearthside Oak Table & Stools
  g.box(88, 3, 62, 108, 10, 74, PAL.timberMid);
  g.box(87, 10, 61, 109, 11, 75, PAL.timberWarm);

  // 2F Attic Shelter Bed (`x = 110..128, z = 54..72`) & Travel Chest (`x = 116..128, z = 82..94`)
  g.box(110, FLOOR2 + 1, 54, 128, FLOOR2 + 6, 70, PAL.timberDark);
  g.box(112, FLOOR2 + 6, 55, 127, FLOOR2 + 9, 69, PAL.quiltWarm);
  g.box(111, FLOOR2 + 6, 56, 116, FLOOR2 + 10, 68, PAL.plasterWarm);
  g.box(116, FLOOR2 + 1, 82, 128, FLOOR2 + 8, 92, PAL.timberDark);
  g.box(116, FLOOR2 + 5, 82, 128, FLOOR2 + 5, 92, PAL.brassTrim, MAT_METAL);

  // Nocturnal Warm Forged-Iron Wall Lanterns (anchored into solid walls clear of windows)
  for (const [lx, ly, lz] of [
    [64, 22, D_WALL + 1],
    [98, 22, D_WALL + 1],
    [MID_X, FLOOR2 + 18, D_WALL + 1],
    [96, 22, C + 4],
    [96, FLOOR2 + 18, C + 4],
  ]) {
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 2, lz + 1, PAL.ironDark, MAT_METAL);
    g.box(lx, ly, lz, lx, ly + 1, lz, PAL.lanternGlow, MAT_LAMP);
  }

  // Named Kinetic Submeshes baked cleanly as dedicated material buffers
  // 1. Open South Oak Front Door leaf parked inside west jamb
  g.box(67, 3, D_WALL - 14, 69, 32, D_WALL - 3, PAL.timberWarm, FRONT_DOOR_NODE);
  // 2. Hanging Porch Lantern suspended from central porch canopy beam (`y = 28..33`)
  g.box(MID_X, 31, D_WALL + 7, MID_X + 1, 33, D_WALL + 8, PAL.ironDark, PORCH_LANTERN_NODE);
  g.box(MID_X - 1, 28, D_WALL + 6, MID_X + 2, 31, D_WALL + 9, PAL.lanternGlow, PORCH_LANTERN_NODE);
  // 3. Forged-iron Roof Ridge Weathervane seated on roof ridge cap (`y = RIDGE_Y + 3..RIDGE_Y + 11`)
  g.box(MID_X, RIDGE_Y + 3, MID_Z, MID_X + 1, RIDGE_Y + 11, MID_Z + 1, PAL.ironDark, ROOF_VANE_NODE);
  g.box(MID_X - 4, RIDGE_Y + 8, MID_Z, MID_X + 5, RIDGE_Y + 9, MID_Z + 1, PAL.brassTrim, ROOF_VANE_NODE);

  const addNSWin = (cx, y0, y1, zWall, sign, addAwning) => {
    g.clearBox(cx - 5, y0, zWall - 3, cx + 5, y1, zWall + 3);
    g.box(cx - 6, y0 - 1, zWall - 2, cx + 6, y0 - 1, zWall + 2, PAL.stoneLight);
    g.box(cx - 6, y1 + 1, zWall - 2, cx + 6, y1 + 2, zWall + 2, PAL.timberDark);
    const sz = sign > 0 ? zWall + 1 : zWall - 1;
    g.box(cx - 8, y0, sz, cx - 6, y1, sz, PAL.timberMid);
    g.box(cx + 6, y0, sz, cx + 8, y1, sz, PAL.timberMid);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY((y0 + y1) * 0.5), toLocalZ(zWall)]),
        size: Object.freeze([+(10 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? 0 : Math.PI, 0]),
        tint: PAL.windowWarm,
        emissive: 0.48,
      })
    );
    if (addAwning) {
      g.box(cx - 7, y1 + 2, zWall, cx + 7, y1 + 3, zWall + 3, PAL.timberDark);
      clothRaw.push(
        Object.freeze({
          position: Object.freeze([toLocalX(cx), toLocalY(y1 + 2.5), toLocalZ(zWall + 2.8)]),
          size: Object.freeze([+(14 * VS).toFixed(4), 0.52]),
          rotation: Object.freeze([-0.42, 0, 0]),
          pin: 'top',
          tint: PAL.curtainMoss,
          amplitude: 0.06,
          frequency: 1.8,
          phase: 0.9,
        })
      );
    }
  };

  const addEWWin = (xWall, y0, y1, cz, sign) => {
    g.clearBox(xWall - 3, y0, cz - 5, xWall + 3, y1, cz + 5);
    g.box(xWall - 2, y0 - 1, cz - 6, xWall + 2, y0 - 1, cz + 6, PAL.stoneLight);
    g.box(xWall - 2, y1 + 1, cz - 6, xWall + 2, y1 + 2, cz + 6, PAL.timberDark);
    const sx = sign > 0 ? xWall + 1 : xWall - 1;
    g.box(sx, y0, cz - 8, sx, y1, cz - 6, PAL.timberMid);
    g.box(sx, y0, cz + 6, sx, y1, cz + 8, PAL.timberMid);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(xWall), toLocalY((y0 + y1) * 0.5), toLocalZ(cz)]),
        size: Object.freeze([+(10 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        tint: PAL.windowWarm,
        emissive: 0.45,
      })
    );
  };

  // South 1F & 2F dormer windows (1F with mossy awnings)
  addNSWin(48, 16, 28, D_WALL - 1, 1, true);
  addNSWin(114, 16, 28, D_WALL - 1, 1, true);
  addNSWin(54, 56, 67, D_WALL - 1, 1, false);
  addNSWin(108, 56, 67, D_WALL - 1, 1, false);
  // North 1F & 2F windows
  addNSWin(54, 16, 28, C + 1, -1, false);
  addNSWin(110, 16, 28, C + 1, -1, false);
  addNSWin(54, 54, 66, C + 1, -1, false);
  addNSWin(110, 54, 66, C + 1, -1, false);
  // East 1F & 2F windows (clear of chimney breast z = 60..72)
  addEWWin(B - 1, 16, 28, 42, 1);
  addEWWin(B - 1, 54, 66, 90, 1);
  // West 2F loft windows
  addEWWin(A + 1, 54, 66, 46, -1);
  addEWWin(A + 1, 54, 66, 86, -1);

  // 4 Heavy Weather Curtains & Porch Banners hung from grounded porch canopy beams
  for (const [bx, bz, tint, phase] of [
    [65, D_WALL + 13.2, PAL.curtainRust, 0.4],
    [99, D_WALL + 13.2, PAL.curtainRust, 1.5],
    [65, D_WALL + 6, PAL.curtainMoss, 2.3],
    [99, D_WALL + 6, PAL.curtainMoss, 3.2],
  ]) {
    clothRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(bx), toLocalY(33.5), toLocalZ(bz)]),
        size: Object.freeze([0.46, 1.24]),
        rotation: Object.freeze([0, bz < D_WALL + 10 ? Math.PI * 0.5 : 0, 0]),
        pin: 'top',
        tint,
        amplitude: 0.08,
        frequency: 1.9,
        phase,
      })
    );
  }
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
  const targets = new Set([FRONT_DOOR_NODE, PORCH_LANTERN_NODE, ROOF_VANE_NODE]);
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
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const panesRaw = [];
  const clothRaw = [];

  buildFoundationAndForecourt(g);
  buildShellChimneyAndRoof(g);
  buildFloorsPortalsAndStair(g);
  buildFurnishingsWindowsAndKinetic(g, panesRaw, clothRaw);

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    spec,
    facadePlan,
    interiorMeta,
    atomicSpec,
    furnishingMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: Object.freeze(panesRaw),
    clothParts: Object.freeze(clothRaw),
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
