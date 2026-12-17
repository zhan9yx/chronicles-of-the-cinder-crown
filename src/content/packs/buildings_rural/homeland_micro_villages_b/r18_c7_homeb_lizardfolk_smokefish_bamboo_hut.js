/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/r18_c7_homeb_lizardfolk_smokefish_bamboo_hut.js
 * Phase 2 Part B (Wave P2R06 Seat 1) Reworked Homeland Village Building Module:
 * `c7_homeb_lizardfolk_smokefish_bamboo_hut` - 蜥蜴人熏鱼竹棚屋
 * (Lizardfolk Smokefish Bamboo Hut).
 *
 * Part B R18 Architecture & Engineering Guarantees:
 *  1. Two real named movable child submeshes bound in `handle.object3D`, `handle.kineticParts`,
 *     and `atomicSpec`:
 *       - `bamboo_hut_smoke_vent`: hinged woven-bamboo ridge smoke exhaust hood atop the open
 *         thatched roof ridge vent (`mode: 'rotate'`, `axis: [1, 0, 0]`).
 *       - `bamboo_hut_drying_arm`: pivoting cantilevered bamboo smoking/drying swing arm on the
 *         South-East veranda post (pure empty rack arm, zero baked fish; `mode: 'rotate'`,
 *         `axis: [0, 1, 0]`).
 *  2. High-relief 4-sided stilted bamboo & palm-thatch architecture: grounded hardwood stilts
 *     with rattan cross-bracing, stepped bamboo entrance stair ramp, bundled bamboo wall posts,
 *     four-sided recessed bamboo-lattice windows, and deep overhanging palm-thatch hip-and-gable
 *     roof with crossed ridge-horn finials.
 *  3. Self-consistent 1 story across `spec`, `facadePlan`, and `interiorMeta` (`stories: 1`,
 *     `floors: 1`, `storyHeightsMeters: [3.52]`, 1 pure empty walkable hall).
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

export const entryId = 'c7_homeb_lizardfolk_smokefish_bamboo_hut';

const VS = 0.08; // 80mm bamboo culm lashings, lattice shutters & palm-thatch eaves
const GRID_W = 148; // 11.84m width
const GRID_H = 104; // 8.32m height
const GRID_D = 124; // 9.92m depth (including South veranda & bamboo access ramp)

const GRADE = 0; // Flush stilt footing contact at Y = 0
const DECK_Y = 12; // Raised stilt bamboo floor deck at +0.96m
const PLATE = 56; // Eaves plate at +4.48m (clear story height = 44 * 0.08 = 3.52m)

// Main 1-story Stilted Bamboo Hut envelope
const A = 20;
const B = 128;
const C = 18;
const D = 90;
const MID = Math.floor((A + B) / 2); // 74
const MID_Z = Math.floor((C + D) / 2); // 54

// Main unobstructed entrance portal on South wall above deck (gz = D)
const DOOR_W_CELLS = 20; // 1.60m clear width (>= 0.90m)
const DOOR_H_CELLS = 30; // 2.40m clear height (>= 1.95m)

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((PLATE - DECK_Y) * VS).toFixed(4); // 3.52m

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
  stories: 1,
  floors: 1,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 1,
  floors: 1,
  storyHeightsMeters: Object.freeze([STORY1_M]),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W_CELLS * VS).toFixed(4),
    height: +(DOOR_H_CELLS * VS).toFixed(4),
  }),
  doorBaseY: toLocalY(DECK_Y),
  door: Object.freeze({
    cellX: MID,
    cellY: DECK_Y,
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
      id: 'smokefish_processing_storage_hall',
      name: '干栏竹席熏鱼操作与贮存主厅',
      floor: 0,
      floorY: toLocalY(DECK_Y),
      ceilingM: STORY1_M,
      kind: 'bamboo_smokehouse_hall',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'lizardfolk_smokefish_bamboo_hut',
  name: '蜥蜴人熏鱼竹棚屋',
  nameEn: 'Lizardfolk Smokefish Bamboo Hut',
  lore: '沼泽湿地的干栏式青竹熏鱼棚屋，高脚硬木桩架与斜坡竹梯防潮避水，屋脊竹编排烟盖板与外廊可旋熏架摇臂兼顾熏制排烟与通风，室内保持纯空竹屋壳体。',
  category: 'building',
  domain: 'buildings_rural_homeland_micro_villages_b',
  stories: 1,
  floors: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  tags: Object.freeze([
    'building',
    'homeland',
    'lizardfolk',
    'bamboo_hut',
    'smokehouse',
    'stilt_house',
    'p2r06',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  stories: 1,
  floors: 1,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_main_entrance',
      role: 'hut_main_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 30) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: toLocalY(DECK_Y), z: toLocalZ(D + 8) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 34) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_smoke_vent',
      role: 'ridge_smoke_vent_actuator',
      part: 'bamboo_hut_smoke_vent',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: toLocalY(DECK_Y), z: toLocalZ(MID_Z + 12) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: toLocalY(DECK_Y), z: toLocalZ(MID_Z + 6) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: toLocalY(DECK_Y), z: toLocalZ(MID_Z + 16) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_drying_arm',
      role: 'veranda_drying_swing_arm',
      part: 'bamboo_hut_drying_arm',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B - 14), y: toLocalY(DECK_Y), z: toLocalZ(D + 12) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B - 14), y: toLocalY(DECK_Y), z: toLocalZ(D + 7) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B - 14), y: toLocalY(DECK_Y), z: toLocalZ(D + 16) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_smokehouse_hall',
      role: 'smokehouse_interior_space',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID - 16), y: toLocalY(DECK_Y), z: toLocalZ(MID_Z + 8) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID - 16), y: toLocalY(DECK_Y), z: toLocalZ(MID_Z) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID - 16), y: toLocalY(DECK_Y), z: toLocalZ(MID_Z + 12) }),
        facingRad: Math.PI,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'control_smoke_vent',
      kind: 'control',
      node: 'bamboo_hut_smoke_vent',
      socket: 'sock_smoke_vent',
      at: Object.freeze([toLocalX(MID), toLocalY(95), toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'control_drying_arm',
      kind: 'control',
      node: 'bamboo_hut_drying_arm',
      socket: 'sock_drying_arm',
      at: Object.freeze([toLocalX(B - 14), toLocalY(38), toLocalZ(D + 10)]),
    }),
    Object.freeze({
      id: 'door_hut_main',
      kind: 'door',
      socket: 'sock_main_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(DECK_Y + 14), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'station_smokehouse_hall',
      kind: 'station',
      domain: 'smokehouse',
      socket: 'sock_smokehouse_hall',
      at: Object.freeze([toLocalX(MID - 16), toLocalY(DECK_Y + 2), toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'text_bamboo_totem_plaque',
      kind: 'text',
      socket: 'sock_main_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(DECK_Y + 34), toLocalZ(D + 2)]),
    }),
  ]),
});

function makeBambooWall(loHex, hiHex) {
  const node = shadeColorHex(loHex, 0.88);
  const mid = shadeColorHex(hiHex, 0.95);
  return (_x, y, _z) => {
    if (y % 6 === 0) return node;
    return Math.floor(y / 6) % 2 === 0 ? hiHex : mid;
  };
}

function makeWarmWindowGlow(y0, h) {
  const hi = 0xffe89e;
  const mid = 0xffc057;
  const lo = 0xf2902e;
  return (_x, y, _z) => {
    const t = (y - y0) / Math.max(1, h - 1);
    if (t < 0.38) return hi;
    if (t < 0.74) return mid;
    return lo;
  };
}

function addBambooLantern(g, cx, cy, cz, capCol, glowCol) {
  g.box(cx - 1, cy + 2, cz - 1, cx + 1, cy + 3, cz + 1, capCol);
  g.box(cx, cy + 4, cz, cx, cy + 6, cz, capCol);
  g.box(cx - 1, cy - 2, cz - 1, cx + 1, cy + 1, cz + 1, glowCol, 'emissive_lamp');
  g.box(cx - 1, cy - 3, cz - 1, cx + 1, cy - 3, cz + 1, capCol);
}

function carveBambooWindowZ(g, cx, y0, zWall, wHalf, h, frameCol, lashingCol, wallDir, glowCol) {
  const zIn = Math.min(zWall, zWall - wallDir * 3);
  const zOut = Math.max(zWall, zWall - wallDir * 3);
  g.clearBox(cx - wHalf, y0, zIn - 1, cx + wHalf + 1, y0 + h, zOut + 2);
  if (glowCol) {
    // 2-voxel-thick warm orange-amber emissive_lamp backing right behind the lattice (survives LOD1 & oblique angles)
    const zG0 = Math.min(zWall - wallDir * 1, zWall - wallDir * 2);
    const zG1 = Math.max(zWall - wallDir * 1, zWall - wallDir * 2);
    g.box(cx - wHalf, y0, zG0, cx + wHalf, y0 + h - 1, zG1, glowCol, 'emissive_lamp');
  }
  g.box(cx - wHalf - 2, y0 - 2, zWall, cx + wHalf + 3, y0, zWall + wallDir * 1, frameCol);
  g.box(cx - wHalf - 2, y0 + h, zWall, cx + wHalf + 3, y0 + h + 2, zWall + wallDir * 1, frameCol);
  g.box(cx - wHalf - 2, y0, zWall, cx - wHalf, y0 + h, zWall + wallDir * 1, frameCol);
  g.box(cx + wHalf + 1, y0, zWall, cx + wHalf + 3, y0 + h, zWall + wallDir * 1, frameCol);
  // Slim 1-voxel bamboo vertical & horizontal lattice bars so warm stove glow shines cleanly through
  for (let dx = -wHalf + 4; dx <= wHalf - 4; dx += 5) {
    g.box(cx + dx, y0, zWall, cx + dx, y0 + h, zWall, lashingCol);
  }
  g.box(cx - wHalf, y0 + Math.floor(h / 2), zWall, cx + wHalf + 1, y0 + Math.floor(h / 2), zWall, lashingCol);
}

function carveBambooWindowX(g, xWall, y0, cz, wHalf, h, frameCol, lashingCol, wallDir, glowCol) {
  const xIn = Math.min(xWall, xWall - wallDir * 3);
  const xOut = Math.max(xWall, xWall - wallDir * 3);
  g.clearBox(xIn - 1, y0, cz - wHalf, xOut + 2, y0 + h, cz + wHalf + 1);
  if (glowCol) {
    // 2-voxel-thick warm orange-amber emissive_lamp backing right behind the lattice (survives LOD1 & oblique angles)
    const xG0 = Math.min(xWall - wallDir * 1, xWall - wallDir * 2);
    const xG1 = Math.max(xWall - wallDir * 1, xWall - wallDir * 2);
    g.box(xG0, y0, cz - wHalf, xG1, y0 + h - 1, cz + wHalf, glowCol, 'emissive_lamp');
  }
  g.box(xWall, y0 - 2, cz - wHalf - 2, xWall + wallDir * 1, y0, cz + wHalf + 3, frameCol);
  g.box(xWall, y0 + h, cz - wHalf - 2, xWall + wallDir * 1, y0 + h + 2, cz + wHalf + 3, frameCol);
  g.box(xWall, y0, cz - wHalf - 2, xWall + wallDir * 1, y0 + h, cz - wHalf, frameCol);
  g.box(xWall, y0, cz + wHalf + 1, xWall + wallDir * 1, y0 + h, cz + wHalf + 3, frameCol);
  for (let dz = -wHalf + 4; dz <= wHalf - 4; dz += 5) {
    g.box(xWall, y0, cz + dz, xWall, y0 + h, cz + dz, lashingCol);
  }
  g.box(xWall, y0 + Math.floor(h / 2), cz - wHalf, xWall, y0 + Math.floor(h / 2), cz + wHalf + 1, lashingCol);
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const stiltTimber = 0x4b3522;
  const rattanDark = 0x362415;
  const bambooGreen = makeBambooWall(0x637a43, 0x829b58);
  const bambooGold = 0xb59c5b;
  const bambooDeck = 0x9b8248;
  const thatchMain = 0x8e743c;
  const thatchDark = 0x6b5528;
  const palmGreen = 0x4b6a3b;
  const clayTerracotta = paint('ashlar', 0x9a563b);
  const lampGlow = 0xffe68a;
  const emberCore = 0xffbd4f;
  const emberEdge = 0xe87a24;
  const winGlow = makeWarmWindowGlow(DECK_Y + 14, 16);

  // =========================================================================
  // 1. STILTED HARDWOOD PILINGS, DECK PLATFORM & SLOPED BAMBOO ACCESS STAIR
  // =========================================================================
  // 4x4 grid of seasoned wetland hardwood stilts grounded flush at Y = 0..DECK_Y (12)
  const stiltXs = [A - 2, A + 32, B - 35, B - 1];
  const stiltZs = [C - 2, C + 32, D - 2, D + 13];
  for (const sx of stiltXs) {
    for (const sz of stiltZs) {
      g.box(sx, 0, sz, sx + 4, DECK_Y + 1, sz + 4, stiltTimber);
      g.box(sx - 1, 0, sz - 1, sx + 5, 2, sz + 5, clayTerracotta);
      g.box(sx - 1, 8, sz - 1, sx + 5, 10, sz + 5, rattanDark);
    }
  }
  // Under-deck longitudinal & transverse bamboo tie beams
  for (const sz of stiltZs) {
    g.box(A - 2, 7, sz + 1, B + 3, 9, sz + 3, stiltTimber);
  }
  for (const sx of stiltXs) {
    g.box(sx + 1, 7, C - 2, sx + 3, 9, D + 16, stiltTimber);
  }
  // Raised woven-bamboo stilt floor platform + open South veranda (gy = 10..12)
  g.box(A - 4, 10, C - 4, B + 5, DECK_Y + 1, D + 17, bambooDeck);

  // Stepped bamboo entrance ramp descending South from veranda (gz = D+17..D+29, gy = 12..0)
  for (let step = 0; step < 6; step += 1) {
    const sy = DECK_Y - step * 2;
    const sz = D + 17 + step * 2;
    g.box(MID - 11, 0, sz, MID + 12, sy, sz + 2, bambooGold);
    g.box(MID - 12, 0, sz, MID - 10, sy + 6, sz + 2, stiltTimber);
    g.box(MID + 11, 0, sz, MID + 13, sy + 6, sz + 2, stiltTimber);
  }

  // Open South veranda bamboo posts & perimeter railings (well clear of central entrance!)
  for (const px of [A - 2, A + 26, MID - 13, MID + 12, B - 28, B - 1]) {
    g.box(px, DECK_Y + 1, D + 13, px + 3, PLATE - 2, D + 16, stiltTimber);
    g.box(px - 1, DECK_Y + 10, D + 12, px + 4, DECK_Y + 12, D + 17, rattanDark);
  }
  // Veranda bamboo balustrades flanking entrance stair
  g.box(A - 2, DECK_Y + 8, D + 14, MID - 12, DECK_Y + 10, D + 16, bambooGold);
  g.box(MID + 13, DECK_Y + 8, D + 14, B + 2, DECK_Y + 10, D + 16, bambooGold);
  g.box(A - 3, DECK_Y + 8, D, A - 1, DECK_Y + 10, D + 15, bambooGold);
  g.box(B + 2, DECK_Y + 8, D, B + 4, DECK_Y + 10, D + 15, bambooGold);

  // =========================================================================
  // 2. PURE EMPTY 1-STORY BUNDLED-BAMBOO HUT SHELL (gy = DECK_Y..PLATE)
  // =========================================================================
  g.box(A, DECK_Y, C, B + 1, PLATE + 1, D + 1, bambooGreen);
  // Carve genuinely hollow empty interior (zero baked firepits or fish baskets!)
  g.clearBox(A + 3, DECK_Y + 1, C + 3, B - 2, PLATE - 1, D - 2);

  // Four-sided bundled vertical bamboo structural pilasters & horizontal rattan tie bands
  for (const bx of [A, A + 28, MID - 14, MID + 12, B - 30, B - 2]) {
    g.box(bx, DECK_Y, D, bx + 3, PLATE + 1, D + 3, bambooGold);
    g.box(bx, DECK_Y, C - 2, bx + 3, PLATE + 1, C + 1, bambooGold);
  }
  for (const bz of [C, C + 24, D - 26, D - 2]) {
    g.box(A - 2, DECK_Y, bz, A + 1, PLATE + 1, bz + 3, bambooGold);
    g.box(B, DECK_Y, bz, B + 3, PLATE + 1, bz + 3, bambooGold);
  }
  for (const ty of [DECK_Y + 14, PLATE - 3]) {
    g.box(A - 2, ty, C - 2, B + 3, ty + 2, D + 3, rattanDark);
    g.clearBox(A + 3, ty, C + 3, B - 2, ty + 2, D - 2);
  }

  // =========================================================================
  // 3. MAIN ENTRANCE PORTAL (True Hollowed, 1.60m wide x 2.40m tall, Unobstructed)
  // =========================================================================
  const doorHalfW = Math.floor(DOOR_W_CELLS / 2); // 10
  g.clearBox(MID - doorHalfW, DECK_Y + 1, D - 4, MID + doorHalfW, DECK_Y + DOOR_H_CELLS + 1, D + 6);
  // Bundled bamboo portal jambs, rattan lintel & carved tribal totem plaque
  g.box(MID - doorHalfW - 3, DECK_Y + 1, D, MID - doorHalfW, DECK_Y + DOOR_H_CELLS + 3, D + 3, stiltTimber);
  g.box(MID + doorHalfW, DECK_Y + 1, D, MID + doorHalfW + 3, DECK_Y + DOOR_H_CELLS + 3, D + 3, stiltTimber);
  g.box(MID - doorHalfW - 3, DECK_Y + DOOR_H_CELLS + 1, D, MID + doorHalfW + 3, DECK_Y + DOOR_H_CELLS + 4, D + 4, rattanDark);
  // Lizardfolk tribal smokehouse wood-and-terracotta crest (`text_bamboo_totem_plaque`)
  g.box(MID - 8, DECK_Y + DOOR_H_CELLS + 4, D + 1, MID + 8, DECK_Y + DOOR_H_CELLS + 8, D + 4, clayTerracotta);
  g.box(MID - 5, DECK_Y + DOOR_H_CELLS + 5, D + 2, MID + 5, DECK_Y + DOOR_H_CELLS + 7, D + 4, bambooGold);

  // =========================================================================
  // 4. REAL NAMED MOVABLE SUBMESH #1: `bamboo_hut_drying_arm`
  // =========================================================================
  const ARM_KEY = 'bamboo_hut_drying_arm';
  const armX = B - 14;
  const armY = 38;
  const armZ = D + 13;
  // Pivoting cantilevered bamboo smoking/drying swing arm (pure empty rack, zero baked fish!)
  g.box(armX - 1, armY - 4, armZ, armX + 2, armY + 5, armZ + 3, rattanDark, ARM_KEY);
  g.box(armX - 16, armY + 2, armZ + 1, armX + 2, armY + 4, armZ + 3, bambooGold, ARM_KEY);
  g.box(armX - 14, armY - 3, armZ + 1, armX, armY - 1, armZ + 3, bambooGold, ARM_KEY);
  // Diagonal brace strut & empty rattan suspension loops
  g.box(armX - 12, armY - 1, armZ + 1, armX - 10, armY + 2, armZ + 3, rattanDark, ARM_KEY);
  g.box(armX - 6, armY - 1, armZ + 1, armX - 4, armY + 2, armZ + 3, rattanDark, ARM_KEY);

  // =========================================================================
  // 5. FOUR-SIDED BAMBOO LATTICE WINDOWS & COMPLIANT `glassPanes`
  // =========================================================================
  const glassPanes = [];

  // South front flanking bamboo-lattice windows (well clear of central doorway!)
  for (const wx of [A + 16, B - 16]) {
    carveBambooWindowZ(g, wx, DECK_Y + 14, D, 7, 16, bambooGold, rattanDark, 1, winGlow);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(DECK_Y + 22), toLocalZ(D)]),
      size: Object.freeze([+(14 * VS).toFixed(4), +(14 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xffe099,
      opacity: 0.16,
    }));
  }
  // North rear bamboo-lattice windows (2 bays)
  for (const wx of [A + 28, B - 28]) {
    carveBambooWindowZ(g, wx, DECK_Y + 14, C, 8, 16, bambooGold, rattanDark, -1, winGlow);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(DECK_Y + 22), toLocalZ(C)]),
      size: Object.freeze([+(16 * VS).toFixed(4), +(14 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xffe099,
      opacity: 0.16,
    }));
  }
  // West (-X = A) & East (+X = B) side bamboo-lattice windows
  carveBambooWindowX(g, A, DECK_Y + 14, MID_Z, 8, 16, bambooGold, rattanDark, -1, winGlow);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(A), toLocalY(DECK_Y + 22), toLocalZ(MID_Z)]),
    size: Object.freeze([+(16 * VS).toFixed(4), +(14 * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0xffe099,
    opacity: 0.16,
  }));
  carveBambooWindowX(g, B, DECK_Y + 14, MID_Z, 8, 16, bambooGold, rattanDark, 1, winGlow);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(B), toLocalY(DECK_Y + 22), toLocalZ(MID_Z)]),
    size: Object.freeze([+(16 * VS).toFixed(4), +(14 * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0xffe099,
    opacity: 0.16,
  }));

  // Warm hanging woven-bamboo porch lanterns flanking the entrance stair (clear of doorway & drying arm)
  for (const [postX, armX0, armX1, lanX] of [
    [MID - 13, MID - 17, MID - 12, MID - 16],
    [MID + 12, MID + 13, MID + 17, MID + 16],
  ]) {
    g.box(armX0, PLATE - 6, D + 14, armX1, PLATE - 5, D + 15, rattanDark);
    g.box(postX, PLATE - 7, D + 13, postX + 2, PLATE - 5, D + 16, stiltTimber);
    addBambooLantern(g, lanX, PLATE - 12, D + 15, rattanDark, lampGlow);
  }
  // Flanking doorway wall lanterns & side eave lanterns (strictly inside roof overhang XZ bounds)
  g.box(MID - 13, PLATE - 9, D + 1, MID - 11, PLATE - 8, D + 4, rattanDark);
  addBambooLantern(g, MID - 12, PLATE - 14, D + 4, rattanDark, lampGlow);
  g.box(MID + 11, PLATE - 9, D + 1, MID + 13, PLATE - 8, D + 4, rattanDark);
  addBambooLantern(g, MID + 12, PLATE - 14, D + 4, rattanDark, lampGlow);
  g.box(A - 4, PLATE - 4, MID_Z - 1, A, PLATE - 3, MID_Z + 1, rattanDark);
  addBambooLantern(g, A - 3, PLATE - 10, MID_Z, rattanDark, lampGlow);
  g.box(B, PLATE - 4, MID_Z - 1, B + 4, PLATE - 3, MID_Z + 1, rattanDark);
  addBambooLantern(g, B + 3, PLATE - 10, MID_Z, rattanDark, lampGlow);
  // Interior doorway-facing warm hanging lantern & flush 2-voxel-thick sunken clay smokehouse ember grate
  addBambooLantern(g, MID, PLATE - 10, D - 10, rattanDark, lampGlow);
  g.box(MID - 6, DECK_Y - 1, MID_Z - 6, MID + 6, DECK_Y, MID_Z + 6, clayTerracotta);
  g.box(MID - 4, DECK_Y - 1, MID_Z - 4, MID + 4, DECK_Y, MID_Z + 4, (x, _y, z) => (
    Math.abs(x - MID) <= 2 && Math.abs(z - MID_Z) <= 2 ? lampGlow
      : ((x + z) % 2 === 0 ? emberCore : emberEdge)
  ), 'emissive_lamp');
  // Subtle rear eave lantern for balanced nighttime illumination
  g.box(MID - 1, PLATE - 6, C - 4, MID + 1, PLATE - 5, C, rattanDark);
  addBambooLantern(g, MID, PLATE - 12, C - 4, rattanDark, lampGlow);

  // =========================================================================
  // 6. OVERHANGING PALM-THATCH HIP-AND-GABLE ROOF & `bamboo_hut_smoke_vent`
  // =========================================================================
  const roofH = 34;
  const roofPeakY = PLATE + roofH; // gy = 90
  const halfSpanZ = 44;
  for (let dy = 0; dy <= roofH; dy += 1) {
    const insetZ = Math.round((dy / roofH) * halfSpanZ);
    const insetX = dy < 16 ? Math.round((dy / 16) * 10) : 10;
    const xL = A - 10 + insetX;
    const xR = B + 11 - insetX;
    const zF = C - 10 + insetZ;
    const zB = D + 20 - insetZ;
    if (zF > zB || xL > xR) break;
    const col = dy % 4 === 0 ? palmGreen : (dy % 2 === 0 ? thatchDark : thatchMain);
    g.box(xL, PLATE + dy, zF, xR, PLATE + dy + 2, zF + 4, col);
    g.box(xL, PLATE + dy, zB - 4, xR, PLATE + dy + 2, zB + 1, col);
    // Hip end skirts for lower half, then ventilated bamboo gable triangles above
    if (dy < 16) {
      g.box(xL, PLATE + dy, zF, xL + 4, PLATE + dy + 2, zB + 1, col);
      g.box(xR - 4, PLATE + dy, zF, xR, PLATE + dy + 2, zB + 1, col);
    } else if (zF + 4 < zB - 4) {
      g.box(xL, PLATE + dy, zF + 4, xL + 3, PLATE + dy + 1, zB - 4, bambooGold);
      g.box(xR - 3, PLATE + dy, zF + 4, xR, PLATE + dy + 1, zB - 4, bambooGold);
    }
  }
  // Open central smoke-exhaust slot in roof ridge (gx = MID-12..MID+12, gz = MID_Z-4..MID_Z+4)
  g.clearBox(MID - 12, roofPeakY - 4, MID_Z - 4, MID + 13, roofPeakY + 4, MID_Z + 5);
  // Bamboo ridge pole & crossed tribal roof-horn finials at West & East gable peaks
  g.box(A - 2, roofPeakY, MID_Z - 2, B + 3, roofPeakY + 2, MID_Z + 3, stiltTimber);
  g.box(A - 3, roofPeakY + 1, MID_Z - 1, A, roofPeakY + 9, MID_Z + 2, bambooGold);
  g.box(B + 1, roofPeakY + 1, MID_Z - 1, B + 4, roofPeakY + 9, MID_Z + 2, bambooGold);

  // REAL NAMED MOVABLE SUBMESH #2: `bamboo_hut_smoke_vent` (gy = 92..100)
  const VENT_KEY = 'bamboo_hut_smoke_vent';
  const vY = roofPeakY + 2; // 92
  // Hinged bamboo louver support struts & pitched woven-bamboo smoke hood cover
  g.box(MID - 12, vY, MID_Z - 4, MID - 10, vY + 4, MID_Z - 2, rattanDark, VENT_KEY);
  g.box(MID + 11, vY, MID_Z - 4, MID + 13, vY + 4, MID_Z - 2, rattanDark, VENT_KEY);
  g.box(MID - 12, vY, MID_Z + 3, MID - 10, vY + 4, MID_Z + 5, rattanDark, VENT_KEY);
  g.box(MID + 11, vY, MID_Z + 3, MID + 13, vY + 4, MID_Z + 5, rattanDark, VENT_KEY);
  g.box(MID - 14, vY + 3, MID_Z - 7, MID + 15, vY + 5, MID_Z + 8, thatchDark, VENT_KEY);
  g.box(MID - 13, vY + 5, MID_Z - 5, MID + 14, vY + 7, MID_Z + 6, palmGreen, VENT_KEY);
  g.box(MID - 12, vY + 7, MID_Z - 2, MID + 13, vY + 8, MID_Z + 3, bambooGold, VENT_KEY);

  // Propped-up Wetland Dyed Reed Sun-Blinds (angled outward so front glowing windows stay clearly visible)
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(A + 16), toLocalY(PLATE - 5), toLocalZ(D + 16)]),
      size: Object.freeze([1.4, 0.72]),
      rotation: Object.freeze([-1.05, 0, 0]),
      tint: 0x3b6e58,
      pin: 'top',
      amplitude: 0.04,
      phase: 0.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - 16), toLocalY(PLATE - 5), toLocalZ(D + 16)]),
      size: Object.freeze([1.4, 0.72]),
      rotation: Object.freeze([-1.05, 0, 0]),
      tint: 0x3b6e58,
      pin: 'top',
      amplitude: 0.04,
      phase: 1.9,
    }),
  ]);

  const kineticParts = Object.freeze([
    Object.freeze({
      node: VENT_KEY,
      mode: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toLocalX(MID), toLocalY(vY + 2), toLocalZ(MID_Z)]),
      amplitude: 0.48,
      speed: 0.35,
    }),
    Object.freeze({
      node: ARM_KEY,
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([toLocalX(armX), toLocalY(armY), toLocalZ(armZ)]),
      amplitude: 0.75,
      speed: 0.45,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.86,
    metalness: 0.06,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  // Bind named movable submesh buffers & children so getObjectByName(node) hits 100%
  if (Array.isArray(handle.object3D?.buffers)) {
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && (buf.materialKey === VENT_KEY || buf.materialKey === ARM_KEY)) {
        buf.name = buf.materialKey;
        if (handle.object3D.children?.[i]) {
          handle.object3D.children[i].name = buf.materialKey;
        }
      }
    }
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
