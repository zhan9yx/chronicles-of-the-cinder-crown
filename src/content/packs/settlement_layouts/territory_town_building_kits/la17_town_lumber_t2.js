/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la17_town_lumber_t2.js
 * Unified Single Gold Version (Batch L2-Arch #48) — Waterwheel Timber Sawmill Tier 2:
 * `c7_town_lumber_t2` (伐木锯木坊二阶 / Waterwheel Timber Sawmill).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `timber`, `tile`, `iron`, `forged_metal`, `brass`, `emissive_lamp`).
 * - Emerald Bough hydraulic sawmill craft: slope-ready 1.00m solid ashlar plinth (`GRADE = 16`,
 *   `ORIGIN_Y = -1.00m` with single-shift guard), strictly DRY carved stone millrace flume &
 *   elevated overshot headrace aqueduct (`fluidContainers[]` + `fluidSources[]`, zero static water),
 *   front iron-roller log infeed skidway under overhanging loading canopy, 1F ashlar walls + jettied
 *   2F pine board-drying loft with louvered vents, steep slate-pine gable roof with pure vertical
 *   course parity (`Math.floor(y / 3) % 2`), ridge ventilator, and grounded front hoist dormer.
 * - 4 separable compact canonical `VoxelCraftGrid` kinetic submeshes (`lumber_waterwheel` spoked
 *   oak overshot wheel with orthogonal painted timber/iron/brass, `lumber_mill_gate_leaf`,
 *   `lumber_hoist_pulley`, `lumber_tool_chest`) with single `root` inspectGrid capture.
 * - Zero occluded glass across all 14 recessed mullioned windows (`plane + 0.5 + sign * d`),
 *   zero floating/dropped/shifted/declipped cloth across 4 solid-pier banners + 2 canopy valances
 *   (`<= 0xf0` RGB channels, `1x1x1` brass pin collars), >= 85% LOD0 retention, <= 5 MB strict
 *   Atlas GLB, and true LOD1 downsampling (`_buildRoomKitBase(idArg, ctx)` 2-arg arity).
 * - Reconciled 7-socket / 7-port union (`la17 + p3b`), `storageProfile` (`slots: 20`), `roomKit`,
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

export const id = 'c7_town_lumber_t2';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale architectural craft grain
const GRADE = 16; // 1.00m solid grounded ashlar plinth -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const GATE_DOOR_NODE = 'lumber_mill_gate_leaf';
const WATERWHEEL_NODE = 'lumber_waterwheel';
const HOIST_PULLEY_NODE = 'lumber_hoist_pulley';
const TOOL_CHEST_NODE = 'lumber_tool_chest';

const DIM_X = 216;
const DIM_Y = 186;
const DIM_Z = 184;

const PLAN_A = 46; // West wall (x = 10..45 reserved for dry stone millrace flume & waterwheel)
const PLAN_B = 192; // East wall
const PLAN_C = 24; // North rear wall
const PLAN_D = 150; // South front wall
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 119
const Z_MID = Math.floor((PLAN_C + PLAN_D) / 2); // 87

const TREADS = 18;
const STAIR_RISE = 3;
const STAIR_RUN = 4;
const STAIR_WIDTH = 14;
const FLOOR2_Y = GRADE + TREADS * STAIR_RISE - 1; // 69 (+3.3125m)
const PLATE = 114; // +6.125m
const ROOF_RISE = 42;
const RIDGE_Y = PLATE + ROOF_RISE; // 156 (+8.75m)

const UPPER_METERS = +((TREADS * STAIR_RISE) * VS).toFixed(4); // 3.375m
const STORY2_METERS = +((PLATE - FLOOR2_Y) * VS).toFixed(4); // 2.8125m

const DOOR_HALF = 18; // 36 vox = 2.25m clear front sawmill portal width
const DOOR_H = 44; // 44 vox = 2.75m clear front sawmill portal height

// Strictly DRY carved stone millrace flume & elevated headrace aqueduct (zero baked water voxels)
const FLUME_X0 = 10;
const FLUME_X1 = PLAN_A - 1; // 45
const FLUME_Z0 = PLAN_C + 4; // 28
const FLUME_Z1 = PLAN_D - 4; // 146
const FLUME_FLOOR_Y = GRADE - 7; // 9 (-0.4375m)
const FLUME_RIM_Y = GRADE + 3; // 19 (+0.1875m)
const AQUEDUCT_FLOOR_Y = GRADE + 49; // 65 (+3.0625m)
const AQUEDUCT_RIM_Y = GRADE + 54; // 70 (+3.375m)

const WHEEL_Y = GRADE + 26; // 42
const WHEEL_Z = 94;
const WHEEL_R = 25;
const WHEEL_X0 = 18;
const WHEEL_X1 = 35;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Nominal occupied center (recomputed dynamically after sculpt; X=10..200 -> 105.5, Z=17..177 -> 97.5)
const NOM_CX = 105.5;
const NOM_CZ = 97.5;
const nomX = (gx) => r4((gx - NOM_CX) * VS);
const nomY = (gy) => r4((gy - GRADE) * VS);
const nomZ = (gz) => r4((gz - NOM_CZ) * VS);

const F1_M = 0;
const F2_M = nomY(FLOOR2_Y); // +3.3125m
const FLUME_FLOOR_Y_M = nomY(FLUME_FLOOR_Y); // -0.4375m
const FLUME_RIM_Y_M = nomY(FLUME_RIM_Y); // +0.1875m
const AQUEDUCT_FLOOR_Y_M = nomY(AQUEDUCT_FLOOR_Y); // +3.0625m
const AQUEDUCT_RIM_Y_M = nomY(AQUEDUCT_RIM_Y); // +3.375m

const PAL = Object.freeze({
  stoneDark: 0x4f545b,
  stoneMid: 0x6a6f77,
  stoneLight: 0x878d95,
  stoneTrim: 0x9ea3ab,
  flumeBed: 0x3e4248,
  pineSidingA: 0xa67a4d,
  pineSidingB: 0x926940,
  oakDark: 0x452e1b,
  oakBeam: 0x614127,
  oakHoney: 0x8c633b,
  pineFresh: 0xc69d68,
  endgrain: 0xd4ae76,
  barkLog: 0x573b24,
  louverShadow: 0x2c1e12,
  roofSlateA: 0x455852,
  roofSlateB: 0x35443f,
  roofMoss: 0x4b6355,
  ridgeCap: 0x8d5537,
  ironDark: 0x2e343b,
  steelBlade: 0x8c96a1,
  brassGear: 0xc79a40,
  lanternWarm: 0xffe08a,
  bannerGreen: 0x355c3c, // RGB <= 0xf0
  bannerGold: 0xc89a3c, // RGB <= 0xf0
  valanceCanvas: 0xd8c8a4, // RGB <= 0xf0
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'sawmill_west_stone_millrace',
    kind: 'stone_millrace',
    closedShell: true,
    initialMass: 0,
    capacityL: 4200,
    floorY: FLUME_FLOOR_Y_M,
    rimY: FLUME_RIM_Y_M,
    spillRimY: FLUME_RIM_Y_M,
    maxFillY: r4(FLUME_RIM_Y_M - 0.08),
    allowedKinds: Object.freeze(['water']),
    bounds: Object.freeze({
      min: Object.freeze({ x: nomX(16), y: FLUME_FLOOR_Y_M, z: nomZ(FLUME_Z0 + 2) }),
      max: Object.freeze({ x: nomX(39), y: FLUME_RIM_Y_M, z: nomZ(FLUME_Z1 - 2) }),
    }),
    ports: Object.freeze([
      Object.freeze({
        id: 'sawmill_millrace_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: nomX(27.5), y: FLUME_RIM_Y_M, z: nomZ(WHEEL_Z) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.75,
      }),
      Object.freeze({
        id: 'sawmill_millrace_outlet',
        kind: 'outlet',
        localPos: Object.freeze({ x: nomX(27.5), y: FLUME_FLOOR_Y_M, z: nomZ(FLUME_Z1 - 2) }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.45,
      }),
    ]),
  }),
  Object.freeze({
    id: 'sawmill_overshot_headrace_channel',
    kind: 'stone_aqueduct',
    closedShell: true,
    initialMass: 0,
    capacityL: 980,
    floorY: AQUEDUCT_FLOOR_Y_M,
    rimY: AQUEDUCT_RIM_Y_M,
    spillRimY: AQUEDUCT_RIM_Y_M,
    maxFillY: r4(AQUEDUCT_RIM_Y_M - 0.06),
    allowedKinds: Object.freeze(['water']),
    bounds: Object.freeze({
      min: Object.freeze({ x: nomX(16), y: AQUEDUCT_FLOOR_Y_M, z: nomZ(30) }),
      max: Object.freeze({ x: nomX(36), y: AQUEDUCT_RIM_Y_M, z: nomZ(72) }),
    }),
    ports: Object.freeze([
      Object.freeze({
        id: 'sawmill_headrace_sluice_outlet',
        kind: 'outlet',
        localPos: Object.freeze({ x: nomX(26), y: AQUEDUCT_FLOOR_Y_M, z: nomZ(72) }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.35,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'sawmill_headrace_sluice_source',
    kind: 'aqueduct_sluice',
    flowRateLs: 8.5,
    localPos: Object.freeze({ x: nomX(26), y: AQUEDUCT_FLOOR_Y_M, z: nomZ(70) }),
    normal: Object.freeze({ x: 0, y: -0.35, z: 0.9367 }),
    radiusM: 0.35,
  }),
]);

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

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.875,
  depthM: 10.0,
  storeyHeightsM: Object.freeze([UPPER_METERS, STORY2_METERS]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.875,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'covered_log_infeed_skidway_and_arched_sawmill_portal',
      planeCoordM: 5.0,
      normal: Object.freeze([0, 0, 1]),
      spanM: 11.875,
      flushFace: false,
      cornerType: 'emerald_bough_stone_and_timber',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'buttressed_sawmill_rear_with_drying_louvers',
      planeCoordM: -5.0,
      normal: Object.freeze([0, 0, -1]),
      spanM: 11.875,
      flushFace: false,
      cornerType: 'stepped_ashlar_buttresses',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_dry_stone_millrace_aqueduct_and_overshot_waterwheel',
      planeCoordM: -5.9375,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 10.0,
      flushFace: false,
      cornerType: 'hydraulic_stone_flume_wing',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_sawmill_timber_yard_and_louvered_loft',
      planeCoordM: 5.9375,
      normal: Object.freeze([1, 0, 0]),
      spanM: 10.0,
      flushFace: false,
      cornerType: 'stepped_ashlar_buttresses',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_lumber_gate',
      portId: 'lumber_main_gate',
      role: 'south_sawmill_arched_portal',
      at: Object.freeze([nomX(PLAN_MID), F1_M, nomZ(PLAN_D)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(DOOR_HALF * 2 * VS),
      clearHeightM: r4(DOOR_H * VS),
      thresholdY: F1_M,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_town_lumber_t2',
      minX: -5.9375,
      maxX: 5.9375,
      minZ: -5.0,
      maxZ: 5.0,
      baseY: ORIGIN_Y,
      topY: F1_M,
      profile: 'grounded_ashlar_sawmill_plinth_with_dry_millrace_flume',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'sawmill_ashlar_plinth_and_millrace',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_capital_granite_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, F2_M]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'sawmill_jettied_pine_drying_loft_2f',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_capital_timber_planking',
      semanticMaterial: MAT_TIMBER,
      yRangeM: Object.freeze([F2_M, nomY(PLATE)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_sawmill_overshot_waterwheel',
      kind: 'hydraulic_overshot_waterwheel',
      at: Object.freeze([nomX(26.5), nomY(WHEEL_Y), nomZ(WHEEL_Z)]),
      normal: Object.freeze([-1, 0, 0]),
      clearanceM: nomY(WHEEL_Y - WHEEL_R),
    }),
    Object.freeze({
      id: 'fix_sawmill_hoist_pulley',
      kind: 'gable_hoist_pulley',
      at: Object.freeze([nomX(PLAN_MID + 0.5), nomY(PLATE + 23), nomZ(PLAN_D + 17)]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: nomY(PLATE + 12),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'town_lumber_t2',
  name: '伐木锯木坊二阶',
  nameEn: 'Waterwheel Timber Sawmill',
  category: 'building',
  polityId: 'concord_emerald_bough',
  buildingRole: 'territory_lumber_t2',
  upgradeLineId: 'lumber_mill',
  tier: 2,
  stories: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  isW01: true,
  isHouse: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: TREADS,
  minY: ORIGIN_Y,
  doorW: r4(DOOR_HALF * 2 * VS),
  doorH: r4(DOOR_H * VS),
  waterBasin: Object.freeze({
    id: 'sawmill_west_stone_millrace',
    dryCarved: true,
    floorY: FLUME_FLOOR_Y_M,
    rimY: FLUME_RIM_Y_M,
    inlet: Object.freeze({ x: nomX(26), y: AQUEDUCT_FLOOR_Y_M, z: nomZ(70) }),
    outlet: Object.freeze({ x: nomX(27.5), y: FLUME_FLOOR_Y_M, z: nomZ(FLUME_Z1 - 2) }),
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
  rooms: Object.freeze([
    Object.freeze({
      id: 'waterwheel_reciprocating_sawmill_hall_1f',
      name: '一层水轮锯木作业厅',
      floor: 0,
      floorY: F1_M,
      ceilingM: UPPER_METERS,
      kind: 'sawmill_hall',
    }),
    Object.freeze({
      id: 'louvered_board_drying_loft_2f',
      name: '二层木料存储与烘晾阁楼',
      floor: 1,
      floorY: F2_M,
      ceilingM: STORY2_METERS,
      kind: 'drying_loft',
    }),
  ]),
  storyHeightsMeters: Object.freeze([UPPER_METERS, STORY2_METERS]),
  doorClearanceMeters: Object.freeze({
    width: r4(DOOR_HALF * 2 * VS),
    height: r4(DOOR_H * VS),
  }),
  doorBaseY: F1_M,
  plan: facadePlan,
  footprintMeters: Object.freeze([
    r4((PLAN_B - PLAN_A - 8) * VS),
    r4((PLAN_D - PLAN_C - 8) * VS),
  ]),
  waterBasins: Object.freeze([
    Object.freeze({
      id: 'sawmill_west_stone_millrace',
      dryCarved: true,
      floorY: FLUME_FLOOR_Y_M,
      rimY: FLUME_RIM_Y_M,
      outlet: Object.freeze({ x: nomX(27.5), y: FLUME_FLOOR_Y_M, z: nomZ(FLUME_Z1 - 2) }),
    }),
    Object.freeze({
      id: 'sawmill_overshot_headrace_channel',
      dryCarved: true,
      floorY: AQUEDUCT_FLOOR_Y_M,
      rimY: AQUEDUCT_RIM_Y_M,
      outlet: Object.freeze({ x: nomX(26), y: AQUEDUCT_FLOOR_Y_M, z: nomZ(72) }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: GATE_DOOR_NODE,
    node: GATE_DOOR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([nomX(PLAN_MID - DOOR_HALF + 1.5), F1_M, nomZ(PLAN_D - 3.5)]),
    range: 1.48,
    speed: 1.55,
    defaultState: 'open',
    description: '南正门西侧铁饰松木锯木坊大门扉',
  }),
  Object.freeze({
    id: WATERWHEEL_NODE,
    node: WATERWHEEL_NODE,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([nomX((WHEEL_X0 + WHEEL_X1 + 1) * 0.5), nomY(WHEEL_Y + 0.5), nomZ(WHEEL_Z + 0.5)]),
    speed: 0.72,
    description: '西侧水渠上击式辐条橡木大水轮',
  }),
  Object.freeze({
    id: HOIST_PULLEY_NODE,
    node: HOIST_PULLEY_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([nomX(PLAN_MID + 0.5), nomY(PLATE + 23.5), nomZ(PLAN_D + 17.5)]),
    amplitude: 0.15,
    speed: 1.4,
    phase: 0.0,
    description: '二层山墙悬臂吊木青铜滑轮组',
  }),
  Object.freeze({
    id: TOOL_CHEST_NODE,
    node: TOOL_CHEST_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([nomX(PLAN_A + 20), nomY(FLOOR2_Y + 10), nomZ(PLAN_C + 20)]),
    range: 1.22,
    speed: 1.45,
    defaultState: 'closed',
    description: '二层木工锯片工具箱活页盖',
  }),
]);

function makeSocket(sid, approach, contact, exit, extra = {}) {
  return Object.freeze({
    id: sid,
    ...extra,
    approachLocal: Object.freeze({ position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }) }),
  });
}

export const interactionSockets = Object.freeze([
  makeSocket('lumber_mill_south_porch', [nomX(PLAN_MID), F1_M, nomZ(PLAN_D + 26)], [nomX(PLAN_MID), F1_M, nomZ(PLAN_D + 6)], [nomX(PLAN_MID), F1_M, nomZ(PLAN_D + 30)]),
  makeSocket('sock_lumber_gate', [nomX(PLAN_MID), F1_M, nomZ(PLAN_D + 14)], [nomX(PLAN_MID), F1_M, nomZ(PLAN_D)], [nomX(PLAN_MID), F1_M, nomZ(PLAN_D - 10)], { kind: 'portal' }),
  makeSocket('sock_saw_frame', [nomX(PLAN_A + 34), F1_M, nomZ(WHEEL_Z)], [nomX(PLAN_A + 22), F1_M, nomZ(WHEEL_Z)], [nomX(PLAN_A + 38), F1_M, nomZ(WHEEL_Z)], { kind: 'station' }),
  makeSocket('sock_lumber_counter', [nomX(PLAN_B - 48), F1_M, nomZ(Z_MID)], [nomX(PLAN_B - 38), F1_M, nomZ(Z_MID)], [nomX(PLAN_B - 52), F1_M, nomZ(Z_MID)], { kind: 'counter' }),
  makeSocket('sock_plank_chest', [nomX(PLAN_A + 30), F2_M, nomZ(PLAN_C + 26)], [nomX(PLAN_A + 20), F2_M, nomZ(PLAN_C + 26)], [nomX(PLAN_A + 34), F2_M, nomZ(PLAN_C + 26)], { kind: 'storage' }),
  makeSocket('sock_millrace_flume', [nomX(28), F1_M, nomZ(FLUME_Z1 + 10)], [nomX(28), F1_M, nomZ(FLUME_Z1)], [nomX(28), F1_M, nomZ(FLUME_Z1 + 14)], { kind: 'water' }),
  makeSocket('sock_hoist_pulley_control', [nomX(PLAN_MID), F2_M, nomZ(PLAN_D - 10)], [nomX(PLAN_MID), nomY(PLATE + 14), nomZ(PLAN_D + 14)], [nomX(PLAN_MID), F2_M, nomZ(PLAN_D - 14)], { kind: 'control', part: HOIST_PULLEY_NODE }),
]);

export const furnishingMeta = Object.freeze({
  category: 'town_lumber_t2',
  functionalSlotType: 'town_lumber_mill',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({
    kind: 'sawmill_lumber_and_tool_vault',
    slots: 20,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'lumber_mill_station',
      kind: 'station',
      domain: 'lumber',
      socket: 'lumber_mill_south_porch',
      at: Object.freeze([nomX(PLAN_MID), F1_M, nomZ(PLAN_D + 6)]),
    }),
    Object.freeze({
      id: 'lumber_main_gate',
      kind: 'door',
      socket: 'sock_lumber_gate',
      node: GATE_DOOR_NODE,
      at: Object.freeze([nomX(PLAN_MID), nomY(GRADE + 20), nomZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'lumber_saw_station',
      kind: 'station',
      socket: 'sock_saw_frame',
      node: WATERWHEEL_NODE,
      domain: 'timber_sawmilling',
      at: Object.freeze([nomX(PLAN_A + 22), nomY(GRADE + 14), nomZ(WHEEL_Z)]),
    }),
    Object.freeze({
      id: 'lumber_tally_counter',
      kind: 'counter',
      socket: 'sock_lumber_counter',
      at: Object.freeze([nomX(PLAN_B - 38), nomY(GRADE + 14), nomZ(Z_MID)]),
    }),
    Object.freeze({
      id: 'lumber_plank_storage',
      kind: 'storage',
      socket: 'sock_plank_chest',
      node: TOOL_CHEST_NODE,
      accepts: Object.freeze(['timber_log', 'pine_plank', 'oak_beam', 'sawdust']),
      slots: 20,
      at: Object.freeze([nomX(PLAN_A + 20), nomY(FLOOR2_Y + 8), nomZ(PLAN_C + 26)]),
    }),
    Object.freeze({
      id: 'lumber_millrace_water',
      kind: 'water',
      socket: 'sock_millrace_flume',
      at: Object.freeze([nomX(28), FLUME_RIM_Y_M, nomZ(FLUME_Z1)]),
    }),
    Object.freeze({
      id: 'lumber_hoist_control',
      kind: 'control',
      socket: 'sock_hoist_pulley_control',
      node: HOIST_PULLEY_NODE,
      at: Object.freeze([nomX(PLAN_MID), nomY(PLATE + 14), nomZ(PLAN_D + 14)]),
    }),
  ]),
});

// =========================================================================
// Orthogonal Face-Tangent Painters (Emerald Bough Ashlar, Pine, Oak, Slate)
// =========================================================================

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function makeSawmillPainters() {
  const ashlarBrush = paint('ashlar', PAL.stoneMid);
  const slateBrush = paint('tile', PAL.roofSlateA);
  const endgrainBrush = paint('endgrain', PAL.endgrain);

  const makeAshlar = (plane, hexA, hexB, blockW = 14, courseH = 7) => (x, y, z) => {
    const u = plane === 'xy' ? x : plane === 'zy' ? z : x;
    const v = plane === 'xz' ? z : y;
    const cy = Math.floor(v / courseH);
    const shift = (cy & 1) * (blockW >> 1);
    const cx = Math.floor((u + shift) / blockW);
    const base = ((cx + cy) & 1) === 0 ? hexA : hexB;
    const damp = plane !== 'xz' && y <= GRADE + 10 ? 0.90 + 0.10 * Math.max(0, (y - GRADE) / 10) : 1.0;
    const micro = 0.95 + (Math.round(hash3(cx, cy, plane === 'xy' ? 11 : 23) * 3) / 3) * 0.10;
    if ((cx + cy) % 7 === 0) return shadeColorHex(ashlarBrush(cx * 3, cy * 2, 0), damp * 0.96);
    return shadeColorHex(base, micro * damp);
  };

  const makePineSiding = (plane) => (x, y, z) => {
    const u = plane === 'xy' ? x : z;
    const boardY = Math.floor(y / 5);
    const segU = Math.floor(u / 18);
    const base = (boardY & 1) === 0 ? PAL.pineSidingA : PAL.pineSidingB;
    return shadeColorHex(base, 0.94 + hash3(segU, boardY, plane === 'xy' ? 31 : 47) * 0.11);
  };

  return {
    stoneDarkXY: makeAshlar('xy', PAL.stoneDark, PAL.stoneMid, 14, 7),
    stoneDarkZY: makeAshlar('zy', PAL.stoneDark, PAL.stoneMid, 14, 7),
    stoneWallXY: makeAshlar('xy', PAL.stoneLight, PAL.stoneMid, 14, 7),
    stoneWallZY: makeAshlar('zy', PAL.stoneLight, PAL.stoneMid, 14, 7),
    stoneTrim: (x, y, z) => shadeColorHex(PAL.stoneTrim, 0.95 + hash3(x >> 3, y >> 2, z >> 3) * 0.09),
    flumeBedXZ: makeAshlar('xz', PAL.flumeBed, PAL.stoneDark, 10, 10),
    pineSidingXY: makePineSiding('xy'),
    pineSidingZY: makePineSiding('zy'),
    oakDark: (x, y, z) => shadeColorHex(PAL.oakDark, 0.94 + hash3(x >> 2, y >> 2, z >> 2) * 0.11),
    oakBeam: (x, y, z) => shadeColorHex(PAL.oakBeam, 0.94 + hash3(x >> 2, y >> 2, z >> 2) * 0.11),
    oakHoneyXZ: (x, y, z) => {
      const px = Math.floor(x / 8);
      const pz = Math.floor(z / 16);
      return shadeColorHex(((px + pz) & 1) === 0 ? PAL.oakHoney : PAL.oakBeam, 0.95 + hash3(px, 0, pz) * 0.09);
    },
    pineFresh: (x, y, z) => shadeColorHex(PAL.pineFresh, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.09),
    endgrain: (x, y, z) => shadeColorHex(endgrainBrush(x & ~1, y & ~1, z & ~1), 0.98),
    barkLog: (x, y, z) => shadeColorHex(PAL.barkLog, 0.92 + hash3(x >> 2, y >> 1, z >> 2) * 0.14),
    louverShadow: PAL.louverShadow,
    // Pure vertical course parity eliminates checkerboard gables
    roofSlate: (x, y, z) => {
      const course = Math.floor(y / 3);
      const colIdx = Math.floor(x / 12) + Math.floor(z / 12);
      const base = (course & 1) === 0 ? PAL.roofSlateA : PAL.roofSlateB;
      if ((course + colIdx) % 7 === 0) return shadeColorHex(PAL.roofMoss, 0.95 + hash3(colIdx, course, 17) * 0.09);
      if ((course + colIdx) % 9 === 0) return shadeColorHex(slateBrush(colIdx * 2, course * 2, 0), 0.96);
      return shadeColorHex(base, 0.94 + hash3(colIdx, course, 29) * 0.10);
    },
    roofDark: (x, y, z) => shadeColorHex(PAL.roofSlateB, 0.94 + hash3(x >> 3, y >> 2, z >> 3) * 0.10),
    ridgeCap: (x, y, z) => shadeColorHex(PAL.ridgeCap, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.09),
    ironDark: (x, y, z) => shadeColorHex(PAL.ironDark, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.09),
    steelBlade: (x, y, z) => shadeColorHex(PAL.steelBlade, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.09),
    brassGear: (x, y, z) => shadeColorHex(PAL.brassGear, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.09),
    lanternWarm: PAL.lanternWarm,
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

function carveSawmillWindow(g, face, plane, centerU, yBot, halfW, height, P, glassSpecs, tint) {
  const yTop = yBot + height;
  const stampStone = semanticWallFrame(g, face, plane, MAT_ASHLAR);
  const stampTimber = semanticWallFrame(g, face, plane, MAT_TIMBER);
  const stampTile = semanticWallFrame(g, face, plane, MAT_TILE);

  // Outer dressed-stone sill (extending to d=-5 for 6-connected recessed glow) + corbels + jambs + hood
  stampStone(centerU - halfW - 2, yBot - 2, -5, centerU + halfW + 2, yBot - 1, 3, P.stoneTrim, MAT_ASHLAR);
  stampStone(centerU - halfW - 1, yBot - 4, 0, centerU - halfW + 1, yBot - 3, 2, P.stoneDarkXY, MAT_ASHLAR);
  stampStone(centerU + halfW - 1, yBot - 4, 0, centerU + halfW + 1, yBot - 3, 2, P.stoneDarkXY, MAT_ASHLAR);
  stampTimber(centerU - halfW - 2, yBot, -1, centerU - halfW - 1, yTop, 1, P.oakDark, MAT_TIMBER);
  stampTimber(centerU + halfW + 1, yBot, -1, centerU + halfW + 2, yTop, 1, P.oakDark, MAT_TIMBER);
  stampTimber(centerU - halfW - 2, yTop + 1, -1, centerU + halfW + 2, yTop + 2, 3, P.oakDark, MAT_TIMBER);
  stampTile(centerU - halfW - 2, yTop + 3, 0, centerU + halfW + 2, yTop + 4, 3, P.roofDark, MAT_TILE);

  // Carve recessed window opening strictly AFTER outer frame (d = -4..+2)
  clearWall(g, face, plane, centerU - halfW, yBot, -4, centerU + halfW, yTop, 2);

  // Recessed warm interior lantern glow backing at d = -5 (6-connected to yBot-1, strictly behind glass at d = -2.8)
  stampStone(centerU - halfW + 1, yBot, -5, centerU + halfW - 1, yTop - 1, -5, P.lanternWarm, MAT_LAMP);

  // Flush exterior cruciform oak mullion at d = 0 (strictly proud of glass)
  stampTimber(centerU, yBot, 0, centerU, yTop, 0, P.oakBeam, MAT_TIMBER);
  stampTimber(centerU - halfW, Math.floor((yBot + yTop) * 0.5), 0, centerU + halfW, Math.floor((yBot + yTop) * 0.5), 0, P.oakBeam, MAT_TIMBER);

  glassSpecs.push({
    face,
    plane,
    u: centerU + 0.5,
    v: yBot + height * 0.5,
    d: -2.8,
    size: [r4(halfW * 2 * VS), r4(height * VS)],
    tint,
  });
}

function buildDryingLouver(g, face, wallPos, centerU, yBot, halfW, height, P) {
  const stamp = semanticWallFrame(g, face, wallPos, MAT_TIMBER);
  const yTop = yBot + height;
  stamp(centerU - halfW - 2, yBot - 2, 0, centerU + halfW + 2, yBot, 3, P.oakDark, MAT_TIMBER);
  stamp(centerU - halfW - 2, yTop, 0, centerU + halfW + 2, yTop + 2, 3, P.oakDark, MAT_TIMBER);
  stamp(centerU - halfW - 2, yBot, 0, centerU - halfW, yTop, 2, P.oakDark, MAT_TIMBER);
  stamp(centerU + halfW, yBot, 0, centerU + halfW + 2, yTop, 2, P.oakDark, MAT_TIMBER);
  stamp(centerU - halfW + 1, yBot + 1, -1, centerU + halfW - 1, yTop - 1, 0, P.louverShadow, MAT_TIMBER);
  for (let y = yBot + 3; y <= yTop - 3; y += 4) {
    stamp(centerU - halfW + 1, y, 0, centerU + halfW - 1, y + 1, 2, P.pineFresh, MAT_TIMBER);
  }
  stamp(centerU, yBot + 1, 2, centerU, yTop - 1, 2, P.ironDark, MAT_FORGED);
}

function buildWallLantern(g, x, y, z, dx, dz, P) {
  g.box(x, y, z, x + dx * 3, y + 1, z + dz * 3, P.ironDark, MAT_FORGED);
  g.box(x + dx * 3 - 1, y - 4, z + dz * 3 - 1, x + dx * 3 + 1, y - 1, z + dz * 3 + 1, P.lanternWarm, MAT_LAMP);
  g.box(x + dx * 3 - 1, y - 5, z + dz * 3 - 1, x + dx * 3 + 1, y - 5, z + dz * 3 + 1, P.ironDark, MAT_FORGED);
}

function mountPierBanner(g, face, plane, centerU, rodY, banWCells, banHCells, tint, phase, P, clothSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = semanticWallFrame(g, face, plane, MAT_FORGED);
  const halfSpan = Math.ceil(banWCells * 0.5) + 1;
  const outerD = 5;
  const outerVox = plane + sign * outerD;

  // Crossbar strictly at y = rodY..rodY+1 (zero downward overhang into rodY-1)
  stamp(centerU - halfSpan, rodY, outerD - 1, centerU + halfSpan, rodY + 1, outerD, P.ironDark, MAT_FORGED);
  stamp(centerU - 1, rodY, 0, centerU + 1, rodY + 1, outerD - 1, P.ironDark, MAT_FORGED);

  const uCenter = centerU + 0.5;
  for (const t of [-0.4, 0, 0.4]) {
    const cu = Math.floor(uCenter + t * banWCells);
    if (side) {
      g.set(outerVox, rodY, cu, P.brassGear(outerVox, rodY, cu), MAT_BRASS);
    } else {
      g.set(cu, rodY, outerVox, P.brassGear(cu, rodY, outerVox), MAT_BRASS);
    }
  }

  const normalPos = sign > 0 ? outerVox + 1.05 : outerVox + 0.05;
  const posY = rodY - banHCells * 0.5;
  const rotY = face === 'front' ? 0 : face === 'rear' ? Math.PI : face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;

  clothSpecs.push({
    pos: side ? [normalPos, posY, uCenter] : [uCenter, posY, normalPos],
    rotation: [0, rotY, 0],
    size: [r4(banWCells * VS), r4(banHCells * VS)],
    tint,
    pin: 'top',
    kind: 'banner',
    amplitude: 0.06,
    phase,
  });
}

function mountCanopyValance(g, face, outerVox, centerU, rodY, valWCells, valHCells, tint, phase, P, clothSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const uCenter = centerU + 0.5;
  for (const t of [-0.4, 0, 0.4]) {
    const cu = Math.floor(uCenter + t * valWCells);
    if (side) {
      g.set(outerVox, rodY, cu, P.brassGear(outerVox, rodY, cu), MAT_BRASS);
    } else {
      g.set(cu, rodY, outerVox, P.brassGear(cu, rodY, outerVox), MAT_BRASS);
    }
  }
  const normalPos = sign > 0 ? outerVox + 1.05 : outerVox + 0.05;
  const posY = rodY - valHCells * 0.5;
  const rotY = face === 'front' ? 0 : face === 'rear' ? Math.PI : face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;
  clothSpecs.push({
    pos: side ? [normalPos, posY, uCenter] : [uCenter, posY, normalPos],
    rotation: [0, rotY, 0],
    size: [r4(valWCells * VS), r4(valHCells * VS)],
    tint,
    pin: 'top',
    kind: 'awning',
    amplitude: 0.04,
    phase,
  });
}

function buildSawmillVoxels(P) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const a = PLAN_A;
  const b = PLAN_B;
  const c = PLAN_C;
  const d = PLAN_D;
  const mid = PLAN_MID;
  const zMid = Z_MID;

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. SOLID GROUNDED ASHLAR PLINTH & FRONT LOG-INFEED DECK (minY = -1.0m)
  // =========================================================================
  g.box(a - 4, 0, c - 4, b + 4, 6, d + 4, P.stoneDarkXY, MAT_STONE);
  g.box(a - 2, 7, c - 2, b + 2, GRADE - 2, d + 2, P.stoneWallXY, MAT_ASHLAR);
  g.box(a - 3, GRADE - 1, c - 3, b + 3, GRADE, d + 3, P.stoneTrim, MAT_ASHLAR);

  // Front Loading Deck & Iron-Roller Log Infeed Skidway (z = d..d+22)
  const deckX0 = a + 6; // 52
  const deckX1 = b - 6; // 186
  const deckZ1 = d + 22; // 172
  g.box(deckX0, 0, d, deckX1, GRADE - 1, deckZ1, P.stoneDarkXY, MAT_STONE);
  g.box(deckX0 + 1, GRADE - 1, d, deckX1 - 1, GRADE, deckZ1 - 1, P.oakHoneyXZ, MAT_TIMBER);
  // Wide entry stone steps at front center
  for (let s = 0; s < 3; s += 1) {
    const sy = GRADE - 3 + s;
    const sz = deckZ1 + 5 - s * 2;
    g.box(mid - 20, 0, sz, mid + 24, sy, sz + 1, P.stoneTrim, MAT_ASHLAR);
  }
  // West-front Log Infeed Roller Skidway
  const skidX0 = deckX0 + 6; // 58
  const skidX1 = mid - 24; // 95
  g.box(skidX0, GRADE + 1, d + 4, skidX0 + 3, GRADE + 7, deckZ1 + 2, P.oakDark, MAT_TIMBER);
  g.box(skidX1 - 3, GRADE + 1, d + 4, skidX1, GRADE + 7, deckZ1 + 2, P.oakDark, MAT_TIMBER);
  for (let rz = d + 6; rz <= deckZ1; rz += 6) {
    g.box(skidX0 + 3, GRADE + 5, rz, skidX1 - 3, GRADE + 7, rz + 2, P.steelBlade, MAT_FORGED);
  }
  // Staged debarked pine log resting on iron rollers (bark body + bright endgrain ends)
  g.box(skidX0 + 8, GRADE + 8, d + 6, skidX0 + 18, GRADE + 15, deckZ1 + 1, P.barkLog, MAT_TIMBER);
  g.box(skidX0 + 10, GRADE + 9, deckZ1 + 1, skidX0 + 16, GRADE + 14, deckZ1 + 2, P.endgrain, MAT_TIMBER);

  // Interior 1F heavy planked timber floor
  g.box(a + 3, GRADE - 1, c + 3, b - 3, GRADE, d - 3, P.oakHoneyXZ, MAT_TIMBER);

  // =========================================================================
  // 2. WEST FLANK: STRICTLY DRY STONE MILLRACE FLUME, AQUEDUCT & BEARING PIER
  //    (ZERO BAKED WATER VOXELS - WATERWHEEL IS SEPARABLE KINETIC SUBMESH!)
  // =========================================================================
  g.box(FLUME_X0, 0, FLUME_Z0, FLUME_X1, GRADE, FLUME_Z1, P.stoneDarkZY, MAT_STONE);
  g.clearBox(16, FLUME_FLOOR_Y, FLUME_Z0 + 2, 39, GRADE + 1, FLUME_Z1 - 2);
  g.box(16, FLUME_FLOOR_Y - 1, FLUME_Z0 + 2, 39, FLUME_FLOOR_Y, FLUME_Z1 - 2, P.flumeBedXZ, MAT_STONE);
  g.box(FLUME_X0, GRADE + 1, FLUME_Z0, 15, FLUME_RIM_Y, FLUME_Z1, P.stoneTrim, MAT_ASHLAR);
  g.box(40, GRADE + 1, FLUME_Z0, FLUME_X1, FLUME_RIM_Y, FLUME_Z1, P.stoneTrim, MAT_ASHLAR);

  // Elevated dry stone overshot headrace aqueduct (north-west, z = 28..72)
  for (const pz of [30, 56]) {
    g.box(12, GRADE, pz, 18, GRADE + 48, pz + 7, P.stoneWallZY, MAT_ASHLAR);
    g.box(34, GRADE, pz, 40, GRADE + 48, pz + 7, P.stoneWallZY, MAT_ASHLAR);
  }
  g.box(11, GRADE + 46, 28, 41, AQUEDUCT_RIM_Y, 72, P.stoneWallXY, MAT_ASHLAR);
  g.clearBox(16, AQUEDUCT_FLOOR_Y + 1, 30, 36, AQUEDUCT_RIM_Y + 2, 73);
  g.box(16, AQUEDUCT_FLOOR_Y, 30, 36, AQUEDUCT_FLOOR_Y + 1, 72, P.flumeBedXZ, MAT_STONE);
  // Forged-iron sluice gate frame at aqueduct mouth
  g.box(15, AQUEDUCT_FLOOR_Y + 1, 68, 17, AQUEDUCT_FLOOR_Y + 13, 70, P.ironDark, MAT_FORGED);
  g.box(35, AQUEDUCT_FLOOR_Y + 1, 68, 37, AQUEDUCT_FLOOR_Y + 13, 70, P.ironDark, MAT_FORGED);
  g.box(15, AQUEDUCT_FLOOR_Y + 11, 68, 37, AQUEDUCT_FLOOR_Y + 13, 70, P.oakDark, MAT_TIMBER);

  // Outer bearing pier, horizontal forged-steel drive axle & crank-arm linkage into saw frame
  g.box(11, GRADE, WHEEL_Z - 5, 16, WHEEL_Y + 5, WHEEL_Z + 5, P.stoneWallZY, MAT_ASHLAR);
  g.box(13, WHEEL_Y - 4, WHEEL_Z - 4, 17, WHEEL_Y + 4, WHEEL_Z + 4, P.ironDark, MAT_FORGED);
  g.box(14, WHEEL_Y - 2, WHEEL_Z - 2, a + 14, WHEEL_Y + 2, WHEEL_Z + 2, P.steelBlade, MAT_FORGED);
  g.box(36, WHEEL_Y - 1, WHEEL_Z + 2, 41, WHEEL_Y + 12, WHEEL_Z + 5, P.brassGear, MAT_BRASS);
  g.box(38, WHEEL_Y + 10, WHEEL_Z + 2, a + 10, WHEEL_Y + 13, WHEEL_Z + 5, P.ironDark, MAT_FORGED);

  // =========================================================================
  // 3. MAIN T2 SAWMILL SHELL (ASHLAR 1F + JETTIED LOUVERED 2F DRYING LOFT)
  // =========================================================================
  const wallT = 4;
  // 1F Heavy Ashlar Stone Walls (y = GRADE..FLOOR2_Y)
  g.box(a, GRADE, d - wallT + 1, b, FLOOR2_Y, d, P.stoneWallXY, MAT_ASHLAR);
  g.box(a, GRADE, c, b, FLOOR2_Y, c + wallT - 1, P.stoneWallXY, MAT_ASHLAR);
  g.box(a, GRADE, c, a + wallT - 1, FLOOR2_Y, d, P.stoneWallZY, MAT_ASHLAR);
  g.box(b - wallT + 1, GRADE, c, b, FLOOR2_Y, d, P.stoneWallZY, MAT_ASHLAR);

  // Heavy Oak Jetty Belt Beam & Corbels at 2F Line
  g.box(a - 2, FLOOR2_Y - 1, c - 2, b + 2, FLOOR2_Y + 2, d + 2, P.oakDark, MAT_TIMBER);
  g.clearBox(a + 3, FLOOR2_Y - 1, c + 3, b - 3, FLOOR2_Y + 2, d - 3);
  for (let x = a + 10; x <= b - 10; x += 16) {
    g.box(x - 1, FLOOR2_Y - 5, d + 1, x + 1, FLOOR2_Y - 1, d + 3, P.oakBeam, MAT_TIMBER);
    g.box(x - 1, FLOOR2_Y - 5, c - 3, x + 1, FLOOR2_Y - 1, c - 1, P.oakBeam, MAT_TIMBER);
  }
  for (let z = c + 12; z <= d - 12; z += 16) {
    g.box(a - 3, FLOOR2_Y - 5, z - 1, a - 1, FLOOR2_Y - 1, z + 1, P.oakBeam, MAT_TIMBER);
    g.box(b + 1, FLOOR2_Y - 5, z - 1, b + 3, FLOOR2_Y - 1, z + 1, P.oakBeam, MAT_TIMBER);
  }

  // 2F Timber-Sided Board-Drying Loft Walls (y = FLOOR2_Y + 1..PLATE)
  g.box(a, FLOOR2_Y + 1, d - wallT + 1, b, PLATE, d, P.pineSidingXY, MAT_TIMBER);
  g.box(a, FLOOR2_Y + 1, c, b, PLATE, c + wallT - 1, P.pineSidingXY, MAT_TIMBER);
  g.box(a, FLOOR2_Y + 1, c, a + wallT - 1, PLATE, d, P.pineSidingZY, MAT_TIMBER);
  g.box(b - wallT + 1, FLOOR2_Y + 1, c, b, PLATE, d, P.pineSidingZY, MAT_TIMBER);

  // Upper Wall-Plate Beam
  g.box(a - 2, PLATE - 2, c - 2, b + 2, PLATE + 1, d + 2, P.oakDark, MAT_TIMBER);
  g.clearBox(a + 3, PLATE - 2, c + 3, b - 3, PLATE + 1, d - 3);

  // =========================================================================
  // 4. FOUR-FACADE ARCHITECTURAL RELIEF STEPPED BUTTRESSES & HALF-TIMBERING
  // =========================================================================
  const fFront = semanticWallFrame(g, 'front', d, MAT_ASHLAR);
  const fRear = semanticWallFrame(g, 'rear', c, MAT_ASHLAR);
  const fLeft = semanticWallFrame(g, 'left', a, MAT_ASHLAR);
  const fRight = semanticWallFrame(g, 'right', b, MAT_ASHLAR);

  for (const bx of [a + 2, 93, 145, b - 2]) {
    steppedPier(fFront, { center: bx, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: P.stoneWallXY, trim: P.stoneTrim });
    steppedPier(fRear, { center: bx, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: P.stoneWallXY, trim: P.stoneTrim });
    fFront(bx - 2, FLOOR2_Y + 2, 0, bx + 2, PLATE, 2, P.oakDark, MAT_TIMBER);
    fRear(bx - 2, FLOOR2_Y + 2, 0, bx + 2, PLATE, 2, P.oakDark, MAT_TIMBER);
  }
  for (const bz of [c + 2, c + 40, d - 40, d - 2]) {
    steppedPier(fLeft, { center: bz, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: P.stoneWallZY, trim: P.stoneTrim });
    steppedPier(fRight, { center: bz, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: P.stoneWallZY, trim: P.stoneTrim });
    fLeft(bz - 2, FLOOR2_Y + 2, 0, bz + 2, PLATE, 2, P.oakDark, MAT_TIMBER);
    fRight(bz - 2, FLOOR2_Y + 2, 0, bz + 2, PLATE, 2, P.oakDark, MAT_TIMBER);
  }
  const yRail2F = FLOOR2_Y + 22;
  fFront(a, yRail2F, 1, b, yRail2F + 2, 2, P.oakDark, MAT_TIMBER);
  fRear(a, yRail2F, 1, b, yRail2F + 2, 2, P.oakDark, MAT_TIMBER);
  fLeft(c, yRail2F, 1, d, yRail2F + 2, 2, P.oakDark, MAT_TIMBER);
  fRight(c, yRail2F, 1, d, yRail2F + 2, 2, P.oakDark, MAT_TIMBER);

  // =========================================================================
  // 5. FRONT ARCHED SAWMILL PORTAL & OVERHANGING TIMBER LOADING CANOPY
  // =========================================================================
  const doorSpring = GRADE + DOOR_H - 12; // 48
  g.clearBox(mid - DOOR_HALF, GRADE + 1, d - 6, mid + DOOR_HALF, doorSpring, d + 4);
  for (let dx = -DOOR_HALF; dx <= DOOR_HALF; dx += 1) {
    const hArc = Math.floor(Math.sqrt(Math.max(0, DOOR_HALF * DOOR_HALF - dx * dx)) * 0.65);
    g.clearBox(mid + dx, doorSpring, d - 6, mid + dx, doorSpring + hArc, d + 4);
  }
  g.box(mid - DOOR_HALF - 3, GRADE + 1, d - 1, mid - DOOR_HALF - 1, doorSpring + 2, d + 3, P.stoneTrim, MAT_ASHLAR);
  g.box(mid + DOOR_HALF + 1, GRADE + 1, d - 1, mid + DOOR_HALF + 3, doorSpring + 2, d + 3, P.stoneTrim, MAT_ASHLAR);
  archRing(fFront, {
    center: mid,
    spring: doorSpring,
    radius: DOOR_HALF,
    thickness: 3,
    depth: 3,
    stone: P.stoneTrim,
    joint: P.stoneDarkXY,
    key: P.brassGear,
  });
  // East door leaf parked open inside East jamb (West leaf is separable kinetic submesh GATE_DOOR_NODE!)
  g.box(mid + DOOR_HALF - 2, GRADE + 1, d - 14, mid + DOOR_HALF, doorSpring - 2, d - 3, P.oakDark, MAT_TIMBER);

  // Overhanging Timber Loading Canopy spanning front log-infeed deck (z = d+1..deckZ1)
  const canY = FLOOR2_Y - 4; // 65
  for (const px of [deckX0 + 4, mid - 24, mid + 24, deckX1 - 4]) {
    g.box(px - 2, GRADE + 1, deckZ1 - 4, px + 2, GRADE + 6, deckZ1, P.stoneWallXY, MAT_ASHLAR);
    g.box(px - 1, GRADE + 7, deckZ1 - 3, px + 1, canY - 2, deckZ1 - 1, P.oakDark, MAT_TIMBER);
    g.box(px - 5, canY - 8, deckZ1 - 3, px + 5, canY - 5, deckZ1 - 1, P.oakBeam, MAT_TIMBER);
  }
  g.box(deckX0 + 2, canY - 3, deckZ1 - 4, deckX1 - 2, canY, deckZ1, P.oakDark, MAT_TIMBER);
  for (let dz = 0; dz <= 22; dz += 1) {
    const ry = canY + 8 - Math.floor(dz * 0.36);
    g.box(deckX0, ry - 1, d + 1 + dz, deckX1, ry + 1, d + 1 + dz, P.roofSlate, MAT_TILE);
  }
  buildWallLantern(g, mid - 22, GRADE + 38, d + 1, 0, 1, P);
  buildWallLantern(g, mid + 22, GRADE + 38, d + 1, 0, 1, P);

  // =========================================================================
  // 6. STEEP SLATE GABLE ROOF, RIDGE VENTILATOR & GROUNDED HOIST DORMER
  // =========================================================================
  const halfDepth = Math.floor((d - c) / 2); // 63
  for (let dy = 0; dy <= ROOF_RISE; dy += 1) {
    const zOff = Math.round(((ROOF_RISE - dy) / ROOF_RISE) * (halfDepth + 7));
    const y = PLATE + dy;
    const zSouth = zMid + zOff;
    const zNorth = zMid - zOff;
    // Left & right sloped 4-vox slate roof shells (pure vertical course parity)
    g.box(a - 7, y, Math.max(zMid, zSouth - 4), b + 7, y, zSouth, P.roofSlate, MAT_TILE);
    g.box(a - 7, y, zNorth, b + 7, y, Math.min(zMid, zNorth + 4), P.roofSlate, MAT_TILE);
    // West & East triangular pine gable walls cleanly up under roof slope
    if (zOff >= 6 && dy < ROOF_RISE - 1) {
      const z0Wall = Math.max(c, zNorth + 4);
      const z1Wall = Math.min(d, zSouth - 4);
      if (z1Wall > z0Wall) {
        g.box(a, y, z0Wall, a + 3, y, z1Wall, P.pineSidingZY, MAT_TIMBER);
        g.box(b - 3, y, z0Wall, b, y, z1Wall, P.pineSidingZY, MAT_TIMBER);
      }
    }
    // Dark oak bargeboards along West & East roof verges
    g.box(a - 7, y, Math.max(zMid, zSouth - 2), a - 6, y, zSouth, P.oakDark, MAT_TIMBER);
    g.box(a - 7, y, zNorth, a - 6, y, Math.min(zMid, zNorth + 2), P.oakDark, MAT_TIMBER);
    g.box(b + 6, y, Math.max(zMid, zSouth - 2), b + 7, y, zSouth, P.oakDark, MAT_TIMBER);
    g.box(b + 6, y, zNorth, b + 7, y, Math.min(zMid, zNorth + 2), P.oakDark, MAT_TIMBER);
  }
  // Terracotta ridge beam
  g.box(a - 8, RIDGE_Y + 1, zMid - 2, b + 8, RIDGE_Y + 4, zMid + 2, P.ridgeCap, MAT_TILE);
  // Exposed timber eave rafters along front & rear eaves
  for (let rx = a - 2; rx <= b + 2; rx += 8) {
    g.box(rx - 1, PLATE - 3, d + 1, rx + 1, PLATE - 1, d + 6, P.oakBeam, MAT_TIMBER);
    g.box(rx - 1, PLATE - 3, c - 6, rx + 1, PLATE - 1, c - 1, P.oakBeam, MAT_TIMBER);
  }

  // Raised Roof-Ridge Drying Ventilator Cupola (x = mid - 24..mid + 24, y = 152..172)
  const ventY0 = RIDGE_Y - 4; // 152
  const ventY1 = ventY0 + 14; // 166
  g.box(mid - 24, ventY0, zMid - 10, mid + 24, ventY1, zMid + 10, P.oakDark, MAT_TIMBER);
  for (let vx = mid - 20; vx <= mid + 20; vx += 6) {
    g.box(vx, ventY0 + 4, zMid - 11, vx + 3, ventY1 - 3, zMid + 11, P.pineFresh, MAT_TIMBER);
  }
  for (let py = 0; py <= 8; py += 1) {
    const hs = Math.max(2, Math.round(((8 - py) / 8) * 13));
    g.box(mid - 26, ventY1 + py, zMid - hs, mid + 26, ventY1 + py, zMid + hs, P.roofDark, MAT_TILE);
  }

  // Front Cantilevered Timber Hoist Dormer (grounded gable pediment!) & Crane Jib
  g.box(mid - 14, PLATE + 2, d - 12, mid + 14, PLATE + 22, d + 6, P.pineSidingXY, MAT_TIMBER);
  for (let py = 0; py <= 11; py += 1) {
    const pw = Math.max(1, 14 - Math.round((py * 14) / 11));
    g.box(mid - pw, PLATE + 22 + py, d - 12, mid + pw, PLATE + 22 + py, d + 6, P.pineSidingXY, MAT_TIMBER);
  }
  for (let py = 0; py <= 12; py += 1) {
    const hs = Math.max(1, Math.round(((12 - py) / 12) * 16));
    g.box(mid - hs, PLATE + 22 + py, d - 14, mid + hs, PLATE + 23 + py, d + 8, P.roofDark, MAT_TILE);
  }
  // Projecting heavy oak hoist jib beam (HOIST_PULLEY_NODE hangs directly beneath at z = d + 17!)
  g.box(mid - 2, PLATE + 24, d - 4, mid + 2, PLATE + 27, d + 20, P.oakDark, MAT_TIMBER);
  g.box(mid - 2, PLATE + 23, d + 15, mid + 2, PLATE + 27, d + 19, P.ironDark, MAT_FORGED);

  // =========================================================================
  // 7. FOUR-FACADE RECESSED WINDOWS, 2F DRYING LOUVERS & FORESTRY BANNERS
  // =========================================================================
  // Front flanking bays: 1F windows + 2F drying louvers + central 2F window
  for (const fx of [a + 24, b - 24]) {
    carveSawmillWindow(g, 'front', d, fx, GRADE + 16, 6, 24, P, glassSpecs, 0xd8ecf5);
    buildDryingLouver(g, 'front', d, fx, FLOOR2_Y + 12, 7, 24, P);
  }
  carveSawmillWindow(g, 'front', d, mid, FLOOR2_Y + 12, 7, 24, P, glassSpecs, 0xf2dfaa);

  // Rear facade: 1F windows (wHalf=5 -> >= 14 vox clear from piers at 93 & 145!) + 2F louvers & window
  for (const rx of [a + 24, mid, b - 24]) {
    carveSawmillWindow(g, 'rear', c, rx, GRADE + 16, 5, 24, P, glassSpecs, 0xd8ecf5);
  }
  buildDryingLouver(g, 'rear', c, a + 24, FLOOR2_Y + 12, 7, 24, P);
  carveSawmillWindow(g, 'rear', c, mid, FLOOR2_Y + 12, 7, 24, P, glassSpecs, 0xf2dfaa);
  buildDryingLouver(g, 'rear', c, b - 24, FLOOR2_Y + 12, 7, 24, P);
  buildWallLantern(g, mid - 22, GRADE + 38, c - 1, 0, -1, P);
  buildWallLantern(g, mid + 22, GRADE + 38, c - 1, 0, -1, P);

  // East facade: 1F windows (staircase inset 12 vox inside East wall -> 0 occlusion!) + 2F louvers & gable window
  for (const ez of [c + 22, zMid, d - 22]) {
    carveSawmillWindow(g, 'right', b, ez, GRADE + 16, 6, 24, P, glassSpecs, 0xd8ecf5);
    if (ez === zMid) {
      carveSawmillWindow(g, 'right', b, ez, FLOOR2_Y + 12, 6, 24, P, glassSpecs, 0xf2dfaa);
    } else {
      buildDryingLouver(g, 'right', b, ez, FLOOR2_Y + 12, 7, 24, P);
    }
  }
  carveSawmillWindow(g, 'right', b, zMid, PLATE + 8, 7, 20, P, glassSpecs, 0xf4e3b0);
  buildWallLantern(g, b + 1, GRADE + 38, zMid - 18, 1, 0, P);
  buildWallLantern(g, b + 1, GRADE + 38, zMid + 18, 1, 0, P);

  // West facade (above waterwheel): 1F South window + 2F drying louvers & gable loft window
  carveSawmillWindow(g, 'left', a, d - 20, GRADE + 16, 5, 24, P, glassSpecs, 0xd8ecf5);
  buildDryingLouver(g, 'left', a, c + 22, FLOOR2_Y + 12, 7, 24, P);
  carveSawmillWindow(g, 'left', a, zMid, FLOOR2_Y + 12, 6, 24, P, glassSpecs, 0xf2dfaa);
  buildDryingLouver(g, 'left', a, d - 22, FLOOR2_Y + 12, 7, 24, P);
  carveSawmillWindow(g, 'left', a, zMid, PLATE + 8, 7, 20, P, glassSpecs, 0xf4e3b0);

  // Cloth parts: 2 front loading canopy valances (`kind: 'awning'`, 20 vox wide) + 4 solid-pier banners (`d = +5`)
  mountCanopyValance(g, 'front', deckZ1, mid - 42, canY - 3, 20, 5, PAL.valanceCanvas, 0.25, P, clothSpecs);
  mountCanopyValance(g, 'front', deckZ1, mid + 42, canY - 3, 20, 5, PAL.valanceCanvas, 0.95, P, clothSpecs);
  // Front 2F piers at x = 93 & x = 145 (above canopy roof at y=73, >= 15 vox clear from central 2F window!)
  mountPierBanner(g, 'front', d, 93, FLOOR2_Y + 34, 7, 18, PAL.bannerGreen, 1.55, P, clothSpecs);
  mountPierBanner(g, 'front', d, 145, FLOOR2_Y + 34, 7, 18, PAL.bannerGold, 2.15, P, clothSpecs);
  // Rear 1F stepped piers at x = 93 & x = 145 (>= 14 vox clear from rear 1F windows!)
  mountPierBanner(g, 'rear', c, 93, FLOOR2_Y - 8, 7, 18, PAL.bannerGold, 2.75, P, clothSpecs);
  mountPierBanner(g, 'rear', c, 145, FLOOR2_Y - 8, 7, 18, PAL.bannerGreen, 3.35, P, clothSpecs);

  // =========================================================================
  // 8. WALKABLE TWO-STORY INTERIOR: RECIPROCATING FRAME SAW & 18-TREAD STAIR
  // =========================================================================
  g.box(a + 3, FLOOR2_Y - 2, c + 3, b - 3, FLOOR2_Y, d - 3, P.oakHoneyXZ, MAT_TIMBER);
  for (let x = a + 16; x <= b - 16; x += 20) {
    g.box(x - 1, FLOOR2_Y - 5, c + 4, x + 1, FLOOR2_Y - 3, d - 4, P.oakDark, MAT_TIMBER);
  }

  // Interior West-Wall Reciprocating Iron Frame-Saw Rig (x = a+8..a+26, z = 78..108)
  const sawX = a + 16; // 62
  g.box(sawX - 7, GRADE + 1, WHEEL_Z - 10, sawX - 4, GRADE + 42, WHEEL_Z - 7, P.oakDark, MAT_TIMBER);
  g.box(sawX + 4, GRADE + 1, WHEEL_Z - 10, sawX + 7, GRADE + 42, WHEEL_Z - 7, P.oakDark, MAT_TIMBER);
  g.box(sawX - 8, GRADE + 40, WHEEL_Z - 11, sawX + 8, GRADE + 43, WHEEL_Z - 6, P.oakDark, MAT_TIMBER);
  g.box(sawX - 1, GRADE + 14, WHEEL_Z - 9, sawX + 1, GRADE + 38, WHEEL_Z - 8, P.steelBlade, MAT_FORGED);
  g.box(a + 6, WHEEL_Y - 7, WHEEL_Z - 7, a + 9, WHEEL_Y + 7, WHEEL_Z + 7, P.brassGear, MAT_BRASS);
  g.box(sawX - 6, GRADE + 1, WHEEL_Z - 26, sawX + 6, GRADE + 11, WHEEL_Z + 12, P.oakBeam, MAT_TIMBER);
  g.box(sawX - 4, GRADE + 12, WHEEL_Z - 22, sawX + 4, GRADE + 16, WHEEL_Z + 8, P.pineFresh, MAT_TIMBER);

  // 1F East Timber Tally Counter (inset 20 vox from East wall)
  g.box(b - 42, GRADE + 1, zMid - 8, b - 28, GRADE + 12, zMid + 8, P.oakBeam, MAT_TIMBER);
  g.box(b - 43, GRADE + 13, zMid - 9, b - 27, GRADE + 14, zMid + 9, P.oakDark, MAT_TIMBER);
  g.box(b - 36, GRADE + 15, zMid - 1, b - 34, GRADE + 18, zMid + 1, P.lanternWarm, MAT_LAMP);

  // Solid 18-tread walkable oak staircase inset 12 vox from East wall (x = b-26..b-13 -> 0 East window occlusion!)
  const stairX0 = b - 12 - STAIR_WIDTH; // 166
  const stairX1 = stairX0 + STAIR_WIDTH - 1; // 179
  const stairStartZ = d - 14; // 136
  const stairEndZ = stairStartZ - TREADS * STAIR_RUN; // 64
  g.clearBox(stairX0 - 1, FLOOR2_Y - 5, stairEndZ - 2, stairX1 + 1, FLOOR2_Y + 2, stairStartZ + 2);
  for (let i = 0; i < TREADS; i += 1) {
    const ty = GRADE + 2 + i * STAIR_RISE;
    const tz = stairStartZ - i * STAIR_RUN;
    g.box(stairX0, GRADE + 1, tz - STAIR_RUN + 1, stairX1, ty - 1, tz, P.oakBeam, MAT_TIMBER);
    g.box(stairX0, ty, tz - STAIR_RUN + 1, stairX1, ty, tz, P.pineFresh, MAT_TIMBER);
  }
  g.box(stairX0 - 2, FLOOR2_Y + 1, stairEndZ, stairX0 - 1, FLOOR2_Y + 13, stairStartZ, P.oakDark, MAT_TIMBER);
  g.clearBox(stairX0 - 2, FLOOR2_Y + 3, stairEndZ + 4, stairX0 - 1, FLOOR2_Y + 11, stairStartZ - 4);
  for (let bz = stairEndZ + 8; bz <= stairStartZ - 8; bz += 10) {
    g.box(stairX0 - 2, FLOOR2_Y + 1, bz, stairX0 - 1, FLOOR2_Y + 12, bz + 1, P.oakBeam, MAT_TIMBER);
  }

  // 2F Carpenter Tool Chest base (lid is separable kinetic submesh TOOL_CHEST_NODE!) & Drying Racks
  g.box(a + 14, FLOOR2_Y + 1, c + 18, a + 28, FLOOR2_Y + 9, c + 30, P.oakBeam, MAT_TIMBER);
  g.box(a + 14, FLOOR2_Y + 4, c + 18, a + 28, FLOOR2_Y + 5, c + 30, P.ironDark, MAT_FORGED);
  g.box(a + 20, FLOOR2_Y + 7, c + 30, a + 22, FLOOR2_Y + 9, c + 30, P.brassGear, MAT_BRASS);
  // 2F stacked sawn pine lumber racks (inset >= 12 vox from walls)
  g.box(mid - 20, FLOOR2_Y + 1, c + 24, mid + 20, FLOOR2_Y + 12, c + 40, P.pineFresh, MAT_TIMBER);
  g.box(mid, FLOOR2_Y + 20, zMid, mid, PLATE + 2, zMid, P.ironDark, MAT_FORGED);
  g.box(mid - 2, FLOOR2_Y + 16, zMid - 1, mid + 2, FLOOR2_Y + 20, zMid + 1, P.lanternWarm, MAT_LAMP);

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
// 4 Separable Compact Canonical Kinetic Submeshes
// =========================================================================

function buildGateDoorGrid(P) {
  // Parked open inside West jamb: x = PLAN_MID-DOOR_HALF..PLAN_MID-DOOR_HALF+2 (3), y = GRADE+1..GRADE+34 (34), z = PLAN_D-16..PLAN_D-3 (14)
  const sg = new VoxelCraftGrid(3, 34, 14, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 2, 33, 13, P.oakBeam, MAT_TIMBER);
  sg.box(0, 0, 0, 2, 33, 2, P.oakDark, MAT_TIMBER);
  sg.box(0, 0, 11, 2, 33, 13, P.oakDark, MAT_TIMBER);
  for (const hy of [7, 23]) {
    sg.box(0, hy, 1, 2, hy + 1, 12, P.ironDark, MAT_FORGED);
  }
  sg.box(0, 15, 3, 2, 18, 5, P.brassGear, MAT_BRASS);
  return sg;
}

function buildOvershotWaterwheelGrid(P) {
  // Giant spoked oak overshot waterwheel: x = 0..17 (18), y = 0..50 (51), z = 0..50 (51)
  const sg = new VoxelCraftGrid(18, 51, 51, { voxelSizeMeters: VS });
  const cy = 25;
  const cz = 25;
  const rOut = 25;
  const rIn = 20;
  // Dual iron-shod oak rims
  for (let dy = -rOut; dy <= rOut; dy += 1) {
    for (let dz = -rOut; dz <= rOut; dz += 1) {
      const r2 = dy * dy + dz * dz;
      if (r2 >= rIn * rIn && r2 <= rOut * rOut) {
        const isIronBand = r2 >= 23 * 23;
        const col = isIronBand ? P.ironDark : P.oakDark;
        const mat = isIronBand ? MAT_FORGED : MAT_TIMBER;
        sg.box(0, cy + dy, cz + dz, 2, cy + dy, cz + dz, col, mat);
        sg.box(15, cy + dy, cz + dz, 17, cy + dy, cz + dz, col, mat);
      }
    }
  }
  // 12 overshot pine water-buckets & radial oak spokes
  const bucketCount = 12;
  for (let k = 0; k < bucketCount; k += 1) {
    const ang = (k / bucketCount) * Math.PI * 2;
    const py = cy + Math.round(Math.sin(ang) * 22);
    const pz = cz + Math.round(Math.cos(ang) * 22);
    sg.box(2, py - 1, pz - 1, 15, py + 1, pz + 1, P.pineFresh, MAT_TIMBER);
    for (let t = 3; t <= 20; t += 1) {
      const sy = cy + Math.round(Math.sin(ang) * t);
      const sz = cz + Math.round(Math.cos(ang) * t);
      sg.box(1, sy - 1, sz - 1, 2, sy + 1, sz + 1, P.oakBeam, MAT_TIMBER);
      sg.box(15, sy - 1, sz - 1, 16, sy + 1, sz + 1, P.oakBeam, MAT_TIMBER);
    }
  }
  // Central iron-and-brass hub collar
  sg.box(0, cy - 4, cz - 4, 17, cy + 4, cz + 4, P.ironDark, MAT_FORGED);
  sg.box(3, cy - 3, cz - 3, 14, cy + 3, cz + 3, P.brassGear, MAT_BRASS);
  return sg;
}

function buildHoistPulleyGrid(P) {
  // Suspended beneath front hoist jib: x = PLAN_MID-3..PLAN_MID+3 (7), y = PLATE+12..PLATE+23 (12), z = PLAN_D+15..PLAN_D+19 (5)
  const sg = new VoxelCraftGrid(7, 12, 5, { voxelSizeMeters: VS });
  sg.box(3, 6, 2, 3, 11, 2, P.ironDark, MAT_FORGED);
  sg.box(1, 2, 1, 5, 7, 3, P.brassGear, MAT_BRASS);
  sg.box(2, 0, 2, 4, 2, 2, P.ironDark, MAT_FORGED);
  return sg;
}

function buildToolChestLidGrid(P) {
  // Hinged lid atop 2F carpenter chest: x = PLAN_A+14..PLAN_A+28 (15), y = FLOOR2_Y+10..FLOOR2_Y+12 (3), z = PLAN_C+18..PLAN_C+30 (13)
  const sg = new VoxelCraftGrid(15, 3, 13, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 14, 2, 12, P.oakDark, MAT_TIMBER);
  sg.box(1, 2, 1, 13, 2, 11, P.oakBeam, MAT_TIMBER);
  sg.box(2, 0, 0, 3, 2, 12, P.ironDark, MAT_FORGED);
  sg.box(11, 0, 0, 12, 2, 12, P.ironDark, MAT_FORGED);
  sg.box(6, 0, 12, 8, 1, 12, P.brassGear, MAT_BRASS);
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

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.875,10.75,10.0],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.8,0,0],"yaw":0,"sizeM":[0.9,3.4,5.5],"options":["stair_plan_primary_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.875,"points":[[0,0,2.2],[0,3.3125,-2.2]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"waterwheel_reciprocating_sawmill_hall_1f","floorId":0,"floorY":0,"ceiling":3.3125,"kind":"sawmill","x":0,"z":0,"hx":4,"hz":3.4},{"roomId":"louvered_board_drying_loft_2f","floorId":1,"floorY":3.3125,"ceiling":2.8125,"kind":"gallery","x":0,"z":0,"hx":4,"hz":3.4}],"connectors":[{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"waterwheel_reciprocating_sawmill_hall_1f","to":"louvered_board_drying_loft_2f"}],"targets":[{"id":"target_lumber_mill","kind":"lumber","at":[0,0,0]},{"id":"target_drying_loft","kind":"room","at":[0,3.3125,0]}],"parts":[{"id":"finish_trim","roomId":"waterwheel_reciprocating_sawmill_hall_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"waterwheel_reciprocating_sawmill_hall_1f","floorId":0,"floorY":0,"ceiling":3.3125,"kind":"sawmill","x":-1.8,"z":0,"hx":2.2,"hz":3.4},{"roomId":"waterwheel_reciprocating_sawmill_hall_1f_alcove","floorId":0,"floorY":0,"ceiling":3.3125,"kind":"alcove","x":2.3,"z":0,"hx":1.7,"hz":3.4},{"roomId":"louvered_board_drying_loft_2f","floorId":1,"floorY":3.3125,"ceiling":2.8125,"kind":"gallery","x":0,"z":0,"hx":4,"hz":3.4}],"connectors":[{"id":"door_alt_waterwheel_reciprocating_sawmill_hall_1f_alcove","kind":"doorway","from":"waterwheel_reciprocating_sawmill_hall_1f","to":"waterwheel_reciprocating_sawmill_hall_1f_alcove","points":[[-0.5,0,0],[1.2,0,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"waterwheel_reciprocating_sawmill_hall_1f","to":"louvered_board_drying_loft_2f"}],"targets":[{"id":"target_lumber_mill","kind":"lumber","at":[-1.8,0,0]},{"id":"waterwheel_reciprocating_sawmill_hall_1f_alcove_target","kind":"room","at":[2.3,0,0]},{"id":"target_drying_loft","kind":"room","at":[0,3.3125,0]}],"parts":[{"id":"finish_trim","roomId":"waterwheel_reciprocating_sawmill_hall_1f"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const P = makeSawmillPainters();
  const { g, glassSpecs, clothSpecs } = buildSawmillVoxels(P);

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

  const gateBuilt = buildKineticSubmesh(
    GATE_DOOR_NODE,
    buildGateDoorGrid(P),
    [PLAN_MID - DOOR_HALF, GRADE + 1, PLAN_D - 16],
    [PLAN_MID - DOOR_HALF + 1.5, GRADE + 1, PLAN_D - 3.5],
    occ,
    lodLevel,
    ctx,
  );
  const wheelBuilt = buildKineticSubmesh(
    WATERWHEEL_NODE,
    buildOvershotWaterwheelGrid(P),
    [WHEEL_X0, WHEEL_Y - WHEEL_R, WHEEL_Z - WHEEL_R],
    [(WHEEL_X0 + WHEEL_X1 + 1) * 0.5, WHEEL_Y + 0.5, WHEEL_Z + 0.5],
    occ,
    lodLevel,
    ctx,
  );
  const hoistBuilt = buildKineticSubmesh(
    HOIST_PULLEY_NODE,
    buildHoistPulleyGrid(P),
    [PLAN_MID - 3, PLATE + 12, PLAN_D + 15],
    [PLAN_MID + 0.5, PLATE + 23.5, PLAN_D + 17.5],
    occ,
    lodLevel,
    ctx,
  );
  const chestBuilt = buildKineticSubmesh(
    TOOL_CHEST_NODE,
    buildToolChestLidGrid(P),
    [PLAN_A + 14, FLOOR2_Y + 10, PLAN_C + 18],
    [PLAN_A + 21.5, FLOOR2_Y + 10, PLAN_C + 18.5],
    occ,
    lodLevel,
    ctx,
  );

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: gateBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[1], pivot: wheelBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[2], pivot: hoistBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[3], pivot: chestBuilt.pivotWorld }),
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
    h.object3D.children.push(gateBuilt.node, wheelBuilt.node, hoistBuilt.node, chestBuilt.node);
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
  h.paletteAccentHex = shadeColorHex(PAL.roofSlateA, 1.0);
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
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
