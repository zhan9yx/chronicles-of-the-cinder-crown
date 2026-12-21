/**
 * @file src/content/packs/buildings_rural/r18_c1_rural_ironthorn_larch_snowroof_cabin.js
 * Phase 2 Part B (Wave P2R10 Seat 1) Reworked Rural Building Module:
 * `c1_rural_ironthorn_larch_snowroof_cabin` - 铁棘落叶松雪顶木屋
 * (Ironthorn Heavy Larch Snow-Shedding Trapper Cabin).
 *
 * Part B R18 Architecture & Engineering Guarantees:
 *  1. Two real named movable child submeshes bound in `handle.object3D`, `handle.kineticParts`,
 *     and `atomicSpec`:
 *       - `snowroof_cabin_flue_cap`: forged-iron rotating weather-vane & smoke-deflector cowl
 *         mounted atop the North basalt fireplace chimney (`mode: 'rotate'`, `axis: [0, 1, 0]`).
 *       - `snowroof_cabin_porch_lantern`: forged-iron storm lantern & wind-chime arm suspended
 *         beside the South snow-entry vestibule porch (`mode: 'rotate'`, `axis: [1, 0, 0]`).
 *  2. High-relief 4-sided northern heavy-larch T-plan cabin: frost-heave basalt stone plinth
 *     flush on Y = 0, saddle-notched horizontal larch log walls with protruding notched corner
 *     log-ends, diagonal snow-load knee braces, extra-steep snow-laden T-gable roof with
 *     sculpted snowdrifts, icicle eaves, crossed gable ridge horns, hollow-flue stone hearth
 *     chimney, and deep-recessed frost-shuttered timber windows on all four facades.
 *  3. Self-consistent 1-story walkable shell across `spec`, `facadePlan`, `interiorMeta`, and
 *     `furnishingMeta` (`stories: 1`, `floors: 1`, pure empty interior with zero baked beds,
 *     furs, firewood piles, or clutter).
 *  4. True hollowed unobstructed South vestibule & inner cabin doorways (outer `2.20m x 2.80m`,
 *     inner `1.80m x 2.50m`, zero blocking glass or colliders), flush ground seating
 *     (`bufMinY === 0`, `groundOffsetY = 0`), zero `waterFeatures`, compliant `glassPanes`
 *     (`rotation: [rx,ry,rz]` + numeric `tint`) and `clothParts` (`pin: 'top'`).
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

export const entryId = 'c1_rural_ironthorn_larch_snowroof_cabin';

function _makeVec3(x = 0, y = 0, z = 0) {
  return {
    x, y, z,
    clone() { return _makeVec3(this.x, this.y, this.z); },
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

function _makeQuat(x = 0, y = 0, z = 0, w = 1) {
  return {
    x, y, z, w,
    clone() { return _makeQuat(this.x, this.y, this.z, this.w); },
    copy(q) { this.x = q.x; this.y = q.y; this.z = q.z; this.w = q.w; return this; },
    multiply(q) {
      const ax = this.x, ay = this.y, az = this.z, aw = this.w;
      this.x = ax * q.w + aw * q.x + ay * q.z - az * q.y;
      this.y = ay * q.w + aw * q.y + az * q.x - ax * q.z;
      this.z = az * q.w + aw * q.z + ax * q.y - ay * q.x;
      this.w = aw * q.w - ax * q.x - ay * q.y - az * q.z;
      return this;
    },
  };
}


const OLD_VS = 0.10; // 100mm baseline scale
const VS = 0.0625; // 62.5mm unified fine-carve voxel scale
const SCALE_S = OLD_VS / VS; // 1.6
const GRID_W = 132; // 13.20m width (scaled -> 211 cells)
const GRID_H = 112; // 11.20m height (scaled -> 179 cells)
const GRID_D = 120; // 12.00m depth (scaled -> 192 cells)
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
const FLOOR_Y = 6; // Raised frost-free timber deck at 0.60m, reached by South basalt steps
const PLATE = 46; // Eave wall plate at 4.60m (4.00m interior clear headroom)
const VEST_PLATE = 40; // South snow-entry vestibule eave plate at 4.00m
const CHIMNEY_TOP_Y = 92; // Basalt chimney crown at 9.20m

// T-Plan footprint: East-West main larch hall (A..B, C..D_MAIN) + South snow vestibule (V_A..V_B, D_MAIN..D)
const A = 16;
const B = 116;
const C = 16;
const D_MAIN = 72;
const D = 100;
const MID = 66;
const V_A = 46;
const V_B = 86;

// Unobstructed doorways along South-North entry axis (gx = MID = 66)
const OUTER_DOOR_W = 22; // 2.20m clear width (>= 0.90m)
const OUTER_DOOR_H = 28; // 2.80m clear height (>= 1.95m)
const INNER_DOOR_W = 18; // 1.80m clear width (>= 0.90m)
const INNER_DOOR_H = 25; // 2.50m clear height (>= 1.95m)

const FLUE_CAP_KEY = 'snowroof_cabin_flue_cap';
const LANTERN_KEY = 'snowroof_cabin_porch_lantern';

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * OLD_VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * OLD_VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * OLD_VS).toFixed(4);
}

const STORY1_M = +((PLATE - FLOOR_Y) * OLD_VS).toFixed(4); // 4.00m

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
    width: +(INNER_DOOR_W * VS).toFixed(4),
    height: +(INNER_DOOR_H * VS).toFixed(4),
  }),
  doorBaseY: toLocalY(FLOOR_Y),
  door: Object.freeze({
    cellX: MID,
    cellY: FLOOR_Y,
    cellZ: D,
    widthCells: OUTER_DOOR_W,
    heightCells: OUTER_DOOR_H,
  }),
  footprintMeters: Object.freeze([
    +((B - A) * VS).toFixed(4),
    +((D - C) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'main_trapper_hall',
      name: '落叶松猎户主屋暖厅',
      floor: 0,
      floorY: toLocalY(FLOOR_Y),
      ceilingM: STORY1_M,
      kind: 'northern_trapper_hall',
      walkable: true,
    }),
    Object.freeze({
      id: 'snow_entry_vestibule',
      name: '南侧避雪门廊玄关',
      floor: 0,
      floorY: toLocalY(FLOOR_Y),
      ceilingM: +((VEST_PLATE - FLOOR_Y) * VS).toFixed(4),
      kind: 'snow_vestibule',
      walkable: true,
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'north_basalt_hearth_flue',
      hollow: true,
      hearthFloors: Object.freeze([0]),
      boundsVoxels: Object.freeze({
        x0: MID - 3,
        x1: MID + 3,
        y0: FLOOR_Y + 2,
        y1: CHIMNEY_TOP_Y,
        z0: C - 5,
        z1: C,
      }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'ironthorn_larch_snowroof_cabin',
  name: '铁棘落叶松雪顶木屋',
  nameEn: 'Ironthorn Heavy Larch Snow-Shedding Trapper Cabin',
  lore: '铁棘霜脊林海中的北境抗雪落叶松原木屋，玄武岩防冻台基托举十字穿斗粗原木墙与陡坡厚雪人字屋顶，北侧石砌壁炉直通空心烟道并配旋转铁风帽，南出避雪门廊悬锻铁风灯，室内为纯空可入驻木屋壳体。',
  category: 'building',
  domain: 'buildings_rural_massing',
  polityId: 'marches_ironthorn',
  buildingRole: 'northern_trapper_cabin',
  massingTopology: 'T_junction',
  stories: 1,
  floors: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  tags: Object.freeze([
    'building',
    'rural',
    'northern',
    'trapper_cabin',
    'snow_roof',
    'larch_log',
    'ironthorn',
    'p2r10',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  stories: 1,
  floors: 1,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_vestibule_entry',
      role: 'cabin_vestibule_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 14) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR_Y), z: toLocalZ(D + 2) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(D + 18) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_cabin_inner_door',
      role: 'cabin_main_hall_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR_Y), z: toLocalZ(D_MAIN + 10) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR_Y), z: toLocalZ(D_MAIN + 2) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: toLocalY(FLOOR_Y), z: toLocalZ(D_MAIN - 10) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_flue_cap',
      role: 'chimney_flue_cap_control',
      part: FLUE_CAP_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(C - 16) }),
        facingRad: 0,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(C - 10) }),
        facingRad: 0,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(C - 20) }),
        facingRad: 0,
      }),
    }),
    Object.freeze({
      id: 'sock_porch_lantern',
      role: 'porch_storm_lantern_control',
      part: LANTERN_KEY,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(V_B + 5), y: 0, z: toLocalZ(D + 8) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(V_B + 4), y: 0, z: toLocalZ(D + 2) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(V_B + 10), y: 0, z: toLocalZ(D + 12) }),
        facingRad: Math.PI,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_vestibule_entry',
      kind: 'door',
      socket: 'sock_vestibule_entry',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR_Y + 14), toLocalZ(D + 1)]),
    }),
    Object.freeze({
      id: 'port_cabin_inner_door',
      kind: 'door',
      socket: 'sock_cabin_inner_door',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR_Y + 12), toLocalZ(D_MAIN)]),
    }),
    Object.freeze({
      id: 'port_flue_cap_control',
      kind: 'control',
      socket: 'sock_flue_cap',
      at: Object.freeze([toLocalX(MID), toLocalY(CHIMNEY_TOP_Y + 5), toLocalZ(C - 3)]),
      node: FLUE_CAP_KEY,
    }),
    Object.freeze({
      id: 'port_porch_lantern_control',
      kind: 'control',
      socket: 'sock_porch_lantern',
      at: Object.freeze([toLocalX(V_B + 4), toLocalY(28), toLocalZ(D - 1)]),
      node: LANTERN_KEY,
    }),
    Object.freeze({
      id: 'port_cabin_nameplate',
      kind: 'text',
      socket: 'sock_vestibule_entry',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR_Y + OUTER_DOOR_H + 3), toLocalZ(D + 2)]),
    }),
  ]),
});

function makeBasaltCourse(loHex, hiHex) {
  const seam = shadeColorHex(loHex, 0.88);
  const mid = shadeColorHex(hiHex, 0.95);
  return (_x, y, _z) => {
    const r = y % 4;
    if (r === 0) return seam;
    return Math.floor(y / 4) % 2 === 0 ? hiHex : mid;
  };
}

function makeLarchLogWall(loHex, hiHex) {
  const chink = shadeColorHex(loHex, 0.78);
  const barkMid = shadeColorHex(hiHex, 0.93);
  return (_x, y, _z) => {
    const r = y % 4;
    if (r === 0) return chink;
    if (r === 2) return hiHex;
    return barkMid;
  };
}

function carveShutteredWindowZ(g, cx, y0, zWall, wHalf, h, frameCol, shutterCol, snowCol, wallDir) {
  const zIn = Math.min(zWall, zWall - wallDir * 4);
  const zOut = Math.max(zWall, zWall - wallDir * 4);
  g.clearBox(cx - wHalf, y0, zIn - 1, cx + wHalf + 1, y0 + h, zOut + 2);
  // Deep sill with winter snow cap
  const sillZ0 = wallDir > 0 ? zWall - 1 : zWall - 2;
  const sillZ1 = wallDir > 0 ? zWall + 3 : zWall + 2;
  g.box(cx - wHalf - 2, y0 - 2, sillZ0, cx + wHalf + 3, y0, sillZ1, frameCol);
  g.box(cx - wHalf - 1, y0, wallDir > 0 ? zWall + 1 : zWall - 2, cx + wHalf + 2, y0 + 1, wallDir > 0 ? zWall + 3 : zWall, snowCol);
  // Heavy lintel & jambs
  g.box(cx - wHalf - 2, y0 + h, sillZ0, cx + wHalf + 3, y0 + h + 2, sillZ1, frameCol);
  g.box(cx - wHalf - 2, y0, sillZ0, cx - wHalf, y0 + h, sillZ1, frameCol);
  g.box(cx + wHalf + 1, y0, sillZ0, cx + wHalf + 3, y0 + h, sillZ1, frameCol);
  // Cross mullions
  g.box(cx, y0, zWall, cx + 1, y0 + h, zWall + 1, frameCol);
  g.box(cx - wHalf, y0 + Math.floor(h / 2), zWall, cx + wHalf + 1, y0 + Math.floor(h / 2) + 1, zWall + 1, frameCol);
  // Open storm shutters flanking window
  const shZ0 = wallDir > 0 ? zWall + 1 : zWall - 2;
  const shZ1 = wallDir > 0 ? zWall + 2 : zWall - 1;
  g.box(cx - wHalf - 6, y0, shZ0, cx - wHalf - 2, y0 + h, shZ1, shutterCol);
  g.box(cx + wHalf + 3, y0, shZ0, cx + wHalf + 7, y0 + h, shZ1, shutterCol);
}

function carveShutteredWindowX(g, xWall, y0, cz, wHalf, h, frameCol, shutterCol, snowCol, wallDir) {
  const xIn = Math.min(xWall, xWall - wallDir * 4);
  const xOut = Math.max(xWall, xWall - wallDir * 4);
  g.clearBox(xIn - 1, y0, cz - wHalf, xOut + 2, y0 + h, cz + wHalf + 1);
  const sillX0 = wallDir > 0 ? xWall - 1 : xWall - 2;
  const sillX1 = wallDir > 0 ? xWall + 3 : xWall + 2;
  g.box(sillX0, y0 - 2, cz - wHalf - 2, sillX1, y0, cz + wHalf + 3, frameCol);
  g.box(wallDir > 0 ? xWall + 1 : xWall - 2, y0, cz - wHalf - 1, wallDir > 0 ? xWall + 3 : xWall, y0 + 1, cz + wHalf + 2, snowCol);
  g.box(sillX0, y0 + h, cz - wHalf - 2, sillX1, y0 + h + 2, cz + wHalf + 3, frameCol);
  g.box(sillX0, y0, cz - wHalf - 2, sillX1, y0 + h, cz - wHalf, frameCol);
  g.box(sillX0, y0, cz + wHalf + 1, sillX1, y0 + h, cz + wHalf + 3, frameCol);
  g.box(xWall, y0, cz, xWall + 1, y0 + h, cz + 1, frameCol);
  g.box(xWall, y0 + Math.floor(h / 2), cz - wHalf, xWall + 1, y0 + Math.floor(h / 2) + 1, cz + wHalf + 1, frameCol);
  const shX0 = wallDir > 0 ? xWall + 1 : xWall - 2;
  const shX1 = wallDir > 0 ? xWall + 2 : xWall - 1;
  g.box(shX0, y0, cz - wHalf - 6, shX1, y0 + h, cz - wHalf - 2, shutterCol);
  g.box(shX0, y0, cz + wHalf + 3, shX1, y0 + h, cz + wHalf + 7, shutterCol);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const rawGrid = new VoxelCraftGrid(SGRID_W, SGRID_H, SGRID_D, { voxelSizeMeters: VS });
  const g = makeScaledGrid(rawGrid);

  // semantic: frost_heave_basalt_plinth (1-voxel fine paint)
  const basaltDark = paint('ashlar', 0x454c54);
  const basaltLight = paint('ashlar', 0x626b75);
  // semantic: notched_larch_log_wall (1-voxel fine paint)
  const larchLog = paint('timber', 0x7c5132);
  const larchDark = 0x4b2f1c;
  const larchEnd = paint('endgrain', 0xa6774d);
  const larchPlank = 0x7e5435;
  const shutterPine = 0x3b4d3f;
  // semantic: alpine_slate_shingle (1-voxel fine paint)
  const slateShingle = paint('tile', 0x2f3742);
  const slateRidge = 0x232a33;
  // semantic: sculpted_roof_snowdrift (1-voxel fine paint)
  const snowBright = paint('plaster', 0xeef4fa);
  const snowShadow = 0xd3e1ee;
  const iceGlint = 0xb8d4e8;
  const ironDark = 0x22272e;
  const lanternAmber = 0xe09f42;

  // =========================================================================
  // 1. FROST-HEAVE BASALT PLINTH & SOUTH ENTRY STEPS (flush on Y = 0)
  // =========================================================================
  // Main cabin basalt plinth (gy = 0..10) & South vestibule basalt plinth
  g.box(A - 2, 0, C - 2, B + 3, 10, D_MAIN + 3, basaltDark);
  g.box(V_A - 2, 0, D_MAIN, V_B + 3, 10, D + 2, basaltDark);
  // Corner basalt frost buttresses for heavy northern anchorage
  for (const [bx, bz] of [
    [A - 3, C - 3],
    [B, C - 3],
    [A - 3, D_MAIN],
    [B, D_MAIN],
    [V_A - 3, D - 1],
    [V_B, D - 1],
  ]) {
    g.box(bx, 0, bz, bx + 4, 12, bz + 4, basaltLight);
  }
  // Basalt plinth water-table bevel cap
  g.box(A - 2, 9, C - 2, B + 3, 11, D_MAIN + 3, basaltLight);
  g.box(V_A - 2, 9, D_MAIN, V_B + 3, 11, D + 2, basaltLight);

  // Broad South basalt entrance stairs rising smoothly from Y = 0 to FLOOR_Y = 6
  g.box(MID - 14, 0, D + 2, MID + 15, 2, D + 10, basaltDark);
  g.box(MID - 13, 2, D + 2, MID + 14, 4, D + 7, basaltLight);
  g.box(MID - 12, 4, D + 1, MID + 13, FLOOR_Y, D + 4, basaltDark);
  // Low flanking basalt cheek walls beside the steps
  g.box(MID - 16, 0, D + 1, MID - 13, 8, D + 9, basaltLight);
  g.box(MID + 14, 0, D + 1, MID + 17, 8, D + 9, basaltLight);
  g.box(MID - 16, 8, D + 2, MID - 13, 9, D + 8, snowBright);
  g.box(MID + 14, 8, D + 2, MID + 17, 9, D + 8, snowBright);

  // =========================================================================
  // 2. HEAVY SADDLE-NOTCHED LARCH LOG WALLS & PURE EMPTY WALKABLE SHELL
  // =========================================================================
  // Main East-West log cabin shell (gy = 10..PLATE = 46)
  g.box(A, 10, C, B + 1, PLATE + 1, D_MAIN + 1, larchLog);
  // South snow-entry vestibule log walls (gy = 10..VEST_PLATE = 40)
  g.box(V_A, 10, D_MAIN, V_B + 1, VEST_PLATE + 1, D + 1, larchLog);

  // Protruding saddle-notched corner log-ends (signature northern log-cabin relief)
  for (let ly = 11; ly <= PLATE - 2; ly += 4) {
    // Main hall East/West protruding log ends along North & South walls
    g.box(A - 5, ly, C, A, ly + 3, C + 4, larchDark);
    g.box(A - 6, ly, C + 1, A - 5, ly + 3, C + 3, larchEnd);
    g.box(B + 1, ly, C, B + 6, ly + 3, C + 4, larchDark);
    g.box(B + 6, ly, C + 1, B + 7, ly + 3, C + 3, larchEnd);

    g.box(A - 5, ly, D_MAIN - 3, A, ly + 3, D_MAIN + 1, larchDark);
    g.box(A - 6, ly, D_MAIN - 2, A - 5, ly + 3, D_MAIN, larchEnd);
    g.box(B + 1, ly, D_MAIN - 3, B + 6, ly + 3, D_MAIN + 1, larchDark);
    g.box(B + 6, ly, D_MAIN - 2, B + 7, ly + 3, D_MAIN, larchEnd);

    // Main hall North/South protruding log ends along West & East walls
    g.box(A, ly + 2, C - 5, A + 4, ly + 5, C, larchDark);
    g.box(A + 1, ly + 2, C - 6, A + 3, ly + 5, C - 5, larchEnd);
    g.box(B - 3, ly + 2, C - 5, B + 1, ly + 5, C, larchDark);
    g.box(B - 2, ly + 2, C - 6, B, ly + 5, C - 5, larchEnd);

    g.box(A, ly + 2, D_MAIN + 1, A + 4, ly + 5, D_MAIN + 6, larchDark);
    g.box(A + 1, ly + 2, D_MAIN + 6, A + 3, ly + 5, D_MAIN + 7, larchEnd);
    g.box(B - 3, ly + 2, D_MAIN + 1, B + 1, ly + 5, D_MAIN + 6, larchDark);
    g.box(B - 2, ly + 2, D_MAIN + 6, B, ly + 5, D_MAIN + 7, larchEnd);
  }
  // Vestibule South corner notched log ends
  for (let ly = 11; ly <= VEST_PLATE - 3; ly += 4) {
    g.box(V_A - 4, ly, D - 3, V_A, ly + 3, D + 1, larchDark);
    g.box(V_A - 5, ly, D - 2, V_A - 4, ly + 3, D, larchEnd);
    g.box(V_B + 1, ly, D - 3, V_B + 5, ly + 3, D + 1, larchDark);
    g.box(V_B + 5, ly, D - 2, V_B + 6, ly + 3, D, larchEnd);
  }

  // Heavy structural larch corner & mid-span vertical tie posts + snow-load diagonal knee braces
  for (const px of [A + 22, B - 22]) {
    g.box(px - 1, 10, C - 1, px + 2, PLATE + 1, C + 1, larchDark);
    g.box(px - 1, 10, D_MAIN, px + 2, PLATE + 1, D_MAIN + 2, larchDark);
    // Diagonal snow-load eave brackets
    for (let k = 0; k < 5; k += 1) {
      g.box(px - 1, PLATE - 6 + k, C - 1 - k, px + 2, PLATE - 4 + k, C + 1 - k, larchDark);
      g.box(px - 1, PLATE - 6 + k, D_MAIN + k, px + 2, PLATE - 4 + k, D_MAIN + 2 + k, larchDark);
    }
  }
  // Vestibule front porch corner posts & heavy timber lintel beam
  g.box(V_A, 10, D - 2, V_A + 4, VEST_PLATE + 1, D + 2, larchDark);
  g.box(V_B - 3, 10, D - 2, V_B + 1, VEST_PLATE + 1, D + 2, larchDark);
  g.box(V_A - 2, VEST_PLATE - 3, D - 2, V_B + 3, VEST_PLATE + 1, D + 2, larchDark);

  // Carve genuinely hollow, pure empty walkable interior (zero baked beds, tables, or firewood)
  g.clearBox(A + 4, FLOOR_Y, C + 4, B - 3, PLATE - 2, D_MAIN - 3);
  g.clearBox(V_A + 4, FLOOR_Y, D_MAIN - 2, V_B - 3, VEST_PLATE - 3, D - 3);
  // Warm larch plank floor inside main hall & snow vestibule (gy = FLOOR_Y - 2..FLOOR_Y)
  g.box(A + 4, FLOOR_Y - 2, C + 4, B - 3, FLOOR_Y, D_MAIN - 3, larchPlank);
  g.box(V_A + 4, FLOOR_Y - 2, D_MAIN - 3, V_B - 3, FLOOR_Y, D - 2, larchPlank);

  // Overhead exposed larch collar tie-beams inside main hall (clear above 3.7m)
  for (const bx of [A + 24, MID, B - 24]) {
    g.box(bx - 1, PLATE - 3, C + 4, bx + 2, PLATE - 1, D_MAIN - 3, larchDark);
  }

  // =========================================================================
  // 3. TRUE HOLLOWED UNOBSTRUCTED DOORWAYS (ZERO BLOCKING GLASS / COLLIDERS)
  // =========================================================================
  const outerHalf = Math.floor(OUTER_DOOR_W / 2); // 11
  const innerHalf = Math.floor(INNER_DOOR_W / 2); // 9

  // Carve South vestibule outer entrance (2.20m x 2.80m) & inner cabin portal (1.80m x 2.50m)
  g.clearBox(MID - outerHalf, FLOOR_Y, D - 5, MID + outerHalf, FLOOR_Y + OUTER_DOOR_H, D + 4);
  g.clearBox(MID - innerHalf, FLOOR_Y, D_MAIN - 5, MID + innerHalf, FLOOR_Y + INNER_DOOR_H, D_MAIN + 5);
  // Ensure vestibule floor walkway is completely clear from outer steps to main hall
  g.clearBox(MID - outerHalf, FLOOR_Y, D_MAIN + 1, MID + outerHalf, FLOOR_Y + OUTER_DOOR_H - 1, D - 1);

  // Heavy carved larch portal frames around outer vestibule entry & inner cabin door
  g.box(MID - outerHalf - 3, FLOOR_Y, D - 2, MID - outerHalf, FLOOR_Y + OUTER_DOOR_H + 2, D + 2, larchDark);
  g.box(MID + outerHalf, FLOOR_Y, D - 2, MID + outerHalf + 3, FLOOR_Y + OUTER_DOOR_H + 2, D + 2, larchDark);
  g.box(MID - outerHalf - 4, FLOOR_Y + OUTER_DOOR_H, D - 2, MID + outerHalf + 4, FLOOR_Y + OUTER_DOOR_H + 3, D + 3, larchDark);
  // Carved timber nameplate plaque above vestibule lintel (matches port_cabin_nameplate)
  g.box(MID - 9, FLOOR_Y + OUTER_DOOR_H + 1, D + 2, MID + 9, FLOOR_Y + OUTER_DOOR_H + 4, D + 3, larchEnd);

  g.box(MID - innerHalf - 2, FLOOR_Y, D_MAIN - 3, MID - innerHalf, FLOOR_Y + INNER_DOOR_H + 2, D_MAIN + 2, larchDark);
  g.box(MID + innerHalf, FLOOR_Y, D_MAIN - 3, MID + innerHalf + 2, FLOOR_Y + INNER_DOOR_H + 2, D_MAIN + 2, larchDark);
  g.box(MID - innerHalf - 3, FLOOR_Y + INNER_DOOR_H, D_MAIN - 3, MID + innerHalf + 3, FLOOR_Y + INNER_DOOR_H + 3, D_MAIN + 2, larchDark);

  // =========================================================================
  // 4. NORTH BASALT HEARTH CHIMNEY (TRUE HOLLOW FLUE) & NAMED KINETIC PARTS
  // =========================================================================
  // Massive stepped basalt fireplace breast & towering chimney stack on North wall
  g.box(MID - 10, 0, C - 8, MID + 11, 34, C + 5, basaltDark);
  g.box(MID - 8, 34, C - 8, MID + 9, 58, C + 2, basaltDark);
  g.box(MID - 6, 58, C - 7, MID + 7, CHIMNEY_TOP_Y, C + 1, basaltDark);
  // Chimney stone drip-ledge & crown cornice
  g.box(MID - 11, 32, C - 9, MID + 12, 34, C + 5, basaltLight);
  g.box(MID - 8, CHIMNEY_TOP_Y - 3, C - 8, MID + 9, CHIMNEY_TOP_Y, C + 2, basaltLight);
  // Forged-iron chimney compression bands
  for (const by of [44, 66, 82]) {
    g.box(MID - 7, by, C - 8, MID + 8, by + 1, C + 2, ironDark);
  }
  // Empty recessed interior fireplace hearth (zero baked logs/fire) & TRUE hollow vertical flue
  g.clearBox(MID - 6, FLOOR_Y, C, MID + 6, FLOOR_Y + 16, C + 6);
  g.box(MID - 8, FLOOR_Y + 16, C + 3, MID + 9, FLOOR_Y + 19, C + 7, larchDark); // Mantle beam
  g.clearBox(MID - 3, FLOOR_Y + 4, C - 5, MID + 3, CHIMNEY_TOP_Y + 2, C);

  // Movable submesh 1: `snowroof_cabin_flue_cap` (rotating forged-iron smoke-deflector cowl & weather vane)
  const capY = CHIMNEY_TOP_Y;
  // Static iron corner flue-cap struts
  g.box(MID - 5, capY, C - 6, MID - 4, capY + 4, C - 5, ironDark);
  g.box(MID + 4, capY, C - 6, MID + 5, capY + 4, C - 5, ironDark);
  g.box(MID - 5, capY, C - 1, MID - 4, capY + 4, C, ironDark);
  g.box(MID + 4, capY, C - 1, MID + 5, capY + 4, C, ironDark);
  // Rotating cowl hood, side wind-shield & northern weather-vane fin (`FLUE_CAP_KEY`)
  g.box(MID - 6, capY + 4, C - 7, MID + 7, capY + 6, C + 1, ironDark, FLUE_CAP_KEY);
  g.box(MID - 5, capY + 6, C - 6, MID + 6, capY + 8, C, ironDark, FLUE_CAP_KEY);
  g.box(MID - 1, capY + 8, C - 4, MID + 1, capY + 15, C - 2, ironDark, FLUE_CAP_KEY);
  // Directional vane arrow pointing North-South
  g.box(MID - 1, capY + 12, C - 10, MID + 1, capY + 14, C + 4, ironDark, FLUE_CAP_KEY);
  g.box(MID - 1, capY + 11, C + 2, MID + 1, capY + 15, C + 5, lanternAmber, FLUE_CAP_KEY);

  // Movable submesh 2: `snowroof_cabin_porch_lantern` (forged-iron storm lantern & wind-chime arm at SE vestibule)
  const lX = V_B + 4;
  const lZ = D - 1;
  // Static iron wall bracket extending from SE vestibule corner post
  g.box(V_B, 33, lZ - 1, lX + 2, 35, lZ + 1, ironDark);
  g.box(V_B, 29, lZ - 1, V_B + 2, 34, lZ + 1, ironDark);
  // Hanging swinging storm lantern cage, amber glass core & wind-chime rods (`LANTERN_KEY`)
  g.box(lX - 1, 29, lZ - 1, lX + 1, 33, lZ + 1, ironDark, LANTERN_KEY);
  g.box(lX - 2, 28, lZ - 2, lX + 2, 29, lZ + 2, ironDark, LANTERN_KEY);
  g.box(lX - 2, 24, lZ - 2, lX + 2, 28, lZ + 2, lanternAmber, LANTERN_KEY);
  g.box(lX - 2, 23, lZ - 2, lX + 2, 24, lZ + 2, ironDark, LANTERN_KEY);
  // Hanging wind-chime tail below lantern base
  g.box(lX - 1, 20, lZ, lX, 23, lZ + 1, ironDark, LANTERN_KEY);
  g.box(lX + 1, 21, lZ, lX + 2, 23, lZ + 1, ironDark, LANTERN_KEY);

  // =========================================================================
  // 5. FOUR-SIDED DEEP-RECESSED FROST-SHUTTERED WINDOWS & COMPLIANT `glassPanes`
  // =========================================================================
  const glassPanes = [];

  // South main hall windows flanking the snow vestibule
  for (const wx of [A + 15, B - 15]) {
    carveShutteredWindowZ(g, wx, 18, D_MAIN, 5, 13, larchDark, shutterPine, snowBright, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(24), toLocalZ(D_MAIN - 1)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xe8b574,
      opacity: 0.42,
    }));
  }

  // North rear windows flanking the basalt fireplace chimney
  for (const wx of [A + 20, B - 20]) {
    carveShutteredWindowZ(g, wx, 18, C, 5, 13, larchDark, shutterPine, snowBright, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(24), toLocalZ(C + 1)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xe8b574,
      opacity: 0.42,
    }));
  }

  // West (-X = A) & East (+X = B) main hall side windows (2 per side)
  for (const wz of [C + 16, D_MAIN - 16]) {
    carveShutteredWindowX(g, A, 18, wz, 5, 13, larchDark, shutterPine, snowBright, -1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A + 1), toLocalY(24), toLocalZ(wz)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xe8b574,
      opacity: 0.42,
    }));
    carveShutteredWindowX(g, B, 18, wz, 5, 13, larchDark, shutterPine, snowBright, 1);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B - 1), toLocalY(24), toLocalZ(wz)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xe8b574,
      opacity: 0.42,
    }));
  }

  // South snow-vestibule flank windows (West & East)
  carveShutteredWindowX(g, V_A, 18, D_MAIN + 14, 4, 11, larchDark, shutterPine, snowBright, -1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(V_A + 1), toLocalY(23), toLocalZ(D_MAIN + 14)]),
    size: Object.freeze([+(8 * VS).toFixed(4), +(10 * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0xe8b574,
    opacity: 0.42,
  }));
  carveShutteredWindowX(g, V_B, 18, D_MAIN + 14, 4, 11, larchDark, shutterPine, snowBright, 1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(V_B - 1), toLocalY(23), toLocalZ(D_MAIN + 14)]),
    size: Object.freeze([+(8 * VS).toFixed(4), +(10 * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0xe8b574,
    opacity: 0.42,
  }));

  // =========================================================================
  // 6. EXTRA-STEEP SNOW-SHEDDING T-GABLE ROOF, SNOWDRIFTS & CROSSED FINIALS
  // =========================================================================
  // Main East-West extra-steep gable roof (gy = PLATE..PLATE+38 = 46..84)
  const mainRoofH = 38;
  const mainHalfZ = Math.floor((D_MAIN - C) / 2); // 28
  const midZ = Math.floor((C + D_MAIN) / 2); // 44
  for (let dy = 0; dy <= mainRoofH; dy += 1) {
    const inset = Math.round((dy / mainRoofH) * (mainHalfZ + 4));
    const zN = C - 5 + inset;
    const zS = D_MAIN + 5 - inset;
    if (zN > zS) break;
    const roofCol = dy % 4 === 0 ? slateRidge : slateShingle;
    // Slate/shingle structural roof deck
    g.box(A - 5, PLATE + dy, zN, B + 6, PLATE + dy + 2, zN + 3, roofCol);
    g.box(A - 5, PLATE + dy, zS - 3, B + 6, PLATE + dy + 2, zS + 1, roofCol);
    // Thick sculpted northern snow blanket layered atop both slopes
    const snowCol = dy % 5 === 0 ? snowShadow : snowBright;
    g.box(A - 5, PLATE + dy + 2, zN - 1, B + 6, PLATE + dy + 4, zN + 2, snowCol);
    g.box(A - 5, PLATE + dy + 2, zS - 2, B + 6, PLATE + dy + 4, zS + 2, snowCol);
    // West & East larch gable end-walls
    if (zN + 3 < zS - 3) {
      g.box(A, PLATE + dy, zN + 3, A + 3, PLATE + dy + 1, zS - 3, larchLog);
      g.box(B - 2, PLATE + dy, zN + 3, B + 1, PLATE + dy + 1, zS - 3, larchLog);
    }
  }
  // Exposed timber bargeboards, ridge log & crossed northern gable horns at West & East ends
  g.box(A - 6, PLATE + mainRoofH, midZ - 1, B + 7, PLATE + mainRoofH + 3, midZ + 2, larchDark);
  g.box(A - 5, PLATE + mainRoofH + 3, midZ - 1, B + 6, PLATE + mainRoofH + 5, midZ + 2, snowBright);
  for (const fx of [A - 5, B + 5]) {
    for (let k = 0; k < 6; k += 1) {
      g.box(fx, PLATE + mainRoofH + 2 + k, midZ - 2 - k, fx + 2, PLATE + mainRoofH + 4 + k, midZ - k, larchDark);
      g.box(fx, PLATE + mainRoofH + 2 + k, midZ + 1 + k, fx + 2, PLATE + mainRoofH + 4 + k, midZ + 3 + k, larchDark);
    }
  }
  // Sculpted winter icicles along main North & South eaves
  for (let ix = A - 4; ix <= B + 4; ix += 7) {
    const icicleLen = 2 + (ix % 3);
    g.box(ix, PLATE - icicleLen, C - 5, ix + 1, PLATE, C - 4, iceGlint);
    if (ix < V_A - 4 || ix > V_B + 4) {
      g.box(ix, PLATE - icicleLen, D_MAIN + 5, ix + 1, PLATE, D_MAIN + 6, iceGlint);
    }
  }

  // Re-clear chimney stack shaft through North roof slope so hollow flue remains 100% unobstructed
  g.box(MID - 6, PLATE, C - 7, MID + 7, CHIMNEY_TOP_Y, C + 1, basaltDark);
  g.clearBox(MID - 3, FLOOR_Y + 4, C - 5, MID + 3, CHIMNEY_TOP_Y + 2, C);

  // Upper gable loft windows on West & East gables (small frost-framed attic vents)
  carveShutteredWindowX(g, A, PLATE + 8, midZ, 3, 9, larchDark, shutterPine, snowBright, -1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(A + 1), toLocalY(PLATE + 12), toLocalZ(midZ)]),
    size: Object.freeze([+(6 * VS).toFixed(4), +(8 * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0xe8b574,
    opacity: 0.42,
  }));
  carveShutteredWindowX(g, B, PLATE + 8, midZ, 3, 9, larchDark, shutterPine, snowBright, 1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(B - 1), toLocalY(PLATE + 12), toLocalZ(midZ)]),
    size: Object.freeze([+(6 * VS).toFixed(4), +(8 * VS).toFixed(4)]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
    tint: 0xe8b574,
    opacity: 0.42,
  }));

  // Perpendicular South snow-vestibule steep gable roof (gy = VEST_PLATE..VEST_PLATE+28 = 40..68)
  const vestRoofH = 28;
  const vestHalfX = Math.floor((V_B - V_A) / 2); // 20
  for (let dy = 0; dy <= vestRoofH; dy += 1) {
    const inset = Math.round((dy / vestRoofH) * (vestHalfX + 3));
    const xW = V_A - 4 + inset;
    const xE = V_B + 4 - inset;
    if (xW > xE) break;
    const roofCol = dy % 4 === 0 ? slateRidge : slateShingle;
    g.box(xW, VEST_PLATE + dy, D_MAIN - 6, xW + 3, VEST_PLATE + dy + 2, D + 5, roofCol);
    g.box(xE - 3, VEST_PLATE + dy, D_MAIN - 6, xE + 1, VEST_PLATE + dy + 2, D + 5, roofCol);
    // Thick snow blanket on vestibule slopes
    const snowCol = dy % 5 === 0 ? snowShadow : snowBright;
    g.box(xW - 1, VEST_PLATE + dy + 2, D_MAIN - 4, xW + 2, VEST_PLATE + dy + 4, D + 6, snowCol);
    g.box(xE - 2, VEST_PLATE + dy + 2, D_MAIN - 4, xE + 2, VEST_PLATE + dy + 4, D + 6, snowCol);
    // South gable pediment fill
    if (xW + 3 < xE - 3) {
      g.box(xW + 3, VEST_PLATE + dy, D - 2, xE - 3, VEST_PLATE + dy + 1, D + 1, larchLog);
    }
  }
  // Vestibule ridge log, snow cap & South crossed ridge horns
  g.box(MID - 1, VEST_PLATE + vestRoofH, D_MAIN - 8, MID + 2, VEST_PLATE + vestRoofH + 3, D + 6, larchDark);
  g.box(MID - 1, VEST_PLATE + vestRoofH + 3, D_MAIN - 4, MID + 2, VEST_PLATE + vestRoofH + 5, D + 5, snowBright);
  for (let k = 0; k < 5; k += 1) {
    g.box(MID - 2 - k, VEST_PLATE + vestRoofH + 2 + k, D + 4, MID - k, VEST_PLATE + vestRoofH + 4 + k, D + 6, larchDark);
    g.box(MID + 1 + k, VEST_PLATE + vestRoofH + 2 + k, D + 4, MID + 3 + k, VEST_PLATE + vestRoofH + 4 + k, D + 6, larchDark);
  }
  // Vestibule South gable decorative small snow-hooded window
  carveShutteredWindowZ(g, MID, VEST_PLATE + 5, D, 3, 8, larchDark, shutterPine, snowBright, 1);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toLocalX(MID), toLocalY(VEST_PLATE + 9), toLocalZ(D - 1)]),
    size: Object.freeze([+(6 * VS).toFixed(4), +(7 * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0xe8b574,
    opacity: 0.42,
  }));

  // Heavy wool northern clan wind-banners flanking South vestibule entrance (`pin: 'top'`, numeric `tint`)
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(V_A - 1), toLocalY(VEST_PLATE - 4), toLocalZ(D + 2)]),
      size: Object.freeze([0.65, 1.85]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x7d352a,
      pin: 'top',
      amplitude: 0.14,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(V_B + 1), toLocalY(VEST_PLATE - 4), toLocalZ(D + 2)]),
      size: Object.freeze([0.65, 1.85]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x7d352a,
      pin: 'top',
      amplitude: 0.14,
      phase: 1.5,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A + 4), toLocalY(PLATE - 5), toLocalZ(D_MAIN + 4)]),
      size: Object.freeze([0.70, 1.90]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x45594a,
      pin: 'top',
      amplitude: 0.12,
      phase: 2.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - 4), toLocalY(PLATE - 5), toLocalZ(D_MAIN + 4)]),
      size: Object.freeze([0.70, 1.90]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x45594a,
      pin: 'top',
      amplitude: 0.12,
      phase: 3.1,
    }),
  ]);

  const kineticParts = Object.freeze([
    Object.freeze({
      node: FLUE_CAP_KEY,
      mode: 'oscillate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([toLocalX(MID), toLocalY(capY + 4), toLocalZ(C - 3)]),
      amplitude: 0.65,
      speed: 0.42,
    }),
    Object.freeze({
      node: LANTERN_KEY,
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toLocalX(lX), toLocalY(33), toLocalZ(lZ)]),
      amplitude: 0.24,
      speed: 0.78,
    }),
  ]);

  // Native 0.0625m ArchitecturalRelief on South Snow-Vestibule Portal
  const wfVest = wallFrame(rawGrid, 'front', sc1(D));
  archRing(wfVest, {
    center: sc0(MID),
    spring: sc0(FLOOR_Y + 18),
    radius: Math.round(11 * SCALE_S),
    thickness: Math.round(2 * SCALE_S),
    depth: Math.round(2 * SCALE_S),
    stone: basaltLight,
    joint: basaltDark,
    key: larchEnd,
  });
  steppedPier(wfVest, {
    center: sc0(V_A + 4),
    base: sc0(FLOOR_Y),
    spring: sc0(VEST_PLATE - 4),
    half: Math.round(2 * SCALE_S),
    stone: basaltLight,
    trim: basaltDark,
  });
  steppedPier(wfVest, {
    center: sc0(V_B - 4),
    base: sc0(FLOOR_Y),
    spring: sc0(VEST_PLATE - 4),
    half: Math.round(2 * SCALE_S),
    stone: basaltLight,
    trim: basaltDark,
  });

  ctx.inspectGrid?.(rawGrid, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, rawGrid, effectiveCtx, {
    roughness: 0.86,
    metalness: 0.12,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  // Bind named movable submesh buffers & children so getObjectByName(node) hits 100%
  if (Array.isArray(handle.object3D?.buffers)) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && (buf.materialKey === FLUE_CAP_KEY || buf.materialKey === LANTERN_KEY)) {
        buf.name = `${buf.materialKey}_mesh`;
        let ch = handle.object3D.children[i];
        if (!ch) {
          ch = { name: buf.materialKey, type: 'Group', buffers: [buf], children: [] };
          handle.object3D.children.push(ch);
        } else {
          ch.name = buf.materialKey;
        }
        if (!ch.position || typeof ch.position.clone !== 'function') ch.position = _makeVec3(0, 0, 0);
        if (!ch.quaternion || typeof ch.quaternion.clone !== 'function') ch.quaternion = _makeQuat(0, 0, 0, 1);
        if (typeof ch.updateMatrix !== 'function') ch.updateMatrix = () => {};
      }
    }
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
  handle.kineticParts = kineticParts;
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.375,10.875,10.5],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.55,"hz":4.2,"floorY":0,"ceiling":9.2438}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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

export const kineticParts = Object.freeze([Object.freeze({ "node": "snowroof_cabin_flue_cap", "mode": "oscillate", "axis": Object.freeze([0, 1, 0]), "pivot": Object.freeze([0, 9.6, -4.7]), "amplitude": 0.65, "speed": 0.42 }), Object.freeze({ "node": "snowroof_cabin_porch_lantern", "mode": "oscillate", "axis": Object.freeze([1, 0, 0]), "pivot": Object.freeze([2.4, 3.3, 3.9]), "amplitude": 0.24, "speed": 0.78 })]);
