/**
 * @file src/content/packs/buildings_civic/la02_brocade_silk_couture_atelier.js
 * Session 4 LA02 Batch A - c1_civic_brocade_silk_couture_atelier (锦缎丝绸华服庄, 真实 3 层).
 * Independent V3 Mastercraft module at 1/16m lattice, GRADE = 14 (minY = -0.875m),
 * full 4-face architectural relief, projecting bay windows, rear silk-airing gallery,
 * true glass panes, flowing silk cloth banners, and 3 walkable stories.
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_civic_brocade_silk_couture_atelier';

const VS = 1 / 16;
const W = 200;
const H = 224;
const D = 160;

const A = 18;
const B = 182;
const C = 22;
const D_WALL = 138;
const MID = 100;
const GRADE = 14;
const PLATE = 158;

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
  shortName: 'brocade_silk_couture_atelier',
  category: 'building',
  stories: 3,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([3.0, 2.875, 2.75]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0,
    z: (D_WALL - (C + D_WALL) / 2) * VS,
    widthMeters: 28 * VS,
    heightMeters: 42 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_couture_gallery',
      name: '一层锦缎成衣展厅',
      story: 1,
      floorY: 0,
      ceilingY: 3.0,
      bounds: Object.freeze({
        minX: (A + 5 - MID) * VS,
        maxX: (B - 5 - MID) * VS,
        minZ: (C + 5 - 80) * VS,
        maxZ: (D_WALL - 5 - 80) * VS,
      }),
    }),
    Object.freeze({
      id: 'second_vip_embroidery_salon',
      name: '二层贵宾试衣与刺绣工坊',
      story: 2,
      floorY: 3.1875,
      ceilingY: 6.0625,
      bounds: Object.freeze({
        minX: (A + 5 - MID) * VS,
        maxX: (B - 5 - MID) * VS,
        minZ: (C + 5 - 80) * VS,
        maxZ: (D_WALL - 5 - 80) * VS,
      }),
    }),
    Object.freeze({
      id: 'third_master_tailor_loft',
      name: '三层首席裁缝画样阁楼',
      story: 3,
      floorY: 6.25,
      ceilingY: 9.0,
      bounds: Object.freeze({
        minX: (A + 5 - MID) * VS,
        maxX: (B - 5 - MID) * VS,
        minZ: (C + 5 - 80) * VS,
        maxZ: (D_WALL - 5 - 80) * VS,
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

function carveFramedWindow(g, face, plane, u0, u1, v0, v1, pal, panes, pushPane) {
  const wf = wallFrame(g, face, plane);
  // Clear full wall thickness (5 cells deep) for true see-through opening.
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  if (isSide) {
    const xA = Math.min(plane - sign * 5, plane + sign * 2);
    const xB = Math.max(plane - sign * 5, plane + sign * 2);
    g.clearBox(xA, v0, u0, xB, v1, u1);
  } else {
    const zA = Math.min(plane - sign * 5, plane + sign * 2);
    const zB = Math.max(plane - sign * 5, plane + sign * 2);
    g.clearBox(u0, v0, zA, u1, v1, zB);
  }

  // Deep molded stone sill with corbel brackets underneath.
  wf(u0 - 3, v0 - 3, -1, u1 + 3, v0 - 1, 4, pal.trim);
  wf(u0 - 2, v0 - 6, 0, u0 + 1, v0 - 4, 3, pal.stoneDark);
  wf(u1 - 1, v0 - 6, 0, u1 + 2, v0 - 4, 3, pal.stoneDark);

  // Projecting jamb pilasters & molded pediment lintel.
  wf(u0 - 2, v0, -1, u0 - 1, v1 + 1, 3, pal.trim);
  wf(u1 + 1, v0, -1, u1 + 2, v1 + 1, 3, pal.trim);
  wf(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 3, 4, pal.trim);
  wf(u0 - 1, v1 + 4, 0, u1 + 1, v1 + 5, 3, pal.goldTrim);

  // Recessed timber frame and slender muntin bars.
  const uMid = Math.round((u0 + u1) / 2);
  const vMid = Math.round((v0 + v1) / 2);
  wf(u0, v0, -2, u1, v0, -1, pal.timber);
  wf(u0, v1, -2, u1, v1, -1, pal.timber);
  wf(u0, v0, -2, u0, v1, -1, pal.timber);
  wf(u1, v0, -2, u1, v1, -1, pal.timber);
  wf(uMid, v0, -2, uMid, v1, -1, pal.timber);
  wf(u0, vMid, -2, u1, vMid, -1, pal.timber);

  // Register real glass pane.
  const uCenter = (u0 + u1) / 2;
  const vCenter = (v0 + v1) / 2;
  const spanW = (u1 - u0 + 1) * VS;
  const spanH = (v1 - v0 + 1) * VS;
  const depthPlane = plane - sign * 2;
  if (isSide) {
    pushPane(panes, depthPlane, vCenter, uCenter, spanW, spanH, Math.PI / 2, 0x9ec0cc);
  } else {
    pushPane(panes, uCenter, vCenter, depthPlane, spanW, spanH, 0, 0x9ec0cc);
  }
}

function buildLantern(wf, u, v, d, pal) {
  wf(u - 1, v + 3, 1, u + 1, v + 4, d + 1, pal.iron, 'forged_metal');
  wf(u, v + 2, d, u, v + 4, d, pal.iron, 'forged_metal');
  wf(u - 1, v - 1, d - 1, u + 1, v + 1, d + 1, pal.lamp, 'emissive_lamp');
  wf(u - 1, v + 2, d - 1, u + 1, v + 2, d + 1, pal.copper, 'forged_metal');
  wf(u - 1, v - 2, d - 1, u + 1, v - 2, d + 1, pal.iron, 'forged_metal');
}

function buildSideBayWindow(g, side, pal, panes, pushPane) {
  const isLeft = side === 'left';
  const sign = isLeft ? -1 : 1;
  const wallX = isLeft ? A : B;
  const z0 = 62;
  const z1 = 98;
  const proj = 8;

  // Solid foundation plinth under bay window down to gy = 0.
  const bx0 = isLeft ? wallX - proj : wallX;
  const bx1 = isLeft ? wallX : wallX + proj;
  g.box(bx0 - 1, 0, z0 - 2, bx1 + 1, GRADE + 4, z1 + 2, pal.plinth);
  g.box(bx0, GRADE + 5, z0 - 1, bx1, GRADE + 6, z1 + 1, pal.trim);

  // Hollow bay enclosure across Ground Floor (15..62) and Second Floor (66..111).
  g.box(bx0, GRADE + 7, z0, bx1, 111, z1, pal.plaster);
  const inX0 = isLeft ? bx0 + 3 : wallX - 4;
  const inX1 = isLeft ? wallX + 4 : bx1 - 3;
  g.clearBox(inX0, GRADE + 7, z0 + 3, inX1, 62, z1 - 3);
  g.clearBox(inX0, 66, z0 + 3, inX1, 111, z1 - 3);
  // Second-floor bay slab.
  g.box(bx0 + 1, 63, z0 + 1, bx1 - 1, 65, z1 - 1, pal.parquet);

  // Corner stone quoins and molded mid-belt around bay.
  const outX = isLeft ? bx0 : bx1;
  for (const zCorner of [z0, z1]) {
    g.box(bx0 - 1, GRADE + 5, zCorner - 1, bx1 + 1, 112, zCorner + 1, pal.trim);
  }
  g.box(bx0 - 1, 62, z0 - 2, bx1 + 1, 66, z1 + 2, pal.trim);
  g.box(bx0 - 1, 110, z0 - 2, bx1 + 1, 112, z1 + 2, pal.trim);

  // Carve wide bay windows on front face of bay (F1 & F2) with real glass panes.
  for (const [v0, v1] of [[24, 54], [72, 104]]) {
    const clearX0 = isLeft ? bx0 - 1 : bx1 - 3;
    const clearX1 = isLeft ? bx0 + 3 : bx1 + 1;
    g.clearBox(clearX0, v0, z0 + 5, clearX1, v1, z1 - 5);
    // Vertical mullions inside bay window.
    for (const zm of [z0 + 5, 74, 86, z1 - 5]) {
      g.box(outX, v0, zm, outX - sign, v1, zm, pal.timber);
    }
    const vMid = Math.round((v0 + v1) / 2);
    g.box(outX, v0, z0 + 5, outX - sign, v0, z1 - 5, pal.timber);
    g.box(outX, vMid, z0 + 5, outX - sign, vMid, z1 - 5, pal.timber);
    g.box(outX, v1, z0 + 5, outX - sign, v1, z1 - 5, pal.timber);
    // Sill & lintel trim.
    g.box(outX + sign * 2, v0 - 2, z0 + 3, outX - sign, v0 - 1, z1 - 3, pal.trim);
    g.box(outX + sign * 2, v1 + 1, z0 + 3, outX - sign, v1 + 2, z1 - 3, pal.trim);

    pushPane(panes, outX - sign, (v0 + v1) / 2, (z0 + z1) / 2, (z1 - z0 - 9) * VS, (v1 - v0 + 1) * VS, Math.PI / 2, 0xa2c5d1);
  }

  // Stepped copper-clad sloped roof over bay window (y = 113..120).
  for (let i = 0; i < 8; i++) {
    const y = 113 + i;
    const rx0 = isLeft ? bx0 + i : wallX;
    const rx1 = isLeft ? wallX : bx1 - i;
    g.box(rx0, y, z0 - 1 + Math.floor(i * 0.5), rx1, y, z1 + 1 - Math.floor(i * 0.5), pal.copper, 'forged_metal');
  }
}

function buildDormer(g, face, plane, uCenter, yBase, pal, panes, pushPane) {
  const wf = wallFrame(g, face, plane);
  const halfW = 9;
  const hDormer = 18;
  // Projecting dormer cheeks and gable hood.
  wf(uCenter - halfW, yBase, -8, uCenter + halfW, yBase + hDormer, 4, pal.plaster);
  wf(uCenter - halfW - 1, yBase, 3, uCenter - halfW + 1, yBase + hDormer, 5, pal.trim);
  wf(uCenter + halfW - 1, yBase, 3, uCenter + halfW + 1, yBase + hDormer, 5, pal.trim);
  // Clear window opening inside dormer.
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  if (isSide) {
    const xA = Math.min(plane - sign * 6, plane + sign * 5);
    const xB = Math.max(plane - sign * 6, plane + sign * 5);
    g.clearBox(xA, yBase + 2, uCenter - halfW + 3, xB, yBase + hDormer - 2, uCenter + halfW - 3);
  } else {
    const zA = Math.min(plane - sign * 6, plane + sign * 5);
    const zB = Math.max(plane - sign * 6, plane + sign * 5);
    g.clearBox(uCenter - halfW + 3, yBase + 2, zA, uCenter + halfW - 3, yBase + hDormer - 2, zB);
  }
  // Mullion cross & sill.
  wf(uCenter, yBase + 2, 2, uCenter, yBase + hDormer - 2, 3, pal.timber);
  wf(uCenter - halfW + 3, yBase + 9, 2, uCenter + halfW - 3, yBase + 9, 3, pal.timber);
  wf(uCenter - halfW - 1, yBase, 3, uCenter + halfW + 1, yBase + 1, 6, pal.trim);

  // Pitched copper dormer roof hood.
  for (let i = 0; i <= 8; i++) {
    const w = Math.max(0, halfW + 2 - i);
    wf(uCenter - w, yBase + hDormer + i, -9, uCenter + w, yBase + hDormer + i, 6, pal.copper, 'forged_metal');
  }

  // Register real glass pane inside dormer.
  const spanW = (halfW * 2 - 5) * VS;
  const spanH = (hDormer - 4) * VS;
  const vCenter = yBase + hDormer / 2;
  const depthPlane = plane + sign * 2;
  if (isSide) {
    pushPane(panes, depthPlane, vCenter, uCenter, spanW, spanH, Math.PI / 2, 0xa7cad6);
  } else {
    pushPane(panes, uCenter, vCenter, depthPlane, spanW, spanH, 0, 0xa7cad6);
  }
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  const pal = {
    plinth: paint('ashlar', 0x7b7269),
    stone: paint('ashlar', 0xc9b89c),
    stoneDark: paint('ashlar', 0x9c8b73),
    trim: 0xebd8b7,
    goldTrim: 0xd4a449,
    plaster: paint('plaster', 0xe5d6be),
    plasterRose: paint('plaster', 0xd8bea8),
    timber: paint('timber', 0x5c3a28),
    parquet: paint('timber', 0x9b6b43),
    marbleLight: paint('ashlar', 0xe8dfd0),
    marbleRose: paint('ashlar', 0xcba99c),
    slate: paint('tile', 0x384b5c),
    slateRidge: 0x263542,
    iron: paint('metal', 0x2c2e33),
    copper: paint('metal', 0x4b7d6b),
    silkCrimson: paint('silk', 0x9e2b38),
    silkGold: paint('silk', 0xd6a642),
    silkPlum: paint('silk', 0x62315c),
    lamp: 0xffd27a,
  };

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (list, gx, gy, gz, w, h, rotY = 0, tint = 0x9ec0cc) => {
    list.push({ gx, gy, gz, size: [w, h], rotY, tint });
  };
  const pushCloth = (list, gx, gy, gz, w, h, tint, amplitude = 0.06) => {
    list.push({ gx, gy, gz, size: [w, h], tint, pin: 'top', amplitude });
  };

  // 1. Solid deep stone foundation & sloped plinth (gy = 0 .. GRADE) across full footprint.
  g.box(A - 4, 0, C - 4, B + 4, GRADE - 4, D_WALL + 4, pal.plinth);
  g.box(A - 2, GRADE - 3, C - 2, B + 2, GRADE, D_WALL + 2, pal.stoneDark);
  g.box(A - 1, GRADE + 1, C - 1, B + 1, GRADE + 3, D_WALL + 1, pal.trim);

  // 2. Main 3-story exterior structural shell (5-voxel thick masonry walls).
  g.box(A, GRADE + 1, C, B, PLATE, D_WALL, pal.plaster);
  // Carve hollow interior across all 3 stories.
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, 62, D_WALL - 5);
  g.clearBox(A + 5, 66, C + 5, B - 5, 111, D_WALL - 5);
  g.clearBox(A + 5, 115, C + 5, B - 5, PLATE - 2, D_WALL - 5);

  // Rusticated ashlar ground-floor base cladding for rich lower-story texture.
  for (const [x0, z0, x1, z1] of [
    [A, D_WALL - 1, B, D_WALL],
    [A, C, B, C + 1],
    [A, C, A + 1, D_WALL],
    [B - 1, C, B, D_WALL],
  ]) {
    g.box(x0, GRADE + 4, z0, x1, 61, z1, pal.stone);
  }
  // Subtle rose-plaster frieze band on Story 3 for architectural hierarchy.
  for (const [x0, z0, x1, z1] of [
    [A, D_WALL - 1, B, D_WALL],
    [A, C, B, C + 1],
    [A, C, A + 1, D_WALL],
    [B - 1, C, B, D_WALL],
  ]) {
    g.box(x0, 116, z0, x1, 152, z1, pal.plasterRose);
  }

  // 3. Real 3-story interior floors, structural columns, and walkable staircases.
  // Story 1 polished marble mosaic floor (y = 14).
  for (let x = A + 5; x <= B - 5; x += 6) {
    for (let z = C + 5; z <= D_WALL - 5; z += 6) {
      const col = (((x - A) / 6 + (z - C) / 6) & 1) === 0 ? pal.marbleLight : pal.marbleRose;
      g.box(x, GRADE, z, Math.min(B - 5, x + 5), GRADE, Math.min(D_WALL - 5, z + 5), col);
    }
  }
  // Story 2 parquet floor slab (y = 63..65) with East-North stairwell cutout.
  g.box(A + 5, 63, C + 5, B - 5, 65, D_WALL - 5, pal.parquet);
  g.clearBox(132, 63, 34, 166, 65, 58);

  // Story 3 oak loft floor slab (y = 112..114) with West-North stairwell cutout.
  g.box(A + 5, 112, C + 5, B - 5, 114, D_WALL - 5, pal.parquet);
  g.clearBox(34, 112, 34, 68, 114, 58);

  // 4 interior structural columns leaving wide walkable aisles.
  for (const cx of [68, 132]) {
    for (const cz of [66, 104]) {
      g.box(cx - 2, GRADE + 1, cz - 2, cx + 2, PLATE - 2, cz + 2, pal.stone);
      for (const yCap of [60, 109, 154]) {
        g.box(cx - 3, yCap, cz - 3, cx + 3, yCap + 2, cz + 3, pal.trim);
      }
    }
  }

  // Walkable Staircase 1 (F1 -> F2, x = 136..162, z = 36..56).
  for (let step = 0; step < 25; step++) {
    const sy = GRADE + 1 + step * 2;
    const sx = 160 - step;
    g.box(sx, sy, 38, sx + 2, sy + 1, 54, pal.timber);
    if (step % 4 === 0) {
      g.box(sx, sy + 2, 54, sx + 1, sy + 11, 55, pal.iron, 'forged_metal');
    }
    g.box(sx, sy + 11, 54, sx + 2, sy + 12, 55, pal.timber);
  }
  // Walkable Staircase 2 (F2 -> F3, x = 38..64, z = 36..56).
  for (let step = 0; step < 24; step++) {
    const sy = 66 + step * 2;
    const sx = 40 + step;
    g.box(sx, sy, 38, sx + 2, sy + 1, 54, pal.timber);
    if (step % 4 === 0) {
      g.box(sx, sy + 2, 54, sx + 1, sy + 11, 55, pal.iron, 'forged_metal');
    }
    g.box(sx, sy + 11, 54, sx + 2, sy + 12, 55, pal.timber);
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
    // Story 1-2 molded belt course.
    wf(u0, 62, 0, u1, 63, 3, pal.stoneDark);
    wf(u0, 64, 0, u1, 66, 5, pal.trim);
    // Story 2-3 molded belt course.
    wf(u0, 111, 0, u1, 112, 3, pal.stoneDark);
    wf(u0, 113, 0, u1, 115, 5, pal.trim);
    // Top eaves cornice with dentil corbels.
    wf(u0, 154, 0, u1, 156, 3, pal.stoneDark);
    wf(u0, 157, 0, u1, 159, 6, pal.trim);
    for (let u = u0 + 4; u <= u1 - 4; u += 8) {
      wf(u - 1, 151, 1, u + 1, 155, 4, pal.trim);
    }
  }

  // 5. FRONT FACADE (d = 138): arched entrance portico, couture display windows, awnings, balconies & silk banners.
  // Stepped piers across all 3 stories.
  for (const px of [24, 76, 124, 176]) {
    steppedPier(frontW, { center: px, base: GRADE + 1, spring: 61, half: 3, stone: pal.stone, trim: pal.trim });
    steppedPier(frontW, { center: px, base: 67, spring: 110, half: 3, stone: pal.stone, trim: pal.trim });
    steppedPier(frontW, { center: px, base: 116, spring: 153, half: 3, stone: pal.stone, trim: pal.trim });
    buildLantern(frontW, px, 50, 5, pal);
    buildLantern(frontW, px, 146, 5, pal);
  }

  // Grand central arched entrance doorway (unobstructed walk-in) + marble steps.
  g.clearBox(86, GRADE + 1, D_WALL - 6, 114, 54, D_WALL + 4);
  archRing(frontW, { center: MID, spring: 40, radius: 14, thickness: 4, depth: 5, stone: pal.stone, joint: pal.stoneDark, key: pal.goldTrim });
  g.box(82, 0, D_WALL + 1, 118, GRADE, D_WALL + 9, pal.plinth);
  g.box(84, GRADE - 1, D_WALL + 1, 116, GRADE, D_WALL + 7, pal.marbleLight);
  g.box(86, GRADE, D_WALL + 1, 114, GRADE, D_WALL + 4, pal.trim);

  // Flanking deeply recessed floor-to-ceiling couture display windows with striped silk awnings.
  for (const [u0, u1] of [[32, 68], [132, 168]]) {
    carveFramedWindow(g, 'front', D_WALL, u0, u1, 22, 54, pal, rawPanes, pushPane);
    // Striped crimson & gold awning canopy projecting above display window.
    for (let dStep = 1; dStep <= 8; dStep++) {
      const ay = 60 - Math.floor(dStep * 0.65);
      for (let u = u0 - 3; u <= u1 + 3; u++) {
        const stripe = Math.floor((u - u0) / 4) % 2 === 0 ? pal.silkCrimson : pal.silkGold;
        frontW(u, ay, dStep, u, ay + 1, dStep, stripe);
      }
    }
    // Forged awning brackets.
    frontW(u0 - 3, 52, 1, u0 - 2, 59, 6, pal.iron, 'forged_metal');
    frontW(u1 + 2, 52, 1, u1 + 3, 59, 6, pal.iron, 'forged_metal');
  }

  // Story 2 Front: central Juliet balcony + 3 tall couture salon windows.
  carveFramedWindow(g, 'front', D_WALL, 86, 114, 72, 104, pal, rawPanes, pushPane);
  carveFramedWindow(g, 'front', D_WALL, 36, 64, 72, 104, pal, rawPanes, pushPane);
  carveFramedWindow(g, 'front', D_WALL, 136, 164, 72, 104, pal, rawPanes, pushPane);
  // Central projecting stone & wrought-iron Juliet balcony.
  frontW(81, 64, 1, 119, 67, 8, pal.trim);
  for (const cx of [84, 94, 106, 116]) {
    frontW(cx - 1, 59, 1, cx + 1, 63, 6, pal.stoneDark);
  }
  frontW(82, 79, 7, 118, 80, 8, pal.iron, 'forged_metal');
  frontW(82, 68, 7, 83, 80, 8, pal.iron, 'forged_metal');
  frontW(117, 68, 7, 118, 80, 8, pal.iron, 'forged_metal');
  for (let bx = 86; bx <= 114; bx += 4) {
    frontW(bx, 68, 7, bx, 79, 7, pal.iron, 'forged_metal');
  }

  // Story 3 Front: 3 atelier loft windows with wrought-iron flower boxes.
  for (const [u0, u1] of [[38, 62], [86, 114], [138, 162]]) {
    carveFramedWindow(g, 'front', D_WALL, u0, u1, 121, 148, pal, rawPanes, pushPane);
    frontW(u0 - 1, 117, 2, u1 + 1, 120, 6, pal.iron, 'forged_metal');
  }

  // 4 flowing silk couture banners hung from forged arms on front piers.
  const bannerColors = [0x9e2b38, 0x62315c, 0x62315c, 0x9e2b38];
  const bannerXs = [24, 76, 124, 176];
  for (let i = 0; i < bannerXs.length; i++) {
    const bx = bannerXs[i];
    frontW(bx - 5, 104, 2, bx + 5, 105, 8, pal.goldTrim, 'forged_metal');
    pushCloth(rawCloths, bx, 91, D_WALL + 8, 0.65, 1.75, bannerColors[i], 0.065);
  }

  // 6. REAR FACADE (c = 22): silk-bolt delivery arch, 2F silk-airing gallery with pulley beam, 3F clerestory.
  for (const px of [24, 74, 126, 176]) {
    steppedPier(rearW, { center: px, base: GRADE + 1, spring: 61, half: 3, stone: pal.stone, trim: pal.trim });
    steppedPier(rearW, { center: px, base: 67, spring: 110, half: 3, stone: pal.stone, trim: pal.trim });
    steppedPier(rearW, { center: px, base: 116, spring: 153, half: 3, stone: pal.stone, trim: pal.trim });
    buildLantern(rearW, px, 146, 5, pal);
  }
  // Rear bolt-of-silk delivery archway & loading apron.
  g.clearBox(88, GRADE + 1, C - 4, 112, 50, C + 6);
  archRing(rearW, { center: MID, spring: 38, radius: 12, thickness: 4, depth: 5, stone: pal.stone, joint: pal.stoneDark, key: pal.trim });
  g.box(84, 0, C - 8, 116, GRADE, C - 1, pal.plinth);
  carveFramedWindow(g, 'rear', C, 36, 62, 24, 52, pal, rawPanes, pushPane);
  carveFramedWindow(g, 'rear', C, 138, 164, 24, 52, pal, rawPanes, pushPane);

  // Story 2 Rear: projecting silk-airing gallery + pulley hoist beam + 2 hanging dyed silk bolts.
  rearW(62, 63, 1, 138, 66, 10, pal.timber);
  for (const sx of [66, 84, 100, 116, 134]) {
    rearW(sx - 1, 55, 1, sx + 1, 62, 8, pal.timber);
  }
  rearW(62, 78, 9, 138, 80, 10, pal.timber);
  for (let bx = 64; bx <= 136; bx += 6) {
    rearW(bx, 67, 9, bx + 1, 78, 10, pal.timber);
  }
  // Overhead silk-hoist pulley beam projecting from rear gallery roof.
  rearW(96, 108, 1, 104, 111, 14, pal.timber);
  rearW(99, 104, 12, 101, 108, 14, pal.iron, 'forged_metal');
  // 2 airing dyed silk drapes hung from the gallery rail.
  pushCloth(rawCloths, 82, 70, C - 10, 0.72, 1.45, 0xd6a642, 0.055);
  pushCloth(rawCloths, 118, 70, C - 10, 0.72, 1.45, 0x3b6e8c, 0.055);

  carveFramedWindow(g, 'rear', C, 84, 116, 72, 104, pal, rawPanes, pushPane);
  carveFramedWindow(g, 'rear', C, 34, 56, 72, 104, pal, rawPanes, pushPane);
  carveFramedWindow(g, 'rear', C, 144, 166, 72, 104, pal, rawPanes, pushPane);

  // Story 3 Rear: 3 tall drafting clerestory windows.
  for (const [u0, u1] of [[36, 62], [86, 114], [138, 164]]) {
    carveFramedWindow(g, 'rear', C, u0, u1, 120, 148, pal, rawPanes, pushPane);
  }

  // 7. LEFT (a = 18) & RIGHT (b = 182) FACADES: stepped buttress piers, 2-story projecting bay windows & 3-floor windows.
  for (const [face, plane, wf] of [
    ['left', A, leftW],
    ['right', B, rightW],
  ]) {
    for (const pz of [28, 56, 104, 132]) {
      steppedPier(wf, { center: pz, base: GRADE + 1, spring: 61, half: 3, stone: pal.stone, trim: pal.trim });
      steppedPier(wf, { center: pz, base: 67, spring: 110, half: 3, stone: pal.stone, trim: pal.trim });
      steppedPier(wf, { center: pz, base: 116, spring: 153, half: 3, stone: pal.stone, trim: pal.trim });
      buildLantern(wf, pz, 146, 5, pal);
    }
    // Projecting 2-story bay window at center of side facade (z = 62..98).
    buildSideBayWindow(g, face, pal, rawPanes, pushPane);

    // Story 1, 2, 3 flanking mullioned windows + Story 3 central window above bay roof.
    for (const [u0, u1] of [[34, 50], [110, 126]]) {
      carveFramedWindow(g, face, plane, u0, u1, 24, 52, pal, rawPanes, pushPane);
      carveFramedWindow(g, face, plane, u0, u1, 72, 104, pal, rawPanes, pushPane);
      carveFramedWindow(g, face, plane, u0, u1, 122, 148, pal, rawPanes, pushPane);
    }
    carveFramedWindow(g, face, plane, 68, 92, 124, 149, pal, rawPanes, pushPane);
  }

  // 8. Mansard two-slope slate roof with copper ridge cresting & 10 dormers (y = 159..214).
  for (let y = 160; y <= 192; y++) {
    const t = (y - 160) / 32;
    const inset = Math.round(t * 14);
    const rx0 = A - 4 + inset;
    const rx1 = B + 4 - inset;
    const rz0 = C - 4 + inset;
    const rz1 = D_WALL + 4 - inset;
    // Hollow shell for Mansard slope to save vertex budget while keeping watertight exterior.
    g.box(rx0, y, rz0, rx1, y, rz0 + 4, pal.slate);
    g.box(rx0, y, rz1 - 4, rx1, y, rz1, pal.slate);
    g.box(rx0, y, rz0, rx0 + 4, y, rz1, pal.slate);
    g.box(rx1 - 4, y, rz0, rx1, y, rz1, pal.slate);
  }
  // Upper Mansard deck cornice & pitched cap (y = 193..212).
  g.box(A + 9, 192, C + 9, B - 9, 194, D_WALL - 9, pal.copper, 'forged_metal');
  for (let y = 195; y <= 211; y++) {
    const step = (y - 195) * 2;
    const rx0 = A + 11 + Math.min(48, step);
    const rx1 = B - 11 - Math.min(48, step);
    const rz0 = C + 11 + Math.min(42, step);
    const rz1 = D_WALL - 11 - Math.min(42, step);
    if (rx0 >= rx1 || rz0 >= rz1) break;
    g.box(rx0, y, rz0, rx1, y, rz1, pal.slate);
  }
  // Ornamental copper & wrought-iron roof cresting along top ridge.
  g.box(A + 44, 212, 78, B - 44, 214, 82, pal.copper, 'forged_metal');
  for (let fx = A + 48; fx <= B - 48; fx += 12) {
    g.box(fx, 215, 79, fx + 1, 219, 81, pal.goldTrim, 'forged_metal');
  }

  // Ornate Mansard dormers on front, rear, left, and right slopes.
  for (const dx of [48, MID, 152]) {
    buildDormer(g, 'front', D_WALL - 3, dx, 165, pal, rawPanes, pushPane);
    buildDormer(g, 'rear', C + 3, dx, 165, pal, rawPanes, pushPane);
  }
  for (const dz of [52, 108]) {
    buildDormer(g, 'left', A + 3, dz, 165, pal, rawPanes, pushPane);
    buildDormer(g, 'right', B - 3, dz, 165, pal, rawPanes, pushPane);
  }

  // Compute exact occupied center so glassPanes & clothParts align with buildCraftAssetHandle centering.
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
    stories: 3,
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.125},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.225},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.125},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.2141,"y":0,"z":0.0938},"yaw":3.1416},"contactLocal":{"position":{"x":-1.2141,"y":0,"z":-0.6562},"yaw":3.1416},"exitLocal":{"position":{"x":-1.2141,"y":0,"z":0.0938},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.2141,"y":0,"z":1.1438},"yaw":3.1416},"contactLocal":{"position":{"x":1.2141,"y":0,"z":0.3938},"yaw":3.1416},"exitLocal":{"position":{"x":1.2141,"y":0,"z":1.1438},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.2141,"y":0,"z":-0.0875},"yaw":3.1416},"contactLocal":{"position":{"x":1.2141,"y":0,"z":-0.7875},"yaw":3.1416},"exitLocal":{"position":{"x":1.2141,"y":0,"z":-0.0875},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.225]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.2141,0,-0.6562],"domain":"tailoring"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.2141,0,0.3938]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.2141,0,-0.7875],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.3626,14.55,9.55],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.4605,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.109,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.4605,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_loom_floor","floorId":0,"kind":"hall","x":-2.109,"z":0,"hx":2.2848,"hz":3.325,"floorY":0,"ceiling":3.1},{"roomId":"f0_bolt_store","floorId":0,"kind":"storage","x":2.3248,"z":0,"hx":2.069,"hz":3.325,"floorY":0,"ceiling":3.1},{"roomId":"f1_cutting_loft","floorId":1,"kind":"storage","x":-2.109,"z":0,"hx":2.2848,"hz":3.325,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_weaver_quarters","floorId":1,"kind":"bedroom","x":2.3248,"z":0,"hx":2.069,"hz":3.325,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_loom_floor","to":"f0_bolt_store","points":[[-0.9666,0,0],[1.2903,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_cutting_loft","to":"f1_weaver_quarters","points":[[-0.9666,3.25,0],[1.2903,3.25,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_loom_floor","to":"f1_cutting_loft"}],"targets":[{"id":"target_f0_loom_floor","kind":"room","at":[-2.109,0,0]},{"id":"target_f0_bolt_store","kind":"room","at":[2.3248,0,0]},{"id":"target_f1_cutting_loft","kind":"room","at":[-2.109,3.25,0]},{"id":"target_f1_weaver_quarters","kind":"room","at":[2.3248,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_loom_floor"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_loom_floor","floorId":0,"kind":"hall","x":-2.4605,"z":0,"hx":1.9333,"hz":3.325,"floorY":0,"ceiling":3.1},{"roomId":"f0_bolt_store","floorId":0,"kind":"storage","x":1.9732,"z":0,"hx":2.4206,"hz":3.325,"floorY":0,"ceiling":3.1},{"roomId":"f1_cutting_loft","floorId":1,"kind":"storage","x":-2.4605,"z":0,"hx":1.9333,"hz":3.325,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_weaver_quarters","floorId":1,"kind":"bedroom","x":1.9732,"z":0,"hx":2.4206,"hz":3.325,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_loom_floor","to":"f0_bolt_store","points":[[-1.4939,0,0],[0.7629,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_cutting_loft","to":"f1_weaver_quarters","points":[[-1.4939,3.25,0],[0.7629,3.25,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_loom_floor","to":"f1_cutting_loft"}],"targets":[{"id":"target_f0_loom_floor","kind":"room","at":[-2.4605,0,0]},{"id":"target_f0_bolt_store","kind":"room","at":[1.9732,0,0]},{"id":"target_f1_cutting_loft","kind":"room","at":[-2.4605,3.25,0]},{"id":"target_f1_weaver_quarters","kind":"room","at":[1.9732,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_loom_floor"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
