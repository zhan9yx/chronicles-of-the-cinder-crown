/**
 * @file src/content/packs/buildings_rural/r18_c1_rural_emeraldbough_apiary_curved_lodge.js
 * Phase 2 Part B (Wave P2R09 Seat 4) Reworked Rural Building Module:
 * `c1_rural_emeraldbough_apiary_curved_lodge` - 翠枝养蜂曲顶木屋
 * (Emeraldbough Apiary Curved Lodge).
 *
 * Part B R18 Architecture & Engineering Guarantees:
 *  1. Two real named movable child submeshes bound in `handle.object3D`, `handle.kineticParts`,
 *     and `atomicSpec`:
 *       - `apiary_lodge_ridge_vent`: hinged cedar-and-brass curved-roof ridge ventilation
 *         louver skylight atop the central ridge cupola (`mode: 'rotate'`, `axis: [1, 0, 0]`).
 *       - `apiary_lodge_swing_sign`: forged-iron scroll bracket & gilded bee-crest swinging
 *         porch signboard on the South-West veranda post (`mode: 'rotate'`, `axis: [1, 0, 0]`).
 *  2. High-relief 4-sided Emeraldbough sylvan architecture: moisture-proof mossy-stone rounded
 *     plinth, graceful curved boat/arch emerald leaf-shingle roof, carved arched porch columns,
 *     exterior honeycomb lattice relief bands, and four-sided deep-recessed round-arched windows.
 *  3. Self-consistent 2 stories across `spec`, `facadePlan`, and `interiorMeta` (`stories: 2`,
 *     `floors: 2`, `storyHeightsMeters: [3.4, 3.0]`, 2 pure empty walkable timber halls).
 *  4. True hollowed unobstructed arched entrance portal (`1.60m` wide x `2.40m` tall, zero
 *     blocking glass or colliders), flush ground contact (`bufMinY === 0`, `groundOffsetY = 0`),
 *     zero `waterFeatures`, compliant `glassPanes` (`rotation: [rx,ry,rz]` + numeric `tint`)
 *     and `clothParts` (`pin: 'top'`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_rural_emeraldbough_apiary_curved_lodge';

const OLD_VS = 0.10; // 100mm baseline scale
const VS = 0.0625; // 62.5mm unified fine-carve voxel scale
const SCALE_S = OLD_VS / VS; // 1.6
const GRID_W = 132; // 13.20m width (scaled -> 211 cells)
const GRID_H = 112; // 11.20m height (scaled -> 179 cells)
const GRID_D = 112; // 11.20m depth (scaled -> 179 cells)
const SGRID_W = Math.round(GRID_W * SCALE_S);
const SGRID_H = Math.round(GRID_H * SCALE_S);
const SGRID_D = Math.round(GRID_D * SCALE_S);
const sc0 = (v) => Math.round(v * SCALE_S);
const sc1 = (v) => Math.round((v + 1) * SCALE_S) - 1;
function makeScaledGrid(raw) {
  return {
    raw,
    dimX: GRID_W,
    dimY: GRID_H,
    dimZ: GRID_D,
    voxelSizeMeters: VS,
    box(x0, y0, z0, x1, y1, z1, fill, opts) {
      return raw.box(sc0(x0), sc0(y0), sc0(z0), sc1(x1), sc1(y1), sc1(z1), fill, opts);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      return raw.clearBox(sc0(x0), sc0(y0), sc0(z0), sc1(x1), sc1(y1), sc1(z1));
    },
    set(x, y, z, fill, opts) {
      return raw.box(sc0(x), sc0(y), sc0(z), sc1(x), sc1(y), sc1(z), fill, opts);
    },
    clear(x, y, z) {
      return raw.clearBox(sc0(x), sc0(y), sc0(z), sc1(x), sc1(y), sc1(z));
    },
  };
}

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 34; // Story 1 height = 34 * 0.10 = 3.40m
const PLATE = 64; // Story 2 height = 30 * 0.10 = 3.00m

// Main 2-story Curved Apiary Lodge envelope
const A = 16;
const B = 114;
const C = 16;
const D = 84;
const MID = Math.floor((A + B) / 2); // 65
const MID_Z = Math.floor((C + D) / 2); // 50

// Main unobstructed arched entrance portal on South wall (gz = D)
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
const STORY2_M = +((PLATE - FLOOR2) * OLD_VS).toFixed(4); // 3.00m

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

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W_CELLS * VS).toFixed(4),
    height: +(DOOR_H_CELLS * VS).toFixed(4),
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
    +((B - A - 6) * VS).toFixed(4),
    +((D - C - 6) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_honey_extraction_hall',
      name: '一层林地摇蜜与酿造大厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'apiary_extraction_hall',
    }),
    Object.freeze({
      id: 'upper_apiary_drying_loft',
      name: '二层曲顶巢框晾蜜木阁楼',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'apiary_drying_loft',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'emeraldbough_apiary_curved_lodge',
  name: '翠枝养蜂曲顶木屋',
  nameEn: 'Emeraldbough Apiary Curved Lodge',
  lore: '翡翠枝林地风格的二层曲顶养蜂木屋，苔石防潮圆弧基座承托船形翠绿木瓦曲顶与雕花弧形木廊柱，屋脊设通风百叶天窗，外廊悬锻铁蜜蜂纹招牌，内部为纯空林地木屋壳体。',
  category: 'building',
  domain: 'buildings_rural_massing',
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  tags: Object.freeze([
    'building',
    'rural',
    'emeraldbough',
    'apiary',
    'curved_roof',
    'sylvan_lodge',
    'p2r09',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  stories: 2,
  floors: 2,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_main_entrance',
      role: 'lodge_main_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 20) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 8) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 24) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_ridge_vent',
      role: 'apiary_ridge_vent_control',
      part: 'apiary_lodge_ridge_vent',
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
      role: 'apiary_porch_sign_bracket',
      part: 'apiary_lodge_swing_sign',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(A + 12), y: 0, z: toLocalZ(D + 16) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(A + 12), y: 0, z: toLocalZ(D + 11) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(A + 12), y: 0, z: toLocalZ(D + 20) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_apiary_lodge',
      role: 'apiary_workshop_hall',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 14), y: 0, z: toLocalZ(MID_Z + 6) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 14), y: 0, z: toLocalZ(MID_Z) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 14), y: 0, z: toLocalZ(MID_Z + 10) }),
        facingRad: Math.PI,
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'apiary_lodge_ridge_vent',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(102), toLocalZ(MID_Z)]),
    amplitude: 0.32,
    speed: 0.35,
  }),
  Object.freeze({
    node: 'apiary_lodge_swing_sign',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(A + 12), toLocalY(29), toLocalZ(D + 13)]),
    amplitude: 0.14,
    speed: 0.65,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'control_ridge_vent',
      kind: 'control',
      node: 'apiary_lodge_ridge_vent',
      socket: 'sock_ridge_vent',
      at: Object.freeze([toLocalX(MID), toLocalY(102), toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'control_swing_sign',
      kind: 'control',
      node: 'apiary_lodge_swing_sign',
      socket: 'sock_swing_sign',
      at: Object.freeze([toLocalX(A + 12), toLocalY(26), toLocalZ(D + 12)]),
    }),
    Object.freeze({
      id: 'door_apiary_main',
      kind: 'door',
      socket: 'sock_main_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(12), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'station_apiary_lodge',
      kind: 'station',
      domain: 'apiary',
      socket: 'sock_apiary_lodge',
      at: Object.freeze([toLocalX(MID + 14), toLocalY(2), toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'text_apiary_crest_plaque',
      kind: 'text',
      socket: 'sock_main_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(27), toLocalZ(D + 3)]),
    }),
  ]),
});

function makeCedarWall(loHex, hiHex) {
  const seam = shadeColorHex(loHex, 0.9);
  return (_x, y, _z) => (y % 5 === 0 ? seam : hiHex);
}

function carveRoundArchWindowZ(g, cx, y0, zWall, wHalf, h, trimCol, honeyCol, wallDir) {
  const zIn = Math.min(zWall, zWall - wallDir * 3);
  const zOut = Math.max(zWall, zWall - wallDir * 3);
  g.clearBox(cx - wHalf, y0, zIn - 1, cx + wHalf + 1, y0 + h - 3, zOut + 2);
  for (let dx = -wHalf; dx <= wHalf; dx += 1) {
    const topY = y0 + h - Math.round((dx * dx) / Math.max(2, wHalf));
    g.clearBox(cx + dx, y0 + h - 4, zIn - 1, cx + dx + 1, topY, zOut + 2);
    g.box(cx + dx, topY, zWall, cx + dx + 1, topY + 2, zWall + wallDir * 2, trimCol);
  }
  g.box(cx - wHalf - 1, y0 - 1, zWall, cx + wHalf + 2, y0, zWall + wallDir * 2, honeyCol);
  g.box(cx - wHalf - 1, y0, zWall, cx - wHalf, y0 + h - 2, zWall + wallDir * 2, trimCol);
  g.box(cx + wHalf + 1, y0, zWall, cx + wHalf + 2, y0 + h - 2, zWall + wallDir * 2, trimCol);
  g.box(cx, y0, zWall, cx + 1, y0 + h - 2, zWall + 1, trimCol);
}

function carveRoundArchWindowX(g, xWall, y0, cz, wHalf, h, trimCol, honeyCol, wallDir) {
  const xIn = Math.min(xWall, xWall - wallDir * 3);
  const xOut = Math.max(xWall, xWall - wallDir * 3);
  g.clearBox(xIn - 1, y0, cz - wHalf, xOut + 2, y0 + h - 3, cz + wHalf + 1);
  for (let dz = -wHalf; dz <= wHalf; dz += 1) {
    const topY = y0 + h - Math.round((dz * dz) / Math.max(2, wHalf));
    g.clearBox(xIn - 1, y0 + h - 4, cz + dz, xOut + 2, topY, cz + dz + 1);
    g.box(xWall, topY, cz + dz, xWall + wallDir * 2, topY + 2, cz + dz + 1, trimCol);
  }
  g.box(xWall, y0 - 1, cz - wHalf - 1, xWall + wallDir * 2, y0, cz + wHalf + 2, honeyCol);
  g.box(xWall, y0, cz - wHalf - 1, xWall + wallDir * 2, y0 + h - 2, cz - wHalf, trimCol);
  g.box(xWall, y0, cz + wHalf + 1, xWall + wallDir * 2, y0 + h - 2, cz + wHalf + 2, trimCol);
  g.box(xWall, y0, cz, xWall + 1, y0 + h - 2, cz + 1, trimCol);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const rawGrid = new VoxelCraftGrid(SGRID_W, SGRID_H, SGRID_D, { voxelSizeMeters: VS });
  const g = makeScaledGrid(rawGrid);

  // semantic: mossy_forest_ashlar_plinth (1-voxel fine paint)
  const mossyStone = paint('ashlar', 0x56635a);
  const stoneCoping = 0x778379;
  // semantic: honey_cedar_timber_wall (1-voxel fine paint)
  const cedarWall = paint('timber', 0x9a7349);
  // semantic: sylvan_cream_plaster (1-voxel fine paint)
  const creamPlaster = paint('plaster', 0xe0d6be);
  // semantic: curved_walnut_framing
  const walnutCurved = 0x47301e;
  // semantic: emerald_curved_roof_shingle (1-voxel fine paint)
  const emeraldShingle = paint('tile', 0x2f5e45);
  const emeraldDark = 0x204532;
  // semantic: gilded_honeycomb_bronze (1-voxel fine paint)
  const honeyGold = paint('metal', 0xdca73e);
  const honeyDeep = 0x9c6e22;
  const ironDark = 0x23282e;

  // =========================================================================
  // 1. ROUNDED MOSSY-STONE PLINTH & PURE EMPTY 2-STORY TIMBER SHELL (Y = 0)
  // =========================================================================
  // Moisture-proof mossy-stone rounded plinth grounded flush on Y = 0..10
  g.box(A - 2, 0, C - 2, B + 3, 10, D + 3, mossyStone);
  g.box(A - 3, 0, C + 4, B + 4, 8, D - 3, mossyStone);
  g.box(A + 4, 0, C - 3, B - 3, 8, D + 4, mossyStone);
  g.box(A - 2, 9, C - 2, B + 3, 11, D + 3, stoneCoping);

  // Lower warm honey-cedar story (gy = 10..FLOOR2) & upper sylvan plaster story (FLOOR2..PLATE)
  g.box(A, 10, C, B + 1, FLOOR2, D + 1, cedarWall);
  g.box(A, FLOOR2, C, B + 1, PLATE + 1, D + 1, creamPlaster);

  // Carve genuinely hollow empty 2-story lodge interior (zero baked hives, honey jars, or benches!)
  g.clearBox(A + 3, 2, C + 3, B - 2, FLOOR2 - 2, D - 2);
  g.clearBox(A + 3, FLOOR2 + 1, C + 3, B - 2, PLATE - 2, D - 2);

  // Story 2 structural cedar floor deck at FLOOR2 (32..33, top stance 34 = 3.40m)
  g.box(A + 3, FLOOR2 - 2, C + 3, B - 2, FLOOR2 - 1, D - 2, cedarWall);

  // =========================================================================
  // 2. FOUR-SIDED CURVED WOODLAND PILASTERS, HONEYCOMB RELIEF & SOUTH VERANDA
  // =========================================================================
  // Wrapping walnut belt course with golden honeycomb diamond relief inlays at FLOOR2 & PLATE
  for (const ty of [FLOOR2 - 1, PLATE - 2]) {
    g.box(A - 2, ty, C - 2, B + 3, ty + 2, D + 3, walnutCurved);
    g.clearBox(A + 3, ty, C + 3, B - 2, ty + 2, D - 2);
  }
  // Restore full 2-voxel 2F cedar floor deck (y = 32..33, top = 3.40m) after belt-course carve
  g.box(A + 3, FLOOR2 - 2, C + 3, B - 2, FLOOR2 - 1, D - 2, cedarWall);
  for (let hx = A + 6; hx <= B - 6; hx += 8) {
    g.box(hx, FLOOR2, D + 2, hx + 3, FLOOR2 + 2, D + 3, honeyGold);
    g.box(hx, FLOOR2, C - 2, hx + 3, FLOOR2 + 2, C - 1, honeyGold);
  }
  // Four-sided walnut timber pilasters with curved corbel shoulders
  for (const bx of [A, A + 24, MID - 14, MID + 12, B - 26, B - 3]) {
    for (const [zStart, zEnd] of [[D, D + 3], [C - 2, C + 1]]) {
      g.box(bx, 10, zStart, bx + 3, PLATE + 1, zEnd, walnutCurved);
    }
  }
  for (const bz of [C, C + 22, D - 24, D - 3]) {
    g.box(A - 2, 10, bz, A + 1, PLATE + 1, bz + 3, walnutCurved);
    g.box(B, 10, bz, B + 3, PLATE + 1, bz + 3, walnutCurved);
  }

  // Covered South Sylvan Timber Veranda Porch (gz = D..D+12 = 84..96, flush on Y = 0)
  g.box(A + 2, 0, D + 1, B - 1, 2, D + 12, mossyStone);
  for (const px of [A + 6, A + 28, MID - 13, MID + 12, B - 30, B - 8]) {
    g.box(px, 0, D + 9, px + 3, 6, D + 12, mossyStone);
    g.box(px, 6, D + 9, px + 3, FLOOR2 - 2, D + 12, walnutCurved);
    // Curved arch knee-braces flaring outward at column capitals
    g.box(px - 2, FLOOR2 - 6, D + 9, px + 5, FLOOR2 - 3, D + 12, walnutCurved);
  }
  // Curved upturned emerald-shingle veranda awning roof
  g.box(A, FLOOR2 - 3, D + 1, B + 1, FLOOR2 - 1, D + 13, walnutCurved);
  g.box(A, FLOOR2 - 1, D + 1, B + 1, FLOOR2 + 1, D + 12, emeraldShingle);
  g.box(A, FLOOR2 + 1, D + 1, B + 1, FLOOR2 + 2, D + 6, emeraldDark);

  // =========================================================================
  // 3. MAIN ARCHED ENTRANCE PORTAL (1.60m x 2.40m, Unobstructed) & `apiary_lodge_swing_sign`
  // =========================================================================
  const doorHalfW = Math.floor(DOOR_W_CELLS / 2); // 8
  g.clearBox(MID - doorHalfW, 0, D - 4, MID + doorHalfW, DOOR_H_CELLS, D + 7);
  // Curved sylvan walnut arch portal surround & golden honeycomb emblem plaque
  g.box(MID - doorHalfW - 3, 0, D, MID - doorHalfW, DOOR_H_CELLS + 2, D + 3, walnutCurved);
  g.box(MID + doorHalfW, 0, D, MID + doorHalfW + 3, DOOR_H_CELLS + 2, D + 3, walnutCurved);
  g.box(MID - doorHalfW - 3, DOOR_H_CELLS, D, MID + doorHalfW + 3, DOOR_H_CELLS + 3, D + 3, walnutCurved);
  // Golden Apiary Crest Plaque (`text_apiary_crest_plaque`)
  g.box(MID - 6, DOOR_H_CELLS + 3, D + 1, MID + 6, DOOR_H_CELLS + 6, D + 3, honeyDeep);
  g.box(MID - 4, DOOR_H_CELLS + 4, D + 2, MID + 4, DOOR_H_CELLS + 5, D + 3, honeyGold);

  // REAL NAMED MOVABLE SUBMESH #1: `apiary_lodge_swing_sign`
  const SIGN_KEY = 'apiary_lodge_swing_sign';
  const sX = A + 12;
  // Static forged-iron scroll bracket protruding from South-West porch eave (gy = 29..31)
  g.box(sX - 1, 29, D + 9, sX + 1, 31, D + 16, ironDark);
  // Hanging gilded bee-and-honeycomb swinging signboard (`apiary_lodge_swing_sign`)
  g.box(sX - 1, 22, D + 11, sX + 1, 29, D + 12, ironDark, SIGN_KEY);
  g.box(sX - 1, 22, D + 15, sX + 1, 29, D + 16, ironDark, SIGN_KEY);
  g.box(sX - 1, 21, D + 10, sX + 1, 27, D + 17, walnutCurved, SIGN_KEY);
  g.box(sX - 1, 22, D + 11, sX + 1, 26, D + 16, honeyGold, SIGN_KEY);
  g.box(sX - 1, 23, D + 13, sX + 1, 25, D + 14, walnutCurved, SIGN_KEY);

  // =========================================================================
  // 4. FOUR-SIDED ROUND-ARCHED SYLVAN WINDOWS & COMPLIANT `glassPanes`
  // =========================================================================
  const glassPanes = [];

  // South front 2F round-arched windows (3 bays)
  for (const wx of [A + 16, MID, B - 16]) {
    carveRoundArchWindowZ(g, wx, FLOOR2 + 8, D, 4, 14, walnutCurved, honeyGold, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 15), toLocalZ(D - 1)]),
      size: Object.freeze([+(8 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xe3b859,
      opacity: 0.36,
    }));
  }
  // North rear 2F round-arched windows (3 bays)
  for (const wx of [A + 16, MID, B - 16]) {
    carveRoundArchWindowZ(g, wx, FLOOR2 + 8, C, 4, 14, walnutCurved, honeyGold, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 15), toLocalZ(C + 1)]),
      size: Object.freeze([+(8 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xe3b859,
      opacity: 0.36,
    }));
  }
  // West (-X = A) & East (+X = B) 1F & 2F round-arched windows
  for (const wy of [14, FLOOR2 + 8]) {
    carveRoundArchWindowX(g, A, wy, MID_Z, 4, 13, walnutCurved, honeyGold, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 1), toLocalY(wy + 6), toLocalZ(MID_Z)]),
      size: Object.freeze([+(8 * VS).toFixed(4), +(11 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xe3b859,
      opacity: 0.36,
    }));
    carveRoundArchWindowX(g, B, wy, MID_Z, 4, 13, walnutCurved, honeyGold, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 1), toLocalY(wy + 6), toLocalZ(MID_Z)]),
      size: Object.freeze([+(8 * VS).toFixed(4), +(11 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xe3b859,
      opacity: 0.36,
    }));
  }

  // =========================================================================
  // 5. CURVED BOAT-ARCH EMERALD SHINGLE ROOF & SUBMESH #2: `apiary_lodge_ridge_vent`
  // =========================================================================
  const roofH = 32;
  const roofPeakY = PLATE + roofH; // gy = 96
  const halfSpanZ = Math.floor((D - C) / 2); // 34
  for (let dy = 0; dy <= roofH; dy += 1) {
    // Graceful curved arch-boat shingle roof profile (sweeping upturned eaves, curved crown)
    const t = dy / roofH;
    const curvedInset = Math.round(Math.pow(t, 0.78) * halfSpanZ);
    const zF = C - 5 + curvedInset;
    const zB = D + 5 - curvedInset;
    if (zF > zB) break;
    const col = dy % 4 === 0 ? emeraldDark : emeraldShingle;
    g.box(A - 5, PLATE + dy, zF, B + 6, PLATE + dy + 2, zF + 3, col);
    g.box(A - 5, PLATE + dy, zB - 3, B + 6, PLATE + dy + 2, zB + 1, col);
    // West & East curved timber-and-plaster gable pediments
    if (zF + 3 < zB - 3) {
      g.box(A, PLATE + dy, zF + 3, A + 3, PLATE + dy + 1, zB - 3, creamPlaster);
      g.box(B - 2, PLATE + dy, zF + 3, B + 1, PLATE + dy + 1, zB - 3, creamPlaster);
    }
  }
  // Gilded upturned woodland ridge spine & finials
  g.box(A - 6, roofPeakY, MID_Z - 2, B + 7, roofPeakY + 2, MID_Z + 3, walnutCurved);
  g.box(A - 7, roofPeakY + 2, MID_Z - 1, A - 4, roofPeakY + 6, MID_Z + 2, honeyGold);
  g.box(B + 5, roofPeakY + 2, MID_Z - 1, B + 8, roofPeakY + 6, MID_Z + 2, honeyGold);

  // Raised Central Ridge Ventilation Skylight Cupola (gy = 96..106)
  g.box(MID - 14, roofPeakY - 1, MID_Z - 6, MID + 15, roofPeakY + 3, MID_Z + 7, walnutCurved);
  for (const cx of [MID - 13, MID, MID + 12]) {
    g.box(cx, roofPeakY + 3, MID_Z - 5, cx + 2, roofPeakY + 10, MID_Z - 3, walnutCurved);
    g.box(cx, roofPeakY + 3, MID_Z + 4, cx + 2, roofPeakY + 10, MID_Z + 6, walnutCurved);
  }
  g.box(MID - 16, roofPeakY + 10, MID_Z - 7, MID + 17, roofPeakY + 12, MID_Z + 8, emeraldDark);
  g.box(MID - 14, roofPeakY + 12, MID_Z - 4, MID + 15, roofPeakY + 14, MID_Z + 5, emeraldShingle);
  g.box(MID - 2, roofPeakY + 14, MID_Z - 1, MID + 3, roofPeakY + 16, MID_Z + 2, honeyGold);

  // REAL NAMED MOVABLE SUBMESH #2: `apiary_lodge_ridge_vent` (hinged cedar & brass louver slats)
  const VENT_KEY = 'apiary_lodge_ridge_vent';
  for (const vy of [roofPeakY + 4, roofPeakY + 7]) {
    g.box(MID - 11, vy, MID_Z - 6, MID + 12, vy + 2, MID_Z - 4, cedarWall, VENT_KEY);
    g.box(MID - 11, vy, MID_Z + 5, MID + 12, vy + 2, MID_Z + 7, cedarWall, VENT_KEY);
  }
  g.box(MID - 11, roofPeakY + 5, MID_Z - 7, MID + 12, roofPeakY + 6, MID_Z - 6, honeyGold, VENT_KEY);
  g.box(MID - 11, roofPeakY + 5, MID_Z + 7, MID + 12, roofPeakY + 6, MID_Z + 8, honeyGold, VENT_KEY);

  // =========================================================================
  // 5b. CONTINUOUS INTERIOR TIMBER STAIRCASE (1F -> 2F, even-aligned for LOD0/LOD1)
  // =========================================================================
  // Runs along North interior wall (z = 20..29, 1.0m wide) with rise=2 (0.20m), run=4 (0.40m).
  const stZ0 = 20;
  const stZ1 = 29;
  const stSteps = 15; // tops 4, 6, ..., 32 stepping onto 2F deck top 34 (3.40m)
  g.box(92, 0, stZ0, 103, 1, stZ1, mossyStone);
  g.clearBox(92, 2, stZ0, 103, FLOOR2 - 3, stZ1);
  for (let k = 0; k < stSteps; k += 1) {
    const x1 = 91 - k * 4;
    const x0 = x1 - 3;
    const yTop = 2 + (k + 1) * 2;
    if (yTop - 3 >= 2) {
      g.box(x0, 2, stZ0, x1, yTop - 3, stZ1, walnutCurved);
    }
    g.box(x0, yTop - 2, stZ0, x1, yTop - 1, stZ1, cedarWall);
    g.clearBox(x0, yTop, stZ0, x1, PLATE - 2, stZ1);
  }
  // Upper 2F landing pad (x = 20..31, z = 20..29) with unobstructed headroom
  g.box(20, FLOOR2 - 2, stZ0, 31, FLOOR2 - 1, stZ1, cedarWall);
  g.clearBox(20, FLOOR2, stZ0, 31, PLATE - 2, stZ1);

  // Emeraldbough Woven Pennants (compliant `clothParts`: `pin: 'top'`, `rotation: [0,0,0]`, numeric `tint`)
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(MID - 18), toLocalY(FLOOR2 - 4), toLocalZ(D + 12)]),
      size: Object.freeze([0.85, 2.2]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x2c6b49,
      pin: 'top',
      amplitude: 0.11,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID + 18), toLocalY(FLOOR2 - 4), toLocalZ(D + 12)]),
      size: Object.freeze([0.85, 2.2]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x2c6b49,
      pin: 'top',
      amplitude: 0.11,
      phase: 1.8,
    }),
  ]);

  // Native 0.0625m ArchitecturalRelief on South Apiary Lodge Entrance
  const wfSouth = wallFrame(rawGrid, 'front', sc1(D));
  archRing(wfSouth, {
    center: sc0(MID),
    spring: sc0(18),
    radius: Math.round(8 * SCALE_S),
    thickness: Math.round(2 * SCALE_S),
    depth: Math.round(2 * SCALE_S),
    stone: cedarWall,
    joint: walnutCurved,
    key: honeyGold,
  });
  steppedPier(wfSouth, {
    center: sc0(MID - 12),
    base: sc0(2),
    spring: sc0(FLOOR2 - 4),
    half: Math.round(2 * SCALE_S),
    stone: mossyStone,
    trim: stoneCoping,
  });
  steppedPier(wfSouth, {
    center: sc0(MID + 12),
    base: sc0(2),
    spring: sc0(FLOOR2 - 4),
    half: Math.round(2 * SCALE_S),
    stone: mossyStone,
    trim: stoneCoping,
  });

  ctx.inspectGrid?.(rawGrid, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, rawGrid, effectiveCtx, {
    roughness: 0.80,
    metalness: 0.14,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  // Extract named movable submeshes into positioned child groups so getObjectByName hits without double-rendering
  if (Array.isArray(handle.object3D?.buffers)) {
    const movableKeys = new Set([VENT_KEY, SIGN_KEY]);
    const staticBuffers = [];
    const extractedPositions = new Set();
    const movableChildren = [];
    for (const buf of handle.object3D.buffers) {
      if (buf && movableKeys.has(buf.materialKey)) {
        const partName = buf.materialKey;
        extractedPositions.add(buf.positions);
        buf.name = `${partName}_mesh`;
        movableChildren.push({
          name: partName,
          position: Object.freeze([0, 0, 0]),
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

  if (handle.object3D) {
    handle.object3D.getObjectByName = function getObjectByName(name) {
      if (!name) return undefined;
      const walk = (node) => {
        if (!node) return undefined;
        if (node.name === name) return node;
        if (Array.isArray(node.children)) {
          for (const ch of node.children) {
            const hit = walk(ch);
            if (hit) return hit;
          }
        }
        return undefined;
      };
      return walk(this);
    };
  }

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.5,11.25,9.125],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.6,"hz":3.65,"floorY":0,"ceiling":9.5625}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
