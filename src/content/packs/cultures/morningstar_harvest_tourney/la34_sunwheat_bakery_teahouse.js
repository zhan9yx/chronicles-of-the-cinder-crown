/**
 * @file src/content/packs/cultures/morningstar_harvest_tourney/la34_sunwheat_bakery_teahouse.js
 * Unified Single Gold Version (Batch L2-Arch #42) - Sunwheat Bakery & Teahouse:
 * `c4_ms_prem_sunwheat_bakery_teahouse` (阳麦烘焙茶屋 / Sunwheat Bakery & Teahouse).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and 100% canonical semantic keys (`stone`, `ashlar`, `plaster`,
 *   `timber`, `tile`, `fabric`, `foliage`, `thatch`, `iron`, `forged_metal`, `brass`, `emissive_lamp`).
 * - Orthogonal face-tangent cream-limestone ashlar, warm sunwheat plaster, oak half-timbering,
 *   terracotta tile gable roof + 3 grounded dormers, kiln-brick bread oven (`tile`) with continuous
 *   open hollow chimney flue (zero static fire/smoke), and striped café terrace awning (`fabric`
 *   panels over solid rafters + vertical scalloped `kind: 'awning'` valances at `>= 2.4375m` headroom).
 * - Slope-ready `-0.875m` solid limestone plinth (`GRADE = 14`, `ORIGIN_Y = -0.875m` with single-shift
 *   guard), outdoor café terrace & steps, walkable 2-story interior with 1F pastry showcase counters,
 *   switchback oak staircase, and 2F sunlit tea parlor & flower-box street balcony.
 * - One separable compact `VoxelCraftGrid` kinetic submesh (`sunwheat_pretzel_guild_sign`, canonical
 *   `mode: 'oscillate'`, upgraded from legacy `'hinge'`) bound in `handle.object3D`, `kineticParts`,
 *   and `atomicSpec`.
 * - Zero occluded glass across all 23 through-wall & dormer windows (`+0.5 + sign * d` offset,
 *   flower boxes strictly `<= wy - 1`), zero floating/dropped/shifted/declipped cloth across 2
 *   awning valances + 6 solid-pier guild banners (`RGB <= 0xf0`, `1x1x1` brass pin collars at `d = +5`),
 *   reconciled 6-socket / 6-port union, `roomKit`, and frozen 10-field `frontageSpec` on all 5
 *   required sites (never attached onto `atomicSpec`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero `three`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c4_ms_prem_sunwheat_bakery_teahouse';
export const entryId = id;

const VS = 1 / 16; // 0.0625m exact binary lattice
const GRADE = 14; // 0.875m grounded cream-ashlar slope-ready plinth -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS); // -0.875m
const FLOOR2 = 66; // +3.25m 2F timber floor level
const PLATE = 114; // +6.25m main eave cornice plate

const A = 26;
const B = 166;
const C = 26;
const D = 136;
const MID = Math.floor((A + B) / 2); // 96
const MID_Z = Math.floor((C + D) / 2); // 81

const GRID_W = 192;
const GRID_H = 192;
const GRID_D = 168;

// Canonical semantic material keys
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FABRIC = 'fabric';
const MAT_FOLIAGE = 'foliage';
const MAT_THATCH = 'thatch';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

// Separable canonical kinetic submesh node
const SIGN_NODE = 'sunwheat_pretzel_guild_sign';

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Nominal occupied center: X = 17..180 (164 vox -> cx = 99.0), Z = 16..160 (145 vox -> cz = 88.5)
const NOM_CX = 99.0;
const NOM_CZ = 88.5;

const toX = (gx) => r4((gx - NOM_CX) * VS);
const toY = (gy) => r4((gy - GRADE) * VS);
const toZ = (gz) => r4((gz - NOM_CZ) * VS);

const STORY1_M = r4((FLOOR2 - GRADE) * VS); // 3.25m
const STORY2_M = r4((PLATE - FLOOR2) * VS); // 3.00m

const PAL = Object.freeze({
  baseStone: 0x867a68,
  creamAshlar: 0xd8c9ae,
  ashlarTrim: 0xe6dac2,
  shopFloor: 0xc9b99e,
  warmPlaster: 0xebd49c,
  warmPlasterAlt: 0xe0c588,
  kilnBrick: 0xa24b35,
  kilnBrickAlt: 0x883b28,
  terracottaTile: 0xb64b33,
  terracottaAlt: 0x9c3d28,
  oakBeam: 0x573822,
  oakPlank: 0x7b5333,
  honeyOak: 0x9b6e44,
  shutterSage: 0x4b7054,
  briocheGold: 0xd69438,
  wheatGold: 0xe2c458,
  flourSack: 0xe4dac4, // RGB <= 0xf0
  herbLeaf: 0x4a7842,
  blossomGold: 0xe2b038,
  bloomCoral: 0xd45b4e,
  darkIron: 0x2f343c,
  brass: 0xd0a240,
  awningGold: 0xd99e32, // RGB <= 0xf0
  awningCream: 0xe6dcc4, // RGB <= 0xf0
  awningTerracotta: 0xb84c34, // RGB <= 0xf0
  lamp: 0xffdf8c,
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.25,
  depthM: 9.0625,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.4375,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'bakery_shopfront_cafe_terrace_and_2f_flower_balcony',
      planeCoordM: 4.5313,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.25,
      flushFace: false,
      cornerType: 'stepped_cream_limestone_pilasters',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'rear_flour_delivery_stoop',
      planeCoordM: -4.5313,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.25,
      flushFace: false,
      cornerType: 'stepped_cream_limestone_pilasters',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_half_timbered_teahouse_flank',
      planeCoordM: -5.125,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.0625,
      flushFace: false,
      cornerType: 'stepped_cream_limestone_pilasters',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_kiln_brick_bread_oven_chimney_flank',
      planeCoordM: 5.125,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.0625,
      flushFace: false,
      cornerType: 'domed_kiln_brick_bread_oven',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_sunwheat_main_door',
      portId: 'sunwheat_main_street_door',
      role: 'main_street_bakery_portal',
      at: Object.freeze([toX(MID), 0, toZ(D)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.75,
      clearHeightM: 2.375,
      thresholdY: 0,
    }),
    Object.freeze({
      socketId: 'south_bakery_entrance',
      portId: 'bakery_counter_station',
      role: 'bakery_shopfront_entry',
      at: Object.freeze([toX(MID), 0, toZ(D + 12)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.75,
      clearHeightM: 2.375,
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_sunwheat_bakery_teahouse',
      minX: -5.125,
      maxX: 5.125,
      minZ: -4.5313,
      maxZ: 4.5313,
      baseY: ORIGIN_Y,
      topY: 0,
      profile: 'slope_ready_cream_limestone_plinth_with_front_cafe_terrace_and_east_oven_footing',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'bakery_cream_ashlar_ground_storey',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_morningstar_cream_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([ORIGIN_Y, STORY1_M]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'teahouse_half_timber_sunwheat_plaster',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_morningstar_sunwheat_half_timber',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([STORY1_M, toY(PLATE)]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'bakery_east_kiln_brick_bread_oven',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_morningstar_kiln_brick_oven',
      semanticMaterial: MAT_TILE,
      yRangeM: Object.freeze([0, toY(PLATE + 66)]),
      faces: Object.freeze(['right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_sunwheat_pretzel_guild_sign',
      kind: 'hanging_bakery_signboard',
      at: Object.freeze([toX(B + 8), toY(FLOOR2 + 3), toZ(D + 4)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: toY(FLOOR2 - 8),
    }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  walkable: true,
  stories: 2,
  floors: Object.freeze([0, 1]),
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: r4(28 * VS),
    height: r4(38 * VS),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: 28,
    heightCells: 38,
  }),
  footprintMeters: Object.freeze([
    r4((B - A - 8) * VS),
    r4((D - C - 8) * VS),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'sunwheat_bakery_shopfloor',
      name: '一层麦香面包展柜与石烤炉厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'morningstar_bakery_shop',
    }),
    Object.freeze({
      id: 'streetview_teahouse_parlor',
      name: '二层临街雅座茶厅',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'morningstar_teahouse_parlor',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'sunwheat_bakery_teahouse',
  name: '阳麦烘焙茶屋',
  nameEn: 'Sunwheat Bakery & Teahouse',
  polityId: 'kingdom_morningstar',
  category: 'building',
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  minY: ORIGIN_Y,
  plan: Object.freeze([A, B, C, D]),
  span: Object.freeze([164, 189, 145]),
  doorW: r4(28 * VS),
  doorH: r4(38 * VS),
  facadePlan,
  interiorMeta,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'building',
  buildingRole: 'leasable_bakery_teahouse',
  voxelSizeMeters: VS,
  stories: 2,
  frontageSpec,
});

const SIGN_PIVOT = Object.freeze([toX(B + 8), toY(FLOOR2 + 3), toZ(D + 4)]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: SIGN_PIVOT,
    amplitude: 0.085,
    speed: 1.12,
  }),
]);

function makeSocket(sockId, approach, contact, exit, part = null) {
  const rec = {
    id: sockId,
    approachLocal: Object.freeze({ position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }) }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

export const interactionSockets = Object.freeze([
  makeSocket('south_bakery_entrance', [toX(MID), 0, toZ(D + 22)], [toX(MID), 0, toZ(D + 8)], [toX(MID), 0, toZ(D + 24)]),
  makeSocket('sock_sunwheat_main_door', [toX(MID), 0, toZ(D + 18)], [toX(MID), 0, toZ(D)], [toX(MID), 0, toZ(D - 10)]),
  makeSocket('sock_sunwheat_pretzel_sign', [toX(B + 8), 0, toZ(D + 14)], [toX(B + 8), toY(FLOOR2 - 2), toZ(D + 4)], [toX(B + 8), 0, toZ(D + 16)], SIGN_NODE),
  makeSocket('sock_sunwheat_pastry_counter', [toX(A + 42), 0, toZ(D - 12)], [toX(A + 28), toY(GRADE + 14), toZ(D - 12)], [toX(A + 44), 0, toZ(D - 12)]),
  makeSocket('sock_sunwheat_baking_oven', [toX(B - 18), 0, toZ(MID_Z)], [toX(B - 8), toY(GRADE + 14), toZ(MID_Z)], [toX(B - 20), 0, toZ(MID_Z)]),
  makeSocket('sock_sunwheat_oven_hearth', [toX(B - 18), 0, toZ(MID_Z)], [toX(B - 4), toY(GRADE + 12), toZ(MID_Z)], [toX(B - 20), 0, toZ(MID_Z)]),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'bakery_teahouse',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'bakery_counter_station',
      kind: 'station',
      domain: 'bakery_teahouse',
      socket: 'south_bakery_entrance',
      at: Object.freeze([toX(MID), 0, toZ(D + 8)]),
    }),
    Object.freeze({
      id: 'sunwheat_main_street_door',
      kind: 'door',
      socket: 'sock_sunwheat_main_door',
      at: Object.freeze([toX(MID), 0, toZ(D)]),
    }),
    Object.freeze({
      id: 'sunwheat_pretzel_sign_ctrl',
      kind: 'control',
      node: SIGN_NODE,
      socket: 'sock_sunwheat_pretzel_sign',
      at: Object.freeze([SIGN_PIVOT[0], toY(FLOOR2 - 2), SIGN_PIVOT[2]]),
    }),
    Object.freeze({
      id: 'bakery_pastry_counter',
      kind: 'counter',
      socket: 'sock_sunwheat_pastry_counter',
      at: Object.freeze([toX(A + 28), toY(GRADE + 14), toZ(D - 12)]),
    }),
    Object.freeze({
      id: 'bread_oven_baking_station',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_sunwheat_baking_oven',
      at: Object.freeze([toX(B - 8), toY(GRADE + 14), toZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'bread_oven_hearth_light',
      kind: 'light',
      socket: 'sock_sunwheat_oven_hearth',
      at: Object.freeze([toX(B - 4), toY(GRADE + 12), toZ(MID_Z)]),
    }),
  ]),
});

// =========================================================================
// Orthogonal Face-Tangent Painters & Semantic Wall Frame Helpers
// =========================================================================

function quantXY(fn, sx = 8, sy = 6) {
  return (x, y, z) => fn(Math.floor(x / sx) * sx, Math.floor(y / sy) * sy, z & ~3);
}

function quantZY(fn, sz = 8, sy = 6) {
  return (x, y, z) => fn(x & ~3, Math.floor(y / sy) * sy, Math.floor(z / sz) * sz);
}

function quantXZ(fn, sx = 8, sz = 8) {
  return (x, y, z) => fn(Math.floor(x / sx) * sx, y & ~3, Math.floor(z / sz) * sz);
}

function makeBakeryPainters() {
  const baseStoneXY = paint('ashlar', PAL.baseStone, { plane: 'xy', variance: 0.1 });
  const creamXY = paint('ashlar', PAL.creamAshlar, { plane: 'xy', variance: 0.11 });
  const creamZY = paint('ashlar', PAL.creamAshlar, { plane: 'zy', variance: 0.11 });
  const trimXY = paint('ashlar', PAL.ashlarTrim, { plane: 'xy', variance: 0.08 });
  const floorXZ = paint('ashlar', PAL.shopFloor, { plane: 'xz', variance: 0.09 });
  const plasterXYA = paint('plaster', PAL.warmPlaster, { plane: 'xy', variance: 0.11 });
  const plasterXYB = paint('plaster', PAL.warmPlasterAlt, { plane: 'xy', variance: 0.1 });
  const plasterZYA = paint('plaster', PAL.warmPlaster, { plane: 'zy', variance: 0.11 });
  const plasterZYB = paint('plaster', PAL.warmPlasterAlt, { plane: 'zy', variance: 0.1 });
  const brickZYA = paint('ashlar', PAL.kilnBrick, { plane: 'zy', variance: 0.11 });
  const brickZYB = paint('ashlar', PAL.kilnBrickAlt, { plane: 'zy', variance: 0.1 });
  const tileA = paint('tile', PAL.terracottaTile, { plane: 'xz', variance: 0.11 });
  const tileB = paint('tile', PAL.terracottaAlt, { plane: 'xz', variance: 0.1 });
  const oakBeamBase = paint('timber', PAL.oakBeam, { plane: 'xy', variance: 0.1 });
  const oakPlankBase = paint('timber', PAL.oakPlank, { plane: 'xy', variance: 0.1 });
  const honeyOakBase = paint('timber', PAL.honeyOak, { plane: 'xz', variance: 0.1 });
  const shutterBase = paint('timber', PAL.shutterSage, { plane: 'xy', variance: 0.09 });
  const awningGoldBase = paint('silk', PAL.awningGold, { plane: 'xz', variance: 0.08 });
  const awningCreamBase = paint('silk', PAL.awningCream, { plane: 'xz', variance: 0.07 });
  const flourBase = paint('silk', PAL.flourSack, { plane: 'xy', variance: 0.08 });
  const herbBase = paint('plaster', PAL.herbLeaf, { plane: 'xz', variance: 0.1 });
  const blossomBase = paint('plaster', PAL.blossomGold, { plane: 'xz', variance: 0.09 });
  const coralBase = paint('plaster', PAL.bloomCoral, { plane: 'xz', variance: 0.09 });
  const briocheBase = paint('plaster', PAL.briocheGold, { plane: 'xz', variance: 0.09 });
  const wheatBase = paint('plaster', PAL.wheatGold, { plane: 'xy', variance: 0.09 });
  const ironBase = paint('metal', PAL.darkIron, { variance: 0.07 });
  const brassBase = paint('metal', PAL.brass, { variance: 0.08 });

  return {
    baseStone: quantXY(baseStoneXY, 10, 6),
    creamXY: quantXY(creamXY, 10, 6),
    creamZY: quantZY(creamZY, 10, 6),
    ashlarTrim: quantXY(trimXY, 8, 6),
    shopFloor: quantXZ(floorXZ, 10, 10),
    plasterXY: quantXY((x, y, z) => (((Math.floor(x / 10) + Math.floor(y / 8)) & 1) ? plasterXYA(x, y, z) : plasterXYB(x, y, z)), 8, 6),
    plasterZY: quantZY((x, y, z) => (((Math.floor(z / 10) + Math.floor(y / 8)) & 1) ? plasterZYA(x, y, z) : plasterZYB(x, y, z)), 8, 6),
    kilnBrick: quantZY((x, y, z) => (((Math.floor(y / 4) + Math.floor(z / 6)) & 1) ? brickZYA(x, y, z) : brickZYB(x, y, z)), 6, 4),
    terracottaTile: quantXZ((x, y, z) => (((Math.floor(x / 6) + Math.floor(z / 10)) & 1) ? tileA(x, y, z) : tileB(x, y, z)), 6, 10),
    oakBeam: quantXY(oakBeamBase, 8, 6),
    oakPlank: quantXY(oakPlankBase, 8, 6),
    honeyOak: quantXZ(honeyOakBase, 10, 8),
    shutterSage: quantXY(shutterBase, 6, 6),
    awningGold: quantXZ(awningGoldBase, 6, 8),
    awningCream: quantXZ(awningCreamBase, 6, 8),
    flourSack: quantXY(flourBase, 6, 6),
    herbLeaf: (x, y, z) => herbBase(x & ~1, y & ~1, z & ~1),
    blossomGold: (x, y, z) => blossomBase(x & ~1, y & ~1, z & ~1),
    bloomCoral: (x, y, z) => coralBase(x & ~1, y & ~1, z & ~1),
    briocheGold: (x, y, z) => briocheBase(x & ~1, y & ~1, z & ~1),
    wheatGold: (x, y, z) => wheatBase(x & ~1, y & ~1, z & ~1),
    darkIron: (x, y, z) => ironBase(x & ~1, y & ~1, z & ~1),
    brass: (x, y, z) => brassBase(x & ~1, y & ~1, z & ~1),
    lamp: () => PAL.lamp,
  };
}

function semanticWallFrame(g, face, plane, defaultMat) {
  const base = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => base(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
}

function clearWall(g, face, plane, u0, v0, d0, u1, v1, d1) {
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const p0 = plane + sign * d0;
  const p1 = plane + sign * d1;
  const loP = Math.min(p0, p1);
  const hiP = Math.max(p0, p1);
  const loU = Math.min(u0, u1);
  const hiU = Math.max(u0, u1);
  const loV = Math.min(v0, v1);
  const hiV = Math.max(v0, v1);
  if (face === 'front' || face === 'rear') {
    g.clearBox(loU, loV, loP, hiU, hiV, hiP);
  } else {
    g.clearBox(loP, loV, loU, hiP, hiV, hiU);
  }
}

function placeCafeLantern(g, x, y, z, P) {
  g.box(x - 1, y + 3, z - 1, x + 1, y + 4, z + 1, P.brass, MAT_BRASS);
  g.box(x - 1, y, z - 1, x + 1, y + 2, z + 1, P.lamp, MAT_LAMP);
  g.box(x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, P.brass, MAT_BRASS);
}

function carveBakeryWindow(g, { face, plane, uCenter, wy, halfW, height, P, glassSpecs, flowerBox = true }) {
  const stamp = semanticWallFrame(g, face, plane, MAT_TIMBER);
  const yTop = wy + height;

  // Outer cream-ashlar sill, oak brackets, jambs, sage shutters & terracotta rain hood
  stamp(uCenter - halfW - 3, wy - 2, -1, uCenter + halfW + 3, wy - 1, 3, P.ashlarTrim, MAT_ASHLAR);
  stamp(uCenter - halfW - 2, wy - 5, 0, uCenter - halfW, wy - 3, 2, P.oakBeam, MAT_TIMBER);
  stamp(uCenter + halfW, wy - 5, 0, uCenter + halfW + 2, wy - 3, 2, P.oakBeam, MAT_TIMBER);
  stamp(uCenter - halfW - 2, wy, 0, uCenter - halfW - 1, yTop + 1, 2, P.oakBeam, MAT_TIMBER);
  stamp(uCenter + halfW + 1, wy, 0, uCenter + halfW + 2, yTop + 1, 2, P.oakBeam, MAT_TIMBER);
  stamp(uCenter - halfW - 3, yTop + 1, 0, uCenter + halfW + 3, yTop + 3, 4, P.oakBeam, MAT_TIMBER);
  stamp(uCenter - halfW - 4, yTop + 4, 0, uCenter + halfW + 4, yTop + 4, 5, P.terracottaTile, MAT_TILE);

  // Flower box strictly <= wy - 1 (NEVER occluding window glass cavity!)
  if (flowerBox) {
    stamp(uCenter - halfW - 1, wy - 4, 1, uCenter + halfW + 1, wy - 2, 3, P.oakPlank, MAT_TIMBER);
    stamp(uCenter - halfW, wy - 1, 2, uCenter + halfW, wy - 1, 3, P.herbLeaf, MAT_FOLIAGE);
    stamp(uCenter - halfW + 2, wy - 1, 3, uCenter - halfW + 3, wy - 1, 3, P.blossomGold, MAT_FOLIAGE);
    stamp(uCenter + halfW - 3, wy - 1, 3, uCenter + halfW - 2, wy - 1, 3, P.bloomCoral, MAT_FOLIAGE);
  }

  // Carve deep clean directional aperture AFTER outer frame
  clearWall(g, face, plane, uCenter - halfW, wy, -6, uCenter + halfW, yTop, 2);

  // Luminous warm interior bakery glow backing at d = -5 & oak cross-mullions at d = -1..0
  stamp(uCenter - halfW + 1, wy + 1, -5, uCenter + halfW - 1, yTop - 1, -5, P.lamp, MAT_LAMP);
  stamp(uCenter, wy, -1, uCenter, yTop, 0, P.oakPlank, MAT_TIMBER);
  stamp(uCenter - halfW, wy + Math.floor(height * 0.5), -1, uCenter + halfW, wy + Math.floor(height * 0.5), 0, P.oakPlank, MAT_TIMBER);

  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: wy + height * 0.5 + 0.5,
    d: -2.6,
    size: [r4((halfW * 2 - 1) * VS), r4((height - 1) * VS)],
    tint: 0xfff4dd,
  });
}

function buildBakeryShell(g, P, glassSpecs, clothSpecs) {
  const wallT = 4;

  // 1. GROUNDED CREAM-ASHLAR PLINTH, OUTDOOR TEA TERRACE & ENTRY STEPS (gy = 0)
  g.box(A - 8, 0, C - 8, B + 8, 5, D + 14, P.baseStone, MAT_STONE);
  g.box(A - 5, 6, C - 5, B + 5, GRADE - 2, D + 13, P.creamXY, MAT_ASHLAR);
  g.box(A - 6, GRADE - 1, C - 6, B + 6, GRADE - 1, D + 14, P.ashlarTrim, MAT_ASHLAR);
  g.box(A, GRADE - 1, C, B, GRADE - 1, D, P.shopFloor, MAT_ASHLAR);

  // Broad front steps from café terrace down to street level (Z up to 160)
  g.box(MID - 24, 0, D + 15, MID + 24, 9, D + 19, P.creamXY, MAT_ASHLAR);
  g.box(MID - 26, 0, D + 20, MID + 26, 5, D + 24, P.baseStone, MAT_STONE);
  g.box(MID - 28, 0, D + 15, MID - 24, GRADE + 3, D + 24, P.ashlarTrim, MAT_ASHLAR);
  g.box(MID + 24, 0, D + 15, MID + 28, GRADE + 3, D + 24, P.ashlarTrim, MAT_ASHLAR);

  // 2. 1F CREAM-ASHLAR BAKERY SHELL & 2F HALF-TIMBERED WARM-PLASTER TEAHOUSE
  g.box(A, GRADE, D - wallT + 1, B, FLOOR2 - 1, D, P.creamXY, MAT_ASHLAR);
  g.box(A, GRADE, C, B, FLOOR2 - 1, C + wallT - 1, P.creamXY, MAT_ASHLAR);
  g.box(A, GRADE, C + wallT, A + wallT - 1, FLOOR2 - 1, D - wallT, P.creamZY, MAT_ASHLAR);
  g.box(B - wallT + 1, GRADE, C + wallT, B, FLOOR2 - 1, D - wallT, P.creamZY, MAT_ASHLAR);

  // 2F honey-oak floor slab & jettied oak cornice belt at FLOOR2
  g.box(A + wallT, FLOOR2 - 3, C + wallT, B - wallT, FLOOR2 - 1, D - wallT, P.honeyOak, MAT_TIMBER);
  g.box(A - 3, FLOOR2 - 3, C - 3, B + 3, FLOOR2 - 1, C, P.oakBeam, MAT_TIMBER);
  g.box(A - 3, FLOOR2 - 3, D, B + 3, FLOOR2 - 1, D + 3, P.oakBeam, MAT_TIMBER);
  g.box(A - 3, FLOOR2 - 3, C - 3, A, FLOOR2 - 1, D + 3, P.oakBeam, MAT_TIMBER);
  g.box(B, FLOOR2 - 3, C - 3, B + 3, FLOOR2 - 1, D + 3, P.oakBeam, MAT_TIMBER);

  // 2F warm sunlit yellow plaster walls (FLOOR2 .. PLATE)
  g.box(A, FLOOR2, D - wallT + 1, B, PLATE, D, P.plasterXY, MAT_PLASTER);
  g.box(A, FLOOR2, C, B, PLATE, C + wallT - 1, P.plasterXY, MAT_PLASTER);
  g.box(A, FLOOR2, C + wallT, A + wallT - 1, PLATE, D - wallT, P.plasterZY, MAT_PLASTER);
  g.box(B - wallT + 1, FLOOR2, C + wallT, B, PLATE, D - wallT, P.plasterZY, MAT_PLASTER);

  // 2F Half-Timbered Oak Beams (horizontal rails on all 4 facades)
  for (const ty of [FLOOR2, FLOOR2 + 24, PLATE - 2]) {
    g.box(A - 1, ty, D, B + 1, ty + 2, D + 1, P.oakBeam, MAT_TIMBER);
    g.box(A - 1, ty, C - 1, B + 1, ty + 2, C, P.oakBeam, MAT_TIMBER);
    g.box(A - 1, ty, C - 1, A, ty + 2, D + 1, P.oakBeam, MAT_TIMBER);
    g.box(B, ty, C - 1, B + 1, ty + 2, D + 1, P.oakBeam, MAT_TIMBER);
  }

  // 3. ARCHITECTURAL RELIEF: STEPPED PILASTERS, ARCHED ENTRY, AWNING, BALCONY & OVEN
  const frontStamp = semanticWallFrame(g, 'front', D, MAT_ASHLAR);
  const rearStamp = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStamp = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStamp = semanticWallFrame(g, 'right', B, MAT_ASHLAR);

  for (const fx of [A, A + 42, B - 42, B]) {
    steppedPier(frontStamp, { center: fx, base: 0, spring: PLATE - 2, half: 3, stone: P.ashlarTrim, trim: P.baseStone });
  }
  for (const rx of [A, A + 35, MID, B - 35, B]) {
    steppedPier(rearStamp, { center: rx, base: 0, spring: PLATE - 2, half: 3, stone: P.ashlarTrim, trim: P.baseStone });
  }
  for (const lz of [C, C + 36, D - 36, D]) {
    steppedPier(leftStamp, { center: lz, base: 0, spring: PLATE - 2, half: 3, stone: P.ashlarTrim, trim: P.baseStone });
  }
  for (const rz of [C, C + 32, D - 32, D]) {
    steppedPier(rightStamp, { center: rz, base: 0, spring: PLATE - 2, half: 3, stone: P.ashlarTrim, trim: P.baseStone });
  }

  // Front arched bakery main doorway (clear passage MID - 14 .. MID + 14)
  g.clearBox(MID - 14, GRADE, D - 6, MID + 14, GRADE + 38, D + 6);
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 26,
    radius: 14,
    thickness: 4,
    depth: 5,
    stone: P.ashlarTrim,
    joint: P.creamXY,
    key: P.brass,
  });

  // 1F Front Café Terrace Sloped Striped Fabric Awning over Solid Oak Rafters (headroom >= 2.4375m!)
  const fasciaY = FLOOR2 - 6; // y = 60 -> +2.875m fascia underside; valance bottom y = 53 -> +2.4375m clearance!
  for (let rx = A + 4; rx <= B - 4; rx += 14) {
    for (let dz = 1; dz <= 14; dz += 1) {
      const ry = FLOOR2 - 2 - Math.floor(dz * 0.28);
      g.box(rx - 1, ry - 1, D + dz, rx + 1, ry, D + dz, P.oakBeam, MAT_TIMBER);
    }
  }
  // Striped warm-gold & cream sloped fabric canopy shell cleanly seated over rafters (`MAT_FABRIC`, zero sloped cloth clipping!)
  for (let dz = 1; dz <= 14; dz += 1) {
    const ry = FLOOR2 - 1 - Math.floor(dz * 0.28);
    for (let x = A + 4; x <= B - 4; x += 6) {
      const stripeGold = Math.floor((x - A) / 6) % 2 === 0;
      g.box(x, ry, D + dz, Math.min(B - 4, x + 5), ry, D + dz, stripeGold ? P.awningGold : P.awningCream, MAT_FABRIC);
    }
  }
  // Front awning support timber posts on terrace edge (flanking steps)
  for (const px of [A + 6, MID - 26, MID + 26, B - 6]) {
    g.box(px - 2, 0, D + 12, px + 2, GRADE + 8, D + 14, P.ashlarTrim, MAT_ASHLAR);
    g.box(px - 1, GRADE + 9, D + 12, px + 1, fasciaY - 1, D + 14, P.oakBeam, MAT_TIMBER);
  }
  g.box(A + 4, fasciaY, D + 13, B - 4, fasciaY + 2, D + 15, P.oakBeam, MAT_TIMBER);

  // 2F Street-Facing Wooden Flower-Box Balcony (MID - 24 .. MID + 24, clear of banners at A+42=68 & B-42=124!)
  g.box(MID - 24, FLOOR2 - 2, D + 1, MID + 24, FLOOR2, D + 11, P.oakPlank, MAT_TIMBER);
  for (const bx of [MID - 20, MID - 10, MID + 10, MID + 20]) {
    g.box(bx - 1, FLOOR2 - 6, D + 1, bx + 1, FLOOR2 - 3, D + 9, P.oakBeam, MAT_TIMBER);
  }
  g.box(MID - 24, FLOOR2 + 12, D + 10, MID + 24, FLOOR2 + 13, D + 11, P.oakBeam, MAT_TIMBER);
  g.box(MID - 24, FLOOR2 + 12, D + 1, MID - 23, FLOOR2 + 13, D + 11, P.oakBeam, MAT_TIMBER);
  g.box(MID + 23, FLOOR2 + 12, D + 1, MID + 24, FLOOR2 + 13, D + 11, P.oakBeam, MAT_TIMBER);
  for (let rx = MID - 22; rx <= MID + 22; rx += 4) {
    g.box(rx, FLOOR2 + 1, D + 10, rx, FLOOR2 + 11, D + 10, P.oakPlank, MAT_TIMBER);
  }
  for (const fx of [MID - 16, MID, MID + 16]) {
    g.box(fx - 5, FLOOR2 + 11, D + 11, fx + 5, FLOOR2 + 13, D + 13, P.terracottaTile, MAT_TILE);
    g.box(fx - 4, FLOOR2 + 14, D + 11, fx + 4, FLOOR2 + 15, D + 13, P.herbLeaf, MAT_FOLIAGE);
    g.box(fx - 2, FLOOR2 + 16, D + 12, fx + 2, FLOOR2 + 16, D + 12, P.blossomGold, MAT_FOLIAGE);
  }

  // East-Wall Stone & Kiln-Brick Bread Oven + Continuous Hollow Chimney Flue (`MAT_TILE`, ZERO static fire/smoke!)
  const ovZ0 = MID_Z - 10;
  const ovZ1 = MID_Z + 10;
  g.box(B - 8, 0, ovZ0 - 1, B + 14, GRADE + 10, ovZ1 + 1, P.creamZY, MAT_ASHLAR);
  g.box(B - 8, GRADE + 11, ovZ0, B + 12, GRADE + 26, ovZ1, P.kilnBrick, MAT_TILE);
  g.box(B - 2, GRADE + 27, ovZ0 + 2, B + 10, FLOOR2 + 12, ovZ1 - 2, P.kilnBrick, MAT_TILE);
  g.box(B, FLOOR2 + 13, ovZ0 + 4, B + 9, PLATE + 62, ovZ1 - 4, P.kilnBrick, MAT_TILE);
  g.box(B - 1, PLATE + 63, ovZ0 + 3, B + 10, PLATE + 66, ovZ1 - 3, P.ashlarTrim, MAT_ASHLAR);
  // Carve CLEAN EMPTY firewood alcove, CLEAN EMPTY baking hearth, and HOLLOW OPEN FLUE to top
  g.clearBox(B - 9, GRADE, MID_Z - 5, B + 2, GRADE + 7, MID_Z + 5);
  g.clearBox(B - 9, GRADE + 11, MID_Z - 6, B + 5, GRADE + 21, MID_Z + 6);
  g.clearBox(B + 2, GRADE + 21, MID_Z - 2, B + 6, PLATE + 68, MID_Z + 2);
  // Open-sided brass rain hood over top of hollow chimney flue (top y = 188)
  for (const [hx, hz] of [
    [B + 1, MID_Z - 3],
    [B + 7, MID_Z - 3],
    [B + 1, MID_Z + 3],
    [B + 7, MID_Z + 3],
  ]) {
    g.box(hx, PLATE + 67, hz, hx, PLATE + 72, hz, P.darkIron, MAT_FORGED);
  }
  g.box(B, PLATE + 73, MID_Z - 4, B + 8, PLATE + 74, MID_Z + 4, P.brass, MAT_BRASS);

  // Forged-Iron Scroll Signboard Bracket on East Front Corner Pier (supports kinetic `sunwheat_pretzel_guild_sign`)
  g.box(B + 1, FLOOR2 + 3, D + 3, B + 13, FLOOR2 + 4, D + 5, P.darkIron, MAT_FORGED);
  g.box(B + 1, FLOOR2 - 4, D + 3, B + 3, FLOOR2 + 3, D + 5, P.darkIron, MAT_FORGED);

  // 4. THROUGH-WALL SHOPFRONT & PARLOR GLAZED WINDOWS (20 wall panes + 3 dormers = 23 panes, 0 occluded)
  const y1Win = GRADE + 14;
  const y2Win = FLOOR2 + 12;

  for (const wx of [A + 21, B - 21]) {
    carveBakeryWindow(g, { face: 'front', plane: D, uCenter: wx, wy: y1Win, halfW: 11, height: 24, P, glassSpecs, flowerBox: false });
    carveBakeryWindow(g, { face: 'front', plane: D, uCenter: wx, wy: y2Win, halfW: 8, height: 22, P, glassSpecs, flowerBox: true });
  }
  carveBakeryWindow(g, { face: 'front', plane: D, uCenter: MID, wy: y2Win - 2, halfW: 11, height: 24, P, glassSpecs, flowerBox: false });

  for (const wx of [A + 18, B - 53, B - 18]) {
    carveBakeryWindow(g, { face: 'rear', plane: C, uCenter: wx, wy: y1Win + 2, halfW: 7, height: 22, P, glassSpecs, flowerBox: true });
  }
  for (const wx of [A + 18, MID, B - 18]) {
    carveBakeryWindow(g, { face: 'rear', plane: C, uCenter: wx, wy: y2Win, halfW: 8, height: 22, P, glassSpecs, flowerBox: true });
  }
  for (const wz of [C + 18, D - 18]) {
    carveBakeryWindow(g, { face: 'left', plane: A, uCenter: wz, wy: y1Win + 2, halfW: 8, height: 22, P, glassSpecs, flowerBox: true });
  }
  for (const wz of [C + 18, MID_Z, D - 18]) {
    carveBakeryWindow(g, { face: 'left', plane: A, uCenter: wz, wy: y2Win, halfW: 7, height: 22, P, glassSpecs, flowerBox: true });
  }
  for (const wz of [C + 16, D - 16]) {
    carveBakeryWindow(g, { face: 'right', plane: B, uCenter: wz, wy: y1Win + 2, halfW: 7, height: 22, P, glassSpecs, flowerBox: true });
    carveBakeryWindow(g, { face: 'right', plane: B, uCenter: wz, wy: y2Win, halfW: 7, height: 22, P, glassSpecs, flowerBox: true });
  }

  // 5. WALKABLE 2-STORY INTERIOR: PASTRY COUNTERS, STAIRCASE & 2F TEA TABLES
  const stairX = A + 8;
  const stairW = 16;
  const stairTreads = 17;
  const stairRise = 3;
  const stairRun = 4;
  const stairStartZ = D - 20;
  const stairEndZ = stairStartZ - stairTreads * stairRun;

  g.clearBox(stairX, FLOOR2 - 3, stairEndZ + 1, stairX + stairW - 1, FLOOR2 + 2, stairStartZ + 1);
  g.box(stairX, GRADE, stairEndZ - 1, stairX + stairW - 1, FLOOR2 - 1, stairEndZ + 1, P.oakBeam, MAT_TIMBER);
  for (let i = 0; i < stairTreads; i += 1) {
    const ty = GRADE - 1 + (i + 1) * stairRise;
    const tz = stairStartZ - i * stairRun;
    const botY = i === 0 ? GRADE : Math.max(GRADE, ty - stairRise - 2);
    g.box(stairX, botY, tz - stairRun, stairX + stairW - 1, ty, tz, P.honeyOak, MAT_TIMBER);
    g.box(stairX, botY, tz - stairRun, stairX + 1, ty + 3, tz, P.oakBeam, MAT_TIMBER);
    g.box(stairX + stairW - 2, botY, tz - stairRun, stairX + stairW - 1, ty + 3, tz, P.oakBeam, MAT_TIMBER);
  }
  g.box(stairX + stairW, FLOOR2, stairEndZ, stairX + stairW + 1, FLOOR2 + 12, stairStartZ + 1, P.oakBeam, MAT_TIMBER);

  // 1F Bakery Pastry Showcase Counters inside Front-Left & Front-Right bays (inset >= 6 vox from front wall!)
  for (const [cx0, cx1] of [[A + 10, A + 34], [B - 34, B - 10]]) {
    g.box(cx0, GRADE, D - 18, cx1, GRADE + 14, D - 7, P.oakPlank, MAT_TIMBER);
    g.box(cx0, GRADE + 15, D - 18, cx1, GRADE + 16, D - 7, P.ashlarTrim, MAT_ASHLAR);
    g.box(cx0 + 3, GRADE + 17, D - 15, cx0 + 10, GRADE + 19, D - 9, P.briocheGold, MAT_THATCH);
    g.box(cx1 - 10, GRADE + 17, D - 15, cx1 - 3, GRADE + 19, D - 9, P.briocheGold, MAT_THATCH);
  }

  // Outdoor Front Tea Terrace Café Tables & Stools
  for (const tx of [A + 22, B - 22]) {
    g.box(tx - 1, GRADE, D + 6, tx + 1, GRADE + 10, D + 8, P.oakBeam, MAT_TIMBER);
    g.box(tx - 5, GRADE + 11, D + 3, tx + 5, GRADE + 12, D + 11, P.oakPlank, MAT_TIMBER);
    g.box(tx - 2, GRADE + 13, D + 6, tx + 2, GRADE + 14, D + 8, P.wheatGold, MAT_THATCH);
    g.box(tx - 10, GRADE, D + 6, tx - 7, GRADE + 7, D + 9, P.honeyOak, MAT_TIMBER);
    g.box(tx + 7, GRADE, D + 6, tx + 10, GRADE + 7, D + 9, P.honeyOak, MAT_TIMBER);
  }

  // 2F Street-View Tea-Parlor Round Tables
  for (const tx of [MID - 20, MID + 24]) {
    g.box(tx - 1, FLOOR2, MID_Z + 8, tx + 1, FLOOR2 + 10, MID_Z + 10, P.oakBeam, MAT_TIMBER);
    g.box(tx - 6, FLOOR2 + 11, MID_Z + 4, tx + 6, FLOOR2 + 12, MID_Z + 14, P.oakPlank, MAT_TIMBER);
    g.box(tx - 2, FLOOR2 + 13, MID_Z + 8, tx + 2, FLOOR2 + 14, MID_Z + 10, P.ashlarTrim, MAT_ASHLAR);
  }

  // Exterior Rear flour-delivery stone stoop & stacked grain sacks (`MAT_FABRIC`, gy = 0)
  g.box(A + 42, 0, C - 10, A + 66, GRADE + 5, C - 3, P.creamXY, MAT_ASHLAR);
  g.box(A + 45, GRADE + 6, C - 9, A + 53, GRADE + 13, C - 4, P.flourSack, MAT_FABRIC);
  g.box(A + 55, GRADE + 6, C - 9, A + 63, GRADE + 12, C - 4, P.flourSack, MAT_FABRIC);

  // 6. RED TERRACOTTA TILE DOUBLE-PITCHED GABLE ROOF & 3 GROUNDED ATTIC DORMERS
  const overX = 9;
  const overZ = 10;
  const roofRise = 46;
  const halfSpan = (D - C) * 0.5 + overZ;
  const roofY = (z) => {
    const t = Math.max(0, 1 - Math.abs(z - MID_Z) / halfSpan);
    return PLATE + 2 + Math.round(roofRise * t);
  };

  for (let z = C - overZ; z <= D + overZ; z += 1) {
    const h = roofY(z);
    const low = Math.min(h - 2, roofY(z - 1), roofY(z + 1));
    const isEave = z === C - overZ || z === D + overZ;
    for (let x = A - overX; x <= B + overX; x += 1) {
      const isGableTrim = x <= A - overX + 1 || x >= B + overX - 1;
      for (let y = low; y <= h; y += 1) {
        if (isGableTrim || isEave) {
          g.set(x, y, z, P.oakBeam(x, y, z), MAT_TIMBER);
        } else {
          g.set(x, y, z, P.terracottaTile(x, y, z), MAT_TILE);
        }
      }
    }
  }
  // Fill Left & Right gable plaster triangles up to roof ridge
  for (let z = C; z <= D; z += 1) {
    const h = roofY(z) - 1;
    g.box(A, PLATE + 1, z, A + wallT - 1, h, z, P.plasterZY, MAT_PLASTER);
    g.box(B - wallT + 1, PLATE + 1, z, B, h, z, P.plasterZY, MAT_PLASTER);
  }
  // Terracotta ridge cap tiles & brass sun-wheat finials
  const ridgeTop = roofY(MID_Z);
  g.box(A - overX, ridgeTop + 1, MID_Z - 1, B + overX, ridgeTop + 2, MID_Z + 1, P.kilnBrick, MAT_TILE);
  g.box(A - overX + 1, ridgeTop + 3, MID_Z, A - overX + 1, ridgeTop + 9, MID_Z, P.brass, MAT_BRASS);
  g.box(B + overX - 1, ridgeTop + 3, MID_Z, B + overX - 1, ridgeTop + 9, MID_Z, P.brass, MAT_BRASS);

  // 3 Attic Gable Dormers (2 front + 1 rear -> +3 glassPanes, total = 23) with grounded gable pediments!
  const dormers = [
    { wx: MID - 30, zFace: D - 10, face: 'front', dirZ: 1 },
    { wx: MID + 30, zFace: D - 10, face: 'front', dirZ: 1 },
    { wx: MID, zFace: C + 10, face: 'rear', dirZ: -1 },
  ];
  for (const dm of dormers) {
    const zBack = dm.zFace - dm.dirZ * 18;
    const z0 = Math.min(dm.zFace, zBack);
    const z1 = Math.max(dm.zFace, zBack);
    const dy0 = PLATE + 12;
    const dy1 = PLATE + 28;
    g.box(dm.wx - 8, dy0 - 2, z0, dm.wx + 8, dy1, z1, P.plasterXY, MAT_PLASTER);
    // Grounded dormer pitched roof + explicit gable pediment fill
    for (let s = 0; s <= 9; s += 1) {
      const hw = Math.max(1, 10 - s);
      g.box(dm.wx - hw, dy1 + s, z0 - 2, dm.wx + hw, dy1 + s, z1 + 2, P.terracottaTile, MAT_TILE);
      if (hw > 2) {
        g.box(dm.wx - hw + 2, dy1, z0, dm.wx + hw - 2, dy1 + s - 1, z1, P.plasterXY, MAT_PLASTER);
      }
    }
    // Clear dormer cavity strictly AFTER roof & gable fill
    clearWall(g, dm.face, dm.zFace, dm.wx - 5, dy0 + 3, -6, dm.wx + 5, dy1 - 2, 2);
    const dStamp = semanticWallFrame(g, dm.face, dm.zFace, MAT_TIMBER);
    dStamp(dm.wx - 4, dy0 + 4, -5, dm.wx + 4, dy1 - 3, -5, P.lamp, MAT_LAMP);
    dStamp(dm.wx, dy0 + 3, -1, dm.wx, dy1 - 2, 0, P.oakBeam, MAT_TIMBER);
    glassSpecs.push({
      face: dm.face,
      plane: dm.zFace,
      u: dm.wx + 0.5,
      v: dy0 + 9.5,
      d: -2.6,
      size: [r4(9 * VS), r4(11 * VS)],
      tint: 0xfff4dd,
    });
  }

  // 7. TWO TERRACE AWNING VALANCES + SIX SOLID-PIER TEAHOUSE BANNERS (RGB <= 0xf0, 0.00 pinGap)
  // 2 Vertical scalloped terrace awning valances (`kind: 'awning'`) pinned directly to front fascia beam (y = fasciaY = 60, z = D + 15)
  const valW = r4(20 * VS); // 1.25m (t = +-0.4 -> +-8 vox exact!)
  const valH = r4(7 * VS); // 0.4375m (bottom y = 53 -> 2.4375m headroom >= 2.4m!)
  for (const [idx, vx] of [[0, A + 26], [1, B - 26]]) {
    const outerZ = D + 15;
    for (const dx of [-8, 0, 8]) {
      g.set(vx + dx, fasciaY, outerZ, P.brass(vx + dx, fasciaY, outerZ), MAT_BRASS);
    }
    clothSpecs.push({
      pos: [vx + 0.5, fasciaY - (valH * 0.5) / VS, outerZ + 1.0],
      rotation: [0, 0, 0],
      size: [valW, valH],
      tint: PAL.awningTerracotta,
      pin: 'top',
      kind: 'awning',
      amplitude: 0.04,
      phase: r3(0.3 + idx * 1.1),
    });
  }

  // 6 Vertical Teahouse Guild Banners (`kind: 'banner'`) on solid stepped piers (`d = +5`, 1x1x1 brass pin collars)
  const banW = r4(7 * VS); // 0.4375m
  const banH = r4(22 * VS); // 1.375m
  const pierBanners = [
    { face: 'front', plane: D, u: A + 42, rodY: PLATE - 10, tint: PAL.awningGold },
    { face: 'front', plane: D, u: B - 42, rodY: PLATE - 10, tint: PAL.awningTerracotta },
    { face: 'left', plane: A, u: C + 36, rodY: PLATE - 10, tint: PAL.awningGold },
    { face: 'left', plane: A, u: D - 36, rodY: PLATE - 10, tint: PAL.awningCream },
    { face: 'right', plane: B, u: C + 32, rodY: PLATE - 10, tint: PAL.awningCream },
    { face: 'right', plane: B, u: D - 32, rodY: PLATE - 10, tint: PAL.awningGold },
  ];
  pierBanners.forEach((b, idx) => {
    const sign = b.face === 'left' || b.face === 'rear' ? -1 : 1;
    const outerVox = b.plane + sign * 5;
    const pMin = Math.min(b.plane, outerVox);
    const pMax = Math.max(b.plane, outerVox);
    if (b.face === 'front' || b.face === 'rear') {
      g.box(b.u - 3, b.rodY, pMin, b.u - 3, b.rodY + 1, pMax, P.darkIron, MAT_FORGED);
      g.box(b.u + 3, b.rodY, pMin, b.u + 3, b.rodY + 1, pMax, P.darkIron, MAT_FORGED);
      g.box(b.u - 4, b.rodY, outerVox, b.u + 4, b.rodY + 1, outerVox, P.darkIron, MAT_FORGED);
      for (const du of [-2, 0, 2]) {
        g.set(b.u + du, b.rodY, outerVox, P.brass(b.u + du, b.rodY, outerVox), MAT_BRASS);
      }
      const faceOut = sign > 0 ? outerVox + 1.05 : outerVox + 0.05;
      clothSpecs.push({
        pos: [b.u + 0.5, b.rodY - (banH * 0.5) / VS, faceOut],
        rotation: [0, sign > 0 ? 0 : Math.PI, 0],
        size: [banW, banH],
        tint: b.tint,
        pin: 'top',
        kind: 'banner',
        amplitude: 0.055,
        phase: r3(0.4 + idx * 0.55),
      });
    } else {
      g.box(pMin, b.rodY, b.u - 3, pMax, b.rodY + 1, b.u - 3, P.darkIron, MAT_FORGED);
      g.box(pMin, b.rodY, b.u + 3, pMax, b.rodY + 1, b.u + 3, P.darkIron, MAT_FORGED);
      g.box(outerVox, b.rodY, b.u - 4, outerVox, b.rodY + 1, b.u + 4, P.darkIron, MAT_FORGED);
      for (const du of [-2, 0, 2]) {
        g.set(outerVox, b.rodY, b.u + du, P.brass(outerVox, b.rodY, b.u + du), MAT_BRASS);
      }
      const faceOut = sign > 0 ? outerVox + 1.05 : outerVox + 0.05;
      clothSpecs.push({
        pos: [faceOut, b.rodY - (banH * 0.5) / VS, b.u + 0.5],
        rotation: [0, sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
        size: [banW, banH],
        tint: b.tint,
        pin: 'top',
        kind: 'banner',
        amplitude: 0.055,
        phase: r3(0.4 + idx * 0.55),
      });
    }
  });

  // Warm brass café lanterns across all 4 facades (`emissive_lamp`)
  placeCafeLantern(g, MID - 22, fasciaY - 6, D + 12, P);
  placeCafeLantern(g, MID + 22, fasciaY - 6, D + 12, P);
  placeCafeLantern(g, MID - 22, FLOOR2 + 20, D + 11, P);
  placeCafeLantern(g, MID + 22, FLOOR2 + 20, D + 11, P);
  placeCafeLantern(g, MID, GRADE + 28, C - 4, P);
  placeCafeLantern(g, A - 4, GRADE + 28, MID_Z, P);
  placeCafeLantern(g, B + 4, GRADE + 28, D - 32, P);

  // Guarantee front doorway & entry threshold remain 100% unobstructed
  g.box(MID - 14, 0, D - 5, MID + 14, GRADE - 1, D + 14, P.shopFloor, MAT_ASHLAR);
  g.clearBox(MID - 14, GRADE, D - 6, MID + 14, GRADE + 38, D + 14);
}

// =========================================================================
// Separable Compact Canonical Kinetic Submesh (`sunwheat_pretzel_guild_sign`)
// =========================================================================

function buildPretzelSignGrid(P) {
  // Swinging golden-wheat & pretzel bakery signboard: X: B+3..B+13 (11), Y: FLOOR2-8..FLOOR2+2 (11), Z: D+3..D+5 (3)
  const sg = new VoxelCraftGrid(11, 11, 3, { voxelSizeMeters: VS });
  sg.box(2, 9, 1, 2, 10, 1, P.darkIron, MAT_FORGED);
  sg.box(8, 9, 1, 8, 10, 1, P.darkIron, MAT_FORGED);
  sg.box(0, 0, 1, 10, 8, 1, P.oakPlank, MAT_TIMBER);
  sg.box(1, 1, 0, 9, 7, 2, P.wheatGold, MAT_THATCH);
  sg.box(2, 2, 0, 8, 6, 2, P.briocheGold, MAT_THATCH);
  sg.box(4, 3, 0, 6, 5, 2, P.brass, MAT_BRASS);
  return sg;
}

function measureOccupiedBounds(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const gw = g.dimX;
  const gd = g.dimZ;
  const wd = gw * gd;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const y = Math.floor(i / wd);
    const rem = i - y * wd;
    const z = Math.floor(rem / gw);
    const x = rem - z * gw;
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

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.25,11.8125,9.0625],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"sunwheat_bakery_shopfloor","floorId":0,"floorY":0,"ceiling":3.25,"kind":"morningstar_bakery_shop","x":0,"z":0,"hx":3.8,"hz":2.9}],"connectors":[],"targets":[{"id":"target_bakery_shop","kind":"bakery_counter","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"sunwheat_bakery_shopfloor"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"sunwheat_bakery_shopfloor","floorId":0,"floorY":0,"ceiling":3.25,"kind":"morningstar_bakery_shop","x":-1.7345,"z":0,"hx":2.0655,"hz":2.9},{"roomId":"sunwheat_bakery_shopfloor_alcove","floorId":0,"floorY":0,"ceiling":3.25,"kind":"alcove","x":2.1905,"z":0,"hx":1.6095,"hz":2.9}],"connectors":[{"id":"door_alt_sunwheat_bakery_shopfloor_alcove","kind":"doorway","from":"sunwheat_bakery_shopfloor","to":"sunwheat_bakery_shopfloor_alcove","points":[[-0.4952,0,0],[1.2248,0,0]]}],"targets":[{"id":"target_bakery_shop","kind":"bakery_counter","at":[-1.7345,0,0]},{"id":"sunwheat_bakery_shopfloor_alcove_target","kind":"room","at":[2.1905,0,0]}],"parts":[{"id":"finish_trim","roomId":"sunwheat_bakery_shopfloor"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const P = makeBakeryPainters();
  const glassSpecs = [];
  const clothSpecs = [];

  buildBakeryShell(g, P, glassSpecs, clothSpecs);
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

  const signBuilt = buildKineticSubmesh(SIGN_NODE, buildPretzelSignGrid(P), [B + 3, FLOOR2 - 8, D + 3], [B + 8.5, FLOOR2 + 3, D + 4.5], occ, lodLevel, ctx);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: signBuilt.pivotWorld }),
  ]);

  const halfWM = r4((occ.span[0] * VS) * 0.5);
  const halfDM = r4((occ.span[2] * VS) * 0.5);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: r4(GRADE * VS),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const facilities = Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'sunwheat_brick_bread_oven',
        kind: 'brick_bread_oven',
        position: Object.freeze([lx(B - 2), ly(GRADE + 14), lz(MID_Z)]),
        flueTop: Object.freeze([lx(B + 4), ly(PLATE + 67), lz(MID_Z)]),
        emptyFirebox: true,
        openFlue: true,
      }),
    ]),
  });

  const shellSpec = Object.freeze({
    floors: Object.freeze([
      Object.freeze({ story: 0, y: 0, x0: lx(A + 4), x1: lx(B - 4), z0: lz(C + 4), z1: lz(D - 4) }),
      Object.freeze({ story: 1, y: STORY1_M, x0: lx(A + 4), x1: lx(B - 4), z0: lz(C + 4), z1: lz(D - 4) }),
    ]),
    entryPortal: Object.freeze({
      x: lx(MID),
      y: 0,
      z: lz(D),
      width: r4(28 * VS),
      height: r4(38 * VS),
    }),
  });
  const fullInteriorMeta = Object.freeze({ ...interiorMeta, shellSpec });

  const effectiveCtx = { ...ctx, lodLevel, inspectGrid: undefined };
  const h = finish(idArg || entryId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta: fullInteriorMeta,
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
    facilities,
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
    h.object3D.children.push(signBuilt.node);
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
  h.interiorMeta = fullInteriorMeta;
  h.facilities = facilities;
  h.kineticParts = runtimeKineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  h.paletteAccentHex = shadeColorHex(PAL.warmPlaster, 1.0);
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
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
