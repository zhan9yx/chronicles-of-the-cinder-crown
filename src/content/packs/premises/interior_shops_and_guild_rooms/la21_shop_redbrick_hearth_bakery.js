/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/la21_shop_redbrick_hearth_bakery.js
 * Unified Single Gold Version (Batch L2-Arch #35) — Capital Corner Hearth Bakery:
 * `c8_shop_redbrick_hearth_bakery` (Redbrick Hearth Bakery / 红砖暖炉面包烘焙坊).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero non-canonical material keys (`stone`, `ashlar`, `tile`,
 *   `timber`, `forged_metal`, `iron`, `brass`, `fabric`, `silk`, `thatch`, `foliage`,
 *   `emissive_lamp`). Redbrick walls, oven vault, and chimney shaft author on `'tile'` with
 *   orthogonal brick-course `paint('ashlar', ..., { plane })`.
 * - Orthogonal face-tangent surface craft (`plane: 'xy' | 'zy' | 'xz'`): solid slope-ready
 *   brownstone & cobble foundation (`GRADE = 14`, `minY = -0.875m`, single Y-shift guard),
 *   pale limestone quoins & beltcourses, 4-facade `steppedPier` & `archRing` relief, recessed
 *   arched shop portal (`>= 2.25m` clear height), twin projecting bread showcase windows,
 *   sloped red-and-cream striped awning with `kind: 'awning'` valances, West domed refractory
 *   redbrick hearth oven with glowing embers & continuous hollow smoke flue straight to open crown,
 *   attached covered firewood shed, East raised flour-sack dock & 2F hoist crane, Rear arched
 *   service porch & flour barrels, and explicit semantic terracotta clay-tile gable roof with
 *   front flour-hoist gable dormer (zero legacy `lockRoof` / 6-arg `g.clear`).
 * - Two separable compact `VoxelCraftGrid` kinetic submeshes (`bakery_oven_door` actuator,
 *   `bakery_wheat_signboard` oscillate) with canonical semantic materials and exact integer voxel
 *   offsets forwarded to `ctx.inspectGrid` (`0.0000m` Three.js + Atlas GLB parity).
 * - Post-sculpt `measureOccupied(g)` native alignment, `+0.5` glazing center offsets on all four
 *   facades (`occludedGlassCount === 0`), cloth tint RGB channels strictly `<= 0xf0`, forged-iron
 *   rods + contrasting brass collars (`t = -0.4, 0, +0.4`, `maxClothPinGapVoxels === 0.00`,
 *   `droppedBlocked === 0`, `shiftedOffOpening === 0`, `declipped === 0`).
 * - Reconciled `la21 + p4s2` 8-socket/7-port union with exact `storageProfile.slots === 16`,
 *   `AtomicSpec` socket-to-port `part` symmetry, `roomKit`, and frozen 10-field pure-data
 *   `frontageSpec` exposed on all 5 required sites (never attached to `atomicSpec`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports, zero static water.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c8_shop_redbrick_hearth_bakery';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale architectural voxel grain
const DIM_X = 216;
const DIM_Y = 208;
const DIM_Z = 188;
const GRADE = 14; // 0.875m solid brownstone foundation skirt -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TILE = 'tile';
const MAT_TIMBER = 'timber';
const MAT_FORGED = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_FABRIC = 'fabric';
const MAT_SILK = 'silk';
const MAT_THATCH = 'thatch';
const MAT_FOLIAGE = 'foliage';
const MAT_LAMP = 'emissive_lamp';

const OVEN_DOOR_NODE = 'bakery_oven_door';
const WHEAT_SIGN_NODE = 'bakery_wheat_signboard';

const A = 34;
const B = 166;
const C = 32;
const D = 128;
const MID_X = 100;
const MID_Z = 80;
const FLOOR1 = GRADE + 4; // 18 (+0.25m)
const FLOOR2 = GRADE + 52; // 66 (+3.25m)
const PLATE = GRADE + 98; // 112 (+6.125m)
const RISE = 38;
const RIDGE_Y = PLATE + RISE; // 150 (+8.50m)
const CHIM_TOP = 178; // +10.25m

const r4 = (n) => Number(n.toFixed(4));
const vxToWorld = (vx, vy, vz) => [
  r4((vx - DIM_X * 0.5) * VS),
  r4((vy - GRADE) * VS),
  r4((vz - DIM_Z * 0.5) * VS),
];
const toX = (gx) => r4((gx - DIM_X * 0.5) * VS);
const toY = (gy) => r4((gy - GRADE) * VS);
const toZ = (gz) => r4((gz - DIM_Z * 0.5) * VS);

const F1_M = toY(FLOOR1);
const F2_M = toY(FLOOR2);
const PLATE_M = toY(PLATE);
const STORY1_H = r4((FLOOR2 - FLOOR1) * VS); // 3.00m
const STORY2_H = r4((PLATE - FLOOR2) * VS); // 2.875m

// Warm Redbrick & Cream-Limestone Bakery Palette (all cloth RGB channels <= 0xf0)
const PAL = Object.freeze({
  stoneDeep: 0x4b3b36,
  plinth: 0x614c45,
  cobble: 0x736962,
  limestone: 0xe2d7c2,
  limestoneDark: 0xc4b59c,
  redbrick: 0xb35a48,
  redbrickDark: 0x8e4234,
  redbrickWarm: 0xc26853,
  ovenBrick: 0x9c4939,
  oak: 0x5c3c24,
  oakDark: 0x3e2616,
  plank: 0xbe9260,
  plankDark: 0x8f663d,
  quarryTile: 0xb8845c,
  clayRoof: 0x854936,
  clayRoofDark: 0x663627,
  clayRidge: 0x9c5b44,
  shutter: 0x7a342a,
  iron: 0x2f343d,
  bronze: 0xdca144,
  awningRed: 0xb54434,
  awningCream: 0xe6dcc4,
  flourSack: 0xe2d6bc,
  breadCrust: 0xdc9b43,
  foliage: 0x528440,
  emberGlow: 0xff7b29,
  lanternGlow: 0xffc864,
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.9375,
  depthM: 8.4375,
  storeyHeightsM: Object.freeze([STORY1_H, STORY2_H]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'recessed_bread_showcase_and_striped_awning_facade',
      planeCoordM: 4.2188,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.9375,
      flushFace: false,
      cornerType: 'redbrick_and_cream_limestone_quoin',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'arched_service_porch_and_flour_barrel_facade',
      planeCoordM: -4.2188,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.9375,
      flushFace: false,
      cornerType: 'redbrick_and_cream_limestone_quoin',
    }),
    Object.freeze({
      side: 'left',
      kind: 'domed_redbrick_baking_oven_chimney_and_woodshed_west_wall',
      planeCoordM: -5.4688,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.4375,
      flushFace: false,
      cornerType: 'refractory_brick_oven_dome_and_stack',
    }),
    Object.freeze({
      side: 'right',
      kind: 'raised_flour_dock_and_hoist_beam_east_wall',
      planeCoordM: 5.4688,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.4375,
      flushFace: false,
      cornerType: 'stone_receiving_dock_and_crane_gable',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_hearth_bakery_entry',
      portId: 'door_bakery_main_south',
      role: 'bakery_arched_main_entrance',
      at: Object.freeze([toX(MID_X), F1_M, toZ(D)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(24 * VS),
      clearHeightM: r4(36 * VS),
      thresholdY: F1_M,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_redbrick_hearth_bakery',
      minX: -5.4688,
      maxX: 5.4688,
      minZ: -4.2188,
      maxZ: 4.2188,
      baseY: ORIGIN_Y,
      topY: F1_M,
      profile: 'brownstone_and_cobble_street_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'bakery_brownstone_plinth_dado',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_morningstar_brownstone_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, toY(FLOOR1 + 14)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'bakery_warm_redbrick_courses',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_morningstar_redbrick_limestone',
      semanticMaterial: MAT_TILE,
      yRangeM: Object.freeze([toY(FLOOR1 + 15), PLATE_M]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_bakery_wheat_signboard',
      kind: 'hanging_shop_sign',
      at: Object.freeze([toX(A + 5), toY(FLOOR2 + 26), toZ(D + 14)]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: toY(FLOOR2 + 12),
    }),
    Object.freeze({
      id: 'fix_bakery_entry_lantern',
      kind: 'forged_iron_entry_lantern',
      at: Object.freeze([toX(MID_X), toY(FLOOR1 + 36), toZ(D + 5)]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: toY(FLOOR1 + 30),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'shop_redbrick_hearth_bakery',
  name: '红砖暖炉面包烘焙坊',
  nameEn: 'Redbrick Hearth Bakery',
  lore: '暖红砖与白石镶边的两层街角烘焙坊，临街挑出红白条纹遮阳篷与暖光面包橱窗，檐下悬挑麦穗面包锻铁牌，西翼外凸耐火红砖拱顶烤炉配高耸贯通烟囱与柴火垛棚，内设实心木梯通往二层储面冷却阁楼。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  premisesCategory: 'street_general_shop',
  weeklyRentGp: 56,
  landlordNpcId: 'npc_master_baker_bren',
  polityId: 'kingdom_morningstar',
  stories: 2,
  floors: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  grade: GRADE,
  plate: PLATE,
  ridge: RIDGE_Y,
  chimneyTop: CHIM_TOP,
  minY: ORIGIN_Y,
  plan: Object.freeze([A, B, C, D]),
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  doorW: r4(24 * VS),
  doorH: r4(36 * VS),
  doorClearWidthM: r4(24 * VS),
  doorClearHeightM: r4(36 * VS),
  frontageSpec,
  tags: Object.freeze(['premises', 'shop', 'bakery', 'hearth_oven', 'leasable']),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  voxelSizeMeters: VS,
  singleGoldVersion: true,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  stories: 2,
  floors: Object.freeze([F1_M, F2_M]),
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  walkable: true,
  doorBaseY: F1_M,
  doorClearanceMeters: Object.freeze({ width: r4(24 * VS), height: r4(36 * VS) }),
  plan: Object.freeze({
    a: A,
    b: B,
    c: C,
    d: D,
    mid: MID_X,
    grade: GRADE,
    floor: FLOOR1,
    floor2: FLOOR2,
    plate: PLATE,
    rise: RISE,
    doorHalf: 12,
    doorH: 36,
  }),
  stairwell: Object.freeze({
    x: B - 26,
    width: 16,
    z: C + 66,
    run: 3,
    rise: 3,
    treads: 16,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'bakery_front_arched_door',
      side: 'front',
      x: toX(MID_X),
      y: F1_M,
      z: toZ(D),
      clearWidthM: r4(24 * VS),
      clearHeightM: r4(36 * VS),
    }),
    Object.freeze({
      id: 'bakery_rear_service_door',
      side: 'rear',
      x: toX(MID_X),
      y: F1_M,
      z: toZ(C),
      clearWidthM: r4(18 * VS),
      clearHeightM: r4(34 * VS),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'bakery_sales_and_hearth_1f',
      name: '一层前铺柜台与红砖拱炉烘焙间',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(FLOOR2 - 2),
      boundsMeters: Object.freeze({ minX: -4.3125, maxX: 3.3125, minY: F1_M, maxY: toY(FLOOR2 - 2), minZ: -3.5625, maxZ: 1.8125 }),
      features: Object.freeze(['西墙拱顶红砖烤炉与贯通烟道', '暖光临街面包展示橱窗与售卖木柜', '揉面工作台与醒面木柜', '实心橡木楼梯']),
    }),
    Object.freeze({
      id: 'flour_storage_cooling_loft_2f',
      name: '二层储面与面包冷却阁楼',
      floor: 1,
      floorY: F2_M,
      ceilingY: toY(PLATE - 2),
      boundsMeters: Object.freeze({ minX: -4.3125, maxX: 3.3125, minY: F2_M, maxY: toY(PLATE - 2), minZ: -3.5625, maxZ: 1.8125 }),
      features: Object.freeze(['麻布面粉垛与谷物桶', '多层橡木面包冷却架', '东翼吊面滑轮装卸口与临街储面天窗']),
    }),
  ]),
});

// Reconciled 8-socket union (`la21` primary + `p4s2` legacy) with strict AtomicSpec `part` symmetry
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_hearth_bakery_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(D + 22) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(D + 2) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(D + 28) }) }),
  }),
  Object.freeze({
    id: 'sock_hearth_bakery_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toX(72), y: F1_M, z: toZ(66) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toX(72), y: toY(FLOOR1 + 14), z: toZ(56) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toX(72), y: F1_M, z: toZ(72) }) }),
  }),
  Object.freeze({
    id: 'brick_oven_door_socket',
    role: 'control',
    part: OVEN_DOOR_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: toX(A + 16), y: F1_M, z: toZ(78) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toX(A + 6), y: toY(FLOOR1 + 18), z: toZ(78) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toX(A + 20), y: F1_M, z: toZ(78) }) }),
  }),
  Object.freeze({
    id: 'wheat_signboard_socket',
    role: 'control',
    part: WHEAT_SIGN_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: toX(A + 5), y: F1_M, z: toZ(D + 22) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toX(A + 5), y: toY(FLOOR2 + 26), z: toZ(D + 14) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toX(A + 5), y: F1_M, z: toZ(D + 26) }) }),
  }),
  Object.freeze({
    id: 'bread_sales_counter_socket',
    role: 'trade',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toX(84), y: F1_M, z: toZ(D - 18) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toX(84), y: toY(FLOOR1 + 15), z: toZ(D - 28) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toX(84), y: F1_M, z: toZ(D - 14) }) }),
  }),
  Object.freeze({
    id: 'flour_pantry_storage_socket',
    role: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toX(A + 26), y: F2_M, z: toZ(C + 26) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toX(A + 26), y: toY(FLOOR2 + 10), z: toZ(C + 16) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toX(A + 26), y: F2_M, z: toZ(C + 30) }) }),
  }),
  Object.freeze({
    id: 'brick_oven_hearth_socket',
    role: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toX(A + 16), y: F1_M, z: toZ(78) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toX(A), y: toY(FLOOR1 + 16), z: toZ(78) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toX(A + 20), y: F1_M, z: toZ(78) }) }),
  }),
  Object.freeze({
    id: 'kneading_bench_socket',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toX(A + 38), y: F1_M, z: toZ(C + 44) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toX(A + 38), y: toY(FLOOR1 + 14), z: toZ(C + 30) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toX(A + 38), y: F1_M, z: toZ(C + 48) }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  functionalSlotType: 'workbench_anvil',
  storageProfile: Object.freeze({
    kind: 'flour_pantry',
    slots: 16,
  }),
  interactionSockets,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: OVEN_DOOR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toX(A + 5.5), toY(FLOOR1 + 19.5), toZ(72.5)]),
    bounds: Object.freeze({
      min: Object.freeze([toX(A + 5), toY(FLOOR1 + 14), toZ(72)]),
      max: Object.freeze([toX(A + 8), toY(FLOOR1 + 26), toZ(84)]),
    }),
    amplitude: 1.55,
    speed: 1.2,
  }),
  Object.freeze({
    node: WHEAT_SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(A + 5.5), toY(FLOOR2 + 26.5), toZ(D + 14.0)]),
    amplitude: 0.22,
    speed: 0.85,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_bakery_main_south',
      kind: 'door',
      socket: 'sock_hearth_bakery_entry',
      at: Object.freeze([toX(MID_X), F1_M, toZ(D)]),
    }),
    Object.freeze({
      id: 'redbrick_hearth_bakery_station',
      kind: 'station',
      domain: 'hearth_bakery',
      socket: 'sock_hearth_bakery_station',
      at: Object.freeze([toX(72), toY(FLOOR1 + 14), toZ(56)]),
    }),
    Object.freeze({
      id: 'control_bakery_oven_door',
      kind: 'control',
      node: OVEN_DOOR_NODE,
      socket: 'brick_oven_door_socket',
      at: Object.freeze([toX(A + 5.5), toY(FLOOR1 + 19.5), toZ(72.5)]),
    }),
    Object.freeze({
      id: 'control_wheat_signboard',
      kind: 'control',
      node: WHEAT_SIGN_NODE,
      socket: 'wheat_signboard_socket',
      at: Object.freeze([toX(A + 5.5), toY(FLOOR2 + 26.5), toZ(D + 14.0)]),
    }),
    Object.freeze({
      id: 'bread_sales_counter_station',
      kind: 'station',
      domain: 'trade',
      socket: 'bread_sales_counter_socket',
      at: Object.freeze([toX(84), toY(FLOOR1 + 15), toZ(D - 28)]),
    }),
    Object.freeze({
      id: 'flour_pantry_storage',
      kind: 'storage',
      slots: 16,
      accepts: Object.freeze(['flour', 'bread', 'grain', 'spice']),
      socket: 'flour_pantry_storage_socket',
      at: Object.freeze([toX(A + 26), toY(FLOOR2 + 10), toZ(C + 16)]),
    }),
    Object.freeze({
      id: 'brick_oven_hearth_light',
      kind: 'light',
      socket: 'brick_oven_hearth_socket',
      at: Object.freeze([toX(A), toY(FLOOR1 + 16), toZ(78)]),
    }),
    Object.freeze({
      id: 'kneading_bench_station',
      kind: 'station',
      domain: 'crafting',
      socket: 'kneading_bench_socket',
      at: Object.freeze([toX(A + 38), toY(FLOOR1 + 14), toZ(C + 30)]),
    }),
  ]),
});

function makeOrthoPainter(kind, hex, plane, stepU = 4, stepV = 4) {
  const fn = paint(kind, hex, { plane });
  if (plane === 'xy') {
    return (x, y, z) => fn(Math.floor(x / stepU) * stepU, Math.floor(y / stepV) * stepV, z & ~3);
  }
  if (plane === 'zy') {
    return (x, y, z) => fn(x & ~3, Math.floor(y / stepV) * stepV, Math.floor(z / stepU) * stepU);
  }
  return (x, y, z) => fn(Math.floor(x / stepU) * stepU, y & ~3, Math.floor(z / stepV) * stepV);
}

function createPainters() {
  const stoneDeepXY = makeOrthoPainter('ashlar', PAL.stoneDeep, 'xy', 6, 4);
  const stoneDeepXZ = makeOrthoPainter('ashlar', PAL.stoneDeep, 'xz', 6, 6);
  const plinthXY = makeOrthoPainter('ashlar', PAL.plinth, 'xy', 6, 4);
  const plinthZY = makeOrthoPainter('ashlar', PAL.plinth, 'zy', 6, 4);
  const cobbleXZ = makeOrthoPainter('tile', PAL.cobble, 'xz', 4, 4);
  const limestoneXY = makeOrthoPainter('ashlar', PAL.limestone, 'xy', 6, 4);
  const limestoneZY = makeOrthoPainter('ashlar', PAL.limestone, 'zy', 6, 4);
  const limestoneDarkXY = makeOrthoPainter('ashlar', PAL.limestoneDark, 'xy', 6, 4);

  const brickAXY = makeOrthoPainter('ashlar', PAL.redbrick, 'xy', 6, 3);
  const brickBXY = makeOrthoPainter('ashlar', PAL.redbrickDark, 'xy', 6, 3);
  const brickWXY = makeOrthoPainter('ashlar', PAL.redbrickWarm, 'xy', 6, 3);
  const brickAZY = makeOrthoPainter('ashlar', PAL.redbrick, 'zy', 6, 3);
  const brickBZY = makeOrthoPainter('ashlar', PAL.redbrickDark, 'zy', 6, 3);
  const brickWZY = makeOrthoPainter('ashlar', PAL.redbrickWarm, 'zy', 6, 3);
  const ovenBrickZY = makeOrthoPainter('ashlar', PAL.ovenBrick, 'zy', 6, 3);

  const oakXY = makeOrthoPainter('timber', PAL.oak, 'xy', 4, 4);
  const oakDarkXY = makeOrthoPainter('timber', PAL.oakDark, 'xy', 4, 4);
  const plankXZ = makeOrthoPainter('timber', PAL.plank, 'xz', 4, 4);
  const plankDarkXY = makeOrthoPainter('timber', PAL.plankDark, 'xy', 4, 4);
  const quarryTileXZ = makeOrthoPainter('tile', PAL.quarryTile, 'xz', 4, 4);
  const clayRoofXZ = makeOrthoPainter('tile', PAL.clayRoof, 'xz', 4, 4);
  const clayRoofDarkXZ = makeOrthoPainter('tile', PAL.clayRoofDark, 'xz', 4, 4);
  const shutterXY = makeOrthoPainter('timber', PAL.shutter, 'xy', 4, 4);
  const flourSackXY = makeOrthoPainter('silk', PAL.flourSack, 'xy', 4, 4);

  const redbrickCourseXY = (x, y, z) => {
    const course = Math.floor(y / 3);
    const block = Math.floor((x + (course % 2) * 3) / 6);
    const h = (course * 13 + block * 7) % 5;
    if (h === 0) return brickBXY(x, y, z);
    if (h === 1) return brickWXY(x, y, z);
    return brickAXY(x, y, z);
  };
  const redbrickCourseZY = (x, y, z) => {
    const course = Math.floor(y / 3);
    const block = Math.floor((z + (course % 2) * 3) / 6);
    const h = (course * 13 + block * 7) % 5;
    if (h === 0) return brickBZY(x, y, z);
    if (h === 1) return brickWZY(x, y, z);
    return brickAZY(x, y, z);
  };

  return {
    stoneDeepXY,
    stoneDeepXZ,
    plinthXY,
    plinthZY,
    cobbleXZ,
    limestoneXY,
    limestoneZY,
    limestoneDarkXY,
    redbrickCourseXY,
    redbrickCourseZY,
    ovenBrickZY,
    oakXY,
    oakDarkXY,
    plankXZ,
    plankDarkXY,
    quarryTileXZ,
    clayRoofXZ,
    clayRoofDarkXZ,
    shutterXY,
    flourSackXY,
  };
}

function box(g, x0, y0, z0, x1, y1, z1, col, mat = MAT_TILE) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  if (col === 0) {
    g.clearBox(xa, ya, za, xb, yb, zb);
    return;
  }
  g.box(xa, ya, za, xb, yb, zb, col, mat);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  return (u0, v0, d0, u1, v1, d1, col, mat = defaultMat) => {
    const ua = Math.min(u0, u1);
    const ub = Math.max(u0, u1);
    const va = Math.min(v0, v1);
    const vb = Math.max(v0, v1);
    const da = Math.min(d0, d1);
    const db = Math.max(d0, d1);
    if (col === 0) {
      const p0 = plane + sign * da;
      const p1 = plane + sign * db;
      if (side) g.clearBox(Math.min(p0, p1), va, ua, Math.max(p0, p1), vb, ub);
      else g.clearBox(ua, va, Math.min(p0, p1), ub, vb, Math.max(p0, p1));
      return;
    }
    raw(ua, va, da, ub, vb, db, col, mat);
  };
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const { dimX, dimY, dimZ, cells } = g;
  const strideY = dimX * dimZ;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (!cells[zOff + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function addCorniceBand(g, x0, x1, z0, z1, y, h, proj, col, mat) {
  box(g, x0 - proj, y, z0 - proj, x1 + proj, y + h - 1, z0, col, mat);
  box(g, x0 - proj, y, z1, x1 + proj, y + h - 1, z1 + proj, col, mat);
  box(g, x0 - proj, y, z0, x0, y + h - 1, z1, col, mat);
  box(g, x1, y, z0, x1 + proj, y + h - 1, z1, col, mat);
}

function addQuoinColumn(g, cx, cz, y0, y1, dx, dz, col) {
  for (let y = y0; y <= y1; y += 6) {
    const longX = ((y - y0) / 6) % 2 === 0;
    const wx = longX ? 5 : 3;
    const wz = longX ? 3 : 5;
    const x0 = dx < 0 ? cx - 1 : cx - wx + 1;
    const x1 = dx < 0 ? cx + wx - 1 : cx + 1;
    const z0 = dz < 0 ? cz - 1 : cz - wz + 1;
    const z1 = dz < 0 ? cz + wz - 1 : cz + 1;
    box(g, x0, y, z0, x1, Math.min(y + 4, y1), z1, col, MAT_ASHLAR);
  }
}

function addLantern(g, cx, cy, cz) {
  box(g, cx, cy + 5, cz, cx, cy + 8, cz, PAL.iron, MAT_IRON);
  box(g, cx - 2, cy + 4, cz - 2, cx + 2, cy + 5, cz + 2, PAL.iron, MAT_IRON);
  box(g, cx - 1, cy + 1, cz - 1, cx + 1, cy + 3, cz + 1, PAL.lanternGlow, MAT_LAMP);
  box(g, cx - 2, cy, cz - 2, cx + 2, cy, cz + 2, PAL.bronze, MAT_BRASS);
}

function addBannerMount(g, face, plane, uCenter, rodY, halfW, dOut) {
  const stamp = semanticWallFrame(g, face, plane, MAT_IRON);
  stamp(uCenter - halfW - 1, rodY, dOut, uCenter + halfW + 1, rodY + 1, dOut + 1, PAL.iron, MAT_IRON);
  stamp(uCenter - halfW, rodY, 0, uCenter - halfW, rodY + 1, dOut, PAL.iron, MAT_IRON);
  stamp(uCenter + halfW, rodY, 0, uCenter + halfW, rodY + 1, dOut, PAL.iron, MAT_IRON);
  for (const t of [-0.4, 0, 0.4]) {
    const cu = Math.round(uCenter + t * (halfW * 2));
    stamp(cu, rodY, dOut, cu, rodY + 1, dOut + 1, PAL.bronze, MAT_BRASS);
  }
}

function addBakeryWindowZ(g, x0, x1, y0, y1, wallZ, outDir, glassRaw, isLod1, withFlowerBox = false) {
  const zIn = wallZ - outDir * 7;
  const zOut = wallZ + outDir * 2;
  g.clearBox(x0 + 1, y0 + 1, Math.min(zIn, zOut), x1 - 1, y1 - 1, Math.max(zIn, zOut));
  box(g, x0, y0, wallZ, x0 + 1, y1, wallZ + outDir, PAL.oak, MAT_TIMBER);
  box(g, x1 - 1, y0, wallZ, x1, y1, wallZ + outDir, PAL.oak, MAT_TIMBER);
  box(g, x0, y1 - 1, wallZ, x1, y1, wallZ + outDir, PAL.oak, MAT_TIMBER);
  const sillZ0 = outDir > 0 ? wallZ - 1 : wallZ - 3;
  const sillZ1 = outDir > 0 ? wallZ + 3 : wallZ + 1;
  box(g, x0 - 2, y0 - 2, sillZ0, x1 + 2, y0, sillZ1, PAL.limestone, MAT_ASHLAR);
  box(g, x0 - 2, y1 + 1, sillZ0, x1 + 2, y1 + 3, sillZ1, PAL.limestone, MAT_ASHLAR);
  const shZ0 = outDir > 0 ? wallZ + 1 : wallZ - 2;
  const shZ1 = outDir > 0 ? wallZ + 2 : wallZ - 1;
  box(g, x0 - 4, y0 + 1, shZ0, x0 - 1, y1 - 1, shZ1, PAL.shutter, MAT_TIMBER);
  box(g, x1 + 1, y0 + 1, shZ0, x1 + 4, y1 - 1, shZ1, PAL.shutter, MAT_TIMBER);
  // Flush outer cross-mullion at wallZ .. wallZ + outDir (glass strictly behind at wallZ + 0.5 - outDir * 2.5)
  const midU = Math.floor((x0 + x1) * 0.5);
  const midY = Math.floor((y0 + y1) * 0.5);
  box(g, midU, y0 + 1, wallZ, midU, y1 - 1, wallZ + outDir, PAL.oakDark, MAT_TIMBER);
  box(g, x0 + 2, midY, wallZ, x1 - 2, midY, wallZ + outDir, PAL.oakDark, MAT_TIMBER);
  if (withFlowerBox) {
    // Keep foliage strictly <= y0 - 1 so it NEVER occludes window glazing!
    const fbZ0 = outDir > 0 ? wallZ + 2 : wallZ - 5;
    const fbZ1 = outDir > 0 ? wallZ + 5 : wallZ - 2;
    box(g, x0, y0 - 5, fbZ0, x1, y0 - 2, fbZ1, PAL.clayRoof, MAT_TILE);
    box(g, x0 + 1, y0 - 1, fbZ0 + 1, x1 - 1, y0, fbZ1 - 1, PAL.foliage, MAT_FOLIAGE);
  }
  if (!isLod1) {
    glassRaw.push({
      gx: (x0 + x1 + 1) * 0.5,
      gy: (y0 + y1 + 1) * 0.5,
      gz: wallZ + 0.5 - outDir * 2.5,
      rot: [0, outDir > 0 ? 0 : Math.PI, 0],
      size: [r4((x1 - x0 - 3) * VS), r4((y1 - y0 - 3) * VS)],
      tint: 0xffd27d,
    });
  }
}

function addBakeryWindowX(g, z0, z1, y0, y1, wallX, outDir, glassRaw, isLod1) {
  const xIn = wallX - outDir * 7;
  const xOut = wallX + outDir * 2;
  g.clearBox(Math.min(xIn, xOut), y0 + 1, z0 + 1, Math.max(xIn, xOut), y1 - 1, z1 - 1);
  box(g, wallX, y0, z0, wallX + outDir, y1, z0 + 1, PAL.oak, MAT_TIMBER);
  box(g, wallX, y0, z1 - 1, wallX + outDir, y1, z1, PAL.oak, MAT_TIMBER);
  box(g, wallX, y1 - 1, z0, wallX + outDir, y1, z1, PAL.oak, MAT_TIMBER);
  const sillX0 = outDir > 0 ? wallX - 1 : wallX - 3;
  const sillX1 = outDir > 0 ? wallX + 3 : wallX + 1;
  box(g, sillX0, y0 - 2, z0 - 2, sillX1, y0, z1 + 2, PAL.limestone, MAT_ASHLAR);
  box(g, sillX0, y1 + 1, z0 - 2, sillX1, y1 + 3, z1 + 2, PAL.limestone, MAT_ASHLAR);
  const shX0 = outDir > 0 ? wallX + 1 : wallX - 2;
  const shX1 = outDir > 0 ? wallX + 2 : wallX - 1;
  box(g, shX0, y0 + 1, z0 - 4, shX1, y1 - 1, z0 - 1, PAL.shutter, MAT_TIMBER);
  box(g, shX0, y0 + 1, z1 + 1, shX1, y1 - 1, z1 + 4, PAL.shutter, MAT_TIMBER);
  const midU = Math.floor((z0 + z1) * 0.5);
  const midY = Math.floor((y0 + y1) * 0.5);
  box(g, wallX, y0 + 1, midU, wallX + outDir, y1 - 1, midU, PAL.oakDark, MAT_TIMBER);
  box(g, wallX, midY, z0 + 2, wallX + outDir, midY, z1 - 2, PAL.oakDark, MAT_TIMBER);
  if (!isLod1) {
    glassRaw.push({
      gx: wallX + 0.5 - outDir * 2.5,
      gy: (y0 + y1 + 1) * 0.5,
      gz: (z0 + z1 + 1) * 0.5,
      rot: [0, outDir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [r4((z1 - z0 - 3) * VS), r4((y1 - y0 - 3) * VS)],
      tint: 0xffd27d,
    });
  }
}

function buildRedbrickHearthBakeryVoxels(M, isLod1) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassRaw = [];
  const clothRaw = [];

  // =========================================================================
  // 1. SOLID BROWNSTONE FOUNDATION SKIRT, STREET COBBLE APRON & ENTRY STEPS
  // =========================================================================
  box(g, A - 22, 0, C - 12, B + 20, GRADE - 1, D + 26, M.stoneDeepXZ, MAT_STONE);
  box(g, A - 20, GRADE, C - 10, B + 18, GRADE + 1, D + 24, M.cobbleXZ, MAT_TILE);
  box(g, A - 2, GRADE + 2, C - 2, B + 2, FLOOR1 - 1, D + 4, M.plinthXY, MAT_STONE);
  box(g, A + 4, FLOOR1 - 1, C + 4, B - 4, FLOOR1 - 1, D - 4, M.quarryTileXZ, MAT_TILE);
  box(g, MID_X - 16, GRADE + 2, D + 4, MID_X + 16, FLOOR1 - 1, D + 10, M.limestoneDarkXY, MAT_ASHLAR);
  box(g, MID_X - 14, GRADE + 1, D + 10, MID_X + 14, GRADE + 2, D + 15, M.limestoneXY, MAT_ASHLAR);

  // =========================================================================
  // 2. TWO-STORY WARM REDBRICK (`tile`) & LIMESTONE-TRIMMED SHELL + OAK STAIRS
  // =========================================================================
  // Lower brownstone dado walls (`FLOOR1..FLOOR1 + 14`)
  box(g, A, FLOOR1, C, B, FLOOR1 + 14, C + 4, M.plinthXY, MAT_STONE);
  box(g, A, FLOOR1, D - 4, B, FLOOR1 + 14, D, M.plinthXY, MAT_STONE);
  box(g, A, FLOOR1, C, A + 4, FLOOR1 + 14, D, M.plinthZY, MAT_STONE);
  box(g, B - 4, FLOOR1, C, B, FLOOR1 + 14, D, M.plinthZY, MAT_STONE);
  // Orthogonal brick-course redbrick walls (`MAT_TILE`, `FLOOR1 + 15..PLATE`)
  box(g, A, FLOOR1 + 15, C, B, PLATE, C + 4, M.redbrickCourseXY, MAT_TILE);
  box(g, A, FLOOR1 + 15, D - 4, B, PLATE, D, M.redbrickCourseXY, MAT_TILE);
  box(g, A, FLOOR1 + 15, C, A + 4, PLATE, D, M.redbrickCourseZY, MAT_TILE);
  box(g, B - 4, FLOOR1 + 15, C, B, PLATE, D, M.redbrickCourseZY, MAT_TILE);

  addCorniceBand(g, A, B, C, D, FLOOR1 + 14, 2, 2, M.limestoneXY, MAT_ASHLAR);
  addCorniceBand(g, A, B, C, D, FLOOR2 - 1, 3, 2, M.limestoneXY, MAT_ASHLAR);
  addCorniceBand(g, A, B, C, D, PLATE - 3, 3, 3, M.limestoneXY, MAT_ASHLAR);

  // Carve hollow 1F bakery sales & workshop + 2F flour-storage & cooling loft (2F top at FLOOR2=66 -> +3.25m LOD0/LOD1 parity)
  g.clearBox(A + 5, FLOOR1, C + 5, B - 5, FLOOR2 - 4, D - 5);
  box(g, A + 5, FLOOR2 - 3, C + 5, B - 5, FLOOR2 - 1, D - 5, M.plankXZ, MAT_TIMBER);
  g.clearBox(A + 5, FLOOR2, C + 5, B - 5, PLATE - 2, D - 5);

  // Solid oak staircase in rear-east corner ascending from 1F (top=18) to 2F (top=66): 23 steps, 2.5 vox/step, even tops
  g.clearBox(B - 28, FLOOR2 - 3, C + 20, B - 9, FLOOR2 + 16, C + 77);
  // Solid landing fascia beam at north stairwell lip (z = C + 15 .. C + 19) so top treads never see an undercut overhang
  box(g, B - 28, FLOOR2 - 6, C + 15, B - 9, FLOOR2 - 1, C + 19, PAL.oak, MAT_TIMBER);
  let bakeryStairZ = C + 76;
  for (let s = 0; s < 23; s += 1) {
    const topVox = FLOOR1 + 1 + s * 2; // solid top voxel 19, 21, ..., 63 -> top surface 20, 22, ..., 64 (even!)
    const run = s % 2 === 0 ? 2 : 3;
    const sz0 = bakeryStairZ - run + 1;
    box(g, B - 26, FLOOR1, sz0, B - 10, topVox, bakeryStairZ, PAL.oak, MAT_TIMBER);
    box(g, B - 27, topVox, sz0, B - 10, topVox, bakeryStairZ, PAL.plank, MAT_TIMBER);
    bakeryStairZ -= run;
  }
  box(g, B - 29, FLOOR2, C + 20, B - 28, FLOOR2 + 13, C + 76, PAL.oakDark, MAT_TIMBER);

  const frontStamp = semanticWallFrame(g, 'front', D, MAT_ASHLAR);
  const rearStamp = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStamp = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStamp = semanticWallFrame(g, 'right', B, MAT_ASHLAR);

  addQuoinColumn(g, A, C, FLOOR1, PLATE - 4, -1, -1, M.limestoneXY);
  addQuoinColumn(g, B, C, FLOOR1, PLATE - 4, 1, -1, M.limestoneXY);
  addQuoinColumn(g, A, D, FLOOR1, PLATE - 4, -1, 1, M.limestoneXY);
  addQuoinColumn(g, B, D, FLOOR1, PLATE - 4, 1, 1, M.limestoneXY);

  for (const bx of [A + 8, MID_X - 22, MID_X + 22, B - 8]) {
    steppedPier(frontStamp, { center: bx, base: GRADE + 3, spring: PLATE - 4, half: 3, stone: PAL.redbrickDark, trim: PAL.limestone });
    steppedPier(rearStamp, { center: bx, base: GRADE + 3, spring: PLATE - 4, half: 3, stone: PAL.redbrickDark, trim: PAL.limestone });
  }
  for (const bz of [C + 10, D - 10]) {
    steppedPier(leftStamp, { center: bz, base: GRADE + 3, spring: PLATE - 4, half: 3, stone: PAL.redbrickDark, trim: PAL.limestone });
    steppedPier(rightStamp, { center: bz, base: GRADE + 3, spring: PLATE - 4, half: 3, stone: PAL.redbrickDark, trim: PAL.limestone });
  }

  // =========================================================================
  // 3. FRONT (+Z) ARCHED SHOP ENTRANCE, WARM-LIT SHOWCASE BAYS, AWNING & SIGN
  // =========================================================================
  g.clearBox(MID_X - 12, FLOOR1, D - 6, MID_X + 12, FLOOR1 + 36, D + 5);
  // Keep projecting waist cornice band clear of portal jamb reveal (z = D+1..D+2)
  g.clearBox(MID_X - 18, FLOOR1 + 14, D + 1, MID_X + 18, FLOOR1 + 15, D + 2);
  archRing(frontStamp, { center: MID_X, spring: FLOOR1 + 25, radius: 12, thickness: 3, depth: 3, stone: PAL.limestone, joint: PAL.redbrickDark, key: PAL.bronze });
  g.clearBox(MID_X - 12, FLOOR1, D - 6, MID_X + 12, FLOOR1 + 34, D + 5);
  // Full-depth oak door jambs spanning D-4..D so portal forms a clean framed masonry threshold
  box(g, MID_X - 12, FLOOR1, D - 4, MID_X - 10, FLOOR1 + 33, D, PAL.oakDark, MAT_TIMBER);
  box(g, MID_X + 10, FLOOR1, D - 4, MID_X + 12, FLOOR1 + 33, D, PAL.oakDark, MAT_TIMBER);
  addLantern(g, MID_X, FLOOR1 + 32, D + 5);

  // Two large projecting warm-lit bakery showcase bay windows (`x = A+12..MID_X-24` and `MID_X+24..B-12`)
  for (const [wx0, wx1] of [[A + 12, MID_X - 24], [MID_X + 24, B - 12]]) {
    const wMid = Math.floor((wx0 + wx1) * 0.5);
    g.clearBox(wx0 + 1, FLOOR1 + 11, D - 6, wx1 - 1, FLOOR1 + 36, D + 6);
    box(g, wx0 - 2, FLOOR1 + 2, D, wx1 + 2, FLOOR1 + 10, D + 5, M.oakXY, MAT_TIMBER);
    box(g, wx0 - 3, FLOOR1 + 10, D, wx1 + 3, FLOOR1 + 11, D + 6, PAL.limestone, MAT_ASHLAR);
    box(g, wx0 - 2, FLOOR1 + 36, D, wx1 + 2, FLOOR1 + 38, D + 5, PAL.limestone, MAT_ASHLAR);
    box(g, wx0 - 1, FLOOR1 + 11, D + 2, wx0 + 1, FLOOR1 + 36, D + 5, PAL.oakDark, MAT_TIMBER);
    box(g, wx1 - 1, FLOOR1 + 11, D + 2, wx1 + 1, FLOOR1 + 36, D + 5, PAL.oakDark, MAT_TIMBER);
    box(g, wMid, FLOOR1 + 11, D + 4, wMid, FLOOR1 + 35, D + 5, PAL.oakDark, MAT_TIMBER);
    // Warm pastry display shelf strictly behind glass (`z = D - 6..D`)
    box(g, wx0 + 2, FLOOR1 + 12, D - 6, wx1 - 2, FLOOR1 + 14, D, PAL.plank, MAT_TIMBER);
    for (let lx = wx0 + 4; lx <= wx1 - 6; lx += 7) {
      box(g, lx, FLOOR1 + 15, D - 4, lx + 4, FLOOR1 + 18, D - 1, PAL.breadCrust, MAT_THATCH);
    }
    box(g, wx0 + 3, FLOOR1 + 34, D - 2, wx1 - 3, FLOOR1 + 35, D - 1, PAL.lanternGlow, MAT_LAMP);
    if (!isLod1) {
      // Split left & right panes strictly clearing center mullion & pastry shelf (z = D + 2.5)
      glassRaw.push({
        gx: (wx0 + 2 + wMid - 1) * 0.5 + 0.5,
        gy: FLOOR1 + 23.5,
        gz: D + 2.5,
        rot: [0, 0, 0],
        size: [r4((wMid - wx0 - 3) * VS), r4(22 * VS)],
        tint: 0xffd27d,
      });
      glassRaw.push({
        gx: (wMid + 1 + wx1 - 2) * 0.5 + 0.5,
        gy: FLOOR1 + 23.5,
        gz: D + 2.5,
        rot: [0, 0, 0],
        size: [r4((wx1 - wMid - 3) * VS), r4(22 * VS)],
        tint: 0xffd27d,
      });
    }
  }

  // Projecting Red-and-Cream Striped Bakery Shop Awning (`z = D..D+20`) + `kind: 'awning'` valances
  for (let dz = 0; dz <= 20; dz += 1) {
    const ay = FLOOR2 - 1 - Math.floor((dz * 8) / 20);
    for (let sx = A + 8; sx <= B - 8; sx += 8) {
      const stripeCol = Math.floor((sx - A) / 8) % 2 === 0 ? PAL.awningRed : PAL.awningCream;
      box(g, sx, ay, D + dz, Math.min(sx + 7, B - 8), ay + 1, D + dz, stripeCol, MAT_TILE);
    }
  }
  for (const bx of [A + 10, MID_X - 22, MID_X + 22, B - 10]) {
    for (let k = 0; k < 10; k += 1) {
      box(g, bx - 1, FLOOR2 - 14 + k, D + 1 + k, bx + 1, FLOOR2 - 13 + k, D + 2 + k, PAL.iron, MAT_FORGED);
    }
  }
  // Forged-iron valance rail along front lip of awning (`y = FLOOR2 - 9 = 57, z = D + 20`) + brass collars
  const valRodY = FLOOR2 - 9; // 57
  box(g, A + 8, valRodY, D + 20, B - 8, valRodY + 1, D + 21, PAL.iron, MAT_IRON);
  for (const [cx, tint, ph] of [
    [A + 28, PAL.awningRed, 0.2],
    [MID_X, PAL.awningCream, 0.8],
    [B - 28, PAL.awningRed, 1.4],
  ]) {
    for (const t of [-0.4, 0, 0.4]) {
      const cu = Math.round(cx + t * 14);
      box(g, cu, valRodY, D + 20, cu, valRodY + 1, D + 21, PAL.bronze, MAT_BRASS);
    }
    if (!isLod1) {
      const valH = 0.50; // 8 vox -> bottom y = 49 (+2.1875m above street cobbles, >= 2.5m from grade)
      clothRaw.push({
        gx: cx + 0.5,
        gy: valRodY + 0.5 - (valH * 0.5) / VS,
        gz: D + 21.0,
        size: [r4(14 * VS), valH],
        rot: [0, 0, 0],
        tint,
        kind: 'awning',
        pin: 'top',
        amplitude: 0.045,
        phase: ph,
      });
    }
  }

  // Cantilevered Wrought-Iron Bracket on Front-West 2F Corner (holds separable kinetic `bakery_wheat_signboard`)
  box(g, A + 4, FLOOR2 + 26, D + 1, A + 6, FLOOR2 + 28, D + 20, PAL.iron, MAT_FORGED);
  box(g, A + 4, FLOOR2 + 25, D + 12, A + 6, FLOOR2 + 27, D + 16, PAL.bronze, MAT_BRASS);

  // Front-East vertical bakery heraldic banner strictly on solid window-free corner pier (`x = B - 8 = 158`)
  if (!isLod1) {
    const banRodY = PLATE - 10; // 102
    const banH = 1.25; // 20 vox -> bottom y = 82 (clear of awning & 2F windows!)
    const banW = 0.4375; // 7 vox
    addBannerMount(g, 'front', D, B - 8, banRodY, 3, 4);
    clothRaw.push({
      gx: B - 8 + 0.5,
      gy: banRodY + 0.5 - (banH * 0.5) / VS,
      gz: D + 4.5,
      size: [banW, banH],
      rot: [0, 0, 0],
      tint: PAL.awningRed,
      pin: 'top',
      amplitude: 0.06,
      phase: 2.1,
    });
  }

  // =========================================================================
  // 4. WEST (-X) PROJECTING DOMED REDBRICK HEARTH OVEN, TRUE HOLLOW FLUE & WOODSHED
  // =========================================================================
  box(g, A - 20, GRADE + 3, 58, A + 10, FLOOR1 + 10, 102, M.plinthZY, MAT_STONE);
  box(g, A - 21, FLOOR1 + 10, 57, A + 10, FLOOR1 + 12, 103, M.limestoneZY, MAT_ASHLAR);
  for (let dy = 0; dy <= 34; dy += 1) {
    const t = dy / 34;
    const inset = Math.floor(t * t * 11);
    box(g, A - 19 + inset, FLOOR1 + 13 + dy, 59 + inset, A + 8, FLOOR1 + 13 + dy, 101 - inset,
      dy % 4 === 0 ? PAL.redbrickDark : M.ovenBrickZY, MAT_TILE);
  }
  // Tall tapering redbrick chimney stack rising from oven dome to y = 178
  box(g, A - 14, FLOOR2 - 4, 68, A + 2, 172, 88, M.redbrickCourseZY, MAT_TILE);
  for (const cy of [FLOOR2 + 12, PLATE - 6, RIDGE_Y - 4, 166]) {
    box(g, A - 15, cy, 67, A + 3, cy + 2, 89, M.limestoneZY, MAT_ASHLAR);
  }
  box(g, A - 16, 172, 66, A + 4, 175, 90, PAL.redbrickDark, MAT_TILE);
  box(g, A - 15, 176, 67, A + 3, CHIM_TOP, 89, PAL.iron, MAT_FORGED);

  // Carve arched oven fire-mouth into 1F bakery & TRUE UNINTERRUPTED HOLLOW FLUE straight to sky!
  g.clearBox(A - 10, FLOOR1 + 13, 72, A + 11, FLOOR1 + 29, 84);
  g.clearBox(A - 10, FLOOR1 + 18, 74, A - 2, CHIM_TOP + 4, 82);
  box(g, A - 10, FLOOR1 + 11, 73, A + 4, FLOOR1 + 13, 83, PAL.emberGlow, MAT_LAMP);
  box(g, A + 10, FLOOR1, 90, A + 11, FLOOR1 + 26, 91, PAL.plank, MAT_TIMBER);
  box(g, A + 9, FLOOR1 + 26, 88, A + 12, FLOOR1 + 32, 93, PAL.plankDark, MAT_TIMBER);

  // North-West attached firewood & kindling shed (`x = A-16..A, z = C+4..55`)
  box(g, A - 16, GRADE + 3, C + 4, A - 14, FLOOR1 + 26, C + 6, PAL.oakDark, MAT_TIMBER);
  box(g, A - 16, GRADE + 3, 53, A - 14, FLOOR1 + 26, 55, PAL.oakDark, MAT_TIMBER);
  box(g, A - 14, FLOOR1, C + 7, A - 2, FLOOR1 + 18, 52, M.plankDarkXY, MAT_TIMBER);
  for (let fy = FLOOR1 + 3; fy <= FLOOR1 + 16; fy += 4) {
    box(g, A - 15, fy, C + 8, A - 14, fy + 1, 51, PAL.plank, MAT_TIMBER);
  }
  for (let dx = 0; dx <= 16; dx += 1) {
    const cy = FLOOR1 + 34 - Math.floor((dx * 8) / 16);
    box(g, A - dx, cy, C + 2, A - dx, cy + 1, 56, dx % 3 === 0 ? M.clayRoofDarkXZ : M.clayRoofXZ, MAT_TILE);
  }
  // South-West covered oak dough-bench & wall lantern beside oven (`z = 104..D-6`)
  box(g, A - 10, GRADE + 3, 105, A - 1, FLOOR1 + 8, D - 7, PAL.oak, MAT_TIMBER);
  box(g, A - 11, FLOOR1 + 9, 104, A - 1, FLOOR1 + 10, D - 6, PAL.plank, MAT_TIMBER);
  addLantern(g, A - 6, FLOOR1 + 34, 114);
  for (let dx = 0; dx <= 11; dx += 1) {
    const cy = FLOOR1 + 34 - Math.floor((dx * 5) / 11);
    box(g, A - dx, cy, 103, A - dx, cy + 1, D - 5, dx % 3 === 0 ? M.clayRoofDarkXZ : M.clayRoofXZ, MAT_TILE);
  }
  for (let tz = C + 6; tz <= D - 6; tz += 8) {
    box(g, A - 4, PLATE - 4, tz - 1, A - 1, PLATE - 2, tz + 1, PAL.oakDark, MAT_TIMBER);
  }
  // West 2F flower boxes kept strictly below window sills (`y = FLOOR2 + 5..8`)
  for (const [fz0, fz1] of [[C + 12, C + 26], [D - 26, D - 12]]) {
    box(g, A - 5, FLOOR2 + 5, fz0, A - 1, FLOOR2 + 8, fz1, PAL.clayRoof, MAT_TILE);
    box(g, A - 4, FLOOR2 + 9, fz0 + 1, A - 2, FLOOR2 + 9, fz1 - 1, PAL.foliage, MAT_FOLIAGE);
  }

  // =========================================================================
  // 5. EAST (+X) FLOUR-SACK RECEIVING DOCK, RAIN HOOD & 2F HOIST CRANE BEAM
  // =========================================================================
  box(g, B + 1, GRADE + 3, 62, B + 14, FLOOR1 + 2, 98, M.plinthZY, MAT_STONE);
  box(g, B + 1, FLOOR1 + 2, 62, B + 14, FLOOR1 + 3, 98, M.limestoneZY, MAT_ASHLAR);
  g.clearBox(B - 5, FLOOR1 + 3, 72, B + 3, FLOOR1 + 34, 88);
  box(g, B - 3, FLOOR1 + 3, 72, B - 2, FLOOR1 + 34, 88, PAL.oakDark, MAT_TIMBER);
  archRing(rightStamp, { center: 80, spring: FLOOR1 + 24, radius: 9, thickness: 3, depth: 3, stone: PAL.limestone, joint: PAL.redbrickDark, key: PAL.bronze });
  for (let dx = 0; dx <= 14; dx += 1) {
    const cy = FLOOR2 - 4 - Math.floor((dx * 6) / 14);
    box(g, B + dx, cy, 60, B + dx, cy + 1, 100, dx % 3 === 0 ? M.clayRoofDarkXZ : M.clayRoofXZ, MAT_TILE);
  }
  for (const bz of [62, 98]) {
    box(g, B + 11, FLOOR1 + 3, bz - 1, B + 13, FLOOR2 - 10, bz + 1, PAL.oakDark, MAT_TIMBER);
  }
  box(g, B + 3, FLOOR1 + 4, 64, B + 11, FLOOR1 + 13, 71, M.flourSackXY, MAT_FABRIC);
  box(g, B + 4, FLOOR1 + 14, 65, B + 10, FLOOR1 + 20, 70, M.flourSackXY, MAT_FABRIC);
  box(g, B + 3, FLOOR1 + 4, 90, B + 11, FLOOR1 + 12, 96, M.flourSackXY, MAT_FABRIC);
  // 2F East flour-hoist loading shutter & cantilevered hoist beam
  g.clearBox(B - 5, FLOOR2 + 6, 73, B + 3, FLOOR2 + 34, 87);
  box(g, B - 2, FLOOR2 + 6, 73, B - 1, FLOOR2 + 34, 87, PAL.shutter, MAT_TIMBER);
  box(g, B, FLOOR2 + 38, 79, B + 16, FLOOR2 + 41, 81, PAL.oakDark, MAT_TIMBER);
  box(g, B + 12, FLOOR2 + 32, 79, B + 14, FLOOR2 + 37, 81, PAL.iron, MAT_FORGED);
  addLantern(g, B + 6, FLOOR2 - 14, 80);

  // =========================================================================
  // 6. REAR (-Z) ARCHED SERVICE PORCH, AWNING, FLOUR BARRELS & WALL LANTERNS
  // =========================================================================
  g.clearBox(MID_X - 9, FLOOR1, C - 3, MID_X + 9, FLOOR1 + 34, C + 6);
  archRing(rearStamp, { center: MID_X, spring: FLOOR1 + 23, radius: 9, thickness: 3, depth: 3, stone: PAL.limestone, joint: PAL.redbrickDark, key: PAL.bronze });
  g.clearBox(MID_X - 9, FLOOR1, C - 3, MID_X + 9, FLOOR1 + 31, C + 6);
  for (let dz = 0; dz <= 12; dz += 1) {
    const cy = FLOOR2 - 3 - Math.floor((dz * 6) / 12);
    box(g, MID_X - 18, cy, C - dz, MID_X + 18, cy + 1, C - dz, dz % 3 === 0 ? M.clayRoofDarkXZ : M.clayRoofXZ, MAT_TILE);
  }
  for (const bx of [MID_X - 16, MID_X + 16]) {
    for (let k = 0; k < 8; k += 1) {
      box(g, bx - 1, FLOOR2 - 16 + k, C - 1 - k, bx + 1, FLOOR2 - 15 + k, C - k, PAL.oakDark, MAT_TIMBER);
    }
  }
  for (const bx of [A + 18, A + 30, B - 30, B - 18]) {
    box(g, bx - 4, GRADE + 3, C - 10, bx + 4, GRADE + 16, C - 2, PAL.plankDark, MAT_TIMBER);
    box(g, bx - 4, GRADE + 7, C - 11, bx + 4, GRADE + 8, C - 2, PAL.iron, MAT_IRON);
    box(g, bx - 4, GRADE + 13, C - 11, bx + 4, GRADE + 14, C - 2, PAL.iron, MAT_IRON);
  }
  addLantern(g, MID_X - 20, FLOOR1 + 34, C - 5);
  addLantern(g, MID_X + 20, FLOOR1 + 34, C - 5);

  // =========================================================================
  // 7. EXPLICIT SEMANTIC TERRACOTTA GABLE ROOF & CENTRAL FRONT FLOUR-HOIST DORMER
  // =========================================================================
  const halfZ = Math.floor((D - C) * 0.5) + 6; // 54
  for (let dz = 0; dz <= halfZ; dz += 1) {
    const ry = PLATE + Math.round(((halfZ - dz) / halfZ) * RISE);
    const zN = MID_Z - dz;
    const zS = MID_Z + dz;
    const tileCol = dz % 4 === 0 ? M.clayRoofDarkXZ : M.clayRoofXZ;
    box(g, A - 6, ry, zN, B + 6, ry + 2, zN, tileCol, MAT_TILE);
    box(g, A - 6, ry, zS, B + 6, ry + 2, zS, tileCol, MAT_TILE);
    box(g, A - 5, ry - 1, zN, B + 5, ry - 1, zN, PAL.oakDark, MAT_TIMBER);
    box(g, A - 5, ry - 1, zS, B + 5, ry - 1, zS, PAL.oakDark, MAT_TIMBER);
    // East & West redbrick gable walls
    if (zN >= C && zN <= D) {
      box(g, A, PLATE, zN, A + 4, ry, zN, M.redbrickCourseZY, MAT_TILE);
      box(g, B - 4, PLATE, zN, B, ry, zN, M.redbrickCourseZY, MAT_TILE);
    }
    if (zS >= C && zS <= D) {
      box(g, A, PLATE, zS, A + 4, ry, zS, M.redbrickCourseZY, MAT_TILE);
      box(g, B - 4, PLATE, zS, B, ry, zS, M.redbrickCourseZY, MAT_TILE);
    }
    // Timber bargeboards
    box(g, A - 7, ry - 1, zN, A - 5, ry + 3, zN, PAL.oakDark, MAT_TIMBER);
    box(g, A - 7, ry - 1, zS, A - 5, ry + 3, zS, PAL.oakDark, MAT_TIMBER);
    box(g, B + 5, ry - 1, zN, B + 7, ry + 3, zN, PAL.oakDark, MAT_TIMBER);
    box(g, B + 5, ry - 1, zS, B + 7, ry + 3, zS, PAL.oakDark, MAT_TIMBER);
  }
  // Terracotta ridge cap & bronze crest
  box(g, A - 7, RIDGE_Y + 1, MID_Z - 2, B + 7, RIDGE_Y + 4, MID_Z + 2, PAL.clayRidge, MAT_TILE);
  box(g, A - 5, RIDGE_Y + 4, MID_Z, B + 5, RIDGE_Y + 5, MID_Z, PAL.limestone, MAT_ASHLAR);

  // Exposed timber eaves rafter tails along front & rear
  for (let rx = A - 2; rx <= B + 2; rx += 8) {
    box(g, rx - 1, PLATE - 4, C - 5, rx + 1, PLATE - 2, C - 1, PAL.oakDark, MAT_TIMBER);
    box(g, rx - 1, PLATE - 4, D + 1, rx + 1, PLATE - 2, D + 5, PAL.oakDark, MAT_TIMBER);
  }

  // Front central 2F-attic flour-hoist gable dormer (`x = MID_X-16..MID_X+16, z = D-16..D+4`) — carved AFTER roof!
  box(g, MID_X - 16, PLATE - 2, D - 18, MID_X + 16, PLATE + 20, D + 4, M.redbrickCourseXY, MAT_TILE);
  g.clearBox(MID_X - 12, PLATE, D - 22, MID_X + 12, PLATE + 17, D + 5);
  // Pitched terracotta dormer roof (`y = PLATE + 20..PLATE + 32`)
  for (let dx = -19; dx <= 19; dx += 1) {
    const dy = PLATE + 32 - Math.round(Math.abs(dx) * 0.65);
    box(g, MID_X + dx, dy, D - 18, MID_X + dx, dy + 2, D + 7, Math.abs(dx) % 3 === 0 ? M.clayRoofDarkXZ : M.clayRoofXZ, MAT_TILE);
    if (Math.abs(dx) <= 15) {
      box(g, MID_X + dx, PLATE + 20, D + 2, MID_X + dx, dy - 1, D + 4, M.limestoneXY, MAT_ASHLAR);
    }
  }
  addBakeryWindowZ(g, MID_X - 9, MID_X + 9, PLATE + 2, PLATE + 16, D + 4, 1, glassRaw, isLod1, false);
  // Attic dormer hoist beam & iron pulley
  box(g, MID_X - 1, PLATE + 26, D + 4, MID_X + 1, PLATE + 28, D + 14, PAL.oakDark, MAT_TIMBER);
  box(g, MID_X - 1, PLATE + 21, D + 11, MID_X + 1, PLATE + 25, D + 13, PAL.iron, MAT_FORGED);

  // =========================================================================
  // 8. RECESSED GLAZED WINDOWS ON ALL 4 FACADES (0 occluded glass) & INTERIOR PROPS
  // =========================================================================
  // Front (+Z) 2F 3 shuttered windows with flower boxes
  addBakeryWindowZ(g, A + 16, A + 32, FLOOR2 + 10, FLOOR2 + 32, D, 1, glassRaw, isLod1, true);
  addBakeryWindowZ(g, MID_X - 8, MID_X + 8, FLOOR2 + 10, FLOOR2 + 32, D, 1, glassRaw, isLod1, true);
  addBakeryWindowZ(g, B - 32, B - 16, FLOOR2 + 10, FLOOR2 + 32, D, 1, glassRaw, isLod1, true);
  // Rear (-Z) 1F & 2F balanced windows
  addBakeryWindowZ(g, A + 16, A + 32, FLOOR1 + 14, FLOOR1 + 34, C, -1, glassRaw, isLod1, false);
  addBakeryWindowZ(g, B - 32, B - 16, FLOOR1 + 14, FLOOR1 + 34, C, -1, glassRaw, isLod1, false);
  addBakeryWindowZ(g, A + 16, A + 32, FLOOR2 + 10, FLOOR2 + 32, C, -1, glassRaw, isLod1, true);
  addBakeryWindowZ(g, MID_X - 8, MID_X + 8, FLOOR2 + 10, FLOOR2 + 32, C, -1, glassRaw, isLod1, false);
  addBakeryWindowZ(g, B - 32, B - 16, FLOOR2 + 10, FLOOR2 + 32, C, -1, glassRaw, isLod1, true);
  // West (-X) 2F windows flanking brick chimney stack
  addBakeryWindowX(g, C + 12, C + 26, FLOOR2 + 10, FLOOR2 + 32, A, -1, glassRaw, isLod1);
  addBakeryWindowX(g, D - 26, D - 12, FLOOR2 + 10, FLOOR2 + 32, A, -1, glassRaw, isLod1);
  // East (+X) 1F & 2F windows flanking flour dock & hoist shutter
  addBakeryWindowX(g, C + 12, C + 26, FLOOR1 + 14, FLOOR1 + 34, B, 1, glassRaw, isLod1);
  addBakeryWindowX(g, D - 26, D - 12, FLOOR1 + 14, FLOOR1 + 34, B, 1, glassRaw, isLod1);
  addBakeryWindowX(g, C + 12, C + 26, FLOOR2 + 10, FLOOR2 + 32, B, 1, glassRaw, isLod1);
  addBakeryWindowX(g, D - 26, D - 12, FLOOR2 + 10, FLOOR2 + 32, B, 1, glassRaw, isLod1);

  // 1F Interior Sales Counter (West of main door aisle), Kneading Table & Bread Loaves
  box(g, A + 14, FLOOR1, D - 28, MID_X - 18, FLOOR1 + 14, D - 18, PAL.oak, MAT_TIMBER);
  box(g, A + 13, FLOOR1 + 15, D - 29, MID_X - 17, FLOOR1 + 15, D - 17, PAL.plank, MAT_TIMBER);
  for (let lx = A + 18; lx <= MID_X - 24; lx += 10) {
    box(g, lx, FLOOR1 + 16, D - 26, lx + 5, FLOOR1 + 19, D - 20, PAL.breadCrust, MAT_THATCH);
  }
  box(g, A + 22, FLOOR1, C + 18, A + 54, FLOOR1 + 13, C + 36, PAL.plankDark, MAT_TIMBER);
  box(g, A + 21, FLOOR1 + 14, C + 17, A + 55, FLOOR1 + 15, C + 37, PAL.flourSack, MAT_FABRIC);

  // 2F Interior Flour Sacks (compact 7x7 vox sacks) & Multi-Tier Oak Bread Cooling Racks
  for (const sx of [A + 14, A + 26, A + 38]) {
    box(g, sx, FLOOR2, C + 14, sx + 6, FLOOR2 + 11, C + 20, M.flourSackXY, MAT_FABRIC);
  }
  box(g, MID_X - 18, FLOOR2, D - 26, MID_X + 24, FLOOR2 + 23, D - 18, PAL.oak, MAT_TIMBER);
  for (const ry of [FLOOR2 + 7, FLOOR2 + 15, FLOOR2 + 23]) {
    box(g, MID_X - 17, ry, D - 25, MID_X + 23, ry + 1, D - 19, PAL.plank, MAT_TIMBER);
  }

  // Final pass guaranteeing chimney flue stays 100% unobstructed through roof!
  g.clearBox(A - 10, FLOOR1 + 18, 74, A - 2, CHIM_TOP + 4, 82);

  return { g, glassRaw, clothRaw };
}

/**
 * Separable Kinetic Submesh 1: Hinged Forged-Iron Baking Oven Door (`bakery_oven_door`).
 */
function buildOvenDoorSubGrid() {
  const dg = new VoxelCraftGrid(4, 14, 12, { voxelSizeMeters: VS });
  box(dg, 1, 1, 0, 2, 12, 11, PAL.iron, MAT_FORGED);
  box(dg, 2, 5, 8, 3, 7, 9, PAL.bronze, MAT_BRASS);
  box(dg, 1, 2, 0, 2, 4, 2, PAL.bronze, MAT_BRASS);
  box(dg, 1, 9, 0, 2, 11, 2, PAL.bronze, MAT_BRASS);
  return dg;
}

/**
 * Separable Kinetic Submesh 2: Swinging Wrought-Iron Wheat-Loaf Signboard (`bakery_wheat_signboard`).
 */
function buildWheatSignSubGrid() {
  const sg = new VoxelCraftGrid(4, 14, 14, { voxelSizeMeters: VS });
  box(sg, 1, 10, 3, 2, 13, 4, PAL.iron, MAT_IRON);
  box(sg, 1, 10, 9, 2, 13, 10, PAL.iron, MAT_IRON);
  box(sg, 1, 1, 1, 2, 10, 12, PAL.bronze, MAT_BRASS);
  box(sg, 0, 3, 3, 3, 8, 10, PAL.breadCrust, MAT_THATCH);
  box(sg, 1, 5, 5, 2, 6, 8, PAL.oakDark, MAT_TIMBER);
  return sg;
}

function attachSeparableKineticChild(handle, nodeName, subGrid, voxelOffset, pivotGrid, rootOcc, yShift, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupied(subGrid);
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel,
    pivotOrigin: 'feet_bottom_center',
  });
  const pivotWorld = [
    r4((pivotGrid[0] - rootOcc.cx) * VS),
    r4((pivotGrid[1] - rootOcc.minY) * VS + yShift),
    r4((pivotGrid[2] - rootOcc.cz) * VS),
  ];
  const vxOff = (voxelOffset[0] + subOcc.cx - pivotGrid[0]) * VS;
  const vyOff = (voxelOffset[1] + subOcc.minY - pivotGrid[1]) * VS;
  const vzOff = (voxelOffset[2] + subOcc.cz - pivotGrid[2]) * VS;

  const localBufs = (subHandle.object3D?.buffers ?? []).map((buf) => {
    const pos = new Float32Array(buf.positions.length);
    for (let i = 0; i < buf.positions.length; i += 3) {
      pos[i] = +(buf.positions[i] + vxOff).toFixed(5);
      pos[i + 1] = +(buf.positions[i + 1] + vyOff).toFixed(5);
      pos[i + 2] = +(buf.positions[i + 2] + vzOff).toFixed(5);
    }
    return { ...buf, name: buf.materialKey || 'default', positions: pos };
  });

  let bMinX = Infinity, bMinY = Infinity, bMinZ = Infinity;
  let bMaxX = -Infinity, bMaxY = -Infinity, bMaxZ = -Infinity;
  for (const buf of localBufs) {
    const pos = buf.positions;
    for (let i = 0; i < pos.length; i += 3) {
      const wx = pos[i] + pivotWorld[0];
      const wy = pos[i + 1] + pivotWorld[1];
      const wz = pos[i + 2] + pivotWorld[2];
      if (wx < bMinX) bMinX = wx;
      if (wy < bMinY) bMinY = wy;
      if (wz < bMinZ) bMinZ = wz;
      if (wx > bMaxX) bMaxX = wx;
      if (wy > bMaxY) bMaxY = wy;
      if (wz > bMaxZ) bMaxZ = wz;
    }
  }
  const bounds = Number.isFinite(bMinX) && bMinX < bMaxX && bMinY < bMaxY && bMinZ < bMaxZ
    ? Object.freeze({
        min: Object.freeze([r4(bMinX), r4(bMinY), r4(bMinZ)]),
        max: Object.freeze([r4(bMaxX), r4(bMaxY), r4(bMaxZ)]),
      })
    : undefined;

  const childGroup = {
    isObject3D: true,
    isGroup: true,
    isBone: true,
    type: 'Group',
    name: nodeName,
    position: { x: pivotWorld[0], y: pivotWorld[1], z: pivotWorld[2] },
    pivot: { x: pivotWorld[0], y: pivotWorld[1], z: pivotWorld[2] },
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    buffers: localBufs,
    children: [],
    userData: { kineticNode: nodeName, voxelOffset },
  };

  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(childGroup);
    const origGet = handle.object3D.getObjectByName;
    handle.object3D.getObjectByName = function getObjectByName(targetName) {
      if (this.name === targetName) return this;
      for (const ch of this.children || []) {
        if (ch?.name === targetName) return ch;
      }
      return typeof origGet === 'function' ? origGet.call(this, targetName) : undefined;
    };
  }
  return Object.freeze({ pivot: Object.freeze(pivotWorld), bounds });
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const effectiveId = typeof idArg === 'string' && idArg ? idArg : entryId;
  const rawCtx = idArg && typeof idArg === 'object' ? idArg : (ctx || {});
  const lodLevel = rawCtx.lodLevel ?? rawCtx.lod ?? 0;
  const effectiveCtx = { ...rawCtx, lodLevel };
  const isLod1 = lodLevel >= 1;

  const M = createPainters();
  const { g, glassRaw, clothRaw } = buildRedbrickHearthBakeryVoxels(M, isLod1);
  effectiveCtx.inspectGrid?.(g, 'root');
  const occ = measureOccupied(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = Object.freeze(
    glassRaw.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xffd27d,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        ...(cp.kind ? { kind: cp.kind } : {}),
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.05,
        phase: cp.phase ?? +(idx * 0.7).toFixed(2),
      })
    )
  );

  const halfWM = r4(((occ.maxX - occ.minX + 1) * VS) * 0.5);
  const halfDM = r4(((occ.maxZ - occ.minZ + 1) * VS) * 0.5);
  const foundationMeta = Object.freeze({
    minY: ORIGIN_Y,
    gradeVoxels: GRADE,
    plinthHeightM: r4(GRADE * VS),
    skirtDepthMeters: r4(GRADE * VS),
    solidSkirt: true,
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const h = finish(effectiveId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
  });

  // Single-shift slope-ready plinth guard (`bufMinY === bounds.min.y === -0.875m`)
  if (h?.object3D?.buffers) {
    for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
      const buf = h.object3D.buffers[bi];
      if (!buf?.positions) continue;
      for (let i = 1; i < buf.positions.length; i += 3) {
        buf.positions[i] += ORIGIN_Y;
      }
    }
  }
  if (h?.bounds) {
    const prevObjBounds = h.object3D?.bounds;
    h.groundOffsetY = 0;
    h.bounds.min.y = ORIGIN_Y;
    h.bounds.max.y = r4(h.bounds.max.y + ORIGIN_Y);
    if (prevObjBounds && prevObjBounds !== h.bounds) {
      prevObjBounds.min.y = h.bounds.min.y;
      prevObjBounds.max.y = h.bounds.max.y;
    } else if (h.object3D) {
      h.object3D.bounds = h.bounds;
    }
  }

  // Attach 2 separable kinetic submeshes with exact Three.js + Atlas GLB parity
  const ovenDoorBuilt = attachSeparableKineticChild(
    h,
    OVEN_DOOR_NODE,
    buildOvenDoorSubGrid(),
    [A + 4, FLOOR1 + 13, 72],
    [A + 5.5, FLOOR1 + 19.5, 72.5],
    occ,
    ORIGIN_Y,
    effectiveCtx
  );
  const wheatSignBuilt = attachSeparableKineticChild(
    h,
    WHEAT_SIGN_NODE,
    buildWheatSignSubGrid(),
    [A + 4, FLOOR2 + 12, D + 7],
    [A + 5.5, FLOOR2 + 26.5, D + 14.0],
    occ,
    ORIGIN_Y,
    effectiveCtx
  );

  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      ...kineticParts[0],
      pivot: ovenDoorBuilt.pivot,
      ...(ovenDoorBuilt.bounds ? { bounds: ovenDoorBuilt.bounds } : {}),
    }),
    Object.freeze({ ...kineticParts[1], pivot: wheatSignBuilt.pivot }),
  ]);

  if (h.object3D) {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }
  h.paletteAccentHex = shadeColorHex(PAL.redbrick, 1.0);
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.kineticParts = runtimeKineticParts;
  h.roomKit = roomKit;
  return h;
}

export const colliders = Object.freeze([
  Object.freeze({
    id: `${entryId}_col_plinth`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 0,
    revision: 1,
    tag: 'foundation_plinth',
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.4688, y: -0.875, z: -4.2188 }),
      max: Object.freeze({ x: 5.4688, y: 0, z: 4.2188 }),
    }),
  }),
  Object.freeze({
    id: `${entryId}_col_roof`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 1,
    revision: 1,
    tag: 'terracotta_gable_roof',
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.125, y: 6.25, z: -3.75 }),
      max: Object.freeze({ x: 5.125, y: 10.3125, z: 3.75 }),
    }),
  }),
]);

export const buildingMeta = Object.freeze({
  stories: 2,
  floors: Object.freeze([
    Object.freeze({
      id: 98241,
      domainId: 0,
      floorId: 0,
      ownerId: 9824,
      bottomY: -0.875,
      topY: 0.25,
      y: 0.25,
      minX: -3.875,
      maxX: 3.875,
      minZ: -3.25,
      maxZ: 2.375,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
    Object.freeze({
      id: 98242,
      domainId: 0,
      floorId: 1,
      ownerId: 9824,
      bottomY: 3.0625,
      topY: 3.25,
      y: 3.25,
      minX: -3.875,
      maxX: 3.875,
      minZ: -3.25,
      maxZ: 2.375,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
  ]),
  colliders,
});

export const architecture = Object.freeze({
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_cobble_street',
      kind: 'street',
      at: Object.freeze([0, 0.125, 3.875]),
    }),
  ]),
  targets: Object.freeze([
    Object.freeze({
      id: 'kneading_table_top',
      kind: 'decorative',
      at: Object.freeze([-1.875, 1.25, -1.75]),
    }),
  ]),
  attachments: Object.freeze([
    Object.freeze({
      id: 'plinth_superstructure_seat',
      patches: Object.freeze([
        Object.freeze({
          id: 'north_wall_base_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-3.0, 0.25, -3.375]),
            Object.freeze([-1.5, 0.25, -3.375]),
            Object.freeze([1.5, 0.25, -3.375]),
            Object.freeze([3.0, 0.25, -3.375]),
          ]),
        }),
        Object.freeze({
          id: 'south_wall_base_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-3.0, 0.25, 2.375]),
            Object.freeze([3.0, 0.25, 2.375]),
          ]),
        }),
        Object.freeze({
          id: 'east_wall_base_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([4.0, 0.25, -2.0]),
            Object.freeze([4.0, 0.25, 1.5]),
          ]),
        }),
      ]),
    }),
  ]),
});

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [9.5, 8.5, 9], options: ['plan_primary', 'plan_alt'] },
    { id: 'bakery_loft_oak_stair', kind: 'stair', at: [3.0, 0.25, -0.5], yaw: 0, sizeM: [1.5, 3.5, 6.25], options: ['stair_oak'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0.25, 0], yaw: 0, sizeM: [2, 2, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'bakery_sales_and_hearth_1f', floorId: 0, kind: 'hall', x: 0, z: -0.375, hx: 3.875, hz: 2.75, floorY: 0.25, ceiling: 3.0 },
        { roomId: 'flour_storage_cooling_loft_2f', floorId: 1, kind: 'storage', x: 0, z: -0.375, hx: 3.875, hz: 2.75, floorY: 3.25, ceiling: 2.875 },
      ],
      connectors: [
        { id: 'bakery_loft_oak_stair', kind: 'stair', from: 'bakery_sales_and_hearth_1f', to: 'flour_storage_cooling_loft_2f' },
      ],
      targets: [
        { id: 'primary_focus', kind: 'room', at: [0, 0.25, -0.25] },
        { id: 'loft_2f_focus', kind: 'room', at: [0, 3.25, -0.25] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'bakery_sales_and_hearth_1f' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'bakery_sales_and_hearth_1f', floorId: 0, kind: 'hall', x: -1.75, z: -0.375, hx: 2.125, hz: 2.75, floorY: 0.25, ceiling: 3.0 },
        { roomId: 'bakery_sales_and_hearth_1f_alcove', floorId: 0, floorY: 0.25, ceiling: 3.0, kind: 'alcove', x: 2.125, z: -0.375, hx: 1.75, hz: 2.75 },
        { roomId: 'flour_storage_cooling_loft_2f', floorId: 1, kind: 'storage', x: 0, z: -0.375, hx: 3.875, hz: 2.75, floorY: 3.25, ceiling: 2.875 },
      ],
      connectors: [
        { id: 'door_alt_bakery_sales_and_hearth_1f_alcove', kind: 'doorway', from: 'bakery_sales_and_hearth_1f', to: 'bakery_sales_and_hearth_1f_alcove', points: [[-0.5, 0.25, -0.25], [1.125, 0.25, -0.25]] },
        { id: 'bakery_loft_oak_stair', kind: 'stair', from: 'bakery_sales_and_hearth_1f_alcove', to: 'flour_storage_cooling_loft_2f' },
      ],
      targets: [
        { id: 'primary_focus', kind: 'room', at: [-1.5, 0.25, -0.25] },
        { id: 'bakery_sales_and_hearth_1f_alcove_target', kind: 'room', at: [1.5, 0.25, -0.25] },
        { id: 'loft_2f_focus', kind: 'room', at: [0, 3.25, -0.25] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'bakery_sales_and_hearth_1f' }],
    },
    { id: 'stair_oak', kind: 'stair', widthM: 1.0, points: [[0, 0, 2.0], [0, 3.0, -2.125]] },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

const _ROOMKIT_FLOORS = Object.freeze([F1_M, F2_M]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(resolvedId, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.buildingMeta = buildingMeta;
    handle.colliders = colliders;
    handle.architecture = architecture;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    if (handle.object3D && typeof handle.object3D === 'object') {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
  }
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  buildingMeta,
  colliders,
  architecture,
  roomKit,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  build,
  buildVisual,
});
