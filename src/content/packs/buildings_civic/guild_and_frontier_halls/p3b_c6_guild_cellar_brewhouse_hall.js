/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p3b_c6_guild_cellar_brewhouse_hall.js
 * Phase 3 Wave P3B24 Seat 2 Dedicated Architecture Module:
 * `c6_guild_cellar_brewhouse_hall` (Cellar Brewhouse Hall / 地窖酿酒坊大厅)
 *
 * Frontier Guild Cellar Brewhouse Hall Architecture:
 *  1. Preserves the signature dressed-stone semi-cellar plinth with exterior oak barrel racks,
 *     burnished red-copper mash-tun boiling kettle over a brick brewing hearth, iron-hooped
 *     fermentation cask racks, tall north brick-and-stone exhaust chimney with continuous hollow
 *     vertical flue, jettied half-timber 2F malt-drying and tasting loft, steep terracotta gable
 *     roof with rooftop malt-kiln louver hood, and carved oak-barrel guild signboard.
 *  2. Fixes `levels_disconnected`: carves unobstructed South stone-arched main brewhouse portal
 *     and West cellar barrel-loading arch via `g.clearBox` (zero glass in passage), and builds a
 *     continuous 1:2 walkable two-flight L-shaped solid oak staircase with flush stairwell top
 *     edge linking 1F Cellar & Brewhouse Hall (`+0.16m`) to 2F Malt Loft & Tasting Hall
 *     (`+3.28m`) with >= 2.0m headroom throughout.
 *  3. Nocturnal brewing stove hearth embers, portico tavern lanterns, 2F wall sconces, kiln
 *     louver warm glow (`emissive_lamp`), 14 warm-lit `glassPanes`, 4 brewers' guild banners
 *     (`clothParts`, strict `pin: 'top'`), 3 named submesh `kineticParts`, `storageProfile`
 *     (`kind` + exact `slots` sum = 24), and full top-level static exports passing
 *     `readAtomicSpec(entry)` without invoking `build()`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_guild_cellar_brewhouse_hall';

const VS = 0.08;
const W = 152;
const H = 128;
const D = 128;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;
const toLocalX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toLocalY = (gy) => +(gy * VS).toFixed(4);
const toLocalZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

// Main Brewhouse Hall Footprint (x = 20..134, z = 18..104)
const A = 20;
const B = 134;
const C = 18;
const D_WALL = 104;
const MID_X = 77;
const MID_Z = 61;

const FLOOR1 = 2; // +0.16m 1F copper mash-tun brewhouse & cellar hall
const FLOOR2 = 41; // +3.28m 2F malt-drying & tasting loft
const PLATE = 80; // +6.40m terracotta roof eaves plate
const RIDGE_Y = 106; // +8.48m steep gable roof ridge
const LOUVER_TOP = 118; // +9.44m rooftop malt-kiln ventilation hood top
const CHIMNEY_TOP = 122; // +9.76m tall north brick-and-stone brewhouse chimney

// North brick mash-tun hearth hollow vertical exhaust flue
const FLUE = Object.freeze({ x0: 46, x1: 50, z0: 14, z1: 17, topY: CHIMNEY_TOP + 2 });

const FLOOR1_M = toLocalY(FLOOR1);
const FLOOR2_M = toLocalY(FLOOR2);

const FRONT_DOOR_NODE = 'brewhouse_oak_door';
const BARREL_SIGN_NODE = 'brewhouse_barrel_sign';
const KILN_VANE_NODE = 'brewhouse_kiln_vane';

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
  id: 'north_mash_tun_hearth',
  roomId: 'ground_cellar_brewhouse_1f',
  positionMeters: Object.freeze([toLocalX(48), toLocalY(6), toLocalZ(24)]),
  flueExitMeters: Object.freeze([toLocalX(48), toLocalY(FLUE.topY), toLocalZ(15.5)]),
  throughFlue: true,
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([HEARTH_FACILITY]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '地窖酿酒坊大厅',
  nameEn: 'Frontier Guild Cellar Brewhouse Hall',
  lore: '坐落于边疆公会工坊区的石砌半地下酒窖酿酒坊，底层设红铜糖化煮沸釜、砖砌炉膛与橡木发酵桶架，北墙耸立贯通排烟砖囱，二层悬挑半木麦芽烘干与品酒阁楼顶覆陶瓦坡顶与透气百叶天亭。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'guild_cellar_brewhouse',
  polityId: 'kingdom_morningstar',
  massingTopology: 'jettied_upper',
  defaultConditionGrade: 'frontier_guild_craft',
  stories: 2,
  voxelSizeMeters: VS,
  grade: 0,
  primaryWidthM: +((B - A) * VS).toFixed(4),
  primaryDepthM: +((D_WALL - C) * VS).toFixed(4),
  primaryWallHeightM: +(PLATE * VS).toFixed(4),
  doorClearWidthM: +(25 * VS).toFixed(4),
  doorClearHeightM: +(33 * VS).toFixed(4),
  facilities: FACILITIES,
  tags: Object.freeze([
    'buildings_civic',
    'adventurer_guild',
    'brewhouse',
    'cellar',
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
    height: +(33 * VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 25,
    heightCells: 33,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_brewhouse_arched_portal',
      wall: 'south',
      cellX: MID_X,
      cellY: FLOOR1,
      cellZ: D_WALL,
      widthCells: 25,
      heightCells: 33,
      clearWidthM: +(25 * VS).toFixed(4),
      clearHeightM: +(33 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'west_cellar_barrel_arch',
      wall: 'west',
      cellX: A,
      cellY: FLOOR1,
      cellZ: 63,
      widthCells: 19,
      heightCells: 29,
      clearWidthM: +(19 * VS).toFixed(4),
      clearHeightM: +(29 * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - 8) * VS).toFixed(4),
    +((D_WALL - C - 8) * VS).toFixed(4),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'east_l_oak_brewhouse_stair_1f_to_2f',
      fromRoom: 'ground_cellar_brewhouse_1f',
      toRoom: 'upper_malt_tasting_loft_2f',
      clearWidthM: +(14 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  hearth: HEARTH_FACILITY,
  smokeFlue: Object.freeze({
    id: 'north_mash_tun_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toLocalX(48), y: toLocalY(6), z: toLocalZ(15.5) }),
    outlet: Object.freeze({ x: toLocalX(48), y: toLocalY(FLUE.topY), z: toLocalZ(15.5) }),
  }),
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_cellar_brewhouse_1f',
      name: '一层红铜糖化酿酒大厅与地窖橡木桶架',
      floor: 1,
      floorY: FLOOR1_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 4), y: FLOOR1_M, z: toLocalZ(C + 4) }),
        max: Object.freeze({ x: toLocalX(B - 4), y: FLOOR2_M, z: toLocalZ(D_WALL - 4) }),
      }),
    }),
    Object.freeze({
      id: 'upper_malt_tasting_loft_2f',
      name: '二层麦芽烘干仓储与品酒验收阁楼',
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
    id: 'brewhouse_oak_door',
    node: FRONT_DOOR_NODE,
    kind: 'hinged_door',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(65), toLocalY(3), toLocalZ(D_WALL - 2)]),
    minAngleRad: 0,
    maxAngleRad: 1.55,
    speedRadPerSec: 1.7,
  }),
  Object.freeze({
    id: 'brewhouse_barrel_sign',
    node: BARREL_SIGN_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(43), toLocalZ(D_WALL + 7)]),
    amplitudeRad: 0.14,
    speedRadPerSec: 1.6,
  }),
  Object.freeze({
    id: 'brewhouse_kiln_vane',
    node: KILN_VANE_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(LOUVER_TOP + 1), toLocalZ(MID_Z)]),
    speedRadPerSec: 0.44,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'guild_cellar_brewhouse_hall',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({
    kind: 'brewhouse_cask_cellar',
    slots: 24,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_brewhouse_portal',
      kind: 'portal',
      position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL - 8) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_copper_mash_tun',
      kind: 'station',
      position: Object.freeze({ x: toLocalX(54), y: FLOOR1_M, z: toLocalZ(42) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(54), y: FLOOR1_M, z: toLocalZ(52) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(54), y: FLOOR1_M, z: toLocalZ(42) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(56), y: FLOOR1_M, z: toLocalZ(54) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_barrel_sign',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + 8) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + 14) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + 8) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + 14) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_cellar_racks',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(36), y: FLOOR1_M, z: toLocalZ(82) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: FLOOR1_M, z: toLocalZ(82) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(36), y: FLOOR1_M, z: toLocalZ(82) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(48), y: FLOOR1_M, z: toLocalZ(82) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_malt_loft_bins',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(36), y: FLOOR2_M, z: toLocalZ(64) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: FLOOR2_M, z: toLocalZ(64) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(36), y: FLOOR2_M, z: toLocalZ(64) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(48), y: FLOOR2_M, z: toLocalZ(68) }) }),
      facingDeg: 270,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'south_brewhouse_portal',
      kind: 'door',
      node: FRONT_DOOR_NODE,
      socket: 'sock_south_brewhouse_portal',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 16), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'copper_mash_tun_station',
      kind: 'station',
      domain: 'cellar_brewing',
      socket: 'sock_copper_mash_tun',
      at: Object.freeze([toLocalX(54), toLocalY(FLOOR1 + 14), toLocalZ(34)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'barrel_sign_lantern',
      kind: 'control',
      node: BARREL_SIGN_NODE,
      socket: 'sock_barrel_sign',
      at: Object.freeze([toLocalX(MID_X), toLocalY(40), toLocalZ(D_WALL + 7)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'cellar_fermentation_racks',
      kind: 'storage',
      socket: 'sock_cellar_racks',
      accepts: Object.freeze(['ale_cask', 'hop_bale', 'yeast_jar', 'oak_bung']),
      slots: 12,
      at: Object.freeze([toLocalX(28), toLocalY(FLOOR1 + 10), toLocalZ(82)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'malt_loft_grain_bins',
      kind: 'storage',
      socket: 'sock_malt_loft_bins',
      accepts: Object.freeze(['roasted_malt', 'barley_sack', 'honey_keg', 'spice_pouch']),
      slots: 12,
      at: Object.freeze([toLocalX(30), toLocalY(FLOOR2 + 8), toLocalZ(64)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

// Cellar Stone, Red-Copper Mash Tun, Kiln Brick, Oak Barrels, Warm Plaster & Terracotta Roof Palette
const PAL = Object.freeze({
  plinthDark: 0x484d52,
  stoneA: 0x6b7178,
  stoneB: 0x7d838a,
  quoinLight: 0x9ca2a8,
  flagstoneA: 0x70757a,
  flagstoneB: 0x5c6166,
  brickKiln: 0x8f4332,
  brickDark: 0x733426,
  plasterWarm: 0xe8dec9,
  plasterShade: 0xd4c9b2,
  timberDark: 0x422c1d,
  timberMid: 0x69472c,
  plankOak: 0x8c633e,
  barrelOak: 0x7d5533,
  maltGold: 0xd9b05b,
  tileMain: 0x9e442f,
  tileAlt: 0x873826,
  tileRidge: 0x6e2c1d,
  copperBright: 0xc97338,
  copperAged: 0xa65826,
  ironDark: 0x2c3036,
  bannerBurgundy: 0x7d262b,
  bannerAmber: 0xc78930,
  windowWarm: 0xffd27a,
  lanternWarm: 0xffe296,
  brewEmber: 0xff6b22,
});

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

function cellarStone(x, y, z) {
  const h = ((x >> 3) + (y >> 2) + (z >> 3)) % 3;
  if (h === 0) return PAL.stoneA;
  if (h === 1) return PAL.stoneB;
  return PAL.quoinLight;
}

function flagstoneFloor(x, _y, z) {
  return (((x >> 3) + (z >> 3)) & 1) === 0 ? PAL.flagstoneA : PAL.flagstoneB;
}

function roofTile(x, _y, z) {
  return (((x >> 3) + (z >> 2)) & 1) === 0 ? PAL.tileMain : PAL.tileAlt;
}

function oakPlank(_x, _y, z) {
  return ((z >> 2) & 1) === 0 ? PAL.plankOak : shadeColorHex(PAL.plankOak, 0.92);
}

/**
 * 1. Grounded Semi-Cellar Stone Plinth, Exterior Cask Apron, Half-Timber Loft, Chimney & Roof.
 */
function buildBrewhouseShellAndRoof(g) {
  // Continuous grounded stone cellar apron (`gy = 0..2`, `bufMinY = 0`)
  g.box(A - 6, 0, C - 6, B + 4, 1, D_WALL + 12, PAL.plinthDark);
  g.box(A - 6, 2, C - 6, B + 4, 2, D_WALL + 12, flagstoneFloor);

  // Exterior oak ale barrels stacked along South-East apron (clear of portal x = 65..89)
  for (const bx of [104, 114, 124]) {
    g.box(bx, 3, D_WALL + 2, bx + 7, 11, D_WALL + 9, PAL.barrelOak);
    g.box(bx, 5, D_WALL + 2, bx + 7, 5, D_WALL + 9, PAL.ironDark, MAT_METAL);
    g.box(bx, 9, D_WALL + 2, bx + 7, 9, D_WALL + 9, PAL.ironDark, MAT_METAL);
  }
  g.box(24, 3, D_WALL + 2, 34, 10, D_WALL + 9, PAL.barrelOak);
  g.box(24, 6, D_WALL + 2, 34, 6, D_WALL + 9, PAL.ironDark, MAT_METAL);

  // 1F Heavy Dressed-Stone Semi-Cellar Walls (`y = 3..FLOOR2`, 4 voxels thick)
  g.box(A, 3, C, B, FLOOR2, C + 3, cellarStone);
  g.box(A, 3, D_WALL - 3, B, FLOOR2, D_WALL, cellarStone);
  g.box(A, 3, C, A + 3, FLOOR2, D_WALL, cellarStone);
  g.box(B - 3, 3, C, B, FLOOR2, D_WALL, cellarStone);

  // Corner alternating stone quoins
  for (const [qx0, qz0, qx1, qz1] of [
    [A - 1, C - 1, A + 3, C + 3],
    [B - 3, C - 1, B + 1, C + 3],
    [A - 1, D_WALL - 3, A + 3, D_WALL + 1],
    [B - 3, D_WALL - 3, B + 1, D_WALL + 1],
  ]) {
    for (let y = 4; y <= FLOOR2 - 2; y += 8) {
      g.box(qx0, y, qz0, qx1, y + 3, qz1, PAL.quoinLight);
    }
  }

  // 2F Jettied Warm-Plaster & Dark-Oak Half-Timber Malt Loft (`y = FLOOR2 + 1..PLATE`)
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + 3, PAL.plasterWarm);
  g.box(A, FLOOR2 + 1, D_WALL - 3, B, PLATE, D_WALL, PAL.plasterWarm);
  g.box(A, FLOOR2 + 1, C, A + 3, PLATE, D_WALL, PAL.plasterWarm);
  g.box(B - 3, FLOOR2 + 1, C, B, PLATE, D_WALL, PAL.plasterWarm);

  // Jettied timber belt courses & vertical studs
  for (const by of [FLOOR2 - 1, PLATE - 2]) {
    g.box(A - 2, by, C - 2, B + 2, by + 2, C + 1, PAL.timberDark);
    g.box(A - 2, by, D_WALL - 1, B + 2, by + 2, D_WALL + 2, PAL.timberDark);
    g.box(A - 2, by, C - 2, A + 1, by + 2, D_WALL + 2, PAL.timberDark);
    g.box(B - 1, by, C - 2, B + 2, by + 2, D_WALL + 2, PAL.timberDark);
  }
  for (let tx = A + 16; tx <= B - 16; tx += 18) {
    g.box(tx, FLOOR2 + 1, C - 1, tx + 2, PLATE, C + 1, PAL.timberDark);
    g.box(tx, FLOOR2 + 1, D_WALL - 1, tx + 2, PLATE, D_WALL + 1, PAL.timberDark);
  }
  for (let tz = C + 16; tz <= D_WALL - 16; tz += 18) {
    g.box(A - 1, FLOOR2 + 1, tz, A + 1, PLATE, tz + 2, PAL.timberDark);
    g.box(B - 1, FLOOR2 + 1, tz, B + 1, PLATE, tz + 2, PAL.timberDark);
  }

  // South Stone-Arched Brewhouse Portico (`x = 58..96`, `z = D_WALL + 1..D_WALL + 9`)
  g.box(58, 3, D_WALL + 6, 62, 43, D_WALL + 9, cellarStone);
  g.box(92, 3, D_WALL + 6, 96, 43, D_WALL + 9, cellarStone);
  g.box(56, 44, D_WALL - 1, 98, 47, D_WALL + 10, PAL.timberDark);
  for (let py = 0; py <= 8; py++) {
    const hw = Math.max(0, 20 - py * 2);
    g.box(MID_X - hw, 48 + py, D_WALL, MID_X + hw, 48 + py, D_WALL + 9, roofTile);
  }

  // Tall North Brick-and-Stone Mash-Tun Exhaust Chimney (`x = 42..54`, `z = 12..21`)
  g.box(42, 0, 12, 54, 44, 21, PAL.brickKiln);
  g.box(43, 45, 12, 53, CHIMNEY_TOP, 20, PAL.brickDark);
  g.box(42, CHIMNEY_TOP - 2, 11, 54, CHIMNEY_TOP, 21, PAL.quoinLight);
  g.clearBox(44, 3, 15, 52, 18, 22);
  g.clearBox(FLUE.x0, 12, FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
  // Brick hearth firebox embers grounded directly on `y = 2` (`y = 3..8`)
  g.box(45, 3, 16, 51, 6, 20, PAL.ironDark, MAT_METAL);
  g.box(46, 6, 16, 50, 8, 19, PAL.brewEmber, MAT_LAMP);

  // Steep Terracotta Gable Roof (ridge along X at z = MID_Z = 61)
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
    if (zN >= C - ov) g.box(A - ov, yBot, zN, B + ov, yBot + 2, zN, roofTile);
    if (zS <= D_WALL + ov) g.box(A - ov, yBot, zS, B + ov, yBot + 2, zS, roofTile);
  }
  g.box(A - ov, RIDGE_Y + 1, MID_Z - 1, B + ov, RIDGE_Y + 3, MID_Z + 1, PAL.tileRidge);

  // Rooftop Malt-Kiln Ventilation Louver Hood (`y = RIDGE_Y - 2..LOUVER_TOP`)
  g.box(MID_X - 11, RIDGE_Y - 2, MID_Z - 9, MID_X + 11, RIDGE_Y + 4, MID_Z + 9, PAL.timberDark);
  g.box(MID_X - 7, RIDGE_Y + 5, MID_Z - 5, MID_X + 7, LOUVER_TOP - 2, MID_Z + 5, PAL.lanternWarm, MAT_LAMP);
  for (const [cx, cz] of [
    [MID_X - 9, MID_Z - 7], [MID_X + 9, MID_Z - 7],
    [MID_X - 9, MID_Z + 7], [MID_X + 9, MID_Z + 7],
  ]) {
    g.box(cx - 1, RIDGE_Y + 5, cz - 1, cx + 1, LOUVER_TOP - 2, cz + 1, PAL.timberMid);
  }
  g.box(MID_X - 12, LOUVER_TOP - 1, MID_Z - 10, MID_X + 12, LOUVER_TOP, MID_Z + 10, roofTile);
  g.box(MID_X - 6, LOUVER_TOP + 1, MID_Z - 5, MID_X + 6, LOUVER_TOP + 1, MID_Z + 5, PAL.copperAged, MAT_METAL);

  // Re-clear North brick chimney flue cleanly through roof slope
  g.clearBox(FLUE.x0, 12, FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
}

/**
 * 2. True Portals (`g.clearBox`), 2F Malt Loft Floor & Continuous 1:2 Two-Flight Oak Staircase.
 */
function buildPortalsFloorAndStair(g) {
  // Carve South Main Brewhouse Portal (`x = 65..89`, `y = 3..35`, 2.00m x 2.64m, zero glass)
  g.clearBox(65, 3, D_WALL - 4, 89, 35, D_WALL + 4);
  g.box(63, 3, D_WALL - 3, 64, 35, D_WALL + 2, PAL.quoinLight);
  g.box(90, 3, D_WALL - 3, 91, 35, D_WALL + 2, PAL.quoinLight);
  g.box(63, 36, D_WALL - 3, 91, 38, D_WALL + 2, PAL.quoinLight);

  // Carve West Cellar Barrel-Loading Arch (`z = 54..72`, `y = 3..31`, 1.52m x 2.32m, zero glass)
  g.clearBox(A - 4, 3, 54, A + 4, 31, 72);
  g.box(A - 1, 3, 52, A + 3, 31, 53, PAL.quoinLight);
  g.box(A - 1, 3, 73, A + 3, 31, 74, PAL.quoinLight);
  g.box(A - 1, 32, 52, A + 3, 34, 74, PAL.timberDark);

  // 2F Malt-Drying & Tasting Loft Floor Slab (`gy = 40..41`, `floor2Top = 41`)
  g.box(A + 4, FLOOR2 - 1, C + 4, B - 4, FLOOR2, D_WALL - 4, oakPlank);

  // --- Continuous 1:2 Walkable L-Shaped Oak Staircase (`1F y = 2 -> 2F y = 41`) ---
  // Carve 2F stairwell opening flush with East/North walls (`x = 130`, `z = 22`) & top step (`x = 77..78`)
  g.clearBox(116, FLOOR2 - 3, 22, 130, FLOOR2 + 34, 75);
  g.clearBox(79, FLOOR2 - 3, 22, 117, FLOOR2 + 34, 36);

  // Flight 1A: climbing North along East interior wall (`x = 117..130`, 14 voxels = 1.12m wide)
  // 19 steps (2-voxel tread, 1-voxel rise): topY = 3..21, z = 74 down to z = 37
  for (let i = 0; i < 19; i++) {
    const topY = 3 + i;
    const z1 = 74 - i * 2;
    const z0 = z1 - 1;
    g.box(117, Math.max(3, topY - 2), z0, 130, topY, z1, PAL.plankOak);
  }
  g.box(117, 3, 37, 118, 20, 74, PAL.timberDark);
  g.box(129, 3, 37, 130, 20, 74, PAL.timberDark);

  // Mid-landing at NE corner (`x = 117..130`, `z = 22..36`, `topY = 21`)
  g.box(117, 19, 22, 130, 21, 36, oakPlank);
  g.box(117, 3, 22, 119, 20, 24, PAL.timberDark);
  g.box(117, 3, 34, 119, 20, 36, PAL.timberDark);
  g.box(128, 3, 22, 130, 20, 24, PAL.timberDark);

  // Flight 1B: turning West along North interior wall (`z = 22..36`, 15 voxels = 1.20m wide)
  // 20 steps (2-voxel tread, 1-voxel rise): topY = 22..41, x = 116 down to x = 77 (flush with 2F slab `x = 24..78`)
  for (let j = 0; j < 20; j++) {
    const topY = 22 + j;
    const x1 = 116 - j * 2;
    const x0 = x1 - 1;
    g.box(x0, Math.max(3, topY - 2), 22, x1, topY, 36, PAL.plankOak);
  }
  g.box(96, 3, 22, 98, 30, 24, PAL.timberDark);
  g.box(96, 3, 34, 98, 30, 36, PAL.timberDark);
  g.box(77, 3, 22, 79, 40, 24, PAL.timberDark);
  g.box(77, 3, 34, 79, 40, 36, PAL.timberDark);

  // 2F stairwell oak guardrail (leaving top exit `x = 24..78, z = 22..36` unobstructed)
  g.box(115, FLOOR2 + 1, 37, 116, FLOOR2 + 10, 75, PAL.timberMid);
  g.box(79, FLOOR2 + 1, 37, 115, FLOOR2 + 10, 38, PAL.timberMid);
}

/**
 * 3. Red-Copper Mash-Tun Kettle, Oak Barrel Racks, Malt Bins, Nocturnal Lanterns & Kinetics.
 */
function buildBrewhousePropsLightingAndKinetics(g, panesRaw, clothRaw) {
  // 1F Burnished Red-Copper Mash-Tun Boiling Kettle over Brick Stove (`x = 46..62`, `z = 26..40`)
  g.box(46, 3, 26, 62, 10, 40, PAL.brickKiln);
  g.box(50, 4, 39, 58, 8, 41, PAL.brewEmber, MAT_LAMP);
  g.box(47, 11, 27, 61, 22, 39, PAL.copperBright, MAT_METAL);
  g.box(49, 23, 29, 59, 28, 37, PAL.copperAged, MAT_METAL);
  // Copper steam pipe connecting kettle dome cleanly into North brick chimney
  g.box(52, 26, 20, 56, 29, 29, PAL.copperAged, MAT_METAL);

  // 1F Cellar Iron-Hooped Oak Fermentation Barrel Racks (`x = 24..36`, `z = 76..94`)
  g.box(24, 3, 76, 36, 12, 94, PAL.timberDark);
  g.box(25, 6, 78, 35, 14, 84, PAL.barrelOak);
  g.box(25, 6, 86, 35, 14, 92, PAL.barrelOak);
  g.box(25, 15, 81, 35, 22, 89, PAL.barrelOak);

  // 2F Golden Malt-Drying Bins (`x = 24..36`, `z = 54..74`) & Brewer's Tasting Table (`x = 56..80`, `z = 62..74`)
  g.box(24, FLOOR2 + 1, 54, 36, FLOOR2 + 9, 74, PAL.timberMid);
  g.box(26, FLOOR2 + 9, 56, 34, FLOOR2 + 10, 72, PAL.maltGold);
  g.box(56, FLOOR2 + 1, 62, 80, FLOOR2 + 10, 74, PAL.timberDark);
  g.box(55, FLOOR2 + 10, 61, 81, FLOOR2 + 11, 75, PAL.plankOak);
  g.box(67, FLOOR2 + 12, 67, 68, FLOOR2 + 14, 68, PAL.lanternWarm, MAT_LAMP);

  // Nocturnal Portico Tavern Lanterns & 2F Interior Sconces (anchored into solid stone/plaster)
  for (const [lx, ly, lz] of [
    [60, 22, D_WALL + 10],
    [94, 22, D_WALL + 10],
    [60, FLOOR2 + 18, D_WALL - 4],
    [94, FLOOR2 + 18, D_WALL - 4],
  ]) {
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 2, lz + 1, PAL.ironDark, MAT_METAL);
    g.box(lx, ly, lz, lx, ly + 1, lz, PAL.lanternWarm, MAT_LAMP);
  }

  // Named Kinetic Submeshes baked cleanly as dedicated material buffers
  // 1. Open South Iron-Banded Oak Brewhouse Door leaf parked inside west jamb
  g.box(63, 3, D_WALL - 16, 65, 34, D_WALL - 4, PAL.plankOak, FRONT_DOOR_NODE);
  // 2. Carved Oak-Barrel & Copper-Mug Guild Signboard suspended under portico lintel (`y = 37..43`, touches `y = 44`)
  g.box(MID_X - 1, 41, D_WALL + 6, MID_X + 1, 43, D_WALL + 8, PAL.ironDark, BARREL_SIGN_NODE);
  g.box(MID_X - 5, 37, D_WALL + 6, MID_X + 5, 41, D_WALL + 8, PAL.barrelOak, BARREL_SIGN_NODE);
  // 3. Burnished Copper Kiln Weathervane atop rooftop louver hood (`y = LOUVER_TOP + 2..LOUVER_TOP + 9`)
  g.box(MID_X, LOUVER_TOP + 2, MID_Z, MID_X + 1, LOUVER_TOP + 9, MID_Z + 1, PAL.copperBright, KILN_VANE_NODE);
  g.box(MID_X - 4, LOUVER_TOP + 6, MID_Z, MID_X + 5, LOUVER_TOP + 7, MID_Z + 1, PAL.copperBright, KILN_VANE_NODE);

  const addNSWin = (cx, y0, y1, zWall, sign) => {
    g.clearBox(cx - 5, y0, zWall - 3, cx + 5, y1, zWall + 3);
    g.box(cx - 6, y0 - 1, zWall - 2, cx + 6, y0 - 1, zWall + 2, PAL.quoinLight);
    g.box(cx - 6, y1 + 1, zWall - 2, cx + 6, y1 + 2, zWall + 2, PAL.timberDark);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY((y0 + y1) * 0.5), toLocalZ(zWall)]),
        size: Object.freeze([+(10 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? 0 : Math.PI, 0]),
        tint: PAL.windowWarm,
        emissive: 0.54,
      })
    );
  };

  const addEWWin = (xWall, y0, y1, cz, sign) => {
    g.clearBox(xWall - 3, y0, cz - 5, xWall + 3, y1, cz + 5);
    g.box(xWall - 2, y0 - 1, cz - 6, xWall + 2, y0 - 1, cz + 6, PAL.quoinLight);
    g.box(xWall - 2, y1 + 1, cz - 6, xWall + 2, y1 + 2, cz + 6, PAL.timberDark);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(xWall), toLocalY((y0 + y1) * 0.5), toLocalZ(cz)]),
        size: Object.freeze([+(10 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        tint: PAL.windowWarm,
        emissive: 0.5,
      })
    );
  };

  // 12 Exterior 1F & 2F Brewhouse Windows (strictly clear of South door, West barrel arch & North chimney)
  addNSWin(42, 16, 28, D_WALL - 1, 1);
  addNSWin(112, 16, 28, D_WALL - 1, 1);
  addNSWin(42, 54, 66, D_WALL - 1, 1);
  addNSWin(77, 54, 66, D_WALL - 1, 1);
  addNSWin(112, 54, 66, D_WALL - 1, 1);
  addNSWin(98, 16, 28, C + 1, -1);
  addNSWin(77, 54, 66, C + 1, -1);
  addNSWin(110, 54, 66, C + 1, -1);
  addEWWin(B - 1, 16, 28, 61, 1);
  addEWWin(B - 1, 54, 66, 61, 1);
  addEWWin(A + 1, 54, 66, 40, -1);
  addEWWin(A + 1, 54, 66, 82, -1);

  // 2 Rooftop Kiln Louver Warm Panes
  panesRaw.push(
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X), toLocalY(LOUVER_TOP - 4), toLocalZ(MID_Z + 7)]),
      size: Object.freeze([0.88, 0.56]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.lanternWarm,
      emissive: 0.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X), toLocalY(LOUVER_TOP - 4), toLocalZ(MID_Z - 7)]),
      size: Object.freeze([0.88, 0.56]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: PAL.lanternWarm,
      emissive: 0.6,
    })
  );

  // 4 Brewers' Guild Burgundy & Amber Banners (`clothParts`, strict `pin: 'top'`)
  for (const [bx, by, bz, tint, phase] of [
    [60, 42, D_WALL + 10, PAL.bannerBurgundy, 0.4],
    [94, 42, D_WALL + 10, PAL.bannerAmber, 1.3],
    [32, 66, D_WALL + 2, PAL.bannerAmber, 2.2],
    [122, 66, D_WALL + 2, PAL.bannerBurgundy, 3.0],
  ]) {
    clothRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(bx), toLocalY(by), toLocalZ(bz)]),
        size: Object.freeze([0.46, 1.32]),
        rotation: Object.freeze([0, 0, 0]),
        pin: 'top',
        tint,
        amplitude: 0.09,
        frequency: 1.8,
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
  const targets = new Set([FRONT_DOOR_NODE, BARREL_SIGN_NODE, KILN_VANE_NODE]);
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

  buildBrewhouseShellAndRoof(g);
  buildPortalsFloorAndStair(g);
  buildBrewhousePropsLightingAndKinetics(g, panesRaw, clothRaw);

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
