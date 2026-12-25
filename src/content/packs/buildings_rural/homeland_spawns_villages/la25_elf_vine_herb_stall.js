/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/la25_elf_vine_herb_stall.js
 * Unified Single Gold Version (Batch L2-Arch #31) — Emerald Bough / Whitebirch Herbalist Stall:
 * `c6_homeland_elf_vine_herb_stall` (Vine-Woven Herbalist Stall Pavilion / 花藤药摊).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `forged_metal`, `brass`, `iron`, `foliage`,
 *   `silk`, `glaze`, `emissive_lamp`).
 * - Fixes all 11 legacy 6-arg `g.clear(...)` calls -> `g.clearBox(...)` so the rear apothecary
 *   room, connecting archway, 16 botanical lattice windows, and skylight lantern are genuinely open.
 * - Replaces both legacy `lockRoof()` calls with explicit semantic pitched leaf-shingle roof
 *   assembly and carves skylight clerestory glazing strictly AFTER roof construction (`0` occluded).
 * - Preserves slope-ready `GRADE = 14` (`ORIGIN_Y = -0.875m`) grounded mossy-stone plinth,
 *   curved-wood trellis arcade with climbing flowering vines, stepped herb racks, potion counters,
 *   front-right dry-carved limestone herb-rinsing & dew basin (`fluidContainers` + `fluidSources`,
 *   ZERO baked water voxels), and soft firefly night lanterns.
 * - 3 separable canonical-material kinetic child groups (`herb_mortar_sign`,
 *   `herb_drying_bundle_rack`, `herb_canopy_wind_chime`) with exact
 *   `ctx.inspectGrid(subGrid, nodeName, voxelOffset)` registration.
 * - Zero floating/dropped/shifted cloth (`0.00` vox pin gap on forged-iron crossbars with brass
 *   collars at `t = -0.4, 0, +0.4`, all 12 pergola silk gauze drapes/pennants tagged `kind: 'awning'`).
 * - Reconciled 11-socket union (`la25 + p4s2`), `storageProfile.slots === 36` (`12 + 24`),
 *   `roomKit`, and frozen 10-field pure-data `frontageSpec` on all 5 required sites.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { MASTER, finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c6_homeland_elf_vine_herb_stall';
export const entryId = id;

const VS = 1 / 16; // 0.0625m exact binary fraction
const W = 228;
const H = 172;
const D = 176;

const GRADE = 14;
const ORIGIN_Y = -(GRADE * VS); // -0.875m
const FLOOR_1 = GRADE; // 14 -> 0.0m
const PLATE = 78; // +4.0m graceful elven pergola eaves

const PLAN_A = 38;
const PLAN_B = 186;
const PLAN_C = 40;
const PLAN_D = 128;
const PLAN_MID = 112;
const PARTITION_Z = 76; // Separates rear apothecary storage cottage from front open herb stall

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_METAL = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_IRON = 'iron';
const MAT_FOLIAGE = 'foliage';
const MAT_SILK = 'silk';
const MAT_GLAZE = 'glaze';
const MAT_LAMP = 'emissive_lamp';

const SIGN_NODE = 'herb_mortar_sign';
const RACK_NODE = 'herb_drying_bundle_rack';
const CHIME_NODE = 'herb_canopy_wind_chime';

// Occupied bounds nominal center: X = 31..193 (cx = 112.5), Z = 33..143 (cz = 88.5), Y = 0..140
const NOMINAL_CX = 112.5;
const NOMINAL_CZ = 88.5;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const toWorldX = (vx, cx = NOMINAL_CX) => r4((vx - cx) * VS);
const toWorldY = (vy) => r4(vy * VS + ORIGIN_Y);
const toWorldZ = (vz, cz = NOMINAL_CZ) => r4((vz - cz) * VS);

const CLEAR_H_M = r4((PLATE - FLOOR_1) * VS); // 4.0m

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE,
});

// Pure-data dry closed-shell limestone herb-rinsing & dew basin (front-right terrace niche)
// Cavity voxel bounds: x = 175..189, y = 16..21, z = 135..140 (solid limestone floor y = 0..15, walls y = 0..21)
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'forecourt_herb_dew_pool',
    kind: 'herb_rinse_basin',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 314,
    spillRimY: toWorldY(21),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'forecourt_herb_dew_pool_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: toWorldX(182.5), y: toWorldY(21), z: toWorldZ(138) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.22,
      }),
      Object.freeze({
        id: 'forecourt_herb_dew_pool_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: toWorldX(182.5), y: toWorldY(25), z: toWorldZ(135.5) }),
        normal: Object.freeze({ x: 0, y: -0.5, z: 0.866 }),
        radiusM: 0.12,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'forecourt_herb_dew_pool_source',
    kind: 'spout_inlet',
    containerId: 'forecourt_herb_dew_pool',
    flowRateLs: 1.5,
    localPos: Object.freeze({ x: toWorldX(182.5), y: toWorldY(25), z: toWorldZ(135.5) }),
    normal: Object.freeze({ x: 0, y: -0.5, z: 0.866 }),
    radiusM: 0.12,
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.1875,
  depthM: 6.9375,
  storeyHeightsM: Object.freeze([CLEAR_H_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.0625,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'vine_trellis_herb_display_and_dew_basin_arcade',
      planeCoordM: 3.4688,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.1875,
      flushFace: false,
      cornerType: 'mossy_stone_plinth_and_vine_column',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'apothecary_cottage_lattice_and_pier_facade',
      planeCoordM: -3.4688,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.1875,
      flushFace: false,
      cornerType: 'mossy_stone_stepped_pier',
    }),
    Object.freeze({
      side: 'left',
      kind: 'open_herb_counter_and_cottage_side',
      planeCoordM: -5.0938,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 6.9375,
      flushFace: false,
      cornerType: 'vine_trellis_corner_column',
    }),
    Object.freeze({
      side: 'right',
      kind: 'open_herb_counter_and_dew_basin_side',
      planeCoordM: 5.0938,
      normal: Object.freeze([1, 0, 0]),
      spanM: 6.9375,
      flushFace: false,
      cornerType: 'vine_trellis_corner_column',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'south_arched_herb_stall_arcade_entry',
      at: Object.freeze([toWorldX(PLAN_MID), 0, toWorldZ(PLAN_D)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.0,
      clearHeightM: 2.625,
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_elf_vine_herb_stall',
      minX: -5.0938,
      maxX: 5.0938,
      minZ: -3.4688,
      maxZ: 3.4688,
      baseY: ORIGIN_Y,
      topY: 0,
      profile: 'slope_ready_mossy_stone_plinth_with_planters',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'mossy_stone_plinth_and_cottage_dado',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_whitebirch_riverstone_plinth',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([ORIGIN_Y, toWorldY(FLOOR_1 + 15)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
    }),
    Object.freeze({
      zone: 'sage_lime_plaster_and_birch_trellis',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_whitebirch_lime_plaster_half_timber',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([toWorldY(FLOOR_1 + 15), toWorldY(PLATE)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_front_firefly_west', kind: 'hanging_lantern', at: Object.freeze([toWorldX(PLAN_MID - 20), toWorldY(PLATE - 15), toWorldZ(PLAN_D + 5)]) }),
    Object.freeze({ id: 'fix_front_firefly_east', kind: 'hanging_lantern', at: Object.freeze([toWorldX(PLAN_MID + 20), toWorldY(PLATE - 15), toWorldZ(PLAN_D + 5)]) }),
    Object.freeze({ id: 'fix_herb_sign_bracket', kind: 'sign_bracket', at: Object.freeze([toWorldX(34), toWorldY(56), toWorldZ(PLAN_D)]) }),
    Object.freeze({ id: 'fix_dew_rinse_spout', kind: 'fluid_spout', at: Object.freeze([toWorldX(182.5), toWorldY(25), toWorldZ(135.5)]) }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  floors: Object.freeze([0]),
  storyHeightsMeters: Object.freeze([CLEAR_H_M]),
  fluidContainers,
  door: Object.freeze({
    face: 'front',
    x: PLAN_MID,
    y: GRADE,
    z: PLAN_D,
    widthMeters: r4(32 * VS),
    heightMeters: r4(42 * VS),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'elf_herb_stall_arcade',
      name: '花藤药摊敞开柜台通道',
      story: 1,
      floorY: 0,
      ceilingY: r4((PLATE - FLOOR_1 - 3) * VS),
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PARTITION_Z + 2, z1: PLAN_D - 4 }),
    }),
    Object.freeze({
      id: 'elf_apothecary_storage_room',
      name: '后侧配药贮藏小屋',
      story: 1,
      floorY: 0,
      ceilingY: r4((PLATE - FLOOR_1 - 3) * VS),
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PARTITION_Z - 2 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'forecourt_herb_dew_basin',
      kind: 'herb_rinse_basin',
      bedYMeters: toWorldY(16),
      rimYMeters: toWorldY(21),
      surfaceYMeters: toWorldY(20),
      boundsVoxels: Object.freeze({ x0: 175, y0: 16, z0: 135, x1: 189, y1: 21, z1: 140 }),
    }),
  ]),
});

// 3 Separable kinetic parts (valid SurfaceSpec modes)
export const kineticParts = Object.freeze([
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    label: '白桦药叶悬招',
    mode: 'wind',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.16,
    speed: 1.4,
    phase: 0.0,
    pivot: Object.freeze([toWorldX(34), toWorldY(56), toWorldZ(PLAN_D)]),
  }),
  Object.freeze({
    id: RACK_NODE,
    node: RACK_NODE,
    label: '悬吊晒干薄荷草束环',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.28,
    speed: 1.05,
    phase: 0.6,
    pivot: Object.freeze([toWorldX(76), toWorldY(68), toWorldZ(104)]),
  }),
  Object.freeze({
    id: CHIME_NODE,
    node: CHIME_NODE,
    label: '银铜叶纹檐下风铃',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.22,
    speed: 1.9,
    phase: 1.1,
    pivot: Object.freeze([toWorldX(174), toWorldY(68), toWorldZ(PLAN_D + 2)]),
  }),
]);

// Reconciled 11-socket union (la25 + p4s2)
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_main_threshold_door',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.6 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: toWorldZ(PLAN_D) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.6 }), yaw: 3.1416 }),
  }),
  Object.freeze({
    id: 'sock_primary_work_station',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.0697, y: 0, z: 0.2297 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.0697, y: 0, z: -0.5203 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.0697, y: 0, z: 0.2297 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_supply_storage_chest',
    kind: 'storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.0697, y: 0, z: 0.0756 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.0697, y: 0, z: -0.6244 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.0697, y: 0, z: 0.0756 }), yaw: 6.2832 }),
  }),
  Object.freeze({
    id: 'sock_hearth_lantern_light',
    kind: 'light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }),
  }),
  // Preserved p4s2 sockets
  Object.freeze({
    id: 'sock_herb_sign_control',
    role: 'control',
    label: '轻触白桦药叶店招',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(34), y: 0, z: toWorldZ(PLAN_D + 10) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(34), y: toWorldY(48), z: toWorldZ(PLAN_D + 2) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(34), y: 0, z: toWorldZ(PLAN_D + 14) }) }),
  }),
  Object.freeze({
    id: 'sock_herb_drying_cabinet',
    role: 'storage',
    label: '开启通风药草格柜',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_B - 24), y: 0, z: toWorldZ(PLAN_C + 24) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_B - 24), y: toWorldY(FLOOR_1 + 14), z: toWorldZ(PLAN_C + 14) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_B - 24), y: 0, z: toWorldZ(PLAN_C + 28) }) }),
  }),
  Object.freeze({
    id: 'sock_botanical_recipe_board',
    role: 'text',
    label: '查阅林间草药配伍木牌',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_A + 28), y: 0, z: toWorldZ(PLAN_D + 10) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_A + 28), y: toWorldY(FLOOR_1 + 14), z: toWorldZ(PLAN_D + 2) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_A + 28), y: 0, z: toWorldZ(PLAN_D + 14) }) }),
  }),
  Object.freeze({
    id: 'sock_dew_rinse_basin',
    role: 'water',
    label: '在润药滴露石盆漂洗鲜草',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(182.5), y: 0, z: toWorldZ(148) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(182.5), y: toWorldY(21), z: toWorldZ(142) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(182.5), y: 0, z: toWorldZ(150) }) }),
  }),
  Object.freeze({
    id: 'sock_blossom_lantern_switch',
    role: 'light',
    label: '点亮檐角花蕊荧光挂灯',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_A + 14), y: 0, z: toWorldZ(PLAN_D + 10) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_A + 14), y: toWorldY(FLOOR_1 + 18), z: toWorldZ(PLAN_D + 5) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_A + 14), y: 0, z: toWorldZ(PLAN_D + 14) }) }),
  }),
  Object.freeze({
    id: 'sock_glowing_elixir_clue',
    role: 'clue',
    label: '查验微光草药精华瓶',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_A + 26), y: 0, z: toWorldZ(106) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_A + 26), y: toWorldY(FLOOR_1 + 14), z: toWorldZ(PLAN_D - 4) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(PLAN_A + 26), y: 0, z: toWorldZ(102) }) }),
  }),
  Object.freeze({
    id: 'sock_wind_chime_control',
    role: 'control',
    label: '拨响檐下银叶风铃',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(174), y: 0, z: toWorldZ(PLAN_D + 10) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(174), y: toWorldY(56), z: toWorldZ(PLAN_D + 2) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toWorldX(174), y: 0, z: toWorldZ(PLAN_D + 14) }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'homeland_market_stall',
  variantId: 'la25_elf_vine_herb_stall',
  storageProfile: Object.freeze({
    kind: 'apothecary_herb_cabinets',
    slots: 36, // exact sum: 12 + 24
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, toWorldZ(PLAN_D)]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([-1.0697, 0, -0.5203]), domain: 'cooking' }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.0697, 0, -0.6244]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
    Object.freeze({ id: 'port_herb_sign_control', kind: 'control', socket: 'sock_herb_sign_control', node: SIGN_NODE, at: Object.freeze([toWorldX(34), toWorldY(52), toWorldZ(PLAN_D + 2)]) }),
    Object.freeze({ id: 'port_herb_drying_cabinet', kind: 'storage', socket: 'sock_herb_drying_cabinet', at: Object.freeze([toWorldX(PLAN_B - 24), toWorldY(FLOOR_1 + 14), toWorldZ(PLAN_C + 14)]), slots: 24, accepts: Object.freeze(['dried_herbs', 'honey_jars', 'moss_powder', 'elixirs']) }),
    Object.freeze({ id: 'port_botanical_recipe_board', kind: 'text', socket: 'sock_botanical_recipe_board', at: Object.freeze([toWorldX(PLAN_A + 28), toWorldY(FLOOR_1 + 14), toWorldZ(PLAN_D + 2)]) }),
    Object.freeze({ id: 'port_dew_rinse_basin', kind: 'water', socket: 'sock_dew_rinse_basin', at: Object.freeze([toWorldX(182.5), toWorldY(21), toWorldZ(138)]) }),
    Object.freeze({ id: 'port_blossom_lantern_switch', kind: 'light', socket: 'sock_blossom_lantern_switch', at: Object.freeze([toWorldX(PLAN_A + 14), toWorldY(FLOOR_1 + 18), toWorldZ(PLAN_D + 5)]) }),
    Object.freeze({ id: 'port_glowing_elixir_clue', kind: 'clue', socket: 'sock_glowing_elixir_clue', at: Object.freeze([toWorldX(PLAN_A + 26), toWorldY(FLOOR_1 + 14), toWorldZ(PLAN_D - 4)]) }),
    Object.freeze({ id: 'port_wind_chime_control', kind: 'control', socket: 'sock_wind_chime_control', node: CHIME_NODE, at: Object.freeze([toWorldX(174), toWorldY(58), toWorldZ(PLAN_D + 2)]) }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '花藤药摊',
  nameEn: 'Vine-Woven Herbalist Stall Pavilion',
  shortName: 'elf_vine_herb_stall',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  familyId: 'homeland_market_stall',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  minY: ORIGIN_Y,
  doorClearWidthM: r3(32 * VS),
  frontageSpec,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'building',
  voxelSizeMeters: VS,
  frontageSpec,
});

function orthoPaint(kind, hex, plane, opts = {}) {
  const fn = paint(kind, hex, { plane, ...opts });
  const qAxis = opts.quantizeNormal ?? 2;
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

function measureOccupiedCenter(g) {
  const { dimX, dimY, dimZ, cells } = g;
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
        if (!cells[zOff + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
    minY,
  };
}

function shiftHandleByGrade(handle, gradeMeters) {
  if (!handle) return;
  const dy = -gradeMeters;
  const buffers = handle.object3D?.buffers;
  if (Array.isArray(buffers)) {
    for (let i = 0; i < buffers.length; i += 1) {
      const buf = buffers[i];
      const pos = buf?.positions;
      if (pos) {
        for (let k = 0; k < pos.length; k += 3) {
          pos[k + 1] += dy;
        }
      }
      if (buf?.bounds?.min) buf.bounds.min.y = r4(buf.bounds.min.y + dy);
      if (buf?.bounds?.max) buf.bounds.max.y = r4(buf.bounds.max.y + dy);
    }
  }
  if (handle.object3D?.bounds?.min) handle.object3D.bounds.min.y = r4(handle.object3D.bounds.min.y + dy);
  if (handle.object3D?.bounds?.max) handle.object3D.bounds.max.y = r4(handle.object3D.bounds.max.y + dy);
  if (handle.bounds && handle.bounds !== handle.object3D?.bounds) {
    if (handle.bounds.min) handle.bounds.min.y = r4(handle.bounds.min.y + dy);
    if (handle.bounds.max) handle.bounds.max.y = r4(handle.bounds.max.y + dy);
  }
  handle.groundOffsetY = 0;
}

function makePalette() {
  return {
    mossStoneXY: orthoPaint('ashlar', 0x67756a, 'xy', { courseH: 6, blockW: 14 }),
    mossStoneZY: orthoPaint('ashlar', 0x67756a, 'zy', { courseH: 6, blockW: 14 }),
    mossStoneXZ: orthoPaint('ashlar', 0x6d7b70, 'xz', { blockW: 10, blockD: 10 }),
    mossStoneFlat: 0x67756a,
    mossCapXZ: orthoPaint('ashlar', 0x89998a, 'xz', { blockW: 10, blockD: 10 }),
    mossCapFlat: 0x89998a,
    flagstoneXZ: orthoPaint('ashlar', 0x7b877d, 'xz', { blockW: 10, blockD: 10 }),
    plasterXY: orthoPaint('plaster', 0xdfeadb, 'xy', { variance: 0.06 }),
    plasterZY: orthoPaint('plaster', 0xdfeadb, 'zy', { variance: 0.06 }),
    silverWoodXY: orthoPaint('timber', 0xc9be9e, 'xy'),
    silverWoodFlat: 0xc9be9e,
    heartWoodFlat: 0x6e5138,
    barkDarkFlat: 0x473524,
    leafTile: orthoPaint('tile', 0x3b6e4a, 'xz', { courseH: 4, blockW: 8 }),
    leafTrim: orthoPaint('tile', 0x2a5237, 'xz', { courseH: 4, blockW: 8 }),
    leafGold: 0x7da852,
    brassBright: 0xc9a04c,
    ironDark: 0x323942,
    vineDark: 0x2d5e35,
    vineLeaf: 0x4b8749,
    blossomPink: 0xe695b3,
    blossomLilac: 0xb78ce6,
    blossomGold: 0xebd167,
    driedHerb: 0x859150,
    vialEmerald: 0x49c28a,
    vialAmber: 0xde9c3a,
    vialAzure: 0x4fa3d9,
    vialRose: 0xd9668c,
    fireflyGlow: 0xb8ff9e,
  };
}

function addFireflyLantern(g, x, y, z, mat) {
  clampBox(g, x, y + 3, z, x, y + 7, z, mat.barkDarkFlat, MAT_TIMBER);
  clampBox(g, x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, mat.leafTrim, MAT_TILE);
  clampBox(g, x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, mat.fireflyGlow, MAT_LAMP);
  clampBox(g, x - 2, y - 2, z - 2, x + 2, y - 2, z + 2, mat.brassBright, MAT_BRASS);
}

function addVineCluster(g, x, y0, y1, z, blossomColor, mat) {
  for (let y = y0; y <= y1; y += 3) {
    const dx = ((y - y0) % 6 === 0) ? 1 : -1;
    clampBox(g, x + dx - 1, y, z - 1, x + dx + 1, y + 2, z + 1, (y % 2 === 0) ? mat.vineLeaf : mat.vineDark, MAT_FOLIAGE);
    if ((y - y0) % 9 === 0) {
      clampBox(g, x + dx, y + 1, z + 1, x + dx + 1, y + 2, z + 2, blossomColor, MAT_FOLIAGE);
    }
  }
}

function addPotionDisplay(g, x0, y0, z0, mat) {
  const vials = [mat.vialEmerald, mat.vialAmber, mat.vialAzure, mat.vialRose];
  for (let i = 0; i < 4; i += 1) {
    const vx = x0 + i * 4;
    clampBox(g, vx, y0, z0, vx + 1, y0 + 3, z0 + 1, vials[i], MAT_GLAZE);
    clampBox(g, vx, y0 + 4, z0, vx + 1, y0 + 4, z0 + 1, mat.silverWoodFlat, MAT_TIMBER);
  }
}

function addBannerMount(g, face, plane, uCenter, rodY, halfW, outD, mat) {
  const wf = semanticWallFrame(g, face, plane, MAT_IRON);
  wf(uCenter - halfW + 1, rodY - 1, 0, uCenter - halfW + 2, rodY + 1, outD, mat.ironDark, MAT_IRON);
  wf(uCenter + halfW - 2, rodY - 1, 0, uCenter + halfW - 1, rodY + 1, outD, mat.ironDark, MAT_IRON);
  wf(uCenter - halfW - 1, rodY, outD, uCenter + halfW + 1, rodY + 1, outD + 1, mat.ironDark, MAT_IRON);
  for (const frac of [-0.4, 0, 0.4]) {
    const cu = Math.round(uCenter + frac * (halfW * 2));
    wf(cu - 1, rodY, outD, cu + 1, rodY + 1, outD + 1, mat.brassBright, MAT_BRASS);
  }
}

function carveLatticeWindow(g, face, plane, uCenter, y0, halfW, height, mat, glassSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const wf = semanticWallFrame(g, face, plane, MAT_TIMBER);
  const y1 = y0 + height;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;

  // 1. Sill, jambs & crown lintel FIRST
  wf(u0 - 2, y0 - 2, -1, u1 + 2, y0 - 1, 2, mat.mossCapFlat, MAT_ASHLAR);
  wf(u0 - 2, y0, 0, u0 - 1, y1, 2, mat.heartWoodFlat, MAT_TIMBER);
  wf(u1 + 1, y0, 0, u1 + 2, y1, 2, mat.heartWoodFlat, MAT_TIMBER);
  wf(u0 - 2, y1 + 1, -1, u1 + 2, y1 + 2, 2, mat.silverWoodFlat, MAT_TIMBER);

  // 2. Carve full unobstructed cavity AFTER frame (d = -5..+2) using g.clearBox!
  const p0 = side ? [plane + sign * -5, y0, u0] : [u0, y0, plane + sign * -5];
  const p1 = side ? [plane + sign * 2, y1, u1] : [u1, y1, plane + sign * 2];
  g.clearBox(
    Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2]),
  );

  // 3. Exterior floral elven cross-lattice mullions strictly at d = 0..1 (clear of glass at d = -3.0)
  const yMid = y0 + Math.floor(height * 0.5);
  wf(uCenter, y0, 0, uCenter, y1, 1, mat.silverWoodFlat, MAT_TIMBER);
  wf(u0, yMid, 0, u1, yMid, 1, mat.silverWoodFlat, MAT_TIMBER);
  wf(uCenter - 1, yMid - 1, 0, uCenter + 1, yMid + 1, 1, mat.brassBright, MAT_BRASS);

  // 4. Register translucent glass pane cleanly inside empty air reveal at d = -3.0 (0% occlusion)
  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: y0 + height * 0.5 + 0.5,
    d: -3.0,
    size: [r4((halfW * 2 - 1) * VS), r4((height - 1) * VS)],
    tint: 0xd8f5e6,
    opacity: 0.42,
  });
}

// Separable canonical-material kinetic submeshes
function buildHerbSignSubGrid(mat) {
  const sg = new VoxelCraftGrid(11, 13, 5, { voxelSizeMeters: VS });
  sg.box(4, 11, 1, 6, 12, 3, mat.brassBright, MAT_BRASS);
  sg.box(1, 2, 1, 9, 10, 3, mat.silverWoodFlat, MAT_TIMBER);
  sg.box(3, 3, 0, 7, 9, 4, mat.vineLeaf, MAT_FOLIAGE);
  sg.box(4, 5, 0, 6, 7, 4, mat.blossomPink, MAT_SILK);
  sg.box(3, 0, 1, 7, 1, 3, mat.brassBright, MAT_BRASS);
  return sg;
}

function buildDryingRackSubGrid(mat) {
  const sg = new VoxelCraftGrid(13, 12, 13, { voxelSizeMeters: VS });
  sg.box(5, 8, 5, 7, 11, 7, mat.heartWoodFlat, MAT_TIMBER);
  sg.box(1, 7, 1, 11, 8, 11, mat.silverWoodFlat, MAT_TIMBER);
  sg.clearBox(4, 7, 4, 8, 8, 8);
  for (const [hx, hz] of [[2, 2], [8, 2], [2, 8], [8, 8]]) {
    sg.box(hx, 2, hz, hx + 2, 6, hz + 2, mat.vineLeaf, MAT_FOLIAGE);
    sg.box(hx, 0, hz, hx + 2, 1, hz + 2, mat.blossomLilac, MAT_FOLIAGE);
  }
  return sg;
}

function buildCanopyChimeSubGrid(mat) {
  const sg = new VoxelCraftGrid(8, 12, 8, { voxelSizeMeters: VS });
  sg.box(3, 9, 3, 4, 11, 4, mat.brassBright, MAT_BRASS);
  sg.box(1, 7, 1, 6, 8, 6, mat.silverWoodFlat, MAT_TIMBER);
  for (const [cx0, cz0, cy0] of [[1, 1, 0], [5, 1, 1], [1, 5, 2], [5, 5, 0]]) {
    sg.box(cx0, cy0, cz0, cx0 + 1, 6, cz0 + 1, mat.brassBright, MAT_BRASS);
  }
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, centerMeters, voxelOffset, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    pivotOrigin: 'center',
  });
  const [px, py, pz] = centerMeters;
  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += px;
      pos[i + 1] += py;
      pos[i + 2] += pz;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.x += px;
      buf.bounds.min.y += py;
      buf.bounds.min.z += pz;
      buf.bounds.max.x += px;
      buf.bounds.max.y += py;
      buf.bounds.max.z += pz;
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
    userData: { kineticNode: nodeName, pivot: centerMeters },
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
  const effectiveCtx = { ...ctx, lodLevel: ctx?.lodLevel ?? ctx?.lod ?? 0 };
  const g = grid(W, H, D, VS);
  const mat = makePalette();

  const stampFront = semanticWallFrame(g, 'front', PLAN_D, MAT_TIMBER);
  const stampRearStone = semanticWallFrame(g, 'rear', PLAN_C, MAT_ASHLAR);
  const stampLeftStone = semanticWallFrame(g, 'left', PLAN_A, MAT_ASHLAR);
  const stampRightStone = semanticWallFrame(g, 'right', PLAN_B, MAT_ASHLAR);
  const stampLeftWood = semanticWallFrame(g, 'left', PLAN_A, MAT_TIMBER);
  const stampRightWood = semanticWallFrame(g, 'right', PLAN_B, MAT_TIMBER);

  // =========================================================================
  // 1. MOSSY STONE PLINTH, FLOWERBED PLANTER, DRY DEW BASIN & ENTRY STEPS
  // =========================================================================
  clampBox(g, PLAN_A - 6, 0, PLAN_C - 6, PLAN_B + 6, 6, PLAN_D + 6, mat.mossStoneXZ, MAT_STONE);
  clampBox(g, PLAN_A - 4, 6, PLAN_C - 4, PLAN_B + 4, GRADE - 1, PLAN_D + 4, mat.mossStoneXY, MAT_STONE);
  clampBox(g, PLAN_A - 5, GRADE - 1, PLAN_C - 5, PLAN_B + 5, GRADE, PLAN_D + 5, mat.mossCapXZ, MAT_ASHLAR);
  clampBox(g, PLAN_A + 2, FLOOR_1, PLAN_C + 2, PLAN_B - 2, FLOOR_1, PLAN_D - 2, mat.flagstoneXZ, MAT_ASHLAR);

  // Front mossy stone steps grounded to gy = 0
  for (let step = 0; step < 5; step += 1) {
    const sy = Math.max(2, GRADE - step * 2 - 2);
    clampBox(g, PLAN_MID - 22, 0, PLAN_D + 5 + step * 2, PLAN_MID + 22, sy, PLAN_D + 6 + step * 2, mat.mossStoneXY, MAT_STONE);
    clampBox(g, PLAN_MID - 22, sy, PLAN_D + 5 + step * 2, PLAN_MID + 22, sy, PLAN_D + 6 + step * 2, mat.mossCapFlat, MAT_ASHLAR);
  }

  // Front-left mossy stone flowerbed planter base (100% solid to gy = 0)
  clampBox(g, PLAN_A - 6, 0, PLAN_D + 5, PLAN_A + 14, GRADE + 6, PLAN_D + 14, mat.mossStoneXY, MAT_STONE);
  clampBox(g, PLAN_A - 7, GRADE + 6, PLAN_D + 4, PLAN_A + 15, GRADE + 7, PLAN_D + 15, mat.mossCapFlat, MAT_ASHLAR);
  clampBox(g, PLAN_A - 4, GRADE + 7, PLAN_D + 6, PLAN_A + 12, GRADE + 11, PLAN_D + 13, mat.vineLeaf, MAT_FOLIAGE);
  clampBox(g, PLAN_A - 2, GRADE + 11, PLAN_D + 7, PLAN_A + 3, GRADE + 13, PLAN_D + 11, mat.blossomPink, MAT_FOLIAGE);
  clampBox(g, PLAN_A + 5, GRADE + 11, PLAN_D + 8, PLAN_A + 10, GRADE + 13, PLAN_D + 12, mat.blossomLilac, MAT_FOLIAGE);

  // Front-right DRY CLOSED-SHELL limestone herb-rinsing & dew basin (ZERO static water voxels!)
  clampBox(g, PLAN_B - 14, 0, PLAN_D + 5, PLAN_B + 6, GRADE + 7, PLAN_D + 14, mat.mossStoneXY, MAT_ASHLAR);
  clampBox(g, PLAN_B - 15, GRADE + 6, PLAN_D + 4, PLAN_B + 7, GRADE + 7, PLAN_D + 15, mat.mossCapFlat, MAT_ASHLAR);
  // Carve dry closed-shell basin cavity x = 175..189, y = 16..21, z = 135..140
  g.clearBox(175, 16, 135, 189, 24, 140);
  clampBox(g, 175, 0, 135, 189, 15, 140, mat.mossStoneXZ, MAT_STONE);
  // Bronze dew spout pillar at north rim of basin
  clampBox(g, 180, GRADE + 1, PLAN_D + 2, 184, GRADE + 13, PLAN_D + 5, mat.mossStoneFlat, MAT_ASHLAR);
  clampBox(g, 181, GRADE + 10, PLAN_D + 5, 183, GRADE + 11, PLAN_D + 8, mat.brassBright, MAT_BRASS);

  // =========================================================================
  // 2. REAR APOTHECARY PREPARATION & STORAGE COTTAGE (ALL g.clearBox!)
  // =========================================================================
  clampBox(g, PLAN_A, GRADE + 1, PLAN_C, PLAN_B, PLATE, PARTITION_Z, mat.plasterXY, MAT_PLASTER);
  clampBox(g, PLAN_A, GRADE + 1, PLAN_C, PLAN_A + 3, PLATE, PARTITION_Z, mat.plasterZY, MAT_PLASTER);
  clampBox(g, PLAN_B - 3, GRADE + 1, PLAN_C, PLAN_B, PLATE, PARTITION_Z, mat.plasterZY, MAT_PLASTER);
  // Walkable interior cavity (g.clearBox!)
  g.clearBox(PLAN_A + 4, FLOOR_1 + 1, PLAN_C + 4, PLAN_B - 4, PLATE - 3, PARTITION_Z - 4);
  // Connecting arched doorway between rear apothecary room and front open herb stall arcade
  g.clearBox(PLAN_MID - 10, FLOOR_1 + 1, PARTITION_Z - 5, PLAN_MID + 10, FLOOR_1 + 32, PARTITION_Z + 2);
  clampBox(g, PLAN_MID - 12, FLOOR_1 + 1, PARTITION_Z - 2, PLAN_MID - 10, FLOOR_1 + 33, PARTITION_Z + 1, mat.heartWoodFlat, MAT_TIMBER);
  clampBox(g, PLAN_MID + 10, FLOOR_1 + 1, PARTITION_Z - 2, PLAN_MID + 12, FLOOR_1 + 33, PARTITION_Z + 1, mat.heartWoodFlat, MAT_TIMBER);
  clampBox(g, PLAN_MID - 13, FLOOR_1 + 32, PARTITION_Z - 2, PLAN_MID + 13, FLOOR_1 + 35, PARTITION_Z + 1, mat.silverWoodFlat, MAT_TIMBER);

  // Mossy stone dado wainscoting around rear cottage
  clampBox(g, PLAN_A - 2, FLOOR_1 + 1, PLAN_C - 2, PLAN_B + 2, FLOOR_1 + 13, PARTITION_Z + 1, mat.mossStoneXY, MAT_STONE);
  g.clearBox(PLAN_A + 4, FLOOR_1 + 1, PLAN_C + 4, PLAN_B - 4, FLOOR_1 + 13, PARTITION_Z - 4);
  g.clearBox(PLAN_MID - 10, FLOOR_1 + 1, PARTITION_Z - 5, PLAN_MID + 10, FLOOR_1 + 14, PARTITION_Z + 3);
  clampBox(g, PLAN_A - 2, FLOOR_1 + 13, PLAN_C - 2, PLAN_B + 2, FLOOR_1 + 15, PARTITION_Z + 1, mat.mossCapFlat, MAT_ASHLAR);
  g.clearBox(PLAN_A + 4, FLOOR_1 + 13, PLAN_C + 4, PLAN_B - 4, FLOOR_1 + 15, PARTITION_Z - 4);
  g.clearBox(PLAN_MID - 10, FLOOR_1 + 13, PARTITION_Z - 5, PLAN_MID + 10, FLOOR_1 + 16, PARTITION_Z + 3);

  // Mid-wall silver-wood belt & rear stepped mossy-stone piers + trailing vines
  clampBox(g, PLAN_A - 2, 46, PLAN_C - 2, PLAN_B + 2, 48, PARTITION_Z + 1, mat.heartWoodFlat, MAT_TIMBER);
  g.clearBox(PLAN_A + 4, 46, PLAN_C + 4, PLAN_B - 4, 48, PARTITION_Z - 4);
  for (const bx of [PLAN_A + 14, PLAN_A + 46, PLAN_MID - 16, PLAN_MID + 16, PLAN_B - 46, PLAN_B - 14]) {
    steppedPier(stampRearStone, { center: bx, base: 0, spring: 44, half: 3, stone: mat.mossStoneFlat, trim: mat.mossCapFlat });
    clampBox(g, bx - 2, 45, PLAN_C - 3, bx + 2, PLATE, PLAN_C, mat.heartWoodFlat, MAT_TIMBER);
    addVineCluster(g, bx, 26, 70, PLAN_C - 3, (bx % 4 === 0) ? mat.blossomPink : mat.blossomLilac, mat);
  }

  // =========================================================================
  // 3. CURVED-WOOD TRELLIS ARCADE, STEPPED HERB RACKS & POTION COUNTERS
  // =========================================================================
  const frontPostsX = [PLAN_A + 2, PLAN_A + 26, PLAN_A + 50, PLAN_MID - 20, PLAN_MID + 20, PLAN_B - 50, PLAN_B - 26, PLAN_B - 2];
  for (let i = 0; i < frontPostsX.length; i += 1) {
    const px = frontPostsX[i];
    clampBox(g, px - 4, 0, PLAN_D - 4, px + 4, GRADE + 10, PLAN_D + 4, mat.mossStoneFlat, MAT_STONE);
    clampBox(g, px - 5, GRADE + 10, PLAN_D - 5, px + 5, GRADE + 12, PLAN_D + 5, mat.mossCapFlat, MAT_ASHLAR);
    clampBox(g, px - 2, GRADE + 12, PLAN_D - 2, px + 2, PLATE, PLAN_D + 2, mat.heartWoodFlat, MAT_TIMBER);
    clampBox(g, px - 3, GRADE + 26, PLAN_D - 3, px + 3, GRADE + 28, PLAN_D + 3, mat.silverWoodFlat, MAT_TIMBER);
    clampBox(g, px - 3, PLATE - 18, PLAN_D - 3, px + 3, PLATE - 15, PLAN_D + 4, mat.silverWoodFlat, MAT_TIMBER);
    clampBox(g, px - 3, PLATE - 8, PLAN_D - 3, px + 3, PLATE, PLAN_D + 3, mat.barkDarkFlat, MAT_TIMBER);
    if (i % 2 === 0 || i === frontPostsX.length - 1) {
      addVineCluster(g, px, GRADE + 16, PLATE - 8, PLAN_D + 3, (i % 4 === 0) ? mat.blossomPink : mat.blossomGold, mat);
    }
  }

  // Kinetic signboard cantilevered timber bracket off front-left corner
  clampBox(g, 31, 56, PLAN_D - 1, PLAN_A, 58, PLAN_D + 1, mat.heartWoodFlat, MAT_TIMBER);
  clampBox(g, 33, 55, PLAN_D - 1, 35, 56, PLAN_D + 1, mat.brassBright, MAT_BRASS);

  // Side arcade columns + rear stepped piers
  for (const sx of [PLAN_A + 2, PLAN_B - 2]) {
    const outSign = sx < PLAN_MID ? -1 : 1;
    for (const sz of [PARTITION_Z, 102]) {
      clampBox(g, sx - 4, 0, sz - 4, sx + 4, GRADE + 10, sz + 4, mat.mossStoneFlat, MAT_STONE);
      clampBox(g, sx - 5, GRADE + 10, sz - 5, sx + 5, GRADE + 12, sz + 5, mat.mossCapFlat, MAT_ASHLAR);
      clampBox(g, sx - 2, GRADE + 12, sz - 2, sx + 2, PLATE, sz + 2, mat.heartWoodFlat, MAT_TIMBER);
      clampBox(g, sx - 3, GRADE + 26, sz - 3, sx + 3, GRADE + 28, sz + 3, mat.silverWoodFlat, MAT_TIMBER);
      clampBox(g, sx - 3, PLATE - 8, sz - 3, sx + 3, PLATE, sz + 3, mat.barkDarkFlat, MAT_TIMBER);
      addVineCluster(g, sx + outSign * 3, GRADE + 18, PLATE - 10, sz, mat.blossomLilac, mat);
    }
  }
  for (const bz of [PLAN_C + 10, PLAN_C + 26]) {
    steppedPier(stampLeftStone, { center: bz, base: 0, spring: 44, half: 3, stone: mat.mossStoneFlat, trim: mat.mossCapFlat });
    steppedPier(stampRightStone, { center: bz, base: 0, spring: 44, half: 3, stone: mat.mossStoneFlat, trim: mat.mossCapFlat });
  }

  // Carved silver-wood & heartwood top ring-beam + organic eaves brackets on all 4 facades
  clampBox(g, PLAN_A - 3, PLATE - 6, PLAN_C - 3, PLAN_B + 3, PLATE, PLAN_D + 3, mat.barkDarkFlat, MAT_TIMBER);
  g.clearBox(PLAN_A + 3, PLATE - 6, PLAN_C + 3, PLAN_B - 3, PLATE, PLAN_D - 3);
  for (let cx = PLAN_A + 6; cx <= PLAN_B - 6; cx += 10) {
    clampBox(g, cx - 1, PLATE - 9, PLAN_D + 1, cx + 1, PLATE - 6, PLAN_D + 5, mat.silverWoodFlat, MAT_TIMBER);
    clampBox(g, cx - 1, PLATE - 9, PLAN_C - 5, cx + 1, PLATE - 6, PLAN_C - 1, mat.silverWoodFlat, MAT_TIMBER);
  }
  for (let cz = PLAN_C + 6; cz <= PLAN_D - 6; cz += 10) {
    clampBox(g, PLAN_A - 5, PLATE - 9, cz - 1, PLAN_A - 1, PLATE - 6, cz + 1, mat.silverWoodFlat, MAT_TIMBER);
    clampBox(g, PLAN_B + 1, PLATE - 9, cz - 1, PLAN_B + 5, PLATE - 6, cz + 1, mat.silverWoodFlat, MAT_TIMBER);
  }

  // Graceful Curved-Wood Trellis Arches on Front, Left & Right open bays
  for (const [cx, rad] of [[PLAN_A + 14, 10], [PLAN_A + 38, 10], [PLAN_MID, 16], [PLAN_B - 38, 10], [PLAN_B - 14, 10]]) {
    archRing(stampFront, { center: cx, spring: PLATE - 18, radius: rad, thickness: 3, depth: 4, stone: mat.silverWoodFlat, joint: mat.heartWoodFlat, key: mat.blossomGold });
  }
  for (const [x0, x1] of [[PLAN_A + 4, PLAN_MID - 22], [PLAN_MID + 22, PLAN_B - 4]]) {
    clampBox(g, x0, PLATE - 21, PLAN_D - 1, x1, PLATE - 18, PLAN_D + 3, mat.heartWoodFlat, MAT_TIMBER);
    clampBox(g, x0, PLATE - 18, PLAN_D, x1, PLATE - 16, PLAN_D + 2, mat.vineLeaf, MAT_FOLIAGE);
    for (let hx = x0 + 6; hx <= x1 - 6; hx += 8) {
      clampBox(g, hx - 1, PLATE - 28, PLAN_D + 1, hx + 1, PLATE - 21, PLAN_D + 3, (hx % 16 === 0) ? mat.driedHerb : mat.vineLeaf, MAT_FOLIAGE);
      clampBox(g, hx, PLATE - 29, PLAN_D + 2, hx, PLATE - 27, PLAN_D + 3, (hx % 16 === 0) ? mat.blossomLilac : mat.blossomPink, MAT_FOLIAGE);
    }
  }
  for (const cz of [89, 115]) {
    archRing(stampLeftWood, { center: cz, spring: PLATE - 16, radius: 10, thickness: 3, depth: 4, stone: mat.silverWoodFlat, joint: mat.heartWoodFlat, key: mat.blossomPink });
    archRing(stampRightWood, { center: cz, spring: PLATE - 16, radius: 10, thickness: 3, depth: 4, stone: mat.silverWoodFlat, joint: mat.heartWoodFlat, key: mat.blossomLilac });
  }
  for (const [sideX, outSign] of [[PLAN_A, -1], [PLAN_B, 1]]) {
    const x0 = Math.min(sideX - outSign, sideX + outSign * 3);
    const x1 = Math.max(sideX - outSign, sideX + outSign * 3);
    clampBox(g, x0, PLATE - 21, PARTITION_Z + 4, x1, PLATE - 18, PLAN_D - 4, mat.heartWoodFlat, MAT_TIMBER);
    for (let sz = PARTITION_Z + 10; sz <= PLAN_D - 10; sz += 8) {
      clampBox(g, sideX + outSign, PLATE - 27, sz - 1, sideX + outSign * 2, PLATE - 21, sz + 1, mat.driedHerb, MAT_FOLIAGE);
    }
  }

  // Front Stepped Herb Drying Racks & Potion Vial Display Counters
  for (const [x0, x1] of [[PLAN_A + 6, PLAN_MID - 24], [PLAN_MID + 24, PLAN_B - 6]]) {
    clampBox(g, x0, 0, PLAN_D - 6, x1, GRADE + 11, PLAN_D + 4, mat.mossStoneXY, MAT_STONE);
    clampBox(g, x0 - 1, GRADE + 11, PLAN_D - 7, x1 + 1, GRADE + 13, PLAN_D + 5, mat.silverWoodFlat, MAT_TIMBER);
    for (let rx = x0 + 6; rx <= x1 - 6; rx += 12) {
      clampBox(g, rx - 2, 0, PLAN_D + 4, rx + 2, GRADE + 11, PLAN_D + 6, mat.mossCapFlat, MAT_ASHLAR);
    }
    clampBox(g, x0 + 2, GRADE + 13, PLAN_D - 5, x1 - 2, GRADE + 18, PLAN_D - 1, mat.heartWoodFlat, MAT_TIMBER);
    clampBox(g, x0 + 4, GRADE + 18, PLAN_D - 5, x1 - 4, GRADE + 22, PLAN_D - 3, mat.silverWoodFlat, MAT_TIMBER);
    clampBox(g, x0 + 6, GRADE + 22, PLAN_D - 5, x0 + 18, GRADE + 24, PLAN_D - 3, mat.driedHerb, MAT_FOLIAGE);
    clampBox(g, x1 - 18, GRADE + 22, PLAN_D - 5, x1 - 6, GRADE + 24, PLAN_D - 3, mat.vineLeaf, MAT_FOLIAGE);
    clampBox(g, x0 + 20, GRADE + 22, PLAN_D - 5, x0 + 28, GRADE + 24, PLAN_D - 3, mat.blossomPink, MAT_FOLIAGE);
    addPotionDisplay(g, x0 + 6, GRADE + 14, PLAN_D + 1, mat);
    addPotionDisplay(g, x1 - 20, GRADE + 14, PLAN_D + 1, mat);
  }
  // Dual-side herb display counters grounded solidly to gy = 0
  for (const [sideX, outSign] of [[PLAN_A, -1], [PLAN_B, 1]]) {
    const x0 = Math.min(sideX - outSign * 6, sideX + outSign * 4);
    const x1 = Math.max(sideX - outSign * 6, sideX + outSign * 4);
    clampBox(g, x0, 0, PARTITION_Z + 6, x1, GRADE + 11, PLAN_D - 8, mat.mossStoneZY, MAT_STONE);
    clampBox(g, x0 - 1, GRADE + 11, PARTITION_Z + 5, x1 + 1, GRADE + 13, PLAN_D - 7, mat.silverWoodFlat, MAT_TIMBER);
    clampBox(g, sideX - 2, GRADE + 14, PARTITION_Z + 10, sideX + 2, GRADE + 17, PARTITION_Z + 22, mat.driedHerb, MAT_FOLIAGE);
    clampBox(g, sideX - 2, GRADE + 14, PLAN_D - 24, sideX + 2, GRADE + 17, PLAN_D - 12, mat.blossomLilac, MAT_FOLIAGE);
  }

  // =========================================================================
  // 4. WALKABLE INTERIOR: APOTHECARY WORKBENCH, HERB CABINETS & FIREFLY LANTERNS
  // =========================================================================
  clampBox(g, PLAN_A + 10, FLOOR_1 + 1, PLAN_C + 8, PLAN_A + 38, FLOOR_1 + 12, PLAN_C + 18, mat.heartWoodFlat, MAT_TIMBER);
  clampBox(g, PLAN_A + 9, FLOOR_1 + 12, PLAN_C + 7, PLAN_A + 39, FLOOR_1 + 13, PLAN_C + 19, mat.silverWoodFlat, MAT_TIMBER);
  addPotionDisplay(g, PLAN_A + 14, FLOOR_1 + 14, PLAN_C + 12, mat);
  clampBox(g, PLAN_B - 38, FLOOR_1 + 1, PLAN_C + 8, PLAN_B - 10, FLOOR_1 + 26, PLAN_C + 16, mat.heartWoodFlat, MAT_TIMBER);
  clampBox(g, PLAN_B - 36, FLOOR_1 + 8, PLAN_C + 9, PLAN_B - 12, FLOOR_1 + 12, PLAN_C + 16, mat.driedHerb, MAT_FOLIAGE);
  clampBox(g, PLAN_B - 36, FLOOR_1 + 16, PLAN_C + 9, PLAN_B - 12, FLOOR_1 + 20, PLAN_C + 16, mat.blossomPink, MAT_FOLIAGE);

  for (const bx of [PLAN_A + 26, PLAN_MID - 20, PLAN_MID + 20, PLAN_B - 26]) {
    clampBox(g, bx - 2, PLATE - 5, PLAN_C + 4, bx + 2, PLATE - 2, PLAN_D - 2, mat.silverWoodFlat, MAT_TIMBER);
  }

  // Soft Firefly Lanterns
  addFireflyLantern(g, PLAN_MID - 20, PLATE - 15, PLAN_D + 5, mat);
  addFireflyLantern(g, PLAN_MID + 20, PLATE - 15, PLAN_D + 5, mat);
  addFireflyLantern(g, PLAN_A + 14, PLATE - 15, PLAN_D + 5, mat);
  addFireflyLantern(g, PLAN_B - 14, PLATE - 15, PLAN_D + 5, mat);
  addFireflyLantern(g, PLAN_A - 4, PLATE - 15, 102, mat);
  addFireflyLantern(g, PLAN_B + 4, PLATE - 15, 102, mat);
  addFireflyLantern(g, PLAN_A + 30, PLATE - 15, PLAN_C - 4, mat);
  addFireflyLantern(g, PLAN_B - 30, PLATE - 15, PLAN_C - 4, mat);

  // =========================================================================
  // 5. EXPLICIT SEMANTIC LEAF-SHINGLE SLOPING ROOF & BOTANICAL SKYLIGHT LANTERN
  // =========================================================================
  const midZ = 84; // (PLAN_C + PLAN_D) / 2
  const halfZ = 44;
  const over = 7;
  const rise = 32;
  for (let dz = 0; dz <= halfZ + over; dz += 1) {
    const kick = dz > halfZ ? Math.round((dz - halfZ) * 0.45) : 0;
    const ry = Math.round(PLATE + rise - (dz / halfZ) * rise + kick);
    const zN = midZ - dz;
    const zS = midZ + dz;
    const col = dz % 3 === 0 ? mat.leafTile : mat.leafTrim;
    clampBox(g, PLAN_A - over, ry, zN, PLAN_B + over, ry + 2, zN, col, MAT_TILE);
    clampBox(g, PLAN_A - over, ry, zS, PLAN_B + over, ry + 2, zS, col, MAT_TILE);
    if (dz <= halfZ && ry > PLATE + 1) {
      clampBox(g, PLAN_A, PLATE + 1, zN, PLAN_A + 3, ry - 1, zN, mat.plasterZY, MAT_PLASTER);
      clampBox(g, PLAN_A, PLATE + 1, zS, PLAN_A + 3, ry - 1, zS, mat.plasterZY, MAT_PLASTER);
      clampBox(g, PLAN_B - 3, PLATE + 1, zN, PLAN_B, ry - 1, zN, mat.plasterZY, MAT_PLASTER);
      clampBox(g, PLAN_B - 3, PLATE + 1, zS, PLAN_B, ry - 1, zS, mat.plasterZY, MAT_PLASTER);
    }
  }
  clampBox(g, PLAN_A - 7, PLATE + 1, PLAN_D + 4, PLAN_B + 7, PLATE + 3, PLAN_D + 7, mat.leafGold, MAT_TIMBER);
  clampBox(g, PLAN_A - 7, PLATE + 1, PLAN_C - 7, PLAN_B + 7, PLATE + 3, PLAN_C - 4, mat.leafGold, MAT_TIMBER);
  clampBox(g, PLAN_A - 7, PLATE + 31, 83, PLAN_B + 7, PLATE + 35, 85, mat.silverWoodFlat, MAT_TIMBER);

  for (const gx of [PLAN_A - 1, PLAN_B + 1]) {
    clampBox(g, gx, PLATE, 83, gx, PLATE + 31, 85, mat.silverWoodFlat, MAT_TIMBER);
    clampBox(g, gx, PLATE + 11, 64, gx, PLATE + 13, 104, mat.heartWoodFlat, MAT_TIMBER);
    clampBox(g, gx, PLATE + 21, 73, gx, PLATE + 23, 95, mat.heartWoodFlat, MAT_TIMBER);
    clampBox(g, gx - 1, PLATE + 34, 83, gx + 1, PLATE + 42, 85, mat.brassBright, MAT_BRASS);
  }

  // Botanical Clerestory Skylight Lantern straddling the ridge (explicit semantic pitched roof)
  const lanX0 = PLAN_MID - 24;
  const lanX1 = PLAN_MID + 24;
  const lanZ0 = 75;
  const lanZ1 = 93;
  const lanBase = PLATE + 22;
  const lanPlate = PLATE + 42;
  clampBox(g, lanX0, lanBase, lanZ0, lanX1, lanPlate, lanZ1, mat.silverWoodXY, MAT_TIMBER);
  g.clearBox(lanX0 + 3, lanBase + 2, lanZ0 + 3, lanX1 - 3, lanPlate - 2, lanZ1 - 3);
  for (const cx of [lanX0, PLAN_MID, lanX1]) {
    clampBox(g, cx - 1, lanBase, lanZ0 - 1, cx + 1, lanPlate, lanZ0 + 1, mat.heartWoodFlat, MAT_TIMBER);
    clampBox(g, cx - 1, lanBase, lanZ1 - 1, cx + 1, lanPlate, lanZ1 + 1, mat.heartWoodFlat, MAT_TIMBER);
  }
  const lanHalfZ = 9;
  const lanOver = 4;
  const lanRise = 11;
  for (let dz = 0; dz <= lanHalfZ + lanOver; dz += 1) {
    const ry = Math.round(lanPlate + lanRise - (dz / lanHalfZ) * lanRise);
    const zN = midZ - dz;
    const zS = midZ + dz;
    clampBox(g, lanX0 - lanOver, ry, zN, lanX1 + lanOver, ry + 1, zN, mat.leafTrim, MAT_TILE);
    clampBox(g, lanX0 - lanOver, ry, zS, lanX1 + lanOver, ry + 1, zS, mat.leafTrim, MAT_TILE);
    if (dz <= lanHalfZ && ry > lanPlate + 1) {
      clampBox(g, lanX0, lanPlate + 1, zN, lanX0 + 2, ry - 1, zN, mat.silverWoodFlat, MAT_TIMBER);
      clampBox(g, lanX0, lanPlate + 1, zS, lanX0 + 2, ry - 1, zS, mat.silverWoodFlat, MAT_TIMBER);
      clampBox(g, lanX1 - 2, lanPlate + 1, zN, lanX1, ry - 1, zN, mat.silverWoodFlat, MAT_TIMBER);
      clampBox(g, lanX1 - 2, lanPlate + 1, zS, lanX1, ry - 1, zS, mat.silverWoodFlat, MAT_TIMBER);
    }
  }
  clampBox(g, PLAN_MID - 1, lanPlate + 11, 83, PLAN_MID + 1, lanPlate + 20, 85, mat.brassBright, MAT_BRASS);
  clampBox(g, PLAN_MID - 3, lanPlate + 16, 83, PLAN_MID + 3, lanPlate + 18, 85, mat.blossomPink, MAT_FOLIAGE);

  // =========================================================================
  // 6. CARVE 16 LATTICE GLASS PANES (AFTER ROOFS!) & 12 SILK DRAPES (0.00 GAP)
  // =========================================================================
  const glassSpecs = [];
  const clothSpecs = [];

  for (const wx of [PLAN_A + 30, PLAN_A + 62, PLAN_B - 62, PLAN_B - 30]) {
    carveLatticeWindow(g, 'rear', PLAN_C, wx, FLOOR_1 + 19, 6, 17, mat, glassSpecs);
  }
  carveLatticeWindow(g, 'rear', PLAN_C, PLAN_MID, FLOOR_1 + 19, 6, 17, mat, glassSpecs);
  carveLatticeWindow(g, 'rear', PLAN_C, PLAN_MID, FLOOR_1 + 41, 6, 12, mat, glassSpecs);

  carveLatticeWindow(g, 'left', PLAN_A, PLAN_C + 18, FLOOR_1 + 19, 5, 17, mat, glassSpecs);
  carveLatticeWindow(g, 'left', PLAN_A, PLAN_C + 18, FLOOR_1 + 42, 5, 12, mat, glassSpecs);
  carveLatticeWindow(g, 'right', PLAN_B, PLAN_C + 18, FLOOR_1 + 19, 5, 17, mat, glassSpecs);
  carveLatticeWindow(g, 'right', PLAN_B, PLAN_C + 18, FLOOR_1 + 42, 5, 12, mat, glassSpecs);

  carveLatticeWindow(g, 'front', PARTITION_Z, PLAN_A + 34, FLOOR_1 + 19, 7, 16, mat, glassSpecs);
  carveLatticeWindow(g, 'front', PARTITION_Z, PLAN_B - 34, FLOOR_1 + 19, 7, 16, mat, glassSpecs);

  for (const wx of [PLAN_MID - 12, PLAN_MID + 12]) {
    carveLatticeWindow(g, 'front', lanZ1, wx, lanBase + 5, 5, 10, mat, glassSpecs);
    carveLatticeWindow(g, 'rear', lanZ0, wx, lanBase + 5, 5, 10, mat, glassSpecs);
  }

  // 12 Silk Gauze Pergola Awning Drapes & Herbalist Guild Valances (`kind: 'awning'`, 0.00 vox pin gap!)
  const valH = 0.6875; // 11 vox -> hangs y = 63..74 (clearance 3.0625m)
  const valHalfVox = (valH * 0.5) / VS;
  const rodY = PLATE - 4; // 74

  for (const [ax, tint, phase] of [
    [PLAN_A + 14, 0xa8d4ad, 0.2],
    [PLAN_A + 30, 0xf2e4eb, 0.8],
    [PLAN_A + 48, 0xa8d4ad, 1.4],
    [PLAN_B - 48, 0xf2e4eb, 2.0],
    [PLAN_B - 30, 0xa8d4ad, 2.6],
    [PLAN_B - 14, 0xf2e4eb, 3.2],
  ]) {
    addBannerMount(g, 'front', PLAN_D + 3, ax, rodY, 5, 1, mat);
    clothSpecs.push({
      kind: 'awning',
      pos: [ax + 0.5, rodY + 0.5 - valHalfVox, PLAN_D + 4.5],
      size: [0.625, valH],
      rotation: [0, 0, 0],
      tint,
      phase,
    });
  }

  // 4 Side silk gauze awning drapes (2 left + 2 right)
  for (const [az, tint, pL, pR] of [[89, 0xa8d4ad, 0.5, 1.7], [115, 0xf2e4eb, 2.9, 4.1]]) {
    addBannerMount(g, 'left', PLAN_A - 3, az, rodY, 5, 1, mat);
    clothSpecs.push({
      kind: 'awning',
      pos: [PLAN_A - 4.5, rodY + 0.5 - valHalfVox, az + 0.5],
      size: [0.625, valH],
      rotation: [0, -Math.PI * 0.5, 0],
      tint,
      phase: pL,
    });
    addBannerMount(g, 'right', PLAN_B + 3, az, rodY, 5, 1, mat);
    clothSpecs.push({
      kind: 'awning',
      pos: [PLAN_B + 4.5, rodY + 0.5 - valHalfVox, az + 0.5],
      size: [0.625, valH],
      rotation: [0, Math.PI * 0.5, 0],
      tint,
      phase: pR,
    });
  }

  // 2 Herbalist Guild pennants flanking central arched entrance (`kind: 'awning'`, iron rod + brass collars)
  const penH = 0.875; // 14 vox -> hangs y = 59..73 (clearance 2.8125m)
  const penHalfVox = (penH * 0.5) / VS;
  for (const [px, phase] of [[PLAN_MID - 20, 1.1], [PLAN_MID + 20, 3.6]]) {
    addBannerMount(g, 'front', PLAN_D + 3, px, PLATE - 5, 4, 1, mat);
    clothSpecs.push({
      kind: 'awning',
      pos: [px + 0.5, (PLATE - 5) + 0.5 - penHalfVox, PLAN_D + 4.5],
      size: [0.5, penH],
      rotation: [0, 0, 0],
      tint: 0x4c9e66,
      phase,
    });
  }

  // Measure exact occupied bounds AFTER all sculpting
  const occ = measureOccupiedCenter(g);
  const local = (gx, gy, gz) => Object.freeze([
    r4((gx - occ.cx) * VS),
    r4((gy - GRADE) * VS),
    r4((gz - occ.cz) * VS),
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
        opacity: gs.opacity,
      });
    }),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs) => Object.freeze({
      kind: cs.kind,
      position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
      rotation: Object.freeze(cs.rotation.map((v) => r4(v))),
      size: Object.freeze(cs.size),
      tint: cs.tint,
      pin: 'top',
      amplitude: 0.08,
      phase: cs.phase,
    })),
  );

  const foundationMeta = Object.freeze({
    gradeVoxels: GRADE,
    depthMeters: GRADE * VS,
    minY: ORIGIN_Y,
    slopeSkirt: true,
    solidFootings: true,
    planterBedFootings: true,
  });

  const shellSpec = Object.freeze({
    id: idArg || entryId,
    category: 'building',
    stories: 1,
    voxelSizeMeters: VS,
    plan: facadePlan,
    rooms: interiorMeta.rooms,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
  });

  effectiveCtx.inspectGrid?.(g, 'root');
  const handle = finish(idArg || entryId, g, effectiveCtx, {
    craftTier: MASTER,
    spec,
    moduleMeta,
    frontageSpec,
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    kineticParts,
    fluidContainers,
    fluidSources,
    groundOffsetY: 0,
  });

  shiftHandleByGrade(handle, GRADE * VS);

  // Attach 3 separable canonical-material kinetic child groups
  const signGrid = buildHerbSignSubGrid(mat);
  const rackGrid = buildDryingRackSubGrid(mat);
  const chimeGrid = buildCanopyChimeSubGrid(mat);

  attachKineticChild(handle, SIGN_NODE, signGrid, local(34, 49, PLAN_D), [29, 43, PLAN_D - 2], effectiveCtx);
  attachKineticChild(handle, RACK_NODE, rackGrid, local(76, 61, 104), [70, 55, 98], effectiveCtx);
  attachKineticChild(handle, CHIME_NODE, chimeGrid, local(174, 61, PLAN_D + 2), [170, 55, PLAN_D - 2], effectiveCtx);

  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.atomicSpec = atomicSpec;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.fluidContainers = fluidContainers;
  handle.fluidSources = fluidSources;
  delete handle.waterLayout;
  delete handle.waterFeatures;
  if (handle.object3D && typeof handle.object3D === 'object') {
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }

  return handle;
}

const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [10.1875, 8.8125, 6.9375], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [-2.168, 0, 0], yaw: 0, sizeM: [0.8, 1.4, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_hearth_hall', floorId: 0, kind: 'hall', x: -1.8582, z: 0, hx: 2.0131, hz: 2.6363, floorY: 0, ceiling: 3.25 },
        { roomId: 'f0_pantry_store', floorId: 0, kind: 'storage', x: 2.0531, z: 0, hx: 1.8182, hz: 2.6363, floorY: 0, ceiling: 3.25 },
      ],
      connectors: [{ id: 'door_plan_primary_f0', kind: 'doorway', from: 'f0_hearth_hall', to: 'f0_pantry_store', points: [[-0.8516, 0, 0], [1.144, 0, 0]] }],
      targets: [{ id: 'target_f0_hearth_hall', kind: 'room', at: [-1.8582, 0, 0] }, { id: 'target_f0_pantry_store', kind: 'room', at: [2.0531, 0, 0] }],
      parts: [{ id: 'finish_trim', roomId: 'f0_hearth_hall' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'residential',
      rooms: [
        { roomId: 'f0_hearth_hall', floorId: 0, kind: 'hall', x: -2.168, z: 0, hx: 1.7034, hz: 2.6363, floorY: 0, ceiling: 3.25 },
        { roomId: 'f0_pantry_store', floorId: 0, kind: 'storage', x: 1.7434, z: 0, hx: 2.1279, hz: 2.6363, floorY: 0, ceiling: 3.25 },
      ],
      connectors: [{ id: 'door_plan_alt_f0', kind: 'doorway', from: 'f0_hearth_hall', to: 'f0_pantry_store', points: [[-1.3163, 0, 0], [0.6795, 0, 0]] }],
      targets: [{ id: 'target_f0_hearth_hall', kind: 'room', at: [-2.168, 0, 0] }, { id: 'target_f0_pantry_store', kind: 'room', at: [1.7434, 0, 0] }],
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
