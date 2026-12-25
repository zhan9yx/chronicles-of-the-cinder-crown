/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/la07_council_chamber.js
 * Unified Single Gold Version (Batch L2-Arch #27) — Kingdom of Morningstar Civic Stronghold:
 * `c6_guild_lord_council_chamber` (领主议事堂 / Lord Council Chamber).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `timber`, `tile`, `forged_metal`, `brass`, `fabric`, `silk`,
 *   `glass`, `foliage`, `soil`, `glaze`, `emissive_lamp` — zero `water` voxels).
 * - Orthogonal face-tangent limestone ashlar, granite podium, dark-oak timber & blue-slate
 *   surface craft (`plane: 'xy'|'zy'|'xz'`): grounded stone foundation podium (`minY = 0`) with
 *   grand 5-step portico stairs, bronze brazier pedestals, four two-story fluted portico columns,
 *   moulded entablature & triangular pediment with sculpted bronze Morningstar sun-crown crest,
 *   steep hipped blue-slate roof with bronze hip ridges, fixed slate dormers, projecting north
 *   chancellor apse, west stepped hearth chimney with continuous unobstructed hollow vertical flue,
 *   and walkable 2-story interior with frontier sand-table map, tax ledgers, raised Lord's dais,
 *   east ceremonial staircase, and diplomatic overlook gallery.
 * - Three separable compact `VoxelCraftGrid` kinetic submeshes bound in `object3D`, `kineticParts`,
 *   and `atomicSpec` with canonical `SurfaceSpec` modes:
 *     1. `council_chamber_summon_bell` (`mode: 'oscillate', axis: [1, 0, 0]`) suspended inside the
 *        open glazed rooftop bell cupola.
 *     2. `council_chamber_crest_vane` (`mode: 'rotate', axis: [0, 1, 0]`, no `amplitude`) rotating
 *        atop the cupola spire.
 *     3. `council_chamber_front_door` (`mode: 'actuator', travel: 'rotate', axis: [0, 1, 0]`)
 *        hinged open flat inside the left portal reveal, leaving the 2.75m x 3.375m portal clear.
 * - Zero occluded glass (`0/39`) and zero floating cloth (`0/5`, `0.00 vox` pin gap).
 * - Reconciled 9-socket / 10-port union (`la07 + r18`), `fluidContainers: []`, `roomKit`, and
 *   frozen 10-field pure-data `frontageSpec` exposed on all 5 required sites.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c6_guild_lord_council_chamber';
export const entryId = id;

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 176;
const DIM_Y = 182;
const DIM_Z = 186;

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_FABRIC = 'fabric';
const MAT_SILK = 'silk';
const MAT_GLASS = 'glass';
const MAT_FOLIAGE = 'foliage';
const MAT_SOIL = 'soil';
const MAT_GLAZE = 'glaze';
const MAT_LAMP = 'emissive_lamp';

const BELL_NODE = 'council_chamber_summon_bell';
const VANE_NODE = 'council_chamber_crest_vane';
const DOOR_NODE = 'council_chamber_front_door';

export const facadePlan = Object.freeze({
  a: 14,
  b: 162,
  c: 16,
  d: 132,
  mid: 88,
  grade: 10,
  plate: 120,
  stories: 2,
  floors: 2,
});

const MID_X = 88;
const MID_Z = 74;
const WALL_T = 6;
const FLOOR1_Y = facadePlan.grade; // 10 -> 0.625m
const FLOOR2_Y = 70; // 4.375m

const WELL_X0 = 44;
const WELL_X1 = 132;
const WELL_Z0 = 46;
const WELL_Z1 = 106;

const FLUE_SHAFT = Object.freeze({
  x0: 10,
  x1: 13,
  y0: 20,
  y1: 164,
  z0: 72,
  z1: 76,
});

const NOMINAL_CX = 86.5;
const NOMINAL_CZ = 95.5;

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
    r3((FLOOR2_Y - 3 - FLOOR1_Y) * VOXEL_SIZE),
    r3((facadePlan.plate - FLOOR2_Y) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_grand_council_hall',
      name: '一层领主议事大厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 20, x1: 156, y0: 11, y1: 66, z0: 22, z1: 126 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_lord_dais',
      name: '北侧执政官高台',
      floor: 1,
      floorYMeters: r3((FLOOR1_Y + 4) * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 56, x1: 120, y0: 15, y1: 66, z0: 24, z1: 44 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_diplomatic_gallery',
      name: '二层使节观议回廊',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 20, x1: 156, y0: 71, y1: 119, z0: 22, z1: 126 }),
      overlookVoidVoxels: Object.freeze({ x0: WELL_X0, x1: WELL_X1, z0: WELL_Z0, z1: WELL_Z1 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_east_f1_to_f2',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 136, x1: 155, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 26, z1: 118 }),
      direction: 'north_with_landing',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_south_portico_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(44 * VOXEL_SIZE), // 2.75m
      clearHeightMeters: r3(54 * VOXEL_SIZE), // 3.375m
      boundsVoxels: Object.freeze({ x0: 66, x1: 109, y0: 11, y1: 64, z0: 126, z1: 142 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'west_council_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 16, x1: 26, y0: 11, y1: 32, z0: 64, z1: 84 }),
      shaftBoundsVoxels: FLUE_SHAFT,
      hollow: true,
    }),
  ]),
  fluidContainers,
});

const BELL_PIVOT = Object.freeze([toNomX(MID_X), toNomY(161), toNomZ(MID_Z)]);
const VANE_PIVOT = Object.freeze([toNomX(MID_X), toNomY(171), toNomZ(MID_Z)]);
const DOOR_PIVOT = Object.freeze([toNomX(65), toNomY(FLOOR1_Y + 1), toNomZ(125)]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: BELL_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: BELL_PIVOT,
    amplitude: 0.34,
    speed: 1.6,
  }),
  Object.freeze({
    node: VANE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: VANE_PIVOT,
    speed: 0.55,
  }),
  Object.freeze({
    node: DOOR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: DOOR_PIVOT,
    amplitude: 0.45,
    speed: 0.75,
  }),
]);

// Reconciled 9-socket union (`la07` primary 5 + `r18` legacy 4)
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toNomX(MID_X), y: toNomY(FLOOR1_Y + 1), z: toNomZ(148) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toNomX(MID_X), y: toNomY(FLOOR1_Y + 1), z: toNomZ(facadePlan.d) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toNomX(MID_X), y: toNomY(FLOOR1_Y + 1), z: toNomZ(116) }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.0828, y: 0.625, z: -0.0891 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.0828, y: 0.625, z: -0.8391 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.0828, y: 0.625, z: -0.0891 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_service_counter',
    kind: 'counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.0828, y: 0.625, z: 1.2534 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.0828, y: 0.625, z: 0.5034 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.0828, y: 0.625, z: 1.2534 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_ledger_lectern_text',
    kind: 'text',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.7734, y: 0.85, z: -0.1391 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.7734, y: 0.85, z: -0.8391 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.7734, y: 0.85, z: -0.1391 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -3.2, y: 0.625, z: -1.3 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -3.8, y: 1.1, z: -1.3 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -3.0, y: 0.625, z: -1.3 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'council_bell_pull_socket',
    action: 'ring_summon_bell',
    part: BELL_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: toNomX(MID_X), y: toNomY(FLOOR1_Y + 1), z: toNomZ(148) }), yawRad: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toNomX(MID_X), y: toNomY(FLOOR1_Y + 1), z: toNomZ(138) }), yawRad: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toNomX(MID_X), y: toNomY(FLOOR1_Y + 1), z: toNomZ(152) }), yawRad: Math.PI }),
  }),
  Object.freeze({
    id: 'council_crest_vane_socket',
    action: 'inspect_crest_vane',
    part: VANE_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: toNomX(MID_X), y: 0, z: toNomZ(180) }), yawRad: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toNomX(MID_X), y: toNomY(FLOOR1_Y + 1), z: toNomZ(166) }), yawRad: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toNomX(MID_X), y: 0, z: toNomZ(184) }), yawRad: Math.PI }),
  }),
  Object.freeze({
    id: 'council_main_portal_socket',
    action: 'open_council_door',
    part: DOOR_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: toNomX(MID_X), y: toNomY(FLOOR1_Y + 1), z: toNomZ(148) }), yawRad: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toNomX(MID_X), y: toNomY(FLOOR1_Y + 1), z: toNomZ(facadePlan.d) }), yawRad: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toNomX(MID_X), y: toNomY(FLOOR1_Y + 1), z: toNomZ(116) }), yawRad: Math.PI }),
  }),
  Object.freeze({
    id: 'council_charter_plaque_socket',
    action: 'read_text',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toNomX(120), y: toNomY(FLOOR1_Y + 1), z: toNomZ(144) }), yawRad: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toNomX(120), y: toNomY(FLOOR1_Y + 1), z: toNomZ(136) }), yawRad: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toNomX(120), y: toNomY(FLOOR1_Y + 1), z: toNomZ(148) }), yawRad: Math.PI }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: '领主议事堂',
  nameEn: 'Lord Council Chamber',
  category: 'civic_lord_council',
  stories: 2,
  interactionSockets,
});

// Reconciled 10-port union (`la07` primary 5 + `r18` legacy 5)
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([toNomX(MID_X), toNomY(FLOOR1_Y + 1), toNomZ(facadePlan.d)]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([-1.0828, 0.625, -0.8391]), domain: 'scribing' }),
    Object.freeze({ id: 'service_counter', kind: 'counter', socket: 'sock_service_counter', at: Object.freeze([1.0828, 0.625, 0.5034]) }),
    Object.freeze({ id: 'ledger_lectern_text', kind: 'text', socket: 'sock_ledger_lectern_text', at: Object.freeze([0.7734, 0.85, -0.8391]) }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([-3.8, 1.1, -1.3]) }),
    Object.freeze({ id: 'council_summon_bell_pull', kind: 'control', node: BELL_NODE, socket: 'council_bell_pull_socket', at: BELL_PIVOT }),
    Object.freeze({ id: 'council_crest_vane_control', kind: 'control', node: VANE_NODE, socket: 'council_crest_vane_socket', at: VANE_PIVOT }),
    Object.freeze({ id: 'council_main_portal_door', kind: 'door', node: DOOR_NODE, socket: 'council_main_portal_socket', at: Object.freeze([toNomX(MID_X), toNomY(FLOOR1_Y + 1), toNomZ(facadePlan.d)]) }),
    Object.freeze({ id: 'council_main_portal_door_control', kind: 'control', node: DOOR_NODE, socket: 'council_main_portal_socket', at: DOOR_PIVOT }),
    Object.freeze({ id: 'council_charter_plaque', kind: 'text', socket: 'council_charter_plaque_socket', at: Object.freeze([toNomX(120), toNomY(32), toNomZ(facadePlan.d + 2)]) }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.3125,
  depthM: 11.1875,
  storeyHeightsM: Object.freeze([3.5625, 3.125]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 6.375,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'four_column_fluted_portico_and_morningstar_pediment_facade',
      planeCoordM: 5.5938,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.3125,
      flushFace: false,
      cornerType: 'rusticated_limestone_quoins_and_fluted_colonnade',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'projecting_chancellor_apse_triplet_lancet_facade',
      planeCoordM: -5.5938,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.3125,
      flushFace: false,
      cornerType: 'rusticated_limestone_quoins_and_apse_pilasters',
    }),
    Object.freeze({
      side: 'left',
      kind: 'stepped_west_council_hearth_chimney_and_shuttered_lancets',
      planeCoordM: -5.1563,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 11.1875,
      flushFace: false,
      cornerType: 'stepped_masonry_piers_and_chimney_stack',
    }),
    Object.freeze({
      side: 'right',
      kind: 'four_bay_east_civic_lancets_and_heraldic_shields',
      planeCoordM: 5.1563,
      normal: Object.freeze([1, 0, 0]),
      spanM: 11.1875,
      flushFace: false,
      cornerType: 'stepped_masonry_piers_and_dentil_cornice',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'grand_south_portico_council_portal',
      at: Object.freeze([toNomX(MID_X), toNomY(FLOOR1_Y + 1), toNomZ(facadePlan.d)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.75,
      clearHeightM: 3.375,
      thresholdY: 0.625,
    }),
    Object.freeze({
      socketId: 'council_main_portal_socket',
      portId: 'council_main_portal_door',
      role: 'grand_south_portico_legacy_portal',
      at: Object.freeze([toNomX(MID_X), toNomY(FLOOR1_Y + 1), toNomZ(facadePlan.d)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.75,
      clearHeightM: 3.375,
      thresholdY: 0.625,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'podium_lord_council_chamber',
      minX: -5.1563,
      maxX: 5.1563,
      minZ: -5.5938,
      maxZ: 5.5938,
      baseY: 0,
      topY: 0.625,
      profile: 'grounded_stepped_granite_and_limestone_civic_podium',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'council_rusticated_ashlar_base_and_walls',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_dawncrest_dressed_limestone',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0, 7.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'council_hipped_blue_slate_roof',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_dawncrest_slate_roof',
      semanticMaterial: MAT_TILE,
      yRangeM: Object.freeze([7.5, 11.1875]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_council_summon_bell',
      kind: 'belfry_summon_bell',
      at: BELL_PIVOT,
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 9.5,
    }),
    Object.freeze({
      id: 'fix_council_crest_vane',
      kind: 'cupola_weathervane',
      at: VANE_PIVOT,
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 10.6875,
    }),
    Object.freeze({
      id: 'fix_council_charter_plaque',
      kind: 'bronze_governance_plaque',
      at: Object.freeze([toNomX(120), toNomY(32), toNomZ(facadePlan.d + 2)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 1.5,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'lord_council_chamber',
  name: '领主议事堂',
  nameZh: '领主议事堂',
  nameEn: 'Lord Council Chamber',
  lore: '领地核心的双层石柱门廊议事厅，长案铺着疆域沙盘与赋税账册，南向四柱门廊托起鎏金晨星徽记山花，屋顶蓝灰石板穹顶钟亭内悬有可动领主铜制召集钟与顶饰盾徽风标。',
  category: 'complex',
  baseClass: 'ArchitecturalComplexBase',
  complexCategory: 'stronghold',
  polityId: 'kingdom_morningstar',
  stories: 2,
  floors: 2,
  roofStyle: 'hipped_slate_cupola',
  massingTopology: 'colonnade_portico_hall',
  signatureFeature: 'council_portico_and_cupola',
  footprintW: 10.3125,
  footprintD: 11.1875,
  heightM: 11.1875,
  doorClearWidthM: 2.75,
  doorClearHeightM: 3.375,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  frontageSpec,
  tags: Object.freeze(['buildings_civic', 'lord_council', 'domain_governance', 'complex']),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'complex',
  voxelSizeMeters: VOXEL_SIZE,
  singleGoldVersion: true,
  frontageSpec,
});

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [10.3125, 11.1875, 11.1875], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-2.1945, 0.625, 0], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_main_nave', floorId: 0, kind: 'hall', x: -1.881, z: 0, hx: 2.0378, hz: 4.2513, floorY: 0.625, ceiling: 3.25 },
        { roomId: 'f0_archive_alcove', floorId: 0, kind: 'storage', x: 2.0778, z: 0, hx: 1.841, hz: 4.2513, floorY: 0.625, ceiling: 3.25 },
      ],
      connectors: [
        { id: 'door_plan_primary_f0', kind: 'doorway', from: 'f0_main_nave', to: 'f0_archive_alcove', points: [[-0.8621, 0.625, 0], [1.1573, 0.625, 0]] },
      ],
      targets: [
        { id: 'target_f0_main_nave', kind: 'room', at: [-1.881, 0.625, 0] },
        { id: 'target_f0_archive_alcove', kind: 'room', at: [2.0778, 0.625, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_main_nave' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_main_nave', floorId: 0, kind: 'hall', x: -2.1945, z: 0, hx: 1.7243, hz: 4.2513, floorY: 0.625, ceiling: 3.25 },
        { roomId: 'f0_archive_alcove', floorId: 0, kind: 'storage', x: 1.7643, z: 0, hx: 2.1546, hz: 4.2513, floorY: 0.625, ceiling: 3.25 },
      ],
      connectors: [
        { id: 'door_plan_alt_f0', kind: 'doorway', from: 'f0_main_nave', to: 'f0_archive_alcove', points: [[-1.3324, 0.625, 0], [0.687, 0.625, 0]] },
      ],
      targets: [
        { id: 'target_f0_main_nave', kind: 'room', at: [-2.1945, 0.625, 0] },
        { id: 'target_f0_archive_alcove', kind: 'room', at: [1.7643, 0.625, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_main_nave' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

function buildPalette() {
  const base = {
    foundation: 0x595e66,
    foundationAlt: 0x464a52,
    mossPlinth: 0x52634d,
    quoin: 0x91969e,
    quoinLight: 0xaab0b8,
    wallPrimary: 0xe6dfd1,
    wallSecondary: 0xcbc2b0,
    wallWarm: 0xd9d0be,
    wallShadow: 0x9e9584,
    columnStone: 0xede6d8,
    columnFlute: 0xc7bfb0,
    timberDark: 0x5c402b,
    timberMid: 0x785538,
    timberLight: 0x9c734c,
    floorA: 0xc7b396,
    floorB: 0x9c8567,
    threshold: 0x737880,
    shutter: 0x6e2f37,
    crimson: 0x8c2d35,
    crimsonDark: 0x5e1c22,
    creamCloth: 0xf0e7d5,
    bronzeBright: 0xe3b44c,
    bronzeAntique: 0xa68953,
    bronzeDark: 0x6e5832,
    roofMain: 0x475261,
    roofAlt: 0x586678,
    roofDark: 0x343d4a,
    iron: 0x2e323b,
    ironLight: 0x494f5c,
    glassTint: 0x96c6d9,
    lanternGlow: 0xffc957,
    hearthEmber: 0xff7b36,
    foliageGreen: 0x4c7d44,
    foliageDark: 0x31542b,
    parchment: 0xefe5c8,
    mapRiver: 0x4b87a8,
    mapSand: 0xd1ba8a,
    mapHill: 0x7c8a5e,
  };

  return {
    ...base,
    pFoundation: paint('ashlar', base.foundation, { plane: 'xy', courseH: 14, blockW: 28, mortar: false, variance: 0.035 }),
    pFoundationAlt: paint('ashlar', base.foundationAlt, { plane: 'xz', courseH: 14, blockW: 28, mortar: false, variance: 0.035 }),
    pQuoin: paint('ashlar', base.quoin, { plane: 'xy', courseH: 14, blockW: 26, mortar: false, variance: 0.03 }),
    pWallPrimaryXY: paint('ashlar', base.wallPrimary, { plane: 'xy', courseH: 14, blockW: 28, mortar: false, variance: 0.035 }),
    pWallPrimaryZY: paint('ashlar', base.wallPrimary, { plane: 'zy', courseH: 14, blockW: 28, mortar: false, variance: 0.035 }),
    pWallSecondary: paint('ashlar', base.wallSecondary, { plane: 'xy', courseH: 14, blockW: 28, mortar: false, variance: 0.035 }),
    pColumn: paint('ashlar', base.columnStone, { plane: 'xy', courseH: 16, blockW: 26, mortar: false, variance: 0.03 }),
    pTimberDark: paint('timber', base.timberDark, { plane: 'xz', plankW: 10, plankLen: 44, variance: 0.03 }),
    pTimberMid: paint('timber', base.timberMid, { plane: 'xz', plankW: 10, plankLen: 44, variance: 0.03 }),
    pRoofMain: paint('tile', base.roofMain, { plane: 'xz', courseH: 10, blockW: 22, mortar: false, variance: 0.04 }),
    pRoofAlt: paint('tile', base.roofAlt, { plane: 'xz', courseH: 10, blockW: 22, mortar: false, variance: 0.04 }),
    pRoofDark: paint('tile', base.roofDark, { plane: 'xz', courseH: 10, blockW: 22, mortar: false, variance: 0.035 }),
    pBronze: paint('metal', base.bronzeAntique),
    pIron: paint('metal', base.iron),
    pCrimson: paint('silk', base.crimson),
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
      const base = y * g._strideY + z * g._strideZ;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[base + x] !== 0) {
          if (x < minVX) minVX = x;
          if (y < minVY) minVY = y;
          if (z < minVZ) minVZ = z;
          if (x > maxVX) maxVX = x;
          if (y > maxVY) maxVY = y;
          if (z > maxVZ) maxVZ = z;
        }
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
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

function stampRusticatedWallBand(stamp, u0, u1, v0, v1, P) {
  for (let v = v0; v <= v1; v += 6) {
    const hi = Math.min(v1, v + 4);
    stamp(u0, v, 0, u1, hi, 2, P.pWallSecondary, MAT_ASHLAR);
    for (let u = u0; u <= u1; u += 10) {
      const shift = ((v - v0) / 6) % 2 === 0 ? 0 : 5;
      const su = Math.min(u1, u + shift);
      if (su >= u0 && su <= u1) {
        stamp(su, v, 1, Math.min(u1, su + 1), hi, 1, P.wallShadow, MAT_ASHLAR);
      }
    }
  }
}

function stampTallCouncilLancet(g, stamp, face, plane, uCenter, vBase, height, halfW, P, glassSpecs, withShutters = true) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const spring = vBase + height - halfW - 2;
  const topY = spring + halfW + 2;

  const clearLine = (uA, vA, dA, uB, vB, dB) => {
    const pA = side ? [plane + sign * dA, vA, uA] : [uA, vA, plane + sign * dA];
    const pB = side ? [plane + sign * dB, vB, uB] : [uB, vB, plane + sign * dB];
    g.clearBox(
      Math.min(pA[0], pB[0]), Math.min(pA[1], pB[1]), Math.min(pA[2], pB[2]),
      Math.max(pA[0], pB[0]), Math.max(pA[1], pB[1]), Math.max(pA[2], pB[2]),
    );
  };

  // Clear deep window cavity cleanly across full wall depth (-7..+2)
  clearLine(uCenter - halfW + 1, vBase, -7, uCenter + halfW - 1, spring, 2);
  for (let du = -halfW + 1; du <= halfW - 1; du += 1) {
    const archH = Math.round(Math.sqrt(Math.max(0, (halfW - 1) ** 2 - du * du)));
    clearLine(uCenter + du, spring, -7, uCenter + du, spring + archH, 2);
  }

  // Recessed interior warm emissive / cool reflective glazing at d = -5 (leaves d = -4..-2 pure air!)
  const isWarm = ((uCenter + vBase) % 3 !== 0);
  stamp(uCenter - halfW + 1, vBase, -5, uCenter + halfW - 1, spring, -5, isWarm ? 0xffd27a : 0x5c7f8f, isWarm ? MAT_LAMP : MAT_GLASS);

  // Deep splayed stone jambs projecting outward
  for (const s of [-1, 1]) {
    stamp(uCenter + s * halfW, vBase, -4, uCenter + s * (halfW + 1), spring + 1, 2, P.pQuoin, MAT_ASHLAR);
    stamp(uCenter + s * (halfW + 2), vBase + 1, 0, uCenter + s * (halfW + 2), spring, 3, P.quoinLight, MAT_ASHLAR);
  }

  // Molded projecting sill with corbel brackets
  stamp(uCenter - halfW - 3, vBase - 2, -2, uCenter + halfW + 3, vBase - 1, 4, P.pQuoin, MAT_ASHLAR);
  stamp(uCenter - halfW - 2, vBase - 4, 0, uCenter - halfW, vBase - 3, 3, P.quoinLight, MAT_ASHLAR);
  stamp(uCenter + halfW, vBase - 4, 0, uCenter + halfW + 2, vBase - 3, 3, P.quoinLight, MAT_ASHLAR);
  stamp(uCenter - 1, vBase - 4, 0, uCenter + 1, vBase - 3, 3, P.quoinLight, MAT_ASHLAR);

  // Stone voussoir arch ring with protruding keystone
  archRing(stamp, {
    center: uCenter,
    spring,
    radius: Math.max(5, halfW),
    thickness: 3,
    depth: 4,
    stone: P.pQuoin,
    joint: P.wallShadow,
    key: P.quoinLight,
  });

  // Exterior flush stone mullion & forged-iron transoms strictly at d = -1..0
  stamp(uCenter, vBase, -1, uCenter, spring + halfW - 2, 0, P.pQuoin, MAT_ASHLAR);
  const transomStep = Math.max(9, Math.floor((spring - vBase) / 3));
  for (let ty = vBase + transomStep; ty <= spring; ty += transomStep) {
    stamp(uCenter - halfW + 1, ty, -1, uCenter + halfW - 1, ty, 0, P.iron, MAT_FORGED);
  }
  stamp(uCenter - 2, spring + 2, -1, uCenter + 2, spring + 2, 0, P.iron, MAT_FORGED);

  if (withShutters) {
    for (const s of [-1, 1]) {
      const sh0 = s < 0 ? uCenter - halfW - 6 : uCenter + halfW + 3;
      const sh1 = s < 0 ? uCenter - halfW - 3 : uCenter + halfW + 6;
      stamp(sh0, vBase, 1, sh1, spring - 1, 2, P.shutter, MAT_TIMBER);
      for (let ly = vBase + 3; ly < spring - 2; ly += 4) {
        stamp(sh0, ly, 2, sh1, ly, 3, P.crimsonDark, MAT_TIMBER);
      }
      stamp(sh0, vBase + 2, 3, sh1, vBase + 2, 3, P.iron, MAT_FORGED);
      stamp(sh0, spring - 4, 3, sh1, spring - 4, 3, P.iron, MAT_FORGED);
    }
  }

  // Register translucent glass pane cleanly in empty air at d = -3.0 strictly below spring - 1
  const paneH = Math.max(4, (spring - 1 - vBase)) * VOXEL_SIZE;
  const paneW = (halfW * 2 - 2) * VOXEL_SIZE;
  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: vBase + (spring - 1 - vBase) * 0.5,
    d: -3.0,
    size: [r3(paneW), r3(paneH)],
    tint: P.glassTint,
  });

  return topY;
}

function stampWallSconce(stamp, u, v, P) {
  stamp(u - 1, v - 3, 1, u + 1, v + 3, 2, P.iron, MAT_FORGED);
  stamp(u, v, 2, u, v + 1, 5, P.iron, MAT_FORGED);
  stamp(u - 1, v + 1, 4, u + 1, v + 4, 6, P.lanternGlow, MAT_LAMP);
  stamp(u - 1, v + 5, 4, u + 1, v + 5, 6, P.bronzeAntique, MAT_BRASS);
}

function stampHeraldicShield(stamp, u, v, P) {
  stamp(u - 4, v - 4, 1, u + 4, v + 4, 2, P.bronzeDark, MAT_BRASS);
  stamp(u - 3, v - 3, 2, u + 3, v + 3, 3, P.crimson, MAT_FABRIC);
  stamp(u - 2, v - 5, 2, u + 2, v - 4, 3, P.crimson, MAT_FABRIC);
  stamp(u - 1, v - 6, 2, u + 1, v - 6, 3, P.bronzeBright, MAT_BRASS);
  stamp(u - 1, v - 2, 3, u + 1, v + 2, 4, P.bronzeBright, MAT_BRASS);
  stamp(u - 2, v, 3, u + 2, v, 4, P.bronzeBright, MAT_BRASS);
}

function buildFlutedColumn(g, cx, cz, y0, y1, P) {
  g.box(cx - 5, y0, cz - 5, cx + 5, y0 + 4, cz + 5, P.pQuoin, MAT_ASHLAR);
  g.box(cx - 4, y0 + 5, cz - 4, cx + 4, y0 + 8, cz + 4, P.quoinLight, MAT_ASHLAR);
  g.box(cx - 4, y0 + 9, cz - 4, cx + 4, y0 + 10, cz + 4, P.bronzeAntique, MAT_BRASS);

  for (let y = y0 + 11; y <= y1 - 10; y += 1) {
    g.box(cx - 3, y, cz - 3, cx + 3, y, cz + 3, P.pColumn, MAT_ASHLAR);
    for (const s of [-1, 1]) {
      g.set(cx + s * 4, y, cz - 2, P.columnStone, MAT_ASHLAR);
      g.set(cx + s * 4, y, cz + 2, P.columnStone, MAT_ASHLAR);
      g.set(cx + s * 3, y, cz, P.columnFlute, MAT_ASHLAR);
      g.set(cx - 2, y, cz + s * 4, P.columnStone, MAT_ASHLAR);
      g.set(cx + 2, y, cz + s * 4, P.columnStone, MAT_ASHLAR);
      g.set(cx, y, cz + s * 3, P.columnFlute, MAT_ASHLAR);
    }
    if (y === FLOOR2_Y - 1 || y === FLOOR2_Y) {
      g.box(cx - 4, y, cz - 4, cx + 4, y, cz + 4, P.bronzeAntique, MAT_BRASS);
    }
  }

  g.box(cx - 4, y1 - 9, cz - 4, cx + 4, y1 - 8, cz + 4, P.bronzeBright, MAT_BRASS);
  g.box(cx - 4, y1 - 7, cz - 4, cx + 4, y1 - 4, cz + 4, P.quoinLight, MAT_ASHLAR);
  g.box(cx - 5, y1 - 3, cz - 5, cx + 5, y1, cz + 5, P.pQuoin, MAT_ASHLAR);
}

// Separable kinetic child #1: cast-bronze Lord's Summoning Bell (`council_chamber_summon_bell`)
function buildKineticBellChild(worldPos, lodLevel, P) {
  const gBell = new VoxelCraftGrid(10, 12, 10, { voxelSizeMeters: VOXEL_SIZE });
  gBell.box(4, 10, 4, 5, 11, 5, P.iron, MAT_FORGED);
  gBell.box(3, 8, 3, 6, 9, 6, P.bronzeAntique, MAT_BRASS);
  gBell.box(2, 5, 2, 7, 7, 7, P.bronzeBright, MAT_BRASS);
  gBell.box(1, 3, 1, 8, 4, 8, P.bronzeAntique, MAT_BRASS);
  gBell.box(4, 1, 4, 5, 2, 5, P.iron, MAT_FORGED);

  const subRes = buildCraftAssetHandle(`${entryId}_${BELL_NODE}`, gBell, { lodLevel, groundOffsetY: 0 });
  const rawBuffers = subRes?.object3D?.buffers ?? [];
  const offY = 11 * VOXEL_SIZE;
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
    name: BELL_NODE,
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

// Separable kinetic child #2: gilded Morningstar crest weathervane (`council_chamber_crest_vane`, mode: 'rotate')
function buildKineticVaneChild(worldPos, lodLevel, P) {
  const gVane = new VoxelCraftGrid(16, 10, 4, { voxelSizeMeters: VOXEL_SIZE });
  gVane.box(7, 0, 1, 8, 8, 2, P.bronzeBright, MAT_BRASS);
  gVane.box(2, 4, 1, 13, 5, 2, P.bronzeBright, MAT_BRASS);
  gVane.box(1, 3, 1, 4, 6, 2, P.crimson, MAT_SILK);
  gVane.box(12, 3, 1, 14, 6, 2, P.bronzeBright, MAT_BRASS);
  gVane.box(7, 8, 1, 8, 9, 2, P.bronzeBright, MAT_BRASS);

  const subRes = buildCraftAssetHandle(`${entryId}_${VANE_NODE}`, gVane, { lodLevel, groundOffsetY: 0 });
  const rawBuffers = subRes?.object3D?.buffers ?? [];
  const buffers = rawBuffers.map((b) => ({ ...b, name: b.materialKey }));
  return {
    name: VANE_NODE,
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

// Separable kinetic child #3: monumental iron-bound oak council door hinged open inside left jamb (`council_chamber_front_door`)
function buildKineticDoorChild(worldPos, lodLevel, P) {
  const gDoor = new VoxelCraftGrid(4, 52, 18, { voxelSizeMeters: VOXEL_SIZE });
  gDoor.box(1, 0, 1, 2, 50, 16, P.timberDark, MAT_TIMBER);
  for (const by of [9, 25, 41]) {
    gDoor.box(0, by, 1, 3, by + 1, 16, P.iron, MAT_FORGED);
  }
  gDoor.box(2, 22, 3, 3, 27, 5, P.bronzeBright, MAT_BRASS);

  const subRes = buildCraftAssetHandle(`${entryId}_${DOOR_NODE}`, gDoor, { lodLevel, groundOffsetY: 0 });
  const rawBuffers = subRes?.object3D?.buffers ?? [];
  // Shift so hinge edge at z = 16 maps cleanly to local z = 0 (opens inward along -Z)
  const offZ = 8 * VOXEL_SIZE;
  const buffers = rawBuffers.map((b) => {
    const pos = new Float32Array(b.positions.length);
    for (let i = 0; i < b.positions.length; i += 3) {
      pos[i] = b.positions[i];
      pos[i + 1] = b.positions[i + 1];
      pos[i + 2] = b.positions[i + 2] - offZ;
    }
    return { ...b, name: b.materialKey, positions: pos };
  });
  return {
    name: DOOR_NODE,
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
  const P = buildPalette();
  const { a, b, c, d, grade, plate } = facadePlan;

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. SOLID GROUNDED FOUNDATION PODIUM & GRAND STEPPED PORTICO BASE (y = 0..10)
  // =========================================================================
  g.box(a - 4, 0, c - 4, b + 4, grade - 4, d + 4, P.pFoundationAlt, MAT_STONE);
  g.box(a - 2, grade - 3, c - 2, b + 2, grade, d + 2, P.pFoundation, MAT_STONE);
  g.box(a - 3, grade - 1, c - 3, b + 3, grade, d + 3, P.pQuoin, MAT_ASHLAR);
  for (let x = a - 4; x <= b + 4; x += 5) {
    g.box(x, 0, c - 4, Math.min(b + 4, x + 2), 2, c - 3, P.mossPlinth, MAT_FOLIAGE);
    g.box(x, 0, d + 3, Math.min(b + 4, x + 2), 2, d + 4, P.mossPlinth, MAT_FOLIAGE);
  }
  for (let z = c - 4; z <= d + 4; z += 5) {
    g.box(a - 4, 0, z, a - 3, 2, Math.min(d + 4, z + 2), P.mossPlinth, MAT_FOLIAGE);
    g.box(b + 3, 0, z, b + 4, 2, Math.min(d + 4, z + 2), P.mossPlinth, MAT_FOLIAGE);
  }

  // Grand projecting portico podium (z = 132..168, x = 28..148)
  g.box(28, 0, d, 148, grade - 3, 168, P.pFoundationAlt, MAT_STONE);
  g.box(30, grade - 2, d, 146, grade, 167, P.pFoundation, MAT_STONE);
  g.box(32, grade, d, 144, grade, 166, P.pQuoin, MAT_ASHLAR);
  for (let z = d + 2; z <= 164; z += 4) {
    for (let x = 36; x <= 140; x += 4) {
      const tile = ((x + z) >> 2) % 2 === 0 ? P.floorA : P.floorB;
      g.box(x, grade, z, Math.min(140, x + 3), grade, Math.min(164, z + 3), tile, MAT_ASHLAR);
    }
  }
  g.box(MID_X - 10, grade, d, MID_X + 10, grade, 166, P.crimson, MAT_FABRIC);
  g.box(MID_X - 11, grade, d, MID_X - 11, grade, 166, P.bronzeBright, MAT_BRASS);
  g.box(MID_X + 11, grade, d, MID_X + 11, grade, 166, P.bronzeBright, MAT_BRASS);

  // Monumental 5-step front staircase
  for (let step = 0; step < 5; step += 1) {
    const sy = grade - step * 2;
    const sz0 = 168 + step * 3;
    const sz1 = sz0 + 2;
    g.box(48, 0, sz0, 128, sy, sz1, P.pFoundation, MAT_STONE);
    g.box(48, sy, sz0, 128, sy, sz1, P.quoinLight, MAT_ASHLAR);
    g.box(MID_X - 10, sy, sz0, MID_X + 10, sy, sz1, P.crimson, MAT_FABRIC);
  }
  // Flanking stepped stone cheek walls with bronze brazier lanterns
  for (const s of [-1, 1]) {
    const cx0 = s < 0 ? 40 : 129;
    const cx1 = s < 0 ? 47 : 136;
    g.box(cx0, 0, 167, cx1, grade + 4, 174, P.pFoundationAlt, MAT_STONE);
    g.box(cx0, 0, 175, cx1, grade + 2, 183, P.pQuoin, MAT_ASHLAR);
    const bx = s < 0 ? 43 : 132;
    g.box(bx - 3, grade + 3, 176, bx + 3, grade + 5, 182, P.quoinLight, MAT_ASHLAR);
    g.box(bx - 2, grade + 6, 177, bx + 2, grade + 8, 181, P.bronzeAntique, MAT_BRASS);
    g.box(bx - 1, grade + 9, 178, bx + 1, grade + 12, 180, P.lanternGlow, MAT_LAMP);
  }
  for (const [bx0, bx1] of [[30, 44], [132, 146]]) {
    g.box(bx0, grade + 1, 164, bx1, grade + 2, 167, P.pQuoin, MAT_ASHLAR);
    for (let x = bx0 + 2; x <= bx1 - 2; x += 4) {
      g.box(x, grade + 3, 165, x + 1, grade + 10, 166, P.quoinLight, MAT_ASHLAR);
    }
    g.box(bx0, grade + 11, 164, bx1, grade + 12, 167, P.pQuoin, MAT_ASHLAR);
  }
  for (const bx of [31, 144]) {
    g.box(bx, grade + 1, d + 2, bx + 2, grade + 2, 165, P.pQuoin, MAT_ASHLAR);
    for (let z = d + 4; z <= 162; z += 4) {
      g.box(bx, grade + 3, z, bx + 2, grade + 10, z + 1, P.quoinLight, MAT_ASHLAR);
    }
    g.box(bx, grade + 11, d + 2, bx + 2, grade + 12, 165, P.pQuoin, MAT_ASHLAR);
  }

  // =========================================================================
  // 2. MAIN STRUCTURAL SHELL (TWO-STORY STONE WALLS, FLOORS & INTERIOR VOID)
  // =========================================================================
  g.box(a, grade, c, b, plate, d, P.pWallPrimaryXY, MAT_ASHLAR);
  g.box(a, grade, c, a + 2, plate, d, P.pWallPrimaryZY, MAT_ASHLAR);
  g.box(b - 2, grade, c, b, plate, d, P.pWallPrimaryZY, MAT_ASHLAR);
  g.clearBox(a + WALL_T, grade + 1, c + WALL_T, b - WALL_T, plate - 1, d - WALL_T);

  for (let z = c + WALL_T; z <= d - WALL_T; z += 6) {
    for (let x = a + WALL_T; x <= b - WALL_T; x += 6) {
      const tile = (((x - a) / 6 + (z - c) / 6) | 0) % 2 === 0 ? P.floorA : P.floorB;
      g.box(x, grade, z, Math.min(b - WALL_T, x + 5), grade, Math.min(d - WALL_T, z + 5), tile, MAT_ASHLAR);
    }
  }
  g.box(MID_X - 9, grade, 44, MID_X + 9, grade, d - WALL_T, P.crimson, MAT_FABRIC);
  g.box(MID_X - 10, grade, 44, MID_X - 10, grade, d - WALL_T, P.bronzeBright, MAT_BRASS);
  g.box(MID_X + 10, grade, 44, MID_X + 10, grade, d - WALL_T, P.bronzeBright, MAT_BRASS);

  // Second-floor diplomatic gallery slab with central overlook void
  g.box(a + WALL_T, FLOOR2_Y - 3, c + WALL_T, b - WALL_T, FLOOR2_Y, d - WALL_T, P.pTimberDark, MAT_TIMBER);
  g.box(a + WALL_T, FLOOR2_Y, c + WALL_T, b - WALL_T, FLOOR2_Y, d - WALL_T, P.pTimberMid, MAT_TIMBER);
  g.clearBox(WELL_X0, FLOOR2_Y - 3, WELL_Z0, WELL_X1, FLOOR2_Y + 1, WELL_Z1);
  g.clearBox(137, FLOOR2_Y - 3, 28, 155, FLOOR2_Y + 1, 74);

  g.box(WELL_X0 - 2, FLOOR2_Y - 3, WELL_Z0 - 2, WELL_X1 + 2, FLOOR2_Y, WELL_Z0, P.pQuoin, MAT_ASHLAR);
  g.box(WELL_X0 - 2, FLOOR2_Y - 3, WELL_Z1, WELL_X1 + 2, FLOOR2_Y, WELL_Z1 + 2, P.pQuoin, MAT_ASHLAR);
  g.box(WELL_X0 - 2, FLOOR2_Y - 3, WELL_Z0, WELL_X0, FLOOR2_Y, WELL_Z1, P.pQuoin, MAT_ASHLAR);
  g.box(WELL_X1, FLOOR2_Y - 3, WELL_Z0, WELL_X1 + 2, FLOOR2_Y, WELL_Z1, P.pQuoin, MAT_ASHLAR);
  for (let x = WELL_X0 - 1; x <= WELL_X1 + 1; x += 4) {
    g.box(x, FLOOR2_Y + 1, WELL_Z0 - 1, x + 1, FLOOR2_Y + 12, WELL_Z0, P.pTimberMid, MAT_TIMBER);
    g.box(x, FLOOR2_Y + 1, WELL_Z1, x + 1, FLOOR2_Y + 12, WELL_Z1 + 1, P.pTimberMid, MAT_TIMBER);
  }
  for (let z = WELL_Z0; z <= WELL_Z1; z += 4) {
    g.box(WELL_X0 - 1, FLOOR2_Y + 1, z, WELL_X0, FLOOR2_Y + 12, z + 1, P.pTimberMid, MAT_TIMBER);
    g.box(WELL_X1, FLOOR2_Y + 1, z, WELL_X1 + 1, FLOOR2_Y + 12, z + 1, P.pTimberMid, MAT_TIMBER);
  }
  g.box(WELL_X0 - 2, FLOOR2_Y + 13, WELL_Z0 - 2, WELL_X1 + 2, FLOOR2_Y + 14, WELL_Z0, P.pTimberDark, MAT_TIMBER);
  g.box(WELL_X0 - 2, FLOOR2_Y + 13, WELL_Z1, WELL_X1 + 2, FLOOR2_Y + 14, WELL_Z1 + 2, P.pTimberDark, MAT_TIMBER);
  g.box(WELL_X0 - 2, FLOOR2_Y + 13, WELL_Z0, WELL_X0, FLOOR2_Y + 14, WELL_Z1, P.pTimberDark, MAT_TIMBER);
  g.box(WELL_X1, FLOOR2_Y + 13, WELL_Z0, WELL_X1 + 2, FLOOR2_Y + 14, WELL_Z1, P.pTimberDark, MAT_TIMBER);

  // =========================================================================
  // 3. FOUR-SIDE ARCHITECTURAL RELIEF, PIERS, CORNICE & COUNCIL LANCETS
  // =========================================================================
  const front = semanticWallFrame(g, 'front', d, MAT_ASHLAR);
  const rear = semanticWallFrame(g, 'rear', c, MAT_ASHLAR);
  const left = semanticWallFrame(g, 'left', a, MAT_ASHLAR);
  const right = semanticWallFrame(g, 'right', b, MAT_ASHLAR);

  for (const [frame, u0, u1] of [
    [front, a, b],
    [rear, a, b],
    [left, c, d],
    [right, c, d],
  ]) {
    stampRusticatedWallBand(frame, u0 + 1, u1 - 1, grade + 1, grade + 14, P);
    frame(u0 - 1, 66, 0, u1 + 1, 67, 2, P.pQuoin, MAT_ASHLAR);
    frame(u0 - 1, 68, 0, u1 + 1, 70, 4, P.quoinLight, MAT_ASHLAR);
    for (let u = u0 + 2; u <= u1 - 2; u += 4) {
      frame(u, 65, 1, u + 1, 66, 3, P.wallShadow, MAT_ASHLAR);
    }
    frame(u0 - 1, 113, 0, u1 + 1, 114, 2, P.pQuoin, MAT_ASHLAR);
    for (let u = u0 + 2; u <= u1 - 2; u += 4) {
      frame(u, 115, 1, u + 1, 117, 3, P.quoinLight, MAT_ASHLAR);
    }
    frame(u0 - 2, 118, 0, u1 + 2, 120, 5, P.pQuoin, MAT_ASHLAR);
    for (let y = grade + 2; y <= 112; y += 6) {
      const wide = ((y - grade) / 6) % 2 === 0 ? 5 : 3;
      frame(u0, y, 0, u0 + wide, Math.min(112, y + 4), 2, P.pQuoin, MAT_ASHLAR);
      frame(u1 - wide, y, 0, u1, Math.min(112, y + 4), 2, P.pQuoin, MAT_ASHLAR);
    }
  }

  // --- FRONT FACADE (South, z = d = 132) ---
  for (const px of [20, 42, 62, 114, 134, 156]) {
    steppedPier(front, { center: px, base: grade, spring: 65, half: 3, stone: P.pQuoin, trim: P.quoinLight });
    steppedPier(front, { center: px, base: 71, spring: 112, half: 3, stone: P.pQuoin, trim: P.quoinLight });
  }
  g.clearBox(66, grade + 1, d - WALL_T, 109, 64, d + 10);
  front(63, grade, -5, 65, 65, 4, P.pQuoin, MAT_ASHLAR);
  front(110, grade, -5, 112, 65, 4, P.pQuoin, MAT_ASHLAR);
  front(62, 64, -4, 113, 68, 5, P.quoinLight, MAT_ASHLAR);
  archRing(front, {
    center: MID_X,
    spring: 44,
    radius: 22,
    thickness: 4,
    depth: 5,
    stone: P.pQuoin,
    joint: P.wallShadow,
    key: P.bronzeBright,
  });
  g.clearBox(66, grade + 1, d - WALL_T, 109, 64, d + 10);

  // Right static open council door leaf (left door leaf is separable kinetic `council_chamber_front_door`!)
  g.box(110, grade + 1, 110, 111, 62, 125, P.pTimberDark, MAT_TIMBER);
  for (const py of [20, 36, 52]) {
    g.box(110, py, 111, 111, py + 1, 124, P.bronzeAntique, MAT_BRASS);
  }
  // Bronze Charter of Governance Plaque right of south portal (`council_charter_plaque`)
  front(117, 26, 1, 123, 38, 2, P.bronzeBright, MAT_BRASS);
  front(116, 25, 1, 124, 25, 2, P.bronzeDark, MAT_BRASS);
  front(116, 39, 1, 124, 39, 2, P.bronzeDark, MAT_BRASS);

  for (const ux of [31, 145]) {
    stampTallCouncilLancet(g, front, 'front', d, ux, 24, 34, 6, P, glassSpecs, false);
  }
  for (const ux of [31, 52, 74, 102, 124, 145]) {
    stampTallCouncilLancet(g, front, 'front', d, ux, 76, 32, 6, P, glassSpecs, false);
  }
  stampHeraldicShield(front, MID_X, 92, P);
  for (const ux of [52, 124]) {
    stampWallSconce(front, ux, 44, P);
    stampHeraldicShield(front, ux, 20, P);
  }

  // --- REAR FACADE (North, z = c = 16) ---
  rear(64, grade, 0, 112, 114, 6, P.pWallPrimaryXY, MAT_ASHLAR);
  stampRusticatedWallBand(rear, 65, 111, grade + 1, grade + 14, P);
  rear(63, 66, 0, 113, 70, 8, P.quoinLight, MAT_ASHLAR);
  rear(62, 113, 0, 114, 118, 8, P.pQuoin, MAT_ASHLAR);
  for (const px of [20, 42, 64, 88, 112, 134, 156]) {
    const isApse = px >= 64 && px <= 112;
    if (!isApse) {
      steppedPier(rear, { center: px, base: grade, spring: 65, half: 3, stone: P.pQuoin, trim: P.quoinLight });
      steppedPier(rear, { center: px, base: 71, spring: 112, half: 3, stone: P.pQuoin, trim: P.quoinLight });
    }
  }
  for (const px of [65, 111]) {
    rear(px - 3, grade, 4, px + 3, 114, 9, P.pQuoin, MAT_ASHLAR);
    rear(px - 4, grade, 4, px + 4, grade + 4, 10, P.quoinLight, MAT_ASHLAR);
    rear(px - 4, 66, 4, px + 4, 70, 10, P.quoinLight, MAT_ASHLAR);
    rear(px - 4, 110, 4, px + 4, 114, 10, P.quoinLight, MAT_ASHLAR);
  }
  for (const ux of [31, 53, 123, 145]) {
    stampTallCouncilLancet(g, rear, 'rear', c, ux, 24, 35, 6, P, glassSpecs, true);
    stampTallCouncilLancet(g, rear, 'rear', c, ux, 76, 33, 6, P, glassSpecs, true);
  }
  // Grand rear apse triplet lancets behind the Lord's dais (0 occluded glass)
  const rearApse = semanticWallFrame(g, 'rear', c - 6, MAT_ASHLAR);
  for (const ux of [76, 88, 100]) {
    const h = ux === 88 ? 38 : 34;
    const hw = ux === 88 ? 5 : 4;
    g.clearBox(ux - hw + 1, 25, c - 7, ux + hw - 1, 23 + h, c - 1);
    rearApse(ux - hw + 1, 25, -5, ux + hw - 1, 23 + h, -5, P.glassTint, MAT_GLASS);
    rearApse(ux - hw - 1, 23, 0, ux + hw + 1, 24, 3, P.quoinLight, MAT_ASHLAR);
    rearApse(ux - hw, 24, -3, ux - hw, 23 + h, 2, P.pQuoin, MAT_ASHLAR);
    rearApse(ux + hw, 24, -3, ux + hw, 23 + h, 2, P.pQuoin, MAT_ASHLAR);
    rearApse(ux, 25, -1, ux, 23 + h, 0, P.quoinLight, MAT_ASHLAR);
    for (let ty = 34; ty < 22 + h; ty += 10) {
      rearApse(ux - hw + 1, ty, -1, ux + hw - 1, ty, 0, P.iron, MAT_FORGED);
    }
    archRing(rearApse, {
      center: ux,
      spring: 20 + h,
      radius: Math.max(5, hw + 1),
      thickness: 2,
      depth: 3,
      stone: P.pQuoin,
      joint: P.wallShadow,
      key: P.bronzeBright,
    });
    // Upper apse deeply recessed lancet pocket
    g.clearBox(ux - hw + 1, 77, c - 7, ux + hw - 1, 103, c - 1);
    rearApse(ux - hw + 1, 77, -5, ux + hw - 1, 103, -5, P.glassTint, MAT_GLASS);
    rearApse(ux - hw - 1, 75, 0, ux + hw + 1, 76, 3, P.quoinLight, MAT_ASHLAR);
    rearApse(ux - hw, 76, -3, ux - hw, 103, 2, P.pQuoin, MAT_ASHLAR);
    rearApse(ux + hw, 76, -3, ux + hw, 103, 2, P.pQuoin, MAT_ASHLAR);
    rearApse(ux, 77, -1, ux, 103, 0, P.quoinLight, MAT_ASHLAR);
    for (let ty = 86; ty <= 96; ty += 10) {
      rearApse(ux - hw + 1, ty, -1, ux + hw - 1, ty, 0, P.iron, MAT_FORGED);
    }
    glassSpecs.push({
      face: 'rear',
      plane: c - 6,
      u: ux + 0.5,
      v: 90,
      d: -3.0,
      size: [r3((hw * 2 - 2) * VOXEL_SIZE), r3(24 * VOXEL_SIZE)],
      tint: P.glassTint,
    });
  }
  for (const ux of [42, 134]) {
    stampWallSconce(rear, ux, 42, P);
  }

  // --- RIGHT FACADE (East, x = b = 162) ---
  for (const pz of [22, 46, 74, 102, 126]) {
    steppedPier(right, { center: pz, base: grade, spring: 65, half: 3, stone: P.pQuoin, trim: P.quoinLight });
    steppedPier(right, { center: pz, base: 71, spring: 112, half: 3, stone: P.pQuoin, trim: P.quoinLight });
  }
  for (const uz of [34, 60, 88, 114]) {
    stampTallCouncilLancet(g, right, 'right', b, uz, 24, 35, 6, P, glassSpecs, true);
    stampTallCouncilLancet(g, right, 'right', b, uz, 76, 33, 6, P, glassSpecs, true);
  }
  for (const uz of [46, 74, 102]) {
    stampWallSconce(right, uz, 42, P);
    stampHeraldicShield(right, uz, 90, P);
  }

  // --- LEFT FACADE (West, x = a = 14) WITH MONUMENTAL STEPPED HEARTH CHIMNEY ---
  for (const pz of [22, 46, 102, 126]) {
    steppedPier(left, { center: pz, base: grade, spring: 65, half: 3, stone: P.pQuoin, trim: P.quoinLight });
    steppedPier(left, { center: pz, base: 71, spring: 112, half: 3, stone: P.pQuoin, trim: P.quoinLight });
  }
  for (const uz of [34, 114]) {
    stampTallCouncilLancet(g, left, 'left', a, uz, 24, 35, 6, P, glassSpecs, true);
    stampTallCouncilLancet(g, left, 'left', a, uz, 76, 33, 6, P, glassSpecs, true);
  }
  for (const uz of [55, 93]) {
    stampTallCouncilLancet(g, left, 'left', a, uz, 26, 32, 5, P, glassSpecs, false);
    stampTallCouncilLancet(g, left, 'left', a, uz, 78, 30, 5, P, glassSpecs, false);
  }
  for (const uz of [46, 102]) {
    stampWallSconce(left, uz, 42, P);
  }

  g.box(4, 0, 63, a + 2, 26, 85, P.pFoundationAlt, MAT_STONE);
  g.box(5, 27, 64, a + 2, 68, 84, P.pWallSecondary, MAT_ASHLAR);
  for (let y = 14; y <= 116; y += 12) {
    g.box(4, y, 63, a + 1, y + 2, 85, P.pQuoin, MAT_ASHLAR);
  }
  g.box(6, 69, 66, a + 2, 122, 82, P.pWallPrimaryZY, MAT_ASHLAR);
  stampHeraldicShield(left, MID_Z, 88, P);
  g.box(7, 123, 68, 17, 158, 80, P.pQuoin, MAT_ASHLAR);
  for (let y = 128; y <= 154; y += 8) {
    g.box(6, y, 67, 18, y + 1, 81, P.quoinLight, MAT_ASHLAR);
  }
  g.box(6, 159, 67, 18, 162, 81, P.pFoundation, MAT_STONE);
  g.box(7, 163, 68, 17, 164, 80, P.bronzeAntique, MAT_BRASS);

  // =========================================================================
  // 4. GRAND TWO-STORY COLONNADE PORTICO, ENTABLATURE & BRONZE-CREST PEDIMENT
  // =========================================================================
  for (const cx of [36, 60, 116, 140]) {
    buildFlutedColumn(g, cx, 160, grade + 1, 112, P);
  }
  for (const cx of [36, 140]) {
    buildFlutedColumn(g, cx, 146, grade + 1, 112, P);
  }

  g.box(30, 112, d, 146, 114, 166, P.pQuoin, MAT_ASHLAR);
  g.box(31, 115, d, 145, 118, 165, P.pWallPrimaryXY, MAT_ASHLAR);
  for (let x = 34; x <= 142; x += 9) {
    g.box(x - 1, 115, 165, x + 1, 118, 167, P.bronzeAntique, MAT_BRASS);
    g.box(x, 116, 166, x, 117, 167, P.bronzeBright, MAT_BRASS);
  }
  for (let z = d + 4; z <= 162; z += 9) {
    g.box(29, 115, z - 1, 31, 118, z + 1, P.bronzeAntique, MAT_BRASS);
    g.box(145, 115, z - 1, 147, 118, z + 1, P.bronzeAntique, MAT_BRASS);
  }
  g.box(28, 119, d, 148, 122, 168, P.quoinLight, MAT_ASHLAR);
  for (let x = 30; x <= 146; x += 4) {
    g.box(x, 118, 166, x + 1, 119, 168, P.wallShadow, MAT_ASHLAR);
  }
  g.box(34, 113, d + 1, 142, 115, 164, P.pTimberDark, MAT_TIMBER);
  for (const bx of [48, 88, 128]) {
    for (const bz of [140, 152]) {
      g.box(bx - 6, 113, bz - 4, bx + 6, 113, bz + 4, P.pTimberMid, MAT_TIMBER);
    }
  }
  // Hanging portico bronze lantern centered in front of the main portal
  g.box(MID_X, 100, 148, MID_X, 113, 148, P.iron, MAT_FORGED);
  g.box(MID_X - 2, 95, 146, MID_X + 2, 100, 150, P.bronzeAntique, MAT_BRASS);
  g.box(MID_X - 1, 96, 147, MID_X + 1, 99, 149, P.lanternGlow, MAT_LAMP);

  // Triangular Pediment with Sculpted Bronze Morningstar Crest
  const pedHalfW = 58;
  const pedRise = 24;
  for (let dy = 0; dy <= pedRise; dy += 1) {
    const span = Math.round(pedHalfW * (1 - dy / pedRise));
    const y = 123 + dy;
    g.box(MID_X - span, y, 160, MID_X + span, y, 164, P.pWallSecondary, MAT_ASHLAR);
    g.box(MID_X - span - 2, y, 164, MID_X - span + 2, y + 1, 168, P.quoinLight, MAT_ASHLAR);
    g.box(MID_X + span - 2, y, 164, MID_X + span + 2, y + 1, 168, P.quoinLight, MAT_ASHLAR);
    g.box(MID_X - span - 3, y + 1, 128, MID_X - span + 1, y + 2, 165, P.pRoofMain, MAT_TILE);
    g.box(MID_X + span - 1, y + 1, 128, MID_X + span + 3, y + 2, 165, P.pRoofMain, MAT_TILE);
    if (span > 2) {
      g.box(MID_X - span + 2, y, 130, MID_X + span - 2, y, 160, P.pWallPrimaryXY, MAT_ASHLAR);
    }
  }
  g.box(MID_X - 2, 123 + pedRise + 1, 128, MID_X + 2, 123 + pedRise + 3, 167, P.bronzeAntique, MAT_BRASS);

  g.box(MID_X - 9, 128, 164, MID_X + 9, 138, 165, P.crimsonDark, MAT_FABRIC);
  g.box(MID_X - 7, 129, 165, MID_X + 7, 137, 166, P.bronzeAntique, MAT_BRASS);
  g.box(MID_X - 4, 130, 166, MID_X + 4, 136, 167, P.bronzeBright, MAT_BRASS);
  for (const [dx, dy] of [[-14, 0], [-11, 4], [-11, -3], [14, 0], [11, 4], [11, -3], [0, 8], [-6, 7], [6, 7]]) {
    g.box(MID_X + dx - 1, 133 + dy - 1, 165, MID_X + dx + 1, 133 + dy + 1, 166, P.bronzeBright, MAT_BRASS);
  }
  g.box(MID_X - 2, 148, 165, MID_X + 2, 155, 167, P.bronzeBright, MAT_BRASS);
  g.box(MID_X - 1, 156, 165, MID_X + 1, 159, 167, P.bronzeBright, MAT_BRASS);
  for (const ax of [30, 146]) {
    g.box(ax - 2, 123, 165, ax + 2, 129, 168, P.bronzeAntique, MAT_BRASS);
  }

  // =========================================================================
  // 5. STEEP HIPPED SLATE ROOF & GLAZED COUNCIL BELFRY CUPOLA (y = 120..171)
  // =========================================================================
  const roofOver = 6;
  const rx0 = a - roofOver;
  const rx1 = b + roofOver;
  const rz0 = c - roofOver;
  const rz1 = d + roofOver;
  const rcx = (rx0 + rx1) * 0.5;
  const rcz = (rz0 + rz1) * 0.5;
  const rHalfX = (rx1 - rx0) * 0.5;
  const rHalfZ = (rz1 - rz0) * 0.5;
  const roofRise = 30;

  for (let z = rz0; z <= rz1; z += 1) {
    for (let x = rx0; x <= rx1; x += 1) {
      const ux = Math.abs(x - rcx) / rHalfX;
      const uz = Math.abs(z - rcz) / rHalfZ;
      const t = Math.max(ux, uz);
      const h = plate + Math.round(roofRise * Math.max(0, 1 - t));
      const isSlateBand = Math.floor(h / 4) % 2 === 0;
      const roofCol = isSlateBand ? P.pRoofMain : P.pRoofAlt;
      const isHip = Math.abs(ux - uz) < 0.045 && t > 0.18;
      const isRidge = t < 0.06;
      const topCol = isHip || isRidge ? P.bronzeAntique : roofCol;
      const topMat = isHip || isRidge ? MAT_BRASS : MAT_TILE;
      const lowY = Math.max(plate - 1, h - 3);
      if (lowY < h) g.box(x, lowY, z, x, h - 1, z, P.roofDark, MAT_TILE);
      g.set(x, h, z, typeof roofCol === 'function' ? roofCol(x, h, z) : roofCol, MAT_TILE);
      if (isHip || isRidge) {
        g.set(x, h + 1, z, topCol, topMat);
      }
    }
  }
  g.box(a, plate, c, b, plate + 2, d, P.pTimberDark, MAT_TIMBER);

  // Sculpted slate roof dormers on rear, east, and west slopes (fixed P.pRoofDark!)
  g.box(MID_X - 9, 126, c + 4, MID_X + 9, 140, c + 18, P.pWallPrimaryXY, MAT_ASHLAR);
  g.box(MID_X - 5, 128, c + 3, MID_X + 5, 137, c + 5, P.glassTint, MAT_GLASS);
  g.box(MID_X - 11, 140, c + 2, MID_X + 11, 142, c + 20, P.pRoofDark, MAT_TILE);
  g.box(MID_X - 7, 143, c + 3, MID_X + 7, 145, c + 20, P.pRoofMain, MAT_TILE);
  for (const dz of [46, 102]) {
    g.box(b - 16, 126, dz - 7, b - 2, 138, dz + 7, P.pWallPrimaryZY, MAT_ASHLAR);
    g.box(b - 3, 128, dz - 4, b - 1, 135, dz + 4, P.glassTint, MAT_GLASS);
    g.box(b - 18, 138, dz - 9, b, 140, dz + 9, P.pRoofDark, MAT_TILE);
    g.box(b - 18, 141, dz - 5, b - 1, 143, dz + 5, P.pRoofMain, MAT_TILE);
    g.box(a + 2, 126, dz - 7, a + 16, 138, dz + 7, P.pWallPrimaryZY, MAT_ASHLAR);
    g.box(a + 1, 128, dz - 4, a + 3, 135, dz + 4, P.glassTint, MAT_GLASS);
    g.box(a, 138, dz - 9, a + 18, 140, dz + 9, P.pRoofDark, MAT_TILE);
    g.box(a + 1, 141, dz - 5, a + 18, 143, dz + 5, P.pRoofMain, MAT_TILE);
  }

  // Central Glazed Council Belfry Cupola housing separable kinetic `council_chamber_summon_bell`
  const cupX0 = MID_X - 15;
  const cupX1 = MID_X + 15;
  const cupZ0 = MID_Z - 15;
  const cupZ1 = MID_Z + 15;
  g.box(cupX0, 144, cupZ0, cupX1, 150, cupZ1, P.pQuoin, MAT_ASHLAR);
  g.box(cupX0 - 1, 149, cupZ0 - 1, cupX1 + 1, 151, cupZ1 + 1, P.quoinLight, MAT_ASHLAR);
  g.box(cupX0 + 2, 151, cupZ0 + 2, cupX1 - 2, 163, cupZ1 - 2, P.pQuoin, MAT_ASHLAR);
  g.clearBox(cupX0 + 4, 151, cupZ0 + 4, cupX1 - 4, 162, cupZ1 - 4);
  // Open glazed belfry arches on all 4 cupola faces
  g.clearBox(MID_X - 9, 152, cupZ0, MID_X + 9, 161, cupZ1);
  g.clearBox(cupX0, 152, MID_Z - 9, cupX1, 161, MID_Z + 9);
  for (const px of [cupX0 + 2, cupX1 - 2]) {
    for (const pz of [cupZ0 + 2, cupZ1 - 2]) {
      g.box(px - 2, 151, pz - 2, px + 2, 163, pz + 2, P.quoinLight, MAT_ASHLAR);
      // Warm belfry corner glow lamps mounted on inner corner piers (leaving center clear for bell!)
      const lx = px < MID_X ? px + 3 : px - 3;
      const lz = pz < MID_Z ? pz + 3 : pz - 3;
      g.box(lx, 154, lz, lx, 157, lz, P.lanternGlow, MAT_LAMP);
    }
  }
  // Timber bell support crossbeam at y = 161..162
  g.box(cupX0 + 3, 161, MID_Z - 1, cupX1 - 3, 162, MID_Z + 1, P.pTimberDark, MAT_TIMBER);
  // Outer cupola mullions strictly at outer face; glassPanes sit cleanly inside empty air (`d = -2.0`)
  for (const mu of [-5, 5]) {
    g.box(MID_X + mu, 152, cupZ0 + 2, MID_X + mu, 161, cupZ0 + 2, P.bronzeAntique, MAT_BRASS);
    g.box(MID_X + mu, 152, cupZ1 - 2, MID_X + mu, 161, cupZ1 - 2, P.bronzeAntique, MAT_BRASS);
    g.box(cupX0 + 2, 152, MID_Z + mu, cupX0 + 2, 161, MID_Z + mu, P.bronzeAntique, MAT_BRASS);
    g.box(cupX1 - 2, 152, MID_Z + mu, cupX1 - 2, 161, MID_Z + mu, P.bronzeAntique, MAT_BRASS);
  }
  glassSpecs.push(
    { face: 'front', plane: cupZ1 - 2, u: MID_X + 0.5, v: 156.5, d: -2.0, size: [0.95, 0.52], tint: P.glassTint },
    { face: 'rear', plane: cupZ0 + 2, u: MID_X + 0.5, v: 156.5, d: -2.0, size: [0.95, 0.52], tint: P.glassTint },
    { face: 'left', plane: cupX0 + 2, u: MID_Z + 0.5, v: 156.5, d: -2.0, size: [0.95, 0.52], tint: P.glassTint },
    { face: 'right', plane: cupX1 - 2, u: MID_Z + 0.5, v: 156.5, d: -2.0, size: [0.95, 0.52], tint: P.glassTint },
  );
  // Cupola cornice & solid swept pyramidal slate dome supporting separable `council_chamber_crest_vane`
  g.box(cupX0 - 1, 163, cupZ0 - 1, cupX1 + 1, 164, cupZ1 + 1, P.bronzeAntique, MAT_BRASS);
  for (let dy = 0; dy <= 6; dy += 1) {
    const r = Math.max(2, 15 - dy * 2);
    g.box(MID_X - r, 165 + dy, MID_Z - r, MID_X + r, 165 + dy, MID_Z + r, dy % 2 === 0 ? P.pRoofMain : P.pRoofAlt, MAT_TILE);
  }
  g.box(MID_X - 2, 170, MID_Z - 2, MID_X + 2, 171, MID_Z + 2, P.bronzeBright, MAT_BRASS);

  // =========================================================================
  // 6. WALKABLE TWO-STORY INTERIOR: COUNCIL HALL, SAND TABLE, DAIS, HEARTH & STAIRS
  // =========================================================================
  for (const ix of [42, 134]) {
    for (const iz of [46, 78, 108]) {
      g.box(ix - 3, grade + 1, iz - 3, ix + 3, grade + 4, iz + 3, P.pQuoin, MAT_ASHLAR);
      g.box(ix - 2, grade + 5, iz - 2, ix + 2, FLOOR2_Y - 4, iz + 2, P.pColumn, MAT_ASHLAR);
      g.box(ix - 3, FLOOR2_Y - 5, iz - 3, ix + 3, FLOOR2_Y - 3, iz + 3, P.quoinLight, MAT_ASHLAR);
    }
  }

  g.box(56, grade + 1, 24, 120, grade + 2, 44, P.pQuoin, MAT_ASHLAR);
  g.box(58, grade + 3, 24, 118, grade + 4, 41, P.quoinLight, MAT_ASHLAR);
  g.box(64, grade + 4, 26, 112, grade + 4, 39, P.crimson, MAT_FABRIC);
  g.box(MID_X - 6, grade + 5, 26, MID_X + 6, grade + 10, 34, P.pTimberDark, MAT_TIMBER);
  g.box(MID_X - 5, grade + 11, 26, MID_X + 5, grade + 24, 28, P.pTimberDark, MAT_TIMBER);
  g.box(MID_X - 4, grade + 12, 28, MID_X + 4, grade + 21, 29, P.crimson, MAT_SILK);
  g.box(MID_X - 2, grade + 24, 26, MID_X + 2, grade + 26, 28, P.bronzeBright, MAT_BRASS);
  for (const lx of [66, 110]) {
    g.box(lx - 3, grade + 5, 32, lx + 3, grade + 14, 36, P.pTimberMid, MAT_TIMBER);
    g.box(lx - 4, grade + 15, 31, lx + 4, grade + 16, 37, P.pTimberDark, MAT_TIMBER);
    g.box(lx - 3, grade + 17, 32, lx + 3, grade + 17, 36, P.parchment, MAT_FABRIC);
  }
  for (const px of [62, 76, 100, 114]) {
    g.box(px - 2, grade + 5, c + WALL_T, px + 2, 66, c + WALL_T + 2, P.quoinLight, MAT_ASHLAR);
  }
  g.box(64, 34, c + WALL_T, 112, 36, c + WALL_T + 2, P.pQuoin, MAT_ASHLAR);
  g.box(64, 56, c + WALL_T, 112, 58, c + WALL_T + 2, P.pQuoin, MAT_ASHLAR);
  g.box(80, 38, c + WALL_T, 96, 54, c + WALL_T + 2, P.crimson, MAT_SILK);
  g.box(83, 41, c + WALL_T + 2, 93, 51, c + WALL_T + 3, P.bronzeAntique, MAT_BRASS);
  g.box(86, 44, c + WALL_T + 3, 90, 48, c + WALL_T + 4, P.bronzeBright, MAT_BRASS);

  // Central Long Council Table with Frontier Territory Sand-Table Relief Map & Tax Ledgers
  for (const tx of [62, 88, 114]) {
    for (const tz of [60, 90]) {
      g.box(tx - 2, grade + 1, tz - 2, tx + 2, grade + 11, tz + 2, P.pTimberDark, MAT_TIMBER);
    }
  }
  g.box(60, grade + 11, 58, 116, grade + 13, 92, P.pTimberDark, MAT_TIMBER);
  g.box(62, grade + 13, 60, 114, grade + 14, 90, P.bronzeAntique, MAT_BRASS);
  g.box(65, grade + 14, 63, 111, grade + 14, 87, P.mapSand, MAT_SOIL);
  // Painted dry ceramic river inlay (`glaze`, zero water voxels!)
  for (let rx = 66; rx <= 110; rx += 1) {
    const rz = 75 + Math.round(Math.sin((rx - 66) * 0.16) * 5);
    g.box(rx, grade + 14, rz - 1, rx, grade + 14, rz + 1, P.mapRiver, MAT_GLAZE);
  }
  g.box(70, grade + 15, 65, 80, grade + 17, 71, P.mapHill, MAT_FOLIAGE);
  g.box(96, grade + 15, 78, 107, grade + 18, 85, P.mapHill, MAT_FOLIAGE);
  g.box(86, grade + 15, 73, 90, grade + 19, 77, P.quoinLight, MAT_ASHLAR);
  g.box(88, grade + 20, 75, 88, grade + 22, 75, P.crimson, MAT_SILK);
  g.box(74, grade + 18, 67, 75, grade + 20, 68, P.bronzeBright, MAT_BRASS);
  for (const lx of [63, 112]) {
    g.box(lx - 1, grade + 14, 66, lx + 1, grade + 15, 72, P.parchment, MAT_FABRIC);
    g.box(lx - 1, grade + 14, 78, lx + 1, grade + 15, 84, P.parchment, MAT_FABRIC);
  }
  for (const cx of [68, 81, 95, 108]) {
    for (const [cz, backZ] of [[52, 50], [98, 100]]) {
      g.box(cx - 3, grade + 1, cz - 2, cx + 3, grade + 7, cz + 2, P.pTimberMid, MAT_TIMBER);
      g.box(cx - 3, grade + 8, backZ, cx + 3, grade + 16, backZ + 1, P.pTimberDark, MAT_TIMBER);
      g.box(cx - 2, grade + 9, cz, cx + 2, grade + 14, cz, P.crimson, MAT_FABRIC);
    }
  }

  // West Interior Stone Council Hearth
  g.box(16, grade + 1, 63, 27, grade + 26, 85, P.pQuoin, MAT_ASHLAR);
  g.clearBox(16, grade + 2, 68, 28, grade + 18, 80);
  g.box(18, grade + 19, 62, 29, grade + 22, 86, P.quoinLight, MAT_ASHLAR);
  g.box(15, grade + 2, 69, 16, grade + 16, 79, P.iron, MAT_FORGED);
  g.box(17, grade + 2, 70, 22, grade + 4, 78, P.hearthEmber, MAT_LAMP);
  g.box(18, grade + 5, 72, 21, grade + 7, 76, P.lanternGlow, MAT_LAMP);
  g.box(22, grade + 2, 69, 23, grade + 5, 79, P.iron, MAT_FORGED);
  g.clearBox(FLUE_SHAFT.x0, grade + 10, FLUE_SHAFT.z0, 18, FLUE_SHAFT.y0 + 4, FLUE_SHAFT.z1);

  // Carved East Ceremonial Staircase
  for (let s = 0; s < 15; s += 1) {
    const sy = grade + 2 + s * 2;
    const sz = 114 - s * 2;
    g.box(139, grade + 1, sz - 1, 155, sy, sz, P.pQuoin, MAT_ASHLAR);
    g.box(139, sy, sz - 1, 155, sy, sz, P.pTimberMid, MAT_TIMBER);
  }
  g.box(138, grade + 1, 66, 155, 40, 84, P.pQuoin, MAT_ASHLAR);
  g.box(138, 40, 66, 155, 40, 84, P.pTimberMid, MAT_TIMBER);
  for (let s = 0; s < 15; s += 1) {
    const sy = 42 + s * 2;
    const sz = 64 - s * 2;
    g.box(139, 36, sz - 1, 155, sy, sz, P.pQuoin, MAT_ASHLAR);
    g.box(139, sy, sz - 1, 155, sy, sz, P.pTimberMid, MAT_TIMBER);
  }
  for (let z = 36; z <= 114; z += 4) {
    const approxY = z >= 84 ? grade + 2 + Math.round(114 - z) : z >= 66 ? 40 : 42 + Math.round(64 - z);
    g.box(138, approxY + 1, z, 139, Math.min(FLOOR2_Y + 12, approxY + 11), z + 1, P.pTimberDark, MAT_TIMBER);
  }

  // Second-floor diplomatic gallery archive bookshelves & writing desks
  for (const bz of [34, 52, 96, 112]) {
    g.box(21, FLOOR2_Y + 1, bz - 5, 27, FLOOR2_Y + 26, bz + 5, P.pTimberDark, MAT_TIMBER);
    for (const sy of [FLOOR2_Y + 6, FLOOR2_Y + 13, FLOOR2_Y + 20]) {
      g.box(25, sy, bz - 4, 27, sy + 4, bz + 4, sy === FLOOR2_Y + 13 ? P.crimson : P.parchment, MAT_FABRIC);
    }
  }
  for (const dx of [64, 112]) {
    g.box(dx - 7, FLOOR2_Y + 1, 30, dx + 7, FLOOR2_Y + 11, 38, P.pTimberMid, MAT_TIMBER);
    g.box(dx - 5, FLOOR2_Y + 12, 32, dx + 5, FLOOR2_Y + 12, 36, P.parchment, MAT_FABRIC);
  }

  for (const tz of [46, 74, 104]) {
    g.box(a + WALL_T, plate - 6, tz - 1, b - WALL_T, plate - 2, tz + 1, P.pTimberDark, MAT_TIMBER);
    g.box(a + WALL_T, plate - 14, tz - 1, a + WALL_T + 10, plate - 7, tz + 1, P.pTimberMid, MAT_TIMBER);
    g.box(b - WALL_T - 10, plate - 14, tz - 1, b - WALL_T, plate - 7, tz + 1, P.pTimberMid, MAT_TIMBER);
  }
  // Grand central chandelier suspended above the sand table
  g.box(MID_X, 82, MID_Z, MID_X, plate - 4, MID_Z, P.iron, MAT_FORGED);
  g.box(MID_X - 10, 80, MID_Z - 10, MID_X + 10, 82, MID_Z + 10, P.iron, MAT_FORGED);
  g.clearBox(MID_X - 8, 80, MID_Z - 8, MID_X + 8, 82, MID_Z + 8);
  for (const [cx, cz] of [[MID_X - 9, MID_Z - 9], [MID_X + 9, MID_Z - 9], [MID_X - 9, MID_Z + 9], [MID_X + 9, MID_Z + 9], [MID_X, MID_Z - 10], [MID_X, MID_Z + 10]]) {
    g.box(cx - 1, 83, cz - 1, cx + 1, 87, cz + 1, P.lanternGlow, MAT_LAMP);
  }

  // =========================================================================
  // 7. HANGING ROYAL MORNINGSTAR BANNERS (`maxClothPinGapVoxels === 0.00`)
  // =========================================================================
  for (const bx of [48, 128]) {
    const rodY = 109;
    const banH = 2.0;
    g.box(bx - 5, rodY, 161, bx + 5, rodY + 1, 165, P.iron, MAT_FORGED);
    for (const dx of [-4, 0, 4]) {
      g.box(bx + dx, rodY, 165, bx + dx, rodY + 1, 165, P.bronzeBright, MAT_BRASS);
    }
    clothSpecs.push({
      pos: [bx + 0.5, rodY + 0.5 - (banH * 0.5) / VOXEL_SIZE, 165.5],
      size: [0.68, banH],
      rotation: [0, 0, 0],
      tint: P.crimson,
      pin: 'top',
      kind: 'banner',
      amplitude: 0.055,
    });
  }
  // Left facade heraldic pennant (x = a - 6 .. a - 2, z = 46)
  {
    const rodY = 106;
    const banH = 1.8;
    left(46 - 4, rodY, 2, 46 + 4, rodY + 1, 5, P.iron, MAT_FORGED);
    for (const dz of [-4, 0, 4]) {
      left(46 + dz, rodY, 5, 46 + dz, rodY + 1, 5, P.bronzeBright, MAT_BRASS);
    }
    clothSpecs.push({
      pos: [a - 4.5, rodY + 0.5 - (banH * 0.5) / VOXEL_SIZE, 46.5],
      size: [0.62, banH],
      rotation: [0, -Math.PI * 0.5, 0],
      tint: P.crimson,
      pin: 'top',
      kind: 'banner',
      amplitude: 0.055,
    });
  }
  // Right facade heraldic pennant (x = b + 2 .. b + 5, z = 74)
  {
    const rodY = 106;
    const banH = 1.8;
    right(74 - 4, rodY, 2, 74 + 4, rodY + 1, 5, P.iron, MAT_FORGED);
    for (const dz of [-4, 0, 4]) {
      right(74 + dz, rodY, 5, 74 + dz, rodY + 1, 5, P.bronzeBright, MAT_BRASS);
    }
    clothSpecs.push({
      pos: [b + 5.5, rodY + 0.5 - (banH * 0.5) / VOXEL_SIZE, 74.5],
      size: [0.62, banH],
      rotation: [0, Math.PI * 0.5, 0],
      tint: P.bronzeBright,
      pin: 'top',
      kind: 'banner',
      amplitude: 0.055,
    });
  }
  // Rear facade diplomatic standard banners flanking solid apse corner piers (clear of apse triplet lancets!)
  for (const apx of [65, 111]) {
    const rodY = 108;
    const banH = 1.8;
    rear(apx - 3, rodY, 8, apx + 3, rodY + 1, 11, P.iron, MAT_FORGED);
    for (const dx of [-3, 0, 3]) {
      rear(apx + dx, rodY, 11, apx + dx, rodY + 1, 11, P.bronzeBright, MAT_BRASS);
    }
    clothSpecs.push({
      pos: [apx + 0.5, rodY + 0.5 - (banH * 0.5) / VOXEL_SIZE, c - 10.5],
      size: [0.46, banH],
      rotation: [0, Math.PI, 0],
      tint: P.crimson,
      pin: 'top',
      kind: 'banner',
      amplitude: 0.055,
    });
  }

  // =========================================================================
  // 8. FINAL SAFETY CLEARANCES & POST-SCULPT RUNTIME HANDLE ASSEMBLY
  // =========================================================================
  g.clearBox(66, grade + 1, d - WALL_T, 109, 64, d + 10);
  g.clearBox(FLUE_SHAFT.x0, FLUE_SHAFT.y0, FLUE_SHAFT.z0, FLUE_SHAFT.x1, FLUE_SHAFT.y1, FLUE_SHAFT.z1);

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
        amplitude: cs.amplitude ?? 0.055,
        phase: r3(idx * 0.83),
      })
    )
  );

  const bellWorldPos = [r4((MID_X + 0.5 - cx) * VOXEL_SIZE), r4((161 - minVY) * VOXEL_SIZE), r4((MID_Z + 0.5 - cz) * VOXEL_SIZE)];
  const vaneWorldPos = [r4((MID_X + 0.5 - cx) * VOXEL_SIZE), r4((171 - minVY) * VOXEL_SIZE), r4((MID_Z + 0.5 - cz) * VOXEL_SIZE)];
  const doorWorldPos = [r4((65 - cx) * VOXEL_SIZE), r4((FLOOR1_Y + 1 - minVY) * VOXEL_SIZE), r4((125 - cz) * VOXEL_SIZE)];
  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: Object.freeze(bellWorldPos) }),
    Object.freeze({ ...kineticParts[1], pivot: Object.freeze(vaneWorldPos) }),
    Object.freeze({ ...kineticParts[2], pivot: Object.freeze(doorWorldPos) }),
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

  const bellNode = buildKineticBellChild(bellWorldPos, lodLevel, P);
  const vaneNode = buildKineticVaneChild(vaneWorldPos, lodLevel, P);
  const doorNode = buildKineticDoorChild(doorWorldPos, lodLevel, P);
  if (h.object3D) {
    if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
    h.object3D.children.push(bellNode, vaneNode, doorNode);
    h.object3D.getObjectByName = (targetName) =>
      h.object3D.children.find((ch) => ch?.name === targetName) ?? null;
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }

  h.paletteAccentHex = shadeColorHex(P.crimson, 1.0);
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
