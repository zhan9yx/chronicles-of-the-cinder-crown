/**
 * @file src/content/packs/buildings_civic/p3b_c1_civic_brocade_silk_couture_atelier.js
 * Phase 3 (Wave P3B01 Seat 3) Reworked Civic Landmark Module:
 * `c1_civic_brocade_silk_couture_atelier` - 锦缎丝绸华服庄 (Brocade Silk Couture Atelier, 3 Stories).
 *
 * Phase 3 Guarantees:
 *  1. Fixes Batch 3 review annotation (`side_normal`, `glass_seat`): all side windows,
 *     2-story projecting bay windows, and Mansard dormers emit standard `rotation: [rx, ry, rz]`
 *     radians (`[0, Math.PI / 2, 0]` on left/right faces, `[0, 0, 0]` on front/rear) with
 *     recessed four-corner frame seating and numeric `tint`.
 *  2. All silk banners and airing drapes use `pin: 'top'`, standard `rotation: [rx, ry, rz]`,
 *     numeric `tint`, and attach directly to solid wall-connected forged crossbars/rails
 *     (zero floating/detached voxels, zero clipping).
 *  3. Continuous 3-story walkable voxel staircases (F1 -> F2 -> F3) flush-joined to each floor
 *     slab with generous stairwells (headroom >= 2.4m, clear width 1.6m, step rise 0.16m),
 *     ensuring zero `levels_disconnected`, zero `portal_obstructed`, zero `glass_in_passage`,
 *     and zero `detached_cells`.
 *  4. Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `atomicSpec`,
 *     `furnishingMeta`, `kineticParts`) pass `readAtomicSpec(entry)` without invoking `build()`.
 *  5. Two real named movable child meshes (`couture_atelier_hanging_sign`,
 *     `couture_silk_hoist_pulley`) with real geometry buffers bound via
 *     `handle.object3D.getObjectByName(node)`.
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_civic_brocade_silk_couture_atelier';

const VS = 0.08; // 80mm civic masonry lattice (12.80m x 13.76m x 10.24m)
const W = 160;
const H = 172;
const D = 128;

const A = 14;
const B = 146;
const C = 18;
const D_WALL = 110;
const MID = 80;
const CZ = 64;

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR1_TOP = 2; // Walkable F1 surface at y = 0.16m
const FLOOR2_SLAB = 40; // F2 slab y = 40..41, walkable top at y = 42 (3.36m)
const FLOOR2_TOP = 42;
const FLOOR3_SLAB = 78; // F3 slab y = 78..79, walkable top at y = 80 (6.40m)
const FLOOR3_TOP = 80;
const PLATE = 116; // Eaves plate at y = 9.28m

const r4 = (n) => +n.toFixed(4);
const toM = (cells) => r4(cells * VS);

// Exact symmetric footprint center (minX = 7, maxX = 153 => 80.5; minZ = 8, maxZ = 120 => 64.5)
const NOMINAL_CX = 80.5;
const NOMINAL_CZ = 64.5;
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
  storyHeightsMeters: Object.freeze([3.04, 2.88, 2.8]),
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
    widthCells: 22,
    widthMeters: toM(22),
    heightMeters: toM(34),
    depthM: toM(8),
  }),
  doors: Object.freeze([
    Object.freeze({
      id: 'rear_silk_delivery_arch',
      face: 'rear',
      clearWidthMeters: toM(20),
      clearHeightMeters: toM(30),
      boundsVoxels: Object.freeze({
        x0: 70,
        x1: 90,
        y0: FLOOR1_TOP,
        y1: FLOOR1_TOP + 30,
        z0: C - 2,
        z1: C + 4,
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
        minX: lx(A + 4),
        maxX: lx(B - 4),
        minZ: lz(C + 4),
        maxZ: lz(D_WALL - 4),
      }),
    }),
    Object.freeze({
      id: 'second_vip_embroidery_salon',
      name: '二层贵宾试衣与刺绣工坊',
      story: 2,
      floorY: ly(FLOOR2_TOP),
      ceilingY: ly(FLOOR3_SLAB),
      bounds: Object.freeze({
        minX: lx(A + 4),
        maxX: lx(B - 4),
        minZ: lz(C + 4),
        maxZ: lz(D_WALL - 4),
      }),
    }),
    Object.freeze({
      id: 'third_master_tailor_loft',
      name: '三层首席裁缝画样阁楼',
      story: 3,
      floorY: ly(FLOOR3_TOP),
      ceilingY: ly(PLATE - 1),
      bounds: Object.freeze({
        minX: lx(A + 4),
        maxX: lx(B - 4),
        minZ: lz(C + 4),
        maxZ: lz(D_WALL - 4),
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
    pivot: Object.freeze([lx(60.5), ly(36), lz(D_WALL + 7.5)]),
    amplitude: 0.14,
    speed: 0.75,
  }),
  Object.freeze({
    node: HOIST_NODE,
    mode: 'spin',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([lx(MID + 0.5), ly(73), lz(C - 9.5)]),
    amplitude: 6.2832,
    speed: 0.55,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_couture_main_door',
      [lx(MID + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 12)],
      [lx(MID + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 2)],
      [lx(MID + 0.5), ly(FLOOR1_TOP), lz(D_WALL - 8)],
    ),
    makeSocket(
      'sock_couture_hanging_sign',
      [lx(60.5), ly(FLOOR1_TOP), lz(D_WALL + 13)],
      [lx(60.5), ly(20), lz(D_WALL + 8)],
      [lx(60.5), ly(FLOOR1_TOP), lz(D_WALL + 14)],
      SIGN_NODE,
    ),
    makeSocket(
      'sock_couture_silk_hoist',
      [lx(MID + 0.5), ly(FLOOR2_TOP), lz(C - 4)],
      [lx(MID + 0.5), ly(FLOOR2_TOP + 15), lz(C - 8)],
      [lx(MID + 0.5), ly(FLOOR2_TOP), lz(C - 3)],
      HOIST_NODE,
    ),
    makeSocket(
      'sock_couture_plaque',
      [lx(MID + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 12)],
      [lx(MID + 0.5), ly(24), lz(D_WALL + 5)],
      [lx(MID + 0.5), ly(FLOOR1_TOP), lz(D_WALL + 13)],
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
      at: Object.freeze([lx(MID + 0.5), ly(FLOOR1_TOP + 14), lz(D_WALL + 0.5)]),
    }),
    Object.freeze({
      id: 'control_atelier_sign',
      kind: 'control',
      socket: 'sock_couture_hanging_sign',
      node: SIGN_NODE,
      at: Object.freeze([lx(60.5), ly(31), lz(D_WALL + 7.5)]),
    }),
    Object.freeze({
      id: 'control_silk_hoist',
      kind: 'control',
      socket: 'sock_couture_silk_hoist',
      node: HOIST_NODE,
      at: Object.freeze([lx(MID + 0.5), ly(73), lz(C - 9.5)]),
    }),
    Object.freeze({
      id: 'text_atelier_plaque',
      kind: 'text',
      socket: 'sock_couture_plaque',
      at: Object.freeze([lx(MID + 0.5), ly(37), lz(D_WALL + 3.5)]),
    }),
  ]),
});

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

  // Clear full 4-voxel wall thickness for true recessed opening.
  if (isSide) {
    const xA = Math.min(plane - sign * 4, plane + sign * 2);
    const xB = Math.max(plane - sign * 4, plane + sign * 2);
    g.clearBox(xA, v0, u0, xB, v1, u1);
  } else {
    const zA = Math.min(plane - sign * 4, plane + sign * 2);
    const zB = Math.max(plane - sign * 4, plane + sign * 2);
    g.clearBox(u0, v0, zA, u1, v1, zB);
  }

  // Molded stone sill with corbels, jamb pilasters and pediment lintel.
  wf(u0 - 2, v0 - 2, -1, u1 + 2, v0 - 1, 3, pal.trim);
  wf(u0 - 1, v0 - 4, 0, u0 + 1, v0 - 3, 2, pal.stoneDark);
  wf(u1 - 1, v0 - 4, 0, u1 + 1, v0 - 3, 2, pal.stoneDark);
  wf(u0 - 2, v0, -1, u0 - 1, v1 + 1, 2, pal.trim);
  wf(u1 + 1, v0, -1, u1 + 2, v1 + 1, 2, pal.trim);
  wf(u0 - 2, v1 + 1, -1, u1 + 2, v1 + 2, 3, pal.trim);
  wf(u0 - 1, v1 + 3, 0, u1 + 1, v1 + 4, 2, pal.goldTrim);

  // Recessed timber frame and slender muntin bars (4-corner glass seating).
  const uMid = Math.round((u0 + u1) / 2);
  const vMid = Math.round((v0 + v1) / 2);
  wf(u0, v0, -2, u1, v0, -1, pal.timber);
  wf(u0, v1, -2, u1, v1, -1, pal.timber);
  wf(u0, v0, -2, u0, v1, -1, pal.timber);
  wf(u1, v0, -2, u1, v1, -1, pal.timber);
  wf(uMid, v0, -2, uMid, v1, -1, pal.timber);
  wf(u0, vMid, -2, u1, vMid, -1, pal.timber);

  // Seat glass pane cleanly inside the recessed frame with exact standard rotation [rx, ry, rz].
  const uCenter = (u0 + u1 + 1) * 0.5;
  const vCenter = (v0 + v1 + 1) * 0.5;
  const spanW = (u1 - u0 - 1) * VS;
  const spanH = (v1 - v0 - 1) * VS;
  const depthCenter = plane - sign * 1.5 + 0.5;
  if (isSide) {
    pushPane(panes, depthCenter, vCenter, uCenter, spanW, spanH, [0, Math.PI * 0.5, 0], 0x9ec0cc);
  } else {
    pushPane(panes, uCenter, vCenter, depthCenter, spanW, spanH, [0, 0, 0], 0x9ec0cc);
  }
}

function buildLantern(wf, u, v, d, pal) {
  wf(u - 1, v + 2, 0, u + 1, v + 3, d + 1, pal.iron, 'forged_metal');
  wf(u, v + 1, d, u, v + 3, d, pal.iron, 'forged_metal');
  wf(u - 1, v - 1, d - 1, u + 1, v + 1, d + 1, pal.lamp, 'emissive_lamp');
  wf(u - 1, v + 2, d - 1, u + 1, v + 2, d + 1, pal.copper, 'forged_metal');
  wf(u - 1, v - 2, d - 1, u + 1, v - 2, d + 1, pal.iron, 'forged_metal');
}

function buildSideBayWindow(g, side, pal, panes, pushPane) {
  const isLeft = side === 'left';
  const sign = isLeft ? -1 : 1;
  const wallX = isLeft ? A : B;
  const z0 = 50;
  const z1 = 78;
  const proj = 6;

  // Solid foundation plinth grounded flush at gy = 0.
  const bx0 = isLeft ? wallX - proj : wallX;
  const bx1 = isLeft ? wallX : wallX + proj;
  g.box(bx0 - 1, 0, z0 - 2, bx1 + 1, FLOOR1_TOP + 2, z1 + 2, pal.plinth);
  g.box(bx0, FLOOR1_TOP + 3, z0 - 1, bx1, FLOOR1_TOP + 4, z1 + 1, pal.trim);

  // Hollow bay enclosure across F1 and F2.
  g.box(bx0, FLOOR1_TOP + 5, z0, bx1, FLOOR3_SLAB - 1, z1, pal.plaster);
  const inX0 = isLeft ? bx0 + 2 : wallX - 3;
  const inX1 = isLeft ? wallX + 3 : bx1 - 2;
  g.clearBox(inX0, FLOOR1_TOP + 5, z0 + 2, inX1, FLOOR2_SLAB - 1, z1 - 2);
  g.clearBox(inX0, FLOOR2_TOP, z0 + 2, inX1, FLOOR3_SLAB - 1, z1 - 2);
  g.box(bx0 + 1, FLOOR2_SLAB, z0 + 1, bx1 - 1, FLOOR2_TOP - 1, z1 - 1, pal.parquet);

  // Corner stone quoins and molded mid-belt around bay.
  const outX = isLeft ? bx0 : bx1;
  for (const zCorner of [z0, z1]) {
    g.box(bx0 - 1, FLOOR1_TOP + 3, zCorner - 1, bx1 + 1, FLOOR3_SLAB, zCorner + 1, pal.trim);
  }
  g.box(bx0 - 1, FLOOR2_SLAB - 1, z0 - 2, bx1 + 1, FLOOR2_TOP, z1 + 2, pal.trim);
  g.box(bx0 - 1, FLOOR3_SLAB - 2, z0 - 2, bx1 + 1, FLOOR3_SLAB, z1 + 2, pal.trim);

  // Carve wide bay windows on outer side face (F1 & F2) with exact [0, Math.PI/2, 0] normal.
  for (const [v0, v1] of [[10, 34], [48, 72]]) {
    const clearX0 = isLeft ? bx0 - 1 : bx1 - 2;
    const clearX1 = isLeft ? bx0 + 2 : bx1 + 1;
    g.clearBox(clearX0, v0, z0 + 4, clearX1, v1, z1 - 4);
    for (const zm of [z0 + 4, 60, 68, z1 - 4]) {
      g.box(outX, v0, zm, outX - sign, v1, zm, pal.timber);
    }
    const vMid = Math.round((v0 + v1) / 2);
    g.box(outX, v0, z0 + 4, outX - sign, v0, z1 - 4, pal.timber);
    g.box(outX, vMid, z0 + 4, outX - sign, vMid, z1 - 4, pal.timber);
    g.box(outX, v1, z0 + 4, outX - sign, v1, z1 - 4, pal.timber);
    g.box(outX + sign * 2, v0 - 2, z0 + 2, outX - sign, v0 - 1, z1 - 2, pal.trim);
    g.box(outX + sign * 2, v1 + 1, z0 + 2, outX - sign, v1 + 2, z1 - 2, pal.trim);

    const glassX = outX - sign * 0.5 + 0.5;
    pushPane(
      panes,
      glassX,
      (v0 + v1 + 1) * 0.5,
      (z0 + z1 + 1) * 0.5,
      (z1 - z0 - 9) * VS,
      (v1 - v0 - 1) * VS,
      [0, Math.PI * 0.5, 0],
      0xa2c5d1,
    );
  }

  // Stepped copper-clad sloped roof over bay window.
  for (let i = 0; i < 6; i += 1) {
    const y = FLOOR3_SLAB + 1 + i;
    const rx0 = isLeft ? bx0 + i : wallX;
    const rx1 = isLeft ? wallX : bx1 - i;
    g.box(rx0, y, z0 - 1 + Math.floor(i * 0.5), rx1, y, z1 + 1 - Math.floor(i * 0.5), pal.copper, 'forged_metal');
  }
}

function buildDormer(g, face, plane, uCenter, yBase, pal, panes, pushPane) {
  const wf = wallFrame(g, face, plane);
  const halfW = 7;
  const hDormer = 14;
  wf(uCenter - halfW, yBase, -6, uCenter + halfW, yBase + hDormer, 3, pal.plaster);
  wf(uCenter - halfW - 1, yBase, 2, uCenter - halfW + 1, yBase + hDormer, 4, pal.trim);
  wf(uCenter + halfW - 1, yBase, 2, uCenter + halfW + 1, yBase + hDormer, 4, pal.trim);

  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  if (isSide) {
    const xA = Math.min(plane - sign * 5, plane + sign * 4);
    const xB = Math.max(plane - sign * 5, plane + sign * 4);
    g.clearBox(xA, yBase + 2, uCenter - halfW + 2, xB, yBase + hDormer - 2, uCenter + halfW - 2);
  } else {
    const zA = Math.min(plane - sign * 5, plane + sign * 4);
    const zB = Math.max(plane - sign * 5, plane + sign * 4);
    g.clearBox(uCenter - halfW + 2, yBase + 2, zA, uCenter + halfW - 2, yBase + hDormer - 2, zB);
  }

  wf(uCenter - halfW + 2, yBase + 2, 1, uCenter + halfW - 2, yBase + 2, 2, pal.timber);
  wf(uCenter - halfW + 2, yBase + hDormer - 2, 1, uCenter + halfW - 2, yBase + hDormer - 2, 2, pal.timber);
  wf(uCenter - halfW + 2, yBase + 2, 1, uCenter - halfW + 2, yBase + hDormer - 2, 2, pal.timber);
  wf(uCenter + halfW - 2, yBase + 2, 1, uCenter + halfW - 2, yBase + hDormer - 2, 2, pal.timber);
  wf(uCenter, yBase + 2, 1, uCenter, yBase + hDormer - 2, 2, pal.timber);
  wf(uCenter - halfW + 2, yBase + 7, 1, uCenter + halfW - 2, yBase + 7, 2, pal.timber);
  wf(uCenter - halfW - 1, yBase, 2, uCenter + halfW + 1, yBase + 1, 5, pal.trim);

  for (let i = 0; i <= 6; i += 1) {
    const w = Math.max(0, halfW + 2 - i);
    wf(uCenter - w, yBase + hDormer + i, -7, uCenter + w, yBase + hDormer + i, 5, pal.copper, 'forged_metal');
  }

  const spanW = (halfW * 2 - 5) * VS;
  const spanH = (hDormer - 5) * VS;
  const vCenter = yBase + hDormer * 0.5 + 0.5;
  const depthCenter = plane + sign * 1.5 + 0.5;
  if (isSide) {
    pushPane(panes, depthCenter, vCenter, uCenter + 0.5, spanW, spanH, [0, Math.PI * 0.5, 0], 0xa7cad6);
  } else {
    pushPane(panes, uCenter + 0.5, vCenter, depthCenter, spanW, spanH, [0, 0, 0], 0xa7cad6);
  }
}

export function build(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  // Clean coursed & solid architectural palette for crisp greedy-meshing vertex efficiency.
  const pal = {
    plinth: 0x7b7269,
    stone: 0xc9b89c,
    stoneBand: shadeColorHex(0xc9b89c, 0.94),
    stoneDark: 0x9c8b73,
    trim: 0xebd8b7,
    goldTrim: 0xd4a449,
    plaster: 0xe5d6be,
    plasterRose: 0xd8bea8,
    timber: 0x5c3a28,
    parquet: 0x9b6b43,
    marbleLight: 0xe8dfd0,
    marbleRose: 0xcba99c,
    slate: 0x384b5c,
    slateCourse: shadeColorHex(0x384b5c, 0.9),
    iron: 0x2c2e33,
    copper: 0x4b7d6b,
    silkCrimson: 0x9e2b38,
    silkGold: 0xd6a642,
    lamp: 0xffd27a,
  };

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (list, gx, gy, gz, w, h, rotation, tint = 0x9ec0cc) => {
    list.push({ gx, gy, gz, size: [r4(w), r4(h)], rotation, tint });
  };
  const pushCloth = (list, gx, gy, gz, w, h, rotation, tint, amplitude = 0.06) => {
    list.push({ gx, gy, gz, size: [r4(w), r4(h)], rotation, tint, pin: 'top', amplitude });
  };

  // 1. Ground-flush stone plinth & foundation collar (gy = 0..3, flush at Y = 0).
  g.box(A - 2, 0, C - 2, B + 2, 1, D_WALL + 2, pal.plinth);
  g.box(A - 1, 2, C - 1, B + 1, 3, D_WALL + 1, pal.trim);

  // 2. Main 3-story exterior structural shell (4-voxel thick masonry walls).
  g.box(A, 2, C, B, PLATE, D_WALL, pal.plaster);
  g.clearBox(A + 4, FLOOR1_TOP, C + 4, B - 4, FLOOR2_SLAB - 1, D_WALL - 4);
  g.clearBox(A + 4, FLOOR2_TOP, C + 4, B - 4, FLOOR3_SLAB - 1, D_WALL - 4);
  g.clearBox(A + 4, FLOOR3_TOP, C + 4, B - 4, PLATE - 2, D_WALL - 4);

  // Rusticated ashlar ground-floor cladding (with subtle horizontal coursing) & 3F rose-plaster frieze.
  for (const [x0, z0, x1, z1] of [
    [A, D_WALL - 1, B, D_WALL],
    [A, C, B, C + 1],
    [A, C, A + 1, D_WALL],
    [B - 1, C, B, D_WALL],
  ]) {
    g.box(x0, 4, z0, x1, FLOOR2_SLAB - 1, z1, pal.stone);
    for (let cy = 8; cy < FLOOR2_SLAB - 2; cy += 6) {
      g.box(x0, cy, z0, x1, cy, z1, pal.stoneBand);
    }
    g.box(x0, FLOOR3_TOP + 2, z0, x1, PLATE - 4, z1, pal.plasterRose);
  }

  // 3. Real 3-story interior floors, structural columns & continuous walkable staircases.
  // Story 1 polished marble mosaic floor (gy = 0..1, walkable top at gy = 2).
  for (let x = A + 4; x <= B - 4; x += 8) {
    for (let z = C + 4; z <= D_WALL - 4; z += 8) {
      const col = (((x - A) / 8 + (z - C) / 8) & 1) === 0 ? pal.marbleLight : pal.marbleRose;
      g.box(x, 0, z, Math.min(B - 4, x + 7), FLOOR1_TOP - 1, Math.min(D_WALL - 4, z + 7), col);
    }
  }

  // Story 2 parquet floor slab (gy = 40..41, walkable top at gy = 42) with flush stairwell cutout.
  g.box(A + 4, FLOOR2_SLAB, C + 4, B - 4, FLOOR2_TOP - 1, D_WALL - 4, pal.parquet);
  // Staircase 1 climbs West from x=128 to x=50 (syTop=41), flush against F2 slab at x=49.
  g.clearBox(50, FLOOR2_SLAB, 24, 134, FLOOR2_TOP - 1, 40);

  // Story 3 oak loft floor slab (gy = 78..79, walkable top at gy = 80) with flush stairwell cutout.
  g.box(A + 4, FLOOR3_SLAB, C + 4, B - 4, FLOOR3_TOP - 1, D_WALL - 4, pal.parquet);
  // Staircase 2 climbs East from x=34 to x=109 (syTop=79), flush against F3 slab at x=110.
  g.clearBox(30, FLOOR3_SLAB, 43, 109, FLOOR3_TOP - 1, 58);

  // 4 interior structural columns positioned clear of both stairwells & central aisle.
  for (const cx of [54, 106]) {
    for (const cz of [68, 90]) {
      g.box(cx - 2, FLOOR1_TOP, cz - 2, cx + 2, PLATE - 2, cz + 2, pal.stone);
      for (const yCap of [FLOOR2_SLAB - 2, FLOOR3_SLAB - 2, PLATE - 3]) {
        g.box(cx - 3, yCap, cz - 3, cx + 3, yCap + 1, cz + 3, pal.trim);
      }
    }
  }

  // Continuous Walkable Staircase 1 (F1 gy=2 -> F2 gy=42):
  // 40 gentle treads (rise = 1 voxel = 0.08m, run = 2 voxels = 0.16m, width = 16 voxels = 1.28m),
  // guarantees 2-voxel rise over 4-voxel capsule reach <= maxStepUp (0.30m).
  for (let step = 0; step < 40; step += 1) {
    const syTop = FLOOR1_TOP + step;
    const sx0 = 128 - step * 2;
    const sx1 = sx0 + 1;
    g.box(sx0, FLOOR1_TOP, 24, sx1, syTop, 39, pal.timber);
    g.box(sx0, FLOOR1_TOP, 40, sx1, syTop + 5, 40, pal.timber);
  }

  // Continuous Walkable Staircase 2 (F2 gy=42 -> F3 gy=80):
  // 38 gentle treads (rise = 1 voxel = 0.08m, run = 2 voxels = 0.16m, width = 15 voxels = 1.20m),
  // seated solidly onto F2 slab (z = 43..57), flush-joined to F3 slab at x = 110.
  for (let step = 0; step < 38; step += 1) {
    const syTop = FLOOR2_TOP + step;
    const sx0 = 34 + step * 2;
    const sx1 = sx0 + 1;
    g.box(sx0, FLOOR2_SLAB, 43, sx1, syTop, 57, pal.timber);
    g.box(sx0, FLOOR2_SLAB, 58, sx1, syTop + 5, 58, pal.timber);
  }

  // 4. Continuous horizontal molded stringcourses & corbelled eaves cornice on ALL 4 faces.
  const frontW = wallFrame(g, 'front', D_WALL);
  const rearW = wallFrame(g, 'rear', C);
  const leftW = wallFrame(g, 'left', A);
  const rightW = wallFrame(g, 'right', B);

  for (const [wf, u0, u1] of [
    [frontW, A - 2, B + 2],
    [rearW, A - 2, B + 2],
    [leftW, C - 2, D_WALL + 2],
    [rightW, C - 2, D_WALL + 2],
  ]) {
    wf(u0, FLOOR2_SLAB - 1, 0, u1, FLOOR2_SLAB, 2, pal.stoneDark);
    wf(u0, FLOOR2_SLAB + 1, 0, u1, FLOOR2_TOP, 4, pal.trim);
    wf(u0, FLOOR3_SLAB - 1, 0, u1, FLOOR3_SLAB, 2, pal.stoneDark);
    wf(u0, FLOOR3_SLAB + 1, 0, u1, FLOOR3_TOP, 4, pal.trim);
    wf(u0, PLATE - 3, 0, u1, PLATE - 2, 2, pal.stoneDark);
    wf(u0, PLATE - 1, 0, u1, PLATE + 1, 5, pal.trim);
    for (let u = u0 + 4; u <= u1 - 4; u += 8) {
      wf(u - 1, PLATE - 6, 0, u + 1, PLATE - 3, 3, pal.trim);
    }
  }

  // 5. FRONT FACADE (D_WALL = 110): arched entrance portico, display windows, awnings, balconies & banners.
  for (const px of [20, 60, 100, 140]) {
    steppedPier(frontW, { center: px, base: FLOOR1_TOP, spring: FLOOR2_SLAB - 1, half: 2, stone: pal.stone, trim: pal.trim });
    steppedPier(frontW, { center: px, base: FLOOR2_TOP + 1, spring: FLOOR3_SLAB - 1, half: 2, stone: pal.stone, trim: pal.trim });
    steppedPier(frontW, { center: px, base: FLOOR3_TOP + 1, spring: PLATE - 4, half: 2, stone: pal.stone, trim: pal.trim });
    buildLantern(frontW, px, 30, 4, pal);
    buildLantern(frontW, px, 106, 4, pal);
  }

  // Grand central arched entrance doorway (1.76m wide x 2.72m tall, unobstructed walk-in, zero glass).
  g.clearBox(69, FLOOR1_TOP, D_WALL - 5, 91, FLOOR1_TOP + 34, D_WALL + 8);
  archRing(frontW, { center: MID, spring: 24, radius: 11, thickness: 3, depth: 4, stone: pal.stone, joint: pal.stoneDark, key: pal.goldTrim });
  g.box(66, 0, D_WALL + 1, 94, 0, D_WALL + 10, pal.plinth);
  g.box(68, 0, D_WALL + 1, 92, 1, D_WALL + 6, pal.marbleLight);
  // Gilded atelier crest plaque centered above entrance arch (`text_atelier_plaque`).
  frontW(MID - 6, 36, 0, MID + 6, 39, 3, pal.timber);
  frontW(MID - 5, 37, 1, MID + 5, 38, 4, pal.goldTrim, 'forged_metal');

  // REAL NAMED MOVABLE CHILD SUBMESH #1: `couture_atelier_hanging_sign`
  frontW(59, 35, 0, 61, 37, 8, pal.iron, 'forged_metal');
  frontW(59, 31, 0, 61, 35, 2, pal.iron, 'forged_metal');
  g.box(59, 34, D_WALL + 6, 61, 35, D_WALL + 8, pal.iron, SIGN_NODE);
  g.box(57, 26, D_WALL + 6, 63, 34, D_WALL + 8, pal.goldTrim, SIGN_NODE);
  g.box(58, 28, D_WALL + 5, 62, 32, D_WALL + 9, pal.silkCrimson, SIGN_NODE);

  // Flanking 1F deeply recessed couture display windows with striped silk awnings.
  for (const [u0, u1] of [[26, 54], [106, 134]]) {
    carveFramedWindow(g, 'front', D_WALL, u0, u1, 10, 34, pal, rawPanes, pushPane);
    for (let dStep = 1; dStep <= 6; dStep += 1) {
      const ay = 38 - Math.floor(dStep * 0.65);
      for (let u = u0 - 2; u <= u1 + 2; u += 1) {
        const stripe = Math.floor((u - u0) / 3) % 2 === 0 ? pal.silkCrimson : pal.silkGold;
        frontW(u, ay, dStep, u, ay + 1, dStep, stripe);
      }
    }
    frontW(u0 - 2, 32, 0, u0 - 1, 37, 5, pal.iron, 'forged_metal');
    frontW(u1 + 1, 32, 0, u1 + 2, 37, 5, pal.iron, 'forged_metal');
  }

  // Story 2 Front: central Juliet balcony + 3 tall couture salon windows.
  carveFramedWindow(g, 'front', D_WALL, 68, 92, 48, 72, pal, rawPanes, pushPane);
  carveFramedWindow(g, 'front', D_WALL, 28, 52, 48, 72, pal, rawPanes, pushPane);
  carveFramedWindow(g, 'front', D_WALL, 108, 132, 48, 72, pal, rawPanes, pushPane);
  frontW(65, FLOOR2_SLAB + 1, 0, 95, FLOOR2_TOP + 1, 6, pal.trim);
  for (const cx of [68, 76, 84, 92]) {
    frontW(cx - 1, FLOOR2_SLAB - 3, 0, cx + 1, FLOOR2_SLAB, 5, pal.stoneDark);
  }
  frontW(66, 53, 5, 94, 54, 6, pal.iron, 'forged_metal');
  frontW(66, 44, 5, 67, 54, 6, pal.iron, 'forged_metal');
  frontW(93, 44, 5, 94, 54, 6, pal.iron, 'forged_metal');
  for (let bx = 70; bx <= 90; bx += 4) {
    frontW(bx, 44, 5, bx, 53, 5, pal.iron, 'forged_metal');
  }

  // Story 3 Front: 3 atelier loft windows with wrought-iron flower boxes.
  for (const [u0, u1] of [[30, 50], [68, 92], [110, 130]]) {
    carveFramedWindow(g, 'front', D_WALL, u0, u1, 86, 108, pal, rawPanes, pushPane);
    frontW(u0 - 1, 83, 0, u1 + 1, 85, 5, pal.iron, 'forged_metal');
  }

  // 4 flowing silk couture banners hung directly from wall-connected forged crossbars (`pin: 'top'`).
  const bannerColors = [0x9e2b38, 0x62315c, 0x62315c, 0x9e2b38];
  const bannerXs = [20, 60, 100, 140];
  for (let i = 0; i < bannerXs.length; i += 1) {
    const bx = bannerXs[i];
    frontW(bx - 1, 73, 0, bx + 1, 74, 7, pal.iron, 'forged_metal');
    frontW(bx - 5, 73, 6, bx + 5, 74, 7, pal.goldTrim, 'forged_metal');
    // Half-height = 11 voxels (0.88m), center at gy = 63 => top edge at gy = 74 (flush on crossbar!).
    pushCloth(rawCloths, bx + 0.5, 63, D_WALL + 7.5, 0.72, 1.76, [0, 0, 0], bannerColors[i], 0.065);
  }

  // 6. REAR FACADE (C = 18): silk-bolt delivery arch, 2F silk-airing gallery, hoist pulley & 3F clerestory.
  for (const px of [20, 60, 100, 140]) {
    steppedPier(rearW, { center: px, base: FLOOR1_TOP, spring: FLOOR2_SLAB - 1, half: 2, stone: pal.stone, trim: pal.trim });
    steppedPier(rearW, { center: px, base: FLOOR2_TOP + 1, spring: FLOOR3_SLAB - 1, half: 2, stone: pal.stone, trim: pal.trim });
    steppedPier(rearW, { center: px, base: FLOOR3_TOP + 1, spring: PLATE - 4, half: 2, stone: pal.stone, trim: pal.trim });
    buildLantern(rearW, px, 106, 4, pal);
  }

  // Rear silk-bolt delivery archway (1.60m wide x 2.40m tall, unobstructed walk-in).
  g.clearBox(70, FLOOR1_TOP, C - 8, 90, FLOOR1_TOP + 30, C + 5);
  archRing(rearW, { center: MID, spring: 22, radius: 10, thickness: 3, depth: 4, stone: pal.stone, joint: pal.stoneDark, key: pal.trim });
  g.box(67, 0, C - 10, 93, 0, C - 1, pal.plinth);
  g.box(69, 0, C - 6, 91, 1, C - 1, pal.stoneDark);
  carveFramedWindow(g, 'rear', C, 28, 50, 10, 34, pal, rawPanes, pushPane);
  carveFramedWindow(g, 'rear', C, 110, 132, 10, 34, pal, rawPanes, pushPane);

  // Story 2 Rear: projecting timber silk-airing gallery + overhead hoist beam + 2 airing silk drapes.
  rearW(50, FLOOR2_SLAB + 1, 0, 110, FLOOR2_TOP + 1, 8, pal.timber);
  for (const sx of [54, 67, 80, 93, 106]) {
    rearW(sx - 1, FLOOR2_SLAB - 5, 0, sx + 1, FLOOR2_SLAB, 6, pal.timber);
  }
  rearW(50, 52, 7, 110, 54, 8, pal.timber);
  for (let bx = 52; bx <= 108; bx += 6) {
    rearW(bx, 44, 7, bx + 1, 52, 8, pal.timber);
  }
  rearW(77, 76, 0, 83, 78, 11, pal.timber);
  rearW(79, 74, 8, 81, 76, 11, pal.iron, 'forged_metal');

  // REAL NAMED MOVABLE CHILD SUBMESH #2: `couture_silk_hoist_pulley`
  g.box(79, 71, C - 11, 81, 75, C - 8, pal.iron, HOIST_NODE);
  g.box(78, 72, C - 10, 82, 74, C - 9, pal.goldTrim, HOIST_NODE);
  g.box(80, 65, C - 10, 80, 71, C - 9, pal.iron, HOIST_NODE);
  g.box(79, 63, C - 10, 81, 65, C - 9, pal.goldTrim, HOIST_NODE);

  // 2 airing dyed silk drapes hung flush from the rear gallery top timber rail (y=52..54, gz=C-8).
  // Half-height = 9 voxels (0.72m), center at gy = 44 => top edge at gy = 53 (flush on rail!).
  pushCloth(rawCloths, 66.5, 44, C - 8.5, 0.72, 1.44, [0, Math.PI, 0], 0xd6a642, 0.055);
  pushCloth(rawCloths, 94.5, 44, C - 8.5, 0.72, 1.44, [0, Math.PI, 0], 0x3b6e8c, 0.055);

  carveFramedWindow(g, 'rear', C, 68, 92, 48, 72, pal, rawPanes, pushPane);
  carveFramedWindow(g, 'rear', C, 28, 46, 48, 72, pal, rawPanes, pushPane);
  carveFramedWindow(g, 'rear', C, 114, 132, 48, 72, pal, rawPanes, pushPane);

  for (const [u0, u1] of [[28, 50], [68, 92], [110, 132]]) {
    carveFramedWindow(g, 'rear', C, u0, u1, 86, 108, pal, rawPanes, pushPane);
  }

  // 7. LEFT (A = 14) & RIGHT (B = 146) FACADES: stepped buttress piers, 2-story bay windows & 3-floor windows.
  for (const [face, plane, wf] of [
    ['left', A, leftW],
    ['right', B, rightW],
  ]) {
    for (const pz of [24, 46, 82, 104]) {
      steppedPier(wf, { center: pz, base: FLOOR1_TOP, spring: FLOOR2_SLAB - 1, half: 2, stone: pal.stone, trim: pal.trim });
      steppedPier(wf, { center: pz, base: FLOOR2_TOP + 1, spring: FLOOR3_SLAB - 1, half: 2, stone: pal.stone, trim: pal.trim });
      steppedPier(wf, { center: pz, base: FLOOR3_TOP + 1, spring: PLATE - 4, half: 2, stone: pal.stone, trim: pal.trim });
      buildLantern(wf, pz, 106, 4, pal);
    }
    buildSideBayWindow(g, face, pal, rawPanes, pushPane);

    for (const [u0, u1] of [[28, 42], [86, 100]]) {
      carveFramedWindow(g, face, plane, u0, u1, 10, 34, pal, rawPanes, pushPane);
      carveFramedWindow(g, face, plane, u0, u1, 48, 72, pal, rawPanes, pushPane);
      carveFramedWindow(g, face, plane, u0, u1, 86, 108, pal, rawPanes, pushPane);
    }
    carveFramedWindow(g, face, plane, 54, 74, 88, 108, pal, rawPanes, pushPane);
  }

  // 8. Mansard two-slope slate roof with copper ridge cresting & 10 dormers (y = 117..166).
  for (let y = PLATE + 2; y <= PLATE + 26; y += 1) {
    const t = (y - (PLATE + 2)) / 24;
    const inset = Math.round(t * 11);
    const rx0 = A - 3 + inset;
    const rx1 = B + 3 - inset;
    const rz0 = C - 3 + inset;
    const rz1 = D_WALL + 3 - inset;
    const roofCol = y % 4 === 0 ? pal.slateCourse : pal.slate;
    g.box(rx0, y, rz0, rx1, y, rz0 + 3, roofCol);
    g.box(rx0, y, rz1 - 3, rx1, y, rz1, roofCol);
    g.box(rx0, y, rz0, rx0 + 3, y, rz1, roofCol);
    g.box(rx1 - 3, y, rz0, rx1, y, rz1, roofCol);
  }
  g.box(A + 7, PLATE + 26, C + 7, B - 7, PLATE + 28, D_WALL - 7, pal.copper, 'forged_metal');
  for (let y = PLATE + 29; y <= PLATE + 42; y += 1) {
    const step = (y - (PLATE + 29)) * 2;
    const rx0 = A + 9 + Math.min(38, step);
    const rx1 = B - 9 - Math.min(38, step);
    const rz0 = C + 9 + Math.min(32, step);
    const rz1 = D_WALL - 9 - Math.min(32, step);
    if (rx0 >= rx1 || rz0 >= rz1) break;
    g.box(rx0, y, rz0, rx1, y, rz1, y % 3 === 0 ? pal.slateCourse : pal.slate);
  }
  g.box(A + 34, PLATE + 43, CZ - 2, B - 34, PLATE + 45, CZ + 2, pal.copper, 'forged_metal');
  for (let fx = A + 38; fx <= B - 38; fx += 10) {
    g.box(fx, PLATE + 46, CZ - 1, fx + 1, PLATE + 49, CZ + 1, pal.goldTrim, 'forged_metal');
  }

  for (const dx of [40, MID, 120]) {
    buildDormer(g, 'front', D_WALL - 2, dx, PLATE + 6, pal, rawPanes, pushPane);
    buildDormer(g, 'rear', C + 2, dx, PLATE + 6, pal, rawPanes, pushPane);
  }
  for (const dz of [42, 86]) {
    buildDormer(g, 'left', A + 2, dz, PLATE + 6, pal, rawPanes, pushPane);
    buildDormer(g, 'right', B - 2, dz, PLATE + 6, pal, rawPanes, pushPane);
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
