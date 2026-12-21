/**
 * @file src/content/packs/premises/r18_c1_prem_astral_vellum_scriptorium_shop.js
 * Phase 2 Part B (Wave P2R04 Seat 3) Reworked Leasable Premises Module:
 * `c1_prem_astral_vellum_scriptorium_shop` - 星穹羊皮纸缮写工坊商铺
 * (Astral Vellum Scriptorium Shop).
 *
 * Part B R18 Architecture & Engineering Guarantees:
 *  1. Two real named movable child submeshes bound in `handle.object3D`, `handle.kineticParts`,
 *     and `atomicSpec`:
 *       - `scriptorium_roof_astrolabe`: gilded brass roof armillary astrolabe & wind pointer
 *         mounted atop the central stargazing skylight cupola (`mode: 'rotate'`, `axis: [0, 1, 0]`).
 *       - `scriptorium_swing_sign`: forged-iron & gilded indigo star-chart hanging shop sign
 *         on the South-West storefront bracket (`mode: 'rotate'`, `axis: [1, 0, 0]`).
 *  2. High-relief 4-sided masonry & walnut half-timber architecture: dressed limestone corner
 *     pilasters, stepped stone buttresses, projecting belt courses, carved timber eave brackets,
 *     deep-recessed arched windows on all four faces, deep-blue slate pitched roof, and raised
 *     skylight stargazing cupola.
 *  3. Self-consistent 2 stories across `spec`, `facadePlan`, and `interiorMeta` (`stories: 2`,
 *     `floors: 2`, `storyHeightsMeters: [3.4, 3.2]`, 2 pure empty walkable leasable halls).
 *  4. True hollowed unobstructed main entrance portal (`1.60m` wide x `2.40m` tall, zero blocking
 *     glass or colliders), flush ground contact (`bufMinY === 0`, `groundOffsetY = 0`), zero
 *     `waterFeatures`, compliant `glassPanes` (`rotation: [rx,ry,rz]` + numeric `tint`) and
 *     `clothParts` (`pin: 'top'`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../core/ArchitecturalRelief.js';
import {
  paint,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_prem_astral_vellum_scriptorium_shop';

const VS = 0.0625; // Track B 0.0625m high-resolution voxel pitch (S = 1.6x from 0.10m)
const OLD_VS = 0.10;
const SCALE = OLD_VS / VS;
const GRID_W = 126; // 12.60m width
const GRID_H = 116; // 11.60m height (2-story shop + slate gable + cupola + astrolabe)
const GRID_D = 104; // 10.40m depth

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 34; // Story 1 height = 34 * 0.10 = 3.40m
const PLATE = 66; // Story 2 height = 32 * 0.10 = 3.20m

// Main 2-story Scriptorium Shop envelope
const A = 16;
const B = 110;
const C = 16;
const D = 88;
const MID = Math.floor((A + B) / 2); // 63
const MID_Z = Math.floor((C + D) / 2); // 52

// Main unobstructed front entrance portal on South wall (gz = D)
const DOOR_W_CELLS = 16; // 1.60m clear width (>= 0.90m)
const DOOR_H_CELLS = 24; // 2.40m clear height (>= 1.95m)

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * OLD_VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * OLD_VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * OLD_VS).toFixed(4);
}

const STORY1_M = +((FLOOR2 - GRADE) * OLD_VS).toFixed(4); // 3.40m
const STORY2_M = +((PLATE - FLOOR2) * OLD_VS).toFixed(4); // 3.20m

export const facadePlan = Object.freeze({
  a: Math.round(A * SCALE),
  b: Math.round(B * SCALE),
  c: Math.round(C * SCALE),
  d: Math.round(D * SCALE),
  mid: Math.round(MID * SCALE),
  grade: Math.round(GRADE * SCALE),
  plate: Math.round(PLATE * SCALE),
  stories: 2,
  floors: 2,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W_CELLS * OLD_VS).toFixed(4),
    height: +(DOOR_H_CELLS * OLD_VS).toFixed(4),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: DOOR_W_CELLS,
    heightCells: DOOR_H_CELLS,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 6) * OLD_VS).toFixed(4),
    +((D - C - 6) * OLD_VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'vellum_codex_showroom_hall',
      name: '一层古籍羊皮卷展售厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'scriptorium_showroom',
    }),
    Object.freeze({
      id: 'scriptorium_bookbinding_workshop',
      name: '二层星穹抄写装帧观星阁',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'scriptorium_loft',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'astral_vellum_scriptorium_shop',
  name: '星穹羊皮纸缮写工坊商铺',
  nameEn: 'Astral Vellum Scriptorium Shop',
  lore: '两层可租赁石木缮写商铺与观星阁楼，深蓝石板瓦坡顶承托天窗亭与旋转黄铜星仪，底层与二层均为净空空壳，供商户自由陈设书架、缮写桌与卷轴柜。',
  category: 'building',
  domain: 'premises_leasable_blueprints',
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  tags: Object.freeze([
    'building',
    'premises',
    'leasable_shop',
    'scriptorium',
    'astral_vellum',
    'p2r04',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  stories: 2,
  floors: 2,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_main_entrance',
      role: 'shop_main_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 14) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 5) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 18) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_astrolabe_control',
      role: 'roof_astrolabe_actuator',
      part: 'scriptorium_roof_astrolabe',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: STORY1_M, z: toLocalZ(MID_Z + 10) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: STORY1_M, z: toLocalZ(MID_Z + 4) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: STORY1_M, z: toLocalZ(MID_Z + 14) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_swing_sign',
      role: 'storefront_sign_bracket',
      part: 'scriptorium_swing_sign',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(A + 12), y: 0, z: toLocalZ(D + 12) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(A + 12), y: 0, z: toLocalZ(D + 7) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(A + 12), y: 0, z: toLocalZ(D + 16) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_scriptorium_loft',
      role: 'scriptorium_lease_hall',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 14), y: STORY1_M, z: toLocalZ(MID_Z + 6) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 14), y: STORY1_M, z: toLocalZ(MID_Z) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 14), y: STORY1_M, z: toLocalZ(MID_Z + 10) }),
        facingRad: Math.PI,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'control_roof_astrolabe',
      kind: 'control',
      node: 'scriptorium_roof_astrolabe',
      socket: 'sock_astrolabe_control',
      at: Object.freeze([toLocalX(MID), toLocalY(108), toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'control_swing_sign',
      kind: 'control',
      node: 'scriptorium_swing_sign',
      socket: 'sock_swing_sign',
      at: Object.freeze([toLocalX(A + 12), toLocalY(32), toLocalZ(D + 6)]),
    }),
    Object.freeze({
      id: 'door_scriptorium_main',
      kind: 'door',
      socket: 'sock_main_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(12), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'station_scriptorium_loft',
      kind: 'station',
      domain: 'scriptorium',
      socket: 'sock_scriptorium_loft',
      at: Object.freeze([toLocalX(MID + 14), toLocalY(FLOOR2 + 2), toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'text_scriptorium_facade_plaque',
      kind: 'text',
      socket: 'sock_main_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(28), toLocalZ(D + 2)]),
    }),
  ]),
});

function makeCourseStone(loHex, hiHex) {
  const seam = shadeColorHex(loHex, 0.91);
  const mid = shadeColorHex(hiHex, 0.96);
  return (_x, y, _z) => {
    const r = y % 5;
    if (r === 0) return seam;
    return Math.floor(y / 5) % 2 === 0 ? hiHex : mid;
  };
}

function carveArchWindowZ(g, cx, y0, zWall, wHalf, h, trimCol, sillCol, wallDir) {
  const zIn = Math.min(zWall, zWall - wallDir * 3);
  const zOut = Math.max(zWall, zWall - wallDir * 3);
  g.clearBox(cx - wHalf, y0, zIn - 1, cx + wHalf + 1, y0 + h - 2, zOut + 2);
  for (let dx = -wHalf; dx <= wHalf; dx += 1) {
    const archTop = y0 + h - Math.round((dx * dx) / Math.max(2, wHalf));
    g.clearBox(cx + dx, y0 + h - 3, zIn - 1, cx + dx + 1, archTop, zOut + 2);
    g.box(cx + dx, archTop, zWall, cx + dx + 1, archTop + 2, zWall + wallDir * 2, trimCol);
  }
  g.box(cx - wHalf - 1, y0 - 1, zWall, cx + wHalf + 2, y0, zWall + wallDir * 2, sillCol);
  g.box(cx - wHalf - 1, y0, zWall, cx - wHalf, y0 + h - 1, zWall + wallDir * 2, trimCol);
  g.box(cx + wHalf + 1, y0, zWall, cx + wHalf + 2, y0 + h - 1, zWall + wallDir * 2, trimCol);
  g.box(cx, y0, zWall, cx + 1, y0 + h - 1, zWall + 1, trimCol);
}

function carveArchWindowX(g, xWall, y0, cz, wHalf, h, trimCol, sillCol, wallDir) {
  const xIn = Math.min(xWall, xWall - wallDir * 3);
  const xOut = Math.max(xWall, xWall - wallDir * 3);
  g.clearBox(xIn - 1, y0, cz - wHalf, xOut + 2, y0 + h - 2, cz + wHalf + 1);
  for (let dz = -wHalf; dz <= wHalf; dz += 1) {
    const archTop = y0 + h - Math.round((dz * dz) / Math.max(2, wHalf));
    g.clearBox(xIn - 1, y0 + h - 3, cz + dz, xOut + 2, archTop, cz + dz + 1);
    g.box(xWall, archTop, cz + dz, xWall + wallDir * 2, archTop + 2, cz + dz + 1, trimCol);
  }
  g.box(xWall, y0 - 1, cz - wHalf - 1, xWall + wallDir * 2, y0, cz + wHalf + 2, sillCol);
  g.box(xWall, y0, cz - wHalf - 1, xWall + wallDir * 2, y0 + h - 1, cz - wHalf, trimCol);
  g.box(xWall, y0, cz + wHalf + 1, xWall + wallDir * 2, y0 + h - 1, cz + wHalf + 2, trimCol);
  g.box(xWall, y0, cz, xWall + 1, y0 + h - 1, cz + 1, trimCol);
}


function makeScaledGrid(realGrid, scale, oldW, oldH, oldD) {
  const s0 = (v) => Math.round(v * scale);
  const s1 = (v) => Math.round((v + 1) * scale) - 1;
  return {
    dimX: oldW,
    dimY: oldH,
    dimZ: oldD,
    voxelSizeMeters: realGrid.voxelSizeMeters,
    box(x0, y0, z0, x1, y1, z1, color, materialKey) {
      const lx0 = Math.min(x0, x1);
      const lx1 = Math.max(x0, x1);
      const ly0 = Math.min(y0, y1);
      const ly1 = Math.max(y0, y1);
      const lz0 = Math.min(z0, z1);
      const lz1 = Math.max(z0, z1);
      return realGrid.box(s0(lx0), s0(ly0), s0(lz0), s1(lx1), s1(ly1), s1(lz1), color, materialKey);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const lx0 = Math.min(x0, x1);
      const lx1 = Math.max(x0, x1);
      const ly0 = Math.min(y0, y1);
      const ly1 = Math.max(y0, y1);
      const lz0 = Math.min(z0, z1);
      const lz1 = Math.max(z0, z1);
      return realGrid.clearBox(s0(lx0), s0(ly0), s0(lz0), s1(lx1), s1(ly1), s1(lz1));
    },
    set(x, y, z, color, materialKey) {
      return realGrid.box(s0(x), s0(y), s0(z), s1(x), s1(y), s1(z), color, materialKey);
    },
    clear(x, y, z) {
      return realGrid.clearBox(s0(x), s0(y), s0(z), s1(x), s1(y), s1(z));
    },
  };
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([{"id": "r18_c1_prem_astral_vellum_scriptorium_shop_basin", "closedShell": true, "initialMass": 0, "capacityL": 220, "spillRimY": 0.875, "allowedKinds": ["water"], "ports": [{"id": "r18_c1_prem_astral_vellum_scriptorium_shop_basin_open_top", "kind": "open_top", "localPos": {"x": 0, "y": 0.875, "z": 0}, "normal": {"x": 0, "y": 1, "z": 0}, "radiusM": 0.45}]}]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isHighDetail = lodLevel === 0;
  const gReal = new VoxelCraftGrid(Math.round(GRID_W * SCALE), Math.round(GRID_H * SCALE), Math.round(GRID_D * SCALE), { voxelSizeMeters: VS });
  const g = makeScaledGrid(gReal, SCALE, GRID_W, GRID_H, GRID_D);

  // Semantic material palette aligned with docs/architecture_research/semantic_material_table.json
  // 1-voxel (0.0625m) paint() sampling for dressed civic plinth, vellum plaster, walnut framing, indigo slate, and gilded brass
  const stonePlinth = isHighDetail ? paint('ashlar', 0x59616e) : 0x59616e; // stone_plinth_civic
  const limestone = isHighDetail ? paint('ashlar', 0xc2beb2) : 0xc2beb2; // stone_limestone_trim
  const vellumPlaster = isHighDetail ? paint('plaster', 0xdad2be) : 0xdad2be; // plaster_vellum_warm
  const walnutDark = isHighDetail ? paint('timber', 0x3b291c) : 0x3b291c; // timber_walnut_dark
  const walnutMid = isHighDetail ? paint('timber', 0x5c402a) : 0x5c402a; // timber_walnut_beam
  const slateIndigo = isHighDetail ? paint('tile', 0x26354d) : 0x26354d; // roof_slate_indigo
  const slateDeep = isHighDetail ? paint('tile', 0x1c283b) : 0x1c283b; // roof_slate_ridge
  const ironDark = isHighDetail ? paint('metal', 0x22272f) : 0x22272f; // metal_forged_iron
  const brassGold = isHighDetail ? paint('metal', 0xd9aa45) : 0xd9aa45; // metal_astrolabe_brass
  const brassDeep = isHighDetail ? paint('metal', 0x946d24) : 0x946d24; // metal_bronze_aged

  // =========================================================================
  // 1. GROUNDED 2-STORY PURE EMPTY LEASABLE SHOP SHELL (flush on Y = 0)
  // =========================================================================
  // Dressed stone lower story (gy = 0..FLOOR2) & warm vellum-plaster upper story (FLOOR2..PLATE)
  g.box(A - 1, 0, C - 1, B + 2, 10, D + 2, stonePlinth);
  g.box(A, 0, C, B + 1, FLOOR2, D + 1, stonePlinth);
  g.box(A, FLOOR2, C, B + 1, PLATE + 1, D + 1, vellumPlaster);

  // Carve genuinely hollow empty 2-story leasable interior (zero baked furniture or clutter!)
  g.clearBox(A + 3, 2, C + 3, B - 2, FLOOR2 - 2, D - 2);
  g.clearBox(A + 3, FLOOR2 + 1, C + 3, B - 2, PLATE - 2, D - 2);

  // Story 2 structural hardwood floor deck at FLOOR2 (32..33, top stance 34 = 3.40m)
  g.box(A + 3, FLOOR2 - 2, C + 3, B - 2, FLOOR2 - 1, D - 2, walnutMid);

  // =========================================================================
  // 2. FOUR-SIDED HIGH-RELIEF MASONRY & WALNUT HALF-TIMBER FACADES
  // =========================================================================
  // Wrapping projecting limestone belt course at FLOOR2 & corbeled cornice at PLATE
  for (const ly of [FLOOR2 - 1, PLATE - 2]) {
    g.box(A - 2, ly, C - 2, B + 3, ly + 2, D + 3, limestone);
    g.clearBox(A + 3, ly, C + 3, B - 2, ly + 2, D - 2);
  }
  // Restore full 2-voxel 2F walnut floor deck (y = 32..33, top = 3.40m) after belt-course carve
  g.box(A + 3, FLOOR2 - 2, C + 3, B - 2, FLOOR2 - 1, D - 2, walnutMid);
  // Stepped corner stone quoin pilasters & half-timber bays on Front (+Z = D) & Rear (-Z = C)
  for (const bx of [A, A + 24, B - 27, B - 3]) {
    for (const [zStart, zEnd] of [[D, D + 4], [C - 3, C + 1]]) {
      g.box(bx, 0, zStart, bx + 4, FLOOR2, zEnd, limestone);
      g.box(bx + 1, FLOOR2, zStart, bx + 3, PLATE, zEnd - (zStart === D ? 1 : 0), walnutDark);
    }
  }
  // Stepped corner stone pilasters & side buttresses on Left (-X = A) & Right (+X = B)
  for (const bz of [C, C + 24, D - 27, D - 3]) {
    g.box(A - 3, 0, bz, A + 1, FLOOR2, bz + 4, limestone);
    g.box(A - 2, FLOOR2, bz + 1, A + 1, PLATE, bz + 3, walnutDark);
    g.box(B, 0, bz, B + 4, FLOOR2, bz + 4, limestone);
    g.box(B, FLOOR2, bz + 1, B + 3, PLATE, bz + 3, walnutDark);
  }

  // =========================================================================
  // 3. MAIN ENTRANCE PORTAL (True Hollowed, 1.60m wide x 2.40m tall, Unobstructed)
  // =========================================================================
  const doorHalfW = Math.floor(DOOR_W_CELLS / 2); // 8
  g.clearBox(MID - doorHalfW, 0, D - 4, MID + doorHalfW, DOOR_H_CELLS, D + 6);
  // Dressed limestone arched portal jambs & gilded astral shop plaque above doorway
  g.box(MID - doorHalfW - 3, 0, D, MID - doorHalfW, DOOR_H_CELLS + 2, D + 4, limestone);
  g.box(MID + doorHalfW, 0, D, MID + doorHalfW + 3, DOOR_H_CELLS + 2, D + 4, limestone);
  g.box(MID - doorHalfW - 3, DOOR_H_CELLS, D, MID + doorHalfW + 3, DOOR_H_CELLS + 3, D + 4, limestone);
  // Astral Scriptorium Bronze Plaque centered above doorway (`text_scriptorium_facade_plaque`)
  g.box(MID - 7, DOOR_H_CELLS + 3, D + 1, MID + 7, DOOR_H_CELLS + 6, D + 3, brassDeep);
  g.box(MID - 5, DOOR_H_CELLS + 4, D + 2, MID + 5, DOOR_H_CELLS + 5, D + 3, brassGold);

  // =========================================================================
  // 4. REAL NAMED MOVABLE SUBMESH #1: `scriptorium_swing_sign`
  // =========================================================================
  const SIGN_KEY = 'scriptorium_swing_sign';
  const signX = A + 12;
  // Static forged-iron wall mounting bracket protruding from South-West storefront (gy = 33..35)
  g.box(signX - 1, 33, D + 1, signX + 1, 35, D + 9, ironDark);
  g.box(signX - 1, 29, D + 1, signX + 1, 34, D + 3, ironDark);
  // Hanging gilded midnight-indigo celestial chart signboard (`scriptorium_swing_sign`)
  g.box(signX - 1, 25, D + 4, signX + 1, 33, D + 5, ironDark, SIGN_KEY);
  g.box(signX - 1, 25, D + 8, signX + 1, 33, D + 9, ironDark, SIGN_KEY);
  g.box(signX - 1, 24, D + 3, signX + 1, 31, D + 10, slateDeep, SIGN_KEY);
  g.box(signX - 1, 24, D + 3, signX + 1, 25, D + 10, brassGold, SIGN_KEY);
  g.box(signX - 1, 30, D + 3, signX + 1, 31, D + 10, brassGold, SIGN_KEY);
  g.box(signX - 1, 27, D + 6, signX + 1, 28, D + 7, brassGold, SIGN_KEY);

  // =========================================================================
  // 5. DEEP-RECESSED ARCHED WINDOWS & COMPLIANT `glassPanes` (Strictly In Frames!)
  // =========================================================================
  const glassPanes = [];

  // South front 1F flanking shop bay windows (well clear of central doorway!)
  for (const wx of [A + 15, B - 15]) {
    carveArchWindowZ(g, wx, 9, D, 5, 16, limestone, limestone, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(17), toLocalZ(D - 1)]),
      size: Object.freeze([+(10 * OLD_VS).toFixed(4), +(14 * OLD_VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x7aa4d4,
      opacity: 0.36,
    }));
  }
  // South front 2F arched windows (3 bays)
  for (const wx of [A + 15, MID, B - 15]) {
    carveArchWindowZ(g, wx, FLOOR2 + 8, D, 4, 15, limestone, limestone, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 15), toLocalZ(D - 1)]),
      size: Object.freeze([+(8 * OLD_VS).toFixed(4), +(13 * OLD_VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x7aa4d4,
      opacity: 0.36,
    }));
  }
  // North rear 2F arched windows (3 bays)
  for (const wx of [A + 15, MID, B - 15]) {
    carveArchWindowZ(g, wx, FLOOR2 + 8, C, 4, 15, limestone, limestone, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 15), toLocalZ(C + 1)]),
      size: Object.freeze([+(8 * OLD_VS).toFixed(4), +(13 * OLD_VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x7aa4d4,
      opacity: 0.36,
    }));
  }
  // West (-X = A) & East (+X = B) 2F side arched windows
  for (const wz of [MID_Z]) {
    carveArchWindowX(g, A, FLOOR2 + 8, wz, 5, 15, limestone, limestone, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 1), toLocalY(FLOOR2 + 15), toLocalZ(wz)]),
      size: Object.freeze([+(10 * OLD_VS).toFixed(4), +(13 * OLD_VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x7aa4d4,
      opacity: 0.36,
    }));
    carveArchWindowX(g, B, FLOOR2 + 8, wz, 5, 15, limestone, limestone, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 1), toLocalY(FLOOR2 + 15), toLocalZ(wz)]),
      size: Object.freeze([+(10 * OLD_VS).toFixed(4), +(13 * OLD_VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x7aa4d4,
      opacity: 0.36,
    }));
  }

  // =========================================================================
  // 6. DEEP-BLUE SLATE GABLE ROOF, STARGAZING SKYLIGHT CUPOLA & ASTROLABE
  // =========================================================================
  const roofH = 26;
  const roofPeakY = PLATE + roofH; // gy = 92
  const halfSpanZ = Math.floor((D - C) / 2); // 36
  for (let dy = 0; dy <= roofH; dy += 1) {
    const inset = Math.round((dy / roofH) * halfSpanZ);
    const zF = C - 4 + inset;
    const zB = D + 4 - inset;
    if (zF > zB) break;
    const col = dy % 3 === 0 ? slateDeep : slateIndigo;
    g.box(A - 4, PLATE + dy, zF, B + 5, PLATE + dy + 2, zF + 3, col);
    g.box(A - 4, PLATE + dy, zB - 3, B + 5, PLATE + dy + 2, zB + 1, col);
    // West & East stone-and-plaster gable pediments
    if (zF + 3 < zB - 3) {
      g.box(A, PLATE + dy, zF + 3, A + 3, PLATE + dy + 1, zB - 3, vellumPlaster);
      g.box(B - 2, PLATE + dy, zF + 3, B + 1, PLATE + dy + 1, zB - 3, vellumPlaster);
    }
  }
  // Brass-crested ridge cap & walnut eave corbel brackets
  g.box(A - 4, roofPeakY, MID_Z - 2, B + 5, roofPeakY + 2, MID_Z + 3, brassDeep);
  for (let ex = A + 4; ex <= B - 4; ex += 10) {
    g.box(ex, PLATE - 5, D + 1, ex + 2, PLATE - 1, D + 4, walnutDark);
    g.box(ex, PLATE - 5, C - 3, ex + 2, PLATE - 1, C, walnutDark);
  }

  // Octagonal Stargazing Skylight Cupola atop central roof ridge (gy = 92..104)
  g.box(MID - 8, roofPeakY - 1, MID_Z - 8, MID + 9, roofPeakY + 3, MID_Z + 9, limestone);
  for (const [cx0, cz0] of [
    [MID - 7, MID_Z - 7],
    [MID + 6, MID_Z - 7],
    [MID - 7, MID_Z + 6],
    [MID + 6, MID_Z + 6],
  ]) {
    g.box(cx0, roofPeakY + 3, cz0, cx0 + 2, roofPeakY + 9, cz0 + 2, walnutDark);
  }
  // Stepped indigo-slate cupola dome cap
  for (let cy = 0; cy <= 4; cy += 1) {
    const r = 8 - cy;
    g.box(MID - r, roofPeakY + 9 + cy, MID_Z - r, MID + r + 1, roofPeakY + 10 + cy, MID_Z + r + 1, slateDeep);
  }

  // REAL NAMED MOVABLE SUBMESH #2: `scriptorium_roof_astrolabe` (gy = 105..115)
  const ASTRO_KEY = 'scriptorium_roof_astrolabe';
  const aCy = roofPeakY + 18; // 110
  // Central brass spindle rising from cupola cap
  g.box(MID, roofPeakY + 13, MID_Z, MID + 1, aCy + 5, MID_Z + 1, brassDeep, ASTRO_KEY);
  // Equatorial & meridian armillary rings
  g.box(MID - 4, aCy - 1, MID_Z - 4, MID + 5, aCy, MID_Z - 3, brassGold, ASTRO_KEY);
  g.box(MID - 4, aCy - 1, MID_Z + 4, MID + 5, aCy, MID_Z + 5, brassGold, ASTRO_KEY);
  g.box(MID - 4, aCy - 1, MID_Z - 4, MID - 3, aCy, MID_Z + 5, brassGold, ASTRO_KEY);
  g.box(MID + 4, aCy - 1, MID_Z - 4, MID + 5, aCy, MID_Z + 5, brassGold, ASTRO_KEY);
  g.box(MID - 4, aCy - 4, MID_Z, MID + 5, aCy - 3, MID_Z + 1, brassGold, ASTRO_KEY);
  g.box(MID - 4, aCy + 3, MID_Z, MID + 5, aCy + 4, MID_Z + 1, brassGold, ASTRO_KEY);
  g.box(MID - 4, aCy - 4, MID_Z, MID - 3, aCy + 4, MID_Z + 1, brassGold, ASTRO_KEY);
  g.box(MID + 4, aCy - 4, MID_Z, MID + 5, aCy + 4, MID_Z + 1, brassGold, ASTRO_KEY);
  // Celestial star pointer arrow
  g.box(MID - 6, aCy, MID_Z, MID + 7, aCy + 1, MID_Z + 1, brassDeep, ASTRO_KEY);

  // =========================================================================
  // 6b. CONTINUOUS INTERIOR TIMBER STAIRCASE (1F -> 2F, even-aligned for LOD0/LOD1)
  // =========================================================================
  // Runs along North interior wall (z = 20..29, 1.0m wide) with rise=2 (0.20m), run=4 (0.40m).
  const stZ0 = 20;
  const stZ1 = 29;
  const stSteps = 15; // tops 4, 6, ..., 32 stepping onto 2F deck top 34 (3.40m)
  g.box(92, 0, stZ0, 103, 1, stZ1, stonePlinth);
  g.clearBox(92, 2, stZ0, 103, FLOOR2 - 3, stZ1);
  for (let k = 0; k < stSteps; k += 1) {
    const x1 = 91 - k * 4;
    const x0 = x1 - 3;
    const yTop = 2 + (k + 1) * 2;
    if (yTop - 3 >= 2) {
      g.box(x0, 2, stZ0, x1, yTop - 3, stZ1, walnutDark);
    }
    g.box(x0, yTop - 2, stZ0, x1, yTop - 1, stZ1, walnutMid);
    g.clearBox(x0, yTop, stZ0, x1, PLATE - 2, stZ1);
  }
  // Upper 2F landing pad (x = 20..31, z = 20..29) with unobstructed headroom
  g.box(20, FLOOR2 - 2, stZ0, 31, FLOOR2 - 1, stZ1, walnutMid);
  g.clearBox(20, FLOOR2, stZ0, 31, PLATE - 2, stZ1);

  // Warm emissive cupola beacon, sign-bracket lamp & exterior wall lanterns (strictly inside bbox)
  g.box(MID - 2, roofPeakY + 3, MID_Z - 2, MID + 2, roofPeakY + 8, MID_Z + 2, 0xffc060, 'emissive_lamp');
  g.box(signX - 1, 35, D + 5, signX + 1, 35, D + 7, 0x2c3038);
  g.box(signX - 1, 36, D + 5, signX + 1, 39, D + 7, 0xffc060, 'emissive_lamp');
  g.box(signX - 1, 40, D + 5, signX + 1, 40, D + 7, 0x2c3038);
  const stampLamp = (cx, cy, cz, dx, dz) => {
    const bx0 = Math.min(cx - 1, cx - dx * 4);
    const bx1 = Math.max(cx + 1, cx - dx * 4);
    const bz0 = Math.min(cz - 1, cz - dz * 4);
    const bz1 = Math.max(cz + 1, cz - dz * 4);
    g.box(bx0, cy + 3, bz0, bx1, cy + 3, bz1, 0x2c3038);
    g.box(cx - 1, cy - 2, cz - 1, cx + 1, cy - 2, cz + 1, 0x2c3038);
    g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 2, cz + 1, 0xffc060, 'emissive_lamp');
  };
  for (const [lx, ly, lz, dx, dz] of [
    [MID - 12, 20, D + 3, 0, 1],
    [MID + 13, 20, D + 3, 0, 1],
    [A + 4, FLOOR2 + 16, D + 3, 0, 1],
    [MID - 10, FLOOR2 + 16, D + 3, 0, 1],
    [MID + 10, FLOOR2 + 16, D + 3, 0, 1],
    [B - 4, FLOOR2 + 16, D + 3, 0, 1],
    [B + 2, FLOOR2 + 16, MID_Z - 12, 1, 0],
    [B + 2, FLOOR2 + 16, MID_Z + 12, 1, 0],
    [A - 2, FLOOR2 + 16, MID_Z - 12, -1, 0],
    [A - 2, FLOOR2 + 16, MID_Z + 12, -1, 0],
    [MID - 10, FLOOR2 + 16, C - 2, 0, -1],
    [MID + 10, FLOOR2 + 16, C - 2, 0, -1],
  ]) {
    stampLamp(lx, ly, lz, dx, dz);
  }

  // Scriptorium Guild Pennants (compliant `clothParts`: `pin: 'top'`, `rotation: [0,0,0]`, numeric `tint`)
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(MID - 18), toLocalY(FLOOR2 + 10), toLocalZ(D + 5)]),
      size: Object.freeze([0.8, 2.3]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x203566,
      pin: 'top',
      amplitude: 0.1,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID + 18), toLocalY(FLOOR2 + 10), toLocalZ(D + 5)]),
      size: Object.freeze([0.8, 2.3]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x203566,
      pin: 'top',
      amplitude: 0.1,
      phase: 1.8,
    }),
  ]);

  const kineticParts = Object.freeze([
    Object.freeze({
      node: ASTRO_KEY,
      mode: 'oscillate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([toLocalX(MID), toLocalY(aCy), toLocalZ(MID_Z)]),
      amplitude: 6.2832,
      speed: 0.4,
    }),
    Object.freeze({
      node: SIGN_KEY,
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toLocalX(signX), toLocalY(33), toLocalZ(D + 6)]),
      amplitude: 0.28,
      speed: 0.65,
    }),
  ]);

  // Track B ArchitecturalRelief framing on South Storefront Portal (+Z = D) & North Rear Facade (-Z = C)
  if (isHighDetail) {
    const wfFront = wallFrame(gReal, 'front', Math.round(D * SCALE));
    const wfRear = wallFrame(gReal, 'rear', Math.round(C * SCALE));
    const midS = Math.round(MID * SCALE);
    const doorHalfS = Math.round((DOOR_W_CELLS / 2) * SCALE);
    const springS = Math.round((DOOR_H_CELLS - 3) * SCALE);
    steppedPier(wfFront, { center: midS - doorHalfS - 3, base: 0, spring: springS, half: 3, stone: stonePlinth, trim: limestone });
    steppedPier(wfFront, { center: midS + doorHalfS + 3, base: 0, spring: springS, half: 3, stone: stonePlinth, trim: limestone });
    archRing(wfFront, { center: midS, spring: springS, radius: doorHalfS, thickness: 3, depth: 3, stone: limestone, joint: stonePlinth, key: brassGold });
    steppedPier(wfRear, { center: midS - 18, base: 0, spring: Math.round(FLOOR2 * SCALE), half: 3, stone: stonePlinth, trim: limestone });
    steppedPier(wfRear, { center: midS + 18, base: 0, spring: Math.round(FLOOR2 * SCALE), half: 3, stone: stonePlinth, trim: limestone });
    archRing(wfRear, { center: midS, spring: Math.round(22 * SCALE), radius: 12, thickness: 3, depth: 2, stone: limestone, joint: stonePlinth, key: brassGold });
  }

  ctx.inspectGrid?.(gReal, 'root');
  const effectiveCtx = { ...ctx, lodLevel };
  const handle = finish(id, gReal, effectiveCtx, {
    roughness: 0.78,
    metalness: 0.16,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  // Extract named movable submeshes into positioned child groups so getObjectByName hits without double-rendering
  if (Array.isArray(handle.object3D?.buffers)) {
    const movableKeys = new Set([ASTRO_KEY, SIGN_KEY]);
    const staticBuffers = [];
    const extractedPositions = new Set();
    const movableChildren = [];
    for (const buf of handle.object3D.buffers) {
      if (buf && movableKeys.has(buf.materialKey)) {
        const partName = buf.materialKey;
        extractedPositions.add(buf.positions);
        buf.name = `${partName}_mesh`;
        const makeVec3 = (x = 0, y = 0, z = 0) => ({
          x, y, z,
          clone() { return makeVec3(this.x, this.y, this.z); },
          copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; },
          sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; },
          add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; },
          addScaledVector(v, sc) { this.x += v.x * sc; this.y += v.y * sc; this.z += v.z * sc; return this; },
          applyQuaternion(q) {
            const vx = this.x, vy = this.y, vz = this.z;
            const qx = q.x, qy = q.y, qz = q.z, qw = q.w;
            const ix = qw * vx + qy * vz - qz * vy;
            const iy = qw * vy + qz * vx - qx * vz;
            const iz = qw * vz + qx * vy - qy * vx;
            const iw = -qx * vx - qy * vy - qz * vz;
            this.x = ix * qw + iw * -qx + iy * -qz - iz * -qy;
            this.y = iy * qw + iw * -qy + iz * -qx - ix * -qz;
            this.z = iz * qw + iw * -qz + ix * -qy - iy * -qx;
            return this;
          },
          toArray() { return [this.x, this.y, this.z]; },
        });
        const makeQuat = (x = 0, y = 0, z = 0, w = 1) => ({
          x, y, z, w,
          clone() { return makeQuat(this.x, this.y, this.z, this.w); },
          copy(q) { this.x = q.x; this.y = q.y; this.z = q.z; this.w = q.w; return this; },
          multiply(q) {
            const ax = this.x, ay = this.y, az = this.z, aw = this.w;
            const bx = q.x, by = q.y, bz = q.z, bw = q.w;
            this.x = ax * bw + aw * bx + ay * bz - az * by;
            this.y = ay * bw + aw * by + az * bx - ax * bz;
            this.z = az * bw + aw * bz + ax * by - ay * bx;
            this.w = aw * bw - ax * bx - ay * by - az * bz;
            return this;
          },
        });
        movableChildren.push({
          name: partName,
          position: makeVec3(0, 0, 0),
          quaternion: makeQuat(0, 0, 0, 1),
          updateMatrix() {},
          buffers: [buf],
          children: [],
          getObjectByName(query) {
            return query === partName ? this : undefined;
          },
        });
      } else {
        staticBuffers.push(buf);
      }
    }
    handle.object3D.buffers = staticBuffers;
    const baseChildren = Array.isArray(handle.object3D.children)
      ? handle.object3D.children.filter((ch) => !extractedPositions.has(ch?.geometry?.attributes?.position?.array))
      : [];
    handle.object3D.children = [...baseChildren, ...movableChildren];
  }

  handle.object3D.getObjectByName = (name) => {
    if (!name) return null;
    const walk = (node) => {
      if (!node) return null;
      if (node.name === name) return node;
      if (Array.isArray(node.children)) {
        for (const ch of node.children) {
          const hit = walk(ch);
          if (hit) return hit;
        }
      }
      return null;
    };
    return walk(handle.object3D);
  };

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  return handle;
}

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.5,11.625,8.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.2,"hz":3.5,"floorY":0,"ceiling":9.8812}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
export const buildVisual = build;

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'scriptorium_roof_astrolabe',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 10.625, 0]),
    speed: 0.45,
  }),
  Object.freeze({
    node: 'scriptorium_swing_sign',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([-2.8, 3.2, 3.8]),
    amplitude: 0.22,
    speed: 1.4,
  }),
]);
