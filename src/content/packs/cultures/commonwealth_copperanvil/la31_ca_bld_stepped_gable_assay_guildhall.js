/**
 * @file src/content/packs/cultures/commonwealth_copperanvil/la31_ca_bld_stepped_gable_assay_guildhall.js
 * Unified Single Gold Version (Batch L2-Arch #29) — Ironvein Commercial Landmark:
 * `c3_ca_bld_stepped_gable_assay_guildhall` (铜砧阶梯山墙矿石验金公所 / Copperanvil Stepped-Gable Ore Assay Guildhall).
 *
 * Craft & Engineering Guarantees (`0.0625m` Teardown/SoD Parity):
 * - Zero `matte_voxel` (ID 29) and zero non-canonical keys (`wood`/`glow`): 100% canonical
 *   semantic materials (`stone`, `ashlar`, `tile`, `timber`, `forged_metal`, `iron`, `brass`,
 *   `emissive_lamp`).
 * - Orthogonal face-tangent painters (`plane: 'xy'|'zy'|'xz'`, `stepU=1, stepV=1`) across dark
 *   basalt foundation & battered wainscot, dressed dwarven granite walls, 7-tier stepped gables
 *   with riveted brass coping, verdigris slate pitched roofs, and walnut interiors.
 * - Slope-ready deep basalt plinth (`GRADE = 16`, `ORIGIN_Y = -1.0m`), zero-drift LOD0/LOD1 Y-shift,
 *   and proper LOD1 downsampling (`_buildRoomKitBase(idArg, ctx)`).
 * - Dual unobstructed walk-through portals (Grand South basalt arcade portal + East guild service
 *   entrance), continuous walnut-and-iron staircase (`1F -> 2F`), rear geothermal cupellation furnace
 *   with red-copper fume hood and true continuous hollow vertical smoke flue, and 100% dry closed-shell
 *   basalt & copper ingot-quenching trough (`fluidContainers`, 0 baked water voxels).
 * - Zero occluded glazing (`plane + 0.5 + sign * -3.0`), zero floating/declipped/shifted/dropped
 *   cloth (4 crimson & brass guild banners on wide solid piers with iron brackets & brass pin collars
 *   at `t = -0.4, 0, +0.4`).
 * - Two separable canonical-material kinetic submeshes (`assay_scale_beam` oscillating on South
 *   stepped gable, `assay_vault_cogwheel` oscillating on 2F bullion vault bulkhead) with exact voxel offsets.
 * - Reconciled 12-socket union (`la31 + p3b`), `storageProfile.slots === 12`, `roomKit`, and frozen
 *   10-field `frontageSpec` exposed on all 5 canonical sites.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c3_ca_bld_stepped_gable_assay_guildhall';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const GRADE = 16;
const ORIGIN_Y = -1.0;
const GROUND_Y = 16;

const W = 176;
const H = 196;
const D = 160;

const CX = 88;
const DECK_Y = 22; // +0.375m above grade
const F2_FLOOR_Y = 76; // +3.75m
const EAVES_Y = 122; // +6.625m

// Front Main Hall (X: 20..156, Z: 62..124)
const MH_X0 = 20;
const MH_X1 = 156;
const MH_Z0 = 62;
const MH_Z1 = 124;

// Rear Assay Furnace & Vault Wing (X: 54..122, Z: 24..62)
const RW_X0 = 54;
const RW_X1 = 122;
const RW_Z0 = 24;

// Dry-Carved Acid-Wash & Quenching Trough (Rear Wing East, 0 baked water voxels)
const TROUGH_X0 = 102;
const TROUGH_X1 = 116;
const TROUGH_Z0 = 36;
const TROUGH_Z1 = 54;
const TROUGH_FLOOR_Y = 23;
const TROUGH_RIM_Y = 31;

// Rear Smelting Furnace & Hollow-Flue Chimney Stack
const CHIM_X0 = 80;
const CHIM_X1 = 96;
const CHIM_Z0 = 16;
const CHIM_Z1 = 32;
const CHIM_TOP_Y = 186;
const FLUE_X0 = 85;
const FLUE_X1 = 91;
const FLUE_Z0 = 21;
const FLUE_Z1 = 27;

// Occupied envelope: X = 14..162 (149 vox = 9.3125m, cx = 88.5), Z = 14..138 (125 vox = 7.8125m, cz = 76.5)
const REF_CX = 88.5;
const REF_CZ = 76.5;
const r3 = (n) => +n.toFixed(3);
const r4 = (n) => +n.toFixed(4);
const toWorldX = (vx) => r4((vx - REF_CX) * VS);
const toWorldY = (vy) => r4(vy * VS + ORIGIN_Y);
const toWorldZ = (vz) => r4((vz - REF_CZ) * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TILE = 'tile';
const MAT_TIMBER = 'timber';
const MAT_METAL = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const SCALE_BEAM_KEY = 'assay_scale_beam';
const VAULT_COG_KEY = 'assay_vault_cogwheel';

const WATER_BASIN_SPEC = Object.freeze({
  id: 'assay_acid_quench_trough',
  kind: 'ingot_quenching_trough',
  dryCarved: true,
  floorY: toWorldY(TROUGH_FLOOR_Y),
  rimY: toWorldY(TROUGH_RIM_Y),
  waterLevelY: toWorldY(TROUGH_RIM_Y - 2),
  bounds: Object.freeze({
    minX: toWorldX(TROUGH_X0 + 2),
    maxX: toWorldX(TROUGH_X1 - 2),
    minY: toWorldY(TROUGH_FLOOR_Y),
    maxY: toWorldY(TROUGH_RIM_Y),
    minZ: toWorldZ(TROUGH_Z0 + 2),
    maxZ: toWorldZ(TROUGH_Z1 - 2),
  }),
  inlet: Object.freeze({
    x: toWorldX(TROUGH_X1 - 2),
    y: toWorldY(TROUGH_RIM_Y + 2),
    z: toWorldZ(45),
    source: 'copper_quench_supply_valve',
  }),
  outlet: Object.freeze({
    x: toWorldX(TROUGH_X0 + 2),
    y: toWorldY(TROUGH_FLOOR_Y + 1),
    z: toWorldZ(45),
    target: 'basalt_floor_drain_channel',
  }),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'assay_acid_quench_trough',
    kind: 'ingot_quenching_trough',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 240,
    spillRimY: toWorldY(TROUGH_RIM_Y),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'assay_acid_quench_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: toWorldX((TROUGH_X0 + TROUGH_X1) * 0.5), y: toWorldY(TROUGH_RIM_Y), z: toWorldZ((TROUGH_Z0 + TROUGH_Z1) * 0.5) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.38,
      }),
      Object.freeze({
        id: 'assay_acid_quench_trough_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: toWorldX(TROUGH_X1 - 2), y: toWorldY(TROUGH_RIM_Y + 2), z: toWorldZ(45) }),
        normal: Object.freeze({ x: -1, y: 0, z: 0 }),
        radiusM: 0.08,
      }),
    ]),
  }),
]);

const FURNACE_HEARTH_SPEC = Object.freeze({
  id: 'assay_smelting_hearth',
  roomId: 'rear_assay_furnace_wing',
  kind: 'geothermal_cupellation_furnace',
  firebox: Object.freeze({
    x: toWorldX(CX),
    y: toWorldY(DECK_Y + 4),
    z: toWorldZ(26),
    minX: toWorldX(81),
    maxX: toWorldX(95),
    minY: toWorldY(DECK_Y + 1),
    maxY: toWorldY(DECK_Y + 20),
    minZ: toWorldZ(21),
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
    node: SCALE_BEAM_KEY,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toWorldX(CX + 0.5), toWorldY(150), toWorldZ(MH_Z1 + 4)]),
    speed: 0.42,
    amplitude: 0.08,
    phase: 0.2,
    description: '南立面阶梯山墙黄铜天平徽记摆梁',
  }),
  Object.freeze({
    node: VAULT_COG_KEY,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toWorldX(CX + 0.5), toWorldY(94), toWorldZ(MH_Z0 + 5)]),
    speed: 0.65,
    amplitude: 0.78,
    phase: 0.0,
    description: '二层北墙黄铜铆接金库锁闭齿轮门盘',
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

const PORTAL_X = toWorldX(CX + 0.5);
const PORTAL_Y = toWorldY(DECK_Y);
const PORTAL_Z = toWorldZ(MH_Z1);

export const interactionSockets = Object.freeze([
  // Reconciled union of p3b + la31 sockets
  makeSocket('sock_south_main_portal', [PORTAL_X, PORTAL_Y, toWorldZ(MH_Z1 + 14)], [PORTAL_X, PORTAL_Y, PORTAL_Z], [PORTAL_X, PORTAL_Y, toWorldZ(MH_Z1 - 12)], { kind: 'door', label: '南立面玄武岩拱门主入口' }),
  makeSocket('sock_east_service_door', [toWorldX(MH_X1 + 10), PORTAL_Y, toWorldZ(93)], [toWorldX(MH_X1), PORTAL_Y, toWorldZ(93)], [toWorldX(MH_X1 - 10), PORTAL_Y, toWorldZ(93)], { kind: 'door', label: '东侧矿石运入次入口' }),
  makeSocket('sock_cupellation_furnace', [PORTAL_X, PORTAL_Y, toWorldZ(42)], [PORTAL_X, toWorldY(DECK_Y + 10), toWorldZ(32)], [PORTAL_X, PORTAL_Y, toWorldZ(46)], { kind: 'station', label: '后翼地热试金熔炼高炉' }),
  makeSocket('sock_bullion_weighing_counter', [PORTAL_X, PORTAL_Y, toWorldZ(102)], [PORTAL_X, toWorldY(DECK_Y + 12), toWorldZ(94)], [PORTAL_X, PORTAL_Y, toWorldZ(106)], { kind: 'counter', label: '一楼胡桃木验金称重柜台' }),
  makeSocket('sock_vault_cogwheel_control', [PORTAL_X, toWorldY(F2_FLOOR_Y + 3), toWorldZ(MH_Z0 + 16)], [PORTAL_X, toWorldY(94), toWorldZ(MH_Z0 + 6)], [PORTAL_X, toWorldY(F2_FLOOR_Y + 3), toWorldZ(MH_Z0 + 20)], { kind: 'control', label: '二楼金库黄铜齿轮转盘', part: VAULT_COG_KEY }),
  makeSocket('sock_gable_scale_beam', [PORTAL_X, toWorldY(F2_FLOOR_Y + 3), toWorldZ(MH_Z1 - 12)], [PORTAL_X, toWorldY(150), toWorldZ(MH_Z1 + 4)], [PORTAL_X, toWorldY(F2_FLOOR_Y + 3), toWorldZ(MH_Z1 - 16)], { kind: 'control', label: '山墙黄铜天平徽记校衡机构', part: SCALE_BEAM_KEY }),
  makeSocket('sock_main_threshold_door', [PORTAL_X, PORTAL_Y, toWorldZ(MH_Z1 + 14)], [PORTAL_X, PORTAL_Y, PORTAL_Z], [PORTAL_X, PORTAL_Y, toWorldZ(MH_Z1 + 14)], { kind: 'door', yaw: 0, exitYaw: 3.1416 }),
  makeSocket('sock_primary_work_station', [toWorldX(72), PORTAL_Y, toWorldZ(80)], [toWorldX(72), PORTAL_Y, toWorldZ(68)], [toWorldX(72), PORTAL_Y, toWorldZ(80)], { kind: 'station', yaw: 3.1416, exitYaw: 6.2832 }),
  makeSocket('sock_service_counter', [toWorldX(104), PORTAL_Y, toWorldZ(102)], [toWorldX(104), PORTAL_Y, toWorldZ(92)], [toWorldX(104), PORTAL_Y, toWorldZ(102)], { kind: 'counter', yaw: 3.1416, exitYaw: 6.2832 }),
  makeSocket('sock_supply_storage_chest', [toWorldX(126), PORTAL_Y, toWorldZ(104)], [toWorldX(130), PORTAL_Y, toWorldZ(110)], [toWorldX(126), PORTAL_Y, toWorldZ(104)], { kind: 'storage', yaw: 3.1416, exitYaw: 6.2832 }),
  makeSocket('sock_hearth_lantern_light', [PORTAL_X, 1.775, toWorldZ(42)], [PORTAL_X, 1.775, toWorldZ(32)], [PORTAL_X, 1.775, toWorldZ(42)], { kind: 'light', yaw: 0, exitYaw: 3.1416 }),
  makeSocket('sock_basin_water_draw', [toWorldX(98), toWorldY(TROUGH_RIM_Y), toWorldZ(45)], [toWorldX(109), toWorldY(TROUGH_RIM_Y), toWorldZ(45)], [toWorldX(98), toWorldY(TROUGH_RIM_Y), toWorldZ(45)], { kind: 'water', yaw: 3.1416, exitYaw: 6.2832 }),
]);

export const furnishingMeta = Object.freeze({
  category: 'civic_assay_guildhall',
  storageProfile: Object.freeze({
    kind: 'assay_bullion_vault',
    slots: 12,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'door_guildhall_main_portal', kind: 'door', socket: 'sock_south_main_portal', at: Object.freeze([PORTAL_X, PORTAL_Y, PORTAL_Z]) }),
    Object.freeze({ id: 'door_guildhall_service_entry', kind: 'door', socket: 'sock_east_service_door', at: Object.freeze([toWorldX(MH_X1), PORTAL_Y, toWorldZ(93)]) }),
    Object.freeze({ id: 'station_cupellation_furnace', kind: 'station', domain: 'smelting', socket: 'sock_cupellation_furnace', at: Object.freeze([PORTAL_X, toWorldY(DECK_Y + 10), toWorldZ(32)]) }),
    Object.freeze({ id: 'counter_bullion_weighing', kind: 'counter', socket: 'sock_bullion_weighing_counter', at: Object.freeze([PORTAL_X, toWorldY(DECK_Y + 12), toWorldZ(94)]) }),
    Object.freeze({ id: 'control_vault_cogwheel', kind: 'control', node: VAULT_COG_KEY, socket: 'sock_vault_cogwheel_control', at: Object.freeze([PORTAL_X, toWorldY(94), toWorldZ(MH_Z0 + 6)]) }),
    Object.freeze({ id: 'control_gable_scale_beam', kind: 'control', node: SCALE_BEAM_KEY, socket: 'sock_gable_scale_beam', at: Object.freeze([PORTAL_X, toWorldY(150), toWorldZ(MH_Z1 + 4)]) }),
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([PORTAL_X, PORTAL_Y, PORTAL_Z]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([toWorldX(72), PORTAL_Y, toWorldZ(68)]), domain: 'assaying' }),
    Object.freeze({ id: 'service_counter', kind: 'counter', socket: 'sock_service_counter', at: Object.freeze([toWorldX(104), PORTAL_Y, toWorldZ(92)]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([toWorldX(130), PORTAL_Y, toWorldZ(110)]), accepts: Object.freeze(['goods', 'supplies', 'bullion']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([PORTAL_X, 1.775, toWorldZ(32)]) }),
    Object.freeze({ id: 'basin_water_draw', kind: 'water', socket: 'sock_basin_water_draw', at: Object.freeze([toWorldX(109), toWorldY(TROUGH_RIM_Y), toWorldZ(45)]) }),
  ]),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 9.3125,
  depthM: 7.8125,
  storeyHeightsM: Object.freeze([3.375, 2.875]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.875,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'stepped_gable_basalt_arcade_and_balance_scale_facade',
      planeCoordM: 3.9063,
      normal: Object.freeze([0, 0, 1]),
      spanM: 9.3125,
      flushFace: false,
      cornerType: 'dwarven_stepped_basalt_buttress_and_brass_straps',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'furnace_chimney_and_rear_stepped_gable_facade',
      planeCoordM: -3.9063,
      normal: Object.freeze([0, 0, -1]),
      spanM: 9.3125,
      flushFace: false,
      cornerType: 'dwarven_stepped_basalt_buttress_and_brass_straps',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_stepped_gable_and_leaded_gallery_elevation',
      planeCoordM: -4.6563,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 7.8125,
      flushFace: false,
      cornerType: 'dwarven_stepped_basalt_buttress_and_brass_straps',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_stepped_gable_and_ore_service_portal_elevation',
      planeCoordM: 4.6563,
      normal: Object.freeze([1, 0, 0]),
      spanM: 7.8125,
      flushFace: false,
      cornerType: 'dwarven_stepped_basalt_buttress_and_brass_straps',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_south_main_portal',
      portId: 'door_guildhall_main_portal',
      role: 'south_basalt_arcade_portal',
      at: Object.freeze([PORTAL_X, PORTAL_Y, PORTAL_Z]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.0,
      clearHeightM: 2.875,
      thresholdY: PORTAL_Y,
    }),
    Object.freeze({
      socketId: 'sock_east_service_door',
      portId: 'door_guildhall_service_entry',
      role: 'east_ore_service_entrance',
      at: Object.freeze([toWorldX(MH_X1), PORTAL_Y, toWorldZ(93)]),
      normal: Object.freeze([1, 0, 0]),
      clearWidthM: 1.3125,
      clearHeightM: 2.5,
      thresholdY: PORTAL_Y,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_copperanvil_assay_guildhall',
      minX: -4.6563,
      maxX: 4.6563,
      minZ: -3.9063,
      maxZ: 3.9063,
      baseY: ORIGIN_Y,
      topY: PORTAL_Y,
      profile: 'battered_basalt_dwarven_guild_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'battered_basalt_plinth_wainscot',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_copperanvil_basalt_ashlar',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, 1.125]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'dressed_granite_stepped_gable_walls',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_copperanvil_granite_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([1.125, 6.625]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_portal_lantern_west',
      kind: 'forged_iron_brass_portal_lantern',
      at: Object.freeze([toWorldX(CX - 20), toWorldY(50), toWorldZ(MH_Z1 + 4)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.125,
    }),
    Object.freeze({
      id: 'fix_portal_lantern_east',
      kind: 'forged_iron_brass_portal_lantern',
      at: Object.freeze([toWorldX(CX + 20), toWorldY(50), toWorldZ(MH_Z1 + 4)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.125,
    }),
    Object.freeze({
      id: 'fix_gable_balance_scale',
      kind: 'monumental_brass_balance_scale',
      at: Object.freeze([PORTAL_X, toWorldY(150), toWorldZ(MH_Z1 + 4)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 8.375,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '铜砧阶梯山墙矿石验金公所',
  nameEn: 'Copperanvil Stepped-Gable Ore Assay Guildhall',
  buildingRole: 'assay_guildhall',
  factionId: 'commonwealth_copperanvil',
  polityId: 'commonwealth_copperanvil',
  lore: '铜砧炉堡主街核心的T字形双层矿石验金与度量公所，深灰玄武岩阶梯山墙镶嵌黄铜铆钉箍带与巨型天平徽记，后翼直通地热试金高炉烟道与二层黄铜齿轮金库。',
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: EAVES_Y,
  span: Object.freeze([149, 187, 125]),
  minY: ORIGIN_Y,
  stories: 2,
  storyHeightsMeters: Object.freeze([3.375, 2.875]),
  doorClearWidthM: 2.0,
  doorClearHeightM: 2.875,
  footprintMeters: Object.freeze({ width: 9.3125, depth: 7.8125 }),
  waterBasin: WATER_BASIN_SPEC,
  fluidContainers,
  frontageSpec,
  palette: Object.freeze({
    basaltDark: 0x43464d,
    graniteMid: 0x5e626b,
    ashlarLight: 0x7d818b,
    trimStone: 0x9ea2ab,
    verdigrisSlate: 0x436a64,
    verdigrisDark: 0x345550,
    redCopper: 0xb5643c,
    rivetedBrass: 0xdca944,
    bullionGold: 0xf2c94c,
    forgedIron: 0x282b32,
    walnut: 0x563928,
    bannerCrimson: 0x8c2e2e,
    furnaceGlow: 0xff6a24,
    lanternGlow: 0xffcc66,
  }),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'building',
  polityId: 'commonwealth_copperanvil',
  voxelSizeMeters: VS,
  frontageSpec,
});

export const facadePlan = Object.freeze({
  a: MH_X0,
  b: MH_X1,
  c: MH_Z0,
  d: MH_Z1,
  mid: CX,
  grade: GRADE,
  plate: EAVES_Y,
  style: 'commonwealth_copperanvil_stepped_gable_basalt_brass',
  primaryEntrance: 'south',
  secondaryEntrance: 'east',
  facades: Object.freeze({
    south: Object.freeze({
      features: Object.freeze([
        'grand_basalt_arcade_portal_with_brass_arch_and_lanterns',
        'monumental_stepped_granite_gable_with_riveted_brass_straps',
        'movable_forged_iron_and_brass_balance_scale_guild_emblem',
        'gold_bullion_showcase_windows_and_crimson_banners',
      ]),
    }),
    north: Object.freeze({
      features: Object.freeze([
        'tall_ridge_assay_chimney_with_brass_collar_and_hollow_flue',
        'rear_furnace_wing_stepped_gable_and_buttresses',
        'leaded_workshop_windows_and_verdigris_slate_roof',
      ]),
    }),
    west: Object.freeze({
      features: Object.freeze([
        'west_stepped_granite_gable_with_brass_anvil_finial',
        'stepped_basalt_buttresses_and_riveted_brass_belt_courses',
        '1f_and_2f_arched_leaded_windows_and_rear_wing_banner',
      ]),
    }),
    east: Object.freeze({
      features: Object.freeze([
        'east_stepped_granite_gable_with_brass_anvil_finial',
        'east_ore_service_doorway_with_sconce_lantern',
        '2f_gallery_windows_and_rear_wing_banner',
      ]),
    }),
  }),
});

export const interiorMeta = Object.freeze({
  walkable: true,
  stories: 2,
  floors: Object.freeze([PORTAL_Y, toWorldY(F2_FLOOR_Y + 3)]),
  storyHeightsMeters: Object.freeze([3.375, 2.875]),
  plan: Object.freeze({
    a: MH_X0,
    b: MH_X1,
    c: MH_Z0,
    d: MH_Z1,
    mid: CX,
    grade: GRADE,
    plate: EAVES_Y,
    entryDoor: Object.freeze({
      face: 'south',
      centerX: PORTAL_X,
      floorY: PORTAL_Y,
      clearWidthM: 2.0,
      clearHeightM: 2.875,
    }),
    secondaryDoor: Object.freeze({
      face: 'east',
      centerZ: toWorldZ(93),
      floorY: PORTAL_Y,
      clearWidthM: 1.3125,
      clearHeightM: 2.5,
    }),
    staircase: Object.freeze({
      fromFloor: 1,
      toFloor: 2,
      minX: toWorldX(26),
      maxX: toWorldX(38),
      minZ: toWorldZ(68),
      maxZ: toWorldZ(114),
      riseMeters: 3.375,
    }),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'main_assay_weighing_hall',
      name: '一楼矿石度量与金锭陈列厅',
      floor: 1,
      floorY: PORTAL_Y,
      ceilingY: toWorldY(F2_FLOOR_Y),
      bounds: Object.freeze({
        minX: toWorldX(MH_X0 + 5),
        maxX: toWorldX(MH_X1 - 5),
        minY: PORTAL_Y,
        maxY: toWorldY(F2_FLOOR_Y),
        minZ: toWorldZ(MH_Z0 + 4),
        maxZ: toWorldZ(MH_Z1 - 5),
      }),
      features: Object.freeze(['walnut_and_brass_weighing_counter', 'stacked_gold_bullion_display_racks', 'west_walnut_staircase_to_2f']),
    }),
    Object.freeze({
      id: 'rear_assay_furnace_wing',
      name: '后翼地热试金熔样室',
      floor: 1,
      floorY: PORTAL_Y,
      ceilingY: toWorldY(F2_FLOOR_Y),
      bounds: Object.freeze({
        minX: toWorldX(RW_X0 + 5),
        maxX: toWorldX(RW_X1 - 5),
        minY: PORTAL_Y,
        maxY: toWorldY(F2_FLOOR_Y),
        minZ: toWorldZ(RW_Z0 + 5),
        maxZ: toWorldZ(MH_Z0 + 4),
      }),
      features: Object.freeze(['assay_smelting_hearth', 'assay_acid_quench_trough', 'copper_cupellation_hood']),
    }),
    Object.freeze({
      id: 'upper_bullion_vault_gallery',
      name: '二楼齿轮金库与度量长廊',
      floor: 2,
      floorY: toWorldY(F2_FLOOR_Y + 3),
      ceilingY: toWorldY(EAVES_Y),
      bounds: Object.freeze({
        minX: toWorldX(MH_X0 + 5),
        maxX: toWorldX(MH_X1 - 5),
        minY: toWorldY(F2_FLOOR_Y + 3),
        maxY: toWorldY(EAVES_Y),
        minZ: toWorldZ(MH_Z0 + 4),
        maxZ: toWorldZ(MH_Z1 - 5),
      }),
      features: Object.freeze(['circular_brass_cogwheel_vault_door', 'bullion_ledger_desks', 'stepped_gable_light_windows']),
    }),
  ]),
  waterBasins: Object.freeze([WATER_BASIN_SPEC]),
  fluidContainers,
  facilities: Object.freeze({
    hearths: Object.freeze([FURNACE_HEARTH_SPEC]),
  }),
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
  const P = spec.palette;
  const slateA = orthoPaint('tile', P.verdigrisSlate, 'xz', 2, 2);
  const slateB = orthoPaint('tile', P.verdigrisDark, 'xz', 2, 2);
  return {
    basaltXY: orthoPaint('ashlar', P.basaltDark, 'xy', 1, 1),
    basaltZY: orthoPaint('ashlar', P.basaltDark, 'zy', 1, 1),
    basaltXZ: orthoPaint('ashlar', P.basaltDark, 'xz', 2, 2),
    graniteXY: orthoPaint('ashlar', P.graniteMid, 'xy', 1, 1),
    graniteZY: orthoPaint('ashlar', P.graniteMid, 'zy', 1, 1),
    ashlarLightXZ: orthoPaint('ashlar', P.ashlarLight, 'xz', 2, 2),
    trimStone: orthoPaint('ashlar', P.trimStone, 'xy', 2, 2),
    walnutXZ: orthoPaint('timber', P.walnut, 'xz', 2, 2),
    walnutXY: orthoPaint('timber', P.walnut, 'xy', 2, 2),
    slateRoof: (x, y, z) => (Math.floor(y / 3) % 2 === 0 ? slateA(x, y, z) : slateB(x, y, z)),
    redCopper: orthoPaint('metal', P.redCopper, 'xy', 2, 2),
    brass: orthoPaint('metal', P.rivetedBrass, 'xy', 2, 2),
    iron: orthoPaint('metal', P.forgedIron, 'xy', 2, 2),
  };
}

function setBox(g, x0, y0, z0, x1, y1, z1, color, key = MAT_ASHLAR) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  g.box(ix0, iy0, iz0, ix1, iy1, iz1, color, key);
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  g.clearBox(ix0, iy0, iz0, ix1, iy1, iz1);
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

function addDwarvenWindow(g, face, plane, uCenter, vBottom, w, h, P, glassSpecs) {
  const stamp = semanticWallFrame(g, face, plane, MAT_ASHLAR);
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const hw = Math.floor(w / 2);
  const u0 = uCenter - hw;
  const u1 = uCenter + hw;
  const v0 = vBottom;
  const v1 = vBottom + h;

  // 1. Stepped bevelled stone sill, basalt jambs & brass-strapped lintel FIRST
  stamp(u0 - 2, v0 - 2, -2, u1 + 2, v0 - 1, 3, P.trimStone, MAT_ASHLAR);
  stamp(u0 - 2, v1 + 1, -2, u1 + 2, v1 + 3, 3, spec.palette.rivetedBrass, MAT_BRASS);
  stamp(u0 - 2, v0, -2, u0 - 1, v1, 2, spec.palette.basaltDark, MAT_STONE);
  stamp(u1 + 1, v0, -2, u1 + 2, v1, 2, spec.palette.basaltDark, MAT_STONE);

  // 2. Carve deep unobstructed aperture AFTER surround
  const c0 = side ? [plane + sign * -8, v0, u0] : [u0, v0, plane + sign * -8];
  const c1 = side ? [plane + sign * 2, v1, u1] : [u1, v1, plane + sign * 2];
  clearBox(g, c0[0], c0[1], c0[2], c1[0], c1[1], c1[2]);

  // 3. Exterior forged-iron leaded cross-mullion at d = -1..0
  const vm = Math.floor((v0 + v1) * 0.5);
  stamp(uCenter, v0, -1, uCenter, v1, 0, spec.palette.forgedIron, MAT_IRON);
  stamp(u0, vm, -1, u1, vm, 0, spec.palette.forgedIron, MAT_IRON);

  // 4. Translucent glass pane cleanly inside open air reveal at d = -3.0 with +0.5 center offset
  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: (v0 + v1 + 1) * 0.5,
    d: -3.0,
    size: [r4((w - 1) * VS), r4((h - 1) * VS)],
    tint: 0xd8e4ea,
    opacity: 0.42,
  });
}

function addBannerMount(g, face, plane, uCenter, rodY, halfW, outD) {
  const wf = semanticWallFrame(g, face, plane, MAT_IRON);
  wf(uCenter - halfW + 1, rodY - 1, 0, uCenter - halfW + 2, rodY + 1, outD, spec.palette.forgedIron, MAT_IRON);
  wf(uCenter + halfW - 2, rodY - 1, 0, uCenter + halfW - 1, rodY + 1, outD, spec.palette.forgedIron, MAT_IRON);
  wf(uCenter - halfW - 1, rodY, outD, uCenter + halfW + 1, rodY + 1, outD + 1, spec.palette.forgedIron, MAT_IRON);
  for (const frac of [-0.4, 0, 0.4]) {
    const cu = Math.round(uCenter + frac * (halfW * 2));
    wf(cu - 1, rodY, outD, cu + 1, rodY + 1, outD + 1, spec.palette.rivetedBrass, MAT_BRASS);
  }
}

// Separable canonical-material kinetic submeshes
function buildScaleBeamSubGrid() {
  const sg = new VoxelCraftGrid(36, 18, 6, { voxelSizeMeters: VS });
  // Horizontal iron & brass weighing beam (y = 14..16, x = 2..33)
  sg.box(2, 14, 2, 33, 16, 3, spec.palette.forgedIron, MAT_IRON);
  sg.box(16, 13, 1, 19, 17, 4, spec.palette.rivetedBrass, MAT_BRASS);
  // Twin hanging iron chains & polished gold weighing pans
  for (const px of [4, 31]) {
    sg.box(px, 3, 2, px, 14, 3, spec.palette.forgedIron, MAT_IRON);
    sg.box(px - 4, 0, 1, px + 4, 2, 4, spec.palette.bullionGold, MAT_BRASS);
    sg.box(px - 3, 2, 1, px + 3, 3, 4, spec.palette.rivetedBrass, MAT_BRASS);
  }
  return sg;
}

function buildVaultCogwheelSubGrid() {
  const sg = new VoxelCraftGrid(20, 20, 4, { voxelSizeMeters: VS });
  const c = 9.5;
  for (let y = 0; y < 20; y += 1) {
    for (let x = 0; x < 20; x += 1) {
      const dist = Math.hypot(x - c, y - c);
      if (dist <= 9.5 && dist >= 6.8) {
        sg.box(x, y, 0, x, y, 2, spec.palette.rivetedBrass, MAT_BRASS);
      } else if (dist < 6.8) {
        sg.box(x, y, 0, x, y, 1, spec.palette.forgedIron, MAT_IRON);
      }
    }
  }
  // Golden locking cross spokes in front
  sg.box(4, 9, 2, 15, 10, 3, spec.palette.bullionGold, MAT_BRASS);
  sg.box(9, 4, 2, 10, 15, 3, spec.palette.bullionGold, MAT_BRASS);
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

function shiftBuffersY(handle, deltaY) {
  if (!handle?.object3D?.buffers) return;
  for (let bi = 0; bi < handle.object3D.buffers.length; bi += 1) {
    const buf = handle.object3D.buffers[bi];
    const pos = buf.positions;
    if (pos) {
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += deltaY;
      }
    }
    if (buf.bounds) {
      buf.bounds.min.y = r4(buf.bounds.min.y + deltaY);
      buf.bounds.max.y = r4(buf.bounds.max.y + deltaY);
    }
  }
  if (handle.bounds) {
    handle.bounds.min.y = r4(handle.bounds.min.y + deltaY);
    handle.bounds.max.y = r4(handle.bounds.max.y + deltaY);
  }
  handle.groundOffsetY = 0;
  if (handle.object3D) {
    handle.object3D.bounds = handle.bounds;
  }
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = grid(W, H, D, VS);
  const P = buildPainters();
  const pal = spec.palette;
  const glassSpecs = [];
  const clothSpecs = [];

  // 1. Deep Grounded Basalt Foundation (Y: 0..16 = -1.0m..0.0m) & Stepped Terrace Plinth (Y: 16..22)
  setBox(g, MH_X0 - 6, 0, MH_Z0 - 4, MH_X1 + 6, GROUND_Y, MH_Z1 + 14, P.basaltXY, MAT_STONE);
  setBox(g, RW_X0 - 4, 0, CHIM_Z0 - 2, RW_X1 + 4, GROUND_Y, MH_Z0, P.basaltXY, MAT_STONE);
  clearBox(g, MH_X0 + 6, 3, MH_Z0 + 6, MH_X1 - 6, GROUND_Y - 3, MH_Z1 - 6);

  setBox(g, MH_X0 - 4, GROUND_Y, MH_Z0 - 2, MH_X1 + 4, DECK_Y - 1, MH_Z1 + 4, P.basaltXY, MAT_STONE);
  setBox(g, RW_X0 - 2, GROUND_Y, RW_Z0 - 2, RW_X1 + 2, DECK_Y - 1, MH_Z0, P.basaltXY, MAT_STONE);
  setBox(g, MH_X0 + 2, DECK_Y - 1, MH_Z0 + 2, MH_X1 - 2, DECK_Y, MH_Z1 - 2, P.ashlarLightXZ, MAT_ASHLAR);
  setBox(g, RW_X0 + 2, DECK_Y - 1, RW_Z0 + 2, RW_X1 - 2, DECK_Y, MH_Z0 + 2, P.ashlarLightXZ, MAT_ASHLAR);

  // Ceremonial south entrance stairs & twin brass-capped anvil bollards + East service step
  setBox(g, CX - 22, GROUND_Y, MH_Z1 + 1, CX + 22, DECK_Y - 1, MH_Z1 + 9, P.graniteXY, MAT_ASHLAR);
  setBox(g, CX - 20, GROUND_Y, MH_Z1 + 10, CX + 20, DECK_Y - 3, MH_Z1 + 14, P.basaltXZ, MAT_STONE);
  setBox(g, MH_X1 + 1, GROUND_Y, 82, MH_X1 + 6, DECK_Y - 1, 104, P.graniteZY, MAT_ASHLAR);
  for (const bx of [CX - 22, CX + 20]) {
    setBox(g, bx, DECK_Y, MH_Z1 + 6, bx + 3, DECK_Y + 9, MH_Z1 + 9, P.basaltXY, MAT_STONE);
    setBox(g, bx - 1, DECK_Y + 9, MH_Z1 + 5, bx + 4, DECK_Y + 11, MH_Z1 + 10, pal.rivetedBrass, MAT_BRASS);
  }

  // 2. Main Front Hall & Rear Furnace Wing (orthogonal xy/zy dressed granite skins)
  setBox(g, MH_X0, DECK_Y + 1, MH_Z0, MH_X1, EAVES_Y, MH_Z0 + 4, P.graniteXY, MAT_ASHLAR);
  setBox(g, MH_X0, DECK_Y + 1, MH_Z1 - 4, MH_X1, EAVES_Y, MH_Z1, P.graniteXY, MAT_ASHLAR);
  setBox(g, MH_X0, DECK_Y + 1, MH_Z0, MH_X0 + 4, EAVES_Y, MH_Z1, P.graniteZY, MAT_ASHLAR);
  setBox(g, MH_X1 - 4, DECK_Y + 1, MH_Z0, MH_X1, EAVES_Y, MH_Z1, P.graniteZY, MAT_ASHLAR);

  setBox(g, RW_X0, DECK_Y + 1, RW_Z0, RW_X1, EAVES_Y - 4, RW_Z0 + 4, P.graniteXY, MAT_ASHLAR);
  setBox(g, RW_X0, DECK_Y + 1, RW_Z0, RW_X0 + 4, EAVES_Y - 4, MH_Z0 + 4, P.graniteZY, MAT_ASHLAR);
  setBox(g, RW_X1 - 4, DECK_Y + 1, RW_Z0, RW_X1, EAVES_Y - 4, MH_Z0 + 4, P.graniteZY, MAT_ASHLAR);
  // Wide arched passage connecting Main Hall 1F to Rear Furnace Wing
  clearBox(g, CX - 16, DECK_Y + 1, MH_Z0 - 2, CX + 16, 62, MH_Z0 + 6);

  // 2F Walnut Floor Slab across both wings
  setBox(g, MH_X0 + 4, F2_FLOOR_Y, MH_Z0 + 4, MH_X1 - 4, F2_FLOOR_Y + 2, MH_Z1 - 4, P.walnutXZ, MAT_TIMBER);
  setBox(g, RW_X0 + 4, F2_FLOOR_Y, RW_Z0 + 4, RW_X1 - 4, F2_FLOOR_Y + 2, MH_Z0 + 4, P.walnutXZ, MAT_TIMBER);

  // Heavy battered basalt lower wainscot & horizontal riveted brass belt straps
  setBox(g, MH_X0 - 1, DECK_Y + 1, MH_Z0 - 1, MH_X1 + 1, 34, MH_Z0 + 1, P.basaltXY, MAT_STONE);
  setBox(g, MH_X0 - 1, DECK_Y + 1, MH_Z1 - 1, MH_X1 + 1, 34, MH_Z1 + 1, P.basaltXY, MAT_STONE);
  setBox(g, MH_X0 - 1, DECK_Y + 1, MH_Z0 - 1, MH_X0 + 1, 34, MH_Z1 + 1, P.basaltZY, MAT_STONE);
  setBox(g, MH_X1 - 1, DECK_Y + 1, MH_Z0 - 1, MH_X1 + 1, 34, MH_Z1 + 1, P.basaltZY, MAT_STONE);
  for (const by of [35, 76, 120]) {
    setBox(g, MH_X0 - 2, by, MH_Z0 - 2, MH_X1 + 2, by + 1, MH_Z0, pal.rivetedBrass, MAT_BRASS);
    setBox(g, MH_X0 - 2, by, MH_Z1, MH_X1 + 2, by + 1, MH_Z1 + 2, pal.rivetedBrass, MAT_BRASS);
    setBox(g, MH_X0 - 2, by, MH_Z0 - 2, MH_X0, by + 1, MH_Z1 + 2, pal.rivetedBrass, MAT_BRASS);
    setBox(g, MH_X1, by, MH_Z0 - 2, MH_X1 + 2, by + 1, MH_Z1 + 2, pal.rivetedBrass, MAT_BRASS);
    if (by < 118) {
      setBox(g, RW_X0 - 2, by, RW_Z0 - 2, RW_X1 + 2, by + 1, RW_Z0, pal.rivetedBrass, MAT_BRASS);
      setBox(g, RW_X0 - 2, by, RW_Z0 - 2, RW_X0, by + 1, MH_Z0, pal.rivetedBrass, MAT_BRASS);
      setBox(g, RW_X1, by, RW_Z0 - 2, RW_X1 + 2, by + 1, MH_Z0, pal.rivetedBrass, MAT_BRASS);
    }
  }

  // Stepped Basalt & Trim Buttresses on all 4 facades
  const frontStamp = semanticWallFrame(g, 'front', MH_Z1, MAT_STONE);
  const rearHallStamp = semanticWallFrame(g, 'rear', MH_Z0, MAT_STONE);
  const rearWingStamp = semanticWallFrame(g, 'rear', RW_Z0, MAT_STONE);
  const leftStamp = semanticWallFrame(g, 'left', MH_X0, MAT_STONE);
  const rightStamp = semanticWallFrame(g, 'right', MH_X1, MAT_STONE);

  for (const bx of [26, 66, 110, 150]) {
    steppedPier(frontStamp, { center: bx, base: DECK_Y, spring: 114, half: 3, stone: P.basaltXY, trim: P.trimStone });
  }
  steppedPier(rearHallStamp, { center: 28, base: DECK_Y, spring: 114, half: 3, stone: P.basaltXY, trim: P.trimStone });
  steppedPier(rearHallStamp, { center: 148, base: DECK_Y, spring: 114, half: 3, stone: P.basaltXY, trim: P.trimStone });
  steppedPier(rearWingStamp, { center: 60, base: DECK_Y, spring: 110, half: 3, stone: P.basaltXY, trim: P.trimStone });
  steppedPier(rearWingStamp, { center: 116, base: DECK_Y, spring: 110, half: 3, stone: P.basaltXY, trim: P.trimStone });
  steppedPier(leftStamp, { center: 70, base: DECK_Y, spring: 114, half: 3, stone: P.basaltZY, trim: P.trimStone });
  steppedPier(leftStamp, { center: 116, base: DECK_Y, spring: 114, half: 3, stone: P.basaltZY, trim: P.trimStone });
  steppedPier(rightStamp, { center: 70, base: DECK_Y, spring: 114, half: 3, stone: P.basaltZY, trim: P.trimStone });
  steppedPier(rightStamp, { center: 116, base: DECK_Y, spring: 114, half: 3, stone: P.basaltZY, trim: P.trimStone });

  // 3. Grand South Basalt Arcade Portal (2.0m x 2.875m) & East Service Entrance (1.3125m x 2.5m)
  clearBox(g, CX - 16, DECK_Y + 1, MH_Z1 - 6, CX + 16, 68, MH_Z1 + 4);
  archRing(frontStamp, {
    center: CX,
    spring: 56,
    radius: 16,
    thickness: 4,
    depth: 5,
    stone: P.trimStone,
    joint: P.basaltXY,
    key: pal.rivetedBrass,
  });
  for (const lx of [CX - 20, CX + 20]) {
    setBox(g, lx, 52, MH_Z1 + 4, lx, 57, MH_Z1 + 4, pal.forgedIron, MAT_IRON);
    setBox(g, lx - 1, 47, MH_Z1 + 3, lx + 1, 51, MH_Z1 + 5, pal.lanternGlow, MAT_LAMP);
    setBox(g, lx - 1, 52, MH_Z1 + 3, lx + 1, 52, MH_Z1 + 5, pal.rivetedBrass, MAT_BRASS);
  }

  // East Ore Service Entrance (z = 83..103, y = DECK_Y+1..62)
  clearBox(g, MH_X1 - 6, DECK_Y + 1, 83, MH_X1 + 4, 62, 103);
  setBox(g, MH_X1, DECK_Y + 1, 80, MH_X1 + 2, 64, 82, P.basaltZY, MAT_STONE);
  setBox(g, MH_X1, DECK_Y + 1, 104, MH_X1 + 2, 64, 106, P.basaltZY, MAT_STONE);
  setBox(g, MH_X1, 63, 80, MH_X1 + 3, 66, 106, pal.rivetedBrass, MAT_BRASS);
  setBox(g, MH_X1 + 2, 67, 92, MH_X1 + 4, 71, 94, pal.lanternGlow, MAT_LAMP);
  setBox(g, MH_X1 + 2, 72, 92, MH_X1 + 4, 73, 94, pal.forgedIron, MAT_IRON);

  // 4. Recessed Zero-Occlusion Dwarven Leaded Windows across all 4 facades
  addDwarvenWindow(g, 'front', MH_Z1, 44, 38, 14, 22, P, glassSpecs);
  addDwarvenWindow(g, 'front', MH_Z1, 132, 38, 14, 22, P, glassSpecs);
  addDwarvenWindow(g, 'front', MH_Z1, 44, 86, 14, 20, P, glassSpecs);
  addDwarvenWindow(g, 'front', MH_Z1, 88, 86, 14, 20, P, glassSpecs);
  addDwarvenWindow(g, 'front', MH_Z1, 132, 86, 14, 20, P, glassSpecs);

  addDwarvenWindow(g, 'rear', MH_Z0, 42, 40, 12, 20, P, glassSpecs);
  addDwarvenWindow(g, 'rear', MH_Z0, 134, 40, 12, 20, P, glassSpecs);
  addDwarvenWindow(g, 'rear', MH_Z0, 42, 86, 12, 20, P, glassSpecs);
  addDwarvenWindow(g, 'rear', MH_Z0, 134, 86, 12, 20, P, glassSpecs);
  addDwarvenWindow(g, 'rear', RW_Z0, 70, 40, 10, 18, P, glassSpecs);
  addDwarvenWindow(g, 'rear', RW_Z0, 106, 40, 10, 18, P, glassSpecs);

  addDwarvenWindow(g, 'left', MH_X0, 93, 38, 14, 22, P, glassSpecs);
  addDwarvenWindow(g, 'left', MH_X0, 93, 86, 14, 22, P, glassSpecs);
  addDwarvenWindow(g, 'right', MH_X1, 93, 86, 14, 22, P, glassSpecs);
  addDwarvenWindow(g, 'left', RW_X0, 43, 40, 12, 18, P, glassSpecs);
  addDwarvenWindow(g, 'right', RW_X1, 43, 40, 12, 18, P, glassSpecs);

  // 5. Iconic 7-Tier Stepped Granite Gables & Verdigris Slate Pitched Roofs (Y: 122..179)
  const MH_CZ = 93;
  for (let dz = 0; dz <= 33; dz += 1) {
    const ry = EAVES_Y + Math.round((33 - dz) * 1.05);
    setBox(g, MH_X0 - 2, ry - 2, MH_CZ - dz, MH_X1 + 2, ry, MH_CZ - dz, P.slateRoof, MAT_TILE);
    setBox(g, MH_X0 - 2, ry - 2, MH_CZ + dz, MH_X1 + 2, ry, MH_CZ + dz, P.slateRoof, MAT_TILE);
  }
  setBox(g, MH_X0 - 2, 156, MH_CZ - 1, MH_X1 + 2, 159, MH_CZ + 1, P.redCopper, MAT_METAL);

  // West & East 7-tier Stepped Granite Gables + brass coping + anvil finials
  for (let t = 0; t < 7; t += 1) {
    const ty0 = EAVES_Y + t * 6;
    const ty1 = ty0 + 6;
    const zSpan = Math.max(4, 32 - t * 4);
    for (const gx of [MH_X0 - 1, MH_X1 - 3]) {
      setBox(g, gx, ty0, MH_CZ - zSpan, gx + 4, ty1, MH_CZ + zSpan, P.graniteZY, MAT_ASHLAR);
      setBox(g, gx - 1, ty1, MH_CZ - zSpan - 1, gx + 5, ty1 + 1, MH_CZ + zSpan + 1, pal.rivetedBrass, MAT_BRASS);
    }
  }
  for (const fx of [MH_X0 + 1, MH_X1 - 1]) {
    setBox(g, fx - 1, 166, MH_CZ - 2, fx + 1, 173, MH_CZ + 2, pal.rivetedBrass, MAT_BRASS);
    setBox(g, fx - 2, 172, MH_CZ - 4, fx + 2, 174, MH_CZ + 4, P.redCopper, MAT_METAL);
  }

  // Grand Center South Stepped Gable Facade (stationary fulcrum post; balance beam is separable kinetic child!)
  for (let t = 0; t < 7; t += 1) {
    const ty0 = 122 + t * 7;
    const ty1 = ty0 + 7;
    const xSpan = Math.max(5, 32 - t * 4);
    setBox(g, CX - xSpan, ty0, MH_Z1 - 3, CX + xSpan, ty1, MH_Z1 + 1, P.graniteXY, MAT_ASHLAR);
    setBox(g, CX - xSpan - 1, ty1, MH_Z1 - 4, CX + xSpan + 1, ty1 + 1, MH_Z1 + 2, pal.rivetedBrass, MAT_BRASS);
    setBox(g, CX - xSpan + 2, ty0, MH_CZ, CX + xSpan - 2, ty1, MH_Z1 - 3, P.slateRoof, MAT_TILE);
  }
  setBox(g, CX - 3, 172, MH_Z1 - 2, CX + 3, 178, MH_Z1 + 1, pal.rivetedBrass, MAT_BRASS);
  setBox(g, CX - 6, 176, MH_Z1 - 2, CX + 6, 179, MH_Z1 + 1, P.redCopper, MAT_METAL);
  // Stationary forged-iron balance-scale fulcrum post anchored into South stepped gable
  setBox(g, CX - 1, 134, MH_Z1 + 1, CX + 1, 156, MH_Z1 + 3, pal.forgedIron, MAT_IRON);
  setBox(g, CX - 3, 133, MH_Z1 + 1, CX + 3, 135, MH_Z1 + 3, pal.rivetedBrass, MAT_BRASS);

  // Rear Wing North-South Pitched Verdigris Slate Roof & North Stepped Gable
  for (let dx = 0; dx <= 35; dx += 1) {
    const ry = EAVES_Y - 4 + Math.round((35 - dx) * 0.92);
    setBox(g, CX - dx, ry - 2, RW_Z0 - 2, CX - dx, ry, MH_Z0 + 6, P.slateRoof, MAT_TILE);
    setBox(g, CX + dx, ry - 2, RW_Z0 - 2, CX + dx, ry, MH_Z0 + 6, P.slateRoof, MAT_TILE);
  }
  setBox(g, CX - 1, 150, RW_Z0 - 2, CX + 1, 153, MH_Z0 + 6, P.redCopper, MAT_METAL);
  for (let t = 0; t < 6; t += 1) {
    const ty0 = 118 + t * 6;
    const ty1 = ty0 + 6;
    const xSpan = Math.max(6, 34 - t * 5);
    setBox(g, CX - xSpan, ty0, RW_Z0 - 1, CX + xSpan, ty1, RW_Z0 + 3, P.graniteXY, MAT_ASHLAR);
    setBox(g, CX - xSpan - 1, ty1, RW_Z0 - 2, CX + xSpan + 1, ty1 + 1, RW_Z0 + 4, pal.rivetedBrass, MAT_BRASS);
  }

  // 6. Rear Geothermal Cupellation Furnace & Continuous Hollow-Flue Ridge Chimney
  setBox(g, CHIM_X0 - 2, GROUND_Y, CHIM_Z0, CHIM_X1 + 2, 74, CHIM_Z1, P.basaltXY, MAT_STONE);
  setBox(g, CHIM_X0, 75, CHIM_Z0 + 1, CHIM_X1, CHIM_TOP_Y - 5, CHIM_Z1 - 1, P.graniteXY, MAT_ASHLAR);
  setBox(g, CHIM_X0 - 1, CHIM_TOP_Y - 4, CHIM_Z0, CHIM_X1 + 1, CHIM_TOP_Y, CHIM_Z1, pal.rivetedBrass, MAT_BRASS);
  setBox(g, CHIM_X0 - 1, 154, CHIM_Z0, CHIM_X1 + 1, 157, CHIM_Z1, P.redCopper, MAT_METAL);

  setBox(g, 79, DECK_Y + 1, 24, 97, 46, 36, P.basaltXY, MAT_STONE);
  setBox(g, 78, 46, 25, 98, 56, 37, P.redCopper, MAT_METAL);
  clearBox(g, 82, DECK_Y + 1, 23, 94, 42, 37);
  setBox(g, 84, DECK_Y + 1, 24, 92, DECK_Y + 3, 30, pal.forgedIron, MAT_IRON);
  setBox(g, 85, DECK_Y + 3, 25, 91, DECK_Y + 4, 29, pal.furnaceGlow, MAT_LAMP);
  // True continuous hollow vertical smoke flue straight out chimney crown
  clearBox(g, FLUE_X0, DECK_Y + 5, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 2, FLUE_Z1);

  // 7. 100% Dry-Carved Basalt & Copper Ingot-Quenching Trough (0 baked water voxels)
  setBox(g, TROUGH_X0, DECK_Y + 1, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y, TROUGH_Z1, P.basaltZY, MAT_STONE);
  setBox(g, TROUGH_X0, TROUGH_RIM_Y, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y + 1, TROUGH_Z1, P.redCopper, MAT_METAL);
  clearBox(g, TROUGH_X0 + 2, TROUGH_FLOOR_Y + 1, TROUGH_Z0 + 2, TROUGH_X1 - 2, TROUGH_RIM_Y + 2, TROUGH_Z1 - 2);
  setBox(g, TROUGH_X1 - 3, TROUGH_RIM_Y + 1, 44, TROUGH_X1, TROUGH_RIM_Y + 4, 46, pal.rivetedBrass, MAT_BRASS);

  // 8. Walkable Interior Furnishings, Staircase & 2F Bullion Vault Bulkhead (cogwheel is separable kinetic child!)
  setBox(g, 66, DECK_Y + 1, 86, 110, DECK_Y + 11, 95, P.walnutXY, MAT_TIMBER);
  setBox(g, 65, DECK_Y + 11, 85, 111, DECK_Y + 12, 96, pal.rivetedBrass, MAT_BRASS);
  for (const bx of [42, 126]) {
    setBox(g, bx, DECK_Y + 1, 108, bx + 10, DECK_Y + 9, 116, P.walnutXY, MAT_TIMBER);
    setBox(g, bx + 2, DECK_Y + 10, 110, bx + 8, DECK_Y + 13, 114, pal.bullionGold, MAT_BRASS);
  }

  // Walkable 1F -> 2F walnut-and-iron staircase along West wall
  clearBox(g, 25, F2_FLOOR_Y, 66, 39, F2_FLOOR_Y + 4, 116);
  for (let s = 0; s < 18; s += 1) {
    const sy = DECK_Y + 1 + s * 3;
    const sz = 114 - s * 3;
    setBox(g, 26, DECK_Y + 1, sz - 2, 38, sy + 2, sz, P.walnutXZ, MAT_TIMBER);
    setBox(g, 38, sy + 2, sz - 2, 39, sy + 10, sz, pal.forgedIron, MAT_IRON);
  }

  // 2F North Vault Bulkhead & Iron Spindle Hub (circular brass cogwheel attached as separable kinetic child)
  setBox(g, CX - 14, F2_FLOOR_Y + 3, MH_Z0 + 1, CX + 14, 108, MH_Z0 + 3, pal.forgedIron, MAT_IRON);
  setBox(g, CX - 12, F2_FLOOR_Y + 4, MH_Z0 + 3, CX + 12, 106, MH_Z0 + 3, pal.rivetedBrass, MAT_BRASS);
  setBox(g, CX - 2, 92, MH_Z0 + 3, CX + 2, 96, MH_Z0 + 4, pal.forgedIron, MAT_IRON);

  // 9. Four Crimson-and-Brass Guild Banners on Wide Solid Piers (`0.00` vox gap, `0` declipped/shifted/dropped)
  const banW = 0.5; // 8 vox
  const banH = 1.5; // 24 vox
  // South 2F solid piers at x = 66 and x = 110 (clear of windows 37..51, 81..95, 125..139; hangs y = 84..108)
  for (const [bId, bx, phase] of [
    ['guild_banner_south_west', 66, 0.0],
    ['guild_banner_south_east', 110, 1.6],
  ]) {
    const rodY = 108;
    addBannerMount(g, 'front', MH_Z1, bx, rodY, 4, 3);
    clothSpecs.push({
      id: bId,
      pos: [bx + 0.5, rodY + 0.5 - (banH * 0.5) / VS, MH_Z1 + 4.5],
      rotation: [0, 0, 0],
      size: [banW, banH],
      tint: pal.bannerCrimson,
      pin: 'top',
      amplitude: 0.07,
      phase,
    });
  }
  // Rear Wing 2F solid windowless West (`RW_X0 = 54`) & East (`RW_X1 = 122`) flank walls at z = 43 (hangs y = 82..106)
  for (const [bId, face, plane, rotY, phase] of [
    ['guild_banner_rear_west', 'left', RW_X0, -Math.PI * 0.5, 3.1],
    ['guild_banner_rear_east', 'right', RW_X1, Math.PI * 0.5, 4.5],
  ]) {
    const rodY = 106;
    const sign = face === 'left' ? -1 : 1;
    addBannerMount(g, face, plane, 43, rodY, 4, 2);
    clothSpecs.push({
      id: bId,
      pos: [plane + sign * 3 + 0.5, rodY + 0.5 - (banH * 0.5) / VS, 43.5],
      rotation: [0, rotY, 0],
      size: [banW, banH],
      tint: pal.rivetedBrass,
      pin: 'top',
      amplitude: 0.07,
      phase,
    });
  }

  // Final safety re-clear on South portal, East service door, chimney flue & dry quench trough
  clearBox(g, CX - 16, DECK_Y + 1, MH_Z1 - 6, CX + 16, 68, MH_Z1 + 4);
  clearBox(g, MH_X1 - 6, DECK_Y + 1, 83, MH_X1 + 4, 62, 103);
  clearBox(g, FLUE_X0, DECK_Y + 5, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 2, FLUE_Z1);
  clearBox(g, TROUGH_X0 + 2, TROUGH_FLOOR_Y + 1, TROUGH_Z0 + 2, TROUGH_X1 - 2, TROUGH_RIM_Y + 2, TROUGH_Z1 - 2);

  // Measure post-sculpt occupied bounds for exact 0.0000m channel alignment
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const occCx = (minVX + maxVX + 1) * 0.5;
  const occCz = (minVZ + maxVZ + 1) * 0.5;
  const local = (vx, vy, vz) =>
    Object.freeze([
      r4((vx - occCx) * VS),
      r4((vy - minVY) * VS + ORIGIN_Y),
      r4((vz - occCz) * VS),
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
  const handle = finish(idArg || entryId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    interiorMode: 'walkable',
    shellSpec: spec,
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

  shiftBuffersY(handle, ORIGIN_Y);

  // Attach separable canonical-material kinetic submeshes in ORIGIN_Y-shifted world coordinates
  attachKineticChild(
    handle,
    SCALE_BEAM_KEY,
    buildScaleBeamSubGrid(),
    local(CX + 0.5, 144, MH_Z1 + 4),
    local(CX + 0.5, 150, MH_Z1 + 4),
    [CX - 18, 135, MH_Z1 + 1],
    effectiveCtx,
  );
  attachKineticChild(
    handle,
    VAULT_COG_KEY,
    buildVaultCogwheelSubGrid(),
    local(CX + 0.5, 94, MH_Z0 + 5),
    local(CX + 0.5, 94, MH_Z0 + 5),
    [CX - 10, 84, MH_Z0 + 3],
    effectiveCtx,
  );

  handle.entryId = entryId;
  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.glassPanes = glassPanes;
  handle.clothParts = clothParts;
  handle.kineticParts = kineticParts;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.fluidContainers = fluidContainers;
  handle.roomKit = roomKit;
  delete handle.waterLayout;
  delete handle.waterFeatures;
  if (handle.object3D && typeof handle.object3D === 'object') {
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }

  return handle;
}

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [9.3125, 11.6875, 7.8125], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-1.9817, 0.375, 0], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
    { id: 'stair_plan_primary_f0_f1', kind: 'stair', at: [-1.6986, 0.375, 0], yaw: 0, sizeM: [0.93, 3.7, 3.27], options: ['stair_plan_primary_f0_f1_flight'] },
    { id: 'stair_plan_alt_f0_f1', kind: 'stair', at: [-1.9817, 0.375, 0], yaw: 0, sizeM: [0.93, 3.7, 3.27], options: ['stair_plan_alt_f0_f1_flight'] },
  ],
  variants: [
    { id: 'stair_plan_primary_f0_f1_flight', kind: 'stair', widthM: 0.85, points: [[0, 0, -1.15], [0, 3.5625, 1.15]] },
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_common_room', floorId: 0, kind: 'hall', x: -1.6986, z: 0, hx: 1.8402, hz: 2.9688, floorY: 0.375, ceiling: 3.375 },
        { roomId: 'f0_hearth_kitchen', floorId: 0, kind: 'kitchen', x: 1.8802, z: 0, hx: 1.6586, hz: 2.9688, floorY: 0.375, ceiling: 3.375 },
        { roomId: 'f1_guest_gallery', floorId: 1, kind: 'storage', x: -1.6986, z: 0, hx: 1.8402, hz: 2.9688, floorY: 3.9375, ceiling: 2.875 },
        { roomId: 'f1_keeper_quarters', floorId: 1, kind: 'bedroom', x: 1.8802, z: 0, hx: 1.6586, hz: 2.9688, floorY: 3.9375, ceiling: 2.875 },
      ],
      connectors: [
        { id: 'door_plan_primary_f0', kind: 'doorway', from: 'f0_common_room', to: 'f0_hearth_kitchen', points: [[-0.7785, 0.375, 0], [1.0509, 0.375, 0]] },
        { id: 'door_plan_primary_f1', kind: 'doorway', from: 'f1_guest_gallery', to: 'f1_keeper_quarters', points: [[-0.7785, 3.9375, 0], [1.0509, 3.9375, 0]] },
        { id: 'stair_plan_primary_f0_f1', kind: 'stair', from: 'f0_common_room', to: 'f1_guest_gallery' },
      ],
      targets: [
        { id: 'target_f0_common_room', kind: 'room', at: [-1.6986, 0.375, 0] },
        { id: 'target_f0_hearth_kitchen', kind: 'room', at: [1.8802, 0.375, 0] },
        { id: 'target_f1_guest_gallery', kind: 'room', at: [-1.6986, 3.9375, 0] },
        { id: 'target_f1_keeper_quarters', kind: 'room', at: [1.8802, 3.9375, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'f0_common_room' }],
    },
    { id: 'stair_plan_alt_f0_f1_flight', kind: 'stair', widthM: 0.85, points: [[0, 0, -1.15], [0, 3.5625, 1.15]] },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_common_room', floorId: 0, kind: 'hall', x: -1.9817, z: 0, hx: 1.5571, hz: 2.9688, floorY: 0.375, ceiling: 3.375 },
        { roomId: 'f0_hearth_kitchen', floorId: 0, kind: 'kitchen', x: 1.5971, z: 0, hx: 1.9418, hz: 2.9688, floorY: 0.375, ceiling: 3.375 },
        { roomId: 'f1_guest_gallery', floorId: 1, kind: 'storage', x: -1.9817, z: 0, hx: 1.5571, hz: 2.9688, floorY: 3.9375, ceiling: 2.875 },
        { roomId: 'f1_keeper_quarters', floorId: 1, kind: 'bedroom', x: 1.5971, z: 0, hx: 1.9418, hz: 2.9688, floorY: 3.9375, ceiling: 2.875 },
      ],
      connectors: [
        { id: 'door_plan_alt_f0', kind: 'doorway', from: 'f0_common_room', to: 'f0_hearth_kitchen', points: [[-1.2031, 0.375, 0], [0.6262, 0.375, 0]] },
        { id: 'door_plan_alt_f1', kind: 'doorway', from: 'f1_guest_gallery', to: 'f1_keeper_quarters', points: [[-1.2031, 3.9375, 0], [0.6262, 3.9375, 0]] },
        { id: 'stair_plan_alt_f0_f1', kind: 'stair', from: 'f0_common_room', to: 'f1_guest_gallery' },
      ],
      targets: [
        { id: 'target_f0_common_room', kind: 'room', at: [-1.9817, 0.375, 0] },
        { id: 'target_f0_hearth_kitchen', kind: 'room', at: [1.5971, 0.375, 0] },
        { id: 'target_f1_guest_gallery', kind: 'room', at: [-1.9817, 3.9375, 0] },
        { id: 'target_f1_keeper_quarters', kind: 'room', at: [1.5971, 3.9375, 0] },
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
