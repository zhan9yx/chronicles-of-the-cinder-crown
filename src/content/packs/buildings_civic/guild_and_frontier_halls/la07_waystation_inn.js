/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/la07_waystation_inn.js
 * Unified Single Gold Version (Batch L2-Arch #45) — Ironthorn Frontier Coaching Landmark:
 * `c6_guild_stabled_waystation_inn` (马厩驿馆 / Stabled Waystation Inn).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero non-canonical keys (`stone`, `ashlar`, `plaster`,
 *   `timber`, `tile`, `thatch`, `fabric`, `foliage`, `iron`, `forged_metal`, `brass`,
 *   `emissive_lamp` — zero `emissive_glass` / `emissive_glow`).
 * - Flush-grounded fieldstone plinth & cobblestone forecourt (`minY = 0`, `GRADE = 8`),
 *   two-story half-timbered ochre-plaster coaching inn with arched main tavern portal, cozy
 *   cantilevered 2F guest balcony over timber-pillared porch, rear firewood shelter & grand
 *   tavern hearth with true continuous hollow chimney flue (`y = 16..149`), and attached East
 *   timber-framed horse stable & hayloft wing with 3 stalls, hay mangers, saddle-rack lean-to,
 *   and hitching rail.
 * - Dry closed-shell granite horse-watering trough (`stable_horse_trough`, `0` static water
 *   voxels, `fluidContainers[]` + `fluidSources[]`) with timber-and-iron pump & brass spout.
 * - Three real separable canonical kinetic submeshes (`stable_hayloft_pulley` `rotate`,
 *   `waystation_signboard` `oscillate`, `inn_tavern_door` `actuator`) with exact integer voxel
 *   offsets to `ctx.inspectGrid` and single `root` capture.
 * - 21 unobstructed mullioned `glassPanes` including 3 pitched roof dormers (`0` occluded glass,
 *   `+0.5` offset on all 4 faces), 4 frontier coaching banners (`RGB <= 0xf0`, `kind: 'bunting'`,
 *   `1x1x1` brass pin rings, `0.00` pin gap, `0/0/0` sanitizer).
 * - Reconciled 13-socket/13-port union (`la07 + p4s2`, `storageProfile.slots === 42` matching
 *   `12 + 30`), 2-arg `_buildRoomKitBase(idArg, ctx)` (`lod1Verts < lod0Verts`), enterable
 *   `roomKit`, and frozen 10-field pure-data `frontageSpec`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c6_guild_stabled_waystation_inn';
export const entryId = id;

const VOXEL_M = 1 / 16; // 0.0625m
const DIM_X = 240;
const DIM_Y = 156;
const DIM_Z = 152;

const PLINTH_X0 = 4;
const PLINTH_X1 = 235;
const PLINTH_Z0 = 4;
const PLINTH_Z1 = 147;
const ORIGIN_X = (PLINTH_X0 + PLINTH_X1 + 1) * 0.5; // 120.0
const ORIGIN_Z = (PLINTH_Z0 + PLINTH_Z1 + 1) * 0.5; // 76.0

const GRADE = 8;
const FLOOR2_Y = 66;
const PLATE = 112;

const INN_X0 = 12;
const INN_X1 = 154;
const INN_Z0 = 16;
const INN_Z1 = 126;
const INN_CX = 77;
const INN_CZ = 71;

const STABLE_X0 = 154;
const STABLE_X1 = 228;
const STABLE_Z0 = 22;
const STABLE_Z1 = 122;
const STABLE_LOFT_Y = 62;
const STABLE_PLATE = 104;
const STABLE_CX = 191;

const CHIMNEY_X = 82;
const CHIMNEY_Z = 15;
const CHIMNEY_TOP_Y = 149;

// Separable kinetic submesh nodes & exact integer root voxel offsets
const PULLEY_NODE = 'stable_hayloft_pulley';
const SIGN_NODE = 'waystation_signboard';
const DOOR_NODE = 'inn_tavern_door';

const PULLEY_VOX_OFFSET = Object.freeze([STABLE_CX - 2, 92, STABLE_Z1 + 10]); // 5 x 10 x 10 under hoist boom
const SIGN_VOX_OFFSET = Object.freeze([105, 40, 144]); // 3 x 11 x 7 hanging from East porch post bracket
const DOOR_VOX_OFFSET = Object.freeze([56, GRADE + 1, INN_Z1 - 12]); // 3 x 44 x 10 swung at West tavern jamb

// Canonical semantic material keys
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_THATCH = 'thatch';
const MAT_FABRIC = 'fabric';
const MAT_FOLIAGE = 'foliage';
const MAT_IRON = 'iron';
const MAT_METAL = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const r4 = (n) => Number(n.toFixed(4));
const refX = (x) => r4((x - ORIGIN_X) * VOXEL_M);
const refY = (y) => r4(y * VOXEL_M);
const refZ = (z) => r4((z - ORIGIN_Z) * VOXEL_M);
const refPos = (x, y, z) => Object.freeze([refX(x), refY(y), refZ(z)]);

export const facadePlan = Object.freeze({
  a: INN_X0,
  b: STABLE_X1,
  c: INN_Z0,
  d: INN_Z1,
  mid: INN_CX,
  midZ: INN_CZ,
  grade: GRADE,
  floor2: FLOOR2_Y,
  plate: PLATE,
  stories: 2,
  voxelSizeMeters: VOXEL_M,
  dimensionsVoxels: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
});

// Blueprint 402B: pure-data dry closed-shell horse-watering trough (ZERO static water voxels!)
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'stable_horse_trough',
    closedShell: true,
    initialMass: 0,
    capacityL: 1143,
    spillRimY: refY(19),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'stable_horse_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: refX(181), y: refY(19), z: refZ(132) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.325,
      }),
      Object.freeze({
        id: 'stable_horse_trough_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: refX(169), y: refY(23), z: refZ(132) }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'stable_horse_trough_source',
    kind: 'spout_inlet',
    flowRateLs: 1.5,
    localPos: Object.freeze({ x: refX(169.5), y: refY(23), z: refZ(132) }),
    normal: Object.freeze({ x: 0, y: -1, z: 0 }),
    radiusM: 0.15,
  }),
]);

const PULLEY_PIVOT = refPos(STABLE_CX + 0.5, 97, STABLE_Z1 + 15);
const SIGN_PIVOT = refPos(106.5, 51, 147.5);
const DOOR_PIVOT = refPos(57.5, GRADE + 1, INN_Z1 - 3);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: PULLEY_NODE,
    kind: 'stable_hoist_pulley',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: PULLEY_PIVOT,
    speed: 0.45,
  }),
  Object.freeze({
    node: SIGN_NODE,
    kind: 'hanging_waystation_sign',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: SIGN_PIVOT,
    speed: 0.8,
    amplitude: 0.14,
  }),
  Object.freeze({
    node: DOOR_NODE,
    kind: 'inn_oak_front_door',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: DOOR_PIVOT,
    amplitude: 1.45,
  }),
]);

const F1_M = refY(GRADE);
const F2_M = refY(FLOOR2_Y);

function makeSocket(sid, role, ax, ay, az, cx, cy, cz, ex, ey, ez, part) {
  const rec = {
    id: sid,
    role,
    approachLocal: Object.freeze({ position: Object.freeze({ x: ax, y: ay, z: az }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: cx, y: cy, z: cz }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: ex, y: ey, z: ez }) }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

export const interactionSockets = Object.freeze([
  // LA07 canonical sockets
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(INN_CX), y: F1_M, z: refZ(146) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(INN_CX), y: F1_M, z: refZ(INN_Z1) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(INN_CX), y: F1_M, z: refZ(116) }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(CHIMNEY_X), y: F1_M, z: refZ(46) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(CHIMNEY_X), y: 1.0, z: refZ(34) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(CHIMNEY_X), y: F1_M, z: refZ(50) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_service_counter',
    kind: 'counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(48), y: F1_M, z: refZ(60) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(40), y: 1.1, z: refZ(60) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(52), y: F1_M, z: refZ(60) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(108), y: F2_M, z: refZ(56) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(108), y: F2_M + 0.5, z: refZ(44) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(108), y: F2_M, z: refZ(60) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(CHIMNEY_X), y: F1_M, z: refZ(42) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(CHIMNEY_X), y: 1.4, z: refZ(28) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(CHIMNEY_X), y: F1_M, z: refZ(46) }), yaw: 3.1416 }),
  }),
  // P4S2 reconciled sockets (strict part -> control symmetry)
  makeSocket('socket_inn_main_portal', 'door', refX(INN_CX), F1_M, refZ(146), refX(INN_CX), F1_M, refZ(INN_Z1), refX(INN_CX), F1_M, refZ(116)),
  makeSocket('socket_stable_carriage_entry', 'door', refX(STABLE_CX), F1_M, refZ(142), refX(STABLE_CX), F1_M, refZ(STABLE_Z1), refX(STABLE_CX), F1_M, refZ(110)),
  makeSocket('socket_tavern_hearth_kitchen', 'station', refX(CHIMNEY_X), F1_M, refZ(46), refX(CHIMNEY_X), 1.0, refZ(34), refX(CHIMNEY_X), F1_M, refZ(50)),
  makeSocket('socket_innkeeper_bar_counter', 'counter', refX(48), F1_M, refZ(60), refX(40), 1.1, refZ(60), refX(52), F1_M, refZ(60)),
  makeSocket('socket_stable_horse_trough', 'water', refX(181), F1_M, refZ(144), refX(181), refY(19), refZ(132), refX(181), F1_M, refZ(146)),
  makeSocket('socket_waystation_supply_vault', 'storage', refX(42), F2_M, refZ(54), refX(36), F2_M + 0.5, refZ(44), refX(46), F2_M, refZ(56)),
  makeSocket('socket_stable_pulley_control', 'control', refX(STABLE_CX), F1_M, refZ(138), PULLEY_PIVOT[0], PULLEY_PIVOT[1], PULLEY_PIVOT[2], refX(STABLE_CX), F1_M, refZ(140), PULLEY_NODE),
  makeSocket('socket_inn_door_control', 'control', refX(54), F1_M, refZ(134), DOOR_PIVOT[0], DOOR_PIVOT[1] + 1.0, DOOR_PIVOT[2], refX(52), F1_M, refZ(136), DOOR_NODE),
]);

// Multi-Storage-Port Union Sum Law (Skill 24 v1.8): 12 + 30 = 42
export const furnishingMeta = Object.freeze({
  buildingRole: 'guild_stabled_waystation_inn',
  storageProfile: Object.freeze({
    kind: 'waystation_luggage_and_supply_vault',
    slots: 42,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: refPos(INN_CX, GRADE, INN_Z1) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', domain: 'cooking', socket: 'sock_primary_work_station', at: refPos(CHIMNEY_X, 16, 34) }),
    Object.freeze({ id: 'service_counter', kind: 'counter', socket: 'sock_service_counter', at: refPos(40, 18, 60) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', accepts: Object.freeze(['goods', 'supplies']), slots: 12, socket: 'sock_supply_storage_chest', at: refPos(108, FLOOR2_Y + 8, 44) }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: refPos(CHIMNEY_X, 22, 28) }),
    Object.freeze({ id: 'door_inn_main_portal', kind: 'door', socket: 'socket_inn_main_portal', at: refPos(INN_CX, GRADE, INN_Z1) }),
    Object.freeze({ id: 'door_stable_carriage_entry', kind: 'door', socket: 'socket_stable_carriage_entry', at: refPos(STABLE_CX, GRADE, STABLE_Z1) }),
    Object.freeze({ id: 'station_tavern_hearth_kitchen', kind: 'station', domain: 'cooking', socket: 'socket_tavern_hearth_kitchen', at: refPos(CHIMNEY_X, 16, 34) }),
    Object.freeze({ id: 'counter_innkeeper_bar', kind: 'counter', socket: 'socket_innkeeper_bar_counter', at: refPos(40, 18, 60) }),
    Object.freeze({ id: 'water_stable_horse_trough', kind: 'water', socket: 'socket_stable_horse_trough', at: refPos(181, 19, 132) }),
    Object.freeze({ id: 'storage_waystation_supply_vault', kind: 'storage', slots: 30, accepts: Object.freeze(['ration', 'beverage', 'luggage', 'feed', 'lantern']), socket: 'socket_waystation_supply_vault', at: refPos(36, FLOOR2_Y + 8, 44) }),
    Object.freeze({ id: 'control_stable_hayloft_pulley', kind: 'control', node: PULLEY_NODE, socket: 'socket_stable_pulley_control', at: PULLEY_PIVOT }),
    Object.freeze({ id: 'control_inn_tavern_door', kind: 'control', node: DOOR_NODE, socket: 'socket_inn_door_control', at: DOOR_PIVOT }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 14.5,
  depthM: 9.0,
  storeyHeightsM: Object.freeze([r4((FLOOR2_Y - GRADE) * VOXEL_M), r4((PLATE - FLOOR2_Y) * VOXEL_M)]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.125,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'coaching_inn_porch_balcony_and_stable_yard_frontage',
      planeCoordM: 4.5,
      normal: Object.freeze([0, 0, 1]),
      spanM: 14.5,
      flushFace: false,
      cornerType: 'ironthorn_fieldstone_half_timber',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'tavern_hearth_chimney_and_firewood_shelter_elevation',
      planeCoordM: -4.5,
      normal: Object.freeze([0, 0, -1]),
      spanM: 14.5,
      flushFace: false,
      cornerType: 'ironthorn_fieldstone_half_timber',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_buttressed_cellar_barrel_rack_elevation',
      planeCoordM: -7.25,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.0,
      flushFace: false,
      cornerType: 'ironthorn_fieldstone_half_timber',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_stable_saddle_rack_lean_to_elevation',
      planeCoordM: 7.25,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.0,
      flushFace: false,
      cornerType: 'ironthorn_fieldstone_half_timber',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'main_tavern_portal',
      at: refPos(INN_CX, GRADE, INN_Z1),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(43 * VOXEL_M),
      clearHeightM: r4(54 * VOXEL_M),
      thresholdY: F1_M,
    }),
    Object.freeze({
      socketId: 'socket_stable_carriage_entry',
      portId: 'door_stable_carriage_entry',
      role: 'stable_carriage_entry',
      at: refPos(STABLE_CX, GRADE, STABLE_Z1),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(45 * VOXEL_M),
      clearHeightM: r4(48 * VOXEL_M),
      thresholdY: F1_M,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_stabled_waystation_inn',
      minX: -7.25,
      maxX: 7.25,
      minZ: -4.5,
      maxZ: 4.5,
      baseY: 0,
      topY: F1_M,
      profile: 'flush_grounded_fieldstone_cobble_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'inn_fieldstone_dado_1f',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ironthorn_fieldstone',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0, refY(24)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'inn_ochre_half_timber_upper',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ironthorn_ochre_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([refY(24), refY(PLATE)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_porch_lantern_west', kind: 'coach_lantern', at: refPos(48, 44, 147), normal: Object.freeze([0, 0, 1]), clearanceM: 2.25 }),
    Object.freeze({ id: 'fix_porch_lantern_east', kind: 'coach_lantern', at: refPos(106, 44, 147), normal: Object.freeze([0, 0, 1]), clearanceM: 2.25 }),
    Object.freeze({ id: 'fix_stable_lantern_west', kind: 'coach_lantern', at: refPos(165, 46, STABLE_Z1 + 5), normal: Object.freeze([0, 0, 1]), clearanceM: 2.375 }),
    Object.freeze({ id: 'fix_stable_lantern_east', kind: 'coach_lantern', at: refPos(217, 46, STABLE_Z1 + 5), normal: Object.freeze([0, 0, 1]), clearanceM: 2.375 }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  walkable: true,
  storyHeightsMeters: Object.freeze([
    r4((FLOOR2_Y - GRADE) * VOXEL_M),
    r4((PLATE - FLOOR2_Y) * VOXEL_M),
  ]),
  rooms: Object.freeze([
    Object.freeze({ id: 'ground_tavern_common_room', name: '一层驿馆暖炉大堂', floor: 0, boundsVoxels: Object.freeze({ x0: 18, y0: 9, z0: 22, x1: 148, y1: 61, z1: 120 }) }),
    Object.freeze({ id: 'east_horse_stable_wing', name: '东翼木构马厩与马槽', floor: 0, boundsVoxels: Object.freeze({ x0: 158, y0: 9, z0: 27, x1: 223, y1: 58, z1: 118 }) }),
    Object.freeze({ id: 'upper_guest_corridor_and_chambers', name: '二层旅人客房长廊与客房', floor: 1, boundsVoxels: Object.freeze({ x0: 18, y0: 66, z0: 22, x1: 148, y1: 111, z1: 120 }) }),
    Object.freeze({ id: 'upper_guest_balcony', name: '二层挑出旅人观景木阳台', floor: 1, boundsVoxels: Object.freeze({ x0: 20, y0: 66, z0: 127, x1: 146, y1: 108, z1: 142 }) }),
    Object.freeze({ id: 'east_stable_hayloft', name: '马厩上层干草阁楼', floor: 1, boundsVoxels: Object.freeze({ x0: 158, y0: 63, z0: 27, x1: 223, y1: 106, z1: 118 }) }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'tavern_guest_staircase',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 128, y0: 9, z0: 30, x1: 147, y1: 66, z1: 92 }),
      direction: '-z',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({ id: 'main_tavern_portal', face: 'front', floor: 0, clearWidthMeters: r4(43 * VOXEL_M), clearHeightMeters: r4(54 * VOXEL_M), boundsVoxels: Object.freeze({ x0: 56, y0: 9, z0: 120, x1: 98, y1: 62, z1: 129 }) }),
    Object.freeze({ id: 'stable_carriage_entry', face: 'front', floor: 0, clearWidthMeters: r4(45 * VOXEL_M), clearHeightMeters: r4(48 * VOXEL_M), boundsVoxels: Object.freeze({ x0: 169, y0: 9, z0: 118, x1: 213, y1: 56, z1: 125 }) }),
    Object.freeze({ id: 'tavern_to_stable_passage', face: 'interior', floor: 0, clearWidthMeters: r4(21 * VOXEL_M), clearHeightMeters: r4(38 * VOXEL_M), boundsVoxels: Object.freeze({ x0: 150, y0: 9, z0: 92, x1: 158, y1: 46, z1: 112 }) }),
    Object.freeze({ id: 'upper_balcony_door', face: 'front', floor: 1, clearWidthMeters: r4(23 * VOXEL_M), clearHeightMeters: r4(35 * VOXEL_M), boundsVoxels: Object.freeze({ x0: 66, y0: 67, z0: 120, x1: 88, y1: 101, z1: 129 }) }),
    Object.freeze({ id: 'hayloft_hoist_door', face: 'front', floor: 1, clearWidthMeters: r4(27 * VOXEL_M), clearHeightMeters: r4(31 * VOXEL_M), boundsVoxels: Object.freeze({ x0: 178, y0: 65, z0: 118, x1: 204, y1: 95, z1: 125 }) }),
    Object.freeze({ id: 'rear_kitchen_service_door', face: 'rear', floor: 0, clearWidthMeters: r4(21 * VOXEL_M), clearHeightMeters: r4(38 * VOXEL_M), boundsVoxels: Object.freeze({ x0: 114, y0: 9, z0: 13, x1: 134, y1: 46, z1: 22 }) }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'stable_yard_watering_trough',
      kind: 'horse_watering_trough',
      dryCarved: true,
      bedY: refY(10),
      lipY: refY(19),
      surfaceY: refY(17.2),
      boundsVoxels: Object.freeze({ x0: 169, y0: 11, z0: 129, x1: 193, y1: 18, z1: 135 }),
      min: refPos(169, 11, 129),
      max: refPos(194, 19, 136),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'grand_hearth_chimney_flue',
      boundsVoxels: Object.freeze({ x0: 79, y0: 16, z0: 12, x1: 85, y1: CHIMNEY_TOP_Y, z1: 18 }),
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '马厩驿馆',
  nameEn: 'Stabled Waystation Inn',
  category: 'building',
  baseClass: 'LeasablePremisesArchetypeBase',
  premisesCategory: 'roadside_coaching_inn',
  weeklyRentGp: 96,
  landlordNpcId: 'npc_steppe_waystation_master',
  polityId: 'neutral_steppe_nomad_khanate',
  stories: 2,
  footprintW: 14.5,
  footprintD: 9.0,
  wallHeightM: r4(PLATE * VOXEL_M),
  totalHeightM: r4((CHIMNEY_TOP_Y + 1) * VOXEL_M),
  doorClearWidthM: r4(43 * VOXEL_M),
  doorClearHeightM: r4(54 * VOXEL_M),
  voxelSizeMeters: VOXEL_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['buildings_civic', 'stables', 'waystation', 'inn', 'leasable']),
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  voxelSizeMeters: VOXEL_M,
  stories: 2,
  frontageSpec,
});

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0.5, 0], yaw: 0, sizeM: [14.5, 9.5, 9.0], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-3.0, 0.5, 0], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_plan_primary_f0_f1', kind: 'stair', at: [0.1, 0.5, -1.0], yaw: 0, sizeM: [0.99, 3.625, 3.27], options: ['stair_plan_primary_f0_f1_flight'] },
    { id: 'stair_plan_alt_f0_f1', kind: 'stair', at: [-0.6, 0.5, -1.0], yaw: 0, sizeM: [0.99, 3.625, 3.27], options: ['stair_plan_alt_f0_f1_flight'] },
  ],
  variants: [
    { id: 'stair_plan_primary_f0_f1_flight', kind: 'stair', widthM: 0.95, points: [[0, 0, 1.14], [0, 3.625, -1.14]] },
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_common_hall', floorId: 0, kind: 'hall', x: -2.4, z: 0, hx: 3.2, hz: 3.1, floorY: 0.5, ceiling: 3.5 },
        { roomId: 'f0_horse_stables', floorId: 0, kind: 'storage', x: 4.3, z: 0, hx: 2.1, hz: 2.9, floorY: 0.5, ceiling: 3.3 },
        { roomId: 'f1_guest_chambers', floorId: 1, kind: 'bedroom', x: -2.4, z: 0, hx: 3.2, hz: 3.1, floorY: 4.125, ceiling: 2.875 },
      ],
      connectors: [
        { id: 'door_plan_primary_f0', kind: 'doorway', from: 'f0_common_hall', to: 'f0_horse_stables', points: [[0.5, 0.5, 1.5], [2.6, 0.5, 1.5]] },
        { id: 'stair_plan_primary_f0_f1', kind: 'stair', from: 'f0_common_hall', to: 'f1_guest_chambers' },
      ],
      targets: [
        { id: 'target_f0_common_hall', kind: 'room', at: [-2.4, 0.5, 0] },
        { id: 'target_f0_horse_stables', kind: 'room', at: [4.3, 0.5, 0] },
        { id: 'target_f1_guest_chambers', kind: 'room', at: [-2.4, 4.125, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_common_hall' }],
    },
    { id: 'stair_plan_alt_f0_f1_flight', kind: 'stair', widthM: 0.95, points: [[0, 0, 1.14], [0, 3.625, -1.14]] },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_common_hall', floorId: 0, kind: 'hall', x: -2.8, z: 0, hx: 2.8, hz: 3.1, floorY: 0.5, ceiling: 3.5 },
        { roomId: 'f0_horse_stables', floorId: 0, kind: 'storage', x: 3.9, z: 0, hx: 2.5, hz: 2.9, floorY: 0.5, ceiling: 3.3 },
        { roomId: 'f1_guest_chambers', floorId: 1, kind: 'bedroom', x: -2.4, z: 0, hx: 3.2, hz: 3.1, floorY: 4.125, ceiling: 2.875 },
      ],
      connectors: [
        { id: 'door_plan_alt_f0', kind: 'doorway', from: 'f0_common_hall', to: 'f0_horse_stables', points: [[-0.2, 0.5, 1.5], [2.2, 0.5, 1.5]] },
        { id: 'stair_plan_alt_f0_f1', kind: 'stair', from: 'f0_common_hall', to: 'f1_guest_chambers' },
      ],
      targets: [
        { id: 'target_f0_common_hall', kind: 'room', at: [-2.8, 0.5, 0] },
        { id: 'target_f0_horse_stables', kind: 'room', at: [3.9, 0.5, 0] },
        { id: 'target_f1_guest_chambers', kind: 'room', at: [-2.4, 4.125, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_common_hall' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

// ============================================================================
// Orthogonal Face-Tangent Ironthorn Coaching Inn Painters
// ============================================================================

const PAL = Object.freeze({
  plinthMain: 0x5e554b,
  plinthDark: 0x4a433b,
  plinthTrim: 0x73685c,
  mossStone: 0x5c6647,
  quoinLight: 0x998c7a,
  quoinMid: 0x8a7e6e,
  quoinDark: 0x6b6052,
  plasterMain: 0xd4be9e,
  plasterAlt: 0xb8a080,
  plasterWarm: 0xe2cfb2,
  timberDark: 0x3d2817,
  timberMain: 0x593d26,
  timberMid: 0x7d5432,
  shutterWood: 0x6b4529,
  shutterAccent: 0x4f321c,
  floorA: 0xa8865e,
  floorB: 0x876946,
  cobbleA: 0x6e655a,
  cobbleB: 0x575047,
  roofMain: 0x6b4f39,
  roofAlt: 0x805f45,
  roofRidge: 0x997759,
  chimneyStone: 0x7d7265,
  hearthBrick: 0x7d3f2d,
  soot: 0x262220,
  hayBright: 0xdec06f,
  hayMid: 0xc4a352,
  hayDark: 0x9e7f38,
  iron: 0x332e29,
  brass: 0xc99c4a,
  copper: 0xb86f3e,
  emberBright: 0xffc24f,
  emberWarm: 0xff7a29,
  emberDeep: 0xc93b14,
  awningRust: 0x9c5227,  // RGB <= 0xf0
  awningCream: 0xdcc8a6, // RGB <= 0xf0
  foliageGreen: 0x577d42,
  foliageDark: 0x3b572b,
  barrelWood: 0x8c5a32,
  rugCrimson: 0x8f3329,
  rugGold: 0xd4a44a,
  bedLinen: 0xe0d4be,
  bedBlanket: 0x5c6e4b,
  glassTint: 0xe6bc73,
});

function makeOrthoAshlar(baseHex, plane, { courseH = 6, blockW = 16 } = {}) {
  const dark = shadeColorHex(baseHex, 0.87);
  const light = shadeColorHex(baseHex, 1.09);
  const joint = shadeColorHex(baseHex, 0.76);
  return (x, y, z) => {
    const u = plane === 'zy' ? z : x;
    const row = Math.floor(y / courseH);
    const ly = y - row * courseH;
    const ou = u + (row & 1) * (blockW >> 1);
    const col = Math.floor(ou / blockW);
    const lu = ou - col * blockW;
    if (ly === 0 || lu === 0) return joint;
    const h = (((col * 3 + row * 7) % 3) + 3) % 3;
    return h === 0 ? dark : h === 1 ? baseHex : light;
  };
}

function makeOrthoPlaster(baseHex, plane) {
  const basePaint = paint('plaster', baseHex, { variance: 0.055 });
  return (x, y, z) => {
    const u = plane === 'zy' ? z : x;
    const d = plane === 'zy' ? x : z;
    const c = basePaint(u & ~1, y & ~1, d & ~3);
    if (y >= PLATE - 6) return shadeColorHex(c, 0.91);
    return c;
  };
}

function makeCedarShingle(baseHex, altHex) {
  const dark = shadeColorHex(baseHex, 0.86);
  return (x, y, z) => {
    // Pure vertical course parity (Skill 24 v2.18) - zero diagonal checkerboards!
    const course = Math.floor(y / 3);
    const tab = Math.floor((x + z) / 10);
    if ((course & 1) === 0) return (tab & 1) === 0 ? dark : baseHex;
    return (tab & 1) === 0 ? baseHex : altHex;
  };
}

function makeHearthStone(baseHex, sootHex) {
  const lo = shadeColorHex(baseHex, 0.86);
  const hi = shadeColorHex(baseHex, 1.09);
  return (x, y, z) => {
    if (y > 136 && ((x + z + y) & 3) === 0) return sootHex;
    const course = Math.floor(y / 5);
    const block = Math.floor((x + z + (course & 1) * 6) / 12);
    const idx = (((block * 5 + course) % 3) + 3) % 3;
    return idx === 0 ? lo : idx === 1 ? baseHex : hi;
  };
}

function makeTimber(baseHex, plane = 'xy') {
  const dark = shadeColorHex(baseHex, 0.88);
  const light = shadeColorHex(baseHex, 1.09);
  return (x, y, z) => {
    const k = plane === 'xz' ? (x >> 2) : (plane === 'zy' ? (z >> 2) + (y >> 3) : (x >> 2) + (y >> 3));
    const idx = ((k % 3) + 3) % 3;
    return idx === 0 ? dark : idx === 1 ? baseHex : light;
  };
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_TIMBER) {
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

// Separable kinetic submesh #1: Iron & brass hayloft hoist pulley wheel
function buildPulleySubGrid() {
  const pg = new VoxelCraftGrid(5, 10, 10, { voxelSizeMeters: VOXEL_M });
  pg.box(1, 0, 2, 3, 9, 7, PAL.iron, MAT_IRON);
  pg.box(1, 2, 0, 3, 7, 9, PAL.iron, MAT_IRON);
  pg.clearBox(1, 2, 2, 3, 7, 7);
  pg.box(0, 4, 4, 4, 5, 5, PAL.brass, MAT_BRASS);
  return pg;
}

// Separable kinetic submesh #2: Swinging timber-and-brass coaching signboard
function buildSignSubGrid() {
  const sg = new VoxelCraftGrid(3, 11, 7, { voxelSizeMeters: VOXEL_M });
  sg.box(1, 9, 1, 1, 10, 1, PAL.iron, MAT_IRON);
  sg.box(1, 9, 5, 1, 10, 5, PAL.iron, MAT_IRON);
  sg.box(1, 0, 0, 1, 8, 6, PAL.timberMid, MAT_TIMBER);
  sg.box(0, 2, 1, 2, 6, 5, PAL.brass, MAT_BRASS);
  return sg;
}

// Separable kinetic submesh #3: Operable iron-banded oak tavern main door leaf
function buildDoorSubGrid() {
  const dg = new VoxelCraftGrid(3, 44, 10, { voxelSizeMeters: VOXEL_M });
  const oak = makeTimber(PAL.timberMid, 'zy');
  dg.box(1, 0, 0, 1, 43, 9, oak, MAT_TIMBER);
  dg.box(0, 0, 0, 2, 43, 1, PAL.timberDark, MAT_TIMBER);
  dg.box(0, 0, 8, 2, 43, 9, PAL.timberDark, MAT_TIMBER);
  for (const hy of [8, 22, 36]) {
    dg.box(0, hy, 0, 2, hy + 1, 9, PAL.iron, MAT_METAL);
  }
  dg.box(0, 18, 2, 2, 21, 3, PAL.brass, MAT_BRASS);
  return dg;
}

function attachKineticChild(handle, nodeName, subGrid, voxelOffset, rootOcc, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupiedBounds(subGrid);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
  const dx = (voxelOffset[0] + subOcc.cx - rootOcc.cx) * VOXEL_M;
  const dy = (voxelOffset[1] + subOcc.minY - rootOcc.minY) * VOXEL_M;
  const dz = (voxelOffset[2] + subOcc.cz - rootOcc.cz) * VOXEL_M;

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
        min: { x: +(buf.bounds.min.x + dx).toFixed(5), y: +(buf.bounds.min.y + dy).toFixed(5), z: +(buf.bounds.min.z + dz).toFixed(5) },
        max: { x: +(buf.bounds.max.x + dx).toFixed(5), y: +(buf.bounds.max.y + dy).toFixed(5), z: +(buf.bounds.max.z + dz).toFixed(5) },
      };
    }
  }
  const childBounds = subHandle.bounds
    ? {
        min: { x: +(subHandle.bounds.min.x + dx).toFixed(5), y: +(subHandle.bounds.min.y + dy).toFixed(5), z: +(subHandle.bounds.min.z + dz).toFixed(5) },
        max: { x: +(subHandle.bounds.max.x + dx).toFixed(5), y: +(subHandle.bounds.max.y + dy).toFixed(5), z: +(subHandle.bounds.max.z + dz).toFixed(5) },
      }
    : null;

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

function stampWallBrace(stamp, u0, v0, u1, v1, d0, d1, color) {
  const steps = Math.max(Math.abs(u1 - u0), Math.abs(v1 - v0));
  for (let i = 0; i <= steps; i += 1) {
    const t = steps === 0 ? 0 : i / steps;
    const u = Math.round(u0 + (u1 - u0) * t);
    const v = Math.round(v0 + (v1 - v0) * t);
    stamp(u - 1, v - 1, d0, u + 1, v + 1, d1, color, MAT_TIMBER);
  }
}

// Recessed mullioned inn window (`0` occluded glass across all 4 faces via `+0.5` offset!)
function stampInnWindow(g, face, plane, uCenter, vBase, halfW, height, rawPanes, addShutters = true) {
  const stamp = semanticWallFrame(g, face, plane, MAT_TIMBER);
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;

  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v0 = vBase;
  const v1 = vBase + height;

  // 1. Sill, corbels, lintel, jambs & optional louvered shutters FIRST
  stamp(u0 - 3, v0 - 2, -2, u1 + 3, v0 - 1, 3, PAL.quoinLight, MAT_ASHLAR);
  stamp(u0 - 2, v0 - 4, 0, u0 + 1, v0 - 3, 2, PAL.timberDark, MAT_TIMBER);
  stamp(u1 - 1, v0 - 4, 0, u1 + 2, v0 - 3, 2, PAL.timberDark, MAT_TIMBER);
  stamp(u0 - 3, v1 + 1, -2, u1 + 3, v1 + 3, 3, PAL.timberDark, MAT_TIMBER);
  stamp(u0 - 2, v1 + 4, 0, u1 + 2, v1 + 4, 2, PAL.timberMid, MAT_TIMBER);
  stamp(u0 - 2, v0, -3, u0 - 1, v1, 2, PAL.timberMain, MAT_TIMBER);
  stamp(u1 + 1, v0, -3, u1 + 2, v1, 2, PAL.timberMain, MAT_TIMBER);

  if (addShutters) {
    const shW = Math.min(7, Math.max(4, Math.floor(halfW * 0.75)));
    for (const dir of [-1, 1]) {
      const su0 = dir < 0 ? u0 - 2 - shW : u1 + 3;
      const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shW;
      stamp(su0, v0, 1, su1, v1, 2, PAL.shutterWood, MAT_TIMBER);
      for (let ly = v0 + 3; ly <= v1 - 3; ly += 4) {
        stamp(su0 + 1, ly, 2, su1 - 1, ly, 2, PAL.shutterAccent, MAT_TIMBER);
      }
      stamp(su0, v0 + 3, 2, su1, v0 + 3, 2, PAL.iron, MAT_METAL);
      stamp(su0, v1 - 3, 2, su1, v1 - 3, 2, PAL.iron, MAT_METAL);
    }
  }

  // 2. Carve deep unobstructed opening AFTER outer trim (`d = -7..+2`)
  const toWorld = (u, v, d) => (side ? [plane + sign * d, v, u] : [u, v, plane + sign * d]);
  const [wx0, wy0, wz0] = toWorld(u0, v0, -7);
  const [wx1, wy1, wz1] = toWorld(u1, v1, 2);
  g.clearBox(
    Math.min(wx0, wx1), Math.min(wy0, wy1), Math.min(wz0, wz1),
    Math.max(wx0, wx1), Math.max(wy0, wy1), Math.max(wz0, wz1),
  );

  // 3. Exterior cross mullions strictly at d = -1..0
  stamp(uCenter, v0, -1, uCenter, v1, 0, PAL.timberDark, MAT_TIMBER);
  const midV = v0 + Math.round(height * 0.5);
  stamp(u0, midV, -1, u1, midV, 0, PAL.timberDark, MAT_TIMBER);

  // 4. Recessed live glassPane at `plane + 0.5 - sign * 3.0`
  const glassPlane = plane + 0.5 - sign * 3.0;
  const rotY = side ? (sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5) : (sign > 0 ? 0 : Math.PI);
  const wM = r4((halfW * 2 - 1) * VOXEL_M);
  const hM = r4((height - 1) * VOXEL_M);
  if (side) {
    rawPanes.push({ gx: glassPlane, gy: v0 + height * 0.5 + 0.5, gz: uCenter + 0.5, size: [wM, hM], rotY, tint: PAL.glassTint });
  } else {
    rawPanes.push({ gx: uCenter + 0.5, gy: v0 + height * 0.5 + 0.5, gz: glassPlane, size: [wM, hM], rotY, tint: PAL.glassTint });
  }
}

function stampWallLantern(g, x, y, z, dx, dz) {
  const x0 = Math.min(x, x + dx * 4);
  const x1 = Math.max(x, x + dx * 4);
  const z0 = Math.min(z, z + dz * 4);
  const z1 = Math.max(z, z + dz * 4);
  g.box(x0, y + 4, z0, x1, y + 5, z1, PAL.iron, MAT_METAL);
  const lx = x + dx * 4;
  const lz = z + dz * 4;
  g.box(lx - 2, y + 3, lz - 2, lx + 2, y + 3, lz + 2, PAL.iron, MAT_METAL);
  g.box(lx - 1, y, lz - 1, lx + 1, y + 2, lz + 1, PAL.emberBright, MAT_LAMP);
  g.box(lx - 2, y - 1, lz - 2, lx + 2, y - 1, lz + 2, PAL.iron, MAT_METAL);
  g.box(lx, y - 2, lz, lx, y - 2, lz, PAL.brass, MAT_BRASS);
}

function stampGrandHearthAndChimney(g, P) {
  const cx = CHIMNEY_X;
  const cz = CHIMNEY_Z;

  g.box(cx - 14, 0, cz - 9, cx + 14, 42, cz + 8, P.chimneyStone, MAT_ASHLAR);
  g.box(cx - 11, 43, cz - 8, cx + 11, 72, cz + 7, P.chimneyStone, MAT_ASHLAR);
  g.box(cx - 8, 73, cz - 7, cx + 8, 141, cz + 6, P.chimneyStone, MAT_ASHLAR);

  for (const px of [cx - 12, cx, cx + 12]) {
    g.box(px - 2, 8, cz - 11, px + 2, 42, cz - 9, PAL.quoinLight, MAT_ASHLAR);
  }
  for (const px of [cx - 9, cx, cx + 9]) {
    g.box(px - 1, 43, cz - 10, px + 1, 72, cz - 8, PAL.quoinMid, MAT_ASHLAR);
  }
  g.box(cx - 10, 16, cz - 11, cx + 10, 18, cz - 10, PAL.iron, MAT_METAL);
  g.box(cx - 8, 54, cz - 10, cx + 8, 56, cz - 9, PAL.iron, MAT_METAL);
  for (const by of [24, 42, 66, 92, 118, 136]) {
    const hw = by <= 42 ? 15 : by <= 72 ? 12 : 9;
    const dBack = by <= 42 ? 10 : by <= 72 ? 9 : 8;
    g.box(cx - hw, by, cz - dBack, cx + hw, by + 2, cz + 7, PAL.quoinLight, MAT_ASHLAR);
  }
  g.box(cx - 10, 142, cz - 8, cx + 10, 144, cz + 7, PAL.quoinLight, MAT_ASHLAR);
  g.box(cx - 9, 145, cz - 7, cx + 9, CHIMNEY_TOP_Y, cz + 6, P.chimneyStone, MAT_ASHLAR);
  g.box(cx - 5, CHIMNEY_TOP_Y, cz - 4, cx + 5, CHIMNEY_TOP_Y, cz + 4, PAL.iron, MAT_METAL);

  // Interior Tavern Firebox Opening
  g.clearBox(cx - 9, GRADE + 1, cz - 3, cx + 9, 32, cz + 9);
  g.box(cx - 10, GRADE + 1, cz - 5, cx + 10, 32, cz - 4, PAL.hearthBrick, MAT_TILE);
  g.box(cx - 10, GRADE + 1, cz - 4, cx - 9, 32, cz + 8, PAL.hearthBrick, MAT_TILE);
  g.box(cx + 9, GRADE + 1, cz - 4, cx + 10, 32, cz + 8, PAL.hearthBrick, MAT_TILE);

  g.box(cx - 15, GRADE, cz + 7, cx + 15, GRADE + 2, cz + 17, PAL.plinthTrim, MAT_STONE);
  g.box(cx - 14, 33, cz + 6, cx + 14, 37, cz + 13, PAL.timberDark, MAT_TIMBER);
  g.box(cx - 15, 38, cz + 6, cx + 15, 39, cz + 14, PAL.timberMid, MAT_TIMBER);
  for (const bx of [cx - 11, cx + 11]) {
    g.box(bx - 2, 28, cz + 8, bx + 2, 32, cz + 11, PAL.quoinLight, MAT_ASHLAR);
  }
  // Wrought-iron grate & glowing ember bed (`emissive_lamp`, zero `emissive_glass`)
  g.box(cx - 7, GRADE + 2, cz - 1, cx + 7, GRADE + 3, cz + 5, PAL.iron, MAT_METAL);
  g.box(cx - 6, GRADE + 4, cz, cx + 6, GRADE + 5, cz + 4, PAL.emberDeep, MAT_LAMP);
  g.box(cx - 4, GRADE + 5, cz + 1, cx + 4, GRADE + 6, cz + 3, PAL.emberWarm, MAT_LAMP);
  g.box(cx - 2, GRADE + 6, cz + 1, cx + 2, GRADE + 6, cz + 2, PAL.emberBright, MAT_LAMP);

  // TRUE HOLLOW VERTICAL CHIMNEY FLUE from firebox throat (y = 16) through crown (y = 149)
  g.clearBox(cx - 3, 16, cz - 3, cx + 3, CHIMNEY_TOP_Y + 2, cz + 3);
}

// Dry closed-shell granite horse-watering trough (`stable_horse_trough`, ZERO static water voxels!)
function stampHorseWateringTrough(g, P) {
  g.box(166, GRADE + 1, 126, 196, 19, 138, P.plinthXY, MAT_ASHLAR);
  g.box(165, 19, 125, 197, 20, 139, P.quoinRim, MAT_ASHLAR);
  g.box(165, 13, 125, 197, 14, 139, P.ironStrap, MAT_METAL);
  g.clearBox(169, 11, 129, 193, 21, 135);
  g.box(169, GRADE + 1, 129, 193, 10, 135, P.plinthDarkXY, MAT_STONE);

  // Timber-and-iron water pump/spout post on West end of trough
  g.box(161, GRADE + 1, 130, 165, 32, 134, PAL.timberMain, MAT_TIMBER);
  g.box(160, 33, 129, 166, 35, 135, PAL.timberDark, MAT_TIMBER);
  g.box(165, 25, 131, 170, 26, 133, PAL.iron, MAT_METAL);
  g.box(169, 23, 131, 170, 25, 133, PAL.brass, MAT_BRASS);
  g.box(157, 24, 132, 161, 25, 132, PAL.iron, MAT_METAL);
  g.box(156, 20, 132, 158, 24, 132, PAL.iron, MAT_METAL);
}

function stampCoachingBannerBar(g, bs) {
  const { x, rodY, barZ, wallZ, wVox } = bs;
  const half = Math.ceil(wVox * 0.5);
  const collarOffsets = new Set([-0.4, 0, 0.4].map((t) => Math.round(t * wVox)));
  const zMin = Math.min(wallZ, barZ);
  const zMax = Math.max(wallZ, barZ);
  g.box(x - half + 1, rodY, zMin, x - half + 1, rodY + 1, zMax, PAL.iron, MAT_IRON);
  g.box(x + half - 1, rodY, zMin, x + half - 1, rodY + 1, zMax, PAL.iron, MAT_IRON);
  g.box(x - half, rodY, barZ, x + half, rodY + 1, barZ, PAL.iron, MAT_IRON);
  for (const off of collarOffsets) {
    g.set(x + off, rodY, barZ, PAL.brass, MAT_BRASS);
  }
}

// ============================================================================
// Core Sculptor (`_buildRoomKitBase(idArg, ctx)` 2-arg signature -> LOD1 works!)
// ============================================================================

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VOXEL_M });

  const P = {
    plinthXY: makeOrthoAshlar(PAL.plinthMain, 'xy', { courseH: 6, blockW: 16 }),
    plinthZY: makeOrthoAshlar(PAL.plinthMain, 'zy', { courseH: 6, blockW: 16 }),
    plinthDarkXY: makeOrthoAshlar(PAL.plinthDark, 'xy', { courseH: 6, blockW: 16 }),
    plinthTrimXZ: makeTimber(PAL.plinthTrim, 'xz'),
    quoinRim: makeOrthoAshlar(PAL.quoinLight, 'xy', { courseH: 4, blockW: 10 }),
    ironStrap: paint('metal', PAL.iron, { variance: 0.05 }),
    plasterXY: makeOrthoPlaster(PAL.plasterMain, 'xy'),
    plasterZY: makeOrthoPlaster(PAL.plasterMain, 'zy'),
    plasterAltXY: makeOrthoPlaster(PAL.plasterAlt, 'xy'),
    plasterAltZY: makeOrthoPlaster(PAL.plasterAlt, 'zy'),
    roofCedar: makeCedarShingle(PAL.roofMain, PAL.roofAlt),
    chimneyStone: makeHearthStone(PAL.chimneyStone, PAL.soot),
    timberXZ: makeTimber(PAL.floorA, 'xz'),
    floorBXZ: makeTimber(PAL.floorB, 'xz'),
    timberMainXZ: makeTimber(PAL.timberMain, 'xz'),
  };

  const rawPanes = [];

  // 1. SOLID GROUNDED FIELDSTONE FOUNDATION & PLINTH (y = 0..GRADE, minY = 0)
  g.box(PLINTH_X0, 0, PLINTH_Z0, PLINTH_X1, 3, PLINTH_Z1, P.plinthDarkXY, MAT_STONE);
  g.box(PLINTH_X0 + 1, 4, PLINTH_Z0 + 1, PLINTH_X1 - 1, GRADE - 1, PLINTH_Z1 - 1, P.plinthXY, MAT_STONE);
  g.box(PLINTH_X0 + 1, GRADE, PLINTH_Z0 + 1, PLINTH_X1 - 1, GRADE, PLINTH_Z1 - 1, P.plinthTrimXZ, MAT_ASHLAR);
  for (let x = PLINTH_X0 + 4; x < PLINTH_X1 - 4; x += 17) {
    g.box(x, 1, PLINTH_Z1 - 1, x + 5, 3, PLINTH_Z1, PAL.mossStone, MAT_STONE);
    g.box(x + 3, 1, PLINTH_Z0, x + 8, 3, PLINTH_Z0 + 1, PAL.mossStone, MAT_STONE);
  }
  for (let z = PLINTH_Z0 + 6; z < PLINTH_Z1 - 6; z += 19) {
    g.box(PLINTH_X0, 1, z, PLINTH_X0 + 1, 3, z + 5, PAL.mossStone, MAT_STONE);
    g.box(PLINTH_X1 - 1, 1, z, PLINTH_X1, 3, z + 5, PAL.mossStone, MAT_STONE);
  }
  for (let x = PLINTH_X0 + 4; x <= PLINTH_X1 - 4; x += 6) {
    for (let z = 124; z <= PLINTH_Z1 - 2; z += 6) {
      const alt = ((Math.floor(x / 6) + Math.floor(z / 6)) % 2) === 0;
      g.box(x, GRADE, z, Math.min(x + 5, PLINTH_X1 - 4), GRADE, Math.min(z + 5, PLINTH_Z1 - 2), alt ? PAL.cobbleA : PAL.cobbleB, MAT_STONE);
    }
  }

  // 2. MAIN TWO-STORY COACHING INN SHELL (X = 12..154, Z = 16..126, Y = 8..112)
  const WT = 6;
  g.box(INN_X0, GRADE, INN_Z0, INN_X1, 24, INN_Z0 + WT - 1, P.plinthXY, MAT_ASHLAR);
  g.box(INN_X0, GRADE, INN_Z1 - WT + 1, INN_X1, 24, INN_Z1, P.plinthXY, MAT_ASHLAR);
  g.box(INN_X0, GRADE, INN_Z0, INN_X0 + WT - 1, 24, INN_Z1, P.plinthZY, MAT_ASHLAR);
  g.box(INN_X1 - WT + 1, GRADE, INN_Z0, INN_X1, 24, INN_Z1, P.plinthZY, MAT_ASHLAR);

  g.box(INN_X0, 25, INN_Z0, INN_X1, PLATE, INN_Z0 + WT - 1, P.plasterXY, MAT_PLASTER);
  g.box(INN_X0, 25, INN_Z1 - WT + 1, INN_X1, PLATE, INN_Z1, P.plasterXY, MAT_PLASTER);
  g.box(INN_X0, 25, INN_Z0, INN_X0 + WT - 1, PLATE, INN_Z1, P.plasterZY, MAT_PLASTER);
  g.box(INN_X1 - WT + 1, 25, INN_Z0, INN_X1, PLATE, INN_Z1, P.plasterZY, MAT_PLASTER);
  g.clearBox(INN_X0 + WT, GRADE + 1, INN_Z0 + WT, INN_X1 - WT, PLATE - 1, INN_Z1 - WT);

  // Ground Tavern checkered oak plank floor
  for (let x = INN_X0 + WT; x <= INN_X1 - WT; x += 8) {
    for (let z = INN_Z0 + WT; z <= INN_Z1 - WT; z += 8) {
      const alt = ((Math.floor(x / 8) + Math.floor(z / 8)) % 2) === 0;
      g.box(x, GRADE, z, Math.min(x + 7, INN_X1 - WT), GRADE, Math.min(z + 7, INN_Z1 - WT), alt ? PAL.floorA : PAL.floorB, MAT_TIMBER);
    }
  }
  // Second-floor structural timber joists & floorboards
  g.box(INN_X0 + 5, FLOOR2_Y - 2, INN_Z0 + 5, INN_X1 - 5, FLOOR2_Y, INN_Z1 - 5, P.timberXZ, MAT_TIMBER);
  for (let x = INN_X0 + 10; x <= INN_X1 - 10; x += 14) {
    g.box(x, FLOOR2_Y - 5, INN_Z0 + WT, x + 3, FLOOR2_Y - 3, INN_Z1 - WT, PAL.timberDark, MAT_TIMBER);
  }
  g.clearBox(128, FLOOR2_Y - 5, 30, 148, FLOOR2_Y + 1, 92);

  // 3. ATTACHED TIMBER-FRAMED SIDE HORSE STABLE WING & HAYLOFT (X = 154..228, Z = 22..122)
  g.box(STABLE_X0, GRADE, STABLE_Z0, STABLE_X1, 22, STABLE_Z0 + 4, P.plinthXY, MAT_ASHLAR);
  g.box(STABLE_X0, GRADE, STABLE_Z1 - 4, STABLE_X1, 22, STABLE_Z1, P.plinthXY, MAT_ASHLAR);
  g.box(STABLE_X1 - 4, GRADE, STABLE_Z0, STABLE_X1, 22, STABLE_Z1, P.plinthZY, MAT_ASHLAR);
  g.box(STABLE_X0, 23, STABLE_Z0, STABLE_X1, STABLE_PLATE, STABLE_Z0 + 4, P.plasterAltXY, MAT_PLASTER);
  g.box(STABLE_X0, 23, STABLE_Z1 - 4, STABLE_X1, STABLE_PLATE, STABLE_Z1, P.plasterAltXY, MAT_PLASTER);
  g.box(STABLE_X1 - 4, 23, STABLE_Z0, STABLE_X1, STABLE_PLATE, STABLE_Z1, P.plasterAltZY, MAT_PLASTER);
  g.clearBox(STABLE_X0 + 4, GRADE + 1, STABLE_Z0 + 5, STABLE_X1 - 5, STABLE_PLATE - 1, STABLE_Z1 - 5);

  for (let x = STABLE_X0 + 4; x <= STABLE_X1 - 5; x += 6) {
    for (let z = STABLE_Z0 + 5; z <= STABLE_Z1 - 5; z += 6) {
      const alt = ((Math.floor(x / 6) + Math.floor(z / 6)) % 2) === 0;
      g.box(x, GRADE, z, Math.min(x + 5, STABLE_X1 - 5), GRADE, Math.min(z + 5, STABLE_Z1 - 5), alt ? PAL.cobbleA : PAL.cobbleB, MAT_STONE);
    }
  }
  g.box(STABLE_X0 + 3, STABLE_LOFT_Y - 2, STABLE_Z0 + 4, STABLE_X1 - 4, STABLE_LOFT_Y, STABLE_Z1 - 4, P.floorBXZ, MAT_TIMBER);
  for (let z = STABLE_Z0 + 10; z <= STABLE_Z1 - 10; z += 14) {
    g.box(STABLE_X0 + 4, STABLE_LOFT_Y - 5, z, STABLE_X1 - 5, STABLE_LOFT_Y - 3, z + 3, PAL.timberDark, MAT_TIMBER);
  }
  g.clearBox(160, STABLE_LOFT_Y - 5, 30, 174, STABLE_LOFT_Y + 1, 46);

  // Ground-floor & upper-floor passages between Tavern and Stable
  g.clearBox(INN_X1 - 6, GRADE + 1, 92, STABLE_X0 + 5, 46, 112);
  g.box(INN_X1 - 5, 47, 90, STABLE_X0 + 4, 50, 114, PAL.timberDark, MAT_TIMBER);
  g.clearBox(INN_X1 - 6, FLOOR2_Y + 1, 56, STABLE_X0 + 5, 100, 78);
  g.box(INN_X1 - 5, 101, 54, STABLE_X0 + 4, 104, 80, PAL.timberDark, MAT_TIMBER);

  // 4. FOUR-SIDE ARCHITECTURAL RELIEF, HALF-TIMBERING, QUOINS & WINDOWS
  const frontInn = semanticWallFrame(g, 'front', INN_Z1, MAT_TIMBER);
  const rearInn = semanticWallFrame(g, 'rear', INN_Z0, MAT_TIMBER);
  const leftInn = semanticWallFrame(g, 'left', INN_X0, MAT_TIMBER);
  const frontStable = semanticWallFrame(g, 'front', STABLE_Z1, MAT_TIMBER);
  const rearStable = semanticWallFrame(g, 'rear', STABLE_Z0, MAT_TIMBER);
  const rightStable = semanticWallFrame(g, 'right', STABLE_X1, MAT_TIMBER);

  const frameHalfTimber = (stamp, u0, u1, posts, vGrade, vMid, vTop, addBraces = true) => {
    stamp(u0, 23, 0, u1, 25, 2, PAL.quoinLight, MAT_ASHLAR);
    stamp(u0, vMid - 3, 0, u1, vMid + 1, 2, PAL.timberDark, MAT_TIMBER);
    stamp(u0, vMid + 2, 0, u1, vMid + 3, 1, PAL.timberMid, MAT_TIMBER);
    stamp(u0, vTop - 16, 0, u1, vTop - 14, 2, PAL.timberMain, MAT_TIMBER);
    stamp(u0, vTop - 3, 0, u1, vTop, 2, PAL.timberDark, MAT_TIMBER);
    stamp(u0, vGrade + 36, 0, u1, vGrade + 38, 2, PAL.timberMain, MAT_TIMBER);
    for (const u of posts) {
      stamp(u - 1, vGrade + 16, 0, u + 1, vTop, 2, PAL.timberMain, MAT_TIMBER);
    }
    for (let y = vGrade + 1; y <= 23; y += 5) {
      const qLen = ((y - vGrade) % 10 === 1) ? 7 : 4;
      stamp(u0, y, 0, u0 + qLen, Math.min(y + 3, 23), 2, PAL.quoinLight, MAT_ASHLAR);
      stamp(u1 - qLen, y, 0, u1, Math.min(y + 3, 23), 2, PAL.quoinLight, MAT_ASHLAR);
    }
    if (addBraces) {
      for (let i = 0; i < posts.length - 1; i += 1) {
        const pu0 = posts[i];
        const pu1 = posts[i + 1];
        if (pu1 - pu0 >= 14) {
          stampWallBrace(stamp, pu0 + 2, vMid + 4, pu0 + 10, vMid + 14, 1, 2, PAL.timberDark);
          stampWallBrace(stamp, pu1 - 2, vMid + 4, pu1 - 10, vMid + 14, 1, 2, PAL.timberDark);
        }
      }
    }
  };

  // --- 4A. FRONT INN FACADE ---
  frameHalfTimber(frontInn, INN_X0, INN_X1, [14, 34, 52, 102, 124, 152], GRADE, FLOOR2_Y, PLATE, true);
  g.clearBox(56, GRADE + 1, INN_Z1 - 6, 98, 62, INN_Z1 + 3);
  const frontAshlar = semanticWallFrame(g, 'front', INN_Z1, MAT_ASHLAR);
  steppedPier(frontAshlar, { center: 53, base: GRADE + 1, spring: 46, half: 3, stone: PAL.quoinMid, trim: PAL.quoinLight });
  steppedPier(frontAshlar, { center: 101, base: GRADE + 1, spring: 46, half: 3, stone: PAL.quoinMid, trim: PAL.quoinLight });
  archRing(frontAshlar, {
    center: INN_CX,
    spring: 42,
    radius: 21,
    thickness: 5,
    depth: 4,
    stone: PAL.quoinMid,
    joint: PAL.quoinDark,
    key: PAL.quoinLight,
  });
  for (let dx = -21; dx <= 21; dx += 1) {
    const archY = 42 + Math.floor(Math.sqrt(Math.max(0, 21 * 21 - dx * dx)));
    g.clearBox(INN_CX + dx, GRADE + 1, INN_Z1 - 6, INN_CX + dx, Math.min(62, archY), INN_Z1 + 2);
  }
  // East static open tavern door leaf (West leaf is separable kinetic `inn_tavern_door`!)
  g.box(96, GRADE + 1, INN_Z1 - 14, 98, 52, INN_Z1 - 5, PAL.timberMid, MAT_TIMBER);
  for (const hy of [18, 34, 48]) {
    g.box(95, hy, INN_Z1 - 13, 98, hy + 1, INN_Z1 - 6, PAL.iron, MAT_METAL);
  }

  stampInnWindow(g, 'front', INN_Z1, 32, 26, 9, 22, rawPanes, true);
  stampInnWindow(g, 'front', INN_Z1, 126, 26, 9, 22, rawPanes, true);

  g.clearBox(66, FLOOR2_Y + 1, INN_Z1 - 6, 88, 101, INN_Z1 + 3);
  frontInn(63, FLOOR2_Y + 1, -2, 65, 102, 2, PAL.timberDark, MAT_TIMBER);
  frontInn(89, FLOOR2_Y + 1, -2, 91, 102, 2, PAL.timberDark, MAT_TIMBER);
  frontInn(62, 102, -2, 92, 105, 3, PAL.timberDark, MAT_TIMBER);
  stampInnWindow(g, 'front', INN_Z1, 34, 74, 8, 20, rawPanes, true);
  stampInnWindow(g, 'front', INN_Z1, 124, 74, 8, 20, rawPanes, true);

  // --- 4B. COZY CANTILEVERED 2ND-FLOOR GUEST BALCONY ---
  g.box(18, FLOOR2_Y - 3, INN_Z1 + 1, 148, FLOOR2_Y, 143, P.timberMainXZ, MAT_TIMBER);
  g.box(17, FLOOR2_Y - 1, 142, 149, FLOOR2_Y, 144, PAL.timberDark, MAT_TIMBER);
  for (const px of [20, 48, 106, 146]) {
    g.box(px - 3, GRADE + 1, 138, px + 3, GRADE + 6, 144, PAL.quoinLight, MAT_ASHLAR);
    g.box(px - 2, GRADE + 7, 139, px + 2, FLOOR2_Y - 3, 143, PAL.timberMain, MAT_TIMBER);
    g.box(px - 2, FLOOR2_Y - 12, 135, px + 2, FLOOR2_Y - 4, 139, PAL.timberDark, MAT_TIMBER);
    g.box(px - 5, FLOOR2_Y - 9, 140, px + 5, FLOOR2_Y - 4, 142, PAL.timberDark, MAT_TIMBER);
    g.box(px - 2, FLOOR2_Y + 1, 139, px + 2, PLATE - 3, 143, PAL.timberMain, MAT_TIMBER);
    g.box(px - 3, PLATE - 5, 138, px + 3, PLATE - 3, 144, PAL.timberDark, MAT_TIMBER);
  }
  for (let bx = 30; bx <= 136; bx += 14) {
    g.box(bx - 1, FLOOR2_Y - 6, INN_Z1 + 1, bx + 1, FLOOR2_Y - 4, 141, PAL.timberDark, MAT_TIMBER);
    g.box(bx - 1, FLOOR2_Y - 10, INN_Z1 + 1, bx + 1, FLOOR2_Y - 7, INN_Z1 + 7, PAL.timberDark, MAT_TIMBER);
  }
  g.box(18, FLOOR2_Y + 13, 141, 148, FLOOR2_Y + 15, 143, PAL.timberDark, MAT_TIMBER);
  g.box(18, FLOOR2_Y + 2, 141, 148, FLOOR2_Y + 3, 143, PAL.timberMid, MAT_TIMBER);
  for (let rx = 24; rx <= 142; rx += 5) {
    g.box(rx, FLOOR2_Y + 4, 141, rx + 1, FLOOR2_Y + 12, 142, PAL.timberMid, MAT_TIMBER);
  }
  for (const sx of [19, 147]) {
    g.box(sx, FLOOR2_Y + 13, INN_Z1 + 1, sx + 1, FLOOR2_Y + 15, 143, PAL.timberDark, MAT_TIMBER);
    for (let rz = INN_Z1 + 4; rz <= 139; rz += 5) {
      g.box(sx, FLOOR2_Y + 4, rz, sx + 1, FLOOR2_Y + 12, rz + 1, PAL.timberMid, MAT_TIMBER);
    }
  }
  g.box(16, PLATE - 5, 139, 150, PLATE - 2, 144, PAL.timberDark, MAT_TIMBER);
  for (let step = 0; step < 5; step += 1) {
    g.box(15, PLATE - 2 + step, 145 - step * 3, 151, PLATE - 1 + step, 146 - step * 2, P.roofCedar, MAT_TILE);
  }
  // Iron signboard bracket projecting from East porch post (X = 106, holds separable `waystation_signboard`!)
  g.box(105, 50, 143, 107, 52, 151, PAL.iron, MAT_METAL);

  // --- 4C. REAR INN FACADE ---
  frameHalfTimber(rearInn, INN_X0, INN_X1, [14, 34, 56, 108, 132, 152], GRADE, FLOOR2_Y, PLATE, true);
  g.clearBox(114, GRADE + 1, INN_Z0 - 2, 134, 46, INN_Z0 + 6);
  rearInn(111, GRADE + 1, -2, 113, 47, 2, PAL.quoinLight, MAT_ASHLAR);
  rearInn(135, GRADE + 1, -2, 137, 47, 2, PAL.quoinLight, MAT_ASHLAR);
  rearInn(110, 47, -2, 138, 50, 3, PAL.timberDark, MAT_TIMBER);
  stampInnWindow(g, 'rear', INN_Z0, 36, 28, 8, 20, rawPanes, true);
  stampInnWindow(g, 'rear', INN_Z0, 36, 74, 8, 20, rawPanes, true);
  stampInnWindow(g, 'rear', INN_Z0, 126, 74, 8, 20, rawPanes, true);

  for (const fx of [18, 36, 52]) {
    g.box(fx - 1, GRADE + 1, 9, fx + 1, 24, 11, PAL.timberMain, MAT_TIMBER);
  }
  g.box(16, 24, 8, 54, 26, 15, P.roofCedar, MAT_TILE);
  for (let lx = 22; lx <= 48; lx += 4) {
    g.box(lx, GRADE + 1, 10, lx + 2, GRADE + 8, 14, lx % 8 === 0 ? PAL.timberMid : PAL.barrelWood, MAT_TIMBER);
  }

  // --- 4D. WEST (LEFT) INN FACADE ---
  frameHalfTimber(leftInn, INN_Z0, INN_Z1, [18, 42, 68, 96, 124], GRADE, FLOOR2_Y, PLATE, true);
  const leftAshlar = semanticWallFrame(g, 'left', INN_X0, MAT_ASHLAR);
  for (const bz of [42, 96]) {
    steppedPier(leftAshlar, { center: bz, base: GRADE + 1, spring: 42, half: 3, stone: PAL.quoinMid, trim: PAL.quoinLight });
  }
  stampInnWindow(g, 'left', INN_X0, 70, 28, 9, 20, rawPanes, true);
  stampInnWindow(g, 'left', INN_X0, 44, 74, 8, 20, rawPanes, true);
  stampInnWindow(g, 'left', INN_X0, 94, 74, 8, 20, rawPanes, true);
  g.box(INN_X0 - 6, GRADE + 1, 58, INN_X0 - 1, GRADE + 10, 82, PAL.timberMain, MAT_TIMBER);
  for (const kz of [62, 70, 78]) {
    g.box(INN_X0 - 5, GRADE + 11, kz - 2, INN_X0 - 1, GRADE + 17, kz + 2, PAL.barrelWood, MAT_TIMBER);
    g.box(INN_X0 - 5, GRADE + 13, kz - 2, INN_X0 - 1, GRADE + 14, kz + 2, PAL.iron, MAT_METAL);
  }

  // --- 4E. FRONT STABLE WING FACADE ---
  frameHalfTimber(frontStable, STABLE_X0, STABLE_X1, [156, 174, 191, 208, 226], GRADE, STABLE_LOFT_Y, STABLE_PLATE, true);
  g.clearBox(169, GRADE + 1, STABLE_Z1 - 6, 213, 56, STABLE_Z1 + 3);
  frontStable(165, GRADE + 1, -2, 168, 58, 2, PAL.timberDark, MAT_TIMBER);
  frontStable(214, GRADE + 1, -2, 217, 58, 2, PAL.timberDark, MAT_TIMBER);
  frontStable(164, 57, -2, 218, 60, 3, PAL.timberDark, MAT_TIMBER);
  stampWallBrace(frontStable, 169, 44, 179, 56, 0, 2, PAL.timberMain);
  stampWallBrace(frontStable, 213, 44, 203, 56, 0, 2, PAL.timberMain);

  g.clearBox(178, STABLE_LOFT_Y + 3, STABLE_Z1 - 6, 204, 95, STABLE_Z1 + 3);
  frontStable(175, STABLE_LOFT_Y + 2, -2, 177, 96, 2, PAL.timberDark, MAT_TIMBER);
  frontStable(205, STABLE_LOFT_Y + 2, -2, 207, 96, 2, PAL.timberDark, MAT_TIMBER);
  frontStable(174, 96, -2, 208, 99, 3, PAL.timberDark, MAT_TIMBER);
  frontStable(163, STABLE_LOFT_Y + 4, 1, 174, 94, 2, PAL.shutterWood, MAT_TIMBER);
  frontStable(208, STABLE_LOFT_Y + 4, 1, 219, 94, 2, PAL.shutterWood, MAT_TIMBER);
  for (const hy of [70, 88]) {
    frontStable(163, hy, 2, 175, hy + 1, 2, PAL.iron, MAT_METAL);
    frontStable(207, hy, 2, 219, hy + 1, 2, PAL.iron, MAT_METAL);
  }
  g.box(180, STABLE_LOFT_Y + 1, STABLE_Z1 - 12, 194, STABLE_LOFT_Y + 10, STABLE_Z1 - 1, PAL.hayBright, MAT_THATCH);
  g.box(192, STABLE_LOFT_Y + 1, STABLE_Z1 - 15, 203, STABLE_LOFT_Y + 8, STABLE_Z1 - 4, PAL.hayMid, MAT_THATCH);
  // Projecting Hay-Hoist Boom Beam (separable kinetic `stable_hayloft_pulley` mounts cleanly below!)
  g.box(STABLE_CX - 2, 102, STABLE_Z1 - 4, STABLE_CX + 2, 106, STABLE_Z1 + 17, PAL.timberDark, MAT_TIMBER);
  g.box(STABLE_CX - 1, 101, STABLE_Z1 + 13, STABLE_CX + 1, 102, STABLE_Z1 + 16, PAL.iron, MAT_METAL);

  // --- 4F. REAR STABLE WING FACADE ---
  frameHalfTimber(rearStable, STABLE_X0, STABLE_X1, [156, 176, 198, 226], GRADE, STABLE_LOFT_Y, STABLE_PLATE, true);
  stampInnWindow(g, 'rear', STABLE_Z0, 176, 32, 7, 16, rawPanes, true);
  stampInnWindow(g, 'rear', STABLE_Z0, 206, 32, 7, 16, rawPanes, true);
  stampInnWindow(g, 'rear', STABLE_Z0, 191, 72, 8, 16, rawPanes, true);

  // --- 4G. EAST (RIGHT) STABLE WING FACADE ---
  frameHalfTimber(rightStable, STABLE_Z0, STABLE_Z1, [24, 48, 72, 96, 120], GRADE, STABLE_LOFT_Y, STABLE_PLATE, true);
  stampInnWindow(g, 'right', STABLE_X1, 38, 34, 6, 14, rawPanes, true);
  stampInnWindow(g, 'right', STABLE_X1, 72, 34, 6, 14, rawPanes, true);
  stampInnWindow(g, 'right', STABLE_X1, 106, 34, 6, 14, rawPanes, true);
  stampInnWindow(g, 'right', STABLE_X1, 54, 72, 7, 16, rawPanes, true);
  stampInnWindow(g, 'right', STABLE_X1, 90, 72, 7, 16, rawPanes, true);
  for (const ez of [48, 72, 96]) {
    g.box(STABLE_X1 + 1, GRADE + 1, ez - 1, STABLE_X1 + 6, 26, ez + 1, PAL.timberMain, MAT_TIMBER);
  }
  g.box(STABLE_X1 + 1, 26, 44, STABLE_X1 + 6, 28, 100, P.roofCedar, MAT_TILE);
  g.box(STABLE_X1 + 1, GRADE + 1, 52, STABLE_X1 + 5, GRADE + 11, 68, PAL.hayBright, MAT_THATCH);
  g.box(STABLE_X1 + 1, GRADE + 1, 76, STABLE_X1 + 5, GRADE + 9, 92, PAL.hayMid, MAT_THATCH);

  // 5. WALKABLE TWO-STORY INTERIOR: TAVERN, STAIRS, GUEST ROOMS & HORSE STALLS
  // Tavern bar counter (inset clear of West wall windows)
  g.box(24, GRADE + 1, 34, 40, GRADE + 15, 86, PAL.timberMain, MAT_TIMBER);
  g.box(22, GRADE + 16, 32, 42, GRADE + 17, 88, PAL.timberMid, MAT_TIMBER);
  for (const bz of [42, 56, 70]) {
    g.box(21, GRADE + 1, bz - 4, 27, GRADE + 12, bz + 4, PAL.barrelWood, MAT_TIMBER);
    g.box(21, GRADE + 4, bz - 4, 27, GRADE + 5, bz + 4, PAL.iron, MAT_METAL);
    g.box(21, GRADE + 9, bz - 4, 27, GRADE + 10, bz + 4, PAL.iron, MAT_METAL);
  }
  for (const [tx, tz] of [[60, 74], [102, 74], [102, 46]]) {
    g.box(tx - 10, GRADE + 11, tz - 6, tx + 10, GRADE + 12, tz + 6, PAL.timberMid, MAT_TIMBER);
    g.box(tx - 8, GRADE + 1, tz - 4, tx - 6, GRADE + 10, tz + 4, PAL.timberDark, MAT_TIMBER);
    g.box(tx + 6, GRADE + 1, tz - 4, tx + 8, GRADE + 10, tz + 4, PAL.timberDark, MAT_TIMBER);
    g.box(tx - 9, GRADE + 6, tz - 11, tx + 9, GRADE + 7, tz - 8, PAL.timberMain, MAT_TIMBER);
    g.box(tx - 9, GRADE + 6, tz + 8, tx + 9, GRADE + 7, tz + 11, PAL.timberMain, MAT_TIMBER);
  }
  g.box(64, GRADE, 36, 100, GRADE, 56, PAL.rugCrimson, MAT_FABRIC);
  g.box(68, GRADE, 40, 96, GRADE, 52, PAL.rugGold, MAT_FABRIC);

  // Carved Timber Staircase (ascending -Z from y = 9 to y = 66)
  for (let i = 0; i < 28; i += 1) {
    const sy = GRADE + 1 + i * 2;
    const sz = 88 - i * 2;
    g.box(130, sy, sz - 2, 147, sy + 1, sz, PAL.timberMid, MAT_TIMBER);
    g.box(130, GRADE + 1, sz - 2, 132, sy, sz, PAL.timberDark, MAT_TIMBER);
    if (i % 3 === 0) {
      g.box(130, sy + 2, sz - 1, 131, sy + 12, sz, PAL.timberMain, MAT_TIMBER);
    }
    g.box(129, sy + 12, sz - 2, 132, sy + 13, sz, PAL.timberDark, MAT_TIMBER);
  }
  g.box(126, FLOOR2_Y + 1, 30, 128, FLOOR2_Y + 14, 92, PAL.timberMain, MAT_TIMBER);
  g.box(126, FLOOR2_Y + 14, 29, 129, FLOOR2_Y + 15, 93, PAL.timberDark, MAT_TIMBER);
  for (let rz = 34; rz <= 88; rz += 6) {
    g.clearBox(126, FLOOR2_Y + 3, rz, 128, FLOOR2_Y + 12, rz + 3);
  }

  // Second-Floor Guest Rooms & Interior Partitions (inset clear of outer window cavities!)
  g.box(58, FLOOR2_Y + 1, INN_Z0 + WT, 61, PLATE - 2, INN_Z1 - WT, PAL.plasterWarm, MAT_PLASTER);
  g.clearBox(58, FLOOR2_Y + 1, 62, 61, FLOOR2_Y + 34, 80);
  g.box(94, FLOOR2_Y + 1, INN_Z0 + WT, 97, PLATE - 2, 72, PAL.plasterWarm, MAT_PLASTER);
  g.box(94, FLOOR2_Y + 1, 70, 124, PLATE - 2, 73, PAL.plasterWarm, MAT_PLASTER);
  g.clearBox(102, FLOOR2_Y + 1, 70, 118, FLOOR2_Y + 34, 73);
  for (const [bx, bz] of [[26, 36], [100, 32]]) {
    g.box(bx, FLOOR2_Y + 1, bz, bx + 20, FLOOR2_Y + 8, bz + 14, PAL.timberMain, MAT_TIMBER);
    g.box(bx + 1, FLOOR2_Y + 8, bz + 1, bx + 19, FLOOR2_Y + 10, bz + 13, PAL.bedLinen, MAT_FABRIC);
    g.box(bx + 7, FLOOR2_Y + 9, bz + 1, bx + 19, FLOOR2_Y + 11, bz + 13, PAL.bedBlanket, MAT_FABRIC);
    g.box(bx, FLOOR2_Y + 1, bz, bx + 2, FLOOR2_Y + 16, bz + 14, PAL.timberDark, MAT_TIMBER);
  }
  // 2F Waystation Luggage & Supply Vault Chest
  g.box(102, FLOOR2_Y + 1, 52, 118, FLOOR2_Y + 11, 62, PAL.timberDark, MAT_TIMBER);
  g.box(102, FLOOR2_Y + 7, 51, 118, FLOOR2_Y + 9, 63, PAL.brass, MAT_BRASS);

  // Ground-Floor Horse Stalls, Partitions & Hay Mangers
  for (const stallZ of [54, 84]) {
    g.box(184, GRADE + 1, stallZ - 1, 222, GRADE + 24, stallZ + 1, PAL.timberMain, MAT_TIMBER);
    for (let gx = 188; gx <= 218; gx += 4) {
      g.box(gx, GRADE + 25, stallZ, gx, GRADE + 34, stallZ, PAL.iron, MAT_METAL);
    }
    g.box(184, GRADE + 35, stallZ - 1, 222, GRADE + 36, stallZ + 1, PAL.timberDark, MAT_TIMBER);
    g.box(183, GRADE + 1, stallZ - 2, 186, STABLE_LOFT_Y - 3, stallZ + 2, PAL.timberDark, MAT_TIMBER);
  }
  for (const mz of [38, 68, 98]) {
    g.box(212, GRADE + 10, mz - 7, 220, GRADE + 17, mz + 7, PAL.timberMid, MAT_TIMBER);
    g.box(213, GRADE + 16, mz - 6, 219, GRADE + 21, mz + 6, PAL.hayBright, MAT_THATCH);
    g.box(215, GRADE + 20, mz - 4, 219, GRADE + 23, mz + 4, PAL.hayMid, MAT_THATCH);
  }
  g.box(196, STABLE_LOFT_Y + 1, 32, 218, STABLE_LOFT_Y + 14, 58, PAL.hayBright, MAT_THATCH);
  g.box(202, STABLE_LOFT_Y + 15, 36, 216, STABLE_LOFT_Y + 24, 54, PAL.hayMid, MAT_THATCH);
  g.box(164, STABLE_LOFT_Y + 1, 74, 182, STABLE_LOFT_Y + 12, 96, PAL.hayMid, MAT_THATCH);

  // 6. FRONT STABLE YARD: DRY HORSE-WATERING TROUGH, HITCHING RAIL, LANTERNS & PLANTERS
  stampHorseWateringTrough(g, P);
  for (const hx of [204, 216, 228]) {
    g.box(hx - 1, GRADE + 1, 137, hx + 1, 26, 139, PAL.timberDark, MAT_TIMBER);
    g.box(hx - 2, 27, 136, hx + 2, 28, 140, PAL.timberMid, MAT_TIMBER);
  }
  g.box(203, 21, 138, 229, 23, 138, PAL.timberMain, MAT_TIMBER);
  for (const rx of [209, 222]) {
    g.box(rx, 20, 139, rx + 1, 21, 140, PAL.iron, MAT_METAL);
  }

  stampWallLantern(g, 48, 44, 143, 0, 1);
  stampWallLantern(g, 106, 44, 143, 0, 1);
  stampWallLantern(g, 165, 46, STABLE_Z1 + 1, 0, 1);
  stampWallLantern(g, 217, 46, STABLE_Z1 + 1, 0, 1);
  stampWallLantern(g, 48, 92, 143, 0, 1);
  stampWallLantern(g, 106, 92, 143, 0, 1);

  for (const [px0, px1, pz0, pz1] of [[10, 26, 130, 136], [130, 148, 130, 136], [228, 234, 120, 132]]) {
    g.box(px0, GRADE + 1, pz0, px1, GRADE + 6, pz1, PAL.timberMain, MAT_TIMBER);
    g.box(px0 + 1, GRADE + 7, pz0 + 1, px1 - 1, GRADE + 10, pz1 - 1, PAL.foliageDark, MAT_FOLIAGE);
    g.box(px0 + 2, GRADE + 10, pz0 + 2, px1 - 2, GRADE + 12, pz1 - 2, PAL.foliageGreen, MAT_FOLIAGE);
  }

  // 7. PITCHED WOOD-SHINGLE ROOFS, GABLES & DORMERS
  const innHalfSpan = 63;
  const innRoofRise = 33;
  for (let dy = 0; dy <= innRoofRise; dy += 1) {
    const y = PLATE - 1 + dy;
    const insetZ = Math.round((dy / innRoofRise) * (innHalfSpan - 2));
    const z0 = 8 + insetZ;
    const z1 = 134 - insetZ;
    if (z0 > z1) break;
    g.box(6, y, z0, 160, y + 1, z1, P.roofCedar, MAT_TILE);
    if (z0 + 5 < z1 - 5) {
      g.clearBox(INN_X0 + 5, y, z0 + 5, INN_X1 - 5, y + 1, z1 - 5);
    }
    const gz0 = Math.max(INN_Z0, z0 + 2);
    const gz1 = Math.min(INN_Z1, z1 - 2);
    if (gz0 <= gz1) {
      g.box(INN_X0, y, gz0, INN_X0 + 5, y, gz1, P.plasterZY, MAT_PLASTER);
      g.box(INN_X1 - 5, y, gz0, INN_X1, y, gz1, P.plasterZY, MAT_PLASTER);
      g.box(6, y, z0, 8, y + 1, z0 + 4, PAL.timberDark, MAT_TIMBER);
      g.box(6, y, z1 - 4, 8, y + 1, z1, PAL.timberDark, MAT_TIMBER);
      g.box(158, y, z0, 160, y + 1, z0 + 4, PAL.timberDark, MAT_TIMBER);
      g.box(158, y, z1 - 4, 160, y + 1, z1, PAL.timberDark, MAT_TIMBER);
    }
  }
  g.box(5, PLATE + innRoofRise, INN_CZ - 2, 161, PLATE + innRoofRise + 2, INN_CZ + 2, PAL.roofRidge, MAT_TIMBER);
  for (const fx of [8, 158]) {
    g.box(fx - 1, PLATE + innRoofRise + 3, INN_CZ - 1, fx + 1, PLATE + innRoofRise + 5, INN_CZ + 1, PAL.iron, MAT_METAL);
    g.box(fx, PLATE + innRoofRise + 6, INN_CZ, fx, PLATE + innRoofRise + 7, INN_CZ, PAL.brass, MAT_BRASS);
  }
  g.box(INN_X0 - 1, PLATE + 1, INN_CZ - 2, INN_X0 - 1, PLATE + innRoofRise - 4, INN_CZ + 2, PAL.timberDark, MAT_TIMBER);
  g.box(INN_X0 - 1, PLATE + 10, INN_CZ - 24, INN_X0 - 1, PLATE + 12, INN_CZ + 24, PAL.timberMain, MAT_TIMBER);
  g.box(INN_X0 - 1, PLATE + 14, INN_CZ - 5, INN_X0, PLATE + 22, INN_CZ + 5, PAL.timberDark, MAT_TIMBER);
  g.box(INN_X0 - 1, PLATE + 16, INN_CZ - 3, INN_X0, PLATE + 20, INN_CZ + 3, PAL.iron, MAT_METAL);

  // 7B. Attached Horse Stable Cross-Gable Pitched Roof
  const stHalfSpan = 43;
  const stRoofRise = 30;
  for (let dy = 0; dy <= stRoofRise; dy += 1) {
    const y = STABLE_PLATE - 1 + dy;
    const insetX = Math.round((dy / stRoofRise) * (stHalfSpan - 2));
    const x0 = 148 + insetX;
    const x1 = 234 - insetX;
    if (x0 > x1) break;
    g.box(x0, y, 16, x1, y + 1, 128, P.roofCedar, MAT_TILE);
    if (x0 + 5 < x1 - 5) {
      g.clearBox(Math.max(STABLE_X0 + 4, x0 + 5), y, STABLE_Z0 + 5, Math.min(STABLE_X1 - 5, x1 - 5), y + 1, STABLE_Z1 - 5);
    }
    const gx0 = Math.max(STABLE_X0, x0 + 2);
    const gx1 = Math.min(STABLE_X1, x1 - 2);
    if (gx0 <= gx1) {
      g.box(gx0, y, STABLE_Z1 - 4, gx1, y, STABLE_Z1, P.plasterAltXY, MAT_PLASTER);
      g.box(gx0, y, STABLE_Z0, gx1, y, STABLE_Z0 + 4, P.plasterAltXY, MAT_PLASTER);
      g.box(x0, y, 126, x0 + 4, y + 1, 128, PAL.timberDark, MAT_TIMBER);
      g.box(x1 - 4, y, 126, x1, y + 1, 128, PAL.timberDark, MAT_TIMBER);
      g.box(x0, y, 16, x0 + 4, y + 1, 18, PAL.timberDark, MAT_TIMBER);
      g.box(x1 - 4, y, 16, x1, y + 1, 18, PAL.timberDark, MAT_TIMBER);
    }
  }
  g.box(STABLE_CX - 2, STABLE_PLATE + stRoofRise, 15, STABLE_CX + 2, STABLE_PLATE + stRoofRise + 2, 129, PAL.roofRidge, MAT_TIMBER);
  g.box(STABLE_CX, STABLE_PLATE + stRoofRise + 3, 126, STABLE_CX, STABLE_PLATE + stRoofRise + 10, 126, PAL.iron, MAT_METAL);
  g.box(STABLE_CX - 4, STABLE_PLATE + stRoofRise + 8, 126, STABLE_CX + 4, STABLE_PLATE + stRoofRise + 9, 126, PAL.brass, MAT_BRASS);
  g.box(STABLE_CX - 2, STABLE_PLATE, STABLE_Z1 + 1, STABLE_CX + 2, STABLE_PLATE + stRoofRise - 3, STABLE_Z1 + 1, PAL.timberDark, MAT_TIMBER);
  g.box(STABLE_CX - 18, STABLE_PLATE + 8, STABLE_Z1 + 1, STABLE_CX + 18, STABLE_PLATE + 10, STABLE_Z1 + 1, PAL.timberMain, MAT_TIMBER);

  // 7C. Pitched Roof Dormers (strictly cleared past dormer back & grounded pediments!)
  const stampDormer = (cx, faceZ, dir) => {
    const zNear = dir > 0 ? faceZ - 16 : faceZ;
    const zFar = dir > 0 ? faceZ : faceZ + 16;
    g.box(cx - 10, 114, zNear, cx + 10, 128, zFar, PAL.plasterWarm, MAT_PLASTER);
    g.box(cx - 11, 114, faceZ - (dir > 0 ? 1 : 0), cx - 9, 128, faceZ + (dir > 0 ? 1 : 0), PAL.timberDark, MAT_TIMBER);
    g.box(cx + 9, 114, faceZ - (dir > 0 ? 1 : 0), cx + 11, 128, faceZ + (dir > 0 ? 1 : 0), PAL.timberDark, MAT_TIMBER);
    // Grounded dormer gable pediment filled before pitched roof
    for (let dy = 0; dy <= 7; dy += 1) {
      const dx = Math.round(dy * 1.5);
      if (cx - 10 + dx <= cx + 10 - dx) {
        g.box(cx - 10 + dx, 128 + dy, zNear, cx + 10 - dx, 128 + dy, zFar, PAL.plasterWarm, MAT_PLASTER);
      }
      g.box(cx - 13 + dx, 128 + dy, zNear - (dir < 0 ? 3 : 0), cx + 13 - dx, 129 + dy, zFar + (dir > 0 ? 3 : 0), P.roofCedar, MAT_TILE);
    }
    g.box(cx - 1, 136, zNear - (dir < 0 ? 3 : 0), cx + 1, 137, zFar + (dir > 0 ? 3 : 0), PAL.roofRidge, MAT_TIMBER);
    // Clear dormer interior & window cavity AFTER roof slopes (extend >= 2 vox past back!)
    g.clearBox(cx - 6, 117, Math.min(faceZ - dir * 7, faceZ + dir * 2), cx + 6, 126, Math.max(faceZ - dir * 7, faceZ + dir * 2));
    // Exterior mullions strictly at faceZ
    g.box(cx, 117, faceZ, cx, 126, faceZ, PAL.timberDark, MAT_TIMBER);
    g.box(cx - 6, 121, faceZ, cx + 6, 121, faceZ, PAL.timberDark, MAT_TIMBER);
    g.box(cx - 8, 115, faceZ - 1, cx + 8, 116, faceZ + dir * 2, PAL.timberMid, MAT_TIMBER);
    rawPanes.push({
      gx: cx + 0.5,
      gy: 122.0,
      gz: faceZ + 0.5 - dir * 3.0,
      size: [r4(11 * VOXEL_M), r4(8 * VOXEL_M)],
      rotY: dir > 0 ? 0 : Math.PI,
      tint: PAL.glassTint,
    });
  };
  stampDormer(48, 126, 1);
  stampDormer(114, 126, 1);
  stampDormer(124, 16, -1);

  // 8. FRONTIER COACHING PENNANTS (`kind: 'bunting'`, `1x1x1` brass collars, `0.00` pin gap, `0/0/0` sanitizer)
  // Mounted on solid front porch posts (`x = 20, 146`) and solid stable corner piers (`x = 158, 224`)
  const bannerSpecs = [
    { kind: 'bunting', x: 20, rodY: 56, barZ: 146, wallZ: 143, wVox: 8, hVox: 20, tint: PAL.awningRust, phase: 0.2 },
    { kind: 'bunting', x: 146, rodY: 56, barZ: 146, wallZ: 143, wVox: 8, hVox: 20, tint: PAL.awningCream, phase: 1.3 },
    { kind: 'bunting', x: 158, rodY: 56, barZ: STABLE_Z1 + 5, wallZ: STABLE_Z1, wVox: 8, hVox: 18, tint: PAL.awningRust, phase: 2.4 },
    { kind: 'bunting', x: 224, rodY: 56, barZ: STABLE_Z1 + 5, wallZ: STABLE_Z1, wVox: 8, hVox: 18, tint: PAL.awningCream, phase: 3.5 },
  ];
  for (const bs of bannerSpecs) {
    stampCoachingBannerBar(g, bs);
  }

  // 9. GRAND HEARTH FIREPLACE & TRUE HOLLOW VERTICAL CHIMNEY FLUE (stamped after roof!)
  stampGrandHearthAndChimney(g, P);

  // Measure exact post-sculpt occupied bounds for 0.0000m glass, cloth & kinetic parity
  const occ = measureOccupiedBounds(g);
  const toLocal = (gx, gy, gz) => Object.freeze([
    r4((gx - occ.cx) * VOXEL_M),
    r4((gy - occ.minY) * VOXEL_M),
    r4((gz - occ.cz) * VOXEL_M),
  ]);

  const glassPanes = Object.freeze(
    rawPanes.map((p) =>
      Object.freeze({
        position: toLocal(p.gx, p.gy, p.gz),
        size: Object.freeze([p.size[0], p.size[1]]),
        rotation: Object.freeze([0, Number(p.rotY.toFixed(6)), 0]),
        tint: p.tint,
      }),
    ),
  );

  const clothParts = Object.freeze(
    bannerSpecs.map((bs) =>
      Object.freeze({
        kind: bs.kind,
        position: toLocal(bs.x + 0.5, bs.rodY - bs.hVox * 0.5, bs.barZ + 1.05),
        size: Object.freeze([r4(bs.wVox * VOXEL_M), r4(bs.hVox * VOXEL_M)]),
        rotation: Object.freeze([0, 0, 0]),
        tint: bs.tint,
        pin: 'top',
        amplitude: 0.06,
        phase: bs.phase,
      }),
    ),
  );

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: toLocal(STABLE_CX + 0.5, 97, STABLE_Z1 + 15) }),
    Object.freeze({ ...kineticParts[1], pivot: toLocal(106.5, 51, 147.5) }),
    Object.freeze({ ...kineticParts[2], pivot: toLocal(57.5, GRADE + 1, INN_Z1 - 3) }),
  ]);

  // Single root inspectGrid capture (Skill 24 v2.9)
  const effectiveCtx = { ...ctx, lodLevel };
  effectiveCtx.inspectGrid?.(g, 'root');
  const finishCtx = { ...effectiveCtx, inspectGrid: undefined };

  const handle = finish(idArg || entryId, g, finishCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    glassPanes,
    clothParts,
    kineticParts: resolvedKineticParts,
    fluidContainers,
    groundOffsetY: 0,
  });

  // Attach all 3 separable canonical kinetic child submeshes
  attachKineticChild(handle, PULLEY_NODE, buildPulleySubGrid(), PULLEY_VOX_OFFSET, occ, effectiveCtx);
  attachKineticChild(handle, SIGN_NODE, buildSignSubGrid(), SIGN_VOX_OFFSET, occ, effectiveCtx);
  attachKineticChild(handle, DOOR_NODE, buildDoorSubGrid(), DOOR_VOX_OFFSET, occ, effectiveCtx);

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
  handle.kineticParts = resolvedKineticParts;
  handle.fluidContainers = fluidContainers;
  handle.fluidSources = fluidSources;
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
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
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
  fluidSources,
  build,
  buildVisual,
});
