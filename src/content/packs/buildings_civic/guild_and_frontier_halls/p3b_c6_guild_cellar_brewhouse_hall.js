/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p3b_c6_guild_cellar_brewhouse_hall.js
 * Phase 3 Wave P3B24 / Unified Variant B 0.0625m Architectural Upgrade:
 * `c6_guild_cellar_brewhouse_hall` (Cellar Brewhouse Hall / 地窖酿酒坊大厅)
 *
 * Frontier Guild Cellar Brewhouse Hall Architecture (6.25cm micro-voxel craft):
 *  1. Preserves the signature dressed-stone semi-cellar plinth with exterior oak barrel racks,
 *     burnished red-copper mash-tun boiling kettle over a brick brewing hearth, iron-hooped
 *     fermentation cask racks, tall north brick-and-stone exhaust chimney with continuous hollow
 *     vertical flue, jettied half-timber 2F malt-drying and tasting loft, steep terracotta gable
 *     roof with rooftop malt-kiln louver hood, and carved oak-barrel guild signboard.
 *  2. Upgraded to VS = 0.0625m (S = 1.28) with VoxelV3SurfaceCraft `paint()` material textures
 *     and ArchitecturalRelief (`wallFrame`, `steppedPier`, `archRing`) sculptural piers, stone
 *     relieving arches, molded sills, timber mullions, eaves rafters, and corbelled chimney crown.
 *  3. Maintains `levels_disconnected = 0`: unobstructed South stone-arched main brewhouse portal
 *     and West cellar barrel-loading arch via `g.clearBox` (zero glass in passage), continuous
 *     1:2 walkable two-flight L-shaped solid oak staircase linking 1F (`+0.1875m`) to 2F
 *     (`+3.25m`), 14 warm-lit `glassPanes`, 4 `clothParts` (`pin: 'top'`), 3 named `kineticParts`,
 *     and full top-level static exports passing `readAtomicSpec(entry)` without invoking `build()`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_guild_cellar_brewhouse_hall';

const VS = 0.0625;
const W = 196;
const H = 166;
const D = 164;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;
const toLocalX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toLocalY = (gy) => +(gy * VS).toFixed(4);
const toLocalZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

// Main Brewhouse Hall Footprint (scaled x1.28 from 20..134, 18..104)
const A = 26;
const B = 172;
const C = 23;
const D_WALL = 133;
const MID_X = 99;
const MID_Z = 78;

const FLOOR1 = 3; // +0.1875m 1F copper mash-tun brewhouse & cellar hall
const FLOOR2 = 52; // +3.25m 2F malt-drying & tasting loft
const PLATE = 102; // +6.375m terracotta roof eaves plate
const RIDGE_Y = 136; // +8.50m steep gable roof ridge
const LOUVER_TOP = 151; // +9.4375m rooftop malt-kiln ventilation hood top
const CHIMNEY_TOP = 156; // +9.75m tall north brick-and-stone brewhouse chimney

// North brick mash-tun hearth hollow vertical exhaust flue
const FLUE = Object.freeze({ x0: 59, x1: 64, z0: 18, z1: 22, topY: CHIMNEY_TOP + 2 });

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
  positionMeters: Object.freeze([toLocalX(61), toLocalY(8), toLocalZ(31)]),
  flueExitMeters: Object.freeze([toLocalX(61.5), toLocalY(FLUE.topY), toLocalZ(20)]),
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
  doorClearWidthM: +(33 * VS).toFixed(4),
  doorClearHeightM: +(42 * VS).toFixed(4),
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
    width: +(33 * VS).toFixed(4),
    height: +(42 * VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: 33,
    heightCells: 42,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_brewhouse_arched_portal',
      wall: 'south',
      cellX: MID_X,
      cellY: FLOOR1,
      cellZ: D_WALL,
      widthCells: 33,
      heightCells: 42,
      clearWidthM: +(33 * VS).toFixed(4),
      clearHeightM: +(42 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'west_cellar_barrel_arch',
      wall: 'west',
      cellX: A,
      cellY: FLOOR1,
      cellZ: 81,
      widthCells: 25,
      heightCells: 37,
      clearWidthM: +(25 * VS).toFixed(4),
      clearHeightM: +(37 * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - 10) * VS).toFixed(4),
    +((D_WALL - C - 10) * VS).toFixed(4),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'east_l_oak_brewhouse_stair_1f_to_2f',
      fromRoom: 'ground_cellar_brewhouse_1f',
      toRoom: 'upper_malt_tasting_loft_2f',
      clearWidthM: +(18 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  hearth: HEARTH_FACILITY,
  smokeFlue: Object.freeze({
    id: 'north_mash_tun_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toLocalX(61.5), y: toLocalY(8), z: toLocalZ(20) }),
    outlet: Object.freeze({ x: toLocalX(61.5), y: toLocalY(FLUE.topY), z: toLocalZ(20) }),
  }),
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_cellar_brewhouse_1f',
      name: '一层红铜糖化酿酒大厅与地窖橡木桶架',
      floor: 1,
      floorY: FLOOR1_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 5), y: FLOOR1_M, z: toLocalZ(C + 5) }),
        max: Object.freeze({ x: toLocalX(B - 5), y: FLOOR2_M, z: toLocalZ(D_WALL - 5) }),
      }),
    }),
    Object.freeze({
      id: 'upper_malt_tasting_loft_2f',
      name: '二层麦芽烘干仓储与品酒验收阁楼',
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
    id: 'brewhouse_oak_door',
    node: FRONT_DOOR_NODE,
    kind: 'hinged_door',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(83), toLocalY(4), toLocalZ(D_WALL - 3)]),
    minAngleRad: 0,
    maxAngleRad: 1.55,
    speedRadPerSec: 1.7,
  }),
  Object.freeze({
    id: 'brewhouse_barrel_sign',
    node: BARREL_SIGN_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(55), toLocalZ(D_WALL + 9)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + 13) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL - 10) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_copper_mash_tun',
      kind: 'station',
      position: Object.freeze({ x: toLocalX(69), y: FLOOR1_M, z: toLocalZ(54) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(69), y: FLOOR1_M, z: toLocalZ(67) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(69), y: FLOOR1_M, z: toLocalZ(54) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(72), y: FLOOR1_M, z: toLocalZ(69) }) }),
      facingDeg: 0,
    }),
    Object.freeze({
      id: 'sock_barrel_sign',
      kind: 'control',
      position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + 10) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + 18) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + 10) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + 18) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_cellar_racks',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(46), y: FLOOR1_M, z: toLocalZ(105) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(59), y: FLOOR1_M, z: toLocalZ(105) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: FLOOR1_M, z: toLocalZ(105) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(61), y: FLOOR1_M, z: toLocalZ(105) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_malt_loft_bins',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(46), y: FLOOR2_M, z: toLocalZ(82) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(59), y: FLOOR2_M, z: toLocalZ(82) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: FLOOR2_M, z: toLocalZ(82) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(61), y: FLOOR2_M, z: toLocalZ(87) }) }),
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
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 20), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'copper_mash_tun_station',
      kind: 'station',
      domain: 'cellar_brewing',
      socket: 'sock_copper_mash_tun',
      at: Object.freeze([toLocalX(69), toLocalY(FLOOR1 + 18), toLocalZ(44)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'barrel_sign_lantern',
      kind: 'control',
      node: BARREL_SIGN_NODE,
      socket: 'sock_barrel_sign',
      at: Object.freeze([toLocalX(MID_X), toLocalY(51), toLocalZ(D_WALL + 9)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'cellar_fermentation_racks',
      kind: 'storage',
      socket: 'sock_cellar_racks',
      accepts: Object.freeze(['ale_cask', 'hop_bale', 'yeast_jar', 'oak_bung']),
      slots: 12,
      at: Object.freeze([toLocalX(36), toLocalY(FLOOR1 + 13), toLocalZ(105)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'malt_loft_grain_bins',
      kind: 'storage',
      socket: 'sock_malt_loft_bins',
      accepts: Object.freeze(['roasted_malt', 'barley_sack', 'honey_keg', 'spice_pouch']),
      slots: 12,
      at: Object.freeze([toLocalX(38), toLocalY(FLOOR2 + 10), toLocalZ(82)]),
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

function makeTextures() {
  const stoneA = paint('ashlar', PAL.stoneA);
  const stoneB = paint('ashlar', PAL.stoneB);
  const quoinLight = paint('ashlar', PAL.quoinLight);
  const plinthDark = paint('ashlar', PAL.plinthDark);
  const flagA = paint('ashlar', PAL.flagstoneA);
  const flagB = paint('ashlar', PAL.flagstoneB);
  const brickKiln = paint('ashlar', PAL.brickKiln);
  const brickDark = paint('ashlar', PAL.brickDark);
  const plasterWarm = paint('plaster', PAL.plasterWarm);
  const plasterShade = paint('plaster', PAL.plasterShade);
  const timberDark = paint('timber', PAL.timberDark);
  const timberMid = paint('timber', PAL.timberMid);
  const plankOak = paint('timber', PAL.plankOak);
  const barrelOak = paint('timber', PAL.barrelOak);
  const maltGold = paint('plaster', PAL.maltGold);
  const tileMain = paint('tile', PAL.tileMain);
  const tileAlt = paint('tile', PAL.tileAlt);
  const tileRidge = paint('tile', PAL.tileRidge);
  const copperBright = paint('metal', PAL.copperBright);
  const copperAged = paint('metal', PAL.copperAged);
  const ironDark = paint('metal', PAL.ironDark);

  const cellarStone = (x, y, z) => {
    const h = ((x >> 4) + (y >> 3) + (z >> 4)) % 3;
    if (h === 0) return stoneA(x, y, z);
    if (h === 1) return stoneB(x, y, z);
    return quoinLight(x, y, z);
  };
  const flagstoneFloor = (x, y, z) => ((((x >> 3) + (z >> 3)) & 1) === 0 ? flagA(x, y, z) : flagB(x, y, z));
  const roofTile = (x, y, z) => ((((x >> 3) + (z >> 2)) & 1) === 0 ? tileMain(x, y, z) : tileAlt(x, y, z));
  const oakPlank = (x, y, z) => (((z >> 2) & 1) === 0 ? plankOak(x, y, z) : barrelOak(x, y, z));

  return {
    stoneA,
    stoneB,
    quoinLight,
    plinthDark,
    cellarStone,
    flagstoneFloor,
    brickKiln,
    brickDark,
    plasterWarm,
    plasterShade,
    timberDark,
    timberMid,
    plankOak,
    barrelOak,
    oakPlank,
    maltGold,
    tileMain,
    tileAlt,
    tileRidge,
    roofTile,
    copperBright,
    copperAged,
    ironDark,
  };
}

/**
 * 1. Grounded Semi-Cellar Stone Plinth, Exterior Cask Apron, Half-Timber Loft, Chimney & Roof.
 */
function buildBrewhouseShellAndRoof(g, tx, isLod1) {
  // Continuous grounded stone cellar apron (`gy = 0..3`, `bufMinY = 0`)
  g.box(A - 8, 0, C - 8, B + 5, 2, D_WALL + 15, tx.plinthDark);
  g.box(A - 8, FLOOR1, C - 8, B + 5, FLOOR1, D_WALL + 15, tx.flagstoneFloor);

  // Exterior oak ale barrels stacked along South-East apron (clear of portal x = 83..115)
  for (const bx of [133, 146, 159]) {
    g.box(bx, FLOOR1 + 1, D_WALL + 3, bx + 9, FLOOR1 + 11, D_WALL + 12, tx.barrelOak);
    g.box(bx, FLOOR1 + 3, D_WALL + 3, bx + 9, FLOOR1 + 4, D_WALL + 12, tx.ironDark, MAT_METAL);
    g.box(bx, FLOOR1 + 8, D_WALL + 3, bx + 9, FLOOR1 + 9, D_WALL + 12, tx.ironDark, MAT_METAL);
  }
  g.box(31, FLOOR1 + 1, D_WALL + 3, 44, FLOOR1 + 10, D_WALL + 12, tx.barrelOak);
  g.box(31, FLOOR1 + 5, D_WALL + 3, 44, FLOOR1 + 6, D_WALL + 12, tx.ironDark, MAT_METAL);

  // 1F Heavy Dressed-Stone Semi-Cellar Walls (`y = 4..FLOOR2`, 5 voxels thick)
  g.box(A, FLOOR1 + 1, C, B, FLOOR2, C + 4, tx.cellarStone);
  g.box(A, FLOOR1 + 1, D_WALL - 4, B, FLOOR2, D_WALL, tx.cellarStone);
  g.box(A, FLOOR1 + 1, C, A + 4, FLOOR2, D_WALL, tx.cellarStone);
  g.box(B - 4, FLOOR1 + 1, C, B, FLOOR2, D_WALL, tx.cellarStone);

  // Corner alternating stone quoins & stepped foundation piers
  for (const [qx0, qz0, qx1, qz1] of [
    [A - 1, C - 1, A + 4, C + 4],
    [B - 4, C - 1, B + 1, C + 4],
    [A - 1, D_WALL - 4, A + 4, D_WALL + 1],
    [B - 4, D_WALL - 4, B + 1, D_WALL + 1],
  ]) {
    for (let y = 5; y <= FLOOR2 - 3; y += 10) {
      g.box(qx0, y, qz0, qx1, y + 4, qz1, tx.quoinLight);
    }
  }
  if (!isLod1) {
    const front1F = wallFrame(g, 'front', D_WALL);
    const rear1F = wallFrame(g, 'rear', C);
    const left1F = wallFrame(g, 'left', A);
    const right1F = wallFrame(g, 'right', B);
    for (const u of [A + 4, A + 44, B - 44, B - 4]) {
      steppedPier(front1F, { center: u, base: FLOOR1 + 1, spring: FLOOR2 - 2, half: 2, stone: tx.stoneB, trim: tx.quoinLight });
      steppedPier(rear1F, { center: u, base: FLOOR1 + 1, spring: FLOOR2 - 2, half: 2, stone: tx.stoneB, trim: tx.quoinLight });
    }
    for (const u of [C + 6, MID_Z - 24, D_WALL - 6]) {
      steppedPier(left1F, { center: u, base: FLOOR1 + 1, spring: FLOOR2 - 2, half: 2, stone: tx.stoneB, trim: tx.quoinLight });
    }
    for (const u of [C + 6, MID_Z - 24, MID_Z + 24, D_WALL - 6]) {
      steppedPier(right1F, { center: u, base: FLOOR1 + 1, spring: FLOOR2 - 2, half: 2, stone: tx.stoneB, trim: tx.quoinLight });
    }
    // Molded cellar plinth stringcourse
    g.box(A - 2, FLOOR1 + 1, C - 2, B + 2, FLOOR1 + 5, C, tx.plinthDark);
    g.box(A - 2, FLOOR1 + 1, D_WALL, B + 2, FLOOR1 + 5, D_WALL + 2, tx.plinthDark);
    g.box(A - 2, FLOOR1 + 1, C - 2, A, FLOOR1 + 5, D_WALL + 2, tx.plinthDark);
    g.box(B, FLOOR1 + 1, C - 2, B + 2, FLOOR1 + 5, D_WALL + 2, tx.plinthDark);
  }

  // 2F Jettied Warm-Plaster & Dark-Oak Half-Timber Malt Loft (`y = FLOOR2 + 1..PLATE`)
  g.box(A, FLOOR2 + 1, C, B, PLATE, C + 4, tx.plasterWarm);
  g.box(A, FLOOR2 + 1, D_WALL - 4, B, PLATE, D_WALL, tx.plasterWarm);
  g.box(A, FLOOR2 + 1, C, A + 4, PLATE, D_WALL, tx.plasterWarm);
  g.box(B - 4, FLOOR2 + 1, C, B, PLATE, D_WALL, tx.plasterWarm);

  // Jettied timber belt courses & vertical studs
  for (const by of [FLOOR2 - 2, PLATE - 3]) {
    g.box(A - 3, by, C - 3, B + 3, by + 3, C + 1, tx.timberDark);
    g.box(A - 3, by, D_WALL - 1, B + 3, by + 3, D_WALL + 3, tx.timberDark);
    g.box(A - 3, by, C - 3, A + 1, by + 3, D_WALL + 3, tx.timberDark);
    g.box(B - 1, by, C - 3, B + 3, by + 3, D_WALL + 3, tx.timberDark);
  }
  for (let gx = A + 20; gx <= B - 20; gx += 23) {
    g.box(gx, FLOOR2 + 1, C - 1, gx + 2, PLATE, C + 1, tx.timberDark);
    g.box(gx, FLOOR2 + 1, D_WALL - 1, gx + 2, PLATE, D_WALL + 1, tx.timberDark);
  }
  for (let gz = C + 20; gz <= D_WALL - 20; gz += 23) {
    g.box(A - 1, FLOOR2 + 1, gz, A + 1, PLATE, gz + 2, tx.timberDark);
    g.box(B - 1, FLOOR2 + 1, gz, B + 1, PLATE, gz + 2, tx.timberDark);
  }
  if (!isLod1) {
    const front2F = wallFrame(g, 'front', D_WALL);
    const rear2F = wallFrame(g, 'rear', C);
    const left2F = wallFrame(g, 'left', A);
    const right2F = wallFrame(g, 'right', B);
    front2F(A + 4, FLOOR2 + 2, 0, B - 4, FLOOR2 + 4, 2, tx.timberDark);
    front2F(A + 4, PLATE - 4, 0, B - 4, PLATE - 2, 2, tx.timberDark);
    rear2F(A + 4, FLOOR2 + 2, 0, B - 4, FLOOR2 + 4, 2, tx.timberDark);
    rear2F(A + 4, PLATE - 4, 0, B - 4, PLATE - 2, 2, tx.timberDark);
    left2F(C + 4, FLOOR2 + 2, 0, D_WALL - 4, FLOOR2 + 4, 2, tx.timberDark);
    right2F(C + 4, FLOOR2 + 2, 0, D_WALL - 4, FLOOR2 + 4, 2, tx.timberDark);
    // Corbelled jetty timber brackets supporting 2F overhang
    for (let bx = A + 10; bx <= B - 10; bx += 18) {
      g.box(bx, FLOOR2 - 6, D_WALL + 1, bx + 2, FLOOR2 - 3, D_WALL + 2, tx.timberMid);
      g.box(bx, FLOOR2 - 6, C - 2, bx + 2, FLOOR2 - 3, C - 1, tx.timberMid);
    }
  }

  // South Stone-Arched Brewhouse Portico (`x = 74..124`, `z = D_WALL + 1..D_WALL + 12`)
  g.box(74, FLOOR1 + 1, D_WALL + 8, 79, 55, D_WALL + 12, tx.cellarStone);
  g.box(119, FLOOR1 + 1, D_WALL + 8, 124, 55, D_WALL + 12, tx.cellarStone);
  if (!isLod1) {
    const porticoFrame = wallFrame(g, 'front', D_WALL + 10);
    steppedPier(porticoFrame, { center: 76, base: FLOOR1 + 1, spring: 54, half: 2, stone: tx.stoneA, trim: tx.quoinLight });
    steppedPier(porticoFrame, { center: 121, base: FLOOR1 + 1, spring: 54, half: 2, stone: tx.stoneA, trim: tx.quoinLight });
  }
  g.box(72, 56, D_WALL - 1, 126, 60, D_WALL + 13, tx.timberDark);
  for (let py = 0; py <= 10; py++) {
    const hw = Math.max(0, 26 - Math.round(py * 2.4));
    g.box(MID_X - hw, 61 + py, D_WALL, MID_X + hw, 61 + py, D_WALL + 12, tx.roofTile);
  }

  // Tall North Brick-and-Stone Mash-Tun Exhaust Chimney (`x = 54..69`, `z = 15..27`)
  g.box(54, 0, 15, 69, 56, 27, tx.brickKiln);
  g.box(55, 57, 15, 68, CHIMNEY_TOP, 26, tx.brickDark);
  g.box(53, CHIMNEY_TOP - 3, 14, 70, CHIMNEY_TOP, 27, tx.quoinLight);
  if (!isLod1) {
    // Corbelled chimney shoulders & stepped crown cap
    g.box(53, 54, 14, 70, 56, 27, tx.quoinLight);
    g.box(54, CHIMNEY_TOP - 6, 14, 69, CHIMNEY_TOP - 5, 27, tx.stoneB);
    g.box(55, CHIMNEY_TOP + 1, 15, 57, CHIMNEY_TOP + 3, 17, tx.quoinLight);
    g.box(66, CHIMNEY_TOP + 1, 15, 68, CHIMNEY_TOP + 3, 17, tx.quoinLight);
    g.box(55, CHIMNEY_TOP + 1, 24, 57, CHIMNEY_TOP + 3, 26, tx.quoinLight);
    g.box(66, CHIMNEY_TOP + 1, 24, 68, CHIMNEY_TOP + 3, 26, tx.quoinLight);
    g.box(54, CHIMNEY_TOP + 4, 14, 69, CHIMNEY_TOP + 5, 27, tx.ironDark, MAT_METAL);
  }
  g.clearBox(56, FLOOR1 + 1, 19, 67, 23, 28);
  g.clearBox(FLUE.x0, 15, FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
  // Brick hearth firebox embers grounded directly on `y = FLOOR1`
  g.box(58, FLOOR1 + 1, 20, 65, FLOOR1 + 5, 26, tx.ironDark, MAT_METAL);
  g.box(59, FLOOR1 + 5, 20, 64, FLOOR1 + 8, 25, PAL.brewEmber, MAT_LAMP);

  // Steep Terracotta Gable Roof (ridge along X at z = MID_Z = 78)
  for (let y = PLATE + 1; y <= RIDGE_Y; y++) {
    const t = (y - PLATE) / (RIDGE_Y - PLATE);
    const halfSpan = Math.max(0, Math.round((MID_Z - C) * (1 - t)));
    const z0 = MID_Z - halfSpan;
    const z1 = MID_Z + halfSpan;
    if (z0 <= z1) {
      g.box(A, y, z0, A + 4, y, z1, tx.plasterShade);
      g.box(B - 4, y, z0, B, y, z1, tx.plasterShade);
    }
  }
  const ov = 4;
  const maxHalfZ = MID_Z - C + ov;
  for (let dz = 0; dz <= maxHalfZ; dz++) {
    const frac = dz / (MID_Z - C);
    const yRoof = Math.round(RIDGE_Y - frac * (RIDGE_Y - PLATE));
    const yBot = Math.max(PLATE - 4, yRoof);
    const zN = MID_Z - dz;
    const zS = MID_Z + dz;
    if (zN >= C - ov) g.box(A - ov, yBot, zN, B + ov, yBot + 2, zN, tx.roofTile);
    if (zS <= D_WALL + ov) g.box(A - ov, yBot, zS, B + ov, yBot + 2, zS, tx.roofTile);
  }
  g.box(A - ov, RIDGE_Y + 1, MID_Z - 2, B + ov, RIDGE_Y + 4, MID_Z + 2, tx.tileRidge);
  if (!isLod1) {
    // Exposed timber eaves rafters & bargeboards
    for (let rx = A - 2; rx <= B + 2; rx += 10) {
      g.box(rx, PLATE - 5, C - ov, rx + 1, PLATE - 2, C, tx.timberDark);
      g.box(rx, PLATE - 5, D_WALL, rx + 1, PLATE - 2, D_WALL + ov, tx.timberDark);
    }
  }

  // Rooftop Malt-Kiln Ventilation Louver Hood (`y = RIDGE_Y - 3..LOUVER_TOP`)
  g.box(MID_X - 14, RIDGE_Y - 3, MID_Z - 12, MID_X + 14, RIDGE_Y + 5, MID_Z + 12, tx.timberDark);
  g.box(MID_X - 9, RIDGE_Y + 6, MID_Z - 7, MID_X + 9, LOUVER_TOP - 3, MID_Z + 7, PAL.lanternWarm, MAT_LAMP);
  for (const [cx, cz] of [
    [MID_X - 12, MID_Z - 9], [MID_X + 12, MID_Z - 9],
    [MID_X - 12, MID_Z + 9], [MID_X + 12, MID_Z + 9],
  ]) {
    g.box(cx - 1, RIDGE_Y + 6, cz - 1, cx + 1, LOUVER_TOP - 3, cz + 1, tx.timberMid);
  }
  g.box(MID_X - 15, LOUVER_TOP - 2, MID_Z - 13, MID_X + 15, LOUVER_TOP, MID_Z + 13, tx.roofTile);
  g.box(MID_X - 8, LOUVER_TOP + 1, MID_Z - 6, MID_X + 8, LOUVER_TOP + 1, MID_Z + 6, tx.copperAged, MAT_METAL);

  // Re-clear North brick chimney flue cleanly through roof slope
  g.clearBox(FLUE.x0, 15, FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
}

/**
 * 2. True Portals (`g.clearBox`), 2F Malt Loft Floor & Continuous 1:2 Two-Flight Oak Staircase.
 */
function buildPortalsFloorAndStair(g, tx, isLod1) {
  // Carve South Main Brewhouse Portal (`x = 83..115`, `y = 4..45`, 2.06m x 2.625m, zero glass)
  g.clearBox(83, FLOOR1 + 1, D_WALL - 5, 115, 45, D_WALL + 5);
  g.box(80, FLOOR1 + 1, D_WALL - 4, 82, 45, D_WALL + 2, tx.quoinLight);
  g.box(116, FLOOR1 + 1, D_WALL - 4, 118, 45, D_WALL + 2, tx.quoinLight);
  g.box(80, 46, D_WALL - 4, 118, 49, D_WALL + 2, tx.quoinLight);
  if (!isLod1) {
    const southPortal = wallFrame(g, 'front', D_WALL);
    archRing(southPortal, { center: MID_X, spring: 36, radius: 16, thickness: 3, depth: 3, stone: tx.quoinLight, joint: tx.stoneA, key: tx.plinthDark });
  }

  // Carve West Cellar Barrel-Loading Arch (`z = 69..93`, `y = 4..40`, 1.56m x 2.31m, zero glass)
  g.clearBox(A - 5, FLOOR1 + 1, 69, A + 5, 40, 93);
  g.box(A - 1, FLOOR1 + 1, 66, A + 4, 40, 68, tx.quoinLight);
  g.box(A - 1, FLOOR1 + 1, 94, A + 4, 40, 96, tx.quoinLight);
  g.box(A - 1, 41, 66, A + 4, 44, 96, tx.timberDark);
  if (!isLod1) {
    const westPortal = wallFrame(g, 'left', A);
    archRing(westPortal, { center: 81, spring: 32, radius: 12, thickness: 3, depth: 3, stone: tx.quoinLight, joint: tx.stoneA, key: tx.plinthDark });
  }

  // 2F Malt-Drying & Tasting Loft Floor Slab (`gy = 50..52`, `floor2Top = 52`)
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2, D_WALL - 5, tx.oakPlank);

  // --- Continuous 1:2 Walkable L-Shaped Oak Staircase (`1F y = 3 -> 2F y = 52`) ---
  // Carve 2F stairwell opening flush with East/North walls (`x = 167`, `z = 28`) & top step (`x = 100..101`)
  g.clearBox(149, FLOOR2 - 4, 28, 167, FLOOR2 + 44, 96);
  g.clearBox(102, FLOOR2 - 4, 28, 150, FLOOR2 + 44, 46);

  // Flight 1A: climbing North along East interior wall (`x = 150..167`, 18 voxels = 1.125m wide)
  // 24 steps (2-voxel tread, 1-voxel rise): topY = 4..27, z = 94 down to z = 47
  for (let i = 0; i < 24; i++) {
    const topY = FLOOR1 + 1 + i;
    const z1 = 94 - i * 2;
    const z0 = z1 - 1;
    g.box(150, Math.max(FLOOR1 + 1, topY - 2), z0, 167, topY, z1, tx.plankOak);
  }
  g.box(150, FLOOR1 + 1, 47, 152, 26, 94, tx.timberDark);
  g.box(165, FLOOR1 + 1, 47, 167, 26, 94, tx.timberDark);

  // Mid-landing at NE corner (`x = 150..167`, `z = 28..46`, `topY = 27`)
  g.box(150, 25, 28, 167, 27, 46, tx.oakPlank);
  g.box(150, FLOOR1 + 1, 28, 152, 26, 30, tx.timberDark);
  g.box(150, FLOOR1 + 1, 44, 152, 26, 46, tx.timberDark);
  g.box(165, FLOOR1 + 1, 28, 167, 26, 30, tx.timberDark);

  // Flight 1B: turning West along North interior wall (`z = 28..46`, 19 voxels = 1.19m wide)
  // 25 steps (2-voxel tread, 1-voxel rise): topY = 28..52, x = 149 down to x = 100 (flush with 2F slab `x = 31..101`)
  for (let j = 0; j < 25; j++) {
    const topY = 28 + j;
    const x1 = 149 - j * 2;
    const x0 = x1 - 1;
    g.box(x0, Math.max(FLOOR1 + 1, topY - 2), 28, x1, topY, 46, tx.plankOak);
  }
  g.box(124, FLOOR1 + 1, 28, 126, 38, 30, tx.timberDark);
  g.box(124, FLOOR1 + 1, 44, 126, 38, 46, tx.timberDark);
  g.box(100, FLOOR1 + 1, 28, 102, 51, 30, tx.timberDark);
  g.box(100, FLOOR1 + 1, 44, 102, 51, 46, tx.timberDark);

  // 2F stairwell oak guardrail (leaving top exit `x = 31..101, z = 28..46` unobstructed)
  g.box(147, FLOOR2 + 1, 47, 148, FLOOR2 + 13, 96, tx.timberMid);
  g.box(102, FLOOR2 + 1, 47, 147, FLOOR2 + 13, 48, tx.timberMid);
}

/**
 * 3. Red-Copper Mash-Tun Kettle, Oak Barrel Racks, Malt Bins, Nocturnal Lanterns & Kinetics.
 */
function buildBrewhousePropsLightingAndKinetics(g, tx, panesRaw, clothRaw, isLod1) {
  // 1F Burnished Red-Copper Mash-Tun Boiling Kettle over Brick Stove (`x = 59..79`, `z = 33..51`)
  g.box(59, FLOOR1 + 1, 33, 79, 13, 51, tx.brickKiln);
  g.box(64, FLOOR1 + 2, 50, 74, 10, 52, PAL.brewEmber, MAT_LAMP);
  g.box(60, 14, 34, 78, 28, 50, tx.copperBright, MAT_METAL);
  g.box(63, 29, 37, 75, 36, 47, tx.copperAged, MAT_METAL);
  // Copper steam pipe connecting kettle dome cleanly into North brick chimney
  g.box(66, 33, 26, 72, 37, 37, tx.copperAged, MAT_METAL);

  // 1F Cellar Iron-Hooped Oak Fermentation Barrel Racks (`x = 31..46`, `z = 97..120`)
  g.box(31, FLOOR1 + 1, 97, 46, 15, 120, tx.timberDark);
  g.box(32, 8, 100, 45, 18, 108, tx.barrelOak);
  g.box(32, 8, 110, 45, 18, 118, tx.barrelOak);
  g.box(32, 19, 104, 45, 28, 114, tx.barrelOak);

  // 2F Golden Malt-Drying Bins (`x = 31..46`, `z = 69..95`) & Brewer's Tasting Table (`x = 72..102`, `z = 79..95`)
  g.box(31, FLOOR2 + 1, 69, 46, FLOOR2 + 12, 95, tx.timberMid);
  g.box(33, FLOOR2 + 12, 72, 44, FLOOR2 + 13, 92, tx.maltGold);
  g.box(72, FLOOR2 + 1, 79, 102, FLOOR2 + 13, 95, tx.timberDark);
  g.box(70, FLOOR2 + 13, 78, 104, FLOOR2 + 14, 96, tx.plankOak);
  g.box(86, FLOOR2 + 15, 86, 87, FLOOR2 + 18, 87, PAL.lanternWarm, MAT_LAMP);

  // Nocturnal Portico Tavern Lanterns & 2F Interior Sconces (anchored into solid stone/plaster)
  for (const [lx, ly, lz] of [
    [76, 28, D_WALL + 13],
    [121, 28, D_WALL + 13],
    [76, FLOOR2 + 23, D_WALL - 5],
    [121, FLOOR2 + 23, D_WALL - 5],
  ]) {
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 3, lz + 1, tx.ironDark, MAT_METAL);
    g.box(lx, ly, lz, lx, ly + 2, lz, PAL.lanternWarm, MAT_LAMP);
  }

  // Named Kinetic Submeshes baked cleanly as dedicated material buffers
  // 1. Open South Iron-Banded Oak Brewhouse Door leaf parked inside west jamb
  g.box(81, FLOOR1 + 1, D_WALL - 20, 83, 44, D_WALL - 5, tx.plankOak, FRONT_DOOR_NODE);
  // 2. Carved Oak-Barrel & Copper-Mug Guild Signboard suspended under portico lintel
  g.box(MID_X - 1, 52, D_WALL + 8, MID_X + 1, 55, D_WALL + 10, tx.ironDark, BARREL_SIGN_NODE);
  g.box(MID_X - 6, 47, D_WALL + 8, MID_X + 6, 52, D_WALL + 10, tx.barrelOak, BARREL_SIGN_NODE);
  // 3. Burnished Copper Kiln Weathervane atop rooftop louver hood
  g.box(MID_X, LOUVER_TOP + 2, MID_Z, MID_X + 1, LOUVER_TOP + 11, MID_Z + 1, tx.copperBright, KILN_VANE_NODE);
  g.box(MID_X - 5, LOUVER_TOP + 7, MID_Z, MID_X + 6, LOUVER_TOP + 9, MID_Z + 1, tx.copperBright, KILN_VANE_NODE);

  const addNSWin = (cx, y0, y1, zWall, sign, withArch = false) => {
    g.clearBox(cx - 6, y0, zWall - 4, cx + 6, y1, zWall + 4);
    g.box(cx - 8, y0 - 2, zWall - 2, cx + 8, y0 - 1, zWall + 2 * sign, tx.quoinLight);
    g.box(cx - 8, y1 + 1, zWall - 2, cx + 8, y1 + 3, zWall + 2 * sign, tx.timberDark);
    if (!isLod1) {
      g.box(cx - 8, y0, zWall - 1, cx - 7, y1, zWall + sign, tx.timberDark);
      g.box(cx + 7, y0, zWall - 1, cx + 8, y1, zWall + sign, tx.timberDark);
      g.box(cx, y0, zWall, cx, y1, zWall, tx.timberDark);
      const midY = Math.floor((y0 + y1) * 0.5);
      g.box(cx - 6, midY, zWall, cx + 6, midY, zWall, tx.timberDark);
      if (withArch) {
        const wf = wallFrame(g, sign > 0 ? 'front' : 'rear', sign > 0 ? D_WALL : C);
        archRing(wf, { center: cx, spring: y1 - 2, radius: 7, thickness: 2, depth: 2, stone: tx.quoinLight, joint: tx.stoneB, key: tx.timberDark });
      }
    }
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY((y0 + y1) * 0.5), toLocalZ(zWall)]),
        size: Object.freeze([+(12 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? 0 : Math.PI, 0]),
        tint: PAL.windowWarm,
        emissive: 0.54,
      })
    );
  };

  const addEWWin = (xWall, y0, y1, cz, sign) => {
    g.clearBox(xWall - 4, y0, cz - 6, xWall + 4, y1, cz + 6);
    g.box(xWall - 2, y0 - 2, cz - 8, xWall + 2 * sign, y0 - 1, cz + 8, tx.quoinLight);
    g.box(xWall - 2, y1 + 1, cz - 8, xWall + 2 * sign, y1 + 3, cz + 8, tx.timberDark);
    if (!isLod1) {
      g.box(xWall - 1, y0, cz - 8, xWall + sign, y1, cz - 7, tx.timberDark);
      g.box(xWall - 1, y0, cz + 7, xWall + sign, y1, cz + 8, tx.timberDark);
      g.box(xWall, y0, cz, xWall, y1, cz, tx.timberDark);
      const midY = Math.floor((y0 + y1) * 0.5);
      g.box(xWall, midY, cz - 6, xWall, midY, cz + 6, tx.timberDark);
    }
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(xWall), toLocalY((y0 + y1) * 0.5), toLocalZ(cz)]),
        size: Object.freeze([+(12 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        tint: PAL.windowWarm,
        emissive: 0.5,
      })
    );
  };

  // 12 Exterior 1F & 2F Brewhouse Windows (strictly clear of South door, West barrel arch & North chimney)
  addNSWin(54, 20, 36, D_WALL - 1, 1, false);
  addNSWin(143, 20, 36, D_WALL - 1, 1, false);
  addNSWin(54, 69, 85, D_WALL - 1, 1, false);
  addNSWin(MID_X, 69, 85, D_WALL - 1, 1, true);
  addNSWin(143, 69, 85, D_WALL - 1, 1, false);
  addNSWin(125, 20, 36, C + 1, -1, false);
  addNSWin(MID_X, 69, 85, C + 1, -1, true);
  addNSWin(141, 69, 85, C + 1, -1, false);
  addEWWin(B - 1, 20, 36, MID_Z, 1);
  addEWWin(B - 1, 69, 85, MID_Z, 1);
  addEWWin(A + 1, 69, 85, 51, -1);
  addEWWin(A + 1, 69, 85, 105, -1);

  // 2 Rooftop Kiln Louver Warm Panes
  panesRaw.push(
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X), toLocalY(LOUVER_TOP - 5), toLocalZ(MID_Z + 9)]),
      size: Object.freeze([0.88, 0.56]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.lanternWarm,
      emissive: 0.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID_X), toLocalY(LOUVER_TOP - 5), toLocalZ(MID_Z - 9)]),
      size: Object.freeze([0.88, 0.56]),
      rotation: Object.freeze([0, Math.PI, 0]),
      tint: PAL.lanternWarm,
      emissive: 0.6,
    })
  );

  // 4 Brewers' Guild Burgundy & Amber Banners (`clothParts`, strict `pin: 'top'`)
  for (const [bx, by, bz, tint, phase] of [
    [76, 54, D_WALL + 13, PAL.bannerBurgundy, 0.4],
    [121, 54, D_WALL + 13, PAL.bannerAmber, 1.3],
    [41, 84, D_WALL + 3, PAL.bannerAmber, 2.2],
    [156, 84, D_WALL + 3, PAL.bannerBurgundy, 3.0],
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const panesRaw = [];
  const clothRaw = [];
  const tx = makeTextures();

  buildBrewhouseShellAndRoof(g, tx, isLod1);
  buildPortalsFloorAndStair(g, tx, isLod1);
  buildBrewhousePropsLightingAndKinetics(g, tx, panesRaw, clothRaw, isLod1);

  ctx.inspectGrid?.(g, 'root');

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
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10,10.25,8.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.194,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.882,0,0],"yaw":0,"sizeM":[0.99,4.3,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.194,0,0],"yaw":0,"sizeM":[0.99,4.3,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.1,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_hall","floorId":0,"kind":"hall","x":-1.882,"z":0,"hx":2.018,"hz":3.15,"floorY":0,"ceiling":3.92},{"roomId":"f0_taproom_counter","floorId":0,"kind":"counter","x":2.038,"z":-1.459,"hx":1.862,"hz":1.691,"floorY":0,"ceiling":3.92},{"roomId":"f0_kitchen_pantry","floorId":0,"kind":"kitchen","x":2.038,"z":1.711,"hx":1.862,"hz":1.439,"floorY":0,"ceiling":3.92},{"roomId":"f1_upper_gallery","floorId":1,"kind":"corridor","x":-1.882,"z":0,"hx":2.018,"hz":3.15,"floorY":4.1,"ceiling":3.92},{"roomId":"f1_guest_chamber","floorId":1,"kind":"bedroom","x":2.038,"z":0,"hx":1.862,"hz":3.15,"floorY":4.1,"ceiling":3.92}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_common_hall","to":"f0_taproom_counter","points":[[-0.6712,0,-1.459],[0.9208,0,-1.459]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_taproom_counter","to":"f0_kitchen_pantry","points":[[2.038,0,-0.4444],[2.038,0,0.8476]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_upper_gallery","to":"f1_guest_chamber","points":[[-0.6712,4.1,0],[0.9208,4.1,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_common_hall","to":"f1_upper_gallery"}],"targets":[{"id":"target_f0_common_hall","kind":"room","at":[-1.882,0,0]},{"id":"target_f0_taproom_counter","kind":"room","at":[2.038,0,-1.459]},{"id":"target_f0_kitchen_pantry","kind":"room","at":[2.038,0,1.711]},{"id":"target_f1_upper_gallery","kind":"room","at":[-1.882,4.1,0]},{"id":"target_f1_guest_chamber","kind":"room","at":[2.038,4.1,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.1,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_hall","floorId":0,"kind":"hall","x":-2.194,"z":0,"hx":1.706,"hz":3.15,"floorY":0,"ceiling":3.92},{"roomId":"f0_taproom_counter","floorId":0,"kind":"counter","x":1.726,"z":-1.711,"hx":2.174,"hz":1.439,"floorY":0,"ceiling":3.92},{"roomId":"f0_kitchen_pantry","floorId":0,"kind":"kitchen","x":1.726,"z":1.459,"hx":2.174,"hz":1.691,"floorY":0,"ceiling":3.92},{"roomId":"f1_upper_gallery","floorId":1,"kind":"corridor","x":-2.194,"z":0,"hx":1.706,"hz":3.15,"floorY":4.1,"ceiling":3.92},{"roomId":"f1_guest_chamber","floorId":1,"kind":"bedroom","x":1.726,"z":0,"hx":2.174,"hz":3.15,"floorY":4.1,"ceiling":3.92}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_common_hall","to":"f0_taproom_counter","points":[[-1.1704,0,-1.711],[0.4216,0,-1.711]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_taproom_counter","to":"f0_kitchen_pantry","points":[[1.726,0,-0.8476],[1.726,0,0.4444]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_upper_gallery","to":"f1_guest_chamber","points":[[-1.1704,4.1,0],[0.4216,4.1,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_common_hall","to":"f1_upper_gallery"}],"targets":[{"id":"target_f0_common_hall","kind":"room","at":[-2.194,0,0]},{"id":"target_f0_taproom_counter","kind":"room","at":[1.726,0,-1.711]},{"id":"target_f0_kitchen_pantry","kind":"room","at":[1.726,0,1.459]},{"id":"target_f1_upper_gallery","kind":"room","at":[-2.194,4.1,0]},{"id":"target_f1_guest_chamber","kind":"room","at":[1.726,4.1,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
