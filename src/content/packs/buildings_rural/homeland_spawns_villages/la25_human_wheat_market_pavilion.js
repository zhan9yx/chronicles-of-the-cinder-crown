/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/la25_human_wheat_market_pavilion.js
 * Unified Single Gold Version (Batch L2-Arch #46) — Morningstar Plains Wheat Market Pavilion:
 * `c6_homeland_human_wheat_market_pavilion` (麦穗集摊 / Golden-Wheat Village Market Pavilion).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `thatch`, `fabric`, `foliage`, `glaze`,
 *   `forged_metal`, `iron`, `brass`, `emissive_lamp`).
 * - Preserves slope-ready `GRADE = 14` (`ORIGIN_Y = -0.875m`) grounded ashlar market plinth,
 *   wide front entry steps, front-right heavy stone grain-weighing pedestal with brass balance
 *   scale, and front-left DRY CLOSED-SHELL fieldstone grain-rinse & horse-watering trough with
 *   timber rainwater spout (`fluidContainers` + `fluidSources`, ZERO static water voxels).
 * - Open birch & oak village market colonnade with `archRing` carved arches, produce display
 *   counters stocked with wicker flour/apple/wheat baskets & burlap sacks, walkable rear
 *   moisture-proof granary & ledger room with open doorway (`>= 2.25m`), wheat-thatch & wood-
 *   shingle pitched roof, and tall ventilated ridge cupola monitor (interior cleared strictly
 *   after posts & roof slopes).
 * - 18 recessed pass-through timber mullioned glazed windows (`0` occluded glass panes), 12 gold
 *   & cream striped awning valances and harvest pennants (`0.00` pin gap, `0/0/0` sanitizer, RGB
 *   `<= 0xf0`), and 3 separable canonical-material kinetic submeshes
 *   (`wheat_pavilion_granary_door`, `wheat_pavilion_market_sign`, `wheat_pavilion_rooster_vane`).
 * - Reconciled 10-socket union (`la25` + `p4s2`), `storageProfile.slots === 12`, strict
 *   `AtomicSpec` socket-to-port `part` symmetry, `roomKit`, and frozen 10-field `frontageSpec`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { MASTER, finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c6_homeland_human_wheat_market_pavilion';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const W = 228;
const H = 176;
const D = 176;

const GRADE = 14; // -0.875m slope-ready foundation depth
const ORIGIN_Y = -(GRADE * VS); // -0.875m
const FLOOR_1 = GRADE; // 14 -> 0.0m walkable floor
const PLATE = 80; // +4.125m airy market eaves

const PLAN_A = 36;
const PLAN_B = 188;
const PLAN_C = 40;
const PLAN_D = 128;
const PLAN_MID = 112;
const PARTITION_Z = 76; // Separates rear grain ledger room from front open market arcade

// Cupola ridge coordinates
const CUP_X0 = PLAN_MID - 30; // 82
const CUP_X1 = PLAN_MID + 30; // 142
const CUP_Z0 = 74;
const CUP_Z1 = 94;
const CUP_BASE = PLATE + 24; // 104
const CUP_PLATE = PLATE + 46; // 126
const CUP_RIDGE = CUP_PLATE + 12; // 138

// Dry closed-shell fieldstone grain-rinse & horse-watering trough (Front-Left forecourt, ZERO water!)
const TROUGH_X0 = PLAN_A + 14; // 50
const TROUGH_X1 = PLAN_A + 28; // 64
const TROUGH_Y0 = GRADE + 3; // 17
const TROUGH_Y1 = GRADE + 10; // 24
const TROUGH_Z0 = PLAN_D + 7; // 135
const TROUGH_Z1 = PLAN_D + 13; // 141

// Canonical semantic material keys
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_THATCH = 'thatch';
const MAT_FABRIC = 'fabric';
const MAT_FOLIAGE = 'foliage';
const MAT_GLAZE = 'glaze';
const MAT_METAL = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

// Separable kinetic node names (matching p4s2 contract)
const DOOR_NODE = 'wheat_pavilion_granary_door';
const SIGN_NODE = 'wheat_pavilion_market_sign';
const VANE_NODE = 'wheat_pavilion_rooster_vane';

// Nominal occupied center: X = 29..195 (cx = 112.5), Z = 33..144 (cz = 89.0), Y = 0..148
const NOMINAL_CX = 112.5;
const NOMINAL_CZ = 89.0;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const toWorldX = (vx, cx = NOMINAL_CX) => r4((vx - cx) * VS);
const toWorldY = (vy) => r4(vy * VS + ORIGIN_Y);
const toWorldZ = (vz, cz = NOMINAL_CZ) => r4((vz - cz) * VS);

const STORY1_M = r4((PLATE - FLOOR_1) * VS); // 4.125m

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE,
  voxelSizeMeters: VS,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'wheat_village_rinse_trough',
    kind: 'grain_rinse_trough',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 480,
    spillRimY: toWorldY(TROUGH_Y1),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'wheat_village_rinse_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: toWorldX((TROUGH_X0 + TROUGH_X1 + 1) * 0.5),
          y: toWorldY(TROUGH_Y1),
          z: toWorldZ((TROUGH_Z0 + TROUGH_Z1 + 1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.26,
      }),
      Object.freeze({
        id: 'wheat_village_rinse_trough_inlet',
        kind: 'inlet',
        localPos: Object.freeze({
          x: toWorldX((TROUGH_X0 + TROUGH_X1 + 1) * 0.5),
          y: toWorldY(TROUGH_Y1 + 3),
          z: toWorldZ(TROUGH_Z0 + 0.5),
        }),
        normal: Object.freeze({ x: 0, y: -0.7, z: 0.7 }),
        radiusM: 0.14,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'wheat_village_rinse_trough_source',
    kind: 'spout_inlet',
    containerId: 'wheat_village_rinse_trough',
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: toWorldX((TROUGH_X0 + TROUGH_X1 + 1) * 0.5),
      y: toWorldY(TROUGH_Y1 + 3),
      z: toWorldZ(TROUGH_Z0 + 0.5),
    }),
    normal: Object.freeze({ x: 0, y: -0.7, z: 0.7 }),
    radiusM: 0.14,
  }),
]);

// Kinetic anchor coordinates
const DOOR_GX = PLAN_MID - 11; // 101
const DOOR_GY = FLOOR_1 + 1; // 15
const DOOR_GZ = PARTITION_Z; // 76

const SIGN_GX = PLAN_MID; // 112
const SIGN_GY = PLATE - 5; // 75
const SIGN_GZ = PLAN_D + 9; // 137

const VANE_GX = PLAN_MID; // 112
const VANE_GY = CUP_RIDGE + 1; // 139
const VANE_GZ = 84;

export const kineticParts = Object.freeze([
  Object.freeze({
    id: DOOR_NODE,
    node: DOOR_NODE,
    label: '防潮储粮间橡木门扉',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toWorldX(DOOR_GX), toWorldY(DOOR_GY), toWorldZ(DOOR_GZ)]),
    amplitude: 1.48,
    speed: 1.8,
  }),
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    label: '麦穗集摊悬吊麦束招牌',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toWorldX(SIGN_GX), toWorldY(SIGN_GY), toWorldZ(SIGN_GZ)]),
    amplitude: 0.14,
    speed: 1.4,
    phase: 0.35,
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    label: '屋脊铜制金鸡风向标',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toWorldX(VANE_GX), toWorldY(VANE_GY), toWorldZ(VANE_GZ)]),
    speed: 0.55,
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.4375,
  depthM: 7.0,
  storeyHeightsM: Object.freeze([STORY1_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'open_birch_oak_wheat_market_arcade_facade',
      planeCoordM: 3.5,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.4375,
      flushFace: false,
      cornerType: 'octagonal_stone_plinth_post',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'half_timber_granary_ledger_rear_facade',
      planeCoordM: -3.5,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.4375,
      flushFace: false,
      cornerType: 'stepped_fieldstone_pier',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_produce_counter_and_gable_facade',
      planeCoordM: -5.2188,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 7.0,
      flushFace: false,
      cornerType: 'stepped_fieldstone_pier',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_produce_counter_and_weighing_scale_facade',
      planeCoordM: 5.2188,
      normal: Object.freeze([1, 0, 0]),
      spanM: 7.0,
      flushFace: false,
      cornerType: 'stepped_fieldstone_pier',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      kind: 'main_door',
      side: 'front',
      clearWidthM: r4(36 * VS),
      clearHeightM: r4(46 * VS),
      localPos: Object.freeze([toWorldX(PLAN_MID), 0, toWorldZ(PLAN_D)]),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-5.2188, -3.5]),
    Object.freeze([5.2188, -3.5]),
    Object.freeze([5.2188, 3.5]),
    Object.freeze([-5.2188, 3.5]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'plinth', materialKey: MAT_STONE, surfaceKit: 'morningstar_ashlar_market_plinth' }),
    Object.freeze({ zone: 'wall', materialKey: MAT_PLASTER, surfaceKit: 'warm_granary_lime_plaster' }),
    Object.freeze({ zone: 'frame', materialKey: MAT_TIMBER, surfaceKit: 'birch_and_oak_pavilion_posts' }),
    Object.freeze({ zone: 'roof', materialKey: MAT_THATCH, surfaceKit: 'golden_wheat_thatch_roof' }),
    Object.freeze({ zone: 'cupola', materialKey: MAT_TILE, surfaceKit: 'cedar_shingle_cupola_roof' }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_rinse_trough', kind: 'fluid_container', side: 'front', localPos: Object.freeze([toWorldX(57.5), toWorldY(TROUGH_Y1), toWorldZ(138.5)]) }),
    Object.freeze({ id: 'fix_weighing_scale', kind: 'market_scale', side: 'front', localPos: Object.freeze([toWorldX(PLAN_MID + 32), toWorldY(GRADE + 22), toWorldZ(PLAN_D + 10)]) }),
    Object.freeze({ id: 'fix_market_sign', kind: 'hanging_sign', side: 'front', localPos: Object.freeze([toWorldX(SIGN_GX), toWorldY(SIGN_GY), toWorldZ(SIGN_GZ)]) }),
    Object.freeze({ id: 'fix_rooster_vane', kind: 'weathervane', side: 'roof', localPos: Object.freeze([toWorldX(VANE_GX), toWorldY(VANE_GY), toWorldZ(VANE_GZ)]) }),
  ]),
});

// Reconciled 10-socket union (`la25` 5 + `p4s2` 5) with strict AtomicSpec `part` symmetry
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    label: '麦穗集摊中央拱门通道',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_MID), y: 0, z: toWorldZ(PLAN_D + 16) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_MID), y: 0, z: toWorldZ(PLAN_D) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_MID), y: 0, z: toWorldZ(PLAN_D - 12) }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    label: '后侧收粮记账书案',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_A + 24), y: 0, z: toWorldZ(PLAN_C + 26) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_A + 24), y: 0.75, z: toWorldZ(PLAN_C + 18) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_A + 24), y: 0, z: toWorldZ(PLAN_C + 28) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_service_counter',
    kind: 'counter',
    label: '西侧鲜果谷物货摊',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_A + 28), y: 0, z: toWorldZ(PLAN_D + 12) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_A + 28), y: 0.85, z: toWorldZ(PLAN_D + 2) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_A + 28), y: 0, z: toWorldZ(PLAN_D + 14) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_ledger_lectern_text',
    kind: 'text',
    label: '粮仓收支账簿台',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_A + 34), y: 0, z: toWorldZ(PLAN_C + 24) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_A + 34), y: 0.85, z: toWorldZ(PLAN_C + 16) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_A + 34), y: 0, z: toWorldZ(PLAN_C + 26) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    label: '市集檐下铁艺暖灯',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_MID - 20), y: 0, z: toWorldZ(PLAN_D + 10) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_MID - 20), y: toWorldY(PLATE - 15), z: toWorldZ(PLAN_D + 4) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_MID - 20), y: 0, z: toWorldZ(PLAN_D + 12) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'granary_door_socket',
    kind: 'control',
    label: '推开防潮储粮小披屋木门',
    part: DOOR_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_MID), y: 0, z: toWorldZ(PARTITION_Z + 14) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_MID), y: 1.0, z: toWorldZ(PARTITION_Z) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_MID), y: 0, z: toWorldZ(PARTITION_Z - 12) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'wheat_counter_socket',
    kind: 'counter',
    label: '麦穗摊台选购新磨面粉与甜麦酒',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_B - 28), y: 0, z: toWorldZ(PLAN_D + 12) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_B - 28), y: 0.85, z: toWorldZ(PLAN_D + 2) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_B - 28), y: 0, z: toWorldZ(PLAN_D + 14) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'granary_chest_socket',
    kind: 'storage',
    label: '开启储粮间橡木谷物货箱',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_B - 24), y: 0, z: toWorldZ(PLAN_C + 26) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_B - 24), y: 0.75, z: toWorldZ(PLAN_C + 16) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_B - 24), y: 0, z: toWorldZ(PLAN_C + 28) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'market_board_socket',
    kind: 'text',
    label: '查阅村集粮价与鲜果牌价',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_MID + 32), y: 0, z: toWorldZ(PLAN_D + 16) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_MID + 32), y: 1.2, z: toWorldZ(PLAN_D + 10) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_MID + 32), y: 0, z: toWorldZ(PLAN_D + 18) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'rinse_trough_socket',
    kind: 'water',
    label: '石槽清水洗果或饮马解渴',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(57), y: 0, z: toWorldZ(PLAN_D + 18) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(57), y: toWorldY(TROUGH_Y1), z: toWorldZ(TROUGH_Z1) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(57), y: 0, z: toWorldZ(PLAN_D + 20) }), yaw: 0 }),
  }),
]);

// storageProfile.slots === 12 === sum(atomicSpec.ports where kind === 'storage')
export const furnishingMeta = Object.freeze({
  category: 'homeland_human_wheat_market_pavilion',
  storageProfile: Object.freeze({
    kind: 'village_granary_chest',
    slots: 12,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'main_threshold_door',
      kind: 'door',
      socket: 'sock_main_threshold_door',
      at: Object.freeze([toWorldX(PLAN_MID), 0, toWorldZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'primary_work_station',
      kind: 'station',
      domain: 'scribing',
      socket: 'sock_primary_work_station',
      at: Object.freeze([toWorldX(PLAN_A + 24), 0.75, toWorldZ(PLAN_C + 18)]),
    }),
    Object.freeze({
      id: 'service_counter',
      kind: 'counter',
      socket: 'sock_service_counter',
      at: Object.freeze([toWorldX(PLAN_A + 28), 0.85, toWorldZ(PLAN_D + 2)]),
    }),
    Object.freeze({
      id: 'ledger_lectern_text',
      kind: 'text',
      socket: 'sock_ledger_lectern_text',
      at: Object.freeze([toWorldX(PLAN_A + 34), 0.85, toWorldZ(PLAN_C + 16)]),
    }),
    Object.freeze({
      id: 'hearth_lantern_light',
      kind: 'light',
      socket: 'sock_hearth_lantern_light',
      at: Object.freeze([toWorldX(PLAN_MID - 20), toWorldY(PLATE - 15), toWorldZ(PLAN_D + 4)]),
    }),
    Object.freeze({
      id: 'granary_door',
      kind: 'control',
      node: DOOR_NODE,
      socket: 'granary_door_socket',
      at: Object.freeze([toWorldX(PLAN_MID), 1.0, toWorldZ(PARTITION_Z)]),
    }),
    Object.freeze({
      id: 'wheat_market_counter',
      kind: 'counter',
      socket: 'wheat_counter_socket',
      at: Object.freeze([toWorldX(PLAN_B - 28), 0.85, toWorldZ(PLAN_D + 2)]),
    }),
    Object.freeze({
      id: 'granary_flour_chest',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['wheat_flour', 'orchard_apple', 'sweet_wheat_ale']),
      socket: 'granary_chest_socket',
      at: Object.freeze([toWorldX(PLAN_B - 24), 0.75, toWorldZ(PLAN_C + 16)]),
    }),
    Object.freeze({
      id: 'market_price_board',
      kind: 'text',
      socket: 'market_board_socket',
      at: Object.freeze([toWorldX(PLAN_MID + 32), 1.2, toWorldZ(PLAN_D + 10)]),
    }),
    Object.freeze({
      id: 'grain_rinse_trough',
      kind: 'water',
      socket: 'rinse_trough_socket',
      at: Object.freeze([toWorldX(57.5), toWorldY(TROUGH_Y1), toWorldZ(138.5)]),
    }),
  ]),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  culture: 'human_village',
  voxelSizeMeters: VS,
  frontageSpec,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'human_wheat_market_pavilion',
  name: '麦穗集摊',
  nameEn: 'Golden-Wheat Village Market Pavilion',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'kingdom_morningstar',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  minY: r4(ORIGIN_Y),
  frontageSpec,
});

function buildInteriorMeta(mapper) {
  return Object.freeze({
    plan: facadePlan,
    storyHeightsMeters: Object.freeze([STORY1_M]),
    door: Object.freeze({
      face: 'front',
      x: PLAN_MID,
      y: GRADE,
      z: PLAN_D,
      widthMeters: r4(36 * VS),
      heightMeters: r4(46 * VS),
    }),
    rooms: Object.freeze([
      Object.freeze({
        id: 'wheat_market_arcade_aisle',
        name: '麦穗集摊挑檐货摊通道',
        story: 1,
        floorY: 0,
        ceilingY: r4((PLATE - FLOOR_1 - 3) * VS),
        boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PARTITION_Z + 2, z1: PLAN_D - 4 }),
      }),
      Object.freeze({
        id: 'grain_ledger_storage_office',
        name: '后侧收粮记账储粮间',
        story: 1,
        floorY: 0,
        ceilingY: r4((PLATE - FLOOR_1 - 3) * VS),
        boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PARTITION_Z - 2 }),
      }),
    ]),
    waterCavities: Object.freeze([
      Object.freeze({
        id: 'wheat_village_rinse_trough',
        kind: 'grain_rinse_trough',
        bedYMeters: mapper.toY(TROUGH_Y0),
        rimYMeters: mapper.toY(TROUGH_Y1),
        surfaceYMeters: mapper.toY(TROUGH_Y1 - 1),
        boundsVoxels: Object.freeze({ x0: TROUGH_X0, y0: TROUGH_Y0, z0: TROUGH_Z0, x1: TROUGH_X1, y1: TROUGH_Y1, z1: TROUGH_Z1 }),
      }),
    ]),
  });
}

export const interiorMeta = buildInteriorMeta({
  toX: (x) => toWorldX(x),
  toY: (y) => toWorldY(y),
  toZ: (z) => toWorldZ(z),
});

// =============================================================================
// ORTHOGONAL PAINTERS & HELPERS
// =============================================================================

function orthoPaint(kind, hex, plane, opts = {}) {
  const fn = paint(kind, hex, { plane, ...opts });
  const qAxis = opts.quantizeNormal ?? 2;
  return (x, y, z) => {
    if (plane === 'xy') return fn(x, y, Math.floor(z / qAxis) * qAxis);
    if (plane === 'zy') return fn(Math.floor(x / qAxis) * qAxis, y, z);
    return fn(x, Math.floor(y / qAxis) * qAxis, z);
  };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = MAT_TIMBER) {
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

function measureOccupied(g) {
  const { cells, dimX, dimY, dimZ } = g;
  const strideY = dimX * dimZ;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x] !== 0) {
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

function createGridMapper(occ) {
  return {
    toX: (x) => r4((x - occ.cx) * VS),
    toY: (y) => r4((y - occ.minY) * VS + ORIGIN_Y),
    toZ: (z) => r4((z - occ.cz) * VS),
    sizeW: r4((occ.maxX - occ.minX + 1) * VS),
    sizeH: r4((occ.maxY - occ.minY + 1) * VS),
    sizeD: r4((occ.maxZ - occ.minZ + 1) * VS),
    minYM: r4(ORIGIN_Y),
  };
}

function makePalette() {
  return {
    stoneBaseXY: orthoPaint('ashlar', 0x6b6964, 'xy', { courseH: 6, blockW: 14 }),
    stoneBaseZY: orthoPaint('ashlar', 0x6b6964, 'zy', { courseH: 6, blockW: 14 }),
    stoneBaseXZ: orthoPaint('ashlar', 0x6e6c67, 'xz', { blockW: 10, blockD: 10 }),
    stoneBaseFlat: 0x6b6964,
    stoneCapFlat: 0x928f87,
    cobbleXZ: orthoPaint('ashlar', 0x7d7a72, 'xz', { blockW: 8, blockD: 8 }),

    plasterXY: orthoPaint('plaster', 0xe8ddc6, 'xy', { variance: 0.05 }),
    plasterZY: orthoPaint('plaster', 0xe4d8c0, 'zy', { variance: 0.05 }),
    birchXY: orthoPaint('timber', 0xcfb284, 'xy'),
    birchZY: orthoPaint('timber', 0xcfb284, 'zy'),
    birchFlat: 0xcfb284,
    oakXY: orthoPaint('timber', 0x875a31, 'xy'),
    oakZY: orthoPaint('timber', 0x875a31, 'zy'),
    oakFlat: 0x875a31,
    oakDarkXY: orthoPaint('timber', 0x54361b, 'xy'),
    oakDarkFlat: 0x54361b,

    roofThatch: orthoPaint('thatch', 0xc29848, 'xz', { courseH: 4, blockW: 10 }),
    roofThatchDark: orthoPaint('thatch', 0x9b7534, 'xz', { courseH: 4, blockW: 10 }),
    roofShingle: orthoPaint('tile', 0x8c5630, 'xz', { courseH: 4, blockW: 8 }),
    roofShingleDark: orthoPaint('tile', 0x6e4122, 'xz', { courseH: 4, blockW: 8 }),

    burlap: paint('plaster', 0xb89660, { variance: 0.07 }),
    burlapDark: 0x947341,
    wheatGold: paint('thatch', 0xe0b542),
    wheatGoldFlat: 0xe0b542,
    produceGreen: paint('plaster', 0x5b8a39, { variance: 0.07 }),
    produceRed: paint('glaze', 0xb83d2c),
    produceOrange: paint('glaze', 0xd47d2a),
    aleClay: paint('tile', 0x8f5634),
    crimsonSign: paint('plaster', 0xa2342a, { variance: 0.05 }),
    brass: paint('metal', 0xc99c38, { variance: 0.06 }),
    brassFlat: 0xc99c38,
    iron: paint('metal', 0x2f3338, { variance: 0.05 }),
    ironFlat: 0x2f3338,
    lampGlow: 0xffd269,
  };
}

function addMarketLantern(g, x, y, z, P) {
  clampBox(g, x, y + 3, z, x, y + 6, z, P.ironFlat, MAT_IRON);
  clampBox(g, x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, P.ironFlat, MAT_IRON);
  clampBox(g, x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, P.lampGlow, MAT_LAMP);
  clampBox(g, x - 2, y - 2, z - 2, x + 2, y - 2, z + 2, P.ironFlat, MAT_IRON);
}

function addGrainSack(g, cx, y0, cz, P) {
  clampBox(g, cx - 3, y0, cz - 3, cx + 3, y0 + 7, cz + 3, P.burlap, MAT_FABRIC);
  clampBox(g, cx - 2, y0 + 7, cz - 2, cx + 2, y0 + 9, cz + 2, P.burlapDark, MAT_FABRIC);
  clampBox(g, cx - 1, y0 + 9, cz - 1, cx + 1, y0 + 10, cz + 1, P.wheatGoldFlat, MAT_THATCH);
}

function addProduceCrate(g, cx, y0, cz, produceCol, produceMat, P) {
  clampBox(g, cx - 4, y0, cz - 3, cx + 4, y0 + 4, cz + 3, P.birchFlat, MAT_TIMBER);
  clampBox(g, cx - 3, y0 + 4, cz - 2, cx + 3, y0 + 6, cz + 2, produceCol, produceMat);
}

function carveTimberWindow(g, face, plane, uCenter, y0, halfW, height, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const wf = semanticWallFrame(g, face, plane, MAT_TIMBER);
  const y1 = y0 + height;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;

  // 1. Stone sill, oak jambs & lintel FIRST
  wf(u0 - 2, y0 - 1, -1, u1 + 2, y0, 2, P.stoneCapFlat, MAT_ASHLAR);
  wf(u0 - 1, y0, -1, u0, y1 + 1, 2, P.oakDarkFlat, MAT_TIMBER);
  wf(u1, y0, -1, u1 + 1, y1 + 1, 2, P.oakDarkFlat, MAT_TIMBER);
  wf(u0 - 2, y1, -1, u1 + 2, y1 + 2, 2, P.oakFlat, MAT_TIMBER);

  // 2. Carve unobstructed reveal cavity AFTER frame (d = -5..+2)
  const p0 = side ? [plane + sign * -5, y0 + 1, u0 + 1] : [u0 + 1, y0 + 1, plane + sign * -5];
  const p1 = side ? [plane + sign * 2, y1 - 1, u1 - 1] : [u1 - 1, y1 - 1, plane + sign * 2];
  g.clearBox(
    Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2]),
  );

  // 3. Exterior timber cross-mullions at d = 0..1 (clear of glass at d = -2.5)
  wf(uCenter, y0 + 1, 0, uCenter, y1 - 1, 1, P.oakDarkFlat, MAT_TIMBER);
  const vMid = y0 + Math.floor(height * 0.5);
  wf(u0 + 1, vMid, 0, u1 - 1, vMid, 1, P.oakDarkFlat, MAT_TIMBER);

  // 4. Translucent glass pane inside cleared air reveal at d = -2.5 (0% occlusion)
  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: (y0 + y1 + 1) * 0.5,
    d: -2.5,
    size: [r4((halfW * 2 - 2) * VS), r4((height - 2) * VS)],
    tint: 0xd9edf7,
    opacity: 0.42,
  });
}

// =============================================================================
// SEPARABLE CANONICAL-MATERIAL KINETIC SUBMESHES
// =============================================================================

function buildGranaryDoorSubGrid(P) {
  const sg = new VoxelCraftGrid(20, 34, 4, { voxelSizeMeters: VS });
  sg.box(0, 0, 1, 19, 33, 2, P.oakXY, MAT_TIMBER);
  sg.box(0, 0, 1, 2, 33, 2, P.oakDarkFlat, MAT_TIMBER);
  sg.box(17, 0, 1, 19, 33, 2, P.oakDarkFlat, MAT_TIMBER);
  sg.box(0, 4, 0, 19, 6, 3, P.ironFlat, MAT_IRON);
  sg.box(0, 26, 0, 19, 28, 3, P.ironFlat, MAT_IRON);
  sg.box(15, 14, 0, 17, 17, 3, P.brassFlat, MAT_BRASS);
  return sg;
}

function buildMarketSignSubGrid(P) {
  const sg = new VoxelCraftGrid(17, 13, 4, { voxelSizeMeters: VS });
  sg.box(3, 10, 1, 4, 12, 2, P.ironFlat, MAT_IRON);
  sg.box(12, 10, 1, 13, 12, 2, P.ironFlat, MAT_IRON);
  sg.box(0, 0, 1, 16, 9, 2, P.oakDarkFlat, MAT_TIMBER);
  sg.box(1, 1, 1, 15, 8, 2, P.crimsonSign, MAT_FABRIC);
  // Carved golden wheat-ear emblem on front & back
  sg.box(7, 2, 0, 9, 7, 3, P.brassFlat, MAT_BRASS);
  sg.box(4, 4, 0, 12, 5, 3, P.wheatGoldFlat, MAT_BRASS);
  return sg;
}

function buildRoosterVaneSubGrid(P) {
  const sg = new VoxelCraftGrid(15, 9, 3, { voxelSizeMeters: VS });
  sg.box(7, 0, 1, 7, 7, 1, P.ironFlat, MAT_IRON);
  sg.box(1, 4, 1, 13, 5, 1, P.brassFlat, MAT_BRASS);
  sg.box(4, 5, 1, 10, 7, 1, P.brass, MAT_BRASS);
  sg.box(2, 6, 1, 4, 8, 1, P.produceRed, MAT_TILE);
  sg.box(10, 6, 1, 13, 8, 1, P.brassFlat, MAT_BRASS);
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, pivotWorld, voxelOffset, occ, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupied(subGrid);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    groundOffsetY: 0,
  });
  const [ox, oy, oz] = voxelOffset;
  const shiftX = (ox + subOcc.cx - occ.cx) * VS;
  const shiftY = (oy + subOcc.minY - occ.minY) * VS + ORIGIN_Y;
  const shiftZ = (oz + subOcc.cz - occ.cz) * VS;
  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += shiftX;
      pos[i + 1] += shiftY;
      pos[i + 2] += shiftZ;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.x = r4(buf.bounds.min.x + shiftX);
      buf.bounds.min.y = r4(buf.bounds.min.y + shiftY);
      buf.bounds.min.z = r4(buf.bounds.min.z + shiftZ);
      buf.bounds.max.x = r4(buf.bounds.max.x + shiftX);
      buf.bounds.max.y = r4(buf.bounds.max.y + shiftY);
      buf.bounds.max.z = r4(buf.bounds.max.z + shiftZ);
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
    userData: { kineticNode: nodeName, pivot: pivotWorld },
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

// =============================================================================
// MAIN 0.0625M WHEAT MARKET PAVILION SCULPTOR
// =============================================================================

function sculptWheatPavilion(g, P, glassSpecs, clothSpecs) {
  const stampFront = semanticWallFrame(g, 'front', PLAN_D, MAT_TIMBER);
  const stampRear = semanticWallFrame(g, 'rear', PLAN_C, MAT_ASHLAR);
  const stampLeft = semanticWallFrame(g, 'left', PLAN_A, MAT_ASHLAR);
  const stampRight = semanticWallFrame(g, 'right', PLAN_B, MAT_ASHLAR);

  // 1. Solid Ashlar Market Plinth, Entry Steps, Weighing Pedestal & Dry Grain-Rinse Trough (100% solid to gy = 0)
  clampBox(g, PLAN_A - 6, 0, PLAN_C - 6, PLAN_B + 6, 6, PLAN_D + 6, P.stoneBaseXZ, MAT_STONE);
  clampBox(g, PLAN_A - 4, 6, PLAN_C - 4, PLAN_B + 4, GRADE - 1, PLAN_D + 4, P.stoneBaseXY, MAT_STONE);
  clampBox(g, PLAN_A - 5, GRADE - 1, PLAN_C - 5, PLAN_B + 5, GRADE, PLAN_D + 5, P.stoneCapFlat, MAT_ASHLAR);
  clampBox(g, PLAN_A + 2, FLOOR_1, PLAN_C + 2, PLAN_B - 2, FLOOR_1, PLAN_D - 2, P.cobbleXZ, MAT_ASHLAR);

  // Wide front market entry steps grounded to gy = 0
  for (let step = 0; step < 5; step += 1) {
    const sy = Math.max(2, GRADE - step * 2 - 2);
    clampBox(g, PLAN_MID - 24, 0, PLAN_D + 5 + step * 2, PLAN_MID + 24, sy, PLAN_D + 6 + step * 2, P.stoneBaseXY, MAT_STONE);
    clampBox(g, PLAN_MID - 24, sy, PLAN_D + 5 + step * 2, PLAN_MID + 24, sy, PLAN_D + 6 + step * 2, P.stoneCapFlat, MAT_ASHLAR);
  }
  for (const sx of [PLAN_MID - 27, PLAN_MID + 25]) {
    clampBox(g, sx, 0, PLAN_D + 5, sx + 2, GRADE + 4, PLAN_D + 14, P.stoneCapFlat, MAT_ASHLAR);
  }

  // Front-Right Heavy Stone Grain-Weighing Pedestal + Brass Balance Scale (grounded to gy = 0)
  const scaleX = PLAN_MID + 32;
  const scaleZ = PLAN_D + 10;
  clampBox(g, scaleX - 6, 0, scaleZ - 5, scaleX + 6, GRADE + 10, scaleZ + 5, P.stoneBaseXY, MAT_STONE);
  clampBox(g, scaleX - 7, GRADE + 10, scaleZ - 6, scaleX + 7, GRADE + 12, scaleZ + 6, P.stoneCapFlat, MAT_ASHLAR);
  clampBox(g, scaleX - 1, GRADE + 12, scaleZ - 1, scaleX + 1, GRADE + 26, scaleZ + 1, P.oakDarkFlat, MAT_TIMBER);
  clampBox(g, scaleX - 6, GRADE + 24, scaleZ, scaleX + 6, GRADE + 25, scaleZ, P.brassFlat, MAT_BRASS);
  clampBox(g, scaleX - 6, GRADE + 19, scaleZ, scaleX - 6, GRADE + 23, scaleZ, P.ironFlat, MAT_IRON);
  clampBox(g, scaleX + 6, GRADE + 19, scaleZ, scaleX + 6, GRADE + 23, scaleZ, P.ironFlat, MAT_IRON);
  clampBox(g, scaleX - 8, GRADE + 18, scaleZ - 2, scaleX - 4, GRADE + 18, scaleZ + 2, P.brassFlat, MAT_BRASS);
  clampBox(g, scaleX + 4, GRADE + 18, scaleZ - 2, scaleX + 8, GRADE + 18, scaleZ + 2, P.brassFlat, MAT_BRASS);

  // Front-Left DRY CLOSED-SHELL Fieldstone Grain-Rinse & Horse-Watering Trough + Timber Rain Spout (ZERO water!)
  clampBox(g, TROUGH_X0 - 2, 0, TROUGH_Z0 - 2, TROUGH_X1 + 2, TROUGH_Y1, TROUGH_Z1 + 2, P.stoneBaseXY, MAT_STONE);
  clampBox(g, TROUGH_X0 - 2, TROUGH_Y1 - 1, TROUGH_Z0 - 2, TROUGH_X1 + 2, TROUGH_Y1, TROUGH_Z1 + 2, P.stoneCapFlat, MAT_ASHLAR);
  g.clearBox(TROUGH_X0, TROUGH_Y0, TROUGH_Z0, TROUGH_X1, TROUGH_Y1 + 2, TROUGH_Z1);
  clampBox(g, TROUGH_X0, 0, TROUGH_Z0, TROUGH_X1, TROUGH_Y0 - 1, TROUGH_Z1, P.cobbleXZ, MAT_STONE);
  const spoutX = Math.floor((TROUGH_X0 + TROUGH_X1) * 0.5);
  clampBox(g, spoutX - 1, 0, TROUGH_Z0 - 3, spoutX + 1, TROUGH_Y1 + 5, TROUGH_Z0 - 1, P.oakDarkFlat, MAT_TIMBER);
  clampBox(g, spoutX - 1, TROUGH_Y1 + 2, TROUGH_Z0 - 1, spoutX + 1, TROUGH_Y1 + 3, TROUGH_Z0 + 1, P.oakFlat, MAT_TIMBER);

  // 2. Rear Enclosed Moisture-Proof Granary & Ledger Room (z = PLAN_C .. PARTITION_Z)
  clampBox(g, PLAN_A, GRADE + 1, PLAN_C, PLAN_B, PLATE, PLAN_C + 4, P.plasterXY, MAT_PLASTER);
  clampBox(g, PLAN_A, GRADE + 1, PARTITION_Z - 4, PLAN_B, PLATE, PARTITION_Z, P.plasterXY, MAT_PLASTER);
  clampBox(g, PLAN_A, GRADE + 1, PLAN_C, PLAN_A + 4, PLATE, PARTITION_Z, P.plasterZY, MAT_PLASTER);
  clampBox(g, PLAN_B - 4, GRADE + 1, PLAN_C, PLAN_B, PLATE, PARTITION_Z, P.plasterZY, MAT_PLASTER);
  g.clearBox(PLAN_A + 4, FLOOR_1 + 1, PLAN_C + 4, PLAN_B - 4, PLATE - 3, PARTITION_Z - 4);

  // Stone dado wainscoting & belt course around rear ledger office
  clampBox(g, PLAN_A - 2, FLOOR_1 + 1, PLAN_C - 2, PLAN_B + 2, FLOOR_1 + 14, PLAN_C + 1, P.stoneBaseXY, MAT_ASHLAR);
  clampBox(g, PLAN_A - 2, FLOOR_1 + 1, PARTITION_Z - 1, PLAN_B + 2, FLOOR_1 + 14, PARTITION_Z + 1, P.stoneBaseXY, MAT_ASHLAR);
  clampBox(g, PLAN_A - 2, FLOOR_1 + 1, PLAN_C - 2, PLAN_A + 1, FLOOR_1 + 14, PARTITION_Z + 1, P.stoneBaseZY, MAT_ASHLAR);
  clampBox(g, PLAN_B - 1, FLOOR_1 + 1, PLAN_C - 2, PLAN_B + 2, FLOOR_1 + 14, PARTITION_Z + 1, P.stoneBaseZY, MAT_ASHLAR);
  clampBox(g, PLAN_A - 2, FLOOR_1 + 14, PLAN_C - 2, PLAN_B + 2, FLOOR_1 + 16, PLAN_C + 1, P.stoneCapFlat, MAT_ASHLAR);
  clampBox(g, PLAN_A - 2, FLOOR_1 + 14, PARTITION_Z - 1, PLAN_B + 2, FLOOR_1 + 16, PARTITION_Z + 1, P.stoneCapFlat, MAT_ASHLAR);
  clampBox(g, PLAN_A - 2, FLOOR_1 + 14, PLAN_C - 2, PLAN_A + 1, FLOOR_1 + 16, PARTITION_Z + 1, P.stoneCapFlat, MAT_ASHLAR);
  clampBox(g, PLAN_B - 1, FLOOR_1 + 14, PLAN_C - 2, PLAN_B + 2, FLOOR_1 + 16, PARTITION_Z + 1, P.stoneCapFlat, MAT_ASHLAR);

  // Wide interior doorway connecting ledger room to front covered market arcade (>= 2.25m clear height)
  g.clearBox(PLAN_MID - 11, FLOOR_1 + 1, PARTITION_Z - 6, PLAN_MID + 11, FLOOR_1 + 36, PARTITION_Z + 3);
  clampBox(g, PLAN_MID - 13, FLOOR_1 + 1, PARTITION_Z - 2, PLAN_MID - 11, FLOOR_1 + 37, PARTITION_Z + 1, P.oakDarkFlat, MAT_TIMBER);
  clampBox(g, PLAN_MID + 11, FLOOR_1 + 1, PARTITION_Z - 2, PLAN_MID + 13, FLOOR_1 + 37, PARTITION_Z + 1, P.oakDarkFlat, MAT_TIMBER);
  clampBox(g, PLAN_MID - 14, FLOOR_1 + 36, PARTITION_Z - 2, PLAN_MID + 14, FLOOR_1 + 39, PARTITION_Z + 1, P.oakFlat, MAT_TIMBER);

  // Mid-wall oak stringcourse & stepped rear piers
  clampBox(g, PLAN_A - 2, 48, PLAN_C - 2, PLAN_B + 2, 50, PLAN_C + 1, P.oakDarkFlat, MAT_TIMBER);
  clampBox(g, PLAN_A - 2, 48, PLAN_C - 2, PLAN_A + 1, 50, PARTITION_Z + 1, P.oakDarkFlat, MAT_TIMBER);
  clampBox(g, PLAN_B - 1, 48, PLAN_C - 2, PLAN_B + 2, 50, PARTITION_Z + 1, P.oakDarkFlat, MAT_TIMBER);
  for (const bx of [PLAN_A + 16, PLAN_A + 48, PLAN_MID - 16, PLAN_MID + 16, PLAN_B - 48, PLAN_B - 16]) {
    steppedPier(stampRear, { center: bx, base: 0, spring: 46, half: 3, stone: P.stoneBaseFlat, trim: P.stoneCapFlat });
    clampBox(g, bx - 2, 47, PLAN_C - 3, bx + 2, PLATE, PLAN_C, P.oakDarkFlat, MAT_TIMBER);
  }

  // 3. Open Birch & Oak Timber Pavilion Arcade, Stone Plinths & Produce Display Counters
  const frontPostsX = [PLAN_A + 2, PLAN_A + 28, PLAN_A + 52, PLAN_MID - 20, PLAN_MID + 20, PLAN_B - 52, PLAN_B - 28, PLAN_B - 2];
  for (const px of frontPostsX) {
    clampBox(g, px - 4, 0, PLAN_D - 4, px + 4, GRADE + 10, PLAN_D + 4, P.stoneBaseXY, MAT_STONE);
    clampBox(g, px - 5, GRADE + 10, PLAN_D - 5, px + 5, GRADE + 12, PLAN_D + 5, P.stoneCapFlat, MAT_ASHLAR);
    clampBox(g, px - 2, GRADE + 12, PLAN_D - 2, px + 2, PLATE, PLAN_D + 2, P.birchXY, MAT_TIMBER);
    clampBox(g, px - 3, GRADE + 26, PLAN_D - 3, px + 3, GRADE + 28, PLAN_D + 3, P.oakDarkFlat, MAT_TIMBER);
    clampBox(g, px - 3, PLATE - 18, PLAN_D - 3, px + 3, PLATE - 15, PLAN_D + 4, P.oakFlat, MAT_TIMBER);
    clampBox(g, px - 3, PLATE - 8, PLAN_D - 3, px + 3, PLATE, PLAN_D + 3, P.oakDarkFlat, MAT_TIMBER);
  }
  for (const sx of [PLAN_A + 2, PLAN_B - 2]) {
    for (const sz of [PARTITION_Z, 102]) {
      clampBox(g, sx - 4, 0, sz - 4, sx + 4, GRADE + 10, sz + 4, P.stoneBaseZY, MAT_STONE);
      clampBox(g, sx - 5, GRADE + 10, sz - 5, sx + 5, GRADE + 12, sz + 5, P.stoneCapFlat, MAT_ASHLAR);
      clampBox(g, sx - 2, GRADE + 12, sz - 2, sx + 2, PLATE, sz + 2, P.birchZY, MAT_TIMBER);
      clampBox(g, sx - 3, GRADE + 26, sz - 3, sx + 3, GRADE + 28, sz + 3, P.oakDarkFlat, MAT_TIMBER);
      clampBox(g, sx - 3, PLATE - 8, sz - 3, sx + 3, PLATE, sz + 3, P.oakDarkFlat, MAT_TIMBER);
    }
  }
  for (const bz of [PLAN_C + 8, PLAN_C + 28]) {
    steppedPier(stampLeft, { center: bz, base: 0, spring: 46, half: 3, stone: P.stoneBaseFlat, trim: P.stoneCapFlat });
    steppedPier(stampRight, { center: bz, base: 0, spring: 46, half: 3, stone: P.stoneBaseFlat, trim: P.stoneCapFlat });
  }

  // Heavy oak top ring-beam & rafter-tail brackets under eaves on all 4 facades
  clampBox(g, PLAN_A - 3, PLATE - 6, PLAN_C - 3, PLAN_B + 3, PLATE, PLAN_C + 3, P.oakDarkFlat, MAT_TIMBER);
  clampBox(g, PLAN_A - 3, PLATE - 6, PLAN_D - 3, PLAN_B + 3, PLATE, PLAN_D + 3, P.oakDarkFlat, MAT_TIMBER);
  clampBox(g, PLAN_A - 3, PLATE - 6, PLAN_C - 3, PLAN_A + 3, PLATE, PLAN_D + 3, P.oakDarkFlat, MAT_TIMBER);
  clampBox(g, PLAN_B - 3, PLATE - 6, PLAN_C - 3, PLAN_B + 3, PLATE, PLAN_D + 3, P.oakDarkFlat, MAT_TIMBER);
  for (let cx = PLAN_A + 6; cx <= PLAN_B - 6; cx += 10) {
    clampBox(g, cx - 1, PLATE - 9, PLAN_D + 1, cx + 1, PLATE - 6, PLAN_D + 5, P.oakFlat, MAT_TIMBER);
    clampBox(g, cx - 1, PLATE - 9, PLAN_C - 5, cx + 1, PLATE - 6, PLAN_C - 1, P.oakFlat, MAT_TIMBER);
  }
  for (let cz = PLAN_C + 6; cz <= PLAN_D - 6; cz += 10) {
    clampBox(g, PLAN_A - 5, PLATE - 9, cz - 1, PLAN_A - 1, PLATE - 6, cz + 1, P.oakFlat, MAT_TIMBER);
    clampBox(g, PLAN_B + 1, PLATE - 9, cz - 1, PLAN_B + 5, PLATE - 6, cz + 1, P.oakFlat, MAT_TIMBER);
  }

  // Carved timber arcade arches (`archRing`) on front, left & right bays
  for (const [cx, rad] of [[PLAN_A + 15, 11], [PLAN_A + 40, 10], [PLAN_MID, 16], [PLAN_B - 40, 10], [PLAN_B - 15, 11]]) {
    archRing(stampFront, { center: cx, spring: PLATE - 18, radius: rad, thickness: 3, depth: 4, stone: P.oakFlat, joint: P.oakDarkFlat, key: P.wheatGoldFlat });
  }
  for (const [x0, x1] of [[PLAN_A + 4, PLAN_MID - 22], [PLAN_MID + 22, PLAN_B - 4]]) {
    clampBox(g, x0, PLATE - 22, PLAN_D - 1, x1, PLATE - 19, PLAN_D + 3, P.oakDarkFlat, MAT_TIMBER);
    clampBox(g, x0, PLATE - 19, PLAN_D, x1, PLATE - 17, PLAN_D + 2, P.birchFlat, MAT_TIMBER);
    for (let sx = x0 + 6; sx <= x1 - 6; sx += 10) {
      clampBox(g, sx - 1, PLATE - 26, PLAN_D + 1, sx + 1, PLATE - 22, PLAN_D + 3, P.wheatGoldFlat, MAT_THATCH);
      clampBox(g, sx - 1, PLATE - 17, PLAN_D - 1, sx + 1, PLATE - 7, PLAN_D + 1, P.oakFlat, MAT_TIMBER);
    }
  }
  for (const cz of [89, 115]) {
    archRing(stampLeft, { center: cz, spring: PLATE - 16, radius: 10, thickness: 3, depth: 4, stone: P.oakFlat, joint: P.oakDarkFlat, key: P.wheatGoldFlat });
    archRing(stampRight, { center: cz, spring: PLATE - 16, radius: 10, thickness: 3, depth: 4, stone: P.oakFlat, joint: P.oakDarkFlat, key: P.wheatGoldFlat });
  }
  for (const [sideX, outSign] of [[PLAN_A, -1], [PLAN_B, 1]]) {
    const x0 = Math.min(sideX - outSign, sideX + outSign * 3);
    const x1 = Math.max(sideX - outSign, sideX + outSign * 3);
    clampBox(g, x0, PLATE - 22, PARTITION_Z + 4, x1, PLATE - 19, PLAN_D - 4, P.oakDarkFlat, MAT_TIMBER);
    for (let sz = PARTITION_Z + 10; sz <= PLAN_D - 10; sz += 10) {
      clampBox(g, sideX + outSign, PLATE - 26, sz - 1, sideX + outSign * 2, PLATE - 22, sz + 1, P.wheatGoldFlat, MAT_THATCH);
    }
  }

  // Front & Dual-Side Grain Sack & Produce Display Long Counters (solid to gy = 0)
  for (const [x0, x1] of [[PLAN_A + 6, PLAN_MID - 24], [PLAN_MID + 24, PLAN_B - 6]]) {
    clampBox(g, x0, 0, PLAN_D - 6, x1, GRADE + 12, PLAN_D + 4, P.stoneBaseXY, MAT_STONE);
    clampBox(g, x0 - 1, GRADE + 12, PLAN_D - 7, x1 + 1, GRADE + 14, PLAN_D + 5, P.birchFlat, MAT_TIMBER);
    for (let rx = x0 + 6; rx <= x1 - 6; rx += 12) {
      clampBox(g, rx - 2, 0, PLAN_D + 4, rx + 2, GRADE + 12, PLAN_D + 6, P.stoneCapFlat, MAT_ASHLAR);
    }
    clampBox(g, x0 + 2, GRADE + 14, PLAN_D - 5, x1 - 2, GRADE + 18, PLAN_D - 2, P.oakFlat, MAT_TIMBER);
    addGrainSack(g, x0 + 8, GRADE + 15, PLAN_D + 1, P);
    addProduceCrate(g, Math.floor((x0 + x1) * 0.5), GRADE + 15, PLAN_D + 1, P.produceOrange, MAT_GLAZE, P);
    addProduceCrate(g, Math.floor((x0 + x1) * 0.5) - 10, GRADE + 19, PLAN_D - 3, P.produceRed, MAT_GLAZE, P);
    addProduceCrate(g, Math.floor((x0 + x1) * 0.5) + 10, GRADE + 19, PLAN_D - 3, P.produceGreen, MAT_FOLIAGE, P);
    addGrainSack(g, x1 - 8, GRADE + 15, PLAN_D + 1, P);
    clampBox(g, x0 + 16, GRADE + 15, PLAN_D - 2, x0 + 20, GRADE + 26, PLAN_D + 2, P.wheatGold, MAT_THATCH);
    clampBox(g, x1 - 20, GRADE + 15, PLAN_D - 2, x1 - 16, GRADE + 26, PLAN_D + 2, P.wheatGold, MAT_THATCH);
  }
  for (const [sideX, outSign] of [[PLAN_A, -1], [PLAN_B, 1]]) {
    const x0 = Math.min(sideX - outSign * 6, sideX + outSign * 4);
    const x1 = Math.max(sideX - outSign * 6, sideX + outSign * 4);
    clampBox(g, x0, 0, PARTITION_Z + 6, x1, GRADE + 12, PLAN_D - 8, P.stoneBaseZY, MAT_STONE);
    clampBox(g, x0 - 1, GRADE + 12, PARTITION_Z + 5, x1 + 1, GRADE + 14, PLAN_D - 7, P.birchFlat, MAT_TIMBER);
    addGrainSack(g, sideX, GRADE + 15, PARTITION_Z + 14, P);
    addProduceCrate(g, sideX, GRADE + 15, 102, outSign < 0 ? P.produceGreen : P.produceRed, outSign < 0 ? MAT_FOLIAGE : MAT_GLAZE, P);
    addGrainSack(g, sideX, GRADE + 15, PLAN_D - 16, P);
  }
  // Bracket over central archway supporting kinetic hanging wheat-sheaf signboard (`wheat_pavilion_market_sign`)
  clampBox(g, PLAN_MID - 1, PLATE - 5, PLAN_D + 2, PLAN_MID + 1, PLATE - 3, PLAN_D + 13, P.oakDarkFlat, MAT_TIMBER);

  // 4. Walkable Interior: Ledger Desk, Granary Chest, Flour Sacks & Market Lanterns (inset clear of windows!)
  clampBox(g, PLAN_A + 14, FLOOR_1 + 1, PLAN_C + 10, PLAN_A + 38, FLOOR_1 + 12, PLAN_C + 18, P.oakDarkXY, MAT_TIMBER);
  clampBox(g, PLAN_A + 13, FLOOR_1 + 12, PLAN_C + 9, PLAN_A + 39, FLOOR_1 + 13, PLAN_C + 19, P.birchFlat, MAT_TIMBER);
  // East interior oak grain-storage chest (matching granary_chest_socket)
  clampBox(g, PLAN_B - 36, FLOOR_1 + 1, PLAN_C + 10, PLAN_B - 14, FLOOR_1 + 13, PLAN_C + 20, P.oakXY, MAT_TIMBER);
  clampBox(g, PLAN_B - 36, FLOOR_1 + 7, PLAN_C + 10, PLAN_B - 14, FLOOR_1 + 8, PLAN_C + 20, P.ironFlat, MAT_IRON);
  clampBox(g, PLAN_B - 26, FLOOR_1 + 8, PLAN_C + 20, PLAN_B - 24, FLOOR_1 + 10, PLAN_C + 20, P.brassFlat, MAT_BRASS);
  addGrainSack(g, PLAN_MID - 24, FLOOR_1 + 1, PLAN_C + 14, P);
  addGrainSack(g, PLAN_MID + 24, FLOOR_1 + 1, PLAN_C + 14, P);
  for (const bx of [PLAN_A + 38, PLAN_MID - 20, PLAN_MID + 20, PLAN_B - 38]) {
    clampBox(g, bx - 2, PLATE - 5, PLAN_C + 4, bx + 2, PLATE - 2, PLAN_D - 2, P.oakFlat, MAT_TIMBER);
  }
  for (const [lx, lz] of [
    [PLAN_A + 40, PLAN_D + 4],
    [PLAN_B - 40, PLAN_D + 4],
    [PLAN_A + 15, PLAN_D + 4],
    [PLAN_B - 15, PLAN_D + 4],
    [PLAN_A - 4, 102],
    [PLAN_B + 4, 102],
    [PLAN_A + 32, PLAN_C - 4],
    [PLAN_B - 32, PLAN_C - 4],
  ]) {
    addMarketLantern(g, lx, PLATE - 15, lz, P);
  }

  // 5. Wheat-Thatch & Wood-Shingle Pitched Roof + Tall Ventilated Ridge Cupola
  const roofRise = 34;
  const roofMidZ = Math.floor((PLAN_C + PLAN_D) * 0.5); // 84
  const maxHalfZ = Math.floor((PLAN_D - PLAN_C) * 0.5) + 7; // 51
  for (let dy = 0; dy <= roofRise; dy += 1) {
    const ry = PLATE + dy;
    const span = Math.max(2, Math.round(maxHalfZ * (1 - dy / roofRise)));
    const zMin = roofMidZ - span;
    const zMax = roofMidZ + span;
    const isEaveCourse = dy <= 3;
    const col = isEaveCourse ? P.roofShingle : (Math.floor(dy / 3) % 2 === 0 ? P.roofThatch : P.roofThatchDark);
    const mat = isEaveCourse ? MAT_TILE : MAT_THATCH;
    // Left & right sloped roof shells (4 vox thick)
    clampBox(g, PLAN_A - 7, ry, zMin, PLAN_B + 7, ry, zMin + 4, col, mat);
    clampBox(g, PLAN_A - 7, ry, zMax - 4, PLAN_B + 7, ry, zMax, col, mat);
    if (dy >= roofRise - 2) {
      clampBox(g, PLAN_A - 7, ry, zMin, PLAN_B + 7, ry, zMax, col, mat);
    }
    // Gable plaster fills & oak bargeboards
    const gableHalf = Math.max(0, span - 5);
    if (gableHalf > 0) {
      clampBox(g, PLAN_A, ry, roofMidZ - gableHalf, PLAN_A + 4, ry, roofMidZ + gableHalf, P.plasterZY, MAT_PLASTER);
      clampBox(g, PLAN_B - 4, ry, roofMidZ - gableHalf, PLAN_B, ry, roofMidZ + gableHalf, P.plasterZY, MAT_PLASTER);
      clampBox(g, PLAN_A - 7, ry, zMin, PLAN_A - 5, ry, zMin + 3, P.oakDarkFlat, MAT_TIMBER);
      clampBox(g, PLAN_A - 7, ry, zMax - 3, PLAN_A - 5, ry, zMax, P.oakDarkFlat, MAT_TIMBER);
      clampBox(g, PLAN_B + 5, ry, zMin, PLAN_B + 7, ry, zMin + 3, P.oakDarkFlat, MAT_TIMBER);
      clampBox(g, PLAN_B + 5, ry, zMax - 3, PLAN_B + 7, ry, zMax, P.oakDarkFlat, MAT_TIMBER);
    }
  }
  clampBox(g, PLAN_A - 7, PLATE + roofRise, roofMidZ - 2, PLAN_B + 7, PLATE + roofRise + 3, roofMidZ + 2, P.oakDarkFlat, MAT_TIMBER);
  for (const gx of [PLAN_A - 1, PLAN_B + 1]) {
    clampBox(g, gx, PLATE, roofMidZ - 1, gx, PLATE + roofRise - 1, roofMidZ + 1, P.oakDarkFlat, MAT_TIMBER);
    clampBox(g, gx, PLATE + 12, 62, gx, PLATE + 14, 106, P.oakDarkFlat, MAT_TIMBER);
    clampBox(g, gx, PLATE + 24, 72, gx, PLATE + 26, 96, P.oakDarkFlat, MAT_TIMBER);
    clampBox(g, gx - 1, PLATE + roofRise + 2, roofMidZ - 1, gx + 1, PLATE + roofRise + 10, roofMidZ + 1, P.wheatGoldFlat, MAT_THATCH);
  }

  // Tall Ventilated Ridge Cupola Monitor straddling central ridge (interior cleared AFTER posts & roof!)
  clampBox(g, CUP_X0, CUP_BASE, CUP_Z0, CUP_X1, CUP_PLATE, CUP_Z1, P.birchXY, MAT_TIMBER);
  for (const cx of [CUP_X0, PLAN_MID - 10, PLAN_MID + 10, CUP_X1]) {
    clampBox(g, cx - 1, CUP_BASE, CUP_Z0 - 1, cx + 1, CUP_PLATE, CUP_Z0 + 1, P.oakDarkFlat, MAT_TIMBER);
    clampBox(g, cx - 1, CUP_BASE, CUP_Z1 - 1, cx + 1, CUP_PLATE, CUP_Z1 + 1, P.oakDarkFlat, MAT_TIMBER);
  }
  // Cupola pitched wood-shingle roof
  const cupRise = 12;
  const cupMaxHalfZ = Math.floor((CUP_Z1 - CUP_Z0) * 0.5) + 4; // 14
  for (let dy = 0; dy <= cupRise; dy += 1) {
    const ry = CUP_PLATE + dy;
    const span = Math.max(1, Math.round(cupMaxHalfZ * (1 - dy / cupRise)));
    const col = dy % 2 === 0 ? P.roofShingle : P.roofShingleDark;
    clampBox(g, CUP_X0 - 4, ry, roofMidZ - span, CUP_X1 + 4, ry, roofMidZ - span + 3, col, MAT_TILE);
    clampBox(g, CUP_X0 - 4, ry, roofMidZ + span - 3, CUP_X1 + 4, ry, roofMidZ + span, col, MAT_TILE);
    if (dy >= cupRise - 2) {
      clampBox(g, CUP_X0 - 4, ry, roofMidZ - span, CUP_X1 + 4, ry, roofMidZ + span, col, MAT_TILE);
    }
    const gh = Math.max(0, span - 3);
    if (gh > 0) {
      clampBox(g, CUP_X0, ry, roofMidZ - gh, CUP_X0 + 2, ry, roofMidZ + gh, P.birchZY, MAT_TIMBER);
      clampBox(g, CUP_X1 - 2, ry, roofMidZ - gh, CUP_X1, ry, roofMidZ + gh, P.birchZY, MAT_TIMBER);
    }
  }
  // Clear cupola interior completely across CUP_X0+3 .. CUP_X1-3 AFTER posts & roof!
  g.clearBox(CUP_X0 + 3, CUP_BASE + 2, CUP_Z0 + 3, CUP_X1 - 3, CUP_PLATE - 2, CUP_Z1 - 3);

  // 6. 18 Recessed Pass-Through Glazed Windows (carved STRICTLY AFTER walls, cupola & roof!)
  // Rear grain ledger room: 3 lower + 3 upper = 6 panes (clear of all rear stepped piers!)
  for (const wx of [68, PLAN_MID, 156]) {
    carveTimberWindow(g, 'rear', PLAN_C, wx, FLOOR_1 + 20, 6, 18, P, glassSpecs);
    carveTimberWindow(g, 'rear', PLAN_C, wx, FLOOR_1 + 44, 6, 12, P, glassSpecs);
  }
  // Left & Right flank rear-office windows: 2 left + 2 right = 4 panes
  carveTimberWindow(g, 'left', PLAN_A, PLAN_C + 18, FLOOR_1 + 20, 5, 18, P, glassSpecs);
  carveTimberWindow(g, 'left', PLAN_A, PLAN_C + 18, FLOOR_1 + 44, 5, 12, P, glassSpecs);
  carveTimberWindow(g, 'right', PLAN_B, PLAN_C + 18, FLOOR_1 + 20, 5, 18, P, glassSpecs);
  carveTimberWindow(g, 'right', PLAN_B, PLAN_C + 18, FLOOR_1 + 44, 5, 12, P, glassSpecs);
  // Front interior partition windows looking into market arcade: 2 panes
  carveTimberWindow(g, 'front', PARTITION_Z, PLAN_A + 34, FLOOR_1 + 20, 6, 16, P, glassSpecs);
  carveTimberWindow(g, 'front', PARTITION_Z, PLAN_B - 34, FLOOR_1 + 20, 6, 16, P, glassSpecs);
  // Ventilated Ridge Cupola clerestory windows: 3 front + 3 rear = 6 panes -> 18 total
  for (const wx of [PLAN_MID - 20, PLAN_MID, PLAN_MID + 20]) {
    carveTimberWindow(g, 'front', CUP_Z1, wx, CUP_BASE + 6, 5, 11, P, glassSpecs);
    carveTimberWindow(g, 'rear', CUP_Z0, wx, CUP_BASE + 6, 5, 11, P, glassSpecs);
  }

  // 7. 12 Gold & Cream Striped Stall Awning Valances + Harvest Pennants (0.00 pin gap, 0/0/0 sanitizer, RGB <= 0xf0)
  // 6 Front alternating gold & cream striped awning valances (`kind: 'awning'`, width 10*VS = 0.625m, height 6*VS = 0.375m)
  const valH = 0.375; // 6 vox
  const valHalfV = (valH * 0.5) / VS; // 3
  const eaveRodY = PLATE - 6; // 74 -> bottom y=68 -> 3.375m headroom!
  for (const [ax, tint, phase] of [
    [PLAN_A + 14, 0xdba235, 0.1],
    [PLAN_A + 28, 0xe4dac0, 0.6],
    [PLAN_A + 48, 0xdba235, 1.1],
    [PLAN_B - 48, 0xe4dac0, 1.6],
    [PLAN_B - 28, 0xdba235, 2.1],
    [PLAN_B - 14, 0xe4dac0, 2.6],
  ]) {
    for (const frac of [-0.4, 0, 0.4]) {
      const cu = Math.round(ax + frac * 10);
      clampBox(g, cu, eaveRodY, PLAN_D + 3, cu, eaveRodY, PLAN_D + 3, P.brassFlat, MAT_BRASS);
    }
    clothSpecs.push({
      kind: 'awning',
      pos: [ax + 0.5, eaveRodY - valHalfV, PLAN_D + 3 + 1.05],
      size: [0.625, valH],
      rotation: [0, 0, 0],
      tint,
      phase,
    });
  }
  // 4 Side alternating gold & cream striped awning valances (`kind: 'awning'`)
  for (const [az, tintL, tintR, phL, phR] of [
    [89, 0xdba235, 0xe4dac0, 0.4, 0.9],
    [115, 0xe4dac0, 0xdba235, 1.4, 1.9],
  ]) {
    for (const frac of [-0.4, 0, 0.4]) {
      const cu = Math.round(az + frac * 10);
      clampBox(g, PLAN_A - 3, eaveRodY, cu, PLAN_A - 3, eaveRodY, cu, P.brassFlat, MAT_BRASS);
      clampBox(g, PLAN_B + 3, eaveRodY, cu, PLAN_B + 3, eaveRodY, cu, P.brassFlat, MAT_BRASS);
    }
    clothSpecs.push({
      kind: 'awning',
      pos: [PLAN_A - 3 + 0.05, eaveRodY - valHalfV, az + 0.5],
      size: [0.625, valH],
      rotation: [0, -Math.PI * 0.5, 0],
      tint: tintL,
      phase: phL,
    });
    clothSpecs.push({
      kind: 'awning',
      pos: [PLAN_B + 3 + 1.05, eaveRodY - valHalfV, az + 0.5],
      size: [0.625, valH],
      rotation: [0, Math.PI * 0.5, 0],
      tint: tintR,
      phase: phR,
    });
  }
  // 2 Farmers' Guild harvest pennants on front archway piers (`kind: 'bunting'`, clearance 2.50m!)
  const penH = 1.0; // 16 vox
  const penHalfV = (penH * 0.5) / VS; // 8
  const penRodY = PLATE - 10; // 70 -> bottom y=54 -> 40 vox = 2.50m >= 2.4m!
  for (const [bx, phase] of [[PLAN_MID - 20, 0.7], [PLAN_MID + 20, 2.3]]) {
    clampBox(g, bx - 4, penRodY, PLAN_D + 2, bx + 4, penRodY + 1, PLAN_D + 4, P.ironFlat, MAT_IRON);
    for (const frac of [-0.4, 0, 0.4]) {
      const cu = Math.round(bx + frac * 8);
      clampBox(g, cu, penRodY, PLAN_D + 4, cu, penRodY, PLAN_D + 4, P.brassFlat, MAT_BRASS);
    }
    clothSpecs.push({
      kind: 'bunting',
      pos: [bx + 0.5, penRodY - penHalfV, PLAN_D + 4 + 1.05],
      size: [0.5, penH],
      rotation: [0, 0, 0],
      tint: 0xc97f24,
      phase,
    });
  }
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx?.lodLevel ?? ctx?.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const P = makePalette();
  const glassSpecs = [];
  const clothSpecs = [];

  sculptWheatPavilion(g, P, glassSpecs, clothSpecs);

  const occ = measureOccupied(g);
  const mapper = createGridMapper(occ);

  const glassPanes = isLod1
    ? Object.freeze([])
    : Object.freeze(
        glassSpecs.map((gs) => {
          const side = gs.face === 'left' || gs.face === 'right';
          const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
          const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
          const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
          const rotY = gs.face === 'front' ? 0 : (gs.face === 'rear' ? Math.PI : (gs.face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5));
          return Object.freeze({
            position: Object.freeze([mapper.toX(vx), mapper.toY(gs.v), mapper.toZ(vz)]),
            rotation: Object.freeze([0, r4(rotY), 0]),
            size: Object.freeze(gs.size),
            tint: gs.tint,
            opacity: gs.opacity,
          });
        }),
      );

  const clothParts = isLod1
    ? Object.freeze([])
    : Object.freeze(
        clothSpecs.map((cs) => Object.freeze({
          ...(cs.kind ? { kind: cs.kind } : {}),
          position: Object.freeze([mapper.toX(cs.pos[0]), mapper.toY(cs.pos[1]), mapper.toZ(cs.pos[2])]),
          rotation: Object.freeze(cs.rotation.map((v) => r4(v))),
          size: Object.freeze(cs.size),
          tint: cs.tint,
          pin: 'top',
          amplitude: 0.08,
          phase: cs.phase,
        })),
      );

  const resolvedInteriorMeta = buildInteriorMeta(mapper);
  const hw = r4(mapper.sizeW * 0.5);
  const hd = r4(mapper.sizeD * 0.5);
  const foundationMeta = Object.freeze({
    gradeVoxels: GRADE,
    depthMeters: r4(GRADE * VS),
    minY: r4(ORIGIN_Y),
    plinthDepthM: r4(-ORIGIN_Y),
    slopeSkirt: true,
    solidFootings: true,
    scalePedestalFootings: true,
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: ORIGIN_Y, z: -hd }),
      Object.freeze({ x: hw, y: ORIGIN_Y, z: -hd }),
      Object.freeze({ x: -hw, y: ORIGIN_Y, z: hd }),
      Object.freeze({ x: hw, y: ORIGIN_Y, z: hd }),
    ]),
  });

  const shellSpec = Object.freeze({
    id: idArg || entryId,
    category: 'building',
    stories: 1,
    voxelSizeMeters: VS,
    plan: facadePlan,
    rooms: resolvedInteriorMeta.rooms,
    glassPaneCount: glassSpecs.length,
    clothPartCount: clothSpecs.length,
  });

  // Single root capture before finish()
  effectiveCtx.inspectGrid?.(g, 'root');
  const h = finish(idArg || entryId, g, { ...effectiveCtx, inspectGrid: undefined }, {
    craftTier: MASTER,
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta: resolvedInteriorMeta,
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
    fluidContainers,
    fluidSources,
  });

  // Single-shift root buffers & bounds by ORIGIN_Y (-0.875m) with alias guard
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let k = 1; k < pos.length; k += 3) {
      pos[k] += ORIGIN_Y;
    }
    if (buf.bounds) {
      buf.bounds = {
        min: { x: buf.bounds.min.x, y: r4(buf.bounds.min.y + ORIGIN_Y), z: buf.bounds.min.z },
        max: { x: buf.bounds.max.x, y: r4(buf.bounds.max.y + ORIGIN_Y), z: buf.bounds.max.z },
      };
    }
  }
  const shiftedBounds = {
    min: { x: h.bounds.min.x, y: r4(h.bounds.min.y + ORIGIN_Y), z: h.bounds.min.z },
    max: { x: h.bounds.max.x, y: r4(h.bounds.max.y + ORIGIN_Y), z: h.bounds.max.z },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  h.groundOffsetY = 0;

  // Attach 3 separable canonical-material kinetic submeshes with exact integer voxel offsets
  attachKineticChild(h, DOOR_NODE, buildGranaryDoorSubGrid(P), kineticParts[0].pivot, [DOOR_GX + 1, DOOR_GY, DOOR_GZ - 2], occ, effectiveCtx);
  attachKineticChild(h, SIGN_NODE, buildMarketSignSubGrid(P), kineticParts[1].pivot, [SIGN_GX - 8, SIGN_GY - 13, SIGN_GZ - 2], occ, effectiveCtx);
  attachKineticChild(h, VANE_NODE, buildRoosterVaneSubGrid(P), kineticParts[2].pivot, [VANE_GX - 7, VANE_GY, VANE_GZ - 1], occ, effectiveCtx);

  // Sync handle.bounds.max.y to rooftop rooster weathervane
  const vaneTopY = mapper.toY(VANE_GY + 9);
  if (vaneTopY > h.bounds.max.y) {
    h.bounds.max.y = vaneTopY;
    h.object3D.bounds = h.bounds;
  }

  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = resolvedInteriorMeta;
  h.atomicSpec = atomicSpec;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.kineticParts = kineticParts;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  delete h.waterLayout;
  delete h.waterFeatures;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }

  return h;
}

const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [10.4375, 9.3125, 7.0], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-2.2211, 0, 0], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_main_nave', floorId: 0, kind: 'hall', x: -1.9038, z: 0, hx: 2.0625, hz: 2.66, floorY: 0, ceiling: 3.25 },
        { roomId: 'f0_archive_alcove', floorId: 0, kind: 'storage', x: 2.1025, z: 0, hx: 1.8638, hz: 2.66, floorY: 0, ceiling: 3.25 },
      ],
      connectors: [{ id: 'door_plan_primary_f0', kind: 'doorway', from: 'f0_main_nave', to: 'f0_archive_alcove', points: [[-0.8725, 0, 0], [1.1706, 0, 0]] }],
      targets: [{ id: 'target_f0_main_nave', kind: 'room', at: [-1.9038, 0, 0] }, { id: 'target_f0_archive_alcove', kind: 'room', at: [2.1025, 0, 0] }],
      parts: [{ id: 'finish_trim', roomId: 'f0_main_nave' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_main_nave', floorId: 0, kind: 'hall', x: -2.2211, z: 0, hx: 1.7452, hz: 2.66, floorY: 0, ceiling: 3.25 },
        { roomId: 'f0_archive_alcove', floorId: 0, kind: 'storage', x: 1.7851, z: 0, hx: 2.1812, hz: 2.66, floorY: 0, ceiling: 3.25 },
      ],
      connectors: [{ id: 'door_plan_alt_f0', kind: 'doorway', from: 'f0_main_nave', to: 'f0_archive_alcove', points: [[-1.3485, 0, 0], [0.6945, 0, 0]] }],
      targets: [{ id: 'target_f0_main_nave', kind: 'room', at: [-2.2211, 0, 0] }, { id: 'target_f0_archive_alcove', kind: 'room', at: [1.7851, 0, 0] }],
      parts: [{ id: 'finish_trim', roomId: 'f0_main_nave' }],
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
