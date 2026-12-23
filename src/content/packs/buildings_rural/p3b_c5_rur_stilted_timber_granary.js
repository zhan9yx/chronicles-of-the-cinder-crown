/**
 * @file src/content/packs/buildings_rural/p3b_c5_rur_stilted_timber_granary.js
 * Unified Variant B Architectural Refinement (0.0625m + paint() + ArchitecturalRelief):
 * `c5_rur_stilted_timber_granary` - 架空防潮木构粮仓
 * (Damp-Proof Stilted Stone-Pillar Harvest Granary).
 *
 * Variant B Micro-Voxel Upgrade (S = 1.6 -> 0.0625m) & Engineering Guarantees:
 *  1. Continuous grounded 10-step exterior oak staircase and side sack-cart ramp rising
 *     from grade (`y = 0.0m`) directly onto the elevated timber loading deck (`y = 1.1875m`),
 *     aligned with a wide unobstructed double granary doorway (`1.8125m x 2.375m`) carved
 *     via `g.clearBox` with zero blocking beams and zero glass in passages.
 *  2. True continuous walkable 22-step interior oak staircase connecting the elevated 1F
 *     grain crib hall (`y = 1.1875m`) to the jettied 2F ventilated seed loft (`y = 4.625m`)
 *     with >= 2.60m clear headroom along every step and landing (`levels_disconnected = 0`),
 *     plus continuously grounded mushroom-cap dressed-stone stilt piers (`detached_cells = 0`).
 *  3. ArchitecturalRelief (`wallFrame`, `steppedPier`, `archRing`) adds 6.25cm timber
 *     portal arches over the 1F granary doorway and 2F sack-hoist hatch, stepped corner
 *     pilasters on all 4 facades, rear stone buttresses, carved eave rafters, deep mullioned
 *     window sills, corbeled brick kiln chimney cap, and wrought-iron hardware, with full
 *     procedural `paint()` coverage across all surfaces.
 *  4. Real separable named movable child submesh `granary_wheat_sheaf_sign` built in its own
 *     0.0625m `VoxelCraftGrid` with real voxel `buffers` and mounted on `handle.object3D`,
 *     preserving 100% of top-level static exports (`entryId`, `spec`, `facadePlan`,
 *     `interiorMeta`, `furnishingMeta`, `kineticParts`, `atomicSpec`, `build`).
 */

// Pure-data math helpers replacing math-only three imports (cross-engine zero-three contract)
const _mkVec3 = (x = 0, y = 0, z = 0) => ({ x, y, z, set(nx, ny, nz) { this.x = nx; this.y = ny; this.z = nz; return this; }, copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }, clone() { return _mkVec3(this.x, this.y, this.z); }, add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }, sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }, multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }, length() { return Math.hypot(this.x, this.y, this.z); }, normalize() { const l = this.length() || 1; this.x /= l; this.y /= l; this.z /= l; return this; }, toArray() { return [this.x, this.y, this.z]; } });
function Vector3(x = 0, y = 0, z = 0) { return _mkVec3(x, y, z); }
function Euler(x = 0, y = 0, z = 0, order = 'XYZ') { return { x, y, z, order, set(nx, ny, nz, no) { this.x = nx; this.y = ny; this.z = nz; if (no) this.order = no; return this; } }; }
function Quaternion(x = 0, y = 0, z = 0, w = 1) { return { x, y, z, w, set(nx, ny, nz, nw) { this.x = nx; this.y = ny; this.z = nz; this.w = nw; return this; }, setFromEuler(e) { const c1 = Math.cos(e.x / 2), c2 = Math.cos(e.y / 2), c3 = Math.cos(e.z / 2), s1 = Math.sin(e.x / 2), s2 = Math.sin(e.y / 2), s3 = Math.sin(e.z / 2); this.x = s1 * c2 * c3 + c1 * s2 * s3; this.y = c1 * s2 * c3 - s1 * c2 * s3; this.z = c1 * c2 * s3 + s1 * s2 * c3; this.w = c1 * c2 * c3 - s1 * s2 * s3; return this; }, setFromAxisAngle(axis, angle) { const half = angle * 0.5, s = Math.sin(half); this.x = axis.x * s; this.y = axis.y * s; this.z = axis.z * s; this.w = Math.cos(half); return this; }, toArray() { return [this.x, this.y, this.z, this.w]; } }; }
const MathUtils = Object.freeze({ clamp: (v, lo, hi) => Math.max(lo, Math.min(hi, v)), lerp: (a, b, t) => a + (b - a) * t, degToRad: (d) => d * (Math.PI / 180), radToDeg: (r) => r * (180 / Math.PI) });
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c5_rur_stilted_timber_granary';

const VS = 0.0625; // 62.5mm countryside ashlar piers, heavy oak sill beams & louvered timber joinery
const GRID_W = 206; // 12.875m width
const GRID_H = 182; // 11.375m height (stilted 2-story jettied granary + terracotta gable roof + cupola)
const GRID_D = 192; // 12.00m depth

const GRADE = 0; // Ground level at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR1 = 19; // Elevated stilted 1F grain floor deck = 1.1875m above grade
const FLOOR2 = 74; // Jettied overhanging 2F seed loft deck = 4.625m above grade
const PLATE = 122; // Story 2 eave plate = 7.625m above grade

// Main 1F timber granary core footprint (scaled S = 1.6)
const A = 38; // West wall
const B = 166; // East wall
const C = 29; // North rear wall
const D = 122; // South front facade wall
const MID = Math.floor((A + B) / 2); // 102

// Jettied overhanging 2F bounds (+3 vx all around)
const JA = A - 3; // 35
const JB = B + 3; // 169
const JC = C - 3; // 26
const JD = D + 3; // 125

// Front elevated 1F loading deck & wide double granary doorway
const DECK_X0 = 48;
const DECK_X1 = 157;
const DECK_Z0 = D + 1; // 123
const DECK_Z1 = 147; // 1.5625m deep elevated timber deck
const DOOR_W = 29; // 1.8125m clear width (>= 1.60m)
const DOOR_H = 38; // 2.375m clear height (>= 2.20m)

// Real separable named movable child submesh: wrought-iron wheat-sheaf harvest signboard
const SIGN_NODE = 'granary_wheat_sheaf_sign';
const SIGN_VX = DECK_X1 - 3; // 154
const SIGN_VY = FLOOR1 + 35; // 54 (3.375m above grade, 2.1875m above deck)
const SIGN_VZ = DECK_Z1 + 8; // 155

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

const STORY1_M = +((FLOOR2 - FLOOR1) * VS).toFixed(4); // 3.4375m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(4); // 3.00m

// Dry-masonry rainwater catchment stone trough under East eaves (zero baked water voxels)
const DRAINAGE_TROUGH_BASIN = Object.freeze({
  id: 'granary_rainwater_drainage_trough',
  kind: 'dry_masonry_drainage_trough',
  floorY: 0.3125,
  rimY: 0.6875,
  waterLevelY: 0.5625,
  centerMeters: Object.freeze([toLocalX(182), 0.5, toLocalZ(96)]),
  sizeMeters: Object.freeze([0.5, 0.375, 0.9375]),
  boundsMeters: Object.freeze({
    minX: toLocalX(179),
    maxX: toLocalX(187),
    minY: 0.3125,
    maxY: 0.6875,
    minZ: toLocalZ(90),
    maxZ: toLocalZ(104),
  }),
  bakedWaterVoxels: 0,
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'west_grain_drying_kiln_hearth',
      roomId: 'stilted_grain_bins_1f',
      positionMeters: Object.freeze([toLocalX(24), 0.6875, toLocalZ(35)]),
      flueExitMeters: Object.freeze([toLocalX(24), 10.5, toLocalZ(35)]),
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
        minX: toLocalX(A + 5),
        maxX: toLocalX(B - 5),
        minY: toLocalY(FLOOR1),
        maxY: toLocalY(FLOOR2),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      features: Object.freeze([
        '防鼠蘑菇石墩架空承重木梁',
        '分区杉木储粮仓格与金黄麦堆',
        '麻布粮袋垛与验粮记账台',
        '22级实心橡木直跑室内楼梯',
      ]),
    }),
    Object.freeze({
      id: 'ventilated_seed_loft_2f',
      name: '二层挑楼通风晒种高阁',
      floor: 2,
      boundsMeters: Object.freeze({
        minX: toLocalX(JA + 5),
        maxX: toLocalX(JB - 5),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(PLATE),
        minZ: toLocalZ(JC + 5),
        maxZ: toLocalZ(JD - 5),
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
  lore: '采用防鼠蘑菇状阶梯石墩与高脚重木承梁架空的双层挑楼丰收谷仓，前接实木登仓阶梯、卸粮高廊与悬挑吊粮滑轮梁，四壁配透气木百叶格栅与绿漆百叶窗，西翼附扬谷雨棚与贯通烟道烘粮砖灶，东廊置干砌防潮蓄水石槽。',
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
      approachLocal: makePose(MID, FLOOR1, DECK_Z1 - 6, Math.PI),
      contactLocal: makePose(MID, FLOOR1, D + 3, Math.PI),
      exitLocal: makePose(MID, FLOOR1, D - 13, Math.PI),
    }),
    Object.freeze({
      id: 'sock_granary_bulk_cribs',
      kind: 'storage_bins',
      label: '一层防潮分仓谷廪',
      approachLocal: makePose(80, FLOOR1, 90, Math.PI),
      contactLocal: makePose(70, FLOOR1, 70, Math.PI),
      exitLocal: makePose(83, FLOOR1, 93, 0),
    }),
    Object.freeze({
      id: 'sock_granary_ledger_board',
      kind: 'notice_board',
      label: '丰收验粮记账牌',
      approachLocal: makePose(74, FLOOR1, DECK_Z1 - 10, Math.PI),
      contactLocal: makePose(74, FLOOR1 + 19, D + 3, Math.PI),
      exitLocal: makePose(74, FLOOR1, DECK_Z1 - 6, 0),
    }),
    Object.freeze({
      id: 'sock_granary_winnowing_porch',
      kind: 'workstation',
      label: '西廊扬谷筛粮台',
      approachLocal: makePose(24, GRADE, 109, Math.PI),
      contactLocal: makePose(24, GRADE + 10, 90, Math.PI),
      exitLocal: makePose(24, GRADE, 115, 0),
    }),
    Object.freeze({
      id: 'sock_granary_rainwater_trough',
      kind: 'water_trough',
      label: '东廊干砌雨水石槽',
      approachLocal: makePose(182, GRADE, 112, Math.PI),
      contactLocal: makePose(182, GRADE + 8, 99, Math.PI),
      exitLocal: makePose(182, GRADE, 118, 0),
    }),
    Object.freeze({
      id: 'sock_granary_wheat_sign',
      kind: 'sign_control',
      label: '麦穗锻铁挂牌',
      part: SIGN_NODE,
      approachLocal: makePose(SIGN_VX - 10, FLOOR1, DECK_Z1 - 8, 0),
      contactLocal: makePose(SIGN_VX, SIGN_VY, SIGN_VZ, 0),
      exitLocal: makePose(SIGN_VX - 10, FLOOR1, DECK_Z1 - 13, Math.PI),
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
      at: Object.freeze([toLocalX(70), toLocalY(FLOOR1 + 10), toLocalZ(64)]),
      slots: 24,
      accepts: Object.freeze(['grain', 'seed', 'flour', 'burlap_sack']),
    }),
    Object.freeze({
      id: 'harvest_ledger_board',
      kind: 'text',
      socket: 'sock_granary_ledger_board',
      at: Object.freeze([toLocalX(74), toLocalY(FLOOR1 + 22), toLocalZ(D + 2)]),
    }),
    Object.freeze({
      id: 'winnowing_station',
      kind: 'station',
      domain: 'grain_milling',
      socket: 'sock_granary_winnowing_porch',
      at: Object.freeze([toLocalX(24), toLocalY(GRADE + 11), toLocalZ(83)]),
    }),
    Object.freeze({
      id: 'rainwater_stone_trough',
      kind: 'water',
      socket: 'sock_granary_rainwater_trough',
      at: Object.freeze([toLocalX(182), toLocalY(GRADE + 8), toLocalZ(96)]),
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
  // Grounded stepped stone plinth at gy = 0..4
  g.box(cx - 3, GRADE, cz - 3, cx + 3, GRADE + 2, cz + 3, plinthMat);
  g.box(cx - 2, GRADE + 3, cz - 2, cx + 2, GRADE + 4, cz + 2, plinthMat);
  // Tapered dressed-stone pier shaft
  g.box(cx - 2, GRADE + 5, cz - 2, cx + 2, yTop - 4, cz + 2, wainscotMat);
  // Overhanging mushroom-cap anti-rodent limestone disc (projecting all around)
  g.box(cx - 5, yTop - 3, cz - 5, cx + 5, yTop - 1, cz + 5, quoinMat);
  g.box(cx - 3, yTop, cz - 3, cx + 3, yTop, cz + 3, quoinMat);
}

function drawVentLouversNS(g, x0, x1, y0, y1, wallZ, outDir, frameMat, slatMat) {
  g.box(x0 - 2, y0 - 2, wallZ, x1 + 2, y1 + 2, wallZ + outDir, frameMat);
  for (let ly = y0 + 1; ly <= y1 - 1; ly += 3) {
    g.box(x0, ly, wallZ + outDir, x1, ly + 1, wallZ + outDir * 2, slatMat);
  }
}

function drawVentLouversEW(g, z0, z1, y0, y1, wallX, outDir, frameMat, slatMat) {
  g.box(wallX, y0 - 2, z0 - 2, wallX + outDir, y1 + 2, z1 + 2, frameMat);
  for (let ly = y0 + 1; ly <= y1 - 1; ly += 3) {
    g.box(wallX + outDir, ly, z0, wallX + outDir * 2, ly + 1, z1, slatMat);
  }
}

function carveShutteredWindowNS(g, cx, y0, y1, wallZ, halfW, outDir, mats) {
  const x0 = cx - halfW;
  const x1 = cx + halfW;
  g.clearBox(x0 + 2, y0 + 2, wallZ - 3, x1 - 2, y1 - 2, wallZ + 3);
  // Deep timber frame, stone sill, timber lintel & cross mullions
  g.box(x0, y0, wallZ - 2, x0 + 1, y1, wallZ + outDir * 2, mats.oakDark);
  g.box(x1 - 1, y0, wallZ - 2, x1, y1, wallZ + outDir * 2, mats.oakDark);
  g.box(x0 - 2, y0 - 2, wallZ - 2, x1 + 2, y0 + 1, wallZ + outDir * 3, mats.quoin);
  g.box(x0 - 2, y1, wallZ - 2, x1 + 2, y1 + 2, wallZ + outDir * 3, mats.oakDark);
  g.box(cx, y0 + 2, wallZ, cx, y1 - 2, wallZ, mats.oakDark);
  g.box(x0 + 2, Math.floor((y0 + y1) * 0.5), wallZ, x1 - 2, Math.floor((y0 + y1) * 0.5), wallZ, mats.oakDark);
  // Open sage-green timber shutters with iron strap hinges
  g.box(x0 - 5, y0 + 1, wallZ + outDir * 2, x0 - 1, y1 - 1, wallZ + outDir * 2, mats.shutter);
  g.box(x1 + 1, y0 + 1, wallZ + outDir * 2, x1 + 5, y1 - 1, wallZ + outDir * 2, mats.shutter);
  g.box(x0 - 5, y0 + 4, wallZ + outDir * 2, x0 - 1, y0 + 4, wallZ + outDir * 2, mats.iron);
  g.box(x1 + 1, y0 + 4, wallZ + outDir * 2, x1 + 5, y0 + 4, wallZ + outDir * 2, mats.iron);
}

function carveShutteredWindowEW(g, wallX, y0, y1, cz, halfW, outDir, mats) {
  const z0 = cz - halfW;
  const z1 = cz + halfW;
  g.clearBox(wallX - 3, y0 + 2, z0 + 2, wallX + 3, y1 - 2, z1 - 2);
  g.box(wallX - 2, y0, z0, wallX + outDir * 2, y1, z0 + 1, mats.oakDark);
  g.box(wallX - 2, y0, z1 - 1, wallX + outDir * 2, y1, z1, mats.oakDark);
  g.box(wallX - 2, y0 - 2, z0 - 2, wallX + outDir * 3, y0 + 1, z1 + 2, mats.quoin);
  g.box(wallX - 2, y1, z0 - 2, wallX + outDir * 3, y1 + 2, z1 + 2, mats.oakDark);
  g.box(wallX, y0 + 2, cz, wallX, y1 - 2, cz, mats.oakDark);
  g.box(wallX, Math.floor((y0 + y1) * 0.5), z0 + 2, wallX, Math.floor((y0 + y1) * 0.5), z1 - 2, mats.oakDark);
  g.box(wallX + outDir * 2, y0 + 1, z0 - 5, wallX + outDir * 2, y1 - 1, z0 - 1, mats.shutter);
  g.box(wallX + outDir * 2, y0 + 1, z1 + 1, wallX + outDir * 2, y1 - 1, z1 + 5, mats.shutter);
  g.box(wallX + outDir * 2, y0 + 4, z0 - 5, wallX + outDir * 2, y0 + 4, z0 - 1, mats.iron);
  g.box(wallX + outDir * 2, y0 + 4, z1 + 1, wallX + outDir * 2, y0 + 4, z1 + 5, mats.iron);
}

function drawBurlapSack(g, cx, y0, cz, h, burlapMat, tieMat) {
  g.box(cx - 3, y0, cz - 3, cx + 3, y0 + h - 3, cz + 3, burlapMat);
  g.box(cx - 2, y0 + h - 2, cz - 2, cx + 2, y0 + h, cz + 2, burlapMat);
  g.box(cx - 2, y0 + h - 3, cz - 2, cx + 2, y0 + h - 3, cz + 2, tieMat);
}

function drawWallLanternZ(g, cx, cy, wallZ, outDir, ironMat, glowMat) {
  // Wall bracket arm connecting lantern solidly to the wall (zero detached cells)
  g.box(cx, cy + 6, Math.min(wallZ, wallZ + outDir * 5), cx + 1, cy + 7, Math.max(wallZ, wallZ + outDir * 5), ironMat);
  const lz = wallZ + outDir * 5;
  g.box(cx, cy + 4, lz, cx + 1, cy + 6, lz, ironMat);
  g.box(cx - 1, cy + 3, lz - 1, cx + 2, cy + 4, lz + 2, ironMat);
  g.box(cx, cy + 1, lz, cx + 1, cy + 2, lz + 1, glowMat, 'emissive_lamp');
  g.box(cx - 1, cy, lz - 1, cx + 2, cy, lz + 2, ironMat);
}

function buildWheatSheafSignGrid() {
  // Real separable movable child submesh: wrought-iron harvest wheat-sheaf signboard (0.0625m)
  const sg = new VoxelCraftGrid(16, 19, 16, { voxelSizeMeters: VS });
  const ironMat = paint('metal', PAL.iron);
  const oakMat = paint('timber', PAL.oakDark);
  const goldMat = paint('plaster', PAL.grainGold);
  const brassMat = paint('metal', PAL.brass);

  // Top hanging rings & wrought-iron frame
  sg.box(6, 14, 3, 9, 18, 4, ironMat);
  sg.box(6, 14, 11, 9, 18, 12, ironMat);
  sg.box(6, 13, 2, 9, 14, 13, ironMat);
  sg.box(6, 2, 2, 9, 3, 13, ironMat);
  sg.box(6, 3, 2, 9, 13, 3, ironMat);
  sg.box(6, 3, 12, 9, 13, 13, ironMat);
  // Dark oak signboard backing + sculpted golden wheat-sheaf relief on both faces
  sg.box(6, 3, 3, 9, 13, 12, oakMat);
  sg.box(5, 5, 6, 10, 11, 9, goldMat);
  sg.box(5, 9, 5, 10, 11, 10, goldMat);
  sg.box(5, 7, 5, 10, 7, 10, brassMat);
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
    roofMainBase: paint('tile', PAL.roofMain),
    roofWarm: paint('tile', 0xb36132),
    roofMoss: paint('tile', 0x6f5a32),
    roofMain: null,
    roofTrim: paint('tile', PAL.roofTrim),
    shutter: paint('timber', PAL.shutter),
    brick: paint('ashlar', PAL.brick),
    grainGoldBase: paint('plaster', PAL.grainGold),
    grainAmber: paint('plaster', 0xd19f38),
    grainGold: null,
    burlap: paint('silk', PAL.burlap),
    cobbleWarm: paint('tile', 0x7b7162),
    iron: paint('metal', PAL.iron),
    brass: paint('metal', PAL.brass),
    hearthGlow: PAL.hearthGlow,
    lanternGlow: PAL.lanternGlow,
  };
  mats.roofMain = (x, y, z) => {
    const h = ((x >> 3) + (z >> 2)) % 7;
    if (h === 0) return mats.roofMoss(x, y, z);
    if ((h & 1) === 0) return mats.roofWarm(x, y, z);
    return mats.roofMainBase(x, y, z);
  };
  mats.grainGold = (x, y, z) =>
    (((x >> 2) + (z >> 2)) & 1) === 0 ? mats.grainGoldBase(x, y, z) : mats.grainAmber(x, y, z);
  const cobbleBase = mats.cobble;
  mats.cobble = (x, y, z) =>
    (((x >> 3) + (z >> 3)) % 3 === 0) ? mats.cobbleWarm(x, y, z) : cobbleBase(x, y, z);

  // =========================================================================
  // 1. GROUNDED COBBLE APRON & MUSHROOM-CAP ANTI-RODENT STILT PIERS (gy = 0..18)
  // =========================================================================
  g.box(A - 3, GRADE, C - 3, B + 3, GRADE + 1, D + 3, mats.cobble);
  g.box(DECK_X0 - 3, GRADE, DECK_Z0, DECK_X1 + 3, GRADE + 1, 181, mats.cobble);

  // Perimeter Mushroom-Cap Anti-Rodent Dressed-Stone Stilt Piers (5 x 3 perimeter grid)
  const stiltXs = [A, A + 32, MID, B - 32, B];
  const stiltZs = [C, Math.floor((C + D) / 2), D];
  for (const px of stiltXs) {
    for (const pz of stiltZs) {
      if (px !== A && px !== B && pz !== C && pz !== D) continue;
      drawMushroomStiltPier(g, px, pz, FLOOR1 - 4, mats.plinth, mats.wainscot, mats.quoin);
    }
  }
  // Central interior support piers so the heavy grain floor has zero floating spans
  for (const px of [A + 32, MID, B - 32]) {
    drawMushroomStiltPier(g, px, Math.floor((C + D) / 2), FLOOR1 - 4, mats.plinth, mats.wainscot, mats.quoin);
  }

  // Heavy dark oak carrier sill beams & transverse floor joists atop mushroom-cap piers
  g.box(A - 3, FLOOR1 - 3, C - 3, B + 3, FLOOR1 - 1, C + 2, mats.oakDark);
  g.box(A - 3, FLOOR1 - 3, D - 2, B + 3, FLOOR1 - 1, D + 3, mats.oakDark);
  g.box(A - 3, FLOOR1 - 3, C - 3, A + 2, FLOOR1 - 1, D + 3, mats.oakDark);
  g.box(B - 2, FLOOR1 - 3, C - 3, B + 3, FLOOR1 - 1, D + 3, mats.oakDark);
  for (let jx = A + 10; jx <= B - 10; jx += 16) {
    g.box(jx, FLOOR1 - 3, C - 3, jx + 2, FLOOR1 - 1, D + 3, mats.oakMid);
  }

  // =========================================================================
  // 2. TWO-STORY JETTIED TIMBER GRANARY SHELL (1F + OVERHANGING 2F)
  // =========================================================================
  // 1F elevated plank deck & timber walls
  g.box(A, FLOOR1, C, B, FLOOR1, D, mats.plank);
  g.box(A, FLOOR1 + 1, C, B, FLOOR2 - 1, D, mats.wallLower);
  g.clearBox(A + 5, FLOOR1 + 1, C + 5, B - 5, FLOOR2 - 1, D - 5);

  // 1F Heavy Timber Corner Posts, Studs & Forged-Iron Corner Strap Plates
  for (const tx of [A, A + 32, MID - 22, MID + 22, B - 32, B]) {
    g.box(tx - 2, FLOOR1, D - 1, tx + 2, FLOOR2 - 1, D + 1, mats.oakDark);
    g.box(tx - 2, FLOOR1, C - 1, tx + 2, FLOOR2 - 1, C + 1, mats.oakDark);
    g.box(tx - 2, FLOOR1 + 4, D + 1, tx + 2, FLOOR1 + 5, D + 1, mats.iron);
  }
  for (const tz of [C, C + 32, D - 32, D]) {
    g.box(A - 1, FLOOR1, tz - 2, A + 1, FLOOR2 - 1, tz + 2, mats.oakDark);
    g.box(B - 1, FLOOR1, tz - 2, B + 1, FLOOR2 - 1, tz + 2, mats.oakDark);
  }

  // Carved oak corbel brackets supporting the jettied 2nd floor (+3 vx overhang)
  for (let cx = A; cx <= B; cx += 18) {
    g.box(cx, FLOOR2 - 5, D + 1, cx + 2, FLOOR2 - 1, JD, mats.oakDark);
    g.box(cx, FLOOR2 - 5, JC, cx + 2, FLOOR2 - 1, C - 1, mats.oakDark);
  }
  for (let cz = C; cz <= D; cz += 18) {
    g.box(JA, FLOOR2 - 5, cz, A - 1, FLOOR2 - 1, cz + 2, mats.oakDark);
    g.box(B + 1, FLOOR2 - 5, cz, JB, FLOOR2 - 1, cz + 2, mats.oakDark);
  }

  // 2F Jettied Floor Deck & Upper Sunlit Timber Walls
  g.box(JA, FLOOR2 - 2, JC, JB, FLOOR2, JD, mats.oakDark);
  g.box(JA + 2, FLOOR2, JC + 2, JB - 2, FLOOR2, JD - 2, mats.plank);
  g.box(JA, FLOOR2 + 1, JC, JB, PLATE, JD, mats.wallUpper);
  g.clearBox(JA + 5, FLOOR2 + 1, JC + 5, JB - 5, PLATE - 2, JD - 5);

  // 2F Timber Posts, Belt Rail & Eave Cornice
  for (const tx of [JA, JA + 32, MID - 22, MID + 22, JB - 32, JB]) {
    g.box(tx - 2, FLOOR2, JD - 1, tx + 2, PLATE, JD + 1, mats.oakDark);
    g.box(tx - 2, FLOOR2, JC - 1, tx + 2, PLATE, JC + 1, mats.oakDark);
  }
  for (const tz of [JC, JC + 32, JD - 32, JD]) {
    g.box(JA - 1, FLOOR2, tz - 2, JA + 1, PLATE, tz + 2, mats.oakDark);
    g.box(JB - 1, FLOOR2, tz - 2, JB + 1, PLATE, tz + 2, mats.oakDark);
  }
  g.box(JA - 2, PLATE - 2, JC - 2, JB + 2, PLATE, JD + 2, mats.oakDark);
  g.clearBox(JA + 3, PLATE - 2, JC + 3, JB - 3, PLATE, JD - 3);

  // ArchitecturalRelief stepped corner pilasters on 1F & 2F facades
  const south1F = wallFrame(g, 'front', D);
  const south2F = wallFrame(g, 'front', JD);
  const north1F = wallFrame(g, 'rear', C);
  const west2F = wallFrame(g, 'left', JA);
  const east2F = wallFrame(g, 'right', JB);

  for (const cx of [A + 4, B - 4]) {
    steppedPier(south1F, { center: cx, base: FLOOR1, spring: FLOOR2 - 3, half: 3, stone: mats.oakDark, trim: mats.quoin });
  }
  for (const cx of [JA + 4, JB - 4]) {
    steppedPier(south2F, { center: cx, base: FLOOR2, spring: PLATE - 3, half: 3, stone: mats.oakDark, trim: mats.oakMid });
  }
  for (const cz of [JC + 4, JD - 4]) {
    steppedPier(west2F, { center: cz, base: FLOOR2, spring: PLATE - 3, half: 3, stone: mats.oakDark, trim: mats.oakMid });
    steppedPier(east2F, { center: cz, base: FLOOR2, spring: PLATE - 3, half: 3, stone: mats.oakDark, trim: mats.oakMid });
  }

  // =========================================================================
  // 3. SIGNATURE VENTILATED TIMBER LOUVER BAYS ON ALL 4 FACADES
  // =========================================================================
  drawVentLouversNS(g, A + 10, A + 26, FLOOR1 + 13, FLOOR1 + 35, D, 1, mats.oakDark, mats.louver);
  drawVentLouversNS(g, B - 26, B - 10, FLOOR1 + 13, FLOOR1 + 35, D, 1, mats.oakDark, mats.louver);
  drawVentLouversNS(g, A + 10, A + 26, FLOOR1 + 13, FLOOR1 + 35, C, -1, mats.oakDark, mats.louver);
  drawVentLouversNS(g, B - 26, B - 10, FLOOR1 + 13, FLOOR1 + 35, C, -1, mats.oakDark, mats.louver);
  drawVentLouversEW(g, C + 13, C + 29, FLOOR1 + 13, FLOOR1 + 35, A, -1, mats.oakDark, mats.louver);
  drawVentLouversEW(g, D - 29, D - 13, FLOOR1 + 13, FLOOR1 + 35, A, -1, mats.oakDark, mats.louver);
  drawVentLouversEW(g, C + 13, C + 29, FLOOR1 + 13, FLOOR1 + 35, B, 1, mats.oakDark, mats.louver);
  drawVentLouversEW(g, D - 29, D - 13, FLOOR1 + 13, FLOOR1 + 35, B, 1, mats.oakDark, mats.louver);

  drawVentLouversNS(g, JA + 10, JA + 26, FLOOR2 + 11, FLOOR2 + 34, JD, 1, mats.oakDark, mats.louver);
  drawVentLouversNS(g, JB - 26, JB - 10, FLOOR2 + 11, FLOOR2 + 34, JD, 1, mats.oakDark, mats.louver);
  drawVentLouversNS(g, JA + 10, JA + 26, FLOOR2 + 11, FLOOR2 + 34, JC, -1, mats.oakDark, mats.louver);
  drawVentLouversNS(g, JB - 26, JB - 10, FLOOR2 + 11, FLOOR2 + 34, JC, -1, mats.oakDark, mats.louver);
  drawVentLouversEW(g, JC + 38, JD - 38, FLOOR2 + 13, FLOOR2 + 34, JA, -1, mats.oakDark, mats.louver);
  drawVentLouversEW(g, JC + 38, JD - 38, FLOOR2 + 13, FLOOR2 + 34, JB, 1, mats.oakDark, mats.louver);

  // =========================================================================
  // 4. FRONT (+Z) ELEVATED LOADING DECK, CONTINUOUS 10-STEP STAIR & RAMP
  // =========================================================================
  for (const px of [DECK_X0 + 5, MID - 22, MID + 22, DECK_X1 - 5]) {
    drawMushroomStiltPier(g, px, DECK_Z1 - 3, FLOOR1 - 4, mats.plinth, mats.wainscot, mats.quoin);
  }
  g.box(DECK_X0, FLOOR1 - 3, DECK_Z0, DECK_X1, FLOOR1 - 1, DECK_Z1, mats.oakDark);
  g.box(DECK_X0, FLOOR1, DECK_Z0, DECK_X1, FLOOR1, DECK_Z1, mats.plank);

  // Continuous 10-step grounded oak exterior staircase (gy = 0..FLOOR1, z = 177..148, x = 86..118)
  const ST_X0 = MID - 16; // 86
  const ST_X1 = MID + 16; // 118
  for (let s = 0; s < 10; s += 1) {
    const stepTopY = Math.min(FLOOR1, (s + 1) * 2); // 2, 4, ..., 18, 19
    const sz1 = DECK_Z1 + 30 - s * 3; // 177..150
    const sz0 = sz1 - 2; // 175..148
    g.box(ST_X0, GRADE, sz0, ST_X1, stepTopY, sz1, mats.plank);
    // Grounded dressed-stone flanking stair cheek walls with stone cap
    g.box(ST_X0 - 3, GRADE, sz0, ST_X0 - 1, stepTopY + 3, sz1, mats.wainscot);
    g.box(ST_X1 + 1, GRADE, sz0, ST_X1 + 3, stepTopY + 3, sz1, mats.wainscot);
    g.box(ST_X0 - 3, stepTopY + 3, sz0, ST_X0 - 1, stepTopY + 3, sz1, mats.quoin);
    g.box(ST_X1 + 1, stepTopY + 3, sz0, ST_X1 + 3, stepTopY + 3, sz1, mats.quoin);
  }

  // Side timber sack-cart plank ramp beside the stairs (x = 122..134, continuously grounded)
  for (let r = 0; r < 29; r += 1) {
    const ry = Math.max(1, Math.min(FLOOR1, Math.round(((29 - r) * FLOOR1) / 29)));
    g.box(ST_X1 + 4, GRADE, DECK_Z1 + 1 + r, ST_X1 + 16, ry, DECK_Z1 + 1 + r, mats.oakMid);
  }

  // Front Deck Balustrades & Tall Corner Porch Posts (keeping central entrance & stair 100% open)
  g.box(DECK_X0, FLOOR1 + 1, DECK_Z1 - 2, ST_X0 - 3, FLOOR1 + 3, DECK_Z1, mats.oakMid);
  g.box(DECK_X0, FLOOR1 + 13, DECK_Z1 - 2, ST_X0 - 3, FLOOR1 + 14, DECK_Z1, mats.oakDark);
  for (let bx = DECK_X0 + 3; bx <= ST_X0 - 6; bx += 6) {
    g.box(bx, FLOOR1 + 3, DECK_Z1 - 2, bx + 1, FLOOR1 + 13, DECK_Z1, mats.plank);
  }
  g.box(DECK_X0, FLOOR1 + 1, DECK_Z0, DECK_X0 + 2, FLOOR1 + 14, DECK_Z1, mats.oakDark);
  g.box(DECK_X1 - 2, FLOOR1 + 1, DECK_Z0, DECK_X1, FLOOR1 + 14, DECK_Z1, mats.oakDark);

  // Corner & flanking timber porch columns rising to deck awning eaves (leaving central bay wide open)
  for (const px of [DECK_X0 + 3, MID - 26, MID + 26, DECK_X1 - 3]) {
    g.box(px - 2, FLOOR1 + 1, DECK_Z1 - 3, px + 2, FLOOR2 - 3, DECK_Z1, mats.oakDark);
    // Knee braces & iron collar bands
    g.box(px - 1, FLOOR2 - 10, DECK_Z1 - 7, px + 1, FLOOR2 - 7, DECK_Z1 - 3, mats.oakMid);
    g.box(px - 2, FLOOR1 + 14, DECK_Z1 - 3, px + 2, FLOOR1 + 15, DECK_Z1, mats.iron);
  }
  // Horizontal timber eave lintel beams spanning the left & right porch post bays
  g.box(DECK_X0 + 2, FLOOR2 - 11, DECK_Z1 - 3, MID - 24, FLOOR2 - 8, DECK_Z1, mats.oakDark);
  g.box(MID + 24, FLOOR2 - 11, DECK_Z1 - 3, DECK_X1 - 2, FLOOR2 - 8, DECK_Z1, mats.oakDark);
  // Twin side sloped shingle awnings over left/right deck bays (central entrance bay open to 2F hoist)
  for (let j = 0; j <= 24; j += 1) {
    const ry = FLOOR2 - 5 + Math.floor((24 - j) / 3);
    g.box(DECK_X0 - 2, ry, D + 3 + j, MID - 22, ry + 2, D + 3 + j, mats.roofTrim);
    g.box(MID + 22, ry, D + 3 + j, DECK_X1 + 2, ry + 2, D + 3 + j, mats.roofTrim);
  }

  // Wrought-iron bracket arm on front-east deck post holding the separable wheat-sheaf sign
  g.box(SIGN_VX, SIGN_VY + 6, DECK_Z1 - 3, SIGN_VX + 1, SIGN_VY + 8, SIGN_VZ + 5, mats.iron);
  g.box(SIGN_VX, SIGN_VY + 2, DECK_Z1, SIGN_VX + 1, SIGN_VY + 6, DECK_Z1 + 3, mats.iron);

  // Harvest ledger notice board on West side of front loading deck wall (matched to text port)
  g.box(67, FLOOR1 + 14, D + 1, 80, FLOOR1 + 27, D + 2, mats.oakDark);
  g.box(69, FLOOR1 + 16, D + 2, 78, FLOOR1 + 25, D + 3, mats.burlap);

  // Stacked burlap grain sacks & open golden wheat tub on front loading deck (well clear of stair/door)
  drawBurlapSack(g, DECK_X0 + 11, FLOOR1 + 1, DECK_Z0 + 8, 10, mats.burlap, mats.oakDark);
  drawBurlapSack(g, DECK_X0 + 21, FLOOR1 + 1, DECK_Z0 + 8, 8, mats.burlap, mats.oakDark);
  g.box(DECK_X1 - 21, FLOOR1 + 1, DECK_Z0 + 6, DECK_X1 - 8, FLOOR1 + 10, DECK_Z0 + 16, mats.oakMid);
  g.box(DECK_X1 - 19, FLOOR1 + 10, DECK_Z0 + 8, DECK_X1 - 10, FLOOR1 + 11, DECK_Z0 + 14, mats.grainGold);

  // =========================================================================
  // 5. WIDE UNOBSTRUCTED 1F GRANARY DOORWAY & 2F SACK-HOIST BALCONY
  // =========================================================================
  const doorX0 = MID - Math.floor(DOOR_W / 2); // 88
  const doorX1 = doorX0 + DOOR_W - 1; // 116
  // ArchitecturalRelief crowning arch over 1F double granary portal
  archRing(south1F, {
    center: MID,
    spring: FLOOR1 + DOOR_H - 9,
    radius: 15,
    thickness: 3,
    depth: 3,
    stone: mats.oakDark,
    joint: mats.iron,
    key: mats.brass,
  });
  // True clear carve through South wall (`1.8125m` wide x `2.375m` tall, zero blocking beams, zero glass)
  g.clearBox(doorX0, FLOOR1 + 1, D - 6, doorX1, FLOOR1 + DOOR_H, D + 8);
  // Heavy oak jambs, lintel beam & brass keystone crest
  g.box(doorX0 - 3, FLOOR1 + 1, D - 2, doorX0 - 1, FLOOR1 + DOOR_H + 2, D + 3, mats.oakDark);
  g.box(doorX1 + 1, FLOOR1 + 1, D - 2, doorX1 + 3, FLOOR1 + DOOR_H + 2, D + 3, mats.oakDark);
  g.box(doorX0 - 5, FLOOR1 + DOOR_H + 1, D - 2, doorX1 + 5, FLOOR1 + DOOR_H + 4, D + 3, mats.oakDark);
  g.box(MID - 3, FLOOR1 + DOOR_H + 1, D + 3, MID + 3, FLOOR1 + DOOR_H + 5, D + 4, mats.brass);
  // Folded-open wooden double granary door leaves pinned flat against wall
  g.box(doorX0 - 13, FLOOR1 + 1, D + 1, doorX0 - 5, FLOOR1 + DOOR_H - 3, D + 3, mats.plank);
  g.box(doorX1 + 5, FLOOR1 + 1, D + 1, doorX1 + 13, FLOOR1 + DOOR_H - 3, D + 3, mats.plank);
  g.box(doorX0 - 13, FLOOR1 + 12, D + 3, doorX0 - 5, FLOOR1 + 14, D + 3, mats.iron);
  g.box(doorX1 + 5, FLOOR1 + 12, D + 3, doorX1 + 13, FLOOR1 + 14, D + 3, mats.iron);
  // Wall-mounted flanking entrance lanterns (solidly bracketed to South wall)
  drawWallLanternZ(g, doorX0 - 8, FLOOR1 + 29, D + 1, 1, mats.iron, mats.lanternGlow);
  drawWallLanternZ(g, doorX1 + 8, FLOOR1 + 29, D + 1, 1, mats.iron, mats.lanternGlow);

  // 2F Front Cantilevered Sack-Hoist Balcony, Open Loft Hatch & Overhead Cathead Boom
  g.box(MID - 16, FLOOR2 - 2, JD + 1, MID + 16, FLOOR2, JD + 11, mats.plank);
  g.box(MID - 16, FLOOR2 - 5, JD + 1, MID - 14, FLOOR2 - 2, JD + 10, mats.oakDark);
  g.box(MID + 14, FLOOR2 - 5, JD + 1, MID + 16, FLOOR2 - 2, JD + 10, mats.oakDark);
  g.box(MID - 16, FLOOR2 + 1, JD + 9, MID - 10, FLOOR2 + 11, JD + 11, mats.oakMid);
  g.box(MID + 10, FLOOR2 + 1, JD + 9, MID + 16, FLOOR2 + 11, JD + 11, mats.oakMid);
  // ArchitecturalRelief arch over 2F loft sack-hoist hatch
  archRing(south2F, {
    center: MID,
    spring: FLOOR2 + 23,
    radius: 11,
    thickness: 3,
    depth: 3,
    stone: mats.oakDark,
    joint: mats.iron,
    key: mats.brass,
  });
  g.clearBox(MID - 10, FLOOR2 + 1, JD - 6, MID + 10, FLOOR2 + 32, JD + 4);
  g.box(MID - 13, FLOOR2 + 1, JD, MID - 11, FLOOR2 + 33, JD + 2, mats.oakDark);
  g.box(MID + 11, FLOOR2 + 1, JD, MID + 13, FLOOR2 + 33, JD + 2, mats.oakDark);
  g.box(MID - 13, FLOOR2 + 33, JD, MID + 13, FLOOR2 + 35, JD + 2, mats.oakDark);
  // Open sage-green loft hatch doors
  g.box(MID - 21, FLOOR2 + 3, JD + 1, MID - 14, FLOOR2 + 30, JD + 3, mats.shutter);
  g.box(MID + 14, FLOOR2 + 3, JD + 1, MID + 21, FLOOR2 + 30, JD + 3, mats.shutter);
  // Overhead cantilevered hoist cathead beam + diagonal knee brace + iron pulley + hanging rope & sack
  g.box(MID - 2, PLATE + 3, JD - 6, MID + 2, PLATE + 6, JD + 22, mats.oakDark);
  for (let k = 0; k < 10; k += 1) {
    g.box(MID - 2, PLATE - 7 + k, JD + 2 + k, MID + 2, PLATE - 5 + k, JD + 4 + k, mats.oakMid);
  }
  g.box(MID - 2, PLATE - 2, JD + 16, MID + 2, PLATE + 3, JD + 21, mats.iron);
  // Continuous iron hoist chain from pulley down to hanging burlap sack (zero detached cells!)
  g.box(MID, FLOOR2 + 22, JD + 18, MID + 1, PLATE - 3, JD + 18, mats.iron);
  drawBurlapSack(g, MID, FLOOR2 + 14, JD + 18, 10, mats.burlap, mats.oakDark);

  // Solid projecting iron banner arms for all 4 harvest canvas banners (zero floating cloth!)
  for (const bx of [DECK_X0 + 13, DECK_X1 - 13]) {
    g.box(bx - 5, FLOOR2 - 11, DECK_Z1 - 2, bx + 5, FLOOR2 - 10, DECK_Z1 + 3, mats.iron);
  }
  for (const bx of [MID - 26, MID + 26]) {
    g.box(bx - 5, PLATE - 13, JD, bx + 5, PLATE - 11, JD + 5, mats.iron);
  }

  // =========================================================================
  // 6. WEST (-X) COVERED WINNOWING PORCH & BRICK GRAIN-DRYING KILN (TRUE FLUE)
  // =========================================================================
  const WP_X0 = 10;
  const WP_Z0 = 51;
  const WP_Z1 = 115;
  g.box(WP_X0, GRADE, 26, A - 1, GRADE + 1, WP_Z1, mats.cobble);
  for (const pz of [WP_Z0 + 5, 83, WP_Z1 - 5]) {
    drawMushroomStiltPier(g, WP_X0 + 5, pz, GRADE + 11, mats.plinth, mats.wainscot, mats.quoin);
    g.box(WP_X0 + 3, GRADE + 12, pz - 2, WP_X0 + 7, FLOOR2 - 13, pz + 2, mats.oakDark);
  }
  for (let j = 0; j <= A - WP_X0 + 2; j += 1) {
    const ry = FLOOR2 - 13 + Math.floor(j / 3);
    g.box(WP_X0 - 2 + j, ry, WP_Z0 - 2, WP_X0 - 2 + j, ry + 2, WP_Z1 + 2, mats.roofTrim);
  }
  // Grounded golden wheat winnowing trough under West porch
  g.box(WP_X0 + 10, GRADE + 2, WP_Z0 + 16, A - 8, GRADE + 10, WP_Z1 - 16, mats.plank);
  g.box(WP_X0 + 11, GRADE + 11, WP_Z0 + 18, A - 10, GRADE + 13, WP_Z1 - 18, mats.grainGold);
  drawBurlapSack(g, WP_X0 + 14, GRADE + 2, WP_Z1 - 10, 10, mats.burlap, mats.oakDark);

  // Rear-West Warm-Brick Grain-Drying Kiln & Tall Chimney with True Uninterrupted Hollow Flue
  g.box(13, GRADE, 26, A, GRADE + 29, 46, mats.brick);
  g.box(11, GRADE, 24, A, GRADE + 6, 48, mats.wainscot);
  g.box(16, GRADE + 30, 29, A - 2, FLOOR2 + 10, 43, mats.brick);
  g.box(18, FLOOR2 + 11, 30, 30, 166, 42, mats.brick);
  // Corbeled dressed-stone kiln chimney crown
  g.box(16, 164, 28, 32, 166, 44, mats.quoin);
  g.box(15, 166, 27, 33, 168, 45, mats.wainscot);
  // Arched firebox opening on West face + glowing drying embers
  g.clearBox(13, GRADE + 8, 32, 27, GRADE + 21, 38);
  g.box(19, GRADE + 8, 34, 26, GRADE + 10, 37, mats.hearthGlow, 'emissive_lamp');
  // True uninterrupted hollow vertical through-flue from firebox straight to open chimney crown
  g.clearBox(21, GRADE + 11, 34, 27, 170, 38);

  // =========================================================================
  // 7. EAST (+X) CART UNLOADING PORCH & DRY-MASONRY RAINWATER STONE TROUGH
  // =========================================================================
  const EP_X1 = 195;
  const EP_Z0 = 45;
  const EP_Z1 = 115;
  g.box(B + 1, GRADE, EP_Z0, EP_X1, GRADE + 1, EP_Z1, mats.cobble);
  for (const pz of [EP_Z0 + 5, 80, EP_Z1 - 5]) {
    drawMushroomStiltPier(g, EP_X1 - 5, pz, GRADE + 11, mats.plinth, mats.wainscot, mats.quoin);
    g.box(EP_X1 - 7, GRADE + 12, pz - 2, EP_X1 - 3, FLOOR2 - 13, pz + 2, mats.oakDark);
  }
  for (let j = 0; j <= EP_X1 - B + 2; j += 1) {
    const ry = FLOOR2 - 13 + Math.floor(j / 3);
    g.box(EP_X1 + 2 - j, ry, EP_Z0 - 2, EP_X1 + 2 - j, ry + 2, EP_Z1 + 2, mats.roofTrim);
  }
  // Stacked timber harvest crates & grain sacks
  g.box(B + 6, GRADE + 2, EP_Z0 + 10, B + 19, GRADE + 13, EP_Z0 + 26, mats.plank);
  g.box(B + 8, GRADE + 14, EP_Z0 + 13, B + 18, GRADE + 22, EP_Z0 + 22, mats.oakMid);
  drawBurlapSack(g, B + 13, GRADE + 2, EP_Z0 + 35, 10, mats.burlap, mats.oakDark);

  // Dry-Masonry Rainwater Catchment Stone Trough (ZERO baked water voxels!)
  g.box(176, GRADE + 2, 86, 189, GRADE + 11, 106, mats.wainscot);
  g.box(174, GRADE + 10, 85, 190, GRADE + 11, 107, mats.quoin);
  g.clearBox(179, GRADE + 5, 90, 186, GRADE + 13, 102);

  // =========================================================================
  // 8. REAR (-Z) STEPPED STONE BUTTRESSES & 2F SEED-AIRING BALCONY
  // =========================================================================
  for (const bx of [A + 13, MID, B - 13]) {
    steppedPier(north1F, { center: bx, base: GRADE, spring: FLOOR2 - 3, half: 3, stone: mats.wainscot, trim: mats.quoin });
    g.box(bx - 3, GRADE, C - 6, bx + 3, FLOOR1 + 13, C - 1, mats.wainscot);
    g.box(bx - 3, FLOOR1 + 14, C - 5, bx + 3, FLOOR2 - 3, C - 1, mats.quoin);
  }
  g.box(MID - 22, FLOOR2 - 2, JC - 8, MID + 22, FLOOR2, JC - 1, mats.plank);
  for (const cx of [MID - 21, MID - 6, MID + 6, MID + 21]) {
    g.box(cx, FLOOR2 - 5, JC - 6, cx + 1, FLOOR2 - 2, JC - 1, mats.oakDark);
    g.box(cx, FLOOR2 + 1, JC - 8, cx + 1, FLOOR2 + 11, JC - 6, mats.oakDark);
  }
  g.box(MID - 22, FLOOR2 + 11, JC - 8, MID + 22, FLOOR2 + 13, JC - 6, mats.oakDark);
  drawWallLanternZ(g, MID, FLOOR2 + 19, JC - 1, -1, mats.iron, mats.lanternGlow);

  // =========================================================================
  // 9. TERRACOTTA GABLE ROOF, EAVE RAFTERS & VENTILATED RIDGE CUPOLA LANTERN
  // =========================================================================
  const ROOF_MID_Z = Math.floor((JC + JD) / 2); // 75
  const ROOF_HALF_Z = ROOF_MID_Z - JC + 6; // 55
  for (let dz = 0; dz <= ROOF_HALF_Z; dz += 1) {
    const ry = PLATE + Math.floor((ROOF_HALF_Z - dz) * 0.64);
    const zN = ROOF_MID_Z - dz;
    const zS = ROOF_MID_Z + dz;
    const tileMat = dz % 5 === 0 ? mats.roofTrim : mats.roofMain;
    g.box(JA - 6, ry, zN, JB + 6, ry + 3, zN, tileMat);
    g.box(JA - 6, ry, zS, JB + 6, ry + 3, zS, tileMat);
    // Solid gable end walls under roof pitch
    if (dz <= ROOF_MID_Z - JC) {
      g.box(JA, PLATE, zN, JA + 3, ry, zN, mats.wallUpper);
      g.box(JB - 3, PLATE, zN, JB, ry, zN, mats.wallUpper);
      g.box(JA, PLATE, zS, JA + 3, ry, zS, mats.wallUpper);
      g.box(JB - 3, PLATE, zS, JB, ry, zS, mats.wallUpper);
    }
  }
  // Carved oak eave rafter tails under North & South terracotta overhangs
  for (let rx = JA - 4; rx <= JB + 4; rx += 10) {
    g.box(rx, PLATE - 3, JC - 5, rx + 2, PLATE - 1, JC, mats.oakDark);
    g.box(rx, PLATE - 3, JD, rx + 2, PLATE - 1, JD + 5, mats.oakDark);
  }
  const RIDGE_Y = PLATE + Math.floor(ROOF_HALF_Z * 0.64); // 157
  g.box(JA - 8, RIDGE_Y, ROOF_MID_Z - 2, JB + 8, RIDGE_Y + 4, ROOF_MID_Z + 2, mats.roofTrim);

  // Ventilated Ridge Cupola Lantern atop roof ridge
  const CUP_X0 = MID - 16;
  const CUP_X1 = MID + 16;
  const CUP_Z0 = ROOF_MID_Z - 11;
  const CUP_Z1 = ROOF_MID_Z + 11;
  g.box(CUP_X0, RIDGE_Y - 5, CUP_Z0, CUP_X1, RIDGE_Y + 10, CUP_Z1, mats.oakDark);
  g.clearBox(CUP_X0 + 3, RIDGE_Y, CUP_Z0 + 3, CUP_X1 - 3, RIDGE_Y + 8, CUP_Z1 - 3);
  drawVentLouversNS(g, CUP_X0 + 5, CUP_X1 - 5, RIDGE_Y, RIDGE_Y + 7, CUP_Z1, 1, mats.oakDark, mats.louver);
  drawVentLouversNS(g, CUP_X0 + 5, CUP_X1 - 5, RIDGE_Y, RIDGE_Y + 7, CUP_Z0, -1, mats.oakDark, mats.louver);
  // Hip roof & iron weathervane finial atop cupola
  for (let step = 0; step < 8; step += 1) {
    g.box(
      CUP_X0 - 3 + step * 2,
      RIDGE_Y + 10 + step,
      CUP_Z0 - 3 + step,
      CUP_X1 + 3 - step * 2,
      RIDGE_Y + 10 + step,
      CUP_Z1 + 3 - step,
      mats.roofTrim,
    );
  }
  g.box(MID, RIDGE_Y + 18, ROOF_MID_Z, MID + 1, GRID_H - 1, ROOF_MID_Z + 1, mats.iron);
  g.box(MID - 5, RIDGE_Y + 21, ROOF_MID_Z, MID + 5, RIDGE_Y + 21, ROOF_MID_Z + 1, mats.brass);

  // =========================================================================
  // 10. RECESSED 2F SHUTTERED WINDOWS (6 PANES, EXACT NORMALS, ZERO IN PASSAGE)
  // =========================================================================
  carveShutteredWindowNS(g, JA + 38, FLOOR2 + 13, FLOOR2 + 32, JD, 6, 1, mats);
  carveShutteredWindowNS(g, JB - 38, FLOOR2 + 13, FLOOR2 + 32, JD, 6, 1, mats);
  carveShutteredWindowNS(g, JA + 38, FLOOR2 + 13, FLOOR2 + 32, JC, 6, -1, mats);
  carveShutteredWindowNS(g, JB - 38, FLOOR2 + 13, FLOOR2 + 32, JC, 6, -1, mats);
  carveShutteredWindowEW(g, JA, FLOOR2 + 13, FLOOR2 + 32, ROOF_MID_Z, 6, -1, mats);
  carveShutteredWindowEW(g, JB, FLOOR2 + 13, FLOOR2 + 32, ROOF_MID_Z, 6, 1, mats);

  // =========================================================================
  // 11. WALKABLE 2-STORY INTERIOR: GRAIN CRIBS & 22-STEP OAK STAIRCASE
  // =========================================================================
  // 1F West divided timber grain cribs heaped with golden wheat (leaving wide central walkway)
  g.box(A + 8, FLOOR1 + 1, C + 8, A + 42, FLOOR1 + 14, C + 35, mats.plank);
  g.clearBox(A + 11, FLOOR1 + 3, C + 11, A + 38, FLOOR1 + 16, C + 32);
  g.box(A + 11, FLOOR1 + 3, C + 11, A + 38, FLOOR1 + 11, C + 32, mats.grainGold);
  g.box(A + 8, FLOOR1 + 1, C + 42, A + 35, FLOOR1 + 13, C + 64, mats.plank);
  g.clearBox(A + 11, FLOOR1 + 3, C + 45, A + 32, FLOOR1 + 14, C + 61);
  g.box(A + 11, FLOOR1 + 3, C + 45, A + 32, FLOOR1 + 10, C + 61, mats.grainGold);

  // 22-Step Solid Oak Interior Staircase along East wall (FLOOR1 = 19 -> FLOOR2 = 74)
  // Rise = ~2.5 voxels (0.156m) per step, tread = 3 voxels (0.1875m), width = 19 voxels (1.1875m)
  const IST_X0 = B - 25; // 141
  const IST_X1 = B - 7; // 159
  // Clear stairwell opening through Floor 2 deck & overhead headroom >= 2.6m at every step
  g.clearBox(IST_X0 - 2, FLOOR2 - 2, C + 6, IST_X1 + 2, FLOOR2 + 42, D - 6);
  for (let i = 0; i < 22; i += 1) {
    const sy = Math.min(FLOOR2, FLOOR1 + Math.round(((i + 1) * (FLOOR2 - FLOOR1)) / 22));
    const sz1 = D - 8 - i * 3; // 114..51
    const sz0 = sz1 - 2; // 112..49
    g.box(IST_X0, FLOOR1 + 1, sz0, IST_X1, sy, sz1, mats.plank);
  }
  // Safety timber stair rail along West edge of stairwell on 2F
  g.box(IST_X0 - 3, FLOOR2 + 1, C + 19, IST_X0 - 1, FLOOR2 + 13, D - 8, mats.oakDark);

  // 2F Seed Drying Racks along West-North bay
  g.box(JA + 10, FLOOR2 + 1, JC + 10, JA + 51, FLOOR2 + 13, JC + 26, mats.oakMid);
  g.box(JA + 11, FLOOR2 + 13, JC + 11, JA + 50, FLOOR2 + 14, JC + 24, mats.grainGold);

  // =========================================================================
  // 12. COMPLIANT GLASS PANES & BRACKET-SUPPORTED HARVEST BANNERS
  // =========================================================================
  const glassPanes = Object.freeze([
    Object.freeze({ position: Object.freeze([toLocalX(JA + 38), toLocalY(FLOOR2 + 22), toLocalZ(JD)]), size: Object.freeze([0.75, 1.15]), rotation: Object.freeze([0, 0, 0]), tint: 0xdcc8a0, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(JB - 38), toLocalY(FLOOR2 + 22), toLocalZ(JD)]), size: Object.freeze([0.75, 1.15]), rotation: Object.freeze([0, 0, 0]), tint: 0xdcc8a0, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(JA + 38), toLocalY(FLOOR2 + 22), toLocalZ(JC)]), size: Object.freeze([0.75, 1.15]), rotation: Object.freeze([0, 0, 0]), tint: 0xdcc8a0, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(JB - 38), toLocalY(FLOOR2 + 22), toLocalZ(JC)]), size: Object.freeze([0.75, 1.15]), rotation: Object.freeze([0, 0, 0]), tint: 0xdcc8a0, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(JA), toLocalY(FLOOR2 + 22), toLocalZ(ROOF_MID_Z)]), size: Object.freeze([0.75, 1.15]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xdcc8a0, opacity: 0.36 }),
    Object.freeze({ position: Object.freeze([toLocalX(JB), toLocalY(FLOOR2 + 22), toLocalZ(ROOF_MID_Z)]), size: Object.freeze([0.75, 1.15]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]), tint: 0xdcc8a0, opacity: 0.36 }),
  ]);

  // 4 Harvest Canvas Banners pinned strictly to the 4 solid iron banner arms (`pin: 'top'`)
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(DECK_X0 + 13), toLocalY(FLOOR2 - 19), toLocalZ(DECK_Z1 + 3)]),
      size: Object.freeze([0.55, 1.0]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerRed,
      amplitude: 0.08,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(DECK_X1 - 13), toLocalY(FLOOR2 - 19), toLocalZ(DECK_Z1 + 3)]),
      size: Object.freeze([0.55, 1.0]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerGreen,
      amplitude: 0.08,
      phase: 1.1,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID - 26), toLocalY(PLATE - 22), toLocalZ(JD + 5)]),
      size: Object.freeze([0.55, 1.2]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerGold,
      amplitude: 0.09,
      phase: 2.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID + 26), toLocalY(PLATE - 22), toLocalZ(JD + 5)]),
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.875,11.375,10.25],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.75,"hz":4.1,"floorY":0,"ceiling":9.6687}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export const fluidContainers = Object.freeze([{"id":"c5_rur_stilted_timber_granary_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c5_rur_stilted_timber_granary_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);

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
    if (!Array.isArray(handle.fluidContainers) || !handle.fluidContainers.length) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
