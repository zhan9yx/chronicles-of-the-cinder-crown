/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la16_garland_ribbon_belltower.js
 * Unified Single Gold Version (Batch L2-Arch #36) — Capital Civic Festival Landmark:
 * `c9_blp_garland_ribbon_belltower` (花环绸带钟楼 / Garland Ribbon Belltower).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero undeclared material keys (100% canonical semantic keys:
 *   `ashlar`, `stone`, `timber`, `glaze`, `foliage`, `brass`, `iron`, `forged_metal`, `emissive_lamp`).
 * - Deep grounded slope-ready limestone plinth (`minY = -1.00m`, single-shift `handle.bounds` guard)
 *   with four-way ceremonial approach steps and four bronze corner welcome fire-braziers.
 * - Ground-floor four-way passable festival archway arcade (`2.125m x 3.00m` clear arches),
 *   middle bellringer chamber with orthogonal limestone ashlar courses, ivy-and-blossom festoons,
 *   and 12 zero-occlusion recessed arched stained-glass windows (`+0.5` center offset, glass strictly
 *   below arch spring, separated outer gilded mullions).
 * - Open 3F colonnade belfry housing a true separable kinetic swinging cast-bronze festival bell
 *   (`festival_swinging_bell`, `mode: 'oscillate'`, exact dual-target parity) beneath a steep
 *   glazed royal-blue pyramidal spire with gilded hip ribs and finial.
 * - Eight zero-floating/zero-shifted festive jubilee banners & corner streamers (`0.00` vox pin gap
 *   via brass collars at `t = -0.4, 0, +0.4`, all `clothParts[].tint` RGB channels strictly <= `0xf0`).
 * - Full frozen 10-field `frontageSpec` exposed on all 5 required sites (not on `atomicSpec`).
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_blp_garland_ribbon_belltower';
export const entryId = id;
export const ASSET_ID = entryId;

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid limestone foundation skirt -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_ASHLAR = 'ashlar';
const MAT_STONE = 'stone';
const MAT_TIMBER = 'timber';
const MAT_GLAZE = 'glaze';
const MAT_FOLIAGE = 'foliage';
const MAT_BRASS = 'brass';
const MAT_IRON = 'iron';
const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const BELL_NODE = 'festival_swinging_bell';

const DIM_X = 164;
const DIM_Y = 248;
const DIM_Z = 164;

const MID = 82;

const PLAN_A = 32;
const PLAN_B = 132;
const PLAN_C = 32;
const PLAN_D = 132;

const FLOOR2_Y = 78; // +3.875m bellringer chamber floor
const FLOOR3_Y = 134; // +7.375m open belfry deck
const EAVE_Y = 186; // +10.625m spire eave cornice
const SPIRE_TOP_Y = 242; // +14.125m finial peak

const r4 = (n) => Number(n.toFixed(4));

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID,
  grade: GRADE,
  plate: EAVE_Y,
  voxelSizeMeters: VS,
});

function toLocalX(gx) {
  return r4((gx - DIM_X * 0.5) * VS);
}
function toLocalY(gy) {
  return r4((gy - GRADE) * VS);
}
function toLocalZ(gz) {
  return r4((gz - DIM_Z * 0.5) * VS);
}

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 8.0625,
  depthM: 8.0625,
  storeyHeightsM: Object.freeze([3.875, 3.5, 3.25]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.0,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'four_way_festival_archway_and_garland_facade',
      planeCoordM: 4.0313,
      normal: Object.freeze([0, 0, 1]),
      spanM: 8.0625,
      flushFace: false,
      cornerType: 'stepped_limestone_brazier_pier',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'four_way_festival_archway_and_garland_facade',
      planeCoordM: -4.0313,
      normal: Object.freeze([0, 0, -1]),
      spanM: 8.0625,
      flushFace: false,
      cornerType: 'stepped_limestone_brazier_pier',
    }),
    Object.freeze({
      side: 'left',
      kind: 'four_way_festival_archway_and_garland_facade',
      planeCoordM: -4.0313,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.0625,
      flushFace: false,
      cornerType: 'stepped_limestone_brazier_pier',
    }),
    Object.freeze({
      side: 'right',
      kind: 'four_way_festival_archway_and_garland_facade',
      planeCoordM: 4.0313,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.0625,
      flushFace: false,
      cornerType: 'stepped_limestone_brazier_pier',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'arcade_jubilee_podium',
      portId: 'bellrope_chime_port',
      role: 'four_way_festival_arcade_crossing',
      at: Object.freeze([0, 0, 3.125]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(34 * VS),
      clearHeightM: r4(48 * VS),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_garland_ribbon_belltower',
      minX: -4.0313,
      maxX: 4.0313,
      minZ: -4.0313,
      maxZ: 4.0313,
      baseY: ORIGIN_Y,
      topY: 0,
      profile: 'stepped_white_limestone_plaza_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'limestone_belltower_shaft_and_arches',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_morningstar_limestone_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0, 10.625]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'glazed_royal_blue_spire_tiles',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_glazed_cobalt_spire',
      semanticMaterial: MAT_GLAZE,
      yRangeM: Object.freeze([10.625, 14.1875]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_brazier_sw',
      kind: 'corner_bronze_welcome_brazier',
      at: Object.freeze([toLocalX(24), toLocalY(GRADE + 22), toLocalZ(140)]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 1.5,
    }),
    Object.freeze({
      id: 'fix_brazier_se',
      kind: 'corner_bronze_welcome_brazier',
      at: Object.freeze([toLocalX(140), toLocalY(GRADE + 22), toLocalZ(140)]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 1.5,
    }),
    Object.freeze({
      id: 'fix_belfry_jubilee_bell',
      kind: 'swinging_cast_bronze_bell',
      at: Object.freeze([0, toLocalY(175), 0]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 8.5,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '花环绸带钟楼',
  nameZh: '花环绸带钟楼',
  nameEn: 'Garland and Ribbon Festival Belltower',
  polityId: 'kingdom_morningstar',
  buildingRole: 'festival_belltower',
  throughPassage: true,
  stories: 3,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  floor2Y: FLOOR2_Y,
  floor3Y: FLOOR3_Y,
  plate: EAVE_Y,
  spireTopY: SPIRE_TOP_Y,
  minY: ORIGIN_Y,
  doorW: 34 / 16,
  doorH: 48 / 16,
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

export const kineticParts = Object.freeze([
  Object.freeze({
    node: BELL_NODE,
    mode: 'oscillate',
    axis: 'x',
    amplitude: 0.22,
    speed: 0.9,
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'festival_bellrope_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 4.125, z: 1.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 4.125, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 4.125, z: 1.0 }) }),
  }),
  Object.freeze({
    id: 'arcade_jubilee_podium',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.25 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.25 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'bellrope_chime_port',
      kind: 'station',
      domain: 'festival_chime',
      socket: 'festival_bellrope_station',
      at: Object.freeze([0, 4.125, 0]),
    }),
  ]),
});

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function makeOrthoAshlar(hex, plane, courseH = 10, blockW = 20) {
  const lo = shiftHex(hex, -12);
  const hi = shiftHex(hex, 10);
  return (x, y, z) => {
    const course = Math.floor(y / courseH);
    const u = plane === 'xy' ? x : plane === 'zy' ? z : (x + z);
    const blk = Math.floor((u + (course % 2) * Math.floor(blockW * 0.5)) / blockW);
    const idx = ((blk * 3 + course) % 3 + 3) % 3;
    return idx === 0 ? lo : idx === 1 ? hex : hi;
  };
}

function makeSpireTile(baseHex, altHex) {
  const dark = shadeColorHex(altHex, 0.9);
  return (x, y, z) => {
    const course = Math.floor(y / 8);
    const u = Math.floor((x + z) / 14);
    if (course % 3 === 0) return (u & 1) ? altHex : dark;
    return (u & 1) ? baseHex : altHex;
  };
}

function makeMaterials() {
  return {
    plinthStoneXZ: makeOrthoAshlar(0x888174, 'xz', 8, 18),
    limestoneXY: makeOrthoAshlar(0xd6cfc0, 'xy', 10, 20),
    limestoneZY: makeOrthoAshlar(0xd6cfc0, 'zy', 10, 20),
    limestoneFlat: 0xd4cdc0,
    limestoneTrim: 0xe6e0d2,
    stoneFloor: makeOrthoAshlar(0xb2aa9b, 'xz', 8, 16),
    roofBlue: makeSpireTile(0x344e6c, 0x263b54),
    timberOak: 0x5c3e26,
    timberWarm: 0x785234,
    bronzeBell: paint('metal', 0xc99c42),
    bronzeDark: paint('metal', 0x99732c),
    goldTrim: paint('metal', 0xdfb24c),
    goldFlat: 0xd9ac48,
    ironDark: 0x32363e,
    ivyGreen: 0x44783c,
    ivyDark: 0x34612e,
    blossomPink: 0xde7488,
    blossomGold: 0xebc252,
    brazierGlow: 0xffb648,
    brazierCore: 0xffdc7a,
    // Strictly <= 0xf0 per RGB channel for clothParts[]
    ribbonBlue: 0x2d4e78,
    ribbonGold: 0xdfb24c,
    ribbonRose: 0xb83846,
  };
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colFn, mat = MAT_ASHLAR) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
  for (let y = iy0; y <= iy1; y += 1) {
    for (let z = iz0; z <= iz1; z += 1) {
      for (let x = ix0; x <= ix1; x += 1) {
        const c = typeof colFn === 'function' ? colFn(x, y, z) : colFn;
        g.set(x, y, z, c, mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
  for (let y = iy0; y <= iy1; y += 1) {
    for (let z = iz0; z <= iz1; z += 1) {
      for (let x = ix0; x <= ix1; x += 1) {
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

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / g._strideY);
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
  };
}

function stampCrossbarCollars(g, axis, outerVox, uCenter, rodY, widthVox, m, inwardDir = -1) {
  const halfU = Math.max(2, Math.floor(widthVox * 0.5) + 1);
  const collarUs = [-0.4, 0, 0.4].map((t) => Math.round(uCenter + t * widthVox));
  const innerVox = outerVox + inwardDir;
  if (axis === 'x') {
    fillBox(g, uCenter - halfU, rodY, Math.min(outerVox, innerVox), uCenter + halfU, rodY + 1, Math.max(outerVox, innerVox), m.ironDark, MAT_IRON);
    for (const cu of collarUs) {
      g.set(cu, rodY, outerVox, m.goldFlat, MAT_BRASS);
    }
  } else {
    fillBox(g, Math.min(outerVox, innerVox), rodY, uCenter - halfU, Math.max(outerVox, innerVox), rodY + 1, uCenter + halfU, m.ironDark, MAT_IRON);
    for (const cu of collarUs) {
      g.set(outerVox, rodY, cu, m.goldFlat, MAT_BRASS);
    }
  }
}

/* ============================================================================
 * 1. Stepped White-Limestone Plinth, Approach Steps & Corner Welcome Braziers
 * ========================================================================== */

function buildSteppedPlinthAndBraziers(g, m) {
  fillBox(g, 18, 0, 18, 146, 10, 146, m.plinthStoneXZ, MAT_STONE);
  fillBox(g, 22, 11, 22, 142, 14, 142, m.plinthStoneXZ, MAT_ASHLAR);
  fillBox(g, 26, 15, 26, 138, GRADE, 138, m.stoneFloor, MAT_ASHLAR);

  for (const [x0, z0, x1, z1] of [
    [MID - 22, 138, MID + 22, 146],
    [MID - 22, 18, MID + 22, 26],
    [18, MID - 22, 26, MID + 22],
    [138, MID - 22, 146, MID + 22],
  ]) {
    fillBox(g, x0, 11, z0, x1, 13, z1, m.limestoneTrim, MAT_ASHLAR);
  }

  for (const [bx, bz] of [[24, 24], [140, 24], [24, 140], [140, 140]]) {
    fillBox(g, bx - 5, 11, bz - 5, bx + 5, GRADE + 10, bz + 5, m.limestoneXY, MAT_ASHLAR);
    fillBox(g, bx - 6, GRADE + 11, bz - 6, bx + 6, GRADE + 13, bz + 6, m.limestoneTrim, MAT_ASHLAR);
    fillBox(g, bx - 4, GRADE + 14, bz - 4, bx + 4, GRADE + 20, bz + 4, m.bronzeDark, MAT_BRASS);
    fillBox(g, bx - 5, GRADE + 18, bz - 5, bx + 5, GRADE + 20, bz + 5, m.goldTrim, MAT_BRASS);
    fillBox(g, bx - 3, GRADE + 21, bz - 3, bx + 3, GRADE + 25, bz + 3, m.brazierGlow, MAT_LAMP);
    fillBox(g, bx - 1, GRADE + 26, bz - 1, bx + 1, GRADE + 27, bz + 1, m.brazierCore, MAT_LAMP);
  }
}

/* ============================================================================
 * 2. 1F Four-Way Passable Festival Archway Arcade & 2F Garland Chamber
 * ========================================================================== */

function stampGarlandFestoonZ(g, m, u0, u1, baseY, zFace, dir) {
  const span = u1 - u0;
  for (let u = u0; u <= u1; u += 1) {
    const t = (u - u0) / Math.max(1, span);
    const sag = Math.round(Math.sin(t * Math.PI) * 6);
    const gy = baseY - sag;
    const isBlossom = (u - u0) % 7 === 0;
    const col = isBlossom ? (u % 14 === 0 ? m.blossomPink : m.blossomGold) : ((u & 1) ? m.ivyGreen : m.ivyDark);
    fillBox(g, u, gy - 1, zFace + dir * 1, u, gy + 1, zFace + dir * 2, col, MAT_FOLIAGE);
  }
}

function stampGarlandFestoonX(g, m, u0, u1, baseY, xFace, dir) {
  const span = u1 - u0;
  for (let u = u0; u <= u1; u += 1) {
    const t = (u - u0) / Math.max(1, span);
    const sag = Math.round(Math.sin(t * Math.PI) * 6);
    const gy = baseY - sag;
    const isBlossom = (u - u0) % 7 === 0;
    const col = isBlossom ? (u % 14 === 0 ? m.blossomPink : m.blossomGold) : ((u & 1) ? m.ivyGreen : m.ivyDark);
    fillBox(g, xFace + dir * 1, gy - 1, u, xFace + dir * 2, gy + 1, u, col, MAT_FOLIAGE);
  }
}

function buildLowerAndMiddleTiers(g, m, glassRaw, clothRaw) {
  const wallT = 6;

  // --- TIER 1: 1F Four-Way Passable Archway Arcade ---
  fillBox(g, PLAN_A, GRADE, PLAN_C, PLAN_B, FLOOR2_Y, PLAN_C + wallT - 1, m.limestoneXY, MAT_ASHLAR);
  fillBox(g, PLAN_A, GRADE, PLAN_D - wallT + 1, PLAN_B, FLOOR2_Y, PLAN_D, m.limestoneXY, MAT_ASHLAR);
  fillBox(g, PLAN_A, GRADE, PLAN_C + wallT, PLAN_A + wallT - 1, FLOOR2_Y, PLAN_D - wallT, m.limestoneZY, MAT_ASHLAR);
  fillBox(g, PLAN_B - wallT + 1, GRADE, PLAN_C + wallT, PLAN_B, FLOOR2_Y, PLAN_D - wallT, m.limestoneZY, MAT_ASHLAR);

  const archHalf = 17;
  const springY = GRADE + 31;
  for (const [z0, z1] of [[PLAN_C - 2, PLAN_C + wallT + 2], [PLAN_D - wallT - 2, PLAN_D + 2]]) {
    clearBox(g, MID - archHalf, GRADE + 1, z0, MID + archHalf, springY, z1);
    for (let dy = 1; dy <= archHalf; dy += 1) {
      const dxMax = Math.floor(Math.sqrt(Math.max(0, archHalf * archHalf - dy * dy)));
      clearBox(g, MID - dxMax, springY + dy, z0, MID + dxMax, springY + dy, z1);
    }
  }
  for (const [x0, x1] of [[PLAN_A - 2, PLAN_A + wallT + 2], [PLAN_B - wallT - 2, PLAN_B + 2]]) {
    clearBox(g, x0, GRADE + 1, MID - archHalf, x1, springY, MID + archHalf);
    for (let dy = 1; dy <= archHalf; dy += 1) {
      const dzMax = Math.floor(Math.sqrt(Math.max(0, archHalf * archHalf - dy * dy)));
      clearBox(g, x0, springY + dy, MID - dzMax, x1, springY + dy, MID + dzMax);
    }
  }

  const faces1F = [
    { name: 'front', axis: 'z', coord: PLAN_D, dir: 1 },
    { name: 'rear', axis: 'z', coord: PLAN_C, dir: -1 },
    { name: 'left', axis: 'x', coord: PLAN_A, dir: -1 },
    { name: 'right', axis: 'x', coord: PLAN_B, dir: 1 },
  ];
  for (const f of faces1F) {
    const stamp = semanticWallFrame(g, f.name, f.coord, MAT_ASHLAR);
    for (const pu of [PLAN_A + 6, PLAN_B - 6]) {
      steppedPier(stamp, {
        center: pu,
        base: GRADE,
        spring: FLOOR2_Y - 2,
        half: 4,
        stone: m.limestoneFlat,
        trim: m.limestoneTrim,
      });
    }
    archRing(stamp, {
      center: MID,
      spring: springY,
      radius: archHalf + 1,
      thickness: 4,
      depth: 3,
      stone: m.limestoneTrim,
      joint: 0x8c8578,
      key: m.goldFlat,
    });
    if (f.axis === 'z') {
      stampGarlandFestoonZ(g, m, PLAN_A + 14, PLAN_B - 14, FLOOR2_Y - 6, f.coord, f.dir);
    } else {
      stampGarlandFestoonX(g, m, PLAN_C + 14, PLAN_D - 14, FLOOR2_Y - 6, f.coord, f.dir);
    }
  }

  // 2F limestone floor slab + projecting cantilevered cornice
  fillBox(g, PLAN_A + 2, FLOOR2_Y, PLAN_C + 2, PLAN_B - 2, FLOOR2_Y + 3, PLAN_D - 2, m.stoneFloor, MAT_ASHLAR);
  fillBox(g, PLAN_A - 4, FLOOR2_Y - 2, PLAN_C - 4, PLAN_B + 4, FLOOR2_Y + 2, PLAN_C + 2, m.limestoneTrim, MAT_ASHLAR);
  fillBox(g, PLAN_A - 4, FLOOR2_Y - 2, PLAN_D - 2, PLAN_B + 4, FLOOR2_Y + 2, PLAN_D + 4, m.limestoneTrim, MAT_ASHLAR);
  fillBox(g, PLAN_A - 4, FLOOR2_Y - 2, PLAN_C - 4, PLAN_A + 2, FLOOR2_Y + 2, PLAN_D + 4, m.limestoneTrim, MAT_ASHLAR);
  fillBox(g, PLAN_B - 2, FLOOR2_Y - 2, PLAN_C - 4, PLAN_B + 4, FLOOR2_Y + 2, PLAN_D + 4, m.limestoneTrim, MAT_ASHLAR);

  // --- TIER 2: 2F Bellringer & Garland Chamber (x/z = 36..128) ---
  const t2A = PLAN_A + 4;
  const t2B = PLAN_B - 4;
  const t2C = PLAN_C + 4;
  const t2D = PLAN_D - 4;

  fillBox(g, t2A, FLOOR2_Y + 3, t2C, t2B, FLOOR3_Y, t2C + 5, m.limestoneXY, MAT_ASHLAR);
  fillBox(g, t2A, FLOOR2_Y + 3, t2D - 5, t2B, FLOOR3_Y, t2D, m.limestoneXY, MAT_ASHLAR);
  fillBox(g, t2A, FLOOR2_Y + 3, t2C + 6, t2A + 5, FLOOR3_Y, t2D - 6, m.limestoneZY, MAT_ASHLAR);
  fillBox(g, t2B - 5, FLOOR2_Y + 3, t2C + 6, t2B, FLOOR3_Y, t2D - 6, m.limestoneZY, MAT_ASHLAR);

  const faces2F = [
    { name: 'front', axis: 'z', coord: t2D, dir: 1, rotY: 0, tint: m.ribbonBlue, pierU: t2B - 8 },
    { name: 'rear', axis: 'z', coord: t2C, dir: -1, rotY: Math.PI, tint: m.ribbonBlue, pierU: t2A + 8 },
    { name: 'left', axis: 'x', coord: t2A, dir: -1, rotY: -Math.PI / 2, tint: m.ribbonGold, pierU: t2D - 8 },
    { name: 'right', axis: 'x', coord: t2B, dir: 1, rotY: Math.PI / 2, tint: m.ribbonGold, pierU: t2C + 8 },
  ];

  for (const f of faces2F) {
    const stamp = semanticWallFrame(g, f.name, f.coord, MAT_ASHLAR);
    for (const pu of [t2A + 4, t2B - 4]) {
      steppedPier(stamp, {
        center: pu,
        base: FLOOR2_Y + 3,
        spring: FLOOR3_Y - 3,
        half: 3,
        stone: m.limestoneFlat,
        trim: m.limestoneTrim,
      });
    }

    // Three Recessed Arched Stained-Glass Windows per 2F facade (zero occlusion: glass strictly below springY, outer mullion at d = 0)
    const winSpecs = [
      { u: MID - 22, hw: 5, y0: FLOOR2_Y + 14, y1: FLOOR3_Y - 14, tint: 0xd8eef8 },
      { u: MID, hw: 8, y0: FLOOR2_Y + 12, y1: FLOOR3_Y - 10, tint: 0xffe4a8 },
      { u: MID + 22, hw: 5, y0: FLOOR2_Y + 14, y1: FLOOR3_Y - 14, tint: 0xd8eef8 },
    ];
    for (const ws of winSpecs) {
      const winSpring = ws.y1 - ws.hw;
      const glassTop = winSpring - 1;
      const glassH = Math.max(8, glassTop - (ws.y0 + 1));
      const glassW = Math.max(6, ws.hw * 2 - 2);
      if (f.axis === 'z') {
        const zLo = Math.min(f.coord - f.dir * 7, f.coord + f.dir * 2);
        const zHi = Math.max(f.coord - f.dir * 7, f.coord + f.dir * 2);
        clearBox(g, ws.u - ws.hw, ws.y0, zLo, ws.u + ws.hw, winSpring, zHi);
        for (let dy = 1; dy <= ws.hw; dy += 1) {
          const dxMax = Math.floor(Math.sqrt(Math.max(0, ws.hw * ws.hw - dy * dy)));
          clearBox(g, ws.u - dxMax, winSpring + dy, zLo, ws.u + dxMax, winSpring + dy, zHi);
        }
        fillBox(g, ws.u - ws.hw - 2, ws.y0 - 2, f.coord + f.dir, ws.u + ws.hw + 2, ws.y0 - 1, f.coord + f.dir * 3, m.limestoneTrim, MAT_ASHLAR);
        archRing(stamp, {
          center: ws.u,
          spring: winSpring,
          radius: ws.hw + 1,
          thickness: 2,
          depth: 2,
          stone: m.limestoneTrim,
          joint: 0x8c8578,
          key: m.goldFlat,
        });
        // Outer gilded vertical mullion at f.coord (d = 0); open glass pane cleanly behind at d = -3.0
        fillBox(g, ws.u, ws.y0, f.coord, ws.u, ws.y1 - 1, f.coord, m.goldTrim, MAT_BRASS);
        glassRaw.push({
          gx: ws.u + 0.5,
          gy: ws.y0 + 1 + glassH * 0.5,
          gz: f.coord + 0.5 - f.dir * 3.0,
          rot: [0, f.rotY, 0],
          size: [r4(glassW * VS), r4(glassH * VS)],
          tint: ws.tint,
        });
      } else {
        const xLo = Math.min(f.coord - f.dir * 7, f.coord + f.dir * 2);
        const xHi = Math.max(f.coord - f.dir * 7, f.coord + f.dir * 2);
        clearBox(g, xLo, ws.y0, ws.u - ws.hw, xHi, winSpring, ws.u + ws.hw);
        for (let dy = 1; dy <= ws.hw; dy += 1) {
          const dzMax = Math.floor(Math.sqrt(Math.max(0, ws.hw * ws.hw - dy * dy)));
          clearBox(g, xLo, winSpring + dy, ws.u - dzMax, xHi, winSpring + dy, ws.u + dzMax);
        }
        fillBox(g, f.coord + f.dir, ws.y0 - 2, ws.u - ws.hw - 2, f.coord + f.dir * 3, ws.y0 - 1, ws.u + ws.hw + 2, m.limestoneTrim, MAT_ASHLAR);
        archRing(stamp, {
          center: ws.u,
          spring: winSpring,
          radius: ws.hw + 1,
          thickness: 2,
          depth: 2,
          stone: m.limestoneTrim,
          joint: 0x8c8578,
          key: m.goldFlat,
        });
        fillBox(g, f.coord, ws.y0, ws.u, f.coord, ws.y1 - 1, ws.u, m.goldTrim, MAT_BRASS);
        glassRaw.push({
          gx: f.coord + 0.5 - f.dir * 3.0,
          gy: ws.y0 + 1 + glassH * 0.5,
          gz: ws.u + 0.5,
          rot: [0, f.rotY, 0],
          size: [r4(glassW * VS), r4(glassH * VS)],
          tint: ws.tint,
        });
      }
    }

    // Sculpted floral garland festoon below 3F belfry cornice
    if (f.axis === 'z') {
      stampGarlandFestoonZ(g, m, t2A + 12, t2B - 12, FLOOR3_Y - 5, f.coord, f.dir);
    } else {
      stampGarlandFestoonX(g, m, t2C + 12, t2D - 12, FLOOR3_Y - 5, f.coord, f.dir);
    }

    // Long Royal Jubilee Silk Banner anchored on solid window-free 2F corner pier with 1x1x1 brass pin rings
    const banW = 8;
    const banH = 30;
    const rodY = FLOOR3_Y - 12; // 122
    if (f.axis === 'z') {
      const outerZ = f.coord + f.dir * 3;
      fillBox(g, f.pierU - 5, rodY, Math.min(f.coord, outerZ), f.pierU + 5, rodY + 1, Math.max(f.coord, outerZ), m.ironDark, MAT_IRON);
      stampCrossbarCollars(g, 'x', outerZ, f.pierU, rodY, banW, m, -f.dir);
      clothRaw.push({
        gx: f.pierU + 0.5,
        gy: rodY + 0.5 - banH * 0.5,
        gz: outerZ + 0.5,
        rot: [0, f.rotY, 0],
        size: [r4(banW * VS), r4(banH * VS)],
        tint: f.tint,
        pin: 'top',
        kind: 'bunting',
        amplitude: 0.055,
      });
    } else {
      const outerX = f.coord + f.dir * 3;
      fillBox(g, Math.min(f.coord, outerX), rodY, f.pierU - 5, Math.max(f.coord, outerX), rodY + 1, f.pierU + 5, m.ironDark, MAT_IRON);
      stampCrossbarCollars(g, 'z', outerX, f.pierU, rodY, banW, m, -f.dir);
      clothRaw.push({
        gx: outerX + 0.5,
        gy: rodY + 0.5 - banH * 0.5,
        gz: f.pierU + 0.5,
        rot: [0, f.rotY, 0],
        size: [r4(banW * VS), r4(banH * VS)],
        tint: f.tint,
        pin: 'top',
        kind: 'bunting',
        amplitude: 0.055,
      });
    }
  }
}

/* ============================================================================
 * 3. 3F Open Colonnade Belfry, Separable Swinging Bronze Bell & Blue Spire
 * ========================================================================== */

function buildFestivalBellSubGrid(m) {
  // Local subgrid: X = 0..26 (MID-13..MID+13), Y = 0..26 (gy 150..176), Z = 0..26 (MID-13..MID+13)
  const sg = new VoxelCraftGrid(27, 27, 27, VS);
  const c = 13;
  // Bell crown / yoke lugs connecting to oak headstock at y = 25..26
  sg.box(c - 4, 24, c - 3, c + 4, 26, c + 3, m.bronzeDark, MAT_BRASS);
  // Sculpted flared cast-bronze bell profile (gy 154..175 -> local y 4..25)
  const bellTiers = [
    { y0: 21, y1: 24, r: 5, col: m.bronzeDark },
    { y0: 15, y1: 20, r: 8, col: m.bronzeBell },
    { y0: 9, y1: 14, r: 10, col: m.bronzeBell },
    { y0: 4, y1: 8, r: 13, col: m.goldTrim },
  ];
  for (const bt of bellTiers) {
    sg.box(c - bt.r, bt.y0, c - bt.r, c + bt.r, bt.y1, c + bt.r, bt.col, MAT_BRASS);
  }
  // Hollow bell sound-bowl underside & forged-iron clapper ball
  sg.clearBox(c - 9, 4, c - 9, c + 9, 13, c + 9);
  sg.box(c - 1, 2, c - 1, c + 1, 18, c + 1, m.ironDark, MAT_IRON);
  sg.box(c - 2, 0, c - 2, c + 2, 3, c + 2, m.ironDark, MAT_IRON);
  return sg;
}

function buildOpenBelfryBellAndSpire(g, m, clothRaw, kineticRaw) {
  const bA = PLAN_A + 6; // 38
  const bB = PLAN_B - 6; // 126
  const bC = PLAN_C + 6; // 38
  const bD = PLAN_D - 6; // 126

  // Cantilevered 3F belfry deck slab & corbelled limestone molding
  fillBox(g, bA - 5, FLOOR3_Y - 2, bC - 5, bB + 5, FLOOR3_Y + 2, bD + 5, m.limestoneTrim, MAT_ASHLAR);
  fillBox(g, bA - 2, FLOOR3_Y + 2, bC - 2, bB + 2, FLOOR3_Y + 3, bD + 2, m.stoneFloor, MAT_ASHLAR);

  // Carved stone balustrades around open belfry deck wrapped with ivy garlands
  fillBox(g, bA, FLOOR3_Y + 4, bC, bB, FLOOR3_Y + 13, bC + 3, m.limestoneXY, MAT_ASHLAR);
  fillBox(g, bA, FLOOR3_Y + 4, bD - 3, bB, FLOOR3_Y + 13, bD, m.limestoneXY, MAT_ASHLAR);
  fillBox(g, bA, FLOOR3_Y + 4, bC + 4, bA + 3, FLOOR3_Y + 13, bD - 4, m.limestoneZY, MAT_ASHLAR);
  fillBox(g, bB - 3, FLOOR3_Y + 4, bC + 4, bB, FLOOR3_Y + 13, bD - 4, m.limestoneZY, MAT_ASHLAR);

  fillBox(g, bA - 1, FLOOR3_Y + 14, bC - 1, bB + 1, FLOOR3_Y + 15, bC + 4, m.limestoneTrim, MAT_ASHLAR);
  fillBox(g, bA - 1, FLOOR3_Y + 14, bD - 4, bB + 1, FLOOR3_Y + 15, bD + 1, m.limestoneTrim, MAT_ASHLAR);
  fillBox(g, bA - 1, FLOOR3_Y + 14, bC - 1, bA + 4, FLOOR3_Y + 15, bD + 1, m.limestoneTrim, MAT_ASHLAR);
  fillBox(g, bB - 4, FLOOR3_Y + 14, bC - 1, bB + 1, FLOOR3_Y + 15, bD + 1, m.limestoneTrim, MAT_ASHLAR);

  for (let u = bA + 12; u <= bB - 12; u += 12) {
    fillBox(g, u - 2, FLOOR3_Y + 8, bD + 1, u + 2, FLOOR3_Y + 11, bD + 2, m.ivyGreen, MAT_FOLIAGE);
    fillBox(g, u, FLOOR3_Y + 9, bD + 2, u, FLOOR3_Y + 10, bD + 2, m.blossomPink, MAT_FOLIAGE);
    fillBox(g, u - 2, FLOOR3_Y + 8, bC - 2, u + 2, FLOOR3_Y + 11, bC - 1, m.ivyGreen, MAT_FOLIAGE);
    fillBox(g, bA - 2, FLOOR3_Y + 8, u - 2, bA - 1, FLOOR3_Y + 11, u + 2, m.ivyGreen, MAT_FOLIAGE);
    fillBox(g, bB + 1, FLOOR3_Y + 8, u - 2, bB + 2, FLOOR3_Y + 11, u + 2, m.ivyGreen, MAT_FOLIAGE);
  }

  // Four Corner Stone-and-Timber Belfry Piers & Slender Intermediate Columns
  for (const [cx, cz] of [[bA, bC], [bB - 9, bC], [bA, bD - 9], [bB - 9, bD - 9]]) {
    fillBox(g, cx, FLOOR3_Y + 4, cz, cx + 9, EAVE_Y, cz + 9, m.limestoneXY, MAT_ASHLAR);
    fillBox(g, cx - 1, FLOOR3_Y + 4, cz - 1, cx + 10, FLOOR3_Y + 8, cz + 10, m.limestoneTrim, MAT_ASHLAR);
    fillBox(g, cx - 1, EAVE_Y - 5, cz - 1, cx + 10, EAVE_Y, cz + 10, m.limestoneTrim, MAT_ASHLAR);
    fillBox(g, cx + 3, FLOOR3_Y + 10, cz - 1, cx + 6, EAVE_Y - 6, cz + 10, m.timberOak, MAT_TIMBER);
    fillBox(g, cx - 1, FLOOR3_Y + 10, cz + 3, cx + 10, EAVE_Y - 6, cz + 6, m.timberOak, MAT_TIMBER);
  }
  for (const u of [MID - 16, MID + 16]) {
    fillBox(g, u - 2, FLOOR3_Y + 15, bD - 4, u + 2, EAVE_Y - 8, bD, m.limestoneTrim, MAT_ASHLAR);
    fillBox(g, u - 2, FLOOR3_Y + 15, bC, u + 2, EAVE_Y - 8, bC + 4, m.limestoneTrim, MAT_ASHLAR);
    fillBox(g, bA, FLOOR3_Y + 15, u - 2, bA + 4, EAVE_Y - 8, u + 2, m.limestoneTrim, MAT_ASHLAR);
    fillBox(g, bB - 4, FLOOR3_Y + 15, u - 2, bB, EAVE_Y - 8, u + 2, m.limestoneTrim, MAT_ASHLAR);
  }
  // Upper timber belfry lintel architrave
  fillBox(g, bA - 3, EAVE_Y - 7, bC - 3, bB + 3, EAVE_Y, bC + 5, m.timberOak, MAT_TIMBER);
  fillBox(g, bA - 3, EAVE_Y - 7, bD - 5, bB + 3, EAVE_Y, bD + 3, m.timberOak, MAT_TIMBER);
  fillBox(g, bA - 3, EAVE_Y - 7, bC - 3, bA + 5, EAVE_Y, bD + 3, m.timberOak, MAT_TIMBER);
  fillBox(g, bB - 5, EAVE_Y - 7, bC - 3, bB + 3, EAVE_Y, bD + 3, m.timberOak, MAT_TIMBER);

  // Heavy Carved Oak Bell-Frame Headstock (separable kinetic bronze bell hangs below at gy = 175)
  fillBox(g, bA + 6, EAVE_Y - 9, MID - 3, bB - 6, EAVE_Y - 4, MID + 3, m.timberOak, MAT_TIMBER);
  fillBox(g, MID - 3, EAVE_Y - 9, bC + 6, MID + 3, EAVE_Y - 4, bD - 6, m.timberOak, MAT_TIMBER);
  fillBox(g, MID - 8, EAVE_Y - 11, MID - 5, MID + 8, EAVE_Y - 6, MID + 5, m.timberWarm, MAT_TIMBER);

  kineticRaw.push({
    id: BELL_NODE,
    gx: MID,
    gy: 175,
    gz: MID,
    axis: 'x',
    kind: 'bell',
    speed: 0.9,
    radius: 22 * VS,
  });

  // Four Fluttering Belfry Corner Streamer Ribbons (`clothParts`) mounted on solid belfry corner piers with 1x1x1 brass pin rings
  const eaveStreamers = [
    { axis: 'x', u: bA + 5, outerVox: bD + 5, inwardDir: -1, rotY: 0, tint: m.ribbonRose },
    { axis: 'x', u: bB - 5, outerVox: bC - 5, inwardDir: 1, rotY: Math.PI, tint: m.ribbonGold },
    { axis: 'z', u: bD - 5, outerVox: bB + 5, inwardDir: -1, rotY: Math.PI * 0.5, tint: m.ribbonGold },
    { axis: 'z', u: bC + 5, outerVox: bA - 5, inwardDir: 1, rotY: -Math.PI * 0.5, tint: m.ribbonRose },
  ];
  const stW = 7;
  const stH = 26;
  const stRodY = EAVE_Y - 5; // 181
  for (const sc of eaveStreamers) {
    if (sc.axis === 'x') {
      const anchorZ = sc.inwardDir < 0 ? bD : bC;
      fillBox(g, sc.u - 4, stRodY, Math.min(anchorZ, sc.outerVox), sc.u + 4, stRodY + 1, Math.max(anchorZ, sc.outerVox), m.ironDark, MAT_IRON);
      stampCrossbarCollars(g, 'x', sc.outerVox, sc.u, stRodY, stW, m, sc.inwardDir);
      clothRaw.push({
        gx: sc.u + 0.5,
        gy: stRodY + 0.5 - stH * 0.5,
        gz: sc.outerVox + 0.5,
        rot: [0, sc.rotY, 0],
        size: [r4(stW * VS), r4(stH * VS)],
        tint: sc.tint,
        pin: 'top',
        kind: 'bunting',
        amplitude: 0.075,
      });
    } else {
      const anchorX = sc.inwardDir < 0 ? bB : bA;
      fillBox(g, Math.min(anchorX, sc.outerVox), stRodY, sc.u - 4, Math.max(anchorX, sc.outerVox), stRodY + 1, sc.u + 4, m.ironDark, MAT_IRON);
      stampCrossbarCollars(g, 'z', sc.outerVox, sc.u, stRodY, stW, m, sc.inwardDir);
      clothRaw.push({
        gx: sc.outerVox + 0.5,
        gy: stRodY + 0.5 - stH * 0.5,
        gz: sc.u + 0.5,
        rot: [0, sc.rotY, 0],
        size: [r4(stW * VS), r4(stH * VS)],
        tint: sc.tint,
        pin: 'top',
        kind: 'bunting',
        amplitude: 0.075,
      });
    }
  }

  // Steep Glazed Royal-Blue Pyramidal Spire Roof (4-cell crisp stepped courses + gilded hip ribs)
  fillBox(g, bA - 8, EAVE_Y + 1, bC - 8, bB + 8, EAVE_Y + 4, bD + 8, m.roofBlue, MAT_GLAZE);
  fillBox(g, bA - 9, EAVE_Y + 1, bC - 9, bB + 9, EAVE_Y + 2, bD + 9, m.goldTrim, MAT_BRASS);
  const spireCourses = [
    { dy0: 5, dy1: 8, hw: 46 },
    { dy0: 9, dy1: 12, hw: 41 },
    { dy0: 13, dy1: 16, hw: 36 },
    { dy0: 17, dy1: 20, hw: 31 },
    { dy0: 21, dy1: 24, hw: 26 },
    { dy0: 25, dy1: 28, hw: 21 },
    { dy0: 29, dy1: 32, hw: 16 },
    { dy0: 33, dy1: 36, hw: 11 },
    { dy0: 37, dy1: 40, hw: 6 },
    { dy0: 41, dy1: 44, hw: 3 },
  ];
  for (const sc of spireCourses) {
    const y0 = EAVE_Y + sc.dy0;
    const y1 = EAVE_Y + sc.dy1;
    fillBox(g, MID - sc.hw, y0, MID - sc.hw, MID + sc.hw, y1, MID + sc.hw, m.roofBlue, MAT_GLAZE);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const rx = MID + sx * sc.hw;
      const rz = MID + sz * sc.hw;
      fillBox(g, rx - 1, y0, rz - 1, rx + 1, y1, rz + 1, m.goldTrim, MAT_BRASS);
    }
  }
  // Crowning gilded jubilee orb & spire finial
  fillBox(g, MID - 3, EAVE_Y + 45, MID - 3, MID + 3, EAVE_Y + 49, MID + 3, m.goldTrim, MAT_BRASS);
  fillBox(g, MID - 1, EAVE_Y + 50, MID - 1, MID + 1, SPIRE_TOP_Y, MID + 1, m.goldTrim, MAT_BRASS);
  fillBox(g, MID - 5, SPIRE_TOP_Y - 5, MID, MID + 5, SPIRE_TOP_Y - 4, MID, m.goldTrim, MAT_BRASS);
}

/* ============================================================================
 * 4. Passable Interior Stone Staircases (1F -> 2F -> 3F Open Belfry)
 * ========================================================================== */

function buildInteriorStaircases(g, m) {
  clearBox(g, 107, FLOOR2_Y - 1, 38, 123, FLOOR2_Y + 4, 68);
  const steps1 = 14;
  for (let s = 0; s < steps1; s += 1) {
    const sy = GRADE + 2 + Math.round(((s + 1) / steps1) * (FLOOR2_Y + 2 - GRADE));
    const sz = 40 + s * 2;
    fillBox(g, 108, Math.max(GRADE + 2, sy - 4), sz, 122, sy, sz + 2, m.limestoneTrim, MAT_ASHLAR);
  }

  clearBox(g, 43, FLOOR3_Y - 1, 92, 59, FLOOR3_Y + 4, 122);
  const steps2 = 14;
  for (let s = 0; s < steps2; s += 1) {
    const sy = FLOOR2_Y + 4 + Math.round(((s + 1) / steps2) * (FLOOR3_Y - FLOOR2_Y));
    const sz = 118 - s * 2;
    fillBox(g, 44, Math.max(FLOOR2_Y + 4, sy - 4), sz, 58, sy, sz + 2, m.limestoneTrim, MAT_ASHLAR);
  }
}

/* ============================================================================
 * 5. Structured Interior Metadata
 * ========================================================================== */

export const interiorMeta = Object.freeze({
  entryId,
  mode: 'procedural',
  stories: 3,
  storyHeightsMeters: Object.freeze([3.875, 3.5, 3.25]),
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  throughPassage: true,
  shellSpec: Object.freeze({
    voxelSizeMeters: VS,
    gradeVoxels: GRADE,
    wallThicknessMeters: r4(6 * VS),
    portalClearWidthMeters: r4(34 * VS),
    portalClearHeightMeters: r4(48 * VS),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'festival_arcade_crossing_1f',
      nameZh: '一层四向节庆拱门广场',
      nameEn: 'Ground-Floor Four-Way Festival Arcade Crossing',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(PLAN_A + 6),
        maxX: toLocalX(PLAN_B - 6),
        minY: 0,
        maxY: toLocalY(FLOOR2_Y),
        minZ: toLocalZ(PLAN_C + 6),
        maxZ: toLocalZ(PLAN_D - 6),
      }),
    }),
    Object.freeze({
      id: 'bellringer_garland_chamber_2f',
      nameZh: '二层花环司钟与彩玻室',
      nameEn: 'Second-Floor Bellringer Garland Chamber',
      floor: 2,
      boundsMeters: Object.freeze({
        minX: toLocalX(PLAN_A + 10),
        maxX: toLocalX(PLAN_B - 10),
        minY: toLocalY(FLOOR2_Y + 4),
        maxY: toLocalY(FLOOR3_Y),
        minZ: toLocalZ(PLAN_C + 10),
        maxZ: toLocalZ(PLAN_D - 10),
      }),
    }),
    Object.freeze({
      id: 'open_colonnade_belfry_3f',
      nameZh: '三层四向敞开柱廊悬钟阁',
      nameEn: 'Third-Floor Open Colonnade Belfry',
      floor: 3,
      boundsMeters: Object.freeze({
        minX: toLocalX(PLAN_A + 10),
        maxX: toLocalX(PLAN_B - 10),
        minY: toLocalY(FLOOR3_Y + 4),
        maxY: toLocalY(EAVE_Y - 4),
        minZ: toLocalZ(PLAN_C + 10),
        maxZ: toLocalZ(PLAN_D - 10),
      }),
    }),
  ]),
});

function attachKineticChild(handle, nodeName, subGrid, rootOcc, pivotGX, pivotGY, pivotGZ, voxelOffset, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupied(subGrid);
  const subHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, subGrid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  });
  const [ox, oy, oz] = voxelOffset;
  // Directly in grade-shifted `(gy - GRADE) * VS` world coordinates (never double-shifted)
  const pivotWorld = [
    r4((pivotGX - rootOcc.cx) * VS),
    r4((pivotGY - GRADE) * VS),
    r4((pivotGZ - rootOcc.cz) * VS),
  ];
  const dx = (ox + subOcc.cx - pivotGX) * VS;
  const dy = (oy + subOcc.minY - pivotGY) * VS;
  const dz = (oz + subOcc.cz - pivotGZ) * VS;
  for (const buf of subHandle.object3D?.buffers ?? []) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.x += dx;
      buf.bounds.min.y += dy;
      buf.bounds.min.z += dz;
      buf.bounds.max.x += dx;
      buf.bounds.max.y += dy;
      buf.bounds.max.z += dz;
    }
  }
  const childGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: nodeName,
    position: { x: pivotWorld[0], y: pivotWorld[1], z: pivotWorld[2] },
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

/* ============================================================================
 * 6. Primary Module Builder (`build`)
 * ========================================================================== */

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const effectiveCtx = (typeof idArg === 'object' && idArg !== null)
    ? { ...idArg, lodLevel: idArg.lodLevel ?? idArg.lod ?? 0 }
    : { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const resolvedId = typeof idArg === 'string' ? idArg : entryId;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const m = makeMaterials();
  const glassRaw = [];
  const clothRaw = [];
  const kineticRaw = [];

  buildSteppedPlinthAndBraziers(g, m);
  buildLowerAndMiddleTiers(g, m, glassRaw, clothRaw);
  buildOpenBelfryBellAndSpire(g, m, clothRaw, kineticRaw);
  buildInteriorStaircases(g, m);

  const occ = measureOccupied(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = Object.freeze(
    glassRaw.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xd8eef8,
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
        amplitude: cp.amplitude ?? 0.06,
        phase: +(idx * 0.75).toFixed(2),
      }),
    ),
  );

  const kineticMetadata = Object.freeze(
    kineticRaw.map((kp) =>
      Object.freeze({
        id: kp.id,
        position: Object.freeze([lx(kp.gx), ly(kp.gy), lz(kp.gz)]),
        axis: kp.axis,
        kind: kp.kind,
        speed: kp.speed,
        radius: r4(kp.radius),
      }),
    ),
  );

  const halfWM = r4(((occ.maxX - occ.minX + 1) * VS) * 0.5);
  const halfDM = r4(((occ.maxZ - occ.minZ + 1) * VS) * 0.5);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: r4(GRADE * VS),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const h = finish(resolvedId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    interiorMeta,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
  });

  // Shift root vertex buffers once by ORIGIN_Y (slope-ready plinth minY = -1.00m)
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

  // Attach separable kinetic swinging cast-bronze festival bell directly in grade-shifted world space
  attachKineticChild(
    h,
    BELL_NODE,
    buildFestivalBellSubGrid(m),
    occ,
    MID + 0.5,
    175.0,
    MID + 0.5,
    [MID - 13, 150, MID - 13],
    effectiveCtx,
  );

  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.kineticMetadata = kineticMetadata;
  h.kineticParts = kineticParts;
  h.atomicSpec = atomicSpec;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.roomKit = roomKit;
  if (h.object3D && typeof h.object3D === 'object') {
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0, 1, 2]);
const _ROOMKIT_STATUS = 'enterable';
export const roomKit = {
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [8.125, 14.25, 8.125], options: ['plan_primary', 'plan_alt'] },
    { id: 'stair_1f_to_2f', kind: 'stair', at: [1.5, 0, 0], yaw: 0, sizeM: [1.1, 4.125, 3.2], options: ['stone_stair_lower'] },
    { id: 'stair_2f_to_3f', kind: 'stair', at: [-1.5, 4.125, 0], yaw: 0, sizeM: [1.1, 3.5, 3.2], options: ['stone_stair_upper'] },
    { id: 'finish_trim', kind: 'wall', at: [0, 0, 0], yaw: 0, sizeM: [2, 2, 0.25], options: ['trim_standard', 'trim_weathered'] },
  ],
  variants: [
    {
      id: 'plan_primary',
      kind: 'plan',
      use: 'civic',
      rooms: [
        { roomId: 'festival_arcade_crossing_1f', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 2.75, hz: 2.75, floorY: 0, ceiling: 3.875 },
        { roomId: 'bellringer_garland_chamber_2f', floorId: 1, kind: 'chamber', x: 0, z: 0, hx: 2.5, hz: 2.5, floorY: 4.125, ceiling: 3.25 },
        { roomId: 'open_colonnade_belfry_3f', floorId: 2, kind: 'belfry', x: 0, z: 0, hx: 2.5, hz: 2.5, floorY: 7.625, ceiling: 2.75 },
      ],
      connectors: [
        { id: 'stair_1f_to_2f', kind: 'stair', from: 'festival_arcade_crossing_1f', to: 'bellringer_garland_chamber_2f' },
        { id: 'stair_2f_to_3f', kind: 'stair', from: 'bellringer_garland_chamber_2f', to: 'open_colonnade_belfry_3f' },
      ],
      targets: [
        { id: 'arcade_crossing_focus', kind: 'room', at: [0, 0, 0] },
        { id: 'bellringer_chamber_focus', kind: 'room', at: [0, 4.125, 0] },
        { id: 'belfry_bell_focus', kind: 'room', at: [0, 7.625, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'festival_arcade_crossing_1f' }],
    },
    {
      id: 'plan_alt',
      kind: 'plan',
      use: 'civic',
      rooms: [
        { roomId: 'festival_arcade_crossing_1f', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 2.625, hz: 2.75, floorY: 0, ceiling: 3.875 },
        { roomId: 'bellringer_garland_chamber_2f', floorId: 1, kind: 'chamber', x: 0, z: 0, hx: 2.5, hz: 2.5, floorY: 4.125, ceiling: 3.25 },
        { roomId: 'open_colonnade_belfry_3f', floorId: 2, kind: 'belfry', x: 0, z: 0, hx: 2.5, hz: 2.5, floorY: 7.625, ceiling: 2.75 },
      ],
      connectors: [
        { id: 'stair_1f_to_2f', kind: 'stair', from: 'festival_arcade_crossing_1f', to: 'bellringer_garland_chamber_2f' },
        { id: 'stair_2f_to_3f', kind: 'stair', from: 'bellringer_garland_chamber_2f', to: 'open_colonnade_belfry_3f' },
      ],
      targets: [
        { id: 'arcade_crossing_focus', kind: 'room', at: [0.25, 0, 0] },
        { id: 'bellringer_chamber_focus', kind: 'room', at: [0, 4.125, 0] },
        { id: 'belfry_bell_focus', kind: 'room', at: [0, 7.625, 0] },
      ],
      parts: [{ id: 'finish_trim', roomId: 'festival_arcade_crossing_1f' }],
    },
    { id: 'stone_stair_lower', kind: 'stair', widthM: 0.95, points: [[0, 0, -1], [0, 4.125, 1]] },
    { id: 'stone_stair_upper', kind: 'stair', widthM: 0.95, points: [[0, 0, -1], [0, 3.5, 1]] },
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
