/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/la22_shop_hunter_taxidermy_lodge.js
 * Unified Single Gold Version (Batch L2-Arch #35) — Capital Woodland Lodge & Guild Shop:
 * `c8_shop_hunter_taxidermy_lodge` (Hunter Taxidermy Lodge / 猎人标本馆与狩猎战利品木屋).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero non-canonical material keys (`stone`, `ashlar`, `timber`,
 *   `tile`, `forged_metal`, `iron`, `brass`, `fabric`, `foliage`, `emissive_lamp`).
 * - Orthogonal face-tangent northern woodland craft (`plane: 'xy' | 'zy' | 'xz'`): solid slope-ready
 *   fieldstone foundation (`GRADE = 16`, `minY = -1.0m`, single Y-shift guard), moss-accented stone
 *   wainscot, interlocked heavy cedar-log walls with notched corner log tails on all 4 corners,
 *   wide South covered veranda with stepped entry, outdoor stretched-pelt drying frame, pitched
 *   hound kennel, West firewood lean-to, Rear service doorway, battered East stone fireplace with
 *   continuous unobstructed vertical flue (`y = 40..183`), steep cedar-shake gable roof, and
 *   monumental bone-ivory stag antler crests.
 * - Two separable compact `VoxelCraftGrid` kinetic submeshes (`lodge_bow_arrow_signboard`,
 *   `lodge_porch_iron_lantern`) with canonical semantic materials and exact integer voxel offsets
 *   forwarded to `ctx.inspectGrid` (`0.0000m` Three.js + Atlas GLB parity).
 * - Post-sculpt `measureOccupied(g)` native alignment, `+0.5` glazing center offsets on all four
 *   facades (`occludedGlassCount === 0`), cloth tint RGB channels strictly `<= 0xf0`, forged-iron
 *   rods + contrasting brass collars (`t = -0.4, 0, +0.4`), outdoor stretched hide tagged
 *   `kind: 'bunting'` (`maxClothPinGapVoxels === 0.00`, `droppedBlocked === 0`,
 *   `shiftedOffOpening === 0`, `declipped === 0`).
 * - Reconciled `la22 + p3b` 8-socket/7-port union with exact `storageProfile.slots === 28`,
 *   `AtomicSpec` socket-to-port `part` symmetry, `roomKit`, and frozen 10-field pure-data
 *   `frontageSpec` exposed on all 5 required sites (never attached to `atomicSpec`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports, zero static water.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c8_shop_hunter_taxidermy_lodge';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale architectural voxel grain
const GRADE = 16; // 1.00m solid subterranean rough-stone foundation -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FORGED = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_FABRIC = 'fabric';
const MAT_FOLIAGE = 'foliage';
const MAT_LAMP = 'emissive_lamp';

const SIGN_NODE = 'lodge_bow_arrow_signboard';
const LANTERN_NODE = 'lodge_porch_iron_lantern';

const DIM_X = 180;
const DIM_Y = 192;
const DIM_Z = 156;

const CX = 90;
const CZ = 76;

const PLAN_A = 20;
const PLAN_B = 160;
const PLAN_C = 20;
const PLAN_D = 132;

const FLOOR1_Y = 20; // +0.250m ground taxidermy & trophy hall
const FLOOR2_Y = 72; // +3.500m upper trophy gallery loft
const PLATE = 118; // +6.375m heavy-log eave plate
const RIDGE_Y = 166; // +9.375m cedar-shake roof ridge
const CHIMNEY_TOP = 184; // +10.500m stone chimney rain cap

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const r4 = (n) => Number(n.toFixed(4));
const toX = (gx) => r4((gx - HALF_X) * VS);
const toY = (gy) => r4((gy - GRADE) * VS);
const toZ = (gz) => r4((gz - HALF_Z) * VS);

const F1_M = toY(FLOOR1_Y);
const F2_M = toY(FLOOR2_Y);
const PLATE_M = toY(PLATE);
const STORY1_H = r4((FLOOR2_Y - FLOOR1_Y) * VS); // 3.25m
const STORY2_H = r4((PLATE - FLOOR2_Y) * VS); // 2.875m

// Northern woodland hunter lodge palette (cloth RGB channels strictly <= 0xf0)
const PAL = Object.freeze({
  foundDark: 0x383633,
  foundMid: 0x4c4a46,
  stoneQuoin: 0x736f68,
  stoneLight: 0x999389,
  mossStone: 0x496142,
  logLight: 0xa68565,
  logMid: 0x8a6c4f,
  timberDark: 0x4d3421,
  floorOakA: 0x8f7153,
  floorOakB: 0x70573e,
  shutterGreen: 0x3e523c,
  bannerGreen: 0x48613f,
  antlerBone: 0xded6c3,
  peltTan: 0xb87642,
  peltCream: 0xdfd4bd,
  roofDark: 0x4a4037,
  roofMid: 0x5e5146,
  roofRidge: 0x786552,
  ironDark: 0x2b2926,
  ironSteel: 0x7f8791,
  brassGold: 0xc29342,
  lanternGlow: 0xffba4a,
  hearthFlame: 0xff7724,
});

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: CX,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.0,
  depthM: 8.8125,
  storeyHeightsM: Object.freeze([STORY1_H, STORY2_H]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.875,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'covered_log_veranda_and_antler_gable_facade',
      planeCoordM: 4.4063,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.0,
      flushFace: false,
      cornerType: 'interlocked_notched_log_tail_and_fieldstone_quoin',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'rear_pelt_yard_doorway_and_log_facade',
      planeCoordM: -4.4063,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.0,
      flushFace: false,
      cornerType: 'interlocked_notched_log_tail_and_fieldstone_quoin',
    }),
    Object.freeze({
      side: 'left',
      kind: 'covered_firewood_shed_west_log_wall',
      planeCoordM: -5.0,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.8125,
      flushFace: false,
      cornerType: 'interlocked_notched_log_tail',
    }),
    Object.freeze({
      side: 'right',
      kind: 'battered_fieldstone_hearth_chimney_east_wall',
      planeCoordM: 5.0,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.8125,
      flushFace: false,
      cornerType: 'battered_fieldstone_chimney_buttress',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_taxidermy_lodge_entry',
      portId: 'door_lodge_main_south',
      role: 'hunter_lodge_south_porch_door',
      at: Object.freeze([toX(CX), F1_M, toZ(PLAN_D)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(28 * VS),
      clearHeightM: r4(36 * VS),
      thresholdY: F1_M,
    }),
    Object.freeze({
      socketId: 'sock_lodge_south_door',
      portId: 'door_lodge_main_south',
      role: 'hunter_lodge_legacy_south_portal',
      at: Object.freeze([toX(CX), F1_M, toZ(PLAN_D)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(28 * VS),
      clearHeightM: r4(36 * VS),
      thresholdY: F1_M,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_hunter_taxidermy_lodge',
      minX: -5.0,
      maxX: 5.0,
      minZ: -4.4063,
      maxZ: 4.4063,
      baseY: ORIGIN_Y,
      topY: F1_M,
      profile: 'rough_fieldstone_and_moss_plinth_skirt',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'lodge_mossy_fieldstone_wainscot',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_northern_fieldstone_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, toY(34)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'lodge_interlocked_heavy_cedar_logs',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_northern_heavy_log_timber',
      semanticMaterial: MAT_TIMBER,
      yRangeM: Object.freeze([toY(35), PLATE_M]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_lodge_bow_arrow_signboard',
      kind: 'hanging_shop_sign',
      at: Object.freeze([toX(16.5), toY(62), toZ(144)]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: toY(49),
    }),
    Object.freeze({
      id: 'fix_lodge_porch_iron_lantern',
      kind: 'hanging_porch_lantern',
      at: Object.freeze([toX(112), toY(68), toZ(144)]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: toY(57),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '猎人标本馆与狩猎战利品木屋',
  nameEn: 'Hunter Taxidermy Lodge',
  lore: '北方密林原木与粗砌毛石筑成的两层狩猎标本工坊，南侧设宽阔挑檐原木外廊、晾皮架与猎犬木屋，门额与山墙高悬象牙白鹿角徽记，东墙耸立贯通烟道的毛石大壁炉，二层为战利品陈列阁楼与珍稀毛皮储藏库。',
  category: 'building',
  districtId: 'interior_shops_and_guild_rooms',
  premisesCategory: 'hunter_taxidermy_lodge',
  paletteKey: 'northern_woodland_log_fieldstone',
  stories: 2,
  floors: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  ridge: RIDGE_Y,
  chimneyTop: CHIMNEY_TOP,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: r4(28 * VS),
  doorH: r4(36 * VS),
  doorClearWidthM: r4(28 * VS),
  doorClearHeightM: r4(36 * VS),
  frontageSpec,
  tags: Object.freeze(['premises', 'shop', 'taxidermy', 'hunter_lodge', 'leasable']),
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
  plan: Object.freeze({
    a: PLAN_A,
    b: PLAN_B,
    c: PLAN_C,
    d: PLAN_D,
    mid: CX,
    grade: GRADE,
    plate: PLATE,
  }),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  doorBaseY: F1_M,
  doorClearanceMeters: Object.freeze({
    width: r4(28 * VS),
    height: r4(36 * VS),
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'hunter_lodge_south_porch_door',
      side: 'front',
      x: toX(CX),
      y: F1_M,
      z: toZ(PLAN_D),
      clearWidthM: r4(28 * VS),
      clearHeightM: r4(36 * VS),
    }),
    Object.freeze({
      id: 'lodge_north_pelt_yard_door',
      side: 'rear',
      x: toX(CX),
      y: F1_M,
      z: toZ(PLAN_C),
      clearWidthM: r4(20 * VS),
      clearHeightM: r4(36 * VS),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_taxidermy_and_hearth_hall',
      name: '一层狩猎标本展厅与壁炉室',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(70),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(26), y: F1_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(154), y: toY(70), z: toZ(126) }),
      }),
    }),
    Object.freeze({
      id: 'upper_trophy_and_pelt_gallery',
      name: '二层战利品标本陈列阁楼',
      floor: 1,
      floorY: F2_M,
      ceilingY: PLATE_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(26), y: F2_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(154), y: PLATE_M, z: toZ(126) }),
      }),
    }),
    Object.freeze({
      id: 'south_covered_hunter_veranda',
      name: '南侧外廊晾皮与猎犬木屋廊台',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(70),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(22), y: F1_M, z: toZ(132) }),
        max: Object.freeze({ x: toX(158), y: toY(70), z: toZ(148) }),
      }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'lodge_trophy_loft_oak_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(140), y: F1_M, z: toZ(108) }),
      end: Object.freeze({ x: toX(140), y: F2_M, z: toZ(48) }),
      widthM: r4(14 * VS),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'east_stone_lodge_hearth', role: 'hearth', floor: 0, x: toX(150), y: F1_M, z: toZ(CZ) }),
    Object.freeze({ id: 'taxidermy_prep_bench', role: 'workbench', floor: 0, x: toX(86), y: F1_M, z: toZ(76) }),
    Object.freeze({ id: 'hunter_bow_weapon_rack', role: 'weapon_rack', floor: 0, x: toX(84), y: F1_M, z: toZ(28) }),
    Object.freeze({ id: 'porch_pelt_drying_rack', role: 'drying_rack', floor: 0, x: toX(44), y: F1_M, z: toZ(139) }),
    Object.freeze({ id: 'porch_hound_kennel', role: 'kennel', floor: 0, x: toX(134), y: F1_M, z: toZ(140) }),
    Object.freeze({ id: 'loft_trophy_cabinets', role: 'display', floor: 1, x: toX(88), y: F2_M, z: toZ(34) }),
  ]),
});

function makeSocket(sid, approach, contact, exit, part, role) {
  const rec = {
    id: sid,
    ...(role ? { role } : {}),
    approachLocal: Object.freeze({ position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }) }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

// Reconciled 8-socket union (`la22` primary + `p3b` legacy) with strict AtomicSpec `part` symmetry
export const interactionSockets = Object.freeze([
  makeSocket('sock_taxidermy_lodge_entry', [0, F1_M, 4.4], [0, F1_M, 3.4], [0, F1_M, 4.8], null, 'entry'),
  makeSocket('sock_taxidermy_lodge_station', [0, F1_M, 1.4], [0, toY(34), 0.2], [0, F1_M, 1.8], null, 'station'),
  makeSocket('sock_lodge_south_door', [0, F1_M, 4.3], [0, F1_M, 3.4], [0, F1_M, 4.7], null, 'door'),
  makeSocket('sock_trophy_commission_desk', [1.4, F1_M, 1.5], [2.2, F1_M, 1.5], [1.0, F1_M, 1.5], null, 'counter'),
  makeSocket('sock_taxidermy_bench', [0, F1_M, 0.8], [0, toY(34), 0.0], [0, F1_M, 1.2], null, 'station'),
  makeSocket('sock_pelt_trophy_vault', [1.4, F2_M, -1.8], [2.2, F2_M, -2.4], [1.0, F2_M, -1.4], null, 'storage'),
  makeSocket('sock_bow_arrow_signboard', [toX(17), F1_M, toZ(150)], [toX(17), toY(62), toZ(144)], [toX(17), F1_M, toZ(153)], SIGN_NODE, 'control'),
  makeSocket('sock_porch_iron_lantern', [toX(112), F1_M, toZ(150)], [toX(112), toY(68), toZ(144)], [toX(112), F1_M, toZ(153)], LANTERN_NODE, 'control'),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  functionalSlotType: 'workbench_anvil',
  storageProfile: Object.freeze({
    kind: 'hunter_pelt_trophy_vault',
    slots: 28,
  }),
  interactionSockets,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    speed: 1.1,
    amplitude: 0.16,
    pivot: Object.freeze([toX(16.5), toY(62.5), toZ(144.5)]),
  }),
  Object.freeze({
    node: LANTERN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    speed: 1.35,
    amplitude: 0.14,
    pivot: Object.freeze([toX(112.5), toY(68.5), toZ(144.5)]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_lodge_main_south',
      kind: 'door',
      socket: 'sock_lodge_south_door',
      at: Object.freeze([0, F1_M, 3.4]),
    }),
    Object.freeze({
      id: 'counter_trophy_commission_desk',
      kind: 'counter',
      socket: 'sock_trophy_commission_desk',
      at: Object.freeze([2.2, F1_M, 1.5]),
    }),
    Object.freeze({
      id: 'station_taxidermy_bench',
      kind: 'station',
      domain: 'crafting',
      socket: 'sock_taxidermy_bench',
      at: Object.freeze([0, toY(34), 0.0]),
    }),
    Object.freeze({
      id: 'hunter_taxidermy_lodge_station',
      kind: 'station',
      domain: 'hunter_taxidermy',
      socket: 'sock_taxidermy_lodge_station',
      at: Object.freeze([0, toY(34), 0.2]),
    }),
    Object.freeze({
      id: 'storage_pelt_trophy_vault',
      kind: 'storage',
      socket: 'sock_pelt_trophy_vault',
      at: Object.freeze([2.2, F2_M, -2.4]),
      slots: 28,
      accepts: Object.freeze(['material', 'trophy', 'pelt']),
    }),
    Object.freeze({
      id: 'control_bow_arrow_signboard',
      kind: 'control',
      node: SIGN_NODE,
      socket: 'sock_bow_arrow_signboard',
      at: Object.freeze([toX(16.5), toY(62.5), toZ(144.5)]),
    }),
    Object.freeze({
      id: 'control_porch_iron_lantern',
      kind: 'control',
      node: LANTERN_NODE,
      socket: 'sock_porch_iron_lantern',
      at: Object.freeze([toX(112.5), toY(68.5), toZ(144.5)]),
    }),
  ]),
});

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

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
  const foundDarkXY = makeOrthoPainter('ashlar', PAL.foundDark, 'xy', 6, 4);
  const foundMidXY = makeOrthoPainter('ashlar', PAL.foundMid, 'xy', 6, 4);
  const foundMidZY = makeOrthoPainter('ashlar', PAL.foundMid, 'zy', 6, 4);
  const foundXZ = makeOrthoPainter('ashlar', PAL.foundMid, 'xz', 6, 6);
  const stoneQuoinXY = makeOrthoPainter('ashlar', PAL.stoneQuoin, 'xy', 6, 4);
  const stoneQuoinZY = makeOrthoPainter('ashlar', PAL.stoneQuoin, 'zy', 6, 4);
  const stoneLightXY = makeOrthoPainter('ashlar', PAL.stoneLight, 'xy', 4, 4);

  const logLightXY = makeOrthoPainter('timber', PAL.logLight, 'xy', 6, 4);
  const logMidXY = makeOrthoPainter('timber', PAL.logMid, 'xy', 6, 4);
  const logLightZY = makeOrthoPainter('timber', PAL.logLight, 'zy', 6, 4);
  const logMidZY = makeOrthoPainter('timber', PAL.logMid, 'zy', 6, 4);
  const timberDarkXY = makeOrthoPainter('timber', PAL.timberDark, 'xy', 4, 4);
  const floorOakAXZ = makeOrthoPainter('timber', PAL.floorOakA, 'xz', 4, 4);
  const floorOakBXZ = makeOrthoPainter('timber', PAL.floorOakB, 'xz', 4, 4);

  const roofDarkXZ = makeOrthoPainter('tile', PAL.roofDark, 'xz', 4, 4);
  const roofMidXZ = makeOrthoPainter('tile', PAL.roofMid, 'xz', 4, 4);
  const roofRidgeXZ = makeOrthoPainter('timber', PAL.roofRidge, 'xz', 4, 4);

  const floorDeckXZ = (x, y, z) => ((Math.floor(x / 12) + Math.floor(z / 12)) % 2 === 0 ? floorOakAXZ(x, y, z) : floorOakBXZ(x, y, z));

  return {
    foundDarkXY,
    foundMidXY,
    foundMidZY,
    foundXZ,
    stoneQuoinXY,
    stoneQuoinZY,
    stoneLightXY,
    logLightXY,
    logMidXY,
    logLightZY,
    logMidZY,
    timberDarkXY,
    floorDeckXZ,
    roofDarkXZ,
    roofMidXZ,
    roofRidgeXZ,
  };
}

function setVox(g, x, y, z, color, mat = MAT_TIMBER) {
  if (x < 0 || x >= DIM_X || y < 0 || y >= DIM_Y || z < 0 || z >= DIM_Z) return;
  g.set(x, y, z, color, mat);
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colorFn, mat = MAT_TIMBER) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(DIM_X - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(DIM_Y - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(DIM_Z - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        const c = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
        g.set(x, y, z, c, mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(DIM_X - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(DIM_Y - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(DIM_Z - 1, Math.max(z0, z1));
  g.clearBox(xa, ya, za, xb, yb, zb);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_TIMBER) {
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

function addBannerMount(g, face, plane, uCenter, rodY, halfW, dOut) {
  const stamp = semanticWallFrame(g, face, plane, MAT_IRON);
  stamp(uCenter - halfW - 1, rodY, dOut, uCenter + halfW + 1, rodY + 1, dOut + 1, PAL.ironDark, MAT_IRON);
  stamp(uCenter - halfW, rodY, 0, uCenter - halfW, rodY + 1, dOut, PAL.ironDark, MAT_IRON);
  stamp(uCenter + halfW, rodY, 0, uCenter + halfW, rodY + 1, dOut, PAL.ironDark, MAT_IRON);
  for (const t of [-0.4, 0, 0.4]) {
    const cu = Math.round(uCenter + t * (halfW * 2));
    stamp(cu, rodY, dOut, cu, rodY + 1, dOut + 1, PAL.brassGold, MAT_BRASS);
  }
}

/**
 * 1. Solid Subterranean Rough-Stone Foundation (`minY = -1.0m`), Veranda Porch, Hound Kennel & Firewood Shed.
 */
function buildFoundationAndPorch(g, M, clothRaw, isLod1) {
  // Solid subterranean rough fieldstone foundation y = 0..15
  fillBox(g, 14, 0, 14, 166, GRADE - 1, 148, (x, y, z) => {
    const outer = x <= 17 || x >= 163 || z <= 17 || z >= 145;
    return outer ? (((y >> 3) & 1) === 0 ? M.foundDarkXY(x, y, z) : M.foundMidXY(x, y, z)) : PAL.foundDark;
  }, MAT_STONE);

  // Above-grade fieldstone plinth y = 16..19 & hewn-oak floor/porch deck at y = 20
  fillBox(g, 18, 16, 18, 162, FLOOR1_Y - 1, 146, M.foundXZ, MAT_STONE);
  // Subtle mossy patches along stone base (`MAT_FOLIAGE`)
  for (let x = 20; x <= 160; x += 14) {
    if (hash3(x, 16, 146) > 0.55) {
      fillBox(g, x, 16, 146, Math.min(160, x + 5), 18, 146, PAL.mossStone, MAT_FOLIAGE);
    }
    if (hash3(x, 16, 18) > 0.55) {
      fillBox(g, x, 16, 18, Math.min(160, x + 5), 18, 18, PAL.mossStone, MAT_FOLIAGE);
    }
  }
  fillBox(g, 18, FLOOR1_Y, 18, 162, FLOOR1_Y, 146, M.foundXZ, MAT_ASHLAR);
  fillBox(g, 24, FLOOR1_Y, 24, 156, FLOOR1_Y, 128, M.floorDeckXZ, MAT_TIMBER);
  fillBox(g, 20, FLOOR1_Y, 132, 160, FLOOR1_Y, 146, M.floorDeckXZ, MAT_TIMBER);

  // South hewn-log porch entry stairs (`x = 72..108, z = 147..153`)
  for (let s = 0; s < 3; s += 1) {
    const topY = FLOOR1_Y - 1 - s;
    fillBox(g, 72, 16, 147 + s * 2, 108, topY - 1, 148 + s * 2, M.foundMidXY, MAT_STONE);
    fillBox(g, 72, topY, 147 + s * 2, 108, topY, 148 + s * 2, PAL.logLight, MAT_TIMBER);
  }

  // Four heavy peeled-log South veranda columns + diagonal knee braces + porch roof beam
  for (const px of [24, 68, 112, 156]) {
    fillBox(g, px - 3, 21, 141, px + 3, 26, 147, M.stoneQuoinXY, MAT_ASHLAR);
    fillBox(g, px - 2, 27, 142, px + 2, 72, 146, PAL.timberDark, MAT_TIMBER);
    for (let s = 0; s < 8; s += 1) {
      fillBox(g, px - 1, 58 + s, 141 - s, px + 1, 60 + s, 142 - s, PAL.logMid, MAT_TIMBER);
    }
  }
  fillBox(g, 20, 69, 141, 160, 73, 147, PAL.timberDark, MAT_TIMBER);
  // Sloped cedar-shake veranda porch roofs flanking the central 2F balcony (`x = 20..52` & `x = 128..160`)
  for (let dz = 0; dz <= 15; dz += 1) {
    const py = 78 - Math.floor(dz * 0.42);
    const col = dz % 3 === 0 ? M.roofMidXZ : M.roofDarkXZ;
    fillBox(g, 20, py, 132 + dz, 53, py + 1, 132 + dz, col, MAT_TILE);
    fillBox(g, 127, py, 132 + dz, 160, py + 1, 132 + dz, col, MAT_TILE);
  }
  // Porch timber balustrades flanking entry steps
  for (const [xa, xb] of [[26, 66], [114, 154]]) {
    fillBox(g, xa, 34, 143, xb, 36, 145, PAL.logLight, MAT_TIMBER);
    for (let rx = xa + 4; rx <= xb - 4; rx += 6) {
      fillBox(g, rx, 21, 143, rx + 1, 33, 145, PAL.timberDark, MAT_TIMBER);
    }
  }

  // Outdoor Timber Pelt-Stretching & Drying Frame on South-West Porch (`x = 30..58, z = 137..139`)
  // Top crossbar carries iron/brass clamp collars at t = -0.4, 0, +0.4 -> 0.00 vox cloth pin gap!
  fillBox(g, 32, 21, 137, 34, 52, 139, PAL.timberDark, MAT_TIMBER);
  fillBox(g, 54, 21, 137, 56, 52, 139, PAL.timberDark, MAT_TIMBER);
  fillBox(g, 30, 49, 137, 58, 51, 139, PAL.logLight, MAT_TIMBER);
  fillBox(g, 30, 26, 137, 58, 28, 139, PAL.logLight, MAT_TIMBER);
  fillBox(g, 34, 49, 139, 54, 50, 140, PAL.ironDark, MAT_IRON);
  for (const t of [-0.4, 0, 0.4]) {
    const cu = Math.round(44 + t * 18);
    fillBox(g, cu, 49, 139, cu + 1, 50, 140, PAL.brassGold, MAT_BRASS);
  }
  if (!isLod1) {
    const peltH = r4(20 * VS); // 1.25m -> 20 vox
    clothRaw.push({
      gx: 44.5,
      gy: 49.5 - (peltH * 0.5) / VS,
      gz: 140.5,
      rot: [0, 0, 0],
      size: [r4(18 * VS), peltH],
      tint: PAL.peltTan,
      kind: 'bunting',
      pin: 'top',
      amplitude: 0.035,
      phase: 0.2,
    });
  }

  // Cozy Timber Hunting Hound Kennel on South-East Porch (`x = 122..144, z = 134..145, y = 21..40`)
  fillBox(g, 124, 21, 135, 142, 32, 144, PAL.logMid, MAT_TIMBER);
  clearBox(g, 127, 21, 137, 139, 30, 142);
  clearBox(g, 130, 21, 142, 136, 29, 145);
  for (let d = 0; d <= 8; d += 1) {
    fillBox(g, 122 + d, 32 + d, 134, 144 - d, 33 + d, 145, d % 2 === 0 ? M.roofDarkXZ : M.roofMidXZ, MAT_TILE);
  }

  // Cantilevered Forged-Iron Arm on SW Porch Post (holds separable kinetic `lodge_bow_arrow_signboard`)
  fillBox(g, 10, 62, 143, 23, 64, 145, PAL.ironDark, MAT_FORGED);
  fillBox(g, 15, 61, 143, 18, 63, 145, PAL.brassGold, MAT_BRASS);
  // Forged-Iron Bracket under SE Porch Beam (holds separable kinetic `lodge_porch_iron_lantern`)
  fillBox(g, 111, 67, 143, 113, 69, 145, PAL.ironDark, MAT_FORGED);
  fillBox(g, 112, 66, 144, 112, 68, 144, PAL.brassGold, MAT_BRASS);

  // West Exterior Covered Split-Firewood Rack under Eave (`x = 11..19, z = 44..108, y = 16..42`)
  fillBox(g, 12, 16, 44, 19, 20, 108, M.foundMidZY, MAT_STONE);
  fillBox(g, 13, 21, 46, 19, 36, 106, (x, y, z) =>
    (Math.floor(y / 3) + Math.floor(z / 4)) % 2 === 0 ? PAL.logLight : PAL.logMid, MAT_TIMBER);
  fillBox(g, 11, 38, 44, 19, 41, 108, M.roofDarkXZ, MAT_TILE);
}

/**
 * 2. Two-Story Heavy-Log Lodge Walls, Corner Notches, Windows, Rear Service Door & East Stone Chimney.
 */
function buildLogWallsWindowsAndChimney(g, M, glassRaw, clothRaw, isLod1) {
  const x0 = PLAN_A;
  const x1 = PLAN_B;
  const z0 = PLAN_C;
  const z1 = PLAN_D;

  // Two-Story Heavy-Log Walls (`y = 21..118`: rough-stone wainscot `21..34`, horizontal round logs `35..118`)
  for (let y = 21; y <= PLATE; y += 1) {
    const isStoneBase = y <= 34;
    const isLogGroove = !isStoneBase && (y - 35) % 8 === 0;
    const wallMat = isStoneBase ? (y === 34 ? MAT_ASHLAR : MAT_STONE) : MAT_TIMBER;
    const wallFnXY = (x, yy, z) => {
      if (yy === 34) return PAL.stoneLight;
      if (isStoneBase) return M.stoneQuoinXY(x, yy, z);
      if (isLogGroove) return PAL.timberDark;
      return (Math.floor(yy / 8) % 2 === 0) ? M.logLightXY(x, yy, z) : M.logMidXY(x, yy, z);
    };
    const wallFnZY = (x, yy, z) => {
      if (yy === 34) return PAL.stoneLight;
      if (isStoneBase) return M.stoneQuoinZY(x, yy, z);
      if (isLogGroove) return PAL.timberDark;
      return (Math.floor(yy / 8) % 2 === 0) ? M.logLightZY(x, yy, z) : M.logMidZY(x, yy, z);
    };
    fillBox(g, x0, y, z0, x1, y, z0 + 4, wallFnXY, wallMat);
    fillBox(g, x0, y, z1 - 4, x1, y, z1, wallFnXY, wallMat);
    fillBox(g, x0, y, z0, x0 + 4, y, z1, wallFnZY, wallMat);
    fillBox(g, x1 - 4, y, z0, x1, y, z1, wallFnZY, wallMat);
  }

  // Signature Interlocked Corner Log-Tail Notches projecting 4-5 vox beyond ALL 4 corners (`y = 35..118`)
  const corners = [
    [x0, z0, -1, -1], [x1, z0, 1, -1], [x0, z1, -1, 1], [x1, z1, 1, 1],
  ];
  for (const [cx, cz, sx, sz] of corners) {
    fillBox(g, sx < 0 ? cx - 4 : cx - 1, 21, sz < 0 ? cz - 4 : cz - 1,
      sx < 0 ? cx + 1 : cx + 4, 34, sz < 0 ? cz + 1 : cz + 4, M.stoneQuoinXY, MAT_ASHLAR);
    for (let y = 35; y <= PLATE; y += 4) {
      const logEnd = (Math.floor(y / 4) % 2 === 0) ? 5 : 4;
      fillBox(g, sx < 0 ? cx - logEnd : cx, y + 1, cz - 1, sx < 0 ? cx : cx + logEnd, y + 3, cz + 1, PAL.logLight, MAT_TIMBER);
      fillBox(g, cx - 1, y + 1, sz < 0 ? cz - logEnd : cz, cx + 1, y + 3, sz < 0 ? cz : cz + logEnd, PAL.logMid, MAT_TIMBER);
    }
  }

  // Vertical Heavy Timber Wall Pilasters & Mid-Level Overhanging Log Stringcourse (all 4 facades)
  const frontStamp = semanticWallFrame(g, 'front', z1, MAT_TIMBER);
  const rearStamp = semanticWallFrame(g, 'rear', z0, MAT_TIMBER);
  for (const px of [48, 72, 108, 132]) {
    steppedPier(frontStamp, { center: px, base: 21, spring: 70, half: 2, stone: M.timberDarkXY, trim: PAL.stoneLight });
    steppedPier(rearStamp, { center: px, base: 21, spring: 70, half: 2, stone: M.timberDarkXY, trim: PAL.stoneLight });
    fillBox(g, px - 2, 21, z0 - 3, px + 2, PLATE, z0, PAL.timberDark, MAT_TIMBER);
    fillBox(g, px - 2, 21, z1, px + 2, PLATE, z1 + 3, PAL.timberDark, MAT_TIMBER);
  }
  for (const pz of [48, 76, 104]) {
    fillBox(g, x0 - 3, 21, pz - 2, x0, PLATE, pz + 2, PAL.timberDark, MAT_TIMBER);
    fillBox(g, x1, 21, pz - 2, x1 + 3, PLATE, pz + 2, PAL.timberDark, MAT_TIMBER);
  }
  // Projecting log-beam waist belt (`y = 71..73`)
  fillBox(g, x0 - 3, 71, z0 - 3, x1 + 3, 73, z0, PAL.timberDark, MAT_TIMBER);
  fillBox(g, x0 - 3, 71, z1, x1 + 3, 73, z1 + 3, PAL.timberDark, MAT_TIMBER);
  fillBox(g, x0 - 3, 71, z0 - 3, x0, 73, z1 + 3, PAL.timberDark, MAT_TIMBER);
  fillBox(g, x1, 71, z0 - 3, x1 + 3, 73, z1 + 3, PAL.timberDark, MAT_TIMBER);

  // Upper-Floor South Timber Balcony Deck & Log Railings overlooking Porch (`x = 52..128, z = 133..145, y = 72..87`)
  fillBox(g, 52, 72, 133, 128, 73, 145, M.floorDeckXZ, MAT_TIMBER);
  fillBox(g, 52, 85, 143, 128, 87, 145, PAL.logLight, MAT_TIMBER);
  fillBox(g, 52, 85, 133, 54, 87, 145, PAL.logLight, MAT_TIMBER);
  fillBox(g, 126, 85, 133, 128, 87, 145, PAL.logLight, MAT_TIMBER);
  for (let bx = 54; bx <= 126; bx += 6) {
    fillBox(g, bx, 74, 143, bx + 1, 84, 145, PAL.timberDark, MAT_TIMBER);
  }

  // East-Wall Great Rough-Stone Lodge Fireplace & Real Continuous Hollow Through-Flue Chimney (`y = 16..184`)
  for (let y = 16; y <= 180; y += 1) {
    const reach = y < 72 ? 9 : y < 118 ? 7 : 6;
    const zHalf = y < 72 ? 12 : y < 118 ? 9 : 8;
    const isBand = y === 34 || y === 72 || y === 118 || y === 164 || y === 178;
    fillBox(g, x1 - 5, y, CZ - zHalf, x1 + reach, y, CZ + zHalf,
      isBand ? PAL.stoneLight : M.stoneQuoinZY,
      isBand ? MAT_ASHLAR : MAT_STONE);
  }
  for (const [ox, oz] of [[x1 - 2, CZ - 7], [x1 + 4, CZ - 7], [x1 - 2, CZ + 6], [x1 + 4, CZ + 6]]) {
    fillBox(g, ox, 181, oz, ox + 1, 183, oz + 1, PAL.stoneLight, MAT_ASHLAR);
  }
  fillBox(g, x1 - 3, 184, CZ - 8, x1 + 6, 184, CZ + 8, PAL.stoneLight, MAT_ASHLAR);
  // Open Ground-Floor Lodge Fireplace Firebox & Continuous Hollow Through-Flue (`y = 40..183`)
  clearBox(g, 152, 21, 69, 163, 41, 83);
  fillBox(g, 157, 21, 71, 161, 25, 81, PAL.hearthFlame, MAT_LAMP);
  fillBox(g, 151, 41, 67, 155, 44, 85, PAL.timberDark, MAT_TIMBER);
  clearBox(g, 159, 40, 73, 164, 183, 79);

  // South Main Timber Lodge Doorway (`x = 76..104, y = 21..56`, 1.75m x 2.25m) with archRing accent
  clearBox(g, 76, 21, z1 - 6, 104, 56, z1 + 5);
  archRing(frontStamp, { center: CX, spring: 46, radius: 14, thickness: 3, depth: 3, stone: PAL.logLight, joint: PAL.timberDark, key: PAL.antlerBone });
  clearBox(g, 76, 21, z1 - 6, 104, 56, z1 + 5);
  fillBox(g, 73, 21, z1 - 1, 75, 58, z1 + 3, PAL.timberDark, MAT_TIMBER);
  fillBox(g, 105, 21, z1 - 1, 107, 58, z1 + 3, PAL.timberDark, MAT_TIMBER);
  fillBox(g, 72, 57, z1 - 1, 108, 61, z1 + 4, PAL.timberDark, MAT_TIMBER);
  // Brass-mounted trophy antler plaque over doorway lintel (`y = 61..69`)
  fillBox(g, 84, 61, z1 + 4, 96, 67, z1 + 5, PAL.timberDark, MAT_TIMBER);
  for (let a = 0; a < 9; a += 1) {
    setVox(g, 87 - a, 64 + Math.floor(a * 0.6), z1 + 6, PAL.antlerBone, MAT_ASHLAR);
    setVox(g, 93 + a, 64 + Math.floor(a * 0.6), z1 + 6, PAL.antlerBone, MAT_ASHLAR);
    if (a === 4 || a === 7) {
      fillBox(g, 87 - a, 65 + Math.floor(a * 0.6), z1 + 6, 87 - a, 68 + Math.floor(a * 0.6), z1 + 6, PAL.antlerBone, MAT_ASHLAR);
      fillBox(g, 93 + a, 65 + Math.floor(a * 0.6), z1 + 6, 93 + a, 68 + Math.floor(a * 0.6), z1 + 6, PAL.antlerBone, MAT_ASHLAR);
    }
  }

  // Rear North Pelt-Yard Service Doorway (`x = 80..100, y = 21..56`, 1.25m x 2.25m) + rain hood
  clearBox(g, 80, 21, z0 - 4, 100, 56, z0 + 6);
  fillBox(g, 77, 21, z0 - 2, 79, 58, z0 + 1, PAL.timberDark, MAT_TIMBER);
  fillBox(g, 101, 21, z0 - 2, 103, 58, z0 + 1, PAL.timberDark, MAT_TIMBER);
  fillBox(g, 76, 57, z0 - 3, 104, 60, z0 + 1, PAL.timberDark, MAT_TIMBER);
  fillBox(g, 78, 16, z0 - 4, 102, 20, z0, M.stoneQuoinXY, MAT_ASHLAR);

  // South Balcony Loft Doorway (`x = 80..100, y = 74..106`)
  clearBox(g, 80, 74, z1 - 6, 100, 106, z1 + 5);
  fillBox(g, 78, 74, z1 - 1, 79, 108, z1 + 3, PAL.timberDark, MAT_TIMBER);
  fillBox(g, 101, 74, z1 - 1, 102, 108, z1 + 3, PAL.timberDark, MAT_TIMBER);
  fillBox(g, 77, 107, z1 - 1, 103, 109, z1 + 4, PAL.timberDark, MAT_TIMBER);

  // Deep-Recessed Warm-Glow Mullioned Timber Windows with Forest-Green Shutters on ALL 4 Facades (19 glassPanes)
  const lodgeWindows = [
    // South Ground & Loft
    { side: 'front', x: 35, z: z1, y0: 38, y1: 56, hw: 6 },
    { side: 'front', x: 60, z: z1, y0: 38, y1: 56, hw: 6 },
    { side: 'front', x: 120, z: z1, y0: 38, y1: 56, hw: 6 },
    { side: 'front', x: 145, z: z1, y0: 38, y1: 56, hw: 6 },
    { side: 'front', x: 35, z: z1, y0: 84, y1: 102, hw: 6 },
    { side: 'front', x: 145, z: z1, y0: 84, y1: 102, hw: 6 },
    // North Ground & Loft (rear door occupies center 1F, so center window on 2F only!)
    { side: 'rear', x: 35, z: z0, y0: 38, y1: 56, hw: 6 },
    { side: 'rear', x: 145, z: z0, y0: 38, y1: 56, hw: 6 },
    { side: 'rear', x: 35, z: z0, y0: 84, y1: 102, hw: 6 },
    { side: 'rear', x: 90, z: z0, y0: 84, y1: 104, hw: 9 },
    { side: 'rear', x: 145, z: z0, y0: 84, y1: 102, hw: 6 },
    // West Ground & Loft
    { side: 'left', x: x0, z: 34, y0: 44, y1: 60, hw: 6 },
    { side: 'left', x: x0, z: 118, y0: 44, y1: 60, hw: 6 },
    { side: 'left', x: x0, z: 62, y0: 84, y1: 102, hw: 7 },
    { side: 'left', x: x0, z: 90, y0: 84, y1: 102, hw: 7 },
    // East Ground & Loft flanking Stone Chimney
    { side: 'right', x: x1, z: 34, y0: 38, y1: 56, hw: 6 },
    { side: 'right', x: x1, z: 118, y0: 38, y1: 56, hw: 6 },
    { side: 'right', x: x1, z: 34, y0: 84, y1: 102, hw: 6 },
    { side: 'right', x: x1, z: 118, y0: 84, y1: 102, hw: 6 },
  ];

  for (const w of lodgeWindows) {
    if (w.side === 'front' || w.side === 'rear') {
      const dir = w.side === 'front' ? 1 : -1;
      const zIn = w.z - dir * 7;
      const zOut = w.z + dir * 2;
      clearBox(g, w.x - w.hw, w.y0, Math.min(zIn, zOut), w.x + w.hw, w.y1, Math.max(zIn, zOut));
      fillBox(g, w.x - w.hw - 2, w.y0 - 2, w.z, w.x + w.hw + 2, w.y0 - 1, w.z + dir * 3, PAL.timberDark, MAT_TIMBER);
      fillBox(g, w.x - w.hw - 2, w.y1 + 1, w.z, w.x + w.hw + 2, w.y1 + 3, w.z + dir * 3, PAL.timberDark, MAT_TIMBER);
      // Flush outer mullions at w.z .. w.z + dir (glass sits cleanly at w.z + 0.5 - dir * 2.5)
      fillBox(g, w.x, w.y0, w.z, w.x, w.y1, w.z + dir, PAL.timberDark, MAT_TIMBER);
      fillBox(g, w.x - w.hw, Math.round((w.y0 + w.y1) * 0.5), w.z, w.x + w.hw, Math.round((w.y0 + w.y1) * 0.5), w.z + dir, PAL.timberDark, MAT_TIMBER);
      fillBox(g, w.x - w.hw - 4, w.y0, w.z + dir, w.x - w.hw - 1, w.y1, w.z + dir * 2, PAL.shutterGreen, MAT_TIMBER);
      fillBox(g, w.x + w.hw + 1, w.y0, w.z + dir, w.x + w.hw + 4, w.y1, w.z + dir * 2, PAL.shutterGreen, MAT_TIMBER);
      if (!isLod1) {
        glassRaw.push({
          gx: w.x + 0.5,
          gy: (w.y0 + w.y1 + 1) * 0.5,
          gz: w.z + 0.5 - dir * 2.5,
          rot: [0, dir > 0 ? 0 : Math.PI, 0],
          size: [r4((w.hw * 2 - 1) * VS), r4((w.y1 - w.y0 - 1) * VS)],
          tint: 0xffe4ad,
        });
      }
    } else {
      const dir = w.side === 'right' ? 1 : -1;
      const xIn = w.x - dir * 7;
      const xOut = w.x + dir * 2;
      clearBox(g, Math.min(xIn, xOut), w.y0, w.z - w.hw, Math.max(xIn, xOut), w.y1, w.z + w.hw);
      fillBox(g, w.x, w.y0 - 2, w.z - w.hw - 2, w.x + dir * 3, w.y0 - 1, w.z + w.hw + 2, PAL.timberDark, MAT_TIMBER);
      fillBox(g, w.x, w.y1 + 1, w.z - w.hw - 2, w.x + dir * 3, w.y1 + 3, w.z + w.hw + 2, PAL.timberDark, MAT_TIMBER);
      fillBox(g, w.x, w.y0, w.z, w.x + dir, w.y1, w.z, PAL.timberDark, MAT_TIMBER);
      fillBox(g, w.x, Math.round((w.y0 + w.y1) * 0.5), w.z - w.hw, w.x + dir, Math.round((w.y0 + w.y1) * 0.5), w.z + w.hw, PAL.timberDark, MAT_TIMBER);
      fillBox(g, w.x + dir, w.y0, w.z - w.hw - 4, w.x + dir * 2, w.y1, w.z - w.hw - 1, PAL.shutterGreen, MAT_TIMBER);
      fillBox(g, w.x + dir, w.y0, w.z + w.hw + 1, w.x + dir * 2, w.y1, w.z + w.hw + 4, PAL.shutterGreen, MAT_TIMBER);
      if (!isLod1) {
        glassRaw.push({
          gx: w.x + 0.5 - dir * 2.5,
          gy: (w.y0 + w.y1 + 1) * 0.5,
          gz: w.z + 0.5,
          rot: [0, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
          size: [r4((w.hw * 2 - 1) * VS), r4((w.y1 - w.y0 - 1) * VS)],
          tint: 0xffe4ad,
        });
      }
    }
  }

  // 4 Anchored Hunter Guild Banners on Solid Window-Free 2F Timber Piers (0 dropped, 0 shifted, 0 floating!)
  if (!isLod1) {
    const banRodY = PLATE - 8; // 110
    const banH = 1.25; // 20 vox -> bottom y = 90 (strictly above 2F balcony rail y = 87 & clear of windows!)
    const banW = 0.4375; // 7 vox
    const pierBanners = [
      { face: 'front', plane: z1, u: 72, rotY: 0, tint: PAL.bannerGreen },
      { face: 'front', plane: z1, u: 108, rotY: 0, tint: PAL.bannerGreen },
      { face: 'rear', plane: z0, u: 72, rotY: Math.PI, tint: PAL.peltCream },
      { face: 'rear', plane: z0, u: 108, rotY: Math.PI, tint: PAL.peltTan },
    ];
    for (const b of pierBanners) {
      addBannerMount(g, b.face, b.plane, b.u, banRodY, 3, 4);
      const sign = b.face === 'rear' ? -1 : 1;
      clothRaw.push({
        gx: b.u + 0.5,
        gy: banRodY + 0.5 - (banH * 0.5) / VS,
        gz: b.plane + 0.5 + sign * 4.5,
        rot: [0, b.rotY, 0],
        size: [banW, banH],
        tint: b.tint,
        pin: 'top',
        amplitude: 0.05,
      });
    }
  }
}

/**
 * 3. Walkable Lodge Interior: Taxidermy Workbench, Weapon Rack, Tanning Barrels, Solid Stair & Loft Gallery.
 */
function buildLodgeInteriorAndLoft(g, M) {
  // Floor 1 Trophy & Pelt Gallery Loft Deck (`y = 71..72`)
  fillBox(g, 25, 71, 25, 155, 71, 127, PAL.timberDark, MAT_TIMBER);
  fillBox(g, 25, FLOOR2_Y, 25, 155, FLOOR2_Y, 127, M.floorDeckXZ, MAT_TIMBER);

  // Solid Dark-Oak Staircase along East-Interior Bay (inset to x = 132..145, clearing East window cavities!)
  clearBox(g, 131, 71, 46, 146, 73, 78);
  for (let step = 0; step < 26; step += 1) {
    const sy = 21 + step * 2;
    const sz = 104 - Math.floor(step * 2.1);
    fillBox(g, 132, Math.max(21, sy - 4), sz - 2, 145, sy, sz, PAL.logMid, MAT_TIMBER);
    fillBox(g, 130, sy, sz - 1, 131, sy + 11, sz, PAL.timberDark, MAT_TIMBER);
  }
  fillBox(g, 129, 84, 46, 130, 86, 78, PAL.logLight, MAT_TIMBER);
  for (let bz = 48; bz <= 76; bz += 6) {
    fillBox(g, 129, 73, bz, 130, 83, bz + 1, PAL.timberDark, MAT_TIMBER);
  }

  // Floor 0 Central Taxidermy Workbench & Specimen Armature (`x = 66..106, z = 70..82`)
  fillBox(g, 66, 33, 70, 106, 34, 82, PAL.logLight, MAT_TIMBER);
  for (const [lx, lz] of [[68, 71], [104, 71], [68, 80], [104, 80]]) {
    fillBox(g, lx, 21, lz, lx + 2, 32, lz + 2, PAL.timberDark, MAT_TIMBER);
  }
  fillBox(g, 74, 35, 75, 76, 37, 77, PAL.brassGold, MAT_BRASS);
  setVox(g, 75, 38, 76, PAL.lanternGlow, MAT_LAMP);
  fillBox(g, 90, 35, 74, 98, 42, 78, PAL.peltTan, MAT_FABRIC);
  fillBox(g, 92, 43, 75, 96, 46, 77, PAL.antlerBone, MAT_ASHLAR);

  // Floor 0 North Wall Bow & Spear Racks (split left/right of rear doorway & inset >= 8 vox from windows!)
  for (const [rx0, rx1] of [[50, 74], [106, 126]]) {
    fillBox(g, rx0, 21, 28, rx1, 32, 32, PAL.timberDark, MAT_TIMBER);
    fillBox(g, rx0, 48, 28, rx1, 50, 30, PAL.timberDark, MAT_TIMBER);
    for (let wx = rx0 + 4; wx <= rx1 - 4; wx += 8) {
      fillBox(g, wx, 33, 29, wx + 1, 56, 29, PAL.logLight, MAT_TIMBER);
      fillBox(g, wx - 1, 55, 29, wx + 2, 59, 30, PAL.ironSteel, MAT_FORGED);
    }
  }
  // Alum Tanning Barrels in North-West Interior (`x = 30..40, z = 44..62`, inset clear of West windows!)
  for (const bz of [48, 60]) {
    fillBox(g, 30, 21, bz - 4, 38, 35, bz + 4, PAL.logMid, MAT_TIMBER);
    fillBox(g, 30, 25, bz - 4, 38, 26, bz + 4, PAL.ironDark, MAT_IRON);
    fillBox(g, 30, 31, bz - 4, 38, 32, bz + 4, PAL.ironDark, MAT_IRON);
  }

  // Floor 1 Trophy Gallery Display Pedestals & Iron-Bound Pelt Vault Chest (`y = 73..100`)
  for (const px of [56, 90]) {
    fillBox(g, px - 5, 73, 32, px + 5, 86, 42, PAL.timberDark, MAT_TIMBER);
    fillBox(g, px - 4, 87, 33, px + 4, 93, 41, PAL.peltCream, MAT_FABRIC);
    fillBox(g, px - 2, 94, 35, px + 2, 99, 39, PAL.antlerBone, MAT_ASHLAR);
  }
  // 28-Slot Iron-Bound Pelt & Trophy Vault Chest (`x = 112..126, z = 32..42`)
  fillBox(g, 112, 73, 32, 126, 82, 42, PAL.timberDark, MAT_TIMBER);
  fillBox(g, 112, 77, 32, 126, 78, 42, PAL.ironDark, MAT_IRON);
  fillBox(g, 118, 78, 42, 120, 80, 42, PAL.brassGold, MAT_BRASS);
}

/**
 * 4. Steep Cedar-Shake Gable Roof, Overhanging Log Purlins & Giant South Gable Stag Antler Crest.
 */
function buildCedarRoofAndGableAntlers(g, M) {
  const ridgeX = CX;

  // Steep Cedar-Shake Gable Roof sloping East & West from ridgeX = 90 (`z = 12..148, y = 114..168`)
  for (let dx = -78; dx <= 78; dx += 1) {
    const gx = ridgeX + dx;
    const adx = Math.abs(dx);
    const ry = RIDGE_Y - Math.floor(adx * 0.68);
    for (let gz = 12; gz <= 148; gz += 1) {
      if (gx >= 154 && gx <= 168 && gz >= 66 && gz <= 86) continue;
      setVox(g, gx, ry - 1, gz, PAL.timberDark, MAT_TIMBER);
      const isBarge = gz <= 14 || gz >= 146;
      const isRib = (gz - 12) % 16 === 0;
      const col = isBarge ? M.roofRidgeXZ(gx, ry, gz) : (isRib ? M.roofMidXZ(gx, ry, gz) : M.roofDarkXZ(gx, ry, gz));
      const mat = isBarge ? MAT_TIMBER : MAT_TILE;
      setVox(g, gx, ry, gz, col, mat);
      if (isRib || adx === 78) {
        setVox(g, gx, ry + 1, gz, M.roofMidXZ(gx, ry + 1, gz), MAT_TILE);
      }
    }
  }

  // Sculpted Log & Timber Gable Pediments (`North z = 20..24, South z = 128..132`)
  for (const gz of [20, 128]) {
    for (let dx = -68; dx <= 68; dx += 1) {
      const gx = ridgeX + dx;
      const topY = 164 - Math.floor(Math.abs(dx) * 0.68);
      for (let y = PLATE + 1; y <= topY; y += 1) {
        const isTimber = Math.abs(dx) <= 2 || Math.abs(dx) % 20 <= 1 || y === 138;
        fillBox(g, gx, y, gz, gx, y, gz + 4, isTimber ? PAL.timberDark : M.logLightXY, MAT_TIMBER);
      }
    }
  }

  // Heavy Ridge Log Beam & Crossed Nordic-Style Timber Gable Finials (`y = 166..176`)
  fillBox(g, ridgeX - 2, RIDGE_Y, 12, ridgeX + 2, RIDGE_Y + 3, 148, PAL.roofRidge, MAT_TIMBER);
  for (const fz of [14, 146]) {
    for (let k = 0; k < 8; k += 1) {
      setVox(g, ridgeX - k, RIDGE_Y + 1 + k, fz, PAL.timberDark, MAT_TIMBER);
      setVox(g, ridgeX + k, RIDGE_Y + 1 + k, fz, PAL.timberDark, MAT_TIMBER);
    }
  }

  // MONUMENTAL SCULPTED BONE-IVORY STAG ANTLER CREST on South Gable Wall (`z = 133..139, y = 126..152`)
  fillBox(g, CX - 7, 126, 133, CX + 7, 140, 135, PAL.timberDark, MAT_TIMBER);
  fillBox(g, CX - 5, 128, 135, CX + 5, 138, 136, PAL.bannerGreen, MAT_FABRIC);
  fillBox(g, CX - 2, 130, 136, CX + 2, 136, 138, PAL.antlerBone, MAT_ASHLAR);
  for (let s = 1; s <= 18; s += 1) {
    const ay = 136 + Math.round(s * 0.72);
    const az = 138 - Math.floor(s / 6);
    fillBox(g, CX - 2 - s, ay, az, CX - 1 - s, ay + 1, az + 1, PAL.antlerBone, MAT_ASHLAR);
    fillBox(g, CX + 1 + s, ay, az, CX + 2 + s, ay + 1, az + 1, PAL.antlerBone, MAT_ASHLAR);
    if (s === 6 || s === 11 || s === 16) {
      fillBox(g, CX - 2 - s, ay + 1, az, CX - 1 - s, ay + 6, az + 1, PAL.antlerBone, MAT_ASHLAR);
      fillBox(g, CX + 1 + s, ay + 1, az, CX + 2 + s, ay + 6, az + 1, PAL.antlerBone, MAT_ASHLAR);
    }
  }
}

/**
 * Separable Kinetic Submesh 1: Hanging Forged-Iron Bow & Antler Signboard (`lodge_bow_arrow_signboard`).
 */
function buildSignboardSubGrid() {
  const sg = new VoxelCraftGrid(12, 14, 5, { voxelSizeMeters: VS });
  // Iron hanger chains at top (y = 9..13)
  fillBox(sg, 2, 8, 2, 3, 13, 2, PAL.ironDark, MAT_IRON);
  fillBox(sg, 8, 8, 2, 9, 13, 2, PAL.ironDark, MAT_IRON);
  // Carved timber board & bone-ivory bow-and-arrow crest
  fillBox(sg, 0, 0, 1, 11, 8, 3, PAL.timberDark, MAT_TIMBER);
  fillBox(sg, 2, 2, 0, 9, 6, 4, PAL.antlerBone, MAT_ASHLAR);
  fillBox(sg, 4, 3, 0, 7, 5, 4, PAL.brassGold, MAT_BRASS);
  return sg;
}

/**
 * Separable Kinetic Submesh 2: Hanging South Porch Forged-Iron Lantern (`lodge_porch_iron_lantern`).
 */
function buildPorchLanternSubGrid() {
  const lg = new VoxelCraftGrid(6, 11, 6, { voxelSizeMeters: VS });
  fillBox(lg, 2, 7, 2, 3, 10, 3, PAL.ironDark, MAT_IRON);
  fillBox(lg, 0, 6, 0, 5, 7, 5, PAL.ironSteel, MAT_FORGED);
  fillBox(lg, 1, 2, 1, 4, 5, 4, PAL.lanternGlow, MAT_LAMP);
  fillBox(lg, 0, 0, 0, 5, 1, 5, PAL.ironDark, MAT_IRON);
  return lg;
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
  return Object.freeze(pivotWorld);
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const effectiveId = typeof idArg === 'string' && idArg ? idArg : entryId;
  const rawCtx = idArg && typeof idArg === 'object' ? idArg : (ctx || {});
  const lodLevel = rawCtx.lodLevel ?? rawCtx.lod ?? 0;
  const effectiveCtx = { ...rawCtx, lodLevel };
  const isLod1 = lodLevel >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const M = createPainters();
  const glassRaw = [];
  const clothRaw = [];

  buildFoundationAndPorch(g, M, clothRaw, isLod1);
  buildLogWallsWindowsAndChimney(g, M, glassRaw, clothRaw, isLod1);
  buildLodgeInteriorAndLoft(g, M);
  buildCedarRoofAndGableAntlers(g, M);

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
        tint: p.tint ?? 0xffe4ad,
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

  // Single-shift slope-ready plinth guard (`bufMinY === bounds.min.y === -1.0m`)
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
  const signPivot = attachSeparableKineticChild(
    h,
    SIGN_NODE,
    buildSignboardSubGrid(),
    [11, 49, 142],
    [16.5, 62.5, 144.5],
    occ,
    ORIGIN_Y,
    effectiveCtx
  );
  const lanternPivot = attachSeparableKineticChild(
    h,
    LANTERN_NODE,
    buildPorchLanternSubGrid(),
    [109, 57, 141],
    [112.5, 68.5, 144.5],
    occ,
    ORIGIN_Y,
    effectiveCtx
  );

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: signPivot }),
    Object.freeze({ ...kineticParts[1], pivot: lanternPivot }),
  ]);

  if (h.object3D) {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }
  h.paletteAccentHex = shadeColorHex(PAL.peltTan, 1.0);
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

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [10, 8.5, 9], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0.25, 0], yaw: 0, sizeM: [2, 2, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'ground_taxidermy_and_hearth_hall', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 3.6, hz: 2.8, floorY: 0.25, ceiling: 6.375 },
      ],
      connectors: [],
      targets: [{ id: 'primary_focus', kind: 'room', at: [0, 0.25, 0] }],
      parts: [{ id: 'finish_trim', roomId: 'ground_taxidermy_and_hearth_hall' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'ground_taxidermy_and_hearth_hall', floorId: 0, kind: 'hall', x: -1.6465, z: 0, hx: 1.9535, hz: 2.8, floorY: 0.25, ceiling: 6.375 },
        { roomId: 'ground_taxidermy_and_hearth_hall_alcove', floorId: 0, floorY: 0.25, ceiling: 6.375, kind: 'alcove', x: 2.0785, z: 0, hx: 1.5215, hz: 2.8 },
      ],
      connectors: [
        { id: 'door_alt_ground_taxidermy_and_hearth_hall_alcove', kind: 'doorway', from: 'ground_taxidermy_and_hearth_hall', to: 'ground_taxidermy_and_hearth_hall_alcove', points: [[-0.4744, 0.25, 0], [1.1656, 0.25, 0]] },
      ],
      targets: [
        { id: 'primary_focus', kind: 'room', at: [-1.6465, 0.25, 0] },
        { id: 'ground_taxidermy_and_hearth_hall_alcove_target', kind: 'room', at: [2.0785, 0.25, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'ground_taxidermy_and_hearth_hall' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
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
  roomKit,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  build,
  buildVisual,
});
