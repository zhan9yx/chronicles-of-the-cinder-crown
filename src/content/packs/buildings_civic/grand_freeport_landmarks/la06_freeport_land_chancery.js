/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la06_freeport_land_chancery.js
 * Session 4 LA06 Batch A - c9_fpt_freeport_land_chancery (自由港地契署, 真实 2 层).
 * Independent V3 Mastercraft module at 1/16m lattice, GRADE = 14 (minY = -0.875m),
 * harbor ashlar foundation grounded to gy = 0, classical colonnaded front portico with
 * anchor and wax-seal relief pediment and 2nd-floor proclamation balcony, rear deed-vault
 * service archway with iron-barred archive windows and copper downspouts, deep-recessed
 * arched windows on all 4 faces, blue-copper roof with dormers and cupola, warm gate lanterns,
 * 6 Freeport civic crest banners, 36 real glass panes, and 2 walkable civic stories.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_fpt_freeport_land_chancery';

const VS = 1 / 16;
const W = 200;
const H = 198;
const D = 156;

const A = 18;
const B = 182;
const C = 22;
const D_WALL = 130;
const MID = 100;
const ZMID = 76;
const GRADE = 14;
const FLOOR2 = 68;
const PLATE = 122;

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
  shortName: 'freeport_land_chancery',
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
  storyHeightsMeters: Object.freeze([
    (FLOOR2 - 2 - GRADE) * VS,
    (PLATE - FLOOR2) * VS,
  ]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0,
    z: (D_WALL - ZMID) * VS,
    widthMeters: 24 * VS,
    heightMeters: 42 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_deed_registry_public_hall',
      name: '一层地契登记办理大厅与契约公示廊',
      story: 1,
      floorY: 0,
      ceilingY: (FLOOR2 - 2 - GRADE) * VS,
      bounds: Object.freeze({
        minX: (A + 5 - MID) * VS,
        maxX: (B - 5 - MID) * VS,
        minZ: (C + 5 - ZMID) * VS,
        maxZ: (D_WALL - 5 - ZMID) * VS,
      }),
    }),
    Object.freeze({
      id: 'second_deed_archive_harbor_treasury',
      name: '二层地契档案馆与港务财政官署',
      story: 2,
      floorY: (FLOOR2 - GRADE) * VS,
      ceilingY: (PLATE - GRADE) * VS,
      bounds: Object.freeze({
        minX: (A + 5 - MID) * VS,
        maxX: (B - 5 - MID) * VS,
        minZ: (C + 5 - ZMID) * VS,
        maxZ: (D_WALL - 5 - ZMID) * VS,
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

function carveCivicArchWindow(g, face, plane, u0, u1, v0, v1, pal, panes, pushPane, ironBars = false) {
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

  // Carved keystone, deep-recessed stone jambs & corbelled sill.
  wf(uMid - 1, v1 + 1, 1, uMid + 1, v1 + 3, 5, pal.gold, 'forged_metal');
  wf(u0 - 3, v0 - 3, -1, u1 + 3, v0 - 1, 4, pal.trim);
  wf(u0 - 2, v0 - 5, 1, u0, v0 - 4, 4, pal.stoneDark);
  wf(u1, v0 - 5, 1, u1 + 2, v0 - 4, 4, pal.stoneDark);
  wf(u0 - 2, v0, -1, u0 - 1, springY + 1, 3, pal.trim);
  wf(u1 + 1, v0, -1, u1 + 2, springY + 1, 3, pal.trim);

  // Mullions & optional heavy forged-iron archive security bars.
  const vMid = Math.round((v0 + springY) / 2);
  wf(uMid, v0, -2, uMid, v1 - 1, -1, pal.timber);
  wf(u0, vMid, -2, u1, vMid, -1, pal.timber);
  wf(u0, springY, -2, u1, springY, -1, pal.timber);
  wf(u0, v0, -2, u1, v0, -1, pal.timber);
  if (ironBars) {
    for (let u = u0 + 3; u <= u1 - 3; u += 4) {
      wf(u, v0 + 1, 0, u, springY + 2, 1, pal.iron, 'forged_metal');
    }
    wf(u0 + 1, vMid - 4, 0, u1 - 1, vMid - 4, 1, pal.iron, 'forged_metal');
    wf(u0 + 1, vMid + 5, 0, u1 - 1, vMid + 5, 1, pal.iron, 'forged_metal');
  }

  const uCenter = (u0 + u1) / 2;
  const vCenter = (v0 + springY + archR * 0.45) / 2;
  const spanW = (u1 - u0 + 1) * VS;
  const spanH = (springY + archR * 0.45 - v0 + 1) * VS;
  const depthPlane = plane - sign * 2;
  if (isSide) {
    pushPane(panes, depthPlane, vCenter, uCenter, spanW, spanH, Math.PI / 2, 0xa8cee0);
  } else {
    pushPane(panes, uCenter, vCenter, depthPlane, spanW, spanH, 0, 0xa8cee0);
  }
}

function buildGateLantern(wf, u, v, dOut, pal) {
  wf(u, v + 3, 1, u, v + 4, dOut, pal.iron, 'forged_metal');
  wf(u - 1, v + 1, dOut - 1, u + 1, v + 2, dOut + 1, pal.bronze, 'forged_metal');
  wf(u - 1, v - 2, dOut - 1, u + 1, v, dOut + 1, pal.lamp, 'emissive_lamp');
  wf(u - 1, v - 3, dOut - 1, u + 1, v - 3, dOut + 1, pal.bronze, 'forged_metal');
}

function buildCopperDormer(g, face, plane, uCenter, yBase, pal, panes, pushPane) {
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const halfW = 8;
  const hDormer = 18;
  for (let du = -halfW; du <= halfW; du++) {
    const u = uCenter + du;
    const roofH = Math.max(0, halfW - Math.abs(du));
    const topY = yBase + hDormer + roofH;
    if (isSide) {
      const x0 = Math.min(plane, plane + sign * 8);
      const x1 = Math.max(plane, plane + sign * 8);
      g.box(x0, yBase, u, x1, topY, u, pal.trim);
      g.box(x0 - sign, topY, u, x1 + sign, topY + 2, u, pal.copperBlue, 'forged_metal');
      if (Math.abs(du) <= halfW - 3) {
        g.clearBox(x0, yBase + 2, u, x1, yBase + hDormer - 3, u);
      }
    } else {
      const z0 = Math.min(plane, plane + sign * 8);
      const z1 = Math.max(plane, plane + sign * 8);
      g.box(u, yBase, z0, u, topY, z1, pal.trim);
      g.box(u, topY, z0 - sign, u, topY + 2, z1 + sign, pal.copperBlue, 'forged_metal');
      if (Math.abs(du) <= halfW - 3) {
        g.clearBox(u, yBase + 2, z0, u, yBase + hDormer - 3, z1);
      }
    }
  }
  const spanW = (halfW * 2 - 5) * VS;
  const spanH = (hDormer - 4) * VS;
  const vCenter = yBase + hDormer / 2;
  const depthPlane = plane + sign * 2;
  if (isSide) {
    pushPane(panes, depthPlane, vCenter, uCenter, spanW, spanH, Math.PI / 2, 0xa8cee0);
  } else {
    pushPane(panes, uCenter, vCenter, depthPlane, spanW, spanH, 0, 0xa8cee0);
  }
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  const pal = {
    plinth: 0x7b8085,
    stone: paint('ashlar', 0xd6cbb8),
    stoneDark: paint('ashlar', 0xaba08d),
    trim: 0xeee5d5,
    plaster: paint('plaster', 0xe4dac8),
    floorStone: 0xc2b9a9,
    floorSlate: 0x8d959c,
    timber: 0x5c3e28,
    parquet: 0x996d45,
    waxRed: 0x9e2b34,
    navy: 0x243f66,
    copperBlue: 0x3b7680,
    copperLight: 0x5798a1,
    bronze: 0x8f6b34,
    gold: 0xdcb04c,
    iron: 0x2e3238,
    lamp: 0xffde8a,
  };

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (arr, gx, gy, gz, wM, hM, rotY, tint) => {
    arr.push({ gx, gy, gz, size: [wM, hM], rotY, tint });
  };
  const pushCloth = (arr, gx, gy, gz, wM, hM, tint, amp = 0.055) => {
    arr.push({ gx, gy, gz, size: [wM, hM], tint, pin: 'top', amplitude: amp });
  };

  // 1. Heavy Harbor Ashlar Foundation & Treasury Vault Base grounded 100% to gy = 0.
  g.box(A - 4, 0, C - 4, B + 4, GRADE - 3, D_WALL + 4, pal.plinth);
  g.box(A - 3, GRADE - 2, C - 3, B + 3, GRADE, D_WALL + 3, pal.stoneDark);
  g.box(A - 2, GRADE + 1, C - 2, B + 2, GRADE + 2, D_WALL + 2, pal.trim);

  // 2. Main 2-Story Classical Civic Masonry Shell (5-voxel thick walls).
  g.box(A, GRADE + 1, C, B, PLATE, D_WALL, pal.stone);
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, PLATE - 2, D_WALL - 5);

  // Carved classical belt-course stringcourse at Story 2 & corbelled dentil eave cornice at PLATE.
  g.box(A - 3, FLOOR2 - 3, C - 3, B + 3, FLOOR2, D_WALL + 3, pal.trim);
  g.box(A - 4, PLATE - 3, C - 4, B + 4, PLATE + 1, D_WALL + 4, pal.trim);
  for (let x = A - 2; x <= B + 2; x += 6) {
    g.box(x, PLATE - 6, C - 4, x + 2, PLATE - 4, C - 1, pal.stoneDark);
    g.box(x, PLATE - 6, D_WALL + 1, x + 2, PLATE - 4, D_WALL + 4, pal.stoneDark);
  }
  for (let z = C - 2; z <= D_WALL + 2; z += 6) {
    g.box(A - 4, PLATE - 6, z, A - 1, PLATE - 4, z + 2, pal.stoneDark);
    g.box(B + 1, PLATE - 6, z, B + 4, PLATE - 4, z + 2, pal.stoneDark);
  }

  // 3. WALKABLE INTERIOR STORY 1: Deed Registry Public Hall & Proclamation Notice Gallery.
  for (let x = A + 5; x <= B - 5; x += 6) {
    for (let z = C + 5; z <= D_WALL - 5; z += 6) {
      const col = ((Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0) ? pal.floorStone : pal.floorSlate;
      g.box(x, GRADE, z, Math.min(B - 5, x + 5), GRADE, Math.min(D_WALL - 5, z + 5), col);
    }
  }
  // 4 interior marble civic columns grounded to gy = 0.
  for (const [cx, cz] of [[66, 54], [134, 54], [66, 98], [134, 98]]) {
    g.box(cx - 3, 0, cz - 3, cx + 3, GRADE + 3, cz + 3, pal.plinth);
    g.box(cx - 2, GRADE + 4, cz - 2, cx + 2, PLATE - 2, cz + 2, pal.trim);
    g.box(cx - 3, FLOOR2 - 4, cz - 3, cx + 3, FLOOR2 - 2, cz + 3, pal.gold, 'forged_metal');
  }
  // West Wing: Oak & Brass Deed Registration Counters.
  g.box(32, GRADE + 1, 56, 40, GRADE + 14, 100, pal.timber);
  g.box(31, GRADE + 15, 55, 41, GRADE + 16, 101, pal.trim);
  for (const cz of [62, 78, 94]) {
    g.box(39, GRADE + 17, cz - 1, 40, GRADE + 22, cz + 1, pal.bronze, 'forged_metal');
  }
  // East Wall: Carved Deed Proclamation Notice Boards (契约公示廊).
  g.box(B - 8, GRADE + 10, 56, B - 6, GRADE + 32, 104, pal.timber);
  g.box(B - 9, GRADE + 13, 60, B - 8, GRADE + 29, 76, pal.trim);
  g.box(B - 9, GRADE + 13, 84, B - 8, GRADE + 29, 100, pal.trim);
  g.box(B - 9, GRADE + 15, 67, B - 9, GRADE + 17, 69, pal.waxRed);
  g.box(B - 9, GRADE + 15, 91, B - 9, GRADE + 17, 93, pal.waxRed);

  // 4. WALKABLE INTERIOR STORY 2: Deed Archive & Harbor Treasury Chancery + Grand Oak Staircase.
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2, D_WALL - 5, pal.parquet);
  // North-East wide unobstructed oak staircase rising from y = 15 to y = 68.
  g.clearBox(136, FLOOR2 - 2, 28, 174, FLOOR2, 44);
  for (let s = 0; s < 27; s++) {
    const sx = 138 + Math.floor(s * 1.22);
    const sy = GRADE + 1 + s * 2;
    g.box(sx, sy, 29, sx + 2, sy + 1, 43, pal.timber);
    if (s % 3 === 0) {
      g.box(sx, sy + 2, 43, sx, sy + 11, 43, pal.bronze, 'forged_metal');
    }
  }
  // Story 2 West Wing: Tall Deed-Scroll Archive Shelving Bays.
  for (const sz of [50, 74, 98]) {
    g.box(28, FLOOR2 + 1, sz, 56, FLOOR2 + 34, sz + 4, pal.timber);
    for (let sy = FLOOR2 + 6; sy <= FLOOR2 + 30; sy += 8) {
      g.box(29, sy, sz + 1, 55, sy + 3, sz + 3, pal.trim);
    }
  }
  // Story 2 East Wing: Harbor Treasurer's Grand Desk & Iron Deed Vault Chest.
  g.box(142, FLOOR2 + 1, 66, 158, FLOOR2 + 13, 94, pal.timber);
  g.box(141, FLOOR2 + 14, 65, 159, FLOOR2 + 15, 95, pal.gold, 'forged_metal');
  g.box(164, FLOOR2 + 1, 74, 173, FLOOR2 + 14, 88, pal.iron, 'forged_metal');
  g.box(163, FLOOR2 + 6, 78, 164, FLOOR2 + 10, 84, pal.gold, 'forged_metal');

  // 5. FRONT FACADE (D_WALL = 130): Colonnaded Arched Portico, Anchor & Wax-Seal Pediment, Proclamation Balcony.
  const frontW = wallFrame(g, 'front', D_WALL);
  const rearW = wallFrame(g, 'rear', C);
  const leftW = wallFrame(g, 'left', A);
  const rightW = wallFrame(g, 'right', B);

  for (const px of [24, 56, 82, 118, 144, 176]) {
    g.box(px - 3, 0, D_WALL + 1, px + 3, GRADE, D_WALL + 5, pal.plinth);
    steppedPier(frontW, { center: px, base: GRADE + 1, spring: FLOOR2 - 3, half: 3, stone: pal.stone, trim: pal.trim });
    steppedPier(frontW, { center: px, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: pal.stone, trim: pal.trim });
    buildGateLantern(frontW, px, 56, 6, pal);
    buildGateLantern(frontW, px, 112, 6, pal);
  }

  // Front Grand Arched Entrance Doorway (x = 88..112, y = 15..56).
  g.clearBox(88, GRADE + 1, D_WALL - 6, 112, 56, D_WALL + 4);
  archRing(frontW, {
    center: MID,
    spring: 44,
    radius: 12,
    thickness: 4,
    depth: 5,
    stone: pal.trim,
    joint: pal.stoneDark,
    key: pal.gold,
  });

  // Projecting Classical Colonnaded Portico (x = 68..132, z = D_WALL+1..D_WALL+15) grounded 100% to gy = 0.
  g.box(68, 0, D_WALL + 1, 132, GRADE, D_WALL + 15, pal.plinth);
  g.box(70, GRADE - 2, D_WALL + 1, 130, GRADE, D_WALL + 13, pal.trim);
  // Wide marble entry steps descending outward from portico deck.
  g.box(78, 0, D_WALL + 15, 122, GRADE - 3, D_WALL + 19, pal.plinth);
  g.box(80, GRADE - 4, D_WALL + 15, 120, GRADE - 2, D_WALL + 18, pal.trim);
  // 4 freestanding classical portico columns rising from grounded plinths to Story 2 Proclamation Balcony.
  for (const cx of [72, 88, 112, 128]) {
    g.box(cx - 3, 0, D_WALL + 9, cx + 3, GRADE + 4, D_WALL + 14, pal.trim);
    g.box(cx - 2, GRADE + 5, D_WALL + 10, cx + 2, FLOOR2 - 3, D_WALL + 13, pal.stone);
    g.box(cx - 3, FLOOR2 - 5, D_WALL + 9, cx + 3, FLOOR2 - 2, D_WALL + 14, pal.trim);
  }

  // Story 2 Proclamation Balcony (宣契阳台) above portico with stone balustrade & 4 upper portico columns.
  g.box(68, FLOOR2 - 2, D_WALL + 1, 132, FLOOR2 + 1, D_WALL + 15, pal.trim);
  g.box(68, FLOOR2 + 12, D_WALL + 13, 132, FLOOR2 + 14, D_WALL + 15, pal.trim);
  for (let bx = 70; bx <= 130; bx += 5) {
    g.box(bx, FLOOR2 + 2, D_WALL + 13, bx + 1, FLOOR2 + 11, D_WALL + 14, pal.stone);
  }
  for (const cx of [72, 128]) {
    g.box(cx - 2, FLOOR2 + 2, D_WALL + 10, cx + 2, PLATE - 3, D_WALL + 13, pal.stone);
    g.box(cx - 3, PLATE - 5, D_WALL + 9, cx + 3, PLATE - 2, D_WALL + 14, pal.trim);
  }
  // Upper Portico Entablature & Sculpted Triangular Pediment (山花) with Maritime Anchor & Wax-Seal Relief!
  g.box(66, PLATE - 2, D_WALL + 1, 134, PLATE + 3, D_WALL + 15, pal.trim);
  for (let dy = 0; dy <= 24; dy++) {
    const halfSpan = Math.max(2, Math.round(35 * (1 - dy / 24)));
    g.box(MID - halfSpan, PLATE + 4 + dy, D_WALL + 2, MID + halfSpan, PLATE + 4 + dy, D_WALL + 13, pal.stone);
    // Raking cornice molding along pediment edges.
    g.box(MID - halfSpan - 2, PLATE + 4 + dy, D_WALL + 12, MID - halfSpan + 1, PLATE + 5 + dy, D_WALL + 16, pal.trim);
    g.box(MID + halfSpan - 1, PLATE + 4 + dy, D_WALL + 12, MID + halfSpan + 2, PLATE + 5 + dy, D_WALL + 16, pal.trim);
  }
  // Crimson Wax-Seal Medallion & Gilt-Bronze Anchor Relief inside Pediment Tympanum!
  for (let dx = -7; dx <= 7; dx++) {
    for (let dy = -7; dy <= 7; dy++) {
      if (dx * dx + dy * dy <= 49) {
        g.set(MID + dx, PLATE + 14 + dy, D_WALL + 14, pal.waxRed);
      }
    }
  }
  // Gilt-bronze anchor sculpted directly over the crimson wax-seal medallion.
  g.box(MID - 1, PLATE + 8, D_WALL + 15, MID + 1, PLATE + 20, D_WALL + 15, pal.gold, 'forged_metal');
  g.box(MID - 5, PLATE + 17, D_WALL + 15, MID + 5, PLATE + 18, D_WALL + 15, pal.gold, 'forged_metal');
  g.box(MID - 5, PLATE + 9, D_WALL + 15, MID + 5, PLATE + 10, D_WALL + 15, pal.gold, 'forged_metal');
  g.box(MID - 6, PLATE + 10, D_WALL + 15, MID - 4, PLATE + 12, D_WALL + 15, pal.gold, 'forged_metal');
  g.box(MID + 4, PLATE + 10, D_WALL + 15, MID + 6, PLATE + 12, D_WALL + 15, pal.gold, 'forged_metal');

  // Front Flanking 1F & 2F Classical Arched Windows (9 glassPanes).
  for (const [u0, u1] of [[30, 50], [60, 76], [124, 140], [150, 170]]) {
    carveCivicArchWindow(g, 'front', D_WALL, u0, u1, 22, 56, pal, rawPanes, pushPane, false);
    carveCivicArchWindow(g, 'front', D_WALL, u0, u1, 76, 112, pal, rawPanes, pushPane, false);
  }
  // Story 2 Central Proclamation Balcony Arched Window/Door.
  carveCivicArchWindow(g, 'front', D_WALL, 88, 112, 74, 112, pal, rawPanes, pushPane, false);

  // 4 Front Freeport Maritime Civic Crest Banners + 2 Rear Banners (total 6 clothParts >= 4).
  const frontBanners = [
    [56, 98, D_WALL + 9, 0.82, 1.95, 0x243f66],
    [72, 100, D_WALL + 16, 0.86, 2.05, 0x9e2b34],
    [128, 100, D_WALL + 16, 0.86, 2.05, 0x9e2b34],
    [144, 98, D_WALL + 9, 0.82, 1.95, 0x243f66],
  ];
  for (const [tx, ty, tz, tw, th, tcol] of frontBanners) {
    frontW(tx - 4, ty + 13, 2, tx + 4, ty + 14, tz - D_WALL, pal.gold, 'forged_metal');
    pushCloth(rawCloths, tx, ty, tz, tw, th, tcol, 0.06);
  }

  // 6. REAR FACADE (C = 22): Deed-Vault Escort Door, Iron-Barred Archive Windows, Stepped Piers & Downspouts.
  for (const px of [24, 56, 82, 118, 144, 176]) {
    g.box(px - 3, 0, C - 5, px + 3, GRADE, C - 1, pal.plinth);
    steppedPier(rearW, { center: px, base: GRADE + 1, spring: FLOOR2 - 3, half: 3, stone: pal.stone, trim: pal.trim });
    steppedPier(rearW, { center: px, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: pal.stone, trim: pal.trim });
    if (px === 24 || px === 82 || px === 118 || px === 176) {
      rearW(px + 3, GRADE + 1, 2, px + 4, PLATE, 4, pal.copperBlue, 'forged_metal');
      rearW(px + 2, GRADE + 1, 2, px + 5, GRADE + 3, 6, pal.copperBlue, 'forged_metal');
    }
    buildGateLantern(rearW, px, 112, 6, pal);
  }
  // Rear Armored Deed-Vault Escort Service Doorway + Grounded Loading Apron.
  g.clearBox(88, GRADE + 1, C - 4, 112, 52, C + 6);
  archRing(rearW, {
    center: MID,
    spring: 40,
    radius: 12,
    thickness: 4,
    depth: 5,
    stone: pal.stoneDark,
    joint: pal.plinth,
    key: pal.iron,
  });
  g.box(82, 0, C - 9, 118, GRADE, C - 1, pal.plinth);
  g.box(84, GRADE - 1, C - 7, 116, GRADE, C - 1, pal.trim);

  // Rear 1F & 2F Iron-Barred Archive Tall Windows (9 glassPanes).
  for (const [u0, u1] of [[30, 50], [60, 76], [124, 140], [150, 170]]) {
    carveCivicArchWindow(g, 'rear', C, u0, u1, 22, 56, pal, rawPanes, pushPane, true);
    carveCivicArchWindow(g, 'rear', C, u0, u1, 76, 112, pal, rawPanes, pushPane, true);
  }
  carveCivicArchWindow(g, 'rear', C, 88, 112, 76, 112, pal, rawPanes, pushPane, true);
  // 2 Rear Civic Banners on flanking piers.
  for (const [tx, tcol] of [[82, 0x243f66], [118, 0xdcb04c]]) {
    rearW(tx - 4, 108, 2, tx + 4, 109, 9, pal.gold, 'forged_metal');
    pushCloth(rawCloths, tx, 95, C - 9, 0.78, 1.85, tcol, 0.055);
  }

  // 7. LEFT (A = 18) & RIGHT (B = 182): Continuous Deep-Recessed Classical Arched Windows & Stepped Piers.
  for (const [face, plane, wf] of [
    ['left', A, leftW],
    ['right', B, rightW],
  ]) {
    const sign = face === 'left' ? -1 : 1;
    for (const pz of [28, 60, 92, 124]) {
      const xA = Math.min(plane + sign, plane + sign * 5);
      const xB = Math.max(plane + sign, plane + sign * 5);
      g.box(xA, 0, pz - 3, xB, GRADE, pz + 3, pal.plinth);
      steppedPier(wf, { center: pz, base: GRADE + 1, spring: FLOOR2 - 3, half: 3, stone: pal.stone, trim: pal.trim });
      steppedPier(wf, { center: pz, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: pal.stone, trim: pal.trim });
      buildGateLantern(wf, pz, 56, 6, pal);
      buildGateLantern(wf, pz, 112, 6, pal);
    }
    for (const [u0, u1] of [[34, 54], [66, 86], [98, 118]]) {
      carveCivicArchWindow(g, face, plane, u0, u1, 22, 56, pal, rawPanes, pushPane, false);
      carveCivicArchWindow(g, face, plane, u0, u1, 76, 112, pal, rawPanes, pushPane, false);
    }
  }

  // 8. BLUE-COPPER HIPPED CIVIC ROOF + SKYLIGHT DORMERS + HARBOR CUPOLA (y = 123..195).
  const halfSpanX = (B - A) / 2 + 6;
  const halfSpanZ = (D_WALL - C) / 2 + 6;
  for (let y = PLATE + 2; y <= PLATE + 48; y++) {
    const t = (y - (PLATE + 2)) / 46;
    const rx = Math.round(halfSpanX * (1 - t * 0.62));
    const rz = Math.round(halfSpanZ * (1 - t * 0.85));
    const x0 = MID - rx;
    const x1 = MID + rx;
    const z0 = ZMID - rz;
    const z1 = ZMID + rz;
    const col = (y % 5 === 0) ? pal.copperLight : pal.copperBlue;
    g.box(x0, y, z0, x1, y, z1, col, 'forged_metal');
    if (rx > 4 && rz > 4 && y < PLATE + 46) {
      g.clearBox(x0 + 3, y, z0 + 3, x1 - 3, y, z1 - 3);
    }
  }
  // Raised gilded copper roof ridge cresting.
  g.box(MID - 32, PLATE + 49, ZMID - 2, MID + 32, PLATE + 51, ZMID + 2, pal.gold, 'forged_metal');

  // 4 Front/Rear & 2 Left/Right Blue-Copper Skylight Dormers (+6 = 36 glassPanes >= 20).
  for (const dx of [46, 154]) {
    buildCopperDormer(g, 'front', D_WALL - 8, dx, PLATE + 8, pal, rawPanes, pushPane);
    buildCopperDormer(g, 'rear', C + 8, dx, PLATE + 8, pal, rawPanes, pushPane);
  }
  buildCopperDormer(g, 'left', A + 8, ZMID, PLATE + 8, pal, rawPanes, pushPane);
  buildCopperDormer(g, 'right', B - 8, ZMID, PLATE + 8, pal, rawPanes, pushPane);

  // Central Maritime Copper Lantern Cupola & Gilt Anchor Finial (y = PLATE+48..195).
  const cBase = PLATE + 48;
  g.box(MID - 10, cBase, ZMID - 10, MID + 10, cBase + 3, ZMID + 10, pal.trim);
  for (const [dx, dz] of [[-8, -8], [8, -8], [-8, 8], [8, 8]]) {
    g.box(MID + dx - 1, cBase + 4, ZMID + dz - 1, MID + dx + 1, cBase + 14, ZMID + dz + 1, pal.trim);
  }
  g.box(MID - 2, cBase + 6, ZMID - 2, MID + 2, cBase + 11, ZMID + 2, pal.lamp, 'emissive_lamp');
  for (let dy = 0; dy <= 10; dy++) {
    const r = Math.max(1, Math.round(11 * (1 - dy / 10)));
    g.box(MID - r, cBase + 14 + dy, ZMID - r, MID + r, cBase + 14 + dy, ZMID + r, dy % 3 === 0 ? pal.copperLight : pal.copperBlue, 'forged_metal');
  }
  g.box(MID - 1, cBase + 25, ZMID - 1, MID + 1, cBase + 32, ZMID + 1, pal.gold, 'forged_metal');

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
    cupolaFinialHeightMeters: (cBase + 32 - GRADE) * VS,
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.0313},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.1313},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.0313},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1747,"y":0,"z":0.1078},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1747,"y":0,"z":-0.6422},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1747,"y":0,"z":0.1078},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.1747,"y":0,"z":1.1353},"yaw":3.1416},"contactLocal":{"position":{"x":1.1747,"y":0,"z":0.3853},"yaw":3.1416},"exitLocal":{"position":{"x":1.1747,"y":0,"z":1.1353},"yaw":6.2832}},{"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":0.8391,"y":0.85,"z":0.0578},"yaw":3.1416},"contactLocal":{"position":{"x":0.8391,"y":0.85,"z":-0.6422},"yaw":3.1416},"exitLocal":{"position":{"x":0.8391,"y":0.85,"z":0.0578},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.1313]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1747,0,-0.6422],"domain":"scribing"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.1747,0,0.3853]},{"id":"ledger_lectern_text","kind":"text","socket":"sock_ledger_lectern_text","at":[0.8391,0.85,-0.6422]},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.9876,13.175,9.3626],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.3807,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.0406,0,0],"yaw":0,"sizeM":[0.93,3.7,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.3807,0,0],"yaw":0,"sizeM":[0.93,3.7,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.5,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-2.0406,"z":0,"hx":2.2107,"hz":3.2538,"floorY":0,"ceiling":3.35},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":2.2507,"z":0,"hx":2.0006,"hz":3.2538,"floorY":0,"ceiling":3.35},{"roomId":"f1_gallery_walk","floorId":1,"kind":"storage","x":-2.0406,"z":0,"hx":2.2107,"hz":3.2538,"floorY":3.5,"ceiling":3.25},{"roomId":"f1_scribe_chamber","floorId":1,"kind":"bedroom","x":2.2507,"z":0,"hx":2.0006,"hz":3.2538,"floorY":3.5,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-0.9352,0,0],[1.2504,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_gallery_walk","to":"f1_scribe_chamber","points":[[-0.9352,3.5,0],[1.2504,3.5,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_main_nave","to":"f1_gallery_walk"}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-2.0406,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[2.2507,0,0]},{"id":"target_f1_gallery_walk","kind":"room","at":[-2.0406,3.5,0]},{"id":"target_f1_scribe_chamber","kind":"room","at":[2.2507,3.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.5,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-2.3807,"z":0,"hx":1.8706,"hz":3.2538,"floorY":0,"ceiling":3.35},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":1.9105,"z":0,"hx":2.3408,"hz":3.2538,"floorY":0,"ceiling":3.35},{"roomId":"f1_gallery_walk","floorId":1,"kind":"storage","x":-2.3807,"z":0,"hx":1.8706,"hz":3.2538,"floorY":3.5,"ceiling":3.25},{"roomId":"f1_scribe_chamber","floorId":1,"kind":"bedroom","x":1.9105,"z":0,"hx":2.3408,"hz":3.2538,"floorY":3.5,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-1.4454,0,0],[0.7401,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_gallery_walk","to":"f1_scribe_chamber","points":[[-1.4454,3.5,0],[0.7401,3.5,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_main_nave","to":"f1_gallery_walk"}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-2.3807,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[1.9105,0,0]},{"id":"target_f1_gallery_walk","kind":"room","at":[-2.3807,3.5,0]},{"id":"target_f1_scribe_chamber","kind":"room","at":[1.9105,3.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
