/**
 * @file src/content/packs/buildings_civic/la02_master_luthier_music_conservatory.js
 * Session 4 LA02 Batch B - c1_civic_master_luthier_music_conservatory (制琴大师音乐学院, 真实 2 层).
 * Independent V3 Mastercraft module at 1/16m lattice, GRADE = 14 (minY = -0.875m),
 * classical arched entrance portico with sculpted lyre pediment relief, musicians' balcony,
 * rear octagonal acoustic apse and tonewood seasoning galleries, continuous side arched windows,
 * true glass panes, flowing concert banners, and 2 walkable stories with acoustic timber vault.
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_civic_master_luthier_music_conservatory';

const VS = 1 / 16;
const W = 200;
const H = 200;
const D = 176;

const A = 18;
const B = 182;
const C = 34;
const D_WALL = 144;
const MID = 100;
const GRADE = 14;
const PLATE = 132;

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
  shortName: 'master_luthier_music_conservatory',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([3.375, 3.8125]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0,
    z: (D_WALL - 89) * VS,
    widthMeters: 30 * VS,
    heightMeters: 44 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_luthier_atelier_gallery',
      name: '一层名琴工坊与陈列大厅',
      story: 1,
      floorY: 0,
      ceilingY: 3.375,
      bounds: Object.freeze({
        minX: (A + 5 - MID) * VS,
        maxX: (B - 5 - MID) * VS,
        minZ: (C + 5 - 89) * VS,
        maxZ: (D_WALL - 5 - 89) * VS,
      }),
    }),
    Object.freeze({
      id: 'second_acoustic_recital_hall',
      name: '二层雅乐独奏与合奏共鸣厅',
      story: 2,
      floorY: 3.5625,
      ceilingY: 7.375,
      bounds: Object.freeze({
        minX: (A + 5 - MID) * VS,
        maxX: (B - 5 - MID) * VS,
        minZ: (C - 12 - 89) * VS,
        maxZ: (D_WALL - 5 - 89) * VS,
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

function carveArchedWindow(g, face, plane, u0, u1, v0, v1, pal, panes, pushPane) {
  const wf = wallFrame(g, face, plane);
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const uMid = Math.round((u0 + u1) / 2);
  const halfW = Math.floor((u1 - u0) / 2);
  const archR = Math.min(halfW, 8);
  const springY = v1 - archR;

  // Clear arched opening completely through wall thickness.
  for (let u = u0; u <= u1; u++) {
    const du = u - uMid;
    const rise = du * du <= archR * archR ? Math.round(Math.sqrt(archR * archR - du * du)) : 0;
    const topY = springY + rise;
    if (isSide) {
      const xA = Math.min(plane - sign * 5, plane + sign * 2);
      const xB = Math.max(plane - sign * 5, plane + sign * 2);
      g.clearBox(xA, v0, u, xB, topY, u);
    } else {
      const zA = Math.min(plane - sign * 5, plane + sign * 2);
      const zB = Math.max(plane - sign * 5, plane + sign * 2);
      g.clearBox(u, v0, zA, u, topY, zB);
    }
    // Molded archivolt hood above rounded arch.
    wf(u, topY + 1, 0, u, topY + 3, 4, pal.trim);
  }
  // Keystone at crown of window arch.
  wf(uMid - 1, v1 + 1, 1, uMid + 1, v1 + 4, 5, pal.gold, 'forged_metal');

  // Molded sill & brackets.
  wf(u0 - 3, v0 - 3, -1, u1 + 3, v0 - 1, 4, pal.trim);
  wf(u0 - 2, v0 - 6, 0, u0 + 1, v0 - 4, 3, pal.stoneDark);
  wf(u1 - 1, v0 - 6, 0, u1 + 2, v0 - 4, 3, pal.stoneDark);

  // Projecting jamb pilasters.
  wf(u0 - 2, v0, -1, u0 - 1, springY + 1, 3, pal.trim);
  wf(u1 + 1, v0, -1, u1 + 2, springY + 1, 3, pal.trim);

  // Recessed warm luthier-wood mullions.
  const vMid = Math.round((v0 + springY) / 2);
  wf(uMid, v0, -2, uMid, v1 - 1, -1, pal.timber);
  wf(u0, vMid, -2, u1, vMid, -1, pal.timber);
  wf(u0, springY, -2, u1, springY, -1, pal.timber);
  wf(u0, v0, -2, u1, v0, -1, pal.timber);

  // Register true glass pane.
  const uCenter = (u0 + u1) / 2;
  const vCenter = (v0 + springY + archR * 0.5) / 2;
  const spanW = (u1 - u0 + 1) * VS;
  const spanH = (springY + archR * 0.5 - v0 + 1) * VS;
  const depthPlane = plane - sign * 2;
  if (isSide) {
    pushPane(panes, depthPlane, vCenter, uCenter, spanW, spanH, Math.PI / 2, 0xa8c6cf);
  } else {
    pushPane(panes, uCenter, vCenter, depthPlane, spanW, spanH, 0, 0xa8c6cf);
  }
}

function buildLantern(wf, u, v, d, pal) {
  wf(u - 1, v + 3, 1, u + 1, v + 4, d + 1, pal.iron, 'forged_metal');
  wf(u, v + 2, d, u, v + 4, d, pal.gold, 'forged_metal');
  wf(u - 1, v - 1, d - 1, u + 1, v + 1, d + 1, pal.lamp, 'emissive_lamp');
  wf(u - 1, v + 2, d - 1, u + 1, v + 2, d + 1, pal.gold, 'forged_metal');
  wf(u - 1, v - 2, d - 1, u + 1, v - 2, d + 1, pal.iron, 'forged_metal');
}

function buildRoofDormer(g, face, plane, uCenter, yBase, pal, panes, pushPane) {
  const wf = wallFrame(g, face, plane);
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const halfW = 8;
  const hDormer = 16;

  wf(uCenter - halfW, yBase, -8, uCenter + halfW, yBase + hDormer, 4, pal.plaster);
  wf(uCenter - halfW - 1, yBase, 3, uCenter - halfW + 1, yBase + hDormer, 5, pal.trim);
  wf(uCenter + halfW - 1, yBase, 3, uCenter + halfW + 1, yBase + hDormer, 5, pal.trim);

  if (isSide) {
    const xA = Math.min(plane - sign * 6, plane + sign * 5);
    const xB = Math.max(plane - sign * 6, plane + sign * 5);
    g.clearBox(xA, yBase + 2, uCenter - halfW + 3, xB, yBase + hDormer - 2, uCenter + halfW - 3);
  } else {
    const zA = Math.min(plane - sign * 6, plane + sign * 5);
    const zB = Math.max(plane - sign * 6, plane + sign * 5);
    g.clearBox(uCenter - halfW + 3, yBase + 2, zA, uCenter + halfW - 3, yBase + hDormer - 2, zB);
  }

  wf(uCenter, yBase + 2, 2, uCenter, yBase + hDormer - 2, 3, pal.timber);
  wf(uCenter - halfW + 3, yBase + 8, 2, uCenter + halfW - 3, yBase + 8, 3, pal.timber);
  wf(uCenter - halfW - 1, yBase, 3, uCenter + halfW + 1, yBase + 1, 6, pal.trim);

  for (let i = 0; i <= 8; i++) {
    const w = Math.max(0, halfW + 2 - i);
    wf(uCenter - w, yBase + hDormer + i, -9, uCenter + w, yBase + hDormer + i, 6, pal.copper, 'forged_metal');
  }

  const spanW = (halfW * 2 - 5) * VS;
  const spanH = (hDormer - 4) * VS;
  const vCenter = yBase + hDormer / 2;
  const depthPlane = plane + sign * 2;
  if (isSide) {
    pushPane(panes, depthPlane, vCenter, uCenter, spanW, spanH, Math.PI / 2, 0xa8c6cf);
  } else {
    pushPane(panes, uCenter, vCenter, depthPlane, spanW, spanH, 0, 0xa8c6cf);
  }
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  const pal = {
    plinth: 0x766d62,
    stone: paint('ashlar', 0xd1bfa0),
    stoneDark: paint('ashlar', 0xa69275),
    trim: 0xf0e1c4,
    plaster: paint('plaster', 0xe8d9be),
    timber: 0x6b3f26,
    mapleFloor: 0xc2935b,
    walnutFloor: 0x8c5a34,
    tileRed: 0x9b4b38,
    tileGold: 0xc78946,
    copper: 0x457b6d,
    gold: 0xd9ab45,
    iron: 0x2c2e33,
    awningRed: 0x8f2834,
    awningCream: 0xf2e8d4,
    lamp: 0xffd782,
  };

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (list, gx, gy, gz, w, h, rotY = 0, tint = 0xa8c6cf) => {
    list.push({ gx, gy, gz, size: [w, h], rotY, tint });
  };
  const pushCloth = (list, gx, gy, gz, w, h, tint, amplitude = 0.06) => {
    list.push({ gx, gy, gz, size: [w, h], tint, pin: 'top', amplitude });
  };

  // 1. Deep stone foundation & sloped plinth (gy = 0 .. GRADE) across full main hall footprint.
  g.box(A - 4, 0, C - 4, B + 4, GRADE - 4, D_WALL + 4, pal.plinth);
  g.box(A - 2, GRADE - 3, C - 2, B + 2, GRADE, D_WALL + 2, pal.stoneDark);
  g.box(A - 1, GRADE + 1, C - 1, B + 1, GRADE + 3, D_WALL + 1, pal.trim);

  // 2. Main 2-story classical conservatory masonry shell (5-voxel thick walls).
  g.box(A, GRADE + 1, C, B, PLATE, D_WALL, pal.plaster);
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, 68, D_WALL - 5);
  g.clearBox(A + 5, 72, C + 5, B - 5, PLATE - 2, D_WALL - 5);

  // Rusticated ashlar ground-floor exterior cladding.
  for (const [x0, z0, x1, z1] of [
    [A, D_WALL - 1, B, D_WALL],
    [A, C, B, C + 1],
    [A, C, A + 1, D_WALL],
    [B - 1, C, B, D_WALL],
  ]) {
    g.box(x0, GRADE + 4, z0, x1, 67, z1, pal.stone);
  }

  // 3. Real 2-story walkable interior: floors, classical columns, staircase & open acoustic apse stage.
  // Story 1 parquet floor (y = 14).
  for (let x = A + 5; x <= B - 5; x += 8) {
    for (let z = C + 5; z <= D_WALL - 5; z += 8) {
      const col = (((x - A) / 8 + (z - C) / 8) & 1) === 0 ? pal.mapleFloor : pal.walnutFloor;
      g.box(x, GRADE, z, Math.min(B - 5, x + 7), GRADE, Math.min(D_WALL - 5, z + 7), col);
    }
  }
  // Story 2 recital hall floor slab (y = 69..71) with East-North stairwell cutout.
  g.box(A + 5, 69, C + 5, B - 5, 71, D_WALL - 5, pal.mapleFloor);
  g.clearBox(138, 69, 44, 170, 71, 68);

  // 4 slender classical interior columns leaving wide open central recital space.
  for (const cx of [66, 134]) {
    for (const cz of [68, 110]) {
      g.box(cx - 2, GRADE + 1, cz - 2, cx + 2, PLATE - 2, cz + 2, pal.stone);
      for (const yCap of [66, 128]) {
        g.box(cx - 3, yCap, cz - 3, cx + 3, yCap + 2, cz + 3, pal.trim);
      }
    }
  }

  // Walkable grand oak staircase (F1 -> F2, East-North bay x = 140..168, z = 46..66).
  for (let step = 0; step < 28; step++) {
    const sy = GRADE + 1 + step * 2;
    const sx = 167 - step;
    g.box(sx, sy, 48, sx + 2, sy + 1, 64, pal.timber);
    if (step % 4 === 0) g.box(sx, sy + 2, 64, sx + 1, sy + 11, 65, pal.gold, 'forged_metal');
    g.box(sx, sy + 11, 64, sx + 2, sy + 12, 65, pal.timber);
  }

  // 4. Molded horizontal belt courses & corbelled eaves cornice on ALL 4 faces.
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
    wf(u0, 68, 0, u1, 69, 3, pal.stoneDark);
    wf(u0, 70, 0, u1, 72, 5, pal.trim);
    wf(u0, 128, 0, u1, 130, 3, pal.stoneDark);
    wf(u0, 131, 0, u1, 133, 6, pal.trim);
    for (let u = u0 + 4; u <= u1 - 4; u += 8) {
      wf(u - 1, 125, 1, u + 1, 129, 4, pal.trim);
    }
  }

  // 5. FRONT FACADE (d = 144): classical arched portico, awnings, musicians' balcony, concert banners & lyre pediment.
  for (const px of [24, 74, 126, 176]) {
    steppedPier(frontW, { center: px, base: GRADE + 1, spring: 67, half: 3, stone: pal.stone, trim: pal.trim });
    steppedPier(frontW, { center: px, base: 73, spring: 127, half: 3, stone: pal.stone, trim: pal.trim });
    buildLantern(frontW, px, 56, 5, pal);
    buildLantern(frontW, px, 120, 5, pal);
  }

  // Grand central arched entrance portico (unobstructed doorway) + broad marble steps grounded to gy = 0.
  g.clearBox(85, GRADE + 1, D_WALL - 6, 115, 58, D_WALL + 4);
  archRing(frontW, { center: MID, spring: 43, radius: 15, thickness: 4, depth: 5, stone: pal.stone, joint: pal.stoneDark, key: pal.gold });
  g.box(78, 0, D_WALL + 1, 122, GRADE, D_WALL + 10, pal.plinth);
  g.box(80, GRADE - 1, D_WALL + 1, 120, GRADE, D_WALL + 7, pal.trim);

  // Flanking ground-floor arched showroom windows with burgundy & cream silk awnings.
  for (const [u0, u1] of [[34, 64], [136, 166]]) {
    carveArchedWindow(g, 'front', D_WALL, u0, u1, 22, 58, pal, rawPanes, pushPane);
    for (let dStep = 1; dStep <= 8; dStep++) {
      const ay = 66 - Math.floor(dStep * 0.65);
      for (let u = u0 - 3; u <= u1 + 3; u++) {
        const stripe = Math.floor((u - u0) / 4) % 2 === 0 ? pal.awningRed : pal.awningCream;
        frontW(u, ay, dStep, u, ay + 1, dStep, stripe);
      }
    }
    frontW(u0 - 3, 58, 1, u0 - 2, 65, 6, pal.iron, 'forged_metal');
    frontW(u1 + 2, 58, 1, u1 + 3, 65, 6, pal.iron, 'forged_metal');
  }

  // Story 2 Front: projecting musicians' open-air recital balcony with corbels + 3 tall arched windows.
  frontW(72, 70, 1, 128, 73, 10, pal.trim);
  for (const cx of [76, 88, 100, 112, 124]) {
    frontW(cx - 1, 64, 1, cx + 1, 69, 8, pal.stoneDark);
  }
  frontW(73, 86, 9, 127, 88, 10, pal.trim);
  for (let bx = 74; bx <= 126; bx += 5) {
    frontW(bx, 74, 9, bx + 1, 85, 10, pal.trim);
  }
  frontW(73, 88, 9, 75, 90, 10, pal.gold, 'forged_metal');
  frontW(125, 88, 9, 127, 90, 10, pal.gold, 'forged_metal');

  carveArchedWindow(g, 'front', D_WALL, 84, 116, 78, 120, pal, rawPanes, pushPane);
  carveArchedWindow(g, 'front', D_WALL, 36, 62, 78, 118, pal, rawPanes, pushPane);
  carveArchedWindow(g, 'front', D_WALL, 138, 164, 78, 118, pal, rawPanes, pushPane);

  // 4 flowing concert banners hung from gilt crossbars on front piers.
  const frontBannerCols = [0x8f2834, 0x2d4868, 0x2d4868, 0x8f2834];
  const frontBannerXs = [24, 74, 126, 176];
  for (let i = 0; i < frontBannerXs.length; i++) {
    const bx = frontBannerXs[i];
    frontW(bx - 5, 110, 2, bx + 5, 111, 8, pal.gold, 'forged_metal');
    pushCloth(rawCloths, bx, 97, D_WALL + 8, 0.68, 1.8, frontBannerCols[i], 0.06);
  }

  // 6. REAR FACADE (c = 34): projecting octagonal acoustic apse, tonewood seasoning galleries & rain-gutter spouts.
  // Octagonal acoustic resonance apse projecting North (z = 16..34, x = 68..132), grounded to gy = 0.
  const apseCx = MID;
  const apseCz = C;
  const apseR = 28;
  for (let z = 14; z <= C; z++) {
    const dz = C - z;
    const halfSpan = Math.round(Math.sqrt(Math.max(0, apseR * apseR - dz * dz * 1.15)));
    if (halfSpan < 8) continue;
    const x0 = apseCx - halfSpan;
    const x1 = apseCx + halfSpan;
    // Solid foundation down to gy = 0.
    g.box(x0 - 2, 0, z, x1 + 2, GRADE, z, pal.plinth);
    // Exterior curved/octagonal apse wall across Story 1 & Story 2.
    g.box(x0, GRADE + 1, z, x1, PLATE, z, z <= 18 ? pal.stone : pal.plaster);
    // Hollow interior connecting into Story 1 & Story 2 recital stage.
    if (halfSpan > 6 && z > 19) {
      g.clearBox(x0 + 5, GRADE + 1, z, x1 - 5, 68, z);
      g.clearBox(x0 + 5, 72, z, x1 - 5, PLATE - 2, z);
      // Raised acoustic recital stage floor inside Story 2 apse.
      g.box(x0 + 5, 69, z, x1 - 5, 73, z, pal.mapleFloor);
    }
    // Molded apse belt & cornice rings.
    g.box(x0 - 1, 69, z, x1 + 1, 72, z, pal.trim);
    g.box(x0 - 1, 130, z, x1 + 1, 133, z, pal.trim);
  }
  // Open rear wall into the apse interior on both stories.
  g.clearBox(76, GRADE + 1, C - 2, 124, 68, C + 6);
  g.clearBox(76, 74, C - 2, 124, PLATE - 4, C + 6);

  // Carve central apse arched acoustic windows (F1 & F2) on North apse crown (z = 16..18).
  for (const [v0, v1] of [[24, 56], [80, 118]]) {
    g.clearBox(90, v0, 14, 110, v1, 24);
    g.box(88, v0 - 2, 15, 112, v0 - 1, 18, pal.trim);
    g.box(88, v1 + 1, 15, 112, v1 + 2, 18, pal.trim);
    g.box(100, v0, 17, 100, v1, 18, pal.timber);
    pushPane(rawPanes, 100, (v0 + v1) / 2, 17, 21 * VS, (v1 - v0 + 1) * VS, 0, 0xa8c6cf);
  }
  // Stepped half-dome copper-and-terracotta roof over acoustic apse (y = 134..158).
  for (let y = 134; y <= 158; y++) {
    const t = (y - 134) / 24;
    const rad = Math.max(4, Math.round(29 * Math.cos(t * Math.PI * 0.48)));
    for (let z = C - rad; z <= C; z++) {
      const dz = C - z;
      const halfSpan = Math.round(Math.sqrt(Math.max(0, rad * rad - dz * dz * 1.15)));
      if (halfSpan < 2) continue;
      const col = y % 6 === 0 ? pal.copper : pal.tileRed;
      const mat = y % 6 === 0 ? 'forged_metal' : 1;
      g.box(apseCx - halfSpan, y, z, apseCx + halfSpan, y, z, col, mat);
    }
  }

  // Rear flanking piers, stone rain-gutter spouts, tonewood seasoning galleries & windows.
  for (const px of [24, 64, 136, 176]) {
    steppedPier(rearW, { center: px, base: GRADE + 1, spring: 67, half: 3, stone: pal.stone, trim: pal.trim });
    steppedPier(rearW, { center: px, base: 73, spring: 127, half: 3, stone: pal.stone, trim: pal.trim });
    // Carved stone rain-gutter downspout channel along outer rear piers.
    rearW(px - 1, 129, 4, px + 1, 131, 9, pal.stoneDark);
    buildLantern(rearW, px, 120, 5, pal);
  }
  // Flanking tonewood seasoning timber balconies on Story 2 (x = 28..60 and x = 140..172).
  for (const [gx0, gx1] of [[28, 60], [140, 172]]) {
    rearW(gx0, 69, 1, gx1, 72, 9, pal.timber);
    for (const sx of [gx0 + 3, Math.round((gx0 + gx1) / 2), gx1 - 3]) {
      rearW(sx - 1, 61, 1, sx + 1, 68, 7, pal.timber);
    }
    rearW(gx0, 84, 8, gx1, 86, 9, pal.timber);
    for (let bx = gx0 + 2; bx <= gx1 - 2; bx += 5) {
      rearW(bx, 73, 8, bx + 1, 83, 9, pal.timber);
    }
    carveArchedWindow(g, 'rear', C, gx0 + 4, gx1 - 4, 24, 56, pal, rawPanes, pushPane);
    carveArchedWindow(g, 'rear', C, gx0 + 4, gx1 - 4, 80, 118, pal, rawPanes, pushPane);
  }
  // 2 guild drapes on rear seasoning galleries.
  pushCloth(rawCloths, 44, 76, C - 9, 0.65, 1.4, 0xc78946, 0.055);
  pushCloth(rawCloths, 156, 76, C - 9, 0.65, 1.4, 0xc78946, 0.055);

  // 7. LEFT (a = 18) & RIGHT (b = 182) FACADES: 4 stepped piers + 6 continuous deep-recessed arched windows per side.
  for (const [face, plane, wf] of [
    ['left', A, leftW],
    ['right', B, rightW],
  ]) {
    for (const pz of [40, 72, 106, 138]) {
      steppedPier(wf, { center: pz, base: GRADE + 1, spring: 67, half: 3, stone: pal.stone, trim: pal.trim });
      steppedPier(wf, { center: pz, base: 73, spring: 127, half: 3, stone: pal.stone, trim: pal.trim });
      buildLantern(wf, pz, 56, 5, pal);
      buildLantern(wf, pz, 120, 5, pal);
    }
    for (const [u0, u1] of [[46, 66], [78, 100], [112, 132]]) {
      carveArchedWindow(g, face, plane, u0, u1, 22, 58, pal, rawPanes, pushPane);
      carveArchedWindow(g, face, plane, u0, u1, 78, 120, pal, rawPanes, pushPane);
    }
  }

  // 8. Pitched polychrome terracotta roof with front classical pediment & sculpted gilt lyre relief (y = 133..184).
  const ridgeY = 182;
  const halfSpanX = (B - A) / 2 + 5;
  for (let x = A - 5; x <= B + 5; x++) {
    const dx = Math.abs(x - MID);
    const roofY = PLATE + 2 + Math.round((1 - dx / halfSpanX) * (ridgeY - PLATE - 2));
    const isGoldStripe = Math.floor(dx / 10) % 2 === 1;
    const roofCol = isGoldStripe ? pal.tileGold : pal.tileRed;
    // Main roof shell (3 voxels thick).
    g.box(x, roofY - 2, C - 5, x, roofY, D_WALL + 5, roofCol);
    // Solid front & rear triangular gable walls.
    if (x >= A && x <= B && roofY > PLATE + 2) {
      g.box(x, PLATE + 1, D_WALL - 4, x, roofY - 2, D_WALL, pal.plaster);
      g.box(x, PLATE + 1, C, x, roofY - 2, C + 4, pal.plaster);
      // Molded raking pediment cornice on front gable.
      g.box(x, roofY - 2, D_WALL + 1, x, roofY, D_WALL + 4, pal.trim);
    }
  }
  // Copper roof ridge cresting & gilt lyre finial at apex.
  g.box(MID - 2, ridgeY, C - 5, MID + 2, ridgeY + 3, D_WALL + 5, pal.copper, 'forged_metal');
  g.box(MID - 1, ridgeY + 4, D_WALL + 1, MID + 1, ridgeY + 12, D_WALL + 3, pal.gold, 'forged_metal');

  // Sculpted classical gilt Lyre / Lute relief centered inside the front triangular pediment tympanum (y = 140..168).
  // Soundbox base.
  frontW(MID - 9, 141, 1, MID + 9, 147, 4, pal.gold, 'forged_metal');
  // Curved lyre arms.
  for (let dy = 0; dy <= 16; dy++) {
    const t = dy / 16;
    const armX = Math.round(9 + Math.sin(t * Math.PI) * 4);
    frontW(MID - armX - 1, 148 + dy, 1, MID - armX + 1, 148 + dy, 4, pal.gold, 'forged_metal');
    frontW(MID + armX - 1, 148 + dy, 1, MID + armX + 1, 148 + dy, 4, pal.gold, 'forged_metal');
  }
  // Crossbar & vertical lyre strings.
  frontW(MID - 12, 163, 1, MID + 12, 165, 4, pal.gold, 'forged_metal');
  for (const sx of [-6, -3, 0, 3, 6]) {
    frontW(MID + sx, 148, 2, MID + sx, 162, 3, pal.trim);
  }

  // Exposed interior timber acoustic arch ribs under the Story 2 ceiling.
  for (const rz of [54, 89, 124]) {
    for (let x = A + 6; x <= B - 6; x++) {
      const dx = Math.abs(x - MID);
      const archY = PLATE + 1 + Math.round((1 - (dx / (halfSpanX - 6)) ** 2) * 34);
      g.box(x, archY - 2, rz - 1, x, archY, rz + 1, pal.timber);
    }
  }

  // 3 ornate roof dormers on Left and Right roof slopes (6 dormer glassPanes).
  for (const dz of [56, 89, 122]) {
    buildRoofDormer(g, 'left', A + 14, dz, 142, pal, rawPanes, pushPane);
    buildRoofDormer(g, 'right', B - 14, dz, 142, pal, rawPanes, pushPane);
  }

  // Compute exact occupied center for glassPanes & clothParts alignment.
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

  const clothParts = rawCloths.map((c) => ({
    position: toLocal(c.gx, c.gy, c.gz),
    size: c.size,
    tint: c.tint,
    pin: c.pin,
    amplitude: c.amplitude,
  }));

  const yShift = -(GRADE * VS);
  const foundationMeta = {
    gradeCells: GRADE,
    minY: yShift,
    depthMeters: GRADE * VS,
    fullPerimeterGrounded: true,
  };
  const shellSpec = {
    stories: 2,
    plan: facadePlan,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
  };

  const handle = finish(id, g, ctx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.375},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.475},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.375},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.9956,"y":0.9,"z":0.145},"yaw":3.1416},"contactLocal":{"position":{"x":-0.9956,"y":0.9,"z":-0.555},"yaw":3.1416},"exitLocal":{"position":{"x":-0.9956,"y":0.9,"z":0.145},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1616,"y":0,"z":-0.1325},"yaw":3.1416},"contactLocal":{"position":{"x":1.1616,"y":0,"z":-0.8325},"yaw":3.1416},"exitLocal":{"position":{"x":1.1616,"y":0,"z":-0.1325},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.475]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-0.9956,0.9,-0.555]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1616,0,-0.8325],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.8626,12.9875,10.05],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.3542,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.0178,0,0],"yaw":0,"sizeM":[0.93,3.7,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.3542,0,0],"yaw":0,"sizeM":[0.93,3.7,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.5,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.0178,"z":0,"hx":2.186,"hz":3.515,"floorY":0,"ceiling":3.35},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.226,"z":0,"hx":1.9778,"hz":3.515,"floorY":0,"ceiling":3.35},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-2.0178,"z":0,"hx":2.186,"hz":3.515,"floorY":3.5,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":2.226,"z":0,"hx":1.9778,"hz":3.515,"floorY":3.5,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.9248,0,0],[1.2371,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-0.9248,3.5,0],[1.2371,3.5,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.0178,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.226,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-2.0178,3.5,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[2.226,3.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.5,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.3542,"z":0,"hx":1.8497,"hz":3.515,"floorY":0,"ceiling":3.35},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.8897,"z":0,"hx":2.3142,"hz":3.515,"floorY":0,"ceiling":3.35},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-2.3542,"z":0,"hx":1.8497,"hz":3.515,"floorY":3.5,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":1.8897,"z":0,"hx":2.3142,"hz":3.515,"floorY":3.5,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.4294,0,0],[0.7326,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-1.4294,3.5,0],[0.7326,3.5,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.3542,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.8897,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-2.3542,3.5,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[1.8897,3.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
  }
  return handle;
}
export const buildVisual = build;
