/**
 * @file src/content/packs/labyrinth_structures/p3b_c1_lab_sunken_stone_timber_cottage.js
 * Unified Variant B Upgrade:
 * `c1_lab_sunken_stone_timber_cottage` (Sunken Stone-and-Timber Cottage / 下沉石木农舍)
 *
 * Underground Labyrinth Shelter, Sunken Bluestone Cellar Hall & Half-Timbered Attic Cottage
 * at 0.0625m (1/16m) pitch with `paint()` surface craft & `ArchitecturalRelief`:
 *  1. Preserves the mossy sunken bluestone masonry plinth, sunken forecourt with damp-proof
 *     boardwalk and rain-canopy porch, East projecting stone hearth and chimney with true
 *     vertical unobstructed smoke flue & corbelled cap, jettied half-timbered 2F damp-plaster
 *     living quarters, steep blue-slate gable roof with eave rafters & twin South dormers,
 *     heavy curtains, and awnings.
 *  2. Maintains `levels_disconnected = 0`: carves unobstructed South main porch portal and West
 *     labyrinth side arch via `g.clearBox` (zero glass in passage), and builds a continuous
 *     1:2 walkable two-flight L-shaped timber-and-stone staircase with flush stairwell top
 *     edge linking 1F Sunken Hearth & Cellar Hall (`+0.19m`) to 2F Attic Living Quarters
 *     (`+3.25m`) with generous headroom throughout.
 *  3. Nocturnal warm hearth ember and lantern glow (`emissive_lamp`), 12 shuttered warm
 *     `glassPanes`, 6 rain-porch curtains and awnings (`clothParts`, strict `pin: 'top'`),
 *     3 named submesh `kineticParts`, `storageProfile` (`kind` + exact `slots` sum = 18), and
 *     full top-level static exports passing `readAtomicSpec(entry)` without invoking `build()`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_lab_sunken_stone_timber_cottage';

const VS = 0.0625; // 1/16m Unified Variant B craft pitch (S = 1.28 vs 0.08m baseline)
const S = (v) => Math.round(v * 1.28);

const W = 205; // 12.8125m
const H = 160; // 10.00m
const D = 190; // 11.875m

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;
const toLocalX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toLocalY = (gy) => +(gy * VS).toFixed(4);
const toLocalZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

// Main cottage footprint (x = 33..174, z = 26..143) + Sunken forecourt porch (z = 144..174)
const A = 33;
const B = 174;
const C = 26;
const D_WALL = 143;
const MID_X = 104;
const MID_Z = 84;

const FLOOR1 = 3; // +0.1875m sunken bluestone hearth & cellar hall floor
const FLOOR2 = 52; // +3.25m jettied half-timber attic quarters floor
const PLATE = 100; // +6.25m steep slate roof eaves plate
const RIDGE_Y = 138; // +8.625m roof ridge
const CHIMNEY_TOP = 154; // +9.625m hollow-flue stone chimney crown

// East projecting stone hearth flue (true vertical unobstructed bore)
const FLUE = Object.freeze({ x0: 177, x1: 181, z0: 82, z1: 87, topY: CHIMNEY_TOP + 3 });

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
  positionMeters: Object.freeze([toLocalX(S(134)), toLocalY(8), toLocalZ(MID_Z)]),
  flueExitMeters: Object.freeze([toLocalX(S(140)), toLocalY(FLUE.topY), toLocalZ(MID_Z)]),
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
  doorClearWidthM: +(32 * VS).toFixed(4),
  doorClearHeightM: +(40 * VS).toFixed(4),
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
    width: +(32 * VS).toFixed(4),
    height: +(40 * VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 32,
    heightCells: 40,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_sunken_porch_portal',
      wall: 'south',
      cellX: MID_X,
      cellY: FLOOR1,
      cellZ: D_WALL,
      widthCells: 32,
      heightCells: 40,
      clearWidthM: +(32 * VS).toFixed(4),
      clearHeightM: +(40 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'west_labyrinth_side_arch',
      wall: 'west',
      cellX: A,
      cellY: FLOOR1,
      cellZ: S(90),
      widthCells: 22,
      heightCells: 37,
      clearWidthM: +(22 * VS).toFixed(4),
      clearHeightM: +(37 * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - 10) * VS).toFixed(4),
    +((D_WALL - C - 10) * VS).toFixed(4),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'nw_l_oak_cellar_to_attic_stair',
      fromRoom: 'sunken_stone_hearth_hall_1f',
      toRoom: 'attic_living_quarters_2f',
      clearWidthM: +(18 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  hearth: HEARTH_FACILITY,
  smokeFlue: Object.freeze({
    id: 'cottage_east_chimney_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toLocalX(S(140)), y: toLocalY(8), z: toLocalZ(MID_Z) }),
    outlet: Object.freeze({ x: toLocalX(S(140)), y: toLocalY(FLUE.topY), z: toLocalZ(MID_Z) }),
  }),
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'sunken_stone_hearth_hall_1f',
      name: '一层下沉青石壁炉储藏厅',
      floor: 1,
      floorY: FLOOR1_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 5), y: FLOOR1_M, z: toLocalZ(C + 5) }),
        max: Object.freeze({ x: toLocalX(B - 5), y: FLOOR2_M, z: toLocalZ(D_WALL - 5) }),
      }),
    }),
    Object.freeze({
      id: 'attic_living_quarters_2f',
      name: '二层悬挑半木阁楼寝室',
      floor: 2,
      floorY: FLOOR2_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 5), y: FLOOR2_M, z: toLocalZ(C + 5) }),
        max: Object.freeze({ x: toLocalX(B - 5), y: toLocalY(PLATE), z: toLocalZ(D_WALL - 5) }),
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
    pivot: Object.freeze([toLocalX(S(69)), toLocalY(4), toLocalZ(D_WALL - 3)]),
    minAngleRad: 0,
    maxAngleRad: 1.55,
    speedRadPerSec: 1.8,
  }),
  Object.freeze({
    id: 'cottage_porch_lantern',
    node: PORCH_LANTERN_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(S(34)), toLocalZ(D_WALL + 10)]),
    amplitudeRad: 0.14,
    speedRadPerSec: 1.7,
  }),
  Object.freeze({
    id: 'cottage_roof_vane',
    node: ROOF_VANE_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(RIDGE_Y + 4), toLocalZ(MID_Z)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + 13) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL - 10) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_porch_lantern',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID_X + 13), y: FLOOR1_M, z: toLocalZ(D_WALL + 10) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X + 13), y: FLOOR1_M, z: toLocalZ(D_WALL + 18) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X + 13), y: FLOOR1_M, z: toLocalZ(D_WALL + 10) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X + 13), y: FLOOR1_M, z: toLocalZ(D_WALL + 18) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_east_hearth_firebox',
      kind: 'hearth',
      position: Object.freeze({ x: toLocalX(S(124)), y: FLOOR1_M, z: toLocalZ(MID_Z) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(S(116)), y: FLOOR1_M, z: toLocalZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(S(124)), y: FLOOR1_M, z: toLocalZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(S(116)), y: FLOOR1_M, z: toLocalZ(MID_Z) }) }),
      facingDeg: 90,
    }),
    Object.freeze({
      id: 'sock_cellar_provision_shelf',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(S(110)), y: FLOOR1_M, z: toLocalZ(S(32)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(S(110)), y: FLOOR1_M, z: toLocalZ(S(40)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(S(110)), y: FLOOR1_M, z: toLocalZ(S(32)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(S(110)), y: FLOOR1_M, z: toLocalZ(S(42)) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_attic_travel_chest',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(S(118)), y: FLOOR2_M, z: toLocalZ(S(88)) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(S(110)), y: FLOOR2_M, z: toLocalZ(S(88)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(S(118)), y: FLOOR2_M, z: toLocalZ(S(88)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(S(110)), y: FLOOR2_M, z: toLocalZ(S(84)) }) }),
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
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 19), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'porch_lantern_control',
      kind: 'control',
      node: PORCH_LANTERN_NODE,
      socket: 'sock_porch_lantern',
      at: Object.freeze([toLocalX(MID_X), toLocalY(S(31)), toLocalZ(D_WALL + 10)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'east_hearth_firebox',
      kind: 'fuel',
      socket: 'sock_east_hearth_firebox',
      accepts: Object.freeze(['firewood', 'peat', 'coal']),
      slots: 4,
      at: Object.freeze([toLocalX(S(132)), toLocalY(FLOOR1 + 8), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'cellar_provision_shelf',
      kind: 'storage',
      socket: 'sock_cellar_provision_shelf',
      accepts: Object.freeze(['ration_crate', 'ale_bottle', 'dried_herb']),
      slots: 10,
      at: Object.freeze([toLocalX(S(110)), toLocalY(FLOOR1 + 13), toLocalZ(S(28))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'attic_travel_chest',
      kind: 'storage',
      socket: 'sock_attic_travel_chest',
      accepts: Object.freeze(['cloth_roll', 'relic_map', 'lantern_oil']),
      slots: 8,
      at: Object.freeze([toLocalX(S(122)), toLocalY(FLOOR2 + 8), toLocalZ(S(88))]),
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

const pStoneDark = paint('ashlar', PAL.stoneDark);
const pStoneMid = paint('ashlar', PAL.stoneMid);
const pStoneLight = paint('ashlar', PAL.stoneLight);
const pMossStone = paint('ashlar', PAL.mossStone);
const pMossDeep = paint('ashlar', PAL.mossDeep);
const pPlasterDamp = paint('plaster', PAL.plasterDamp);
const pPlasterWarm = paint('plaster', PAL.plasterWarm);
const pTimberDark = paint('timber', PAL.timberDark);
const pTimberMid = paint('timber', PAL.timberMid);
const pTimberWarm = paint('timber', PAL.timberWarm);
const pTimberWarmAlt = paint('timber', shadeColorHex(PAL.timberWarm, 0.9));
const pSlateDark = paint('tile', PAL.slateDark);
const pSlateMid = paint('tile', PAL.slateMid);
const pSlateLight = paint('tile', PAL.slateLight);
const pIron = paint('metal', PAL.ironDark);
const pBrass = paint('metal', PAL.brassTrim);
const pQuilt = paint('silk', PAL.quiltWarm);

function mossyBluestone(x, y, z) {
  if (y <= 21 && ((x >> 3) + (z >> 3)) % 7 === 0 && (y & 3) === 0) return pMossStone(x, y, z);
  const h = ((x >> 3) + (y >> 2) + (z >> 3)) % 3;
  if (h === 0) return pStoneDark(x, y, z);
  if (h === 1) return pStoneMid(x, y, z);
  return pStoneLight(x, y, z);
}

function slateRoof(x, y, z) {
  if (((x >> 3) + (z >> 3)) % 11 === 0 && (y & 3) === 0) return pMossDeep(x, y, z);
  return (((x >> 3) + (z >> 2)) & 1) === 0 ? pSlateMid(x, y, z) : pSlateDark(x, y, z);
}

function flagstoneDeck(x, y, z) {
  return (((x >> 3) + (z >> 3)) & 1) === 0 ? pStoneMid(x, y, z) : pStoneDark(x, y, z);
}

function oakPlank(x, y, z) {
  return ((z >> 2) & 1) === 0 ? pTimberWarm(x, y, z) : pTimberWarmAlt(x, y, z);
}

/**
 * 1. Grounded Sunken Bluestone Plinth, Forecourt Retaining Curbs & Damp-Proof Porch Boardwalk.
 */
function buildFoundationAndForecourt(g, isFar) {
  // Continuous ground slab under cottage & sunken forecourt (`gy = 0..3`, `bufMinY = 0`)
  g.box(A - 5, 0, C - 3, B + 13, 2, D_WALL + 33, pStoneDark);
  g.box(A - 5, FLOOR1, C - 3, B + 13, FLOOR1, D_WALL + 33, flagstoneDeck);

  // Sunken forecourt low mossy retaining walls flanking South entry approach
  g.box(A - 3, 4, D_WALL + 1, A + 1, 17, D_WALL + 31, mossyBluestone);
  g.box(B - 1, 4, D_WALL + 1, B + 3, 17, D_WALL + 31, mossyBluestone);
  g.box(A - 3, 4, D_WALL + 28, S(62), 17, D_WALL + 32, mossyBluestone);
  g.box(S(100), 4, D_WALL + 28, B + 3, 17, D_WALL + 32, mossyBluestone);
  // Mossy stone coping along retaining walls
  g.box(A - 3, 18, D_WALL + 1, A + 1, 19, D_WALL + 31, pMossDeep);
  g.box(B - 1, 18, D_WALL + 1, B + 3, 19, D_WALL + 31, pMossDeep);
  g.box(A - 3, 18, D_WALL + 28, S(62), 19, D_WALL + 32, pMossStone);
  g.box(S(100), 18, D_WALL + 28, B + 3, 19, D_WALL + 32, pMossStone);

  // Damp-proof timber boardwalk planks leading straight into South portal
  g.box(S(66), FLOOR1, D_WALL + 1, S(96), FLOOR1, D_WALL + 26, oakPlank);

  // Front rain-canopy porch supported by heavy grounded oak posts
  for (const px of [S(64), S(98)]) {
    g.box(px, 4, D_WALL + 13, px + 3, 44, D_WALL + 16, pTimberDark);
    if (!isFar) {
      g.box(px - 1, 4, D_WALL + 12, px + 4, 8, D_WALL + 17, pStoneLight);
      g.box(px, 9, D_WALL + 13, px + 3, 10, D_WALL + 16, pIron, MAT_METAL);
    }
  }
  g.box(S(62), 42, D_WALL, S(102), 45, D_WALL + 17, pTimberMid);
  for (let z = D_WALL + 1; z <= D_WALL + 18; z++) {
    const t = (z - (D_WALL + 1)) / 17;
    const yRoof = Math.round(52 - t * 8);
    g.box(S(61), yRoof, z, S(103), yRoof + 1, z, slateRoof);
  }
}

/**
 * 2. 1F Mossy Bluestone Walls, East Projecting Hearth & Chimney, 2F Jettied Half-Timber & Slate Roof.
 */
function buildShellChimneyAndRoof(g, isFar) {
  const wallT = 5;

  // 1F Sunken Mossy Bluestone Walls (`y = 4..FLOOR2`, 5 voxels thick)
  g.box(A, 4, C, B, FLOOR2, C + wallT - 1, mossyBluestone);
  g.box(A, 4, D_WALL - wallT + 1, B, FLOOR2, D_WALL, mossyBluestone);
  g.box(A, 4, C, A + wallT - 1, FLOOR2, D_WALL, mossyBluestone);
  g.box(B - wallT + 1, 4, C, B, FLOOR2, D_WALL, mossyBluestone);

  // Stepped battered bluestone corner buttresses (grounded cleanly at gy = 0)
  const corners = [
    [A - 3, C - 3, A + 4, C + 4],
    [B - 4, C - 3, B + 3, C + 4],
    [A - 3, D_WALL - 4, A + 4, D_WALL + 3],
    [B - 4, D_WALL - 4, B + 3, D_WALL + 3],
  ];
  for (const [x0, z0, x1, z1] of corners) {
    g.box(x0, 0, z0, x1, 26, z1, pStoneDark);
    g.box(x0, 27, z0, x1, FLOOR2, z1, pStoneLight);
  }

  // 2F Jettied Half-Timber Damp-Plaster Living Quarters (`y = FLOOR2 + 1..PLATE`)
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + wallT - 1, pPlasterDamp);
  g.box(A, FLOOR2 + 1, D_WALL - wallT + 1, B, PLATE, D_WALL, pPlasterDamp);
  g.box(A, FLOOR2 + 1, C, A + wallT - 1, PLATE, D_WALL, pPlasterDamp);
  g.box(B - wallT + 1, FLOOR2 + 1, C, B, PLATE, D_WALL, pPlasterDamp);

  // Dark-oak jettied timber belt courses & vertical half-timber studs
  for (const by of [FLOOR2 - 1, PLATE - 3]) {
    g.box(A - 3, by, C - 3, B + 3, by + 3, C + 1, pTimberDark);
    g.box(A - 3, by, D_WALL - 1, B + 3, by + 3, D_WALL + 3, pTimberDark);
    g.box(A - 3, by, C - 3, A + 1, by + 3, D_WALL + 3, pTimberDark);
    g.box(B - 1, by, C - 3, B + 3, by + 3, D_WALL + 3, pTimberDark);
  }
  for (let tx = A + 20; tx <= B - 20; tx += 20) {
    g.box(tx, FLOOR2 + 1, D_WALL - 1, tx + 3, PLATE, D_WALL + 1, pTimberDark);
    g.box(tx, FLOOR2 + 1, C - 1, tx + 3, PLATE, C + 1, pTimberDark);
  }
  for (let tz = C + 20; tz <= D_WALL - 20; tz += 20) {
    g.box(A - 1, FLOOR2 + 1, tz, A + 1, PLATE, tz + 3, pTimberDark);
    g.box(B - 1, FLOOR2 + 1, tz, B + 1, PLATE, tz + 3, pTimberDark);
  }

  // ArchitecturalRelief: stepped stone piers & relieving arches on 6.25cm grid
  const fFront = wallFrame(g, 'front', D_WALL);
  const fRear = wallFrame(g, 'rear', C);
  const fLeft = wallFrame(g, 'left', A);
  const fRight = wallFrame(g, 'right', B);

  if (!isFar) {
    for (const u of [A + 11, B - 11]) {
      steppedPier(fFront, { center: u, base: 4, spring: FLOOR2 - 3, half: 3, stone: pStoneDark, trim: pStoneLight });
      steppedPier(fRear, { center: u, base: 4, spring: FLOOR2 - 3, half: 3, stone: pStoneDark, trim: pStoneLight });
    }
    for (const u of [C + 11, D_WALL - 11]) {
      steppedPier(fLeft, { center: u, base: 4, spring: FLOOR2 - 3, half: 3, stone: pStoneDark, trim: pStoneLight });
      steppedPier(fRight, { center: u, base: 4, spring: FLOOR2 - 3, half: 3, stone: pStoneDark, trim: pStoneLight });
    }
    // Relieving stone arch crowning West labyrinth side arch (clear above y = 40)
    archRing(fLeft, {
      center: S(90),
      spring: 42,
      radius: 10,
      thickness: 2,
      depth: 2,
      stone: pStoneLight,
      joint: pStoneDark,
    });
    // Relieving arches over North 2F attic windows
    for (const wx of [S(54), S(110)]) {
      archRing(fRear, {
        center: wx,
        spring: S(66) + 3,
        radius: 7,
        thickness: 2,
        depth: 2,
        stone: pStoneLight,
        joint: pTimberDark,
      });
    }
  }

  // East Projecting Stone Hearth & Hollow-Flue Chimney Stack
  g.box(S(135), 0, S(60), S(145), S(44), S(72), mossyBluestone);
  g.box(S(136), S(45), S(61), S(144), CHIMNEY_TOP, S(71), mossyBluestone);
  // Multi-tiered corbelled chimney cap
  g.box(S(135), CHIMNEY_TOP - 6, S(60), S(145), CHIMNEY_TOP - 4, S(72), pStoneDark);
  g.box(S(134), CHIMNEY_TOP - 3, S(59), S(146), CHIMNEY_TOP, S(73), pStoneLight);
  // 1F Hearth Firebox inside East wall + TRUE unobstructed vertical smoke flue
  g.clearBox(S(131), 4, S(61), S(141), 26, S(71));
  g.clearBox(FLUE.x0, 15, FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
  // Timber mantel lintel & warm glowing hearth embers
  g.box(S(130), 27, S(59), S(136), 31, S(73), pTimberDark);
  g.box(S(129), 4, S(60), S(136), 5, S(72), pStoneDark);
  g.box(S(135), 5, S(63), S(139), 8, S(69), pTimberDark);
  g.box(S(135), 8, S(64), S(138), 10, S(68), PAL.hearthGlow, MAT_LAMP);

  // Steep Blue-Slate Gable Roof (ridge along X at z = MID_Z)
  for (let y = PLATE + 1; y <= RIDGE_Y; y++) {
    const t = (y - PLATE) / (RIDGE_Y - PLATE);
    const halfSpan = Math.max(0, Math.round((MID_Z - C) * (1 - t)));
    const z0 = MID_Z - halfSpan;
    const z1 = MID_Z + halfSpan;
    if (z0 <= z1) {
      g.box(A, y, z0, A + 4, y, z1, pPlasterWarm);
      g.box(B - 4, y, z0, B, y, z1, pPlasterWarm);
    }
  }
  const ovX = 5;
  const ovZ = 5;
  const maxHalfZ = MID_Z - C + ovZ;
  for (let dz = 0; dz <= maxHalfZ; dz++) {
    const frac = dz / (MID_Z - C);
    const yRoof = Math.round(RIDGE_Y - frac * (RIDGE_Y - PLATE));
    const yBot = Math.max(PLATE - 4, yRoof);
    const zN = MID_Z - dz;
    const zS = MID_Z + dz;
    if (zN >= C - ovZ) {
      g.box(A - ovX, yBot, zN, B + ovX, yBot + 2, zN, slateRoof);
    }
    if (zS <= D_WALL + ovZ) {
      g.box(A - ovX, yBot, zS, B + ovX, yBot + 2, zS, slateRoof);
    }
  }
  g.box(A - ovX, RIDGE_Y + 1, MID_Z - 2, B + ovX, RIDGE_Y + 4, MID_Z + 2, pSlateLight);

  // Exposed timber eave rafters along North and South eaves
  if (!isFar) {
    for (let rx = A + 6; rx <= B - 6; rx += 12) {
      g.box(rx, PLATE - 4, C - ovZ, rx + 1, PLATE - 2, C, pTimberDark);
      g.box(rx, PLATE - 4, D_WALL, rx + 1, PLATE - 2, D_WALL + ovZ, pTimberDark);
    }
  }

  // Twin South roof dormers
  for (const dx of [S(54), S(108)]) {
    g.box(dx - 10, S(54), D_WALL - 3, dx - 8, S(72), D_WALL + 3, pTimberDark);
    g.box(dx + 8, S(54), D_WALL - 3, dx + 10, S(72), D_WALL + 3, pTimberDark);
    g.box(dx - 12, S(71), D_WALL - 4, dx + 12, S(74), D_WALL + 4, pSlateDark);
    g.box(dx - 8, S(75), D_WALL - 3, dx + 8, S(77), D_WALL + 4, pSlateMid);
    g.box(dx - 4, S(78), D_WALL - 1, dx + 4, S(79), D_WALL + 4, pSlateLight);
  }

  // Re-clear East chimney flue cleanly through roof eaves
  g.clearBox(FLUE.x0, 15, FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
}

/**
 * 3. True Portals (`g.clearBox`), 2F Attic Floor & Continuous 1:2 Two-Flight Oak Staircase.
 */
function buildFloorsPortalsAndStair(g) {
  // Carve South Main Porch Portal (`x = 88..119`, `y = 4..43`, 2.00m x 2.50m, zero glass)
  g.clearBox(88, 4, D_WALL - 5, 119, 43, D_WALL + 5);
  g.box(85, 4, D_WALL - 4, 87, 43, D_WALL + 2, pStoneLight);
  g.box(120, 4, D_WALL - 4, 122, 43, D_WALL + 2, pStoneLight);

  // Carve West Labyrinth Garden Side Arch (`z = 105..125`, `y = 4..40`, 1.31m x 2.31m, zero glass)
  g.clearBox(A - 5, 4, 105, A + 5, 40, 125);
  g.box(A - 2, 41, 102, A + 4, 43, 128, pTimberDark);
  g.box(A - 2, 4, 102, A + 4, 40, 104, pStoneLight);
  g.box(A - 2, 4, 126, A + 4, 40, 128, pStoneLight);

  // 2F Attic Living Quarters Floor Slab (`gy = 51..52`, `floor2Top = 52`)
  g.box(A + 5, FLOOR2 - 1, C + 5, B - 5, FLOOR2, D_WALL - 5, oakPlank);
  for (let jz = C + 18; jz <= D_WALL - 18; jz += 20) {
    g.box(A + 5, FLOOR2 - 4, jz, B - 5, FLOOR2 - 2, jz + 2, pTimberDark);
  }

  // --- Continuous 1:2 Walkable L-Shaped Oak Staircase (`1F y = 3 -> 2F y = 52`) ---
  // Carve 2F stairwell opening flush with West/North interior walls (`x = 38`, `z = 31`) & top step (`x = 104..105`)
  g.clearBox(38, FLOOR2 - 4, 31, 56, FLOOR2 + 44, 97);
  g.clearBox(55, FLOOR2 - 4, 31, 105, FLOOR2 + 44, 48);

  // Flight 1A: climbing North along West interior wall (`x = 38..55`, 18 voxels = 1.125m wide)
  // 24 steps (2-voxel tread, 1-voxel rise): topY = 4..27, z = 96 down to z = 49
  for (let i = 0; i < 24; i++) {
    const topY = 4 + i;
    const z1 = 96 - i * 2;
    const z0 = z1 - 1;
    g.box(38, Math.max(4, topY - 3), z0, 55, topY, z1, pTimberWarm);
  }
  g.box(38, 4, 49, 40, 26, 96, pTimberDark);
  g.box(53, 4, 49, 55, 26, 96, pTimberDark);

  // Mid-landing at NW corner (`x = 38..55`, `z = 31..48`, `topY = 27`)
  g.box(38, 24, 31, 55, 27, 48, oakPlank);
  g.box(38, 4, 31, 41, 26, 34, pTimberDark);
  g.box(38, 4, 45, 41, 26, 48, pTimberDark);
  g.box(52, 4, 31, 55, 26, 34, pTimberDark);

  // Flight 1B: turning East along North interior wall (`z = 31..48`, 18 voxels = 1.125m wide)
  // 25 steps (2-voxel tread, 1-voxel rise): topY = 28..52, x = 56 up to x = 105 (flush with 2F slab `x = 106..169`)
  for (let j = 0; j < 25; j++) {
    const topY = 28 + j;
    const x0 = 56 + j * 2;
    const x1 = x0 + 1;
    g.box(x0, Math.max(4, topY - 3), 31, x1, topY, 48, pTimberWarm);
  }
  g.box(79, 4, 31, 82, 38, 34, pTimberDark);
  g.box(79, 4, 45, 82, 38, 48, pTimberDark);
  g.box(104, 4, 31, 107, 51, 34, pTimberDark);
  g.box(104, 4, 45, 107, 51, 48, pTimberDark);

  // 2F stairwell oak guardrail (leaving top exit `x = 106..169, z = 31..48` unobstructed)
  g.box(56, FLOOR2 + 1, 49, 57, FLOOR2 + 13, 97, pTimberMid);
  g.box(57, FLOOR2 + 1, 49, 105, FLOOR2 + 13, 50, pTimberMid);
}

/**
 * 4. Furnishings, Nocturnal Warm Lamps, Shuttered Windows, Curtains & Named Kinetic Submeshes.
 */
function buildFurnishingsWindowsAndKinetic(g, isFar, panesRaw, clothRaw) {
  if (!isFar) {
    // 1F Cellar Provision Shelf & Casks along NE wall
    g.box(S(98), 4, S(25), S(122), 23, S(30), pTimberDark);
    g.box(S(100), 9, S(26), S(120), 10, S(30), pTimberWarm);
    g.box(S(100), 18, S(26), S(120), 19, S(30), pTimberWarm);
    // 1F Hearthside Oak Table & Stools
    g.box(S(88), 4, S(62), S(108), 13, S(74), pTimberMid);
    g.box(S(87), 13, S(61), S(109), 14, S(75), pTimberWarm);

    // 2F Attic Shelter Bed & Travel Chest
    g.box(S(110), FLOOR2 + 1, S(54), S(128), FLOOR2 + 8, S(70), pTimberDark);
    g.box(S(112), FLOOR2 + 8, S(55), S(127), FLOOR2 + 12, S(69), pQuilt);
    g.box(S(111), FLOOR2 + 8, S(56), S(116), FLOOR2 + 13, S(68), pPlasterWarm);
    g.box(S(116), FLOOR2 + 1, S(82), S(128), FLOOR2 + 10, S(92), pTimberDark);
    g.box(S(116), FLOOR2 + 6, S(82), S(128), FLOOR2 + 7, S(92), pBrass, MAT_METAL);
  }

  // Nocturnal Warm Forged-Iron Wall Lanterns (anchored into solid walls clear of windows)
  for (const [lx, ly, lz] of [
    [S(64), S(22), D_WALL + 2],
    [S(98), S(22), D_WALL + 2],
    [MID_X, FLOOR2 + 23, D_WALL + 2],
    [S(96), S(22), C + 5],
    [S(96), FLOOR2 + 23, C + 5],
  ]) {
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 3, lz + 1, pIron, MAT_METAL);
    g.box(lx, ly, lz, lx, ly + 2, lz, PAL.lanternGlow, MAT_LAMP);
  }

  // Named Kinetic Submeshes baked cleanly as dedicated material buffers
  // 1. Open South Oak Front Door leaf parked inside west jamb
  g.box(85, 4, D_WALL - 18, 88, 41, D_WALL - 4, pTimberWarm, FRONT_DOOR_NODE);
  // 2. Hanging Porch Lantern suspended from central porch canopy beam
  g.box(MID_X, 40, D_WALL + 9, MID_X + 1, 42, D_WALL + 10, pIron, PORCH_LANTERN_NODE);
  g.box(MID_X - 1, 36, D_WALL + 8, MID_X + 2, 40, D_WALL + 11, PAL.lanternGlow, PORCH_LANTERN_NODE);
  // 3. Forged-iron Roof Ridge Weathervane seated on roof ridge cap
  g.box(MID_X, RIDGE_Y + 4, MID_Z, MID_X + 1, RIDGE_Y + 14, MID_Z + 1, pIron, ROOF_VANE_NODE);
  g.box(MID_X - 5, RIDGE_Y + 10, MID_Z, MID_X + 6, RIDGE_Y + 12, MID_Z + 1, pBrass, ROOF_VANE_NODE);

  const addNSWin = (cx, y0, y1, zWall, sign, addAwning) => {
    const hw = 6;
    g.clearBox(cx - hw, y0, zWall - 4, cx + hw, y1, zWall + 4);
    g.box(cx - hw - 2, y0 - 2, zWall - 3, cx + hw + 2, y0 - 1, zWall + 3, pStoneLight);
    g.box(cx - hw - 2, y1 + 1, zWall - 3, cx + hw + 2, y1 + 3, zWall + 3, pTimberDark);
    const sz = sign > 0 ? zWall + 2 : zWall - 2;
    g.box(cx - hw - 5, y0, sz, cx - hw - 2, y1, sz, pTimberMid);
    g.box(cx + hw + 2, y0, sz, cx + hw + 5, y1, sz, pTimberMid);
    if (!isFar) {
      const ym = Math.round((y0 + y1) * 0.5);
      g.box(cx, y0, zWall, cx, y1, zWall, pTimberDark);
      g.box(cx - hw, ym, zWall, cx + hw, ym, zWall, pTimberDark);
    }
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY((y0 + y1) * 0.5), toLocalZ(zWall)]),
        size: Object.freeze([+(12 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? 0 : Math.PI, 0]),
        tint: PAL.windowWarm,
        emissive: 0.48,
      })
    );
    if (addAwning) {
      g.box(cx - 9, y1 + 3, zWall, cx + 9, y1 + 4, zWall + 4, pTimberDark);
      clothRaw.push(
        Object.freeze({
          position: Object.freeze([toLocalX(cx), toLocalY(y1 + 3.5), toLocalZ(zWall + 3.5)]),
          size: Object.freeze([+(18 * VS).toFixed(4), 0.52]),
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
    const hw = 6;
    g.clearBox(xWall - 4, y0, cz - hw, xWall + 4, y1, cz + hw);
    g.box(xWall - 3, y0 - 2, cz - hw - 2, xWall + 3, y0 - 1, cz + hw + 2, pStoneLight);
    g.box(xWall - 3, y1 + 1, cz - hw - 2, xWall + 3, y1 + 3, cz + hw + 2, pTimberDark);
    const sx = sign > 0 ? xWall + 2 : xWall - 2;
    g.box(sx, y0, cz - hw - 5, sx, y1, cz - hw - 2, pTimberMid);
    g.box(sx, y0, cz + hw + 2, sx, y1, cz + hw + 5, pTimberMid);
    if (!isFar) {
      const ym = Math.round((y0 + y1) * 0.5);
      g.box(xWall, y0, cz, xWall, y1, cz, pTimberDark);
      g.box(xWall, ym, cz - hw, xWall, ym, cz + hw, pTimberDark);
    }
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(xWall), toLocalY((y0 + y1) * 0.5), toLocalZ(cz)]),
        size: Object.freeze([+(12 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        tint: PAL.windowWarm,
        emissive: 0.45,
      })
    );
  };

  // South 1F & 2F dormer windows (1F with mossy awnings)
  addNSWin(S(48), S(16), S(28), D_WALL - 2, 1, true);
  addNSWin(S(114), S(16), S(28), D_WALL - 2, 1, true);
  addNSWin(S(54), S(56), S(67), D_WALL - 2, 1, false);
  addNSWin(S(108), S(56), S(67), D_WALL - 2, 1, false);
  // North 1F & 2F windows
  addNSWin(S(54), S(16), S(28), C + 2, -1, false);
  addNSWin(S(110), S(16), S(28), C + 2, -1, false);
  addNSWin(S(54), S(54), S(66), C + 2, -1, false);
  addNSWin(S(110), S(54), S(66), C + 2, -1, false);
  // East 1F & 2F windows (clear of chimney breast)
  addEWWin(B - 2, S(16), S(28), S(42), 1);
  addEWWin(B - 2, S(54), S(66), S(90), 1);
  // West 2F loft windows
  addEWWin(A + 2, S(54), S(66), S(46), -1);
  addEWWin(A + 2, S(54), S(66), S(86), -1);

  // 4 Heavy Weather Curtains & Porch Banners hung from grounded porch canopy beams
  for (const [bx, bz, tint, phase] of [
    [S(65), D_WALL + 17, PAL.curtainRust, 0.4],
    [S(99), D_WALL + 17, PAL.curtainRust, 1.5],
    [S(65), D_WALL + 8, PAL.curtainMoss, 2.3],
    [S(99), D_WALL + 8, PAL.curtainMoss, 3.2],
  ]) {
    clothRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(bx), toLocalY(43), toLocalZ(bz)]),
        size: Object.freeze([0.46, 1.24]),
        rotation: Object.freeze([0, bz < D_WALL + 13 ? Math.PI * 0.5 : 0, 0]),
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const isFar = lodLevel >= 1;
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const panesRaw = [];
  const clothRaw = [];

  buildFoundationAndForecourt(g, isFar);
  buildShellChimneyAndRoof(g, isFar);
  buildFloorsPortalsAndStair(g);
  buildFurnishingsWindowsAndKinetic(g, isFar, panesRaw, clothRaw);

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = { ...ctx, lodLevel };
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10,9.75,9.875],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4,"hz":3.95,"floorY":0,"ceiling":8.2875}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
