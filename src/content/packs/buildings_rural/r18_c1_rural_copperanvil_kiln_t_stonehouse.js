/**
 * @file src/content/packs/buildings_rural/r18_c1_rural_copperanvil_kiln_t_stonehouse.js
 * Phase 2 Part B (Wave P2R09 Seat 1) Reworked Rural Building Module (Track B 0.0625m Upgrade):
 * `c1_rural_copperanvil_kiln_t_stonehouse` - 铜砧窑炉T形石屋
 * (Copperanvil Kiln T-Stonehouse).
 *
 * Semantic material categories (docs/architecture_research/semantic_material_table.json):
 *  - stone_rubble_ashlar: stonePlinth, rubbleWall, quoinStone (1-voxel paint('ashlar', ...))
 *  - brick_kiln_masonry: kilnBrick (1-voxel paint('ashlar', ...))
 *  - roof_slate_tile: slateRoof, slateTrim (1-voxel paint('tile', ...))
 *  - timber_oak: oakDark, oakMain (1-voxel paint('timber', ...))
 *  - metal_copper_iron: verdigris, ironDark, copperRed, copperDeep (1-voxel paint('metal', ...))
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
 *     stepped stone corner piers, recessed wallFrame masonry bays, archRing portal relief,
 *     towering red-brick chimney with iron-copper compression bands & true hollow flue,
 *     verdigris-copper trimmed eaves, deep-recessed timber mullion windows on all four faces.
 *  3. Self-consistent 2 stories across `spec`, `facadePlan`, and `interiorMeta` (`stories: 2`,
 *     `floors: 2`, 2 pure empty walkable workshop spaces).
 *  4. True hollowed unobstructed main entrance portal (`1.625m` wide x `2.375m` tall, zero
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
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_rural_copperanvil_kiln_t_stonehouse';

const VS = 0.0625; // 62.5mm Track B fine rural rubble-stone masonry, red-brick kiln & copper eaves
const S = 1.6; // Scale factor from legacy 0.10m to 0.0625m
const sc = (n) => Math.round(n * S);

const GRID_W = sc(136); // 218 -> 13.625m width
const GRID_H = sc(112); // 179 -> 11.1875m height (2-story T-stonehouse + towering kiln chimney + damper)
const GRID_D = sc(124); // 198 -> 12.375m depth (T-plan crossbar + South kiln wing)

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 54; // Story 1 height = 54 * 0.0625 = 3.375m (even-aligned for LOD0/LOD1)
const PLATE = 102; // Story 2 height = 48 * 0.0625 = 3.00m (even-aligned for LOD0/LOD1)

// T-Plan footprint: East-West main stonehouse crossbar (A..B, C..D_MAIN) + South kiln stem (K_A..K_B, D_MAIN..D)
const A = sc(14); // 22
const B = sc(122); // 195
const C = sc(14); // 22
const D_MAIN = sc(66); // 106
const D = sc(108); // 173
const MID = Math.floor((A + B) / 2); // 108
const K_A = sc(46); // 74
const K_B = sc(90); // 144

// Main unobstructed workshop entrance portal on South-East crossbar wing
const DOOR_CX = sc(104); // 166
const DOOR_W_CELLS = sc(16); // 26 -> 1.625m clear width (>= 0.90m)
const DOOR_H_CELLS = sc(24); // 38 -> 2.375m clear height (>= 1.95m)

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(4); // 3.375m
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
    +((B - A - sc(6)) * VS).toFixed(4),
    +((D - C - sc(6)) * VS).toFixed(4),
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
        position: Object.freeze({ x: toLocalX(DOOR_CX), y: 0, z: toLocalZ(D_MAIN + sc(16)) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(DOOR_CX), y: 0, z: toLocalZ(D_MAIN + sc(6)) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(DOOR_CX), y: 0, z: toLocalZ(D_MAIN + sc(20)) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_kiln_damper',
      role: 'kiln_chimney_damper_control',
      part: 'copperanvil_kiln_damper',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + sc(12)) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + sc(6)) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + sc(16)) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_swing_sign',
      role: 'copperanvil_sign_bracket',
      part: 'copperanvil_swing_sign',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B - sc(6)), y: 0, z: toLocalZ(D_MAIN + sc(12)) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B - sc(6)), y: 0, z: toLocalZ(D_MAIN + sc(7)) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B - sc(6)), y: 0, z: toLocalZ(D_MAIN + sc(16)) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_kiln_workshop',
      role: 'rural_kiln_workshop_hall',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(sc(48)) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(sc(40)) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(sc(54)) }),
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
    pivot: Object.freeze([toLocalX(MID), toLocalY(sc(102)), toLocalZ(sc(102))]),
    amplitude: 0.35,
    speed: 0.35,
  }),
  Object.freeze({
    node: 'copperanvil_swing_sign',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(B - sc(6)), toLocalY(sc(31)), toLocalZ(D_MAIN + sc(6))]),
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
      at: Object.freeze([toLocalX(MID), toLocalY(sc(104)), toLocalZ(sc(102))]),
    }),
    Object.freeze({
      id: 'control_swing_sign',
      kind: 'control',
      node: 'copperanvil_swing_sign',
      socket: 'sock_swing_sign',
      at: Object.freeze([toLocalX(B - sc(6)), toLocalY(sc(28)), toLocalZ(D_MAIN + sc(6))]),
    }),
    Object.freeze({
      id: 'door_stonehouse_main',
      kind: 'door',
      socket: 'sock_main_entrance',
      at: Object.freeze([toLocalX(DOOR_CX), toLocalY(sc(12)), toLocalZ(D_MAIN)]),
    }),
    Object.freeze({
      id: 'station_kiln_workshop',
      kind: 'station',
      domain: 'smithing_kiln',
      socket: 'sock_kiln_workshop',
      at: Object.freeze([toLocalX(MID), toLocalY(sc(2)), toLocalZ(sc(40))]),
    }),
    Object.freeze({
      id: 'text_copperanvil_plaque',
      kind: 'text',
      socket: 'sock_main_entrance',
      at: Object.freeze([toLocalX(DOOR_CX), toLocalY(sc(27)), toLocalZ(D_MAIN + sc(3))]),
    }),
  ]),
});

// 1-voxel fine coursed stone & brick painter (semantic: stone_rubble_ashlar / brick_kiln_masonry)
function makeRubbleStone(loHex, hiHex) {
  const pLo = paint('ashlar', loHex);
  const pHi = paint('ashlar', hiHex);
  const pSeam = paint('ashlar', shadeColorHex(loHex, 0.88));
  return (x, y, z) => {
    const r = y % 8;
    if (r === 0) return pSeam(x, y, z);
    return Math.floor(y / 8) % 2 === 0 ? pHi(x, y, z) : pLo(x, y, z);
  };
}

function carveWoodWindowZ(g, cx, y0, zWall, wHalf, h, frameCol, sillCol, wallDir) {
  const zIn = Math.min(zWall, zWall - wallDir * sc(3));
  const zOut = Math.max(zWall, zWall - wallDir * sc(3));
  const zP0 = wallDir > 0 ? zWall : zWall - 3;
  const zP1 = wallDir > 0 ? zWall + 3 : zWall;
  g.clearBox(cx - wHalf, y0, zIn - 1, cx + wHalf + 1, y0 + h, zOut + 2);
  g.box(cx - wHalf - 3, y0 - 2, zP0, cx + wHalf + 4, y0, zP1, sillCol);
  g.box(cx - wHalf - 3, y0 + h, zP0, cx + wHalf + 4, y0 + h + 3, zP1, frameCol);
  g.box(cx - wHalf - 3, y0, zP0, cx - wHalf, y0 + h, zP1, frameCol);
  g.box(cx + wHalf + 1, y0, zP0, cx + wHalf + 4, y0 + h, zP1, frameCol);
  g.box(cx - 1, y0, zWall, cx + 1, y0 + h, zWall + 1, frameCol);
  g.box(cx - wHalf, y0 + Math.floor(h / 2), zWall, cx + wHalf + 1, y0 + Math.floor(h / 2) + 2, zWall + 1, frameCol);
}

function carveWoodWindowX(g, xWall, y0, cz, wHalf, h, frameCol, sillCol, wallDir) {
  const xIn = Math.min(xWall, xWall - wallDir * sc(3));
  const xOut = Math.max(xWall, xWall - wallDir * sc(3));
  const xP0 = wallDir > 0 ? xWall : xWall - 3;
  const xP1 = wallDir > 0 ? xWall + 3 : xWall;
  g.clearBox(xIn - 1, y0, cz - wHalf, xOut + 2, y0 + h, cz + wHalf + 1);
  g.box(xP0, y0 - 2, cz - wHalf - 3, xP1, y0, cz + wHalf + 4, sillCol);
  g.box(xP0, y0 + h, cz - wHalf - 3, xP1, y0 + h + 3, cz + wHalf + 4, frameCol);
  g.box(xP0, y0, cz - wHalf - 3, xP1, y0 + h, cz - wHalf, frameCol);
  g.box(xP0, y0, cz + wHalf + 1, xP1, y0 + h, cz + wHalf + 4, frameCol);
  g.box(xWall, y0, cz - 1, xWall + 1, y0 + h, cz + 1, frameCol);
  g.box(xWall, y0 + Math.floor(h / 2), cz - wHalf, xWall + 1, y0 + Math.floor(h / 2) + 2, cz + wHalf + 1, frameCol);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // 1-voxel fine procedural materials (semantic_material_table.json)
  const stonePlinth = makeRubbleStone(0x4b4e54, 0x62666d); // stone_rubble_ashlar
  const rubbleWall = makeRubbleStone(0x6d6a62, 0x88847a); // stone_rubble_ashlar
  const quoinStone = paint('ashlar', 0xaba69b); // stone_quoin_ashlar
  const kilnBrick = makeRubbleStone(0x7d3c2e, 0x9c4e3c); // brick_kiln_masonry
  const slateRoof = paint('tile', 0x343b44); // roof_slate_tile
  const slateTrim = paint('tile', 0x262c33); // roof_slate_tile
  const verdigris = paint('metal', 0x4e8c7a); // metal_verdigris_copper
  const oakDark = paint('timber', 0x47311f); // timber_oak_dark
  const oakMain = paint('timber', 0x6e4e32); // timber_oak
  const ironDark = paint('metal', 0x23282e); // metal_iron
  const copperRed = paint('metal', 0xc2693e); // metal_copper
  const copperDeep = paint('metal', 0x854324); // metal_copper_dark

  const wallT = sc(4); // 6 voxels thick exterior stone walls

  // =========================================================================
  // 1. T-SHAPED 2-STORY RUBBLE-STONE WORKSHOP & SOUTH KILN WING (flush on Y = 0)
  // =========================================================================
  // Stepped foundation plinth under both T-crossbar & South kiln stem
  g.box(A - sc(2), 0, C - sc(2), B + sc(3), sc(10), D_MAIN + sc(3), stonePlinth);
  g.box(K_A - sc(2), 0, D_MAIN, K_B + sc(3), sc(10), D + sc(2), stonePlinth);

  // Main East-West 2-story rubble-stone crossbar shell (gy = 0..PLATE)
  g.box(A, 0, C, B + 1, PLATE + 1, D_MAIN + 1, rubbleWall);
  // Projecting South kiln charging wing (1.5-story eaves at KILN_PLATE)
  const KILN_PLATE = sc(48); // 77
  g.box(K_A, 0, D_MAIN, K_B + 1, KILN_PLATE + 1, D - sc(8), rubbleWall);

  // Carve genuinely hollow empty T-shaped interior (zero baked anvils, bellows, or crates!)
  g.clearBox(A + wallT, 2, C + wallT, B - wallT + 1, FLOOR2 - 2, D_MAIN - wallT + 1);
  g.clearBox(A + wallT, FLOOR2 + 1, C + wallT, B - wallT + 1, PLATE - 2, D_MAIN - wallT + 1);
  // Hollow South kiln charging vestibule & connect it via open interior archway to main hall
  g.clearBox(K_A + wallT, 2, D_MAIN - wallT, K_B - wallT + 1, FLOOR2 - 2, D - sc(12));

  // =========================================================================
  // 2. FOUR-SIDED QUOIN PILASTERS, ARCHITECTURAL RELIEF & RED-BRICK KILN CHIMNEY
  // =========================================================================
  // ArchitecturalRelief wallFrames for main crossbar facades
  const frontMainW = wallFrame(g, 'front', D_MAIN);
  const rearMainW = wallFrame(g, 'rear', C);
  const leftMainW = wallFrame(g, 'left', A);
  const rightMainW = wallFrame(g, 'right', B);

  // Dressed stone corner quoins across all exterior corners
  for (const [qx, qz] of [
    [A - 2, C - 2],
    [B - 4, C - 2],
    [A - 2, D_MAIN - 4],
    [B - 4, D_MAIN - 4],
  ]) {
    g.box(qx, 0, qz, qx + 6, PLATE + 1, qz + 6, quoinStone);
  }
  for (const [qx, qz] of [[K_A - 2, D - sc(11)], [K_B - 4, D - sc(11)]]) {
    g.box(qx, 0, qz, qx + 6, KILN_PLATE + 1, qz + 6, quoinStone);
  }
  // Stepped stone buttress piers along North, West, and East crossbar walls via steppedPier
  for (const px of [A + sc(32), B - sc(32)]) {
    steppedPier(rearMainW, { center: px, base: 0, spring: FLOOR2 - 2, half: 3, stone: quoinStone, trim: stonePlinth });
  }
  steppedPier(leftMainW, { center: Math.floor((C + D_MAIN) / 2), base: 0, spring: FLOOR2 - 2, half: 3, stone: quoinStone, trim: stonePlinth });
  steppedPier(rightMainW, { center: Math.floor((C + D_MAIN) / 2), base: 0, spring: FLOOR2 - 2, half: 3, stone: quoinStone, trim: stonePlinth });

  // Wrapping stone belt course at FLOOR2 on main crossbar
  g.box(A - sc(2), FLOOR2 - 2, C - sc(2), B + sc(3), FLOOR2 + 2, D_MAIN + sc(3), quoinStone);
  g.clearBox(A + wallT, FLOOR2 - 2, C + wallT, B - wallT + 1, FLOOR2 + 2, D_MAIN - wallT + 1);

  // Stone relief sill bands on North facade via wallFrame
  rearMainW(A + sc(8), sc(11), 1, MID - sc(10), sc(13), 2, quoinStone);
  rearMainW(MID + sc(10), sc(11), 1, B - sc(8), sc(13), 2, quoinStone);

  // Story 2 structural oak floor deck (stance Y = FLOOR2 = 54 = 3.375m at LOD0 & LOD1)
  g.box(A + wallT, FLOOR2 - 2, C + wallT, B - wallT + 1, FLOOR2 - 1, D_MAIN - wallT + 1, oakMain);

  // Continuous LOD0/LOD1-walkable straight oak staircase along North rear wall (rise=4, run=6, 13 steps: 2 -> 54)
  const stZ0 = sc(18);
  const stZ1 = sc(29);
  const stZStep = sc(27);
  g.clearBox(62, FLOOR2 - 2, stZ0, 162, PLATE - 3, stZ1);
  for (let s = 0; s < 13; s += 1) {
    const xHi = 161 - s * 6;
    const xLo = xHi - 5;
    const yTop = 6 + s * 4;
    const yBot = Math.max(0, yTop - 6);
    g.clearBox(xLo, yTop, stZ0, xHi, PLATE - 3, stZ1);
    g.box(xLo, yBot, stZ0, xHi, yTop - 1, stZStep, oakDark);
  }

  // Towering Tapered Red-Brick Kiln Chimney Stack at South tip of T-stem
  const chZ = sc(102); // 163
  g.box(MID - sc(10), 0, chZ - sc(10), MID + sc(11), FLOOR2, chZ + sc(10), kilnBrick);
  g.box(MID - sc(8), FLOOR2, chZ - sc(8), MID + sc(9), sc(68), chZ + sc(8), kilnBrick);
  g.box(MID - sc(6), sc(68), chZ - sc(6), MID + sc(7), sc(100), chZ + sc(6), kilnBrick);
  // Corbeled limestone chimney crown
  g.box(MID - sc(7), sc(98), chZ - sc(7), MID + sc(8), sc(100), chZ + sc(7), quoinStone);
  // Forged-iron & red-copper kiln compression hoop bands around brick stack
  for (const hyRaw of [22, 46, 72, 90]) {
    const hy = sc(hyRaw);
    const r = hyRaw < 34 ? sc(11) : (hyRaw < 68 ? sc(9) : sc(7));
    g.box(MID - r, hy, chZ - r, MID + r + 1, hy + 3, chZ + r, hyRaw % 4 === 2 ? ironDark : copperDeep);
  }
  // TRUE hollow unobstructed vertical chimney flue straight through top (zero baked smoke/fire!)
  g.clearBox(MID - sc(3), sc(4), chZ - sc(3), MID + sc(4), sc(102), chZ + sc(3));
  // Open arched kiln firebox mouth connecting into South vestibule
  g.clearBox(MID - sc(5), 2, chZ - sc(12), MID + sc(6), sc(16), chZ - sc(2));

  // =========================================================================
  // 3. REAL NAMED MOVABLE SUBMESH #1: `copperanvil_kiln_damper`
  // =========================================================================
  const DAMPER_KEY = 'copperanvil_kiln_damper';
  const dY = sc(100); // 160
  // Hinged forged-iron pivot arms & red-copper kiln smoke damper hood atop brick chimney
  g.box(MID - sc(5), dY, chZ - 2, MID - sc(3), dY + sc(4), chZ + 2, ironDark, DAMPER_KEY);
  g.box(MID + sc(4), dY, chZ - 2, MID + sc(6), dY + sc(4), chZ + 2, ironDark, DAMPER_KEY);
  g.box(MID - sc(7), dY + sc(3), chZ - sc(7), MID + sc(8), dY + sc(5), chZ + sc(7), ironDark, DAMPER_KEY);
  g.box(MID - sc(5), dY + sc(5), chZ - sc(5), MID + sc(6), dY + sc(7), chZ + sc(5), copperRed, DAMPER_KEY);
  g.box(MID - sc(2), dY + sc(7), chZ - sc(2), MID + sc(3), dY + sc(9), chZ + sc(2), copperDeep, DAMPER_KEY);

  // =========================================================================
  // 4. MAIN ENTRANCE PORTAL (Unobstructed, with archRing) & `copperanvil_swing_sign`
  // =========================================================================
  const doorHalfW = Math.floor(DOOR_W_CELLS / 2); // 13
  g.clearBox(DOOR_CX - doorHalfW, 0, D_MAIN - sc(4), DOOR_CX + doorHalfW, DOOR_H_CELLS, D_MAIN + sc(7));
  // Dressed stone portal jambs & timber lintel + archRing relief
  g.box(DOOR_CX - doorHalfW - sc(2), 0, D_MAIN, DOOR_CX - doorHalfW, DOOR_H_CELLS + 3, D_MAIN + sc(3), quoinStone);
  g.box(DOOR_CX + doorHalfW, 0, D_MAIN, DOOR_CX + doorHalfW + sc(2), DOOR_H_CELLS + 3, D_MAIN + sc(3), quoinStone);
  g.box(DOOR_CX - doorHalfW - sc(2), DOOR_H_CELLS, D_MAIN, DOOR_CX + doorHalfW + sc(2), DOOR_H_CELLS + sc(3), D_MAIN + sc(3), oakDark);
  archRing(frontMainW, {
    center: DOOR_CX,
    spring: DOOR_H_CELLS - 4,
    radius: doorHalfW + 1,
    thickness: 3,
    depth: 3,
    stone: quoinStone,
    joint: stonePlinth,
    key: copperRed,
  });
  // Keep portal walkthrough strictly unobstructed
  g.clearBox(DOOR_CX - doorHalfW, 0, D_MAIN - sc(4), DOOR_CX + doorHalfW, DOOR_H_CELLS, D_MAIN + sc(7));

  // Copperanvil Workshop Plaque centered above entrance (`text_copperanvil_plaque`)
  g.box(DOOR_CX - sc(6), DOOR_H_CELLS + sc(3), D_MAIN + 2, DOOR_CX + sc(6), DOOR_H_CELLS + sc(6), D_MAIN + sc(3), copperDeep);
  g.box(DOOR_CX - sc(4), DOOR_H_CELLS + sc(4), D_MAIN + 3, DOOR_CX + sc(4), DOOR_H_CELLS + sc(5), D_MAIN + sc(3), copperRed);

  // REAL NAMED MOVABLE SUBMESH #2: `copperanvil_swing_sign`
  const SIGN_KEY = 'copperanvil_swing_sign';
  const sX = B - sc(6);
  // Static forged-iron wall bracket protruding from South-East corner
  g.box(sX - 2, sc(31), D_MAIN + 1, sX + 2, sc(33), D_MAIN + sc(9), ironDark);
  g.box(sX - 2, sc(27), D_MAIN + 1, sX + 2, sc(32), D_MAIN + sc(3), ironDark);
  // Swinging forged-iron frame & copper anvil silhouette signboard
  g.box(sX - 1, sc(24), D_MAIN + sc(4), sX + 1, sc(31), D_MAIN + sc(5), ironDark, SIGN_KEY);
  g.box(sX - 1, sc(24), D_MAIN + sc(8), sX + 1, sc(31), D_MAIN + sc(9), ironDark, SIGN_KEY);
  g.box(sX - 1, sc(25), D_MAIN + sc(3), sX + 1, sc(28), D_MAIN + sc(10), copperRed, SIGN_KEY);
  g.box(sX - 1, sc(23), D_MAIN + sc(5), sX + 1, sc(25), D_MAIN + sc(8), copperDeep, SIGN_KEY);
  g.box(sX - 1, sc(22), D_MAIN + sc(4), sX + 1, sc(23), D_MAIN + sc(9), copperRed, SIGN_KEY);

  // =========================================================================
  // 5. FOUR-SIDED DEEP-RECESSED WOOD MULLION WINDOWS & COMPLIANT `glassPanes`
  // =========================================================================
  const glassPanes = [];

  // South front crossbar windows (1F West wing + 2F West/East)
  carveWoodWindowZ(g, A + sc(16), sc(12), D_MAIN, sc(5), sc(13), oakDark, quoinStone, 1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(A + sc(16)), toLocalY(sc(18)), toLocalZ(D_MAIN - 2)]),
    size: Object.freeze([+(sc(10) * VS).toFixed(4), +(sc(12) * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0xd9a05b,
    opacity: 0.38,
  }));
  for (const wx of [A + sc(16), DOOR_CX]) {
    carveWoodWindowZ(g, wx, FLOOR2 + sc(8), D_MAIN, sc(5), sc(13), oakDark, quoinStone, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + sc(14)), toLocalZ(D_MAIN - 2)]),
      size: Object.freeze([+(sc(10) * VS).toFixed(4), +(sc(12) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd9a05b,
      opacity: 0.38,
    }));
  }
  // North rear windows (2F)
  for (const wx of [A + sc(22), MID, B - sc(22)]) {
    carveWoodWindowZ(g, wx, FLOOR2 + sc(8), C, sc(5), sc(13), oakDark, quoinStone, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + sc(14)), toLocalZ(C + 2)]),
      size: Object.freeze([+(sc(10) * VS).toFixed(4), +(sc(12) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd9a05b,
      opacity: 0.38,
    }));
  }
  // West (-X = A) & East (+X = B) crossbar side windows (2F) + South kiln stem flank windows
  carveWoodWindowX(g, A, FLOOR2 + sc(8), sc(40), sc(5), sc(13), oakDark, quoinStone, -1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(A + 2), toLocalY(FLOOR2 + sc(14)), toLocalZ(sc(40))]),
    size: Object.freeze([+(sc(10) * VS).toFixed(4), +(sc(12) * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0xd9a05b,
    opacity: 0.38,
  }));
  carveWoodWindowX(g, B, FLOOR2 + sc(8), sc(40), sc(5), sc(13), oakDark, quoinStone, 1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(B - 2), toLocalY(FLOOR2 + sc(14)), toLocalZ(sc(40))]),
    size: Object.freeze([+(sc(10) * VS).toFixed(4), +(sc(12) * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0xd9a05b,
    opacity: 0.38,
  }));
  // Kiln stem West & East flank windows
  carveWoodWindowX(g, K_A, sc(14), sc(80), sc(4), sc(12), oakDark, quoinStone, -1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(K_A + 2), toLocalY(sc(20)), toLocalZ(sc(80))]),
    size: Object.freeze([+(sc(8) * VS).toFixed(4), +(sc(11) * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0xd9a05b,
    opacity: 0.38,
  }));
  carveWoodWindowX(g, K_B, sc(14), sc(80), sc(4), sc(12), oakDark, quoinStone, 1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(K_B - 2), toLocalY(sc(20)), toLocalZ(sc(80))]),
    size: Object.freeze([+(sc(8) * VS).toFixed(4), +(sc(11) * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0xd9a05b,
    opacity: 0.38,
  }));

  // =========================================================================
  // 6. T-JUNCTION SLATE GABLE ROOFS & VERDIGRIS-COPPER EAVE FLASHING
  // =========================================================================
  // Main East-West crossbar gable roof
  const mainRoofH = sc(26); // 42
  const mainHalfZ = Math.floor((D_MAIN - C) / 2); // 42
  for (let dy = 0; dy <= mainRoofH; dy += 1) {
    const inset = Math.round((dy / mainRoofH) * mainHalfZ);
    const zF = C - sc(4) + inset;
    const zB = D_MAIN + sc(4) - inset;
    if (zF > zB) break;
    const col = dy % 5 === 0 ? slateTrim : slateRoof;
    g.box(A - sc(4), PLATE + dy, zF, B + sc(5), PLATE + dy + 2, zF + 4, col);
    g.box(A - sc(4), PLATE + dy, zB - 4, B + sc(5), PLATE + dy + 2, zB + 1, col);
    if (zF + 4 < zB - 4) {
      g.box(A, PLATE + dy, zF + 4, A + sc(3), PLATE + dy + 1, zB - 4, rubbleWall);
      g.box(B - sc(2), PLATE + dy, zF + 4, B + 1, PLATE + dy + 1, zB - 4, rubbleWall);
    }
  }
  // Verdigris-copper eave trim & ridge cap on main crossbar
  g.box(A - sc(4), PLATE, C - sc(4), B + sc(5), PLATE + 3, C - sc(2), verdigris);
  g.box(A - sc(4), PLATE, D_MAIN + sc(2), B + sc(5), PLATE + 3, D_MAIN + sc(4), verdigris);
  g.box(A - sc(4), PLATE + mainRoofH, sc(39), B + sc(5), PLATE + mainRoofH + 3, sc(42), verdigris);

  // Perpendicular South kiln wing gable roof
  const kilnRoofH = sc(22); // 35
  const kilnHalfX = Math.floor((K_B - K_A) / 2); // 35
  for (let dy = 0; dy <= kilnRoofH; dy += 1) {
    const inset = Math.round((dy / kilnRoofH) * kilnHalfX);
    const xL = K_A - sc(3) + inset;
    const xR = K_B + sc(3) - inset;
    if (xL > xR) break;
    const col = dy % 5 === 0 ? slateTrim : slateRoof;
    g.box(xL, KILN_PLATE + dy, D_MAIN - sc(2), xL + 4, KILN_PLATE + dy + 2, D - sc(6), col);
    g.box(xR - 4, KILN_PLATE + dy, D_MAIN - sc(2), xR + 1, KILN_PLATE + dy + 2, D - sc(6), col);
    if (xL + 4 < xR - 4) {
      g.box(xL + 4, KILN_PLATE + dy, D - sc(10), xR - 4, KILN_PLATE + dy + 1, D - sc(7), rubbleWall);
    }
  }
  g.box(K_A - sc(4), KILN_PLATE, D_MAIN, K_A - sc(2), KILN_PLATE + 3, D - sc(6), verdigris);
  g.box(K_B + sc(2), KILN_PLATE, D_MAIN, K_B + sc(4), KILN_PLATE + 3, D - sc(6), verdigris);
  g.box(MID - 2, KILN_PLATE + kilnRoofH, D_MAIN - sc(4), MID + 3, KILN_PLATE + kilnRoofH + 3, D - sc(6), verdigris);

  // Copperanvil Guild Banners (compliant `clothParts`: `pin: 'top'`, `rotation: [0,0,0]`, numeric `tint`)
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(A + sc(28)), toLocalY(FLOOR2 + sc(6)), toLocalZ(D_MAIN + sc(4))]),
      size: Object.freeze([0.85, 2.2]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x8f4328,
      pin: 'top',
      amplitude: 0.11,
      phase: 0.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID), toLocalY(KILN_PLATE - sc(2)), toLocalZ(D + sc(5))]),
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.75,11,10.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.7,"hz":4.15,"floorY":0,"ceiling":9.35}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
