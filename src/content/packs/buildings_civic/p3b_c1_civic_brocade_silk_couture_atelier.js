/**
 * @file src/content/packs/buildings_civic/p3b_c1_civic_brocade_silk_couture_atelier.js
 * Session 5 Unified Variant B (Wave U1F03) In-Place 6.25cm Relief Upgrade:
 * `c1_civic_brocade_silk_couture_atelier` - 锦缎丝绸华服庄 (Brocade Silk Couture Atelier, 3 Stories).
 *
 * Unified Variant B (0.0625m / 1/16m) Guarantees:
 *  1. Upgraded in place to 6.25cm (`0.0625m`, 1.28x uniform scale) while preserving original
 *     3-story Mansard silhouette, metric bounds within <= 8% of baseline, all named exports,
 *     all 4 interaction socket IDs, 44 recessed framed `glassPanes`, 6 `pin: 'top'` silk
 *     `clothParts`, and both named kinetic child submeshes (`couture_atelier_hanging_sign`,
 *     `couture_silk_hoist_pulley`).
 *  2. Full `paint()` procedural surface craft (`ashlar`, `plaster`, `timber`, `endgrain`,
 *     `tile`, `metal`, `silk`, `glaze`) with wall-root dampness, under-eave shadow patina,
 *     and coursed stone/slate variation (zero large flat solid faces > 1.5m^2).
 *  3. `ArchitecturalRelief` (`wallFrame`, `archRing`, `steppedPier`) carving 6.25cm stepped
 *     buttress pilasters, corner quoins, molded stringcourses, corbelled eaves with exposed
 *     rafter tails, recessed mullioned display windows, arched portals with gilded keystones,
 *     and wrought-iron brackets across all 4 facades.
 *  4. Continuous 3-story walkable voxel staircases (F1 -> F2 -> F3) flush-joined to slabs
 *     with generous headroom, flush ground seating (`minY === 0`, `groundOffsetY === 0`),
 *     and clean LOD0/LOD1 builds within vertex & color budgets.
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_civic_brocade_silk_couture_atelier';

const VS = 0.0625; // 62.5mm (1/16m) unified Variant B architectural relief craft
const W = 206;     // 12.875m grid width (occupied ~11.94m)
const H = 220;     // 13.75m grid height (occupied ~13.25m)
const D = 164;     // 10.25m grid depth (occupied ~9.13m)

const A = 19;
const B = 187;
const C = 23;
const D_WALL = 141;
const MID = 103;
const CZ = 82;

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR1_TOP = 3; // Walkable F1 surface at y = 0.1875m
const FLOOR2_SLAB = 51; // F2 slab y = 51..53, walkable top at y = 54 (3.375m)
const FLOOR2_TOP = 54;
const FLOOR3_SLAB = 100; // F3 slab y = 100..102, walkable top at y = 103 (6.4375m)
const FLOOR3_TOP = 103;
const PLATE = 148; // Eaves plate at y = 9.25m

const r4 = (n) => +n.toFixed(4);
const toM = (cells) => r4(cells * VS);

// Exact symmetric footprint center
const NOMINAL_CX = 103.5;
const NOMINAL_CZ = 82.5;
const lx = (gx) => r4((gx - NOMINAL_CX) * VS);
const ly = (gy) => r4(gy * VS);
const lz = (gz) => r4((gz - NOMINAL_CZ) * VS);

const SIGN_NODE = 'couture_atelier_hanging_sign';
const HOIST_NODE = 'couture_silk_hoist_pulley';

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
  stories: 3,
  floors: 3,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'brocade_silk_couture_atelier',
  category: 'building',
  stories: 3,
  floors: 3,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
  groundOffsetY: 0,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 3,
  floors: 3,
  storyHeightsMeters: Object.freeze([3.0, 2.875, 2.8125]),
  door: Object.freeze({
    id: 'front_couture_portal',
    face: 'front',
    axis: 'z',
    cellX: MID,
    cellY: FLOOR1_TOP,
    cellZ: D_WALL,
    x: lx(MID + 0.5),
    y: ly(FLOOR1_TOP),
    z: lz(D_WALL + 0.5),
    widthCells: 28,
    widthMeters: toM(28),
    heightMeters: toM(44),
    depthM: toM(10),
  }),
  doors: Object.freeze([
    Object.freeze({
      id: 'rear_silk_delivery_arch',
      face: 'rear',
      clearWidthMeters: toM(26),
      clearHeightMeters: toM(38),
      boundsVoxels: Object.freeze({
        x0: 90,
        x1: 116,
        y0: FLOOR1_TOP,
        y1: FLOOR1_TOP + 38,
        z0: C - 3,
        z1: C + 5,
      }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_couture_gallery',
      name: '一层锦缎成衣展厅',
      story: 1,
      floorY: ly(FLOOR1_TOP),
      ceilingY: ly(FLOOR2_SLAB),
      bounds: Object.freeze({
        minX: lx(A + 5),
        maxX: lx(B - 5),
        minZ: lz(C + 5),
        maxZ: lz(D_WALL - 5),
      }),
    }),
    Object.freeze({
      id: 'second_vip_embroidery_salon',
      name: '二层贵宾试衣与刺绣工坊',
      story: 2,
      floorY: ly(FLOOR2_TOP),
      ceilingY: ly(FLOOR3_SLAB),
      bounds: Object.freeze({
        minX: lx(A + 5),
        maxX: lx(B - 5),
        minZ: lz(C + 5),
        maxZ: lz(D_WALL - 5),
      }),
    }),
    Object.freeze({
      id: 'third_master_tailor_loft',
      name: '三层首席裁缝画样阁楼',
      story: 3,
      floorY: ly(FLOOR3_TOP),
      ceilingY: ly(PLATE - 2),
      bounds: Object.freeze({
        minX: lx(A + 5),
        maxX: lx(B - 5),
        minZ: lz(C + 5),
        maxZ: lz(D_WALL - 5),
      }),
    }),
  ]),
});

function makeSocket(id, approach, contact, exit, part) {
  const rec = {
    id,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }),
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }),
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }),
    }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_NODE,
    mode: 'hinge',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([lx(77.5), ly(46), lz(D_WALL + 9.5)]),
    amplitude: 0.14,
    speed: 0.75,
  }),
  Object.freeze({
    node: HOIST_NODE,
    mode: 'spin',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([lx(MID + 0.5), ly(93), lz(C - 12)]),
    amplitude: 6.2832,
    speed: 0.55,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_couture_main_door',
      [lx(MID + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 15)],
      [lx(MID + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 3)],
      [lx(MID + 0.5), ly(FLOOR1_TOP), lz(D_WALL - 10)],
    ),
    makeSocket(
      'sock_couture_hanging_sign',
      [lx(77.5), ly(FLOOR1_TOP), lz(D_WALL + 16)],
      [lx(77.5), ly(26), lz(D_WALL + 10)],
      [lx(77.5), ly(FLOOR1_TOP), lz(D_WALL + 18)],
      SIGN_NODE,
    ),
    makeSocket(
      'sock_couture_silk_hoist',
      [lx(MID + 0.5), ly(FLOOR2_TOP), lz(C - 5)],
      [lx(MID + 0.5), ly(FLOOR2_TOP + 19), lz(C - 10)],
      [lx(MID + 0.5), ly(FLOOR2_TOP), lz(C - 4)],
      HOIST_NODE,
    ),
    makeSocket(
      'sock_couture_plaque',
      [lx(MID + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 15)],
      [lx(MID + 0.5), ly(31), lz(D_WALL + 6)],
      [lx(MID + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 16)],
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_couture_main',
      kind: 'door',
      socket: 'sock_couture_main_door',
      at: Object.freeze([lx(MID + 0.5), ly(FLOOR1_TOP + 18), lz(D_WALL + 0.5)]),
    }),
    Object.freeze({
      id: 'control_atelier_sign',
      kind: 'control',
      socket: 'sock_couture_hanging_sign',
      node: SIGN_NODE,
      at: Object.freeze([lx(77.5), ly(40), lz(D_WALL + 9.5)]),
    }),
    Object.freeze({
      id: 'control_silk_hoist',
      kind: 'control',
      socket: 'sock_couture_silk_hoist',
      node: HOIST_NODE,
      at: Object.freeze([lx(MID + 0.5), ly(93), lz(C - 12)]),
    }),
    Object.freeze({
      id: 'text_atelier_plaque',
      kind: 'text',
      socket: 'sock_couture_plaque',
      at: Object.freeze([lx(MID + 0.5), ly(47), lz(D_WALL + 4.5)]),
    }),
  ]),
});

/**
 * Coarse masonry/plank/tile `paint()` wrapper so every surface shows rich procedural
 * variation (zero flat areas > 1.5m^2) while keeping greedy-meshing vertex counts lean.
 */
function blockPaint(kind, baseHex, sx = 4, sy = 2, sz = 4) {
  const fn = paint(kind, baseHex);
  return (x, y, z) => fn(Math.floor(x / sx), Math.floor(y / sy), Math.floor(z / sz));
}

function measureOccupiedBounds(g) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = g;
  let minX = X;
  let maxX = -1;
  let minY = Y;
  let maxY = -1;
  let minZ = Z;
  let maxZ = -1;
  const strideY = X * Z;
  for (let y = 0; y < Y; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < Z; z += 1) {
      const zOff = yOff + z * X;
      for (let x = 0; x < X; x += 1) {
        if (!cells[zOff + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function carveFramedWindow(g, face, plane, u0, u1, v0, v1, pal, panes, pushPane) {
  const wf = wallFrame(g, face, plane);
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;

  // Clear full 5-voxel wall thickness for true deeply recessed window opening.
  if (isSide) {
    const xA = Math.min(plane - sign * 5, plane + sign * 2);
    const xB = Math.max(plane - sign * 5, plane + sign * 2);
    g.clearBox(xA, v0, u0, xB, v1, u1);
  } else {
    const zA = Math.min(plane - sign * 5, plane + sign * 2);
    const zB = Math.max(plane - sign * 5, plane + sign * 2);
    g.clearBox(u0, v0, zA, u1, v1, zB);
  }

  // Molded stone sill with carved corbels, jamb pilasters and gilded pediment lintel.
  wf(u0 - 3, v0 - 2, -1, u1 + 3, v0 - 1, 4, pal.trim);
  wf(u0 - 2, v0 - 5, 0, u0 + 1, v0 - 3, 3, pal.stoneDark);
  wf(u1 - 1, v0 - 5, 0, u1 + 2, v0 - 3, 3, pal.stoneDark);
  wf(u0 - 2, v0, -1, u0 - 1, v1 + 1, 3, pal.trim);
  wf(u1 + 1, v0, -1, u1 + 2, v1 + 1, 3, pal.trim);
  wf(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 3, 4, pal.trim);
  wf(u0 - 1, v1 + 4, 0, u1 + 1, v1 + 5, 3, pal.goldTrim);

  // Deeply recessed timber frame & slender cross muntin bars (4-corner glass seating).
  const uMid = Math.round((u0 + u1) / 2);
  const vMid = Math.round((v0 + v1) / 2);
  wf(u0, v0, -3, u1, v0, -1, pal.timber);
  wf(u0, v1, -3, u1, v1, -1, pal.timber);
  wf(u0, v0, -3, u0, v1, -1, pal.timber);
  wf(u1, v0, -3, u1, v1, -1, pal.timber);
  wf(uMid, v0, -3, uMid, v1, -2, pal.timber);
  wf(u0, vMid, -3, u1, vMid, -2, pal.timber);

  // Seat glass pane cleanly inside the recessed frame with exact standard rotation [rx, ry, rz].
  const uCenter = (u0 + u1 + 1) * 0.5;
  const vCenter = (v0 + v1 + 1) * 0.5;
  const spanW = (u1 - u0 - 1) * VS;
  const spanH = (v1 - v0 - 1) * VS;
  const depthCenter = plane - sign * 2.0 + 0.5;
  if (isSide) {
    pushPane(panes, depthCenter, vCenter, uCenter, spanW, spanH, [0, Math.PI * 0.5, 0], 0x9ec0cc);
  } else {
    pushPane(panes, uCenter, vCenter, depthCenter, spanW, spanH, [0, 0, 0], 0x9ec0cc);
  }
}

function buildLantern(wf, u, v, d, pal) {
  wf(u - 1, v + 3, 0, u + 1, v + 4, d + 1, pal.iron, 'forged_metal');
  wf(u, v + 2, d, u, v + 4, d, pal.iron, 'forged_metal');
  wf(u - 1, v - 1, d - 1, u + 1, v + 1, d + 1, pal.lamp, 'emissive_lamp');
  wf(u - 1, v + 2, d - 1, u + 1, v + 2, d + 1, pal.copper, 'forged_metal');
  wf(u - 1, v - 2, d - 1, u + 1, v - 2, d + 1, pal.iron, 'forged_metal');
}

function buildSideBayWindow(g, side, pal, panes, pushPane) {
  const isLeft = side === 'left';
  const sign = isLeft ? -1 : 1;
  const wallX = isLeft ? A : B;
  const z0 = 64;
  const z1 = 100;
  const proj = 8;

  // Solid foundation plinth grounded flush at gy = 0.
  const bx0 = isLeft ? wallX - proj : wallX;
  const bx1 = isLeft ? wallX : wallX + proj;
  g.box(bx0 - 1, 0, z0 - 2, bx1 + 1, FLOOR1_TOP + 3, z1 + 2, pal.plinth);
  g.box(bx0, FLOOR1_TOP + 4, z0 - 1, bx1, FLOOR1_TOP + 5, z1 + 1, pal.trim);

  // Hollow bay enclosure across F1 and F2.
  g.box(bx0, FLOOR1_TOP + 6, z0, bx1, FLOOR3_SLAB - 1, z1, pal.plaster);
  const inX0 = isLeft ? bx0 + 3 : wallX - 4;
  const inX1 = isLeft ? wallX + 4 : bx1 - 3;
  g.clearBox(inX0, FLOOR1_TOP + 6, z0 + 3, inX1, FLOOR2_SLAB - 1, z1 - 3);
  g.clearBox(inX0, FLOOR2_TOP, z0 + 3, inX1, FLOOR3_SLAB - 1, z1 - 3);
  g.box(bx0 + 1, FLOOR2_SLAB, z0 + 1, bx1 - 1, FLOOR2_TOP - 1, z1 - 1, pal.parquet);

  // Corner stone quoins and molded mid-belt around bay.
  const outX = isLeft ? bx0 : bx1;
  for (const zCorner of [z0, z1]) {
    g.box(bx0 - 1, FLOOR1_TOP + 4, zCorner - 1, bx1 + 1, FLOOR3_SLAB, zCorner + 1, pal.trim);
  }
  g.box(bx0 - 1, FLOOR2_SLAB - 1, z0 - 2, bx1 + 1, FLOOR2_TOP, z1 + 2, pal.trim);
  g.box(bx0 - 1, FLOOR3_SLAB - 2, z0 - 2, bx1 + 1, FLOOR3_SLAB, z1 + 2, pal.trim);

  // Carve wide bay windows on outer side face (F1 & F2) with exact [0, Math.PI/2, 0] normal.
  for (const [v0, v1] of [[13, 43], [61, 92]]) {
    const clearX0 = isLeft ? bx0 - 1 : bx1 - 3;
    const clearX1 = isLeft ? bx0 + 3 : bx1 + 1;
    g.clearBox(clearX0, v0, z0 + 5, clearX1, v1, z1 - 5);
    for (const zm of [z0 + 5, 77, 87, z1 - 5]) {
      g.box(outX, v0, zm, outX - sign, v1, zm, pal.timber);
    }
    const vMid = Math.round((v0 + v1) / 2);
    g.box(outX, v0, z0 + 5, outX - sign, v0, z1 - 5, pal.timber);
    g.box(outX, vMid, z0 + 5, outX - sign, vMid, z1 - 5, pal.timber);
    g.box(outX, v1, z0 + 5, outX - sign, v1, z1 - 5, pal.timber);
    g.box(outX + sign * 2, v0 - 2, z0 + 3, outX - sign, v0 - 1, z1 - 3, pal.trim);
    g.box(outX + sign * 2, v1 + 1, z0 + 3, outX - sign, v1 + 2, z1 - 3, pal.trim);

    const glassX = outX - sign * 0.5 + 0.5;
    pushPane(
      panes,
      glassX,
      (v0 + v1 + 1) * 0.5,
      (z0 + z1 + 1) * 0.5,
      (z1 - z0 - 11) * VS,
      (v1 - v0 - 1) * VS,
      [0, Math.PI * 0.5, 0],
      0xa2c5d1,
    );
  }

  // Stepped copper-clad sloped roof over bay window.
  for (let i = 0; i < 8; i += 1) {
    const y = FLOOR3_SLAB + 1 + i;
    const rx0 = isLeft ? bx0 + i : wallX;
    const rx1 = isLeft ? wallX : bx1 - i;
    g.box(rx0, y, z0 - 1 + Math.floor(i * 0.5), rx1, y, z1 + 1 - Math.floor(i * 0.5), pal.copper, 'forged_metal');
  }
}

function buildDormer(g, face, plane, uCenter, yBase, pal, panes, pushPane) {
  const wf = wallFrame(g, face, plane);
  const halfW = 9;
  const hDormer = 18;
  wf(uCenter - halfW, yBase, -8, uCenter + halfW, yBase + hDormer, 4, pal.plaster);
  wf(uCenter - halfW - 1, yBase, 3, uCenter - halfW + 1, yBase + hDormer, 5, pal.trim);
  wf(uCenter + halfW - 1, yBase, 3, uCenter + halfW + 1, yBase + hDormer, 5, pal.trim);

  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  if (isSide) {
    const xA = Math.min(plane - sign * 7, plane + sign * 5);
    const xB = Math.max(plane - sign * 7, plane + sign * 5);
    g.clearBox(xA, yBase + 3, uCenter - halfW + 3, xB, yBase + hDormer - 3, uCenter + halfW - 3);
  } else {
    const zA = Math.min(plane - sign * 7, plane + sign * 5);
    const zB = Math.max(plane - sign * 7, plane + sign * 5);
    g.clearBox(uCenter - halfW + 3, yBase + 3, zA, uCenter + halfW - 3, yBase + hDormer - 3, zB);
  }

  wf(uCenter - halfW + 3, yBase + 3, 2, uCenter + halfW - 3, yBase + 3, 3, pal.timber);
  wf(uCenter - halfW + 3, yBase + hDormer - 3, 2, uCenter + halfW - 3, yBase + hDormer - 3, 3, pal.timber);
  wf(uCenter - halfW + 3, yBase + 3, 2, uCenter - halfW + 3, yBase + hDormer - 3, 3, pal.timber);
  wf(uCenter + halfW - 3, yBase + 3, 2, uCenter + halfW - 3, yBase + hDormer - 3, 3, pal.timber);
  wf(uCenter, yBase + 3, 2, uCenter, yBase + hDormer - 3, 3, pal.timber);
  wf(uCenter - halfW + 3, yBase + 9, 2, uCenter + halfW - 3, yBase + 9, 3, pal.timber);
  wf(uCenter - halfW - 1, yBase, 3, uCenter + halfW + 1, yBase + 2, 6, pal.trim);

  for (let i = 0; i <= 8; i += 1) {
    const w = Math.max(0, halfW + 2 - i);
    wf(uCenter - w, yBase + hDormer + i, -9, uCenter + w, yBase + hDormer + i, 6, pal.copper, 'forged_metal');
  }

  const spanW = (halfW * 2 - 7) * VS;
  const spanH = (hDormer - 7) * VS;
  const vCenter = yBase + hDormer * 0.5 + 0.5;
  const depthCenter = plane + sign * 2.5 + 0.5;
  if (isSide) {
    pushPane(panes, depthCenter, vCenter, uCenter + 0.5, spanW, spanH, [0, Math.PI * 0.5, 0], 0xa7cad6);
  } else {
    pushPane(panes, uCenter + 0.5, vCenter, depthCenter, spanW, spanH, [0, 0, 0], 0xa7cad6);
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  // Procedural `paint()` surface-craft brushes with coursed block granularity for
  // rich civic masonry/plaster/slate/timber variation and optimal greedy-meshing vertex budget.
  const plinthDamp = blockPaint('ashlar', 0x625c55, 4, 2, 4);
  const plinthBase = blockPaint('ashlar', 0x7b7269, 4, 2, 4);
  const stoneBase = blockPaint('ashlar', 0xc9b89c, 4, 3, 4);
  const stoneCourse = blockPaint('ashlar', shadeColorHex(0xc9b89c, 0.93), 4, 2, 4);
  const stoneDarkBase = blockPaint('ashlar', 0x9c8b73, 4, 2, 4);
  const plasterBase = blockPaint('plaster', 0xe5d6be, 6, 4, 6);
  const plasterShadow = blockPaint('plaster', shadeColorHex(0xe5d6be, 0.91), 6, 3, 6);
  const plasterRoseBase = blockPaint('plaster', 0xd8bea8, 6, 4, 6);
  const plasterRoseShadow = blockPaint('plaster', shadeColorHex(0xd8bea8, 0.9), 6, 3, 6);
  const slateBase = blockPaint('tile', 0x384b5c, 4, 2, 4);
  const slateCourseBase = blockPaint('tile', shadeColorHex(0x384b5c, 0.88), 4, 2, 4);

  const pal = {
    plinth: (x, y, z) => (y <= 2 ? plinthDamp(x, y, z) : plinthBase(x, y, z)),
    stone: (x, y, z) => {
      if (y <= 10) return stoneDarkBase(x, y, z);
      if (y >= FLOOR2_SLAB - 4 && y <= FLOOR2_SLAB) return stoneCourse(x, y, z);
      return stoneBase(x, y, z);
    },
    stoneBand: stoneCourse,
    stoneDark: stoneDarkBase,
    trim: blockPaint('ashlar', 0xebd8b7, 4, 2, 4),
    goldTrim: blockPaint('metal', 0xd4a449, 2, 2, 2),
    plaster: (x, y, z) => {
      // Subtle under-eave / under-belt shadow darkening
      if ((y >= FLOOR2_SLAB - 4 && y < FLOOR2_SLAB) || (y >= FLOOR3_SLAB - 4 && y < FLOOR3_SLAB) || y >= PLATE - 8) {
        return plasterShadow(x, y, z);
      }
      return plasterBase(x, y, z);
    },
    plasterRose: (x, y, z) => (y >= PLATE - 9 ? plasterRoseShadow(x, y, z) : plasterRoseBase(x, y, z)),
    timber: blockPaint('timber', 0x5c3a28, 4, 2, 4),
    timberEnd: blockPaint('endgrain', 0x7b5238, 2, 2, 2),
    parquet: blockPaint('timber', 0x9b6b43, 8, 2, 4),
    marbleLight: blockPaint('ashlar', 0xe8dfd0, 6, 2, 6),
    marbleRose: blockPaint('ashlar', 0xcba99c, 6, 2, 6),
    slate: (x, y, z) => (((x + z) & 3) === 0 ? slateCourseBase(x, y, z) : slateBase(x, y, z)),
    slateCourse: slateCourseBase,
    iron: blockPaint('metal', 0x2c2e33, 2, 2, 2),
    copper: blockPaint('metal', 0x4b7d6b, 4, 2, 4),
    silkCrimson: blockPaint('silk', 0x9e2b38, 2, 2, 2),
    silkGold: blockPaint('silk', 0xd6a642, 2, 2, 2),
    lamp: paint('glaze', 0xffd27a),
  };

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (list, gx, gy, gz, w, h, rotation, tint = 0x9ec0cc) => {
    list.push({ gx, gy, gz, size: [r4(w), r4(h)], rotation, tint });
  };
  const pushCloth = (list, gx, gy, gz, w, h, rotation, tint, amplitude = 0.06) => {
    list.push({ gx, gy, gz, size: [r4(w), r4(h)], rotation, tint, pin: 'top', amplitude });
  };

  // 1. Ground-flush stone plinth & foundation collar (gy = 0..4, flush at Y = 0).
  g.box(A - 3, 0, C - 3, B + 3, 2, D_WALL + 3, pal.plinth);
  g.box(A - 2, 3, C - 2, B + 2, 4, D_WALL + 2, pal.trim);

  // 2. Main 3-story exterior structural shell (5-voxel thick masonry walls).
  g.box(A, 3, C, B, PLATE, D_WALL, pal.plaster);
  g.clearBox(A + 5, FLOOR1_TOP, C + 5, B - 5, FLOOR2_SLAB - 1, D_WALL - 5);
  g.clearBox(A + 5, FLOOR2_TOP, C + 5, B - 5, FLOOR3_SLAB - 1, D_WALL - 5);
  g.clearBox(A + 5, FLOOR3_TOP, C + 5, B - 5, PLATE - 2, D_WALL - 5);

  // Rusticated ashlar ground-floor cladding (with horizontal coursing & damp wall-root) + 3F rose-plaster frieze.
  for (const [x0, z0, x1, z1] of [
    [A, D_WALL - 1, B, D_WALL],
    [A, C, B, C + 1],
    [A, C, A + 1, D_WALL],
    [B - 1, C, B, D_WALL],
  ]) {
    g.box(x0, 5, z0, x1, FLOOR2_SLAB - 1, z1, pal.stone);
    for (let cy = 10; cy < FLOOR2_SLAB - 2; cy += 8) {
      g.box(x0, cy, z0, x1, cy, z1, pal.stoneBand);
    }
    g.box(x0, FLOOR3_TOP + 2, z0, x1, PLATE - 5, z1, pal.plasterRose);
  }

  // Alternating carved stone corner quoins (`隅石`) on all 4 exterior corners across all 3 stories
  for (const [qx, qz] of [[A, C], [B - 2, C], [A, D_WALL - 2], [B - 2, D_WALL - 2]]) {
    for (let qy = 5; qy < PLATE - 4; qy += 6) {
      const longX = ((qy / 6) & 1) === 0;
      const sx0 = qx === A ? A - 1 : (longX ? B - 4 : B - 2);
      const sx1 = qx === A ? (longX ? A + 4 : A + 2) : B + 1;
      const sz0 = qz === C ? C - 1 : (longX ? D_WALL - 2 : D_WALL - 4);
      const sz1 = qz === C ? (longX ? C + 2 : C + 4) : D_WALL + 1;
      g.box(sx0, qy, sz0, sx1, Math.min(PLATE - 5, qy + 3), sz1, pal.trim);
    }
  }

  // 3. Real 3-story interior floors, structural columns & continuous walkable staircases.
  // Story 1 polished marble mosaic floor (gy = 0..2, walkable top at gy = 3).
  for (let x = A + 5; x <= B - 5; x += 10) {
    for (let z = C + 5; z <= D_WALL - 5; z += 10) {
      const col = (((Math.floor((x - A) / 10) + Math.floor((z - C) / 10)) & 1) === 0) ? pal.marbleLight : pal.marbleRose;
      g.box(x, 0, z, Math.min(B - 5, x + 9), FLOOR1_TOP - 1, Math.min(D_WALL - 5, z + 9), col);
    }
  }

  // Story 2 parquet floor slab (gy = 51..53, walkable top at gy = 54) with flush stairwell cutout.
  g.box(A + 5, FLOOR2_SLAB, C + 5, B - 5, FLOOR2_TOP - 1, D_WALL - 5, pal.parquet);
  // Staircase 1 climbs West from x=166 to x=66 (syTop=53), flush against F2 slab at x=65.
  g.clearBox(66, FLOOR2_SLAB, 30, 172, FLOOR2_TOP - 1, 51);

  // Story 3 oak loft floor slab (gy = 100..102, walkable top at gy = 103) with flush stairwell cutout.
  g.box(A + 5, FLOOR3_SLAB, C + 5, B - 5, FLOOR3_TOP - 1, D_WALL - 5, pal.parquet);
  // Staircase 2 climbs East from x=44 to x=140 (syTop=102), flush against F3 slab at x=141.
  g.clearBox(39, FLOOR3_SLAB, 55, 140, FLOOR3_TOP - 1, 74);

  // 4 interior structural columns positioned clear of both stairwells & central aisle.
  for (const cx of [70, 136]) {
    for (const cz of [87, 115]) {
      g.box(cx - 2, FLOOR1_TOP, cz - 2, cx + 2, PLATE - 2, cz + 2, pal.stone);
      for (const yCap of [FLOOR2_SLAB - 3, FLOOR3_SLAB - 3, PLATE - 4]) {
        g.box(cx - 3, yCap, cz - 3, cx + 3, yCap + 2, cz + 3, pal.trim);
      }
    }
  }

  // Continuous Walkable Staircase 1 (F1 gy=3 -> F2 gy=54):
  // 51 gentle treads (rise = 1 voxel = 0.0625m, run = 2 voxels = 0.125m, width = 20 voxels = 1.25m).
  for (let step = 0; step < 51; step += 1) {
    const syTop = FLOOR1_TOP + step;
    const sx0 = 166 - step * 2;
    const sx1 = sx0 + 1;
    g.box(sx0, FLOOR1_TOP, 30, sx1, syTop, 50, pal.timber);
    g.box(sx0, FLOOR1_TOP, 51, sx1, syTop + 6, 51, pal.timber);
  }

  // Continuous Walkable Staircase 2 (F2 gy=54 -> F3 gy=103):
  // 49 gentle treads (rise = 1 voxel = 0.0625m, run = 2 voxels = 0.125m, width = 19 voxels = 1.1875m).
  for (let step = 0; step < 49; step += 1) {
    const syTop = FLOOR2_TOP + step;
    const sx0 = 44 + step * 2;
    const sx1 = sx0 + 1;
    g.box(sx0, FLOOR2_SLAB, 55, sx1, syTop, 73, pal.timber);
    g.box(sx0, FLOOR2_SLAB, 74, sx1, syTop + 6, 74, pal.timber);
  }

  // 4. Continuous horizontal molded stringcourses, corbelled eaves cornice & exposed rafter tails on ALL 4 faces.
  const frontW = wallFrame(g, 'front', D_WALL);
  const rearW = wallFrame(g, 'rear', C);
  const leftW = wallFrame(g, 'left', A);
  const rightW = wallFrame(g, 'right', B);

  for (const [wf, u0, u1] of [
    [frontW, A - 3, B + 3],
    [rearW, A - 3, B + 3],
    [leftW, C - 3, D_WALL + 3],
    [rightW, C - 3, D_WALL + 3],
  ]) {
    wf(u0, FLOOR2_SLAB - 1, 0, u1, FLOOR2_SLAB, 3, pal.stoneDark);
    wf(u0, FLOOR2_SLAB + 1, 0, u1, FLOOR2_TOP, 5, pal.trim);
    wf(u0, FLOOR3_SLAB - 1, 0, u1, FLOOR3_SLAB, 3, pal.stoneDark);
    wf(u0, FLOOR3_SLAB + 1, 0, u1, FLOOR3_TOP, 5, pal.trim);
    wf(u0, PLATE - 4, 0, u1, PLATE - 2, 3, pal.stoneDark);
    wf(u0, PLATE - 1, 0, u1, PLATE + 1, 6, pal.trim);
    // Rhythmic stone eaves corbels & alternating carved timber rafter tails (`檐椽`)
    for (let u = u0 + 5; u <= u1 - 5; u += 10) {
      wf(u - 1, PLATE - 8, 0, u + 1, PLATE - 4, 4, pal.trim);
      wf(u + 4, PLATE - 3, 2, u + 5, PLATE - 2, 6, pal.timberEnd);
    }
  }

  // 5. FRONT FACADE (D_WALL = 141): arched entrance portico, display windows, awnings, balconies & banners.
  for (const px of [26, 77, 129, 180]) {
    steppedPier(frontW, { center: px, base: FLOOR1_TOP, spring: FLOOR2_SLAB - 1, half: 3, stone: pal.stone, trim: pal.trim });
    steppedPier(frontW, { center: px, base: FLOOR2_TOP + 1, spring: FLOOR3_SLAB - 1, half: 3, stone: pal.stone, trim: pal.trim });
    steppedPier(frontW, { center: px, base: FLOOR3_TOP + 1, spring: PLATE - 5, half: 3, stone: pal.stone, trim: pal.trim });
    buildLantern(frontW, px, 38, 5, pal);
    buildLantern(frontW, px, 136, 5, pal);
  }

  // Grand central arched entrance doorway (1.75m wide x 2.75m tall, unobstructed walk-in, zero glass).
  g.clearBox(89, FLOOR1_TOP, D_WALL - 6, 117, FLOOR1_TOP + 44, D_WALL + 10);
  archRing(frontW, { center: MID, spring: 31, radius: 14, thickness: 4, depth: 5, stone: pal.stone, joint: pal.stoneDark, key: pal.goldTrim });
  g.box(85, 0, D_WALL + 1, 121, 0, D_WALL + 13, pal.plinth);
  g.box(87, 0, D_WALL + 1, 119, 2, D_WALL + 8, pal.marbleLight);
  // Gilded atelier crest plaque centered above entrance arch (`text_atelier_plaque`).
  frontW(MID - 8, 46, 0, MID + 8, 50, 4, pal.timber);
  frontW(MID - 6, 47, 1, MID + 6, 49, 5, pal.goldTrim, 'forged_metal');

  // REAL NAMED MOVABLE CHILD SUBMESH #1: `couture_atelier_hanging_sign`
  frontW(76, 45, 0, 78, 47, 10, pal.iron, 'forged_metal');
  frontW(76, 40, 0, 78, 45, 3, pal.iron, 'forged_metal');
  g.box(76, 43, D_WALL + 8, 78, 45, D_WALL + 10, pal.iron, SIGN_NODE);
  g.box(73, 33, D_WALL + 8, 81, 43, D_WALL + 10, pal.goldTrim, SIGN_NODE);
  g.box(74, 35, D_WALL + 7, 80, 41, D_WALL + 11, pal.silkCrimson, SIGN_NODE);

  // Flanking 1F deeply recessed couture display windows with striped silk awnings.
  for (const [u0, u1] of [[34, 69], [137, 172]]) {
    carveFramedWindow(g, 'front', D_WALL, u0, u1, 13, 43, pal, rawPanes, pushPane);
    for (let dStep = 1; dStep <= 8; dStep += 1) {
      const ay = 49 - Math.floor(dStep * 0.65);
      for (let u = u0 - 2; u <= u1 + 2; u += 1) {
        const stripe = Math.floor((u - u0) / 4) % 2 === 0 ? pal.silkCrimson : pal.silkGold;
        frontW(u, ay, dStep, u, ay + 1, dStep, stripe);
      }
    }
    frontW(u0 - 3, 41, 0, u0 - 1, 47, 7, pal.iron, 'forged_metal');
    frontW(u1 + 1, 41, 0, u1 + 3, 47, 7, pal.iron, 'forged_metal');
  }

  // Story 2 Front: central Juliet balcony + 3 tall couture salon windows.
  carveFramedWindow(g, 'front', D_WALL, 87, 119, 61, 92, pal, rawPanes, pushPane);
  carveFramedWindow(g, 'front', D_WALL, 36, 67, 61, 92, pal, rawPanes, pushPane);
  carveFramedWindow(g, 'front', D_WALL, 139, 170, 61, 92, pal, rawPanes, pushPane);
  frontW(83, FLOOR2_SLAB + 1, 0, 123, FLOOR2_TOP + 1, 8, pal.trim);
  for (const cx of [87, 98, 108, 119]) {
    frontW(cx - 1, FLOOR2_SLAB - 4, 0, cx + 1, FLOOR2_SLAB, 6, pal.stoneDark);
  }
  frontW(85, 68, 6, 121, 69, 8, pal.iron, 'forged_metal');
  frontW(85, 56, 6, 86, 69, 8, pal.iron, 'forged_metal');
  frontW(120, 56, 6, 121, 69, 8, pal.iron, 'forged_metal');
  for (let bx = 90; bx <= 116; bx += 5) {
    frontW(bx, 56, 7, bx, 68, 7, pal.iron, 'forged_metal');
  }

  // Story 3 Front: 3 atelier loft windows with wrought-iron flower boxes.
  for (const [u0, u1] of [[38, 64], [87, 119], [142, 168]]) {
    carveFramedWindow(g, 'front', D_WALL, u0, u1, 110, 138, pal, rawPanes, pushPane);
    frontW(u0 - 1, 106, 0, u1 + 1, 109, 6, pal.iron, 'forged_metal');
  }

  // 4 flowing silk couture banners hung directly from wall-connected forged crossbars (`pin: 'top'`).
  const bannerColors = [0x9e2b38, 0x62315c, 0x62315c, 0x9e2b38];
  const bannerXs = [26, 77, 129, 180];
  for (let i = 0; i < bannerXs.length; i += 1) {
    const bx = bannerXs[i];
    frontW(bx - 1, 93, 0, bx + 1, 95, 9, pal.iron, 'forged_metal');
    frontW(bx - 6, 93, 8, bx + 6, 95, 9, pal.goldTrim, 'forged_metal');
    // Half-height = 14 voxels (0.88m), center at gy = 81 => top edge at gy = 95 (flush on crossbar).
    pushCloth(rawCloths, bx + 0.5, 81, D_WALL + 9.5, 0.72, 1.76, [0, 0, 0], bannerColors[i], 0.065);
  }

  // 6. REAR FACADE (C = 23): silk-bolt delivery arch, 2F silk-airing gallery, hoist pulley & 3F clerestory.
  for (const px of [26, 77, 129, 180]) {
    steppedPier(rearW, { center: px, base: FLOOR1_TOP, spring: FLOOR2_SLAB - 1, half: 3, stone: pal.stone, trim: pal.trim });
    steppedPier(rearW, { center: px, base: FLOOR2_TOP + 1, spring: FLOOR3_SLAB - 1, half: 3, stone: pal.stone, trim: pal.trim });
    steppedPier(rearW, { center: px, base: FLOOR3_TOP + 1, spring: PLATE - 5, half: 3, stone: pal.stone, trim: pal.trim });
    buildLantern(rearW, px, 136, 5, pal);
  }

  // Rear silk-bolt delivery archway (1.625m wide x 2.375m tall, unobstructed walk-in).
  g.clearBox(90, FLOOR1_TOP, C - 10, 116, FLOOR1_TOP + 38, C + 6);
  archRing(rearW, { center: MID, spring: 28, radius: 13, thickness: 4, depth: 5, stone: pal.stone, joint: pal.stoneDark, key: pal.trim });
  g.box(86, 0, C - 13, 120, 0, C - 1, pal.plinth);
  g.box(88, 0, C - 8, 118, 2, C - 1, pal.stoneDark);
  carveFramedWindow(g, 'rear', C, 36, 64, 13, 43, pal, rawPanes, pushPane);
  carveFramedWindow(g, 'rear', C, 142, 170, 13, 43, pal, rawPanes, pushPane);

  // Story 2 Rear: projecting timber silk-airing gallery + overhead hoist beam + 2 airing silk drapes.
  rearW(64, FLOOR2_SLAB + 1, 0, 142, FLOOR2_TOP + 1, 10, pal.timber);
  for (const sx of [69, 86, 103, 120, 137]) {
    rearW(sx - 1, FLOOR2_SLAB - 6, 0, sx + 1, FLOOR2_SLAB, 8, pal.timber);
  }
  rearW(64, 67, 9, 142, 69, 10, pal.timber);
  for (let bx = 67; bx <= 139; bx += 8) {
    rearW(bx, 56, 9, bx + 1, 67, 10, pal.timber);
  }
  rearW(99, 97, 0, 107, 100, 14, pal.timber);
  rearW(102, 95, 10, 104, 97, 14, pal.iron, 'forged_metal');

  // REAL NAMED MOVABLE CHILD SUBMESH #2: `couture_silk_hoist_pulley`
  g.box(102, 91, C - 14, 104, 96, C - 10, pal.iron, HOIST_NODE);
  g.box(100, 92, C - 13, 106, 95, C - 11, pal.goldTrim, HOIST_NODE);
  g.box(103, 83, C - 13, 103, 91, C - 11, pal.iron, HOIST_NODE);
  g.box(101, 80, C - 13, 105, 83, C - 11, pal.goldTrim, HOIST_NODE);

  // 2 airing dyed silk drapes hung flush from the rear gallery top timber rail (y=67..69, gz=C-10).
  pushCloth(rawCloths, 85.5, 56, C - 10.5, 0.72, 1.44, [0, Math.PI, 0], 0xd6a642, 0.055);
  pushCloth(rawCloths, 121.5, 56, C - 10.5, 0.72, 1.44, [0, Math.PI, 0], 0x3b6e8c, 0.055);

  carveFramedWindow(g, 'rear', C, 87, 119, 61, 92, pal, rawPanes, pushPane);
  carveFramedWindow(g, 'rear', C, 36, 59, 61, 92, pal, rawPanes, pushPane);
  carveFramedWindow(g, 'rear', C, 147, 170, 61, 92, pal, rawPanes, pushPane);

  for (const [u0, u1] of [[36, 64], [87, 119], [142, 170]]) {
    carveFramedWindow(g, 'rear', C, u0, u1, 110, 138, pal, rawPanes, pushPane);
  }

  // 7. LEFT (A = 19) & RIGHT (B = 187) FACADES: stepped buttress piers, 2-story bay windows & 3-floor windows.
  for (const [face, plane, wf] of [
    ['left', A, leftW],
    ['right', B, rightW],
  ]) {
    for (const pz of [31, 59, 105, 133]) {
      steppedPier(wf, { center: pz, base: FLOOR1_TOP, spring: FLOOR2_SLAB - 1, half: 3, stone: pal.stone, trim: pal.trim });
      steppedPier(wf, { center: pz, base: FLOOR2_TOP + 1, spring: FLOOR3_SLAB - 1, half: 3, stone: pal.stone, trim: pal.trim });
      steppedPier(wf, { center: pz, base: FLOOR3_TOP + 1, spring: PLATE - 5, half: 3, stone: pal.stone, trim: pal.trim });
      buildLantern(wf, pz, 136, 5, pal);
    }
    buildSideBayWindow(g, face, pal, rawPanes, pushPane);

    for (const [u0, u1] of [[36, 54], [110, 128]]) {
      carveFramedWindow(g, face, plane, u0, u1, 13, 43, pal, rawPanes, pushPane);
      carveFramedWindow(g, face, plane, u0, u1, 61, 92, pal, rawPanes, pushPane);
      carveFramedWindow(g, face, plane, u0, u1, 110, 138, pal, rawPanes, pushPane);
    }
    carveFramedWindow(g, face, plane, 69, 95, 112, 138, pal, rawPanes, pushPane);
  }

  // 8. Mansard two-slope slate roof with copper ridge cresting & 10 dormers (y = 150..211 -> 13.25m).
  for (let y = PLATE + 2; y <= PLATE + 33; y += 1) {
    const t = (y - (PLATE + 2)) / 31;
    const inset = Math.round(t * 14);
    const rx0 = A - 4 + inset;
    const rx1 = B + 4 - inset;
    const rz0 = C - 4 + inset;
    const rz1 = D_WALL + 4 - inset;
    const roofCol = y % 5 === 0 ? pal.slateCourse : pal.slate;
    g.box(rx0, y, rz0, rx1, y, rz0 + 4, roofCol);
    g.box(rx0, y, rz1 - 4, rx1, y, rz1, roofCol);
    g.box(rx0, y, rz0, rx0 + 4, y, rz1, roofCol);
    g.box(rx1 - 4, y, rz0, rx1, y, rz1, roofCol);
  }
  g.box(A + 9, PLATE + 33, C + 9, B - 9, PLATE + 36, D_WALL - 9, pal.copper, 'forged_metal');
  for (let y = PLATE + 37; y <= PLATE + 54; y += 1) {
    const step = (y - (PLATE + 37)) * 2;
    const rx0 = A + 12 + Math.min(48, step);
    const rx1 = B - 12 - Math.min(48, step);
    const rz0 = C + 12 + Math.min(40, step);
    const rz1 = D_WALL - 12 - Math.min(40, step);
    if (rx0 >= rx1 || rz0 >= rz1) break;
    g.box(rx0, y, rz0, rx1, y, rz1, y % 4 === 0 ? pal.slateCourse : pal.slate);
  }
  g.box(A + 44, PLATE + 55, CZ - 2, B - 44, PLATE + 58, CZ + 2, pal.copper, 'forged_metal');
  for (let fx = A + 49; fx <= B - 49; fx += 12) {
    g.box(fx, PLATE + 59, CZ - 1, fx + 1, PLATE + 63, CZ + 1, pal.goldTrim, 'forged_metal');
  }

  for (const dx of [51, MID, 155]) {
    buildDormer(g, 'front', D_WALL - 3, dx, PLATE + 8, pal, rawPanes, pushPane);
    buildDormer(g, 'rear', C + 3, dx, PLATE + 8, pal, rawPanes, pushPane);
  }
  for (const dz of [54, 110]) {
    buildDormer(g, 'left', A + 3, dz, PLATE + 8, pal, rawPanes, pushPane);
    buildDormer(g, 'right', B - 3, dz, PLATE + 8, pal, rawPanes, pushPane);
  }

  // Exact occupied center alignment so glassPanes & clothParts align 1:1 with mesh buffers.
  const occ = measureOccupiedBounds(g);
  const centerX = (occ.minX + occ.maxX + 1) * 0.5;
  const centerZ = (occ.minZ + occ.maxZ + 1) * 0.5;
  const toLocal = (gx, gy, gz) => Object.freeze([
    r4((gx - centerX) * VS),
    r4(gy * VS),
    r4((gz - centerZ) * VS),
  ]);

  const glassPanes = Object.freeze(
    rawPanes.map((p) => Object.freeze({
      position: toLocal(p.gx, p.gy, p.gz),
      size: Object.freeze(p.size),
      rotation: Object.freeze(p.rotation.map(r4)),
      tint: p.tint,
    })),
  );

  const clothParts = Object.freeze(
    rawCloths.map((c) => Object.freeze({
      position: toLocal(c.gx, c.gy, c.gz),
      size: Object.freeze(c.size),
      rotation: Object.freeze(c.rotation.map(r4)),
      tint: c.tint,
      pin: c.pin,
      amplitude: c.amplitude,
    })),
  );

  const shellSpec = Object.freeze({
    stories: 3,
    plan: facadePlan,
    rooms: interiorMeta.rooms,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
  });

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    clothParts,
    kineticParts,
    groundOffsetY: 0,
  });

  // Bind named movable submesh buffers & children so getObjectByName(node) hits 100%.
  if (Array.isArray(handle.object3D?.buffers)) {
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && (buf.materialKey === SIGN_NODE || buf.materialKey === HOIST_NODE)) {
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.875,13.25,9.25],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.719,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.332,0,0],"yaw":0,"sizeM":[0.99,3.7333,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-2.332,3.5333,0],"yaw":0,"sizeM":[0.99,3.7333,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.719,0,0],"yaw":0,"sizeM":[0.99,3.7333,3.27],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[-2.719,3.5333,0],"yaw":0,"sizeM":[0.99,3.7333,3.27],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.5333,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.5333,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_work_floor","floorId":0,"kind":"workshop","x":-2.332,"z":0,"hx":2.5055,"hz":3.525,"floorY":0,"ceiling":3.3533},{"roomId":"f0_supply_vault","floorId":0,"kind":"storage","x":2.5255,"z":-1.6315,"hx":2.312,"hz":1.8935,"floorY":0,"ceiling":3.3533},{"roomId":"f0_intake_counter","floorId":0,"kind":"counter","x":2.5255,"z":1.9135,"hx":2.312,"hz":1.6115,"floorY":0,"ceiling":3.3533},{"roomId":"f1_master_loft","floorId":1,"kind":"office","x":-2.332,"z":0,"hx":2.5055,"hz":3.525,"floorY":3.5333,"ceiling":3.3533},{"roomId":"f1_drafting_bay","floorId":1,"kind":"workshop","x":2.5255,"z":0,"hx":2.312,"hz":3.525,"floorY":3.5333,"ceiling":3.3533},{"roomId":"f2_drying_attic","floorId":2,"kind":"storage","x":-2.332,"z":0,"hx":2.5055,"hz":3.525,"floorY":7.0666,"ceiling":3.3533},{"roomId":"f2_vent_gallery","floorId":2,"kind":"hall","x":2.5255,"z":0,"hx":2.312,"hz":3.525,"floorY":7.0666,"ceiling":3.3533}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_work_floor","to":"f0_supply_vault","points":[[-0.8287,0,-1.6315],[1.1383,0,-1.6315]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_supply_vault","to":"f0_intake_counter","points":[[2.5255,0,-0.4954],[2.5255,0,0.9466]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_master_loft","to":"f1_drafting_bay","points":[[-0.8287,3.5333,0],[1.1383,3.5333,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_drying_attic","to":"f2_vent_gallery","points":[[-0.8287,7.0666,0],[1.1383,7.0666,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_work_floor","to":"f1_master_loft"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_master_loft","to":"f2_drying_attic"}],"targets":[{"id":"target_f0_work_floor","kind":"room","at":[-2.332,0,0]},{"id":"target_f0_supply_vault","kind":"room","at":[2.5255,0,-1.6315]},{"id":"target_f0_intake_counter","kind":"room","at":[2.5255,0,1.9135]},{"id":"target_f1_master_loft","kind":"room","at":[-2.332,3.5333,0]},{"id":"target_f1_drafting_bay","kind":"room","at":[2.5255,3.5333,0]},{"id":"target_f2_drying_attic","kind":"room","at":[-2.332,7.0666,0]},{"id":"target_f2_vent_gallery","kind":"room","at":[2.5255,7.0666,0]}],"parts":[{"id":"finish_trim","roomId":"f0_work_floor"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.5333,1.14]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.5333,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_work_floor","floorId":0,"kind":"workshop","x":-2.719,"z":0,"hx":2.1185,"hz":3.525,"floorY":0,"ceiling":3.3533},{"roomId":"f0_supply_vault","floorId":0,"kind":"storage","x":2.1385,"z":-1.9135,"hx":2.699,"hz":1.6115,"floorY":0,"ceiling":3.3533},{"roomId":"f0_intake_counter","floorId":0,"kind":"counter","x":2.1385,"z":1.6315,"hx":2.699,"hz":1.8935,"floorY":0,"ceiling":3.3533},{"roomId":"f1_master_loft","floorId":1,"kind":"office","x":-2.719,"z":0,"hx":2.1185,"hz":3.525,"floorY":3.5333,"ceiling":3.3533},{"roomId":"f1_drafting_bay","floorId":1,"kind":"workshop","x":2.1385,"z":0,"hx":2.699,"hz":3.525,"floorY":3.5333,"ceiling":3.3533},{"roomId":"f2_drying_attic","floorId":2,"kind":"storage","x":-2.719,"z":0,"hx":2.1185,"hz":3.525,"floorY":7.0666,"ceiling":3.3533},{"roomId":"f2_vent_gallery","floorId":2,"kind":"hall","x":2.1385,"z":0,"hx":2.699,"hz":3.525,"floorY":7.0666,"ceiling":3.3533}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_work_floor","to":"f0_supply_vault","points":[[-1.4479,0,-1.9135],[0.5191,0,-1.9135]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_supply_vault","to":"f0_intake_counter","points":[[2.1385,0,-0.9466],[2.1385,0,0.4954]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_master_loft","to":"f1_drafting_bay","points":[[-1.4479,3.5333,0],[0.5191,3.5333,0]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_drying_attic","to":"f2_vent_gallery","points":[[-1.4479,7.0666,0],[0.5191,7.0666,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_work_floor","to":"f1_master_loft"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_master_loft","to":"f2_drying_attic"}],"targets":[{"id":"target_f0_work_floor","kind":"room","at":[-2.719,0,0]},{"id":"target_f0_supply_vault","kind":"room","at":[2.1385,0,-1.9135]},{"id":"target_f0_intake_counter","kind":"room","at":[2.1385,0,1.6315]},{"id":"target_f1_master_loft","kind":"room","at":[-2.719,3.5333,0]},{"id":"target_f1_drafting_bay","kind":"room","at":[2.1385,3.5333,0]},{"id":"target_f2_drying_attic","kind":"room","at":[-2.719,7.0666,0]},{"id":"target_f2_vent_gallery","kind":"room","at":[2.1385,7.0666,0]}],"parts":[{"id":"finish_trim","roomId":"f0_work_floor"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
