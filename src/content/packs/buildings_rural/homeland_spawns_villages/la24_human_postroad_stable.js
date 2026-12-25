/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/la24_human_postroad_stable.js
 * Unified Single Gold Version (Batch L2-Arch #34) — Human Village Postroad Relay Stable:
 * `c6_homeland_human_postroad_stable` (驿道马棚 / Post-Road Timber Relay Stable).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `thatch`, `hide`, `forged_metal`, `iron`,
 *   `brass`, `emissive_lamp`).
 * - Preserves slope-ready `GRADE = 14` (`ORIGIN_Y = -0.875m`) grounded cobblestone plinth, hitching-post
 *   stone piers, farrier anvil stump, timber verandah posts, and front-west dry-stone horse watering trough
 *   (`fluidContainers` + `fluidSources`, 100% dry closed-shell, ZERO static water voxels).
 * - Four-facade postroad craft depth with orthogonal `xy`/`zy`/`xz` painters, stepped stone piers,
 *   corner quoins, recessed tack-room stone archway, 3 wide half-door horse stalls, walkable interior
 *   straw bedding & tack room, explicit semantic wood-shingle pitched roof with hay-loft hoist gable &
 *   4 roof dormers carved after roof assembly (`0` occluded glass panes).
 * - 3 separable canonical-material kinetic child groups (`stable_hay_hoist_hook`, `stable_horseshoe_sign`,
 *   `stable_ridge_weathercock`) with exact `ctx.inspectGrid(subGrid, nodeName, voxelOffset)` registration.
 * - Zero floating/dropped/shifted/declipped cloth (`0.00` vox pin gap on forged-iron crossbars with brass
 *   collars at `t = -0.4, 0, +0.4`, verandah valances tagged `kind: 'awning'`, RGB tint channels `<= 0xf0`).
 * - Reconciled 12-socket union (`la24 + p4s2`), `storageProfile.slots === 36` (`12 + 24`), `roomKit`, and
 *   frozen 10-field pure-data `frontageSpec` on all 5 required sites.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c6_homeland_human_postroad_stable';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const GRADE = 14; // -0.875m slope-ready foundation depth
const ORIGIN_Y = -(GRADE * VS); // -0.875m
const PLATE = 74; // Main stable eaves plate (60 cells = 3.75m)

// Main 3-bay postroad stable & east tack-room envelope
const A = 20;
const B = 140;
const C = 28;
const D = 124;
const MID = Math.floor((A + B) / 2); // 80
const MID_Z = Math.floor((C + D) / 2); // 76
const TACK_X = B - 34; // 106

const GRID_W = 160;
const GRID_H = 132;
const GRID_D = 156;

// Exterior dry-stone horse watering trough cavity coordinates (Front-West forecourt)
const TROUGH_X0 = A + 8; // 28
const TROUGH_X1 = A + 26; // 46
const TROUGH_Y0 = GRADE + 3; // 17
const TROUGH_Y1 = GRADE + 10; // 24
const TROUGH_Z0 = D + 9; // 133
const TROUGH_Z1 = D + 15; // 139

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_THATCH = 'thatch';
const MAT_HIDE = 'hide';
const MAT_METAL = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const HOIST_NODE = 'stable_hay_hoist_hook';
const SIGN_NODE = 'stable_horseshoe_sign';
const VANE_NODE = 'stable_ridge_weathercock';

// Nominal occupied center: X = 7..153 (cx = 80.5), Z = 19..142 (cz = 81.0), Y = 0..116
const NOMINAL_CX = 80.5;
const NOMINAL_CZ = 81.0;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const toWorldX = (vx, cx = NOMINAL_CX) => r4((vx - cx) * VS);
const toWorldY = (vy) => r4(vy * VS + ORIGIN_Y);
const toWorldZ = (vz, cz = NOMINAL_CZ) => r4((vz - cz) * VS);

const STORY1_M = r4((PLATE - GRADE) * VS); // 3.75m

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

// Pure-data dry closed-shell horse watering trough (Front-West forecourt, ZERO water voxels)
const waterBasin = Object.freeze({
  id: 'forecourt_stable_watering_pool',
  surfaceY: toWorldY(TROUGH_Y1 - 1),
  bottomY: toWorldY(TROUGH_Y0),
  min: Object.freeze({
    x: toWorldX(TROUGH_X0),
    y: toWorldY(TROUGH_Y0),
    z: toWorldZ(TROUGH_Z0),
  }),
  max: Object.freeze({
    x: toWorldX(TROUGH_X1 + 1),
    y: toWorldY(TROUGH_Y1),
    z: toWorldZ(TROUGH_Z1 + 1),
  }),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'forecourt_stable_watering_pool',
    kind: 'horse_watering_trough',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 431,
    spillRimY: toWorldY(TROUGH_Y1),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'forecourt_stable_watering_pool_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: toWorldX((TROUGH_X0 + TROUGH_X1 + 1) * 0.5),
          y: toWorldY(TROUGH_Y1),
          z: toWorldZ((TROUGH_Z0 + TROUGH_Z1 + 1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.24,
      }),
      Object.freeze({
        id: 'forecourt_stable_watering_pool_inlet',
        kind: 'inlet',
        localPos: Object.freeze({
          x: toWorldX((TROUGH_X0 + TROUGH_X1 + 1) * 0.5),
          y: toWorldY(TROUGH_Y1 + 3),
          z: toWorldZ(TROUGH_Z0 + 0.5),
        }),
        normal: Object.freeze({ x: 0, y: -0.6, z: 0.8 }),
        radiusM: 0.14,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'forecourt_stable_watering_pool_source',
    kind: 'spout_inlet',
    containerId: 'forecourt_stable_watering_pool',
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: toWorldX((TROUGH_X0 + TROUGH_X1 + 1) * 0.5),
      y: toWorldY(TROUGH_Y1 + 3),
      z: toWorldZ(TROUGH_Z0 + 0.5),
    }),
    normal: Object.freeze({ x: 0, y: -0.6, z: 0.8 }),
    radiusM: 0.14,
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 9.1875,
  depthM: 7.75,
  storeyHeightsM: Object.freeze([STORY1_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5625,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'three_bay_timber_stable_verandah_and_trough_facade',
      planeCoordM: 3.875,
      normal: Object.freeze([0, 0, 1]),
      spanM: 9.1875,
      flushFace: false,
      cornerType: 'stone_quoin_and_oak_post',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'stepped_buttress_and_lean_to_service_facade',
      planeCoordM: -3.875,
      normal: Object.freeze([0, 0, -1]),
      spanM: 9.1875,
      flushFace: false,
      cornerType: 'stone_quoin_and_oak_post',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_feed_lean_to_and_gable_facade',
      planeCoordM: -4.5938,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 7.75,
      flushFace: false,
      cornerType: 'stone_quoin_and_oak_post',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_tack_room_gable_and_sign_facade',
      planeCoordM: 4.5938,
      normal: Object.freeze([1, 0, 0]),
      spanM: 7.75,
      flushFace: false,
      cornerType: 'stone_quoin_and_oak_post',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      kind: 'main_door',
      side: 'front',
      clearWidthM: r4(26 * VS),
      clearHeightM: r4(38 * VS),
      localPos: Object.freeze([toWorldX(A + 44), 0, toWorldZ(D)]),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-4.5938, -3.875]),
    Object.freeze([4.5938, -3.875]),
    Object.freeze([4.5938, 3.875]),
    Object.freeze([-4.5938, 3.875]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'plinth', materialKey: MAT_STONE, surfaceKit: 'cobble_plinth_weathered' }),
    Object.freeze({ zone: 'dado', materialKey: MAT_ASHLAR, surfaceKit: 'coursed_cobble_ashlar' }),
    Object.freeze({ zone: 'upper_wall', materialKey: MAT_PLASTER, surfaceKit: 'warm_lime_plaster_half_timber' }),
    Object.freeze({ zone: 'frame', materialKey: MAT_TIMBER, surfaceKit: 'postroad_dark_oak_beams' }),
    Object.freeze({ zone: 'roof', materialKey: MAT_TILE, surfaceKit: 'cedar_wood_shingle_courses' }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_hay_hoist_pulley', kind: 'hoist_pulley', side: 'front', localPos: Object.freeze([toWorldX(MID), toWorldY(PLATE + 22), toWorldZ(D + 12)]) }),
    Object.freeze({ id: 'fix_horseshoe_sign', kind: 'hanging_sign', side: 'front', localPos: Object.freeze([toWorldX(B + 4), toWorldY(GRADE + 32), toWorldZ(D + 3)]) }),
    Object.freeze({ id: 'fix_ridge_weathercock', kind: 'weathervane', side: 'roof', localPos: Object.freeze([toWorldX(MID + 26), toWorldY(PLATE + 39), toWorldZ(MID_Z)]) }),
    Object.freeze({ id: 'fix_watering_trough', kind: 'fluid_container', side: 'front', localPos: Object.freeze([toWorldX((TROUGH_X0 + TROUGH_X1 + 1) * 0.5), toWorldY(TROUGH_Y1), toWorldZ((TROUGH_Z0 + TROUGH_Z1 + 1) * 0.5)]) }),
  ]),
});

// Reconciled 12-socket union (`la24` 5 sockets + `p4s2` 7 sockets)
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    label: '驿道马厩三连马栏通道',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(A + 44), y: 0, z: toWorldZ(D + 20) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(A + 44), y: 0, z: toWorldZ(D) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(A + 44), y: 0, z: toWorldZ(D - 10) }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    label: '钉掌修鞍作业台',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(TACK_X + 18), y: 0, z: toWorldZ(MID_Z + 12) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(TACK_X + 24), y: 0, z: toWorldZ(MID_Z) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(TACK_X + 16), y: 0, z: toWorldZ(MID_Z + 14) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    label: '马厩草料与干草补给箱',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(TACK_X + 16), y: 0, z: toWorldZ(C + 26) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(TACK_X + 16), y: 0, z: toWorldZ(C + 16) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(TACK_X + 16), y: 0, z: toWorldZ(C + 28) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    label: '马廊防风马灯',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(A + 30), y: 0, z: toWorldZ(D + 12) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(A + 30), y: toWorldY(GRADE + 36), z: toWorldZ(D + 4) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(A + 30), y: 0, z: toWorldZ(D + 14) }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_basin_water_draw',
    kind: 'water',
    label: '前庭石槽汲水点',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(37), y: 0, z: toWorldZ(D + 20) }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(37), y: toWorldY(TROUGH_Y1), z: toWorldZ(TROUGH_Z1) }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(37), y: 0, z: toWorldZ(D + 22) }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_hay_hoist_control',
    kind: 'control',
    label: '拉动草楼铁滑轮吊钩',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID), y: 0, z: toWorldZ(D + 14) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID), y: toWorldY(PLATE + 20), z: toWorldZ(D + 12) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(MID), y: 0, z: toWorldZ(D + 18) }) }),
  }),
  Object.freeze({
    id: 'sock_tack_feed_chest',
    kind: 'storage',
    label: '开启鞍具与燕麦料柜',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(B - 18), y: 0, z: toWorldZ(MID_Z + 10) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(B - 10), y: toWorldY(GRADE + 12), z: toWorldZ(MID_Z) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(B - 18), y: 0, z: toWorldZ(MID_Z + 14) }) }),
  }),
  Object.freeze({
    id: 'sock_postroad_fare_board',
    kind: 'text',
    label: '查阅驿道换马价目木牌',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(TACK_X + 6), y: 0, z: toWorldZ(D + 10) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(TACK_X + 6), y: toWorldY(GRADE + 22), z: toWorldZ(D + 2) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(TACK_X + 6), y: 0, z: toWorldZ(D + 14) }) }),
  }),
  Object.freeze({
    id: 'sock_horse_watering_trough',
    kind: 'water',
    label: '饮马石槽打水喂马',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(37), y: 0, z: toWorldZ(D + 19) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(37), y: toWorldY(TROUGH_Y1), z: toWorldZ(TROUGH_Z1) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(37), y: 0, z: toWorldZ(D + 21) }) }),
  }),
  Object.freeze({
    id: 'sock_stable_lantern_switch',
    kind: 'light',
    label: '拨亮檐下防风铁马灯',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(TACK_X), y: 0, z: toWorldZ(D + 12) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(TACK_X), y: toWorldY(GRADE + 36), z: toWorldZ(D + 4) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(TACK_X), y: 0, z: toWorldZ(D + 16) }) }),
  }),
  Object.freeze({
    id: 'sock_farrier_anvil_clue',
    kind: 'clue',
    label: '查验门廊马掌钉铁砧',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(TACK_X - 10), y: 0, z: toWorldZ(D + 16) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(TACK_X - 10), y: toWorldY(GRADE + 10), z: toWorldZ(D + 11) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(TACK_X - 10), y: 0, z: toWorldZ(D + 20) }) }),
  }),
  Object.freeze({
    id: 'sock_horseshoe_sign_control',
    kind: 'control',
    label: '拨动铁艺马蹄铁驿牌',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(B + 4), y: 0, z: toWorldZ(D + 10) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(B + 4), y: toWorldY(GRADE + 32), z: toWorldZ(D + 3) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(B + 4), y: 0, z: toWorldZ(D + 14) }) }),
  }),
]);

// Total storage slots = 12 (`supply_storage_chest`) + 24 (`port_tack_feed_chest`) = 36
export const furnishingMeta = Object.freeze({
  familyId: 'homeland_waystation_stable',
  variantId: 'la24_human_postroad_stable',
  storageProfile: Object.freeze({
    kind: 'tack_and_feed_supply_chests',
    slots: 36,
  }),
  interactionSockets,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: HOIST_NODE,
    node: HOIST_NODE,
    label: '草楼铁滑轮吊钩',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.2,
    speed: 1.3,
    phase: 0.0,
    pivot: Object.freeze([toWorldX(MID + 0.5), toWorldY(PLATE + 23), toWorldZ(D + 12.5)]),
  }),
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    label: '铁艺马蹄铁驿牌',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.16,
    speed: 1.55,
    phase: 0.5,
    pivot: Object.freeze([toWorldX(B + 5), toWorldY(GRADE + 39), toWorldZ(D + 3)]),
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    label: '屋脊青铜风向标',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.45,
    pivot: Object.freeze([toWorldX(MID + 26.5), toWorldY(PLATE + 39), toWorldZ(MID_Z + 0.5)]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'main_threshold_door',
      kind: 'door',
      socket: 'sock_main_threshold_door',
      at: Object.freeze([toWorldX(A + 44), 0, toWorldZ(D)]),
    }),
    Object.freeze({
      id: 'primary_work_station',
      kind: 'station',
      socket: 'sock_primary_work_station',
      domain: 'farrier_crafting',
      at: Object.freeze([toWorldX(TACK_X + 24), 0, toWorldZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'supply_storage_chest',
      kind: 'storage',
      socket: 'sock_supply_storage_chest',
      accepts: Object.freeze(['goods', 'supplies', 'hay']),
      slots: 12,
      at: Object.freeze([toWorldX(TACK_X + 16), 0, toWorldZ(C + 16)]),
    }),
    Object.freeze({
      id: 'hearth_lantern_light',
      kind: 'light',
      socket: 'sock_hearth_lantern_light',
      at: Object.freeze([toWorldX(A + 30), toWorldY(GRADE + 36), toWorldZ(D + 4)]),
    }),
    Object.freeze({
      id: 'basin_water_draw',
      kind: 'water',
      socket: 'sock_basin_water_draw',
      at: Object.freeze([toWorldX(37), toWorldY(TROUGH_Y1), toWorldZ(TROUGH_Z1)]),
    }),
    Object.freeze({
      id: 'port_hay_hoist_control',
      kind: 'control',
      socket: 'sock_hay_hoist_control',
      node: HOIST_NODE,
      at: Object.freeze([toWorldX(MID + 0.5), toWorldY(PLATE + 23), toWorldZ(D + 12.5)]),
    }),
    Object.freeze({
      id: 'port_tack_feed_chest',
      kind: 'storage',
      socket: 'sock_tack_feed_chest',
      accepts: Object.freeze(['saddles', 'horseshoes', 'oats', 'bridles']),
      slots: 24,
      at: Object.freeze([toWorldX(B - 10), toWorldY(GRADE + 12), toWorldZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'port_postroad_fare_board',
      kind: 'text',
      socket: 'sock_postroad_fare_board',
      at: Object.freeze([toWorldX(TACK_X + 6), toWorldY(GRADE + 22), toWorldZ(D + 2)]),
    }),
    Object.freeze({
      id: 'port_horse_watering_trough',
      kind: 'water',
      socket: 'sock_horse_watering_trough',
      at: Object.freeze([toWorldX(37), toWorldY(TROUGH_Y1), toWorldZ(TROUGH_Z1)]),
    }),
    Object.freeze({
      id: 'port_stable_lantern_switch',
      kind: 'light',
      socket: 'sock_stable_lantern_switch',
      at: Object.freeze([toWorldX(TACK_X), toWorldY(GRADE + 36), toWorldZ(D + 4)]),
    }),
    Object.freeze({
      id: 'port_farrier_anvil_clue',
      kind: 'clue',
      socket: 'sock_farrier_anvil_clue',
      at: Object.freeze([toWorldX(TACK_X - 10), toWorldY(GRADE + 10), toWorldZ(D + 11)]),
    }),
    Object.freeze({
      id: 'port_horseshoe_sign_control',
      kind: 'control',
      socket: 'sock_horseshoe_sign_control',
      node: SIGN_NODE,
      at: Object.freeze([toWorldX(B + 5), toWorldY(GRADE + 39), toWorldZ(D + 3)]),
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
  shortName: 'human_postroad_stable',
  name: '驿道马棚',
  nameEn: 'Post-Road Timber Relay Stable',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  minY: r4(ORIGIN_Y),
  waterBasin,
  frontageSpec,
});

function buildInteriorMeta(mapper) {
  return Object.freeze({
    plan: facadePlan,
    storyHeightsMeters: Object.freeze([STORY1_M]),
    doorClearanceMeters: Object.freeze({
      width: r4(26 * VS),
      height: r4(38 * VS),
    }),
    doorBaseY: 0,
    door: Object.freeze({
      cellX: A + 44,
      cellY: GRADE,
      cellZ: D,
      widthCells: 26,
      heightCells: 38,
    }),
    footprintMeters: Object.freeze([
      r4((B - A - 8) * VS),
      r4((D - C - 8) * VS),
    ]),
    rooms: Object.freeze([
      Object.freeze({
        id: 'postroad_three_bay_stable_hall',
        name: '三隔间干草马厩走廊与侧翼鞍具草料储藏室',
        floor: 0,
        floorY: 0,
        ceilingM: STORY1_M,
        kind: 'postroad_stable',
      }),
    ]),
    waterCavities: Object.freeze([
      Object.freeze({
        id: 'forecourt_stable_watering_trough',
        kind: 'horse_watering_trough',
        bedYMeters: mapper.toY(TROUGH_Y0),
        rimYMeters: mapper.toY(TROUGH_Y1),
        surfaceYMeters: mapper.toY(TROUGH_Y1 - 1),
        boundsVoxels: Object.freeze({
          x0: TROUGH_X0,
          y0: TROUGH_Y0,
          z0: TROUGH_Z0,
          x1: TROUGH_X1,
          y1: TROUGH_Y1,
          z1: TROUGH_Z1,
        }),
      }),
    ]),
  });
}

export const interiorMeta = buildInteriorMeta({
  toX: (x) => toWorldX(x),
  toY: (y) => toWorldY(y),
  toZ: (z) => toWorldZ(z),
});

function orthoPaint(kind, hex, plane, opts = {}) {
  const fn = paint(kind, hex, { plane, ...opts });
  const qAxis = opts.quantizeNormal ?? 1;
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
    plinthXY: orthoPaint('ashlar', 0x5c5851, 'xy', { courseH: 6, blockW: 14 }),
    plinthZY: orthoPaint('ashlar', 0x5c5851, 'zy', { courseH: 6, blockW: 14 }),
    plinthXZ: orthoPaint('ashlar', 0x67635b, 'xz', { blockW: 10, blockD: 10 }),
    plinthFlat: 0x5c5851,
    cobbleXY: orthoPaint('ashlar', 0x8e887e, 'xy', { courseH: 6, blockW: 12 }),
    cobbleZY: orthoPaint('ashlar', 0x8e887e, 'zy', { courseH: 6, blockW: 12 }),
    cobbleXZ: orthoPaint('ashlar', 0x847e74, 'xz', { blockW: 8, blockD: 8 }),
    quoinXY: orthoPaint('ashlar', 0xb2aba0, 'xy', { courseH: 6, blockW: 12 }),
    quoinZY: orthoPaint('ashlar', 0xb2aba0, 'zy', { courseH: 6, blockW: 12 }),
    quoinFlat: 0xb2aba0,
    plasterXY: orthoPaint('plaster', 0xe2d6c0, 'xy', { variance: 0.06 }),
    plasterZY: orthoPaint('plaster', 0xe2d6c0, 'zy', { variance: 0.06 }),
    darkOakXY: orthoPaint('timber', 0x46301f, 'xy'),
    darkOakZY: orthoPaint('timber', 0x46301f, 'zy'),
    darkOakFlat: 0x46301f,
    warmPineXY: orthoPaint('timber', 0x885c36, 'xy'),
    warmPineZY: orthoPaint('timber', 0x885c36, 'zy'),
    warmPineFlat: 0x885c36,
    shingleWarm: orthoPaint('tile', 0x6e4734, 'xz', { courseH: 4, blockW: 8 }),
    shingleDark: orthoPaint('tile', 0x553627, 'xz', { courseH: 4, blockW: 8 }),
    hayGold: paint('plaster', 0xcfa447, { variance: 0.08 }),
    hayDeep: paint('plaster', 0xa68136, { variance: 0.07 }),
    leatherBrown: paint('plaster', 0x6c3822, { variance: 0.06 }),
    wroughtIron: paint('metal', 0x34383e, { variance: 0.05 }),
    ironFlat: 0x34383e,
    brass: paint('metal', 0xcfa040, { variance: 0.05 }),
    brassBright: 0xd4a644,
    crimsonFlat: 0x922e2a,
    lamp: 0xefd07c,
  };
}

function addStableLantern(g, x, y, z, P) {
  clampBox(g, x - 1, y + 3, z - 1, x + 1, y + 4, z + 1, P.wroughtIron, MAT_METAL);
  clampBox(g, x - 1, y, z - 1, x + 1, y + 2, z + 1, P.lamp, MAT_LAMP);
  clampBox(g, x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, P.wroughtIron, MAT_METAL);
}

function addKneeBrace(g, x0, y0, z0, dx, dy, dz, steps, P) {
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bx = Math.round(x0 + dx * t);
    const by = Math.round(y0 + dy * t);
    const bz = Math.round(z0 + dz * t);
    clampBox(g, bx - 1, by - 1, bz - 1, bx + 1, by + 1, bz + 1, P.darkOakFlat, MAT_TIMBER);
  }
}

function addBannerMount(g, face, plane, uCenter, rodY, halfW, outD, P) {
  const wf = semanticWallFrame(g, face, plane, MAT_IRON);
  wf(uCenter - halfW + 1, rodY - 1, 0, uCenter - halfW + 2, rodY + 1, outD, P.ironFlat, MAT_IRON);
  wf(uCenter + halfW - 2, rodY - 1, 0, uCenter + halfW - 1, rodY + 1, outD, P.ironFlat, MAT_IRON);
  wf(uCenter - halfW - 1, rodY, outD, uCenter + halfW + 1, rodY + 1, outD + 1, P.ironFlat, MAT_IRON);
  for (const frac of [-0.4, 0, 0.4]) {
    const cu = Math.round(uCenter + frac * (halfW * 2));
    wf(cu - 1, rodY, outD, cu + 1, rodY + 1, outD + 1, P.brassBright, MAT_BRASS);
  }
}

function cutStableWindow(g, face, plane, uCenter, vBase, halfW, winH, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const wf = semanticWallFrame(g, face, plane, MAT_TIMBER);
  const vTop = vBase + winH;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;

  // 1. Frame sill, lintel & jambs FIRST
  wf(u0 - 2, vBase - 2, -2, u1 + 2, vBase - 1, 2, P.quoinFlat, MAT_ASHLAR);
  wf(u0 - 2, vTop + 1, -2, u1 + 2, vTop + 3, 2, P.darkOakFlat, MAT_TIMBER);
  wf(u0 - 2, vBase, -1, u0 - 1, vTop, 1, P.darkOakFlat, MAT_TIMBER);
  wf(u1 + 1, vBase, -1, u1 + 2, vTop, 1, P.darkOakFlat, MAT_TIMBER);

  // 2. Carve unobstructed reveal cavity AFTER frame (d = -6..+2)
  const p0 = side ? [plane + sign * -6, vBase, u0] : [u0, vBase, plane + sign * -6];
  const p1 = side ? [plane + sign * 2, vTop, u1] : [u1, vTop, plane + sign * 2];
  g.clearBox(
    Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2]),
  );

  // 3. Exterior timber mullions at d = 0..1 (strictly separated from glass at d = -3.0)
  wf(uCenter, vBase, 0, uCenter, vTop, 1, P.warmPineFlat, MAT_TIMBER);
  const vMid = vBase + Math.floor(winH * 0.5);
  wf(u0, vMid, 0, u1, vMid, 1, P.warmPineFlat, MAT_TIMBER);

  // 4. Register translucent glass pane cleanly inside empty air reveal at d = -3.0 (0% occlusion)
  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: vBase + winH * 0.5 + 0.5,
    d: -3.0,
    size: [r4((halfW * 2 - 1) * VS), r4((winH - 1) * VS)],
    tint: 0x9ac6d8,
    opacity: 0.38,
  });
}

// Separable canonical-material kinetic submeshes
function buildHoistHookSubGrid(P) {
  const sg = new VoxelCraftGrid(7, 16, 7, { voxelSizeMeters: VS });
  // Iron pulley clevis & bronze sheave at top (y = 10..15)
  sg.box(2, 11, 2, 4, 15, 4, P.wroughtIron, MAT_METAL);
  sg.box(1, 12, 1, 5, 14, 5, P.brass, MAT_BRASS);
  // Taut hemp hoist rope (y = 4..10)
  sg.box(3, 4, 3, 3, 10, 3, P.warmPineFlat, MAT_TIMBER);
  // Heavy forged-iron hay bale hook at bottom (y = 0..3)
  sg.box(2, 2, 2, 4, 3, 4, P.wroughtIron, MAT_METAL);
  sg.box(1, 0, 3, 5, 2, 3, P.ironFlat, MAT_IRON);
  sg.box(1, 1, 3, 2, 2, 3, P.brassBright, MAT_BRASS);
  return sg;
}

function buildHorseshoeSignSubGrid(P) {
  const sg = new VoxelCraftGrid(11, 13, 4, { voxelSizeMeters: VS });
  // Top hanging rings
  sg.box(2, 10, 1, 3, 12, 2, P.ironFlat, MAT_IRON);
  sg.box(7, 10, 1, 8, 12, 2, P.ironFlat, MAT_IRON);
  // Oak sign plaque
  sg.box(1, 1, 1, 9, 9, 2, P.darkOakFlat, MAT_TIMBER);
  sg.box(2, 2, 1, 8, 8, 2, P.warmPineFlat, MAT_TIMBER);
  // Raised brass horseshoe emblem on front and back
  sg.box(3, 3, 0, 7, 7, 3, P.brassBright, MAT_BRASS);
  sg.clearBox(4, 3, 0, 6, 5, 3);
  sg.box(4, 3, 1, 6, 5, 2, P.warmPineFlat, MAT_TIMBER);
  return sg;
}

function buildWeathercockSubGrid(P) {
  const sg = new VoxelCraftGrid(13, 8, 5, { voxelSizeMeters: VS });
  sg.box(6, 0, 2, 6, 6, 2, P.ironFlat, MAT_IRON);
  sg.box(5, 0, 1, 7, 1, 3, P.brass, MAT_BRASS);
  // Compact arrow bar & galloping horse crest (7 vox total above ridge -> stays within ±5% Y bounds)
  sg.box(1, 4, 2, 11, 5, 2, P.brassBright, MAT_BRASS);
  sg.box(1, 3, 2, 3, 6, 2, P.crimsonFlat, MAT_BRASS);
  sg.box(9, 3, 2, 12, 6, 2, P.brassBright, MAT_BRASS);
  sg.box(4, 6, 2, 8, 7, 2, P.brass, MAT_BRASS);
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

function buildPostroadStable(g, P, glassSpecs, clothSpecs) {
  // 1. Solid Grounded Cobblestone Stable Plinth & Front Relay Forecourt (100% solid gy = 0..GRADE+2)
  clampBox(g, A - 3, 0, C - 3, B + 3, GRADE + 1, D + 3, P.plinthXZ, MAT_STONE);
  clampBox(g, A - 3, 0, C - 3, B + 3, GRADE + 1, C - 2, P.plinthXY, MAT_STONE);
  clampBox(g, A - 3, 0, D + 2, B + 3, GRADE + 1, D + 3, P.plinthXY, MAT_STONE);
  clampBox(g, A - 3, 0, C - 3, A - 2, GRADE + 1, D + 3, P.plinthZY, MAT_STONE);
  clampBox(g, B + 2, 0, C - 3, B + 3, GRADE + 1, D + 3, P.plinthZY, MAT_STONE);
  clampBox(g, A - 2, GRADE + 1, C - 2, B + 2, GRADE + 2, D + 2, P.cobbleXZ, MAT_ASHLAR);
  // Front cobble relay apron grounded 100% to gy = 0
  clampBox(g, A - 2, 0, D + 3, B + 2, GRADE + 1, D + 18, P.plinthXZ, MAT_STONE);
  clampBox(g, A - 2, 0, D + 17, B + 2, GRADE + 1, D + 18, P.plinthXY, MAT_STONE);

  // 2. Main Stable & East Tack-Room Envelope (Stone Dwarf Walls + Half-Timbered Upper Walls)
  const WT = 4;
  const dwarfY = GRADE + 22; // 36

  // Stone dwarf walls on Rear, West, East, and East Tack-Room front
  clampBox(g, A, GRADE + 2, C, B, dwarfY, C + WT, P.cobbleXY, MAT_ASHLAR);
  clampBox(g, A, GRADE + 2, C, A + WT, dwarfY, D, P.cobbleZY, MAT_ASHLAR);
  clampBox(g, B - WT, GRADE + 2, C, B, dwarfY, D, P.cobbleZY, MAT_ASHLAR);
  clampBox(g, TACK_X, GRADE + 2, D - WT, B, dwarfY, D, P.cobbleXY, MAT_ASHLAR);

  // Half-timbered plaster upper walls (gy = dwarfY+1 .. PLATE)
  clampBox(g, A, dwarfY + 1, C, B, PLATE, C + WT, P.plasterXY, MAT_PLASTER);
  clampBox(g, A, dwarfY + 1, C, A + WT, PLATE, D, P.plasterZY, MAT_PLASTER);
  clampBox(g, B - WT, dwarfY + 1, C, B, PLATE, D, P.plasterZY, MAT_PLASTER);
  clampBox(g, TACK_X, dwarfY + 1, D - WT, B, PLATE, D, P.plasterXY, MAT_PLASTER);

  // Timber sill-beam at dwarfY and wall-plate collar at PLATE
  clampBox(g, A - 2, dwarfY - 1, C - 2, B + 2, dwarfY + 1, D + 2, P.darkOakFlat, MAT_TIMBER);
  g.clearBox(A + WT + 1, dwarfY - 1, C + WT + 1, B - WT - 1, dwarfY + 1, D - WT - 1);
  // Clear front stable stall openings below timber lintel
  g.clearBox(A + 4, GRADE + 2, D - 4, TACK_X - 2, PLATE - 6, D + 3);
  clampBox(g, A - 2, PLATE - 3, C - 2, B + 2, PLATE + 1, D + 2, P.darkOakFlat, MAT_TIMBER);
  g.clearBox(A + WT + 1, PLATE - 3, C + WT + 1, B - WT - 1, PLATE + 1, D - WT - 1);

  // Corner stone quoins & heavy oak posts grounded 100% to gy = 0
  for (const cx of [A, B]) {
    for (const cz of [C, D]) {
      clampBox(g, cx - 2, 0, cz - 2, cx + 2, dwarfY, cz + 2, P.quoinXY, MAT_ASHLAR);
      clampBox(g, cx - 2, dwarfY + 1, cz - 2, cx + 2, PLATE, cz + 2, P.darkOakFlat, MAT_TIMBER);
    }
  }
  // Vertical half-timber studs along Rear, West & East upper walls
  for (let tx = A + 16; tx <= B - 16; tx += 16) {
    clampBox(g, tx - 1, dwarfY + 1, C - 1, tx + 1, PLATE, C + 1, P.darkOakXY, MAT_TIMBER);
  }
  for (let tz = C + 16; tz <= D - 16; tz += 16) {
    clampBox(g, A - 1, dwarfY + 1, tz - 1, A + 1, PLATE, tz + 1, P.darkOakZY, MAT_TIMBER);
    clampBox(g, B - 1, dwarfY + 1, tz - 1, B + 1, PLATE, tz + 1, P.darkOakZY, MAT_TIMBER);
  }

  // 3. Front Facade (South, z = D = 124): 3 Horse-Stall Bays, Half Doors, Hitching Rails & Watering Trough
  const bayPosts = [A + 2, A + 30, A + 58, TACK_X];
  for (const px of bayPosts) {
    clampBox(g, px - 3, 0, D - 2, px + 3, GRADE + 8, D + 2, P.quoinXY, MAT_ASHLAR);
    clampBox(g, px - 2, GRADE + 8, D - 1, px + 2, PLATE - 2, D + 1, P.darkOakXY, MAT_TIMBER);
    addKneeBrace(g, px, PLATE - 14, D, px < MID ? 8 : -8, 10, 0, 5, P);
  }
  // 3 Wide Half-Height Dutch Timber Horse-Stall Doors with iron hinges (bay 1 right leaf open for walkability)
  for (let b = 0; b < 3; b += 1) {
    const x0 = bayPosts[b] + 3;
    const x1 = bayPosts[b + 1] - 3;
    const bMid = Math.floor((x0 + x1) / 2);
    if (b === 1) {
      // Central bay kept completely open for unobstructed main stable entry (doors folded inward!)
      clampBox(g, x0, GRADE + 3, D - 12, x0 + 2, GRADE + 20, D - 2, P.warmPineZY, MAT_TIMBER);
      clampBox(g, x1 - 2, GRADE + 3, D - 12, x1, GRADE + 20, D - 2, P.warmPineZY, MAT_TIMBER);
      clampBox(g, x0, GRADE + 8, D - 11, x0 + 2, GRADE + 9, D - 2, P.wroughtIron, MAT_METAL);
      clampBox(g, x1 - 2, GRADE + 8, D - 11, x1, GRADE + 9, D - 2, P.wroughtIron, MAT_METAL);
    } else {
      clampBox(g, x0, GRADE + 3, D - 1, bMid - 1, GRADE + 20, D + 1, P.warmPineXY, MAT_TIMBER);
      clampBox(g, x0, GRADE + 7, D - 1, bMid - 1, GRADE + 8, D + 1, P.wroughtIron, MAT_METAL);
      clampBox(g, x0, GRADE + 16, D - 1, bMid - 1, GRADE + 17, D + 1, P.wroughtIron, MAT_METAL);
      clampBox(g, x1 - 2, GRADE + 3, D - 11, x1, GRADE + 20, D - 1, P.warmPineZY, MAT_TIMBER);
    }
    clampBox(g, x0 - 2, PLATE - 8, D - 2, x1 + 2, PLATE - 4, D + 2, P.darkOakFlat, MAT_TIMBER);
  }

  // Front Overhanging Verandah Eave Posts (grounded to gy = 0) & Sloped Shingle Awning
  for (const px of [A + 2, A + 38, TACK_X, B - 2]) {
    clampBox(g, px - 2, 0, D + 13, px + 2, GRADE + 6, D + 17, P.plinthXY, MAT_STONE);
    clampBox(g, px - 1, GRADE + 6, D + 14, px + 1, PLATE - 8, D + 16, P.darkOakXY, MAT_TIMBER);
    addKneeBrace(g, px, PLATE - 18, D + 15, 0, 10, -10, 5, P);
  }
  clampBox(g, A - 2, PLATE - 10, D + 14, B + 2, PLATE - 7, D + 16, P.darkOakFlat, MAT_TIMBER);
  for (let i = 0; i < 16; i += 2) {
    const ay = PLATE + 1 - Math.floor(i * 0.55);
    clampBox(g, A - 3, ay, D + 1 + i, B + 3, ay + 1, D + 2 + i, (i >> 1) & 1 ? P.shingleDark : P.shingleWarm, MAT_TILE);
  }

  // Exterior Dry-Stone Horse Watering Trough on Front-West Forecourt (closed shell, ZERO static water!)
  clampBox(g, TROUGH_X0 - 2, 0, TROUGH_Z0 - 2, TROUGH_X1 + 2, TROUGH_Y1, TROUGH_Z1 + 2, P.quoinXY, MAT_ASHLAR);
  clampBox(g, TROUGH_X0 - 2, TROUGH_Y1 - 1, TROUGH_Z0 - 2, TROUGH_X1 + 2, TROUGH_Y1, TROUGH_Z1 + 2, P.quoinFlat, MAT_ASHLAR);
  g.clearBox(TROUGH_X0, TROUGH_Y0, TROUGH_Z0, TROUGH_X1, TROUGH_Y1 + 2, TROUGH_Z1);
  clampBox(g, TROUGH_X0, 0, TROUGH_Z0, TROUGH_X1, TROUGH_Y0 - 1, TROUGH_Z1, P.plinthXZ, MAT_STONE);
  // Stone trough pump post & bronze spout inlet at north rim
  const spX = Math.floor((TROUGH_X0 + TROUGH_X1) * 0.5);
  clampBox(g, spX - 2, 0, TROUGH_Z0 - 4, spX + 2, TROUGH_Y1 + 6, TROUGH_Z0 - 1, P.plinthXY, MAT_STONE);
  clampBox(g, spX - 1, TROUGH_Y1 + 2, TROUGH_Z0 - 1, spX + 1, TROUGH_Y1 + 4, TROUGH_Z0 + 1, P.brass, MAT_BRASS);

  // Farrier's oak stump & forged-iron shoeing anvil on forecourt + postroad fare notice board
  clampBox(g, TACK_X - 12, GRADE + 2, D + 9, TACK_X - 8, GRADE + 8, D + 13, P.darkOakXY, MAT_TIMBER);
  clampBox(g, TACK_X - 13, GRADE + 9, D + 10, TACK_X - 7, GRADE + 11, D + 12, P.wroughtIron, MAT_METAL);
  clampBox(g, TACK_X + 3, GRADE + 16, D + 1, TACK_X + 9, GRADE + 26, D + 2, P.darkOakFlat, MAT_TIMBER);
  clampBox(g, TACK_X + 4, GRADE + 17, D + 2, TACK_X + 8, GRADE + 25, D + 2, P.warmPineFlat, MAT_TIMBER);

  // Grounded Hitching Posts & Horizontal Hitching Rail on Front-East Forecourt (gy = 0)
  for (const hx of [A + 62, A + 82, TACK_X + 2]) {
    clampBox(g, hx - 2, 0, D + 12, hx + 2, GRADE + 5, D + 16, P.plinthXY, MAT_STONE);
    clampBox(g, hx - 1, GRADE + 5, D + 13, hx + 1, GRADE + 17, D + 15, P.darkOakXY, MAT_TIMBER);
  }
  clampBox(g, A + 62, GRADE + 14, D + 13, TACK_X + 2, GRADE + 16, D + 15, P.warmPineFlat, MAT_TIMBER);

  // Forged-iron wall bracket on East corner for kinetic `stable_horseshoe_sign`
  clampBox(g, B, GRADE + 39, D + 1, B + 8, GRADE + 41, D + 4, P.wroughtIron, MAT_METAL);

  // East Tack-Room Front Door & Showcase Window (+1 glassPane)
  const wfFront = semanticWallFrame(g, 'front', D, MAT_ASHLAR);
  g.clearBox(TACK_X + 12, GRADE + 2, D - 5, TACK_X + 26, GRADE + 36, D + 3);
  archRing(wfFront, {
    center: TACK_X + 19,
    spring: GRADE + 28,
    radius: 7,
    thickness: 3,
    depth: 4,
    stone: P.quoinFlat,
    joint: 0x4f4b44,
    key: P.brassBright,
  });
  cutStableWindow(g, 'front', D, TACK_X + 19, GRADE + 42, 6, 12, P, glassSpecs);

  // Warm Postroad Horse Lanterns (`emissive_lamp`)
  addStableLantern(g, A + 30, GRADE + 36, D + 4, P);
  addStableLantern(g, TACK_X, GRADE + 36, D + 4, P);
  addStableLantern(g, A + 38, PLATE - 15, D + 17, P);
  addStableLantern(g, B - 4, PLATE - 15, D + 17, P);

  // 4. Walkable Interior: 3 Straw-Floored Horse Stalls & East Tack/Feed Storage Room
  clampBox(g, TACK_X, GRADE + 2, C + WT, TACK_X + 3, PLATE - 2, D - WT, P.warmPineZY, MAT_TIMBER);
  g.clearBox(TACK_X - 1, GRADE + 2, D - 24, TACK_X + 4, GRADE + 36, D - 8);

  for (const dx of [A + 30, A + 58]) {
    clampBox(g, dx - 1, GRADE + 2, C + WT, dx + 1, GRADE + 22, D - 28, P.warmPineZY, MAT_TIMBER);
    clampBox(g, dx - 1, GRADE + 22, D - 30, dx + 1, PLATE - 2, D - 27, P.darkOakFlat, MAT_TIMBER);
  }
  // Golden straw bedding & rear corner hay mangers inside all 3 horse stalls
  for (let b = 0; b < 3; b += 1) {
    const sx0 = bayPosts[b] + 4;
    const sx1 = bayPosts[b + 1] - 4;
    clampBox(g, sx0, GRADE + 1, C + 8, sx1, GRADE + 2, D - 32, P.hayGold, MAT_THATCH);
    clampBox(g, sx0, GRADE + 2, C + 6, sx0 + 10, GRADE + 12, C + 14, P.darkOakFlat, MAT_TIMBER);
    clampBox(g, sx0 + 1, GRADE + 11, C + 7, sx0 + 9, GRADE + 14, C + 13, P.hayDeep, MAT_THATCH);
  }
  // East Tack & Feed Room Furnishings: Hay Bales, Feed Chest, Saddle Racks & Leather Saddles
  clampBox(g, TACK_X + 8, GRADE + 2, C + 8, B - 8, GRADE + 14, C + 22, P.hayGold, MAT_THATCH);
  clampBox(g, B - 14, GRADE + 2, MID_Z - 10, B - 6, GRADE + 16, MID_Z + 12, P.darkOakFlat, MAT_TIMBER);
  clampBox(g, B - 13, GRADE + 16, MID_Z - 6, B - 7, GRADE + 20, MID_Z + 8, P.leatherBrown, MAT_HIDE);
  clampBox(g, B - 14, GRADE + 6, MID_Z - 10, B - 6, GRADE + 7, MID_Z + 12, P.wroughtIron, MAT_METAL);

  // 5. Rear Facade (North, z = C = 28): Stepped Buttresses, Rear Lean-To Awning & 3 Windows
  const wfRear = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  for (const bx of [A + 22, MID - 14, MID + 14, B - 22]) {
    steppedPier(wfRear, { center: bx, base: 0, spring: PLATE - 4, half: 3, stone: P.quoinFlat, trim: P.plinthFlat });
  }
  for (const [x0, x1] of [[A + 6, MID - 8], [MID + 8, B - 6]]) {
    for (let i = 0; i < 8; i += 2) {
      const ry = PLATE - 4 - Math.floor(i * 0.45);
      clampBox(g, x0, ry, C - 2 - i, x1, ry + 1, C - 1 - i, (i >> 1) & 1 ? P.shingleDark : P.shingleWarm, MAT_TILE);
    }
  }
  for (const su of [A + 36, MID, B - 36]) {
    cutStableWindow(g, 'rear', C, su, dwarfY + 4, 6, 18, P, glassSpecs);
  }
  addStableLantern(g, MID, GRADE + 42, C - 4, P);

  // 6. West & East Facades: Stepped Buttresses, Timber Canopies & Glazed Windows
  const sideFaces = [
    { face: 'left', plane: A, outSign: -1 },
    { face: 'right', plane: B, outSign: 1 },
  ];
  for (const sf of sideFaces) {
    const wf = semanticWallFrame(g, sf.face, sf.plane, MAT_ASHLAR);
    steppedPier(wf, { center: C + 16, base: 0, spring: PLATE - 4, half: 3, stone: P.quoinFlat, trim: P.plinthFlat });
    steppedPier(wf, { center: MID_Z, base: 0, spring: PLATE - 4, half: 3, stone: P.quoinFlat, trim: P.plinthFlat });
    steppedPier(wf, { center: D - 16, base: 0, spring: PLATE - 4, half: 3, stone: P.quoinFlat, trim: P.plinthFlat });

    const pOut = sf.plane + sf.outSign * 10;
    for (const sz of [C + 24, D - 24]) {
      clampBox(g, pOut - 2, 0, sz - 2, pOut + 2, GRADE + 6, sz + 2, P.plinthZY, MAT_STONE);
      clampBox(g, pOut - 1, GRADE + 6, sz - 1, pOut + 1, PLATE - 10, sz + 1, P.darkOakZY, MAT_TIMBER);
      addKneeBrace(g, sf.plane + sf.outSign, PLATE - 20, sz, sf.outSign * 9, 10, 0, 5, P);
    }
    for (let i = 0; i < 12; i += 2) {
      const sy = PLATE - 4 - Math.floor(i * 0.45);
      const ex = sf.plane + sf.outSign * (1 + i);
      clampBox(g, Math.min(ex, ex + sf.outSign), sy, C + 20, Math.max(ex, ex + sf.outSign), sy + 1, D - 20, (i >> 1) & 1 ? P.shingleDark : P.shingleWarm, MAT_TILE);
    }

    for (const sz of [C + 32, D - 32]) {
      cutStableWindow(g, sf.face, sf.plane, sz, dwarfY + 4, 6, 18, P, glassSpecs);
    }
    addStableLantern(g, sf.plane + sf.outSign * 12, GRADE + 38, MID_Z, P);
  }
  // Extra 3rd East Tack-Room Window
  cutStableWindow(g, 'right', B, MID_Z, dwarfY + 4, 5, 16, P, glassSpecs);

  // 7. Wood-Shingle Pitched Roof, Projecting Hay-Hoist Loft Gable & 4 Dormers (gy = PLATE..116)
  const roofOverX = 6;
  const roofOverZ = 6;
  const maxHalfSpan = Math.floor((D - C) / 2) + roofOverZ; // 54
  const roofRise = 38; // ridge at gy = PLATE + 38 = 112

  for (let i = 0; i <= roofRise; i += 1) {
    const ry = PLATE + i;
    const span = Math.max(0, Math.round(maxHalfSpan * (1 - i / roofRise)));
    const zMin = MID_Z - span;
    const zMax = MID_Z + span;

    if (span >= 3) {
      clampBox(g, A, ry, Math.max(C, zMin + 2), A + WT, ry, Math.min(D, zMax - 2), P.plasterZY, MAT_PLASTER);
      clampBox(g, B - WT, ry, Math.max(C, zMin + 2), B, ry, Math.min(D, zMax - 2), P.plasterZY, MAT_PLASTER);
      if (i % 8 === 0) {
        clampBox(g, A - 2, ry, Math.max(C, zMin + 2), A, ry + 1, Math.min(D, zMax - 2), P.darkOakFlat, MAT_TIMBER);
        clampBox(g, B, ry, Math.max(C, zMin + 2), B + 2, ry + 1, Math.min(D, zMax - 2), P.darkOakFlat, MAT_TIMBER);
      }
    }

    const shCol = i % 3 === 0 ? P.shingleDark : P.shingleWarm;
    clampBox(g, A - roofOverX, ry, zMin, B + roofOverX, ry, zMin + 3, shCol, MAT_TILE);
    clampBox(g, A - roofOverX, ry, zMax - 3, B + roofOverX, ry, zMax, shCol, MAT_TILE);

    clampBox(g, A - roofOverX, ry, zMin, A - roofOverX + 1, ry + 1, zMin + 2, P.darkOakFlat, MAT_TIMBER);
    clampBox(g, A - roofOverX, ry, zMax - 2, A - roofOverX + 1, ry + 1, zMax, P.darkOakFlat, MAT_TIMBER);
    clampBox(g, B + roofOverX - 1, ry, zMin, B + roofOverX, ry + 1, zMin + 2, P.darkOakFlat, MAT_TIMBER);
    clampBox(g, B + roofOverX - 1, ry, zMax - 2, B + roofOverX, ry + 1, zMax, P.darkOakFlat, MAT_TIMBER);
  }
  // Ridge beam & weathervane socket (kinetic weathercock mounts cleanly on ridge at MID+26)
  clampBox(g, A - roofOverX, PLATE + roofRise, MID_Z - 2, B + roofOverX, PLATE + roofRise + 2, MID_Z + 2, P.darkOakFlat, MAT_TIMBER);
  clampBox(g, MID + 25, PLATE + roofRise + 1, MID_Z - 1, MID + 27, PLATE + roofRise + 2, MID_Z + 1, P.wroughtIron, MAT_METAL);

  // Projecting Hay-Loft Hoist Gable & Fixed Timber Hoist Boom (kinetic pulley+hook hangs below boom!)
  clampBox(g, MID - 13, PLATE + 2, D - 18, MID + 13, PLATE + 26, D + 2, P.plasterXY, MAT_PLASTER);
  g.clearBox(MID - 9, PLATE + 4, D - 16, MID + 9, PLATE + 24, D - 1);
  clampBox(g, MID - 8, PLATE + 4, D + 1, MID + 8, PLATE + 22, D + 3, P.warmPineXY, MAT_TIMBER);
  clampBox(g, MID - 9, PLATE + 4, D + 1, MID - 8, PLATE + 23, D + 3, P.darkOakFlat, MAT_TIMBER);
  clampBox(g, MID + 8, PLATE + 4, D + 1, MID + 9, PLATE + 23, D + 3, P.darkOakFlat, MAT_TIMBER);
  clampBox(g, MID - 8, PLATE + 12, D + 3, MID + 8, PLATE + 13, D + 3, P.wroughtIron, MAT_METAL);
  for (let k = 0; k <= 12; k += 1) {
    const hw = 15 - k;
    clampBox(g, MID - hw, PLATE + 26 + k, D - 20, MID + hw, PLATE + 27 + k, D + 10, k % 2 === 0 ? P.shingleWarm : P.shingleDark, MAT_TILE);
  }
  // Heavy projecting timber hoist boom & iron tip collar (kinetic `stable_hay_hoist_hook` hangs beneath at D+12)
  clampBox(g, MID - 2, PLATE + 24, D + 2, MID + 2, PLATE + 27, D + 15, P.darkOakFlat, MAT_TIMBER);
  clampBox(g, MID - 2, PLATE + 23, D + 11, MID + 2, PLATE + 27, D + 14, P.wroughtIron, MAT_METAL);

  // 2 West & East Gable Attic Windows (carved STRICTLY AFTER roof!)
  cutStableWindow(g, 'left', A, MID_Z, PLATE + 8, 6, 12, P, glassSpecs);
  cutStableWindow(g, 'right', B, MID_Z, PLATE + 8, 6, 12, P, glassSpecs);

  // 4 Roof Hay-Loft Dormers (carved STRICTLY AFTER roof slopes!)
  for (const dx of [A + 24, B - 24]) {
    const zS = D - 10;
    clampBox(g, dx - 8, PLATE + 4, zS - 14, dx + 8, PLATE + 20, zS, P.plasterXY, MAT_PLASTER);
    g.clearBox(dx - 5, PLATE + 6, zS - 12, dx + 5, PLATE + 18, zS - 2);
    for (let k = 0; k <= 7; k += 1) {
      const hw = 9 - k;
      clampBox(g, dx - hw, PLATE + 20 + k, zS - 16, dx + hw, PLATE + 21 + k, zS + 2, k % 2 === 0 ? P.shingleWarm : P.shingleDark, MAT_TILE);
    }
    cutStableWindow(g, 'front', zS, dx, PLATE + 7, 4, 10, P, glassSpecs);

    const zN = C + 10;
    clampBox(g, dx - 8, PLATE + 4, zN, dx + 8, PLATE + 20, zN + 14, P.plasterXY, MAT_PLASTER);
    g.clearBox(dx - 5, PLATE + 6, zN + 2, dx + 5, PLATE + 18, zN + 12);
    for (let k = 0; k <= 7; k += 1) {
      const hw = 9 - k;
      clampBox(g, dx - hw, PLATE + 20 + k, zN - 2, dx + hw, PLATE + 21 + k, zN + 16, k % 2 === 0 ? P.shingleWarm : P.shingleDark, MAT_TILE);
    }
    cutStableWindow(g, 'rear', zN, dx, PLATE + 7, 4, 10, P, glassSpecs);
  }

  // 8. 10 Postroad Relay Valances & Solid-Pier Banners (0.00 pin gap, 0 dropped/shifted, RGB <= 0xf0)
  // 4 Front Verandah Valances (`kind: 'awning'`, clearance >= 2.56m)
  const valH = 0.625; // 10 vox
  const valHalfVox = (valH * 0.5) / VS;
  const valRodY = PLATE - 9; // 65
  for (const [bx, tint, phase] of [
    [A + 20, 0x264e82, 0.1],
    [A + 52, 0xc8922e, 0.8],
    [A + 82, 0x264e82, 1.5],
    [B - 14, 0x8e2e2e, 2.1],
  ]) {
    addBannerMount(g, 'front', D + 16, bx, valRodY, 7, 1, P);
    clothSpecs.push({
      kind: 'awning',
      pos: [bx + 0.5, valRodY + 0.5 - valHalfVox, D + 17.5],
      size: [0.875, valH],
      rotation: [0, 0, 0],
      tint,
      phase,
    });
  }

  // 2 Rear Solid-Pier Banners (strictly on stepped piers A+22 & B-22, below rear lean-to roof)
  const pierH = 1.25; // 20 vox
  const pierHalfVox = (pierH * 0.5) / VS;
  const rearRodY = 60;
  for (const [bx, tint, phase] of [
    [A + 22, 0x264e82, 0.5],
    [B - 22, 0x8e2e2e, 1.7],
  ]) {
    addBannerMount(g, 'rear', C, bx, rearRodY, 4, 3, P);
    clothSpecs.push({
      pos: [bx + 0.5, rearRodY + 0.5 - pierHalfVox, C - 3.5],
      size: [0.5, pierH],
      rotation: [0, Math.PI, 0],
      tint,
      phase,
    });
  }

  // 4 Side Solid-Pier Banners (strictly on outer stepped piers C+16 & D-16, clear of side awnings & windows)
  const sideRodY = 64;
  for (const [bz, tintL, tintR, phL, phR] of [
    [C + 16, 0xc8922e, 0x8e2e2e, 0.3, 0.6],
    [D - 16, 0x264e82, 0xc8922e, 1.4, 1.9],
  ]) {
    addBannerMount(g, 'left', A, bz, sideRodY, 4, 3, P);
    clothSpecs.push({
      pos: [A - 3.5, sideRodY + 0.5 - pierHalfVox, bz + 0.5],
      size: [0.5, pierH],
      rotation: [0, -Math.PI * 0.5, 0],
      tint: tintL,
      phase: phL,
    });
    addBannerMount(g, 'right', B, bz, sideRodY, 4, 3, P);
    clothSpecs.push({
      pos: [B + 4.5, sideRodY + 0.5 - pierHalfVox, bz + 0.5],
      size: [0.5, pierH],
      rotation: [0, Math.PI * 0.5, 0],
      tint: tintR,
      phase: phR,
    });
  }

  // Re-assert clear central stall & tack-room doorway passages
  g.clearBox(A + 33, GRADE + 2, D - 4, A + 55, GRADE + 42, D + 4);
  g.clearBox(TACK_X + 12, GRADE + 2, D - 5, TACK_X + 26, GRADE + 34, D + 4);
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx?.lodLevel ?? ctx?.lod ?? 0 };
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const P = makePalette();
  const glassSpecs = [];
  const clothSpecs = [];

  buildPostroadStable(g, P, glassSpecs, clothSpecs);

  const occ = measureOccupied(g);
  const mapper = createGridMapper(occ);

  const glassPanes = Object.freeze(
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

  const clothParts = Object.freeze(
    clothSpecs.map((cs) => Object.freeze({
      ...(cs.kind ? { kind: cs.kind } : {}),
      position: Object.freeze([mapper.toX(cs.pos[0]), mapper.toY(cs.pos[1]), mapper.toZ(cs.pos[2])]),
      rotation: Object.freeze(cs.rotation.map((v) => r4(v))),
      size: Object.freeze(cs.size),
      tint: cs.tint,
      pin: 'top',
      amplitude: 0.09,
      phase: cs.phase,
    })),
  );

  const resolvedInteriorMeta = buildInteriorMeta(mapper);
  const hw = r4(mapper.sizeW * 0.5);
  const hd = r4(mapper.sizeD * 0.5);
  const foundationMeta = Object.freeze({
    plinthDepthM: r4(-mapper.minYM),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: -hw, y: mapper.minYM, z: hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: hd }),
    ]),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    culture: 'human_village',
    wealthTier: 2,
    rooms: resolvedInteriorMeta.rooms,
  });

  effectiveCtx.inspectGrid?.(g, 'root');
  const h = finish(idArg || entryId, g, { ...effectiveCtx, inspectGrid: undefined }, {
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
    waterBasin,
  });

  // Shift root buffers & bounds once by ORIGIN_Y (-0.875m) without double-shifting aliased bounds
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

  // Attach 3 separable canonical-material kinetic child groups with exact voxel offsets
  attachKineticChild(h, HOIST_NODE, buildHoistHookSubGrid(P), kineticParts[0].pivot, [MID - 3, PLATE + 8, D + 9], occ, effectiveCtx);
  attachKineticChild(h, SIGN_NODE, buildHorseshoeSignSubGrid(P), kineticParts[1].pivot, [B, GRADE + 27, D + 1], occ, effectiveCtx);
  attachKineticChild(h, VANE_NODE, buildWeathercockSubGrid(P), kineticParts[2].pivot, [MID + 20, PLATE + 40, MID_Z - 2], occ, effectiveCtx);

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
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [9.1875, 7.1875, 7.75], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-1.9551, 0, 0], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_hearth_hall', floorId: 0, kind: 'hall', x: -1.6758, z: 0, hx: 1.8155, hz: 2.9213, floorY: 0, ceiling: 3.25 },
        { roomId: 'f0_pantry_store', floorId: 0, kind: 'storage', x: 1.8555, z: 0, hx: 1.6358, hz: 2.9213, floorY: 0, ceiling: 3.25 },
      ],
      connectors: [{ id: 'door_plan_primary_f0', kind: 'doorway', from: 'f0_hearth_hall', to: 'f0_pantry_store', points: [[-0.768, 0, 0], [1.0376, 0, 0]] }],
      targets: [{ id: 'target_f0_hearth_hall', kind: 'room', at: [-1.6758, 0, 0] }, { id: 'target_f0_pantry_store', kind: 'room', at: [1.8555, 0, 0] }],
      parts: [{ id: 'finish_trim', roomId: 'f0_hearth_hall' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_hearth_hall', floorId: 0, kind: 'hall', x: -1.9551, z: 0, hx: 1.5361, hz: 2.9213, floorY: 0, ceiling: 3.25 },
        { roomId: 'f0_pantry_store', floorId: 0, kind: 'storage', x: 1.5762, z: 0, hx: 1.9152, hz: 2.9213, floorY: 0, ceiling: 3.25 },
      ],
      connectors: [{ id: 'door_plan_alt_f0', kind: 'doorway', from: 'f0_hearth_hall', to: 'f0_pantry_store', points: [[-1.1871, 0, 0], [0.6186, 0, 0]] }],
      targets: [{ id: 'target_f0_hearth_hall', kind: 'room', at: [-1.9551, 0, 0] }, { id: 'target_f0_pantry_store', kind: 'room', at: [1.5762, 0, 0] }],
      parts: [{ id: 'finish_trim', roomId: 'f0_hearth_hall' }],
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
