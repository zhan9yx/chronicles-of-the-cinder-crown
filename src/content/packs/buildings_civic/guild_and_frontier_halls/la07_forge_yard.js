/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/la07_forge_yard.js
 * Unified Single Gold Version (Batch L2-Arch #44) — Copperanvil Capital Craft Workshop:
 * `c6_guild_blacksmith_forge_yard` (Blacksmith Forge Yard / 铁匠锻院).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero non-canonical keys (`stone`, `ashlar`, `plaster`,
 *   `timber`, `tile`, `fabric`, `iron`, `forged_metal`, `brass`, `emissive_lamp` — zero
 *   `emissive_glass` / `emissive_glow` / `brick` / `leather`).
 * - Flush-grounded dark-basalt foundation plinth (`minY = 0`, `GRADE = 8`), open timber-truss
 *   front smithing shed porch, outdoor master anvil station, coal brazier, and dry closed-shell
 *   granite & iron-banded quench trough (`quench_trough_basin`, `0` static water voxels,
 *   `fluidContainers[]` + `fluidSources[]`).
 * - Two-story granite ashlar & timber-framed forge hall with twin rear blast-furnace firebrick
 *   chimneys (`MAT_TILE` firebrick masonry, true continuous hollow vertical flues from hearth
 *   through iron-strapped chimney crowns), dark-slate pitched roof with vented ridge smoke
 *   monitor, continuous interior staircase to 2F armory finishing loft, and 23 unobstructed
 *   mullioned `glassPanes` (`0` occluded glass).
 * - Three real separable compact `VoxelCraftGrid` kinetic submeshes with canonical semantic
 *   materials and exact integer voxel offsets to `ctx.inspectGrid`:
 *   `forge_guild_sign` (`oscillate`), `forge_yard_gate_leaf` (`actuator`), `west_bellows_lever`
 *   (`oscillate`).
 * - Reconciled 11-socket/11-port union (`la07 + p4s2`) with strict `AtomicSpec` socket-to-port
 *   `part` symmetry, 2-arg `_buildRoomKitBase(idArg, ctx)` (`lod1Verts < lod0Verts`), enterable
 *   `roomKit`, and frozen 10-field pure-data `frontageSpec`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c6_guild_blacksmith_forge_yard';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const DIM_X = 176;
const DIM_Y = 158;
const DIM_Z = 152;

// Fixed outer plinth bounds X=4..171 (10.50m), Z=4..147 (9.00m) -> exact bottom-center pivot
const PLINTH_X0 = 4;
const PLINTH_X1 = 171;
const PLINTH_Z0 = 4;
const PLINTH_Z1 = 147;
const REF_CX = (PLINTH_X0 + PLINTH_X1 + 1) * 0.5; // 88.0
const REF_CZ = (PLINTH_Z0 + PLINTH_Z1 + 1) * 0.5; // 76.0

const GRADE = 8; // 0.50m flush-grounded granite plinth top (minY = 0)
const FLOOR2_Y = 66; // 4.125m 2F armory finishing loft
const PLATE = 112; // 7.00m main roof eave plate

const A = 14;
const B = 162;
const C = 18;
const D = 112;
const MAIN_CX = 88;
const MAIN_CZ = 65;

const CHIMNEY_W_X = 56;
const CHIMNEY_E_X = 120;
const CHIMNEY_Z = 17;
const CHIMNEY_TOP_Y = 150;

// Separable kinetic submesh nodes
const SIGN_NODE = 'forge_guild_sign';
const GATE_NODE = 'forge_yard_gate_leaf';
const BELLOWS_NODE = 'west_bellows_lever';

// Exact integer voxel offsets in root grid space
const SIGN_VOX_OFFSET = Object.freeze([132, 43, 140]); // 11 x 12 x 3 hanging beneath SE porch beam
const GATE_VOX_OFFSET = Object.freeze([104, GRADE + 1, D + 2]); // 9 x 30 x 3 hinged at East portal jamb
const BELLOWS_VOX_OFFSET = Object.freeze([39, GRADE + 13, 21]); // 5 x 12 x 10 on West bellows trestle

// Canonical semantic material keys (zero matte_voxel, zero emissive_glass/emissive_glow)
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FABRIC = 'fabric';
const MAT_IRON = 'iron';
const MAT_METAL = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const r4 = (n) => Number(n.toFixed(4));
const refX = (gx) => r4((gx - REF_CX) * VS);
const refY = (gy) => r4(gy * VS);
const refZ = (gz) => r4((gz - REF_CZ) * VS);
const refPos = (gx, gy, gz) => Object.freeze([refX(gx), refY(gy), refZ(gz)]);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MAIN_CX,
  midZ: MAIN_CZ,
  grade: GRADE,
  floor2: FLOOR2_Y,
  plate: PLATE,
  stories: 2,
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
});

// Blueprint 402B: pure-data dry closed-shell stone quench trough (ZERO static water voxels!)
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'quench_trough_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 720,
    spillRimY: refY(GRADE + 10),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'quench_trough_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: refX(136), y: refY(GRADE + 10), z: refZ(128) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.425,
      }),
      Object.freeze({
        id: 'quench_trough_basin_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: refX(125), y: refY(GRADE + 12), z: refZ(128) }),
        normal: Object.freeze({ x: 1, y: -1, z: 0 }),
        radiusM: 0.12,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'quench_trough_basin_source',
    kind: 'spout_inlet',
    flowRateLs: 1.5,
    localPos: Object.freeze({ x: refX(125), y: refY(GRADE + 13), z: refZ(128) }),
    normal: Object.freeze({ x: 0, y: -1, z: 0 }),
    radiusM: 0.12,
  }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.16,
    speed: 0.9,
    pivot: refPos(137.5, 55, 141.5),
  }),
  Object.freeze({
    node: GATE_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 1.4,
    speed: 1.1,
    pivot: refPos(112.5, GRADE + 1, D + 3.5),
  }),
  Object.freeze({
    node: BELLOWS_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.22,
    speed: 1.4,
    pivot: refPos(41.5, GRADE + 15, 25.5),
  }),
]);

export const interactionSockets = Object.freeze([
  // LA07 canonical sockets
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MAIN_CX), y: refY(GRADE), z: refZ(D + 20) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MAIN_CX), y: refY(GRADE), z: refZ(D) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MAIN_CX), y: refY(GRADE), z: refZ(D - 14) }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MAIN_CX), y: refY(GRADE), z: refZ(80) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MAIN_CX), y: refY(GRADE + 16), z: refZ(66) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MAIN_CX), y: refY(GRADE), z: refZ(84) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(40), y: refY(GRADE), z: refZ(70) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(28), y: refY(GRADE + 12), z: refZ(70) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(44), y: refY(GRADE), z: refZ(70) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(CHIMNEY_W_X), y: refY(GRADE), z: refZ(40) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(CHIMNEY_W_X), y: refY(GRADE + 12), z: refZ(28) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(CHIMNEY_W_X), y: refY(GRADE), z: refZ(44) }), yaw: 3.1416 }),
  }),
  // P4S2 reconciled sockets (with exact `part` -> `control` symmetry)
  Object.freeze({
    id: 'sock_south_forge_portal',
    kind: 'door',
    label: '铁匠锻院南向拱门',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(MAIN_CX), y: refY(GRADE), z: refZ(D + 20) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(MAIN_CX), y: refY(GRADE), z: refZ(D) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(MAIN_CX), y: refY(GRADE), z: refZ(D - 14) }) }),
  }),
  Object.freeze({
    id: 'sock_dwarven_anvil_station',
    kind: 'station',
    label: '矮人大匠精钢锻打铁砧',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(50), y: refY(GRADE), z: refZ(128) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(38), y: refY(GRADE + 16), z: refZ(128) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(54), y: refY(GRADE), z: refZ(130) }) }),
  }),
  Object.freeze({
    id: 'sock_west_blast_furnace',
    kind: 'station',
    label: '西侧双风箱锻造高炉',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(CHIMNEY_W_X), y: refY(GRADE), z: refZ(40) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(CHIMNEY_W_X), y: refY(GRADE + 10), z: refZ(28) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(CHIMNEY_W_X), y: refY(GRADE), z: refZ(44) }) }),
  }),
  Object.freeze({
    id: 'sock_quench_trough_water',
    kind: 'water',
    label: '花岗岩铁箍淬火水槽',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(116), y: refY(GRADE), z: refZ(128) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(136), y: refY(GRADE + 10), z: refZ(128) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(112), y: refY(GRADE), z: refZ(128) }) }),
  }),
  Object.freeze({
    id: 'sock_forge_commission_board',
    kind: 'text',
    label: '铜砧锻造行会委单牌',
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(62), y: refY(GRADE), z: refZ(D + 14) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(62), y: refY(GRADE + 16), z: refZ(D + 4) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(62), y: refY(GRADE), z: refZ(D + 16) }) }),
  }),
  Object.freeze({
    id: 'sock_forge_gate_control',
    kind: 'control',
    label: '锻院锻铁大门闸柄',
    part: GATE_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(112), y: refY(GRADE), z: refZ(D + 12) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(112), y: refY(GRADE + 14), z: refZ(D + 4) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(114), y: refY(GRADE), z: refZ(D + 14) }) }),
  }),
  Object.freeze({
    id: 'sock_bellows_lever_control',
    kind: 'control',
    label: '高炉拉风箱摇杆',
    part: BELLOWS_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: refX(46), y: refY(GRADE), z: refZ(42) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: refX(41), y: refY(GRADE + 16), z: refZ(30) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: refX(48), y: refY(GRADE), z: refZ(44) }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'smithy_workshop',
  stories: 2,
  floors: 2,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: refPos(MAIN_CX, GRADE, D) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', domain: 'smithing', socket: 'sock_primary_work_station', at: refPos(MAIN_CX, GRADE + 16, 66) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', accepts: Object.freeze(['goods', 'supplies']), slots: 12, socket: 'sock_supply_storage_chest', at: refPos(28, GRADE + 12, 70) }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: refPos(CHIMNEY_W_X, GRADE + 12, 28) }),
    Object.freeze({ id: 'door_south_forge_portal', kind: 'door', socket: 'sock_south_forge_portal', at: refPos(MAIN_CX, GRADE + 16, D) }),
    Object.freeze({ id: 'station_dwarven_anvil', kind: 'station', domain: 'smithing', socket: 'sock_dwarven_anvil_station', at: refPos(38, GRADE + 16, 128) }),
    Object.freeze({ id: 'station_west_blast_furnace', kind: 'station', domain: 'smelting', socket: 'sock_west_blast_furnace', at: refPos(CHIMNEY_W_X, GRADE + 10, 28) }),
    Object.freeze({ id: 'water_quench_trough', kind: 'water', socket: 'sock_quench_trough_water', at: refPos(136, GRADE + 10, 128) }),
    Object.freeze({ id: 'text_forge_commission_board', kind: 'text', socket: 'sock_forge_commission_board', at: refPos(62, GRADE + 16, D + 4) }),
    Object.freeze({ id: 'control_forge_gate_leaf', kind: 'control', socket: 'sock_forge_gate_control', node: GATE_NODE, at: refPos(112, GRADE + 14, D + 4) }),
    Object.freeze({ id: 'control_west_bellows_lever', kind: 'control', socket: 'sock_bellows_lever_control', node: BELLOWS_NODE, at: refPos(41, GRADE + 16, 30) }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.5,
  depthM: 9.0,
  storeyHeightsM: Object.freeze([r4((FLOOR2_Y - GRADE) * VS), r4((PLATE - FLOOR2_Y) * VS)]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.8,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'open_timber_truss_smithing_shed_frontage',
      planeCoordM: 4.5,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.5,
      flushFace: false,
      cornerType: 'copperanvil_granite_quoin',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'twin_blast_furnace_chimney_elevation',
      planeCoordM: -4.5,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.5,
      flushFace: false,
      cornerType: 'copperanvil_granite_quoin',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_coal_bin_and_stepped_buttress_elevation',
      planeCoordM: -5.25,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.0,
      flushFace: false,
      cornerType: 'copperanvil_granite_quoin',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_bar_stock_rack_and_buttress_elevation',
      planeCoordM: 5.25,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.0,
      flushFace: false,
      cornerType: 'copperanvil_granite_quoin',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'front_forge_hall_arch',
      at: refPos(MAIN_CX, GRADE, D),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(44 * VS),
      clearHeightM: r4(52 * VS),
      thresholdY: refY(GRADE),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_blacksmith_forge_yard',
      minX: -5.25,
      maxX: 5.25,
      minZ: -4.5,
      maxZ: 4.5,
      baseY: 0,
      topY: refY(GRADE),
      profile: 'flush_grounded_basalt_granite_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'copperanvil_granite_forge_hall_1f',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_copperanvil_granite_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0, refY(FLOOR2_Y)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'timber_framed_armory_loft_2f',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_copperanvil_timber_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([refY(FLOOR2_Y), refY(PLATE)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_porch_lantern_west',
      kind: 'forge_lantern',
      at: refPos(18, 42, 145),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.125,
    }),
    Object.freeze({
      id: 'fix_porch_lantern_east',
      kind: 'forge_lantern',
      at: refPos(158, 42, 145),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.125,
    }),
    Object.freeze({
      id: 'fix_rear_door_lantern_west',
      kind: 'forge_lantern',
      at: refPos(73, 44, C - 4),
      normal: Object.freeze([0, 0, -1]),
      clearanceM: 2.25,
    }),
    Object.freeze({
      id: 'fix_rear_door_lantern_east',
      kind: 'forge_lantern',
      at: refPos(103, 44, C - 4),
      normal: Object.freeze([0, 0, -1]),
      clearanceM: 2.25,
    }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  walkable: true,
  storyHeightsMeters: Object.freeze([
    r4((FLOOR2_Y - GRADE) * VS),
    r4((PLATE - FLOOR2_Y) * VS),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'front_smithing_yard_porch',
      name: '敞棚铁匠锻打前院',
      floor: 0,
      boundsVoxels: Object.freeze({ x0: 14, y0: 9, z0: 113, x1: 162, y1: 62, z1: 145 }),
    }),
    Object.freeze({
      id: 'ground_forge_hall',
      name: '双高炉锻造正厅',
      floor: 0,
      boundsVoxels: Object.freeze({ x0: 20, y0: 9, z0: 24, x1: 156, y1: 61, z1: 106 }),
    }),
    Object.freeze({
      id: 'upper_armory_finishing_loft',
      name: '二层兵甲精修与剑坯架阁楼',
      floor: 1,
      boundsVoxels: Object.freeze({ x0: 20, y0: 66, z0: 24, x1: 156, y1: 111, z1: 106 }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'east_armory_loft_stair',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 136, y0: 9, z0: 44, x1: 155, y1: 66, z1: 98 }),
      direction: '-z',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'front_forge_hall_arch',
      face: 'front',
      floor: 0,
      clearWidthMeters: r4(44 * VS),
      clearHeightMeters: r4(52 * VS),
      boundsVoxels: Object.freeze({ x0: 66, y0: 9, z0: 106, x1: 110, y1: 61, z1: 115 }),
    }),
    Object.freeze({
      id: 'rear_coke_yard_door',
      face: 'rear',
      floor: 0,
      clearWidthMeters: r4(22 * VS),
      clearHeightMeters: r4(40 * VS),
      boundsVoxels: Object.freeze({ x0: 77, y0: 9, z0: 14, x1: 99, y1: 48, z1: 24 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'yard_stone_quench_trough',
      kind: 'quench_trough',
      dryCarved: true,
      bedY: refY(10),
      lipY: refY(18),
      surfaceY: refY(16.2),
      boundsVoxels: Object.freeze({ x0: 125, y0: 10, z0: 122, x1: 147, y1: 18, z1: 134 }),
      min: refPos(125, 10, 122),
      max: refPos(148, 18.5, 135),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'west_blast_furnace_flue',
      boundsVoxels: Object.freeze({ x0: 53, y0: 16, z0: 14, x1: 59, y1: CHIMNEY_TOP_Y, z1: 20 }),
      hearthFloors: Object.freeze([0]),
    }),
    Object.freeze({
      id: 'east_blast_furnace_flue',
      boundsVoxels: Object.freeze({ x0: 117, y0: 16, z0: 14, x1: 123, y1: CHIMNEY_TOP_Y, z1: 20 }),
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '铁匠锻院',
  nameEn: 'Blacksmith Forge Yard',
  category: 'building',
  baseClass: 'LeasablePremisesArchetypeBase',
  premisesCategory: 'smithy_workshop',
  weeklyRentGp: 74,
  landlordNpcId: 'npc_copperanvil_forge_steward',
  polityId: 'commonwealth_copperanvil',
  stories: 2,
  footprintW: 10.5,
  footprintD: 9.0,
  wallHeightM: r4(PLATE * VS),
  totalHeightM: r4((CHIMNEY_TOP_Y + 3) * VS),
  doorClearWidthM: r4(44 * VS),
  doorClearHeightM: r4(52 * VS),
  voxelSizeMeters: VS,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['buildings_civic', 'smithy', 'crafting', 'domain_workshop', 'leasable']),
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  voxelSizeMeters: VS,
  stories: 2,
  frontageSpec,
});

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0.5, 0], yaw: 0, sizeM: [10.5, 9.5625, 9.0], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-2.2344, 0.5, 0], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_f0_to_f1', kind: 'stair', at: [-1.9, 0.5, -0.6], yaw: 0, sizeM: [1.0, 3.625, 3.5], options: ['forge_loft_stair'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_forge_hall', floorId: 0, kind: 'hall', x: -1.9, z: -0.6, hx: 2.0, hz: 2.6, floorY: 0.5, ceiling: 3.6 },
        { roomId: 'f0_quench_bay', floorId: 0, kind: 'storage', x: 2.1, z: -0.6, hx: 1.8, hz: 2.6, floorY: 0.5, ceiling: 3.6 },
        { roomId: 'f1_armory_loft', floorId: 1, kind: 'storage', x: 0, z: -0.6, hx: 4.0, hz: 2.6, floorY: 4.125, ceiling: 2.875 },
      ],
      connectors: [
        { id: 'door_plan_primary_f0', kind: 'doorway', from: 'f0_forge_hall', to: 'f0_quench_bay', points: [[-0.85, 0.5, -0.6], [1.15, 0.5, -0.6]] },
        { id: 'stair_f0_to_f1', kind: 'stair', from: 'f0_forge_hall', to: 'f1_armory_loft' },
      ],
      targets: [
        { id: 'target_f0_forge_hall', kind: 'room', at: [-1.9, 0.5, -0.6] },
        { id: 'target_f0_quench_bay', kind: 'room', at: [2.1, 0.5, -0.6] },
        { id: 'target_f1_armory_loft', kind: 'room', at: [0, 4.125, -0.6] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_forge_hall' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_forge_hall', floorId: 0, kind: 'hall', x: -2.2, z: -0.6, hx: 1.75, hz: 2.6, floorY: 0.5, ceiling: 3.6 },
        { roomId: 'f0_quench_bay', floorId: 0, kind: 'storage', x: 1.8, z: -0.6, hx: 2.15, hz: 2.6, floorY: 0.5, ceiling: 3.6 },
        { roomId: 'f1_armory_loft', floorId: 1, kind: 'storage', x: 0, z: -0.6, hx: 4.0, hz: 2.6, floorY: 4.125, ceiling: 2.875 },
      ],
      connectors: [
        { id: 'door_plan_alt_f0', kind: 'doorway', from: 'f0_forge_hall', to: 'f0_quench_bay', points: [[-1.35, 0.5, -0.6], [0.7, 0.5, -0.6]] },
        { id: 'stair_f0_to_f1', kind: 'stair', from: 'f0_forge_hall', to: 'f1_armory_loft' },
      ],
      targets: [
        { id: 'target_f0_forge_hall', kind: 'room', at: [-2.2, 0.5, -0.6] },
        { id: 'target_f0_quench_bay', kind: 'room', at: [1.8, 0.5, -0.6] },
        { id: 'target_f1_armory_loft', kind: 'room', at: [0, 4.125, -0.6] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_forge_hall' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
    { id: 'forge_loft_stair', kind: 'stair', widthM: 0.875, points: [[0, 0, 1.125], [0, 3.625, -1.125]] },
  ],
};

// ============================================================================
// Orthogonal Face-Tangent Copperanvil Surface Painters
// ============================================================================

const PAL = Object.freeze({
  plinthDark: 0x43464c,
  plinthAlt: 0x33363c,
  plinthTrim: 0x676b72,
  mossStone: 0x4f5246,
  graniteWall: 0x86817b,
  graniteMid: 0x6d6862,
  graniteShadow: 0x55514c,
  quoinLight: 0x9c978f,
  quoinDark: 0x5d6068,
  cornice: 0xa6a096,
  firebrick: 0x8e4733,
  firebrickDark: 0x6a3123,
  soot: 0x272527,
  plaster: 0xb6a895,
  oak: 0x7c5636,
  oakFlat: 0x6b492d,
  oakDark: 0x4c321f,
  threshold: 0x8e6b44,
  floorA: 0x6f6c67,
  floorB: 0x55534f,
  wetStone: 0x383c40,
  roofMain: 0x464442,
  roofAlt: 0x585552,
  roofRidge: 0x9c6e44,
  shutter: 0x454850,
  iron: 0x292c31,
  steel: 0xc0c8d0,
  bronze: 0xb6753d,
  copperBright: 0xd48844,
  brassPin: 0xc8983c,
  emberBright: 0xff9429,
  emberDeep: 0xd94b1e,
  leather: 0x734229,
  coal: 0x1e2024,
  bannerRust: 0x8f4626, // RGB <= 0xf0
  bannerSand: 0xc7a983, // RGB <= 0xf0
  windowAmber: 0xd99b56,
});

function makeAshlar(baseHex, plane, { courseH = 7, blockW = 16 } = {}) {
  const dark = shadeColorHex(baseHex, 0.87);
  const mid = baseHex;
  const light = shadeColorHex(baseHex, 1.1);
  const joint = shadeColorHex(baseHex, 0.74);
  return (x, y, z) => {
    const u = plane === 'zy' ? z : x;
    const row = Math.floor(y / courseH);
    const localY = y - row * courseH;
    const offsetU = u + (row & 1) * (blockW >> 1);
    const col = Math.floor(offsetU / blockW);
    const localU = offsetU - col * blockW;
    if (localY === 0 || localU === 0) return joint;
    const h = (((col * 5 + row * 11) % 3) + 3) % 3;
    return h === 0 ? dark : h === 1 ? mid : light;
  };
}

function makeFirebrick(baseHex, sootHex, plane) {
  const a = shadeColorHex(baseHex, 0.86);
  const b = baseHex;
  const c = shadeColorHex(baseHex, 1.12);
  return (x, y, z) => {
    if (y > 134 && (((x + z + y) & 3) === 0)) return sootHex;
    const u = plane === 'zy' ? z : x;
    const course = Math.floor(y / 4);
    const brick = Math.floor((u + (course & 1) * 4) / 8);
    const idx = (((brick * 5 + course * 3) % 3) + 3) % 3;
    return idx === 0 ? a : idx === 1 ? b : c;
  };
}

function makeSlateRoof(baseHex, altHex) {
  const dark = shadeColorHex(baseHex, 0.88);
  const mid = baseHex;
  const light = altHex;
  return (x, y, z) => {
    const row = Math.floor(y / 3);
    const col = Math.floor((x + (row & 1) * 3) / 6);
    const idx = (((col * 3 + row * 5 + (z >> 3)) % 3) + 3) % 3;
    return idx === 0 ? dark : idx === 1 ? mid : light;
  };
}

function makeTimber(baseHex, plane = 'xy') {
  const dark = shadeColorHex(baseHex, 0.88);
  const mid = baseHex;
  const light = shadeColorHex(baseHex, 1.09);
  return (x, y, z) => {
    const k = plane === 'xz' ? (x >> 2) : (plane === 'zy' ? (z >> 2) + (y >> 3) : (x >> 2) + (y >> 3));
    const idx = ((k % 3) + 3) % 3;
    return idx === 0 ? dark : idx === 1 ? mid : light;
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
// Separable Canonical Kinetic Submeshes (Zero `matte_voxel`, Exact Voxel Offsets)
// ============================================================================

function buildGuildSignSubGrid() {
  const sg = new VoxelCraftGrid(11, 12, 3, { voxelSizeMeters: VS });
  // Twin iron suspension chains at top
  sg.box(2, 9, 1, 2, 11, 1, PAL.iron, MAT_IRON);
  sg.box(8, 9, 1, 8, 11, 1, PAL.iron, MAT_IRON);
  sg.set(2, 11, 1, PAL.brassPin, MAT_BRASS);
  sg.set(8, 11, 1, PAL.brassPin, MAT_BRASS);
  // Forged iron frame & hammered copper plaque
  sg.box(0, 0, 1, 10, 8, 1, PAL.iron, MAT_IRON);
  sg.box(1, 1, 0, 9, 7, 2, PAL.bronze, MAT_BRASS);
  // Relief forged anvil emblem on both faces
  sg.box(3, 2, 0, 7, 3, 2, PAL.steel, MAT_METAL);
  sg.box(4, 4, 0, 6, 4, 2, PAL.steel, MAT_METAL);
  sg.box(2, 5, 0, 8, 6, 2, PAL.copperBright, MAT_BRASS);
  return sg;
}

function buildGateLeafSubGrid() {
  const gg = new VoxelCraftGrid(9, 30, 3, { voxelSizeMeters: VS });
  const oak = makeTimber(PAL.oakDark, 'xy');
  gg.box(0, 0, 1, 8, 29, 1, oak, MAT_TIMBER);
  // Heavy iron stiles and horizontal strap hinges
  gg.box(0, 0, 0, 1, 29, 2, PAL.iron, MAT_IRON);
  gg.box(7, 0, 0, 8, 29, 2, PAL.iron, MAT_IRON);
  for (const by of [4, 14, 24]) {
    gg.box(0, by, 0, 8, by + 1, 2, PAL.iron, MAT_IRON);
  }
  gg.box(0, 27, 0, 8, 29, 2, PAL.bronze, MAT_BRASS);
  // Upper forged grille peep opening
  gg.clearBox(3, 18, 0, 5, 22, 2);
  gg.box(4, 18, 1, 4, 22, 1, PAL.iron, MAT_IRON);
  return gg;
}

function buildBellowsLeverSubGrid() {
  const bg = new VoxelCraftGrid(5, 12, 10, { voxelSizeMeters: VS });
  bg.box(1, 1, 0, 3, 3, 9, PAL.oakDark, MAT_TIMBER);
  bg.box(0, 0, 2, 4, 4, 4, PAL.iron, MAT_IRON);
  bg.box(1, 4, 7, 3, 10, 8, PAL.oakFlat, MAT_TIMBER);
  bg.box(0, 9, 7, 4, 11, 9, PAL.brassPin, MAT_BRASS);
  return bg;
}

function attachKineticChild(handle, nodeName, subGrid, voxelOffset, rootOcc, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupiedBounds(subGrid);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
  const dx = (voxelOffset[0] + subOcc.cx - rootOcc.cx) * VS;
  const dy = (voxelOffset[1] + subOcc.minY - rootOcc.minY) * VS;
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
// Architectural Helpers
// ============================================================================

function fillCheckeredFlagstone(g, x0, x1, y, z0, z1, colA, colB, tile = 8) {
  for (let z = z0; z <= z1; z += tile) {
    for (let x = x0; x <= x1; x += tile) {
      const alt = (Math.floor(x / tile) + Math.floor(z / tile)) % 2 === 0;
      g.box(x, y, z, Math.min(x1, x + tile - 1), y, Math.min(z1, z + tile - 1), alt ? colA : colB, MAT_STONE);
    }
  }
}

// Recessed arched mullioned workshop window (`0` occluded glass on front/rear/left/right)
function stampWorkshopWindow(g, face, plane, uCenter, yBase, radius, rawPanes, shutters = true) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = semanticWallFrame(g, face, plane, MAT_ASHLAR);
  const springY = yBase + 13;
  const topY = springY + radius;

  // Projecting stone sill + corbels + jambs + radial archRing
  stamp(uCenter - radius - 4, yBase - 3, -3, uCenter + radius + 4, yBase - 1, 4, PAL.cornice, MAT_ASHLAR);
  for (const s of [-1, 1]) {
    stamp(uCenter + s * (radius + 1), yBase - 6, 1, uCenter + s * (radius + 3), yBase - 4, 3, PAL.quoinDark, MAT_ASHLAR);
    stamp(uCenter + s * (radius + 1), yBase, -2, uCenter + s * (radius + 2), springY, 2, PAL.quoinLight, MAT_ASHLAR);
  }
  archRing(stamp, {
    center: uCenter,
    spring: springY,
    radius,
    thickness: 3,
    depth: 3,
    stone: PAL.quoinLight,
    joint: PAL.graniteShadow,
    key: PAL.cornice,
  });

  // Optional open iron-strapped shutters flanking window bay
  if (shutters) {
    for (const s of [-1, 1]) {
      const su0 = uCenter + s * (radius + 3);
      const su1 = uCenter + s * (radius + 8);
      stamp(Math.min(su0, su1), yBase, 1, Math.max(su0, su1), springY + 1, 2, PAL.shutter, MAT_TIMBER);
      for (const bandY of [yBase + 3, springY - 2]) {
        stamp(Math.min(su0, su1), bandY, 3, Math.max(su0, su1), bandY, 3, PAL.iron, MAT_METAL);
      }
    }
  }

  // Clear deep through-wall opening AFTER outer trim (`plane - sign*7 .. plane + sign*2`)
  for (let du = -radius; du <= radius; du += 1) {
    const archH = Math.floor(Math.sqrt(Math.max(0, radius * radius - du * du)));
    const hi = springY + archH;
    const u = uCenter + du;
    if (side) {
      const xA = Math.min(plane - sign * 7, plane + sign * 2);
      const xB = Math.max(plane - sign * 7, plane + sign * 2);
      g.clearBox(xA, yBase, u, xB, hi, u);
    } else {
      const zA = Math.min(plane - sign * 7, plane + sign * 2);
      const zB = Math.max(plane - sign * 7, plane + sign * 2);
      g.clearBox(u, yBase, zA, u, hi, zB);
    }
  }

  // Exterior wrought-iron mullion grid strictly at d = -1..0 (clear of recessed glass at d = -3.0!)
  stamp(uCenter, yBase, -1, uCenter, topY - 1, 0, PAL.iron, MAT_METAL);
  stamp(uCenter - radius + 1, yBase + 6, -1, uCenter + radius - 1, yBase + 7, 0, PAL.iron, MAT_METAL);
  stamp(uCenter - radius + 1, springY, -1, uCenter + radius - 1, springY, 0, PAL.iron, MAT_METAL);

  // Recessed live glassPane at exact `plane + 0.5 - sign * 3.0` (symmetric across all 4 faces!)
  const wM = r4((radius * 2 - 1) * VS);
  const hM = r4((topY - yBase - 1) * VS);
  const yMid = (yBase + topY) * 0.5;
  const glassPlane = plane + 0.5 - sign * 3.0;
  const rotY = side ? (sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5) : (sign > 0 ? 0 : Math.PI);
  if (side) {
    rawPanes.push({ gx: glassPlane, gy: yMid, gz: uCenter + 0.5, size: [wM, hM], rotY, tint: PAL.windowAmber });
  } else {
    rawPanes.push({ gx: uCenter + 0.5, gy: yMid, gz: glassPlane, size: [wM, hM], rotY, tint: PAL.windowAmber });
  }
}

function stampWallLantern(g, face, plane, u, y) {
  const stamp = semanticWallFrame(g, face, plane, MAT_METAL);
  stamp(u - 1, y + 4, 1, u + 1, y + 6, 6, PAL.iron, MAT_METAL);
  stamp(u, y + 1, 5, u, y + 4, 5, PAL.iron, MAT_METAL);
  stamp(u - 2, y - 5, 4, u + 2, y - 4, 7, PAL.iron, MAT_METAL);
  stamp(u - 2, y + 1, 4, u + 2, y + 2, 7, PAL.iron, MAT_METAL);
  stamp(u - 1, y - 3, 5, u + 1, y, 6, PAL.emberBright, MAT_LAMP);
}

function stampBlastFurnaceAndChimney(g, cx, cz, pal) {
  g.box(cx - 10, 0, cz - 8, cx + 10, GRADE, cz + 14, pal.plinthDarkXY, MAT_STONE);
  g.box(cx - 9, GRADE + 1, cz - 7, cx + 9, FLOOR2_Y - 2, cz + 12, pal.firebrickXY, MAT_TILE);
  for (let y = GRADE + 2; y <= FLOOR2_Y - 4; y += 8) {
    g.box(cx - 10, y, cz - 8, cx - 8, y + 4, cz - 6, PAL.quoinLight, MAT_ASHLAR);
    g.box(cx + 8, y, cz - 8, cx + 10, y + 4, cz - 6, PAL.quoinLight, MAT_ASHLAR);
  }
  g.box(cx - 8, FLOOR2_Y - 1, cz - 6, cx + 8, PLATE + 2, cz + 9, pal.firebrickXY, MAT_TILE);
  g.box(cx - 9, FLOOR2_Y - 1, cz - 7, cx + 9, FLOOR2_Y + 1, cz + 10, PAL.cornice, MAT_ASHLAR);
  g.box(cx - 7, PLATE + 3, cz - 6, cx + 7, CHIMNEY_TOP_Y - 6, cz + 6, pal.firebrickXY, MAT_TILE);
  for (const by of [118, 128, 138]) {
    g.box(cx - 8, by, cz - 7, cx + 8, by + 1, cz + 7, PAL.iron, MAT_METAL);
  }
  g.box(cx - 8, CHIMNEY_TOP_Y - 5, cz - 7, cx + 8, CHIMNEY_TOP_Y - 3, cz + 7, PAL.quoinDark, MAT_ASHLAR);
  g.box(cx - 9, CHIMNEY_TOP_Y - 2, cz - 8, cx + 9, CHIMNEY_TOP_Y, cz + 8, PAL.cornice, MAT_ASHLAR);
  for (const sx of [-8, 6]) {
    for (const sz of [-7, 5]) {
      g.box(cx + sx, CHIMNEY_TOP_Y + 1, cz + sz, cx + sx + 2, CHIMNEY_TOP_Y + 2, cz + sz + 2, PAL.soot, MAT_STONE);
    }
  }

  // Open firebox mouth facing South (+Z) into ground forge hall
  g.clearBox(cx - 5, GRADE + 5, cz + 3, cx + 5, GRADE + 20, cz + 13);
  g.box(cx - 6, GRADE + 1, cz + 8, cx + 6, GRADE + 5, cz + 15, PAL.plinthTrim, MAT_STONE);
  for (let gx = cx - 4; gx <= cx + 4; gx += 2) {
    g.box(gx, GRADE + 6, cz + 11, gx, GRADE + 10, cz + 12, PAL.iron, MAT_METAL);
  }
  g.box(cx - 4, GRADE + 6, cz + 4, cx + 4, GRADE + 7, cz + 10, PAL.coal, MAT_STONE);
  g.box(cx - 3, GRADE + 8, cz + 5, cx + 3, GRADE + 9, cz + 9, PAL.emberDeep, MAT_LAMP);
  g.box(cx - 2, GRADE + 9, cz + 6, cx + 2, GRADE + 10, cz + 8, PAL.emberBright, MAT_LAMP);
  g.box(cx - 7, GRADE + 21, cz + 12, cx + 7, GRADE + 24, cz + 16, PAL.iron, MAT_METAL);
  g.box(cx - 6, GRADE + 25, cz + 12, cx + 6, GRADE + 27, cz + 15, PAL.firebrickDark, MAT_TILE);

  // Articulated leather-and-oak forge bellows beside furnace (`MAT_FABRIC` for leather ribs)
  const bSide = cx < MAIN_CX ? -1 : 1;
  const bx0 = bSide < 0 ? cx - 20 : cx + 10;
  const bx1 = bSide < 0 ? cx - 10 : cx + 20;
  g.box(bx0 + 1, GRADE + 1, cz + 6, bx0 + 2, GRADE + 12, cz + 8, PAL.oakDark, MAT_TIMBER);
  g.box(bx1 - 2, GRADE + 1, cz + 6, bx1 - 1, GRADE + 12, cz + 8, PAL.oakDark, MAT_TIMBER);
  g.box(bx0, GRADE + 11, cz + 5, bx1, GRADE + 12, cz + 14, PAL.oakFlat, MAT_TIMBER);
  g.box(bx0 + 1, GRADE + 13, cz + 6, bx1 - 1, GRADE + 17, cz + 13, PAL.leather, MAT_FABRIC);
  g.box(bx0, GRADE + 18, cz + 5, bx1, GRADE + 19, cz + 14, PAL.oakFlat, MAT_TIMBER);
  const nozzleX0 = bSide < 0 ? cx - 11 : cx + 8;
  const nozzleX1 = bSide < 0 ? cx - 8 : cx + 11;
  g.box(nozzleX0, GRADE + 14, cz + 8, nozzleX1, GRADE + 16, cz + 10, PAL.bronze, MAT_BRASS);

  // TRUE hollow vertical flue shaft from hearth throat (y=16) through crown (y=152)
  g.clearBox(cx - 3, 16, cz - 3, cx + 3, CHIMNEY_TOP_Y + 3, cz + 3);
  g.clearBox(cx - 3, 18, cz + 1, cx + 3, 27, cz + 5);
}

function stampAnvilStation(g, ax, az, floorY) {
  g.box(ax - 4, floorY, az - 4, ax + 4, floorY + 9, az + 4, PAL.oakDark, MAT_TIMBER);
  g.box(ax - 5, floorY + 3, az - 5, ax + 5, floorY + 4, az + 5, PAL.iron, MAT_METAL);
  g.box(ax - 5, floorY + 7, az - 5, ax + 5, floorY + 8, az + 5, PAL.iron, MAT_METAL);
  g.box(ax - 5, floorY + 10, az - 3, ax + 5, floorY + 11, az + 3, PAL.iron, MAT_METAL);
  g.box(ax - 3, floorY + 12, az - 2, ax + 3, floorY + 14, az + 2, PAL.iron, MAT_METAL);
  g.box(ax - 6, floorY + 15, az - 3, ax + 6, floorY + 17, az + 3, PAL.steel, MAT_METAL);
  g.box(ax + 7, floorY + 15, az - 2, ax + 10, floorY + 16, az + 2, PAL.steel, MAT_METAL);
  g.box(ax + 11, floorY + 16, az - 1, ax + 12, floorY + 16, az + 1, PAL.steel, MAT_METAL);
}

function stampForgeBannerBar(g, bs) {
  const { x, rodY, barZ, wallZ, wVox } = bs;
  const half = Math.ceil(wVox * 0.5);
  const collarOffsets = new Set([-0.4, 0, 0.4].map((t) => Math.round(t * wVox)));
  const zMin = Math.min(wallZ, barZ);
  const zMax = Math.max(wallZ, barZ);
  // Brackets strictly at y = rodY..rodY+1 (zero downward overhang into rodY-1)
  g.box(x - half + 1, rodY, zMin, x - half + 1, rodY + 1, zMax, PAL.iron, MAT_IRON);
  g.box(x + half - 1, rodY, zMin, x + half - 1, rodY + 1, zMax, PAL.iron, MAT_IRON);
  // Horizontal iron bar on exposed front plane barZ
  g.box(x - half, rodY, barZ, x + half, rodY + 1, barZ, PAL.iron, MAT_IRON);
  // 1x1x1 contrasting brass pin collars at t = -0.4, 0, +0.4 (`pinGap = 0.00`)
  for (const off of collarOffsets) {
    g.set(x + off, rodY, barZ, PAL.brassPin, MAT_BRASS);
  }
}

// ============================================================================
// Core Sculptor (`_buildRoomKitBase(idArg, ctx)` 2-arg signature -> LOD1 works!)
// ============================================================================

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });

  const pal = {
    plinthDarkXY: makeAshlar(PAL.plinthDark, 'xy', { courseH: 6, blockW: 14 }),
    plinthAltXY: makeAshlar(PAL.plinthAlt, 'xy', { courseH: 6, blockW: 14 }),
    graniteXY: makeAshlar(PAL.graniteWall, 'xy', { courseH: 7, blockW: 16 }),
    graniteZY: makeAshlar(PAL.graniteWall, 'zy', { courseH: 7, blockW: 16 }),
    graniteMidXY: makeAshlar(PAL.graniteMid, 'xy', { courseH: 7, blockW: 16 }),
    graniteMidZY: makeAshlar(PAL.graniteMid, 'zy', { courseH: 7, blockW: 16 }),
    firebrickXY: makeFirebrick(PAL.firebrick, PAL.soot, 'xy'),
    plasterZY: paint('plaster', PAL.plaster),
    oakXY: makeTimber(PAL.oak, 'xy'),
    oakXZ: makeTimber(PAL.oak, 'xz'),
    roofSlate: makeSlateRoof(PAL.roofMain, PAL.roofAlt),
  };

  const rawPanes = [];

  // 1. Solid Grounded Granite Foundation Plinth (`y = 0..GRADE`, `minY = 0`)
  g.box(PLINTH_X0, 0, PLINTH_Z0, PLINTH_X1, 3, PLINTH_Z1, pal.plinthAltXY, MAT_STONE);
  g.box(PLINTH_X0 + 1, 4, PLINTH_Z0 + 1, PLINTH_X1 - 1, GRADE - 1, PLINTH_Z1 - 1, pal.plinthDarkXY, MAT_STONE);
  g.box(PLINTH_X0 + 1, GRADE, PLINTH_Z0 + 1, PLINTH_X1 - 1, GRADE, PLINTH_Z1 - 1, PAL.plinthTrim, MAT_ASHLAR);
  for (const mx of [PLINTH_X0, PLINTH_X1 - 5]) {
    g.box(mx, 0, PLINTH_Z0, mx + 5, 2, PLINTH_Z0 + 8, PAL.mossStone, MAT_STONE);
    g.box(mx, 0, PLINTH_Z1 - 8, mx + 5, 2, PLINTH_Z1, PAL.mossStone, MAT_STONE);
  }
  g.box(60, 0, PLINTH_Z1 - 3, 116, 4, PLINTH_Z1, PAL.plinthTrim, MAT_ASHLAR);
  g.box(62, 5, PLINTH_Z1 - 5, 114, GRADE, PLINTH_Z1 - 2, PAL.threshold, MAT_STONE);
  fillCheckeredFlagstone(g, A + 1, B - 1, GRADE, C + 1, PLINTH_Z1 - 4, PAL.floorA, PAL.floorB, 8);

  // 2. Main Two-Story Masonry Shell (`X = A..B, Z = C..D, Y = GRADE+1..PLATE`)
  const WT = 6;
  g.box(A, GRADE + 1, C, B, FLOOR2_Y - 1, C + WT - 1, pal.graniteXY, MAT_ASHLAR);
  g.box(A, GRADE + 1, D - WT + 1, B, FLOOR2_Y - 1, D, pal.graniteXY, MAT_ASHLAR);
  g.box(A, GRADE + 1, C, A + WT - 1, FLOOR2_Y - 1, D, pal.graniteZY, MAT_ASHLAR);
  g.box(B - WT + 1, GRADE + 1, C, B, FLOOR2_Y - 1, D, pal.graniteZY, MAT_ASHLAR);

  g.box(A, FLOOR2_Y, C, B, PLATE, C + WT - 1, pal.graniteMidXY, MAT_ASHLAR);
  g.box(A, FLOOR2_Y, D - WT + 1, B, PLATE, D, pal.graniteMidXY, MAT_ASHLAR);
  g.box(A, FLOOR2_Y, C, A + WT - 1, PLATE, D, pal.graniteMidZY, MAT_ASHLAR);
  g.box(B - WT + 1, FLOOR2_Y, C, B, PLATE, D, pal.graniteMidZY, MAT_ASHLAR);

  // Stone belt course & heavy corbeled roof-plate cornice
  g.box(A - 2, FLOOR2_Y - 3, C - 2, B + 2, FLOOR2_Y - 1, D + 2, PAL.cornice, MAT_ASHLAR);
  g.clearBox(A + WT, FLOOR2_Y - 3, C + WT, B - WT, FLOOR2_Y - 1, D - WT);
  g.box(A - 2, PLATE - 3, C - 2, B + 2, PLATE, D + 2, PAL.quoinDark, MAT_ASHLAR);
  g.box(A - 3, PLATE - 1, C - 3, B + 3, PLATE, D + 3, PAL.cornice, MAT_ASHLAR);
  g.clearBox(A + WT, PLATE - 3, C + WT, B - WT, PLATE, D - WT);

  // Rusticated corner quoins on all 4 vertical corners
  for (let y = GRADE + 1; y <= PLATE - 4; y += 6) {
    const longX = Math.floor(y / 6) % 2 === 0;
    const dx = longX ? 7 : 4;
    const dz = longX ? 4 : 7;
    const col = longX ? PAL.quoinLight : PAL.quoinDark;
    g.box(A - 2, y, C - 2, A + dx, y + 4, C + dz, col, MAT_ASHLAR);
    g.box(B - dx, y, C - 2, B + 2, y + 4, C + dz, col, MAT_ASHLAR);
    g.box(A - 2, y, D - dz, A + dx, y + 4, D + 2, col, MAT_ASHLAR);
    g.box(B - dx, y, D - dz, B + 2, y + 4, D + 2, col, MAT_ASHLAR);
  }

  // 3. Four-Side 3D Architectural Relief (semanticWallFrame + steppedPier + archRing)
  const frontStamp = semanticWallFrame(g, 'front', D, MAT_ASHLAR);
  const rearStamp = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStamp = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStamp = semanticWallFrame(g, 'right', B, MAT_ASHLAR);

  // Front main arched forge hall portal (`X = 66..110, Y = 9..62`)
  const portalSpring = 40;
  const portalRadius = 22;
  for (let dx = -portalRadius; dx <= portalRadius; dx += 1) {
    const archH = Math.floor(Math.sqrt(Math.max(0, portalRadius * portalRadius - dx * dx)));
    g.clearBox(MAIN_CX + dx, GRADE + 1, D - 7, MAIN_CX + dx, portalSpring + archH, D + 4);
  }
  steppedPier(frontStamp, { center: 62, base: GRADE + 1, spring: portalSpring, half: 3, stone: PAL.quoinLight, trim: PAL.cornice });
  steppedPier(frontStamp, { center: 114, base: GRADE + 1, spring: portalSpring, half: 3, stone: PAL.quoinLight, trim: PAL.cornice });
  archRing(frontStamp, {
    center: MAIN_CX,
    spring: portalSpring,
    radius: portalRadius,
    thickness: 4,
    depth: 4,
    stone: PAL.quoinLight,
    joint: PAL.graniteShadow,
    key: PAL.cornice,
  });
  stampWorkshopWindow(g, 'front', D, 38, 22, 7, rawPanes, true);
  stampWorkshopWindow(g, 'front', D, 138, 22, 7, rawPanes, true);

  // Upper floor front half-timbering, hoist doorway & flanking windows
  for (const px of [24, 58, 74, 102, 118, 152]) {
    frontStamp(px - 2, FLOOR2_Y, 1, px + 2, PLATE - 4, 3, PAL.oakFlat, MAT_TIMBER);
  }
  frontStamp(A + 4, FLOOR2_Y + 14, 1, B - 4, FLOOR2_Y + 16, 2, PAL.oakFlat, MAT_TIMBER);
  frontStamp(A + 4, PLATE - 8, 1, B - 4, PLATE - 6, 3, PAL.oakFlat, MAT_TIMBER);
  for (let i = 0; i < 12; i += 1) {
    frontStamp(26 + i, FLOOR2_Y + 17 + i, 1, 28 + i, FLOOR2_Y + 19 + i, 2, PAL.oakDark, MAT_TIMBER);
    frontStamp(148 - i, FLOOR2_Y + 17 + i, 1, 150 - i, FLOOR2_Y + 19 + i, 2, PAL.oakDark, MAT_TIMBER);
  }
  g.clearBox(78, FLOOR2_Y + 2, D - 7, 98, FLOOR2_Y + 33, D + 3);
  frontStamp(76, FLOOR2_Y + 1, 0, 77, FLOOR2_Y + 34, 3, PAL.oakDark, MAT_TIMBER);
  frontStamp(99, FLOOR2_Y + 1, 0, 100, FLOOR2_Y + 34, 3, PAL.oakDark, MAT_TIMBER);
  frontStamp(75, FLOOR2_Y + 34, 0, 101, FLOOR2_Y + 37, 4, PAL.oakFlat, MAT_TIMBER);
  frontStamp(78, FLOOR2_Y + 12, 0, 98, FLOOR2_Y + 13, 1, PAL.oakFlat, MAT_TIMBER);
  g.box(MAIN_CX - 2, FLOOR2_Y + 36, D - 4, MAIN_CX + 2, FLOOR2_Y + 39, D + 18, PAL.oakDark, MAT_TIMBER);
  g.box(MAIN_CX - 1, FLOOR2_Y + 31, D + 14, MAIN_CX + 1, FLOOR2_Y + 35, D + 16, PAL.iron, MAT_METAL);
  g.box(MAIN_CX, FLOOR2_Y + 32, D + 15, MAIN_CX, FLOOR2_Y + 34, D + 15, PAL.copperBright, MAT_BRASS);

  stampWorkshopWindow(g, 'front', D, 41, FLOOR2_Y + 11, 7, rawPanes, true);
  stampWorkshopWindow(g, 'front', D, 135, FLOOR2_Y + 11, 7, rawPanes, true);

  // Rear facade: coke-yard door, corner piers, windows & lanterns
  for (let dx = -11; dx <= 11; dx += 1) {
    const archH = Math.floor(Math.sqrt(Math.max(0, 121 - dx * dx)));
    g.clearBox(MAIN_CX + dx, GRADE + 1, C - 4, MAIN_CX + dx, 37 + archH, C + 7);
  }
  archRing(rearStamp, {
    center: MAIN_CX,
    spring: 37,
    radius: 11,
    thickness: 3,
    depth: 3,
    stone: PAL.quoinLight,
    joint: PAL.graniteShadow,
    key: PAL.cornice,
  });
  steppedPier(rearStamp, { center: 73, base: GRADE + 1, spring: 37, half: 2, stone: PAL.quoinLight, trim: PAL.cornice });
  steppedPier(rearStamp, { center: 103, base: GRADE + 1, spring: 37, half: 2, stone: PAL.quoinLight, trim: PAL.cornice });
  for (const px of [24, 152]) {
    steppedPier(rearStamp, { center: px, base: GRADE + 1, spring: FLOOR2_Y - 4, half: 3, stone: PAL.quoinDark, trim: PAL.cornice });
    rearStamp(px - 2, FLOOR2_Y, 1, px + 2, PLATE - 4, 3, PAL.oakFlat, MAT_TIMBER);
  }
  stampWorkshopWindow(g, 'rear', C, 35, 22, 6, rawPanes, true);
  stampWorkshopWindow(g, 'rear', C, 141, 22, 6, rawPanes, true);
  stampWorkshopWindow(g, 'rear', C, 35, FLOOR2_Y + 11, 6, rawPanes, true);
  stampWorkshopWindow(g, 'rear', C, 88, FLOOR2_Y + 11, 8, rawPanes, false);
  stampWorkshopWindow(g, 'rear', C, 141, FLOOR2_Y + 11, 6, rawPanes, true);
  rearStamp(A + 4, FLOOR2_Y + 14, 1, B - 4, FLOOR2_Y + 16, 2, PAL.oakFlat, MAT_TIMBER);
  rearStamp(A + 4, PLATE - 8, 1, B - 4, PLATE - 6, 3, PAL.oakFlat, MAT_TIMBER);
  stampWallLantern(g, 'rear', C, 73, 44);
  stampWallLantern(g, 'rear', C, 103, 44);

  // Left & Right facades
  const sidePiers = [28, 52, 78, 102];
  const sideWinU = [40, 65, 90];
  for (const [face, stamp, plane] of [
    ['left', leftStamp, A],
    ['right', rightStamp, B],
  ]) {
    for (const pz of sidePiers) {
      steppedPier(stamp, { center: pz, base: GRADE + 1, spring: FLOOR2_Y - 4, half: 3, stone: PAL.quoinLight, trim: PAL.cornice });
      stamp(pz - 2, FLOOR2_Y, 1, pz + 2, PLATE - 4, 3, PAL.oakFlat, MAT_TIMBER);
    }
    stamp(C + 4, FLOOR2_Y + 12, 1, D - 4, FLOOR2_Y + 14, 2, PAL.oakFlat, MAT_TIMBER);
    stamp(C + 4, PLATE - 8, 1, D - 4, PLATE - 6, 3, PAL.oakFlat, MAT_TIMBER);
    for (const uz of sideWinU) {
      stampWorkshopWindow(g, face, plane, uz, 22, 6, rawPanes, false);
      stampWorkshopWindow(g, face, plane, uz, FLOOR2_Y + 11, 6, rawPanes, false);
      stamp(uz - 6, GRADE + 3, 1, uz + 6, GRADE + 11, 2, PAL.quoinDark, MAT_ASHLAR);
      stamp(uz - 4, GRADE + 5, 2, uz + 4, GRADE + 9, 2, PAL.graniteShadow, MAT_STONE);
    }
    stampWallLantern(g, face, plane, 52, 46);
    stampWallLantern(g, face, plane, 78, 46);
  }
  // West covered coke-and-coal bin
  g.box(5, GRADE + 1, 54, 13, GRADE + 12, 76, PAL.oakDark, MAT_TIMBER);
  g.clearBox(6, GRADE + 3, 56, 12, GRADE + 13, 74);
  g.box(6, GRADE + 2, 56, 12, GRADE + 9, 74, PAL.coal, MAT_STONE);
  for (let i = 0; i <= 7; i += 1) {
    g.box(5 + i, GRADE + 13 + Math.floor(i * 0.6), 53, 6 + i, GRADE + 14 + Math.floor(i * 0.6), 77, PAL.iron, MAT_METAL);
  }
  // East wrought-iron bar-stock rack
  g.box(163, GRADE + 1, 55, 168, GRADE + 16, 57, PAL.oakFlat, MAT_TIMBER);
  g.box(163, GRADE + 1, 73, 168, GRADE + 16, 75, PAL.oakFlat, MAT_TIMBER);
  for (const ry of [GRADE + 5, GRADE + 11]) {
    g.box(165, ry, 56, 167, ry + 1, 74, PAL.steel, MAT_METAL);
  }

  // 4. Heavy Open Timber-Truss Smithing Shed Porch & Open Front Smithing Yard
  g.box(A, GRADE + 1, D + 2, A + 4, GRADE + 14, 143, pal.graniteZY, MAT_ASHLAR);
  g.box(A - 1, GRADE + 15, D + 2, A + 5, GRADE + 16, 144, PAL.cornice, MAT_ASHLAR);
  g.box(B - 4, GRADE + 1, D + 2, B, GRADE + 14, 143, pal.graniteZY, MAT_ASHLAR);
  g.box(B - 5, GRADE + 15, D + 2, B + 1, GRADE + 16, 144, PAL.cornice, MAT_ASHLAR);

  const porchPostX = [18, 58, 118, 158];
  const porchFrontZ = 141;
  for (const px of porchPostX) {
    g.box(px - 4, GRADE + 1, porchFrontZ - 4, px + 4, GRADE + 15, porchFrontZ + 4, PAL.quoinLight, MAT_ASHLAR);
    g.box(px - 5, GRADE + 15, porchFrontZ - 5, px + 5, GRADE + 16, porchFrontZ + 5, PAL.cornice, MAT_ASHLAR);
    g.box(px - 3, GRADE + 17, porchFrontZ - 3, px + 3, 58, porchFrontZ + 3, pal.oakXY, MAT_TIMBER);
    g.box(px - 4, GRADE + 18, porchFrontZ - 4, px + 4, GRADE + 19, porchFrontZ + 4, PAL.iron, MAT_METAL);
    g.box(px - 4, 54, porchFrontZ - 4, px + 4, 55, porchFrontZ + 4, PAL.iron, MAT_METAL);
    g.box(px - 2, 56, D, px + 2, 60, porchFrontZ + 2, PAL.oakFlat, MAT_TIMBER);
    for (let k = 0; k < 10; k += 1) {
      g.box(px - 1, 46 + k, porchFrontZ - 3 - k, px + 1, 48 + k, porchFrontZ - 1 - k, PAL.oakDark, MAT_TIMBER);
    }
  }
  g.box(14, 57, porchFrontZ - 3, 162, 61, porchFrontZ + 3, PAL.oakFlat, MAT_TIMBER);
  for (let k = 0; k < 11; k += 1) {
    g.box(61 + k, 46 + k, porchFrontZ - 2, 63 + k, 48 + k, porchFrontZ + 2, PAL.oakDark, MAT_TIMBER);
    g.box(113 - k, 46 + k, porchFrontZ - 2, 115 - k, 48 + k, porchFrontZ + 2, PAL.oakDark, MAT_TIMBER);
  }
  // Iron mounting bracket on SE porch beam holding separable kinetic `forge_guild_sign`
  g.box(134, 55, porchFrontZ, 141, 57, porchFrontZ + 2, PAL.iron, MAT_IRON);
  // Porch lanterns on outer front posts (`x = 18`, `x = 158`, zero overlap with inner banners!)
  stampWallLantern(g, 'front', porchFrontZ + 3, 18, 42);
  stampWallLantern(g, 'front', porchFrontZ + 3, 158, 42);

  // Sloped dark-slate shed roof over front smithing yard
  for (let dz = 0; dz <= 33; dz += 1) {
    const z = 146 - dz;
    const yRoof = 59 + Math.floor(dz * 0.48);
    g.box(11, yRoof, z, 165, yRoof + 2, z, pal.roofSlate, MAT_TILE);
    if (dz >= 3 && dz <= 31) {
      for (const rx of [18, 38, 58, 78, 98, 118, 138, 158]) {
        g.box(rx - 1, yRoof - 2, z, rx + 1, yRoof - 1, z, PAL.oakDark, MAT_TIMBER);
      }
    }
  }
  g.box(12, 75, D + 1, 164, 77, D + 3, PAL.bronze, MAT_BRASS);

  // DRY CLOSED-SHELL STONE QUENCH TROUGH (`quench_trough_basin`, ZERO static water voxels!)
  g.box(122, GRADE + 1, 119, 150, GRADE + 10, 137, PAL.quoinDark, MAT_ASHLAR);
  g.box(121, GRADE + 9, 118, 151, GRADE + 10, 138, PAL.cornice, MAT_ASHLAR);
  g.box(121, GRADE + 4, 118, 151, GRADE + 5, 138, PAL.iron, MAT_METAL);
  g.clearBox(125, GRADE + 2, 122, 147, GRADE + 14, 134);
  g.box(125, GRADE + 1, 122, 147, GRADE + 1, 134, PAL.wetStone, MAT_STONE);
  g.box(119, GRADE + 1, 126, 123, GRADE + 15, 130, PAL.quoinLight, MAT_ASHLAR);
  g.box(122, GRADE + 12, 127, 127, GRADE + 14, 129, PAL.bronze, MAT_BRASS);

  // West yard outdoor anvil, stacked iron ingots & glowing outdoor coal brazier
  stampAnvilStation(g, 38, 128, GRADE + 1);
  g.box(22, GRADE + 1, 118, 32, GRADE + 4, 126, PAL.oakDark, MAT_TIMBER);
  for (let row = 0; row < 2; row += 1) {
    for (let ix = 23; ix <= 30; ix += 3) {
      g.box(ix, GRADE + 5 + row * 2, 119, ix + 1, GRADE + 6 + row * 2, 125, PAL.steel, MAT_METAL);
    }
  }
  g.box(46, GRADE + 1, 116, 52, GRADE + 7, 122, PAL.quoinDark, MAT_STONE);
  g.box(45, GRADE + 7, 115, 53, GRADE + 9, 123, PAL.bronze, MAT_BRASS);
  g.clearBox(47, GRADE + 8, 117, 51, GRADE + 9, 121);
  g.box(47, GRADE + 8, 117, 51, GRADE + 10, 121, PAL.emberBright, MAT_LAMP);

  // 5. Ground Forge Hall Interior & Continuous Staircase to 2F Armory Loft
  for (let jz = 30; jz <= 102; jz += 12) {
    g.box(20, FLOOR2_Y - 6, jz - 1, 156, FLOOR2_Y - 5, jz + 1, PAL.oakDark, MAT_TIMBER);
  }
  g.box(20, FLOOR2_Y - 4, 24, 156, FLOOR2_Y - 1, 106, pal.oakXZ, MAT_TIMBER);
  g.clearBox(135, FLOOR2_Y - 6, 42, 156, FLOOR2_Y + 4, 96);
  for (let s = 0; s < 19; s += 1) {
    const sy = GRADE + 1 + s * 3;
    const sz1 = 98 - s * 3;
    const sz0 = Math.max(44, sz1 - 2);
    if (s < 5) {
      g.box(137, GRADE + 1, sz0, 155, sy + 2, sz1, pal.graniteMidZY, MAT_STONE);
    } else {
      g.box(137, sy, sz0, 155, sy + 2, sz1, PAL.oakFlat, MAT_TIMBER);
    }
    g.box(136, sy, sz0, 137, sy + 12, sz1, PAL.oakDark, MAT_TIMBER);
  }
  g.box(134, FLOOR2_Y, 42, 135, FLOOR2_Y + 14, 97, PAL.oakDark, MAT_TIMBER);
  g.box(134, FLOOR2_Y + 13, 42, 156, FLOOR2_Y + 15, 98, PAL.oakFlat, MAT_TIMBER);
  g.clearBox(136, FLOOR2_Y, 44, 155, FLOOR2_Y + 16, 95);

  stampAnvilStation(g, MAIN_CX, 66, GRADE + 1);
  g.box(22, GRADE + 1, 54, 34, GRADE + 12, 88, PAL.oakDark, MAT_TIMBER);
  g.box(21, GRADE + 13, 53, 35, GRADE + 14, 89, PAL.oakFlat, MAT_TIMBER);
  g.clearBox(24, GRADE + 1, 58, 33, GRADE + 11, 84);
  g.box(32, GRADE + 15, 62, 35, GRADE + 18, 66, PAL.iron, MAT_METAL);
  g.box(25, GRADE + 15, 70, 29, GRADE + 15, 84, PAL.steel, MAT_METAL);

  // 6. Second Floor Upper Armory Finishing Loft
  g.box(21, FLOOR2_Y, 34, 24, FLOOR2_Y + 26, 96, PAL.oakDark, MAT_TIMBER);
  g.box(22, FLOOR2_Y + 8, 36, 26, FLOOR2_Y + 10, 94, PAL.oakFlat, MAT_TIMBER);
  g.box(22, FLOOR2_Y + 20, 36, 26, FLOOR2_Y + 22, 94, PAL.oakFlat, MAT_TIMBER);
  for (let wz = 40; wz <= 90; wz += 8) {
    g.box(25, FLOOR2_Y + 6, wz, 26, FLOOR2_Y + 28, wz + 1, PAL.steel, MAT_METAL);
    g.box(25, FLOOR2_Y + 10, wz - 1, 26, FLOOR2_Y + 11, wz + 2, PAL.bronze, MAT_BRASS);
  }
  g.box(64, FLOOR2_Y, 58, 108, FLOOR2_Y + 12, 74, PAL.oakDark, MAT_TIMBER);
  g.box(63, FLOOR2_Y + 13, 57, 109, FLOOR2_Y + 14, 75, PAL.oakFlat, MAT_TIMBER);
  g.clearBox(68, FLOOR2_Y, 61, 104, FLOOR2_Y + 11, 71);
  g.box(50, FLOOR2_Y, 82, 58, FLOOR2_Y + 12, 90, PAL.oakDark, MAT_TIMBER);
  g.box(52, FLOOR2_Y + 8, 84, 56, FLOOR2_Y + 18, 88, PAL.quoinLight, MAT_STONE);
  for (const ax of [78, 98]) {
    g.box(ax - 3, FLOOR2_Y, 30, ax + 3, FLOOR2_Y + 2, 36, PAL.oakDark, MAT_TIMBER);
    g.box(ax - 1, FLOOR2_Y + 3, 32, ax + 1, FLOOR2_Y + 22, 34, PAL.oakFlat, MAT_TIMBER);
    g.box(ax - 4, FLOOR2_Y + 12, 31, ax + 4, FLOOR2_Y + 21, 35, PAL.steel, MAT_METAL);
    g.box(ax - 2, FLOOR2_Y + 22, 31, ax + 2, FLOOR2_Y + 26, 35, PAL.bronze, MAT_BRASS);
  }

  // 7. Heavy Pitched Dark-Slate Roof + Vented Ridge Smoke Monitor Cupola
  const rx0 = A - 6;
  const rx1 = B + 6;
  const rz0 = C - 6;
  const rz1 = D + 6;
  const roofRise = 26;
  for (let dy = 0; dy <= roofRise; dy += 1) {
    const y = PLATE + dy;
    const insetZ = Math.round(dy * 1.9);
    const z0 = rz0 + insetZ;
    const z1 = rz1 - insetZ;
    if (z0 > z1) break;
    g.box(rx0, y, z0, rx1, y + 1, z1, pal.roofSlate, MAT_TILE);
    if (z0 + 5 < z1 - 5) {
      g.clearBox(A + 4, y, z0 + 5, B - 4, y + 1, z1 - 5);
    }
    const gz0 = Math.max(C, z0 + 2);
    const gz1 = Math.min(D, z1 - 2);
    if (gz0 <= gz1) {
      g.box(A, y, gz0, A + 5, y, gz1, pal.plasterZY, MAT_PLASTER);
      g.box(B - 5, y, gz0, B, y, gz1, pal.plasterZY, MAT_PLASTER);
      g.box(rx0, y, z0, rx0 + 2, y + 1, z0 + 4, PAL.oakFlat, MAT_TIMBER);
      g.box(rx0, y, z1 - 4, rx0 + 2, y + 1, z1, PAL.oakFlat, MAT_TIMBER);
      g.box(rx1 - 2, y, z0, rx1, y + 1, z0 + 4, PAL.oakFlat, MAT_TIMBER);
      g.box(rx1 - 2, y, z1 - 4, rx1, y + 1, z1, PAL.oakFlat, MAT_TIMBER);
    }
  }
  for (const gx of [A - 1, B + 1]) {
    g.box(gx, PLATE + 1, MAIN_CZ - 2, gx, PLATE + roofRise - 3, MAIN_CZ + 2, PAL.oakFlat, MAT_TIMBER);
    g.box(gx, PLATE + 8, MAIN_CZ - 16, gx, PLATE + 10, MAIN_CZ + 16, PAL.oakFlat, MAT_TIMBER);
    g.box(gx, PLATE + 12, MAIN_CZ - 5, gx, PLATE + 18, MAIN_CZ + 5, PAL.iron, MAT_METAL);
  }

  // Vented Smoke-Monitor Cupola (cleanly cleared interior + inset end clerestory glassPanes!)
  const mx0 = 48;
  const mx1 = 128;
  const mz0 = 54;
  const mz1 = 76;
  g.box(mx0, 132, mz0, mx1, 134, mz1, PAL.oakFlat, MAT_TIMBER);
  g.clearBox(mx0 + 1, 131, mz0 + 3, mx1 - 1, 141, mz1 - 3);
  for (let x = mx0; x <= mx1; x += 10) {
    g.box(x, 135, mz0, x + 2, 140, mz0 + 2, PAL.oakFlat, MAT_TIMBER);
    g.box(x, 135, mz1 - 2, x + 2, 140, mz1, PAL.oakFlat, MAT_TIMBER);
  }
  for (const ly of [136, 138, 140]) {
    g.box(mx0 + 2, ly, mz0 + 1, mx1 - 2, ly, mz0 + 1, PAL.iron, MAT_METAL);
    g.box(mx0 + 2, ly, mz1 - 1, mx1 - 2, ly, mz1 - 1, PAL.iron, MAT_METAL);
  }
  // End clerestory openings: frame outside, clear deep cavity, glazing inset cleanly inside (`0` occluded)
  for (const [mx, sign] of [[mx0, -1], [mx1, 1]]) {
    g.box(mx, 135, mz0, mx, 140, mz1, PAL.oakFlat, MAT_TIMBER);
    g.clearBox(mx - 3, 136, mz0 + 4, mx + 3, 139, mz1 - 4);
    g.box(mx, 136, MAIN_CZ, mx, 139, MAIN_CZ, PAL.iron, MAT_METAL);
    rawPanes.push({
      gx: mx + 0.5 - sign * 2.0,
      gy: 138.0,
      gz: MAIN_CZ + 0.5,
      size: [r4(12 * VS), r4(3 * VS)],
      rotY: sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
      tint: PAL.windowAmber,
    });
  }
  for (let dy = 0; dy <= 5; dy += 1) {
    const iz = dy * 2;
    g.box(mx0 - 3, 140 + dy, mz0 - 2 + iz, mx1 + 3, 141 + dy, mz1 + 2 - iz, pal.roofSlate, MAT_TILE);
  }
  g.box(mx0 - 2, 146, MAIN_CZ - 1, mx1 + 2, 147, MAIN_CZ + 1, PAL.roofRidge, MAT_BRASS);
  for (const fx of [mx0 + 2, mx1 - 2]) {
    g.box(fx - 1, 148, MAIN_CZ - 1, fx + 1, 149, MAIN_CZ + 1, PAL.bronze, MAT_BRASS);
    g.box(fx, 150, MAIN_CZ, fx, 151, MAIN_CZ, PAL.copperBright, MAT_BRASS);
  }

  // 8. Copperanvil Guild Pennant Banners (`kind: 'bunting'`, `pinGap = 0.00`, `0/0/0` sanitizer)
  // Mounted on porch inner posts (`x = 58, 118`, clear of outer-post lanterns) & solid 2F corner pilasters (`x = 24, 152`)
  const bannerSpecs = [
    { kind: 'bunting', x: 58, rodY: 56, barZ: porchFrontZ + 5, wallZ: porchFrontZ + 2, wVox: 8, hVox: 20, tint: PAL.bannerRust, phase: 0.2 },
    { kind: 'bunting', x: 118, rodY: 56, barZ: porchFrontZ + 5, wallZ: porchFrontZ + 2, wVox: 8, hVox: 20, tint: PAL.bannerSand, phase: 1.3 },
    { kind: 'bunting', x: 24, rodY: 103, barZ: D + 5, wallZ: D, wVox: 8, hVox: 18, tint: PAL.bannerRust, phase: 2.4 },
    { kind: 'bunting', x: 152, rodY: 103, barZ: D + 5, wallZ: D, wVox: 8, hVox: 18, tint: PAL.bannerSand, phase: 3.5 },
  ];
  for (const bs of bannerSpecs) {
    stampForgeBannerBar(g, bs);
  }

  // 9. Twin Bellows Blast Furnaces & Continuous Hollow Vertical Chimney Flues (stamped after roof!)
  stampBlastFurnaceAndChimney(g, CHIMNEY_W_X, CHIMNEY_Z, pal);
  stampBlastFurnaceAndChimney(g, CHIMNEY_E_X, CHIMNEY_Z, pal);

  // Measure exact post-sculpt occupied bounds for 0.0000m glass, cloth & kinetic parity
  const occ = measureOccupiedBounds(g);
  const toLocal = (gx, gy, gz) => Object.freeze([
    r4((gx - occ.cx) * VS),
    r4((gy - occ.minY) * VS),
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
    bannerSpecs.map((bs) =>
      Object.freeze({
        kind: bs.kind,
        position: toLocal(bs.x + 0.5, bs.rodY - bs.hVox * 0.5, bs.barZ + 0.5),
        size: Object.freeze([r4(bs.wVox * VS), r4(bs.hVox * VS)]),
        rotation: Object.freeze([0, 0, 0]),
        tint: bs.tint,
        pin: 'top',
        amplitude: 0.065,
        phase: bs.phase,
      }),
    ),
  );

  // Single root inspectGrid capture (v2.9)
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
    kineticParts,
    fluidContainers,
    groundOffsetY: 0,
  });

  // Attach all 3 separable canonical-material kinetic child submeshes
  attachKineticChild(handle, SIGN_NODE, buildGuildSignSubGrid(), SIGN_VOX_OFFSET, occ, effectiveCtx);
  attachKineticChild(handle, GATE_NODE, buildGateLeafSubGrid(), GATE_VOX_OFFSET, occ, effectiveCtx);
  attachKineticChild(handle, BELLOWS_NODE, buildBellowsLeverSubGrid(), BELLOWS_VOX_OFFSET, occ, effectiveCtx);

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
    handle.kineticParts = kineticParts;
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
