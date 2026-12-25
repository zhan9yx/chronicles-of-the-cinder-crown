/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la18_town_housing_cottage_t1.js
 * Unified Single Gold Version (Batch L2-Arch #48) — Settler Homestead Cottage Tier 1:
 * `c7_town_housing_cottage_t1` (领地城镇民居木石农舍一阶 / Settler Homestead Cottage).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `foliage`, `soil`, `silk`, `fabric`, `iron`,
 *   `forged_metal`, `brass`, `emissive_lamp`).
 * - Emerald Bough woodland settler craft: slope-ready 0.875m solid rough-stone plinth (`GRADE = 14`,
 *   `ORIGIN_Y = -0.875m` with single-shift guard), alternating corner stone quoins, `ArchitecturalRelief`
 *   stepped buttresses and arched front doorway (`2.25m x 2.25m` clear walkthrough), warm lime-plaster
 *   half-timber walls, steep weathered slate roof with pure vertical course parity (`Math.floor(y / 3) % 2`),
 *   exposed timber eave corbels, and front/rear gabled dormers with explicitly grounded pediments.
 * - West (-X) stone living-room fireplace with glowing hearth logs and TRUE continuous hollow vertical
 *   smoke flue straight to the open chimney crown; East (+X) lean-to firewood shed with stacked split
 *   logs & endgrain faces; front gabled timber porch + split-rail vegetable garden bed; rear backyard
 *   drying laundry line.
 * - Zero occluded glass across all 12 recessed shuttered & dormer windows (`plane + 0.5 + sign * d`),
 *   zero floating/dropped/shifted/declipped cloth across porch valance, woodshed valance, and rear
 *   drying laundry cloths (`<= 0xf0` RGB channels, `1x1x1` brass pin collars), and 2 separable compact
 *   `VoxelCraftGrid` kinetic submeshes (`cottage_front_door`, `cottage_porch_lantern`).
 * - Reconciled 6-socket / 6-port union (`la18 + p4s2`), `storageProfile` (`slots: 12`), `roomKit`,
 *   and frozen 10-field `frontageSpec` on all 5 required sites (never attached onto `atomicSpec`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero `three`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c7_town_housing_cottage_t1';
export const entryId = id;

const VS = 1 / 16; // 0.0625m architectural craft grain
const DIM_X = 184;
const DIM_Y = 172;
const DIM_Z = 176;
const GRADE = 14; // 0.875m solid rough-stone foundation skirt -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FOLIAGE = 'foliage';
const MAT_SOIL = 'soil';
const MAT_SILK = 'silk';
const MAT_FABRIC = 'fabric';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const DOOR_NODE = 'cottage_front_door';
const LANTERN_NODE = 'cottage_porch_lantern';

const A = 32;
const B = 148;
const C = 32;
const D = 124;
const MID_X = 90;
const FLOOR1_Y = GRADE + 4; // 18 (+0.25m)
const LOFT_Y = 60; // +2.875m
const PLATE = 92; // +4.875m
const RISE = 40;
const RIDGE_Y = PLATE + RISE; // 132 (+7.375m)

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Nominal occupied center (recomputed dynamically after sculpt; aligned to X=16..168 -> 92.5, Z=10..152 -> 81.5)
const NOM_CX = 92.5;
const NOM_CZ = 81.5;
const nomX = (gx) => r4((gx - NOM_CX) * VS);
const nomY = (gy) => r4((gy - GRADE) * VS);
const nomZ = (gz) => r4((gz - NOM_CZ) * VS);

const F1_M = nomY(FLOOR1_Y); // +0.25m
const F2_M = nomY(LOFT_Y + 3); // +3.0625m
const STORY1_M = r4((LOFT_Y - FLOOR1_Y) * VS); // 2.625m
const STORY2_M = r4((PLATE - LOFT_Y) * VS); // 2.0m

const PAL = Object.freeze({
  stoneDeep: 0x555048,
  plinth: 0x6f695f,
  dado: 0x7f786d,
  quoin: 0x948d81,
  chimneyStone: 0x6a645b,
  wallA: 0xdfd3bc,
  wallB: 0xcec1a9,
  timberMid: 0x5a3923,
  timberDark: 0x3f2616,
  plankA: 0xa67348,
  plankB: 0x855934,
  endgrain: 0xc9925a,
  floorWoodA: 0x916640,
  floorWoodB: 0x7a5433,
  pavingA: 0x787166,
  pavingB: 0x635d54,
  soilDark: 0x4b3829,
  slateMain: 0x495c68,
  slateDark: 0x35444f,
  slateMoss: 0x465e54,
  shutter: 0x466654,
  iron: 0x363c45,
  bronze: 0xc49240,
  foliageA: 0x477b45,
  foliageB: 0x3b6939,
  bloomRed: 0xc44b44,
  bloomGold: 0xdfb442,
  quiltWarm: 0x9c4b39, // RGB <= 0xf0
  linen: 0xdcd0b8, // RGB <= 0xf0
  curtainBlue: 0x476f82, // RGB <= 0xf0
  fireGlow: 0xff8230,
  lanternGlow: 0xffd27a,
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
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 9.625,
  depthM: 8.9375,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.4375,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'gabled_timber_entry_porch_and_herb_garden',
      planeCoordM: 4.4688,
      normal: Object.freeze([0, 0, 1]),
      spanM: 9.625,
      flushFace: false,
      cornerType: 'emerald_bough_stone_quoins',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'shuttered_rear_garden_and_laundry_yard',
      planeCoordM: -4.4688,
      normal: Object.freeze([0, 0, -1]),
      spanM: 9.625,
      flushFace: false,
      cornerType: 'emerald_bough_stone_quoins',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_stone_fireplace_through_flue_chimney',
      planeCoordM: -4.8125,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.9375,
      flushFace: false,
      cornerType: 'battered_hearth_chimney',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_lean_to_firewood_shed_wing',
      planeCoordM: 4.8125,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.9375,
      flushFace: false,
      cornerType: 'timber_woodshed_lean_to',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'cottage_front_door_socket',
      portId: 'cottage_entry_door',
      role: 'south_cottage_porch_arch',
      at: Object.freeze([nomX(MID_X), F1_M, nomZ(D)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.25,
      clearHeightM: 2.25,
      thresholdY: F1_M,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_town_housing_cottage_t1',
      minX: -4.8125,
      maxX: 4.8125,
      minZ: -4.4688,
      maxZ: 4.4688,
      baseY: ORIGIN_Y,
      topY: F1_M,
      profile: 'rough_stone_homestead_plinth_with_garden_terrace',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'cottage_rough_stone_dado',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_capital_granite_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, 0.9375]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'cottage_half_timber_lime_plaster',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_capital_half_timber_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([0.9375, nomY(PLATE)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'cottage_hearth_chimney_masonry',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_capital_coursed_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([ORIGIN_Y, nomY(148)]),
      faces: Object.freeze(['left']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_cottage_porch_lantern',
      kind: 'hanging_porch_lantern',
      at: Object.freeze([nomX(MID_X + 0.5), nomY(LOFT_Y - 7), nomZ(D + 17.5)]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: nomY(LOFT_Y - 17),
    }),
    Object.freeze({
      id: 'fix_cottage_front_door',
      kind: 'hinged_plank_door',
      at: Object.freeze([nomX(MID_X - 16.5), F1_M, nomZ(D - 3.5)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: F1_M,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 728,
  name: '领地城镇民居木石农舍一阶',
  nameEn: 'Settler Homestead Cottage',
  lore: '粗石勒脚与灰泥半木构筑成的一层半温馨农舍，门前搭遮雨木廊与菜畦木栅，东侧附披檐柴火棚，西墙立石砌生活壁炉与贯通净烟道高囱，陡坡青瓦屋顶设双面老虎窗与花箱，可安顿四名新垦荒居民。',
  category: 'building',
  polityId: 'concord_emerald_bough',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'territory_housing_t1',
  stories: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  plan: Object.freeze([A, B, C, D]),
  grade: GRADE,
  plate: PLATE,
  minY: ORIGIN_Y,
  doorW: 2.25,
  doorH: 2.25,
  doorClearWidthM: 2.25,
  tags: Object.freeze(['territory_kit', 'resident_housing', 'tier_1', 'settler_cottage', 'residential']),
  kit: Object.freeze({
    upgradeLineId: 'resident_housing',
    tier: 1,
    maxTier: 2,
    prerequisiteId: null,
    buildCostGp: 75,
    timberUnits: 24,
    stoneUnits: 10,
    ironUnits: 2,
    residentBeds: 4,
    jobSlots: 1,
    jobRoleTag: 'settler',
    defenseRating: 6,
  }),
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  walkable: true,
  floors: Object.freeze([0, F2_M]),
  stories: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorBaseY: F1_M,
  doorClearanceMeters: Object.freeze({ width: 2.25, height: 2.25 }),
  plan: Object.freeze({
    a: A,
    b: B,
    c: C,
    d: D,
    mid: MID_X,
    grade: GRADE,
    floor: LOFT_Y,
    plate: PLATE,
    rise: RISE,
    doorHalf: 18,
    doorH: 36,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'cottage_south_porch_door',
      side: 'front',
      x: nomX(MID_X),
      y: F1_M,
      z: nomZ(D),
      clearWidthM: 2.25,
      clearHeightM: 2.25,
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'cottage_living_room_1f',
      name: '一层起居厅与壁炉餐厨间',
      floor: 1,
      floorY: F1_M,
      ceilingY: nomY(LOFT_Y),
      boundsMeters: Object.freeze({ minX: nomX(A + 5), maxX: nomX(B - 5), minY: F1_M, maxY: nomY(LOFT_Y), minZ: nomZ(C + 5), maxZ: nomZ(D - 5) }),
      features: Object.freeze(['西墙贯通烟道生活壁炉', '橡木餐桌与木凳', '储物餐厨边柜', '实心木楼梯通往阁楼']),
    }),
    Object.freeze({
      id: 'cottage_sleeping_loft',
      name: '一层半阁楼温馨睡铺',
      floor: 2,
      floorY: F2_M,
      ceilingY: nomY(PLATE + 12),
      boundsMeters: Object.freeze({ minX: nomX(A + 5), maxX: nomX(B - 5), minY: F2_M, maxY: nomY(PLATE + 12), minZ: nomZ(C + 5), maxZ: nomZ(C + 44) }),
      features: Object.freeze(['木护栏挑高寝阁', '双人温馨木床与暖被', '老虎窗采光与储物箱']),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: DOOR_NODE,
    node: DOOR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([nomX(MID_X - 16.5), F1_M, nomZ(D - 3.5)]),
    range: 1.52,
    speed: 1.4,
    defaultState: 'open',
    description: '南正门西侧锻铁合页橡木农舍大门',
  }),
  Object.freeze({
    id: LANTERN_NODE,
    node: LANTERN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([nomX(MID_X + 0.5), nomY(LOFT_Y - 7), nomZ(D + 17.5)]),
    amplitude: 0.14,
    speed: 1.15,
    phase: 0.0,
    description: '前廊人字木檐下青铜暖光吊灯',
  }),
]);

function makeSocket(sid, approach, contact, exit, part = null) {
  const rec = {
    id: sid,
    approachLocal: Object.freeze({ position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }) }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

export const interactionSockets = Object.freeze([
  makeSocket('cottage_t1_hearth_station', [nomX(MID_X), F1_M, nomZ(D + 16)], [nomX(MID_X), F1_M, nomZ(D - 6)], [nomX(MID_X), F1_M, nomZ(D + 18)]),
  makeSocket('cottage_front_door_socket', [nomX(MID_X), F1_M, nomZ(D + 22)], [nomX(MID_X), F1_M, nomZ(D + 4)], [nomX(MID_X), F1_M, nomZ(D - 10)]),
  makeSocket('cottage_hearth_socket', [nomX(A + 20), F1_M, nomZ(78)], [nomX(A + 10), F1_M, nomZ(78)], [nomX(A + 24), F1_M, nomZ(78)]),
  makeSocket('cottage_dining_seat_socket', [nomX(MID_X), F1_M, nomZ(D - 20)], [nomX(MID_X), nomY(FLOOR1_Y + 8), nomZ(D - 30)], [nomX(MID_X), F1_M, nomZ(D - 16)]),
  makeSocket('cottage_pantry_socket', [nomX(B - 28), F1_M, nomZ(C + 28)], [nomX(B - 20), nomY(FLOOR1_Y + 8), nomZ(C + 18)], [nomX(B - 32), F1_M, nomZ(C + 30)]),
  makeSocket('cottage_porch_lantern_socket', [nomX(MID_X), F1_M, nomZ(D + 22)], [nomX(MID_X), nomY(LOFT_Y - 12), nomZ(D + 17)], [nomX(MID_X), F1_M, nomZ(D + 26)], LANTERN_NODE),
]);

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({
    kind: 'cottage_pantry_chest',
    slots: 12,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'cottage_home_rest',
      kind: 'station',
      domain: 'rest',
      socket: 'cottage_t1_hearth_station',
      at: Object.freeze([nomX(MID_X), F1_M, nomZ(D - 6)]),
    }),
    Object.freeze({
      id: 'cottage_entry_door',
      kind: 'door',
      node: DOOR_NODE,
      socket: 'cottage_front_door_socket',
      at: Object.freeze([nomX(MID_X), F1_M, nomZ(D)]),
    }),
    Object.freeze({
      id: 'cottage_hearth_station',
      kind: 'station',
      domain: 'cooking',
      socket: 'cottage_hearth_socket',
      at: Object.freeze([nomX(A + 10), F1_M, nomZ(78)]),
    }),
    Object.freeze({
      id: 'cottage_dining_bench',
      kind: 'seat',
      socket: 'cottage_dining_seat_socket',
      at: Object.freeze([nomX(MID_X), nomY(FLOOR1_Y + 8), nomZ(D - 30)]),
    }),
    Object.freeze({
      id: 'cottage_pantry_storage',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['food', 'grain', 'firewood', 'tool']),
      socket: 'cottage_pantry_socket',
      at: Object.freeze([nomX(B - 20), nomY(FLOOR1_Y + 8), nomZ(C + 18)]),
    }),
    Object.freeze({
      id: 'cottage_porch_beacon',
      kind: 'control',
      node: LANTERN_NODE,
      socket: 'cottage_porch_lantern_socket',
      at: Object.freeze([nomX(MID_X), nomY(LOFT_Y - 12), nomZ(D + 17)]),
    }),
  ]),
});

// =========================================================================
// Orthogonal Face-Tangent Painters (Emerald Bough Stone, Plaster, Timber, Slate)
// =========================================================================

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function makeCottagePainters() {
  const ashlarBrush = paint('ashlar', PAL.plinth);
  const plasterBrush = paint('plaster', PAL.wallA);
  const slateBrush = paint('tile', PAL.slateMain);
  const endgrainBrush = paint('endgrain', PAL.endgrain);

  const makeAshlar = (plane, hexA, hexB, blockW = 12, courseH = 6) => (x, y, z) => {
    const u = plane === 'xy' ? x : plane === 'zy' ? z : x;
    const v = plane === 'xz' ? z : y;
    const cy = Math.floor(v / courseH);
    const shift = (cy & 1) * (blockW >> 1);
    const cx = Math.floor((u + shift) / blockW);
    const base = ((cx + cy) & 1) === 0 ? hexA : hexB;
    const damp = plane !== 'xz' && y <= GRADE + 10 ? 0.90 + 0.10 * Math.max(0, (y - GRADE) / 10) : 1.0;
    const micro = 0.95 + (Math.round(hash3(cx, cy, plane === 'xy' ? 7 : 19) * 3) / 3) * 0.10;
    if ((cx + cy) % 6 === 0) return shadeColorHex(ashlarBrush(cx * 3, cy * 2, 0), damp * 0.96);
    return shadeColorHex(base, micro * damp);
  };

  const makePlaster = (plane) => (x, y, z) => {
    const u = plane === 'xy' ? x : z;
    const bu = Math.floor(u / 14);
    const by = Math.floor(y / 12);
    const base = ((bu + by) & 1) === 0 ? PAL.wallA : PAL.wallB;
    const micro = 0.97 + hash3(bu, by, plane === 'xy' ? 17 : 31) * 0.06;
    if ((bu + by) % 5 === 0) return shadeColorHex(plasterBrush(bu * 3, by * 3, 0), micro);
    return shadeColorHex(base, micro);
  };

  return {
    stoneDeepXY: makeAshlar('xy', PAL.stoneDeep, PAL.plinth, 12, 6),
    stoneDeepZY: makeAshlar('zy', PAL.stoneDeep, PAL.plinth, 12, 6),
    plinthXY: makeAshlar('xy', PAL.plinth, PAL.dado, 12, 6),
    plinthZY: makeAshlar('zy', PAL.plinth, PAL.dado, 12, 6),
    chimneyZY: makeAshlar('zy', PAL.chimneyStone, PAL.stoneDeep, 10, 5),
    pavingXZ: makeAshlar('xz', PAL.pavingA, PAL.pavingB, 8, 8),
    quoin: (x, y, z) => shadeColorHex(PAL.quoin, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.09),
    plasterXY: makePlaster('xy'),
    plasterZY: makePlaster('zy'),
    timberDark: (x, y, z) => shadeColorHex(PAL.timberDark, 0.94 + hash3(x >> 2, y >> 2, z >> 2) * 0.11),
    timberMid: (x, y, z) => shadeColorHex(PAL.timberMid, 0.94 + hash3(x >> 2, y >> 2, z >> 2) * 0.11),
    plank: (x, y, z) => {
      const px = Math.floor(x / 6);
      const pz = Math.floor(z / 12);
      return shadeColorHex(((px + pz) & 1) === 0 ? PAL.plankA : PAL.plankB, 0.95 + hash3(px, y >> 2, pz) * 0.09);
    },
    plankDark: (x, y, z) => shadeColorHex(PAL.plankB, 0.94 + hash3(x >> 2, y >> 2, z >> 2) * 0.11),
    endgrain: (x, y, z) => shadeColorHex(endgrainBrush(x & ~1, y & ~1, z & ~1), 0.98),
    floorWoodXZ: (x, y, z) => {
      const px = Math.floor(x / 6);
      const pz = Math.floor(z / 12);
      return shadeColorHex(((px + pz) & 1) === 0 ? PAL.floorWoodA : PAL.floorWoodB, 0.95 + hash3(px, 0, pz) * 0.09);
    },
    soil: (x, y, z) => shadeColorHex(PAL.soilDark, 0.92 + hash3(x >> 1, y, z >> 1) * 0.14),
    // Pure vertical course parity eliminates gable roof checkerboarding
    slateRoof: (x, y, z) => {
      const course = Math.floor(y / 3);
      const colIdx = Math.floor(x / 10) + Math.floor(z / 10);
      const base = (course & 1) === 0 ? PAL.slateMain : PAL.slateDark;
      if ((course + colIdx) % 7 === 0) return shadeColorHex(PAL.slateMoss, 0.95 + hash3(colIdx, course, 11) * 0.09);
      if ((course + colIdx) % 9 === 0) return shadeColorHex(slateBrush(colIdx * 2, course * 2, 0), 0.96);
      return shadeColorHex(base, 0.94 + hash3(colIdx, course, 23) * 0.10);
    },
    shutter: (x, y, z) => shadeColorHex(PAL.shutter, 0.94 + hash3(x >> 2, y >> 2, z >> 2) * 0.11),
    iron: (x, y, z) => shadeColorHex(PAL.iron, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.09),
    bronze: (x, y, z) => shadeColorHex(PAL.bronze, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.09),
    foliage: (x, y, z) => shadeColorHex(((x + z) & 2) === 0 ? PAL.foliageA : PAL.foliageB, 0.92 + hash3(x >> 1, y >> 1, z >> 1) * 0.14),
    bloomRed: PAL.bloomRed,
    bloomGold: PAL.bloomGold,
    quiltWarm: (x, y, z) => shadeColorHex(PAL.quiltWarm, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.09),
    linen: (x, y, z) => shadeColorHex(PAL.linen, 0.96 + hash3(x >> 2, y >> 2, z >> 2) * 0.07),
    curtainBlue: (x, y, z) => shadeColorHex(PAL.curtainBlue, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.09),
    fireGlow: PAL.fireGlow,
    lanternGlow: PAL.lanternGlow,
  };
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
}

function clearWall(g, face, plane, u0, v0, d0, u1, v1, d1) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
  const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
  g.clearBox(
    Math.min(p0[0], p1[0]),
    Math.min(p0[1], p1[1]),
    Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]),
    Math.max(p0[1], p1[1]),
    Math.max(p0[2], p1[2]),
  );
}

function addCorniceBand(g, x0, x1, z0, z1, y, proj, col, mat) {
  g.box(x0 - proj, y, z0 - proj, x1 + proj, y + 1, z0, col, mat);
  g.box(x0 - proj, y, z1, x1 + proj, y + 1, z1 + proj, col, mat);
  g.box(x0 - proj, y, z0, x0, y + 1, z1, col, mat);
  g.box(x1, y, z0, x1 + proj, y + 1, z1, col, mat);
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
    g.box(x0, y, z0, x1, Math.min(y + 4, y1), z1, col, MAT_ASHLAR);
  }
}

/**
 * Recessed cottage window with outer timber surround, stone sill, optional blooming flower box
 * kept strictly at `<= sillY - 1` (zero occlusion), sage-green shutters, warm recessed interior
 * backing at d=-5, flush exterior cruciform mullion at d=0, glass pane at d=-2.8.
 */
function carveCottageWindow(g, face, plane, center, sillY, wHalf, h, P, glassSpecs, opts = {}) {
  const topY = sillY + h;
  const stampStone = semanticWallFrame(g, face, plane, MAT_ASHLAR);
  const stampTimber = semanticWallFrame(g, face, plane, MAT_TIMBER);
  const withFlowerBox = opts.flowerBox !== false;
  const withShutters = opts.shutters !== false;

  // Outer timber frame & stone sill (extending to d=-5 for 6-connected recessed glow)
  stampTimber(center - wHalf - 2, sillY - 2, -5, center + wHalf + 2, sillY - 1, 3, P.timberDark, MAT_TIMBER);
  stampTimber(center - wHalf - 2, topY + 1, -1, center + wHalf + 2, topY + 3, 3, P.timberDark, MAT_TIMBER);
  stampTimber(center - wHalf - 2, sillY, -1, center - wHalf - 1, topY, 1, P.timberMid, MAT_TIMBER);
  stampTimber(center + wHalf + 1, sillY, -1, center + wHalf + 2, topY, 1, P.timberMid, MAT_TIMBER);

  // Carve full recessed cavity strictly AFTER frame (d = -4..+2)
  clearWall(g, face, plane, center - wHalf, sillY, -4, center + wHalf, topY, 2);

  // Warm amber interior backing at d = -5 (6-connected to sillY-1, strictly behind glass at d = -2.8)
  stampStone(center - wHalf + 1, sillY, -5, center + wHalf - 1, topY - 1, -5, P.lanternGlow, MAT_LAMP);

  // Flush exterior cruciform oak mullion at d = 0 (proud of glass)
  stampTimber(center, sillY, 0, center, topY, 0, P.timberDark, MAT_TIMBER);
  stampTimber(center - wHalf, sillY + Math.floor(h * 0.5), 0, center + wHalf, sillY + Math.floor(h * 0.5), 0, P.timberDark, MAT_TIMBER);

  if (withFlowerBox) {
    // Keep flower box + foliage strictly at <= sillY - 1 so glazing stays 100% unobstructed!
    stampTimber(center - wHalf - 1, sillY - 5, 1, center + wHalf + 1, sillY - 3, 4, P.plankDark, MAT_TIMBER);
    stampTimber(center - wHalf, sillY - 2, 1, center + wHalf, sillY - 1, 4, P.foliage, MAT_FOLIAGE);
    for (let fu = center - wHalf + 1; fu <= center + wHalf - 1; fu += 3) {
      stampTimber(fu, sillY - 1, 2, fu, sillY - 1, 3, (fu & 1) === 0 ? P.bloomRed : P.bloomGold, MAT_SILK);
    }
  }

  if (withShutters) {
    stampTimber(center - wHalf - 5, sillY, 1, center - wHalf - 3, topY, 2, P.shutter, MAT_TIMBER);
    stampTimber(center + wHalf + 3, sillY, 1, center + wHalf + 5, topY, 2, P.shutter, MAT_TIMBER);
    for (const hy of [sillY + 3, topY - 3]) {
      stampStone(center - wHalf - 4, hy, 2, center - wHalf - 2, hy, 2, P.iron, MAT_IRON);
      stampStone(center + wHalf + 2, hy, 2, center + wHalf + 4, hy, 2, P.iron, MAT_IRON);
    }
  }

  glassSpecs.push({
    face,
    plane,
    u: center + 0.5,
    v: sillY + h * 0.5,
    d: -2.8,
    size: [r4(wHalf * 2 * VS), r4(h * VS)],
    tint: 0xd9c28a,
  });
}

function mountValanceOrLaundry(g, face, outerVox, centerU, rodY, wCells, hCells, tint, phase, kind, P, clothSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const uCenter = centerU + 0.5;

  // Contrasting 1x1x1 MAT_BRASS pin rings strictly on exposed outerVox at t = -0.4, 0, +0.4
  for (const t of [-0.4, 0, 0.4]) {
    const cu = Math.floor(uCenter + t * wCells);
    if (side) {
      g.set(outerVox, rodY, cu, P.bronze(outerVox, rodY, cu), MAT_BRASS);
    } else {
      g.set(cu, rodY, outerVox, P.bronze(cu, rodY, outerVox), MAT_BRASS);
    }
  }

  const normalPos = sign > 0 ? outerVox + 1.05 : outerVox + 0.05;
  const posY = rodY - hCells * 0.5;
  const rotY = face === 'front' ? 0 : face === 'rear' ? Math.PI : face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;

  clothSpecs.push({
    pos: side ? [normalPos, posY, uCenter] : [uCenter, posY, normalPos],
    rotation: [0, rotY, 0],
    size: [r4(wCells * VS), r4(hCells * VS)],
    tint,
    pin: 'top',
    kind,
    amplitude: kind === 'bunting' ? 0.075 : 0.04,
    phase,
  });
}

function buildCottageVoxels(P) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. ROUGH-STONE SOLID FOUNDATION (y = 0..GRADE+14) & YARD APRONS
  // =========================================================================
  g.box(A - 4, 0, C - 4, B + 4, GRADE - 1, D + 4, P.stoneDeepXY, MAT_STONE);
  g.box(A - 2, GRADE, C - 2, B + 2, GRADE + 4, D + 2, P.plinthXY, MAT_ASHLAR);
  g.box(A, GRADE + 5, C, B, GRADE + 14, C + 4, P.plinthXY, MAT_ASHLAR);
  g.box(A, GRADE + 5, D - 4, B, GRADE + 14, D, P.plinthXY, MAT_ASHLAR);
  g.box(A, GRADE + 5, C, A + 4, GRADE + 14, D, P.plinthZY, MAT_ASHLAR);
  g.box(B - 4, GRADE + 5, C, B, GRADE + 14, D, P.plinthZY, MAT_ASHLAR);
  addCorniceBand(g, A, B, C, D, GRADE + 14, 2, P.quoin, MAT_ASHLAR);

  // Front (+Z) stone porch apron & garden terrace
  g.box(A - 2, 0, D + 1, B + 2, GRADE - 1, D + 28, P.stoneDeepXY, MAT_STONE);
  g.box(A, GRADE, D + 1, B, GRADE + 2, D + 26, P.pavingXZ, MAT_STONE);
  for (let s = 0; s < 3; s += 1) {
    g.box(MID_X - 18, GRADE + s, D + 1, MID_X + 18, GRADE + s + 1, D + 20 - s * 4, P.pavingXZ, MAT_ASHLAR);
  }

  // East (+X) firewood shed plinth & West (-X) chimney hearth plinth
  g.box(B + 1, 0, 48, B + 20, GRADE - 1, 108, P.stoneDeepZY, MAT_STONE);
  g.box(B + 1, GRADE, 50, B + 18, GRADE + 4, 106, P.plinthZY, MAT_ASHLAR);
  g.box(A - 16, 0, 62, A - 1, GRADE - 1, 94, P.stoneDeepZY, MAT_STONE);
  g.box(A - 14, GRADE, 64, A - 1, GRADE + 4, 92, P.plinthZY, MAT_ASHLAR);

  // Rear (-Z) backyard drying stone terrace
  g.box(A + 16, 0, C - 22, B - 16, GRADE - 1, C - 1, P.stoneDeepXY, MAT_STONE);
  g.box(A + 18, GRADE, C - 20, B - 18, GRADE + 2, C - 1, P.pavingXZ, MAT_STONE);

  // =========================================================================
  // 2. HALF-TIMBERED LIME-PLASTER COTTAGE WALLS (1.5-STORY)
  // =========================================================================
  g.box(A, GRADE + 15, C, B, PLATE, C + 4, P.plasterXY, MAT_PLASTER);
  g.box(A, GRADE + 15, D - 4, B, PLATE, D, P.plasterXY, MAT_PLASTER);
  g.box(A, GRADE + 15, C, A + 4, PLATE, D, P.plasterZY, MAT_PLASTER);
  g.box(B - 4, GRADE + 15, C, B, PLATE, D, P.plasterZY, MAT_PLASTER);
  addCorniceBand(g, A, B, C, D, LOFT_Y, 2, P.timberMid, MAT_TIMBER);
  addCorniceBand(g, A, B, C, D, PLATE - 2, 2, P.timberDark, MAT_TIMBER);

  // Hollow 1.5-story interior & rear mezzanine sleeping loft deck
  g.clearBox(A + 5, GRADE + 5, C + 5, B - 5, PLATE + 24, D - 5);
  g.box(A + 5, FLOOR1_Y, C + 5, B - 5, FLOOR1_Y, D - 5, P.floorWoodXZ, MAT_TIMBER);
  g.box(A + 5, LOFT_Y, C + 5, B - 5, LOFT_Y + 3, C + 44, P.plank, MAT_TIMBER);

  // =========================================================================
  // 3. CORNER QUOINS, ARCHITECTURAL RELIEF STEPPED PIERS & HALF-TIMBERING
  // =========================================================================
  addQuoinColumn(g, A, C, GRADE + 5, LOFT_Y, -1, -1, P.quoin);
  addQuoinColumn(g, B, C, GRADE + 5, LOFT_Y, 1, -1, P.quoin);
  addQuoinColumn(g, A, D, GRADE + 5, LOFT_Y, -1, 1, P.quoin);
  addQuoinColumn(g, B, D, GRADE + 5, LOFT_Y, 1, 1, P.quoin);

  const frontStamp = semanticWallFrame(g, 'front', D, MAT_ASHLAR);
  const rearStamp = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStamp = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStamp = semanticWallFrame(g, 'right', B, MAT_ASHLAR);

  for (const bx of [A + 5, MID_X - 24, MID_X + 24, B - 5]) {
    steppedPier(frontStamp, { center: bx, base: GRADE, spring: PLATE - 6, half: 3, stone: P.plinthXY, trim: P.quoin });
    steppedPier(rearStamp, { center: bx, base: GRADE, spring: PLATE - 6, half: 3, stone: P.plinthXY, trim: P.quoin });
  }
  steppedPier(rearStamp, { center: MID_X, base: GRADE, spring: PLATE - 4, half: 4, stone: P.plinthXY, trim: P.quoin });

  for (const bz of [C + 8, D - 8]) {
    steppedPier(leftStamp, { center: bz, base: GRADE, spring: PLATE - 6, half: 3, stone: P.plinthZY, trim: P.quoin });
    steppedPier(rightStamp, { center: bz, base: GRADE, spring: PLATE - 6, half: 3, stone: P.plinthZY, trim: P.quoin });
  }

  // Projecting dark-oak half-timber framing posts & diagonal struts
  for (const tx of [A + 2, A + 32, MID_X - 22, MID_X + 22, B - 32, B - 2]) {
    g.box(tx - 1, GRADE + 15, D, tx + 1, PLATE, D + 1, P.timberMid, MAT_TIMBER);
    g.box(tx - 1, GRADE + 15, C - 1, tx + 1, PLATE, C, P.timberMid, MAT_TIMBER);
  }
  for (const tz of [C + 2, C + 32, D - 32, D - 2]) {
    g.box(A - 1, GRADE + 15, tz - 1, A, PLATE, tz + 1, P.timberMid, MAT_TIMBER);
    g.box(B, GRADE + 15, tz - 1, B + 1, PLATE, tz + 1, P.timberMid, MAT_TIMBER);
  }
  for (let i = 0; i < 16; i += 1) {
    g.box(A + 8 + i, LOFT_Y + 3 + i, C - 1, A + 9 + i, LOFT_Y + 4 + i, C, P.timberDark, MAT_TIMBER);
    g.box(B - 8 - i, LOFT_Y + 3 + i, C - 1, B - 9 - i, LOFT_Y + 4 + i, C, P.timberDark, MAT_TIMBER);
    g.box(A - 1, LOFT_Y + 3 + i, C + 8 + i, A, LOFT_Y + 4 + i, C + 9 + i, P.timberDark, MAT_TIMBER);
    g.box(B, LOFT_Y + 3 + i, D - 8 - i, B + 1, LOFT_Y + 4 + i, D - 9 - i, P.timberDark, MAT_TIMBER);
  }

  // =========================================================================
  // 4. STEEP PITCHED SLATE-SHINGLE ROOF, EAVE CORBELS & GROUNDED DORMERS
  // =========================================================================
  const halfDepth = Math.floor((D - C) / 2); // 46
  const zCenter = Math.floor((C + D) / 2); // 78
  for (let dy = 0; dy <= RISE; dy += 1) {
    const y = PLATE + dy;
    const zSpan = Math.max(2, Math.round((halfDepth + 6) * (1 - dy / RISE)));
    const zSouth = zCenter + zSpan;
    const zNorth = zCenter - zSpan;
    // 4-vox thick sloped slate roof shells (pure vertical course parity)
    g.box(A - 6, y, Math.max(zCenter, zSouth - 4), B + 6, y, zSouth, P.slateRoof, MAT_TILE);
    g.box(A - 6, y, zNorth, B + 6, y, Math.min(zCenter, zNorth + 4), P.slateRoof, MAT_TILE);
    // West & East triangular plaster gable walls cleanly up under roof slope
    if (zSpan > 6 && dy < RISE - 1) {
      const zW0 = Math.max(C, zNorth + 4);
      const zW1 = Math.min(D, zSouth - 4);
      if (zW1 > zW0) {
        g.box(A, y, zW0, A + 4, y, zW1, P.plasterZY, MAT_PLASTER);
        g.box(B - 4, y, zW0, B, y, zW1, P.plasterZY, MAT_PLASTER);
      }
    }
    // Dark oak gable bargeboards
    g.box(A - 6, y, Math.max(zCenter, zSouth - 2), A - 5, y, zSouth, P.timberDark, MAT_TIMBER);
    g.box(A - 6, y, zNorth, A - 5, y, Math.min(zCenter, zNorth + 2), P.timberDark, MAT_TIMBER);
    g.box(B + 5, y, Math.max(zCenter, zSouth - 2), B + 6, y, zSouth, P.timberDark, MAT_TIMBER);
    g.box(B + 5, y, zNorth, B + 6, y, Math.min(zCenter, zNorth + 2), P.timberDark, MAT_TIMBER);
  }
  // Oak ridge beam & bronze end finials
  g.box(A - 7, RIDGE_Y, zCenter - 2, B + 7, RIDGE_Y + 2, zCenter + 2, P.timberDark, MAT_TIMBER);
  g.box(A - 7, RIDGE_Y + 3, zCenter - 1, A - 5, RIDGE_Y + 6, zCenter + 1, P.bronze, MAT_BRASS);
  g.box(B + 5, RIDGE_Y + 3, zCenter - 1, B + 7, RIDGE_Y + 6, zCenter + 1, P.bronze, MAT_BRASS);

  // Projecting timber eave corbel brackets along front & rear eaves
  for (let rx = A; rx <= B; rx += 8) {
    g.box(rx - 1, PLATE - 5, D + 1, rx + 1, PLATE - 3, D + 3, P.timberDark, MAT_TIMBER);
    g.box(rx - 1, PLATE - 2, D + 1, rx + 1, PLATE - 1, D + 5, P.timberMid, MAT_TIMBER);
    g.box(rx - 1, PLATE - 5, C - 3, rx + 1, PLATE - 3, C - 1, P.timberDark, MAT_TIMBER);
    g.box(rx - 1, PLATE - 2, C - 5, rx + 1, PLATE - 1, C - 1, P.timberMid, MAT_TIMBER);
  }
  g.box(A - 1, PLATE + 14, C + 14, A, PLATE + 16, D - 14, P.timberMid, MAT_TIMBER);
  g.box(B, PLATE + 14, C + 14, B + 1, PLATE + 16, D - 14, P.timberMid, MAT_TIMBER);

  // Front (+Z) & Rear (-Z) Roof Gable Dormers (explicitly grounded gable pediments against pruneFloatingVoxels!)
  for (const [dz, dir] of [[D - 2, 1], [C + 2, -1]]) {
    const z0 = dir > 0 ? dz - 16 : dz - 6;
    const z1 = dir > 0 ? dz + 6 : dz + 16;
    const facePlane = dir > 0 ? z1 : z0;
    const faceName = dir > 0 ? 'front' : 'rear';
    g.box(MID_X - 13, PLATE - 3, z0, MID_X + 13, PLATE + 18, z1, P.plasterXY, MAT_PLASTER);
    g.box(MID_X - 13, PLATE - 3, facePlane - (dir > 0 ? 1 : 0), MID_X - 11, PLATE + 18, facePlane + (dir > 0 ? 0 : 1), P.timberMid, MAT_TIMBER);
    g.box(MID_X + 11, PLATE - 3, facePlane - (dir > 0 ? 1 : 0), MID_X + 13, PLATE + 18, facePlane + (dir > 0 ? 0 : 1), P.timberMid, MAT_TIMBER);
    // Explicitly fill dormer gable pediment triangle BEFORE pitched slate dormer roof
    for (let step = 0; step <= 11; step += 1) {
      const pw = Math.max(1, 13 - Math.round((step * 13) / 11));
      g.box(MID_X - pw, PLATE + 17 + step, z0, MID_X + pw, PLATE + 17 + step, z1, P.plasterXY, MAT_PLASTER);
    }
    for (let step = 0; step <= 11; step += 1) {
      const hw = Math.max(1, 16 - Math.round((step * 16) / 11));
      g.box(MID_X - hw, PLATE + 17 + step, z0 - 2, MID_X + hw, PLATE + 18 + step, z1 + 2, P.slateRoof, MAT_TILE);
    }
    carveCottageWindow(g, faceName, facePlane, MID_X, PLATE + 1, 6, 12, P, glassSpecs, { flowerBox: true, shutters: false });
  }

  // =========================================================================
  // 5. FRONT (+Z) SHELTERED TIMBER PORCH, VEGETABLE GARDEN & PORCH VALANCE
  // =========================================================================
  // Arched cottage doorway (2.25m x 2.25m clear walkthrough: x = MID_X-18..MID_X+18, y = GRADE+5..GRADE+41)
  g.clearBox(MID_X - 18, GRADE + 5, D - 6, MID_X + 18, GRADE + 41, D + 4);
  archRing(frontStamp, {
    center: MID_X,
    spring: GRADE + 25,
    radius: 16,
    thickness: 3,
    depth: 3,
    stone: P.quoin,
    joint: P.plinthXY,
    key: P.bronze,
  });
  g.box(MID_X - 20, GRADE + 5, D - 2, MID_X - 18, GRADE + 38, D + 2, P.timberDark, MAT_TIMBER);
  g.box(MID_X + 18, GRADE + 5, D - 2, MID_X + 20, GRADE + 38, D + 2, P.timberDark, MAT_TIMBER);

  // Cozy Gabled Timber Porch (x = MID_X - 21..MID_X + 21, z = D + 1..D + 20)
  for (const px of [MID_X - 19, MID_X + 19]) {
    g.box(px - 2, GRADE + 2, D + 15, px + 2, GRADE + 10, D + 19, P.plinthXY, MAT_ASHLAR);
    g.box(px - 1, GRADE + 11, D + 16, px + 1, LOFT_Y - 5, D + 18, P.timberMid, MAT_TIMBER);
  }
  g.box(MID_X - 21, LOFT_Y - 7, D + 15, MID_X + 21, LOFT_Y - 4, D + 19, P.timberDark, MAT_TIMBER);
  // Porch side beams connecting back to main wall
  g.box(MID_X - 20, LOFT_Y - 7, D, MID_X - 18, LOFT_Y - 4, D + 16, P.timberDark, MAT_TIMBER);
  g.box(MID_X + 18, LOFT_Y - 7, D, MID_X + 20, LOFT_Y - 4, D + 16, P.timberDark, MAT_TIMBER);
  // Grounded porch gable pediment & slate gable roof
  for (let step = 0; step <= 11; step += 1) {
    const pw = Math.max(1, 20 - Math.round((step * 20) / 11));
    g.box(MID_X - pw, LOFT_Y - 4 + step, D + 1, MID_X + pw, LOFT_Y - 4 + step, D + 19, P.plasterXY, MAT_PLASTER);
  }
  for (let step = 0; step <= 12; step += 1) {
    const hw = Math.max(1, 24 - Math.round((step * 24) / 12));
    g.box(MID_X - hw, LOFT_Y - 4 + step, D - 1, MID_X + hw, LOFT_Y - 3 + step, D + 22, P.slateRoof, MAT_TILE);
  }

  // Front porch valance (`kind: 'awning'`, multiple-of-5 width = 25 vox = 1.5625m, height = 5 vox)
  mountValanceOrLaundry(g, 'front', D + 19, MID_X, LOFT_Y - 7, 25, 5, PAL.curtainBlue, 0.3, 'awning', P, clothSpecs);

  // Front-West Split-Rail Fenced Vegetable & Herb Garden Bed
  const GX0 = A + 2;
  const GX1 = MID_X - 23;
  g.box(GX0 + 2, GRADE + 2, D + 4, GX1 - 2, GRADE + 5, D + 22, P.plankDark, MAT_TIMBER);
  g.box(GX0 + 3, GRADE + 5, D + 5, GX1 - 3, GRADE + 5, D + 21, P.soil, MAT_SOIL);
  for (const rz of [D + 7, D + 13, D + 19]) {
    g.box(GX0 + 4, GRADE + 6, rz, GX1 - 4, GRADE + 8, rz + 2, P.foliage, MAT_FOLIAGE);
    g.box(GX0 + 7, GRADE + 9, rz, GX0 + 11, GRADE + 9, rz + 1, P.bloomGold, MAT_SILK);
    g.box(GX1 - 12, GRADE + 9, rz, GX1 - 8, GRADE + 9, rz + 1, P.bloomRed, MAT_SILK);
  }
  for (const fx of [GX0, Math.floor((GX0 + GX1) * 0.5), GX1 - 1]) {
    g.box(fx, GRADE + 2, D + 23, fx + 1, GRADE + 12, D + 24, P.timberMid, MAT_TIMBER);
  }
  g.box(GX0, GRADE + 8, D + 23, GX1, GRADE + 9, D + 24, P.plank, MAT_TIMBER);

  // Front-East wooden porch bench
  g.box(MID_X + 25, GRADE + 2, D + 8, B - 8, GRADE + 8, D + 15, P.plankDark, MAT_TIMBER);
  g.clearBox(MID_X + 28, GRADE + 2, D + 8, B - 11, GRADE + 6, D + 15);

  // =========================================================================
  // 6. WEST (-X) LIVING-ROOM STONE FIREPLACE & TRUE HOLLOW THROUGH-FLUE CHIMNEY
  // =========================================================================
  g.box(A - 12, GRADE + 5, 66, A + 6, LOFT_Y + 8, 90, P.chimneyZY, MAT_ASHLAR);
  g.box(A - 10, LOFT_Y + 9, 69, A + 3, 142, 87, P.chimneyZY, MAT_ASHLAR);
  // Corbelled stone chimney crown & forged-iron cap rim (y = 142..148)
  g.box(A - 12, 142, 67, A + 5, 145, 89, P.quoin, MAT_ASHLAR);
  g.box(A - 10, 146, 69, A + 3, 148, 87, P.iron, MAT_FORGED);
  // Carve open living-room firebox (+X) & TRUE HOLLOW VERTICAL SMOKE FLUE straight to sky!
  g.clearBox(A - 5, GRADE + 8, 72, A + 7, GRADE + 26, 84);
  g.clearBox(A - 6, GRADE + 16, 74, A, 150, 82);
  g.box(A - 4, GRADE + 6, 74, A + 2, GRADE + 9, 82, P.fireGlow, MAT_LAMP);
  g.box(A + 4, GRADE + 27, 68, A + 9, GRADE + 29, 88, P.timberDark, MAT_TIMBER);

  // =========================================================================
  // 7. EAST (+X) LEAN-TO FIREWOOD SHED & REAR BACKYARD DRYING LAUNDRY LINE
  // =========================================================================
  for (const pz of [52, 78, 104]) {
    g.box(B + 15, GRADE + 5, pz - 1, B + 17, GRADE + 34, pz + 1, P.timberMid, MAT_TIMBER);
  }
  g.box(B + 14, GRADE + 33, 50, B + 18, GRADE + 35, 106, P.timberDark, MAT_TIMBER);
  for (let dx = 0; dx <= 18; dx += 1) {
    const cy = GRADE + 42 - Math.floor((dx * 9) / 18);
    g.box(B + dx, cy, 48, B + dx, cy + 2, 108, P.slateRoof, MAT_TILE);
  }
  // Stacked split firewood cords (bark body + bright endgrain faces)
  g.box(B + 2, GRADE + 5, 56, B + 12, GRADE + 20, 82, P.timberDark, MAT_TIMBER);
  g.box(B + 12, GRADE + 6, 57, B + 12, GRADE + 19, 81, P.endgrain, MAT_TIMBER);
  // Chopping stump
  g.box(B + 5, GRADE + 5, 90, B + 11, GRADE + 14, 96, P.timberMid, MAT_TIMBER);
  g.box(B + 5, GRADE + 15, 90, B + 11, GRADE + 15, 96, P.endgrain, MAT_TIMBER);

  // East woodshed eave canvas wind-flap (`kind: 'awning'`, 30 vox = 1.875m wide, 5 vox tall)
  mountValanceOrLaundry(g, 'right', B + 18, 78, GRADE + 33, 30, 5, PAL.linen, 1.7, 'awning', P, clothSpecs);

  // Rear (-Z) Backyard Drying Laundry Line (`kind: 'bunting'`, 2-vox thick iron rod with 1x1x1 brass clamps)
  g.box(A + 24, GRADE + 2, C - 16, A + 26, GRADE + 32, C - 14, P.timberMid, MAT_TIMBER);
  g.box(B - 26, GRADE + 2, C - 16, B - 24, GRADE + 32, C - 14, P.timberMid, MAT_TIMBER);
  g.box(A + 25, GRADE + 29, C - 16, B - 25, GRADE + 30, C - 15, P.iron, MAT_FORGED);
  mountValanceOrLaundry(g, 'rear', C - 16, MID_X - 16, GRADE + 29, 10, 14, PAL.linen, 0.5, 'bunting', P, clothSpecs);
  mountValanceOrLaundry(g, 'rear', C - 16, MID_X + 16, GRADE + 29, 10, 14, PAL.quiltWarm, 1.3, 'bunting', P, clothSpecs);

  // =========================================================================
  // 8. RECESSED WARM-LIT WINDOWS WITH SHUTTERS & FLOWER BOXES (0 OCCLUSION)
  // =========================================================================
  // Front (+Z) 1F windows
  carveCottageWindow(g, 'front', D, A + 17, GRADE + 18, 6, 18, P, glassSpecs, { flowerBox: true });
  carveCottageWindow(g, 'front', D, B - 17, GRADE + 18, 6, 18, P, glassSpecs, { flowerBox: true });

  // Rear (-Z) 1F windows (centers A+18, B-18 — inset interior stair clears both cleanly!)
  carveCottageWindow(g, 'rear', C, A + 18, GRADE + 18, 6, 18, P, glassSpecs, { flowerBox: true });
  carveCottageWindow(g, 'rear', C, B - 18, GRADE + 18, 6, 18, P, glassSpecs, { flowerBox: true });

  // West (-X) 1F & 2F windows flanking chimney (z = C+19 = 51 and z = D-19 = 105)
  carveCottageWindow(g, 'left', A, C + 19, GRADE + 18, 6, 18, P, glassSpecs, { flowerBox: true });
  carveCottageWindow(g, 'left', A, D - 19, GRADE + 18, 6, 18, P, glassSpecs, { flowerBox: true });
  carveCottageWindow(g, 'left', A, C + 19, LOFT_Y + 6, 6, 16, P, glassSpecs, { flowerBox: false });
  carveCottageWindow(g, 'left', A, D - 19, LOFT_Y + 6, 6, 16, P, glassSpecs, { flowerBox: false });

  // East (+X) 2F windows above woodshed lean-to roof
  carveCottageWindow(g, 'right', B, C + 19, LOFT_Y + 6, 6, 16, P, glassSpecs, { flowerBox: true });
  carveCottageWindow(g, 'right', B, D - 19, LOFT_Y + 6, 6, 16, P, glassSpecs, { flowerBox: true });

  // =========================================================================
  // 9. ENTERABLE 1.5-STORY INTERIOR: LIVING ROOM, SOLID STAIRS & SLEEPING LOFT
  // =========================================================================
  // Solid passable wooden staircase inset 12 vox from rear wall (z = C + 12..C + 26) so rear windows stay 100% clear!
  const STAIR_X0 = A + 14;
  const STAIR_Z0 = C + 12;
  const STAIR_Z1 = C + 26;
  g.clearBox(STAIR_X0 - 4, LOFT_Y, STAIR_Z0 - 1, STAIR_X0 + 62, LOFT_Y + 3, STAIR_Z1 + 2);
  for (let t = 0; t < 15; t += 1) {
    const sx0 = STAIR_X0 + t * 4;
    const sx1 = sx0 + 4;
    const syTop = GRADE + 6 + t * 3;
    g.box(sx0, GRADE + 5, STAIR_Z0, sx1, syTop, STAIR_Z1, P.plankDark, MAT_TIMBER);
    g.box(sx0, syTop, STAIR_Z0, sx1, syTop, STAIR_Z1, P.plank, MAT_TIMBER);
  }
  // Mezzanine loft safety railing overlooking 1F living room
  g.box(A + 6, LOFT_Y + 4, C + 43, B - 6, LOFT_Y + 14, C + 44, P.timberMid, MAT_TIMBER);
  g.clearBox(A + 8, LOFT_Y + 6, C + 43, B - 8, LOFT_Y + 11, C + 44);
  for (let px = A + 10; px <= B - 10; px += 8) {
    g.box(px, LOFT_Y + 4, C + 43, px + 1, LOFT_Y + 14, C + 44, P.timberDark, MAT_TIMBER);
  }

  // 1F Cozy Dining Table, Benches & Pantry Sideboard Chest
  g.box(MID_X - 10, GRADE + 5, D - 38, MID_X + 14, GRADE + 15, D - 24, P.plankDark, MAT_TIMBER);
  g.clearBox(MID_X - 7, GRADE + 5, D - 36, MID_X + 11, GRADE + 13, D - 26);
  g.box(B - 30, GRADE + 5, C + 14, B - 12, GRADE + 16, C + 24, P.timberMid, MAT_TIMBER);
  g.box(B - 31, GRADE + 17, C + 13, B - 11, GRADE + 18, C + 25, P.plank, MAT_TIMBER);
  g.box(B - 22, GRADE + 11, C + 25, B - 20, GRADE + 13, C + 25, P.bronze, MAT_BRASS);

  // 1.5F Sleeping Loft Twin Settler Beds
  g.box(B - 34, LOFT_Y + 4, C + 8, B - 12, LOFT_Y + 11, C + 22, P.quiltWarm, MAT_SILK);
  g.box(B - 34, LOFT_Y + 4, C + 8, B - 12, LOFT_Y + 7, C + 22, P.timberDark, MAT_TIMBER);
  g.box(B - 18, LOFT_Y + 11, C + 10, B - 13, LOFT_Y + 13, C + 20, P.linen, MAT_FABRIC);

  g.box(B - 34, LOFT_Y + 4, C + 26, B - 12, LOFT_Y + 11, C + 38, P.curtainBlue, MAT_SILK);
  g.box(B - 34, LOFT_Y + 4, C + 26, B - 12, LOFT_Y + 7, C + 38, P.timberDark, MAT_TIMBER);
  g.box(B - 18, LOFT_Y + 11, C + 28, B - 13, LOFT_Y + 13, C + 36, P.linen, MAT_FABRIC);

  for (const bx of [A + 28, MID_X, B - 28]) {
    g.box(bx - 2, PLATE - 2, C + 5, bx + 2, PLATE + 1, D - 5, P.timberDark, MAT_TIMBER);
  }
  g.box(MID_X, LOFT_Y - 5, D - 31, MID_X, PLATE, D - 31, P.iron, MAT_FORGED);
  g.box(MID_X - 1, LOFT_Y - 8, D - 32, MID_X + 1, LOFT_Y - 5, D - 30, P.lanternGlow, MAT_LAMP);

  return { g, glassSpecs, clothSpecs };
}

function measureOccupiedBounds(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const W = g.dimX;
  const Dg = g.dimZ;
  const WD = W * Dg;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const y = Math.floor(i / WD);
    const rem = i - y * WD;
    const z = Math.floor(rem / W);
    const x = rem - z * W;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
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
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
  };
}

// =========================================================================
// Separable Compact Canonical Kinetic Submeshes
// =========================================================================

function buildFrontDoorGrid(P) {
  // Parked open inside West jamb: x = MID_X-17..MID_X-15 (3), y = GRADE+5..GRADE+35 (31), z = D-18..D-3 (16)
  const sg = new VoxelCraftGrid(3, 31, 16, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 2, 30, 15, P.plankDark, MAT_TIMBER);
  sg.box(0, 2, 2, 2, 28, 13, P.plank, MAT_TIMBER);
  sg.box(0, 7, 1, 2, 8, 13, P.iron, MAT_FORGED);
  sg.box(0, 22, 1, 2, 23, 13, P.iron, MAT_FORGED);
  sg.box(0, 14, 3, 2, 16, 5, P.bronze, MAT_BRASS);
  return sg;
}

function buildPorchLanternGrid(P) {
  // Suspended beneath front porch crossbeam: x = MID_X-2..MID_X+2 (5), y = LOFT_Y-17..LOFT_Y-8 (10), z = D+15..D+19 (5)
  const sg = new VoxelCraftGrid(5, 10, 5, { voxelSizeMeters: VS });
  sg.box(2, 7, 2, 2, 9, 2, P.iron, MAT_FORGED);
  sg.box(0, 6, 0, 4, 6, 4, P.bronze, MAT_BRASS);
  sg.box(1, 2, 1, 3, 5, 3, P.lanternGlow, MAT_LAMP);
  sg.box(0, 1, 0, 4, 1, 4, P.iron, MAT_FORGED);
  sg.box(2, 0, 2, 2, 0, 2, P.bronze, MAT_BRASS);
  return sg;
}

function buildKineticSubmesh(nodeName, subGrid, offset, pivotGrid, rootOcc, lodLevel, ctx) {
  ctx?.inspectGrid?.(subGrid, nodeName, offset);
  const subOcc = measureOccupiedBounds(subGrid);
  const subRes = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel,
    groundOffsetY: 0,
  });
  const rawBuffers = subRes?.object3D?.buffers ?? [];
  const pivotWorld = [
    r4((pivotGrid[0] - rootOcc.cx) * VS),
    r4((pivotGrid[1] - GRADE) * VS),
    r4((pivotGrid[2] - rootOcc.cz) * VS),
  ];
  const dx = (offset[0] + subOcc.cx - pivotGrid[0]) * VS;
  const dy = (offset[1] + subOcc.minY - pivotGrid[1]) * VS;
  const dz = (offset[2] + subOcc.cz - pivotGrid[2]) * VS;
  const buffers = rawBuffers.map((b) => {
    const pos = new Float32Array(b.positions.length);
    for (let i = 0; i < b.positions.length; i += 3) {
      pos[i] = b.positions[i] + dx;
      pos[i + 1] = b.positions[i + 1] + dy;
      pos[i + 2] = b.positions[i + 2] + dz;
    }
    return { ...b, name: b.materialKey, positions: pos };
  });
  return {
    pivotWorld: Object.freeze(pivotWorld),
    node: {
      name: nodeName,
      type: 'Group',
      isGroup: true,
      isBone: true,
      position: { x: pivotWorld[0], y: pivotWorld[1], z: pivotWorld[2] },
      pivot: { x: pivotWorld[0], y: pivotWorld[1], z: pivotWorld[2] },
      rotation: { x: 0, y: 0, z: 0 },
      quaternion: { x: 0, y: 0, z: 0, w: 1 },
      scale: { x: 1, y: 1, z: 1 },
      buffers,
      children: [],
    },
  };
}

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.5,7.5,8],"options":["plan_primary","plan_alt"]},{"id":"cottage_loft_stair","kind":"stair","at":[-0.125,0,-1.9],"yaw":0,"sizeM":[3.5,5.5,1.8],"options":["stair_oak"]},{"id":"finish_trim","kind":"wall","at":[-0.125,0.25,-0.625],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_timber","trim_weathered"]},{"id":"cottage_loft_stair_alt","kind":"stair","at":[0.125,0,-1.9],"yaw":0,"sizeM":[3.5,5.5,1.8],"options":["stair_oak_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"cottage_living_room_1f","floorId":0,"kind":"hall","x":-0.125,"z":-0.625,"hx":3.3125,"hz":2.5625,"floorY":0.25,"ceiling":2.625},{"roomId":"cottage_sleeping_loft","floorId":1,"kind":"gallery","x":-0.125,"z":-1.9062,"hx":3.3125,"hz":1.2812,"floorY":3.125,"ceiling":2}],"connectors":[{"id":"cottage_loft_stair","kind":"stair","from":"cottage_living_room_1f","to":"cottage_sleeping_loft"}],"targets":[{"id":"living_room_focus","kind":"room","at":[-0.125,0.25,-0.625]},{"id":"sleeping_loft_focus","kind":"room","at":[-0.125,3.125,-1.9062]}],"parts":[{"id":"finish_trim","roomId":"cottage_living_room_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"cottage_living_room_1f","floorId":0,"kind":"hall","x":0.125,"z":-0.625,"hx":3.3125,"hz":2.5625,"floorY":0.25,"ceiling":2.625},{"roomId":"cottage_sleeping_loft","floorId":1,"kind":"gallery","x":0.125,"z":-1.9062,"hx":3.3125,"hz":1.2812,"floorY":3.125,"ceiling":2}],"connectors":[{"id":"cottage_loft_stair_alt","kind":"stair","from":"cottage_living_room_1f","to":"cottage_sleeping_loft"}],"targets":[{"id":"living_room_focus","kind":"room","at":[0.125,0.25,-0.625]},{"id":"sleeping_loft_focus","kind":"room","at":[0.125,3.125,-1.9062]}],"parts":[{"id":"finish_trim","roomId":"cottage_living_room_1f"}]},{"id":"stair_oak","kind":"stair","widthM":0.75,"points":[[-1.25,0.25,0],[1.25,3.125,0]]},{"id":"trim_timber","kind":"wall","material":"timber"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"stair_oak_alt","kind":"stair","widthM":0.75,"points":[[1.25,0.25,0],[-1.25,3.125,0]]}]};

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const P = makeCottagePainters();
  const { g, glassSpecs, clothSpecs } = buildCottageVoxels(P);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupiedBounds(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
      const rotY = gs.face === 'front' ? 0 : gs.face === 'rear' ? Math.PI : gs.face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;
      return Object.freeze({
        position: Object.freeze([lx(vx), ly(gs.v), lz(vz)]),
        rotation: Object.freeze([0, r4(rotY), 0]),
        size: Object.freeze([...gs.size]),
        tint: gs.tint,
      });
    }),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs) =>
      Object.freeze({
        position: Object.freeze([lx(cs.pos[0]), ly(cs.pos[1]), lz(cs.pos[2])]),
        rotation: Object.freeze(cs.rotation.map(r4)),
        size: Object.freeze([...cs.size]),
        tint: cs.tint,
        pin: cs.pin,
        kind: cs.kind,
        amplitude: cs.amplitude,
        phase: cs.phase,
      }),
    ),
  );

  const doorBuilt = buildKineticSubmesh(
    DOOR_NODE,
    buildFrontDoorGrid(P),
    [MID_X - 17, GRADE + 5, D - 18],
    [MID_X - 16.5, GRADE + 5, D - 3.5],
    occ,
    lodLevel,
    ctx,
  );
  const lanternBuilt = buildKineticSubmesh(
    LANTERN_NODE,
    buildPorchLanternGrid(P),
    [MID_X - 2, LOFT_Y - 17, D + 15],
    [MID_X + 0.5, LOFT_Y - 7, D + 17.5],
    occ,
    lodLevel,
    ctx,
  );

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: doorBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[1], pivot: lanternBuilt.pivotWorld }),
  ]);

  const effectiveCtx = { ...ctx, lodLevel, inspectGrid: undefined };
  const h = finish(idArg || entryId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
  });

  // Single-shift slope-ready plinth (guards against h.bounds === h.object3D.bounds alias)
  if (Array.isArray(h.object3D?.buffers)) {
    for (const buf of h.object3D.buffers) {
      if (buf?.positions) {
        for (let i = 1; i < buf.positions.length; i += 3) {
          buf.positions[i] += ORIGIN_Y;
        }
      }
      if (buf?.bounds?.min && buf?.bounds?.max) {
        buf.bounds.min.y = r4(buf.bounds.min.y + ORIGIN_Y);
        buf.bounds.max.y = r4(buf.bounds.max.y + ORIGIN_Y);
      }
    }
  }
  if (h.bounds?.min && h.bounds?.max) {
    const shifted = {
      min: { x: h.bounds.min.x, y: ORIGIN_Y, z: h.bounds.min.z },
      max: { x: h.bounds.max.x, y: r4(h.bounds.max.y + ORIGIN_Y), z: h.bounds.max.z },
    };
    h.bounds = shifted;
    if (h.object3D) h.object3D.bounds = shifted;
  }

  if (h.object3D) {
    if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
    h.object3D.children.push(doorBuilt.node, lanternBuilt.node);
    h.object3D.getObjectByName = (name) => {
      if (!name) return null;
      if (h.object3D.name === name) return h.object3D;
      return h.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }

  h.groundOffsetY = 0;
  h.entryId = entryId;
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.paletteAccentHex = shadeColorHex(PAL.shutter, 1.0);
  h.kineticParts = runtimeKineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
const _ROOMKIT_STATUS = 'enterable';
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0]))
    ? args[0]
    : (args[1] && typeof args[1] === 'object' ? args[1] : {});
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    handle.roomKit = roomKit;
    handle.spec = spec;
    handle.moduleMeta = moduleMeta;
    handle.frontageSpec = frontageSpec;
    handle.atomicSpec = atomicSpec;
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
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
  buildVisual,
});
