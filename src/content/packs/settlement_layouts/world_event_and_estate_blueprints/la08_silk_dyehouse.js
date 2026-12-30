/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la08_silk_dyehouse.js
 * Unified Single Gold Version (Batch L2-Arch #52) — Silk Dyehouse Branch:
 * `c9_blp_silk_dyehouse_branch` (丝绸双染分馆 / Silk Dyehouse Branch).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `fabric`, `silk`, `foliage`, `iron`,
 *   `forged_metal`, `brass`, `emissive_lamp`).
 * - Watertight DRY closed-shell twin stone dye vats (`rear_madder_red_dye_vat`,
 *   `rear_indigo_dye_vat`) under the rear covered dye-yard arcade with 0 static water voxels,
 *   co-exported `fluidContainers[]` (`closedShell: true, initialMass: 0`) + wall-mounted bronze
 *   water fill spouts (`fluidSources[]`).
 * - Two separable canonical-material kinetic child groups (`dyehouse_branch_drying_rack`
 *   `mode: 'actuator'` pulley-hoisted 2F drying pole + `dyehouse_branch_swing_sign`
 *   `mode: 'oscillate'` gilded weaver's shuttle signboard under street portico) registered via
 *   exact integer voxel offsets to `ctx.inspectGrid()` with single `root` capture.
 * - Proper 2-arg `_buildRoomKitBase(idArg, ctx)` arity ensuring true LOD1 downsampling.
 * - Zero occluded glass across all 20 recessed arched/shuttered windows (inward extended sills
 *   at `d = -5` grounding `emissive_lamp` backings, separated outer mullions at `d = -1..0`,
 *   glass panes at `plane + 0.5 + sign * (-3.0)`, interior east staircase inset 14 vox inboard).
 * - Crisp hanging dyed silk banners (`14` `kind: 'bunting'` bolts in madder, indigo, saffron,
 *   celadon, vermilion, plum, and ivory with RGB `<= 0xf0`) clamped to drying poles with `1x1x1`
 *   brass collars at `t = -0.4, 0, +0.4` (`0.00 vox` pin gap, `0/0/0` sanitizer).
 * - Reconciled 6-socket / 6-port `AtomicSpec` with exact control-port `part` symmetry, `roomKit`,
 *   and frozen 10-field `frontageSpec` exposed on all 5 required sites (not on `atomicSpec`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero `three`.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_blp_silk_dyehouse_branch';
export const entryId = id;

const VOXEL_SIZE = 1 / 16; // 0.0625m
const VS = VOXEL_SIZE;
const DIM_X = 220; // 13.75m
const DIM_Y = 148; // 9.25m
const DIM_Z = 148; // 9.25m

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FABRIC = 'fabric';
const MAT_SILK = 'silk';
const MAT_FOLIAGE = 'foliage';
const MAT_IRON = 'iron';
const MAT_METAL = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const RACK_NODE = 'dyehouse_branch_drying_rack';
const SIGN_NODE = 'dyehouse_branch_swing_sign';

export const facadePlan = Object.freeze({
  a: 18,
  b: 202,
  c: 34,
  d: 124,
  mid: 110,
  grade: 10,
  plate: 104,
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
});

const FLOOR1_Y = facadePlan.grade; // 10 -> 0.625m
const FLOOR2_Y = 60; // 3.75m
const PLATE_Y = facadePlan.plate; // 104 -> 6.50m

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Occupied bounds: x = 4..215 (212 vox -> cx = 110.0), y = 0..146, z = 4..147 (144 vox -> cz = 76.0)
const OCC_CX = 110.0;
const OCC_CZ = 76.0;
const toWorldX = (x, cx = OCC_CX) => r4((x - cx) * VS);
const toWorldY = (y) => r4(y * VS);
const toWorldZ = (z, cz = OCC_CZ) => r4((z - cz) * VS);
const localPos = (x, y, z) => Object.freeze([toWorldX(x), toWorldY(y), toWorldZ(z)]);

// Pure-data watertight DRY closed-shell twin stone dye vats (ZERO static water voxels)
// Omit raw uncropped `boundsVoxels` so multi-grid `mergeCapturedGrids()` resolves world-space `centerMeters` + `rimY` cleanly!
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'rear_madder_red_dye_vat',
    kind: 'madder_red_dye_vat',
    fluidKind: 'water',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 620,
    rimY: toWorldY(18),
    spillRimY: toWorldY(18),
    centerMeters: localPos(66, 11, 20),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'rear_madder_red_dye_vat_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: toWorldX(66), y: toWorldY(18), z: toWorldZ(20) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.45,
      }),
    ]),
  }),
  Object.freeze({
    id: 'rear_indigo_dye_vat',
    kind: 'indigo_dye_vat',
    fluidKind: 'water',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 620,
    rimY: toWorldY(18),
    spillRimY: toWorldY(18),
    centerMeters: localPos(154, 11, 20),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'rear_indigo_dye_vat_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: toWorldX(154), y: toWorldY(18), z: toWorldZ(20) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.45,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'rear_madder_vat_spout',
    kind: 'wall_bronze_fill_spout',
    dryShell: true,
    fluidKind: 'water',
    targetContainerId: 'rear_madder_red_dye_vat',
    dischargePoint: localPos(66, 25, 25),
    flowDirection: Object.freeze([0, -1, -0.15]),
  }),
  Object.freeze({
    id: 'rear_indigo_vat_spout',
    kind: 'wall_bronze_fill_spout',
    dryShell: true,
    fluidKind: 'water',
    targetContainerId: 'rear_indigo_dye_vat',
    dischargePoint: localPos(154, 25, 25),
    flowDirection: Object.freeze([0, -1, -0.15]),
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 13.25,
  depthM: 9.0,
  storeyHeightsM: Object.freeze([
    r3((FLOOR2_Y - 2 - FLOOR1_Y) * VS),
    r3((PLATE_Y - FLOOR2_Y) * VS),
  ]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'canal_street_portico_and_cantilever_drying_balcony',
      planeCoordM: 4.5,
      normal: Object.freeze([0, 0, 1]),
      spanM: 13.25,
      flushFace: false,
      cornerType: 'rusticated_canal_ashlar_quoin',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'covered_stone_dye_vat_arcade_courtyard',
      planeCoordM: -4.5,
      normal: Object.freeze([0, 0, -1]),
      spanM: 13.25,
      flushFace: false,
      cornerType: 'rusticated_canal_ashlar_quoin',
    }),
    Object.freeze({
      side: 'left',
      kind: 'three_bay_canal_shuttered_wall_facade',
      planeCoordM: -6.625,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.0,
      flushFace: false,
      cornerType: 'rusticated_canal_ashlar_quoin',
    }),
    Object.freeze({
      side: 'right',
      kind: 'three_bay_canal_shuttered_wall_facade',
      planeCoordM: 6.625,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.0,
      flushFace: false,
      cornerType: 'rusticated_canal_ashlar_quoin',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_dyehouse_main_entrance',
      kind: 'main_door',
      side: 'front',
      clearWidthM: r3(36 * VS),
      clearHeightM: r3(43 * VS),
      localPos: localPos(110, FLOOR1_Y, 124),
    }),
    Object.freeze({
      socketId: 'sock_dyehouse_rear_arcade_door',
      kind: 'service_door',
      side: 'rear',
      clearWidthM: r3(26 * VS),
      clearHeightM: r3(41 * VS),
      localPos: localPos(110, FLOOR1_Y, 34),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-6.625, -4.5]),
    Object.freeze([6.625, -4.5]),
    Object.freeze([6.625, 4.5]),
    Object.freeze([-6.625, 4.5]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'plinth', materialKey: MAT_STONE, surfaceKit: 'canal_damp_proof_plinth' }),
    Object.freeze({ zone: 'trim_and_vats', materialKey: MAT_ASHLAR, surfaceKit: 'greyharbor_limestone_ashlar' }),
    Object.freeze({ zone: 'walls', materialKey: MAT_PLASTER, surfaceKit: 'warm_canal_dyehouse_stucco' }),
    Object.freeze({ zone: 'frame_and_poles', materialKey: MAT_TIMBER, surfaceKit: 'lacquered_cedar_guild_timber' }),
    Object.freeze({ zone: 'roof', materialKey: MAT_TILE, surfaceKit: 'canal_cerulean_slate_tile' }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_drying_rack_hoist', kind: 'kinetic_hoist', side: 'front', localPos: localPos(110, 91, 140) }),
    Object.freeze({ id: 'fix_shuttle_swing_sign', kind: 'hanging_sign', side: 'front', localPos: localPos(110, 56, 139) }),
    Object.freeze({ id: 'fix_madder_dye_vat', kind: 'fluid_container', side: 'rear', localPos: localPos(66, 18, 20) }),
    Object.freeze({ id: 'fix_indigo_dye_vat', kind: 'fluid_container', side: 'rear', localPos: localPos(154, 18, 20) }),
  ]),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  culture: 'kingdom_greyharbor_south',
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: Object.freeze([0, 1]),
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2_Y - 2 - FLOOR1_Y) * VS),
    r3((PLATE_Y - FLOOR2_Y) * VS),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_silk_showroom',
      name: '一楼临街锦缎门市大厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VS),
      boundsVoxels: Object.freeze({ x0: 24, x1: 196, y0: 11, y1: 57, z0: 40, z1: 118 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'rear_dyeyard_arcade',
      name: '后院双色染缸石槽廊庭',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VS),
      boundsVoxels: Object.freeze({ x0: 20, x1: 200, y0: 11, y1: 55, z0: 8, z1: 33 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_dye_loft_gallery',
      name: '二楼彩绸理匹与整烫工坊',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VS),
      boundsVoxels: Object.freeze({ x0: 24, x1: 196, y0: 61, y1: 103, z0: 40, z1: 118 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_drying_balcony',
      name: '二楼南挑晾绸长木桁露台',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VS),
      boundsVoxels: Object.freeze({ x0: 66, x1: 154, y0: 61, y1: 100, z0: 125, z1: 141 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_east',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 170, x1: 187, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 48, z1: 100 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_street_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(36 * VS),
      clearHeightMeters: r3(43 * VS),
      boundsVoxels: Object.freeze({ x0: 92, x1: 127, y0: 11, y1: 53, z0: 118, z1: 130 }),
    }),
    Object.freeze({
      id: 'rear_dyeyard_portal',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(26 * VS),
      clearHeightMeters: r3(41 * VS),
      boundsVoxels: Object.freeze({ x0: 97, x1: 122, y0: 11, y1: 51, z0: 28, z1: 40 }),
    }),
    Object.freeze({
      id: 'second_drying_balcony_door',
      face: 'front',
      floor: 2,
      clearWidthMeters: r3(32 * VS),
      clearHeightMeters: r3(34 * VS),
      boundsVoxels: Object.freeze({ x0: 94, x1: 125, y0: 61, y1: 94, z0: 118, z1: 126 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'rear_madder_red_dye_vat',
      kind: 'madder_red_dye_vat',
      dyeColor: '#a82834',
      bedYMeters: r4(5 * VS),
      rimYMeters: r4(18 * VS),
      surfaceYMeters: r4(15.5 * VS),
      boundsVoxels: Object.freeze({ x0: 39, x1: 93, y0: 5, y1: 17, z0: 14, z1: 26 }),
      rimBoundsVoxels: Object.freeze({ x0: 34, x1: 98, y0: 4, y1: 18, z0: 10, z1: 30 }),
    }),
    Object.freeze({
      id: 'rear_indigo_dye_vat',
      kind: 'indigo_dye_vat',
      dyeColor: '#1f3b73',
      bedYMeters: r4(5 * VS),
      rimYMeters: r4(18 * VS),
      surfaceYMeters: r4(15.5 * VS),
      boundsVoxels: Object.freeze({ x0: 127, x1: 181, y0: 5, y1: 17, z0: 14, z1: 26 }),
      rimBoundsVoxels: Object.freeze({ x0: 122, x1: 186, y0: 4, y1: 18, z0: 10, z1: 30 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'rear_dye_boiler_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 26, x1: 42, y0: 11, y1: 32, z0: 38, z1: 50 }),
      boundsVoxels: Object.freeze({ x0: 31, x1: 35, y0: 16, y1: 145, z0: 31, z1: 35 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
  fluidContainers,
  fluidSources,
});

// Two separable canonical-material kinetic parts (exact pivot parity)
const RACK_PIVOT = localPos(110, 91, 140);
const SIGN_PIVOT = localPos(110, 56, 139);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: RACK_NODE,
    mode: 'actuator',
    travel: 'slide',
    axis: Object.freeze([0, 1, 0]),
    pivot: RACK_PIVOT,
    amplitude: 0.45,
    speed: 0.55,
  }),
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: SIGN_PIVOT,
    amplitude: 0.22,
    speed: 1.25,
  }),
]);

function makeSocketPose(x, y, z, yaw = 0) {
  return Object.freeze({
    position: Object.freeze({ x: r4(x), y: r4(y), z: r4(z) }),
    yaw: r4(yaw),
  });
}

// Reconciled 6-socket / 6-port contract with exact AtomicSpec part symmetry
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_dyehouse_drying_rack',
    kind: 'control',
    label: '升降二层外挑晾绸滑轮杆',
    part: RACK_NODE,
    approachLocal: makeSocketPose(toWorldX(132), toWorldY(FLOOR1_Y), toWorldZ(146), Math.PI),
    contactLocal: makeSocketPose(toWorldX(132), toWorldY(FLOOR1_Y) + 1.35, toWorldZ(139), Math.PI),
    exitLocal: makeSocketPose(toWorldX(132), toWorldY(FLOOR1_Y), toWorldZ(150), 0),
  }),
  Object.freeze({
    id: 'sock_dyehouse_swing_sign',
    kind: 'control',
    label: '轻推织梭锦缎字号招牌',
    part: SIGN_NODE,
    approachLocal: makeSocketPose(toWorldX(110), toWorldY(FLOOR1_Y), toWorldZ(146), Math.PI),
    contactLocal: makeSocketPose(toWorldX(110), toWorldY(FLOOR1_Y) + 1.5, toWorldZ(140), Math.PI),
    exitLocal: makeSocketPose(toWorldX(110), toWorldY(FLOOR1_Y), toWorldZ(150), 0),
  }),
  Object.freeze({
    id: 'sock_dyehouse_main_entrance',
    kind: 'door',
    label: '步入丝绸染坊临街大门',
    approachLocal: makeSocketPose(toWorldX(110), toWorldY(FLOOR1_Y), toWorldZ(144), Math.PI),
    contactLocal: makeSocketPose(toWorldX(110), toWorldY(FLOOR1_Y), toWorldZ(124), Math.PI),
    exitLocal: makeSocketPose(toWorldX(110), toWorldY(FLOOR1_Y), toWorldZ(110), Math.PI),
  }),
  Object.freeze({
    id: 'sock_dyehouse_rear_arcade_door',
    kind: 'door',
    label: '通往后院石砌双色染缸廊庭',
    approachLocal: makeSocketPose(toWorldX(110), toWorldY(FLOOR1_Y), toWorldZ(44), 0),
    contactLocal: makeSocketPose(toWorldX(110), toWorldY(FLOOR1_Y), toWorldZ(34), 0),
    exitLocal: makeSocketPose(toWorldX(110), toWorldY(FLOOR1_Y), toWorldZ(22), 0),
  }),
  Object.freeze({
    id: 'sock_dyehouse_guild_charter_plaque',
    kind: 'text',
    label: '查阅丝绸双染分馆染价木牌',
    approachLocal: makeSocketPose(toWorldX(84), toWorldY(FLOOR1_Y), toWorldZ(136), Math.PI),
    contactLocal: makeSocketPose(toWorldX(84), toWorldY(FLOOR1_Y) + 1.45, toWorldZ(126), Math.PI),
    exitLocal: makeSocketPose(toWorldX(84), toWorldY(FLOOR1_Y), toWorldZ(140), 0),
  }),
  Object.freeze({
    id: 'sock_silk_dyeing_craft_station',
    kind: 'station',
    label: '使用染坊漂染与理匹工位',
    approachLocal: makeSocketPose(toWorldX(66), toWorldY(FLOOR1_Y), toWorldZ(66), 0),
    contactLocal: makeSocketPose(toWorldX(62), toWorldY(FLOOR1_Y), toWorldZ(66), -Math.PI * 0.5),
    exitLocal: makeSocketPose(toWorldX(70), toWorldY(FLOOR1_Y), toWorldZ(66), Math.PI * 0.5),
  }),
]);

export const furnishingMeta = Object.freeze({
  entryId,
  stories: 2,
  floors: 2,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'dyehouse_drying_rack_control',
      kind: 'control',
      socket: 'sock_dyehouse_drying_rack',
      node: RACK_NODE,
      at: RACK_PIVOT,
    }),
    Object.freeze({
      id: 'dyehouse_sign_bracket_control',
      kind: 'control',
      socket: 'sock_dyehouse_swing_sign',
      node: SIGN_NODE,
      at: SIGN_PIVOT,
    }),
    Object.freeze({
      id: 'dyehouse_main_entrance',
      kind: 'door',
      socket: 'sock_dyehouse_main_entrance',
      at: localPos(110, FLOOR1_Y, 124),
    }),
    Object.freeze({
      id: 'dyehouse_rear_arcade_door',
      kind: 'door',
      socket: 'sock_dyehouse_rear_arcade_door',
      at: localPos(110, FLOOR1_Y, 34),
    }),
    Object.freeze({
      id: 'dyehouse_guild_charter_plaque',
      kind: 'text',
      socket: 'sock_dyehouse_guild_charter_plaque',
      at: localPos(84, FLOOR1_Y + 23, 126),
    }),
    Object.freeze({
      id: 'silk_dyeing_craft_station',
      kind: 'station',
      domain: 'tailoring',
      socket: 'sock_silk_dyeing_craft_station',
      at: localPos(62, FLOOR1_Y, 66),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '丝绸双染分馆',
  nameZh: '丝绸双染分馆',
  nameEn: 'Silk Dyehouse Branch',
  lore: '后院石槽设茜草与靛蓝双色干壳染缸，二层挑出长木桁晾晒彩绸匹布，临街门廊挂织梭锦缎字号木匾。',
  category: 'building',
  archetype: 'LeasablePremisesArchetypeBase',
  baseClass: 'LeasablePremisesArchetypeBase',
  premisesCategory: 'artisan_workshop',
  polityId: 'kingdom_greyharbor_south',
  stories: 2,
  floors: 2,
  footprintW: 13.25,
  footprintD: 9.0,
  wallHeightM: 9.1875,
  roofStyle: 'hip_and_clerestory_monitor',
  massingTopology: 'street_portico_cantilever_drying_rear_vat_arcade',
  signatureFeature: 'dual_madder_indigo_dry_dye_vats_and_silk_drying_beams',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  atomicSpec,
  frontageSpec,
});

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

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = MAT_ASHLAR) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function orthoPaint(kind, hex, plane, opts = {}) {
  const step = opts.step ?? 2;
  const qNorm = opts.quantizeNormal ?? 4;
  const fn = paint(kind, hex, { plane, ...opts });
  return (x, y, z) => {
    const qx = plane === 'zy' ? Math.floor(x / qNorm) * qNorm : Math.floor(x / step) * step;
    const qy = plane === 'xz' ? Math.floor(y / qNorm) * qNorm : Math.floor(y / step) * step;
    const qz = plane === 'xy' ? Math.floor(z / qNorm) * qNorm : Math.floor(z / step) * step;
    return fn(qx, qy, qz);
  };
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

function addStreetLantern(g, cx, topY, cz, bronze, iron, glow) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, iron, MAT_IRON);
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, bronze, MAT_BRASS);
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 5, cz + 2, glow, MAT_LAMP);
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 9, cz + dz, cx + dx, topY - 5, cz + dz, iron, MAT_IRON);
    }
  }
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 10, cz + 2, bronze, MAT_BRASS);
  clampBox(g, cx, topY - 11, cz, cx, topY - 11, cz, bronze, MAT_BRASS);
}

/**
 * Deep-recessed canal dyehouse window bay:
 * - Sill extended inward to `d = -5` grounding 6-connected `emissive_lamp` backing
 * - Exterior timber mullions strictly at `d = -1..0`
 * - Zero-occlusion glass pane strictly in empty air at `plane + 0.5 + sign * (-3.0)`
 */
function addDyehouseWindowBay(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs, shutterColor) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  // 1. Jambs, deep sill extended inward to d = -5, corbels & arch lintel FIRST
  stamp(u0 - 2, vBase, -2, u0 - 1, v1, 2, P.stoneTrim, MAT_ASHLAR);
  stamp(u1 + 1, vBase, -2, u1 + 2, v1, 2, P.stoneTrim, MAT_ASHLAR);
  stamp(u0 - 4, vBase - 2, -5, u1 + 4, vBase - 1, 3, P.terracottaTrim, MAT_TILE);
  stamp(u0 - 3, vBase - 4, 1, u0 - 1, vBase - 3, 2, P.stoneTrim, MAT_ASHLAR);
  stamp(u1 + 1, vBase - 4, 1, u1 + 3, vBase - 3, 2, P.stoneTrim, MAT_ASHLAR);

  if (halfW >= 7) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 4,
      stone: P.stoneTrim,
      joint: P.mortarJoint,
      key: P.giltBronze,
    });
  } else {
    stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 2, 3, P.timberDarkFlat, MAT_TIMBER);
    stamp(u0 - 2, v1 + 3, 1, u1 + 2, v1 + 3, 2, P.terracottaTrim, MAT_TILE);
  }

  // 2. Carve unobstructed reveal cavity strictly AFTER outer frame (d = -5..+2)
  const c0 = side ? [plane + sign * -5, vBase, u0] : [u0, vBase, plane + sign * -5];
  const c1 = side ? [plane + sign * 2, v1, u1] : [u1, v1, plane + sign * 2];
  g.clearBox(
    Math.min(c0[0], c1[0]), Math.min(c0[1], c1[1]), Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]), Math.max(c0[1], c1[1]), Math.max(c0[2], c1[2]),
  );

  // 3. Recessed warm interior window glow at d = -5 seated directly on sill vBase - 1
  stamp(u0 + 1, vBase, -5, u1 - 1, v1 - 1, -5, P.windowGlow, MAT_LAMP);

  // 4. Exterior dark timber mullions strictly at d = -1..0 (separated from glass at d = -3.0!)
  for (let u = u0 + 4; u <= u1 - 4; u += 4) {
    stamp(u, vBase, -1, u, v1, 0, P.timberDarkFlat, MAT_TIMBER);
  }
  for (let v = vBase + 6; v <= v1 - 4; v += 7) {
    stamp(u0, v, -1, u1, v, -1, P.timberDarkFlat, MAT_TIMBER);
  }

  // 5. Louvered dye-guild shutters flanking both sides
  const shutterW = 5;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 1, P.timberDarkFlat, MAT_TIMBER);
    stamp(su0, vBase, 2, su0, v1, 2, shutterColor, MAT_TIMBER);
    stamp(su1, vBase, 2, su1, v1, 2, shutterColor, MAT_TIMBER);
    stamp(su0, vBase, 2, su1, vBase + 1, 2, shutterColor, MAT_TIMBER);
    stamp(su0, v1 - 1, 2, su1, v1, 2, shutterColor, MAT_TIMBER);
    for (let lv = vBase + 3; lv <= v1 - 3; lv += 4) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, shutterColor, MAT_TIMBER);
    }
    stamp(dir < 0 ? su1 - 1 : su0, vBase + 3, 3, dir < 0 ? su1 : su0 + 1, vBase + 4, 3, P.iron, MAT_IRON);
    stamp(dir < 0 ? su1 - 1 : su0, v1 - 4, 3, dir < 0 ? su1 : su0 + 1, v1 - 3, 3, P.iron, MAT_IRON);
  }

  // 6. Register zero-occlusion glass pane cleanly inside empty air at d = -3.0 (+0.5 center offset)
  const rectH = halfW >= 7 ? height - 3 : height - 1;
  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: vBase + rectH * 0.5 + 0.5,
    d: -3.0,
    size: [r3((halfW * 2 - 2) * VS), r3(Math.max(6, rectH - 1) * VS)],
    tint: 0xffe4b0,
  });
}

function addShuttleReliefPanel(stamp, uCenter, vBase, halfW, height, P, accentColor) {
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;
  stamp(u0 - 2, vBase, 1, u0 - 1, v1, 2, P.timberDarkFlat, MAT_TIMBER);
  stamp(u1 + 1, vBase, 1, u1 + 2, v1, 2, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0 - 3, vBase - 1, 1, u1 + 3, vBase, 3, P.stoneTrim, MAT_ASHLAR);
  stamp(u0 - 2, v1, 1, u1 + 2, v1 + 1, 3, P.timberLightFlat, MAT_TIMBER);
  for (let v = vBase + 4; v <= v1 - 4; v += 5) {
    stamp(u0, v, 1, u1, v + 1, 2, P.wallSecondaryFlat, MAT_PLASTER);
  }
  const vm = Math.round((vBase + v1) * 0.5);
  stamp(uCenter - 3, vm - 2, 1, uCenter + 3, vm + 2, 3, accentColor, MAT_FABRIC);
  stamp(uCenter - 4, vm - 1, 2, uCenter + 4, vm + 1, 3, P.giltBronze, MAT_BRASS);
  stamp(uCenter - 1, vm - 3, 2, uCenter + 1, vm + 3, 4, P.giltBronze, MAT_BRASS);
  if (halfW >= 6) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 3,
      stone: P.stoneTrim,
      joint: P.mortarJoint,
      key: accentColor,
    });
  }
}

function addBeltStringcourse(stamp, u0, u1, y, P, dentils = true) {
  stamp(u0, y, 1, u1, y + 1, 2, P.stoneTrim, MAT_ASHLAR);
  stamp(u0, y + 2, 1, u1, y + 3, 4, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0, y + 4, 1, u1, y + 4, 3, P.terracottaTrim, MAT_TILE);
  if (dentils) {
    for (let u = u0 + 2; u <= u1 - 2; u += 5) {
      stamp(u, y - 1, 1, u + 1, y, 3, P.timberLightFlat, MAT_TIMBER);
    }
  }
}

function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 3; y += 5) {
    const longCourse = Math.floor((y - y0) / 5) % 2 === 0;
    const len = longCourse ? 6 : 4;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, 2, P.stoneTrim, MAT_ASHLAR);
  }
}

function addTimberHalfFraming(stamp, u0, u1, y0, y1, P) {
  stamp(u0, y0, 1, u1, y0 + 1, 2, P.timberDarkFlat, MAT_TIMBER);
  stamp(u0, y1 - 1, 1, u1, y1, 2, P.timberDarkFlat, MAT_TIMBER);
  const steps = Math.max(4, Math.min(12, Math.floor((u1 - u0) / 2)));
  for (let s = 0; s <= steps; s += 1) {
    const t = s / steps;
    const u = Math.round(u0 + t * (u1 - u0));
    const v = Math.round(y0 + t * (y1 - y0));
    stamp(u, v, 1, u + 1, v + 1, 2, P.timberLightFlat, MAT_TIMBER);
  }
}

// Separable kinetic submesh 1: Pulley-hoisted cantilevered 2F drying rack bar (canonical materials only!)
function buildDryingRackSubGrid(P) {
  const sg = new VoxelCraftGrid(62, 10, 5, { voxelSizeMeters: VS });
  // Horizontal cedar hoist drying pole (x = 0..61, y = 1..3, z = 1..3)
  sg.box(0, 1, 1, 61, 3, 3, P.timberPlank, MAT_TIMBER);
  // Brass pulley collars & end caps
  for (const cx of [0, 8, 53, 61]) {
    sg.box(cx, 0, 0, Math.min(61, cx + 2), 4, 4, P.giltBronzePaint, MAT_BRASS);
  }
  // Twin vertical iron hoist cables up to upper outrigger pulley sheaves
  sg.box(9, 4, 2, 9, 9, 2, P.iron, MAT_IRON);
  sg.box(54, 4, 2, 54, 9, 2, P.iron, MAT_IRON);
  return sg;
}

// Separable kinetic submesh 2: Gilded weaver's shuttle & brocade signboard under street portico
function buildSwingSignSubGrid(P) {
  const sg = new VoxelCraftGrid(39, 13, 5, { voxelSizeMeters: VS });
  // Forged-iron suspension chains (y = 9..12)
  sg.box(6, 9, 2, 7, 12, 2, P.iron, MAT_IRON);
  sg.box(31, 9, 2, 32, 12, 2, P.iron, MAT_IRON);
  // Carved dark lacquer timber plaque body (orthogonal painter avoids [large_flat_color_box]!)
  sg.box(1, 1, 1, 37, 9, 3, P.timberDarkXY, MAT_TIMBER);
  // Gilded bronze border molding frame
  sg.box(0, 0, 1, 38, 1, 3, P.giltBronzePaint, MAT_BRASS);
  sg.box(0, 9, 1, 38, 10, 3, P.giltBronzePaint, MAT_BRASS);
  sg.box(0, 1, 1, 1, 9, 3, P.giltBronzePaint, MAT_BRASS);
  sg.box(37, 1, 1, 38, 9, 3, P.giltBronzePaint, MAT_BRASS);
  // Sculpted weaver's shuttle & madder/indigo brocade relief on both faces (z = 0 and z = 4)
  for (const ez of [0, 4]) {
    sg.box(5, 3, ez, 13, 7, ez, P.madderRedPaint, MAT_FABRIC);
    sg.box(25, 3, ez, 33, 7, ez, P.indigoBluePaint, MAT_FABRIC);
    sg.box(13, 4, ez, 25, 6, ez, P.giltBronzePaint, MAT_BRASS);
    sg.box(17, 3, ez, 21, 7, ez, P.saffronPaint, MAT_BRASS);
  }
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, pivotWorld, voxelOffset, occ, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupiedBounds(subGrid);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    groundOffsetY: 0,
  });
  const [ox, oy, oz] = voxelOffset;
  const shiftX = (ox + subOcc.cx - occ.cx) * VS;
  const shiftY = (oy + subOcc.minVY - occ.minVY) * VS;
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

function _buildRoomKitBase(idArg = entryId, ctxArg = {}) {
  const effectiveId = typeof idArg === 'string' && idArg.trim() ? idArg : entryId;
  const effectiveCtx = typeof idArg === 'object' && idArg !== null ? idArg : (ctxArg || {});
  const lod = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? 0;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    plinthDarkXZ: orthoPaint('ashlar', 0x4b4a46, 'xz', { blockW: 12, blockD: 12, step: 4 }),
    plinthDarkXY: orthoPaint('ashlar', 0x4b4a46, 'xy', { courseH: 6, blockW: 14, step: 4 }),
    plinthStoneXY: orthoPaint('ashlar', 0x6c6860, 'xy', { courseH: 6, blockW: 14, step: 4 }),
    plinthStoneZY: orthoPaint('ashlar', 0x6c6860, 'zy', { courseH: 6, blockW: 14, step: 4 }),
    plinthWetXZ: orthoPaint('ashlar', 0x3b3d3e, 'xz', { blockW: 10, blockD: 10, step: 4 }),
    stoneTrim: 0xa99e8a,
    stoneTrimXZ: orthoPaint('ashlar', 0xa99e8a, 'xz', { blockW: 10, blockD: 10, step: 4 }),
    mortarJoint: 0x766e60,
    cobbleFloor: orthoPaint('ashlar', 0x948d80, 'xz', { blockW: 10, blockD: 10, step: 4 }),
    wallPrimaryXY: orthoPaint('plaster', 0xeee4cf, 'xy', { step: 4, variance: 0.055 }),
    wallPrimaryZY: orthoPaint('plaster', 0xeee4cf, 'zy', { step: 4, variance: 0.055 }),
    wallUpperXY: orthoPaint('plaster', 0xf0e7d6, 'xy', { step: 4, variance: 0.055 }),
    wallUpperZY: orthoPaint('plaster', 0xf0e7d6, 'zy', { step: 4, variance: 0.055 }),
    wallSecondaryFlat: 0xd9cdb4,
    terracottaTrim: 0xb95a3d,
    terracottaDark: 0x8e3f28,
    roofSlate: orthoPaint('tile', 0x35485e, 'xy', { courseH: 5, blockW: 12, step: 4 }),
    roofSlateAlt: orthoPaint('tile', 0x465d76, 'xy', { courseH: 5, blockW: 12, step: 4 }),
    roofRidge: orthoPaint('tile', 0x263547, 'xy', { step: 4 }),
    timberDarkXY: orthoPaint('timber', 0x4e3524, 'xy', { step: 4 }),
    timberDarkXZ: orthoPaint('timber', 0x4e3524, 'xz', { step: 4 }),
    timberDarkFlat: 0x4e3524,
    timberLightXY: orthoPaint('timber', 0x8a5f3b, 'xy', { step: 4 }),
    timberLightFlat: 0x8a5f3b,
    timberPlank: orthoPaint('timber', 0xa6794d, 'xz', { step: 4 }),
    madderRed: 0xb42f39,
    madderRedPaint: orthoPaint('silk', 0xb42f39, 'xy', { step: 2 }),
    madderStain: orthoPaint('ashlar', 0x6f393c, 'xz', { step: 4 }),
    indigoBlue: 0x22427c,
    indigoBluePaint: orthoPaint('silk', 0x22427c, 'xy', { step: 2 }),
    indigoStain: orthoPaint('ashlar', 0x36435b, 'xz', { step: 4 }),
    saffronGold: 0xdfb24c,
    saffronPaint: orthoPaint('metal', 0xdfb24c, 'xy', { step: 2 }),
    celadonJade: 0x3c8b78,
    vermilionSilk: 0xd4564d,
    vermilionPaint: orthoPaint('silk', 0xd4564d, 'xz', { step: 2 }),
    royalPlum: 0x6b3266,
    ivorySilk: 0xe6dec8, // RGB <= 0xf0!
    ivoryPaint: orthoPaint('silk', 0xe6dec8, 'xz', { step: 2 }),
    shutterIndigo: 0x294c7a,
    shutterMadder: 0x9a3038,
    windowGlow: 0xffd982,
    lanternGlow: 0xffe6a2,
    hearthGlow: 0xff6e2b,
    iron: 0x343a42,
    giltBronze: 0xd6a642,
    giltBronzePaint: orthoPaint('metal', 0xd6a642, 'xy', { step: 2 }),
    copperKettle: orthoPaint('metal', 0xb86d3b, 'xy', { step: 2 }),
    foliage: orthoPaint('fur', 0x3f7640, 'xy', { step: 2 }),
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED CANAL-QUARTER STONE PLINTH & YARD APRON (y = 0..10)
  // =========================================================================
  clampBox(g, 8, 0, 8, 212, 4, 134, P.plinthDarkXY, MAT_STONE);
  clampBox(g, 12, 4, 10, 208, grade, 130, P.plinthStoneXY, MAT_ASHLAR);
  // West & east stepped canal curbs
  clampBox(g, 4, 0, 28, 12, 5, 128, P.plinthDarkXZ, MAT_STONE);
  clampBox(g, 6, 5, 32, 16, 9, 124, P.plinthStoneZY, MAT_ASHLAR);
  clampBox(g, 208, 0, 28, 215, 5, 128, P.plinthDarkXZ, MAT_STONE);
  clampBox(g, 204, 5, 32, 213, 9, 124, P.plinthStoneZY, MAT_ASHLAR);
  // Rear stone dye-yard paving terrace
  clampBox(g, 14, 0, 4, 206, 4, 34, P.plinthDarkXZ, MAT_STONE);
  clampBox(g, 18, 4, 6, 202, grade, 34, P.cobbleFloor, MAT_ASHLAR);
  // Front street portico plinth & broad entry steps reaching z = 145
  clampBox(g, 74, 0, 124, 146, grade, 138, P.plinthStoneXY, MAT_ASHLAR);
  clampBox(g, 84, 0, 139, 136, 7, 141, P.plinthStoneXY, MAT_ASHLAR);
  clampBox(g, 86, 0, 142, 134, 4, 144, P.cobbleFloor, MAT_ASHLAR);
  clampBox(g, 88, 0, 145, 132, 2, 145, P.plinthDarkXY, MAT_STONE);
  // Flanking entry cheek piers with gilded bronze finials
  for (const sx of [78, 138]) {
    clampBox(g, sx, 4, 134, sx + 4, 14, 143, P.stoneTrimXZ, MAT_ASHLAR);
    clampBox(g, sx - 1, 15, 139, sx + 5, 16, 144, P.terracottaTrim, MAT_TILE);
    clampBox(g, sx + 1, 17, 141, sx + 3, 19, 143, P.giltBronze, MAT_BRASS);
  }
  // Carved drainage arches in the plinth skirt
  for (const ax of [34, 58, 162, 186]) {
    g.clearBox(ax - 5, 2, 127, ax + 5, 7, 134);
    clampBox(g, ax - 6, 7, 128, ax + 6, 9, 131, P.stoneTrim, MAT_ASHLAR);
  }
  for (const az of [50, 79, 108]) {
    g.clearBox(6, 2, az - 5, 14, 7, az + 5);
    clampBox(g, 10, 7, az - 6, 14, 9, az + 6, P.stoneTrim, MAT_ASHLAR);
    g.clearBox(206, 2, az - 5, 214, 7, az + 5);
    clampBox(g, 206, 7, az - 6, 210, 9, az + 6, P.stoneTrim, MAT_ASHLAR);
  }

  // =========================================================================
  // 2. MAIN TWO-STORY DYEHOUSE SHELL & WALKABLE INTERIOR FLOORS
  // =========================================================================
  // 1F Perimeter walls (6 vox thick, orthogonal XY vs ZY plaster)
  clampBox(g, a, grade, c, b, FLOOR2_Y - 1, c + 5, P.wallPrimaryXY, MAT_PLASTER);
  clampBox(g, a, grade, d - 5, b, FLOOR2_Y - 1, d, P.wallPrimaryXY, MAT_PLASTER);
  clampBox(g, a, grade, c, a + 5, FLOOR2_Y - 1, d, P.wallPrimaryZY, MAT_PLASTER);
  clampBox(g, b - 5, grade, c, b, FLOOR2_Y - 1, d, P.wallPrimaryZY, MAT_PLASTER);

  // 2F Perimeter walls
  clampBox(g, a, FLOOR2_Y, c, b, plate, c + 5, P.wallUpperXY, MAT_PLASTER);
  clampBox(g, a, FLOOR2_Y, d - 5, b, plate, d, P.wallUpperXY, MAT_PLASTER);
  clampBox(g, a, FLOOR2_Y, c, a + 5, plate, d, P.wallUpperZY, MAT_PLASTER);
  clampBox(g, b - 5, FLOOR2_Y, c, b, plate, d, P.wallUpperZY, MAT_PLASTER);

  // 1F stone-and-slate checker showroom floor (y = 10)
  for (let z = c + 6; z <= d - 6; z += 8) {
    for (let x = a + 6; x <= b - 6; x += 8) {
      const alt = ((Math.floor(x / 8) + Math.floor(z / 8)) & 1) === 0;
      clampBox(g, x, grade, z, Math.min(b - 6, x + 7), grade, Math.min(d - 6, z + 7), alt ? P.cobbleFloor : P.stoneTrimXZ, MAT_ASHLAR);
    }
  }
  // 2F heavy timber floor slab & exposed ceiling beams (y = 58..60)
  clampBox(g, a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y, d - 6, P.timberPlank, MAT_TIMBER);
  for (let bx = a + 20; bx <= b - 20; bx += 22) {
    clampBox(g, bx - 1, FLOOR2_Y - 4, c + 6, bx + 1, FLOOR2_Y - 2, d - 6, P.timberDarkXZ, MAT_TIMBER);
    clampBox(g, bx - 1, plate - 3, c + 6, bx + 1, plate - 1, d - 6, P.timberDarkXZ, MAT_TIMBER);
  }
  // Interior 1F timber colonnade posts
  for (const px of [72, 148]) {
    for (const pz of [64, 96]) {
      clampBox(g, px - 2, grade + 1, pz - 2, px + 2, grade + 3, pz + 2, P.stoneTrim, MAT_ASHLAR);
      clampBox(g, px - 1, grade + 4, pz - 1, px + 1, FLOOR2_Y - 5, pz + 1, P.timberDarkFlat, MAT_TIMBER);
      clampBox(g, px - 2, FLOOR2_Y - 4, pz - 2, px + 2, FLOOR2_Y - 3, pz + 2, P.timberLightFlat, MAT_TIMBER);
    }
  }

  // =========================================================================
  // 3. FOUR-SIDE TRUE 3D ARCHITECTURAL RELIEF (semanticWallFrame, steppedPier, archRing)
  // =========================================================================
  const fFront = semanticWallFrame(g, 'front', d, MAT_ASHLAR);
  const fRear = semanticWallFrame(g, 'rear', c, MAT_ASHLAR);
  const fLeft = semanticWallFrame(g, 'left', a, MAT_ASHLAR);
  const fRight = semanticWallFrame(g, 'right', b, MAT_ASHLAR);

  for (const [stamp, u0, u1, isSide] of [
    [fFront, a, b, false],
    [fRear, a, b, false],
    [fLeft, c, d, true],
    [fRight, c, d, true],
  ]) {
    stamp(u0, grade, 1, u1, grade + 3, 2, isSide ? P.plinthStoneZY : P.plinthStoneXY, MAT_ASHLAR);
    addBeltStringcourse(stamp, u0, u1, grade + 3, P, false);
    stamp(u0, 30, 1, u1, 31, 2, P.stoneTrim, MAT_ASHLAR);
    stamp(u0, 72, 1, u1, 73, 2, P.stoneTrim, MAT_ASHLAR);
    addBeltStringcourse(stamp, u0, u1, 56, P, true);
    addBeltStringcourse(stamp, u0, u1, 99, P, true);
    addCornerQuoins(stamp, u0, 1, grade + 8, plate - 5, P);
    addCornerQuoins(stamp, u1, -1, grade + 8, plate - 5, P);
  }

  // --- FRONT (SOUTH) FACADE ---
  for (const px of [28, 72, 88, 132, 148, 192]) {
    steppedPier(fFront, { center: px, base: grade, spring: 55, half: 3, stone: P.stoneTrim, trim: P.timberDarkFlat });
    steppedPier(fFront, { center: px, base: 61, spring: 98, half: 3, stone: P.timberDarkFlat, trim: P.giltBronze });
  }
  g.clearBox(92, grade + 1, d - 6, 127, 53, d + 6);
  archRing(fFront, {
    center: 110,
    spring: 38,
    radius: 18,
    thickness: 4,
    depth: 5,
    stone: P.stoneTrim,
    joint: P.mortarJoint,
    key: P.madderRed,
  });
  fFront(89, grade + 1, -2, 91, 53, 3, P.stoneTrim, MAT_ASHLAR);
  fFront(128, grade + 1, -2, 130, 53, 3, P.stoneTrim, MAT_ASHLAR);
  // Guild charter & dye price notice plaque beside main portal
  clampBox(g, 81, grade + 14, d + 1, 87, grade + 24, d + 2, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 82, grade + 15, d + 2, 86, grade + 23, d + 2, P.giltBronze, MAT_BRASS);

  addDyehouseWindowBay(g, fFront, 'front', d, 50, 21, 9, 26, P, glassSpecs, P.shutterMadder);
  addDyehouseWindowBay(g, fFront, 'front', d, 170, 21, 9, 26, P, glassSpecs, P.shutterIndigo);
  addDyehouseWindowBay(g, fFront, 'front', d, 50, 68, 9, 24, P, glassSpecs, P.shutterIndigo);
  addDyehouseWindowBay(g, fFront, 'front', d, 170, 68, 9, 24, P, glassSpecs, P.shutterMadder);
  addTimberHalfFraming(fFront, 75, 85, 62, 97, P);
  addTimberHalfFraming(fFront, 135, 145, 62, 97, P);

  // 2F Balcony Doorway
  g.clearBox(94, FLOOR2_Y + 1, d - 6, 125, 94, d + 4);
  fFront(91, FLOOR2_Y + 1, -2, 93, 95, 2, P.timberDarkFlat, MAT_TIMBER);
  fFront(126, FLOOR2_Y + 1, -2, 128, 95, 2, P.timberDarkFlat, MAT_TIMBER);
  fFront(91, 94, -2, 128, 96, 3, P.timberDarkFlat, MAT_TIMBER);

  // --- REAR (NORTH) FACADE ---
  for (const px of [28, 66, 92, 128, 154, 192]) {
    steppedPier(fRear, { center: px, base: grade, spring: 55, half: 3, stone: P.stoneTrim, trim: P.timberDarkFlat });
    steppedPier(fRear, { center: px, base: 61, spring: 98, half: 3, stone: P.timberDarkFlat, trim: P.terracottaTrim });
  }
  g.clearBox(97, grade + 1, c - 6, 122, 51, c + 6);
  archRing(fRear, {
    center: 110,
    spring: 39,
    radius: 13,
    thickness: 3,
    depth: 4,
    stone: P.stoneTrim,
    joint: P.mortarJoint,
    key: P.indigoBlue,
  });
  addDyehouseWindowBay(g, fRear, 'rear', c, 79, 21, 7, 25, P, glassSpecs, P.shutterMadder);
  addDyehouseWindowBay(g, fRear, 'rear', c, 141, 21, 7, 25, P, glassSpecs, P.shutterIndigo);
  addDyehouseWindowBay(g, fRear, 'rear', c, 173, 21, 7, 25, P, glassSpecs, P.shutterMadder);
  addDyehouseWindowBay(g, fRear, 'rear', c, 52, 68, 7, 24, P, glassSpecs, P.shutterMadder);
  addDyehouseWindowBay(g, fRear, 'rear', c, 110, 68, 9, 24, P, glassSpecs, P.shutterIndigo);
  addDyehouseWindowBay(g, fRear, 'rear', c, 168, 68, 8, 24, P, glassSpecs, P.shutterMadder);
  addShuttleReliefPanel(fRear, 79, 68, 6, 22, P, P.madderRed);
  addShuttleReliefPanel(fRear, 141, 68, 6, 22, P, P.indigoBlue);

  // --- LEFT (WEST) FACADE ---
  for (const pz of [42, 66, 92, 116]) {
    steppedPier(fLeft, { center: pz, base: grade, spring: 55, half: 3, stone: P.stoneTrim, trim: P.timberDarkFlat });
    steppedPier(fLeft, { center: pz, base: 61, spring: 98, half: 3, stone: P.timberDarkFlat, trim: P.giltBronze });
  }
  addDyehouseWindowBay(g, fLeft, 'left', a, 54, 21, 6, 25, P, glassSpecs, P.shutterMadder);
  addDyehouseWindowBay(g, fLeft, 'left', a, 104, 21, 6, 25, P, glassSpecs, P.shutterIndigo);
  addShuttleReliefPanel(fLeft, 79, 21, 6, 25, P, P.madderRed);
  addDyehouseWindowBay(g, fLeft, 'left', a, 54, 68, 6, 24, P, glassSpecs, P.shutterIndigo);
  addDyehouseWindowBay(g, fLeft, 'left', a, 79, 68, 6, 24, P, glassSpecs, P.shutterMadder);
  addDyehouseWindowBay(g, fLeft, 'left', a, 104, 68, 6, 24, P, glassSpecs, P.shutterIndigo);

  // --- RIGHT (EAST) FACADE ---
  for (const pz of [42, 66, 92, 116]) {
    steppedPier(fRight, { center: pz, base: grade, spring: 55, half: 3, stone: P.stoneTrim, trim: P.timberDarkFlat });
    steppedPier(fRight, { center: pz, base: 61, spring: 98, half: 3, stone: P.timberDarkFlat, trim: P.giltBronze });
  }
  addDyehouseWindowBay(g, fRight, 'right', b, 54, 21, 6, 25, P, glassSpecs, P.shutterIndigo);
  addDyehouseWindowBay(g, fRight, 'right', b, 104, 21, 6, 25, P, glassSpecs, P.shutterMadder);
  addShuttleReliefPanel(fRight, 79, 21, 6, 25, P, P.indigoBlue);
  addDyehouseWindowBay(g, fRight, 'right', b, 54, 68, 6, 24, P, glassSpecs, P.shutterMadder);
  addDyehouseWindowBay(g, fRight, 'right', b, 79, 68, 6, 24, P, glassSpecs, P.shutterIndigo);
  addDyehouseWindowBay(g, fRight, 'right', b, 104, 68, 6, 24, P, glassSpecs, P.shutterMadder);

  // =========================================================================
  // 4. REAR COVERED DYE-YARD ARCADE & TWIN WATERTIGHT DRY CLOSED-SHELL VATS
  //    (ZERO STATIC WATER VOXELS - CO-EXPORTED fluidContainers + fluidSources)
  // =========================================================================
  for (const cx of [22, 62, 100, 120, 158, 198]) {
    clampBox(g, cx - 2, grade + 1, 7, cx + 2, grade + 5, 11, P.stoneTrim, MAT_ASHLAR);
    clampBox(g, cx - 1, grade + 6, 8, cx + 1, 51, 10, P.timberDarkFlat, MAT_TIMBER);
    for (let s = 0; s < 5; s += 1) {
      clampBox(g, cx - 1, 44 + s, 11 + s, cx + 1, 46 + s, 12 + s, P.timberLightFlat, MAT_TIMBER);
    }
  }
  clampBox(g, 20, 50, 7, 200, 53, 11, P.timberDarkXY, MAT_TIMBER);
  for (const sx of [21, 199]) {
    clampBox(g, sx - 1, 50, 11, sx + 1, 53, c, P.timberDarkFlat, MAT_TIMBER);
  }
  for (let z = 5; z <= c - 1; z += 1) {
    const t = (z - 5) / (c - 6);
    const h = 52 + Math.round(t * 9);
    for (let x = 18; x <= 202; x += 1) {
      const rib = Math.floor(x / 8) % 2 === 0 ? 1 : 0;
      clampBox(g, x, h - 1, z, x, h + rib, z, rib ? P.roofSlate : P.roofSlateAlt, MAT_TILE);
    }
  }
  for (let x = 24; x <= 196; x += 8) {
    clampBox(g, x, 50, 5, x + 1, 51, 10, P.timberDarkFlat, MAT_TIMBER);
  }

  // --- WEST VAT: Watertight DRY Closed-Shell Madder-Red Stone Dye Vat ---
  clampBox(g, 34, 4, 10, 98, 17, 30, P.plinthStoneXY, MAT_ASHLAR);
  clampBox(g, 33, 17, 9, 99, 18, 31, P.stoneTrimXZ, MAT_ASHLAR);
  clampBox(g, 36, 18, 11, 96, 18, 29, P.madderStain, MAT_ASHLAR);
  clampBox(g, 39, 4, 14, 93, 4, 26, P.plinthWetXZ, MAT_STONE);
  g.clearBox(39, 5, 14, 93, 21, 26);
  // Brass drain valve, wall-mounted water fill spout (fluidSource) & stirring pole
  clampBox(g, 65, 12, 8, 67, 14, 10, P.giltBronze, MAT_BRASS);
  clampBox(g, 65, 25, 25, 67, 27, 34, P.giltBronze, MAT_BRASS);
  clampBox(g, 65, 24, 25, 67, 25, 26, P.copperKettle, MAT_METAL);
  clampBox(g, 42, 19, 10, 44, 19, 30, P.timberLightFlat, MAT_TIMBER);
  clampBox(g, 24, grade + 1, 14, 32, grade + 6, 26, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 25, grade + 7, 16, 31, grade + 10, 24, P.madderRedPaint, MAT_SILK);

  // --- EAST VAT: Watertight DRY Closed-Shell Indigo Stone Dye Vat ---
  clampBox(g, 122, 4, 10, 186, 17, 30, P.plinthStoneXY, MAT_ASHLAR);
  clampBox(g, 121, 17, 9, 187, 18, 31, P.stoneTrimXZ, MAT_ASHLAR);
  clampBox(g, 124, 18, 11, 184, 18, 29, P.indigoStain, MAT_ASHLAR);
  clampBox(g, 127, 4, 14, 181, 4, 26, P.plinthWetXZ, MAT_STONE);
  g.clearBox(127, 5, 14, 181, 21, 26);
  clampBox(g, 153, 12, 8, 155, 14, 10, P.giltBronze, MAT_BRASS);
  clampBox(g, 153, 25, 25, 155, 27, 34, P.giltBronze, MAT_BRASS);
  clampBox(g, 153, 24, 25, 155, 25, 26, P.copperKettle, MAT_METAL);
  clampBox(g, 176, 19, 10, 178, 19, 30, P.timberLightFlat, MAT_TIMBER);
  clampBox(g, 188, grade + 1, 14, 196, grade + 6, 26, P.timberDarkFlat, MAT_TIMBER);
  clampBox(g, 189, grade + 7, 16, 195, grade + 10, 24, P.indigoBluePaint, MAT_SILK);

  // =========================================================================
  // 5. STREET PORTICO & 2F CANTILEVERED SILK-DRYING BALCONY + DRYING POLES
  // =========================================================================
  const bx0 = 64;
  const bx1 = 156;
  const bz0 = d + 1;
  const bz1 = 142;

  for (const px of [78, 92, 128, 142]) {
    clampBox(g, px - 2, grade + 1, 134, px + 2, grade + 5, 138, P.stoneTrim, MAT_ASHLAR);
    clampBox(g, px - 1, grade + 6, 135, px + 1, 57, 137, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, px - 2, 54, 134, px + 2, 57, 138, P.timberLightFlat, MAT_TIMBER);
  }
  clampBox(g, 74, 56, 134, 146, 59, 139, P.timberDarkXY, MAT_TIMBER);
  clampBox(g, 74, 58, 139, 146, 59, 140, P.giltBronze, MAT_BRASS);

  // Street portico warm bronze lanterns flanking the kinetic guild signboard
  addStreetLantern(g, 85, 55, 137, P.giltBronze, P.iron, P.lanternGlow);
  addStreetLantern(g, 135, 55, 137, P.giltBronze, P.iron, P.lanternGlow);

  // Diagonal timber corbel brackets supporting cantilevered 2F balcony deck
  for (const kx of [68, 86, 134, 152]) {
    clampBox(g, kx - 1, 38, d + 1, kx + 1, 58, d + 3, P.timberDarkFlat, MAT_TIMBER);
    for (let step = 0; step <= 16; step += 1) {
      const sy = 42 + step;
      const sz = d + 2 + Math.round((step / 16) * 15);
      clampBox(g, kx - 1, sy, sz - 2, kx + 1, sy + 2, sz, P.timberLightFlat, MAT_TIMBER);
    }
    clampBox(g, kx - 1, 57, d + 1, kx + 1, 59, bz1, P.timberDarkFlat, MAT_TIMBER);
  }
  // 2F drying balcony plank deck & balustrade
  clampBox(g, bx0, 58, bz0, bx1, 60, bz1, P.timberPlank, MAT_TIMBER);
  clampBox(g, bx0 - 1, 58, bz1, bx1 + 1, 59, bz1 + 1, P.terracottaTrim, MAT_TILE);
  clampBox(g, bx0 + 1, 61, bz1 - 1, bx1 - 1, 63, bz1, P.timberDarkXY, MAT_TIMBER);
  clampBox(g, bx0 + 1, 72, bz1 - 1, bx1 - 1, 73, bz1, P.timberLightXY, MAT_TIMBER);
  for (let x = bx0 + 4; x <= bx1 - 4; x += 4) {
    clampBox(g, x, 64, bz1 - 1, x + 1, 71, bz1 - 1, P.timberLightFlat, MAT_TIMBER);
  }
  for (const rx of [bx0 + 1, bx1 - 1]) {
    clampBox(g, rx, 61, bz0 + 1, rx, 63, bz1 - 1, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, rx, 72, bz0 + 1, rx, 73, bz1 - 1, P.timberLightFlat, MAT_TIMBER);
    for (let z = bz0 + 3; z <= bz1 - 3; z += 4) {
      clampBox(g, rx, 64, z, rx, 71, z + 1, P.timberLightFlat, MAT_TIMBER);
    }
  }

  // Tall 2F balcony drying frame posts & horizontal outrigger arms
  for (const px of [66, 92, 128, 154]) {
    clampBox(g, px - 1, 61, bz1 - 2, px + 1, 100, bz1, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, px - 1, 95, d + 1, px + 1, 97, 146, P.timberLightFlat, MAT_TIMBER);
    for (let s = 0; s < 5; s += 1) {
      clampBox(g, px - 1, 90 + s, bz1 + s, px + 1, 91 + s, bz1 + s + 1, P.timberDarkFlat, MAT_TIMBER);
    }
  }
  for (const ox of [36, 184]) {
    clampBox(g, ox - 1, 86, d + 1, ox + 1, 96, d + 3, P.timberDarkFlat, MAT_TIMBER);
    for (let s = 0; s <= 10; s += 1) {
      clampBox(g, ox - 1, 86 + s, d + 2 + s, ox + 1, 87 + s, d + 3 + s, P.timberLightFlat, MAT_TIMBER);
    }
    clampBox(g, ox - 1, 95, d + 1, ox + 1, 97, 138, P.timberLightFlat, MAT_TIMBER);
  }
  // Continuous front upper silk-drying poles (outer rank z = 144..145, inner rank z = 135..137)
  clampBox(g, 62, 95, 144, 158, 96, 145, P.timberPlank, MAT_TIMBER);
  clampBox(g, 32, 95, 135, 188, 96, 137, P.timberPlank, MAT_TIMBER);
  for (const ex of [61, 159]) {
    clampBox(g, ex, 95, 144, ex, 96, 145, P.giltBronze, MAT_BRASS);
  }
  for (const ex of [31, 189]) {
    clampBox(g, ex, 95, 135, ex, 96, 137, P.giltBronze, MAT_BRASS);
  }
  // Overhead pulley guide cross-beam supporting the separable kinetic drying rack
  clampBox(g, 84, 98, 139, 136, 99, 141, P.timberDarkXY, MAT_TIMBER);
  clampBox(g, 87, 97, 139, 89, 100, 141, P.giltBronze, MAT_BRASS);
  clampBox(g, 132, 97, 139, 134, 100, 141, P.giltBronze, MAT_BRASS);

  // Rear 2F cantilevered timber drying pole above the dye-yard arcade (z = 22..24, y = 94..95)
  for (const rx of [50, 92, 128, 170]) {
    clampBox(g, rx - 1, 85, c - 3, rx + 1, 95, c - 1, P.timberDarkFlat, MAT_TIMBER);
    for (let s = 0; s <= 9; s += 1) {
      clampBox(g, rx - 1, 85 + s, c - 2 - s, rx + 1, 86 + s, c - 1 - s, P.timberLightFlat, MAT_TIMBER);
    }
    clampBox(g, rx - 1, 94, 21, rx + 1, 95, c - 1, P.timberLightFlat, MAT_TIMBER);
  }
  clampBox(g, 46, 94, 22, 174, 95, 24, P.timberPlank, MAT_TIMBER);

  // =========================================================================
  // 6. INSET EAST STAIRCASE (14 VOX INBOARD), HOLLOW BOILER CHIMNEY & PROPS
  // =========================================================================
  g.clearBox(170, FLOOR2_Y - 2, 48, 188, FLOOR2_Y + 1, 100);
  for (let s = 0; s < 25; s += 1) {
    const sy = FLOOR1_Y + 2 + s * 2;
    const sz = 98 - s * 2;
    clampBox(g, 172, FLOOR1_Y + 1, sz - 1, 187, sy - 1, sz, P.timberDarkXY, MAT_TIMBER);
    clampBox(g, 172, sy, sz - 1, 187, sy, sz, P.timberPlank, MAT_TIMBER);
    clampBox(g, 171, sy + 1, sz, 171, sy + 9, sz, P.timberDarkFlat, MAT_TIMBER);
  }
  clampBox(g, 169, FLOOR2_Y + 1, 48, 170, FLOOR2_Y + 11, 100, P.timberDarkXY, MAT_TIMBER);
  for (let z = 52; z <= 96; z += 6) {
    g.clearBox(169, FLOOR2_Y + 3, z, 170, FLOOR2_Y + 9, z + 3);
  }

  // Rear-west dye-liquor boiling stove & TRUE HOLLOW CHIMNEY FLUE (y = 16..145)
  clampBox(g, 26, grade + 1, 36, 42, 32, 48, P.plinthStoneXY, MAT_STONE);
  g.clearBox(30, grade + 2, 41, 38, 24, 49);
  clampBox(g, 31, grade + 2, 42, 37, grade + 4, 46, P.hearthGlow, MAT_LAMP);
  clampBox(g, 29, 27, 39, 39, 33, 47, P.copperKettle, MAT_METAL);
  g.clearBox(31, 31, 41, 37, 34, 45);
  clampBox(g, 28, 28, 28, 38, 143, 38, P.plinthStoneXY, MAT_ASHLAR);
  clampBox(g, 26, 142, 26, 40, 144, 40, P.terracottaTrim, MAT_TILE);
  clampBox(g, 27, 145, 27, 39, 145, 39, P.stoneTrimXZ, MAT_ASHLAR);
  g.clearBox(31, 16, 31, 35, 147, 35);

  // 1F Showroom brocade display counters & folded silk bolts
  clampBox(g, 38, grade + 1, 76, 66, grade + 10, 88, P.timberDarkXY, MAT_TIMBER);
  clampBox(g, 37, grade + 11, 75, 67, grade + 11, 89, P.timberPlank, MAT_TIMBER);
  clampBox(g, 41, grade + 12, 78, 50, grade + 15, 86, P.madderRedPaint, MAT_SILK);
  clampBox(g, 53, grade + 12, 78, 63, grade + 15, 86, P.saffronPaint, MAT_SILK);
  clampBox(g, 134, grade + 1, 76, 162, grade + 10, 88, P.timberDarkXY, MAT_TIMBER);
  clampBox(g, 133, grade + 11, 75, 163, grade + 11, 89, P.timberPlank, MAT_TIMBER);
  clampBox(g, 137, grade + 12, 78, 147, grade + 15, 86, P.indigoBluePaint, MAT_SILK);
  clampBox(g, 150, grade + 12, 78, 159, grade + 15, 86, P.celadonJade, MAT_SILK);

  // 2F Silk Loft inspection worktable
  clampBox(g, 82, FLOOR2_Y + 1, 68, 138, FLOOR2_Y + 9, 86, P.timberLightXY, MAT_TIMBER);
  g.clearBox(85, FLOOR2_Y + 1, 71, 135, FLOOR2_Y + 7, 83);
  clampBox(g, 88, FLOOR2_Y + 10, 72, 110, FLOOR2_Y + 10, 82, P.vermilionPaint, MAT_SILK);
  clampBox(g, 114, FLOOR2_Y + 10, 72, 132, FLOOR2_Y + 10, 82, P.ivoryPaint, MAT_SILK);

  // =========================================================================
  // 7. SLATE-TILE HIPPED ROOF WITH CLERESTORY STEAM-VENT MONITOR (y = 104..146)
  // =========================================================================
  const over = 8;
  const rx0 = a - over;
  const rx1 = b + over;
  const rz0 = c - over;
  const rz1 = d + over;
  const rcx = (a + b) * 0.5;
  const rcz = (c + d) * 0.5;
  const halfSpanX = (b - a) * 0.5 + over;
  const halfSpanZ = (d - c) * 0.5 + over;
  const roofRise = 28;

  for (let x = rx0 + 4; x <= rx1 - 4; x += 6) {
    clampBox(g, x, plate - 2, rz0 + 1, x + 1, plate - 1, c, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, x, plate - 2, d, x + 1, plate - 1, rz1 - 1, P.timberDarkFlat, MAT_TIMBER);
  }
  for (let z = rz0 + 4; z <= rz1 - 4; z += 6) {
    clampBox(g, rx0 + 1, plate - 2, z, a, plate - 1, z + 1, P.timberDarkFlat, MAT_TIMBER);
    clampBox(g, b, plate - 2, z, rx1 - 1, plate - 1, z + 1, P.timberDarkFlat, MAT_TIMBER);
  }

  for (let z = rz0; z <= rz1; z += 1) {
    for (let x = rx0; x <= rx1; x += 1) {
      if (x >= 28 && x <= 38 && z >= 28 && z <= 38) continue;
      const u = Math.abs(x - rcx) / halfSpanX;
      const v = Math.abs(z - rcz) / halfSpanZ;
      const hipT = Math.max(v, Math.max(0, (u - 0.44) / 0.56));
      if (hipT > 1.02) continue;
      const h = plate + Math.round(roofRise * Math.max(0, 1 - hipT));
      const rib = Math.floor(x / 8) % 2 === 0 && v > 0.08 ? 1 : 0;
      clampBox(g, x, Math.max(plate, h - 2), z, x, h + rib, z, rib ? P.roofSlate : P.roofSlateAlt, MAT_TILE);
    }
  }

  // Dyehouse Clerestory Steam-Vent Monitor along roof spine
  clampBox(g, 72, 126, 70, 148, 136, 88, P.timberDarkXY, MAT_TIMBER);
  g.clearBox(75, 127, 73, 145, 134, 85);
  for (let lx = 78; lx <= 142; lx += 8) {
    clampBox(g, lx, 129, 70, lx + 4, 133, 70, P.timberLightFlat, MAT_TIMBER);
    clampBox(g, lx, 129, 88, lx + 4, 133, 88, P.timberLightFlat, MAT_TIMBER);
  }
  for (let z = 66; z <= 92; z += 1) {
    const v = Math.abs(z - rcz) / 13;
    const h = 136 + Math.round(7 * Math.max(0, 1 - v));
    for (let x = 68; x <= 152; x += 1) {
      const rib = Math.floor(x / 8) % 2 === 0 ? 1 : 0;
      clampBox(g, x, Math.max(136, h - 1), z, x, h + rib, z, rib ? P.roofSlate : P.roofSlateAlt, MAT_TILE);
    }
  }
  clampBox(g, 68, 143, rcz - 1, 152, 144, rcz + 1, P.roofRidge, MAT_TILE);
  clampBox(g, 70, 145, rcz, 150, 145, rcz, P.giltBronzePaint, MAT_BRASS);
  for (const fx of [72, 110, 148]) {
    clampBox(g, fx - 1, 145, rcz - 1, fx + 1, 146, rcz + 1, P.giltBronze, MAT_BRASS);
  }

  // Front eaves canopy roof over 2F balcony drying gallery
  for (let z = 122; z <= 144; z += 1) {
    const t = Math.max(0, (z - 122) / 22);
    const h = 107 - Math.round(t * 7);
    for (let x = 62; x <= 158; x += 1) {
      const rib = Math.floor(x / 8) % 2 === 0 ? 1 : 0;
      clampBox(g, x, h - 1, z, x, h + rib, z, rib ? P.roofSlate : P.roofSlateAlt, MAT_TILE);
    }
  }

  // Street-side terracotta dye-herb planters
  for (const px of [28, 192]) {
    clampBox(g, px - 5, grade + 1, d + 1, px + 5, grade + 5, d + 5, P.terracottaTrim, MAT_TILE);
    clampBox(g, px - 4, grade + 6, d + 2, px + 4, grade + 10, d + 4, P.foliage, MAT_FOLIAGE);
    clampBox(g, px - 2, grade + 9, d + 4, px + 2, grade + 11, d + 5, px < 100 ? P.madderRed : P.indigoBlue, MAT_FOLIAGE);
  }

  // Re-assert clear portals, dry hollow dye vats, and hollow chimney flue
  g.clearBox(92, grade + 1, d - 6, 127, 53, d + 6);
  g.clearBox(97, grade + 1, c - 6, 122, 51, c + 6);
  g.clearBox(94, FLOOR2_Y + 1, d - 6, 125, 94, d + 4);
  g.clearBox(39, 5, 14, 93, 21, 26);
  g.clearBox(127, 5, 14, 181, 21, 26);
  g.clearBox(31, 16, 31, 35, 147, 35);

  // =========================================================================
  // 8. CRISP HANGING DYED SILK BOLTS (kind: 'bunting', 1x1x1 BRASS COLLARS, 0.00 GAP)
  // =========================================================================
  const addDryingSilkBolt = (cx, rodY, barOuterZ, sign, hVox, tint, amp) => {
    const wVox = 10; // multiple of 5 -> t = +/-0.4 lands on exact integer +/-4 vox
    for (const du of [-4, 0, 4]) {
      g.set(cx + du, rodY, barOuterZ, P.giltBronze, MAT_BRASS);
    }
    const zPos = barOuterZ + (sign > 0 ? 1.05 : 0.05);
    clothSpecs.push({
      kind: 'bunting',
      pos: [cx + 0.5, rodY - hVox * 0.5, zPos],
      size: [r4(wVox * VS), r4(hVox * VS)],
      rotation: [0, sign > 0 ? 0 : Math.PI, 0],
      tint,
      pin: 'top',
      amplitude: amp,
    });
  };

  // Front outer 2F drying pole (rodY = 95, barOuterZ = 145)
  for (const bolt of [
    { x: 75, tint: P.madderRed, h: 26 },
    { x: 88, tint: P.saffronGold, h: 24 },
    { x: 103, tint: P.ivorySilk, h: 25 },
    { x: 117, tint: P.vermilionSilk, h: 26 },
    { x: 132, tint: P.indigoBlue, h: 27 },
    { x: 145, tint: P.celadonJade, h: 24 },
  ]) {
    addDryingSilkBolt(bolt.x, 95, 145, 1, bolt.h, bolt.tint, 0.065);
  }
  // Front inner wing 2F drying poles (rodY = 95, barOuterZ = 137)
  for (const bolt of [
    { x: 43, tint: P.madderRed, h: 24 },
    { x: 55, tint: P.royalPlum, h: 22 },
    { x: 165, tint: P.saffronGold, h: 22 },
    { x: 177, tint: P.indigoBlue, h: 24 },
  ]) {
    addDryingSilkBolt(bolt.x, 95, 137, 1, bolt.h, bolt.tint, 0.058);
  }
  // Rear 2F drying pole overlooking the twin dry dye vats (rodY = 94, barOuterZ = 22)
  for (const bolt of [
    { x: 60, tint: P.madderRed, h: 25 },
    { x: 78, tint: P.vermilionSilk, h: 23 },
    { x: 142, tint: P.indigoBlue, h: 25 },
    { x: 160, tint: P.celadonJade, h: 23 },
  ]) {
    addDryingSilkBolt(bolt.x, 94, 22, -1, bolt.h, bolt.tint, 0.06);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });

  // =========================================================================
  // 9. LOCAL WORLD-SPACE MAPPING, SINGLE inspectGrid & SEPARABLE KINETIC CHILDREN
  // =========================================================================
  const occ = measureOccupiedBounds(g);
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - occ.cx) * VS),
      r4((y - occ.minVY) * VS),
      r4((z - occ.cz) * VS),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
      const rotY = gs.face === 'front' ? 0 : (gs.face === 'rear' ? Math.PI : (gs.face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5));
      return Object.freeze({
        position: local(vx, gs.v, vz),
        rotation: Object.freeze([0, r4(rotY), 0]),
        size: Object.freeze(gs.size),
        tint: gs.tint,
      });
    }),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) =>
      Object.freeze({
        kind: cs.kind,
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        rotation: Object.freeze((cs.rotation || [0, 0, 0]).map((v) => r4(v))),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: r3(idx * 0.73),
      }),
    ),
  );

  effectiveCtx.inspectGrid?.(g, 'root');
  const handle = finish(effectiveId, g, { ...effectiveCtx, lodLevel: lod, inspectGrid: undefined }, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    clothParts,
    kineticParts,
    fluidContainers,
    fluidSources,
    groundOffsetY: 0,
  });

  // Attach 2 separable canonical-material kinetic child groups with exact integer voxel offsets
  attachKineticChild(handle, RACK_NODE, buildDryingRackSubGrid(P), RACK_PIVOT, [79, 89, 138], occ, { ...effectiveCtx, lodLevel: lod });
  attachKineticChild(handle, SIGN_NODE, buildSwingSignSubGrid(P), SIGN_PIVOT, [91, 45, 137], occ, { ...effectiveCtx, lodLevel: lod });

  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;
  handle.fluidContainers = fluidContainers;
  handle.fluidSources = fluidSources;
  handle.groundOffsetY = 0;
  if (handle.object3D && typeof handle.object3D === 'object') {
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }
  return handle;
}

export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [13.25, 9.1875, 9.0], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-2.859, 0.625, 0], yaw: 0, sizeM: [1.8, 1.8, 0.4], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_plan_primary_f0_f1', kind: 'stair', at: [4.0, 0.625, 0.4], yaw: 0, sizeM: [1.0, 3.125, 4.25], options: ['stair_plan_primary_f0_f1_flight'] },
  ],
  variants: [
    { id: 'stair_plan_primary_f0_f1_flight', kind: 'stair', widthM: 1.0, points: [[0, 0, 1.5], [0, 3.125, -1.5]] },
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'ground_silk_showroom', floorId: 0, kind: 'hall', x: 0, z: 0.4, hx: 5.2, hz: 2.4, floorY: 0.625, ceiling: 3.0 },
        { roomId: 'rear_dyeyard_arcade', floorId: 0, kind: 'workshop', x: 0, z: -3.2, hx: 5.4, hz: 1.0, floorY: 0.625, ceiling: 2.8 },
        { roomId: 'second_dye_loft_gallery', floorId: 1, kind: 'workshop', x: 0, z: 0.4, hx: 5.2, hz: 2.4, floorY: 3.75, ceiling: 2.75 },
      ],
      connectors: [
        { id: 'stair_plan_primary_f0_f1', kind: 'stair', from: 'ground_silk_showroom', to: 'second_dye_loft_gallery' },
        { id: 'door_showroom_dyeyard', kind: 'door', from: 'ground_silk_showroom', to: 'rear_dyeyard_arcade', points: [[0, 0.625, -1.8], [0, 0.625, -2.5]] },
      ],
      targets: [
        { id: 'target_ground_silk_showroom', kind: 'room', at: [0, 0.625, 0.4] },
        { id: 'target_rear_dyeyard_arcade', kind: 'room', at: [0, 0.625, -3.2] },
        { id: 'target_second_dye_loft_gallery', kind: 'room', at: [0, 3.75, 0.4] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'ground_silk_showroom' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'ground_silk_showroom', floorId: 0, kind: 'hall', x: -0.25, z: 0.4, hx: 5.0, hz: 2.4, floorY: 0.625, ceiling: 3.0 },
        { roomId: 'rear_dyeyard_arcade', floorId: 0, kind: 'workshop', x: 0, z: -3.2, hx: 5.4, hz: 1.0, floorY: 0.625, ceiling: 2.8 },
        { roomId: 'second_dye_loft_gallery', floorId: 1, kind: 'workshop', x: 0, z: 0.4, hx: 5.2, hz: 2.4, floorY: 3.75, ceiling: 2.75 },
      ],
      connectors: [
        { id: 'stair_plan_primary_f0_f1', kind: 'stair', from: 'ground_silk_showroom', to: 'second_dye_loft_gallery' },
        { id: 'door_showroom_dyeyard_alt', kind: 'door', from: 'ground_silk_showroom', to: 'rear_dyeyard_arcade', points: [[0, 0.625, -1.8], [0, 0.625, -2.5]] },
      ],
      targets: [
        { id: 'target_ground_silk_showroom', kind: 'room', at: [-0.25, 0.625, 0.4] },
        { id: 'target_rear_dyeyard_arcade', kind: 'room', at: [0, 0.625, -3.2] },
        { id: 'target_second_dye_loft_gallery', kind: 'room', at: [0, 3.75, 0.4] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'ground_silk_showroom' }],
    },
    { id: 'trim_standard', kind: 'wall', material: 'stone' },
    { id: 'trim_weathered', kind: 'wall', material: 'ashlar' },
  ],
};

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
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.atomicSpec = atomicSpec;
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
