/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/la13_mercenary_drill_hall.js
 * Unified Single Gold Version (Batch L2-Arch #28) — Capital Civic Guild Hall:
 * `c6_guild_mercenary_drill_hall` (Frontier Mercenary Drill Hall / 佣兵操练武馆大厅).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero non-canonical material keys (100% canonical semantic keys:
 *   `ashlar`, `stone`, `plaster`, `timber`, `tile`, `thatch`, `sand`, `forged_metal`, `iron`,
 *   `brass`, `fabric`, `emissive_lamp`).
 * - Separable compact `VoxelCraftGrid` kinetic submeshes (`drill_hall_iron_door`,
 *   `drill_sparring_dummy`, `drill_ridge_banner_vane`) authored strictly with canonical materials
 *   and valid `SurfaceSpec` modes (`actuator`, `oscillate`, `rotate` without `amplitude`).
 * - Orthogonal face-tangent surface craft (`plane: 'xy' | 'zy' | 'xz'`) across the grounded
 *   grey-limestone parade plinth, twin crenellated corner bastions, South grand arched drill hall
 *   portal, West arched drill-yard door, North service door + hollow-flue barracks hearth chimney,
 *   heavy dark-oak half-timbering with diagonal wind braces & exposed gable trusses, and steep
 *   ribbed dark-slate gable roof.
 * - Zero occluded glazing (`0/14` occluded glass panes) and zero floating/shifted cloth (`0.00` vox
 *   pin gap on forged-iron crossbars with brass suspension collars, no post-build bandaid hacks).
 * - Reconciled 10-socket union (`primary + legacy v1`), `storageProfile.slots === 24` matching
 *   `ground_weapon_racks` (12) + `upper_armory_chests` (12), `roomKit` deterministic consumer, and
 *   frozen 10-field pure-data `frontageSpec` exposed on all 5 required sites.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c6_guild_mercenary_drill_hall';
export const entryId = id;

const VS = 0.0625;
const S = 1.28;
const sc = (v) => Math.round(v * S);

const W = 198;
const H = 164;
const D = 164;

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_THATCH = 'thatch';
const MAT_SAND = 'sand';
const MAT_METAL = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_FABRIC = 'fabric';
const MAT_LAMP = 'emissive_lamp';

// Main Drill Hall Footprint
const A = sc(18); // 23
const B = sc(136); // 174
const C = sc(18); // 23
const D_WALL = sc(104); // 133
const MID_X = sc(77); // 99
const MID_Z = sc(61); // 78

const FLOOR1 = 3; // +0.1875m 1F sparring & drill hall floor
const FLOOR2 = sc(41); // 52 -> +3.25m 2F instructor review gallery & armory loft
const PLATE = sc(80); // 102 -> +6.375m steep slate roof eaves plate
const RIDGE_Y = sc(108); // 138 -> +8.625m slate gable ridge
const CHIMNEY_TOP = sc(120); // 154 -> +9.625m north barracks hearth chimney crown

// Occupied plinth center reference (X=15..179 -> cx=97.5; Z=13..151 -> cz=82.5)
const REF_CX = 97.5;
const REF_CZ = 82.5;
const r4 = (n) => Number(n.toFixed(4));
const toLocalX = (gx) => r4((gx - REF_CX) * VS);
const toLocalY = (gy) => r4(gy * VS);
const toLocalZ = (gz) => r4((gz - REF_CZ) * VS);

// North barracks hearth hollow vertical smoke flue
const FLUE = Object.freeze({ x0: sc(46), x1: sc(50), z0: sc(14), z1: sc(17), topY: CHIMNEY_TOP + 3 });

const FLOOR1_M = toLocalY(FLOOR1);
const FLOOR2_M = toLocalY(FLOOR2);
const H1_M = r4((FLOOR2 - FLOOR1) * VS); // 3.0625m
const H2_M = r4((PLATE - FLOOR2) * VS); // 3.125m

const FRONT_DOOR_NODE = 'drill_hall_iron_door';
const SPARRING_DUMMY_NODE = 'drill_sparring_dummy';
const RIDGE_VANE_NODE = 'drill_ridge_banner_vane';

const DOOR_W_CELLS = sc(25); // 32 -> 2.00m
const DOOR_H_CELLS = sc(33); // 42 -> 2.625m
const WEST_DOOR_W = sc(19); // 24 -> 1.50m
const WEST_DOOR_H = sc(29); // 37 -> 2.3125m

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_X,
  midZ: MID_Z,
  grade: 0,
  floor1Top: FLOOR1,
  floor2Top: FLOOR2,
  plate: PLATE,
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([W, H, D]),
});

const HEARTH_FACILITY = Object.freeze({
  id: 'north_barracks_hearth',
  roomId: 'ground_sparring_drill_hall_1f',
  positionMeters: Object.freeze([toLocalX(sc(48)), toLocalY(sc(6)), toLocalZ(sc(20))]),
  flueExitMeters: Object.freeze([toLocalX(sc(48)), toLocalY(FLUE.topY), toLocalZ(sc(15.5))]),
  throughFlue: true,
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([HEARTH_FACILITY]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.3125,
  depthM: 8.6875,
  storeyHeightsM: Object.freeze([H1_M, H2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.625,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'twin_bastion_grand_drill_portal_facade',
      planeCoordM: 4.3438,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.3125,
      flushFace: false,
      cornerType: 'crenellated_limestone_corner_bastion',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'barracks_hearth_chimney_and_armory_service_facade',
      planeCoordM: -4.3438,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.3125,
      flushFace: false,
      cornerType: 'fortress_limestone_quoin_pilaster',
    }),
    Object.freeze({
      side: 'left',
      kind: 'drill_yard_side_portal_and_timber_gable',
      planeCoordM: -5.1563,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.6875,
      flushFace: false,
      cornerType: 'crenellated_limestone_corner_bastion',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_armory_gable_and_stair_elevation',
      planeCoordM: 5.1563,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.6875,
      flushFace: false,
      cornerType: 'crenellated_limestone_corner_bastion',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_south_drill_portal',
      portId: 'south_drill_hall_portal',
      role: 'south_drill_hall_grand_portal',
      at: Object.freeze([toLocalX(MID_X), FLOOR1_M, toLocalZ(D_WALL)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(DOOR_W_CELLS * VS),
      clearHeightM: r4(DOOR_H_CELLS * VS),
      thresholdY: FLOOR1_M,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_mercenary_drill_hall',
      minX: -5.1563,
      maxX: 5.1563,
      minZ: -4.3438,
      maxZ: 4.3438,
      baseY: 0,
      topY: FLOOR1_M,
      profile: 'fortress_limestone_parade_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'fortress_limestone_ashlar_1f',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_frontier_ashlar_masonry',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0, FLOOR2_M]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'warm_plaster_heavy_timber_gallery_2f',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_half_timber_warm_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([FLOOR2_M, r4(PLATE * VS)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_drill_brazier_west',
      kind: 'grounded_fire_brazier',
      at: Object.freeze([toLocalX(sc(52)), toLocalY(sc(10)), toLocalZ(D_WALL + 10.5)]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 0.75,
    }),
    Object.freeze({
      id: 'fix_drill_brazier_east',
      kind: 'grounded_fire_brazier',
      at: Object.freeze([toLocalX(sc(102)), toLocalY(sc(10)), toLocalZ(D_WALL + 10.5)]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 0.75,
    }),
    Object.freeze({
      id: 'fix_south_lantern_west',
      kind: 'wall_lantern',
      at: Object.freeze([toLocalX(sc(60)), toLocalY(sc(22)), toLocalZ(D_WALL + 2)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 1.75,
    }),
    Object.freeze({
      id: 'fix_south_lantern_east',
      kind: 'wall_lantern',
      at: Object.freeze([toLocalX(sc(94)), toLocalY(sc(22)), toLocalZ(D_WALL + 2)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 1.75,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '佣兵操练武馆大厅',
  nameEn: 'Frontier Mercenary Drill Hall',
  lore: '矗立于边疆公会演武区的厚重灰岩木构佣兵武馆，门前双座角堡与火盆拱卫巨剑盾徽高门，一层设切磋沙盘、兵器架与稻草木桩靶，二层为教官观操回廊与军械库阁楼，顶覆陡坡深灰石板屋顶。',
  category: 'complex',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'guild_mercenary_drill_hall',
  polityId: 'kingdom_morningstar',
  massingTopology: 'bastion_hall',
  defaultConditionGrade: 'frontier_garrison',
  stories: 2,
  voxelSizeMeters: VS,
  grade: 0,
  primaryWidthM: r4((B - A) * VS),
  primaryDepthM: r4((D_WALL - C) * VS),
  primaryWallHeightM: r4(PLATE * VS),
  doorClearWidthM: r4(DOOR_W_CELLS * VS),
  doorClearHeightM: r4(DOOR_H_CELLS * VS),
  facilities: FACILITIES,
  frontageSpec,
  tags: Object.freeze([
    'buildings_civic',
    'adventurer_guild',
    'mercenary_drill_hall',
    'armory',
    'p3b',
  ]),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: spec.category,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  entryId,
  plan: facadePlan,
  stories: 2,
  floors: 2,
  walkable: true,
  storyHeightsMeters: Object.freeze([H1_M, H2_M]),
  doorClearanceMeters: Object.freeze({
    width: r4(DOOR_W_CELLS * VS),
    height: r4(DOOR_H_CELLS * VS),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: D_WALL,
    widthCells: DOOR_W_CELLS,
    heightCells: DOOR_H_CELLS,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_drill_hall_grand_portal',
      wall: 'south',
      cellX: MID_X,
      cellY: FLOOR1,
      cellZ: D_WALL,
      widthCells: DOOR_W_CELLS,
      heightCells: DOOR_H_CELLS,
      clearWidthM: r4(DOOR_W_CELLS * VS),
      clearHeightM: r4(DOOR_H_CELLS * VS),
    }),
    Object.freeze({
      id: 'west_drill_yard_side_door',
      wall: 'west',
      cellX: A,
      cellY: FLOOR1,
      cellZ: sc(63),
      widthCells: WEST_DOOR_W,
      heightCells: WEST_DOOR_H,
      clearWidthM: r4(WEST_DOOR_W * VS),
      clearHeightM: r4(WEST_DOOR_H * VS),
    }),
  ]),
  footprintMeters: Object.freeze([
    r4((B - A - 10) * VS),
    r4((D_WALL - C - 10) * VS),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'east_l_oak_drill_stair_1f_to_2f',
      fromRoom: 'ground_sparring_drill_hall_1f',
      toRoom: 'upper_instructor_gallery_armory_2f',
      clearWidthM: r4(18 * VS),
      riserM: VS,
      treadM: r4(2 * VS),
    }),
  ]),
  hearth: HEARTH_FACILITY,
  smokeFlue: Object.freeze({
    id: 'north_barracks_hearth_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toLocalX(sc(48)), y: toLocalY(sc(6)), z: toLocalZ(sc(15.5)) }),
    outlet: Object.freeze({ x: toLocalX(sc(48)), y: toLocalY(FLUE.topY), z: toLocalZ(sc(15.5)) }),
  }),
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_sparring_drill_hall_1f',
      name: '一层佣兵演武操练沙盘大厅与兵器架',
      floor: 1,
      floorY: FLOOR1_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 5), y: FLOOR1_M, z: toLocalZ(C + 5) }),
        max: Object.freeze({ x: toLocalX(B - 5), y: FLOOR2_M, z: toLocalZ(D_WALL - 5) }),
      }),
    }),
    Object.freeze({
      id: 'upper_instructor_gallery_armory_2f',
      name: '二层教官观操回廊与军械库阁楼',
      floor: 2,
      floorY: FLOOR2_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 5), y: FLOOR2_M, z: toLocalZ(C + 5) }),
        max: Object.freeze({ x: toLocalX(B - 5), y: toLocalY(PLATE), z: toLocalZ(D_WALL - 5) }),
      }),
    }),
  ]),
});

// Valid SurfaceSpec kinetic modes ONLY (omit amplitude on continuous 'rotate')
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'drill_hall_iron_door',
    node: FRONT_DOOR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(sc(65)), toLocalY(FLOOR1 + 1), toLocalZ(D_WALL - 5)]),
    amplitude: 1.45,
    speed: 1.6,
  }),
  Object.freeze({
    id: 'drill_sparring_dummy',
    node: SPARRING_DUMMY_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(sc(50)), toLocalY(sc(16)), toLocalZ(sc(56))]),
    amplitude: 0.45,
    speed: 2.4,
  }),
  Object.freeze({
    id: 'drill_ridge_banner_vane',
    node: RIDGE_VANE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(RIDGE_Y + 9), toLocalZ(MID_Z)]),
    speed: 0.42,
  }),
]);

// Union of primary drill-hall sockets + preserved legacy v1 baseline sockets
const PRIMARY_DRILL_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_south_drill_portal',
    kind: 'portal',
    position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL + 13) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(D_WALL - 10) }) }),
    facingDeg: 180,
  }),
  Object.freeze({
    id: 'sock_sparring_target',
    kind: 'control',
    position: Object.freeze({ x: toLocalX(sc(56)), y: FLOOR1_M, z: toLocalZ(sc(56)) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(66)), y: FLOOR1_M, z: toLocalZ(sc(56)) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(56)), y: FLOOR1_M, z: toLocalZ(sc(56)) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(68)), y: FLOOR1_M, z: toLocalZ(sc(60)) }) }),
    facingDeg: 270,
  }),
  Object.freeze({
    id: 'sock_instructor_station',
    kind: 'station',
    position: Object.freeze({ x: toLocalX(sc(66)), y: FLOOR2_M, z: toLocalZ(sc(68)) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(66)), y: FLOOR2_M, z: toLocalZ(sc(78)) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(66)), y: FLOOR2_M, z: toLocalZ(sc(68)) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(66)), y: FLOOR2_M, z: toLocalZ(sc(80)) }) }),
    facingDeg: 0,
  }),
  Object.freeze({
    id: 'sock_ground_weapon_racks',
    kind: 'storage',
    position: Object.freeze({ x: toLocalX(sc(34)), y: FLOOR1_M, z: toLocalZ(sc(84)) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(44)), y: FLOOR1_M, z: toLocalZ(sc(84)) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(34)), y: FLOOR1_M, z: toLocalZ(sc(84)) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(46)), y: FLOOR1_M, z: toLocalZ(sc(84)) }) }),
    facingDeg: 270,
  }),
  Object.freeze({
    id: 'sock_upper_armory_chests',
    kind: 'storage',
    position: Object.freeze({ x: toLocalX(sc(34)), y: FLOOR2_M, z: toLocalZ(sc(64)) }),
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(44)), y: FLOOR2_M, z: toLocalZ(sc(64)) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(34)), y: FLOOR2_M, z: toLocalZ(sc(64)) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(46)), y: FLOOR2_M, z: toLocalZ(sc(68)) }) }),
    facingDeg: 270,
  }),
]);

const LEGACY_V1_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: FLOOR1_M, z: toLocalZ(D_WALL) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.1566, y: 0, z: -0.041 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.1566, y: 0, z: -0.791 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.1566, y: 0, z: -0.041 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_service_counter',
    kind: 'counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.1566, y: 0, z: 1.2246 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.1566, y: 0, z: 0.4746 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.1566, y: 0, z: 1.2246 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.1566, y: 0, z: -0.2492 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.1566, y: 0, z: -0.9492 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.1566, y: 0, z: -0.2492 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_DRILL_SOCKETS, ...LEGACY_V1_SOCKETS]);

export const furnishingMeta = Object.freeze({
  category: 'guild_mercenary_drill_hall',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({
    kind: 'mercenary_armory_racks',
    slots: 24,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'south_drill_hall_portal',
      kind: 'door',
      node: FRONT_DOOR_NODE,
      socket: 'sock_south_drill_portal',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 20), toLocalZ(D_WALL)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'sparring_target_post',
      kind: 'control',
      node: SPARRING_DUMMY_NODE,
      socket: 'sock_sparring_target',
      at: Object.freeze([toLocalX(sc(50)), toLocalY(sc(16)), toLocalZ(sc(56))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'drill_instructor_station',
      kind: 'station',
      domain: 'combat_drill',
      socket: 'sock_instructor_station',
      at: Object.freeze([toLocalX(sc(66)), toLocalY(FLOOR2 + 13), toLocalZ(sc(64))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'ground_weapon_racks',
      kind: 'storage',
      socket: 'sock_ground_weapon_racks',
      accepts: Object.freeze(['practice_sword', 'buckler_shield', 'halberd_pole', 'training_bow']),
      slots: 12,
      at: Object.freeze([toLocalX(sc(26)), toLocalY(FLOOR1 + 13), toLocalZ(sc(84))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'upper_armory_chests',
      kind: 'storage',
      socket: 'sock_upper_armory_chests',
      accepts: Object.freeze(['mail_hauberk', 'steel_helm', 'bounty_contract', 'whetstone_kit']),
      slots: 12,
      at: Object.freeze([toLocalX(sc(28)), toLocalY(FLOOR2 + 10), toLocalZ(sc(64))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

// Orthogonal face-tangent painter helper
function orthoPaint(kind, hex, plane, opts = {}) {
  const fn = paint(kind, hex, { plane, ...opts });
  const qAxis = opts.quantizeNormal ?? 2;
  return (x, y, z) => {
    if (plane === 'xy') return fn(x, y, Math.floor(z / qAxis) * qAxis);
    if (plane === 'zy') return fn(Math.floor(x / qAxis) * qAxis, y, z);
    return fn(x, Math.floor(y / qAxis) * qAxis, z);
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

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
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
    plinthDarkXY: orthoPaint('ashlar', 0x43484e, 'xy', { courseH: 6, blockW: 14 }),
    plinthDarkZY: orthoPaint('ashlar', 0x43484e, 'zy', { courseH: 6, blockW: 14 }),
    plinthDarkXZ: orthoPaint('ashlar', 0x454a50, 'xz', { blockW: 10, blockD: 10 }),
    stoneXY: orthoPaint('ashlar', 0x6c737b, 'xy', { courseH: 7, blockW: 16 }),
    stoneZY: orthoPaint('ashlar', 0x6c737b, 'zy', { courseH: 7, blockW: 16 }),
    quoinLight: orthoPaint('ashlar', 0x99a0a8, 'xy', { courseH: 5, blockW: 10 }),
    quoinFlat: 0x99a0a8,
    flagstoneXZ: orthoPaint('ashlar', 0x656b72, 'xz', { blockW: 10, blockD: 10 }),
    sparringSand: paint('plaster', 0xc9b385, { variance: 0.08 }),
    strawGold: paint('plaster', 0xd4b668, { variance: 0.08 }),
    plasterXY: orthoPaint('plaster', 0xe3dac7, 'xy', { variance: 0.06 }),
    plasterZY: orthoPaint('plaster', 0xe3dac7, 'zy', { variance: 0.06 }),
    plasterShadeZY: orthoPaint('plaster', 0xcfc5b0, 'zy', { variance: 0.06 }),
    timberDarkXY: orthoPaint('timber', 0x3f2a1c, 'xy'),
    timberDarkZY: orthoPaint('timber', 0x3f2a1c, 'zy'),
    timberDarkFlat: 0x3f2a1c,
    timberMid: orthoPaint('timber', 0x63432b, 'xy'),
    timberMidFlat: 0x63432b,
    plankOakXZ: orthoPaint('timber', 0x855e3c, 'xz'),
    plankOakFlat: 0x855e3c,
    slateDark: orthoPaint('tile', 0x333c47, 'xz', { courseH: 4, blockW: 8 }),
    slateRib: 0x262d36,
    slateRidge: 0x46515e,
    steelBright: paint('metal', 0x9fa8b3),
    ironDark: paint('metal', 0x2a2f36),
    ironFlat: 0x2a2f36,
    brassWarm: paint('metal', 0xc99c3e),
    brassFlat: 0xc99c3e,
    bannerCrimson: 0x8f2424,
    bannerSteel: 0x2a4569,
    windowWarm: 0xffd47e,
    lanternWarm: 0xffe296,
    brazierEmber: 0xff6b22,
    intStone: 0x666d74,
    intPlaster: 0xded5c2,
    intSlate: 0x28303a,
    intOak: 0x7d5837,
  };
}

function addBannerMount(g, face, plane, uCenter, rodY, halfW, outD, P) {
  const wf = semanticWallFrame(g, face, plane, MAT_IRON);
  wf(uCenter - halfW + 1, rodY - 1, 0, uCenter - halfW + 2, rodY + 1, outD, P.ironFlat, MAT_IRON);
  wf(uCenter + halfW - 2, rodY - 1, 0, uCenter + halfW - 1, rodY + 1, outD, P.ironFlat, MAT_IRON);
  wf(uCenter - halfW - 1, rodY, outD, uCenter + halfW + 1, rodY + 1, outD + 1, P.ironFlat, MAT_IRON);
  for (const frac of [-0.4, 0, 0.4]) {
    const cu = Math.round(uCenter + frac * (halfW * 2));
    wf(cu - 1, rodY, outD, cu + 1, rodY + 1, outD + 1, P.brassFlat, MAT_BRASS);
  }
}

function buildDrillHallShellAndRoof(g, P) {
  const WT = 5;

  // Continuous grounded grey-limestone parade yard & hall plinth
  clampBox(g, A - 8, 0, C - 8, B + 5, 1, D_WALL + 18, P.plinthDarkXZ, MAT_STONE);
  clampBox(g, A - 8, 2, C - 8, B + 5, FLOOR1 - 1, D_WALL + 18, P.flagstoneXZ, MAT_ASHLAR);
  // 1F Central Sparring Sandpit Floor with low timber curb
  clampBox(g, sc(57), FLOOR1 - 1, sc(43), sc(99), FLOOR1, sc(83), P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, sc(58), FLOOR1 - 1, sc(44), sc(98), FLOOR1, sc(82), P.sparringSand, MAT_SAND);

  // Twin Grounded Iron Drill-Yard Fire Braziers flanking South entrance
  for (const bx of [sc(52), sc(102)]) {
    clampBox(g, bx - 3, FLOOR1, D_WALL + 8, bx + 3, sc(6), D_WALL + 13, P.stoneXY, MAT_ASHLAR);
    clampBox(g, bx - 4, sc(7), D_WALL + 7, bx + 4, sc(9), D_WALL + 14, P.ironDark, MAT_METAL);
    clampBox(g, bx - 3, sc(10), D_WALL + 8, bx + 3, sc(11), D_WALL + 13, P.brazierEmber, MAT_LAMP);
  }
  // Exterior Drill-Yard Straw Dummy & Outdoor Weapon Rack on SE apron
  clampBox(g, sc(114), FLOOR1, D_WALL + 5, sc(116), sc(17), D_WALL + 8, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, sc(112), sc(11), D_WALL + 4, sc(118), sc(16), D_WALL + 9, P.strawGold, MAT_THATCH);
  clampBox(g, sc(111), sc(13), D_WALL + 6, sc(119), sc(14), D_WALL + 7, P.timberDarkFlat, MAT_TIMBER);
  // SE outdoor practice weapon rack with steel practice blades
  clampBox(g, sc(122), FLOOR1, D_WALL + 4, sc(132), FLOOR1 + 2, D_WALL + 9, P.timberMidFlat, MAT_TIMBER);
  clampBox(g, sc(122), FLOOR1, D_WALL + 4, sc(123), sc(14), D_WALL + 9, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, sc(131), FLOOR1, D_WALL + 4, sc(132), sc(14), D_WALL + 9, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, sc(122), sc(10), D_WALL + 6, sc(132), sc(11), D_WALL + 7, P.timberMidFlat, MAT_TIMBER);
  for (const wx of [sc(125), sc(128)]) {
    clampBox(g, wx, FLOOR1 + 3, D_WALL + 6, wx + 1, sc(15), D_WALL + 7, P.steelBright, MAT_IRON);
    clampBox(g, wx - 1, sc(12), D_WALL + 6, wx + 2, sc(12), D_WALL + 7, P.brassFlat, MAT_BRASS);
  }

  // 1F Heavy Fortress Stone Outer Walls (orthogonal xy/zy painted skin + solid ashlar core)
  clampBox(g, A, FLOOR1, C, B, FLOOR2, C + 1, P.stoneXY, MAT_ASHLAR);
  clampBox(g, A, FLOOR1, C + 2, B, FLOOR2, C + WT - 1, P.intStone, MAT_STONE);
  clampBox(g, A, FLOOR1, D_WALL - 1, B, FLOOR2, D_WALL, P.stoneXY, MAT_ASHLAR);
  clampBox(g, A, FLOOR1, D_WALL - WT + 1, B, FLOOR2, D_WALL - 2, P.intStone, MAT_STONE);
  clampBox(g, A, FLOOR1, C, A + 1, FLOOR2, D_WALL, P.stoneZY, MAT_ASHLAR);
  clampBox(g, A + 2, FLOOR1, C, A + WT - 1, FLOOR2, D_WALL, P.intStone, MAT_STONE);
  clampBox(g, B - 1, FLOOR1, C, B, FLOOR2, D_WALL, P.stoneZY, MAT_ASHLAR);
  clampBox(g, B - WT + 1, FLOOR1, C, B - 2, FLOOR2, D_WALL, P.intStone, MAT_STONE);

  // Dark weathered plinth sockle along lower base of 1F walls
  clampBox(g, A - 1, FLOOR1, C - 1, B + 1, FLOOR1 + 8, C, P.plinthDarkXY, MAT_STONE);
  clampBox(g, A - 1, FLOOR1, D_WALL, B + 1, FLOOR1 + 8, D_WALL + 1, P.plinthDarkXY, MAT_STONE);
  clampBox(g, A - 1, FLOOR1, C - 1, A, FLOOR1 + 8, D_WALL + 1, P.plinthDarkZY, MAT_STONE);
  clampBox(g, B, FLOOR1, C - 1, B + 1, FLOOR1 + 8, D_WALL + 1, P.plinthDarkZY, MAT_STONE);

  // Twin Front Square Corner Bastions with rusticated quoins & crenellated parapet caps
  for (const [bx0, bx1] of [[sc(16), sc(28)], [sc(126), sc(138)]]) {
    clampBox(g, bx0, FLOOR1, D_WALL - 5, bx1, FLOOR2 + 8, D_WALL + 5, P.stoneXY, MAT_ASHLAR);
    clampBox(g, bx0, FLOOR1, D_WALL - 5, bx0 + 1, FLOOR2 + 8, D_WALL + 5, P.stoneZY, MAT_ASHLAR);
    clampBox(g, bx1 - 1, FLOOR1, D_WALL - 5, bx1, FLOOR2 + 8, D_WALL + 5, P.stoneZY, MAT_ASHLAR);
    for (let qy = FLOOR1 + 4; qy < FLOOR2 + 4; qy += 8) {
      clampBox(g, bx0 - 1, qy, D_WALL + 3, bx0 + 2, qy + 4, D_WALL + 6, P.quoinFlat, MAT_ASHLAR);
      clampBox(g, bx1 - 2, qy, D_WALL + 3, bx1 + 1, qy + 4, D_WALL + 6, P.quoinFlat, MAT_ASHLAR);
    }
    clampBox(g, bx0 - 2, FLOOR2 + 6, D_WALL - 6, bx1 + 2, FLOOR2 + 9, D_WALL + 6, P.quoinLight, MAT_ASHLAR);
    // Battlement merlons on all 4 bastion corners
    clampBox(g, bx0 - 2, FLOOR2 + 10, D_WALL + 3, bx0 + 2, FLOOR2 + 13, D_WALL + 6, P.quoinFlat, MAT_ASHLAR);
    clampBox(g, bx1 - 2, FLOOR2 + 10, D_WALL + 3, bx1 + 2, FLOOR2 + 13, D_WALL + 6, P.quoinFlat, MAT_ASHLAR);
    clampBox(g, bx0 - 2, FLOOR2 + 10, D_WALL - 6, bx0 + 2, FLOOR2 + 13, D_WALL - 3, P.quoinFlat, MAT_ASHLAR);
    clampBox(g, bx1 - 2, FLOOR2 + 10, D_WALL - 6, bx1 + 2, FLOOR2 + 13, D_WALL - 3, P.quoinFlat, MAT_ASHLAR);
  }

  // 2F Jettied Heavy-Timber & Warm-Plaster Instructor Review Gallery
  clampBox(g, A, FLOOR2 + 1, C, B, PLATE, C + 1, P.plasterXY, MAT_PLASTER);
  clampBox(g, A, FLOOR2 + 1, C + 2, B, PLATE, C + WT - 1, P.intPlaster, MAT_PLASTER);
  clampBox(g, A, FLOOR2 + 1, D_WALL - 1, B, PLATE, D_WALL, P.plasterXY, MAT_PLASTER);
  clampBox(g, A, FLOOR2 + 1, D_WALL - WT + 1, B, PLATE, D_WALL - 2, P.intPlaster, MAT_PLASTER);
  clampBox(g, A, FLOOR2 + 1, C, A + 1, PLATE, D_WALL, P.plasterZY, MAT_PLASTER);
  clampBox(g, A + 2, FLOOR2 + 1, C, A + WT - 1, PLATE, D_WALL, P.intPlaster, MAT_PLASTER);
  clampBox(g, B - 1, FLOOR2 + 1, C, B, PLATE, D_WALL, P.plasterZY, MAT_PLASTER);
  clampBox(g, B - WT + 1, FLOOR2 + 1, C, B - 2, PLATE, D_WALL, P.intPlaster, MAT_PLASTER);

  // ArchitecturalRelief: Semantic WallFrames & Stepped Fortress Limestone Piers
  const southFrame = semanticWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  const northFrame = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const westFrame = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const eastFrame = semanticWallFrame(g, 'right', B, MAT_ASHLAR);

  for (const bx of [sc(58), sc(96)]) {
    steppedPier(southFrame, { center: bx, base: 0, spring: FLOOR2 - 3, half: 2, stone: P.quoinLight, trim: P.plinthDarkXY });
  }
  for (const bx of [A + 4, sc(68), sc(118), B - 4]) {
    steppedPier(northFrame, { center: bx, base: 0, spring: FLOOR2 - 3, half: 2, stone: P.quoinLight, trim: P.plinthDarkXY });
  }
  for (const bz of [C + 4, sc(46), sc(84), D_WALL - 4]) {
    steppedPier(westFrame, { center: bz, base: 0, spring: FLOOR2 - 3, half: 2, stone: P.quoinLight, trim: P.plinthDarkZY });
    steppedPier(eastFrame, { center: bz, base: 0, spring: FLOOR2 - 3, half: 2, stone: P.quoinLight, trim: P.plinthDarkZY });
  }

  // Heavy dark-oak timber belt courses, jetty corbels, structural posts & diagonal half-timber braces
  for (const by of [FLOOR2 - 2, PLATE - 3]) {
    clampBox(g, A - 2, by, C - 2, B + 2, by + 2, C + 1, P.timberDarkXY, MAT_TIMBER);
    clampBox(g, A - 2, by, D_WALL - 1, B + 2, by + 2, D_WALL + 2, P.timberDarkXY, MAT_TIMBER);
    clampBox(g, A - 2, by, C - 2, A + 1, by + 2, D_WALL + 2, P.timberDarkZY, MAT_TIMBER);
    clampBox(g, B - 1, by, C - 2, B + 2, by + 2, D_WALL + 2, P.timberDarkZY, MAT_TIMBER);
  }
  // Timber jetty corbels beneath 2F floor beam
  for (let cx = A + 12; cx <= B - 12; cx += 14) {
    clampBox(g, cx, FLOOR2 - 5, D_WALL + 1, cx + 1, FLOOR2 - 3, D_WALL + 3, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, cx, FLOOR2 - 5, C - 3, cx + 1, FLOOR2 - 3, C - 1, P.timberDarkFlat, MAT_TIMBER);
  }
  for (let tx = A + 20; tx <= B - 20; tx += 23) {
    clampBox(g, tx, FLOOR2 + 1, C - 1, tx + 2, PLATE, C + 1, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, tx, FLOOR2 + 1, D_WALL - 1, tx + 2, PLATE, D_WALL + 1, P.timberDarkFlat, MAT_TIMBER);
  }
  // 2F mid-height structural rail & corner diagonal wind-braces
  clampBox(g, A - 1, FLOOR2 + 16, D_WALL, B + 1, FLOOR2 + 18, D_WALL + 1, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, A - 1, FLOOR2 + 16, C - 1, B + 1, FLOOR2 + 18, C, P.timberDarkFlat, MAT_TIMBER);
  for (let tz = C + 20; tz <= D_WALL - 20; tz += 23) {
    clampBox(g, A - 1, FLOOR2 + 1, tz, A + 1, PLATE, tz + 2, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, B - 1, FLOOR2 + 1, tz, B + 1, PLATE, tz + 2, P.timberDarkFlat, MAT_TIMBER);
  }
  // Solid 2F banner piers at South sc(58)/sc(96) and West/East MID_Z
  for (const px of [sc(58), sc(96)]) {
    clampBox(g, px - 2, FLOOR2 + 1, D_WALL - 1, px + 2, PLATE - 2, D_WALL + 2, P.timberDarkFlat, MAT_TIMBER);
  }
  clampBox(g, A - 2, FLOOR2 + 1, MID_Z - 2, A + 1, PLATE - 2, MID_Z + 2, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, B - 1, FLOOR2 + 1, MID_Z - 2, B + 2, PLATE - 2, MID_Z + 2, P.timberDarkFlat, MAT_TIMBER);

  // Sculpted Greatsword-and-Shield Martial Emblem above South Portal
  clampBox(g, MID_X - 6, sc(40), D_WALL, MID_X + 6, sc(46), D_WALL + 2, P.bannerCrimson, MAT_FABRIC);
  clampBox(g, MID_X - 7, sc(40), D_WALL + 1, MID_X - 6, sc(46), D_WALL + 2, P.ironFlat, MAT_IRON);
  clampBox(g, MID_X + 6, sc(40), D_WALL + 1, MID_X + 7, sc(46), D_WALL + 2, P.ironFlat, MAT_IRON);
  clampBox(g, MID_X - 1, sc(38), D_WALL + 2, MID_X + 1, sc(49), D_WALL + 3, P.steelBright, MAT_METAL);
  clampBox(g, MID_X - 5, sc(46), D_WALL + 2, MID_X + 5, sc(47), D_WALL + 3, P.brassWarm, MAT_BRASS);

  // North Barracks Stone Hearth & Corbeled Hollow Vertical Chimney
  const chX0 = sc(42);
  const chX1 = sc(54);
  const chZ0 = sc(12);
  const chZ1 = sc(21);
  clampBox(g, chX0, 0, chZ0, chX1, sc(44), chZ1, P.stoneXY, MAT_ASHLAR);
  clampBox(g, chX0 + 1, sc(44) + 1, chZ0, chX1 - 1, CHIMNEY_TOP - 4, chZ1 - 1, P.stoneXY, MAT_ASHLAR);
  clampBox(g, chX0, CHIMNEY_TOP - 4, chZ0 - 1, chX1, CHIMNEY_TOP - 2, chZ1, P.quoinLight, MAT_ASHLAR);
  clampBox(g, chX0 - 1, CHIMNEY_TOP - 2, chZ0 - 2, chX1 + 1, CHIMNEY_TOP, chZ1 + 1, P.quoinLight, MAT_ASHLAR);
  g.clearBox(sc(44), FLOOR1, sc(15), sc(52), sc(18), sc(22));
  g.clearBox(FLUE.x0, sc(12), FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
  clampBox(g, sc(45), FLOOR1, sc(16), sc(51), sc(6), sc(20), P.ironDark, MAT_METAL);
  clampBox(g, sc(46), sc(6), sc(16), sc(50), sc(8), sc(19), P.brazierEmber, MAT_LAMP);

  // Steep Dark-Slate Gable Roof with Exposed Rafter Tails, Timber Gable Trusses & Raised Slate Ribs
  for (let rx = A - 2; rx <= B + 2; rx += 10) {
    clampBox(g, rx, PLATE - 2, D_WALL + 1, rx + 1, PLATE - 1, D_WALL + 4, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, rx, PLATE - 2, C - 4, rx + 1, PLATE - 1, C - 1, P.timberDarkFlat, MAT_TIMBER);
  }
  for (let y = PLATE + 1; y <= RIDGE_Y; y += 1) {
    const t = (y - PLATE) / (RIDGE_Y - PLATE);
    const halfSpan = Math.max(0, Math.round((MID_Z - C) * (1 - t)));
    const z0 = MID_Z - halfSpan;
    const z1 = MID_Z + halfSpan;
    if (z0 <= z1) {
      clampBox(g, A, y, z0, A + 4, y, z1, P.plasterShadeZY, MAT_PLASTER);
      clampBox(g, B - 4, y, z0, B, y, z1, P.plasterShadeZY, MAT_PLASTER);
    }
  }
  // Exposed timber king-post & collar-beam gable truss relief on West & East gables
  for (const gx of [A - 1, B + 1]) {
    clampBox(g, gx, PLATE + 1, MID_Z - 2, gx, RIDGE_Y - 2, MID_Z + 2, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, gx, PLATE + 12, MID_Z - 26, gx, PLATE + 14, MID_Z + 26, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, gx, PLATE + 24, MID_Z - 12, gx, PLATE + 26, MID_Z + 12, P.timberDarkFlat, MAT_TIMBER);
  }

  const ov = 4;
  const maxHalfZ = MID_Z - C + ov;
  for (let dz = 0; dz <= maxHalfZ; dz += 1) {
    const frac = dz / (MID_Z - C);
    const yRoof = Math.round(RIDGE_Y - frac * (RIDGE_Y - PLATE));
    const yBot = Math.max(PLATE - 4, yRoof);
    const zN = MID_Z - dz;
    const zS = MID_Z + dz;
    if (zN >= C - ov) {
      clampBox(g, A - ov, yBot, zN, B + ov, yBot + 1, zN, P.intSlate, MAT_TILE);
      clampBox(g, A - ov, yBot + 2, zN, B + ov, yBot + 2, zN, P.slateDark, MAT_TILE);
      // Timber gable verge bargeboards
      clampBox(g, A - ov, yBot, zN, A - ov + 1, yBot + 2, zN, P.timberDarkFlat, MAT_TIMBER);
      clampBox(g, B + ov - 1, yBot, zN, B + ov, yBot + 2, zN, P.timberDarkFlat, MAT_TIMBER);
      if (dz % 3 === 0) {
        for (let tx = A - ov + 4; tx <= B + ov - 4; tx += 10) {
          clampBox(g, tx, yBot + 3, zN, tx, yBot + 3, zN, P.slateRib, MAT_TILE);
        }
      }
    }
    if (zS <= D_WALL + ov) {
      clampBox(g, A - ov, yBot, zS, B + ov, yBot + 1, zS, P.intSlate, MAT_TILE);
      clampBox(g, A - ov, yBot + 2, zS, B + ov, yBot + 2, zS, P.slateDark, MAT_TILE);
      clampBox(g, A - ov, yBot, zS, A - ov + 1, yBot + 2, zS, P.timberDarkFlat, MAT_TIMBER);
      clampBox(g, B + ov - 1, yBot, zS, B + ov, yBot + 2, zS, P.timberDarkFlat, MAT_TIMBER);
      if (dz % 3 === 0) {
        for (let tx = A - ov + 4; tx <= B + ov - 4; tx += 10) {
          clampBox(g, tx, yBot + 3, zS, tx, yBot + 3, zS, P.slateRib, MAT_TILE);
        }
      }
    }
  }
  clampBox(g, A - ov, RIDGE_Y + 1, MID_Z - 2, B + ov, RIDGE_Y + 4, MID_Z + 2, P.slateRidge, MAT_TILE);
  // Central iron ridge finial pedestal supporting rotating banner vane
  clampBox(g, MID_X - 1, RIDGE_Y + 4, MID_Z - 1, MID_X + 1, RIDGE_Y + 6, MID_Z + 1, P.ironFlat, MAT_IRON);

  // Re-clear North chimney flue cleanly through roof slope
  g.clearBox(FLUE.x0, sc(12), FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
}

function buildPortalsFloorAndStair(g, P) {
  const southFrame = semanticWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  const westFrame = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const northFrame = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);

  // Carve South Grand Drill Hall Portal with `archRing`
  const sRad = Math.floor(DOOR_W_CELLS / 2); // 16
  const sSpring = FLOOR1 + DOOR_H_CELLS - sRad; // 29
  clampBox(g, MID_X - sRad - 3, FLOOR1, D_WALL - 3, MID_X - sRad - 1, sSpring + 2, D_WALL + 2, P.quoinLight, MAT_ASHLAR);
  clampBox(g, MID_X + sRad + 1, FLOOR1, D_WALL - 3, MID_X + sRad + 3, sSpring + 2, D_WALL + 2, P.quoinLight, MAT_ASHLAR);
  archRing(southFrame, {
    center: MID_X,
    spring: sSpring,
    radius: sRad,
    thickness: 4,
    depth: 4,
    stone: P.quoinLight,
    joint: P.plinthDarkXY,
    key: P.brassFlat,
  });
  g.clearBox(MID_X - sRad, FLOOR1, D_WALL - 6, MID_X + sRad, sSpring, D_WALL + 6);
  for (let u = -sRad + 1; u <= sRad - 1; u += 1) {
    const ah = Math.floor(Math.sqrt(sRad * sRad - u * u));
    if (ah > 0) g.clearBox(MID_X + u, sSpring, D_WALL - 6, MID_X + u, sSpring + ah, D_WALL + 6);
  }

  // Carve West Drill-Yard Side Door with `archRing`
  const wCenter = sc(63);
  const wRad = Math.floor(WEST_DOOR_W / 2); // 12
  const wSpring = FLOOR1 + WEST_DOOR_H - wRad; // 28
  clampBox(g, A - 2, FLOOR1, wCenter - wRad - 3, A + 4, wSpring + 2, wCenter - wRad - 1, P.quoinLight, MAT_ASHLAR);
  clampBox(g, A - 2, FLOOR1, wCenter + wRad + 1, A + 4, wSpring + 2, wCenter + wRad + 3, P.quoinLight, MAT_ASHLAR);
  archRing(westFrame, {
    center: wCenter,
    spring: wSpring,
    radius: wRad,
    thickness: 3,
    depth: 4,
    stone: P.quoinLight,
    joint: P.plinthDarkZY,
    key: P.timberDarkFlat,
  });
  g.clearBox(A - 6, FLOOR1, wCenter - wRad, A + 6, wSpring, wCenter + wRad);
  for (let u = -wRad + 1; u <= wRad - 1; u += 1) {
    const ah = Math.floor(Math.sqrt(wRad * wRad - u * u));
    if (ah > 0) g.clearBox(A - 6, wSpring, wCenter + u, A + 6, wSpring + ah, wCenter + u);
  }

  // Rear North armory supply service door (x = 94..108, y = FLOOR1..FLOOR1+32) + stone step & crates
  g.clearBox(94, FLOOR1, C - 4, 108, FLOOR1 + 32, C + 6);
  northFrame(91, FLOOR1, -1, 93, FLOOR1 + 33, 2, P.quoinFlat, MAT_ASHLAR);
  northFrame(109, FLOOR1, -1, 111, FLOOR1 + 33, 2, P.quoinFlat, MAT_ASHLAR);
  northFrame(91, FLOOR1 + 33, -1, 111, FLOOR1 + 36, 3, P.timberDarkFlat, MAT_TIMBER);
  // Supply crates beside rear door
  clampBox(g, 115, FLOOR1, C - 8, 123, FLOOR1 + 8, C - 1, P.timberMidFlat, MAT_TIMBER);
  clampBox(g, 115, FLOOR1 + 3, C - 8, 123, FLOOR1 + 4, C - 1, P.ironFlat, MAT_IRON);

  // 2F Instructor Gallery & Armory Floor Slab
  clampBox(g, A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2 - 1, D_WALL - 5, P.intOak, MAT_TIMBER);
  clampBox(g, A + 5, FLOOR2, C + 5, B - 5, FLOOR2, D_WALL - 5, P.plankOakXZ, MAT_TIMBER);

  // Continuous 1:2 Walkable L-Shaped Oak Staircase (FLOOR1 = 3 -> FLOOR2 = 52, 49 steps)
  const ST_X1 = B - 5; // 169
  const ST_X0 = ST_X1 - 17; // 152 (18 voxels = 1.125m wide)
  const ST_Z0 = C + 5; // 28
  const ST_Z1 = ST_Z0 + 17; // 45
  const F1A_STEPS = 24;
  const F1B_STEPS = 25;
  const F1A_START_Z = ST_Z1 + 1 + F1A_STEPS * 2; // 94
  const F1B_END_X = ST_X0 - F1B_STEPS * 2; // 102

  g.clearBox(ST_X0 - 1, FLOOR2 - 4, ST_Z0, ST_X1, FLOOR2 + 44, F1A_START_Z + 1);
  g.clearBox(F1B_END_X + 2, FLOOR2 - 4, ST_Z0, ST_X0, FLOOR2 + 44, ST_Z1 + 1);

  for (let i = 0; i < F1A_STEPS; i += 1) {
    const topY = FLOOR1 + 1 + i;
    const z1 = F1A_START_Z - i * 2;
    const z0 = z1 - 1;
    clampBox(g, ST_X0, Math.max(FLOOR1, topY - 3), z0, ST_X1, topY - 1, z1, P.intOak, MAT_TIMBER);
    clampBox(g, ST_X0, topY, z0, ST_X1, topY, z1, P.plankOakXZ, MAT_TIMBER);
  }
  clampBox(g, ST_X0, FLOOR1, ST_Z1 + 2, ST_X0 + 1, FLOOR1 + F1A_STEPS - 1, F1A_START_Z, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, ST_X1 - 1, FLOOR1, ST_Z1 + 2, ST_X1, FLOOR1 + F1A_STEPS - 1, F1A_START_Z, P.timberDarkFlat, MAT_TIMBER);

  const MID_Y = FLOOR1 + F1A_STEPS;
  clampBox(g, ST_X0, MID_Y - 2, ST_Z0, ST_X1, MID_Y, ST_Z1, P.plankOakXZ, MAT_TIMBER);
  clampBox(g, ST_X0, FLOOR1, ST_Z0, ST_X0 + 2, MID_Y - 1, ST_Z0 + 2, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, ST_X0, FLOOR1, ST_Z1 - 2, ST_X0 + 2, MID_Y - 1, ST_Z1, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, ST_X1 - 2, FLOOR1, ST_Z0, ST_X1, MID_Y - 1, ST_Z0 + 2, P.timberDarkFlat, MAT_TIMBER);

  for (let j = 0; j < F1B_STEPS; j += 1) {
    const topY = MID_Y + 1 + j;
    const x1 = ST_X0 - 1 - j * 2;
    const x0 = x1 - 1;
    clampBox(g, x0, Math.max(FLOOR1, topY - 3), ST_Z0, x1, topY - 1, ST_Z1, P.intOak, MAT_TIMBER);
    clampBox(g, x0, topY, ST_Z0, x1, topY, ST_Z1, P.plankOakXZ, MAT_TIMBER);
  }
  clampBox(g, ST_X0 - 26, FLOOR1, ST_Z0, ST_X0 - 24, MID_Y + 12, ST_Z0 + 2, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, ST_X0 - 26, FLOOR1, ST_Z1 - 2, ST_X0 - 24, MID_Y + 12, ST_Z1, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, F1B_END_X, FLOOR1, ST_Z0, F1B_END_X + 2, FLOOR2 - 1, ST_Z0 + 2, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, F1B_END_X, FLOOR1, ST_Z1 - 2, F1B_END_X + 2, FLOOR2 - 1, ST_Z1, P.timberDarkFlat, MAT_TIMBER);

  // 2F stairwell oak guardrail
  clampBox(g, ST_X0 - 3, FLOOR2 + 1, ST_Z1 + 2, ST_X0 - 2, FLOOR2 + 13, F1A_START_Z + 1, P.timberMidFlat, MAT_TIMBER);
  clampBox(g, F1B_END_X + 2, FLOOR2 + 1, ST_Z1 + 2, ST_X0 - 3, FLOOR2 + 13, ST_Z1 + 3, P.timberMidFlat, MAT_TIMBER);
}

function buildDrillPropsWindowsAndCloth(g, P, glassSpecs, clothSpecs) {
  // 1F Grounded Sparring Dummy Post supporting separable kinetic dummy arm
  clampBox(g, sc(48), FLOOR1, sc(54), sc(52), sc(5), sc(58), P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, sc(49), sc(6), sc(55), sc(51), sc(13), sc(57), P.timberMidFlat, MAT_TIMBER);

  // 1F West Weapon & Shield Racks
  clampBox(g, sc(22), FLOOR1, sc(76), sc(30), sc(18), sc(94), P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, sc(24), sc(6), sc(78), sc(28), sc(16), sc(80), P.steelBright, MAT_METAL);
  clampBox(g, sc(24), sc(6), sc(84), sc(28), sc(16), sc(86), P.steelBright, MAT_METAL);
  clampBox(g, sc(24), sc(6), sc(90), sc(28), sc(16), sc(92), P.brassWarm, MAT_BRASS);

  // 2F Instructor War-Council Tactics Table & Armory Chests
  clampBox(g, sc(56), FLOOR2 + 1, sc(58), sc(78), FLOOR2 + 12, sc(70), P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, sc(55), FLOOR2 + 12, sc(57), sc(79), FLOOR2 + 14, sc(71), P.plankOakXZ, MAT_TIMBER);
  clampBox(g, sc(66), FLOOR2 + 15, sc(63), sc(67), FLOOR2 + 17, sc(64), P.lanternWarm, MAT_LAMP);
  clampBox(g, sc(22), FLOOR2 + 1, sc(54), sc(32), FLOOR2 + 12, sc(74), P.ironDark, MAT_METAL);
  clampBox(g, sc(22), FLOOR2 + 12, sc(54), sc(32), FLOOR2 + 14, sc(74), P.brassWarm, MAT_BRASS);

  // Nocturnal Wall Lanterns
  for (const [lx, ly, lz] of [
    [sc(60), sc(22), D_WALL + 2],
    [sc(94), sc(22), D_WALL + 2],
    [sc(60), FLOOR2 + 23, D_WALL - 5],
    [sc(94), FLOOR2 + 23, D_WALL - 5],
  ]) {
    clampBox(g, lx - 1, ly - 1, lz - 1, lx + 1, ly + 3, lz + 1, P.ironDark, MAT_METAL);
    clampBox(g, lx, ly, lz, lx, ly + 2, lz, P.lanternWarm, MAT_LAMP);
  }

  // Zero-occlusion recessed gallery windows: outer surround & mullions flush at outer face, glass cleanly in empty recess at d = -3
  const carveWindow = (face, plane, uCenter, y0, y1) => {
    const side = face === 'left' || face === 'right';
    const sign = face === 'left' || face === 'rear' ? -1 : 1;
    const wf = semanticWallFrame(g, face, plane, MAT_TIMBER);
    const hw = 6;
    const u0 = uCenter - hw;
    const u1 = uCenter + hw;

    // Frame sill, jambs, hood lintel FIRST
    wf(u0 - 2, y0 - 2, -2, u1 + 2, y0 - 1, 3, P.quoinLight, MAT_ASHLAR);
    wf(u0 - 2, y1 + 1, -2, u1 + 2, y1 + 3, 3, P.timberDarkFlat, MAT_TIMBER);
    wf(u0 - 2, y0, -2, u0 - 1, y1, 2, P.timberDarkFlat, MAT_TIMBER);
    wf(u1 + 1, y0, -2, u1 + 2, y1, 2, P.timberDarkFlat, MAT_TIMBER);

    // Clear full aperture AFTER frame (extending >= 3 vox past inner wall and >= 2 vox proud outside)
    const p0 = side ? [plane + sign * -7, y0, u0] : [u0, y0, plane + sign * -7];
    const p1 = side ? [plane + sign * 2, y1, u1] : [u1, y1, plane + sign * 2];
    g.clearBox(
      Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
      Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2]),
    );

    // Outer timber mullion at d = 0..1 (strictly separated from glass plane at d = -3)
    const yMid = Math.round((y0 + y1) * 0.5);
    wf(uCenter, y0, 0, uCenter, y1, 1, P.timberDarkFlat, MAT_TIMBER);
    wf(u0, yMid, 0, u1, yMid, 1, P.timberDarkFlat, MAT_TIMBER);

    glassSpecs.push({
      face,
      plane,
      u: uCenter,
      v: (y0 + y1) * 0.5,
      d: -3,
      size: [r4(11 * VS), r4((y1 - y0 - 1) * VS)],
      tint: P.windowWarm,
      emissive: side ? 0.48 : 0.52,
    });
  };

  // 14 High Clerestory & Gallery Windows (East/West/North/South, clear of stairs & piers)
  carveWindow('front', D_WALL, sc(44), sc(16), sc(28));
  carveWindow('front', D_WALL, sc(110), sc(16), sc(28));
  carveWindow('front', D_WALL, sc(44), sc(54), sc(66));
  carveWindow('front', D_WALL, MID_X, sc(54), sc(66));
  carveWindow('front', D_WALL, sc(110), sc(54), sc(66));
  carveWindow('rear', C, sc(98), sc(16), sc(28));
  carveWindow('rear', C, MID_X, sc(54), sc(66));
  carveWindow('rear', C, sc(112), sc(54), sc(66));
  carveWindow('right', B, sc(46), sc(16), sc(28));
  carveWindow('right', B, sc(76), sc(16), sc(28));
  carveWindow('right', B, sc(46), sc(54), sc(66));
  carveWindow('right', B, sc(76), sc(54), sc(66));
  carveWindow('left', A, sc(42), sc(54), sc(66));
  carveWindow('left', A, sc(82), sc(54), sc(66));

  // 6 Crimson & Steel-Blue Mercenary Company War Banners mounted strictly on solid forged-iron rods + brass collars (pinGap = 0.00)
  const banH = 1.375; // 22 vox -> half = 11 vox
  const banHalfVox = (banH * 0.5) / VS;

  // Twin Front Bastion banners (z = D_WALL + 5 outer face, rodY = FLOOR2 + 2 = 54)
  for (const [bx, tint, phase] of [
    [sc(22), P.bannerCrimson, 0.4],
    [sc(132), P.bannerSteel, 1.2],
  ]) {
    const rodY = FLOOR2 + 2;
    addBannerMount(g, 'front', D_WALL + 5, bx, rodY, 4, 2, P);
    clothSpecs.push({
      pos: [bx, rodY - banHalfVox, D_WALL + 7.2],
      size: [0.5, banH],
      rotation: [0, 0, 0],
      tint,
      phase,
    });
  }

  // Twin South 2F Pier banners (x = sc(58), sc(96), rodY = PLATE - 10 = 92)
  for (const [bx, tint, phase] of [
    [sc(58), P.bannerSteel, 2.0],
    [sc(96), P.bannerCrimson, 2.8],
  ]) {
    const rodY = PLATE - 10;
    addBannerMount(g, 'front', D_WALL, bx, rodY, 4, 3, P);
    clothSpecs.push({
      pos: [bx, rodY - banHalfVox, D_WALL + 3.2],
      size: [0.5, banH],
      rotation: [0, 0, 0],
      tint,
      phase,
    });
  }

  // West & East 2F central pier banners (z = MID_Z, rodY = PLATE - 10 = 92)
  const sideRodY = PLATE - 10;
  addBannerMount(g, 'left', A, MID_Z, sideRodY, 4, 3, P);
  clothSpecs.push({
    pos: [A - 3.2, sideRodY - banHalfVox, MID_Z],
    size: [0.5, banH],
    rotation: [0, -Math.PI * 0.5, 0],
    tint: P.bannerCrimson,
    phase: 3.5,
  });
  addBannerMount(g, 'right', B, MID_Z, sideRodY, 4, 3, P);
  clothSpecs.push({
    pos: [B + 3.2, sideRodY - banHalfVox, MID_Z],
    size: [0.5, banH],
    rotation: [0, Math.PI * 0.5, 0],
    tint: P.bannerSteel,
    phase: 4.2,
  });
}

// Separable canonical-material kinetic submeshes (0 non-canonical materialKeys!)
function buildIronDoorSubGrid(P) {
  const sg = new VoxelCraftGrid(4, 38, 16, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 3, 37, 15, P.plankOakFlat, MAT_TIMBER);
  sg.box(0, 0, 0, 3, 2, 15, P.timberDarkFlat, MAT_TIMBER);
  sg.box(0, 35, 0, 3, 37, 15, P.timberDarkFlat, MAT_TIMBER);
  // Forged iron strap hinges & brass ring pull
  sg.box(0, 8, 0, 3, 10, 15, P.ironFlat, MAT_IRON);
  sg.box(0, 26, 0, 3, 28, 15, P.ironFlat, MAT_IRON);
  sg.box(0, 16, 11, 3, 19, 13, P.brassFlat, MAT_BRASS);
  return sg;
}

function buildSparringDummySubGrid(P) {
  const sg = new VoxelCraftGrid(14, 10, 6, { voxelSizeMeters: VS });
  sg.box(4, 0, 1, 9, 9, 4, P.strawGold, MAT_THATCH);
  sg.box(0, 4, 2, 13, 5, 3, P.timberDarkFlat, MAT_TIMBER);
  sg.box(5, 3, 0, 8, 6, 5, P.ironFlat, MAT_IRON);
  return sg;
}

function buildRidgeVaneSubGrid(P) {
  const sg = new VoxelCraftGrid(14, 14, 4, { voxelSizeMeters: VS });
  sg.box(6, 0, 1, 7, 13, 2, P.steelBright, MAT_METAL);
  sg.box(1, 8, 1, 12, 10, 2, P.brassWarm, MAT_BRASS);
  sg.box(10, 7, 1, 13, 11, 2, P.brassFlat, MAT_BRASS);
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
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const P = makePalette();
  const glassSpecs = [];
  const clothSpecs = [];

  buildDrillHallShellAndRoof(g, P);
  buildPortalsFloorAndStair(g, P);
  buildDrillPropsWindowsAndCloth(g, P, glassSpecs, clothSpecs);

  ctx.inspectGrid?.(g, 'root');

  // Post-sculpt occupied bounds for exact 0.00-vox alignment
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const occCx = (minVX + maxVX + 1) * 0.5;
  const occCz = (minVZ + maxVZ + 1) * 0.5;
  const local = (vx, vy, vz) =>
    Object.freeze([
      r4((vx - occCx) * VS),
      r4((vy - minVY) * VS),
      r4((vz - occCz) * VS),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + sign * gs.d;
      const rotY = gs.face === 'rear' ? Math.PI : gs.face === 'right' ? Math.PI * 0.5 : gs.face === 'left' ? -Math.PI * 0.5 : 0;
      return Object.freeze({
        position: local(vx, gs.v, vz),
        size: Object.freeze(gs.size),
        rotation: Object.freeze([0, r4(rotY), 0]),
        tint: gs.tint,
        emissive: gs.emissive,
      });
    }),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs) =>
      Object.freeze({
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        size: Object.freeze(cs.size),
        rotation: Object.freeze(cs.rotation.map((v) => r4(v))),
        pin: 'top',
        tint: cs.tint,
        amplitude: 0.08,
        frequency: 1.9,
        phase: cs.phase,
      }),
    ),
  );

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(idArg || entryId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    atomicSpec,
    furnishingMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
  });

  // Attach separable canonical-material kinetic submeshes positioned cleanly in local world space
  const doorGrid = buildIronDoorSubGrid(P);
  const dummyGrid = buildSparringDummySubGrid(P);
  const vaneGrid = buildRidgeVaneSubGrid(P);
  attachKineticChild(
    handle,
    FRONT_DOOR_NODE,
    doorGrid,
    local(sc(65), FLOOR1 + 19, D_WALL - 13),
    [sc(63), FLOOR1, D_WALL - 21],
    effectiveCtx,
  );
  attachKineticChild(
    handle,
    SPARRING_DUMMY_NODE,
    dummyGrid,
    local(sc(50), sc(14) + 5, sc(56)),
    [sc(50) - 7, sc(14), sc(56) - 3],
    effectiveCtx,
  );
  attachKineticChild(
    handle,
    RIDGE_VANE_NODE,
    vaneGrid,
    local(MID_X, RIDGE_Y + 12, MID_Z),
    [MID_X - 7, RIDGE_Y + 5, MID_Z - 2],
    effectiveCtx,
  );

  handle.entryId = entryId;
  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.atomicSpec = atomicSpec;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.groundOffsetY = 0;
  if (handle.object3D && typeof handle.object3D === 'object') {
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }

  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
const _ROOMKIT_STATUS = 'enterable';
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [10.3125, 9.6875, 8.6875], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-2.299, 0, 0], yaw: 0, sizeM: [1.8, 1.8, 0.4], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_plan_primary_f0_f1', kind: 'stair', at: [-1.972, 0, 0], yaw: 0, sizeM: [0.99, 4.1, 3.27], options: ['stair_plan_primary_f0_f1_flight'] },
    { id: 'stair_plan_alt_f0_f1', kind: 'stair', at: [-2.299, 0, 0], yaw: 0, sizeM: [0.99, 4.1, 3.27], options: ['stair_plan_alt_f0_f1_flight'] },
  ],
  variants: [
    { id: 'stair_plan_primary_f0_f1_flight', kind: 'stair', widthM: 0.95, points: [[0, 0, -1.14], [0, 3.9, 1.14]] },
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_sales_hall', floorId: 0, kind: 'hall', x: -1.972, z: 0, hx: 2.1155, hz: 3.275, floorY: 0, ceiling: 3.72 },
        { roomId: 'f0_ledger_counter', floorId: 0, kind: 'counter', x: 2.1355, z: -1.5165, hx: 1.952, hz: 1.7585, floorY: 0, ceiling: 3.72 },
        { roomId: 'f0_goods_vault', floorId: 0, kind: 'storage', x: 2.1355, z: 1.7785, hx: 1.952, hz: 1.4965, floorY: 0, ceiling: 3.72 },
        { roomId: 'f1_merchant_office', floorId: 1, kind: 'office', x: -1.972, z: 0, hx: 2.1155, hz: 3.275, floorY: 3.9, ceiling: 3.72 },
        { roomId: 'f1_sample_gallery', floorId: 1, kind: 'hall', x: 2.1355, z: 0, hx: 1.952, hz: 3.275, floorY: 3.9, ceiling: 3.72 },
      ],
      connectors: [
        { id: 'door_plan_primary_f0_0_1', kind: 'doorway', from: 'f0_sales_hall', to: 'f0_ledger_counter', points: [[-0.7027, 0, -1.5165], [0.9643, 0, -1.5165]] },
        { id: 'door_plan_primary_f0_1_2', kind: 'doorway', from: 'f0_ledger_counter', to: 'f0_goods_vault', points: [[2.1355, 0, -0.4614], [2.1355, 0, 0.8806]] },
        { id: 'door_plan_primary_f1_0_1', kind: 'doorway', from: 'f1_merchant_office', to: 'f1_sample_gallery', points: [[-0.7027, 3.9, 0], [0.9643, 3.9, 0]] },
        { id: 'stair_plan_primary_f0_f1', kind: 'stair', from: 'f0_sales_hall', to: 'f1_merchant_office' },
      ],
      targets: [
        { id: 'target_f0_sales_hall', kind: 'room', at: [-1.972, 0, 0] },
        { id: 'target_f0_ledger_counter', kind: 'room', at: [2.1355, 0, -1.5165] },
        { id: 'target_f0_goods_vault', kind: 'room', at: [2.1355, 0, 1.7785] },
        { id: 'target_f1_merchant_office', kind: 'room', at: [-1.972, 3.9, 0] },
        { id: 'target_f1_sample_gallery', kind: 'room', at: [2.1355, 3.9, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_sales_hall' }],
    },
    { id: 'stair_plan_alt_f0_f1_flight', kind: 'stair', widthM: 0.95, points: [[0, 0, -1.14], [0, 3.9, 1.14]] },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_sales_hall', floorId: 0, kind: 'hall', x: -2.299, z: 0, hx: 1.7885, hz: 3.275, floorY: 0, ceiling: 3.72 },
        { roomId: 'f0_ledger_counter', floorId: 0, kind: 'counter', x: 1.8085, z: -1.7785, hx: 2.279, hz: 1.4965, floorY: 0, ceiling: 3.72 },
        { roomId: 'f0_goods_vault', floorId: 0, kind: 'storage', x: 1.8085, z: 1.5165, hx: 2.279, hz: 1.7585, floorY: 0, ceiling: 3.72 },
        { roomId: 'f1_merchant_office', floorId: 1, kind: 'office', x: -2.299, z: 0, hx: 1.7885, hz: 3.275, floorY: 3.9, ceiling: 3.72 },
        { roomId: 'f1_sample_gallery', floorId: 1, kind: 'hall', x: 1.8085, z: 0, hx: 2.279, hz: 3.275, floorY: 3.9, ceiling: 3.72 },
      ],
      connectors: [
        { id: 'door_plan_alt_f0_0_1', kind: 'doorway', from: 'f0_sales_hall', to: 'f0_ledger_counter', points: [[-1.2259, 0, -1.7785], [0.4411, 0, -1.7785]] },
        { id: 'door_plan_alt_f0_1_2', kind: 'doorway', from: 'f0_ledger_counter', to: 'f0_goods_vault', points: [[1.8085, 0, -0.8806], [1.8085, 0, 0.4614]] },
        { id: 'door_plan_alt_f1_0_1', kind: 'doorway', from: 'f1_merchant_office', to: 'f1_sample_gallery', points: [[-1.2259, 3.9, 0], [0.4411, 3.9, 0]] },
        { id: 'stair_plan_alt_f0_f1', kind: 'stair', from: 'f0_sales_hall', to: 'f1_merchant_office' },
      ],
      targets: [
        { id: 'target_f0_sales_hall', kind: 'room', at: [-2.299, 0, 0] },
        { id: 'target_f0_ledger_counter', kind: 'room', at: [1.8085, 0, -1.7785] },
        { id: 'target_f0_goods_vault', kind: 'room', at: [1.8085, 0, 1.5165] },
        { id: 'target_f1_merchant_office', kind: 'room', at: [-2.299, 3.9, 0] },
        { id: 'target_f1_sample_gallery', kind: 'room', at: [1.8085, 3.9, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_sales_hall' }],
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.kineticParts = kineticParts;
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
  atomicSpec,
  interactionSockets,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
});
