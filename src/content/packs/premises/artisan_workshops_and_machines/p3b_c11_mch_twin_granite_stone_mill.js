/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/p3b_c11_mch_twin_granite_stone_mill.js
 * Phase 3 Wave P3B17 -> Unified Variant B Precision Upgrade (0.0625m / 1/16m):
 * `c11_mch_twin_granite_stone_mill` (Twin-Millstone Water-Race Granite Millhouse / 双联花岗岩石磨坊)
 *
 * Artisan Granite-and-Timber Watermill & Twin Millstone Workshop:
 *  1. Preserves the heavy granite ashlar lower walls with stepped corner buttresses,
 *     `ArchitecturalRelief` (`wallFrame`, `archRing`, `steppedPier`) portal voussoirs and
 *     pilasters, jettied lime-plaster and dark-oak half-timber 2F granary loft with under-eave
 *     shadow courses and rafter tails, steep blue-slate gable roof with terracotta ridge
 *     cresting, projecting South gable grain-hoist boom over a timber loading canopy, West
 *     dry-carved granite millrace flume paired with 3D `waterLayout` v2 (`pools` and `flows`,
 *     zero static water voxels), spoked oak overshot waterwheel, twin grooved granite
 *     millstones, wooden bevel gear drive shaft, and overhead grain hoppers.
 *  2. Preserves unobstructed South main portal and East loading side door via `g.clearBox`
 *     (zero glass in passage), and continuous 1:2 walkable two-flight L-shaped solid oak
 *     staircase linking 1F Millstone Hall (`+0.1875m`) to 2F Grain Hopper Loft (`+3.25m`).
 *  3. Full `paint()` surface craft across granite, plaster, timber, slate, metal, grain and
 *     flour sacks; nocturnal warm millhouse lanterns (`emissive_lamp`), 12 shuttered
 *     `glassPanes`, 4 guild banners (`clothParts`, strict `pin: 'top'`), 3 named submesh
 *     `kineticParts`, `storageProfile` (`slots` = 24), and top-level static exports.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c11_mch_twin_granite_stone_mill';

const VS = 0.0625; // 1/16m (62.5mm) Unified Variant B micro-voxel craft
const W = 216; // 13.50m
const H = 154; // 9.625m
const D = 176; // 11.00m

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;
const toLocalX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toLocalY = (gy) => +(gy * VS).toFixed(4);
const toLocalZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

// Main millhouse footprint (x = 56..200, z = 23..146) + West granite millrace (x = 15..55)
const A = 56;
const B = 200;
const C = 23;
const D_WALL = 146;
const MID_X = 128;
const MID_Z = 84;

const FLOOR1 = 3; // +0.1875m flagstone millstone hall
const FLOOR2 = 52; // +3.25m upper grain hopper & flour loft
const PLATE = 102; // +6.375m slate roof eaves plate
const RIDGE_Y = 141; // +8.8125m gable roof ridge

const FLOOR1_M = toLocalY(FLOOR1);
const FLOOR2_M = toLocalY(FLOOR2);

const WATERWHEEL_NODE = 'mill_oak_waterwheel';
const RUNNER_STONE_NODE = 'mill_granite_runner_stones';
const CROWN_GEAR_NODE = 'mill_overhead_crown_gear';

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

// 3D waterLayout v2 for West dry-carved granite millrace flume (ZERO static water voxels)


export const spec = Object.freeze({
  id: entryId,
  name: '双联花岗岩石磨坊',
  nameEn: 'Twin-Millstone Water-Race Granite Millhouse',
  lore: '铜砧工匠风格花岗岩底座与半木二层谷仓水力磨坊，西侧干砌花岗岩引水槽配大口径橡木水车驱动室内双联花岗岩大磨盘与木齿传动轴架，双跑橡木阶连通一层磨盘工坊与二层进料漏斗谷仓。',
  category: 'building',
  domain: 'premises',
  premisesCategory: 'smithy_workshop',
  polityId: 'commonwealth_copperanvil',
  baseClass: 'ArtisanWorkshopArchitectureBase',
  buildingRole: 'twin_granite_stone_mill',
  massingTopology: 'two_story_granite_watermill',
  defaultConditionGrade: 'working_artisan',
  stories: 2,
  voxelSizeMeters: VS,
  grade: 0,
  primaryWidthM: +((B - A) * VS).toFixed(4),
  primaryDepthM: +((D_WALL - C) * VS).toFixed(4),
  primaryWallHeightM: +(PLATE * VS).toFixed(4),
  doorClearWidthM: +(32 * VS).toFixed(4),
  doorClearHeightM: +(40 * VS).toFixed(4),
  tags: Object.freeze([
    'artisan_workshop',
    'stone_mill',
    'waterwheel',
    'granite',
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
      id: 'south_millhouse_portal',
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
      id: 'east_flour_loading_door',
      wall: 'east',
      cellX: B,
      cellY: FLOOR1,
      cellZ: 105,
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
      id: 'east_l_oak_mill_stair_1f_to_2f',
      fromRoom: 'twin_granite_millstone_hall_1f',
      toRoom: 'grain_hopper_hoist_loft_2f',
      clearWidthM: +(18 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'twin_granite_millstone_hall_1f',
      name: '一层双联花岗岩磨盘工坊',
      floor: 1,
      floorY: FLOOR1_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 5), y: FLOOR1_M, z: toLocalZ(C + 5) }),
        max: Object.freeze({ x: toLocalX(B - 5), y: FLOOR2_M, z: toLocalZ(D_WALL - 5) }),
      }),
    }),
    Object.freeze({
      id: 'grain_hopper_hoist_loft_2f',
      name: '二层进料漏斗与吊装谷仓',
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
    id: 'mill_oak_waterwheel',
    node: WATERWHEEL_NODE,
    kind: 'spin',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(41), toLocalY(31), toLocalZ(MID_Z)]),
    speedRadPerSec: 0.75,
  }),
  Object.freeze({
    id: 'mill_granite_runner_stones',
    node: RUNNER_STONE_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(92), toLocalY(18), toLocalZ(MID_Z)]),
    speedRadPerSec: 1.4,
  }),
  Object.freeze({
    id: 'mill_overhead_crown_gear',
    node: CROWN_GEAR_NODE,
    kind: 'spin',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(79), toLocalY(33), toLocalZ(MID_Z)]),
    speedRadPerSec: 1.1,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'twin_granite_stone_mill',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({
    kind: 'grain_and_flour_bin',
    slots: 24,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_mill_portal',
      kind: 'portal',
      position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL - 10) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_millstone_station',
      kind: 'station',
      position: Object.freeze({ x: toLocalX(108), y: FLOOR1_M, z: toLocalZ(MID_Z) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(118), y: FLOOR1_M, z: toLocalZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(108), y: FLOOR1_M, z: toLocalZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(120), y: FLOOR1_M, z: toLocalZ(MID_Z + 8) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_waterwheel_clutch',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(72), y: FLOOR1_M, z: toLocalZ(MID_Z + 15) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(79), y: FLOOR1_M, z: toLocalZ(MID_Z + 23) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(72), y: FLOOR1_M, z: toLocalZ(MID_Z + 15) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(82), y: FLOOR1_M, z: toLocalZ(MID_Z + 23) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_milled_flour_storage',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(151), y: FLOOR1_M, z: toLocalZ(118) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(141), y: FLOOR1_M, z: toLocalZ(118) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(151), y: FLOOR1_M, z: toLocalZ(118) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(141), y: FLOOR1_M, z: toLocalZ(123) }) }),
      facingDeg: 90,
    }),
    Object.freeze({
      id: 'sock_granary_hopper_storage',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(92), y: FLOOR2_M, z: toLocalZ(MID_Z) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(108), y: FLOOR2_M, z: toLocalZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(92), y: FLOOR2_M, z: toLocalZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(110), y: FLOOR2_M, z: toLocalZ(MID_Z + 8) }) }),
      facingDeg: 270,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'main_mill_portal',
      kind: 'door',
      socket: 'sock_south_mill_portal',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 19), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'twin_millstone_station',
      kind: 'station',
      domain: 'milling',
      node: RUNNER_STONE_NODE,
      socket: 'sock_millstone_station',
      at: Object.freeze([toLocalX(97), toLocalY(FLOOR1 + 15), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'waterwheel_drive_control',
      kind: 'control',
      node: WATERWHEEL_NODE,
      socket: 'sock_waterwheel_clutch',
      at: Object.freeze([toLocalX(69), toLocalY(FLOOR1 + 18), toLocalZ(MID_Z + 13)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'milled_flour_storage',
      kind: 'storage',
      socket: 'sock_milled_flour_storage',
      accepts: Object.freeze(['flour_sack', 'barley_meal', 'oat_flour']),
      slots: 12,
      at: Object.freeze([toLocalX(156), toLocalY(FLOOR1 + 10), toLocalZ(118)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'granary_grain_storage',
      kind: 'storage',
      socket: 'sock_granary_hopper_storage',
      accepts: Object.freeze(['wheat_sheaf', 'grain_sack', 'barley', 'rye']),
      slots: 12,
      at: Object.freeze([toLocalX(90), toLocalY(FLOOR2 + 13), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

// Granite, Half-Timber Lime Plaster, Blue-Slate Roof, Brass Gear & Golden Wheat Palette
const PAL = Object.freeze({
  graniteDark: 0x565a60,
  graniteMid: 0x737880,
  graniteLight: 0x8f949b,
  graniteTrim: 0xa4a9b0,
  flumeBed: 0x45494f,
  limePlaster: 0xe5dcc9,
  plasterShade: 0xcfc4ae,
  oakDark: 0x49311e,
  oakBeam: 0x634329,
  oakHoney: 0x875f3b,
  oakLight: 0xa87c52,
  slateBlue: 0x4a5968,
  slateDark: 0x394552,
  shutterBlue: 0x4c6275,
  terracottaRidge: 0x9c563a,
  castIron: 0x34383d,
  steelShaft: 0x6e7680,
  brassGear: 0xc29842,
  wheatGrain: 0xd4a948,
  flourCream: 0xf1ece0,
  bannerRust: 0x8c3c2e,
  bannerBlue: 0x3c5873,
  lampWarm: 0xffe2a2,
  windowWarm: 0xf0c774,
});

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

function makeSurfacePalette() {
  return {
    graniteDark: paint('ashlar', PAL.graniteDark),
    graniteDamp: paint('ashlar', 0x44484d),
    graniteMid: paint('ashlar', PAL.graniteMid),
    graniteLight: paint('ashlar', PAL.graniteLight),
    graniteTrim: paint('ashlar', PAL.graniteTrim),
    flumeBed: paint('ashlar', PAL.flumeBed),
    flagstone: paint('ashlar', 0x656a72),
    limePlaster: paint('plaster', PAL.limePlaster),
    plasterShade: paint('plaster', PAL.plasterShade),
    plasterShadow: paint('plaster', 0xbab09b),
    oakDark: paint('timber', PAL.oakDark),
    oakBeam: paint('timber', PAL.oakBeam),
    oakHoney: paint('timber', PAL.oakHoney),
    oakLight: paint('timber', PAL.oakLight),
    oakEnd: paint('endgrain', 0x5c3e25),
    slateBlue: paint('tile', PAL.slateBlue),
    slateDark: paint('tile', PAL.slateDark),
    shutterBlue: paint('timber', PAL.shutterBlue),
    terracottaRidge: paint('tile', PAL.terracottaRidge),
    castIron: paint('metal', PAL.castIron),
    steelShaft: paint('metal', PAL.steelShaft),
    brassGear: paint('metal', PAL.brassGear),
    wheatGrain: paint('thatch', PAL.wheatGrain),
    flourCream: paint('silk', PAL.flourCream),
    lampWarm: paint('plaster', PAL.lampWarm),
  };
}

/**
 * 1. Grounded Granite Plinth, Dry-Carved West Millrace Flume & South Loading Platform (`gy = 0..3`).
 */
function buildFoundationAndMillrace(g, S) {
  // Continuous ground plinth under millhouse + South loading platform (`bufMinY = 0`)
  g.box(A - 3, 0, C - 3, B + 5, 2, D_WALL + 13, S.graniteDark);
  g.box(A - 3, 3, C - 3, B + 5, 3, D_WALL + 13, S.flagstone);

  // West dry-carved granite millrace flume channel (`x = 15..A`, `z = 26..143`)
  g.box(15, 0, 26, A, 3, 143, S.flumeBed);
  // Thick granite millrace side walls (`x = 15..20` and `x = 47..A`, `y = 4..12`)
  g.box(15, 4, 26, 20, 12, 143, S.graniteDamp);
  g.box(47, 4, 26, A, 12, 143, S.graniteDamp);
  // Granite coping caps
  g.box(15, 12, 26, 20, 13, 143, S.graniteTrim);
  g.box(47, 12, 26, A, 13, 143, S.graniteTrim);
  // Keep millrace channel 100% open air (ZERO static water voxels)
  g.clearBox(21, 4, 27, 46, 15, 142);

  // Heavy granite waterwheel bearing pier on outer West flume wall (`x = 16..23`, `z = MID_Z - 6..MID_Z + 6`)
  g.box(16, 4, MID_Z - 6, 23, 36, MID_Z + 6, S.graniteMid);
  g.box(16, 4, MID_Z - 6, 23, 14, MID_Z + 6, S.graniteDamp);
  g.box(16, 36, MID_Z - 6, 23, 37, MID_Z + 6, S.graniteTrim);
}

/**
 * 2. Millhouse Granite 1F + Jettied Half-Timber 2F Shell, Buttresses, Slate Gable Roof & Hoist Boom.
 */
function buildMillhouseShellAndRoof(g, S) {
  // 1F Heavy Granite Ashlar Walls (`y = 4..FLOOR2`, 5 voxels thick)
  g.box(A, 4, C, B, FLOOR2, C + 4, S.graniteMid);
  g.box(A, 4, D_WALL - 4, B, FLOOR2, D_WALL, S.graniteMid);
  g.box(A, 4, C, A + 4, FLOOR2, D_WALL, S.graniteMid);
  g.box(B - 4, 4, C, B, FLOOR2, D_WALL, S.graniteMid);

  // Base-wall waterline moisture band (`y = 4..13`)
  g.box(A, 4, C, B, 13, C + 1, S.graniteDamp);
  g.box(A, 4, D_WALL - 1, B, 13, D_WALL, S.graniteDamp);
  g.box(A, 4, C, A + 1, 13, D_WALL, S.graniteDamp);
  g.box(B - 1, 4, C, B, 13, D_WALL, S.graniteDamp);

  // Stepped Granite Corner Buttresses (grounded cleanly at gy = 0)
  const corners = [
    [A - 3, C - 3, A + 4, C + 4],
    [B - 4, C - 3, B + 3, C + 4],
    [A - 3, D_WALL - 4, A + 4, D_WALL + 3],
    [B - 4, D_WALL - 4, B + 3, D_WALL + 3],
  ];
  for (const [x0, z0, x1, z1] of corners) {
    g.box(x0, 0, z0, x1, 26, z1, S.graniteDark);
    g.box(x0, 0, z0, x1, 11, z1, S.graniteDamp);
    g.box(x0, 27, z0, x1, FLOOR2, z1, S.graniteTrim);
  }

  // ArchitecturalRelief: stepped granite pilasters on South, North & East 1F walls
  const southWall = wallFrame(g, 'front', D_WALL);
  const northWall = wallFrame(g, 'rear', C);
  const eastWall = wallFrame(g, 'right', B);
  for (const cx of [70, 186]) {
    steppedPier(southWall, {
      center: cx,
      base: 4,
      spring: FLOOR2 - 2,
      half: 3,
      stone: S.graniteDark,
      trim: S.graniteTrim,
    });
    steppedPier(northWall, {
      center: cx,
      base: 4,
      spring: FLOOR2 - 2,
      half: 3,
      stone: S.graniteDark,
      trim: S.graniteTrim,
    });
  }
  steppedPier(northWall, {
    center: MID_X,
    base: 4,
    spring: FLOOR2 - 2,
    half: 3,
    stone: S.graniteDark,
    trim: S.graniteTrim,
  });
  for (const cz of [40, 132]) {
    steppedPier(eastWall, {
      center: cz,
      base: 4,
      spring: FLOOR2 - 2,
      half: 3,
      stone: S.graniteDark,
      trim: S.graniteTrim,
    });
  }

  // 2F Jettied Lime-Plaster & Dark-Oak Half-Timber Granary Walls (`y = FLOOR2 + 1..PLATE`)
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + 4, S.limePlaster);
  g.box(A, FLOOR2 + 1, D_WALL - 4, B, PLATE, D_WALL, S.limePlaster);
  g.box(A, FLOOR2 + 1, C, A + 4, PLATE, D_WALL, S.limePlaster);
  g.box(B - 4, FLOOR2 + 1, C, B, PLATE, D_WALL, S.limePlaster);

  // Under-eave plaster shadow course (`y = PLATE - 6..PLATE - 3`)
  g.box(A, PLATE - 6, C, B, PLATE - 3, C + 1, S.plasterShadow);
  g.box(A, PLATE - 6, D_WALL - 1, B, PLATE - 3, D_WALL, S.plasterShadow);
  g.box(A, PLATE - 6, C, A + 1, PLATE - 3, D_WALL, S.plasterShadow);
  g.box(B - 1, PLATE - 6, C, B, PLATE - 3, D_WALL, S.plasterShadow);

  // Dark-oak jettied timber belt courses, corbel ends & vertical half-timber studs
  for (const by of [FLOOR2 - 1, PLATE - 3]) {
    g.box(A - 3, by, C - 3, B + 3, by + 3, C + 1, S.oakDark);
    g.box(A - 3, by, D_WALL - 1, B + 3, by + 3, D_WALL + 3, S.oakDark);
    g.box(A - 3, by, C - 3, A + 1, by + 3, D_WALL + 3, S.oakDark);
    g.box(B - 1, by, C - 3, B + 3, by + 3, D_WALL + 3, S.oakDark);
  }
  // Exposed timber joist endgrain pegs under jettied 2F belt course
  for (let jx = A + 6; jx <= B - 6; jx += 12) {
    g.box(jx, FLOOR2 - 3, C - 2, jx + 2, FLOOR2 - 2, C - 1, S.oakEnd);
    g.box(jx, FLOOR2 - 3, D_WALL + 1, jx + 2, FLOOR2 - 2, D_WALL + 2, S.oakEnd);
  }
  for (let tx = A + 20; tx <= B - 20; tx += 20) {
    g.box(tx, FLOOR2 + 1, D_WALL - 1, tx + 3, PLATE, D_WALL + 1, S.oakDark);
    g.box(tx, FLOOR2 + 1, C - 1, tx + 3, PLATE, C + 1, S.oakDark);
  }
  for (let tz = C + 20; tz <= D_WALL - 20; tz += 20) {
    g.box(A - 1, FLOOR2 + 1, tz, A + 1, PLATE, tz + 3, S.oakDark);
    g.box(B - 1, FLOOR2 + 1, tz, B + 1, PLATE, tz + 3, S.oakDark);
  }

  // Steep Blue-Slate Gable Roof (ridge along Z at x = MID_X so South facade shows grand hoist gable!)
  for (let y = PLATE + 1; y <= RIDGE_Y; y++) {
    const t = (y - PLATE) / (RIDGE_Y - PLATE);
    const halfSpan = Math.max(0, Math.round((MID_X - A) * (1 - t)));
    const x0 = MID_X - halfSpan;
    const x1 = MID_X + halfSpan;
    if (x0 <= x1) {
      g.box(x0, y, C, x1, y, C + 4, S.plasterShade);
      g.box(x0, y, D_WALL - 4, x1, y, D_WALL, S.plasterShade);
    }
  }
  // Half-timber king-post and collar beam on South & North gable triangles
  g.box(MID_X - 2, PLATE + 1, D_WALL - 1, MID_X + 2, RIDGE_Y - 2, D_WALL + 1, S.oakDark);
  g.box(MID_X - 2, PLATE + 1, C - 1, MID_X + 2, RIDGE_Y - 2, C + 1, S.oakDark);
  g.box(MID_X - 26, PLATE + 18, D_WALL - 1, MID_X + 26, PLATE + 20, D_WALL + 1, S.oakDark);
  g.box(MID_X - 26, PLATE + 18, C - 1, MID_X + 26, PLATE + 20, C + 1, S.oakDark);

  const ovX = 5;
  const ovZ = 5;
  const maxHalfX = MID_X - A + ovX;
  for (let dx = 0; dx <= maxHalfX; dx++) {
    const frac = dx / (MID_X - A);
    const yRoof = Math.round(RIDGE_Y - frac * (RIDGE_Y - PLATE));
    const yBot = Math.max(PLATE - 4, yRoof);
    const xW = MID_X - dx;
    const xE = MID_X + dx;
    const roofPaint = (dx >> 2) % 2 === 0 ? S.slateBlue : S.slateDark;
    if (xW >= A - ovX) {
      g.box(xW, yBot, C - ovZ, xW, yBot + 3, D_WALL + ovZ, roofPaint);
    }
    if (xE <= B + ovX) {
      g.box(xE, yBot, C - ovZ, xE, yBot + 3, D_WALL + ovZ, roofPaint);
    }
  }
  // Exposed eave rafter tails along East and West overhangs
  for (let rz = C - ovZ + 4; rz <= D_WALL + ovZ - 4; rz += 12) {
    g.box(A - ovX, PLATE - 5, rz, A - 1, PLATE - 4, rz + 1, S.oakEnd);
    g.box(B + 1, PLATE - 5, rz, B + ovX, PLATE - 4, rz + 1, S.oakEnd);
  }
  // Terracotta ridge cresting
  g.box(MID_X - 2, RIDGE_Y + 1, C - ovZ, MID_X + 2, RIDGE_Y + 4, D_WALL + ovZ, S.terracottaRidge);

  // Projecting South Gable Grain-Hoist Boom & Pulley Frame (anchored into South gable wall)
  g.box(MID_X - 3, RIDGE_Y - 15, D_WALL - 3, MID_X + 3, RIDGE_Y - 11, D_WALL + 13, S.oakDark);
  g.box(MID_X - 2, RIDGE_Y - 20, D_WALL + 8, MID_X + 2, RIDGE_Y - 14, D_WALL + 11, S.castIron, MAT_METAL);
  // South loading canopy over main portal supported by grounded timber posts
  for (const px of [108, 148]) {
    g.box(px, 4, D_WALL + 9, px + 3, 44, D_WALL + 12, S.oakDark);
    g.box(px - 1, 4, D_WALL + 8, px + 4, 8, D_WALL + 13, S.graniteTrim);
  }
  g.box(105, 44, D_WALL, 151, 46, D_WALL + 13, S.oakBeam);
  g.box(104, 47, D_WALL, 152, 49, D_WALL + 13, S.slateDark);
}

/**
 * 3. True Portals (`g.clearBox`), 2F Granary Floor & Continuous 1:2 Two-Flight Oak Staircase.
 */
function buildFloorsPortalsAndStair(g, S) {
  // ArchitecturalRelief arch rings framing South main portal & East loading door
  const southWall = wallFrame(g, 'front', D_WALL);
  const eastWall = wallFrame(g, 'right', B);
  archRing(southWall, {
    center: MID_X,
    spring: 26,
    radius: 17,
    thickness: 3,
    depth: 2,
    stone: S.graniteTrim,
    joint: S.graniteDark,
  });
  archRing(eastWall, {
    center: 105,
    spring: 28,
    radius: 11,
    thickness: 3,
    depth: 2,
    stone: S.graniteTrim,
    joint: S.graniteDark,
  });

  // Carve South Main Mill Portal (`x = 112..144`, `y = 4..43`, 2.00m x 2.50m, zero glass)
  g.clearBox(112, 4, D_WALL - 5, 144, 43, D_WALL + 5);
  g.box(110, 4, D_WALL - 4, 111, 43, D_WALL + 2, S.graniteTrim);
  g.box(145, 4, D_WALL - 4, 146, 43, D_WALL + 2, S.graniteTrim);

  // Carve East Flour-Loading Side Door (`z = 95..115`, `y = 4..40`, 1.375m x 2.3125m, zero glass)
  g.clearBox(B - 5, 4, 95, B + 5, 40, 115);
  g.box(B - 4, 41, 92, B + 2, 43, 118, S.oakDark);
  g.box(B - 4, 4, 92, B + 2, 40, 94, S.graniteTrim);
  g.box(B - 4, 4, 116, B + 2, 40, 118, S.graniteTrim);

  // 2F Grain Hopper Loft Floor Slab (`gy = 50..52`, `floor2Top = 52`)
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2, D_WALL - 5, S.oakHoney);
  for (let jz = C + 18; jz <= D_WALL - 18; jz += 20) {
    g.box(A + 5, FLOOR2 - 4, jz, B - 5, FLOOR2 - 3, jz + 2, S.oakDark);
  }

  // --- Continuous 1:2 Walkable L-Shaped Oak Staircase (`1F y = 3 -> 2F y = 52`) ---
  // Stairwell opening carved flush with East/North interior walls (`x = 195`, `z = 28`)
  g.clearBox(176, FLOOR2 - 4, 28, 195, FLOOR2 + 46, 93);
  g.clearBox(127, FLOOR2 - 4, 28, 177, FLOOR2 + 46, 44);

  // Flight 1A: climbing North along East interior wall (`x = 177..194`, 18 voxels = 1.125m wide)
  // 24 steps (2-voxel tread, 1-voxel rise): topY = 4..27, z = 92 down to z = 45 (clear of East door z = 95..115)
  for (let i = 0; i < 24; i++) {
    const topY = 4 + i;
    const z1 = 92 - i * 2;
    const z0 = z1 - 1;
    g.box(177, Math.max(4, topY - 3), z0, 194, topY, z1, S.oakHoney);
  }
  g.box(177, 4, 45, 178, 26, 92, S.oakDark);
  g.box(193, 4, 45, 194, 26, 92, S.oakDark);

  // Mid-landing at NE corner (`x = 177..194`, `z = 28..44`, `topY = 27`)
  g.box(177, 24, 28, 194, 27, 44, S.oakHoney);
  g.box(177, 4, 28, 179, 26, 30, S.oakDark);
  g.box(177, 4, 42, 179, 26, 44, S.oakDark);
  g.box(192, 4, 28, 194, 26, 30, S.oakDark);

  // Flight 1B: turning West along North interior wall (`z = 28..44`, 17 voxels = 1.06m wide)
  // 25 steps (2-voxel tread, 1-voxel rise): topY = 28..52, x = 176 down to x = 127 (flush with 2F slab x = 61..126)
  for (let j = 0; j < 25; j++) {
    const topY = 28 + j;
    const x1 = 176 - j * 2;
    const x0 = x1 - 1;
    g.box(x0, Math.max(4, topY - 3), 28, x1, topY, 44, S.oakHoney);
  }
  g.box(151, 4, 28, 153, 38, 30, S.oakDark);
  g.box(151, 4, 42, 153, 38, 44, S.oakDark);
  g.box(127, 4, 28, 129, 51, 30, S.oakDark);
  g.box(127, 4, 42, 129, 51, 44, S.oakDark);

  // 2F stairwell oak guardrail (leaving top exit x = 61..126, z = 28..44 open)
  g.box(174, FLOOR2 + 1, 45, 176, FLOOR2 + 13, 93, S.oakBeam);
  g.box(127, FLOOR2 + 1, 45, 174, FLOOR2 + 13, 47, S.oakBeam);
}

/**
 * 4. Twin Granite Millstones, Wooden Gear Drive Shaft, Hoppers, Flour Sacks, Windows & Kinetic Submeshes.
 */
function buildMachineryFurnishingsAndWindows(g, S, panesRaw, clothRaw) {
  // Horizontal Steel Main Drive Shaft from West bearing pier through West wall into 1F gear bay
  g.box(20, 29, MID_Z - 2, 100, 32, MID_Z + 2, S.steelShaft, MAT_METAL);
  // Heavy oak gear-frame trestle supporting inner end of drive shaft (`x = 97..101`, grounded to 1F floor)
  g.box(97, 4, MID_Z - 8, 101, 36, MID_Z - 5, S.oakDark);
  g.box(97, 4, MID_Z + 5, 101, 36, MID_Z + 8, S.oakDark);
  g.box(97, 33, MID_Z - 8, 101, 36, MID_Z + 8, S.oakBeam);

  // Twin Stationary Granite Bedstones & Octagonal Oak Mill-Tuns on 1F (`mz = 64` and `mz = 105`, `mx = 87`)
  for (const mz of [64, 105]) {
    g.box(74, 4, mz - 12, 100, 13, mz + 12, S.oakBeam);
    g.box(77, 14, mz - 9, 97, 17, mz + 9, S.graniteDark);
    // Vertical steel spindle connecting runner stone up to 2F hopper chute
    g.box(86, 18, mz - 2, 88, FLOOR2 + 8, mz + 2, S.steelShaft, MAT_METAL);
  }

  // 2F Twin Pyramid Grain Hoppers directly above the twin millstones (`mz = 64` and `mz = 105`)
  for (const mz of [64, 105]) {
    g.box(82, FLOOR2 + 1, mz - 5, 92, FLOOR2 + 6, mz + 5, S.oakDark);
    g.box(79, FLOOR2 + 7, mz - 8, 95, FLOOR2 + 15, mz + 8, S.oakHoney);
    g.box(82, FLOOR2 + 14, mz - 5, 92, FLOOR2 + 17, mz + 5, S.wheatGrain);
  }

  // 1F Stacked Milled Flour Sacks (`x = 148..169`, `z = 112..136`)
  g.box(148, 4, 112, 164, 12, 125, S.flourCream);
  g.box(151, 13, 115, 161, 19, 123, S.flourCream);
  g.box(156, 4, 127, 169, 10, 136, S.wheatGrain);

  // 2F Grain Bins & Wheat Sacks in West/South granary bay
  g.box(67, FLOOR2 + 1, 118, 95, FLOOR2 + 13, 136, S.oakBeam);
  g.box(69, FLOOR2 + 10, 120, 92, FLOOR2 + 14, 133, S.wheatGrain);
  g.box(105, FLOOR2 + 1, 120, 123, FLOOR2 + 10, 136, S.flourCream);

  // Named Kinetic Submeshes baked cleanly as dedicated material buffers
  // 1. Spoked Oak Overshot Waterwheel mounted on West main axle (`x = 28..42`, `y = 13..49`, `z = 66..102`)
  const wy = 31;
  const wr = 18;
  for (let dy = -wr; dy <= wr; dy++) {
    for (let dz = -wr; dz <= wr; dz++) {
      const dist = Math.sqrt(dy * dy + dz * dz);
      if (dist >= wr - 3 && dist <= wr) {
        g.box(28, wy + dy, MID_Z + dz, 42, wy + dy, MID_Z + dz, S.oakHoney, WATERWHEEL_NODE);
      }
    }
  }
  // Wheel spokes connecting hub to rim (ensures 100% solid connectivity to main steel axle)
  g.box(29, wy - wr + 1, MID_Z - 2, 41, wy + wr - 1, MID_Z + 2, S.oakDark, WATERWHEEL_NODE);
  g.box(29, wy - 2, MID_Z - wr + 1, 41, wy + 2, MID_Z + wr - 1, S.oakDark, WATERWHEEL_NODE);

  // 2. Twin Grooved Granite Runner Millstones seated directly atop the two stationary bedstones (`y = 18..22`)
  for (const mz of [64, 105]) {
    g.box(78, 18, mz - 8, 96, 22, mz + 8, S.graniteLight, RUNNER_STONE_NODE);
    g.box(77, 19, mz - 9, 97, 21, mz + 9, S.castIron, RUNNER_STONE_NODE);
  }

  // 3. Brass-and-Oak Overhead Bevel Crown Gear seated on horizontal main shaft (`x = 73..82`)
  g.box(74, 23, MID_Z - 9, 79, 38, MID_Z + 9, S.brassGear, CROWN_GEAR_NODE);
  g.box(73, 27, MID_Z - 12, 81, 35, MID_Z + 12, S.oakDark, CROWN_GEAR_NODE);

  // Nocturnal Warm Forged-Iron Millhouse Lanterns (anchored into solid walls clear of windows)
  for (const [lx, ly, lz] of [
    [105, 28, D_WALL + 2],
    [151, 28, D_WALL + 2],
    [MID_X, FLOOR2 + 23, D_WALL + 2],
    [B + 2, 28, 87],
    [120, 28, C + 5],
    [120, FLOOR2 + 23, C + 5],
  ]) {
    g.box(lx - 2, ly - 2, lz - 2, lx + 2, ly + 3, lz + 2, S.castIron, MAT_METAL);
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 2, lz + 1, S.lampWarm, MAT_LAMP);
  }

  // Helper for shuttered glowing casement windows (`glassPanes`) with mullions & stone sills
  const addNSWin = (cx, y0, y1, zWall, sign) => {
    g.clearBox(cx - 6, y0, zWall - 4, cx + 6, y1, zWall + 4);
    g.box(cx - 8, y0 - 2, zWall - 3, cx + 8, y0 - 1, zWall + 3 * sign, S.graniteTrim);
    g.box(cx - 8, y1 + 1, zWall - 3, cx + 8, y1 + 3, zWall + 3, S.oakDark);
    g.box(cx, y0, zWall, cx, y1, zWall, S.oakDark);
    const sz = sign > 0 ? zWall + 2 : zWall - 2;
    g.box(cx - 11, y0, sz, cx - 8, y1, sz, S.shutterBlue);
    g.box(cx + 8, y0, sz, cx + 11, y1, sz, S.shutterBlue);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY((y0 + y1) * 0.5), toLocalZ(zWall)]),
        size: Object.freeze([+(13 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? 0 : Math.PI, 0]),
        tint: PAL.windowWarm,
        emissive: 0.48,
      })
    );
  };

  const addEWWin = (xWall, y0, y1, cz, sign) => {
    g.clearBox(xWall - 4, y0, cz - 6, xWall + 4, y1, cz + 6);
    g.box(xWall - 3, y0 - 2, cz - 8, xWall + 3 * sign, y0 - 1, cz + 8, S.graniteTrim);
    g.box(xWall - 3, y1 + 1, cz - 8, xWall + 3, y1 + 3, cz + 8, S.oakDark);
    g.box(xWall, y0, cz, xWall, y1, cz, S.oakDark);
    const sx = sign > 0 ? xWall + 2 : xWall - 2;
    g.box(sx, y0, cz - 11, sx, y1, cz - 8, S.shutterBlue);
    g.box(sx, y0, cz + 8, sx, y1, cz + 11, S.shutterBlue);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(xWall), toLocalY((y0 + y1) * 0.5), toLocalZ(cz)]),
        size: Object.freeze([+(13 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        tint: PAL.windowWarm,
        emissive: 0.45,
      })
    );
  };

  // South 1F & 2F windows
  addNSWin(86, 20, 36, D_WALL - 1, 1);
  addNSWin(170, 20, 36, D_WALL - 1, 1);
  addNSWin(87, 69, 85, D_WALL - 1, 1);
  addNSWin(169, 69, 85, D_WALL - 1, 1);
  // North 1F & 2F windows
  addNSWin(87, 20, 36, C + 1, -1);
  addNSWin(161, 20, 36, C + 1, -1);
  addNSWin(87, 69, 85, C + 1, -1);
  addNSWin(161, 69, 85, C + 1, -1);
  // East 1F & 2F windows (clear of East side door z = 95..115)
  addEWWin(B - 1, 20, 36, 59, 1);
  addEWWin(B - 1, 69, 85, 69, 1);
  // West 2F loft windows above waterwheel
  addEWWin(A + 1, 69, 85, 56, -1);
  addEWWin(A + 1, 69, 85, 113, -1);

  // 4 Guild Banners & Flour-Dust Curtains hung from grounded iron/timber brackets
  for (const [bx, tint, phase] of [
    [86, PAL.bannerRust, 0.5],
    [170, PAL.bannerBlue, 1.7],
  ]) {
    g.box(bx - 8, 38, D_WALL, bx + 8, 40, D_WALL + 4, S.oakDark);
    clothRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(bx), toLocalY(39), toLocalZ(D_WALL + 3.6)]),
        size: Object.freeze([0.96, 0.52]),
        rotation: Object.freeze([-0.4, 0, 0]),
        pin: 'top',
        tint,
        amplitude: 0.06,
        frequency: 1.8,
        phase,
      })
    );
  }
  for (const [bx, tint, phase] of [
    [108, PAL.bannerBlue, 2.3],
    [148, PAL.bannerRust, 3.4],
  ]) {
    g.box(bx - 3, 44, D_WALL + 11, bx + 3, 45, D_WALL + 14, S.oakDark);
    clothRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(bx), toLocalY(44.5), toLocalZ(D_WALL + 14.2)]),
        size: Object.freeze([0.44, 1.12]),
        rotation: Object.freeze([0, 0, 0]),
        pin: 'top',
        tint,
        amplitude: 0.1,
        frequency: 2.0,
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
  const targets = new Set([WATERWHEEL_NODE, RUNNER_STONE_NODE, CROWN_GEAR_NODE]);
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
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "west_granite_millrace_flume",
    closedShell: true,
    initialMass: 0,
    capacityL: 5518,
    spillRimY: 0.75,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "west_granite_millrace_flume_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -4.6563,
          y: 0.75,
          z: -0.2188,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.625,
      }),
      Object.freeze({
        id: "west_granite_millrace_flume_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -4.6563,
          y: 0.9,
          z: -3.6,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "west_granite_millrace_flume_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -4.6563,
      y: 1,
      z: -0.2188,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const S = makeSurfacePalette();
  const panesRaw = [];
  const clothRaw = [];

  buildFoundationAndMillrace(g, S);
  buildMillhouseShellAndRoof(g, S);
  buildFloorsPortalsAndStair(g, S);
  buildMachineryFurnishingsAndWindows(g, S, panesRaw, clothRaw);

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

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12,9.125,9],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.8,"hz":3.6,"floorY":0,"ceiling":7.7562}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
