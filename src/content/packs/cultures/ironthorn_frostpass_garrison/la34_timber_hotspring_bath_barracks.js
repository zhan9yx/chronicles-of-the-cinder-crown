/**
 * @file src/content/packs/cultures/ironthorn_frostpass_garrison/la34_timber_hotspring_bath_barracks.js
 * Unified Single Gold Version (Batch L2-Arch #42) - Timber Hotspring Bath Barracks:
 * `c4_it_bld_timber_hotspring_bath_barracks` (铁棘霜隘木构温泉浴营房 / Ironthorn Frostpass Timber Hotspring Bath Barracks).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and 100% canonical semantic keys (`stone`, `ashlar`, `timber`,
 *   `tile`, `snow`, `ice`, `fabric`, `iron`, `forged_metal`, `brass`, `emissive_lamp`).
 * - STRICTLY ZERO static water voxels: carves a watertight dry closed frost-basalt & cedar-coped
 *   hotspring stone bath basin (`solid floor = 9 vox >= 3 vox`, `rim walls = 4 vox >= 3 vox`) with
 *   exact world-aligned `fluidContainers[]` (`frostpass_hotspring_stone_basin`) and `fluidSources[]`
 *   (`frostpass_thermal_spring_inlet`, `controlNode: 'hotspring_inlet_valve_wheel'`).
 * - Replaces legacy `lockRoof()` and 6-arg `g.clear()` calls with explicit semantic pitched snow-draped
 *   slate gable roof loops, raised ridge steam-vent cupola, and `g.clearBox()` walkable interiors
 *   and continuous hollow East boiler chimney flue.
 * - Two separable compact `VoxelCraftGrid` kinetic submeshes (`hotspring_inlet_valve_wheel`,
 *   `bathhouse_steam_louver`) bound in `handle.object3D`, `kineticParts`, and `atomicSpec`.
 * - Zero occluded glass across all 24 timber-framed windows (`+0.5 + sign * d` offset), zero
 *   floating/dropped/shifted/declipped cloth across 6 solid-pier Ironthorn war banners + 2 front
 *   gallery valances (`RGB <= 0xf0`, `1x1x1` brass pin collars), reconciled socket/port union,
 *   `roomKit`, and frozen 10-field `frontageSpec` on all 5 required sites (never on `atomicSpec`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero `three`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { MASTER, finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c4_it_bld_timber_hotspring_bath_barracks';
export const entryId = id;

const VS = 1 / 16; // 0.0625m exact binary architectural lattice
const GRADE = 14; // Plinth deck height (+0.875m above Y = 0 flush ground contact)
const FLOOR_1 = GRADE; // y = 14 (+0.875m interior bath hall floor)
const FLOOR_2 = 66; // y = 66 (+4.125m 2F garrison bunk loft; Story 1 = 3.25m)
const PLATE = 114; // y = 114 (+7.125m eaves plate; Story 2 = 3.00m)

const GRID_W = 232;
const GRID_H = 208;
const GRID_D = 192;

const PLAN_A = 42;
const PLAN_B = 186;
const PLAN_C = 46;
const PLAN_D = 134;
const PLAN_MID = 114;
const MID_Z = 90;

// Dry closed-shell recessed stone hotspring bath cavity (ZERO static water voxels!)
const BASIN_X0 = 62;
const BASIN_X1 = 122;
const BASIN_Z0 = 70;
const BASIN_Z1 = 114;
const BASIN_FLOOR_Y = 9; // Solid stone floor y = 0..8 (9 vox >= 3 vox)
const BASIN_RIM_Y = 20; // Raised dry stone coping rim (+1.25m spillRimY)

// Canonical semantic material keys
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_SNOW = 'snow';
const MAT_ICE = 'ice';
const MAT_FABRIC = 'fabric';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

// Separable canonical kinetic submesh nodes
const VALVE_NODE = 'hotspring_inlet_valve_wheel';
const LOUVER_NODE = 'bathhouse_steam_louver';

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Nominal occupied center: X = 34..197 (164 vox -> cx = 116.0), Z = 38..159 (122 vox -> cz = 99.0)
const NOM_CX = 116.0;
const NOM_CZ = 99.0;

const toLocalX = (gx) => r4((gx - NOM_CX) * VS);
const toLocalY = (gy) => r4(gy * VS);
const toLocalZ = (gz) => r4((gz - NOM_CZ) * VS);

const F1_M = toLocalY(FLOOR_1); // 0.875m
const F2_M = toLocalY(FLOOR_2); // 4.125m
const STORY1_M = r4((FLOOR_2 - FLOOR_1) * VS); // 3.25m
const STORY2_M = r4((PLATE - FLOOR_2) * VS); // 3.00m

const PAL = Object.freeze({
  frostStoneBase: 0x3b424b,
  frostStoneDark: 0x495059,
  frostStoneWall: 0x5d656f,
  frostStoneCap: 0x7b848e,
  basinStone: 0x626b75,
  pineDark: 0x3f2a19,
  pineLog: 0x6a4b30,
  pineLight: 0x8f6944,
  snowSlate: 0x353f4b,
  snowSlateAlt: 0x29323d,
  snowCap: 0xdce4ee,
  snowShade: 0xc2d0de,
  icicle: 0xa3cfe8,
  iron: 0x242930,
  ironTrim: 0x4c5560,
  brassGold: 0xcf9b42,
  brassDeep: 0x8c6524,
  lanternGlow: 0xffc966,
  quiltCream: 0xd8d0c0,
  bannerSlate: 0x2f4863, // RGB <= 0xf0
  bannerCrimson: 0x8f2d28, // RGB <= 0xf0
  valanceWarm: 0xd6ccb8, // RGB <= 0xf0
});

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

const waterBasinMeta = Object.freeze({
  id: 'hotspring_dry_stone_basin',
  dryMasonryCavity: true,
  bakedWaterVoxels: false,
  floorY: toLocalY(BASIN_FLOOR_Y),
  rimY: toLocalY(BASIN_RIM_Y),
  boundsVoxels: Object.freeze({ x0: BASIN_X0, x1: BASIN_X1, z0: BASIN_Z0, z1: BASIN_Z1 }),
  outlets: Object.freeze([
    Object.freeze({ id: 'north_spout_west', gx: 76, gy: FLOOR_1 + 8, gz: BASIN_Z0 }),
    Object.freeze({ id: 'north_spout_east', gx: 108, gy: FLOOR_1 + 8, gz: BASIN_Z0 }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'frostpass_hotspring_stone_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 12460,
    spillRimY: toLocalY(BASIN_RIM_Y),
    allowedKinds: Object.freeze(['water']),
    bounds: Object.freeze({
      min: Object.freeze({ x: toLocalX(BASIN_X0), y: toLocalY(BASIN_FLOOR_Y), z: toLocalZ(BASIN_Z0) }),
      max: Object.freeze({ x: toLocalX(BASIN_X1), y: toLocalY(BASIN_RIM_Y), z: toLocalZ(BASIN_Z1) }),
    }),
    ports: Object.freeze([
      Object.freeze({
        id: 'hotspring_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: toLocalX(92), y: toLocalY(BASIN_RIM_Y), z: toLocalZ(92) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 1.85,
      }),
      Object.freeze({
        id: 'thermal_spring_inlet_spout',
        kind: 'inlet',
        localPos: Object.freeze({ x: toLocalX(92), y: toLocalY(BASIN_RIM_Y + 1), z: toLocalZ(BASIN_Z0 + 1) }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.15,
      }),
      Object.freeze({
        id: 'hotspring_basin_drain',
        kind: 'outlet',
        localPos: Object.freeze({ x: toLocalX(114), y: toLocalY(BASIN_FLOOR_Y + 1), z: toLocalZ(BASIN_Z0 + 2) }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.08,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'frostpass_thermal_spring_inlet',
    kind: 'water',
    flowRateLs: 12.0,
    localPos: Object.freeze({ x: toLocalX(92), y: toLocalY(BASIN_RIM_Y + 1), z: toLocalZ(BASIN_Z0 + 1) }),
    normal: Object.freeze({ x: 0, y: 0, z: 1 }),
    radiusM: 0.15,
    controlNode: VALVE_NODE,
  }),
]);

const facilitiesMeta = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'garrison_boiler_stone_hearth',
      story: 1,
      flueOpenToTop: true,
      emptyFirebox: true,
      fireboxVoxels: Object.freeze({ x0: PLAN_B - 7, x1: PLAN_B - 1, y0: FLOOR_1 + 1, y1: FLOOR_1 + 18, z0: 81, z1: 97 }),
      flueTopVoxels: Object.freeze({ x0: PLAN_B - 3, x1: PLAN_B + 3, y: 166, z0: 82, z1: 96 }),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.25,
  depthM: 7.625,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.625,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'arched_bathhouse_portal_with_2f_cantilevered_pine_gallery',
      planeCoordM: 3.8125,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.25,
      flushFace: false,
      cornerType: 'notched_cold_pine_log_corners',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'buttressed_north_thermal_wall',
      planeCoordM: -3.8125,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.25,
      flushFace: false,
      cornerType: 'notched_cold_pine_log_corners',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_hotspring_hall_gable_flank',
      planeCoordM: -5.125,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 7.625,
      flushFace: false,
      cornerType: 'stepped_frost_granite_buttress',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_boiler_furnace_chimney_flank',
      planeCoordM: 5.125,
      normal: Object.freeze([1, 0, 0]),
      spanM: 7.625,
      flushFace: false,
      cornerType: 'battered_boiler_chimney_stack',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_entrance',
      portId: 'door_bathhouse_main',
      role: 'bathhouse_main_entrance',
      at: Object.freeze([toLocalX(PLAN_MID), F1_M, toLocalZ(PLAN_D)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.75,
      clearHeightM: 2.375,
      thresholdY: F1_M,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_timber_hotspring_bath_barracks',
      minX: -5.125,
      maxX: 5.125,
      minZ: -3.8125,
      maxZ: 3.8125,
      baseY: 0,
      topY: F1_M,
      profile: 'stepped_frost_granite_plinth_with_dry_recessed_hotspring_basin',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'bathhouse_granite_plinth_and_1f_shell',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_frostpass_basalt_plinth',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0, F2_M]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'bathhouse_2f_cold_pine_log_barracks',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_frostpass_notched_pine_logs',
      semanticMaterial: MAT_TIMBER,
      yRangeM: Object.freeze([F2_M, toLocalY(PLATE)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_hotspring_inlet_valve_wheel',
      kind: 'thermal_inlet_valve',
      at: Object.freeze([toLocalX(92), toLocalY(24), toLocalZ(BASIN_Z0 - 1)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: toLocalY(20),
    }),
    Object.freeze({
      id: 'fix_bathhouse_steam_louver',
      kind: 'ridge_steam_louver',
      at: Object.freeze([toLocalX(PLAN_MID), toLocalY(160), toLocalZ(MID_Z)]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: toLocalY(155),
    }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  walkable: true,
  stories: 2,
  floors: Object.freeze([0, 1]),
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({ width: 1.75, height: 2.375 }),
  doorBaseY: F1_M,
  door: Object.freeze({
    face: 'front',
    x: PLAN_MID,
    y: GRADE,
    z: PLAN_D,
    cellX: PLAN_MID,
    cellY: GRADE,
    cellZ: PLAN_D,
    widthCells: 28,
    heightCells: 38,
    widthMeters: 1.75,
    heightMeters: 2.375,
  }),
  footprintMeters: Object.freeze([
    r4((PLAN_B - PLAN_A - 10) * VS),
    r4((PLAN_D - PLAN_C - 10) * VS),
  ]),
  fluidContainers,
  fluidSources,
  rooms: Object.freeze([
    Object.freeze({
      id: 'frostpass_hotspring_bath_hall',
      name: '一层干砌石温泉浴池厅与锅炉房',
      story: 1,
      floor: 0,
      floorY: F1_M,
      ceilingM: STORY1_M,
      ceilingY: toLocalY(FLOOR_2 - 3),
      kind: 'hotspring_bathhouse',
      boundsVoxels: Object.freeze({ x0: PLAN_A + 5, x1: PLAN_B - 5, z0: PLAN_C + 5, z1: PLAN_D - 5 }),
    }),
    Object.freeze({
      id: 'frostpass_garrison_bunk_gallery',
      name: '二层边防兵营歇脚通铺与寒松木廊',
      story: 2,
      floor: 1,
      floorY: F2_M,
      ceilingM: STORY2_M,
      ceilingY: toLocalY(PLATE - 3),
      kind: 'garrison_barracks_loft',
      boundsVoxels: Object.freeze({ x0: PLAN_A + 5, x1: PLAN_B - 5, z0: PLAN_C + 5, z1: PLAN_D - 5 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'timber_hotspring_bath_barracks',
  name: '铁棘霜隘木构温泉浴营房',
  nameEn: 'Ironthorn Frostpass Timber Hotspring Bath Barracks',
  lore: '铁棘霜隘边防驻军的寒松原木温泉浴屋与二层兵营，玄武岩基座承托干砌地热石池，东侧厚重石砌蒸汽烟囱与屋脊排汽百叶窗调控室内寒热。',
  category: 'building',
  domain: 'culture_ironthorn_frostpass_garrison',
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  span: Object.freeze([164, 172, 122]),
  minY: 0,
  waterBasin: waterBasinMeta,
  fluidContainers,
  fluidSources,
  facilities: facilitiesMeta,
  frontageSpec,
  tags: Object.freeze([
    'building',
    'ironthorn_frostpass',
    'hotspring',
    'bathhouse',
    'barracks',
    'nordic_timber',
  ]),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'building',
  buildingRole: 'garrison_hotspring_bath_barracks',
  voxelSizeMeters: VS,
  stories: 2,
  frontageSpec,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: VALVE_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(92), toLocalY(24), toLocalZ(BASIN_Z0)]),
    amplitude: 3.1416,
    speed: 0.5,
  }),
  Object.freeze({
    node: LOUVER_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(PLAN_MID), toLocalY(160), toLocalZ(MID_Z)]),
    amplitude: 0.35,
    speed: 0.35,
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_main_entrance',
    role: 'bathhouse_main_entrance',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(PLAN_MID), y: 0, z: toLocalZ(PLAN_D + 28) }), facingRad: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(PLAN_MID), y: F1_M, z: toLocalZ(PLAN_D + 6) }), facingRad: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(PLAN_MID), y: 0, z: toLocalZ(PLAN_D + 30) }), facingRad: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_inlet_valve',
    role: 'hotspring_valve_actuator',
    part: VALVE_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(92), y: F1_M, z: toLocalZ(BASIN_Z0 + 8) }), facingRad: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(92), y: F1_M, z: toLocalZ(BASIN_Z0 + 2) }), facingRad: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(92), y: F1_M, z: toLocalZ(BASIN_Z0 + 12) }), facingRad: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_steam_louver',
    role: 'ridge_steam_louver_control',
    part: LOUVER_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(PLAN_MID), y: F2_M, z: toLocalZ(MID_Z + 12) }), facingRad: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(PLAN_MID), y: F2_M, z: toLocalZ(MID_Z + 5) }), facingRad: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(PLAN_MID), y: F2_M, z: toLocalZ(MID_Z + 16) }), facingRad: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_bathhouse_hearth',
    role: 'boiler_hearth_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(PLAN_B - 18), y: F1_M, z: toLocalZ(MID_Z) }), facingRad: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(PLAN_B - 10), y: F1_M, z: toLocalZ(MID_Z) }), facingRad: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(PLAN_B - 22), y: F1_M, z: toLocalZ(MID_Z) }), facingRad: Math.PI * 0.5 }),
  }),
]);

export const furnishingMeta = Object.freeze({
  entryId,
  stories: 2,
  floors: 2,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'control_hotspring_valve',
      kind: 'control',
      node: VALVE_NODE,
      socket: 'sock_inlet_valve',
      at: Object.freeze([toLocalX(92), toLocalY(24), toLocalZ(BASIN_Z0)]),
    }),
    Object.freeze({
      id: 'control_steam_louver',
      kind: 'control',
      node: LOUVER_NODE,
      socket: 'sock_steam_louver',
      at: Object.freeze([toLocalX(PLAN_MID), toLocalY(158), toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'door_bathhouse_main',
      kind: 'door',
      socket: 'sock_main_entrance',
      at: Object.freeze([toLocalX(PLAN_MID), F1_M, toLocalZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'station_bathhouse_hearth',
      kind: 'station',
      domain: 'bathhouse',
      socket: 'sock_bathhouse_hearth',
      at: Object.freeze([toLocalX(PLAN_B - 8), toLocalY(FLOOR_1 + 8), toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'text_garrison_bath_plaque',
      kind: 'text',
      socket: 'sock_main_entrance',
      at: Object.freeze([toLocalX(PLAN_MID), toLocalY(FLOOR_1 + 30), toLocalZ(PLAN_D + 3)]),
    }),
  ]),
});

// =========================================================================
// Orthogonal Face-Tangent Painters & Helpers
// =========================================================================

function quantXY(fn, sx = 14, sy = 7) {
  return (x, y, z) => fn(Math.floor(x / sx) * sx, Math.floor(y / sy) * sy, z & ~3);
}

function quantZY(fn, sz = 14, sy = 7) {
  return (x, y, z) => fn(x & ~3, Math.floor(y / sy) * sy, Math.floor(z / sz) * sz);
}

function quantXZ(fn, sx = 10, sz = 10) {
  return (x, y, z) => fn(Math.floor(x / sx) * sx, y & ~3, Math.floor(z / sz) * sz);
}

function makeBathhousePainters() {
  const stoneBaseXY = paint('ashlar', PAL.frostStoneBase, { plane: 'xy', variance: 0.1 });
  const stoneDarkXY = paint('ashlar', PAL.frostStoneDark, { plane: 'xy', variance: 0.1 });
  const stoneWallXY = paint('ashlar', PAL.frostStoneWall, { plane: 'xy', variance: 0.11 });
  const stoneWallZY = paint('ashlar', PAL.frostStoneWall, { plane: 'zy', variance: 0.11 });
  const stoneDarkZY = paint('ashlar', PAL.frostStoneDark, { plane: 'zy', variance: 0.1 });
  const stoneCapXZ = paint('ashlar', PAL.frostStoneCap, { plane: 'xz', variance: 0.08 });
  const basinXZ = paint('ashlar', PAL.basinStone, { plane: 'xz', variance: 0.09 });
  const pineLogXY = paint('timber', PAL.pineLog, { plane: 'xy', variance: 0.11 });
  const pineLogZY = paint('timber', PAL.pineLog, { plane: 'zy', variance: 0.11 });
  const pineDarkXY = paint('timber', PAL.pineDark, { plane: 'xy', variance: 0.09 });
  const pineLightXZ = paint('timber', PAL.pineLight, { plane: 'xz', variance: 0.09 });
  const slateBase = paint('tile', PAL.snowSlate, { plane: 'xz', variance: 0.1 });
  const slateAlt = paint('tile', PAL.snowSlateAlt, { plane: 'xz', variance: 0.09 });
  const snowBase = paint('plaster', PAL.snowCap, { plane: 'xz', variance: 0.06 });
  const snowShade = paint('plaster', PAL.snowShade, { plane: 'xz', variance: 0.06 });
  const ironBase = paint('metal', PAL.iron, { variance: 0.07 });
  const ironTrimBase = paint('metal', PAL.ironTrim, { variance: 0.07 });
  const brassGoldBase = paint('metal', PAL.brassGold, { variance: 0.07 });
  const brassDeepBase = paint('metal', PAL.brassDeep, { variance: 0.07 });
  const quiltBase = paint('silk', PAL.quiltCream, { plane: 'xz', variance: 0.07 });

  return {
    frostStoneBase: quantXY(stoneBaseXY, 14, 7),
    frostStoneDarkXY: quantXY(stoneDarkXY, 14, 7),
    frostStoneDarkZY: quantZY(stoneDarkZY, 14, 7),
    frostStoneWallXY: quantXY(stoneWallXY, 14, 7),
    frostStoneWallZY: quantZY(stoneWallZY, 14, 7),
    frostStoneCap: quantXZ(stoneCapXZ, 10, 10),
    basinStone: quantXZ(basinXZ, 10, 10),
    pineDark: quantXY(pineDarkXY, 12, 6),
    pineLogXY: quantXY((x, y, z) => ((y % 6 === 0) ? pineDarkXY(x, y, z) : pineLogXY(x, y, z)), 14, 6),
    pineLogZY: quantZY((x, y, z) => ((y % 6 === 0) ? pineDarkXY(x, y, z) : pineLogZY(x, y, z)), 14, 6),
    pineLight: quantXZ(pineLightXZ, 12, 8),
    snowSlate: quantXZ((x, y, z) => (((Math.floor(x / 6) + Math.floor(z / 10)) & 1) ? slateBase(x, y, z) : slateAlt(x, y, z)), 6, 12),
    snowCap: quantXZ((x, y, z) => (((Math.floor(x / 8) + Math.floor(z / 8)) & 1) ? snowBase(x, y, z) : snowShade(x, y, z)), 8, 8),
    icicle: (x, y, z) => shadeColorHex(PAL.icicle, ((x + y + z) & 1) ? 1.04 : 0.94),
    iron: (x, y, z) => ironBase(x & ~1, y & ~1, z & ~1),
    ironTrim: (x, y, z) => ironTrimBase(x & ~1, y & ~1, z & ~1),
    brassGold: (x, y, z) => brassGoldBase(x & ~1, y & ~1, z & ~1),
    brassDeep: (x, y, z) => brassDeepBase(x & ~1, y & ~1, z & ~1),
    quilt: quantXZ(quiltBase, 8, 8),
    lanternGlow: () => PAL.lanternGlow,
  };
}

function semanticWallFrame(g, face, plane, defaultMat) {
  const base = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => base(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
}

function clearWall(g, face, plane, u0, v0, d0, u1, v1, d1) {
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const p0 = plane + sign * d0;
  const p1 = plane + sign * d1;
  const loP = Math.min(p0, p1);
  const hiP = Math.max(p0, p1);
  const loU = Math.min(u0, u1);
  const hiU = Math.max(u0, u1);
  const loV = Math.min(v0, v1);
  const hiV = Math.max(v0, v1);
  if (face === 'front' || face === 'rear') {
    g.clearBox(loU, loV, loP, hiU, hiV, hiP);
  } else {
    g.clearBox(loP, loV, loU, hiP, hiV, hiU);
  }
}

function addWindproofWallLantern(g, x, y, z, P) {
  g.box(x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, P.iron, MAT_FORGED);
  g.box(x - 1, y + 4, z - 1, x + 1, y + 5, z + 1, P.brassGold, MAT_BRASS);
  g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, P.lanternGlow, MAT_LAMP);
  g.box(x - 2, y - 2, z - 2, x + 2, y - 2, z + 2, P.iron, MAT_FORGED);
}

function carveTimberFrameWindow(g, face, wallCoord, centerAlong, y0, halfW, height, P, glassSpecs) {
  const y1 = y0 + height;
  const openW = halfW * 2 - 1;
  const openH = height - 1;
  const stamp = semanticWallFrame(g, face, wallCoord, MAT_TIMBER);

  // Outer dressed stone sill, pine jambs, heavy pine lintel + snow drift
  stamp(centerAlong - halfW - 2, y0 - 2, -1, centerAlong + halfW + 2, y0, 3, P.frostStoneCap, MAT_ASHLAR);
  stamp(centerAlong - halfW - 2, y0, 0, centerAlong - halfW, y1 + 1, 2, P.pineDark, MAT_TIMBER);
  stamp(centerAlong + halfW, y0, 0, centerAlong + halfW + 2, y1 + 1, 2, P.pineDark, MAT_TIMBER);
  stamp(centerAlong - halfW - 3, y1, -1, centerAlong + halfW + 3, y1 + 3, 3, P.pineLogXY, MAT_TIMBER);
  stamp(centerAlong - halfW - 2, y1 + 4, 1, centerAlong + halfW + 2, y1 + 4, 3, P.snowCap, MAT_SNOW);

  // Carve deep clean aperture AFTER outer frame
  clearWall(g, face, wallCoord, centerAlong - halfW + 1, y0 + 1, -6, centerAlong + halfW - 1, y1 - 1, 2);

  // Luminous amber backing strictly at d = -5 & pine cross-mullions at d = -1..0
  stamp(centerAlong - halfW + 1, y0 + 1, -5, centerAlong + halfW - 1, y1 - 1, -5, P.lanternGlow, MAT_LAMP);
  stamp(centerAlong, y0 + 1, -1, centerAlong, y1 - 1, 0, P.pineDark, MAT_TIMBER);
  stamp(centerAlong - halfW + 1, y0 + Math.floor(height * 0.5), -1, centerAlong + halfW - 1, y0 + Math.floor(height * 0.5), 0, P.pineDark, MAT_TIMBER);

  glassSpecs.push({
    face,
    plane: wallCoord,
    u: centerAlong + 0.5,
    v: y0 + height * 0.5 + 0.5,
    d: -2.6,
    size: [r4(openW * VS), r4(openH * VS)],
    tint: 0xffe4aa,
  });
}

function buildBathBarracksShell(g, P, glassSpecs, clothSpecs) {
  const stampFront = semanticWallFrame(g, 'front', PLAN_D, MAT_ASHLAR);
  const stampRear = semanticWallFrame(g, 'rear', PLAN_C, MAT_ASHLAR);
  const stampLeft = semanticWallFrame(g, 'left', PLAN_A, MAT_ASHLAR);
  const stampRight = semanticWallFrame(g, 'right', PLAN_B, MAT_ASHLAR);

  // 1. SOLID FROST-GRANITE PLINTH, CORNER LOG/STONE PIERS & STEPS (flush on gy = 0)
  for (let tier = 0; tier < 3; tier += 1) {
    const out = 8 - tier * 2;
    const y0 = tier * 5;
    g.box(PLAN_A - out, y0, PLAN_C - out, PLAN_B + out, Math.min(GRADE, y0 + 5), PLAN_D + out, P.frostStoneBase, MAT_STONE);
  }
  g.box(PLAN_A - 4, GRADE - 1, PLAN_C - 4, PLAN_B + 4, GRADE + 1, PLAN_D + 4, P.frostStoneCap, MAT_ASHLAR);

  // Corner stone piers (Story 1) & interlocking notched cold-pine corner logs (Story 2)
  for (const cx of [PLAN_A - 2, PLAN_B + 2]) {
    for (const cz of [PLAN_C - 2, PLAN_D + 2]) {
      const sx = cx < PLAN_MID ? -1 : 1;
      const sz = cz < MID_Z ? -1 : 1;
      g.box(Math.min(cx, cx + sx * 6), 0, Math.min(cz, cz + sz * 6), Math.max(cx, cx + sx * 6), FLOOR_2, Math.max(cz, cz + sz * 6), P.frostStoneDarkXY, MAT_ASHLAR);
      for (let ly = FLOOR_2 + 2; ly < PLATE - 2; ly += 6) {
        g.box(Math.min(cx, cx + sx * 6), ly, Math.min(cz, cz + sz * 4), Math.max(cx, cx + sx * 6), ly + 3, Math.max(cz, cz + sz * 4), P.pineDark, MAT_TIMBER);
        g.box(Math.min(cx, cx + sx * 4), ly + 3, Math.min(cz, cz + sz * 6), Math.max(cx, cx + sx * 4), ly + 5, Math.max(cz, cz + sz * 6), P.pineLogZY, MAT_TIMBER);
      }
    }
  }

  // Front garrison bath entry terrace & steps grounded solidly to gy = 0 (Z up to 159)
  const porchZ1 = PLAN_D + 15; // 149
  g.box(PLAN_A + 8, 0, PLAN_D + 1, PLAN_B - 8, GRADE, porchZ1, P.frostStoneBase, MAT_STONE);
  g.box(PLAN_A + 7, GRADE - 1, PLAN_D + 1, PLAN_B - 7, GRADE, porchZ1, P.frostStoneCap, MAT_ASHLAR);
  for (let step = 0; step < 5; step += 1) {
    const sy = Math.max(2, GRADE - step * 2 - 2);
    g.box(PLAN_MID - 18, 0, porchZ1 + 1 + step * 2, PLAN_MID + 18, sy, porchZ1 + 2 + step * 2, P.frostStoneBase, MAT_STONE);
    g.box(PLAN_MID - 18, sy, porchZ1 + 1 + step * 2, PLAN_MID + 18, sy, porchZ1 + 2 + step * 2, P.frostStoneCap, MAT_ASHLAR);
  }
  for (const sx of [PLAN_MID - 21, PLAN_MID + 19]) {
    g.box(sx, 0, porchZ1 + 1, sx + 2, GRADE + 6, porchZ1 + 10, P.frostStoneCap, MAT_ASHLAR);
  }

  // 2. REAL 2-STORY STONE (STORY 1) & COLD-PINE LOG (STORY 2) SHELL
  // Orthogonal XY front/rear and ZY left/right perimeter walls
  g.box(PLAN_A, GRADE + 1, PLAN_C, PLAN_B, FLOOR_2, PLAN_C + 4, P.frostStoneWallXY, MAT_ASHLAR);
  g.box(PLAN_A, GRADE + 1, PLAN_D - 4, PLAN_B, FLOOR_2, PLAN_D, P.frostStoneWallXY, MAT_ASHLAR);
  g.box(PLAN_A, GRADE + 1, PLAN_C + 5, PLAN_A + 4, FLOOR_2, PLAN_D - 5, P.frostStoneWallZY, MAT_ASHLAR);
  g.box(PLAN_B - 4, GRADE + 1, PLAN_C + 5, PLAN_B, FLOOR_2, PLAN_D - 5, P.frostStoneWallZY, MAT_ASHLAR);

  g.box(PLAN_A, FLOOR_2 + 1, PLAN_C, PLAN_B, PLATE, PLAN_C + 4, P.pineLogXY, MAT_TIMBER);
  g.box(PLAN_A, FLOOR_2 + 1, PLAN_D - 4, PLAN_B, PLATE, PLAN_D, P.pineLogXY, MAT_TIMBER);
  g.box(PLAN_A, FLOOR_2 + 1, PLAN_C + 5, PLAN_A + 4, PLATE, PLAN_D - 5, P.pineLogZY, MAT_TIMBER);
  g.box(PLAN_B - 4, FLOOR_2 + 1, PLAN_C + 5, PLAN_B, PLATE, PLAN_D - 5, P.pineLogZY, MAT_TIMBER);

  // Horizontal cold-pine log chinking ribs across Story 2 exterior
  for (let ly = FLOOR_2 + 5; ly <= PLATE - 6; ly += 6) {
    g.box(PLAN_A - 1, ly, PLAN_C - 1, PLAN_B + 1, ly + 1, PLAN_C, P.pineDark, MAT_TIMBER);
    g.box(PLAN_A - 1, ly, PLAN_D, PLAN_B + 1, ly + 1, PLAN_D + 1, P.pineDark, MAT_TIMBER);
    g.box(PLAN_A - 1, ly, PLAN_C, PLAN_A, ly + 1, PLAN_D, P.pineDark, MAT_TIMBER);
    g.box(PLAN_B, ly, PLAN_C, PLAN_B + 1, ly + 1, PLAN_D, P.pineDark, MAT_TIMBER);
  }

  // Hollow Story 1 bath hall & Story 2 barracks room (`clearBox`, NOT 6-arg `clear`)
  g.clearBox(PLAN_A + 5, FLOOR_1 + 1, PLAN_C + 5, PLAN_B - 5, FLOOR_2 - 3, PLAN_D - 5);
  g.clearBox(PLAN_A + 5, FLOOR_2 + 1, PLAN_C + 5, PLAN_B - 5, PLATE - 3, PLAN_D - 5);
  g.box(PLAN_A + 5, FLOOR_1, PLAN_C + 5, PLAN_B - 5, FLOOR_1, PLAN_D - 5, P.frostStoneCap, MAT_ASHLAR);
  g.box(PLAN_A + 5, FLOOR_2 - 2, PLAN_C + 5, PLAN_B - 5, FLOOR_2, PLAN_D - 5, P.pineLight, MAT_TIMBER);

  // Heavy pine-and-iron mid-story belt course & eaves cornice
  g.box(PLAN_A - 3, FLOOR_2 - 3, PLAN_C - 3, PLAN_B + 3, FLOOR_2 + 1, PLAN_D + 3, P.pineDark, MAT_TIMBER);
  g.clearBox(PLAN_A + 5, FLOOR_2 - 3, PLAN_C + 5, PLAN_B - 5, FLOOR_2 + 1, PLAN_D - 5);
  g.box(PLAN_A + 5, FLOOR_2 - 2, PLAN_C + 5, PLAN_B - 5, FLOOR_2, PLAN_D - 5, P.pineLight, MAT_TIMBER);
  // Open steam-draft ceiling well above hotspring basin
  g.clearBox(80, FLOOR_2 - 2, 82, 104, FLOOR_2 + 1, 102);

  g.box(PLAN_A - 3, PLATE - 4, PLAN_C - 3, PLAN_B + 3, PLATE, PLAN_D + 3, P.pineDark, MAT_TIMBER);
  g.clearBox(PLAN_A + 5, PLATE - 4, PLAN_C + 5, PLAN_B - 5, PLATE, PLAN_D - 5);

  // Heavy cold-pine eaves corbel brackets & delicate ice icicle pendants
  for (let cx = PLAN_A + 8; cx <= PLAN_B - 8; cx += 10) {
    g.box(cx - 1, PLATE - 8, PLAN_D + 1, cx + 1, PLATE - 4, PLAN_D + 6, P.pineLogXY, MAT_TIMBER);
    g.box(cx - 1, PLATE - 8, PLAN_C - 6, cx + 1, PLATE - 4, PLAN_C - 1, P.pineLogXY, MAT_TIMBER);
    g.box(cx, PLATE - 6, PLAN_D + 6, cx, PLATE - 2, PLAN_D + 6, P.icicle, MAT_ICE);
    g.box(cx, PLATE - 6, PLAN_C - 6, cx, PLATE - 2, PLAN_C - 6, P.icicle, MAT_ICE);
  }
  for (let cz = PLAN_C + 8; cz <= PLAN_D - 8; cz += 10) {
    g.box(PLAN_A - 6, PLATE - 8, cz - 1, PLAN_A - 1, PLATE - 4, cz + 1, P.pineLogZY, MAT_TIMBER);
    g.box(PLAN_B + 1, PLATE - 8, cz - 1, PLAN_B + 6, PLATE - 4, cz + 1, P.pineLogZY, MAT_TIMBER);
  }

  // 3. STEPPED STONE BUTTRESSES & UPPER PINE PILASTERS (100% SOLID TO gy = 0)
  for (const bx of [PLAN_A + 16, PLAN_A + 45, PLAN_B - 45, PLAN_B - 16]) {
    steppedPier(stampFront, { center: bx, base: 0, spring: FLOOR_2 - 3, half: 4, stone: P.frostStoneDarkXY, trim: P.frostStoneCap });
    g.box(bx - 3, FLOOR_2 + 1, PLAN_D, bx + 3, PLATE, PLAN_D + 3, P.pineDark, MAT_TIMBER);
    steppedPier(stampRear, { center: bx, base: 0, spring: FLOOR_2 - 3, half: 4, stone: P.frostStoneDarkXY, trim: P.frostStoneCap });
    g.box(bx - 3, FLOOR_2 + 1, PLAN_C - 3, bx + 3, PLATE, PLAN_C, P.pineDark, MAT_TIMBER);
  }
  steppedPier(stampRear, { center: PLAN_MID, base: 0, spring: FLOOR_2 - 3, half: 4, stone: P.frostStoneDarkXY, trim: P.ironTrim });
  g.box(PLAN_MID - 3, FLOOR_2 + 1, PLAN_C - 3, PLAN_MID + 3, PLATE, PLAN_C, P.pineDark, MAT_TIMBER);
  for (const bz of [PLAN_C + 12, MID_Z, PLAN_D - 12]) {
    steppedPier(stampLeft, { center: bz, base: 0, spring: FLOOR_2 - 3, half: 4, stone: P.frostStoneDarkZY, trim: P.frostStoneCap });
    g.box(PLAN_A - 3, FLOOR_2 + 1, bz - 3, PLAN_A, PLATE, bz + 3, P.pineDark, MAT_TIMBER);
  }
  for (const bz of [PLAN_C + 12, PLAN_D - 12]) {
    steppedPier(stampRight, { center: bz, base: 0, spring: FLOOR_2 - 3, half: 4, stone: P.frostStoneDarkZY, trim: P.frostStoneCap });
    g.box(PLAN_B, FLOOR_2 + 1, bz - 3, PLAN_B + 3, PLATE, bz + 3, P.pineDark, MAT_TIMBER);
  }

  // 4. FRONT STONE-ARCHED ENTRY (1.75m x 2.375m clear) & 2F CANTILEVERED COLD-PINE GALLERY
  g.clearBox(PLAN_MID - 14, FLOOR_1 + 1, PLAN_D - 6, PLAN_MID + 14, FLOOR_1 + 38, PLAN_D + 4);
  archRing(stampFront, {
    center: PLAN_MID,
    spring: FLOOR_1 + 26,
    radius: 14,
    thickness: 4,
    depth: 5,
    stone: P.frostStoneCap,
    joint: P.frostStoneDarkXY,
    key: P.brassGold,
  });
  for (let dx = -13; dx <= 13; dx += 1) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, 169 - dx * dx)));
    g.clearBox(PLAN_MID + dx, FLOOR_1 + 26, PLAN_D - 6, PLAN_MID + dx, FLOOR_1 + 26 + dyMax, PLAN_D + 5);
  }
  // Garrison bronze bathhouse plaque centered cleanly above portal keystone
  g.box(PLAN_MID - 7, FLOOR_1 + 42, PLAN_D + 1, PLAN_MID + 7, FLOOR_1 + 46, PLAN_D + 3, P.brassDeep, MAT_BRASS);
  g.box(PLAN_MID - 5, FLOOR_1 + 43, PLAN_D + 2, PLAN_MID + 5, FLOOR_1 + 45, PLAN_D + 4, P.brassGold, MAT_BRASS);

  // Story 2 Cantilevered Cold-Pine Timber Gallery
  const galX0 = PLAN_A + 12;
  const galX1 = PLAN_B - 12;
  const galZ1 = PLAN_D + 13;
  for (const px of [galX0 + 4, PLAN_MID - 22, PLAN_MID + 22, galX1 - 4]) {
    g.box(px - 3, 0, galZ1 - 4, px + 3, GRADE + 8, galZ1 + 1, P.frostStoneDarkXY, MAT_ASHLAR);
    g.box(px - 2, GRADE + 8, galZ1 - 3, px + 2, PLATE - 4, galZ1, P.pineDark, MAT_TIMBER);
    g.box(px - 2, FLOOR_2 - 8, galZ1 - 5, px + 2, FLOOR_2 - 2, galZ1 - 1, P.pineLogXY, MAT_TIMBER);
  }
  g.box(galX0, FLOOR_2 - 2, PLAN_D + 1, galX1, FLOOR_2, galZ1 + 1, P.pineLight, MAT_TIMBER);
  g.box(galX0, FLOOR_2 + 12, galZ1 - 1, galX1, FLOOR_2 + 14, galZ1 + 1, P.pineDark, MAT_TIMBER);
  g.box(galX0, FLOOR_2 + 1, galZ1 - 1, galX1, FLOOR_2 + 3, galZ1 + 1, P.pineLogXY, MAT_TIMBER);
  for (let bx = galX0 + 4; bx <= galX1 - 4; bx += 6) {
    g.box(bx, FLOOR_2 + 3, galZ1 - 1, bx + 1, FLOOR_2 + 12, galZ1, P.pineLogXY, MAT_TIMBER);
  }
  g.box(galX0 - 2, PLATE - 6, galZ1 - 2, galX1 + 2, PLATE - 2, galZ1 + 2, P.pineDark, MAT_TIMBER);

  // Story 2 wide arched doorway onto cold-pine gallery
  g.clearBox(PLAN_MID - 9, FLOOR_2 + 1, PLAN_D - 6, PLAN_MID + 9, FLOOR_2 + 32, PLAN_D + 4);
  archRing(stampFront, {
    center: PLAN_MID,
    spring: FLOOR_2 + 24,
    radius: 10,
    thickness: 3,
    depth: 4,
    stone: P.pineLogXY,
    joint: P.pineDark,
    key: P.brassGold,
  });

  // Wrought-Iron Windproof Wall Lanterns (`emissive_lamp`)
  addWindproofWallLantern(g, PLAN_MID - 22, FLOOR_1 + 32, galZ1 + 3, P);
  addWindproofWallLantern(g, PLAN_MID + 22, FLOOR_1 + 32, galZ1 + 3, P);
  addWindproofWallLantern(g, galX0 + 4, FLOOR_2 + 28, galZ1 + 3, P);
  addWindproofWallLantern(g, galX1 - 4, FLOOR_2 + 28, galZ1 + 3, P);
  addWindproofWallLantern(g, PLAN_A + 32, FLOOR_1 + 32, PLAN_C - 4, P);
  addWindproofWallLantern(g, PLAN_B - 32, FLOOR_1 + 32, PLAN_C - 4, P);
  addWindproofWallLantern(g, PLAN_A - 4, FLOOR_1 + 32, MID_Z, P);
  addWindproofWallLantern(g, PLAN_B + 4, FLOOR_1 + 32, PLAN_C + 24, P);

  // 5. RIGHT-GABLE BOILER STONE FURNACE & CHIMNEY (HOLLOW FLUE, ZERO STATIC FIRE/SMOKE)
  const chimZ0 = 79;
  const chimZ1 = 99;
  g.box(PLAN_B - 6, 0, chimZ0, PLAN_B + 7, 166, chimZ1, P.frostStoneDarkZY, MAT_ASHLAR);
  g.box(PLAN_B + 7, 0, chimZ0 + 1, PLAN_B + 11, FLOOR_2, chimZ1 - 1, P.frostStoneBase, MAT_STONE);
  g.box(PLAN_B + 7, FLOOR_2, chimZ0 + 1, PLAN_B + 11, FLOOR_2 + 2, chimZ1 - 1, P.frostStoneCap, MAT_ASHLAR);
  g.box(PLAN_B + 7, FLOOR_2 + 2, chimZ0 + 3, PLAN_B + 9, PLATE, chimZ1 - 3, P.frostStoneWallZY, MAT_ASHLAR);
  g.box(PLAN_B - 7, 138, chimZ0 - 1, PLAN_B + 8, 140, chimZ1 + 1, P.ironTrim, MAT_FORGED);
  g.box(PLAN_B - 8, 162, chimZ0 - 1, PLAN_B + 8, 166, chimZ1 + 1, P.frostStoneCap, MAT_ASHLAR);
  // Completely open hollow vertical flue shaft + clean empty firebox (`clearBox`)
  g.clearBox(PLAN_B - 3, FLOOR_1 + 14, chimZ0 + 4, PLAN_B + 3, 170, chimZ1 - 4);
  g.clearBox(PLAN_B - 7, FLOOR_1 + 1, chimZ0 + 3, PLAN_B - 1, FLOOR_1 + 18, chimZ1 - 3);
  g.box(PLAN_B - 8, FLOOR_1 + 18, chimZ0 + 1, PLAN_B - 5, FLOOR_1 + 21, chimZ1 - 1, P.frostStoneCap, MAT_ASHLAR);
  // Iron wind-baffle chimney cap on 4 corner posts (top y = 171)
  for (const px of [PLAN_B - 4, PLAN_B + 4]) {
    for (const pz of [chimZ0 + 3, chimZ1 - 3]) {
      g.box(px, 167, pz, px, 170, pz, P.iron, MAT_FORGED);
    }
  }
  g.box(PLAN_B - 5, 170, chimZ0 + 2, PLAN_B + 5, 171, chimZ1 - 2, P.iron, MAT_FORGED);

  // 6. REAL 2-STORY WALKABLE INTERIOR: STRICTLY DRY STONE HOTSPRING BASIN, STAIR & BUNKS
  // Watertight closed-shell dry stone & cedar-coped basin (`solid floor = 9 vox`, `rim walls = 4 vox`, ZERO water voxels!)
  g.box(BASIN_X0 - 4, 0, BASIN_Z0 - 4, BASIN_X1 + 4, BASIN_RIM_Y - 1, BASIN_Z1 + 4, P.basinStone, MAT_STONE);
  g.box(BASIN_X0 - 4, BASIN_RIM_Y, BASIN_Z0 - 4, BASIN_X1 + 4, BASIN_RIM_Y, BASIN_Z1 + 4, P.pineLight, MAT_TIMBER);
  g.clearBox(BASIN_X0, BASIN_FLOOR_Y, BASIN_Z0, BASIN_X1, BASIN_RIM_Y + 6, BASIN_Z1);
  // Submerged dry basalt seating ledges along West & South inner basin walls
  g.box(BASIN_X0, BASIN_FLOOR_Y, BASIN_Z0, BASIN_X0 + 4, BASIN_FLOOR_Y + 3, BASIN_Z1, P.basinStone, MAT_STONE);
  g.box(BASIN_X0, BASIN_FLOOR_Y, BASIN_Z1 - 4, BASIN_X1, BASIN_FLOOR_Y + 3, BASIN_Z1, P.basinStone, MAT_STONE);
  // North basalt geothermal spring conduit manifold & bronze inlet spouts (valve wheel mounts at x=92, y=24, z=70)
  g.box(85, FLOOR_1, BASIN_Z0 - 6, 99, FLOOR_1 + 14, BASIN_Z0 - 1, P.frostStoneDarkXY, MAT_ASHLAR);
  g.box(89, BASIN_RIM_Y - 1, BASIN_Z0 - 1, 95, BASIN_RIM_Y + 2, BASIN_Z0 + 2, P.brassDeep, MAT_BRASS);
  for (const sx of [76, 108]) {
    g.box(sx - 2, BASIN_RIM_Y, BASIN_Z0 - 4, sx + 2, BASIN_RIM_Y + 5, BASIN_Z0 - 1, P.frostStoneDarkXY, MAT_ASHLAR);
    g.box(sx - 1, BASIN_RIM_Y + 1, BASIN_Z0 - 1, sx + 1, BASIN_RIM_Y + 3, BASIN_Z0 + 2, P.brassGold, MAT_BRASS);
  }
  // Cedar changing benches along West & Southeast bath walkways
  g.box(PLAN_A + 8, FLOOR_1 + 1, PLAN_C + 28, PLAN_A + 14, FLOOR_1 + 6, PLAN_D - 24, P.pineLight, MAT_TIMBER);
  g.box(PLAN_MID + 18, FLOOR_1 + 1, PLAN_D - 18, PLAN_B - 14, FLOOR_1 + 6, PLAN_D - 12, P.pineLight, MAT_TIMBER);

  // Real Cold-Pine & Stone Staircase along North wall ascending FLOOR_1 -> FLOOR_2
  const stairZ0 = PLAN_C + 7;
  const stairZ1 = PLAN_C + 19;
  const stairSteps = 13;
  g.clearBox(PLAN_A + 10, FLOOR_2 - 3, stairZ0, PLAN_A + 64, FLOOR_2 + 2, stairZ1 + 2);
  for (let s = 0; s < stairSteps; s += 1) {
    const sx0 = PLAN_A + 12 + s * 4;
    const sy1 = FLOOR_1 + 4 + s * 4;
    g.box(sx0, FLOOR_1 + 1, stairZ0, sx0 + 3, Math.min(FLOOR_2, sy1), stairZ1, P.frostStoneBase, MAT_STONE);
    g.box(sx0, Math.min(FLOOR_2, sy1), stairZ0, sx0 + 3, Math.min(FLOOR_2, sy1), stairZ1, P.pineLight, MAT_TIMBER);
  }
  // Story 2 stairwell safety railing & garrison rest bunk platforms (`MAT_FABRIC` wool blankets)
  g.box(PLAN_A + 10, FLOOR_2 + 1, stairZ1 + 1, PLAN_A + 64, FLOOR_2 + 10, stairZ1 + 2, P.pineDark, MAT_TIMBER);
  g.box(PLAN_B - 48, FLOOR_2 + 1, PLAN_C + 8, PLAN_B - 10, FLOOR_2 + 7, PLAN_C + 26, P.pineLogXY, MAT_TIMBER);
  g.box(PLAN_B - 46, FLOOR_2 + 7, PLAN_C + 10, PLAN_B - 12, FLOOR_2 + 9, PLAN_C + 24, P.quilt, MAT_FABRIC);
  g.box(PLAN_A + 12, FLOOR_2 + 1, PLAN_D - 26, PLAN_A + 44, FLOOR_2 + 7, PLAN_D - 10, P.pineLogXY, MAT_TIMBER);
  g.box(PLAN_A + 14, FLOOR_2 + 7, PLAN_D - 24, PLAN_A + 42, FLOOR_2 + 9, PLAN_D - 12, P.quilt, MAT_FABRIC);

  // 7. STEEP SNOW-SHEDDING SLATE & HEAVY-TIMBER PITCHED GABLE ROOF + RIDGE STEAM CUPOLA
  const roofRise = 38;
  const overX = 7;
  const overZ = 7;
  const halfSpanZ = Math.floor((PLAN_D - PLAN_C) / 2) + overZ; // 51
  const ridgeY = PLATE + roofRise; // 152

  for (let dz = 0; dz <= halfSpanZ; dz += 1) {
    const t = 1 - dz / halfSpanZ;
    const ry = PLATE + 1 + Math.round(roofRise * t);
    const isSnow = dz < 16 || (dz > 20 && dz % 7 < 3);
    for (const z of [MID_Z - dz, MID_Z + dz]) {
      g.box(PLAN_A - overX, ry - 1, z, PLAN_B + overX, ry - 1, z, P.pineDark, MAT_TIMBER);
      g.box(PLAN_A - overX, ry, z, PLAN_B + overX, ry + 1, z, P.snowSlate, MAT_TILE);
      if (isSnow) {
        g.box(PLAN_A - overX + 1, ry + 2, z, PLAN_B + overX - 1, ry + 2, z, P.snowCap, MAT_SNOW);
      }
      // Fill West & East cold-pine gable pediment walls cleanly up to roof underside
      if (z >= PLAN_C && z <= PLAN_D && ry > PLATE + 1) {
        g.box(PLAN_A, PLATE + 1, z, PLAN_A + 4, ry - 1, z, P.pineLogZY, MAT_TIMBER);
        g.box(PLAN_B - 4, PLATE + 1, z, PLAN_B, ry - 1, z, P.pineLogZY, MAT_TIMBER);
      }
    }
  }
  // Sloped snow-draped slate lean-to roof over front 2nd-floor cold-pine gallery
  for (let dz = 0; dz <= 15; dz += 1) {
    const ry = PLATE + 4 - Math.floor(dz * 0.45);
    g.box(galX0 - 3, ry - 1, PLAN_D + dz, galX1 + 3, ry + 1, PLAN_D + dz, P.snowSlate, MAT_TILE);
    if (dz <= 13) {
      g.box(galX0 - 2, ry + 2, PLAN_D + dz, galX1 + 2, ry + 2, PLAN_D + dz, P.snowCap, MAT_SNOW);
    }
  }
  // Heavy timber snow-guard retention rails seated solidly into roof slopes
  for (const [ry, rzOff] of [[PLATE + 12, 34], [PLATE + 24, 18]]) {
    g.box(PLAN_A + 8, ry - 2, MID_Z + rzOff, PLAN_B - 8, ry + 2, MID_Z + rzOff + 2, P.pineDark, MAT_TIMBER);
    g.box(PLAN_A + 8, ry - 2, MID_Z - rzOff - 2, PLAN_B - 8, ry + 2, MID_Z - rzOff, P.pineDark, MAT_TIMBER);
  }
  // Heavy cold-pine gable trusses & ridge prow finials
  for (const gx of [PLAN_A - 1, PLAN_B + 1]) {
    g.box(gx, PLATE, 89, gx, ridgeY, 91, P.pineDark, MAT_TIMBER);
    g.box(gx, PLATE + 13, 66, gx, PLATE + 15, 114, P.pineDark, MAT_TIMBER);
    g.box(gx, PLATE + 26, 77, gx, PLATE + 28, 103, P.pineDark, MAT_TIMBER);
  }
  g.box(PLAN_A - 7, ridgeY, 88, PLAN_B + 7, ridgeY + 3, 92, P.pineDark, MAT_TIMBER);
  g.box(PLAN_A - 8, ridgeY + 2, 89, PLAN_A - 6, ridgeY + 8, 91, P.brassDeep, MAT_BRASS);
  g.box(PLAN_B + 6, ridgeY + 2, 89, PLAN_B + 8, ridgeY + 8, 91, P.brassDeep, MAT_BRASS);

  // Raised Ridge Steam-Vent Cupola Frame (houses kinetic `bathhouse_steam_louver`, peak y = 169 <= 171)
  g.box(PLAN_MID - 16, ridgeY, MID_Z - 7, PLAN_MID + 16, ridgeY + 3, MID_Z + 7, P.pineDark, MAT_TIMBER);
  for (const lx of [PLAN_MID - 15, PLAN_MID, PLAN_MID + 14]) {
    g.box(lx, ridgeY + 3, MID_Z - 6, lx + 1, ridgeY + 12, MID_Z - 5, P.pineDark, MAT_TIMBER);
    g.box(lx, ridgeY + 3, MID_Z + 5, lx + 1, ridgeY + 12, MID_Z + 6, P.pineDark, MAT_TIMBER);
  }
  g.box(PLAN_MID - 18, ridgeY + 12, MID_Z - 8, PLAN_MID + 18, ridgeY + 14, MID_Z + 8, P.snowSlate, MAT_TILE);
  g.box(PLAN_MID - 16, ridgeY + 15, MID_Z - 6, PLAN_MID + 16, ridgeY + 16, MID_Z + 6, P.snowCap, MAT_SNOW);
  // Open steam vent shaft beneath cupola
  g.clearBox(PLAN_MID - 12, ridgeY - 2, MID_Z - 4, PLAN_MID + 12, ridgeY + 11, MID_Z + 4);

  // Re-assert right-gable boiler chimney & open hollow flue cleanly through roof slope
  g.box(PLAN_B - 6, PLATE, chimZ0, PLAN_B + 7, 166, chimZ1, P.frostStoneDarkZY, MAT_ASHLAR);
  g.box(PLAN_B - 7, 138, chimZ0 - 1, PLAN_B + 8, 140, chimZ1 + 1, P.ironTrim, MAT_FORGED);
  g.box(PLAN_B - 8, 162, chimZ0 - 1, PLAN_B + 8, 166, chimZ1 + 1, P.frostStoneCap, MAT_ASHLAR);
  g.clearBox(PLAN_B - 3, FLOOR_1 + 14, chimZ0 + 4, PLAN_B + 3, 170, chimZ1 - 4);

  // 8. CARVE 24 TRUE GLASS WINDOWS AFTER SHELL & ROOF (0 OCCLUDED)
  for (const wx of [PLAN_A + 30, PLAN_A + 60, PLAN_B - 60, PLAN_B - 30]) {
    carveTimberFrameWindow(g, 'front', PLAN_D, wx, FLOOR_1 + 16, 5, 17, P, glassSpecs);
    carveTimberFrameWindow(g, 'front', PLAN_D, wx, FLOOR_2 + 12, 5, 16, P, glassSpecs);
    carveTimberFrameWindow(g, 'rear', PLAN_C, wx, FLOOR_1 + 16, 4, 17, P, glassSpecs);
    carveTimberFrameWindow(g, 'rear', PLAN_C, wx, FLOOR_2 + 12, 4, 16, P, glassSpecs);
  }
  for (const wz of [PLAN_C + 28, PLAN_D - 28]) {
    carveTimberFrameWindow(g, 'left', PLAN_A, wz, FLOOR_1 + 16, 5, 17, P, glassSpecs);
    carveTimberFrameWindow(g, 'left', PLAN_A, wz, FLOOR_2 + 12, 5, 16, P, glassSpecs);
  }
  for (const wz of [PLAN_C + 26, PLAN_D - 26]) {
    carveTimberFrameWindow(g, 'right', PLAN_B, wz, FLOOR_1 + 16, 4, 17, P, glassSpecs);
    carveTimberFrameWindow(g, 'right', PLAN_B, wz, FLOOR_2 + 12, 4, 16, P, glassSpecs);
  }

  // 9. SIX SOLID-PIER WAR BANNERS + TWO FRONT GALLERY EAVE VALANCES (RGB <= 0xf0, 0.00 pinGap)
  // 2 Front Gallery Eave Valances (`kind: 'awning'`) pinned directly to front gallery fascia beam (y = PLATE - 6, z = galZ1 + 2)
  const valW = r4(20 * VS); // 1.25m (t = +-0.4 -> +-8 vox exact!)
  const valH = r4(7 * VS); // 0.4375m
  for (const [idx, vx] of [[0, PLAN_MID - 38], [1, PLAN_MID + 38]]) {
    const rodY = PLATE - 6;
    const outerZ = galZ1 + 2;
    for (const dx of [-8, 0, 8]) {
      g.set(vx + dx, rodY, outerZ, P.brassGold(vx + dx, rodY, outerZ), MAT_BRASS);
    }
    clothSpecs.push({
      pos: [vx + 0.5, rodY - (valH * 0.5) / VS, outerZ + 1.0],
      rotation: [0, 0, 0],
      size: [valW, valH],
      tint: PAL.valanceWarm,
      pin: 'top',
      kind: 'awning',
      amplitude: 0.04,
      phase: r3(0.3 + idx * 0.9),
    });
  }

  // 6 Solid-Pier Ironthorn Legion Banners (`kind: 'banner'`, width 7 vox <= pier width, d = +5 outside pilaster)
  const banW = r4(7 * VS); // 0.4375m
  const banH = r4(20 * VS); // 1.25m
  const pierBanners = [
    { face: 'rear', plane: PLAN_C, u: PLAN_A + 45, rodY: PLATE - 14, tint: PAL.bannerSlate },
    { face: 'rear', plane: PLAN_C, u: PLAN_B - 45, rodY: PLATE - 14, tint: PAL.bannerCrimson },
    { face: 'left', plane: PLAN_A, u: PLAN_C + 12, rodY: PLATE - 14, tint: PAL.bannerCrimson },
    { face: 'left', plane: PLAN_A, u: PLAN_D - 12, rodY: PLATE - 14, tint: PAL.bannerSlate },
    { face: 'right', plane: PLAN_B, u: PLAN_C + 12, rodY: PLATE - 14, tint: PAL.bannerSlate },
    { face: 'right', plane: PLAN_B, u: PLAN_D - 12, rodY: PLATE - 14, tint: PAL.bannerCrimson },
  ];
  pierBanners.forEach((b, idx) => {
    const sign = b.face === 'left' || b.face === 'rear' ? -1 : 1;
    const outerVox = b.plane + sign * 5;
    const pMin = Math.min(b.plane, outerVox);
    const pMax = Math.max(b.plane, outerVox);
    if (b.face === 'rear') {
      g.box(b.u - 3, b.rodY, pMin, b.u - 3, b.rodY + 1, pMax, P.iron, MAT_FORGED);
      g.box(b.u + 3, b.rodY, pMin, b.u + 3, b.rodY + 1, pMax, P.iron, MAT_FORGED);
      g.box(b.u - 4, b.rodY, outerVox, b.u + 4, b.rodY + 1, outerVox, P.iron, MAT_FORGED);
      for (const du of [-2, 0, 2]) {
        g.set(b.u + du, b.rodY, outerVox, P.brassGold(b.u + du, b.rodY, outerVox), MAT_BRASS);
      }
      clothSpecs.push({
        pos: [b.u + 0.5, b.rodY - (banH * 0.5) / VS, outerVox + 0.05],
        rotation: [0, Math.PI, 0],
        size: [banW, banH],
        tint: b.tint,
        pin: 'top',
        kind: 'banner',
        amplitude: 0.06,
        phase: r3(0.5 + idx * 0.55),
      });
    } else {
      g.box(pMin, b.rodY, b.u - 3, pMax, b.rodY + 1, b.u - 3, P.iron, MAT_FORGED);
      g.box(pMin, b.rodY, b.u + 3, pMax, b.rodY + 1, b.u + 3, P.iron, MAT_FORGED);
      g.box(outerVox, b.rodY, b.u - 4, outerVox, b.rodY + 1, b.u + 4, P.iron, MAT_FORGED);
      for (const du of [-2, 0, 2]) {
        g.set(outerVox, b.rodY, b.u + du, P.brassGold(outerVox, b.rodY, b.u + du), MAT_BRASS);
      }
      const faceOut = sign > 0 ? outerVox + 1.05 : outerVox + 0.05;
      clothSpecs.push({
        pos: [faceOut, b.rodY - (banH * 0.5) / VS, b.u + 0.5],
        rotation: [0, sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
        size: [banW, banH],
        tint: b.tint,
        pin: 'top',
        kind: 'banner',
        amplitude: 0.06,
        phase: r3(0.5 + idx * 0.55),
      });
    }
  });
}

// =========================================================================
// Separable Compact Canonical Kinetic Submeshes
// =========================================================================

function buildInletValveWheelGrid(P) {
  // Spoked cast-iron & brass thermal spring valve wheel: x = 88..96 (9), y = 20..28 (9), z = 69..71 (3)
  const sg = new VoxelCraftGrid(9, 9, 3, { voxelSizeMeters: VS });
  sg.box(0, 0, 1, 8, 1, 2, P.iron, MAT_FORGED);
  sg.box(0, 7, 1, 8, 8, 2, P.iron, MAT_FORGED);
  sg.box(0, 1, 1, 1, 7, 2, P.iron, MAT_FORGED);
  sg.box(7, 1, 1, 8, 7, 2, P.iron, MAT_FORGED);
  sg.box(3, 3, 0, 5, 5, 2, P.brassGold, MAT_BRASS);
  sg.box(1, 4, 1, 7, 4, 2, P.brassDeep, MAT_BRASS);
  sg.box(4, 1, 1, 4, 7, 2, P.brassDeep, MAT_BRASS);
  return sg;
}

function buildSteamLouverGrid(P) {
  // Hinged cedar & brass ridge steam exhaust louver: x = 101..127 (27), y = 156..163 (8), z = 84..96 (13)
  const sg = new VoxelCraftGrid(27, 8, 13, { voxelSizeMeters: VS });
  for (const ly of [1, 5]) {
    sg.box(0, ly, 0, 26, ly + 1, 2, P.pineLight, MAT_TIMBER);
    sg.box(0, ly, 10, 26, ly + 1, 12, P.pineLight, MAT_TIMBER);
  }
  sg.box(0, 3, 0, 26, 3, 1, P.brassGold, MAT_BRASS);
  sg.box(0, 3, 11, 26, 3, 12, P.brassGold, MAT_BRASS);
  sg.box(12, 1, 2, 14, 6, 10, P.ironTrim, MAT_FORGED);
  return sg;
}

function measureOccupiedBounds(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const gw = g.dimX;
  const gd = g.dimZ;
  const wd = gw * gd;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const y = Math.floor(i / wd);
    const rem = i - y * wd;
    const z = Math.floor(rem / gw);
    const x = rem - z * gw;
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
    r4((pivotGrid[1] - rootOcc.minY) * VS),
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

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.25,10.75,7.625],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0.875,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.2,"hz":2.75,"floorY":0.875,"ceiling":3.25}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0.875,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  const P = makeBathhousePainters();
  const glassSpecs = [];
  const clothSpecs = [];

  buildBathBarracksShell(g, P, glassSpecs, clothSpecs);
  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupiedBounds(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - occ.minY) * VS);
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
        opacity: 0.44,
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

  const valveBuilt = buildKineticSubmesh(VALVE_NODE, buildInletValveWheelGrid(P), [88, 20, 69], [92.5, 24.5, 70.5], occ, lodLevel, ctx);
  const louverBuilt = buildKineticSubmesh(LOUVER_NODE, buildSteamLouverGrid(P), [101, 156, 84], [PLAN_MID + 0.5, 160, MID_Z + 0.5], occ, lodLevel, ctx);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: valveBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[1], pivot: louverBuilt.pivotWorld }),
  ]);

  const foundationMeta = Object.freeze({
    gradeVoxels: GRADE,
    depthMeters: r4(GRADE * VS),
    minY: 0,
    slopeSkirt: true,
    solidFootings: true,
    boilerChimneyFootings: true,
  });

  const shellSpec = Object.freeze({
    id: idArg || entryId,
    category: 'building',
    stories: 2,
    voxelSizeMeters: VS,
    grade: GRADE,
    plan: facadePlan,
    rooms: interiorMeta.rooms,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
    waterBasin: waterBasinMeta,
    fluidContainers,
    fluidSources,
    facilities: facilitiesMeta,
  });

  const effectiveCtx = { ...ctx, lodLevel, inspectGrid: undefined };
  const h = finish(idArg || entryId, g, effectiveCtx, {
    craftTier: MASTER,
    interiorMode: 'procedural',
    spec,
    moduleMeta,
    frontageSpec,
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    fluidContainers,
    fluidSources,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    groundOffsetY: 0,
  });

  if (h.object3D) {
    if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
    h.object3D.children.push(valveBuilt.node, louverBuilt.node);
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
  h.facilities = facilitiesMeta;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.kineticParts = runtimeKineticParts;
  h.roomKit = roomKit;
  delete h.waterLayout;
  delete h.waterFeatures;
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0]))
    ? args[0]
    : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(resolvedId, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.spec = spec;
    handle.moduleMeta = moduleMeta;
    handle.frontageSpec = frontageSpec;
    handle.atomicSpec = atomicSpec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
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
  fluidContainers,
  fluidSources,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
  buildVisual,
});
