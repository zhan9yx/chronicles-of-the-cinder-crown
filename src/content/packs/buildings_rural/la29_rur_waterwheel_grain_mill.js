/**
 * @file src/content/packs/buildings_rural/la29_rur_waterwheel_grain_mill.js
 * Unified Single Gold Version (Batch L2-Arch #44) — Greyharbor Capital Craft Workshop:
 * `c5_rur_waterwheel_grain_mill` (Rural Waterwheel Grain Mill / 水车谷物磨坊).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) across root and kinetic submesh (`stone`, `ashlar`, `plaster`,
 *   `timber`, `endgrain`, `tile`, `thatch`, `foliage`, `fabric`, `iron`, `forged_metal`,
 *   `brass`, `emissive_lamp`).
 * - Slope-ready solid fieldstone foundation (`GRADE = 16`, `minY = -1.0m`, single guarded
 *   Y-shift), dry-carved west stone millrace channel & raised timber headrace flume (`0` static
 *   water voxels, watertight dry closed-shell `fluidContainers[]` + `hydroRotors[]`).
 * - Separable compact `VoxelCraftGrid` kinetic overshot oak-and-iron waterwheel
 *   (`mill_overshot_waterwheel`, canonical `mode: 'rotate'`, exact integer voxel offset to
 *   `ctx.inspectGrid`, single `root` inspectGrid capture).
 * - Orthogonal face-tangent masonry/plaster/timber/shingle painters (`16x8` / `6x14` cadence),
 *   8-arg `semanticWallFrame` driving `steppedPier` & `archRing`, recessed pine-shuttered
 *   windows (`0` occluded glass), grounded dormer pediments, true hollow east miller hearth flue,
 *   and brass-collared awnings/guild pennants (`0.00` pin gap, `0/0/0` sanitizer, RGB <= `0xf0`).
 * - Reconciled 11-socket/11-port union (`la29 + p3b`) with `AtomicSpec` socket-to-port `part`
 *   symmetry, enterable 2-story `roomKit`, and frozen 10-field pure-data `frontageSpec`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c5_rur_waterwheel_grain_mill';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const GRADE = 16; // 1.00m solid slope-ready fieldstone foundation -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const W = 192;
const H = 162;
const D = 152;

const PLAN_A = 50;
const PLAN_B = 164;
const PLAN_C = 22;
const PLAN_D = 118;
const MID_X = 107;
const MID_Z = 70;

const FLOOR_1_Y = 18; // +0.125m oak plank grinding hall floor
const LOFT_Y = 66; // +3.125m 2F grain bin & sifting loft
const PLATE = 98; // +5.125m pitched gable eaves plate

// East-flank miller warming hearth & true continuous hollow vertical flue
const MILL_FLUE = Object.freeze({ x0: 167, x1: 171, z0: 38, z1: 42, topY: 152 });

// Separable kinetic overshot waterwheel node
const WATERWHEEL_NODE = 'mill_overshot_waterwheel';
const WHEEL_CX = 31;
const WHEEL_CY = 34;
const WHEEL_CZ = 70;
const WHEEL_R_OUTER = 21;
const WHEEL_R_INNER = 15;
const WHEEL_VOX_OFFSET = Object.freeze([25, WHEEL_CY - WHEEL_R_OUTER, WHEEL_CZ - WHEEL_R_OUTER]);

// Canonical semantic material keys (zero matte_voxel)
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_ENDGRAIN = 'endgrain';
const MAT_TILE = 'tile';
const MAT_THATCH = 'thatch';
const MAT_FOLIAGE = 'foliage';
const MAT_FABRIC = 'fabric';
const MAT_IRON = 'iron';
const MAT_METAL = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

// Reference occupied center (plinth x = 8..183 -> cx = 96.0; z = 10..141 -> cz = 76.0)
const REF_CX = 96.0;
const REF_CZ = 76.0;
const r4 = (n) => Number(n.toFixed(4));
const refX = (gx) => r4((gx - REF_CX) * VS);
const refY = (gy) => r4((gy - GRADE) * VS);
const refZ = (gz) => r4((gz - REF_CZ) * VS);

const FLOOR1_M = refY(FLOOR_1_Y);
const LOFT_M = refY(LOFT_Y);
const STORY1_H = r4((LOFT_Y - FLOOR_1_Y) * VS);
const STORY2_H = r4((PLATE - LOFT_Y) * VS);

// Dry-carved West stone millrace channel & raised timber headrace flume (ZERO static water voxels)
const MILLRACE_CHANNEL_BASIN = Object.freeze({
  id: 'west_stone_millrace_channel',
  kind: 'millrace_creek',
  dryCarved: true,
  floorY: refY(8),
  rimY: refY(18),
  waterLevelY: refY(14),
  inlet: Object.freeze({ x: refX(31), y: refY(14), z: refZ(12) }),
  outlet: Object.freeze({ x: refX(31), y: refY(14), z: refZ(140) }),
  flowDirection: Object.freeze({ x: 0, y: 0, z: 1 }),
  bounds: Object.freeze({
    min: Object.freeze({ x: refX(16), y: refY(8), z: refZ(12) }),
    max: Object.freeze({ x: refX(46), y: refY(18), z: refZ(140) }),
  }),
});

const HEADRACE_FLUME_BASIN = Object.freeze({
  id: 'west_timber_headrace_flume',
  kind: 'millrace_flume',
  dryCarved: true,
  floorY: refY(58),
  rimY: refY(63),
  waterLevelY: refY(61),
  inlet: Object.freeze({ x: refX(31), y: refY(61), z: refZ(12) }),
  outlet: Object.freeze({ x: refX(31), y: refY(61), z: refZ(61) }),
  flowDirection: Object.freeze({ x: 0, y: 0, z: 1 }),
  bounds: Object.freeze({
    min: Object.freeze({ x: refX(28), y: refY(58), z: refZ(12) }),
    max: Object.freeze({ x: refX(34), y: refY(63), z: refZ(61) }),
  }),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'west_stone_millrace_channel',
    closedShell: true,
    initialMass: 0,
    capacityL: 7200,
    spillRimY: refY(18),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'west_stone_millrace_channel_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: refX(31), y: refY(18), z: refZ(76) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.9375,
      }),
      Object.freeze({
        id: 'west_stone_millrace_channel_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: refX(31), y: refY(14), z: refZ(12) }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.45,
      }),
      Object.freeze({
        id: 'west_stone_millrace_channel_outlet',
        kind: 'outlet',
        localPos: Object.freeze({ x: refX(31), y: refY(14), z: refZ(140) }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.45,
      }),
    ]),
  }),
  Object.freeze({
    id: 'west_timber_headrace_flume',
    closedShell: true,
    initialMass: 0,
    capacityL: 360,
    spillRimY: refY(63),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'west_timber_headrace_flume_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: refX(31), y: refY(63), z: refZ(36.5) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.1875,
      }),
      Object.freeze({
        id: 'west_timber_headrace_flume_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: refX(31), y: refY(61), z: refZ(12) }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.14,
      }),
      Object.freeze({
        id: 'west_timber_headrace_flume_outlet',
        kind: 'outlet',
        localPos: Object.freeze({ x: refX(31), y: refY(61), z: refZ(61) }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.14,
      }),
    ]),
  }),
]);

export const hydroRotors = Object.freeze([
  Object.freeze({
    id: 'c5_rur_waterwheel_grain_mill_hydro_rotor',
    node: WATERWHEEL_NODE,
    pivot: Object.freeze({ x: refX(WHEEL_CX + 0.5), y: refY(WHEEL_CY + 0.5), z: refZ(WHEEL_CZ + 0.5) }),
    axis: Object.freeze({ x: 1, y: 0, z: 0 }),
    bladeRadiusM: r4(WHEEL_R_OUTER * VS),
    bucketCount: 16,
  }),
]);

// Canonical SurfaceSpec mode `'rotate'` (no `amplitude` on `'rotate'`)
export const kineticParts = Object.freeze([
  Object.freeze({
    node: WATERWHEEL_NODE,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([refX(WHEEL_CX + 0.5), refY(WHEEL_CY + 0.5), refZ(WHEEL_CZ + 0.5)]),
    speed: 0.84,
  }),
]);

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID_X,
  midZ: MID_Z,
  grade: GRADE,
  floor2: LOFT_Y,
  plate: PLATE,
  stories: 2,
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([W, H, D]),
});

const HEARTH_RECORD = Object.freeze({
  id: 'miller_warming_hearth',
  hearthCenter: Object.freeze({ x: refX(169), y: refY(24), z: refZ(40) }),
  flueUnobstructed: true,
  chimneyOutletY: refY(MILL_FLUE.topY),
});

export const interactionSockets = Object.freeze([
  // LA29 canonical sockets
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID_X), y: FLOOR1_M, z: refZ(PLAN_D + 16) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID_X), y: FLOOR1_M, z: refZ(PLAN_D) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID_X), y: FLOOR1_M, z: refZ(PLAN_D - 14) }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(88), y: FLOOR1_M, z: refZ(MID_Z) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(72), y: refY(32), z: refZ(MID_Z) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(92), y: FLOOR1_M, z: refZ(MID_Z) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_service_counter',
    kind: 'counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(124), y: FLOOR1_M, z: refZ(PLAN_D + 12) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(124), y: FLOOR1_M, z: refZ(PLAN_D + 5) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(124), y: FLOOR1_M, z: refZ(PLAN_D + 16) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(86), y: FLOOR1_M, z: refZ(44) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(86), y: FLOOR1_M, z: refZ(34) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(86), y: FLOOR1_M, z: refZ(48) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(152), y: FLOOR1_M, z: refZ(40) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(165), y: refY(24), z: refZ(40) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(148), y: FLOOR1_M, z: refZ(40) }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_basin_water_draw',
    kind: 'water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(54), y: FLOOR1_M, z: refZ(130) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(44), y: refY(18), z: refZ(130) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(58), y: FLOOR1_M, z: refZ(130) }), yaw: 0 }),
  }),
  // P3B reconciled sockets
  Object.freeze({
    id: 'sock_mill_south_portal',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MID_X), y: FLOOR1_M, z: refZ(PLAN_D + 16) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MID_X), y: FLOOR1_M, z: refZ(PLAN_D) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MID_X), y: FLOOR1_M, z: refZ(PLAN_D + 20) }) }),
  }),
  Object.freeze({
    id: 'sock_mill_waterwheel_sluice',
    kind: 'control',
    part: WATERWHEEL_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(31), y: refY(22), z: refZ(20) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(WHEEL_CX + 0.5), y: refY(WHEEL_CY + 0.5), z: refZ(WHEEL_CZ + 0.5) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(31), y: refY(22), z: refZ(15) }) }),
  }),
  Object.freeze({
    id: 'sock_mill_granite_millstones',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(90), y: FLOOR1_M, z: refZ(MID_Z) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(72), y: refY(32), z: refZ(MID_Z) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(94), y: FLOOR1_M, z: refZ(MID_Z) }) }),
  }),
  Object.freeze({
    id: 'sock_mill_millrace_draw',
    kind: 'water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(54), y: FLOOR1_M, z: refZ(130) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(44), y: refY(18), z: refZ(130) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(58), y: FLOOR1_M, z: refZ(130) }) }),
  }),
  Object.freeze({
    id: 'sock_mill_miller_hearth',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(152), y: FLOOR1_M, z: refZ(40) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(165), y: refY(24), z: refZ(40) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(148), y: FLOOR1_M, z: refZ(40) }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  stories: 2,
  floors: 2,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([refX(MID_X), FLOOR1_M, refZ(PLAN_D)]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', domain: 'milling', socket: 'sock_primary_work_station', at: Object.freeze([refX(72), refY(32), refZ(MID_Z)]) }),
    Object.freeze({ id: 'service_counter', kind: 'counter', socket: 'sock_service_counter', at: Object.freeze([refX(124), FLOOR1_M, refZ(PLAN_D + 5)]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', accepts: Object.freeze(['goods', 'supplies']), slots: 12, socket: 'sock_supply_storage_chest', at: Object.freeze([refX(86), FLOOR1_M, refZ(34)]) }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([refX(165), refY(24), refZ(40)]) }),
    Object.freeze({ id: 'basin_water_draw', kind: 'water', socket: 'sock_basin_water_draw', at: Object.freeze([refX(44), refY(18), refZ(130)]) }),
    Object.freeze({ id: 'mill_south_loading_portal', kind: 'door', socket: 'sock_mill_south_portal', at: Object.freeze([refX(MID_X), FLOOR1_M, refZ(PLAN_D)]) }),
    Object.freeze({ id: 'mill_waterwheel_drive', kind: 'control', node: WATERWHEEL_NODE, socket: 'sock_mill_waterwheel_sluice', at: Object.freeze([refX(WHEEL_CX + 0.5), refY(WHEEL_CY + 0.5), refZ(WHEEL_CZ + 0.5)]) }),
    Object.freeze({ id: 'mill_stone_grinding_station', kind: 'station', domain: 'milling', socket: 'sock_mill_granite_millstones', at: Object.freeze([refX(72), refY(32), refZ(MID_Z)]) }),
    Object.freeze({ id: 'mill_west_millrace_water', kind: 'water', socket: 'sock_mill_millrace_draw', at: Object.freeze([refX(44), refY(18), refZ(130)]) }),
    Object.freeze({ id: 'mill_hearth_embers', kind: 'light', socket: 'sock_mill_miller_hearth', at: Object.freeze([refX(165), refY(24), refZ(40)]) }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.0,
  depthM: 8.25,
  storeyHeightsM: Object.freeze([STORY1_H, STORY2_H]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'grain_loading_veranda_and_hoist_gable',
      planeCoordM: 4.125,
      normal: Object.freeze([0, 0, 1]),
      spanM: 11.0,
      flushFace: false,
      cornerType: 'greyharbor_fieldstone_quoin_and_pier',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'rear_cart_delivery_porch_elevation',
      planeCoordM: -4.125,
      normal: Object.freeze([0, 0, -1]),
      spanM: 11.0,
      flushFace: false,
      cornerType: 'greyharbor_fieldstone_quoin_and_pier',
    }),
    Object.freeze({
      side: 'left',
      kind: 'dry_millrace_and_overshot_waterwheel_elevation',
      planeCoordM: -5.5,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.25,
      flushFace: false,
      cornerType: 'millrace_sluice_curb',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_miller_hearth_chimney_elevation',
      planeCoordM: 5.5,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.25,
      flushFace: false,
      cornerType: 'greyharbor_fieldstone_quoin_and_pier',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'south_grain_loading_portal',
      at: Object.freeze([refX(MID_X), FLOOR1_M, refZ(PLAN_D)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(28 * VS),
      clearHeightM: r4(38 * VS),
      thresholdY: FLOOR1_M,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_waterwheel_grain_mill',
      minX: -5.5,
      maxX: 5.5,
      minZ: -4.125,
      maxZ: 4.125,
      baseY: ORIGIN_Y,
      topY: 0,
      profile: 'slope_ready_fieldstone_and_dry_millrace_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'greyharbor_fieldstone_1f',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_greyharbor_fieldstone_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([ORIGIN_Y, refY(50)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'half_timber_wheat_plaster_2f',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_greyharbor_half_timber_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([refY(50), refY(PLATE)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_front_veranda_lantern_west',
      kind: 'porch_lantern',
      at: Object.freeze([refX(93), refY(54), refZ(PLAN_D + 13)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.375,
    }),
    Object.freeze({
      id: 'fix_front_veranda_lantern_east',
      kind: 'porch_lantern',
      at: Object.freeze([refX(121), refY(54), refZ(PLAN_D + 13)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.375,
    }),
    Object.freeze({
      id: 'fix_rear_porch_lantern_west',
      kind: 'porch_lantern',
      at: Object.freeze([refX(91), refY(50), refZ(PLAN_C - 10)]),
      normal: Object.freeze([0, 0, -1]),
      clearanceM: 2.125,
    }),
    Object.freeze({
      id: 'fix_rear_porch_lantern_east',
      kind: 'porch_lantern',
      at: Object.freeze([refX(123), refY(50), refZ(PLAN_C - 10)]),
      normal: Object.freeze([0, 0, -1]),
      clearanceM: 2.125,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '水车谷物磨坊',
  nameEn: 'Rural Waterwheel Grain Mill',
  buildingRole: 'waterwheel_grain_mill',
  category: 'building',
  stories: 2,
  tier: 2,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([W, H, D]),
  minY: ORIGIN_Y,
  doorW: r4(28 * VS),
  doorH: r4(38 * VS),
  waterBasin: MILLRACE_CHANNEL_BASIN,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  voxelSizeMeters: VS,
  stories: 2,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  waterBasins: Object.freeze([MILLRACE_CHANNEL_BASIN, HEADRACE_FLUME_BASIN]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_grain_loading_portal',
      side: 'front',
      x: refX(MID_X),
      y: FLOOR1_M,
      z: refZ(PLAN_D),
      clearWidthM: r4(28 * VS),
      clearHeightM: r4(38 * VS),
    }),
    Object.freeze({
      id: 'north_rear_mill_door',
      side: 'rear',
      x: refX(MID_X),
      y: FLOOR1_M,
      z: refZ(PLAN_C),
      clearWidthM: r4(22 * VS),
      clearHeightM: r4(36 * VS),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'east_grain_loft_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: refX(118), y: FLOOR1_M, z: refZ(106) }),
      end: Object.freeze({ x: refX(150), y: LOFT_M, z: refZ(54) }),
      widthM: r4(12 * VS),
    }),
  ]),
  hearth: HEARTH_RECORD,
  smokeFlue: Object.freeze({
    id: 'miller_hearth_chimney_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: refX(169), y: refY(24), z: refZ(40) }),
    outlet: Object.freeze({ x: refX(169), y: refY(MILL_FLUE.topY), z: refZ(40) }),
    bounds: Object.freeze({
      min: Object.freeze({ x: refX(MILL_FLUE.x0), y: refY(21), z: refZ(MILL_FLUE.z0) }),
      max: Object.freeze({ x: refX(MILL_FLUE.x1), y: refY(MILL_FLUE.topY), z: refZ(MILL_FLUE.z1) }),
    }),
  }),
  facilities: Object.freeze({
    hearths: Object.freeze([HEARTH_RECORD]),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'millstone_grinding_hall',
      name: '一层水车石磨碾谷厅',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: LOFT_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: refX(PLAN_A + 5), y: FLOOR1_M, z: refZ(PLAN_C + 5) }),
        max: Object.freeze({ x: refX(PLAN_B - 5), y: LOFT_M, z: refZ(PLAN_D - 5) }),
      }),
    }),
    Object.freeze({
      id: 'upper_grain_bin_loft',
      name: '二层谷仓吊袋阁楼',
      floor: 1,
      floorY: LOFT_M,
      ceilingY: refY(PLATE),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: refX(PLAN_A + 5), y: LOFT_M, z: refZ(PLAN_C + 5) }),
        max: Object.freeze({ x: refX(PLAN_B - 5), y: refY(PLATE), z: refZ(74) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'paired_granite_millstones', role: 'millstone', x: refX(72), y: FLOOR1_M, z: refZ(MID_Z) }),
    Object.freeze({ id: 'miller_hearth_alcove', role: 'hearth', x: refX(154), y: FLOOR1_M, z: refZ(40) }),
    Object.freeze({ id: 'front_wheat_sack_dock', role: 'storage', x: refX(86), y: FLOOR1_M, z: refZ(PLAN_D + 6) }),
  ]),
});

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [11.0, 9.5, 8.25], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-2.1945, 0.125, 0], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_plan_primary_f0_f1', kind: 'stair', at: [2.2, 0.125, 0], yaw: 0, sizeM: [0.93, 3.0, 3.27], options: ['stair_plan_primary_f0_f1_flight'] },
    { id: 'stair_plan_alt_f0_f1', kind: 'stair', at: [2.0, 0.125, 0], yaw: 0, sizeM: [0.93, 3.0, 3.27], options: ['stair_plan_alt_f0_f1_flight'] },
  ],
  variants: [
    { id: 'stair_plan_primary_f0_f1_flight', kind: 'stair', widthM: 0.85, points: [[0, 0, 1.15], [0, 3.0, -1.15]] },
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_millstone_hall', floorId: 0, kind: 'hall', x: -1.8, z: 0, hx: 2.0, hz: 2.9, floorY: 0.125, ceiling: 3.0 },
        { roomId: 'f0_miller_hearth', floorId: 0, kind: 'kitchen', x: 2.0, z: 0, hx: 1.8, hz: 2.9, floorY: 0.125, ceiling: 3.0 },
        { roomId: 'f1_grain_bin_loft', floorId: 1, kind: 'storage', x: -1.8, z: -0.8, hx: 2.0, hz: 2.1, floorY: 3.125, ceiling: 2.0 },
        { roomId: 'f1_sifting_bay', floorId: 1, kind: 'storage', x: 2.0, z: -0.8, hx: 1.8, hz: 2.1, floorY: 3.125, ceiling: 2.0 },
      ],
      connectors: [
        { id: 'door_plan_primary_f0', kind: 'doorway', from: 'f0_millstone_hall', to: 'f0_miller_hearth', points: [[-0.8, 0.125, 0], [1.1, 0.125, 0]] },
        { id: 'door_plan_primary_f1', kind: 'doorway', from: 'f1_grain_bin_loft', to: 'f1_sifting_bay', points: [[-0.8, 3.125, -0.8], [1.1, 3.125, -0.8]] },
        { id: 'stair_plan_primary_f0_f1', kind: 'stair', from: 'f0_miller_hearth', to: 'f1_sifting_bay' },
      ],
      targets: [
        { id: 'target_f0_millstone_hall', kind: 'room', at: [-1.8, 0.125, 0] },
        { id: 'target_f0_miller_hearth', kind: 'room', at: [2.0, 0.125, 0] },
        { id: 'target_f1_grain_bin_loft', kind: 'room', at: [-1.8, 3.125, -0.8] },
        { id: 'target_f1_sifting_bay', kind: 'room', at: [2.0, 3.125, -0.8] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_millstone_hall' }],
    },
    { id: 'stair_plan_alt_f0_f1_flight', kind: 'stair', widthM: 0.85, points: [[0, 0, 1.15], [0, 3.0, -1.15]] },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_millstone_hall', floorId: 0, kind: 'hall', x: -2.0, z: 0, hx: 1.8, hz: 2.9, floorY: 0.125, ceiling: 3.0 },
        { roomId: 'f0_miller_hearth', floorId: 0, kind: 'kitchen', x: 1.8, z: 0, hx: 2.0, hz: 2.9, floorY: 0.125, ceiling: 3.0 },
        { roomId: 'f1_grain_bin_loft', floorId: 1, kind: 'storage', x: -2.0, z: -0.8, hx: 1.8, hz: 2.1, floorY: 3.125, ceiling: 2.0 },
        { roomId: 'f1_sifting_bay', floorId: 1, kind: 'storage', x: 1.8, z: -0.8, hx: 2.0, hz: 2.1, floorY: 3.125, ceiling: 2.0 },
      ],
      connectors: [
        { id: 'door_plan_alt_f0', kind: 'doorway', from: 'f0_millstone_hall', to: 'f0_miller_hearth', points: [[-1.1, 0.125, 0], [0.8, 0.125, 0]] },
        { id: 'door_plan_alt_f1', kind: 'doorway', from: 'f1_grain_bin_loft', to: 'f1_sifting_bay', points: [[-1.1, 3.125, -0.8], [0.8, 3.125, -0.8]] },
        { id: 'stair_plan_alt_f0_f1', kind: 'stair', from: 'f0_miller_hearth', to: 'f1_sifting_bay' },
      ],
      targets: [
        { id: 'target_f0_millstone_hall', kind: 'room', at: [-2.0, 0.125, 0] },
        { id: 'target_f0_miller_hearth', kind: 'room', at: [1.8, 0.125, 0] },
        { id: 'target_f1_grain_bin_loft', kind: 'room', at: [-2.0, 3.125, -0.8] },
        { id: 'target_f1_sifting_bay', kind: 'room', at: [1.8, 3.125, -0.8] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_millstone_hall' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

// ============================================================================
// Orthogonal Face-Tangent Surface Craft Painters (quantized for <= 4 MB GLB)
// ============================================================================

const PAL = Object.freeze({
  plinthDark: 0x47423b,
  plinthMid: 0x5d574e,
  wainscot: 0x7a7266,
  quoinStone: 0x91887c,
  wallCream: 0xe0d3bc,
  wallWarm: 0xcabca3,
  timberDark: 0x452d1c,
  timberMid: 0x67452a,
  plankOak: 0x895e3a,
  plankDark: 0x6c482c,
  roofMain: 0x5c4a40,
  roofTerra: 0x8f5432,
  roofRidge: 0x3e322b,
  shutterPine: 0x355c46,
  awningGreen: 0x3b694d, // RGB <= 0xf0
  awningLinen: 0xdcd2bc, // RGB <= 0xf0
  grainSack: 0xd8c08a,
  grainGold: 0xc8a458,
  millstone: 0x7e837f,
  brickChimney: 0x8c4f3b,
  mossGreen: 0x4c6e38,
  ironDark: 0x2c3035,
  brassRing: 0xa6833c,
  windowWarm: 0xead090,
  lanternWarm: 0xffc65c,
  hearthEmber: 0xff7b24,
});

function makeAshlar(baseHex, plane, { courseH = 8, blockW = 16 } = {}) {
  const dark = shadeColorHex(baseHex, 0.88);
  const mid = baseHex;
  const light = shadeColorHex(baseHex, 1.09);
  const joint = shadeColorHex(baseHex, 0.74);
  return (x, y, z) => {
    const u = plane === 'zy' ? z : x;
    const row = Math.floor(y / courseH);
    const localY = y - row * courseH;
    const offsetU = u + (row & 1) * (blockW >> 1);
    const col = Math.floor(offsetU / blockW);
    const localU = offsetU - col * blockW;
    if (localY === 0 || localU === 0) return joint;
    const h = (((col * 7 + row * 13) % 3) + 3) % 3;
    return h === 0 ? dark : h === 1 ? mid : light;
  };
}

function makePlaster(baseHex, plane) {
  const tones = [shadeColorHex(baseHex, 0.94), baseHex, shadeColorHex(baseHex, 1.04)];
  const eaveShade = shadeColorHex(baseHex, 0.88);
  return (x, y, z) => {
    if (y >= PLATE - 5 && y <= PLATE) return eaveShade;
    const u = plane === 'zy' ? z : x;
    const cell = Math.floor(u / 12) * 5 + Math.floor(y / 8) * 3;
    return tones[((cell % 3) + 3) % 3];
  };
}

function makeTimber(baseHex, plane = 'xy') {
  const dark = shadeColorHex(baseHex, 0.88);
  const mid = baseHex;
  const light = shadeColorHex(baseHex, 1.08);
  return (x, y, z) => {
    const k = plane === 'xz' ? (x >> 2) : (plane === 'zy' ? (z >> 2) + (y >> 3) : (x >> 2) + (y >> 3));
    const idx = ((k % 3) + 3) % 3;
    return idx === 0 ? dark : idx === 1 ? mid : light;
  };
}

function makeRoofTile(baseHex, altHex) {
  const aDark = shadeColorHex(baseHex, 0.9);
  const aMid = baseHex;
  const bMid = altHex;
  const bLight = shadeColorHex(altHex, 1.08);
  return (x, y, z) => {
    const row = Math.floor(y / 3);
    const col = Math.floor((x + (row & 1) * 3) / 6);
    const idx = (((col * 5 + row * 3 + (z >> 3)) % 4) + 4) % 4;
    return idx === 0 ? aDark : idx === 1 ? aMid : idx === 2 ? bMid : bLight;
  };
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const wf = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => wf(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
}

function measureOccupiedBounds(g) {
  const { dimX, dimY, dimZ, cells } = g;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * dimZ * dimX;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x]) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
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

// ============================================================================
// Separable Canonical Kinetic Submesh: Overshot Oak-and-Iron Waterwheel
// ============================================================================

function buildWaterwheelSubGrid(isLod1) {
  const sw = 13; // x = 0..12 (world x = 25..37)
  const sh = WHEEL_R_OUTER * 2 + 1; // 43
  const sd = WHEEL_R_OUTER * 2 + 1; // 43
  const sg = new VoxelCraftGrid(sw, sh, sd, { voxelSizeMeters: VS });
  const cy = WHEEL_R_OUTER;
  const cz = WHEEL_R_OUTER;
  const oakMid = makeTimber(PAL.timberMid, 'zy');
  const oakDark = makeTimber(PAL.timberDark, 'zy');
  const plankOak = makeTimber(PAL.plankOak, 'zy');

  // Dual heavy iron-bound oak rims (x = 0..2 and x = 10..12)
  for (let dy = -WHEEL_R_OUTER; dy <= WHEEL_R_OUTER; dy += 1) {
    for (let dz = -WHEEL_R_OUTER; dz <= WHEEL_R_OUTER; dz += 1) {
      const d2 = dy * dy + dz * dz;
      if (d2 >= WHEEL_R_INNER * WHEEL_R_INNER && d2 <= WHEEL_R_OUTER * WHEEL_R_OUTER) {
        const y = cy + dy;
        const z = cz + dz;
        const outerBand = d2 >= (WHEEL_R_OUTER - 1) * (WHEEL_R_OUTER - 1);
        const rimCol = outerBand ? PAL.ironDark : oakMid;
        const rimMat = outerBand ? MAT_IRON : MAT_TIMBER;
        sg.box(0, y, z, 2, y, z, rimCol, rimMat);
        sg.box(10, y, z, 12, y, z, rimCol, rimMat);
      }
    }
  }

  // Central iron-and-brass flanged hub
  sg.box(0, cy - 3, cz - 3, 12, cy + 3, cz + 3, PAL.timberDark, MAT_TIMBER);
  sg.box(0, cy - 2, cz - 2, 12, cy + 2, cz + 2, PAL.ironDark, MAT_IRON);
  sg.box(0, cy - 1, cz - 1, 0, cy + 1, cz + 1, PAL.brassRing, MAT_BRASS);
  sg.box(12, cy - 1, cz - 1, 12, cy + 1, cz + 1, PAL.brassRing, MAT_BRASS);

  // 8 heavy radial oak spokes connecting hub to dual rims
  const spokeDirs = [
    [1, 0], [-1, 0], [0, 1], [0, -1],
    [0.7071, 0.7071], [-0.7071, 0.7071], [0.7071, -0.7071], [-0.7071, -0.7071],
  ];
  for (const [sy, sz] of spokeDirs) {
    for (let t = 2; t <= WHEEL_R_OUTER - 1; t += 1) {
      const y = Math.round(cy + sy * t);
      const z = Math.round(cz + sz * t);
      sg.box(0, y - 1, z - 1, 2, y + 1, z + 1, oakDark, MAT_TIMBER);
      sg.box(10, y - 1, z - 1, 12, y + 1, z + 1, oakDark, MAT_TIMBER);
    }
  }

  // 16 wide oak overshot bucket paddles spanning between the dual rims
  const paddleCount = isLod1 ? 12 : 16;
  for (let i = 0; i < paddleCount; i += 1) {
    const ang = (i / paddleCount) * Math.PI * 2;
    const py = Math.round(cy + Math.sin(ang) * 18);
    const pz = Math.round(cz + Math.cos(ang) * 18);
    sg.box(2, py - 1, pz - 1, 10, py + 1, pz + 1, plankOak, MAT_TIMBER);
    // Brass bolt heads on rim faces
    if (!isLod1) {
      sg.set(0, py, pz, PAL.brassRing, MAT_BRASS);
      sg.set(12, py, pz, PAL.brassRing, MAT_BRASS);
    }
  }

  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, voxelOffset, rootOcc, yShift, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupiedBounds(subGrid);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
  const dx = (voxelOffset[0] + subOcc.cx - rootOcc.cx) * VS;
  const dy = (voxelOffset[1] + subOcc.minY - rootOcc.minY) * VS + yShift;
  const dz = (voxelOffset[2] + subOcc.cz - rootOcc.cz) * VS;

  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds = {
        min: {
          x: +(buf.bounds.min.x + dx).toFixed(5),
          y: +(buf.bounds.min.y + dy).toFixed(5),
          z: +(buf.bounds.min.z + dz).toFixed(5),
        },
        max: {
          x: +(buf.bounds.max.x + dx).toFixed(5),
          y: +(buf.bounds.max.y + dy).toFixed(5),
          z: +(buf.bounds.max.z + dz).toFixed(5),
        },
      };
    }
  }
  const childBounds = subHandle.bounds ? {
    min: {
      x: +(subHandle.bounds.min.x + dx).toFixed(5),
      y: +(subHandle.bounds.min.y + dy).toFixed(5),
      z: +(subHandle.bounds.min.z + dz).toFixed(5),
    },
    max: {
      x: +(subHandle.bounds.max.x + dx).toFixed(5),
      y: +(subHandle.bounds.max.y + dy).toFixed(5),
      z: +(subHandle.bounds.max.z + dz).toFixed(5),
    },
  } : null;

  const childGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: nodeName,
    position: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    buffers: subHandle.object3D?.buffers ?? [],
    bounds: childBounds,
    children: subHandle.object3D?.children ?? [],
    userData: { kineticNode: nodeName, voxelOffset },
    updateMatrix() {},
  };
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(childGroup);
  handle.object3D.getObjectByName = function getObjectByName(name) {
    if (!name) return null;
    if (this.name === name) return this;
    for (const ch of (this.children || [])) {
      if (ch?.name === name) return ch;
    }
    return null;
  };
}

// ============================================================================
// Recessed Pine-Shuttered Mill Window Helper (`0` occluded glass on all 4 faces)
// ============================================================================

function carveMillWindow(g, face, plane, u0, u1, y0, y1, pal, rawPanes, isLod1) {
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const wf = semanticWallFrame(g, face, plane, MAT_ASHLAR);
  const um = Math.round((u0 + u1) * 0.5);
  const ym = Math.round((y0 + y1) * 0.5);

  // Outer timber surround, projecting stone sill, timber lintel & open pine shutters
  wf(u0 - 2, y0 - 2, -1, u1 + 2, y0 - 1, 3, PAL.quoinStone, MAT_ASHLAR);
  wf(u0 - 2, y1 + 1, -1, u1 + 2, y1 + 2, 3, pal.timberDark, MAT_TIMBER);
  wf(u0 - 2, y0, -1, u0 - 1, y1, 2, pal.timberDark, MAT_TIMBER);
  wf(u1 + 1, y0, -1, u1 + 2, y1, 2, pal.timberDark, MAT_TIMBER);

  // Pine shutters with iron strap hinges flanking outer trim
  wf(u0 - 5, y0, 1, u0 - 3, y1, 2, pal.shutter, MAT_TIMBER);
  wf(u1 + 3, y0, 1, u1 + 5, y1, 2, pal.shutter, MAT_TIMBER);
  if (!isLod1) {
    for (const hy of [y0 + 3, y1 - 3]) {
      wf(u0 - 4, hy, 2, u0 - 3, hy, 2, PAL.ironDark, MAT_IRON);
      wf(u1 + 3, hy, 2, u1 + 4, hy, 2, PAL.ironDark, MAT_IRON);
    }
  }

  // Carve full unobstructed opening strictly after outer frames (`plane - sign*6 .. plane + sign*2`)
  if (isSide) {
    const xA = Math.min(plane - sign * 6, plane + sign * 2);
    const xB = Math.max(plane - sign * 6, plane + sign * 2);
    g.clearBox(xA, y0, u0, xB, y1, u1);
  } else {
    const zA = Math.min(plane - sign * 6, plane + sign * 2);
    const zB = Math.max(plane - sign * 6, plane + sign * 2);
    g.clearBox(u0, y0, zA, u1, y1, zB);
  }

  // Exterior timber mullion & transom strictly at d = 0 (clear of recessed glass at d = -2.5)
  wf(um, y0, 0, um, y1, 0, pal.plankOak, MAT_TIMBER);
  wf(u0, ym, 0, u1, ym, 0, pal.plankOak, MAT_TIMBER);

  // Recessed glass pane at exact `plane + 0.5 - sign * 2.5` (works symmetrically on front/rear/left/right)
  const glassPlane = plane + 0.5 - sign * 2.5;
  const spanW = Math.max(4, u1 - u0 - 1) * VS;
  const spanH = Math.max(4, y1 - y0 - 1) * VS;
  const rotY = isSide
    ? (sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5)
    : (sign > 0 ? 0 : Math.PI);
  if (isSide) {
    rawPanes.push({ gx: glassPlane, gy: (y0 + y1 + 1) * 0.5, gz: (u0 + u1 + 1) * 0.5, size: [spanW, spanH], rotY, tint: PAL.windowWarm });
  } else {
    rawPanes.push({ gx: (u0 + u1 + 1) * 0.5, gy: (y0 + y1 + 1) * 0.5, gz: glassPlane, size: [spanW, spanH], rotY, tint: PAL.windowWarm });
  }
}

// Stamp iron crossbar with 1x1x1 brass pin collars at t = -0.4, 0, +0.4 on exposed outer face (`pinGap = 0.00`)
function stampBannerCrossbar(g, specItem) {
  const { axis, u, rodY, barCoord, wallCoord, outDir, wVox } = specItem;
  const half = Math.ceil(wVox * 0.5);
  const collarOffsets = new Set([-0.4, 0, 0.4].map((t) => Math.round(t * wVox)));
  if (axis === 'z') {
    const zMin = Math.min(wallCoord, barCoord);
    const zMax = Math.max(wallCoord, barCoord);
    // Support brackets strictly at y = rodY..rodY+1 (zero downward overhang into rodY-1)
    g.box(u - half + 1, rodY, zMin, u - half + 1, rodY + 1, zMax, PAL.ironDark, MAT_IRON);
    g.box(u + half - 1, rodY, zMin, u + half - 1, rodY + 1, zMax, PAL.ironDark, MAT_IRON);
    // Horizontal bar at barCoord
    g.box(u - half, rodY, barCoord, u + half, rodY + 1, barCoord, PAL.ironDark, MAT_IRON);
    // Contrasting 1x1x1 brass pin collars on exposed outer face at t = -0.4, 0, +0.4
    for (const off of collarOffsets) {
      g.set(u + off, rodY, barCoord, PAL.brassRing, MAT_BRASS);
    }
  } else {
    const xMin = Math.min(wallCoord, barCoord);
    const xMax = Math.max(wallCoord, barCoord);
    g.box(xMin, rodY, u - half + 1, xMax, rodY + 1, u - half + 1, PAL.ironDark, MAT_IRON);
    g.box(xMin, rodY, u + half - 1, xMax, rodY + 1, u + half - 1, PAL.ironDark, MAT_IRON);
    g.box(barCoord, rodY, u - half, barCoord, rodY + 1, u + half, PAL.ironDark, MAT_IRON);
    for (const off of collarOffsets) {
      g.set(barCoord, rodY, u + off, PAL.brassRing, MAT_BRASS);
    }
  }
  void outDir;
}

// ============================================================================
// Core Sculptor (`_buildRoomKitBase(idArg, ctx)` 2-arg signature)
// ============================================================================

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  const pal = {
    plinthDarkXY: makeAshlar(PAL.plinthDark, 'xy', { courseH: 6, blockW: 14 }),
    plinthXY: makeAshlar(PAL.plinthMid, 'xy', { courseH: 6, blockW: 14 }),
    plinthZY: makeAshlar(PAL.plinthMid, 'zy', { courseH: 6, blockW: 14 }),
    stoneXY: makeAshlar(PAL.wainscot, 'xy', { courseH: 8, blockW: 16 }),
    stoneZY: makeAshlar(PAL.wainscot, 'zy', { courseH: 8, blockW: 16 }),
    quoinXY: makeAshlar(PAL.quoinStone, 'xy', { courseH: 6, blockW: 12 }),
    plasterXY: makePlaster(PAL.wallCream, 'xy'),
    plasterZY: makePlaster(PAL.wallCream, 'zy'),
    timberDark: makeTimber(PAL.timberDark, 'xy'),
    timberMid: makeTimber(PAL.timberMid, 'xy'),
    plankOak: makeTimber(PAL.plankOak, 'xz'),
    plankDark: makeTimber(PAL.plankDark, 'xz'),
    endgrain: paint('endgrain', PAL.timberDark),
    roofTile: makeRoofTile(PAL.roofMain, PAL.roofTerra),
    roofRidge: makeTimber(PAL.roofRidge, 'xy'),
    brickXY: makeAshlar(PAL.brickChimney, 'xy', { courseH: 4, blockW: 10 }),
    brickZY: makeAshlar(PAL.brickChimney, 'zy', { courseH: 4, blockW: 10 }),
    shutter: makeTimber(PAL.shutterPine, 'xy'),
    sack: paint('thatch', PAL.grainSack),
    grainGold: paint('thatch', PAL.grainGold),
    millstone: makeAshlar(PAL.millstone, 'xy', { courseH: 4, blockW: 8 }),
    moss: paint('plaster', PAL.mossGreen),
  };

  const frames = {
    front: semanticWallFrame(g, 'front', PLAN_D, MAT_ASHLAR),
    rear: semanticWallFrame(g, 'rear', PLAN_C, MAT_ASHLAR),
    left: semanticWallFrame(g, 'left', PLAN_A, MAT_ASHLAR),
    right: semanticWallFrame(g, 'right', PLAN_B, MAT_ASHLAR),
  };

  const rawPanes = [];

  // --------------------------------------------------------------------------
  // 1. SOLID SLOPE-READY FIELDSTONE FOUNDATION (`y = 0..17`, `minY = -1.0m`)
  //    & 100% DRY-CARVED WEST MILLRACE CHANNEL (ZERO STATIC WATER VOXELS)
  // --------------------------------------------------------------------------
  g.box(8, 0, 10, 183, 11, 141, pal.plinthDarkXY, MAT_STONE);
  g.box(8, 12, 10, 183, 16, 141, pal.plinthXY, MAT_STONE);
  g.box(10, 17, 12, 181, 17, 139, pal.quoinXY, MAT_ASHLAR);

  // Carve West stone millrace channel 100% DRY & HOLLOW (`x = 16..46, z = 12..140, y = 9..20`)
  g.clearBox(16, 9, 12, 46, 22, 140);
  // Damp darkened fieldstone channel bed at y = 8 (zero water voxels)
  g.box(16, 8, 12, 46, 8, 140, pal.plinthDarkXY, MAT_STONE);
  // Dressed stone channel curbing along west & east millrace banks
  g.box(12, 16, 12, 15, 19, 140, pal.quoinXY, MAT_ASHLAR);
  g.box(47, 16, 12, 49, 19, 140, pal.quoinXY, MAT_ASHLAR);

  // Dry stone footbridge / sluice weir across north end of millrace (`z = 12..22`)
  g.box(12, 18, 12, 50, 21, 22, pal.stoneXY, MAT_ASHLAR);
  g.box(14, 22, 12, 48, 25, 14, pal.timberMid, MAT_TIMBER);
  g.box(14, 22, 20, 48, 25, 22, pal.timberMid, MAT_TIMBER);
  for (const bx of [16, 26, 36, 46]) {
    g.box(bx, 22, 12, bx + 1, 27, 14, pal.timberDark, MAT_TIMBER);
    g.box(bx, 22, 20, bx + 1, 27, 22, pal.timberDark, MAT_TIMBER);
  }

  // Oak plank interior floor & south grain-loading dock (`y = 18`)
  g.box(PLAN_A, 18, PLAN_C, PLAN_B, 18, PLAN_D + 14, (x, y, z) =>
    ((x >> 2) & 1) === 0 ? pal.plankOak(x, y, z) : pal.plankDark(x, y, z), MAT_TIMBER);
  // Front stone threshold step onto loading dock
  g.box(84, 16, PLAN_D + 15, 130, 17, PLAN_D + 18, pal.quoinXY, MAT_ASHLAR);

  // --------------------------------------------------------------------------
  // 2. WATERWHEEL AXLE PIER, DRIVE SHAFT & DRY-CARVED RAISED HEADRACE FLUME
  //    (Wheel itself is built as separable kinetic submesh `mill_overshot_waterwheel`)
  // --------------------------------------------------------------------------
  // Outer stone-and-timber axle bearing pier grounded on dry millrace bed (`x = 17..23, y = 8..39`)
  g.box(17, 8, MID_Z - 5, 23, 30, MID_Z + 5, pal.stoneZY, MAT_ASHLAR);
  g.box(18, 31, MID_Z - 4, 22, 39, MID_Z + 4, pal.timberDark, MAT_TIMBER);
  g.box(17, 32, MID_Z - 3, 23, 36, MID_Z + 3, PAL.ironDark, MAT_METAL);

  // Heavy iron-banded oak drive axle piercing West wall into millstone hall (`y = 33..35, z = 69..71`)
  g.box(20, 33, MID_Z - 1, 76, 35, MID_Z + 1, pal.timberMid, MAT_TIMBER);
  g.box(23, 32, MID_Z - 2, 24, 36, MID_Z + 2, PAL.ironDark, MAT_METAL);
  g.box(42, 32, MID_Z - 2, 44, 36, MID_Z + 2, PAL.ironDark, MAT_METAL);

  // Raised Dry-Carved Timber Headrace Flume (`x = 27..35, z = 12..61, y = 57..63`) feeding over wheel top
  for (const tz of [18, 36, 54]) {
    g.box(25, 8, tz - 1, 27, 57, tz + 1, pal.timberDark, MAT_TIMBER);
    g.box(35, 8, tz - 1, 37, 57, tz + 1, pal.timberDark, MAT_TIMBER);
    g.box(25, 30, tz - 1, 37, 32, tz + 1, pal.timberMid, MAT_TIMBER);
    g.box(25, 55, tz - 1, 37, 57, tz + 1, pal.timberMid, MAT_TIMBER);
    g.box(24, 8, tz - 2, 28, 12, tz + 2, PAL.plinthDark, MAT_STONE);
    g.box(34, 8, tz - 2, 38, 12, tz + 2, PAL.plinthDark, MAT_STONE);
  }
  g.box(27, 57, 12, 35, 63, 61, pal.timberMid, MAT_TIMBER);
  // Carve flume trough 100% DRY & HOLLOW inside (`x = 28..34, y = 58..64`)
  g.clearBox(28, 58, 12, 34, 65, 62);
  // Iron tie-straps around flume trough
  for (const bz of [24, 42, 58]) {
    g.box(26, 57, bz, 36, 58, bz + 1, PAL.ironDark, MAT_IRON);
    g.box(26, 58, bz, 27, 63, bz + 1, PAL.ironDark, MAT_IRON);
    g.box(35, 58, bz, 36, 63, bz + 1, PAL.ironDark, MAT_IRON);
  }
  // Sluice control gate frame at north end (`z = 20`)
  g.box(26, 57, 19, 27, 73, 21, pal.timberDark, MAT_TIMBER);
  g.box(35, 57, 19, 36, 73, 21, pal.timberDark, MAT_TIMBER);
  g.box(26, 70, 19, 36, 73, 21, PAL.ironDark, MAT_METAL);
  g.box(30, 64, 19, 32, 74, 21, PAL.brassRing, MAT_BRASS);

  // --------------------------------------------------------------------------
  // 3. MAIN 2-STORY GRAIN MILL SHELL (1F Greyharbor Fieldstone, 2F Half-Timber Plaster)
  // --------------------------------------------------------------------------
  const WT = 5;
  g.box(PLAN_A, 19, PLAN_C, PLAN_B, 50, PLAN_C + WT - 1, pal.stoneXY, MAT_ASHLAR);
  g.box(PLAN_A, 19, PLAN_D - WT + 1, PLAN_B, 50, PLAN_D, pal.stoneXY, MAT_ASHLAR);
  g.box(PLAN_A, 19, PLAN_C, PLAN_A + WT - 1, 50, PLAN_D, pal.stoneZY, MAT_ASHLAR);
  g.box(PLAN_B - WT + 1, 19, PLAN_C, PLAN_B, 50, PLAN_D, pal.stoneZY, MAT_ASHLAR);

  g.box(PLAN_A, 51, PLAN_C, PLAN_B, PLATE, PLAN_C + WT - 1, pal.plasterXY, MAT_PLASTER);
  g.box(PLAN_A, 51, PLAN_D - WT + 1, PLAN_B, PLATE, PLAN_D, pal.plasterXY, MAT_PLASTER);
  g.box(PLAN_A, 51, PLAN_C, PLAN_A + WT - 1, PLATE, PLAN_D, pal.plasterZY, MAT_PLASTER);
  g.box(PLAN_B - WT + 1, 51, PLAN_C, PLAN_B, PLATE, PLAN_D, pal.plasterZY, MAT_PLASTER);

  // Heavy projecting oak jetty bressummer & eaves collar
  g.box(PLAN_A - 2, 49, PLAN_C - 2, PLAN_B + 2, 52, PLAN_D + 2, pal.timberDark, MAT_TIMBER);
  g.box(PLAN_A - 2, PLATE - 3, PLAN_C - 2, PLAN_B + 2, PLATE, PLAN_D + 2, pal.timberDark, MAT_TIMBER);

  // Carve walkable interior
  g.clearBox(PLAN_A + WT, 19, PLAN_C + WT, PLAN_B - WT, PLATE - 1, PLAN_D - WT);

  // Exposed endgrain jetty beam ends & eave rafter tails
  for (let rx = PLAN_A + 4; rx <= PLAN_B - 4; rx += 8) {
    g.box(rx, 49, PLAN_D + 2, rx + 2, 51, PLAN_D + 3, pal.endgrain, MAT_ENDGRAIN);
    g.box(rx, 49, PLAN_C - 3, rx + 2, 51, PLAN_C - 2, pal.endgrain, MAT_ENDGRAIN);
    g.box(rx, PLATE - 3, PLAN_D + 2, rx + 2, PLATE - 1, PLAN_D + 4, pal.endgrain, MAT_ENDGRAIN);
    g.box(rx, PLATE - 3, PLAN_C - 4, rx + 2, PLATE - 1, PLAN_C - 2, pal.endgrain, MAT_ENDGRAIN);
  }

  // Alternating corner quoins on 1F stone corners
  if (!isLod1) {
    for (let qy = 20; qy <= 46; qy += 6) {
      const longX = ((qy >> 2) & 1) === 0;
      const dx = longX ? 5 : 3;
      const dz = longX ? 3 : 5;
      g.box(PLAN_A - 1, qy, PLAN_C - 1, PLAN_A + dx, qy + 3, PLAN_C + dz, PAL.quoinStone, MAT_ASHLAR);
      g.box(PLAN_B - dx, qy, PLAN_C - 1, PLAN_B + 1, qy + 3, PLAN_C + dz, PAL.quoinStone, MAT_ASHLAR);
      g.box(PLAN_A - 1, qy, PLAN_D - dz, PLAN_A + dx, qy + 3, PLAN_D + 1, PAL.quoinStone, MAT_ASHLAR);
      g.box(PLAN_B - dx, qy, PLAN_D - dz, PLAN_B + 1, qy + 3, PLAN_D + 1, PAL.quoinStone, MAT_ASHLAR);
    }
  }

  // Four-sided `steppedPier` stone buttresses (via 8-arg semanticWallFrame -> 0 matte_voxel)
  for (const cx of [54, 82, 132, 160]) {
    steppedPier(frames.front, { center: cx, base: 18, spring: PLATE - 4, half: 3, stone: PAL.quoinStone, trim: PAL.timberDark });
    steppedPier(frames.rear, { center: cx, base: 18, spring: PLATE - 4, half: 3, stone: PAL.quoinStone, trim: PAL.timberDark });
  }
  for (const cz of [26, 54, 86, 114]) {
    steppedPier(frames.left, { center: cz, base: 18, spring: PLATE - 4, half: 3, stone: PAL.quoinStone, trim: PAL.timberDark });
    steppedPier(frames.right, { center: cz, base: 18, spring: PLATE - 4, half: 3, stone: PAL.quoinStone, trim: PAL.timberDark });
  }

  // West Wall Axle Arch Portal (`archRing` on left facade)
  archRing(frames.left, {
    center: MID_Z,
    spring: 30,
    radius: 8,
    thickness: 3,
    depth: 3,
    stone: PAL.quoinStone,
    joint: PAL.plinthDark,
    key: PAL.timberDark,
  });

  // 2F Half-timber vertical oak posts & diagonal knee-braces
  for (const cx of [68, 94, 120, 146]) {
    g.box(cx - 1, 52, PLAN_D - 1, cx + 1, PLATE - 4, PLAN_D + 1, pal.timberMid, MAT_TIMBER);
    g.box(cx - 1, 52, PLAN_C - 1, cx + 1, PLATE - 4, PLAN_C + 1, pal.timberMid, MAT_TIMBER);
    if (!isLod1) {
      for (let b = 0; b < 5; b += 1) {
        g.set(cx + 2 + b, PLATE - 9 + b, PLAN_D + 1, PAL.timberDark, MAT_TIMBER);
        g.set(cx - 2 - b, PLATE - 9 + b, PLAN_D + 1, PAL.timberDark, MAT_TIMBER);
        g.set(cx + 2 + b, PLATE - 9 + b, PLAN_C - 1, PAL.timberDark, MAT_TIMBER);
        g.set(cx - 2 - b, PLATE - 9 + b, PLAN_C - 1, PAL.timberDark, MAT_TIMBER);
      }
    }
  }
  for (const cz of [40, 70, 100]) {
    g.box(PLAN_A - 1, 52, cz - 1, PLAN_A + 1, PLATE - 4, cz + 1, pal.timberMid, MAT_TIMBER);
    g.box(PLAN_B - 1, 52, cz - 1, PLAN_B + 1, PLATE - 4, cz + 1, pal.timberMid, MAT_TIMBER);
  }

  // --------------------------------------------------------------------------
  // 4. SOUTH GRAIN LOADING PORTAL, VERANDA & CANTILEVERED SACK-HOIST BEAM
  // --------------------------------------------------------------------------
  g.clearBox(MID_X - 14, 19, PLAN_D - 6, MID_X + 14, 56, PLAN_D + 5);
  archRing(frames.front, {
    center: MID_X,
    spring: 42,
    radius: 14,
    thickness: 4,
    depth: 4,
    stone: PAL.quoinStone,
    joint: PAL.plinthDark,
    key: PAL.timberDark,
  });
  for (const vx of [82, 93, 121, 132]) {
    g.box(vx - 2, 18, PLAN_D + 10, vx + 2, 22, PLAN_D + 14, PAL.quoinStone, MAT_ASHLAR);
    g.box(vx - 1, 23, PLAN_D + 11, vx + 1, 61, PLAN_D + 13, pal.timberDark, MAT_TIMBER);
    g.box(vx - 2, 56, PLAN_D + 10, vx + 2, 57, PLAN_D + 14, PAL.ironDark, MAT_IRON);
  }
  g.box(78, 60, PLAN_D, 136, 63, PLAN_D + 15, pal.timberMid, MAT_TIMBER);
  g.box(80, 64, PLAN_D, 134, 67, PLAN_D + 11, pal.roofTile, MAT_TILE);

  // Stacked wheat & flour sacks on loading dock
  g.box(82, 19, PLAN_D + 3, 91, 27, PLAN_D + 9, pal.sack, MAT_THATCH);
  g.box(83, 28, PLAN_D + 4, 90, 33, PLAN_D + 8, pal.grainGold, MAT_THATCH);
  g.box(123, 19, PLAN_D + 3, 132, 27, PLAN_D + 9, pal.plankOak, MAT_TIMBER);
  g.box(124, 28, PLAN_D + 4, 131, 31, PLAN_D + 8, pal.sack, MAT_THATCH);

  // Cantilevered upper front sack-hoist beam + pulley + chain + hanging grain sack
  g.box(MID_X - 2, PLATE + 2, PLAN_D - 3, MID_X + 2, PLATE + 5, PLAN_D + 14, pal.timberDark, MAT_TIMBER);
  g.box(MID_X - 2, PLATE + 2, PLAN_D + 14, MID_X + 2, PLATE + 5, PLAN_D + 15, pal.endgrain, MAT_ENDGRAIN);
  g.box(MID_X - 1, PLATE - 16, PLAN_D + 11, MID_X + 1, PLATE + 2, PLAN_D + 12, PAL.ironDark, MAT_METAL);
  g.box(MID_X - 4, PLATE - 24, PLAN_D + 9, MID_X + 4, PLATE - 15, PLAN_D + 14, pal.sack, MAT_THATCH);

  // North rear grain delivery porch & unobstructed portal (`1.375m x 2.25m`)
  g.clearBox(MID_X - 11, 19, PLAN_C - 5, MID_X + 11, 54, PLAN_C + 6);
  archRing(frames.rear, {
    center: MID_X,
    spring: 40,
    radius: 11,
    thickness: 4,
    depth: 4,
    stone: PAL.quoinStone,
    joint: PAL.plinthDark,
    key: PAL.timberDark,
  });
  for (const rx of [90, 124]) {
    g.box(rx - 2, 18, PLAN_C - 11, rx + 2, 22, PLAN_C - 7, PAL.quoinStone, MAT_ASHLAR);
    g.box(rx - 1, 23, PLAN_C - 10, rx + 1, 57, PLAN_C - 8, pal.timberDark, MAT_TIMBER);
  }
  g.box(86, 56, PLAN_C - 12, 128, 59, PLAN_C, pal.timberMid, MAT_TIMBER);
  g.box(88, 60, PLAN_C - 9, 126, 63, PLAN_C, pal.roofTile, MAT_TILE);

  // Warm mill porch lanterns (bonded under eaves)
  for (const [lx, ly, lz] of [
    [93, 55, PLAN_D + 13],
    [121, 55, PLAN_D + 13],
    [91, 51, PLAN_C - 10],
    [123, 51, PLAN_C - 10],
  ]) {
    g.box(lx - 1, ly + 2, lz - 1, lx + 1, ly + 5, lz + 1, PAL.ironDark, MAT_METAL);
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 1, lz + 1, PAL.lanternWarm, MAT_LAMP);
    g.box(lx - 1, ly - 2, lz - 1, lx + 1, ly - 2, lz + 1, PAL.ironDark, MAT_METAL);
  }

  // --------------------------------------------------------------------------
  // 5. EAST-FLANK PROJECTING MILLER'S HEARTH CHIMNEY & TRUE HOLLOW FLUE
  // --------------------------------------------------------------------------
  g.box(160, 18, 34, 174, 66, 46, pal.stoneZY, MAT_ASHLAR);
  g.box(162, 67, 35, 173, 118, 45, pal.brickZY, MAT_TILE);
  g.box(164, 119, 36, 172, MILL_FLUE.topY, 44, pal.brickXY, MAT_TILE);
  g.box(163, MILL_FLUE.topY - 2, 35, 173, MILL_FLUE.topY, 45, PAL.ironDark, MAT_METAL);
  g.clearBox(158, 19, 37, 171, 33, 43);
  g.box(166, 19, 38, 171, 21, 42, PAL.hearthEmber, MAT_LAMP);

  // --------------------------------------------------------------------------
  // 6. WALKABLE INTERIOR: GRANITE MILLSTONES, 2F LOFT & CONTINUOUS L-STAIR
  // --------------------------------------------------------------------------
  g.box(60, 19, MID_Z - 9, 82, 28, MID_Z + 9, pal.timberMid, MAT_TIMBER);
  g.box(62, 29, MID_Z - 8, 80, 36, MID_Z + 8, pal.millstone, MAT_STONE);
  g.box(61, 32, MID_Z - 8, 81, 33, MID_Z + 8, PAL.ironDark, MAT_METAL);
  g.box(67, 37, MID_Z - 4, 75, 45, MID_Z + 4, pal.plankOak, MAT_TIMBER);

  // 1F interior hanging lamp over millstones
  g.box(94, LOFT_Y - 10, MID_Z, 95, LOFT_Y - 1, MID_Z + 1, PAL.ironDark, MAT_IRON);
  g.box(92, LOFT_Y - 14, MID_Z - 1, 96, LOFT_Y - 10, MID_Z + 2, PAL.lanternWarm, MAT_LAMP);

  // 2F Grain Bin & Sifting Loft Deck (`LOFT_Y = 66`, flush with east stair arrival at z = 54)
  g.box(PLAN_A + WT, LOFT_Y - 2, PLAN_C + WT, PLAN_B - WT, LOFT_Y - 1, 54, pal.plankDark, MAT_TIMBER);
  g.box(PLAN_A + WT, LOFT_Y - 2, 55, 142, LOFT_Y - 1, 86, pal.plankDark, MAT_TIMBER);
  // Balustrade along South loft edge and stairwell edge
  g.box(PLAN_A + WT, LOFT_Y, 85, 142, LOFT_Y + 10, 86, pal.timberMid, MAT_TIMBER);
  g.clearBox(PLAN_A + WT + 3, LOFT_Y + 2, 85, 139, LOFT_Y + 8, 86);
  g.box(141, LOFT_Y, 55, 142, LOFT_Y + 10, 86, pal.timberMid, MAT_TIMBER);
  // Grain sacks & timber bin on 2F loft
  g.box(66, LOFT_Y, 32, 82, LOFT_Y + 8, 44, pal.sack, MAT_THATCH);
  g.box(88, LOFT_Y, 32, 104, LOFT_Y + 7, 44, pal.plankOak, MAT_TIMBER);

  // Continuous 1:2 L-shaped oak staircase (1F y = 19 -> 2F y = 66)
  // Flight 1: ascending East (+X) along z = 98..112, 12 steps (x = 118..141, yTop = 19..41)
  for (let s = 0; s < 12; s += 1) {
    const sx = 118 + s * 2;
    const sy = 19 + s * 2;
    g.box(sx, 19, 98, sx + 1, sy - 1, 112, pal.timberDark, MAT_TIMBER);
    g.box(sx, sy, 98, sx + 1, sy, 112, pal.plankOak, MAT_TIMBER);
  }
  // SE Mid-Landing (`x = 142..158, z = 98..112, yTop = 42`)
  g.box(142, 19, 98, 158, 41, 112, pal.timberDark, MAT_TIMBER);
  g.box(142, 42, 98, 158, 42, 112, pal.plankOak, MAT_TIMBER);
  // Flight 2: ascending North (-Z) along East wall (`x = 144..158`), 12 steps (z = 97..55, yTop = 44..65)
  for (let s = 0; s < 12; s += 1) {
    const sz1 = 97 - s * 3;
    const sy = 44 + s * 2;
    g.box(144, 19, sz1 - 2, 158, sy - 1, sz1, pal.timberDark, MAT_TIMBER);
    g.box(144, sy, sz1 - 2, 158, sy, sz1, pal.plankOak, MAT_TIMBER);
  }

  // --------------------------------------------------------------------------
  // 7. RECESSED PINE-SHUTTERED MILL WINDOWS (`16` glassPanes, 0 occluded)
  // --------------------------------------------------------------------------
  // Front (4)
  carveMillWindow(g, 'front', PLAN_D, 62, 74, 30, 44, pal, rawPanes, isLod1);
  carveMillWindow(g, 'front', PLAN_D, 140, 152, 30, 44, pal, rawPanes, isLod1);
  carveMillWindow(g, 'front', PLAN_D, 62, 74, 70, 84, pal, rawPanes, isLod1);
  carveMillWindow(g, 'front', PLAN_D, 140, 152, 70, 84, pal, rawPanes, isLod1);
  // Rear (4)
  carveMillWindow(g, 'rear', PLAN_C, 62, 74, 30, 44, pal, rawPanes, isLod1);
  carveMillWindow(g, 'rear', PLAN_C, 140, 152, 30, 44, pal, rawPanes, isLod1);
  carveMillWindow(g, 'rear', PLAN_C, 62, 74, 70, 84, pal, rawPanes, isLod1);
  carveMillWindow(g, 'rear', PLAN_C, 140, 152, 70, 84, pal, rawPanes, isLod1);
  // West (4: 3 upper loft + 1 lower south)
  carveMillWindow(g, 'left', PLAN_A, 34, 46, 70, 84, pal, rawPanes, isLod1);
  carveMillWindow(g, 'left', PLAN_A, 64, 76, 70, 84, pal, rawPanes, isLod1);
  carveMillWindow(g, 'left', PLAN_A, 94, 106, 70, 84, pal, rawPanes, isLod1);
  carveMillWindow(g, 'left', PLAN_A, 94, 106, 30, 44, pal, rawPanes, isLod1);
  // East (4: flanking chimney south)
  carveMillWindow(g, 'right', PLAN_B, 64, 76, 30, 44, pal, rawPanes, isLod1);
  carveMillWindow(g, 'right', PLAN_B, 94, 106, 30, 44, pal, rawPanes, isLod1);
  carveMillWindow(g, 'right', PLAN_B, 64, 76, 70, 84, pal, rawPanes, isLod1);
  carveMillWindow(g, 'right', PLAN_B, 94, 106, 70, 84, pal, rawPanes, isLod1);

  // Mossy plinth accents along millrace & building corners (`MAT_FOLIAGE`)
  if (!isLod1) {
    for (const [mx, mz] of [[PLAN_A - 1, PLAN_D + 1], [PLAN_B + 1, PLAN_D + 1], [PLAN_B + 1, PLAN_C - 1], [48, 96], [48, 48]]) {
      g.box(mx - 1, 18, mz - 1, mx + 1, 26, mz + 1, pal.moss, MAT_FOLIAGE);
    }
  }

  // --------------------------------------------------------------------------
  // 8. PITCHED TERRACOTTA-AND-SHINGLE GABLE ROOF + GROUNDED TWIN DORMERS
  // --------------------------------------------------------------------------
  for (let s = 0; s <= 24; s += 1) {
    const y0 = PLATE - 1 + s * 2;
    const zInset = s * 2;
    const z0 = PLAN_C - 6 + zInset;
    const z1 = PLAN_D + 6 - zInset;
    if (z0 > z1) break;
    // West & East plastered gable infill
    g.box(PLAN_A, y0, Math.max(PLAN_C, z0 + 4), PLAN_A + 4, y0 + 1, Math.min(PLAN_D, z1 - 4), pal.plasterZY, MAT_PLASTER);
    g.box(PLAN_B - 4, y0, Math.max(PLAN_C, z0 + 4), PLAN_B, y0 + 1, Math.min(PLAN_D, z1 - 4), pal.plasterZY, MAT_PLASTER);
    // Sloped roof courses
    g.box(PLAN_A - 6, y0, z0, PLAN_B + 6, y0 + 1, z0 + 4, pal.roofTile, MAT_TILE);
    g.box(PLAN_A - 6, y0, z1 - 4, PLAN_B + 6, y0 + 1, z1, pal.roofTile, MAT_TILE);
    // Timber verge bargeboards
    g.box(PLAN_A - 6, y0, z0, PLAN_A - 5, y0 + 1, z0 + 3, pal.timberDark, MAT_TIMBER);
    g.box(PLAN_A - 6, y0, z1 - 3, PLAN_A - 5, y0 + 1, z1, pal.timberDark, MAT_TIMBER);
    g.box(PLAN_B + 5, y0, z0, PLAN_B + 6, y0 + 1, z0 + 3, pal.timberDark, MAT_TIMBER);
    g.box(PLAN_B + 5, y0, z1 - 3, PLAN_B + 6, y0 + 1, z1, pal.timberDark, MAT_TIMBER);
    if (z1 - z0 <= 9) {
      g.box(PLAN_A - 6, y0, z0, PLAN_B + 6, y0 + 3, z1, pal.roofRidge, MAT_TILE);
      break;
    }
  }
  g.box(PLAN_A - 6, 144, MID_Z - 2, PLAN_B + 6, 147, MID_Z + 2, pal.roofRidge, MAT_TILE);

  // Twin Pitched Dormers on South & North roof slopes (pediments explicitly grounded!)
  for (const [z0, z1, sign] of [[PLAN_D - 14, PLAN_D + 2, 1], [PLAN_C - 2, PLAN_C + 14, -1]]) {
    g.box(95, PLATE + 3, z0, 119, PLATE + 17, z1, pal.plasterXY, MAT_PLASTER);
    g.box(94, PLATE + 3, z0, 96, PLATE + 17, z1, pal.timberDark, MAT_TIMBER);
    g.box(118, PLATE + 3, z0, 120, PLATE + 17, z1, pal.timberDark, MAT_TIMBER);
    for (let ds = 0; ds <= 7; ds += 1) {
      const dx0 = 93 + ds * 2;
      const dx1 = 121 - ds * 2;
      if (dx0 > dx1) break;
      // Fill dormer gable pediment solid beneath each roof course (prevents pruneFloatingVoxels detach)
      g.box(dx0 + 2, PLATE + 17, z0, dx1 - 2, PLATE + 17 + ds, z1, pal.plasterXY, MAT_PLASTER);
      g.box(dx0, PLATE + 17 + ds, z0 - 1, dx1, PLATE + 18 + ds, z1 + 1, pal.roofTile, MAT_TILE);
    }
    // Small dormer mullioned opening
    const dFront = sign > 0 ? z1 : z0;
    const dZ0 = Math.min(dFront - sign * 4, dFront + sign * 1);
    const dZ1 = Math.max(dFront - sign * 4, dFront + sign * 1);
    g.clearBox(102, PLATE + 6, dZ0, 112, PLATE + 14, dZ1);
    g.box(107, PLATE + 6, dFront, 107, PLATE + 14, dFront, pal.plankOak, MAT_TIMBER);
    rawPanes.push({
      gx: 107.5,
      gy: PLATE + 10.5,
      gz: dFront + 0.5 - sign * 2.0,
      size: [9 * VS, 7 * VS],
      rotY: sign > 0 ? 0 : Math.PI,
      tint: PAL.windowWarm,
    });
  }

  // Re-assert East brick miller chimney cleanly above roof overhang & FINAL continuous flue carve
  g.box(164, 96, 36, 172, MILL_FLUE.topY, 44, pal.brickXY, MAT_TILE);
  g.box(163, MILL_FLUE.topY - 2, 35, 173, MILL_FLUE.topY, 45, PAL.ironDark, MAT_METAL);
  g.clearBox(MILL_FLUE.x0, 21, MILL_FLUE.z0, MILL_FLUE.x1, MILL_FLUE.topY + 4, MILL_FLUE.z1);

  // --------------------------------------------------------------------------
  // 9. AWNING VALANCES & MILL GUILD PENNANTS (`kind: 'awning' | 'bunting'`, `pinGap = 0.00`)
  //    All tints strictly <= 0xf0; brass pin collars at t = -0.4, 0, +0.4 on exposed outer face!
  // --------------------------------------------------------------------------
  const clothSpecs = [
    // Front veranda fascia awnings (2)
    { kind: 'awning', axis: 'z', u: 88, rodY: 60, barCoord: PLAN_D + 16, wallCoord: PLAN_D + 14, outDir: 1, wVox: 16, hVox: 6, tint: PAL.awningGreen, phase: 0.2 },
    { kind: 'awning', axis: 'z', u: 126, rodY: 60, barCoord: PLAN_D + 16, wallCoord: PLAN_D + 14, outDir: 1, wVox: 16, hVox: 6, tint: PAL.awningLinen, phase: 1.1 },
    // Front solid corner piers (`d = +5` outside `steppedPier`, below jetty beam)
    { kind: 'bunting', axis: 'z', u: 54, rodY: 84, barCoord: PLAN_D + 5, wallCoord: PLAN_D, outDir: 1, wVox: 8, hVox: 18, tint: PAL.awningGreen, phase: 2.0 },
    { kind: 'bunting', axis: 'z', u: 160, rodY: 84, barCoord: PLAN_D + 5, wallCoord: PLAN_D, outDir: 1, wVox: 8, hVox: 18, tint: PAL.awningLinen, phase: 2.9 },
    // Rear veranda fascia awning (2)
    { kind: 'awning', axis: 'z', u: 96, rodY: 56, barCoord: PLAN_C - 13, wallCoord: PLAN_C - 11, outDir: -1, wVox: 16, hVox: 6, tint: PAL.awningLinen, phase: 3.7 },
    { kind: 'awning', axis: 'z', u: 118, rodY: 56, barCoord: PLAN_C - 13, wallCoord: PLAN_C - 11, outDir: -1, wVox: 16, hVox: 6, tint: PAL.awningGreen, phase: 4.5 },
  ];

  for (const cs of clothSpecs) {
    stampBannerCrossbar(g, cs);
  }

  // Exact post-sculpt occupied bounds for 0.0000m glass, cloth & kinetic parity
  const occ = measureOccupiedBounds(g);
  const toLocal = (gx, gy, gz) => Object.freeze([
    r4((gx - occ.cx) * VS),
    r4((gy - GRADE) * VS),
    r4((gz - occ.cz) * VS),
  ]);

  const glassPanes = Object.freeze(
    rawPanes.map((p) =>
      Object.freeze({
        position: toLocal(p.gx, p.gy, p.gz),
        size: Object.freeze([r4(p.size[0]), r4(p.size[1])]),
        rotation: Object.freeze([0, Number(p.rotY.toFixed(6)), 0]),
        tint: p.tint,
      }),
    ),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs) => {
      const rotY = cs.axis === 'z'
        ? (cs.outDir > 0 ? 0 : Math.PI)
        : (cs.outDir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
      return Object.freeze({
        kind: cs.kind,
        position: toLocal(
          cs.axis === 'x' ? cs.barCoord + 0.5 : cs.u + 0.5,
          cs.rodY - cs.hVox * 0.5,
          cs.axis === 'z' ? cs.barCoord + 0.5 : cs.u + 0.5,
        ),
        size: Object.freeze([r4(cs.wVox * VS), r4(cs.hVox * VS)]),
        rotation: Object.freeze([0, Number(rotY.toFixed(6)), 0]),
        tint: cs.tint,
        pin: 'top',
        amplitude: cs.kind === 'awning' ? 0.05 : 0.075,
        phase: cs.phase,
      });
    }),
  );

  const foundationMeta = Object.freeze({
    minY: ORIGIN_Y,
    gradeVoxels: GRADE,
    plinthHeightM: r4(GRADE * VS),
    solidSkirt: true,
  });

  // Single root inspectGrid capture (v2.9: suppress duplicate inside finish())
  const effectiveCtx = { ...ctx, lodLevel };
  effectiveCtx.inspectGrid?.(g, 'root');
  const finishCtx = { ...effectiveCtx, inspectGrid: undefined };

  const handle = finish(idArg || entryId, g, finishCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    foundationMeta,
    glassPanes,
    clothParts,
    kineticParts,
    fluidContainers,
    groundOffsetY: 0,
  });

  // Single guarded Y-shift by ORIGIN_Y (-1.0m) on both LOD0 and LOD1
  if (handle?.object3D?.buffers) {
    for (const buf of handle.object3D.buffers) {
      const pos = buf?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += ORIGIN_Y;
      }
      if (buf.bounds?.min && buf.bounds?.max) {
        buf.bounds = {
          min: { x: buf.bounds.min.x, y: +(buf.bounds.min.y + ORIGIN_Y).toFixed(5), z: buf.bounds.min.z },
          max: { x: buf.bounds.max.x, y: +(buf.bounds.max.y + ORIGIN_Y).toFixed(5), z: buf.bounds.max.z },
        };
      }
    }
  }
  const shiftedBounds = {
    min: {
      x: handle.bounds.min.x,
      y: +(handle.bounds.min.y + ORIGIN_Y).toFixed(5),
      z: handle.bounds.min.z,
    },
    max: {
      x: handle.bounds.max.x,
      y: +(handle.bounds.max.y + ORIGIN_Y).toFixed(5),
      z: handle.bounds.max.z,
    },
  };
  handle.bounds = shiftedBounds;
  if (handle.object3D && handle.object3D.bounds !== shiftedBounds) {
    handle.object3D.bounds = shiftedBounds;
  }

  // Attach real separable kinetic overshot oak waterwheel submesh (canonical materials!)
  attachKineticChild(
    handle,
    WATERWHEEL_NODE,
    buildWaterwheelSubGrid(isLod1),
    WHEEL_VOX_OFFSET,
    occ,
    ORIGIN_Y,
    effectiveCtx,
  );

  handle.entryId = entryId;
  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;
  handle.fluidContainers = fluidContainers;
  handle.hydroRotors = hydroRotors;
  handle.roomKit = roomKit;
  delete handle.waterLayout;
  delete handle.waterFeatures;
  if (handle.object3D && typeof handle.object3D === 'object') {
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }
  return handle;
}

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
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.kineticParts = kineticParts;
    handle.fluidContainers = fluidContainers;
    handle.hydroRotors = hydroRotors;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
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
  fluidContainers,
  hydroRotors,
  build,
  buildVisual,
});
