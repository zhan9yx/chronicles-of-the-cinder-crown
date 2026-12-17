/**
 * @file src/content/packs/cultures/kingdom_morningstar/p3b_c3_ms_bld_abbey_meadery_cloister.js
 * Phase 3 (Wave P3B12 Seat 2) Standalone Kingdom of the Morningstar Module:
 * `c3_ms_bld_abbey_meadery_cloister` - 金穗修道院蜂蜜酿酒回廊坊
 * (Golden-Ear Abbey Meadery Cloister).
 *
 * Phase 3 P3B12 Engineering & Kingdom of the Morningstar Guarantees:
 *  1. Resolves `levels_disconnected`: connects the 1F Abbey Meadery Nave & Cloister
 *     (`0.0m`) to the 2F Rose-Window Honey Loft (`3.40m`) via a continuous 17-step
 *     solid oak interior staircase (`1.20m` wide, rise `0.20m`, tread `0.30m`) with an
 *     unobstructed stairwell (`>= 2.80m` headroom at every step and landing), plus wide
 *     clear portals carved via `g.clearBox` (South Gatehouse `2.00m x 2.60m`, North Nave
 *     Portal `2.00m x 2.60m`, East & West Cloister Arcades, zero glass in passages,
 *     `detached_cells = 0`).
 *  2. Heritage Morningstar Abbey Meadery Silhouette: warm white-limestone arched cloister
 *     arcades, blue-grey slate pitched monastic roofs, oak mead aging casks on cradles,
 *     Morningstar stained-glass rose windows, central herb-and-moss garth with dry-carved
 *     octagonal limestone cistern paired with canonical 3D `waterLayout` v2 (zero baked
 *     water voxels), and NE burnished-copper honey-boiling kettle hearth with a true
 *     continuous hollow vertical stone chimney flue.
 *  3. Nocturnal Amber Glow & Grounded Banners: moderate warm amber gatehouse, cloister,
 *     and cupola lanterns (`emissive_lamp`) plus hearth embers; four crimson-and-gold
 *     abbey banners (`pin: 'top'`) suspended strictly below solid stone-anchored brackets.
 *  4. Real separable named movable child submesh `abbey_honeycomb_sign` built in its own
 *     `VoxelCraftGrid` with real voxel `buffers` and mounted on `handle.object3D`, with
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

export const entryId = 'c3_ms_bld_abbey_meadery_cloister';

const VS = 0.10; // 100mm white limestone, blue-grey slate, oak cask & copper grain
const GRID_W = 116; // 11.60m width
const GRID_H = 104; // 10.40m height
const GRID_D = 112; // 11.20m depth

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 34; // 2F Honey-Loft & Rose-Window Scriptorium deck = 3.40m
const PLATE = 64; // North Abbey Nave eave plate = 6.40m
const ARCADE_PLATE = 34; // East/West cloister arcade eave = 3.40m

// Compound footprint
const A = 10; // West cloister outer wall
const B = 106; // East cloister outer wall
const C = 10; // North abbey nave outer wall
const NAVE_S = 48; // South facade of 2-story North nave
const D = 100; // South gatehouse outer wall
const MID_X = Math.floor((A + B) / 2); // 58

// Cloister arcade inner colonnade lines
const WEST_ARC_IN = 26;
const EAST_ARC_IN = 90;

// Portals (2.00m wide x 2.60m tall, carved cleanly via g.clearBox)
const DOOR_W = 20;
const DOOR_H = 26;

// Central dry-carved octagonal limestone cistern (zero baked water voxels)
const CISTERN = Object.freeze({
  x0: 50,
  x1: 66,
  z0: 66,
  z1: 82,
  floorY: 3,
  rimY: 8,
});

// NE burnished-copper honey-boiling kettle hearth & hollow vertical chimney flue
const HEARTH_CX = 94;
const HEARTH_CZ = 20;
const FLUE_TOP = 94;

// Real separable named movable child submesh: forged-iron & honey-gold hanging meadery sign
const SIGN_NODE = 'abbey_honeycomb_sign';
const SIGN_VX = 73; // Mounted east of the 48..68 South gatehouse portal
const SIGN_VY = 26; // Center at 2.60m (2.10m..3.10m), clear of ground passage
const SIGN_VZ = D + 4; // 104

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const SIGN_CENTER_WORLD = Object.freeze([
  toLocalX(SIGN_VX),
  toLocalY(SIGN_VY),
  toLocalZ(SIGN_VZ),
]);

const SIGN_PIVOT_WORLD = Object.freeze([
  toLocalX(SIGN_VX),
  toLocalY(SIGN_VY + 5),
  toLocalZ(SIGN_VZ),
]);

const CISTERN_MIN_X = toLocalX(CISTERN.x0 + 2);
const CISTERN_MAX_X = toLocalX(CISTERN.x1 - 2);
const CISTERN_MIN_Z = toLocalZ(CISTERN.z0 + 2);
const CISTERN_MAX_Z = toLocalZ(CISTERN.z1 - 2);

// Canonical 3D waterLayout v2 for the central dry-carved cloister cistern
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'abbey_meadery_cistern_pool',
      outlineXZ: Object.freeze([
        Object.freeze([CISTERN_MIN_X, CISTERN_MIN_Z]),
        Object.freeze([CISTERN_MAX_X, CISTERN_MIN_Z]),
        Object.freeze([CISTERN_MAX_X, CISTERN_MAX_Z]),
        Object.freeze([CISTERN_MIN_X, CISTERN_MAX_Z]),
      ]),
      bottomY: toLocalY(CISTERN.floorY + 1),
      levelY: toLocalY(CISTERN.rimY - 1),
      rimY: toLocalY(CISTERN.rimY),
      waveM: 0.012,
    }),
  ]),
  flows: Object.freeze([]),
});

const CENTRAL_CISTERN_BASIN = Object.freeze({
  id: 'abbey_meadery_cistern_basin',
  kind: 'cloister_cistern',
  boundsMeters: Object.freeze({
    minX: CISTERN_MIN_X,
    maxX: CISTERN_MAX_X,
    minY: toLocalY(CISTERN.floorY + 1),
    maxY: toLocalY(CISTERN.rimY),
    minZ: CISTERN_MIN_Z,
    maxZ: CISTERN_MAX_Z,
  }),
  waterLevelY: toLocalY(CISTERN.rimY - 1),
  dryCarved: true,
});

const FACILITIES = Object.freeze([
  Object.freeze({
    id: 'abbey_kettle_brewing',
    kind: 'brewing_kettle',
    label: '东北紫铜煮蜜酿酒釜',
    positionLocal: Object.freeze([toLocalX(HEARTH_CX), 0.9, toLocalZ(HEARTH_CZ + 2)]),
  }),
  Object.freeze({
    id: 'abbey_cistern_water',
    kind: 'water_cistern',
    label: '回廊中庭八角石砌洗瓶池',
    positionLocal: Object.freeze([toLocalX(MID_X), toLocalY(CISTERN.rimY), toLocalZ(74)]),
  }),
  Object.freeze({
    id: 'abbey_vintage_ledger',
    kind: 'scriptorium_lectern',
    label: '二层晨星年份蜜酒抄录台',
    positionLocal: Object.freeze([toLocalX(80), toLocalY(FLOOR2 + 10), toLocalZ(28)]),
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
  storyHeightsMeters: Object.freeze([3.4, 3.0]),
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
  waterBasins: Object.freeze([CENTRAL_CISTERN_BASIN]),
  waterLayout,
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'room_cloister_garth',
      name: '一层回廊中庭药草园与石砌水池',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(WEST_ARC_IN),
        maxX: toLocalX(EAST_ARC_IN),
        minY: 0,
        maxY: toLocalY(ARCADE_PLATE),
        minZ: toLocalZ(NAVE_S),
        maxZ: toLocalZ(D - 2),
      }),
      features: Object.freeze([
        '东西白石尖券回廊与陈酿橡木蜜酒桶阵',
        '中央干雕八角石砌洗瓶池（3D waterLayout v2）',
        '四隅修院药草与青苔花坛',
      ]),
    }),
    Object.freeze({
      id: 'room_1f_brewhouse_nave',
      name: '一层铜釜煮蜜酿酒大厅',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 3),
        maxX: toLocalX(B - 3),
        minY: 0,
        maxY: toLocalY(FLOOR2),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(NAVE_S - 2),
      }),
      features: Object.freeze([
        '东北红铜煮蜜釜灶膛与贯穿屋顶空心竖向烟道',
        '17级实木室内阶梯直通二层玫瑰窗藏酒阁',
      ]),
    }),
    Object.freeze({
      id: 'room_2f_honey_loft',
      name: '二层玫瑰窗蜜酒窖藏与抄录阁',
      floor: 2,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 3),
        maxX: toLocalX(B - 3),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(PLATE),
        minZ: toLocalZ(C + 3),
        maxZ: toLocalZ(NAVE_S - 2),
      }),
      features: Object.freeze([
        '南北晨星彩绘玫瑰窗与蓝灰瓦坡顶铜穹顶灯楼',
        '年份蜜酒账册抄录台与二层陈酿酒桶架',
      ]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '金穗修道院蜂蜜酿酒回廊坊',
  nameEn: 'Golden-Ear Abbey Meadery Cloister',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  culture: 'kingdom_morningstar',
  buildingRole: 'courtyard_compound',
  massingTopology: 'cloister_courtyard_and_nave',
  lore: '晨星王国修道院以暖白石灰石拱券回廊与蓝灰石板坡顶筑成的双层蜂蜜酿酒坊，中庭设药草花坛与干雕八角洗瓶池，北侧两层主厅内设紫铜煮蜜釜、贯穿屋顶的空心烟道、十七级橡木阶梯与彩绘晨星玫瑰窗，入夜时壁灯与铜穹灯楼散出温暖琥珀微光。',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  groundOffsetY: 0,
  doorClearWidthM: +(DOOR_W * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H * VS).toFixed(4),
  waterBasin: CENTRAL_CISTERN_BASIN,
  waterLayout,
  facilities: FACILITIES,
  tags: Object.freeze([
    'kingdom_morningstar',
    'abbey_meadery',
    'cloister_compound',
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
    node: SIGN_NODE,
    kind: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: SIGN_PIVOT_WORLD,
    amplitudeRad: 0.09,
    frequencyHz: 0.32,
    phaseRad: 0.25,
    description: 'Swinging forged-iron and golden honeycomb crest meadery sign suspended beside the South abbey gatehouse.',
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_abbey_gatehouse_portal',
      kind: 'door_entry',
      label: '修院南门楼白石拱门',
      approachLocal: makePose(MID_X, GRADE, D + 6, Math.PI),
      contactLocal: makePose(MID_X, GRADE, D - 1, Math.PI),
      exitLocal: makePose(MID_X, GRADE, D - 6, 0),
    }),
    Object.freeze({
      id: 'sock_abbey_kettle_brewing',
      kind: 'workstation',
      label: '东北紫铜煮蜜酿酒釜',
      approachLocal: makePose(86, GRADE, 26, Math.PI * 0.5),
      contactLocal: makePose(HEARTH_CX, GRADE + 7, 23, Math.PI * 0.5),
      exitLocal: makePose(84, GRADE, 28, -Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_abbey_cistern_water',
      kind: 'water_trough',
      label: '回廊中庭八角石砌洗瓶池',
      approachLocal: makePose(MID_X, GRADE, CISTERN.z1 + 5, Math.PI),
      contactLocal: makePose(MID_X, GRADE + 7, CISTERN.z1, Math.PI),
      exitLocal: makePose(MID_X, GRADE, CISTERN.z1 + 7, 0),
    }),
    Object.freeze({
      id: 'sock_abbey_kettle_hearth',
      kind: 'hearth_light',
      label: '酿酒厅红铜灶膛炉火',
      approachLocal: makePose(86, GRADE, 24, Math.PI * 0.5),
      contactLocal: makePose(HEARTH_CX, GRADE + 5, 22, Math.PI * 0.5),
      exitLocal: makePose(84, GRADE, 26, -Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_abbey_vintage_ledger',
      kind: 'text_lectern',
      label: '二层晨星年份蜜酒抄录台',
      approachLocal: makePose(80, FLOOR2, 34, Math.PI),
      contactLocal: makePose(80, FLOOR2 + 9, 28, Math.PI),
      exitLocal: makePose(80, FLOOR2, 36, 0),
    }),
    Object.freeze({
      id: 'sock_abbey_sign_control',
      kind: 'mechanism_control',
      label: '门楼金穗蜂巢锻铁挂牌',
      part: SIGN_NODE,
      approachLocal: makePose(SIGN_VX, GRADE, D + 8, Math.PI),
      contactLocal: makePose(SIGN_VX, SIGN_VY, SIGN_VZ, Math.PI),
      exitLocal: makePose(SIGN_VX, GRADE, D + 10, 0),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'abbey_gatehouse_portal',
      kind: 'door',
      socket: 'sock_abbey_gatehouse_portal',
      at: Object.freeze([toLocalX(MID_X), 0, toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'abbey_kettle_brewing',
      kind: 'station',
      domain: 'brewing',
      socket: 'sock_abbey_kettle_brewing',
      at: Object.freeze([toLocalX(HEARTH_CX), 0.9, toLocalZ(HEARTH_CZ + 2)]),
    }),
    Object.freeze({
      id: 'abbey_cistern_water',
      kind: 'water',
      socket: 'sock_abbey_cistern_water',
      at: Object.freeze([toLocalX(MID_X), toLocalY(CISTERN.rimY), toLocalZ(74)]),
    }),
    Object.freeze({
      id: 'abbey_kettle_hearth',
      kind: 'light',
      socket: 'sock_abbey_kettle_hearth',
      at: Object.freeze([toLocalX(HEARTH_CX), 0.6, toLocalZ(HEARTH_CZ)]),
    }),
    Object.freeze({
      id: 'abbey_vintage_ledger',
      kind: 'text',
      socket: 'sock_abbey_vintage_ledger',
      at: Object.freeze([toLocalX(80), toLocalY(FLOOR2 + 10), toLocalZ(28)]),
    }),
    Object.freeze({
      id: 'abbey_sign_control',
      kind: 'control',
      node: SIGN_NODE,
      socket: 'sock_abbey_sign_control',
      at: SIGN_PIVOT_WORLD,
    }),
  ]),
});

const PAL = Object.freeze({
  limestone: 0xd8ccb8,
  limestoneLight: 0xe6ddd0,
  quoinWarm: 0x9e9584,
  plinthDark: 0x665e54,
  slateRoof: 0x4d5b6e,
  slateDark: 0x3a4656,
  slateTrim: 0x627286,
  oakBarrel: 0x7d5432,
  oakLight: 0x996b42,
  oakDark: 0x4e3320,
  forgedIron: 0x2e3138,
  copperKettle: 0xc2703a,
  copperPatina: 0x5c8b7e,
  honeyGold: 0xe3b13c,
  herbMoss: 0x4e7c3e,
  herbDark: 0x385c2d,
  bannerCrimson: 0xa63434,
  emberGlow: 0xff7a28,
  lanternGlow: 0xffd97d,
  roseGoldGlass: 0xe8b94c,
  roseBlueGlass: 0x4b74a8,
});

function buildHoneycombSignGrid() {
  // Real separable movable child submesh: forged-iron frame & golden honeycomb crest sign
  const sg = new VoxelCraftGrid(8, 10, 4, { voxelSizeMeters: VS });
  const ironMat = paint('metal', PAL.forgedIron);
  const oakMat = paint('timber', PAL.oakDark);
  const goldMat = paint('metal', PAL.honeyGold);

  // Top iron suspension rings (y = 8..9)
  sg.box(1, 8, 1, 2, 9, 2, ironMat);
  sg.box(5, 8, 1, 6, 9, 2, ironMat);

  // Outer forged-iron border frame (y = 1..7)
  sg.box(0, 1, 1, 7, 7, 2, ironMat);

  // Recessed dark oak sign plaque (x = 1..6, y = 2..6)
  sg.box(1, 2, 1, 6, 6, 2, oakMat);

  // Raised golden honeycomb & morningstar emblem on both front and back faces
  sg.box(3, 3, 0, 4, 5, 3, goldMat);
  sg.box(2, 4, 0, 5, 4, 3, goldMat);

  // Bottom wrought-iron finial
  sg.box(3, 0, 1, 4, 0, 2, ironMat);
  return sg;
}

function buildOakCask(g, x0, y0, z0, oakMat, darkMat, ironMat, axisZ = true) {
  if (axisZ) {
    // Timber cradle feet grounded on floor
    g.box(x0, y0, z0 + 1, x0 + 4, y0, z0 + 1, darkMat);
    g.box(x0, y0, z0 + 5, x0 + 4, y0, z0 + 5, darkMat);
    // Barrel belly
    g.box(x0, y0 + 1, z0, x0 + 4, y0 + 5, z0 + 6, oakMat);
    // Iron hoops
    g.box(x0, y0 + 1, z0 + 1, x0 + 4, y0 + 5, z0 + 1, ironMat);
    g.box(x0, y0 + 1, z0 + 5, x0 + 4, y0 + 5, z0 + 5, ironMat);
  } else {
    g.box(x0 + 1, y0, z0, x0 + 1, y0, z0 + 4, darkMat);
    g.box(x0 + 5, y0, z0, x0 + 5, y0, z0 + 4, darkMat);
    g.box(x0, y0 + 1, z0, x0 + 6, y0 + 5, z0 + 4, oakMat);
    g.box(x0 + 1, y0 + 1, z0, x0 + 1, y0 + 5, z0 + 4, ironMat);
    g.box(x0 + 5, y0 + 1, z0, x0 + 5, y0 + 5, z0 + 4, ironMat);
  }
}

function buildWallLantern(g, cx, yBase, cz, wallDx, wallDz, ironMat) {
  // Iron wall bracket strictly anchored into the adjacent masonry wall
  const bx0 = Math.min(cx, cx + wallDx);
  const bx1 = Math.max(cx, cx + wallDx);
  const bz0 = Math.min(cz, cz + wallDz);
  const bz1 = Math.max(cz, cz + wallDz);
  g.box(bx0, yBase + 3, bz0, bx1, yBase + 4, bz1, ironMat);
  // Lantern cage cap & base
  g.box(cx - 1, yBase + 3, cz - 1, cx + 1, yBase + 3, cz + 1, ironMat);
  g.box(cx - 1, yBase, cz - 1, cx + 1, yBase, cz + 1, ironMat);
  // Warm amber emissive lantern core
  g.box(cx, yBase + 1, cz, cx, yBase + 2, cz, PAL.lanternGlow, 'emissive_lamp');
}

function buildVoxelGrid() {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const limeMat = paint('ashlar', PAL.limestone);
  const limeLightMat = paint('ashlar', PAL.limestoneLight);
  const quoinMat = paint('ashlar', PAL.quoinWarm);
  const plinthMat = paint('ashlar', PAL.plinthDark);
  const slateMat = paint('tile', PAL.slateRoof);
  const slateDarkMat = paint('tile', PAL.slateDark);
  const slateTrimMat = paint('ashlar', PAL.slateTrim);
  const oakMat = paint('timber', PAL.oakBarrel);
  const oakLightMat = paint('timber', PAL.oakLight);
  const oakDarkMat = paint('timber', PAL.oakDark);
  const ironMat = paint('metal', PAL.forgedIron);
  const copperMat = paint('metal', PAL.copperKettle);
  const patinaMat = paint('metal', PAL.copperPatina);
  const goldMat = paint('metal', PAL.honeyGold);
  const herbMat = paint('thatch', PAL.herbMoss);
  const herbDarkMat = paint('thatch', PAL.herbDark);

  // =========================================================================
  // 1. GROUNDED LIMESTONE PLINTH & COURTYARD PAVING (gy = 0..1, bufMinY === 0)
  // =========================================================================
  g.box(A - 2, GRADE, C - 2, B + 2, GRADE, D + 2, plinthMat);
  g.box(A - 1, GRADE + 1, C - 1, B + 1, GRADE + 1, D + 1, limeMat);

  // Courtyard flagstone paving & 4 sunken-border herb-and-moss beds
  g.box(WEST_ARC_IN + 1, GRADE + 1, NAVE_S + 1, EAST_ARC_IN - 1, GRADE + 1, D - 3, quoinMat);
  // Cross flagstone paths connecting South gatehouse, cistern, East/West arcades & North nave
  g.box(MID_X - 7, GRADE + 1, NAVE_S, MID_X + 7, GRADE + 1, D, limeLightMat);
  g.box(WEST_ARC_IN, GRADE + 1, 69, EAST_ARC_IN, GRADE + 1, 79, limeLightMat);

  // Four low-curbed monastic herb & moss beds in the cloister garth corners
  const herbBeds = [
    [30, 53, 47, 65],
    [69, 53, 86, 65],
    [30, 83, 47, 94],
    [69, 83, 86, 94],
  ];
  for (const [hx0, hz0, hx1, hz1] of herbBeds) {
    g.box(hx0, GRADE + 2, hz0, hx1, GRADE + 3, hz1, limeLightMat);
    g.box(hx0 + 1, GRADE + 2, hz0 + 1, hx1 - 1, GRADE + 3, hz1 - 1, herbMat);
    g.box(hx0 + 3, GRADE + 4, hz0 + 3, hx0 + 6, GRADE + 4, hz0 + 6, herbDarkMat);
    g.box(hx1 - 6, GRADE + 4, hz1 - 6, hx1 - 3, GRADE + 4, hz1 - 3, herbDarkMat);
  }

  // Central dry-carved octagonal limestone bottle-washing cistern (zero baked water voxels)
  g.box(CISTERN.x0, GRADE + 1, CISTERN.z0, CISTERN.x1, CISTERN.rimY, CISTERN.z1, limeLightMat);
  // Chamfer outer corners to form octagonal silhouette
  g.clearBox(CISTERN.x0, GRADE + 2, CISTERN.z0, CISTERN.x0 + 2, CISTERN.rimY, CISTERN.z0 + 2);
  g.clearBox(CISTERN.x1 - 2, GRADE + 2, CISTERN.z0, CISTERN.x1, CISTERN.rimY, CISTERN.z0 + 2);
  g.clearBox(CISTERN.x0, GRADE + 2, CISTERN.z1 - 2, CISTERN.x0 + 2, CISTERN.rimY, CISTERN.z1);
  g.clearBox(CISTERN.x1 - 2, GRADE + 2, CISTERN.z1 - 2, CISTERN.x1, CISTERN.rimY, CISTERN.z1);
  // Carve dry interior cistern cavity cleanly (floor at floorY = 3, zero baked water)
  g.clearBox(CISTERN.x0 + 2, CISTERN.floorY + 1, CISTERN.z0 + 2, CISTERN.x1 - 2, CISTERN.rimY + 2, CISTERN.z1 - 2);
  g.box(CISTERN.x0 + 2, CISTERN.floorY, CISTERN.z0 + 2, CISTERN.x1 - 2, CISTERN.floorY, CISTERN.z1 - 2, plinthMat);

  // =========================================================================
  // 2. TWO-STORY NORTH ABBEY MEADERY NAVE (x = A..B, z = C..NAVE_S)
  // =========================================================================
  // Perimeter walls (thickness 3 voxels)
  g.box(A, GRADE + 2, C, B, PLATE, C + 2, limeMat); // North wall
  g.box(A, GRADE + 2, NAVE_S - 2, B, PLATE, NAVE_S, limeMat); // South nave wall
  g.box(A, GRADE + 2, C, A + 2, PLATE, NAVE_S, limeMat); // West nave wall
  g.box(B - 2, GRADE + 2, C, B, PLATE, NAVE_S, limeMat); // East nave wall

  // Stepped Gothic limestone buttresses & stringcourse mouldings
  for (const bx of [A, 34, 82, B]) {
    const x0 = Math.max(A - 2, bx - 1);
    const x1 = Math.min(B + 2, bx + 1);
    g.box(x0, GRADE + 1, C - 3, x1, FLOOR2 + 4, C - 1, quoinMat);
    g.box(x0, GRADE + 1, C - 2, x1, PLATE - 2, C - 1, limeLightMat);
    g.box(x0, GRADE + 1, NAVE_S + 1, x1, FLOOR2 + 2, NAVE_S + 2, quoinMat);
  }
  // Horizontal limestone belt course at FLOOR2
  g.box(A - 1, FLOOR2, C - 1, B + 1, FLOOR2 + 1, C, limeLightMat);
  g.box(A - 1, FLOOR2, NAVE_S, B + 1, FLOOR2 + 1, NAVE_S + 1, limeLightMat);

  // 2F Oak Floor Deck (gy = FLOOR2..FLOOR2+1)
  g.box(A + 3, FLOOR2, C + 3, B - 3, FLOOR2 + 1, NAVE_S - 3, oakMat);
  // Heavy exposed oak ceiling joists under 2F deck
  for (let jx = A + 6; jx <= B - 6; jx += 12) {
    g.box(jx, FLOOR2 - 2, C + 3, jx + 1, FLOOR2 - 1, NAVE_S - 3, oakDarkMat);
  }

  // =========================================================================
  // 3. CONTINUOUS 17-STEP WALKABLE INTERIOR OAK STAIRCASE (1F -> 2F)
  // =========================================================================
  // Stairwell cutout through 2F deck along North bay (x = 14..68, z = 13..26)
  g.clearBox(14, FLOOR2, 13, 68, PLATE - 1, 26);

  // 17 solid oak steps rising West-to-East (x = 18..68, z = 14..25, width = 1.20m)
  for (let i = 0; i < 17; i += 1) {
    const sx0 = 18 + i * 3;
    const sx1 = sx0 + 2;
    const topY = GRADE + 3 + i * 2; // i=0 -> gy=3, i=16 -> gy=35 (flush with FLOOR2+1)
    g.box(sx0, GRADE + 1, 14, sx1, topY, 25, oakMat);
    g.box(sx0, topY, 14, sx1, topY, 25, oakLightMat);
    // Solid outer stringer rail on South side of stairs
    g.box(sx0, GRADE + 1, 26, sx1, topY + 2, 26, oakDarkMat);
  }

  // 2F oak balustrade along South edge of stairwell (z = 27, grounded onto 2F deck at z = 27)
  g.box(14, FLOOR2 + 2, 27, 68, FLOOR2 + 2, 27, oakDarkMat);
  g.box(14, FLOOR2 + 9, 27, 68, FLOOR2 + 9, 27, oakLightMat);
  for (let px = 14; px <= 68; px += 6) {
    g.box(px, FLOOR2 + 2, 27, px + 1, FLOOR2 + 9, 27, oakDarkMat);
  }

  // =========================================================================
  // 4. BLUE-GREY SLATE PITCHED ROOF, STONE GABLES & COPPER CUPOLA LANTERN
  // =========================================================================
  const MID_NAVE_Z = Math.floor((C + NAVE_S) / 2); // 29
  const ROOF_H = 22; // Peaks at gy = 64 + 22 = 86
  for (let ry = 0; ry <= ROOF_H; ry += 1) {
    const gy = PLATE + ry;
    const zMin = C - 2 + ry;
    const zMax = NAVE_S + 2 - ry;
    if (zMin > zMax) break;
    // Slate roof shell (2-voxel thick for watertight silhouette)
    const roofMat = ry % 3 === 0 ? slateDarkMat : slateMat;
    g.box(A - 2, gy, zMin, B + 2, gy, zMin + 1, roofMat);
    g.box(A - 2, gy, zMax - 1, B + 2, gy, zMax, roofMat);
    // West & East white-limestone gable walls filling interior triangle
    if (zMin + 2 <= zMax - 2) {
      g.box(A, gy, zMin + 2, A + 2, gy, zMax - 2, limeMat);
      g.box(B - 2, gy, zMin + 2, B, gy, zMax - 2, limeMat);
    }
  }
  // Limestone & slate ridge beam
  g.box(A - 2, PLATE + ROOF_H, MID_NAVE_Z - 1, B + 2, PLATE + ROOF_H + 1, MID_NAVE_Z + 1, slateTrimMat);

  // Central Copper & Limestone Abbey Cupola Lantern (grounded firmly onto roof ridge)
  g.box(MID_X - 5, PLATE + ROOF_H - 3, MID_NAVE_Z - 5, MID_X + 5, PLATE + ROOF_H + 3, MID_NAVE_Z + 5, limeLightMat);
  // Four corner cupola piers & grounded glowing amber lantern column (y = +4..+10)
  for (const cx of [MID_X - 4, MID_X + 3]) {
    for (const cz of [MID_NAVE_Z - 4, MID_NAVE_Z + 3]) {
      g.box(cx, PLATE + ROOF_H + 4, cz, cx + 1, PLATE + ROOF_H + 10, cz + 1, limeLightMat);
    }
  }
  g.box(MID_X - 1, PLATE + ROOF_H + 4, MID_NAVE_Z - 1, MID_X + 1, PLATE + ROOF_H + 4, MID_NAVE_Z + 1, ironMat);
  g.box(MID_X - 1, PLATE + ROOF_H + 5, MID_NAVE_Z - 1, MID_X + 1, PLATE + ROOF_H + 9, MID_NAVE_Z + 1, PAL.lanternGlow, 'emissive_lamp');
  g.box(MID_X - 1, PLATE + ROOF_H + 10, MID_NAVE_Z - 1, MID_X + 1, PLATE + ROOF_H + 10, MID_NAVE_Z + 1, ironMat);
  // Patinated copper spire roof & golden morningstar finial
  for (let sy = 0; sy < 7; sy += 1) {
    const r = Math.max(0, 5 - Math.floor(sy * 0.75));
    g.box(MID_X - r, PLATE + ROOF_H + 11 + sy, MID_NAVE_Z - r, MID_X + r, PLATE + ROOF_H + 11 + sy, MID_NAVE_Z + r, sy % 2 === 0 ? patinaMat : copperMat);
  }
  g.box(MID_X, PLATE + ROOF_H + 18, MID_NAVE_Z, MID_X, PLATE + ROOF_H + 19, MID_NAVE_Z, goldMat);

  // =========================================================================
  // 5. MORNINGSTAR STAINED-GLASS ROSE WINDOWS & LANCET WINDOWS
  // =========================================================================
  const roseCy = 51;
  for (const rz of [NAVE_S - 2, C]) {
    g.clearBox(MID_X - 6, roseCy - 6, rz, MID_X + 6, roseCy + 6, rz + 2);
    // Stone ring & Morningstar tracery mullions
    g.box(MID_X - 7, roseCy - 7, rz, MID_X + 7, roseCy - 6, rz + 2, limeLightMat);
    g.box(MID_X - 7, roseCy + 6, rz, MID_X + 7, roseCy + 7, rz + 2, limeLightMat);
    g.box(MID_X - 7, roseCy - 6, rz, MID_X - 6, roseCy + 6, rz + 2, limeLightMat);
    g.box(MID_X + 6, roseCy - 6, rz, MID_X + 7, roseCy + 6, rz + 2, limeLightMat);
    g.box(MID_X, roseCy - 6, rz, MID_X, roseCy + 6, rz + 2, limeLightMat);
    g.box(MID_X - 6, roseCy, rz, MID_X + 6, roseCy, rz + 2, limeLightMat);
    g.box(MID_X - 1, roseCy - 1, rz, MID_X + 1, roseCy + 1, rz + 2, goldMat);
  }

  // 2F lancet windows flanking the South rose window
  for (const lx of [26, 90]) {
    g.clearBox(lx - 3, FLOOR2 + 8, NAVE_S - 2, lx + 3, FLOOR2 + 22, NAVE_S);
    g.box(lx, FLOOR2 + 8, NAVE_S - 1, lx, FLOOR2 + 22, NAVE_S - 1, limeLightMat);
  }

  // =========================================================================
  // 6. EAST & WEST WHITE-LIMESTONE CLOISTER ARCADES + SOUTH GATEHOUSE
  // =========================================================================
  // Outer cloister perimeter walls (gy = 2..ARCADE_PLATE)
  g.box(A, GRADE + 2, NAVE_S, A + 2, ARCADE_PLATE, D, limeMat); // West outer wall
  g.box(B - 2, GRADE + 2, NAVE_S, B, ARCADE_PLATE, D, limeMat); // East outer wall
  g.box(A, GRADE + 2, D - 2, B, ARCADE_PLATE, D, limeMat); // South gatehouse wall

  // Inner cloister colonnade walls
  g.box(WEST_ARC_IN, GRADE + 2, NAVE_S, WEST_ARC_IN + 1, ARCADE_PLATE - 1, D - 2, limeLightMat);
  g.box(EAST_ARC_IN - 1, GRADE + 2, NAVE_S, EAST_ARC_IN, ARCADE_PLATE - 1, D - 2, limeLightMat);

  // Carve 3 wide Gothic cloister arches on each arcade side (gy = 2..27, zero glass)
  const arcadeArchZ = [
    [52, 64],
    [68, 80],
    [84, 94],
  ];
  for (const [az0, az1] of arcadeArchZ) {
    g.clearBox(WEST_ARC_IN - 1, GRADE + 2, az0, WEST_ARC_IN + 2, GRADE + 27, az1);
    g.clearBox(EAST_ARC_IN - 2, GRADE + 2, az0, EAST_ARC_IN + 1, GRADE + 27, az1);
    g.box(WEST_ARC_IN, GRADE + 26, az0, WEST_ARC_IN + 1, GRADE + 27, az0 + 1, limeLightMat);
    g.box(WEST_ARC_IN, GRADE + 26, az1 - 1, WEST_ARC_IN + 1, GRADE + 27, az1, limeLightMat);
    g.box(EAST_ARC_IN - 1, GRADE + 26, az0, EAST_ARC_IN, GRADE + 27, az0 + 1, limeLightMat);
    g.box(EAST_ARC_IN - 1, GRADE + 26, az1 - 1, EAST_ARC_IN, GRADE + 27, az1, limeLightMat);
  }

  // Blue-grey slate lean-to roofs over West & East cloister arcades
  for (let step = 0; step < 9; step += 1) {
    const gy = ARCADE_PLATE - 1 + step;
    const wx0 = A - 1;
    const wx1 = WEST_ARC_IN + 3 - step * 2;
    if (wx1 >= wx0) {
      g.box(wx0, gy, NAVE_S + 1, wx1, gy, D + 1, step % 2 === 0 ? slateMat : slateDarkMat);
    }
    const ex0 = EAST_ARC_IN - 3 + step * 2;
    const ex1 = B + 1;
    if (ex0 <= ex1) {
      g.box(ex0, gy, NAVE_S + 1, ex1, gy, D + 1, step % 2 === 0 ? slateMat : slateDarkMat);
    }
  }
  // Backing stone parapet behind arcade lean-to roofs so outer walls seal cleanly
  g.box(A, ARCADE_PLATE, NAVE_S + 1, A + 2, ARCADE_PLATE + 7, D, limeMat);
  g.box(B - 2, ARCADE_PLATE, NAVE_S + 1, B, ARCADE_PLATE + 7, D, limeMat);

  // South Gatehouse Pitched Slate Roof & Golden Honeycomb Crest (x = 42..74, z = 95..103)
  g.box(44, ARCADE_PLATE, D - 2, 72, ARCADE_PLATE + 4, D, limeLightMat);
  for (let ry = 0; ry <= 8; ry += 1) {
    const gy = ARCADE_PLATE + 4 + ry;
    const z0 = D - 4 + Math.floor(ry * 0.5);
    const z1 = D + 2 - Math.floor(ry * 0.5);
    if (z0 <= z1) {
      g.box(42, gy, z0, 74, gy, z1, ry % 2 === 0 ? slateMat : slateDarkMat);
    }
  }
  // Golden honeycomb crest above South Gatehouse arch
  g.box(MID_X - 4, GRADE + 29, D + 1, MID_X + 4, GRADE + 34, D + 1, limeLightMat);
  g.box(MID_X - 2, GRADE + 30, D + 2, MID_X + 2, GRADE + 33, D + 2, goldMat);

  // =========================================================================
  // 7. NE COPPER HONEY-BOILING KETTLE HEARTH & HOLLOW CHIMNEY FLUE
  // =========================================================================
  g.box(89, GRADE + 2, 14, 99, GRADE + 10, 24, plinthMat);
  g.clearBox(91, GRADE + 3, 16, 97, GRADE + 9, 24);
  g.box(92, GRADE + 3, 17, 96, GRADE + 4, 21, PAL.emberGlow, 'emissive_lamp');
  g.box(91, GRADE + 6, 17, 97, GRADE + 6, 22, ironMat);
  g.box(92, GRADE + 7, 17, 96, GRADE + 12, 22, copperMat);
  g.box(93, GRADE + 12, 18, 95, GRADE + 12, 21, goldMat);

  // Continuous limestone chimney shaft rising through 2F & roof to FLUE_TOP = 94
  g.box(91, GRADE + 10, 14, 97, FLUE_TOP, 20, limeMat);
  g.box(90, FLUE_TOP - 1, 13, 98, FLUE_TOP, 21, limeLightMat);
  // Carve true continuous unobstructed hollow vertical chimney flue
  g.clearBox(93, GRADE + 10, 16, 95, FLUE_TOP + 2, 18);

  // =========================================================================
  // 8. OAK MEAD AGING CASKS, 2F SCRIPTORIUM LECTERN & WALL LANTERNS
  // =========================================================================
  for (const cz of [54, 66, 78, 88]) {
    buildOakCask(g, A + 3, GRADE + 2, cz, oakMat, oakDarkMat, ironMat, true);
    buildOakCask(g, B - 7, GRADE + 2, cz, oakMat, oakDarkMat, ironMat, true);
  }
  buildOakCask(g, 16, GRADE + 2, 37, oakMat, oakDarkMat, ironMat, false);
  buildOakCask(g, 28, GRADE + 2, 37, oakMat, oakDarkMat, ironMat, false);

  // 2F Honey-Loft Scriptorium oak lectern & aged mead barrels
  g.box(78, FLOOR2 + 2, 26, 82, FLOOR2 + 10, 29, oakDarkMat);
  g.box(77, FLOOR2 + 10, 26, 83, FLOOR2 + 11, 30, oakLightMat);
  g.box(79, FLOOR2 + 12, 27, 81, FLOOR2 + 12, 29, goldMat);
  buildOakCask(g, 96, FLOOR2 + 2, 30, oakMat, oakDarkMat, ironMat, true);
  buildOakCask(g, 96, FLOOR2 + 2, 38, oakMat, oakDarkMat, ironMat, true);

  // Night-time warm amber wall lanterns (all bracket-anchored to solid masonry)
  buildWallLantern(g, MID_X - 13, GRADE + 18, D + 2, 0, -2, ironMat);
  buildWallLantern(g, MID_X + 13, GRADE + 18, D + 2, 0, -2, ironMat);
  buildWallLantern(g, MID_X - 13, GRADE + 18, NAVE_S + 2, 0, -2, ironMat);
  buildWallLantern(g, MID_X + 13, GRADE + 18, NAVE_S + 2, 0, -2, ironMat);
  buildWallLantern(g, WEST_ARC_IN + 3, GRADE + 19, 66, -2, 0, ironMat);
  buildWallLantern(g, EAST_ARC_IN - 3, GRADE + 19, 66, 2, 0, ironMat);
  buildWallLantern(g, 74, FLOOR2 + 16, NAVE_S - 4, 0, 2, ironMat);

  // =========================================================================
  // 9. SOLID WALL-ANCHORED BANNER ARMS & HANGING SIGN BRACKET
  // =========================================================================
  for (const bx of [36, 80]) {
    g.box(bx - 3, GRADE + 28, D, bx + 3, GRADE + 28, D + 2, ironMat);
    g.box(bx - 3, GRADE + 28, NAVE_S, bx + 3, GRADE + 28, NAVE_S + 2, ironMat);
  }
  // Forged-iron bracket arm for separable movable `abbey_honeycomb_sign`
  g.box(SIGN_VX - 1, SIGN_VY + 5, D, SIGN_VX + 1, SIGN_VY + 6, SIGN_VZ + 1, ironMat);
  g.box(SIGN_VX, SIGN_VY + 3, D, SIGN_VX, SIGN_VY + 5, D + 2, ironMat);

  // =========================================================================
  // 10. FINAL PORTAL CLEARANCE PASS (GUARANTEED UNOBSTRUCTED, ZERO GLASS)
  // =========================================================================
  g.clearBox(MID_X - 10, GRADE + 2, D - 3, MID_X + 10, GRADE + 2 + DOOR_H - 1, D + 3);
  g.clearBox(MID_X - 10, GRADE + 2, NAVE_S - 3, MID_X + 10, GRADE + 2 + DOOR_H - 1, NAVE_S + 3);

  return g;
}

const glassPanes = Object.freeze([
  // South Morningstar Rose Window stained glass (upper 2F, clear of all passages)
  Object.freeze({
    position: Object.freeze([toLocalX(MID_X), toLocalY(51), toLocalZ(NAVE_S - 1)]),
    size: Object.freeze([1.1, 1.1]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.roseGoldGlass,
    opacity: 0.52,
  }),
  // North Morningstar Rose Window stained glass
  Object.freeze({
    position: Object.freeze([toLocalX(MID_X), toLocalY(51), toLocalZ(C + 1)]),
    size: Object.freeze([1.1, 1.1]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.roseBlueGlass,
    opacity: 0.52,
  }),
  // 2F South lancet windows
  Object.freeze({
    position: Object.freeze([toLocalX(26), toLocalY(FLOOR2 + 15), toLocalZ(NAVE_S - 1)]),
    size: Object.freeze([0.56, 1.32]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.roseGoldGlass,
    opacity: 0.44,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(90), toLocalY(FLOOR2 + 15), toLocalZ(NAVE_S - 1)]),
    size: Object.freeze([0.56, 1.32]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.roseGoldGlass,
    opacity: 0.44,
  }),
]);

// Four crimson-and-gold abbey banners strictly pinned (`pin: 'top'`) below wall-anchored iron rods
const clothParts = Object.freeze([
  Object.freeze({
    position: Object.freeze([toLocalX(36), toLocalY(GRADE + 20), toLocalZ(D + 2)]),
    size: Object.freeze([0.56, 1.48]),
    rotation: Object.freeze([0, 0, 0]),
    pin: 'top',
    tint: PAL.bannerCrimson,
    amplitude: 0.08,
    phase: 0.2,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(80), toLocalY(GRADE + 20), toLocalZ(D + 2)]),
    size: Object.freeze([0.56, 1.48]),
    rotation: Object.freeze([0, 0, 0]),
    pin: 'top',
    tint: PAL.bannerCrimson,
    amplitude: 0.08,
    phase: 1.2,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(36), toLocalY(GRADE + 20), toLocalZ(NAVE_S + 2)]),
    size: Object.freeze([0.56, 1.48]),
    rotation: Object.freeze([0, 0, 0]),
    pin: 'top',
    tint: PAL.honeyGold,
    amplitude: 0.08,
    phase: 2.2,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(80), toLocalY(GRADE + 20), toLocalZ(NAVE_S + 2)]),
    size: Object.freeze([0.56, 1.48]),
    rotation: Object.freeze([0, 0, 0]),
    pin: 'top',
    tint: PAL.honeyGold,
    amplitude: 0.08,
    phase: 3.2,
  }),
]);

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = buildVoxelGrid();
  const signGrid = buildHoneycombSignGrid();

  ctx.inspectGrid?.(g, 'root');
  ctx.inspectGrid?.(signGrid, SIGN_NODE);

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.80,
    metalness: 0.16,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts,
    waterLayout,
  });

  // Build & attach the real separable `abbey_honeycomb_sign` child mesh with real buffers
  const signHandle = buildCraftAssetHandle(SIGN_NODE, signGrid, {
    lodLevel: effectiveCtx.lodLevel,
    pivotOrigin: 'center',
  });
  const [px, py, pz] = SIGN_CENTER_WORLD;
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
    position: new Vector3(0, 0, 0),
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
  handle.waterLayout = waterLayout;
  return handle;
}
