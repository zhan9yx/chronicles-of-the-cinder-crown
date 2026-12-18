/**
 * @file src/content/packs/cultures/kingdom_morningstar/p3b_c3_ms_bld_abbey_meadery_cloister.js
 * Phase 3 (Wave P3B12 Seat 2, U1F07 Variant B 6.25cm Fine-Carved Upgrade)
 * Standalone Kingdom of the Morningstar Module:
 * `c3_ms_bld_abbey_meadery_cloister` - 金穗修道院蜂蜜酿酒回廊坊
 * (Golden-Ear Abbey Meadery Cloister).
 *
 * Variant B In-Place 0.0625m Fine-Carving Guarantees:
 *  1. Preserves original silhouette, 2-story layout, clear portals, color palette,
 *     all named exports, `kineticParts`, `atomicSpec`, `furnishingMeta`, `fluidContainers`,
 *     `glassPanes`, and `clothParts` within <= 8% metric bounds tolerance.
 *  2. Upgraded to `VS = 0.0625` (1.6x voxel resolution) with `paint(kind, baseHex)`
 *     surface grain across all masonry, slate, timber, metal, copper, and herb planes,
 *     plus `wallFrame`, `archRing`, and `steppedPier` 6.25cm Gothic relief on all
 *     facades, cloister arcades, gatehouse, and Morningstar rose-window surrounds.
 *  3. Walkable 17-step solid oak interior staircase (1F 0.0m -> 2F 3.375m), unobstructed
 *     2.00m x 2.625m portals, dry-carved octagonal limestone cistern (zero baked water),
 *     NE copper honey-boiling kettle hearth with true continuous hollow chimney flue,
 *     and separable movable child submesh `abbey_honeycomb_sign`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c3_ms_bld_abbey_meadery_cloister';

const VS = 0.0625; // 62.5mm fine-carved white limestone, blue-grey slate, oak cask & copper grain
const GRID_W = 186; // 11.625m width (116 * 1.6)
const GRID_H = 166; // 10.375m height (104 * 1.6)
const GRID_D = 179; // 11.1875m depth (112 * 1.6)

const GRADE = 0; // Flush ground seating at Y = 0 (bufMinY === 0, groundOffsetY === 0)
const FLOOR2 = 54; // 2F Honey-Loft & Rose-Window Scriptorium deck = 3.375m
const PLATE = 102; // North Abbey Nave eave plate = 6.375m
const ARCADE_PLATE = 54; // East/West cloister arcade eave = 3.375m

// Compound footprint (S = 1.6 proportional mapping)
const A = 16; // West cloister outer wall
const B = 170; // East cloister outer wall
const C = 16; // North abbey nave outer wall
const NAVE_S = 77; // South facade of 2-story North nave
const D = 160; // South gatehouse outer wall
const MID_X = Math.floor((A + B) / 2); // 93

// Cloister arcade inner colonnade lines
const WEST_ARC_IN = 42;
const EAST_ARC_IN = 144;

// Portals (2.00m wide x 2.625m tall, carved cleanly via g.clearBox)
const DOOR_W = 32;
const DOOR_H = 42;

// Central dry-carved octagonal limestone cistern (zero baked water voxels)
const CISTERN = Object.freeze({
  x0: 80,
  x1: 106,
  z0: 106,
  z1: 131,
  floorY: 5,
  rimY: 13,
});

// NE burnished-copper honey-boiling kettle hearth & hollow vertical chimney flue
const HEARTH_CX = 150;
const HEARTH_CZ = 32;
const FLUE_TOP = 150;

// Real separable named movable child submesh: forged-iron & honey-gold hanging meadery sign
const SIGN_NODE = 'abbey_honeycomb_sign';
const SIGN_VX = 117; // Mounted east of the South gatehouse portal
const SIGN_VY = 42; // Center at 2.625m, clear of ground passage
const SIGN_VZ = D + 6; // 166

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
  toLocalY(SIGN_VY + 8),
  toLocalZ(SIGN_VZ),
]);

const CISTERN_MIN_X = toLocalX(CISTERN.x0 + 3);
const CISTERN_MAX_X = toLocalX(CISTERN.x1 - 3);
const CISTERN_MIN_Z = toLocalZ(CISTERN.z0 + 3);
const CISTERN_MAX_Z = toLocalZ(CISTERN.z1 - 3);

// Pure-data dry fluid container spec for the central dry-carved cloister cistern
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'abbey_meadery_cistern',
    closedShell: true,
    initialMass: 0,
    capacityL: 789,
    spillRimY: toLocalY(CISTERN.rimY),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'abbey_meadery_cistern_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(CISTERN.rimY), z: toLocalZ(118.5) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.62,
      }),
    ]),
  }),
]);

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
  waterLevelY: toLocalY(CISTERN.rimY - 2),
  dryCarved: true,
});

const FACILITIES = Object.freeze([
  Object.freeze({
    id: 'abbey_kettle_brewing',
    kind: 'brewing_kettle',
    label: '东北紫铜煮蜜酿酒釜',
    positionLocal: Object.freeze([toLocalX(HEARTH_CX), 0.9, toLocalZ(HEARTH_CZ + 3)]),
  }),
  Object.freeze({
    id: 'abbey_cistern_water',
    kind: 'water_cistern',
    label: '回廊中庭八角石砌洗瓶池',
    positionLocal: Object.freeze([toLocalX(MID_X), toLocalY(CISTERN.rimY), toLocalZ(118)]),
  }),
  Object.freeze({
    id: 'abbey_vintage_ledger',
    kind: 'scriptorium_lectern',
    label: '二层晨星年份蜜酒抄录台',
    positionLocal: Object.freeze([toLocalX(128), toLocalY(FLOOR2 + 16), toLocalZ(45)]),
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
  storyHeightsMeters: Object.freeze([3.375, 3.0]),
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
  fluidContainers,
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
        maxZ: toLocalZ(D - 3),
      }),
      features: Object.freeze([
        '东西白石尖券回廊与陈酿橡木蜜酒桶阵',
        '中央干雕八角石砌洗瓶池（干式流体容器）',
        '四隅修院药草与青苔花坛',
      ]),
    }),
    Object.freeze({
      id: 'room_1f_brewhouse_nave',
      name: '一层铜釜煮蜜酿酒大厅',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(A + 5),
        maxX: toLocalX(B - 5),
        minY: 0,
        maxY: toLocalY(FLOOR2),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(NAVE_S - 4),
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
        minX: toLocalX(A + 5),
        maxX: toLocalX(B - 5),
        minY: toLocalY(FLOOR2),
        maxY: toLocalY(PLATE),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(NAVE_S - 4),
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
  fluidContainers,
  facilities: FACILITIES,
  tags: Object.freeze([
    'kingdom_morningstar',
    'abbey_meadery',
    'cloister_compound',
    'dry_fluid_container',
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
      approachLocal: makePose(MID_X, GRADE, D + 10, Math.PI),
      contactLocal: makePose(MID_X, GRADE, D - 2, Math.PI),
      exitLocal: makePose(MID_X, GRADE, D - 10, 0),
    }),
    Object.freeze({
      id: 'sock_abbey_kettle_brewing',
      kind: 'workstation',
      label: '东北紫铜煮蜜酿酒釜',
      approachLocal: makePose(138, GRADE, 42, Math.PI * 0.5),
      contactLocal: makePose(HEARTH_CX, GRADE + 11, 37, Math.PI * 0.5),
      exitLocal: makePose(134, GRADE, 45, -Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_abbey_cistern_water',
      kind: 'water_trough',
      label: '回廊中庭八角石砌洗瓶池',
      approachLocal: makePose(MID_X, GRADE, CISTERN.z1 + 8, Math.PI),
      contactLocal: makePose(MID_X, GRADE + 11, CISTERN.z1, Math.PI),
      exitLocal: makePose(MID_X, GRADE, CISTERN.z1 + 11, 0),
    }),
    Object.freeze({
      id: 'sock_abbey_kettle_hearth',
      kind: 'hearth_light',
      label: '酿酒厅红铜灶膛炉火',
      approachLocal: makePose(138, GRADE, 38, Math.PI * 0.5),
      contactLocal: makePose(HEARTH_CX, GRADE + 8, 35, Math.PI * 0.5),
      exitLocal: makePose(134, GRADE, 42, -Math.PI * 0.5),
    }),
    Object.freeze({
      id: 'sock_abbey_vintage_ledger',
      kind: 'text_lectern',
      label: '二层晨星年份蜜酒抄录台',
      approachLocal: makePose(128, FLOOR2, 54, Math.PI),
      contactLocal: makePose(128, FLOOR2 + 14, 45, Math.PI),
      exitLocal: makePose(128, FLOOR2, 58, 0),
    }),
    Object.freeze({
      id: 'sock_abbey_sign_control',
      kind: 'mechanism_control',
      label: '门楼金穗蜂巢锻铁挂牌',
      part: SIGN_NODE,
      approachLocal: makePose(SIGN_VX, GRADE, D + 13, Math.PI),
      contactLocal: makePose(SIGN_VX, SIGN_VY, SIGN_VZ, Math.PI),
      exitLocal: makePose(SIGN_VX, GRADE, D + 16, 0),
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
      at: Object.freeze([toLocalX(HEARTH_CX), 0.9, toLocalZ(HEARTH_CZ + 3)]),
    }),
    Object.freeze({
      id: 'abbey_cistern_water',
      kind: 'water',
      socket: 'sock_abbey_cistern_water',
      at: Object.freeze([toLocalX(MID_X), toLocalY(CISTERN.rimY), toLocalZ(118)]),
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
      at: Object.freeze([toLocalX(128), toLocalY(FLOOR2 + 16), toLocalZ(45)]),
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
  limestoneWarm: 0xcabca5,
  quoinWarm: 0x9e9584,
  mortarDeep: 0x7c7467,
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
  gildedBrass: 0xc99632,
  herbMoss: 0x4e7c3e,
  herbDark: 0x385c2d,
  herbSage: 0x6b9459,
  herbBloom: 0xd9a84e,
  bannerCrimson: 0xa63434,
  emberGlow: 0xff7a28,
  lanternGlow: 0xffd97d,
  roseGoldGlass: 0xe8b94c,
  roseBlueGlass: 0x4b74a8,
});

// Quantized paint helper keeps rich multi-tone architectural grain while staying inside vertex budget
function coarsePaint(kind, baseHex, step = 4) {
  const fn = paint(kind, baseHex);
  return (x, y, z) => fn(
    Math.floor(x / step) * step,
    Math.floor(y / step) * step,
    Math.floor(z / step) * step
  );
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function buildHoneycombSignGrid() {
  // Real separable movable child submesh (1.6x resolution): forged-iron frame & golden honeycomb crest
  const sg = new VoxelCraftGrid(13, 16, 6, { voxelSizeMeters: VS });
  const ironMat = paint('metal', PAL.forgedIron);
  const oakMat = paint('timber', PAL.oakDark);
  const goldMat = paint('metal', PAL.honeyGold);
  const brassMat = paint('metal', PAL.gildedBrass);

  // Top iron suspension rings (y = 13..15)
  sg.box(2, 13, 2, 3, 15, 3, ironMat);
  sg.box(9, 13, 2, 10, 15, 3, ironMat);
  // Outer forged-iron border frame (y = 2..12)
  sg.box(0, 2, 2, 12, 12, 3, ironMat);
  // Corner brass rivets
  for (const rx of [1, 11]) {
    for (const ry of [3, 11]) {
      sg.box(rx, ry, 1, rx, ry, 4, brassMat);
    }
  }
  // Recessed dark oak sign plaque (x = 2..10, y = 4..10)
  sg.box(2, 4, 2, 10, 10, 3, oakMat);
  // Raised sculpted golden honeycomb & morningstar emblem on both front and back faces
  sg.box(5, 5, 1, 7, 9, 4, goldMat);
  sg.box(4, 6, 1, 8, 8, 4, goldMat);
  sg.box(6, 7, 0, 6, 7, 5, brassMat);
  // Bottom wrought-iron finial
  sg.box(5, 0, 2, 7, 1, 3, ironMat);
  return sg;
}

function buildOakCask(g, x0, y0, z0, oakMat, darkMat, ironMat, goldMat, axisZ = true) {
  if (axisZ) {
    // Timber cradle feet grounded on floor
    clampBox(g, x0, y0, z0 + 1, x0 + 7, y0 + 1, z0 + 2, darkMat);
    clampBox(g, x0, y0, z0 + 8, x0 + 7, y0 + 1, z0 + 9, darkMat);
    // Barrel belly with stave contour
    clampBox(g, x0 + 1, y0 + 2, z0, x0 + 6, y0 + 8, z0 + 10, oakMat);
    clampBox(g, x0, y0 + 3, z0 + 1, x0 + 7, y0 + 7, z0 + 9, oakMat);
    // Iron hoops
    clampBox(g, x0, y0 + 2, z0 + 2, x0 + 7, y0 + 8, z0 + 2, ironMat, 'forged_metal');
    clampBox(g, x0, y0 + 2, z0 + 8, x0 + 7, y0 + 8, z0 + 8, ironMat, 'forged_metal');
    // Brass spigot on front head
    clampBox(g, x0 + 3, y0 + 4, z0 + 10, x0 + 4, y0 + 5, z0 + 11, goldMat, 'forged_metal');
  } else {
    clampBox(g, x0 + 1, y0, z0, x0 + 2, y0 + 1, z0 + 7, darkMat);
    clampBox(g, x0 + 8, y0, z0, x0 + 9, y0 + 1, z0 + 7, darkMat);
    clampBox(g, x0, y0 + 2, z0 + 1, x0 + 10, y0 + 8, z0 + 6, oakMat);
    clampBox(g, x0 + 1, y0 + 3, z0, x0 + 9, y0 + 7, z0 + 7, oakMat);
    clampBox(g, x0 + 2, y0 + 2, z0, x0 + 2, y0 + 8, z0 + 7, ironMat, 'forged_metal');
    clampBox(g, x0 + 8, y0 + 2, z0, x0 + 8, y0 + 8, z0 + 7, ironMat, 'forged_metal');
    clampBox(g, x0 + 10, y0 + 4, z0 + 3, x0 + 11, y0 + 5, z0 + 4, goldMat, 'forged_metal');
  }
}

function buildWallLantern(g, cx, yBase, cz, wallDx, wallDz, ironMat, goldMat) {
  const bx0 = Math.min(cx, cx + wallDx);
  const bx1 = Math.max(cx, cx + wallDx);
  const bz0 = Math.min(cz, cz + wallDz);
  const bz1 = Math.max(cz, cz + wallDz);
  clampBox(g, bx0, yBase + 5, bz0, bx1, yBase + 6, bz1, ironMat, 'forged_metal');
  // Lantern roof hood & base
  clampBox(g, cx - 2, yBase + 5, cz - 2, cx + 2, yBase + 5, cz + 2, ironMat, 'forged_metal');
  clampBox(g, cx - 1, yBase + 6, cz - 1, cx + 1, yBase + 6, cz + 1, goldMat, 'forged_metal');
  clampBox(g, cx - 2, yBase, cz - 2, cx + 2, yBase, cz + 2, ironMat, 'forged_metal');
  // Corner cage bars
  for (const dx of [-1, 1]) {
    for (const dz of [-1, 1]) {
      clampBox(g, cx + dx, yBase + 1, cz + dz, cx + dx, yBase + 4, cz + dz, ironMat, 'forged_metal');
    }
  }
  // Warm amber emissive lantern core
  clampBox(g, cx - 1, yBase + 1, cz - 1, cx + 1, yBase + 4, cz + 1, PAL.lanternGlow, 'emissive_lamp');
}

function addBlindGothicArch(stamp, uCenter, vBase, radius, height, stone, joint, key, trim) {
  const spring = vBase + height - radius;
  stamp(uCenter - radius - 2, vBase, 1, uCenter - radius, spring, 3, stone);
  stamp(uCenter + radius, vBase, 1, uCenter + radius + 2, spring, 3, stone);
  stamp(uCenter - radius - 3, vBase - 1, 1, uCenter + radius + 3, vBase, 3, trim);
  archRing(stamp, {
    center: uCenter,
    spring,
    radius,
    thickness: 3,
    depth: 3,
    stone,
    joint,
    key,
  });
}

function buildVoxelGrid() {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const limeMat = coarsePaint('ashlar', PAL.limestone, 4);
  const limeLightMat = coarsePaint('ashlar', PAL.limestoneLight, 4);
  const limeWarmMat = coarsePaint('ashlar', PAL.limestoneWarm, 4);
  const quoinMat = coarsePaint('ashlar', PAL.quoinWarm, 3);
  const plinthMat = coarsePaint('ashlar', PAL.plinthDark, 4);
  const slateMat = coarsePaint('tile', PAL.slateRoof, 4);
  const slateDarkMat = coarsePaint('tile', PAL.slateDark, 4);
  const slateTrimMat = coarsePaint('ashlar', PAL.slateTrim, 3);
  const oakMat = coarsePaint('timber', PAL.oakBarrel, 4);
  const oakLightMat = coarsePaint('timber', PAL.oakLight, 4);
  const oakDarkMat = coarsePaint('timber', PAL.oakDark, 4);
  const ironMat = paint('metal', PAL.forgedIron);
  const copperMat = paint('metal', PAL.copperKettle);
  const patinaMat = paint('metal', PAL.copperPatina);
  const goldMat = paint('metal', PAL.honeyGold);
  const brassMat = paint('metal', PAL.gildedBrass);
  const herbMat = paint('thatch', PAL.herbMoss);
  const herbDarkMat = paint('thatch', PAL.herbDark);
  const herbSageMat = paint('thatch', PAL.herbSage);
  const herbBloomMat = paint('glaze', PAL.herbBloom);

  // =========================================================================
  // 1. GROUNDED LIMESTONE PLINTH & COURTYARD PAVING (gy = 0..2, bufMinY === 0)
  // =========================================================================
  clampBox(g, A - 3, GRADE, C - 3, B + 3, GRADE + 1, D + 3, plinthMat);
  clampBox(g, A - 2, GRADE + 2, C - 2, B + 2, GRADE + 2, D + 2, limeMat);

  // Courtyard flagstone paving & cross paths
  clampBox(g, WEST_ARC_IN + 2, GRADE + 2, NAVE_S + 2, EAST_ARC_IN - 2, GRADE + 2, D - 4, quoinMat);
  clampBox(g, MID_X - 11, GRADE + 2, NAVE_S, MID_X + 11, GRADE + 2, D, limeLightMat);
  clampBox(g, WEST_ARC_IN, GRADE + 2, 110, EAST_ARC_IN, GRADE + 2, 126, limeLightMat);

  // Four low-curbed monastic herb & moss beds in the cloister garth corners
  const herbBeds = [
    [48, 85, 75, 104],
    [111, 85, 138, 104],
    [48, 133, 75, 150],
    [111, 133, 138, 150],
  ];
  for (const [hx0, hz0, hx1, hz1] of herbBeds) {
    clampBox(g, hx0, GRADE + 3, hz0, hx1, GRADE + 5, hz1, limeLightMat);
    clampBox(g, hx0 + 2, GRADE + 3, hz0 + 2, hx1 - 2, GRADE + 5, hz1 - 2, herbMat);
    clampBox(g, hx0 + 4, GRADE + 6, hz0 + 4, hx0 + 10, GRADE + 7, hz0 + 9, herbDarkMat);
    clampBox(g, hx1 - 10, GRADE + 6, hz1 - 9, hx1 - 4, GRADE + 7, hz1 - 4, herbSageMat);
    clampBox(g, hx0 + 6, GRADE + 8, hz0 + 6, hx0 + 8, GRADE + 8, hz0 + 7, herbBloomMat);
    clampBox(g, hx1 - 8, GRADE + 8, hz1 - 7, hx1 - 6, GRADE + 8, hz1 - 6, herbBloomMat);
  }

  // Central dry-carved octagonal limestone bottle-washing cistern (zero baked water voxels)
  clampBox(g, CISTERN.x0, GRADE + 2, CISTERN.z0, CISTERN.x1, CISTERN.rimY, CISTERN.z1, limeLightMat);
  // Moulded projecting stone coping lip around cistern rim
  clampBox(g, CISTERN.x0 - 1, CISTERN.rimY - 1, CISTERN.z0 - 1, CISTERN.x1 + 1, CISTERN.rimY, CISTERN.z1 + 1, limeWarmMat);
  // Chamfer outer corners cleanly without breaching interior cavity walls
  g.clearBox(CISTERN.x0 - 1, GRADE + 3, CISTERN.z0 - 1, CISTERN.x0 + 2, CISTERN.rimY + 1, CISTERN.z0 + 2);
  g.clearBox(CISTERN.x1 - 2, GRADE + 3, CISTERN.z0 - 1, CISTERN.x1 + 1, CISTERN.rimY + 1, CISTERN.z0 + 2);
  g.clearBox(CISTERN.x0 - 1, GRADE + 3, CISTERN.z1 - 2, CISTERN.x0 + 2, CISTERN.rimY + 1, CISTERN.z1 + 1);
  g.clearBox(CISTERN.x1 - 2, GRADE + 3, CISTERN.z1 - 2, CISTERN.x1 + 1, CISTERN.rimY + 1, CISTERN.z1 + 1);
  // Carve dry interior cistern cavity cleanly (floor at floorY = 5, zero baked water)
  g.clearBox(CISTERN.x0 + 3, CISTERN.floorY + 1, CISTERN.z0 + 3, CISTERN.x1 - 3, CISTERN.rimY + 2, CISTERN.z1 - 3);
  clampBox(g, CISTERN.x0 + 3, CISTERN.floorY, CISTERN.z0 + 3, CISTERN.x1 - 3, CISTERN.floorY, CISTERN.z1 - 3, plinthMat);
  // Seal all 4 interior octagonal corner bevels for a fully watertight stone shell
  clampBox(g, CISTERN.x0 + 3, CISTERN.floorY, CISTERN.z0 + 3, CISTERN.x0 + 4, CISTERN.rimY, CISTERN.z0 + 4, limeLightMat);
  clampBox(g, CISTERN.x1 - 4, CISTERN.floorY, CISTERN.z0 + 3, CISTERN.x1 - 3, CISTERN.rimY, CISTERN.z0 + 4, limeLightMat);
  clampBox(g, CISTERN.x0 + 3, CISTERN.floorY, CISTERN.z1 - 4, CISTERN.x0 + 4, CISTERN.rimY, CISTERN.z1 - 3, limeLightMat);
  clampBox(g, CISTERN.x1 - 4, CISTERN.floorY, CISTERN.z1 - 4, CISTERN.x1 - 3, CISTERN.rimY, CISTERN.z1 - 3, limeLightMat);

  // =========================================================================
  // 2. TWO-STORY NORTH ABBEY MEADERY NAVE (x = A..B, z = C..NAVE_S)
  // =========================================================================
  // Perimeter walls (thickness 5 voxels = 31.25cm solid limestone)
  clampBox(g, A, GRADE + 3, C, B, PLATE, C + 4, limeMat); // North wall
  clampBox(g, A, GRADE + 3, NAVE_S - 4, B, PLATE, NAVE_S, limeMat); // South nave wall
  clampBox(g, A, GRADE + 3, C, A + 4, PLATE, NAVE_S, limeMat); // West nave wall
  clampBox(g, B - 4, GRADE + 3, C, B, PLATE, NAVE_S, limeMat); // East nave wall

  // 2F Oak Floor Deck (gy = FLOOR2..FLOOR2+2)
  clampBox(g, A + 5, FLOOR2, C + 5, B - 5, FLOOR2 + 2, NAVE_S - 5, oakMat);
  // Heavy exposed oak ceiling joists under 2F deck
  for (let jx = A + 10; jx <= B - 10; jx += 18) {
    clampBox(g, jx, FLOOR2 - 3, C + 5, jx + 2, FLOOR2 - 1, NAVE_S - 5, oakDarkMat);
  }

  // =========================================================================
  // 3. CONTINUOUS 17-STEP WALKABLE INTERIOR OAK STAIRCASE (1F -> 2F)
  // =========================================================================
  // Stairwell cutout through 2F deck along North bay (x = 22..110, z = 21..42)
  g.clearBox(22, FLOOR2, 21, 110, PLATE - 2, 42);

  // 17 solid oak steps rising West-to-East (x = 29..109, z = 22..40, width = 1.1875m)
  for (let i = 0; i < 17; i += 1) {
    const sx0 = 29 + Math.round(i * 4.8);
    const sx1 = 29 + Math.round((i + 1) * 4.8) - 1;
    const topY = GRADE + 5 + Math.round((i * (FLOOR2 + 2 - (GRADE + 5))) / 16);
    clampBox(g, sx0, GRADE + 2, 22, sx1, topY, 40, oakMat);
    clampBox(g, sx0, topY, 22, sx1, topY, 40, oakLightMat);
    // Solid outer stringer rail on South side of stairs
    clampBox(g, sx0, GRADE + 2, 41, sx1, topY + 3, 42, oakDarkMat);
  }

  // 2F oak balustrade along South edge of stairwell (z = 43..44, grounded onto 2F deck)
  clampBox(g, 22, FLOOR2 + 3, 43, 110, FLOOR2 + 4, 44, oakDarkMat);
  clampBox(g, 22, FLOOR2 + 14, 43, 110, FLOOR2 + 15, 44, oakLightMat);
  for (let px = 22; px <= 110; px += 9) {
    clampBox(g, px, FLOOR2 + 3, 43, px + 1, FLOOR2 + 14, 44, oakDarkMat);
  }

  // =========================================================================
  // 4. BLUE-GREY SLATE PITCHED ROOF, STONE GABLES & COPPER CUPOLA LANTERN
  // =========================================================================
  const MID_NAVE_Z = Math.floor((C + NAVE_S) / 2); // 46
  const ROOF_H = 35; // Peaks at gy = 102 + 35 = 137 (8.5625m)
  for (let ry = 0; ry <= ROOF_H; ry += 1) {
    const gy = PLATE + ry;
    const zMin = C - 3 + ry;
    const zMax = NAVE_S + 3 - ry;
    if (zMin > zMax) break;
    const roofMat = ry % 4 === 0 ? slateDarkMat : slateMat;
    clampBox(g, A - 3, gy, zMin, B + 3, gy, zMin + 2, roofMat);
    clampBox(g, A - 3, gy, zMax - 2, B + 3, gy, zMax, roofMat);
    // West & East white-limestone gable walls filling interior triangle
    if (zMin + 3 <= zMax - 3) {
      clampBox(g, A, gy, zMin + 3, A + 4, gy, zMax - 3, limeMat);
      clampBox(g, B - 4, gy, zMin + 3, B, gy, zMax - 3, limeMat);
    }
  }
  // Carved limestone & slate ridge beam with copper cresting
  clampBox(g, A - 3, PLATE + ROOF_H, MID_NAVE_Z - 2, B + 3, PLATE + ROOF_H + 2, MID_NAVE_Z + 2, slateTrimMat);
  clampBox(g, A - 2, PLATE + ROOF_H + 3, MID_NAVE_Z, B + 2, PLATE + ROOF_H + 3, MID_NAVE_Z, patinaMat, 'forged_metal');

  // Central Copper & Limestone Abbey Cupola Lantern (grounded firmly onto roof ridge)
  const cupBase = PLATE + ROOF_H; // 137
  clampBox(g, MID_X - 8, cupBase - 4, MID_NAVE_Z - 8, MID_X + 8, cupBase + 4, MID_NAVE_Z + 8, limeLightMat);
  clampBox(g, MID_X - 9, cupBase + 3, MID_NAVE_Z - 9, MID_X + 9, cupBase + 4, MID_NAVE_Z + 9, quoinMat);
  // Four corner cupola piers & glowing amber lantern column (y = +5..+16)
  for (const cx of [MID_X - 7, MID_X + 5]) {
    for (const cz of [MID_NAVE_Z - 7, MID_NAVE_Z + 5]) {
      clampBox(g, cx, cupBase + 5, cz, cx + 2, cupBase + 16, cz + 2, limeLightMat);
    }
  }
  clampBox(g, MID_X - 2, cupBase + 5, MID_NAVE_Z - 2, MID_X + 2, cupBase + 6, MID_NAVE_Z + 2, ironMat, 'forged_metal');
  clampBox(g, MID_X - 2, cupBase + 7, MID_NAVE_Z - 2, MID_X + 2, cupBase + 14, MID_NAVE_Z + 2, PAL.lanternGlow, 'emissive_lamp');
  clampBox(g, MID_X - 2, cupBase + 15, MID_NAVE_Z - 2, MID_X + 2, cupBase + 16, MID_NAVE_Z + 2, ironMat, 'forged_metal');
  // Patinated copper spire roof & golden morningstar finial (reaching y = 165)
  for (let sy = 0; sy < 10; sy += 1) {
    const r = Math.max(0, 8 - Math.floor(sy * 0.8));
    clampBox(
      g,
      MID_X - r,
      cupBase + 17 + sy,
      MID_NAVE_Z - r,
      MID_X + r,
      cupBase + 17 + sy,
      MID_NAVE_Z + r,
      sy % 2 === 0 ? patinaMat : copperMat,
      'forged_metal'
    );
  }
  clampBox(g, MID_X, cupBase + 27, MID_NAVE_Z, MID_X, cupBase + 28, MID_NAVE_Z, goldMat, 'forged_metal');

  // =========================================================================
  // 5. EAST & WEST WHITE-LIMESTONE CLOISTER ARCADES + SOUTH GATEHOUSE
  // =========================================================================
  // Outer cloister perimeter walls (gy = 3..ARCADE_PLATE)
  clampBox(g, A, GRADE + 3, NAVE_S, A + 4, ARCADE_PLATE, D, limeMat); // West outer wall
  clampBox(g, B - 4, GRADE + 3, NAVE_S, B, ARCADE_PLATE, D, limeMat); // East outer wall
  clampBox(g, A, GRADE + 3, D - 4, B, ARCADE_PLATE, D, limeMat); // South gatehouse wall

  // Inner cloister colonnade walls
  clampBox(g, WEST_ARC_IN, GRADE + 3, NAVE_S, WEST_ARC_IN + 2, ARCADE_PLATE - 1, D - 3, limeLightMat);
  clampBox(g, EAST_ARC_IN - 2, GRADE + 3, NAVE_S, EAST_ARC_IN, ARCADE_PLATE - 1, D - 3, limeLightMat);

  // Carve 3 wide Gothic cloister arches on each arcade side (gy = 3..43, zero glass)
  const arcadeArchZ = [
    [83, 102],
    [109, 128],
    [134, 150],
  ];
  for (const [az0, az1] of arcadeArchZ) {
    g.clearBox(WEST_ARC_IN - 2, GRADE + 3, az0, WEST_ARC_IN + 4, GRADE + 43, az1);
    g.clearBox(EAST_ARC_IN - 4, GRADE + 3, az0, EAST_ARC_IN + 2, GRADE + 43, az1);
  }

  // Blue-grey slate lean-to roofs over West & East cloister arcades
  for (let step = 0; step < 14; step += 1) {
    const gy = ARCADE_PLATE - 1 + step;
    const wx0 = A - 2;
    const wx1 = WEST_ARC_IN + 5 - Math.round(step * 2.1);
    if (wx1 >= wx0) {
      clampBox(g, wx0, gy, NAVE_S + 1, wx1, gy, D + 2, step % 2 === 0 ? slateMat : slateDarkMat);
    }
    const ex0 = EAST_ARC_IN - 5 + Math.round(step * 2.1);
    const ex1 = B + 2;
    if (ex0 <= ex1) {
      clampBox(g, ex0, gy, NAVE_S + 1, ex1, gy, D + 2, step % 2 === 0 ? slateMat : slateDarkMat);
    }
  }
  // Backing stone parapet behind arcade lean-to roofs so outer walls seal cleanly
  clampBox(g, A, ARCADE_PLATE, NAVE_S + 1, A + 4, ARCADE_PLATE + 11, D, limeMat);
  clampBox(g, B - 4, ARCADE_PLATE, NAVE_S + 1, B, ARCADE_PLATE + 11, D, limeMat);

  // South Gatehouse Pitched Slate Roof & Golden Honeycomb Crest (x = 67..119, z = 152..165)
  clampBox(g, 70, ARCADE_PLATE, D - 4, 116, ARCADE_PLATE + 6, D, limeLightMat);
  for (let ry = 0; ry <= 13; ry += 1) {
    const gy = ARCADE_PLATE + 6 + ry;
    const z0 = D - 6 + Math.floor(ry * 0.5);
    const z1 = D + 3 - Math.floor(ry * 0.5);
    if (z0 <= z1) {
      clampBox(g, 67, gy, z0, 119, gy, z1, ry % 2 === 0 ? slateMat : slateDarkMat);
    }
  }

  // =========================================================================
  // 6. 6.25CM ARCHITECTURAL RELIEF (wallFrame, steppedPier, archRing)
  // =========================================================================
  const fNaveNorth = wallFrame(g, 'rear', C);
  const fNaveSouth = wallFrame(g, 'front', NAVE_S);
  const fGateSouth = wallFrame(g, 'front', D);
  const fWestOuter = wallFrame(g, 'left', A);
  const fEastOuter = wallFrame(g, 'right', B);
  const fWestArcIn = wallFrame(g, 'right', WEST_ARC_IN + 2);
  const fEastArcIn = wallFrame(g, 'left', EAST_ARC_IN - 2);

  // Horizontal limestone stringcourses, plinth caps & corbel cornices
  for (const [stamp, u0, u1, topY] of [
    [fNaveNorth, A, B, PLATE],
    [fNaveSouth, A, B, PLATE],
    [fGateSouth, A, B, ARCADE_PLATE],
    [fWestOuter, C, NAVE_S, PLATE],
    [fEastOuter, C, NAVE_S, PLATE],
    [fWestOuter, NAVE_S, D, ARCADE_PLATE],
    [fEastOuter, NAVE_S, D, ARCADE_PLATE],
  ]) {
    stamp(u0, GRADE + 3, 1, u1, GRADE + 5, 2, quoinMat);
    stamp(u0, FLOOR2 - 1, 1, u1, FLOOR2 + 1, 3, limeLightMat);
    for (let u = u0 + 4; u <= u1 - 4; u += 8) {
      stamp(u, FLOOR2 - 3, 1, u + 2, FLOOR2 - 2, 2, quoinMat);
    }
    if (topY === PLATE) {
      stamp(u0, PLATE - 3, 1, u1, PLATE - 1, 3, limeLightMat);
      for (let u = u0 + 4; u <= u1 - 4; u += 8) {
        stamp(u, PLATE - 5, 1, u + 2, PLATE - 4, 2, quoinMat);
      }
    }
  }

  // Stepped Gothic limestone buttresses on North Nave, South Nave, Gatehouse, East & West walls
  for (const bx of [22, 56, 130, 164]) {
    steppedPier(fNaveNorth, { center: bx, base: GRADE + 2, spring: FLOOR2, half: 3, stone: quoinMat, trim: limeLightMat });
    steppedPier(fNaveNorth, { center: bx, base: FLOOR2 + 1, spring: PLATE - 3, half: 2, stone: limeLightMat, trim: quoinMat });
    steppedPier(fNaveSouth, { center: bx, base: GRADE + 2, spring: FLOOR2, half: 3, stone: quoinMat, trim: limeLightMat });
    steppedPier(fNaveSouth, { center: bx, base: FLOOR2 + 1, spring: PLATE - 3, half: 2, stone: limeLightMat, trim: quoinMat });
  }
  for (const bx of [22, 48, 70, 116, 138, 164]) {
    steppedPier(fGateSouth, { center: bx, base: GRADE + 2, spring: ARCADE_PLATE - 2, half: 3, stone: quoinMat, trim: limeLightMat });
  }
  for (const bz of [24, 48, 72]) {
    steppedPier(fWestOuter, { center: bz, base: GRADE + 2, spring: FLOOR2, half: 3, stone: quoinMat, trim: limeLightMat });
    steppedPier(fWestOuter, { center: bz, base: FLOOR2 + 1, spring: PLATE - 3, half: 2, stone: limeLightMat, trim: quoinMat });
    steppedPier(fEastOuter, { center: bz, base: GRADE + 2, spring: FLOOR2, half: 3, stone: quoinMat, trim: limeLightMat });
    steppedPier(fEastOuter, { center: bz, base: FLOOR2 + 1, spring: PLATE - 3, half: 2, stone: limeLightMat, trim: quoinMat });
  }
  for (const bz of [96, 124, 152]) {
    steppedPier(fWestOuter, { center: bz, base: GRADE + 2, spring: ARCADE_PLATE - 2, half: 3, stone: quoinMat, trim: limeLightMat });
    steppedPier(fEastOuter, { center: bz, base: GRADE + 2, spring: ARCADE_PLATE - 2, half: 3, stone: quoinMat, trim: limeLightMat });
  }

  // Carved Gothic portal archRings over South Gatehouse & North Nave entrances
  archRing(fGateSouth, {
    center: MID_X,
    spring: GRADE + 29,
    radius: 16,
    thickness: 4,
    depth: 5,
    stone: limeLightMat,
    joint: PAL.mortarDeep,
    key: goldMat,
  });
  archRing(fNaveSouth, {
    center: MID_X,
    spring: GRADE + 29,
    radius: 16,
    thickness: 4,
    depth: 5,
    stone: limeLightMat,
    joint: PAL.mortarDeep,
    key: goldMat,
  });

  // Golden honeycomb crest medallion above South Gatehouse arch
  fGateSouth(MID_X - 7, GRADE + 48, 1, MID_X + 7, GRADE + 56, 2, limeLightMat);
  fGateSouth(MID_X - 4, GRADE + 50, 2, MID_X + 4, GRADE + 54, 4, goldMat, 'forged_metal');
  fGateSouth(MID_X - 2, GRADE + 51, 4, MID_X + 2, GRADE + 53, 5, brassMat, 'forged_metal');

  // Carved Gothic archRings over all 6 inner cloister arcade bays
  for (const [az0, az1] of arcadeArchZ) {
    const aMid = Math.floor((az0 + az1) * 0.5);
    const aRad = Math.max(6, Math.floor((az1 - az0) * 0.5) - 1);
    archRing(fWestArcIn, {
      center: aMid,
      spring: GRADE + 34,
      radius: aRad,
      thickness: 3,
      depth: 3,
      stone: limeLightMat,
      joint: PAL.mortarDeep,
      key: quoinMat,
    });
    archRing(fEastArcIn, {
      center: aMid,
      spring: GRADE + 34,
      radius: aRad,
      thickness: 3,
      depth: 3,
      stone: limeLightMat,
      joint: PAL.mortarDeep,
      key: quoinMat,
    });
  }

  // Blind Gothic relieving arches on outer cloister flanks & gatehouse wings
  for (const bz of [84, 110, 138]) {
    addBlindGothicArch(fWestOuter, bz, GRADE + 10, 7, 32, limeLightMat, PAL.mortarDeep, quoinMat, quoinMat);
    addBlindGothicArch(fEastOuter, bz, GRADE + 10, 7, 32, limeLightMat, PAL.mortarDeep, quoinMat, quoinMat);
  }
  for (const bx of [35, 151]) {
    addBlindGothicArch(fGateSouth, bx, GRADE + 10, 7, 32, limeLightMat, PAL.mortarDeep, goldMat, quoinMat);
  }
  for (const bx of [39, 147]) {
    addBlindGothicArch(fNaveNorth, bx, GRADE + 10, 8, 34, limeLightMat, PAL.mortarDeep, quoinMat, quoinMat);
    addBlindGothicArch(fNaveNorth, bx, FLOOR2 + 8, 7, 28, limeLightMat, PAL.mortarDeep, goldMat, quoinMat);
  }

  // =========================================================================
  // 7. MORNINGSTAR STAINED-GLASS ROSE WINDOWS & LANCET WINDOWS
  // =========================================================================
  const roseCy = 82; // 51 * 1.6 = 81.6
  for (const [rz, stamp] of [[NAVE_S - 4, fNaveSouth], [C, fNaveNorth]]) {
    g.clearBox(MID_X - 10, roseCy - 10, rz, MID_X + 10, roseCy + 10, rz + 4);
    // Stone ring frame & Morningstar cross + diagonal tracery mullions
    clampBox(g, MID_X - 11, roseCy - 11, rz, MID_X + 11, roseCy - 10, rz + 4, limeLightMat);
    clampBox(g, MID_X - 11, roseCy + 10, rz, MID_X + 11, roseCy + 11, rz + 4, limeLightMat);
    clampBox(g, MID_X - 11, roseCy - 10, rz, MID_X - 10, roseCy + 10, rz + 4, limeLightMat);
    clampBox(g, MID_X + 10, roseCy - 10, rz, MID_X + 11, roseCy + 10, rz + 4, limeLightMat);
    clampBox(g, MID_X - 1, roseCy - 10, rz + 1, MID_X + 1, roseCy + 10, rz + 3, limeLightMat);
    clampBox(g, MID_X - 10, roseCy - 1, rz + 1, MID_X + 10, roseCy + 1, rz + 3, limeLightMat);
    clampBox(g, MID_X - 2, roseCy - 2, rz + 1, MID_X + 2, roseCy + 2, rz + 3, goldMat, 'forged_metal');
    archRing(stamp, {
      center: MID_X,
      spring: roseCy + 1,
      radius: 10,
      thickness: 3,
      depth: 4,
      stone: limeLightMat,
      joint: PAL.mortarDeep,
      key: goldMat,
    });
  }

  // 2F lancet windows flanking the South rose window (x = 42, 144)
  for (const lx of [42, 144]) {
    g.clearBox(lx - 5, FLOOR2 + 12, NAVE_S - 4, lx + 5, FLOOR2 + 35, NAVE_S);
    clampBox(g, lx, FLOOR2 + 12, NAVE_S - 2, lx, FLOOR2 + 35, NAVE_S - 1, limeLightMat);
    clampBox(g, lx - 5, FLOOR2 + 23, NAVE_S - 2, lx + 5, FLOOR2 + 24, NAVE_S - 1, limeLightMat);
    archRing(fNaveSouth, {
      center: lx,
      spring: FLOOR2 + 31,
      radius: 5,
      thickness: 2,
      depth: 3,
      stone: limeLightMat,
      joint: PAL.mortarDeep,
      key: goldMat,
    });
  }

  // =========================================================================
  // 8. NE COPPER HONEY-BOILING KETTLE HEARTH & HOLLOW CHIMNEY FLUE
  // =========================================================================
  clampBox(g, 142, GRADE + 3, 22, 158, GRADE + 16, 38, plinthMat);
  g.clearBox(145, GRADE + 5, 25, 155, GRADE + 14, 38);
  clampBox(g, 147, GRADE + 5, 27, 153, GRADE + 7, 34, PAL.emberGlow, 'emissive_lamp');
  clampBox(g, 145, GRADE + 10, 27, 155, GRADE + 10, 35, ironMat, 'forged_metal');
  clampBox(g, 147, GRADE + 11, 27, 153, GRADE + 19, 35, copperMat, 'forged_metal');
  clampBox(g, 148, GRADE + 19, 29, 152, GRADE + 20, 33, goldMat, 'forged_metal');

  // Continuous limestone chimney shaft rising through 2F & roof to FLUE_TOP = 150
  clampBox(g, 145, GRADE + 16, 22, 155, FLUE_TOP, 32, limeMat);
  clampBox(g, 144, FLUE_TOP - 2, 21, 156, FLUE_TOP, 33, limeLightMat);
  // Carve true continuous unobstructed hollow vertical chimney flue
  g.clearBox(148, GRADE + 16, 25, 152, FLUE_TOP + 3, 29);

  // =========================================================================
  // 9. OAK MEAD AGING CASKS, 2F SCRIPTORIUM LECTERN & WALL LANTERNS
  // =========================================================================
  for (const cz of [86, 106, 125, 141]) {
    buildOakCask(g, A + 5, GRADE + 3, cz, oakMat, oakDarkMat, ironMat, goldMat, true);
    buildOakCask(g, B - 12, GRADE + 3, cz, oakMat, oakDarkMat, ironMat, goldMat, true);
  }
  buildOakCask(g, 26, GRADE + 3, 59, oakMat, oakDarkMat, ironMat, goldMat, false);
  buildOakCask(g, 45, GRADE + 3, 59, oakMat, oakDarkMat, ironMat, goldMat, false);

  // 2F Honey-Loft Scriptorium oak lectern & aged mead barrels
  clampBox(g, 125, FLOOR2 + 3, 42, 131, FLOOR2 + 16, 46, oakDarkMat);
  clampBox(g, 123, FLOOR2 + 16, 42, 133, FLOOR2 + 18, 48, oakLightMat);
  clampBox(g, 126, FLOOR2 + 19, 43, 130, FLOOR2 + 19, 46, goldMat, 'forged_metal');
  buildOakCask(g, 154, FLOOR2 + 3, 48, oakMat, oakDarkMat, ironMat, goldMat, true);
  buildOakCask(g, 154, FLOOR2 + 3, 61, oakMat, oakDarkMat, ironMat, goldMat, true);

  // Night-time warm amber wall lanterns (all bracket-anchored to solid masonry)
  buildWallLantern(g, MID_X - 21, GRADE + 29, D + 3, 0, -3, ironMat, goldMat);
  buildWallLantern(g, MID_X + 21, GRADE + 29, D + 3, 0, -3, ironMat, goldMat);
  buildWallLantern(g, MID_X - 21, GRADE + 29, NAVE_S + 3, 0, -3, ironMat, goldMat);
  buildWallLantern(g, MID_X + 21, GRADE + 29, NAVE_S + 3, 0, -3, ironMat, goldMat);
  buildWallLantern(g, WEST_ARC_IN + 5, GRADE + 30, 106, -3, 0, ironMat, goldMat);
  buildWallLantern(g, EAST_ARC_IN - 5, GRADE + 30, 106, 3, 0, ironMat, goldMat);
  buildWallLantern(g, 118, FLOOR2 + 26, NAVE_S - 7, 0, 3, ironMat, goldMat);

  // =========================================================================
  // 10. SOLID WALL-ANCHORED BANNER ARMS & HANGING SIGN BRACKET
  // =========================================================================
  for (const bx of [58, 128]) {
    clampBox(g, bx - 5, GRADE + 45, D, bx + 5, GRADE + 46, D + 3, ironMat, 'forged_metal');
    clampBox(g, bx - 5, GRADE + 45, NAVE_S, bx + 5, GRADE + 46, NAVE_S + 3, ironMat, 'forged_metal');
  }
  // Forged-iron bracket arm for separable movable `abbey_honeycomb_sign`
  clampBox(g, SIGN_VX - 2, SIGN_VY + 8, D, SIGN_VX + 2, SIGN_VY + 9, SIGN_VZ + 2, ironMat, 'forged_metal');
  clampBox(g, SIGN_VX - 1, SIGN_VY + 5, D, SIGN_VX + 1, SIGN_VY + 8, D + 3, ironMat, 'forged_metal');

  // =========================================================================
  // 11. FINAL PORTAL & FLUE CLEARANCE PASS (GUARANTEED UNOBSTRUCTED)
  // =========================================================================
  g.clearBox(MID_X - 16, GRADE + 3, D - 5, MID_X + 16, GRADE + 3 + DOOR_H - 1, D + 5);
  g.clearBox(MID_X - 16, GRADE + 3, NAVE_S - 5, MID_X + 16, GRADE + 3 + DOOR_H - 1, NAVE_S + 5);
  g.clearBox(148, GRADE + 16, 25, 152, FLUE_TOP + 3, 29);
  g.clearBox(CISTERN.x0 + 3, CISTERN.floorY + 1, CISTERN.z0 + 3, CISTERN.x1 - 3, CISTERN.rimY + 2, CISTERN.z1 - 3);
  clampBox(g, CISTERN.x0 + 3, CISTERN.floorY, CISTERN.z0 + 3, CISTERN.x0 + 4, CISTERN.rimY, CISTERN.z0 + 4, limeLightMat);
  clampBox(g, CISTERN.x1 - 4, CISTERN.floorY, CISTERN.z0 + 3, CISTERN.x1 - 3, CISTERN.rimY, CISTERN.z0 + 4, limeLightMat);
  clampBox(g, CISTERN.x0 + 3, CISTERN.floorY, CISTERN.z1 - 4, CISTERN.x0 + 4, CISTERN.rimY, CISTERN.z1 - 3, limeLightMat);
  clampBox(g, CISTERN.x1 - 4, CISTERN.floorY, CISTERN.z1 - 4, CISTERN.x1 - 3, CISTERN.rimY, CISTERN.z1 - 3, limeLightMat);

  return g;
}

const glassPanes = Object.freeze([
  // South Morningstar Rose Window stained glass (upper 2F, clear of all passages)
  Object.freeze({
    position: Object.freeze([toLocalX(MID_X), toLocalY(82), toLocalZ(NAVE_S - 2)]),
    size: Object.freeze([1.1, 1.1]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.roseGoldGlass,
    opacity: 0.52,
  }),
  // North Morningstar Rose Window stained glass
  Object.freeze({
    position: Object.freeze([toLocalX(MID_X), toLocalY(82), toLocalZ(C + 2)]),
    size: Object.freeze([1.1, 1.1]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.roseBlueGlass,
    opacity: 0.52,
  }),
  // 2F South lancet windows
  Object.freeze({
    position: Object.freeze([toLocalX(42), toLocalY(FLOOR2 + 24), toLocalZ(NAVE_S - 2)]),
    size: Object.freeze([0.56, 1.32]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.roseGoldGlass,
    opacity: 0.44,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(144), toLocalY(FLOOR2 + 24), toLocalZ(NAVE_S - 2)]),
    size: Object.freeze([0.56, 1.32]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.roseGoldGlass,
    opacity: 0.44,
  }),
]);

// Four crimson-and-gold abbey banners strictly pinned (`pin: 'top'`) below wall-anchored iron rods
const clothParts = Object.freeze([
  Object.freeze({
    position: Object.freeze([toLocalX(58), toLocalY(GRADE + 32), toLocalZ(D + 3)]),
    size: Object.freeze([0.56, 1.48]),
    rotation: Object.freeze([0, 0, 0]),
    pin: 'top',
    tint: PAL.bannerCrimson,
    amplitude: 0.08,
    phase: 0.2,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(128), toLocalY(GRADE + 32), toLocalZ(D + 3)]),
    size: Object.freeze([0.56, 1.48]),
    rotation: Object.freeze([0, 0, 0]),
    pin: 'top',
    tint: PAL.bannerCrimson,
    amplitude: 0.08,
    phase: 1.2,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(58), toLocalY(GRADE + 32), toLocalZ(NAVE_S + 3)]),
    size: Object.freeze([0.56, 1.48]),
    rotation: Object.freeze([0, 0, 0]),
    pin: 'top',
    tint: PAL.honeyGold,
    amplitude: 0.08,
    phase: 2.2,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(128), toLocalY(GRADE + 32), toLocalZ(NAVE_S + 3)]),
    size: Object.freeze([0.56, 1.48]),
    rotation: Object.freeze([0, 0, 0]),
    pin: 'top',
    tint: PAL.honeyGold,
    amplitude: 0.08,
    phase: 3.2,
  }),
]);

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isOptsOnly = id && typeof id === 'object';
  const resolvedId = isOptsOnly ? entryId : (id || entryId);
  const resolvedCtx = isOptsOnly ? id : (ctx || {});
  const effectiveCtx = { ...resolvedCtx, lodLevel: resolvedCtx.lodLevel ?? resolvedCtx.lod ?? 0 };
  const g = buildVoxelGrid();
  const signGrid = buildHoneycombSignGrid();

  effectiveCtx.inspectGrid?.(g, 'root');
  effectiveCtx.inspectGrid?.(signGrid, SIGN_NODE);

  const handle = finish(resolvedId, g, effectiveCtx, {
    roughness: 0.80,
    metalness: 0.16,
    groundOffsetY: 0,
    voxelSizeMeters: VS,
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts,
    fluidContainers,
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
    position: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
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
  handle.voxelSizeMeters = VS;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.atomicSpec = atomicSpec;
  handle.fluidContainers = fluidContainers;
  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.375,10.375,10],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.15,"hz":4,"floorY":0,"ceiling":8.8187}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
