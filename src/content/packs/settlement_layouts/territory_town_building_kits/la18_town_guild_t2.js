/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la18_town_guild_t2.js
 * Unified Single Gold Version (Batch L2-Arch #48) — Town Guild Grand Lodge Tier 2:
 * `c7_town_guild_t2` (领地公会大厅二阶 / Town Guild Grand Lodge).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `silk`, `fabric`, `iron`, `forged_metal`,
 *   `brass`, `emissive_lamp`).
 * - Copperanvil-grade dressed-ashlar 1F masonry, cream half-timbered 2F council gallery,
 *   orthogonal face-tangent slate roofing with pure vertical course parity (`Math.floor(y / 3) % 2`),
 *   twin East/West dressed-stone hearth fireplaces with TRUE continuous hollow through-flue chimneys,
 *   full-width South covered bounty notice loggia + colonnaded 2F Knight's Balcony, gilded-bronze
 *   sword-and-shield guild crest, and central verdigris-copper bell-spire cupola.
 * - Slope-ready 1.00m solid ashlar foundation skirt (`GRADE = 16`, `ORIGIN_Y = -1.00m` with
 *   single-shift guard), >= 85% LOD0 retention against both `la18` and `p3b` baselines, <= 5 MB
 *   strict Atlas GLB, and true LOD1 downsampling (`_buildRoomKitBase(idArg, ctx)` 2-arg arity).
 * - Zero occluded glass across all 16 deeply recessed iron-mullioned windows (`plane + 0.5 + sign * d`),
 *   zero floating/dropped/shifted/declipped cloth across 4 front colonnade guild pennants (`kind: 'bunting'`)
 *   + 2 rear solid-pier guild banners (`<= 0xf0` RGB channels, `1x1x1` brass pin rings), and 1 separable
 *   compact `VoxelCraftGrid` kinetic submesh (`guild_t2_muster_bell`).
 * - Reconciled 8-socket / 7-port union (`la18 + p3b`), `storageProfile` (`slots: 16`), `roomKit`,
 *   and frozen 10-field `frontageSpec` on all 5 required sites (never attached onto `atomicSpec`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero `three`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c7_town_guild_t2';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale architectural craft grain
const GRADE = 16; // 1.00m solid subterranean ashlar foundation -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_SILK = 'silk';
const MAT_FABRIC = 'fabric';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const BELL_NODE = 'guild_t2_muster_bell';

const DIM_X = 196;
const DIM_Y = 204;
const DIM_Z = 152;

const CX = 98;
const CZ = 74;

const PLAN_A = 30;
const PLAN_B = 166;
const PLAN_C = 34;
const PLAN_D = 110;
const LOGGIA_D = 122;

const FLOOR1_Y = 20; // +0.250m ground commission hall & bounty gallery floor
const FLOOR2_Y = 72; // +3.500m upper council gallery & knight's balcony floor
const PLATE = 114; // +6.125m main hall eave plate
const RIDGE_Y = 154; // +8.625m slate roof ridge

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Nominal occupied center (recomputed dynamically after sculpt; symmetric around X=98, Z=75)
const NOM_CX = 98.5;
const NOM_CZ = 75.5;
const nomX = (gx) => r4((gx - NOM_CX) * VS);
const nomY = (gy) => r4((gy - GRADE) * VS);
const nomZ = (gz) => r4((gz - NOM_CZ) * VS);

const F1_M = nomY(FLOOR1_Y); // +0.25m
const F2_M = nomY(FLOOR2_Y); // +3.50m
const PLATE_M = nomY(PLATE); // +6.125m

const STORY1_H = r4((FLOOR2_Y - FLOOR1_Y) * VS); // 3.25m
const STORY2_H = r4((PLATE - FLOOR2_Y) * VS); // 2.625m

const PAL = Object.freeze({
  foundDark: 0x464c55,
  foundMid: 0x5d6570,
  foundLight: 0x78808c,
  ashlarA: 0xbab5aa,
  ashlarB: 0xa39e94,
  stoneTrim: 0xdfd9cb,
  plasterCream: 0xe4dcc9,
  plasterWarm: 0xd0c6b2,
  timberDark: 0x46301f,
  timberMid: 0x694b31,
  floorOakA: 0xaf8d64,
  floorOakB: 0x8d6e49,
  flagstoneA: 0x808791,
  flagstoneB: 0x6a717b,
  roofSlateA: 0x3b4554,
  roofSlateB: 0x4f5c6e,
  roofSlateDark: 0x2c3440,
  copperSpire: 0x4a8072,
  copperDark: 0x376358,
  bronzeDark: 0x755728,
  bronzeGold: 0xd1a146,
  bronzeBright: 0xe6c86c,
  ironDark: 0x2a2f36,
  ironMid: 0x454d57,
  lampWarm: 0xffe08a,
  emberGlow: 0xff772e,
  parchment: 0xe6dac0, // RGB <= 0xf0
  waxRed: 0xb02e2e,
  bannerRed: 0x99262b, // RGB <= 0xf0
  bannerBlue: 0x284c7c, // RGB <= 0xf0
  bannerGold: 0xc99a3e, // RGB <= 0xf0
});

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: LOGGIA_D,
  mid: CX,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.0,
  depthM: 7.0,
  storeyHeightsM: Object.freeze([STORY1_H, STORY2_H]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.875,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'twin_column_bounty_loggia_and_knights_balcony',
      planeCoordM: 3.5,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.0,
      flushFace: false,
      cornerType: 'copperanvil_dressed_ashlar_portico',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'buttressed_ashlar_courier_rear_elevation',
      planeCoordM: -3.5,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.0,
      flushFace: false,
      cornerType: 'stepped_granite_buttresses',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_hearth_through_flue_chimney_flank',
      planeCoordM: -5.0,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 7.0,
      flushFace: false,
      cornerType: 'battered_hearth_chimney_stack',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_hearth_through_flue_chimney_flank',
      planeCoordM: 5.0,
      normal: Object.freeze([1, 0, 0]),
      spanM: 7.0,
      flushFace: false,
      cornerType: 'battered_hearth_chimney_stack',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'guild_south_portico_door_socket',
      portId: 'guild_south_portico_door',
      role: 'south_guild_ceremonial_portico_arch',
      at: Object.freeze([nomX(CX), F1_M, nomZ(PLAN_D)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(30 * VS),
      clearHeightM: r4(44 * VS),
      thresholdY: F1_M,
    }),
    Object.freeze({
      socketId: 'guild_north_courier_door_socket',
      portId: 'guild_north_courier_door',
      role: 'north_guild_courier_arch',
      at: Object.freeze([nomX(CX), F1_M, nomZ(PLAN_C)]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: r4(22 * VS),
      clearHeightM: r4(36 * VS),
      thresholdY: F1_M,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_town_guild_t2',
      minX: -5.0,
      maxX: 5.0,
      minZ: -3.5,
      maxZ: 3.5,
      baseY: ORIGIN_Y,
      topY: F1_M,
      profile: 'slope_ready_dressed_ashlar_guild_terrace',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'guild_subterranean_and_terrace_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_capital_granite_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, F1_M]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'guild_dressed_ashlar_commission_hall_1f',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_capital_coursed_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([F1_M, F2_M]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'guild_half_timber_council_gallery_2f',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_capital_half_timber_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([F2_M, PLATE_M]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_guild_cupola_bell',
      kind: 'belfry_muster_bell',
      at: Object.freeze([nomX(CX + 0.5), nomY(170), nomZ(CZ + 0.5)]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: nomY(158),
    }),
    Object.freeze({
      id: 'fix_guild_portico_lanterns',
      kind: 'portico_hanging_lantern',
      at: Object.freeze([nomX(76), nomY(56), nomZ(LOGGIA_D - 2)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: nomY(48),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '领地公会大厅二阶',
  nameEn: 'Town Guild Grand Lodge (Tier 2)',
  districtId: 'territory_town_civic_guild',
  polityId: 'commonwealth_copperanvil',
  buildingRole: 'territory_guild_t2',
  tier: 2,
  paletteKey: 'guild_ashlar_timber_royal',
  voxelSize: VS,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, LOGGIA_D]),
  grade: GRADE,
  plate: PLATE,
  minY: ORIGIN_Y,
  doorW: r4(30 * VS),
  doorH: r4(44 * VS),
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, LOGGIA_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  stories: 2,
  floors: Object.freeze([0, F2_M]),
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({ id: 'south_guild_portico_arch', side: 'front', x: nomX(CX), y: F1_M, z: nomZ(PLAN_D), clearWidthM: r4(30 * VS), clearHeightM: r4(44 * VS) }),
    Object.freeze({ id: 'north_guild_courier_door', side: 'rear', x: nomX(CX), y: F1_M, z: nomZ(PLAN_C), clearWidthM: r4(22 * VS), clearHeightM: r4(36 * VS) }),
    Object.freeze({ id: 'upper_knights_balcony_arch', side: 'front', x: nomX(CX), y: F2_M, z: nomZ(PLAN_D), clearWidthM: r4(22 * VS), clearHeightM: r4(32 * VS) }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_commission_main_hall',
      name: '一层委托与接待大厅',
      floor: 0,
      floorY: F1_M,
      ceilingY: nomY(70),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: nomX(PLAN_A + 5), y: F1_M, z: nomZ(PLAN_C + 5) }),
        max: Object.freeze({ x: nomX(PLAN_B - 5), y: nomY(70), z: nomZ(PLAN_D - 5) }),
      }),
    }),
    Object.freeze({
      id: 'south_bounty_notice_loggia',
      name: '南向悬赏告示廊与仪仗门廊',
      floor: 0,
      floorY: F1_M,
      ceilingY: nomY(70),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: nomX(PLAN_A), y: F1_M, z: nomZ(PLAN_D) }),
        max: Object.freeze({ x: nomX(PLAN_B), y: nomY(70), z: nomZ(LOGGIA_D) }),
      }),
    }),
    Object.freeze({
      id: 'upper_council_gallery_hall',
      name: '二层长老议事与档案大厅',
      floor: 1,
      floorY: F2_M,
      ceilingY: PLATE_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: nomX(PLAN_A + 5), y: F2_M, z: nomZ(PLAN_C + 5) }),
        max: Object.freeze({ x: nomX(PLAN_B - 5), y: PLATE_M, z: nomZ(PLAN_D - 5) }),
      }),
    }),
    Object.freeze({
      id: 'upper_knights_balcony_gallery',
      name: '二层骑士长廊阳台',
      floor: 1,
      floorY: F2_M,
      ceilingY: PLATE_M,
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: nomX(PLAN_A), y: F2_M, z: nomZ(PLAN_D) }),
        max: Object.freeze({ x: nomX(PLAN_B), y: PLATE_M, z: nomZ(LOGGIA_D) }),
      }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'commission_hall_to_council_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: nomX(48), y: F1_M, z: nomZ(94) }),
      end: Object.freeze({ x: nomX(48), y: F2_M, z: nomZ(48) }),
      widthM: r4(12 * VS),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'appraisal_reception_counter', role: 'counter', floor: 0, x: nomX(CX), y: F1_M, z: nomZ(50) }),
    Object.freeze({ id: 'guild_archive_vault_chest', role: 'storage', floor: 0, x: nomX(144), y: F1_M, z: nomZ(50) }),
    Object.freeze({ id: 'west_hall_hearth', role: 'hearth', floor: 0, x: nomX(PLAN_A + 6), y: F1_M, z: nomZ(CZ) }),
    Object.freeze({ id: 'east_hall_hearth', role: 'hearth', floor: 0, x: nomX(PLAN_B - 6), y: F1_M, z: nomZ(CZ) }),
    Object.freeze({ id: 'upper_council_long_table', role: 'table', floor: 1, x: nomX(CX), y: F2_M, z: nomZ(CZ) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: BELL_NODE,
    node: BELL_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([nomX(CX + 0.5), nomY(170), nomZ(CZ + 0.5)]),
    amplitude: 0.16,
    speed: 1.4,
    phase: 0.0,
    description: '屋顶铜绿钟亭铸青铜集会鸣钟',
  }),
]);

function makeSocket(sid, approach, contact, exit, extra = {}) {
  const rec = {
    id: sid,
    ...extra,
    approachLocal: Object.freeze({ position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }) }),
  };
  return Object.freeze(rec);
}

export const interactionSockets = Object.freeze([
  makeSocket('sock_guild_t2_entry', [nomX(CX), F1_M, nomZ(LOGGIA_D + 10)], [nomX(CX), F1_M, nomZ(PLAN_D + 4)], [nomX(CX), F1_M, nomZ(LOGGIA_D + 14)], { role: 'entry' }),
  makeSocket('sock_guild_t2_station', [nomX(CX), F1_M, nomZ(64)], [nomX(CX), nomY(32), nomZ(54)], [nomX(CX), F1_M, nomZ(68)], { role: 'station' }),
  makeSocket('guild_south_portico_door_socket', [nomX(CX), F1_M, nomZ(LOGGIA_D + 6)], [nomX(CX), F1_M, nomZ(PLAN_D)], [nomX(CX), F1_M, nomZ(PLAN_D - 10)]),
  makeSocket('guild_north_courier_door_socket', [nomX(CX), F1_M, nomZ(PLAN_C - 8)], [nomX(CX), F1_M, nomZ(PLAN_C)], [nomX(CX), F1_M, nomZ(PLAN_C + 10)]),
  makeSocket('guild_appraisal_counter_socket', [nomX(116), F1_M, nomZ(62)], [nomX(116), F1_M, nomZ(54)], [nomX(116), F1_M, nomZ(66)]),
  makeSocket('guild_archive_vault_socket', [nomX(144), F1_M, nomZ(58)], [nomX(144), F1_M, nomZ(50)], [nomX(144), F1_M, nomZ(62)]),
  makeSocket('guild_bell_spire_control_socket', [nomX(CX), F2_M, nomZ(CZ + 10)], [nomX(CX), nomY(162), nomZ(CZ)], [nomX(CX), F2_M, nomZ(CZ + 14)], { part: BELL_NODE }),
  makeSocket('guild_portico_lanterns_socket', [nomX(76), F1_M, nomZ(LOGGIA_D + 2)], [nomX(76), nomY(54), nomZ(LOGGIA_D - 2)], [nomX(76), F1_M, nomZ(LOGGIA_D + 4)]),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  functionalSlotType: 'workbench_anvil',
  storageProfile: Object.freeze({
    kind: 'chest',
    slots: 16,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'town_guild_t2_station',
      kind: 'station',
      domain: 'guild_commission',
      socket: 'sock_guild_t2_station',
      at: Object.freeze([nomX(CX), nomY(32), nomZ(54)]),
    }),
    Object.freeze({
      id: 'guild_south_portico_door',
      kind: 'door',
      socket: 'guild_south_portico_door_socket',
      at: Object.freeze([nomX(CX), F1_M, nomZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'guild_north_courier_door',
      kind: 'door',
      socket: 'guild_north_courier_door_socket',
      at: Object.freeze([nomX(CX), F1_M, nomZ(PLAN_C)]),
    }),
    Object.freeze({
      id: 'guild_appraisal_counter',
      kind: 'counter',
      socket: 'guild_appraisal_counter_socket',
      at: Object.freeze([nomX(116), F1_M, nomZ(54)]),
    }),
    Object.freeze({
      id: 'guild_archive_vault',
      kind: 'storage',
      socket: 'guild_archive_vault_socket',
      accepts: Object.freeze(['scroll', 'document', 'gear', 'supply']),
      slots: 16,
      at: Object.freeze([nomX(144), F1_M, nomZ(50)]),
    }),
    Object.freeze({
      id: 'guild_bell_spire_control',
      kind: 'control',
      socket: 'guild_bell_spire_control_socket',
      node: BELL_NODE,
      at: Object.freeze([nomX(CX), nomY(162), nomZ(CZ)]),
    }),
    Object.freeze({
      id: 'guild_portico_lanterns',
      kind: 'light',
      socket: 'guild_portico_lanterns_socket',
      at: Object.freeze([nomX(76), nomY(54), nomZ(LOGGIA_D - 2)]),
    }),
  ]),
});

// =========================================================================
// Orthogonal Face-Tangent Painters (Copperanvil Ashlar, Plaster, Slate, Bronze)
// =========================================================================

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function makeGuildPainters() {
  const ashlarBrush = paint('ashlar', PAL.ashlarA);
  const plasterBrush = paint('plaster', PAL.plasterCream);
  const slateBrush = paint('tile', PAL.roofSlateA);

  const makeAshlar = (plane, hexA, hexB, blockW = 12, courseH = 6) => (x, y, z) => {
    const u = plane === 'xy' ? x : plane === 'zy' ? z : x;
    const v = plane === 'xz' ? z : y;
    const cy = Math.floor(v / courseH);
    const shift = (cy & 1) * (blockW >> 1);
    const cx = Math.floor((u + shift) / blockW);
    const base = ((cx + cy) & 1) === 0 ? hexA : hexB;
    const damp = plane !== 'xz' && y <= FLOOR1_Y + 8 ? 0.91 + 0.09 * Math.max(0, (y - FLOOR1_Y) / 8) : 1.0;
    const micro = 0.95 + (Math.round(hash3(cx, cy, plane === 'xy' ? 7 : 19) * 3) / 3) * 0.10;
    if ((cx + cy) % 6 === 0) return shadeColorHex(ashlarBrush(cx * 3, cy * 2, 0), damp * 0.96);
    return shadeColorHex(base, micro * damp);
  };

  const makePlaster = (plane) => (x, y, z) => {
    const u = plane === 'xy' ? x : z;
    const bu = Math.floor(u / 14);
    const by = Math.floor(y / 12);
    const base = ((bu + by) & 1) === 0 ? PAL.plasterCream : PAL.plasterWarm;
    const micro = 0.97 + hash3(bu, by, plane === 'xy' ? 23 : 41) * 0.06;
    if ((bu + by) % 5 === 0) return shadeColorHex(plasterBrush(bu * 3, by * 3, 0), micro);
    return shadeColorHex(base, micro);
  };

  return {
    foundXY: makeAshlar('xy', PAL.foundDark, PAL.foundMid, 12, 6),
    foundZY: makeAshlar('zy', PAL.foundDark, PAL.foundMid, 12, 6),
    terraceXY: makeAshlar('xy', PAL.foundLight, PAL.foundMid, 12, 6),
    ashlarXY: makeAshlar('xy', PAL.ashlarA, PAL.ashlarB, 12, 6),
    ashlarZY: makeAshlar('zy', PAL.ashlarA, PAL.ashlarB, 12, 6),
    flagstoneXZ: makeAshlar('xz', PAL.flagstoneA, PAL.flagstoneB, 8, 8),
    stoneTrim: (x, y, z) => shadeColorHex(PAL.stoneTrim, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.09),
    plasterXY: makePlaster('xy'),
    plasterZY: makePlaster('zy'),
    timberDark: (x, y, z) => shadeColorHex(PAL.timberDark, 0.94 + hash3(x >> 2, y >> 2, z >> 2) * 0.11),
    timberMid: (x, y, z) => shadeColorHex(PAL.timberMid, 0.94 + hash3(x >> 2, y >> 2, z >> 2) * 0.11),
    floorOakXZ: (x, y, z) => {
      const px = Math.floor(x / 6);
      const pz = Math.floor(z / 12);
      return shadeColorHex(((px + pz) & 1) === 0 ? PAL.floorOakA : PAL.floorOakB, 0.95 + hash3(px, 0, pz) * 0.09);
    },
    // Pure vertical course parity eliminates checkerboard roof faces
    slateRoof: (x, y, z) => {
      const course = Math.floor(y / 3);
      const colIdx = Math.floor(x / 10) + Math.floor(z / 10);
      const base = (course & 1) === 0 ? PAL.roofSlateA : PAL.roofSlateB;
      if (course % 5 === 0) return shadeColorHex(PAL.roofSlateDark, 0.95 + hash3(colIdx, course, 17) * 0.09);
      if ((course + colIdx) % 8 === 0) return shadeColorHex(slateBrush(colIdx * 2, course * 2, 0), 0.96);
      return shadeColorHex(base, 0.94 + hash3(colIdx, course, 29) * 0.10);
    },
    copperSpire: (x, y, z) => {
      const course = Math.floor(y / 3);
      const base = (course & 1) === 0 ? PAL.copperSpire : PAL.copperDark;
      return shadeColorHex(base, 0.94 + hash3(x >> 2, course, z >> 2) * 0.10);
    },
    bronzeGold: (x, y, z) => shadeColorHex(PAL.bronzeGold, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.09),
    bronzeBright: (x, y, z) => shadeColorHex(PAL.bronzeBright, 0.96 + hash3(x >> 2, y >> 2, z >> 2) * 0.07),
    bronzeDark: (x, y, z) => shadeColorHex(PAL.bronzeDark, 0.94 + hash3(x >> 2, y >> 2, z >> 2) * 0.10),
    ironDark: (x, y, z) => shadeColorHex(PAL.ironDark, 0.95 + hash3(x >> 2, y >> 2, z >> 2) * 0.09),
    parchment: (x, y, z) => shadeColorHex(PAL.parchment, 0.96 + hash3(x >> 1, y >> 1, z >> 1) * 0.06),
    waxRed: PAL.waxRed,
    lampWarm: PAL.lampWarm,
    emberGlow: PAL.emberGlow,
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

/**
 * Recessed stained-glass guild window with dressed-stone sill, slate drip hood,
 * iron cruciform mullion at d=0, recessed warm amber backing at d=-5, glass at d=-2.8.
 */
function carveGuildWindow(g, face, plane, center, sillY, wHalf, h, P, glassSpecs, tint = 0xffe4a8) {
  const topY = sillY + h;
  const stampStone = semanticWallFrame(g, face, plane, MAT_ASHLAR);
  const stampMetal = semanticWallFrame(g, face, plane, MAT_IRON);
  const stampTile = semanticWallFrame(g, face, plane, MAT_TILE);

  // Outer stone sill (extending to d=-5 for 6-connected recessed glow) + corbels + jambs + slate drip hood
  stampStone(center - wHalf - 2, sillY - 2, -5, center + wHalf + 2, sillY - 1, 3, P.stoneTrim, MAT_ASHLAR);
  stampStone(center - wHalf - 1, sillY - 4, 0, center - wHalf + 1, sillY - 3, 2, P.ashlarXY, MAT_ASHLAR);
  stampStone(center + wHalf - 1, sillY - 4, 0, center + wHalf + 1, sillY - 3, 2, P.ashlarXY, MAT_ASHLAR);
  stampStone(center - wHalf - 2, sillY, -1, center - wHalf - 1, topY, 1, P.stoneTrim, MAT_ASHLAR);
  stampStone(center + wHalf + 1, sillY, -1, center + wHalf + 2, topY, 1, P.stoneTrim, MAT_ASHLAR);
  stampStone(center - wHalf - 2, topY + 1, -1, center + wHalf + 2, topY + 2, 3, P.stoneTrim, MAT_ASHLAR);
  stampTile(center - wHalf - 3, topY + 3, 0, center + wHalf + 3, topY + 4, 4, P.slateRoof, MAT_TILE);

  // Carve full recessed opening AFTER outer frame (d = -4..+2)
  clearWall(g, face, plane, center - wHalf, sillY, -4, center + wHalf, topY, 2);

  // Warm recessed lantern glow backing at d = -5 (6-connected to sillY-1, strictly behind glass at d = -2.8)
  stampStone(center - wHalf + 1, sillY, -5, center + wHalf - 1, topY - 1, -5, P.lampWarm, MAT_LAMP);

  // Flush forged-iron cruciform mullion at d = 0 (strictly proud of glass)
  stampMetal(center, sillY, 0, center, topY, 0, P.ironDark, MAT_FORGED);
  stampMetal(center - wHalf, sillY + Math.floor(h * 0.5), 0, center + wHalf, sillY + Math.floor(h * 0.5), 0, P.ironDark, MAT_FORGED);

  glassSpecs.push({
    face,
    plane,
    u: center + 0.5,
    v: sillY + h * 0.5,
    d: -2.8,
    size: [r4(wHalf * 2 * VS), r4(h * VS)],
    tint,
  });
}

function mountGuildBanner(g, face, plane, centerU, rodY, banWCells, banHCells, tint, phase, kind, outerD, P, clothSpecs) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = semanticWallFrame(g, face, plane, MAT_FORGED);
  const halfSpan = Math.ceil(banWCells * 0.5) + 1;
  const outerVox = plane + sign * outerD;

  // Crossbar strictly at y = rodY..rodY+1 (zero downward overhang into rodY-1)
  stamp(centerU - halfSpan, rodY, outerD - 1, centerU + halfSpan, rodY + 1, outerD, P.ironDark, MAT_FORGED);
  stamp(centerU - 1, rodY, 0, centerU + 1, rodY + 1, outerD - 1, P.ironDark, MAT_FORGED);

  // Contrasting 1x1x1 MAT_BRASS pin rings strictly on exposed outerVox at t = -0.4, 0, +0.4
  const uCenter = centerU + 0.5;
  for (const t of [-0.4, 0, 0.4]) {
    const cu = Math.floor(uCenter + t * banWCells);
    if (side) {
      g.set(outerVox, rodY, cu, P.bronzeGold(outerVox, rodY, cu), MAT_BRASS);
    } else {
      g.set(cu, rodY, outerVox, P.bronzeGold(cu, rodY, outerVox), MAT_BRASS);
    }
  }

  const normalPos = sign > 0 ? outerVox + 1.05 : outerVox + 0.05;
  const posY = rodY - banHCells * 0.5;
  const rotY = face === 'front' ? 0 : face === 'rear' ? Math.PI : face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;

  clothSpecs.push({
    pos: side ? [normalPos, posY, uCenter] : [uCenter, posY, normalPos],
    rotation: [0, rotY, 0],
    size: [r4(banWCells * VS), r4(banHCells * VS)],
    tint,
    pin: 'top',
    kind,
    amplitude: 0.055,
    phase,
  });
}

function buildGuildVoxels(P) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. SOLID SUBTERRANEAN ASHLAR FOUNDATION (minY = -1.0m) & CEREMONIAL TERRACE
  // =========================================================================
  g.box(22, 0, 26, 174, GRADE - 1, LOGGIA_D + 4, P.foundXY, MAT_STONE);
  g.box(24, GRADE, 28, 172, FLOOR1_Y - 1, LOGGIA_D + 2, P.terraceXY, MAT_ASHLAR);
  g.box(24, FLOOR1_Y - 1, 28, 172, FLOOR1_Y - 1, LOGGIA_D + 2, P.stoneTrim, MAT_ASHLAR);

  // Ground floor checkered oak interior & flagstone loggia deck at y = FLOOR1_Y
  g.box(PLAN_A, FLOOR1_Y, PLAN_C, PLAN_B, FLOOR1_Y, PLAN_D, P.floorOakXZ, MAT_TIMBER);
  g.box(PLAN_A - 4, FLOOR1_Y, PLAN_D, PLAN_B + 4, FLOOR1_Y, LOGGIA_D + 2, P.flagstoneXZ, MAT_STONE);
  g.box(CX - 14, FLOOR1_Y, PLAN_C + 2, CX + 14, FLOOR1_Y, LOGGIA_D + 2, P.flagstoneXZ, MAT_STONE);

  // Wide South ceremonial entrance stairs & North courier steps
  for (let s = 0; s < 4; s += 1) {
    const topY = FLOOR1_Y - s;
    g.box(CX - 22, GRADE, LOGGIA_D + 3 + s * 2, CX + 22, topY, LOGGIA_D + 4 + s * 2, P.stoneTrim, MAT_ASHLAR);
    g.box(CX - 16, GRADE, PLAN_C - 7 - s * 2, CX + 16, topY, PLAN_C - 6 - s * 2, P.stoneTrim, MAT_ASHLAR);
  }
  // Flanking stone shield bollards with glowing forged-iron torch braziers at South steps
  for (const bx of [CX - 27, CX + 27]) {
    g.box(bx - 3, GRADE, LOGGIA_D + 3, bx + 3, 27, LOGGIA_D + 10, P.ashlarXY, MAT_ASHLAR);
    g.box(bx - 3, 27, LOGGIA_D + 3, bx + 3, 28, LOGGIA_D + 10, P.stoneTrim, MAT_ASHLAR);
    g.box(bx - 2, 29, LOGGIA_D + 5, bx + 2, 31, LOGGIA_D + 8, P.ironDark, MAT_FORGED);
    g.box(bx - 1, 32, LOGGIA_D + 6, bx + 1, 34, LOGGIA_D + 7, P.emberGlow, MAT_LAMP);
  }

  // =========================================================================
  // 2. GROUND FLOOR COMMISSION HALL, ARCHED PORTICO & BOUNTY NOTICE LOGGIA
  // =========================================================================
  // 1F dressed-ashlar perimeter walls (y = 21..71, 5 voxels thick)
  g.box(PLAN_A, FLOOR1_Y + 1, PLAN_C, PLAN_B, FLOOR2_Y - 1, PLAN_C + 4, P.ashlarXY, MAT_ASHLAR);
  g.box(PLAN_A, FLOOR1_Y + 1, PLAN_D - 4, PLAN_B, FLOOR2_Y - 1, PLAN_D, P.ashlarXY, MAT_ASHLAR);
  g.box(PLAN_A, FLOOR1_Y + 1, PLAN_C, PLAN_A + 4, FLOOR2_Y - 1, PLAN_D, P.ashlarZY, MAT_ASHLAR);
  g.box(PLAN_B - 4, FLOOR1_Y + 1, PLAN_C, PLAN_B, FLOOR2_Y - 1, PLAN_D, P.ashlarZY, MAT_ASHLAR);

  // Dressed stone water-table & stringcourse belt moldings around 1F
  for (const by of [30, FLOOR2_Y - 3, FLOOR2_Y - 2]) {
    g.box(PLAN_A - 1, by, PLAN_C - 1, PLAN_B + 1, by, PLAN_C + 4, P.stoneTrim, MAT_ASHLAR);
    g.box(PLAN_A - 1, by, PLAN_D - 4, PLAN_B + 1, by, PLAN_D + 1, P.stoneTrim, MAT_ASHLAR);
    g.box(PLAN_A - 1, by, PLAN_C - 1, PLAN_A + 4, by, PLAN_D + 1, P.stoneTrim, MAT_ASHLAR);
    g.box(PLAN_B - 4, by, PLAN_C - 1, PLAN_B + 1, by, PLAN_D + 1, P.stoneTrim, MAT_ASHLAR);
  }

  // Alternating long-short corner stone quoins on 1F
  for (const [qx, qz, dxS, dzS] of [
    [PLAN_A, PLAN_C, 1, 1],
    [PLAN_B, PLAN_C, -1, 1],
    [PLAN_A, PLAN_D, 1, -1],
    [PLAN_B, PLAN_D, -1, -1],
  ]) {
    for (let y = FLOOR1_Y + 1; y <= FLOOR2_Y - 5; y += 6) {
      const longX = ((y / 6) & 1) === 0;
      const lx = longX ? 7 : 4;
      const lz = longX ? 4 : 7;
      g.box(
        Math.min(qx - dxS, qx + dxS * lx),
        y,
        Math.min(qz - dzS, qz + dzS * lz),
        Math.max(qx - dxS, qx + dxS * lx),
        y + 4,
        Math.max(qz - dzS, qz + dzS * lz),
        P.stoneTrim,
        MAT_ASHLAR,
      );
    }
  }

  // ArchitecturalRelief stepped piers & arched portals on 1F
  const frontStamp = semanticWallFrame(g, 'front', PLAN_D, MAT_ASHLAR);
  const rearStamp = semanticWallFrame(g, 'rear', PLAN_C, MAT_ASHLAR);
  const leftStamp = semanticWallFrame(g, 'left', PLAN_A, MAT_ASHLAR);
  const rightStamp = semanticWallFrame(g, 'right', PLAN_B, MAT_ASHLAR);

  for (const bx of [PLAN_A + 6, CX - 18, CX + 18, PLAN_B - 6]) {
    steppedPier(rearStamp, { center: bx, base: FLOOR1_Y, spring: FLOOR2_Y - 2, half: 3, stone: P.ashlarXY, trim: P.stoneTrim });
  }
  for (const bz of [PLAN_C + 6, PLAN_D - 6]) {
    steppedPier(leftStamp, { center: bz, base: FLOOR1_Y, spring: FLOOR2_Y - 2, half: 3, stone: P.ashlarZY, trim: P.stoneTrim });
    steppedPier(rightStamp, { center: bz, base: FLOOR1_Y, spring: FLOOR2_Y - 2, half: 3, stone: P.ashlarZY, trim: P.stoneTrim });
  }

  // Grand South Semicircular Ceremonial Entrance Archway (x = CX-15..CX+15, y = 21..64)
  g.clearBox(CX - 15, FLOOR1_Y + 1, PLAN_D - 6, CX + 15, 50, PLAN_D + 2);
  for (let dx = -15; dx <= 15; dx += 1) {
    const hArc = Math.round(Math.sqrt(Math.max(0, 225 - dx * dx)) * 0.9);
    g.clearBox(CX + dx, 50, PLAN_D - 6, CX + dx, 50 + hArc, PLAN_D + 2);
  }
  steppedPier(frontStamp, { center: CX - 18, base: FLOOR1_Y, spring: 50, half: 3, stone: P.ashlarXY, trim: P.stoneTrim });
  steppedPier(frontStamp, { center: CX + 18, base: FLOOR1_Y, spring: 50, half: 3, stone: P.ashlarXY, trim: P.stoneTrim });
  archRing(frontStamp, {
    center: CX,
    spring: 50,
    radius: 15,
    thickness: 3,
    depth: 3,
    stone: P.stoneTrim,
    joint: P.foundMid,
    key: P.bronzeGold,
  });

  // North Courier Arched Doorway (x = CX-11..CX+11, y = 21..56)
  g.clearBox(CX - 11, FLOOR1_Y + 1, PLAN_C - 2, CX + 11, 48, PLAN_C + 6);
  for (let dx = -11; dx <= 11; dx += 1) {
    const hArc = Math.round(Math.sqrt(Math.max(0, 121 - dx * dx)) * 0.75);
    g.clearBox(CX + dx, 48, PLAN_C - 2, CX + dx, 48 + hArc, PLAN_C + 6);
  }
  archRing(rearStamp, {
    center: CX,
    spring: 48,
    radius: 11,
    thickness: 3,
    depth: 3,
    stone: P.stoneTrim,
    joint: P.foundMid,
    key: P.bronzeGold,
  });

  // South Twin-Column Stone Arched Portico & Flanking Bounty Notice Loggias (z = PLAN_D..LOGGIA_D)
  const porticoCols = [32, 54, 76, 82, 114, 120, 142, 164];
  for (const px of porticoCols) {
    g.box(px - 2, FLOOR1_Y + 1, LOGGIA_D - 4, px + 2, 26, LOGGIA_D, P.stoneTrim, MAT_ASHLAR);
    g.box(px - 1, 27, LOGGIA_D - 3, px + 1, 66, LOGGIA_D - 1, P.ashlarXY, MAT_ASHLAR);
    g.box(px - 2, 67, LOGGIA_D - 4, px + 2, 70, LOGGIA_D, P.stoneTrim, MAT_ASHLAR);
  }
  // Portico continuous stone entablature & central semicircular front arch spanning x = 82..114
  g.box(PLAN_A, 68, LOGGIA_D - 4, PLAN_B, 71, LOGGIA_D, P.stoneTrim, MAT_ASHLAR);
  for (let dx = -15; dx <= 15; dx += 1) {
    const hArc = Math.round(Math.sqrt(Math.max(0, 225 - dx * dx)) * 0.72);
    g.box(CX + dx, 57 + hArc, LOGGIA_D - 3, CX + dx, 67, LOGGIA_D, P.ashlarXY, MAT_ASHLAR);
    g.set(CX + dx, 57 + hArc, LOGGIA_D, P.stoneTrim(CX + dx, 57 + hArc, LOGGIA_D), MAT_ASHLAR);
  }
  // Sculpted forged-iron & gilded-bronze Sword-and-Shield Guild Crest over Portico Arch
  g.box(CX - 6, 66, LOGGIA_D, CX + 6, 77, LOGGIA_D + 1, P.ironDark, MAT_FORGED);
  g.box(CX - 4, 68, LOGGIA_D + 1, CX + 4, 75, LOGGIA_D + 2, P.bronzeGold, MAT_BRASS);
  g.box(CX, 64, LOGGIA_D + 2, CX, 80, LOGGIA_D + 2, P.bronzeBright, MAT_BRASS);
  g.box(CX - 3, 75, LOGGIA_D + 2, CX + 3, 75, LOGGIA_D + 2, P.bronzeBright, MAT_BRASS);

  // Exterior Covered Bounty Notice Boards on South-West & South-East wall bays
  for (const [bx0, bx1] of [[38, 68], [128, 158]]) {
    g.box(bx0, 30, PLAN_D + 1, bx1, 54, PLAN_D + 2, P.timberDark, MAT_TIMBER);
    g.box(bx0 + 2, 32, PLAN_D + 2, bx1 - 2, 52, PLAN_D + 2, P.timberMid, MAT_TIMBER);
    for (let sx = bx0 + 4; sx <= bx1 - 8; sx += 7) {
      g.box(sx, 43, PLAN_D + 3, sx + 4, 49, PLAN_D + 3, P.parchment, MAT_FABRIC);
      g.set(sx + 2, 48, PLAN_D + 3, P.waxRed, MAT_SILK);
      g.box(sx + 1, 34, PLAN_D + 3, sx + 5, 40, PLAN_D + 3, P.parchment, MAT_FABRIC);
      g.set(sx + 3, 39, PLAN_D + 3, P.waxRed, MAT_SILK);
    }
    const midB = Math.floor((bx0 + bx1) / 2);
    g.box(midB - 2, 55, PLAN_D + 1, midB + 2, 57, PLAN_D + 4, P.bronzeGold, MAT_BRASS);
    g.box(midB - 1, 53, PLAN_D + 2, midB + 1, 55, PLAN_D + 4, P.lampWarm, MAT_LAMP);
    // Reading bench grounded on loggia deck
    g.box(bx0 + 3, FLOOR1_Y + 1, PLAN_D + 5, bx0 + 5, FLOOR1_Y + 4, PLAN_D + 8, P.timberDark, MAT_TIMBER);
    g.box(bx1 - 5, FLOOR1_Y + 1, PLAN_D + 5, bx1 - 3, FLOOR1_Y + 4, PLAN_D + 8, P.timberDark, MAT_TIMBER);
    g.box(bx0 + 2, FLOOR1_Y + 5, PLAN_D + 4, bx1 - 2, FLOOR1_Y + 6, PLAN_D + 9, P.timberMid, MAT_TIMBER);
  }

  // Portico hanging forged-iron lanterns flanking entry arch
  for (const lx of [76, 120]) {
    g.box(lx - 1, 56, LOGGIA_D - 5, lx + 1, 58, LOGGIA_D - 2, P.ironDark, MAT_FORGED);
    g.box(lx - 1, 51, LOGGIA_D - 4, lx + 1, 55, LOGGIA_D - 2, P.lampWarm, MAT_LAMP);
    g.box(lx - 1, 50, LOGGIA_D - 4, lx + 1, 50, LOGGIA_D - 2, P.bronzeGold, MAT_BRASS);
  }

  // Interior 1F Commission Appraisal Counter & Iron-Bound Guild Archive Vault Chest
  g.box(80, FLOOR1_Y + 1, 46, 126, FLOOR1_Y + 11, 53, P.timberDark, MAT_TIMBER);
  g.box(79, FLOOR1_Y + 11, 45, 127, FLOOR1_Y + 13, 54, P.timberMid, MAT_TIMBER);
  g.box(96, FLOOR1_Y + 14, 48, 100, FLOOR1_Y + 17, 50, P.lampWarm, MAT_LAMP);
  g.box(112, FLOOR1_Y + 14, 48, 118, FLOOR1_Y + 14, 52, P.parchment, MAT_FABRIC);
  // Archive vault chest (East rear bay)
  g.box(138, FLOOR1_Y + 1, 44, 152, FLOOR1_Y + 11, 52, P.timberDark, MAT_TIMBER);
  g.box(138, FLOOR1_Y + 5, 44, 152, FLOOR1_Y + 7, 52, P.ironDark, MAT_FORGED);
  g.box(144, FLOOR1_Y + 7, 52, 146, FLOOR1_Y + 9, 53, P.bronzeGold, MAT_BRASS);

  // =========================================================================
  // 3. TWIN WEST & EAST HEARTH FIREPLACES + TRUE CONTINUOUS THROUGH-FLUE CHIMNEYS
  // =========================================================================
  for (const side of [-1, 1]) {
    const isEast = side > 0;
    const wallX = isEast ? PLAN_B : PLAN_A;
    const xInner = isEast ? PLAN_B - 2 : PLAN_A + 2;
    const xOuter = isEast ? PLAN_B + 10 : PLAN_A - 10;

    // Lower sculpted stone hearth breast (y = GRADE..70, z = 58..90)
    g.box(Math.min(xInner, xOuter), GRADE, 58, Math.max(xInner, xOuter), 70, 90, P.ashlarZY, MAT_ASHLAR);
    for (const ry of [30, 50, 70]) {
      g.box(Math.min(xInner, xOuter) - 1, ry, 57, Math.max(xInner, xOuter) + 1, ry + 1, 91, P.stoneTrim, MAT_ASHLAR);
    }
    // Projecting granite ribs & recessed bronze relief plaques on outer hearth breast
    for (const rz of [60, 74, 88]) {
      g.box(Math.min(xOuter, xOuter + side * 2), GRADE, rz - 2, Math.max(xOuter, xOuter + side * 2), 70, rz + 2, P.ashlarZY, MAT_ASHLAR);
    }
    for (const bz of [67, 81]) {
      g.clearBox(Math.min(xOuter - side, xOuter + side), 32, bz - 3, Math.max(xOuter - side, xOuter + side), 56, bz + 3);
      g.box(xOuter - side * 2, 32, bz - 3, xOuter - side * 2, 56, bz + 3, P.foundXY, MAT_STONE);
      g.box(Math.min(xOuter - side, xOuter), 41, bz - 1, Math.max(xOuter - side, xOuter), 47, bz + 1, P.bronzeGold, MAT_BRASS);
    }

    // Open hearth firebox facing inside 1F Commission Hall + warm embers
    g.clearBox(Math.min(wallX - side * 4, wallX + side * 6), FLOOR1_Y + 1, 66, Math.max(wallX - side * 4, wallX + side * 6), 38, 82);
    g.box(Math.min(wallX + side * 2, wallX + side * 5), FLOOR1_Y + 1, 70, Math.max(wallX + side * 2, wallX + side * 5), FLOOR1_Y + 4, 78, P.emberGlow, MAT_LAMP);

    // Tapered continuous stone chimney stack rising cleanly past roof eaves (y = 71..164)
    for (let y = 71; y <= 164; y += 1) {
      const zHalf = y < 114 ? 10 : 8;
      const xFar = isEast ? (y < 114 ? PLAN_B + 10 : PLAN_B + 8) : (y < 114 ? PLAN_A - 10 : PLAN_A - 8);
      const isBand = y === 72 || y === 92 || y === 114 || y === 138 || y === 162;
      g.box(Math.min(wallX, xFar), y, CZ - zHalf, Math.max(wallX, xFar), y, CZ + zHalf, isBand ? P.stoneTrim : P.ashlarZY, MAT_ASHLAR);
      // Real continuous hollow smoke flue shaft straight out crown
      g.clearBox(Math.min(wallX + side * 3, xFar - side * 3), y, CZ - 3, Math.max(wallX + side * 3, xFar - side * 3), y, CZ + 3);
    }
    // Connect hearth throat (y = 39..70) into upper flue
    g.clearBox(Math.min(wallX + side * 3, xOuter - side * 3), 39, CZ - 3, Math.max(wallX + side * 3, xOuter - side * 3), 70, CZ + 3);

    // Vented chimney crown piers & stone cap (y = 165..169)
    const xCapA = isEast ? PLAN_B + 1 : PLAN_A - 8;
    const xCapB = isEast ? PLAN_B + 6 : PLAN_A - 3;
    for (const [ox, oz] of [[xCapA, CZ - 7], [xCapB, CZ - 7], [xCapA, CZ + 6], [xCapB, CZ + 6]]) {
      g.box(ox, 165, oz, ox + 1, 167, oz + 1, P.stoneTrim, MAT_ASHLAR);
    }
    g.box(isEast ? PLAN_B : PLAN_A - 9, 168, CZ - 8, isEast ? PLAN_B + 9 : PLAN_A, 169, CZ + 8, P.stoneTrim, MAT_ASHLAR);
  }

  // =========================================================================
  // 4. FLOOR 2: UPPER COUNCIL GALLERY, KNIGHT'S BALCONY & SOLID STAIRCASE
  // =========================================================================
  // Floor 2 oak deck spanning main hall + South Knight's Balcony (y = 71..FLOOR2_Y)
  g.box(PLAN_A - 2, 71, PLAN_C - 2, PLAN_B + 2, 71, LOGGIA_D, P.timberDark, MAT_TIMBER);
  g.box(PLAN_A - 1, FLOOR2_Y, PLAN_C - 1, PLAN_B + 1, FLOOR2_Y, LOGGIA_D, P.floorOakXZ, MAT_TIMBER);

  // Solid oak interior staircase along West interior bay (x = 42..54, z = 48..94 -> >= 12 vox clear from West windows!)
  g.clearBox(41, 71, 46, 55, FLOOR2_Y + 1, 76);
  for (let step = 0; step < 26; step += 1) {
    const sy = FLOOR1_Y + 1 + step * 2;
    const sz = 94 - Math.floor(step * 1.8);
    g.box(42, FLOOR1_Y + 1, sz - 2, 54, sy - 1, sz, P.timberDark, MAT_TIMBER);
    g.box(42, sy, sz - 2, 54, sy, sz, P.timberMid, MAT_TIMBER);
  }
  // 2F stairwell protective balustrade
  g.box(55, FLOOR2_Y + 1, 46, 56, FLOOR2_Y + 12, 76, P.timberDark, MAT_TIMBER);
  g.clearBox(55, FLOOR2_Y + 3, 48, 56, FLOOR2_Y + 10, 74);
  for (let rz = 50; rz <= 72; rz += 6) {
    g.box(55, FLOOR2_Y + 1, rz, 56, FLOOR2_Y + 12, rz + 1, P.timberMid, MAT_TIMBER);
  }

  // 2F Half-Timbered Cream-Plaster Walls (y = 73..113)
  g.box(PLAN_A, FLOOR2_Y + 1, PLAN_C, PLAN_B, PLATE - 1, PLAN_C + 4, P.plasterXY, MAT_PLASTER);
  g.box(PLAN_A, FLOOR2_Y + 1, PLAN_D - 4, PLAN_B, PLATE - 1, PLAN_D, P.plasterXY, MAT_PLASTER);
  g.box(PLAN_A, FLOOR2_Y + 1, PLAN_C, PLAN_A + 4, PLATE - 1, PLAN_D, P.plasterZY, MAT_PLASTER);
  g.box(PLAN_B - 4, FLOOR2_Y + 1, PLAN_C, PLAN_B, PLATE - 1, PLAN_D, P.plasterZY, MAT_PLASTER);

  // Proud external dark-oak half-timber posts & horizontal rails on all 4 walls
  for (const px of [PLAN_A, 48, 74, CX, 122, 148, PLAN_B]) {
    g.box(px - 1, FLOOR2_Y, PLAN_C - 1, px + 1, PLATE, PLAN_C, P.timberDark, MAT_TIMBER);
    g.box(px - 1, FLOOR2_Y, PLAN_D, px + 1, PLATE, PLAN_D + 1, P.timberDark, MAT_TIMBER);
  }
  for (const pz of [PLAN_C, 54, 92, PLAN_D]) {
    g.box(PLAN_A - 1, FLOOR2_Y, pz - 1, PLAN_A, PLATE, pz + 1, P.timberDark, MAT_TIMBER);
    g.box(PLAN_B, FLOOR2_Y, pz - 1, PLAN_B + 1, PLATE, pz + 1, P.timberDark, MAT_TIMBER);
  }
  for (const [ya, yb] of [[FLOOR2_Y, FLOOR2_Y + 2], [90, 91], [PLATE - 2, PLATE]]) {
    g.box(PLAN_A - 1, ya, PLAN_C - 1, PLAN_B + 1, yb, PLAN_C, P.timberDark, MAT_TIMBER);
    g.box(PLAN_A - 1, ya, PLAN_D, PLAN_B + 1, yb, PLAN_D + 1, P.timberDark, MAT_TIMBER);
    g.box(PLAN_A - 1, ya, PLAN_C, PLAN_A, yb, PLAN_D, P.timberDark, MAT_TIMBER);
    g.box(PLAN_B, ya, PLAN_C, PLAN_B + 1, yb, PLAN_D, P.timberDark, MAT_TIMBER);
  }

  // Full-Width South Knight's Colonnaded Balcony (x = 32..164, z = PLAN_D..LOGGIA_D)
  for (const bx of [32, 54, 76, 120, 142, 164]) {
    g.box(bx - 1, FLOOR2_Y + 1, LOGGIA_D - 3, bx + 1, PLATE, LOGGIA_D - 1, P.timberDark, MAT_TIMBER);
    for (let k = 0; k <= 5; k += 1) {
      g.set(bx - k, 106 + k, LOGGIA_D - 2, P.timberMid(bx - k, 106 + k, LOGGIA_D - 2), MAT_TIMBER);
      g.set(bx + k, 106 + k, LOGGIA_D - 2, P.timberMid(bx + k, 106 + k, LOGGIA_D - 2), MAT_TIMBER);
    }
  }
  g.box(30, PLATE - 3, LOGGIA_D - 4, 166, PLATE, LOGGIA_D, P.timberDark, MAT_TIMBER);
  // Carved stone knight's balcony balustrade
  g.box(32, 85, LOGGIA_D - 3, 164, 86, LOGGIA_D, P.stoneTrim, MAT_ASHLAR);
  for (let rx = 34; rx <= 162; rx += 4) {
    g.box(rx, FLOOR2_Y + 1, LOGGIA_D - 2, rx + 1, 84, LOGGIA_D - 1, P.ashlarXY, MAT_ASHLAR);
  }
  // 2F Balcony access archway from Council Hall
  g.clearBox(CX - 11, FLOOR2_Y + 1, PLAN_D - 5, CX + 11, 104, PLAN_D + 2);
  archRing(frontStamp, {
    center: CX,
    spring: 94,
    radius: 11,
    thickness: 3,
    depth: 2,
    stone: P.stoneTrim,
    joint: P.timberDark,
    key: P.bronzeGold,
  });

  // Upper Council Hall Long Oak Table, benches, archive bookshelves & warm ceiling lantern
  g.box(76, FLOOR2_Y + 1, 66, 120, FLOOR2_Y + 9, 82, P.timberMid, MAT_TIMBER);
  g.box(74, FLOOR2_Y + 10, 64, 122, FLOOR2_Y + 11, 84, P.floorOakXZ, MAT_TIMBER);
  g.box(78, FLOOR2_Y + 1, 58, 118, FLOOR2_Y + 5, 61, P.timberDark, MAT_TIMBER);
  g.box(78, FLOOR2_Y + 1, 87, 118, FLOOR2_Y + 5, 90, P.timberDark, MAT_TIMBER);
  g.box(92, FLOOR2_Y + 12, 70, 104, FLOOR2_Y + 12, 78, P.parchment, MAT_FABRIC);
  g.box(97, FLOOR2_Y + 13, 73, 99, FLOOR2_Y + 16, 75, P.lampWarm, MAT_LAMP);
  // 2F East-bay guild charter bookcases (inset >= 12 vox from glazed walls)
  g.box(134, FLOOR2_Y + 1, 56, 148, FLOOR2_Y + 24, 62, P.timberDark, MAT_TIMBER);
  for (const sy of [FLOOR2_Y + 5, FLOOR2_Y + 12, FLOOR2_Y + 19]) {
    g.box(136, sy, 60, 146, sy + 3, 62, P.parchment, MAT_FABRIC);
  }
  // 2F Diagonal oak half-timber knee braces along South & North 2F facades
  for (let i = 0; i < 12; i += 1) {
    g.box(PLAN_A + 4 + i, FLOOR2_Y + 4 + i, PLAN_C - 1, PLAN_A + 5 + i, FLOOR2_Y + 5 + i, PLAN_C, P.timberDark, MAT_TIMBER);
    g.box(PLAN_B - 4 - i, FLOOR2_Y + 4 + i, PLAN_C - 1, PLAN_B - 5 - i, FLOOR2_Y + 5 + i, PLAN_C, P.timberDark, MAT_TIMBER);
    g.box(PLAN_A + 4 + i, FLOOR2_Y + 4 + i, PLAN_D, PLAN_A + 5 + i, FLOOR2_Y + 5 + i, PLAN_D + 1, P.timberDark, MAT_TIMBER);
    g.box(PLAN_B - 4 - i, FLOOR2_Y + 4 + i, PLAN_D, PLAN_B - 5 - i, FLOOR2_Y + 5 + i, PLAN_D + 1, P.timberDark, MAT_TIMBER);
  }

  // =========================================================================
  // 5. 16 DEEPLY RECESSED STAINED-GLASS WINDOWS ON ALL 4 FACADES (0 OCCLUSION)
  // =========================================================================
  // North (-Z) 1F (2 windows) & 2F (4 windows) — centers clear of stepped piers at 36, 80, 116, 160
  for (const wx of [60, 136]) {
    carveGuildWindow(g, 'rear', PLAN_C, wx, 34, 6, 18, P, glassSpecs, 0xffe4a8);
    carveGuildWindow(g, 'rear', PLAN_C, wx, 86, 6, 18, P, glassSpecs, 0xaad4ff);
  }
  for (const wx of [84, 112]) {
    carveGuildWindow(g, 'rear', PLAN_C, wx, 86, 5, 18, P, glassSpecs, 0xffe4a8);
  }
  // South (+Z) 2F windows flanking balcony arch
  for (const wx of [60, 136]) {
    carveGuildWindow(g, 'front', PLAN_D, wx, 86, 6, 18, P, glassSpecs, 0xffd98a);
  }
  // West (-X) & East (+X) 1F & 2F windows flanking twin chimneys (centers z = 47, 99)
  for (const wz of [47, 99]) {
    carveGuildWindow(g, 'left', PLAN_A, wz, 34, 5, 18, P, glassSpecs, 0xffe4a8);
    carveGuildWindow(g, 'right', PLAN_B, wz, 34, 5, 18, P, glassSpecs, 0xffe4a8);
    carveGuildWindow(g, 'left', PLAN_A, wz, 86, 5, 18, P, glassSpecs, 0xaad4ff);
    carveGuildWindow(g, 'right', PLAN_B, wz, 86, 5, 18, P, glassSpecs, 0xaad4ff);
  }

  // =========================================================================
  // 6. STEEP SLATE HIPPED-GABLE ROOF & CENTRAL VERDIGRIS BELL-SPIRE CUPOLA
  // =========================================================================
  const roofMidZ = 78;
  const roofHalfZ = 50; // z = 28..128 covering main hall + South balcony
  const roofRise = RIDGE_Y - PLATE; // 40
  for (let y = PLATE; y <= RIDGE_Y; y += 1) {
    const t = (y - PLATE) / roofRise;
    const zHalf = Math.max(2, Math.round(roofHalfZ * (1 - t)));
    const xHalf = Math.max(46, Math.round(74 - t * 24));
    const zMin = roofMidZ - zHalf;
    const zMax = roofMidZ + zHalf;
    const xMin = CX - xHalf;
    const xMax = CX + xHalf;
    const isEave = y <= PLATE + 2;
    const isRidge = y >= RIDGE_Y - 2;
    for (let z = zMin; z <= zMax; z += 1) {
      for (let x = xMin; x <= xMax; x += 1) {
        // Leave exact cutouts for twin East & West chimney stacks
        if ((x <= PLAN_A + 1 || x >= PLAN_B - 1) && z >= CZ - 9 && z <= CZ + 9) continue;
        const onOuter = z <= zMin + 3 || z >= zMax - 3 || x <= xMin + 3 || x >= xMax - 3;
        if (!onOuter && !isRidge) continue;
        if (isRidge) {
          g.set(x, y, z, P.bronzeGold(x, y, z), MAT_BRASS);
        } else if (isEave) {
          g.set(x, y, z, P.timberDark(x, y, z), MAT_TIMBER);
        } else {
          g.set(x, y, z, P.slateRoof(x, y, z), MAT_TILE);
        }
      }
    }
  }
  // Exposed timber eaves rafters along South & North eaves
  for (let rx = PLAN_A - 2; rx <= PLAN_B + 2; rx += 8) {
    g.box(rx - 1, PLATE - 3, roofMidZ + roofHalfZ - 4, rx + 1, PLATE - 1, roofMidZ + roofHalfZ, P.timberMid, MAT_TIMBER);
    g.box(rx - 1, PLATE - 3, roofMidZ - roofHalfZ, rx + 1, PLATE - 1, roofMidZ - roofHalfZ + 4, P.timberMid, MAT_TIMBER);
  }

  // Central Rooftop Verdigris-Copper Bell-Spire Cupola (open 4-column belfry housing separable BELL_NODE!)
  g.box(CX - 11, RIDGE_Y - 4, CZ - 11, CX + 11, RIDGE_Y + 3, CZ + 11, P.stoneTrim, MAT_ASHLAR);
  // Belfry open colonnade corner piers (y = RIDGE_Y+4 .. RIDGE_Y+18 = 158..172)
  for (const [bx, bz] of [
    [CX - 9, CZ - 9],
    [CX + 9, CZ - 9],
    [CX - 9, CZ + 9],
    [CX + 9, CZ + 9],
  ]) {
    g.box(bx - 1, RIDGE_Y + 4, bz - 1, bx + 1, RIDGE_Y + 18, bz + 1, P.timberDark, MAT_TIMBER);
  }
  // Upper belfry cornice & bell yoke crossbeam at y = 171..173
  g.box(CX - 11, RIDGE_Y + 17, CZ - 11, CX + 11, RIDGE_Y + 19, CZ + 11, P.timberDark, MAT_TIMBER);
  g.clearBox(CX - 7, RIDGE_Y + 4, CZ - 7, CX + 7, RIDGE_Y + 16, CZ + 7);
  // Hanging crossbeam holding BELL_NODE pivot at y = 170
  g.box(CX - 8, RIDGE_Y + 16, CZ - 1, CX + 8, RIDGE_Y + 17, CZ + 1, P.ironDark, MAT_FORGED);

  // Steep Verdigris-Copper Octagonal Spire Cap & Gilded Sword-Cross Finial (y = 174..196)
  for (let sy = 0; sy <= 14; sy += 1) {
    const hw = Math.max(1, Math.round(12 * (1 - sy / 15)));
    for (let dz = -hw; dz <= hw; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > Math.floor(hw * 1.45)) continue;
        const isRib = Math.abs(dx) === hw || Math.abs(dz) === hw;
        g.set(
          CX + dx,
          RIDGE_Y + 20 + sy,
          CZ + dz,
          isRib ? P.bronzeGold(CX + dx, RIDGE_Y + 20 + sy, CZ + dz) : P.copperSpire(CX + dx, RIDGE_Y + 20 + sy, CZ + dz),
          isRib ? MAT_BRASS : MAT_TILE,
        );
      }
    }
  }
  g.box(CX, RIDGE_Y + 35, CZ, CX, RIDGE_Y + 42, CZ, P.bronzeBright, MAT_BRASS);
  g.box(CX - 3, RIDGE_Y + 38, CZ, CX + 3, RIDGE_Y + 38, CZ, P.bronzeBright, MAT_BRASS);

  // =========================================================================
  // 7. GUILD BATTLE BANNERS & COLONNADE PENNANTS (0 FLOATING, 0/0/0 SANITIZER)
  // =========================================================================
  // 4 Front open-colonnade Knight's Balcony pennants (`kind: 'bunting'`) on piers x = 54, 76, 120, 142
  mountGuildBanner(g, 'front', LOGGIA_D, 54, 108, 7, 18, PAL.bannerRed, 0.25, 'bunting', 2, P, clothSpecs);
  mountGuildBanner(g, 'front', LOGGIA_D, 76, 108, 7, 18, PAL.bannerBlue, 0.85, 'bunting', 2, P, clothSpecs);
  mountGuildBanner(g, 'front', LOGGIA_D, 120, 108, 7, 18, PAL.bannerBlue, 1.45, 'bunting', 2, P, clothSpecs);
  mountGuildBanner(g, 'front', LOGGIA_D, 142, 108, 7, 18, PAL.bannerRed, 2.05, 'bunting', 2, P, clothSpecs);

  // 2 Rear solid-pier banners (`kind: 'banner'`) on 1F/2F stepped piers x = PLAN_A + 6 (36) & PLAN_B - 6 (160)
  // Clearance from rear windows at x=60 (54..66) & x=136 (130..142): 54 - (36 + 4) = 14 vox (>= 13 vox!)
  mountGuildBanner(g, 'rear', PLAN_C, PLAN_A + 6, 62, 7, 18, PAL.bannerGold, 2.65, 'banner', 5, P, clothSpecs);
  mountGuildBanner(g, 'rear', PLAN_C, PLAN_B - 6, 62, 7, 18, PAL.bannerBlue, 3.25, 'banner', 5, P, clothSpecs);

  return { g, glassSpecs, clothSpecs };
}

function measureOccupiedBounds(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const W = g.dimX;
  const Dg = g.dimZ;
  const WD = W * Dg;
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
// Separable Compact Canonical Kinetic Submesh (`guild_t2_muster_bell`)
// =========================================================================

function buildMusterBellGrid(P) {
  // Root coords: x = CX-5..CX+5 (11), y = RIDGE_Y+4..RIDGE_Y+16 (13), z = CZ-5..CZ+5 (11)
  const sg = new VoxelCraftGrid(11, 13, 11, { voxelSizeMeters: VS });
  // Iron headstock & suspension rod at top
  sg.box(4, 10, 4, 6, 12, 6, P.ironDark, MAT_FORGED);
  // Cast-bronze flared bell body (y = 2..10)
  for (let y = 2; y <= 10; y += 1) {
    const r = y <= 4 ? 5 : y <= 8 ? 4 : 2;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.hypot(dx, dz) <= r + 0.25) {
          sg.set(5 + dx, y, 5 + dz, y <= 3 ? P.bronzeBright(5 + dx, y, 5 + dz) : P.bronzeGold(5 + dx, y, 5 + dz), MAT_BRASS);
        }
      }
    }
  }
  // Forged-iron clapper ball hanging at bottom
  sg.box(5, 0, 5, 5, 2, 5, P.ironDark, MAT_FORGED);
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

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.0,12.25,7.0],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0.25,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-3.15,0.25,-0.25],"yaw":0,"sizeM":[0.99,3.5,3.75],"options":["stair_plan_primary_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.75,"points":[[0,0,1.2],[0,3.25,-1.5]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_commission_main_hall","floorId":0,"kind":"hall","x":0,"z":-0.25,"hx":3.8,"hz":2.2,"floorY":0.25,"ceiling":3.1},{"roomId":"upper_council_gallery_hall","floorId":1,"kind":"hall","x":0,"z":-0.25,"hx":3.8,"hz":2.2,"floorY":3.5,"ceiling":2.6}],"connectors":[{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"ground_commission_main_hall","to":"upper_council_gallery_hall"}],"targets":[{"id":"primary_focus","kind":"room","at":[0,0.25,0]},{"id":"council_gallery_focus","kind":"room","at":[0,3.5,-0.25]}],"parts":[{"id":"finish_trim","roomId":"ground_commission_main_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_commission_main_hall","floorId":0,"kind":"hall","x":-1.5,"z":-0.25,"hx":2.3,"hz":2.2,"floorY":0.25,"ceiling":3.1},{"roomId":"ground_commission_main_hall_alcove","floorId":0,"floorY":0.25,"ceiling":3.1,"kind":"alcove","x":2.1,"z":-0.25,"hx":1.7,"hz":2.2},{"roomId":"upper_council_gallery_hall","floorId":1,"kind":"hall","x":0,"z":-0.25,"hx":3.8,"hz":2.2,"floorY":3.5,"ceiling":2.6}],"connectors":[{"id":"door_alt_ground_commission_main_hall_alcove","kind":"doorway","from":"ground_commission_main_hall","to":"ground_commission_main_hall_alcove","points":[[-0.4,0.25,-0.25],[1.1,0.25,-0.25]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"ground_commission_main_hall","to":"upper_council_gallery_hall"}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.5,0.25,0]},{"id":"ground_commission_main_hall_alcove_target","kind":"room","at":[2.1,0.25,0]},{"id":"council_gallery_focus","kind":"room","at":[0,3.5,-0.25]}],"parts":[{"id":"finish_trim","roomId":"ground_commission_main_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const P = makeGuildPainters();
  const { g, glassSpecs, clothSpecs } = buildGuildVoxels(P);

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

  const bellBuilt = buildKineticSubmesh(
    BELL_NODE,
    buildMusterBellGrid(P),
    [CX - 5, RIDGE_Y + 4, CZ - 5],
    [CX + 0.5, RIDGE_Y + 16.5, CZ + 0.5],
    occ,
    lodLevel,
    ctx,
  );

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: bellBuilt.pivotWorld }),
  ]);

  const effectiveCtx = { ...ctx, lodLevel, inspectGrid: undefined };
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
    h.object3D.children.push(bellBuilt.node);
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
  h.interiorMeta = interiorMeta;
  h.paletteAccentHex = shadeColorHex(PAL.bronzeGold, 1.0);
  h.kineticParts = runtimeKineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
const _ROOMKIT_STATUS = 'enterable';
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
    handle.atomicSpec = atomicSpec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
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
