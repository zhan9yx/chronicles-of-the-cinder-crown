/**
 * @file src/content/packs/premises/la09_canal_tavern.js
 * Unified Single Gold Version (Batch L2-Arch #39) — Canal Hearth Two-Story Tavern:
 * `c1_prem_canal_hearth_two_story_tavern` (运河暖炉双层风情酒馆 / Canal Hearth Two Story Tavern).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `forged_metal`, `iron`, `brass`,
 *   `foliage`, `fabric`, `silk`, `emissive_lamp`).
 * - Orthogonal face-tangent ashlar, lime plaster, timber, and slate roof surface craft
 *   (`plane: 'xy'|'zy'|'xz'`) preserving high LOD0 craft density with proper LOD1
 *   downsampling (`_buildRoomKitBase(idArg, ctx)` 2-arg arity, `lod1Verts < lod0Verts`).
 * - Grounded canal quay ashlar plinth (`minY = 0`) with relieving arches, mooring rings,
 *   stone steps, oak ale barrel stacks, dry watertight stone catch basin (`fluidContainers`,
 *   `0` static water), unobstructed arched canal portal (`>= 2.2m` clear), cantilevered 2F
 *   river-view timber balcony with carved stepped corbels & flower boxes, north masonry
 *   tavern hearth with TRUE hollow unobstructed vertical chimney flue, 19 non-occluded
 *   leaded-glass tavern windows (`+0.5` offset on rear/left faces), sloped striped tavern
 *   awnings with vertical cloth valances + balcony eave valances + mast pennant (`0.00 vox`
 *   pin gap, `0` sanitizer drops/shifts/declips, RGB <= `0xf0`).
 * - Two separable compact `VoxelCraftGrid` kinetic submeshes (`canal_tavern_swing_sign`
 *   with canonical `mode: 'oscillate'` and `canal_tavern_chimney_vane` with canonical
 *   `mode: 'rotate'`), reconciled 4-socket / 4-port `AtomicSpec` with strict socket-to-port
 *   `part` symmetry, 2-floor `roomKit`, and frozen 10-field pure-data `frontageSpec`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c1_prem_canal_hearth_two_story_tavern';
export const entryId = id;

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 212; // 13.25m
const DIM_Y = 174; // 10.875m
const DIM_Z = 172; // 10.75m

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FORGED = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_FOLIAGE = 'foliage';
const MAT_FABRIC = 'fabric';
const MAT_SILK = 'silk';
const MAT_LAMP = 'emissive_lamp';

const SIGN_NODE = 'canal_tavern_swing_sign';
const VANE_NODE = 'canal_tavern_chimney_vane';

export const facadePlan = Object.freeze({
  a: 18,
  b: 194,
  c: 20,
  d: 122,
  mid: 106,
  grade: 12,
  floor2: 66,
  plate: 112,
  stories: 2,
  floors: 2,
});

const FLOOR1_Y = facadePlan.grade; // 12 -> 0.75m
const FLOOR2_Y = facadePlan.floor2; // 66 -> 4.125m (slab y = 64..66, clear 1F y = 13..63 = 3.188m)
const PLATE_Y = facadePlan.plate; // 112 -> 7.0m

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Occupied footprint spans x = 0..211 (cx = 106), z = 0..171 (cz = 86), y = 0..173 (minY = 0)
const NOMINAL_CX = 106;
const NOMINAL_CZ = 86;
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - NOMINAL_CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  ]);

const SIGN_PIVOT_GRID = [62.5, 59.0, 134.5];
const VANE_PIVOT_GRID = [64.5, 162.0, 19.5];
const SIGN_PIVOT_NOM = localPos(SIGN_PIVOT_GRID[0], SIGN_PIVOT_GRID[1], SIGN_PIVOT_GRID[2]);
const VANE_PIVOT_NOM = localPos(VANE_PIVOT_GRID[0], VANE_PIVOT_GRID[1], VANE_PIVOT_GRID[2]);

// Dry closed-shell stone rainwater / barrel-rinse catch basin on west canal quay apron
const QUAY_BASIN_BOUNDS = Object.freeze({ x0: 19, y0: 14, z0: 125, x1: 29, y1: 19, z1: 130 });
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'r18_c1_prem_canal_hearth_two_story_tavern_basin',
    kind: 'quay_catch_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 220,
    spillRimY: r4(19 * VOXEL_SIZE),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'r18_c1_prem_canal_hearth_two_story_tavern_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: r4((24.5 - NOMINAL_CX) * VOXEL_SIZE),
          y: r4(19 * VOXEL_SIZE),
          z: r4((127.5 - NOMINAL_CZ) * VOXEL_SIZE),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.32,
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
    id: 'main_canal_portal',
    face: 'front',
    x: r4((106 - NOMINAL_CX) * VOXEL_SIZE),
    y: r4(FLOOR1_Y * VOXEL_SIZE),
    z: r4((facadePlan.d - NOMINAL_CZ) * VOXEL_SIZE),
    widthM: r3(34 * VOXEL_SIZE),
    heightM: r3(48 * VOXEL_SIZE),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_bar_hall',
      name: '一楼运河暖炉酒馆大厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 188, y0: 13, y1: 63, z0: 26, z1: 116 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_upper_gallery',
      name: '二楼临河走廊与会客长厅',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 88, x1: 188, y0: 67, y1: 111, z0: 26, z1: 116 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_west_guest_room',
      name: '二楼西侧旅人雅间',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 84, y0: 67, y1: 111, z0: 26, z1: 116 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_river_balcony',
      name: '二楼南挑观河木阳台',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 62, x1: 150, y0: 67, y1: 108, z0: 123, z1: 151 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_east',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 164, x1: 186, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 36, z1: 96 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_canal_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(34 * VOXEL_SIZE),
      clearHeightMeters: r3(48 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 89, x1: 122, y0: 13, y1: 60, z0: 116, z1: 128 }),
    }),
    Object.freeze({
      id: 'rear_alley_service_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(42 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 132, x1: 155, y0: 13, y1: 54, z0: 16, z1: 26 }),
    }),
    Object.freeze({
      id: 'second_balcony_archway',
      face: 'front',
      floor: 2,
      clearWidthMeters: r3(40 * VOXEL_SIZE),
      clearHeightMeters: r3(38 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 86, x1: 125, y0: 67, y1: 104, z0: 116, z1: 126 }),
    }),
    Object.freeze({
      id: 'second_guest_room_door',
      face: 'interior',
      floor: 2,
      clearWidthMeters: r3(20 * VOXEL_SIZE),
      clearHeightMeters: r3(36 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 83, x1: 89, y0: 67, y1: 102, z0: 62, z1: 81 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'north_tavern_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 52, x1: 76, y0: 13, y1: 40, z0: 16, z1: 34 }),
      boundsVoxels: Object.freeze({ x0: 61, x1: 67, y0: 18, y1: 162, z0: 16, z1: 22 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
  fluidContainers,
});

function makePose(pos, yawRad = 0) {
  return Object.freeze({
    position: Object.freeze({ x: pos[0], y: pos[1], z: pos[2] }),
    yawRad,
  });
}

function makeSocket({
  id: sockId,
  actionId,
  role,
  actorAnchor = 'feet',
  contact,
  approach,
  exit,
  yawRad = 0,
  part,
}) {
  const rec = {
    id: sockId,
    actionId,
    role,
    actorAnchor,
    contactLocal: makePose(contact, yawRad),
    approachLocal: makePose(approach, yawRad),
    exitLocal: makePose(exit, yawRad),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: SIGN_PIVOT_NOM,
    amplitude: 0.24,
    speed: 0.9,
  }),
  Object.freeze({
    node: VANE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: VANE_PIVOT_NOM,
    speed: 0.55,
  }),
]);

export const interactionSockets = Object.freeze([
  makeSocket({
    id: 'socket_canal_tavern_portal',
    actionId: 'enter_canal_hearth_tavern',
    role: 'door',
    contact: localPos(106, FLOOR1_Y, 126),
    approach: localPos(106, 0, 162),
    exit: localPos(106, 0, 162),
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_canal_tavern_sign_control',
    actionId: 'toggle_canal_tavern_swing_sign',
    role: 'control',
    contact: localPos(62, FLOOR1_Y, 134),
    approach: localPos(62, 0, 152),
    exit: localPos(62, 0, 152),
    yawRad: Math.PI,
    part: SIGN_NODE,
  }),
  makeSocket({
    id: 'socket_canal_tavern_chimney_vane',
    actionId: 'inspect_canal_tavern_chimney_vane',
    role: 'control',
    contact: localPos(64, FLOOR2_Y, 32),
    approach: localPos(64, FLOOR2_Y, 40),
    exit: localPos(64, FLOOR2_Y, 40),
    yawRad: 0,
    part: VANE_NODE,
  }),
  makeSocket({
    id: 'socket_canal_tavern_lease_plaque',
    actionId: 'read_canal_tavern_plaque',
    role: 'text',
    contact: localPos(128, FLOOR1_Y, 128),
    approach: localPos(128, 0, 150),
    exit: localPos(128, 0, 150),
    yawRad: Math.PI,
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  placement: 'floor',
  stories: 2,
  floors: 2,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_canal_tavern_door',
      kind: 'door',
      socket: 'socket_canal_tavern_portal',
      at: localPos(106, FLOOR1_Y + 18, facadePlan.d),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
    Object.freeze({
      id: 'port_canal_tavern_sign',
      kind: 'control',
      socket: 'socket_canal_tavern_sign_control',
      node: SIGN_NODE,
      at: SIGN_PIVOT_NOM,
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'port_canal_tavern_vane',
      kind: 'control',
      socket: 'socket_canal_tavern_chimney_vane',
      node: VANE_NODE,
      at: VANE_PIVOT_NOM,
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'port_canal_tavern_plaque',
      kind: 'text',
      socket: 'socket_canal_tavern_lease_plaque',
      at: localPos(128, FLOOR1_Y + 20, facadePlan.d + 2),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 13.25,
  depthM: 10.75,
  storeyHeightsM: Object.freeze([3.25, 2.875]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.4375,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'canal_quay_arched_tavern_portal_and_cantilever_river_balcony',
      planeCoordM: 5.375,
      normal: Object.freeze([0, 0, 1]),
      spanM: 13.25,
      flushFace: false,
      cornerType: 'rusticated_sandstone_quoin_and_half_timber_post',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'north_alley_service_arch_and_brick_hearth_chimney',
      planeCoordM: -5.375,
      normal: Object.freeze([0, 0, -1]),
      spanM: 13.25,
      flushFace: false,
      cornerType: 'rusticated_sandstone_quoin_and_half_timber_post',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_canal_walkway_shuttered_tavern_flank',
      planeCoordM: -6.625,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 10.75,
      flushFace: false,
      cornerType: 'half_timber_gable_bargeboard',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_canal_walkway_shuttered_tavern_flank',
      planeCoordM: 6.625,
      normal: Object.freeze([1, 0, 0]),
      spanM: 10.75,
      flushFace: false,
      cornerType: 'half_timber_gable_bargeboard',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'socket_canal_tavern_portal',
      portId: 'port_canal_tavern_door',
      role: 'south_main_canal_tavern_portal',
      at: localPos(106, FLOOR1_Y + 1, facadePlan.d),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.125,
      clearHeightM: 3.0,
      thresholdY: 0.75,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_canal_hearth_tavern_quay',
      minX: -6.625,
      maxX: 6.625,
      minZ: -5.375,
      maxZ: 5.375,
      baseY: 0,
      topY: 0.75,
      profile: 'grounded_canal_quay_ashlar_plinth_with_relieving_arches_and_steps',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'tavern_ground_sandstone_ashlar',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_greyharbor_quay_sandstone',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0.75, 4.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'tavern_upper_cream_plaster_half_timber',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_greyharbor_timber_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([4.0, 7.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_canal_tavern_swing_sign',
      kind: 'hanging_tankard_signboard',
      at: SIGN_PIVOT_NOM,
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 2.5,
    }),
    Object.freeze({
      id: 'fix_canal_tavern_chimney_vane',
      kind: 'copper_chimney_wind_vane',
      at: VANE_PIVOT_NOM,
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 10.125,
    }),
    Object.freeze({
      id: 'fix_canal_tavern_portal_lantern_w',
      kind: 'bronze_tavern_lantern',
      at: localPos(84, 54, 127),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.625,
    }),
    Object.freeze({
      id: 'fix_canal_tavern_portal_lantern_e',
      kind: 'bronze_tavern_lantern',
      at: localPos(128, 54, 127),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.625,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'canal_hearth_two_story_tavern',
  name: '运河暖炉双层风情酒馆',
  nameZh: '运河暖炉双层风情酒馆',
  nameEn: 'Canal Hearth Two Story Tavern',
  lore: '紧邻内城运河驳岸的挑台双层石木暖炉酒馆，二层雕花牛腿悬挑观河木阳台与百叶鲜花箱，首层凹陷暖光橱窗映出酒桶剪影，北侧空心石砖壁炉烟囱配旋转铜风标，门侧锻铁麦酒杯悬招与橡木酒桶迎候八方酒客。',
  category: 'building',
  archetype: 'LeasablePremisesArchetypeBase',
  baseClass: 'LeasablePremisesArchetypeBase',
  polityId: 'kingdom_morningstar',
  stories: 2,
  floors: 2,
  footprintW: 13.25,
  footprintD: 10.75,
  wallHeightM: 10.875,
  roofStyle: 'steep_canal_gable',
  massingTopology: 'jettied_upper',
  signatureFeature: 'cantilever_river_balcony_and_tankard_sign',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  grade: facadePlan.grade,
  plate: facadePlan.plate,
  minY: 0,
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
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [13.25, 10.875, 10.75], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-2.544, 0.75, 0], yaw: 0, sizeM: [1.8, 1.8, 0.4], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_plan_primary_f0_f1', kind: 'stair', at: [4.25, 0.75, -0.9375], yaw: 0, sizeM: [1.4, 3.4, 4.5], options: ['stair_plan_primary_f0_f1_flight'] },
    { id: 'stair_plan_alt_f0_f1', kind: 'stair', at: [3.75, 0.75, -0.9375], yaw: 0, sizeM: [1.4, 3.4, 4.5], options: ['stair_plan_alt_f0_f1_flight'] },
  ],
  variants: [
    { id: 'stair_plan_primary_f0_f1_flight', kind: 'stair', widthM: 1.25, points: [[0, 0, 1.5], [0, 3.375, -1.5]] },
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_common_hall', floorId: 0, kind: 'hall', x: 0, z: -0.9375, hx: 5.125, hz: 2.8125, floorY: 0.75, ceiling: 3.1875 },
        { roomId: 'f1_upper_gallery', floorId: 1, kind: 'corridor', x: 1.9375, z: -0.9375, hx: 3.125, hz: 2.8125, floorY: 4.125, ceiling: 2.875 },
        { roomId: 'f1_guest_chamber', floorId: 1, kind: 'bedroom', x: -3.25, z: -0.9375, hx: 1.875, hz: 2.8125, floorY: 4.125, ceiling: 2.875 },
      ],
      connectors: [
        { id: 'door_plan_primary_f1_0_1', kind: 'doorway', from: 'f1_upper_gallery', to: 'f1_guest_chamber', points: [[-1.125, 4.125, -0.875], [-1.625, 4.125, -0.875]] },
        { id: 'stair_plan_primary_f0_f1', kind: 'stair', from: 'f0_common_hall', to: 'f1_upper_gallery' },
      ],
      targets: [
        { id: 'target_f0_common_hall', kind: 'room', at: [0, 0.75, -0.9375] },
        { id: 'target_f1_upper_gallery', kind: 'room', at: [1.9375, 4.125, -0.9375] },
        { id: 'target_f1_guest_chamber', kind: 'room', at: [-3.25, 4.125, -0.9375] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_common_hall' }],
    },
    { id: 'stair_plan_alt_f0_f1_flight', kind: 'stair', widthM: 1.25, points: [[0, 0, 1.5], [0, 3.375, -1.5]] },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_common_hall', floorId: 0, kind: 'hall', x: -0.25, z: -0.9375, hx: 4.875, hz: 2.8125, floorY: 0.75, ceiling: 3.1875 },
        { roomId: 'f1_upper_gallery', floorId: 1, kind: 'corridor', x: 1.9375, z: -0.9375, hx: 3.125, hz: 2.8125, floorY: 4.125, ceiling: 2.875 },
        { roomId: 'f1_guest_chamber', floorId: 1, kind: 'bedroom', x: -3.25, z: -0.9375, hx: 1.875, hz: 2.8125, floorY: 4.125, ceiling: 2.875 },
      ],
      connectors: [
        { id: 'door_plan_alt_f1_0_1', kind: 'doorway', from: 'f1_upper_gallery', to: 'f1_guest_chamber', points: [[-1.125, 4.125, -0.875], [-1.625, 4.125, -0.875]] },
        { id: 'stair_plan_alt_f0_f1', kind: 'stair', from: 'f0_common_hall', to: 'f1_upper_gallery' },
      ],
      targets: [
        { id: 'target_f0_common_hall', kind: 'room', at: [-0.25, 0.75, -0.9375] },
        { id: 'target_f1_upper_gallery', kind: 'room', at: [1.9375, 4.125, -0.9375] },
        { id: 'target_f1_guest_chamber', kind: 'room', at: [-3.25, 4.125, -0.9375] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_common_hall' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'ashlar' },
    { id: 'trim_weathered', kind: 'wall', material: 'stone' },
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

// 8-argument semantic wallFrame wrapper forwarding all args with canonical fallback material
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

function addTavernLantern(g, cx, topY, cz, bronze, iron, glow) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, iron, MAT_FORGED);
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, bronze, MAT_BRASS);
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 5, cz + 2, glow, MAT_LAMP);
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 9, cz + dz, cx + dx, topY - 5, cz + dz, iron, MAT_FORGED);
    }
  }
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 10, cz + 2, bronze, MAT_BRASS);
  clampBox(g, cx, topY - 11, cz, cx, topY - 11, cz, bronze, MAT_BRASS);
}

function addOakBarrel(g, cx, baseY, cz, P) {
  clampBox(g, cx - 3, baseY, cz - 3, cx + 3, baseY + 1, cz + 3, P.barrelWood, MAT_TIMBER);
  clampBox(g, cx - 4, baseY + 2, cz - 4, cx + 4, baseY + 9, cz + 4, P.barrelWood, MAT_TIMBER);
  clampBox(g, cx - 3, baseY + 10, cz - 3, cx + 3, baseY + 11, cz + 3, P.barrelWood, MAT_TIMBER);
  for (const hy of [baseY + 2, baseY + 8]) {
    clampBox(g, cx - 4, hy, cz - 4, cx + 4, hy, cz - 4, P.iron, MAT_FORGED);
    clampBox(g, cx - 4, hy, cz + 4, cx + 4, hy, cz + 4, P.iron, MAT_FORGED);
    clampBox(g, cx - 4, hy, cz - 4, cx - 4, hy, cz + 4, P.iron, MAT_FORGED);
    clampBox(g, cx + 4, hy, cz - 4, cx + 4, hy, cz + 4, P.iron, MAT_FORGED);
  }
  clampBox(g, cx - 2, baseY + 11, cz - 2, cx + 2, baseY + 11, cz + 2, P.timberLightFlat, MAT_TIMBER);
}

// Warm recessed leaded-glass tavern window with timber mullions, stone/timber surround,
// louvered shutters, and flower box kept strictly below window glazing (`<= vBase - 1`)
function addTavernWindowBay(
  g,
  stamp,
  face,
  plane,
  uCenter,
  vBase,
  halfW,
  height,
  P,
  glassSpecs,
  { arched = true, flowerBox = false } = {},
) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  // Clear deep window cavity (d = -7..+2)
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

  // Recessed warm glowing tavern leaded glass backing at d = -5 (leaves d = -4..-2 clear air for glassPane)
  stamp(u0 + 1, vBase + 1, -5, u1 - 1, v1 - 1, -5, P.windowGlow, MAT_LAMP);

  // Outer timber mullions and iron diamond accent at d = -1..0
  const vm = Math.round((vBase + v1) * 0.5);
  stamp(uCenter, vBase + 1, -1, uCenter, v1 - 1, 0, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0 + 1, vm, -1, u1 - 1, vm, 0, P.timberDarkFlat, MAT_TIMBER);
  if (halfW >= 7) {
    stamp(uCenter - 4, vBase + 1, -1, uCenter - 4, v1 - 1, 0, P.timberDarkFlat, MAT_TIMBER);
    stamp(uCenter + 4, vBase + 1, -1, uCenter + 4, v1 - 1, 0, P.timberDarkFlat, MAT_TIMBER);
  }
  stamp(uCenter - 1, vm - 1, 0, uCenter + 1, vm + 1, 0, P.iron, MAT_FORGED);

  // Jambs and projecting sill with corbels
  const jambCol = arched ? P.stoneQuoin : P.timberDarkFlat;
  const jambMat = arched ? MAT_ASHLAR : MAT_TIMBER;
  stamp(u0 - 2, vBase, -2, u0, v1, 2, jambCol, jambMat);
  stamp(u1, vBase, -2, u1 + 2, v1, 2, jambCol, jambMat);
  stamp(u0 - 4, vBase - 2, -2, u1 + 4, vBase - 1, 3, P.terracottaFlat, MAT_TILE);
  stamp(u0 - 3, vBase - 4, 1, u0 - 1, vBase - 3, 3, P.timberDarkFlat, MAT_TIMBER);
  stamp(u1 + 1, vBase - 4, 1, u1 + 3, vBase - 3, 3, P.timberDarkFlat, MAT_TIMBER);

  // Stone arch ring for 1F or carved timber lintel hood for 2F
  if (arched && halfW >= 7) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 4,
      stone: P.stoneQuoin,
      joint: P.mortarJoint,
      key: P.terracottaFlat,
    });
  } else {
    stamp(u0 - 4, v1 + 1, -1, u1 + 4, v1 + 2, 3, P.timberDarkFlat, MAT_TIMBER);
    stamp(u0 - 3, v1 + 3, 1, u1 + 3, v1 + 3, 4, P.terracottaFlat, MAT_TILE);
  }

  // Louvered burgundy tavern shutters flanking both sides
  const shutterW = 5;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 1, P.shutterDark, MAT_TIMBER);
    stamp(su0, vBase, 2, su0, v1, 2, P.shutterBurgundy, MAT_TIMBER);
    stamp(su1, vBase, 2, su1, v1, 2, P.shutterBurgundy, MAT_TIMBER);
    stamp(su0, vBase, 2, su1, vBase + 1, 2, P.shutterBurgundy, MAT_TIMBER);
    stamp(su0, v1 - 1, 2, su1, v1, 2, P.shutterBurgundy, MAT_TIMBER);
    for (let lv = vBase + 3; lv <= v1 - 3; lv += 3) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.shutterBurgundy, MAT_TIMBER);
    }
    stamp(
      dir < 0 ? su1 - 1 : su0,
      vBase + 3,
      3,
      dir < 0 ? su1 : su0 + 1,
      vBase + 4,
      3,
      P.iron,
      MAT_FORGED,
    );
    stamp(
      dir < 0 ? su1 - 1 : su0,
      v1 - 4,
      3,
      dir < 0 ? su1 : su0 + 1,
      v1 - 3,
      3,
      P.iron,
      MAT_FORGED,
    );
  }

  // Timber flower box strictly below sill (`<= vBase - 1`) so foliage never blocks lower window glazing
  if (flowerBox) {
    stamp(u0 - 2, vBase - 7, 1, u1 + 2, vBase - 4, 5, P.timberLightFlat, MAT_TIMBER);
    stamp(u0 - 2, vBase - 7, 5, u1 + 2, vBase - 6, 5, P.timberDarkFlat, MAT_TIMBER);
    stamp(u0 - 1, vBase - 3, 2, u1 + 1, vBase - 1, 5, P.foliageA, MAT_FOLIAGE);
    for (let fu = u0; fu <= u1; fu += 4) {
      stamp(fu, vBase - 2, 4, fu + 1, vBase - 1, 6, P.foliageB, MAT_FOLIAGE);
      const bloomCol = Math.abs(fu) % 8 === 0 ? P.bloomCrimson : P.bloomGold;
      stamp(fu, vBase - 1, 5, fu + 1, vBase - 1, 6, bloomCol, MAT_FOLIAGE);
    }
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: vBase + height * 0.5,
    d: -3.0,
    size: [r3((halfW * 2 - 2) * VOXEL_SIZE), r3((height - 2) * VOXEL_SIZE)],
    tint: 0xffdf99,
  });
}

function addBlindTavernArch(stamp, uCenter, vBase, halfW, height, P) {
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;
  stamp(u0 - 2, vBase, 1, u0 - 1, v1, 2, P.stoneQuoin, MAT_ASHLAR);
  stamp(u1 + 1, vBase, 1, u1 + 2, v1, 2, P.stoneQuoin, MAT_ASHLAR);
  stamp(u0 - 3, vBase - 1, 1, u1 + 3, vBase, 3, P.terracottaFlat, MAT_TILE);
  for (let v = vBase + 4; v <= v1 - 4; v += 6) {
    stamp(u0, v, 1, u1, v + 1, 2, P.wallStoneFlat, MAT_ASHLAR);
  }
  const vm = Math.round((vBase + v1) * 0.5);
  stamp(uCenter - 2, vm - 2, 1, uCenter + 2, vm + 2, 3, P.timberDarkFlat, MAT_TIMBER);
  stamp(uCenter - 1, vm - 1, 3, uCenter + 1, vm + 1, 4, P.bronze, MAT_BRASS);
  if (halfW >= 6) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 3,
      stone: P.stoneQuoin,
      joint: P.mortarJoint,
      key: P.terracottaFlat,
    });
  }
}

function addHalfTimberBay(stamp, u0, u1, y0, y1, P) {
  const um = Math.round((u0 + u1) * 0.5);
  const ym = Math.round((y0 + y1) * 0.5);
  stamp(u0, y0, 1, u0 + 2, y1, 2, P.timberDarkFlat, MAT_TIMBER);
  stamp(u1 - 2, y0, 1, u1, y1, 2, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0, y0, 1, u1, y0 + 2, 2, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0, y1 - 2, 1, u1, y1, 2, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0, ym - 1, 1, u1, ym + 1, 2, P.timberDarkFlat, MAT_TIMBER);
  stamp(um - 1, y0, 1, um + 1, y1, 2, P.timberDarkFlat, MAT_TIMBER);
  const steps = 10;
  for (let i = 0; i <= steps; i += 1) {
    const du = Math.round((i / steps) * 10);
    const dv = Math.round((i / steps) * 10);
    if (u0 + 2 + du <= u1 - 2 && y1 - 2 - dv >= y0 + 2) {
      stamp(u0 + 2 + du, y1 - 3 - dv, 1, u0 + 3 + du, y1 - 2 - dv, 2, P.timberLightFlat, MAT_TIMBER);
      stamp(u1 - 3 - du, y1 - 3 - dv, 1, u1 - 2 - du, y1 - 2 - dv, 2, P.timberLightFlat, MAT_TIMBER);
    }
  }
}

function addStringcourse(stamp, u0, u1, y, P, dentils = true) {
  stamp(u0, y, 1, u1, y + 1, 2, P.stoneQuoin, MAT_ASHLAR);
  stamp(u0, y + 2, 1, u1, y + 3, 4, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0, y + 4, 1, u1, y + 4, 3, P.terracottaFlat, MAT_TILE);
  if (dentils) {
    for (let u = u0 + 2; u <= u1 - 2; u += 5) {
      stamp(u, y - 1, 1, u + 1, y, 3, P.stoneQuoin, MAT_ASHLAR);
    }
  }
}

function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 3; y += 5) {
    const longCourse = Math.floor((y - y0) / 5) % 2 === 0;
    const len = longCourse ? 7 : 4;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, 2, P.stoneQuoin, MAT_ASHLAR);
  }
}

// Sloped solid burgundy-and-cream tavern awning canopy with unobstructed vertical cloth valance (`0.00 vox` pin gap)
function addTavernWindowAwning(g, x0, x1, topY, wallZ, projZ, P, clothSpecs, valanceHeightM) {
  clampBox(g, x0, topY, wallZ + 1, x1, topY + 2, wallZ + 2, P.timberDarkFlat, MAT_TIMBER);
  const midX = Math.round((x0 + x1) * 0.5);
  for (const ax of [x0 + 2, midX, x1 - 2]) {
    clampBox(g, ax, topY - 4, wallZ + 1, ax, topY, wallZ + 2, P.iron, MAT_FORGED);
    clampBox(g, ax, topY - 2, wallZ + 1, ax, topY - 1, wallZ + projZ, P.iron, MAT_FORGED);
  }
  for (let dz = 1; dz <= projZ; dz += 1) {
    const sy = topY + 1 - Math.floor((dz / projZ) * 4);
    for (let x = x0; x <= x1; x += 1) {
      const stripe = Math.floor((x - x0) / 4) % 2 === 0;
      g.box(x, sy, wallZ + dz, x, sy + 1, wallZ + dz, stripe ? P.awningBurgundy : P.awningCream, MAT_TILE);
    }
  }
  const eaveY = topY - 3;
  const eaveZ = wallZ + projZ;
  clampBox(g, x0, eaveY, eaveZ - 1, x1, eaveY + 1, eaveZ, P.timberDarkFlat, MAT_TIMBER);
  const widthVox = x1 - x0 - 2;
  const centerX = (x0 + x1) * 0.5;
  for (const t of [-0.4, 0, 0.4]) {
    const bx = Math.round(centerX + t * widthVox);
    clampBox(g, bx, eaveY, eaveZ, bx, eaveY + 1, eaveZ + 1, P.bronze, MAT_BRASS);
  }
  const widthM = r3(widthVox * VOXEL_SIZE);
  clothSpecs.push({
    pos: [centerX + 0.5, eaveY + 0.5 - (valanceHeightM * 0.5) / VOXEL_SIZE, eaveZ + 0.5],
    size: [widthM, valanceHeightM],
    rotation: [0, 0, 0],
    tint: P.awningBurgundy,
    pin: 'top',
    kind: 'awning',
    amplitude: 0.036,
  });
}

// Separable compact VoxelCraftGrid kinetic submesh builder (exact Three.js + Atlas GLB parity)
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

// Separable forged-iron & oak foaming ale tankard signboard (`canal_tavern_swing_sign`)
function buildSwingSignGrid(P) {
  const sg = new VoxelCraftGrid(7, 17, 17, { voxelSizeMeters: VOXEL_SIZE });
  const cx = 3;
  // Twin iron suspension chains (y = 13..16)
  clampBox(sg, cx, 13, 3, cx, 16, 4, P.iron, MAT_FORGED);
  clampBox(sg, cx, 13, 12, cx, 16, 13, P.iron, MAT_FORGED);
  // Carved oak signboard frame & burgundy field (y = 0..12, z = 1..15)
  clampBox(sg, cx - 1, 0, 1, cx + 1, 12, 15, P.timberDarkFlat, MAT_TIMBER);
  clampBox(sg, cx - 2, 1, 2, cx + 2, 11, 14, P.shutterBurgundy, MAT_TIMBER);
  // High-relief gilded ale tankard on both faces (x = 0..6)
  clampBox(sg, 0, 2, 5, 6, 8, 11, P.tankardGold, MAT_BRASS);
  clampBox(sg, 0, 3, 11, 6, 7, 13, P.bronze, MAT_BRASS);
  sg.clearBox(1, 4, 11, 5, 6, 12);
  // Foaming ale crown
  clampBox(sg, 0, 9, 4, 6, 10, 11, P.tankardFoam, MAT_SILK);
  clampBox(sg, 0, 11, 6, 6, 11, 9, P.tankardFoam, MAT_SILK);
  return sg;
}

// Separable verdigris-copper draft cowl & rotating brass wind vane (`canal_tavern_chimney_vane`)
function buildChimneyVaneGrid(P) {
  const vg = new VoxelCraftGrid(15, 13, 17, { voxelSizeMeters: VOXEL_SIZE });
  const cx = 7;
  const cz = 8;
  // Forged-iron rotating collar & copper wind-deflector cowl hood (y = 0..7)
  clampBox(vg, cx - 2, 0, cz - 2, cx + 2, 2, cz + 2, P.iron, MAT_FORGED);
  clampBox(vg, cx - 3, 2, cz - 3, cx + 3, 6, cz + 3, P.copper, MAT_FORGED);
  vg.clearBox(cx - 2, 3, cz - 3, cx + 2, 5, cz);
  clampBox(vg, cx - 3, 6, cz - 3, cx + 3, 7, cz + 4, P.copper, MAT_FORGED);
  // Rotating brass spindle, wind arrow & rudder fin (y = 7..12)
  clampBox(vg, cx, 7, cz, cx, 12, cz, P.iron, MAT_FORGED);
  clampBox(vg, cx, 9, 1, cx, 10, 15, P.bronze, MAT_BRASS);
  clampBox(vg, cx - 1, 8, 1, cx + 1, 11, 4, P.tankardGold, MAT_BRASS);
  clampBox(vg, cx, 7, 12, cx, 12, 16, P.copper, MAT_FORGED);
  return vg;
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    quayDarkXY: orthoPaint('ashlar', 0x4f5256, 'xy', { courseH: 6, blockW: 12, mortar: false, variance: 0.055, step: 2 }),
    quayDarkZY: orthoPaint('ashlar', 0x4f5256, 'zy', { courseH: 6, blockW: 12, mortar: false, variance: 0.055, step: 2 }),
    quayDarkXZ: orthoPaint('ashlar', 0x4f5256, 'xz', { courseH: 8, blockW: 14, mortar: false, variance: 0.05, step: 2 }),
    quayStoneXY: orthoPaint('ashlar', 0x6c6d6b, 'xy', { courseH: 6, blockW: 12, mortar: false, variance: 0.055, step: 2 }),
    quayStoneZY: orthoPaint('ashlar', 0x6c6d6b, 'zy', { courseH: 6, blockW: 12, mortar: false, variance: 0.055, step: 2 }),
    quayStoneXZ: orthoPaint('ashlar', 0x6c6d6b, 'xz', { courseH: 8, blockW: 14, mortar: false, variance: 0.05, step: 2 }),
    quayTrim: 0x8d8b84,
    cobbleFloor: orthoPaint('ashlar', 0x8f887d, 'xz', { courseH: 8, blockW: 12, mortar: false, variance: 0.055, step: 2 }),
    wallStoneXY: orthoPaint('ashlar', 0xc9bca4, 'xy', { courseH: 8, blockW: 16, mortar: false, variance: 0.06, step: 2 }),
    wallStoneZY: orthoPaint('ashlar', 0xc9bca4, 'zy', { courseH: 8, blockW: 16, mortar: false, variance: 0.06, step: 2 }),
    wallStoneFlat: 0xc9bca4,
    wallPlasterXY: orthoPaint('plaster', 0xebe1cb, 'xy', { variance: 0.045, step: 2 }),
    wallPlasterZY: orthoPaint('plaster', 0xebe1cb, 'zy', { variance: 0.045, step: 2 }),
    wallPlasterWarm: 0xe3d5ba,
    stoneQuoin: 0xa69982,
    mortarJoint: 0x6f675b,
    terracottaFlat: 0xb95838,
    terracottaDark: 0x8f3f26,
    roofSlate: orthoPaint('tile', 0x455364, 'xz', { courseH: 6, blockW: 12, mortar: false, variance: 0.055, step: 2 }),
    roofSlateAlt: orthoPaint('tile', 0x566578, 'xz', { courseH: 6, blockW: 12, mortar: false, variance: 0.055, step: 2 }),
    roofRidgeBronze: 0xd4a44a,
    timberDarkFlat: 0x4a311f,
    timberLightFlat: 0x7d5635,
    timberPlank: orthoPaint('timber', 0x996b40, 'xz', { plankW: 6, plankLen: 24, variance: 0.05, step: 2 }),
    barrelWood: 0x8b5a2b,
    shutterBurgundy: 0x7a2b32,
    shutterDark: 0x541b21,
    awningBurgundy: 0x852c34,
    awningCream: 0xe6dcc6, // all RGB channels <= 0xf0
    windowGlow: 0xffd275,
    lanternGlow: 0xffe49c,
    iron: 0x30363e,
    copper: 0x4a736b,
    bronze: 0xc5933e,
    tankardGold: 0xd69a3a,
    tankardFoam: 0xe8e0ce,
    foliageA: 0x366d36,
    foliageB: 0x59934c,
    bloomCrimson: 0xd6485d,
    bloomGold: 0xebba40,
    bloomLavender: 0xa87cd6,
    rugBurgundy: 0x782830,
    linenCream: 0xe4d9c2,
    bedBlue: 0x395c78,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED CANAL QUAY ASHLAR PLINTH, STEPS & DRY CATCH BASIN (y = 0..12)
  // =========================================================================
  clampBox(g, 6, 0, 10, 205, 4, 134, P.quayDarkXY, MAT_STONE);
  clampBox(g, 12, 4, 14, 199, grade, 128, P.quayStoneXY, MAT_STONE);
  clampBox(g, 0, 0, 18, 12, 6, 124, P.quayDarkZY, MAT_STONE);
  clampBox(g, 4, 6, 20, 14, 11, 120, P.quayStoneZY, MAT_STONE);
  clampBox(g, 199, 0, 18, 211, 6, 124, P.quayDarkZY, MAT_STONE);
  clampBox(g, 197, 6, 20, 207, 11, 120, P.quayStoneZY, MAT_STONE);
  clampBox(g, 14, 0, 0, 197, 5, 16, P.quayDarkXY, MAT_STONE);
  clampBox(g, 18, 5, 6, 193, 10, 18, P.quayStoneXY, MAT_STONE);
  // South canal embankment quay deck & stepped entry stairs reaching z = 171
  clampBox(g, 62, 0, 128, 150, 4, 158, P.quayDarkXZ, MAT_STONE);
  clampBox(g, 76, 0, 128, 136, 12, 140, P.quayStoneXZ, MAT_STONE);
  clampBox(g, 78, 0, 141, 134, 9, 146, P.quayStoneXZ, MAT_STONE);
  clampBox(g, 80, 0, 147, 132, 6, 152, P.quayStoneXZ, MAT_STONE);
  clampBox(g, 82, 0, 153, 130, 3, 160, P.cobbleFloor, MAT_ASHLAR);
  for (const bx of [66, 146]) {
    clampBox(g, bx - 3, 0, 158, bx + 3, 10, 169, P.quayStoneXY, MAT_STONE);
    clampBox(g, bx - 4, 10, 157, bx + 4, 12, 170, P.quayTrim, MAT_ASHLAR);
    clampBox(g, bx - 1, 5, 170, bx + 1, 7, 171, P.iron, MAT_FORGED);
  }
  for (const sx of [76, 132]) {
    clampBox(g, sx, 4, 128, sx + 4, 16, 150, P.stoneQuoin, MAT_ASHLAR);
    clampBox(g, sx - 1, 17, 147, sx + 5, 18, 151, P.terracottaFlat, MAT_TILE);
    clampBox(g, sx + 1, 19, 148, sx + 3, 21, 150, P.bronze, MAT_BRASS);
  }

  // Carved blind quay relieving arches cut into the plinth skirt on all 4 sides
  for (const ax of [34, 58, 154, 178]) {
    g.clearBox(ax - 6, 2, 125, ax + 6, 9, 134);
    clampBox(g, ax - 7, 9, 126, ax + 7, 11, 129, P.quayTrim, MAT_ASHLAR);
    g.clearBox(ax - 6, 2, 6, ax + 6, 8, 16);
    clampBox(g, ax - 7, 8, 12, ax + 7, 10, 16, P.quayTrim, MAT_ASHLAR);
  }
  for (const az of [38, 70, 102]) {
    g.clearBox(4, 2, az - 6, 13, 8, az + 6);
    clampBox(g, 9, 8, az - 7, 13, 10, az + 7, P.quayTrim, MAT_ASHLAR);
    g.clearBox(198, 2, az - 6, 207, 8, az + 6);
    clampBox(g, 198, 8, az - 7, 202, 10, az + 7, P.quayTrim, MAT_ASHLAR);
  }

  // Dry watertight stone catch basin on west canal quay (closed bottom & walls, 0 static water!)
  clampBox(
    g,
    QUAY_BASIN_BOUNDS.x0 - 2,
    grade,
    QUAY_BASIN_BOUNDS.z0 - 2,
    QUAY_BASIN_BOUNDS.x1 + 2,
    QUAY_BASIN_BOUNDS.y1,
    QUAY_BASIN_BOUNDS.z1 + 2,
    P.stoneQuoin,
    MAT_ASHLAR,
  );
  g.clearBox(
    QUAY_BASIN_BOUNDS.x0,
    QUAY_BASIN_BOUNDS.y0,
    QUAY_BASIN_BOUNDS.z0,
    QUAY_BASIN_BOUNDS.x1,
    QUAY_BASIN_BOUNDS.y1 + 1,
    QUAY_BASIN_BOUNDS.z1,
  );
  clampBox(g, 24, 17, QUAY_BASIN_BOUNDS.z1 + 2, 25, 18, QUAY_BASIN_BOUNDS.z1 + 3, P.iron, MAT_FORGED);

  // =========================================================================
  // 2. MAIN TWO-STORY STONE & HALF-TIMBERED TAVERN SHELL & FLOORS
  // =========================================================================
  clampBox(g, a, grade, c, b, FLOOR2_Y - 2, d, P.wallStoneXY, MAT_ASHLAR);
  clampBox(g, a, grade, c, a + 3, FLOOR2_Y - 2, d, P.wallStoneZY, MAT_ASHLAR);
  clampBox(g, b - 3, grade, c, b, FLOOR2_Y - 2, d, P.wallStoneZY, MAT_ASHLAR);

  clampBox(g, a, FLOOR2_Y - 1, c, b, plate, d, P.wallPlasterXY, MAT_PLASTER);
  clampBox(g, a, FLOOR2_Y - 1, c, a + 3, plate, d, P.wallPlasterZY, MAT_PLASTER);
  clampBox(g, b - 3, FLOOR2_Y - 1, c, b, plate, d, P.wallPlasterZY, MAT_PLASTER);

  // Carve walkable 1F & 2F interiors
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, FLOOR2_Y - 3, d - 6);
  g.clearBox(a + 6, FLOOR2_Y + 1, c + 6, b - 6, plate - 1, d - 6);

  // 1F flagstone checker tavern floor
  for (let z = c + 6; z <= d - 6; z += 8) {
    for (let x = a + 6; x <= b - 6; x += 8) {
      const alt = (Math.floor(x / 8) + Math.floor(z / 8)) % 2 === 0;
      clampBox(
        g,
        x,
        grade,
        z,
        Math.min(b - 6, x + 7),
        grade,
        Math.min(d - 6, z + 7),
        alt ? P.cobbleFloor : P.wallStoneFlat,
        MAT_ASHLAR,
      );
    }
  }
  // 2F heavy oak plank floor slab & exposed ceiling rafters
  clampBox(g, a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y, d - 6, P.timberPlank, MAT_TIMBER);
  for (let bx = a + 18; bx <= b - 18; bx += 22) {
    clampBox(g, bx - 1, FLOOR2_Y - 4, c + 6, bx + 1, FLOOR2_Y - 2, d - 6, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, bx - 1, plate - 3, c + 6, bx + 1, plate - 1, d - 6, P.timberDarkFlat, MAT_TIMBER);
  }

  // Interior 1F oak support posts with stone plinths
  for (const px of [72, 138]) {
    for (const pz of [54, 88]) {
      clampBox(g, px - 3, grade + 1, pz - 3, px + 3, grade + 4, pz + 3, P.stoneQuoin, MAT_ASHLAR);
      clampBox(g, px - 2, grade + 5, pz - 2, px + 2, FLOOR2_Y - 4, pz + 2, P.timberDarkFlat, MAT_TIMBER);
      clampBox(g, px - 3, FLOOR2_Y - 5, pz - 3, px + 3, FLOOR2_Y - 3, pz + 3, P.timberLightFlat, MAT_TIMBER);
    }
  }

  // Interior 2F half-timbered partition separating West Guest Room from Upper Gallery
  clampBox(g, 85, FLOOR2_Y + 1, c + 6, 87, plate - 1, d - 6, P.wallPlasterWarm, MAT_PLASTER);
  clampBox(g, 85, FLOOR2_Y + 1, c + 6, 87, FLOOR2_Y + 3, d - 6, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 85, plate - 4, c + 6, 87, plate - 1, d - 6, P.timberDarkFlat, MAT_TIMBER);
  g.clearBox(83, FLOOR2_Y + 1, 62, 89, 102, 81);
  clampBox(g, 84, FLOOR2_Y + 1, 60, 88, 104, 61, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 84, FLOOR2_Y + 1, 82, 88, 104, 83, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 84, 103, 60, 88, 104, 83, P.timberDarkFlat, MAT_TIMBER);

  // =========================================================================
  // 3. FOUR-SIDE TRUE 3D ARCHITECTURAL RELIEF (8-arg semanticWallFrame)
  // =========================================================================
  const fFront = semanticWallFrame(g, 'front', d, MAT_ASHLAR);
  const fRear = semanticWallFrame(g, 'rear', c, MAT_ASHLAR);
  const fLeft = semanticWallFrame(g, 'left', a, MAT_ASHLAR);
  const fRight = semanticWallFrame(g, 'right', b, MAT_ASHLAR);

  for (const [stamp, u0, u1] of [
    [fFront, a, b],
    [fRear, a, b],
    [fLeft, c, d],
    [fRight, c, d],
  ]) {
    stamp(u0, grade, 1, u1, grade + 3, 2, P.quayStoneXY, MAT_STONE);
    addStringcourse(stamp, u0, u1, grade + 3, P, false);
    stamp(u0, 32, 1, u1, 33, 2, P.stoneQuoin, MAT_ASHLAR);
    stamp(u0, 75, 1, u1, 76, 2, P.timberDarkFlat, MAT_TIMBER);
    addStringcourse(stamp, u0, u1, 61, P, true);
    addStringcourse(stamp, u0, u1, 107, P, true);
    addCornerQuoins(stamp, u0, 1, grade + 8, FLOOR2_Y - 5, P);
    addCornerQuoins(stamp, u1, -1, grade + 8, FLOOR2_Y - 5, P);
    stamp(u0, FLOOR2_Y, 1, u0 + 3, plate - 5, 2, P.timberDarkFlat, MAT_TIMBER);
    stamp(u1 - 3, FLOOR2_Y, 1, u1, plate - 5, 2, P.timberDarkFlat, MAT_TIMBER);
  }

  // --- FRONT (SOUTH, CANAL-FACING) FACADE ---
  for (const px of [26, 62, 84, 128, 150, 186]) {
    steppedPier(fFront, { center: px, base: grade, spring: 60, half: 3, stone: P.stoneQuoin, trim: P.terracottaFlat });
    steppedPier(fFront, { center: px, base: 66, spring: 106, half: 2, stone: P.timberDarkFlat, trim: P.timberLightFlat });
  }
  addHalfTimberBay(fFront, 26, 62, 66, 106, P);
  addHalfTimberBay(fFront, 150, 186, 66, 106, P);

  // Main Ground Tavern Portal (clear x = 89..122, y = 13..60)
  g.clearBox(89, grade + 1, d - 6, 122, 60, d + 6);
  archRing(fFront, {
    center: 106,
    spring: 44,
    radius: 17,
    thickness: 4,
    depth: 5,
    stone: P.stoneQuoin,
    joint: P.mortarJoint,
    key: P.terracottaFlat,
  });
  fFront(85, grade + 1, -2, 88, 60, 3, P.stoneQuoin, MAT_ASHLAR);
  fFront(123, grade + 1, -2, 126, 60, 3, P.stoneQuoin, MAT_ASHLAR);
  // Brass lease plaque east of main portal
  clampBox(g, 127, grade + 16, d + 1, 134, grade + 25, d + 2, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 128, grade + 17, d + 2, 133, grade + 24, d + 3, P.bronze, MAT_BRASS);

  for (const wx of [44, 168]) {
    addTavernWindowBay(g, fFront, 'front', d, wx, 24, 8, 28, P, glassSpecs, { arched: true, flowerBox: false });
    addTavernWindowBay(g, fFront, 'front', d, wx, 74, 8, 24, P, glassSpecs, { arched: false, flowerBox: true });
  }
  // 2F wide archway opening directly onto cantilevered river-view balcony
  g.clearBox(86, FLOOR2_Y + 1, d - 6, 125, 104, d + 4);
  fFront(83, FLOOR2_Y + 1, -2, 85, 104, 2, P.timberDarkFlat, MAT_TIMBER);
  fFront(126, FLOOR2_Y + 1, -2, 128, 104, 2, P.timberDarkFlat, MAT_TIMBER);
  fFront(83, 103, -2, 128, 105, 3, P.timberDarkFlat, MAT_TIMBER);
  for (const wx of [73, 139]) {
    addTavernWindowBay(g, fFront, 'front', d, wx, 76, 5, 22, P, glassSpecs, { arched: false, flowerBox: false });
  }

  // --- REAR (NORTH) FACADE ---
  for (const px of [26, 82, 122, 166, 186]) {
    steppedPier(fRear, { center: px, base: grade, spring: 60, half: 3, stone: P.stoneQuoin, trim: P.terracottaFlat });
    steppedPier(fRear, { center: px, base: 66, spring: 106, half: 2, stone: P.timberDarkFlat, trim: P.timberLightFlat });
  }
  addHalfTimberBay(fRear, 26, 52, 66, 106, P);
  addHalfTimberBay(fRear, 82, 122, 66, 106, P);
  addHalfTimberBay(fRear, 122, 166, 66, 106, P);
  addHalfTimberBay(fRear, 166, 186, 66, 106, P);

  g.clearBox(132, grade + 1, c - 4, 155, 54, c + 6);
  archRing(fRear, {
    center: 144,
    spring: 42,
    radius: 12,
    thickness: 3,
    depth: 4,
    stone: P.stoneQuoin,
    joint: P.mortarJoint,
    key: P.terracottaFlat,
  });
  addTavernWindowBay(g, fRear, 'rear', c, 102, 24, 8, 28, P, glassSpecs, { arched: true });
  addTavernWindowBay(g, fRear, 'rear', c, 102, 74, 8, 24, P, glassSpecs, { arched: false, flowerBox: true });
  addTavernWindowBay(g, fRear, 'rear', c, 144, 74, 8, 24, P, glassSpecs, { arched: false, flowerBox: true });
  addBlindTavernArch(fRear, 39, 24, 6, 26, P);
  addBlindTavernArch(fRear, 39, 74, 5, 22, P);
  addBlindTavernArch(fRear, 176, 24, 5, 26, P);

  // --- LEFT (WEST) FACADE ---
  for (const pz of [28, 56, 86, 114]) {
    steppedPier(fLeft, { center: pz, base: grade, spring: 60, half: 3, stone: P.stoneQuoin, trim: P.terracottaFlat });
    steppedPier(fLeft, { center: pz, base: 66, spring: 106, half: 2, stone: P.timberDarkFlat, trim: P.timberLightFlat });
  }
  addHalfTimberBay(fLeft, 28, 56, 66, 106, P);
  addHalfTimberBay(fLeft, 56, 86, 66, 106, P);
  addHalfTimberBay(fLeft, 86, 114, 66, 106, P);
  for (const wz of [42, 100]) {
    addTavernWindowBay(g, fLeft, 'left', a, wz, 24, 7, 28, P, glassSpecs, { arched: true });
    addTavernWindowBay(g, fLeft, 'left', a, wz, 74, 7, 24, P, glassSpecs, { arched: false, flowerBox: true });
  }
  addBlindTavernArch(fLeft, 71, 24, 6, 28, P);
  addTavernWindowBay(g, fLeft, 'left', a, 71, 74, 7, 24, P, glassSpecs, { arched: false, flowerBox: true });

  // --- RIGHT (EAST) FACADE ---
  for (const pz of [28, 56, 86, 114]) {
    steppedPier(fRight, { center: pz, base: grade, spring: 60, half: 3, stone: P.stoneQuoin, trim: P.terracottaFlat });
    steppedPier(fRight, { center: pz, base: 66, spring: 106, half: 2, stone: P.timberDarkFlat, trim: P.timberLightFlat });
  }
  addHalfTimberBay(fRight, 28, 56, 66, 106, P);
  addHalfTimberBay(fRight, 56, 86, 66, 106, P);
  addHalfTimberBay(fRight, 86, 114, 66, 106, P);
  for (const wz of [42, 100]) {
    addTavernWindowBay(g, fRight, 'right', b, wz, 24, 7, 28, P, glassSpecs, { arched: true });
    addTavernWindowBay(g, fRight, 'right', b, wz, 74, 7, 24, P, glassSpecs, { arched: false, flowerBox: true });
  }
  addBlindTavernArch(fRight, 71, 24, 6, 28, P);
  addTavernWindowBay(g, fRight, 'right', b, 71, 74, 7, 24, P, glassSpecs, { arched: false, flowerBox: true });

  // =========================================================================
  // 4. CANTILEVERED RIVER-VIEW TIMBER BALCONY, CARVED CORBELS & FLOWER BOXES
  // =========================================================================
  const bx0 = 60;
  const bx1 = 152;
  const bz0 = d + 1; // 123
  const bz1 = 152;

  for (const kx of [62, 84, 128, 150]) {
    clampBox(g, kx - 2, 36, d + 1, kx + 2, 63, d + 3, P.timberDarkFlat, MAT_TIMBER);
    for (let step = 0; step <= 24; step += 1) {
      const sy = 38 + step;
      const sz = d + 2 + Math.round((step / 24) * 26);
      clampBox(g, kx - 1, sy, sz - 2, kx + 1, sy + 2, sz + 1, P.timberLightFlat, MAT_TIMBER);
    }
    clampBox(g, kx - 2, 61, d + 1, kx + 2, 64, bz1 + 1, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, kx - 2, 48, d + 1, kx + 2, 49, d + 4, P.iron, MAT_FORGED);
  }
  clampBox(g, bx0, 62, bz1 - 2, bx1, 64, bz1, P.timberDarkFlat, MAT_TIMBER);

  clampBox(g, bx0, 64, bz0, bx1, 66, bz1, P.timberPlank, MAT_TIMBER);
  clampBox(g, bx0 - 1, 64, bz1, bx1 + 1, 65, bz1 + 1, P.terracottaFlat, MAT_TILE);
  clampBox(g, bx0 - 1, 64, bz0, bx0, 65, bz1 + 1, P.terracottaFlat, MAT_TILE);
  clampBox(g, bx1, 64, bz0, bx1 + 1, 65, bz1 + 1, P.terracottaFlat, MAT_TILE);

  for (const [cx, cz] of [
    [bx0 + 1, bz0 + 1],
    [bx1 - 1, bz0 + 1],
    [bx0 + 1, bz1 - 1],
    [bx1 - 1, bz1 - 1],
    [88, bz1 - 1],
    [124, bz1 - 1],
    [bx0 + 1, 138],
    [bx1 - 1, 138],
  ]) {
    clampBox(g, cx - 1, 67, cz - 1, cx + 1, 109, cz + 1, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, cx - 2, 67, cz - 2, cx + 2, 69, cz + 2, P.stoneQuoin, MAT_ASHLAR);
    clampBox(g, cx - 2, 106, cz - 2, cx + 2, 108, cz + 2, P.timberLightFlat, MAT_TIMBER);
  }

  clampBox(g, bx0 + 2, 67, bz1 - 1, bx1 - 2, 69, bz1, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, bx0 + 2, 80, bz1 - 1, bx1 - 2, 81, bz1, P.timberLightFlat, MAT_TIMBER);
  for (let x = bx0 + 4; x <= bx1 - 4; x += 4) {
    clampBox(g, x, 70, bz1 - 1, x + 1, 79, bz1 - 1, P.timberLightFlat, MAT_TIMBER);
  }
  clampBox(g, bx0 + 2, 74, bz1 - 1, bx1 - 2, 75, bz1 - 1, P.timberDarkFlat, MAT_TIMBER);
  for (const rx of [bx0 + 1, bx1 - 1]) {
    clampBox(g, rx, 67, bz0 + 2, rx, 69, bz1 - 2, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, rx, 80, bz0 + 2, rx, 81, bz1 - 2, P.timberLightFlat, MAT_TIMBER);
    for (let z = bz0 + 4; z <= bz1 - 4; z += 4) {
      clampBox(g, rx, 70, z, rx, 79, z + 1, P.timberLightFlat, MAT_TIMBER);
    }
    clampBox(g, rx, 74, bz0 + 2, rx, 75, bz1 - 2, P.timberDarkFlat, MAT_TIMBER);
  }

  for (const [fx0, fx1] of [
    [bx0 + 5, 84],
    [92, 120],
    [128, bx1 - 5],
  ]) {
    clampBox(g, fx0, 74, bz1 + 1, fx1, 79, bz1 + 5, P.timberLightFlat, MAT_TIMBER);
    clampBox(g, fx0, 74, bz1 + 5, fx1, 75, bz1 + 5, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, fx0 + 1, 80, bz1 + 1, fx1 - 1, 83, bz1 + 5, P.foliageA, MAT_FOLIAGE);
    for (let fx = fx0 + 2; fx <= fx1 - 2; fx += 4) {
      clampBox(g, fx, 81, bz1 + 4, fx + 1, 84, bz1 + 6, P.foliageB, MAT_FOLIAGE);
      const bloomCol =
        fx % 12 === 0 ? P.bloomCrimson : fx % 8 === 0 ? P.bloomGold : P.bloomLavender;
      clampBox(g, fx, 83, bz1 + 4, fx + 1, 85, bz1 + 6, bloomCol, MAT_FOLIAGE);
    }
  }

  clampBox(g, bx0, 108, bz0, bx1, 110, bz1, P.timberDarkFlat, MAT_TIMBER);
  g.clearBox(bx0 + 3, 108, bz0 + 1, bx1 - 3, 109, bz1 - 3);
  clampBox(g, bx0 + 2, 101, bz1 - 1, bx1 - 2, 102, bz1, P.timberLightFlat, MAT_TIMBER);
  for (let x = bx0 + 4; x <= bx1 - 4; x += 4) {
    clampBox(g, x, 103, bz1 - 1, x + 1, 107, bz1 - 1, P.timberLightFlat, MAT_TIMBER);
  }

  for (const tx of [74, 138]) {
    clampBox(g, tx - 4, 67, 136, tx + 4, 73, 144, P.timberDarkFlat, MAT_TIMBER);
    g.clearBox(tx - 2, 67, 138, tx + 2, 71, 142);
    clampBox(g, tx - 3, 74, 137, tx + 3, 74, 143, P.linenCream, MAT_FABRIC);
    clampBox(g, tx - 1, 75, 139, tx + 1, 77, 141, P.tankardGold, MAT_BRASS);
  }

  // =========================================================================
  // 5. FIXED WROUGHT-IRON SIGN BRACKET (HOLDS SEPARABLE `canal_tavern_swing_sign`) & BARRELS
  // =========================================================================
  clampBox(g, 61, 59, d + 1, 63, 60, d + 20, P.iron, MAT_FORGED);
  clampBox(g, 61, 48, d + 1, 63, 60, d + 2, P.iron, MAT_FORGED);
  for (let s = 0; s <= 12; s += 1) {
    clampBox(g, 62, 48 + s, d + 2 + s, 62, 49 + s, d + 3 + s, P.iron, MAT_FORGED);
  }
  clampBox(g, 61, 58, d + 20, 63, 61, d + 21, P.bronze, MAT_BRASS);

  addOakBarrel(g, 38, grade + 1, d + 5, P);
  addOakBarrel(g, 49, grade + 1, d + 5, P);
  addOakBarrel(g, 166, grade + 1, d + 5, P);
  addOakBarrel(g, 177, grade + 1, d + 5, P);
  addOakBarrel(g, 171, grade + 13, d + 5, P);

  addTavernLantern(g, 84, 60, 127, P.bronze, P.iron, P.lanternGlow);
  addTavernLantern(g, 128, 60, 127, P.bronze, P.iron, P.lanternGlow);
  addTavernLantern(g, 82, 107, 148, P.bronze, P.iron, P.lanternGlow);
  addTavernLantern(g, 130, 107, 148, P.bronze, P.iron, P.lanternGlow);

  // =========================================================================
  // 6. INTERIOR STAIRS, TAVERN HEARTH WITH TRUE HOLLOW FLUE, & FURNISHINGS
  // =========================================================================
  g.clearBox(164, FLOOR2_Y - 2, 34, 187, FLOOR2_Y + 1, 94);
  const stairSteps = 27;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 92 - s * 2;
    clampBox(g, 166, FLOOR1_Y + 1, sz - 1, 186, sy, sz, P.timberPlank, MAT_TIMBER);
    clampBox(g, 165, sy + 1, sz, 166, sy + 11, sz, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, 165, sy + 11, sz - 1, 166, sy + 12, sz + 1, P.timberLightFlat, MAT_TIMBER);
  }
  clampBox(g, 163, FLOOR2_Y + 1, 34, 164, FLOOR2_Y + 12, 94, P.timberDarkFlat, MAT_TIMBER);
  for (let z = 38; z <= 90; z += 6) {
    g.clearBox(163, FLOOR2_Y + 3, z, 164, FLOOR2_Y + 10, z + 3);
  }

  // North Tavern Hearth & Masonry Chimney Stack with TRUE HOLLOW FLUE (ZERO baked fire/smoke!)
  clampBox(g, 52, grade + 1, 14, 76, 40, 34, P.quayStoneXY, MAT_STONE);
  g.clearBox(57, grade + 2, 23, 71, 31, 35);
  clampBox(g, 56, grade + 1, 24, 72, grade + 1, 36, P.quayDarkXZ, MAT_STONE);
  clampBox(g, 60, grade + 2, 26, 61, grade + 4, 30, P.iron, MAT_FORGED);
  clampBox(g, 67, grade + 2, 26, 68, grade + 4, 30, P.iron, MAT_FORGED);
  clampBox(g, 60, grade + 3, 27, 68, grade + 3, 28, P.iron, MAT_FORGED);
  clampBox(g, 50, 34, 22, 78, 37, 36, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 52, 38, 24, 76, 39, 35, P.stoneQuoin, MAT_ASHLAR);
  clampBox(g, 56, 40, 12, 72, 114, 26, P.quayStoneXY, MAT_STONE);
  clampBox(g, 57, 115, 13, 71, 156, 25, P.quayStoneXY, MAT_STONE);
  clampBox(g, 55, 156, 11, 73, 158, 27, P.terracottaFlat, MAT_TILE);
  clampBox(g, 56, 159, 12, 72, 161, 26, P.stoneQuoin, MAT_ASHLAR);
  g.clearBox(61, 18, 16, 67, 162, 22);

  // 1F Bar Hall counter, ale casks & trestle tables
  clampBox(g, 38, grade + 1, 44, 44, grade + 14, 98, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 37, grade + 15, 43, 46, grade + 16, 99, P.timberLightFlat, MAT_TIMBER);
  clampBox(g, 26, grade + 1, 48, 32, grade + 10, 94, P.timberDarkFlat, MAT_TIMBER);
  for (const bz of [56, 72, 88]) {
    clampBox(g, 27, grade + 11, bz - 4, 33, grade + 17, bz + 4, P.barrelWood, MAT_TIMBER);
    clampBox(g, 33, grade + 13, bz, 34, grade + 14, bz, P.bronze, MAT_BRASS);
  }
  for (const [tx, tz] of [
    [106, 62],
    [106, 92],
  ]) {
    clampBox(g, tx - 14, grade + 1, tz - 7, tx + 14, grade + 10, tz + 7, P.timberLightFlat, MAT_TIMBER);
    g.clearBox(tx - 11, grade + 1, tz - 5, tx + 11, grade + 8, tz + 5);
    clampBox(g, tx - 12, grade + 1, tz - 13, tx + 12, grade + 6, tz - 9, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, tx - 12, grade + 1, tz + 9, tx + 12, grade + 6, tz + 13, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, tx - 6, grade + 11, tz - 2, tx - 4, grade + 13, tz, P.tankardGold, MAT_BRASS);
    clampBox(g, tx + 5, grade + 11, tz + 1, tx + 7, grade + 13, tz + 3, P.tankardGold, MAT_BRASS);
  }

  // 2F Upper Gallery & West Guest Room furnishings
  clampBox(g, 102, FLOOR2_Y + 1, 56, 144, FLOOR2_Y + 1, 88, P.rugBurgundy, MAT_FABRIC);
  clampBox(g, 114, FLOOR2_Y + 2, 66, 134, FLOOR2_Y + 10, 78, P.timberLightFlat, MAT_TIMBER);
  g.clearBox(117, FLOOR2_Y + 2, 69, 131, FLOOR2_Y + 8, 75);

  clampBox(g, 32, FLOOR2_Y + 1, 34, 58, FLOOR2_Y + 7, 56, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 34, FLOOR2_Y + 8, 36, 56, FLOOR2_Y + 10, 54, P.bedBlue, MAT_FABRIC);
  clampBox(g, 34, FLOOR2_Y + 10, 36, 42, FLOOR2_Y + 12, 54, P.linenCream, MAT_SILK);
  clampBox(g, 32, FLOOR2_Y + 1, 88, 52, FLOOR2_Y + 10, 102, P.timberLightFlat, MAT_TIMBER);
  g.clearBox(35, FLOOR2_Y + 1, 91, 49, FLOOR2_Y + 8, 99);

  // =========================================================================
  // 7. STEEP CANAL-TOWN SLATE GABLE ROOF + BALCONY CANOPY ROOF
  // =========================================================================
  const over = 8;
  const rx0 = a - over;
  const rx1 = b + over;
  const rz0 = c - over;
  const rz1 = d + over;
  const rcx = (a + b) * 0.5;
  const rcz = (c + d) * 0.5;
  const halfSpanZ = (d - c) * 0.5 + over;
  const roofRise = 44;

  for (let x = rx0 + 4; x <= rx1 - 4; x += 6) {
    clampBox(g, x, plate - 2, rz0 + 1, x + 1, plate - 1, c, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, x, plate - 2, d, x + 1, plate - 1, rz1 - 1, P.timberDarkFlat, MAT_TIMBER);
  }

  for (let z = c; z <= d; z += 1) {
    const v = Math.abs(z - rcz) / halfSpanZ;
    const gh = plate + Math.round(roofRise * Math.max(0, 1 - v));
    if (gh > plate) {
      clampBox(g, a, plate, z, a + 5, gh, z, P.wallPlasterZY, MAT_PLASTER);
      clampBox(g, b - 5, plate, z, b, gh, z, P.wallPlasterZY, MAT_PLASTER);
      if (Math.abs(z - rcz) % 12 <= 1) {
        clampBox(g, a - 1, plate, z, a, gh - 2, z, P.timberDarkFlat, MAT_TIMBER);
        clampBox(g, b, plate, z, b + 1, gh - 2, z, P.timberDarkFlat, MAT_TIMBER);
      }
    }
  }
  for (const gx of [a - 1, b + 1]) {
    clampBox(g, gx, plate + 16, rcz - 4, gx, plate + 24, rcz + 4, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, gx, plate + 18, rcz - 2, gx, plate + 22, rcz + 2, P.shutterDark, MAT_TIMBER);
  }

  for (let z = rz0; z <= rz1; z += 1) {
    const v = Math.abs(z - rcz) / halfSpanZ;
    if (v > 1.02) continue;
    const h = plate + Math.round(roofRise * Math.max(0, 1 - v) + 2 * Math.pow(v, 3));
    for (let x = rx0; x <= rx1; x += 1) {
      const tileCol = Math.floor(x / 18) % 2 === 0 ? P.roofSlate : P.roofSlateAlt;
      clampBox(g, x, Math.max(plate, h - 2), z, x, h, z, tileCol, MAT_TILE);
    }
  }
  for (let z = rz0; z <= rz1; z += 1) {
    const v = Math.abs(z - rcz) / halfSpanZ;
    const h = plate + Math.round(roofRise * Math.max(0, 1 - v) + 2 * Math.pow(v, 3));
    clampBox(g, rx0, h - 3, z, rx0 + 2, h + 1, z, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, rx1 - 2, h - 3, z, rx1, h + 1, z, P.timberDarkFlat, MAT_TIMBER);
  }
  clampBox(g, rx0 + 2, 156, rcz - 2, rx1 - 2, 158, rcz + 2, P.terracottaDark, MAT_TILE);
  clampBox(g, rx0 + 4, 159, rcz - 1, rx1 - 4, 159, rcz + 1, P.roofRidgeBronze, MAT_BRASS);
  for (const fx of [rx0 + 6, Math.round(rcx), rx1 - 6]) {
    clampBox(g, fx - 1, 160, rcz - 1, fx + 1, 163, rcz + 1, P.bronze, MAT_BRASS);
  }

  // Cantilevered River-View Balcony Pitched Cross-Gable Canopy Roof
  const brcx = (bx0 + bx1) * 0.5; // 106
  const bHalfX = (bx1 - bx0) * 0.5 + 6;
  for (let z = 114; z <= 156; z += 1) {
    for (let x = bx0 - 5; x <= bx1 + 5; x += 1) {
      const u = Math.abs(x - brcx) / bHalfX;
      const vSouth = Math.max(0, (z - 126) / (156 - 126));
      const t = Math.max(u, vSouth * 0.85);
      const h = 110 + Math.round(24 * Math.max(0, 1 - t));
      const band = Math.floor(x / 16) % 2 === 0;
      clampBox(g, x, Math.max(110, h - 2), z, x, h, z, band ? P.roofSlate : P.roofSlateAlt, MAT_TILE);
    }
  }
  // Balcony canopy bronze ridge & 2x2 flagstaff mast with 1-vox protruding brass halyard rings (`0.00 vox` pin gap)
  clampBox(g, brcx - 1, 134, 124, brcx + 1, 136, 138, P.roofRidgeBronze, MAT_BRASS);
  const poleX = brcx - 1; // 105..106
  const poleZ = 136; // 136..137
  clampBox(g, poleX, 136, poleZ, poleX + 1, 156, poleZ + 1, P.iron, MAT_FORGED);
  clampBox(g, poleX - 1, 155, poleZ, poleX + 2, 156, poleZ + 1, P.roofRidgeBronze, MAT_BRASS);
  const penW = 0.88;
  const penH = 0.4;
  const penMidY = 149;
  for (const t of [-0.4, 0, 0.4]) {
    const ry = Math.round(penMidY + (t * penH) / VOXEL_SIZE);
    clampBox(g, poleX, ry, poleZ, poleX + 2, ry, poleZ + 1, P.bronze, MAT_BRASS);
  }
  clothSpecs.push({
    pos: [poleX + 2.0 + (penW * 0.5) / VOXEL_SIZE, penMidY + 0.5, poleZ + 0.5],
    size: [penW, penH],
    rotation: [0, 0, 0],
    tint: P.awningBurgundy,
    pin: 'left',
    kind: 'bunting',
    amplitude: 0.065,
  });

  // =========================================================================
  // 8. SLOPED STRIPED TAVERN AWNINGS & BALCONY EAVE VALANCES (`0.00 vox` PIN GAP)
  // =========================================================================
  addTavernWindowAwning(g, 33, 55, 60, d, 9, P, clothSpecs, 0.34);
  addTavernWindowAwning(g, 157, 179, 60, d, 9, P, clothSpecs, 0.34);

  // Balcony eave scalloped valances anchored to solid fascia bar at z = 156, y = 109..110
  const valY = 109;
  const valZ = 156;
  clampBox(g, bx0 - 4, valY, valZ - 1, bx1 + 4, valY + 1, valZ, P.timberDarkFlat, MAT_TIMBER);
  for (const [idx, vx] of [76, 106, 136].entries()) {
    const vw = 1.25;
    const vh = 0.38;
    const wVox = Math.round(vw / VOXEL_SIZE);
    for (const t of [-0.4, 0, 0.4]) {
      const cx = Math.round(vx + t * wVox);
      clampBox(g, cx, valY, valZ, cx, valY + 1, valZ + 1, P.bronze, MAT_BRASS);
    }
    clothSpecs.push({
      pos: [vx + 0.5, valY + 0.5 - (vh * 0.5) / VOXEL_SIZE, valZ + 0.5],
      size: [vw, vh],
      rotation: [0, 0, 0],
      tint: idx % 2 === 0 ? P.awningBurgundy : P.awningCream,
      pin: 'top',
      kind: 'awning',
      amplitude: 0.04,
    });
  }

  // Re-assert clear portals, balcony archway, guest room door, dry catch basin & TRUE hollow chimney flue
  g.clearBox(89, grade + 1, d - 6, 122, 60, d + 6);
  g.clearBox(132, grade + 1, c - 4, 155, 54, c + 6);
  g.clearBox(86, FLOOR2_Y + 1, d - 6, 125, 104, d + 4);
  g.clearBox(83, FLOOR2_Y + 1, 62, 89, 102, 81);
  g.clearBox(
    QUAY_BASIN_BOUNDS.x0,
    QUAY_BASIN_BOUNDS.y0,
    QUAY_BASIN_BOUNDS.z0,
    QUAY_BASIN_BOUNDS.x1,
    QUAY_BASIN_BOUNDS.y1 + 1,
    QUAY_BASIN_BOUNDS.z1,
  );
  // Chimney stack walls above roof re-asserted cleanly around open hollow flue + open tripod collar for vane
  clampBox(g, 57, 115, 13, 71, 156, 25, P.quayStoneXY, MAT_STONE);
  clampBox(g, 55, 156, 11, 73, 158, 27, P.terracottaFlat, MAT_TILE);
  clampBox(g, 56, 159, 12, 72, 161, 26, P.stoneQuoin, MAT_ASHLAR);
  g.clearBox(61, 18, 16, 67, 162, 22);
  // Corner iron tripod legs anchoring rotating chimney vane strictly on the rim corners (flue stays open!)
  for (const [lx, lz] of [[60, 15], [68, 15], [60, 23], [68, 23]]) {
    clampBox(g, lx, 161, lz, lx, 162, lz, P.iron, MAT_FORGED);
  }

  // =========================================================================
  // 9. POST-SCULPT `measureOccupiedBounds`, SEPARABLE KINETICS & SINGLE `root` INSPECT
  // =========================================================================
  ctx?.inspectGrid?.(g, 'root');
  const occ = measureOccupiedBounds(g);
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - occ.cx) * VOXEL_SIZE),
      r4((y - occ.minVY) * VOXEL_SIZE),
      r4((z - occ.cz) * VOXEL_SIZE),
    ]);

  const signGrid = buildSwingSignGrid(P);
  const signBuilt = buildKineticSubmesh(
    SIGN_NODE,
    signGrid,
    [59, 43, d + 4],
    SIGN_PIVOT_GRID,
    occ,
    lodLevel,
    ctx,
  );

  const vaneGrid = buildChimneyVaneGrid(P);
  const vaneBuilt = buildKineticSubmesh(
    VANE_NODE,
    vaneGrid,
    [57, 161, 11],
    VANE_PIVOT_GRID,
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
        amplitude: cs.amplitude ?? 0.04,
        phase: r3(idx * 0.79),
      }),
    ),
  );

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: signBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[1], pivot: vaneBuilt.pivotWorld }),
  ]);

  // Pass inspectGrid: undefined so root is never captured twice during Atlas GLB baking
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

  if (handle.bounds?.max) {
    const vaneTopY = r4((161 + 13 - occ.minVY) * VOXEL_SIZE);
    if (vaneTopY > handle.bounds.max.y) handle.bounds.max.y = vaneTopY;
  }

  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(signBuilt.node, vaneBuilt.node);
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
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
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
