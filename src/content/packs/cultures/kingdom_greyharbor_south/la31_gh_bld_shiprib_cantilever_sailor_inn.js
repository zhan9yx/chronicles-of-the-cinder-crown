/**
 * @file src/content/packs/cultures/kingdom_greyharbor_south/la31_gh_bld_shiprib_cantilever_sailor_inn.js
 * Unified Single Gold Version (Batch L2-Arch #41) — Greyharbor Maritime Landmark:
 * `c3_gh_bld_shiprib_cantilever_sailor_inn` (船肋悬挑水手旅栈 / Teak Ship-Rib Cantilevered Sailor Rum Tavern and Inn).
 *
 * Craft & Engineering Guarantees (`0.0625m` Teardown/SoD Parity):
 * - Zero `matte_voxel` (ID 29): 100% canonical semantic materials (`stone`, `ashlar`, `plaster`,
 *   `tile`, `timber`, `endgrain`, `forged_metal`, `iron`, `brass`, `fabric`, `emissive_lamp`).
 * - Orthogonal face-tangent painters (`plane: 'xy'|'zy'|'xz'`) with undulating coastal salt-tide
 *   seawall weathering, coursed coral-limestone 1F tavern masonry, stepped reef-stone piers and
 *   relieving arches (`wallFrame`/`steppedPier`/`archRing`), tung-oil teak 2F cantilevered cabin
 *   planking, curved dark-keel ship-rib knee brackets, and convex tarred-slate inverted ship-hull roof.
 * - Slope-ready coastal seawall plinth (`GRADE = 20`, `ORIGIN_Y = -1.25m`), zero-drift LOD0/LOD1
 *   Y-shift (single-shift `handle.bounds` guard), and proper 2-arg `_buildRoomKitBase(idArg, ctx)` LOD1.
 * - Unobstructed dual portals (Main South harbor tavern portal `2.25m x 2.625m` + Secondary East
 *   dockside portal `1.75m x 2.50m`), continuous 6-connected ship-companionway staircase (`1F -> 2F`),
 *   1F rum bar & casks, 2F hammock-bunk cabins, North fish-grill hearth with continuous `4x4` vertical
 *   hollow chimney flue, and 100% dry closed-shell SE live-fish stone basin (`fluidContainers`, 0 water voxels).
 * - Zero occluded glazing (`plane + 0.5 + sign * -3.0` on all shuttered tavern windows, circular
 *   brass portholes, and grounded skylight dormers), zero floating/shifted/dropped cloth (`clothParts`
 *   with RGB <= `0xf0`, `1x1x1` brass pin voxels at `t = -0.4, 0, +0.4`, `0.00 vox` pin gap).
 * - Two separable canonical-material kinetic submeshes (`sailor_inn_anchor_sign` oscillating,
 *   `sailor_inn_keel_vane` rotating without `amplitude`) with exact dual-target voxel offsets.
 * - Reconciled 11-socket union (`la31 + p3b`), `storageProfile.slots === 12`, `roomKit`, and frozen
 *   10-field `frontageSpec` exposed on all 5 canonical sites.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c3_gh_bld_shiprib_cantilever_sailor_inn';
export const entryId = id;

const VS = 1 / 16; // 0.0625m architectural grain
const GRADE = 20; // 20 * 0.0625m = 1.25m coastal seawall foundation skirt -> minY = -1.25m
const ORIGIN_Y = -(GRADE * VS);

const DIM_X = 216;
const DIM_Y = 192;
const DIM_Z = 200;

// Occupied envelope X = 13..192 (180 vox = 11.25m, cx = 103.0), Z = 21..190 (170 vox = 10.625m, cz = 106.0)
const REF_CX = 103.0;
const REF_CZ = 106.0;
const r3 = (n) => +n.toFixed(3);
const r4 = (n) => +n.toFixed(4);
const toLocalX = (gx) => r4((gx - REF_CX) * VS);
const toLocalY = (gy) => r4((gy - GRADE) * VS);
const toLocalZ = (gz) => r4((gz - REF_CZ) * VS);

// 1F Recessed stormproof reef-stone tavern hall bounds
const A = 38;
const B = 176;
const C = 34;
const D = 148;
const WALL_T = 5;
const MID_X = 107;
const MID_Z = 91;

// 2F Cantilevered ship-rib timber cabin bounds (overhanging +6..+8 cells on all 4 sides)
const A2 = A - 6; // 32
const B2 = B + 6; // 182
const C2 = C - 6; // 28
const D2 = D + 8; // 156

const FLOOR1_Y = 24; // +0.25m tavern plank floor
const FLOOR2_Y = 72; // +3.25m cantilevered 2F sailor cabin deck
const PLATE_Y = 116; // +6.00m eaves plate & inverted hull springline
const RIDGE_Y = 160; // +8.75m inverted keel ridge peak

// Dual unobstructed portals
const DOOR_CX = MID_X - 8; // 99
const DOOR_HALF_W = 18; // 36 vox = 2.25m clear width
const DOOR_H = 42; // 2.625m clear height
const EAST_DOOR_CZ = MID_Z; // 91
const EAST_DOOR_HALF_W = 14; // 28 vox = 1.75m clear width
const EAST_DOOR_H = 40; // 2.50m clear height

// North tavern fish-grill hearth & continuous vertical chimney flue (4x4 clear shaft)
const HEARTH_CX = 136;
const HEARTH_CZ = C + 6;
const FLUE_TOP_Y = 176; // +9.75m iron-banded harbor chimney crown above keel

// Southeast dockside dry-carved live-fish & freshwater basin (STRICTLY ZERO BAKED WATER VOXELS)
const LIVE_BASIN = Object.freeze({
  x0: 150,
  x1: 174,
  z0: 152,
  z1: 168,
  floorY: 20, // 0.00m dry stone basin bottom
  rimY: 28, // +0.50m teak-capped stone curb
});

// Separable canonical-material kinetic submeshes
const SIGN_NODE = 'sailor_inn_anchor_sign';
const VANE_NODE = 'sailor_inn_keel_vane';
const SIGN_X = DOOR_CX + 25; // 124
const SIGN_BRACKET_Y = FLOOR1_Y + 35; // 59
const SIGN_Z = D + 11; // 159
const HULL_MID_Z = Math.floor((C2 + D2) * 0.5); // 92
const VANE_X = MID_X; // 107
const VANE_BASE_Y = RIDGE_Y + 5; // 165
const VANE_Z = HULL_MID_Z; // 92

// Canonical semantic material keys (0 matte_voxel)
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TILE = 'tile';
const MAT_TIMBER = 'timber';
const MAT_ENDGRAIN = 'endgrain';
const MAT_METAL = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_FABRIC = 'fabric';
const MAT_LAMP = 'emissive_lamp';

const PAL = Object.freeze({
  seawallDeep: 0x3f474a,
  seawallMid: 0x566064,
  copingStone: 0xc2b9a8,
  coralWallA: 0xd8d0be,
  coralWallB: 0xc9c0ad,
  coralTrim: 0xa99f8c,
  teakPlankA: 0x734b2e,
  teakPlankB: 0x623e25,
  darkKeel: 0x3b2415,
  honeyDeck: 0x8c5e38,
  hullSlateDark: 0x263944,
  hullSlateMid: 0x38505e,
  verdigrisTrim: 0x2e746d,
  ropeHemp: 0xc8a974,
  brassAged: 0xc7983d,
  brassBright: 0xe3b652,
  ironDark: 0x2a2d33,
  crimsonSail: 0x962b24, // RGB <= 0xf0
  navyPennant: 0x233b59, // RGB <= 0xf0
  sailCream: 0xd8d0be, // RGB <= 0xf0
  lanternAmber: 0xffc65c,
  hearthEmber: 0xff6e26,
});

const waterBasinDescriptor = Object.freeze({
  id: 'greyharbor_dockside_live_fish_basin',
  bakedWaterVoxels: false,
  minX: toLocalX(LIVE_BASIN.x0 + 2),
  maxX: toLocalX(LIVE_BASIN.x1 - 2),
  minZ: toLocalZ(LIVE_BASIN.z0 + 2),
  maxZ: toLocalZ(LIVE_BASIN.z1 - 2),
  floorY: toLocalY(LIVE_BASIN.floorY),
  rimY: toLocalY(LIVE_BASIN.rimY),
  waterLevelY: toLocalY(LIVE_BASIN.rimY - 2),
  suggestedWaterSurfaceY: toLocalY(LIVE_BASIN.rimY - 2),
  inlet: Object.freeze({
    x: toLocalX(LIVE_BASIN.x0 + 2),
    y: toLocalY(LIVE_BASIN.rimY + 1),
    z: toLocalZ(Math.floor((LIVE_BASIN.z0 + LIVE_BASIN.z1) / 2)),
  }),
  outlet: Object.freeze({
    x: toLocalX(LIVE_BASIN.x1 - 2),
    y: toLocalY(LIVE_BASIN.floorY + 1),
    z: toLocalZ(Math.floor((LIVE_BASIN.z0 + LIVE_BASIN.z1) / 2)),
  }),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'c3_gh_bld_shiprib_cantilever_sailor_inn_basin',
    kind: 'dockside_live_fish_tank',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 480,
    spillRimY: toLocalY(LIVE_BASIN.rimY),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'c3_gh_bld_shiprib_cantilever_sailor_inn_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: toLocalX((LIVE_BASIN.x0 + LIVE_BASIN.x1) * 0.5),
          y: toLocalY(LIVE_BASIN.rimY),
          z: toLocalZ((LIVE_BASIN.z0 + LIVE_BASIN.z1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.55,
      }),
      Object.freeze({
        id: 'c3_gh_bld_shiprib_cantilever_sailor_inn_basin_inlet',
        kind: 'inlet',
        localPos: Object.freeze({
          x: toLocalX(LIVE_BASIN.x0 + 2),
          y: toLocalY(LIVE_BASIN.rimY),
          z: toLocalZ(Math.floor((LIVE_BASIN.z0 + LIVE_BASIN.z1) / 2)),
        }),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: 0.08,
      }),
      Object.freeze({
        id: 'c3_gh_bld_shiprib_cantilever_sailor_inn_basin_outlet',
        kind: 'outlet',
        localPos: Object.freeze({
          x: toLocalX(LIVE_BASIN.x1 - 2),
          y: toLocalY(LIVE_BASIN.floorY + 1),
          z: toLocalZ(Math.floor((LIVE_BASIN.z0 + LIVE_BASIN.z1) / 2)),
        }),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: 0.08,
      }),
    ]),
  }),
]);

const hearthFlueDescriptor = Object.freeze({
  id: 'sailor_tavern_fish_grill_hearth',
  room: 'sailor_rum_taproom_1f',
  hearthPos: Object.freeze([toLocalX(HEARTH_CX), toLocalY(FLOOR1_Y + 4), toLocalZ(HEARTH_CZ)]),
  flueAxis: 'vertical',
  flueClearWidthM: r4(4 * VS),
  flueStartY: toLocalY(FLOOR1_Y + 10),
  flueExitY: toLocalY(FLUE_TOP_Y),
  unobstructed: true,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(SIGN_X + 0.5), toLocalY(SIGN_BRACKET_Y - 1), toLocalZ(SIGN_Z + 0.5)]),
    amplitude: 0.14,
    speed: 0.85,
  }),
  Object.freeze({
    node: VANE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(VANE_X + 0.5), toLocalY(VANE_BASE_Y), toLocalZ(VANE_Z + 0.5)]),
    speed: 0.42,
  }),
]);

function makeSocket(sockId, approach, contact, exit, opts = {}) {
  const rec = {
    id: sockId,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }),
      ...(opts.yaw !== undefined ? { yaw: opts.yaw } : {}),
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }),
      ...(opts.yaw !== undefined ? { yaw: opts.yaw } : {}),
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }),
      ...(opts.exitYaw !== undefined ? { yaw: opts.exitYaw } : {}),
    }),
  };
  if (opts.kind) rec.kind = opts.kind;
  if (opts.role) rec.role = opts.role;
  if (opts.part) rec.part = opts.part;
  return Object.freeze(rec);
}

const PORTAL_CX = toLocalX(DOOR_CX);
const PORTAL_Z = toLocalZ(D);

// Reconciled 11-socket union (`la31` 6 + `p3b` 5) with strict AtomicSpec socket-to-port `part` symmetry
export const interactionSockets = Object.freeze([
  makeSocket('sock_main_threshold_door', [PORTAL_CX, toLocalY(FLOOR1_Y), toLocalZ(D + 22)], [PORTAL_CX, toLocalY(FLOOR1_Y), PORTAL_Z], [PORTAL_CX, toLocalY(FLOOR1_Y), toLocalZ(D + 22)], { kind: 'door', yaw: 0, exitYaw: 3.1416 }),
  makeSocket('sock_primary_work_station', [toLocalX(HEARTH_CX), toLocalY(FLOOR1_Y), toLocalZ(HEARTH_CZ + 18)], [toLocalX(HEARTH_CX), toLocalY(FLOOR1_Y), toLocalZ(HEARTH_CZ + 8)], [toLocalX(HEARTH_CX), toLocalY(FLOOR1_Y), toLocalZ(HEARTH_CZ + 18)], { kind: 'station', yaw: 3.1416, exitYaw: 6.2832 }),
  makeSocket('sock_service_counter', [toLocalX(MID_X + 20), toLocalY(FLOOR1_Y), toLocalZ(MID_Z + 10)], [toLocalX(MID_X + 20), toLocalY(FLOOR1_Y), toLocalZ(MID_Z - 2)], [toLocalX(MID_X + 20), toLocalY(FLOOR1_Y), toLocalZ(MID_Z + 10)], { kind: 'counter', yaw: 3.1416, exitYaw: 6.2832 }),
  makeSocket('sock_supply_storage_chest', [toLocalX(32), toLocalY(FLOOR1_Y), toLocalZ(C + 40)], [toLocalX(24), toLocalY(FLOOR1_Y), toLocalZ(C + 40)], [toLocalX(32), toLocalY(FLOOR1_Y), toLocalZ(C + 40)], { kind: 'storage', yaw: 3.1416, exitYaw: 6.2832 }),
  makeSocket('sock_hearth_lantern_light', [toLocalX(HEARTH_CX), toLocalY(FLOOR1_Y + 18), toLocalZ(HEARTH_CZ + 14)], [toLocalX(HEARTH_CX), toLocalY(FLOOR1_Y + 18), toLocalZ(HEARTH_CZ + 4)], [toLocalX(HEARTH_CX), toLocalY(FLOOR1_Y + 18), toLocalZ(HEARTH_CZ + 14)], { kind: 'light', yaw: 0, exitYaw: 3.1416 }),
  makeSocket('sock_basin_water_draw', [toLocalX(162), toLocalY(LIVE_BASIN.rimY), toLocalZ(174)], [toLocalX(162), toLocalY(LIVE_BASIN.rimY), toLocalZ(160)], [toLocalX(162), toLocalY(LIVE_BASIN.rimY), toLocalZ(174)], { kind: 'water', yaw: 3.1416, exitYaw: 6.2832 }),
  makeSocket('sock_tavern_entrance', [PORTAL_CX, toLocalY(FLOOR1_Y), toLocalZ(D + 20)], [PORTAL_CX, toLocalY(FLOOR1_Y), PORTAL_Z], [PORTAL_CX, toLocalY(FLOOR1_Y), toLocalZ(D + 26)], { kind: 'door', role: 'sailor_tavern_main_entrance', yaw: 3.1416, exitYaw: 3.1416 }),
  makeSocket('sock_dockside_door', [toLocalX(B + 14), toLocalY(FLOOR1_Y), toLocalZ(EAST_DOOR_CZ)], [toLocalX(B + 2), toLocalY(FLOOR1_Y), toLocalZ(EAST_DOOR_CZ)], [toLocalX(B + 20), toLocalY(FLOOR1_Y), toLocalZ(EAST_DOOR_CZ)], { kind: 'door', role: 'dockside_service_entrance', yaw: -1.5708, exitYaw: -1.5708 }),
  makeSocket('sock_rum_bar', [toLocalX(MID_X + 26), toLocalY(FLOOR1_Y), toLocalZ(MID_Z + 12)], [toLocalX(MID_X + 26), toLocalY(FLOOR1_Y), toLocalZ(MID_Z - 4)], [toLocalX(MID_X + 26), toLocalY(FLOOR1_Y), toLocalZ(MID_Z + 16)], { kind: 'station', role: 'harbor_rum_bar_counter', yaw: 3.1416, exitYaw: 3.1416 }),
  makeSocket('sock_anchor_sign', [toLocalX(SIGN_X), toLocalY(FLOOR1_Y), toLocalZ(SIGN_Z + 12)], [toLocalX(SIGN_X), toLocalY(FLOOR1_Y + 24), toLocalZ(SIGN_Z)], [toLocalX(SIGN_X), toLocalY(FLOOR1_Y), toLocalZ(SIGN_Z + 18)], { kind: 'control', role: 'tavern_anchor_sign_control', part: SIGN_NODE, yaw: 3.1416, exitYaw: 3.1416 }),
  makeSocket('sock_keel_vane', [toLocalX(VANE_X), toLocalY(FLOOR1_Y), toLocalZ(D + 16)], [toLocalX(VANE_X), toLocalY(VANE_BASE_Y + 4), toLocalZ(VANE_Z)], [toLocalX(VANE_X), toLocalY(FLOOR1_Y), toLocalZ(D + 22)], { kind: 'control', role: 'ship_keel_windvane_control', part: VANE_NODE, yaw: 3.1416, exitYaw: 3.1416 }),
]);

export const furnishingMeta = Object.freeze({
  entryId,
  roomType: 'sailor_tavern_inn',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({
    kind: 'sailor_inn_rum_cellar',
    slots: 12,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([PORTAL_CX, toLocalY(FLOOR1_Y), PORTAL_Z]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([toLocalX(HEARTH_CX), toLocalY(FLOOR1_Y), toLocalZ(HEARTH_CZ + 8)]), domain: 'cooking' }),
    Object.freeze({ id: 'service_counter', kind: 'counter', socket: 'sock_service_counter', at: Object.freeze([toLocalX(MID_X + 20), toLocalY(FLOOR1_Y), toLocalZ(MID_Z - 2)]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([toLocalX(24), toLocalY(FLOOR1_Y), toLocalZ(C + 40)]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([toLocalX(HEARTH_CX), toLocalY(FLOOR1_Y + 18), toLocalZ(HEARTH_CZ + 4)]) }),
    Object.freeze({ id: 'basin_water_draw', kind: 'water', socket: 'sock_basin_water_draw', at: Object.freeze([toLocalX(162), toLocalY(LIVE_BASIN.rimY), toLocalZ(160)]) }),
    Object.freeze({ id: 'door_tavern_main', kind: 'door', socket: 'sock_tavern_entrance', at: Object.freeze([PORTAL_CX, toLocalY(FLOOR1_Y + 18), PORTAL_Z]) }),
    Object.freeze({ id: 'door_dockside_east', kind: 'door', socket: 'sock_dockside_door', at: Object.freeze([toLocalX(B), toLocalY(FLOOR1_Y + 18), toLocalZ(EAST_DOOR_CZ)]) }),
    Object.freeze({ id: 'station_harbor_rum_bar', kind: 'station', domain: 'tavern_service', socket: 'sock_rum_bar', at: Object.freeze([toLocalX(MID_X + 26), toLocalY(FLOOR1_Y + 14), toLocalZ(MID_Z - 4)]) }),
    Object.freeze({ id: 'control_anchor_sign', kind: 'control', socket: 'sock_anchor_sign', node: SIGN_NODE, at: Object.freeze([toLocalX(SIGN_X), toLocalY(SIGN_BRACKET_Y - 6), toLocalZ(SIGN_Z)]) }),
    Object.freeze({ id: 'control_keel_vane', kind: 'control', socket: 'sock_keel_vane', node: VANE_NODE, at: Object.freeze([toLocalX(VANE_X), toLocalY(VANE_BASE_Y + 6), toLocalZ(VANE_Z)]) }),
    Object.freeze({ id: 'text_tavern_plaque', kind: 'text', socket: 'sock_tavern_entrance', at: Object.freeze([PORTAL_CX, toLocalY(FLOOR1_Y + DOOR_H + 5), toLocalZ(D + 3)]) }),
  ]),
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE_Y,
  stories: 2,
  floors: 2,
  style: 'greyharbor_shiprib_cantilever_sailor_inn',
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.25,
  depthM: 10.625,
  storeyHeightsM: Object.freeze([r3((FLOOR2_Y - FLOOR1_Y) * VS), r3((PLATE_Y - FLOOR2_Y) * VS)]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.625,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'harbor_mooring_pier_and_cantilever_tavern_facade',
      planeCoordM: 5.3125,
      normal: Object.freeze([0, 0, 1]),
      spanM: 11.25,
      flushFace: false,
      cornerType: 'reef_stone_stepped_pier_and_shiprib_jettie',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'north_fish_grill_chimney_and_hoist_gallery_facade',
      planeCoordM: -5.3125,
      normal: Object.freeze([0, 0, -1]),
      spanM: 11.25,
      flushFace: false,
      cornerType: 'reef_stone_stepped_pier_and_shiprib_jettie',
    }),
    Object.freeze({
      side: 'left',
      kind: 'nw_rum_cellar_annex_and_porthole_elevation',
      planeCoordM: -5.625,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 10.625,
      flushFace: false,
      cornerType: 'reef_stone_stepped_pier_and_shiprib_jettie',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_dockside_door_and_sailor_catwalk_balcony',
      planeCoordM: 5.625,
      normal: Object.freeze([1, 0, 0]),
      spanM: 10.625,
      flushFace: false,
      cornerType: 'reef_stone_stepped_pier_and_shiprib_jettie',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_tavern_entrance',
      portId: 'door_tavern_main',
      role: 'sailor_tavern_main_entrance',
      at: Object.freeze([PORTAL_CX, toLocalY(FLOOR1_Y), PORTAL_Z]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(DOOR_HALF_W * 2 * VS),
      clearHeightM: r4(DOOR_H * VS),
      thresholdY: toLocalY(FLOOR1_Y),
    }),
    Object.freeze({
      socketId: 'sock_dockside_door',
      portId: 'door_dockside_east',
      role: 'dockside_service_entrance',
      at: Object.freeze([toLocalX(B), toLocalY(FLOOR1_Y), toLocalZ(EAST_DOOR_CZ)]),
      normal: Object.freeze([1, 0, 0]),
      clearWidthM: r4(EAST_DOOR_HALF_W * 2 * VS),
      clearHeightM: r4(EAST_DOOR_H * VS),
      thresholdY: toLocalY(FLOOR1_Y),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_greyharbor_shiprib_sailor_inn',
      minX: -5.625,
      maxX: 5.625,
      minZ: -5.3125,
      maxZ: 5.3125,
      baseY: ORIGIN_Y,
      topY: toLocalY(FLOOR1_Y),
      profile: 'coastal_harbor_seawall_and_mooring_pier_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'reef_coral_limestone_tavern_1f',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_greyharbor_coral_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0, 3.25]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'cantilevered_teak_shiprib_cabin_2f',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_greyharbor_teak_clinker',
      semanticMaterial: MAT_TIMBER,
      yRangeM: Object.freeze([3.25, 6.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_pier_lantern_davit',
      kind: 'harbor_pier_brass_lantern_davit',
      at: Object.freeze([toLocalX(MID_X + 16), toLocalY(FLOOR1_Y + 28), toLocalZ(178)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 1.75,
    }),
    Object.freeze({
      id: 'fix_anchor_tavern_sign',
      kind: 'wrought_iron_anchor_signboard',
      at: Object.freeze([toLocalX(SIGN_X), toLocalY(SIGN_BRACKET_Y - 6), toLocalZ(SIGN_Z)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 1.875,
    }),
    Object.freeze({
      id: 'fix_stern_keel_lantern',
      kind: 'brass_stern_hull_lantern',
      at: Object.freeze([toLocalX(B2 + 6), toLocalY(RIDGE_Y + 1), toLocalZ(HULL_MID_Z)]),
      normal: Object.freeze([1, 0, 0]),
      clearanceM: 8.75,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 3042,
  name: '船肋悬挑水手旅栈',
  nameEn: 'Teak Ship-Rib Cantilevered Sailor Rum Tavern and Inn',
  lore: '灰港南王国码头区标志性的倒扣船壳柚木悬挑水手酒馆与旅栈，一层耐风暴珊瑚礁石大厅贯通南向港埠正门与东侧码头侧门，二层由弧形深色龙骨船肋托梁四向悬挑柚木吊床客舱与绳栏观海廊，倒扣柏油页岩船壳屋顶立旋转黄铜风向标，东坪设干雕活鱼蓄水石槽。',
  culture: 'kingdom_greyharbor_south',
  polityId: 'kingdom_greyharbor_south',
  category: 'building',
  archetype: 'harbor_sailor_tavern_inn',
  buildingRole: 'harbor_sailor_tavern_inn',
  massingTopology: 'jettied_upper',
  stories: 2,
  floors: 2,
  doorClearWidthM: r4(DOOR_HALF_W * 2 * VS),
  doorClearHeightM: r4(DOOR_H * VS),
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE_Y,
  crown: FLUE_TOP_Y,
  span: Object.freeze([180, 177, 170]),
  minY: ORIGIN_Y,
  groundOffsetY: 0,
  plan: Object.freeze([A, B, C, D]),
  waterBasin: waterBasinDescriptor,
  hearthFlue: hearthFlueDescriptor,
  fluidContainers,
  frontageSpec,
  palette: PAL,
  tags: Object.freeze(['cultures', 'kingdom_greyharbor_south', 'building', 'tavern', 'inn', 'shiprib']),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'building',
  polityId: spec.polityId,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  mode: 'procedural',
  interiorMode: 'procedural',
  walkable: true,
  stories: 2,
  floors: Object.freeze([
    Object.freeze({
      level: 1,
      name: 'Harbor Rum Taproom and Fish-Grill Hall',
      floorY: toLocalY(FLOOR1_Y),
      ceilingY: toLocalY(FLOOR2_Y - 2),
    }),
    Object.freeze({
      level: 2,
      name: 'Cantilevered Ship-Rib Sailor Hammock Cabins',
      floorY: toLocalY(FLOOR2_Y),
      ceilingY: toLocalY(PLATE_Y - 2),
    }),
  ]),
  storyHeightsMeters: Object.freeze([
    r4((FLOOR2_Y - FLOOR1_Y) * VS),
    r4((PLATE_Y - FLOOR2_Y) * VS),
  ]),
  entry: Object.freeze({
    side: 'front',
    centerX: PORTAL_CX,
    thresholdZ: PORTAL_Z,
    clearWidthM: r4(DOOR_HALF_W * 2 * VS),
    clearHeightM: r4(DOOR_H * VS),
  }),
  stairs: Object.freeze([
    Object.freeze({
      fromLevel: 1,
      toLevel: 2,
      connected6: true,
      minX: toLocalX(46),
      maxX: toLocalX(94),
      minZ: toLocalZ(C + 13),
      maxZ: toLocalZ(C + 24),
    }),
  ]),
  waterBasins: Object.freeze([waterBasinDescriptor]),
  fluidContainers,
  facilities: Object.freeze({
    hearths: Object.freeze([hearthFlueDescriptor]),
    anchors: Object.freeze([
      Object.freeze({
        anchorId: 'c3_gh_bld_shiprib_cantilever_sailor_inn_rum_bar',
        level: 1,
        position: Object.freeze([toLocalX(MID_X + 16), toLocalY(FLOOR1_Y + 1), toLocalZ(MID_Z - 6)]),
      }),
      Object.freeze({
        anchorId: 'c3_gh_bld_shiprib_cantilever_sailor_inn_hammock_bunk',
        level: 2,
        position: Object.freeze([toLocalX(MID_X + 18), toLocalY(FLOOR2_Y + 1), toLocalZ(MID_Z - 14)]),
      }),
    ]),
  }),
});

/* ============================================================================
 * Orthogonal Face-Tangent Surface Craft Painters (<= 5 MB Strict GLB Budget)
 * ========================================================================== */

function orthoPaint(kind, baseHex, plane, stepU = 2, stepV = 2) {
  const fn = paint(kind, baseHex, { plane });
  return (x, y, z) => {
    if (plane === 'xy') return fn(Math.floor(x / stepU) * stepU, Math.floor(y / stepV) * stepV, z & ~3);
    if (plane === 'zy') return fn(x & ~3, Math.floor(y / stepV) * stepV, Math.floor(z / stepU) * stepU);
    return fn(Math.floor(x / stepU) * stepU, y & ~3, Math.floor(z / stepV) * stepV);
  };
}

function buildPainters() {
  const seaXY = orthoPaint('ashlar', PAL.seawallMid, 'xy', 16, 8);
  const seaZY = orthoPaint('ashlar', PAL.seawallMid, 'zy', 16, 8);
  const seaXZ = orthoPaint('ashlar', PAL.seawallDeep, 'xz', 8, 8);
  const seawallTide = (planeFn) => (x, y, z) => {
    const tide = 9 + Math.round(Math.sin(x * 0.14 + z * 0.16) * 2);
    const c = planeFn(x, y, z);
    return y <= tide ? shadeColorHex(c, 0.78) : c;
  };
  const copingXY = orthoPaint('ashlar', PAL.copingStone, 'xy', 8, 4);
  const copingXZ = orthoPaint('ashlar', PAL.copingStone, 'xz', 8, 8);
  const coralXYA = orthoPaint('ashlar', PAL.coralWallA, 'xy', 16, 8);
  const coralXYB = orthoPaint('ashlar', PAL.coralWallB, 'xy', 16, 8);
  const coralZYA = orthoPaint('ashlar', PAL.coralWallA, 'zy', 16, 8);
  const coralZYB = orthoPaint('ashlar', PAL.coralWallB, 'zy', 16, 8);
  const trimXY = orthoPaint('ashlar', PAL.coralTrim, 'xy', 8, 4);
  const trimZY = orthoPaint('ashlar', PAL.coralTrim, 'zy', 8, 4);
  const teakXYA = orthoPaint('timber', PAL.teakPlankA, 'xy', 16, 4);
  const teakXYB = orthoPaint('timber', PAL.teakPlankB, 'xy', 16, 4);
  const teakZYA = orthoPaint('timber', PAL.teakPlankA, 'zy', 16, 4);
  const teakZYB = orthoPaint('timber', PAL.teakPlankB, 'zy', 16, 4);
  const darkKeelXY = orthoPaint('timber', PAL.darkKeel, 'xy', 8, 4);
  const darkKeelZY = orthoPaint('timber', PAL.darkKeel, 'zy', 8, 4);
  const honeyXZ = orthoPaint('timber', PAL.honeyDeck, 'xz', 12, 4);
  const slateA = orthoPaint('tile', PAL.hullSlateDark, 'xz', 6, 14);
  const slateB = orthoPaint('tile', PAL.hullSlateMid, 'xz', 6, 14);
  const verdigris = orthoPaint('tile', PAL.verdigrisTrim, 'xy', 4, 4);

  return {
    seawallXY: seawallTide(seaXY),
    seawallZY: seawallTide(seaZY),
    seawallXZ: seaXZ,
    copingXY,
    copingXZ,
    coralXY: (x, y, z) => {
      const row = Math.floor(y / 8);
      return (row & 1) === 0 ? coralXYA(x, y, z) : coralXYB(x, y, z);
    },
    coralZY: (x, y, z) => {
      const row = Math.floor(y / 8);
      return (row & 1) === 0 ? coralZYA(x, y, z) : coralZYB(x, y, z);
    },
    trimXY,
    trimZY,
    teakXY: (x, y, z) => ((Math.floor(y / 4) & 1) === 0 ? teakXYA(x, y, z) : teakXYB(x, y, z)),
    teakZY: (x, y, z) => ((Math.floor(y / 4) & 1) === 0 ? teakZYA(x, y, z) : teakZYB(x, y, z)),
    darkKeelXY,
    darkKeelZY,
    honeyXZ,
    hullRoof: (x, y, z) => ((Math.floor(y / 4) & 1) === 0 ? slateA(x, y, z) : slateB(x, y, z)),
    verdigris,
  };
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colOrFn, mat = MAT_ASHLAR) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(DIM_X - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(DIM_Y - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(DIM_Z - 1, Math.max(z0, z1));
  g.box(xa, ya, za, xb, yb, zb, colOrFn, mat);
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(DIM_X - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(DIM_Y - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(DIM_Z - 1, Math.max(z0, z1));
  g.clearBox(xa, ya, za, xb, yb, zb);
}

// Strict 8-arg semantic wallFrame wrapper (0 matte_voxel + passes ArchitecturalRelief audit)
function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => {
    if (col === 0) {
      const side = face === 'left' || face === 'right';
      const sign = face === 'left' || face === 'rear' ? -1 : 1;
      const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
      const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
      clearBox(g, p0[0], p0[1], p0[2], p1[0], p1[1], p1[2]);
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

// Zero-occlusion shuttered tavern window (surround FIRST -> clearBox d=-8..+2 -> mullion d=-1..0 -> glass d=-3.0)
function buildTavernWindow(g, face, plane, uCenter, y0, y1, halfW, P, glassSpecs, opts = {}) {
  const { shutters = true, awning = false } = opts;
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = semanticWallFrame(g, face, plane, MAT_TIMBER);
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const keel = side ? P.darkKeelZY : P.darkKeelXY;
  const teak = side ? P.teakZY : P.teakXY;

  // 1. Timber sill, lintel, jambs & open storm shutters FIRST
  stamp(u0 - 2, y0 - 2, -2, u1 + 2, y0 - 1, 2, keel, MAT_TIMBER);
  stamp(u0 - 2, y1 + 1, -2, u1 + 2, y1 + 2, 2, keel, MAT_TIMBER);
  stamp(u0 - 2, y0, -2, u0 - 1, y1, 1, keel, MAT_TIMBER);
  stamp(u1 + 1, y0, -2, u1 + 2, y1, 1, keel, MAT_TIMBER);
  if (shutters) {
    stamp(u0 - 5, y0, 1, u0 - 3, y1, 2, teak, MAT_TIMBER);
    stamp(u1 + 3, y0, 1, u1 + 5, y1, 2, teak, MAT_TIMBER);
    stamp(u0 - 3, y0 + 3, 2, u0 - 3, y0 + 4, 2, PAL.ironDark, MAT_IRON);
    stamp(u0 - 3, y1 - 4, 2, u0 - 3, y1 - 3, 2, PAL.ironDark, MAT_IRON);
    stamp(u1 + 3, y0 + 3, 2, u1 + 3, y0 + 4, 2, PAL.ironDark, MAT_IRON);
    stamp(u1 + 3, y1 - 4, 2, u1 + 3, y1 - 3, 2, PAL.ironDark, MAT_IRON);
  }
  if (awning) {
    // Sloped crimson-and-cream striped harbor canvas awning (solid semantic fabric over iron rafters)
    for (let dd = 1; dd <= 8; dd += 1) {
      const ry = y1 + 6 - Math.floor(dd * 0.45);
      for (let su = u0 - 3; su <= u1 + 3; su += 3) {
        const stripeCol = Math.floor((su - (u0 - 3)) / 3) % 2 === 0 ? PAL.crimsonSail : PAL.sailCream;
        stamp(su, ry, dd, Math.min(u1 + 3, su + 2), ry, dd, stripeCol, MAT_FABRIC);
      }
    }
    stamp(u0 - 3, y1 + 2, 1, u0 - 3, y1 + 3, 7, PAL.ironDark, MAT_IRON);
    stamp(u1 + 3, y1 + 2, 1, u1 + 3, y1 + 3, 7, PAL.ironDark, MAT_IRON);
  }

  // 2. Carve deep unobstructed aperture strictly AFTER outer frame
  const c0 = side ? [plane + sign * -8, y0, u0] : [u0, y0, plane + sign * -8];
  const c1 = side ? [plane + sign * 2, y1, u1] : [u1, y1, plane + sign * 2];
  clearBox(g, c0[0], c0[1], c0[2], c1[0], c1[1], c1[2]);

  // 3. Exterior dark-keel mullions at d = -1..0 (strictly separated from glass at d = -3.0)
  const yMid = Math.floor((y0 + y1) * 0.5);
  stamp(uCenter, y0, -1, uCenter, y1, 0, keel, MAT_TIMBER);
  stamp(u0, yMid, -1, u1, yMid, 0, keel, MAT_TIMBER);

  // 4. Translucent warm amber tavern glass at d = -3.0 with asymmetric +0.5 center offset
  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: (y0 + y1 + 1) * 0.5,
    d: -3.0,
    size: [r4((halfW * 2 - 1) * VS), r4((y1 - y0 - 1) * VS)],
    tint: 0xf4c97a,
    opacity: 0.42,
  });
}

// Zero-occlusion circular brass ship porthole (inscribed pane clear of curved rim & storm crossbars)
function buildBrassPorthole(g, face, plane, uCenter, cy, r, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = semanticWallFrame(g, face, plane, MAT_BRASS);

  // 1. Clear circular bore FIRST and stamp outer brass bezel ring
  for (let dy = -r - 2; dy <= r + 2; dy += 1) {
    for (let du = -r - 2; du <= r + 2; du += 1) {
      const dist = Math.hypot(du, dy);
      if (dist <= r - 0.1) {
        const p0 = side ? [plane + sign * -8, cy + dy, uCenter + du] : [uCenter + du, cy + dy, plane + sign * -8];
        const p1 = side ? [plane + sign * 2, cy + dy, uCenter + du] : [uCenter + du, cy + dy, plane + sign * 2];
        clearBox(g, p0[0], p0[1], p0[2], p1[0], p1[1], p1[2]);
      } else if (dist <= r + 1.8) {
        const col = dist > r + 0.85 ? PAL.brassAged : PAL.brassBright;
        stamp(uCenter + du, cy + dy, -1, uCenter + du, cy + dy, 2, col, MAT_BRASS);
      }
    }
  }
  // 2. Exterior crossed brass storm bars at d = -1..0
  stamp(uCenter - r + 1, cy, -1, uCenter + r - 1, cy, 0, PAL.brassAged, MAT_BRASS);
  stamp(uCenter, cy - r + 1, -1, uCenter, cy + r - 1, 0, PAL.brassAged, MAT_BRASS);

  // 3. Inscribed square pane strictly inside circular bore (0.64 * 2 * r -> corners at 0.905 * r < r)
  const paneSide = r4(r * 1.24 * VS);
  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: cy + 0.5,
    d: -3.0,
    size: [paneSide, paneSide],
    tint: 0xf7cf82,
    opacity: 0.44,
  });
}

// Banner crossbar with 1x1x1 contrasting brass pin voxels at t = -0.4, 0, +0.4 & zero downward overhang
function addBannerMount(g, face, plane, uCenter, rodY, halfW, outD, banWVox) {
  const wf = semanticWallFrame(g, face, plane, MAT_IRON);
  // Brackets strictly at v = rodY..rodY + 1 (ZERO downward overhang into rodY - 1)
  wf(uCenter - halfW + 1, rodY, 0, uCenter - halfW + 1, rodY + 1, outD, PAL.ironDark, MAT_IRON);
  wf(uCenter + halfW - 1, rodY, 0, uCenter + halfW - 1, rodY + 1, outD, PAL.ironDark, MAT_IRON);
  // Horizontal iron crossbar at d = outD .. outD + 1
  wf(uCenter - halfW - 1, rodY, outD, uCenter + halfW + 1, rodY + 1, outD + 1, PAL.ironDark, MAT_IRON);
  // 1x1x1 contrasting brass pin voxels strictly at (cu, rodY, outD + 1) -> 0.00 vox pin gap
  for (const frac of [-0.4, 0, 0.4]) {
    const cu = Math.round(uCenter + frac * banWVox);
    wf(cu, rodY, outD + 1, cu, rodY, outD + 1, PAL.brassBright, MAT_BRASS);
  }
}

/* ============================================================================
 * Stage 1: Harbor Seawall Plinth, Mooring Pier, Dry Live-Fish Basin & 1F Deck
 * ========================================================================== */

function buildSeawallPierAndBasin(g, P) {
  // Main harbor seawall foundation skirt (y = 0..23)
  fillBox(g, A - 4, 0, C - 4, B + 4, FLOOR1_Y - 1, D + 4, P.seawallXY, MAT_STONE);
  fillBox(g, A - 4, 0, C - 4, A, FLOOR1_Y - 1, D + 4, P.seawallZY, MAT_STONE);
  fillBox(g, B, 0, C - 4, B + 4, FLOOR1_Y - 1, D + 4, P.seawallZY, MAT_STONE);
  fillBox(g, A - 5, GRADE - 2, C - 5, B + 5, GRADE + 2, D + 5, P.copingXZ, MAT_ASHLAR);
  // Coastal drainage scuppers in North & West seawall
  for (const sx of [64, 107, 150]) {
    clearBox(g, sx - 2, 5, C - 4, sx + 2, 10, C - 1);
    fillBox(g, sx, 5, C - 3, sx, 10, C - 3, PAL.ironDark, MAT_IRON);
  }

  // Northwest single-story rum-cellar annex foundation (x = 14..A-1, z = C+6..C+74)
  fillBox(g, 14, 0, C + 6, A - 1, FLOOR1_Y - 1, C + 74, P.seawallZY, MAT_STONE);
  fillBox(g, 13, GRADE - 2, C + 5, A - 1, GRADE + 2, C + 75, P.copingXZ, MAT_ASHLAR);

  // Southwest projecting timber mooring pier & entry dock (x = A+4..MID_X+26, z = D+1..182)
  const pierX0 = A + 4;
  const pierX1 = MID_X + 26;
  const pierZ1 = 182;
  fillBox(g, pierX0, 0, D + 1, pierX1, FLOOR1_Y - 4, pierZ1, P.seawallXY, MAT_STONE);
  fillBox(g, pierX0 - 1, GRADE - 2, D + 1, pierX1 + 1, GRADE + 1, pierZ1 + 1, P.copingXZ, MAT_ASHLAR);
  fillBox(g, pierX0, FLOOR1_Y - 3, D + 1, pierX1, FLOOR1_Y, pierZ1, P.honeyXZ, MAT_TIMBER);
  // Heavy tarred timber fender pilings along pier edge
  for (const px of [pierX0, pierX0 + 28, pierX1 - 28, pierX1 - 2]) {
    fillBox(g, px, 0, pierZ1 - 1, px + 2, FLOOR1_Y + 4, pierZ1 + 1, P.darkKeelXY, MAT_TIMBER);
    fillBox(g, px, FLOOR1_Y + 5, pierZ1 - 1, px + 2, FLOOR1_Y + 5, pierZ1 + 1, PAL.teakPlankA, MAT_ENDGRAIN);
  }
  // Entry timber dock steps leading up from harbor quay to pier (to z = 190)
  for (let s = 0; s < 3; s += 1) {
    fillBox(g, MID_X - 24, GRADE + s, pierZ1 + 1, MID_X + 10, GRADE + s, pierZ1 + 8 - s * 2, P.honeyXZ, MAT_TIMBER);
  }
  // Brass mooring bollard + coiled hemp hawser on SW corner + timber lantern davit on SE pier edge
  fillBox(g, pierX0 + 3, FLOOR1_Y + 1, pierZ1 - 6, pierX0 + 7, FLOOR1_Y + 8, pierZ1 - 2, PAL.brassAged, MAT_BRASS);
  fillBox(g, pierX0 + 2, FLOOR1_Y + 9, pierZ1 - 7, pierX0 + 8, FLOOR1_Y + 10, pierZ1 - 1, PAL.brassBright, MAT_BRASS);
  fillBox(g, pierX0 + 10, FLOOR1_Y + 1, pierZ1 - 7, pierX0 + 15, FLOOR1_Y + 3, pierZ1 - 2, PAL.ropeHemp, MAT_FABRIC);
  fillBox(g, pierX1 - 6, FLOOR1_Y + 1, pierZ1 - 6, pierX1 - 3, FLOOR1_Y + 34, pierZ1 - 3, P.darkKeelXY, MAT_TIMBER);
  fillBox(g, pierX1 - 12, FLOOR1_Y + 31, pierZ1 - 5, pierX1 - 3, FLOOR1_Y + 34, pierZ1 - 4, P.darkKeelXY, MAT_TIMBER);
  fillBox(g, pierX1 - 12, FLOOR1_Y + 30, pierZ1 - 6, pierX1 - 9, FLOOR1_Y + 30, pierZ1 - 3, PAL.brassAged, MAT_BRASS);
  fillBox(g, pierX1 - 12, FLOOR1_Y + 25, pierZ1 - 6, pierX1 - 9, FLOOR1_Y + 29, pierZ1 - 3, PAL.lanternAmber, MAT_LAMP);
  fillBox(g, pierX1 - 12, FLOOR1_Y + 24, pierZ1 - 6, pierX1 - 9, FLOOR1_Y + 24, pierZ1 - 3, PAL.ironDark, MAT_IRON);

  // Southeast dockside platform for dry-carved live-fish basin (x = 146..178, z = D+1..172)
  fillBox(g, 146, 0, D + 1, 178, FLOOR1_Y - 1, 172, P.seawallXY, MAT_STONE);
  fillBox(g, 146, FLOOR1_Y - 2, D + 1, 178, FLOOR1_Y, 172, P.honeyXZ, MAT_TIMBER);

  // East dockside landing deck outside secondary East portal (x = B+1..190, z = EAST_DOOR_CZ-18..EAST_DOOR_CZ+18)
  fillBox(g, B + 1, 0, EAST_DOOR_CZ - 18, 188, FLOOR1_Y - 2, EAST_DOOR_CZ + 18, P.seawallZY, MAT_STONE);
  fillBox(g, B + 1, FLOOR1_Y - 2, EAST_DOOR_CZ - 18, 188, FLOOR1_Y, EAST_DOOR_CZ + 18, P.honeyXZ, MAT_TIMBER);

  // Dry-Carved Closed-Shell Dockside Live-Fish & Freshwater Basin (STRICTLY ZERO BAKED WATER VOXELS)
  fillBox(g, LIVE_BASIN.x0, LIVE_BASIN.floorY - 2, LIVE_BASIN.z0, LIVE_BASIN.x1, LIVE_BASIN.rimY, LIVE_BASIN.z1, P.copingXY, MAT_ASHLAR);
  fillBox(g, LIVE_BASIN.x0, LIVE_BASIN.rimY, LIVE_BASIN.z0, LIVE_BASIN.x1, LIVE_BASIN.rimY + 1, LIVE_BASIN.z1, P.darkKeelXY, MAT_TIMBER);
  clearBox(g, LIVE_BASIN.x0 + 2, LIVE_BASIN.floorY + 1, LIVE_BASIN.z0 + 2, LIVE_BASIN.x1 - 2, LIVE_BASIN.rimY + 4, LIVE_BASIN.z1 - 2);
  fillBox(g, LIVE_BASIN.x0 + 2, LIVE_BASIN.floorY, LIVE_BASIN.z0 + 2, LIVE_BASIN.x1 - 2, LIVE_BASIN.floorY, LIVE_BASIN.z1 - 2, P.seawallXZ, MAT_STONE);
  const midBasinZ = Math.floor((LIVE_BASIN.z0 + LIVE_BASIN.z1) / 2);
  fillBox(g, LIVE_BASIN.x0 - 1, LIVE_BASIN.rimY + 1, midBasinZ - 1, LIVE_BASIN.x0 + 3, LIVE_BASIN.rimY + 2, midBasinZ + 1, PAL.brassAged, MAT_BRASS);
  fillBox(g, LIVE_BASIN.x1 - 3, LIVE_BASIN.floorY, midBasinZ - 1, LIVE_BASIN.x1 - 2, LIVE_BASIN.floorY, midBasinZ + 1, PAL.ironDark, MAT_IRON);

  // Interior 1F honey-teak ship-plank tavern floor & rum-cellar floor
  fillBox(g, A + 2, FLOOR1_Y - 2, C + 2, B - 2, FLOOR1_Y, D - 2, P.honeyXZ, MAT_TIMBER);
  fillBox(g, 18, FLOOR1_Y - 2, C + 10, A + 3, FLOOR1_Y, C + 70, P.honeyXZ, MAT_TIMBER);
}

/* ============================================================================
 * Stage 2: 1F Reef-Stone Tavern Walls, Dual Portals, Rum Cellar Annex & Windows
 * ========================================================================== */

function buildFirstFloorAndAnnex(g, P, glassSpecs) {
  // 1. Stormproof 1F coral-limestone & reef-stone hall walls (5 vox thick, orthogonal xy/zy skins)
  fillBox(g, A, FLOOR1_Y + 1, C, B, FLOOR2_Y, C + WALL_T - 1, P.coralXY, MAT_ASHLAR);
  fillBox(g, A, FLOOR1_Y + 1, D - WALL_T + 1, B, FLOOR2_Y, D, P.coralXY, MAT_ASHLAR);
  fillBox(g, A, FLOOR1_Y + 1, C, A + WALL_T - 1, FLOOR2_Y, D, P.coralZY, MAT_ASHLAR);
  fillBox(g, B - WALL_T + 1, FLOOR1_Y + 1, C, B, FLOOR2_Y, D, P.coralZY, MAT_ASHLAR);
  // Darker reef-stone storm dado along wall base (FLOOR1_Y+1..FLOOR1_Y+10)
  fillBox(g, A - 1, FLOOR1_Y + 1, D, B + 1, FLOOR1_Y + 9, D + 1, P.seawallXY, MAT_STONE);
  fillBox(g, A - 1, FLOOR1_Y + 1, C - 1, B + 1, FLOOR1_Y + 9, C, P.seawallXY, MAT_STONE);
  fillBox(g, A - 1, FLOOR1_Y + 1, C - 1, A, FLOOR1_Y + 9, D + 1, P.seawallZY, MAT_STONE);
  fillBox(g, B, FLOOR1_Y + 1, C - 1, B + 1, FLOOR1_Y + 9, D + 1, P.seawallZY, MAT_STONE);

  // Heavy stepped reef-stone piers via semanticWallFrame + steppedPier on all 4 1F facades
  const front1 = semanticWallFrame(g, 'front', D, MAT_ASHLAR);
  const rear1 = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const left1 = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const right1 = semanticWallFrame(g, 'right', B, MAT_ASHLAR);
  for (const px of [A + 4, A + 36, B - 36, B - 4]) {
    steppedPier(front1, { center: px, base: FLOOR1_Y + 1, spring: FLOOR2_Y - 2, half: 2, stone: P.trimXY, trim: P.seawallXY });
    steppedPier(rear1, { center: px, base: FLOOR1_Y + 1, spring: FLOOR2_Y - 2, half: 2, stone: P.trimXY, trim: P.seawallXY });
  }
  for (const pz of [C + 5, D - 5]) {
    steppedPier(left1, { center: pz, base: FLOOR1_Y + 1, spring: FLOOR2_Y - 2, half: 2, stone: P.trimZY, trim: P.seawallZY });
    steppedPier(right1, { center: pz, base: FLOOR1_Y + 1, spring: FLOOR2_Y - 2, half: 2, stone: P.trimZY, trim: P.seawallZY });
  }

  // 2. Main South Tavern Entryway (clear 36 cells = 2.25m wide x 42 cells tall) + relieving stone arch
  clearBox(g, DOOR_CX - DOOR_HALF_W, FLOOR1_Y + 1, D - 6, DOOR_CX + DOOR_HALF_W, FLOOR1_Y + DOOR_H, D + 5);
  fillBox(g, DOOR_CX - DOOR_HALF_W - 2, FLOOR1_Y + 1, D - 2, DOOR_CX - DOOR_HALF_W - 1, FLOOR1_Y + DOOR_H + 2, D + 2, P.darkKeelXY, MAT_TIMBER);
  fillBox(g, DOOR_CX + DOOR_HALF_W + 1, FLOOR1_Y + 1, D - 2, DOOR_CX + DOOR_HALF_W + 2, FLOOR1_Y + DOOR_H + 2, D + 2, P.darkKeelXY, MAT_TIMBER);
  fillBox(g, DOOR_CX - DOOR_HALF_W - 3, FLOOR1_Y + DOOR_H + 1, D - 2, DOOR_CX + DOOR_HALF_W + 3, FLOOR1_Y + DOOR_H + 3, D + 3, P.darkKeelXY, MAT_TIMBER);
  archRing(front1, {
    center: DOOR_CX,
    spring: FLOOR1_Y + DOOR_H - 12,
    radius: DOOR_HALF_W,
    thickness: 2,
    depth: 2,
    stone: P.copingXY,
    joint: PAL.seawallDeep,
    key: PAL.brassAged,
  });
  // Re-clear portal opening cleanly under archRing
  clearBox(g, DOOR_CX - DOOR_HALF_W, FLOOR1_Y + 1, D - 6, DOOR_CX + DOOR_HALF_W, FLOOR1_Y + DOOR_H, D + 5);
  // Folded-open heavy plank tavern doors recessed inside jambs
  fillBox(g, DOOR_CX - DOOR_HALF_W, FLOOR1_Y + 1, D - 10, DOOR_CX - DOOR_HALF_W + 1, FLOOR1_Y + DOOR_H - 2, D - 2, P.teakZY, MAT_TIMBER);
  fillBox(g, DOOR_CX + DOOR_HALF_W - 1, FLOOR1_Y + 1, D - 10, DOOR_CX + DOOR_HALF_W, FLOOR1_Y + DOOR_H - 2, D - 2, P.teakZY, MAT_TIMBER);
  // Warm flanking brass entrance lanterns
  for (const lx of [DOOR_CX - DOOR_HALF_W - 5, DOOR_CX + DOOR_HALF_W + 5]) {
    fillBox(g, lx - 1, FLOOR1_Y + 29, D + 1, lx + 1, FLOOR1_Y + 30, D + 4, PAL.ironDark, MAT_IRON);
    fillBox(g, lx - 1, FLOOR1_Y + 24, D + 2, lx + 1, FLOOR1_Y + 28, D + 4, PAL.lanternAmber, MAT_LAMP);
    fillBox(g, lx - 1, FLOOR1_Y + 23, D + 2, lx + 1, FLOOR1_Y + 23, D + 4, PAL.brassAged, MAT_BRASS);
  }

  // Secondary East Dockside Service Portal (clear 28 cells = 1.75m wide x 40 cells tall)
  clearBox(g, B - 6, FLOOR1_Y + 1, EAST_DOOR_CZ - EAST_DOOR_HALF_W, B + 5, FLOOR1_Y + EAST_DOOR_H, EAST_DOOR_CZ + EAST_DOOR_HALF_W);
  fillBox(g, B - 2, FLOOR1_Y + 1, EAST_DOOR_CZ - EAST_DOOR_HALF_W - 2, B + 2, FLOOR1_Y + EAST_DOOR_H + 2, EAST_DOOR_CZ - EAST_DOOR_HALF_W - 1, P.darkKeelZY, MAT_TIMBER);
  fillBox(g, B - 2, FLOOR1_Y + 1, EAST_DOOR_CZ + EAST_DOOR_HALF_W + 1, B + 2, FLOOR1_Y + EAST_DOOR_H + 2, EAST_DOOR_CZ + EAST_DOOR_HALF_W + 2, P.darkKeelZY, MAT_TIMBER);
  fillBox(g, B - 2, FLOOR1_Y + EAST_DOOR_H + 1, EAST_DOOR_CZ - EAST_DOOR_HALF_W - 3, B + 3, FLOOR1_Y + EAST_DOOR_H + 3, EAST_DOOR_CZ + EAST_DOOR_HALF_W + 3, P.darkKeelZY, MAT_TIMBER);

  // Projecting Wrought-Iron Bracket & Hanging Ship Lantern for separable kinetic `sailor_inn_anchor_sign`
  fillBox(g, SIGN_X - 1, SIGN_BRACKET_Y, D + 1, SIGN_X + 1, SIGN_BRACKET_Y + 2, D + 18, PAL.ironDark, MAT_IRON);
  fillBox(g, SIGN_X - 1, SIGN_BRACKET_Y - 6, D + 1, SIGN_X + 1, SIGN_BRACKET_Y, D + 4, PAL.ironDark, MAT_IRON);
  fillBox(g, SIGN_X - 1, SIGN_BRACKET_Y - 8, D + 16, SIGN_X + 1, SIGN_BRACKET_Y - 3, D + 19, PAL.lanternAmber, MAT_LAMP);
  fillBox(g, SIGN_X - 1, SIGN_BRACKET_Y - 2, D + 16, SIGN_X + 1, SIGN_BRACKET_Y - 2, D + 19, PAL.brassAged, MAT_BRASS);

  // 3. Northwest Single-Story Rum-Cellar Annex (x = 16..A, z = C+8..C+72)
  fillBox(g, 16, FLOOR1_Y + 1, C + 8, A + 1, FLOOR2_Y - 8, C + 12, P.coralXY, MAT_ASHLAR);
  fillBox(g, 16, FLOOR1_Y + 1, C + 68, A + 1, FLOOR2_Y - 8, C + 72, P.coralXY, MAT_ASHLAR);
  fillBox(g, 16, FLOOR1_Y + 1, C + 8, 20, FLOOR2_Y - 8, C + 72, P.coralZY, MAT_ASHLAR);
  // Interior archway connecting tavern hall to rum cellar
  clearBox(g, A - 2, FLOOR1_Y + 1, C + 28, A + 6, FLOOR1_Y + 34, C + 52);
  // Sloped tarred-slate lean-to roof over rum cellar annex with exposed rafters
  for (let x = 14; x <= A; x += 1) {
    const ry = FLOOR2_Y - 10 + Math.round(((x - 14) / Math.max(1, A - 14)) * 12);
    fillBox(g, x, ry, C + 6, x, ry + 2, C + 74, P.hullRoof, MAT_TILE);
  }
  for (let rz = C + 10; rz <= C + 70; rz += 12) {
    fillBox(g, 14, FLOOR2_Y - 12, rz, 16, FLOOR2_Y - 11, rz + 1, P.darkKeelZY, MAT_TIMBER);
  }
  buildTavernWindow(g, 'left', 16, C + 40, FLOOR1_Y + 12, FLOOR1_Y + 30, 5, P, glassSpecs);

  // 4. 1F Shuttered Tavern Windows across all 4 facades (zero occlusion, zero portal/chimney overlap)
  buildTavernWindow(g, 'front', D, A + 18, FLOOR1_Y + 14, FLOOR1_Y + 34, 5, P, glassSpecs, { awning: true });
  buildTavernWindow(g, 'front', D, B - 18, FLOOR1_Y + 14, FLOOR1_Y + 34, 5, P, glassSpecs, { awning: true });
  buildTavernWindow(g, 'rear', C, A + 20, FLOOR1_Y + 14, FLOOR1_Y + 34, 5, P, glassSpecs);
  buildTavernWindow(g, 'rear', C, MID_X - 4, FLOOR1_Y + 14, FLOOR1_Y + 34, 5, P, glassSpecs);
  buildTavernWindow(g, 'rear', C, B - 18, FLOOR1_Y + 14, FLOOR1_Y + 34, 5, P, glassSpecs);
  buildTavernWindow(g, 'left', A, D - 22, FLOOR1_Y + 14, FLOOR1_Y + 34, 5, P, glassSpecs);
  buildTavernWindow(g, 'right', B, C + 22, FLOOR1_Y + 14, FLOOR1_Y + 34, 5, P, glassSpecs);
  buildTavernWindow(g, 'right', B, D - 22, FLOOR1_Y + 14, FLOOR1_Y + 34, 5, P, glassSpecs);
}

/* ============================================================================
 * Stage 3: Cantilevered 2F Ship-Rib Timber Deck, Portholes, Rope Railings & Cloth
 * ========================================================================== */

function buildCantileveredSecondFloor(g, P, glassSpecs, clothSpecs) {
  // 1. Curved Dark-Keel Ship-Rib Cantilever Knee Brackets supporting 2F overhang on all 4 facades
  const frontRibXs = [A + 6, A + 30, A + 54, A + 78, A + 102, B - 12];
  for (const rx of frontRibXs) {
    for (let step = 0; step < 12; step += 1) {
      const ry = FLOOR2_Y - 12 + step;
      const proj = Math.round((step / 11) * 9);
      fillBox(g, rx - 1, ry, D + 1, rx + 2, ry, D + 1 + proj, P.darkKeelXY, MAT_TIMBER);
      fillBox(g, rx - 1, ry, C - 1 - Math.round((step / 11) * 7), rx + 2, ry, C - 1, P.darkKeelXY, MAT_TIMBER);
    }
  }
  const sideRibZs = [C + 10, C + 36, C + 62, C + 88, D - 10];
  for (const rz of sideRibZs) {
    for (let step = 0; step < 12; step += 1) {
      const ry = FLOOR2_Y - 12 + step;
      const proj = Math.round((step / 11) * 7);
      fillBox(g, A - 1 - proj, ry, rz - 1, A - 1, ry, rz + 2, P.darkKeelZY, MAT_TIMBER);
      fillBox(g, B + 1, ry, rz - 1, B + 1 + proj, ry, rz + 2, P.darkKeelZY, MAT_TIMBER);
    }
  }

  // 2. 2F Cantilevered Ship-Plank Floor Deck & Exterior Front/East Sailor Catwalk Balcony
  fillBox(g, A2, FLOOR2_Y - 2, C2, B2, FLOOR2_Y, D2, P.honeyXZ, MAT_TIMBER);
  fillBox(g, A2, FLOOR2_Y - 2, D2 + 1, B2 + 10, FLOOR2_Y, D2 + 10, P.honeyXZ, MAT_TIMBER);
  fillBox(g, B2 + 1, FLOOR2_Y - 2, C2, B2 + 10, FLOOR2_Y, D2 + 10, P.honeyXZ, MAT_TIMBER);

  // Rear (North) cantilevered rum-cask hoist gallery & seawall chimney buttress
  fillBox(g, A2 + 16, FLOOR2_Y - 2, C2 - 7, B2 - 16, FLOOR2_Y, C2 - 1, P.honeyXZ, MAT_TIMBER);
  for (let bx = A2 + 18; bx <= B2 - 18; bx += 18) {
    fillBox(g, bx, FLOOR2_Y + 1, C2 - 7, bx + 2, FLOOR2_Y + 14, C2 - 5, P.darkKeelXY, MAT_TIMBER);
    fillBox(g, bx, FLOOR2_Y + 15, C2 - 7, bx + 2, FLOOR2_Y + 16, C2 - 5, PAL.brassAged, MAT_BRASS);
  }
  for (const ropeY of [FLOOR2_Y + 7, FLOOR2_Y + 12]) {
    fillBox(g, A2 + 18, ropeY, C2 - 6, B2 - 18, ropeY, C2 - 6, PAL.ropeHemp, MAT_FABRIC);
  }
  fillBox(g, HEARTH_CX - 6, FLOOR1_Y + 1, C - 6, HEARTH_CX + 6, FLOOR2_Y - 2, C, P.seawallXY, MAT_STONE);
  fillBox(g, HEARTH_CX - 5, FLOOR2_Y - 1, C2 - 4, HEARTH_CX + 5, PLATE_Y, C2, P.seawallXY, MAT_STONE);

  // Heavy Timber Bollard Posts & Taut Hemp Ship-Rope Railings along the 2F balcony
  for (let bx = A2 + 2; bx <= B2 + 8; bx += 16) {
    fillBox(g, bx, FLOOR2_Y + 1, D2 + 8, bx + 2, FLOOR2_Y + 14, D2 + 10, P.darkKeelXY, MAT_TIMBER);
    fillBox(g, bx, FLOOR2_Y + 15, D2 + 8, bx + 2, FLOOR2_Y + 16, D2 + 10, PAL.brassAged, MAT_BRASS);
  }
  for (let bz = C2 + 2; bz <= D2 + 8; bz += 16) {
    fillBox(g, B2 + 8, FLOOR2_Y + 1, bz, B2 + 10, FLOOR2_Y + 14, bz + 2, P.darkKeelZY, MAT_TIMBER);
    fillBox(g, B2 + 8, FLOOR2_Y + 15, bz, B2 + 10, FLOOR2_Y + 16, bz + 2, PAL.brassAged, MAT_BRASS);
  }
  for (const ropeY of [FLOOR2_Y + 7, FLOOR2_Y + 12]) {
    fillBox(g, A2 + 2, ropeY, D2 + 9, B2 + 9, ropeY, D2 + 9, PAL.ropeHemp, MAT_FABRIC);
    fillBox(g, B2 + 9, ropeY, C2 + 2, B2 + 9, ropeY, D2 + 9, PAL.ropeHemp, MAT_FABRIC);
  }

  // 3. 2F Hollow Ship-Plank Timber Cabin Walls (orthogonal xy/zy skins, 4 vox thick)
  fillBox(g, A2, FLOOR2_Y + 1, C2, B2, PLATE_Y, C2 + 3, P.teakXY, MAT_TIMBER);
  fillBox(g, A2, FLOOR2_Y + 1, D2 - 3, B2, PLATE_Y, D2, P.teakXY, MAT_TIMBER);
  fillBox(g, A2, FLOOR2_Y + 1, C2, A2 + 3, PLATE_Y, D2, P.teakZY, MAT_TIMBER);
  fillBox(g, B2 - 3, FLOOR2_Y + 1, C2, B2, PLATE_Y, D2, P.teakZY, MAT_TIMBER);

  // Dark-keel horizontal rubbing strakes & exterior vertical hull ribs
  for (const bandY of [FLOOR2_Y + 1, FLOOR2_Y + 21, PLATE_Y - 2]) {
    fillBox(g, A2 - 1, bandY, C2 - 1, B2 + 1, bandY + 1, C2, P.darkKeelXY, MAT_TIMBER);
    fillBox(g, A2 - 1, bandY, D2, B2 + 1, bandY + 1, D2 + 1, P.darkKeelXY, MAT_TIMBER);
    fillBox(g, A2 - 1, bandY, C2 - 1, A2, bandY + 1, D2 + 1, P.darkKeelZY, MAT_TIMBER);
    fillBox(g, B2, bandY, C2 - 1, B2 + 1, bandY + 1, D2 + 1, P.darkKeelZY, MAT_TIMBER);
  }
  for (const rx of frontRibXs) {
    fillBox(g, rx - 1, FLOOR2_Y + 1, D2, rx + 2, PLATE_Y, D2 + 2, P.darkKeelXY, MAT_TIMBER);
    fillBox(g, rx - 1, FLOOR2_Y + 1, C2 - 2, rx + 2, PLATE_Y, C2, P.darkKeelXY, MAT_TIMBER);
  }
  for (const rz of sideRibZs) {
    fillBox(g, A2 - 2, FLOOR2_Y + 1, rz - 1, A2, PLATE_Y, rz + 2, P.darkKeelZY, MAT_TIMBER);
    fillBox(g, B2, FLOOR2_Y + 1, rz - 1, B2 + 2, PLATE_Y, rz + 2, P.darkKeelZY, MAT_TIMBER);
  }

  // 4. 2F Circular Brass Ship Portholes & Balcony Cabin Doorway
  const portY = FLOOR2_Y + 23;
  clearBox(g, MID_X - 24, FLOOR2_Y + 1, D2 - 5, MID_X - 10, FLOOR2_Y + 34, D2 + 4);
  fillBox(g, MID_X - 25, FLOOR2_Y + 1, D2 - 1, MID_X - 24, FLOOR2_Y + 35, D2 + 1, P.darkKeelXY, MAT_TIMBER);
  fillBox(g, MID_X - 10, FLOOR2_Y + 1, D2 - 1, MID_X - 9, FLOOR2_Y + 35, D2 + 1, P.darkKeelXY, MAT_TIMBER);
  fillBox(g, MID_X - 25, FLOOR2_Y + 34, D2 - 1, MID_X - 9, FLOOR2_Y + 36, D2 + 2, P.darkKeelXY, MAT_TIMBER);
  for (const px of [A2 + 26, MID_X + 16, B2 - 26]) {
    buildBrassPorthole(g, 'front', D2, px, portY, 6, glassSpecs);
  }
  // Rear portholes (strictly clear of North chimney at HEARTH_CX = 136 -> 131..141)
  for (const px of [A2 + 26, MID_X - 12, B2 - 22]) {
    buildBrassPorthole(g, 'rear', C2, px, portY, 6, glassSpecs);
  }
  // West & East portholes
  for (const pz of [C2 + 24, MID_Z, D2 - 24]) {
    buildBrassPorthole(g, 'left', A2, pz, portY, 6, glassSpecs);
    buildBrassPorthole(g, 'right', B2, pz, portY, 6, glassSpecs);
  }

  // 5. Four Solid-Backed Crimson & Navy Maritime Banners (all RGB <= 0xf0, 0.00 pin gap, 0 sanitizer edits)
  // Mounted on solid 2F corner wall bays (x = 41 and x = 173, clear of all portholes, doors & ribs)
  const banWVox = 8; // 0.50m
  const banHVox = 20; // 1.25m
  const banW = r4(banWVox * VS);
  const banH = r4(banHVox * VS);
  const banRodY = PLATE_Y - 6; // 110 -> bottom at y = 90 (above 2F balcony rail y = 88, below eaves!)
  const outD = 3; // crossbar outer voxel at d = +4 (clear of vertical ribs at d = +2)
  for (const [bId, face, plane, uC, tint, phase] of [
    ['front_west_maritime_banner', 'front', D2, A2 + 9, PAL.crimsonSail, 0.25],
    ['front_east_maritime_banner', 'front', D2, B2 - 9, PAL.navyPennant, 1.45],
    ['rear_west_maritime_banner', 'rear', C2, A2 + 9, PAL.navyPennant, 2.65],
    ['rear_east_maritime_banner', 'rear', C2, B2 - 9, PAL.crimsonSail, 3.85],
  ]) {
    const sign = face === 'rear' ? -1 : 1;
    addBannerMount(g, face, plane, uC, banRodY, 4, outD, banWVox);
    clothSpecs.push({
      id: bId,
      pos: [uC + 0.5, banRodY - banHVox * 0.5, plane + 0.5 + sign * (outD + 1.5)],
      rotation: [0, face === 'rear' ? Math.PI : 0, 0],
      size: [banW, banH],
      tint,
      pin: 'top',
      amplitude: 0.055,
      phase,
    });
  }
}

/* ============================================================================
 * Stage 4: Inverted Ship-Hull Ribbed Roof, Interior Bar, Stairs, Bunks & Flue
 * ========================================================================== */

function buildInvertedHullRoofAndInterior(g, P, glassSpecs) {
  // 1. Convex Curved Inverted Ship-Hull Roof (y = PLATE_Y..RIDGE_Y)
  const hullH = RIDGE_Y - PLATE_Y;
  const halfSpanZ = Math.floor((D2 - C2) * 0.5) + 4;

  for (let dy = 0; dy <= hullH; dy += 1) {
    const y = PLATE_Y + dy;
    const t = dy / hullH;
    const curHalfZ = Math.round(halfSpanZ * Math.sqrt(Math.max(0, 1 - t * t)));
    const nextHalfZ = dy < hullH
      ? Math.round(halfSpanZ * Math.sqrt(Math.max(0, 1 - Math.pow((dy + 1) / hullH, 2))))
      : 0;
    const z0 = HULL_MID_Z - curHalfZ;
    const z1 = HULL_MID_Z + curHalfZ;
    const z0In = Math.min(HULL_MID_Z, Math.max(z0 + 3, HULL_MID_Z - nextHalfZ + 2));
    const z1In = Math.max(HULL_MID_Z, Math.min(z1 - 3, HULL_MID_Z + nextHalfZ - 2));

    // Tarred-slate inverted hull shell (100% watertight continuous arch closing flush into the keel ridge)
    fillBox(g, A2 - 3, y, z0, B2 + 3, y, z0In, P.hullRoof, MAT_TILE);
    fillBox(g, A2 - 3, y, z1In, B2 + 3, y, z1, P.hullRoof, MAT_TILE);

    // Projecting exterior curved dark-teak ship-ribs strapping the inverted hull every 16 cells
    const ribZ0In = Math.min(HULL_MID_Z, Math.max(z0 + 1, HULL_MID_Z - nextHalfZ + 1));
    const ribZ1In = Math.max(HULL_MID_Z, Math.min(z1 - 1, HULL_MID_Z + nextHalfZ - 1));
    for (let rx = A2 - 2; rx <= B2 + 2; rx += 16) {
      fillBox(g, rx, y, z0 - 2, rx + 2, y, ribZ0In, P.darkKeelXY, MAT_TIMBER);
      fillBox(g, rx, y, ribZ1In, rx + 2, y, z1 + 2, P.darkKeelXY, MAT_TIMBER);
    }

    // West & East teak-planked ship-transom gable walls
    if (z0 + 4 <= z1 - 4) {
      fillBox(g, A2, y, z0 + 4, A2 + 3, y, z1 - 4, P.teakZY, MAT_TIMBER);
      fillBox(g, B2 - 3, y, z0 + 4, B2, y, z1 - 4, P.teakZY, MAT_TIMBER);
    }
  }

  // Thick upturned wooden ship-keel ridge beam + West prow finial & East stern brass lantern
  fillBox(g, A2 - 6, RIDGE_Y, HULL_MID_Z - 2, B2 + 6, RIDGE_Y + 4, HULL_MID_Z + 2, P.darkKeelXY, MAT_TIMBER);
  fillBox(g, A2 - 10, RIDGE_Y + 4, HULL_MID_Z - 1, A2 - 4, RIDGE_Y + 12, HULL_MID_Z + 1, P.darkKeelXY, MAT_TIMBER);
  fillBox(g, A2 - 12, RIDGE_Y + 10, HULL_MID_Z - 1, A2 - 8, RIDGE_Y + 14, HULL_MID_Z + 1, PAL.brassBright, MAT_BRASS);
  // Weathervane iron mounting collar on keel ridge (separable kinetic `sailor_inn_keel_vane` attaches here)
  fillBox(g, VANE_X - 1, RIDGE_Y + 4, VANE_Z - 1, VANE_X + 1, VANE_BASE_Y, VANE_Z + 1, PAL.ironDark, MAT_IRON);
  // East stern cabin brass lantern
  fillBox(g, B2 + 4, RIDGE_Y - 2, HULL_MID_Z - 2, B2 + 8, RIDGE_Y + 4, HULL_MID_Z + 2, PAL.brassAged, MAT_BRASS);
  fillBox(g, B2 + 5, RIDGE_Y - 1, HULL_MID_Z - 1, B2 + 7, RIDGE_Y + 3, HULL_MID_Z + 1, PAL.lanternAmber, MAT_LAMP);

  // Twin South & North Ship-Deck Skylight Dormers (projecting cleanly out of upper hull slope between ribs)
  for (const [dz, face, sign] of [[HULL_MID_Z + 46, 'front', 1], [HULL_MID_Z - 46, 'rear', -1]]) {
    for (const dx of [70, 150]) {
      const plane = dz + sign * 8;
      const zBack = dz - sign * 14;
      const zMin = Math.min(zBack, plane);
      const zMax = Math.max(zBack, plane);
      // Ground dormer cheeks & gable pediment solidly into the inverted hull shell
      fillBox(g, dx - 6, PLATE_Y + 18, zMin, dx + 6, PLATE_Y + 34, zMax, P.teakXY, MAT_TIMBER);
      for (let py = 0; py <= 5; py += 1) {
        const hw = Math.max(1, 7 - py);
        fillBox(g, dx - hw, PLATE_Y + 35 + py, zMin - 1, dx + hw, PLATE_Y + 35 + py, zMax + 1, P.hullRoof, MAT_TILE);
      }
      // Clear full dormer window cavity & outer sightline strictly AFTER hull roof & dormer roof
      const zOut = plane + sign * 8;
      clearBox(g, dx - 4, PLATE_Y + 23, Math.min(zBack, zOut), dx + 4, PLATE_Y + 31, Math.max(zBack, zOut));
      // Outer timber sill & central mullion at outer face d = 0
      fillBox(g, dx - 5, PLATE_Y + 21, Math.min(plane - sign, plane + sign), dx + 5, PLATE_Y + 22, Math.max(plane - sign, plane + sign), P.darkKeelXY, MAT_TIMBER);
      fillBox(g, dx, PLATE_Y + 23, plane, dx, PLATE_Y + 31, plane, P.darkKeelXY, MAT_TIMBER);
      glassSpecs.push({
        face,
        plane,
        u: dx + 0.5,
        v: PLATE_Y + 27.5,
        d: -2.5,
        size: [r4(7 * VS), r4(8 * VS)],
        tint: 0xf7cf82,
        opacity: 0.44,
      });
    }
  }

  // 2. Solid 6-Connected Timber Ship-Companionway Staircase (1F -> 2F, inset clear of rear 1F windows!)
  const stairZ0 = C + 13; // 47 (13 vox clear of North wall C = 34 -> zero window occlusion!)
  const stairZ1 = C + 24; // 58
  const steps = 16;
  for (let s = 0; s < steps; s += 1) {
    const sx0 = 46 + s * 3;
    const sx1 = sx0 + 3;
    const sy = FLOOR1_Y + 1 + s * 3;
    fillBox(g, sx0, FLOOR1_Y + 1, stairZ0, sx1, sy - 1, stairZ1, P.darkKeelXY, MAT_TIMBER);
    fillBox(g, sx0, sy, stairZ0, sx1, sy, stairZ1, P.honeyXZ, MAT_TIMBER);
    clearBox(g, sx0, sy + 1, stairZ0 - 1, sx1, FLOOR2_Y + 16, stairZ1 + 1);
  }

  // 3. 1F Black-Rum Teak Bar Counter & Rum Barrels (East-central taproom)
  const barX0 = MID_X + 6;
  const barX1 = B - 22;
  const barZ = MID_Z - 6;
  fillBox(g, barX0, FLOOR1_Y + 1, barZ - 3, barX1, FLOOR1_Y + 14, barZ + 3, P.teakXY, MAT_TIMBER);
  fillBox(g, barX0 - 1, FLOOR1_Y + 15, barZ - 4, barX1 + 1, FLOOR1_Y + 16, barZ + 4, P.honeyXZ, MAT_TIMBER);
  fillBox(g, barX0, FLOOR1_Y + 3, barZ + 5, barX1, FLOOR1_Y + 4, barZ + 5, PAL.brassAged, MAT_BRASS);
  for (const caskX of [barX0 + 4, barX0 + 18, barX0 + 32]) {
    fillBox(g, caskX, FLOOR1_Y + 1, barZ - 16, caskX + 8, FLOOR1_Y + 11, barZ - 8, P.darkKeelXY, MAT_TIMBER);
    fillBox(g, caskX + 1, FLOOR1_Y + 4, barZ - 16, caskX + 7, FLOOR1_Y + 4, barZ - 8, PAL.ironDark, MAT_IRON);
    fillBox(g, caskX + 1, FLOOR1_Y + 8, barZ - 16, caskX + 7, FLOOR1_Y + 8, barZ - 8, PAL.ironDark, MAT_IRON);
  }

  // 4. 2F Cantilevered Sailor Cabin Hammock Bunk Posts & Sea Chests (inset clear of rear portholes!)
  for (const bx of [A2 + 24, MID_X + 12, B2 - 34]) {
    fillBox(g, bx, FLOOR2_Y + 1, C2 + 18, bx + 2, FLOOR2_Y + 22, C2 + 20, P.darkKeelXY, MAT_TIMBER);
    fillBox(g, bx + 18, FLOOR2_Y + 1, C2 + 18, bx + 20, FLOOR2_Y + 22, C2 + 20, P.darkKeelXY, MAT_TIMBER);
    fillBox(g, bx + 2, FLOOR2_Y + 10, C2 + 17, bx + 18, FLOOR2_Y + 11, C2 + 22, PAL.ropeHemp, MAT_FABRIC);
    fillBox(g, bx + 4, FLOOR2_Y + 1, C2 + 16, bx + 16, FLOOR2_Y + 7, C2 + 22, P.teakXY, MAT_TIMBER);
  }

  // 5. North-Wall Sea-Fish Grill Hearth & TRUE Unobstructed Vertical Chimney Flue (4x4 clear shaft)
  fillBox(g, HEARTH_CX - 6, FLOOR1_Y + 1, HEARTH_CZ - 5, HEARTH_CX + 6, FLUE_TOP_Y, HEARTH_CZ + 5, P.seawallXY, MAT_STONE);
  for (const bandY of [RIDGE_Y - 4, FLUE_TOP_Y - 8, FLUE_TOP_Y - 2]) {
    fillBox(g, HEARTH_CX - 7, bandY, HEARTH_CZ - 6, HEARTH_CX + 7, bandY + 1, HEARTH_CZ + 6, PAL.ironDark, MAT_IRON);
  }
  clearBox(g, HEARTH_CX - 3, FLOOR1_Y + 2, HEARTH_CZ - 2, HEARTH_CX + 3, FLOOR1_Y + 14, HEARTH_CZ + 6);
  fillBox(g, HEARTH_CX - 2, FLOOR1_Y + 2, HEARTH_CZ - 1, HEARTH_CX + 2, FLOOR1_Y + 4, HEARTH_CZ + 1, PAL.hearthEmber, MAT_LAMP);
  fillBox(g, HEARTH_CX - 3, FLOOR1_Y + 6, HEARTH_CZ - 1, HEARTH_CX + 3, FLOOR1_Y + 6, HEARTH_CZ + 2, PAL.ironDark, MAT_IRON);
  clearBox(g, HEARTH_CX - 2, FLOOR1_Y + 10, HEARTH_CZ - 2, HEARTH_CX + 1, FLUE_TOP_Y + 4, HEARTH_CZ + 1);
}

/* ============================================================================
 * Separable Canonical-Material Kinetic Submeshes
 * ========================================================================== */

function buildAnchorSignSubGrid() {
  const sg = new VoxelCraftGrid(13, 15, 4, { voxelSizeMeters: VS });
  // Iron hanger rings & shaft (y = 12..14)
  sg.box(5, 11, 1, 7, 14, 2, PAL.ironDark, MAT_IRON);
  // Brass anchor stock crossbar
  sg.box(2, 9, 1, 10, 10, 2, PAL.brassBright, MAT_BRASS);
  // Central forged-iron anchor shank
  sg.box(5, 2, 1, 7, 10, 2, PAL.ironDark, MAT_METAL);
  // Flared brass-rimmed anchor flukes
  sg.box(1, 0, 1, 11, 2, 2, PAL.brassAged, MAT_BRASS);
  sg.box(0, 2, 1, 2, 5, 2, PAL.brassBright, MAT_BRASS);
  sg.box(10, 2, 1, 12, 5, 2, PAL.brassBright, MAT_BRASS);
  return sg;
}

function buildKeelVaneSubGrid() {
  const sg = new VoxelCraftGrid(16, 11, 4, { voxelSizeMeters: VS });
  // Central forged-iron spindle
  sg.box(7, 0, 1, 8, 9, 2, PAL.ironDark, MAT_IRON);
  // Brass compass-arrow vane bar & trident finial
  sg.box(1, 5, 1, 14, 6, 2, PAL.brassBright, MAT_BRASS);
  sg.box(12, 4, 1, 15, 7, 2, PAL.brassAged, MAT_BRASS);
  sg.box(0, 4, 1, 2, 7, 2, PAL.crimsonSail, MAT_METAL);
  sg.box(7, 9, 1, 8, 10, 2, PAL.brassBright, MAT_BRASS);
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, rootOcc, voxelOffset, pivotMeters, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupiedBounds(subGrid);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
  const [ox, oy, oz] = voxelOffset;
  const dx = r4((ox + subOcc.cx - rootOcc.cx) * VS);
  const dy = r4((oy + subOcc.minVY - rootOcc.minVY) * VS + ORIGIN_Y);
  const dz = r4((oz + subOcc.cz - rootOcc.cz) * VS);

  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.x = r4(buf.bounds.min.x + dx);
      buf.bounds.min.y = r4(buf.bounds.min.y + dy);
      buf.bounds.min.z = r4(buf.bounds.min.z + dz);
      buf.bounds.max.x = r4(buf.bounds.max.x + dx);
      buf.bounds.max.y = r4(buf.bounds.max.y + dy);
      buf.bounds.max.z = r4(buf.bounds.max.z + dz);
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

/* ============================================================================
 * Main 2-Arg RoomKit Builder (`_buildRoomKitBase(idArg, ctx)`)
 * ========================================================================== */

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = buildPainters();
  const glassSpecs = [];
  const clothSpecs = [];

  buildSeawallPierAndBasin(g, P);
  buildFirstFloorAndAnnex(g, P, glassSpecs);
  buildCantileveredSecondFloor(g, P, glassSpecs, clothSpecs);
  buildInvertedHullRoofAndInterior(g, P, glassSpecs);

  // Final safety re-clear on dual portals, flue & dry basin
  clearBox(g, DOOR_CX - DOOR_HALF_W, FLOOR1_Y + 1, D - 6, DOOR_CX + DOOR_HALF_W, FLOOR1_Y + DOOR_H, D + 5);
  clearBox(g, B - 6, FLOOR1_Y + 1, EAST_DOOR_CZ - EAST_DOOR_HALF_W, B + 5, FLOOR1_Y + EAST_DOOR_H, EAST_DOOR_CZ + EAST_DOOR_HALF_W);
  clearBox(g, HEARTH_CX - 2, FLOOR1_Y + 10, HEARTH_CZ - 2, HEARTH_CX + 1, FLUE_TOP_Y + 4, HEARTH_CZ + 1);
  clearBox(g, LIVE_BASIN.x0 + 2, LIVE_BASIN.floorY + 1, LIVE_BASIN.z0 + 2, LIVE_BASIN.x1 - 2, LIVE_BASIN.rimY + 4, LIVE_BASIN.z1 - 2);

  // Post-sculpt occupancy measurement for 0.0000m glass/cloth/kinetic parity
  const occ = measureOccupiedBounds(g);
  const local = (vx, vy, vz) =>
    Object.freeze([
      r4((vx - occ.cx) * VS),
      r4((vy - occ.minVY) * VS + ORIGIN_Y),
      r4((vz - occ.cz) * VS),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
      const rotY = gs.face === 'rear' ? Math.PI : gs.face === 'right' ? Math.PI * 0.5 : gs.face === 'left' ? -Math.PI * 0.5 : 0;
      return Object.freeze({
        position: local(vx, gs.v, vz),
        rotation: Object.freeze([0, r4(rotY), 0]),
        size: Object.freeze(gs.size),
        tint: gs.tint,
        opacity: gs.opacity,
      });
    }),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs) => {
      const part = {
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        rotation: Object.freeze(cs.rotation.map((v) => r4(v))),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: cs.phase,
      };
      if (cs.kind) part.kind = cs.kind;
      return Object.freeze(part);
    }),
  );

  const halfWM = r4(((occ.maxVX - occ.minVX + 1) * VS) * 0.5);
  const halfDM = r4(((occ.maxVZ - occ.minVZ + 1) * VS) * 0.5);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: r4(GRADE * VS),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  // Single root grid capture (omit inspectGrid from finish() to prevent double root capture)
  effectiveCtx.inspectGrid?.(g, 'root');
  const finishCtx = { ...effectiveCtx, inspectGrid: undefined };

  const h = finish(idArg || entryId, g, finishCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
    fluidContainers,
  });

  // Single-shift vertex Y buffers & bounds by ORIGIN_Y (-1.25m)
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.y = r4(buf.bounds.min.y + ORIGIN_Y);
      buf.bounds.max.y = r4(buf.bounds.max.y + ORIGIN_Y);
    }
  }
  h.groundOffsetY = 0;
  const shiftedBounds = {
    min: { x: h.bounds.min.x, y: ORIGIN_Y, z: h.bounds.min.z },
    max: { x: h.bounds.max.x, y: r4(h.bounds.max.y + ORIGIN_Y), z: h.bounds.max.z },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;

  // Attach separable canonical-material kinetic submeshes in ORIGIN_Y-shifted world coordinates
  attachKineticChild(
    h,
    SIGN_NODE,
    buildAnchorSignSubGrid(),
    occ,
    [SIGN_X - 6, SIGN_BRACKET_Y - 15, SIGN_Z - 1],
    local(SIGN_X + 0.5, SIGN_BRACKET_Y - 1, SIGN_Z + 0.5),
    effectiveCtx,
  );
  attachKineticChild(
    h,
    VANE_NODE,
    buildKeelVaneSubGrid(),
    occ,
    [VANE_X - 7, VANE_BASE_Y, VANE_Z - 1],
    local(VANE_X + 0.5, VANE_BASE_Y, VANE_Z + 0.5),
    effectiveCtx,
  );

  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.glassPanes = glassPanes;
  h.clothParts = clothParts;
  h.kineticParts = kineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.fluidContainers = fluidContainers;
  h.roomKit = roomKit;
  h.paletteAccentHex = shadeColorHex(PAL.teakPlankA, 0.94);
  delete h.waterLayout;
  delete h.waterFeatures;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }

  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [11.25, 11.0625, 10.625], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-2.394, 0, 0], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_plan_primary_f0_f1', kind: 'stair', at: [-2.052, 0, 0], yaw: 0, sizeM: [0.93, 3.4, 3.27], options: ['stair_plan_primary_f0_f1_flight'] },
    { id: 'stair_plan_alt_f0_f1', kind: 'stair', at: [-2.394, 0, 0], yaw: 0, sizeM: [0.93, 3.4, 3.27], options: ['stair_plan_alt_f0_f1_flight'] },
  ],
  variants: [
    { id: 'stair_plan_primary_f0_f1_flight', kind: 'stair', widthM: 0.85, points: [[0, 0, -1.15], [0, 3.2, 1.15]] },
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_common_room', floorId: 0, kind: 'hall', x: -2.052, z: 0, hx: 2.223, hz: 4.0375, floorY: 0, ceiling: 3.05 },
        { roomId: 'f0_hearth_kitchen', floorId: 0, kind: 'kitchen', x: 2.263, z: 0, hx: 2.012, hz: 4.0375, floorY: 0, ceiling: 3.05 },
        { roomId: 'f1_guest_gallery', floorId: 1, kind: 'storage', x: -2.052, z: 0, hx: 2.223, hz: 4.0375, floorY: 3.2, ceiling: 3.25 },
        { roomId: 'f1_keeper_quarters', floorId: 1, kind: 'bedroom', x: 2.263, z: 0, hx: 2.012, hz: 4.0375, floorY: 3.2, ceiling: 3.25 },
      ],
      connectors: [
        { id: 'door_plan_primary_f0', kind: 'doorway', from: 'f0_common_room', to: 'f0_hearth_kitchen', points: [[-0.9405, 0, 0], [1.257, 0, 0]] },
        { id: 'door_plan_primary_f1', kind: 'doorway', from: 'f1_guest_gallery', to: 'f1_keeper_quarters', points: [[-0.9405, 3.2, 0], [1.257, 3.2, 0]] },
        { id: 'stair_plan_primary_f0_f1', kind: 'stair', from: 'f0_common_room', to: 'f1_guest_gallery' },
      ],
      targets: [
        { id: 'target_f0_common_room', kind: 'room', at: [-2.052, 0, 0] },
        { id: 'target_f0_hearth_kitchen', kind: 'room', at: [2.263, 0, 0] },
        { id: 'target_f1_guest_gallery', kind: 'room', at: [-2.052, 3.2, 0] },
        { id: 'target_f1_keeper_quarters', kind: 'room', at: [2.263, 3.2, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_common_room' }],
    },
    { id: 'stair_plan_alt_f0_f1_flight', kind: 'stair', widthM: 0.85, points: [[0, 0, -1.15], [0, 3.2, 1.15]] },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_common_room', floorId: 0, kind: 'hall', x: -2.394, z: 0, hx: 1.881, hz: 4.0375, floorY: 0, ceiling: 3.05 },
        { roomId: 'f0_hearth_kitchen', floorId: 0, kind: 'kitchen', x: 1.921, z: 0, hx: 2.354, hz: 4.0375, floorY: 0, ceiling: 3.05 },
        { roomId: 'f1_guest_gallery', floorId: 1, kind: 'storage', x: -2.394, z: 0, hx: 1.881, hz: 4.0375, floorY: 3.2, ceiling: 3.25 },
        { roomId: 'f1_keeper_quarters', floorId: 1, kind: 'bedroom', x: 1.921, z: 0, hx: 2.354, hz: 4.0375, floorY: 3.2, ceiling: 3.25 },
      ],
      connectors: [
        { id: 'door_plan_alt_f0', kind: 'doorway', from: 'f0_common_room', to: 'f0_hearth_kitchen', points: [[-1.4535, 0, 0], [0.744, 0, 0]] },
        { id: 'door_plan_alt_f1', kind: 'doorway', from: 'f1_guest_gallery', to: 'f1_keeper_quarters', points: [[-1.4535, 3.2, 0], [0.744, 3.2, 0]] },
        { id: 'stair_plan_alt_f0_f1', kind: 'stair', from: 'f0_common_room', to: 'f1_guest_gallery' },
      ],
      targets: [
        { id: 'target_f0_common_room', kind: 'room', at: [-2.394, 0, 0] },
        { id: 'target_f0_hearth_kitchen', kind: 'room', at: [1.921, 0, 0] },
        { id: 'target_f1_guest_gallery', kind: 'room', at: [-2.394, 3.2, 0] },
        { id: 'target_f1_keeper_quarters', kind: 'room', at: [1.921, 3.2, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_common_room' }],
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
