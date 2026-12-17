/**
 * @file src/content/packs/premises/p3b_c1_prem_vineyard_cellar_suburban_manor.js
 * Phase 3 Wave P3B03 Seat 4 (`neon04`) Reworked Premises Blueprint Module:
 * `c1_prem_vineyard_cellar_suburban_manor` - 城郊葡萄庄园带酒窖主宅
 * (Suburban Vineyard Manor with Vaulted Wine Cellar).
 *
 * P3B Architecture & Engineering Guarantees:
 *  1. Batch 3 Review Fix (`support_contact`, `detached_cells = 0`):
 *     - Every structural projection (South stone-columned portico & 2F viewing balcony,
 *       West timber grape-arbor pergola veranda with climbing vines, North vaulted stone
 *       wine-cellar portal & barrel ramp, East stone hearth chimney with hollow flue,
 *       striped awnings with iron struts, roof dormers, and banner crossbars) is
 *       continuously grounded to `Y = 0` or physically bonded into masonry with zero
 *       floating voxels.
 *  2. True Walkable 2-Story Connectivity (`levels_disconnected = 0`):
 *     - 1F Wine-Tasting Hall (`y = 0.16m`) connects continuously to 2F Manor Suite
 *       (`y = 3.52m`) via a 1.28m-wide, 42-step solid stone staircase (0.08m rise /
 *       0.16m tread) along the North interior wall with a full stairwell slab cutout
 *       (`>= 2.5m` headroom) and balustrade seated solidly on the 2F slab.
 *  3. Top-Level Static Exports & Real Named Kinetic Submeshes:
 *     - Exports `entryId`, `spec`, `facadePlan`, `interiorMeta`, `atomicSpec`,
 *       `furnishingMeta`, `kineticParts`, and `build(id, ctx)` so `readAtomicSpec(entry)`
 *       passes statically without calling `build()`.
 *     - Three named movable submeshes bound in `handle.object3D` with `getObjectByName(node)`
 *       and real geometry buffers: `vineyard_manor_cellar_door` (hinge),
 *       `vineyard_manor_estate_sign` (pendulum), and `vineyard_manor_ridge_vane` (spin).
 *  4. Grounded Flush (`bufMinY === 0`, `groundOffsetY = 0`), `0 < LOD1 < LOD0 <= 300,000`,
 *     compliant `glassPanes`/`clothParts` (`rotation: [rx,ry,rz]`, numeric `tint`, `pin: 'top'`),
 *     and zero forbidden legacy fields.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import {
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_prem_vineyard_cellar_suburban_manor';

const VS = 0.08; // 80mm Morningstar limestone & terracotta manor lattice
const GRID_W = 192; // 15.36m total width (West grape-arbor pergola + main manor + East chimney)
const GRID_H = 148; // 11.84m total height (terracotta roof + hearth chimney)
const GRID_D = 156; // 12.48m total depth (North wine cellar + main manor + South portico)

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR1_TOP = 2; // 0.16m 1F wine-tasting hall surface
const FLOOR2_TOP = 44; // 3.52m 2F manor suite surface (Story 1 = 3.36m)
const PLATE = 84; // 6.72m eave wall plate (Story 2 = 3.20m)

// Main 2-story manor wall envelope
const A = 38;
const B = 156;
const C = 32;
const D = 120;
const MID = Math.floor((A + B) / 2); // 97
const MID_Z = Math.floor((C + D) / 2); // 76

// Main South portico entrance portal (unobstructed 2.08m x 2.72m)
const DOOR_W_CELLS = 26;
const DOOR_H_CELLS = 34;

// North vaulted wine cellar entrance portal (unobstructed 1.76m x 2.40m)
const CELLAR_DOOR_W_CELLS = 22;
const CELLAR_DOOR_H_CELLS = 30;

// Kinetic submesh material & node keys
const CELLAR_DOOR_NODE = 'vineyard_manor_cellar_door';
const SIGN_NODE = 'vineyard_manor_estate_sign';
const VANE_NODE = 'vineyard_manor_ridge_vane';

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

const STORY1_M = +((FLOOR2_TOP - FLOOR1_TOP) * VS).toFixed(4); // 3.36m
const STORY2_M = +((PLATE - FLOOR2_TOP) * VS).toFixed(4); // 3.20m
const HALF_W = +(GRID_W * 0.5 * VS).toFixed(4); // 7.68m
const HALF_D = +(GRID_D * 0.5 * VS).toFixed(4); // 6.24m

export const spec = Object.freeze({
  id: entryId,
  name: '城郊葡萄庄园带酒窖主宅',
  nameEn: 'Suburban Vineyard Manor with Vaulted Wine Cellar',
  packId: 'pack_c1_premises_leasable_blueprints',
  polityId: 'kingdom_morningstar',
  premisesCategory: 'riverside_tavern',
  category: 'building',
  voxelSizeMeters: VS,
  stories: 2,
  floors: 2,
  groundOffsetY: 0,
  halfW: HALF_W,
  halfD: HALF_D,
  wallHeightM: +(PLATE * VS).toFixed(4),
  maxTopY: +(142 * VS).toFixed(4),
  doorClearWidthM: +(DOOR_W_CELLS * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H_CELLS * VS).toFixed(4),
  dimensionsMeters: Object.freeze({
    width: +(GRID_W * VS).toFixed(4),
    height: +(GRID_H * VS).toFixed(4),
    depth: +(GRID_D * VS).toFixed(4),
  }),
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  floor1Top: FLOOR1_TOP,
  floor2Top: FLOOR2_TOP,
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
  doorBaseY: toLocalY(FLOOR1_TOP),
  door: Object.freeze({
    cellX: MID,
    cellY: FLOOR1_TOP,
    cellZ: D,
    widthCells: DOOR_W_CELLS,
    heightCells: DOOR_H_CELLS,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'main_south_portico_door',
      wall: 'south',
      cellX: MID,
      cellY: FLOOR1_TOP,
      cellZ: D,
      widthCells: DOOR_W_CELLS,
      heightCells: DOOR_H_CELLS,
      clearWidthM: +(DOOR_W_CELLS * VS).toFixed(4),
      clearHeightM: +(DOOR_H_CELLS * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'north_wine_cellar_door',
      wall: 'north',
      cellX: MID,
      cellY: FLOOR1_TOP,
      cellZ: C,
      widthCells: CELLAR_DOOR_W_CELLS,
      heightCells: CELLAR_DOOR_H_CELLS,
      clearWidthM: +(CELLAR_DOOR_W_CELLS * VS).toFixed(4),
      clearHeightM: +(CELLAR_DOOR_H_CELLS * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - 8) * VS).toFixed(4),
    +((D - C - 8) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'vineyard_tasting_hall',
      name: '一层品酒大厅与暗窖通道',
      floor: 0,
      floorY: toLocalY(FLOOR1_TOP),
      ceilingM: STORY1_M,
      kind: 'tasting_hall',
    }),
    Object.freeze({
      id: 'upper_manor_suite',
      name: '二层庄园主套房与观景露台',
      floor: 1,
      floorY: toLocalY(FLOOR2_TOP),
      ceilingM: STORY2_M,
      kind: 'manor_suite',
    }),
  ]),
});

const CELLAR_DOOR_PIVOT = Object.freeze([toLocalX(MID + 10), toLocalY(FLOOR1_TOP + 15), toLocalZ(C - 10)]);
const SIGN_PIVOT = Object.freeze([toLocalX(MID + 24), toLocalY(FLOOR1_TOP + 32), toLocalZ(D + 22)]);
const VANE_PIVOT = Object.freeze([toLocalX(MID), toLocalY(126), toLocalZ(MID_Z)]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: CELLAR_DOOR_NODE,
    mode: 'hinge',
    axis: Object.freeze([0, 1, 0]),
    pivot: CELLAR_DOOR_PIVOT,
    amplitude: 1.35,
    speed: 0.4,
  }),
  Object.freeze({
    node: SIGN_NODE,
    mode: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: SIGN_PIVOT,
    amplitude: 0.25,
    speed: 0.6,
  }),
  Object.freeze({
    node: VANE_NODE,
    mode: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: VANE_PIVOT,
    amplitude: 6.2832,
    speed: 0.35,
  }),
]);

function mkSocket(id, role, label, cx, cy, cz, approachDx, approachDz) {
  const x = toLocalX(cx);
  const y = toLocalY(cy);
  const z = toLocalZ(cz);
  const ax = +(x + approachDx).toFixed(4);
  const az = +(z + approachDz).toFixed(4);
  const ay = Math.max(0, +(y - 0.8).toFixed(4));
  return Object.freeze({
    id,
    role,
    label,
    at: Object.freeze([x, y, z]),
    approachLocal: Object.freeze({ position: Object.freeze({ x: ax, y: ay, z: az }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x, y, z }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: ax, y: ay, z: az }) }),
  });
}

export const furnishingMeta = Object.freeze({
  category: 'vineyard_manor_premises',
  stories: 2,
  floors: 2,
  interactionSockets: Object.freeze([
    mkSocket('sock_south_portico_door', 'door', '庄园门廊主大门', MID, FLOOR1_TOP + 14, D + 2, 0, 1.0),
    mkSocket('sock_north_cellar_door', 'door', '北侧拱顶酒窖橡木门', MID, FLOOR1_TOP + 14, C - 12, 0, -1.0),
    mkSocket('sock_estate_sign', 'control', '葡萄串锻铁庄园悬牌', MID + 24, FLOOR1_TOP + 24, D + 22, 0, 0.9),
    mkSocket('sock_ridge_vane', 'control', '庄园屋脊风标', MID, 126, MID_Z, 0, 0.8),
    mkSocket('sock_vintage_plaque', 'text', '私酿年份庄园铭牌', MID - 20, FLOOR1_TOP + 18, D + 2, 0, 0.9),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'manor_south_main_door',
      kind: 'door',
      socket: 'sock_south_portico_door',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1_TOP + 14), toLocalZ(D + 2)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'manor_wine_cellar_door',
      kind: 'door',
      node: CELLAR_DOOR_NODE,
      socket: 'sock_north_cellar_door',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1_TOP + 14), toLocalZ(C - 12)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'manor_estate_sign_control',
      kind: 'control',
      node: SIGN_NODE,
      socket: 'sock_estate_sign',
      at: Object.freeze([toLocalX(MID + 24), toLocalY(FLOOR1_TOP + 24), toLocalZ(D + 22)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'manor_ridge_vane_control',
      kind: 'control',
      node: VANE_NODE,
      socket: 'sock_ridge_vane',
      at: Object.freeze([toLocalX(MID), toLocalY(126), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'manor_vintage_plaque',
      kind: 'text',
      socket: 'sock_vintage_plaque',
      at: Object.freeze([toLocalX(MID - 20), toLocalY(FLOOR1_TOP + 18), toLocalZ(D + 2)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function makeStone(baseHex, lightHex) {
  return (x, y, z) => {
    const course = Math.floor(y / 4);
    const block = Math.floor((x + z + (course % 2) * 3) / 6);
    const h = ((course * 31 + block * 17) & 7) / 7;
    if (y % 4 === 0) return shadeColorHex(baseHex, 0.88);
    return h > 0.5 ? shadeColorHex(lightHex, 0.94 + h * 0.08) : shadeColorHex(baseHex, 0.94 + h * 0.1);
  };
}

function makeTimber(baseHex) {
  return (x, y, z) => {
    const grain = ((x * 5 + y * 13 + z * 7) & 7) / 7;
    return shadeColorHex(baseHex, 0.9 + grain * 0.16);
  };
}

function makeTile(baseHex) {
  return (x, y, z) => {
    const tile = ((Math.floor(x / 3) * 11 + y * 19 + Math.floor(z / 3) * 7) & 7) / 7;
    return shadeColorHex(baseHex, 0.88 + tile * 0.2);
  };
}

function makeMetal(baseHex) {
  return (x, y, z) => {
    const sheen = ((x * 7 + y * 3 + z * 5) & 3) / 3;
    return shadeColorHex(baseHex, 0.92 + sheen * 0.14);
  };
}

function buildManor(g, pal, glassPanes) {
  const IX0 = A + 4; // 42
  const IX1 = B - 4; // 152
  const IZ0 = C + 4; // 36
  const IZ1 = D - 4; // 116

  // 1. Grounded stepped limestone plinth & 1F floor slab (y = 0..1)
  g.box(A - 3, 0, C - 3, B + 3, 1, D + 3, pal.plinth(A, 0, C));
  g.box(A - 2, 2, C - 2, B + 2, 6, D + 2, pal.plinth(A, 4, C));

  // 2. Main 2-story warm limestone manor walls (4 cells thick)
  g.box(A, 2, C, B, PLATE, D, pal.limestone(MID, 24, MID_Z));
  // Hollow Story 1 interior (y = 2..41)
  g.clearBox(IX0, FLOOR1_TOP, IZ0, IX1, FLOOR2_TOP - 3, IZ1);
  // Story 2 floor slab (y = 42..43)
  g.box(IX0, FLOOR2_TOP - 2, IZ0, IX1, FLOOR2_TOP - 1, IZ1, pal.plank(MID, FLOOR2_TOP - 1, MID_Z));
  // Hollow Story 2 interior (y = 44..83)
  g.clearBox(IX0, FLOOR2_TOP, IZ0, IX1, PLATE - 1, IZ1);

  // Corner limestone quoins & belt cornice (strictly below FLOOR2_TOP)
  for (const [cx, cz] of [[A - 2, C - 2], [B - 2, C - 2], [A - 2, D - 2], [B - 2, D - 2]]) {
    g.box(cx, 0, cz, cx + 4, PLATE + 1, cz + 4, pal.quoin(cx, 20, cz));
  }
  g.box(A - 1, FLOOR2_TOP - 3, C - 1, B + 1, FLOOR2_TOP - 1, D + 1, pal.quoin(MID, FLOOR2_TOP - 2, D));
  g.clearBox(IX0, FLOOR2_TOP - 3, IZ0, IX1, FLOOR2_TOP - 3, IZ1);
  g.box(IX0, FLOOR2_TOP - 2, IZ0, IX1, FLOOR2_TOP - 1, IZ1, pal.plank(MID, FLOOR2_TOP - 1, MID_Z));
  g.box(A - 2, PLATE - 2, C - 2, B + 2, PLATE, D + 2, pal.quoin(MID, PLATE - 1, D));
  g.clearBox(IX0, PLATE - 2, IZ0, IX1, PLATE - 1, IZ1);

  // 3. Walkable Continuous Stone Staircase along North Interior Wall (West-to-East)
  // 42 steps (rise = 0.08m, tread = 0.16m), clear width = 16 cells (1.28m: z = IZ0..IZ0+15)
  // Lower landing x = 42..51 (0.80m+), steps x = 52..135, upper landing x = 136..152 (1.36m)
  const SZ0 = IZ0; // 36
  const SZ1 = IZ0 + 15; // 51
  const STAIR_START_X = 52;
  const STEPS = 42;
  // Carve stairwell opening strictly over [SZ0..SZ1], x = 52..133 (Step 41 at x = 134..135 meets 2F slab flush!)
  g.clearBox(STAIR_START_X - 4, FLOOR2_TOP - 4, SZ0, STAIR_START_X + (STEPS - 1) * 2 - 1, FLOOR2_TOP + 34, SZ1);
  for (let s = 0; s < STEPS; s += 1) {
    const topY = FLOOR1_TOP + s; // Step 0 top = 2 (surf y=3), Step 41 top = 43 (surf y=44 = FLOOR2_TOP)
    const x0 = STAIR_START_X + s * 2;
    const x1 = x0 + 1;
    g.box(x0, 0, SZ0, x1, topY, SZ1, pal.limestone(x0, topY, SZ0));
    g.box(x0, topY, SZ0, x1, topY, SZ1, pal.quoin(x0, topY, SZ0));
  }
  // 2F oak stairwell safety balustrade seated solidly on 2F slab at z = SZ1 + 1 .. SZ1 + 2
  g.box(STAIR_START_X - 2, FLOOR2_TOP, SZ1 + 1, STAIR_START_X + (STEPS - 1) * 2, FLOOR2_TOP + 9, SZ1 + 2, pal.oak(96, FLOOR2_TOP + 4, SZ1 + 1));
  g.box(STAIR_START_X - 2, FLOOR2_TOP + 10, SZ1 + 1, STAIR_START_X + (STEPS - 1) * 2, FLOOR2_TOP + 10, SZ1 + 2, pal.bronze(96, FLOOR2_TOP + 10, SZ1 + 1));

  // 4. South Stone-Columned Front Portico & 2F Viewing Balcony (100% Grounded Support Contact)
  const PX0 = MID - 26; // 71
  const PX1 = MID + 26; // 123
  const PZ1 = D + 20; // 140
  // Grounded portico flagstone terrace (y = 0..1)
  g.box(PX0 - 2, 0, D + 1, PX1 + 2, 1, PZ1 + 2, pal.plinth(MID, 0, D + 10));
  // 4 grounded limestone portico columns rising continuously from y = 0 to 2F balcony slab (y = 42..43)
  for (const cx of [PX0 + 2, MID - 14, MID + 14, PX1 - 2]) {
    g.box(cx - 2, 0, PZ1 - 2, cx + 2, 5, PZ1 + 1, pal.quoin(cx, 2, PZ1));
    g.box(cx - 1, 6, PZ1 - 1, cx + 1, FLOOR2_TOP - 3, PZ1, pal.limestone(cx, 22, PZ1));
    g.box(cx - 2, FLOOR2_TOP - 5, PZ1 - 2, cx + 2, FLOOR2_TOP - 3, PZ1 + 1, pal.quoin(cx, FLOOR2_TOP - 4, PZ1));
  }
  // Carved timber-and-stone portico lintel beam & 2F balcony slab (y = 42..43) bonded to South wall & all 4 columns
  g.box(PX0, FLOOR2_TOP - 3, D + 1, PX1, FLOOR2_TOP - 1, PZ1 + 1, pal.quoin(MID, FLOOR2_TOP - 2, PZ1));
  g.box(PX0 + 1, FLOOR2_TOP - 2, D + 1, PX1 - 1, FLOOR2_TOP - 1, PZ1, pal.plank(MID, FLOOR2_TOP - 1, D + 10));
  // 2F Balcony carved balustrade (seated solidly on balcony perimeter)
  g.box(PX0, FLOOR2_TOP, PZ1, PX1, FLOOR2_TOP + 9, PZ1 + 1, pal.oak(MID, FLOOR2_TOP + 4, PZ1));
  g.box(PX0, FLOOR2_TOP, D + 1, PX0 + 1, FLOOR2_TOP + 9, PZ1, pal.oak(PX0, FLOOR2_TOP + 4, D + 10));
  g.box(PX1 - 1, FLOOR2_TOP, D + 1, PX1, FLOOR2_TOP + 9, PZ1, pal.oak(PX1, FLOOR2_TOP + 4, D + 10));
  g.box(PX0, FLOOR2_TOP + 10, PZ1, PX1, FLOOR2_TOP + 10, PZ1 + 1, pal.quoin(MID, FLOOR2_TOP + 10, PZ1));
  g.box(PX0, FLOOR2_TOP + 10, D + 1, PX0 + 1, FLOOR2_TOP + 10, PZ1, pal.quoin(PX0, FLOOR2_TOP + 10, D + 10));
  g.box(PX1 - 1, FLOOR2_TOP + 10, D + 1, PX1, FLOOR2_TOP + 10, PZ1, pal.quoin(PX1, FLOOR2_TOP + 10, D + 10));

  // Main South Portico Doorway (2.08m x 2.72m clear opening) + 2F Balcony Doorway
  const dx0 = MID - Math.floor(DOOR_W_CELLS / 2); // 84
  const dx1 = MID + Math.floor(DOOR_W_CELLS / 2) - 1; // 109
  g.clearBox(dx0, FLOOR1_TOP, D - 5, dx1, FLOOR1_TOP + DOOR_H_CELLS - 1, D + 5);
  g.box(dx0 - 2, FLOOR1_TOP + DOOR_H_CELLS, D, dx1 + 2, FLOOR1_TOP + DOOR_H_CELLS + 2, D + 2, pal.oak(MID, FLOOR1_TOP + DOOR_H_CELLS + 1, D + 1));
  // 2F balcony access doorway (1.44m x 2.40m clear opening)
  g.clearBox(MID - 9, FLOOR2_TOP, D - 5, MID + 8, FLOOR2_TOP + 29, D + 5);

  // Flanking South Purple-and-White Striped Vineyard Awnings with Solid Iron Struts
  const buildAwningSouth = (x0, x1) => {
    const baseY = FLOOR1_TOP + 34;
    for (let s = 0; s < 9; s += 1) {
      const az = D + s + 1;
      const ay = baseY - Math.floor(s * 0.6);
      for (let ax = x0; ax <= x1; ax += 1) {
        const stripe = Math.floor((ax - x0) / 3) % 2 === 0 ? 0x6a2c6e : 0xf0e8da;
        g.box(ax, ay, az, ax, ay + 1, az, stripe);
      }
    }
    for (const sx of [x0 + 1, x1 - 1]) {
      for (let s = 1; s <= 8; s += 1) {
        const az = D + s;
        const ay = baseY - 9 + Math.floor(s * 0.5);
        g.box(sx, ay, az, sx, ay + 1, az, pal.iron(sx, ay, az));
      }
      g.box(sx, baseY - 6, D + 8, sx, baseY - 4, D + 8, pal.iron(sx, baseY - 5, D + 8));
    }
  };
  buildAwningSouth(A + 4, PX0 - 4);
  buildAwningSouth(PX1 + 4, B - 4);

  // 5. West Attached Timber Grape-Arbor Pergola Veranda (100% Grounded Posts + Connected Vines)
  const VX0 = 12;
  const VZ0 = C + 10;
  const VZ1 = D - 6;
  // Grounded stone terrace (y = 0..1)
  g.box(VX0 - 2, 0, VZ0 - 2, A - 1, 1, VZ1 + 2, pal.plinth(24, 0, MID_Z));
  // 4 grounded oak pergola posts along x = VX0 + 1 rising from y = 0..40
  const postZs = [VZ0 + 2, VZ0 + 26, VZ1 - 26, VZ1 - 2];
  for (const pz of postZs) {
    g.box(VX0, 0, pz - 1, VX0 + 2, 4, pz + 1, pal.quoin(VX0, 2, pz));
    g.box(VX0, 5, pz - 1, VX0 + 2, 40, pz + 1, pal.oak(VX0, 20, pz));
  }
  // Longitudinal pergola beam + transverse rafters bonded directly into West manor wall (x = A)
  g.box(VX0, 39, VZ0, VX0 + 2, 41, VZ1, pal.oak(VX0, 40, MID_Z));
  for (let rz = VZ0 + 2; rz <= VZ1 - 2; rz += 8) {
    g.box(VX0, 41, rz, A + 1, 42, rz + 1, pal.oak(24, 41, rz));
  }
  // Climbing grapevine foliage & purple grape clusters physically touching rafters & posts (zero detached cells!)
  for (let rz = VZ0 + 2; rz <= VZ1 - 2; rz += 8) {
    g.box(VX0 + 2, 43, rz - 1, A - 2, 44, rz + 2, pal.vine(24, 43, rz));
    // Hanging grape clusters directly attached under rafters (y = 39..41)
    g.box(VX0 + 8, 39, rz, VX0 + 10, 41, rz + 1, 0x5d2763);
    g.box(A - 10, 39, rz, A - 8, 41, rz + 1, 0x5d2763);
  }
  // Climbing vine stem hugging the West wall up to 2F windowsill
  g.box(A - 1, 2, MID_Z - 6, A - 1, 46, MID_Z - 4, pal.vine(A - 1, 24, MID_Z - 5));

  // 6. North Projecting Stone-Arched Wine Cellar Portal & Barrel Ramp (100% Grounded)
  const CX0 = MID - 15; // 82
  const CX1 = MID + 15; // 112
  const CZ0 = 12; // Projects 20 cells north of C (32)
  // Grounded cellar bulkhead masonry & barrel-vaulted stone roof
  g.box(CX0 - 2, 0, CZ0 - 2, CX1 + 2, 1, C - 1, pal.plinth(MID, 0, 22));
  g.box(CX0, 2, CZ0, CX1, FLOOR1_TOP + CELLAR_DOOR_H_CELLS + 4, C, pal.limestone(MID, 18, 22));
  // Vaulted stone cap stepping inward
  for (let s = 0; s < 6; s += 1) {
    const vy = FLOOR1_TOP + CELLAR_DOOR_H_CELLS + 5 + s;
    g.box(CX0 + s * 2, vy, CZ0, CX1 - s * 2, vy, C, pal.quoin(MID, vy, 22));
  }
  // Carve unobstructed wine cellar passage through bulkhead & North manor wall
  const cdx0 = MID - Math.floor(CELLAR_DOOR_W_CELLS / 2); // 86
  const cdx1 = MID + Math.floor(CELLAR_DOOR_W_CELLS / 2) - 1; // 107
  g.clearBox(cdx0, FLOOR1_TOP, CZ0 - 2, cdx1, FLOOR1_TOP + CELLAR_DOOR_H_CELLS - 1, C + 5);

  // Kinetic Submesh 1: Iron-Banded Oak Wine Cellar Door Leaf (`vineyard_manor_cellar_door`)
  // Parked open flush against East cellar portal jamb so passage stays 100% clear
  g.box(cdx1, FLOOR1_TOP, CZ0 + 1, cdx1, FLOOR1_TOP + CELLAR_DOOR_H_CELLS - 2, CZ0 + 3, pal.oak(cdx1, 16, CZ0 + 2), CELLAR_DOOR_NODE);
  g.box(cdx1, FLOOR1_TOP + 6, CZ0 + 1, cdx1, FLOOR1_TOP + 7, CZ0 + 3, pal.iron(cdx1, 8, CZ0 + 2), CELLAR_DOOR_NODE);
  g.box(cdx1, FLOOR1_TOP + 22, CZ0 + 1, cdx1, FLOOR1_TOP + 23, CZ0 + 3, pal.iron(cdx1, 24, CZ0 + 2), CELLAR_DOOR_NODE);

  // 7. East Projecting Stone Hearth Chimney with True Continuous Hollow Flue (Grounded Y = 0..140)
  const CHZ0 = MID_Z - 9;
  const CHZ1 = MID_Z + 9;
  g.box(B + 1, 0, CHZ0, B + 12, 48, CHZ1, pal.limestone(B + 6, 24, MID_Z));
  g.box(B + 1, 49, CHZ0 + 2, B + 10, 96, CHZ1 - 2, pal.limestone(B + 5, 72, MID_Z));
  g.box(B + 1, 97, CHZ0 + 4, B + 9, 138, CHZ1 - 4, pal.quoin(B + 5, 116, MID_Z));
  g.box(B, 136, CHZ0 + 3, B + 10, 138, CHZ1 - 3, pal.quoin(B + 5, 137, MID_Z));
  // Terracotta chimney pot rim
  g.box(B + 2, 139, CHZ0 + 5, B + 8, 141, CHZ1 - 5, pal.terracotta(B + 5, 140, MID_Z));
  // True continuous hollow chimney flue (zero static fire/smoke)
  g.clearBox(B + 4, 8, MID_Z - 2, B + 6, 142, MID_Z + 2);

  // 8. Terracotta Pitched Gable Roof + 2 South Dormer Windows + Ridge Cresting
  const roofPeak = PLATE + 38; // y = 122
  const halfDepth = Math.floor((D - C) / 2); // 44
  for (let step = 0; step <= 38; step += 1) {
    const ry = PLATE + step;
    const inset = Math.floor((step / 38) * (halfDepth - 3));
    const rz0 = C - 3 + inset;
    const rz1 = D + 3 - inset;
    // Terracotta roof slopes (East-West ridge)
    g.box(A - 3, ry, rz0, B + 3, ry, rz0 + 3, pal.terracotta(MID, ry, rz0));
    g.box(A - 3, ry, rz1 - 3, B + 3, ry, rz1, pal.terracotta(MID, ry, rz1));
    // Solid limestone gable triangles on West (x = A..A+2) & East (x = B-2..B)
    if (rz0 + 4 <= rz1 - 4) {
      g.box(A, ry, rz0 + 4, A + 2, ry, rz1 - 4, pal.limestone(A, ry, MID_Z));
      g.box(B - 2, ry, rz0 + 4, B, ry, rz1 - 4, pal.limestone(B, ry, MID_Z));
    }
  }
  // Copper-trimmed terracotta ridge beam
  g.box(A - 3, roofPeak, MID_Z - 4, B + 3, roofPeak + 2, MID_Z + 4, pal.terracotta(MID, roofPeak, MID_Z));
  g.box(A - 2, roofPeak + 3, MID_Z - 1, B + 2, roofPeak + 3, MID_Z + 1, pal.bronze(MID, roofPeak + 3, MID_Z));

  // 9. Through-Wall Recessed Windows (`rotation: [rx, ry, rz]`, numeric `tint`, zero `axis`)
  const carveWindowNS = (cx, wy0, wCells, hCells, zWall, isSouth) => {
    const hw = Math.floor(wCells / 2);
    const x0 = cx - hw;
    const x1 = cx + hw - 1;
    const y1 = wy0 + hCells - 1;
    g.box(x0 - 1, wy0 - 2, isSouth ? zWall : zWall - 2, x1 + 1, wy0 - 1, isSouth ? zWall + 2 : zWall, pal.quoin(cx, wy0, zWall));
    g.box(x0 - 1, y1 + 1, isSouth ? zWall : zWall - 2, x1 + 1, y1 + 2, isSouth ? zWall + 2 : zWall, pal.oak(cx, y1 + 1, zWall));
    g.clearBox(x0, wy0, zWall - 3, x1, y1, zWall + 3);
    const glassZ = isSouth ? zWall - 0.5 : zWall + 1.5;
    glassPanes.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY(wy0 + hCells * 0.5), toLocalZ(glassZ)]),
        size: Object.freeze([+(wCells * VS).toFixed(4), +(hCells * VS).toFixed(4)]),
        rotation: Object.freeze([0, 0, 0]),
        tint: 0xc8e4f0,
        opacity: 0.35,
      })
    );
  };

  const carveWindowEW = (cz, wy0, wCells, hCells, xWall, isEast) => {
    const hw = Math.floor(wCells / 2);
    const z0 = cz - hw;
    const z1 = cz + hw - 1;
    const y1 = wy0 + hCells - 1;
    g.box(isEast ? xWall : xWall - 2, wy0 - 2, z0 - 1, isEast ? xWall + 2 : xWall, wy0 - 1, z1 + 1, pal.quoin(xWall, wy0, cz));
    g.box(isEast ? xWall : xWall - 2, y1 + 1, z0 - 1, isEast ? xWall + 2 : xWall, y1 + 2, z1 + 1, pal.oak(xWall, y1 + 1, cz));
    g.clearBox(xWall - 3, wy0, z0, xWall + 3, y1, z1);
    const glassX = isEast ? xWall - 0.5 : xWall + 1.5;
    glassPanes.push(
      Object.freeze({
        position: Object.freeze([toLocalX(glassX), toLocalY(wy0 + hCells * 0.5), toLocalZ(cz)]),
        size: Object.freeze([+(wCells * VS).toFixed(4), +(hCells * VS).toFixed(4)]),
        rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
        tint: 0xc8e4f0,
        opacity: 0.35,
      })
    );
  };

  // South windows (1F flanking portico + 2F across facade)
  for (const wx of [A + 16, B - 16]) {
    carveWindowNS(wx, FLOOR1_TOP + 12, 10, 16, D, true);
  }
  for (const wx of [A + 16, MID - 20, MID + 20, B - 16]) {
    carveWindowNS(wx, FLOOR2_TOP + 10, 10, 18, D, true);
  }
  // North windows (1F flanking cellar bulkhead + 2F across facade)
  for (const wx of [A + 16, B - 16]) {
    carveWindowNS(wx, FLOOR1_TOP + 12, 10, 16, C, false);
  }
  for (const wx of [A + 16, MID - 22, MID + 22, B - 16]) {
    carveWindowNS(wx, FLOOR2_TOP + 10, 10, 18, C, false);
  }
  // West windows (1F under grape arbor + 2F overlooking vineyard)
  for (const wz of [C + 24, D - 24]) {
    carveWindowEW(wz, FLOOR1_TOP + 12, 10, 16, A, false);
    carveWindowEW(wz, FLOOR2_TOP + 10, 10, 18, A, false);
  }
  // East windows (flanking stone hearth chimney on 1F & 2F)
  for (const wz of [C + 18, D - 18]) {
    carveWindowEW(wz, FLOOR1_TOP + 12, 10, 16, B, true);
    carveWindowEW(wz, FLOOR2_TOP + 10, 10, 18, B, true);
  }

  // Vintage bronze plaque on South wall west of portico door
  g.box(MID - 23, FLOOR1_TOP + 14, D + 1, MID - 17, FLOOR1_TOP + 22, D + 2, pal.bronze(MID - 20, 18, D + 2));

  // 10. Real Voxel Iron Banner Crossbars Supporting All 4 `clothParts` (Bonded to Portico & Walls)
  for (const bx of [PX0 + 2, PX1 - 2]) {
    g.box(bx - 5, FLOOR2_TOP + 32, D + 4, bx + 5, FLOOR2_TOP + 33, D + 5, pal.iron(bx, FLOOR2_TOP + 32, D + 4));
    g.box(bx - 4, FLOOR2_TOP + 32, D, bx - 4, FLOOR2_TOP + 33, D + 4, pal.iron(bx - 4, FLOOR2_TOP + 32, D + 2));
    g.box(bx + 4, FLOOR2_TOP + 32, D, bx + 4, FLOOR2_TOP + 33, D + 4, pal.iron(bx + 4, FLOOR2_TOP + 32, D + 2));
  }
  for (const bz of [C + 24, D - 24]) {
    g.box(VX0 - 3, 39, bz - 5, VX0 - 2, 40, bz + 5, pal.iron(VX0 - 2, 39, bz));
    g.box(VX0 - 2, 39, bz - 4, VX0, 40, bz - 4, pal.iron(VX0 - 1, 39, bz - 4));
    g.box(VX0 - 2, 39, bz + 4, VX0, 40, bz + 4, pal.iron(VX0 - 1, 39, bz + 4));
  }

  // 11. Kinetic Submeshes 2 & 3 (100% bonded to static brackets/masts -> zero detached cells)
  // Kinetic 2: Swinging Grape-Cluster Estate Signboard (`vineyard_manor_estate_sign`) on South portico east column
  const sgx = PX1 - 2;
  const sgy = FLOOR1_TOP + 32;
  // Static iron arm extending from portico east lintel/column (z = PZ1) to z = PZ1 + 6
  g.box(sgx - 1, sgy, PZ1, sgx + 1, sgy + 1, PZ1 + 6, pal.iron(sgx, sgy, PZ1 + 3));
  g.box(sgx - 1, sgy - 3, PZ1, sgx + 1, sgy, PZ1 + 2, pal.iron(sgx, sgy - 1, PZ1 + 1));
  // Movable signboard hanging from iron arm (touches sgy -> zero detached cells)
  g.box(sgx, sgy - 2, PZ1 + 2, sgx, sgy, PZ1 + 2, pal.iron(sgx, sgy - 1, PZ1 + 2), SIGN_NODE);
  g.box(sgx, sgy - 2, PZ1 + 5, sgx, sgy, PZ1 + 5, pal.iron(sgx, sgy - 1, PZ1 + 5), SIGN_NODE);
  g.box(sgx - 1, sgy - 9, PZ1 + 1, sgx + 1, sgy - 3, PZ1 + 6, pal.oak(sgx, sgy - 6, PZ1 + 3), SIGN_NODE);
  g.box(sgx - 1, sgy - 7, PZ1 + 2, sgx + 1, sgy - 5, PZ1 + 5, 0x6a2c6e, SIGN_NODE);

  // Kinetic 3: Gilded Grapevine Ridge Weathervane (`vineyard_manor_ridge_vane`) atop roof ridge
  // Static mast rising from ridge (y = roofPeak + 3 .. roofPeak + 6)
  g.box(MID, roofPeak + 2, MID_Z, MID, roofPeak + 6, MID_Z, pal.iron(MID, roofPeak + 4, MID_Z));
  // Movable gilded arrow vane seated on mast (touches roofPeak + 6 -> zero detached cells)
  g.box(MID, roofPeak + 6, MID_Z, MID, roofPeak + 10, MID_Z, pal.bronze(MID, roofPeak + 8, MID_Z), VANE_NODE);
  g.box(MID - 5, roofPeak + 8, MID_Z, MID + 5, roofPeak + 9, MID_Z, pal.bronze(MID, roofPeak + 8, MID_Z), VANE_NODE);
  g.box(MID + 4, roofPeak + 7, MID_Z, MID + 6, roofPeak + 10, MID_Z, pal.bronze(MID + 5, roofPeak + 8, MID_Z), VANE_NODE);
}

function alignBuffersGroundZero(handle) {
  const bufs = handle?.object3D?.buffers || [];
  let minY = Infinity;
  for (const b of bufs) {
    const pos = b?.positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    for (const b of bufs) {
      const pos = b?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += shift;
      }
    }
  }
  if (handle?.bounds?.min) handle.bounds.min.y = 0;
  if (handle?.object3D?.bounds?.min) handle.object3D.bounds.min.y = 0;
  handle.groundOffsetY = 0;
}

function bindNamedKineticNodes(handle) {
  const obj = handle?.object3D;
  if (!obj) return;
  const targets = new Set([CELLAR_DOOR_NODE, SIGN_NODE, VANE_NODE]);
  if (Array.isArray(obj.buffers)) {
    for (let i = 0; i < obj.buffers.length; i += 1) {
      const buf = obj.buffers[i];
      if (buf && targets.has(buf.materialKey)) {
        buf.name = buf.materialKey;
        if (obj.children?.[i]) {
          obj.children[i].name = buf.materialKey;
        }
      }
    }
  }
  if (typeof obj.getObjectByName !== 'function') {
    obj.getObjectByName = function getObjectByName(name) {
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
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const pal = {
    limestone: makeStone(0xd0c6b3, 0xe4dccb),
    plinth: makeStone(0x6c6862, 0x827d75),
    quoin: makeStone(0xb8ac96, 0xccc1ac),
    oak: makeTimber(0x634129),
    plank: makeTimber(0x886240),
    terracotta: makeTile(0xb25438),
    iron: makeMetal(0x3a3f46),
    bronze: makeMetal(0xc48a3a),
    vine: makeTimber(0x3f6e34),
  };

  const glassPanes = [];
  buildManor(g, pal, glassPanes);

  // 4 Vineyard Heraldic Banners hung directly beneath their real voxel iron crossbars
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(MID - 24), toLocalY(FLOOR2_TOP + 20), toLocalZ(D + 4.5)]),
      size: Object.freeze([0.8, 1.92]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x6a2c6e,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID + 24), toLocalY(FLOOR2_TOP + 20), toLocalZ(D + 4.5)]),
      size: Object.freeze([0.8, 1.92]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x6a2c6e,
      pin: 'top',
      amplitude: 0.09,
      phase: 1.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(9.5), toLocalY(27), toLocalZ(C + 24)]),
      size: Object.freeze([0.8, 1.92]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x7c3448,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(9.5), toLocalY(27), toLocalZ(D - 24)]),
      size: Object.freeze([0.8, 1.92]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x7c3448,
      pin: 'top',
      amplitude: 0.09,
      phase: 2.3,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.82,
    metalness: 0.14,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  alignBuffersGroundZero(handle);
  bindNamedKineticNodes(handle);

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.shellSpec = Object.freeze({
    stories: 2,
    floors: 2,
    rooms: interiorMeta.rooms,
    entrances: interiorMeta.entrances,
  });
  return handle;
}
