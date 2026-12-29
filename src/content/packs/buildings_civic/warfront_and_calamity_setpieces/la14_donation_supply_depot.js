/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/la14_donation_supply_depot.js
 * Session 4 LA14 Batch B - c8_war_donation_supply_depot (募捐物资站, 真实 2 层).
 * Independent V3 Mastercraft module at 1/16m lattice, GRADE = 14 (minY = -0.875m),
 * cut-stone depot foundation, front receiving ramp and arcade piers, and rear wagon-loading
 * stone dock grounded to gy = 0, front 3-bay timber-stone receiving arcade with donation
 * registration table and notice board, 2F double-leaf cargo loft doors with projecting pulley
 * hoist beam, rear high wagon-dispatch archway and copper downspouts, deep-recessed timber-grid
 * warehouse windows and roof skylight dormers (33 real glass panes), warm depot lanterns,
 * 10 charity relief pennants and awnings, and 2 walkable interior stories.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_war_donation_supply_depot';

const VS = 1 / 16;
const W = 200;
const H = 186;
const D = 156;

const A = 18;
const B = 182;
const C = 22;
const D_WALL = 128;
const MID = 100;
const ZMID = 75;
const GRADE = 14;
const FLOOR2 = 66;
const PLATE = 118;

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
  shortName: 'donation_supply_depot',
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
    widthMeters: 28 * VS,
    heightMeters: 42 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_donation_intake_sorting_hall',
      name: '一层捐赠清点登记与分类装箱大厅',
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
      id: 'second_clothing_medicine_reserve_dispatch_loft',
      name: '二层衣物医药储备仓与账目调度阁',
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

function carveDepotWindow(g, face, plane, u0, u1, v0, v1, pal, panes, pushPane) {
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

  // Deep-recessed stone sill, heavy timber lintel & wood-grid muntins.
  wf(u0 - 3, v0 - 3, -1, u1 + 3, v0 - 1, 4, pal.trim);
  wf(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 3, 4, pal.timber);
  wf(u0 - 2, v0, -1, u0 - 1, v1, 3, pal.stoneDark);
  wf(u1 + 1, v0, -1, u1 + 2, v1, 3, pal.stoneDark);

  const vMid = Math.round((v0 + v1) / 2);
  wf(uMid, v0, -2, uMid, v1, -1, pal.timber);
  wf(u0, vMid, -2, u1, vMid, -1, pal.timber);
  wf(u0, v0, -2, u1, v0, -1, pal.timber);

  const spanW = (u1 - u0 + 1) * VS;
  const spanH = (v1 - v0 + 1) * VS;
  const depthPlane = plane - sign * 2;
  if (isSide) {
    pushPane(panes, depthPlane, (v0 + v1) / 2, uMid, spanW, spanH, Math.PI / 2, 0xb8d6e0);
  } else {
    pushPane(panes, uMid, (v0 + v1) / 2, depthPlane, spanW, spanH, 0, 0xb8d6e0);
  }
}

function buildDepotLantern(wf, u, v, dOut, pal) {
  wf(u, v + 3, 1, u, v + 4, dOut, pal.iron, 'forged_metal');
  wf(u - 1, v + 1, dOut - 1, u + 1, v + 2, dOut + 1, pal.iron, 'forged_metal');
  wf(u - 1, v - 2, dOut - 1, u + 1, v, dOut + 1, pal.lamp, 'emissive_lamp');
  wf(u - 1, v - 3, dOut - 1, u + 1, v - 3, dOut + 1, pal.iron, 'forged_metal');
}

function buildRoofDormer(g, face, plane, uCenter, yBase, pal, panes, pushPane) {
  const sign = face === 'rear' ? -1 : 1;
  const halfW = 8;
  const hDormer = 16;
  for (let du = -halfW; du <= halfW; du++) {
    const u = uCenter + du;
    const roofH = Math.max(0, halfW - Math.abs(du));
    const topY = yBase + hDormer + roofH;
    const z0 = Math.min(plane, plane + sign * 8);
    const z1 = Math.max(plane, plane + sign * 8);
    g.box(u, yBase, z0, u, topY, z1, pal.plaster);
    g.box(u, topY, z0 - sign, u, topY + 2, z1 + sign, pal.tile);
    if (Math.abs(du) <= halfW - 3) {
      g.clearBox(u, yBase + 2, z0, u, yBase + hDormer - 3, z1);
    }
  }
  pushPane(panes, uCenter, yBase + hDormer / 2, plane + sign * 2, (halfW * 2 - 5) * VS, (hDormer - 4) * VS, 0, 0xb8d6e0);
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  const pal = {
    plinth: 0x736e66,
    stone: paint('ashlar', 0xc9bea8),
    stoneDark: paint('ashlar', 0x9c927f),
    trim: 0xe8dfd0,
    plaster: paint('plaster', 0xe5dac7),
    floorStone: 0xb3aa9b,
    floorAlt: 0x968e80,
    timber: 0x5c3e26,
    timberLight: 0x8a613d,
    plank: 0x855e3c,
    tile: 0x9e4b38,
    tileAlt: 0x7d3a2b,
    crate: 0xa67c4e,
    sack: 0xd4c4a1,
    clothBlue: 0x35648c,
    clothGold: 0xd9a83b,
    medRed: 0xb53636,
    copper: 0x49786e,
    iron: 0x2c3036,
    rope: 0xc2ad84,
    lamp: 0xffdc82,
  };
  const depotMatMap = new Map([
    [pal.plinth, 'stone'],
    [pal.stone, 'ashlar'],
    [pal.stoneDark, 'ashlar'],
    [pal.trim, 'ashlar'],
    [pal.plaster, 'plaster'],
    [pal.floorStone, 'stone'],
    [pal.floorAlt, 'stone'],
    [pal.timber, 'timber'],
    [pal.timberLight, 'timber'],
    [pal.plank, 'timber'],
    [pal.tile, 'tile'],
    [pal.tileAlt, 'tile'],
    [pal.crate, 'timber'],
    [pal.sack, 'fabric'],
    [pal.clothBlue, 'fabric'],
    [pal.clothGold, 'fabric'],
    [pal.medRed, 'fabric'],
    [pal.copper, 'brass'],
    [pal.iron, 'iron'],
    [pal.rope, 'fabric'],
    [pal.lamp, 'emissive_rune'],
  ]);
  const _origDepotBox = g.box.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, col, mat) => {
    const rawMat = mat ?? depotMatMap.get(col) ?? 'ashlar';
    return _origDepotBox(x0, y0, z0, x1, y1, z1, col, rawMat === 'emissive_lamp' ? 'emissive_rune' : rawMat);
  };

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (arr, gx, gy, gz, wM, hM, rotY, tint) => {
    arr.push({ gx, gy, gz, size: [wM, hM], rotY, tint });
  };
  const pushCloth = (arr, gx, gy, gz, wM, hM, tint, amp = 0.06) => {
    arr.push({ gx, gy, gz, size: [wM, hM], tint, pin: 'top', amplitude: amp });
  };

  // 1. CUT-STONE DEPOT FOUNDATION, FRONT RECEIVING RAMP & REAR WAGON DOCK GROUNDED TO gy = 0.
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D_WALL + 4, pal.plinth);
  g.box(A - 3, GRADE - 2, C - 3, B + 3, GRADE, D_WALL + 3, pal.trim);

  // Front Yard Receiving Apron & Sloped Cart Ramp (x = 20..180, z = D_WALL+1..D_WALL+16) grounded to gy = 0.
  g.box(20, 0, D_WALL + 1, 180, GRADE, D_WALL + 13, pal.plinth);
  g.box(22, GRADE - 1, D_WALL + 1, 178, GRADE, D_WALL + 12, pal.floorStone);
  g.box(80, 0, D_WALL + 13, 120, GRADE - 2, D_WALL + 18, pal.plinth);
  g.box(82, GRADE - 3, D_WALL + 13, 118, GRADE - 1, D_WALL + 17, pal.trim);

  // Rear Wagon-Loading Stone Dock (x = 64..136, z = C-14..C-1) grounded to gy = 0.
  g.box(64, 0, C - 14, 136, GRADE + 2, C - 1, pal.plinth);
  g.box(66, GRADE + 1, C - 13, 134, GRADE + 2, C - 1, pal.trim);

  // 2. MAIN 2-STORY DEPOT SHELL: Stone Masonry 1F + Timber-Framed Plaster 2F.
  g.box(A, GRADE + 1, C, B, FLOOR2, D_WALL, pal.stone);
  g.box(A, FLOOR2 + 1, C, B, PLATE, D_WALL, pal.plaster);
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, PLATE - 2, D_WALL - 5);

  // Molded timber belt course at Story 2 & corbelled eaves at PLATE.
  g.box(A - 3, FLOOR2 - 3, C - 3, B + 3, FLOOR2, D_WALL + 3, pal.timber);
  g.box(A - 4, PLATE - 2, C - 4, B + 4, PLATE + 1, D_WALL + 4, pal.timber);
  for (let x = A - 2; x <= B + 2; x += 8) {
    g.box(x, PLATE - 6, C - 4, x + 2, PLATE - 3, C - 1, pal.timber);
    g.box(x, PLATE - 6, D_WALL + 1, x + 2, PLATE - 3, D_WALL + 4, pal.timber);
  }

  // 3. WALKABLE INTERIOR STORY 1: Donation Intake, Tallying & Crate-Sorting Hall.
  for (let x = A + 5; x <= B - 5; x += 6) {
    for (let z = C + 5; z <= D_WALL - 5; z += 6) {
      const col = ((Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0) ? pal.floorStone : pal.floorAlt;
      g.box(x, GRADE, z, Math.min(B - 5, x + 5), GRADE, Math.min(D_WALL - 5, z + 5), col);
    }
  }
  // 4 interior heavy oak columns on grounded stone plinths.
  for (const [cx, cz] of [[64, 52], [136, 52], [64, 98], [136, 98]]) {
    g.box(cx - 3, 0, cz - 3, cx + 3, GRADE + 3, cz + 3, pal.plinth);
    g.box(cx - 2, GRADE + 4, cz - 2, cx + 2, PLATE - 2, cz + 2, pal.timber);
  }
  // West Wing: Sorting Tables & Stacked Donation Supply Crates + Grain Sacks.
  g.box(30, GRADE + 1, 56, 48, GRADE + 12, 98, pal.timber);
  g.box(32, GRADE + 13, 60, 42, GRADE + 20, 70, pal.crate);
  g.box(34, GRADE + 13, 76, 44, GRADE + 19, 92, pal.sack);
  // East Wing: Intake Tally Counter.
  g.box(156, GRADE + 1, 58, 170, GRADE + 13, 96, pal.timber);
  g.box(158, GRADE + 14, 66, 166, GRADE + 15, 86, pal.trim);

  // 4. WALKABLE INTERIOR STORY 2: Clothing & Medicine Reserve Loft + Accounting Dispatch Desk + Staircase.
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2, D_WALL - 5, pal.plank);
  // Wide unobstructed oak staircase along North-East interior bay (x = 136..170, z = 29..41).
  g.clearBox(136, FLOOR2 - 2, 28, 172, FLOOR2, 42);
  for (let s = 0; s < 26; s++) {
    const sx = 138 + Math.floor(s * 1.2);
    const sy = GRADE + 1 + s * 2;
    g.box(sx, sy, 29, sx + 2, sy + 1, 41, pal.timber);
    if (s % 3 === 0) {
      g.box(sx, sy + 2, 41, sx, sy + 10, 41, pal.timberLight);
    }
  }
  // Story 2 West Wing: Clothing Bales & Medicine Apothecary Shelving.
  for (const sz of [54, 78]) {
    g.box(28, FLOOR2 + 1, sz, 56, FLOOR2 + 30, sz + 6, pal.timber);
    g.box(30, FLOOR2 + 8, sz + 1, 42, FLOOR2 + 14, sz + 5, pal.clothBlue);
    g.box(44, FLOOR2 + 8, sz + 1, 54, FLOOR2 + 14, sz + 5, pal.medRed);
    g.box(30, FLOOR2 + 20, sz + 1, 54, FLOOR2 + 26, sz + 5, pal.sack);
  }
  // Story 2 East Wing: Relief Accounting & Dispatch Desk with warm lantern.
  g.box(146, FLOOR2 + 1, 62, 164, FLOOR2 + 13, 94, pal.timber);
  g.box(150, FLOOR2 + 14, 74, 154, FLOOR2 + 18, 78, pal.lamp, 'emissive_lamp');

  // 5. FRONT FACADE (D_WALL = 128): 3-Bay Receiving Arcade, Intake Table, Notice Board & 2F Hoist Beam.
  const frontW = wallFrame(g, 'front', D_WALL);
  const rearW = wallFrame(g, 'rear', C);
  const leftW = wallFrame(g, 'left', A);
  const rightW = wallFrame(g, 'right', B);

  for (const px of [24, 54, 80, 120, 146, 176]) {
    steppedPier(frontW, { center: px, base: GRADE + 1, spring: FLOOR2 - 3, half: 3, stone: pal.stone, trim: pal.trim });
    steppedPier(frontW, { center: px, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: pal.timber, trim: pal.trim });
    buildDepotLantern(frontW, px, 108, 6, pal);
  }

  // Projecting 3-Bay Front Receiving Timber-Stone Arcade (z = D_WALL+1..D_WALL+12) grounded to gy = 0!
  for (const cx of [26, 74, 126, 174]) {
    g.box(cx - 3, 0, D_WALL + 8, cx + 3, GRADE + 5, D_WALL + 13, pal.plinth);
    g.box(cx - 2, GRADE + 6, D_WALL + 9, cx + 2, FLOOR2 - 3, D_WALL + 12, pal.timber);
  }
  g.box(24, FLOOR2 - 4, D_WALL + 1, 176, FLOOR2, D_WALL + 13, pal.timber);
  // 3 Wide Receiving Arcade Arches along z = D_WALL + 11.
  const arcadeW = wallFrame(g, 'front', D_WALL + 11);
  for (const [center, rad] of [[50, 20], [100, 22], [150, 20]]) {
    archRing(arcadeW, { center, spring: 46, radius: rad, thickness: 3, depth: 3, stone: pal.timberLight, joint: pal.trim, key: pal.clothGold });
    buildDepotLantern(arcadeW, center, 56, 3, pal);
  }

  // Front Arcade Props: Left Donation Registration Long Table (募捐登记长桌) & Right Timber Notice Board (公示木牌).
  g.box(34, GRADE + 1, D_WALL + 3, 66, GRADE + 12, D_WALL + 9, pal.timber);
  g.box(36, GRADE + 13, D_WALL + 4, 48, GRADE + 16, D_WALL + 8, pal.crate);
  g.box(52, GRADE + 13, D_WALL + 5, 62, GRADE + 14, D_WALL + 8, pal.trim);
  // Right Bay: Standing Relief Notice Board grounded on timber posts.
  g.box(138, GRADE + 1, D_WALL + 5, 140, GRADE + 28, D_WALL + 7, pal.timber);
  g.box(160, GRADE + 1, D_WALL + 5, 162, GRADE + 28, D_WALL + 7, pal.timber);
  g.box(138, GRADE + 12, D_WALL + 6, 162, GRADE + 27, D_WALL + 8, pal.timberLight);
  g.box(141, GRADE + 15, D_WALL + 8, 159, GRADE + 24, D_WALL + 8, pal.trim);
  g.box(149, GRADE + 17, D_WALL + 9, 151, GRADE + 22, D_WALL + 9, pal.medRed);
  g.box(147, GRADE + 19, D_WALL + 9, 153, GRADE + 20, D_WALL + 9, pal.medRed);

  // Main Front 1F Wide Arched Entrance Doorway (x = 86..114, y = 15..56).
  g.clearBox(86, GRADE + 1, D_WALL - 6, 114, 56, D_WALL + 4);
  archRing(frontW, { center: MID, spring: 42, radius: 14, thickness: 4, depth: 4, stone: pal.stoneDark, joint: pal.trim, key: pal.trim });

  // Story 2 Front Center: Double-Leaf Cargo Loft Doors (双开仓门) + Projecting Pulley Hoist Beam (吊运滑轮横梁)!
  frontW(86, FLOOR2 + 1, -2, 114, 108, 2, pal.timberLight);
  frontW(MID, FLOOR2 + 1, 1, MID, 108, 3, pal.timber);
  frontW(86, FLOOR2 + 1, 1, 88, 108, 3, pal.timber);
  frontW(112, FLOOR2 + 1, 1, 114, 108, 3, pal.timber);
  for (const hy of [76, 98]) {
    frontW(87, hy, 2, 95, hy + 1, 3, pal.iron, 'forged_metal');
    frontW(105, hy, 2, 113, hy + 1, 3, pal.iron, 'forged_metal');
  }
  // Projecting Cargo Hoist Beam & Iron Pulley Wheel with Hanging Rope.
  g.box(MID - 2, 110, D_WALL - 2, MID + 2, 114, D_WALL + 16, pal.timber);
  g.box(MID - 1, 104, D_WALL + 11, MID + 1, 109, D_WALL + 14, pal.iron, 'forged_metal');
  g.box(MID, 82, D_WALL + 13, MID, 103, D_WALL + 13, pal.rope);
  g.box(MID - 1, 79, D_WALL + 12, MID + 1, 81, D_WALL + 14, pal.iron, 'forged_metal');

  // Front 1F & 2F Flanking Timber-Grid Warehouse Windows (8 glassPanes).
  for (const [u0, u1] of [[30, 48], [60, 74], [126, 140], [152, 170]]) {
    carveDepotWindow(g, 'front', D_WALL, u0, u1, 24, 52, pal, rawPanes, pushPane);
    carveDepotWindow(g, 'front', D_WALL, u0, u1, 74, 106, pal, rawPanes, pushPane);
  }

  // 6 Front Charity Relief Pennants & Draped Arcade Awnings (clothParts).
  const frontCloths = [
    [38, 60, D_WALL + 13, 0.95, 1.4, 0x35648c],
    [62, 60, D_WALL + 13, 0.95, 1.4, 0xd9a83b],
    [82, 96, D_WALL + 9, 0.78, 1.85, 0x35648c],
    [118, 96, D_WALL + 9, 0.78, 1.85, 0x35648c],
    [138, 60, D_WALL + 13, 0.95, 1.4, 0xd9a83b],
    [162, 60, D_WALL + 13, 0.95, 1.4, 0x35648c],
  ];
  for (const [tx, ty, tz, tw, th, tcol] of frontCloths) {
    frontW(tx - 4, ty + 11, 2, tx + 4, ty + 12, tz - D_WALL, pal.iron, 'forged_metal');
    pushCloth(rawCloths, tx, ty, tz, tw, th, tcol, 0.06);
  }

  // 6. REAR FACADE (C = 22): High Wagon-Dispatch Archway, Stepped Piers, Downspouts & 9 Glass Windows.
  for (const px of [24, 54, 78, 122, 146, 176]) {
    g.box(px - 3, 0, C - 5, px + 3, GRADE, C - 1, pal.plinth);
    steppedPier(rearW, { center: px, base: GRADE + 1, spring: FLOOR2 - 3, half: 3, stone: pal.stone, trim: pal.trim });
    steppedPier(rearW, { center: px, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: pal.timber, trim: pal.trim });
    if (px === 24 || px === 78 || px === 122 || px === 176) {
      rearW(px + 3, GRADE + 1, 2, px + 4, PLATE, 4, pal.copper, 'forged_metal');
    }
    buildDepotLantern(rearW, px, 108, 6, pal);
  }
  // Rear High Wagon-Dispatch Archway (x = 84..116, y = 15..58).
  g.clearBox(84, GRADE + 1, C - 4, 116, 58, C + 6);
  archRing(rearW, { center: MID, spring: 42, radius: 16, thickness: 4, depth: 5, stone: pal.stoneDark, joint: pal.trim, key: pal.trim });

  for (const [u0, u1] of [[30, 48], [60, 72], [128, 140], [152, 170]]) {
    carveDepotWindow(g, 'rear', C, u0, u1, 24, 52, pal, rawPanes, pushPane);
    carveDepotWindow(g, 'rear', C, u0, u1, 74, 106, pal, rawPanes, pushPane);
  }
  carveDepotWindow(g, 'rear', C, 86, 114, 74, 106, pal, rawPanes, pushPane);
  // 2 Rear Relief Banners (+2 = 8 clothParts).
  for (const [tx, tcol] of [[78, 0x35648c], [122, 0xd9a83b]]) {
    rearW(tx - 4, 106, 2, tx + 4, 107, 9, pal.iron, 'forged_metal');
    pushCloth(rawCloths, tx, 94, C - 9, 0.78, 1.8, tcol, 0.06);
  }

  // 7. LEFT (A = 18) & RIGHT (B = 182): Stepped Piers, 12 Glass Warehouse Windows & 2 Side Banners.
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
      buildDepotLantern(wf, pz, 56, 6, pal);
      buildDepotLantern(wf, pz, 108, 6, pal);
    }
    for (const [u0, u1] of [[34, 53], [65, 85], [97, 116]]) {
      carveDepotWindow(g, face, plane, u0, u1, 24, 52, pal, rawPanes, pushPane);
      carveDepotWindow(g, face, plane, u0, u1, 74, 106, pal, rawPanes, pushPane);
    }
    wf(ZMID - 4, 106, 2, ZMID + 4, 107, 9, pal.iron, 'forged_metal');
    pushCloth(rawCloths, plane + sign * 9, 94, ZMID, 0.78, 1.8, 0x35648c, 0.06);
  }

  // 8. STEEP TERRACOTTA-TILE PITCHED ROOF + 4 SKYLIGHT DORMERS + RIDGE VENTILATOR CUPOLA (y = 119..183).
  const halfSpanZ = (D_WALL - C) / 2 + 6;
  for (let z = C - 6; z <= D_WALL + 6; z++) {
    const dz = Math.abs(z - ZMID);
    const roofY = PLATE + 2 + Math.round((1 - dz / halfSpanZ) * 48);
    const col = Math.floor(dz / 5) % 2 === 0 ? pal.tile : pal.tileAlt;
    g.box(A - 5, roofY - 2, z, B + 5, roofY, z, col);
    if (z >= C && z <= D_WALL && roofY > PLATE + 2) {
      g.box(A, PLATE + 1, z, A + 4, roofY - 2, z, pal.plaster);
      g.box(B - 4, PLATE + 1, z, B, roofY - 2, z, pal.plaster);
    }
  }
  g.box(A - 5, 168, ZMID - 2, B + 5, 170, ZMID + 2, pal.copper, 'forged_metal');

  // 4 Front & Rear Roof Skylight Dormers (+4 = 33 glassPanes >= 20).
  for (const dx of [54, 146]) {
    buildRoofDormer(g, 'front', D_WALL - 8, dx, PLATE + 8, pal, rawPanes, pushPane);
    buildRoofDormer(g, 'rear', C + 8, dx, PLATE + 8, pal, rawPanes, pushPane);
  }
  // Small central ridge ventilator lantern cupola (y = 166..183).
  g.box(MID - 8, 166, ZMID - 8, MID + 8, 175, ZMID + 8, pal.timber);
  g.clearBox(MID - 5, 168, ZMID - 5, MID + 5, 174, ZMID + 5);
  g.box(MID - 2, 169, ZMID - 2, MID + 2, 173, ZMID + 2, pal.lamp, 'emissive_lamp');
  for (let dy = 0; dy <= 6; dy++) {
    const r = Math.max(1, Math.round(9 * (1 - dy / 6)));
    g.box(MID - r, 176 + dy, ZMID - r, MID + r, 176 + dy, ZMID + r, pal.copper, 'forged_metal');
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
    cupolaHeightMeters: (182 - GRADE) * VS,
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.0938},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.1938},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.0938},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.2009,"y":0,"z":0.0984},"yaw":3.1416},"contactLocal":{"position":{"x":-1.2009,"y":0,"z":-0.6516},"yaw":3.1416},"exitLocal":{"position":{"x":-1.2009,"y":0,"z":0.0984},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.2009,"y":0,"z":1.1409},"yaw":3.1416},"contactLocal":{"position":{"x":1.2009,"y":0,"z":0.3909},"yaw":3.1416},"exitLocal":{"position":{"x":1.2009,"y":0,"z":1.1409},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.2009,"y":0,"z":-0.0819},"yaw":3.1416},"contactLocal":{"position":{"x":1.2009,"y":0,"z":-0.7819},"yaw":3.1416},"exitLocal":{"position":{"x":1.2009,"y":0,"z":-0.0819},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.1938]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.2009,0,-0.6516],"domain":"carpentry"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.2009,0,0.3909]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.2009,0,-0.7819],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.2376,12.2375,9.4876],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.434,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.0862,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.434,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_loading_bay","floorId":0,"kind":"hall","x":-2.0862,"z":0,"hx":2.2601,"hz":3.3013,"floorY":0,"ceiling":3.1},{"roomId":"f0_cargo_store","floorId":0,"kind":"storage","x":2.3001,"z":0,"hx":2.0462,"hz":3.3013,"floorY":0,"ceiling":3.1},{"roomId":"f1_rigging_loft","floorId":1,"kind":"storage","x":-2.0862,"z":0,"hx":2.2601,"hz":3.3013,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_clerk_office","floorId":1,"kind":"bedroom","x":2.3001,"z":0,"hx":2.0462,"hz":3.3013,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_loading_bay","to":"f0_cargo_store","points":[[-0.9561,0,0],[1.277,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_rigging_loft","to":"f1_clerk_office","points":[[-0.9561,3.25,0],[1.277,3.25,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_loading_bay","to":"f1_rigging_loft"}],"targets":[{"id":"target_f0_loading_bay","kind":"room","at":[-2.0862,0,0]},{"id":"target_f0_cargo_store","kind":"room","at":[2.3001,0,0]},{"id":"target_f1_rigging_loft","kind":"room","at":[-2.0862,3.25,0]},{"id":"target_f1_clerk_office","kind":"room","at":[2.3001,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_loading_bay"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_loading_bay","floorId":0,"kind":"hall","x":-2.434,"z":0,"hx":1.9124,"hz":3.3013,"floorY":0,"ceiling":3.1},{"roomId":"f0_cargo_store","floorId":0,"kind":"storage","x":1.9524,"z":0,"hx":2.3939,"hz":3.3013,"floorY":0,"ceiling":3.1},{"roomId":"f1_rigging_loft","floorId":1,"kind":"storage","x":-2.434,"z":0,"hx":1.9124,"hz":3.3013,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_clerk_office","floorId":1,"kind":"bedroom","x":1.9524,"z":0,"hx":2.3939,"hz":3.3013,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_loading_bay","to":"f0_cargo_store","points":[[-1.4778,0,0],[0.7555,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_rigging_loft","to":"f1_clerk_office","points":[[-1.4778,3.25,0],[0.7555,3.25,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_loading_bay","to":"f1_rigging_loft"}],"targets":[{"id":"target_f0_loading_bay","kind":"room","at":[-2.434,0,0]},{"id":"target_f0_cargo_store","kind":"room","at":[1.9524,0,0]},{"id":"target_f1_rigging_loft","kind":"room","at":[-2.434,3.25,0]},{"id":"target_f1_clerk_office","kind":"room","at":[1.9524,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_loading_bay"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
