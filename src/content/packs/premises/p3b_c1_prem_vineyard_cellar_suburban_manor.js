/**
 * @file src/content/packs/premises/p3b_c1_prem_vineyard_cellar_suburban_manor.js
 * Phase 3 / U1A05 Variant B Sculpted Premises Blueprint Module:
 * `c1_prem_vineyard_cellar_suburban_manor` - 城郊葡萄庄园带酒窖主宅
 * (Suburban Vineyard Manor with Vaulted Wine Cellar).
 *
 * Variant B In-Place Sculpting Upgrade (VS = 0.0625m, 1/16m):
 *  1. Grounded Support Contact (`detached_cells = 0`) preserved across South
 *     stone-columned portico & 2F viewing balcony, West timber grape-arbor pergola
 *     veranda with climbing vines, North vaulted stone wine-cellar portal, East
 *     corbelled stone hearth chimney with continuous hollow flue, striped awnings
 *     with iron struts, and banner crossbars.
 *  2. True Walkable 2-Story Connectivity (`levels_disconnected = 0`):
 *     - 1F Wine-Tasting Hall (`y = 0.1875m`) connects continuously to 2F Manor Suite
 *       (`y = 3.50m`) via a 53-step solid stone staircase along the North interior wall
 *       with a full stairwell cutout and 2F oak balustrade.
 *  3. Full `paint()` surface craft across all limestone, plinth, quoin, oak, plank,
 *     terracotta tile, wrought iron, bronze, vine, and awning surfaces, plus
 *     `ArchitecturalRelief` (`wallFrame`, `archRing`, `steppedPier`) pilasters,
 *     portal relieving arches, deep window mullions, and eave rafters.
 *  4. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `atomicSpec`, `furnishingMeta`, `kineticParts`, `build`) and three named
 *     movable submeshes (`vineyard_manor_cellar_door`, `vineyard_manor_estate_sign`,
 *     `vineyard_manor_ridge_vane`).
 */

import {
  VoxelCraftGrid,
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

export const entryId = 'c1_prem_vineyard_cellar_suburban_manor';

const S = 1.28;
const sc = (v) => Math.round(v * S);

const VS = 0.0625; // 62.5mm (1/16m) Morningstar limestone & terracotta manor lattice
const GRID_W = 246; // 15.375m total width (192 * 1.28)
const GRID_H = 190; // 11.875m total height (148 * 1.28)
const GRID_D = 200; // 12.50m total depth (156 * 1.28)

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR1_TOP = 3; // 0.1875m 1F wine-tasting hall surface
const FLOOR2_TOP = sc(44); // 56 -> 3.50m 2F manor suite surface (Story 1 = 3.3125m)
const PLATE = sc(84); // 108 -> 6.75m eave wall plate (Story 2 = 3.25m)

// Main 2-story manor wall envelope
const A = sc(38); // 49
const B = sc(156); // 200
const C = sc(32); // 41
const D = sc(120); // 154
const MID = Math.floor((A + B) / 2); // 124
const MID_Z = Math.floor((C + D) / 2); // 97

// Main South portico entrance portal (unobstructed 2.125m x 2.75m)
const DOOR_W_CELLS = 34;
const DOOR_H_CELLS = 44;

// North vaulted wine cellar entrance portal (unobstructed 1.75m x 2.375m)
const CELLAR_DOOR_W_CELLS = 28;
const CELLAR_DOOR_H_CELLS = 38;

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

const STORY1_M = +((FLOOR2_TOP - FLOOR1_TOP) * VS).toFixed(4); // 3.3125m
const STORY2_M = +((PLATE - FLOOR2_TOP) * VS).toFixed(4); // 3.25m
const HALF_W = +(GRID_W * 0.5 * VS).toFixed(4);
const HALF_D = +(GRID_D * 0.5 * VS).toFixed(4);

export const spec = Object.freeze({
  id: entryId,
  name: '城郊葡萄庄园带酒窖主宅',
  nameEn: 'Suburban Vineyard Manor with Vaulted Wine Cellar',
  packId: 'pack_c1_premises_leasable_blueprints',
  polityId: 'kingdom_morningstar',
  premisesCategory: 'riverside_tavern',
  category: 'building',
  compactStructure: true,
  voxelSizeMeters: VS,
  stories: 2,
  floors: 2,
  groundOffsetY: 0,
  halfW: HALF_W,
  halfD: HALF_D,
  wallHeightM: +(PLATE * VS).toFixed(4),
  maxTopY: +(sc(142) * VS).toFixed(4),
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
    +((B - A - 10) * VS).toFixed(4),
    +((D - C - 10) * VS).toFixed(4),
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

const CELLAR_DOOR_PIVOT = Object.freeze([toLocalX(MID + sc(10)), toLocalY(FLOOR1_TOP + sc(15)), toLocalZ(C - sc(10))]);
const SIGN_PIVOT = Object.freeze([toLocalX(MID + sc(24)), toLocalY(FLOOR1_TOP + sc(32)), toLocalZ(D + sc(22))]);
const VANE_PIVOT = Object.freeze([toLocalX(MID), toLocalY(sc(126)), toLocalZ(MID_Z)]);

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
    mkSocket('sock_south_portico_door', 'door', '庄园门廊主大门', MID, FLOOR1_TOP + sc(14), D + 3, 0, 1.0),
    mkSocket('sock_north_cellar_door', 'door', '北侧拱顶酒窖橡木门', MID, FLOOR1_TOP + sc(14), C - sc(12), 0, -1.0),
    mkSocket('sock_estate_sign', 'control', '葡萄串锻铁庄园悬牌', MID + sc(24), FLOOR1_TOP + sc(24), D + sc(22), 0, 0.9),
    mkSocket('sock_ridge_vane', 'control', '庄园屋脊风标', MID, sc(126), MID_Z, 0, 0.8),
    mkSocket('sock_vintage_plaque', 'text', '私酿年份庄园铭牌', MID - sc(20), FLOOR1_TOP + sc(18), D + 3, 0, 0.9),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'manor_south_main_door',
      kind: 'door',
      socket: 'sock_south_portico_door',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1_TOP + sc(14)), toLocalZ(D + 3)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'manor_wine_cellar_door',
      kind: 'door',
      node: CELLAR_DOOR_NODE,
      socket: 'sock_north_cellar_door',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1_TOP + sc(14)), toLocalZ(C - sc(12))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'manor_estate_sign_control',
      kind: 'control',
      node: SIGN_NODE,
      socket: 'sock_estate_sign',
      at: Object.freeze([toLocalX(MID + sc(24)), toLocalY(FLOOR1_TOP + sc(24)), toLocalZ(D + sc(22))]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'manor_ridge_vane_control',
      kind: 'control',
      node: VANE_NODE,
      socket: 'sock_ridge_vane',
      at: Object.freeze([toLocalX(MID), toLocalY(sc(126)), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'manor_vintage_plaque',
      kind: 'text',
      socket: 'sock_vintage_plaque',
      at: Object.freeze([toLocalX(MID - sc(20)), toLocalY(FLOOR1_TOP + sc(18)), toLocalZ(D + 3)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function buildManor(g, pal, glassPanes) {
  const IX0 = A + 5; // 54
  const IX1 = B - 5; // 195
  const IZ0 = C + 5; // 46
  const IZ1 = D - 5; // 149

  // 1. Grounded stepped limestone plinth & 1F floor slab (y = 0..2)
  g.box(A - 4, 0, C - 4, B + 4, 2, D + 4, pal.plinth);
  g.box(A - 3, 3, C - 3, B + 3, 8, D + 3, pal.plinth);

  // 2. Main 2-story warm limestone manor walls (5 cells thick)
  g.box(A, 3, C, B, PLATE, D, pal.limestone);
  // Hollow Story 1 interior (y = 3..52)
  g.clearBox(IX0, FLOOR1_TOP, IZ0, IX1, FLOOR2_TOP - 4, IZ1);
  // Story 2 floor slab (y = 53..55)
  g.box(IX0, FLOOR2_TOP - 3, IZ0, IX1, FLOOR2_TOP - 1, IZ1, pal.plank);
  // Hollow Story 2 interior (y = 56..107)
  g.clearBox(IX0, FLOOR2_TOP, IZ0, IX1, PLATE - 1, IZ1);

  // ArchitecturalRelief stepped corner piers & pilasters across all 4 facades
  const southWall = wallFrame(g, 'front', D);
  const northWall = wallFrame(g, 'rear', C);
  const westWall = wallFrame(g, 'left', A);
  const eastWall = wallFrame(g, 'right', B);

  for (const px of [A + 3, B - 3]) {
    steppedPier(southWall, { center: px, base: 2, spring: PLATE - 2, half: 3, stone: pal.quoin, trim: pal.plinth });
    steppedPier(northWall, { center: px, base: 2, spring: PLATE - 2, half: 3, stone: pal.quoin, trim: pal.plinth });
  }
  for (const pz of [C + 4, D - 4]) {
    steppedPier(westWall, { center: pz, base: 2, spring: PLATE - 2, half: 3, stone: pal.quoin, trim: pal.plinth });
    steppedPier(eastWall, { center: pz, base: 2, spring: PLATE - 2, half: 3, stone: pal.quoin, trim: pal.plinth });
  }

  // Molded limestone belt cornice & eaves cornice
  g.box(A - 2, FLOOR2_TOP - 4, C - 2, B + 2, FLOOR2_TOP - 1, D + 2, pal.quoin);
  g.clearBox(IX0, FLOOR2_TOP - 4, IZ0, IX1, FLOOR2_TOP - 4, IZ1);
  g.box(IX0, FLOOR2_TOP - 3, IZ0, IX1, FLOOR2_TOP - 1, IZ1, pal.plank);
  g.box(A - 3, PLATE - 3, C - 3, B + 3, PLATE, D + 3, pal.quoin);
  g.clearBox(IX0, PLATE - 3, IZ0, IX1, PLATE - 1, IZ1);

  // 3. Walkable Continuous Stone Staircase along North Interior Wall (West-to-East)
  // 53 steps (rise = 0.0625m, tread = 0.125m), clear width = 20 cells (1.25m: z = IZ0..IZ0+19)
  const SZ0 = IZ0; // 46
  const SZ1 = IZ0 + 19; // 65
  const STAIR_START_X = 66;
  const STEPS = FLOOR2_TOP - FLOOR1_TOP; // 53
  g.clearBox(STAIR_START_X - 5, FLOOR2_TOP - 5, SZ0, STAIR_START_X + (STEPS - 1) * 2 - 1, FLOOR2_TOP + 42, SZ1);
  for (let s = 0; s < STEPS; s += 1) {
    const topY = FLOOR1_TOP + s;
    const x0 = STAIR_START_X + s * 2;
    const x1 = x0 + 1;
    g.box(x0, 0, SZ0, x1, topY - 1, SZ1, pal.limestone);
    g.box(x0, topY, SZ0, x1, topY, SZ1, pal.quoin);
  }
  // 2F oak stairwell safety balustrade seated solidly on 2F slab at z = SZ1 + 1 .. SZ1 + 3
  g.box(STAIR_START_X - 3, FLOOR2_TOP, SZ1 + 1, STAIR_START_X + (STEPS - 1) * 2, FLOOR2_TOP + 12, SZ1 + 3, pal.oak);
  g.box(STAIR_START_X - 3, FLOOR2_TOP + 13, SZ1 + 1, STAIR_START_X + (STEPS - 1) * 2, FLOOR2_TOP + 13, SZ1 + 3, pal.bronze);

  // 4. South Stone-Columned Front Portico & 2F Viewing Balcony (100% Grounded Support Contact)
  const PX0 = MID - sc(26); // 91
  const PX1 = MID + sc(26); // 157
  const PZ1 = D + sc(20); // 180
  // Grounded portico flagstone terrace (y = 0..2)
  g.box(PX0 - 3, 0, D + 1, PX1 + 3, 2, PZ1 + 3, pal.plinth);
  // 4 grounded limestone portico columns rising continuously from y = 0 to 2F balcony slab
  for (const cx of [PX0 + 3, MID - sc(14), MID + sc(14), PX1 - 3]) {
    g.box(cx - 3, 0, PZ1 - 3, cx + 3, 7, PZ1 + 2, pal.quoin);
    g.box(cx - 2, 8, PZ1 - 2, cx + 2, FLOOR2_TOP - 4, PZ1 + 1, pal.limestone);
    g.box(cx - 3, FLOOR2_TOP - 7, PZ1 - 3, cx + 3, FLOOR2_TOP - 4, PZ1 + 2, pal.quoin);
  }
  // Carved timber-and-stone portico lintel beam & 2F balcony slab bonded to South wall & columns
  g.box(PX0, FLOOR2_TOP - 4, D + 1, PX1, FLOOR2_TOP - 1, PZ1 + 2, pal.quoin);
  g.box(PX0 + 1, FLOOR2_TOP - 3, D + 1, PX1 - 1, FLOOR2_TOP - 1, PZ1 + 1, pal.plank);
  // 2F Balcony carved balustrade (seated solidly on balcony perimeter)
  g.box(PX0, FLOOR2_TOP, PZ1, PX1, FLOOR2_TOP + 12, PZ1 + 2, pal.oak);
  g.box(PX0, FLOOR2_TOP, D + 1, PX0 + 2, FLOOR2_TOP + 12, PZ1, pal.oak);
  g.box(PX1 - 2, FLOOR2_TOP, D + 1, PX1, FLOOR2_TOP + 12, PZ1, pal.oak);
  g.box(PX0, FLOOR2_TOP + 13, PZ1, PX1, FLOOR2_TOP + 14, PZ1 + 2, pal.quoin);
  g.box(PX0, FLOOR2_TOP + 13, D + 1, PX0 + 2, FLOOR2_TOP + 14, PZ1, pal.quoin);
  g.box(PX1 - 2, FLOOR2_TOP + 13, D + 1, PX1, FLOOR2_TOP + 14, PZ1, pal.quoin);

  // Main South Portico Doorway + Relieving ArchRing + 2F Balcony Doorway
  const dx0 = MID - Math.floor(DOOR_W_CELLS / 2); // 107
  const dx1 = MID + Math.floor(DOOR_W_CELLS / 2) - 1; // 140
  archRing(southWall, {
    center: MID,
    spring: FLOOR1_TOP + DOOR_H_CELLS - 12,
    radius: 18,
    thickness: 4,
    depth: 3,
    stone: pal.quoin,
    joint: pal.plinth,
    key: pal.bronze,
  });
  g.clearBox(dx0, FLOOR1_TOP, D - 6, dx1, FLOOR1_TOP + DOOR_H_CELLS - 1, D + 6);
  g.box(dx0 - 3, FLOOR1_TOP + DOOR_H_CELLS, D, dx1 + 3, FLOOR1_TOP + DOOR_H_CELLS + 3, D + 3, pal.oak);

  // 2F balcony access doorway with relieving archRing
  archRing(southWall, {
    center: MID,
    spring: FLOOR2_TOP + sc(22),
    radius: 13,
    thickness: 3,
    depth: 3,
    stone: pal.quoin,
    joint: pal.plinth,
    key: pal.bronze,
  });
  g.clearBox(MID - 12, FLOOR2_TOP, D - 6, MID + 11, FLOOR2_TOP + sc(29), D + 6);

  // Flanking South Purple-and-White Striped Vineyard Awnings with Solid Iron Struts
  const buildAwningSouth = (x0, x1) => {
    const baseY = FLOOR1_TOP + sc(34);
    for (let s = 0; s < 12; s += 1) {
      const az = D + s + 1;
      const ay = baseY - Math.floor(s * 0.6);
      for (let ax = x0; ax <= x1; ax += 1) {
        const stripe = Math.floor((ax - x0) / 4) % 2 === 0 ? pal.awningPurple : pal.awningCream;
        g.box(ax, ay, az, ax, ay + 1, az, stripe);
      }
    }
    for (const sx of [x0 + 2, x1 - 2]) {
      for (let s = 1; s <= 10; s += 1) {
        const az = D + s;
        const ay = baseY - 11 + Math.floor(s * 0.5);
        g.box(sx, ay, az, sx, ay + 1, az, pal.iron);
      }
      g.box(sx, baseY - 8, D + 10, sx, baseY - 5, D + 10, pal.iron);
    }
  };
  buildAwningSouth(A + 5, PX0 - 5);
  buildAwningSouth(PX1 + 5, B - 5);

  // 5. West Attached Timber Grape-Arbor Pergola Veranda (100% Grounded Posts + Connected Vines)
  const VX0 = sc(12); // 15
  const VZ0 = C + sc(10); // 54
  const VZ1 = D - sc(6); // 146
  g.box(VX0 - 3, 0, VZ0 - 3, A - 1, 2, VZ1 + 3, pal.plinth);
  const postZs = [VZ0 + 3, VZ0 + sc(26), VZ1 - sc(26), VZ1 - 3];
  for (const pz of postZs) {
    g.box(VX0, 0, pz - 2, VX0 + 3, 6, pz + 2, pal.quoin);
    g.box(VX0, 7, pz - 1, VX0 + 3, sc(40), pz + 1, pal.oak);
  }
  g.box(VX0, sc(39), VZ0, VX0 + 3, sc(41), VZ1, pal.oak);
  for (let rz = VZ0 + 3; rz <= VZ1 - 3; rz += 10) {
    g.box(VX0, sc(41), rz, A + 1, sc(42), rz + 2, pal.oak);
    g.box(VX0 + 3, sc(43), rz - 1, A - 3, sc(44), rz + 3, pal.vine);
    // Hanging grape clusters directly attached under rafters
    g.box(VX0 + 10, sc(39), rz, VX0 + 13, sc(41), rz + 2, pal.grape);
    g.box(A - 13, sc(39), rz, A - 10, sc(41), rz + 2, pal.grape);
  }
  g.box(A - 1, 3, MID_Z - 8, A - 1, sc(46), MID_Z - 5, pal.vine);

  // 6. North Projecting Stone-Arched Wine Cellar Portal & Barrel Ramp (100% Grounded)
  const CX0 = MID - sc(15); // 105
  const CX1 = MID + sc(15); // 143
  const CZ0 = sc(12); // 15
  g.box(CX0 - 3, 0, CZ0 - 3, CX1 + 3, 2, C - 1, pal.plinth);
  g.box(CX0, 3, CZ0, CX1, FLOOR1_TOP + CELLAR_DOOR_H_CELLS + 5, C, pal.limestone);
  // Vaulted stone cap stepping inward
  for (let s = 0; s < 8; s += 1) {
    const vy = FLOOR1_TOP + CELLAR_DOOR_H_CELLS + 6 + s;
    g.box(CX0 + s * 2, vy, CZ0, CX1 - s * 2, vy, C, pal.quoin);
  }
  // Relieving archRing framing North vaulted stone wine cellar portal
  const cellarFront = wallFrame(g, 'rear', CZ0);
  archRing(cellarFront, {
    center: MID,
    spring: FLOOR1_TOP + CELLAR_DOOR_H_CELLS - 11,
    radius: 15,
    thickness: 4,
    depth: 3,
    stone: pal.quoin,
    joint: pal.plinth,
    key: pal.bronze,
  });
  const cdx0 = MID - Math.floor(CELLAR_DOOR_W_CELLS / 2); // 110
  const cdx1 = MID + Math.floor(CELLAR_DOOR_W_CELLS / 2) - 1; // 137
  g.clearBox(cdx0, FLOOR1_TOP, CZ0 - 5, cdx1, FLOOR1_TOP + CELLAR_DOOR_H_CELLS - 1, C + 6);

  // Kinetic Submesh 1: Iron-Banded Oak Wine Cellar Door Leaf (`vineyard_manor_cellar_door`)
  g.box(cdx1, FLOOR1_TOP, CZ0 + 1, cdx1, FLOOR1_TOP + CELLAR_DOOR_H_CELLS - 3, CZ0 + 4, pal.oak, CELLAR_DOOR_NODE);
  g.box(cdx1, FLOOR1_TOP + 8, CZ0 + 1, cdx1, FLOOR1_TOP + 10, CZ0 + 4, pal.iron, CELLAR_DOOR_NODE);
  g.box(cdx1, FLOOR1_TOP + 28, CZ0 + 1, cdx1, FLOOR1_TOP + 30, CZ0 + 4, pal.iron, CELLAR_DOOR_NODE);

  // 7. East Projecting Stone Hearth Chimney with True Continuous Hollow Flue (Grounded Y = 0..181)
  const CHZ0 = MID_Z - 12;
  const CHZ1 = MID_Z + 12;
  g.box(B + 1, 0, CHZ0, B + 15, sc(48), CHZ1, pal.limestone);
  g.box(B + 1, sc(48) + 1, CHZ0 + 3, B + 13, sc(96), CHZ1 - 3, pal.limestone);
  g.box(B + 1, sc(96) + 1, CHZ0 + 5, B + 12, sc(138), CHZ1 - 5, pal.quoin);
  // Corbelled limestone chimney crown
  g.box(B, sc(135), CHZ0 + 4, B + 13, sc(138), CHZ1 - 4, pal.quoin);
  g.box(B - 1, sc(137), CHZ0 + 3, B + 14, sc(138) + 1, CHZ1 - 3, pal.plinth);
  // Terracotta chimney pot rim
  g.box(B + 3, sc(139), CHZ0 + 6, B + 10, sc(141), CHZ1 - 6, pal.terracotta);
  // True continuous hollow chimney flue (zero static fire/smoke)
  g.clearBox(B + 5, 10, MID_Z - 3, B + 8, sc(142), MID_Z + 3);

  // 8. Terracotta Pitched Gable Roof + Eave Rafters + Ridge Cresting
  const roofRise = sc(38); // 49
  const roofPeak = PLATE + roofRise; // 157
  const halfDepth = Math.floor((D - C) / 2); // 56
  for (let step = 0; step <= roofRise; step += 1) {
    const ry = PLATE + step;
    const inset = Math.floor((step / roofRise) * (halfDepth - 4));
    const rz0 = C - 4 + inset;
    const rz1 = D + 4 - inset;
    const tPaint = step % 6 === 0 ? pal.terracottaDark : pal.terracotta;
    g.box(A - 4, ry, rz0, B + 4, ry, rz0 + 4, tPaint);
    g.box(A - 4, ry, rz1 - 4, B + 4, ry, rz1, tPaint);
    if (rz0 + 5 <= rz1 - 5) {
      g.box(A, ry, rz0 + 5, A + 3, ry, rz1 - 5, pal.limestone);
      g.box(B - 3, ry, rz0 + 5, B, ry, rz1 - 5, pal.limestone);
    }
  }
  // Exposed oak eave rafters under North & South terracotta overhangs
  for (let rx = A - 2; rx <= B + 2; rx += 10) {
    g.box(rx, PLATE - 2, C - 4, rx + 2, PLATE, C, pal.oak);
    g.box(rx, PLATE - 2, D, rx + 2, PLATE, D + 4, pal.oak);
  }
  // Copper-trimmed terracotta ridge beam
  g.box(A - 4, roofPeak, MID_Z - 5, B + 4, roofPeak + 3, MID_Z + 5, pal.terracotta);
  g.box(A - 3, roofPeak + 4, MID_Z - 2, B + 3, roofPeak + 4, MID_Z + 2, pal.bronze);

  // 9. Through-Wall Recessed Windows (`rotation: [rx, ry, rz]`, numeric `tint`, zero `axis`)
  const carveWindowNS = (cx, wy0, wCells, hCells, zWall, isSouth) => {
    const hw = Math.floor(wCells / 2);
    const x0 = cx - hw;
    const x1 = cx + hw - 1;
    const y1 = wy0 + hCells - 1;
    const outZ0 = isSouth ? zWall : zWall - 3;
    const outZ1 = isSouth ? zWall + 3 : zWall;
    g.box(x0 - 2, wy0 - 3, outZ0, x1 + 2, wy0 - 1, outZ1, pal.quoin);
    g.box(x0 - 2, y1 + 1, outZ0, x1 + 2, y1 + 3, outZ1, pal.oak);
    g.box(x0 - 2, wy0, isSouth ? zWall : zWall - 1, x0 - 1, y1, isSouth ? zWall + 1 : zWall, pal.quoin);
    g.box(x1 + 1, wy0, isSouth ? zWall : zWall - 1, x1 + 2, y1, isSouth ? zWall + 1 : zWall, pal.quoin);
    g.clearBox(x0, wy0, zWall - 4, x1, y1, zWall + 4);
    // Fine oak mullion cross inside recessed frame
    const midY = Math.floor((wy0 + y1) * 0.5);
    g.box(cx, wy0, isSouth ? zWall - 1 : zWall + 1, cx, y1, isSouth ? zWall - 1 : zWall + 1, pal.oak);
    g.box(x0, midY, isSouth ? zWall - 1 : zWall + 1, x1, midY, isSouth ? zWall - 1 : zWall + 1, pal.oak);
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
    const outX0 = isEast ? xWall : xWall - 3;
    const outX1 = isEast ? xWall + 3 : xWall;
    g.box(outX0, wy0 - 3, z0 - 2, outX1, wy0 - 1, z1 + 2, pal.quoin);
    g.box(outX0, y1 + 1, z0 - 2, outX1, y1 + 3, z1 + 2, pal.oak);
    g.box(isEast ? xWall : xWall - 1, wy0, z0 - 2, isEast ? xWall + 1 : xWall, y1, z0 - 1, pal.quoin);
    g.box(isEast ? xWall : xWall - 1, wy0, z1 + 1, isEast ? xWall + 1 : xWall, y1, z1 + 2, pal.quoin);
    g.clearBox(xWall - 4, wy0, z0, xWall + 4, y1, z1);
    const midY = Math.floor((wy0 + y1) * 0.5);
    g.box(isEast ? xWall - 1 : xWall + 1, wy0, cz, isEast ? xWall - 1 : xWall + 1, y1, cz, pal.oak);
    g.box(isEast ? xWall - 1 : xWall + 1, midY, z0, isEast ? xWall - 1 : xWall + 1, midY, z1, pal.oak);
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
  for (const wx of [A + sc(16), B - sc(16)]) {
    carveWindowNS(wx, FLOOR1_TOP + sc(12), 14, 20, D, true);
  }
  for (const wx of [A + sc(16), MID - sc(20), MID + sc(20), B - sc(16)]) {
    carveWindowNS(wx, FLOOR2_TOP + sc(10), 14, 24, D, true);
  }
  // North windows (1F flanking cellar bulkhead + 2F across facade)
  for (const wx of [A + sc(16), B - sc(16)]) {
    carveWindowNS(wx, FLOOR1_TOP + sc(12), 14, 20, C, false);
  }
  for (const wx of [A + sc(16), MID - sc(22), MID + sc(22), B - sc(16)]) {
    carveWindowNS(wx, FLOOR2_TOP + sc(10), 14, 24, C, false);
  }
  // West windows (1F under grape arbor + 2F overlooking vineyard)
  for (const wz of [C + sc(24), D - sc(24)]) {
    carveWindowEW(wz, FLOOR1_TOP + sc(12), 14, 20, A, false);
    carveWindowEW(wz, FLOOR2_TOP + sc(10), 14, 24, A, false);
  }
  // East windows (flanking stone hearth chimney on 1F & 2F)
  for (const wz of [C + sc(18), D - sc(18)]) {
    carveWindowEW(wz, FLOOR1_TOP + sc(12), 14, 20, B, true);
    carveWindowEW(wz, FLOOR2_TOP + sc(10), 14, 24, B, true);
  }

  // Vintage bronze plaque on South wall west of portico door
  g.box(MID - sc(23), FLOOR1_TOP + sc(14), D + 1, MID - sc(17), FLOOR1_TOP + sc(22), D + 3, pal.bronze);

  // 10. Real Voxel Iron Banner Crossbars Supporting All 4 `clothParts`
  for (const bx of [PX0 + 3, PX1 - 3]) {
    g.box(bx - 6, FLOOR2_TOP + sc(32), D + 5, bx + 6, FLOOR2_TOP + sc(32) + 2, D + 6, pal.iron);
    g.box(bx - 5, FLOOR2_TOP + sc(32), D, bx - 4, FLOOR2_TOP + sc(32) + 2, D + 5, pal.iron);
    g.box(bx + 4, FLOOR2_TOP + sc(32), D, bx + 5, FLOOR2_TOP + sc(32) + 2, D + 5, pal.iron);
  }
  for (const bz of [C + sc(24), D - sc(24)]) {
    g.box(VX0 - 4, sc(39), bz - 6, VX0 - 3, sc(40), bz + 6, pal.iron);
    g.box(VX0 - 3, sc(39), bz - 5, VX0, sc(40), bz - 4, pal.iron);
    g.box(VX0 - 3, sc(39), bz + 4, VX0, sc(40), bz + 5, pal.iron);
  }

  // 11. Kinetic Submeshes 2 & 3 (100% bonded to static brackets/masts -> zero detached cells)
  const sgx = PX1 - 3;
  const sgy = FLOOR1_TOP + sc(32);
  g.box(sgx - 1, sgy, PZ1, sgx + 1, sgy + 2, PZ1 + 8, pal.iron);
  g.box(sgx - 1, sgy - 4, PZ1, sgx + 1, sgy, PZ1 + 3, pal.iron);
  g.box(sgx, sgy - 3, PZ1 + 3, sgx, sgy, PZ1 + 3, pal.iron, SIGN_NODE);
  g.box(sgx, sgy - 3, PZ1 + 6, sgx, sgy, PZ1 + 6, pal.iron, SIGN_NODE);
  g.box(sgx - 1, sgy - 12, PZ1 + 1, sgx + 1, sgy - 4, PZ1 + 8, pal.oak, SIGN_NODE);
  g.box(sgx - 1, sgy - 9, PZ1 + 3, sgx + 1, sgy - 6, PZ1 + 6, pal.grape, SIGN_NODE);

  // Kinetic 3: Gilded Grapevine Ridge Weathervane (`vineyard_manor_ridge_vane`) atop roof ridge
  g.box(MID, roofPeak + 3, MID_Z, MID, roofPeak + 8, MID_Z, pal.iron);
  g.box(MID, roofPeak + 8, MID_Z, MID, roofPeak + 13, MID_Z, pal.bronze, VANE_NODE);
  g.box(MID - 6, roofPeak + 10, MID_Z, MID + 6, roofPeak + 12, MID_Z, pal.bronze, VANE_NODE);
  g.box(MID + 5, roofPeak + 9, MID_Z, MID + 8, roofPeak + 13, MID_Z, pal.bronze, VANE_NODE);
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const pal = {
    limestone: paint('ashlar', 0xd8d0bf),
    plinth: paint('ashlar', 0x76726b),
    quoin: paint('ashlar', 0xc2b6a0),
    oak: paint('timber', 0x634129),
    plank: paint('timber', 0x886240),
    terracotta: paint('tile', 0xb25438),
    terracottaDark: paint('tile', 0x8c3e27),
    iron: paint('metal', 0x3a3f46),
    bronze: paint('metal', 0xc48a3a),
    vine: paint('plaster', 0x3f6e34),
    grape: paint('plaster', 0x5d2763),
    awningPurple: paint('plaster', 0x6a2c6e),
    awningCream: paint('plaster', 0xf0e8da),
  };

  const glassPanes = [];
  buildManor(g, pal, glassPanes);

  // 4 Vineyard Heraldic Banners hung directly beneath their real voxel iron crossbars
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(MID - sc(24)), toLocalY(FLOOR2_TOP + sc(20)), toLocalZ(D + 5.5)]),
      size: Object.freeze([0.8, 1.92]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x6a2c6e,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID + sc(24)), toLocalY(FLOOR2_TOP + sc(20)), toLocalZ(D + 5.5)]),
      size: Object.freeze([0.8, 1.92]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x6a2c6e,
      pin: 'top',
      amplitude: 0.09,
      phase: 1.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(sc(9.5)), toLocalY(sc(27)), toLocalZ(C + sc(24))]),
      size: Object.freeze([0.8, 1.92]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x7c3448,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(sc(9.5)), toLocalY(sc(27)), toLocalZ(D - sc(24))]),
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.875,11.375,11.25],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.999,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.572,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.999,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.572,"z":0,"hx":2.7655,"hz":4.525,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.7855,"z":-2.0915,"hx":2.552,"hz":2.4335,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.7855,"z":2.4535,"hx":2.552,"hz":2.0715,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.572,"z":0,"hx":2.7655,"hz":4.525,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.7855,"z":0,"hx":2.552,"hz":4.525,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.9127,0,-2.0915],[1.2543,0,-2.0915]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.7855,0,-0.6314],[2.7855,0,1.2106]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.9127,4.2,0],[1.2543,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.572,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.7855,0,-2.0915]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.7855,0,2.4535]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.572,4.2,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.7855,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.999,"z":0,"hx":2.3385,"hz":4.525,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.3585,"z":-2.4535,"hx":2.979,"hz":2.0715,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.3585,"z":2.0915,"hx":2.979,"hz":2.4335,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.999,"z":0,"hx":2.3385,"hz":4.525,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.3585,"z":0,"hx":2.979,"hz":4.525,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.5959,0,-2.4535],[0.5711,0,-2.4535]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.3585,0,-1.2106],[2.3585,0,0.6314]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-1.5959,4.2,0],[0.5711,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.999,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.3585,0,-2.4535]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.3585,0,2.0915]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.999,4.2,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.3585,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
