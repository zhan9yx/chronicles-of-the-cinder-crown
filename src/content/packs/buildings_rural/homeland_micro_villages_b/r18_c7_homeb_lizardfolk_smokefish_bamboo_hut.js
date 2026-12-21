/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/r18_c7_homeb_lizardfolk_smokefish_bamboo_hut.js
 * Phase 2 Part B (Wave P2R06 Seat 1) Reworked Homeland Village Building Module (Track B 0.0625m):
 * `c7_homeb_lizardfolk_smokefish_bamboo_hut` - 蜥蜴人熏鱼竹棚屋
 * (Lizardfolk Smokefish Bamboo Hut).
 *
 * Semantic material categories (docs/architecture_research/semantic_material_table.json):
 *  - timber: wetland hardwood stilts, rattan cross-bracing, bundled bamboo walls, deck & entrance stair ramp
 *  - thatch: overhanging palm-thatch hip-and-gable roof & woven smoke exhaust hood
 *  - ashlar / tile: terracotta stilt footings, tribal totem crest & stepped doorway relief frame
 *  - emissive_lamp: hanging woven-bamboo porch lanterns & sunken clay ember grate (dry shell, zero static water voxels)
 */

import {
  VoxelCraftGrid,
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

export const entryId = 'c7_homeb_lizardfolk_smokefish_bamboo_hut';

const VS = 0.0625; // 62.5mm Track B voxel scale (S = 1.28 from 0.08m)
const S = 0.08 / VS; // 1.28
const sc = (n) => Math.round(n * S);

const GRID_W = sc(148); // 189 -> 11.81m width
const GRID_H = sc(104); // 133 -> 8.31m height
const GRID_D = sc(124); // 159 -> 9.94m depth

const GRADE = 0; // Flush stilt footing contact at Y = 0
const DECK_Y = sc(12); // 15 -> 0.9375m
const PLATE = sc(56); // 72 -> 4.50m

const A = sc(20); // 26
const B = sc(128); // 164
const C = sc(18); // 23
const D = sc(90); // 115
const MID = Math.floor((A + B) / 2); // 95
const MID_Z = Math.floor((C + D) / 2); // 69

const DOOR_W_CELLS = sc(20); // 26 -> 1.625m clear width
const DOOR_H_CELLS = sc(30); // 38 -> 2.375m clear height

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((PLATE - DECK_Y) * VS).toFixed(4);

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
    +((B - A - sc(6)) * VS).toFixed(4),
    +((D - C - sc(6)) * VS).toFixed(4),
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
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + sc(30)) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: toLocalY(DECK_Y), z: toLocalZ(D + sc(8)) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + sc(34)) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_smoke_vent',
      role: 'ridge_smoke_vent_actuator',
      part: 'bamboo_hut_smoke_vent',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: toLocalY(DECK_Y), z: toLocalZ(MID_Z + sc(12)) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: toLocalY(DECK_Y), z: toLocalZ(MID_Z + sc(6)) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: toLocalY(DECK_Y), z: toLocalZ(MID_Z + sc(16)) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_drying_arm',
      role: 'veranda_drying_swing_arm',
      part: 'bamboo_hut_drying_arm',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B - sc(14)), y: toLocalY(DECK_Y), z: toLocalZ(D + sc(12)) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B - sc(14)), y: toLocalY(DECK_Y), z: toLocalZ(D + sc(7)) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(B - sc(14)), y: toLocalY(DECK_Y), z: toLocalZ(D + sc(16)) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_smokehouse_hall',
      role: 'smokehouse_interior_space',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID - sc(16)), y: toLocalY(DECK_Y), z: toLocalZ(MID_Z + sc(8)) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID - sc(16)), y: toLocalY(DECK_Y), z: toLocalZ(MID_Z) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID - sc(16)), y: toLocalY(DECK_Y), z: toLocalZ(MID_Z + sc(12)) }),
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
      at: Object.freeze([toLocalX(MID), toLocalY(sc(95)), toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'control_drying_arm',
      kind: 'control',
      node: 'bamboo_hut_drying_arm',
      socket: 'sock_drying_arm',
      at: Object.freeze([toLocalX(B - sc(14)), toLocalY(sc(38)), toLocalZ(D + sc(10))]),
    }),
    Object.freeze({
      id: 'door_hut_main',
      kind: 'door',
      socket: 'sock_main_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(DECK_Y + sc(14)), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'station_smokehouse_hall',
      kind: 'station',
      domain: 'smokehouse',
      socket: 'sock_smokehouse_hall',
      at: Object.freeze([toLocalX(MID - sc(16)), toLocalY(DECK_Y + sc(2)), toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'text_bamboo_totem_plaque',
      kind: 'text',
      socket: 'sock_main_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(DECK_Y + sc(34)), toLocalZ(D + sc(2))]),
    }),
  ]),
});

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
  g.box(cx - 1, cy + sc(2), cz - 1, cx + 1, cy + sc(3), cz + 1, capCol);
  g.box(cx, cy + sc(4), cz, cx, cy + sc(6), cz, capCol);
  g.box(cx - 1, cy - sc(2), cz - 1, cx + 1, cy + 1, cz + 1, glowCol, 'emissive_lamp');
  g.box(cx - 1, cy - sc(3), cz - 1, cx + 1, cy - sc(3), cz + 1, capCol);
}

function carveBambooWindowZ(g, cx, y0, zWall, wHalf, h, frameCol, lashingCol, wallDir, glowCol) {
  const zIn = Math.min(zWall, zWall - wallDir * sc(3));
  const zOut = Math.max(zWall, zWall - wallDir * sc(3));
  g.clearBox(cx - wHalf, y0, zIn - 1, cx + wHalf + 1, y0 + h, zOut + sc(2));
  if (glowCol) {
    const zG0 = Math.min(zWall - wallDir * 1, zWall - wallDir * sc(2));
    const zG1 = Math.max(zWall - wallDir * 1, zWall - wallDir * sc(2));
    g.box(cx - wHalf, y0, zG0, cx + wHalf, y0 + h - 1, zG1, glowCol, 'emissive_lamp');
  }
  g.box(cx - wHalf - sc(2), y0 - sc(2), zWall, cx + wHalf + sc(3), y0, zWall + wallDir * 1, frameCol);
  g.box(cx - wHalf - sc(2), y0 + h, zWall, cx + wHalf + sc(3), y0 + h + sc(2), zWall + wallDir * 1, frameCol);
  g.box(cx - wHalf - sc(2), y0, zWall, cx - wHalf, y0 + h, zWall + wallDir * 1, frameCol);
  g.box(cx + wHalf + 1, y0, zWall, cx + wHalf + sc(3), y0 + h, zWall + wallDir * 1, frameCol);
  for (let dx = -wHalf + sc(4); dx <= wHalf - sc(4); dx += sc(5)) {
    g.box(cx + dx, y0, zWall, cx + dx, y0 + h, zWall, lashingCol);
  }
  g.box(cx - wHalf, y0 + Math.floor(h / 2), zWall, cx + wHalf + 1, y0 + Math.floor(h / 2), zWall, lashingCol);
}

function carveBambooWindowX(g, xWall, y0, cz, wHalf, h, frameCol, lashingCol, wallDir, glowCol) {
  const xIn = Math.min(xWall, xWall - wallDir * sc(3));
  const xOut = Math.max(xWall, xWall - wallDir * sc(3));
  g.clearBox(xIn - 1, y0, cz - wHalf, xOut + sc(2), y0 + h, cz + wHalf + 1);
  if (glowCol) {
    const xG0 = Math.min(xWall - wallDir * 1, xWall - wallDir * sc(2));
    const xG1 = Math.max(xWall - wallDir * 1, xWall - wallDir * sc(2));
    g.box(xG0, y0, cz - wHalf, xG1, y0 + h - 1, cz + wHalf, glowCol, 'emissive_lamp');
  }
  g.box(xWall, y0 - sc(2), cz - wHalf - sc(2), xWall + wallDir * 1, y0, cz + wHalf + sc(3), frameCol);
  g.box(xWall, y0 + h, cz - wHalf - sc(2), xWall + wallDir * 1, y0 + h + sc(2), cz + wHalf + sc(3), frameCol);
  g.box(xWall, y0, cz - wHalf - sc(2), xWall + wallDir * 1, y0 + h, cz - wHalf, frameCol);
  g.box(xWall, y0, cz + wHalf + 1, xWall + wallDir * 1, y0 + h, cz + wHalf + sc(3), frameCol);
  for (let dz = -wHalf + sc(4); dz <= wHalf - sc(4); dz += sc(5)) {
    g.box(xWall, y0, cz + dz, xWall, y0 + h, cz + dz, lashingCol);
  }
  g.box(xWall, y0 + Math.floor(h / 2), cz - wHalf, xWall, y0 + Math.floor(h / 2), cz + wHalf + 1, lashingCol);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Semantic material palette (1-voxel paint() sampling at 0.0625m)
  const stiltTimber = paint('timber', 0x4b3522); // semantic: timber
  const rattanDark = paint('timber', 0x362415); // semantic: timber
  const bambooGreen = paint('timber', 0x748e4e); // semantic: timber
  const bambooGold = paint('timber', 0xb59c5b); // semantic: timber
  const bambooDeck = paint('timber', 0x9b8248); // semantic: timber
  const thatchMain = paint('thatch', 0x8e743c); // semantic: thatch
  const thatchDark = paint('thatch', 0x6b5528); // semantic: thatch
  const palmGreen = paint('thatch', 0x4b6a3b); // semantic: thatch
  const clayTerracotta = paint('ashlar', 0x9a563b); // semantic: ashlar
  const lampGlow = 0xffe68a; // semantic: emissive_lamp
  const emberCore = 0xffbd4f; // semantic: emissive_lamp
  const emberEdge = 0xe87a24; // semantic: emissive_lamp
  const winGlow = makeWarmWindowGlow(DECK_Y + sc(14), sc(16));

  // =========================================================================
  // 1. STILTED HARDWOOD PILINGS, DECK PLATFORM & SLOPED BAMBOO ACCESS STAIR
  // =========================================================================
  const stiltXs = [A - sc(2), A + sc(32), B - sc(35), B - 1];
  const stiltZs = [C - sc(2), C + sc(32), D - sc(2), D + sc(13)];
  for (const sx of stiltXs) {
    for (const sz of stiltZs) {
      g.box(sx, 0, sz, sx + sc(4), DECK_Y + 1, sz + sc(4), stiltTimber);
      g.box(sx - 1, 0, sz - 1, sx + sc(5), sc(2), sz + sc(5), clayTerracotta);
      g.box(sx - 1, sc(8), sz - 1, sx + sc(5), sc(10), sz + sc(5), rattanDark);
    }
  }
  for (const sz of stiltZs) {
    g.box(A - sc(2), sc(7), sz + 1, B + sc(3), sc(9), sz + sc(3), stiltTimber);
  }
  for (const sx of stiltXs) {
    g.box(sx + 1, sc(7), C - sc(2), sx + sc(3), sc(9), D + sc(16), stiltTimber);
  }
  g.box(A - sc(4), sc(10), C - sc(4), B + sc(5), DECK_Y + 1, D + sc(17), bambooDeck);

  // Stepped bamboo entrance ramp descending South from veranda
  for (let step = 0; step < 6; step += 1) {
    const sy = DECK_Y - sc(step * 2);
    const sz = D + sc(17 + step * 2);
    g.box(MID - sc(11), 0, sz, MID + sc(12), sy, sz + sc(2), bambooGold);
    g.box(MID - sc(12), 0, sz, MID - sc(10), sy + sc(6), sz + sc(2), stiltTimber);
    g.box(MID + sc(11), 0, sz, MID + sc(13), sy + sc(6), sz + sc(2), stiltTimber);
  }

  for (const px of [A - sc(2), A + sc(26), MID - sc(13), MID + sc(12), B - sc(28), B - 1]) {
    g.box(px, DECK_Y + 1, D + sc(13), px + sc(3), PLATE - sc(2), D + sc(16), stiltTimber);
    g.box(px - 1, DECK_Y + sc(10), D + sc(12), px + sc(4), DECK_Y + sc(12), D + sc(17), rattanDark);
  }
  g.box(A - sc(2), DECK_Y + sc(8), D + sc(14), MID - sc(12), DECK_Y + sc(10), D + sc(16), bambooGold);
  g.box(MID + sc(13), DECK_Y + sc(8), D + sc(14), B + sc(2), DECK_Y + sc(10), D + sc(16), bambooGold);
  g.box(A - sc(3), DECK_Y + sc(8), D, A - 1, DECK_Y + sc(10), D + sc(15), bambooGold);
  g.box(B + sc(2), DECK_Y + sc(8), D, B + sc(4), DECK_Y + sc(10), D + sc(15), bambooGold);

  // =========================================================================
  // 2. PURE EMPTY 1-STORY BUNDLED-BAMBOO HUT SHELL & ARCHITECTURAL RELIEF
  // =========================================================================
  g.box(A, DECK_Y, C, B + 1, PLATE + 1, D + 1, bambooGreen);
  g.clearBox(A + sc(3), DECK_Y + 1, C + sc(3), B - sc(2), PLATE - 1, D - sc(2));

  for (const bx of [A, A + sc(28), MID - sc(14), MID + sc(12), B - sc(30), B - sc(2)]) {
    g.box(bx, DECK_Y, D, bx + sc(3), PLATE + 1, D + sc(3), bambooGold);
    g.box(bx, DECK_Y, C - sc(2), bx + sc(3), PLATE + 1, C + 1, bambooGold);
  }
  for (const bz of [C, C + sc(24), D - sc(26), D - sc(2)]) {
    g.box(A - sc(2), DECK_Y, bz, A + 1, PLATE + 1, bz + sc(3), bambooGold);
    g.box(B, DECK_Y, bz, B + sc(3), PLATE + 1, bz + sc(3), bambooGold);
  }
  for (const ty of [DECK_Y + sc(14), PLATE - sc(3)]) {
    g.box(A - sc(2), ty, C - sc(2), B + sc(3), ty + sc(2), D + sc(3), rattanDark);
    g.clearBox(A + sc(3), ty, C + sc(3), B - sc(2), ty + sc(2), D - sc(2));
  }

  // ArchitecturalRelief: stepped bamboo-and-terracotta doorway piers & arched tribal lintel
  const doorHalfW = Math.floor(DOOR_W_CELLS / 2); // 13
  const frontWall = wallFrame(g, 'front', D);
  steppedPier(frontWall, {
    center: MID - doorHalfW - 4,
    base: DECK_Y + 1,
    spring: DECK_Y + DOOR_H_CELLS,
    half: 3,
    stone: stiltTimber,
    trim: clayTerracotta,
  });
  steppedPier(frontWall, {
    center: MID + doorHalfW + 4,
    base: DECK_Y + 1,
    spring: DECK_Y + DOOR_H_CELLS,
    half: 3,
    stone: stiltTimber,
    trim: clayTerracotta,
  });
  archRing(frontWall, {
    center: MID,
    spring: DECK_Y + DOOR_H_CELLS - 10,
    radius: doorHalfW,
    thickness: 4,
    depth: 3,
    stone: bambooGold,
    joint: rattanDark,
    key: clayTerracotta,
  });

  // =========================================================================
  // 3. MAIN ENTRANCE PORTAL (True Hollowed, Unobstructed)
  // =========================================================================
  g.clearBox(MID - doorHalfW, DECK_Y + 1, D - sc(4), MID + doorHalfW, DECK_Y + DOOR_H_CELLS + 1, D + sc(6));
  g.box(MID - doorHalfW - sc(3), DECK_Y + 1, D, MID - doorHalfW, DECK_Y + DOOR_H_CELLS + sc(3), D + sc(3), stiltTimber);
  g.box(MID + doorHalfW, DECK_Y + 1, D, MID + doorHalfW + sc(3), DECK_Y + DOOR_H_CELLS + sc(3), D + sc(3), stiltTimber);
  g.box(MID - doorHalfW - sc(3), DECK_Y + DOOR_H_CELLS + 1, D, MID + doorHalfW + sc(3), DECK_Y + DOOR_H_CELLS + sc(4), D + sc(4), rattanDark);
  g.box(MID - sc(8), DECK_Y + DOOR_H_CELLS + sc(4), D + 1, MID + sc(8), DECK_Y + DOOR_H_CELLS + sc(8), D + sc(4), clayTerracotta);
  g.box(MID - sc(5), DECK_Y + DOOR_H_CELLS + sc(5), D + sc(2), MID + sc(5), DECK_Y + DOOR_H_CELLS + sc(7), D + sc(4), bambooGold);

  // =========================================================================
  // 4. REAL NAMED MOVABLE SUBMESH #1: `bamboo_hut_drying_arm`
  // =========================================================================
  const ARM_KEY = 'bamboo_hut_drying_arm';
  const armX = B - sc(14);
  const armY = sc(38);
  const armZ = D + sc(13);
  g.box(armX - 1, armY - sc(4), armZ, armX + sc(2), armY + sc(5), armZ + sc(3), rattanDark, ARM_KEY);
  g.box(armX - sc(16), armY + sc(2), armZ + 1, armX + sc(2), armY + sc(4), armZ + sc(3), bambooGold, ARM_KEY);
  g.box(armX - sc(14), armY - sc(3), armZ + 1, armX, armY - 1, armZ + sc(3), bambooGold, ARM_KEY);
  g.box(armX - sc(12), armY - 1, armZ + 1, armX - sc(10), armY + sc(2), armZ + sc(3), rattanDark, ARM_KEY);
  g.box(armX - sc(6), armY - 1, armZ + 1, armX - sc(4), armY + sc(2), armZ + sc(3), rattanDark, ARM_KEY);

  // =========================================================================
  // 5. FOUR-SIDED BAMBOO LATTICE WINDOWS & COMPLIANT `glassPanes`
  // =========================================================================
  const glassPanes = [];

  for (const wx of [A + sc(16), B - sc(16)]) {
    carveBambooWindowZ(g, wx, DECK_Y + sc(14), D, sc(7), sc(16), bambooGold, rattanDark, 1, winGlow);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(DECK_Y + sc(22)), toLocalZ(D)]),
      size: Object.freeze([+(sc(14) * VS).toFixed(4), +(sc(14) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xffe099,
      opacity: 0.16,
    }));
  }
  for (const wx of [A + sc(28), B - sc(28)]) {
    carveBambooWindowZ(g, wx, DECK_Y + sc(14), C, sc(8), sc(16), bambooGold, rattanDark, -1, winGlow);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(DECK_Y + sc(22)), toLocalZ(C)]),
      size: Object.freeze([+(sc(16) * VS).toFixed(4), +(sc(14) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xffe099,
      opacity: 0.16,
    }));
  }
  carveBambooWindowX(g, A, DECK_Y + sc(14), MID_Z, sc(8), sc(16), bambooGold, rattanDark, -1, winGlow);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(A), toLocalY(DECK_Y + sc(22)), toLocalZ(MID_Z)]),
    size: Object.freeze([+(sc(16) * VS).toFixed(4), +(sc(14) * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0xffe099,
    opacity: 0.16,
  }));
  carveBambooWindowX(g, B, DECK_Y + sc(14), MID_Z, sc(8), sc(16), bambooGold, rattanDark, 1, winGlow);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(B), toLocalY(DECK_Y + sc(22)), toLocalZ(MID_Z)]),
    size: Object.freeze([+(sc(16) * VS).toFixed(4), +(sc(14) * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0xffe099,
    opacity: 0.16,
  }));

  for (const [postX, armX0, armX1, lanX] of [
    [MID - sc(13), MID - sc(17), MID - sc(12), MID - sc(16)],
    [MID + sc(12), MID + sc(13), MID + sc(17), MID + sc(16)],
  ]) {
    g.box(armX0, PLATE - sc(6), D + sc(14), armX1, PLATE - sc(5), D + sc(15), rattanDark);
    g.box(postX, PLATE - sc(7), D + sc(13), postX + sc(2), PLATE - sc(5), D + sc(16), stiltTimber);
    addBambooLantern(g, lanX, PLATE - sc(12), D + sc(15), rattanDark, lampGlow);
  }
  g.box(MID - sc(13), PLATE - sc(9), D + 1, MID - sc(11), PLATE - sc(8), D + sc(4), rattanDark);
  addBambooLantern(g, MID - sc(12), PLATE - sc(14), D + sc(4), rattanDark, lampGlow);
  g.box(MID + sc(11), PLATE - sc(9), D + 1, MID + sc(13), PLATE - sc(8), D + sc(4), rattanDark);
  addBambooLantern(g, MID + sc(12), PLATE - sc(14), D + sc(4), rattanDark, lampGlow);
  g.box(A - sc(4), PLATE - sc(4), MID_Z - 1, A, PLATE - sc(3), MID_Z + 1, rattanDark);
  addBambooLantern(g, A - sc(3), PLATE - sc(10), MID_Z, rattanDark, lampGlow);
  g.box(B, PLATE - sc(4), MID_Z - 1, B + sc(4), PLATE - sc(3), MID_Z + 1, rattanDark);
  addBambooLantern(g, B + sc(3), PLATE - sc(10), MID_Z, rattanDark, lampGlow);
  addBambooLantern(g, MID, PLATE - sc(10), D - sc(10), rattanDark, lampGlow);
  g.box(MID - sc(6), DECK_Y - 1, MID_Z - sc(6), MID + sc(6), DECK_Y, MID_Z + sc(6), clayTerracotta);
  g.box(MID - sc(4), DECK_Y - 1, MID_Z - sc(4), MID + sc(4), DECK_Y, MID_Z + sc(4), (x, _y, z) => (
    Math.abs(x - MID) <= sc(2) && Math.abs(z - MID_Z) <= sc(2) ? lampGlow
      : ((x + z) % 2 === 0 ? emberCore : emberEdge)
  ), 'emissive_lamp');
  g.box(MID - 1, PLATE - sc(6), C - sc(4), MID + 1, PLATE - sc(5), C, rattanDark);
  addBambooLantern(g, MID, PLATE - sc(12), C - sc(4), rattanDark, lampGlow);

  // =========================================================================
  // 6. OVERHANGING PALM-THATCH HIP-AND-GABLE ROOF & `bamboo_hut_smoke_vent`
  // =========================================================================
  const roofH = sc(34);
  const roofPeakY = PLATE + roofH;
  const halfSpanZ = sc(44);
  for (let dy = 0; dy <= roofH; dy += 1) {
    const insetZ = Math.round((dy / roofH) * halfSpanZ);
    const insetX = dy < sc(16) ? Math.round((dy / sc(16)) * sc(10)) : sc(10);
    const xL = A - sc(10) + insetX;
    const xR = B + sc(11) - insetX;
    const zF = C - sc(10) + insetZ;
    const zB = D + sc(20) - insetZ;
    if (zF > zB || xL > xR) break;
    const col = dy % 5 === 0 ? palmGreen : (dy % 2 === 0 ? thatchDark : thatchMain);
    g.box(xL, PLATE + dy, zF, xR, PLATE + dy + sc(2), zF + sc(4), col);
    g.box(xL, PLATE + dy, zB - sc(4), xR, PLATE + dy + sc(2), zB + 1, col);
    if (dy < sc(16)) {
      g.box(xL, PLATE + dy, zF, xL + sc(4), PLATE + dy + sc(2), zB + 1, col);
      g.box(xR - sc(4), PLATE + dy, zF, xR, PLATE + dy + sc(2), zB + 1, col);
    } else if (zF + sc(4) < zB - sc(4)) {
      g.box(xL, PLATE + dy, zF + sc(4), xL + sc(3), PLATE + dy + 1, zB - sc(4), bambooGold);
      g.box(xR - sc(3), PLATE + dy, zF + sc(4), xR, PLATE + dy + 1, zB - sc(4), bambooGold);
    }
  }
  g.clearBox(MID - sc(12), roofPeakY - sc(4), MID_Z - sc(4), MID + sc(13), roofPeakY + sc(4), MID_Z + sc(5));
  g.box(A - sc(2), roofPeakY, MID_Z - sc(2), B + sc(3), roofPeakY + sc(2), MID_Z + sc(3), stiltTimber);
  g.box(A - sc(3), roofPeakY + 1, MID_Z - 1, A, roofPeakY + sc(9), MID_Z + sc(2), bambooGold);
  g.box(B + 1, roofPeakY + 1, MID_Z - 1, B + sc(4), roofPeakY + sc(9), MID_Z + sc(2), bambooGold);

  // REAL NAMED MOVABLE SUBMESH #2: `bamboo_hut_smoke_vent`
  const VENT_KEY = 'bamboo_hut_smoke_vent';
  const vY = roofPeakY + sc(2);
  g.box(MID - sc(12), vY, MID_Z - sc(4), MID - sc(10), vY + sc(4), MID_Z - sc(2), rattanDark, VENT_KEY);
  g.box(MID + sc(11), vY, MID_Z - sc(4), MID + sc(13), vY + sc(4), MID_Z - sc(2), rattanDark, VENT_KEY);
  g.box(MID - sc(12), vY, MID_Z + sc(3), MID - sc(10), vY + sc(4), MID_Z + sc(5), rattanDark, VENT_KEY);
  g.box(MID + sc(11), vY, MID_Z + sc(3), MID + sc(13), vY + sc(4), MID_Z + sc(5), rattanDark, VENT_KEY);
  g.box(MID - sc(14), vY + sc(3), MID_Z - sc(7), MID + sc(15), vY + sc(5), MID_Z + sc(8), thatchDark, VENT_KEY);
  g.box(MID - sc(13), vY + sc(5), MID_Z - sc(5), MID + sc(14), vY + sc(7), MID_Z + sc(6), palmGreen, VENT_KEY);
  g.box(MID - sc(12), vY + sc(7), MID_Z - sc(2), MID + sc(13), Math.min(GRID_H - 1, vY + sc(8)), MID_Z + sc(3), bambooGold, VENT_KEY);

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(A + sc(16)), toLocalY(PLATE - sc(5)), toLocalZ(D + sc(16))]),
      size: Object.freeze([1.4, 0.72]),
      rotation: Object.freeze([-1.05, 0, 0]),
      tint: 0x3b6e58,
      pin: 'top',
      amplitude: 0.04,
      phase: 0.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - sc(16)), toLocalY(PLATE - sc(5)), toLocalZ(D + sc(16))]),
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
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toLocalX(MID), toLocalY(vY + sc(2)), toLocalZ(MID_Z)]),
      amplitude: 0.48,
      speed: 0.35,
    }),
    Object.freeze({
      node: ARM_KEY,
      mode: 'oscillate',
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

  if (Array.isArray(handle.object3D?.buffers)) {
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && (buf.materialKey === VENT_KEY || buf.materialKey === ARM_KEY)) {
        buf.name = buf.materialKey;
        _attachKineticTransform(buf);
        if (handle.object3D.children?.[i]) {
          handle.object3D.children[i].name = buf.materialKey;
          _attachKineticTransform(handle.object3D.children[i]);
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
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
    node: 'bamboo_hut_smoke_vent',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([0, 6.25, 0]),
    amplitude: 0.48,
    speed: 0.35,
  }),
  Object.freeze({
    node: 'bamboo_hut_drying_arm',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([2.5, 2.75, 2.25]),
    amplitude: 0.75,
    speed: 0.45,
  }),
]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.5,8.125,9],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.2,"hz":3.6,"floorY":0,"ceiling":6.9063}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
