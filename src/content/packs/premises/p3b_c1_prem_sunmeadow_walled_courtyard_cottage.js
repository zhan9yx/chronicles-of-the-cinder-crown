/**
 * @file src/content/packs/premises/p3b_c1_prem_sunmeadow_walled_courtyard_cottage.js
 * Phase 3 Wave P3B20 Seat 3 Dedicated Architecture Module:
 * `c1_prem_sunmeadow_walled_courtyard_cottage` (Sunmeadow Walled Courtyard Cottage / 晴草围墙庭院农舍)
 *
 * Sunmeadow Walled Courtyard Cottage Architecture:
 *  1. Preserves the warm cream-white plaster & dark-oak half-timber two-story cottage over
 *     a blue-grey stone dado plinth, low cobbled courtyard perimeter wall with dressed-stone
 *     piers and vine-draped flower-trellis gate, sunlit meadow courtyard with raised vegetable
 *     and flower beds, terracotta clay tile pitched gable roof with front dormer, and hollow-flue
 *     west stone hearth chimney.
 *  2. Fixes `levels_disconnected`: carves unobstructed courtyard front gate, south porch main
 *     portal, and north rear garden door via `g.clearBox` (zero glass in passage), and builds a
 *     continuous 1:2 walkable two-flight L-shaped solid oak staircase with flush stairwell top
 *     edge linking 1F Hearth Parlor (`+0.16m`) to 2F Sunlit Loft Bedroom (`+3.28m`) with
 *     >= 2.0m headroom throughout.
 *  3. Nocturnal warm courtyard gate pier lanterns, porch sconces, hearth glow (`emissive_lamp`),
 *     12 shuttered warm-lit `glassPanes`, 4 courtyard & porch `clothParts` (strict `pin: 'top'`),
 *     3 named submesh `kineticParts`, `storageProfile` (`kind` + exact `slots` sum = 16), and
 *     full top-level static exports passing `readAtomicSpec(entry)` without invoking `build()`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_prem_sunmeadow_walled_courtyard_cottage';

const VS = 0.08;
const W = 152;
const H = 124;
const D = 156;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;
const toLocalX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toLocalY = (gy) => +(gy * VS).toFixed(4);
const toLocalZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

// Main Cottage Footprint (x = 20..132, z = 16..92) + Front Walled Courtyard (x = 14..138, z = 92..144)
const A = 20;
const B = 132;
const C = 16;
const HOUSE_D = 92;
const COURT_A = 14;
const COURT_B = 138;
const COURT_D = 144;
const MID_X = 76;
const MID_Z = 54;

const FLOOR1 = 2; // +0.16m ground hearth parlor & courtyard path
const FLOOR2 = 41; // +3.28m 2F sunlit loft bedroom
const PLATE = 80; // +6.40m terracotta roof eaves plate
const RIDGE_Y = 108; // +8.64m pitched gable roof ridge
const CHIMNEY_TOP = 120; // +9.60m west stone chimney crown

// West hearth hollow vertical smoke flue
const FLUE = Object.freeze({ x0: 16, x1: 19, z0: 50, z1: 54, topY: CHIMNEY_TOP + 2 });

const FLOOR1_M = toLocalY(FLOOR1);
const FLOOR2_M = toLocalY(FLOOR2);

const FRONT_DOOR_NODE = 'cottage_oak_front_door';
const GARDEN_GATE_NODE = 'cottage_courtyard_gate';
const ROOF_VANE_NODE = 'cottage_rooster_vane';

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: COURT_D,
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
  id: 'west_cottage_hearth',
  roomId: 'ground_hearth_parlor_1f',
  positionMeters: Object.freeze([toLocalX(20), toLocalY(6), toLocalZ(52)]),
  flueExitMeters: Object.freeze([toLocalX(17.5), toLocalY(FLUE.topY), toLocalZ(52)]),
  throughFlue: true,
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([HEARTH_FACILITY]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '晴草围墙庭院农舍',
  nameEn: 'Sunmeadow Walled Courtyard Cottage',
  lore: '坐落于晴草坡畔的暖白灰泥半木围院农舍，低矮鹅卵石院墙配爬藤花架院门与晴朗菜圃花坛，陶瓦坡顶设采光老虎窗与西墙贯通烟囱，室内橡木双跑阶连通一层壁炉起居厅与二层静居阁楼卧房。',
  category: 'building',
  domain: 'premises',
  premisesCategory: 'walled_courtyard_cottage',
  polityId: 'kingdom_morningstar',
  archetype: 'LeasablePremisesArchetypeBase',
  baseClass: 'LeasablePremisesArchetypeBase',
  buildingRole: 'sunmeadow_walled_courtyard_cottage',
  massingTopology: 'courtyard_cloister',
  defaultConditionGrade: 'cozy_homestead',
  stories: 2,
  voxelSizeMeters: VS,
  grade: 0,
  primaryWidthM: +((COURT_B - COURT_A) * VS).toFixed(4),
  primaryDepthM: +((COURT_D - C) * VS).toFixed(4),
  primaryWallHeightM: +(PLATE * VS).toFixed(4),
  doorClearWidthM: +(23 * VS).toFixed(4),
  doorClearHeightM: +(31 * VS).toFixed(4),
  facilities: FACILITIES,
  tags: Object.freeze([
    'premises',
    'courtyard_cottage',
    'sunmeadow',
    'half_timber',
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
    width: +(23 * VS).toFixed(4),
    height: +(31 * VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: HOUSE_D,
    widthCells: 23,
    heightCells: 31,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'courtyard_trellis_gate',
      wall: 'south',
      cellX: MID_X,
      cellY: FLOOR1,
      cellZ: COURT_D,
      widthCells: 23,
      heightCells: 27,
      clearWidthM: +(23 * VS).toFixed(4),
      clearHeightM: +(27 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'main_cottage_porch_door',
      wall: 'south',
      cellX: MID_X,
      cellY: FLOOR1,
      cellZ: HOUSE_D,
      widthCells: 23,
      heightCells: 31,
      clearWidthM: +(23 * VS).toFixed(4),
      clearHeightM: +(31 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'rear_garden_door',
      wall: 'north',
      cellX: 49,
      cellY: FLOOR1,
      cellZ: C,
      widthCells: 19,
      heightCells: 29,
      clearWidthM: +(19 * VS).toFixed(4),
      clearHeightM: +(29 * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - 8) * VS).toFixed(4),
    +((HOUSE_D - C - 8) * VS).toFixed(4),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'east_l_oak_cottage_stair_1f_to_2f',
      fromRoom: 'ground_hearth_parlor_1f',
      toRoom: 'second_sunlit_loft_2f',
      clearWidthM: +(14 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  hearth: HEARTH_FACILITY,
  smokeFlue: Object.freeze({
    id: 'west_cottage_hearth_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toLocalX(17.5), y: toLocalY(6), z: toLocalZ(52) }),
    outlet: Object.freeze({ x: toLocalX(17.5), y: toLocalY(FLUE.topY), z: toLocalZ(52) }),
  }),
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'front_sunmeadow_courtyard',
      name: '晴草围墙菜圃与花木前院',
      floor: 1,
      floorY: FLOOR1_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(COURT_A + 4), y: FLOOR1_M, z: toLocalZ(HOUSE_D + 2) }),
        max: Object.freeze({ x: toLocalX(COURT_B - 4), y: FLOOR2_M, z: toLocalZ(COURT_D - 4) }),
      }),
    }),
    Object.freeze({
      id: 'ground_hearth_parlor_1f',
      name: '一层壁炉起居厅与餐厨间',
      floor: 1,
      floorY: FLOOR1_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: FLOOR1_M, z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: FLOOR2_M, z: toLocalZ(HOUSE_D - 4) }),
      }),
    }),
    Object.freeze({
      id: 'second_sunlit_loft_2f',
      name: '二层老虎窗采光阁楼卧房',
      floor: 2,
      floorY: FLOOR2_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: FLOOR2_M, z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: toLocalY(PLATE), z: toLocalZ(HOUSE_D - 4) }),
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
    pivot: Object.freeze([toLocalX(65), toLocalY(3), toLocalZ(HOUSE_D - 2)]),
    minAngleRad: 0,
    maxAngleRad: 1.55,
    speedRadPerSec: 1.8,
  }),
  Object.freeze({
    id: 'cottage_courtyard_gate',
    node: GARDEN_GATE_NODE,
    kind: 'hinged_door',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(65), toLocalY(3), toLocalZ(COURT_D - 2)]),
    minAngleRad: 0,
    maxAngleRad: 1.5,
    speedRadPerSec: 1.6,
  }),
  Object.freeze({
    id: 'cottage_rooster_vane',
    node: ROOF_VANE_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(RIDGE_Y + 3), toLocalZ(MID_Z)]),
    speedRadPerSec: 0.42,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'sunmeadow_walled_courtyard_cottage',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({
    kind: 'cottage_larder_and_chest',
    slots: 16,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_main_cottage_portal',
      kind: 'portal',
      position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(HOUSE_D) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(HOUSE_D + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(HOUSE_D) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(HOUSE_D - 8) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_courtyard_gate',
      kind: 'portal',
      position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(COURT_D) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(COURT_D + 8) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(COURT_D) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(COURT_D - 8) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_hearth_table',
      kind: 'station',
      position: Object.freeze({ x: toLocalX(62), y: FLOOR1_M, z: toLocalZ(56) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(72), y: FLOOR1_M, z: toLocalZ(60) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(62), y: FLOOR1_M, z: toLocalZ(56) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(74), y: FLOOR1_M, z: toLocalZ(64) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_pantry_storage',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(32), y: FLOOR1_M, z: toLocalZ(30) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(40), y: FLOOR1_M, z: toLocalZ(34) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(32), y: FLOOR1_M, z: toLocalZ(30) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(42), y: FLOOR1_M, z: toLocalZ(38) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_loft_chest',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(44), y: FLOOR2_M, z: toLocalZ(54) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(54), y: FLOOR2_M, z: toLocalZ(54) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(44), y: FLOOR2_M, z: toLocalZ(54) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(56), y: FLOOR2_M, z: toLocalZ(58) }) }),
      facingDeg: 270,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'main_cottage_portal',
      kind: 'door',
      node: FRONT_DOOR_NODE,
      socket: 'sock_main_cottage_portal',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 15), toLocalZ(HOUSE_D)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'courtyard_gate_leaf',
      kind: 'door',
      node: GARDEN_GATE_NODE,
      socket: 'sock_courtyard_gate',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 12), toLocalZ(COURT_D)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'hearth_cooking_table',
      kind: 'station',
      domain: 'homestead_cooking',
      socket: 'sock_hearth_table',
      at: Object.freeze([toLocalX(60), toLocalY(FLOOR1 + 10), toLocalZ(56)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'pantry_cupboard_storage',
      kind: 'storage',
      socket: 'sock_pantry_storage',
      accepts: Object.freeze(['herb_bundle', 'honey_jar', 'dried_fruit', 'bread_loaf']),
      slots: 8,
      at: Object.freeze([toLocalX(28), toLocalY(FLOOR1 + 10), toLocalZ(28)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'loft_linen_chest_storage',
      kind: 'storage',
      socket: 'sock_loft_chest',
      accepts: Object.freeze(['wool_blanket', 'linen_tunic', 'garden_seed', 'book_volume']),
      slots: 8,
      at: Object.freeze([toLocalX(38), toLocalY(FLOOR2 + 6), toLocalZ(54)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

// Sunmeadow Warm Plaster, Half-Timber, Low Cobble Wall, Garden Meadow & Terracotta Tile Palette
const PAL = Object.freeze({
  plinthStone: 0x5d646b,
  cobbleA: 0x7a8086,
  cobbleB: 0x676d73,
  quoinCream: 0xbcb5a6,
  plasterWarm: 0xf0e8d5,
  plasterShade: 0xdfd5be,
  timberDark: 0x4b3322,
  timberMid: 0x6e4d33,
  plankOak: 0x8f6946,
  terraMain: 0xb85638,
  terraAlt: 0xa2482d,
  terraRidge: 0x873822,
  shutterSage: 0x567a63,
  meadowGrassA: 0x6a9449,
  meadowGrassB: 0x5d853e,
  gardenSoil: 0x5e432c,
  foliageDark: 0x3b6331,
  foliageLeaf: 0x4f7d3d,
  bloomGold: 0xe8b848,
  bloomRose: 0xd46b6b,
  linenCloth: 0xebe3d0,
  canopySage: 0x65876e,
  ironDark: 0x2e3338,
  bronzeWarm: 0xc99c47,
  windowWarm: 0xffd584,
  lanternWarm: 0xffe49c,
  hearthEmber: 0xff6e26,
});

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

function cobbleMasonry(x, y, z) {
  const h = ((x >> 3) + (y >> 2) + (z >> 3)) % 3;
  if (h === 0) return PAL.cobbleA;
  if (h === 1) return PAL.cobbleB;
  return PAL.quoinCream;
}

function meadowLawn(x, _y, z) {
  return (((x >> 3) + (z >> 3)) & 1) === 0 ? PAL.meadowGrassA : PAL.meadowGrassB;
}

function terracottaTile(x, _y, z) {
  return (((x >> 3) + (z >> 2)) & 1) === 0 ? PAL.terraMain : PAL.terraAlt;
}

function oakPlank(_x, _y, z) {
  return ((z >> 2) & 1) === 0 ? PAL.plankOak : shadeColorHex(PAL.plankOak, 0.92);
}

/**
 * 1. Continuous Grounded Meadow Courtyard, Cobble Path, Low Perimeter Wall, Trellis Gate & Garden Beds.
 */
function buildCourtyardAndFoundation(g) {
  // Ground base slab covering full cottage + front walled courtyard (`gy = 0..2`, `bufMinY = 0`)
  g.box(COURT_A - 2, 0, C - 2, COURT_B + 2, 1, COURT_D + 4, PAL.plinthStone);
  g.box(COURT_A - 2, 2, C - 2, COURT_B + 2, 2, COURT_D + 4, meadowLawn);
  // Cottage interior oak & flagstone floor base
  g.box(A - 1, 2, C - 1, B + 1, 2, HOUSE_D + 1, oakPlank);
  // Central cobble garden path from courtyard gate directly to cottage south porch (`x = 62..90`)
  g.box(62, 2, HOUSE_D + 1, 90, 2, COURT_D + 4, cobbleMasonry);

  // Low Cobble Perimeter Courtyard Wall (`y = 3..16`, coping at `y = 17`)
  // South courtyard wall (`z = COURT_D - 2..COURT_D`)
  g.box(COURT_A, 3, COURT_D - 2, COURT_B, 16, COURT_D, cobbleMasonry);
  g.box(COURT_A - 1, 17, COURT_D - 3, COURT_B + 1, 17, COURT_D + 1, PAL.quoinCream);
  // West courtyard wall (`x = COURT_A..COURT_A + 2`, `z = HOUSE_D - 2..COURT_D`)
  g.box(COURT_A, 3, HOUSE_D - 2, COURT_A + 2, 16, COURT_D, cobbleMasonry);
  g.box(COURT_A - 1, 17, HOUSE_D - 2, COURT_A + 3, 17, COURT_D + 1, PAL.quoinCream);
  // East courtyard wall (`x = COURT_B - 2..COURT_B`, `z = HOUSE_D - 2..COURT_D`)
  g.box(COURT_B - 2, 3, HOUSE_D - 2, COURT_B, 16, COURT_D, cobbleMasonry);
  g.box(COURT_B - 3, 17, HOUSE_D - 2, COURT_B + 1, 17, COURT_D + 1, PAL.quoinCream);
  // Connect low courtyard side walls cleanly back into cottage front corners
  g.box(COURT_A, 3, HOUSE_D - 3, A, 16, HOUSE_D, cobbleMasonry);
  g.box(B, 3, HOUSE_D - 3, COURT_B, 16, HOUSE_D, cobbleMasonry);

  // Carve unobstructed South Courtyard Gate (`x = 65..87`, `y = 3..29`, zero glass)
  g.clearBox(65, 3, COURT_D - 4, 87, 29, COURT_D + 4);
  // Dressed-stone gate piers (`x = 59..64` and `x = 88..93`, `y = 3..22`) + Timber Vine-Trellis Arch (`y = 23..32`)
  g.box(59, 3, COURT_D - 3, 64, 21, COURT_D + 1, cobbleMasonry);
  g.box(58, 22, COURT_D - 4, 65, 23, COURT_D + 2, PAL.quoinCream);
  g.box(88, 3, COURT_D - 3, 93, 21, COURT_D + 1, cobbleMasonry);
  g.box(87, 22, COURT_D - 4, 94, 23, COURT_D + 2, PAL.quoinCream);
  // Timber trellis posts & overhead flowering vine pergola spanning gate piers
  g.box(60, 24, COURT_D - 2, 62, 31, COURT_D, PAL.timberDark);
  g.box(90, 24, COURT_D - 2, 92, 31, COURT_D, PAL.timberDark);
  g.box(58, 30, COURT_D - 3, 94, 32, COURT_D + 1, PAL.timberMid);
  g.box(61, 33, COURT_D - 2, 91, 34, COURT_D, PAL.foliageLeaf);
  for (let fx = 64; fx <= 88; fx += 6) {
    g.box(fx, 34, COURT_D - 1, fx + 1, 35, COURT_D, fx % 12 === 0 ? PAL.bloomGold : PAL.bloomRose);
  }

  // Nocturnal Courtyard Gate Pier Lanterns (mounted directly on stone pier caps `y = 24..28`)
  for (const lx of [63, 89]) {
    g.box(lx, 24, COURT_D + 1, lx + 1, 25, COURT_D + 2, PAL.ironDark, MAT_METAL);
    g.box(lx, 26, COURT_D + 1, lx + 1, 27, COURT_D + 2, PAL.lanternWarm, MAT_LAMP);
    g.box(lx, 28, COURT_D + 1, lx + 1, 28, COURT_D + 2, PAL.bronzeWarm, MAT_METAL);
  }

  // Sunny Courtyard Raised Vegetable Patch (West) & Flowerbed (East), grounded on `y = 2`
  g.box(22, 3, 108, 52, 6, 134, PAL.timberMid);
  g.box(24, 3, 110, 50, 6, 132, PAL.gardenSoil);
  for (let vz = 113; vz <= 129; vz += 6) {
    g.box(26, 7, vz, 48, 8, vz + 2, PAL.foliageDark);
    g.box(28, 9, vz + 1, 46, 9, vz + 1, PAL.foliageLeaf);
  }
  g.box(100, 3, 108, 130, 6, 134, PAL.quoinCream);
  g.box(102, 3, 110, 128, 6, 132, PAL.gardenSoil);
  g.box(104, 7, 112, 126, 9, 130, PAL.foliageLeaf);
  for (let fx = 106; fx <= 124; fx += 6) {
    for (let fz = 114; fz <= 128; fz += 6) {
      g.box(fx, 10, fz, fx + 1, 10, fz + 1, ((fx + fz) & 4) === 0 ? PAL.bloomRose : PAL.bloomGold);
    }
  }
}

/**
 * 2. Warm Cream-White Plaster & Half-Timber Two-Story Cottage Shell, West Chimney & Terracotta Dormer Roof.
 */
function buildCottageShellAndRoof(g) {
  // Lower stone dado plinth (`y = 3..14`, 4 voxels thick)
  g.box(A, 3, C, B, 14, C + 3, cobbleMasonry);
  g.box(A, 3, HOUSE_D - 3, B, 14, HOUSE_D, cobbleMasonry);
  g.box(A, 3, C, A + 3, 14, HOUSE_D, cobbleMasonry);
  g.box(B - 3, 3, C, B, 14, HOUSE_D, cobbleMasonry);

  // Warm cream-white plaster upper walls (`y = 15..PLATE`)
  g.box(A, 15, C, B, PLATE, C + 3, PAL.plasterWarm);
  g.box(A, 15, HOUSE_D - 3, B, PLATE, HOUSE_D, PAL.plasterWarm);
  g.box(A, 15, C, A + 3, PLATE, HOUSE_D, PAL.plasterWarm);
  g.box(B - 3, 15, C, B, PLATE, HOUSE_D, PAL.plasterWarm);

  // Dark-oak half-timber belt courses & corner/bay posts
  for (const by of [14, FLOOR2 - 1, PLATE - 2]) {
    g.box(A - 1, by, C - 1, B + 1, by + 2, C + 1, PAL.timberDark);
    g.box(A - 1, by, HOUSE_D - 1, B + 1, by + 2, HOUSE_D + 1, PAL.timberDark);
    g.box(A - 1, by, C - 1, A + 1, by + 2, HOUSE_D + 1, PAL.timberDark);
    g.box(B - 1, by, C - 1, B + 1, by + 2, HOUSE_D + 1, PAL.timberDark);
  }
  for (let tx = A; tx <= B; tx += 16) {
    const x1 = Math.min(B, tx + 2);
    g.box(tx, 15, C - 1, x1, PLATE, C + 1, PAL.timberDark);
    g.box(tx, 15, HOUSE_D - 1, x1, PLATE, HOUSE_D + 1, PAL.timberDark);
  }
  for (let tz = C; tz <= HOUSE_D; tz += 18) {
    const z1 = Math.min(HOUSE_D, tz + 2);
    g.box(A - 1, 15, tz, A + 1, PLATE, z1, PAL.timberDark);
    g.box(B - 1, 15, tz, B + 1, PLATE, z1, PAL.timberDark);
  }

  // Vine-Draped South Oak Entrance Porch (`x = 58..94`, `z = HOUSE_D + 1..HOUSE_D + 12`)
  g.box(58, 3, HOUSE_D + 9, 61, 34, HOUSE_D + 12, PAL.timberDark);
  g.box(91, 3, HOUSE_D + 9, 94, 34, HOUSE_D + 12, PAL.timberDark);
  g.box(57, 34, HOUSE_D, 95, 36, HOUSE_D + 13, PAL.timberMid);
  for (let dz = 0; dz <= 12; dz++) {
    const py = 40 - Math.floor(dz * 0.45);
    g.box(56, py, HOUSE_D + dz, 96, py + 1, HOUSE_D + dz, terracottaTile);
  }
  g.box(58, 34, HOUSE_D + 11, 94, 35, HOUSE_D + 13, PAL.foliageLeaf);

  // West Projecting Stone Hearth & Hollow-Flue Chimney (`x = 14..24`, `z = 44..60`)
  g.box(14, 0, 44, 24, 44, 60, cobbleMasonry);
  g.box(15, 45, 46, 23, CHIMNEY_TOP, 58, cobbleMasonry);
  g.box(14, CHIMNEY_TOP - 2, 45, 24, CHIMNEY_TOP, 59, PAL.quoinCream);
  g.clearBox(17, 3, 47, 25, 19, 57);
  g.clearBox(FLUE.x0, 12, FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
  g.box(21, 20, 45, 26, 23, 59, PAL.timberDark);
  // Hearth logs grounded on `y = 2` (`y = 3..6`) + glowing embers (`y = 6..8`)
  g.box(18, 3, 49, 22, 6, 55, PAL.timberDark);
  g.box(19, 6, 50, 21, 8, 54, PAL.hearthEmber, MAT_LAMP);

  // Steep Terracotta Clay Tile Pitched Gable Roof (ridge along X at z = MID_Z = 54)
  for (let y = PLATE + 1; y <= RIDGE_Y; y++) {
    const t = (y - PLATE) / (RIDGE_Y - PLATE);
    const halfSpan = Math.max(0, Math.round((MID_Z - C) * (1 - t)));
    const z0 = MID_Z - halfSpan;
    const z1 = MID_Z + halfSpan;
    if (z0 <= z1) {
      g.box(A, y, z0, A + 3, y, z1, PAL.plasterShade);
      g.box(B - 3, y, z0, B, y, z1, PAL.plasterShade);
    }
  }
  const ov = 3;
  const maxHalfZ = MID_Z - C + ov;
  for (let dz = 0; dz <= maxHalfZ; dz++) {
    const frac = dz / (MID_Z - C);
    const yRoof = Math.round(RIDGE_Y - frac * (RIDGE_Y - PLATE));
    const yBot = Math.max(PLATE - 3, yRoof);
    const zN = MID_Z - dz;
    const zS = MID_Z + dz;
    if (zN >= C - ov) g.box(A - ov, yBot, zN, B + ov, yBot + 2, zN, terracottaTile);
    if (zS <= HOUSE_D + ov) g.box(A - ov, yBot, zS, B + ov, yBot + 2, zS, terracottaTile);
  }
  g.box(A - ov, RIDGE_Y + 1, MID_Z - 1, B + ov, RIDGE_Y + 3, MID_Z + 1, PAL.terraRidge);

  // South Sunlit Gable Dormer (`x = 64..88`, `z = 74..92`, `y = PLATE..PLATE + 20`)
  g.box(64, PLATE - 2, 74, 88, PLATE + 14, 90, PAL.plasterWarm);
  for (let dy = 0; dy <= 10; dy++) {
    const hw = Math.max(0, 12 - dy);
    g.box(MID_X - hw - 1, PLATE + 14 + dy, 72, MID_X + hw + 1, PLATE + 15 + dy, 92, terracottaTile);
  }
  g.box(MID_X - 1, PLATE + 24, 72, MID_X + 1, PLATE + 25, 92, PAL.terraRidge);

  // Re-clear West chimney flue cleanly through roof eaves
  g.clearBox(FLUE.x0, 12, FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
}

/**
 * 3. True Portals (`g.clearBox`), 2F Loft Floor & Continuous 1:2 Two-Flight Oak Staircase.
 */
function buildFloorsPortalsAndStair(g) {
  // Carve South Main Cottage Entrance Portal (`x = 65..87`, `y = 3..33`, 1.84m x 2.48m, zero glass)
  g.clearBox(65, 3, HOUSE_D - 4, 87, 33, HOUSE_D + 4);
  g.box(63, 34, HOUSE_D - 3, 89, 36, HOUSE_D + 2, PAL.timberDark);
  g.box(63, 3, HOUSE_D - 3, 64, 33, HOUSE_D + 2, PAL.quoinCream);
  g.box(88, 3, HOUSE_D - 3, 89, 33, HOUSE_D + 2, PAL.quoinCream);

  // Carve North Rear Garden Door (`x = 40..58`, `y = 3..31`, 1.52m x 2.32m, zero glass)
  g.clearBox(40, 3, C - 4, 58, 31, C + 4);
  g.box(38, 32, C - 1, 60, 34, C + 3, PAL.timberDark);
  g.box(38, 3, C - 1, 39, 31, C + 3, PAL.quoinCream);
  g.box(59, 3, C - 1, 60, 31, C + 3, PAL.quoinCream);

  // 2F Sunlit Loft Floor Slab (`gy = 40..41`, `floor2Top = 41`)
  g.box(A + 4, FLOOR2 - 1, C + 4, B - 4, FLOOR2, HOUSE_D - 4, oakPlank);

  // --- Continuous 1:2 Walkable L-Shaped Oak Staircase (`1F y = 2 -> 2F y = 41`) ---
  // Carve 2F stairwell opening flush with East/North walls (`x = 128`, `z = 20`) & top step (`x = 75..76`)
  g.clearBox(114, FLOOR2 - 3, 20, 128, FLOOR2 + 34, 73);
  g.clearBox(77, FLOOR2 - 3, 20, 115, FLOOR2 + 34, 34);

  // Flight 1A: climbing North along East interior wall (`x = 115..128`, 14 voxels = 1.12m wide)
  // 19 steps (2-voxel tread, 1-voxel rise): topY = 3..21, z = 72 down to z = 35
  for (let i = 0; i < 19; i++) {
    const topY = 3 + i;
    const z1 = 72 - i * 2;
    const z0 = z1 - 1;
    g.box(115, Math.max(3, topY - 2), z0, 128, topY, z1, PAL.plankOak);
  }
  g.box(115, 3, 35, 116, 20, 72, PAL.timberDark);
  g.box(127, 3, 35, 128, 20, 72, PAL.timberDark);

  // Mid-landing at NE corner (`x = 115..128`, `z = 20..34`, `topY = 21`)
  g.box(115, 19, 20, 128, 21, 34, oakPlank);
  g.box(115, 3, 20, 117, 20, 22, PAL.timberDark);
  g.box(115, 3, 32, 117, 20, 34, PAL.timberDark);
  g.box(126, 3, 20, 128, 20, 22, PAL.timberDark);

  // Flight 1B: turning West along North interior wall (`z = 20..34`, 15 voxels = 1.20m wide)
  // 20 steps (2-voxel tread, 1-voxel rise): topY = 22..41, x = 114 down to x = 75 (flush with 2F slab `x = 24..76`)
  for (let j = 0; j < 20; j++) {
    const topY = 22 + j;
    const x1 = 114 - j * 2;
    const x0 = x1 - 1;
    g.box(x0, Math.max(3, topY - 2), 20, x1, topY, 34, PAL.plankOak);
  }
  g.box(94, 3, 20, 96, 30, 22, PAL.timberDark);
  g.box(94, 3, 32, 96, 30, 34, PAL.timberDark);
  g.box(75, 3, 20, 77, 40, 22, PAL.timberDark);
  g.box(75, 3, 32, 77, 40, 34, PAL.timberDark);

  // 2F stairwell oak guardrail (leaving top exit `x = 24..76, z = 20..34` unobstructed)
  g.box(113, FLOOR2 + 1, 35, 114, FLOOR2 + 10, 73, PAL.timberMid);
  g.box(77, FLOOR2 + 1, 35, 113, FLOOR2 + 10, 36, PAL.timberMid);
}

/**
 * 4. Homestead Furnishings, Shuttered Flowerbox Windows, Nocturnal Lanterns & Kinetic Submeshes.
 */
function buildFurnishingsWindowsAndKinetics(g, panesRaw, clothRaw) {
  // 1F Homestead Hearth Cooking Table (`x = 52..68`, `z = 48..62`) & Benches
  g.box(52, 3, 50, 68, 12, 62, PAL.timberMid);
  g.box(51, 12, 49, 69, 13, 63, PAL.plankOak);
  // 1F Pantry Cupboard (`x = 24..32`, `z = 22..36`)
  g.box(24, 3, 22, 32, 22, 36, PAL.timberDark);
  g.box(25, 10, 24, 33, 11, 34, PAL.plankOak);

  // 2F Sunlit Loft Timber Bed (`x = 28..50`, `z = 64..82`) & Linen Chest (`x = 32..44`, `z = 48..58`)
  g.box(28, FLOOR2 + 1, 64, 50, FLOOR2 + 8, 82, PAL.timberMid);
  g.box(30, FLOOR2 + 8, 66, 48, FLOOR2 + 10, 80, PAL.linenCloth);
  g.box(32, FLOOR2 + 1, 48, 44, FLOOR2 + 8, 58, PAL.plankOak);

  // Nocturnal Porch & 2F Interior Wall Lanterns (anchored directly against solid walls)
  for (const [lx, ly, lz] of [
    [60, 22, HOUSE_D + 1],
    [92, 22, HOUSE_D + 1],
    [52, FLOOR2 + 18, HOUSE_D - 4],
  ]) {
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 2, lz + 1, PAL.ironDark, MAT_METAL);
    g.box(lx, ly, lz, lx, ly + 1, lz, PAL.lanternWarm, MAT_LAMP);
  }

  // Named Kinetic Submeshes baked cleanly as dedicated material buffers
  // 1. Open South Oak Front Door leaf parked inside west jamb
  g.box(63, 3, HOUSE_D - 14, 65, 32, HOUSE_D - 3, PAL.plankOak, FRONT_DOOR_NODE);
  // 2. Open Courtyard Timber Gate leaf parked inside west gate pier
  g.box(63, 3, COURT_D - 14, 65, 22, COURT_D - 3, PAL.timberMid, GARDEN_GATE_NODE);
  // 3. Bronze Rooster Weathervane atop terracotta roof ridge
  g.box(MID_X, RIDGE_Y + 3, MID_Z, MID_X + 1, RIDGE_Y + 11, MID_Z + 1, PAL.bronzeWarm, ROOF_VANE_NODE);
  g.box(MID_X - 4, RIDGE_Y + 8, MID_Z, MID_X + 5, RIDGE_Y + 9, MID_Z + 1, PAL.bronzeWarm, ROOF_VANE_NODE);

  const addNSWin = (cx, y0, y1, zWall, sign, flowerTint = 0) => {
    g.clearBox(cx - 5, y0, zWall - 3, cx + 5, y1, zWall + 3);
    g.box(cx - 6, y0 - 1, zWall - 2, cx + 6, y0 - 1, zWall + 2, PAL.quoinCream);
    g.box(cx - 6, y1 + 1, zWall - 2, cx + 6, y1 + 2, zWall + 2, PAL.timberDark);
    const sz = sign > 0 ? zWall + 1 : zWall - 1;
    g.box(cx - 8, y0, sz, cx - 6, y1, sz, PAL.shutterSage);
    g.box(cx + 6, y0, sz, cx + 8, y1, sz, PAL.shutterSage);
    if (flowerTint) {
      const fz0 = sign > 0 ? zWall : zWall - 3;
      const fz1 = sign > 0 ? zWall + 3 : zWall;
      g.box(cx - 5, y0 - 4, fz0, cx + 5, y0 - 2, fz1, PAL.timberMid);
      g.box(cx - 4, y0 - 1, fz0, cx + 4, y0, fz1, PAL.foliageLeaf);
      g.box(cx - 2, y0, sz, cx + 2, y0, sz, flowerTint);
    }
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY((y0 + y1) * 0.5), toLocalZ(zWall)]),
        size: Object.freeze([+(10 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? 0 : Math.PI, 0]),
        tint: PAL.windowWarm,
        emissive: 0.52,
      })
    );
  };

  const addEWWin = (xWall, y0, y1, cz, sign) => {
    g.clearBox(xWall - 3, y0, cz - 5, xWall + 3, y1, cz + 5);
    g.box(xWall - 2, y0 - 1, cz - 6, xWall + 2, y0 - 1, cz + 6, PAL.quoinCream);
    g.box(xWall - 2, y1 + 1, cz - 6, xWall + 2, y1 + 2, cz + 6, PAL.timberDark);
    const sx = sign > 0 ? xWall + 1 : xWall - 1;
    g.box(sx, y0, cz - 8, sx, y1, cz - 6, PAL.shutterSage);
    g.box(sx, y0, cz + 6, sx, y1, cz + 8, PAL.shutterSage);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(xWall), toLocalY((y0 + y1) * 0.5), toLocalZ(cz)]),
        size: Object.freeze([+(10 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        tint: PAL.windowWarm,
        emissive: 0.46,
      })
    );
  };

  // South 1F & 2F Shuttered Flowerbox Windows
  addNSWin(42, 16, 28, HOUSE_D - 1, 1, PAL.bloomRose);
  addNSWin(110, 16, 28, HOUSE_D - 1, 1, PAL.bloomGold);
  addNSWin(42, 54, 66, HOUSE_D - 1, 1, PAL.bloomGold);
  addNSWin(110, 54, 66, HOUSE_D - 1, 1, PAL.bloomRose);
  // South Dormer Window
  addNSWin(MID_X, PLATE + 2, PLATE + 12, HOUSE_D - 2, 1, 0);

  // North 1F & 2F Windows (clear of rear door x = 40..58)
  addNSWin(96, 16, 28, C + 1, -1, 0);
  addNSWin(49, 54, 66, C + 1, -1, 0);
  addNSWin(96, 54, 66, C + 1, -1, 0);

  // East & West Windows (clear of West chimney z = 44..60)
  addEWWin(B - 1, 16, 28, 54, 1);
  addEWWin(B - 1, 54, 66, 54, 1);
  addEWWin(A + 1, 54, 66, 30, -1);
  addEWWin(A + 1, 54, 66, 76, -1);

  // 4 Cloth Parts: Two Porch Sunshade Valances + Two Courtyard Gate Garden Pennants (strict `pin: 'top'`)
  for (const [cx, tint, phase] of [[68, PAL.canopySage, 0.5], [84, PAL.linenCloth, 1.3]]) {
    clothRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY(34.5), toLocalZ(HOUSE_D + 12.2)]),
        size: Object.freeze([1.12, 0.46]),
        rotation: Object.freeze([-0.24, 0, 0]),
        pin: 'top',
        tint,
        amplitude: 0.07,
        frequency: 1.7,
        phase,
      })
    );
  }
  for (const [gx, tint, phase] of [[61, PAL.linenCloth, 2.1], [91, PAL.canopySage, 2.9]]) {
    clothRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(gx), toLocalY(30), toLocalZ(COURT_D + 1.4)]),
        size: Object.freeze([0.38, 0.96]),
        rotation: Object.freeze([0, 0, 0]),
        pin: 'top',
        tint,
        amplitude: 0.09,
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
  const targets = new Set([FRONT_DOOR_NODE, GARDEN_GATE_NODE, ROOF_VANE_NODE]);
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

  buildCourtyardAndFoundation(g);
  buildCottageShellAndRoof(g);
  buildFloorsPortalsAndStair(g);
  buildFurnishingsWindowsAndKinetics(g, panesRaw, clothRaw);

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
