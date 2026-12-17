/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/p3b_c11_mch_twin_granite_stone_mill.js
 * Phase 3 Wave P3B17 Seat 4 Dedicated Architecture Module:
 * `c11_mch_twin_granite_stone_mill` (Twin-Millstone Water-Race Granite Millhouse / 双联花岗岩石磨坊)
 *
 * Artisan Granite-and-Timber Watermill & Twin Millstone Workshop:
 *  1. Preserves the heavy granite ashlar lower walls with stepped corner buttresses, jettied
 *     lime-plaster and dark-oak half-timber 2F granary loft, steep blue-slate gable roof with
 *     terracotta ridge cresting, projecting South gable grain-hoist boom over a timber loading
 *     canopy, West dry-carved granite millrace flume paired with 3D `waterLayout` v2 (`pools`
 *     and `flows`, zero static water voxels), spoked oak overshot waterwheel, twin grooved
 *     granite millstones, wooden bevel gear drive shaft, and overhead grain hoppers.
 *  2. Fixes `levels_disconnected`: carves unobstructed South main portal and East loading side
 *     door via `g.clearBox` (zero glass in passage), and builds a continuous 1:2 walkable
 *     two-flight L-shaped solid oak staircase with flush stairwell top edge linking 1F
 *     Millstone Hall (`+0.16m`) to 2F Grain Hopper Loft (`+3.28m`) with >= 2.0m headroom.
 *  3. Nocturnal warm millhouse lanterns and casement glow (`emissive_lamp`), 12 shuttered
 *     `glassPanes`, 4 guild banners and loading canopies (`clothParts`, strict `pin: 'top'`),
 *     3 named submesh `kineticParts`, `storageProfile` (`kind` + exact `slots` sum = 24), and
 *     full top-level static exports passing `readAtomicSpec(entry)` without invoking `build()`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mch_twin_granite_stone_mill';

const VS = 0.08;
const W = 168;
const H = 120;
const D = 136;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;
const toLocalX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toLocalY = (gy) => +(gy * VS).toFixed(4);
const toLocalZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

// Main millhouse footprint (x = 44..156, z = 18..114) + West granite millrace (x = 12..43)
const A = 44;
const B = 156;
const C = 18;
const D_WALL = 114;
const MID_X = 100;
const MID_Z = 66;

const FLOOR1 = 2; // +0.16m flagstone millstone hall
const FLOOR2 = 41; // +3.28m upper grain hopper & flour loft
const PLATE = 80; // +6.40m slate roof eaves plate
const RIDGE_Y = 110; // +8.80m gable roof ridge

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
const WATER_LAYOUT_V2 = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'west_granite_millrace_flume',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(16), toLocalZ(22)]),
        Object.freeze([toLocalX(36), toLocalZ(22)]),
        Object.freeze([toLocalX(36), toLocalZ(110)]),
        Object.freeze([toLocalX(16), toLocalZ(110)]),
      ]),
      bottomY: toLocalY(3),
      levelY: toLocalY(7),
      rimY: toLocalY(9),
      waveM: 0.02,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'millrace_wheel_tail_cascade',
      kind: 'cascade',
      source: Object.freeze([toLocalX(28), toLocalY(18), toLocalZ(MID_Z)]),
      receiver: 'west_granite_millrace_flume',
      landingXZ: Object.freeze([toLocalX(28), toLocalZ(MID_Z + 8)]),
      widthM: +(10 * VS).toFixed(4),
      spanXZ: Object.freeze([1, 0]),
    }),
  ]),
});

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
  doorClearWidthM: +(25 * VS).toFixed(4),
  doorClearHeightM: +(31 * VS).toFixed(4),
  waterLayout: WATER_LAYOUT_V2,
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
      id: 'south_millhouse_portal',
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
      id: 'east_flour_loading_door',
      wall: 'east',
      cellX: B,
      cellY: FLOOR1,
      cellZ: 82,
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
      id: 'east_l_oak_mill_stair_1f_to_2f',
      fromRoom: 'twin_granite_millstone_hall_1f',
      toRoom: 'grain_hopper_hoist_loft_2f',
      clearWidthM: +(14 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  waterLayout: WATER_LAYOUT_V2,
  rooms: Object.freeze([
    Object.freeze({
      id: 'twin_granite_millstone_hall_1f',
      name: '一层双联花岗岩磨盘工坊',
      floor: 1,
      floorY: FLOOR1_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: FLOOR1_M, z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: FLOOR2_M, z: toLocalZ(D_WALL - 4) }),
      }),
    }),
    Object.freeze({
      id: 'grain_hopper_hoist_loft_2f',
      name: '二层进料漏斗与吊装谷仓',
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
    id: 'mill_oak_waterwheel',
    node: WATERWHEEL_NODE,
    kind: 'spin',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(32), toLocalY(24), toLocalZ(MID_Z)]),
    speedRadPerSec: 0.75,
  }),
  Object.freeze({
    id: 'mill_granite_runner_stones',
    node: RUNNER_STONE_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(72), toLocalY(14), toLocalZ(MID_Z)]),
    speedRadPerSec: 1.4,
  }),
  Object.freeze({
    id: 'mill_overhead_crown_gear',
    node: CROWN_GEAR_NODE,
    kind: 'spin',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(62), toLocalY(26), toLocalZ(MID_Z)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + 8) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL - 8) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_millstone_station',
      kind: 'station',
      position: Object.freeze({ x: toLocalX(84), y: FLOOR1_M, z: toLocalZ(MID_Z) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(92), y: FLOOR1_M, z: toLocalZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(84), y: FLOOR1_M, z: toLocalZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(94), y: FLOOR1_M, z: toLocalZ(MID_Z + 6) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_waterwheel_clutch',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(56), y: FLOOR1_M, z: toLocalZ(MID_Z + 12) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(62), y: FLOOR1_M, z: toLocalZ(MID_Z + 18) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(56), y: FLOOR1_M, z: toLocalZ(MID_Z + 12) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(64), y: FLOOR1_M, z: toLocalZ(MID_Z + 18) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_milled_flour_storage',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(118), y: FLOOR1_M, z: toLocalZ(92) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(110), y: FLOOR1_M, z: toLocalZ(92) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(118), y: FLOOR1_M, z: toLocalZ(92) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(110), y: FLOOR1_M, z: toLocalZ(96) }) }),
      facingDeg: 90,
    }),
    Object.freeze({
      id: 'sock_granary_hopper_storage',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(72), y: FLOOR2_M, z: toLocalZ(MID_Z) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(84), y: FLOOR2_M, z: toLocalZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(72), y: FLOOR2_M, z: toLocalZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(86), y: FLOOR2_M, z: toLocalZ(MID_Z + 6) }) }),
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
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 15), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'twin_millstone_station',
      kind: 'station',
      domain: 'milling',
      node: RUNNER_STONE_NODE,
      socket: 'sock_millstone_station',
      at: Object.freeze([toLocalX(76), toLocalY(FLOOR1 + 12), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'waterwheel_drive_control',
      kind: 'control',
      node: WATERWHEEL_NODE,
      socket: 'sock_waterwheel_clutch',
      at: Object.freeze([toLocalX(54), toLocalY(FLOOR1 + 14), toLocalZ(MID_Z + 10)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'milled_flour_storage',
      kind: 'storage',
      socket: 'sock_milled_flour_storage',
      accepts: Object.freeze(['flour_sack', 'barley_meal', 'oat_flour']),
      slots: 12,
      at: Object.freeze([toLocalX(122), toLocalY(FLOOR1 + 8), toLocalZ(92)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'granary_grain_storage',
      kind: 'storage',
      socket: 'sock_granary_hopper_storage',
      accepts: Object.freeze(['wheat_sheaf', 'grain_sack', 'barley', 'rye']),
      slots: 12,
      at: Object.freeze([toLocalX(70), toLocalY(FLOOR2 + 10), toLocalZ(MID_Z)]),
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

function graniteAshlar(x, y, z) {
  const h = ((x >> 3) + (y >> 2) + (z >> 3)) % 3;
  if (h === 0) return PAL.graniteDark;
  if (h === 1) return PAL.graniteMid;
  return PAL.graniteLight;
}

function slateRoof(x, _y, z) {
  return (((x >> 3) + (z >> 2)) & 1) === 0 ? PAL.slateBlue : PAL.slateDark;
}

function flagstoneFloor(x, _y, z) {
  return (((x >> 3) + (z >> 3)) & 1) === 0 ? PAL.graniteMid : PAL.graniteDark;
}

function oakPlank(_x, _y, z) {
  return ((z >> 2) & 1) === 0 ? PAL.oakHoney : shadeColorHex(PAL.oakHoney, 0.92);
}

/**
 * 1. Grounded Granite Plinth, Dry-Carved West Millrace Flume & South Loading Platform (`gy = 0..2`).
 */
function buildFoundationAndMillrace(g) {
  // Continuous ground plinth under millhouse + South loading platform (`bufMinY = 0`)
  g.box(A - 2, 0, C - 2, B + 4, 1, D_WALL + 10, PAL.graniteDark);
  g.box(A - 2, 2, C - 2, B + 4, 2, D_WALL + 10, flagstoneFloor);

  // West dry-carved granite millrace flume channel (`x = 12..A`, `z = 20..112`)
  g.box(12, 0, 20, A, 2, 112, PAL.flumeBed);
  // Thick granite millrace side walls (`x = 12..15` and `x = 37..43`, `y = 3..9`)
  g.box(12, 3, 20, 15, 9, 112, graniteAshlar);
  g.box(37, 3, 20, A, 9, 112, graniteAshlar);
  // Granite coping caps
  g.box(12, 9, 20, 15, 10, 112, PAL.graniteTrim);
  g.box(37, 9, 20, A, 10, 112, PAL.graniteTrim);
  // Keep millrace channel 100% open air (ZERO static water voxels)
  g.clearBox(16, 3, 21, 36, 12, 111);

  // Heavy granite waterwheel bearing pier on outer West flume wall (`x = 13..18`, `z = MID_Z - 5..MID_Z + 5`)
  g.box(13, 3, MID_Z - 5, 18, 28, MID_Z + 5, graniteAshlar);
  g.box(13, 28, MID_Z - 5, 18, 29, MID_Z + 5, PAL.graniteTrim);
}

/**
 * 2. Millhouse Granite 1F + Jettied Half-Timber 2F Shell, Buttresses, Slate Gable Roof & Hoist Boom.
 */
function buildMillhouseShellAndRoof(g) {
  // 1F Heavy Granite Ashlar Walls (`y = 3..FLOOR2`, 4 voxels thick)
  g.box(A, 3, C, B, FLOOR2, C + 3, graniteAshlar);
  g.box(A, 3, D_WALL - 3, B, FLOOR2, D_WALL, graniteAshlar);
  g.box(A, 3, C, A + 3, FLOOR2, D_WALL, graniteAshlar);
  g.box(B - 3, 3, C, B, FLOOR2, D_WALL, graniteAshlar);

  // Stepped Granite Corner Buttresses (grounded cleanly at gy = 0)
  const corners = [
    [A - 2, C - 2, A + 3, C + 3],
    [B - 3, C - 2, B + 2, C + 3],
    [A - 2, D_WALL - 3, A + 3, D_WALL + 2],
    [B - 3, D_WALL - 3, B + 2, D_WALL + 2],
  ];
  for (const [x0, z0, x1, z1] of corners) {
    g.box(x0, 0, z0, x1, 20, z1, PAL.graniteDark);
    g.box(x0, 21, z0, x1, FLOOR2, z1, PAL.graniteTrim);
  }

  // 2F Jettied Lime-Plaster & Dark-Oak Half-Timber Granary Walls (`y = FLOOR2 + 1..PLATE`)
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + 3, PAL.limePlaster);
  g.box(A, FLOOR2 + 1, D_WALL - 3, B, PLATE, D_WALL, PAL.limePlaster);
  g.box(A, FLOOR2 + 1, C, A + 3, PLATE, D_WALL, PAL.limePlaster);
  g.box(B - 3, FLOOR2 + 1, C, B, PLATE, D_WALL, PAL.limePlaster);

  // Dark-oak jettied timber belt courses & vertical half-timber studs
  for (const by of [FLOOR2 - 1, PLATE - 2]) {
    g.box(A - 2, by, C - 2, B + 2, by + 2, C + 1, PAL.oakDark);
    g.box(A - 2, by, D_WALL - 1, B + 2, by + 2, D_WALL + 2, PAL.oakDark);
    g.box(A - 2, by, C - 2, A + 1, by + 2, D_WALL + 2, PAL.oakDark);
    g.box(B - 1, by, C - 2, B + 2, by + 2, D_WALL + 2, PAL.oakDark);
  }
  for (let tx = A + 16; tx <= B - 16; tx += 16) {
    g.box(tx, FLOOR2 + 1, D_WALL - 1, tx + 2, PLATE, D_WALL + 1, PAL.oakDark);
    g.box(tx, FLOOR2 + 1, C - 1, tx + 2, PLATE, C + 1, PAL.oakDark);
  }
  for (let tz = C + 16; tz <= D_WALL - 16; tz += 16) {
    g.box(A - 1, FLOOR2 + 1, tz, A + 1, PLATE, tz + 2, PAL.oakDark);
    g.box(B - 1, FLOOR2 + 1, tz, B + 1, PLATE, tz + 2, PAL.oakDark);
  }

  // Steep Blue-Slate Gable Roof (ridge along Z at x = MID_X so South facade shows grand hoist gable!)
  for (let y = PLATE + 1; y <= RIDGE_Y; y++) {
    const t = (y - PLATE) / (RIDGE_Y - PLATE);
    const halfSpan = Math.max(0, Math.round((MID_X - A) * (1 - t)));
    const x0 = MID_X - halfSpan;
    const x1 = MID_X + halfSpan;
    if (x0 <= x1) {
      g.box(x0, y, C, x1, y, C + 3, PAL.plasterShade);
      g.box(x0, y, D_WALL - 3, x1, y, D_WALL, PAL.plasterShade);
    }
  }
  const ovX = 4;
  const ovZ = 4;
  const maxHalfX = MID_X - A + ovX;
  for (let dx = 0; dx <= maxHalfX; dx++) {
    const frac = dx / (MID_X - A);
    const yRoof = Math.round(RIDGE_Y - frac * (RIDGE_Y - PLATE));
    const yBot = Math.max(PLATE - 3, yRoof);
    const xW = MID_X - dx;
    const xE = MID_X + dx;
    if (xW >= A - ovX) {
      g.box(xW, yBot, C - ovZ, xW, yBot + 2, D_WALL + ovZ, slateRoof);
    }
    if (xE <= B + ovX) {
      g.box(xE, yBot, C - ovZ, xE, yBot + 2, D_WALL + ovZ, slateRoof);
    }
  }
  // Terracotta ridge cresting
  g.box(MID_X - 1, RIDGE_Y + 1, C - ovZ, MID_X + 1, RIDGE_Y + 3, D_WALL + ovZ, PAL.terracottaRidge);

  // Projecting South Gable Grain-Hoist Boom & Pulley Frame (anchored into South gable wall)
  g.box(MID_X - 2, RIDGE_Y - 12, D_WALL - 2, MID_X + 2, RIDGE_Y - 9, D_WALL + 10, PAL.oakDark);
  g.box(MID_X - 1, RIDGE_Y - 16, D_WALL + 6, MID_X + 1, RIDGE_Y - 11, D_WALL + 8, PAL.castIron, MAT_METAL);
  // South loading canopy over main portal supported by grounded timber posts
  for (const px of [84, 116]) {
    g.box(px, 3, D_WALL + 7, px + 2, 34, D_WALL + 9, PAL.oakDark);
  }
  g.box(82, 34, D_WALL, 118, 36, D_WALL + 10, PAL.oakBeam);
  g.box(81, 37, D_WALL, 119, 38, D_WALL + 10, PAL.slateDark);
}

/**
 * 3. True Portals (`g.clearBox`), 2F Granary Floor & Continuous 1:2 Two-Flight Oak Staircase.
 */
function buildFloorsPortalsAndStair(g) {
  // Carve South Main Mill Portal (`x = 88..112`, `y = 3..33`, 2.00m x 2.48m, zero glass)
  g.clearBox(88, 3, D_WALL - 4, 112, 33, D_WALL + 4);
  g.box(86, 3, D_WALL - 3, 87, 33, D_WALL + 1, PAL.graniteTrim);
  g.box(113, 3, D_WALL - 3, 114, 33, D_WALL + 1, PAL.graniteTrim);

  // Carve East Flour-Loading Side Door (`z = 74..90`, `y = 3..31`, 1.36m x 2.32m, zero glass)
  g.clearBox(B - 4, 3, 74, B + 4, 31, 90);
  g.box(B - 3, 32, 72, B + 1, 34, 92, PAL.oakDark);
  g.box(B - 3, 3, 72, B + 1, 31, 73, PAL.graniteTrim);
  g.box(B - 3, 3, 91, B + 1, 31, 92, PAL.graniteTrim);

  // 2F Grain Hopper Loft Floor Slab (`gy = 40..41`, `floor2Top = 41`)
  g.box(A + 4, FLOOR2 - 1, C + 4, B - 4, FLOOR2, D_WALL - 4, oakPlank);
  for (let jz = C + 14; jz <= D_WALL - 14; jz += 16) {
    g.box(A + 4, FLOOR2 - 3, jz, B - 4, FLOOR2 - 2, jz + 1, PAL.oakDark);
  }

  // --- Continuous 1:2 Walkable L-Shaped Oak Staircase (`1F y = 2 -> 2F y = 41`) ---
  // Stairwell opening carved flush with East/North interior walls (`x = 152`, `z = 22`) & top step (`x = 99..100`)
  g.clearBox(137, FLOOR2 - 3, 22, 152, FLOOR2 + 36, 75);
  g.clearBox(101, FLOOR2 - 3, 22, 138, FLOOR2 + 36, 35);

  // Flight 1A: climbing North along East interior wall (`x = 138..151`, 14 voxels = 1.12m wide)
  // 20 steps (2-voxel tread, 1-voxel rise): topY = 3..22, z = 75 down to z = 36 (clear of East door z = 74..90? Let's start at z = 71 -> wait z = 71..32!)
  // Shift Flight 1A North by 2 voxels so z = 71..32 is 100% clear of East side door (z = 74..90)!
  // Let's keep Flight 1A z = 72..35 (19 steps: topY = 3..21), mid-landing z = 22..34 (13 voxels), Flight 1B 20 steps: topY = 22..41, x = 137 down to 98!
  g.clearBox(137, FLOOR2 - 3, 22, 152, FLOOR2 + 36, 73);
  g.clearBox(100, FLOOR2 - 3, 22, 138, FLOOR2 + 36, 34);

  for (let i = 0; i < 19; i++) {
    const topY = 3 + i;
    const z1 = 72 - i * 2;
    const z0 = z1 - 1;
    g.box(138, Math.max(3, topY - 2), z0, 151, topY, z1, PAL.oakHoney);
  }
  g.box(138, 3, 35, 139, 20, 72, PAL.oakDark);
  g.box(150, 3, 35, 151, 20, 72, PAL.oakDark);

  // Mid-landing at NE corner (`x = 138..151`, `z = 22..34`, `topY = 21`)
  g.box(138, 19, 22, 151, 21, 34, oakPlank);
  g.box(138, 3, 22, 140, 20, 24, PAL.oakDark);
  g.box(138, 3, 32, 140, 20, 34, PAL.oakDark);
  g.box(149, 3, 22, 151, 20, 24, PAL.oakDark);

  // Flight 1B: turning West along North interior wall (`z = 22..34`, 13 voxels = 1.04m wide)
  // 20 steps (2-voxel tread, 1-voxel rise): topY = 22..41, x = 137 down to x = 98 (flush with 2F slab x = 48..97)
  for (let j = 0; j < 20; j++) {
    const topY = 22 + j;
    const x1 = 137 - j * 2;
    const x0 = x1 - 1;
    g.box(x0, Math.max(3, topY - 2), 22, x1, topY, 34, PAL.oakHoney);
  }
  g.box(118, 3, 22, 120, 30, 24, PAL.oakDark);
  g.box(118, 3, 32, 120, 30, 34, PAL.oakDark);
  g.box(98, 3, 22, 100, 40, 24, PAL.oakDark);
  g.box(98, 3, 32, 100, 40, 34, PAL.oakDark);

  // 2F stairwell oak guardrail (leaving top exit x = 48..97, z = 22..34 open)
  g.box(136, FLOOR2 + 1, 35, 137, FLOOR2 + 10, 73, PAL.oakBeam);
  g.box(100, FLOOR2 + 1, 35, 136, FLOOR2 + 10, 36, PAL.oakBeam);
}

/**
 * 4. Twin Granite Millstones, Wooden Gear Drive Shaft, Hoppers, Flour Sacks, Windows & Kinetic Submeshes.
 */
function buildMachineryFurnishingsAndWindows(g, panesRaw, clothRaw) {
  // Horizontal Steel Main Drive Shaft from West bearing pier through West wall into 1F gear bay
  g.box(16, 23, MID_Z - 1, 78, 25, MID_Z + 1, PAL.steelShaft, MAT_METAL);
  // Heavy oak gear-frame trestle supporting inner end of drive shaft (`x = 76..79`, grounded to 1F floor)
  g.box(76, 3, MID_Z - 6, 79, 28, MID_Z - 4, PAL.oakDark);
  g.box(76, 3, MID_Z + 4, 79, 28, MID_Z + 6, PAL.oakDark);
  g.box(76, 26, MID_Z - 6, 79, 28, MID_Z + 6, PAL.oakBeam);

  // Twin Stationary Granite Bedstones & Octagonal Oak Mill-Tuns on 1F (`mz = 50` and `mz = 82`, `mx = 68`)
  for (const mz of [50, 82]) {
    g.box(58, 3, mz - 9, 78, 10, mz + 9, PAL.oakBeam);
    g.box(60, 11, mz - 7, 76, 13, mz + 7, PAL.graniteDark);
    // Vertical steel spindle connecting runner stone up to 2F hopper chute
    g.box(67, 14, mz - 1, 69, FLOOR2 + 6, mz + 1, PAL.steelShaft, MAT_METAL);
  }

  // 2F Twin Pyramid Grain Hoppers directly above the twin millstones (`mz = 50` and `mz = 82`)
  for (const mz of [50, 82]) {
    g.box(64, FLOOR2 + 1, mz - 4, 72, FLOOR2 + 5, mz + 4, PAL.oakDark);
    g.box(62, FLOOR2 + 6, mz - 6, 74, FLOOR2 + 12, mz + 6, PAL.oakHoney);
    g.box(64, FLOOR2 + 11, mz - 4, 72, FLOOR2 + 13, mz + 4, PAL.wheatGrain);
  }

  // 1F Stacked Milled Flour Sacks (`x = 114..132`, `z = 86..104`)
  g.box(116, 3, 88, 128, 9, 98, PAL.flourCream);
  g.box(118, 10, 90, 126, 15, 96, PAL.flourCream);
  g.box(122, 3, 99, 132, 8, 106, PAL.wheatGrain);

  // 2F Grain Bins & Wheat Sacks in West/South granary bay
  g.box(52, FLOOR2 + 1, 92, 74, FLOOR2 + 10, 106, PAL.oakBeam);
  g.box(54, FLOOR2 + 8, 94, 72, FLOOR2 + 11, 104, PAL.wheatGrain);
  g.box(82, FLOOR2 + 1, 94, 96, FLOOR2 + 8, 106, PAL.flourCream);

  // Named Kinetic Submeshes baked cleanly as dedicated material buffers
  // 1. Spoked Oak Overshot Waterwheel mounted on West main axle (`x = 22..33`, `y = 10..38`, `z = 52..80`)
  const wy = 24;
  const wr = 14;
  for (let dy = -wr; dy <= wr; dy++) {
    for (let dz = -wr; dz <= wr; dz++) {
      const dist = Math.sqrt(dy * dy + dz * dz);
      if (dist >= wr - 2 && dist <= wr) {
        g.box(22, wy + dy, MID_Z + dz, 33, wy + dy, MID_Z + dz, PAL.oakHoney, WATERWHEEL_NODE);
      }
    }
  }
  // Wheel spokes connecting hub to rim (ensures 100% solid connectivity to main steel axle!)
  g.box(23, wy - wr + 1, MID_Z - 1, 32, wy + wr - 1, MID_Z + 1, PAL.oakDark, WATERWHEEL_NODE);
  g.box(23, wy - 1, MID_Z - wr + 1, 32, wy + 1, MID_Z + wr - 1, PAL.oakDark, WATERWHEEL_NODE);

  // 2. Twin Grooved Granite Runner Millstones seated directly atop the two stationary bedstones (`y = 14..17`)
  for (const mz of [50, 82]) {
    g.box(61, 14, mz - 6, 75, 17, mz + 6, PAL.graniteLight, RUNNER_STONE_NODE);
    g.box(60, 15, mz - 7, 76, 16, mz + 7, PAL.castIron, RUNNER_STONE_NODE);
  }

  // 3. Brass-and-Oak Overhead Bevel Crown Gear seated on horizontal main shaft (`x = 56..64`)
  g.box(58, 18, MID_Z - 7, 62, 30, MID_Z + 7, PAL.brassGear, CROWN_GEAR_NODE);
  g.box(57, 21, MID_Z - 9, 63, 27, MID_Z + 9, PAL.oakDark, CROWN_GEAR_NODE);

  // Nocturnal Warm Forged-Iron Millhouse Lanterns (anchored into solid walls clear of windows)
  for (const [lx, ly, lz] of [
    [82, 22, D_WALL + 1],
    [118, 22, D_WALL + 1],
    [MID_X, FLOOR2 + 18, D_WALL + 1],
    [B + 1, 22, 68],
    [94, 22, C + 4],
    [94, FLOOR2 + 18, C + 4],
  ]) {
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 2, lz + 1, PAL.castIron, MAT_METAL);
    g.box(lx, ly, lz, lx, ly + 1, lz, PAL.lampWarm, MAT_LAMP);
  }

  // Helper for shuttered glowing casement windows (`glassPanes`)
  const addNSWin = (cx, y0, y1, zWall, sign) => {
    g.clearBox(cx - 5, y0, zWall - 3, cx + 5, y1, zWall + 3);
    g.box(cx - 6, y0 - 1, zWall - 2, cx + 6, y0 - 1, zWall + 2, PAL.graniteTrim);
    g.box(cx - 6, y1 + 1, zWall - 2, cx + 6, y1 + 2, zWall + 2, PAL.oakDark);
    const sz = sign > 0 ? zWall + 1 : zWall - 1;
    g.box(cx - 8, y0, sz, cx - 6, y1, sz, PAL.shutterBlue);
    g.box(cx + 6, y0, sz, cx + 8, y1, sz, PAL.shutterBlue);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY((y0 + y1) * 0.5), toLocalZ(zWall)]),
        size: Object.freeze([+(10 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? 0 : Math.PI, 0]),
        tint: PAL.windowWarm,
        emissive: 0.48,
      })
    );
  };

  const addEWWin = (xWall, y0, y1, cz, sign) => {
    g.clearBox(xWall - 3, y0, cz - 5, xWall + 3, y1, cz + 5);
    g.box(xWall - 2, y0 - 1, cz - 6, xWall + 2, y0 - 1, cz + 6, PAL.graniteTrim);
    g.box(xWall - 2, y1 + 1, cz - 6, xWall + 2, y1 + 2, cz + 6, PAL.oakDark);
    const sx = sign > 0 ? xWall + 1 : xWall - 1;
    g.box(sx, y0, cz - 8, sx, y1, cz - 6, PAL.shutterBlue);
    g.box(sx, y0, cz + 6, sx, y1, cz + 8, PAL.shutterBlue);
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

  // South 1F & 2F windows
  addNSWin(66, 16, 28, D_WALL - 1, 1);
  addNSWin(134, 16, 28, D_WALL - 1, 1);
  addNSWin(68, 54, 66, D_WALL - 1, 1);
  addNSWin(132, 54, 66, D_WALL - 1, 1);
  // North 1F & 2F windows
  addNSWin(68, 16, 28, C + 1, -1);
  addNSWin(126, 16, 28, C + 1, -1);
  addNSWin(68, 54, 66, C + 1, -1);
  addNSWin(126, 54, 66, C + 1, -1);
  // East 1F & 2F windows (clear of East side door z = 74..90)
  addEWWin(B - 1, 16, 28, 46, 1);
  addEWWin(B - 1, 54, 66, 54, 1);
  // West 2F loft windows above waterwheel
  addEWWin(A + 1, 54, 66, 44, -1);
  addEWWin(A + 1, 54, 66, 88, -1);

  // 4 Guild Banners & Flour-Dust Curtains hung from grounded iron/timber brackets
  for (const [bx, tint, phase] of [
    [66, PAL.bannerRust, 0.5],
    [134, PAL.bannerBlue, 1.7],
  ]) {
    g.box(bx - 6, 30, D_WALL, bx + 6, 31, D_WALL + 3, PAL.oakDark);
    clothRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(bx), toLocalY(30.5), toLocalZ(D_WALL + 2.8)]),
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
    [84, PAL.bannerBlue, 2.3],
    [116, PAL.bannerRust, 3.4],
  ]) {
    g.box(bx - 2, 34, D_WALL + 9, bx + 2, 35, D_WALL + 11, PAL.oakDark);
    clothRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(bx), toLocalY(34.5), toLocalZ(D_WALL + 11.2)]),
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

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const panesRaw = [];
  const clothRaw = [];

  buildFoundationAndMillrace(g);
  buildMillhouseShellAndRoof(g);
  buildFloorsPortalsAndStair(g);
  buildMachineryFurnishingsAndWindows(g, panesRaw, clothRaw);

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
  handle.waterLayout = WATER_LAYOUT_V2;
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
