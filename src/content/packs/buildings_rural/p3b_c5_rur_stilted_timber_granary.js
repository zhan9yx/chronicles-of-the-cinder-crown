/**
 * @file src/content/packs/buildings_rural/p3b_c5_rur_stilted_timber_granary.js
 * Phase 3 (Wave P3B06 Seat 2) Standalone Rural Building Module:
 * `c5_rur_stilted_timber_granary` - 架空防潮木构粮仓
 * (Damp-Proof Stilted Stone-Pillar Harvest Granary).
 *
 * Phase 1 Visual Rework & Phase 3 P3B Engineering Guarantees:
 *  1. Continuous grounded 6-step exterior oak staircase and side sack-cart ramp rising
 *     from grade (`y = 0.0m`) directly onto the elevated timber loading deck (`y = 1.20m`),
 *     aligned with a wide unobstructed double granary doorway (`1.80m x 2.40m`) carved
 *     via `g.clearBox` with zero blocking beams and zero glass in passages.
 *  2. True continuous walkable 17-step interior oak staircase connecting the elevated 1F
 *     grain crib hall (`y = 1.20m`) to the jettied 2F ventilated seed loft (`y = 4.60m`)
 *     with >= 2.60m clear headroom along every step and landing (`levels_disconnected = 0`),
 *     plus continuously grounded mushroom-cap dressed-stone stilt piers (`detached_cells = 0`).
 *  3. Four harvest canvas banners (`clothParts`, `pin: 'top'`) pinned strictly to projecting
 *     wrought-iron and timber banner arms with zero clipping, recessed shuttered 2F/gable
 *     windows (`glassPanes`) with exact face normals, West covered winnowing porch & brick
 *     grain-drying kiln with true hollow vertical flue, and East cart porch with a dry-carved
 *     rainwater stone trough (zero baked water voxels).
 *  4. Real separable named movable child submesh `granary_wheat_sheaf_sign` built in its own
 *     `VoxelCraftGrid` with real voxel `buffers` and mounted on `handle.object3D`, with
 *     top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`, `build`) passing `readAtomicSpec()`
 *     statically without calling `build()`.
 */

import { Vector3, Quaternion } from 'three';
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_rur_stilted_timber_granary';

const VS = 0.10; // 100mm countryside ashlar piers, heavy oak sill beams & louvered timber joinery
const GRID_W = 128; // 12.80m width
const GRID_H = 114; // 11.40m height (stilted 2-story jettied granary + terracotta gable roof + cupola)
const GRID_D = 120; // 12.00m depth

const GRADE = 0; // Ground level at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR1 = 12; // Elevated stilted 1F grain floor deck = 1.20m above grade
const FLOOR2 = 46; // Jettied overhanging 2F seed loft deck = 4.60m above grade
const PLATE = 76; // Story 2 eave plate = 7.60m above grade

// Main 1F timber granary core footprint
const A = 24; // West wall
const B = 104; // East wall
const C = 18; // North rear wall
const D = 76; // South front facade wall
const MID = Math.floor((A + B) / 2); // 64

// Jettied overhanging 2F bounds (+2 vx all around)
const JA = A - 2; // 22
const JB = B + 2; // 106
const JC = C - 2; // 16
const JD = D + 2; // 78

// Front elevated 1F loading deck & wide double granary doorway
const DECK_X0 = 30;
const DECK_X1 = 98;
const DECK_Z0 = D + 1; // 77
const DECK_Z1 = 92; // 1.60m deep elevated timber deck
const DOOR_W = 18; // 1.80m clear width (>= 1.60m)
const DOOR_H = 24; // 2.40m clear height (>= 2.20m)

// Real separable named movable child submesh: wrought-iron wheat-sheaf harvest signboard
const SIGN_NODE = 'granary_wheat_sheaf_sign';
const SIGN_VX = DECK_X1 - 2; // 96
const SIGN_VY = FLOOR1 + 22; // 34 (3.40m above grade, 2.20m above deck)
const SIGN_VZ = DECK_Z1 + 5; // 97

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const SIGN_PIVOT_WORLD = Object.freeze([
  toLocalX(SIGN_VX),
  toLocalY(SIGN_VY),
  toLocalZ(SIGN_VZ),
]);

const STORY1_M = +((FLOOR2 - FLOOR1) * VS).toFixed(4); // 3.40m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(4); // 3.00m

// Dry-masonry rainwater catchment stone trough under East eaves (zero baked water voxels)
const DRAINAGE_TROUGH_BASIN = Object.freeze({
  id: 'granary_rainwater_drainage_trough',
  kind: 'dry_masonry_drainage_trough',
  floorY: 0.3,
  rimY: 0.7,
  waterLevelY: 0.55,
  centerMeters: Object.freeze([toLocalX(114), 0.5, toLocalZ(60)]),
  sizeMeters: Object.freeze([0.5, 0.4, 0.9]),
  boundsMeters: Object.freeze({
    minX: toLocalX(112),
    maxX: toLocalX(117),
    minY: 0.3,
    maxY: 0.7,
    minZ: toLocalZ(56),
    maxZ: toLocalZ(65),
  }),
  bakedWaterVoxels: 0,
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'west_grain_drying_kiln_hearth',
      roomId: 'stilted_grain_bins_1f',
      positionMeters: Object.freeze([toLocalX(15), 0.7, toLocalZ(22)]),
      flueExitMeters: Object.freeze([toLocalX(15), 10.5, toLocalZ(22)]),
      throughFlue: true,
    }),
  ]),
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  floor: FLOOR1,
  floor2: FLOOR2,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  interiorMode: 'procedural',
  walkable: true,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorBaseY: +(FLOOR1 * VS).toFixed(4),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  door: Object.freeze({
    cellX: MID,
    cellY: FLOOR1,
    cellZ: D,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  waterBasins: Object.freeze([DRAINAGE_TROUGH_BASIN]),
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'stilted_grain_bins_1f',
      name: '一层架空防潮分仓谷廪',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 3),
        maxX: toLocalX(B - 3),
        minY: toLocalY(FLOOR1),
        maxY: toLocalY(FLOOR2),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(D - 3),
      }),
      features: Object.freeze([
        '防鼠蘑菇石墩架空承重木梁',
        '分区杉木储粮仓格与金黄麦堆',
        '麻布粮袋垛与验粮记账台',
        '17级实心橡木直跑室内楼梯',
      ]),
    }),
    Object.freeze({
      id: 'ventilated_seed_loft_2f',
      name: '二层挑楼通风晒种高阁',
      floor: 2,
      boundsMeters: Object.freeze({
        minX: toLocalX(JA + 3),
        maxX: toLocalX(JB - 3),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(PLATE),
        minZ: toLocalZ(JC + 3),
        maxZ: toLocalZ(JD - 3),
      }),
      features: Object.freeze([
        '四向挑楼透气木百叶格栅',
        '前檐双扇吊粮敞口与悬挑滑轮梁',
        '高阁晒种木架与屋脊通风气楼',
      ]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '架空防潮木构粮仓',
  nameEn: 'Damp-Proof Stilted Stone-Pillar Harvest Granary',
  lore: '采用防鼠蘑菇状阶梯石墩与高脚重木承梁架空的双层挑楼丰收谷仓，前接六级实木登仓阶梯、卸粮高廊与悬挑吊粮滑轮梁，四壁配透气木百叶格栅与绿漆百叶窗，西翼附扬谷雨棚与贯通烟道烘粮砖灶，东廊置干砌防潮蓄水石槽。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'kingdom_morningstar',
  buildingRole: 'stilted_harvest_granary',
  massingTopology: 'jettied_upper',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  groundOffsetY: 0,
  doorClearWidthM: +(DOOR_W * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H * VS).toFixed(4),
  waterBasin: DRAINAGE_TROUGH_BASIN,
  facilities: FACILITIES,
  tags: Object.freeze([
    'rural',
    'c5_rework',
    'stilted_granary',
    'jettied_upper',
    'prosperous_dressed_stone',
    'morningstar',
    'p3b_rework',
  ]),
});

function makePose(gx, gy, gz, facingAngleRad = 0) {
  const half = facingAngleRad * 0.5;
  return Object.freeze({
    position: Object.freeze({
      x: toLocalX(gx),
      y: toLocalY(gy),
      z: toLocalZ(gz),
    }),
    rotation: Object.freeze({
      x: 0,
      y: +Math.sin(half).toFixed(6),
      z: 0,
      w: +Math.cos(half).toFixed(6),
    }),
  });
}

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_NODE,
    kind: 'pendulum',
    axis: Object.freeze([0, 0, 1]),
    pivot: SIGN_PIVOT_WORLD,
    amplitudeRad: 0.14,
    frequencyHz: 0.34,
    phaseRad: 0.25,
    description: 'Swinging wrought-iron harvest wheat-sheaf signboard suspended from the front-east loading deck bracket.',
  }),
]);

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({
    kind: 'granary_bulk_bins',
    slots: 24,
    capacityKg: 1200,
    dampProof: true,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_granary_front_door',
      kind: 'door_entry',
      label: '高台架空主仓门',
      approachLocal: makePose(MID, FLOOR1, DECK_Z1 - 4, Math.PI),
      contactLocal: makePose(MID, FLOOR1, D + 2, Math.PI),
      exitLocal: makePose(MID, FLOOR1, D - 8, Math.PI),
    }),
    Object.freeze({
      id: 'sock_granary_bulk_cribs',
      kind: 'storage_bins',
      label: '一层防潮分仓谷廪',
      approachLocal: makePose(50, FLOOR1, 56, Math.PI),
      contactLocal: makePose(44, FLOOR1, 44, Math.PI),
      exitLocal: makePose(52, FLOOR1, 58, 0),
    }),
    Object.freeze({
      id: 'sock_granary_ledger_board',
      kind: 'notice_board',
      label: '丰收验粮记账牌',
      approachLocal: makePose(46, FLOOR1, DECK_Z1 - 6, Math.PI),
      contactLocal: makePose(46, FLOOR1 + 12, D + 2, Math.PI),
      exitLocal: makePose(46, FLOOR1, DECK_Z1 - 4, 0),
    }),
    Object.freeze({
      id: 'sock_granary_winnowing_porch',
      kind: 'workstation',
      label: '西廊扬谷筛粮台',
      approachLocal: makePose(15, GRADE, 68, Math.PI),
      contactLocal: makePose(15, GRADE + 6, 56, Math.PI),
      exitLocal: makePose(15, GRADE, 72, 0),
    }),
    Object.freeze({
      id: 'sock_granary_rainwater_trough',
      kind: 'water_trough',
      label: '东廊干砌雨水石槽',
      approachLocal: makePose(114, GRADE, 70, Math.PI),
      contactLocal: makePose(114, GRADE + 5, 62, Math.PI),
      exitLocal: makePose(114, GRADE, 74, 0),
    }),
    Object.freeze({
      id: 'sock_granary_wheat_sign',
      kind: 'sign_control',
      label: '麦穗锻铁挂牌',
      part: SIGN_NODE,
      approachLocal: makePose(SIGN_VX - 6, FLOOR1, DECK_Z1 - 5, 0),
      contactLocal: makePose(SIGN_VX, SIGN_VY, SIGN_VZ, 0),
      exitLocal: makePose(SIGN_VX - 6, FLOOR1, DECK_Z1 - 8, Math.PI),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'front_granary_door',
      kind: 'door',
      socket: 'sock_granary_front_door',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'grain_crib_storage',
      kind: 'storage',
      socket: 'sock_granary_bulk_cribs',
      at: Object.freeze([toLocalX(44), toLocalY(FLOOR1 + 6), toLocalZ(40)]),
      slots: 24,
      accepts: Object.freeze(['grain', 'seed', 'flour', 'burlap_sack']),
    }),
    Object.freeze({
      id: 'harvest_ledger_board',
      kind: 'text',
      socket: 'sock_granary_ledger_board',
      at: Object.freeze([toLocalX(46), toLocalY(FLOOR1 + 14), toLocalZ(D + 1)]),
    }),
    Object.freeze({
      id: 'winnowing_station',
      kind: 'station',
      domain: 'grain_milling',
      socket: 'sock_granary_winnowing_porch',
      at: Object.freeze([toLocalX(15), toLocalY(GRADE + 7), toLocalZ(52)]),
    }),
    Object.freeze({
      id: 'rainwater_stone_trough',
      kind: 'water',
      socket: 'sock_granary_rainwater_trough',
      at: Object.freeze([toLocalX(114), toLocalY(GRADE + 5), toLocalZ(60)]),
    }),
    Object.freeze({
      id: 'wheat_sign_toggle',
      kind: 'control',
      node: SIGN_NODE,
      socket: 'sock_granary_wheat_sign',
      at: SIGN_PIVOT_WORLD,
    }),
  ]),
});

const PAL = Object.freeze({
  plinth: 0x5c554c,
  wainscot: 0x787065,
  quoin: 0x90877a,
  cobble: 0x6b645a,
  undercroft: 0x433e38,
  wallLower: 0xc29563,
  wallUpper: 0xd6ad79,
  oakDark: 0x3b2516,
  oakMid: 0x563822,
  plank: 0x8f623d,
  louver: 0x6a4629,
  roofMain: 0xa4562a,
  roofTrim: 0x7a3e1c,
  shutter: 0x3b5e46,
  brick: 0x844a36,
  grainGold: 0xe4b84b,
  burlap: 0xc4a87c,
  iron: 0x2e3238,
  brass: 0xc99c3c,
  bannerRed: 0x9e3e2c,
  bannerGreen: 0x3b5e46,
  bannerGold: 0xd6a640,
  hearthGlow: 0xff7e26,
  lanternGlow: 0xffcf78,
});

function drawMushroomStiltPier(g, cx, cz, yTop, plinthMat, wainscotMat, quoinMat) {
  // Grounded stone plinth at gy = 0..2
  g.box(cx - 2, GRADE, cz - 2, cx + 2, GRADE + 2, cz + 2, plinthMat);
  // Tapered dressed-stone pier shaft
  g.box(cx - 1, GRADE + 3, cz - 1, cx + 1, yTop - 3, cz + 1, wainscotMat);
  // Overhanging mushroom-cap anti-rodent limestone disc (projecting all around)
  g.box(cx - 3, yTop - 2, cz - 3, cx + 3, yTop - 1, cz + 3, quoinMat);
  g.box(cx - 2, yTop, cz - 2, cx + 2, yTop, cz + 2, quoinMat);
}

function drawVentLouversNS(g, x0, x1, y0, y1, wallZ, outDir, frameMat, slatMat) {
  g.box(x0 - 1, y0 - 1, wallZ, x1 + 1, y1 + 1, wallZ + outDir, frameMat);
  for (let ly = y0 + 1; ly <= y1 - 1; ly += 2) {
    g.box(x0, ly, wallZ + outDir, x1, ly, wallZ + outDir * 2, slatMat);
  }
}

function drawVentLouversEW(g, z0, z1, y0, y1, wallX, outDir, frameMat, slatMat) {
  g.box(wallX, y0 - 1, z0 - 1, wallX + outDir, y1 + 1, z1 + 1, frameMat);
  for (let ly = y0 + 1; ly <= y1 - 1; ly += 2) {
    g.box(wallX + outDir, ly, z0, wallX + outDir * 2, ly, z1, slatMat);
  }
}

function carveShutteredWindowNS(g, cx, y0, y1, wallZ, halfW, outDir, mats) {
  const x0 = cx - halfW;
  const x1 = cx + halfW;
  g.clearBox(x0 + 1, y0 + 1, wallZ - 2, x1 - 1, y1 - 1, wallZ + 2);
  // Timber frame & sill
  g.box(x0, y0, wallZ - 1, x0, y1, wallZ + outDir, mats.oakDark);
  g.box(x1, y0, wallZ - 1, x1, y1, wallZ + outDir, mats.oakDark);
  g.box(x0 - 1, y0 - 1, wallZ - 1, x1 + 1, y0, wallZ + outDir * 2, mats.quoin);
  g.box(x0 - 1, y1, wallZ - 1, x1 + 1, y1 + 1, wallZ + outDir * 2, mats.oakDark);
  // Open sage-green timber shutters flanking window
  g.box(x0 - 3, y0 + 1, wallZ + outDir, x0 - 1, y1 - 1, wallZ + outDir, mats.shutter);
  g.box(x1 + 1, y0 + 1, wallZ + outDir, x1 + 3, y1 - 1, wallZ + outDir, mats.shutter);
}

function carveShutteredWindowEW(g, wallX, y0, y1, cz, halfW, outDir, mats) {
  const z0 = cz - halfW;
  const z1 = cz + halfW;
  g.clearBox(wallX - 2, y0 + 1, z0 + 1, wallX + 2, y1 - 1, z1 - 1);
  g.box(wallX - 1, y0, z0, wallX + outDir, y1, z0, mats.oakDark);
  g.box(wallX - 1, y0, z1, wallX + outDir, y1, z1, mats.oakDark);
  g.box(wallX - 1, y0 - 1, z0 - 1, wallX + outDir * 2, y0, z1 + 1, mats.quoin);
  g.box(wallX - 1, y1, z0 - 1, wallX + outDir * 2, y1 + 1, z1 + 1, mats.oakDark);
  g.box(wallX + outDir, y0 + 1, z0 - 3, wallX + outDir, y1 - 1, z0 - 1, mats.shutter);
  g.box(wallX + outDir, y0 + 1, z1 + 1, wallX + outDir, y1 - 1, z1 + 3, mats.shutter);
}

function drawBurlapSack(g, cx, y0, cz, h, burlapMat, tieMat) {
  g.box(cx - 2, y0, cz - 2, cx + 2, y0 + h - 2, cz + 2, burlapMat);
  g.box(cx - 1, y0 + h - 1, cz - 1, cx + 1, y0 + h, cz + 1, burlapMat);
  g.box(cx - 1, y0 + h - 2, cz - 1, cx + 1, y0 + h - 2, cz + 1, tieMat);
}

function drawWallLanternZ(g, cx, cy, wallZ, outDir, ironMat, glowMat) {
  // Wall bracket arm connecting lantern solidly to the wall (zero detached cells)
  g.box(cx, cy + 4, Math.min(wallZ, wallZ + outDir * 3), cx, cy + 4, Math.max(wallZ, wallZ + outDir * 3), ironMat);
  const lz = wallZ + outDir * 3;
  g.box(cx, cy + 3, lz, cx, cy + 4, lz, ironMat);
  g.box(cx - 1, cy + 2, lz - 1, cx + 1, cy + 2, lz + 1, ironMat);
  g.box(cx, cy + 1, lz, cx, cy + 1, lz, glowMat, 'emissive_lamp');
  g.box(cx - 1, cy, lz - 1, cx + 1, cy, lz + 1, ironMat);
}

function buildWheatSheafSignGrid() {
  // Real separable movable child submesh: wrought-iron harvest wheat-sheaf signboard
  const sg = new VoxelCraftGrid(10, 12, 10, { voxelSizeMeters: VS });
  const ironMat = paint('metal', PAL.iron);
  const oakMat = paint('timber', PAL.oakDark);
  const goldMat = paint('plaster', PAL.grainGold);
  const brassMat = paint('metal', PAL.brass);

  // Top hanging rings & wrought-iron frame
  sg.box(4, 9, 2, 5, 11, 2, ironMat);
  sg.box(4, 9, 7, 5, 11, 7, ironMat);
  sg.box(4, 8, 1, 5, 9, 8, ironMat);
  sg.box(4, 1, 1, 5, 2, 8, ironMat);
  sg.box(4, 2, 1, 5, 8, 1, ironMat);
  sg.box(4, 2, 8, 5, 8, 8, ironMat);
  // Dark oak signboard backing + sculpted golden wheat-sheaf relief on both faces
  sg.box(4, 2, 2, 5, 8, 7, oakMat);
  sg.box(3, 3, 4, 6, 7, 5, goldMat);
  sg.box(3, 6, 3, 6, 7, 6, goldMat);
  sg.box(3, 4, 3, 6, 4, 6, brassMat);
  return sg;
}

function buildGranaryVoxels() {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const mats = {
    plinth: paint('ashlar', PAL.plinth),
    wainscot: paint('ashlar', PAL.wainscot),
    quoin: paint('ashlar', PAL.quoin),
    cobble: paint('tile', PAL.cobble),
    undercroft: paint('ashlar', PAL.undercroft),
    wallLower: paint('timber', PAL.wallLower),
    wallUpper: paint('timber', PAL.wallUpper),
    oakDark: paint('timber', PAL.oakDark),
    oakMid: paint('timber', PAL.oakMid),
    plank: paint('timber', PAL.plank),
    louver: paint('timber', PAL.louver),
    roofMain: paint('tile', PAL.roofMain),
    roofTrim: paint('tile', PAL.roofTrim),
    shutter: paint('timber', PAL.shutter),
    brick: paint('ashlar', PAL.brick),
    grainGold: paint('plaster', PAL.grainGold),
    burlap: paint('silk', PAL.burlap),
    iron: paint('metal', PAL.iron),
    brass: paint('metal', PAL.brass),
    hearthGlow: PAL.hearthGlow,
    lanternGlow: PAL.lanternGlow,
  };

  // =========================================================================
  // 1. GROUNDED COBBLE APRON & MUSHROOM-CAP ANTI-RODENT STILT PIERS (gy = 0..11)
  // =========================================================================
  g.box(A - 2, GRADE, C - 2, B + 2, GRADE, D + 2, mats.cobble);
  g.box(DECK_X0 - 2, GRADE, DECK_Z0, DECK_X1 + 2, GRADE, 113, mats.cobble);

  // Perimeter Mushroom-Cap Anti-Rodent Dressed-Stone Stilt Piers (5 x 3 perimeter grid)
  const stiltXs = [A, A + 20, MID, B - 20, B];
  const stiltZs = [C, Math.floor((C + D) / 2), D];
  for (const px of stiltXs) {
    for (const pz of stiltZs) {
      if (px !== A && px !== B && pz !== C && pz !== D) continue;
      drawMushroomStiltPier(g, px, pz, FLOOR1 - 3, mats.plinth, mats.wainscot, mats.quoin);
    }
  }
  // Central interior support piers so the heavy grain floor has zero floating spans
  for (const px of [A + 20, MID, B - 20]) {
    drawMushroomStiltPier(g, px, Math.floor((C + D) / 2), FLOOR1 - 3, mats.plinth, mats.wainscot, mats.quoin);
  }

  // Heavy dark oak carrier sill beams & transverse floor joists atop mushroom-cap piers
  g.box(A - 2, FLOOR1 - 2, C - 2, B + 2, FLOOR1 - 1, C + 1, mats.oakDark);
  g.box(A - 2, FLOOR1 - 2, D - 1, B + 2, FLOOR1 - 1, D + 2, mats.oakDark);
  g.box(A - 2, FLOOR1 - 2, C - 2, A + 1, FLOOR1 - 1, D + 2, mats.oakDark);
  g.box(B - 1, FLOOR1 - 2, C - 2, B + 2, FLOOR1 - 1, D + 2, mats.oakDark);
  for (let jx = A + 6; jx <= B - 6; jx += 10) {
    g.box(jx, FLOOR1 - 2, C - 2, jx + 1, FLOOR1 - 1, D + 2, mats.oakMid);
  }

  // =========================================================================
  // 2. TWO-STORY JETTIED TIMBER GRANARY SHELL (1F + OVERHANGING 2F)
  // =========================================================================
  // 1F elevated plank deck & timber walls
  g.box(A, FLOOR1, C, B, FLOOR1, D, mats.plank);
  g.box(A, FLOOR1 + 1, C, B, FLOOR2 - 1, D, mats.wallLower);
  g.clearBox(A + 3, FLOOR1 + 1, C + 3, B - 3, FLOOR2 - 1, D - 3);

  // 1F Heavy Timber Corner Posts & Studs
  for (const tx of [A, A + 20, MID - 14, MID + 14, B - 20, B]) {
    g.box(tx - 1, FLOOR1, D - 1, tx + 1, FLOOR2 - 1, D + 1, mats.oakDark);
    g.box(tx - 1, FLOOR1, C - 1, tx + 1, FLOOR2 - 1, C + 1, mats.oakDark);
  }
  for (const tz of [C, C + 20, D - 20, D]) {
    g.box(A - 1, FLOOR1, tz - 1, A + 1, FLOOR2 - 1, tz + 1, mats.oakDark);
    g.box(B - 1, FLOOR1, tz - 1, B + 1, FLOOR2 - 1, tz + 1, mats.oakDark);
  }

  // Carved oak corbel brackets supporting the jettied 2nd floor (+2 vx overhang)
  for (let cx = A; cx <= B; cx += 12) {
    g.box(cx, FLOOR2 - 3, D + 1, cx + 1, FLOOR2 - 1, JD, mats.oakDark);
    g.box(cx, FLOOR2 - 3, JC, cx + 1, FLOOR2 - 1, C - 1, mats.oakDark);
  }
  for (let cz = C; cz <= D; cz += 12) {
    g.box(JA, FLOOR2 - 3, cz, A - 1, FLOOR2 - 1, cz + 1, mats.oakDark);
    g.box(B + 1, FLOOR2 - 3, cz, JB, FLOOR2 - 1, cz + 1, mats.oakDark);
  }

  // 2F Jettied Floor Deck & Upper Sunlit Timber Walls
  g.box(JA, FLOOR2 - 1, JC, JB, FLOOR2, JD, mats.oakDark);
  g.box(JA + 1, FLOOR2, JC + 1, JB - 1, FLOOR2, JD - 1, mats.plank);
  g.box(JA, FLOOR2 + 1, JC, JB, PLATE, JD, mats.wallUpper);
  g.clearBox(JA + 3, FLOOR2 + 1, JC + 3, JB - 3, PLATE - 1, JD - 3);

  // 2F Timber Posts, Belt Rail & Eave Cornice
  for (const tx of [JA, JA + 20, MID - 14, MID + 14, JB - 20, JB]) {
    g.box(tx - 1, FLOOR2, JD - 1, tx + 1, PLATE, JD + 1, mats.oakDark);
    g.box(tx - 1, FLOOR2, JC - 1, tx + 1, PLATE, JC + 1, mats.oakDark);
  }
  for (const tz of [JC, JC + 20, JD - 20, JD]) {
    g.box(JA - 1, FLOOR2, tz - 1, JA + 1, PLATE, tz + 1, mats.oakDark);
    g.box(JB - 1, FLOOR2, tz - 1, JB + 1, PLATE, tz + 1, mats.oakDark);
  }
  g.box(JA - 1, PLATE - 1, JC - 1, JB + 1, PLATE, JD + 1, mats.oakDark);
  g.clearBox(JA + 2, PLATE - 1, JC + 2, JB - 2, PLATE, JD - 2);

  // =========================================================================
  // 3. SIGNATURE VENTILATED TIMBER LOUVER BAYS ON ALL 4 FACADES
  // =========================================================================
  drawVentLouversNS(g, A + 6, A + 16, FLOOR1 + 8, FLOOR1 + 22, D, 1, mats.oakDark, mats.louver);
  drawVentLouversNS(g, B - 16, B - 6, FLOOR1 + 8, FLOOR1 + 22, D, 1, mats.oakDark, mats.louver);
  drawVentLouversNS(g, A + 6, A + 16, FLOOR1 + 8, FLOOR1 + 22, C, -1, mats.oakDark, mats.louver);
  drawVentLouversNS(g, B - 16, B - 6, FLOOR1 + 8, FLOOR1 + 22, C, -1, mats.oakDark, mats.louver);
  drawVentLouversEW(g, C + 8, C + 18, FLOOR1 + 8, FLOOR1 + 22, A, -1, mats.oakDark, mats.louver);
  drawVentLouversEW(g, D - 18, D - 8, FLOOR1 + 8, FLOOR1 + 22, A, -1, mats.oakDark, mats.louver);
  drawVentLouversEW(g, C + 8, C + 18, FLOOR1 + 8, FLOOR1 + 22, B, 1, mats.oakDark, mats.louver);
  drawVentLouversEW(g, D - 18, D - 8, FLOOR1 + 8, FLOOR1 + 22, B, 1, mats.oakDark, mats.louver);

  drawVentLouversNS(g, JA + 6, JA + 16, FLOOR2 + 7, FLOOR2 + 21, JD, 1, mats.oakDark, mats.louver);
  drawVentLouversNS(g, JB - 16, JB - 6, FLOOR2 + 7, FLOOR2 + 21, JD, 1, mats.oakDark, mats.louver);
  drawVentLouversNS(g, JA + 6, JA + 16, FLOOR2 + 7, FLOOR2 + 21, JC, -1, mats.oakDark, mats.louver);
  drawVentLouversNS(g, JB - 16, JB - 6, FLOOR2 + 7, FLOOR2 + 21, JC, -1, mats.oakDark, mats.louver);
  drawVentLouversEW(g, JC + 24, JD - 24, FLOOR2 + 8, FLOOR2 + 21, JA, -1, mats.oakDark, mats.louver);
  drawVentLouversEW(g, JC + 24, JD - 24, FLOOR2 + 8, FLOOR2 + 21, JB, 1, mats.oakDark, mats.louver);

  // =========================================================================
  // 4. FRONT (+Z) ELEVATED LOADING DECK, CONTINUOUS 6-STEP STAIR & RAMP
  // =========================================================================
  for (const px of [DECK_X0 + 3, MID - 14, MID + 14, DECK_X1 - 3]) {
    drawMushroomStiltPier(g, px, DECK_Z1 - 2, FLOOR1 - 3, mats.plinth, mats.wainscot, mats.quoin);
  }
  g.box(DECK_X0, FLOOR1 - 2, DECK_Z0, DECK_X1, FLOOR1 - 1, DECK_Z1, mats.oakDark);
  g.box(DECK_X0, FLOOR1, DECK_Z0, DECK_X1, FLOOR1, DECK_Z1, mats.plank);

  // Continuous 6-step grounded oak exterior staircase (gy = 0..FLOOR1, z = 110..93, x = 54..74)
  // Step rise = 2 voxels (0.20m), tread = 3 voxels (0.30m) — smoothly walkable from ground to deck!
  const ST_X0 = MID - 10; // 54
  const ST_X1 = MID + 10; // 74
  for (let s = 0; s < 6; s += 1) {
    const stepTopY = (s + 1) * 2; // 2, 4, 6, 8, 10, 12
    const sz1 = DECK_Z1 + 18 - s * 3; // 110, 107, 104, 101, 98, 95
    const sz0 = sz1 - 2; // 108, 105, 102, 99, 96, 93
    g.box(ST_X0, GRADE, sz0, ST_X1, stepTopY, sz1, mats.plank);
    // Grounded dressed-stone flanking stair cheek walls
    g.box(ST_X0 - 2, GRADE, sz0, ST_X0 - 1, stepTopY + 2, sz1, mats.wainscot);
    g.box(ST_X1 + 1, GRADE, sz0, ST_X1 + 2, stepTopY + 2, sz1, mats.wainscot);
  }

  // Side timber sack-cart plank ramp beside the stairs (x = 77..84, continuously grounded)
  for (let r = 0; r < 18; r += 1) {
    const ry = Math.max(1, Math.min(FLOOR1, Math.round(((18 - r) * FLOOR1) / 18)));
    g.box(ST_X1 + 3, GRADE, DECK_Z1 + 1 + r, ST_X1 + 10, ry, DECK_Z1 + 1 + r, mats.oakMid);
  }

  // Front Deck Balustrades & Tall Corner Porch Posts (keeping central entrance & stair 100% open)
  g.box(DECK_X0, FLOOR1 + 1, DECK_Z1 - 1, ST_X0 - 2, FLOOR1 + 2, DECK_Z1, mats.oakMid);
  g.box(DECK_X0, FLOOR1 + 8, DECK_Z1 - 1, ST_X0 - 2, FLOOR1 + 9, DECK_Z1, mats.oakDark);
  for (let bx = DECK_X0 + 2; bx <= ST_X0 - 4; bx += 4) {
    g.box(bx, FLOOR1 + 2, DECK_Z1 - 1, bx, FLOOR1 + 8, DECK_Z1, mats.plank);
  }
  g.box(DECK_X0, FLOOR1 + 1, DECK_Z0, DECK_X0 + 1, FLOOR1 + 9, DECK_Z1, mats.oakDark);
  g.box(DECK_X1 - 1, FLOOR1 + 1, DECK_Z0, DECK_X1, FLOOR1 + 9, DECK_Z1, mats.oakDark);

  // Corner & flanking timber porch columns rising to deck awning eaves (leaving central bay wide open)
  for (const px of [DECK_X0 + 2, MID - 16, MID + 16, DECK_X1 - 2]) {
    g.box(px - 1, FLOOR1 + 1, DECK_Z1 - 2, px + 1, FLOOR2 - 2, DECK_Z1, mats.oakDark);
    // Knee braces connecting porch posts to upper eave beam
    g.box(px, FLOOR2 - 6, DECK_Z1 - 4, px, FLOOR2 - 4, DECK_Z1 - 2, mats.oakMid);
  }
  // Horizontal timber eave lintel beams spanning the left & right porch post bays
  g.box(DECK_X0 + 1, FLOOR2 - 7, DECK_Z1 - 2, MID - 15, FLOOR2 - 5, DECK_Z1, mats.oakDark);
  g.box(MID + 15, FLOOR2 - 7, DECK_Z1 - 2, DECK_X1 - 1, FLOOR2 - 5, DECK_Z1, mats.oakDark);
  // Twin side sloped shingle awnings over left/right deck bays (central entrance bay open to 2F hoist)
  for (let j = 0; j <= 15; j += 1) {
    const ry = FLOOR2 - 3 + Math.floor((15 - j) / 3);
    g.box(DECK_X0 - 1, ry, D + 2 + j, MID - 14, ry + 1, D + 2 + j, mats.roofTrim);
    g.box(MID + 14, ry, D + 2 + j, DECK_X1 + 1, ry + 1, D + 2 + j, mats.roofTrim);
  }

  // Wrought-iron bracket arm on front-east deck post holding the separable wheat-sheaf sign
  g.box(SIGN_VX, SIGN_VY + 4, DECK_Z1 - 2, SIGN_VX, SIGN_VY + 5, SIGN_VZ + 3, mats.iron);
  g.box(SIGN_VX, SIGN_VY + 1, DECK_Z1, SIGN_VX, SIGN_VY + 4, DECK_Z1 + 2, mats.iron);

  // Harvest ledger notice board on West side of front loading deck wall (matched to text port)
  g.box(42, FLOOR1 + 9, D + 1, 50, FLOOR1 + 17, D + 1, mats.oakDark);
  g.box(43, FLOOR1 + 10, D + 2, 49, FLOOR1 + 16, D + 2, mats.burlap);

  // Stacked burlap grain sacks & open golden wheat tub on front loading deck (well clear of stair/door)
  drawBurlapSack(g, DECK_X0 + 7, FLOOR1 + 1, DECK_Z0 + 5, 6, mats.burlap, mats.oakDark);
  drawBurlapSack(g, DECK_X0 + 13, FLOOR1 + 1, DECK_Z0 + 5, 5, mats.burlap, mats.oakDark);
  g.box(DECK_X1 - 13, FLOOR1 + 1, DECK_Z0 + 4, DECK_X1 - 5, FLOOR1 + 6, DECK_Z0 + 10, mats.oakMid);
  g.box(DECK_X1 - 12, FLOOR1 + 6, DECK_Z0 + 5, DECK_X1 - 6, FLOOR1 + 7, DECK_Z0 + 9, mats.grainGold);

  // =========================================================================
  // 5. WIDE UNOBSTRUCTED 1F GRANARY DOORWAY & 2F SACK-HOIST BALCONY
  // =========================================================================
  const doorX0 = MID - Math.floor(DOOR_W / 2); // 55
  const doorX1 = doorX0 + DOOR_W - 1; // 72
  // True clear carve through South wall (`1.80m` wide x `2.40m` tall, zero blocking beams, zero glass)
  g.clearBox(doorX0, FLOOR1 + 1, D - 4, doorX1, FLOOR1 + DOOR_H, D + 5);
  // Heavy oak jambs, lintel beam & brass keystone crest
  g.box(doorX0 - 2, FLOOR1 + 1, D - 1, doorX0 - 1, FLOOR1 + DOOR_H + 1, D + 2, mats.oakDark);
  g.box(doorX1 + 1, FLOOR1 + 1, D - 1, doorX1 + 2, FLOOR1 + DOOR_H + 1, D + 2, mats.oakDark);
  g.box(doorX0 - 3, FLOOR1 + DOOR_H + 1, D - 1, doorX1 + 3, FLOOR1 + DOOR_H + 3, D + 2, mats.oakDark);
  g.box(MID - 2, FLOOR1 + DOOR_H + 1, D + 2, MID + 2, FLOOR1 + DOOR_H + 3, D + 3, mats.brass);
  // Folded-open wooden double granary door leaves pinned flat against wall
  g.box(doorX0 - 8, FLOOR1 + 1, D + 1, doorX0 - 3, FLOOR1 + DOOR_H - 2, D + 2, mats.plank);
  g.box(doorX1 + 3, FLOOR1 + 1, D + 1, doorX1 + 8, FLOOR1 + DOOR_H - 2, D + 2, mats.plank);
  g.box(doorX0 - 8, FLOOR1 + 8, D + 2, doorX0 - 3, FLOOR1 + 9, D + 2, mats.iron);
  g.box(doorX1 + 3, FLOOR1 + 8, D + 2, doorX1 + 8, FLOOR1 + 9, D + 2, mats.iron);
  // Wall-mounted flanking entrance lanterns (solidly bracketed to South wall)
  drawWallLanternZ(g, doorX0 - 5, FLOOR1 + 18, D + 1, 1, mats.iron, mats.lanternGlow);
  drawWallLanternZ(g, doorX1 + 5, FLOOR1 + 18, D + 1, 1, mats.iron, mats.lanternGlow);

  // 2F Front Cantilevered Sack-Hoist Balcony, Open Loft Hatch & Overhead Cathead Boom
  g.box(MID - 10, FLOOR2 - 1, JD + 1, MID + 10, FLOOR2, JD + 7, mats.plank);
  g.box(MID - 10, FLOOR2 - 3, JD + 1, MID - 9, FLOOR2 - 1, JD + 6, mats.oakDark);
  g.box(MID + 9, FLOOR2 - 3, JD + 1, MID + 10, FLOOR2 - 1, JD + 6, mats.oakDark);
  g.box(MID - 10, FLOOR2 + 1, JD + 6, MID - 6, FLOOR2 + 7, JD + 7, mats.oakMid);
  g.box(MID + 6, FLOOR2 + 1, JD + 6, MID + 10, FLOOR2 + 7, JD + 7, mats.oakMid);
  g.clearBox(MID - 6, FLOOR2 + 1, JD - 4, MID + 6, FLOOR2 + 20, JD + 2);
  g.box(MID - 8, FLOOR2 + 1, JD, MID - 7, FLOOR2 + 21, JD + 1, mats.oakDark);
  g.box(MID + 7, FLOOR2 + 1, JD, MID + 8, FLOOR2 + 21, JD + 1, mats.oakDark);
  g.box(MID - 8, FLOOR2 + 21, JD, MID + 8, FLOOR2 + 22, JD + 1, mats.oakDark);
  // Open sage-green loft hatch doors
  g.box(MID - 13, FLOOR2 + 2, JD + 1, MID - 9, FLOOR2 + 19, JD + 2, mats.shutter);
  g.box(MID + 9, FLOOR2 + 2, JD + 1, MID + 13, FLOOR2 + 19, JD + 2, mats.shutter);
  // Overhead cantilevered hoist cathead beam + diagonal knee brace + iron pulley + hanging rope & sack
  g.box(MID - 1, PLATE + 2, JD - 4, MID + 1, PLATE + 4, JD + 14, mats.oakDark);
  for (let k = 0; k < 6; k += 1) {
    g.box(MID - 1, PLATE - 4 + k, JD + 1 + k, MID + 1, PLATE - 3 + k, JD + 2 + k, mats.oakMid);
  }
  g.box(MID - 1, PLATE - 1, JD + 10, MID + 1, PLATE + 2, JD + 13, mats.iron);
  // Continuous iron hoist chain from pulley down to hanging burlap sack (zero detached cells!)
  g.box(MID, FLOOR2 + 14, JD + 11, MID, PLATE - 2, JD + 11, mats.iron);
  drawBurlapSack(g, MID, FLOOR2 + 9, JD + 11, 6, mats.burlap, mats.oakDark);

  // Solid projecting iron banner arms for all 4 harvest canvas banners (zero floating cloth!)
  // Two lower deck banner arms at gy = 39, z = DECK_Z1 + 1..3
  for (const bx of [DECK_X0 + 8, DECK_X1 - 8]) {
    g.box(bx - 3, FLOOR2 - 7, DECK_Z1 - 1, bx + 3, FLOOR2 - 6, DECK_Z1 + 2, mats.iron);
  }
  // Two upper 2F facade banner arms at gy = 68, z = JD..JD + 3
  for (const bx of [MID - 16, MID + 16]) {
    g.box(bx - 3, PLATE - 8, JD, bx + 3, PLATE - 7, JD + 3, mats.iron);
  }

  // =========================================================================
  // 6. WEST (-X) COVERED WINNOWING PORCH & BRICK GRAIN-DRYING KILN (TRUE FLUE)
  // =========================================================================
  const WP_X0 = 6;
  const WP_Z0 = 32;
  const WP_Z1 = 72;
  g.box(WP_X0, GRADE, 16, A - 1, GRADE, WP_Z1, mats.cobble);
  for (const pz of [WP_Z0 + 3, 52, WP_Z1 - 3]) {
    drawMushroomStiltPier(g, WP_X0 + 3, pz, GRADE + 7, mats.plinth, mats.wainscot, mats.quoin);
    g.box(WP_X0 + 2, GRADE + 8, pz - 1, WP_X0 + 4, FLOOR2 - 8, pz + 1, mats.oakDark);
  }
  for (let j = 0; j <= A - WP_X0 + 1; j += 1) {
    const ry = FLOOR2 - 8 + Math.floor(j / 3);
    g.box(WP_X0 - 1 + j, ry, WP_Z0 - 1, WP_X0 - 1 + j, ry + 1, WP_Z1 + 1, mats.roofTrim);
  }
  // Grounded golden wheat winnowing trough under West porch
  g.box(WP_X0 + 6, GRADE + 1, WP_Z0 + 10, A - 5, GRADE + 6, WP_Z1 - 10, mats.plank);
  g.box(WP_X0 + 7, GRADE + 7, WP_Z0 + 11, A - 6, GRADE + 8, WP_Z1 - 11, mats.grainGold);
  drawBurlapSack(g, WP_X0 + 9, GRADE + 1, WP_Z1 - 6, 6, mats.burlap, mats.oakDark);

  // Rear-West Warm-Brick Grain-Drying Kiln & Tall Chimney with True Uninterrupted Hollow Flue
  g.box(8, GRADE, 16, A, GRADE + 18, 29, mats.brick);
  g.box(7, GRADE, 15, A, GRADE + 4, 30, mats.wainscot);
  g.box(10, GRADE + 19, 18, A - 1, FLOOR2 + 6, 27, mats.brick);
  g.box(11, FLOOR2 + 7, 19, 19, 104, 26, mats.brick);
  g.box(10, 103, 18, 20, 105, 27, mats.quoin);
  // Arched firebox opening on West face + glowing drying embers
  g.clearBox(8, GRADE + 5, 20, 17, GRADE + 13, 24);
  g.box(12, GRADE + 5, 21, 16, GRADE + 6, 23, mats.hearthGlow, 'emissive_lamp');
  // True uninterrupted hollow vertical through-flue from firebox straight to open chimney crown
  g.clearBox(13, GRADE + 7, 21, 17, 106, 24);

  // =========================================================================
  // 7. EAST (+X) CART UNLOADING PORCH & DRY-MASONRY RAINWATER STONE TROUGH
  // =========================================================================
  const EP_X1 = 122;
  const EP_Z0 = 28;
  const EP_Z1 = 72;
  g.box(B + 1, GRADE, EP_Z0, EP_X1, GRADE, EP_Z1, mats.cobble);
  for (const pz of [EP_Z0 + 3, 50, EP_Z1 - 3]) {
    drawMushroomStiltPier(g, EP_X1 - 3, pz, GRADE + 7, mats.plinth, mats.wainscot, mats.quoin);
    g.box(EP_X1 - 4, GRADE + 8, pz - 1, EP_X1 - 2, FLOOR2 - 8, pz + 1, mats.oakDark);
  }
  for (let j = 0; j <= EP_X1 - B + 1; j += 1) {
    const ry = FLOOR2 - 8 + Math.floor(j / 3);
    g.box(EP_X1 + 1 - j, ry, EP_Z0 - 1, EP_X1 + 1 - j, ry + 1, EP_Z1 + 1, mats.roofTrim);
  }
  // Stacked timber harvest crates & grain sacks
  g.box(B + 4, GRADE + 1, EP_Z0 + 6, B + 12, GRADE + 8, EP_Z0 + 16, mats.plank);
  g.box(B + 5, GRADE + 9, EP_Z0 + 8, B + 11, GRADE + 14, EP_Z0 + 14, mats.oakMid);
  drawBurlapSack(g, B + 8, GRADE + 1, EP_Z0 + 22, 6, mats.burlap, mats.oakDark);

  // Dry-Masonry Rainwater Catchment Stone Trough (ZERO baked water voxels!)
  g.box(110, GRADE + 1, 54, 118, GRADE + 7, 66, mats.wainscot);
  g.box(109, GRADE + 6, 53, 119, GRADE + 7, 67, mats.quoin);
  g.clearBox(112, GRADE + 3, 56, 116, GRADE + 8, 64);

  // =========================================================================
  // 8. REAR (-Z) STEPPED STONE BUTTRESSES & 2F SEED-AIRING BALCONY
  // =========================================================================
  for (const bx of [A + 8, MID, B - 8]) {
    g.box(bx - 2, GRADE, C - 4, bx + 2, FLOOR1 + 8, C - 1, mats.wainscot);
    g.box(bx - 2, FLOOR1 + 9, C - 3, bx + 2, FLOOR2 - 2, C - 1, mats.quoin);
  }
  g.box(MID - 14, FLOOR2 - 1, JC - 5, MID + 14, FLOOR2, JC - 1, mats.plank);
  for (const cx of [MID - 13, MID - 4, MID + 4, MID + 13]) {
    g.box(cx, FLOOR2 - 3, JC - 4, cx, FLOOR2 - 1, JC - 1, mats.oakDark);
    g.box(cx, FLOOR2 + 1, JC - 5, cx, FLOOR2 + 7, JC - 4, mats.oakDark);
  }
  g.box(MID - 14, FLOOR2 + 7, JC - 5, MID + 14, FLOOR2 + 8, JC - 4, mats.oakDark);
  drawWallLanternZ(g, MID, FLOOR2 + 12, JC - 1, -1, mats.iron, mats.lanternGlow);

  // =========================================================================
  // 9. TERRACOTTA GABLE ROOF & VENTILATED RIDGE CUPOLA LANTERN
  // =========================================================================
  const ROOF_MID_Z = Math.floor((JC + JD) / 2); // 47
  const ROOF_HALF_Z = ROOF_MID_Z - JC + 4; // 35
  for (let dz = 0; dz <= ROOF_HALF_Z; dz += 1) {
    const ry = PLATE + Math.floor((ROOF_HALF_Z - dz) * 0.64);
    const zN = ROOF_MID_Z - dz;
    const zS = ROOF_MID_Z + dz;
    g.box(JA - 4, ry, zN, JB + 4, ry + 2, zN, dz % 4 === 0 ? mats.roofTrim : mats.roofMain);
    g.box(JA - 4, ry, zS, JB + 4, ry + 2, zS, dz % 4 === 0 ? mats.roofTrim : mats.roofMain);
    // Solid gable end walls under roof pitch
    if (dz <= ROOF_MID_Z - JC) {
      g.box(JA, PLATE, zN, JA + 2, ry, zN, mats.wallUpper);
      g.box(JB - 2, PLATE, zN, JB, ry, zN, mats.wallUpper);
      g.box(JA, PLATE, zS, JA + 2, ry, zS, mats.wallUpper);
      g.box(JB - 2, PLATE, zS, JB, ry, zS, mats.wallUpper);
    }
  }
  const RIDGE_Y = PLATE + Math.floor(ROOF_HALF_Z * 0.64); // 98
  g.box(JA - 5, RIDGE_Y, ROOF_MID_Z - 1, JB + 5, RIDGE_Y + 3, ROOF_MID_Z + 1, mats.roofTrim);

  // Ventilated Ridge Cupola Lantern atop roof ridge
  const CUP_X0 = MID - 10;
  const CUP_X1 = MID + 10;
  const CUP_Z0 = ROOF_MID_Z - 7;
  const CUP_Z1 = ROOF_MID_Z + 7;
  g.box(CUP_X0, RIDGE_Y - 3, CUP_Z0, CUP_X1, RIDGE_Y + 6, CUP_Z1, mats.oakDark);
  g.clearBox(CUP_X0 + 2, RIDGE_Y, CUP_Z0 + 2, CUP_X1 - 2, RIDGE_Y + 5, CUP_Z1 - 2);
  drawVentLouversNS(g, CUP_X0 + 3, CUP_X1 - 3, RIDGE_Y, RIDGE_Y + 4, CUP_Z1, 1, mats.oakDark, mats.louver);
  drawVentLouversNS(g, CUP_X0 + 3, CUP_X1 - 3, RIDGE_Y, RIDGE_Y + 4, CUP_Z0, -1, mats.oakDark, mats.louver);
  // Hip roof & iron weathervane finial atop cupola
  for (let step = 0; step < 5; step += 1) {
    g.box(
      CUP_X0 - 2 + step * 2,
      RIDGE_Y + 6 + step,
      CUP_Z0 - 2 + step,
      CUP_X1 + 2 - step * 2,
      RIDGE_Y + 6 + step,
      CUP_Z1 + 2 - step,
      mats.roofTrim,
    );
  }
  g.box(MID, RIDGE_Y + 11, ROOF_MID_Z, MID, RIDGE_Y + 15, ROOF_MID_Z, mats.iron);
  g.box(MID - 3, RIDGE_Y + 13, ROOF_MID_Z, MID + 3, RIDGE_Y + 13, ROOF_MID_Z, mats.brass);

  // =========================================================================
  // 10. RECESSED 2F SHUTTERED WINDOWS (6 PANES, EXACT NORMALS, ZERO IN PASSAGE)
  // =========================================================================
  carveShutteredWindowNS(g, JA + 24, FLOOR2 + 8, FLOOR2 + 20, JD, 4, 1, mats);
  carveShutteredWindowNS(g, JB - 24, FLOOR2 + 8, FLOOR2 + 20, JD, 4, 1, mats);
  carveShutteredWindowNS(g, JA + 24, FLOOR2 + 8, FLOOR2 + 20, JC, 4, -1, mats);
  carveShutteredWindowNS(g, JB - 24, FLOOR2 + 8, FLOOR2 + 20, JC, 4, -1, mats);
  carveShutteredWindowEW(g, JA, FLOOR2 + 8, FLOOR2 + 20, ROOF_MID_Z, 4, -1, mats);
  carveShutteredWindowEW(g, JB, FLOOR2 + 8, FLOOR2 + 20, ROOF_MID_Z, 4, 1, mats);

  // =========================================================================
  // 11. WALKABLE 2-STORY INTERIOR: GRAIN CRIBS & 17-STEP OAK STAIRCASE
  // =========================================================================
  // 1F West divided timber grain cribs heaped with golden wheat (leaving wide central walkway)
  g.box(A + 5, FLOOR1 + 1, C + 5, A + 26, FLOOR1 + 9, C + 22, mats.plank);
  g.clearBox(A + 7, FLOOR1 + 2, C + 7, A + 24, FLOOR1 + 10, C + 20);
  g.box(A + 7, FLOOR1 + 2, C + 7, A + 24, FLOOR1 + 7, C + 20, mats.grainGold);
  g.box(A + 5, FLOOR1 + 1, C + 26, A + 22, FLOOR1 + 8, C + 40, mats.plank);
  g.clearBox(A + 7, FLOOR1 + 2, C + 28, A + 20, FLOOR1 + 9, C + 38);
  g.box(A + 7, FLOOR1 + 2, C + 28, A + 20, FLOOR1 + 6, C + 38, mats.grainGold);

  // 17-Step Solid Oak Interior Staircase along East wall (FLOOR1 = 12 -> FLOOR2 = 46)
  // Rise = 2 voxels (0.20m) per step, tread = 3 voxels (0.30m) per step, width = 12 voxels (1.20m)
  const IST_X0 = B - 16; // 88
  const IST_X1 = B - 5; // 99
  // Clear stairwell opening through Floor 2 deck & overhead headroom >= 2.6m at every step
  g.clearBox(IST_X0 - 1, FLOOR2 - 1, C + 4, IST_X1 + 1, FLOOR2 + 26, D - 4);
  for (let i = 0; i < 17; i += 1) {
    const sy = FLOOR1 + (i + 1) * 2; // 14, 16, ..., 46
    const sz1 = D - 5 - i * 3; // 71, 68, ..., 23
    const sz0 = sz1 - 2; // 69, 66, ..., 21
    g.box(IST_X0, FLOOR1 + 1, sz0, IST_X1, sy, sz1, mats.plank);
  }
  // Safety timber stair rail along West edge of stairwell on 2F
  g.box(IST_X0 - 2, FLOOR2 + 1, C + 12, IST_X0 - 1, FLOOR2 + 8, D - 5, mats.oakDark);

  // 2F Seed Drying Racks along West-North bay
  g.box(JA + 6, FLOOR2 + 1, JC + 6, JA + 32, FLOOR2 + 8, JC + 16, mats.oakMid);
  g.box(JA + 7, FLOOR2 + 8, JC + 7, JA + 31, FLOOR2 + 9, JC + 15, mats.grainGold);

  // =========================================================================
  // 12. COMPLIANT GLASS PANES & BRACKET-SUPPORTED HARVEST BANNERS
  // =========================================================================
  const glassPanes = Object.freeze([
    Object.freeze({ position: Object.freeze([toLocalX(JA + 24), toLocalY(FLOOR2 + 14), toLocalZ(JD)]), size: Object.freeze([0.7, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xdcc8a0, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(JB - 24), toLocalY(FLOOR2 + 14), toLocalZ(JD)]), size: Object.freeze([0.7, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xdcc8a0, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(JA + 24), toLocalY(FLOOR2 + 14), toLocalZ(JC)]), size: Object.freeze([0.7, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xdcc8a0, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(JB - 24), toLocalY(FLOOR2 + 14), toLocalZ(JC)]), size: Object.freeze([0.7, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xdcc8a0, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(JA), toLocalY(FLOOR2 + 14), toLocalZ(ROOF_MID_Z)]), size: Object.freeze([0.7, 1.1]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xdcc8a0, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(JB), toLocalY(FLOOR2 + 14), toLocalZ(ROOF_MID_Z)]), size: Object.freeze([0.7, 1.1]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xdcc8a0, opacity: 0.36 }),
  ]);

  // 4 Harvest Canvas Banners pinned strictly to the 4 solid iron banner arms (`pin: 'top'`)
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(DECK_X0 + 8), toLocalY(FLOOR2 - 12), toLocalZ(DECK_Z1 + 2)]),
      size: Object.freeze([0.55, 1.0]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerRed,
      amplitude: 0.08,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(DECK_X1 - 8), toLocalY(FLOOR2 - 12), toLocalZ(DECK_Z1 + 2)]),
      size: Object.freeze([0.55, 1.0]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerGreen,
      amplitude: 0.08,
      phase: 1.1,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID - 16), toLocalY(PLATE - 14), toLocalZ(JD + 3)]),
      size: Object.freeze([0.55, 1.2]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerGold,
      amplitude: 0.09,
      phase: 2.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID + 16), toLocalY(PLATE - 14), toLocalZ(JD + 3)]),
      size: Object.freeze([0.55, 1.2]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerGold,
      amplitude: 0.09,
      phase: 2.9,
    }),
  ]);

  return { g, glassPanes, clothParts };
}

export function build(id = entryId, ctx = {}) {
  const { g, glassPanes, clothParts } = buildGranaryVoxels();
  const signGrid = buildWheatSheafSignGrid();

  ctx.inspectGrid?.(g, 'root');
  ctx.inspectGrid?.(signGrid, SIGN_NODE);

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.84,
    metalness: 0.14,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts,
  });

  // Build & attach the real separable `granary_wheat_sheaf_sign` child mesh with real buffers
  const signHandle = buildCraftAssetHandle(SIGN_NODE, signGrid, {
    lodLevel: effectiveCtx.lodLevel,
    pivotOrigin: 'center',
  });
  const [px, py, pz] = SIGN_PIVOT_WORLD;
  for (const buf of signHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += px;
      pos[i + 1] += py;
      pos[i + 2] += pz;
    }
  }

  const signGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: SIGN_NODE,
    position: new Vector3(px, py, pz),
    quaternion: new Quaternion(0, 0, 0, 1),
    scale: new Vector3(1, 1, 1),
    buffers: signHandle.object3D?.buffers ?? [],
    children: [],
    userData: {
      kineticNode: SIGN_NODE,
      pivotLocal: SIGN_PIVOT_WORLD,
      bounds: signHandle.bounds,
    },
  };

  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) {
      handle.object3D.children = [];
    }
    handle.object3D.children.push(signGroup);
    if (typeof handle.object3D.getObjectByName !== 'function') {
      handle.object3D.getObjectByName = function getObjectByName(name) {
        if (this.name === name) return this;
        for (const ch of this.children ?? []) {
          if (ch?.name === name) return ch;
          if (typeof ch?.getObjectByName === 'function') {
            const hit = ch.getObjectByName(name);
            if (hit) return hit;
          }
        }
        return undefined;
      };
    }
  }

  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.atomicSpec = atomicSpec;
  return handle;
}
