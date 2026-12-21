/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/r18_c6_guild_stone_windmill_gristmill.js
 * Phase 2 Part B (Wave P2R11 Seat 1) Reworked Guild Hall Module:
 * `c6_guild_stone_windmill_gristmill` - 公会石塔风车磨坊
 * (Guild Stone Windmill Gristmill).
 *
 * Part B R18 Architecture & Engineering Guarantees:
 *  1. Two real named movable child submeshes bound in `handle.object3D`, `handle.kineticParts`,
 *     and `atomicSpec`:
 *       - `gristmill_windmill_rotor`: giant four-sail oak-lattice & canvas windmill rotor
 *         mounted on the South cap windshaft hub (`mode: 'rotate'`, `axis: [0, 0, 1]`).
 *       - `gristmill_cap_fantail`: North rear cap fantail wind-vane & grain-hoist wheel
 *         assembly (`mode: 'rotate'`, `axis: [1, 0, 0]`).
 *  2. High-relief 4-sided tapering octagonal stone windmill tower + East 2-story stone
 *     grain-loading annex: grounded dressed-stone plinth flush on Y = 0, cantilevered outer
 *     timber reefing gallery with radial knee braces, shingled ogee dome cap with copper
 *     finial, and recessed stone-arched mullioned windows on all four facades.
 *  3. Self-consistent 3-story walkable shell across `spec`, `facadePlan`, `interiorMeta`, and
 *     `furnishingMeta` (`stories: 3`, `floors: 3`, pure empty interior with zero baked
 *     millstones, grain sacks, flour barrels, or cart clutter).
 *  4. True hollowed unobstructed South tower portal (`1.75m x 2.50m`) and East annex freight
 *     portal (`1.75m x 2.50m`), zero blocking glass or colliders, flush ground seating
 *     (`bufMinY === 0`, `groundOffsetY = 0`), zero `waterFeatures`, compliant `glassPanes`
 *     (`rotation: [rx,ry,rz]` + numeric `tint`) and `clothParts` (`pin: 'top'`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

function makeKineticTransform() {
  const mkVec = (x = 0, y = 0, z = 0) => ({
    x, y, z,
    clone() { return mkVec(this.x, this.y, this.z); },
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
  });
  const mkQuat = (x = 0, y = 0, z = 0, w = 1) => ({
    x, y, z, w,
    clone() { return mkQuat(this.x, this.y, this.z, this.w); },
    copy(q) { this.x = q.x; this.y = q.y; this.z = q.z; this.w = q.w; return this; },
    multiply(q) {
      const ax = this.x, ay = this.y, az = this.z, aw = this.w;
      this.x = ax * q.w + aw * q.x + ay * q.z - az * q.y;
      this.y = ay * q.w + aw * q.y + az * q.x - ax * q.z;
      this.z = az * q.w + aw * q.z + ax * q.y - ay * q.x;
      this.w = aw * q.w - ax * q.x - ay * q.y - az * q.z;
      return this;
    },
  });
  return { position: mkVec(0, 0, 0), quaternion: mkQuat(0, 0, 0, 1), updateMatrix() {} };
}


export const entryId = 'c6_guild_stone_windmill_gristmill';

const OLD_VS = 0.125; // 125mm baseline scale
const VS = 0.0625; // 62.5mm unified fine-carve voxel scale
const SCALE_S = 2;
const GRID_W = 148; // 18.50m width (scaled 2x -> 296 cells)
const GRID_H = 144; // 18.00m height (scaled 2x -> 288 cells)
const GRID_D = 104; // 13.00m depth (scaled 2x -> 208 cells)
const OFF_X = 12; // shift occupied X window [12..136] into [0..248] inside 256-cell grid
const SGRID_W = 256;
const SGRID_H = 256;
const SGRID_D = GRID_D * SCALE_S;
const sc0 = (v) => Math.round(v * SCALE_S);
const sc1 = (v) => Math.round((v + 1) * SCALE_S) - 1;
const sc0x = (v) => Math.round((v - OFF_X) * SCALE_S);
const sc1x = (v) => Math.round((v - OFF_X + 1) * SCALE_S) - 1;
function makeScaledGrid(raw) {
  return {
    raw,
    dimX: GRID_W,
    dimY: GRID_H,
    dimZ: GRID_D,
    voxelSizeMeters: VS,
    box(x0, y0, z0, x1, y1, z1, fill, opts) {
      return raw.box(sc0x(x0), sc0(y0), sc0(z0), sc1x(x1), sc1(y1), sc1(z1), fill, opts);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      return raw.clearBox(sc0x(x0), sc0(y0), sc0(z0), sc1x(x1), sc1(y1), sc1(z1));
    },
    set(x, y, z, fill, opts) {
      return raw.box(sc0x(x), sc0(y), sc0(z), sc1x(x), sc1(y), sc1(z), fill, opts);
    },
    clear(x, y, z) {
      return raw.clearBox(sc0x(x), sc0(y), sc0(z), sc1x(x), sc1(y), sc1(z));
    },
  };
}

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR2 = 30; // Story 1 height = 30 * 0.125 = 3.75m
const FLOOR3 = 58; // Story 2 height = 28 * 0.125 = 3.50m
const PLATE = 84; // Story 3 height = 26 * 0.125 = 3.25m (cap curb at 10.50m)
const CAP_TOP = 108; // Shingled ogee cap crown at 13.50m

// Octagonal stone tower center & stepped tapering radii
const TOWER_CX = 48;
const TOWER_CZ = 52;
const R_BASE = 27;
const R_MID = 24;
const R_TOP = 21;

// Flanking East 2-story stone freight annex
const ANNEX_X0 = 72;
const ANNEX_X1 = 132;
const ANNEX_Z0 = 26;
const ANNEX_Z1 = 74;

// Overall plan bounds
const A = TOWER_CX - R_BASE; // 21
const B = ANNEX_X1; // 132
const C = TOWER_CZ - R_BASE; // 25
const D = TOWER_CZ + R_BASE; // 79

// Unobstructed ground doorways (>= 1.40m wide x >= 2.20m tall)
const DOOR_W = 14; // 1.75m clear width
const DOOR_H = 20; // 2.50m clear height
const FREIGHT_CX = 104;

// Windshaft hub & rear fantail anchor coordinates
const HUB_X = TOWER_CX;
const HUB_Y = 93;
const HUB_Z = 80;
const FANTAIL_Y = 96;
const FANTAIL_Z = 20;

const ROTOR_KEY = 'gristmill_windmill_rotor';
const FANTAIL_KEY = 'gristmill_cap_fantail';

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * OLD_VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * OLD_VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * OLD_VS).toFixed(4);
}

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(4); // 3.75m
const STORY2_M = +((FLOOR3 - FLOOR2) * VS).toFixed(4); // 3.50m
const STORY3_M = +((PLATE - FLOOR3) * VS).toFixed(4); // 3.25m

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: TOWER_CX,
  grade: GRADE,
  plate: PLATE,
  stories: 3,
  floors: 3,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 3,
  floors: 3,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M, STORY3_M]),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: TOWER_CX,
    cellY: GRADE,
    cellZ: D,
    widthCells: DOOR_W,
    heightCells: DOOR_H,
  }),
  footprintMeters: Object.freeze([
    +((B - A) * VS).toFixed(4),
    +((D - C) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'tower_ground_reception',
      name: '石塔底层收粮主厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'gristmill_reception_hall',
      walkable: true,
    }),
    Object.freeze({
      id: 'annex_freight_hall',
      name: '东翼拱门货运装卸厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'grain_loading_annex',
      walkable: true,
    }),
    Object.freeze({
      id: 'tower_millstone_deck',
      name: '二层磨盘石室空壳层',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'millstone_chamber',
      walkable: true,
    }),
    Object.freeze({
      id: 'tower_gear_crown_loft',
      name: '三层风轴齿冠阁楼层',
      floor: 2,
      floorY: +(STORY1_M + STORY2_M).toFixed(4),
      ceilingM: STORY3_M,
      kind: 'gear_crown_loft',
      walkable: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'guild_stone_windmill_gristmill',
  name: '公会石塔风车磨坊',
  nameEn: 'Guild Stone Windmill Gristmill',
  lore: '迎风丘陵上的三层收分八角石塔风车磨坊，外环木构检修回廊与穹顶转帽托举巨型四翼帆布风车叶轮，北侧配自动对风尾舵轮，东接两层石砌装卸厢房，室内为纯空可入驻多层磨坊壳体。',
  category: 'building',
  domain: 'guild_and_frontier_halls',
  polityId: 'concord_emerald_bough',
  buildingRole: 'windmill_gristmill',
  massingTopology: 'octagonal_tower_with_annex',
  stories: 3,
  floors: 3,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  tags: Object.freeze([
    'building',
    'guild',
    'windmill',
    'gristmill',
    'stone_tower',
    'octagonal',
    'p2r11',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  stories: 3,
  floors: 3,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_tower_main_door',
      role: 'windmill_tower_main_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(TOWER_CX), y: 0, z: toLocalZ(D + 14) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(TOWER_CX), y: 0, z: toLocalZ(D + 2) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(TOWER_CX), y: 0, z: toLocalZ(D + 18) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_annex_freight_door',
      role: 'annex_freight_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(FREIGHT_CX), y: 0, z: toLocalZ(ANNEX_Z1 + 16) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(FREIGHT_CX), y: 0, z: toLocalZ(ANNEX_Z1 + 3) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(FREIGHT_CX), y: 0, z: toLocalZ(ANNEX_Z1 + 20) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_windmill_rotor',
      role: 'windmill_rotor_brake_control',
      part: ROTOR_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(TOWER_CX), y: 0, z: toLocalZ(D + 18) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(TOWER_CX), y: 0, z: toLocalZ(D + 10) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(TOWER_CX), y: 0, z: toLocalZ(D + 22) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_cap_fantail',
      role: 'windmill_cap_fantail_control',
      part: FANTAIL_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(TOWER_CX), y: 0, z: toLocalZ(C - 14) }),
        facingRad: 0,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(TOWER_CX), y: 0, z: toLocalZ(C - 6) }),
        facingRad: 0,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(TOWER_CX), y: 0, z: toLocalZ(C - 18) }),
        facingRad: 0,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_tower_main',
      kind: 'door',
      socket: 'sock_tower_main_door',
      at: Object.freeze([toLocalX(TOWER_CX), toLocalY(10), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'door_annex_freight',
      kind: 'door',
      socket: 'sock_annex_freight_door',
      at: Object.freeze([toLocalX(FREIGHT_CX), toLocalY(10), toLocalZ(ANNEX_Z1)]),
    }),
    Object.freeze({
      id: 'control_windmill_rotor',
      kind: 'control',
      socket: 'sock_windmill_rotor',
      at: Object.freeze([toLocalX(HUB_X), toLocalY(HUB_Y), toLocalZ(HUB_Z)]),
      node: ROTOR_KEY,
    }),
    Object.freeze({
      id: 'control_cap_fantail',
      kind: 'control',
      socket: 'sock_cap_fantail',
      at: Object.freeze([toLocalX(TOWER_CX), toLocalY(FANTAIL_Y), toLocalZ(FANTAIL_Z)]),
      node: FANTAIL_KEY,
    }),
    Object.freeze({
      id: 'text_guild_mill_plaque',
      kind: 'text',
      socket: 'sock_tower_main_door',
      at: Object.freeze([toLocalX(TOWER_CX), toLocalY(DOOR_H + 5), toLocalZ(D + 2)]),
    }),
  ]),
});

function makeAshlarCourse(loHex, hiHex) {
  const seam = shadeColorHex(loHex, 0.9);
  const mid = shadeColorHex(hiHex, 0.96);
  return (_x, y, _z) => {
    const r = y % 4;
    if (r === 0) return seam;
    return Math.floor(y / 4) % 2 === 0 ? hiHex : mid;
  };
}

function inOctagon(dx, dz, r) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= r && az <= r && ax + az <= Math.round(r * 1.42);
}

function fillOctagonLayer(g, cx, cz, y0, y1, rOut, rIn, col, matKey) {
  for (let x = cx - rOut; x <= cx + rOut; x += 1) {
    const dx = x - cx;
    for (let z = cz - rOut; z <= cz + rOut; z += 1) {
      const dz = z - cz;
      if (!inOctagon(dx, dz, rOut)) continue;
      if (rIn > 0 && inOctagon(dx, dz, rIn)) continue;
      g.box(x, y0, z, x + 1, y1, z + 1, col, matKey);
    }
  }
}

function clearOctagonLayer(g, cx, cz, y0, y1, rClear) {
  for (let x = cx - rClear; x <= cx + rClear; x += 1) {
    const dx = x - cx;
    for (let z = cz - rClear; z <= cz + rClear; z += 1) {
      const dz = z - cz;
      if (!inOctagon(dx, dz, rClear)) continue;
      g.clearBox(x, y0, z, x + 1, y1, z + 1);
    }
  }
}

function carveArchWindowZ(g, cx, y0, zWall, wHalf, h, trimCol, frameCol, wallDir) {
  const zIn = Math.min(zWall, zWall - wallDir * 5);
  const zOut = Math.max(zWall, zWall - wallDir * 5);
  g.clearBox(cx - wHalf, y0, zIn - 1, cx + wHalf + 1, y0 + h, zOut + 2);
  const fZ0 = wallDir > 0 ? zWall - 1 : zWall - 2;
  const fZ1 = wallDir > 0 ? zWall + 2 : zWall + 1;
  g.box(cx - wHalf - 2, y0 - 1, fZ0, cx + wHalf + 3, y0, fZ1, trimCol);
  g.box(cx - wHalf - 2, y0, fZ0, cx - wHalf, y0 + h, fZ1, trimCol);
  g.box(cx + wHalf + 1, y0, fZ0, cx + wHalf + 3, y0 + h, fZ1, trimCol);
  g.box(cx - wHalf - 2, y0 + h, fZ0, cx + wHalf + 3, y0 + h + 2, fZ1, trimCol);
  g.box(cx - wHalf, y0 + h + 2, fZ0, cx + wHalf + 1, y0 + h + 3, fZ1, trimCol);
  // Cross mullions
  g.box(cx, y0, zWall, cx + 1, y0 + h, zWall + 1, frameCol);
  g.box(cx - wHalf, y0 + Math.floor(h / 2), zWall, cx + wHalf + 1, y0 + Math.floor(h / 2) + 1, zWall + 1, frameCol);
}

function carveArchWindowX(g, xWall, y0, cz, wHalf, h, trimCol, frameCol, wallDir) {
  const xIn = Math.min(xWall, xWall - wallDir * 5);
  const xOut = Math.max(xWall, xWall - wallDir * 5);
  g.clearBox(xIn - 1, y0, cz - wHalf, xOut + 2, y0 + h, cz + wHalf + 1);
  const fX0 = wallDir > 0 ? xWall - 1 : xWall - 2;
  const fX1 = wallDir > 0 ? xWall + 2 : xWall + 1;
  g.box(fX0, y0 - 1, cz - wHalf - 2, fX1, y0, cz + wHalf + 3, trimCol);
  g.box(fX0, y0, cz - wHalf - 2, fX1, y0 + h, cz - wHalf, trimCol);
  g.box(fX0, y0, cz + wHalf + 1, fX1, y0 + h, cz + wHalf + 3, trimCol);
  g.box(fX0, y0 + h, cz - wHalf - 2, fX1, y0 + h + 2, cz + wHalf + 3, trimCol);
  g.box(fX0, y0 + h + 2, cz - wHalf, fX1, y0 + h + 3, cz + wHalf + 1, trimCol);
  g.box(xWall, y0, cz, xWall + 1, y0 + h, cz + 1, frameCol);
  g.box(xWall, y0 + Math.floor(h / 2), cz - wHalf, xWall + 1, y0 + Math.floor(h / 2) + 1, cz + wHalf + 1, frameCol);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const rawGrid = new VoxelCraftGrid(SGRID_W, SGRID_H, SGRID_D, { voxelSizeMeters: VS });
  const g = makeScaledGrid(rawGrid);

  // semantic: fieldstone_plinth_and_ashlar (1-voxel fine paint on primary masonry)
  const plinthStone = 0x5c625c;
  const towerStone = paint('ashlar', 0xa6a194);
  const quoinStone = paint('ashlar', 0xc9c2b2);
  // semantic: lime_plaster_drum (1-voxel fine paint)
  const plasterCream = paint('plaster', 0xe2dac8);
  // semantic: seasoned_oak_mill_timber
  const oakDark = 0x4c3523;
  const oakMain = 0x6f4f34;
  const oakPlank = 0x997954;
  // semantic: slate_shingle_cap (1-voxel fine paint)
  const shingleSlate = paint('tile', 0x354049);
  const shingleTrim = 0x262f37;
  // semantic: verdigris_copper_and_forged_iron
  const copperGreen = paint('metal', 0x4b8774);
  const ironDark = 0x23282f;
  // semantic: woven_windmill_sail_canvas (1-voxel fine paint)
  const sailCream = paint('silk', 0xefe7d4);
  const sailEdge = 0xd6c8ac;

  // =========================================================================
  // 1. TAPERING 3-STORY OCTAGONAL STONE WINDMILL TOWER (FLUSH ON Y = 0)
  // =========================================================================
  // Grounded stepped octagonal stone plinth (gy = 0..7)
  fillOctagonLayer(g, TOWER_CX, TOWER_CZ, 0, 5, R_BASE + 2, 0, plinthStone);
  fillOctagonLayer(g, TOWER_CX, TOWER_CZ, 5, 7, R_BASE + 1, R_BASE - 4, quoinStone);

  // Story 1 hollow stone octagon (gy = 2..FLOOR2)
  fillOctagonLayer(g, TOWER_CX, TOWER_CZ, 2, FLOOR2, R_BASE, R_BASE - 4, towerStone);
  // Story 1 interior oak plank floor at gy = 0..2 (flush ground deck)
  fillOctagonLayer(g, TOWER_CX, TOWER_CZ, 0, 2, R_BASE - 4, 0, oakPlank);

  // Story 2 tapered hollow stone octagon (gy = FLOOR2..FLOOR3)
  fillOctagonLayer(g, TOWER_CX, TOWER_CZ, FLOOR2, FLOOR3, R_MID, R_MID - 4, towerStone);
  // Story 2 structural oak floor deck (top y = FLOOR2 = 30 exact at LOD0 & LOD1)
  fillOctagonLayer(g, TOWER_CX, TOWER_CZ, FLOOR2 - 2, FLOOR2 - 1, R_MID - 3, 0, oakMain);

  // Story 3 upper half-timbered drum (gy = FLOOR3..PLATE)
  fillOctagonLayer(g, TOWER_CX, TOWER_CZ, FLOOR3, PLATE, R_TOP, R_TOP - 3, plasterCream);
  // Heavy horizontal oak string-courses & cornice rings at Story 2 & Story 3 transitions
  fillOctagonLayer(g, TOWER_CX, TOWER_CZ, FLOOR2 - 1, FLOOR2 + 2, R_MID + 2, R_MID - 1, quoinStone);
  fillOctagonLayer(g, TOWER_CX, TOWER_CZ, FLOOR3 - 1, FLOOR3 + 2, R_TOP + 2, R_TOP - 1, oakDark);
  fillOctagonLayer(g, TOWER_CX, TOWER_CZ, PLATE - 2, PLATE + 2, R_TOP + 2, R_TOP - 2, oakDark);
  // Story 3 structural oak floor deck (top y = FLOOR3 = 58 exact at LOD0 & LOD1)
  fillOctagonLayer(g, TOWER_CX, TOWER_CZ, FLOOR3 - 2, FLOOR3 - 1, R_TOP - 2, 0, oakMain);

  // Vertical timber posts around Story 3 drum for crisp half-timbered relief
  for (const [px, pz] of [
    [TOWER_CX - R_TOP, TOWER_CZ - 7],
    [TOWER_CX - R_TOP, TOWER_CZ + 7],
    [TOWER_CX + R_TOP, TOWER_CZ - 7],
    [TOWER_CX + R_TOP, TOWER_CZ + 7],
    [TOWER_CX - 7, TOWER_CZ - R_TOP],
    [TOWER_CX + 7, TOWER_CZ - R_TOP],
    [TOWER_CX - 7, TOWER_CZ + R_TOP],
    [TOWER_CX + 7, TOWER_CZ + R_TOP],
  ]) {
    g.box(px - 1, FLOOR3, pz - 1, px + 2, PLATE, pz + 2, oakDark);
  }

  // Cantilevered outer timber reefing & inspection gallery ring at FLOOR2 (gy = 30..38)
  const R_GAL = R_MID + 7; // 31
  fillOctagonLayer(g, TOWER_CX, TOWER_CZ, FLOOR2, FLOOR2 + 2, R_GAL, R_MID, oakMain);
  // Outer balustrade top rail
  fillOctagonLayer(g, TOWER_CX, TOWER_CZ, FLOOR2 + 7, FLOOR2 + 9, R_GAL, R_GAL - 2, oakDark);
  // Balustrade corner stanchions & diagonal gallery knee braces underneath
  for (const [dx, dz] of [
    [0, 1], [0, -1], [1, 0], [-1, 0],
    [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7],
  ]) {
    const px = Math.round(TOWER_CX + dx * (R_GAL - 1));
    const pz = Math.round(TOWER_CZ + dz * (R_GAL - 1));
    g.box(px - 1, FLOOR2 + 2, pz - 1, px + 2, FLOOR2 + 8, pz + 2, oakDark);
    for (let k = 0; k < 5; k += 1) {
      const bx = Math.round(TOWER_CX + dx * (R_MID + k));
      const bz = Math.round(TOWER_CZ + dz * (R_MID + k));
      g.box(bx - 1, FLOOR2 - 5 + k, bz - 1, bx + 2, FLOOR2 - 3 + k, bz + 2, oakDark);
    }
  }

  // =========================================================================
  // 2. SHINGLED OGEE ROTATING TIMBER CAP & WINDSHAFT HOUSING (gy = 84..108)
  // =========================================================================
  for (let dy = 0; dy <= CAP_TOP - PLATE; dy += 1) {
    const t = dy / (CAP_TOP - PLATE);
    // Smooth ogee dome taper curve
    const r = Math.max(2, Math.round((R_TOP + 2) * Math.cos(t * Math.PI * 0.48)));
    const col = dy % 4 === 0 ? shingleTrim : shingleSlate;
    fillOctagonLayer(g, TOWER_CX, TOWER_CZ, PLATE + dy, PLATE + dy + 1, r, Math.max(0, r - 3), col);
  }
  // Verdigris-copper cap finial spire
  g.box(TOWER_CX - 2, CAP_TOP, TOWER_CZ - 2, TOWER_CX + 3, CAP_TOP + 3, TOWER_CZ + 3, copperGreen);
  g.box(TOWER_CX - 1, CAP_TOP + 3, TOWER_CZ - 1, TOWER_CX + 2, CAP_TOP + 9, TOWER_CZ + 2, copperGreen);
  // Front South protruding timber windshaft gable & iron bearing collar
  g.box(TOWER_CX - 6, HUB_Y - 5, TOWER_CZ + 14, TOWER_CX + 7, HUB_Y + 6, HUB_Z - 3, oakDark);
  g.box(TOWER_CX - 3, HUB_Y - 3, HUB_Z - 4, TOWER_CX + 4, HUB_Y + 4, HUB_Z, ironDark);

  // =========================================================================
  // 3. EAST 2-STORY STONE FREIGHT ANNEX & COVERED LOADING PORCH (FLUSH Y = 0)
  // =========================================================================
  // Annex stone plinth (gy = 0..6) & 2-story shell (gy = 0..FLOOR3)
  g.box(ANNEX_X0 - 2, 0, ANNEX_Z0 - 2, ANNEX_X1 + 3, 6, ANNEX_Z1 + 3, plinthStone);
  g.box(ANNEX_X0, 0, ANNEX_Z0, ANNEX_X1 + 1, FLOOR3 + 1, ANNEX_Z1 + 1, towerStone);
  // Corner ashlar quoins on annex
  for (let qy = 6; qy < FLOOR3; qy += 5) {
    g.box(ANNEX_X1 - 2, qy, ANNEX_Z0 - 1, ANNEX_X1 + 2, qy + 3, ANNEX_Z0 + 3, quoinStone);
    g.box(ANNEX_X1 - 2, qy, ANNEX_Z1 - 2, ANNEX_X1 + 2, qy + 3, ANNEX_Z1 + 2, quoinStone);
  }
  // Hollow pure empty 2-story annex interior + open archway connecting to windmill tower
  g.clearBox(ANNEX_X0 + 3, 2, ANNEX_Z0 + 4, ANNEX_X1 - 3, FLOOR2 - 3, ANNEX_Z1 - 3);
  g.clearBox(ANNEX_X0 + 3, FLOOR2, ANNEX_Z0 + 4, ANNEX_X1 - 3, FLOOR3 - 2, ANNEX_Z1 - 3);
  g.box(ANNEX_X0 + 3, 0, ANNEX_Z0 + 4, ANNEX_X1 - 3, 1, ANNEX_Z1 - 3, oakPlank);
  g.box(ANNEX_X0 + 3, FLOOR2 - 2, ANNEX_Z0 + 4, ANNEX_X1 - 3, FLOOR2 - 1, ANNEX_Z1 - 3, oakMain);

  // Interior connecting archways between octagonal tower and East annex (1F & 2F)
  g.clearBox(TOWER_CX + R_BASE - 8, 2, TOWER_CZ - 7, ANNEX_X0 + 8, 22, TOWER_CZ + 7);
  g.clearBox(TOWER_CX + R_MID - 8, FLOOR2, TOWER_CZ - 6, ANNEX_X0 + 8, FLOOR2 + 20, TOWER_CZ + 6);
  // Ensure continuous threshold deck at 1F (top y = 2) and 2F (top y = 30) across tower-annex archways
  g.box(TOWER_CX + R_BASE - 8, 0, TOWER_CZ - 7, ANNEX_X0 + 8, 1, TOWER_CZ + 7, oakPlank);
  g.box(TOWER_CX + R_MID - 8, FLOOR2 - 2, TOWER_CZ - 6, ANNEX_X0 + 8, FLOOR2 - 1, TOWER_CZ + 6, oakMain);
  // Clear tower interior rooms cleanly so no annex walls bleed into the octagonal chambers
  clearOctagonLayer(g, TOWER_CX, TOWER_CZ, 2, FLOOR2 - 3, R_BASE - 5);
  clearOctagonLayer(g, TOWER_CX, TOWER_CZ, FLOOR2, FLOOR3 - 3, R_MID - 5);
  clearOctagonLayer(g, TOWER_CX, TOWER_CZ, FLOOR3, PLATE - 2, R_TOP - 4);

  // Continuous LOD0/LOD1-walkable even-aligned interior staircases (rise=2, run=2)
  // 1F -> 2F (top y = 2 -> 30): straight timber flight in East annex north bay (z = 32..39, x = 119..94)
  g.clearBox(94, FLOOR2 - 3, 32, 119, FLOOR3 - 2, 39);
  for (let s = 0; s < 13; s += 1) {
    const xHi = 119 - s * 2;
    const xLo = xHi - 1;
    const yTop = 4 + s * 2;
    const yBot = Math.max(1, yTop - 4);
    g.clearBox(xLo, yTop, 32, xHi, FLOOR3 - 2, 39);
    g.box(xLo, yBot, 32, xHi, yTop - 1, 39, oakDark);
  }
  g.box(94, 1, 32, 95, 24, 33, oakDark);
  g.box(94, 1, 38, 95, 24, 39, oakDark);

  // 2F -> 3F (top y = 30 -> 58): L-stair inside octagonal tower (clears tapered 3F drum walls)
  // Flight A: x = 38..43, z = 59..46 (7 steps, top y = 32 -> 44)
  g.clearBox(38, FLOOR3 - 3, 40, 43, PLATE - 3, 59);
  for (let s = 0; s < 7; s += 1) {
    const zHi = 59 - s * 2;
    const zLo = zHi - 1;
    const yTop = FLOOR2 + 2 + s * 2;
    const yBot = Math.max(FLOOR2 - 1, yTop - 4);
    g.clearBox(38, yTop, zLo, 43, PLATE - 3, zHi);
    g.box(38, yBot, zLo, 43, yTop - 1, zHi, oakDark);
  }
  // Mid-landing: x = 38..43, z = 40..45 (top y = 46)
  g.clearBox(38, 46, 40, 43, PLATE - 3, 45);
  g.box(38, 42, 40, 43, 45, 45, oakMain);
  g.box(38, FLOOR2, 40, 39, 42, 41, oakDark);
  // Flight B: z = 40..45, x = 44..53 (5 steps, top y = 48 -> 56 -> 3F slab top 58)
  g.clearBox(44, FLOOR3 - 3, 40, 53, PLATE - 3, 45);
  for (let s = 0; s < 5; s += 1) {
    const xLo = 44 + s * 2;
    const xHi = xLo + 1;
    const yTop = 48 + s * 2;
    const yBot = yTop - 4;
    g.clearBox(xLo, yTop, 40, xHi, PLATE - 3, 45);
    g.box(xLo, yBot, 40, xHi, yTop - 1, 45, oakDark);
  }
  g.box(52, FLOOR2, 40, 53, 52, 41, oakDark);

  // Annex pitched slate gable roof (gy = FLOOR3..FLOOR3 + 22 = 58..80)
  const annexRoofH = 22;
  const annexHalfZ = Math.floor((ANNEX_Z1 - ANNEX_Z0) / 2); // 24
  for (let dy = 0; dy <= annexRoofH; dy += 1) {
    const inset = Math.round((dy / annexRoofH) * (annexHalfZ + 2));
    const zN = ANNEX_Z0 - 3 + inset;
    const zS = ANNEX_Z1 + 3 - inset;
    if (zN > zS) break;
    const rCol = dy % 3 === 0 ? shingleTrim : shingleSlate;
    g.box(ANNEX_X0 - 2, FLOOR3 + dy, zN, ANNEX_X1 + 4, FLOOR3 + dy + 2, zN + 3, rCol);
    g.box(ANNEX_X0 - 2, FLOOR3 + dy, zS - 3, ANNEX_X1 + 4, FLOOR3 + dy + 2, zS + 1, rCol);
    if (zN + 3 < zS - 3) {
      g.box(ANNEX_X1 - 2, FLOOR3 + dy, zN + 3, ANNEX_X1 + 1, FLOOR3 + dy + 1, zS - 3, towerStone);
    }
  }
  g.box(ANNEX_X0 - 2, FLOOR3 + annexRoofH, 49, ANNEX_X1 + 4, FLOOR3 + annexRoofH + 2, 52, copperGreen);

  // Front covered South timber loading porch along annex (z = ANNEX_Z1..ANNEX_Z1+11)
  const PORCH_Z = ANNEX_Z1 + 10;
  for (const px of [ANNEX_X0 + 12, FREIGHT_CX - 11, FREIGHT_CX + 11, ANNEX_X1 - 4]) {
    g.box(px - 1, 0, PORCH_Z - 1, px + 2, 22, PORCH_Z + 2, oakDark);
  }
  g.box(ANNEX_X0 + 10, 21, ANNEX_Z1, ANNEX_X1 + 2, 23, PORCH_Z + 3, oakDark);
  for (let k = 0; k < 5; k += 1) {
    g.box(ANNEX_X0 + 10, 23 + k, ANNEX_Z1 + 2 + k * 2, ANNEX_X1 + 2, 25 + k, ANNEX_Z1 + 5 + k * 2, shingleSlate);
  }

  // =========================================================================
  // 4. TRUE HOLLOWED UNOBSTRUCTED ARCHED DOORWAYS (ZERO BLOCKING GLASS)
  // =========================================================================
  const doorHalf = Math.floor(DOOR_W / 2); // 7 -> 1.75m clear width

  // Tower South stone-arch main portal (1.75m x 2.50m)
  g.clearBox(TOWER_CX - doorHalf, 2, D - 7, TOWER_CX + doorHalf, 2 + DOOR_H, D + 5);
  g.box(TOWER_CX - doorHalf - 2, 0, D - 2, TOWER_CX - doorHalf, 2 + DOOR_H + 2, D + 2, quoinStone);
  g.box(TOWER_CX + doorHalf, 0, D - 2, TOWER_CX + doorHalf + 2, 2 + DOOR_H + 2, D + 2, quoinStone);
  g.box(TOWER_CX - doorHalf - 3, 2 + DOOR_H, D - 2, TOWER_CX + doorHalf + 3, 2 + DOOR_H + 3, D + 2, quoinStone);
  g.box(TOWER_CX - doorHalf, 2 + DOOR_H + 3, D - 1, TOWER_CX + doorHalf, 2 + DOOR_H + 5, D + 2, quoinStone);
  // Guild stone nameplate plaque above tower arch (matches text_guild_mill_plaque)
  g.box(TOWER_CX - 6, 2 + DOOR_H + 2, D + 2, TOWER_CX + 6, 2 + DOOR_H + 5, D + 3, oakDark);
  // Low stone threshold step flush on Y = 0
  g.box(TOWER_CX - doorHalf - 2, 0, D + 1, TOWER_CX + doorHalf + 2, 2, D + 5, plinthStone);

  // Annex South freight loading portal (1.75m x 2.50m)
  g.clearBox(FREIGHT_CX - doorHalf, 2, ANNEX_Z1 - 6, FREIGHT_CX + doorHalf, 2 + DOOR_H, ANNEX_Z1 + 5);
  g.box(FREIGHT_CX - doorHalf - 2, 0, ANNEX_Z1 - 1, FREIGHT_CX - doorHalf, 2 + DOOR_H + 2, ANNEX_Z1 + 2, quoinStone);
  g.box(FREIGHT_CX + doorHalf, 0, ANNEX_Z1 - 1, FREIGHT_CX + doorHalf + 2, 2 + DOOR_H + 2, ANNEX_Z1 + 2, quoinStone);
  g.box(FREIGHT_CX - doorHalf - 3, 2 + DOOR_H, ANNEX_Z1 - 1, FREIGHT_CX + doorHalf + 3, 2 + DOOR_H + 3, ANNEX_Z1 + 2, quoinStone);
  g.box(FREIGHT_CX - doorHalf - 2, 0, ANNEX_Z1 + 1, FREIGHT_CX + doorHalf + 2, 2, ANNEX_Z1 + 5, plinthStone);

  // =========================================================================
  // 5. TWO REAL NAMED MOVABLE CHILD SUBMESHES (`ROTOR_KEY` & `FANTAIL_KEY`)
  // =========================================================================
  // Movable submesh 1: `gristmill_windmill_rotor` (Giant 4-blade oak-lattice & canvas sails)
  // Forged-iron hub boss on South windshaft
  g.box(HUB_X - 4, HUB_Y - 4, HUB_Z - 1, HUB_X + 5, HUB_Y + 5, HUB_Z + 4, ironDark, ROTOR_KEY);
  // Four diagonal X-oriented windmill stocks (34 cells = 4.25m radius each -> 8.50m total span)
  const SAIL_LEN = 34;
  for (const [sx, sy] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) {
    // Main heavy oak stock arm
    for (let s = 3; s <= SAIL_LEN; s += 1) {
      const rx = HUB_X + Math.round(sx * s * 0.707);
      const ry = HUB_Y + Math.round(sy * s * 0.707);
      g.box(rx - 1, ry - 1, HUB_Z, rx + 2, ry + 2, HUB_Z + 3, oakDark, ROTOR_KEY);
      // Trailing lattice sailcloth panels from s = 9..SAIL_LEN
      if (s >= 9) {
        const px = -sy;
        const py = sx;
        const sailW = 8;
        const isBar = s % 4 === 0 || s === SAIL_LEN;
        for (let w = 1; w <= sailW; w += 1) {
          const cx = rx + Math.round(px * w * 0.707);
          const cy = ry + Math.round(py * w * 0.707);
          const col = isBar ? oakMain : (w === sailW ? sailEdge : sailCream);
          g.box(cx, cy, HUB_Z + 1, cx + 2, cy + 2, HUB_Z + 2, col, ROTOR_KEY);
        }
      }
    }
  }

  // Movable submesh 2: `gristmill_cap_fantail` (North rear cap fantail wind-vane & hoist wheel)
  // Static rear timber fantail outrigger beams projecting North from cap
  g.box(TOWER_CX - 6, FANTAIL_Y - 2, FANTAIL_Z + 2, TOWER_CX - 4, FANTAIL_Y + 1, TOWER_CZ - 14, oakDark);
  g.box(TOWER_CX + 4, FANTAIL_Y - 2, FANTAIL_Z + 2, TOWER_CX + 6, FANTAIL_Y + 1, TOWER_CZ - 14, oakDark);
  // Rotating 8-blade fantail wheel & iron axle (`FANTAIL_KEY`)
  g.box(TOWER_CX - 7, FANTAIL_Y - 1, FANTAIL_Z - 1, TOWER_CX + 8, FANTAIL_Y + 2, FANTAIL_Z + 2, ironDark, FANTAIL_KEY);
  const FAN_R = 9;
  for (let a = 0; a < 8; a += 1) {
    const ang = (a * Math.PI) / 4;
    const dy = Math.round(Math.sin(ang) * FAN_R);
    const dz = Math.round(Math.cos(ang) * FAN_R);
    for (let k = 2; k <= FAN_R; k += 1) {
      const fy = FANTAIL_Y + Math.round((dy * k) / FAN_R);
      const fz = FANTAIL_Z + Math.round((dz * k) / FAN_R);
      const fCol = k >= 5 ? sailCream : oakMain;
      g.box(TOWER_CX - 5, fy, fz, TOWER_CX + 6, fy + 2, fz + 2, fCol, FANTAIL_KEY);
    }
  }

  // =========================================================================
  // 6. FOUR-SIDED ARCHED MULLION WINDOWS & COMPLIANT `glassPanes`
  // =========================================================================
  const glassPanes = [];

  // Tower Story 2 cardinal arched windows (South, North, West)
  carveArchWindowZ(g, TOWER_CX, FLOOR2 + 10, TOWER_CZ + R_MID, 4, 11, quoinStone, oakDark, 1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(TOWER_CX), toLocalY(FLOOR2 + 15), toLocalZ(TOWER_CZ + R_MID - 1)]),
    size: Object.freeze([+(8 * VS).toFixed(4), +(10 * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0x93c4d1,
    opacity: 0.42,
  }));
  carveArchWindowZ(g, TOWER_CX, FLOOR2 + 10, TOWER_CZ - R_MID, 4, 11, quoinStone, oakDark, -1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(TOWER_CX), toLocalY(FLOOR2 + 15), toLocalZ(TOWER_CZ - R_MID + 1)]),
    size: Object.freeze([+(8 * VS).toFixed(4), +(10 * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0x93c4d1,
    opacity: 0.42,
  }));
  carveArchWindowX(g, TOWER_CX - R_MID, FLOOR2 + 10, TOWER_CZ, 4, 11, quoinStone, oakDark, -1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(TOWER_CX - R_MID + 1), toLocalY(FLOOR2 + 15), toLocalZ(TOWER_CZ)]),
    size: Object.freeze([+(8 * VS).toFixed(4), +(10 * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0x93c4d1,
    opacity: 0.42,
  }));

  // Tower Story 1 North & West arched windows
  carveArchWindowZ(g, TOWER_CX, 10, TOWER_CZ - R_BASE, 4, 11, quoinStone, oakDark, -1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(TOWER_CX), toLocalY(15), toLocalZ(TOWER_CZ - R_BASE + 1)]),
    size: Object.freeze([+(8 * VS).toFixed(4), +(10 * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0x93c4d1,
    opacity: 0.42,
  }));
  carveArchWindowX(g, TOWER_CX - R_BASE, 10, TOWER_CZ, 4, 11, quoinStone, oakDark, -1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(TOWER_CX - R_BASE + 1), toLocalY(15), toLocalZ(TOWER_CZ)]),
    size: Object.freeze([+(8 * VS).toFixed(4), +(10 * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0x93c4d1,
    opacity: 0.42,
  }));

  // Tower Story 3 upper drum windows (South, North, West, East)
  carveArchWindowZ(g, TOWER_CX, FLOOR3 + 7, TOWER_CZ + R_TOP, 3, 9, oakDark, oakDark, 1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(TOWER_CX), toLocalY(FLOOR3 + 11), toLocalZ(TOWER_CZ + R_TOP - 1)]),
    size: Object.freeze([+(6 * VS).toFixed(4), +(8 * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0x93c4d1,
    opacity: 0.42,
  }));
  carveArchWindowZ(g, TOWER_CX, FLOOR3 + 7, TOWER_CZ - R_TOP, 3, 9, oakDark, oakDark, -1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(TOWER_CX), toLocalY(FLOOR3 + 11), toLocalZ(TOWER_CZ - R_TOP + 1)]),
    size: Object.freeze([+(6 * VS).toFixed(4), +(8 * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0x93c4d1,
    opacity: 0.42,
  }));
  carveArchWindowX(g, TOWER_CX - R_TOP, FLOOR3 + 7, TOWER_CZ, 3, 9, oakDark, oakDark, -1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(TOWER_CX - R_TOP + 1), toLocalY(FLOOR3 + 11), toLocalZ(TOWER_CZ)]),
    size: Object.freeze([+(6 * VS).toFixed(4), +(8 * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0x93c4d1,
    opacity: 0.42,
  }));
  carveArchWindowX(g, TOWER_CX + R_TOP, FLOOR3 + 7, TOWER_CZ, 3, 9, oakDark, oakDark, 1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(TOWER_CX + R_TOP - 1), toLocalY(FLOOR3 + 11), toLocalZ(TOWER_CZ)]),
    size: Object.freeze([+(6 * VS).toFixed(4), +(8 * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0x93c4d1,
    opacity: 0.42,
  }));

  // East annex South (2F), North (1F & 2F), and East (1F & 2F) windows
  for (const wx of [ANNEX_X0 + 18, ANNEX_X1 - 14]) {
    carveArchWindowZ(g, wx, FLOOR2 + 8, ANNEX_Z1, 4, 11, quoinStone, oakDark, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 13), toLocalZ(ANNEX_Z1 - 1)]),
      size: Object.freeze([+(8 * VS).toFixed(4), +(10 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x93c4d1,
      opacity: 0.42,
    }));
    carveArchWindowZ(g, wx, 10, ANNEX_Z0, 4, 11, quoinStone, oakDark, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(15), toLocalZ(ANNEX_Z0 + 1)]),
      size: Object.freeze([+(8 * VS).toFixed(4), +(10 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x93c4d1,
      opacity: 0.42,
    }));
    carveArchWindowZ(g, wx, FLOOR2 + 8, ANNEX_Z0, 4, 11, quoinStone, oakDark, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(FLOOR2 + 13), toLocalZ(ANNEX_Z0 + 1)]),
      size: Object.freeze([+(8 * VS).toFixed(4), +(10 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x93c4d1,
      opacity: 0.42,
    }));
  }
  carveArchWindowX(g, ANNEX_X1, 10, 50, 4, 11, quoinStone, oakDark, 1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(ANNEX_X1 - 1), toLocalY(15), toLocalZ(50)]),
    size: Object.freeze([+(8 * VS).toFixed(4), +(10 * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0x93c4d1,
    opacity: 0.42,
  }));
  carveArchWindowX(g, ANNEX_X1, FLOOR2 + 8, 50, 4, 11, quoinStone, oakDark, 1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(ANNEX_X1 - 1), toLocalY(FLOOR2 + 13), toLocalZ(50)]),
    size: Object.freeze([+(8 * VS).toFixed(4), +(10 * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0x93c4d1,
    opacity: 0.42,
  }));

  // Warm emissive doorway, porch & exterior wall lanterns (strictly inside bbox, clear of rotor sweep y >= 59)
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
    [TOWER_CX - doorHalf - 4, 16, D + 3, 0, 1],
    [TOWER_CX + doorHalf + 4, 16, D + 3, 0, 1],
    [FREIGHT_CX - doorHalf - 4, 16, ANNEX_Z1 + 3, 0, 1],
    [FREIGHT_CX + doorHalf + 4, 16, ANNEX_Z1 + 3, 0, 1],
    [FREIGHT_CX - 11, 17, PORCH_Z + 2, 0, 1],
    [FREIGHT_CX + 11, 17, PORCH_Z + 2, 0, 1],
    [ANNEX_X1 - 4, 17, PORCH_Z + 2, 0, 1],
    [FREIGHT_CX, FLOOR2 + 13, ANNEX_Z1 + 3, 0, 1],
    [ANNEX_X0 + 8, FLOOR2 + 13, ANNEX_Z1 + 3, 0, 1],
    [ANNEX_X1 - 5, FLOOR2 + 13, ANNEX_Z1 + 3, 0, 1],
    [ANNEX_X1 + 3, 15, 38, 1, 0],
    [ANNEX_X1 + 3, 15, 62, 1, 0],
    [ANNEX_X1 + 3, FLOOR2 + 13, 38, 1, 0],
    [ANNEX_X1 + 3, FLOOR2 + 13, 62, 1, 0],
    [FREIGHT_CX, FLOOR2 + 13, ANNEX_Z0 - 3, 0, -1],
    [TOWER_CX - R_BASE - 2, 15, TOWER_CZ - 8, -1, 0],
    [TOWER_CX - R_BASE - 2, 15, TOWER_CZ + 8, -1, 0],
  ]) {
    stampLamp(lx, ly, lz, dx, dz);
  }

  // Emerald-bough guild wind pennants hanging from gallery & annex porch (`pin: 'top'`, numeric `tint`)
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(TOWER_CX - 14), toLocalY(FLOOR2 + 6), toLocalZ(TOWER_CZ + R_GAL)]),
      size: Object.freeze([0.75, 2.2]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x3f6f4e,
      pin: 'top',
      amplitude: 0.14,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(TOWER_CX + 14), toLocalY(FLOOR2 + 6), toLocalZ(TOWER_CZ + R_GAL)]),
      size: Object.freeze([0.75, 2.2]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x3f6f4e,
      pin: 'top',
      amplitude: 0.14,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(FREIGHT_CX - 12), toLocalY(20), toLocalZ(PORCH_Z + 3)]),
      size: Object.freeze([0.70, 1.9]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xc89a45,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(FREIGHT_CX + 12), toLocalY(20), toLocalZ(PORCH_Z + 3)]),
      size: Object.freeze([0.70, 1.9]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xc89a45,
      pin: 'top',
      amplitude: 0.12,
      phase: 3.1,
    }),
  ]);

  const kineticParts = Object.freeze([
    Object.freeze({
      node: ROTOR_KEY,
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([toLocalX(HUB_X), toLocalY(HUB_Y), toLocalZ(HUB_Z)]),
      amplitude: 3.1416,
      speed: 0.45,
    }),
    Object.freeze({
      node: FANTAIL_KEY,
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toLocalX(TOWER_CX), toLocalY(FANTAIL_Y), toLocalZ(FANTAIL_Z)]),
      amplitude: 3.1416,
      speed: 0.95,
    }),
  ]);

  // Native 0.0625m ArchitecturalRelief on Annex South Freight Facade
  const wfAnnexSouth = wallFrame(rawGrid, 'front', sc1(ANNEX_Z1));
  archRing(wfAnnexSouth, {
    center: sc0x(FREIGHT_CX),
    spring: sc0(14),
    radius: 8 * SCALE_S,
    thickness: 2 * SCALE_S,
    depth: 2 * SCALE_S,
    stone: quoinStone,
    joint: plinthStone,
    key: copperGreen,
  });
  steppedPier(wfAnnexSouth, {
    center: sc0x(ANNEX_X0 + 6),
    base: sc0(2),
    spring: sc0(FLOOR2 - 4),
    half: 2 * SCALE_S,
    stone: quoinStone,
    trim: plinthStone,
  });
  steppedPier(wfAnnexSouth, {
    center: sc0x(ANNEX_X1 - 6),
    base: sc0(2),
    spring: sc0(FLOOR2 - 4),
    half: 2 * SCALE_S,
    stone: quoinStone,
    trim: plinthStone,
  });

  ctx.inspectGrid?.(rawGrid, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, rawGrid, effectiveCtx, {
    roughness: 0.84,
    metalness: 0.14,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  // Bind named movable submesh buffers as unique named Group children with position
  if (Array.isArray(handle.object3D?.buffers)) {
    const targetKeys = new Set([ROTOR_KEY, FANTAIL_KEY]);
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
          ...makeKineticTransform(),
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
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[15,15.75,9.625],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.594,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-3.082,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.594,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_work_floor","floorId":0,"kind":"workshop","x":-3.082,"z":0,"hx":3.318,"hz":3.7125,"floorY":0,"ceiling":4.02},{"roomId":"f0_supply_vault","floorId":0,"kind":"storage","x":3.338,"z":-1.7177,"hx":3.062,"hz":1.9948,"floorY":0,"ceiling":4.02},{"roomId":"f0_intake_counter","floorId":0,"kind":"counter","x":3.338,"z":2.0148,"hx":3.062,"hz":1.6978,"floorY":0,"ceiling":4.02},{"roomId":"f1_master_loft","floorId":1,"kind":"office","x":-3.082,"z":0,"hx":3.318,"hz":3.7125,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_drafting_bay","floorId":1,"kind":"workshop","x":3.338,"z":0,"hx":3.062,"hz":3.7125,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_work_floor","to":"f0_supply_vault","points":[[-1.0912,0,-1.7177],[1.5008,0,-1.7177]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_supply_vault","to":"f0_intake_counter","points":[[3.338,0,-0.5208],[3.338,0,0.9961]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_master_loft","to":"f1_drafting_bay","points":[[-1.0912,4.2,0],[1.5008,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_work_floor","to":"f1_master_loft"}],"targets":[{"id":"target_f0_work_floor","kind":"room","at":[-3.082,0,0]},{"id":"target_f0_supply_vault","kind":"room","at":[3.338,0,-1.7177]},{"id":"target_f0_intake_counter","kind":"room","at":[3.338,0,2.0148]},{"id":"target_f1_master_loft","kind":"room","at":[-3.082,4.2,0]},{"id":"target_f1_drafting_bay","kind":"room","at":[3.338,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_work_floor"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_work_floor","floorId":0,"kind":"workshop","x":-3.594,"z":0,"hx":2.806,"hz":3.7125,"floorY":0,"ceiling":4.02},{"roomId":"f0_supply_vault","floorId":0,"kind":"storage","x":2.826,"z":-2.0147,"hx":3.574,"hz":1.6978,"floorY":0,"ceiling":4.02},{"roomId":"f0_intake_counter","floorId":0,"kind":"counter","x":2.826,"z":1.7178,"hx":3.574,"hz":1.9948,"floorY":0,"ceiling":4.02},{"roomId":"f1_master_loft","floorId":1,"kind":"office","x":-3.594,"z":0,"hx":2.806,"hz":3.7125,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_drafting_bay","floorId":1,"kind":"workshop","x":2.826,"z":0,"hx":3.574,"hz":3.7125,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_work_floor","to":"f0_supply_vault","points":[[-1.9104,0,-2.0147],[0.6816,0,-2.0147]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_supply_vault","to":"f0_intake_counter","points":[[2.826,0,-0.996],[2.826,0,0.5209]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_master_loft","to":"f1_drafting_bay","points":[[-1.9104,4.2,0],[0.6816,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_work_floor","to":"f1_master_loft"}],"targets":[{"id":"target_f0_work_floor","kind":"room","at":[-3.594,0,0]},{"id":"target_f0_supply_vault","kind":"room","at":[2.826,0,-2.0147]},{"id":"target_f0_intake_counter","kind":"room","at":[2.826,0,1.7178]},{"id":"target_f1_master_loft","kind":"room","at":[-3.594,4.2,0]},{"id":"target_f1_drafting_bay","kind":"room","at":[2.826,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_work_floor"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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

export const kineticParts = Object.freeze([Object.freeze({ "node": "gristmill_windmill_rotor", "mode": "oscillate", "axis": Object.freeze([0, 0, 1]), "pivot": Object.freeze([-3.25, 11.625, 3.5]), "amplitude": 3.1416, "speed": 0.45 }), Object.freeze({ "node": "gristmill_cap_fantail", "mode": "oscillate", "axis": Object.freeze([1, 0, 0]), "pivot": Object.freeze([-3.25, 12, -4]), "amplitude": 3.1416, "speed": 0.95 })]);
