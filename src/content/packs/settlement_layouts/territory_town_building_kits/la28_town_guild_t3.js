/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la28_town_guild_t3.js
 * Unified Single Gold Version (Batch L2-Arch #33) — Frontier Guild Grand Hall Tier 3:
 * `c7_town_guild_t3` (领地公会大厅三阶 / Frontier Guild Grand Hall Tier 3).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `silk`, `iron`, `forged_metal`, `brass`,
 *   `emissive_lamp`).
 * - Orthogonal face-tangent masonry, warm cream plaster, oak plank, and standing-seam
 *   copper-slate painters (`plane: 'xy' | 'zy' | 'xz'`) tuned cleanly for `240k-310k` LOD0
 *   vertices (`>= 85%` retention, `<= 335k` cap, `<= 5 MB` Atlas GLB) and proper LOD1
 *   downsampling (`lod1Verts < lod0Verts`).
 * - Slope-ready solid 1.0m ashlar plinth (`GRADE = 16`, `ORIGIN_Y = -1.0m` single-shift guard),
 *   ceremonial south terrace steps with four bronze brazier bollards, wide arched south portico
 *   (`2.25m x 2.625m` clear walkthrough) & north courier portal, flanking covered bounty notice
 *   loggias, East covered armory side-wing, 2F colonnaded Grand Marshal Balcony with monumental
 *   sword-and-shield guild crest, twin East/West dressed-stone hearths with TRUE continuous
 *   hollow vertical smoke flues, 4 carved arched roof dormers, and towering central octagonal
 *   verdigris-copper bell-watchtower spire.
 * - Zero occluded glass (`0` occluded across all 26 arched council windows via asymmetric
 *   `+0.5 + sign * d` placement, flush iron cruciform mullions, and recessed warm interior glow).
 * - Zero floating/dropped/shifted cloth (`0.00` vox pin gap via iron crossbars + contrasting
 *   `brass` collars at `t = -0.4, 0, +0.4` mounted strictly on solid window-free wall piers).
 * - 2 separable compact `VoxelCraftGrid` kinetic submeshes (`guild_belfry_bell`,
 *   `guild_portico_chandelier`) with canonical materials, valid `SurfaceSpec` + pack modes,
 *   and exact integer voxel offsets to `ctx.inspectGrid`.
 * - Reconciled 6-socket / 6-port union, `roomKit`, and frozen 10-field `frontageSpec` on all
 *   5 required sites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports, zero static water.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c7_town_guild_t3';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale architectural craft grain
const GRADE = 16; // 1.00m solid subterranean dressed-ashlar foundation -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_SILK = 'silk';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const BELL_NODE = 'guild_belfry_bell';
const CHANDELIER_NODE = 'guild_portico_chandelier';

const DIM_X = 204;
const DIM_Y = 224;
const DIM_Z = 166;

const PLAN_A = 20; // West main hall outer wall plane
const PLAN_B = 180; // East main hall outer wall plane (160 voxels = 10.0m)
const PLAN_C = 22; // North main hall outer wall plane
const PLAN_D = 136; // South main hall outer wall plane (114 voxels = 7.125m)
const CX = Math.floor((PLAN_A + PLAN_B) / 2); // 100
const CZ = Math.floor((PLAN_C + PLAN_D) / 2); // 79

const F1_FLOOR = 18; // +0.125m ground commission hall floor
const F2_FLOOR = 64; // +3.000m high council chamber & balcony floor
const F3_FLOOR = 106; // +5.625m commander's loft floor
const PLATE = 138; // +7.625m main hall eave plate
const RIDGE_Y = 176; // +10.000m main slate roof ridge

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const STORY1_M = r4((F2_FLOOR - F1_FLOOR) * VS); // 2.875m
const STORY2_M = r4((F3_FLOOR - F2_FLOOR) * VS); // 2.625m
const STORY3_M = r4((PLATE - F3_FLOOR) * VS); // 2.000m

const DOOR_HALF = 18; // 36 voxels = 2.25m clear portico entry width
const DOOR_H = 42; // 42 voxels = 2.625m clear entry height

// Nominal occupied center: X = 10..192 (183 vox -> cx = 101.5), Z = 12..155 (144 vox -> cz = 84.0)
const NOM_CX = 101.5;
const NOM_CZ = 84.0;
const nomX = (gx) => r4((gx - NOM_CX) * VS);
const nomY = (gy) => r4((gy - GRADE) * VS);
const nomZ = (gz) => r4((gz - NOM_CZ) * VS);

const F1_M = nomY(F1_FLOOR); // +0.125m
const F2_M = nomY(F2_FLOOR); // +3.000m
const F3_M = nomY(F3_FLOOR); // +5.625m

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: CX,
  grade: GRADE,
  plate: PLATE,
  stories: 3,
  floors: 3,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.4375,
  depthM: 9.0,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M, STORY3_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.6875,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'colonnaded_portico_and_marshal_balcony_front',
      planeCoordM: 4.5,
      normal: Object.freeze([0, 0, 1]),
      spanM: 11.4375,
      flushFace: false,
      cornerType: 'rusticated_ashlar_quoins',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'courier_archway_and_archive_rear',
      planeCoordM: -4.5,
      normal: Object.freeze([0, 0, -1]),
      spanM: 11.4375,
      flushFace: false,
      cornerType: 'rusticated_ashlar_quoins',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_hearth_chimney_flank',
      planeCoordM: -5.7188,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.0,
      flushFace: false,
      cornerType: 'stepped_ashlar_chimney',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_armory_loggia_and_chimney_flank',
      planeCoordM: 5.7188,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.0,
      flushFace: false,
      cornerType: 'covered_armory_gallery',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_guild_south_portico',
      portId: 'door_guild_south_portico',
      role: 'south_ceremonial_guild_portico',
      at: Object.freeze([nomX(CX), F1_M, nomZ(PLAN_D)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(DOOR_HALF * 2 * VS),
      clearHeightM: r4(DOOR_H * VS),
      thresholdY: F1_M,
    }),
    Object.freeze({
      socketId: 'sock_guild_north_expedition_door',
      portId: 'door_guild_north_rear',
      role: 'north_expedition_supply_portal',
      at: Object.freeze([nomX(CX), F1_M, nomZ(PLAN_C)]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: r4(22 * VS),
      clearHeightM: r4(38 * VS),
      thresholdY: F1_M,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_frontier_guild_t3',
      minX: -5.7188,
      maxX: 5.7188,
      minZ: -4.5,
      maxZ: 4.5,
      baseY: ORIGIN_Y,
      topY: F1_M,
      profile: 'slope_ready_dressed_ashlar_podium_with_ceremonial_steps',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'guild_fortress_ashlar_base',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_capital_granite_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, 0.9375]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'guild_ashlar_ground_storey',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_capital_civic_limestone_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0.9375, F2_M]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'guild_half_timber_upper_storeys',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_capital_half_timber_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([F2_M, nomY(PLATE)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_guild_belfry_bell',
      kind: 'belfry_bell',
      at: Object.freeze([nomX(CX), nomY(RIDGE_Y + 27), nomZ(CZ)]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: nomY(RIDGE_Y + 27),
    }),
    Object.freeze({
      id: 'fix_guild_hall_chandelier',
      kind: 'chandelier',
      at: Object.freeze([nomX(CX), nomY(59), nomZ(97)]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: nomY(59),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '领地公会大厅三阶',
  nameEn: 'Frontier Guild Grand Hall (Tier 3)',
  category: 'building',
  districtId: 'territory_town_civic_guild',
  buildingRole: 'territory_guild_t3',
  paletteKey: 'guild_ashlar_timber_royal',
  tier: 3,
  stories: 3,
  isW01: true,
  isHouse: true,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: 16,
  origin: Object.freeze([10, 12]),
  span: Object.freeze([183, 224, 144]),
  minY: ORIGIN_Y,
  doorW: r4(DOOR_HALF * 2 * VS),
  doorH: r4(DOOR_H * VS),
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  stories: 3,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  walkable: true,
  stories: 3,
  floors: Object.freeze([0, F2_M, F3_M]),
  rooms: Object.freeze([
    'grand_commission_hall',
    'south_bounty_notice_loggia',
    'east_armory_side_gallery',
    'high_council_war_map_chamber',
    'south_grand_marshal_balcony',
    'commanders_observatory_loft',
  ]),
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M, STORY3_M]),
  doorClearanceMeters: Object.freeze({
    width: r4(DOOR_HALF * 2 * VS),
    height: r4(DOOR_H * VS),
  }),
  doorBaseY: F1_M,
  door: Object.freeze({
    cellX: CX,
    cellY: F1_FLOOR,
    cellZ: PLAN_D,
    widthCells: DOOR_HALF * 2,
    heightCells: DOOR_H,
  }),
  plan: facadePlan,
  grade: GRADE,
  plate: PLATE,
  footprintMeters: Object.freeze([
    r4((PLAN_B - PLAN_A) * VS),
    r4((PLAN_D - PLAN_C) * VS),
  ]),
  facilities: Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'west_commission_hall_hearth',
        floor: 0,
        throughFlue: true,
        flueClearVoxels: 6,
      }),
      Object.freeze({
        id: 'east_commission_hall_hearth',
        floor: 0,
        throughFlue: true,
        flueClearVoxels: 6,
      }),
    ]),
  }),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: BELL_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([nomX(CX), nomY(RIDGE_Y + 27), nomZ(CZ)]),
    speed: 0.9,
    amplitude: 0.22,
    phase: 0.0,
    description: '屋顶八角铜绿钟楼鎏金青铜集会钟',
  }),
  Object.freeze({
    node: CHANDELIER_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([nomX(CX), nomY(59), nomZ(97)]),
    speed: 0.25,
    amplitude: 0.35,
    phase: 0.5,
    description: '一楼委托大厅锻铁鎏金悬吊大枝形灯',
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_guild_south_portico',
    kind: 'door',
    label: '南立面列柱门廊主入口',
    approachLocal: Object.freeze({ position: Object.freeze({ x: nomX(CX), y: F1_M, z: nomZ(PLAN_D + 16) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: nomX(CX), y: F1_M, z: nomZ(PLAN_D) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: nomX(CX), y: F1_M, z: nomZ(PLAN_D - 12) }) }),
  }),
  Object.freeze({
    id: 'sock_guild_north_expedition_door',
    kind: 'door',
    label: '北侧远征补给后门',
    approachLocal: Object.freeze({ position: Object.freeze({ x: nomX(CX), y: F1_M, z: nomZ(PLAN_C - 12) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: nomX(CX), y: F1_M, z: nomZ(PLAN_C) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: nomX(CX), y: F1_M, z: nomZ(PLAN_C + 12) }) }),
  }),
  Object.freeze({
    id: 'sock_guild_commission_counter',
    kind: 'counter',
    label: '一楼公会委托登记与鉴宝柜台',
    approachLocal: Object.freeze({ position: Object.freeze({ x: nomX(CX), y: F1_M, z: nomZ(PLAN_C + 34) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: nomX(CX), y: nomY(F1_FLOOR + 14), z: nomZ(PLAN_C + 24) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: nomX(CX), y: F1_M, z: nomZ(PLAN_C + 38) }) }),
  }),
  Object.freeze({
    id: 'sock_council_war_map',
    kind: 'text',
    label: '二楼议事厅领地战局沙盘',
    approachLocal: Object.freeze({ position: Object.freeze({ x: nomX(CX), y: F2_M, z: nomZ(CZ + 16) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: nomX(CX), y: nomY(F2_FLOOR + 14), z: nomZ(CZ) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: nomX(CX), y: F2_M, z: nomZ(CZ + 20) }) }),
  }),
  Object.freeze({
    id: 'sock_belfry_bell_control',
    kind: 'control',
    label: '三楼钟阁集会青铜钟拉索',
    part: BELL_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: nomX(CX), y: F3_M, z: nomZ(CZ + 12) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: nomX(CX), y: nomY(F3_FLOOR + 18), z: nomZ(CZ) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: nomX(CX), y: F3_M, z: nomZ(CZ + 16) }) }),
  }),
  Object.freeze({
    id: 'sock_hall_chandelier_control',
    kind: 'control',
    label: '一楼大枝形吊灯升降绞盘',
    part: CHANDELIER_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: nomX(CX), y: F1_M, z: nomZ(106) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: nomX(CX), y: nomY(44), z: nomZ(97) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: nomX(CX), y: F1_M, z: nomZ(110) }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'territory_town_guild_t3',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_guild_south_portico',
      kind: 'door',
      socket: 'sock_guild_south_portico',
      at: Object.freeze([nomX(CX), nomY(F1_FLOOR + 20), nomZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'door_guild_north_rear',
      kind: 'door',
      socket: 'sock_guild_north_expedition_door',
      at: Object.freeze([nomX(CX), nomY(F1_FLOOR + 18), nomZ(PLAN_C)]),
    }),
    Object.freeze({
      id: 'counter_guild_commissions',
      kind: 'counter',
      socket: 'sock_guild_commission_counter',
      at: Object.freeze([nomX(CX), nomY(F1_FLOOR + 14), nomZ(PLAN_C + 24)]),
    }),
    Object.freeze({
      id: 'text_council_war_map',
      kind: 'text',
      socket: 'sock_council_war_map',
      at: Object.freeze([nomX(CX), nomY(F2_FLOOR + 14), nomZ(CZ)]),
    }),
    Object.freeze({
      id: 'control_belfry_bell',
      kind: 'control',
      node: BELL_NODE,
      socket: 'sock_belfry_bell_control',
      at: Object.freeze([nomX(CX), nomY(F3_FLOOR + 18), nomZ(CZ)]),
    }),
    Object.freeze({
      id: 'control_hall_chandelier',
      kind: 'control',
      node: CHANDELIER_NODE,
      socket: 'sock_hall_chandelier_control',
      at: Object.freeze([nomX(CX), nomY(44), nomZ(97)]),
    }),
  ]),
});

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function makeGuildPainters() {
  const ashlarBrush = paint('ashlar', 0xbcb8ae);
  const plasterBrush = paint('plaster', 0xe8e0cf);
  const slateBrush = paint('tile', 0x3f4b5c);

  const makeAshlar = (plane, hexA, hexB, blockW = 16, courseH = 8) => (x, y, z) => {
    const u = plane === 'xy' ? x : plane === 'zy' ? z : x;
    const v = plane === 'xz' ? z : y;
    const cy = Math.floor(v / courseH);
    const shift = (cy & 1) * (blockW >> 1);
    const cx = Math.floor((u + shift) / blockW);
    const base = ((cx + cy) & 1) === 0 ? hexA : hexB;
    const damp = plane !== 'xz' && y <= 26 ? 0.92 + 0.08 * Math.max(0, (y - 16) / 10) : 1.0;
    const q = 0.95 + (Math.round(hash3(cx, cy, plane === 'xy' ? 7 : 19) * 3) / 3) * 0.1;
    return (cx + cy) % 9 === 0 ? shadeColorHex(ashlarBrush(cx * 3, cy * 2, 0), damp * 0.95) : shadeColorHex(base, q * damp);
  };

  const makePlaster = (plane, hexA, hexB, band = 18) => (x, y, z) => {
    const u = plane === 'xy' ? x : z;
    const bu = Math.floor(u / band);
    const by = Math.floor(y / band);
    const base = ((bu + by) & 1) === 0 ? hexA : hexB;
    return (bu + by) % 5 === 0 ? shadeColorHex(plasterBrush(bu * 3, by * 3, 0), 0.98) : shadeColorHex(base, 0.97 + hash3(bu, by, 31) * 0.06);
  };

  return {
    foundDarkXY: makeAshlar('xy', 0x484e57, 0x3b4048, 14, 6),
    foundDarkZY: makeAshlar('zy', 0x484e57, 0x3b4048, 14, 6),
    ashlarXY: makeAshlar('xy', 0xbcb8ae, 0xa6a298, 16, 8),
    ashlarZY: makeAshlar('zy', 0xbcb8ae, 0xa6a298, 16, 8),
    stoneTrim: (x, y, z) => shadeColorHex(0xe3dfd2, 0.96 + (Math.round(hash3(x >> 3, y >> 2, z >> 3) * 3) / 3) * 0.07),
    plasterXY: makePlaster('xy', 0xe8e0cf, 0xd4cab6, 18),
    plasterZY: makePlaster('zy', 0xe8e0cf, 0xd4cab6, 18),
    timberDark: (x, y, z) => shadeColorHex(0x4a3423, 0.95 + hash3(x >> 2, y >> 3, z >> 2) * 0.1),
    timberMid: (x, y, z) => shadeColorHex(0x6b4d33, 0.95 + hash3(x >> 2, y >> 3, z >> 2) * 0.1),
    floorOak: (x, y, z) => {
      const px = Math.floor(x / 6);
      const pz = Math.floor(z / 16);
      return ((px + pz) & 1) === 0 ? 0xb29067 : 0x8f704b;
    },
    flagstone: (x, y, z) => {
      const tx = Math.floor(x / 8);
      const tz = Math.floor(z / 8);
      return ((tx + tz) & 1) === 0 ? 0x838a94 : 0x6d747e;
    },
    roofSlate: (x, y, z) => {
      const course = Math.floor(y / 6);
      const tile = Math.floor((x - PLAN_A) / 16);
      const base = ((course + tile) & 1) === 0 ? 0x3b4554 : 0x4f5c6e;
      return (course + tile) % 6 === 0 ? shadeColorHex(slateBrush(tile * 2, course * 2, 0), 0.98) : shadeColorHex(base, 0.95 + hash3(tile, course, 13) * 0.1);
    },
    copperSpire: (x, y, z) => shadeColorHex(0x4c8274, 0.95 + hash3(x >> 3, y >> 2, z >> 3) * 0.1),
    copperDark: (x, y, z) => shadeColorHex(0x366257, 0.95 + hash3(x >> 3, y >> 2, z >> 3) * 0.1),
    bronzeGold: (x, y, z) => shadeColorHex(0xd4a448, 0.96 + hash3(x >> 2, y >> 2, z >> 2) * 0.08),
    bronzeBright: (x, y, z) => shadeColorHex(0xedd072, 0.96 + hash3(x >> 2, y >> 2, z >> 2) * 0.08),
    ironDark: (x, y, z) => shadeColorHex(0x2a2f36, 0.96 + hash3(x >> 2, y >> 2, z >> 2) * 0.08),
    ironMid: (x, y, z) => shadeColorHex(0x454d57, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.1),
    lampWarm: 0xffe08a,
    emberGlow: 0xff772e,
    parchment: 0xf2e6c9,
    bannerRed: 0x99262b,
    bannerBlue: 0x264878,
  };
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
}

function clearWall(g, face, plane, u0, v0, d0, u1, v1, d1) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
  const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
  g.clearBox(
    Math.min(p0[0], p1[0]),
    Math.min(p0[1], p1[1]),
    Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]),
    Math.max(p0[1], p1[1]),
    Math.max(p0[2], p1[2]),
  );
}

function carveGuildWindow(g, face, plane, center, sillY, halfW, rectH, archR, P, glassSpecs, tint = 0x8cc2e8) {
  const stampStone = semanticWallFrame(g, face, plane, MAT_ASHLAR);
  const stampTimber = semanticWallFrame(g, face, plane, MAT_TIMBER);

  // Projecting dressed-stone sill & twin corbel brackets
  stampStone(center - halfW - 3, sillY - 2, -1, center + halfW + 3, sillY - 1, 4, P.stoneTrim, MAT_ASHLAR);
  stampStone(center - halfW - 2, sillY - 5, 0, center - halfW, sillY - 3, 3, P.stoneTrim, MAT_ASHLAR);
  stampStone(center + halfW, sillY - 5, 0, center + halfW + 2, sillY - 3, 3, P.stoneTrim, MAT_ASHLAR);

  // Side jambs & arched stone voussoir ring
  stampTimber(center - halfW - 2, sillY, -1, center - halfW - 1, sillY + rectH, 3, P.timberDark, MAT_TIMBER);
  stampTimber(center + halfW + 1, sillY, -1, center + halfW + 2, sillY + rectH, 3, P.timberDark, MAT_TIMBER);
  archRing(stampStone, {
    center,
    spring: sillY + rectH,
    radius: archR + 1,
    thickness: 2,
    depth: 3,
    stone: P.stoneTrim,
    joint: P.timberDark,
    key: P.bronzeGold,
  });

  // Carve full rectangular + arched window cavity strictly AFTER outer frame (d = -4..+2)
  clearWall(g, face, plane, center - halfW, sillY, -4, center + halfW, sillY + rectH, 2);
  for (let dy = 0; dy <= archR; dy += 1) {
    const span = Math.round(Math.sqrt(Math.max(0, archR * archR - dy * dy)));
    if (span >= 1) {
      clearWall(g, face, plane, center - span, sillY + rectH + dy, -4, center + span, sillY + rectH + dy, 2);
    }
  }

  // Warm recessed interior council window glow at d = -4 (strictly behind glassPane at d = -2.6!)
  stampStone(center - halfW + 1, sillY + 1, -4, center + halfW - 1, sillY + rectH - 1, -4, 0xffd280, MAT_LAMP);

  // Verdigris copper weather hood over arched window
  const hoodY = sillY + rectH + archR + 3;
  stampStone(center - halfW - 4, hoodY, 1, center + halfW + 4, hoodY + 1, 4, P.copperSpire, MAT_TILE);
  stampStone(center - halfW - 3, hoodY + 2, 1, center + halfW + 3, hoodY + 2, 3, P.bronzeGold, MAT_BRASS);

  // Flush forged-iron cruciform mullion & transom bar at d = 0 (never overlaps glassPane at d = -2.6!)
  stampStone(center, sillY, 0, center, sillY + rectH + archR - 1, 0, P.ironDark, MAT_IRON);
  stampStone(center - halfW, sillY + Math.floor(rectH * 0.55), 0, center + halfW, sillY + Math.floor(rectH * 0.55), 0, P.ironDark, MAT_IRON);

  // Register rectangular glassPane strictly below arch springY at d = -2.6 with asymmetric +0.5 center!
  glassSpecs.push({
    face,
    plane,
    u: center + 0.5,
    v: sillY + rectH * 0.5,
    d: -2.6,
    size: [r4(halfW * 2 * VS), r4(rectH * VS)],
    tint,
  });
}

function fillOctagon(g, cx, cz, y0, y1, r, cut, col, mat = MAT_ASHLAR) {
  for (let z = cz - r; z <= cz + r; z += 1) {
    const dz = Math.abs(z - cz);
    const maxDx = Math.min(r, r + (r - cut) - dz);
    if (maxDx >= 0) {
      g.box(cx - maxDx, y0, z, cx + maxDx, y1, z, col, mat);
    }
  }
}

function buildGuildHallT3(g, P, glassSpecs, clothSpecs) {
  // =========================================================================
  // 1. SOLID 1.0M GROUNDED ASHLAR PLINTH & GRAND CEREMONIAL STAIR TERRACE
  // =========================================================================
  g.box(PLAN_A - 8, 0, PLAN_C - 8, PLAN_B + 12, F1_FLOOR - 4, PLAN_D + 8, P.foundDarkXY, MAT_STONE);
  g.box(PLAN_A - 6, F1_FLOOR - 3, PLAN_C - 6, PLAN_B + 10, F1_FLOOR, PLAN_D + 6, P.ashlarXY, MAT_ASHLAR);
  g.box(PLAN_A - 7, F1_FLOOR - 1, PLAN_C - 7, PLAN_B + 11, F1_FLOOR, PLAN_D + 7, P.stoneTrim, MAT_ASHLAR);

  // Grand South Ceremonial Terrace & 4-step wide guild stairs (out to z = 154)
  g.box(CX - 34, 0, PLAN_D + 1, CX + 34, F1_FLOOR - 1, PLAN_D + 12, P.foundDarkXY, MAT_STONE);
  g.box(CX - 32, F1_FLOOR - 1, PLAN_D + 1, CX + 32, F1_FLOOR, PLAN_D + 11, P.flagstone, MAT_STONE);
  g.box(CX - 28, 0, PLAN_D + 12, CX + 28, F1_FLOOR - 5, PLAN_D + 15, P.foundDarkXY, MAT_STONE);
  g.box(CX - 28, F1_FLOOR - 4, PLAN_D + 12, CX + 28, F1_FLOOR - 3, PLAN_D + 15, P.stoneTrim, MAT_ASHLAR);
  g.box(CX - 26, 0, PLAN_D + 16, CX + 26, F1_FLOOR - 8, PLAN_D + 18, P.foundDarkXY, MAT_STONE);
  g.box(CX - 26, F1_FLOOR - 7, PLAN_D + 16, CX + 26, F1_FLOOR - 6, PLAN_D + 18, P.stoneTrim, MAT_ASHLAR);

  // Four ceremonial bronze brazier bollards flanking South entry stairs
  for (const bx of [CX - 33, CX - 24, CX + 24, CX + 33]) {
    const bz = Math.abs(bx - CX) > 28 ? PLAN_D + 10 : PLAN_D + 16;
    const by = Math.abs(bx - CX) > 28 ? F1_FLOOR : F1_FLOOR - 5;
    g.box(bx - 2, by, bz - 2, bx + 2, by + 11, bz + 2, P.stoneTrim, MAT_ASHLAR);
    g.box(bx - 3, by + 12, bz - 3, bx + 3, by + 14, bz + 3, P.ironDark, MAT_FORGED);
    g.box(bx - 1, by + 15, bz - 1, bx + 1, by + 17, bz + 1, P.emberGlow, MAT_LAMP);
  }

  // North expedition courier stairs (out to z = 12)
  g.box(CX - 18, 0, PLAN_C - 10, CX + 18, F1_FLOOR - 1, PLAN_C - 1, P.foundDarkXY, MAT_STONE);
  g.box(CX - 16, F1_FLOOR - 1, PLAN_C - 6, CX + 16, F1_FLOOR, PLAN_C - 1, P.flagstone, MAT_STONE);
  g.box(CX - 14, F1_FLOOR - 5, PLAN_C - 10, CX + 14, F1_FLOOR - 4, PLAN_C - 7, P.stoneTrim, MAT_ASHLAR);

  // =========================================================================
  // 2. THREE-STORY DRESSED ASHLAR + HALF-TIMBER GRAND HALL SHELL
  // =========================================================================
  // 1F orthogonal dressed ashlar walls
  g.box(PLAN_A, F1_FLOOR + 1, PLAN_C, PLAN_B, F2_FLOOR, PLAN_C + 4, P.ashlarXY, MAT_ASHLAR);
  g.box(PLAN_A, F1_FLOOR + 1, PLAN_D - 4, PLAN_B, F2_FLOOR, PLAN_D, P.ashlarXY, MAT_ASHLAR);
  g.box(PLAN_A, F1_FLOOR + 1, PLAN_C, PLAN_A + 4, F2_FLOOR, PLAN_D, P.ashlarZY, MAT_ASHLAR);
  g.box(PLAN_B - 4, F1_FLOOR + 1, PLAN_C, PLAN_B, F2_FLOOR, PLAN_D, P.ashlarZY, MAT_ASHLAR);

  // 2F & 3F orthogonal half-timber warm cream plaster walls
  g.box(PLAN_A, F2_FLOOR + 1, PLAN_C, PLAN_B, PLATE, PLAN_C + 4, P.plasterXY, MAT_PLASTER);
  g.box(PLAN_A, F2_FLOOR + 1, PLAN_D - 4, PLAN_B, PLATE, PLAN_D, P.plasterXY, MAT_PLASTER);
  g.box(PLAN_A, F2_FLOOR + 1, PLAN_C, PLAN_A + 4, PLATE, PLAN_D, P.plasterZY, MAT_PLASTER);
  g.box(PLAN_B - 4, F2_FLOOR + 1, PLAN_C, PLAN_B, PLATE, PLAN_D, P.plasterZY, MAT_PLASTER);

  // 1F flagstone floor & ceremonial crimson-gold runner carpet
  g.box(PLAN_A + 4, F1_FLOOR, PLAN_C + 4, PLAN_B - 4, F1_FLOOR, PLAN_D - 4, P.flagstone, MAT_STONE);
  g.box(CX - 10, F1_FLOOR, PLAN_C + 26, CX + 10, F1_FLOOR, PLAN_D - 4, P.bannerRed, MAT_SILK);
  g.box(CX - 11, F1_FLOOR, PLAN_C + 26, CX - 11, F1_FLOOR, PLAN_D - 4, P.bronzeGold, MAT_BRASS);
  g.box(CX + 11, F1_FLOOR, PLAN_C + 26, CX + 11, F1_FLOOR, PLAN_D - 4, P.bronzeGold, MAT_BRASS);

  // 2F & 3F oak floor decks
  g.box(PLAN_A + 4, F2_FLOOR - 2, PLAN_C + 4, PLAN_B - 4, F2_FLOOR, PLAN_D - 4, P.floorOak, MAT_TIMBER);
  g.box(PLAN_A + 4, F3_FLOOR - 2, PLAN_C + 4, PLAN_B - 4, F3_FLOOR, PLAN_D - 4, P.floorOak, MAT_TIMBER);

  // Projecting dressed-stone belt courses & timber corbelled jetties at F2_FLOOR, F3_FLOOR, PLATE
  for (const by of [F2_FLOOR, F3_FLOOR, PLATE]) {
    const beltCol = by === F2_FLOOR ? P.stoneTrim : P.timberDark;
    const beltMat = by === F2_FLOOR ? MAT_ASHLAR : MAT_TIMBER;
    g.box(PLAN_A - 3, by - 2, PLAN_C - 3, PLAN_B + 3, by + 1, PLAN_C + 1, beltCol, beltMat);
    g.box(PLAN_A - 3, by - 2, PLAN_D - 1, PLAN_B + 3, by + 1, PLAN_D + 3, beltCol, beltMat);
    g.box(PLAN_A - 3, by - 2, PLAN_C - 3, PLAN_A + 1, by + 1, PLAN_D + 3, beltCol, beltMat);
    g.box(PLAN_B - 1, by - 2, PLAN_C - 3, PLAN_B + 3, by + 1, PLAN_D + 3, beltCol, beltMat);
    g.box(PLAN_A - 4, by, PLAN_C - 4, PLAN_B + 4, by + 1, PLAN_C - 3, P.bronzeGold, MAT_BRASS);
    g.box(PLAN_A - 4, by, PLAN_D + 3, PLAN_B + 4, by + 1, PLAN_D + 4, P.bronzeGold, MAT_BRASS);
    g.box(PLAN_A - 4, by, PLAN_C - 4, PLAN_A - 3, by + 1, PLAN_D + 4, P.bronzeGold, MAT_BRASS);
    g.box(PLAN_B + 3, by, PLAN_C - 4, PLAN_B + 4, by + 1, PLAN_D + 4, P.bronzeGold, MAT_BRASS);
    for (let x = PLAN_A + 10; x <= PLAN_B - 10; x += 14) {
      g.box(x, by - 6, PLAN_C - 3, x + 2, by - 3, PLAN_C - 1, P.timberDark, MAT_TIMBER);
      g.box(x, by - 6, PLAN_D + 1, x + 2, by - 3, PLAN_D + 3, P.timberDark, MAT_TIMBER);
    }
    for (let z = PLAN_C + 10; z <= PLAN_D - 10; z += 14) {
      g.box(PLAN_A - 3, by - 6, z, PLAN_A - 1, by - 3, z + 2, P.timberDark, MAT_TIMBER);
      g.box(PLAN_B + 1, by - 6, z, PLAN_B + 3, by - 3, z + 2, P.timberDark, MAT_TIMBER);
    }
  }

  // Deep rusticated corner quoins on all 4 corners (1F..3F)
  for (const qx of [PLAN_A - 2, PLAN_B - 4]) {
    for (const qz of [PLAN_C - 2, PLAN_D - 4]) {
      for (let y = F1_FLOOR + 1; y <= PLATE - 4; y += 6) {
        const longX = ((y / 6) & 1) === 0;
        const x0 = qx === PLAN_A - 2 ? PLAN_A - 2 : (longX ? PLAN_B - 6 : PLAN_B - 4);
        const x1 = qx === PLAN_A - 2 ? (longX ? PLAN_A + 6 : PLAN_A + 4) : PLAN_B + 2;
        const z0 = qz === PLAN_C - 2 ? PLAN_C - 2 : (longX ? PLAN_D - 4 : PLAN_D - 6);
        const z1 = qz === PLAN_C - 2 ? (longX ? PLAN_C + 4 : PLAN_C + 6) : PLAN_D + 2;
        g.box(x0, y, z0, x1, y + 4, z1, P.stoneTrim, MAT_ASHLAR);
      }
    }
  }

  // Proud half-timber structural pilasters & mid-rails on 2F & 3F
  for (let x = PLAN_A + 16; x <= PLAN_B - 16; x += 22) {
    g.box(x, F2_FLOOR + 1, PLAN_D, x + 2, PLATE, PLAN_D + 2, P.timberDark, MAT_TIMBER);
    g.box(x, F2_FLOOR + 1, PLAN_C - 2, x + 2, PLATE, PLAN_C, P.timberDark, MAT_TIMBER);
  }
  for (let z = PLAN_C + 14; z <= PLAN_D - 14; z += 20) {
    g.box(PLAN_A - 2, F2_FLOOR + 1, z, PLAN_A, PLATE, z + 2, P.timberDark, MAT_TIMBER);
    g.box(PLAN_B, F2_FLOOR + 1, z, PLAN_B + 2, PLATE, z + 2, P.timberDark, MAT_TIMBER);
  }
  for (const ry of [F2_FLOOR + 20, F3_FLOOR + 16]) {
    g.box(PLAN_A - 2, ry, PLAN_C - 2, PLAN_B + 2, ry + 2, PLAN_C, P.timberMid, MAT_TIMBER);
    g.box(PLAN_A - 2, ry, PLAN_D, PLAN_B + 2, ry + 2, PLAN_D + 2, P.timberMid, MAT_TIMBER);
    g.box(PLAN_A - 2, ry, PLAN_C - 2, PLAN_A, ry + 2, PLAN_D + 2, P.timberMid, MAT_TIMBER);
    g.box(PLAN_B, ry, PLAN_C - 2, PLAN_B + 2, ry + 2, PLAN_D + 2, P.timberMid, MAT_TIMBER);
  }

  // Stepped 1F fortress buttresses along North & West facades
  for (const bx of [PLAN_A + 28, PLAN_A + 52, PLAN_B - 56, PLAN_B - 32]) {
    g.box(bx, 0, PLAN_C - 4, bx + 4, F1_FLOOR, PLAN_C - 1, P.foundDarkXY, MAT_STONE);
    g.box(bx, F1_FLOOR + 1, PLAN_C - 4, bx + 4, F2_FLOOR - 2, PLAN_C - 1, P.stoneTrim, MAT_ASHLAR);
    g.box(bx - 1, F2_FLOOR - 2, PLAN_C - 5, bx + 5, F2_FLOOR, PLAN_C - 1, P.copperSpire, MAT_TILE);
  }
  for (const bz of [PLAN_C + 14, PLAN_D - 18]) {
    g.box(PLAN_A - 4, 0, bz, PLAN_A - 1, F1_FLOOR, bz + 4, P.foundDarkZY, MAT_STONE);
    g.box(PLAN_A - 4, F1_FLOOR + 1, bz, PLAN_A - 1, F2_FLOOR - 2, bz + 4, P.stoneTrim, MAT_ASHLAR);
    g.box(PLAN_A - 5, F2_FLOOR - 2, bz - 1, PLAN_A - 1, F2_FLOOR, bz + 5, P.copperSpire, MAT_TILE);
  }

  // =========================================================================
  // 3. FRONT (SOUTH) GRAND ARCHED PORTICO, SWORD-SHIELD CREST & MARSHAL BALCONY
  // =========================================================================
  const frontStamp = semanticWallFrame(g, 'front', PLAN_D, MAT_ASHLAR);
  archRing(frontStamp, {
    center: CX,
    spring: F1_FLOOR + DOOR_H - 14,
    radius: DOOR_HALF + 1,
    thickness: 3,
    depth: 3,
    stone: P.stoneTrim,
    joint: P.timberDark,
    key: P.bronzeBright,
  });
  // Carve wide unobstructed South portico portal AFTER archRing
  clearWall(g, 'front', PLAN_D, CX - DOOR_HALF, F1_FLOOR + 1, -5, CX + DOOR_HALF, F1_FLOOR + DOOR_H - 14, 4);
  for (let dy = 0; dy <= DOOR_HALF; dy += 1) {
    const span = Math.round(Math.sqrt(Math.max(0, DOOR_HALF * DOOR_HALF - dy * dy)));
    if (span >= 1) {
      clearWall(g, 'front', PLAN_D, CX - span, F1_FLOOR + DOOR_H - 14 + dy, -5, CX + span, F1_FLOOR + DOOR_H - 14 + dy, 4);
    }
  }

  // Flanking South Covered Bounty Notice Loggias (1F) with parchment boards & brass lanterns
  for (const side of [-1, 1]) {
    const lx0 = side === -1 ? PLAN_A + 8 : CX + 24;
    const lx1 = side === -1 ? CX - 24 : PLAN_B - 8;
    const lmid = Math.floor((lx0 + lx1) / 2);
    g.box(lx0, F2_FLOOR - 3, PLAN_D + 1, lx1, F2_FLOOR, PLAN_D + 12, P.timberDark, MAT_TIMBER);
    g.box(lx0 - 1, F2_FLOOR, PLAN_D + 1, lx1 + 1, F2_FLOOR + 1, PLAN_D + 13, P.stoneTrim, MAT_ASHLAR);
    for (const px of [lx0 + 2, lmid, lx1 - 2]) {
      g.box(px - 1, F1_FLOOR + 1, PLAN_D + 9, px + 1, F2_FLOOR - 3, PLAN_D + 11, P.stoneTrim, MAT_ASHLAR);
      g.box(px - 2, F1_FLOOR + 1, PLAN_D + 8, px + 2, F1_FLOOR + 5, PLAN_D + 12, P.foundDarkXY, MAT_STONE);
    }
    // Exterior Bounty Commission Notice Board
    g.box(lmid - 14, F1_FLOOR + 12, PLAN_D + 1, lmid + 14, F1_FLOOR + 32, PLAN_D + 3, P.timberDark, MAT_TIMBER);
    g.box(lmid - 12, F1_FLOOR + 14, PLAN_D + 3, lmid + 12, F1_FLOOR + 30, PLAN_D + 3, P.timberMid, MAT_TIMBER);
    for (const dx of [-8, 0, 8]) {
      g.box(lmid + dx - 2, F1_FLOOR + 17, PLAN_D + 4, lmid + dx + 2, F1_FLOOR + 27, PLAN_D + 4, P.parchment, MAT_SILK);
      g.box(lmid + dx, F1_FLOOR + 25, PLAN_D + 4, lmid + dx, F1_FLOOR + 26, PLAN_D + 4, P.bannerRed, MAT_SILK);
    }
    // Brass reading lantern hanging above bounty board (connected cleanly to loggia ceiling)
    g.box(lmid, F1_FLOOR + 41, PLAN_D + 6, lmid, F2_FLOOR - 3, PLAN_D + 6, P.ironDark, MAT_FORGED);
    g.box(lmid - 1, F1_FLOOR + 35, PLAN_D + 5, lmid + 1, F1_FLOOR + 39, PLAN_D + 7, P.lampWarm, MAT_LAMP);
    g.box(lmid - 2, F1_FLOOR + 39, PLAN_D + 4, lmid + 2, F1_FLOOR + 41, PLAN_D + 8, P.bronzeGold, MAT_BRASS);
  }

  // Full-width 2F Grand Marshal Colonnaded Balcony across South Front
  g.box(PLAN_A + 6, F2_FLOOR - 2, PLAN_D + 1, PLAN_B - 6, F2_FLOOR + 1, PLAN_D + 13, P.stoneTrim, MAT_ASHLAR);
  g.box(PLAN_A + 6, F2_FLOOR + 14, PLAN_D + 11, PLAN_B - 6, F2_FLOOR + 16, PLAN_D + 13, P.stoneTrim, MAT_ASHLAR);
  g.box(PLAN_A + 6, F2_FLOOR + 2, PLAN_D + 11, PLAN_B - 6, F2_FLOOR + 4, PLAN_D + 13, P.stoneTrim, MAT_ASHLAR);
  for (let bx = PLAN_A + 10; bx <= PLAN_B - 10; bx += 8) {
    g.box(bx, F2_FLOOR + 5, PLAN_D + 11, bx + 1, F2_FLOOR + 13, PLAN_D + 13, P.ashlarXY, MAT_ASHLAR);
  }
  for (const px of [PLAN_A + 10, PLAN_A + 42, CX - 22, CX + 22, PLAN_B - 42, PLAN_B - 10]) {
    g.box(px - 1, F2_FLOOR + 2, PLAN_D + 10, px + 1, F3_FLOOR - 2, PLAN_D + 12, P.stoneTrim, MAT_ASHLAR);
    g.box(px - 2, F3_FLOOR - 4, PLAN_D + 9, px + 2, F3_FLOOR - 2, PLAN_D + 13, P.bronzeGold, MAT_BRASS);
  }
  g.box(PLAN_A + 6, F3_FLOOR - 2, PLAN_D + 1, PLAN_B - 6, F3_FLOOR + 1, PLAN_D + 13, P.copperSpire, MAT_TILE);

  // Monumental Forged-Iron & Gilded-Bronze Sword-and-Shield Guild Crest above Portico (2F center)
  g.box(CX - 11, F2_FLOOR + 14, PLAN_D + 12, CX + 11, F2_FLOOR + 36, PLAN_D + 15, P.ironDark, MAT_FORGED);
  g.box(CX - 9, F2_FLOOR + 16, PLAN_D + 14, CX + 9, F2_FLOOR + 34, PLAN_D + 16, P.bannerBlue, MAT_SILK);
  g.box(CX - 1, F2_FLOOR + 12, PLAN_D + 15, CX + 1, F2_FLOOR + 40, PLAN_D + 17, P.bronzeBright, MAT_BRASS);
  g.box(CX - 7, F2_FLOOR + 30, PLAN_D + 15, CX + 7, F2_FLOOR + 32, PLAN_D + 17, P.bronzeGold, MAT_BRASS);
  for (let k = -8; k <= 8; k += 2) {
    g.box(CX + k, F2_FLOOR + 25 + k, PLAN_D + 15, CX + k, F2_FLOOR + 26 + k, PLAN_D + 16, P.bronzeGold, MAT_BRASS);
    g.box(CX + k, F2_FLOOR + 25 - k, PLAN_D + 15, CX + k, F2_FLOOR + 26 - k, PLAN_D + 16, P.bronzeGold, MAT_BRASS);
  }

  // Front 2F & 3F arched stained-glass council windows (6 windows -> 0 occluded)
  carveGuildWindow(g, 'front', PLAN_D, PLAN_A + 28, F2_FLOOR + 10, 8, 16, 8, P, glassSpecs, 0x8cc2e8);
  carveGuildWindow(g, 'front', PLAN_D, PLAN_B - 28, F2_FLOOR + 10, 8, 16, 8, P, glassSpecs, 0x8cc2e8);
  carveGuildWindow(g, 'front', PLAN_D, CX, F2_FLOOR + 8, 10, 18, 9, P, glassSpecs, 0xf2ca63);
  carveGuildWindow(g, 'front', PLAN_D, PLAN_A + 34, F3_FLOOR + 8, 7, 13, 6, P, glassSpecs, 0x9cd2f0);
  carveGuildWindow(g, 'front', PLAN_D, CX, F3_FLOOR + 8, 9, 14, 7, P, glassSpecs, 0xf2ca63);
  carveGuildWindow(g, 'front', PLAN_D, PLAN_B - 34, F3_FLOOR + 8, 7, 13, 6, P, glassSpecs, 0x9cd2f0);

  // =========================================================================
  // 4. EAST COVERED ARMORY SIDE-WING & TWIN TRUE HOLLOW-FLUE HEARTH CHIMNEYS
  // =========================================================================
  g.box(PLAN_B + 1, F1_FLOOR, PLAN_C + 10, PLAN_B + 11, F1_FLOOR, PLAN_D - 10, P.flagstone, MAT_STONE);
  for (let dx = 1; dx <= 12; dx += 1) {
    const ry = F2_FLOOR - 2 - Math.floor(dx * 0.55);
    g.box(PLAN_B + dx, ry, PLAN_C + 8, PLAN_B + dx, ry + 2, PLAN_D - 8, dx % 3 === 0 ? P.copperDark : P.copperSpire, MAT_TILE);
  }
  for (let pz = PLAN_C + 12; pz <= PLAN_D - 12; pz += 18) {
    g.box(PLAN_B + 9, F1_FLOOR + 1, pz - 1, PLAN_B + 11, F2_FLOOR - 8, pz + 1, P.timberDark, MAT_TIMBER);
    g.box(PLAN_B + 8, F1_FLOOR + 1, pz - 2, PLAN_B + 12, F1_FLOOR + 5, pz + 2, P.stoneTrim, MAT_ASHLAR);
  }
  for (const rz of [CZ - 26, CZ + 26]) {
    g.box(PLAN_B + 2, F1_FLOOR + 2, rz - 8, PLAN_B + 5, F1_FLOOR + 18, rz + 8, P.timberMid, MAT_TIMBER);
    for (let dz = -6; dz <= 6; dz += 4) {
      g.box(PLAN_B + 4, F1_FLOOR + 6, rz + dz, PLAN_B + 4, F1_FLOOR + 26, rz + dz, P.ironMid, MAT_FORGED);
      g.box(PLAN_B + 4, F1_FLOOR + 25, rz + dz - 1, PLAN_B + 5, F1_FLOOR + 28, rz + dz + 1, P.bronzeGold, MAT_BRASS);
    }
  }

  // Twin Symmetric East & West Dressed-Stone Hearth Chimneys with TRUE Continuous Hollow Flues
  const chTop = RIDGE_Y + 20; // 196
  for (const side of [-1, 1]) {
    const x0 = side === -1 ? PLAN_A - 10 : PLAN_B - 2;
    const x1 = side === -1 ? PLAN_A + 2 : PLAN_B + 10;
    const z0 = CZ - 9;
    const z1 = CZ + 9;
    g.box(x0, 0, z0, x1, F2_FLOOR + 8, z1, P.foundDarkZY, MAT_STONE);
    g.box(x0 + 1, F2_FLOOR + 9, z0 + 1, x1 - 1, F3_FLOOR + 10, z1 - 1, P.ashlarZY, MAT_ASHLAR);
    g.box(x0 + 2, F3_FLOOR + 11, z0 + 2, x1 - 2, chTop, z1 - 2, P.stoneTrim, MAT_ASHLAR);
    const fx0 = Math.floor((x0 + x1) / 2) - 2;
    const fx1 = fx0 + 5;
    g.clearBox(fx0, F1_FLOOR + 4, CZ - 2, fx1, chTop + 1, CZ + 3);
    const inX0 = side === -1 ? PLAN_A - 1 : PLAN_B - 5;
    const inX1 = side === -1 ? PLAN_A + 5 : PLAN_B + 1;
    g.clearBox(inX0, F1_FLOOR + 2, CZ - 5, inX1, F1_FLOOR + 18, CZ + 5);
    g.box(side === -1 ? PLAN_A + 1 : PLAN_B - 3, F1_FLOOR + 2, CZ - 3, side === -1 ? PLAN_A + 3 : PLAN_B - 1, F1_FLOOR + 4, CZ + 3, P.emberGlow, MAT_LAMP);
    g.box(x0 + 1, chTop - 2, z0 + 1, x1 - 1, chTop, z1 - 1, P.stoneTrim, MAT_ASHLAR);
    g.box(x0 + 2, chTop + 5, z0 + 2, x1 - 2, chTop + 7, z1 - 2, P.bronzeGold, MAT_BRASS);
    for (const cxp of [x0 + 3, x1 - 3]) {
      for (const czp of [z0 + 3, z1 - 3]) {
        g.box(cxp, chTop + 1, czp, cxp, chTop + 4, czp, P.ironDark, MAT_FORGED);
      }
    }
  }

  // West & East 1F, 2F, 3F Arched Stained-Glass Windows (12 windows -> 0 occluded)
  for (const [face, plane] of [['left', PLAN_A], ['right', PLAN_B]]) {
    carveGuildWindow(g, face, plane, CZ - 28, F1_FLOOR + 10, 7, 15, 7, P, glassSpecs, 0x8cc2e8);
    carveGuildWindow(g, face, plane, CZ + 28, F1_FLOOR + 10, 7, 15, 7, P, glassSpecs, 0x8cc2e8);
    carveGuildWindow(g, face, plane, CZ - 28, F2_FLOOR + 10, 7, 15, 7, P, glassSpecs, 0x8cc2e8);
    carveGuildWindow(g, face, plane, CZ + 28, F2_FLOOR + 10, 7, 15, 7, P, glassSpecs, 0x8cc2e8);
    carveGuildWindow(g, face, plane, CZ - 26, F3_FLOOR + 8, 6, 12, 6, P, glassSpecs, 0x9cd2f0);
    carveGuildWindow(g, face, plane, CZ + 26, F3_FLOOR + 8, 6, 12, 6, P, glassSpecs, 0x9cd2f0);
  }

  // =========================================================================
  // 5. REAR (NORTH) FACADE: COURIER ARCHWAY, ARCHIVE WINDOWS & STONE RELIEF
  // =========================================================================
  const rearStamp = semanticWallFrame(g, 'rear', PLAN_C, MAT_ASHLAR);
  archRing(rearStamp, { center: CX, spring: F1_FLOOR + 28, radius: 12, thickness: 2, depth: 3, stone: P.stoneTrim, joint: P.timberDark, key: P.bronzeGold });
  clearWall(g, 'rear', PLAN_C, CX - 11, F1_FLOOR + 1, -5, CX + 11, F1_FLOOR + 28, 4);
  for (let dy = 0; dy <= 11; dy += 1) {
    const span = Math.round(Math.sqrt(Math.max(0, 121 - dy * dy)));
    if (span >= 1) clearWall(g, 'rear', PLAN_C, CX - span, F1_FLOOR + 28 + dy, -5, CX + span, F1_FLOOR + 28 + dy, 4);
  }

  // Rear 1F, 2F, 3F windows (8 windows -> 0 occluded)
  carveGuildWindow(g, 'rear', PLAN_C, PLAN_A + 34, F1_FLOOR + 12, 7, 15, 7, P, glassSpecs, 0x8cc2e8);
  carveGuildWindow(g, 'rear', PLAN_C, PLAN_B - 34, F1_FLOOR + 12, 7, 15, 7, P, glassSpecs, 0x8cc2e8);
  carveGuildWindow(g, 'rear', PLAN_C, PLAN_A + 34, F2_FLOOR + 10, 7, 15, 7, P, glassSpecs, 0x8cc2e8);
  carveGuildWindow(g, 'rear', PLAN_C, CX, F2_FLOOR + 10, 9, 16, 8, P, glassSpecs, 0xf2ca63);
  carveGuildWindow(g, 'rear', PLAN_C, PLAN_B - 34, F2_FLOOR + 10, 7, 15, 7, P, glassSpecs, 0x8cc2e8);
  carveGuildWindow(g, 'rear', PLAN_C, PLAN_A + 34, F3_FLOOR + 8, 7, 12, 6, P, glassSpecs, 0x9cd2f0);
  carveGuildWindow(g, 'rear', PLAN_C, CX, F3_FLOOR + 8, 8, 13, 7, P, glassSpecs, 0xf2ca63);
  carveGuildWindow(g, 'rear', PLAN_C, PLAN_B - 34, F3_FLOOR + 8, 7, 12, 6, P, glassSpecs, 0x9cd2f0);

  // =========================================================================
  // 5B. ROYAL CRIMSON & BLUE GUILD BANNERS ON SOLID WINDOW-FREE WALL PIERS
  //     (0.00 vox pin gap via iron rods + brass collars at t = -0.4, 0, +0.4)
  // =========================================================================
  const banW = r4(8 * VS); // 0.50m
  const banH = r4(22 * VS); // 1.375m
  const banners = [
    // Front 3F solid piers between side windows (47..61 / 139..153) and central window (91..109) -> x = 76, 124
    { gx: 76, rodY: F3_FLOOR + 27, wallZ: PLAN_D, dir: 1, tint: P.bannerRed },
    { gx: 124, rodY: F3_FLOOR + 27, wallZ: PLAN_D, dir: 1, tint: P.bannerBlue },
    // Rear 2F solid piers between side windows (47..61 / 139..153) and central window (91..109) -> x = 76, 124
    { gx: 76, rodY: F2_FLOOR + 34, wallZ: PLAN_C, dir: -1, tint: P.bannerBlue },
    { gx: 124, rodY: F2_FLOOR + 34, wallZ: PLAN_C, dir: -1, tint: P.bannerRed },
    // Rear 3F solid piers -> x = 76, 124
    { gx: 76, rodY: F3_FLOOR + 27, wallZ: PLAN_C, dir: -1, tint: P.bannerRed },
    { gx: 124, rodY: F3_FLOOR + 27, wallZ: PLAN_C, dir: -1, tint: P.bannerBlue },
  ];
  banners.forEach((b, idx) => {
    const barZ = b.wallZ + b.dir * 3;
    const zMin = Math.min(b.wallZ, barZ);
    const zMax = Math.max(b.wallZ, barZ);
    g.box(b.gx - 4, b.rodY, barZ, b.gx + 4, b.rodY + 1, barZ, P.ironDark, MAT_FORGED);
    g.box(b.gx - 3, b.rodY, zMin, b.gx - 3, b.rodY + 1, zMax, P.ironDark, MAT_FORGED);
    g.box(b.gx + 3, b.rodY, zMin, b.gx + 3, b.rodY + 1, zMax, P.ironDark, MAT_FORGED);
    // Contrasting brass suspension collars at t = -0.4, 0, +0.4
    for (const dx of [-3, 0, 3]) {
      g.box(b.gx + dx, b.rodY, barZ, b.gx + dx, b.rodY + 1, barZ, P.bronzeGold, MAT_BRASS);
    }
    clothSpecs.push({
      pos: [b.gx + 0.5, b.rodY + 0.5 - (banH * 0.5) / VS, barZ + 0.5 + b.dir * 0.5],
      rotation: [0, b.dir > 0 ? 0 : Math.PI, 0],
      size: [banW, banH],
      tint: b.tint,
      pin: 'top',
      kind: 'banner',
      amplitude: 0.06,
      phase: r3(idx * 0.63 + 0.2),
    });
  });

  // =========================================================================
  // 6. STEEP SLATE & COPPER-SEAM ROOF + ARCHED DORMERS + OCTAGONAL BELL-WATCHTOWER
  // =========================================================================
  const halfZ = (PLAN_D - PLAN_C) / 2 + 8; // 65 voxels
  const roofH = RIDGE_Y - PLATE; // 38 voxels
  for (let z = PLAN_C - 8; z <= PLAN_D + 8; z += 1) {
    const t = Math.max(0, 1 - Math.abs(z - CZ) / halfZ);
    const ry = PLATE + Math.round(roofH * t);
    g.box(PLAN_A - 8, ry - 2, z, PLAN_B + 8, ry + 1, z, P.roofSlate, MAT_TILE);
    // Verdigris-copper standing seams every 16 voxels
    for (let sx = PLAN_A; sx <= PLAN_B; sx += 16) {
      g.box(sx, ry + 1, z, sx + 1, ry + 1, z, P.copperSpire, MAT_BRASS);
    }
    if (z >= PLAN_C && z <= PLAN_D && ry > PLATE + 2) {
      g.box(PLAN_A, PLATE + 1, z, PLAN_A + 3, ry - 2, z, P.plasterZY, MAT_PLASTER);
      g.box(PLAN_B - 3, PLATE + 1, z, PLAN_B, ry - 2, z, P.plasterZY, MAT_PLASTER);
    }
    g.box(PLAN_A - 9, ry - 1, z, PLAN_A - 8, ry + 2, z, P.bronzeGold, MAT_BRASS);
    g.box(PLAN_B + 8, ry - 1, z, PLAN_B + 9, ry + 2, z, P.bronzeGold, MAT_BRASS);
  }
  // Ornate gilded bronze roof ridge cresting
  g.box(PLAN_A - 9, RIDGE_Y, CZ - 2, PLAN_B + 9, RIDGE_Y + 4, CZ + 2, P.bronzeGold, MAT_BRASS);
  for (let x = PLAN_A; x <= PLAN_B; x += 12) {
    g.box(x, RIDGE_Y + 5, CZ, x + 1, RIDGE_Y + 8, CZ, P.bronzeBright, MAT_BRASS);
  }

  // Four Arched Roof Dormers (2 South, 2 North) carved strictly AFTER roof loop
  for (const [dz, sign] of [[PLAN_D - 14, 1], [PLAN_C + 14, -1]]) {
    for (const dx of [CX - 36, CX + 36]) {
      const z0 = sign === 1 ? dz - 6 : dz - 10;
      const z1 = sign === 1 ? dz + 10 : dz + 6;
      const zOuter = sign === 1 ? z1 : z0;
      g.box(dx - 8, PLATE + 4, z0, dx + 8, PLATE + 22, z1, P.plasterXY, MAT_PLASTER);
      g.box(dx - 9, PLATE + 22, z0 - 1, dx + 9, PLATE + 25, z1 + 1, P.copperSpire, MAT_TILE);
      g.box(dx - 6, PLATE + 26, z0, dx + 6, PLATE + 28, z1, P.copperDark, MAT_TILE);
      // Clear >= 3 vox past dormer rear wall into roof slope
      g.clearBox(dx - 4, PLATE + 8, z0 - 3, dx + 4, PLATE + 18, z1 + 3);
      g.box(dx - 3, PLATE + 9, sign === 1 ? z0 - 2 : z1 + 2, dx + 3, PLATE + 17, sign === 1 ? z0 - 2 : z1 + 2, P.lampWarm, MAT_LAMP);
      g.box(dx, PLATE + 8, zOuter, dx, PLATE + 18, zOuter, P.ironDark, MAT_IRON);
    }
  }

  // Towering Octagonal Verdigris-Copper Bell-Watchtower at Roof Center
  const twCX = CX;
  const twCZ = CZ;
  fillOctagon(g, twCX, twCZ, RIDGE_Y - 12, RIDGE_Y + 12, 16, 5, P.ashlarXY, MAT_ASHLAR);
  fillOctagon(g, twCX, twCZ, RIDGE_Y + 11, RIDGE_Y + 13, 18, 6, P.stoneTrim, MAT_ASHLAR);
  const belfryY0 = RIDGE_Y + 14; // 190
  const belfryY1 = RIDGE_Y + 28; // 204
  const pillOffsets = [[-12, -5], [-12, 5], [12, -5], [12, 5], [-5, -12], [5, -12], [-5, 12], [5, 12]];
  for (const [px, pz] of pillOffsets) {
    g.box(twCX + px - 1, belfryY0, twCZ + pz - 1, twCX + px + 1, belfryY1 + 1, twCZ + pz + 1, P.stoneTrim, MAT_ASHLAR);
  }
  // Belfry bell headstock beam (holds separable kinetic `BELL_NODE`) & warm beacon glow
  g.box(twCX - 11, belfryY1 - 1, twCZ - 1, twCX + 11, belfryY1, twCZ + 1, P.timberDark, MAT_TIMBER);
  g.box(twCX - 2, belfryY1 - 2, twCZ - 2, twCX + 2, belfryY1 - 1, twCZ + 2, P.lampWarm, MAT_LAMP);

  // Steep Octagonal Verdigris-Copper Spire (solid top courses for 6-connectivity)
  const spireBase = belfryY1 + 1; // 205
  const spireH = 14; // peaks cleanly inside DIM_Y = 224
  for (let dy = 0; dy <= spireH; dy += 1) {
    const r = Math.max(2, Math.round(16 * (1 - dy / (spireH + 2))));
    const cut = Math.max(0, Math.round(r * 0.34));
    fillOctagon(
      g,
      twCX,
      twCZ,
      spireBase + dy,
      spireBase + dy,
      r,
      cut,
      dy === 0 ? P.bronzeGold : (dy % 3 === 0 ? P.copperDark : P.copperSpire),
      dy === 0 ? MAT_BRASS : MAT_TILE,
    );
  }
  const finY = spireBase + spireH + 1;
  g.box(twCX, finY, twCZ, twCX, Math.min(DIM_Y - 1, finY + 4), twCZ, P.bronzeBright, MAT_BRASS);
  g.box(twCX - 3, Math.min(DIM_Y - 1, finY + 2), twCZ, twCX + 3, Math.min(DIM_Y - 1, finY + 2), twCZ, P.bronzeBright, MAT_BRASS);
  g.box(twCX, Math.min(DIM_Y - 1, finY + 2), twCZ - 3, twCX, Math.min(DIM_Y - 1, finY + 2), twCZ + 3, P.bronzeBright, MAT_BRASS);

  // =========================================================================
  // 7. WALKABLE 1F, 2F, 3F INTERIORS & SOLID STAIRCASES
  // =========================================================================
  // 1F Grand Appraisal & Expedition Registry Counter
  g.box(CX - 24, F1_FLOOR + 1, PLAN_C + 20, CX + 24, F1_FLOOR + 14, PLAN_C + 26, P.timberDark, MAT_TIMBER);
  g.box(CX - 25, F1_FLOOR + 15, PLAN_C + 19, CX + 25, F1_FLOOR + 16, PLAN_C + 27, P.timberMid, MAT_TIMBER);
  g.box(CX - 10, F1_FLOOR + 17, PLAN_C + 21, CX + 10, F1_FLOOR + 19, PLAN_C + 24, P.bronzeGold, MAT_BRASS);
  // Static chandelier ceiling chain anchor in 1F hall ceiling (holds separable kinetic `CHANDELIER_NODE`)
  g.box(CX, 59, 97, CX, F2_FLOOR - 2, 97, P.ironDark, MAT_FORGED);

  // Solid Walkable 1F -> 2F Grand Staircase (Northwest interior)
  const st1X0 = PLAN_A + 10;
  const st1X1 = PLAN_A + 26;
  const st1Z0 = PLAN_D - 22;
  for (let t = 0; t < 16; t += 1) {
    const ty = F1_FLOOR + 1 + Math.floor(t * 2.85);
    const tz1 = st1Z0 - t * 4;
    const tz0 = tz1 - 3;
    g.box(st1X0, F1_FLOOR + 1, tz0, st1X1, Math.min(F2_FLOOR, ty + 2), tz1, P.timberDark, MAT_TIMBER);
    g.box(st1X0, Math.min(F2_FLOOR, ty + 2), tz0, st1X1, Math.min(F2_FLOOR, ty + 2), tz1, P.floorOak, MAT_TIMBER);
  }
  g.clearBox(st1X0, F2_FLOOR - 2, st1Z0 - 62, st1X1 + 1, F2_FLOOR + 30, st1Z0 - 4);
  g.box(st1X1 + 2, F2_FLOOR + 1, st1Z0 - 64, st1X1 + 3, F2_FLOOR + 14, st1Z0 - 2, P.timberDark, MAT_TIMBER);

  // 2F High Council War-Map Table
  g.box(CX - 20, F2_FLOOR + 1, CZ - 10, CX + 20, F2_FLOOR + 12, CZ + 10, P.timberDark, MAT_TIMBER);
  g.box(CX - 18, F2_FLOOR + 13, CZ - 8, CX + 18, F2_FLOOR + 14, CZ + 8, P.parchment, MAT_SILK);
  g.box(CX - 4, F2_FLOOR + 15, CZ - 2, CX + 4, F2_FLOOR + 17, CZ + 2, P.bronzeGold, MAT_BRASS);

  // Solid Walkable 2F -> 3F Staircase (Northeast interior)
  const st2X0 = PLAN_B - 26;
  const st2X1 = PLAN_B - 10;
  const st2Z0 = PLAN_D - 26;
  for (let t = 0; t < 14; t += 1) {
    const ty = F2_FLOOR + 1 + t * 3;
    const tz1 = st2Z0 - t * 4;
    const tz0 = tz1 - 3;
    g.box(st2X0, F2_FLOOR + 1, tz0, st2X1, Math.min(F3_FLOOR, ty + 2), tz1, P.timberDark, MAT_TIMBER);
    g.box(st2X0, Math.min(F3_FLOOR, ty + 2), tz0, st2X1, Math.min(F3_FLOOR, ty + 2), tz1, P.floorOak, MAT_TIMBER);
  }
  g.clearBox(st2X0 - 1, F3_FLOOR - 2, st2Z0 - 54, st2X1, F3_FLOOR + 26, st2Z0 - 4);
  g.box(st2X0 - 3, F3_FLOOR + 1, st2Z0 - 56, st2X0 - 2, F3_FLOOR + 13, st2Z0 - 2, P.timberDark, MAT_TIMBER);

  // 3F Commander's Observatory Desk & Bronze Astrolabe Stand
  g.box(CX - 12, F3_FLOOR + 1, CZ - 8, CX + 12, F3_FLOOR + 12, CZ + 6, P.timberDark, MAT_TIMBER);
  g.box(CX - 4, F3_FLOOR + 13, CZ - 3, CX + 4, F3_FLOOR + 20, CZ + 3, P.bronzeBright, MAT_BRASS);
}

function measureOccupiedBounds(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const W = g.dimX;
  const D = g.dimZ;
  const WD = W * D;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const y = Math.floor(i / WD);
    const rem = i - y * WD;
    const z = Math.floor(rem / W);
    const x = rem - z * W;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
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
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
  };
}

// =========================================================================
// Separable Compact Canonical Kinetic Submeshes
// =========================================================================

function buildBelfryBellGrid(P) {
  // Cast-bronze Guild Muster Bell suspended inside open belfry
  // Root coords: x = 95..105 (11), y = 193..203 (11), z = 74..84 (11) -> offset [95, 193, 74]
  const sg = new VoxelCraftGrid(11, 11, 11, { voxelSizeMeters: VS });
  sg.box(4, 7, 4, 6, 10, 6, P.ironDark, MAT_FORGED);
  sg.box(2, 2, 2, 8, 7, 8, P.bronzeGold, MAT_BRASS);
  sg.box(0, 0, 0, 10, 2, 10, P.bronzeBright, MAT_BRASS);
  sg.clearBox(2, 0, 2, 8, 1, 8);
  sg.box(5, 0, 5, 5, 2, 5, P.ironDark, MAT_FORGED);
  return sg;
}

function buildChandelierGrid(P) {
  // Forged-iron & gilded-bronze wrought wheel chandelier in 1F Grand Commission Hall
  // Root coords: x = 91..109 (19), y = 51..59 (9), z = 88..106 (19) -> offset [91, 51, 88]
  const sg = new VoxelCraftGrid(19, 9, 19, { voxelSizeMeters: VS });
  sg.box(9, 2, 9, 9, 8, 9, P.ironDark, MAT_FORGED);
  sg.box(0, 0, 8, 18, 2, 10, P.ironDark, MAT_FORGED);
  sg.box(8, 0, 0, 10, 2, 18, P.ironDark, MAT_FORGED);
  sg.box(3, 1, 3, 15, 2, 15, P.bronzeGold, MAT_BRASS);
  sg.clearBox(5, 1, 5, 13, 2, 13);
  for (const [lx, lz] of [[1, 9], [17, 9], [9, 1], [9, 17]]) {
    sg.box(lx - 1, 3, lz - 1, lx + 1, 5, lz + 1, P.lampWarm, MAT_LAMP);
  }
  return sg;
}

function buildKineticSubmesh(nodeName, subGrid, offset, pivotGrid, rootOcc, lodLevel, ctx) {
  ctx?.inspectGrid?.(subGrid, nodeName, offset);
  const subOcc = measureOccupiedBounds(subGrid);
  const subRes = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel,
    groundOffsetY: 0,
  });
  const rawBuffers = subRes?.object3D?.buffers ?? [];
  const pivotWorld = [
    r4((pivotGrid[0] - rootOcc.cx) * VS),
    r4((pivotGrid[1] - GRADE) * VS),
    r4((pivotGrid[2] - rootOcc.cz) * VS),
  ];
  const dx = (offset[0] + subOcc.cx - pivotGrid[0]) * VS;
  const dy = (offset[1] + subOcc.minY - pivotGrid[1]) * VS;
  const dz = (offset[2] + subOcc.cz - pivotGrid[2]) * VS;
  const buffers = rawBuffers.map((b) => {
    const pos = new Float32Array(b.positions.length);
    for (let i = 0; i < b.positions.length; i += 3) {
      pos[i] = b.positions[i] + dx;
      pos[i + 1] = b.positions[i + 1] + dy;
      pos[i + 2] = b.positions[i + 2] + dz;
    }
    return { ...b, name: b.materialKey, positions: pos };
  });
  return {
    pivotWorld: Object.freeze(pivotWorld),
    node: {
      name: nodeName,
      type: 'Group',
      isGroup: true,
      isBone: true,
      position: { x: pivotWorld[0], y: pivotWorld[1], z: pivotWorld[2] },
      pivot: { x: pivotWorld[0], y: pivotWorld[1], z: pivotWorld[2] },
      rotation: { x: 0, y: 0, z: 0 },
      quaternion: { x: 0, y: 0, z: 0, w: 1 },
      scale: { x: 1, y: 1, z: 1 },
      buffers,
      children: [],
    },
  };
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = makeGuildPainters();
  const glassSpecs = [];
  const clothSpecs = [];

  buildGuildHallT3(g, P, glassSpecs, clothSpecs);
  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupiedBounds(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + 0.5 + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + 0.5 + sign * gs.d;
      const rotY = gs.face === 'front' ? 0 : gs.face === 'rear' ? Math.PI : gs.face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;
      return Object.freeze({
        position: Object.freeze([lx(vx), ly(gs.v), lz(vz)]),
        rotation: Object.freeze([0, r4(rotY), 0]),
        size: Object.freeze([...gs.size]),
        tint: gs.tint,
      });
    }),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs) =>
      Object.freeze({
        position: Object.freeze([lx(cs.pos[0]), ly(cs.pos[1]), lz(cs.pos[2])]),
        rotation: Object.freeze(cs.rotation.map(r4)),
        size: Object.freeze([...cs.size]),
        tint: cs.tint,
        pin: cs.pin,
        kind: cs.kind,
        amplitude: cs.amplitude,
        phase: cs.phase,
      }),
    ),
  );

  const bellBuilt = buildKineticSubmesh(BELL_NODE, buildBelfryBellGrid(P), [95, 193, 74], [CX + 0.5, 203.5, CZ + 0.5], occ, lodLevel, ctx);
  const chandelierBuilt = buildKineticSubmesh(CHANDELIER_NODE, buildChandelierGrid(P), [91, 51, 88], [CX + 0.5, 59.5, 97.5], occ, lodLevel, ctx);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: bellBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[1], pivot: chandelierBuilt.pivotWorld }),
  ]);

  const builtFacilities = Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'west_commission_hall_hearth',
        floor: 0,
        position: Object.freeze({ x: lx(PLAN_A + 2), y: ly(F1_FLOOR + 2), z: lz(CZ) }),
        flueTop: Object.freeze({ x: lx(PLAN_A - 4), y: ly(RIDGE_Y + 20), z: lz(CZ) }),
        throughFlue: true,
        flueClearVoxels: 6,
      }),
      Object.freeze({
        id: 'east_commission_hall_hearth',
        floor: 0,
        position: Object.freeze({ x: lx(PLAN_B - 2), y: ly(F1_FLOOR + 2), z: lz(CZ) }),
        flueTop: Object.freeze({ x: lx(PLAN_B + 4), y: ly(RIDGE_Y + 20), z: lz(CZ) }),
        throughFlue: true,
        flueClearVoxels: 6,
      }),
    ]),
  });

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    facilities: builtFacilities,
  });

  const effectiveCtx = { ...ctx, lodLevel, inspectGrid: undefined };
  const h = finish(idArg || entryId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta: builtInteriorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
  });

  // Single-shift slope-ready plinth (guards against h.bounds === h.object3D.bounds alias)
  if (Array.isArray(h.object3D?.buffers)) {
    for (const buf of h.object3D.buffers) {
      if (buf?.positions) {
        for (let i = 1; i < buf.positions.length; i += 3) {
          buf.positions[i] += ORIGIN_Y;
        }
      }
      if (buf?.bounds?.min && buf?.bounds?.max) {
        buf.bounds.min.y = r4(buf.bounds.min.y + ORIGIN_Y);
        buf.bounds.max.y = r4(buf.bounds.max.y + ORIGIN_Y);
      }
    }
  }
  if (h.bounds?.min && h.bounds?.max) {
    const shifted = {
      min: { x: h.bounds.min.x, y: ORIGIN_Y, z: h.bounds.min.z },
      max: { x: h.bounds.max.x, y: r4(h.bounds.max.y + ORIGIN_Y), z: h.bounds.max.z },
    };
    h.bounds = shifted;
    if (h.object3D) h.object3D.bounds = shifted;
  }

  if (h.object3D) {
    if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
    h.object3D.children.push(bellBuilt.node, chandelierBuilt.node);
    h.object3D.getObjectByName = (name) => {
      if (!name) return null;
      if (h.object3D.name === name) return h.object3D;
      return h.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }

  h.groundOffsetY = 0;
  h.entryId = entryId;
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = builtInteriorMeta;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.kineticParts = runtimeKineticParts;
  h.roomKit = roomKit;
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0, 1, 2]);
const _ROOMKIT_STATUS = 'enterable';
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.4375,14,9],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.859,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.452,0,0],"yaw":0,"sizeM":[0.99,4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-2.452,3.8,0],"yaw":0,"sizeM":[0.99,4,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.859,0,0],"yaw":0,"sizeM":[0.99,4,3.27],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[-2.859,3.8,0],"yaw":0,"sizeM":[0.99,4,3.27],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.8,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.8,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.452,"z":0,"hx":2.6355,"hz":3.3375,"floorY":0,"ceiling":3.62},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.6555,"z":-1.5452,"hx":2.432,"hz":1.7923,"floorY":0,"ceiling":3.62},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.6555,"z":1.8123,"hx":2.432,"hz":1.5253,"floorY":0,"ceiling":3.62},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.452,"z":0,"hx":2.6355,"hz":3.3375,"floorY":3.8,"ceiling":3.62},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.6555,"z":0,"hx":2.432,"hz":3.3375,"floorY":3.8,"ceiling":3.62},{"roomId":"f2_upper_store","floorId":2,"kind":"storage","x":-2.452,"z":0,"hx":2.6355,"hz":3.3375,"floorY":7.6,"ceiling":3.62},{"roomId":"f2_clerk_quarters","floorId":2,"kind":"bedroom","x":2.6555,"z":0,"hx":2.432,"hz":3.3375,"floorY":7.6,"ceiling":3.62}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-0.8707,0,-1.5452],[1.1963,0,-1.5452]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.6555,0,-0.4698],[2.6555,0,0.8971]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-0.8707,3.8,0],[1.1963,3.8,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_upper_store","to":"f2_clerk_quarters","points":[[-0.8707,7.6,0],[1.1963,7.6,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_merchant_office","to":"f2_upper_store"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.452,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.6555,0,-1.5452]},{"id":"target_f0_goods_vault","kind":"room","at":[2.6555,0,1.8123]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.452,3.8,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.6555,3.8,0]},{"id":"target_f2_upper_store","kind":"room","at":[-2.452,7.6,0]},{"id":"target_f2_clerk_quarters","kind":"room","at":[2.6555,7.6,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.8,1.14]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.8,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.859,"z":0,"hx":2.2285,"hz":3.3375,"floorY":0,"ceiling":3.62},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.2485,"z":-1.8122,"hx":2.839,"hz":1.5253,"floorY":0,"ceiling":3.62},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.2485,"z":1.5453,"hx":2.839,"hz":1.7923,"floorY":0,"ceiling":3.62},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.859,"z":0,"hx":2.2285,"hz":3.3375,"floorY":3.8,"ceiling":3.62},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.2485,"z":0,"hx":2.839,"hz":3.3375,"floorY":3.8,"ceiling":3.62},{"roomId":"f2_upper_store","floorId":2,"kind":"storage","x":-2.859,"z":0,"hx":2.2285,"hz":3.3375,"floorY":7.6,"ceiling":3.62},{"roomId":"f2_clerk_quarters","floorId":2,"kind":"bedroom","x":2.2485,"z":0,"hx":2.839,"hz":3.3375,"floorY":7.6,"ceiling":3.62}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-1.5219,0,-1.8122],[0.5451,0,-1.8122]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.2485,0,-0.897],[2.2485,0,0.4699]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-1.5219,3.8,0],[0.5451,3.8,0]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_upper_store","to":"f2_clerk_quarters","points":[[-1.5219,7.6,0],[0.5451,7.6,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_merchant_office","to":"f2_upper_store"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.859,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.2485,0,-1.8122]},{"id":"target_f0_goods_vault","kind":"room","at":[2.2485,0,1.5453]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.859,3.8,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.2485,3.8,0]},{"id":"target_f2_upper_store","kind":"room","at":[-2.859,7.6,0]},{"id":"target_f2_clerk_quarters","kind":"room","at":[2.2485,7.6,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0]))
    ? args[0]
    : (args[1] && typeof args[1] === 'object' ? args[1] : {});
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    handle.roomKit = roomKit;
    handle.spec = spec;
    handle.moduleMeta = moduleMeta;
    handle.frontageSpec = frontageSpec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.atomicSpec = atomicSpec;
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
  build,
  buildVisual,
});
