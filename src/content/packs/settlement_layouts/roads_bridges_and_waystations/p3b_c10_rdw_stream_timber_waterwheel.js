/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p3b_c10_rdw_stream_timber_waterwheel.js
 * Unified Variant B Architectural Refinement (U1A02 Seat 2):
 * `c10_rdw_stream_timber_waterwheel` - 溪流大水车
 * (Stream-Driven Timber Waterwheel Mill).
 *
 * Upgraded in-place to 1/16m (0.0625m) micro-voxel resolution (S = 1.6 vs 0.10m baseline)
 * with enriched `paint()` masonry/timber/shingle/iron surface variation and
 * `ArchitecturalRelief` (`wallFrame`, `archRing`, `steppedPier`) bluestone buttress piers,
 * arched portal voussoirs, 2F catwalk arch, recessed window sills, projecting eave rafters,
 * forged-iron trestle straps, and higher-resolution 16-paddle spinning timber waterwheel,
 * while preserving 100% of existing exports, silhouette, 1F-to-2F interior oak staircase
 * (`levels_disconnected = 0`), dry-carved `waterLayout` v2, `glassPanes`, `clothParts`,
 * `kineticParts`, `atomicSpec`, `furnishingMeta`, `interiorMeta`, and `facadePlan`.
 */

// Pure-data math helpers (zero three import)
class Vector3 {
  constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
  set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
  copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }
  clone() { return new Vector3(this.x, this.y, this.z); }
  add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }
  sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }
  multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }
  length() { return Math.hypot(this.x, this.y, this.z); }
  normalize() { const l = this.length() || 1; this.x /= l; this.y /= l; this.z /= l; return this; }
  toArray() { return [this.x, this.y, this.z]; }
}
class Quaternion {
  constructor(x = 0, y = 0, z = 0, w = 1) { this.x = x; this.y = y; this.z = z; this.w = w; }
  set(x, y, z, w) { this.x = x; this.y = y; this.z = z; this.w = w; return this; }
  setFromAxisAngle(axis, angle) {
    const h = angle * 0.5, s = Math.sin(h);
    this.x = axis.x * s; this.y = axis.y * s; this.z = axis.z * s; this.w = Math.cos(h);
    return this;
  }
  setFromEuler(e) {
    const c1 = Math.cos(e.x * 0.5), c2 = Math.cos(e.y * 0.5), c3 = Math.cos(e.z * 0.5);
    const s1 = Math.sin(e.x * 0.5), s2 = Math.sin(e.y * 0.5), s3 = Math.sin(e.z * 0.5);
    this.x = s1 * c2 * c3 + c1 * s2 * s3;
    this.y = c1 * s2 * c3 - s1 * c2 * s3;
    this.z = c1 * c2 * s3 + s1 * s2 * c3;
    this.w = c1 * c2 * c3 - s1 * s2 * s3;
    return this;
  }
  clone() { return new Quaternion(this.x, this.y, this.z, this.w); }
}

import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_rdw_stream_timber_waterwheel';

const VS = 0.0625; // 1/16m micro-voxel resolution (S = 1.6 vs 0.10m baseline)
const GRID_W = 204; // 12.75m width (millhouse + East millrace & waterwheel)
const GRID_H = 166; // 10.375m height
const GRID_D = 166; // 10.375m depth

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 54; // 2F Granary & Flume Inspection Loft deck = 3.375m
const PLATE = 99; // Shingle gable roof eave plate = 6.1875m

// Main two-story millhouse footprint
const A = 19; // West wall
const B = 131; // East millrace wall
const C = 22; // North wall
const D = 125; // South flour-sack loading porch wall
const MID_X = Math.floor((A + B) / 2); // 75

// Main South Loading Porch Portal (`2.00m` wide x `2.625m` tall)
const DOOR_W = 32;
const DOOR_H = 42;

// Recessed dry-stone East millrace channel (zero baked water voxels)
const RACE = Object.freeze({
  x0: 134,
  x1: 189,
  z0: 10,
  z1: 154,
  floorY: 2,
  rimY: 13,
});

// NW millhouse stone hearth & continuous hollow chimney flue
const HEARTH_CX = 56;
const HEARTH_CZ = 30;
const FLUE_TOP = 150;

// Real separable named movable child submesh: 3.60m-diameter spoked overshot timber waterwheel
const WHEEL_NODE = 'stream_timber_waterwheel';
const WHEEL_VX = 150; // Centered inside East millrace pit between wall (131) & outer pier (165)
const WHEEL_VY = 42; // Center at 2.625m (0.81m..4.44m -> dips into millrace & clears 4.90m flume)
const WHEEL_VZ = 77;

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const WHEEL_CENTER_WORLD = Object.freeze([
  toLocalX(WHEEL_VX),
  toLocalY(WHEEL_VY),
  toLocalZ(WHEEL_VZ),
]);

const RACE_MIN_X = toLocalX(RACE.x0 + 3);
const RACE_MAX_X = toLocalX(RACE.x1 - 3);
const RACE_MIN_Z = toLocalZ(RACE.z0 + 2);
const RACE_MAX_Z = toLocalZ(RACE.z1 - 2);

// Canonical 3D waterLayout v2 for the East dry-stone millrace channel & overhead timber flume chute


const MILLRACE_BASIN = Object.freeze({
  id: 'east_dry_stone_millrace_channel',
  kind: 'dry_stone_millrace_channel',
  boundsMeters: Object.freeze({
    minX: RACE_MIN_X,
    maxX: RACE_MAX_X,
    minY: toLocalY(RACE.floorY + 1),
    maxY: toLocalY(RACE.rimY),
    minZ: RACE_MIN_Z,
    maxZ: RACE_MAX_Z,
  }),
  waterLevelY: toLocalY(RACE.rimY - 2),
  dryCarved: true,
});

const FACILITIES = Object.freeze([
  Object.freeze({
    id: 'millstone_grinding_station',
    kind: 'grain_millstone',
    label: '一层水力花岗岩石磨与木齿轮箱',
    positionLocal: Object.freeze([toLocalX(99), 1.0, toLocalZ(77)]),
  }),
  Object.freeze({
    id: 'millrace_stream_water',
    kind: 'millrace_stream',
    label: '东侧苔石水渠与架空木引水槽',
    positionLocal: Object.freeze([toLocalX(150), toLocalY(RACE.rimY), toLocalZ(131)]),
  }),
  Object.freeze({
    id: 'millhouse_hearth_light',
    kind: 'stone_hearth',
    label: '西北石砌焙粮暖炉',
    positionLocal: Object.freeze([toLocalX(HEARTH_CX), 0.6, toLocalZ(HEARTH_CZ)]),
  }),
  Object.freeze({
    id: 'mill_grain_ledger',
    kind: 'tally_desk',
    label: '二层谷仓称粮与水闸记录台',
    positionLocal: Object.freeze([toLocalX(90), toLocalY(FLOOR2 + 14), toLocalZ(106)]),
  }),
]);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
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
  storyHeightsMeters: Object.freeze([3.375, 2.8125]),
  doorBaseY: 0,
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  door: Object.freeze({
    cellX: MID_X,
    cellY: GRADE,
    cellZ: D,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  waterBasins: Object.freeze([MILLRACE_BASIN]),
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'mill_grinding_floor',
      name: '一层水力石磨与木齿轮机房',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 5),
        maxX: toLocalX(B - 5),
        minY: 0,
        maxY: toLocalY(FLOOR2),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      features: Object.freeze([
        '穿墙铁轴联动石磨与木齿轮传动箱',
        '西北石砌暖炉与贯穿木瓦顶空心竖向烟道',
        '连续橡木室内阶梯直通二层谷仓与引水槽巡检阁',
      ]),
    }),
    Object.freeze({
      id: 'granary_flume_loft',
      name: '二层谷仓与引水槽巡检平台',
      floor: 2,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 5),
        maxX: toLocalX(B - 5),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(PLATE),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      features: Object.freeze([
        '东向水闸巡检栈台直望巨型旋转木水轮',
        '谷物麻袋垛与称粮记录台',
      ]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '溪流大水车',
  nameZh: '溪流大水车',
  nameEn: 'Stream-Driven Timber Waterwheel Mill',
  category: 'building',
  baseClass: 'SettlementLayoutPlannerBase',
  polityId: 'kingdom_morningstar',
  buildingRole: 'stream_timber_waterwheel',
  massingTopology: 'waterwheel_millhouse_with_flume_trestle',
  lore: '苔石水渠贴墙而过，原木交叉支架构起架空引水槽将溪水导入3.6米径巨型辐条木水轮，锻铁主轴穿墙驱动一层石磨齿轮箱，经实木阶梯可上二层谷仓与东侧水闸巡检栈台，入夜河岸石灯与门廊暖灯映照水轮转影。',
  stories: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  groundOffsetY: 0,
  doorClearWidthM: +(DOOR_W * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H * VS).toFixed(4),
  waterBasin: MILLRACE_BASIN,
  facilities: FACILITIES,
  tags: Object.freeze([
    'waterwheel',
    'mill',
    'stream',
    'waystation',
    'water_layout_v2',
    'night_glow',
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
    node: WHEEL_NODE,
    kind: 'spin',
    axis: Object.freeze([1, 0, 0]),
    pivot: WHEEL_CENTER_WORLD,
    angularSpeedRadPerSec: 0.9,
    description: 'Rotating 3.6m-diameter spoked overshot oak paddle waterwheel driven by the elevated timber flume.',
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_millhouse_south_portal',
      kind: 'door_entry',
      label: '水车磨坊南向卸粮门廊',
      approachLocal: makePose(MID_X, GRADE, D + 14, Math.PI),
      contactLocal: makePose(MID_X, GRADE, D - 2, Math.PI),
      exitLocal: makePose(MID_X, GRADE, D - 11, 0),
    }),
    Object.freeze({
      id: 'sock_millstone_grinding_station',
      kind: 'workstation',
      label: '一层水力花岗岩石磨与木齿轮箱',
      approachLocal: makePose(80, GRADE, 77, Math.PI * 0.5),
      contactLocal: makePose(93, GRADE + 13, 77, Math.PI * 0.5),
      exitLocal: makePose(77, GRADE, 77, -Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_millrace_stream_water',
      kind: 'water_trough',
      label: '东侧苔石水渠与架空木引水槽',
      approachLocal: makePose(150, GRADE, 144, Math.PI),
      contactLocal: makePose(150, GRADE + 10, 134, Math.PI),
      exitLocal: makePose(150, GRADE, 150, 0),
    }),
    Object.freeze({
      id: 'sock_millhouse_hearth_light',
      kind: 'hearth_light',
      label: '西北石砌焙粮暖炉',
      approachLocal: makePose(HEARTH_CX, GRADE, 45, Math.PI),
      contactLocal: makePose(HEARTH_CX, GRADE + 8, 35, Math.PI),
      exitLocal: makePose(HEARTH_CX, GRADE, 48, 0),
    }),
    Object.freeze({
      id: 'sock_mill_grain_ledger',
      kind: 'text_lectern',
      label: '二层谷仓称粮与水闸记录台',
      approachLocal: makePose(90, FLOOR2, 93, 0),
      contactLocal: makePose(90, FLOOR2 + 13, 104, 0),
      exitLocal: makePose(90, FLOOR2, 90, Math.PI),
    }),
    Object.freeze({
      id: 'sock_waterwheel_sluice_control',
      kind: 'mechanism_control',
      label: '巨型木构提水车闸门控制',
      part: WHEEL_NODE,
      approachLocal: makePose(134, FLOOR2, 77, Math.PI * 0.5),
      contactLocal: makePose(WHEEL_VX, WHEEL_VY, WHEEL_VZ, Math.PI * 0.5),
      exitLocal: makePose(125, FLOOR2, 77, -Math.PI * 0.5),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'millhouse_south_portal',
      kind: 'door',
      socket: 'sock_millhouse_south_portal',
      at: Object.freeze([toLocalX(MID_X), 0, toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'millstone_grinding_station',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_millstone_grinding_station',
      at: Object.freeze([toLocalX(99), 1.0, toLocalZ(77)]),
    }),
    Object.freeze({
      id: 'millrace_stream_water',
      kind: 'water',
      socket: 'sock_millrace_stream_water',
      at: Object.freeze([toLocalX(150), toLocalY(RACE.rimY), toLocalZ(131)]),
    }),
    Object.freeze({
      id: 'millhouse_hearth_light',
      kind: 'light',
      socket: 'sock_millhouse_hearth_light',
      at: Object.freeze([toLocalX(HEARTH_CX), 0.6, toLocalZ(HEARTH_CZ)]),
    }),
    Object.freeze({
      id: 'mill_grain_ledger',
      kind: 'text',
      socket: 'sock_mill_grain_ledger',
      at: Object.freeze([toLocalX(90), toLocalY(FLOOR2 + 14), toLocalZ(106)]),
    }),
    Object.freeze({
      id: 'waterwheel_sluice_control',
      kind: 'control',
      node: WHEEL_NODE,
      socket: 'sock_waterwheel_sluice_control',
      at: WHEEL_CENTER_WORLD,
    }),
  ]),
});

const PAL = Object.freeze({
  bluestoneDark: 0x4b5660,
  bluestoneMid: 0x697682,
  bluestoneLight: 0x8d9aa4,
  bluestoneJoint: 0x38414a,
  mossGreen: 0x4a6e3d,
  plasterCream: 0xe4dcc8,
  plasterShade: 0xc9bfa8,
  oakDark: 0x4a331e,
  oakMid: 0x735030,
  oakLight: 0x9b7046,
  oakEnd: 0xb08456,
  wetTimber: 0x3b2a1b,
  shingleDark: 0x4d3c2e,
  shingleMid: 0x66503d,
  shingleCap: 0x7a624b,
  forgedIron: 0x2f343a,
  brassAccent: 0xb88c3e,
  millstone: 0x9c988e,
  sackLinen: 0xd6c9a8,
  bannerBlue: 0x3b5d7a,
  bannerOchre: 0xd29c3a,
  emberGlow: 0xff7b28,
  lanternGlow: 0xffda7a,
  windowWarm: 0xf7d68e,
});

function buildWaterwheelGrid() {
  // Real separable rotating 3.60m-diameter spoked overshot timber paddle waterwheel (20 x 58 x 58 at 0.0625m)
  const wg = new VoxelCraftGrid(20, 58, 58, { voxelSizeMeters: VS });
  const rimMat = paint('timber', PAL.wetTimber);
  const paddleMat = paint('timber', PAL.oakMid);
  const ironMat = paint('metal', PAL.forgedIron);
  const brassMat = paint('metal', PAL.brassAccent);

  const cy = 29;
  const cz = 29;
  const rOuter = 26;
  const rInner = 20;

  // Iron hub, brass axle collar & central drive axle stub
  wg.box(0, cy - 3, cz - 3, 19, cy + 3, cz + 3, ironMat);
  wg.box(3, cy - 5, cz - 5, 16, cy + 5, cz + 5, rimMat);
  wg.box(2, cy - 4, cz - 4, 3, cy + 4, cz + 4, brassMat);
  wg.box(16, cy - 4, cz - 4, 17, cy + 4, cz + 4, brassMat);

  // Twin circular oak shrouds (x = 2..4 and x = 15..17) + forged-iron outer tire bands
  for (let deg = 0; deg < 360; deg += 2) {
    const rad = (deg * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    for (let r = rInner; r <= rOuter; r += 1) {
      const vy = Math.round(cy + sin * r);
      const vz = Math.round(cz + cos * r);
      if (vy >= 0 && vy < 58 && vz >= 0 && vz < 58) {
        const mat = r === rOuter ? ironMat : rimMat;
        wg.box(2, vy, vz, 4, vy, vz, mat);
        wg.box(15, vy, vz, 17, vy, vz, mat);
      }
    }
  }
  // 16 overshot bucket paddles & 8 heavy radial spokes
  for (let k = 0; k < 16; k += 1) {
    const rad = (k * Math.PI) / 8;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    for (let r = rInner; r <= rOuter + 1; r += 1) {
      const vy = Math.round(cy + sin * r);
      const vz = Math.round(cz + cos * r);
      if (vy >= 0 && vy < 58 && vz >= 0 && vz < 58) {
        wg.box(4, vy, vz, 15, vy, vz, paddleMat);
      }
    }
    if (k % 2 === 0) {
      for (let r = 4; r <= rInner; r += 1) {
        const vy = Math.round(cy + sin * r);
        const vz = Math.round(cz + cos * r);
        if (vy >= 0 && vy < 58 && vz >= 0 && vz < 58) {
          wg.box(3, vy, vz, 5, vy, vz, rimMat);
          wg.box(14, vy, vz, 16, vy, vz, rimMat);
        }
      }
    }
  }
  return wg;
}

function buildWallLantern(g, cx, yBase, cz, wallDx, wallDz, ironMat, brassMat) {
  const bx0 = Math.min(cx, cx + wallDx);
  const bx1 = Math.max(cx, cx + wallDx);
  const bz0 = Math.min(cz, cz + wallDz);
  const bz1 = Math.max(cz, cz + wallDz);
  g.box(bx0, yBase + 5, bz0, bx1, yBase + 6, bz1, ironMat);
  g.box(cx - 1, yBase + 4, cz - 1, cx + 1, yBase + 5, cz + 1, brassMat);
  g.box(cx - 1, yBase, cz - 1, cx + 1, yBase + 1, cz + 1, ironMat);
  g.box(cx - 1, yBase + 2, cz - 1, cx + 1, yBase + 3, cz + 1, PAL.lanternGlow, 'emissive_lamp');
}

function buildVoxelGrid() {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const blueDarkMat = paint('ashlar', PAL.bluestoneDark);
  const blueMidMat = paint('ashlar', PAL.bluestoneMid);
  const blueLightMat = paint('ashlar', PAL.bluestoneLight);
  const blueJointMat = paint('ashlar', PAL.bluestoneJoint);
  const mossMat = paint('thatch', PAL.mossGreen);
  const plasterMat = paint('plaster', PAL.plasterCream);
  const plasterShadeMat = paint('plaster', PAL.plasterShade);
  const oakDarkMat = paint('timber', PAL.oakDark);
  const oakMidMat = paint('timber', PAL.oakMid);
  const oakLightMat = paint('timber', PAL.oakLight);
  const oakEndMat = paint('endgrain', PAL.oakEnd);
  const wetTimberMat = paint('timber', PAL.wetTimber);
  const shingleDarkMat = paint('tile', PAL.shingleDark);
  const shingleMidMat = paint('tile', PAL.shingleMid);
  const shingleCapMat = paint('tile', PAL.shingleCap);
  const ironMat = paint('metal', PAL.forgedIron);
  const brassMat = paint('metal', PAL.brassAccent);
  const millstoneMat = paint('ashlar', PAL.millstone);
  const sackMat = paint('plaster', PAL.sackLinen);

  // =========================================================================
  // 1. GROUNDED BLUESTONE MILL PLINTH & DRY-STONE MILLRACE BED (bufMinY === 0)
  // =========================================================================
  g.box(A - 3, GRADE, C - 3, B + 3, GRADE + 1, D + 17, blueDarkMat);
  g.box(A - 2, GRADE + 2, C - 2, B + 2, GRADE + 2, D + 15, blueMidMat);
  // Dressed bluestone plinth edge coping
  g.box(A - 2, GRADE + 2, D + 14, B + 2, GRADE + 2, D + 15, blueLightMat);
  // Recessed East dry-stone millrace stream bed (gy = 0..2, zero baked water voxels)
  g.box(RACE.x0 - 3, GRADE, RACE.z0, RACE.x1 + 3, GRADE + 2, RACE.z1, blueDarkMat);
  // Mossy East outer embankment wall & stone bank terrace steps
  g.box(RACE.x1 - 3, GRADE + 3, RACE.z0, RACE.x1 + 2, RACE.rimY + 3, RACE.z1, blueMidMat);
  g.box(RACE.x1 - 3, RACE.rimY + 2, RACE.z0, RACE.x1 + 2, RACE.rimY + 3, RACE.z1, blueLightMat);
  g.box(RACE.x1 - 3, GRADE + 3, 54, RACE.x1 - 2, GRADE + 11, 102, mossMat);
  g.box(RACE.x1 + 2, GRADE + 3, 118, RACE.x1 + 6, GRADE + 8, 147, blueLightMat);
  // Warm oak plank interior floor inside millhouse
  g.box(A + 4, GRADE + 2, C + 4, B - 4, GRADE + 2, D - 4, oakMidMat);

  // =========================================================================
  // 2. TWO-STORY BLUESTONE & HALF-TIMBERED MILLHOUSE WALLS + ARCHITECTURAL RELIEF
  // =========================================================================
  // 1F heavy mossy bluestone lower walls (gy = 3..FLOOR2-1)
  g.box(A, GRADE + 3, C, B, FLOOR2 - 1, C + 3, blueMidMat);
  g.box(A, GRADE + 3, D - 3, B, FLOOR2 - 1, D, blueMidMat);
  g.box(A, GRADE + 3, C, A + 3, FLOOR2 - 1, D, blueMidMat);
  g.box(B - 3, GRADE + 3, C, B, FLOOR2 - 1, D, blueMidMat);
  // Mossy damp waterline stones along East millrace wall
  g.box(B, GRADE + 3, C + 6, B + 1, GRADE + 16, D - 6, mossMat);

  // 2F cream lime-plaster half-timbered walls (gy = FLOOR2..PLATE)
  g.box(A, FLOOR2, C, B, PLATE, C + 3, plasterMat);
  g.box(A, FLOOR2, D - 3, B, PLATE, D, plasterMat);
  g.box(A, FLOOR2, C, A + 3, PLATE, D, plasterShadeMat);
  g.box(B - 3, FLOOR2, C, B, PLATE, D, plasterMat);

  // ArchitecturalRelief wallFrames on all 4 millhouse faces
  const wfSouth = wallFrame(g, 'front', D);
  const wfNorth = wallFrame(g, 'rear', C);
  const wfWest = wallFrame(g, 'left', A);
  const wfEast = wallFrame(g, 'right', B);

  // Stepped masonry buttress piers on South portal flanks, West & North walls, and East axle bay
  steppedPier(wfSouth, {
    center: MID_X - 20,
    base: GRADE + 3,
    spring: GRADE + 36,
    half: 3,
    stone: blueDarkMat,
    trim: blueLightMat,
  });
  steppedPier(wfSouth, {
    center: MID_X + 20,
    base: GRADE + 3,
    spring: GRADE + 36,
    half: 3,
    stone: blueDarkMat,
    trim: blueLightMat,
  });
  for (const wz of [52, 96]) {
    steppedPier(wfWest, {
      center: wz,
      base: GRADE + 3,
      spring: FLOOR2 - 4,
      half: 3,
      stone: blueDarkMat,
      trim: blueLightMat,
    });
  }
  for (const nx of [46, 104]) {
    steppedPier(wfNorth, {
      center: nx,
      base: GRADE + 3,
      spring: FLOOR2 - 4,
      half: 3,
      stone: blueDarkMat,
      trim: blueLightMat,
    });
  }
  for (const ez of [46, 108]) {
    steppedPier(wfEast, {
      center: ez,
      base: GRADE + 3,
      spring: FLOOR2 - 4,
      half: 3,
      stone: blueDarkMat,
      trim: blueLightMat,
    });
  }

  // Voussoir archRing over South Loading Portal & 2F East Flume-Inspection Catwalk Door
  archRing(wfSouth, {
    center: MID_X,
    spring: GRADE + 28,
    radius: 16,
    thickness: 3,
    depth: 4,
    stone: blueLightMat,
    joint: blueJointMat,
    key: oakDarkMat,
  });
  archRing(wfEast, {
    center: 77,
    spring: FLOOR2 + 24,
    radius: 11,
    thickness: 3,
    depth: 3,
    stone: oakMidMat,
    joint: oakDarkMat,
    key: brassMat,
  });

  // Exposed dark-oak half-timbering belt course, corner posts, vertical studs & cornice trim
  wfSouth(A, FLOOR2 - 1, 1, B, FLOOR2 + 2, 2, oakDarkMat);
  wfNorth(A, FLOOR2 - 1, 1, B, FLOOR2 + 2, 2, oakDarkMat);
  wfWest(C, FLOOR2 - 1, 1, D, FLOOR2 + 2, 2, oakDarkMat);
  wfEast(C, FLOOR2 - 1, 1, D, FLOOR2 + 2, 2, oakDarkMat);
  for (const px of [A, 50, MID_X, 102, B - 2]) {
    wfSouth(px, FLOOR2, 1, px + 2, PLATE, 2, oakDarkMat);
    wfNorth(px, FLOOR2, 1, px + 2, PLATE, 2, oakDarkMat);
  }
  for (const pz of [C, 56, 92, D - 2]) {
    wfWest(pz, FLOOR2, 1, pz + 2, PLATE, 2, oakDarkMat);
    wfEast(pz, FLOOR2, 1, pz + 2, PLATE, 2, oakDarkMat);
  }
  // Eave fascia plate trim
  wfSouth(A, PLATE - 2, 1, B, PLATE, 2, oakMidMat);
  wfNorth(A, PLATE - 2, 1, B, PLATE, 2, oakMidMat);

  // 2F Granary & Flume Inspection Oak Floor Deck (gy = FLOOR2..FLOOR2+1)
  g.box(A + 4, FLOOR2, C + 4, B - 4, FLOOR2 + 1, D - 4, oakMidMat);
  for (let jz = C + 12; jz <= D - 12; jz += 18) {
    g.box(A + 4, FLOOR2 - 3, jz, B - 4, FLOOR2 - 1, jz + 2, oakDarkMat);
  }

  // =========================================================================
  // 3. CONTINUOUS 26-STEP WALKABLE INTERIOR OAK STAIRCASE (1F -> 2F)
  // =========================================================================
  // Stairwell cutout through 2F deck along West bay (x = 24..43, z = 31..114)
  g.clearBox(24, FLOOR2, 31, 43, PLATE - 1, 114);

  // 26 solid oak steps rising South-to-North (z = 112 down to z = 35, width = 1.1875m)
  for (let i = 0; i < 26; i += 1) {
    const sz1 = 112 - i * 3;
    const sz0 = sz1 - 2;
    const topY = Math.min(FLOOR2 + 1, GRADE + 5 + i * 2); // i=0 -> gy=5, i=25 -> gy=55 (flush with FLOOR2+1)
    g.box(24, GRADE + 2, sz0, 42, topY - 1, sz1, oakMidMat);
    g.box(24, topY, sz0, 42, topY, sz1, oakLightMat);
    g.box(43, GRADE + 2, sz0, 43, topY + 3, sz1, oakDarkMat);
  }

  // 2F oak balustrade along East edge of stairwell (x = 44, grounded onto 2F deck)
  g.box(44, FLOOR2 + 2, 31, 44, FLOOR2 + 3, 114, oakDarkMat);
  g.box(44, FLOOR2 + 14, 31, 44, FLOOR2 + 15, 114, oakLightMat);
  for (let pz = 31; pz <= 114; pz += 11) {
    g.box(44, FLOOR2 + 2, pz, 44, FLOOR2 + 14, pz + 1, oakDarkMat);
  }

  // =========================================================================
  // 4. STEEP TIMBER-SHINGLE GABLE ROOF, EAVE RAFTERS & GRANARY HOIST JIB BOOM
  // =========================================================================
  const ROOF_H = 38; // Peaks at gy = 99 + 38 = 137 (North-South ridge along MID_X)
  // Projecting carved oak eave rafters along West & East eaves
  for (let rz = C - 4; rz <= D + 4; rz += 6) {
    g.box(A - 5, PLATE - 1, rz, A + 1, PLATE, rz + 1, oakEndMat);
    g.box(B - 1, PLATE - 1, rz, B + 5, PLATE, rz + 1, oakEndMat);
  }
  for (let ry = 0; ry <= ROOF_H; ry += 1) {
    const gy = PLATE + ry;
    const inset = Math.floor(ry * 1.5);
    const xMin = A - 5 + inset;
    const xMax = B + 5 - inset;
    if (xMin > xMax) break;
    const rMat = ry % 4 === 0 ? shingleDarkMat : (ry % 4 === 2 ? shingleCapMat : shingleMidMat);
    g.box(xMin, gy, C - 5, xMin + 3, gy, D + 5, rMat);
    g.box(xMax - 3, gy, C - 5, xMax, gy, D + 5, rMat);
    if (xMin + 4 <= xMax - 4) {
      g.box(xMin + 4, gy, C, xMax - 4, gy, C + 3, plasterMat);
      g.box(xMin + 4, gy, D - 3, xMax - 4, gy, D, plasterMat);
    }
  }
  // Moulded shingle ridge cap & bargeboard finials
  g.box(MID_X - 4, PLATE + ROOF_H, C - 5, MID_X + 4, PLATE + ROOF_H + 2, D + 5, shingleDarkMat);
  g.box(MID_X - 2, PLATE + ROOF_H + 2, C - 5, MID_X + 2, PLATE + ROOF_H + 3, D + 5, shingleCapMat);

  // South granary hoist jib boom & anchored mill banner cross-arms
  g.box(MID_X - 2, PLATE + 22, D - 3, MID_X + 2, PLATE + 25, D + 10, oakDarkMat);
  g.box(MID_X - 1, PLATE + 21, D + 7, MID_X + 1, PLATE + 22, D + 9, ironMat);
  for (const bx of [42, 109]) {
    g.box(bx - 5, GRADE + 45, D, bx + 5, GRADE + 46, D + 3, ironMat);
  }

  // =========================================================================
  // 5. SOUTH LOADING PORCH, 2F EAST FLUME INSPECTION CATWALK & WINDOWS
  // =========================================================================
  // Grounded oak porch posts with stone footings & sloped shingle porch canopy
  g.box(54, GRADE + 3, D + 12, 57, GRADE + 6, D + 15, blueLightMat);
  g.box(94, GRADE + 3, D + 12, 97, GRADE + 6, D + 15, blueLightMat);
  g.box(55, GRADE + 6, D + 13, 56, GRADE + 48, D + 14, oakDarkMat);
  g.box(95, GRADE + 6, D + 13, 96, GRADE + 48, D + 14, oakDarkMat);
  g.box(53, GRADE + 46, D, 98, GRADE + 48, D + 15, oakDarkMat);
  for (let py = 0; py <= 8; py += 1) {
    const gy = GRADE + 49 + py;
    const pzMax = D + 16 - Math.floor(py * 1.6);
    if (pzMax >= D) g.box(51, gy, D, 100, gy, pzMax, py % 2 === 0 ? shingleMidMat : shingleDarkMat);
  }
  // Stacked linen flour sacks on South porch apron
  g.box(40, GRADE + 3, D + 3, 50, GRADE + 13, D + 10, sackMat);
  g.box(101, GRADE + 3, D + 3, 110, GRADE + 13, D + 10, sackMat);

  // 2F East cantilevered timber flume-inspection balcony (x = B+1..B+10, z = 61..93, gy = FLOOR2..FLOOR2+14)
  g.box(B, FLOOR2, 61, B + 10, FLOOR2 + 2, 93, oakMidMat);
  g.box(B, FLOOR2 - 5, 62, B + 6, FLOOR2 - 1, 66, oakDarkMat); // Corbel brace N
  g.box(B, FLOOR2 - 5, 88, B + 6, FLOOR2 - 1, 92, oakDarkMat); // Corbel brace S
  g.box(B + 8, FLOOR2 + 3, 61, B + 10, FLOOR2 + 14, 93, oakDarkMat); // Outer safety rail
  g.box(B + 2, FLOOR2 + 3, 61, B + 8, FLOOR2 + 14, 63, oakDarkMat);
  g.box(B + 2, FLOOR2 + 3, 91, B + 8, FLOOR2 + 14, 93, oakDarkMat);

  // Recessed mullioned windows (South 1F & 2F) with ArchitecturalRelief sills & lintels
  for (const wx of [38, 112]) {
    wfSouth(wx - 6, GRADE + 20, 0, wx + 6, GRADE + 22, 2, blueLightMat);
    wfSouth(wx - 6, GRADE + 39, 0, wx + 6, GRADE + 40, 2, oakDarkMat);
    g.clearBox(wx - 5, GRADE + 23, D - 3, wx + 5, GRADE + 38, D + 1);
    g.box(wx, GRADE + 23, D - 2, wx + 1, GRADE + 38, D - 1, oakDarkMat);
    g.box(wx - 5, GRADE + 30, D - 2, wx + 5, GRADE + 31, D - 1, oakMidMat);

    wfSouth(wx - 6, FLOOR2 + 14, 0, wx + 6, FLOOR2 + 16, 2, oakMidMat);
    wfSouth(wx - 6, FLOOR2 + 33, 0, wx + 6, FLOOR2 + 34, 2, oakDarkMat);
    g.clearBox(wx - 5, FLOOR2 + 17, D - 3, wx + 5, FLOOR2 + 32, D + 1);
    g.box(wx, FLOOR2 + 17, D - 2, wx + 1, FLOOR2 + 32, D - 1, oakDarkMat);
    g.box(wx - 5, FLOOR2 + 24, D - 2, wx + 5, FLOOR2 + 25, D - 1, oakMidMat);
  }

  // =========================================================================
  // 6. EAST OUTER BEARING PIER, DRIVE AXLE & ELEVATED TIMBER FLUME TRESTLE
  // =========================================================================
  // Stepped outer masonry bearing pier standing in millrace channel (x = 165..174, z = 70..83, gy = 3..48)
  g.box(165, GRADE + 3, 70, 174, GRADE + 48, 83, blueMidMat);
  g.box(163, GRADE + 3, 68, 176, GRADE + 16, 85, blueDarkMat);
  g.box(164, GRADE + 45, 69, 175, GRADE + 48, 84, blueLightMat);
  // Forged-iron bearing cap & drive axle spanning between East millhouse wall and outer pier
  g.box(166, WHEEL_VY - 3, WHEEL_VZ - 3, 172, WHEEL_VY + 3, WHEEL_VZ + 3, ironMat);
  g.box(118, WHEEL_VY - 2, WHEEL_VZ - 2, 168, WHEEL_VY + 2, WHEEL_VZ + 2, ironMat);

  // Elevated X-braced timber flume trestle carrying dry-carved headrace chute (x = 144..157, z = 10..80)
  for (const tz of [16, 38, 61]) {
    g.box(144, GRADE + 3, tz, 146, 78, tz + 2, wetTimberMat);
    g.box(155, GRADE + 3, tz, 157, 78, tz + 2, wetTimberMat);
    g.box(144, 32, tz, 157, 34, tz + 2, oakDarkMat);
    g.box(144, 58, tz, 157, 60, tz + 2, oakDarkMat);
    g.box(142, 77, tz, 159, 79, tz + 2, oakDarkMat);
    // Forged-iron trestle tie straps
    g.box(143, 57, tz, 147, 60, tz + 2, ironMat);
    g.box(154, 57, tz, 158, 60, tz + 2, ironMat);
  }
  // Open-top wooden headrace flume chute (gy = 79..86, dry-carved channel, zero baked water)
  g.box(145, 79, 10, 156, 86, 80, wetTimberMat);
  g.clearBox(148, 81, 10, 153, 88, 81);
  // Forged-iron sluice gate frame & control wheel at chute discharge (z = 77..79)
  g.box(144, 86, 77, 146, 98, 79, ironMat);
  g.box(155, 86, 77, 157, 98, 79, ironMat);
  g.box(144, 96, 77, 157, 98, 79, ironMat);
  g.box(149, 98, 77, 152, 101, 79, brassMat);

  // =========================================================================
  // 7. 1F MILLSTONE, GEAR TRAIN, NW HEARTH CHIMNEY & NIGHT-TIME LANTERNS
  // =========================================================================
  // 1F granite millstone drum, wooden gearwheel & overhead grain hopper
  g.box(93, GRADE + 3, 70, 106, GRADE + 16, 83, millstoneMat);
  g.box(94, GRADE + 17, 72, 104, GRADE + 24, 82, oakLightMat); // Grain hopper
  g.box(114, GRADE + 3, 72, 122, GRADE + 45, 82, oakDarkMat); // Wooden gear housing driven by axle

  // NW stone hearth & continuous hollow chimney stack (x = 50..62, z = 25..37)
  g.box(50, GRADE + 3, 25, 62, GRADE + 18, 37, blueMidMat);
  g.clearBox(53, GRADE + 5, 29, 59, GRADE + 14, 37);
  g.box(53, GRADE + 5, 29, 59, GRADE + 7, 34, PAL.emberGlow, 'emissive_lamp');
  g.box(51, GRADE + 18, 27, 61, FLUE_TOP, 35, blueMidMat);
  g.box(49, FLUE_TOP - 3, 25, 63, FLUE_TOP, 37, blueLightMat);
  g.clearBox(54, GRADE + 16, 30, 58, FLUE_TOP + 3, 32);

  // 2F grain sacks & tally ledger desk
  g.box(83, FLOOR2 + 2, 102, 96, FLOOR2 + 13, 110, oakDarkMat);
  g.box(82, FLOOR2 + 14, 101, 98, FLOOR2 + 15, 112, oakLightMat);
  g.box(58, FLOOR2 + 2, 102, 70, FLOOR2 + 13, 112, sackMat);

  // Moderate nocturnal warm amber lanterns (porch, embankment stone post, 1F & 2F)
  buildWallLantern(g, 53, GRADE + 34, D + 3, 0, -3, ironMat, brassMat);
  buildWallLantern(g, 98, GRADE + 34, D + 3, 0, -3, ironMat, brassMat);
  buildWallLantern(g, 83, GRADE + 35, C + 6, 0, -3, ironMat, brassMat);
  buildWallLantern(g, 83, FLOOR2 + 29, C + 6, 0, -3, ironMat, brassMat);
  // Grounded stone street-lantern post on East millrace embankment
  g.box(RACE.x1 - 2, RACE.rimY + 4, 125, RACE.x1, RACE.rimY + 29, 127, blueLightMat);
  g.box(RACE.x1 - 3, RACE.rimY + 29, 124, RACE.x1 + 1, RACE.rimY + 31, 128, ironMat);
  g.box(RACE.x1 - 2, RACE.rimY + 32, 125, RACE.x1, RACE.rimY + 35, 127, PAL.lanternGlow, 'emissive_lamp');
  g.box(RACE.x1 - 3, RACE.rimY + 36, 124, RACE.x1 + 1, RACE.rimY + 37, 128, ironMat);

  // =========================================================================
  // 8. FINAL PORTAL CLEARANCE PASS (GUARANTEED UNOBSTRUCTED, ZERO GLASS)
  // =========================================================================
  // Main South Porch Portal (`2.00m` wide x `2.625m` tall)
  g.clearBox(MID_X - 16, GRADE + 3, D - 4, MID_X + 16, GRADE + 3 + DOOR_H - 1, D + 5);
  // 2F East Flume-Inspection Catwalk Doorway (`1.4375m` wide x `2.3125m` tall)
  g.clearBox(B - 4, FLOOR2 + 2, 66, B + 4, FLOOR2 + 38, 88);

  return g;
}

const glassPanes = Object.freeze([
  Object.freeze({
    position: Object.freeze([toLocalX(38), toLocalY(GRADE + 30.5), toLocalZ(D - 1)]),
    size: Object.freeze([0.625, 1.0]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.44,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(112), toLocalY(GRADE + 30.5), toLocalZ(D - 1)]),
    size: Object.freeze([0.625, 1.0]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.44,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(38), toLocalY(FLOOR2 + 24.5), toLocalZ(D - 1)]),
    size: Object.freeze([0.625, 1.0]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.44,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(112), toLocalY(FLOOR2 + 24.5), toLocalZ(D - 1)]),
    size: Object.freeze([0.625, 1.0]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.44,
  }),
]);

// Twin mill banners (`pin: 'top'`) suspended strictly below wall-anchored iron rods
const clothParts = Object.freeze([
  Object.freeze({
    position: Object.freeze([toLocalX(42), toLocalY(GRADE + 33), toLocalZ(D + 3)]),
    size: Object.freeze([0.54, 1.44]),
    rotation: Object.freeze([0, 0, 0]),
    pin: 'top',
    tint: PAL.bannerBlue,
    amplitude: 0.08,
    phase: 0.3,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(109), toLocalY(GRADE + 33), toLocalZ(D + 3)]),
    size: Object.freeze([0.54, 1.44]),
    rotation: Object.freeze([0, 0, 0]),
    pin: 'top',
    tint: PAL.bannerOchre,
    amplitude: 0.08,
    phase: 1.5,
  }),
]);


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "east_millrace_stream_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 16748,
    spillRimY: 0.8125,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "east_millrace_stream_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.7188,
          y: 0.8125,
          z: -0.0625,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 1.225,
      }),
      Object.freeze({
        id: "east_millrace_stream_pool_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.7188,
          y: 0.9625,
          z: -4.2875,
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
    id: "east_millrace_stream_pool_source",
    kind: "channel_inlet",
    flowRateLs: 18,
    localPos: Object.freeze({
      x: 3.7188,
      y: 1.0625,
      z: -0.0625,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);
export const hydroRotors = Object.freeze([
  Object.freeze({
    id: "p3b_c10_rdw_stream_timber_waterwheel_hydro_rotor",
    pivot: Object.freeze({
      x: 3,
      y: 2.625,
      z: -0.375,
    }),
    axis: Object.freeze({
      x: 1,
      y: 0,
      z: 0,
    }),
    bladeRadiusM: 1.8,
    bucketCount: 12,
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = buildVoxelGrid();
  const wheelGrid = buildWaterwheelGrid();

  ctx.inspectGrid?.(g, 'root');
  ctx.inspectGrid?.(wheelGrid, WHEEL_NODE);

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.84,
    metalness: 0.16,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts,
  });

  // Build & attach the real separable rotating `stream_timber_waterwheel` child mesh with real buffers
  const wheelHandle = buildCraftAssetHandle(WHEEL_NODE, wheelGrid, {
    lodLevel: effectiveCtx.lodLevel,
    pivotOrigin: 'center',
  });
  const [px, py, pz] = WHEEL_CENTER_WORLD;
  for (const buf of wheelHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += px;
      pos[i + 1] += py;
      pos[i + 2] += pz;
    }
  }

  const wheelGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: WHEEL_NODE,
    position: new Vector3(0, 0, 0),
    quaternion: new Quaternion(0, 0, 0, 1),
    scale: new Vector3(1, 1, 1),
    buffers: wheelHandle.object3D?.buffers ?? [],
    children: [],
    userData: {
      kineticNode: WHEEL_NODE,
      pivotLocal: WHEEL_CENTER_WORLD,
      bounds: wheelHandle.bounds,
    },
  };

  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) {
      handle.object3D.children = [];
    }
    handle.object3D.children.push(wheelGroup);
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

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    h.hydroRotors = hydroRotors;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.375,9.5,9.125],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.55,"hz":3.65,"floorY":0,"ceiling":8.075}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
