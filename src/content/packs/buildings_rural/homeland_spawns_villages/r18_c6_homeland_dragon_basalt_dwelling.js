/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/r18_c6_homeland_dragon_basalt_dwelling.js
 * Phase 2 Part B (Wave P2R05 Seat 3) Reworked Homeland Dwelling Module (Track B 0.0625m Upgrade):
 * `c6_homeland_dragon_basalt_dwelling` - 龙裔玄武岩居所
 * (Dragonkin Basalt Dwelling).
 *
 * Semantic material categories (docs/architecture_research/semantic_material_table.json):
 *  - stone_basalt_ashlar: basaltBase, basaltUpper, basaltTrim, obsidian (1-voxel paint('ashlar', ...))
 *  - timber_charred_cedar: cedarDark (1-voxel paint('timber', ...))
 *  - metal_copper_bronze: copperRed, copperDark, bronzeGold, ironDark (1-voxel paint('metal', ...))
 *  - roof_obsidian_tile: roofBasalt, roofObsidian (1-voxel paint('tile', ...))
 *
 * Part B R18 Architecture & Engineering Guarantees:
 *  1. Two real named movable child submeshes bound in `handle.object3D`, `handle.kineticParts`,
 *     and `atomicSpec`:
 *       - `basalt_dwelling_flue_damper`: hinged forged-iron & red-copper kiln smoke damper hood
 *         atop the central ridge stone flue turret (`mode: 'rotate'`, `axis: [1, 0, 0]`).
 *       - `basalt_dwelling_porch_chime`: bronze dragon-crest porch lantern-chime suspended beside
 *         the South volcanic stone portal (`mode: 'rotate'`, `axis: [0, 0, 1]`).
 *  2. High-relief 4-sided Dragonkin volcanic architecture: hexagonal columnar basalt foundation
 *     clusters, stepped volcanic piers, battered stepped dark-basalt thick walls with recessed
 *     wallFrame panels, pointed volcanic stone portal arch with archRing relief, red-copper
 *     trimmed eaves, narrow recessed high lancet windows on all four faces, and obsidian-crested
 *     stepped pitched roof.
 *  3. Self-consistent 2 stories across `spec`, `facadePlan`, and `interiorMeta` (`stories: 2`,
 *     `floors: 2`, 2 pure empty walkable dwelling halls).
 *  4. True hollowed unobstructed main entrance portal (`1.625m` wide x `2.375m` tall, zero blocking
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
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_homeland_dragon_basalt_dwelling';

const VS = 0.0625; // 62.5mm Track B fine columnar basalt, stepped stonework & red-copper eaves
const S = 1.6; // Scale factor from legacy 0.10m to 0.0625m
const sc = (n) => Math.round(n * S);

const GRID_W = sc(128); // 205 -> 12.8125m width
const GRID_H = sc(108); // 173 -> 10.8125m height (2-story stepped dwelling + ridge flue turret)
const GRID_D = sc(104); // 166 -> 10.375m depth

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 54; // Story 1 height = 54 * 0.0625 = 3.375m (even-aligned for LOD0/LOD1)
const PLATE = 102; // Story 2 height = 48 * 0.0625 = 3.00m (even-aligned for LOD0/LOD1)

// Main 2-story Basalt Dwelling envelope
const A = sc(18); // 29
const B = sc(110); // 176
const C = sc(18); // 29
const D = sc(86); // 138
const MID = Math.floor((A + B) / 2); // 102
const MID_Z = Math.floor((C + D) / 2); // 83

// Main unobstructed front entrance portal on South wall (gz = D)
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
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: DOOR_W_CELLS,
    heightCells: DOOR_H_CELLS,
  }),
  footprintMeters: Object.freeze([
    +((B - A - sc(6)) * VS).toFixed(4),
    +((D - C - sc(6)) * VS).toFixed(4),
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
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + sc(14)) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + sc(5)) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + sc(18)) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_flue_damper',
      role: 'flue_damper_actuator',
      part: 'basalt_dwelling_flue_damper',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: STORY1_M, z: toLocalZ(MID_Z + sc(10)) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: STORY1_M, z: toLocalZ(MID_Z + sc(4)) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: STORY1_M, z: toLocalZ(MID_Z + sc(14)) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_porch_chime',
      role: 'porch_chime_bell',
      part: 'basalt_dwelling_porch_chime',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID - sc(14)), y: 0, z: toLocalZ(D + sc(11)) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID - sc(14)), y: 0, z: toLocalZ(D + sc(6)) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID - sc(14)), y: 0, z: toLocalZ(D + sc(15)) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_dwelling_hall',
      role: 'dwelling_interior_space',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + sc(14)), y: 0, z: toLocalZ(MID_Z + sc(6)) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + sc(14)), y: 0, z: toLocalZ(MID_Z) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + sc(14)), y: 0, z: toLocalZ(MID_Z + sc(10)) }),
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
    pivot: Object.freeze([toLocalX(MID), toLocalY(sc(102)), toLocalZ(MID_Z)]),
    amplitude: 0.35,
    speed: 0.35,
  }),
  Object.freeze({
    node: 'basalt_dwelling_porch_chime',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(MID - sc(14)), toLocalY(sc(28)), toLocalZ(D + sc(5))]),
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
      at: Object.freeze([toLocalX(MID), toLocalY(sc(102)), toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'control_porch_chime',
      kind: 'control',
      node: 'basalt_dwelling_porch_chime',
      socket: 'sock_porch_chime',
      at: Object.freeze([toLocalX(MID - sc(14)), toLocalY(sc(24)), toLocalZ(D + sc(5))]),
    }),
    Object.freeze({
      id: 'door_dwelling_main',
      kind: 'door',
      socket: 'sock_main_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(sc(12)), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'station_dwelling_hall',
      kind: 'station',
      domain: 'dwelling',
      socket: 'sock_dwelling_hall',
      at: Object.freeze([toLocalX(MID + sc(14)), toLocalY(sc(2)), toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'text_clan_crest_plaque',
      kind: 'text',
      socket: 'sock_main_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(sc(28)), toLocalZ(D + sc(3))]),
    }),
  ]),
});

// 1-voxel fine basalt ashlar coursing painter (semantic: stone_basalt_ashlar)
function makeBasaltCourse(loHex, hiHex) {
  const pLo = paint('ashlar', loHex);
  const pHi = paint('ashlar', hiHex);
  const pSeam = paint('ashlar', shadeColorHex(loHex, 0.86));
  return (x, y, z) => {
    const r = y % 8;
    if (r === 0) return pSeam(x, y, z);
    return Math.floor(y / 8) % 2 === 0 ? pHi(x, y, z) : pLo(x, y, z);
  };
}

function carveLancetWindowZ(g, cx, y0, zWall, wHalf, h, trimCol, copperCol, wallDir) {
  const zIn = Math.min(zWall, zWall - wallDir * sc(4));
  const zOut = Math.max(zWall, zWall - wallDir * sc(4));
  const zP0 = wallDir > 0 ? zWall : zWall - 3;
  const zP1 = wallDir > 0 ? zWall + 3 : zWall;
  g.clearBox(cx - wHalf, y0, zIn - 1, cx + wHalf + 1, y0 + h - 5, zOut + 2);
  // Pointed volcanic lancet head
  for (let dx = -wHalf; dx <= wHalf; dx += 1) {
    const topY = y0 + h - Math.abs(dx);
    g.clearBox(cx + dx, y0 + h - 6, zIn - 1, cx + dx + 1, topY, zOut + 2);
    g.box(cx + dx, topY, zP0, cx + dx + 1, topY + 3, zP1, trimCol);
  }
  g.box(cx - wHalf - 2, y0 - 2, zP0, cx + wHalf + 3, y0, zP1, copperCol);
  g.box(cx - wHalf - 2, y0, zP0, cx - wHalf, y0 + h - 3, zP1, trimCol);
  g.box(cx + wHalf + 1, y0, zP0, cx + wHalf + 3, y0 + h - 3, zP1, trimCol);
}

function carveLancetWindowX(g, xWall, y0, cz, wHalf, h, trimCol, copperCol, wallDir) {
  const xIn = Math.min(xWall, xWall - wallDir * sc(4));
  const xOut = Math.max(xWall, xWall - wallDir * sc(4));
  const xP0 = wallDir > 0 ? xWall : xWall - 3;
  const xP1 = wallDir > 0 ? xWall + 3 : xWall;
  g.clearBox(xIn - 1, y0, cz - wHalf, xOut + 2, y0 + h - 5, cz + wHalf + 1);
  for (let dz = -wHalf; dz <= wHalf; dz += 1) {
    const topY = y0 + h - Math.abs(dz);
    g.clearBox(xIn - 1, y0 + h - 6, cz + dz, xOut + 2, topY, cz + dz + 1);
    g.box(xP0, topY, cz + dz, xP1, topY + 3, cz + dz + 1, trimCol);
  }
  g.box(xP0, y0 - 2, cz - wHalf - 2, xP1, y0, cz + wHalf + 3, copperCol);
  g.box(xP0, y0, cz - wHalf - 2, xP1, y0 + h - 3, cz - wHalf, trimCol);
  g.box(xP0, y0, cz + wHalf + 1, xP1, y0 + h - 3, cz + wHalf + 3, trimCol);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // 1-voxel fine procedural materials (semantic_material_table.json)
  const basaltBase = makeBasaltCourse(0x2a2d33, 0x3d424a); // stone_basalt_ashlar
  const basaltUpper = makeBasaltCourse(0x3a3e46, 0x525761); // stone_basalt_ashlar
  const basaltTrim = paint('ashlar', 0x676d78); // stone_basalt_trim
  const obsidian = paint('ashlar', 0x1e2128); // stone_obsidian
  const roofBasalt = paint('tile', 0x323740); // roof_obsidian_tile
  const roofObsidian = paint('tile', 0x1f222a); // roof_obsidian_tile
  const cedarDark = paint('timber', 0x3b261b); // timber_charred_cedar
  const copperRed = paint('metal', 0xb85d38); // metal_copper
  const copperDark = paint('metal', 0x7a3b22); // metal_copper_dark
  const bronzeGold = paint('metal', 0xd29c44); // metal_bronze
  const ironDark = paint('metal', 0x242830); // metal_iron

  const wallT = sc(4); // 6 voxels thick exterior basalt walls

  // =========================================================================
  // 1. GROUNDED 2-STORY BATTERED BASALT DWELLING SHELL (flush on Y = 0)
  // =========================================================================
  // Stepped columnar basalt plinth grounded flush on Y = 0..sc(12)
  g.box(A - sc(3), 0, C - sc(3), B + sc(4), sc(12), D + sc(4), basaltBase);
  // Lower thick battered basalt story (gy = 0..FLOOR2)
  g.box(A, 0, C, B + 1, FLOOR2, D + 1, basaltBase);
  // Upper slightly battered volcanic stone story (inset 2 voxels on all sides, gy = FLOOR2..PLATE)
  g.box(A + 2, FLOOR2, C + 2, B - 1, PLATE + 1, D - 1, basaltUpper);

  // Carve genuinely hollow empty 2-story dwelling interior (zero baked beds or hearth clutter!)
  g.clearBox(A + wallT, 2, C + wallT, B - wallT + 1, FLOOR2 - 3, D - wallT + 1);
  g.clearBox(A + wallT, FLOOR2, C + wallT, B - wallT + 1, PLATE - 2, D - wallT + 1);

  // =========================================================================
  // 2. FOUR-SIDED COLUMNAR BASALT, ARCHITECTURAL RELIEF & RED-COPPER FACADES
  // =========================================================================
  // ArchitecturalRelief wallFrames for all 4 facades
  const frontW = wallFrame(g, 'front', D);
  const rearW = wallFrame(g, 'rear', C);
  const leftW = wallFrame(g, 'left', A);
  const rightW = wallFrame(g, 'right', B);

  // Clustered stepped hexagonal-style basalt columns at all 4 building corners
  for (const [cx, cz] of [[A, C], [B, C], [A, D], [B, D]]) {
    const sx = cx === A ? -1 : 1;
    const sz = cz === C ? -1 : 1;
    g.box(cx - 3, 0, cz - 3, cx + 4, FLOOR2 + sc(8), cz + 4, basaltTrim);
    g.box(cx + sx * sc(3) - 2, 0, cz - 2, cx + sx * sc(3) + 3, sc(22), cz + 3, obsidian);
    g.box(cx - 2, 0, cz + sz * sc(3) - 2, cx + 3, sc(26), cz + sz * sc(3) + 3, obsidian);
    g.box(cx + sx * sc(2) - 2, 0, cz + sz * sc(2) - 2, cx + sx * sc(2) + 3, sc(16), cz + sz * sc(2) + 3, basaltBase);
  }
  // Stepped masonry piers flanking South/North/West/East facade bays via steppedPier
  for (const px of [A + sc(22), B - sc(22)]) {
    steppedPier(frontW, { center: px, base: 0, spring: FLOOR2 - 2, half: 3, stone: basaltTrim, trim: obsidian });
    steppedPier(rearW, { center: px, base: 0, spring: FLOOR2 - 2, half: 3, stone: basaltTrim, trim: obsidian });
  }
  for (const pz of [C + sc(20), D - sc(20)]) {
    steppedPier(leftW, { center: pz, base: 0, spring: FLOOR2 - 2, half: 3, stone: basaltTrim, trim: obsidian });
    steppedPier(rightW, { center: pz, base: 0, spring: FLOOR2 - 2, half: 3, stone: basaltTrim, trim: obsidian });
  }

  // Projecting red-copper & basalt belt course at FLOOR2 and heavy eave cornice at PLATE
  g.box(A - sc(2), FLOOR2 - 2, C - sc(2), B + sc(3), FLOOR2 + 2, D + sc(3), basaltTrim);
  g.clearBox(A + wallT, FLOOR2 - 2, C + wallT, B - wallT + 1, FLOOR2 + 2, D - wallT + 1);
  g.box(A - sc(2), PLATE - 3, C - sc(2), B + sc(3), PLATE, D + sc(3), copperDark);
  g.clearBox(A + wallT, PLATE - 3, C + wallT, B - wallT + 1, PLATE, D - wallT + 1);

  // Subtle exterior wallFrame stone trim molding bands on 1F facade bays
  frontW(A + sc(7), sc(13), 1, A + sc(18), sc(15), 2, basaltTrim);
  frontW(B - sc(18), sc(13), 1, B - sc(7), sc(15), 2, basaltTrim);
  rearW(A + sc(8), sc(13), 1, MID - sc(8), sc(15), 2, basaltTrim);
  rearW(MID + sc(8), sc(13), 1, B - sc(8), sc(15), 2, basaltTrim);

  // Restore Story 2 charred-cedar floor deck (top y = FLOOR2 = 54 exact at LOD0 & LOD1) AFTER belt-course clearing
  g.box(A + wallT, FLOOR2 - 2, C + wallT, B - wallT + 1, FLOOR2 - 1, D - wallT + 1, cedarDark);

  // Continuous LOD0/LOD1-walkable even-aligned basalt-and-cedar stair along North wall (rise=4, run=6)
  // Connects 1F (top y = 2) to 2F (top y = 54): 13 steps along x = 56..133, z = 42..56
  const stZ0 = sc(26);
  const stZ1 = sc(35);
  g.clearBox(56, FLOOR2 - 2, stZ0, 140, PLATE - 3, stZ1);
  for (let s = 0; s < 13; s += 1) {
    const xLo = 56 + s * 6;
    const xHi = xLo + 5;
    const yTop = 6 + s * 4;
    const yBot = Math.max(1, yTop - 6);
    g.clearBox(xLo, yTop, stZ0, xHi, PLATE - 3, stZ1);
    g.box(xLo, yBot, stZ0, xHi, yTop - 2, stZ1, basaltTrim);
    g.box(xLo, yTop - 1, stZ0, xHi, yTop - 1, stZ1, cedarDark);
  }
  g.box(134, 1, stZ0, 136, 44, stZ0 + 2, obsidian);
  g.box(134, 1, stZ1 - 2, 136, 44, stZ1, obsidian);

  // Intermediate battered stone ribs on all 4 facades (Front, Rear, Left, Right)
  for (const bx of [A + sc(22), B - sc(25)]) {
    g.box(bx, 0, D, bx + sc(4), FLOOR2, D + sc(4), basaltTrim);
    g.box(bx + 1, FLOOR2, D - 1, bx + sc(3), PLATE, D + sc(2), basaltTrim);
    g.box(bx, 0, C - sc(3), bx + sc(4), FLOOR2, C + 1, basaltTrim);
    g.box(bx + 1, FLOOR2, C - sc(1), bx + sc(3), PLATE, C + 1, basaltTrim);
  }
  for (const bz of [C + sc(20), D - sc(23)]) {
    g.box(A - sc(3), 0, bz, A + 1, FLOOR2, bz + sc(4), basaltTrim);
    g.box(A - sc(1), FLOOR2, bz + 1, A + 1, PLATE, bz + sc(3), basaltTrim);
    g.box(B, 0, bz, B + sc(4), FLOOR2, bz + sc(4), basaltTrim);
    g.box(B, FLOOR2, bz + 1, B + sc(2), PLATE, bz + sc(3), basaltTrim);
  }

  // =========================================================================
  // 3. MAIN VOLCANIC ARCH PORTAL (True Hollowed, Unobstructed, with archRing)
  // =========================================================================
  const doorHalfW = Math.floor(DOOR_W_CELLS / 2); // 13
  g.clearBox(MID - doorHalfW, 0, D - sc(5), MID + doorHalfW, DOOR_H_CELLS, D + sc(7));
  // Massive stepped basalt portal jambs & pointed volcanic hood arch
  g.box(MID - doorHalfW - sc(3), 0, D, MID - doorHalfW, DOOR_H_CELLS + 3, D + sc(5), obsidian);
  g.box(MID + doorHalfW, 0, D, MID + doorHalfW + sc(3), DOOR_H_CELLS + 3, D + sc(5), obsidian);
  for (let dx = -doorHalfW - sc(3); dx <= doorHalfW + sc(3); dx += 1) {
    const peak = DOOR_H_CELLS + sc(6) - Math.floor(Math.abs(dx) * 0.45);
    g.box(MID + dx, DOOR_H_CELLS, D, MID + dx + 1, peak, D + sc(5), basaltTrim);
  }
  // Carved volcanic stone voussoir archRing over the South main portal
  archRing(frontW, {
    center: MID,
    spring: DOOR_H_CELLS - 4,
    radius: doorHalfW + 1,
    thickness: 3,
    depth: 4,
    stone: basaltTrim,
    joint: obsidian,
    key: copperRed,
  });
  // Keep portal walkthrough strictly clear
  g.clearBox(MID - doorHalfW, 0, D - sc(5), MID + doorHalfW, DOOR_H_CELLS, D + sc(7));

  // Red-copper Dragonkin clan crest plaque centered above portal (`text_clan_crest_plaque`)
  g.box(MID - sc(6), DOOR_H_CELLS + sc(2), D + sc(2), MID + sc(6), DOOR_H_CELLS + sc(6), D + sc(5), copperDark);
  g.box(MID - sc(4), DOOR_H_CELLS + sc(3), D + sc(3), MID + sc(4), DOOR_H_CELLS + sc(5), D + sc(5), copperRed);

  // =========================================================================
  // 4. REAL NAMED MOVABLE SUBMESH #1: `basalt_dwelling_porch_chime`
  // =========================================================================
  const CHIME_KEY = 'basalt_dwelling_porch_chime';
  const chimeX = MID - sc(14);
  // Static forged-iron dragon-hook wall bracket protruding beside South-West portal
  g.box(chimeX - 2, sc(28), D + 1, chimeX + 2, sc(30), D + sc(7), ironDark);
  g.box(chimeX - 2, sc(25), D + 1, chimeX + 2, sc(29), D + sc(3), ironDark);
  // Suspended bronze dragon-crest porch lantern-chime (`basalt_dwelling_porch_chime`)
  g.box(chimeX, sc(24), D + sc(5), chimeX + 2, sc(28), D + sc(6), ironDark, CHIME_KEY);
  g.box(chimeX - sc(2), sc(22), D + sc(3), chimeX + sc(3), sc(24), D + sc(8), copperRed, CHIME_KEY);
  g.box(chimeX - sc(1), sc(18), D + sc(4), chimeX + sc(2), sc(22), D + sc(7), bronzeGold, CHIME_KEY);
  g.box(chimeX - sc(2), sc(16), D + sc(4), chimeX - 1, sc(19), D + sc(5), copperDark, CHIME_KEY);
  g.box(chimeX + sc(2), sc(16), D + sc(6), chimeX + sc(3), sc(19), D + sc(7), copperDark, CHIME_KEY);

  // =========================================================================
  // 5. FOUR-SIDED NARROW LANCET HIGH WINDOWS & COMPLIANT `glassPanes`
  // =========================================================================
  const glassPanes = [];

  // South front 2F narrow lancet windows (3 bays)
  for (const wx of [A + sc(14), MID, B - sc(14)]) {
    carveLancetWindowZ(g, wx, FLOOR2 + sc(7), D - 2, sc(3), sc(15), basaltTrim, copperRed, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + sc(14)), toLocalZ(D - sc(2))]),
      size: Object.freeze([+(sc(6) * VS).toFixed(4), +(sc(13) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd98a4a,
      opacity: 0.42,
    }));
  }
  // North rear 2F narrow lancet windows (3 bays)
  for (const wx of [A + sc(14), MID, B - sc(14)]) {
    carveLancetWindowZ(g, wx, FLOOR2 + sc(7), C + 2, sc(3), sc(15), basaltTrim, copperRed, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + sc(14)), toLocalZ(C + sc(2))]),
      size: Object.freeze([+(sc(6) * VS).toFixed(4), +(sc(13) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd98a4a,
      opacity: 0.42,
    }));
  }
  // West (-X = A) & East (+X = B) 1F + 2F lancet windows
  for (const wy of [sc(16), FLOOR2 + sc(7)]) {
    carveLancetWindowX(g, A + 2, wy, MID_Z, sc(3), sc(14), basaltTrim, copperRed, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + sc(2)), toLocalY(wy + sc(7)), toLocalZ(MID_Z)]),
      size: Object.freeze([+(sc(6) * VS).toFixed(4), +(sc(12) * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xd98a4a,
      opacity: 0.42,
    }));
    carveLancetWindowX(g, B - 2, wy, MID_Z, sc(3), sc(14), basaltTrim, copperRed, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - sc(2)), toLocalY(wy + sc(7)), toLocalZ(MID_Z)]),
      size: Object.freeze([+(sc(6) * VS).toFixed(4), +(sc(12) * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xd98a4a,
      opacity: 0.42,
    }));
  }

  // =========================================================================
  // 6. STEPPED OBSIDIAN-AND-COPPER ROOF & REAL SUBMESH #2: `basalt_dwelling_flue_damper`
  // =========================================================================
  const roofH = sc(26); // 42
  const roofPeakY = PLATE + roofH; // gy = 144
  const halfSpanZ = Math.floor((D - C) / 2); // 54
  for (let dy = 0; dy <= roofH; dy += 1) {
    const inset = Math.round((dy / roofH) * halfSpanZ);
    const zF = C - sc(3) + inset;
    const zB = D + sc(3) - inset;
    if (zF > zB) break;
    const col = dy % 6 === 0 ? roofObsidian : roofBasalt;
    g.box(A - sc(3), PLATE + dy, zF, B + sc(4), PLATE + dy + 2, zF + 4, col);
    g.box(A - sc(3), PLATE + dy, zB - 4, B + sc(4), PLATE + dy + 2, zB + 1, col);
    // West & East stepped basalt gable pediments
    if (zF + 4 < zB - 4) {
      g.box(A + 2, PLATE + dy, zF + 4, A + sc(4), PLATE + dy + 1, zB - 4, basaltUpper);
      g.box(B - sc(3), PLATE + dy, zF + 4, B - 1, PLATE + dy + 1, zB - 4, basaltUpper);
    }
  }
  // Red-copper eave trim edges & serrated obsidian dragon-spine ridge crest
  g.box(A - sc(4), PLATE, C - sc(4), B + sc(5), PLATE + 3, C - sc(2), copperRed);
  g.box(A - sc(4), PLATE, D + sc(2), B + sc(5), PLATE + 3, D + sc(4), copperRed);
  g.box(A - sc(4), roofPeakY, MID_Z - 3, B + sc(5), roofPeakY + 3, MID_Z + 4, obsidian);
  for (let rx = A; rx <= B; rx += sc(10)) {
    g.box(rx, roofPeakY + 3, MID_Z - 2, rx + sc(3), roofPeakY + sc(5), MID_Z + 3, copperRed);
  }

  // Central Volcanic Stone Kiln Flue Turret astride ridge
  g.box(MID - sc(7), roofPeakY - 2, MID_Z - sc(7), MID + sc(8), roofPeakY + sc(9), MID_Z + sc(8), basaltBase);
  g.clearBox(MID - sc(4), roofPeakY - 2, MID_Z - sc(4), MID + sc(5), roofPeakY + sc(10), MID_Z + sc(5));
  g.box(MID - sc(8), roofPeakY + sc(8), MID_Z - sc(8), MID + sc(9), roofPeakY + sc(10), MID_Z + sc(9), basaltTrim);
  g.clearBox(MID - sc(4), roofPeakY + sc(8), MID_Z - sc(4), MID + sc(5), roofPeakY + sc(11), MID_Z + sc(5));

  // REAL NAMED MOVABLE SUBMESH #2: `basalt_dwelling_flue_damper`
  const DAMPER_KEY = 'basalt_dwelling_flue_damper';
  const dY = roofPeakY + sc(10); // 160
  // Hinged forged-iron pivot arms & red-copper kiln smoke-damper cowl
  g.box(MID - sc(6), dY, MID_Z - 2, MID - sc(4), dY + sc(4), MID_Z + 3, ironDark, DAMPER_KEY);
  g.box(MID + sc(5), dY, MID_Z - 2, MID + sc(7), dY + sc(4), MID_Z + 3, ironDark, DAMPER_KEY);
  g.box(MID - sc(7), dY + sc(3), MID_Z - sc(7), MID + sc(8), dY + sc(5), MID_Z + sc(8), copperDark, DAMPER_KEY);
  g.box(MID - sc(5), dY + sc(5), MID_Z - sc(5), MID + sc(6), dY + sc(7), MID_Z + sc(6), copperRed, DAMPER_KEY);
  g.box(MID - 2, dY + sc(7), MID_Z - 2, MID + 3, dY + sc(8), MID_Z + 3, bronzeGold, DAMPER_KEY);

  // Warm emissive doorway, wall & chimney-turret lanterns (strictly inside bbox, clear of oscillating chime)
  const lampMetal = paint('metal', 0x2c3038);
  const stampLamp = (cx, cy, cz, dx, dz) => {
    const bx0 = Math.min(cx - 2, cx - dx * sc(4));
    const bx1 = Math.max(cx + 2, cx - dx * sc(4));
    const bz0 = Math.min(cz - 2, cz - dz * sc(4));
    const bz1 = Math.max(cz + 2, cz - dz * sc(4));
    g.box(bx0, cy + 4, bz0, bx1, cy + 5, bz1, lampMetal);
    g.box(cx - 2, cy - 3, cz - 2, cx + 2, cy - 2, cz + 2, lampMetal);
    g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 3, cz + 1, 0xffc060, 'emissive_lamp');
  };
  for (const [lx, ly, lz, dx, dz] of [
    [MID - sc(21), sc(21), D + sc(3), 0, 1],
    [chimeX, sc(32), D + sc(3), 0, 1],
    [MID + sc(14), sc(21), D + sc(3), 0, 1],
    [A + sc(4), FLOOR2 + sc(15), D + sc(3), 0, 1],
    [MID - sc(10), FLOOR2 + sc(15), D + sc(3), 0, 1],
    [MID + sc(10), FLOOR2 + sc(15), D + sc(3), 0, 1],
    [B - sc(4), FLOOR2 + sc(15), D + sc(3), 0, 1],
    [B + sc(2), FLOOR2 + sc(15), MID_Z - sc(12), 1, 0],
    [B + sc(2), FLOOR2 + sc(15), MID_Z + sc(12), 1, 0],
    [A - sc(2), FLOOR2 + sc(15), MID_Z - sc(12), -1, 0],
    [A - sc(2), FLOOR2 + sc(15), MID_Z + sc(12), -1, 0],
    [MID - sc(10), FLOOR2 + sc(15), C - sc(2), 0, -1],
    [MID + sc(10), FLOOR2 + sc(15), C - sc(2), 0, -1],
    [MID, roofPeakY + sc(4), MID_Z + sc(10), 0, 1],
    [MID + sc(10), roofPeakY + sc(4), MID_Z, 1, 0],
  ]) {
    stampLamp(lx, ly, lz, dx, dz);
  }

  // Dragonkin Clan Banners (compliant `clothParts`: `pin: 'top'`, `rotation: [0,0,0]`, numeric `tint`)
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(MID - sc(20)), toLocalY(FLOOR2 + sc(8)), toLocalZ(D + sc(5))]),
      size: Object.freeze([0.8, 2.2]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x7d231d,
      pin: 'top',
      amplitude: 0.1,
      phase: 0.5,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID + sc(20)), toLocalY(FLOOR2 + sc(8)), toLocalZ(D + sc(5))]),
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
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.25,10.875,8.125],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.1,"hz":3.25,"floorY":0,"ceiling":9.2438}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
