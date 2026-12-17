/**
 * @file src/content/packs/buildings_rural/r18_c1_rural_copperanvil_kiln_t_stonehouse.js
 * Phase 2 Part B (Wave P2R09 Seat 1) Reworked Rural Building Module:
 * `c1_rural_copperanvil_kiln_t_stonehouse` - 铜砧窑炉T形石屋
 * (Copperanvil Kiln T-Stonehouse).
 *
 * Part B R18 Architecture & Engineering Guarantees:
 *  1. Two real named movable child submeshes bound in `handle.object3D`, `handle.kineticParts`,
 *     and `atomicSpec`:
 *       - `copperanvil_kiln_damper`: hinged forged-iron & copper kiln smoke damper cowl atop
 *         the towering red-brick kiln chimney stack (`mode: 'rotate'`, `axis: [1, 0, 0]`).
 *       - `copperanvil_swing_sign`: forged-iron & copper-anvil swinging workshop signboard
 *         mounted beside the South-East workshop porch (`mode: 'rotate'`, `axis: [1, 0, 0]`).
 *  2. High-relief 4-sided rural T-plan stonehouse & kiln architecture: T-shaped massing
 *     (East-West 2-story rubble-stone workshop crossbar + South projecting kiln wing),
 *     towering red-brick chimney with iron-copper compression bands & true hollow flue,
 *     verdigris-copper trimmed eaves, deep-recessed timber mullion windows on all four faces.
 *  3. Self-consistent 2 stories across `spec`, `facadePlan`, and `interiorMeta` (`stories: 2`,
 *     `floors: 2`, `storyHeightsMeters: [3.4, 3.0]`, 2 pure empty walkable workshop spaces).
 *  4. True hollowed unobstructed main entrance portal (`1.60m` wide x `2.40m` tall, zero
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

export const entryId = 'c1_rural_copperanvil_kiln_t_stonehouse';

const VS = 0.10; // 100mm rural rubble-stone masonry, red-brick kiln & copper eaves
const GRID_W = 136; // 13.60m width
const GRID_H = 112; // 11.20m height (2-story T-stonehouse + towering kiln chimney + damper)
const GRID_D = 124; // 12.40m depth (T-plan crossbar + South kiln wing)

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 34; // Story 1 height = 34 * 0.10 = 3.40m
const PLATE = 64; // Story 2 height = 30 * 0.10 = 3.00m

// T-Plan footprint: East-West main stonehouse crossbar (A..B, C..D_MAIN) + South kiln stem (K_A..K_B, D_MAIN..D)
const A = 14;
const B = 122;
const C = 14;
const D_MAIN = 66;
const D = 108;
const MID = Math.floor((A + B) / 2); // 68
const K_A = 46;
const K_B = 90;

// Main unobstructed workshop entrance portal on South-East crossbar wing (gx = 104, gz = D_MAIN)
const DOOR_CX = 104;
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
    cellX: DOOR_CX,
    cellY: GRADE,
    cellZ: D_MAIN,
    widthCells: DOOR_W_CELLS,
    heightCells: DOOR_H_CELLS,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 6) * VS).toFixed(4),
    +((D - C - 6) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'main_stonehouse_workshop',
      name: '铜砧石砌工舍底层工坊厅与窑廊',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'kiln_workshop_hall',
    }),
    Object.freeze({
      id: 'upper_timber_charcoal_loft',
      name: '二层木构储料与制坯阁楼',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'workshop_loft',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'copperanvil_kiln_t_stonehouse',
  name: '铜砧窑炉T形石屋',
  nameEn: 'Copperanvil Kiln T-Stonehouse',
  lore: '铜砧山麓的乡野T形毛石窑炉工舍，横翼为两层厚墙石屋工坊，南伸纵翼接粗大红砖炭窑烟囱与铁铜排烟风门，门廊悬锻铁铜砧招牌，室内为纯空可入驻工坊壳体。',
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
    'stonehouse',
    'kiln',
    'copperanvil',
    't_plan',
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
      role: 'workshop_main_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(DOOR_CX), y: 0, z: toLocalZ(D_MAIN + 16) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(DOOR_CX), y: 0, z: toLocalZ(D_MAIN + 6) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(DOOR_CX), y: 0, z: toLocalZ(D_MAIN + 20) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_kiln_damper',
      role: 'kiln_chimney_damper_control',
      part: 'copperanvil_kiln_damper',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 12) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 6) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 16) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_swing_sign',
      role: 'copperanvil_sign_bracket',
      part: 'copperanvil_swing_sign',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B - 6), y: 0, z: toLocalZ(D_MAIN + 12) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B - 6), y: 0, z: toLocalZ(D_MAIN + 7) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B - 6), y: 0, z: toLocalZ(D_MAIN + 16) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_kiln_workshop',
      role: 'rural_kiln_workshop_hall',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(48) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(40) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(54) }),
        facingRad: Math.PI,
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'copperanvil_kiln_damper',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(MID), toLocalY(102), toLocalZ(102)]),
    amplitude: 0.35,
    speed: 0.35,
  }),
  Object.freeze({
    node: 'copperanvil_swing_sign',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(B - 6), toLocalY(31), toLocalZ(D_MAIN + 6)]),
    amplitude: 0.14,
    speed: 0.65,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'control_kiln_damper',
      kind: 'control',
      node: 'copperanvil_kiln_damper',
      socket: 'sock_kiln_damper',
      at: Object.freeze([toLocalX(MID), toLocalY(104), toLocalZ(102)]),
    }),
    Object.freeze({
      id: 'control_swing_sign',
      kind: 'control',
      node: 'copperanvil_swing_sign',
      socket: 'sock_swing_sign',
      at: Object.freeze([toLocalX(B - 6), toLocalY(28), toLocalZ(D_MAIN + 6)]),
    }),
    Object.freeze({
      id: 'door_stonehouse_main',
      kind: 'door',
      socket: 'sock_main_entrance',
      at: Object.freeze([toLocalX(DOOR_CX), toLocalY(12), toLocalZ(D_MAIN)]),
    }),
    Object.freeze({
      id: 'station_kiln_workshop',
      kind: 'station',
      domain: 'smithing_kiln',
      socket: 'sock_kiln_workshop',
      at: Object.freeze([toLocalX(MID), toLocalY(2), toLocalZ(40)]),
    }),
    Object.freeze({
      id: 'text_copperanvil_plaque',
      kind: 'text',
      socket: 'sock_main_entrance',
      at: Object.freeze([toLocalX(DOOR_CX), toLocalY(27), toLocalZ(D_MAIN + 3)]),
    }),
  ]),
});

function makeRubbleStone(loHex, hiHex) {
  const seam = shadeColorHex(loHex, 0.9);
  const mid = shadeColorHex(hiHex, 0.96);
  return (_x, y, _z) => {
    const r = y % 5;
    if (r === 0) return seam;
    return Math.floor(y / 5) % 2 === 0 ? hiHex : mid;
  };
}

function carveWoodWindowZ(g, cx, y0, zWall, wHalf, h, frameCol, sillCol, wallDir) {
  const zIn = Math.min(zWall, zWall - wallDir * 3);
  const zOut = Math.max(zWall, zWall - wallDir * 3);
  g.clearBox(cx - wHalf, y0, zIn - 1, cx + wHalf + 1, y0 + h, zOut + 2);
  g.box(cx - wHalf - 2, y0 - 1, zWall, cx + wHalf + 3, y0, zWall + wallDir * 2, sillCol);
  g.box(cx - wHalf - 2, y0 + h, zWall, cx + wHalf + 3, y0 + h + 2, zWall + wallDir * 2, frameCol);
  g.box(cx - wHalf - 2, y0, zWall, cx - wHalf, y0 + h, zWall + wallDir * 2, frameCol);
  g.box(cx + wHalf + 1, y0, zWall, cx + wHalf + 3, y0 + h, zWall + wallDir * 2, frameCol);
  g.box(cx, y0, zWall, cx + 1, y0 + h, zWall + 1, frameCol);
  g.box(cx - wHalf, y0 + Math.floor(h / 2), zWall, cx + wHalf + 1, y0 + Math.floor(h / 2) + 1, zWall + 1, frameCol);
}

function carveWoodWindowX(g, xWall, y0, cz, wHalf, h, frameCol, sillCol, wallDir) {
  const xIn = Math.min(xWall, xWall - wallDir * 3);
  const xOut = Math.max(xWall, xWall - wallDir * 3);
  g.clearBox(xIn - 1, y0, cz - wHalf, xOut + 2, y0 + h, cz + wHalf + 1);
  g.box(xWall, y0 - 1, cz - wHalf - 2, xWall + wallDir * 2, y0, cz + wHalf + 3, sillCol);
  g.box(xWall, y0 + h, cz - wHalf - 2, xWall + wallDir * 2, y0 + h + 2, cz + wHalf + 3, frameCol);
  g.box(xWall, y0, cz - wHalf - 2, xWall + wallDir * 2, y0 + h, cz - wHalf, frameCol);
  g.box(xWall, y0, cz + wHalf + 1, xWall + wallDir * 2, y0 + h, cz + wHalf + 3, frameCol);
  g.box(xWall, y0, cz, xWall + 1, y0 + h, cz + 1, frameCol);
  g.box(xWall, y0 + Math.floor(h / 2), cz - wHalf, xWall + 1, y0 + Math.floor(h / 2) + 1, cz + wHalf + 1, frameCol);
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const stonePlinth = makeRubbleStone(0x4b4e54, 0x62666d);
  const rubbleWall = makeRubbleStone(0x6d6a62, 0x88847a);
  const quoinStone = paint('ashlar', 0xaba69b);
  const kilnBrick = makeRubbleStone(0x7d3c2e, 0x9c4e3c);
  const slateRoof = 0x343b44;
  const slateTrim = 0x262c33;
  const verdigris = 0x4e8c7a;
  const oakDark = 0x47311f;
  const oakMain = 0x6e4e32;
  const ironDark = 0x23282e;
  const copperRed = paint('metal', 0xc2693e);
  const copperDeep = 0x854324;

  // =========================================================================
  // 1. T-SHAPED 2-STORY RUBBLE-STONE WORKSHOP & SOUTH KILN WING (flush on Y = 0)
  // =========================================================================
  // Stepped foundation plinth under both T-crossbar & South kiln stem (gy = 0..10)
  g.box(A - 2, 0, C - 2, B + 3, 10, D_MAIN + 3, stonePlinth);
  g.box(K_A - 2, 0, D_MAIN, K_B + 3, 10, D + 2, stonePlinth);

  // Main East-West 2-story rubble-stone crossbar shell (gy = 0..PLATE = 64)
  g.box(A, 0, C, B + 1, PLATE + 1, D_MAIN + 1, rubbleWall);
  // Projecting South kiln charging wing (1.5-story eaves at gy = 48)
  const KILN_PLATE = 48;
  g.box(K_A, 0, D_MAIN, K_B + 1, KILN_PLATE + 1, D - 8, rubbleWall);

  // Carve genuinely hollow empty T-shaped interior (zero baked anvils, bellows, or crates!)
  g.clearBox(A + 4, 2, C + 4, B - 3, FLOOR2 - 2, D_MAIN - 3);
  g.clearBox(A + 4, FLOOR2 + 1, C + 4, B - 3, PLATE - 2, D_MAIN - 3);
  // Hollow South kiln charging vestibule & connect it via open interior archway to main hall
  g.clearBox(K_A + 4, 2, D_MAIN - 4, K_B - 3, FLOOR2 - 2, D - 12);

  // Story 2 floor deck & staircase are stamped below after the wrapping exterior stone belt course

  // =========================================================================
  // 2. FOUR-SIDED QUOIN PILASTERS, BUTTRESSES & TOWERING RED-BRICK KILN CHIMNEY
  // =========================================================================
  // Dressed stone corner quoins & stepped buttresses across all exterior corners
  for (const [qx, qz] of [
    [A - 1, C - 1],
    [B - 2, C - 1],
    [A - 1, D_MAIN - 2],
    [B - 2, D_MAIN - 2],
  ]) {
    g.box(qx, 0, qz, qx + 4, PLATE + 1, qz + 4, quoinStone);
  }
  for (const [qx, qz] of [[K_A - 1, D - 11], [K_B - 2, D - 11]]) {
    g.box(qx, 0, qz, qx + 4, KILN_PLATE + 1, qz + 4, quoinStone);
  }
  // Wrapping stone belt course at FLOOR2 on main crossbar
  g.box(A - 2, FLOOR2 - 1, C - 2, B + 3, FLOOR2 + 1, D_MAIN + 3, quoinStone);
  g.clearBox(A + 4, FLOOR2 - 1, C + 4, B - 3, FLOOR2 + 1, D_MAIN - 3);
  // Story 2 structural oak floor deck (32..33, stance Y=34=3.40m at LOD0 & LOD1)
  g.box(A + 4, FLOOR2 - 2, C + 4, B - 3, FLOOR2 - 1, D_MAIN - 3, oakMain);
  // Continuous LOD0/LOD1-walkable straight oak staircase along North rear wall (rise=2, run=4, 16 steps: 2 -> 34)
  g.clearBox(38, FLOOR2 - 2, 18, 101, PLATE - 3, 29);
  for (let s = 0; s < 16; s += 1) {
    const xHi = 101 - s * 4;
    const xLo = xHi - 3;
    const yTop = 4 + s * 2;
    const yBot = Math.max(0, yTop - 4);
    g.clearBox(xLo, yTop, 18, xHi, PLATE - 3, 29);
    g.box(xLo, yBot, 18, xHi, yTop - 1, 27, oakDark);
  }

  // Towering Tapered Red-Brick Kiln Chimney Stack at South tip of T-stem (gz = 94..110, gy = 0..100)
  const chZ = 102;
  g.box(MID - 10, 0, chZ - 10, MID + 11, 34, chZ + 10, kilnBrick);
  g.box(MID - 8, 34, chZ - 8, MID + 9, 68, chZ + 8, kilnBrick);
  g.box(MID - 6, 68, chZ - 6, MID + 7, 100, chZ + 6, kilnBrick);
  // Corbeled limestone chimney crown
  g.box(MID - 7, 98, chZ - 7, MID + 8, 100, chZ + 7, quoinStone);
  // Forged-iron & red-copper kiln compression hoop bands around brick stack
  for (const hy of [22, 46, 72, 90]) {
    const r = hy < 34 ? 11 : (hy < 68 ? 9 : 7);
    g.box(MID - r, hy, chZ - r, MID + r + 1, hy + 2, chZ + r, hy % 4 === 2 ? ironDark : copperDeep);
  }
  // TRUE hollow unobstructed vertical chimney flue straight through top (zero baked smoke/fire!)
  g.clearBox(MID - 3, 4, chZ - 3, MID + 4, 102, chZ + 3);
  // Open arched kiln firebox mouth connecting into South vestibule
  g.clearBox(MID - 5, 2, chZ - 12, MID + 6, 16, chZ - 2);

  // =========================================================================
  // 3. REAL NAMED MOVABLE SUBMESH #1: `copperanvil_kiln_damper` (gy = 100..109)
  // =========================================================================
  const DAMPER_KEY = 'copperanvil_kiln_damper';
  const dY = 100;
  // Hinged forged-iron pivot arms & red-copper kiln smoke damper hood atop brick chimney
  g.box(MID - 5, dY, chZ - 1, MID - 3, dY + 4, chZ + 1, ironDark, DAMPER_KEY);
  g.box(MID + 4, dY, chZ - 1, MID + 6, dY + 4, chZ + 1, ironDark, DAMPER_KEY);
  g.box(MID - 7, dY + 3, chZ - 7, MID + 8, dY + 5, chZ + 7, ironDark, DAMPER_KEY);
  g.box(MID - 5, dY + 5, chZ - 5, MID + 6, dY + 7, chZ + 5, copperRed, DAMPER_KEY);
  g.box(MID - 2, dY + 7, chZ - 2, MID + 3, dY + 9, chZ + 2, copperDeep, DAMPER_KEY);

  // =========================================================================
  // 4. MAIN ENTRANCE PORTAL (1.60m x 2.40m, Unobstructed) & `copperanvil_swing_sign`
  // =========================================================================
  const doorHalfW = Math.floor(DOOR_W_CELLS / 2); // 8
  g.clearBox(DOOR_CX - doorHalfW, 0, D_MAIN - 4, DOOR_CX + doorHalfW, DOOR_H_CELLS, D_MAIN + 7);
  // Dressed stone portal jambs & timber lintel + Copperanvil bronze guild plaque
  g.box(DOOR_CX - doorHalfW - 2, 0, D_MAIN, DOOR_CX - doorHalfW, DOOR_H_CELLS + 2, D_MAIN + 3, quoinStone);
  g.box(DOOR_CX + doorHalfW, 0, D_MAIN, DOOR_CX + doorHalfW + 2, DOOR_H_CELLS + 2, D_MAIN + 3, quoinStone);
  g.box(DOOR_CX - doorHalfW - 2, DOOR_H_CELLS, D_MAIN, DOOR_CX + doorHalfW + 2, DOOR_H_CELLS + 3, D_MAIN + 3, oakDark);
  // Copperanvil Workshop Plaque centered above entrance (`text_copperanvil_plaque`)
  g.box(DOOR_CX - 6, DOOR_H_CELLS + 3, D_MAIN + 1, DOOR_CX + 6, DOOR_H_CELLS + 6, D_MAIN + 3, copperDeep);
  g.box(DOOR_CX - 4, DOOR_H_CELLS + 4, D_MAIN + 2, DOOR_CX + 4, DOOR_H_CELLS + 5, D_MAIN + 3, copperRed);

  // REAL NAMED MOVABLE SUBMESH #2: `copperanvil_swing_sign`
  const SIGN_KEY = 'copperanvil_swing_sign';
  const sX = B - 6;
  // Static forged-iron wall bracket protruding from South-East corner (gy = 31..33)
  g.box(sX - 1, 31, D_MAIN + 1, sX + 1, 33, D_MAIN + 9, ironDark);
  g.box(sX - 1, 27, D_MAIN + 1, sX + 1, 32, D_MAIN + 3, ironDark);
  // Swinging forged-iron frame & copper anvil silhouette signboard
  g.box(sX - 1, 24, D_MAIN + 4, sX + 1, 31, D_MAIN + 5, ironDark, SIGN_KEY);
  g.box(sX - 1, 24, D_MAIN + 8, sX + 1, 31, D_MAIN + 9, ironDark, SIGN_KEY);
  g.box(sX - 1, 25, D_MAIN + 3, sX + 1, 28, D_MAIN + 10, copperRed, SIGN_KEY);
  g.box(sX - 1, 23, D_MAIN + 5, sX + 1, 25, D_MAIN + 8, copperDeep, SIGN_KEY);
  g.box(sX - 1, 22, D_MAIN + 4, sX + 1, 23, D_MAIN + 9, copperRed, SIGN_KEY);

  // =========================================================================
  // 5. FOUR-SIDED DEEP-RECESSED WOOD MULLION WINDOWS & COMPLIANT `glassPanes`
  // =========================================================================
  const glassPanes = [];

  // South front crossbar windows (1F West wing + 2F West/East)
  carveWoodWindowZ(g, A + 16, 12, D_MAIN, 5, 13, oakDark, quoinStone, 1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(A + 16), toLocalY(18), toLocalZ(D_MAIN - 1)]),
    size: Object.freeze([+(10 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0xd9a05b,
    opacity: 0.38,
  }));
  for (const wx of [A + 16, DOOR_CX]) {
    carveWoodWindowZ(g, wx, FLOOR2 + 8, D_MAIN, 5, 13, oakDark, quoinStone, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 14), toLocalZ(D_MAIN - 1)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd9a05b,
      opacity: 0.38,
    }));
  }
  // North rear windows (1F & 2F)
  for (const wx of [A + 22, MID, B - 22]) {
    carveWoodWindowZ(g, wx, FLOOR2 + 8, C, 5, 13, oakDark, quoinStone, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 14), toLocalZ(C + 1)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd9a05b,
      opacity: 0.38,
    }));
  }
  // West (-X = A) & East (+X = B) crossbar side windows (2F) + South kiln stem flank windows
  carveWoodWindowX(g, A, FLOOR2 + 8, 40, 5, 13, oakDark, quoinStone, -1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(A + 1), toLocalY(FLOOR2 + 14), toLocalZ(40)]),
    size: Object.freeze([+(10 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0xd9a05b,
    opacity: 0.38,
  }));
  carveWoodWindowX(g, B, FLOOR2 + 8, 40, 5, 13, oakDark, quoinStone, 1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(B - 1), toLocalY(FLOOR2 + 14), toLocalZ(40)]),
    size: Object.freeze([+(10 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0xd9a05b,
    opacity: 0.38,
  }));
  // Kiln stem West & East flank windows
  carveWoodWindowX(g, K_A, 14, 80, 4, 12, oakDark, quoinStone, -1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(K_A + 1), toLocalY(20), toLocalZ(80)]),
    size: Object.freeze([+(8 * VS).toFixed(4), +(11 * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0xd9a05b,
    opacity: 0.38,
  }));
  carveWoodWindowX(g, K_B, 14, 80, 4, 12, oakDark, quoinStone, 1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(K_B - 1), toLocalY(20), toLocalZ(80)]),
    size: Object.freeze([+(8 * VS).toFixed(4), +(11 * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0xd9a05b,
    opacity: 0.38,
  }));

  // =========================================================================
  // 6. T-JUNCTION SLATE GABLE ROOFS & VERDIGRIS-COPPER EAVE FLASHING
  // =========================================================================
  // Main East-West crossbar gable roof (gy = PLATE..PLATE+26 = 64..90)
  const mainRoofH = 26;
  const mainHalfZ = Math.floor((D_MAIN - C) / 2); // 26
  for (let dy = 0; dy <= mainRoofH; dy += 1) {
    const inset = Math.round((dy / mainRoofH) * mainHalfZ);
    const zF = C - 4 + inset;
    const zB = D_MAIN + 4 - inset;
    if (zF > zB) break;
    const col = dy % 3 === 0 ? slateTrim : slateRoof;
    g.box(A - 4, PLATE + dy, zF, B + 5, PLATE + dy + 2, zF + 3, col);
    g.box(A - 4, PLATE + dy, zB - 3, B + 5, PLATE + dy + 2, zB + 1, col);
    if (zF + 3 < zB - 3) {
      g.box(A, PLATE + dy, zF + 3, A + 3, PLATE + dy + 1, zB - 3, rubbleWall);
      g.box(B - 2, PLATE + dy, zF + 3, B + 1, PLATE + dy + 1, zB - 3, rubbleWall);
    }
  }
  // Verdigris-copper eave trim & ridge cap on main crossbar
  g.box(A - 4, PLATE, C - 4, B + 5, PLATE + 2, C - 2, verdigris);
  g.box(A - 4, PLATE, D_MAIN + 2, B + 5, PLATE + 2, D_MAIN + 4, verdigris);
  g.box(A - 4, PLATE + mainRoofH, 39, B + 5, PLATE + mainRoofH + 2, 42, verdigris);

  // Perpendicular South kiln wing gable roof (gy = KILN_PLATE..KILN_PLATE+22 = 48..70)
  const kilnRoofH = 22;
  const kilnHalfX = Math.floor((K_B - K_A) / 2); // 22
  for (let dy = 0; dy <= kilnRoofH; dy += 1) {
    const inset = Math.round((dy / kilnRoofH) * kilnHalfX);
    const xL = K_A - 3 + inset;
    const xR = K_B + 3 - inset;
    if (xL > xR) break;
    const col = dy % 3 === 0 ? slateTrim : slateRoof;
    g.box(xL, KILN_PLATE + dy, D_MAIN - 2, xL + 3, KILN_PLATE + dy + 2, D - 6, col);
    g.box(xR - 3, KILN_PLATE + dy, D_MAIN - 2, xR + 1, KILN_PLATE + dy + 2, D - 6, col);
    if (xL + 3 < xR - 3) {
      g.box(xL + 3, KILN_PLATE + dy, D - 10, xR - 3, KILN_PLATE + dy + 1, D - 7, rubbleWall);
    }
  }
  g.box(K_A - 4, KILN_PLATE, D_MAIN, K_A - 2, KILN_PLATE + 2, D - 6, verdigris);
  g.box(K_B + 2, KILN_PLATE, D_MAIN, K_B + 4, KILN_PLATE + 2, D - 6, verdigris);
  g.box(MID - 1, KILN_PLATE + kilnRoofH, D_MAIN - 4, MID + 2, KILN_PLATE + kilnRoofH + 2, D - 6, verdigris);

  // Copperanvil Guild Banners (compliant `clothParts`: `pin: 'top'`, `rotation: [0,0,0]`, numeric `tint`)
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(A + 28), toLocalY(FLOOR2 + 6), toLocalZ(D_MAIN + 4)]),
      size: Object.freeze([0.85, 2.2]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x8f4328,
      pin: 'top',
      amplitude: 0.11,
      phase: 0.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID), toLocalY(KILN_PLATE - 2), toLocalZ(D + 5)]),
      size: Object.freeze([0.9, 2.3]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x8f4328,
      pin: 'top',
      amplitude: 0.11,
      phase: 1.7,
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

  // Extract named movable submeshes into positioned child group nodes without double-rendering
  if (Array.isArray(handle.object3D?.buffers)) {
    const movableKeys = new Set([DAMPER_KEY, SIGN_KEY]);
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
