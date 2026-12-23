/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/p4b_donation_supply_depot.js
 * Phase 4 Wave P4A01 - c8_war_donation_supply_depot (募捐物资站, 真实 2 层可通行精修重制).
 *
 * Independent V3 Mastercraft building at 1/16m lattice (groundOffsetY === 0):
 * - Cut-stone depot foundation (y = 0..4), stepped front receiving apron/ramp, and rear
 *   wagon-loading stone dock grounded cleanly at y = 0.
 * - Stone masonry 1F + timber-framed warm plaster 2F with projecting 3-bay front receiving
 *   arcade, donation registration table, standing notice board, 2F double-leaf cargo loft
 *   doors with projecting pulley hoist beam, rear high wagon-dispatch archway, and copper
 *   downspouts.
 * - Continuous, even-aligned solid oak interior staircase (rise=2, run=4, width=15 voxels)
 *   along the unobstructed north bay connecting Story 1 and Story 2 with >= 40 voxels of
 *   cleared headroom (guaranteed walkable and connected at both LOD0 and LOD1).
 * - Steep terracotta-tile pitched roof with 4 skylight dormers, central ridge ventilator
 *   lantern cupola, 33 real glass panes (`rotation: [rx, ry, rz]`), warm depot lanterns
 *   (`emissive_lamp`), and 10 charity relief pennants (`clothParts`).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c8_war_donation_supply_depot';
export const entryId = id;

const VS = 1 / 16;
const W = 200;
const H = 178;
const D = 156;

const A = 18;
const B = 182;
const C = 22;
const D_WALL = 128;
const MID = 100;
const ZMID = 75;
const GRADE = 4; // 0.25m grounded stone plinth, even-aligned, minY === 0
const FLOOR2 = 56; // 3.50m (52 voxels = 3.25m story 1 height, even-aligned)
const PLATE = 108; // 6.75m (52 voxels = 3.25m story 2 height, even-aligned)

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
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
    y: GRADE * VS,
    z: (D_WALL - ZMID) * VS,
    widthMeters: 28 * VS,
    heightMeters: 42 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_donation_intake_sorting_hall',
      name: '一层捐赠清点登记与分类装箱大厅',
      story: 1,
      floorY: GRADE * VS,
      ceilingY: (FLOOR2 - 2) * VS,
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
      floorY: FLOOR2 * VS,
      ceilingY: PLATE * VS,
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
  wf(u0 - 3, v0 - 3, -1, u1 + 3, v0 - 1, 4, pal.borderStone);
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
  wf(u, v + 3, 0, u, v + 4, dOut, pal.iron, 'metallic_forged');
  wf(u - 1, v + 1, dOut - 1, u + 1, v + 2, dOut + 1, pal.iron, 'metallic_forged');
  wf(u - 1, v - 2, dOut - 1, u + 1, v, dOut + 1, pal.lamp, 'emissive_lamp');
  wf(u - 1, v - 3, dOut - 1, u + 1, v - 3, dOut + 1, pal.iron, 'metallic_forged');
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
  pushPane(
    panes,
    uCenter,
    yBase + hDormer / 2,
    plane + sign * 2,
    (halfW * 2 - 5) * VS,
    (hDormer - 4) * VS,
    0,
    0xb8d6e0,
  );
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const finishOpts = { ...ctx, lodLevel: lod, lod, lodStep: lod >= 1 ? 2 : 1 };

  const g = grid(W, H, D, VS);

  // Immediately evaluate paint(...) helpers to integer hex colors for clean uniform rendering.
  const ashlarFn = paint('ashlar', 0xc9bea8);
  const ashlarDarkFn = paint('ashlar', 0x9c927f);
  const plasterFn = paint('plaster', 0xe5dac7);

  const pal = {
    plinth: 0x736e66,
    stone: ashlarFn(4, 8, 4),
    stoneAlt: ashlarFn(12, 16, 8),
    stoneDark: ashlarDarkFn(4, 8, 4),
    borderStone: 0xe8dfd0,
    plaster: plasterFn(6, 12, 6),
    plasterAlt: plasterFn(14, 24, 10),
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

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (arr, gx, gy, gz, wM, hM, yaw, tint) => {
    arr.push({ gx, gy, gz, size: [wM, hM], yaw, tint });
  };
  const pushCloth = (arr, gx, gy, gz, wM, hM, yaw, tint, amp = 0.06) => {
    arr.push({ gx, gy, gz, size: [wM, hM], yaw, tint, pin: 'top', amplitude: amp });
  };

  // =========================================================================
  // 1. CUT-STONE DEPOT FOUNDATION, FRONT RECEIVING RAMP & REAR WAGON DOCK (y = 0..GRADE)
  // =========================================================================
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D_WALL + 4, pal.plinth);
  g.box(A - 3, GRADE - 1, C - 3, B + 3, GRADE, D_WALL + 3, pal.borderStone);

  // Front Yard Receiving Apron & Stepped Cart Ramp (z = D_WALL+1..D_WALL+18) grounded to y = 0.
  g.box(20, 0, D_WALL + 1, 180, GRADE, D_WALL + 13, pal.plinth);
  g.box(22, GRADE, D_WALL + 1, 178, GRADE, D_WALL + 12, pal.floorStone);
  // Gentle 2-voxel step ramp leading cleanly from ground y = 0 up to y = GRADE = 4
  g.box(80, 0, D_WALL + 13, 120, 2, D_WALL + 18, pal.plinth);
  g.box(82, 2, D_WALL + 13, 118, 2, D_WALL + 17, pal.borderStone);

  // Rear Wagon-Loading Stone Dock (x = 64..136, z = C-14..C-1) grounded to y = 0.
  g.box(64, 0, C - 10, 136, GRADE, C - 1, pal.plinth);
  g.box(66, GRADE, C - 9, 134, GRADE, C - 1, pal.borderStone);
  g.box(80, 0, C - 14, 120, 2, C - 11, pal.plinth);
  g.box(82, 2, C - 13, 118, 2, C - 11, pal.borderStone);

  // =========================================================================
  // 2. MAIN 2-STORY DEPOT SHELL: Coursed Ashlar 1F + Timber-Framed Plaster 2F
  // =========================================================================
  for (let y = GRADE + 1; y <= FLOOR2; y++) {
    const col = Math.floor(y / 6) % 2 === 0 ? pal.stone : pal.stoneAlt;
    g.box(A, y, C, B, y, D_WALL, col);
  }
  for (let y = FLOOR2 + 1; y <= PLATE; y++) {
    const col = Math.floor(y / 8) % 2 === 0 ? pal.plaster : pal.plasterAlt;
    g.box(A, y, C, B, y, D_WALL, col);
  }
  // Hollow out full 2-story interior volume
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, PLATE - 2, D_WALL - 5);

  // Molded timber belt course at Story 2 & corbelled eaves at PLATE.
  g.box(A - 3, FLOOR2 - 3, C - 3, B + 3, FLOOR2, D_WALL + 3, pal.timber);
  g.clearBox(A + 5, FLOOR2 - 3, C + 5, B - 5, FLOOR2, D_WALL - 5);
  g.box(A - 4, PLATE - 2, C - 4, B + 4, PLATE + 1, D_WALL + 4, pal.timber);
  for (let x = A - 2; x <= B + 2; x += 8) {
    g.box(x, PLATE - 6, C - 4, x + 2, PLATE - 3, C - 1, pal.timber);
    g.box(x, PLATE - 6, D_WALL + 1, x + 2, PLATE - 3, D_WALL + 4, pal.timber);
  }

  // =========================================================================
  // 3. WALKABLE INTERIOR STORY 1: Donation Intake, Tallying & Crate-Sorting Hall
  // =========================================================================
  for (let x = A + 5; x <= B - 5; x += 6) {
    for (let z = C + 5; z <= D_WALL - 5; z += 6) {
      const col = (Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0 ? pal.floorStone : pal.floorAlt;
      g.box(x, GRADE, z, Math.min(B - 5, x + 5), GRADE, Math.min(D_WALL - 5, z + 5), col);
    }
  }
  // 4 interior heavy oak columns positioned well clear of north staircase aisle (z = 28..41) & center doors
  for (const [cx, cz] of [[64, 62], [136, 62], [64, 98], [136, 98]]) {
    g.box(cx - 3, 0, cz - 3, cx + 3, GRADE + 3, cz + 3, pal.plinth);
    g.box(cx - 2, GRADE + 4, cz - 2, cx + 2, PLATE - 2, cz + 2, pal.timber);
  }
  // West Wing: Sorting Tables & Stacked Donation Supply Crates + Grain Sacks.
  g.box(28, GRADE + 1, 58, 46, GRADE + 12, 98, pal.timber);
  g.box(30, GRADE + 13, 62, 40, GRADE + 20, 72, pal.crate);
  g.box(32, GRADE + 13, 78, 42, GRADE + 19, 94, pal.sack);
  // East Wing: Intake Tally Counter.
  g.box(156, GRADE + 1, 60, 170, GRADE + 13, 96, pal.timber);
  g.box(158, GRADE + 14, 68, 166, GRADE + 15, 88, pal.borderStone);

  // =========================================================================
  // 4. WALKABLE INTERIOR STORY 2 + CONTINUOUS EVEN-ALIGNED SOLID OAK STAIRCASE
  // =========================================================================
  // Story 2 plank floor slab (y = FLOOR2 - 2 .. FLOOR2)
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2, D_WALL - 5, pal.plank);

  // Carve wide unobstructed stairwell opening through Story 2 floor (x = 46..151, z = 28..42 -> 15 voxels wide)
  g.clearBox(46, FLOOR2 - 2, 28, 151, PLATE - 2, 42);

  // Continuous solid oak staircase ascending East along north bay (x = 48..151, z = 28..42, rise=2, run=4)
  // Even-aligned 26.6 deg slope guarantees seamless walkability at both LOD0 (1x) and LOD1 (2x)!
  const numSteps = (FLOOR2 - GRADE) / 2; // 26 steps (y = 6 .. 56)
  for (let s = 0; s < numSteps; s++) {
    const sx0 = 48 + s * 4;
    const sx1 = sx0 + 3;
    const syTop = GRADE + (s + 1) * 2;
    // Solid timber carriage grounded all the way down to y = GRADE (zero detached cells!)
    g.box(sx0, GRADE + 1, 28, sx1, syTop - 1, 42, pal.timber);
    // Warm oak tread cap
    g.box(sx0, syTop, 28, sx1, syTop, 42, pal.plank);
    // Guarantee >= 44 voxels (2.75m) of clear headroom directly above every step!
    g.clearBox(sx0, syTop + 1, 28, sx1, Math.min(PLATE - 2, syTop + 44), 42);
  }
  // Clear bottom approach landing (x = 24..47) & top exit landing (x = 152..176) thoroughly
  g.clearBox(24, GRADE + 1, 28, 47, FLOOR2 - 3, 44);
  g.clearBox(152, FLOOR2 + 1, 28, 176, PLATE - 2, 44);

  // Protective timber balustrade along the south edge of the Story 2 stairwell opening ONLY (z = 43)
  g.box(46, FLOOR2 + 1, 43, 151, FLOOR2 + 2, 43, pal.timber);
  g.box(46, FLOOR2 + 11, 43, 151, FLOOR2 + 12, 43, pal.timberLight);
  for (let bx = 46; bx <= 151; bx += 6) {
    g.box(bx, FLOOR2 + 1, 43, bx + 1, FLOOR2 + 12, 43, pal.timber);
  }

  // Story 2 West Wing: Clothing Bales & Medicine Apothecary Shelving.
  for (const sz of [56, 80]) {
    g.box(28, FLOOR2 + 1, sz, 56, FLOOR2 + 30, sz + 6, pal.timber);
    g.box(30, FLOOR2 + 8, sz + 1, 42, FLOOR2 + 14, sz + 5, pal.clothBlue);
    g.box(44, FLOOR2 + 8, sz + 1, 54, FLOOR2 + 14, sz + 5, pal.medRed);
    g.box(30, FLOOR2 + 20, sz + 1, 54, FLOOR2 + 26, sz + 5, pal.sack);
  }
  // Story 2 East Wing: Relief Accounting & Dispatch Desk with warm lantern.
  g.box(148, FLOOR2 + 1, 64, 166, FLOOR2 + 13, 96, pal.timber);
  g.box(152, FLOOR2 + 14, 76, 156, FLOOR2 + 18, 80, pal.lamp, 'emissive_lamp');

  // =========================================================================
  // 5. FRONT FACADE (D_WALL = 128): 3-Bay Receiving Arcade, Table, Notice Board & Hoist
  // =========================================================================
  const frontW = wallFrame(g, 'front', D_WALL);
  const rearW = wallFrame(g, 'rear', C);
  const leftW = wallFrame(g, 'left', A);
  const rightW = wallFrame(g, 'right', B);

  for (const px of [24, 54, 80, 120, 146, 176]) {
    steppedPier(frontW, { center: px, base: GRADE + 1, spring: FLOOR2 - 3, half: 3, stone: pal.stone, trim: pal.borderStone });
    steppedPier(frontW, { center: px, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: pal.timber, trim: pal.borderStone });
    buildDepotLantern(frontW, px, 98, 6, pal);
  }

  // Projecting 3-Bay Front Receiving Timber-Stone Arcade (z = D_WALL+1..D_WALL+13) grounded to y = 0.
  for (const cx of [26, 74, 126, 174]) {
    g.box(cx - 3, 0, D_WALL + 8, cx + 3, GRADE + 5, D_WALL + 13, pal.plinth);
    g.box(cx - 2, GRADE + 6, D_WALL + 9, cx + 2, FLOOR2 - 3, D_WALL + 12, pal.timber);
  }
  g.box(24, FLOOR2 - 4, D_WALL + 1, 176, FLOOR2, D_WALL + 13, pal.timber);
  const arcadeW = wallFrame(g, 'front', D_WALL + 11);
  for (const [center, rad] of [[50, 20], [100, 22], [150, 20]]) {
    archRing(arcadeW, { center, spring: 36, radius: rad, thickness: 3, depth: 3, stone: pal.timberLight, joint: pal.borderStone, key: pal.clothGold });
    buildDepotLantern(arcadeW, center, 50, 3, pal);
  }

  // Front Arcade Props: Left Donation Registration Long Table & Right Standing Relief Notice Board.
  g.box(34, GRADE + 1, D_WALL + 3, 66, GRADE + 12, D_WALL + 9, pal.timber);
  g.box(36, GRADE + 13, D_WALL + 4, 48, GRADE + 16, D_WALL + 8, pal.crate);
  g.box(52, GRADE + 13, D_WALL + 5, 62, GRADE + 14, D_WALL + 8, pal.borderStone);
  // Right Bay: Standing Relief Notice Board grounded on timber posts.
  g.box(138, GRADE + 1, D_WALL + 5, 140, GRADE + 28, D_WALL + 7, pal.timber);
  g.box(160, GRADE + 1, D_WALL + 5, 162, GRADE + 28, D_WALL + 7, pal.timber);
  g.box(138, GRADE + 12, D_WALL + 6, 162, GRADE + 27, D_WALL + 8, pal.timberLight);
  g.box(141, GRADE + 15, D_WALL + 8, 159, GRADE + 24, D_WALL + 8, pal.borderStone);
  g.box(149, GRADE + 17, D_WALL + 9, 151, GRADE + 22, D_WALL + 9, pal.medRed);
  g.box(147, GRADE + 19, D_WALL + 9, 153, GRADE + 20, D_WALL + 9, pal.medRed);

  // Story 2 Front Center: Double-Leaf Cargo Loft Doors + Projecting Pulley Hoist Beam.
  frontW(86, FLOOR2 + 1, -2, 114, 98, 2, pal.timberLight);
  frontW(MID, FLOOR2 + 1, 1, MID, 98, 3, pal.timber);
  frontW(86, FLOOR2 + 1, 1, 88, 98, 3, pal.timber);
  frontW(112, FLOOR2 + 1, 1, 114, 98, 3, pal.timber);
  for (const hy of [66, 88]) {
    frontW(87, hy, 2, 95, hy + 1, 3, pal.iron, 'metallic_forged');
    frontW(105, hy, 2, 113, hy + 1, 3, pal.iron, 'metallic_forged');
  }
  // Projecting Cargo Hoist Beam & Iron Pulley Wheel with Connected Hanging Rope.
  g.box(MID - 2, 100, D_WALL - 2, MID + 2, 104, D_WALL + 16, pal.timber);
  g.box(MID - 1, 94, D_WALL + 11, MID + 1, 99, D_WALL + 14, pal.iron, 'metallic_forged');
  g.box(MID, 72, D_WALL + 13, MID, 93, D_WALL + 13, pal.rope);
  g.box(MID - 1, 69, D_WALL + 12, MID + 1, 71, D_WALL + 14, pal.iron, 'metallic_forged');

  // Front 1F & 2F Flanking Timber-Grid Warehouse Windows (8 glassPanes).
  for (const [u0, u1] of [[30, 48], [60, 74], [126, 140], [152, 170]]) {
    carveDepotWindow(g, 'front', D_WALL, u0, u1, 14, 42, pal, rawPanes, pushPane);
    carveDepotWindow(g, 'front', D_WALL, u0, u1, 64, 96, pal, rawPanes, pushPane);
  }

  // Main Front 1F Wide Arched Entrance Doorway (x = 86..114, y = GRADE+1..46) — cleared cleanly!
  g.clearBox(86, GRADE + 1, D_WALL - 8, 114, 46, D_WALL + 6);
  archRing(frontW, { center: MID, spring: 32, radius: 14, thickness: 4, depth: 4, stone: pal.stoneDark, joint: pal.borderStone, key: pal.borderStone });

  // 6 Front Charity Relief Pennants & Draped Arcade Awnings (clothParts).
  const frontCloths = [
    [38, 50, D_WALL + 13, 0.95, 1.4, 0, 0x35648c],
    [62, 50, D_WALL + 13, 0.95, 1.4, 0, 0xd9a83b],
    [82, 86, D_WALL + 9, 0.78, 1.85, 0, 0x35648c],
    [118, 86, D_WALL + 9, 0.78, 1.85, 0, 0x35648c],
    [138, 50, D_WALL + 13, 0.95, 1.4, 0, 0xd9a83b],
    [162, 50, D_WALL + 13, 0.95, 1.4, 0, 0x35648c],
  ];
  for (const [tx, ty, tz, tw, th, yaw, tcol] of frontCloths) {
    frontW(tx - 4, ty + 11, 2, tx + 4, ty + 12, tz - D_WALL, pal.iron, 'metallic_forged');
    pushCloth(rawCloths, tx, ty, tz, tw, th, yaw, tcol, 0.06);
  }

  // =========================================================================
  // 6. REAR FACADE (C = 22): High Wagon-Dispatch Archway, Stepped Piers, Downspouts & 9 Windows
  // =========================================================================
  for (const px of [24, 54, 78, 122, 146, 176]) {
    g.box(px - 3, 0, C - 5, px + 3, GRADE, C - 1, pal.plinth);
    steppedPier(rearW, { center: px, base: GRADE + 1, spring: FLOOR2 - 3, half: 3, stone: pal.stone, trim: pal.borderStone });
    steppedPier(rearW, { center: px, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: pal.timber, trim: pal.borderStone });
    if (px === 24 || px === 78 || px === 122 || px === 176) {
      rearW(px + 3, GRADE + 1, 2, px + 4, PLATE, 4, pal.copper, 'metallic_forged');
    }
    buildDepotLantern(rearW, px, 98, 6, pal);
  }

  for (const [u0, u1] of [[30, 48], [60, 72], [128, 140], [152, 170]]) {
    carveDepotWindow(g, 'rear', C, u0, u1, 14, 42, pal, rawPanes, pushPane);
    carveDepotWindow(g, 'rear', C, u0, u1, 64, 96, pal, rawPanes, pushPane);
  }
  carveDepotWindow(g, 'rear', C, 86, 114, 64, 96, pal, rawPanes, pushPane);

  // Rear High Wagon-Dispatch Archway (x = 84..116, y = GRADE+1..48) — cleared cleanly!
  // Note: clear z = C-6..C+5 (stops at z = 27 so it never cuts into the north staircase at z = 28..40!)
  g.clearBox(84, GRADE + 1, C - 6, 116, 48, C + 5);
  archRing(rearW, { center: MID, spring: 32, radius: 16, thickness: 4, depth: 5, stone: pal.stoneDark, joint: pal.borderStone, key: pal.borderStone });

  // 2 Rear Relief Banners (+2 = 8 clothParts).
  for (const [tx, tcol] of [[78, 0x35648c], [122, 0xd9a83b]]) {
    rearW(tx - 4, 96, 2, tx + 4, 97, 9, pal.iron, 'metallic_forged');
    pushCloth(rawCloths, tx, 84, C - 9, 0.78, 1.8, Math.PI, tcol, 0.06);
  }

  // =========================================================================
  // 7. LEFT (A = 18) & RIGHT (B = 182): Stepped Piers, 12 Glass Windows & 2 Side Banners
  // =========================================================================
  for (const [face, plane, wf] of [
    ['left', A, leftW],
    ['right', B, rightW],
  ]) {
    const sign = face === 'left' ? -1 : 1;
    for (const pz of [28, 59, 91, 122]) {
      const xA = Math.min(plane + sign, plane + sign * 5);
      const xB = Math.max(plane + sign, plane + sign * 5);
      g.box(xA, 0, pz - 3, xB, GRADE, pz + 3, pal.plinth);
      steppedPier(wf, { center: pz, base: GRADE + 1, spring: FLOOR2 - 3, half: 3, stone: pal.stone, trim: pal.borderStone });
      steppedPier(wf, { center: pz, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: pal.timber, trim: pal.borderStone });
      buildDepotLantern(wf, pz, 46, 6, pal);
      buildDepotLantern(wf, pz, 98, 6, pal);
    }
    for (const [u0, u1] of [[34, 53], [65, 85], [97, 116]]) {
      carveDepotWindow(g, face, plane, u0, u1, 14, 42, pal, rawPanes, pushPane);
      carveDepotWindow(g, face, plane, u0, u1, 64, 96, pal, rawPanes, pushPane);
    }
    wf(ZMID - 4, 96, 2, ZMID + 4, 97, 9, pal.iron, 'metallic_forged');
    pushCloth(rawCloths, plane + sign * 9, 84, ZMID, 0.78, 1.8, Math.PI / 2, 0x35648c, 0.06);
  }

  // =========================================================================
  // 8. STEEP TERRACOTTA-TILE PITCHED ROOF + 4 SKYLIGHT DORMERS + RIDGE CUPOLA
  // =========================================================================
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
  g.box(A - 5, 158, ZMID - 2, B + 5, 160, ZMID + 2, pal.copper, 'metallic_forged');

  // 4 Front & Rear Roof Skylight Dormers (+4 = 33 glassPanes).
  for (const dx of [54, 146]) {
    buildRoofDormer(g, 'front', D_WALL - 8, dx, PLATE + 8, pal, rawPanes, pushPane);
    buildRoofDormer(g, 'rear', C + 8, dx, PLATE + 8, pal, rawPanes, pushPane);
  }

  // Central ridge ventilator lantern cupola (y = 156..173) — lamp grounded cleanly onto cupola floor!
  g.box(MID - 8, 156, ZMID - 8, MID + 8, 165, ZMID + 8, pal.timber);
  g.clearBox(MID - 5, 158, ZMID - 5, MID + 5, 164, ZMID + 5);
  g.box(MID - 2, 158, ZMID - 2, MID + 2, 163, ZMID + 2, pal.lamp, 'emissive_lamp');
  for (let dy = 0; dy <= 6; dy++) {
    const r = Math.max(1, Math.round(9 * (1 - dy / 6)));
    g.box(MID - r, 166 + dy, ZMID - r, MID + r, 166 + dy, ZMID + r, pal.copper, 'metallic_forged');
  }

  // Compute exact occupied center for glassPanes & clothParts alignment (y = 0 grounded).
  const occ = measureOccupiedBounds(g);
  const centerX = (occ.minX + occ.maxX + 1) / 2;
  const centerZ = (occ.minZ + occ.maxZ + 1) / 2;
  const toLocal = (gx, gy, gz) => [
    (gx - centerX) * VS,
    gy * VS,
    (gz - centerZ) * VS,
  ];

  const glassPanes = rawPanes.map((p) => ({
    position: toLocal(p.gx, p.gy, p.gz),
    size: p.size,
    rotation: [0, p.yaw, 0],
    tint: p.tint,
  }));

  const clothParts = rawCloths.map((c) => ({
    position: toLocal(c.gx, c.gy, c.gz),
    size: c.size,
    rotation: [0, c.yaw, 0],
    tint: c.tint,
    pin: c.pin,
    amplitude: c.amplitude,
  }));

  const foundationMeta = {
    gradeCells: GRADE,
    minY: 0,
    depthMeters: GRADE * VS,
    fullPerimeterGrounded: true,
  };
  const shellSpec = {
    stories: 2,
    plan: facadePlan,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
    cupolaHeightMeters: 173 * VS,
  };

  return finish(entryId, g, finishOpts, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
}

export const spec = Object.freeze({
  id: entryId,
  shortName: 'donation_supply_depot',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  groundOffsetY: 0,
  interiorMeta,
  facadePlan,
  build,
});

export default spec;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.5,10.875,8.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.6,"hz":3.5,"floorY":0,"ceiling":9.2438}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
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

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.25,"z":5.0938},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.25,"z":4.1938},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.25,"z":5.0938},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.2009,"y":0.25,"z":0.0984},"yaw":3.1416},"contactLocal":{"position":{"x":-1.2009,"y":0.25,"z":-0.6516},"yaw":3.1416},"exitLocal":{"position":{"x":-1.2009,"y":0.25,"z":0.0984},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.2009,"y":0.25,"z":1.1409},"yaw":3.1416},"contactLocal":{"position":{"x":1.2009,"y":0.25,"z":0.3909},"yaw":3.1416},"exitLocal":{"position":{"x":1.2009,"y":0.25,"z":1.1409},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.2009,"y":0.25,"z":-0.0819},"yaw":3.1416},"contactLocal":{"position":{"x":1.2009,"y":0.25,"z":-0.7819},"yaw":3.1416},"exitLocal":{"position":{"x":1.2009,"y":0.25,"z":-0.0819},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.65,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.65,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.65,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.25,4.1938]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.2009,0.25,-0.6516],"domain":"carpentry"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.2009,0.25,0.3909]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.2009,0.25,-0.7819],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.65,0]}]});
export const kineticParts = Object.freeze([]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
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
