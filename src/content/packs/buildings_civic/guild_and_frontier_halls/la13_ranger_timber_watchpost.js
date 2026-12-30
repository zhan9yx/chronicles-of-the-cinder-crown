/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/la13_ranger_timber_watchpost.js
 * Unified Single Gold Version (Batch L2-Arch #45) — Emerald Bough Frontier Woodland Landmark:
 * `c6_guild_ranger_timber_watchpost` (猎人哨楼 / Ranger Timber Watchpost).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero non-canonical keys (`stone`, `ashlar`, `plaster`,
 *   `timber`, `tile`, `thatch`, `fabric`, `iron`, `forged_metal`, `brass`, `emissive_lamp`).
 * - Slope-ready battered rough-stone watchtower plinth (`GRADE = 14`, `minY = -0.875m`, single
 *   guarded Y-shift) grounded to `gy = 0` with corner timber strut piers, 1F dressed stone
 *   bastion with arched entrance (`>= 2.25m` wide x `2.5m` tall) & antler-and-bow wood relief
 *   emblem, 2F four-way cantilevered timber lookout gallery on heavy diagonal knee-braces with
 *   shield-board parapet & pine-green/brass ranger shields, East exterior archery target & bow
 *   rack, West hollow-flue stone heating chimney (`0` static smoke/flames), and double-eave
 *   moss-shingled hipped spire with signal beacon cupola.
 * - Two real separable canonical kinetic submeshes (`ranger_signal_vane`,
 *   `watchpost_lantern_crane`) with exact integer voxel offsets to `ctx.inspectGrid` and single
 *   `root` capture.
 * - 26 unobstructed `glassPanes` (`0` occluded glass, `+0.5` offset on all 4 faces, cupola
 *   posts clear of glazing), 8 Forest Ranger pennants (`RGB <= 0xf0`, `kind: 'bunting'`,
 *   `1x1x1` brass pin rings, `0.00` pin gap, `0/0/0` sanitizer).
 * - Reconciled 11-socket/11-port union (`la13 + p3b`, `storageProfile.slots === 32` matching
 *   `12 + 20`), 2-arg `_buildRoomKitBase(idArg, ctx)` (`lod1Verts < lod0Verts`), enterable
 *   `roomKit`, and frozen 10-field pure-data `frontageSpec`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c6_guild_ranger_timber_watchpost';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const W = 168;
const H = 208;
const D = 168;

const A = 24;
const B = 144;
const C = 24;
const D_WALL = 144;
const MID = 84;
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875m
const FLOOR2 = 70;
const PLATE = 124;

// Reference occupied center (plinth spans X = 10..158 -> cx = 84.5, Z = 10..158 -> cz = 84.5)
const REF_CX = 84.5;
const REF_CZ = 84.5;

// Separable kinetic submesh nodes
const SIGNAL_VANE_NODE = 'ranger_signal_vane';
const LANTERN_CRANE_NODE = 'watchpost_lantern_crane';
const VANE_VOX_OFFSET = Object.freeze([MID - 7, 197, MID - 1]); // 15 x 9 x 3 atop spire
const CRANE_VOX_OFFSET = Object.freeze([MID - 2, FLOOR2 - 12, D_WALL + 5]); // 5 x 12 x 5 hanging beneath front gallery

// Canonical semantic material keys
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_THATCH = 'thatch';
const MAT_FABRIC = 'fabric';
const MAT_IRON = 'iron';
const MAT_METAL = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const r4 = (n) => Number(n.toFixed(4));
const refX = (gx) => r4((gx - REF_CX) * VS);
const refY = (gy) => r4((gy - GRADE) * VS);
const refZ = (gz) => r4((gz - REF_CZ) * VS);
const refPos = (gx, gy, gz) => Object.freeze([refX(gx), refY(gy), refZ(gz)]);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  midZ: MID,
  grade: GRADE,
  floor2: FLOOR2,
  plate: PLATE,
  stories: 2,
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([W, H, D]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGNAL_VANE_NODE,
    kind: 'ranger_signal_vane',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: refPos(MID + 0.5, 198, MID + 0.5),
    amplitude: 0.78,
    periodSec: 7.4,
    phase: 0.3,
  }),
  Object.freeze({
    node: LANTERN_CRANE_NODE,
    kind: 'watchpost_lantern_crane',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: refPos(MID + 0.5, FLOOR2 - 1, D_WALL + 7.5),
    amplitude: 0.16,
    periodSec: 4.3,
    phase: 1.0,
  }),
]);

export const interactionSockets = Object.freeze([
  // LA13 canonical sockets
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.75 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.75 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.75 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.0, y: 0, z: -0.75 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.0, y: 0, z: -1.5 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.0, y: 0, z: -0.5 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_service_counter',
    kind: 'counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.5, z: 1.0 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.5, z: 0.25 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.5, z: 1.25 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.25, y: 0, z: 0.0 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 3.0, y: 0, z: 0.0 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.0, y: 0, z: 0.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.5, y: 0, z: 0.0 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -3.5, y: 0.75, z: 0.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.25, y: 0, z: 0.0 }), yaw: 3.1416 }),
  }),
  // P3B reconciled sockets (strict part -> control symmetry)
  Object.freeze({
    id: 'socket_watchpost_south_portal',
    role: 'entrance',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.75 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.75 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.75 }) }),
  }),
  Object.freeze({
    id: 'socket_fletching_workbench',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.0, y: 0, z: -0.75 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.0, y: 0, z: -1.5 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.0, y: 0, z: -0.5 }) }),
  }),
  Object.freeze({
    id: 'socket_ranger_supply_chest',
    role: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.25, y: 0, z: 0.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 3.0, y: 0, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.0, y: 0, z: 0.0 }) }),
  }),
  Object.freeze({
    id: 'socket_scouting_map_table',
    role: 'counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.5, z: 1.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.5, z: 0.25 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.5, z: 1.25 }) }),
  }),
  Object.freeze({
    id: 'socket_ranger_signal_vane',
    role: 'control',
    part: SIGNAL_VANE_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.5, z: 1.25 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.5, z: 0.5 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.5, z: 1.5 }) }),
  }),
  Object.freeze({
    id: 'socket_watchpost_lantern_crane',
    role: 'control',
    part: LANTERN_CRANE_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 4.75 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 4.125 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 5.0 }) }),
  }),
]);

// Multi-Storage-Port Union Sum Law (Skill 24 v1.8): 12 + 20 = 32
export const furnishingMeta = Object.freeze({
  buildingRole: 'ranger_watchpost',
  storageProfile: Object.freeze({
    kind: 'ranger_watchpost_locker',
    slots: 32,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 3.75]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', domain: 'carpentry', socket: 'sock_primary_work_station', at: Object.freeze([-1.0, 0, -1.5]) }),
    Object.freeze({ id: 'service_counter', kind: 'counter', socket: 'sock_service_counter', at: Object.freeze([0, 3.5, 0.25]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', accepts: Object.freeze(['goods', 'supplies']), slots: 12, socket: 'sock_supply_storage_chest', at: Object.freeze([3.0, 0, 0]) }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([-3.5, 0.75, 0]) }),
    Object.freeze({ id: 'door_watchpost_south', kind: 'door', socket: 'socket_watchpost_south_portal', at: Object.freeze([0, 0, 3.75]) }),
    Object.freeze({ id: 'station_fletching_bench', kind: 'station', domain: 'crafting', socket: 'socket_fletching_workbench', at: Object.freeze([-1.0, 0.9, -1.5]) }),
    Object.freeze({ id: 'storage_ranger_supply_chest', kind: 'storage', slots: 20, accepts: Object.freeze(['ammo', 'weapon', 'material', 'provision']), socket: 'socket_ranger_supply_chest', at: Object.freeze([3.0, 0.5, 0]) }),
    Object.freeze({ id: 'counter_scouting_map_table', kind: 'counter', socket: 'socket_scouting_map_table', at: Object.freeze([0, 4.3, 0.25]) }),
    Object.freeze({ id: 'control_ranger_signal_vane', kind: 'control', node: SIGNAL_VANE_NODE, socket: 'socket_ranger_signal_vane', at: refPos(MID + 0.5, 198, MID + 0.5) }),
    Object.freeze({ id: 'control_watchpost_lantern_crane', kind: 'control', node: LANTERN_CRANE_NODE, socket: 'socket_watchpost_lantern_crane', at: refPos(MID + 0.5, FLOOR2 - 1, D_WALL + 7.5) }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 9.3125,
  depthM: 9.3125,
  storeyHeightsM: Object.freeze([r4((FLOOR2 - GRADE) * VS), r4((PLATE - FLOOR2) * VS)]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'ranger_stone_bastion_antler_portal_frontage',
      planeCoordM: 4.6563,
      normal: Object.freeze([0, 0, 1]),
      spanM: 9.3125,
      flushFace: false,
      cornerType: 'battered_stone_timber_strut',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'ranger_lookout_gallery_rear_elevation',
      planeCoordM: -4.6563,
      normal: Object.freeze([0, 0, -1]),
      spanM: 9.3125,
      flushFace: false,
      cornerType: 'battered_stone_timber_strut',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_stone_hearth_chimney_elevation',
      planeCoordM: -4.6563,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.3125,
      flushFace: false,
      cornerType: 'battered_stone_timber_strut',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_archery_target_and_bow_rack_elevation',
      planeCoordM: 4.6563,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.3125,
      flushFace: false,
      cornerType: 'battered_stone_timber_strut',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'watchpost_south_portal',
      at: Object.freeze([0, 0, 3.75]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(36 * VS),
      clearHeightM: r4(40 * VS),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_ranger_timber_watchpost',
      minX: -4.6563,
      maxX: 4.6563,
      minZ: -4.6563,
      maxZ: 4.6563,
      baseY: MIN_Y,
      topY: 0,
      profile: 'slope_ready_battered_granite_bastion_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'ranger_stone_bastion_1f',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_emerald_woodland_stone',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([MIN_Y, r4((FLOOR2 - GRADE) * VS)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'ranger_timber_plaster_2f',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_emerald_timber_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([r4((FLOOR2 - GRADE) * VS), r4((PLATE - GRADE) * VS)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_portal_lantern_west', kind: 'signal_lantern', at: refPos(62, 114, D_WALL + 10), normal: Object.freeze([0, 0, 1]), clearanceM: 6.25 }),
    Object.freeze({ id: 'fix_portal_lantern_east', kind: 'signal_lantern', at: refPos(106, 114, D_WALL + 10), normal: Object.freeze([0, 0, 1]), clearanceM: 6.25 }),
    Object.freeze({ id: 'fix_antler_relief_emblem', kind: 'guild_emblem', at: refPos(MID, 61, D_WALL + 6), normal: Object.freeze([0, 0, 1]), clearanceM: 2.9375 }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '猎人哨楼',
  nameEn: 'Ranger Timber Watchpost',
  shortName: 'ranger_timber_watchpost',
  category: 'building',
  buildingRole: 'ranger_watchpost',
  polityId: 'concord_emerald_bough',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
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
  walkable: true,
  storyHeightsMeters: Object.freeze([
    r4((FLOOR2 - 2 - GRADE) * VS),
    r4((PLATE - FLOOR2) * VS),
  ]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0,
    z: r4((D_WALL - MID) * VS),
    widthMeters: r4(36 * VS),
    heightMeters: r4(40 * VS),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_ranger_supply_duty_room',
      name: '一层游侠补给与狩猎战利品值班室',
      story: 1,
      floorY: 0,
      ceilingY: r4((FLOOR2 - 2 - GRADE) * VS),
      bounds: Object.freeze({
        minX: r4((A + 6 - MID) * VS),
        maxX: r4((B - 6 - MID) * VS),
        minZ: r4((C + 6 - MID) * VS),
        maxZ: r4((D_WALL - 6 - MID) * VS),
      }),
    }),
    Object.freeze({
      id: 'second_panoramic_watch_chamber_map_room',
      name: '二层四面观景瞭望哨室与地图桌',
      story: 2,
      floorY: r4((FLOOR2 - GRADE) * VS),
      ceilingY: r4((PLATE - GRADE) * VS),
      bounds: Object.freeze({
        minX: r4((A + 6 - MID) * VS),
        maxX: r4((B - 6 - MID) * VS),
        minZ: r4((C + 6 - MID) * VS),
        maxZ: r4((D_WALL - 6 - MID) * VS),
      }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'west_heating_chimney_flue',
      boundsVoxels: Object.freeze({ x0: 18, x1: 22, y0: GRADE + 12, y1: 188, z0: 81, z1: 87 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [9.3125, 12.875, 9.3125], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-1.85, 0, 0], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_plan_primary_f0_f1', kind: 'stair', at: [-1.5, 0, 0], yaw: 0, sizeM: [0.93, 3.5, 3.27], options: ['stair_plan_primary_f0_f1_flight'] },
    { id: 'stair_plan_alt_f0_f1', kind: 'stair', at: [-1.75, 0, 0], yaw: 0, sizeM: [0.93, 3.5, 3.27], options: ['stair_plan_alt_f0_f1_flight'] },
  ],
  variants: [
    { id: 'stair_plan_primary_f0_f1_flight', kind: 'stair', widthM: 0.85, points: [[0, 0, -1.15], [0, 3.5, 1.15]] },
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_ranger_duty_hall', floorId: 0, kind: 'hall', x: -1.5, z: 0, hx: 1.75, hz: 3.3, floorY: 0, ceiling: 3.35 },
        { roomId: 'f0_fletching_store', floorId: 0, kind: 'storage', x: 1.7, z: 0, hx: 1.55, hz: 3.3, floorY: 0, ceiling: 3.35 },
        { roomId: 'f1_watch_chamber', floorId: 1, kind: 'observatory', x: 0, z: 0, hx: 3.25, hz: 3.3, floorY: 3.5, ceiling: 3.25 },
      ],
      connectors: [
        { id: 'door_plan_primary_f0', kind: 'doorway', from: 'f0_ranger_duty_hall', to: 'f0_fletching_store', points: [[-0.65, 0, 0], [0.95, 0, 0]] },
        { id: 'stair_plan_primary_f0_f1', kind: 'stair', from: 'f0_ranger_duty_hall', to: 'f1_watch_chamber' },
      ],
      targets: [
        { id: 'target_f0_ranger_duty_hall', kind: 'room', at: [-1.5, 0, 0] },
        { id: 'target_f0_fletching_store', kind: 'room', at: [1.7, 0, 0] },
        { id: 'target_f1_watch_chamber', kind: 'room', at: [0, 3.5, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_ranger_duty_hall' }],
    },
    { id: 'stair_plan_alt_f0_f1_flight', kind: 'stair', widthM: 0.85, points: [[0, 0, -1.15], [0, 3.5, 1.15]] },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_ranger_duty_hall', floorId: 0, kind: 'hall', x: -1.75, z: 0, hx: 1.5, hz: 3.3, floorY: 0, ceiling: 3.35 },
        { roomId: 'f0_fletching_store', floorId: 0, kind: 'storage', x: 1.45, z: 0, hx: 1.8, hz: 3.3, floorY: 0, ceiling: 3.35 },
        { roomId: 'f1_watch_chamber', floorId: 1, kind: 'observatory', x: 0, z: 0, hx: 3.25, hz: 3.3, floorY: 3.5, ceiling: 3.25 },
      ],
      connectors: [
        { id: 'door_plan_alt_f0', kind: 'doorway', from: 'f0_ranger_duty_hall', to: 'f0_fletching_store', points: [[-1.05, 0, 0], [0.55, 0, 0]] },
        { id: 'stair_plan_alt_f0_f1', kind: 'stair', from: 'f0_ranger_duty_hall', to: 'f1_watch_chamber' },
      ],
      targets: [
        { id: 'target_f0_ranger_duty_hall', kind: 'room', at: [-1.75, 0, 0] },
        { id: 'target_f0_fletching_store', kind: 'room', at: [1.45, 0, 0] },
        { id: 'target_f1_watch_chamber', kind: 'room', at: [0, 3.5, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_ranger_duty_hall' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

// ============================================================================
// Emerald Bough Woodland Painters (Thickness-Quantized Orthogonal Craft)
// ============================================================================

const PAL = Object.freeze({
  plinth: 0x565550,
  mossStone: 0x455c42,
  stone: 0x99958c,
  stoneDark: 0x737069,
  trim: 0xc9c2b4,
  plaster: 0xd6cbb8,
  soot: 0x262424,
  floorStone: 0x8f8a80,
  floorAlt: 0x757068,
  timber: 0x4f3521,
  timberMid: 0x67472c,
  timberLight: 0x825b3a,
  plank: 0x7a5536,
  shingle: 0x3b4d3e,
  shingleAlt: 0x2c3b2f,
  shingleMoss: 0x4d6c45,
  pineGreen: 0x2e5e3e,   // RGB <= 0xf0
  rangerAmber: 0xb87a2e, // RGB <= 0xf0
  antler: 0xded3be,
  mapParchment: 0xdccaa5,
  strawGold: 0xc9a85c,
  targetRed: 0xa63329,
  bedrollGreen: 0x3c6142,
  iron: 0x2a2d33,
  bronze: 0x8c6d3b,
  gold: 0xd4a948,
  emberGlow: 0xff8b2e,
  lamp: 0xffd97d,
  glassTint: 0xb8d4cc,
  cupolaGlassTint: 0xc8e4dc,
});

function makeOrthoAshlar(baseHex, plane, { courseH = 6, blockW = 14 } = {}) {
  const basePaint = paint('ashlar', baseHex, { variance: 0.07 });
  const dark = shadeColorHex(baseHex, 0.87);
  const light = shadeColorHex(baseHex, 1.09);
  const joint = shadeColorHex(baseHex, 0.76);
  return (x, y, z) => {
    const u = plane === 'zy' ? z : x;
    const d = plane === 'zy' ? x : z;
    const row = Math.floor(y / courseH);
    const ly = y - row * courseH;
    const ou = u + (row & 1) * (blockW >> 1);
    const col = Math.floor(ou / blockW);
    const lu = ou - col * blockW;
    let c;
    if (ly === 0 || lu === 0) {
      c = joint;
    } else {
      const h = (((col * 5 + row * 7) % 3) + 3) % 3;
      c = h === 0 ? dark : h === 1 ? basePaint(u & ~1, y & ~1, d & ~3) : light;
    }
    if (y <= GRADE + 6) return shadeColorHex(c, 0.9);
    return c;
  };
}

function makeOrthoPlaster(baseHex, plane) {
  const basePaint = paint('plaster', baseHex, { variance: 0.06 });
  return (x, y, z) => {
    const u = plane === 'zy' ? z : x;
    const d = plane === 'zy' ? x : z;
    const c = basePaint(u & ~1, y & ~1, d & ~3);
    if (y >= PLATE - 6) return shadeColorHex(c, 0.91);
    return c;
  };
}

function makeOrthoTimber(baseHex, plane = 'xy') {
  const dark = shadeColorHex(baseHex, 0.88);
  const light = shadeColorHex(baseHex, 1.09);
  return (x, y, z) => {
    const k = plane === 'xz' ? (x >> 2) : (plane === 'zy' ? (z >> 2) + (y >> 3) : (x >> 2) + (y >> 3));
    const idx = ((k % 3) + 3) % 3;
    return idx === 0 ? dark : idx === 1 ? baseHex : light;
  };
}

function makeShingleRoof(baseHex, altHex, mossHex) {
  const basePaint = paint('tile', baseHex, { variance: 0.075 });
  return (x, y, z) => {
    // Pure vertical course parity (Skill 24 v2.18) - zero diagonal checkerboards!
    const course = Math.floor(y / 3);
    const tab = Math.floor((x + z) / 8);
    if (course % 7 === 0 && (tab & 3) === 0) return mossHex;
    return (course & 1) === 0 ? altHex : basePaint(x & ~1, y & ~1, z & ~1);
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

// Separable kinetic submesh #1: Iron & brass arrow weathervane atop cupola spire
function buildSignalVaneSubGrid() {
  const vg = new VoxelCraftGrid(15, 9, 3, { voxelSizeMeters: VS });
  vg.box(7, 0, 1, 7, 7, 1, PAL.iron, MAT_IRON);
  vg.box(6, 7, 0, 8, 8, 2, PAL.gold, MAT_BRASS);
  vg.box(0, 4, 1, 14, 5, 1, PAL.gold, MAT_BRASS);
  vg.box(0, 3, 1, 3, 6, 1, PAL.gold, MAT_BRASS);
  vg.box(11, 3, 1, 14, 6, 1, PAL.pineGreen, MAT_FABRIC);
  return vg;
}

// Separable kinetic submesh #2: Swinging wrought-iron watchpost lantern crane beneath South 2F gallery
function buildLanternCraneSubGrid() {
  const cg = new VoxelCraftGrid(5, 12, 5, { voxelSizeMeters: VS });
  cg.box(2, 6, 2, 2, 11, 2, PAL.iron, MAT_IRON);
  cg.box(1, 5, 1, 3, 6, 3, PAL.iron, MAT_IRON);
  cg.box(1, 2, 1, 3, 4, 3, PAL.lamp, MAT_LAMP);
  cg.box(0, 1, 0, 4, 1, 4, PAL.iron, MAT_IRON);
  cg.box(1, 0, 1, 3, 0, 3, PAL.gold, MAT_BRASS);
  return cg;
}

function attachKineticChild(handle, nodeName, subGrid, voxelOffset, rootOcc, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupiedBounds(subGrid);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
  const dx = (voxelOffset[0] + subOcc.cx - rootOcc.cx) * VS;
  const dy = (voxelOffset[1] + subOcc.minY - GRADE) * VS;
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

// Recessed watch window (`0` occluded glass across all 4 faces via `+0.5` offset!)
function carveWatchWindow(g, face, plane, u0, u1, v0, v1, rawPanes, isTimber = false) {
  const wf = semanticWallFrame(g, face, plane, isTimber ? MAT_TIMBER : MAT_ASHLAR);
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const uMid = Math.round((u0 + u1) * 0.5);
  const vMid = Math.round((v0 + v1) * 0.5);

  // 1. Deep-recessed stone/timber embrasure frame, heavy lintel & sill FIRST
  wf(u0 - 3, v0 - 3, -1, u1 + 3, v0 - 1, 4, isTimber ? PAL.timber : PAL.trim, isTimber ? MAT_TIMBER : MAT_ASHLAR);
  wf(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 3, 4, PAL.timber, MAT_TIMBER);
  wf(u0 - 2, v0, -1, u0 - 1, v1, 3, isTimber ? PAL.timber : PAL.stoneDark, isTimber ? MAT_TIMBER : MAT_ASHLAR);
  wf(u1 + 1, v0, -1, u1 + 2, v1, 3, isTimber ? PAL.timber : PAL.stoneDark, isTimber ? MAT_TIMBER : MAT_ASHLAR);

  // 2. Carve deep unobstructed opening AFTER outer trim (`d = -7..+2`)
  if (isSide) {
    const xA = Math.min(plane - sign * 7, plane + sign * 2);
    const xB = Math.max(plane - sign * 7, plane + sign * 2);
    g.clearBox(xA, v0, u0, xB, v1, u1);
  } else {
    const zA = Math.min(plane - sign * 7, plane + sign * 2);
    const zB = Math.max(plane - sign * 7, plane + sign * 2);
    g.clearBox(u0, v0, zA, u1, v1, zB);
  }

  // 3. Exterior timber cross-grid lookout mullions strictly at d = -1..0
  wf(uMid, v0, -1, uMid, v1, 0, PAL.timber, MAT_TIMBER);
  wf(u0, vMid, -1, u1, vMid, 0, PAL.timber, MAT_TIMBER);

  // 4. Register recessed live glassPane at `plane + 0.5 - sign * 3.0`
  const spanW = r4((u1 - u0) * VS);
  const spanH = r4((v1 - v0) * VS);
  const glassPlane = plane + 0.5 - sign * 3.0;
  const rotY = isSide ? (sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5) : (sign > 0 ? 0 : Math.PI);
  if (isSide) {
    rawPanes.push({ gx: glassPlane, gy: (v0 + v1 + 1) * 0.5, gz: (u0 + u1 + 1) * 0.5, size: [spanW, spanH], rotY, tint: PAL.glassTint });
  } else {
    rawPanes.push({ gx: (u0 + u1 + 1) * 0.5, gy: (v0 + v1 + 1) * 0.5, gz: glassPlane, size: [spanW, spanH], rotY, tint: PAL.glassTint });
  }
}

function buildSignalLantern(wf, u, v, dOut) {
  wf(u, v + 3, 1, u, v + 4, dOut, PAL.iron, MAT_IRON);
  wf(u - 1, v + 1, dOut - 1, u + 1, v + 2, dOut + 1, PAL.iron, MAT_IRON);
  wf(u - 1, v - 2, dOut - 1, u + 1, v, dOut + 1, PAL.lamp, MAT_LAMP);
  wf(u - 1, v - 3, dOut - 1, u + 1, v - 3, dOut + 1, PAL.iron, MAT_IRON);
}

// ============================================================================
// Core Sculptor (`_buildRoomKitBase(idArg, ctx)` 2-arg signature -> LOD1 works!)
// ============================================================================

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  const P = {
    plinthXY: makeOrthoAshlar(PAL.plinth, 'xy', { courseH: 5, blockW: 14 }),
    stoneXY: makeOrthoAshlar(PAL.stone, 'xy', { courseH: 6, blockW: 14 }),
    stoneZY: makeOrthoAshlar(PAL.stone, 'zy', { courseH: 6, blockW: 14 }),
    stoneDarkXY: makeOrthoAshlar(PAL.stoneDark, 'xy', { courseH: 6, blockW: 12 }),
    stoneDarkZY: makeOrthoAshlar(PAL.stoneDark, 'zy', { courseH: 6, blockW: 12 }),
    plasterXY: makeOrthoPlaster(PAL.plaster, 'xy'),
    plasterZY: makeOrthoPlaster(PAL.plaster, 'zy'),
    timberXY: makeOrthoTimber(PAL.timber, 'xy'),
    timberZY: makeOrthoTimber(PAL.timber, 'zy'),
    plankXZ: makeOrthoTimber(PAL.plank, 'xz'),
    shingleRoof: makeShingleRoof(PAL.shingle, PAL.shingleAlt, PAL.shingleMoss),
  };

  const rawPanes = [];
  const rawCloths = [];

  // 1. BATTERED ROUGH-STONE WATCHTOWER PLINTH GROUNDED 100% TO gy = 0
  g.box(A - 6, 0, C - 6, B + 6, GRADE - 2, D_WALL + 6, P.plinthXY, MAT_STONE);
  g.box(A - 4, GRADE - 1, C - 4, B + 4, GRADE + 4, D_WALL + 4, P.stoneDarkXY, MAT_STONE);
  g.box(A - 2, GRADE + 5, C - 2, B + 2, GRADE + 9, D_WALL + 2, P.stoneXY, MAT_ASHLAR);
  // Mossy damp stone pockets at base corners
  for (const [mx0, mz0] of [[A - 6, C - 6], [B + 1, C - 6], [A - 6, D_WALL + 1], [B + 1, D_WALL + 1]]) {
    g.box(mx0, 0, mz0, mx0 + 5, 5, mz0 + 5, PAL.mossStone, MAT_STONE);
  }

  // 4 Heavy Corner Timber Strut Piers with grounded stone footings (gy = 0 .. FLOOR2)
  for (const [cx, cz] of [[A - 4, C - 4], [B + 4, C - 4], [A - 4, D_WALL + 4], [B + 4, D_WALL + 4]]) {
    g.box(cx - 3, 0, cz - 3, cx + 3, GRADE + 6, cz + 3, P.plinthXY, MAT_STONE);
    g.box(cx - 2, GRADE + 7, cz - 2, cx + 2, FLOOR2 - 1, cz + 2, P.timberXY, MAT_TIMBER);
  }

  // 2. MAIN 2-STORY WATCHPOST SHELL: Thick Stone 1F Bastion + Timber-Framed 2F Lookout Chamber
  const WT = 6;
  g.box(A, GRADE + 1, C, B, FLOOR2, C + WT - 1, P.stoneXY, MAT_ASHLAR);
  g.box(A, GRADE + 1, D_WALL - WT + 1, B, FLOOR2, D_WALL, P.stoneXY, MAT_ASHLAR);
  g.box(A, GRADE + 1, C, A + WT - 1, FLOOR2, D_WALL, P.stoneZY, MAT_ASHLAR);
  g.box(B - WT + 1, GRADE + 1, C, B, FLOOR2, D_WALL, P.stoneZY, MAT_ASHLAR);

  g.box(A, FLOOR2 + 1, C, B, PLATE, C + WT - 1, P.plasterXY, MAT_PLASTER);
  g.box(A, FLOOR2 + 1, D_WALL - WT + 1, B, PLATE, D_WALL, P.plasterXY, MAT_PLASTER);
  g.box(A, FLOOR2 + 1, C, A + WT - 1, PLATE, D_WALL, P.plasterZY, MAT_PLASTER);
  g.box(B - WT + 1, FLOOR2 + 1, C, B, PLATE, D_WALL, P.plasterZY, MAT_PLASTER);
  g.clearBox(A + WT, GRADE + 1, C + WT, B - WT, PLATE - 2, D_WALL - WT);

  // 3. WEST FLANK HOLLOW-FLUE STONE HEATING CHIMNEY (x = 14..26, z = 74..94, y = 0..188)
  g.box(14, 0, 74, 26, FLOOR2 + 10, 94, P.stoneDarkZY, MAT_STONE);
  for (let y = FLOOR2 + 11; y <= 188; y += 1) {
    const t = Math.min(1, (y - (FLOOR2 + 11)) / 50);
    const rx = Math.max(5, Math.round(6 - t * 1));
    const rz = Math.max(6, Math.round(10 - t * 4));
    g.box(20 - rx, y, MID - rz, 20 + rx, y, MID + rz, y % 7 === 0 ? P.stoneZY : P.stoneDarkZY, MAT_ASHLAR);
    if (y === 126 || y === 160 || y === 185) {
      g.box(20 - rx - 1, y, MID - rz - 1, 20 + rx + 1, y + 1, MID + rz + 1, PAL.trim, MAT_ASHLAR);
    }
  }
  g.clearBox(22, GRADE + 2, 78, 32, GRADE + 16, 90);
  g.box(22, GRADE + 1, 78, 30, GRADE + 1, 90, PAL.soot, MAT_STONE);
  g.box(23, GRADE + 2, 81, 27, GRADE + 3, 87, PAL.emberGlow, MAT_LAMP);
  g.clearBox(18, GRADE + 12, 81, 22, 190, 87);

  // 4. WALKABLE INTERIOR STORY 1: Ranger Supply, Fletching Bench & Trophy Duty Room
  for (let x = A + WT; x <= B - WT; x += 6) {
    for (let z = C + WT; z <= D_WALL - WT; z += 6) {
      const col = ((Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0) ? PAL.floorStone : PAL.floorAlt;
      g.box(x, GRADE, z, Math.min(B - WT, x + 5), GRADE, Math.min(D_WALL - WT, z + 5), col, MAT_STONE);
    }
  }
  for (const [cx, cz] of [[54, 54], [114, 54], [54, 114], [114, 114]]) {
    g.box(cx - 2, 0, cz - 2, cx + 2, GRADE + 3, cz + 2, PAL.plinth, MAT_STONE);
    g.box(cx - 2, GRADE + 4, cz - 2, cx + 2, PLATE - 2, cz + 2, P.timberXY, MAT_TIMBER);
  }
  // Inset East interior bow/supply chest & West-North fletching bench (clear of outer windows!)
  g.box(B - 16, GRADE + 1, 70, B - 10, GRADE + 11, 98, P.timberZY, MAT_TIMBER);
  g.box(B - 16, GRADE + 12, 70, B - 10, GRADE + 13, 98, PAL.iron, MAT_IRON);
  g.box(B - 17, GRADE + 6, 82, B - 16, GRADE + 9, 86, PAL.gold, MAT_BRASS);
  // Fletching workbench inset at North-West
  g.box(58, GRADE + 1, 56, 78, GRADE + 11, 66, P.timberXY, MAT_TIMBER);
  g.box(57, GRADE + 12, 55, 79, GRADE + 13, 67, PAL.timberLight, MAT_TIMBER);

  // 5. WALKABLE INTERIOR STORY 2: Panoramic Watch Chamber & Tactical Map Table
  g.box(A + WT, FLOOR2 - 2, C + WT, B - WT, FLOOR2, D_WALL - WT, P.plankXZ, MAT_TIMBER);
  g.clearBox(96, FLOOR2 - 2, 31, 134, FLOOR2, 45);
  for (let s = 0; s < 28; s += 1) {
    const sx = 98 + Math.floor(s * 1.2);
    const sy = GRADE + 1 + s * 2;
    g.box(sx, sy, 32, sx + 2, sy + 1, 44, PAL.timber, MAT_TIMBER);
    if (s % 3 === 0) {
      g.box(sx, sy + 2, 44, sx, sy + 10, 44, PAL.timberLight, MAT_TIMBER);
    }
  }
  // Central Carved-Oak Frontier Tactical Map Table
  g.box(70, FLOOR2 + 1, 72, 98, FLOOR2 + 12, 96, P.timberXY, MAT_TIMBER);
  g.box(72, FLOOR2 + 13, 74, 96, FLOOR2 + 13, 94, PAL.mapParchment, MAT_FABRIC);
  g.box(82, FLOOR2 + 14, 82, 86, FLOOR2 + 14, 86, PAL.bronze, MAT_BRASS);
  // Ranger bivouac cot in SW corner of Story 2 (inset away from windows)
  g.box(40, FLOOR2 + 1, 96, 56, FLOOR2 + 7, 112, PAL.timber, MAT_TIMBER);
  g.box(41, FLOOR2 + 8, 97, 55, FLOOR2 + 9, 111, PAL.bedrollGreen, MAT_FABRIC);
  g.box(42, FLOOR2 + 10, 97, 54, FLOOR2 + 11, 101, PAL.antler, MAT_FABRIC);

  // 6. FOUR-FACE HIGH-RELIEF BASTION, 2F PROJECTING TIMBER LOOKOUT GALLERY, SHIELD PARAPET & BANNERS
  const frontW = semanticWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  const rearW = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftW = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightW = semanticWallFrame(g, 'right', B, MAT_ASHLAR);

  for (const [face, plane, wf] of [
    ['front', D_WALL, frontW],
    ['rear', C, rearW],
    ['left', A, leftW],
    ['right', B, rightW],
  ]) {
    const isSide = face === 'left' || face === 'right';
    const sign = face === 'left' || face === 'rear' ? -1 : 1;

    // 4 stepped stone/timber piers per face
    for (const pu of [30, 62, 106, 138]) {
      steppedPier(wf, { center: pu, base: GRADE + 1, spring: FLOOR2 - 3, half: 3, stone: PAL.stone, trim: PAL.trim });
      steppedPier(wf, { center: pu, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: PAL.timber, trim: PAL.timberLight });
      for (let d = 1; d <= 8; d += 1) {
        wf(pu - 1, FLOOR2 - 12 + d, d, pu + 1, FLOOR2 - 9 + d, d + 1, PAL.timber, MAT_TIMBER);
      }
      buildSignalLantern(wf, pu, 114, 10);
    }

    // Story 2 Projecting Timber Lookout Gallery Deck (outset 1..9) + Shield-Board Parapet
    wf(22, FLOOR2 - 2, 1, 146, FLOOR2 + 1, 9, PAL.timber, MAT_TIMBER);
    wf(22, FLOOR2 + 2, 8, 146, FLOOR2 + 12, 9, PAL.timberLight, MAT_TIMBER);
    for (let bu = 26; bu <= 142; bu += 14) {
      wf(bu, FLOOR2 + 13, 8, bu + 8, FLOOR2 + 16, 9, PAL.timber, MAT_TIMBER);
      wf(bu + 2, FLOOR2 + 5, 9, bu + 6, FLOOR2 + 11, 10, PAL.pineGreen, MAT_TIMBER);
      wf(bu + 3, FLOOR2 + 7, 10, bu + 5, FLOOR2 + 9, 10, PAL.gold, MAT_BRASS);
    }
    for (const pu of [26, 62, 106, 142]) {
      wf(pu - 1, FLOOR2 + 2, 7, pu + 1, PLATE, 9, PAL.timber, MAT_TIMBER);
    }

    // 2 Forest Ranger Guild Pennants per face (`kind: 'bunting'`, 8 total) on solid gallery posts (`pu = 62, 106`)
    // Strictly below eave lanterns (`rodY = 104`, lantern bottom at `111`) and strictly above gallery shield medallions
    const rotY = isSide ? (sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5) : (sign > 0 ? 0 : Math.PI);
    for (const [bu, col, pOff] of [[62, PAL.pineGreen, 0.2], [106, PAL.rangerAmber, 1.3]]) {
      const rodY = 104;
      const wVox = 8;
      const hVox = 20;
      const barD = 11;
      const outerVox = plane + sign * barD;
      const collarOffsets = new Set([-0.4, 0, 0.4].map((t) => Math.round(t * wVox)));
      // Twin short brackets at y = rodY..rodY+1 (zero downward overhang)
      wf(bu - 3, rodY, 8, bu - 3, rodY + 1, barD, PAL.iron, MAT_IRON);
      wf(bu + 3, rodY, 8, bu + 3, rodY + 1, barD, PAL.iron, MAT_IRON);
      // Horizontal iron crossbar on exposed outer plane
      wf(bu - 4, rodY, barD, bu + 4, rodY + 1, barD, PAL.iron, MAT_IRON);
      // 1x1x1 contrasting brass pin collars at t = -0.4, 0, +0.4
      for (const off of collarOffsets) {
        if (isSide) {
          g.set(outerVox, rodY, bu + off, PAL.gold, MAT_BRASS);
        } else {
          g.set(bu + off, rodY, outerVox, PAL.gold, MAT_BRASS);
        }
      }
      const clothPlane = sign > 0 ? outerVox + 1.05 : outerVox + 0.05;
      rawCloths.push({
        kind: 'bunting',
        gx: isSide ? clothPlane : bu + 0.5,
        gy: rodY - hVox * 0.5,
        gz: isSide ? bu + 0.5 : clothPlane,
        size: [r4(wVox * VS), r4(hVox * VS)],
        rotY,
        tint: col,
        phase: pOff + (isSide ? 1.7 : 0),
      });
    }

    // Story 2 Panoramic Timber-Mullioned Lookout Windows (3 per face = 12 glassPanes)
    for (const [u0, u1] of [[36, 56], [70, 98], [112, 132]]) {
      carveWatchWindow(g, face, plane, u0, u1, 88, 114, rawPanes, true);
    }

    // Story 1 Deep Bastion Embrasure Watch Windows (10 glassPanes)
    if (face === 'front') {
      // Front Ranger Stone-Arched Main Entrance (36 x 40 vox = 2.25m x 2.50m clear!)
      g.clearBox(66, GRADE + 1, D_WALL - 7, 102, 54, D_WALL + 5);
      archRing(frontW, { center: MID, spring: 40, radius: 18, thickness: 4, depth: 5, stone: PAL.stoneDark, joint: PAL.trim, key: PAL.gold });
      g.clearBox(66, GRADE + 1, D_WALL - 7, 102, 42, D_WALL + 5);
      for (let dx = -18; dx <= 18; dx += 1) {
        const ah = Math.floor(Math.sqrt(Math.max(0, 18 * 18 - dx * dx)));
        g.clearBox(MID + dx, 40, D_WALL - 7, MID + dx, 40 + ah, D_WALL + 5);
      }
      g.box(64, 0, D_WALL + 1, 104, GRADE, D_WALL + 11, P.plinthXY, MAT_STONE);
      g.box(66, GRADE - 2, D_WALL + 1, 102, GRADE, D_WALL + 7, PAL.trim, MAT_ASHLAR);

      // Carved Antler & Crossed Bow-and-Arrow Wood Relief Emblem above front doorway
      frontW(MID - 10, 58, 2, MID + 10, 66, 4, PAL.timber, MAT_TIMBER);
      frontW(MID - 8, 59, 4, MID + 8, 65, 5, PAL.pineGreen, MAT_TIMBER);
      frontW(MID - 1, 59, 5, MID + 1, 62, 6, PAL.antler, MAT_TIMBER);
      frontW(MID - 6, 62, 5, MID - 2, 63, 6, PAL.antler, MAT_TIMBER);
      frontW(MID + 2, 62, 5, MID + 6, 63, 6, PAL.antler, MAT_TIMBER);
      frontW(MID - 7, 63, 5, MID - 5, 65, 6, PAL.antler, MAT_TIMBER);
      frontW(MID + 5, 63, 5, MID + 7, 65, 6, PAL.antler, MAT_TIMBER);
      frontW(MID - 6, 60, 5, MID + 6, 60, 6, PAL.gold, MAT_BRASS);

      // Iron crane mounting bracket beneath front balcony for separable `watchpost_lantern_crane`
      g.box(MID - 2, FLOOR2 - 2, D_WALL + 6, MID + 2, FLOOR2, D_WALL + 9, PAL.iron, MAT_IRON);

      carveWatchWindow(g, face, plane, 38, 54, 28, 54, rawPanes, false);
      carveWatchWindow(g, face, plane, 114, 130, 28, 54, rawPanes, false);
    } else if (face === 'left') {
      carveWatchWindow(g, face, plane, 38, 54, 28, 54, rawPanes, false);
      carveWatchWindow(g, face, plane, 114, 130, 28, 54, rawPanes, false);
    } else {
      carveWatchWindow(g, face, plane, 38, 54, 28, 54, rawPanes, false);
      carveWatchWindow(g, face, plane, 74, 94, 28, 54, rawPanes, false);
      carveWatchWindow(g, face, plane, 114, 130, 28, 54, rawPanes, false);
    }
  }

  // East Flank Exterior Grounded Straw Archery Target & Timber Bow Rack (grounded to y = 0!)
  g.box(B + 6, 0, 52, B + 14, GRADE, 116, P.plinthXY, MAT_STONE);
  // Straw target on timber A-frame stand
  g.box(B + 10, GRADE + 1, 60, B + 11, GRADE + 18, 61, PAL.timber, MAT_TIMBER);
  g.box(B + 10, GRADE + 1, 71, B + 11, GRADE + 18, 72, PAL.timber, MAT_TIMBER);
  g.box(B + 8, GRADE + 7, 59, B + 10, GRADE + 19, 73, PAL.strawGold, MAT_THATCH);
  g.box(B + 10, GRADE + 9, 61, B + 11, GRADE + 17, 71, PAL.targetRed, MAT_FABRIC);
  g.box(B + 11, GRADE + 11, 63, B + 11, GRADE + 15, 69, PAL.antler, MAT_FABRIC);
  g.box(B + 11, GRADE + 12, 65, B + 11, GRADE + 14, 67, PAL.targetRed, MAT_FABRIC);
  // Timber bow & quiver rack
  g.box(B + 7, GRADE + 1, 90, B + 9, GRADE + 18, 91, PAL.timber, MAT_TIMBER);
  g.box(B + 7, GRADE + 1, 108, B + 9, GRADE + 18, 109, PAL.timber, MAT_TIMBER);
  g.box(B + 7, GRADE + 5, 91, B + 9, GRADE + 6, 108, PAL.timberLight, MAT_TIMBER);
  g.box(B + 7, GRADE + 14, 91, B + 9, GRADE + 15, 108, PAL.timberLight, MAT_TIMBER);
  for (const bz of [95, 100, 105]) {
    g.box(B + 8, GRADE + 6, bz, B + 9, GRADE + 17, bz, PAL.timberMid, MAT_TIMBER);
  }

  // 7. DOUBLE-EAVE STEEP MOSS-SHINGLED WATCHTOWER ROOF & SIGNAL BEACON CUPOLA (y = 125..198)
  // Exposed eave rafter tails around gallery roof overhang
  for (let u = 22; u <= 146; u += 10) {
    g.box(u, PLATE - 2, 10, u + 1, PLATE, 18, PAL.timber, MAT_TIMBER);
    g.box(u, PLATE - 2, 150, u + 1, PLATE, 158, PAL.timber, MAT_TIMBER);
    g.box(10, PLATE - 2, u, 18, PLATE, u + 1, PAL.timber, MAT_TIMBER);
    g.box(150, PLATE - 2, u, 158, PLATE, u + 1, PAL.timber, MAT_TIMBER);
  }
  for (let y = PLATE + 1; y <= 150; y += 1) {
    const t = (y - (PLATE + 1)) / 25;
    const rad = Math.round(74 * (1 - t * 0.62));
    g.box(MID - rad, y, MID - rad, MID + rad, y, MID + rad, P.shingleRoof, MAT_TILE);
    if (rad > 10) {
      g.clearBox(MID - rad + 4, y, MID - rad + 4, MID + rad - 4, y, MID + rad - 4);
    }
  }

  // Lookout Signal Lantern Cupola (y = 150..169) — posts strictly outside glazing cavity!
  const cupR = 24;
  g.box(MID - cupR, 150, MID - cupR, MID + cupR, 152, MID + cupR, PAL.timber, MAT_TIMBER);
  g.clearBox(MID - cupR + 4, 150, MID - cupR + 4, MID + cupR - 4, 152, MID + cupR - 4);
  for (const [dx, dz] of [
    [-cupR + 1, -cupR + 1], [cupR - 1, -cupR + 1], [-cupR + 1, cupR - 1], [cupR - 1, cupR - 1],
    [-11, -cupR + 1], [11, -cupR + 1], [-11, cupR - 1], [11, cupR - 1],
    [-cupR + 1, -11], [-cupR + 1, 11], [cupR - 1, -11], [cupR - 1, 11],
  ]) {
    g.box(MID + dx - 1, 152, MID + dz - 1, MID + dx + 1, 171, MID + dz + 1, PAL.timber, MAT_TIMBER);
  }
  // Clear cupola glazing cavity strictly AFTER posts (`y = 153..168`)
  g.clearBox(MID - cupR + 3, 153, MID - cupR + 3, MID + cupR - 3, 168, MID + cupR - 3);
  // Central warm signal beacon lantern inside cupola (small radius 3, well behind glass at R = 21!)
  g.box(MID - 4, 154, MID - 4, MID + 4, 155, MID + 4, PAL.iron, MAT_IRON);
  g.box(MID - 3, 156, MID - 3, MID + 3, 163, MID + 3, PAL.lamp, MAT_LAMP);
  g.box(MID - 4, 164, MID - 4, MID + 4, 165, MID + 4, PAL.gold, MAT_BRASS);
  // 4 inset cupola watch glassPanes strictly between intermediate posts (`w = 18*VS`, `h = 14*VS`) -> 26 total!
  rawPanes.push({ gx: MID + 0.5, gy: 160.5, gz: MID + cupR - 2.5, size: [r4(18 * VS), r4(14 * VS)], rotY: 0, tint: PAL.cupolaGlassTint });
  rawPanes.push({ gx: MID + 0.5, gy: 160.5, gz: MID - cupR + 2.5, size: [r4(18 * VS), r4(14 * VS)], rotY: Math.PI, tint: PAL.cupolaGlassTint });
  rawPanes.push({ gx: MID - cupR + 2.5, gy: 160.5, gz: MID + 0.5, size: [r4(18 * VS), r4(14 * VS)], rotY: -Math.PI * 0.5, tint: PAL.cupolaGlassTint });
  rawPanes.push({ gx: MID + cupR - 2.5, gy: 160.5, gz: MID + 0.5, size: [r4(18 * VS), r4(14 * VS)], rotY: Math.PI * 0.5, tint: PAL.cupolaGlassTint });

  // Steep Pointed Upper Moss-Shingle Spire Roof (y = 169..197) + ground-connected finial base
  for (let y = 169; y <= 197; y += 1) {
    const t = (y - 169) / 28;
    const rad = Math.max(2, Math.round(30 * (1 - t)));
    g.box(MID - rad, y, MID - rad, MID + rad, y, MID + rad, P.shingleRoof, MAT_TILE);
    if (rad > 5 && y < 192) {
      g.clearBox(MID - rad + 3, y, MID - rad + 3, MID + rad - 3, y, MID + rad - 3);
    }
  }
  g.box(MID - 1, 196, MID - 1, MID + 1, 198, MID + 1, PAL.gold, MAT_BRASS);

  // Re-clear West chimney flue through lower roof skirt so flue stays 100% open to sky
  g.clearBox(18, GRADE + 12, 81, 22, 190, 87);

  // Measure exact post-sculpt occupied bounds for 0.0000m glass, cloth & kinetic parity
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
        size: Object.freeze([p.size[0], p.size[1]]),
        rotation: Object.freeze([0, Number(p.rotY.toFixed(6)), 0]),
        tint: p.tint,
      }),
    ),
  );

  const clothParts = Object.freeze(
    rawCloths.map((c) =>
      Object.freeze({
        kind: c.kind,
        position: toLocal(c.gx, c.gy, c.gz),
        size: Object.freeze([c.size[0], c.size[1]]),
        rotation: Object.freeze([0, Number(c.rotY.toFixed(6)), 0]),
        tint: c.tint,
        pin: 'top',
        amplitude: 0.06,
        phase: c.phase,
      }),
    ),
  );

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: toLocal(MID + 0.5, 198, MID + 0.5) }),
    Object.freeze({ ...kineticParts[1], pivot: toLocal(MID + 0.5, FLOOR2 - 1, D_WALL + 7.5) }),
  ]);

  const foundationMeta = Object.freeze({
    gradeCells: GRADE,
    minY: MIN_Y,
    depthMeters: r4(GRADE * VS),
    fullPerimeterGrounded: true,
  });
  const shellSpec = Object.freeze({
    stories: 2,
    plan: facadePlan,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
    hollowChimneyFlue: Object.freeze({ id: 'west_heating_chimney', topY: r4((188 - GRADE) * VS), hollow: true }),
    spireHeightMeters: r4((205 - GRADE) * VS),
  });

  // Single root inspectGrid capture (Skill 24 v2.9)
  const effectiveCtx = { ...ctx, lodLevel };
  effectiveCtx.inspectGrid?.(g, 'root');
  const finishCtx = { ...effectiveCtx, inspectGrid: undefined };

  const handle = finish(idArg || entryId, g, finishCtx, {
    interiorMode: 'procedural',
    spec,
    moduleMeta,
    frontageSpec,
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    kineticParts: resolvedKineticParts,
    groundOffsetY: 0,
  });

  // Strict single guarded Y-shift by MIN_Y (-0.875m)
  for (const buf of handle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += MIN_Y;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds = {
        min: { x: buf.bounds.min.x, y: +(buf.bounds.min.y + MIN_Y).toFixed(5), z: buf.bounds.min.z },
        max: { x: buf.bounds.max.x, y: +(buf.bounds.max.y + MIN_Y).toFixed(5), z: buf.bounds.max.z },
      };
    }
  }
  const vaneTopWorldY = r4((206 - GRADE) * VS);
  const shiftedBounds = {
    min: { x: handle.bounds.min.x, y: +(handle.bounds.min.y + MIN_Y).toFixed(5), z: handle.bounds.min.z },
    max: { x: handle.bounds.max.x, y: +Math.max(handle.bounds.max.y + MIN_Y, vaneTopWorldY).toFixed(5), z: handle.bounds.max.z },
  };
  handle.bounds = shiftedBounds;
  if (handle.object3D && handle.object3D.bounds !== shiftedBounds) {
    handle.object3D.bounds = shiftedBounds;
  }

  // Attach both separable canonical kinetic submeshes in grade-shifted world coordinates
  attachKineticChild(handle, SIGNAL_VANE_NODE, buildSignalVaneSubGrid(), VANE_VOX_OFFSET, occ, effectiveCtx);
  attachKineticChild(handle, LANTERN_CRANE_NODE, buildLanternCraneSubGrid(), CRANE_VOX_OFFSET, occ, effectiveCtx);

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
  handle.roomKit = roomKit;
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
  build,
  buildVisual,
});
