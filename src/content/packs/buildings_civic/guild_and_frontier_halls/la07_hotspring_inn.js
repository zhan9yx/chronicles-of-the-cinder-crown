/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/la07_hotspring_inn.js
 * Unified Single Gold Version (Batch L2-Arch #31) — Guild & Frontier Hotspring Bathhouse Inn:
 * `c6_guild_hotspring_bathhouse_inn` (Hotspring Bathhouse Inn / 温泉浴场旅馆).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `thatch`, `forged_metal`, `brass`, `iron`,
 *   `foliage`, `silk`, `emissive_lamp`).
 * - Fixes legacy 1-arg `_s2w6BaseBuild(ctx)` LOD1 bug via proper `_buildRoomKitBase(idArg, ctx)`
 *   forwarding (`lod1Verts < lod0Verts`).
 * - Orthogonal face-tangent surface craft (`plane: 'xy' | 'zy' | 'xz'`) across grounded mossy
 *   river-stone & basalt plinth (`minY = 0`), cedar-timber & warm plaster two-story walkable inn,
 *   front porch with glowing hanging lanterns, 2F front & east cantilevered cedar balconies, hollow
 *   north thermal boiler hearth & chimney flue, deep overhanging tiered hipped kawara-tile roof
 *   with louvered steam-vent cupola, and east open-air rock-rimmed thermal bath courtyard.
 * - Strictly 100% dry closed-shell carved stone thermal pool cavity (`fluidContainers` +
 *   `fluidSources`, ZERO baked water voxels, ZERO `waterFeatures`/`waterLayout`).
 * - 3 separable compact `VoxelCraftGrid` kinetic child groups (`bathhouse_cedar_door`,
 *   `bathhouse_spout_shishi`, `bathhouse_ridge_vane`) with canonical materials & exact
 *   `ctx.inspectGrid(subGrid, nodeName, voxelOffset)` registration.
 * - Zero occluded glazing (`0` occluded glass panes) and zero floating/dropped/shifted cloth
 *   (`0.00` vox pin gap on iron/bamboo rods with brass suspension collars).
 * - Reconciled 11-socket union (`la07 + p3b`), `storageProfile.slots === 28` (`12 + 8 + 8`),
 *   `roomKit`, and frozen 10-field pure-data `frontageSpec` on all 5 required sites.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c6_guild_hotspring_bathhouse_inn';
export const entryId = id;

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 224; // 14.0m
const DIM_Y = 160; // 10.0m
const DIM_Z = 200; // 12.5m

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_THATCH = 'thatch';
const MAT_METAL = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_IRON = 'iron';
const MAT_FOLIAGE = 'foliage';
const MAT_SILK = 'silk';
const MAT_LAMP = 'emissive_lamp';

const FRONT_DOOR_NODE = 'bathhouse_cedar_door';
const SPOUT_SHISHI_NODE = 'bathhouse_spout_shishi';
const RIDGE_VANE_NODE = 'bathhouse_ridge_vane';

export const facadePlan = Object.freeze({
  a: 16,
  b: 148,
  c: 22,
  d: 158,
  mid: 82,
  grade: 10,
  plate: 108,
});

const FLOOR1_Y = facadePlan.grade; // 10 -> 0.625m
const FLOOR2_Y = 66; // 4.125m
const PLATE_Y = facadePlan.plate; // 108 -> 6.75m

// Occupied grid spans X = 4..215 (212 -> cx = 110.0), Y = 0..157 (158 -> 9.875m), Z = 10..194 (185 -> cz = 102.5)
const NOMINAL_CX = 110.0;
const NOMINAL_CZ = 102.5;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const toLocalX = (vx, cx = NOMINAL_CX) => r4((vx - cx) * VOXEL_SIZE);
const toLocalY = (vy) => r4(vy * VOXEL_SIZE);
const toLocalZ = (vz, cz = NOMINAL_CZ) => r4((vz - cz) * VOXEL_SIZE);

const H1_M = r4((FLOOR2_Y - 2 - FLOOR1_Y) * VOXEL_SIZE); // 3.375m
const H2_M = r4((PLATE_Y - FLOOR2_Y) * VOXEL_SIZE); // 2.625m

// Pure-data dry closed-shell thermal bath pool container (ZERO static water voxels)
// Cavity voxel bounds: x = 168..194, y = 4..15, z = 54..128 (solid basalt bed y = 0..3, walls y = 0..16)
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'east_open_air_thermal_pool',
    kind: 'hotspring_thermal_pool',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 3425,
    spillRimY: toLocalY(16),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'east_open_air_thermal_pool_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: toLocalX(181.5), y: toLocalY(16), z: toLocalZ(91.5) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.72,
      }),
      Object.freeze({
        id: 'east_open_air_thermal_pool_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: toLocalX(182.5), y: toLocalY(21), z: toLocalZ(55) }),
        normal: Object.freeze({ x: 0, y: -0.6, z: 0.8 }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'east_open_air_thermal_pool_source',
    kind: 'spring_inlet',
    containerId: 'east_open_air_thermal_pool',
    flowRateLs: 4.5,
    localPos: Object.freeze({ x: toLocalX(182.5), y: toLocalY(21), z: toLocalZ(55) }),
    normal: Object.freeze({ x: 0, y: -0.6, z: 0.8 }),
    radiusM: 0.15,
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 13.25,
  depthM: 11.5625,
  storeyHeightsM: Object.freeze([H1_M, H2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.375,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'noren_porch_and_2f_balcony_inn_facade',
      planeCoordM: 5.7813,
      normal: Object.freeze([0, 0, 1]),
      spanM: 13.25,
      flushFace: false,
      cornerType: 'mossy_riverstone_pier_and_cedar_post',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'boiler_chimney_service_door_and_firewood_alley',
      planeCoordM: -5.7813,
      normal: Object.freeze([0, 0, -1]),
      spanM: 13.25,
      flushFace: false,
      cornerType: 'mossy_riverstone_pier_and_boiler_buttress',
    }),
    Object.freeze({
      side: 'left',
      kind: 'two_story_shoji_bay_timber_wall',
      planeCoordM: -6.625,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 11.5625,
      flushFace: false,
      cornerType: 'mossy_riverstone_pier_and_cedar_post',
    }),
    Object.freeze({
      side: 'right',
      kind: 'open_air_thermal_courtyard_privacy_screen_wall',
      planeCoordM: 6.625,
      normal: Object.freeze([1, 0, 0]),
      spanM: 11.5625,
      flushFace: false,
      cornerType: 'tiled_coping_courtyard_corner_pier',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'south_main_inn_noren_portal',
      at: Object.freeze([toLocalX(82), toLocalY(FLOOR1_Y), toLocalZ(facadePlan.d)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.5,
      clearHeightM: 3.1875,
      thresholdY: toLocalY(FLOOR1_Y),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_hotspring_bathhouse_inn',
      minX: -6.625,
      maxX: 6.625,
      minZ: -5.7813,
      maxZ: 5.7813,
      baseY: 0,
      topY: toLocalY(FLOOR1_Y),
      profile: 'grounded_mossy_riverstone_and_basalt_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'riverstone_base_plinth_and_dado',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_whitebirch_riverstone_plinth',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0, toLocalY(23)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
    }),
    Object.freeze({
      zone: 'warm_shoji_plaster_and_cedar_timber',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_whitebirch_lime_plaster_half_timber',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([toLocalY(23), toLocalY(PLATE_Y)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_porch_lantern_west', kind: 'hanging_lantern', at: Object.freeze([toLocalX(50), toLocalY(54), toLocalZ(181)]) }),
    Object.freeze({ id: 'fix_porch_lantern_east', kind: 'hanging_lantern', at: Object.freeze([toLocalX(114), toLocalY(54), toLocalZ(181)]) }),
    Object.freeze({ id: 'fix_courtyard_stone_lantern', kind: 'garden_lantern', at: Object.freeze([toLocalX(169), toLocalY(22), toLocalZ(143)]) }),
    Object.freeze({ id: 'fix_thermal_pool_spout', kind: 'fluid_spout', at: Object.freeze([toLocalX(182.5), toLocalY(21), toLocalZ(55)]) }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: Object.freeze([0, 1]),
  walkable: true,
  storyHeightsMeters: Object.freeze([H1_M, H2_M]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_reception_hall',
      name: '一楼迎客大堂',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 142, y0: 11, y1: 63, z0: 88, z1: 151 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_changing_room',
      name: '一楼更衣备汤室',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 142, y0: 11, y1: 63, z0: 28, z1: 84 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'east_hotspring_courtyard',
      name: '东侧露天岩砌汤池院',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 152, x1: 208, y0: 11, y1: 58, z0: 30, z1: 154 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_guest_tatami_gallery',
      name: '二楼杉木榻榻米客廊',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 142, y0: 67, y1: 107, z0: 28, z1: 151 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_west',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 24, x1: 40, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 44, z1: 96 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_south_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(40 * VOXEL_SIZE),
      clearHeightMeters: r3(51 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 60, x1: 104, y0: 11, y1: 62, z0: 152, z1: 162 }),
    }),
    Object.freeze({
      id: 'courtyard_bath_portal',
      face: 'right',
      floor: 1,
      clearWidthMeters: r3(27 * VOXEL_SIZE),
      clearHeightMeters: r3(42 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 142, x1: 152, y0: 11, y1: 52, z0: 54, z1: 80 }),
    }),
    Object.freeze({
      id: 'rear_boiler_service_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(42 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 96, x1: 119, y0: 11, y1: 52, z0: 18, z1: 28 }),
    }),
    Object.freeze({
      id: 'second_front_balcony_door',
      face: 'front',
      floor: 2,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(34 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 70, x1: 93, y0: 67, y1: 100, z0: 152, z1: 162 }),
    }),
    Object.freeze({
      id: 'second_east_overlook_door',
      face: 'right',
      floor: 2,
      clearWidthMeters: r3(22 * VOXEL_SIZE),
      clearHeightMeters: r3(34 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 142, x1: 152, y0: 67, y1: 100, z0: 78, z1: 99 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'east_open_air_thermal_pool',
      kind: 'hotspring_thermal_pool',
      bedYMeters: toLocalY(4),
      rimYMeters: toLocalY(16),
      surfaceYMeters: r4(13.5 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 168, x1: 194, y0: 4, y1: 15, z0: 54, z1: 128 }),
      rimBoundsVoxels: Object.freeze({ x0: 162, x1: 200, y0: 4, y1: 19, z0: 48, z1: 134 }),
      spoutVoxels: Object.freeze({ x0: 180, x1: 184, y0: 19, y1: 23, z0: 48, z1: 57 }),
    }),
  ]),
  fluidContainers,
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'rear_boiler_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 46, x1: 68, y0: 11, y1: 34, z0: 20, z1: 36 }),
      boundsVoxels: Object.freeze({ x0: 54, x1: 60, y0: 16, y1: 148, z0: 16, z1: 22 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '温泉旅社',
  nameEn: 'Hotspring Bathhouse Inn',
  lore: '引地脉硫磺暖泉入池的双层杉木石基旅社，侧院露天岩砌汤池围着防风透气木栅，白雾升腾间挂着暖黄迎客灯笼。',
  category: 'complex',
  baseClass: 'ArchitecturalComplexBase',
  complexCategory: 'town',
  polityId: 'neutral_mistfen_apothecary_coven',
  stories: 2,
  footprintW: 13.25,
  footprintD: 11.5625,
  wallHeightM: 9.875,
  roofStyle: 'hipped_heavy',
  massingTopology: 'L_wing',
  signatureFeature: 'hotspring_steam_pool',
  voxelSizeMeters: VOXEL_SIZE,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'complex',
  voxelSizeMeters: VOXEL_SIZE,
  frontageSpec,
});

// Valid SurfaceSpec kinetic modes (omit amplitude on continuous rotate)
export const kineticParts = Object.freeze([
  Object.freeze({
    id: FRONT_DOOR_NODE,
    node: FRONT_DOOR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(61), toLocalY(FLOOR1_Y + 1), toLocalZ(152)]),
    amplitude: 1.45,
    speed: 1.6,
  }),
  Object.freeze({
    id: SPOUT_SHISHI_NODE,
    node: SPOUT_SHISHI_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(182), toLocalY(21), toLocalZ(52)]),
    amplitude: 0.24,
    speed: 1.2,
  }),
  Object.freeze({
    id: RIDGE_VANE_NODE,
    node: RIDGE_VANE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(82), toLocalY(152), toLocalZ(90)]),
    speed: 0.38,
  }),
]);

// Reconciled 11-socket union (la07 + p3b)
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(82), y: toLocalY(FLOOR1_Y), z: 5.5 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(82), y: toLocalY(FLOOR1_Y), z: toLocalZ(facadePlan.d) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(82), y: toLocalY(FLOOR1_Y), z: 5.5 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.3912, y: toLocalY(FLOOR1_Y), z: -0.1172 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.3912, y: toLocalY(FLOOR1_Y), z: -0.8672 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.3912, y: toLocalY(FLOOR1_Y), z: -0.1172 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_service_counter',
    kind: 'counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.3912, y: toLocalY(FLOOR1_Y), z: 1.2703 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.3912, y: toLocalY(FLOOR1_Y), z: 0.5203 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.3912, y: toLocalY(FLOOR1_Y), z: 1.2703 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.3912, y: toLocalY(FLOOR1_Y), z: -0.3406 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.3912, y: toLocalY(FLOOR1_Y), z: -1.0406 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.3912, y: toLocalY(FLOOR1_Y), z: -0.3406 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_basin_water_draw',
    kind: 'water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(160), y: toLocalY(FLOOR1_Y), z: toLocalZ(91) }), yaw: 1.5708 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(168), y: toLocalY(16), z: toLocalZ(91) }), yaw: 1.5708 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(158), y: toLocalY(FLOOR1_Y), z: toLocalZ(91) }), yaw: -1.5708 }),
  }),
  // Preserved p3b legacy sockets
  Object.freeze({
    id: 'sock_south_bathhouse_portal',
    kind: 'portal',
    position: Object.freeze({ x: toLocalX(82), y: toLocalY(FLOOR1_Y), z: toLocalZ(facadePlan.d) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(82), y: toLocalY(FLOOR1_Y), z: toLocalZ(facadePlan.d + 14) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(82), y: toLocalY(FLOOR1_Y), z: toLocalZ(facadePlan.d) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(82), y: toLocalY(FLOOR1_Y), z: toLocalZ(facadePlan.d - 10) }) }),
    facingDeg: 180,
  }),
  Object.freeze({
    id: 'sock_thermal_pool_spout',
    kind: 'water',
    position: Object.freeze({ x: toLocalX(160), y: toLocalY(FLOOR1_Y), z: toLocalZ(67) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(154), y: toLocalY(FLOOR1_Y), z: toLocalZ(67) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(162), y: toLocalY(FLOOR1_Y), z: toLocalZ(67) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(152), y: toLocalY(FLOOR1_Y), z: toLocalZ(67) }) }),
    facingDeg: 90,
  }),
  Object.freeze({
    id: 'sock_inn_reception_counter',
    kind: 'counter',
    position: Object.freeze({ x: toLocalX(46), y: toLocalY(FLOOR1_Y), z: toLocalZ(124) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(56), y: toLocalY(FLOOR1_Y), z: toLocalZ(124) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(48), y: toLocalY(FLOOR1_Y), z: toLocalZ(124) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(58), y: toLocalY(FLOOR1_Y), z: toLocalZ(124) }) }),
    facingDeg: 270,
  }),
  Object.freeze({
    id: 'sock_changing_robe_cubbies',
    kind: 'storage',
    position: Object.freeze({ x: toLocalX(104), y: toLocalY(FLOOR1_Y), z: toLocalZ(38) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(104), y: toLocalY(FLOOR1_Y), z: toLocalZ(46) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(104), y: toLocalY(FLOOR1_Y), z: toLocalZ(36) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(104), y: toLocalY(FLOOR1_Y), z: toLocalZ(48) }) }),
    facingDeg: 0,
  }),
  Object.freeze({
    id: 'sock_guest_loft_linen_chest',
    kind: 'storage',
    position: Object.freeze({ x: toLocalX(114), y: toLocalY(FLOOR2_Y), z: toLocalZ(54) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(102), y: toLocalY(FLOOR2_Y), z: toLocalZ(54) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(112), y: toLocalY(FLOOR2_Y), z: toLocalZ(54) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(100), y: toLocalY(FLOOR2_Y), z: toLocalZ(58) }) }),
    facingDeg: 90,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'guild_hotspring_bathhouse_inn',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({
    kind: 'bathhouse_linen_lockers',
    slots: 28, // exact sum: 12 + 8 + 8
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', node: FRONT_DOOR_NODE, at: Object.freeze([toLocalX(82), toLocalY(FLOOR1_Y), toLocalZ(facadePlan.d)]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([-1.3912, toLocalY(FLOOR1_Y), -0.8672]), domain: 'cooking' }),
    Object.freeze({ id: 'service_counter', kind: 'counter', socket: 'sock_service_counter', at: Object.freeze([1.3912, toLocalY(FLOOR1_Y), 0.5203]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.3912, toLocalY(FLOOR1_Y), -1.0406]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
    Object.freeze({ id: 'basin_water_draw', kind: 'water', socket: 'sock_basin_water_draw', at: Object.freeze([toLocalX(181.5), toLocalY(16), toLocalZ(91.5)]) }),
    Object.freeze({ id: 'south_bathhouse_portal', kind: 'door', node: FRONT_DOOR_NODE, socket: 'sock_south_bathhouse_portal', at: Object.freeze([toLocalX(82), toLocalY(FLOOR1_Y + 20), toLocalZ(facadePlan.d)]), rotation: Object.freeze([0, 0, 0, 1]) }),
    Object.freeze({ id: 'thermal_pool_spout', kind: 'water', node: SPOUT_SHISHI_NODE, socket: 'sock_thermal_pool_spout', at: Object.freeze([toLocalX(182.5), toLocalY(21), toLocalZ(55)]), rotation: Object.freeze([0, 0, 0, 1]) }),
    Object.freeze({ id: 'inn_reception_counter', kind: 'counter', socket: 'sock_inn_reception_counter', at: Object.freeze([toLocalX(46), toLocalY(FLOOR1_Y + 15), toLocalZ(124)]), rotation: Object.freeze([0, 0, 0, 1]) }),
    Object.freeze({ id: 'changing_robe_cubbies', kind: 'storage', socket: 'sock_changing_robe_cubbies', accepts: Object.freeze(['bath_robe', 'linen_towel', 'mineral_salt', 'soap_bar']), slots: 8, at: Object.freeze([toLocalX(104), toLocalY(FLOOR1_Y + 13), toLocalZ(36)]), rotation: Object.freeze([0, 0, 0, 1]) }),
    Object.freeze({ id: 'guest_loft_linen_chest', kind: 'storage', socket: 'sock_guest_loft_linen_chest', accepts: Object.freeze(['tea_set', 'silk_pillow', 'herb_sachet', 'guest_ledger']), slots: 8, at: Object.freeze([toLocalX(114), toLocalY(FLOOR2_Y + 10), toLocalZ(54)]), rotation: Object.freeze([0, 0, 0, 1]) }),
  ]),
});

function orthoPaint(kind, hex, plane, opts = {}) {
  const fn = paint(kind, hex, { plane, ...opts });
  const step = opts.step ?? 2;
  const qAxis = opts.quantizeNormal ?? 4;
  return (x, y, z) => {
    if (plane === 'xy') return fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / qAxis) * qAxis);
    if (plane === 'zy') return fn(Math.floor(x / qAxis) * qAxis, Math.floor(y / step) * step, Math.floor(z / step) * step);
    return fn(Math.floor(x / step) * step, Math.floor(y / qAxis) * qAxis, Math.floor(z / step) * step);
  };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = MAT_ASHLAR) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_TIMBER) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => {
    if (col === 0) {
      const side = face === 'left' || face === 'right';
      const sign = face === 'left' || face === 'rear' ? -1 : 1;
      const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
      const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
      g.clearBox(
        Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
        Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2]),
      );
      return;
    }
    raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
  };
}

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function makePalette() {
  return {
    riverStoneXY: orthoPaint('ashlar', 0x4f5754, 'xy', { courseH: 8, blockW: 16, step: 2 }),
    riverStoneZY: orthoPaint('ashlar', 0x4f5754, 'zy', { courseH: 8, blockW: 16, step: 2 }),
    riverStoneXZ: orthoPaint('ashlar', 0x555d5a, 'xz', { blockW: 12, blockD: 12, step: 2 }),
    riverStoneFlat: 0x4f5754,
    darkBasalt: 0x3b4240,
    mossStoneXY: orthoPaint('ashlar', 0x4a6e52, 'xy', { courseH: 8, blockW: 16, step: 2 }),
    mossStoneFlat: 0x4a6e52,
    quoinStoneXY: orthoPaint('ashlar', 0x7a8580, 'xy', { courseH: 6, blockW: 12, step: 2 }),
    quoinStoneFlat: 0x7a8580,
    plasterWarmXY: orthoPaint('plaster', 0xded3be, 'xy', { variance: 0.055, step: 4 }),
    plasterWarmZY: orthoPaint('plaster', 0xded3be, 'zy', { variance: 0.055, step: 4 }),
    plasterFlat: 0xded3be,
    cedarDarkFlat: 0x543a29,
    cedarWarmFlat: 0x7c5438,
    cedarLightFlat: 0xb8966e,
    cedarFloorXZ: orthoPaint('timber', 0xb08e66, 'xz', { step: 4 }),
    shutterTealFlat: 0x3f5e54,
    tatamiMat: 0xb3a56e,
    roofTile: 0x36434a,
    roofTileAlt: 0x475861,
    roofTileShade: 0x2c373d,
    roofRidge: 0x56686e,
    bronze: 0x9b7a44,
    brassBright: 0xc99c42,
    ironDark: 0x2e343b,
    bamboo: 0x628c4e,
    foliageMain: orthoPaint('plaster', 0x48824e, 'xz', { variance: 0.08, step: 2 }),
    foliageDark: orthoPaint('plaster', 0x2e5933, 'xz', { variance: 0.07, step: 2 }),
    lanternGlow: 0xffc759,
    shojiGlow: 0xf2ca7d,
    hearthEmber: 0xe86b2a,
    towelCream: 0xede5d5,
    towelTeal: 0x385e6b,
    norenIndigo: 0x2f5363,
    norenCream: 0xede5d5,
    bannerRed: 0x8c3b2b,
  };
}

function addHangingLantern(g, cx, topY, cz, P) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, P.bronze, MAT_METAL);
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, P.cedarDarkFlat, MAT_TIMBER);
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 5, cz + 2, P.lanternGlow, MAT_LAMP);
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 10, cz + dz, cx + dx, topY - 5, cz + dz, P.cedarDarkFlat, MAT_TIMBER);
    }
  }
  clampBox(g, cx - 2, topY - 11, cz - 2, cx + 2, topY - 11, cz + 2, P.bronze, MAT_METAL);
  clampBox(g, cx, topY - 13, cz, cx, topY - 12, cz, P.brassBright, MAT_BRASS);
}

function addBannerMount(g, face, plane, uCenter, rodY, halfW, outD, P) {
  const wf = semanticWallFrame(g, face, plane, MAT_IRON);
  wf(uCenter - halfW + 1, rodY - 1, 0, uCenter - halfW + 2, rodY + 1, outD, P.ironDark, MAT_IRON);
  wf(uCenter + halfW - 2, rodY - 1, 0, uCenter + halfW - 1, rodY + 1, outD, P.ironDark, MAT_IRON);
  wf(uCenter - halfW - 1, rodY, outD, uCenter + halfW + 1, rodY + 1, outD + 1, P.ironDark, MAT_IRON);
  for (const frac of [-0.4, 0, 0.4]) {
    const cu = Math.round(uCenter + frac * (halfW * 2));
    wf(cu - 1, rodY, outD, cu + 1, rodY + 1, outD + 1, P.brassBright, MAT_BRASS);
  }
}

function addShojiWindowBay(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  // 1. Outer projecting cedar frame & flanking slatted shutters (amado) FIRST
  stamp(u0 - 2, vBase - 2, -2, u1 + 2, vBase - 1, 3, P.cedarDarkFlat, MAT_TIMBER);
  stamp(u0 - 1, vBase - 4, 1, u0 + 1, vBase - 3, 2, P.cedarDarkFlat, MAT_TIMBER);
  stamp(u1 - 1, vBase - 4, 1, u1 + 1, vBase - 3, 2, P.cedarDarkFlat, MAT_TIMBER);
  stamp(u0 - 2, v1 + 1, -2, u1 + 2, v1 + 3, 3, P.cedarDarkFlat, MAT_TIMBER);
  stamp(u0 - 2, vBase, -1, u0 - 1, v1, 2, P.cedarDarkFlat, MAT_TIMBER);
  stamp(u1 + 1, vBase, -1, u1 + 2, v1, 2, P.cedarDarkFlat, MAT_TIMBER);

  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 6 : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 6;
    stamp(su0, vBase, 0, su1, v1, 2, P.shutterTealFlat, MAT_TIMBER);
    for (let v = vBase + 3; v <= v1 - 2; v += 5) {
      stamp(su0, v, 2, su1, v, 3, P.cedarWarmFlat, MAT_TIMBER);
    }
  }

  // 2. Carve full unobstructed cavity AFTER frame (d = -6..+2)
  const c0 = side ? [plane + sign * -6, vBase, u0] : [u0, vBase, plane + sign * -6];
  const c1 = side ? [plane + sign * 2, v1, u1] : [u1, v1, plane + sign * 2];
  g.clearBox(
    Math.min(c0[0], c1[0]), Math.min(c0[1], c1[1]), Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]), Math.max(c0[1], c1[1]), Math.max(c0[2], c1[2]),
  );

  // 3. Recessed warm shoji inner glow strip strictly deep at d = -5 (clear of glass at d = -3)
  stamp(u0 + 1, vBase + 1, -5, u1 - 1, v1 - 1, -5, P.shojiGlow, MAT_LAMP);

  // 4. Exterior kumiko cedar lattice mullions strictly at outer face d = 0..1 (clear of glass at d = -3)
  for (let u = u0 + 4; u <= u1 - 4; u += 4) {
    stamp(u, vBase, 0, u, v1, 1, P.cedarLightFlat, MAT_TIMBER);
  }
  for (let v = vBase + 6; v <= v1 - 5; v += 6) {
    stamp(u0, v, 0, u1, v, 1, P.cedarLightFlat, MAT_TIMBER);
  }

  // 5. Register translucent shoji glass cleanly in empty reveal at d = -3.0 (0% occlusion on all 4 faces)
  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: vBase + height * 0.5 + 0.5,
    d: -3.0,
    size: [r4((halfW * 2 - 1) * VOXEL_SIZE), r4((height - 1) * VOXEL_SIZE)],
    tint: 0xf5d28a,
    opacity: 0.42,
  });
}

// Separable canonical-material kinetic submeshes
function buildCedarDoorSubGrid(P) {
  const sg = new VoxelCraftGrid(3, 38, 16, { voxelSizeMeters: VOXEL_SIZE });
  sg.box(0, 0, 0, 2, 37, 15, P.cedarLightFlat, MAT_TIMBER);
  sg.box(0, 0, 0, 2, 2, 15, P.cedarDarkFlat, MAT_TIMBER);
  sg.box(0, 35, 0, 2, 37, 15, P.cedarDarkFlat, MAT_TIMBER);
  sg.box(0, 17, 0, 2, 19, 15, P.cedarDarkFlat, MAT_TIMBER);
  sg.box(0, 8, 1, 2, 10, 4, P.ironDark, MAT_IRON);
  sg.box(0, 27, 1, 2, 29, 4, P.ironDark, MAT_IRON);
  sg.box(0, 18, 12, 2, 20, 13, P.brassBright, MAT_BRASS);
  return sg;
}

function buildSpoutShishiSubGrid(P) {
  const sg = new VoxelCraftGrid(3, 3, 7, { voxelSizeMeters: VOXEL_SIZE });
  sg.box(0, 0, 0, 2, 2, 6, P.bamboo, MAT_TIMBER);
  sg.clearBox(1, 2, 2, 1, 2, 6);
  sg.box(0, 0, 2, 2, 1, 3, P.brassBright, MAT_BRASS);
  return sg;
}

function buildRidgeVaneSubGrid(P) {
  const sg = new VoxelCraftGrid(12, 8, 4, { voxelSizeMeters: VOXEL_SIZE });
  sg.box(5, 0, 1, 6, 7, 2, P.roofRidge, MAT_METAL);
  sg.box(1, 4, 1, 10, 5, 2, P.brassBright, MAT_BRASS);
  sg.box(9, 3, 1, 11, 6, 2, P.bronze, MAT_BRASS);
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, pivotMeters, voxelOffset, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    pivotOrigin: 'center',
  });
  const [px, py, pz] = pivotMeters;
  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += px;
      pos[i + 1] += py;
      pos[i + 2] += pz;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.x += px;
      buf.bounds.min.y += py;
      buf.bounds.min.z += pz;
      buf.bounds.max.x += px;
      buf.bounds.max.y += py;
      buf.bounds.max.z += pz;
    }
  }
  const childGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: nodeName,
    position: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    buffers: subHandle.object3D?.buffers ?? [],
    bounds: subHandle.bounds,
    children: subHandle.object3D?.children ?? [],
    userData: { kineticNode: nodeName, pivot: pivotMeters },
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

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx?.lodLevel ?? ctx?.lod ?? 0 };
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const P = makePalette();

  const { a, b, c, d, grade, plate } = facadePlan;
  const front = semanticWallFrame(g, 'front', d, MAT_TIMBER);
  const rear = semanticWallFrame(g, 'rear', c, MAT_TIMBER);
  const left = semanticWallFrame(g, 'left', a, MAT_TIMBER);
  const right = semanticWallFrame(g, 'right', b, MAT_TIMBER);
  const frontStone = semanticWallFrame(g, 'front', d, MAT_ASHLAR);
  const rearStone = semanticWallFrame(g, 'rear', c, MAT_ASHLAR);
  const leftStone = semanticWallFrame(g, 'left', a, MAT_ASHLAR);
  const rightStone = semanticWallFrame(g, 'right', b, MAT_ASHLAR);

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. SOLID GROUNDED FOUNDATION (y = 0..grade) & THERMAL COURTYARD DECK
  // =========================================================================
  clampBox(g, a - 4, 0, c - 4, b + 4, 3, d + 4, P.darkBasalt, MAT_STONE);
  clampBox(g, a - 2, 4, c - 2, b + 2, grade, d + 2, P.riverStoneXZ, MAT_STONE);
  clampBox(g, a - 2, 4, c - 2, b + 2, grade, c, P.riverStoneXY, MAT_STONE);
  clampBox(g, a - 2, 4, d, b + 2, grade, d + 2, P.riverStoneXY, MAT_STONE);
  clampBox(g, a - 2, 4, c - 2, a, grade, d + 2, P.riverStoneZY, MAT_STONE);

  for (let x = a - 3; x <= b + 3; x += 8) {
    clampBox(g, x, 2, c - 3, x + 3, 5, c - 2, P.mossStoneXY, MAT_STONE);
    clampBox(g, x, 2, d + 2, x + 3, 5, d + 3, P.mossStoneXY, MAT_STONE);
  }
  for (let z = c - 3; z <= d + 3; z += 8) {
    clampBox(g, a - 3, 2, z, a - 2, 5, z + 3, P.mossStoneFlat, MAT_STONE);
  }

  // Front entrance porch terrace & stepped stone stairs (z = 158..194)
  clampBox(g, 34, 0, d + 1, 130, grade, 184, P.riverStoneXY, MAT_STONE);
  clampBox(g, 32, 0, d + 1, 132, 3, 186, P.darkBasalt, MAT_STONE);
  clampBox(g, 56, 0, 185, 108, 7, 188, P.quoinStoneFlat, MAT_ASHLAR);
  clampBox(g, 56, 0, 189, 108, 4, 191, P.quoinStoneFlat, MAT_ASHLAR);
  clampBox(g, 56, 0, 192, 108, 2, 194, P.riverStoneFlat, MAT_STONE);
  clampBox(g, 38, grade, d + 1, 126, grade, 182, P.cedarFloorXZ, MAT_TIMBER);

  // East open-air thermal bath courtyard stone foundation (x = 149..214, z = 24..160)
  clampBox(g, b + 1, 0, 24, 214, 3, 160, P.darkBasalt, MAT_STONE);
  clampBox(g, b + 1, 4, 26, 212, grade, 158, P.riverStoneXZ, MAT_STONE);
  for (let x = 152; x <= 204; x += 10) {
    for (let z = 30; z <= 148; z += 10) {
      clampBox(g, x, grade, z, x + 7, grade, z + 7, (x + z) % 20 === 0 ? P.quoinStoneFlat : P.riverStoneFlat, MAT_ASHLAR);
    }
  }

  // =========================================================================
  // 2. MAIN 2-STORY INN SHELL (1F STONE-AND-CEDAR + 2F PLASTER-AND-TIMBER)
  // =========================================================================
  const wallT = 5;
  clampBox(g, a, grade + 1, d - wallT, b, 22, d, P.riverStoneXY, MAT_ASHLAR);
  clampBox(g, a, 23, d - wallT, b, FLOOR2_Y - 1, d, P.plasterWarmXY, MAT_PLASTER);
  clampBox(g, a, grade + 1, c, b, 22, c + wallT, P.riverStoneXY, MAT_ASHLAR);
  clampBox(g, a, 23, c, b, FLOOR2_Y - 1, c + wallT, P.plasterWarmXY, MAT_PLASTER);
  clampBox(g, a, grade + 1, c, a + wallT, 22, d, P.riverStoneZY, MAT_ASHLAR);
  clampBox(g, a, 23, c, a + wallT, FLOOR2_Y - 1, d, P.plasterWarmZY, MAT_PLASTER);
  clampBox(g, b - wallT, grade + 1, c, b, 22, d, P.riverStoneZY, MAT_ASHLAR);
  clampBox(g, b - wallT, 23, c, b, FLOOR2_Y - 1, d, P.plasterWarmZY, MAT_PLASTER);

  // 2F exterior perimeter walls (y = FLOOR2_Y .. plate = 66..108)
  clampBox(g, a, FLOOR2_Y, d - 4, b, plate, d, P.plasterWarmXY, MAT_PLASTER);
  clampBox(g, a, FLOOR2_Y, c, b, plate, c + 4, P.plasterWarmXY, MAT_PLASTER);
  clampBox(g, a, FLOOR2_Y, c, a + 4, plate, d, P.plasterWarmZY, MAT_PLASTER);
  clampBox(g, b - 4, FLOOR2_Y, c, b, plate, d, P.plasterWarmZY, MAT_PLASTER);

  // Interior Floors
  clampBox(g, a + wallT + 1, grade, c + wallT + 1, b - wallT - 1, grade, d - wallT - 1, P.cedarFloorXZ, MAT_TIMBER);
  clampBox(g, 58, grade, 134, 106, grade, d - 1, P.quoinStoneFlat, MAT_ASHLAR);

  // 2F floor slab (y = 64..66) with tatami mat grid & dark cedar framing
  clampBox(g, a + 5, FLOOR2_Y - 2, c + 5, b - 5, FLOOR2_Y - 1, d - 5, P.cedarDarkFlat, MAT_TIMBER);
  clampBox(g, a + 5, FLOOR2_Y, c + 5, b - 5, FLOOR2_Y, d - 5, P.cedarLightFlat, MAT_TIMBER);
  for (let tx = 48; tx <= 132; tx += 18) {
    for (let tz = 34; tz <= 138; tz += 18) {
      clampBox(g, tx + 1, FLOOR2_Y, tz + 1, tx + 15, FLOOR2_Y, tz + 15, P.tatamiMat, MAT_THATCH);
    }
  }
  g.clearBox(23, FLOOR2_Y - 2, 42, 42, FLOOR2_Y + 1, 98);

  // Exposed structural ceiling joists inside 1F & 2F
  for (let z = 38; z <= 144; z += 18) {
    clampBox(g, a + 5, FLOOR2_Y - 3, z, b - 5, FLOOR2_Y - 2, z + 2, P.cedarDarkFlat, MAT_TIMBER);
    clampBox(g, a + 5, plate - 3, z, b - 5, plate - 1, z + 2, P.cedarDarkFlat, MAT_TIMBER);
  }
  g.clearBox(23, FLOOR2_Y - 4, 42, 42, FLOOR2_Y, 98);

  // =========================================================================
  // 3. FOUR-SIDE ARCHITECTURAL RELIEF (PIERS, HALF-TIMBERING, WINDOWS, DOORS)
  // =========================================================================
  for (const [fSt, fTm, uList] of [
    [frontStone, front, [a + 3, b - 3]],
    [rearStone, rear, [a + 3, b - 3]],
    [leftStone, left, [c + 3, d - 3]],
    [rightStone, right, [c + 3, d - 3]],
  ]) {
    for (const u of uList) {
      steppedPier(fSt, { center: u, base: grade, spring: 26, half: 3, stone: P.quoinStoneFlat, trim: P.riverStoneFlat });
      fTm(u - 2, 26, 0, u + 2, plate, 3, P.cedarDarkFlat, MAT_TIMBER);
    }
  }

  for (const [f, uMin, uMax] of [
    [front, a, b],
    [rear, a, b],
    [left, c, d],
    [right, c, d],
  ]) {
    f(uMin, 21, 0, uMax, 23, 2, P.quoinStoneFlat, MAT_ASHLAR);
    f(uMin, 63, 0, uMax, 67, 3, P.cedarDarkFlat, MAT_TIMBER);
    f(uMin, 102, 0, uMax, 107, 3, P.cedarDarkFlat, MAT_TIMBER);
    for (let u = uMin + 8; u <= uMax - 8; u += 10) {
      f(u, 24, 1, u + 1, 62, 2, P.cedarWarmFlat, MAT_TIMBER);
    }
    for (let u = uMin + 12; u <= uMax - 12; u += 16) {
      f(u - 1, 68, 0, u + 1, 101, 2, P.cedarDarkFlat, MAT_TIMBER);
    }
    f(uMin + 2, 84, 1, uMax - 2, 85, 2, P.cedarWarmFlat, MAT_TIMBER);
    for (let u = uMin + 8; u <= uMax - 8; u += 10) {
      f(u, 98, 1, u + 1, 101, 4, P.cedarWarmFlat, MAT_TIMBER);
    }
  }

  // --- FRONT FACADE (South, z = d = 158): Main Portal, Shoji Bays, 2F Balcony ---
  front(56, 11, -2, 59, 63, 3, P.cedarDarkFlat, MAT_TIMBER);
  front(105, 11, -2, 108, 63, 3, P.cedarDarkFlat, MAT_TIMBER);
  front(55, 63, -2, 109, 66, 4, P.cedarDarkFlat, MAT_TIMBER);
  archRing(front, { center: 82, spring: 56, radius: 14, thickness: 3, depth: 3, stone: P.cedarWarmFlat, joint: P.cedarDarkFlat, key: P.bronze });
  g.clearBox(60, 11, d - 8, 104, 62, d + 6);

  addShojiWindowBay(g, front, 'front', d, 36, 26, 9, 24, P, glassSpecs);
  addShojiWindowBay(g, front, 'front', d, 128, 26, 9, 24, P, glassSpecs);

  // Front 2F cantilevered cedar balcony (z = d+1..d+12, x = 28..136, y = 66..81)
  clampBox(g, 28, 65, d + 1, 136, 66, d + 12, P.cedarLightFlat, MAT_TIMBER);
  for (const x of [32, 44, 56, 108, 120, 132]) {
    clampBox(g, x, 61, d + 1, x + 2, 64, d + 10, P.cedarDarkFlat, MAT_TIMBER);
    clampBox(g, x, 57, d + 1, x + 2, 60, d + 5, P.cedarDarkFlat, MAT_TIMBER);
  }
  clampBox(g, 28, 80, d + 11, 136, 81, d + 12, P.cedarDarkFlat, MAT_TIMBER);
  clampBox(g, 28, 69, d + 11, 136, 70, d + 12, P.cedarWarmFlat, MAT_TIMBER);
  for (let x = 30; x <= 134; x += 6) {
    clampBox(g, x, 67, d + 11, x + 1, 80, d + 12, x % 18 === 0 ? P.cedarDarkFlat : P.cedarWarmFlat, MAT_TIMBER);
  }
  clampBox(g, 28, 67, d + 1, 29, 81, d + 12, P.cedarDarkFlat, MAT_TIMBER);
  clampBox(g, 135, 67, d + 1, 136, 81, d + 12, P.cedarDarkFlat, MAT_TIMBER);

  // Front 2F balcony doorway + flanking 2F shoji windows (centered cleanly for corner pier banners)
  g.clearBox(70, 67, d - 6, 93, 100, d + 4);
  front(68, 67, -2, 69, 101, 2, P.cedarDarkFlat, MAT_TIMBER);
  front(94, 67, -2, 95, 101, 2, P.cedarDarkFlat, MAT_TIMBER);
  front(67, 101, -2, 96, 103, 3, P.cedarDarkFlat, MAT_TIMBER);
  addShojiWindowBay(g, front, 'front', d, 46, 72, 8, 22, P, glassSpecs);
  addShojiWindowBay(g, front, 'front', d, 118, 72, 8, 22, P, glassSpecs);

  // --- REAR FACADE (North, z = c = 22): Boiler Chimney, Service Door, Shoji Bays ---
  rear(93, 11, -1, 95, 53, 3, P.cedarDarkFlat, MAT_TIMBER);
  rear(120, 11, -1, 122, 53, 3, P.cedarDarkFlat, MAT_TIMBER);
  rear(92, 53, -1, 123, 56, 4, P.cedarDarkFlat, MAT_TIMBER);
  g.clearBox(96, 11, c - 4, 119, 52, c + 7);
  clampBox(g, 90, 56, c - 9, 125, 58, c, P.roofTile, MAT_TILE);
  clampBox(g, 92, 52, c - 7, 94, 55, c - 1, P.cedarDarkFlat, MAT_TIMBER);
  clampBox(g, 121, 52, c - 7, 123, 55, c - 1, P.cedarDarkFlat, MAT_TIMBER);

  addShojiWindowBay(g, rear, 'rear', c, 32, 26, 7, 22, P, glassSpecs);
  addShojiWindowBay(g, rear, 'rear', c, 134, 26, 7, 22, P, glassSpecs);
  addShojiWindowBay(g, rear, 'rear', c, 36, 72, 8, 22, P, glassSpecs);
  addShojiWindowBay(g, rear, 'rear', c, 84, 72, 9, 22, P, glassSpecs);
  addShojiWindowBay(g, rear, 'rear', c, 126, 72, 9, 22, P, glassSpecs);

  // Rear stacked cedar firewood rack under lean-to shelter
  clampBox(g, 122, 0, 12, 144, grade, 21, P.riverStoneFlat, MAT_STONE);
  for (let lx = 124; lx <= 142; lx += 4) {
    clampBox(g, lx, grade + 1, 14, lx + 2, grade + 10, 20, lx % 8 === 0 ? P.cedarWarmFlat : P.cedarLightFlat, MAT_TIMBER);
  }
  clampBox(g, 122, grade + 1, 13, 123, grade + 16, 14, P.cedarDarkFlat, MAT_TIMBER);
  clampBox(g, 143, grade + 1, 13, 144, grade + 16, 14, P.cedarDarkFlat, MAT_TIMBER);
  clampBox(g, 121, grade + 16, 11, 145, grade + 18, 21, P.roofTile, MAT_TILE);

  // --- LEFT FACADE (West, x = a = 16): Stepped Piers, Shoji Windows ---
  for (const zu of [56, 90, 124]) {
    steppedPier(leftStone, { center: zu, base: grade, spring: 26, half: 3, stone: P.quoinStoneFlat, trim: P.riverStoneFlat });
  }
  addShojiWindowBay(g, left, 'left', a, 42, 26, 8, 24, P, glassSpecs);
  addShojiWindowBay(g, left, 'left', a, 74, 26, 8, 24, P, glassSpecs);
  addShojiWindowBay(g, left, 'left', a, 108, 26, 8, 24, P, glassSpecs);
  addShojiWindowBay(g, left, 'left', a, 140, 26, 7, 24, P, glassSpecs);

  addShojiWindowBay(g, left, 'left', a, 42, 72, 8, 22, P, glassSpecs);
  addShojiWindowBay(g, left, 'left', a, 74, 72, 8, 22, P, glassSpecs);
  addShojiWindowBay(g, left, 'left', a, 108, 72, 8, 22, P, glassSpecs);
  addShojiWindowBay(g, left, 'left', a, 140, 72, 7, 22, P, glassSpecs);

  // --- RIGHT FACADE (East, x = b = 148): Courtyard Bath Portal & 2F Overlook Balcony ---
  right(51, 11, -1, 53, 53, 3, P.cedarDarkFlat, MAT_TIMBER);
  right(81, 11, -1, 83, 53, 3, P.cedarDarkFlat, MAT_TIMBER);
  right(50, 53, -1, 84, 56, 4, P.cedarDarkFlat, MAT_TIMBER);
  g.clearBox(b - 7, 11, 54, b + 5, 52, 80);

  addShojiWindowBay(g, right, 'right', b, 38, 26, 7, 22, P, glassSpecs);
  addShojiWindowBay(g, right, 'right', b, 104, 26, 9, 24, P, glassSpecs);
  addShojiWindowBay(g, right, 'right', b, 136, 26, 8, 24, P, glassSpecs);

  // East 2F overlook balcony
  clampBox(g, b + 1, 65, 52, b + 12, 66, 132, P.cedarLightFlat, MAT_TIMBER);
  for (let z = 56; z <= 128; z += 14) {
    clampBox(g, b + 1, 61, z, b + 10, 64, z + 2, P.cedarDarkFlat, MAT_TIMBER);
    clampBox(g, b + 1, 57, z, b + 5, 60, z + 2, P.cedarDarkFlat, MAT_TIMBER);
  }
  clampBox(g, b + 11, 80, 52, b + 12, 81, 132, P.cedarDarkFlat, MAT_TIMBER);
  clampBox(g, b + 11, 69, 52, b + 12, 70, 132, P.cedarWarmFlat, MAT_TIMBER);
  for (let z = 54; z <= 130; z += 6) {
    clampBox(g, b + 11, 67, z, b + 12, 80, z + 1, z % 18 === 0 ? P.cedarDarkFlat : P.cedarWarmFlat, MAT_TIMBER);
  }
  clampBox(g, b + 1, 67, 52, b + 12, 81, 53, P.cedarDarkFlat, MAT_TIMBER);
  clampBox(g, b + 1, 67, 131, b + 12, 81, 132, P.cedarDarkFlat, MAT_TIMBER);

  g.clearBox(b - 6, 67, 78, b + 4, 100, 99);
  right(76, 67, -2, 77, 101, 2, P.cedarDarkFlat, MAT_TIMBER);
  right(100, 67, -2, 101, 101, 2, P.cedarDarkFlat, MAT_TIMBER);
  right(75, 101, -2, 102, 103, 3, P.cedarDarkFlat, MAT_TIMBER);
  addShojiWindowBay(g, right, 'right', b, 46, 72, 8, 22, P, glassSpecs);
  addShojiWindowBay(g, right, 'right', b, 124, 72, 9, 22, P, glassSpecs);

  // =========================================================================
  // 4. TRUE HOLLOW BOILER HEARTH & CHIMNEY FLUE
  // =========================================================================
  clampBox(g, 50, 0, 12, 64, 146, 26, P.riverStoneXY, MAT_STONE);
  clampBox(g, 48, 0, 10, 66, 36, 27, P.riverStoneXY, MAT_STONE);
  for (let y = 12; y <= 140; y += 16) {
    clampBox(g, 49, y, 11, 65, y + 2, 26, P.quoinStoneFlat, MAT_ASHLAR);
  }
  clampBox(g, 48, 146, 10, 66, 148, 28, P.quoinStoneFlat, MAT_ASHLAR);
  for (const dx of [50, 63]) {
    for (const dz of [12, 25]) {
      clampBox(g, dx, 149, dz, dx + 1, 154, dz + 1, P.cedarDarkFlat, MAT_TIMBER);
    }
  }
  clampBox(g, 48, 155, 10, 66, 157, 28, P.roofTile, MAT_TILE);
  clampBox(g, 46, 11, 24, 68, 34, 36, P.riverStoneFlat, MAT_STONE);
  g.clearBox(50, 11, 22, 64, 28, 36);
  clampBox(g, 52, 11, 24, 62, 13, 32, P.hearthEmber, MAT_LAMP);
  clampBox(g, 52, 14, 28, 62, 22, 34, P.bronze, MAT_METAL);
  g.clearBox(54, 16, 16, 60, 154, 22);

  // =========================================================================
  // 5. OPEN-AIR ROCK-RIMMED THERMAL BATH COURTYARD & DRY CLOSED-SHELL POOL
  // =========================================================================
  clampBox(g, b + 1, grade + 1, 26, 212, 23, 30, P.riverStoneXY, MAT_STONE);
  clampBox(g, 208, grade + 1, 26, 212, 23, 158, P.riverStoneZY, MAT_STONE);
  clampBox(g, b + 1, grade + 1, 154, 212, 23, 158, P.riverStoneXY, MAT_STONE);
  for (let z = 32; z <= 150; z += 12) {
    clampBox(g, 211, 14, z, 213, 19, z + 4, P.mossStoneFlat, MAT_STONE);
  }
  for (let x = 154; x <= 206; x += 12) {
    clampBox(g, x, 14, 157, x + 4, 19, 159, P.mossStoneFlat, MAT_STONE);
    clampBox(g, x, 14, 25, x + 4, 19, 27, P.mossStoneFlat, MAT_STONE);
  }

  // Slatted cedar privacy screens (y = 24..56)
  for (let z = 30; z <= 154; z += 5) {
    const isPost = (z - 30) % 20 === 0;
    clampBox(g, isPost ? 208 : 209, 24, z, isPost ? 212 : 211, 56, z + (isPost ? 2 : 1), isPost ? P.cedarDarkFlat : P.cedarWarmFlat, MAT_TIMBER);
  }
  for (const ry of [25, 40, 55]) {
    clampBox(g, 208, ry, 28, 212, ry + 1, 156, P.cedarDarkFlat, MAT_TIMBER);
  }
  for (let x = 152; x <= 208; x += 5) {
    const isPost = (x - 152) % 20 === 0;
    clampBox(g, x, 24, isPost ? 26 : 27, x + (isPost ? 2 : 1), 56, isPost ? 30 : 29, isPost ? P.cedarDarkFlat : P.cedarWarmFlat, MAT_TIMBER);
    clampBox(g, x, 24, isPost ? 154 : 155, x + (isPost ? 2 : 1), 56, isPost ? 158 : 157, isPost ? P.cedarDarkFlat : P.cedarWarmFlat, MAT_TIMBER);
  }
  for (const ry of [25, 40, 55]) {
    clampBox(g, 150, ry, 26, 212, ry + 1, 30, P.cedarDarkFlat, MAT_TIMBER);
    clampBox(g, 150, ry, 154, 212, ry + 1, 158, P.cedarDarkFlat, MAT_TIMBER);
  }

  // Miniature tiled coping roof atop courtyard privacy walls
  for (let step = 0; step < 5; step += 1) {
    const y = 57 + step;
    const tc = step % 2 === 0 ? P.roofTile : P.roofTileAlt;
    clampBox(g, 205 + step, y, 24, 215 - step, y, 160, tc, MAT_TILE);
    clampBox(g, b + 1, y, 23 + step, 214, y, 33 - step, tc, MAT_TILE);
    clampBox(g, b + 1, y, 151 + step, 214, y, 161 - step, tc, MAT_TILE);
  }
  clampBox(g, 209, 62, 24, 211, 63, 160, P.roofRidge, MAT_METAL);
  clampBox(g, b + 1, 62, 27, 212, 63, 29, P.roofRidge, MAT_METAL);
  clampBox(g, b + 1, 62, 155, 212, 63, 157, P.roofRidge, MAT_METAL);

  // --- DRY CLOSED-SHELL CARVED STONE THERMAL POOL CAVITY (ZERO static water voxels!) ---
  clampBox(g, 162, 0, 48, 200, 16, 134, P.riverStoneFlat, MAT_STONE);
  const boulders = [
    [164, 15, 50, 4, 4, 5],
    [164, 15, 72, 3, 3, 6],
    [164, 15, 114, 4, 4, 6],
    [166, 15, 132, 5, 4, 4],
    [182, 16, 132, 8, 4, 4],
    [198, 16, 126, 4, 5, 6],
    [198, 16, 98, 4, 5, 8],
    [198, 16, 70, 4, 6, 8],
    [196, 18, 50, 6, 7, 5],
    [182, 19, 48, 9, 8, 4],
  ];
  for (const [bx, by, bz, rx, ry, rz] of boulders) {
    g.ellipsoid(bx, by, bz, rx, ry, rz, (bx + bz) % 2 === 0 ? P.mossStoneFlat : P.riverStoneFlat, MAT_STONE);
  }
  clampBox(g, 160, 11, 84, 167, 13, 98, P.quoinStoneFlat, MAT_ASHLAR);
  clampBox(g, 166, 0, 52, 196, 3, 130, P.darkBasalt, MAT_STONE);
  // Carve 100% CLEAN, DRY, EMPTY thermal pool cavity (x = 168..194, y = 4..15, z = 54..128)
  g.clearBox(168, 4, 54, 194, 56, 128);

  // Bamboo & carved stone water-spout frame (kinetic shishi-odoshi bamboo spout mounts here)
  g.ellipsoid(182, 18, 42, 10, 9, 6, P.riverStoneFlat, MAT_STONE);
  g.ellipsoid(190, 22, 40, 7, 10, 5, P.mossStoneFlat, MAT_STONE);
  g.ellipsoid(174, 16, 41, 6, 6, 5, P.mossStoneFlat, MAT_STONE);
  clampBox(g, 179, 14, 50, 179, 25, 50, P.bamboo, MAT_TIMBER);
  clampBox(g, 185, 14, 50, 185, 25, 50, P.bamboo, MAT_TIMBER);
  clampBox(g, 179, 20, 50, 185, 21, 50, P.cedarDarkFlat, MAT_TIMBER);
  clampBox(g, 181, 21, 45, 183, 23, 50, P.bamboo, MAT_TIMBER);

  // Courtyard rockery pine shrub & stone yukimi-doro garden lantern
  g.ellipsoid(198, 22, 144, 7, 7, 7, P.foliageDark, MAT_FOLIAGE);
  g.ellipsoid(195, 27, 142, 6, 5, 6, P.foliageMain, MAT_FOLIAGE);
  g.ellipsoid(170, 18, 38, 6, 6, 6, P.foliageMain, MAT_FOLIAGE);

  clampBox(g, 167, 11, 141, 171, 13, 145, P.quoinStoneFlat, MAT_ASHLAR);
  clampBox(g, 168, 14, 142, 170, 19, 144, P.riverStoneFlat, MAT_STONE);
  clampBox(g, 167, 20, 141, 171, 24, 145, P.lanternGlow, MAT_LAMP);
  for (const dx of [167, 171]) {
    for (const dz of [141, 145]) {
      clampBox(g, dx, 20, dz, dx, 24, dz, P.quoinStoneFlat, MAT_ASHLAR);
    }
  }
  clampBox(g, 165, 25, 139, 173, 26, 147, P.quoinStoneFlat, MAT_ASHLAR);
  clampBox(g, 167, 27, 141, 171, 28, 145, P.mossStoneFlat, MAT_STONE);

  for (const bz of [96, 110]) {
    clampBox(g, 155, 11, bz, 159, 14, bz + 4, P.cedarLightFlat, MAT_TIMBER);
    clampBox(g, 156, 15, bz + 5, 158, 17, bz + 7, P.cedarWarmFlat, MAT_TIMBER);
  }

  // =========================================================================
  // 6. WALKABLE INTERIOR FURNISHINGS & CARVED CEDAR STAIRCASE
  // =========================================================================
  const stairSteps = 26;
  for (let i = 0; i < stairSteps; i += 1) {
    const sy = FLOOR1_Y + 1 + Math.round((i * (FLOOR2_Y - FLOOR1_Y)) / stairSteps);
    const sz = 94 - i * 2;
    clampBox(g, 25, sy - 2, sz - 1, 39, sy, sz + 1, P.cedarLightFlat, MAT_TIMBER);
    clampBox(g, 39, sy, sz, 40, sy + 12, sz + 1, P.cedarDarkFlat, MAT_TIMBER);
  }
  clampBox(g, 42, FLOOR2_Y + 1, 42, 43, FLOOR2_Y + 14, 98, P.cedarDarkFlat, MAT_TIMBER);
  g.clearBox(42, FLOOR2_Y + 3, 44, 43, FLOOR2_Y + 11, 96);
  for (let z = 46; z <= 94; z += 6) {
    clampBox(g, 42, FLOOR2_Y + 1, z, 43, FLOOR2_Y + 13, z + 1, P.cedarWarmFlat, MAT_TIMBER);
  }

  // 1F Interior partition screen between Reception Hall and Changing Room
  clampBox(g, 46, 11, 85, 67, 58, 87, P.cedarWarmFlat, MAT_TIMBER);
  clampBox(g, 97, 11, 85, 141, 58, 87, P.cedarWarmFlat, MAT_TIMBER);
  clampBox(g, 67, 52, 85, 97, 58, 87, P.cedarDarkFlat, MAT_TIMBER);

  // 1F Reception counter & desk lantern
  clampBox(g, 26, 11, 114, 48, 26, 118, P.cedarDarkFlat, MAT_TIMBER);
  clampBox(g, 44, 11, 114, 48, 26, 136, P.cedarDarkFlat, MAT_TIMBER);
  clampBox(g, 25, 27, 113, 49, 28, 119, P.cedarLightFlat, MAT_TIMBER);
  clampBox(g, 43, 27, 113, 49, 28, 137, P.cedarLightFlat, MAT_TIMBER);
  clampBox(g, 45, 29, 124, 47, 34, 126, P.lanternGlow, MAT_LAMP);

  // 1F Changing room wooden robe cubbies & folded towel shelf
  clampBox(g, 76, 11, 29, 134, 42, 35, P.cedarWarmFlat, MAT_TIMBER);
  g.clearBox(78, 14, 31, 132, 39, 35);
  for (let sx = 78; sx <= 130; sx += 10) {
    clampBox(g, sx, 14, 30, sx + 1, 40, 35, P.cedarDarkFlat, MAT_TIMBER);
    clampBox(g, sx + 3, 20, 31, sx + 7, 23, 34, sx % 20 === 8 ? P.towelCream : P.towelTeal, MAT_SILK);
    clampBox(g, sx + 3, 30, 31, sx + 7, 33, 34, P.towelCream, MAT_SILK);
  }
  for (const sy of [19, 29]) {
    clampBox(g, 77, sy, 30, 133, sy, 35, P.cedarLightFlat, MAT_TIMBER);
  }
  clampBox(g, 88, 11, 50, 120, 18, 56, P.cedarLightFlat, MAT_TIMBER);

  // 2F Guest tatami gallery low cedar tea tables & floor cushions
  for (const [tx, tz] of [[68, 54], [114, 54], [112, 114]]) {
    clampBox(g, tx - 8, FLOOR2_Y + 1, tz - 6, tx + 8, FLOOR2_Y + 6, tz + 6, P.cedarDarkFlat, MAT_TIMBER);
    clampBox(g, tx - 9, FLOOR2_Y + 7, tz - 7, tx + 9, FLOOR2_Y + 8, tz + 7, P.cedarWarmFlat, MAT_TIMBER);
    clampBox(g, tx - 14, FLOOR2_Y + 1, tz - 3, tx - 10, FLOOR2_Y + 3, tz + 3, P.towelTeal, MAT_SILK);
    clampBox(g, tx + 10, FLOOR2_Y + 1, tz - 3, tx + 14, FLOOR2_Y + 3, tz + 3, P.towelTeal, MAT_SILK);
    clampBox(g, tx - 1, FLOOR2_Y + 9, tz - 1, tx + 1, FLOOR2_Y + 11, tz + 1, P.bronze, MAT_METAL);
  }

  // =========================================================================
  // 7. FRONT ENTRY PORCH CANOPY, TIERED OVERHANGING EAVES & HIPPED ROOF
  // =========================================================================
  for (const px of [38, 60, 104, 126]) {
    clampBox(g, px - 2, grade + 1, 179, px + 2, grade + 5, 183, P.quoinStoneFlat, MAT_ASHLAR);
    clampBox(g, px - 1, grade + 6, 180, px + 1, 61, 182, P.cedarDarkFlat, MAT_TIMBER);
    clampBox(g, px - 3, 57, 178, px + 3, 60, 184, P.cedarWarmFlat, MAT_TIMBER);
  }
  clampBox(g, 36, 60, 180, 128, 63, 182, P.cedarDarkFlat, MAT_TIMBER);
  clampBox(g, 60, 58, 181, 104, 59, 182, P.bamboo, MAT_TIMBER);

  addHangingLantern(g, 50, 60, 181, P);
  addHangingLantern(g, 114, 60, 181, P);
  addHangingLantern(g, b + 6, 54, 67, P);

  for (let step = 0; step <= 8; step += 1) {
    const y = 63 + step;
    const zMax = 190 - step * 3;
    const x0 = 30 + step;
    const x1 = 134 - step;
    if (zMax >= d + 2 && x0 <= x1) {
      clampBox(g, x0, y, d + 2, x1, y + 1, zMax, step % 2 === 0 ? P.roofTile : P.roofTileAlt, MAT_TILE);
    }
  }
  for (let rx = 34; rx <= 130; rx += 8) {
    clampBox(g, rx, 63, d + 5, rx + 1, 63, 188, P.cedarWarmFlat, MAT_TIMBER);
  }

  // Tiered intermediate eave skirt
  for (let step = 0; step < 7; step += 1) {
    const y = 58 + step;
    const out = 8 - step;
    const tc = step % 2 === 0 ? P.roofTile : P.roofTileAlt;
    clampBox(g, a - out, y, c - out, a, y + 1, d + out, tc, MAT_TILE);
    clampBox(g, a - out, y, c - out, 48, y + 1, c, tc, MAT_TILE);
    clampBox(g, 66, y, c - out, b + out, y + 1, c, tc, MAT_TILE);
    clampBox(g, b, y, c - out, b + out, y + 1, 51, tc, MAT_TILE);
    clampBox(g, b, y, 133, b + out, y + 1, d + out, tc, MAT_TILE);
  }
  for (let rz = c - 4; rz <= d + 4; rz += 8) {
    clampBox(g, a - 7, 57, rz, a - 1, 57, rz + 1, P.cedarWarmFlat, MAT_TIMBER);
  }
  for (let rx = a - 4; rx <= b + 4; rx += 8) {
    if (rx >= 48 && rx <= 66) continue;
    clampBox(g, rx, 57, c - 7, rx + 1, 57, c - 1, P.cedarWarmFlat, MAT_TIMBER);
  }

  // Upper main deep overhanging hipped roof (y = 104..152)
  const rX0 = a - 12; // 4
  const rX1 = b + 12; // 160
  const rZ0 = c - 12; // 10
  const rZ1 = d + 12; // 170
  const roofCz = (rZ0 + rZ1) * 0.5; // 90

  for (let x = rX0 + 4; x <= rX1 - 4; x += 8) {
    clampBox(g, x, 104, rZ0 + 1, x + 1, 105, c, P.cedarWarmFlat, MAT_TIMBER);
    clampBox(g, x, 104, d, x + 1, 105, rZ1 - 1, P.cedarWarmFlat, MAT_TIMBER);
  }
  for (let z = rZ0 + 4; z <= rZ1 - 4; z += 8) {
    clampBox(g, rX0 + 1, 104, z, a, 105, z + 1, P.cedarWarmFlat, MAT_TIMBER);
    clampBox(g, b, 104, z, rX1 - 1, 105, z + 1, P.cedarWarmFlat, MAT_TIMBER);
  }
  clampBox(g, rX0, 105, rZ0, rX1, 106, rZ0 + 1, P.cedarDarkFlat, MAT_TIMBER);
  clampBox(g, rX0, 105, rZ1 - 1, rX1, 106, rZ1, P.cedarDarkFlat, MAT_TIMBER);
  clampBox(g, rX0, 105, rZ0, rX0 + 1, 106, rZ1, P.cedarDarkFlat, MAT_TIMBER);
  clampBox(g, rX1 - 1, 105, rZ0, rX1, 106, rZ1, P.cedarDarkFlat, MAT_TIMBER);

  const roofLayers = 19;
  for (let i = 0; i < roofLayers; i += 1) {
    const y0 = 106 + i * 2;
    const y1 = y0 + 1;
    const frac = i / (roofLayers - 1);
    const insetZ = Math.round(78 * Math.pow(frac, 0.88));
    const insetX = Math.round(54 * Math.pow(frac, 0.88));
    const lx0 = rX0 + insetX;
    const lx1 = rX1 - insetX;
    const lz0 = rZ0 + insetZ;
    const lz1 = rZ1 - insetZ;
    if (lx0 > lx1 || lz0 > lz1) continue;
    const col = i % 3 === 0 ? P.roofTileAlt : i % 3 === 1 ? P.roofTile : P.roofTileShade;
    if (i < roofLayers - 2) {
      const band = 5;
      clampBox(g, lx0, y0, lz0, lx1, y1, Math.min(lz1, lz0 + band), col, MAT_TILE);
      clampBox(g, lx0, y0, Math.max(lz0, lz1 - band), lx1, y1, lz1, col, MAT_TILE);
      clampBox(g, lx0, y0, lz0, Math.min(lx1, lx0 + band), y1, lz1, col, MAT_TILE);
      clampBox(g, Math.max(lx0, lx1 - band), y0, lz0, lx1, y1, lz1, col, MAT_TILE);
    } else {
      clampBox(g, lx0, y0, lz0, lx1, y1, lz1, col, MAT_TILE);
    }
  }

  for (const cxTip of [rX0, rX1 - 5]) {
    for (const czTip of [rZ0, rZ1 - 5]) {
      clampBox(g, cxTip, 107, czTip, cxTip + 5, 108, czTip + 5, P.roofTileAlt, MAT_TILE);
      clampBox(g, cxTip + (cxTip === rX0 ? 0 : 3), 109, czTip + (czTip === rZ0 ? 0 : 3), cxTip + (cxTip === rX0 ? 2 : 5), 110, czTip + (czTip === rZ0 ? 2 : 5), P.bronze, MAT_METAL);
    }
  }

  clampBox(g, 54, 144, roofCz - 2, 110, 147, roofCz + 2, P.roofRidge, MAT_METAL);
  clampBox(g, 52, 148, roofCz - 1, 112, 149, roofCz + 1, P.bronze, MAT_BRASS);
  for (const fx of [51, 113]) {
    clampBox(g, fx - 1, 146, roofCz - 2, fx + 1, 153, roofCz + 2, P.roofRidge, MAT_METAL);
    clampBox(g, fx, 152, roofCz - 1, fx, 154, roofCz + 1, P.bronze, MAT_BRASS);
  }

  // Central louvered steam-vent cupola / roof lantern (kinetic ridge vane mounts atop y = 152)
  clampBox(g, 70, 136, 80, 94, 145, 100, P.cedarDarkFlat, MAT_TIMBER);
  g.clearBox(73, 138, 83, 91, 144, 97);
  clampBox(g, 74, 139, 84, 90, 143, 96, P.lanternGlow, MAT_LAMP);
  for (let cx = 72; cx <= 92; cx += 4) {
    clampBox(g, cx, 138, 80, cx + 1, 144, 81, P.cedarWarmFlat, MAT_TIMBER);
    clampBox(g, cx, 138, 99, cx + 1, 144, 100, P.cedarWarmFlat, MAT_TIMBER);
  }
  for (let cz = 82; cz <= 98; cz += 4) {
    clampBox(g, 70, 138, cz, 71, 144, cz + 1, P.cedarWarmFlat, MAT_TIMBER);
    clampBox(g, 93, 138, cz, 94, 144, cz + 1, P.cedarWarmFlat, MAT_TIMBER);
  }
  for (let step = 0; step < 5; step += 1) {
    clampBox(g, 66 + step * 2, 146 + step, 76 + step * 2, 98 - step * 2, 146 + step, 104 - step * 2, P.roofTile, MAT_TILE);
  }
  clampBox(g, 80, 151, 88, 84, 152, 92, P.bronze, MAT_BRASS);

  // Re-assert clear main portal, hollow chimney flue, and clean dry pool cavity
  g.clearBox(60, 11, 152, 104, 62, 162);
  g.clearBox(54, 16, 16, 60, 154, 22);
  g.clearBox(168, 4, 54, 194, 56, 128);

  // =========================================================================
  // 8. WELCOME NOREN CURTAINS (`kind: 'awning'`) & SOLID-PIER BANNERS (0.00 GAP)
  // =========================================================================
  // 4 Front porch entrance noren curtains with brass suspension collars at t = -0.4, 0, +0.4
  const norenH = 0.625; // 10 vox -> hangs y = 48..58 (clearance 2.375m above plinth)
  const norenHalfVox = (norenH * 0.5) / VOXEL_SIZE;
  for (const [idx, nx] of [67, 77, 87, 97].entries()) {
    for (const frac of [-0.4, 0, 0.4]) {
      const cu = Math.round(nx + frac * 9);
      clampBox(g, cu - 1, 58, 181, cu + 1, 59, 182, P.brassBright, MAT_BRASS);
    }
    clothSpecs.push({
      kind: 'awning',
      pos: [nx + 0.5, 58.5 - norenHalfVox, 182.5],
      size: [0.5625, norenH],
      rotation: [0, 0, 0],
      tint: idx % 2 === 0 ? P.norenIndigo : P.norenCream,
      pin: 'top',
      amplitude: 0.045,
    });
  }

  // East courtyard bath-portal noren valance (`kind: 'awning'`) with brass collars
  const eastRodY = 53;
  const eastNorenH = 0.5625; // 9 vox
  const eastHalfVox = (eastNorenH * 0.5) / VOXEL_SIZE;
  clampBox(g, b + 1, eastRodY, 56, b + 3, eastRodY + 1, 78, P.ironDark, MAT_IRON);
  for (const frac of [-0.4, 0, 0.4]) {
    const cz = Math.round(67 + frac * 18);
    clampBox(g, b + 2, eastRodY, cz - 1, b + 3, eastRodY + 1, cz + 1, P.brassBright, MAT_BRASS);
  }
  clothSpecs.push({
    kind: 'awning',
    pos: [b + 3.5, eastRodY + 0.5 - eastHalfVox, 67.5],
    size: [1.125, eastNorenH],
    rotation: [0, Math.PI * 0.5, 0],
    tint: P.norenIndigo,
    pin: 'top',
    amplitude: 0.045,
  });

  // 2 Solid-pier 2F front-corner bathhouse banners (strictly clear of windows, shutters, and balcony)
  const banH = 1.25; // 20 vox
  const banHalfVox = (banH * 0.5) / VOXEL_SIZE;
  for (const [bx, tint] of [[21, P.bannerRed], [143, P.towelTeal]]) {
    const rodY = 98;
    addBannerMount(g, 'front', d, bx, rodY, 4, 3, P);
    clothSpecs.push({
      pos: [bx + 0.5, rodY + 0.5 - banHalfVox, d + 3.5],
      size: [0.5, banH],
      rotation: [0, 0, 0],
      tint,
      pin: 'top',
      amplitude: 0.055,
    });
  }

  // =========================================================================
  // 9. LOCAL WORLD-SPACE MAPPING & SEPARABLE KINETIC CHILD SUBMESHES
  // =========================================================================
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (x, y, z) => Object.freeze([
    r4((x - cx) * VOXEL_SIZE),
    r4((y - minVY) * VOXEL_SIZE),
    r4((z - cz) * VOXEL_SIZE),
  ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
      const rotY = gs.face === 'front' ? 0 : (gs.face === 'rear' ? Math.PI : (gs.face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5));
      return Object.freeze({
        position: local(vx, gs.v, vz),
        rotation: Object.freeze([0, r4(rotY), 0]),
        size: Object.freeze(gs.size),
        tint: gs.tint,
        opacity: gs.opacity,
      });
    }),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) => Object.freeze({
      ...(cs.kind ? { kind: cs.kind } : {}),
      position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
      rotation: Object.freeze(cs.rotation.map((v) => r4(v))),
      size: Object.freeze(cs.size),
      tint: cs.tint,
      pin: cs.pin,
      amplitude: cs.amplitude,
      phase: r3(idx * 0.83),
    })),
  );

  effectiveCtx.inspectGrid?.(g, 'root');
  const handle = finish(idArg || entryId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts,
    fluidContainers,
    fluidSources,
    groundOffsetY: 0,
  });

  // Attach 3 separable canonical-material kinetic child groups
  const doorGrid = buildCedarDoorSubGrid(P);
  const spoutGrid = buildSpoutShishiSubGrid(P);
  const vaneGrid = buildRidgeVaneSubGrid(P);

  // Center each submesh around its exact grid placement
  attachKineticChild(handle, FRONT_DOOR_NODE, doorGrid, local(61.5, FLOOR1_Y + 20, 144), [60, FLOOR1_Y + 1, 136], effectiveCtx);
  attachKineticChild(handle, SPOUT_SHISHI_NODE, spoutGrid, local(182.5, 21.5, 53.5), [181, 20, 50], effectiveCtx);
  attachKineticChild(handle, RIDGE_VANE_NODE, vaneGrid, local(82.5, 155.5, 90.5), [76, 152, 88], effectiveCtx);

  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.atomicSpec = atomicSpec;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.fluidContainers = fluidContainers;
  handle.fluidSources = fluidSources;
  delete handle.waterLayout;
  delete handle.waterFeatures;
  if (handle.object3D && typeof handle.object3D === 'object') {
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }

  return handle;
}

const _S2W6_FLOORS = Object.freeze([0, 1]);
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [13.25, 9.875, 11.5625], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-2.8196, 0, 0], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_common_room', floorId: 0, kind: 'hall', x: -2.4168, z: 0, hx: 2.6182, hz: 4.3938, floorY: 0, ceiling: 3.375 },
        { roomId: 'f0_hearth_kitchen', floorId: 0, kind: 'kitchen', x: 2.6582, z: 0, hx: 2.3768, hz: 4.3938, floorY: 0, ceiling: 3.375 },
      ],
      connectors: [{ id: 'door_plan_primary_f0', kind: 'doorway', from: 'f0_common_room', to: 'f0_hearth_kitchen', points: [[-1.1077, 0, 0], [1.4698, 0, 0]] }],
      targets: [{ id: 'target_f0_common_room', kind: 'room', at: [-2.4168, 0, 0] }, { id: 'target_f0_hearth_kitchen', kind: 'room', at: [2.6582, 0, 0] }],
      parts: [{ id: 'finish_trim', roomId: 'f0_common_room' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_common_room', floorId: 0, kind: 'hall', x: -2.8196, z: 0, hx: 2.2154, hz: 4.3938, floorY: 0, ceiling: 3.375 },
        { roomId: 'f0_hearth_kitchen', floorId: 0, kind: 'kitchen', x: 2.2554, z: 0, hx: 2.7796, hz: 4.3938, floorY: 0, ceiling: 3.375 },
      ],
      connectors: [{ id: 'door_plan_alt_f0', kind: 'doorway', from: 'f0_common_room', to: 'f0_hearth_kitchen', points: [[-1.7119, 0, 0], [0.8656, 0, 0]] }],
      targets: [{ id: 'target_f0_common_room', kind: 'room', at: [-2.8196, 0, 0] }, { id: 'target_f0_hearth_kitchen', kind: 'room', at: [2.2554, 0, 0] }],
      parts: [{ id: 'finish_trim', roomId: 'f0_common_room' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.kineticParts = kineticParts;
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
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
});
