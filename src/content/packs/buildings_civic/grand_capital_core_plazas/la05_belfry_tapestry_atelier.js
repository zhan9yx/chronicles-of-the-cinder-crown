/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la05_belfry_tapestry_atelier.js
 * Session 4 LA05 Batch A - c9_cap_dc_belfry_tapestry_atelier (钟楼织毯坊, 真实 2 层 + 落地钟楼).
 * Independent V3 Mastercraft module at 1/16m lattice, GRADE = 14 (minY = -0.875m),
 * grounded corner copper-spired belfry tower with hanging bronze bell, front tapestry exhibition
 * loggia with 6+ flowing tapestries, rear yarn-drying timber rack and downspouts,
 * tall arched loom windows, true glass panes, and 2 walkable guild stories.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_cap_dc_belfry_tapestry_atelier';

const VS = 1 / 16;
const W = 200;
const H = 244;
const D = 152;

const A = 18;
const B = 182;
const C = 22;
const D_WALL = 130;
const MID = 100;
const GRADE = 14;
const PLATE = 128;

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
  shortName: 'belfry_tapestry_atelier',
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
  storyHeightsMeters: Object.freeze([3.375, 3.5625]),
  door: Object.freeze({
    face: 'front',
    x: (76 - MID) * VS,
    y: 0,
    z: (D_WALL - 76) * VS,
    widthMeters: 26 * VS,
    heightMeters: 42 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_tapestry_showroom_dye_atelier',
      name: '一层织毯展销与染丝工坊',
      story: 1,
      floorY: 0,
      ceilingY: 3.375,
      bounds: Object.freeze({
        minX: (A + 5 - MID) * VS,
        maxX: (B - 5 - MID) * VS,
        minZ: (C + 5 - 76) * VS,
        maxZ: (D_WALL - 5 - 76) * VS,
      }),
    }),
    Object.freeze({
      id: 'second_jacquard_loom_design_hall',
      name: '二层大型提花织布与画稿设计厅',
      story: 2,
      floorY: 3.5625,
      ceilingY: 7.125,
      bounds: Object.freeze({
        minX: (A + 5 - MID) * VS,
        maxX: (B - 5 - MID) * VS,
        minZ: (C + 5 - 76) * VS,
        maxZ: (D_WALL - 5 - 76) * VS,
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

function carveLoomArchWindow(g, face, plane, u0, u1, v0, v1, pal, panes, pushPane) {
  const wf = wallFrame(g, face, plane);
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const uMid = Math.round((u0 + u1) / 2);
  const halfW = Math.floor((u1 - u0) / 2);
  const archR = Math.min(halfW, 8);
  const springY = v1 - archR;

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
    wf(u, topY + 1, 0, u, topY + 3, 4, pal.trim);
  }
  wf(uMid - 1, v1 + 1, 1, uMid + 1, v1 + 3, 5, pal.gold, 'forged_metal');
  wf(u0 - 3, v0 - 3, -1, u1 + 3, v0 - 1, 4, pal.trim);
  wf(u0 - 2, v0, -1, u0 - 1, springY + 1, 3, pal.trim);
  wf(u1 + 1, v0, -1, u1 + 2, springY + 1, 3, pal.trim);

  const vMid = Math.round((v0 + springY) / 2);
  wf(uMid, v0, -2, uMid, v1 - 1, -1, pal.timber);
  wf(u0, vMid, -2, u1, vMid, -1, pal.timber);
  wf(u0, springY, -2, u1, springY, -1, pal.timber);
  wf(u0, v0, -2, u1, v0, -1, pal.timber);

  const uCenter = (u0 + u1) / 2;
  const vCenter = (v0 + springY + archR * 0.45) / 2;
  const spanW = (u1 - u0 + 1) * VS;
  const spanH = (springY + archR * 0.45 - v0 + 1) * VS;
  const depthPlane = plane - sign * 2;
  if (isSide) {
    pushPane(panes, depthPlane, vCenter, uCenter, spanW, spanH, Math.PI / 2, 0xa2c8d8);
  } else {
    pushPane(panes, uCenter, vCenter, depthPlane, spanW, spanH, 0, 0xa2c8d8);
  }
}

function buildLantern(wf, u, v, d, pal) {
  wf(u - 1, v + 3, 1, u + 1, v + 4, d + 1, pal.iron, 'forged_metal');
  wf(u, v + 2, d, u, v + 4, d, pal.gold, 'forged_metal');
  wf(u - 1, v - 1, d - 1, u + 1, v + 1, d + 1, pal.lamp, 'emissive_lamp');
  wf(u - 1, v + 2, d - 1, u + 1, v + 2, d + 1, pal.copper, 'forged_metal');
  wf(u - 1, v - 2, d - 1, u + 1, v - 2, d + 1, pal.iron, 'forged_metal');
}

function buildDormer(g, face, plane, uCenter, yBase, pal, panes, pushPane) {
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
    pushPane(panes, depthPlane, vCenter, uCenter, spanW, spanH, Math.PI / 2, 0xa2c8d8);
  } else {
    pushPane(panes, uCenter, vCenter, depthPlane, spanW, spanH, 0, 0xa2c8d8);
  }
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  const pal = {
    plinth: 0x6f6962,
    stone: paint('ashlar', 0xcbbca3),
    stoneDark: paint('ashlar', 0x9c8e78),
    trim: 0xede0c7,
    plaster: paint('plaster', 0xe5d7be),
    floorStone: 0xb5aa98,
    floorAlt: 0x998e7c,
    timber: 0x5e3c26,
    parquet: 0xa6784b,
    tileRed: 0x9c4635,
    tileGold: 0xc98c44,
    copper: 0x3b796b,
    copperLight: 0x529384,
    bronze: 0x946d34,
    gold: 0xd9aa44,
    iron: 0x2a2d33,
    lamp: 0xffd782,
  };

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (list, gx, gy, gz, w, h, rotY = 0, tint = 0xa2c8d8) => {
    list.push({ gx, gy, gz, size: [w, h], rotY, tint });
  };
  const pushCloth = (list, gx, gy, gz, w, h, tint, amplitude = 0.06) => {
    list.push({ gx, gy, gz, size: [w, h], tint, pin: 'top', amplitude });
  };

  // 1. Solid deep stone foundation & plinth (gy = 0 .. GRADE) across full guild hall + belfry base.
  g.box(A - 4, 0, C - 4, B + 4, GRADE - 3, D_WALL + 4, pal.plinth);
  g.box(A - 2, GRADE - 2, C - 2, B + 2, GRADE, D_WALL + 2, pal.stoneDark);
  g.box(A - 1, GRADE + 1, C - 1, B + 1, GRADE + 2, D_WALL + 1, pal.trim);

  // 2. Main 2-story tapestry guild hall masonry shell (5-voxel thick walls).
  g.box(A, GRADE + 1, C, B, PLATE, D_WALL, pal.plaster);
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, 68, D_WALL - 5);
  g.clearBox(A + 5, 72, C + 5, B - 5, PLATE - 2, D_WALL - 5);

  for (const [x0, z0, x1, z1] of [
    [A, D_WALL - 1, B, D_WALL],
    [A, C, B, C + 1],
    [A, C, A + 1, D_WALL],
    [B - 1, C, B, D_WALL],
  ]) {
    g.box(x0, GRADE + 3, z0, x1, 67, z1, pal.stone);
  }

  // 3. Real 2-story walkable interior: flagstone ground floor, parquet 2F loom hall, columns & staircase.
  for (let x = A + 5; x <= B - 5; x += 8) {
    for (let z = C + 5; z <= D_WALL - 5; z += 8) {
      const col = (((x - A) / 8 + (z - C) / 8) & 1) === 0 ? pal.floorStone : pal.floorAlt;
      g.box(x, GRADE, z, Math.min(B - 5, x + 7), GRADE, Math.min(D_WALL - 5, z + 7), col);
    }
  }
  g.box(A + 5, 69, C + 5, B - 5, 71, D_WALL - 5, pal.parquet);
  g.clearBox(140, 69, 32, 172, 71, 60);

  for (const cx of [62, 134]) {
    for (const cz of [58, 96]) {
      g.box(cx - 2, GRADE + 1, cz - 2, cx + 2, PLATE - 2, cz + 2, pal.stone);
      g.box(cx - 3, 66, cz - 3, cx + 3, 68, cz + 3, pal.trim);
      g.box(cx - 3, 124, cz - 3, cx + 3, 126, cz + 3, pal.trim);
    }
  }

  // Walkable oak staircase (F1 -> F2, East-North bay x = 142..170, z = 34..58).
  for (let step = 0; step < 28; step++) {
    const sy = GRADE + 1 + step * 2;
    const sx = 169 - step;
    g.box(sx, sy, 36, sx + 2, sy + 1, 56, pal.timber);
    if (step % 4 === 0) g.box(sx, sy + 2, 56, sx + 1, sy + 11, 57, pal.iron, 'forged_metal');
    g.box(sx, sy + 11, 56, sx + 2, sy + 12, 57, pal.timber);
  }

  // 4. Molded horizontal belt courses & timber corbelled eaves cornice on ALL 4 faces.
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
    wf(u0, 124, 0, u1, 126, 3, pal.stoneDark);
    wf(u0, 127, 0, u1, 129, 6, pal.trim);
    for (let u = u0 + 4; u <= u1 - 4; u += 8) {
      wf(u - 1, 120, 1, u + 1, 125, 4, pal.timber);
    }
  }

  // 5. FRONT FACADE (d = 130): arched tapestry guild portal, 2F tapestry exhibition loggia & 6 hanging tapestries.
  for (const px of [22, 58, 95, 134, 178]) {
    steppedPier(frontW, { center: px, base: GRADE + 1, spring: 67, half: 3, stone: pal.stone, trim: pal.trim });
    steppedPier(frontW, { center: px, base: 73, spring: 123, half: 3, stone: pal.stone, trim: pal.trim });
    buildLantern(frontW, px, 56, 5, pal);
    buildLantern(frontW, px, 117, 5, pal);
  }

  // Ornate stone arched guild main entrance (x = 63..89, y = 15..56) + marble steps grounded to gy = 0.
  g.clearBox(63, GRADE + 1, D_WALL - 6, 89, 56, D_WALL + 4);
  archRing(frontW, { center: 76, spring: 43, radius: 13, thickness: 4, depth: 5, stone: pal.stone, joint: pal.stoneDark, key: pal.gold });
  g.box(58, 0, D_WALL + 1, 94, GRADE, D_WALL + 9, pal.plinth);
  g.box(60, GRADE - 1, D_WALL + 1, 92, GRADE, D_WALL + 6, pal.trim);

  // Ground-floor arched showroom & belfry base windows.
  carveLoomArchWindow(g, 'front', D_WALL, 30, 50, 22, 56, pal, rawPanes, pushPane);
  carveLoomArchWindow(g, 'front', D_WALL, 103, 125, 22, 56, pal, rawPanes, pushPane);
  carveLoomArchWindow(g, 'front', D_WALL, 146, 170, 24, 56, pal, rawPanes, pushPane);

  // Story 2 Front: projecting tapestry airing & exhibition loggia (x = 26..132, z = 131..139).
  frontW(26, 69, 1, 132, 72, 9, pal.timber);
  for (const cx of [32, 58, 76, 95, 126]) {
    frontW(cx - 1, 62, 1, cx + 1, 68, 7, pal.timber);
  }
  frontW(26, 84, 8, 132, 86, 9, pal.timber);
  for (let bx = 28; bx <= 130; bx += 6) {
    frontW(bx, 73, 8, bx + 1, 83, 9, pal.timber);
  }
  // 4 tall arched Story 2 front windows.
  carveLoomArchWindow(g, 'front', D_WALL, 30, 50, 78, 116, pal, rawPanes, pushPane);
  carveLoomArchWindow(g, 'front', D_WALL, 65, 87, 78, 116, pal, rawPanes, pushPane);
  carveLoomArchWindow(g, 'front', D_WALL, 103, 125, 78, 116, pal, rawPanes, pushPane);
  carveLoomArchWindow(g, 'front', D_WALL, 146, 170, 78, 116, pal, rawPanes, pushPane);

  // 6 flowing woven tapestries hung from gilt display bars along the front exhibition loggia & belfry flank!
  const tapConfigs = [
    [40, 108, D_WALL + 9, 0.82, 1.9, 0x9e2b38],
    [76, 108, D_WALL + 9, 0.88, 2.0, 0x284e7d],
    [114, 108, D_WALL + 9, 0.82, 1.9, 0x3b6e4c],
    [58, 92, D_WALL + 10, 0.65, 1.65, 0xd49d38],
    [95, 92, D_WALL + 10, 0.65, 1.65, 0x6b325e],
    [158, 106, D_WALL + 8, 0.78, 1.95, 0x9e2b38],
  ];
  for (const [tx, ty, tz, tw, th, tcol] of tapConfigs) {
    frontW(tx - 6, ty + 14, 2, tx + 6, ty + 15, tz - D_WALL, pal.gold, 'forged_metal');
    pushCloth(rawCloths, tx, ty, tz, tw, th, tcol, 0.065);
  }

  // 6. REAR FACADE (c = 22): silk-bolt service door, 2F yarn-drying timber rack, stepped piers & copper downspouts.
  for (const px of [22, 58, 95, 134, 178]) {
    steppedPier(rearW, { center: px, base: GRADE + 1, spring: 67, half: 3, stone: pal.stone, trim: pal.trim });
    steppedPier(rearW, { center: px, base: 73, spring: 123, half: 3, stone: pal.stone, trim: pal.trim });
    // Copper rainwater downspout running vertically beside rear piers.
    if (px === 22 || px === 134 || px === 178) {
      rearW(px + 3, GRADE + 1, 2, px + 4, 126, 4, pal.copper, 'forged_metal');
      rearW(px + 2, GRADE + 1, 2, px + 5, GRADE + 3, 6, pal.copper, 'forged_metal');
    }
    buildLantern(rearW, px, 117, 5, pal);
  }
  // Rear silk-bolt loading doorway + grounded apron.
  g.clearBox(66, GRADE + 1, C - 4, 86, 50, C + 6);
  archRing(rearW, { center: 76, spring: 40, radius: 10, thickness: 4, depth: 5, stone: pal.stone, joint: pal.stoneDark, key: pal.trim });
  g.box(62, 0, C - 7, 90, GRADE, C - 1, pal.plinth);

  carveLoomArchWindow(g, 'rear', C, 30, 50, 24, 56, pal, rawPanes, pushPane);
  carveLoomArchWindow(g, 'rear', C, 103, 125, 24, 56, pal, rawPanes, pushPane);
  carveLoomArchWindow(g, 'rear', C, 146, 170, 24, 56, pal, rawPanes, pushPane);

  // Story 2 Rear: projecting timber yarn-drying rack gallery + 2 airing dyed wool drapes (total 8 clothParts).
  rearW(30, 69, 1, 130, 72, 9, pal.timber);
  for (const sx of [36, 62, 95, 124]) {
    rearW(sx - 1, 61, 1, sx + 1, 68, 7, pal.timber);
  }
  rearW(30, 84, 8, 130, 86, 9, pal.timber);
  // Overhead timber drying rack beam projecting out.
  rearW(44, 116, 1, 116, 118, 11, pal.timber);
  pushCloth(rawCloths, 64, 104, C - 10, 0.75, 1.55, 0xd49d38, 0.055);
  pushCloth(rawCloths, 96, 104, C - 10, 0.75, 1.55, 0x2e6485, 0.055);

  carveLoomArchWindow(g, 'rear', C, 30, 50, 78, 114, pal, rawPanes, pushPane);
  carveLoomArchWindow(g, 'rear', C, 65, 87, 78, 114, pal, rawPanes, pushPane);
  carveLoomArchWindow(g, 'rear', C, 103, 125, 78, 114, pal, rawPanes, pushPane);
  carveLoomArchWindow(g, 'rear', C, 146, 170, 78, 114, pal, rawPanes, pushPane);

  // 7. LEFT (a = 18) & RIGHT (b = 182): continuous 3-bay tall arched loom windows & stepped piers.
  for (const [face, plane, wf] of [
    ['left', A, leftW],
    ['right', B, rightW],
  ]) {
    for (const pz of [26, 59, 91, 124]) {
      steppedPier(wf, { center: pz, base: GRADE + 1, spring: 67, half: 3, stone: pal.stone, trim: pal.trim });
      steppedPier(wf, { center: pz, base: 73, spring: 123, half: 3, stone: pal.stone, trim: pal.trim });
      buildLantern(wf, pz, 56, 5, pal);
      buildLantern(wf, pz, 117, 5, pal);
    }
    for (const [u0, u1] of [[32, 52], [65, 85], [98, 118]]) {
      carveLoomArchWindow(g, face, plane, u0, u1, 22, 56, pal, rawPanes, pushPane);
      carveLoomArchWindow(g, face, plane, u0, u1, 78, 116, pal, rawPanes, pushPane);
    }
  }

  // 8. Steep Polychrome Tiled Pitched Roof over Main Guild Hall (x = A..138, y = 129..180) + Dormers.
  const zMid = 76;
  const halfSpanZ = (D_WALL - C) / 2 + 5;
  for (let z = C - 5; z <= D_WALL + 5; z++) {
    const dz = Math.abs(z - zMid);
    const roofY = PLATE + 2 + Math.round((1 - dz / halfSpanZ) * 48);
    const col = Math.floor(dz / 6) % 2 === 0 ? pal.tileRed : pal.tileGold;
    g.box(A - 4, roofY - 2, z, B + 2, roofY, z, col);
    if (z >= C && z <= D_WALL && roofY > PLATE + 2) {
      g.box(A, PLATE + 1, z, A + 4, roofY - 2, z, pal.plaster);
      g.box(B - 4, PLATE + 1, z, B, roofY - 2, z, pal.plaster);
    }
  }
  g.box(A - 4, 178, zMid - 2, 138, 181, zMid + 2, pal.copper, 'forged_metal');

  // Front & Rear pitched roof dormers (4 dormer glassPanes).
  for (const dx of [46, 108]) {
    buildDormer(g, 'front', D_WALL - 8, dx, 136, pal, rawPanes, pushPane);
    buildDormer(g, 'rear', C + 8, dx, 136, pal, rawPanes, pushPane);
  }

  // 9. SOARING GROUNDED CORNER BELFRY TOWER (East-South corner: x = 138..182, z = 82..130, y = 129..240).
  const bx0 = 138;
  const bx1 = 182;
  const bz0 = 82;
  const bz1 = 130;
  const bCx = 160;
  const bCz = 106;

  // Upper belfry shaft (y = 129..186) rising cleanly from the grounded corner piers.
  g.box(bx0, PLATE + 1, bz0, bx1, 186, bz1, pal.stone);
  g.clearBox(bx0 + 5, PLATE + 1, bz0 + 5, bx1 - 5, 184, bz1 - 5);
  // Belfry molded cornice & corner quoins.
  g.box(bx0 - 2, 150, bz0 - 2, bx1 + 2, 152, bz1 + 2, pal.trim);
  g.box(bx0 - 2, 184, bz0 - 2, bx1 + 2, 187, bz1 + 2, pal.trim);

  // Open 4-way arched bell chamber windows (y = 155..180) revealing the hanging bronze bell!
  g.clearBox(bCx - 11, 155, bz0 - 2, bCx + 11, 180, bz1 + 2);
  g.clearBox(bx0 - 2, 155, bCz - 11, bx1 + 2, 180, bCz + 11);
  // Heavy oak bell yoke beam & sculpted hanging bronze guild bell inside belfry chamber.
  g.box(bx0 + 4, 179, bCz - 2, bx1 - 4, 182, bCz + 2, pal.timber);
  g.box(bCx - 2, 173, bCz - 2, bCx + 2, 179, bCz + 2, pal.bronze, 'forged_metal');
  g.box(bCx - 4, 166, bCz - 4, bCx + 4, 173, bCz + 4, pal.bronze, 'forged_metal');
  g.box(bCx - 6, 161, bCz - 6, bCx + 6, 166, bCz + 6, pal.gold, 'forged_metal');
  g.box(bCx - 1, 158, bCz - 1, bCx + 1, 161, bCz + 1, pal.iron, 'forged_metal');
  // 4 warm belfry beacon lanterns at top corners of bell chamber.
  for (const [lx, lz] of [[bx0 - 1, bz0 - 1], [bx1 + 1, bz0 - 1], [bx0 - 1, bz1 + 1], [bx1 + 1, bz1 + 1]]) {
    g.box(lx - 1, 180, lz - 1, lx + 1, 183, lz + 1, pal.lamp, 'emissive_lamp');
  }

  // Soaring Octagonal Copper-Tile Belfry Spire & Gilt Sun-Crown Finial (y = 188..240).
  for (let y = 188; y <= 232; y++) {
    const t = (y - 188) / 44;
    const rad = Math.max(2, Math.round(25 * (1 - t)));
    const inner = Math.max(0, rad - 3);
    const octOut = Math.round(rad * 1.414);
    const octIn = Math.round(inner * 1.414);
    for (let x = bCx - rad; x <= bCx + rad; x++) {
      const ax = Math.abs(x - bCx);
      for (let z = bCz - rad; z <= bCz + rad; z++) {
        const az = Math.abs(z - bCz);
        if (ax + az > octOut) continue;
        if (inner > 0 && ax < inner && az < inner && ax + az < octIn) continue;
        const isRib = Math.abs(ax - az) <= 1;
        const col = isRib ? pal.gold : (y % 5 === 0 ? pal.copperLight : pal.copper);
        g.set(x, y, z, col, 'forged_metal');
      }
    }
  }
  g.box(bCx - 2, 233, bCz - 2, bCx + 2, 236, bCz + 2, pal.gold, 'forged_metal');
  g.box(bCx - 1, 237, bCz - 1, bCx + 1, 241, bCz + 1, pal.gold, 'forged_metal');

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
    belfrySpireHeightMeters: (241 - GRADE) * VS,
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.8125},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":3.9125},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.8125},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1616,"y":0,"z":0.1406},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1616,"y":0,"z":-0.6094},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1616,"y":0,"z":0.1406},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.1616,"y":0,"z":1.1156},"yaw":3.1416},"contactLocal":{"position":{"x":1.1616,"y":0,"z":0.3656},"yaw":3.1416},"exitLocal":{"position":{"x":1.1616,"y":0,"z":1.1156},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1616,"y":0,"z":-0.0312},"yaw":3.1416},"contactLocal":{"position":{"x":1.1616,"y":0,"z":-0.7312},"yaw":3.1416},"exitLocal":{"position":{"x":1.1616,"y":0,"z":-0.0312},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,3.9125]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1616,0,-0.6094],"domain":"tailoring"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.1616,0,0.3656]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1616,0,-0.7312],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.8626,15.925,8.925],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.3542,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.0178,0,0],"yaw":0,"sizeM":[0.93,3.7,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.3542,0,0],"yaw":0,"sizeM":[0.93,3.7,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.5,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_loom_floor","floorId":0,"kind":"hall","x":-2.0178,"z":0,"hx":2.186,"hz":3.0875,"floorY":0,"ceiling":3.35},{"roomId":"f0_bolt_store","floorId":0,"kind":"storage","x":2.226,"z":0,"hx":1.9778,"hz":3.0875,"floorY":0,"ceiling":3.35},{"roomId":"f1_cutting_loft","floorId":1,"kind":"storage","x":-2.0178,"z":0,"hx":2.186,"hz":3.0875,"floorY":3.5,"ceiling":3.25},{"roomId":"f1_weaver_quarters","floorId":1,"kind":"bedroom","x":2.226,"z":0,"hx":1.9778,"hz":3.0875,"floorY":3.5,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_loom_floor","to":"f0_bolt_store","points":[[-0.9248,0,0],[1.2371,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_cutting_loft","to":"f1_weaver_quarters","points":[[-0.9248,3.5,0],[1.2371,3.5,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_loom_floor","to":"f1_cutting_loft"}],"targets":[{"id":"target_f0_loom_floor","kind":"room","at":[-2.0178,0,0]},{"id":"target_f0_bolt_store","kind":"room","at":[2.226,0,0]},{"id":"target_f1_cutting_loft","kind":"room","at":[-2.0178,3.5,0]},{"id":"target_f1_weaver_quarters","kind":"room","at":[2.226,3.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_loom_floor"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.5,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_loom_floor","floorId":0,"kind":"hall","x":-2.3542,"z":0,"hx":1.8497,"hz":3.0875,"floorY":0,"ceiling":3.35},{"roomId":"f0_bolt_store","floorId":0,"kind":"storage","x":1.8897,"z":0,"hx":2.3142,"hz":3.0875,"floorY":0,"ceiling":3.35},{"roomId":"f1_cutting_loft","floorId":1,"kind":"storage","x":-2.3542,"z":0,"hx":1.8497,"hz":3.0875,"floorY":3.5,"ceiling":3.25},{"roomId":"f1_weaver_quarters","floorId":1,"kind":"bedroom","x":1.8897,"z":0,"hx":2.3142,"hz":3.0875,"floorY":3.5,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_loom_floor","to":"f0_bolt_store","points":[[-1.4294,0,0],[0.7326,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_cutting_loft","to":"f1_weaver_quarters","points":[[-1.4294,3.5,0],[0.7326,3.5,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_loom_floor","to":"f1_cutting_loft"}],"targets":[{"id":"target_f0_loom_floor","kind":"room","at":[-2.3542,0,0]},{"id":"target_f0_bolt_store","kind":"room","at":[1.8897,0,0]},{"id":"target_f1_cutting_loft","kind":"room","at":[-2.3542,3.5,0]},{"id":"target_f1_weaver_quarters","kind":"room","at":[1.8897,3.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_loom_floor"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
    if (!Array.isArray(handle.kineticParts)) handle.kineticParts = kineticParts;
  }
  return handle;
}
export const buildVisual = build;
