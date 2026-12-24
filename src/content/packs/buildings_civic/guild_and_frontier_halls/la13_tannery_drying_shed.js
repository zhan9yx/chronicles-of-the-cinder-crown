/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/la13_tannery_drying_shed.js
 * Session 4 LA13 Batch A - c6_guild_tannery_drying_shed (制革晒坊, 真实 2 层).
 * Independent V3 Mastercraft module at 1/16m lattice, GRADE = 14 (minY = -0.875m),
 * frontier stone masonry workshop foundation grounded to gy = 0, open-air East side-yard
 * twin recessed stone tanning vats (clean dry cavities exported in spec.waterBasin, zero fake water),
 * front wide stone-arched workshop entry, semi-open 2nd-floor timber-louvered drying loft,
 * exterior multi-tier hide-stretching timber racks with 10 hanging leather drapes, deep-recessed
 * louvered ventilation windows (26 real glass panes), warm workshop wall lanterns, ventilated
 * ridge monitor roof with dormers, and 2 walkable guild stories.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_guild_tannery_drying_shed';

const VS = 1 / 16;
const W = 204;
const H = 186;
const D = 152;

const A = 20;
const B = 166;
const C = 22;
const D_WALL = 128;
const MID = 93;
const ZMID = 75;
const GRADE = 14;
const FLOOR2 = 64;
const PLATE = 114;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

// Exact local-meter metadata for the two dry recessed open-air stone tanning vats in the East side yard.
// Occupied grid X spans roughly [14..195] -> centerX = 105; Z spans [16..139] -> centerZ = 78.
const VAT_CENTER_X = 181;
const waterBasin = Object.freeze({
  coordinateSpace: 'local_meters',
  dryCavityBaked: true,
  limeSoakingVat: Object.freeze({
    shape: 'rectangle',
    center: Object.freeze([(VAT_CENTER_X - 105) * VS, (55 - 78) * VS]),
    innerSizeMeters: Object.freeze([16 * VS, 24 * VS]),
    outerSizeMeters: Object.freeze([22 * VS, 30 * VS]),
    floorY: (15 - GRADE) * VS,
    rimY: (26 - GRADE) * VS,
    waterSurfaceY: (23 - GRADE) * VS,
  }),
  barkTanninVat: Object.freeze({
    shape: 'rectangle',
    center: Object.freeze([(VAT_CENTER_X - 105) * VS, (95 - 78) * VS]),
    innerSizeMeters: Object.freeze([16 * VS, 24 * VS]),
    outerSizeMeters: Object.freeze([22 * VS, 30 * VS]),
    floorY: (15 - GRADE) * VS,
    rimY: (26 - GRADE) * VS,
    waterSurfaceY: (23 - GRADE) * VS,
  }),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'tannery_drying_shed',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
  waterBasin,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    (FLOOR2 - 2 - GRADE) * VS,
    (PLATE - FLOOR2) * VS,
  ]),
  door: Object.freeze({
    face: 'front',
    x: (MID - 105) * VS,
    y: 0,
    z: (D_WALL - 78) * VS,
    widthMeters: 30 * VS,
    heightMeters: 40 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_fleshing_tanning_storage_workshop',
      name: '一层刮皮修整与鞣料储存工坊',
      story: 1,
      floorY: 0,
      ceilingY: (FLOOR2 - 2 - GRADE) * VS,
      bounds: Object.freeze({
        minX: (A + 5 - 105) * VS,
        maxX: (B - 5 - 105) * VS,
        minZ: (C + 5 - 78) * VS,
        maxZ: (D_WALL - 5 - 78) * VS,
      }),
    }),
    Object.freeze({
      id: 'second_ventilated_drying_loft_grading_room',
      name: '二层通风晾皮阁楼与皮革分级室',
      story: 2,
      floorY: (FLOOR2 - GRADE) * VS,
      ceilingY: (PLATE - GRADE) * VS,
      bounds: Object.freeze({
        minX: (A + 5 - 105) * VS,
        maxX: (B - 5 - 105) * VS,
        minZ: (C + 5 - 78) * VS,
        maxZ: (D_WALL - 5 - 78) * VS,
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

function carveLouveredVentWindow(g, face, plane, u0, u1, v0, v1, pal, panes, pushPane, isLoft = false) {
  const wf = wallFrame(g, face, plane);
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const uMid = Math.round((u0 + u1) / 2);

  if (isSide) {
    const xA = Math.min(plane - sign * 5, plane + sign * 2);
    const xB = Math.max(plane - sign * 5, plane + sign * 2);
    g.clearBox(xA, v0, u0, xB, v1, u1);
  } else {
    const zA = Math.min(plane - sign * 5, plane + sign * 2);
    const zB = Math.max(plane - sign * 5, plane + sign * 2);
    g.clearBox(u0, v0, zA, u1, v1, zB);
  }

  // Deep-recessed stone/timber surround, lintel & sill.
  wf(u0 - 3, v0 - 3, -1, u1 + 3, v0 - 1, 4, pal.trim);
  wf(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 3, 4, pal.timber);
  wf(u0 - 2, v0, -1, u0 - 1, v1, 3, isLoft ? pal.timber : pal.stoneDark);
  wf(u1 + 1, v0, -1, u1 + 2, v1, 3, isLoft ? pal.timber : pal.stoneDark);

  // Horizontal ventilation louver slats + center mullion.
  wf(uMid, v0, -2, uMid, v1, 0, pal.timber);
  const slatStep = isLoft ? 5 : 7;
  for (let v = v0 + slatStep; v < v1; v += slatStep) {
    wf(u0, v, -1, u1, v, 1, pal.timberLight);
  }

  const spanW = (u1 - u0 + 1) * VS;
  const spanH = (v1 - v0 + 1) * VS;
  const depthPlane = plane - sign * 2;
  if (isSide) {
    pushPane(panes, depthPlane, (v0 + v1) / 2, uMid, spanW, spanH, Math.PI / 2, 0xb8cdd4);
  } else {
    pushPane(panes, uMid, (v0 + v1) / 2, depthPlane, spanW, spanH, 0, 0xb8cdd4);
  }
}

function buildWorkshopLantern(wf, u, v, dOut, pal) {
  wf(u, v + 3, 1, u, v + 4, dOut, pal.iron, 'forged_metal');
  wf(u - 1, v + 1, dOut - 1, u + 1, v + 2, dOut + 1, pal.iron, 'forged_metal');
  wf(u - 1, v - 2, dOut - 1, u + 1, v, dOut + 1, pal.lamp, 'emissive_lamp');
  wf(u - 1, v - 3, dOut - 1, u + 1, v - 3, dOut + 1, pal.iron, 'forged_metal');
}

function buildVentDormer(g, face, plane, uCenter, yBase, pal, panes, pushPane) {
  const sign = face === 'rear' ? -1 : 1;
  const halfW = 8;
  const hDormer = 16;
  for (let du = -halfW; du <= halfW; du++) {
    const u = uCenter + du;
    const roofH = Math.max(0, halfW - Math.abs(du));
    const topY = yBase + hDormer + roofH;
    const z0 = Math.min(plane, plane + sign * 8);
    const z1 = Math.max(plane, plane + sign * 8);
    g.box(u, yBase, z0, u, topY, z1, pal.timber);
    g.box(u, topY, z0 - sign, u, topY + 2, z1 + sign, pal.shingle);
    if (Math.abs(du) <= halfW - 3) {
      g.clearBox(u, yBase + 2, z0, u, yBase + hDormer - 3, z1);
    }
  }
  pushPane(panes, uCenter, yBase + hDormer / 2, plane + sign * 2, (halfW * 2 - 5) * VS, (hDormer - 4) * VS, 0, 0xb8cdd4);
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  const pal = {
    plinth: 0x6b655e,
    stone: paint('ashlar', 0xb8ad9c),
    stoneDark: paint('ashlar', 0x8f8577),
    trim: 0xd9cebc,
    plaster: paint('plaster', 0xd6c8b2),
    vatWall: 0x9c9489,
    vatFloor: 0x756e66,
    floorStone: 0xa69d90,
    floorAlt: 0x8c8478,
    timber: 0x573a24,
    timberLight: 0x855c3c,
    plank: 0x7a5436,
    shingle: 0x5c3b28,
    shingleAlt: 0x452b1c,
    leatherDark: 0x6e3a23,
    leatherTan: 0xb57c45,
    copper: 0x4a756b,
    iron: 0x2c2f34,
    lamp: 0xffd67d,
  };

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (arr, gx, gy, gz, wM, hM, rotY, tint) => {
    arr.push({ gx, gy, gz, size: [wM, hM], rotY, tint });
  };
  const pushCloth = (arr, gx, gy, gz, wM, hM, tint, amp = 0.06) => {
    arr.push({ gx, gy, gz, size: [wM, hM], tint, pin: 'top', amplitude: amp });
  };

  // 1. SOLID CUT-STONE WORKSHOP FOUNDATION & EAST SIDE-YARD VAT PLATFORM GROUNDED TO gy = 0.
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D_WALL + 4, pal.plinth);
  g.box(A - 3, GRADE - 2, C - 3, B + 3, GRADE, D_WALL + 3, pal.stoneDark);

  // East Side-Yard Open-Air Stone Tanning Vats Platform (x = 167..195, z = 34..116) grounded to gy = 0.
  g.box(167, 0, 34, 195, GRADE, 116, pal.plinth);
  g.box(168, GRADE, 35, 194, GRADE, 115, pal.floorStone);
  // Twin Recessed Dry Stone Tanning Vats (limeSoakingVat: z = 40..70, barkTanninVat: z = 80..110).
  for (const [vz0, vz1] of [[40, 70], [80, 110]]) {
    // Solid vat walls grounded from gy = 0 to y = 26, clean empty dry interior cavity y = 16..26!
    g.box(170, 0, vz0, 192, 26, vz1, pal.vatWall);
    g.box(169, 25, vz0 - 1, 193, 26, vz1 + 1, pal.trim);
    g.clearBox(173, 16, vz0 + 3, 189, 27, vz1 - 3);
    g.box(173, 15, vz0 + 3, 189, 15, vz1 - 3, pal.vatFloor);
  }
  // Low stone yard curb posts & timber overhead winch frame spanning the tanning vats (grounded to gy = 0).
  for (const vz of [36, 75, 114]) {
    g.box(191, 0, vz - 2, 194, 48, vz + 2, pal.timber);
    g.box(190, 0, vz - 2, 195, GRADE + 3, vz + 2, pal.plinth);
  }
  g.box(166, 46, 36, 194, 48, 38, pal.timber);
  g.box(166, 46, 74, 194, 48, 76, pal.timber);
  g.box(166, 46, 112, 194, 48, 114, pal.timber);
  g.box(191, 47, 36, 193, 49, 114, pal.timber);

  // 2. MAIN 2-STORY WORKSHOP SHELL: Stone Masonry 1F + Half-Timbered Ventilated Loft 2F.
  g.box(A, GRADE + 1, C, B, FLOOR2, D_WALL, pal.stone);
  g.box(A, FLOOR2 + 1, C, B, PLATE, D_WALL, pal.plaster);
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, PLATE - 2, D_WALL - 5);

  // Heavy timber belt-course sill beam at Story 2 & corbelled eave plate at PLATE.
  g.box(A - 3, FLOOR2 - 3, C - 3, B + 3, FLOOR2, D_WALL + 3, pal.timber);
  g.box(A - 4, PLATE - 2, C - 4, B + 4, PLATE + 1, D_WALL + 4, pal.timber);
  for (let x = A - 2; x <= B + 2; x += 8) {
    g.box(x, PLATE - 6, C - 4, x + 2, PLATE - 3, C - 1, pal.timber);
    g.box(x, PLATE - 6, D_WALL + 1, x + 2, PLATE - 3, D_WALL + 4, pal.timber);
  }
  for (let z = C - 2; z <= D_WALL + 2; z += 8) {
    g.box(A - 4, PLATE - 6, z, A - 1, PLATE - 3, z + 2, pal.timber);
    g.box(B + 1, PLATE - 6, z, B + 4, PLATE - 3, z + 2, pal.timber);
  }

  // 3. WALKABLE INTERIOR STORY 1: Fleshing & Hide-Trimming Workshop + Tannin Bark Storage.
  for (let x = A + 5; x <= B - 5; x += 6) {
    for (let z = C + 5; z <= D_WALL - 5; z += 6) {
      const col = ((Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0) ? pal.floorStone : pal.floorAlt;
      g.box(x, GRADE, z, Math.min(B - 5, x + 5), GRADE, Math.min(D_WALL - 5, z + 5), col);
    }
  }
  // 4 heavy interior oak posts on grounded stone plinths.
  for (const [cx, cz] of [[60, 52], [126, 52], [60, 98], [126, 98]]) {
    g.box(cx - 3, 0, cz - 3, cx + 3, GRADE + 4, cz + 3, pal.plinth);
    g.box(cx - 2, GRADE + 5, cz - 2, cx + 2, PLATE - 2, cz + 2, pal.timber);
  }
  // West Bay: Inclined Oak Fleshing Beams (刮皮木梁架) & Trimming Bench.
  g.box(30, GRADE + 1, 56, 46, GRADE + 11, 96, pal.timber);
  g.box(32, GRADE + 12, 62, 44, GRADE + 13, 90, pal.leatherTan);
  // East Bay: Stacked Tannin-Bark & Salt Storage Barrels/Crates.
  for (const bz of [56, 72, 88]) {
    g.box(144, GRADE + 1, bz, 154, GRADE + 13, bz + 10, pal.timberLight);
    g.box(143, GRADE + 4, bz, 155, GRADE + 5, bz + 10, pal.iron, 'forged_metal');
    g.box(143, GRADE + 10, bz, 155, GRADE + 11, bz + 10, pal.iron, 'forged_metal');
  }

  // 4. WALKABLE INTERIOR STORY 2: Ventilated Drying Loft & Leather Grading Room + Staircase.
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2, D_WALL - 5, pal.plank);
  // Wide unobstructed oak staircase along North-East interior bay (x = 122..156, z = 29..41).
  g.clearBox(122, FLOOR2 - 2, 28, 158, FLOOR2, 42);
  for (let s = 0; s < 25; s++) {
    const sx = 124 + Math.floor(s * 1.25);
    const sy = GRADE + 1 + s * 2;
    g.box(sx, sy, 29, sx + 2, sy + 1, 41, pal.timber);
    if (s % 3 === 0) {
      g.box(sx, sy + 2, 41, sx, sy + 10, 41, pal.timberLight);
    }
  }
  // Story 2: Overhead oak hide-drying rafters + West Leather Grading & Cutting Table.
  for (const rz of [54, 75, 96]) {
    g.box(30, FLOOR2 + 34, rz, 154, FLOOR2 + 36, rz + 2, pal.timber);
  }
  g.box(32, FLOOR2 + 1, 60, 50, FLOOR2 + 12, 92, pal.timber);
  g.box(34, FLOOR2 + 13, 64, 48, FLOOR2 + 14, 88, pal.leatherDark);

  // 5. FRONT FACADE (D_WALL = 128): Open Stone Archway, 2F Ventilated Drying Loft & Multi-Tier Hide Racks.
  const frontW = wallFrame(g, 'front', D_WALL);
  const rearW = wallFrame(g, 'rear', C);
  const leftW = wallFrame(g, 'left', A);
  const rightW = wallFrame(g, 'right', B);

  for (const px of [26, 62, 124, 160]) {
    g.box(px - 3, 0, D_WALL + 1, px + 3, GRADE, D_WALL + 5, pal.plinth);
    steppedPier(frontW, { center: px, base: GRADE + 1, spring: FLOOR2 - 3, half: 3, stone: pal.stone, trim: pal.trim });
    steppedPier(frontW, { center: px, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: pal.timber, trim: pal.trim });
    buildWorkshopLantern(frontW, px, 54, 6, pal);
    buildWorkshopLantern(frontW, px, 102, 6, pal);
  }
  // Wide Open Heavy Stone-Arched Workshop Doorway (x = 76..110, y = 15..56) + Grounded Stone Apron.
  g.clearBox(76, GRADE + 1, D_WALL - 6, 110, 56, D_WALL + 4);
  archRing(frontW, {
    center: MID,
    spring: 40,
    radius: 17,
    thickness: 4,
    depth: 5,
    stone: pal.stoneDark,
    joint: pal.trim,
    key: pal.trim,
  });
  g.box(70, 0, D_WALL + 1, 116, GRADE, D_WALL + 9, pal.plinth);
  g.box(72, GRADE - 1, D_WALL + 1, 114, GRADE, D_WALL + 6, pal.trim);

  // Front 1F flanking louvered workshop windows & 2F semi-open drying-loft windows (5 glassPanes).
  carveLouveredVentWindow(g, 'front', D_WALL, 32, 54, 24, 52, pal, rawPanes, pushPane, false);
  carveLouveredVentWindow(g, 'front', D_WALL, 132, 154, 24, 52, pal, rawPanes, pushPane, false);
  carveLouveredVentWindow(g, 'front', D_WALL, 32, 54, 72, 104, pal, rawPanes, pushPane, true);
  carveLouveredVentWindow(g, 'front', D_WALL, 74, 112, 72, 104, pal, rawPanes, pushPane, true);
  carveLouveredVentWindow(g, 'front', D_WALL, 132, 154, 72, 104, pal, rawPanes, pushPane, true);

  // Front Exterior Multi-Tier Hide-Stretching Timber Drying Racks grounded to gy = 0 + 6 Hanging Leather Drapes!
  for (const [rx0, rx1] of [[28, 58], [128, 158]]) {
    // Grounded stone footings + vertical drying-rack timber posts rising to 2F eaves.
    for (const rx of [rx0, rx1]) {
      g.box(rx - 2, 0, D_WALL + 9, rx + 2, GRADE + 3, D_WALL + 13, pal.plinth);
      g.box(rx - 1, GRADE + 4, D_WALL + 10, rx + 1, 104, D_WALL + 12, pal.timber);
      g.box(rx - 1, 62, D_WALL + 1, rx + 1, 64, D_WALL + 12, pal.timber);
      g.box(rx - 1, 100, D_WALL + 1, rx + 1, 102, D_WALL + 12, pal.timber);
    }
    // Two horizontal stretching bars per rack (lower tier y = 52, upper tier y = 96).
    g.box(rx0, 52, D_WALL + 10, rx1, 54, D_WALL + 12, pal.timberLight);
    g.box(rx0, 96, D_WALL + 10, rx1, 98, D_WALL + 12, pal.timberLight);
  }
  // Central 2F projecting drying balcony bar above archway.
  frontW(72, 62, 1, 114, 65, 9, pal.timber);
  frontW(72, 98, 2, 114, 100, 10, pal.timberLight);
  // 6 Front Hanging Leather Hides & Pelts (clothParts).
  const frontHides = [
    [43, 84, D_WALL + 11, 1.15, 1.45, 0x8f4c2a],
    [43, 40, D_WALL + 11, 1.15, 1.35, 0xb88148],
    [84, 86, D_WALL + 10, 0.92, 1.5, 0x6e3522],
    [102, 86, D_WALL + 10, 0.92, 1.5, 0xa86b38],
    [143, 84, D_WALL + 11, 1.15, 1.45, 0x7a3d24],
    [143, 40, D_WALL + 11, 1.15, 1.35, 0xc4945a],
  ];
  for (const [tx, ty, tz, tw, th, tcol] of frontHides) {
    pushCloth(rawCloths, tx, ty, tz, tw, th, tcol, 0.055);
  }

  // 6. REAR FACADE (C = 22): Service Bark-Delivery Archway, Stepped Piers, Louvered Windows & Drying Rack.
  for (const px of [26, 62, 124, 160]) {
    g.box(px - 3, 0, C - 5, px + 3, GRADE, C - 1, pal.plinth);
    steppedPier(rearW, { center: px, base: GRADE + 1, spring: FLOOR2 - 3, half: 3, stone: pal.stone, trim: pal.trim });
    steppedPier(rearW, { center: px, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: pal.timber, trim: pal.trim });
    if (px === 26 || px === 160) {
      rearW(px + 3, GRADE + 1, 2, px + 4, PLATE, 4, pal.copper, 'forged_metal');
    }
    buildWorkshopLantern(rearW, px, 102, 6, pal);
  }
  g.clearBox(80, GRADE + 1, C - 4, 106, 50, C + 6);
  archRing(rearW, { center: MID, spring: 38, radius: 13, thickness: 4, depth: 5, stone: pal.stoneDark, joint: pal.trim, key: pal.trim });
  g.box(76, 0, C - 8, 110, GRADE, C - 1, pal.plinth);

  carveLouveredVentWindow(g, 'rear', C, 32, 54, 24, 52, pal, rawPanes, pushPane, false);
  carveLouveredVentWindow(g, 'rear', C, 132, 154, 24, 52, pal, rawPanes, pushPane, false);
  carveLouveredVentWindow(g, 'rear', C, 32, 54, 72, 104, pal, rawPanes, pushPane, true);
  carveLouveredVentWindow(g, 'rear', C, 74, 112, 72, 104, pal, rawPanes, pushPane, true);
  carveLouveredVentWindow(g, 'rear', C, 132, 154, 72, 104, pal, rawPanes, pushPane, true);

  // Rear 2F timber drying rack bar + 2 hanging leather hides (+2 = 8 clothParts).
  rearW(66, 98, 2, 120, 100, 10, pal.timberLight);
  pushCloth(rawCloths, 80, 86, C - 10, 0.95, 1.45, 0x8f4c2a, 0.055);
  pushCloth(rawCloths, 106, 86, C - 10, 0.95, 1.45, 0xb88148, 0.055);

  // 7. LEFT (A = 20) & RIGHT (B = 166): Stepped Piers, Louvered Vent Windows, Angled Braces & West Hide Rack.
  for (const [face, plane, wf] of [
    ['left', A, leftW],
    ['right', B, rightW],
  ]) {
    const sign = face === 'left' ? -1 : 1;
    for (const pz of [28, 59, 91, 122]) {
      const xA = Math.min(plane + sign, plane + sign * 5);
      const xB = Math.max(plane + sign, plane + sign * 5);
      g.box(xA, 0, pz - 3, xB, GRADE, pz + 3, pal.plinth);
      steppedPier(wf, { center: pz, base: GRADE + 1, spring: FLOOR2 - 3, half: 3, stone: pal.stone, trim: pal.trim });
      steppedPier(wf, { center: pz, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: pal.timber, trim: pal.trim });
      buildWorkshopLantern(wf, pz, 54, 6, pal);
      buildWorkshopLantern(wf, pz, 102, 6, pal);
    }
    for (const [u0, u1] of [[34, 53], [65, 85], [97, 116]]) {
      carveLouveredVentWindow(g, face, plane, u0, u1, 24, 52, pal, rawPanes, pushPane, false);
      carveLouveredVentWindow(g, face, plane, u0, u1, 72, 104, pal, rawPanes, pushPane, true);
    }
  }
  // West (Left) side exterior drying bar + 2 hanging leather hides (+2 = 10 clothParts >= 8).
  leftW(56, 98, 2, 94, 100, 9, pal.timberLight);
  pushCloth(rawCloths, A - 9, 86, 66, 0.9, 1.45, 0x6e3522, 0.055);
  pushCloth(rawCloths, A - 9, 86, 84, 0.9, 1.45, 0xa86b38, 0.055);

  // 8. STEEP FRONTIER TIMBER-SHINGLE PITCHED ROOF + VENTILATED RIDGE MONITOR + 4 DORMERS (y = 115..178).
  const halfSpanZ = (D_WALL - C) / 2 + 6;
  for (let z = C - 6; z <= D_WALL + 6; z++) {
    const dz = Math.abs(z - ZMID);
    const roofY = PLATE + 2 + Math.round((1 - dz / halfSpanZ) * 46);
    const col = Math.floor(dz / 5) % 2 === 0 ? pal.shingle : pal.shingleAlt;
    g.box(A - 5, roofY - 2, z, B + 5, roofY, z, col);
    if (z >= C && z <= D_WALL && roofY > PLATE + 2) {
      g.box(A, PLATE + 1, z, A + 4, roofY - 2, z, pal.plaster);
      g.box(B - 4, PLATE + 1, z, B, roofY - 2, z, pal.plaster);
    }
  }
  // Ventilated Timber-Louvered Ridge Monitor running along roof crest (y = 158..176).
  g.box(46, 158, ZMID - 8, 140, 169, ZMID + 8, pal.timber);
  g.clearBox(49, 160, ZMID - 6, 137, 168, ZMID + 6);
  for (let x = 52; x <= 134; x += 6) {
    g.box(x, 161, ZMID - 8, x + 1, 167, ZMID - 7, pal.timberLight);
    g.box(x, 161, ZMID + 7, x + 1, 167, ZMID + 8, pal.timberLight);
  }
  for (let dz = -10; dz <= 10; dz++) {
    const ry = 170 + Math.round((1 - Math.abs(dz) / 10) * 6);
    g.box(44, ry - 1, ZMID + dz, 142, ry, ZMID + dz, pal.shingleAlt);
  }
  g.box(43, 176, ZMID - 1, 143, 178, ZMID + 1, pal.copper, 'forged_metal');

  // 4 Front & Rear Roof Ventilation Dormers (+4 = 26 glassPanes >= 16).
  for (const dx of [54, 132]) {
    buildVentDormer(g, 'front', D_WALL - 8, dx, PLATE + 8, pal, rawPanes, pushPane);
    buildVentDormer(g, 'rear', C + 8, dx, PLATE + 8, pal, rawPanes, pushPane);
  }

  // Carve solid backing voxels inside window pane openings so glass occlusion <= 10%
  for (const p of rawPanes) {
    const [w, h] = p.size;
    const rotY = Number(p.rotY || 0);
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const nx = sinY;
    const nz = cosY;
    const uw = (w * 0.94) / VS;
    const vh = (h * 0.94) / VS;
    const nu = Math.max(2, Math.ceil(uw));
    const nv = Math.max(2, Math.ceil(vh));
    for (let iu = 0; iu <= nu; iu += 1) {
      const u = (iu / nu - 0.5) * uw;
      for (let iv = 0; iv <= nv; iv += 1) {
        const v = (iv / nv - 0.5) * vh;
        for (let d = -2; d <= 2; d += 1) {
          const x = Math.round(p.gx + u * cosY + d * nx);
          const y = Math.round(p.gy + v);
          const z = Math.round(p.gz - u * sinY + d * nz);
          if (typeof g.clear === 'function') g.clear(x, y, z);
          else g.set(x, y, z, 0);
        }
      }
    }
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
    waterBasin,
    ridgeHeightMeters: (178 - GRADE) * VS,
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.8125},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":3.9125},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.8125},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.2141,"y":0,"z":0.1406},"yaw":3.1416},"contactLocal":{"position":{"x":-1.2141,"y":0,"z":-0.6094},"yaw":3.1416},"exitLocal":{"position":{"x":-1.2141,"y":0,"z":0.1406},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.2141,"y":0,"z":1.1156},"yaw":3.1416},"contactLocal":{"position":{"x":1.2141,"y":0,"z":0.3656},"yaw":3.1416},"exitLocal":{"position":{"x":1.2141,"y":0,"z":1.1156},"yaw":6.2832}},{"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":0.8672,"y":0.85,"z":0.0906},"yaw":3.1416},"contactLocal":{"position":{"x":0.8672,"y":0.85,"z":-0.6094},"yaw":3.1416},"exitLocal":{"position":{"x":0.8672,"y":0.85,"z":0.0906},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":3.7125},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":2.8625},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":3.7125},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,3.9125]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.2141,0,-0.6094],"domain":"scribing"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.2141,0,0.3656]},{"id":"ledger_lectern_text","kind":"text","socket":"sock_ledger_lectern_text","at":[0.8672,0.85,-0.6094]},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,2.8625]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.3626,11.9875,8.925],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.4605,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.109,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.4605,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-2.109,"z":0,"hx":2.2848,"hz":3.0875,"floorY":0,"ceiling":3.1},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":2.3248,"z":0,"hx":2.069,"hz":3.0875,"floorY":0,"ceiling":3.1},{"roomId":"f1_gallery_walk","floorId":1,"kind":"storage","x":-2.109,"z":0,"hx":2.2848,"hz":3.0875,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_scribe_chamber","floorId":1,"kind":"bedroom","x":2.3248,"z":0,"hx":2.069,"hz":3.0875,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-0.9666,0,0],[1.2903,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_gallery_walk","to":"f1_scribe_chamber","points":[[-0.9666,3.25,0],[1.2903,3.25,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_main_nave","to":"f1_gallery_walk"}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-2.109,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[2.3248,0,0]},{"id":"target_f1_gallery_walk","kind":"room","at":[-2.109,3.25,0]},{"id":"target_f1_scribe_chamber","kind":"room","at":[2.3248,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-2.4605,"z":0,"hx":1.9333,"hz":3.0875,"floorY":0,"ceiling":3.1},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":1.9732,"z":0,"hx":2.4206,"hz":3.0875,"floorY":0,"ceiling":3.1},{"roomId":"f1_gallery_walk","floorId":1,"kind":"storage","x":-2.4605,"z":0,"hx":1.9333,"hz":3.0875,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_scribe_chamber","floorId":1,"kind":"bedroom","x":1.9732,"z":0,"hx":2.4206,"hz":3.0875,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-1.4939,0,0],[0.7629,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_gallery_walk","to":"f1_scribe_chamber","points":[[-1.4939,3.25,0],[0.7629,3.25,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_main_nave","to":"f1_gallery_walk"}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-2.4605,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[1.9732,0,0]},{"id":"target_f1_gallery_walk","kind":"room","at":[-2.4605,3.25,0]},{"id":"target_f1_scribe_chamber","kind":"room","at":[1.9732,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c6_guild_tannery_drying_shed_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c6_guild_tannery_drying_shed_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  if (Array.isArray(handle?.clothParts) && handle.clothParts.length > 0 && handle?.object3D?.buffers) {
    const invVs = 1 / VS;
    const solid = new Set();
    for (const b of handle.object3D.buffers) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(String(b?.materialKey || b?.name || ''))) continue;
      const p = b?.positions;
      if (!p) continue;
      const idx = b?.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = (idx ? Number(idx[t * 3]) : t * 3) * 3;
        const i1 = (idx ? Number(idx[t * 3 + 1]) : t * 3 + 1) * 3;
        const i2 = (idx ? Number(idx[t * 3 + 2]) : t * 3 + 2) * 3;
        solid.add(`${Math.floor(p[i0] * invVs)},${Math.floor(p[i0 + 1] * invVs)},${Math.floor(p[i0 + 2] * invVs)}`);
        solid.add(`${Math.floor(p[i1] * invVs)},${Math.floor(p[i1 + 1] * invVs)},${Math.floor(p[i1 + 2] * invVs)}`);
        solid.add(`${Math.floor(p[i2] * invVs)},${Math.floor(p[i2 + 1] * invVs)},${Math.floor(p[i2 + 2] * invVs)}`);
        solid.add(`${Math.floor(((p[i0] + p[i1] + p[i2]) / 3) * invVs)},${Math.floor(((p[i0 + 1] + p[i1 + 1] + p[i2 + 1]) / 3) * invVs)},${Math.floor(((p[i0 + 2] + p[i1 + 2] + p[i2 + 2]) / 3) * invVs)}`);
      }
    }
    const snapped = handle.clothParts.map((cp) => {
      if (!cp || !Array.isArray(cp.position) || !Array.isArray(cp.size)) return cp;
      const [px, py, pz] = cp.position;
      const [w, h] = cp.size;
      const rotY = Array.isArray(cp.rotation) ? Number(cp.rotation[1] || 0) : Number(cp.rotationY ?? cp.rotY ?? (cp.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const pin = String(cp.pin || cp.pinnedEdge || 'top').toLowerCase();
      const qx = pin === 'left' ? px - w * 0.5 * cosY : pin === 'right' ? px + w * 0.5 * cosY : px;
      const qy = pin === 'bottom' ? py - h * 0.5 : pin === 'top' ? py + h * 0.5 : py;
      const qz = pin === 'left' ? pz + w * 0.5 * sinY : pin === 'right' ? pz - w * 0.5 * sinY : pz;
      const ix = Math.floor(qx * invVs);
      const iy = Math.floor(qy * invVs);
      const iz = Math.floor(qz * invVs);
      if (solid.has(`${ix},${iy},${iz}`)) return cp;
      for (let r = 1; r <= 12; r += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          for (let dy = -r; dy <= r; dy += 1) {
            for (let dz = -r; dz <= r; dz += 1) {
              if (Math.abs(dx) !== r && Math.abs(dy) !== r && Math.abs(dz) !== r) continue;
              if (solid.has(`${ix + dx},${iy + dy},${iz + dz}`)) {
                return Object.freeze({ ...cp, position: Object.freeze([+(px + dx * VS).toFixed(4), +(py + dy * VS).toFixed(4), +(pz + dz * VS).toFixed(4)]) });
              }
            }
          }
        }
      }
      return cp;
    });
    handle.clothParts = Object.freeze(snapped);
  }
  return handle;
}
export const buildVisual = build;
