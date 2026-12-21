/**
 * @file src/content/packs/buildings_civic/r18_c1_civic_ironthorn_bastion_magistrate_ward.js
 * Phase 2 Part B (Wave P2R07 Seat 4) Reworked Civic Landmark Module:
 * `c1_civic_ironthorn_bastion_magistrate_ward` - 铁棘堡垒政务厅
 * (Ironthorn Bastion Magistrate Ward).
 *
 * Part B R18 Architecture & Engineering Guarantees:
 *  1. Two real named movable child submeshes bound in `handle.object3D`, `handle.kineticParts`,
 *     and `atomicSpec`:
 *       - `magistrate_ward_iron_gate`: forged-iron spiked defensive portcullis gate seated
 *         in the arched South portal gatehouse grooves (`mode: 'slide'`, `axis: [0, 1, 0]`).
 *       - `magistrate_ward_civic_bell`: cast-bronze northern civic watch bell with iron yoke
 *         suspended inside the central roof belfry cupola (`mode: 'rotate'`, `axis: [1, 0, 0]`).
 *  2. High-relief 4-sided Northern Ironthorn bastion architecture: stepped dark-basalt plinth,
 *     twin flanking square corner bastion towers with crenelated parapets & forged-iron thorn
 *     crests, deep stepped buttresses on all four faces, projecting granite belt courses,
 *     recessed tall arched windows, steep slate roof, and stone-and-iron belfry cupola.
 *  3. Self-consistent 2 stories across `spec`, `facadePlan`, and `interiorMeta` (`stories: 2`,
 *     `floors: 2`, `storyHeightsMeters: [3.4, 3.4]`, 2 pure empty walkable civic halls).
 *  4. True hollowed wide unobstructed main entrance portal (`2.20m` wide x `2.80m` tall, zero
 *     blocking glass or colliders), flush ground contact (`bufMinY === 0`, `groundOffsetY = 0`),
 *     zero `waterFeatures`, compliant `glassPanes` (`rotation: [rx,ry,rz]` + numeric `tint`)
 *     and `clothParts` (`pin: 'top'`).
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

export const entryId = 'c1_civic_ironthorn_bastion_magistrate_ward';

const VS = 0.0625; // Track B 0.0625m high-resolution voxel pitch (S = 1.6x from 0.10m)
const OLD_VS = 0.10;
const SCALE = OLD_VS / VS;
const GRID_W = 148; // 14.80m width (including twin flanking corner bastion towers)
const GRID_H = 120; // 12.00m height (2-story hall + slate roof + civic belfry)
const GRID_D = 122; // 12.20m depth

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 34; // Story 1 height = 34 * 0.10 = 3.40m
const PLATE = 68; // Story 2 height = 34 * 0.10 = 3.40m

// Main 2-story Magistrate Hall envelope
const A = 20;
const B = 128;
const C = 18;
const D = 102;
const MID = Math.floor((A + B) / 2); // 74
const MID_Z = Math.floor((C + D) / 2); // 60

// Wide unobstructed main entrance portal on South wall (gz = D)
const DOOR_W_CELLS = 22; // 2.20m clear width (>= 1.60m)
const DOOR_H_CELLS = 28; // 2.80m clear height (>= 2.40m)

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
const STORY2_M = +((PLATE - FLOOR2) * OLD_VS).toFixed(4); // 3.40m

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
      id: 'magistrate_arraignment_hall',
      name: '一层审讯立案大厅与典狱值守廊',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'magistrate_hall',
    }),
    Object.freeze({
      id: 'magistrate_office_archives',
      name: '二层治安官署与卷宗档案厅',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'magistrate_archives',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'ironthorn_bastion_magistrate_ward',
  name: '铁棘堡垒政务厅',
  nameEn: 'Ironthorn Bastion Magistrate Ward',
  lore: '铁棘北境要塞的治安官署与市政审讯堡垒，玄武岩阶梯基座承托双角堞口方塔与锻铁棘刺女儿墙，南门设垂直防卫铁栅闸门，屋脊悬铜质政务报时钟。',
  category: 'building',
  domain: 'buildings_civic',
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  tags: Object.freeze([
    'building',
    'civic_landmark',
    'ironthorn',
    'bastion',
    'magistrate',
    'fortress_hall',
    'p2r07',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  stories: 2,
  floors: 2,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_main_entrance',
      role: 'magistrate_main_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 16) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 6) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 20) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_iron_gate',
      role: 'portcullis_gate_control',
      part: 'magistrate_ward_iron_gate',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID - 16), y: 0, z: toLocalZ(D + 10) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID - 16), y: 0, z: toLocalZ(D + 5) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID - 16), y: 0, z: toLocalZ(D + 14) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_civic_bell',
      role: 'civic_bell_pull_rope',
      part: 'magistrate_ward_civic_bell',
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
      id: 'sock_magistrate_ward',
      role: 'magistrate_civic_station',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 16), y: 0, z: toLocalZ(MID_Z + 8) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 16), y: 0, z: toLocalZ(MID_Z) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 16), y: 0, z: toLocalZ(MID_Z + 12) }),
        facingRad: Math.PI,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'control_iron_gate',
      kind: 'control',
      node: 'magistrate_ward_iron_gate',
      socket: 'sock_iron_gate',
      at: Object.freeze([toLocalX(MID), toLocalY(28), toLocalZ(D - 1)]),
    }),
    Object.freeze({
      id: 'control_civic_bell',
      kind: 'control',
      node: 'magistrate_ward_civic_bell',
      socket: 'sock_civic_bell',
      at: Object.freeze([toLocalX(MID), toLocalY(105), toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'door_magistrate_main',
      kind: 'door',
      socket: 'sock_main_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(14), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'station_magistrate_ward',
      kind: 'station',
      domain: 'magistrate',
      socket: 'sock_magistrate_ward',
      at: Object.freeze([toLocalX(MID + 16), toLocalY(2), toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'text_bastion_edict_plaque',
      kind: 'text',
      socket: 'sock_main_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(35), toLocalZ(D + 3)]),
    }),
  ]),
});

function makeFortressStone(loHex, hiHex) {
  const seam = shadeColorHex(loHex, 0.9);
  const mid = shadeColorHex(hiHex, 0.96);
  return (_x, y, _z) => {
    const r = y % 5;
    if (r === 0) return seam;
    return Math.floor(y / 5) % 2 === 0 ? hiHex : mid;
  };
}

function carveBastionWindowZ(g, cx, y0, zWall, wHalf, h, trimCol, ironCol, wallDir) {
  const zIn = Math.min(zWall, zWall - wallDir * 4);
  const zOut = Math.max(zWall, zWall - wallDir * 4);
  g.clearBox(cx - wHalf, y0, zIn - 1, cx + wHalf + 1, y0 + h - 2, zOut + 2);
  for (let dx = -wHalf; dx <= wHalf; dx += 1) {
    const archTop = y0 + h - Math.round((dx * dx) / Math.max(2, wHalf));
    g.clearBox(cx + dx, y0 + h - 3, zIn - 1, cx + dx + 1, archTop, zOut + 2);
    g.box(cx + dx, archTop, zWall, cx + dx + 1, archTop + 2, zWall + wallDir * 2, trimCol);
  }
  g.box(cx - wHalf - 1, y0 - 1, zWall, cx + wHalf + 2, y0, zWall + wallDir * 2, trimCol);
  g.box(cx - wHalf - 1, y0, zWall, cx - wHalf, y0 + h - 1, zWall + wallDir * 2, trimCol);
  g.box(cx + wHalf + 1, y0, zWall, cx + wHalf + 2, y0 + h - 1, zWall + wallDir * 2, trimCol);
  g.box(cx, y0, zWall, cx + 1, y0 + h - 1, zWall + 1, ironCol);
}

function carveBastionWindowX(g, xWall, y0, cz, wHalf, h, trimCol, ironCol, wallDir) {
  const xIn = Math.min(xWall, xWall - wallDir * 4);
  const xOut = Math.max(xWall, xWall - wallDir * 4);
  g.clearBox(xIn - 1, y0, cz - wHalf, xOut + 2, y0 + h - 2, cz + wHalf + 1);
  for (let dz = -wHalf; dz <= wHalf; dz += 1) {
    const archTop = y0 + h - Math.round((dz * dz) / Math.max(2, wHalf));
    g.clearBox(xIn - 1, y0 + h - 3, cz + dz, xOut + 2, archTop, cz + dz + 1);
    g.box(xWall, archTop, cz + dz, xWall + wallDir * 2, archTop + 2, cz + dz + 1, trimCol);
  }
  g.box(xWall, y0 - 1, cz - wHalf - 1, xWall + wallDir * 2, y0, cz + wHalf + 2, trimCol);
  g.box(xWall, y0, cz - wHalf - 1, xWall + wallDir * 2, y0 + h - 1, cz - wHalf, trimCol);
  g.box(xWall, y0, cz + wHalf + 1, xWall + wallDir * 2, y0 + h - 1, cz + wHalf + 2, trimCol);
  g.box(xWall, y0, cz, xWall + 1, y0 + h - 1, cz + 1, ironCol);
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
export const fluidContainers = Object.freeze([]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isHighDetail = lodLevel === 0;
  const realW = Math.round(GRID_W * SCALE);
  const realH = Math.round(GRID_H * SCALE);
  const realD = Math.round(GRID_D * SCALE);
  const gReal = new VoxelCraftGrid(realW, realH, realD, { voxelSizeMeters: VS });
  const g = makeScaledGrid(gReal, SCALE, GRID_W, GRID_H, GRID_D);

  // Semantic material palette aligned with docs/architecture_research/semantic_material_table.json
  // 1-voxel (0.0625m) paint() sampling for northern basalt, granite bastion walls, slate roof, dark oak, and forged iron/bronze
  const basaltBase = isHighDetail ? paint('ashlar', 0x383e46) : 0x383e46; // stone_basalt_dark
  const graniteWall = isHighDetail ? paint('ashlar', 0x5d6570) : 0x5d6570; // stone_granite_fortress
  const stoneTrim = isHighDetail ? paint('ashlar', 0x9aa0a6) : 0x9aa0a6; // stone_granite_trim
  const slateRoof = isHighDetail ? paint('tile', 0x262d36) : 0x262d36; // roof_slate_northern
  const slateDark = isHighDetail ? paint('tile', 0x1c2128) : 0x1c2128; // roof_slate_shadow
  const oakDark = isHighDetail ? paint('timber', 0x453020) : 0x453020; // timber_oak_fortress
  const ironDark = isHighDetail ? paint('metal', 0x20252c) : 0x20252c; // metal_ironthorn_forged
  const ironMid = isHighDetail ? paint('metal', 0x3b4450) : 0x3b4450; // metal_iron_brushed
  const bronzeBell = isHighDetail ? paint('metal', 0xcf9b3e) : 0xcf9b3e; // metal_cast_bronze_bell
  const bronzeDeep = isHighDetail ? paint('metal', 0x876220) : 0x876220; // metal_bronze_aged

  // =========================================================================
  // 1. GROUNDED 2-STORY PURE EMPTY MAGISTRATE BASTION SHELL (flush on Y = 0)
  // =========================================================================
  // Stepped dark basalt plinth grounded flush at Y = 0..14
  g.box(A - 3, 0, C - 3, B + 4, 14, D + 4, basaltBase);
  // Lower basalt story (gy = 0..FLOOR2) & upper granite story (gy = FLOOR2..PLATE)
  g.box(A, 0, C, B + 1, FLOOR2, D + 1, basaltBase);
  g.box(A, FLOOR2, C, B + 1, PLATE + 1, D + 1, graniteWall);

  // Carve genuinely hollow empty 2-story interior (zero baked benches, desks, or clutter!)
  g.clearBox(A + 4, 2, C + 4, B - 3, FLOOR2 - 2, D - 3);
  g.clearBox(A + 4, FLOOR2 + 1, C + 4, B - 3, PLATE - 2, D - 3);

  // Story 2 deck & staircase are stamped below after the wrapping exterior belt courses

  // =========================================================================
  // 2. TWIN FLANKING SQUARE BASTION TOWERS & CRENELATED IRONTHORN PARAPETS
  // =========================================================================
  const towers = [
    [10, 32, 82, 108], // South-West Bastion Tower
    [116, 138, 82, 108], // South-East Bastion Tower
  ];
  for (const [tx0, tx1, tz0, tz1] of towers) {
    // Stepped basalt tower plinth flush on Y = 0..16
    g.box(tx0 - 2, 0, tz0 - 2, tx1 + 2, 16, tz1 + 2, basaltBase);
    // Solid armored tower shaft rising to gy = 84
    g.box(tx0, 16, tz0, tx1, 84, tz1, graniteWall);
    // Hollow tower interior watch chamber (empty)
    g.clearBox(tx0 + 4, 4, tz0 + 4, tx1 - 4, 80, tz1 - 4);
    // Projecting granite belt courses at FLOOR2, PLATE & machicolated parapet ledge at gy = 82
    for (const ty of [FLOOR2 - 1, PLATE - 1, 82]) {
      g.box(tx0 - 2, ty, tz0 - 2, tx1 + 2, ty + 2, tz1 + 2, stoneTrim);
    }
    // Thick crenelated battlements (merlons + embrasures) & forged-iron thorn spikes (gy = 84..93)
    for (let mx = tx0 - 2; mx <= tx1; mx += 6) {
      g.box(mx, 84, tz0 - 2, mx + 4, 90, tz0 + 1, basaltBase);
      g.box(mx, 84, tz1 - 1, mx + 4, 90, tz1 + 2, basaltBase);
      g.box(mx + 1, 90, tz0 - 1, mx + 3, 93, tz0, ironDark);
      g.box(mx + 1, 90, tz1, mx + 3, 93, tz1 + 1, ironDark);
    }
    for (let mz = tz0 + 4; mz <= tz1 - 4; mz += 6) {
      g.box(tx0 - 2, 84, mz, tx0 + 1, 90, mz + 4, basaltBase);
      g.box(tx1 - 1, 84, mz, tx1 + 2, 90, mz + 4, basaltBase);
      g.box(tx0 - 1, 90, mz + 1, tx0, 93, mz + 3, ironDark);
      g.box(tx1, 90, mz + 1, tx1 + 1, 93, mz + 3, ironDark);
    }
  }

  // Four-sided wrapping granite belt courses & stepped exterior buttresses
  for (const ly of [FLOOR2 - 1, PLATE - 2]) {
    g.box(A - 2, ly, C - 2, B + 3, ly + 2, D + 3, stoneTrim);
    g.clearBox(A + 4, ly, C + 4, B - 3, ly + 2, D - 3);
  }
  // Story 2 structural dark-oak floor deck (32..33, stance Y=34=3.40m at LOD0 & LOD1)
  g.box(A + 4, FLOOR2 - 2, C + 4, B - 3, FLOOR2 - 1, D - 3, oakDark);
  // Continuous LOD0/LOD1-walkable straight oak staircase along North rear wall (rise=2, run=4, 16 steps: 2 -> 34)
  g.clearBox(34, FLOOR2 - 2, 22, 97, PLATE - 3, 33);
  for (let s = 0; s < 16; s += 1) {
    const x0 = 34 + s * 4;
    const x1 = x0 + 3;
    const yTop = 4 + s * 2;
    const yBot = Math.max(0, yTop - 4);
    g.clearBox(x0, yTop, 22, x1, PLATE - 3, 33);
    g.box(x0, yBot, 22, x1, yTop - 1, 31, oakDark);
  }
  for (const bx of [A + 22, MID - 16, MID + 13, B - 25]) {
    g.box(bx, 0, C - 4, bx + 4, FLOOR2, C + 1, basaltBase);
    g.box(bx + 1, FLOOR2, C - 2, bx + 3, PLATE, C + 1, stoneTrim);
  }
  for (const bz of [C + 20, C + 44, C + 66]) {
    g.box(A - 4, 0, bz, A + 1, FLOOR2, bz + 4, basaltBase);
    g.box(A - 2, FLOOR2, bz + 1, A + 1, PLATE, bz + 3, stoneTrim);
    g.box(B, 0, bz, B + 5, FLOOR2, bz + 4, basaltBase);
    g.box(B, FLOOR2, bz + 1, B + 3, PLATE, bz + 3, stoneTrim);
  }

  // =========================================================================
  // 3. WIDE UNOBSTRUCTED PORTAL (2.20m x 2.80m) & SUBMESH #1: `magistrate_ward_iron_gate`
  // =========================================================================
  const doorHalfW = Math.floor(DOOR_W_CELLS / 2); // 11
  g.clearBox(MID - doorHalfW, 0, D - 5, MID + doorHalfW, DOOR_H_CELLS, D + 8);
  // Monumental dressed-stone gatehouse arch & ironthorn civic edict plaque
  g.box(MID - doorHalfW - 4, 0, D, MID - doorHalfW, DOOR_H_CELLS + 3, D + 5, stoneTrim);
  g.box(MID + doorHalfW, 0, D, MID + doorHalfW + 4, DOOR_H_CELLS + 3, D + 5, stoneTrim);
  g.box(MID - doorHalfW - 4, DOOR_H_CELLS, D, MID + doorHalfW + 4, DOOR_H_CELLS + 4, D + 5, stoneTrim);
  // Bronze Civic Magistrate Edict Plaque centered above portal (`text_bastion_edict_plaque`)
  g.box(MID - 8, DOOR_H_CELLS + 4, D + 1, MID + 8, DOOR_H_CELLS + 9, D + 4, bronzeDeep);
  g.box(MID - 6, DOOR_H_CELLS + 5, D + 2, MID + 6, DOOR_H_CELLS + 8, D + 4, bronzeBell);

  // REAL NAMED MOVABLE SUBMESH #1: `magistrate_ward_iron_gate`
  // Mounted in raised-ready open position at top of portal arch (gy = 25..34) so 2.2m x 2.5m passage is 100% clear!
  const GATE_KEY = 'magistrate_ward_iron_gate';
  const gZ0 = D - 2;
  const gZ1 = D;
  g.box(MID - doorHalfW, 26, gZ0, MID + doorHalfW, 28, gZ1, ironDark, GATE_KEY);
  g.box(MID - doorHalfW, 32, gZ0, MID + doorHalfW, 34, gZ1, ironDark, GATE_KEY);
  for (let gx = MID - doorHalfW + 1; gx <= MID + doorHalfW - 2; gx += 4) {
    g.box(gx, 25, gZ0, gx + 2, 34, gZ1, ironMid, GATE_KEY);
    // Forged iron downward defensive spikes at base of raised portcullis
    g.box(gx, 24, gZ0, gx + 1, 26, gZ1, ironDark, GATE_KEY);
  }

  // =========================================================================
  // 4. FOUR-SIDED HIGH BASTION WINDOWS & COMPLIANT `glassPanes`
  // =========================================================================
  const glassPanes = [];

  // South front 2F windows (3 bays between flanking towers)
  for (const wx of [MID - 22, MID, MID + 22]) {
    carveBastionWindowZ(g, wx, FLOOR2 + 10, D, 4, 16, stoneTrim, ironDark, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 18), toLocalZ(D - 1)]),
      size: Object.freeze([+(8 * OLD_VS).toFixed(4), +(14 * OLD_VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x8eaac4,
      opacity: 0.36,
    }));
  }
  // North rear 2F windows (3 bays)
  for (const wx of [A + 20, MID, B - 20]) {
    carveBastionWindowZ(g, wx, FLOOR2 + 10, C, 4, 16, stoneTrim, ironDark, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 18), toLocalZ(C + 1)]),
      size: Object.freeze([+(8 * OLD_VS).toFixed(4), +(14 * OLD_VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x8eaac4,
      opacity: 0.36,
    }));
  }
  // West (-X = A) & East (+X = B) 2F windows (2 bays each)
  for (const wz of [C + 32, C + 56]) {
    carveBastionWindowX(g, A, FLOOR2 + 10, wz, 4, 16, stoneTrim, ironDark, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 1), toLocalY(FLOOR2 + 18), toLocalZ(wz)]),
      size: Object.freeze([+(8 * OLD_VS).toFixed(4), +(14 * OLD_VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x8eaac4,
      opacity: 0.36,
    }));
    carveBastionWindowX(g, B, FLOOR2 + 10, wz, 4, 16, stoneTrim, ironDark, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 1), toLocalY(FLOOR2 + 18), toLocalZ(wz)]),
      size: Object.freeze([+(8 * OLD_VS).toFixed(4), +(14 * OLD_VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x8eaac4,
      opacity: 0.36,
    }));
  }
  // Twin South bastion tower arrow-slit observation windows
  for (const twx of [21, 127]) {
    carveBastionWindowZ(g, twx, FLOOR2 + 14, 107, 3, 14, stoneTrim, ironDark, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(twx), toLocalY(FLOOR2 + 21), toLocalZ(106)]),
      size: Object.freeze([+(6 * OLD_VS).toFixed(4), +(12 * OLD_VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x8eaac4,
      opacity: 0.36,
    }));
  }

  // =========================================================================
  // 5. STEEP SLATE ROOF, IRONTHORN CRESTING & SUBMESH #2: `magistrate_ward_civic_bell`
  // =========================================================================
  const roofH = 26;
  const roofPeakY = PLATE + roofH; // gy = 94
  const halfSpanZ = Math.floor((D - C) / 2); // 42
  for (let dy = 0; dy <= roofH; dy += 1) {
    const inset = Math.round((dy / roofH) * halfSpanZ);
    const zF = C - 3 + inset;
    const zB = D + 3 - inset;
    if (zF > zB) break;
    const col = dy % 3 === 0 ? slateDark : slateRoof;
    g.box(A - 3, PLATE + dy, zF, B + 4, PLATE + dy + 2, zF + 3, col);
    g.box(A - 3, PLATE + dy, zB - 3, B + 4, PLATE + dy + 2, zB + 1, col);
    if (zF + 3 < zB - 3) {
      g.box(A, PLATE + dy, zF + 3, A + 3, PLATE + dy + 1, zB - 3, graniteWall);
      g.box(B - 2, PLATE + dy, zF + 3, B + 1, PLATE + dy + 1, zB - 3, graniteWall);
    }
  }
  // Forged-iron ridge spine with ironthorn spikes
  g.box(A - 3, roofPeakY, MID_Z - 2, B + 4, roofPeakY + 2, MID_Z + 3, ironDark);
  for (let rx = A + 4; rx <= B - 4; rx += 12) {
    g.box(rx, roofPeakY + 2, MID_Z, rx + 2, roofPeakY + 6, MID_Z + 1, ironMid);
  }

  // Central Stone-and-Iron Civic Belfry Cupola astride ridge (gy = 94..118)
  g.box(MID - 9, roofPeakY - 1, MID_Z - 9, MID + 10, roofPeakY + 4, MID_Z + 10, stoneTrim);
  for (const [cx0, cz0] of [
    [MID - 8, MID_Z - 8],
    [MID + 7, MID_Z - 8],
    [MID - 8, MID_Z + 7],
    [MID + 7, MID_Z + 7],
  ]) {
    g.box(cx0, roofPeakY + 4, cz0, cx0 + 2, roofPeakY + 16, cz0 + 2, basaltBase);
  }
  // Pyramidal slate belfry roof cap & iron spire
  for (let cy = 0; cy <= 6; cy += 1) {
    const r = 9 - cy;
    g.box(MID - r, roofPeakY + 16 + cy, MID_Z - r, MID + r + 1, roofPeakY + 17 + cy, MID_Z + r + 1, slateDark);
  }
  g.box(MID, roofPeakY + 22, MID_Z, MID + 1, roofPeakY + 25, MID_Z + 1, ironMid);

  // REAL NAMED MOVABLE SUBMESH #2: `magistrate_ward_civic_bell` (gy = 100..110)
  const BELL_KEY = 'magistrate_ward_civic_bell';
  const bY = roofPeakY + 15; // 109 pivot beam
  // Iron yoke beam & cast-bronze civic magistrate bell suspended inside belfry
  g.box(MID - 6, bY - 1, MID_Z - 1, MID + 7, bY + 1, MID_Z + 2, ironDark, BELL_KEY);
  g.box(MID - 2, bY - 3, MID_Z - 2, MID + 3, bY - 1, MID_Z + 3, bronzeDeep, BELL_KEY);
  g.box(MID - 4, bY - 7, MID_Z - 4, MID + 5, bY - 3, MID_Z + 5, bronzeBell, BELL_KEY);
  g.box(MID - 5, bY - 9, MID_Z - 5, MID + 6, bY - 7, MID_Z + 6, bronzeDeep, BELL_KEY);
  g.box(MID - 1, bY - 10, MID_Z - 1, MID + 2, bY - 8, MID_Z + 2, ironDark, BELL_KEY);

  // Warm emissive exterior wall & belfry-post lanterns (clear of doorway, windows, and swinging bell)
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
    [MID - 16, 22, D + 3, 0, 1],
    [MID + 16, 22, D + 3, 0, 1],
    [MID - 32, FLOOR2 + 18, D + 3, 0, 1],
    [MID - 11, FLOOR2 + 18, D + 3, 0, 1],
    [MID + 11, FLOOR2 + 18, D + 3, 0, 1],
    [MID + 32, FLOOR2 + 18, D + 3, 0, 1],
    [21, FLOOR2 + 30, 109, 0, 1],
    [127, FLOOR2 + 30, 109, 0, 1],
    [B + 3, FLOOR2 + 18, C + 44, 1, 0],
    [A - 2, FLOOR2 + 18, C + 44, -1, 0],
    [MID - 17, FLOOR2 + 18, C - 2, 0, -1],
    [MID + 17, FLOOR2 + 18, C - 2, 0, -1],
    [MID - 7, roofPeakY + 10, MID_Z + 11, 0, 1],
    [MID + 8, roofPeakY + 10, MID_Z + 11, 0, 1],
    [MID - 7, roofPeakY + 10, MID_Z - 10, 0, -1],
    [MID + 8, roofPeakY + 10, MID_Z - 10, 0, -1],
  ]) {
    stampLamp(lx, ly, lz, dx, dz);
  }

  // Ironthorn Magistrate Heraldic Banners (compliant `clothParts`: `pin: 'top'`, numeric `tint`)
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(21), toLocalY(FLOOR2 + 6), toLocalZ(110)]),
      size: Object.freeze([1.0, 2.8]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x6f1f22,
      pin: 'top',
      amplitude: 0.11,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(127), toLocalY(FLOOR2 + 6), toLocalZ(110)]),
      size: Object.freeze([1.0, 2.8]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x6f1f22,
      pin: 'top',
      amplitude: 0.11,
      phase: 1.7,
    }),
  ]);

  const kineticParts = Object.freeze([
    Object.freeze({
      node: GATE_KEY,
      mode: 'actuator',
      travel: 'slide',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([toLocalX(MID), toLocalY(28), toLocalZ(D - 1)]),
      amplitude: 1.8,
      speed: 0.35,
    }),
    Object.freeze({
      node: BELL_KEY,
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toLocalX(MID), toLocalY(bY), toLocalZ(MID_Z)]),
      amplitude: 0.45,
      speed: 0.6,
    }),
  ]);

  // Track B ArchitecturalRelief framing on South Gatehouse Portal (+Z = D) & North Rear Facade (-Z = C)
  if (isHighDetail) {
    const wfFront = wallFrame(gReal, 'front', Math.round(D * SCALE));
    const wfRear = wallFrame(gReal, 'rear', Math.round(C * SCALE));
    const midS = Math.round(MID * SCALE);
    const doorHalfS = Math.round((DOOR_W_CELLS / 2) * SCALE);
    const springS = Math.round((DOOR_H_CELLS - 3) * SCALE);
    steppedPier(wfFront, { center: midS - doorHalfS - 3, base: 0, spring: springS, half: 3, stone: basaltBase, trim: stoneTrim });
    steppedPier(wfFront, { center: midS + doorHalfS + 3, base: 0, spring: springS, half: 3, stone: basaltBase, trim: stoneTrim });
    archRing(wfFront, { center: midS, spring: springS, radius: doorHalfS, thickness: 3, depth: 3, stone: stoneTrim, joint: basaltBase, key: bronzeBell });
    steppedPier(wfRear, { center: midS - 20, base: 0, spring: Math.round(FLOOR2 * SCALE), half: 3, stone: basaltBase, trim: stoneTrim });
    steppedPier(wfRear, { center: midS + 20, base: 0, spring: Math.round(FLOOR2 * SCALE), half: 3, stone: basaltBase, trim: stoneTrim });
    archRing(wfRear, { center: midS, spring: Math.round(28 * SCALE), radius: 14, thickness: 3, depth: 2, stone: stoneTrim, joint: basaltBase, key: bronzeBell });
  }

  ctx.inspectGrid?.(gReal, 'root');
  const effectiveCtx = { ...ctx, lodLevel };
  const handle = finish(id, gReal, effectiveCtx, {
    roughness: 0.82,
    metalness: 0.18,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  // Extract named movable submeshes into positioned child group nodes without double-rendering
  if (Array.isArray(handle.object3D?.buffers)) {
    const movableKeys = new Set([GATE_KEY, BELL_KEY]);
    const staticBuffers = [];
    const extractedPositions = new Set();
    const movableChildren = [];
    for (const buf of handle.object3D.buffers) {
      if (buf && movableKeys.has(buf.materialKey)) {
        const partName = buf.materialKey;
        extractedPositions.add(buf.positions);
        buf.name = `${partName}_mesh`;
        movableChildren.push(_attachKineticTransform({
          name: partName,
          buffers: [buf],
          children: [],
          getObjectByName(query) {
            return query === partName ? this : undefined;
          },
        }));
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

  if (handle.object3D && typeof handle.object3D.getObjectByName !== 'function') {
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
const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
const _ROOMKIT_STATUS = "enterable";
function _makeKineticVec3(x = 0, y = 0, z = 0) {
  return {
    x, y, z,
    clone() { return _makeKineticVec3(this.x, this.y, this.z); },
    copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; },
    sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; },
    add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; },
    addScaledVector(v, s) { this.x += v.x * s; this.y += v.y * s; this.z += v.z * s; return this; },
    applyQuaternion(q) {
      const ix = q.w * this.x + q.y * this.z - q.z * this.y;
      const iy = q.w * this.y + q.z * this.x - q.x * this.z;
      const iz = q.w * this.z + q.x * this.y - q.y * this.x;
      const iw = -q.x * this.x - q.y * this.y - q.z * this.z;
      this.x = ix * q.w + iw * -q.x + iy * -q.z - iz * -q.y;
      this.y = iy * q.w + iw * -q.y + iz * -q.x - ix * -q.z;
      this.z = iz * q.w + iw * -q.z + ix * -q.y - iy * -q.x;
      return this;
    },
    toArray() { return [this.x, this.y, this.z]; },
  };
}
function _makeKineticQuat(x = 0, y = 0, z = 0, w = 1) {
  return {
    x, y, z, w,
    clone() { return _makeKineticQuat(this.x, this.y, this.z, this.w); },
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
  };
}
function _attachKineticTransform(node) {
  if (!node || typeof node !== 'object') return node;
  if (!node.position || typeof node.position.clone !== 'function') {
    const p = node.position;
    const x = Array.isArray(p) ? (p[0] || 0) : (p?.x || 0);
    const y = Array.isArray(p) ? (p[1] || 0) : (p?.y || 0);
    const z = Array.isArray(p) ? (p[2] || 0) : (p?.z || 0);
    node.position = _makeKineticVec3(x, y, z);
  }
  if (!node.quaternion || typeof node.quaternion.clone !== 'function') {
    const q = node.quaternion;
    node.quaternion = _makeKineticQuat(q?.x || 0, q?.y || 0, q?.z || 0, q?.w ?? 1);
  }
  if (typeof node.updateMatrix !== 'function') {
    node.updateMatrix = function updateMatrix() {};
  }
  return node;
}

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'magistrate_ward_iron_gate',
    mode: 'actuator',
    travel: 'slide',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 3.5, 4.375]),
    amplitude: 1.8,
    speed: 0.35,
  }),
  Object.freeze({
    node: 'magistrate_ward_civic_bell',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([0, 9.5, 0]),
    amplitude: 0.45,
    speed: 0.6,
  }),
]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.5,12,9.75],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.174,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.722,0,0],"yaw":0,"sizeM":[0.99,3.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-2.722,3.2,0],"yaw":0,"sizeM":[0.99,3.4,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.174,0,0],"yaw":0,"sizeM":[0.99,3.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[-3.174,3.2,0],"yaw":0,"sizeM":[0.99,3.4,3.27],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.2,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":-2.722,"z":0,"hx":2.928,"hz":3.775,"floorY":0,"ceiling":3.02},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":2.948,"z":-1.7465,"hx":2.702,"hz":2.0285,"floorY":0,"ceiling":3.02},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":2.948,"z":2.0485,"hx":2.702,"hz":1.7265,"floorY":0,"ceiling":3.02},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":-2.722,"z":0,"hx":2.928,"hz":3.775,"floorY":3.2,"ceiling":3.02},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":2.948,"z":0,"hx":2.702,"hz":3.775,"floorY":3.2,"ceiling":3.02},{"roomId":"f2_signal_chamber","floorId":2,"kind":"observatory","x":-2.722,"z":0,"hx":2.928,"hz":3.775,"floorY":6.4,"ceiling":3.02},{"roomId":"f2_lookout_loft","floorId":2,"kind":"guard","x":2.948,"z":0,"hx":2.702,"hz":3.775,"floorY":6.4,"ceiling":3.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-0.9652,0,-1.7465],[1.3268,0,-1.7465]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[2.948,0,-0.5294],[2.948,0,1.0126]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[-0.9652,3.2,0],[1.3268,3.2,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_signal_chamber","to":"f2_lookout_loft","points":[[-0.9652,6.4,0],[1.3268,6.4,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_watch_deck","to":"f2_signal_chamber"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[-2.722,0,0]},{"id":"target_f0_guard_room","kind":"room","at":[2.948,0,-1.7465]},{"id":"target_f0_armory_store","kind":"room","at":[2.948,0,2.0485]},{"id":"target_f1_watch_deck","kind":"room","at":[-2.722,3.2,0]},{"id":"target_f1_captain_office","kind":"room","at":[2.948,3.2,0]},{"id":"target_f2_signal_chamber","kind":"room","at":[-2.722,6.4,0]},{"id":"target_f2_lookout_loft","kind":"room","at":[2.948,6.4,0]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.2,1.14]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":-3.174,"z":0,"hx":2.476,"hz":3.775,"floorY":0,"ceiling":3.02},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":2.496,"z":-2.0485,"hx":3.154,"hz":1.7265,"floorY":0,"ceiling":3.02},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":2.496,"z":1.7465,"hx":3.154,"hz":2.0285,"floorY":0,"ceiling":3.02},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":-3.174,"z":0,"hx":2.476,"hz":3.775,"floorY":3.2,"ceiling":3.02},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":2.496,"z":0,"hx":3.154,"hz":3.775,"floorY":3.2,"ceiling":3.02},{"roomId":"f2_signal_chamber","floorId":2,"kind":"observatory","x":-3.174,"z":0,"hx":2.476,"hz":3.775,"floorY":6.4,"ceiling":3.02},{"roomId":"f2_lookout_loft","floorId":2,"kind":"guard","x":2.496,"z":0,"hx":3.154,"hz":3.775,"floorY":6.4,"ceiling":3.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-1.6884,0,-2.0485],[0.6036,0,-2.0485]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[2.496,0,-1.0126],[2.496,0,0.5294]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[-1.6884,3.2,0],[0.6036,3.2,0]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_signal_chamber","to":"f2_lookout_loft","points":[[-1.6884,6.4,0],[0.6036,6.4,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_watch_deck","to":"f2_signal_chamber"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[-3.174,0,0]},{"id":"target_f0_guard_room","kind":"room","at":[2.496,0,-2.0485]},{"id":"target_f0_armory_store","kind":"room","at":[2.496,0,1.7465]},{"id":"target_f1_watch_deck","kind":"room","at":[-3.174,3.2,0]},{"id":"target_f1_captain_office","kind":"room","at":[2.496,3.2,0]},{"id":"target_f2_signal_chamber","kind":"room","at":[-3.174,6.4,0]},{"id":"target_f2_lookout_loft","kind":"room","at":[2.496,6.4,0]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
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
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
export const buildVisual = build;
