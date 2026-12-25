/**
 * @file src/content/packs/cultures/kingdom_greyharbor_south/la31_gh_bld_coral_arcade_customs_house.js
 * Unified Single Gold Version (Batch L2-Arch #29) — Greyharbor Maritime Landmark:
 * `c3_gh_bld_coral_arcade_customs_house` (珊瑚拱廊港务税关署 / Greyharbor Coral-Stone Arcade Maritime Customs House).
 *
 * Craft & Engineering Guarantees (`0.0625m` Teardown/SoD Parity):
 * - Zero `matte_voxel` (ID 29): 100% canonical semantic materials (`stone`, `ashlar`, `plaster`,
 *   `tile`, `timber`, `endgrain`, `forged_metal`, `iron`, `brass`, `fabric`, `emissive_lamp`).
 * - Orthogonal face-tangent painters (`plane: 'xy'|'zy'|'xz'`, `stepU=1, stepV=1`) with coastal
 *   salt-tide seawall weathering, dressed coral-limestone ashlar quoins, verdigris glazed tile
 *   belt courses, sea-blue glazed-tile hipped roof, and exposed tung-oil teak rafters.
 * - Slope-ready hollow coastal seawall plinth (`GRADE = 16`, `ORIGIN_Y = -1.0m`), zero-drift
 *   LOD0/LOD1 Y-shift, and proper LOD1 downsampling (`_buildRoomKitBase(idArg, ctx)`).
 * - Walkable two-story L-wing customs hall with unobstructed South arcade portal, East quay cargo
 *   door, 2F terrace doorway, continuous L-shaped teak staircase, tariff counter, chart archive,
 *   West warming hearth with continuous vertical hollow through-flue, and 100% dry closed-shell
 *   East quay cargo quarantine stone basin (`fluidContainers`, 0 baked water voxels).
 * - Zero occluded glazing (`plane + 0.5 + sign * -3.0`), zero floating/shifted/dropped cloth
 *   (pier-backed azure-and-gold banners with brass pin collars at `t = -0.4, 0, +0.4` + flagpole
 *   belfry wind pennant `kind: 'bunting'`).
 * - Two separable canonical-material kinetic submeshes (`customs_harbor_signal_bell` oscillating,
 *   `customs_clocktower_weathervane` rotating without `amplitude`) registered with exact voxel offsets.
 * - Reconciled 10-socket union (`la31 + p3b`), `storageProfile.slots === 12`, `roomKit`, and frozen
 *   10-field `frontageSpec` exposed on all 5 canonical sites.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c3_gh_bld_coral_arcade_customs_house';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const GRADE = 16; // 1.0m slope-ready coastal seawall skirt
const ORIGIN_Y = -(GRADE * VS); // -1.0m

const GX = 192;
const GY = 186;
const GZ = 168;

// Occupied envelope X = 6..187 (182 vox = 11.375m, cx = 97.0), Z = 12..164 (153 vox = 9.5625m, cz = 88.5)
const REF_CX = 97.0;
const REF_CZ = 88.5;
const r3 = (n) => +n.toFixed(3);
const r4 = (n) => +n.toFixed(4);
const toX = (gx) => r4((gx - REF_CX) * VS);
const toY = (gy) => r4((gy - GRADE) * VS);
const toZ = (gz) => r4((gz - REF_CZ) * VS);

// Main customs house footprint (148 x 106 vox = 9.25m x 6.625m)
const A = 18;
const B = 166;
const C = 18;
const D = 124;
const WALL_T = 5;
const FL1_Y = GRADE + 50; // 66 (+3.125m)
const PLATE_Y = 112; // +6.0m
const RIDGE_Y = 144; // +8.0m

// SW L-wing ground-floor setback (x = 18..58, z = 94..124)
const SW_RECESS_X = 58;
const SW_RECESS_Z = 94;

// South main customs portal under SE arcade (30 vox = 1.875m wide, 40 vox = 2.5m tall)
const DOOR_X0 = 90;
const DOOR_X1 = 120;
const DOOR_Y1 = GRADE + 40;

// West duty-officer warming hearth & continuous vertical hollow chimney flue
const CHIM_X0 = 7;
const CHIM_X1 = 19;
const CHIM_Z0 = 56;
const CHIM_Z1 = 74;
const FLUE_X0 = 11;
const FLUE_X1 = 15;
const FLUE_Z0 = 62;
const FLUE_Z1 = 68;
const CHIM_TOP_Y = 152;

// East quay dry-masonry cargo quarantine stone basin (0 baked water voxels)
const BASIN_X0 = 168;
const BASIN_X1 = 184;
const BASIN_Z0 = 92;
const BASIN_Z1 = 116;
const BASIN_FLOOR_Y = GRADE + 2; // 18 -> +0.125m
const BASIN_RIM_Y = GRADE + 9; // 25 -> +0.5625m
const BASIN_WATER_Y = GRADE + 7; // 23 -> +0.4375m

// NE Harbor Clock & Signal-Bell Tower
const TOWER_X0 = 132;
const TOWER_X1 = 162;
const TOWER_Z0 = 22;
const TOWER_Z1 = 52;
const TOWER_CX = 147;
const TOWER_CZ = 37;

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

const BELL_NODE = 'customs_harbor_signal_bell';
const VANE_NODE = 'customs_clocktower_weathervane';

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: 92,
  grade: GRADE,
  plate: PLATE_Y,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'east_cargo_quarantine_basin',
    kind: 'coastal_quarantine_trough',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 759,
    spillRimY: toY(BASIN_RIM_Y),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'east_cargo_quarantine_basin_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: toX((BASIN_X0 + BASIN_X1) * 0.5), y: toY(BASIN_RIM_Y), z: toZ((BASIN_Z0 + BASIN_Z1) * 0.5) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.45,
      }),
      Object.freeze({
        id: 'east_cargo_quarantine_basin_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: toX(BASIN_X0 + 2), y: toY(BASIN_RIM_Y), z: toZ(104) }),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: 0.08,
      }),
      Object.freeze({
        id: 'east_cargo_quarantine_basin_outlet',
        kind: 'outlet',
        localPos: Object.freeze({ x: toX(BASIN_X1 - 2), y: toY(BASIN_FLOOR_Y + 1), z: toZ(104) }),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: 0.08,
      }),
    ]),
  }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: BELL_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(TOWER_CX + 0.5), toY(160), toZ(TOWER_CZ + 0.5)]),
    amplitude: 0.14,
    speed: 0.68,
  }),
  Object.freeze({
    node: VANE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toX(TOWER_CX + 0.5), toY(172), toZ(TOWER_CZ + 0.5)]),
    speed: 0.32,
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
  if (opts.part) rec.part = opts.part;
  return Object.freeze(rec);
}

const PORTAL_CX = toX((DOOR_X0 + DOOR_X1) * 0.5);
const PORTAL_Z = toZ(D);

export const interactionSockets = Object.freeze([
  // Reconciled union of la31 + p3b sockets
  makeSocket('sock_customs_south_portal', [PORTAL_CX, 0, toZ(154)], [PORTAL_CX, 0, PORTAL_Z], [PORTAL_CX, 0, toZ(160)], { kind: 'door' }),
  makeSocket('sock_customs_tariff_counter', [toX(106), 0, toZ(96)], [toX(106), toY(GRADE + 14), toZ(84)], [toX(106), 0, toZ(100)], { kind: 'counter' }),
  makeSocket('sock_customs_harbor_bell', [toX(TOWER_CX), toY(FL1_Y + 3), toZ(56)], [toX(TOWER_CX + 0.5), toY(156), toZ(TOWER_CZ + 0.5)], [toX(TOWER_CX), toY(FL1_Y + 3), toZ(62)], { kind: 'control', part: BELL_NODE }),
  makeSocket('sock_customs_quarantine_basin', [toX(176), 0, toZ(120)], [toX(176), toY(BASIN_RIM_Y), toZ(104)], [toX(176), 0, toZ(124)], { kind: 'water' }),
  makeSocket('sock_customs_charter_board', [toX(39), 0, toZ(110)], [toX(39), toY(GRADE + 24), toZ(SW_RECESS_Z + 3)], [toX(39), 0, toZ(116)], { kind: 'text' }),
  makeSocket('sock_main_threshold_door', [PORTAL_CX, 0, toZ(156)], [PORTAL_CX, 0, PORTAL_Z], [PORTAL_CX, 0, toZ(156)], { kind: 'door', yaw: 0, exitYaw: 3.1416 }),
  makeSocket('sock_primary_work_station', [toX(84), 0, toZ(88)], [toX(84), 0, toZ(76)], [toX(84), 0, toZ(88)], { kind: 'station', yaw: 3.1416, exitYaw: 6.2832 }),
  makeSocket('sock_supply_storage_chest', [toX(132), 0, toZ(52)], [toX(138), 0, toZ(40)], [toX(132), 0, toZ(52)], { kind: 'storage', yaw: 3.1416, exitYaw: 6.2832 }),
  makeSocket('sock_hearth_lantern_light', [toX(28), 1.4, toZ(65)], [toX(18), 1.4, toZ(65)], [toX(28), 1.4, toZ(65)], { kind: 'light', yaw: 0, exitYaw: 3.1416 }),
  makeSocket('sock_basin_water_draw', [toX(176), 0.6, toZ(122)], [toX(176), 0.6, toZ(108)], [toX(176), 0.6, toZ(122)], { kind: 'water', yaw: 3.1416, exitYaw: 6.2832 }),
]);

export const furnishingMeta = Object.freeze({
  category: 'maritime_customs_house',
  storageProfile: Object.freeze({
    kind: 'customs_cargo_vault',
    slots: 12,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'customs_south_main_portal', kind: 'door', socket: 'sock_customs_south_portal', at: Object.freeze([PORTAL_CX, 0, PORTAL_Z]) }),
    Object.freeze({ id: 'customs_tariff_desk', kind: 'counter', socket: 'sock_customs_tariff_counter', at: Object.freeze([toX(106), toY(GRADE + 14), toZ(84)]) }),
    Object.freeze({ id: 'customs_signal_bell_pull', kind: 'control', node: BELL_NODE, socket: 'sock_customs_harbor_bell', at: Object.freeze([toX(TOWER_CX + 0.5), toY(156), toZ(TOWER_CZ + 0.5)]) }),
    Object.freeze({ id: 'customs_quarantine_water', kind: 'water', socket: 'sock_customs_quarantine_basin', at: Object.freeze([toX(176), toY(BASIN_RIM_Y - 1), toZ(104)]) }),
    Object.freeze({ id: 'customs_harbor_charter', kind: 'text', socket: 'sock_customs_charter_board', at: Object.freeze([toX(39), toY(GRADE + 24), toZ(SW_RECESS_Z + 3)]) }),
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([PORTAL_CX, 0, PORTAL_Z]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([toX(84), 0, toZ(76)]), domain: 'assay_tariff' }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([toX(138), 0, toZ(40)]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([toX(18), 1.4, toZ(65)]) }),
    Object.freeze({ id: 'basin_water_draw', kind: 'water', socket: 'sock_basin_water_draw', at: Object.freeze([toX(176), 0.6, toZ(108)]) }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.375,
  depthM: 9.5625,
  storeyHeightsM: Object.freeze([r3((FL1_Y - GRADE) * VS), r3((PLATE_Y - FL1_Y) * VS)]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.625,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'coral_arcade_and_sw_charter_loggia_facade',
      planeCoordM: 4.7813,
      normal: Object.freeze([0, 0, 1]),
      spanM: 11.375,
      flushFace: false,
      cornerType: 'dressed_coral_quoin_and_seawall_plinth',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'harbor_pilaster_and_shuttered_wall_facade',
      planeCoordM: -4.7813,
      normal: Object.freeze([0, 0, -1]),
      spanM: 11.375,
      flushFace: false,
      cornerType: 'dressed_coral_quoin_and_seawall_plinth',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_chimney_hearth_and_rainhood_elevation',
      planeCoordM: -5.6875,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.5625,
      flushFace: false,
      cornerType: 'dressed_coral_quoin_and_seawall_plinth',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_cargo_weighing_quay_and_quarantine_basin',
      planeCoordM: 5.6875,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.5625,
      flushFace: false,
      cornerType: 'dressed_coral_quoin_and_seawall_plinth',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_customs_south_portal',
      portId: 'customs_south_main_portal',
      role: 'south_arcade_portal',
      at: Object.freeze([PORTAL_CX, 0, PORTAL_Z]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4((DOOR_X1 - DOOR_X0) * VS),
      clearHeightM: r4((DOOR_Y1 - GRADE) * VS),
      thresholdY: 0,
    }),
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'east_quay_cargo_door',
      at: Object.freeze([toX(B), 0, toZ(74)]),
      normal: Object.freeze([1, 0, 0]),
      clearWidthM: r4(20 * VS),
      clearHeightM: r4(36 * VS),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_greyharbor_coral_customs_house',
      minX: -5.6875,
      maxX: 5.6875,
      minZ: -4.7813,
      maxZ: 4.7813,
      baseY: ORIGIN_Y,
      topY: 0,
      profile: 'coastal_seawall_caisson_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'coral_limestone_ashlar_1f',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_greyharbor_coral_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0, 3.125]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'sun_bleached_coral_plaster_2f',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_greyharbor_coral_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([3.125, 6.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_arcade_lantern_west',
      kind: 'hanging_brass_harbor_lantern',
      at: Object.freeze([toX(100), toY(FL1_Y - 10), toZ(138)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.375,
    }),
    Object.freeze({
      id: 'fix_arcade_lantern_east',
      kind: 'hanging_brass_harbor_lantern',
      at: Object.freeze([toX(140), toY(FL1_Y - 10), toZ(138)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.375,
    }),
    Object.freeze({
      id: 'fix_quay_steelyard_crane',
      kind: 'cantilevered_cargo_scale_jib',
      at: Object.freeze([toX(178), toY(GRADE + 42), toZ(57)]),
      normal: Object.freeze([1, 0, 0]),
      clearanceM: 2.625,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '珊瑚拱廊港务税关署',
  nameEn: 'Greyharbor Coral-Stone Arcade Maritime Customs House',
  polityId: 'kingdom_greyharbor_south',
  buildingRole: 'maritime_customs_house',
  massingTopology: 'L_wing',
  defaultConditionGrade: 'coastal_salt_weathered',
  stories: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  plan: Object.freeze([A, B, C, D]),
  grade: GRADE,
  plate: PLATE_Y,
  span: Object.freeze([182, 182, 153]),
  minY: ORIGIN_Y,
  primaryWidthM: 9.25,
  primaryDepthM: 6.625,
  primaryWallHeightM: 6.0,
  doorClearWidthM: r4((DOOR_X1 - DOOR_X0) * VS),
  doorClearHeightM: r4((DOOR_Y1 - GRADE) * VS),
  fluidContainers,
  frontageSpec,
  waterBasin: Object.freeze({
    id: 'east_cargo_quarantine_basin',
    kind: 'coastal_quarantine_trough',
    dryMasonryBakedWaterVoxels: 0,
    floorY: toY(BASIN_FLOOR_Y),
    rimY: toY(BASIN_RIM_Y),
    waterLevelY: toY(BASIN_WATER_Y),
    bounds: Object.freeze({
      minX: toX(BASIN_X0 + 2),
      maxX: toX(BASIN_X1 - 2),
      minZ: toZ(BASIN_Z0 + 2),
      maxZ: toZ(BASIN_Z1 - 2),
    }),
  }),
  tags: Object.freeze(['building', 'customs_house', 'coral_arcade', 'L_wing', 'kingdom_greyharbor_south']),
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
  plan: Object.freeze([A, B, C, D]),
  grade: GRADE,
  plate: PLATE_Y,
  walkable: true,
  stories: 2,
  floors: Object.freeze([0, r4((FL1_Y + 3 - GRADE) * VS)]),
  storyHeightsMeters: Object.freeze([
    r4((FL1_Y - GRADE) * VS),
    r4((PLATE_Y - FL1_Y) * VS),
  ]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_arcade_portal',
      face: 'south',
      center: Object.freeze([PORTAL_CX, 0, PORTAL_Z]),
      clearWidthM: r4((DOOR_X1 - DOOR_X0) * VS),
      clearHeightM: r4((DOOR_Y1 - GRADE) * VS),
    }),
    Object.freeze({
      id: 'east_quay_cargo_door',
      face: 'east',
      center: Object.freeze([toX(B), 0, toZ(74)]),
      clearWidthM: r4(20 * VS),
      clearHeightM: r4(36 * VS),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_tariff_counter_hall',
      name: '香料海贸报关大厅',
      kind: 'maritime_tariff_hall',
      floor: 0,
      floorY: 0,
      ceilingY: toY(FL1_Y),
    }),
    Object.freeze({
      id: 'upper_chart_archive_hall',
      name: '港务海图档案厅',
      kind: 'harbor_chart_archive',
      floor: 1,
      floorY: toY(FL1_Y + 3),
      ceilingY: toY(PLATE_Y),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'customs_teak_stair',
      fromFloor: 0,
      toFloor: 1,
      treads: 16,
      start: Object.freeze({ x: toX(42), y: 0, z: toZ(82) }),
      end: Object.freeze({ x: toX(42), y: toY(FL1_Y + 2), z: toZ(44) }),
      widthM: r4(16 * VS),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'tariff_stamp_counter', floor: 0, x: toX(106), y: 0, z: toZ(84), tag: 'teak_tariff_counter' }),
    Object.freeze({ id: 'harbor_charter_board', floor: 0, x: toX(39), y: 0, z: toZ(106), tag: 'bronze_charter_signboard' }),
    Object.freeze({ id: 'chart_archive_table', floor: 1, x: toX(92), y: toY(FL1_Y + 3), z: toZ(66), tag: 'maritime_chart_table' }),
  ]),
  facilities: Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'west_duty_officer_hearth',
        kind: 'customs_warming_fireplace',
        floor: 0,
        continuousFlue: true,
        position: Object.freeze([toX(16), 0.375, toZ(65)]),
        flueBounds: Object.freeze({
          minX: toX(FLUE_X0),
          maxX: toX(FLUE_X1 + 1),
          minZ: toZ(FLUE_Z0),
          maxZ: toZ(FLUE_Z1 + 1),
          minY: toY(GRADE + 6),
          maxY: toY(CHIM_TOP_Y),
        }),
        flueTopY: toY(CHIM_TOP_Y),
      }),
    ]),
  }),
  fluidContainers,
  waterBasins: Object.freeze([
    Object.freeze({
      id: 'east_cargo_quarantine_basin',
      kind: 'coastal_quarantine_trough',
      floorY: toY(BASIN_FLOOR_Y),
      rimY: toY(BASIN_RIM_Y),
      waterLevelY: toY(BASIN_WATER_Y),
      bounds: Object.freeze({
        minX: toX(BASIN_X0 + 2),
        maxX: toX(BASIN_X1 - 2),
        minZ: toZ(BASIN_Z0 + 2),
        maxZ: toZ(BASIN_Z1 - 2),
      }),
    }),
  ]),
});

const PAL = Object.freeze({
  seawall: 0x515b5f,
  seawallWet: 0x3b4549,
  coping: 0xc9c0af,
  coralWall: 0xdfd7c7,
  coralUpper: 0xebe4d6,
  coralQuoin: 0xb8ae9c,
  coralAccent: 0xd3cab9,
  mosaicA: 0xcfc5b3,
  mosaicB: 0xb2a590,
  roofBlueA: 0x2a5c78,
  roofBlueB: 0x367394,
  roofBlueDark: 0x1f4860,
  verdigris: 0x2d7c74,
  terracotta: 0xb86446,
  teak: 0x633f27,
  teakDark: 0x452a19,
  teakLight: 0x7e5335,
  shutterBlue: 0x285a73,
  sailWhite: 0xf0eadc,
  brass: 0xd6a342,
  brassBright: 0xe8bd5c,
  bronze: 0x8f6b36,
  iron: 0x293038,
  lampGlow: 0xffcb6b,
  emberGlow: 0xff7524,
  bannerAzure: 0x1d4e78,
  bannerGold: 0xe3b84f,
});

function orthoPaint(kind, base, plane, stepU = 1, stepV = 1) {
  const fn = paint(kind, base, { plane });
  return (x, y, z) => {
    if (plane === 'xy') return fn(Math.floor(x / stepU) * stepU, Math.floor(y / stepV) * stepV, z & ~3);
    if (plane === 'zy') return fn(x & ~3, Math.floor(y / stepV) * stepV, Math.floor(z / stepU) * stepU);
    return fn(Math.floor(x / stepU) * stepU, y & ~3, Math.floor(z / stepV) * stepV);
  };
}

function buildPainters() {
  const seawallXY = orthoPaint('ashlar', PAL.seawall, 'xy', 1, 1);
  const seawallZY = orthoPaint('ashlar', PAL.seawall, 'zy', 1, 1);
  const seawallXZ = orthoPaint('ashlar', PAL.seawall, 'xz', 1, 1);
  const seawallTide = (planeFn) => (x, y, z) => {
    const tide = 7 + Math.round(Math.sin(x * 0.17 + z * 0.19) * 2);
    const c = planeFn(x, y, z);
    return y <= tide ? shadeColorHex(c, 0.78) : c;
  };
  const copingXY = orthoPaint('ashlar', PAL.coping, 'xy', 1, 1);
  const copingXZ = orthoPaint('ashlar', PAL.coping, 'xz', 1, 1);
  const coralXY = orthoPaint('ashlar', PAL.coralWall, 'xy', 1, 1);
  const coralZY = orthoPaint('ashlar', PAL.coralWall, 'zy', 1, 1);
  const coralUpperXY = orthoPaint('plaster', PAL.coralUpper, 'xy', 1, 1);
  const coralUpperZY = orthoPaint('plaster', PAL.coralUpper, 'zy', 1, 1);
  const quoinXY = orthoPaint('ashlar', PAL.coralQuoin, 'xy', 1, 1);
  const quoinZY = orthoPaint('ashlar', PAL.coralQuoin, 'zy', 1, 1);
  const teakXY = orthoPaint('timber', PAL.teak, 'xy', 1, 1);
  const teakZY = orthoPaint('timber', PAL.teak, 'zy', 1, 1);
  const teakXZ = orthoPaint('timber', PAL.teak, 'xz', 1, 1);
  const teakDark = orthoPaint('timber', PAL.teakDark, 'xy', 2, 2);
  const verdigris = orthoPaint('tile', PAL.verdigris, 'xy', 2, 2);
  const mosaicA = orthoPaint('ashlar', PAL.mosaicA, 'xz', 2, 2);
  const mosaicB = orthoPaint('ashlar', PAL.mosaicB, 'xz', 2, 2);
  const roofDark = orthoPaint('tile', PAL.roofBlueDark, 'xz', 2, 2);
  const roofA = orthoPaint('tile', PAL.roofBlueA, 'xz', 2, 2);
  const roofB = orthoPaint('tile', PAL.roofBlueB, 'xz', 2, 2);
  const terracotta = orthoPaint('tile', PAL.terracotta, 'xz', 2, 2);

  return {
    seawallXY: seawallTide(seawallXY),
    seawallZY: seawallTide(seawallZY),
    seawallXZ,
    copingXY,
    copingXZ,
    coralXY,
    coralZY,
    coralUpperXY,
    coralUpperZY,
    quoinXY,
    quoinZY,
    teakXY,
    teakZY,
    teakXZ,
    teakDark,
    verdigris,
    terracotta,
    mosaicXZ: (x, y, z) => ((Math.floor(x / 8) + Math.floor(z / 8)) % 2 === 0 ? mosaicA(x, y, z) : mosaicB(x, y, z)),
    roofGlaze: (x, y, z) => {
      const band = Math.floor(y / 5);
      return band % 3 === 0 ? roofDark(x, y, z) : band % 3 === 1 ? roofA(x, y, z) : roofB(x, y, z);
    },
  };
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colOrFn, mat = MAT_ASHLAR) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(GX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(GY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(GZ - 1, Math.max(z0, z1));
  g.box(xa, ya, za, xb, yb, zb, colOrFn, mat);
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(GX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(GY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(GZ - 1, Math.max(z0, z1));
  g.clearBox(xa, ya, za, xb, yb, zb);
}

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
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function addHarborLantern(g, cx, topY, cz) {
  fillBox(g, cx, topY - 2, cz, cx + 1, topY, cz + 1, PAL.iron, MAT_IRON);
  fillBox(g, cx - 1, topY - 4, cz - 1, cx + 2, topY - 3, cz + 2, PAL.brass, MAT_BRASS);
  fillBox(g, cx, topY - 8, cz, cx + 1, topY - 5, cz + 1, PAL.lampGlow, MAT_LAMP);
  fillBox(g, cx - 1, topY - 9, cz - 1, cx + 2, topY - 9, cz + 2, PAL.brass, MAT_BRASS);
}

function buildSeawallPlinth(g, P) {
  // Main customs house hollow coastal seawall plinth
  fillBox(g, A - 2, 0, C - 2, B + 2, GRADE - 4, D + 2, P.seawallXY, MAT_STONE);
  fillBox(g, A - 2, 0, C - 2, A + 2, GRADE - 4, D + 2, P.seawallZY, MAT_STONE);
  fillBox(g, B - 2, 0, C - 2, B + 2, GRADE - 4, D + 2, P.seawallZY, MAT_STONE);
  fillBox(g, A - 3, GRADE - 3, C - 3, B + 3, GRADE - 1, D + 3, P.copingXZ, MAT_ASHLAR);
  clearBox(g, A + 5, 3, C + 5, B - 5, GRADE - 3, D - 5);
  fillBox(g, A, GRADE - 2, C, B, GRADE - 1, D, P.mosaicXZ, MAT_ASHLAR);

  // Coastal tidal drainage scuppers in north/west seawall skirt
  for (const sx of [44, 88, 132]) {
    clearBox(g, sx - 3, 4, C - 2, sx + 3, 9, C + 1);
    fillBox(g, sx, 4, C - 1, sx, 9, C - 1, PAL.iron, MAT_IRON);
  }

  // SE projecting double-arch coral arcade plinth + wide dockside steps
  fillBox(g, 74, 0, D + 1, B + 2, GRADE - 4, 152, P.seawallXY, MAT_STONE);
  fillBox(g, 73, GRADE - 3, D + 1, B + 3, GRADE - 1, 153, P.copingXZ, MAT_ASHLAR);
  clearBox(g, 80, 3, D + 5, B - 5, GRADE - 3, 146);
  fillBox(g, 75, GRADE - 2, D + 1, B, GRADE - 1, 151, P.mosaicXZ, MAT_ASHLAR);
  fillBox(g, 84, 0, 154, 126, GRADE - 4, 159, P.copingXZ, MAT_ASHLAR);
  fillBox(g, 86, 0, 160, 124, GRADE - 8, 164, P.seawallXZ, MAT_STONE);

  // East cargo-weighing quay apron plinth
  fillBox(g, B + 1, 0, 44, 186, GRADE - 4, 122, P.seawallZY, MAT_STONE);
  fillBox(g, B + 1, GRADE - 3, 43, 187, GRADE - 1, 123, P.copingXZ, MAT_ASHLAR);
  fillBox(g, B + 1, GRADE - 2, 45, 185, GRADE - 1, 121, P.mosaicXZ, MAT_ASHLAR);

  // West duty-officer hearth chimney footing
  fillBox(g, CHIM_X0 - 1, 0, CHIM_Z0 - 1, A - 1, GRADE - 1, CHIM_Z1 + 1, P.seawallZY, MAT_STONE);
}

// Zero-occlusion shuttered coastal window (frame first -> clearBox -> exterior mullion d=-1..0 -> glass d=-3.0)
function buildCoastalWindow(g, face, uCenter, y0, y1, halfW, P, glassSpecs, opts = {}) {
  const { shutters = true, archTrim = true } = opts;
  const plane = face === 'front' ? D : face === 'rear' ? C : face === 'left' ? A : B;
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = semanticWallFrame(g, face, plane, MAT_ASHLAR);
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const quoin = side ? P.quoinZY : P.quoinXY;
  const teak = side ? P.teakZY : P.teakXY;

  // 1. Stone surround, sill, verdigris drip hood & louvered shutters FIRST
  stamp(u0 - 2, y0 - 2, -2, u1 + 2, y0 - 1, 3, quoin, MAT_ASHLAR);
  stamp(u0 - 2, y0, -2, u0 - 1, y1 + 1, 2, quoin, MAT_ASHLAR);
  stamp(u1 + 1, y0, -2, u1 + 2, y1 + 1, 2, quoin, MAT_ASHLAR);
  if (archTrim) {
    stamp(u0 - 3, y1 + 1, -1, u1 + 3, y1 + 3, 3, P.verdigris, MAT_TILE);
  }
  if (shutters) {
    const shW = Math.max(4, Math.floor(halfW * 0.72));
    for (const dir of [-1, 1]) {
      const su0 = dir < 0 ? u0 - 2 - shW : u1 + 3;
      const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shW;
      stamp(su0, y0, 1, su1, y1, 2, teak, MAT_TIMBER);
      for (let ly = y0 + 3; ly <= y1 - 3; ly += 4) {
        stamp(su0 + 1, ly, 2, su1 - 1, ly, 2, PAL.shutterBlue, MAT_TIMBER);
      }
      stamp(dir < 0 ? su1 - 1 : su0, y0 + 3, 2, dir < 0 ? su1 : su0 + 1, y0 + 4, 2, PAL.iron, MAT_IRON);
      stamp(dir < 0 ? su1 - 1 : su0, y1 - 4, 2, dir < 0 ? su1 : su0 + 1, y1 - 3, 2, PAL.iron, MAT_IRON);
    }
  }

  // 2. Carve deep unobstructed aperture AFTER outer surround
  const c0 = side ? [plane + sign * -8, y0, u0] : [u0, y0, plane + sign * -8];
  const c1 = side ? [plane + sign * 2, y1, u1] : [u1, y1, plane + sign * 2];
  clearBox(g, c0[0], c0[1], c0[2], c1[0], c1[1], c1[2]);

  // 3. Exterior dark-teak cross-mullions at d = -1..0 (strictly separated from glass at d = -3.0)
  const yMid = Math.floor((y0 + y1) * 0.5);
  stamp(uCenter, y0, -1, uCenter, y1, 0, P.teakDark, MAT_TIMBER);
  stamp(u0, yMid, -1, u1, yMid, 0, P.teakDark, MAT_TIMBER);

  // 4. Translucent coastal glass pane cleanly inside open air cavity (asymmetric +0.5 voxel-center offset)
  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: (y0 + y1 + 1) * 0.5,
    d: -3.0,
    size: [r4((halfW * 2 - 1) * VS), r4((y1 - y0 - 1) * VS)],
    tint: 0xd8eef5,
    opacity: 0.42,
  });
}

function addBannerMount(g, face, plane, uCenter, rodY, halfW, outD) {
  const wf = semanticWallFrame(g, face, plane, MAT_IRON);
  wf(uCenter - halfW + 1, rodY - 1, 0, uCenter - halfW + 2, rodY + 1, outD, PAL.iron, MAT_IRON);
  wf(uCenter + halfW - 2, rodY - 1, 0, uCenter + halfW - 1, rodY + 1, outD, PAL.iron, MAT_IRON);
  wf(uCenter - halfW - 1, rodY, outD, uCenter + halfW + 1, rodY + 1, outD + 1, PAL.iron, MAT_IRON);
  // Contrasting brass collars at t = -0.4, 0, +0.4 guarantee 0.00 vox cloth pin gap under greedy meshing
  for (const frac of [-0.4, 0, 0.4]) {
    const cu = Math.round(uCenter + frac * (halfW * 2));
    wf(cu - 1, rodY, outD, cu + 1, rodY + 1, outD + 1, PAL.brass, MAT_BRASS);
  }
}

function buildLWingWallsArcadeAndQuay(g, P, glassSpecs, clothSpecs) {
  // 1. Ground-floor L-wing coral-limestone walls (orthogonal xy/zy skins)
  fillBox(g, A, GRADE, C, B, FL1_Y, C + WALL_T - 1, P.coralXY, MAT_ASHLAR);
  fillBox(g, B - WALL_T + 1, GRADE, C, B, FL1_Y, D, P.coralZY, MAT_ASHLAR);
  fillBox(g, A, GRADE, C, A + WALL_T - 1, FL1_Y, SW_RECESS_Z, P.coralZY, MAT_ASHLAR);
  fillBox(g, A, GRADE, SW_RECESS_Z - WALL_T + 1, SW_RECESS_X, FL1_Y, SW_RECESS_Z, P.coralXY, MAT_ASHLAR);
  fillBox(g, SW_RECESS_X - WALL_T + 1, GRADE, SW_RECESS_Z, SW_RECESS_X, FL1_Y, D, P.coralZY, MAT_ASHLAR);
  fillBox(g, SW_RECESS_X, GRADE, D - WALL_T + 1, B, FL1_Y, D, P.coralXY, MAT_ASHLAR);

  // Curved coral corbel bracket & corner stone pier supporting SW cantilevered 2F corner
  fillBox(g, A, GRADE, D - 6, A + 6, FL1_Y - 1, D, P.quoinXY, MAT_ASHLAR);
  fillBox(g, A, FL1_Y - 10, D - 6, A + 10, FL1_Y - 1, D, P.quoinXY, MAT_ASHLAR);
  fillBox(g, A, FL1_Y - 6, SW_RECESS_Z, A + 6, FL1_Y - 1, D, P.quoinZY, MAT_ASHLAR);

  // SW Harbor-Charter Notice Board & hanging brass lantern inside recessed loggia
  fillBox(g, 28, GRADE + 14, SW_RECESS_Z + 1, 50, GRADE + 34, SW_RECESS_Z + 3, P.teakDark, MAT_TIMBER);
  fillBox(g, 30, GRADE + 16, SW_RECESS_Z + 2, 48, GRADE + 32, SW_RECESS_Z + 3, PAL.brass, MAT_BRASS);
  addHarborLantern(g, 26, FL1_Y - 2, 112);

  // 2. Full-footprint 2nd-floor sun-bleached coral-plaster walls
  fillBox(g, A, FL1_Y + 1, C, B, PLATE_Y, C + WALL_T - 1, P.coralUpperXY, MAT_PLASTER);
  fillBox(g, A, FL1_Y + 1, D - WALL_T + 1, B, PLATE_Y, D, P.coralUpperXY, MAT_PLASTER);
  fillBox(g, A, FL1_Y + 1, C, A + WALL_T - 1, PLATE_Y, D, P.coralUpperZY, MAT_PLASTER);
  fillBox(g, B - WALL_T + 1, FL1_Y + 1, C, B, PLATE_Y, D, P.coralUpperZY, MAT_PLASTER);

  // Dressed coral corner quoins & verdigris-glazed tile belt courses
  for (const [qx, qz] of [[A - 1, C - 1], [B - 4, C - 1], [B - 4, D - 4]]) {
    fillBox(g, qx, GRADE, qz, qx + 5, PLATE_Y, qz + 5, P.quoinXY, MAT_ASHLAR);
  }
  fillBox(g, A - 1, FL1_Y + 1, D - 4, A + 4, PLATE_Y, D + 1, P.quoinXY, MAT_ASHLAR);

  for (const by of [FL1_Y - 1, PLATE_Y - 2]) {
    fillBox(g, A - 2, by, C - 2, B + 2, by + 2, C, P.verdigris, MAT_TILE);
    fillBox(g, A - 2, by, D, B + 2, by + 2, D + 2, P.verdigris, MAT_TILE);
    fillBox(g, A - 2, by, C - 2, A, by + 2, D + 2, P.verdigris, MAT_TILE);
    fillBox(g, B, by, C - 2, B + 2, by + 2, D + 2, P.verdigris, MAT_TILE);
  }

  // North stepped coral buttress pilasters, corbel dentils & brass medallions
  for (const bx of [A + 14, A + 46, A + 74, B - 46, B - 14]) {
    fillBox(g, bx - 2, GRADE, C - 4, bx + 2, PLATE_Y - 2, C - 1, P.quoinXY, MAT_ASHLAR);
    fillBox(g, bx - 3, GRADE, C - 5, bx + 3, GRADE + 12, C - 1, P.seawallXY, MAT_STONE);
  }
  for (let x = A + 8; x <= B - 8; x += 10) {
    fillBox(g, x, FL1_Y - 4, C - 3, x + 2, FL1_Y - 2, C - 1, P.quoinXY, MAT_ASHLAR);
    fillBox(g, x, PLATE_Y - 5, C - 3, x + 2, PLATE_Y - 3, C - 1, P.teakDark, MAT_TIMBER);
  }
  for (const nx of [66, 110]) {
    clearBox(g, nx - 4, GRADE + 18, C, nx + 4, GRADE + 34, C + 1);
    fillBox(g, nx - 5, GRADE + 16, C - 2, nx + 5, GRADE + 17, C, P.quoinXY, MAT_ASHLAR);
    fillBox(g, nx - 5, GRADE + 35, C - 2, nx + 5, GRADE + 37, C, P.verdigris, MAT_TILE);
    fillBox(g, nx - 2, GRADE + 22, C + 1, nx + 2, GRADE + 30, C + 2, PAL.brass, MAT_BRASS);
  }

  // West facade stepped pilasters, coastal rain-hood awnings & arched ledger niche
  for (const wz of [22, 48, 86]) {
    fillBox(g, A - 4, GRADE, wz - 2, A - 1, PLATE_Y - 2, wz + 2, P.quoinZY, MAT_ASHLAR);
    fillBox(g, A - 5, GRADE, wz - 3, A - 1, GRADE + 12, wz + 3, P.seawallZY, MAT_STONE);
  }
  fillBox(g, A - 4, FL1_Y - 4, 112, A - 1, PLATE_Y - 2, 116, P.quoinZY, MAT_ASHLAR);
  fillBox(g, A - 6, GRADE + 40, 27, A - 1, GRADE + 42, 45, P.verdigris, MAT_TILE);
  fillBox(g, A - 5, GRADE + 43, 28, A - 1, GRADE + 44, 44, P.roofGlaze, MAT_TILE);
  fillBox(g, A - 4, FL1_Y + 34, 27, A - 1, FL1_Y + 36, 45, P.verdigris, MAT_TILE);
  fillBox(g, A - 4, FL1_Y + 34, 89, A - 1, FL1_Y + 36, 107, P.verdigris, MAT_TILE);
  clearBox(g, A, GRADE + 16, 78, A + 1, GRADE + 34, 85);
  fillBox(g, A - 2, GRADE + 14, 77, A, GRADE + 15, 86, P.quoinZY, MAT_ASHLAR);
  fillBox(g, A - 2, GRADE + 35, 77, A, GRADE + 37, 86, P.verdigris, MAT_TILE);
  fillBox(g, A + 1, GRADE + 21, 80, A + 2, GRADE + 29, 83, PAL.brass, MAT_BRASS);
  for (let z = C + 10; z <= D - 10; z += 10) {
    fillBox(g, A - 3, FL1_Y - 4, z, A - 1, FL1_Y - 2, z + 2, P.quoinZY, MAT_ASHLAR);
    fillBox(g, A - 3, PLATE_Y - 5, z, A - 1, PLATE_Y - 3, z + 2, P.teakDark, MAT_TIMBER);
    fillBox(g, B + 1, FL1_Y - 4, z, B + 3, FL1_Y - 2, z + 2, P.quoinZY, MAT_ASHLAR);
  }

  // Clear South main customs portal, East quay cargo doorway & 2F terrace doorway
  clearBox(g, DOOR_X0, GRADE, D - WALL_T - 1, DOOR_X1, DOOR_Y1, D + 3);
  fillBox(g, DOOR_X0 - 3, GRADE, D - 1, DOOR_X0 - 1, DOOR_Y1 + 2, D + 2, P.quoinXY, MAT_ASHLAR);
  fillBox(g, DOOR_X1 + 1, GRADE, D - 1, DOOR_X1 + 3, DOOR_Y1 + 2, D + 2, P.quoinXY, MAT_ASHLAR);
  fillBox(g, DOOR_X0 - 4, DOOR_Y1 + 1, D - 1, DOOR_X1 + 4, DOOR_Y1 + 4, D + 2, PAL.brass, MAT_BRASS);
  // Folded-open teak portal leaves recessed cleanly inside door jambs
  fillBox(g, DOOR_X0, GRADE, D - 4, DOOR_X0 + 1, DOOR_Y1 - 2, D - 1, P.teakDark, MAT_TIMBER);
  fillBox(g, DOOR_X1 - 1, GRADE, D - 4, DOOR_X1, DOOR_Y1 - 2, D - 1, P.teakDark, MAT_TIMBER);

  clearBox(g, B - WALL_T - 1, GRADE, 64, B + 3, GRADE + 36, 84);
  fillBox(g, B - 1, GRADE, 62, B + 2, GRADE + 38, 63, P.quoinZY, MAT_ASHLAR);
  fillBox(g, B - 1, GRADE, 85, B + 2, GRADE + 38, 86, P.quoinZY, MAT_ASHLAR);
  fillBox(g, B - 1, GRADE + 37, 61, B + 3, GRADE + 39, 87, P.verdigris, MAT_TILE);

  // 2F doorway opening onto SE harbor-view terrace
  clearBox(g, 102, FL1_Y + 3, D - WALL_T - 1, 122, FL1_Y + 36, D + 3);
  fillBox(g, 99, FL1_Y + 3, D - 1, 101, FL1_Y + 37, D + 2, P.quoinXY, MAT_ASHLAR);
  fillBox(g, 123, FL1_Y + 3, D - 1, 125, FL1_Y + 37, D + 2, P.quoinXY, MAT_ASHLAR);
  fillBox(g, 99, FL1_Y + 37, D - 1, 125, FL1_Y + 39, D + 2, P.verdigris, MAT_TILE);

  // Recessed zero-occlusion shuttered coastal windows across all 4 facades
  buildCoastalWindow(g, 'front', 144, GRADE + 18, GRADE + 38, 6, P, glassSpecs);
  buildCoastalWindow(g, 'front', 38, FL1_Y + 12, FL1_Y + 32, 7, P, glassSpecs);
  buildCoastalWindow(g, 'front', 76, FL1_Y + 12, FL1_Y + 32, 6, P, glassSpecs);
  buildCoastalWindow(g, 'front', 144, FL1_Y + 12, FL1_Y + 32, 7, P, glassSpecs);

  buildCoastalWindow(g, 'rear', 44, GRADE + 18, GRADE + 38, 6, P, glassSpecs);
  buildCoastalWindow(g, 'rear', 88, GRADE + 18, GRADE + 38, 7, P, glassSpecs);
  buildCoastalWindow(g, 'rear', 132, GRADE + 18, GRADE + 38, 6, P, glassSpecs);
  buildCoastalWindow(g, 'rear', 44, FL1_Y + 12, FL1_Y + 32, 6, P, glassSpecs);
  buildCoastalWindow(g, 'rear', 88, FL1_Y + 12, FL1_Y + 32, 7, P, glassSpecs);
  buildCoastalWindow(g, 'rear', 132, FL1_Y + 12, FL1_Y + 32, 6, P, glassSpecs);

  buildCoastalWindow(g, 'left', 36, GRADE + 18, GRADE + 38, 6, P, glassSpecs);
  buildCoastalWindow(g, 'left', 36, FL1_Y + 12, FL1_Y + 32, 6, P, glassSpecs);
  buildCoastalWindow(g, 'left', 98, FL1_Y + 12, FL1_Y + 32, 7, P, glassSpecs);

  buildCoastalWindow(g, 'right', 36, GRADE + 18, GRADE + 38, 6, P, glassSpecs);
  buildCoastalWindow(g, 'right', 104, GRADE + 18, GRADE + 38, 6, P, glassSpecs);
  buildCoastalWindow(g, 'right', 36, FL1_Y + 12, FL1_Y + 32, 6, P, glassSpecs);
  buildCoastalWindow(g, 'right', 74, FL1_Y + 12, FL1_Y + 32, 6, P, glassSpecs);
  buildCoastalWindow(g, 'right', 104, FL1_Y + 12, FL1_Y + 32, 6, P, glassSpecs);

  // 3. SE Projecting Double-Arch Sun-Shaded Coral Arcade & 2nd-Floor Harbor Terrace (x = 74..166, z = D+1..150)
  // Wide stepped corner piers (11 vox wide) give full solid masonry backing for the 2 port banners!
  const pierSpecs = [
    [74, 84],
    [117, 125],
    [156, 166],
  ];
  for (const [px0, px1] of pierSpecs) {
    fillBox(g, px0, GRADE, 145, px1, FL1_Y + 1, 150, P.coralXY, MAT_ASHLAR);
    fillBox(g, px0 - 1, GRADE, 144, px1 + 1, GRADE + 5, 151, P.quoinXY, MAT_ASHLAR);
    fillBox(g, px0 - 1, FL1_Y - 3, 144, px1 + 1, FL1_Y + 1, 151, P.quoinXY, MAT_ASHLAR);
    fillBox(g, px0 + 2, FL1_Y - 3, D + 1, px1 - 2, FL1_Y + 1, 145, P.quoinZY, MAT_ASHLAR);
  }
  fillBox(g, 74, FL1_Y - 2, 145, 166, FL1_Y + 2, 150, P.coralUpperXY, MAT_PLASTER);
  for (const [ax0, ax1] of [[85, 116], [126, 155]]) {
    const spanW = ax1 - ax0;
    for (let x = ax0; x <= ax1; x += 1) {
      const u = ((x - ax0) / spanW) * 2 - 1;
      const drop = Math.round(u * u * 7);
      if (drop > 0) {
        fillBox(g, x, FL1_Y - 2 - drop, 146, x, FL1_Y - 2, 150, P.quoinXY, MAT_ASHLAR);
      }
    }
  }
  // Hanging harbor lanterns centered under each SE arcade arch
  addHarborLantern(g, 100, FL1_Y - 2, 138);
  addHarborLantern(g, 140, FL1_Y - 2, 138);

  // 2nd-floor harbor-view terrace deck & carved balustrade
  fillBox(g, 74, FL1_Y, D + 1, 166, FL1_Y + 2, 150, P.mosaicXZ, MAT_ASHLAR);
  fillBox(g, 74, FL1_Y + 3, 148, 166, FL1_Y + 12, 150, P.quoinXY, MAT_ASHLAR);
  fillBox(g, 74, FL1_Y + 3, D + 1, 76, FL1_Y + 12, 150, P.quoinZY, MAT_ASHLAR);
  fillBox(g, 164, FL1_Y + 3, D + 1, 166, FL1_Y + 12, 150, P.quoinZY, MAT_ASHLAR);
  for (let x = 82; x <= 156; x += 8) {
    clearBox(g, x, FL1_Y + 5, 148, x + 3, FL1_Y + 9, 150);
  }
  fillBox(g, 73, FL1_Y + 12, 147, 167, FL1_Y + 13, 151, P.verdigris, MAT_TILE);

  // 2 Greyharbor azure-and-gold port banners anchored strictly onto the solid 11-vox SE arcade corner piers
  // Pier centers: x = 79 (74..84) and x = 161 (156..166); banner width = 0.50m (8 vox <= 11 vox solid pier)
  const banW = 0.5;
  const banH = 1.0;
  const banRodY = FL1_Y - 4; // 62 -> hangs y = 46..62 (+1.875m..+2.875m), 100% solid pier backing
  for (const [bId, bCx, phase] of [
    ['arcade_port_banner_west', 79, 0.25],
    ['arcade_port_banner_east', 161, 1.85],
  ]) {
    addBannerMount(g, 'front', 150, bCx, banRodY, 4, 2);
    clothSpecs.push({
      id: bId,
      pos: [bCx + 0.5, banRodY + 0.5 - (banH * 0.5) / VS, 153.5],
      rotation: [0, 0, 0],
      size: [banW, banH],
      tint: PAL.bannerAzure,
      pin: 'top',
      amplitude: 0.065,
      phase,
    });
  }

  // 4. West Duty-Officer Warming Hearth & Continuous Vertical Hollow Chimney Flue
  fillBox(g, CHIM_X0, GRADE, CHIM_Z0, CHIM_X1, FL1_Y + 12, CHIM_Z1, P.coralZY, MAT_ASHLAR);
  fillBox(g, CHIM_X0 + 1, FL1_Y + 13, CHIM_Z0 + 1, CHIM_X1 - 1, CHIM_TOP_Y, CHIM_Z1 - 1, P.coralUpperZY, MAT_PLASTER);
  for (const cy of [GRADE + 26, FL1_Y - 1, PLATE_Y - 2]) {
    fillBox(g, CHIM_X0 - 1, cy, CHIM_Z0 - 1, CHIM_X1, cy + 2, CHIM_Z1 + 1, P.verdigris, MAT_TILE);
  }
  fillBox(g, CHIM_X0 - 1, GRADE + 38, CHIM_Z0 + 3, CHIM_X0, GRADE + 42, CHIM_Z1 - 3, PAL.brass, MAT_BRASS);
  fillBox(g, CHIM_X0, FL1_Y + 24, CHIM_Z0 + 4, CHIM_X0 + 1, FL1_Y + 28, CHIM_Z1 - 4, PAL.brass, MAT_BRASS);
  fillBox(g, CHIM_X0, CHIM_TOP_Y - 4, CHIM_Z0, CHIM_X1, CHIM_TOP_Y - 2, CHIM_Z1, P.verdigris, MAT_TILE);
  fillBox(g, CHIM_X0, CHIM_TOP_Y - 1, CHIM_Z0, CHIM_X1, CHIM_TOP_Y, CHIM_Z1, P.quoinZY, MAT_ASHLAR);
  clearBox(g, FLUE_X0, GRADE + 2, CHIM_Z0 + 3, CHIM_X1 + 6, GRADE + 20, CHIM_Z1 - 3);
  fillBox(g, FLUE_X0 + 1, GRADE + 2, CHIM_Z0 + 4, FLUE_X1 + 1, GRADE + 3, CHIM_Z1 - 4, PAL.emberGlow, MAT_LAMP);
  // True continuous unobstructed vertical hollow through-flue straight out chimney crown
  clearBox(g, FLUE_X0, GRADE + 6, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 4, FLUE_Z1);

  // 5. East Cargo-Weighing Quay: Striped Sailcloth Sun Canopy, Bronze Steelyard Crane & Dry Quarantine Basin
  // Sloped coastal sailcloth awning over East cargo doorway (y = 58..63, headroom >= 2.625m)
  for (let dx = 1; dx <= 12; dx += 1) {
    const ry = GRADE + 46 - Math.floor(dx * 0.35);
    for (let sz = 62; sz <= 86; sz += 4) {
      const col = Math.floor((sz - 62) / 4) % 2 === 0 ? PAL.bannerAzure : PAL.sailWhite;
      fillBox(g, B + dx, ry, sz, B + dx, ry, Math.min(86, sz + 3), col, MAT_FABRIC);
    }
  }
  for (const bz of [63, 85]) {
    fillBox(g, B + 1, GRADE + 41, bz, B + 12, GRADE + 42, bz, PAL.iron, MAT_IRON);
  }

  // Cantilevered teak jib crane & bronze steelyard scale beam over East quay
  fillBox(g, B + 1, GRADE + 42, 55, 184, GRADE + 45, 58, P.teakDark, MAT_TIMBER);
  for (let k = 0; k < 10; k += 1) {
    fillBox(g, B + 1 + k, GRADE + 32 + k, 56, B + 2 + k, GRADE + 33 + k, 57, P.teakXY, MAT_TIMBER);
  }
  fillBox(g, 178, GRADE + 20, 56, 179, GRADE + 42, 57, PAL.iron, MAT_IRON);
  fillBox(g, 173, GRADE + 18, 55, 184, GRADE + 20, 58, PAL.brass, MAT_BRASS);
  fillBox(g, 174, GRADE, 52, 183, GRADE + 9, 61, P.teakXY, MAT_TIMBER);
  fillBox(g, 175, GRADE + 9, 53, 182, GRADE + 9, 60, PAL.teakLight, MAT_ENDGRAIN);

  // 100% Dry-Masonry Cargo Quarantine Stone Basin (0 baked water voxels)
  fillBox(g, BASIN_X0, GRADE, BASIN_Z0, BASIN_X1, BASIN_RIM_Y, BASIN_Z1, P.coralZY, MAT_ASHLAR);
  clearBox(g, BASIN_X0 + 2, BASIN_FLOOR_Y + 1, BASIN_Z0 + 2, BASIN_X1 - 2, BASIN_RIM_Y + 2, BASIN_Z1 - 2);
  fillBox(g, BASIN_X0 - 1, BASIN_RIM_Y, BASIN_Z0 - 1, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z0, P.verdigris, MAT_TILE);
  fillBox(g, BASIN_X0 - 1, BASIN_RIM_Y, BASIN_Z1, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z1 + 1, P.verdigris, MAT_TILE);
  fillBox(g, BASIN_X0 - 1, BASIN_RIM_Y, BASIN_Z0, BASIN_X0, BASIN_RIM_Y, BASIN_Z1, P.verdigris, MAT_TILE);
  fillBox(g, BASIN_X1, BASIN_RIM_Y, BASIN_Z0, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z1, P.verdigris, MAT_TILE);
}

function buildSeaBlueRoofAndClocktower(g, P, clothSpecs) {
  const over = 6;
  const rx0 = A - over;
  const rx1 = B + over;
  const rz0 = C - over;
  const rz1 = D + over;
  const halfZ = (rz1 - rz0) * 0.5;
  const zCenter = Math.round((rz0 + rz1) * 0.5);
  const rise = RIDGE_Y - PLATE_Y;

  // Sea-blue glazed-tile hipped roof
  for (let y = PLATE_Y - 1; y <= RIDGE_Y; y += 1) {
    const t = Math.max(0, (y - PLATE_Y) / rise);
    const insetZ = Math.round(t * (halfZ - 3));
    const insetX = Math.round(t * 24);
    const xa = rx0 + insetX;
    const xb = rx1 - insetX;
    const za = rz0 + insetZ;
    const zb = rz1 - insetZ;
    if (xa >= xb || za >= zb) break;
    fillBox(g, xa, y, za, xb, y, za + 3, P.roofGlaze, MAT_TILE);
    fillBox(g, xa, y, zb - 3, xb, y, zb, P.roofGlaze, MAT_TILE);
    fillBox(g, xa, y, za, xa + 3, y, zb, P.roofGlaze, MAT_TILE);
    fillBox(g, xb - 3, y, za, xb, y, zb, P.roofGlaze, MAT_TILE);
  }
  fillBox(g, rx0 + 22, RIDGE_Y - 1, zCenter - 2, rx1 - 22, RIDGE_Y + 2, zCenter + 2, P.terracotta, MAT_TILE);

  // Exposed teak rafter tails under all four eaves
  for (let x = A; x <= B; x += 10) {
    fillBox(g, x, PLATE_Y - 4, D + 1, x + 1, PLATE_Y - 2, D + over - 1, P.teakDark, MAT_TIMBER);
    fillBox(g, x, PLATE_Y - 4, C - over + 1, x + 1, PLATE_Y - 2, C - 1, P.teakDark, MAT_TIMBER);
  }
  for (let z = C; z <= D; z += 10) {
    fillBox(g, A - over + 1, PLATE_Y - 4, z, A - 1, PLATE_Y - 2, z + 1, P.teakDark, MAT_TIMBER);
    fillBox(g, B + 1, PLATE_Y - 4, z, B + over - 1, PLATE_Y - 2, z + 1, P.teakDark, MAT_TIMBER);
  }

  // NE Harbor-Signal Brass Clock & Bell Tower (bell & weathervane attached as separable kinetic submeshes)
  fillBox(g, TOWER_X0, PLATE_Y, TOWER_Z0, TOWER_X1, 146, TOWER_Z1, P.coralUpperXY, MAT_PLASTER);
  clearBox(g, TOWER_X0 + 4, PLATE_Y, TOWER_Z0 + 4, TOWER_X1 - 4, 144, TOWER_Z1 - 4);
  fillBox(g, TOWER_X0 - 1, 144, TOWER_Z0 - 1, TOWER_X1 + 1, 146, TOWER_Z1 + 1, P.verdigris, MAT_TILE);

  // 4-sided illuminated brass harbor clock dials (y = 130..140)
  fillBox(g, TOWER_CX - 5, 130, TOWER_Z1 - 1, TOWER_CX + 5, 140, TOWER_Z1 + 1, PAL.brass, MAT_BRASS);
  fillBox(g, TOWER_CX - 3, 132, TOWER_Z1, TOWER_CX + 3, 138, TOWER_Z1 + 1, PAL.lampGlow, MAT_LAMP);
  fillBox(g, TOWER_CX, 135, TOWER_Z1 + 1, TOWER_CX, 138, TOWER_Z1 + 1, PAL.iron, MAT_IRON);
  fillBox(g, TOWER_CX, 135, TOWER_Z1 + 1, TOWER_CX + 2, 135, TOWER_Z1 + 1, PAL.iron, MAT_IRON);

  fillBox(g, TOWER_CX - 5, 130, TOWER_Z0 - 1, TOWER_CX + 5, 140, TOWER_Z0 + 1, PAL.brass, MAT_BRASS);
  fillBox(g, TOWER_CX - 3, 132, TOWER_Z0 - 1, TOWER_CX + 3, 138, TOWER_Z0, PAL.lampGlow, MAT_LAMP);
  fillBox(g, TOWER_CX, 135, TOWER_Z0 - 1, TOWER_CX, 138, TOWER_Z0 - 1, PAL.iron, MAT_IRON);

  fillBox(g, TOWER_X1 - 1, 130, TOWER_CZ - 5, TOWER_X1 + 1, 140, TOWER_CZ + 5, PAL.brass, MAT_BRASS);
  fillBox(g, TOWER_X1, 132, TOWER_CZ - 3, TOWER_X1 + 1, 138, TOWER_CZ + 3, PAL.lampGlow, MAT_LAMP);
  fillBox(g, TOWER_X1 + 1, 135, TOWER_CZ, TOWER_X1 + 1, 138, TOWER_CZ, PAL.iron, MAT_IRON);

  fillBox(g, TOWER_X0 - 1, 130, TOWER_CZ - 5, TOWER_X0 + 1, 140, TOWER_CZ + 5, PAL.brass, MAT_BRASS);
  fillBox(g, TOWER_X0 - 1, 132, TOWER_CZ - 3, TOWER_X0, 138, TOWER_CZ + 3, PAL.lampGlow, MAT_LAMP);
  fillBox(g, TOWER_X0 - 1, 135, TOWER_CZ, TOWER_X0 - 1, 138, TOWER_CZ, PAL.iron, MAT_IRON);

  // Open arched belfry stage (y = 147..162) with teak crossbeam for separable kinetic bell
  for (const px of [TOWER_X0 + 1, TOWER_X1 - 4]) {
    for (const pz of [TOWER_Z0 + 1, TOWER_Z1 - 4]) {
      fillBox(g, px, 147, pz, px + 3, 161, pz + 3, P.quoinXY, MAT_ASHLAR);
    }
  }
  fillBox(g, TOWER_X0, 161, TOWER_Z0, TOWER_X1, 163, TOWER_Z1, P.verdigris, MAT_TILE);
  fillBox(g, TOWER_X0 + 3, 159, TOWER_CZ - 1, TOWER_X1 - 3, 161, TOWER_CZ + 1, P.teakDark, MAT_TIMBER);

  // Sea-blue glazed pyramidal spire + stationary spire pedestal (weathervane attached as separable kinetic child)
  for (let k = 0; k < 8; k += 1) {
    fillBox(g, TOWER_X0 + k * 2, 164 + k, TOWER_Z0 + k * 2, TOWER_X1 - k * 2, 164 + k, TOWER_Z1 - k * 2, P.roofGlaze, MAT_TILE);
  }
  fillBox(g, TOWER_CX - 1, 171, TOWER_CZ - 1, TOWER_CX + 1, 173, TOWER_CZ + 1, PAL.iron, MAT_IRON);

  // Belfry forged-iron flagpole + brass halyard rings anchoring harbor wind pennant (`pin: 'left'`, `kind: 'bunting'`)
  const poleX = TOWER_X1 + 2; // 164
  fillBox(g, TOWER_X1, 161, TOWER_CZ, poleX + 1, 162, TOWER_CZ + 1, PAL.iron, MAT_IRON);
  fillBox(g, TOWER_X1, 146, TOWER_CZ, poleX + 1, 147, TOWER_CZ + 1, PAL.iron, MAT_IRON);
  fillBox(g, poleX, 146, TOWER_CZ, poleX + 1, 162, TOWER_CZ + 1, PAL.iron, MAT_IRON);
  for (const ry of [152, 155, 158]) {
    fillBox(g, poleX, ry, TOWER_CZ, poleX + 2, ry + 1, TOWER_CZ + 1, PAL.brass, MAT_BRASS);
  }
  const penW = 0.875; // 14 vox
  const penH = 0.4375; // 7 vox
  clothSpecs.push({
    id: 'clocktower_harbor_pennant',
    kind: 'bunting',
    pos: [poleX + 2.0 + (penW * 0.5) / VS, 155.5, TOWER_CZ + 0.0],
    rotation: [0, 0, 0],
    size: [penW, penH],
    tint: PAL.bannerGold,
    pin: 'left',
    amplitude: 0.095,
    phase: 0.9,
  });
}

function buildWalkableCustomsInterior(g, P) {
  // 2nd-floor teak plank floor with stairwell cutout on West-North side
  fillBox(g, A + WALL_T, FL1_Y, C + WALL_T, B - WALL_T, FL1_Y + 2, D - WALL_T, P.teakXZ, MAT_TIMBER);
  clearBox(g, 32, FL1_Y, 42, 52, FL1_Y + 3, 84);

  // Solid teak staircase climbing 1F -> 2F Chart Archive Hall
  const treads = 16;
  for (let i = 0; i < treads; i += 1) {
    const ty = GRADE + Math.round(((i + 1) * (FL1_Y + 2 - GRADE)) / treads);
    const tz0 = 80 - i * 2;
    fillBox(g, 34, GRADE, tz0, 50, ty - 2, tz0 + 2, P.teakDark, MAT_TIMBER);
    fillBox(g, 34, ty - 1, tz0, 50, ty, tz0 + 2, P.teakXZ, MAT_TIMBER);
  }
  fillBox(g, 52, FL1_Y + 3, 42, 53, FL1_Y + 14, 84, P.teakDark, MAT_TIMBER);

  // Ground floor: carved teak Tariff & Stamp Counter + brass ledger scale + spice crates
  fillBox(g, 80, GRADE, 76, 134, GRADE + 14, 86, P.teakDark, MAT_TIMBER);
  fillBox(g, 79, GRADE + 15, 75, 135, GRADE + 16, 87, PAL.teakLight, MAT_TIMBER);
  fillBox(g, 102, GRADE + 17, 79, 108, GRADE + 22, 82, PAL.brass, MAT_BRASS);
  fillBox(g, 138, GRADE, 34, 152, GRADE + 12, 48, P.teakXY, MAT_TIMBER);
  fillBox(g, 124, GRADE, 34, 136, GRADE + 9, 44, P.terracotta, MAT_TILE);

  // Warm interior brass hanging chandelier
  fillBox(g, 104, FL1_Y - 12, 68, 106, FL1_Y - 1, 70, PAL.iron, MAT_IRON);
  fillBox(g, 100, FL1_Y - 14, 64, 110, FL1_Y - 12, 74, PAL.brass, MAT_BRASS);
  fillBox(g, 103, FL1_Y - 11, 67, 107, FL1_Y - 10, 71, PAL.lampGlow, MAT_LAMP);

  // Upper floor: Maritime Chart Archive Drafting Table
  fillBox(g, 74, FL1_Y + 3, 56, 112, FL1_Y + 15, 76, P.teakXY, MAT_TIMBER);
  fillBox(g, 78, FL1_Y + 16, 60, 108, FL1_Y + 17, 72, PAL.coralUpper, MAT_PLASTER);
}

// Separable canonical-material kinetic submeshes
function buildHarborBellSubGrid() {
  const sg = new VoxelCraftGrid(10, 12, 10, { voxelSizeMeters: VS });
  // Iron suspension yoke (y = 9..11)
  sg.box(4, 9, 4, 5, 11, 5, PAL.iron, MAT_IRON);
  // Flared cast-bronze harbor signal bell (y = 2..8)
  sg.box(3, 6, 3, 6, 8, 6, PAL.brass, MAT_BRASS);
  sg.box(2, 4, 2, 7, 5, 7, PAL.brass, MAT_BRASS);
  sg.box(1, 2, 1, 8, 3, 8, PAL.brassBright, MAT_BRASS);
  // Hanging iron clapper (y = 0..2)
  sg.box(4, 0, 4, 5, 2, 5, PAL.iron, MAT_METAL);
  return sg;
}

function buildWeathervaneSubGrid() {
  const sg = new VoxelCraftGrid(14, 10, 4, { voxelSizeMeters: VS });
  sg.box(6, 0, 1, 7, 9, 2, PAL.iron, MAT_IRON);
  sg.box(1, 5, 1, 12, 6, 2, PAL.brassBright, MAT_BRASS);
  sg.box(10, 4, 1, 13, 7, 2, PAL.brass, MAT_BRASS);
  sg.box(0, 4, 1, 2, 7, 2, PAL.verdigris, MAT_TILE);
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, centerWorldMeters, pivotMeters, voxelOffset, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    pivotOrigin: 'center',
  });
  const [cx, cy, cz] = centerWorldMeters;
  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += cx;
      pos[i + 1] += cy;
      pos[i + 2] += cz;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.x = r4(buf.bounds.min.x + cx);
      buf.bounds.min.y = r4(buf.bounds.min.y + cy);
      buf.bounds.min.z = r4(buf.bounds.min.z + cz);
      buf.bounds.max.x = r4(buf.bounds.max.x + cx);
      buf.bounds.max.y = r4(buf.bounds.max.y + cy);
      buf.bounds.max.z = r4(buf.bounds.max.z + cz);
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
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = grid(GX, GY, GZ, VS);
  const P = buildPainters();
  const glassSpecs = [];
  const clothSpecs = [];

  buildSeawallPlinth(g, P);
  buildLWingWallsArcadeAndQuay(g, P, glassSpecs, clothSpecs);
  buildSeaBlueRoofAndClocktower(g, P, clothSpecs);
  buildWalkableCustomsInterior(g, P);

  // Semantic ArchitecturalRelief facade articulation on existing wall planes
  const frontF = semanticWallFrame(g, 'front', D, MAT_ASHLAR);
  const rearF = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftF = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightF = semanticWallFrame(g, 'right', B, MAT_ASHLAR);
  for (const px of [A + 6, SW_RECESS_X + 4, B - 6]) {
    steppedPier(frontF, { center: px, base: GRADE, spring: PLATE_Y - 2, half: 2, stone: P.quoinXY, trim: P.copingXY });
  }
  for (const px of [A + 6, 66, 110, B - 6]) {
    steppedPier(rearF, { center: px, base: GRADE, spring: PLATE_Y - 2, half: 2, stone: P.quoinXY, trim: P.copingXY });
  }
  for (const pz of [C + 6, D - 6]) {
    steppedPier(leftF, { center: pz, base: GRADE, spring: PLATE_Y - 2, half: 2, stone: P.quoinZY, trim: P.copingXY });
    steppedPier(rightF, { center: pz, base: GRADE, spring: PLATE_Y - 2, half: 2, stone: P.quoinZY, trim: P.copingXY });
  }
  archRing(frontF, {
    center: Math.round((DOOR_X0 + DOOR_X1) * 0.5),
    spring: DOOR_Y1 - 4,
    radius: 15,
    thickness: 2,
    depth: 2,
    stone: P.quoinXY,
    joint: PAL.seawall,
    key: PAL.brass,
  });

  // Final safety re-clear on main portal, East cargo door, chimney flue & dry quarantine basin
  clearBox(g, DOOR_X0 + 2, GRADE, D - WALL_T - 1, DOOR_X1 - 2, DOOR_Y1, D + 3);
  clearBox(g, B - WALL_T - 1, GRADE, 64, B + 3, GRADE + 36, 84);
  clearBox(g, FLUE_X0, GRADE + 6, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 4, FLUE_Z1);
  clearBox(g, BASIN_X0 + 2, BASIN_FLOOR_Y + 1, BASIN_Z0 + 2, BASIN_X1 - 2, BASIN_RIM_Y + 2, BASIN_Z1 - 2);

  // Measure post-sculpt occupied bounds so glassPanes, clothParts, and kinetic pivots match finish() to 0.0000m
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (vx, vy, vz) =>
    Object.freeze([
      r4((vx - cx) * VS),
      r4((vy - minVY) * VS + ORIGIN_Y),
      r4((vz - cz) * VS),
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

  effectiveCtx.inspectGrid?.(g, 'root');

  const h = finish(idArg || entryId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
    fluidContainers,
  });

  // Shift root buffers directly by ORIGIN_Y (-1.0m) for LOD0 & LOD1 zero-drift alignment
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
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = r4(h.bounds.max.y + ORIGIN_Y);
  h.object3D.bounds = h.bounds;

  // Attach separable canonical-material kinetic submeshes in ORIGIN_Y-shifted world coordinates
  attachKineticChild(
    h,
    BELL_NODE,
    buildHarborBellSubGrid(),
    local(TOWER_CX + 0.5, 155, TOWER_CZ + 0.5),
    local(TOWER_CX + 0.5, 160, TOWER_CZ + 0.5),
    [TOWER_CX - 4, 149, TOWER_CZ - 4],
    effectiveCtx,
  );
  attachKineticChild(
    h,
    VANE_NODE,
    buildWeathervaneSubGrid(),
    local(TOWER_CX + 0.5, 177, TOWER_CZ + 0.5),
    local(TOWER_CX + 0.5, 172, TOWER_CZ + 0.5),
    [TOWER_CX - 6, 172, TOWER_CZ - 1],
    effectiveCtx,
  );

  // Sync overall max.y to include weathervane finial tip
  const vaneMaxY = r4((182 - minVY) * VS + ORIGIN_Y);
  if (h.bounds.max.y < vaneMaxY) {
    h.bounds.max.y = vaneMaxY;
    h.object3D.bounds = h.bounds;
  }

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
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [11.375, 11.375, 9.5625], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-2.4206, 0, 0], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_plan_primary_f0_f1', kind: 'stair', at: [-2.0748, 0, 0], yaw: 0, sizeM: [0.93, 3.45, 3.27], options: ['stair_plan_primary_f0_f1_flight'] },
    { id: 'stair_plan_alt_f0_f1', kind: 'stair', at: [-2.4206, 0, 0], yaw: 0, sizeM: [0.93, 3.45, 3.27], options: ['stair_plan_alt_f0_f1_flight'] },
  ],
  variants: [
    { id: 'stair_plan_primary_f0_f1_flight', kind: 'stair', widthM: 0.85, points: [[0, 0, -1.15], [0, 3.25, 1.15]] },
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_hearth_hall', floorId: 0, kind: 'hall', x: -2.0748, z: 0, hx: 2.2477, hz: 3.6338, floorY: 0, ceiling: 3.1 },
        { roomId: 'f0_pantry_store', floorId: 0, kind: 'storage', x: 2.2877, z: 0, hx: 2.0348, hz: 3.6338, floorY: 0, ceiling: 3.1 },
        { roomId: 'f1_sleeping_loft', floorId: 1, kind: 'storage', x: -2.0748, z: 0, hx: 2.2477, hz: 3.6338, floorY: 3.25, ceiling: 3.25 },
        { roomId: 'f1_solar_room', floorId: 1, kind: 'bedroom', x: 2.2877, z: 0, hx: 2.0348, hz: 3.6338, floorY: 3.25, ceiling: 3.25 },
      ],
      connectors: [
        { id: 'door_plan_primary_f0', kind: 'doorway', from: 'f0_hearth_hall', to: 'f0_pantry_store', points: [[-0.951, 0, 0], [1.2703, 0, 0]] },
        { id: 'door_plan_primary_f1', kind: 'doorway', from: 'f1_sleeping_loft', to: 'f1_solar_room', points: [[-0.951, 3.25, 0], [1.2703, 3.25, 0]] },
        { id: 'stair_plan_primary_f0_f1', kind: 'stair', from: 'f0_hearth_hall', to: 'f1_sleeping_loft' },
      ],
      targets: [
        { id: 'target_f0_hearth_hall', kind: 'room', at: [-2.0748, 0, 0] },
        { id: 'target_f0_pantry_store', kind: 'room', at: [2.2877, 0, 0] },
        { id: 'target_f1_sleeping_loft', kind: 'room', at: [-2.0748, 3.25, 0] },
        { id: 'target_f1_solar_room', kind: 'room', at: [2.2877, 3.25, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_hearth_hall' }],
    },
    { id: 'stair_plan_alt_f0_f1_flight', kind: 'stair', widthM: 0.85, points: [[0, 0, -1.15], [0, 3.25, 1.15]] },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_hearth_hall', floorId: 0, kind: 'hall', x: -2.4206, z: 0, hx: 1.9019, hz: 3.6338, floorY: 0, ceiling: 3.1 },
        { roomId: 'f0_pantry_store', floorId: 0, kind: 'storage', x: 1.9419, z: 0, hx: 2.3806, hz: 3.6338, floorY: 0, ceiling: 3.1 },
        { roomId: 'f1_sleeping_loft', floorId: 1, kind: 'storage', x: -2.4206, z: 0, hx: 1.9019, hz: 3.6338, floorY: 3.25, ceiling: 3.25 },
        { roomId: 'f1_solar_room', floorId: 1, kind: 'bedroom', x: 1.9419, z: 0, hx: 2.3806, hz: 3.6338, floorY: 3.25, ceiling: 3.25 },
      ],
      connectors: [
        { id: 'door_plan_alt_f0', kind: 'doorway', from: 'f0_hearth_hall', to: 'f0_pantry_store', points: [[-1.4696, 0, 0], [0.7516, 0, 0]] },
        { id: 'door_plan_alt_f1', kind: 'doorway', from: 'f1_sleeping_loft', to: 'f1_solar_room', points: [[-1.4696, 3.25, 0], [0.7516, 3.25, 0]] },
        { id: 'stair_plan_alt_f0_f1', kind: 'stair', from: 'f0_hearth_hall', to: 'f1_sleeping_loft' },
      ],
      targets: [
        { id: 'target_f0_hearth_hall', kind: 'room', at: [-2.4206, 0, 0] },
        { id: 'target_f0_pantry_store', kind: 'room', at: [1.9419, 0, 0] },
        { id: 'target_f1_sleeping_loft', kind: 'room', at: [-2.4206, 3.25, 0] },
        { id: 'target_f1_solar_room', kind: 'room', at: [1.9419, 3.25, 0] },
      ],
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
