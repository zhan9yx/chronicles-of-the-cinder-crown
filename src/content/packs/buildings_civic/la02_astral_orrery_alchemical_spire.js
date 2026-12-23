/**
 * @file src/content/packs/buildings_civic/la02_astral_orrery_alchemical_spire.js
 * Session 4 LA02 Batch B - c1_civic_astral_orrery_alchemical_spire (星象浑天炼金高塔, 真实 4 层).
 * Independent V3 Mastercraft module at 1/16m lattice, GRADE = 14 (minY = -0.875m),
 * full 4-face Gothic-astronomical relief, true hollow alchemical distillation chimney,
 * cantilevered stargazing balconies, octagonal copper-slate dome with brass armillary finial,
 * true glass panes, and 4 walkable stories.
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_civic_astral_orrery_alchemical_spire';

const VS = 1 / 16;
const W = 160;
const H = 256;
const D = 160;

const A = 24;
const B = 136;
const C = 24;
const D_WALL = 136;
const MID = 80;
const GRADE = 14;
const PLATE = 190;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'astral_orrery_alchemical_spire',
  category: 'building',
  stories: 4,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([2.625, 2.625, 2.625, 2.5625]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0,
    z: (D_WALL - MID) * VS,
    widthMeters: 24 * VS,
    heightMeters: 36 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_astral_reception_hall',
      name: '一层星象迎宾与药剂接待厅',
      story: 1,
      floorY: 0,
      ceilingY: 2.625,
      bounds: Object.freeze({
        minX: (A + 5 - MID) * VS,
        maxX: (B - 5 - MID) * VS,
        minZ: (C + 5 - MID) * VS,
        maxZ: (D_WALL - 5 - MID) * VS,
      }),
    }),
    Object.freeze({
      id: 'second_alchemical_distillation_chamber',
      name: '二层炼金蒸馏与药草密室',
      story: 2,
      floorY: 2.8125,
      ceilingY: 5.4375,
      bounds: Object.freeze({
        minX: (A + 5 - MID) * VS,
        maxX: (B - 5 - MID) * VS,
        minZ: (C + 5 - MID) * VS,
        maxZ: (D_WALL - 5 - MID) * VS,
      }),
    }),
    Object.freeze({
      id: 'third_star_chart_archive_instrument_room',
      name: '三层星图档案与黄铜仪器室',
      story: 3,
      floorY: 5.625,
      ceilingY: 8.25,
      bounds: Object.freeze({
        minX: (A + 5 - MID) * VS,
        maxX: (B - 5 - MID) * VS,
        minZ: (C + 5 - MID) * VS,
        maxZ: (D_WALL - 5 - MID) * VS,
      }),
    }),
    Object.freeze({
      id: 'fourth_octagonal_orrery_observatory_dome',
      name: '四层顶层八角观星浑天仪穹顶厅',
      story: 4,
      floorY: 8.4375,
      ceilingY: 11.0,
      bounds: Object.freeze({
        minX: (A + 5 - MID) * VS,
        maxX: (B - 5 - MID) * VS,
        minZ: (C + 5 - MID) * VS,
        maxZ: (D_WALL - 5 - MID) * VS,
      }),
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
  for (let y = 0; y < Y; y++) {
    const yOff = y * strideY;
    for (let z = 0; z < Z; z++) {
      const zOff = yOff + z * X;
      for (let x = 0; x < X; x++) {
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

function carveLancetWindow(g, face, plane, u0, u1, v0, v1, pal, panes, pushPane) {
  const wf = wallFrame(g, face, plane);
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const uMid = Math.round((u0 + u1) / 2);
  const halfW = Math.floor((u1 - u0) / 2);
  const springY = v1 - Math.min(6, Math.max(3, Math.floor(halfW * 0.7)));

  // Clear full wall thickness with pointed Gothic lancet arch top.
  for (let u = u0; u <= u1; u++) {
    const du = Math.abs(u - uMid);
    const archRise = Math.round((1 - du / Math.max(1, halfW + 1)) * (v1 - springY));
    const topY = springY + archRise;
    if (isSide) {
      const xA = Math.min(plane - sign * 5, plane + sign * 2);
      const xB = Math.max(plane - sign * 5, plane + sign * 2);
      g.clearBox(xA, v0, u, xB, topY, u);
    } else {
      const zA = Math.min(plane - sign * 5, plane + sign * 2);
      const zB = Math.max(plane - sign * 5, plane + sign * 2);
      g.clearBox(u, v0, zA, u, topY, zB);
    }
    // Pointed stone hood molding over arch.
    wf(u, topY + 1, 0, u, topY + 2, 4, pal.trim);
  }

  // Molded sill & brackets.
  wf(u0 - 3, v0 - 3, -1, u1 + 3, v0 - 1, 4, pal.trim);
  wf(u0 - 2, v0 - 5, 0, u0, v0 - 4, 3, pal.stoneDark);
  wf(u1, v0 - 5, 0, u1 + 2, v0 - 4, 3, pal.stoneDark);

  // Projecting jamb shafts.
  wf(u0 - 2, v0, -1, u0 - 1, springY + 1, 3, pal.trim);
  wf(u1 + 1, v0, -1, u1 + 2, springY + 1, 3, pal.trim);
  // Finial keystone at pointed apex.
  wf(uMid - 1, v1 + 2, 1, uMid + 1, v1 + 4, 5, pal.brass, 'forged_metal');

  // Recessed iron-and-brass Gothic mullions.
  const vMid = Math.round((v0 + springY) / 2);
  wf(uMid, v0, -2, uMid, v1 - 1, -1, pal.iron, 'forged_metal');
  wf(u0, vMid, -2, u1, vMid, -1, pal.iron, 'forged_metal');
  wf(u0, v0, -2, u1, v0, -1, pal.iron, 'forged_metal');

  // Register true glass pane.
  const uCenter = (u0 + u1) / 2;
  const vCenter = (v0 + springY + 2) / 2;
  const spanW = (u1 - u0 + 1) * VS;
  const spanH = (springY + 2 - v0 + 1) * VS;
  const depthPlane = plane - sign * 2;
  if (isSide) {
    pushPane(panes, depthPlane, vCenter, uCenter, spanW, spanH, Math.PI / 2, 0x8bb6d4);
  } else {
    pushPane(panes, uCenter, vCenter, depthPlane, spanW, spanH, 0, 0x8bb6d4);
  }
}

function buildStarLantern(wf, u, v, d, pal) {
  wf(u - 1, v + 3, 1, u + 1, v + 4, d + 1, pal.brass, 'forged_metal');
  wf(u, v + 2, d, u, v + 4, d, pal.brass, 'forged_metal');
  wf(u - 1, v - 1, d - 1, u + 1, v + 1, d + 1, pal.lamp, 'emissive_lamp');
  wf(u - 1, v + 2, d - 1, u + 1, v + 2, d + 1, pal.brass, 'forged_metal');
  wf(u - 1, v - 2, d - 1, u + 1, v - 2, d + 1, pal.iron, 'forged_metal');
}

function buildStargazingBalcony(wf, u0, u1, yFloor, pal) {
  // Projecting stone deck & stepped corbel brackets.
  wf(u0, yFloor, 1, u1, yFloor + 3, 9, pal.trim);
  for (let u = u0 + 3; u <= u1 - 3; u += 10) {
    wf(u - 1, yFloor - 5, 1, u + 1, yFloor - 1, 7, pal.stoneDark);
    wf(u - 1, yFloor - 3, 4, u + 1, yFloor - 1, 8, pal.trim);
  }
  // Wrought-iron balustrade with brass astral corner finials.
  wf(u0 + 1, yFloor + 14, 8, u1 - 1, yFloor + 15, 9, pal.brass, 'forged_metal');
  wf(u0 + 1, yFloor + 4, 8, u0 + 2, yFloor + 16, 9, pal.iron, 'forged_metal');
  wf(u1 - 2, yFloor + 4, 8, u1 - 1, yFloor + 16, 9, pal.iron, 'forged_metal');
  wf(u0 + 1, yFloor + 16, 8, u0 + 2, yFloor + 18, 9, pal.brass, 'forged_metal');
  wf(u1 - 2, yFloor + 16, 8, u1 - 1, yFloor + 18, 9, pal.brass, 'forged_metal');
  for (let u = u0 + 5; u <= u1 - 5; u += 4) {
    wf(u, yFloor + 4, 8, u, yFloor + 13, 8, pal.iron, 'forged_metal');
  }
  // Side return railings.
  for (const uSide of [u0 + 1, u1 - 1]) {
    wf(uSide, yFloor + 14, 1, uSide, yFloor + 15, 8, pal.brass, 'forged_metal');
    wf(uSide, yFloor + 4, 4, uSide, yFloor + 13, 4, pal.iron, 'forged_metal');
  }
}

function buildDomeDormer(g, face, plane, uCenter, yBase, pal, panes, pushPane) {
  const wf = wallFrame(g, face, plane);
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const halfW = 8;
  const hDormer = 16;

  wf(uCenter - halfW, yBase, -8, uCenter + halfW, yBase + hDormer, 4, pal.stone);
  wf(uCenter - halfW - 1, yBase, 3, uCenter - halfW + 1, yBase + hDormer, 5, pal.trim);
  wf(uCenter + halfW - 1, yBase, 3, uCenter + halfW + 1, yBase + hDormer, 5, pal.trim);

  if (isSide) {
    const xA = Math.min(plane - sign * 7, plane + sign * 5);
    const xB = Math.max(plane - sign * 7, plane + sign * 5);
    g.clearBox(xA, yBase + 2, uCenter - halfW + 3, xB, yBase + hDormer - 2, uCenter + halfW - 3);
  } else {
    const zA = Math.min(plane - sign * 7, plane + sign * 5);
    const zB = Math.max(plane - sign * 7, plane + sign * 5);
    g.clearBox(uCenter - halfW + 3, yBase + 2, zA, uCenter + halfW - 3, yBase + hDormer - 2, zB);
  }

  wf(uCenter, yBase + 2, 2, uCenter, yBase + hDormer - 2, 3, pal.brass, 'forged_metal');
  wf(uCenter - halfW + 3, yBase + 8, 2, uCenter + halfW - 3, yBase + 8, 3, pal.brass, 'forged_metal');
  wf(uCenter - halfW - 1, yBase, 3, uCenter + halfW + 1, yBase + 1, 6, pal.trim);

  for (let i = 0; i <= 7; i++) {
    const w = Math.max(0, halfW + 2 - i);
    wf(uCenter - w, yBase + hDormer + i, -9, uCenter + w, yBase + hDormer + i, 6, pal.copper, 'forged_metal');
  }

  const spanW = (halfW * 2 - 5) * VS;
  const spanH = (hDormer - 4) * VS;
  const vCenter = yBase + hDormer / 2;
  const depthPlane = plane + sign * 2;
  if (isSide) {
    pushPane(panes, depthPlane, vCenter, uCenter, spanW, spanH, Math.PI / 2, 0x99c6e4);
  } else {
    pushPane(panes, uCenter, vCenter, depthPlane, spanW, spanH, 0, 0x99c6e4);
  }
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  const pal = {
    plinth: 0x5c606c,
    stone: paint('ashlar', 0x8f94a1),
    stoneLight: paint('ashlar', 0xb3b7c2),
    stoneDark: paint('ashlar', 0x676b78),
    trim: 0xd9d5c8,
    plaster: paint('plaster', 0xc9c6bc),
    floorStone: 0xb6b2a6,
    floorSlate: 0x6f7585,
    timber: 0x5c3e2b,
    slate: 0x2d3a4b,
    copper: 0x3b7670,
    brass: 0xcfa042,
    iron: 0x282b33,
    lamp: 0xffd982,
  };

  const rawPanes = [];
  const pushPane = (list, gx, gy, gz, w, h, rotY = 0, tint = 0x8bb6d4) => {
    list.push({ gx, gy, gz, size: [w, h], rotY, tint });
  };

  // 1. Solid deep stone foundation & sloped plinth (gy = 0 .. GRADE) across full tower & wing footprints.
  g.box(A - 5, 0, C - 5, B + 5, GRADE - 4, D_WALL + 5, pal.plinth);
  g.box(A - 3, GRADE - 3, C - 3, B + 3, GRADE, D_WALL + 3, pal.stoneDark);
  g.box(A - 1, GRADE + 1, C - 1, B + 1, GRADE + 3, D_WALL + 1, pal.trim);

  // 2. Main 4-story vertical masonry tower shell (5-voxel thick walls).
  g.box(A, GRADE + 1, C, B, PLATE, D_WALL, pal.stone);
  // Carve hollow interior across all 4 stories.
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, 56, D_WALL - 5);
  g.clearBox(A + 5, 60, C + 5, B - 5, 101, D_WALL - 5);
  g.clearBox(A + 5, 105, C + 5, B - 5, 146, D_WALL - 5);
  g.clearBox(A + 5, 150, C + 5, B - 5, PLATE - 2, D_WALL - 5);

  // Upper-story lighter ashlar dressing on Story 3 and Story 4 for vertical visual cadence.
  for (const [x0, z0, x1, z1] of [
    [A, D_WALL - 1, B, D_WALL],
    [A, C, B, C + 1],
    [A, C, A + 1, D_WALL],
    [B - 1, C, B, D_WALL],
  ]) {
    g.box(x0, 106, z0, x1, PLATE - 5, z1, pal.stoneLight);
  }

  // 3. Real 4-story walkable floor slabs, structural columns, and sequential staircases.
  // Story 1 star-compass stone floor (y = 14).
  for (let x = A + 5; x <= B - 5; x += 8) {
    for (let z = C + 5; z <= D_WALL - 5; z += 8) {
      const col = (((x - A) / 8 + (z - C) / 8) & 1) === 0 ? pal.floorStone : pal.floorSlate;
      g.box(x, GRADE, z, Math.min(B - 5, x + 7), GRADE, Math.min(D_WALL - 5, z + 7), col);
    }
  }
  // Story 2 floor slab (y = 57..59) with East stairwell cutout.
  g.box(A + 5, 57, C + 5, B - 5, 59, D_WALL - 5, pal.floorStone);
  g.clearBox(112, 57, 42, 128, 59, 92);

  // Story 3 floor slab (y = 102..104) with North stairwell cutout.
  g.box(A + 5, 102, C + 5, B - 5, 104, D_WALL - 5, pal.floorStone);
  g.clearBox(42, 102, 32, 92, 104, 48);

  // Story 4 observatory floor slab (y = 147..149) with West stairwell cutout.
  g.box(A + 5, 147, C + 5, B - 5, 149, D_WALL - 5, pal.floorSlate);
  g.clearBox(32, 147, 66, 48, 149, 116);

  // 4 interior structural stone piers rising cleanly through all 4 stories.
  for (const cx of [58, 102]) {
    for (const cz of [58, 102]) {
      g.box(cx - 2, GRADE + 1, cz - 2, cx + 2, PLATE - 2, cz + 2, pal.stoneDark);
      for (const yCap of [54, 99, 144, 186]) {
        g.box(cx - 3, yCap, cz - 3, cx + 3, yCap + 2, cz + 3, pal.trim);
      }
    }
  }

  // Staircase 1 (F1 -> F2, East side climbing North: z = 88 -> 46).
  for (let s = 0; s < 22; s++) {
    const sy = GRADE + 1 + s * 2;
    const sz = 88 - s * 2;
    g.box(114, sy, sz - 1, 126, sy + 1, sz, pal.timber);
    if (s % 4 === 0) g.box(114, sy + 2, sz, 115, sy + 10, sz, pal.iron, 'forged_metal');
  }
  // Staircase 2 (F2 -> F3, North side climbing West: x = 88 -> 46).
  for (let s = 0; s < 22; s++) {
    const sy = 60 + s * 2;
    const sx = 88 - s * 2;
    g.box(sx - 1, sy, 34, sx, sy + 1, 46, pal.timber);
    if (s % 4 === 0) g.box(sx, sy + 2, 46, sx, sy + 10, 47, pal.iron, 'forged_metal');
  }
  // Staircase 3 (F3 -> F4, West side climbing South: z = 68 -> 110).
  for (let s = 0; s < 22; s++) {
    const sy = 105 + s * 2;
    const sz = 68 + s * 2;
    g.box(34, sy, sz, 46, sy + 1, sz + 1, pal.timber);
    if (s % 4 === 0) g.box(46, sy + 2, sz, 47, sy + 10, sz, pal.iron, 'forged_metal');
  }

  // 4. Continuous story belt stringcourses, brass astral rings, and corbelled cornice on ALL 4 faces.
  const frontW = wallFrame(g, 'front', D_WALL);
  const rearW = wallFrame(g, 'rear', C);
  const leftW = wallFrame(g, 'left', A);
  const rightW = wallFrame(g, 'right', B);

  for (const wf of [frontW, rearW, leftW, rightW]) {
    for (const yBelt of [56, 101, 146]) {
      wf(A - 2, yBelt, 0, B + 2, yBelt + 1, 3, pal.stoneDark);
      wf(A - 2, yBelt + 2, 0, B + 2, yBelt + 3, 5, pal.trim);
      wf(A - 1, yBelt + 4, 1, B + 1, yBelt + 4, 4, pal.brass, 'forged_metal');
    }
    // Top corbelled observatory cornice at PLATE = 190.
    wf(A - 3, 186, 0, B + 3, 187, 3, pal.stoneDark);
    wf(A - 3, 188, 0, B + 3, 190, 6, pal.trim);
    for (let u = A + 2; u <= B - 2; u += 8) {
      wf(u - 1, 182, 1, u + 1, 186, 4, pal.trim);
    }
    // Stepped buttress piers on all 4 faces across all 4 stories.
    for (const pu of [28, 60, 100, 132]) {
      steppedPier(wf, { center: pu, base: GRADE + 1, spring: 55, half: 3, stone: pal.stoneDark, trim: pal.trim });
      steppedPier(wf, { center: pu, base: 61, spring: 100, half: 3, stone: pal.stone, trim: pal.trim });
      steppedPier(wf, { center: pu, base: 106, spring: 145, half: 3, stone: pal.stone, trim: pal.trim });
      steppedPier(wf, { center: pu, base: 151, spring: 185, half: 3, stone: pal.stoneLight, trim: pal.trim });
      buildStarLantern(wf, pu, 179, 5, pal);
    }
  }

  // 5. FRONT FACADE (d = 136): Gothic arched entrance portico, 2F stargazing balcony, 4-story lancet windows.
  g.clearBox(68, GRADE + 1, D_WALL - 6, 92, 48, D_WALL + 4);
  archRing(frontW, { center: MID, spring: 36, radius: 12, thickness: 4, depth: 5, stone: pal.stoneLight, joint: pal.stoneDark, key: pal.brass });
  g.box(64, 0, D_WALL + 1, 96, GRADE, D_WALL + 9, pal.plinth);
  g.box(66, GRADE - 1, D_WALL + 1, 94, GRADE, D_WALL + 6, pal.trim);
  buildStarLantern(frontW, 60, 44, 5, pal);
  buildStarLantern(frontW, 100, 44, 5, pal);

  // Story 1 flanking windows.
  carveLancetWindow(g, 'front', D_WALL, 36, 52, 22, 48, pal, rawPanes, pushPane);
  carveLancetWindow(g, 'front', D_WALL, 108, 124, 22, 48, pal, rawPanes, pushPane);
  // Story 2 stargazing balcony + 3 lancet windows.
  buildStargazingBalcony(frontW, 56, 104, 57, pal);
  carveLancetWindow(g, 'front', D_WALL, 36, 52, 66, 94, pal, rawPanes, pushPane);
  carveLancetWindow(g, 'front', D_WALL, 68, 92, 66, 95, pal, rawPanes, pushPane);
  carveLancetWindow(g, 'front', D_WALL, 108, 124, 66, 94, pal, rawPanes, pushPane);
  // Story 3 & Story 4 lancet windows.
  for (const [v0, v1] of [[111, 139], [155, 180]]) {
    carveLancetWindow(g, 'front', D_WALL, 36, 52, v0, v1, pal, rawPanes, pushPane);
    carveLancetWindow(g, 'front', D_WALL, 68, 92, v0, v1, pal, rawPanes, pushPane);
    carveLancetWindow(g, 'front', D_WALL, 108, 124, v0, v1, pal, rawPanes, pushPane);
  }

  // 6. REAR FACADE (c = 24): 4-story lancet windows + Story 3 telescope balcony.
  buildStargazingBalcony(rearW, 56, 104, 102, pal);
  for (const [v0, v1] of [[22, 48], [66, 94], [111, 139], [155, 180]]) {
    carveLancetWindow(g, 'rear', C, 36, 52, v0, v1, pal, rawPanes, pushPane);
    carveLancetWindow(g, 'rear', C, 68, 92, v0, v1, pal, rawPanes, pushPane);
    carveLancetWindow(g, 'rear', C, 108, 124, v0, v1, pal, rawPanes, pushPane);
  }

  // 7. LEFT FACADE (a = 24): Attached alchemical distillation chimney with TRUE HOLLOW FLUE BORE + flanking lancets.
  // Solid grounded chimney base (gy = 0..60) stepping inward up to y = 216.
  g.box(11, 0, 68, A, 60, 92, pal.plinth);
  g.box(12, 61, 70, A, 148, 90, pal.stoneDark);
  g.box(13, 149, 72, A, 214, 88, pal.stone);
  // Molded stone cap & brass tension bands around chimney.
  g.box(11, 213, 70, A + 1, 216, 90, pal.trim);
  for (const yb of [60, 105, 150, 190]) {
    g.box(11, yb, 69, A, yb + 2, 91, pal.brass, 'forged_metal');
  }
  // TRUE HOLLOW FLUE BORE open cleanly through the top (no baked flame/smoke).
  g.clearBox(16, 20, 76, 20, 217, 84);
  // Alchemical furnace hearth opening into Story 1 & Story 2 interior.
  g.clearBox(20, GRADE + 2, 76, A + 6, 34, 84);
  g.clearBox(20, 64, 76, A + 6, 78, 84);

  for (const [v0, v1] of [[22, 48], [66, 94], [111, 139], [155, 180]]) {
    carveLancetWindow(g, 'left', A, 36, 52, v0, v1, pal, rawPanes, pushPane);
    carveLancetWindow(g, 'left', A, 108, 124, v0, v1, pal, rawPanes, pushPane);
  }

  // 8. RIGHT FACADE (b = 136): Story 2 & Story 3 stargazing balconies + full 4-story lancet bays.
  buildStargazingBalcony(rightW, 56, 104, 57, pal);
  buildStargazingBalcony(rightW, 56, 104, 102, pal);
  for (const [v0, v1] of [[22, 48], [66, 94], [111, 139], [155, 180]]) {
    carveLancetWindow(g, 'right', B, 36, 52, v0, v1, pal, rawPanes, pushPane);
    carveLancetWindow(g, 'right', B, 68, 92, v0, v1, pal, rawPanes, pushPane);
    carveLancetWindow(g, 'right', B, 108, 124, v0, v1, pal, rawPanes, pushPane);
  }

  // 9. Octagonal copper-and-slate observatory dome (y = 191..232) + 4 observatory dormers.
  for (let y = 191; y <= 232; y++) {
    const t = (y - 191) / 41;
    // Graceful ogival dome curve.
    const rad = Math.max(6, Math.round(56 * Math.cos(t * Math.PI * 0.47)));
    const oct = Math.round(rad * 1.414);
    for (let x = MID - rad; x <= MID + rad; x++) {
      for (let z = MID - rad; z <= MID + rad; z++) {
        const ax = Math.abs(x - MID);
        const az = Math.abs(z - MID);
        if (ax + az > oct) continue;
        // Hollow dome shell (4 voxels thick) so Story 4 opens up into the dome vault.
        const isShell = ax >= rad - 3 || az >= rad - 3 || ax + az >= oct - 3 || y >= 229;
        if (!isShell) continue;
        const isRib = Math.abs(ax - az) <= 1 || ax <= 1 || az <= 1;
        g.set(x, y, z, isRib ? pal.copper : pal.slate, isRib ? 'forged_metal' : 1);
      }
    }
  }

  // 4-way observatory dormer windows piercing the lower dome drum.
  buildDomeDormer(g, 'front', D_WALL - 6, MID, 195, pal, rawPanes, pushPane);
  buildDomeDormer(g, 'rear', C + 6, MID, 195, pal, rawPanes, pushPane);
  buildDomeDormer(g, 'left', A + 6, MID, 195, pal, rawPanes, pushPane);
  buildDomeDormer(g, 'right', B - 6, MID, 195, pal, rawPanes, pushPane);

  // 10. Crowning Brass Armillary Orrery Spire Finial (y = 232..254).
  g.box(MID - 5, 231, MID - 5, MID + 5, 234, MID + 5, pal.brass, 'forged_metal');
  g.box(MID - 1, 235, MID - 1, MID + 1, 253, MID + 1, pal.brass, 'forged_metal');
  // Intersecting brass meridian and equatorial orrery rings around y = 243.
  const ringR = 8;
  const ringCy = 243;
  for (let deg = 0; deg < 360; deg += 10) {
    const a = (deg * Math.PI) / 180;
    const cA = Math.round(Math.cos(a) * ringR);
    const sA = Math.round(Math.sin(a) * ringR);
    // Vertical meridian ring 1 (X-Y).
    g.set(MID + cA, ringCy + sA, MID, pal.brass, 'forged_metal');
    // Vertical meridian ring 2 (Z-Y).
    g.set(MID, ringCy + sA, MID + cA, pal.brass, 'forged_metal');
    // Tilted ecliptic ring (X-Z with Y tilt).
    g.set(MID + cA, ringCy + Math.round(sA * 0.45), MID + sA, pal.brass, 'forged_metal');
  }
  // Glowing celestial star core at center of armillary sphere.
  g.box(MID - 1, ringCy - 1, MID - 1, MID + 1, ringCy + 1, MID + 1, pal.lamp, 'emissive_lamp');

  // Compute exact occupied center for glassPanes alignment.
  const occ = measureOccupiedBounds(g);
  const centerX = (occ.minX + occ.maxX + 1) / 2;
  const centerZ = (occ.minZ + occ.maxZ + 1) / 2;
  const toLocal = (gx, gy, gz) => [
    (gx - centerX) * VS,
    (gy - GRADE) * VS,
    (gz - centerZ) * VS,
  ];

  const glassPanes = rawPanes.map((p) => ({
    position: toLocal(p.gx, p.gy, p.gz),
    size: p.size,
    rotationY: p.rotY,
    tint: p.tint,
  }));

  const yShift = -(GRADE * VS);
  const foundationMeta = {
    gradeCells: GRADE,
    minY: yShift,
    depthMeters: GRADE * VS,
    fullPerimeterGrounded: true,
  };
  const shellSpec = {
    stories: 4,
    plan: facadePlan,
    glassPaneCount: glassPanes.length,
    hollowChimneyFlue: true,
  };

  const handle = finish(id, g, ctx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    groundOffsetY: yShift,
  });

  // Shift generated vertex buffers and bounds by -GRADE/16 (-0.875m) so grade sits at y = 0.
  if (handle.buffers) {
    for (const buf of Object.values(handle.buffers)) {
      const pos = buf?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += yShift;
      }
    }
  }
  if (handle.bounds?.min && handle.bounds?.max) {
    handle.bounds.min.y = +(handle.bounds.min.y + yShift).toFixed(5);
    handle.bounds.max.y = +(handle.bounds.max.y + yShift).toFixed(5);
  }

  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.8438},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":3.9438},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.8438},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-0.8859,"y":0,"z":0.1359},"yaw":3.1416},"contactLocal":{"position":{"x":-0.8859,"y":0,"z":-0.6141},"yaw":3.1416},"exitLocal":{"position":{"x":-0.8859,"y":0,"z":0.1359},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":0.8859,"y":0,"z":1.1184},"yaw":3.1416},"contactLocal":{"position":{"x":0.8859,"y":0,"z":0.3684},"yaw":3.1416},"exitLocal":{"position":{"x":0.8859,"y":0,"z":1.1184},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":0.8859,"y":0,"z":-0.0369},"yaw":3.1416},"contactLocal":{"position":{"x":0.8859,"y":0,"z":-0.7369},"yaw":3.1416},"exitLocal":{"position":{"x":0.8859,"y":0,"z":-0.0369},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,3.9438]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-0.8859,0,-0.6141],"domain":"alchemy"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[0.8859,0,0.3684]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[0.8859,0,-0.7369],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.2376,16.675,8.9876],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.7956,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.539,0,0],"yaw":0,"sizeM":[0.93,2.95,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-1.7956,0,0],"yaw":0,"sizeM":[0.93,2.95,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,2.75,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_lab_hall","floorId":0,"kind":"hall","x":-1.539,"z":0,"hx":1.6673,"hz":3.1113,"floorY":0,"ceiling":2.6},{"roomId":"f0_reagent_vault","floorId":0,"kind":"storage","x":1.7073,"z":0,"hx":1.499,"hz":3.1113,"floorY":0,"ceiling":2.6},{"roomId":"f1_observatory_loft","floorId":1,"kind":"storage","x":-1.539,"z":0,"hx":1.6673,"hz":3.1113,"floorY":2.75,"ceiling":3.25},{"roomId":"f1_study_chamber","floorId":1,"kind":"bedroom","x":1.7073,"z":0,"hx":1.499,"hz":3.1113,"floorY":2.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_lab_hall","to":"f0_reagent_vault","points":[[-0.7053,0,0],[0.9578,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_observatory_loft","to":"f1_study_chamber","points":[[-0.7053,2.75,0],[0.9578,2.75,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_lab_hall","to":"f1_observatory_loft"}],"targets":[{"id":"target_f0_lab_hall","kind":"room","at":[-1.539,0,0]},{"id":"target_f0_reagent_vault","kind":"room","at":[1.7073,0,0]},{"id":"target_f1_observatory_loft","kind":"room","at":[-1.539,2.75,0]},{"id":"target_f1_study_chamber","kind":"room","at":[1.7073,2.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_lab_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,2.75,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_lab_hall","floorId":0,"kind":"hall","x":-1.7956,"z":0,"hx":1.4108,"hz":3.1113,"floorY":0,"ceiling":2.6},{"roomId":"f0_reagent_vault","floorId":0,"kind":"storage","x":1.4508,"z":0,"hx":1.7556,"hz":3.1113,"floorY":0,"ceiling":2.6},{"roomId":"f1_observatory_loft","floorId":1,"kind":"storage","x":-1.7956,"z":0,"hx":1.4108,"hz":3.1113,"floorY":2.75,"ceiling":3.25},{"roomId":"f1_study_chamber","floorId":1,"kind":"bedroom","x":1.4508,"z":0,"hx":1.7556,"hz":3.1113,"floorY":2.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_lab_hall","to":"f0_reagent_vault","points":[[-1.0902,0,0],[0.573,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_observatory_loft","to":"f1_study_chamber","points":[[-1.0902,2.75,0],[0.573,2.75,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_lab_hall","to":"f1_observatory_loft"}],"targets":[{"id":"target_f0_lab_hall","kind":"room","at":[-1.7956,0,0]},{"id":"target_f0_reagent_vault","kind":"room","at":[1.4508,0,0]},{"id":"target_f1_observatory_loft","kind":"room","at":[-1.7956,2.75,0]},{"id":"target_f1_study_chamber","kind":"room","at":[1.4508,2.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_lab_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const clothParts = Object.freeze([{"id":"astral_pennant_west","position":[-1.1,8.25,4.1738],"rotation":[0,0,0],"size":[0.45,1.35],"tint":2770296,"pin":"top","amplitude":0.08,"phase":0.2},{"id":"astral_pennant_east","position":[1.1,8.25,4.1738],"rotation":[0,0,0],"size":[0.45,1.35],"tint":10189368,"pin":"top","amplitude":0.08,"phase":1.4}]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const rawP = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : (Array.isArray(gp.center) ? gp.center : (Array.isArray(gp.origin) ? gp.origin : (Number.isFinite(gp.cx) && Number.isFinite(gp.cy) && Number.isFinite(gp.cz) ? [gp.cx, gp.cy, gp.cz] : (Number.isFinite(gp.x) && Number.isFinite(gp.y) && Number.isFinite(gp.z) ? [gp.x, gp.y, gp.z] : [0, 1.5, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 1.5 : 0)));
        const nrm = Array.isArray(gp.normal) && gp.normal.length >= 3 ? gp.normal : null;
        const s3 = Array.isArray(gp.size) && gp.size.length === 3 ? gp.size : null;
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : (gp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7]);
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const rawP = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : (Array.isArray(cp.center) ? cp.center : (Array.isArray(cp.origin) ? cp.origin : (Number.isFinite(cp.cx) && Number.isFinite(cp.cy) && Number.isFinite(cp.cz) ? [cp.cx, cp.cy, cp.cz] : (Number.isFinite(cp.x) && Number.isFinite(cp.y) && Number.isFinite(cp.z) ? [cp.x, cp.y, cp.z] : [0, 2.0, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 2.0 : 0)));
        const nrm = Array.isArray(cp.normal) && cp.normal.length >= 3 ? cp.normal : null;
        const s3 = Array.isArray(cp.size) && cp.size.length === 3 ? cp.size : null;
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : (cp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1]);
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        const pin = cp.pin ?? cp.pinnedEdge;
        if (pin === 'top' || pin === 'left') out.pin = pin;
        if (typeof cp.amplitude === 'number' && Number.isFinite(cp.amplitude)) out.amplitude = cp.amplitude;
        if (typeof cp.phase === 'number' && Number.isFinite(cp.phase)) out.phase = cp.phase;
        return out;
      });
    }
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = Object.freeze({ ...(handle.furnishingMeta && typeof handle.furnishingMeta === 'object' ? handle.furnishingMeta : {}), interactionSockets });
    if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
      const childNames = new Set((handle.object3D?.children ?? []).map((c) => c?.name).filter(Boolean));
      const validModes = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);
      const validK = handle.kineticParts.filter((p) => p && typeof p.node === 'string' && validModes.has(p.mode) && childNames.has(p.node));
      if (validK.length !== handle.kineticParts.length) {
        handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
        handle.kineticParts = validK;
      }
    } else if (!Array.isArray(handle.kineticParts)) {
      handle.kineticParts = kineticParts;
    }
    if (!Array.isArray(handle.clothParts) || !handle.clothParts.length) handle.clothParts = clothParts;
  }
  return handle;
}
export const buildVisual = build;
