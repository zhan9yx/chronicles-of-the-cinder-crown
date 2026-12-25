/**
 * @file src/content/packs/cultures/kingdom_morningstar/la31_ms_bld_abbey_meadery_cloister.js
 * Unified Single Gold Version (Batch L2-Arch #41) — Kingdom Morningstar Monastic Landmark:
 * `c3_ms_bld_abbey_meadery_cloister` (金穗修道院蜂蜜酿酒回廊坊 / Golden-Ear Abbey Meadery Cloister).
 *
 * Craft & Engineering Guarantees (`0.0625m` Teardown/SoD Parity):
 * - Zero `matte_voxel` (ID 29): 100% canonical semantic materials (`stone`, `ashlar`, `plaster`,
 *   `tile`, `timber`, `endgrain`, `forged_metal`, `iron`, `brass`, `foliage`, `soil`, `fabric`,
 *   `emissive_lamp`).
 * - Orthogonal face-tangent painters (`plane: 'xy'|'zy'|'xz'`) across dressed Morningstar warm
 *   limestone ashlar, weathered plinth sockle, crimson-terracotta pitched roofs, patinated copper
 *   ventilation cupola, oak mead casks, and organic herb-and-moss cloister garth beds.
 * - Slope-ready grounded limestone foundation skirt (`GRADE = 16`, `ORIGIN_Y = -1.0m`), single-shift
 *   `handle.bounds` guard, and proper 2-arg `_buildRoomKitBase(idArg, ctx)` LOD1 downsampling.
 * - Walkable monastic compound: South arched gatehouse portal (`2.0m x 2.875m`), East/West vaulted
 *   cloister arcades lined with oak mead casks, 100% dry closed-shell octagonal limestone bottle-washing
 *   cistern (`fluidContainers`, 0 baked water voxels), 2-story North Abbey Nave with 17-step oak
 *   staircase (`1F -> 2F`), NE burnished-copper honey-boiling kettle hearth with continuous unobstructed
 *   vertical hollow chimney flue, and monumental stained-glass Morningstar rose window.
 * - Zero occluded glazing (`plane + 0.5 + sign * -3.0` on all lancet windows and inscribed circular
 *   rose window), zero floating/shifted/dropped cloth (`clothParts` with RGB <= `0xf0`, `1x1x1` brass
 *   pin voxels at `t = -0.4, 0, +0.4` on crossbars projected to `d = +5` outside `steppedPier`).
 * - One separable canonical-material kinetic submesh (`abbey_honeycomb_sign`, `mode: 'oscillate'`)
 *   registered with exact dual-target voxel offsets.
 * - Reconciled 12-socket union (`la31 + p3b`), `storageProfile.slots === 12`, `roomKit`, and frozen
 *   10-field `frontageSpec` exposed on all 5 canonical sites.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c3_ms_bld_abbey_meadery_cloister';
export const entryId = id;

const VS = 1 / 16; // 0.0625m architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.0m limestone foundation skirt -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);
const GROUND_Y = GRADE;

const W = 192;
const H = 188;
const D = 176;

const CX = 96;
const DECK_Y = 22;
const F2_FLOOR_Y = 74;
const NAVE_EAVES_Y = 118;
const CLOISTER_EAVES_Y = 66;

// Occupied envelope X = 11..181 (171 vox = 10.6875m, cx = 96.5), Z = 12..168 (157 vox = 9.8125m, cz = 90.5)
const REF_CX = 96.5;
const REF_CZ = 90.5;
const r3 = (n) => +n.toFixed(3);
const r4 = (n) => +n.toFixed(4);
const toWorldX = (vx) => r4((vx - REF_CX) * VS);
const toWorldY = (vy) => r4((vy - GRADE) * VS);
const toWorldZ = (vz) => r4((vz - REF_CZ) * VS);

// North Abbey Meadery Nave (X: 16..176, Z: 20..76)
const NV_X0 = 16;
const NV_X1 = 176;
const NV_Z0 = 20;
const NV_Z1 = 76;
const NV_CZ = 48;

// Cloister Compound Bounds (X: 16..176, Z: 76..156)
const CL_Z1 = 156;
const WC_X1 = 44;
const EC_X0 = 148;

// Central Dry-Carved Octagonal Cistern Basin (Courtyard Garth)
const BASIN_CX = 96;
const BASIN_CZ = 114;
const BASIN_FLOOR_Y = 23;
const BASIN_RIM_Y = 32;
const BASIN_INNER_R = 11;

// Northeast Copper Kettle Hearth & Continuous Hollow-Flue Stone Chimney
const CHIM_X0 = 144;
const CHIM_X1 = 160;
const CHIM_Z0 = 12;
const CHIM_Z1 = 28;
const CHIM_TOP_Y = 176;
const FLUE_X0 = 149;
const FLUE_X1 = 155;
const FLUE_Z0 = 17;
const FLUE_Z1 = 23;

// Separable canonical-material kinetic submesh (`abbey_honeycomb_sign`)
const SIGN_NODE = 'abbey_honeycomb_sign';
const SIGN_VX = 118; // East of South gatehouse portal (80..112), West of East banner pier (130)
const SIGN_BRACKET_Y = 58;
const SIGN_VZ = CL_Z1 + 6; // 162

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
const MAT_FOLIAGE = 'foliage';
const MAT_SOIL = 'soil';
const MAT_FABRIC = 'fabric';
const MAT_LAMP = 'emissive_lamp';

const PAL = Object.freeze({
  limestone: 0xd8ccb8,
  limestoneLight: 0xe4dac9,
  limestoneWarm: 0xcabca6,
  quoinWarm: 0x9e9584,
  mortarDeep: 0x7c7467,
  plinthDark: 0x665e54,
  terracottaRoof: 0x9c4034,
  terracottaDark: 0x823228,
  oakBarrel: 0x7d5432,
  oakLight: 0x996b42,
  oakDark: 0x4e3320,
  forgedIron: 0x2e3138,
  copperKettle: 0xc2703a,
  copperPatina: 0x568478,
  honeyGold: 0xd8a838, // RGB <= 0xf0
  gildedBrass: 0xc79634,
  herbSoil: 0x5a4634,
  herbMoss: 0x4e7c3e,
  herbBright: 0x68964e,
  herbSage: 0x7c9c64,
  herbBloom: 0xd6a648,
  bannerCrimson: 0xa63434, // RGB <= 0xf0
  emberGlow: 0xff7a28,
  lanternGlow: 0xffd97d,
});

const WATER_BASIN_SPEC = Object.freeze({
  id: 'abbey_meadery_cistern_basin',
  kind: 'monastic_brewing_cistern',
  dryCarved: true,
  floorY: toWorldY(BASIN_FLOOR_Y),
  rimY: toWorldY(BASIN_RIM_Y),
  waterLevelY: toWorldY(BASIN_RIM_Y - 3),
  bounds: Object.freeze({
    minX: toWorldX(BASIN_CX - BASIN_INNER_R),
    maxX: toWorldX(BASIN_CX + BASIN_INNER_R),
    minY: toWorldY(BASIN_FLOOR_Y),
    maxY: toWorldY(BASIN_RIM_Y),
    minZ: toWorldZ(BASIN_CZ - BASIN_INNER_R),
    maxZ: toWorldZ(BASIN_CZ + BASIN_INNER_R),
  }),
  inlet: Object.freeze({
    x: toWorldX(BASIN_CX),
    y: toWorldY(39),
    z: toWorldZ(BASIN_CZ),
    source: 'central_limestone_well_copper_spout',
  }),
  outlet: Object.freeze({
    x: toWorldX(BASIN_CX + BASIN_INNER_R),
    y: toWorldY(BASIN_FLOOR_Y + 1),
    z: toWorldZ(BASIN_CZ),
    target: 'cloister_garth_stone_runnel',
  }),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'c3_ms_bld_abbey_meadery_cloister_basin',
    kind: 'monastic_brewing_cistern',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 789,
    spillRimY: toWorldY(BASIN_RIM_Y),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'c3_ms_bld_abbey_meadery_cloister_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: toWorldX(BASIN_CX), y: toWorldY(BASIN_RIM_Y), z: toWorldZ(BASIN_CZ) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.65,
      }),
      Object.freeze({
        id: 'abbey_meadery_cistern_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: toWorldX(BASIN_CX), y: toWorldY(39), z: toWorldZ(BASIN_CZ) }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.08,
      }),
      Object.freeze({
        id: 'abbey_meadery_cistern_outlet',
        kind: 'outlet',
        localPos: Object.freeze({ x: toWorldX(BASIN_CX + BASIN_INNER_R), y: toWorldY(BASIN_FLOOR_Y + 1), z: toWorldZ(BASIN_CZ) }),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: 0.08,
      }),
    ]),
  }),
]);

const KETTLE_HEARTH_SPEC = Object.freeze({
  id: 'abbey_kettle_hearth',
  roomId: 'abbey_brewhouse_nave_1f',
  kind: 'copper_mead_boiling_hearth',
  firebox: Object.freeze({
    x: toWorldX(152),
    y: toWorldY(DECK_Y + 4),
    z: toWorldZ(25),
    minX: toWorldX(145),
    maxX: toWorldX(159),
    minY: toWorldY(DECK_Y + 1),
    maxY: toWorldY(DECK_Y + 16),
    minZ: toWorldZ(19),
    maxZ: toWorldZ(34),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toWorldX(FLUE_X0),
    maxX: toWorldX(FLUE_X1),
    minZ: toWorldZ(FLUE_Z0),
    maxZ: toWorldZ(FLUE_Z1),
    bottomY: toWorldY(DECK_Y + 6),
    topY: toWorldY(CHIM_TOP_Y + 1),
  }),
  chimneyCapY: toWorldY(CHIM_TOP_Y),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toWorldX(SIGN_VX + 0.5), toWorldY(SIGN_BRACKET_Y - 1), toWorldZ(SIGN_VZ + 0.5)]),
    amplitude: 0.10,
    speed: 0.65,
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
  if (opts.label) rec.label = opts.label;
  if (opts.part) rec.part = opts.part;
  return Object.freeze(rec);
}

const GATE_X = toWorldX(CX);
const GATE_Z = toWorldZ(CL_Z1);

// Reconciled 12-socket union (`la31` 6 + `p3b` 6) with strict AtomicSpec socket-to-port `part` symmetry
export const interactionSockets = Object.freeze([
  makeSocket('sock_main_threshold_door', [GATE_X, toWorldY(DECK_Y), toWorldZ(CL_Z1 + 14)], [GATE_X, toWorldY(DECK_Y), GATE_Z], [GATE_X, toWorldY(DECK_Y), toWorldZ(CL_Z1 + 14)], { kind: 'door', yaw: 0, exitYaw: 3.1416 }),
  makeSocket('sock_primary_work_station', [toWorldX(136), toWorldY(DECK_Y), toWorldZ(44)], [toWorldX(148), toWorldY(DECK_Y), toWorldZ(36)], [toWorldX(136), toWorldY(DECK_Y), toWorldZ(44)], { kind: 'station', yaw: 3.1416, exitYaw: 6.2832 }),
  makeSocket('sock_service_counter', [toWorldX(134), toWorldY(DECK_Y), toWorldZ(108)], [toWorldX(152), toWorldY(DECK_Y), toWorldZ(108)], [toWorldX(134), toWorldY(DECK_Y), toWorldZ(108)], { kind: 'counter', yaw: 3.1416, exitYaw: 6.2832 }),
  makeSocket('sock_supply_storage_chest', [toWorldX(56), toWorldY(DECK_Y), toWorldZ(56)], [toWorldX(56), toWorldY(DECK_Y), toWorldZ(46)], [toWorldX(56), toWorldY(DECK_Y), toWorldZ(56)], { kind: 'storage', yaw: 3.1416, exitYaw: 6.2832 }),
  makeSocket('sock_hearth_lantern_light', [toWorldX(144), toWorldY(DECK_Y + 18), toWorldZ(38)], [toWorldX(152), toWorldY(DECK_Y + 18), toWorldZ(28)], [toWorldX(144), toWorldY(DECK_Y + 18), toWorldZ(38)], { kind: 'light', yaw: 0, exitYaw: 3.1416 }),
  makeSocket('sock_basin_water_draw', [toWorldX(BASIN_CX), toWorldY(BASIN_RIM_Y), toWorldZ(BASIN_CZ + 18)], [toWorldX(BASIN_CX), toWorldY(BASIN_RIM_Y), toWorldZ(BASIN_CZ + 12)], [toWorldX(BASIN_CX), toWorldY(BASIN_RIM_Y), toWorldZ(BASIN_CZ + 18)], { kind: 'water', yaw: 3.1416, exitYaw: 6.2832 }),
  makeSocket('sock_abbey_gatehouse_portal', [GATE_X, toWorldY(DECK_Y), toWorldZ(CL_Z1 + 12)], [GATE_X, toWorldY(DECK_Y), GATE_Z], [GATE_X, toWorldY(DECK_Y), toWorldZ(CL_Z1 - 10)], { kind: 'door_entry', label: '修院南门楼白石拱门', yaw: 3.1416, exitYaw: 0 }),
  makeSocket('sock_abbey_kettle_brewing', [toWorldX(138), toWorldY(DECK_Y), toWorldZ(42)], [toWorldX(152), toWorldY(DECK_Y + 12), toWorldZ(35)], [toWorldX(134), toWorldY(DECK_Y), toWorldZ(46)], { kind: 'workstation', label: '东北紫铜煮蜜酿酒釜', yaw: 1.5708, exitYaw: -1.5708 }),
  makeSocket('sock_abbey_cistern_water', [toWorldX(BASIN_CX), toWorldY(DECK_Y), toWorldZ(BASIN_CZ + 18)], [toWorldX(BASIN_CX), toWorldY(BASIN_RIM_Y), toWorldZ(BASIN_CZ + 12)], [toWorldX(BASIN_CX), toWorldY(DECK_Y), toWorldZ(BASIN_CZ + 22)], { kind: 'water_trough', label: '回廊中庭八角石砌洗瓶池', yaw: 3.1416, exitYaw: 0 }),
  makeSocket('sock_abbey_kettle_hearth', [toWorldX(138), toWorldY(DECK_Y), toWorldZ(38)], [toWorldX(152), toWorldY(DECK_Y + 8), toWorldZ(32)], [toWorldX(134), toWorldY(DECK_Y), toWorldZ(42)], { kind: 'hearth_light', label: '酿酒厅红铜灶膛炉火', yaw: 1.5708, exitYaw: -1.5708 }),
  makeSocket('sock_abbey_vintage_ledger', [toWorldX(128), toWorldY(F2_FLOOR_Y + 2), toWorldZ(56)], [toWorldX(128), toWorldY(F2_FLOOR_Y + 14), toWorldZ(46)], [toWorldX(128), toWorldY(F2_FLOOR_Y + 2), toWorldZ(60)], { kind: 'text_lectern', label: '二层晨星年份蜜酒抄录台', yaw: 3.1416, exitYaw: 0 }),
  makeSocket('sock_abbey_sign_control', [toWorldX(SIGN_VX), toWorldY(DECK_Y), toWorldZ(SIGN_VZ + 10)], [toWorldX(SIGN_VX), toWorldY(SIGN_BRACKET_Y - 8), toWorldZ(SIGN_VZ)], [toWorldX(SIGN_VX), toWorldY(DECK_Y), toWorldZ(SIGN_VZ + 14)], { kind: 'mechanism_control', label: '门楼金穗蜂巢锻铁挂牌', part: SIGN_NODE, yaw: 3.1416, exitYaw: 0 }),
]);

export const furnishingMeta = Object.freeze({
  entryId,
  category: 'monastic_abbey_meadery',
  storageProfile: Object.freeze({
    kind: 'abbey_mead_cask_cellar',
    slots: 12,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([GATE_X, toWorldY(DECK_Y), GATE_Z]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([toWorldX(148), toWorldY(DECK_Y), toWorldZ(36)]), domain: 'brewing' }),
    Object.freeze({ id: 'service_counter', kind: 'counter', socket: 'sock_service_counter', at: Object.freeze([toWorldX(152), toWorldY(DECK_Y), toWorldZ(108)]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([toWorldX(56), toWorldY(DECK_Y), toWorldZ(46)]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([toWorldX(152), toWorldY(DECK_Y + 18), toWorldZ(28)]) }),
    Object.freeze({ id: 'basin_water_draw', kind: 'water', socket: 'sock_basin_water_draw', at: Object.freeze([toWorldX(BASIN_CX), toWorldY(BASIN_RIM_Y), toWorldZ(BASIN_CZ + 12)]) }),
    Object.freeze({ id: 'abbey_gatehouse_portal', kind: 'door', socket: 'sock_abbey_gatehouse_portal', at: Object.freeze([GATE_X, toWorldY(DECK_Y), GATE_Z]) }),
    Object.freeze({ id: 'abbey_kettle_brewing', kind: 'station', domain: 'brewing', socket: 'sock_abbey_kettle_brewing', at: Object.freeze([toWorldX(152), toWorldY(DECK_Y + 12), toWorldZ(35)]) }),
    Object.freeze({ id: 'abbey_cistern_water', kind: 'water', socket: 'sock_abbey_cistern_water', at: Object.freeze([toWorldX(BASIN_CX), toWorldY(BASIN_RIM_Y), toWorldZ(BASIN_CZ)]) }),
    Object.freeze({ id: 'abbey_kettle_hearth', kind: 'light', socket: 'sock_abbey_kettle_hearth', at: Object.freeze([toWorldX(152), toWorldY(DECK_Y + 8), toWorldZ(32)]) }),
    Object.freeze({ id: 'abbey_vintage_ledger', kind: 'text', socket: 'sock_abbey_vintage_ledger', at: Object.freeze([toWorldX(128), toWorldY(F2_FLOOR_Y + 14), toWorldZ(46)]) }),
    Object.freeze({ id: 'abbey_sign_control', kind: 'control', node: SIGN_NODE, socket: 'sock_abbey_sign_control', at: Object.freeze([toWorldX(SIGN_VX + 0.5), toWorldY(SIGN_BRACKET_Y - 1), toWorldZ(SIGN_VZ + 0.5)]) }),
  ]),
});

export const facadePlan = Object.freeze({
  a: NV_X0,
  b: NV_X1,
  c: NV_Z0,
  d: CL_Z1,
  mid: CX,
  grade: GRADE,
  plate: NAVE_EAVES_Y,
  stories: 2,
  floors: 2,
  style: 'morningstar_abbey_limestone_terracotta_cloister',
  primaryEntrance: 'south',
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.6875,
  depthM: 9.8125,
  storeyHeightsM: Object.freeze([r3((F2_FLOOR_Y - DECK_Y) * VS), r3((NAVE_EAVES_Y - F2_FLOOR_Y) * VS)]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.875,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'south_abbey_gatehouse_portal_and_cloister_wing_facade',
      planeCoordM: 4.9063,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.6875,
      flushFace: false,
      cornerType: 'morningstar_gothic_stepped_limestone_buttress',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'north_nave_lancet_buttress_and_brewhouse_chimney_facade',
      planeCoordM: -4.9063,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.6875,
      flushFace: false,
      cornerType: 'morningstar_gothic_stepped_limestone_buttress',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_cloister_arcade_and_nave_gable_elevation',
      planeCoordM: -5.3438,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.8125,
      flushFace: false,
      cornerType: 'morningstar_gothic_stepped_limestone_buttress',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_cask_arcade_and_brewhouse_elevation',
      planeCoordM: 5.3438,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.8125,
      flushFace: false,
      cornerType: 'morningstar_gothic_stepped_limestone_buttress',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_abbey_gatehouse_portal',
      portId: 'abbey_gatehouse_portal',
      role: 'south_gatehouse_portal',
      at: Object.freeze([GATE_X, toWorldY(DECK_Y), GATE_Z]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.0,
      clearHeightM: 2.875,
      thresholdY: toWorldY(DECK_Y),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_morningstar_abbey_meadery_cloister',
      minX: -5.3438,
      maxX: 5.3438,
      minZ: -4.9063,
      maxZ: 4.9063,
      baseY: ORIGIN_Y,
      topY: toWorldY(DECK_Y),
      profile: 'monastic_warm_limestone_terrace_caisson',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'warm_morningstar_limestone_ashlar_cloister',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_morningstar_limestone_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0, 3.625]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'upper_abbey_nave_dressed_limestone',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_morningstar_dressed_limestone',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([3.625, 6.375]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_gatehouse_lantern_west',
      kind: 'forged_iron_abbey_wall_lantern',
      at: Object.freeze([toWorldX(CX - 20), toWorldY(49), toWorldZ(CL_Z1 + 3)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.0625,
    }),
    Object.freeze({
      id: 'fix_gatehouse_lantern_east',
      kind: 'forged_iron_abbey_wall_lantern',
      at: Object.freeze([toWorldX(CX + 20), toWorldY(49), toWorldZ(CL_Z1 + 3)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.0625,
    }),
    Object.freeze({
      id: 'fix_abbey_honeycomb_sign',
      kind: 'hanging_forged_iron_honeycomb_crest',
      at: Object.freeze([toWorldX(SIGN_VX), toWorldY(SIGN_BRACKET_Y - 8), toWorldZ(SIGN_VZ)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.125,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '金穗修道院蜂蜜酿酒回廊坊',
  nameEn: 'Golden-Ear Abbey Meadery Cloister',
  category: 'building',
  buildingRole: 'courtyard_compound',
  polityId: 'kingdom_morningstar',
  lore: '围合式暖白灰岩修道院酿酒坊，中庭设干雕八角洗瓶石池与药草苔坪，拱廊下成排橡木蜂蜜酒桶与后殿绛红陶瓦坡顶、紫铜穹顶灯楼及空心石烟囱相映。',
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: NAVE_EAVES_Y,
  span: Object.freeze([171, 187, 157]),
  minY: ORIGIN_Y,
  groundOffsetY: 0,
  stories: 2,
  storyHeightsMeters: Object.freeze([3.25, 2.75]),
  doorClearWidthM: 2.0,
  doorClearHeightM: 2.875,
  footprintMeters: Object.freeze({ width: 10.6875, depth: 9.8125 }),
  waterBasin: WATER_BASIN_SPEC,
  fluidContainers,
  frontageSpec,
  palette: PAL,
  tags: Object.freeze(['kingdom_morningstar', 'abbey_meadery', 'cloister_compound', 'dry_fluid_container']),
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
  walkable: true,
  interiorMode: 'procedural',
  stories: 2,
  floors: Object.freeze([toWorldY(DECK_Y), toWorldY(F2_FLOOR_Y + 2)]),
  storyHeightsMeters: Object.freeze([3.25, 2.75]),
  plan: Object.freeze({
    a: NV_X0,
    b: NV_X1,
    c: NV_Z0,
    d: CL_Z1,
    mid: CX,
    grade: GRADE,
    plate: NAVE_EAVES_Y,
    entryDoor: Object.freeze({
      face: 'south',
      centerX: GATE_X,
      floorY: toWorldY(DECK_Y),
      clearWidthM: 2.0,
      clearHeightM: 2.875,
    }),
    staircase: Object.freeze({
      fromFloor: 1,
      toFloor: 2,
      minX: toWorldX(27),
      maxX: toWorldX(39),
      minZ: toWorldZ(28),
      maxZ: toWorldZ(68),
      riseMeters: 3.25,
    }),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'abbey_cloister_garth',
      name: '修道院药草中庭与拱廊',
      floor: 1,
      floorY: toWorldY(DECK_Y),
      ceilingY: toWorldY(CLOISTER_EAVES_Y),
      bounds: Object.freeze({
        minX: toWorldX(22),
        maxX: toWorldX(170),
        minY: toWorldY(DECK_Y),
        maxY: toWorldY(CLOISTER_EAVES_Y),
        minZ: toWorldZ(NV_Z1),
        maxZ: toWorldZ(CL_Z1 - 6),
      }),
    }),
    Object.freeze({
      id: 'abbey_brewhouse_nave_1f',
      name: '一楼蜂蜜酿酒主殿',
      floor: 1,
      floorY: toWorldY(DECK_Y),
      ceilingY: toWorldY(F2_FLOOR_Y),
      bounds: Object.freeze({
        minX: toWorldX(NV_X0 + 5),
        maxX: toWorldX(NV_X1 - 5),
        minY: toWorldY(DECK_Y),
        maxY: toWorldY(F2_FLOOR_Y),
        minZ: toWorldZ(NV_Z0 + 5),
        maxZ: toWorldZ(NV_Z1 - 5),
      }),
    }),
    Object.freeze({
      id: 'abbey_honey_loft_2f',
      name: '二楼蜂蜡储藏与花窗阁楼',
      floor: 2,
      floorY: toWorldY(F2_FLOOR_Y + 2),
      ceilingY: toWorldY(NAVE_EAVES_Y),
      bounds: Object.freeze({
        minX: toWorldX(NV_X0 + 5),
        maxX: toWorldX(NV_X1 - 5),
        minY: toWorldY(F2_FLOOR_Y + 2),
        maxY: toWorldY(NAVE_EAVES_Y),
        minZ: toWorldZ(NV_Z0 + 5),
        maxZ: toWorldZ(NV_Z1 - 5),
      }),
    }),
  ]),
  waterBasins: Object.freeze([WATER_BASIN_SPEC]),
  fluidContainers,
  facilities: Object.freeze({
    hearths: Object.freeze([KETTLE_HEARTH_SPEC]),
  }),
});

/* ============================================================================
 * Orthogonal Face-Tangent Surface Craft Painters
 * ========================================================================== */

function orthoPaint(kind, baseHex, plane, stepU = 2, stepV = 2) {
  const fn = paint(kind, baseHex, { plane });
  return (x, y, z) => {
    if (plane === 'xy') return fn(Math.floor(x / stepU) * stepU, Math.floor(y / stepV) * stepV, z & ~3);
    if (plane === 'zy') return fn(x & ~3, Math.floor(y / stepV) * stepV, Math.floor(z / stepU) * stepU);
    return fn(Math.floor(x / stepU) * stepU, y & ~3, Math.floor(z / stepV) * stepV);
  };
}

function hash2(x, z) {
  let n = (x * 374761393 + z * 668265263) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) & 255;
}

function buildPainters() {
  const plinthXY = orthoPaint('ashlar', PAL.plinthDark, 'xy', 16, 8);
  const plinthZY = orthoPaint('ashlar', PAL.plinthDark, 'zy', 16, 8);
  const plinthXZ = orthoPaint('ashlar', PAL.plinthDark, 'xz', 8, 8);
  const limeXYA = orthoPaint('ashlar', PAL.limestone, 'xy', 16, 8);
  const limeXYB = orthoPaint('ashlar', PAL.limestoneLight, 'xy', 16, 8);
  const limeZYA = orthoPaint('ashlar', PAL.limestone, 'zy', 16, 8);
  const limeZYB = orthoPaint('ashlar', PAL.limestoneLight, 'zy', 16, 8);
  const limeXZ = orthoPaint('ashlar', PAL.limestone, 'xz', 8, 8);
  const flagXZ = orthoPaint('ashlar', PAL.limestoneWarm, 'xz', 8, 8);
  const quoinXY = orthoPaint('ashlar', PAL.quoinWarm, 'xy', 8, 4);
  const quoinZY = orthoPaint('ashlar', PAL.quoinWarm, 'zy', 8, 4);
  const tileA = orthoPaint('tile', PAL.terracottaRoof, 'xz', 6, 14);
  const tileB = orthoPaint('tile', PAL.terracottaDark, 'xz', 6, 14);
  const oakXY = orthoPaint('timber', PAL.oakBarrel, 'xy', 12, 4);
  const oakXZ = orthoPaint('timber', PAL.oakBarrel, 'xz', 12, 4);
  const oakDarkXY = orthoPaint('timber', PAL.oakDark, 'xy', 8, 4);
  const copper = orthoPaint('metal', PAL.copperKettle, 'xy', 4, 4);
  const patina = orthoPaint('metal', PAL.copperPatina, 'xy', 4, 4);

  return {
    plinthXY,
    plinthZY,
    plinthXZ,
    limeXY: (x, y, z) => {
      const b = Math.floor(y / 8) % 2;
      const c = b === 0 ? limeXYA(x, y, z) : limeXYB(x, y, z);
      return y < DECK_Y + 7 ? shadeColorHex(c, 0.90) : c;
    },
    limeZY: (x, y, z) => {
      const b = Math.floor(y / 8) % 2;
      const c = b === 0 ? limeZYA(x, y, z) : limeZYB(x, y, z);
      return y < DECK_Y + 7 ? shadeColorHex(c, 0.90) : c;
    },
    limeLightXY: limeXYB,
    limeLightZY: limeZYB,
    limeXZ,
    flagXZ,
    quoinXY,
    quoinZY,
    roofTile: (x, y, z) => ((Math.floor(y / 3) & 1) === 0 ? tileA(x, y, z) : tileB(x, y, z)),
    oakXY,
    oakXZ,
    oakDarkXY,
    copper,
    patina,
  };
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colOrFn, mat = MAT_ASHLAR) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(W - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(H - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(D - 1, Math.max(z0, z1));
  g.box(xa, ya, za, xb, yb, zb, colOrFn, mat);
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(W - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(H - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(D - 1, Math.max(z0, z1));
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

// Zero-occlusion Gothic abbey lancet window (surround FIRST -> clearBox d=-8..+2 -> mullion d=-1..0 -> glass d=-3.0)
function addAbbeyWindow(g, face, plane, uCenter, vBottom, w, h, P, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = semanticWallFrame(g, face, plane, MAT_ASHLAR);
  const hw = Math.floor(w / 2);
  const u0 = uCenter - hw;
  const u1 = uCenter + hw;
  const v0 = vBottom;
  const v1 = vBottom + h;
  const quoin = side ? P.quoinZY : P.quoinXY;
  const limeLight = side ? P.limeLightZY : P.limeLightXY;

  // 1. Dressed limestone sill, jambs & Gothic arch crown FIRST
  stamp(u0 - 2, v0 - 2, -2, u1 + 2, v0 - 1, 3, quoin, MAT_ASHLAR);
  stamp(u0 - 2, v0, -2, u0 - 1, v1, 2, limeLight, MAT_ASHLAR);
  stamp(u1 + 1, v0, -2, u1 + 2, v1, 2, limeLight, MAT_ASHLAR);
  archRing(stamp, {
    center: uCenter,
    spring: v1 - 2,
    radius: Math.max(5, hw),
    thickness: 2,
    depth: 3,
    stone: limeLight,
    joint: quoin,
    key: PAL.honeyGold,
  });

  // 2. Carve unobstructed window cavity strictly AFTER arch crown
  const c0 = side ? [plane + sign * -8, v0, u0] : [u0, v0, plane + sign * -8];
  const c1 = side ? [plane + sign * 2, v1, u1] : [u1, v1, plane + sign * 2];
  clearBox(g, c0[0], c0[1], c0[2], c1[0], c1[1], c1[2]);

  // 3. Exterior stone vertical mullion & golden brass transom at d = -1..0
  const vm = Math.floor((v0 + v1) * 0.5);
  stamp(uCenter, v0, -1, uCenter, v1 - 1, 0, quoin, MAT_ASHLAR);
  stamp(u0, vm, -1, u1, vm, 0, PAL.honeyGold, MAT_BRASS);

  // 4. Stained warm-gold abbey glazing strictly inside cleared cavity (below arch spring)
  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: (v0 + v1 - 1) * 0.5,
    d: -3.0,
    size: [r4((w - 2) * VS), r4((h - 3) * VS)],
    tint: 0xf0d68a,
    opacity: 0.44,
  });
}

function addMeadCask(g, x0, y0, z0, lenX, P) {
  fillBox(g, x0, y0, z0, x0 + lenX, y0 + 1, z0 + 9, P.oakDarkXY, MAT_TIMBER);
  fillBox(g, x0 + 1, y0 + 2, z0 + 1, x0 + lenX - 1, y0 + 10, z0 + 8, P.oakXY, MAT_TIMBER);
  fillBox(g, x0 + 2, y0 + 1, z0 + 2, x0 + lenX - 2, y0 + 11, z0 + 7, P.oakXY, MAT_TIMBER);
  fillBox(g, x0 + 3, y0 + 2, z0 + 1, x0 + 4, y0 + 10, z0 + 8, PAL.forgedIron, MAT_IRON);
  fillBox(g, x0 + lenX - 4, y0 + 2, z0 + 1, x0 + lenX - 3, y0 + 10, z0 + 8, PAL.forgedIron, MAT_IRON);
  fillBox(g, x0 + Math.floor(lenX / 2), y0 + 4, z0 + 8, x0 + Math.floor(lenX / 2) + 1, y0 + 6, z0 + 9, PAL.honeyGold, MAT_BRASS);
}

function addBannerMount(g, face, plane, uCenter, rodY, halfW, outD, banWVox) {
  const wf = semanticWallFrame(g, face, plane, MAT_IRON);
  // Brackets strictly at rodY..rodY + 1 (zero downward overhang into rodY - 1)
  wf(uCenter - halfW + 1, rodY, 0, uCenter - halfW + 1, rodY + 1, outD, PAL.forgedIron, MAT_IRON);
  wf(uCenter + halfW - 1, rodY, 0, uCenter + halfW - 1, rodY + 1, outD, PAL.forgedIron, MAT_IRON);
  // Horizontal forged-iron crossbar at d = outD..outD + 1
  wf(uCenter - halfW - 1, rodY, outD, uCenter + halfW + 1, rodY + 1, outD + 1, PAL.forgedIron, MAT_IRON);
  // 1x1x1 contrasting brass pin voxels strictly at (cu, rodY, outD + 1) -> 0.00 vox pin gap
  for (const frac of [-0.4, 0, 0.4]) {
    const cu = Math.round(uCenter + frac * banWVox);
    wf(cu, rodY, outD + 1, cu, rodY, outD + 1, PAL.honeyGold, MAT_BRASS);
  }
}

/* ============================================================================
 * Main Monastic Cloister & Nave Sculptor
 * ========================================================================== */

function buildAbbeyVoxels(g, P, glassSpecs, clothSpecs) {
  // 1. Deep Grounded Limestone Foundation (Y: 0..16 = -1.0m..0.0m) & Monastic Terrace (Y: 16..22)
  fillBox(g, 12, 0, 12, 180, GROUND_Y, 166, P.plinthXY, MAT_STONE);
  fillBox(g, 14, GROUND_Y, 16, 178, DECK_Y - 1, 158, P.plinthXY, MAT_STONE);
  fillBox(g, 16, DECK_Y - 1, 18, 176, DECK_Y, 156, P.limeXZ, MAT_ASHLAR);

  // Ceremonial South entry stairs into the abbey cloister gatehouse (extends to z = 168)
  fillBox(g, CX - 22, GROUND_Y, CL_Z1 + 1, CX + 22, DECK_Y - 1, CL_Z1 + 7, P.quoinXY, MAT_ASHLAR);
  fillBox(g, CX - 20, GROUND_Y, CL_Z1 + 8, CX + 20, DECK_Y - 3, CL_Z1 + 12, P.plinthXZ, MAT_STONE);

  // Courtyard herb-and-moss cloister garth with curbed organic beds & flagstone cross-walkways
  fillBox(g, WC_X1 + 2, DECK_Y, NV_Z1 + 2, EC_X0 - 2, DECK_Y, CL_Z1 - 8, PAL.herbSoil, MAT_SOIL);
  for (const [bx0, bz0, bx1, bz1] of [
    [50, 82, 84, 104],
    [108, 82, 142, 104],
    [50, 124, 84, 146],
    [108, 124, 142, 146],
  ]) {
    // Low carved stone herb-bed curbs
    fillBox(g, bx0, DECK_Y + 1, bz0, bx1, DECK_Y + 2, bz1, P.quoinXY, MAT_ASHLAR);
    fillBox(g, bx0 + 2, DECK_Y + 1, bz0 + 2, bx1 - 2, DECK_Y + 2, bz1 - 2, PAL.herbSoil, MAT_SOIL);
    // Organic tufted monastic herbs & sunlit golden marigolds
    for (let z = bz0 + 3; z <= bz1 - 3; z += 3) {
      for (let x = bx0 + 3; x <= bx1 - 3; x += 3) {
        const h = hash2(x, z);
        if (h < 50) continue;
        const col = h > 225 ? PAL.herbBloom : h > 160 ? PAL.herbSage : h > 105 ? PAL.herbBright : PAL.herbMoss;
        const topH = h > 190 ? DECK_Y + 5 : DECK_Y + 4;
        fillBox(g, x, DECK_Y + 3, z, Math.min(bx1 - 3, x + 2), topH, Math.min(bz1 - 3, z + 2), col, MAT_FOLIAGE);
      }
    }
  }
  fillBox(g, CX - 10, DECK_Y, NV_Z1, CX + 10, DECK_Y + 1, CL_Z1, P.flagXZ, MAT_ASHLAR);
  fillBox(g, WC_X1, DECK_Y, BASIN_CZ - 8, EC_X0, DECK_Y + 1, BASIN_CZ + 8, P.flagXZ, MAT_ASHLAR);

  // 2. Dry-Carved Closed-Shell Octagonal Limestone Brewing Cistern Basin (0 baked water voxels!)
  const outerR = 15;
  const innerR = BASIN_INNER_R;
  for (let z = BASIN_CZ - outerR - 1; z <= BASIN_CZ + outerR + 1; z += 1) {
    for (let x = BASIN_CX - outerR - 1; x <= BASIN_CX + outerR + 1; x += 1) {
      const dx = Math.abs(x - BASIN_CX);
      const dz = Math.abs(z - BASIN_CZ);
      const oct = Math.max(dx, dz, Math.floor((dx + dz) * 0.72));
      if (oct <= outerR) {
        fillBox(g, x, DECK_Y + 1, z, x, BASIN_FLOOR_Y, z, P.quoinXY, MAT_STONE);
        if (oct >= innerR) {
          fillBox(g, x, BASIN_FLOOR_Y + 1, z, x, BASIN_RIM_Y - 1, z, P.limeXY, MAT_ASHLAR);
          g.set(x, BASIN_RIM_Y, z, PAL.limestoneLight, MAT_ASHLAR);
        }
      }
      if (oct === outerR + 1) {
        g.set(x, BASIN_RIM_Y, z, PAL.quoinWarm, MAT_ASHLAR);
      }
    }
  }
  // Central dry carved stone well-pillar with copper spouts & golden morningstar finial
  fillBox(g, BASIN_CX - 3, BASIN_FLOOR_Y + 1, BASIN_CZ - 3, BASIN_CX + 3, 42, BASIN_CZ + 3, P.limeXY, MAT_ASHLAR);
  fillBox(g, BASIN_CX - 5, 38, BASIN_CZ - 1, BASIN_CX + 5, 39, BASIN_CZ + 1, P.copper, MAT_BRASS);
  fillBox(g, BASIN_CX - 1, 38, BASIN_CZ - 5, BASIN_CX + 1, 39, BASIN_CZ + 5, P.copper, MAT_BRASS);
  fillBox(g, BASIN_CX - 2, 43, BASIN_CZ - 2, BASIN_CX + 2, 46, BASIN_CZ + 2, PAL.honeyGold, MAT_BRASS);

  // 3. Enclosed South Gatehouse & East/West Covered Cloister Arcade Wings (Y: 22..66)
  fillBox(g, NV_X0, DECK_Y + 1, NV_Z1, NV_X0 + 4, CLOISTER_EAVES_Y, CL_Z1, P.limeZY, MAT_ASHLAR);
  fillBox(g, NV_X1 - 4, DECK_Y + 1, NV_Z1, NV_X1, CLOISTER_EAVES_Y, CL_Z1, P.limeZY, MAT_ASHLAR);
  fillBox(g, NV_X0, DECK_Y + 1, CL_Z1 - 5, NV_X1, CLOISTER_EAVES_Y, CL_Z1, P.limeXY, MAT_ASHLAR);

  // South Gatehouse Central Portal & Stepped Gable Pediment (clear doorway 2.0m x 2.875m)
  clearBox(g, CX - 16, DECK_Y + 1, CL_Z1 - 6, CX + 16, 68, CL_Z1 + 3);
  const southStamp = semanticWallFrame(g, 'front', CL_Z1, MAT_ASHLAR);
  for (let row = 0; row < 28; row += 1) {
    const gy = 66 + row;
    const xSpan = Math.max(4, 30 - row);
    fillBox(g, CX - xSpan, gy, CL_Z1 - 6, CX + xSpan, gy, CL_Z1, P.limeXY, MAT_ASHLAR);
    fillBox(g, CX - xSpan - 1, gy, CL_Z1 - 7, CX - xSpan, gy + 1, CL_Z1 + 1, P.roofTile, MAT_TILE);
    fillBox(g, CX + xSpan, gy, CL_Z1 - 7, CX + xSpan + 1, gy + 1, CL_Z1 + 1, P.roofTile, MAT_TILE);
  }
  archRing(southStamp, {
    center: CX,
    spring: 56,
    radius: 16,
    thickness: 3,
    depth: 5,
    stone: P.limeLightXY,
    joint: P.quoinXY,
    key: PAL.honeyGold,
  });
  // Golden Honeycomb & Wheat-Sheaf Abbey Crest mounted on South Gatehouse Gable
  fillBox(g, CX - 6, 76, CL_Z1 + 1, CX + 6, 86, CL_Z1 + 3, PAL.honeyGold, MAT_BRASS);
  fillBox(g, CX - 4, 78, CL_Z1 + 2, CX + 4, 84, CL_Z1 + 4, P.copper, MAT_BRASS);
  fillBox(g, CX - 1, 94, CL_Z1 - 3, CX + 1, 106, CL_Z1 - 1, PAL.forgedIron, MAT_IRON);
  fillBox(g, CX - 5, 102, CL_Z1 - 2, CX + 5, 103, CL_Z1 - 2, PAL.honeyGold, MAT_BRASS);
  // Twin glowing forged-iron lanterns flanking South Gatehouse Portal
  for (const lx of [CX - 20, CX + 20]) {
    fillBox(g, lx, 52, CL_Z1 + 1, lx, 56, CL_Z1 + 3, PAL.forgedIron, MAT_IRON);
    fillBox(g, lx - 1, 47, CL_Z1 + 2, lx + 1, 51, CL_Z1 + 4, PAL.lanternGlow, MAT_LAMP);
    fillBox(g, lx - 1, 46, CL_Z1 + 2, lx + 1, 46, CL_Z1 + 4, PAL.forgedIron, MAT_IRON);
  }
  // Forged-iron hanging bracket for separable kinetic `abbey_honeycomb_sign`
  fillBox(g, SIGN_VX - 1, SIGN_BRACKET_Y, CL_Z1, SIGN_VX + 1, SIGN_BRACKET_Y + 1, SIGN_VZ + 2, PAL.forgedIron, MAT_IRON);
  fillBox(g, SIGN_VX - 1, SIGN_BRACKET_Y - 4, CL_Z1, SIGN_VX + 1, SIGN_BRACKET_Y, CL_Z1 + 3, PAL.forgedIron, MAT_IRON);

  // Stepped Gothic buttresses & arched windows along South, West, and East outer cloister walls
  for (const bx of [26, 62, 130, 166]) {
    steppedPier(southStamp, { center: bx, base: DECK_Y, spring: 60, half: 3, stone: P.quoinXY, trim: P.limeLightXY });
  }
  addAbbeyWindow(g, 'front', CL_Z1, 44, 34, 12, 18, P, glassSpecs);
  addAbbeyWindow(g, 'front', CL_Z1, 148, 34, 12, 18, P, glassSpecs);

  const westCloisterStamp = semanticWallFrame(g, 'left', NV_X0, MAT_ASHLAR);
  const eastCloisterStamp = semanticWallFrame(g, 'right', NV_X1, MAT_ASHLAR);
  for (const bz of [92, 122, 150]) {
    steppedPier(westCloisterStamp, { center: bz, base: DECK_Y, spring: 60, half: 3, stone: P.quoinZY, trim: P.limeLightZY });
    steppedPier(eastCloisterStamp, { center: bz, base: DECK_Y, spring: 60, half: 3, stone: P.quoinZY, trim: P.limeLightZY });
  }
  addAbbeyWindow(g, 'left', NV_X0, 107, 34, 12, 18, P, glassSpecs);
  addAbbeyWindow(g, 'left', NV_X0, 136, 34, 12, 18, P, glassSpecs);
  addAbbeyWindow(g, 'right', NV_X1, 107, 34, 12, 18, P, glassSpecs);
  addAbbeyWindow(g, 'right', NV_X1, 136, 34, 12, 18, P, glassSpecs);

  // Inner West & East Cloister Colonnade Arcades facing the courtyard garth
  // End colonnade pier at pz = 146 (z = 143..149) so South cloister windows at x = 44 & 148 stay 100% unoccluded
  const wArcadeStamp = semanticWallFrame(g, 'right', WC_X1, MAT_ASHLAR);
  const eArcadeStamp = semanticWallFrame(g, 'left', EC_X0, MAT_ASHLAR);
  for (const pz of [76, 100, 123, 146]) {
    fillBox(g, WC_X1 - 3, DECK_Y + 1, pz - 3, WC_X1 + 1, CLOISTER_EAVES_Y, pz + 3, P.limeZY, MAT_ASHLAR);
    fillBox(g, EC_X0 - 1, DECK_Y + 1, pz - 3, EC_X0 + 3, CLOISTER_EAVES_Y, pz + 3, P.limeZY, MAT_ASHLAR);
  }
  for (const bz of [88, 111, 134]) {
    archRing(wArcadeStamp, { center: bz, spring: 48, radius: 9, thickness: 3, depth: 4, stone: P.limeLightZY, joint: P.quoinZY, key: PAL.honeyGold });
    archRing(eArcadeStamp, { center: bz, spring: 48, radius: 9, thickness: 3, depth: 4, stone: P.limeLightZY, joint: P.quoinZY, key: PAL.honeyGold });
  }
  // Crimson-terracotta lean-to roofs over West, East, and South cloister wings
  for (let s = 0; s <= 28; s += 1) {
    const ry = CLOISTER_EAVES_Y + Math.floor((28 - s) * 0.45);
    fillBox(g, NV_X0 - 2 + s, ry - 1, NV_Z1, NV_X0 - 2 + s, ry, CL_Z1 + 2, P.roofTile, MAT_TILE);
    fillBox(g, NV_X1 + 2 - s, ry - 1, NV_Z1, NV_X1 + 2 - s, ry, CL_Z1 + 2, P.roofTile, MAT_TILE);
  }
  for (let s = 0; s <= 12; s += 1) {
    const ry = CLOISTER_EAVES_Y + Math.floor((12 - s) * 0.45);
    fillBox(g, NV_X0 + 24, ry - 1, CL_Z1 + 1 - s, CX - 28, ry, CL_Z1 + 1 - s, P.roofTile, MAT_TILE);
    fillBox(g, CX + 28, ry - 1, CL_Z1 + 1 - s, NV_X1 - 24, ry, CL_Z1 + 1 - s, P.roofTile, MAT_TILE);
  }

  // Oak mead aging casks lined under East Cloister Arcade
  for (const cz of [84, 100, 116, 132]) {
    addMeadCask(g, EC_X0 + 6, DECK_Y + 1, cz, 14, P);
  }

  // 4. Tall 2-Story North Abbey Meadery Nave (X: 16..176, Z: 20..76, Y: 22..118)
  fillBox(g, NV_X0, DECK_Y + 1, NV_Z0, NV_X1, NAVE_EAVES_Y, NV_Z0 + 4, P.limeXY, MAT_ASHLAR);
  fillBox(g, NV_X0, DECK_Y + 1, NV_Z1 - 4, NV_X1, NAVE_EAVES_Y, NV_Z1, P.limeXY, MAT_ASHLAR);
  fillBox(g, NV_X0, DECK_Y + 1, NV_Z0, NV_X0 + 4, NAVE_EAVES_Y, NV_Z1, P.limeZY, MAT_ASHLAR);
  fillBox(g, NV_X1 - 4, DECK_Y + 1, NV_Z0, NV_X1, NAVE_EAVES_Y, NV_Z1, P.limeZY, MAT_ASHLAR);
  // 2F oak floor slab + heavy exposed oak beams
  fillBox(g, NV_X0 + 5, F2_FLOOR_Y, NV_Z0 + 5, NV_X1 - 5, F2_FLOOR_Y + 2, NV_Z1 - 5, P.oakXZ, MAT_TIMBER);
  for (let jx = NV_X0 + 18; jx <= NV_X1 - 18; jx += 20) {
    fillBox(g, jx, F2_FLOOR_Y - 2, NV_Z0 + 5, jx + 2, F2_FLOOR_Y - 1, NV_Z1 - 5, P.oakDarkXY, MAT_TIMBER);
  }
  // Moulded stone belt courses on Nave (strictly exterior ring)
  for (const by of [34, F2_FLOOR_Y, NAVE_EAVES_Y - 2]) {
    fillBox(g, NV_X0 - 1, by, NV_Z0 - 1, NV_X1 + 1, by + 1, NV_Z0, P.quoinXY, MAT_ASHLAR);
    fillBox(g, NV_X0 - 1, by, NV_Z1, NV_X1 + 1, by + 1, NV_Z1 + 1, P.quoinXY, MAT_ASHLAR);
    fillBox(g, NV_X0 - 1, by, NV_Z0 - 1, NV_X0, by + 1, NV_Z1 + 1, P.quoinZY, MAT_ASHLAR);
    fillBox(g, NV_X1, by, NV_Z0 - 1, NV_X1 + 1, by + 1, NV_Z1 + 1, P.quoinZY, MAT_ASHLAR);
  }

  // Nave Stepped Gothic Buttresses (North, West, East, South Courtyard-facing)
  const northStamp = semanticWallFrame(g, 'rear', NV_Z0, MAT_ASHLAR);
  const naveSouthStamp = semanticWallFrame(g, 'front', NV_Z1, MAT_ASHLAR);
  for (const bx of [26, 62, 96, 130, 166]) {
    steppedPier(northStamp, { center: bx, base: DECK_Y, spring: 110, half: 3, stone: P.quoinXY, trim: P.limeLightXY });
  }
  for (const bx of [62, 130]) {
    steppedPier(naveSouthStamp, { center: bx, base: DECK_Y, spring: 110, half: 3, stone: P.quoinXY, trim: P.limeLightXY });
  }
  steppedPier(westCloisterStamp, { center: 28, base: DECK_Y, spring: 110, half: 3, stone: P.quoinZY, trim: P.limeLightZY });
  steppedPier(westCloisterStamp, { center: 68, base: DECK_Y, spring: 110, half: 3, stone: P.quoinZY, trim: P.limeLightZY });
  steppedPier(eastCloisterStamp, { center: 28, base: DECK_Y, spring: 110, half: 3, stone: P.quoinZY, trim: P.limeLightZY });
  steppedPier(eastCloisterStamp, { center: 68, base: DECK_Y, spring: 110, half: 3, stone: P.quoinZY, trim: P.limeLightZY });

  // Wide arched Nave entrance from courtyard garth (X: 80..112, Y: 22..68)
  clearBox(g, CX - 16, DECK_Y + 1, NV_Z1 - 6, CX + 16, 68, NV_Z1 + 3);
  archRing(naveSouthStamp, { center: CX, spring: 56, radius: 16, thickness: 3, depth: 4, stone: P.limeLightXY, joint: P.quoinXY, key: PAL.honeyGold });

  // Nave Lancet Windows (North, West, East)
  addAbbeyWindow(g, 'rear', NV_Z0, 44, 38, 12, 22, P, glassSpecs);
  addAbbeyWindow(g, 'rear', NV_Z0, 79, 38, 12, 22, P, glassSpecs);
  addAbbeyWindow(g, 'rear', NV_Z0, 113, 38, 12, 22, P, glassSpecs);
  addAbbeyWindow(g, 'rear', NV_Z0, 44, 84, 12, 22, P, glassSpecs);
  addAbbeyWindow(g, 'rear', NV_Z0, 79, 84, 12, 22, P, glassSpecs);
  addAbbeyWindow(g, 'rear', NV_Z0, 113, 84, 12, 22, P, glassSpecs);
  addAbbeyWindow(g, 'left', NV_X0, 48, 38, 14, 22, P, glassSpecs);
  addAbbeyWindow(g, 'left', NV_X0, 48, 84, 14, 22, P, glassSpecs);
  addAbbeyWindow(g, 'right', NV_X1, 48, 38, 14, 22, P, glassSpecs);
  addAbbeyWindow(g, 'right', NV_X1, 48, 84, 14, 22, P, glassSpecs);

  // Monumental Circular Stained-Glass Abbey Rose Window on South Nave Wall overlooking Garth (Y = 98, R = 11)
  const roseR = 11;
  for (let dy = -roseR - 2; dy <= roseR + 2; dy += 1) {
    for (let dx = -roseR - 2; dx <= roseR + 2; dx += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist <= roseR + 2 && dist >= roseR - 0.5) {
        fillBox(g, CX + dx, 98 + dy, NV_Z1 - 2, CX + dx, 98 + dy, NV_Z1 + 2, P.limeLightXY, MAT_ASHLAR);
      } else if (dist < roseR - 0.5) {
        clearBox(g, CX + dx, 98 + dy, NV_Z1 - 8, CX + dx, 98 + dy, NV_Z1 + 2);
        if (Math.abs(dx) <= 1 || Math.abs(dy) <= 1) {
          fillBox(g, CX + dx, 98 + dy, NV_Z1 - 1, CX + dx, 98 + dy, NV_Z1, PAL.honeyGold, MAT_BRASS);
        }
      }
    }
  }
  // Inscribed square stained-glass pane strictly inside circular bore (0.63 * 2 * 11 = 13.86 vox)
  const roseSide = r4(13.5 * VS);
  glassSpecs.push({
    face: 'front',
    plane: NV_Z1,
    u: CX + 0.5,
    v: 98.5,
    d: -3.0,
    size: [roseSide, roseSide],
    tint: 0xf4c868,
    opacity: 0.48,
  });

  // 5. Steep Crimson-Terracotta Pitched Nave Roof (Y: 118..162) & Copper Ventilation Cupola (Y: 160..186)
  for (let dz = 0; dz <= 31; dz += 1) {
    const ry = NAVE_EAVES_Y + Math.round((31 - dz) * 1.35);
    fillBox(g, NV_X0 - 3, ry - 2, NV_CZ - dz, NV_X1 + 3, ry, NV_CZ - dz, P.roofTile, MAT_TILE);
    fillBox(g, NV_X0 - 3, ry - 2, NV_CZ + dz, NV_X1 + 3, ry, NV_CZ + dz, P.roofTile, MAT_TILE);
    fillBox(g, NV_X0, NAVE_EAVES_Y, NV_CZ - dz, NV_X0 + 4, ry - 2, NV_CZ + dz, P.limeZY, MAT_ASHLAR);
    fillBox(g, NV_X1 - 4, NAVE_EAVES_Y, NV_CZ - dz, NV_X1, ry - 2, NV_CZ + dz, P.limeZY, MAT_ASHLAR);
  }
  fillBox(g, NV_X0 - 3, 159, NV_CZ - 1, NV_X1 + 3, 162, NV_CZ + 1, P.copper, MAT_BRASS);

  // Central Octagonal Patinated-Copper Ventilation Cupola Lantern atop Nave Ridge
  for (const [cx0, cz0] of [
    [CX - 7, NV_CZ - 7],
    [CX + 5, NV_CZ - 7],
    [CX - 7, NV_CZ + 5],
    [CX + 5, NV_CZ + 5],
  ]) {
    fillBox(g, cx0, 158, cz0, cx0 + 2, 172, cz0 + 2, P.limeLightXY, MAT_ASHLAR);
  }
  fillBox(g, CX - 2, 162, NV_CZ - 2, CX + 2, 169, NV_CZ + 2, PAL.lanternGlow, MAT_LAMP);
  for (let y = 172; y <= 180; y += 1) {
    const r = Math.max(2, 9 - (y - 172));
    fillBox(g, CX - r, y, NV_CZ - r, CX + r, y, NV_CZ + r, y % 2 === 0 ? P.patina : P.copper, MAT_BRASS);
  }
  fillBox(g, CX - 1, 180, NV_CZ - 1, CX + 1, 186, NV_CZ + 1, PAL.honeyGold, MAT_BRASS);

  // 6. Northeast Copper Honey-Boiling Kettle Hearth & Continuous Hollow-Flue Stone Chimney
  fillBox(g, CHIM_X0 - 1, GROUND_Y, CHIM_Z0, CHIM_X1 + 1, 74, CHIM_Z1, P.plinthXY, MAT_STONE);
  fillBox(g, CHIM_X0, 75, CHIM_Z0 + 1, CHIM_X1, CHIM_TOP_Y - 4, CHIM_Z1 - 1, P.limeXY, MAT_ASHLAR);
  fillBox(g, CHIM_X0 - 1, CHIM_TOP_Y - 3, CHIM_Z0, CHIM_X1 + 1, CHIM_TOP_Y, CHIM_Z1, P.copper, MAT_BRASS);

  // Interior brick firebox (tile) & massive burnished-copper boiling kettle
  fillBox(g, 144, DECK_Y + 1, 20, 160, 42, 34, P.roofTile, MAT_TILE);
  clearBox(g, 147, DECK_Y + 1, 20, 157, 36, 35);
  fillBox(g, 149, DECK_Y + 1, 22, 155, DECK_Y + 2, 28, PAL.forgedIron, MAT_IRON);
  fillBox(g, 150, DECK_Y + 2, 23, 154, DECK_Y + 3, 27, PAL.emberGlow, MAT_LAMP);
  fillBox(g, 145, 36, 26, 159, 52, 37, P.copper, MAT_BRASS);
  clearBox(g, FLUE_X0, DECK_Y + 5, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 4, FLUE_Z1);

  // 7. Walkable Nave Interior: Oak Fermentation Casks, 2F Scriptorium Lectern & Staircase (inset clear of West windows!)
  addMeadCask(g, 52, DECK_Y + 1, 28, 18, P);
  addMeadCask(g, 52, DECK_Y + 1, 44, 18, P);
  addMeadCask(g, 114, DECK_Y + 1, 44, 18, P);
  // 2F Vintage Ledger Lectern
  fillBox(g, 125, F2_FLOOR_Y + 3, 42, 131, F2_FLOOR_Y + 14, 46, P.oakDarkXY, MAT_TIMBER);
  fillBox(g, 123, F2_FLOOR_Y + 14, 42, 133, F2_FLOOR_Y + 16, 48, P.oakXY, MAT_TIMBER);
  fillBox(g, 126, F2_FLOOR_Y + 17, 43, 130, F2_FLOOR_Y + 17, 46, PAL.honeyGold, MAT_BRASS);

  // Walkable oak staircase inset 11 vox inside West wall (x = 27..39) -> zero West window occlusion!
  clearBox(g, 26, F2_FLOOR_Y, 26, 40, F2_FLOOR_Y + 4, 70);
  for (let s = 0; s < 17; s += 1) {
    const sy = DECK_Y + 1 + s * 3;
    const sz = 68 - s * 2;
    fillBox(g, 27, DECK_Y + 1, sz - 1, 39, sy + 2, sz, P.oakXY, MAT_TIMBER);
    fillBox(g, 39, sy + 2, sz - 1, 40, sy + 10, sz, P.oakDarkXY, MAT_TIMBER);
  }

  // 8. Four Abbey Crimson & Honey-Gold Banners strictly mounted on solid stepped piers (`d = +5`, RGB <= 0xf0)
  // Pier centers: x = 62 and x = 130 (`half: 3` -> 7-vox pier + full wall backing; crossbar at outD = 4 -> outerVox = plane + 5)
  const banWVox = 8; // 0.50m
  const banHVox = 24; // 1.50m
  const banW = r4(banWVox * VS);
  const banH = r4(banHVox * VS);
  const outD = 4; // clear of steppedPier projection (d = +4)
  for (const [bId, plane, uC, rodY, tint, phase] of [
    ['gatehouse_west_banner', CL_Z1, 62, 56, PAL.bannerCrimson, 0.2],
    ['gatehouse_east_banner', CL_Z1, 130, 56, PAL.bannerCrimson, 1.6],
    ['nave_west_banner', NV_Z1, 62, 104, PAL.honeyGold, 3.0],
    ['nave_east_banner', NV_Z1, 130, 104, PAL.honeyGold, 4.4],
  ]) {
    addBannerMount(g, 'front', plane, uC, rodY, 4, outD, banWVox);
    clothSpecs.push({
      id: bId,
      pos: [uC + 0.5, rodY - banHVox * 0.5, plane + 0.5 + (outD + 1.5)],
      rotation: [0, 0, 0],
      size: [banW, banH],
      tint,
      pin: 'top',
      amplitude: 0.065,
      phase,
    });
  }
}

/* ============================================================================
 * Separable Canonical-Material Kinetic Submesh (`abbey_honeycomb_sign`)
 * ========================================================================== */

function buildHoneycombSignSubGrid() {
  const sg = new VoxelCraftGrid(13, 15, 4, { voxelSizeMeters: VS });
  // Top iron suspension rings (y = 12..14)
  sg.box(2, 12, 1, 3, 14, 2, PAL.forgedIron, MAT_IRON);
  sg.box(9, 12, 1, 10, 14, 2, PAL.forgedIron, MAT_IRON);
  // Outer forged-iron border frame (y = 2..11)
  sg.box(0, 2, 1, 12, 11, 2, PAL.forgedIron, MAT_METAL);
  // Recessed dark oak sign plaque (x = 2..10, y = 4..9)
  sg.box(2, 4, 1, 10, 9, 2, PAL.oakDark, MAT_TIMBER);
  // Raised sculpted golden honeycomb & morningstar emblem on both front and back faces
  sg.box(5, 5, 0, 7, 8, 3, PAL.honeyGold, MAT_BRASS);
  sg.box(4, 6, 0, 8, 7, 3, PAL.gildedBrass, MAT_BRASS);
  // Bottom wrought-iron finial
  sg.box(5, 0, 1, 7, 1, 2, PAL.forgedIron, MAT_IRON);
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
  const g = grid(W, H, D, VS);
  const P = buildPainters();
  const glassSpecs = [];
  const clothSpecs = [];

  buildAbbeyVoxels(g, P, glassSpecs, clothSpecs);

  // Final safety re-clear on portals & hollow chimney flue
  clearBox(g, CX - 16, DECK_Y + 1, CL_Z1 - 6, CX + 16, 68, CL_Z1 + 3);
  clearBox(g, CX - 16, DECK_Y + 1, NV_Z1 - 6, CX + 16, 68, NV_Z1 + 3);
  clearBox(g, FLUE_X0, DECK_Y + 5, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 4, FLUE_Z1);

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
    clothSpecs.map((cs) =>
      Object.freeze({
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        rotation: Object.freeze(cs.rotation.map((v) => r4(v))),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: cs.phase,
      }),
    ),
  );

  effectiveCtx.inspectGrid?.(g, 'root');
  const finishCtx = { ...effectiveCtx, inspectGrid: undefined };

  const h = finish(idArg || entryId, g, finishCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    foundationMeta: {
      minY: ORIGIN_Y,
      groundY: 0,
      plinthHeightM: 0.375,
      deepFoundation: true,
    },
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
    fluidContainers,
  });

  // Single-shift vertex Y buffers & bounds by ORIGIN_Y (-1.0m)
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

  // Attach separable canonical-material kinetic submesh (`abbey_honeycomb_sign`)
  attachKineticChild(
    h,
    SIGN_NODE,
    buildHoneycombSignSubGrid(),
    occ,
    [SIGN_VX - 6, SIGN_BRACKET_Y - 15, SIGN_VZ - 1],
    local(SIGN_VX + 0.5, SIGN_BRACKET_Y - 1, SIGN_VZ + 0.5),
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
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [10.6875, 11.6875, 9.8125], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-2.2743, 0.5, 0], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_plan_primary_f0_f1', kind: 'stair', at: [-1.9494, 0.5, 0], yaw: 0, sizeM: [0.93, 3.45, 3.27], options: ['stair_plan_primary_f0_f1_flight'] },
    { id: 'stair_plan_alt_f0_f1', kind: 'stair', at: [-2.2743, 0.5, 0], yaw: 0, sizeM: [0.93, 3.45, 3.27], options: ['stair_plan_alt_f0_f1_flight'] },
  ],
  variants: [
    { id: 'stair_plan_primary_f0_f1_flight', kind: 'stair', widthM: 0.85, points: [[0, 0, -1.15], [0, 3.25, 1.15]] },
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_common_room', floorId: 0, kind: 'hall', x: -1.9494, z: 0, hx: 2.1119, hz: 3.7288, floorY: 0.5, ceiling: 3.1 },
        { roomId: 'f0_hearth_kitchen', floorId: 0, kind: 'kitchen', x: 2.1519, z: 0, hx: 1.9094, hz: 3.7288, floorY: 0.5, ceiling: 3.1 },
        { roomId: 'f1_guest_gallery', floorId: 1, kind: 'storage', x: -1.9494, z: 0, hx: 2.1119, hz: 3.7288, floorY: 3.75, ceiling: 3.25 },
        { roomId: 'f1_keeper_quarters', floorId: 1, kind: 'bedroom', x: 2.1519, z: 0, hx: 1.9094, hz: 3.7288, floorY: 3.75, ceiling: 3.25 },
      ],
      connectors: [
        { id: 'door_plan_primary_f0', kind: 'doorway', from: 'f0_common_room', to: 'f0_hearth_kitchen', points: [[-0.8934, 0.5, 0], [1.1972, 0.5, 0]] },
        { id: 'door_plan_primary_f1', kind: 'doorway', from: 'f1_guest_gallery', to: 'f1_keeper_quarters', points: [[-0.8934, 3.75, 0], [1.1972, 3.75, 0]] },
        { id: 'stair_plan_primary_f0_f1', kind: 'stair', from: 'f0_common_room', to: 'f1_guest_gallery' },
      ],
      targets: [
        { id: 'target_f0_common_room', kind: 'room', at: [-1.9494, 0.5, 0] },
        { id: 'target_f0_hearth_kitchen', kind: 'room', at: [2.1519, 0.5, 0] },
        { id: 'target_f1_guest_gallery', kind: 'room', at: [-1.9494, 3.75, 0] },
        { id: 'target_f1_keeper_quarters', kind: 'room', at: [2.1519, 3.75, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_common_room' }],
    },
    { id: 'stair_plan_alt_f0_f1_flight', kind: 'stair', widthM: 0.85, points: [[0, 0, -1.15], [0, 3.25, 1.15]] },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_common_room', floorId: 0, kind: 'hall', x: -2.2743, z: 0, hx: 1.787, hz: 3.7288, floorY: 0.5, ceiling: 3.1 },
        { roomId: 'f0_hearth_kitchen', floorId: 0, kind: 'kitchen', x: 1.827, z: 0, hx: 2.2344, hz: 3.7288, floorY: 0.5, ceiling: 3.1 },
        { roomId: 'f1_guest_gallery', floorId: 1, kind: 'storage', x: -2.2743, z: 0, hx: 1.787, hz: 3.7288, floorY: 3.75, ceiling: 3.25 },
        { roomId: 'f1_keeper_quarters', floorId: 1, kind: 'bedroom', x: 1.827, z: 0, hx: 2.2344, hz: 3.7288, floorY: 3.75, ceiling: 3.25 },
      ],
      connectors: [
        { id: 'door_plan_alt_f0', kind: 'doorway', from: 'f0_common_room', to: 'f0_hearth_kitchen', points: [[-1.3808, 0.5, 0], [0.7098, 0.5, 0]] },
        { id: 'door_plan_alt_f1', kind: 'doorway', from: 'f1_guest_gallery', to: 'f1_keeper_quarters', points: [[-1.3808, 3.75, 0], [0.7098, 3.75, 0]] },
        { id: 'stair_plan_alt_f0_f1', kind: 'stair', from: 'f0_common_room', to: 'f1_guest_gallery' },
      ],
      targets: [
        { id: 'target_f0_common_room', kind: 'room', at: [-2.2743, 0.5, 0] },
        { id: 'target_f0_hearth_kitchen', kind: 'room', at: [1.827, 0.5, 0] },
        { id: 'target_f1_guest_gallery', kind: 'room', at: [-2.2743, 3.75, 0] },
        { id: 'target_f1_keeper_quarters', kind: 'room', at: [1.827, 3.75, 0] },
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
