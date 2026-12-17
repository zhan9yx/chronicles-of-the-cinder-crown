/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/r18_c6_homeland_dragon_basalt_dwelling.js
 * Phase 2 Part B (Wave P2R05 Seat 3) Reworked Homeland Dwelling Module:
 * `c6_homeland_dragon_basalt_dwelling` - 龙裔玄武岩居所
 * (Dragonkin Basalt Dwelling).
 *
 * Part B R18 Architecture & Engineering Guarantees:
 *  1. Two real named movable child submeshes bound in `handle.object3D`, `handle.kineticParts`,
 *     and `atomicSpec`:
 *       - `basalt_dwelling_flue_damper`: hinged forged-iron & red-copper kiln smoke damper hood
 *         atop the central ridge stone flue turret (`mode: 'rotate'`, `axis: [1, 0, 0]`).
 *       - `basalt_dwelling_porch_chime`: bronze dragon-crest porch lantern-chime suspended beside
 *         the South volcanic stone portal (`mode: 'rotate'`, `axis: [0, 0, 1]`).
 *  2. High-relief 4-sided Dragonkin volcanic architecture: hexagonal columnar basalt foundation
 *     clusters, battered stepped dark-basalt thick walls, pointed volcanic stone portal arch,
 *     red-copper trimmed eaves, narrow recessed high lancet windows on all four faces, and
 *     obsidian-crested stepped pitched roof.
 *  3. Self-consistent 2 stories across `spec`, `facadePlan`, and `interiorMeta` (`stories: 2`,
 *     `floors: 2`, `storyHeightsMeters: [3.4, 3.0]`, 2 pure empty walkable dwelling halls).
 *  4. True hollowed unobstructed main entrance portal (`1.60m` wide x `2.40m` tall, zero blocking
 *     glass or colliders), flush ground contact (`bufMinY === 0`, `groundOffsetY = 0`), zero
 *     `waterFeatures`, compliant `glassPanes` (`rotation: [rx,ry,rz]` + numeric `tint`) and
 *     `clothParts` (`pin: 'top'`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_homeland_dragon_basalt_dwelling';

const VS = 0.10; // 100mm columnar basalt, stepped stonework & red-copper eaves
const GRID_W = 128; // 12.80m width
const GRID_H = 108; // 10.80m height (2-story stepped dwelling + ridge flue turret)
const GRID_D = 104; // 10.40m depth

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 34; // Story 1 height = 34 * 0.10 = 3.40m
const PLATE = 64; // Story 2 height = 30 * 0.10 = 3.00m

// Main 2-story Basalt Dwelling envelope
const A = 18;
const B = 110;
const C = 18;
const D = 86;
const MID = Math.floor((A + B) / 2); // 64
const MID_Z = Math.floor((C + D) / 2); // 52

// Main unobstructed front entrance portal on South wall (gz = D)
const DOOR_W_CELLS = 16; // 1.60m clear width (>= 0.90m)
const DOOR_H_CELLS = 24; // 2.40m clear height (>= 1.95m)

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(4); // 3.40m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(4); // 3.00m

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
      id: 'dragon_basalt_living_hall',
      name: '一层玄武石柱起居大厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'basalt_living_hall',
    }),
    Object.freeze({
      id: 'dragon_upper_chamber_balcony',
      name: '二层玄武居室与石檐阁楼',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'basalt_upper_chamber',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'dragon_basalt_dwelling',
  name: '龙裔玄武岩居所',
  nameEn: 'Dragonkin Basalt Dwelling',
  lore: '龙裔故乡聚落的两层六棱玄武岩石屋，收分砌石厚墙与火山岩尖拱门抵御炽风，赤铜屋檐与屋脊排烟风门调控石窑暖流，内部为纯空可入驻民居壳体。',
  category: 'building',
  domain: 'buildings_rural_homeland_spawns_villages',
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  tags: Object.freeze([
    'building',
    'homeland',
    'dragonkin',
    'basalt',
    'dwelling',
    'p2r05',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  stories: 2,
  floors: 2,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_main_entrance',
      role: 'dwelling_main_entrance',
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
      id: 'sock_flue_damper',
      role: 'flue_damper_actuator',
      part: 'basalt_dwelling_flue_damper',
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
      id: 'sock_porch_chime',
      role: 'porch_chime_bell',
      part: 'basalt_dwelling_porch_chime',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID - 14), y: 0, z: toLocalZ(D + 11) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID - 14), y: 0, z: toLocalZ(D + 6) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID - 14), y: 0, z: toLocalZ(D + 15) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_dwelling_hall',
      role: 'dwelling_interior_space',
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
    node: 'basalt_dwelling_flue_damper',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(102), toLocalZ(MID_Z)]),
    amplitude: 0.35,
    speed: 0.35,
  }),
  Object.freeze({
    node: 'basalt_dwelling_porch_chime',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(MID - 14), toLocalY(28), toLocalZ(D + 5)]),
    amplitude: 0.14,
    speed: 0.7,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'control_flue_damper',
      kind: 'control',
      node: 'basalt_dwelling_flue_damper',
      socket: 'sock_flue_damper',
      at: Object.freeze([toLocalX(MID), toLocalY(102), toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'control_porch_chime',
      kind: 'control',
      node: 'basalt_dwelling_porch_chime',
      socket: 'sock_porch_chime',
      at: Object.freeze([toLocalX(MID - 14), toLocalY(24), toLocalZ(D + 5)]),
    }),
    Object.freeze({
      id: 'door_dwelling_main',
      kind: 'door',
      socket: 'sock_main_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(12), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'station_dwelling_hall',
      kind: 'station',
      domain: 'dwelling',
      socket: 'sock_dwelling_hall',
      at: Object.freeze([toLocalX(MID + 14), toLocalY(2), toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'text_clan_crest_plaque',
      kind: 'text',
      socket: 'sock_main_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(28), toLocalZ(D + 3)]),
    }),
  ]),
});

function makeBasaltCourse(loHex, hiHex) {
  const seam = shadeColorHex(loHex, 0.88);
  const mid = shadeColorHex(hiHex, 0.95);
  return (_x, y, _z) => {
    const r = y % 5;
    if (r === 0) return seam;
    return Math.floor(y / 5) % 2 === 0 ? hiHex : mid;
  };
}

function carveLancetWindowZ(g, cx, y0, zWall, wHalf, h, trimCol, copperCol, wallDir) {
  const zIn = Math.min(zWall, zWall - wallDir * 4);
  const zOut = Math.max(zWall, zWall - wallDir * 4);
  g.clearBox(cx - wHalf, y0, zIn - 1, cx + wHalf + 1, y0 + h - 3, zOut + 2);
  // Pointed volcanic lancet head
  for (let dx = -wHalf; dx <= wHalf; dx += 1) {
    const topY = y0 + h - Math.abs(dx);
    g.clearBox(cx + dx, y0 + h - 4, zIn - 1, cx + dx + 1, topY, zOut + 2);
    g.box(cx + dx, topY, zWall, cx + dx + 1, topY + 2, zWall + wallDir * 2, trimCol);
  }
  g.box(cx - wHalf - 1, y0 - 1, zWall, cx + wHalf + 2, y0, zWall + wallDir * 2, copperCol);
  g.box(cx - wHalf - 1, y0, zWall, cx - wHalf, y0 + h - 2, zWall + wallDir * 2, trimCol);
  g.box(cx + wHalf + 1, y0, zWall, cx + wHalf + 2, y0 + h - 2, zWall + wallDir * 2, trimCol);
}

function carveLancetWindowX(g, xWall, y0, cz, wHalf, h, trimCol, copperCol, wallDir) {
  const xIn = Math.min(xWall, xWall - wallDir * 4);
  const xOut = Math.max(xWall, xWall - wallDir * 4);
  g.clearBox(xIn - 1, y0, cz - wHalf, xOut + 2, y0 + h - 3, cz + wHalf + 1);
  for (let dz = -wHalf; dz <= wHalf; dz += 1) {
    const topY = y0 + h - Math.abs(dz);
    g.clearBox(xIn - 1, y0 + h - 4, cz + dz, xOut + 2, topY, cz + dz + 1);
    g.box(xWall, topY, cz + dz, xWall + wallDir * 2, topY + 2, cz + dz + 1, trimCol);
  }
  g.box(xWall, y0 - 1, cz - wHalf - 1, xWall + wallDir * 2, y0, cz + wHalf + 2, copperCol);
  g.box(xWall, y0, cz - wHalf - 1, xWall + wallDir * 2, y0 + h - 2, cz - wHalf, trimCol);
  g.box(xWall, y0, cz + wHalf + 1, xWall + wallDir * 2, y0 + h - 2, cz + wHalf + 2, trimCol);
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const basaltBase = makeBasaltCourse(0x2a2d33, 0x3d424a);
  const basaltUpper = makeBasaltCourse(0x3a3e46, 0x525761);
  const basaltTrim = paint('ashlar', 0x676d78);
  const obsidian = 0x1c1e24;
  const cedarDark = 0x3b261b;
  const copperRed = paint('metal', 0xb85d38);
  const copperDark = 0x7a3b22;
  const bronzeGold = 0xd29c44;
  const ironDark = 0x22262c;

  // =========================================================================
  // 1. GROUNDED 2-STORY BATTERED BASALT DWELLING SHELL (flush on Y = 0)
  // =========================================================================
  // Stepped columnar basalt plinth grounded flush on Y = 0..12
  g.box(A - 3, 0, C - 3, B + 4, 12, D + 4, basaltBase);
  // Lower thick battered basalt story (gy = 0..FLOOR2)
  g.box(A, 0, C, B + 1, FLOOR2, D + 1, basaltBase);
  // Upper slightly battered volcanic stone story (inset 1 voxel on all sides, gy = FLOOR2..PLATE)
  g.box(A + 1, FLOOR2, C + 1, B, PLATE + 1, D, basaltUpper);

  // Carve genuinely hollow empty 2-story dwelling interior (zero baked beds or hearth clutter!)
  g.clearBox(A + 4, 2, C + 4, B - 3, FLOOR2 - 3, D - 3);
  g.clearBox(A + 4, FLOOR2, C + 4, B - 3, PLATE - 2, D - 3);

  // =========================================================================
  // 2. FOUR-SIDED COLUMNAR BASALT & RED-COPPER HIGH-RELIEF FACADES
  // =========================================================================
  // Clustered stepped hexagonal-style basalt columns at all 4 building corners
  for (const [cx, cz] of [[A, C], [B, C], [A, D], [B, D]]) {
    const sx = cx === A ? -1 : 1;
    const sz = cz === C ? -1 : 1;
    g.box(cx - 2, 0, cz - 2, cx + 3, FLOOR2 + 8, cz + 3, basaltTrim);
    g.box(cx + sx * 3 - 1, 0, cz - 1, cx + sx * 3 + 2, 22, cz + 2, obsidian);
    g.box(cx - 1, 0, cz + sz * 3 - 1, cx + 2, 26, cz + sz * 3 + 2, obsidian);
    g.box(cx + sx * 2 - 1, 0, cz + sz * 2 - 1, cx + sx * 2 + 2, 16, cz + sz * 2 + 2, basaltBase);
  }
  // Projecting red-copper & basalt belt course at FLOOR2 and heavy eave cornice at PLATE
  g.box(A - 2, FLOOR2 - 1, C - 2, B + 3, FLOOR2 + 1, D + 3, basaltTrim);
  g.clearBox(A + 4, FLOOR2 - 1, C + 4, B - 3, FLOOR2 + 1, D - 3);
  g.box(A - 2, PLATE - 2, C - 2, B + 3, PLATE, D + 3, copperDark);
  g.clearBox(A + 4, PLATE - 2, C + 4, B - 3, PLATE, D - 3);

  // Restore Story 2 charred-cedar floor deck (top y = FLOOR2 = 34 exact at LOD0 & LOD1) AFTER belt-course clearing
  g.box(A + 4, FLOOR2 - 2, C + 4, B - 3, FLOOR2 - 1, D - 3, cedarDark);
  // Continuous LOD0/LOD1-walkable even-aligned basalt-and-cedar stair along North wall (rise=2, run=4)
  // Connects 1F (top y = 2) to 2F (top y = 34): 15 steps along x = 34..93, z = 26..35 (10 cells wide).
  g.clearBox(34, FLOOR2 - 2, 26, 93, PLATE - 3, 35);
  for (let s = 0; s < 15; s += 1) {
    const xLo = 34 + s * 4;
    const xHi = xLo + 3;
    const yTop = 4 + s * 2;
    const yBot = Math.max(1, yTop - 4);
    g.clearBox(xLo, yTop, 26, xHi, PLATE - 3, 35);
    g.box(xLo, yBot, 26, xHi, yTop - 2, 35, basaltTrim);
    g.box(xLo, yTop - 1, 26, xHi, yTop - 1, 35, cedarDark);
  }
  g.box(92, 1, 26, 93, 28, 27, obsidian);
  g.box(92, 1, 34, 93, 28, 35, obsidian);

  // Intermediate battered stone ribs on all 4 facades (Front, Rear, Left, Right)
  for (const bx of [A + 22, B - 25]) {
    g.box(bx, 0, D, bx + 4, FLOOR2, D + 4, basaltTrim);
    g.box(bx + 1, FLOOR2, D, bx + 3, PLATE, D + 2, basaltTrim);
    g.box(bx, 0, C - 3, bx + 4, FLOOR2, C + 1, basaltTrim);
    g.box(bx + 1, FLOOR2, C - 1, bx + 3, PLATE, C + 1, basaltTrim);
  }
  for (const bz of [C + 20, D - 23]) {
    g.box(A - 3, 0, bz, A + 1, FLOOR2, bz + 4, basaltTrim);
    g.box(A - 1, FLOOR2, bz + 1, A + 1, PLATE, bz + 3, basaltTrim);
    g.box(B, 0, bz, B + 4, FLOOR2, bz + 4, basaltTrim);
    g.box(B, FLOOR2, bz + 1, B + 2, PLATE, bz + 3, basaltTrim);
  }

  // =========================================================================
  // 3. MAIN VOLCANIC ARCH PORTAL (True Hollowed, 1.60m wide x 2.40m tall, Unobstructed)
  // =========================================================================
  const doorHalfW = Math.floor(DOOR_W_CELLS / 2); // 8
  g.clearBox(MID - doorHalfW, 0, D - 5, MID + doorHalfW, DOOR_H_CELLS, D + 7);
  // Massive stepped basalt portal jambs & pointed volcanic hood arch
  g.box(MID - doorHalfW - 3, 0, D, MID - doorHalfW, DOOR_H_CELLS + 2, D + 5, obsidian);
  g.box(MID + doorHalfW, 0, D, MID + doorHalfW + 3, DOOR_H_CELLS + 2, D + 5, obsidian);
  for (let dx = -doorHalfW - 3; dx <= doorHalfW + 3; dx += 1) {
    const peak = DOOR_H_CELLS + 6 - Math.floor(Math.abs(dx) * 0.45);
    g.box(MID + dx, DOOR_H_CELLS, D, MID + dx + 1, peak, D + 5, basaltTrim);
  }
  // Red-copper Dragonkin clan crest plaque centered above portal (`text_clan_crest_plaque`)
  g.box(MID - 6, DOOR_H_CELLS + 2, D + 2, MID + 6, DOOR_H_CELLS + 6, D + 5, copperDark);
  g.box(MID - 4, DOOR_H_CELLS + 3, D + 3, MID + 4, DOOR_H_CELLS + 5, D + 5, copperRed);

  // =========================================================================
  // 4. REAL NAMED MOVABLE SUBMESH #1: `basalt_dwelling_porch_chime`
  // =========================================================================
  const CHIME_KEY = 'basalt_dwelling_porch_chime';
  const chimeX = MID - 14;
  // Static forged-iron dragon-hook wall bracket protruding beside South-West portal (gy = 28..30)
  g.box(chimeX - 1, 28, D + 1, chimeX + 1, 30, D + 7, ironDark);
  g.box(chimeX - 1, 25, D + 1, chimeX + 1, 29, D + 3, ironDark);
  // Suspended bronze dragon-crest porch lantern-chime (`basalt_dwelling_porch_chime`)
  g.box(chimeX, 24, D + 5, chimeX + 1, 28, D + 6, ironDark, CHIME_KEY);
  g.box(chimeX - 2, 22, D + 3, chimeX + 3, 24, D + 8, copperRed, CHIME_KEY);
  g.box(chimeX - 1, 18, D + 4, chimeX + 2, 22, D + 7, bronzeGold, CHIME_KEY);
  g.box(chimeX - 2, 16, D + 4, chimeX - 1, 19, D + 5, copperDark, CHIME_KEY);
  g.box(chimeX + 2, 16, D + 6, chimeX + 3, 19, D + 7, copperDark, CHIME_KEY);

  // =========================================================================
  // 5. FOUR-SIDED NARROW LANCET HIGH WINDOWS & COMPLIANT `glassPanes`
  // =========================================================================
  const glassPanes = [];

  // South front 2F narrow lancet windows (3 bays)
  for (const wx of [A + 14, MID, B - 14]) {
    carveLancetWindowZ(g, wx, FLOOR2 + 7, D - 1, 3, 15, basaltTrim, copperRed, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 14), toLocalZ(D - 2)]),
      size: Object.freeze([+(6 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd98a4a,
      opacity: 0.42,
    }));
  }
  // North rear 2F narrow lancet windows (3 bays)
  for (const wx of [A + 14, MID, B - 14]) {
    carveLancetWindowZ(g, wx, FLOOR2 + 7, C + 1, 3, 15, basaltTrim, copperRed, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 14), toLocalZ(C + 2)]),
      size: Object.freeze([+(6 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd98a4a,
      opacity: 0.42,
    }));
  }
  // West (-X = A) & East (+X = B) 1F + 2F lancet windows
  for (const wy of [16, FLOOR2 + 7]) {
    carveLancetWindowX(g, A + 1, wy, MID_Z, 3, 14, basaltTrim, copperRed, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 2), toLocalY(wy + 7), toLocalZ(MID_Z)]),
      size: Object.freeze([+(6 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xd98a4a,
      opacity: 0.42,
    }));
    carveLancetWindowX(g, B - 1, wy, MID_Z, 3, 14, basaltTrim, copperRed, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 2), toLocalY(wy + 7), toLocalZ(MID_Z)]),
      size: Object.freeze([+(6 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xd98a4a,
      opacity: 0.42,
    }));
  }

  // =========================================================================
  // 6. STEPPED OBSIDIAN-AND-COPPER ROOF & REAL SUBMESH #2: `basalt_dwelling_flue_damper`
  // =========================================================================
  const roofH = 26;
  const roofPeakY = PLATE + roofH; // gy = 90
  const halfSpanZ = Math.floor((D - C) / 2); // 34
  for (let dy = 0; dy <= roofH; dy += 1) {
    const inset = Math.round((dy / roofH) * halfSpanZ);
    const zF = C - 3 + inset;
    const zB = D + 3 - inset;
    if (zF > zB) break;
    const col = dy % 4 === 0 ? obsidian : basaltBase;
    g.box(A - 3, PLATE + dy, zF, B + 4, PLATE + dy + 2, zF + 3, col);
    g.box(A - 3, PLATE + dy, zB - 3, B + 4, PLATE + dy + 2, zB + 1, col);
    // West & East stepped basalt gable pediments
    if (zF + 3 < zB - 3) {
      g.box(A + 1, PLATE + dy, zF + 3, A + 4, PLATE + dy + 1, zB - 3, basaltUpper);
      g.box(B - 3, PLATE + dy, zF + 3, B, PLATE + dy + 1, zB - 3, basaltUpper);
    }
  }
  // Red-copper eave trim edges & serrated obsidian dragon-spine ridge crest
  g.box(A - 4, PLATE, C - 4, B + 5, PLATE + 2, C - 2, copperRed);
  g.box(A - 4, PLATE, D + 2, B + 5, PLATE + 2, D + 4, copperRed);
  g.box(A - 4, roofPeakY, MID_Z - 2, B + 5, roofPeakY + 2, MID_Z + 3, obsidian);
  for (let rx = A; rx <= B; rx += 10) {
    g.box(rx, roofPeakY + 2, MID_Z - 1, rx + 3, roofPeakY + 5, MID_Z + 2, copperRed);
  }

  // Central Volcanic Stone Kiln Flue Turret astride ridge (gy = 90..100)
  g.box(MID - 7, roofPeakY - 1, MID_Z - 7, MID + 8, roofPeakY + 9, MID_Z + 8, basaltBase);
  g.clearBox(MID - 4, roofPeakY - 1, MID_Z - 4, MID + 5, roofPeakY + 10, MID_Z + 5);
  g.box(MID - 8, roofPeakY + 8, MID_Z - 8, MID + 9, roofPeakY + 10, MID_Z + 9, basaltTrim);
  g.clearBox(MID - 4, roofPeakY + 8, MID_Z - 4, MID + 5, roofPeakY + 11, MID_Z + 5);

  // REAL NAMED MOVABLE SUBMESH #2: `basalt_dwelling_flue_damper` (gy = 100..107)
  const DAMPER_KEY = 'basalt_dwelling_flue_damper';
  const dY = roofPeakY + 10; // 100
  // Hinged forged-iron pivot arms & red-copper kiln smoke-damper cowl
  g.box(MID - 6, dY, MID_Z - 1, MID - 4, dY + 4, MID_Z + 2, ironDark, DAMPER_KEY);
  g.box(MID + 5, dY, MID_Z - 1, MID + 7, dY + 4, MID_Z + 2, ironDark, DAMPER_KEY);
  g.box(MID - 7, dY + 3, MID_Z - 7, MID + 8, dY + 5, MID_Z + 8, copperDark, DAMPER_KEY);
  g.box(MID - 5, dY + 5, MID_Z - 5, MID + 6, dY + 7, MID_Z + 6, copperRed, DAMPER_KEY);
  g.box(MID - 1, dY + 7, MID_Z - 1, MID + 2, dY + 8, MID_Z + 2, bronzeGold, DAMPER_KEY);

  // Warm emissive doorway, wall & chimney-turret lanterns (strictly inside bbox, clear of oscillating chime)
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
    [MID - 21, 21, D + 3, 0, 1],
    [chimeX, 32, D + 3, 0, 1],
    [MID + 14, 21, D + 3, 0, 1],
    [A + 4, FLOOR2 + 15, D + 3, 0, 1],
    [MID - 10, FLOOR2 + 15, D + 3, 0, 1],
    [MID + 10, FLOOR2 + 15, D + 3, 0, 1],
    [B - 4, FLOOR2 + 15, D + 3, 0, 1],
    [B + 2, FLOOR2 + 15, MID_Z - 12, 1, 0],
    [B + 2, FLOOR2 + 15, MID_Z + 12, 1, 0],
    [A - 2, FLOOR2 + 15, MID_Z - 12, -1, 0],
    [A - 2, FLOOR2 + 15, MID_Z + 12, -1, 0],
    [MID - 10, FLOOR2 + 15, C - 2, 0, -1],
    [MID + 10, FLOOR2 + 15, C - 2, 0, -1],
    [MID, roofPeakY + 4, MID_Z + 10, 0, 1],
    [MID + 10, roofPeakY + 4, MID_Z, 1, 0],
  ]) {
    stampLamp(lx, ly, lz, dx, dz);
  }

  // Dragonkin Clan Banners (compliant `clothParts`: `pin: 'top'`, `rotation: [0,0,0]`, numeric `tint`)
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(MID - 20), toLocalY(FLOOR2 + 8), toLocalZ(D + 5)]),
      size: Object.freeze([0.8, 2.2]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x7d231d,
      pin: 'top',
      amplitude: 0.1,
      phase: 0.5,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID + 20), toLocalY(FLOOR2 + 8), toLocalZ(D + 5)]),
      size: Object.freeze([0.8, 2.2]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x7d231d,
      pin: 'top',
      amplitude: 0.1,
      phase: 1.9,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.84,
    metalness: 0.16,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  // Bind named movable submesh buffers as unique named Group children with position
  if (Array.isArray(handle.object3D?.buffers)) {
    const targetKeys = new Set([DAMPER_KEY, CHIME_KEY]);
    const staticBuffers = [];
    const extractedPositions = new Set();
    const movableChildren = [];
    for (const buf of handle.object3D.buffers) {
      if (buf && targetKeys.has(buf.materialKey)) {
        const partName = buf.materialKey;
        extractedPositions.add(buf.positions);
        buf.name = `${partName}_mesh`;
        movableChildren.push({
          name: partName,
          type: 'Group',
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
      ? handle.object3D.children.filter((c) => !extractedPositions.has(c?.geometry?.attributes?.position?.array))
      : [];
    handle.object3D.children = [...baseChildren, ...movableChildren];
  }

  handle.object3D.getObjectByName = (name) =>
    handle.object3D.children?.find((child) => child.name === name) ?? null;

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  return handle;
}
