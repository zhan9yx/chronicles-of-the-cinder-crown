/**
 * @file src/content/packs/premises/la09_royal_coaching_inn.js
 * Unified Single Gold Version (Batch L2-Arch #39) — Royal Road Coaching Inn Yard:
 * `c1_prem_royal_road_coaching_inn_yard` (王家大道马厩四合驿栈 / Royal Road Coaching Inn Yard).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `thatch`, `forged_metal`, `iron`,
 *   `brass`, `foliage`, `fabric`, `silk`, `emissive_lamp`).
 * - Orthogonal face-tangent L-wing fieldstone, cobble, warm plaster, oak timber, and
 *   two-tone roof tile courses (`plane: 'xy'|'zy'|'xz'`) preserving high LOD0 craft density
 *   (`<= 335k` verts) with proper LOD1 downsampling (`_buildRoomKitBase(idArg, ctx)` 2-arg
 *   arity, `lod1Verts < lod0Verts`).
 * - Grounded fieldstone plinth (`minY = 0`) & cobbled coaching yard, clear arched inn
 *   and stable portals (`>= 2.2m`), carved 2F timber bracket balcony gallery, north hearth
 *   with TRUE unobstructed hollow vertical flue (zero baked fire/smoke), 100% dry watertight
 *   stone watering trough (`fluidContainers`, zero static water), 20 non-occluded windows
 *   (`+0.5` offset on rear/left faces), and sloped ochre-and-cream striped awnings with
 *   vertical cloth valances (`0.00 vox` pin gap, `0` sanitizer drops/shifts/declips, RGB <= `0xf0`).
 * - Separable compact `VoxelCraftGrid` kinetic spoked carriage-wheel signboard
 *   (`inn_carriage_wheel_sign`, canonical `mode: 'oscillate'`), reconciled 7-socket / 7-port
 *   union (`la09 + p3b`), 2-floor `roomKit`, and frozen 10-field pure-data `frontageSpec`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c1_prem_royal_road_coaching_inn_yard';
export const entryId = id;

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 243; // 15.1875m
const DIM_Y = 179; // 11.1875m
const DIM_Z = 169; // 10.5625m

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_THATCH = 'thatch';
const MAT_FORGED = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_FOLIAGE = 'foliage';
const MAT_FABRIC = 'fabric';
const MAT_SILK = 'silk';
const MAT_LAMP = 'emissive_lamp';

const WHEEL_SIGN_NODE = 'inn_carriage_wheel_sign';

export const facadePlan = Object.freeze({
  a: 18,
  b: 224,
  c: 18,
  d: 144,
  mid: 121,
  grade: 10,
  floor2: 64,
  plate: 112,
  stories: 2,
  floors: 2,
});

// L-wing inner corner coordinates (right/east wing projects forward to z = 144)
const WING_X0 = 136;
const MAIN_Z1 = 102;

const FLOOR1_Y = facadePlan.grade; // 10 -> 0.625m
const FLOOR2_Y = facadePlan.floor2; // 64 -> 4.0m
const PLATE_Y = facadePlan.plate; // 112 -> 7.0m
const CHIMNEY_TOP_Y = 178; // 11.1875m crown

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Occupied footprint spans x = 0..242 (cx = 121.5), z = 0..168 (cz = 84.5), y = 0..178 (minY = 0)
const NOMINAL_CX = DIM_X * 0.5;
const NOMINAL_CZ = DIM_Z * 0.5;
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - NOMINAL_CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  ]);

const SIGN_PIVOT_GRID = [118.5, 84.0, facadePlan.d + 0.5];
const SIGN_PIVOT_NOM = localPos(SIGN_PIVOT_GRID[0], SIGN_PIVOT_GRID[1], SIGN_PIVOT_GRID[2]);

const STABLE_WATERING_TROUGH = Object.freeze({
  id: 'yard_stone_stable_watering_trough',
  kind: 'watering_trough',
  bedY: r4(12 * VOXEL_SIZE),
  lipY: r4(20 * VOXEL_SIZE),
  surfaceY: r4(18.2 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 106, y0: 12, z0: 124, x1: 126, y1: 20, z1: 132 }),
  min: localPos(106, 12, 124),
  max: localPos(127, 20.5, 133),
  liveShaderWater: true,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: STABLE_WATERING_TROUGH.id,
    kind: STABLE_WATERING_TROUGH.kind,
    closedShell: true,
    initialMass: 0,
    capacityL: 720,
    spillRimY: STABLE_WATERING_TROUGH.lipY,
    bedY: STABLE_WATERING_TROUGH.bedY,
    lipY: STABLE_WATERING_TROUGH.lipY,
    surfaceY: STABLE_WATERING_TROUGH.surfaceY,
    boundsVoxels: STABLE_WATERING_TROUGH.boundsVoxels,
    min: STABLE_WATERING_TROUGH.min,
    max: STABLE_WATERING_TROUGH.max,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'yard_stone_stable_watering_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: r4((116.5 - NOMINAL_CX) * VOXEL_SIZE),
          y: STABLE_WATERING_TROUGH.lipY,
          z: r4((128.5 - NOMINAL_CZ) * VOXEL_SIZE),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.48,
      }),
    ]),
  }),
]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: 2,
  walkable: true,
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2_Y - 2 - FLOOR1_Y) * VOXEL_SIZE),
    r3((PLATE_Y - FLOOR2_Y) * VOXEL_SIZE),
  ]),
  door: Object.freeze({
    id: 'main_inn_yard_portal',
    face: 'front',
    x: r4((97 - NOMINAL_CX) * VOXEL_SIZE),
    y: r4(FLOOR1_Y * VOXEL_SIZE),
    z: r4((MAIN_Z1 - NOMINAL_CZ) * VOXEL_SIZE),
    widthM: r3(30 * VOXEL_SIZE),
    heightM: r3(44 * VOXEL_SIZE),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_inn_common_hall',
      name: '一楼驿栈食肆大堂',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 218, y0: 11, y1: 61, z0: 24, z1: 96 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_stable_bay',
      name: '一楼东翼车马厩棚',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 142, x1: 218, y0: 11, y1: 61, z0: 97, z1: 138 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_guest_gallery_hall',
      name: '二楼长廊客房主厅',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 218, y0: 65, y1: 111, z0: 24, z1: 96 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_east_hayloft_chambers',
      name: '二楼东翼商队客房与草料阁',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 142, x1: 218, y0: 65, y1: 111, z0: 97, z1: 138 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_northeast',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 194, x1: 216, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 32, z1: 88 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_inn_yard_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(30 * VOXEL_SIZE),
      clearHeightMeters: r3(44 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 82, x1: 111, y0: 11, y1: 54, z0: 96, z1: 108 }),
    }),
    Object.freeze({
      id: 'stable_carriage_arch',
      face: 'left',
      floor: 1,
      clearWidthMeters: r3(26 * VOXEL_SIZE),
      clearHeightMeters: r3(42 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 132, x1: 144, y0: 11, y1: 52, z0: 110, z1: 135 }),
    }),
    Object.freeze({
      id: 'rear_post_road_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(42 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 158, x1: 181, y0: 11, y1: 52, z0: 14, z1: 24 }),
    }),
    Object.freeze({
      id: 'upper_gallery_balcony_door',
      face: 'front',
      floor: 2,
      clearWidthMeters: r3(18 * VOXEL_SIZE),
      clearHeightMeters: r3(36 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 88, x1: 105, y0: 65, y1: 100, z0: 96, z1: 106 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'north_inn_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 54, x1: 74, y0: 11, y1: 36, z0: 16, z1: 32 }),
      boundsVoxels: Object.freeze({ x0: 61, x1: 67, y0: 16, y1: CHIMNEY_TOP_Y, z0: 16, z1: 22 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
  waterCavities: Object.freeze([STABLE_WATERING_TROUGH]),
  fluidContainers,
});

function makeSocket(sockId, approach, contact, exit, opts = {}) {
  const rec = {
    id: sockId,
    ...(opts.role ? { role: opts.role } : {}),
    approachLocal: Object.freeze({
      position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }),
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }),
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }),
    }),
  };
  if (opts.part) rec.part = opts.part;
  return Object.freeze(rec);
}

export const kineticParts = Object.freeze([
  Object.freeze({
    node: WHEEL_SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: SIGN_PIVOT_NOM,
    amplitude: 0.14,
    speed: 1.05,
  }),
]);

// Reconciled 7-socket union (`la09` + `p3b`) with strict AtomicSpec socket-to-port `part` symmetry
export const interactionSockets = Object.freeze([
  makeSocket(
    'sock_coaching_inn_entry',
    localPos(97, 0, 146),
    localPos(97, FLOOR1_Y, MAIN_Z1 + 4),
    localPos(97, 0, 154),
    { role: 'enter_coaching_inn' },
  ),
  makeSocket(
    'sock_inn_main_portal',
    localPos(97, FLOOR1_Y, MAIN_Z1 + 16),
    localPos(97, FLOOR1_Y, MAIN_Z1),
    localPos(97, FLOOR1_Y, MAIN_Z1 - 12),
    { role: 'door' },
  ),
  makeSocket(
    'sock_inn_wheel_sign',
    localPos(118, FLOOR1_Y, facadePlan.d + 14),
    localPos(118, 69, facadePlan.d + 2),
    localPos(118, FLOOR1_Y, facadePlan.d + 18),
    { role: 'control', part: WHEEL_SIGN_NODE },
  ),
  makeSocket(
    'sock_inn_taproom_counter',
    localPos(129, FLOOR1_Y, 48),
    localPos(129, FLOOR1_Y + 12, 38),
    localPos(129, FLOOR1_Y, 52),
    { role: 'counter' },
  ),
  makeSocket(
    'sock_coaching_inn_trough',
    localPos(116, FLOOR1_Y, 140),
    localPos(116, 18, 128),
    localPos(116, FLOOR1_Y, 146),
    { role: 'draw_stable_water' },
  ),
  makeSocket(
    'sock_inn_watering_trough',
    localPos(116, FLOOR1_Y, 118),
    localPos(116, 18, 125),
    localPos(116, FLOOR1_Y, 115),
    { role: 'water' },
  ),
  makeSocket(
    'sock_inn_taproom_hearth',
    localPos(64, FLOOR1_Y, 40),
    localPos(64, FLOOR1_Y + 8, 28),
    localPos(64, FLOOR1_Y, 46),
    { role: 'light' },
  ),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  stories: 2,
  floors: 2,
  footprintM: Object.freeze([15.188, 10.563]),
  heightM: 11.188,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'coaching_inn_main_door',
      kind: 'door',
      socket: 'sock_coaching_inn_entry',
      at: localPos(97, FLOOR1_Y + 18, MAIN_Z1 + 2),
    }),
    Object.freeze({
      id: 'main_inn_yard_portal',
      kind: 'door',
      socket: 'sock_inn_main_portal',
      at: localPos(97, FLOOR1_Y + 18, MAIN_Z1),
    }),
    Object.freeze({
      id: 'inn_carriage_wheel_sign_ctrl',
      kind: 'control',
      node: WHEEL_SIGN_NODE,
      socket: 'sock_inn_wheel_sign',
      at: SIGN_PIVOT_NOM,
    }),
    Object.freeze({
      id: 'taproom_innkeeper_counter',
      kind: 'counter',
      socket: 'sock_inn_taproom_counter',
      at: localPos(129, FLOOR1_Y + 12, 38),
    }),
    Object.freeze({
      id: 'coaching_inn_trough_water',
      kind: 'water',
      socket: 'sock_coaching_inn_trough',
      at: localPos(116, 18, 128),
    }),
    Object.freeze({
      id: 'stable_watering_trough_water',
      kind: 'water',
      socket: 'sock_inn_watering_trough',
      at: localPos(116, 18, 125),
    }),
    Object.freeze({
      id: 'taproom_hearth_fire_light',
      kind: 'light',
      socket: 'sock_inn_taproom_hearth',
      at: localPos(64, FLOOR1_Y + 8, 28),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 15.1875,
  depthM: 10.5625,
  storeyHeightsM: Object.freeze([3.25, 3.0]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.4375,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'l_wing_coaching_courtyard_timber_gallery_and_stable_wing',
      planeCoordM: 5.2813,
      normal: Object.freeze([0, 0, 1]),
      spanM: 15.1875,
      flushFace: false,
      cornerType: 'sandstone_quoin_and_half_timber_jetty',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'post_road_arched_service_door_and_hearth_chimney',
      planeCoordM: -5.2813,
      normal: Object.freeze([0, 0, -1]),
      spanM: 15.1875,
      flushFace: false,
      cornerType: 'sandstone_quoin_and_half_timber_jetty',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_royal_road_dining_frontage_and_yard_wall',
      planeCoordM: -7.5938,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 10.5625,
      flushFace: false,
      cornerType: 'half_timber_gable_bargeboard',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_caravan_lane_stable_and_guest_wing',
      planeCoordM: 7.5938,
      normal: Object.freeze([1, 0, 0]),
      spanM: 10.5625,
      flushFace: false,
      cornerType: 'half_timber_gable_bargeboard',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_inn_main_portal',
      portId: 'main_inn_yard_portal',
      role: 'south_main_inn_yard_portal',
      at: localPos(97, FLOOR1_Y + 1, MAIN_Z1),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.875,
      clearHeightM: 2.75,
      thresholdY: 0.625,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_royal_road_coaching_inn_l_wing',
      minX: -7.5938,
      maxX: 7.5938,
      minZ: -5.2813,
      maxZ: 5.2813,
      baseY: 0,
      topY: 0.625,
      profile: 'grounded_fieldstone_plinth_and_cobbled_carriage_yard_with_ramps',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'inn_ground_warm_fieldstone_masonry',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_morningstar_fieldstone',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0.625, 4.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'inn_upper_warm_plaster_half_timber',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_morningstar_half_timber',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([4.0, 7.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_inn_carriage_wheel_sign',
      kind: 'hanging_carriage_wheel_signboard',
      at: SIGN_PIVOT_NOM,
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 3.75,
    }),
    Object.freeze({
      id: 'fix_inn_portal_lantern_w',
      kind: 'brass_coaching_lantern',
      at: localPos(78, 46, MAIN_Z1 + 5),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.25,
    }),
    Object.freeze({
      id: 'fix_inn_portal_lantern_e',
      kind: 'brass_coaching_lantern',
      at: localPos(115, 46, MAIN_Z1 + 5),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.25,
    }),
    Object.freeze({
      id: 'fix_inn_stable_lantern',
      kind: 'brass_coaching_lantern',
      at: localPos(WING_X0 - 5, 45, 107),
      normal: Object.freeze([-1, 0, 0]),
      clearanceM: 2.1875,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'royal_road_coaching_inn_yard',
  name: '王家大道马厩四合驿栈',
  nameZh: '王家大道马厩四合驿栈',
  nameEn: 'Royal Road Coaching Inn Yard',
  lore: '横跨王家商道驿站的L翼双层车马客栈，二层设雕花木托架观景长廊与鲜花窗箱，首层配内凹食肆暖窗、赭黄条纹迎客棚、车轮锻铁悬招与干石饮马槽，可承接长途商队食宿。',
  archetype: 'LeasablePremisesArchetypeBase',
  baseClass: 'LeasablePremisesArchetypeBase',
  category: 'building',
  premisesCategory: 'roadside_coaching_inn',
  polityId: 'neutral_steppe_nomad_khanate',
  stories: 2,
  floors: 2,
  footprintW: r3(DIM_X * VOXEL_SIZE),
  footprintD: r3(DIM_Z * VOXEL_SIZE),
  wallHeightM: r3(PLATE_Y * VOXEL_SIZE),
  totalHeightM: r3(DIM_Y * VOXEL_SIZE),
  roofStyle: 'hipped_heavy',
  massingTopology: 'L_wing',
  wingSide: 'right',
  hasUpperBalcony: true,
  signatureFeature: 'carved_timber_gallery_carriage_wheel_sign_and_watering_trough',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  grade: facadePlan.grade,
  plate: facadePlan.plate,
  minY: 0,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: STABLE_WATERING_TROUGH,
  tags: Object.freeze(['premises', 'coaching_inn', 'stable_yard', 'leasable', 'royal_road']),
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  voxelSizeMeters: VOXEL_SIZE,
  singleGoldVersion: true,
  frontageSpec,
});

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [15.188, 11.188, 10.563], options: ['plan_primary', 'plan_alt'] },
    { id: 'entry_door', kind: 'door', at: [-1.5, 0.625, 1], yaw: 0, sizeM: [1.8, 2.4, 0.5], options: ['inn_door'] },
    { id: 'hall_to_gallery_stairs', kind: 'stair', at: [-3, 0.625, -1.25], yaw: 0, sizeM: [1.6, 4, 4.4], options: ['inn_stair'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0.625, -1.25], yaw: 0, sizeM: [1.5, 1.5, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'hall_to_gallery_stairs_alt', kind: 'stair', at: [3, 0.625, -1.25], yaw: 0, sizeM: [1.6, 4, 4.4], options: ['inn_stair_alt'] },
    { id: 'entry_door_alt', kind: 'door', at: [1.5, 0.625, 1], yaw: 0, sizeM: [1.8, 2.4, 0.5], options: ['inn_door_alt'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'ground_inn_common_hall', floorId: 0, kind: 'hall', x: 0, z: -1.25, hx: 6.0625, hz: 2.25, floorY: 0.625, ceiling: 3.125 },
        { roomId: 'ground_stable_bay', floorId: 0, kind: 'stable', x: 3.6875, z: 2.28125, hx: 2.375, hz: 1.28125, floorY: 0.625, ceiling: 3.125 },
        { roomId: 'second_guest_gallery_hall', floorId: 1, kind: 'gallery', x: 0, z: -1.25, hx: 6.0625, hz: 2.25, floorY: 4, ceiling: 2.875 },
        { roomId: 'second_east_hayloft_chambers', floorId: 1, kind: 'chambers', x: 3.6875, z: 2.28125, hx: 2.375, hz: 1.28125, floorY: 4, ceiling: 2.875 },
      ],
      connectors: [
        { id: 'hall_to_stable', kind: 'door', from: 'ground_inn_common_hall', to: 'ground_stable_bay', points: [[3.6875, 0.625, 0.7], [3.6875, 0.625, 1.4]] },
        { id: 'gallery_to_hayloft', kind: 'door', from: 'second_guest_gallery_hall', to: 'second_east_hayloft_chambers', points: [[3.6875, 4, 0.7], [3.6875, 4, 1.4]] },
        { id: 'hall_to_gallery_stairs', kind: 'stair', from: 'ground_inn_common_hall', to: 'second_guest_gallery_hall' },
      ],
      targets: [
        { id: 'inn_hall_target', kind: 'room', at: [0, 0.625, -1.25] },
        { id: 'stable_target', kind: 'room', at: [3.6875, 0.625, 2.28125] },
        { id: 'gallery_target', kind: 'room', at: [0, 4, -1.25] },
        { id: 'hayloft_target', kind: 'room', at: [3.6875, 4, 2.28125] },
      ],
      parts: [
        { id: 'entry_door', roomId: 'ground_inn_common_hall' },
        { id: 'finish_trim', roomId: 'ground_inn_common_hall' },
      ],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'ground_inn_common_hall', floorId: 0, kind: 'hall', x: 0, z: -1.25, hx: 6.0625, hz: 2.25, floorY: 0.625, ceiling: 3.125 },
        { roomId: 'ground_stable_bay', floorId: 0, kind: 'stable', x: -3.6875, z: 2.28125, hx: 2.375, hz: 1.28125, floorY: 0.625, ceiling: 3.125 },
        { roomId: 'second_guest_gallery_hall', floorId: 1, kind: 'gallery', x: 0, z: -1.25, hx: 6.0625, hz: 2.25, floorY: 4, ceiling: 2.875 },
        { roomId: 'second_east_hayloft_chambers', floorId: 1, kind: 'chambers', x: -3.6875, z: 2.28125, hx: 2.375, hz: 1.28125, floorY: 4, ceiling: 2.875 },
      ],
      connectors: [
        { id: 'hall_to_stable_alt', kind: 'door', from: 'ground_inn_common_hall', to: 'ground_stable_bay', points: [[-3.6875, 0.625, 0.7], [-3.6875, 0.625, 1.4]] },
        { id: 'gallery_to_hayloft_alt', kind: 'door', from: 'second_guest_gallery_hall', to: 'second_east_hayloft_chambers', points: [[-3.6875, 4, 0.7], [-3.6875, 4, 1.4]] },
        { id: 'hall_to_gallery_stairs_alt', kind: 'stair', from: 'ground_inn_common_hall', to: 'second_guest_gallery_hall' },
      ],
      targets: [
        { id: 'inn_hall_target', kind: 'room', at: [0, 0.625, -1.25] },
        { id: 'stable_target', kind: 'room', at: [-3.6875, 0.625, 2.2813] },
        { id: 'gallery_target', kind: 'room', at: [0, 4, -1.25] },
        { id: 'hayloft_target', kind: 'room', at: [-3.6875, 4, 2.2813] },
      ],
      parts: [
        { id: 'entry_door_alt', roomId: 'ground_inn_common_hall' },
        { id: 'finish_trim', roomId: 'ground_inn_common_hall' },
      ],
    },
    { id: 'inn_door', kind: 'door', frame: 'timber_arch', sizeM: [1.8, 2.4, 0.5] },
    { id: 'inn_stair', kind: 'stair', widthM: 1, points: [[0, 0, 1.4], [0, 3.375, -1.4]] },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
    { id: 'inn_stair_alt', kind: 'stair', widthM: 1, points: [[0, 0, 1.4], [0, 3.375, -1.4]] },
    { id: 'inn_door_alt', kind: 'door', frame: 'timber_arch', sizeM: [1.8, 2.4, 0.5] },
  ],
};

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
  return {
    minVX,
    minVY,
    minVZ,
    maxVX,
    maxVY,
    maxVZ,
    cx: (minVX + maxVX + 1) * 0.5,
    cz: (minVZ + maxVZ + 1) * 0.5,
  };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = MAT_ASHLAR) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  if (color === 0) {
    g.clearBox(ax, ay, az, bx, by, bz);
    return;
  }
  g.box(ax, ay, az, bx, by, bz, color, typeof mat === 'string' ? mat : MAT_ASHLAR);
}

// 8-argument semantic wallFrame forwarding all args with canonical default material
function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const base = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat = defaultMat) => {
    if (col === 0) {
      const side = face === 'left' || face === 'right';
      const sign = face === 'left' || face === 'rear' ? -1 : 1;
      const pA = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
      const pB = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
      g.clearBox(
        Math.min(pA[0], pB[0]),
        Math.min(pA[1], pB[1]),
        Math.min(pA[2], pB[2]),
        Math.max(pA[0], pB[0]),
        Math.max(pA[1], pB[1]),
        Math.max(pA[2], pB[2]),
      );
      return;
    }
    base(u0, v0, d0, u1, v1, d1, col, typeof mat === 'string' ? mat : defaultMat);
  };
}

function orthoPaint(kind, base, plane, opts = {}) {
  const fn = paint(kind, base, { plane, ...opts });
  const step = opts.step ?? 2;
  if (step <= 1) return fn;
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addWallLantern(g, cx, topY, cz, brass, iron, glow) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, iron, MAT_FORGED);
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, brass, MAT_BRASS);
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 5, cz + 2, glow, MAT_LAMP);
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 9, cz + dz, cx + dx, topY - 5, cz + dz, iron, MAT_FORGED);
    }
  }
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 10, cz + 2, brass, MAT_BRASS);
  clampBox(g, cx, topY - 11, cz, cx, topY - 11, cz, brass, MAT_BRASS);
}

// Recessed warm-lit inn dining window with cross-mullions, stone jambs & corbel sill (`0` occluded glass)
function addInnDiningWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  const c0 = side ? [plane + sign * -7, vBase + 1, u0 + 1] : [u0 + 1, vBase + 1, plane + sign * -7];
  const c1 = side ? [plane + sign * 2, v1 - 1, u1 - 1] : [u1 - 1, v1 - 1, plane + sign * 2];
  g.clearBox(
    Math.min(c0[0], c1[0]),
    Math.min(c0[1], c1[1]),
    Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]),
    Math.max(c0[1], c1[1]),
    Math.max(c0[2], c1[2]),
  );

  // Warm backlit inn window pane at d = -5 (leaves d = -4..-2 clear air for glassPane)
  stamp(u0 + 1, vBase + 1, -5, u1 - 1, v1 - 1, -5, P.windowGlow, MAT_LAMP);

  // Heavy dark timber mullions at d = -1..0
  const vMid = Math.round((vBase + v1) * 0.5);
  stamp(uCenter - 1, vBase + 1, -1, uCenter + 1, v1 - 1, 0, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0 + 1, vMid - 1, -1, u1 - 1, vMid + 1, 0, P.timberDarkFlat, MAT_TIMBER);
  if (halfW >= 12) {
    const q = Math.round(halfW * 0.5);
    stamp(uCenter - q, vBase + 1, -1, uCenter - q, v1 - 1, 0, P.timberDarkFlat, MAT_TIMBER);
    stamp(uCenter + q, vBase + 1, -1, uCenter + q, v1 - 1, 0, P.timberDarkFlat, MAT_TIMBER);
  }

  // Dressed sandstone jambs, projecting sill, corbels & timber lintel hood
  stamp(u0 - 3, vBase, -2, u0, v1, 2, P.quoinLight, MAT_ASHLAR);
  stamp(u1, vBase, -2, u1 + 3, v1, 2, P.quoinLight, MAT_ASHLAR);
  stamp(u0 - 4, vBase - 2, -2, u1 + 4, vBase - 1, 3, P.quoinLight, MAT_ASHLAR);
  stamp(u0 - 3, vBase - 5, 1, u0 - 1, vBase - 3, 2, P.stoneDarkFlat, MAT_STONE);
  stamp(u1 + 1, vBase - 5, 1, u1 + 3, vBase - 3, 2, P.stoneDarkFlat, MAT_STONE);
  stamp(uCenter - 1, vBase - 5, 1, uCenter + 1, vBase - 3, 2, P.stoneDarkFlat, MAT_STONE);

  stamp(u0 - 4, v1 + 1, -1, u1 + 4, v1 + 2, 3, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0 - 3, v1 + 3, 1, u1 + 3, v1 + 4, 2, P.quoinLight, MAT_ASHLAR);
  stamp(uCenter - 2, v1 + 1, 2, uCenter + 2, v1 + 4, 4, P.quoinAccent, MAT_ASHLAR);

  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: vBase + height * 0.5,
    d: -3.0,
    size: [r3((halfW * 2 - 2) * VOXEL_SIZE), r3((height - 2) * VOXEL_SIZE)],
    tint: 0xffd584,
  });
}

// 2F casement window with louvered cedar shutters & flower box kept strictly `<= vBase - 1`
function addUpperCasementWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  const c0 = side ? [plane + sign * -7, vBase + 1, u0 + 1] : [u0 + 1, vBase + 1, plane + sign * -7];
  const c1 = side ? [plane + sign * 2, v1 - 1, u1 - 1] : [u1 - 1, v1 - 1, plane + sign * 2];
  g.clearBox(
    Math.min(c0[0], c1[0]),
    Math.min(c0[1], c1[1]),
    Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]),
    Math.max(c0[1], c1[1]),
    Math.max(c0[2], c1[2]),
  );

  // Backlit warm guestroom glass at d = -5
  stamp(u0 + 1, vBase + 1, -5, u1 - 1, v1 - 1, -5, P.windowGlow, MAT_LAMP);

  // Timber cross-mullions at d = -1..0
  const vMid = Math.round((vBase + v1) * 0.5);
  stamp(uCenter, vBase + 1, -1, uCenter, v1 - 1, 0, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0 + 1, vMid, -1, u1 - 1, vMid, 0, P.timberDarkFlat, MAT_TIMBER);

  // Oak casing & sill
  stamp(u0 - 2, vBase, -2, u0, v1, 2, P.timberDarkFlat, MAT_TIMBER);
  stamp(u1, vBase, -2, u1 + 2, v1, 2, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 2, 3, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0 - 3, vBase - 2, -2, u1 + 3, vBase - 1, 3, P.timberLightFlat, MAT_TIMBER);

  // Terracotta flower box strictly below window sill (`<= vBase - 1`)
  stamp(u0 - 2, vBase - 6, 1, u1 + 2, vBase - 3, 4, P.terracottaFlat, MAT_TILE);
  stamp(u0 - 1, vBase - 2, 2, u1 + 1, vBase - 1, 4, P.foliageA, MAT_FOLIAGE);
  stamp(uCenter - 3, vBase - 1, 3, uCenter - 1, vBase - 1, 4, P.flowerBloom, MAT_FOLIAGE);
  stamp(uCenter + 1, vBase - 1, 3, uCenter + 3, vBase - 1, 4, P.brassBright, MAT_FOLIAGE);

  // Flanking louvered cedar shutters with iron strap hinges
  const shutterW = 5;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 1, P.shutterDark, MAT_TIMBER);
    stamp(su0, vBase, 2, su0, v1, 2, P.shutterMain, MAT_TIMBER);
    stamp(su1, vBase, 2, su1, v1, 2, P.shutterMain, MAT_TIMBER);
    stamp(su0, vBase, 2, su1, vBase + 1, 2, P.shutterMain, MAT_TIMBER);
    stamp(su0, v1 - 1, 2, su1, v1, 2, P.shutterMain, MAT_TIMBER);
    for (let lv = vBase + 3; lv <= v1 - 3; lv += 3) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.shutterMain, MAT_TIMBER);
    }
    stamp(dir < 0 ? su1 - 1 : su0, vBase + 3, 3, dir < 0 ? su1 : su0 + 1, vBase + 4, 3, P.iron, MAT_FORGED);
    stamp(dir < 0 ? su1 - 1 : su0, v1 - 4, 3, dir < 0 ? su1 : su0 + 1, v1 - 3, 3, P.iron, MAT_FORGED);
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: vBase + height * 0.5,
    d: -3.0,
    size: [r3((halfW * 2 - 2) * VOXEL_SIZE), r3((height - 2) * VOXEL_SIZE)],
    tint: 0xffd584,
  });
}

function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 3; y += 5) {
    const longCourse = Math.floor((y - y0) / 5) % 2 === 0;
    const len = longCourse ? 8 : 5;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, longCourse ? 3 : 2, longCourse ? P.quoinLight : P.quoinMid, MAT_ASHLAR);
  }
}

function addHalfTimberBand(stamp, u0, u1, y0, y1, studStep, P) {
  const yMid = Math.round((y0 + y1) * 0.5);
  stamp(u0, y0, 1, u1, y0 + 2, 2, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0, yMid - 1, 1, u1, yMid + 1, 2, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0, y1 - 2, 1, u1, y1, 2, P.timberDarkFlat, MAT_TIMBER);

  const studs = [];
  for (let u = u0 + 2; u <= u1 - 2; u += studStep) {
    studs.push(u);
    stamp(u - 1, y0, 1, u + 1, y1, 2, P.timberDarkFlat, MAT_TIMBER);
  }
  if (studs[studs.length - 1] < u1 - 5) {
    stamp(u1 - 2, y0, 1, u1, y1, 2, P.timberDarkFlat, MAT_TIMBER);
  }

  for (let idx = 0; idx < studs.length - 1; idx += 1) {
    const sa = studs[idx];
    const sb = studs[idx + 1];
    const span = sb - sa;
    if (span < 8) continue;
    const diagH = yMid - y0 - 2;
    const steps = Math.min(span - 2, diagH);
    const dir = idx % 2 === 0 ? 1 : -1;
    for (let s = 0; s <= steps; s += 2) {
      const su = dir > 0 ? sa + 1 + Math.round((s / steps) * (span - 3)) : sb - 1 - Math.round((s / steps) * (span - 3));
      const sv = y0 + 2 + Math.round((s / steps) * (diagH - 2));
      stamp(Math.max(u0, su - 1), sv, 1, Math.min(u1, su + 1), Math.min(yMid, sv + 1), 2, P.timberDarkFlat, MAT_TIMBER);
    }
  }
}

function addJettyCornice(stamp, u0, u1, y, P) {
  stamp(u0, y, 1, u1, y + 1, 2, P.quoinLight, MAT_ASHLAR);
  stamp(u0, y + 2, 1, u1, y + 4, 3, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0, y + 5, 1, u1, y + 5, 2, P.timberLightFlat, MAT_TIMBER);
  for (let u = u0 + 3; u <= u1 - 3; u += 7) {
    stamp(u - 1, y - 3, 1, u + 1, y + 1, 3, P.timberDarkFlat, MAT_TIMBER);
    stamp(u, y - 4, 1, u, y - 2, 2, P.timberLightFlat, MAT_TIMBER);
  }
}

function addBlindStoneArch(stamp, uCenter, vBase, halfW, height, P) {
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;
  stamp(u0 - 2, vBase, 1, u0 - 1, v1, 2, P.quoinLight, MAT_ASHLAR);
  stamp(u1 + 1, vBase, 1, u1 + 2, v1, 2, P.quoinLight, MAT_ASHLAR);
  stamp(u0 - 3, vBase - 2, 1, u1 + 3, vBase - 1, 3, P.quoinLight, MAT_ASHLAR);
  for (let v = vBase + 4; v <= v1 - 4; v += 6) {
    stamp(u0, v, 1, u1, v + 1, 2, P.stoneDarkFlat, MAT_STONE);
  }
  const vm = Math.round((vBase + v1) * 0.5);
  stamp(uCenter - 2, vm - 2, 1, uCenter + 2, vm + 2, 3, P.quoinAccent, MAT_ASHLAR);
  stamp(uCenter - 1, vm - 1, 3, uCenter + 1, vm + 1, 4, P.brass, MAT_BRASS);
  if (halfW >= 6) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 3,
      stone: P.quoinLight,
      joint: P.mortarJoint,
      key: P.quoinAccent,
    });
  }
}

function addHayBale(g, x0, baseY, z0, w, h, d, P) {
  clampBox(g, x0, baseY, z0, x0 + w, baseY + h, z0 + d, P.hayGold, MAT_THATCH);
  clampBox(g, x0 + Math.round(w * 0.28), baseY, z0, x0 + Math.round(w * 0.28), baseY + h, z0 + d, P.hayDark, MAT_THATCH);
  clampBox(g, x0 + Math.round(w * 0.72), baseY, z0, x0 + Math.round(w * 0.72), baseY + h, z0 + d, P.hayDark, MAT_THATCH);
}

function addSupplyBarrel(g, cx, baseY, cz, r, h, P) {
  clampBox(g, cx - r, baseY, cz - r, cx + r, baseY + h, cz + r, P.barrelWood, MAT_TIMBER);
  for (const dx of [-r, r]) {
    for (const dz of [-r, r]) {
      g.clearBox(cx + dx, baseY, cz + dz, cx + dx, baseY + h, cz + dz);
    }
  }
  clampBox(g, cx - r, baseY + 2, cz - r + 1, cx + r, baseY + 3, cz + r - 1, P.iron, MAT_FORGED);
  clampBox(g, cx - r + 1, baseY + 2, cz - r, cx + r - 1, baseY + 3, cz + r, P.iron, MAT_FORGED);
  clampBox(g, cx - r, baseY + h - 3, cz - r + 1, cx + r, baseY + h - 2, cz + r - 1, P.iron, MAT_FORGED);
  clampBox(g, cx - r + 1, baseY + h - 3, cz - r, cx + r - 1, baseY + h - 2, cz + r, P.iron, MAT_FORGED);
}

// Sloped solid ochre-and-cream striped inn awning with unobstructed vertical cloth valance (`0.00 vox` pin gap)
function addInnWindowAwning(g, face, plane, u0, u1, topY, proj, P, clothSpecs, valanceHeightM) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const uMid = Math.round((u0 + u1) * 0.5);
  const stamp = semanticWallFrame(g, face, plane, MAT_TIMBER);

  stamp(u0, topY, 1, u1, topY + 2, 2, P.timberDarkFlat, MAT_TIMBER);
  for (const au of [u0 + 2, uMid, u1 - 2]) {
    stamp(au, topY - 4, 1, au, topY, 2, P.iron, MAT_FORGED);
    stamp(au, topY - 2, 1, au, topY - 1, proj, P.iron, MAT_FORGED);
  }
  for (let dp = 1; dp <= proj; dp += 1) {
    const sy = topY + 1 - Math.floor((dp / proj) * 4);
    for (let u = u0; u <= u1; u += 1) {
      const stripe = Math.floor((u - u0) / 5) % 2 === 0;
      stamp(u, sy, dp, u, sy + 1, dp, stripe ? P.awningOchre : P.awningCream, MAT_TILE);
    }
  }
  const eaveY = topY - 3;
  stamp(u0, eaveY, proj - 1, u1, eaveY + 1, proj, P.timberDarkFlat, MAT_TIMBER);
  const widthVox = u1 - u0 - 2;
  const centerU = (u0 + u1) * 0.5;
  for (const t of [-0.4, 0, 0.4]) {
    const bu = Math.round(centerU + t * widthVox);
    stamp(bu, eaveY, proj, bu, eaveY + 1, proj + 1, P.brass, MAT_BRASS);
  }
  const widthM = r3(widthVox * VOXEL_SIZE);
  const eaveOut = plane + sign * proj;
  const pinOut = sign > 0 ? eaveOut + 0.5 : eaveOut + 0.5;
  const rotY = face === 'front' ? 0 : face === 'rear' ? Math.PI : face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;
  clothSpecs.push({
    pos: side
      ? [pinOut, eaveY + 0.5 - (valanceHeightM * 0.5) / VOXEL_SIZE, centerU + 0.5]
      : [centerU + 0.5, eaveY + 0.5 - (valanceHeightM * 0.5) / VOXEL_SIZE, pinOut],
    size: [widthM, valanceHeightM],
    rotation: [0, rotY, 0],
    tint: P.awningOchre,
    pin: 'top',
    kind: 'awning',
    amplitude: 0.035,
  });
}

function buildKineticSubmesh(nodeName, subGrid, offset, pivotGrid, rootOcc, lodLevel, ctx) {
  ctx?.inspectGrid?.(subGrid, nodeName, offset);
  const subOcc = measureOccupiedBounds(subGrid);
  const subRes = buildCraftAssetHandle(`${entryId}_${nodeName}`, subGrid, { lodLevel, groundOffsetY: 0 });
  const rawBuffers = subRes?.object3D?.buffers ?? [];
  const pivotWorld = [
    r4((pivotGrid[0] - rootOcc.cx) * VOXEL_SIZE),
    r4((pivotGrid[1] - rootOcc.minVY) * VOXEL_SIZE),
    r4((pivotGrid[2] - rootOcc.cz) * VOXEL_SIZE),
  ];
  const dx = (offset[0] + subOcc.cx - pivotGrid[0]) * VOXEL_SIZE;
  const dy = (offset[1] + subOcc.minVY - pivotGrid[1]) * VOXEL_SIZE;
  const dz = (offset[2] + subOcc.cz - pivotGrid[2]) * VOXEL_SIZE;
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

// Separable sculpted 3D spoked carriage-wheel signboard (`inn_carriage_wheel_sign`)
function buildWheelSignGrid(P) {
  const wg = new VoxelCraftGrid(21, 24, 7, { voxelSizeMeters: VOXEL_SIZE });
  const cx = 10;
  const cy = 9;
  const cz = 3;
  // Twin iron suspension chains (y = 19..23)
  clampBox(wg, 3, 19, cz, 3, 23, cz, P.iron, MAT_FORGED);
  clampBox(wg, 17, 19, cz, 17, 23, cz, P.iron, MAT_FORGED);
  // Forged-iron outer signboard frame & oak panel (x = 0..20, y = 0..18, z = 2..4)
  clampBox(wg, 0, 0, 2, 20, 18, 4, P.iron, MAT_FORGED);
  clampBox(wg, 2, 2, 3, 18, 16, 3, P.timberDarkFlat, MAT_TIMBER);
  // Sculpted 3D spoked brass carriage wheel proud on both faces (z = 1..5)
  const wr = 6;
  for (let dy = -wr; dy <= wr; dy += 1) {
    for (let dx = -wr; dx <= wr; dx += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist >= wr - 1.2 && dist <= wr + 0.4) {
        clampBox(wg, cx + dx, cy + dy, 1, cx + dx, cy + dy, 5, P.brass, MAT_BRASS);
      }
    }
  }
  clampBox(wg, cx, cy - wr + 1, 1, cx, cy + wr - 1, 5, P.brassBright, MAT_BRASS);
  clampBox(wg, cx - wr + 1, cy, 1, cx + wr - 1, cy, 5, P.brassBright, MAT_BRASS);
  for (let k = -4; k <= 4; k += 1) {
    clampBox(wg, cx + k, cy + k, 1, cx + k, cy + k, 5, P.brassBright, MAT_BRASS);
    clampBox(wg, cx + k, cy - k, 1, cx + k, cy - k, 5, P.brassBright, MAT_BRASS);
  }
  clampBox(wg, cx - 1, cy - 1, 0, cx + 1, cy + 1, 6, P.ironHighlight, MAT_FORGED);
  return wg;
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    plinthDarkXY: orthoPaint('ashlar', 0x4d453d, 'xy', { courseH: 8, blockW: 16, mortar: false, variance: 0.05, step: 2 }),
    plinthDarkXZ: orthoPaint('ashlar', 0x4d453d, 'xz', { courseH: 8, blockW: 16, mortar: false, variance: 0.05, step: 2 }),
    plinthStoneXY: orthoPaint('ashlar', 0x61584e, 'xy', { courseH: 8, blockW: 16, mortar: false, variance: 0.05, step: 2 }),
    plinthStoneXZ: orthoPaint('ashlar', 0x61584e, 'xz', { courseH: 8, blockW: 16, mortar: false, variance: 0.05, step: 2 }),
    cobbleYard: orthoPaint('ashlar', 0x7a7064, 'xz', { courseH: 8, blockW: 16, mortar: false, variance: 0.055, step: 2 }),
    mossStone: orthoPaint('ashlar', 0x5e6649, 'zy', { courseH: 8, blockW: 16, mortar: false, variance: 0.05, step: 2 }),
    stoneWallXY: orthoPaint('ashlar', 0x8a7d6d, 'xy', { courseH: 8, blockW: 16, mortar: false, variance: 0.06, step: 2 }),
    stoneWallZY: orthoPaint('ashlar', 0x8a7d6d, 'zy', { courseH: 8, blockW: 16, mortar: false, variance: 0.06, step: 2 }),
    stoneDarkFlat: 0x5c5247,
    quoinLight: 0xb2a38e,
    quoinMid: 0x948674,
    quoinAccent: 0xcbc0ae,
    mortarJoint: 0x474038,
    plasterWarmXY: orthoPaint('plaster', 0xd6c1a3, 'xy', { variance: 0.045, step: 2 }),
    plasterWarmZY: orthoPaint('plaster', 0xd6c1a3, 'zy', { variance: 0.045, step: 2 }),
    timberDarkFlat: 0x4d3420,
    timberLightFlat: 0x7c5534,
    timberPlank: orthoPaint('timber', 0x9d744c, 'xz', { plankW: 6, plankLen: 26, variance: 0.05, step: 2 }),
    floorTileA: 0xa6855e,
    floorTileB: 0x876947,
    barrelWood: 0x694529,
    shutterMain: 0x6e472b,
    shutterDark: 0x4a2f1b,
    roofMain: orthoPaint('tile', 0x6e523b, 'xz', { courseH: 6, blockW: 14, mortar: false, variance: 0.05, step: 2 }),
    roofAlt: orthoPaint('tile', 0x826248, 'xz', { courseH: 6, blockW: 14, mortar: false, variance: 0.05, step: 2 }),
    roofRidge: 0x543c29,
    roofCrest: 0x967658,
    awningOchre: 0xb56428,
    awningCream: 0xe6d6b6, // RGB <= 0xf0
    terracottaFlat: 0xb85a38,
    hayGold: orthoPaint('timber', 0xd4ae57, 'xz', { plankW: 4, plankLen: 14, variance: 0.05, step: 2 }),
    hayDark: 0xa37e32,
    iron: 0x332e29,
    ironHighlight: 0x524b43,
    brass: 0xcf9b3e,
    brassBright: 0xe5b95c,
    windowGlow: 0xffd578,
    lanternGlow: 0xffe49c,
    hearthSoot: 0x2b2724,
    foliageA: 0x4e733b,
    foliageB: 0x6b944f,
    flowerBloom: 0xde6e3a,
    linenCream: 0xe8ddc6,
    blanketCrimson: 0x9e3a32,
    blanketTeal: 0x37666b,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED FIELDSTONE PLINTH & COBBLED COACHING YARD APRON (y = 0..10)
  // =========================================================================
  clampBox(g, 0, 0, 0, DIM_X - 1, 2, DIM_Z - 1, P.plinthDarkXZ, MAT_STONE);
  clampBox(g, 4, 2, 4, DIM_X - 5, 5, DIM_Z - 5, P.cobbleYard, MAT_STONE);
  clampBox(g, a - 4, 0, c - 4, b + 4, grade, MAIN_Z1 + 4, P.plinthStoneXY, MAT_STONE);
  clampBox(g, WING_X0 - 4, 0, MAIN_Z1, b + 4, grade, d + 4, P.plinthStoneXY, MAT_STONE);
  clampBox(g, a - 2, 0, MAIN_Z1 + 1, WING_X0 - 1, grade, 146, P.cobbleYard, MAT_STONE);
  clampBox(g, 24, 0, 147, 134, 7, 154, P.plinthStoneXZ, MAT_STONE);
  clampBox(g, 28, 0, 155, 130, 4, 162, P.cobbleYard, MAT_STONE);
  clampBox(g, 144, 0, 145, 216, 7, 151, P.plinthStoneXZ, MAT_STONE);
  clampBox(g, 148, 0, 152, 212, 4, 158, P.cobbleYard, MAT_STONE);

  // Moss-trimmed low stone perimeter yard wall along west side of coaching court
  clampBox(g, 14, grade, 106, 20, grade + 12, 146, P.mossStone, MAT_STONE);
  clampBox(g, 13, grade + 13, 105, 21, grade + 14, 147, P.quoinLight, MAT_ASHLAR);
  for (const [bx, bz] of [[17, 154], [134, 154], [224, 154], [12, 12], [230, 12]]) {
    clampBox(g, bx - 2, 2, bz - 2, bx + 2, 13, bz + 2, P.quoinMid, MAT_ASHLAR);
    clampBox(g, bx - 1, 14, bz - 1, bx + 1, 15, bz + 1, P.quoinLight, MAT_ASHLAR);
  }

  // Timber hitching rail along west yard wall
  for (const hx of [28, 46, 64]) {
    clampBox(g, hx - 1, grade + 1, 136, hx + 1, grade + 15, 138, P.timberDarkFlat, MAT_TIMBER);
  }
  clampBox(g, 26, grade + 13, 136, 66, grade + 14, 138, P.timberLightFlat, MAT_TIMBER);

  // Arched plinth cellar vents on north and west faces
  for (const ax of [40, 96, 140, 202]) {
    g.clearBox(ax - 5, 2, c - 4, ax + 5, 7, c);
    clampBox(g, ax - 6, 7, c - 4, ax + 6, 8, c, P.quoinLight, MAT_ASHLAR);
    clampBox(g, ax, 2, c - 3, ax, 7, c - 3, P.iron, MAT_FORGED);
  }
  for (const az of [38, 72]) {
    g.clearBox(a - 4, 2, az - 5, a, 7, az + 5);
    clampBox(g, a - 4, 7, az - 6, a, 8, az + 6, P.quoinLight, MAT_ASHLAR);
    clampBox(g, a - 3, 2, az, a - 3, 7, az, P.iron, MAT_FORGED);
  }

  // =========================================================================
  // 2. L-WING TWO-STORY SHELL: 1F WARM FIELDSTONE + 2F HALF-TIMBER PLASTER
  // =========================================================================
  clampBox(g, a, grade, c, b, FLOOR2_Y - 1, MAIN_Z1, P.stoneWallXY, MAT_ASHLAR);
  clampBox(g, a, grade, c, a + 3, FLOOR2_Y - 1, MAIN_Z1, P.stoneWallZY, MAT_ASHLAR);
  clampBox(g, b - 3, grade, c, b, FLOOR2_Y - 1, MAIN_Z1, P.stoneWallZY, MAT_ASHLAR);
  clampBox(g, WING_X0, grade, MAIN_Z1, b, FLOOR2_Y - 1, d, P.stoneWallXY, MAT_ASHLAR);
  clampBox(g, WING_X0, grade, MAIN_Z1, WING_X0 + 3, FLOOR2_Y - 1, d, P.stoneWallZY, MAT_ASHLAR);
  clampBox(g, b - 3, grade, MAIN_Z1, b, FLOOR2_Y - 1, d, P.stoneWallZY, MAT_ASHLAR);

  clampBox(g, a, FLOOR2_Y, c, b, plate, MAIN_Z1, P.plasterWarmXY, MAT_PLASTER);
  clampBox(g, a, FLOOR2_Y, c, a + 3, plate, MAIN_Z1, P.plasterWarmZY, MAT_PLASTER);
  clampBox(g, b - 3, FLOOR2_Y, c, b, plate, MAIN_Z1, P.plasterWarmZY, MAT_PLASTER);
  clampBox(g, WING_X0, FLOOR2_Y, MAIN_Z1, b, plate, d, P.plasterWarmXY, MAT_PLASTER);
  clampBox(g, WING_X0, FLOOR2_Y, MAIN_Z1, WING_X0 + 3, plate, d, P.plasterWarmZY, MAT_PLASTER);
  clampBox(g, b - 3, FLOOR2_Y, MAIN_Z1, b, plate, d, P.plasterWarmZY, MAT_PLASTER);

  // Carve walkable 1F & 2F interiors
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, FLOOR2_Y - 3, MAIN_Z1 - 6);
  g.clearBox(WING_X0 + 6, grade + 1, MAIN_Z1 - 6, b - 6, FLOOR2_Y - 3, d - 6);
  g.clearBox(a + 6, FLOOR2_Y + 1, c + 6, b - 6, plate - 1, MAIN_Z1 - 6);
  g.clearBox(WING_X0 + 6, FLOOR2_Y + 1, MAIN_Z1 - 6, b - 6, plate - 1, d - 6);

  // 1F floor finish: warm inn parquet checker in Common Hall + cobbles in Stable Bay
  for (let z = c + 6; z <= MAIN_Z1 - 6; z += 8) {
    for (let x = a + 6; x <= b - 6; x += 8) {
      const alt = ((Math.floor(x / 8) + Math.floor(z / 8)) % 2) === 0;
      clampBox(
        g,
        x,
        grade,
        z,
        Math.min(b - 6, x + 7),
        grade,
        Math.min(MAIN_Z1 - 6, z + 7),
        alt ? P.floorTileA : P.floorTileB,
        MAT_TIMBER,
      );
    }
  }
  clampBox(g, WING_X0 + 6, grade, MAIN_Z1 - 5, b - 6, grade, d - 6, P.cobbleYard, MAT_STONE);

  // 2F Structural oak floor slab & exposed ceiling joists
  clampBox(g, a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y, MAIN_Z1 - 6, P.timberPlank, MAT_TIMBER);
  clampBox(g, WING_X0 + 6, FLOOR2_Y - 2, MAIN_Z1 - 6, b - 6, FLOOR2_Y, d - 6, P.timberPlank, MAT_TIMBER);
  for (let bx = a + 20; bx <= b - 20; bx += 24) {
    const zEnd = bx >= WING_X0 + 6 ? d - 6 : MAIN_Z1 - 6;
    clampBox(g, bx - 1, FLOOR2_Y - 4, c + 6, bx + 1, FLOOR2_Y - 2, zEnd, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, bx - 1, plate - 3, c + 6, bx + 1, plate - 1, zEnd, P.timberDarkFlat, MAT_TIMBER);
  }
  for (const [px, pz] of [[78, 60], [136, 60], [142, 96]]) {
    clampBox(g, px - 2, grade + 1, pz - 2, px + 2, grade + 3, pz + 2, P.quoinMid, MAT_ASHLAR);
    clampBox(g, px - 1, grade + 4, pz - 1, px + 1, FLOOR2_Y - 3, pz + 1, P.timberDarkFlat, MAT_TIMBER);
  }

  // =========================================================================
  // 3. FOUR-SIDE TRUE 3D ARCHITECTURAL RELIEF ON L-WING FACADES
  // =========================================================================
  const fFrontMain = semanticWallFrame(g, 'front', MAIN_Z1, MAT_ASHLAR);
  const fFrontWing = semanticWallFrame(g, 'front', d, MAT_ASHLAR);
  const fRear = semanticWallFrame(g, 'rear', c, MAT_ASHLAR);
  const fLeftMain = semanticWallFrame(g, 'left', a, MAT_ASHLAR);
  const fLeftWing = semanticWallFrame(g, 'left', WING_X0, MAT_ASHLAR);
  const fRight = semanticWallFrame(g, 'right', b, MAT_ASHLAR);

  const segments = [
    [fFrontMain, a, WING_X0],
    [fFrontWing, WING_X0, b],
    [fRear, a, b],
    [fLeftMain, c, MAIN_Z1],
    [fLeftWing, MAIN_Z1, d],
    [fRight, c, d],
  ];

  for (const [stamp, u0, u1] of segments) {
    stamp(u0, grade, 1, u1, grade + 3, 2, P.plinthStoneXY, MAT_STONE);
    stamp(u0, grade + 4, 1, u1, grade + 5, 3, P.quoinLight, MAT_ASHLAR);
    stamp(u0, 34, 1, u1, 35, 2, P.quoinMid, MAT_ASHLAR);
    addJettyCornice(stamp, u0, u1, 59, P);
    addHalfTimberBand(stamp, u0, u1, 65, 106, 12, P);
    addJettyCornice(stamp, u0, u1, 107, P);
    addCornerQuoins(stamp, u0, 1, grade + 6, 57, P);
    addCornerQuoins(stamp, u1, -1, grade + 6, 57, P);
  }

  // --- FRONT (SOUTH) MAIN INN HALL FACADE (z = 102, x = 18..136) ---
  for (const px of [28, 76, 120]) {
    steppedPier(fFrontMain, { center: px, base: grade, spring: 58, half: 3, stone: P.quoinLight, trim: P.stoneDarkFlat });
  }
  addInnDiningWindow(g, fFrontMain, 'front', MAIN_Z1, 52, 20, 14, 28, P, glassSpecs);
  g.clearBox(82, grade + 1, MAIN_Z1 - 6, 111, 54, MAIN_Z1 + 5);
  archRing(fFrontMain, {
    center: 97,
    spring: 40,
    radius: 15,
    thickness: 3,
    depth: 5,
    stone: P.quoinLight,
    joint: P.mortarJoint,
    key: P.quoinAccent,
  });
  fFrontMain(79, grade + 1, -2, 81, 54, 3, P.quoinLight, MAT_ASHLAR);
  fFrontMain(112, grade + 1, -2, 114, 54, 3, P.quoinLight, MAT_ASHLAR);
  clampBox(g, 82, grade + 1, MAIN_Z1 - 5, 83, 44, MAIN_Z1 - 1, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 110, grade + 1, MAIN_Z1 - 5, 111, 44, MAIN_Z1 - 1, P.timberDarkFlat, MAT_TIMBER);
  addWallLantern(g, 78, 52, MAIN_Z1 + 5, P.brass, P.iron, P.lanternGlow);
  addWallLantern(g, 115, 52, MAIN_Z1 + 5, P.brass, P.iron, P.lanternGlow);
  g.clearBox(88, FLOOR2_Y + 1, MAIN_Z1 - 6, 105, 100, MAIN_Z1 + 4);
  fFrontMain(85, FLOOR2_Y + 1, -2, 87, 101, 2, P.timberDarkFlat, MAT_TIMBER);
  fFrontMain(106, FLOOR2_Y + 1, -2, 108, 101, 2, P.timberDarkFlat, MAT_TIMBER);
  fFrontMain(85, 101, -1, 108, 103, 3, P.timberDarkFlat, MAT_TIMBER);
  addUpperCasementWindow(g, fFrontMain, 'front', MAIN_Z1, 52, 74, 8, 22, P, glassSpecs);

  // --- FRONT (SOUTH) EAST WING FACADE (z = 144, x = 136..224) ---
  for (const px of [146, 214]) {
    steppedPier(fFrontWing, { center: px, base: grade, spring: 58, half: 3, stone: P.quoinLight, trim: P.stoneDarkFlat });
  }
  addInnDiningWindow(g, fFrontWing, 'front', d, 180, 20, 16, 28, P, glassSpecs);
  addUpperCasementWindow(g, fFrontWing, 'front', d, 162, 74, 7, 22, P, glassSpecs);
  addUpperCasementWindow(g, fFrontWing, 'front', d, 198, 74, 7, 22, P, glassSpecs);

  // --- LEFT (WEST) INNER WING WALL FACING COACHING YARD (x = 136, z = 102..144) ---
  g.clearBox(WING_X0 - 4, grade + 1, 110, WING_X0 + 6, 52, 135);
  archRing(fLeftWing, {
    center: 122,
    spring: 39,
    radius: 13,
    thickness: 3,
    depth: 5,
    stone: P.quoinLight,
    joint: P.mortarJoint,
    key: P.quoinAccent,
  });
  fLeftWing(107, grade + 1, -2, 109, 52, 3, P.quoinLight, MAT_ASHLAR);
  fLeftWing(136, grade + 1, -2, 138, 52, 3, P.quoinLight, MAT_ASHLAR);
  clampBox(g, WING_X0 + 1, grade + 1, 110, WING_X0 + 5, 42, 111, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, WING_X0 + 1, grade + 1, 134, WING_X0 + 5, 42, 135, P.timberDarkFlat, MAT_TIMBER);
  addWallLantern(g, WING_X0 - 5, 51, 107, P.brass, P.iron, P.lanternGlow);
  addUpperCasementWindow(g, fLeftWing, 'left', WING_X0, 123, 74, 7, 22, P, glassSpecs);

  // --- LEFT (WEST) ROYAL ROAD WALL (x = 18, z = 18..102) ---
  for (const pz of [28, 60, 92]) {
    steppedPier(fLeftMain, { center: pz, base: grade, spring: 58, half: 3, stone: P.quoinLight, trim: P.stoneDarkFlat });
  }
  addInnDiningWindow(g, fLeftMain, 'left', a, 44, 20, 9, 26, P, glassSpecs);
  addInnDiningWindow(g, fLeftMain, 'left', a, 76, 20, 9, 26, P, glassSpecs);
  addUpperCasementWindow(g, fLeftMain, 'left', a, 44, 74, 7, 22, P, glassSpecs);
  addUpperCasementWindow(g, fLeftMain, 'left', a, 76, 74, 7, 22, P, glassSpecs);

  // --- RIGHT (EAST) CARAVAN LANE WALL (x = 224, z = 18..144) ---
  for (const pz of [28, 64, 100, 134]) {
    steppedPier(fRight, { center: pz, base: grade, spring: 58, half: 3, stone: P.quoinLight, trim: P.stoneDarkFlat });
  }
  addInnDiningWindow(g, fRight, 'right', b, 46, 20, 9, 26, P, glassSpecs);
  addBlindStoneArch(fRight, 82, 20, 8, 26, P);
  addInnDiningWindow(g, fRight, 'right', b, 117, 20, 9, 26, P, glassSpecs);
  addUpperCasementWindow(g, fRight, 'right', b, 46, 74, 7, 22, P, glassSpecs);
  addUpperCasementWindow(g, fRight, 'right', b, 82, 74, 7, 22, P, glassSpecs);
  addUpperCasementWindow(g, fRight, 'right', b, 117, 74, 7, 22, P, glassSpecs);

  // --- REAR (NORTH) POST ROAD WALL (z = 18, x = 18..224) ---
  for (const px of [28, 92, 146, 214]) {
    steppedPier(fRear, { center: px, base: grade, spring: 58, half: 3, stone: P.quoinLight, trim: P.stoneDarkFlat });
  }
  g.clearBox(158, grade + 1, c - 4, 181, 52, c + 6);
  archRing(fRear, {
    center: 170,
    spring: 40,
    radius: 12,
    thickness: 3,
    depth: 4,
    stone: P.quoinLight,
    joint: P.mortarJoint,
    key: P.quoinAccent,
  });
  addInnDiningWindow(g, fRear, 'rear', c, 119, 20, 10, 26, P, glassSpecs);
  addBlindStoneArch(fRear, 40, 20, 6, 24, P);
  addBlindStoneArch(fRear, 198, 20, 6, 24, P);
  addUpperCasementWindow(g, fRear, 'rear', c, 40, 74, 6, 22, P, glassSpecs);
  addUpperCasementWindow(g, fRear, 'rear', c, 119, 74, 8, 22, P, glassSpecs);
  addUpperCasementWindow(g, fRear, 'rear', c, 170, 74, 8, 22, P, glassSpecs);
  addUpperCasementWindow(g, fRear, 'rear', c, 198, 74, 6, 22, P, glassSpecs);

  // =========================================================================
  // 4. CARVED TIMBER BRACKET GALLERY (2F OVERLOOKING COACHING YARD)
  // =========================================================================
  clampBox(g, 24, FLOOR2_Y - 1, MAIN_Z1 + 1, WING_X0 - 2, FLOOR2_Y, MAIN_Z1 + 15, P.timberPlank, MAT_TIMBER);
  clampBox(g, 24, FLOOR2_Y - 2, MAIN_Z1 + 14, WING_X0 - 2, FLOOR2_Y - 1, MAIN_Z1 + 16, P.timberDarkFlat, MAT_TIMBER);
  for (let bx = 28; bx <= 130; bx += 17) {
    clampBox(g, bx - 1, FLOOR2_Y - 4, MAIN_Z1 + 1, bx + 1, FLOOR2_Y - 2, MAIN_Z1 + 14, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, bx - 1, FLOOR2_Y - 7, MAIN_Z1 + 1, bx + 1, FLOOR2_Y - 5, MAIN_Z1 + 9, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, bx - 1, FLOOR2_Y - 10, MAIN_Z1 + 1, bx + 1, FLOOR2_Y - 8, MAIN_Z1 + 5, P.timberLightFlat, MAT_TIMBER);
    clampBox(g, bx - 1, FLOOR2_Y + 1, MAIN_Z1 + 14, bx + 1, PLATE_Y - 4, MAIN_Z1 + 16, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, bx - 1, PLATE_Y - 9, MAIN_Z1 + 12, bx + 1, PLATE_Y - 5, MAIN_Z1 + 15, P.timberLightFlat, MAT_TIMBER);
  }
  clampBox(g, 24, PLATE_Y - 5, MAIN_Z1 + 13, WING_X0 - 1, PLATE_Y - 3, MAIN_Z1 + 16, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 24, FLOOR2_Y + 1, MAIN_Z1 + 14, WING_X0 - 2, FLOOR2_Y + 2, MAIN_Z1 + 16, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 24, FLOOR2_Y + 13, MAIN_Z1 + 14, WING_X0 - 2, FLOOR2_Y + 14, MAIN_Z1 + 16, P.timberLightFlat, MAT_TIMBER);
  for (let ux = 26; ux <= 132; ux += 4) {
    clampBox(g, ux, FLOOR2_Y + 3, MAIN_Z1 + 15, ux, FLOOR2_Y + 12, MAIN_Z1 + 15, P.timberDarkFlat, MAT_TIMBER);
  }
  clampBox(g, 24, FLOOR2_Y + 13, MAIN_Z1 + 1, 25, FLOOR2_Y + 14, MAIN_Z1 + 16, P.timberLightFlat, MAT_TIMBER);
  for (let uz = MAIN_Z1 + 3; uz <= MAIN_Z1 + 13; uz += 4) {
    clampBox(g, 24, FLOOR2_Y + 3, uz, 25, FLOOR2_Y + 12, uz, P.timberDarkFlat, MAT_TIMBER);
  }
  for (const fx of [42, 72, 118]) {
    clampBox(g, fx - 6, FLOOR2_Y + 10, MAIN_Z1 + 17, fx + 6, FLOOR2_Y + 13, MAIN_Z1 + 19, P.terracottaFlat, MAT_TILE);
    clampBox(g, fx - 5, FLOOR2_Y + 14, MAIN_Z1 + 17, fx + 5, FLOOR2_Y + 16, MAIN_Z1 + 19, P.foliageA, MAT_FOLIAGE);
    clampBox(g, fx - 3, FLOOR2_Y + 15, MAIN_Z1 + 18, fx - 1, FLOOR2_Y + 16, MAIN_Z1 + 19, P.flowerBloom, MAT_FOLIAGE);
    clampBox(g, fx + 2, FLOOR2_Y + 15, MAIN_Z1 + 18, fx + 4, FLOOR2_Y + 16, MAIN_Z1 + 19, P.brassBright, MAT_FOLIAGE);
  }

  // =========================================================================
  // 5. FIXED WROUGHT-IRON CORNER BRACKET (HOLDS SEPARABLE `inn_carriage_wheel_sign`)
  // =========================================================================
  clampBox(g, WING_X0 - 2, 62, d - 2, WING_X0 - 1, 86, d + 2, P.iron, MAT_FORGED);
  clampBox(g, WING_X0 - 32, 84, d - 1, WING_X0 - 2, 86, d + 1, P.iron, MAT_FORGED);
  for (let s = 0; s <= 18; s += 1) {
    const sx = WING_X0 - 2 - s;
    const sy = 66 + s;
    clampBox(g, sx - 1, sy, d, sx, sy + 1, d, P.iron, MAT_FORGED);
  }
  clampBox(g, WING_X0 - 36, 84, d, WING_X0 - 33, 85, d, P.brass, MAT_BRASS);
  clampBox(g, WING_X0 - 31, 87, d, WING_X0 - 29, 89, d, P.iron, MAT_FORGED);
  addWallLantern(g, WING_X0 - 5, 62, d + 4, P.brass, P.iron, P.lanternGlow);

  // =========================================================================
  // 6. DRY-STONE STABLE WATERING TROUGH CAVITY, HAY MANGER & BARRELS
  // =========================================================================
  clampBox(g, 104, grade, 122, 128, 20, 134, P.plinthStoneXY, MAT_STONE);
  clampBox(g, 103, 19, 121, 129, 20, 135, P.quoinLight, MAT_ASHLAR);
  g.clearBox(106, 12, 124, 126, 21, 132);
  clampBox(g, 103, 18, 127, 105, 19, 129, P.iron, MAT_FORGED);

  clampBox(g, 76, grade + 1, 126, 98, grade + 10, 134, P.timberDarkFlat, MAT_TIMBER);
  g.clearBox(78, grade + 4, 128, 96, grade + 10, 132);
  clampBox(g, 78, grade + 4, 128, 96, grade + 9, 132, P.hayGold, MAT_THATCH);
  addHayBale(g, 24, grade + 1, 114, 12, 8, 10, P);
  addHayBale(g, 38, grade + 1, 115, 11, 8, 9, P);
  addHayBale(g, 28, grade + 9, 115, 10, 7, 9, P);
  addSupplyBarrel(g, 126, grade + 1, 107, 4, 10, P);
  addSupplyBarrel(g, 142, grade + 1, d + 5, 4, 10, P);
  addSupplyBarrel(g, 152, grade + 1, d + 5, 4, 10, P);

  // =========================================================================
  // 7. WALKABLE 2-STORY INTERIOR: INN HALL, STABLE BAY, HEARTH & STAIRS
  // =========================================================================
  clampBox(g, 104, grade + 1, 34, 154, grade + 12, 41, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 103, grade + 13, 33, 155, grade + 14, 42, P.timberPlank, MAT_TIMBER);
  addSupplyBarrel(g, 114, grade + 1, 28, 4, 9, P);
  addSupplyBarrel(g, 126, grade + 1, 28, 4, 9, P);
  addSupplyBarrel(g, 138, grade + 1, 28, 4, 9, P);
  for (const [tx, tz] of [[44, 52], [44, 74], [116, 68]]) {
    clampBox(g, tx - 14, grade + 8, tz - 5, tx + 14, grade + 9, tz + 5, P.timberPlank, MAT_TIMBER);
    clampBox(g, tx - 11, grade + 1, tz - 4, tx - 9, grade + 7, tz + 4, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, tx + 9, grade + 1, tz - 4, tx + 11, grade + 7, tz + 4, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, tx - 12, grade + 5, tz - 9, tx + 12, grade + 5, tz - 7, P.timberLightFlat, MAT_TIMBER);
    clampBox(g, tx - 12, grade + 5, tz + 7, tx + 12, grade + 5, tz + 9, P.timberLightFlat, MAT_TIMBER);
  }

  // 1F East Stable Bay: 3 timber horse stalls & hay mangers
  for (const sz of [100, 113, 126, 137]) {
    clampBox(g, 188, grade + 1, sz, 217, grade + 18, sz + 1, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, 188, grade + 19, sz, 189, grade + 24, sz + 1, P.timberLightFlat, MAT_TIMBER);
  }
  for (const sz of [104, 117, 130]) {
    clampBox(g, 208, grade + 6, sz, 216, grade + 11, sz + 6, P.timberLightFlat, MAT_TIMBER);
    clampBox(g, 209, grade + 9, sz + 1, 215, grade + 12, sz + 5, P.hayGold, MAT_THATCH);
  }

  // Interior Oak Staircase along northeast hall wall
  g.clearBox(194, FLOOR2_Y - 2, 30, 217, FLOOR2_Y + 1, 86);
  const stairSteps = 27;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 84 - s * 2;
    clampBox(g, 196, FLOOR1_Y + 1, sz - 1, 216, sy, sz, P.timberPlank, MAT_TIMBER);
    clampBox(g, 195, sy + 1, sz, 196, sy + 10, sz, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, 195, sy + 10, sz - 1, 196, sy + 11, sz + 1, P.timberLightFlat, MAT_TIMBER);
  }
  clampBox(g, 193, FLOOR2_Y + 1, 30, 194, FLOOR2_Y + 12, 86, P.timberDarkFlat, MAT_TIMBER);
  for (let z = 34; z <= 82; z += 6) {
    g.clearBox(193, FLOOR2_Y + 3, z, 194, FLOOR2_Y + 10, z + 3);
  }

  // North Inn Hearth & Tall Stone Chimney with TRUE HOLLOW FLUE (ZERO static fire or smoke!)
  clampBox(g, 54, grade + 1, 14, 74, 38, 30, P.plinthStoneXY, MAT_STONE);
  g.clearBox(59, grade + 2, 22, 69, 30, 32);
  clampBox(g, 58, grade + 1, 20, 70, grade + 1, 31, P.hearthSoot, MAT_STONE);
  clampBox(g, 52, 31, 21, 76, 35, 32, P.quoinLight, MAT_ASHLAR);
  clampBox(g, 56, 38, 12, 72, 142, 26, P.plinthStoneXY, MAT_STONE);
  clampBox(g, 57, 143, 13, 71, 173, 25, P.stoneWallXY, MAT_ASHLAR);
  clampBox(g, 55, 173, 11, 73, 176, 27, P.quoinLight, MAT_ASHLAR);
  clampBox(g, 56, 177, 12, 72, CHIMNEY_TOP_Y, 26, P.roofRidge, MAT_TILE);
  g.clearBox(61, 16, 16, 67, CHIMNEY_TOP_Y + 1, 22);

  // 2F Guest Gallery Chambers
  clampBox(g, 76, FLOOR2_Y + 1, 24, 78, PLATE_Y - 2, 70, P.timberDarkFlat, MAT_TIMBER);
  g.clearBox(76, FLOOR2_Y + 1, 52, 78, FLOOR2_Y + 34, 68);
  clampBox(g, 136, FLOOR2_Y + 1, 24, 138, PLATE_Y - 2, 70, P.timberDarkFlat, MAT_TIMBER);
  g.clearBox(136, FLOOR2_Y + 1, 52, 138, FLOOR2_Y + 34, 68);
  for (const [bx, bz, blanket] of [[34, 34, P.blanketCrimson], [96, 34, P.blanketTeal], [156, 108, P.blanketCrimson]]) {
    clampBox(g, bx, FLOOR2_Y + 1, bz, bx + 18, FLOOR2_Y + 6, bz + 12, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, bx + 1, FLOOR2_Y + 7, bz + 1, bx + 17, FLOOR2_Y + 9, bz + 11, P.linenCream, MAT_SILK);
    clampBox(g, bx + 6, FLOOR2_Y + 8, bz + 1, bx + 17, FLOOR2_Y + 10, bz + 11, blanket, MAT_FABRIC);
  }
  addHayBale(g, 192, FLOOR2_Y + 1, 114, 14, 9, 12, P);
  addHayBale(g, 194, FLOOR2_Y + 10, 116, 11, 8, 10, P);

  // =========================================================================
  // 8. HEAVY INTERSECTING L-WING ROOF & DORMER
  // =========================================================================
  const over = 8;
  for (let x = a - over + 4; x <= b + over - 4; x += 6) {
    clampBox(g, x, plate - 2, c - over + 1, x + 1, plate - 1, c, P.timberDarkFlat, MAT_TIMBER);
    const zSouth = x >= WING_X0 ? d : MAIN_Z1;
    clampBox(g, x, plate - 2, zSouth, x + 1, plate - 1, zSouth + over - 1, P.timberDarkFlat, MAT_TIMBER);
  }
  for (let z = c - over + 4; z <= d + over - 4; z += 6) {
    const xWest = z <= MAIN_Z1 ? a : WING_X0;
    clampBox(g, xWest - over + 1, plate - 2, z, xWest, plate - 1, z + 1, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, b, plate - 2, z, b + over - 1, plate - 1, z + 1, P.timberDarkFlat, MAT_TIMBER);
  }

  const mainCz = (c + MAIN_Z1) * 0.5; // 60
  const mainHalfZ = (MAIN_Z1 - c) * 0.5 + over; // 50
  const mainRise = 46;
  for (let z = c - over; z <= MAIN_Z1 + over; z += 1) {
    const v = Math.abs(z - mainCz) / mainHalfZ;
    const h = plate + Math.round(mainRise * Math.max(0, 1 - v));
    const rib = Math.floor(Math.abs(z - mainCz) / 4) % 2 === 0 ? 1 : 0;
    const col = rib ? P.roofMain : P.roofAlt;
    if (z >= c && z <= MAIN_Z1) {
      clampBox(g, a, plate, z, a + 5, Math.max(plate, h - 2), z, P.plasterWarmZY, MAT_PLASTER);
      clampBox(g, b - 5, plate, z, b, Math.max(plate, h - 2), z, P.plasterWarmZY, MAT_PLASTER);
      if (Math.abs(z - mainCz) <= 1 || Math.abs(z - mainCz) === 18) {
        clampBox(g, a - 2, plate, z, a, Math.max(plate, h - 2), z, P.timberDarkFlat, MAT_TIMBER);
        clampBox(g, b, plate, z, b + 2, Math.max(plate, h - 2), z, P.timberDarkFlat, MAT_TIMBER);
      }
    }
    clampBox(g, a - over, Math.max(plate, h - 2), z, b + over, h + rib, z, col, MAT_TILE);
    clampBox(g, a - over, Math.max(plate, h - 3), z, a - over + 1, h + 1, z, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, b + over - 1, Math.max(plate, h - 3), z, b + over, h + 1, z, P.timberDarkFlat, MAT_TIMBER);
  }
  for (let dz = 0; dz <= 12; dz += 1) {
    const gy = plate + 1 - Math.round(dz * 0.45);
    const col = Math.floor(dz / 3) % 2 === 0 ? P.roofMain : P.roofAlt;
    clampBox(g, 22, gy - 2, MAIN_Z1 + 6 + dz, WING_X0, gy, MAIN_Z1 + 6 + dz, col, MAT_TILE);
  }
  clampBox(g, a - over, 158, mainCz - 2, b + over, 160, mainCz + 2, P.roofRidge, MAT_TILE);
  clampBox(g, a - over + 1, 161, mainCz, b + over - 1, 161, mainCz, P.roofCrest, MAT_TILE);

  const wingCx = (WING_X0 + b) * 0.5; // 180
  const wingHalfX = (b - WING_X0) * 0.5 + over; // 52
  const wingRise = 44;
  for (let x = WING_X0 - over; x <= b + over; x += 1) {
    const u = Math.abs(x - wingCx) / wingHalfX;
    const h = plate + Math.round(wingRise * Math.max(0, 1 - u));
    const rib = Math.floor(Math.abs(x - wingCx) / 4) % 2 === 0 ? 1 : 0;
    const col = rib ? P.roofMain : P.roofAlt;
    if (x >= WING_X0 && x <= b) {
      clampBox(g, x, plate, d - 5, x, Math.max(plate, h - 2), d, P.plasterWarmXY, MAT_PLASTER);
      if (Math.abs(x - wingCx) <= 1 || Math.abs(x - wingCx) === 16) {
        clampBox(g, x, plate, d, x, Math.max(plate, h - 2), d + 2, P.timberDarkFlat, MAT_TIMBER);
      }
    }
    clampBox(g, x, Math.max(plate, h - 2), mainCz, x, h + rib, d + over, col, MAT_TILE);
    clampBox(g, x, Math.max(plate, h - 3), d + over - 1, x, h + 1, d + over, P.timberDarkFlat, MAT_TIMBER);
  }
  clampBox(g, wingCx - 2, 156, mainCz, wingCx + 2, 158, d + over, P.roofRidge, MAT_TILE);
  clampBox(g, wingCx - 5, 126, d - 2, wingCx + 5, 136, d + 2, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, wingCx - 3, 128, d - 1, wingCx + 3, 134, d + 1, P.windowGlow, MAT_LAMP);
  clampBox(g, wingCx, 158, d + 4, wingCx, 170, d + 4, P.iron, MAT_FORGED);
  clampBox(g, wingCx - 6, 166, d + 4, wingCx + 6, 167, d + 4, P.brassBright, MAT_BRASS);

  // South-facing gabled attic dormer over Main Inn Hall
  clampBox(g, 78, 114, 80, 102, 134, 102, P.plasterWarmXY, MAT_PLASTER);
  g.clearBox(81, 117, 98, 99, 131, 104);
  clampBox(g, 78, 114, 101, 80, 134, 103, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 100, 114, 101, 102, 134, 103, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 82, 118, 99, 98, 130, 99, P.windowGlow, MAT_LAMP);
  clampBox(g, 90, 118, 101, 90, 130, 102, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 82, 124, 101, 98, 124, 102, P.timberDarkFlat, MAT_TIMBER);
  for (let x = 75; x <= 105; x += 1) {
    const du = Math.abs(x - 90) / 15;
    const dh = 132 + Math.round(11 * Math.max(0, 1 - du));
    clampBox(g, x, dh - 2, 78, x, dh, 106, P.roofMain, MAT_TILE);
  }
  clampBox(g, 89, 143, 78, 91, 144, 106, P.roofRidge, MAT_TILE);

  // =========================================================================
  // 9. SLOPED OCHRE-AND-CREAM STRIPED AWNINGS & VERTICAL VALANCES (`0.00 vox` PIN GAP)
  // =========================================================================
  addInnWindowAwning(g, 'front', MAIN_Z1, 34, 70, 58, 10, P, clothSpecs, 0.32);
  addInnWindowAwning(g, 'front', d, 156, 204, 58, 10, P, clothSpecs, 0.32);
  addInnWindowAwning(g, 'left', a, 34, 86, 58, 10, P, clothSpecs, 0.32);

  // Re-assert clear portals, dry watering trough cavity & TRUE hollow chimney flue
  g.clearBox(82, grade + 1, MAIN_Z1 - 6, 111, 54, MAIN_Z1 + 5);
  g.clearBox(WING_X0 - 4, grade + 1, 110, WING_X0 + 6, 52, 135);
  g.clearBox(158, grade + 1, c - 4, 181, 52, c + 6);
  g.clearBox(88, FLOOR2_Y + 1, MAIN_Z1 - 6, 105, 100, MAIN_Z1 + 4);
  g.clearBox(106, 12, 124, 126, 21, 132);
  g.clearBox(61, 16, 16, 67, CHIMNEY_TOP_Y + 1, 22);

  // =========================================================================
  // 10. POST-SCULPT `measureOccupiedBounds`, KINETIC WHEEL SIGN & SINGLE `root` INSPECT
  // =========================================================================
  ctx?.inspectGrid?.(g, 'root');
  const occ = measureOccupiedBounds(g);
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - occ.cx) * VOXEL_SIZE),
      r4((y - occ.minVY) * VOXEL_SIZE),
      r4((z - occ.cz) * VOXEL_SIZE),
    ]);

  const wheelSignGrid = buildWheelSignGrid(P);
  const wheelSignBuilt = buildKineticSubmesh(
    WHEEL_SIGN_NODE,
    wheelSignGrid,
    [WING_X0 - 28, 60, d - 3],
    SIGN_PIVOT_GRID,
    occ,
    lodLevel,
    ctx,
  );

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
      const rotY =
        gs.face === 'front' ? 0 : gs.face === 'rear' ? Math.PI : gs.face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;
      return Object.freeze({
        position: local(vx, gs.v, vz),
        rotation: Object.freeze([0, r4(rotY), 0]),
        size: Object.freeze(gs.size),
        tint: gs.tint,
      });
    }),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) =>
      Object.freeze({
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        rotation: Object.freeze((cs.rotation || [0, 0, 0]).map((v) => r4(v))),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin || 'top',
        kind: cs.kind || 'awning',
        amplitude: cs.amplitude ?? 0.035,
        phase: r3(idx * 0.73),
      }),
    ),
  );

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: wheelSignBuilt.pivotWorld }),
  ]);

  const effectiveCtx = { ...ctx, lodLevel, inspectGrid: undefined };
  const handle = finish(idArg || entryId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
    groundOffsetY: 0,
  });

  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(wheelSignBuilt.node);
    handle.object3D.getObjectByName = (targetName) =>
      handle.object3D.children.find((ch) => ch?.name === targetName) ?? null;
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }

  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.kineticParts = runtimeKineticParts;
  handle.furnishingMeta = furnishingMeta;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.fluidContainers = fluidContainers;
  handle.roomKit = roomKit;
  return handle;
}

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);

export function build(...args) {
  const ctx =
    args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])
      ? args[0]
      : args[1] && typeof args[1] === 'object'
        ? args[1]
        : {};
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(resolvedId, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan =
      layout?.planId === 'plan_alt' ||
      (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim =
      Array.isArray(layout?.slots) &&
      layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs =
        Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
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
    const prevMeta = handle.interiorMeta && typeof handle.interiorMeta === 'object' ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.fluidContainers = fluidContainers;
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
  fluidContainers,
  build,
  buildVisual,
});
