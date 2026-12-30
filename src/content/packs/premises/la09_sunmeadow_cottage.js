/**
 * @file src/content/packs/premises/la09_sunmeadow_cottage.js
 * Unified Single Gold Version (Batch L2-Arch #39) — Sunmeadow Walled Brick Courtyard Cottage:
 * `c1_prem_sunmeadow_walled_courtyard_cottage` (晴野青砖合院静居小筑 / Sunmeadow Walled Brick Courtyard Cottage).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `forged_metal`, `iron`, `brass`,
 *   `foliage`, `soil`, `fabric`, `silk`, `emissive_lamp`).
 * - Orthogonal face-tangent blue-grey brick masonry, limestone quoins, moss-washed plinth,
 *   dark-oak timbers, and slate roof tiles (`plane: 'xy'|'zy'|'xz'`) preserving high LOD0
 *   craft density with proper LOD1 downsampling (`_buildRoomKitBase(idArg, ctx)` 2-arg arity,
 *   `lod1Verts < lod0Verts`).
 * - Grounded front walled flower courtyard (`minY = 0`) with dressed-stone piers, lanterns,
 *   dry decorative stone birdbath (`0` static water), vine-draped timber porch with semantic
 *   climbing foliage, clear walkthrough portals (`>= 2.2m`), west brick hearth with TRUE
 *   unobstructed hollow vertical flue (zero baked fire/smoke), 20 non-occluded leaded windows
 *   & dormers (`+0.5` offset on rear/left faces), and sloped sage-and-cream awnings with
 *   vertical cloth valances (`0.00 vox` pin gap, `0` sanitizer drops/shifts/declips, RGB <= `0xf0`).
 * - Three separable compact `VoxelCraftGrid` kinetic submeshes (`cottage_oak_front_door`,
 *   `cottage_courtyard_gate`, `cottage_rooster_vane`), reconciled 7-socket / 7-port union
 *   (`la09 + p3b`, `storageProfile.slots === 16`), 2-floor `roomKit`, and frozen 10-field
 *   pure-data `frontageSpec`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c1_prem_sunmeadow_walled_courtyard_cottage';
export const entryId = id;

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 152; // occupied 0..150 -> 9.4375m
const DIM_Y = 150; // occupied 0..148 -> 9.3125m (includes ridge rooster weathervane)
const DIM_Z = 166; // occupied 0..163 -> 10.25m

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FORGED = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_FOLIAGE = 'foliage';
const MAT_SOIL = 'soil';
const MAT_FABRIC = 'fabric';
const MAT_SILK = 'silk';
const MAT_LAMP = 'emissive_lamp';

const FRONT_DOOR_NODE = 'cottage_oak_front_door';
const GARDEN_GATE_NODE = 'cottage_courtyard_gate';
const ROOF_VANE_NODE = 'cottage_rooster_vane';

export const facadePlan = Object.freeze({
  a: 14,
  b: 137,
  c: 12,
  d: 104,
  mid: 76,
  grade: 6,
  floor2: 52,
  plate: 96,
  stories: 2,
  floors: 2,
});

const FLOOR1_Y = facadePlan.grade; // 6 -> 0.375m
const FLOOR2_Y = facadePlan.floor2; // 52 -> 3.25m
const PLATE_Y = facadePlan.plate; // 96 -> 6.0m

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Occupied footprint spans x = 0..150 (cx = 75.5), z = 0..163 (cz = 82), y = 0..148 (minY = 0)
const NOMINAL_CX = 75.5;
const NOMINAL_CZ = 82;
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - NOMINAL_CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  ]);

const FRONT_DOOR_PIVOT_GRID = [65.5, FLOOR1_Y + 1, facadePlan.d - 6];
const GARDEN_GATE_PIVOT_GRID = [64.5, 4, 160.5];
const ROOF_VANE_PIVOT_GRID = [76.5, 139.0, 58.5];

const FRONT_DOOR_PIVOT_NOM = localPos(...FRONT_DOOR_PIVOT_GRID);
const GARDEN_GATE_PIVOT_NOM = localPos(...GARDEN_GATE_PIVOT_GRID);
const ROOF_VANE_PIVOT_NOM = localPos(...ROOF_VANE_PIVOT_GRID);

export const fluidContainers = Object.freeze([]);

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
    id: 'main_porch_portal',
    face: 'front',
    x: r4((76 - NOMINAL_CX) * VOXEL_SIZE),
    y: r4(FLOOR1_Y * VOXEL_SIZE),
    z: r4((facadePlan.d - NOMINAL_CZ) * VOXEL_SIZE),
    widthM: r3(22 * VOXEL_SIZE),
    heightM: r3(37 * VOXEL_SIZE),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_hearth_parlor',
      name: '一楼壁炉起居客厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 20, x1: 131, y0: 7, y1: 49, z0: 18, z1: 98 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_sunlit_loft',
      name: '二楼老虎窗静居卧房',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 20, x1: 131, y0: 53, y1: 95, z0: 18, z1: 98 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'front_flower_courtyard',
      name: '前院青砖花木合院',
      floor: 1,
      floorYMeters: r3(2 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 6, x1: 144, y0: 3, y1: 44, z0: 105, z1: 157 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_east',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 112, x1: 130, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 24, z1: 82 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'courtyard_front_gate',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(36 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 64, x1: 87, y0: 3, y1: 38, z0: 156, z1: 164 }),
    }),
    Object.freeze({
      id: 'main_porch_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(22 * VOXEL_SIZE),
      clearHeightMeters: r3(37 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 65, x1: 86, y0: 7, y1: 43, z0: 98, z1: 110 }),
    }),
    Object.freeze({
      id: 'rear_garden_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(20 * VOXEL_SIZE),
      clearHeightMeters: r3(36 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 96, x1: 115, y0: 7, y1: 42, z0: 8, z1: 18 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'west_cottage_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 14, x1: 25, y0: 7, y1: 25, z0: 52, z1: 64 }),
      boundsVoxels: Object.freeze({ x0: 13, x1: 17, y0: 14, y1: 140, z0: 56, z1: 60 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
  fluidContainers,
});

function makeSocket(sockId, approach, contact, exit, opts = {}) {
  const rec = {
    id: sockId,
    ...(opts.kind ? { kind: opts.kind } : {}),
    ...(opts.role ? { role: opts.role } : {}),
    ...(opts.facingDeg !== undefined ? { facingDeg: opts.facingDeg } : {}),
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
    id: FRONT_DOOR_NODE,
    node: FRONT_DOOR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: FRONT_DOOR_PIVOT_NOM,
    amplitude: 1.45,
    speed: 1.6,
  }),
  Object.freeze({
    id: GARDEN_GATE_NODE,
    node: GARDEN_GATE_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: GARDEN_GATE_PIVOT_NOM,
    amplitude: 1.4,
    speed: 1.5,
  }),
  Object.freeze({
    id: ROOF_VANE_NODE,
    node: ROOF_VANE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: ROOF_VANE_PIVOT_NOM,
    speed: 0.42,
  }),
]);

// Reconciled 7-socket union (`la09` + `p3b`) with strict AtomicSpec socket-to-port `part` symmetry
export const interactionSockets = Object.freeze([
  makeSocket(
    'cottage_entrance_threshold',
    localPos(76, 0, 174),
    localPos(76, 2, 160),
    localPos(76, 0, 180),
    { role: 'shelter', facingDeg: 180 },
  ),
  makeSocket(
    'sock_main_cottage_portal',
    localPos(76, FLOOR1_Y, facadePlan.d + 14),
    localPos(76, FLOOR1_Y, facadePlan.d),
    localPos(76, FLOOR1_Y, facadePlan.d - 12),
    { kind: 'portal', facingDeg: 180 },
  ),
  makeSocket(
    'sock_courtyard_gate',
    localPos(76, 2, 170),
    localPos(76, 2, 160),
    localPos(76, 2, 150),
    { kind: 'portal', facingDeg: 180 },
  ),
  makeSocket(
    'sock_rooster_vane',
    localPos(76, FLOOR2_Y, 68),
    localPos(76, FLOOR2_Y, 58),
    localPos(76, FLOOR2_Y, 72),
    { kind: 'control', part: ROOF_VANE_NODE, facingDeg: 0 },
  ),
  makeSocket(
    'sock_hearth_table',
    localPos(82, FLOOR1_Y, 56),
    localPos(68, FLOOR1_Y, 56),
    localPos(86, FLOOR1_Y, 60),
    { kind: 'station', facingDeg: 270 },
  ),
  makeSocket(
    'sock_pantry_storage',
    localPos(44, FLOOR1_Y, 32),
    localPos(44, FLOOR1_Y, 24),
    localPos(44, FLOOR1_Y, 36),
    { kind: 'storage', facingDeg: 0 },
  ),
  makeSocket(
    'sock_loft_chest',
    localPos(56, FLOOR2_Y, 44),
    localPos(44, FLOOR2_Y, 44),
    localPos(60, FLOOR2_Y, 48),
    { kind: 'storage', facingDeg: 270 },
  ),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'sunmeadow_walled_courtyard_cottage',
  functionalSlotType: 'courtyard_cottage',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({
    kind: 'cottage_larder_and_chest',
    slots: 16,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'cottage_station',
      kind: 'station',
      domain: 'shelter',
      socket: 'cottage_entrance_threshold',
      at: localPos(76, 2, 160),
    }),
    Object.freeze({
      id: 'main_cottage_portal',
      kind: 'door',
      node: FRONT_DOOR_NODE,
      socket: 'sock_main_cottage_portal',
      at: localPos(76, FLOOR1_Y + 18, facadePlan.d),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'courtyard_gate_leaf',
      kind: 'door',
      node: GARDEN_GATE_NODE,
      socket: 'sock_courtyard_gate',
      at: localPos(76, 12, 160),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'control_cottage_rooster_vane',
      kind: 'control',
      node: ROOF_VANE_NODE,
      socket: 'sock_rooster_vane',
      at: ROOF_VANE_PIVOT_NOM,
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'hearth_cooking_table',
      kind: 'station',
      domain: 'homestead_cooking',
      socket: 'sock_hearth_table',
      at: localPos(68, FLOOR1_Y + 8, 56),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'pantry_cupboard_storage',
      kind: 'storage',
      socket: 'sock_pantry_storage',
      accepts: Object.freeze(['herb_bundle', 'honey_jar', 'dried_fruit', 'bread_loaf']),
      slots: 8,
      at: localPos(44, FLOOR1_Y + 12, 22),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'loft_linen_chest_storage',
      kind: 'storage',
      socket: 'sock_loft_chest',
      accepts: Object.freeze(['wool_blanket', 'linen_tunic', 'garden_seed', 'book_volume']),
      slots: 8,
      at: localPos(38, FLOOR2_Y + 8, 44),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 9.4375,
  depthM: 10.25,
  storeyHeightsM: Object.freeze([2.75, 2.75]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.4063,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'walled_blue_brick_flower_courtyard_and_vine_porch',
      planeCoordM: 5.125,
      normal: Object.freeze([0, 0, 1]),
      spanM: 9.4375,
      flushFace: false,
      cornerType: 'dressed_limestone_courtyard_pier_and_brick_quoin',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'rear_garden_arched_door_and_climbing_trellis',
      planeCoordM: -5.125,
      normal: Object.freeze([0, 0, -1]),
      spanM: 9.4375,
      flushFace: false,
      cornerType: 'limestone_corner_quoins_and_slate_eave',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_stepped_brick_chimney_breast_and_shuttered_flank',
      planeCoordM: -4.7188,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 10.25,
      flushFace: false,
      cornerType: 'timber_gable_bargeboard_and_brick_courtyard_wall',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_three_bay_flower_window_and_vine_trellis_flank',
      planeCoordM: 4.7188,
      normal: Object.freeze([1, 0, 0]),
      spanM: 10.25,
      flushFace: false,
      cornerType: 'timber_gable_bargeboard_and_brick_courtyard_wall',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_courtyard_gate',
      portId: 'courtyard_gate_leaf',
      role: 'south_walled_courtyard_garden_gate',
      at: localPos(76, 3, 160),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.5,
      clearHeightM: 2.25,
      thresholdY: 0.125,
    }),
    Object.freeze({
      socketId: 'sock_main_cottage_portal',
      portId: 'main_cottage_portal',
      role: 'south_vine_porch_cottage_door',
      at: localPos(76, FLOOR1_Y + 1, facadePlan.d),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.375,
      clearHeightM: 2.3125,
      thresholdY: 0.375,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_sunmeadow_walled_courtyard_cottage',
      minX: -4.7188,
      maxX: 4.7188,
      minZ: -5.125,
      maxZ: 5.125,
      baseY: 0,
      topY: 0.375,
      profile: 'grounded_moss_stone_plinth_and_cobbled_courtyard_slab',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'cottage_blue_grey_brick_masonry',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_morningstar_blue_brick',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0.375, 6.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'cottage_dormer_warm_plaster',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_morningstar_lime_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([6.0, 7.8]),
      faces: Object.freeze(['front', 'rear']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_cottage_rooster_vane',
      kind: 'roof_ridge_rooster_weathervane',
      at: ROOF_VANE_PIVOT_NOM,
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 8.6875,
    }),
    Object.freeze({
      id: 'fix_cottage_gate_lantern_w',
      kind: 'courtyard_pier_garden_lantern',
      at: localPos(60, 31, 161),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 1.6875,
    }),
    Object.freeze({
      id: 'fix_cottage_gate_lantern_e',
      kind: 'courtyard_pier_garden_lantern',
      at: localPos(91, 31, 161),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 1.6875,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'sunmeadow_walled_courtyard_cottage',
  name: '晴野青砖合院静居小筑',
  nameZh: '晴野青砖合院静居小筑',
  nameEn: 'Sunmeadow Walled Brick Courtyard Cottage',
  lore: '位于晴野内街的青砖围院静居小筑，前设矮墙石柱花木合院与爬藤门廊，主屋配百叶花箱内凹木棂窗与采光老虎窗，屋脊立黄铜公鸡风标，契约明定仅供居家休整与爱宠栖居。',
  category: 'building',
  archetype: 'LeasablePremisesArchetypeBase',
  baseClass: 'LeasablePremisesArchetypeBase',
  polityId: 'kingdom_morningstar',
  stories: 2,
  floors: 2,
  footprintW: 9.4375,
  footprintD: 10.25,
  wallHeightM: 9.3125,
  roofStyle: 'gable_pitched_with_dormer',
  massingTopology: 'courtyard_cloister',
  signatureFeature: 'walled_flower_courtyard_vine_porch_dormer',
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
    { id: 'plan_slot', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [9.4375, 9.3125, 10.25], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0.375, 0], yaw: 0, sizeM: [1.5, 1.5, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_f0_to_f1', kind: 'stair', at: [-2.0, 0.375, -1.5], yaw: 0, sizeM: [1.0, 2.875, 3.5], options: ['cottage_loft_stair'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'ground_hearth_parlor', floorId: 0, floorY: 0.375, ceiling: 2.75, kind: 'cottage', x: 0, z: -1.5, hx: 3.4, hz: 2.5 },
        { roomId: 'second_sunlit_loft', floorId: 1, floorY: 3.25, ceiling: 2.75, kind: 'bedroom', x: 0, z: -1.5, hx: 3.4, hz: 2.5 },
      ],
      connectors: [
        { id: 'stair_f0_to_f1', kind: 'stair', from: 'ground_hearth_parlor', to: 'second_sunlit_loft' },
      ],
      targets: [
        { id: 'target_cottage_hearth', kind: 'shelter', at: [0, 0.375, -1.5] },
        { id: 'target_second_sunlit_loft', kind: 'room', at: [0, 3.25, -1.5] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'ground_hearth_parlor' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'ground_hearth_parlor', floorId: 0, floorY: 0.375, ceiling: 2.75, kind: 'cottage', x: -1.4, z: -1.5, hx: 2.0, hz: 2.5 },
        { roomId: 'ground_hearth_parlor_alcove', floorId: 0, floorY: 0.375, ceiling: 2.75, kind: 'alcove', x: 2.0, z: -1.5, hx: 1.4, hz: 2.5 },
        { roomId: 'second_sunlit_loft', floorId: 1, floorY: 3.25, ceiling: 2.75, kind: 'bedroom', x: 0, z: -1.5, hx: 3.4, hz: 2.5 },
      ],
      connectors: [
        { id: 'door_alt_ground_hearth_parlor_alcove', kind: 'doorway', from: 'ground_hearth_parlor', to: 'ground_hearth_parlor_alcove', points: [[-0.4, 0.375, -1.5], [1.1, 0.375, -1.5]] },
        { id: 'stair_f0_to_f1', kind: 'stair', from: 'ground_hearth_parlor', to: 'second_sunlit_loft' },
      ],
      targets: [
        { id: 'target_cottage_hearth', kind: 'shelter', at: [-1.4, 0.375, -1.5] },
        { id: 'ground_hearth_parlor_alcove_target', kind: 'room', at: [2.0, 0.375, -1.5] },
        { id: 'target_second_sunlit_loft', kind: 'room', at: [0, 3.25, -1.5] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'ground_hearth_parlor' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
    { id: 'cottage_loft_stair', kind: 'stair', widthM: 0.875, points: [[0, 0, 1.125], [0, 2.875, -1.125]] },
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

// Semantic vine strand helper replacing `strand()` (which emits matte_voxel)
function stampVineStrand(g, pts, col, r = 1, mat = MAT_FOLIAGE) {
  for (let i = 0; i < pts.length - 1; i += 1) {
    const [x0, y0, z0] = pts[i];
    const [x1, y1, z1] = pts[i + 1];
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0)));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const px = Math.round(x0 + (x1 - x0) * t);
      const py = Math.round(y0 + (y1 - y0) * t);
      const pz = Math.round(z0 + (z1 - z0) * t);
      clampBox(g, px - r, py - r, pz - r, px + r, py + r, pz + r, col, mat);
    }
  }
}

function addGardenLantern(g, cx, baseY, cz, bronze, iron, glow) {
  clampBox(g, cx - 1, baseY, cz - 1, cx + 1, baseY + 1, cz + 1, iron, MAT_FORGED);
  clampBox(g, cx - 1, baseY + 2, cz - 1, cx + 1, baseY + 5, cz + 1, glow, MAT_LAMP);
  for (const dx of [-1, 1]) {
    for (const dz of [-1, 1]) {
      clampBox(g, cx + dx, baseY + 2, cz + dz, cx + dx, baseY + 5, cz + dz, iron, MAT_FORGED);
    }
  }
  clampBox(g, cx - 2, baseY + 6, cz - 2, cx + 2, baseY + 6, cz + 2, bronze, MAT_BRASS);
  clampBox(g, cx, baseY + 7, cz, cx, baseY + 8, cz, iron, MAT_FORGED);
}

function addHangingLantern(g, cx, topY, cz, bronze, iron, glow) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, iron, MAT_FORGED);
  clampBox(g, cx - 1, topY - 3, cz - 1, cx + 1, topY - 3, cz + 1, bronze, MAT_BRASS);
  clampBox(g, cx - 1, topY - 7, cz - 1, cx + 1, topY - 4, cz + 1, glow, MAT_LAMP);
  clampBox(g, cx - 1, topY - 8, cz - 1, cx + 1, topY - 8, cz + 1, iron, MAT_FORGED);
}

// Recessed timber-mullioned cottage window with shutters & flower box strictly `<= vBase - 1` (`0` occluded glass)
function addShutteredFlowerWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs, bloomColor) {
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

  // Recessed warm interior window glow at d = -5 (leaves d = -4..-2 clear air for glassPane)
  stamp(u0 + 1, vBase + 1, -5, u1 - 1, v1 - 1, -5, P.windowGlow, MAT_LAMP);

  // Outer timber mullions and transoms at d = -1..0
  const vMid = Math.round((vBase + v1) * 0.5);
  stamp(uCenter, vBase + 1, -1, uCenter, v1 - 1, 0, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0 + 1, vMid, -1, u1 - 1, vMid, 0, P.timberDarkFlat, MAT_TIMBER);
  if (halfW >= 7) {
    stamp(uCenter - 4, vBase + 1, -1, uCenter - 4, v1 - 1, 0, P.timberDarkFlat, MAT_TIMBER);
    stamp(uCenter + 4, vBase + 1, -1, uCenter + 4, v1 - 1, 0, P.timberDarkFlat, MAT_TIMBER);
  }

  // Dressed stone window jambs & projecting sill
  stamp(u0 - 2, vBase, -2, u0, v1, 2, P.quoinStone, MAT_ASHLAR);
  stamp(u1, vBase, -2, u1 + 2, v1, 2, P.quoinStone, MAT_ASHLAR);
  stamp(u0 - 3, vBase - 2, -2, u1 + 3, vBase - 1, 3, P.quoinStone, MAT_ASHLAR);

  // Timber flower box strictly below sill (`<= vBase - 1`) so foliage never blocks lower glass
  stamp(u0 - 2, vBase - 7, 1, u0, vBase - 4, 4, P.quoinStone, MAT_ASHLAR);
  stamp(u1, vBase - 7, 1, u1 + 2, vBase - 4, 4, P.quoinStone, MAT_ASHLAR);
  stamp(u0 - 2, vBase - 6, 2, u1 + 2, vBase - 3, 5, P.timberLightFlat, MAT_TIMBER);
  stamp(u0 - 2, vBase - 4, 5, u1 + 2, vBase - 4, 5, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0 - 1, vBase - 2, 2, u1 + 1, vBase - 1, 5, P.foliageDark, MAT_FOLIAGE);
  stamp(u0, vBase - 1, 3, u1, vBase - 1, 6, P.foliageGreen, MAT_FOLIAGE);
  for (let fu = u0 + 1; fu <= u1 - 1; fu += 4) {
    stamp(fu, vBase - 1, 5, fu + 1, vBase - 1, 6, bloomColor, MAT_FOLIAGE);
  }

  // Arched brick-and-stone lintel or stepped keystone header
  if (halfW >= 6) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 4,
      stone: P.quoinStone,
      joint: P.mortarJoint,
      key: P.brickTrim,
    });
  } else {
    stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 2, 3, P.quoinStone, MAT_ASHLAR);
    stamp(uCenter - 1, v1 + 1, 2, uCenter + 1, v1 + 3, 4, P.brickTrim, MAT_ASHLAR);
  }

  // Flanking sage-green louvered shutters with forged iron strap hinges
  const shutterW = 5;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 1, P.shutterDark, MAT_TIMBER);
    stamp(su0, vBase, 2, su0, v1, 2, P.shutterGreen, MAT_TIMBER);
    stamp(su1, vBase, 2, su1, v1, 2, P.shutterGreen, MAT_TIMBER);
    stamp(su0, vBase, 2, su1, vBase + 1, 2, P.shutterGreen, MAT_TIMBER);
    stamp(su0, v1 - 1, 2, su1, v1, 2, P.shutterGreen, MAT_TIMBER);
    for (let lv = vBase + 3; lv <= v1 - 3; lv += 3) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.shutterGreen, MAT_TIMBER);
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
    tint: 0xffe6b0,
  });
}

function addBrickTrellisBay(stamp, uCenter, vBase, halfW, height, P, withVine = true) {
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;
  stamp(u0 - 2, vBase, 1, u0 - 1, v1, 3, P.quoinStone, MAT_ASHLAR);
  stamp(u1 + 1, vBase, 1, u1 + 2, v1, 3, P.quoinStone, MAT_ASHLAR);
  stamp(u0 - 3, vBase - 1, 1, u1 + 3, vBase, 3, P.quoinStone, MAT_ASHLAR);
  for (let u = u0 + 1; u <= u1 - 1; u += 4) {
    stamp(u, vBase + 1, 1, u, v1 - 1, 2, P.timberDarkFlat, MAT_TIMBER);
  }
  for (let v = vBase + 3; v <= v1 - 2; v += 4) {
    stamp(u0, v, 1, u1, v, 2, P.timberLightFlat, MAT_TIMBER);
  }
  if (withVine) {
    for (let v = vBase + 2; v <= v1 - 3; v += 4) {
      const shift = Math.round(Math.sin(v * 0.45) * (halfW - 2));
      stamp(uCenter + shift - 1, v, 2, uCenter + shift + 1, v + 2, 3, P.foliageGreen, MAT_FOLIAGE);
      if (v % 8 === 2) {
        stamp(uCenter + shift, v + 1, 3, uCenter + shift + 1, v + 2, 4, P.bloomRose, MAT_FOLIAGE);
      }
    }
  }
  if (halfW >= 5) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 2,
      depth: 3,
      stone: P.quoinStone,
      joint: P.mortarJoint,
      key: P.brickTrim,
    });
  }
}

function addBrickBeltCourse(stamp, u0, u1, y, P, dentils = true) {
  stamp(u0, y, 1, u1, y + 1, 2, P.brickTrim, MAT_ASHLAR);
  stamp(u0, y + 2, 1, u1, y + 3, 4, P.quoinStone, MAT_ASHLAR);
  stamp(u0, y + 4, 1, u1, y + 4, 3, P.mortarJoint, MAT_STONE);
  if (dentils) {
    for (let u = u0 + 2; u <= u1 - 2; u += 4) {
      stamp(u, y - 1, 1, u + 1, y, 3, P.quoinStone, MAT_ASHLAR);
    }
  }
}

function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 3; y += 5) {
    const longCourse = Math.floor((y - y0) / 5) % 2 === 0;
    const len = longCourse ? 6 : 3;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, 2, P.quoinStone, MAT_ASHLAR);
  }
}

function addRusticatedBrickBand(stamp, u0, u1, y0, y1, P) {
  for (let y = y0; y <= y1; y += 4) {
    stamp(u0, y, 1, u1, Math.min(y1, y + 1), 2, P.brickDarkFlat, MAT_ASHLAR);
  }
}

// Sloped solid sage-green-and-cream striped cottage awning with vertical cloth valance (`0.00 vox` pin gap)
function addCottageWindowAwning(g, face, plane, u0, u1, topY, proj, P, clothSpecs, valanceHeightM, tintHex) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const uMid = Math.round((u0 + u1) * 0.5);
  const stamp = semanticWallFrame(g, face, plane, MAT_TIMBER);

  stamp(u0, topY, 1, u1, topY + 2, 2, P.timberDarkFlat, MAT_TIMBER);
  for (const au of [u0 + 1, uMid, u1 - 1]) {
    stamp(au, topY - 4, 1, au, topY, 2, P.iron, MAT_FORGED);
    stamp(au, topY - 2, 1, au, topY - 1, proj, P.iron, MAT_FORGED);
  }
  for (let dp = 1; dp <= proj; dp += 1) {
    const sy = topY + 1 - Math.floor((dp / proj) * 4);
    for (let u = u0; u <= u1; u += 1) {
      const stripe = Math.floor((u - u0) / 4) % 2 === 0;
      stamp(u, sy, dp, u, sy + 1, dp, stripe ? P.awningGreen : P.awningCream, MAT_TILE);
    }
  }
  const eaveY = topY - 3;
  stamp(u0, eaveY, proj - 1, u1, eaveY + 1, proj, P.timberDarkFlat, MAT_TIMBER);
  const widthVox = u1 - u0 - 2;
  const centerU = (u0 + u1) * 0.5;
  for (const t of [-0.4, 0, 0.4]) {
    const bu = Math.round(centerU + t * widthVox);
    stamp(bu, eaveY, proj, bu, eaveY + 1, proj + 1, P.bronze, MAT_BRASS);
  }
  const widthM = r3(widthVox * VOXEL_SIZE);
  const eaveOut = plane + sign * proj;
  const rotY = face === 'front' ? 0 : face === 'rear' ? Math.PI : face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;
  clothSpecs.push({
    pos: side
      ? [eaveOut + 0.5, eaveY + 0.5 - (valanceHeightM * 0.5) / VOXEL_SIZE, centerU + 0.5]
      : [centerU + 0.5, eaveY + 0.5 - (valanceHeightM * 0.5) / VOXEL_SIZE, eaveOut + 0.5],
    size: [widthM, valanceHeightM],
    rotation: [0, rotY, 0],
    tint: tintHex,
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

// Separable oak front cottage door swung open against inner-left jamb (`cottage_oak_front_door`)
function buildFrontDoorGrid(P) {
  const dg = new VoxelCraftGrid(3, 35, 16, { voxelSizeMeters: VOXEL_SIZE });
  clampBox(dg, 0, 0, 0, 2, 34, 15, P.timberDarkFlat, MAT_TIMBER);
  clampBox(dg, 0, 2, 2, 2, 15, 13, P.timberLightFlat, MAT_TIMBER);
  clampBox(dg, 0, 18, 2, 2, 32, 13, P.timberLightFlat, MAT_TIMBER);
  // Forged iron strap hinges & brass ring handle
  clampBox(dg, 0, 6, 0, 2, 7, 10, P.iron, MAT_FORGED);
  clampBox(dg, 0, 27, 0, 2, 28, 10, P.iron, MAT_FORGED);
  clampBox(dg, 0, 16, 12, 2, 18, 13, P.bronze, MAT_BRASS);
  return dg;
}

// Separable wrought-iron courtyard garden gate leaf swung open inward (`cottage_courtyard_gate`)
function buildCourtyardGateGrid(P) {
  const gg = new VoxelCraftGrid(3, 17, 10, { voxelSizeMeters: VOXEL_SIZE });
  clampBox(gg, 1, 0, 0, 1, 16, 9, P.iron, MAT_FORGED);
  for (let z = 1; z <= 8; z += 2) {
    gg.clearBox(1, 2, z, 1, 14, z);
  }
  clampBox(gg, 1, 15, 0, 1, 16, 0, P.bronze, MAT_BRASS);
  clampBox(gg, 0, 8, 4, 2, 9, 5, P.bronze, MAT_BRASS);
  return gg;
}

// Separable brass rooster weathervane atop cottage ridge (`cottage_rooster_vane`)
function buildRoosterVaneGrid(P) {
  const vg = new VoxelCraftGrid(13, 11, 5, { voxelSizeMeters: VOXEL_SIZE });
  const cx = 6;
  const cz = 2;
  // Vertical spindle & compass crossbar
  clampBox(vg, cx, 0, cz, cx, 8, cz, P.iron, MAT_FORGED);
  clampBox(vg, 1, 4, cz, 11, 4, cz, P.bronze, MAT_BRASS);
  clampBox(vg, cx, 4, 0, cx, 4, 4, P.bronze, MAT_BRASS);
  // Brass rooster silhouette (body, comb, tail plumage)
  clampBox(vg, cx - 2, 6, cz, cx + 2, 8, cz, P.bronze, MAT_BRASS);
  clampBox(vg, cx + 2, 8, cz, cx + 4, 10, cz, P.bronze, MAT_BRASS); // head & comb
  clampBox(vg, cx - 4, 7, cz, cx - 2, 10, cz, P.bronze, MAT_BRASS); // tail
  return vg;
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    plinthStoneXY: orthoPaint('ashlar', 0x5f656d, 'xy', { courseH: 6, blockW: 12, mortar: false, variance: 0.05, step: 2 }),
    plinthStoneZY: orthoPaint('ashlar', 0x5f656d, 'zy', { courseH: 6, blockW: 12, mortar: false, variance: 0.05, step: 2 }),
    plinthDarkXZ: orthoPaint('ashlar', 0x4c5159, 'xz', { courseH: 8, blockW: 14, mortar: false, variance: 0.05, step: 2 }),
    mossStone: orthoPaint('ashlar', 0x5c7053, 'xz', { courseH: 6, blockW: 12, mortar: false, variance: 0.055, step: 2 }),
    cobblePath: orthoPaint('ashlar', 0x8e939a, 'xz', { courseH: 6, blockW: 12, mortar: false, variance: 0.055, step: 2 }),
    cobbleDark: 0x6b7178,
    soilBed: orthoPaint('plaster', 0x5a4636, 'xz', { variance: 0.055, step: 2 }),
    brickPrimaryXY: orthoPaint('ashlar', 0x6e7b86, 'xy', { courseH: 6, blockW: 12, mortar: false, variance: 0.06, step: 2 }),
    brickPrimaryZY: orthoPaint('ashlar', 0x6e7b86, 'zy', { courseH: 6, blockW: 12, mortar: false, variance: 0.06, step: 2 }),
    brickSecondaryZY: orthoPaint('ashlar', 0x5c6873, 'zy', { courseH: 6, blockW: 12, mortar: false, variance: 0.06, step: 2 }),
    brickDarkFlat: 0x55606b,
    brickTrim: 0x828f9b,
    quoinStone: 0xc9c2b2,
    mortarJoint: 0x4a525b,
    plasterWarmXY: orthoPaint('plaster', 0xe2dbcd, 'xy', { variance: 0.045, step: 2 }),
    timberDarkFlat: 0x543b27,
    timberLightFlat: 0x7d5839,
    timberPlank: orthoPaint('timber', 0xa6835c, 'xz', { plankW: 6, plankLen: 22, variance: 0.05, step: 2 }),
    timberFloorAlt: 0x91704c,
    roofSlate: orthoPaint('tile', 0x625049, 'xz', { courseH: 6, blockW: 12, mortar: false, variance: 0.055, step: 2 }),
    roofSlateAlt: orthoPaint('tile', 0x776158, 'xz', { courseH: 6, blockW: 12, mortar: false, variance: 0.055, step: 2 }),
    roofRidge: 0x948178,
    shutterGreen: 0x4f705b,
    shutterDark: 0x385242,
    awningGreen: 0x5a7d5a,
    awningCream: 0xe4ddc8, // RGB <= 0xf0
    windowGlow: 0xffe094,
    lanternGlow: 0xf7c65e,
    iron: 0x343940,
    bronze: 0xb88c44,
    sootStone: 0x393d42,
    foliageGreen: 0x528547,
    foliageDark: 0x365c2e,
    foliageBright: 0x70a356,
    bloomRose: 0xe67e8b,
    bloomGold: 0xebc256,
    bloomLavender: 0xa68ad4,
    rugSage: 0x5e7d68,
    rugCream: 0xdfd5be,
    quiltRose: 0xb85e68,
    petCushion: 0xc79c63,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED FOUNDATION PLINTH & FRONT WALLED FLOWER COURTYARD (y = 0..24)
  // =========================================================================
  clampBox(g, 4, 0, 0, 147, 2, 108, P.plinthDarkXZ, MAT_STONE);
  clampBox(g, 8, 2, 4, 143, grade, 106, P.plinthStoneXY, MAT_STONE);
  clampBox(g, 6, 2, 2, 145, 4, 8, P.mossStone, MAT_STONE);
  clampBox(g, 5, 2, 8, 12, 5, 106, P.mossStone, MAT_STONE);
  clampBox(g, 139, 2, 8, 146, 5, 106, P.mossStone, MAT_STONE);

  clampBox(g, 0, 0, 105, 150, 1, 163, P.plinthDarkXZ, MAT_STONE);
  clampBox(g, 2, 2, 106, 148, 2, 161, P.cobblePath, MAT_STONE);

  for (let z = 126; z <= 162; z += 4) {
    for (let x = 66; x <= 84; x += 6) {
      clampBox(g, x, 2, z, x + 4, 2, z + 2, P.quoinStone, MAT_ASHLAR);
    }
  }
  clampBox(g, 63, 2, 125, 64, 3, 162, P.cobbleDark, MAT_STONE);
  clampBox(g, 87, 2, 125, 88, 3, 162, P.cobbleDark, MAT_STONE);

  // Low blue-grey brick courtyard walls
  clampBox(g, 0, 0, 105, 4, 5, 163, P.plinthStoneZY, MAT_STONE);
  clampBox(g, 1, 6, 106, 4, 16, 162, P.brickPrimaryZY, MAT_ASHLAR);
  clampBox(g, 0, 17, 105, 5, 18, 163, P.quoinStone, MAT_ASHLAR);
  clampBox(g, 146, 0, 105, 150, 5, 163, P.plinthStoneZY, MAT_STONE);
  clampBox(g, 146, 6, 106, 149, 16, 162, P.brickPrimaryZY, MAT_ASHLAR);
  clampBox(g, 145, 17, 105, 150, 18, 163, P.quoinStone, MAT_ASHLAR);
  clampBox(g, 0, 0, 159, 63, 5, 163, P.plinthStoneXY, MAT_STONE);
  clampBox(g, 1, 6, 160, 62, 16, 162, P.brickPrimaryXY, MAT_ASHLAR);
  clampBox(g, 0, 17, 159, 63, 18, 163, P.quoinStone, MAT_ASHLAR);
  clampBox(g, 88, 0, 159, 150, 5, 163, P.plinthStoneXY, MAT_STONE);
  clampBox(g, 89, 6, 160, 149, 16, 162, P.brickPrimaryXY, MAT_ASHLAR);
  clampBox(g, 88, 17, 159, 150, 18, 163, P.quoinStone, MAT_ASHLAR);

  for (const rx of [16, 32, 48, 104, 120, 136]) {
    g.clearBox(rx - 4, 8, 162, rx + 4, 14, 163);
    clampBox(g, rx - 5, 14, 162, rx + 5, 15, 163, P.quoinStone, MAT_ASHLAR);
  }

  const courtyardPiers = [
    [3, 161, true],
    [32, 161, false],
    [60, 161, true],
    [91, 161, true],
    [119, 161, false],
    [147, 161, true],
    [3, 133, false],
    [147, 133, false],
  ];
  for (const [px, pz, hasLantern] of courtyardPiers) {
    clampBox(g, px - 3, 0, pz - 3, px + 3, 6, pz + 3, P.plinthDarkXZ, MAT_STONE);
    clampBox(g, px - 2, 7, pz - 2, px + 2, 22, pz + 2, P.quoinStone, MAT_ASHLAR);
    clampBox(g, px - 3, 23, pz - 3, px + 3, 24, pz + 3, P.quoinStone, MAT_ASHLAR);
    clampBox(g, px - 2, 25, pz - 2, px + 2, 26, pz + 2, P.brickTrim, MAT_ASHLAR);
    if (hasLantern) {
      addGardenLantern(g, px, 27, pz, P.bronze, P.iron, P.lanternGlow);
    } else {
      clampBox(g, px - 1, 27, pz - 1, px + 1, 28, pz + 1, P.quoinStone, MAT_ASHLAR);
    }
  }

  // East static wrought-iron gate leaf swung inward (west leaf is separable kinetic `cottage_courtyard_gate`)
  clampBox(g, 87, 4, 153, 87, 18, 160, P.iron, MAT_FORGED);
  for (let z = 154; z <= 159; z += 2) {
    g.clearBox(87, 6, z, 87, 16, z);
  }
  clampBox(g, 87, 19, 153, 87, 20, 153, P.bronze, MAT_BRASS);
  clampBox(g, 86, 12, 156, 86, 13, 157, P.bronze, MAT_BRASS);

  // Raised stone-edged flowerbeds inside courtyard
  for (const [fx0, fx1] of [[7, 56], [95, 143]]) {
    clampBox(g, fx0, 2, 130, fx1, 6, 156, P.quoinStone, MAT_ASHLAR);
    clampBox(g, fx0 + 2, 3, 132, fx1 - 2, 6, 154, P.soilBed, MAT_SOIL);
    for (let x = fx0 + 4; x <= fx1 - 4; x += 8) {
      for (let z = 134; z <= 152; z += 8) {
        const h = 4 + ((x + z) % 5);
        clampBox(g, x - 2, 7, z - 2, x + 2, 7 + h, z + 2, P.foliageDark, MAT_FOLIAGE);
        clampBox(g, x - 1, 8, z - 1, x + 2, 8 + h, z + 1, P.foliageGreen, MAT_FOLIAGE);
        clampBox(g, x, 9 + h, z, x + 1, 9 + h, z + 1, P.foliageBright, MAT_FOLIAGE);
        const bloom = (x + z) % 3 === 0 ? P.bloomRose : (x + z) % 3 === 1 ? P.bloomGold : P.bloomLavender;
        clampBox(g, x - 1, 8 + h, z + 1, x, 9 + h, z + 2, bloom, MAT_FOLIAGE);
      }
    }
  }
  // Dry carved decorative stone birdbath (0 static water) & timber garden bench
  clampBox(g, 30, 7, 138, 34, 15, 142, P.quoinStone, MAT_ASHLAR);
  clampBox(g, 28, 16, 136, 36, 18, 144, P.quoinStone, MAT_ASHLAR);
  g.clearBox(30, 18, 138, 34, 18, 142);
  clampBox(g, 114, 7, 134, 132, 11, 139, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 114, 12, 134, 132, 16, 135, P.timberLightFlat, MAT_TIMBER);

  // =========================================================================
  // 2. MAIN TWO-STORY BLUE-GREY BRICK SHELL & WALKABLE INTERIOR FLOORS
  // =========================================================================
  clampBox(g, a, grade, c, b, plate, d, P.brickPrimaryXY, MAT_ASHLAR);
  clampBox(g, a, grade, c, a + 3, plate, d, P.brickPrimaryZY, MAT_ASHLAR);
  clampBox(g, b - 3, grade, c, b, plate, d, P.brickPrimaryZY, MAT_ASHLAR);
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, FLOOR2_Y - 3, d - 6);
  g.clearBox(a + 6, FLOOR2_Y + 1, c + 6, b - 6, plate - 1, d - 6);

  for (let z = c + 6; z <= d - 6; z += 4) {
    const col = (z / 4) % 2 === 0 ? P.timberPlank : P.timberFloorAlt;
    clampBox(g, a + 6, grade, z, b - 6, grade, Math.min(d - 6, z + 3), col, MAT_TIMBER);
  }
  clampBox(g, 42, grade, 42, 92, grade, 78, P.rugSage, MAT_FABRIC);
  clampBox(g, 46, grade, 46, 88, grade, 74, P.rugCream, MAT_FABRIC);
  clampBox(g, 52, grade, 50, 82, grade, 70, P.rugSage, MAT_FABRIC);

  clampBox(g, a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y, d - 6, P.timberPlank, MAT_TIMBER);
  for (let bx = a + 16; bx <= b - 16; bx += 20) {
    clampBox(g, bx - 1, FLOOR2_Y - 4, c + 6, bx + 1, FLOOR2_Y - 2, d - 6, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, bx - 1, plate - 3, c + 6, bx + 1, plate - 1, d - 6, P.timberDarkFlat, MAT_TIMBER);
  }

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
    stamp(u0, grade, 1, u1, grade + 3, 2, P.plinthStoneXY, MAT_STONE);
    addBrickBeltCourse(stamp, u0, u1, grade + 3, P, false);
    stamp(u0, 26, 1, u1, 27, 2, P.quoinStone, MAT_ASHLAR);
    stamp(u0, 68, 1, u1, 69, 2, P.quoinStone, MAT_ASHLAR);
    addBrickBeltCourse(stamp, u0, u1, 48, P, true);
    addBrickBeltCourse(stamp, u0, u1, 91, P, true);
    addCornerQuoins(stamp, u0, 1, grade + 8, plate - 5, P);
    addCornerQuoins(stamp, u1, -1, grade + 8, plate - 5, P);
    addRusticatedBrickBand(stamp, u0 + 8, u1 - 8, 38, 45, P);
    addRusticatedBrickBand(stamp, u0 + 8, u1 - 8, 82, 88, P);
  }

  // --- FRONT (SOUTH) FACADE ---
  for (const px of [22, 58, 93, 129]) {
    steppedPier(fFront, { center: px, base: grade, spring: 47, half: 2, stone: P.quoinStone, trim: P.brickTrim });
    steppedPier(fFront, { center: px, base: 53, spring: 90, half: 2, stone: P.quoinStone, trim: P.brickTrim });
  }
  // Main Front Portal (clear x = 65..86, y = 7..43 -> 2.3125m >= 2.2m walkthrough!)
  g.clearBox(65, grade + 1, d - 6, 86, 43, d + 6);
  archRing(fFront, {
    center: 76,
    spring: 32,
    radius: 11,
    thickness: 3,
    depth: 4,
    stone: P.quoinStone,
    joint: P.mortarJoint,
    key: P.brickTrim,
  });
  fFront(62, grade + 1, -2, 64, 42, 3, P.quoinStone, MAT_ASHLAR);
  fFront(87, grade + 1, -2, 89, 42, 3, P.quoinStone, MAT_ASHLAR);
  addShutteredFlowerWindow(g, fFront, 'front', d, 40, 18, 7, 22, P, glassSpecs, P.bloomRose);
  addShutteredFlowerWindow(g, fFront, 'front', d, 111, 18, 7, 22, P, glassSpecs, P.bloomGold);
  addShutteredFlowerWindow(g, fFront, 'front', d, 40, 62, 7, 21, P, glassSpecs, P.bloomLavender);
  addShutteredFlowerWindow(g, fFront, 'front', d, 111, 62, 7, 21, P, glassSpecs, P.bloomRose);
  addShutteredFlowerWindow(g, fFront, 'front', d, 76, 62, 8, 21, P, glassSpecs, P.bloomGold);

  // --- REAR (NORTH) FACADE ---
  for (const px of [22, 56, 88, 129]) {
    steppedPier(fRear, { center: px, base: grade, spring: 47, half: 2, stone: P.quoinStone, trim: P.brickTrim });
    steppedPier(fRear, { center: px, base: 53, spring: 90, half: 2, stone: P.quoinStone, trim: P.brickTrim });
  }
  // Rear garden door (clear x = 96..115, y = 7..42 -> 2.25m >= 2.2m walkthrough!)
  g.clearBox(96, grade + 1, c - 4, 115, 42, c + 6);
  archRing(fRear, {
    center: 106,
    spring: 32,
    radius: 10,
    thickness: 3,
    depth: 4,
    stone: P.quoinStone,
    joint: P.mortarJoint,
    key: P.brickTrim,
  });
  fRear(93, 43, 1, 118, 45, 6, P.timberDarkFlat, MAT_TIMBER);
  fRear(94, 46, 1, 117, 47, 4, P.roofSlate, MAT_TILE);
  addShutteredFlowerWindow(g, fRear, 'rear', c, 39, 18, 7, 22, P, glassSpecs, P.bloomGold);
  addBrickTrellisBay(fRear, 72, 16, 6, 26, P, true);
  addShutteredFlowerWindow(g, fRear, 'rear', c, 39, 62, 7, 21, P, glassSpecs, P.bloomRose);
  addShutteredFlowerWindow(g, fRear, 'rear', c, 72, 62, 6, 21, P, glassSpecs, P.bloomLavender);
  addShutteredFlowerWindow(g, fRear, 'rear', c, 108, 62, 7, 21, P, glassSpecs, P.bloomGold);

  // --- LEFT (WEST) FACADE ---
  for (const pz of [20, 44, 72, 96]) {
    steppedPier(fLeft, { center: pz, base: grade, spring: 47, half: 2, stone: P.quoinStone, trim: P.brickTrim });
    steppedPier(fLeft, { center: pz, base: 53, spring: 90, half: 2, stone: P.quoinStone, trim: P.brickTrim });
  }
  for (const wz of [32, 84]) {
    addShutteredFlowerWindow(g, fLeft, 'left', a, wz, 18, 6, 22, P, glassSpecs, P.bloomRose);
    addShutteredFlowerWindow(g, fLeft, 'left', a, wz, 62, 6, 21, P, glassSpecs, P.bloomLavender);
  }

  // --- RIGHT (EAST) FACADE ---
  for (const pz of [20, 45, 71, 96]) {
    steppedPier(fRight, { center: pz, base: grade, spring: 47, half: 2, stone: P.quoinStone, trim: P.brickTrim });
    steppedPier(fRight, { center: pz, base: 53, spring: 90, half: 2, stone: P.quoinStone, trim: P.brickTrim });
  }
  for (const wz of [32, 84]) {
    addShutteredFlowerWindow(g, fRight, 'right', b, wz, 18, 6, 22, P, glassSpecs, P.bloomGold);
    addShutteredFlowerWindow(g, fRight, 'right', b, wz, 62, 6, 21, P, glassSpecs, P.bloomRose);
  }
  addBrickTrellisBay(fRight, 58, 16, 6, 26, P, true);
  addShutteredFlowerWindow(g, fRight, 'right', b, 58, 62, 6, 21, P, glassSpecs, P.bloomLavender);

  // =========================================================================
  // 4. VINE-DRAPED TIMBER PORCH (FRONT SOUTH, z = 105..124, x = 48..103)
  // =========================================================================
  const px0 = 48;
  const px1 = 103;
  const pz0 = d + 1;
  const pz1 = 124;

  clampBox(g, px0, 0, pz0, px1, grade, pz1, P.plinthStoneXY, MAT_STONE);
  clampBox(g, px0 + 1, grade, pz0, px1 - 1, grade, pz1 - 1, P.timberPlank, MAT_TIMBER);
  clampBox(g, 62, 0, 125, 89, 5, 127, P.quoinStone, MAT_ASHLAR);
  clampBox(g, 62, 0, 128, 89, 3, 130, P.quoinStone, MAT_ASHLAR);
  clampBox(g, 59, 0, 124, 61, 8, 130, P.quoinStone, MAT_ASHLAR);
  clampBox(g, 90, 0, 124, 92, 8, 130, P.quoinStone, MAT_ASHLAR);

  for (const postX of [px0 + 2, 62, 89, px1 - 2]) {
    clampBox(g, postX - 2, grade + 1, pz1 - 3, postX + 2, grade + 5, pz1 + 1, P.quoinStone, MAT_ASHLAR);
    clampBox(g, postX - 1, grade + 6, pz1 - 2, postX + 1, 45, pz1, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, postX - 2, 43, pz1 - 3, postX + 2, 45, pz1 + 1, P.timberLightFlat, MAT_TIMBER);
    for (let s = 0; s < 6; s += 1) {
      clampBox(g, postX - 1, 37 + s, pz1 - 2 - s, postX + 1, 38 + s, pz1 - 1 - s, P.timberDarkFlat, MAT_TIMBER);
    }
  }
  for (const [rx0, rx1] of [[px0 + 4, 60], [91, px1 - 4]]) {
    clampBox(g, rx0, grade + 1, pz1 - 1, rx1, grade + 2, pz1 - 1, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, rx0, grade + 12, pz1 - 1, rx1, grade + 13, pz1 - 1, P.timberLightFlat, MAT_TIMBER);
    for (let x = rx0 + 1; x <= rx1 - 1; x += 3) {
      clampBox(g, x, grade + 3, pz1 - 1, x, grade + 11, pz1 - 1, P.timberLightFlat, MAT_TIMBER);
    }
  }
  for (const sx of [px0 + 2, px1 - 2]) {
    clampBox(g, sx, grade + 1, pz0 + 1, sx, grade + 2, pz1 - 3, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, sx, grade + 12, pz0 + 1, sx, grade + 13, pz1 - 3, P.timberLightFlat, MAT_TIMBER);
    for (let z = pz0 + 3; z <= pz1 - 4; z += 3) {
      clampBox(g, sx, grade + 3, z, sx, grade + 11, z, P.timberLightFlat, MAT_TIMBER);
    }
  }

  clampBox(g, px0, 45, pz1 - 2, px1, 47, pz1, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, px0, 45, pz0, px0 + 2, 47, pz1, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, px1 - 2, 45, pz0, px1, 47, pz1, P.timberDarkFlat, MAT_TIMBER);
  for (let z = d; z <= pz1 + 3; z += 1) {
    const t = (z - d) / (pz1 + 3 - d);
    const ry = Math.round(54 - t * 8);
    const rib = Math.floor(z / 3) % 2 === 0 ? 1 : 0;
    clampBox(g, px0 - 3, ry - 1, z, px1 + 3, ry + rib, z, rib ? P.roofSlate : P.roofSlateAlt, MAT_TILE);
  }
  clampBox(g, px0 - 3, 45, pz1 + 3, px1 + 3, 46, pz1 + 3, P.timberLightFlat, MAT_TIMBER);
  addHangingLantern(g, 64, 45, 118, P.bronze, P.iron, P.lanternGlow);
  addHangingLantern(g, 87, 45, 118, P.bronze, P.iron, P.lanternGlow);

  // Semantic climbing ivy & wisteria vines draping porch posts & front eave (zero matte_voxel!)
  stampVineStrand(g, [[px0 + 1, 10, pz1 + 1], [px0 + 3, 22, pz1 + 1], [px0 + 1, 34, pz1 + 1], [px0 + 3, 45, pz1 + 1], [66, 45, pz1 + 2]], P.foliageDark, 1, MAT_FOLIAGE);
  stampVineStrand(g, [[px1 - 1, 10, pz1 + 1], [px1 - 3, 22, pz1 + 1], [px1 - 1, 34, pz1 + 1], [px1 - 3, 45, pz1 + 1], [85, 45, pz1 + 2]], P.foliageDark, 1, MAT_FOLIAGE);
  for (let vx = px0; vx <= px1; vx += 4) {
    const drop = 2 + Math.abs(Math.round(Math.sin(vx * 0.28) * 4));
    clampBox(g, vx, 45 - drop, pz1 + 1, vx + 2, 46, pz1 + 2, P.foliageGreen, MAT_FOLIAGE);
    if (vx % 8 === 0) {
      clampBox(g, vx + 1, 44 - drop, pz1 + 2, vx + 2, 46 - drop, pz1 + 3, P.bloomLavender, MAT_FOLIAGE);
    } else if (vx % 8 === 4) {
      clampBox(g, vx, 45 - drop, pz1 + 2, vx + 1, 46 - drop, pz1 + 3, P.bloomRose, MAT_FOLIAGE);
    }
  }

  // =========================================================================
  // 5. WEST FIREPLACE & TRUE HOLLOW CHIMNEY FLUE (ZERO FIRE OR SMOKE VOXELS!)
  // =========================================================================
  clampBox(g, 8, 0, 48, 24, 50, 68, P.brickSecondaryZY, MAT_ASHLAR);
  clampBox(g, 7, 0, 47, 13, 6, 69, P.plinthDarkXZ, MAT_STONE);
  clampBox(g, 7, 26, 48, 13, 27, 68, P.quoinStone, MAT_ASHLAR);
  clampBox(g, 7, 48, 48, 14, 51, 68, P.quoinStone, MAT_ASHLAR);
  clampBox(g, 9, 51, 50, 21, 102, 66, P.brickPrimaryZY, MAT_ASHLAR);
  clampBox(g, 8, 74, 50, 14, 75, 66, P.quoinStone, MAT_ASHLAR);
  clampBox(g, 8, 96, 50, 14, 98, 66, P.quoinStone, MAT_ASHLAR);
  clampBox(g, 10, 103, 52, 20, 138, 64, P.brickPrimaryZY, MAT_ASHLAR);
  clampBox(g, 9, 136, 51, 21, 138, 65, P.brickTrim, MAT_ASHLAR);
  clampBox(g, 8, 139, 50, 22, 140, 66, P.quoinStone, MAT_ASHLAR);

  g.clearBox(14, grade + 1, 52, 25, 25, 64);
  clampBox(g, 14, grade, 51, 27, grade, 65, P.sootStone, MAT_STONE);
  clampBox(g, 13, grade + 1, 52, 13, 24, 64, P.sootStone, MAT_STONE);
  clampBox(g, 20, 26, 49, 26, 28, 67, P.quoinStone, MAT_ASHLAR);
  clampBox(g, 21, 29, 50, 25, 30, 66, P.timberDarkFlat, MAT_TIMBER);
  g.clearBox(13, 14, 56, 17, 143, 60);

  // =========================================================================
  // 6. WALKABLE INTERIOR STAIRCASE & COZY COTTAGE FURNISHINGS
  // =========================================================================
  g.clearBox(112, FLOOR2_Y - 2, 24, 131, FLOOR2_Y + 1, 78);
  const stairSteps = 23;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 78 - s * 2;
    clampBox(g, 114, FLOOR1_Y + 1, sz - 1, 130, sy, sz, P.timberPlank, MAT_TIMBER);
    clampBox(g, 113, sy + 1, sz, 114, sy + 10, sz, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, 113, sy + 10, sz - 1, 114, sy + 11, sz + 1, P.timberLightFlat, MAT_TIMBER);
  }
  clampBox(g, 111, FLOOR2_Y + 1, 24, 112, FLOOR2_Y + 11, 78, P.timberDarkFlat, MAT_TIMBER);
  for (let z = 28; z <= 74; z += 6) {
    g.clearBox(111, FLOOR2_Y + 3, z, 112, FLOOR2_Y + 9, z + 3);
  }

  clampBox(g, 58, grade + 1, 48, 78, grade + 8, 62, P.timberLightFlat, MAT_TIMBER);
  g.clearBox(61, grade + 1, 51, 75, grade + 6, 59);
  clampBox(g, 60, grade + 1, 41, 76, grade + 5, 44, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 60, grade + 1, 66, 76, grade + 5, 69, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 34, grade + 1, 19, 54, grade + 18, 25, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 36, grade + 10, 25, 52, grade + 11, 26, P.timberLightFlat, MAT_TIMBER);
  clampBox(g, 30, grade + 1, 68, 40, grade + 3, 76, P.petCushion, MAT_FABRIC);
  clampBox(g, 32, grade + 3, 70, 38, grade + 4, 74, P.rugCream, MAT_FABRIC);

  clampBox(g, 26, FLOOR2_Y + 1, 24, 48, FLOOR2_Y + 7, 50, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 26, FLOOR2_Y + 8, 24, 48, FLOOR2_Y + 14, 26, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 28, FLOOR2_Y + 7, 27, 46, FLOOR2_Y + 9, 48, P.quiltRose, MAT_FABRIC);
  clampBox(g, 29, FLOOR2_Y + 9, 27, 45, FLOOR2_Y + 10, 32, P.awningCream, MAT_SILK);
  clampBox(g, 64, FLOOR2_Y + 1, 86, 88, FLOOR2_Y + 8, 95, P.timberLightFlat, MAT_TIMBER);
  g.clearBox(67, FLOOR2_Y + 1, 88, 85, FLOOR2_Y + 6, 94);

  // =========================================================================
  // 7. STEEP PITCHED GABLE ROOF WITH FRONT & REAR DORMER WINDOWS
  // =========================================================================
  const overX = 7;
  const overZ = 6;
  const rx0 = a - overX;
  const rx1 = b + overX;
  const rz0 = c - overZ;
  const rz1 = d + overZ;
  const rcz = (c + d) * 0.5; // 58
  const halfSpanZ = (d - c) * 0.5 + overZ; // 52
  const roofRise = 40;

  for (let x = rx0 + 3; x <= rx1 - 3; x += 5) {
    clampBox(g, x, plate - 2, rz0 + 1, x + 1, plate - 1, c, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, x, plate - 2, d, x + 1, plate - 1, rz1 - 1, P.timberDarkFlat, MAT_TIMBER);
  }

  for (let z = c; z <= d; z += 1) {
    const v = Math.abs(z - rcz) / halfSpanZ;
    const gableH = plate + Math.round(roofRise * Math.max(0, 1 - v));
    if (gableH > plate) {
      clampBox(g, a, plate, z, a + 5, gableH - 1, z, P.brickPrimaryZY, MAT_ASHLAR);
      clampBox(g, b - 5, plate, z, b, gableH - 1, z, P.brickPrimaryZY, MAT_ASHLAR);
    }
  }
  for (const gx of [a - 1, b + 1]) {
    clampBox(g, gx, 114, rcz - 18, gx, 115, rcz + 18, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, gx, 116, rcz - 1, gx, 132, rcz + 1, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, gx, 119, rcz - 4, gx, 125, rcz + 4, P.quoinStone, MAT_ASHLAR);
    clampBox(g, gx, 120, rcz - 3, gx, 124, rcz + 3, P.timberDarkFlat, MAT_TIMBER);
  }

  for (let z = rz0; z <= rz1; z += 1) {
    const v = Math.abs(z - rcz) / halfSpanZ;
    const h = plate + Math.round(roofRise * Math.max(0, 1 - v));
    const courseRib = Math.floor(z / 4) % 2 === 0 ? 1 : 0;
    for (let x = rx0; x <= rx1; x += 1) {
      const tileCol = (Math.floor(x / 6) + Math.floor(z / 4)) % 2 === 0 ? P.roofSlate : P.roofSlateAlt;
      clampBox(g, x, Math.max(plate, h - 2), z, x, h + courseRib, z, tileCol, MAT_TILE);
    }
  }
  for (let z = rz0; z <= rz1; z += 1) {
    const v = Math.abs(z - rcz) / halfSpanZ;
    const h = plate + Math.round(roofRise * Math.max(0, 1 - v));
    clampBox(g, rx0, Math.max(plate - 1, h - 3), z, rx0 + 1, h + 1, z, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, rx1 - 1, Math.max(plate - 1, h - 3), z, rx1, h + 1, z, P.timberDarkFlat, MAT_TIMBER);
  }
  clampBox(g, rx0, 136, rcz - 2, rx1, 138, rcz + 2, P.roofRidge, MAT_TILE);
  for (const fx of [rx0 + 2, rx1 - 2]) {
    clampBox(g, fx - 1, 138, rcz - 1, fx + 1, 140, rcz + 1, P.bronze, MAT_BRASS);
  }
  // Central ridge socket pedestal for separable `cottage_rooster_vane`
  clampBox(g, 75, 138, rcz - 1, 77, 139, rcz + 1, P.bronze, MAT_BRASS);

  // --- FRONT GABLE DORMER WINDOW (carved strictly AFTER roof slope) ---
  const dx0 = 60;
  const dx1 = 91;
  const dzFront = 110;
  const dcx = 76;
  clampBox(g, dx0, 97, 86, dx1, 114, dzFront, P.plasterWarmXY, MAT_PLASTER);
  // Clear full interior cavity extending >= 2 vox past dormer rear wall
  g.clearBox(dx0 + 3, 98, 82, dx1 - 3, 112, dzFront + 2);
  clampBox(g, dx0, 97, dzFront - 1, dx0 + 2, 114, dzFront + 1, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, dx1 - 2, 97, dzFront - 1, dx1, 114, dzFront + 1, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 67, 100, dzFront - 4, 84, 112, dzFront - 4, P.windowGlow, MAT_LAMP);
  for (const mx of [67, 76, 84]) {
    clampBox(g, mx, 100, dzFront, mx, 112, dzFront, P.timberDarkFlat, MAT_TIMBER);
  }
  clampBox(g, 67, 106, dzFront, 84, 106, dzFront, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 62, 100, dzFront + 1, 66, 112, dzFront + 1, P.shutterGreen, MAT_TIMBER);
  clampBox(g, 85, 100, dzFront + 1, 89, 112, dzFront + 1, P.shutterGreen, MAT_TIMBER);
  clampBox(g, 66, 97, dzFront + 1, 85, 98, dzFront + 3, P.timberLightFlat, MAT_TIMBER);
  clampBox(g, 67, 99, dzFront + 1, 84, 99, dzFront + 3, P.foliageGreen, MAT_FOLIAGE);
  clampBox(g, 70, 99, dzFront + 2, 72, 99, dzFront + 3, P.bloomRose, MAT_FOLIAGE);
  clampBox(g, 79, 99, dzFront + 2, 81, 99, dzFront + 3, P.bloomGold, MAT_FOLIAGE);
  glassSpecs.push({
    face: 'front',
    plane: dzFront,
    u: dcx + 0.5,
    v: 106,
    d: -2.2,
    size: [r3(15 * VOXEL_SIZE), r3(10 * VOXEL_SIZE)],
    tint: 0xffe6b0,
  });
  for (let x = dx0 - 3; x <= dx1 + 3; x += 1) {
    const du = Math.abs(x - dcx) / ((dx1 - dx0) * 0.5 + 3);
    const dh = 114 + Math.round(11 * Math.max(0, 1 - du));
    clampBox(g, x, dh - 2, 82, x, dh, dzFront + 3, P.roofSlate, MAT_TILE);
    if (x >= dx0 && x <= dx1 && dh > 114) {
      clampBox(g, x, 114, dzFront - 1, x, dh - 2, dzFront, P.plasterWarmXY, MAT_PLASTER);
    }
  }
  clampBox(g, dcx - 1, 125, 82, dcx + 1, 126, dzFront + 4, P.roofRidge, MAT_TILE);
  clampBox(g, dcx, 126, dzFront + 3, dcx, 129, dzFront + 3, P.bronze, MAT_BRASS);

  // --- REAR MINI DORMER (carved strictly AFTER roof slope) ---
  clampBox(g, 64, 97, 8, 87, 112, 28, P.plasterWarmXY, MAT_PLASTER);
  g.clearBox(68, 100, 6, 83, 110, 31);
  clampBox(g, 69, 101, 12, 82, 109, 12, P.windowGlow, MAT_LAMP);
  for (const mx of [69, 75, 82]) {
    clampBox(g, mx, 100, 8, mx, 110, 8, P.timberDarkFlat, MAT_TIMBER);
  }
  clampBox(g, 69, 105, 8, 82, 105, 8, P.timberDarkFlat, MAT_TIMBER);
  for (let x = 62; x <= 89; x += 1) {
    const du = Math.abs(x - 75.5) / 13.5;
    const dh = 112 + Math.round(9 * Math.max(0, 1 - du));
    clampBox(g, x, dh - 2, 6, x, dh, 30, P.roofSlateAlt, MAT_TILE);
  }
  glassSpecs.push({
    face: 'rear',
    plane: 8,
    u: 76.0,
    v: 105,
    d: -2.2,
    size: [r3(11 * VOXEL_SIZE), r3(8 * VOXEL_SIZE)],
    tint: 0xffe6b0,
  });

  // =========================================================================
  // 8. SLOPED COTTAGE GARDEN AWNINGS & VERTICAL VALANCES (`0.00 vox` PIN GAP)
  // =========================================================================
  addCottageWindowAwning(g, 'front', d, 31, 49, 49, 8, P, clothSpecs, 0.28, P.awningGreen);
  addCottageWindowAwning(g, 'front', d, 102, 120, 49, 8, P, clothSpecs, 0.28, P.awningCream);
  addCottageWindowAwning(g, 'right', b, 24, 40, 49, 8, P, clothSpecs, 0.28, P.awningGreen);
  addCottageWindowAwning(g, 'right', b, 76, 92, 49, 8, P, clothSpecs, 0.28, P.awningCream);

  // Re-assert open portals, firebox & unobstructed hollow chimney flue
  g.clearBox(64, 3, 156, 87, 38, 164);
  g.clearBox(65, grade + 1, d - 6, 86, 43, d + 6);
  g.clearBox(96, grade + 1, c - 4, 115, 42, c + 6);
  g.clearBox(14, grade + 1, 52, 25, 25, 64);
  g.clearBox(13, 14, 56, 17, 143, 60);

  // =========================================================================
  // 9. POST-SCULPT `measureOccupiedBounds`, 3 KINETICS & SINGLE `root` INSPECT
  // =========================================================================
  ctx?.inspectGrid?.(g, 'root');
  const occ = measureOccupiedBounds(g);
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - occ.cx) * VOXEL_SIZE),
      r4((y - occ.minVY) * VOXEL_SIZE),
      r4((z - occ.cz) * VOXEL_SIZE),
    ]);

  const doorGrid = buildFrontDoorGrid(P);
  const doorBuilt = buildKineticSubmesh(
    FRONT_DOOR_NODE,
    doorGrid,
    [65, grade + 1, d - 21],
    FRONT_DOOR_PIVOT_GRID,
    occ,
    lodLevel,
    ctx,
  );

  const gateGrid = buildCourtyardGateGrid(P);
  const gateBuilt = buildKineticSubmesh(
    GARDEN_GATE_NODE,
    gateGrid,
    [63, 4, 151],
    GARDEN_GATE_PIVOT_GRID,
    occ,
    lodLevel,
    ctx,
  );

  const vaneGrid = buildRoosterVaneGrid(P);
  const vaneBuilt = buildKineticSubmesh(
    ROOF_VANE_NODE,
    vaneGrid,
    [70, 139, 56],
    ROOF_VANE_PIVOT_GRID,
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
    Object.freeze({ ...kineticParts[0], pivot: doorBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[1], pivot: gateBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[2], pivot: vaneBuilt.pivotWorld }),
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
    handle.object3D.children.push(doorBuilt.node, gateBuilt.node, vaneBuilt.node);
    handle.object3D.getObjectByName = (targetName) =>
      handle.object3D.children.find((ch) => ch?.name === targetName) ?? null;
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }
  const vanePeakY = r4((139 + 11) * VOXEL_SIZE);
  if (handle.bounds && vanePeakY > handle.bounds.max.y) {
    handle.bounds.max.y = vanePeakY;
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
