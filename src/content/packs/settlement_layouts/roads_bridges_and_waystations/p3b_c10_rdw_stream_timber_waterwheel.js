/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p3b_c10_rdw_stream_timber_waterwheel.js
 * Phase 3 (Wave P3B17 Seat 2) Standalone Roads, Bridges & Waystations Module:
 * `c10_rdw_stream_timber_waterwheel` - 溪流大水车
 * (Stream-Driven Timber Waterwheel Mill).
 *
 * Phase 3 P3B17 Engineering & Stream Waterwheel Guarantees:
 *  1. Resolves `levels_disconnected`: connects the 1F Stone-Mill & Gear Floor (`0.0m`)
 *     to the 2F Granary & Flume Inspection Loft (`3.40m`) via a continuous 17-step solid
 *     oak interior staircase (`1.20m` wide, rise `0.20m`, tread `0.30m`) with an
 *     unobstructed stairwell (`>= 2.60m` headroom at every step and landing), plus wide
 *     clear portals carved via `g.clearBox` (South Flour-Sack Porch Portal `2.00m x 2.60m`,
 *     2F East Flume Inspection Catwalk Door `1.40m x 2.30m`, zero glass in passages,
 *     `detached_cells = 0`).
 *  2. Real Separable Spinning Timber Waterwheel (`stream_timber_waterwheel`): 3.60m-diameter
 *     spoked overshot oak paddle wheel built in its own dedicated `VoxelCraftGrid` with real
 *     voxel `buffers`, mounted on `handle.object3D` (100% hit by `getObjectByName`), bound to
 *     `kineticParts` continuous X-axis rotation and `atomicSpec` `control` port.
 *  3. Heritage Waterwheel Mill Silhouette & 3D `waterLayout` v2: grounded mossy bluestone
 *     millrace embankment & outer bearing pier (`bufMinY === 0`, `groundOffsetY === 0`),
 *     elevated X-braced timber flume trestle carrying a dry-carved wooden headrace chute &
 *     sluice gate directly over the waterwheel crown, recessed dry-stone millrace channel
 *     paired with canonical 3D `waterLayout` v2 (`pools` + `flows`, zero baked water voxels),
 *     half-timbered millhouse with interior stone mill, wooden gear train, and hollow chimney.
 *  4. Nocturnal Warm Street/Mill Lanterns & Anchored Banners: moderate warm amber porch,
 *     embankment-post, grinding-floor, and loft lanterns (`emissive_lamp`) plus hearth embers;
 *     twin mill banners (`pin: 'top'`) suspended strictly below solid wall-anchored arms;
 *     top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`, `waterLayout`, `build`) passing
 *     `readAtomicSpec()` statically without calling `build()`.
 */

import { Vector3, Quaternion } from 'three';
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_rdw_stream_timber_waterwheel';

const VS = 0.10; // 100mm bluestone, oak flume, half-timber plaster & shingle grain
const GRID_W = 128; // 12.80m width (millhouse + East millrace & waterwheel)
const GRID_H = 104; // 10.40m height
const GRID_D = 104; // 10.40m depth

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 34; // 2F Granary & Flume Inspection Loft deck = 3.40m
const PLATE = 62; // Shingle gable roof eave plate = 6.20m

// Main two-story millhouse footprint
const A = 12; // West wall
const B = 82; // East millrace wall
const C = 14; // North wall
const D = 78; // South flour-sack loading porch wall
const MID_X = Math.floor((A + B) / 2); // 47

// Main South Loading Porch Portal (`2.00m` wide x `2.60m` tall)
const DOOR_W = 20;
const DOOR_H = 26;

// Recessed dry-stone East millrace channel (zero baked water voxels)
const RACE = Object.freeze({
  x0: 84,
  x1: 118,
  z0: 6,
  z1: 96,
  floorY: 1,
  rimY: 8,
});

// NW millhouse stone hearth & continuous hollow chimney flue
const HEARTH_CX = 35;
const HEARTH_CZ = 19;
const FLUE_TOP = 94;

// Real separable named movable child submesh: 3.60m-diameter spoked overshot timber waterwheel
const WHEEL_NODE = 'stream_timber_waterwheel';
const WHEEL_VX = 94; // Centered inside East millrace pit between wall (82) & outer pier (104)
const WHEEL_VY = 26; // Center at 2.60m (0.80m..4.40m -> dips into millrace & clears 4.90m flume)
const WHEEL_VZ = 48;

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

const RACE_MIN_X = toLocalX(RACE.x0 + 2);
const RACE_MAX_X = toLocalX(RACE.x1 - 2);
const RACE_MIN_Z = toLocalZ(RACE.z0 + 1);
const RACE_MAX_Z = toLocalZ(RACE.z1 - 1);

// Canonical 3D waterLayout v2 for the East dry-stone millrace channel & overhead timber flume chute
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'east_millrace_stream_pool',
      outlineXZ: Object.freeze([
        Object.freeze([RACE_MIN_X, RACE_MIN_Z]),
        Object.freeze([RACE_MAX_X, RACE_MIN_Z]),
        Object.freeze([RACE_MAX_X, RACE_MAX_Z]),
        Object.freeze([RACE_MIN_X, RACE_MAX_Z]),
      ]),
      bottomY: toLocalY(RACE.floorY + 1),
      levelY: toLocalY(RACE.rimY - 1),
      rimY: toLocalY(RACE.rimY),
      waveM: 0.018,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'millrace_channel_flow',
      from: Object.freeze([toLocalX(94), toLocalY(RACE.rimY - 1), RACE_MIN_Z]),
      to: Object.freeze([toLocalX(94), toLocalY(RACE.rimY - 1), RACE_MAX_Z]),
      widthM: 2.2,
      speedMps: 0.85,
    }),
    Object.freeze({
      id: 'elevated_flume_chute_flow',
      from: Object.freeze([toLocalX(94), toLocalY(52), toLocalZ(8)]),
      to: Object.freeze([toLocalX(94), toLocalY(51), toLocalZ(50)]),
      widthM: 0.5,
      speedMps: 1.2,
    }),
  ]),
});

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
  waterLevelY: toLocalY(RACE.rimY - 1),
  dryCarved: true,
});

const FACILITIES = Object.freeze([
  Object.freeze({
    id: 'millstone_grinding_station',
    kind: 'grain_millstone',
    label: '一层水力花岗岩石磨与木齿轮箱',
    positionLocal: Object.freeze([toLocalX(62), 1.0, toLocalZ(48)]),
  }),
  Object.freeze({
    id: 'millrace_stream_water',
    kind: 'millrace_stream',
    label: '东侧苔石水渠与架空木引水槽',
    positionLocal: Object.freeze([toLocalX(94), toLocalY(RACE.rimY), toLocalZ(82)]),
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
    positionLocal: Object.freeze([toLocalX(56), toLocalY(FLOOR2 + 9), toLocalZ(66)]),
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
  storyHeightsMeters: Object.freeze([3.4, 2.8]),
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
  waterLayout,
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'mill_grinding_floor',
      name: '一层水力石磨与木齿轮机房',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 3),
        maxX: toLocalX(B - 3),
        minY: 0,
        maxY: toLocalY(FLOOR2),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(D - 3),
      }),
      features: Object.freeze([
        '穿墙铁轴联动石磨与木齿轮传动箱',
        '西北石砌暖炉与贯穿木瓦顶空心竖向烟道',
        '17级橡木室内阶梯直通二层谷仓与引水槽巡检阁',
      ]),
    }),
    Object.freeze({
      id: 'granary_flume_loft',
      name: '二层谷仓与引水槽巡检平台',
      floor: 2,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 3),
        maxX: toLocalX(B - 3),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(PLATE),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(D - 3),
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
  lore: '苔石水渠贴墙而过，原木交叉支架构起架空引水槽将溪水导入3.6米径巨型辐条木水轮，锻铁主轴穿墙驱动一层石磨齿轮箱，经十七级实木阶梯可上二层谷仓与东侧水闸巡检栈台，入夜河岸石灯与门廊暖灯映照水轮转影。',
  stories: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  groundOffsetY: 0,
  doorClearWidthM: +(DOOR_W * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H * VS).toFixed(4),
  waterBasin: MILLRACE_BASIN,
  waterLayout,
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
      approachLocal: makePose(MID_X, GRADE, D + 9, Math.PI),
      contactLocal: makePose(MID_X, GRADE, D - 1, Math.PI),
      exitLocal: makePose(MID_X, GRADE, D - 7, 0),
    }),
    Object.freeze({
      id: 'sock_millstone_grinding_station',
      kind: 'workstation',
      label: '一层水力花岗岩石磨与木齿轮箱',
      approachLocal: makePose(50, GRADE, 48, Math.PI * 0.5),
      contactLocal: makePose(58, GRADE + 8, 48, Math.PI * 0.5),
      exitLocal: makePose(48, GRADE, 48, -Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_millrace_stream_water',
      kind: 'water_trough',
      label: '东侧苔石水渠与架空木引水槽',
      approachLocal: makePose(94, GRADE, 90, Math.PI),
      contactLocal: makePose(94, GRADE + 6, 84, Math.PI),
      exitLocal: makePose(94, GRADE, 94, 0),
    }),
    Object.freeze({
      id: 'sock_millhouse_hearth_light',
      kind: 'hearth_light',
      label: '西北石砌焙粮暖炉',
      approachLocal: makePose(HEARTH_CX, GRADE, 28, Math.PI),
      contactLocal: makePose(HEARTH_CX, GRADE + 5, 22, Math.PI),
      exitLocal: makePose(HEARTH_CX, GRADE, 30, 0),
    }),
    Object.freeze({
      id: 'sock_mill_grain_ledger',
      kind: 'text_lectern',
      label: '二层谷仓称粮与水闸记录台',
      approachLocal: makePose(56, FLOOR2, 58, 0),
      contactLocal: makePose(56, FLOOR2 + 8, 65, 0),
      exitLocal: makePose(56, FLOOR2, 56, Math.PI),
    }),
    Object.freeze({
      id: 'sock_waterwheel_sluice_control',
      kind: 'mechanism_control',
      label: '巨型木构提水车闸门控制',
      part: WHEEL_NODE,
      approachLocal: makePose(84, FLOOR2, 48, Math.PI * 0.5),
      contactLocal: makePose(WHEEL_VX, WHEEL_VY, WHEEL_VZ, Math.PI * 0.5),
      exitLocal: makePose(78, FLOOR2, 48, -Math.PI * 0.5),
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
      at: Object.freeze([toLocalX(62), 1.0, toLocalZ(48)]),
    }),
    Object.freeze({
      id: 'millrace_stream_water',
      kind: 'water',
      socket: 'sock_millrace_stream_water',
      at: Object.freeze([toLocalX(94), toLocalY(RACE.rimY), toLocalZ(82)]),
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
      at: Object.freeze([toLocalX(56), toLocalY(FLOOR2 + 9), toLocalZ(66)]),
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
  bluestoneDark: 0x4f5a64,
  bluestoneMid: 0x697682,
  bluestoneLight: 0x8d9aa4,
  mossGreen: 0x4a6e3d,
  plasterCream: 0xe4dcc8,
  oakDark: 0x4a331e,
  oakMid: 0x735030,
  oakLight: 0x9b7046,
  wetTimber: 0x3b2a1b,
  shingleDark: 0x4d3c2e,
  shingleMid: 0x66503d,
  forgedIron: 0x2f343a,
  millstone: 0x9c988e,
  sackLinen: 0xd6c9a8,
  bannerBlue: 0x3b5d7a,
  bannerOchre: 0xd29c3a,
  emberGlow: 0xff7b28,
  lanternGlow: 0xffda7a,
  windowWarm: 0xf7d68e,
});

function buildWaterwheelGrid() {
  // Real separable rotating 3.60m-diameter spoked overshot timber paddle waterwheel (12 x 36 x 36)
  const wg = new VoxelCraftGrid(12, 36, 36, { voxelSizeMeters: VS });
  const rimMat = paint('timber', PAL.wetTimber);
  const paddleMat = paint('timber', PAL.oakMid);
  const ironMat = paint('metal', PAL.forgedIron);

  const cy = 18;
  const cz = 18;
  const rOuter = 16;
  const rInner = 12;

  // Iron hub & central drive axle stub
  wg.box(0, cy - 2, cz - 2, 11, cy + 2, cz + 2, ironMat);
  wg.box(2, cy - 3, cz - 3, 9, cy + 3, cz + 3, rimMat);

  // Twin circular oak shrouds (x = 1..2 and x = 9..10) + 12 bucket paddles spanning x = 2..9
  for (let deg = 0; deg < 360; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    for (let r = rInner; r <= rOuter; r += 1) {
      const vy = Math.round(cy + sin * r);
      const vz = Math.round(cz + cos * r);
      if (vy >= 0 && vy < 36 && vz >= 0 && vz < 36) {
        wg.box(1, vy, vz, 2, vy, vz, rimMat);
        wg.box(9, vy, vz, 10, vy, vz, rimMat);
      }
    }
  }
  // 12 overshot bucket paddles & 8 radial spokes
  for (let k = 0; k < 12; k += 1) {
    const rad = (k * Math.PI) / 6;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    for (let r = rInner; r <= rOuter + 1; r += 1) {
      const vy = Math.round(cy + sin * r);
      const vz = Math.round(cz + cos * r);
      if (vy >= 0 && vy < 36 && vz >= 0 && vz < 36) {
        wg.box(2, vy, vz, 9, vy, vz, paddleMat);
      }
    }
    if (k % 2 === 0) {
      for (let r = 2; r <= rInner; r += 1) {
        const vy = Math.round(cy + sin * r);
        const vz = Math.round(cz + cos * r);
        if (vy >= 0 && vy < 36 && vz >= 0 && vz < 36) {
          wg.box(2, vy, vz, 3, vy, vz, rimMat);
          wg.box(8, vy, vz, 9, vy, vz, rimMat);
        }
      }
    }
  }
  return wg;
}

function buildWallLantern(g, cx, yBase, cz, wallDx, wallDz, ironMat) {
  const bx0 = Math.min(cx, cx + wallDx);
  const bx1 = Math.max(cx, cx + wallDx);
  const bz0 = Math.min(cz, cz + wallDz);
  const bz1 = Math.max(cz, cz + wallDz);
  g.box(bx0, yBase + 3, bz0, bx1, yBase + 4, bz1, ironMat);
  g.box(cx - 1, yBase + 3, cz - 1, cx + 1, yBase + 3, cz + 1, ironMat);
  g.box(cx - 1, yBase, cz - 1, cx + 1, yBase, cz + 1, ironMat);
  g.box(cx, yBase + 1, cz, cx, yBase + 2, cz, PAL.lanternGlow, 'emissive_lamp');
}

function buildVoxelGrid() {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const blueDarkMat = paint('ashlar', PAL.bluestoneDark);
  const blueMidMat = paint('ashlar', PAL.bluestoneMid);
  const blueLightMat = paint('ashlar', PAL.bluestoneLight);
  const mossMat = paint('thatch', PAL.mossGreen);
  const plasterMat = paint('plaster', PAL.plasterCream);
  const oakDarkMat = paint('timber', PAL.oakDark);
  const oakMidMat = paint('timber', PAL.oakMid);
  const oakLightMat = paint('timber', PAL.oakLight);
  const wetTimberMat = paint('timber', PAL.wetTimber);
  const shingleDarkMat = paint('tile', PAL.shingleDark);
  const shingleMidMat = paint('tile', PAL.shingleMid);
  const ironMat = paint('metal', PAL.forgedIron);
  const millstoneMat = paint('ashlar', PAL.millstone);
  const sackMat = paint('plaster', PAL.sackLinen);

  // =========================================================================
  // 1. GROUNDED BLUESTONE MILL PLINTH & DRY-STONE MILLRACE BED (bufMinY === 0)
  // =========================================================================
  g.box(A - 2, GRADE, C - 2, B + 2, GRADE, D + 11, blueDarkMat);
  g.box(A - 1, GRADE + 1, C - 1, B + 1, GRADE + 1, D + 10, blueMidMat);
  // Recessed East dry-stone millrace stream bed (gy = 0..1, zero baked water voxels)
  g.box(RACE.x0 - 2, GRADE, RACE.z0, RACE.x1 + 2, GRADE + 1, RACE.z1, blueDarkMat);
  // Mossy East outer embankment wall & stone bank steps
  g.box(RACE.x1 - 2, GRADE + 2, RACE.z0, RACE.x1 + 1, RACE.rimY + 2, RACE.z1, blueMidMat);
  g.box(RACE.x1 - 2, GRADE + 2, 34, RACE.x1 - 1, GRADE + 7, 64, mossMat);
  // Stone bank terrace steps along South bank
  g.box(RACE.x1 + 1, GRADE + 2, 74, RACE.x1 + 4, GRADE + 5, 92, blueLightMat);
  // Warm oak plank interior floor inside millhouse
  g.box(A + 3, GRADE + 1, C + 3, B - 3, GRADE + 1, D - 3, oakMidMat);

  // =========================================================================
  // 2. TWO-STORY BLUESTONE & HALF-TIMBERED MILLHOUSE WALLS
  // =========================================================================
  // 1F heavy mossy bluestone lower walls (gy = 2..FLOOR2-1)
  g.box(A, GRADE + 2, C, B, FLOOR2 - 1, C + 2, blueMidMat);
  g.box(A, GRADE + 2, D - 2, B, FLOOR2 - 1, D, blueMidMat);
  g.box(A, GRADE + 2, C, A + 2, FLOOR2 - 1, D, blueMidMat);
  g.box(B - 2, GRADE + 2, C, B, FLOOR2 - 1, D, blueMidMat);
  // Mossy damp waterline stones along East millrace wall
  g.box(B, GRADE + 2, C + 4, B + 1, GRADE + 10, D - 4, mossMat);

  // 2F cream lime-plaster half-timbered walls (gy = FLOOR2..PLATE)
  g.box(A, FLOOR2, C, B, PLATE, C + 2, plasterMat);
  g.box(A, FLOOR2, D - 2, B, PLATE, D, plasterMat);
  g.box(A, FLOOR2, C, A + 2, PLATE, D, plasterMat);
  g.box(B - 2, FLOOR2, C, B, PLATE, D, plasterMat);

  // Exposed dark-oak half-timbering framing & belt course
  g.box(A - 1, FLOOR2, C - 1, B + 1, FLOOR2 + 1, C, oakDarkMat);
  g.box(A - 1, FLOOR2, D, B + 1, FLOOR2 + 1, D + 1, oakDarkMat);
  g.box(A - 1, FLOOR2, C, A, FLOOR2 + 1, D, oakDarkMat);
  g.box(B, FLOOR2, C, B + 1, FLOOR2 + 1, D, oakDarkMat);
  for (const px of [A, 32, MID_X, 64, B - 1]) {
    g.box(px, FLOOR2, D, px + 1, PLATE, D + 1, oakDarkMat);
    g.box(px, FLOOR2, C - 1, px + 1, PLATE, C, oakDarkMat);
  }

  // 2F Granary & Flume Inspection Oak Floor Deck (gy = FLOOR2..FLOOR2+1)
  g.box(A + 3, FLOOR2, C + 3, B - 3, FLOOR2 + 1, D - 3, oakMidMat);
  for (let jz = C + 8; jz <= D - 8; jz += 12) {
    g.box(A + 3, FLOOR2 - 2, jz, B - 3, FLOOR2 - 1, jz + 1, oakDarkMat);
  }

  // =========================================================================
  // 3. CONTINUOUS 17-STEP WALKABLE INTERIOR OAK STAIRCASE (1F -> 2F)
  // =========================================================================
  // Stairwell cutout through 2F deck along West bay (x = 15..27, z = 20..71)
  g.clearBox(15, FLOOR2, 20, 27, PLATE - 1, 71);

  // 17 solid oak steps rising South-to-North (z = 70 down to z = 20, width = 1.20m)
  for (let i = 0; i < 17; i += 1) {
    const sz1 = 70 - i * 3;
    const sz0 = sz1 - 2;
    const topY = GRADE + 3 + i * 2; // i=0 -> gy=3, i=16 -> gy=35 (flush with FLOOR2+1)
    g.box(15, GRADE + 1, sz0, 26, topY, sz1, oakMidMat);
    g.box(15, topY, sz0, 26, topY, sz1, oakLightMat);
    g.box(27, GRADE + 1, sz0, 27, topY + 2, sz1, oakDarkMat);
  }

  // 2F oak balustrade along East edge of stairwell (x = 28, grounded onto 2F deck)
  g.box(28, FLOOR2 + 2, 20, 28, FLOOR2 + 2, 71, oakDarkMat);
  g.box(28, FLOOR2 + 9, 20, 28, FLOOR2 + 9, 71, oakLightMat);
  for (let pz = 20; pz <= 71; pz += 7) {
    g.box(28, FLOOR2 + 2, pz, 28, FLOOR2 + 9, pz + 1, oakDarkMat);
  }

  // =========================================================================
  // 4. STEEP TIMBER-SHINGLE GABLE ROOF & SOUTH GRANARY HOIST JIB BOOM
  // =========================================================================
  const ROOF_H = 24; // Peaks at gy = 62 + 24 = 86 (North-South ridge along MID_X)
  for (let ry = 0; ry <= ROOF_H; ry += 1) {
    const gy = PLATE + ry;
    const inset = Math.floor(ry * 1.5);
    const xMin = A - 3 + inset;
    const xMax = B + 3 - inset;
    if (xMin > xMax) break;
    const rMat = ry % 3 === 0 ? shingleDarkMat : shingleMidMat;
    g.box(xMin, gy, C - 3, xMin + 2, gy, D + 3, rMat);
    g.box(xMax - 2, gy, C - 3, xMax, gy, D + 3, rMat);
    if (xMin + 3 <= xMax - 3) {
      g.box(xMin + 3, gy, C, xMax - 3, gy, C + 2, plasterMat);
      g.box(xMin + 3, gy, D - 2, xMax - 3, gy, D, plasterMat);
    }
  }
  g.box(MID_X - 3, PLATE + ROOF_H, C - 3, MID_X + 3, PLATE + ROOF_H + 1, D + 3, shingleDarkMat);

  // South granary hoist jib boom & anchored mill banner cross-arms
  g.box(MID_X - 1, PLATE + 14, D - 2, MID_X + 1, PLATE + 16, D + 6, oakDarkMat);
  for (const bx of [26, 68]) {
    g.box(bx - 3, GRADE + 28, D, bx + 3, GRADE + 29, D + 2, ironMat);
  }

  // =========================================================================
  // 5. SOUTH LOADING PORCH, 2F EAST FLUME INSPECTION CATWALK & WINDOWS
  // =========================================================================
  // Grounded oak porch posts & sloped shingle porch canopy
  g.box(34, GRADE + 2, D + 8, 35, GRADE + 30, D + 9, oakDarkMat);
  g.box(59, GRADE + 2, D + 8, 60, GRADE + 30, D + 9, oakDarkMat);
  g.box(33, GRADE + 29, D, 61, GRADE + 30, D + 9, oakDarkMat);
  for (let py = 0; py <= 5; py += 1) {
    const gy = GRADE + 31 + py;
    const pzMax = D + 10 - py;
    if (pzMax >= D) g.box(32, gy, D, 62, gy, pzMax, py % 2 === 0 ? shingleMidMat : shingleDarkMat);
  }
  // Stacked linen flour sacks on South porch apron
  g.box(25, GRADE + 2, D + 2, 31, GRADE + 8, D + 6, sackMat);
  g.box(63, GRADE + 2, D + 2, 69, GRADE + 8, D + 6, sackMat);

  // 2F East cantilevered timber flume-inspection balcony (x = B+1..B+6, z = 38..58, gy = FLOOR2..FLOOR2+9)
  g.box(B, FLOOR2, 38, B + 6, FLOOR2 + 1, 58, oakMidMat);
  g.box(B, FLOOR2 - 3, 39, B + 4, FLOOR2 - 1, 41, oakDarkMat); // Corbel brace N
  g.box(B, FLOOR2 - 3, 55, B + 4, FLOOR2 - 1, 57, oakDarkMat); // Corbel brace S
  g.box(B + 5, FLOOR2 + 2, 38, B + 6, FLOOR2 + 9, 58, oakDarkMat); // Outer safety rail
  g.box(B + 1, FLOOR2 + 2, 38, B + 5, FLOOR2 + 9, 39, oakDarkMat);
  g.box(B + 1, FLOOR2 + 2, 57, B + 5, FLOOR2 + 9, 58, oakDarkMat);

  // Recessed mullioned windows (South 1F & 2F)
  for (const wx of [24, 70]) {
    g.clearBox(wx - 3, GRADE + 14, D - 2, wx + 3, GRADE + 24, D);
    g.box(wx, GRADE + 14, D - 1, wx, GRADE + 24, D - 1, oakDarkMat);
    g.clearBox(wx - 3, FLOOR2 + 10, D - 2, wx + 3, FLOOR2 + 20, D);
    g.box(wx, FLOOR2 + 10, D - 1, wx, FLOOR2 + 20, D - 1, oakDarkMat);
  }

  // =========================================================================
  // 6. EAST OUTER BEARING PIER, DRIVE AXLE & ELEVATED TIMBER FLUME TRESTLE
  // =========================================================================
  // Outer masonry bearing pier standing in millrace channel (x = 103..109, z = 44..52, gy = 2..30)
  g.box(103, GRADE + 2, 44, 109, GRADE + 30, 52, blueMidMat);
  g.box(102, GRADE + 2, 43, 110, GRADE + 10, 53, blueDarkMat);
  g.box(103, GRADE + 28, 44, 109, GRADE + 30, 52, blueLightMat);
  // Forged-iron drive axle spanning between East millhouse wall (x=B) and outer pier (x=104)
  g.box(74, WHEEL_VY - 1, WHEEL_VZ - 1, 105, WHEEL_VY + 1, WHEEL_VZ + 1, ironMat);

  // Elevated X-braced timber flume trestle carrying dry-carved headrace chute (x = 90..98, z = 6..50)
  for (const tz of [10, 24, 38]) {
    g.box(90, GRADE + 2, tz, 91, 49, tz + 1, wetTimberMat);
    g.box(97, GRADE + 2, tz, 98, 49, tz + 1, wetTimberMat);
    g.box(90, 20, tz, 98, 21, tz + 1, oakDarkMat);
    g.box(90, 36, tz, 98, 37, tz + 1, oakDarkMat);
    g.box(89, 48, tz, 99, 49, tz + 1, oakDarkMat);
  }
  // Open-top wooden headrace flume chute (gy = 49..54, dry-carved channel, zero baked water)
  g.box(91, 49, 6, 97, 54, 50, wetTimberMat);
  g.clearBox(93, 50, 6, 95, 55, 51);
  // Forged-iron sluice gate frame & control wheel at chute discharge (z = 48..49)
  g.box(90, 54, 48, 91, 61, 49, ironMat);
  g.box(97, 54, 48, 98, 61, 49, ironMat);
  g.box(90, 60, 48, 98, 61, 49, ironMat);

  // =========================================================================
  // 7. 1F MILLSTONE, GEAR TRAIN, NW HEARTH CHIMNEY & NIGHT-TIME LANTERNS
  // =========================================================================
  // 1F granite millstone drum, wooden gearwheel & overhead grain hopper
  g.box(58, GRADE + 2, 44, 66, GRADE + 10, 52, millstoneMat);
  g.box(59, GRADE + 11, 45, 65, GRADE + 15, 51, oakLightMat); // Grain hopper
  g.box(71, GRADE + 2, 45, 76, GRADE + 28, 51, oakDarkMat); // Wooden gear housing driven by axle

  // NW stone hearth & continuous hollow chimney stack (x = 31..39, z = 16..23)
  g.box(31, GRADE + 2, 16, 39, GRADE + 11, 23, blueMidMat);
  g.clearBox(33, GRADE + 3, 18, 37, GRADE + 9, 23);
  g.box(33, GRADE + 3, 18, 37, GRADE + 4, 21, PAL.emberGlow, 'emissive_lamp');
  g.box(32, GRADE + 11, 17, 38, FLUE_TOP, 22, blueMidMat);
  g.box(31, FLUE_TOP - 2, 16, 39, FLUE_TOP, 23, blueLightMat);
  g.clearBox(34, GRADE + 10, 19, 36, FLUE_TOP + 2, 20);

  // 2F grain sacks & tally ledger desk
  g.box(52, FLOOR2 + 2, 64, 60, FLOOR2 + 8, 69, oakDarkMat);
  g.box(51, FLOOR2 + 9, 63, 61, FLOOR2 + 9, 70, oakLightMat);
  g.box(36, FLOOR2 + 2, 64, 44, FLOOR2 + 8, 70, sackMat);

  // Moderate nocturnal warm amber lanterns (porch, embankment stone post, 1F & 2F)
  buildWallLantern(g, 33, GRADE + 21, D + 2, 0, -2, ironMat);
  buildWallLantern(g, 61, GRADE + 21, D + 2, 0, -2, ironMat);
  buildWallLantern(g, 52, GRADE + 22, C + 4, 0, -2, ironMat);
  buildWallLantern(g, 52, FLOOR2 + 18, C + 4, 0, -2, ironMat);
  // Grounded stone street-lantern post on East millrace embankment
  g.box(RACE.x1 - 1, RACE.rimY + 3, 78, RACE.x1, RACE.rimY + 18, 79, blueLightMat);
  g.box(RACE.x1 - 2, RACE.rimY + 18, 77, RACE.x1 + 1, RACE.rimY + 19, 80, ironMat);
  g.box(RACE.x1 - 1, RACE.rimY + 20, 78, RACE.x1, RACE.rimY + 22, 79, PAL.lanternGlow, 'emissive_lamp');
  g.box(RACE.x1 - 2, RACE.rimY + 23, 77, RACE.x1 + 1, RACE.rimY + 23, 80, ironMat);

  // =========================================================================
  // 8. FINAL PORTAL CLEARANCE PASS (GUARANTEED UNOBSTRUCTED, ZERO GLASS)
  // =========================================================================
  // Main South Porch Portal (`2.00m` wide x `2.60m` tall)
  g.clearBox(MID_X - 10, GRADE + 2, D - 3, MID_X + 10, GRADE + 2 + DOOR_H - 1, D + 3);
  // 2F East Flume-Inspection Catwalk Doorway (`1.40m` wide x `2.30m` tall)
  g.clearBox(B - 3, FLOOR2 + 2, 41, B + 2, FLOOR2 + 24, 55);

  return g;
}

const glassPanes = Object.freeze([
  Object.freeze({
    position: Object.freeze([toLocalX(24), toLocalY(GRADE + 19), toLocalZ(D - 1)]),
    size: Object.freeze([0.56, 0.96]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.44,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(70), toLocalY(GRADE + 19), toLocalZ(D - 1)]),
    size: Object.freeze([0.56, 0.96]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.44,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(24), toLocalY(FLOOR2 + 15), toLocalZ(D - 1)]),
    size: Object.freeze([0.56, 0.96]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.44,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(70), toLocalY(FLOOR2 + 15), toLocalZ(D - 1)]),
    size: Object.freeze([0.56, 0.96]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.windowWarm,
    opacity: 0.44,
  }),
]);

// Twin mill banners (`pin: 'top'`) suspended strictly below wall-anchored iron rods
const clothParts = Object.freeze([
  Object.freeze({
    position: Object.freeze([toLocalX(26), toLocalY(GRADE + 20.5), toLocalZ(D + 2)]),
    size: Object.freeze([0.54, 1.44]),
    rotation: Object.freeze([0, 0, 0]),
    pin: 'top',
    tint: PAL.bannerBlue,
    amplitude: 0.08,
    phase: 0.3,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(68), toLocalY(GRADE + 20.5), toLocalZ(D + 2)]),
    size: Object.freeze([0.54, 1.44]),
    rotation: Object.freeze([0, 0, 0]),
    pin: 'top',
    tint: PAL.bannerOchre,
    amplitude: 0.08,
    phase: 1.5,
  }),
]);

export function build(id = entryId, ctx = {}) {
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
    waterLayout,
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
  handle.waterLayout = waterLayout;
  return handle;
}
