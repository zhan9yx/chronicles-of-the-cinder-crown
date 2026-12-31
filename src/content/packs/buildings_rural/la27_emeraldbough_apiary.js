/**
 * @file src/content/packs/buildings_rural/la27_emeraldbough_apiary.js
 * Unified Single Gold Version (Batch L2-Arch #27) — Emeraldbough Sylvan Apiary Curved-Eave Turret Lodge:
 * `c1_rural_emeraldbough_apiary_curved_lodge` (翠环林间养蜂曲檐角塔木庐 / Emeraldbough Sylvan Apiary Curved-Eave Turret Lodge).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `thatch`, `forged_metal`, `brass`,
 *   `foliage`, `emissive_lamp`).
 * - Orthogonal face-tangent mossy-stone, cream plaster, honey-cedar timber, and curved emerald
 *   leaf-shingle surface craft (`plane: 'xy'|'zy'|'xz'`): grounded mossy sylvan plinth (`minY = 0`),
 *   octagonal south-east observation turret with cantilevered gallery rail and ground-connected
 *   upturned leaf-shingle spire + gilded honeycomb finial, curved sweeping cedar-and-leaf-shingle
 *   main roof with exposed rafter tails, arched sylvan leaded windows (`0` occluded glass) with
 *   flanking emerald shutters & wildflower boxes (`<= vBase - 1`), climbing vine trellises, west
 *   terraced wooden beehive skep gallery (`thatch`), south honey-extraction porch with workbench
 *   & glowing amber beeswax jars, and walkable 2-story interior with honey press, wax-melting
 *   hearth with continuous unobstructed hollow chimney flue, and west cedar staircase.
 * - Two separable compact `VoxelCraftGrid` kinetic submeshes bound in `object3D`, `kineticParts`,
 *   and `atomicSpec`:
 *     1. `apiary_lodge_ridge_vent` (`mode: 'actuator', travel: 'rotate', axis: [1, 0, 0]`) seated
 *        atop the central main roof ridge cupola.
 *     2. `apiary_lodge_swing_sign` (`mode: 'oscillate', axis: [0, 0, 1]`) hanging from a static
 *        wrought-iron scroll bracket on the south-west porch post.
 * - Zero floating/shifted cloth (`0.00 vox` pin gap): 2 vertical porch eave valances (`kind: 'awning'`)
 *   + 3 emerald-and-gold woven guild banners mounted on iron crossbars with brass collars.
 * - Reconciled 4-socket / 5-port contract (`r18`), `fluidContainers: []` (0 static water),
 *   `roomKit`, and frozen 10-field pure-data `frontageSpec` exposed on all 5 required sites.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c1_rural_emeraldbough_apiary_curved_lodge';
export const entryId = id;

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 208; // 13.0m
const DIM_Y = 172; // 10.75m
const DIM_Z = 168; // 10.5m

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_THATCH = 'thatch';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_FOLIAGE = 'foliage';
const MAT_LAMP = 'emissive_lamp';

const VENT_NODE = 'apiary_lodge_ridge_vent';
const SIGN_NODE = 'apiary_lodge_swing_sign';

export const facadePlan = Object.freeze({
  a: 24,
  b: 184,
  c: 22,
  d: 126,
  mid: 104,
  grade: 10,
  plate: 94,
  stories: 2,
  floors: 2,
});

const FLOOR1_Y = facadePlan.grade; // 10 -> 0.625m
const FLOOR2_Y = 56; // 3.5m
const PLATE_Y = facadePlan.plate; // 94 -> 5.875m
const DOOR_CX = 82;
const RCX = 104;
const RCZ = 74;
const SIGN_X = 42;
const SIGN_Z = 152;

const NOMINAL_CX = 104.5;
const NOMINAL_CZ = 83.5;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));
const toNomX = (gx) => r4((gx - NOMINAL_CX) * VOXEL_SIZE);
const toNomY = (gy) => r4(gy * VOXEL_SIZE);
const toNomZ = (gz) => r4((gz - NOMINAL_CZ) * VOXEL_SIZE);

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
  doorClearanceMeters: Object.freeze({
    width: r3(28 * VOXEL_SIZE),
    height: r3(38 * VOXEL_SIZE),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_honey_extraction_hall',
      name: '一楼摇蜜炼蜡工坊大厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 30, x1: 178, y0: 11, y1: 53, z0: 28, z1: 120 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'upper_apiary_drying_loft',
      name: '二楼巢框晾蜜木阁楼',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 30, x1: 178, y0: 57, y1: 92, z0: 28, z1: 120 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'corner_turret_observation_room',
      name: '东南八角观林角塔室',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 148, x1: 184, y0: 57, y1: 116, z0: 92, z1: 128 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'south_apiary_porch_gallery',
      name: '南侧采蜜长凳廊台',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 42, x1: 124, y0: 11, y1: 52, z0: 127, z1: 148 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'lodge_north_cedar_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 34, x1: 50, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 38, z1: 84 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_lodge_arched_entry',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(28 * VOXEL_SIZE),
      clearHeightMeters: r3(38 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 68, x1: 95, y0: 11, y1: 48, z0: 120, z1: 130 }),
    }),
    Object.freeze({
      id: 'rear_garden_apiary_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(22 * VOXEL_SIZE),
      clearHeightMeters: r3(36 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 134, x1: 155, y0: 11, y1: 46, z0: 18, z1: 28 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'north_wax_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 84, x1: 102, y0: 11, y1: 32, z0: 22, z1: 36 }),
      boundsVoxels: Object.freeze({ x0: 90, x1: 96, y0: 16, y1: 144, z0: 21, z1: 27 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
  fluidContainers,
});

const VENT_PIVOT = Object.freeze([toNomX(RCX), toNomY(134), toNomZ(RCZ)]);
const SIGN_PIVOT = Object.freeze([toNomX(SIGN_X), toNomY(44), toNomZ(SIGN_Z)]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: VENT_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: VENT_PIVOT,
    amplitude: 0.32,
    speed: 0.35,
    bounds: Object.freeze({
      min: Object.freeze([r4(VENT_PIVOT[0] - 0.75), r4(VENT_PIVOT[1]), r4(VENT_PIVOT[2] - 0.4375)]),
      max: Object.freeze([r4(VENT_PIVOT[0] + 0.75), r4(VENT_PIVOT[1] + 0.75), r4(VENT_PIVOT[2] + 0.4375)]),
    }),
  }),
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: SIGN_PIVOT,
    amplitude: 0.14,
    speed: 0.65,
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_main_entrance',
    role: 'lodge_main_entrance',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: toNomX(DOOR_CX), y: toNomY(FLOOR1_Y + 1), z: toNomZ(facadePlan.d + 16) }),
      facingRad: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: toNomX(DOOR_CX), y: toNomY(FLOOR1_Y + 1), z: toNomZ(facadePlan.d) }),
      facingRad: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: toNomX(DOOR_CX), y: toNomY(FLOOR1_Y + 1), z: toNomZ(facadePlan.d - 12) }),
      facingRad: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'sock_ridge_vent',
    role: 'apiary_ridge_vent_control',
    part: VENT_NODE,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: toNomX(RCX), y: toNomY(FLOOR2_Y + 1), z: toNomZ(RCZ + 12) }),
      facingRad: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: toNomX(RCX), y: toNomY(FLOOR2_Y + 1), z: toNomZ(RCZ + 4) }),
      facingRad: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: toNomX(RCX), y: toNomY(FLOOR2_Y + 1), z: toNomZ(RCZ + 16) }),
      facingRad: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'sock_swing_sign',
    role: 'apiary_porch_sign_bracket',
    part: SIGN_NODE,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: toNomX(SIGN_X), y: toNomY(FLOOR1_Y + 1), z: toNomZ(SIGN_Z + 8) }),
      facingRad: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: toNomX(SIGN_X), y: toNomY(36), z: toNomZ(SIGN_Z) }),
      facingRad: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: toNomX(SIGN_X), y: toNomY(FLOOR1_Y + 1), z: toNomZ(SIGN_Z + 12) }),
      facingRad: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'sock_apiary_lodge',
    role: 'apiary_workshop_hall',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: toNomX(106), y: toNomY(FLOOR1_Y + 1), z: toNomZ(88) }),
      facingRad: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: toNomX(106), y: toNomY(FLOOR1_Y + 1), z: toNomZ(74) }),
      facingRad: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: toNomX(106), y: toNomY(FLOOR1_Y + 1), z: toNomZ(94) }),
      facingRad: Math.PI,
    }),
  }),
]);

export const furnishingMeta = Object.freeze({
  entryId,
  id: entryId,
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
      id: 'control_ridge_vent',
      kind: 'control',
      node: VENT_NODE,
      socket: 'sock_ridge_vent',
      at: VENT_PIVOT,
    }),
    Object.freeze({
      id: 'control_swing_sign',
      kind: 'control',
      node: SIGN_NODE,
      socket: 'sock_swing_sign',
      at: Object.freeze([SIGN_PIVOT[0], toNomY(38), SIGN_PIVOT[2]]),
    }),
    Object.freeze({
      id: 'door_apiary_main',
      kind: 'door',
      socket: 'sock_main_entrance',
      at: Object.freeze([toNomX(DOOR_CX), toNomY(FLOOR1_Y + 1), toNomZ(facadePlan.d)]),
    }),
    Object.freeze({
      id: 'station_apiary_lodge',
      kind: 'station',
      domain: 'apiary',
      socket: 'sock_apiary_lodge',
      at: Object.freeze([toNomX(106), toNomY(FLOOR1_Y + 1), toNomZ(74)]),
    }),
    Object.freeze({
      id: 'text_apiary_crest_plaque',
      kind: 'text',
      socket: 'sock_main_entrance',
      at: Object.freeze([toNomX(DOOR_CX), toNomY(51), toNomZ(facadePlan.d + 4)]),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.8125,
  depthM: 9.1875,
  storeyHeightsM: Object.freeze([2.75, 2.375]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'honey_extraction_porch_and_octagonal_corner_turret_facade',
      planeCoordM: 4.5938,
      normal: Object.freeze([0, 0, 1]),
      spanM: 11.8125,
      flushFace: false,
      cornerType: 'octagonal_turret_and_mossy_stone_quoins',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'garden_apiary_door_and_climbing_vine_trellises',
      planeCoordM: -4.5938,
      normal: Object.freeze([0, 0, -1]),
      spanM: 11.8125,
      flushFace: false,
      cornerType: 'mossy_stone_quoins_and_curved_cedar_eaves',
    }),
    Object.freeze({
      side: 'left',
      kind: 'terraced_beehive_skep_gallery_west_elevation',
      planeCoordM: -5.9063,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.1875,
      flushFace: false,
      cornerType: 'tiered_cedar_skep_canopy_and_vine_pier',
    }),
    Object.freeze({
      side: 'right',
      kind: 'octagonal_turret_and_shuttered_east_elevation',
      planeCoordM: 5.9063,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.1875,
      flushFace: false,
      cornerType: 'octagonal_turret_and_curved_eaves',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_entrance',
      portId: 'door_apiary_main',
      role: 'south_sylvan_arched_porch_entry',
      at: Object.freeze([toNomX(DOOR_CX), toNomY(FLOOR1_Y + 1), toNomZ(facadePlan.d)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.75,
      clearHeightM: 2.375,
      thresholdY: 0.625,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_emeraldbough_apiary_lodge',
      minX: -5.9063,
      maxX: 5.9063,
      minZ: -4.5938,
      maxZ: 4.5938,
      baseY: 0,
      topY: 0.625,
      profile: 'grounded_mossy_sylvan_stone_terrace_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'apiary_mossy_stone_lower_walls',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_whitebirch_mossy_ashlar',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([0, 3.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'apiary_upper_sylvan_cream_plaster',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_whitebirch_timber_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([3.5, 5.875]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_apiary_swing_sign',
      kind: 'hanging_apiary_sign',
      at: SIGN_PIVOT,
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 2.0,
    }),
    Object.freeze({
      id: 'fix_apiary_ridge_vent',
      kind: 'roof_ridge_vent_cupola',
      at: VENT_PIVOT,
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 8.375,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'emeraldbough_apiary_curved_lodge',
  name: '翠环林间养蜂曲檐角塔木庐',
  nameZh: '翠环林间养蜂曲檐角塔木庐',
  nameEn: 'Emeraldbough Sylvan Apiary Curved-Eave Turret Lodge',
  lore: '林间苔石基座托起曲檐雪松木庐，东南八角观林塔顶覆翠叶翘檐尖瓦，屋脊设可动雪松铜百叶天窗，阶梯草编蜂箱长廊、采蜜廊凳与金黄蜜蜡罐映衬繁花藤架与蜜蜂徽锻铁招牌。',
  category: 'building',
  archetype: 'ArchitecturalMassingAndDecayBase',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'concord_emerald_bough',
  stories: 2,
  floors: 2,
  footprintW: 11.8125,
  footprintD: 9.1875,
  wallHeightM: 10.6875,
  roofStyle: 'curved_eave_cedar_and_octagonal_leaf_spire',
  massingTopology: 'sylvan_curved_lodge_with_corner_turret',
  signatureFeature: 'octagonal_turret_spire_and_terraced_beehive_skep_galleries',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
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

export const colliders = Object.freeze([
  Object.freeze({
    id: 'c1_rural_emeraldbough_apiary_curved_lodge_col_plinth',
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 0,
    revision: 1,
    tag: 'foundation_plinth',
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.875, y: 0.0, z: -4.5 }),
      max: Object.freeze({ x: 5.875, y: 0.25, z: 4.0 }),
    }),
  }),
  Object.freeze({
    id: 'c1_rural_emeraldbough_apiary_curved_lodge_col_plinth_front_l',
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 0,
    revision: 1,
    tag: 'foundation_plinth',
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.875, y: 0.0, z: 4.0 }),
      max: Object.freeze({ x: -0.875, y: 0.25, z: 4.5 }),
    }),
  }),
  Object.freeze({
    id: 'c1_rural_emeraldbough_apiary_curved_lodge_col_plinth_front_r',
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 0,
    revision: 1,
    tag: 'foundation_plinth',
    bounds: Object.freeze({
      min: Object.freeze({ x: 0.875, y: 0.0, z: 4.0 }),
      max: Object.freeze({ x: 5.875, y: 0.25, z: 4.5 }),
    }),
  }),
  Object.freeze({
    id: 'c1_rural_emeraldbough_apiary_curved_lodge_col_roof',
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: entryId,
    floorId: 1,
    revision: 1,
    tag: 'curved_leaf_shingle_roof',
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.875, y: 6.0, z: -4.5 }),
      max: Object.freeze({ x: 5.875, y: 10.6875, z: 4.5 }),
    }),
  }),
]);

export const buildingMeta = Object.freeze({
  stories: 2,
  floors: Object.freeze([
    Object.freeze({
      id: 81,
      domainId: 0,
      floorId: 0,
      ownerId: 1,
      bottomY: 0,
      topY: 0.6875,
      y: 0.6875,
      minX: -4.625,
      maxX: 4.625,
      minZ: -3.5,
      maxZ: 2.375,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
    Object.freeze({
      id: 82,
      domainId: 0,
      floorId: 1,
      ownerId: 1,
      bottomY: 3.375,
      topY: 3.5625,
      y: 3.5625,
      minX: -4.625,
      maxX: 4.625,
      minZ: -3.5,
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
      id: 'south_apiary_approach',
      kind: 'street',
      at: Object.freeze([-1.375, 0.4375, 4.3125]),
    }),
  ]),
  targets: Object.freeze([
    Object.freeze({
      id: 'south_apiary_porch_deck',
      kind: 'decorative',
      at: Object.freeze([-0.875, 0.6875, 3.625]),
    }),
    Object.freeze({
      id: 'se_turret_upper_deck',
      kind: 'decorative',
      at: Object.freeze([3.875, 5.9375, 1.625]),
    }),
  ]),
  attachments: Object.freeze([
    Object.freeze({
      id: 'plinth_superstructure_seat',
      patches: Object.freeze([
        Object.freeze({
          id: 'west_wall_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-4.875, 0.75, -2.5]),
            Object.freeze([-4.875, 0.75, 0.0]),
            Object.freeze([-4.875, 0.75, 2.0]),
          ]),
        }),
        Object.freeze({
          id: 'east_wall_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([4.75, 0.75, -2.5]),
            Object.freeze([4.75, 0.75, 0.0]),
          ]),
        }),
        Object.freeze({
          id: 'rear_wall_seat',
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-3.0, 0.75, -3.625]),
            Object.freeze([0.5, 0.75, -3.625]),
          ]),
        }),
      ]),
    }),
  ]),
});

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [11.8125, 10.6875, 9.1875], options: ['primary_plan'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0.6875, 0], yaw: 0, sizeM: [2, 2, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_f0_to_f1', kind: 'stair', at: [-2.25, 0.6875, -0.75], yaw: 0, sizeM: [5.5, 3.0, 5.0], options: ['apiary_loft_stair'] },
  ],
  variants: [
    {
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [
        { roomId: 'ground_honey_extraction_hall', floorId: 0, kind: 'hall', x: 0, z: -0.5, hx: 4.625, hz: 3.0, floorY: 0.6875, ceiling: 2.75 },
        { roomId: 'upper_apiary_drying_loft', floorId: 1, kind: 'storage', x: 0, z: -0.5, hx: 4.625, hz: 3.0, floorY: 3.5625, ceiling: 2.375 },
      ],
      connectors: [{ id: 'stair_f0_to_f1', kind: 'stair', from: 'ground_honey_extraction_hall', to: 'upper_apiary_drying_loft' }],
      targets: [
        { id: 'primary_focus', kind: 'room', at: [-1.375, 0.6875, 1.25] },
        { id: 'loft_focus', kind: 'room', at: [1.5, 3.5625, -0.5] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'ground_honey_extraction_hall' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
    { id: 'apiary_loft_stair', kind: 'stair', widthM: 1.0, points: [[-1.875, 0, 1.5625], [-1.875, 1.375, -1.6875], [1.75, 2.875, -1.6875]] },
  ],
};

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  const cells = g.cells;
  const sy = g._strideY;
  const sz = g._strideZ;
  for (let y = 0; y < g.dimY; y += 1) {
    const by = y * sy;
    for (let z = 0; z < g.dimZ; z += 1) {
      const bz = by + z * sz;
      for (let x = 0; x < g.dimX; x += 1) {
        if (!cells[bz + x]) continue;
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

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = MAT_STONE) {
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
  g.box(ax, ay, az, bx, by, bz, color, typeof mat === 'string' ? mat : MAT_STONE);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const base = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key = defaultMat) => {
    if (color === 0) {
      const side = face === 'left' || face === 'right';
      const sign = face === 'left' || face === 'rear' ? -1 : 1;
      const pA = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
      const pB = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
      g.clearBox(
        Math.min(pA[0], pB[0]), Math.min(pA[1], pB[1]), Math.min(pA[2], pB[2]),
        Math.max(pA[0], pB[0]), Math.max(pA[1], pB[1]), Math.max(pA[2], pB[2]),
      );
      return;
    }
    base(u0, v0, d0, u1, v1, d1, color, typeof key === 'string' ? key : defaultMat);
  };
}

function orthoPaint(kind, base, plane, opts = {}) {
  return paint(kind, base, { plane, ...opts });
}

function octDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.7071);
}

function addSylvanLantern(g, cx, topY, cz, bronze, iron, glow) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, iron, MAT_FORGED);
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, bronze, MAT_BRASS);
  clampBox(g, cx - 2, topY - 8, cz - 2, cx + 2, topY - 5, cz + 2, glow, MAT_LAMP);
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 8, cz + dz, cx + dx, topY - 5, cz + dz, iron, MAT_FORGED);
    }
  }
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 9, cz + 2, bronze, MAT_BRASS);
}

// Arched sylvan leaded window with carved leaf-shutter panels and wildflower sill box (<= vBase - 1)
function addSylvanWindowBay(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  const pIn = plane + sign * -7;
  const pOut = plane + sign * 2;
  if (side) {
    g.clearBox(Math.min(pIn, pOut), vBase, u0, Math.max(pIn, pOut), v1, u1);
  } else {
    g.clearBox(u0, vBase, Math.min(pIn, pOut), u1, v1, Math.max(pIn, pOut));
  }

  // Warm leaded amber glow recessed at d = -5
  stamp(u0 + 1, vBase + 1, -5, u1 - 1, v1 - 1, -5, P.windowGlow, MAT_LAMP);

  // Flush exterior leaded lattice mullions at d = -1..0
  for (let u = u0; u <= u1; u += 4) {
    stamp(u, vBase, -1, u, v1, 0, P.cedarDarkFlat, MAT_TIMBER);
  }
  for (let v = vBase; v <= v1; v += 6) {
    stamp(u0, v, -1, u1, v, 0, P.cedarDarkFlat, MAT_TIMBER);
  }

  // Carved timber jambs & wildflower window box strictly <= vBase - 1
  stamp(u0 - 2, vBase, -1, u0, v1, 2, P.cedarMidFlat, MAT_TIMBER);
  stamp(u1, vBase, -1, u1 + 2, v1, 2, P.cedarMidFlat, MAT_TIMBER);
  stamp(u0 - 4, vBase - 5, 0, u1 + 4, vBase - 3, 4, P.cedarDarkFlat, MAT_TIMBER);
  stamp(u0 - 3, vBase - 2, 1, u1 + 3, vBase - 2, 4, P.foliageEmerald, MAT_FOLIAGE);
  stamp(u0 - 2, vBase - 1, 2, u0, vBase - 1, 4, P.bloomGold, MAT_FOLIAGE);
  stamp(u1, vBase - 1, 2, u1 + 2, vBase - 1, 4, P.bloomLavender, MAT_FOLIAGE);

  archRing(stamp, {
    center: uCenter,
    spring: v1 - 2,
    radius: Math.max(4, halfW - 1),
    thickness: 3,
    depth: 4,
    stone: P.cedarMidFlat,
    joint: P.cedarDarkFlat,
    key: P.bronze,
  });

  const shutterW = 5;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 1, P.emeraldDark, MAT_TIMBER);
    stamp(su0, vBase, 2, su0, v1, 2, P.emeraldShutter, MAT_TIMBER);
    stamp(su1, vBase, 2, su1, v1, 2, P.emeraldShutter, MAT_TIMBER);
    for (let lv = vBase + 3; lv <= v1 - 3; lv += 3) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.emeraldShutter, MAT_TIMBER);
    }
    stamp(dir < 0 ? su1 - 1 : su0, vBase + 3, 3, dir < 0 ? su1 : su0 + 1, vBase + 4, 3, P.bronze, MAT_BRASS);
    stamp(dir < 0 ? su1 - 1 : su0, v1 - 4, 3, dir < 0 ? su1 : su0 + 1, v1 - 3, 3, P.bronze, MAT_BRASS);
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: vBase + height * 0.5,
    d: -3.0,
    size: [r3((halfW * 2 - 2) * VOXEL_SIZE), r3((height - 2) * VOXEL_SIZE)],
    tint: 0xffe4a8,
  });
}

function addBeehiveSkep(g, cx, yBase, cz, P) {
  clampBox(g, cx - 3, yBase, cz - 3, cx + 3, yBase + 2, cz + 3, P.skepGold, MAT_THATCH);
  clampBox(g, cx - 3, yBase + 3, cz - 3, cx + 3, yBase + 3, cz + 3, P.skepBand, MAT_THATCH);
  clampBox(g, cx - 2, yBase + 4, cz - 2, cx + 2, yBase + 6, cz + 2, P.skepGold, MAT_THATCH);
  clampBox(g, cx - 1, yBase + 7, cz - 1, cx + 1, yBase + 7, cz + 1, P.skepBand, MAT_THATCH);
  clampBox(g, cx, yBase + 1, cz + 3, cx, yBase + 1, cz + 3, P.cedarDarkFlat, MAT_TIMBER);
}

function addVineTrellis(stamp, uCenter, v0, v1, P) {
  stamp(uCenter - 3, v0, 1, uCenter - 3, v1, 2, P.cedarDarkFlat, MAT_TIMBER);
  stamp(uCenter + 3, v0, 1, uCenter + 3, v1, 2, P.cedarDarkFlat, MAT_TIMBER);
  for (let v = v0 + 4; v <= v1 - 4; v += 6) {
    stamp(uCenter - 3, v, 2, uCenter + 3, v, 2, P.cedarMidFlat, MAT_TIMBER);
    const shift = (Math.floor(v / 6) % 2 === 0) ? -1 : 1;
    stamp(uCenter + shift - 2, v - 1, 2, uCenter + shift + 2, v + 2, 3, P.foliageEmerald, MAT_FOLIAGE);
    if (v % 12 === 0) {
      stamp(uCenter + shift, v, 3, uCenter + shift + 1, v + 1, 4, P.bloomGold, MAT_FOLIAGE);
    }
  }
}

// Separable kinetic child #1: hinged cedar & brass ridge ventilation cupola louvers (`apiary_lodge_ridge_vent`)
function buildKineticVentChild(worldPos, lodLevel, P) {
  const gVent = new VoxelCraftGrid(24, 12, 14, { voxelSizeMeters: VOXEL_SIZE });
  clampBox(gVent, 2, 0, 2, 21, 1, 11, P.cedarDarkFlat, MAT_TIMBER);
  for (const px of [2, 11, 20]) {
    clampBox(gVent, px, 2, 2, px + 1, 7, 3, P.cedarDarkFlat, MAT_TIMBER);
    clampBox(gVent, px, 2, 10, px + 1, 7, 11, P.cedarDarkFlat, MAT_TIMBER);
  }
  // Louver slats on north & south faces
  for (const ly of [3, 5]) {
    clampBox(gVent, 4, ly, 2, 19, ly + 1, 3, P.cedarLightFlat, MAT_TIMBER);
    clampBox(gVent, 4, ly, 10, 19, ly + 1, 11, P.cedarLightFlat, MAT_TIMBER);
  }
  clampBox(gVent, 4, 4, 1, 19, 4, 1, P.bronze, MAT_BRASS);
  clampBox(gVent, 4, 4, 12, 19, 4, 12, P.bronze, MAT_BRASS);
  // Upturned emerald leaf-shingle cupola cap & brass finial
  clampBox(gVent, 0, 8, 0, 23, 9, 13, P.leafShingleA, MAT_TILE);
  clampBox(gVent, 2, 10, 2, 21, 10, 11, P.leafShingleB, MAT_TILE);
  clampBox(gVent, 11, 11, 6, 12, 11, 7, P.bronze, MAT_BRASS);

  const subRes = buildCraftAssetHandle(`${entryId}_${VENT_NODE}`, gVent, { lodLevel, groundOffsetY: 0 });
  const rawBuffers = subRes?.object3D?.buffers ?? [];
  const buffers = rawBuffers.map((b) => ({ ...b, name: b.materialKey }));
  return {
    name: VENT_NODE,
    type: 'Group',
    isGroup: true,
    isBone: true,
    position: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    pivot: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    buffers,
    children: [],
  };
}

// Separable kinetic child #2: gilded bee-and-honeycomb swinging porch signboard (`apiary_lodge_swing_sign`)
function buildKineticSignChild(worldPos, lodLevel, P) {
  const gSign = new VoxelCraftGrid(6, 16, 12, { voxelSizeMeters: VOXEL_SIZE });
  clampBox(gSign, 2, 11, 3, 3, 15, 4, P.iron, MAT_FORGED);
  clampBox(gSign, 2, 11, 7, 3, 15, 8, P.iron, MAT_FORGED);
  clampBox(gSign, 2, 2, 1, 3, 11, 10, P.cedarDarkFlat, MAT_TIMBER);
  clampBox(gSign, 1, 4, 2, 4, 9, 9, P.skepGold, MAT_BRASS);
  clampBox(gSign, 1, 5, 4, 4, 8, 7, P.cedarDarkFlat, MAT_TIMBER);
  clampBox(gSign, 1, 6, 5, 4, 7, 6, P.bronze, MAT_BRASS);

  const subRes = buildCraftAssetHandle(`${entryId}_${SIGN_NODE}`, gSign, { lodLevel, groundOffsetY: 0 });
  const rawBuffers = subRes?.object3D?.buffers ?? [];
  const offY = 15 * VOXEL_SIZE;
  const buffers = rawBuffers.map((b) => {
    const pos = new Float32Array(b.positions.length);
    for (let i = 0; i < b.positions.length; i += 3) {
      pos[i] = b.positions[i];
      pos[i + 1] = b.positions[i + 1] - offY;
      pos[i + 2] = b.positions[i + 2];
    }
    return { ...b, name: b.materialKey, positions: pos };
  });
  return {
    name: SIGN_NODE,
    type: 'Group',
    isGroup: true,
    isBone: true,
    position: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    pivot: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    buffers,
    children: [],
  };
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    plinthDark: orthoPaint('ashlar', 0x52574d, 'xz', { courseH: 14, blockW: 26, mortar: false, variance: 0.05 }),
    mossStoneXY: orthoPaint('ashlar', 0x6b775e, 'xy', { courseH: 12, blockW: 24, mortar: false, variance: 0.055 }),
    mossStoneZY: orthoPaint('ashlar', 0x6b775e, 'zy', { courseH: 12, blockW: 24, mortar: false, variance: 0.055 }),
    stoneQuoin: 0x959889,
    stoneCap: 0xaeafa0,
    plasterXY: orthoPaint('plaster', 0xeae1c8, 'xy', { variance: 0.04 }),
    plasterZY: orthoPaint('plaster', 0xeae1c8, 'zy', { variance: 0.04 }),
    cedarDarkFlat: 0x4b3320,
    cedarMidFlat: 0x734d2e,
    cedarLightFlat: 0x9c6e42,
    floorPlank: orthoPaint('timber', 0x8d633d, 'xz', { plankW: 8, plankLen: 30, variance: 0.05 }),
    leafShingleA: 0x2c5c43,
    leafShingleB: 0x3b7352,
    leafShingleEdge: 0x214734,
    cedarShingleA: 0x634530,
    cedarShingleB: 0x78553b,
    emeraldShutter: 0x2c6649,
    emeraldDark: 0x1d4732,
    foliageEmerald: 0x397841,
    foliageMoss: 0x58944c,
    bloomGold: 0xf2c244,
    bloomLavender: 0xa47cc9,
    bloomRose: 0xe36b7d,
    skepGold: 0xdca840,
    skepBand: 0x9e7128,
    honeyAmber: 0xf5b32e,
    pennantEmerald: 0x246b4c,
    pennantGold: 0xdfa738,
    windowGlow: 0xffd880,
    lanternGlow: 0xffe49c,
    hearthGlow: 0xff702c,
    iron: 0x363c42,
    bronze: 0xc9963e,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED MOSSY SYLVAN PLINTH & WILDFLOWER GARDEN TERRACES (y = 0..10)
  // =========================================================================
  clampBox(g, 10, 0, 10, 198, 4, 156, P.plinthDark, MAT_STONE);
  clampBox(g, 18, 4, 16, 190, grade, 132, P.mossStoneXY, MAT_STONE);

  // =========================================================================
  // 2. TWO-STORY SYLVAN APIARY LODGE SHELL & WALKABLE INTERIOR
  // =========================================================================
  clampBox(g, a, grade, c, b, FLOOR2_Y - 1, d, P.mossStoneXY, MAT_STONE);
  clampBox(g, a, grade, c, a + 2, FLOOR2_Y - 1, d, P.mossStoneZY, MAT_STONE);
  clampBox(g, b - 2, grade, c, b, FLOOR2_Y - 1, d, P.mossStoneZY, MAT_STONE);

  clampBox(g, a, FLOOR2_Y, c, b, plate, d, P.plasterXY, MAT_PLASTER);
  clampBox(g, a, FLOOR2_Y, c, a + 2, plate, d, P.plasterZY, MAT_PLASTER);
  clampBox(g, b - 2, FLOOR2_Y, c, b, plate, d, P.plasterZY, MAT_PLASTER);

  g.clearBox(a + 6, grade + 1, c + 6, b - 6, FLOOR2_Y - 3, d - 6);
  g.clearBox(a + 6, FLOOR2_Y + 1, c + 6, b - 6, plate - 1, d - 6);

  clampBox(g, a + 6, grade, c + 6, b - 6, grade, d - 6, P.floorPlank, MAT_TIMBER);
  clampBox(g, a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y, d - 6, P.floorPlank, MAT_TIMBER);
  for (let bx = a + 20; bx <= b - 20; bx += 24) {
    clampBox(g, bx - 1, FLOOR2_Y - 4, c + 6, bx + 1, FLOOR2_Y - 2, d - 6, P.cedarDarkFlat, MAT_TIMBER);
    clampBox(g, bx - 1, plate - 3, c + 6, bx + 1, plate - 1, d - 6, P.cedarDarkFlat, MAT_TIMBER);
  }

  // Interior 1:2 L-shaped cedar staircase along west-north wall (full capsule headroom at LOD 0 & LOD 1)
  g.clearBox(30, FLOOR2_Y - 4, 38, 43, FLOOR2_Y + 1, 80);
  g.clearBox(43, FLOOR2_Y - 4, 38, 91, FLOOR2_Y + 1, 50);
  const f1Steps = 21;
  const midY = FLOOR1_Y + 22; // 32
  const f2Steps = FLOOR2_Y - midY; // 24
  for (let s = 0; s < f1Steps; s += 1) {
    const sy = FLOOR1_Y + 1 + s;
    const sz1 = 92 - s * 2;
    clampBox(g, 30, FLOOR1_Y + 1, sz1 - 1, 42, sy, sz1, P.floorPlank, MAT_TIMBER);
  }
  clampBox(g, 30, FLOOR1_Y + 1, 38, 42, midY, 50, P.floorPlank, MAT_TIMBER);
  for (let s = 0; s < f2Steps; s += 1) {
    const sy = midY + 1 + s;
    const sx0 = 43 + s * 2;
    clampBox(g, sx0, FLOOR1_Y + 1, 38, sx0 + 1, sy, 50, P.floorPlank, MAT_TIMBER);
  }

  // Interior Honey-Extraction Press Vat & Golden Wax Jar Racks on 1F
  clampBox(g, 98, grade + 1, 66, 114, grade + 12, 82, P.cedarMidFlat, MAT_TIMBER);
  clampBox(g, 100, grade + 12, 68, 112, grade + 13, 80, P.honeyAmber, MAT_LAMP);
  clampBox(g, 105, grade + 13, 73, 107, grade + 22, 75, P.iron, MAT_FORGED);
  for (const jz of [44, 58, 72]) {
    clampBox(g, 168, grade + 1, jz - 4, 176, grade + 16, jz + 4, P.cedarDarkFlat, MAT_TIMBER);
    clampBox(g, 169, grade + 10, jz - 2, 173, grade + 14, jz + 2, P.honeyAmber, MAT_LAMP);
  }

  // North Wax-Melting Hearth & Hollow Chimney Flue
  clampBox(g, 84, grade + 1, 18, 102, 34, 34, P.mossStoneXY, MAT_STONE);
  g.clearBox(88, grade + 2, 26, 98, 26, 36);
  clampBox(g, 90, grade + 2, 27, 96, grade + 4, 31, P.hearthGlow, MAT_LAMP);
  clampBox(g, 83, 28, 25, 103, 31, 35, P.stoneCap, MAT_ASHLAR);
  clampBox(g, 87, 34, 18, 99, 141, 30, P.mossStoneXY, MAT_STONE);
  clampBox(g, 86, 140, 17, 100, 142, 31, P.stoneCap, MAT_ASHLAR);
  g.clearBox(90, 16, 21, 96, 145, 27);

  // =========================================================================
  // 3. OCTAGONAL CORNER OBSERVATION TURRET & UPTURNED LEAF-SHINGLE SPIRE (SE)
  // =========================================================================
  const tcx = 166;
  const tcz = 110;
  for (let y = 0; y <= 118; y += 1) {
    const isStone = y <= 56;
    const baseR = y <= 6 ? 26 : (isStone ? 24 : 23);
    const isBand = y === 10 || y === 34 || y === 56 || y === 92 || y === 116;
    const outerR = isBand ? baseR + 1.5 : baseR;
    const innerR = baseR - 4.5;
    const col = isBand
      ? (isStone ? P.stoneCap : P.cedarDarkFlat)
      : (isStone ? P.mossStoneXY : P.plasterXY);
    const mat = isBand
      ? (isStone ? MAT_ASHLAR : MAT_TIMBER)
      : (isStone ? MAT_STONE : MAT_PLASTER);
    const rInt = Math.ceil(outerR);
    for (let dz = -rInt; dz <= rInt; dz += 1) {
      for (let dx = -rInt; dx <= rInt; dx += 1) {
        const od = octDist(dx, dz);
        if (od <= outerR && (y <= grade || od >= innerR)) {
          g.set(tcx + dx, y, tcz + dz, typeof col === 'function' ? col(tcx + dx, y, tcz + dz) : col, mat);
        }
      }
    }
  }
  g.clearBox(140, grade + 1, 96, 164, 48, 114);
  g.clearBox(140, FLOOR2_Y + 1, 96, 164, 90, 114);
  clampBox(g, 146, FLOOR2_Y - 2, 90, 186, FLOOR2_Y, 130, P.floorPlank, MAT_TIMBER);

  // Turret observation windows on South and East faces
  for (const wy of [66, 98]) {
    g.clearBox(tcx - 5, wy, tcz + 17, tcx + 5, wy + 13, tcz + 28);
    clampBox(g, tcx - 4, wy + 1, tcz + 20, tcx + 4, wy + 12, tcz + 21, P.windowGlow, MAT_LAMP);
    clampBox(g, tcx - 6, wy - 2, tcz + 21, tcx + 6, wy - 1, tcz + 26, P.cedarDarkFlat, MAT_TIMBER);
    g.clearBox(tcx + 17, wy, tcz - 5, tcx + 28, wy + 13, tcz + 5);
    clampBox(g, tcx + 20, wy + 1, tcz - 4, tcx + 21, wy + 12, tcz + 4, P.windowGlow, MAT_LAMP);
    clampBox(g, tcx + 21, wy - 2, tcz - 6, tcx + 26, wy - 1, tcz + 6, P.cedarDarkFlat, MAT_TIMBER);
  }
  // Turret cantilevered timber observation gallery rail
  for (let dz = -28; dz <= 28; dz += 1) {
    for (let dx = -28; dx <= 28; dx += 1) {
      const od = octDist(dx, dz);
      if (od >= 22 && od <= 28) {
        clampBox(g, tcx + dx, 92, tcz + dz, tcx + dx, 93, tcz + dz, P.cedarMidFlat, MAT_TIMBER);
      }
      if (od >= 26.5 && od <= 28 && (Math.abs(dx) + Math.abs(dz)) % 4 === 0) {
        clampBox(g, tcx + dx, 94, tcz + dz, tcx + dx, 100, tcz + dz, P.cedarDarkFlat, MAT_TIMBER);
      }
      if (od >= 26.5 && od <= 28) {
        clampBox(g, tcx + dx, 101, tcz + dz, tcx + dx, 101, tcz + dz, P.cedarLightFlat, MAT_TIMBER);
      }
    }
  }

  // Concave Upturned Emerald Leaf-Shingle Spire Roof on Octagonal Turret (solid apex for ground-connectivity)
  for (let dy = 0; dy <= 45; dy += 1) {
    const t = dy / 45;
    const rad = Math.max(1.8, 30 * Math.pow(1 - t, 1.42));
    const rInt = Math.ceil(rad);
    const col = dy < 3 ? P.leafShingleEdge : (Math.floor(dy / 3) % 2 === 0 ? P.leafShingleA : P.leafShingleB);
    for (let dz = -rInt; dz <= rInt; dz += 1) {
      for (let dx = -rInt; dx <= rInt; dx += 1) {
        const od = octDist(dx, dz);
        if (od <= rad && (dy >= 36 || od >= rad - 3.6)) {
          const lift = (dy < 4 && od > rad - 4) ? Math.round((od - (rad - 4)) * 0.7) : 0;
          g.set(tcx + dx, 117 + dy + lift, tcz + dz, col, MAT_TILE);
        }
      }
    }
  }
  clampBox(g, tcx - 2, 160, tcz - 2, tcx + 2, 165, tcz + 2, P.bronze, MAT_BRASS);
  clampBox(g, tcx - 1, 166, tcz - 1, tcx + 1, 170, tcz + 1, P.bronze, MAT_BRASS);

  // =========================================================================
  // 4. FOUR-SIDE ARCHITECTURAL RELIEF
  // =========================================================================
  const fFront = semanticWallFrame(g, 'front', d, MAT_ASHLAR);
  const fRear = semanticWallFrame(g, 'rear', c, MAT_ASHLAR);
  const fLeft = semanticWallFrame(g, 'left', a, MAT_ASHLAR);
  const fRight = semanticWallFrame(g, 'right', b, MAT_ASHLAR);

  for (const [stamp, u0, u1] of [
    [fFront, a, 142],
    [fRear, a, b],
    [fLeft, c, d],
    [fRight, c, 90],
  ]) {
    stamp(u0, grade, 1, u1, grade + 2, 2, P.plinthDark, MAT_STONE);
    stamp(u0, grade + 3, 1, u1, grade + 4, 3, P.stoneCap, MAT_ASHLAR);
    stamp(u0, 54, 1, u1, 56, 4, P.cedarDarkFlat, MAT_TIMBER);
    stamp(u0, 90, 1, u1, 94, 3, P.cedarDarkFlat, MAT_TIMBER);
    for (let u = u0 + 4; u <= u1 - 4; u += 8) {
      stamp(u - 1, 86, 1, u + 1, 89, 3, P.cedarMidFlat, MAT_TIMBER);
      stamp(u - 1, 90, 3, u + 1, 93, 5, P.cedarDarkFlat, MAT_TIMBER);
    }
  }

  // --- FRONT (SOUTH) FACADE ---
  for (const px of [32, 64, 99, 132]) {
    steppedPier(fFront, { center: px, base: grade, spring: 54, half: 3, stone: P.stoneQuoin, trim: P.stoneCap });
    steppedPier(fFront, { center: px, base: 57, spring: 90, half: 2, stone: P.cedarDarkFlat, trim: P.bronze });
  }
  g.clearBox(68, grade + 1, d - 6, 95, 48, d + 6);
  archRing(fFront, {
    center: DOOR_CX,
    spring: 36,
    radius: 14,
    thickness: 3,
    depth: 4,
    stone: P.cedarMidFlat,
    joint: P.cedarDarkFlat,
    key: P.bronze,
  });
  // Gilded Apiary Honeycomb Crest Plaque above south entrance (`text_apiary_crest_plaque`)
  clampBox(g, DOOR_CX - 6, 50, d + 1, DOOR_CX + 6, 53, d + 3, P.cedarDarkFlat, MAT_TIMBER);
  clampBox(g, DOOR_CX - 4, 51, d + 2, DOOR_CX + 4, 52, d + 4, P.bronze, MAT_BRASS);

  for (const wx of [48, 116]) {
    addSylvanWindowBay(g, fFront, 'front', d, wx, 22, 6, 20, P, glassSpecs);
    addSylvanWindowBay(g, fFront, 'front', d, wx, 64, 6, 18, P, glassSpecs);
  }
  addSylvanWindowBay(g, fFront, 'front', d, DOOR_CX, 64, 7, 18, P, glassSpecs);
  addVineTrellis(fFront, 32, grade + 4, 88, P);

  // --- REAR (NORTH) FACADE ---
  for (const px of [32, 72, 112, 130, 159, 176]) {
    steppedPier(fRear, { center: px, base: grade, spring: 54, half: 3, stone: P.stoneQuoin, trim: P.stoneCap });
    steppedPier(fRear, { center: px, base: 57, spring: 90, half: 2, stone: P.cedarDarkFlat, trim: P.bronze });
  }
  g.clearBox(134, grade + 1, c - 4, 155, 46, c + 6);
  archRing(fRear, {
    center: 145,
    spring: 35,
    radius: 11,
    thickness: 3,
    depth: 4,
    stone: P.cedarMidFlat,
    joint: P.cedarDarkFlat,
    key: P.bronze,
  });
  addSylvanLantern(g, 130, 44, c - 4, P.bronze, P.iron, P.lanternGlow);
  for (const wx of [52, 92]) {
    addSylvanWindowBay(g, fRear, 'rear', c, wx, 22, 6, 20, P, glassSpecs);
    addSylvanWindowBay(g, fRear, 'rear', c, wx, 64, 6, 18, P, glassSpecs);
  }
  addSylvanWindowBay(g, fRear, 'rear', c, 145, 64, 6, 18, P, glassSpecs);
  addVineTrellis(fRear, 72, grade + 4, 88, P);
  addVineTrellis(fRear, 112, grade + 4, 88, P);

  // --- LEFT (WEST) FACADE ---
  for (const pz of [30, 62, 94, 118]) {
    steppedPier(fLeft, { center: pz, base: grade, spring: 54, half: 3, stone: P.stoneQuoin, trim: P.stoneCap });
    steppedPier(fLeft, { center: pz, base: 57, spring: 90, half: 2, stone: P.cedarDarkFlat, trim: P.bronze });
  }
  for (const wz of [46, 78, 106]) {
    addSylvanWindowBay(g, fLeft, 'left', a, wz, 64, 6, 18, P, glassSpecs);
  }
  addSylvanWindowBay(g, fLeft, 'left', a, 78, 22, 6, 20, P, glassSpecs);
  addVineTrellis(fLeft, 30, grade + 4, 88, P);
  addVineTrellis(fLeft, 118, grade + 4, 88, P);

  // --- RIGHT (EAST) FACADE ---
  for (const pz of [30, 60, 86]) {
    steppedPier(fRight, { center: pz, base: grade, spring: 54, half: 3, stone: P.stoneQuoin, trim: P.stoneCap });
    steppedPier(fRight, { center: pz, base: 57, spring: 90, half: 2, stone: P.cedarDarkFlat, trim: P.bronze });
  }
  for (const wz of [45, 73]) {
    addSylvanWindowBay(g, fRight, 'right', b, wz, 22, 6, 20, P, glassSpecs);
    addSylvanWindowBay(g, fRight, 'right', b, wz, 64, 6, 18, P, glassSpecs);
  }
  addVineTrellis(fRight, 60, grade + 4, 88, P);

  // =========================================================================
  // 5. TERRACED WOODEN BEEHIVE SKEP GALLERIES & HONEY-EXTRACTION PORCH
  // =========================================================================
  clampBox(g, 12, 0, 34, 23, 10, 114, P.mossStoneZY, MAT_STONE);
  clampBox(g, 13, 18, 36, 23, 19, 112, P.cedarMidFlat, MAT_TIMBER);
  clampBox(g, 15, 29, 36, 23, 30, 112, P.cedarMidFlat, MAT_TIMBER);
  for (const sz of [38, 62, 86, 110]) {
    clampBox(g, 13, 11, sz, 14, 40, sz + 1, P.cedarDarkFlat, MAT_TIMBER);
  }
  for (let z = 34; z <= 114; z += 1) {
    clampBox(g, 11, 39, z, 23, 41, z, Math.floor(z / 8) % 2 === 0 ? P.leafShingleA : P.leafShingleB, MAT_TILE);
  }
  for (const sz of [44, 54, 70, 80, 94, 104]) {
    addBeehiveSkep(g, 17, 11, sz, P);
    addBeehiveSkep(g, 18, 20, sz, P);
  }

  // South Honey-Extraction Porch & Workbench
  clampBox(g, 40, 0, d + 1, 126, 8, 149, P.plinthDark, MAT_STONE);
  clampBox(g, 40, 8, d + 1, 126, grade, 149, P.floorPlank, MAT_TIMBER);
  clampBox(g, 68, 0, 150, 96, 6, 152, P.cedarMidFlat, MAT_TIMBER);
  clampBox(g, 68, 0, 153, 96, 3, 155, P.cedarMidFlat, MAT_TIMBER);
  for (const px of [42, 66, 98, 124]) {
    clampBox(g, px - 1, grade + 1, 146, px + 1, 51, 148, P.cedarDarkFlat, MAT_TIMBER);
    clampBox(g, px - 2, grade + 1, 145, px + 2, grade + 3, 149, P.stoneCap, MAT_ASHLAR);
  }
  // Static wrought-iron scroll bracket protruding from SW porch post for separable `apiary_lodge_swing_sign`
  clampBox(g, SIGN_X - 1, 44, 148, SIGN_X + 1, 46, 156, P.iron, MAT_FORGED);
  clampBox(g, SIGN_X - 1, 44, 156, SIGN_X + 1, 46, 156, P.bronze, MAT_BRASS);

  for (let z = d; z <= 152; z += 1) {
    const t = (z - d) / (152 - d);
    const lift = Math.pow(t, 2.2) * 2.5;
    const h = Math.round(58 - t * 8 + lift);
    clampBox(g, 38, h - 1, z, 128, h, z, Math.floor(z / 8) % 2 === 0 ? P.leafShingleA : P.leafShingleB, MAT_TILE);
  }
  // Solid porch front eave beam at z = 151..152, y = 51..52 for zero-gap awning valances
  clampBox(g, 42, 51, 151, 124, 52, 152, P.cedarDarkFlat, MAT_TIMBER);
  for (const [vx, tint] of [[54, P.pennantEmerald], [110, P.pennantGold]]) {
    for (const dx of [-5, 0, 5]) {
      clampBox(g, vx + dx, 51, 152, vx + dx, 52, 152, P.bronze, MAT_BRASS);
    }
    const valH = 0.36;
    clothSpecs.push({
      pos: [vx + 0.5, 51.5 - (valH * 0.5) / VOXEL_SIZE, 152.5],
      size: [0.84, valH],
      rotation: [0, 0, 0],
      tint,
      pin: 'top',
      kind: 'awning',
      amplitude: 0.036,
    });
  }

  // Porch workbench, glowing amber wax jars, beehives & wildflower planter boxes
  clampBox(g, 45, grade + 1, 132, 62, grade + 8, 141, P.cedarLightFlat, MAT_TIMBER);
  for (const jx of [48, 54, 59]) {
    clampBox(g, jx - 1, grade + 9, 135, jx + 1, grade + 13, 138, P.honeyAmber, MAT_LAMP);
    clampBox(g, jx - 1, grade + 14, 135, jx + 1, grade + 14, 138, P.cedarDarkFlat, MAT_TIMBER);
  }
  addBeehiveSkep(g, 108, grade + 1, 136, P);
  addBeehiveSkep(g, 118, grade + 1, 136, P);
  for (const [fx, fz] of [[48, 152], [116, 152], [52, 14], [118, 14]]) {
    clampBox(g, fx - 7, 4, fz - 3, fx + 7, 10, fz + 3, P.cedarMidFlat, MAT_TIMBER);
    clampBox(g, fx - 6, 11, fz - 2, fx + 6, 14, fz + 2, P.foliageEmerald, MAT_FOLIAGE);
    clampBox(g, fx - 4, 14, fz - 1, fx - 2, 16, fz + 1, P.bloomGold, MAT_FOLIAGE);
    clampBox(g, fx, 14, fz - 1, fx + 2, 16, fz + 1, P.bloomRose, MAT_FOLIAGE);
    clampBox(g, fx + 3, 14, fz - 1, fx + 5, 16, fz + 1, P.bloomLavender, MAT_FOLIAGE);
  }
  addSylvanLantern(g, 66, 50, 147, P.bronze, P.iron, P.lanternGlow);
  addSylvanLantern(g, 98, 50, 147, P.bronze, P.iron, P.lanternGlow);

  // =========================================================================
  // 6. CURVED SWEEPING CEDAR & LEAF-SHINGLE MAIN ROOF (y = 94..136)
  // =========================================================================
  const over = 11;
  const rx0 = a - over; // 13
  const rx1 = b + over; // 195
  const rz0 = c - over; // 11
  const rz1 = d + over; // 137
  const halfSpanX = (b - a) * 0.5 + over; // 91
  const halfSpanZ = (d - c) * 0.5 + over; // 63
  const roofRise = 36;

  for (let x = rx0 + 6; x <= rx1 - 6; x += 6) {
    clampBox(g, x, plate - 2, rz0 + 2, x + 1, plate, c, P.cedarDarkFlat, MAT_TIMBER);
    clampBox(g, x, plate - 2, d, x + 1, plate, rz1 - 2, P.cedarDarkFlat, MAT_TIMBER);
  }
  for (let z = rz0 + 6; z <= rz1 - 6; z += 6) {
    clampBox(g, rx0 + 2, plate - 2, z, a, plate, z + 1, P.cedarDarkFlat, MAT_TIMBER);
    clampBox(g, b, plate - 2, z, rx1 - 2, plate, z + 1, P.cedarDarkFlat, MAT_TIMBER);
  }

  for (let z = rz0; z <= rz1; z += 1) {
    for (let x = rx0; x <= rx1; x += 1) {
      if (octDist(x - tcx, z - tcz) < 22) continue;
      const u = Math.abs(x - RCX) / halfSpanX;
      const v = Math.abs(z - RCZ) / halfSpanZ;
      const hipT = Math.max(v, Math.max(0, (u - 0.42) / 0.58));
      if (hipT > 1.02) continue;
      const baseCurve = Math.pow(Math.max(0, 1 - hipT), 1.3);
      const cornerLift = Math.pow(Math.min(1, u) * Math.min(1, v), 2.3) * 8.0;
      const h = plate + Math.round(roofRise * baseCurve + cornerLift);
      const isEdge = hipT > 0.88;
      const alt = Math.floor(Math.abs(z - RCZ) / 8) % 2;
      const col = isEdge ? P.leafShingleA : (alt ? P.cedarShingleA : P.cedarShingleB);
      clampBox(g, x, Math.max(plate, h - 2), z, x, h + alt, z, col, MAT_TILE);
    }
  }
  clampBox(g, 64, 130, RCZ - 2, 144, 133, RCZ + 2, P.cedarDarkFlat, MAT_TIMBER);
  clampBox(g, 66, 134, RCZ - 1, 142, 135, RCZ + 1, P.bronze, MAT_BRASS);
  for (const fx of [66, 142]) {
    clampBox(g, fx - 1, 135, RCZ - 1, fx + 1, 139, RCZ + 1, P.bronze, MAT_BRASS);
  }

  // =========================================================================
  // 7. PINNED TURRET & WEST FACADE WOVEN PENNANTS (`maxClothPinGapVoxels = 0`)
  // =========================================================================
  // South turret banner crossbar on lower mossy-stone turret belt (y = 54..55, completely clear of y=66 window!)
  const banH = 1.2;
  clampBox(g, tcx - 4, 54, tcz + 24, tcx + 4, 55, tcz + 27, P.iron, MAT_FORGED);
  for (const dx of [-3, 0, 3]) {
    clampBox(g, tcx + dx, 54, tcz + 27, tcx + dx, 55, tcz + 27, P.bronze, MAT_BRASS);
  }
  clothSpecs.push({
    pos: [tcx + 0.5, 54.5 - (banH * 0.5) / VOXEL_SIZE, tcz + 27.5],
    size: [0.52, banH],
    rotation: [0, 0, 0],
    tint: P.pennantEmerald,
    pin: 'top',
    kind: 'banner',
    amplitude: 0.05,
  });

  // East turret banner crossbar on lower mossy-stone turret belt (y = 54..55, completely clear of y=66 window!)
  clampBox(g, tcx + 24, 54, tcz - 4, tcx + 27, 55, tcz + 4, P.iron, MAT_FORGED);
  for (const dz of [-3, 0, 3]) {
    clampBox(g, tcx + 27, 54, tcz + dz, tcx + 27, 55, tcz + dz, P.bronze, MAT_BRASS);
  }
  clothSpecs.push({
    pos: [tcx + 27.5, 54.5 - (banH * 0.5) / VOXEL_SIZE, tcz + 0.5],
    size: [0.52, banH],
    rotation: [0, Math.PI * 0.5, 0],
    tint: P.pennantGold,
    pin: 'top',
    kind: 'banner',
    amplitude: 0.05,
  });

  // West wall pier banner crossbar (z = 62, x = a - 4 .. a - 1, y = 84..85)
  const wBanH = 1.1;
  clampBox(g, a - 4, 84, 62 - 4, a - 1, 85, 62 + 4, P.iron, MAT_FORGED);
  for (const dz of [-3, 0, 3]) {
    clampBox(g, a - 4, 84, 62 + dz, a - 4, 85, 62 + dz, P.bronze, MAT_BRASS);
  }
  clothSpecs.push({
    pos: [a - 3.5, 84.5 - (wBanH * 0.5) / VOXEL_SIZE, 62.5],
    size: [0.48, wBanH],
    rotation: [0, -Math.PI * 0.5, 0],
    tint: P.pennantEmerald,
    pin: 'top',
    kind: 'banner',
    amplitude: 0.048,
  });

  // Re-assert clear doorways and hollow chimney flue
  g.clearBox(68, grade + 1, d - 6, 95, 48, d + 6);
  g.clearBox(134, grade + 1, c - 4, 155, 46, c + 6);
  g.clearBox(90, 16, 21, 96, 145, 27);

  // =========================================================================
  // 8. POST-SCULPT `measureOccupiedBounds` & RUNTIME HANDLE ASSEMBLY
  // =========================================================================
  ctx.inspectGrid?.(g, 'root');
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (x, y, z) =>
    Object.freeze([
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
      return Object.freeze({
        position: local(vx, gs.v, vz),
        rotation: Object.freeze([0, side ? r4(Math.PI * 0.5) : 0, 0]),
        size: Object.freeze(gs.size),
        tint: gs.tint,
      });
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) =>
      Object.freeze({
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        rotation: Object.freeze((cs.rotation || [0, 0, 0]).map((v) => r4(v))),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin || 'top',
        kind: cs.kind || 'banner',
        amplitude: cs.amplitude ?? 0.045,
        phase: r3(idx * 0.77),
      })
    )
  );

  const ventWorldPos = [r4((RCX - cx) * VOXEL_SIZE), r4((134 - minVY) * VOXEL_SIZE), r4((RCZ - cz) * VOXEL_SIZE)];
  const signWorldPos = [r4((SIGN_X - cx) * VOXEL_SIZE), r4((44 - minVY) * VOXEL_SIZE), r4((SIGN_Z - cz) * VOXEL_SIZE)];
  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: Object.freeze(ventWorldPos) }),
    Object.freeze({ ...kineticParts[1], pivot: Object.freeze(signWorldPos) }),
  ]);

  const h = finish(idArg || entryId, g, ctx, {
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

  const ventNode = buildKineticVentChild(ventWorldPos, lodLevel, P);
  const signNode = buildKineticSignChild(signWorldPos, lodLevel, P);
  if (h.object3D) {
    if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
    h.object3D.children.push(ventNode, signNode);
    h.object3D.getObjectByName = (targetName) =>
      h.object3D.children.find((ch) => ch?.name === targetName) ?? null;
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }

  h.paletteAccentHex = shadeColorHex(P.leafShingleA, 1.0);
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.kineticParts = runtimeKineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.fluidContainers = fluidContainers;
  h.roomKit = roomKit;
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0.6875, 3.5625]);

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors: _ROOMKIT_FLOORS, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.architecture = architecture;
    handle.buildingMeta = buildingMeta;
    handle.colliders = colliders;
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
  buildingMeta,
  colliders,
  architecture,
  roomKit,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  fluidContainers,
  build,
  buildVisual,
});
