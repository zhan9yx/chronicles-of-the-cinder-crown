/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la16_peace_arbor_memorial_arch.js
 * Unified Single Gold Version (Batch L2-Arch #36) — Capital Civic Memorial Landmark:
 * `c9_blp_peace_arbor_memorial_arch` (和平花廊牌坊 / Peace Arbor Memorial Arch).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `ashlar`, `stone`, `timber`, `foliage`, `soil`, `brass`, `iron`, `forged_metal`, `emissive_lamp`).
 * - Solid subterranean limestone-and-slate foundation (`minY = -1.00m`, single-shift `handle.bounds`
 *   guard), raised bluestone-and-marble flagstone promenade terrace, and wide ceremonial steps.
 * - Four-pier, three-arch white-stone triumphal monument with coffered barrel vaults, proud stone
 *   voussoir archivolts, gilded-bronze keystones, fluted engaged pilasters, deeply recessed treaty
 *   inscription niches, and stepped dentil attic entablature.
 * - White-birch floral arbor pergola (`timber`) overgrown with climbing emerald ivy & dual-tone
 *   rose-and-cream blossoms (`foliage`), dry garden planters (`soil` + `foliage`, zero static water),
 *   and crowning sculpted gilded-bronze laurel peace crest & beacon finial.
 * - Ten zero-occlusion bronze glass-paned lanterns (`+0.5` center offset, open air pane cages)
 *   and eight zero-floating/zero-shifted concord banners (`0.00` vox pin gap via brass collars at
 *   `t = -0.4, 0, +0.4`, post-sculpt `measureOccupiedBounds(g)`, `clothParts[].tint` RGB <= `0xf0`).
 * - Full frozen 10-field `frontageSpec` exposed on all 5 required sites (not on `atomicSpec`).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_blp_peace_arbor_memorial_arch';
export const entryId = id;
export const ASSET_ID = entryId;

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 1.00m solid subterranean stone foundation -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_ASHLAR = 'ashlar';
const MAT_STONE = 'stone';
const MAT_TIMBER = 'timber';
const MAT_FOLIAGE = 'foliage';
const MAT_SOIL = 'soil';
const MAT_BRASS = 'brass';
const MAT_IRON = 'iron';
const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 188;
const DIM_Y = 176;
const DIM_Z = 120;

const CX = 94;
const CZ = 60;

const PLAN_A = 20;
const PLAN_B = 168;
const PLAN_C = 28;
const PLAN_D = 92;

const WALK_Y = 20; // +0.25m walkable bluestone promenade terrace
const ARCH_SPRING_Y = 66; // +3.125m central arch impost cornice
const PLATE = 114; // +6.125m attic cornice crown

const r4 = (n) => Number(n.toFixed(4));

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: CX,
  grade: GRADE,
  plate: PLATE,
  voxelSizeMeters: VS,
});

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => r4((gx - HALF_X) * VS);
const toY = (gy) => r4((gy - GRADE) * VS);
const toZ = (gz) => r4((gz - HALF_Z) * VS);

const WALK_M = toY(WALK_Y);
const MAIN_ARCH_CROWN_M = toY(86);
const SIDE_ARCH_CROWN_M = toY(66);
const ATTIC_M = toY(PLATE);

const STORY1_H = r4((ARCH_SPRING_Y - WALK_Y) * VS);
const STORY2_H = r4((PLATE - ARCH_SPRING_Y) * VS);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.25,
  depthM: 5.0625,
  storeyHeightsM: Object.freeze([STORY1_H, STORY2_H]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: r4((66 - WALK_Y) * VS),
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'three_arch_triumphal_promenade_facade',
      planeCoordM: 2.5313,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.25,
      flushFace: false,
      cornerType: 'fluted_pilaster_and_garden_planter',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'three_arch_triumphal_promenade_facade',
      planeCoordM: -2.5313,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.25,
      flushFace: false,
      cornerType: 'fluted_pilaster_and_garden_planter',
    }),
    Object.freeze({
      side: 'left',
      kind: 'memorial_stele_bench_and_floral_trellis',
      planeCoordM: -5.125,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 5.0625,
      flushFace: false,
      cornerType: 'fluted_pilaster_pier',
    }),
    Object.freeze({
      side: 'right',
      kind: 'memorial_stele_bench_and_floral_trellis',
      planeCoordM: 5.125,
      normal: Object.freeze([1, 0, 0]),
      spanM: 5.0625,
      flushFace: false,
      cornerType: 'fluted_pilaster_pier',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_peace_arch_south_entry',
      portId: 'peace_arch_central_portal',
      role: 'central_triumphal_walkthrough_arch',
      at: Object.freeze([0, WALK_M, 1.125]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(41 * VS),
      clearHeightM: r4(66 * VS),
      thresholdY: WALK_M,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_peace_arbor_memorial_arch',
      minX: -5.125,
      maxX: 5.125,
      minZ: -2.5313,
      maxZ: 2.5313,
      baseY: ORIGIN_Y,
      topY: WALK_M,
      profile: 'stepped_bluestone_and_marble_promenade_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'white_limestone_triumphal_piers_and_attic',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_concord_white_limestone',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0.25, 6.125]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'white_birch_arbor_pergola_and_vine_trellis',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_birch_floral_pergola',
      semanticMaterial: MAT_TIMBER,
      yRangeM: Object.freeze([6.125, 9.5625]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_arch_lantern_south_west',
      kind: 'pier_bracket_bronze_lantern',
      at: Object.freeze([toX(66), toY(62), toZ(84)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.625,
    }),
    Object.freeze({
      id: 'fix_arch_lantern_south_east',
      kind: 'pier_bracket_bronze_lantern',
      at: Object.freeze([toX(122), toY(62), toZ(84)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.625,
    }),
    Object.freeze({
      id: 'fix_peace_crest_beacon',
      kind: 'gilded_laurel_beacon_finial',
      at: Object.freeze([0, toY(147), 0]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 8.0,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '和平花廊牌坊',
  nameZh: '和平花廊牌坊',
  nameEn: 'Peace Arbor Memorial Arch',
  districtId: 'concord_emerald_bough_promenade',
  paletteKey: 'whitebirch_timber',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 41 / 16,
  doorH: 66 / 16,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  voxelSizeMeters: VS,
  frontageSpec,
});

export const ASSET_META = moduleMeta;

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({ id: 'central_arch_south', side: 'front', x: toX(CX), y: WALK_M, z: toZ(78), clearWidthM: r4(41 * VS), clearHeightM: r4(66 * VS) }),
    Object.freeze({ id: 'central_arch_north', side: 'rear', x: toX(CX), y: WALK_M, z: toZ(42), clearWidthM: r4(41 * VS), clearHeightM: r4(66 * VS) }),
    Object.freeze({ id: 'west_side_arch_south', side: 'front', x: toX(46), y: WALK_M, z: toZ(78), clearWidthM: r4(23 * VS), clearHeightM: r4(46 * VS) }),
    Object.freeze({ id: 'east_side_arch_south', side: 'front', x: toX(142), y: WALK_M, z: toZ(78), clearWidthM: r4(23 * VS), clearHeightM: r4(46 * VS) }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_triumphal_arch_passage',
      name: '中央凯旋主拱廊',
      floor: 0,
      floorY: WALK_M,
      ceilingY: MAIN_ARCH_CROWN_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(74), y: WALK_M, z: toZ(42) }),
        max: Object.freeze({ x: toX(114), y: MAIN_ARCH_CROWN_M, z: toZ(78) }),
      }),
    }),
    Object.freeze({
      id: 'west_floral_side_arch_passage',
      name: '西侧花廊副拱道',
      floor: 0,
      floorY: WALK_M,
      ceilingY: SIDE_ARCH_CROWN_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(35), y: WALK_M, z: toZ(42) }),
        max: Object.freeze({ x: toX(57), y: SIDE_ARCH_CROWN_M, z: toZ(78) }),
      }),
    }),
    Object.freeze({
      id: 'east_floral_side_arch_passage',
      name: '东侧花廊副拱道',
      floor: 0,
      floorY: WALK_M,
      ceilingY: SIDE_ARCH_CROWN_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(131), y: WALK_M, z: toZ(42) }),
        max: Object.freeze({ x: toX(153), y: SIDE_ARCH_CROWN_M, z: toZ(78) }),
      }),
    }),
    Object.freeze({
      id: 'south_memorial_promenade',
      name: '南向纪念石阶步道',
      floor: 0,
      floorY: WALK_M,
      ceilingY: ATTIC_M,
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(20), y: WALK_M, z: toZ(78) }),
        max: Object.freeze({ x: toX(168), y: ATTIC_M, z: toZ(96) }),
      }),
    }),
    Object.freeze({
      id: 'north_memorial_promenade',
      name: '北向纪念石阶步道',
      floor: 0,
      floorY: WALK_M,
      ceilingY: ATTIC_M,
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(20), y: WALK_M, z: toZ(24) }),
        max: Object.freeze({ x: toX(168), y: ATTIC_M, z: toZ(42) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'west_stele_viewing_bench', role: 'bench', floor: 0, x: toX(16), y: WALK_M, z: toZ(CZ) }),
    Object.freeze({ id: 'east_stele_viewing_bench', role: 'bench', floor: 0, x: toX(172), y: WALK_M, z: toZ(CZ) }),
  ]),
});

const PAL = Object.freeze({
  foundDark: 0x555d63,
  foundMid: 0x6e777e,
  foundLight: 0x899299,
  bluestoneA: 0x7b858e,
  bluestoneB: 0x919ba4,
  whiteStoneA: 0xe4e0d6,
  whiteStoneB: 0xd6d2c7,
  whiteStoneC: 0xc2beb2,
  stoneShadow: 0x9e9a8f,
  stoneBright: 0xeeeae0,
  slatePlaque: 0x3f474f,
  planterSoil: 0x564636,
  birchBark: 0xd9d2c5,
  birchBeam: 0x9e8260,
  birchDark: 0x70583c,
  ivyDark: 0x3b6143,
  ivyMid: 0x57825f,
  ivyLight: 0x6f9e73,
  blossomPink: 0xdf7d96,
  blossomLight: 0xecc2cf,
  blossomCream: 0xeee4d6,
  bronzeDark: 0x6e5226,
  bronzeMid: 0x9e7834,
  bronzeGold: 0xd4a84c,
  bronzeBright: 0xe8cc74,
  ironDark: 0x2f353b,
  lampWarm: 0xffd982,
  // Strictly <= 0xf0 per RGB channel for clothParts[]
  bannerSage: 0x5c8768,
  bannerRose: 0xd47490,
});

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function makeOrthoTone(base, plane = 'xy', courseH = 8, blockW = 16) {
  const lo = shiftHex(base, -10);
  const hi = shiftHex(base, 8);
  return (x, y, z) => {
    const course = Math.floor(y / courseH);
    const u = plane === 'xy' ? x : plane === 'zy' ? z : (x + z);
    const blk = Math.floor((u + (course % 2) * Math.floor(blockW * 0.5)) / blockW);
    const idx = ((blk * 3 + course) % 3 + 3) % 3;
    return idx === 0 ? lo : idx === 1 ? base : hi;
  };
}

const WHITE_XY = makeOrthoTone(PAL.whiteStoneA, 'xy', 8, 16);
const WHITE_LOWER_XY = makeOrthoTone(PAL.whiteStoneC, 'xy', 8, 16);
const WHITE_B_XY = makeOrthoTone(PAL.whiteStoneB, 'xy', 8, 16);
const FOUND_XZ = makeOrthoTone(PAL.foundMid, 'xz', 6, 14);
const FOUND_LIGHT_XZ = makeOrthoTone(PAL.foundLight, 'xz', 6, 14);

function setVox(g, x, y, z, color, mat = MAT_ASHLAR) {
  if (x < 0 || x >= DIM_X || y < 0 || y >= DIM_Y || z < 0 || z >= DIM_Z) return;
  g.set(x, y, z, color, mat);
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colorFn, mat = MAT_ASHLAR) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(DIM_X - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(DIM_Y - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(DIM_Z - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        const c = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
        g.set(x, y, z, c, mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(DIM_X - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(DIM_Y - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(DIM_Z - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => {
    if (col === 0) return;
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
  const strideY = g.dimX * g.dimZ;
  for (let y = 0; y < g.dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < g.dimZ; z += 1) {
      const zOff = yOff + z * g.dimX;
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.cells[zOff + x]) continue;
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

function stampCrossbarCollars(g, axis, outerVox, uCenter, rodY, widthVox, inwardDir = -1) {
  const halfU = Math.max(2, Math.floor(widthVox * 0.5) + 1);
  const collarUs = [-0.4, 0, 0.4].map((t) => Math.round(uCenter + t * widthVox));
  const innerVox = outerVox + inwardDir;
  if (axis === 'x') {
    fillBox(g, uCenter - halfU, rodY, Math.min(outerVox, innerVox), uCenter + halfU, rodY + 1, Math.max(outerVox, innerVox), PAL.bronzeDark, MAT_IRON);
    for (const cu of collarUs) {
      g.set(cu, rodY, outerVox, PAL.bronzeGold, MAT_BRASS);
    }
  } else {
    fillBox(g, Math.min(outerVox, innerVox), rodY, uCenter - halfU, Math.max(outerVox, innerVox), rodY + 1, uCenter + halfU, PAL.bronzeDark, MAT_IRON);
    for (const cu of collarUs) {
      g.set(outerVox, rodY, cu, PAL.bronzeGold, MAT_BRASS);
    }
  }
}

/**
 * 1. Solid subterranean stone foundation (minY = -1.0m) & stepped bluestone promenade terrace
 */
function buildFoundationAndTerrace(g) {
  fillBox(g, 16, 0, 22, 172, GRADE - 1, 98, (x, y, z) => {
    const isOuter = x <= 18 || x >= 170 || z <= 24 || z >= 96;
    if (!isOuter) return PAL.foundDark;
    return y % 4 === 0 ? PAL.foundDark : FOUND_XZ(x, y, z);
  }, MAT_STONE);

  fillBox(g, 18, 16, 24, 170, 17, 96, FOUND_LIGHT_XZ, MAT_STONE);
  fillBox(g, 20, 18, 28, 168, WALK_Y, 92, (x, y, z) => {
    if (y < WALK_Y) return WHITE_LOWER_XY(x, y, z);
    const isBorder = x <= 22 || x >= 166 || z <= 30 || z >= 90;
    if (isBorder) return PAL.stoneBright;
    const isCenterAxis = Math.abs(x - CX) <= 18;
    const tile = (Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0;
    return isCenterAxis
      ? (tile ? PAL.whiteStoneA : PAL.bluestoneB)
      : (tile ? PAL.bluestoneA : PAL.bluestoneB);
  }, MAT_ASHLAR);

  for (const dir of [-1, 1]) {
    const zBase = dir > 0 ? 93 : 27;
    for (let s = 0; s < 4; s += 1) {
      const z0 = zBase + dir * (s * 2);
      const z1 = zBase + dir * (s * 2 + 1);
      const topY = WALK_Y - 1 - s;
      fillBox(g, 26, 16, z0, 162, topY, z1, (x, y, z) =>
        (y === topY ? PAL.stoneBright : WHITE_B_XY(x, y, z)), MAT_ASHLAR);
    }
    for (const bx of [22, 166]) {
      const zEnd = dir > 0 ? 100 : 20;
      fillBox(g, bx - 3, 16, zBase, bx + 3, 25, zEnd, (x, y, z) =>
        (y === 25 ? PAL.stoneBright : WHITE_B_XY(x, y, z)), MAT_ASHLAR);
      fillBox(g, bx - 1, 26, zEnd - dir, bx + 1, 28, zEnd - dir, PAL.bronzeGold, MAT_BRASS);
    }
  }

  for (const dir of [-1, 1]) {
    const xBase = dir > 0 ? 169 : 19;
    for (let s = 0; s < 3; s += 1) {
      const x0 = xBase + dir * (s * 2);
      const x1 = xBase + dir * (s * 2 + 1);
      const topY = WALK_Y - 1 - s;
      fillBox(g, x0, 16, 40, x1, topY, 80, (x, y, z) =>
        (y === topY ? PAL.stoneBright : WHITE_B_XY(x, y, z)), MAT_ASHLAR);
    }
  }
}

/**
 * 2. Four-pier, three-arch white-stone triumphal monument with coffered vaults, pilasters & niches
 */
function buildTriumphalThreeArchBody(g) {
  const z0 = 42;
  const z1 = 78;

  fillBox(g, 20, 21, z0, 168, 92, z1, (x, y, z) => {
    const isBand = y === 26 || y === 64 || y === 65 || y === 90 || y === 91;
    if (isBand) return PAL.stoneBright;
    return y < 28 ? WHITE_LOWER_XY(x, y, z) : WHITE_XY(x, y, z);
  }, MAT_ASHLAR);

  // Carve Central Main Semicircular Arch Passage (x = 74..114, y = 21..86)
  clearBox(g, 74, 21, z0 - 2, 114, 66, z1 + 2);
  for (let dx = -20; dx <= 20; dx += 1) {
    const h = Math.round(Math.sqrt(Math.max(0, 400 - dx * dx)));
    clearBox(g, CX + dx, 66, z0 - 2, CX + dx, 66 + h, z1 + 2);
    for (let r = 1; r <= 4; r += 1) {
      const yArch = 66 + h + r;
      const col = r === 4 ? PAL.stoneBright : ((Math.abs(dx) + r) % 3 === 0 ? PAL.whiteStoneC : PAL.whiteStoneA);
      setVox(g, CX + dx, yArch, z1 + 1, col, MAT_ASHLAR);
      setVox(g, CX + dx, yArch, z1 + 2, col, MAT_ASHLAR);
      setVox(g, CX + dx, yArch, z0 - 1, col, MAT_ASHLAR);
      setVox(g, CX + dx, yArch, z0 - 2, col, MAT_ASHLAR);
    }
    if (Math.abs(dx) <= 17 && (Math.abs(dx) % 5 === 2 || Math.abs(dx) % 5 === 3)) {
      for (let z = z0 + 4; z <= z1 - 4; z += 7) {
        clearBox(g, CX + dx, 66 + h + 1, z, CX + dx, 66 + h + 2, z + 3);
      }
    }
  }
  for (const zf of [z1 + 2, z1 + 3, z0 - 2, z0 - 3]) {
    fillBox(g, CX - 3, 86, zf, CX + 3, 91, zf, PAL.bronzeGold, MAT_BRASS);
    fillBox(g, CX - 2, 87, zf, CX + 2, 90, zf, PAL.bronzeBright, MAT_BRASS);
  }

  // Carve West (x = 35..57) & East (x = 131..153) Symmetric Side Arch Passages (y = 21..66)
  for (const scx of [46, 142]) {
    clearBox(g, scx - 11, 21, z0 - 2, scx + 11, 55, z1 + 2);
    for (let dx = -11; dx <= 11; dx += 1) {
      const h = Math.round(Math.sqrt(Math.max(0, 121 - dx * dx)));
      clearBox(g, scx + dx, 55, z0 - 2, scx + dx, 55 + h, z1 + 2);
      for (let r = 1; r <= 3; r += 1) {
        const yArch = 55 + h + r;
        const col = r === 3 ? PAL.stoneBright : PAL.whiteStoneB;
        setVox(g, scx + dx, yArch, z1 + 1, col, MAT_ASHLAR);
        setVox(g, scx + dx, yArch, z1 + 2, col, MAT_ASHLAR);
        setVox(g, scx + dx, yArch, z0 - 1, col, MAT_ASHLAR);
        setVox(g, scx + dx, yArch, z0 - 2, col, MAT_ASHLAR);
      }
    }
    for (const zf of [z1 + 2, z0 - 2]) {
      fillBox(g, scx - 2, 66, zf, scx + 2, 70, zf, PAL.bronzeGold, MAT_BRASS);
    }
    for (const dir of [-1, 1]) {
      const zf = dir > 0 ? z1 : z0;
      clearBox(g, scx - 6, 74, zf - dir, scx + 6, 84, zf);
      fillBox(g, scx - 6, 74, zf - dir * 2, scx + 6, 84, zf - dir * 2, PAL.slatePlaque, MAT_STONE);
      fillBox(g, scx - 3, 76, zf - dir, scx + 3, 82, zf, PAL.bronzeGold, MAT_BRASS);
      fillBox(g, scx - 1, 78, zf, scx + 1, 80, zf + dir, PAL.bronzeBright, MAT_BRASS);
    }
  }

  // Four stepped stone piers with fluted pilasters & treaty inscription niches
  const pierCenters = [27, 66, 122, 161];
  const southPierFrame = semanticWallFrame(g, 'front', z1, MAT_ASHLAR);
  const northPierFrame = semanticWallFrame(g, 'rear', z0, MAT_ASHLAR);
  const pierStone = paint('ashlar', PAL.whiteStoneB);
  const pierTrim = paint('ashlar', PAL.stoneBright);
  for (const px of pierCenters) {
    steppedPier(southPierFrame, { center: px, base: 21, spring: 86, half: 2, stone: pierStone, trim: pierTrim });
    steppedPier(northPierFrame, { center: px, base: 21, spring: 86, half: 2, stone: pierStone, trim: pierTrim });
    for (const dir of [-1, 1]) {
      const zf = dir > 0 ? z1 : z0;
      fillBox(g, px - 7, 21, zf + dir, px + 7, 30, zf + dir * 4, (x, y, z) =>
        (y === 30 ? PAL.stoneBright : WHITE_B_XY(x, y, z)), MAT_ASHLAR);
      for (const side of [-5, 5]) {
        fillBox(g, px + side - 2, 31, zf + dir, px + side + 2, 86, zf + dir * 3, (x) =>
          (x === px + side ? PAL.stoneShadow : PAL.stoneBright), MAT_ASHLAR);
        fillBox(g, px + side - 3, 86, zf + dir, px + side + 3, 90, zf + dir * 4, PAL.stoneBright, MAT_ASHLAR);
        fillBox(g, px + side - 2, 85, zf + dir * 3, px + side + 2, 85, zf + dir * 3, PAL.bronzeGold, MAT_BRASS);
      }
      clearBox(g, px - 3, 38, zf - dir * 2, px + 3, 62, zf + dir);
      fillBox(g, px - 3, 38, zf - dir * 3, px + 3, 62, zf - dir * 3, PAL.slatePlaque, MAT_STONE);
      fillBox(g, px - 2, 42, zf - dir * 2, px + 2, 43, zf - dir * 2, PAL.bronzeGold, MAT_BRASS);
      fillBox(g, px - 2, 48, zf - dir * 2, px + 2, 49, zf - dir * 2, PAL.bronzeGold, MAT_BRASS);
      fillBox(g, px - 2, 54, zf - dir * 2, px + 2, 55, zf - dir * 2, PAL.bronzeBright, MAT_BRASS);
      fillBox(g, px - 4, 36, zf, px + 4, 37, zf + dir * 3, PAL.stoneBright, MAT_ASHLAR);
      fillBox(g, px - 4, 63, zf, px + 4, 65, zf + dir * 3, PAL.stoneBright, MAT_ASHLAR);
    }
  }

  // East & West End Facades: sculpted memorial steles, pilasters, benches & birch floral trellises
  for (const dir of [-1, 1]) {
    const xf = dir > 0 ? 168 : 20;
    fillBox(g, xf + dir, 21, 38, xf + dir * 4, 28, 82, (x, y, z) =>
      (y === 28 ? PAL.stoneBright : WHITE_B_XY(x, y, z)), MAT_ASHLAR);
    for (const pz of [44, 76]) {
      fillBox(g, xf + dir, 29, pz - 3, xf + dir * 3, 88, pz + 3, (x, y, z) =>
        (z === pz ? PAL.stoneShadow : PAL.stoneBright), MAT_ASHLAR);
      fillBox(g, xf + dir, 88, pz - 4, xf + dir * 4, 91, pz + 4, PAL.stoneBright, MAT_ASHLAR);
      fillBox(g, xf + dir * 3, 86, pz - 3, xf + dir * 3, 86, pz + 3, PAL.bronzeGold, MAT_BRASS);
    }
    clearBox(g, xf - dir * 2, 34, 52, xf + dir, 74, 68);
    fillBox(g, xf - dir * 3, 34, 52, xf - dir * 3, 74, 68, PAL.slatePlaque, MAT_STONE);
    fillBox(g, xf - dir * 2, 60, 56, xf - dir, 68, 64, PAL.bronzeGold, MAT_BRASS);
    fillBox(g, xf - dir, 62, 58, xf, 66, 62, PAL.bronzeBright, MAT_BRASS);
    for (const ry of [40, 46, 52]) {
      fillBox(g, xf - dir * 2, ry, 54, xf - dir * 2, ry + 1, 66, PAL.bronzeMid, MAT_BRASS);
    }
    fillBox(g, xf + dir, 75, 50, xf + dir * 4, 77, 70, PAL.stoneBright, MAT_ASHLAR);
    fillBox(g, xf + dir, 78, 54, xf + dir * 3, 80, 66, PAL.whiteStoneA, MAT_ASHLAR);
    for (const tz of [38, 48, 60, 72, 82]) {
      fillBox(g, xf + dir, 90, tz - 1, xf + dir * 6, 92, tz + 1, PAL.birchBeam, MAT_TIMBER);
    }
    fillBox(g, xf + dir * 4, 88, 36, xf + dir * 5, 93, 84, PAL.birchDark, MAT_TIMBER);
  }

  // Grand Dentil Entablature & Attic Treaty Story (y = 92..116)
  fillBox(g, 16, 94, 36, 172, 97, 84, PAL.stoneBright, MAT_ASHLAR);
  for (let x = 18; x <= 170; x += 4) {
    fillBox(g, x, 92, 38, x + 1, 93, 82, PAL.whiteStoneB, MAT_ASHLAR);
  }
  for (let z = 38; z <= 82; z += 4) {
    fillBox(g, 18, 92, z, 170, 93, z + 1, PAL.whiteStoneB, MAT_ASHLAR);
  }

  fillBox(g, 22, 98, 40, 166, 112, 80, WHITE_XY, MAT_ASHLAR);
  for (const dir of [-1, 1]) {
    const zf = dir > 0 ? 80 : 40;
    clearBox(g, 70, 100, zf - dir, 118, 110, zf);
    fillBox(g, 70, 100, zf - dir * 2, 118, 110, zf - dir * 2, PAL.slatePlaque, MAT_STONE);
    fillBox(g, 69, 99, zf, 119, 100, zf + dir, PAL.bronzeGold, MAT_BRASS);
    fillBox(g, 69, 110, zf, 119, 111, zf + dir, PAL.bronzeGold, MAT_BRASS);
    fillBox(g, 69, 100, zf, 70, 110, zf + dir, PAL.bronzeGold, MAT_BRASS);
    fillBox(g, 118, 100, zf, 119, 110, zf + dir, PAL.bronzeGold, MAT_BRASS);
    for (let lx = 74; lx <= 114; lx += 6) {
      fillBox(g, lx, 103, zf - dir, lx + 3, 104, zf - dir, PAL.bronzeBright, MAT_BRASS);
      fillBox(g, lx + 1, 106, zf - dir, lx + 4, 107, zf - dir, PAL.bronzeBright, MAT_BRASS);
    }
    for (const px of pierCenters) {
      fillBox(g, px - 5, 98, zf, px + 5, 112, zf + dir * 2, PAL.stoneBright, MAT_ASHLAR);
    }
  }
  fillBox(g, 18, 113, 36, 170, 116, 84, PAL.stoneBright, MAT_ASHLAR);
}

/**
 * 3. White-birch floral arbor pergola, climbing ivy & blossoms, and gilded-bronze peace crest crown
 */
function buildBirchFloralArborAndCrown(g) {
  const pergolaColsX = [26, 46, 66, 122, 142, 162];
  for (const px of pergolaColsX) {
    for (const pz of [42, 78]) {
      fillBox(g, px - 2, 117, pz - 2, px + 2, 120, pz + 2, PAL.stoneBright, MAT_ASHLAR);
      fillBox(g, px - 1, 121, pz - 1, px + 1, 136, pz + 1, (x, y) =>
        (y % 5 === 0 ? PAL.birchDark : PAL.birchBark), MAT_TIMBER);
    }
    fillBox(g, px - 1, 136, 34, px + 1, 138, 86, PAL.birchBeam, MAT_TIMBER);
    setVox(g, px, 139, 34, PAL.birchDark, MAT_TIMBER);
    setVox(g, px, 139, 86, PAL.birchDark, MAT_TIMBER);
  }
  for (const [xa, xb] of [[22, 70], [118, 166]]) {
    for (const pz of [38, 48, 60, 72, 82]) {
      fillBox(g, xa, 139, pz - 1, xb, 140, pz + 1, PAL.birchDark, MAT_TIMBER);
    }
  }

  const paintFoliageCluster = (cx, cy, cz, rx, ry, rz) => {
    for (let dy = -ry; dy <= ry; dy += 1) {
      for (let dz = -rz; dz <= rz; dz += 1) {
        for (let dx = -rx; dx <= rx; dx += 1) {
          const d = (dx * dx) / (rx * rx + 0.1) + (dy * dy) / (ry * ry + 0.1) + (dz * dz) / (rz * rz + 0.1);
          if (d > 1.05) continue;
          const h = hash3(cx + dx, cy + dy, cz + dz);
          if (d > 0.72 && h < 0.35) continue;
          const col = h > 0.82
            ? PAL.blossomPink
            : h > 0.74
              ? PAL.blossomLight
              : h > 0.68
                ? PAL.blossomCream
                : h > 0.38
                  ? PAL.ivyMid
                  : h > 0.16
                    ? PAL.ivyLight
                    : PAL.ivyDark;
          setVox(g, cx + dx, cy + dy, cz + dz, col, MAT_FOLIAGE);
        }
      }
    }
  };

  for (const gx of [28, 40, 52, 64, 124, 136, 148, 160]) {
    paintFoliageCluster(gx, 141, 40, 7, 3, 5);
    paintFoliageCluster(gx, 141, 80, 7, 3, 5);
    paintFoliageCluster(gx, 142, 60, 6, 3, 9);
  }
  for (const vx of [24, 58, 130, 164]) {
    for (const vz of [36, 84]) {
      paintFoliageCluster(vx, 133, vz, 4, 6, 3);
      paintFoliageCluster(vx, 122, vz, 3, 5, 2);
    }
  }
  // Side End-Facade floral trellis garlands & dry soil garden planters
  for (const ex of [16, 172]) {
    for (const ez of [42, 54, 66, 78]) {
      paintFoliageCluster(ex, 94, ez, 3, 4, 6);
    }
    for (const pz of [34, 86]) {
      fillBox(g, ex - 3, 18, pz - 4, ex + 3, 25, pz + 4, PAL.whiteStoneB, MAT_ASHLAR);
      fillBox(g, ex - 3, 25, pz - 4, ex + 3, 26, pz + 4, PAL.stoneBright, MAT_ASHLAR);
      fillBox(g, ex - 2, 25, pz - 3, ex + 2, 26, pz + 3, PAL.planterSoil, MAT_SOIL);
      paintFoliageCluster(ex, 29, pz, 4, 4, 4);
    }
  }

  // Central Stepped Memorial Pediment & Gilded-Bronze Peace Crest Crown
  fillBox(g, 72, 117, 46, 116, 126, 74, (x, y, z) =>
    (y === 126 ? PAL.stoneBright : WHITE_XY(x, y, z)), MAT_ASHLAR);
  fillBox(g, 76, 127, 48, 112, 134, 72, (x, y, z) =>
    (y === 134 ? PAL.stoneBright : WHITE_B_XY(x, y, z)), MAT_ASHLAR);
  for (let y = 135; y <= 159; y += 1) {
    for (let dx = -12; dx <= 12; dx += 1) {
      const dist = Math.hypot(dx, y - 147);
      if (dist >= 8.2 && dist <= 11.8) {
        fillBox(g, CX + dx, y, 57, CX + dx, y, 63, () =>
          (Math.abs(dist - 10) < 1.1 ? PAL.bronzeBright : PAL.bronzeGold), MAT_BRASS);
      }
      if (dist < 8.2 && (Math.abs(dx) <= 1 || Math.abs(y - 147) <= 1 || Math.abs(Math.abs(dx) - Math.abs(y - 147)) <= 1)) {
        fillBox(g, CX + dx, y, 59, CX + dx, y, 61, PAL.bronzeBright, MAT_BRASS);
      }
    }
  }
  fillBox(g, CX - 2, 145, 58, CX + 2, 149, 62, PAL.lampWarm, MAT_LAMP);
  fillBox(g, CX - 2, 160, 58, CX + 2, 163, 62, PAL.bronzeGold, MAT_BRASS);
  fillBox(g, CX - 1, 164, 59, CX + 1, 168, 61, PAL.bronzeBright, MAT_BRASS);
}

/**
 * 4. Ten bronze glass lanterns (`glassRaw`) & eight festive concord banners (`clothRaw`)
 */
function buildLanternsAndBanners(g, glassRaw, clothRaw) {
  // 8 bronze pier bracket lanterns (4 South + 4 North)
  const pierXs = [27, 66, 122, 161];
  for (const px of pierXs) {
    for (const dir of [-1, 1]) {
      const lz = dir > 0 ? 84 : 36;
      fillBox(g, px, 66, dir > 0 ? 80 : 36, px, 67, dir > 0 ? 84 : 40, PAL.bronzeDark, MAT_IRON);
      fillBox(g, px - 1, 65, lz - 1, px + 1, 65, lz + 1, PAL.bronzeGold, MAT_BRASS);
      fillBox(g, px - 1, 58, lz - 1, px + 1, 58, lz + 1, PAL.bronzeDark, MAT_IRON);
      fillBox(g, px, 60, lz, px, 63, lz, PAL.lampWarm, MAT_LAMP);
      glassRaw.push(
        { gx: px + 0.5, gy: 61.5, gz: lz + 0.5 + 1.6, rot: [0, 0, 0], size: [r4(2.6 * VS), r4(4.4 * VS)], tint: 0xffefc2 },
        { gx: px + 0.5, gy: 61.5, gz: lz + 0.5 - 1.6, rot: [0, Math.PI, 0], size: [r4(2.6 * VS), r4(4.4 * VS)], tint: 0xffefc2 },
      );
    }
  }

  // Two bronze pedestal lanterns flanking West & East memorial steles (slim central lamp core so side glass panes sit in open air)
  for (const ex of [15, 173]) {
    fillBox(g, ex - 1, 21, CZ - 1, ex + 1, 48, CZ + 1, PAL.bronzeDark, MAT_METAL);
    fillBox(g, ex - 2, 48, CZ - 2, ex + 2, 49, CZ + 2, PAL.bronzeGold, MAT_BRASS);
    fillBox(g, ex, 50, CZ - 1, ex, 56, CZ + 1, PAL.lampWarm, MAT_LAMP);
    fillBox(g, ex - 2, 57, CZ - 2, ex + 2, 58, CZ + 2, PAL.bronzeBright, MAT_BRASS);
    glassRaw.push(
      { gx: ex + 0.5 + 1.6, gy: 53.5, gz: CZ + 0.5, rot: [0, Math.PI * 0.5, 0], size: [r4(3.2 * VS), r4(5.4 * VS)], tint: 0xffefc2 },
      { gx: ex + 0.5 - 1.6, gy: 53.5, gz: CZ + 0.5, rot: [0, -Math.PI * 0.5, 0], size: [r4(3.2 * VS), r4(5.4 * VS)], tint: 0xffefc2 },
    );
  }

  // Eight festive concord silk banners anchored on bronze crossbars with 1x1x1 brass pin rings (0.00 vox pin gap)
  const atticBanners = [
    { x: 46, outerZ: 85, inwardDir: -1, rotY: 0, tint: PAL.bannerSage },
    { x: 142, outerZ: 85, inwardDir: -1, rotY: 0, tint: PAL.bannerRose },
    { x: 46, outerZ: 35, inwardDir: 1, rotY: Math.PI, tint: PAL.bannerRose },
    { x: 142, outerZ: 35, inwardDir: 1, rotY: Math.PI, tint: PAL.bannerSage },
  ];
  for (const ab of atticBanners) {
    const wVox = 10;
    const hVox = 15;
    const rodY = 113;
    stampCrossbarCollars(g, 'x', ab.outerZ, ab.x, rodY, wVox, ab.inwardDir);
    clothRaw.push({
      gx: ab.x + 0.5,
      gy: rodY + 0.5 - hVox * 0.5,
      gz: ab.outerZ + 0.5,
      rot: [0, ab.rotY, 0],
      size: [r4(wVox * VS), r4(hVox * VS)],
      tint: ab.tint,
      pin: 'top',
      kind: 'bunting',
      amplitude: 0.055,
    });
  }

  // 2 pediment flank pennants on South central stepped pediment (y = 117..125, anchored to pediment cornice z = 75)
  for (const [px, tint] of [[78, PAL.bannerRose], [110, PAL.bannerSage]]) {
    const wVox = 8;
    const hVox = 9;
    const rodY = 125;
    stampCrossbarCollars(g, 'x', 75, px, rodY, wVox, -1);
    clothRaw.push({
      gx: px + 0.5,
      gy: rodY + 0.5 - hVox * 0.5,
      gz: 75.5,
      rot: [0, 0, 0],
      size: [r4(wVox * VS), r4(hVox * VS)],
      tint,
      pin: 'top',
      kind: 'bunting',
      amplitude: 0.05,
    });
  }

  // 2 East & West attic cornice concord banners (hanging cleanly over y = 98..113 above lower cornice)
  for (const eb of [
    { outerX: 17, inwardDir: 1, rotY: -Math.PI * 0.5, tint: PAL.bannerSage },
    { outerX: 171, inwardDir: -1, rotY: Math.PI * 0.5, tint: PAL.bannerRose },
  ]) {
    const wVox = 10;
    const hVox = 15;
    const rodY = 113;
    stampCrossbarCollars(g, 'z', eb.outerX, CZ, rodY, wVox, eb.inwardDir);
    clothRaw.push({
      gx: eb.outerX + 0.5,
      gy: rodY + 0.5 - hVox * 0.5,
      gz: CZ + 0.5,
      rot: [0, eb.rotY, 0],
      size: [r4(wVox * VS), r4(hVox * VS)],
      tint: eb.tint,
      pin: 'top',
      kind: 'bunting',
      amplitude: 0.055,
    });
  }
}

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const effectiveCtx = (typeof idArg === 'object' && idArg !== null)
    ? { ...idArg, lodLevel: idArg.lodLevel ?? idArg.lod ?? 0 }
    : { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const resolvedId = typeof idArg === 'string' ? idArg : entryId;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassRaw = [];
  const clothRaw = [];

  buildFoundationAndTerrace(g);
  buildTriumphalThreeArchBody(g);
  buildBirchFloralArborAndCrown(g);
  buildLanternsAndBanners(g, glassRaw, clothRaw);

  // Post-sculpt occupied bounds for exact 0.00-vox alignment
  const occ = measureOccupiedBounds(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = Object.freeze(
    glassRaw.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xffefc2,
      }),
    ),
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        kind: cp.kind ?? 'bunting',
        amplitude: cp.amplitude ?? 0.055,
        phase: +(idx * 0.63).toFixed(2),
      }),
    ),
  );

  const h = finish(resolvedId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
  });

  // Shift vertex buffers once by ORIGIN_Y (slope-ready plinth minY = -1.00m)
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
  const shiftedBounds = {
    min: { x: h.bounds.min.x, y: ORIGIN_Y, z: h.bounds.min.z },
    max: { x: h.bounds.max.x, y: r4(h.bounds.max.y + ORIGIN_Y), z: h.bounds.max.z },
  };
  h.groundOffsetY = 0;
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;

  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.roomKit = roomKit;
  h.atomicSpec = atomicSpec;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.kineticParts = kineticParts;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = 'shell';
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [10.25, 9.625, 5.125], options: ['plan_primary', 'plan_alt'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0, 0], yaw: 0, sizeM: [2, 2, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'civic',
      rooms: [{ roomId: 'main_zone', floorId: 0, kind: 'shell', x: 0, z: 0, hx: 4.1, hz: 2.05, floorY: 0, ceiling: 8.1813 }],
      connectors: [],
      targets: [{ id: 'primary_focus', kind: 'room', at: [0, 0, 0] }],
      parts: [{ id: 'finish_trim', roomId: 'main_zone' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'civic',
      rooms: [
        { roomId: 'main_zone', floorId: 0, kind: 'shell', x: -1.8665, z: 0, hx: 2.2335, hz: 2.05, floorY: 0, ceiling: 8.1813 },
        { roomId: 'main_zone_alcove', floorId: 0, floorY: 0, ceiling: 8.1813, kind: 'alcove', x: 2.3585, z: 0, hx: 1.7415, hz: 2.05 },
      ],
      connectors: [{ id: 'door_alt_main_zone_alcove', kind: 'doorway', from: 'main_zone', to: 'main_zone_alcove', points: [[-0.5264, 0, 0], [1.3136, 0, 0]] }],
      targets: [
        { id: 'primary_focus', kind: 'room', at: [-1.8665, 0, 0] },
        { id: 'main_zone_alcove_target', kind: 'room', at: [2.3585, 0, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'main_zone' }],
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.kineticParts = kineticParts;
    if (handle.object3D && typeof handle.object3D === 'object') {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
  }
  return handle;
}

export const buildVisual = build;

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_peace_arch_south_entry',
    role: 'pass_triumphal_arch',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 2.35 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 1.125 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: -2.35 }) }),
  }),
  Object.freeze({
    id: 'sock_peace_arch_treaty_stele',
    role: 'inspect_peace_treaty_stele',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.8, y: 0.25, z: 0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.1, y: 0.25, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.2, y: 0.25, z: 0 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([10.25, 5.0625]),
  heightM: 10.5625,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'peace_arch_central_portal',
      kind: 'door',
      socket: 'sock_peace_arch_south_entry',
      at: Object.freeze([0, 0.25, 1.125]),
    }),
    Object.freeze({
      id: 'peace_arch_memorial_stele',
      kind: 'station',
      domain: 'monument',
      socket: 'sock_peace_arch_treaty_stele',
      at: Object.freeze([-1.1, 0.25, 0]),
    }),
  ]),
});

export default Object.freeze({
  id,
  entryId,
  ASSET_ID,
  ASSET_META,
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
  build,
  buildVisual,
});
