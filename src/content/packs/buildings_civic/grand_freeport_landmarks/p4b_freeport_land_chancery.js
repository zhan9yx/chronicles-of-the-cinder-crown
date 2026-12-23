import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_fpt_freeport_land_chancery';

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
const FLOOR2 = 62; // GRADE(14) + 24 steps * 2 = 62
const PLATE = 122;

const PAL = Object.freeze({
  plinth: paint('ashlar', 0x7b8085), // rough_stone
  stone: paint('ashlar', 0xd6cbb8), // dressed_stone
  stoneAlt: paint('ashlar', 0xc9beaa), // dressed_stone
  stoneDark: paint('ashlar', 0xaba08d), // dressed_stone
  trim: paint('ashlar', 0xeee5d5), // dressed_stone
  plaster: paint('plaster', 0xe4dac8), // plaster_white
  floorStone: paint('ashlar', 0xc2b9a9), // flagstone
  floorSlate: paint('ashlar', 0x8d959c), // flagstone
  timber: paint('timber', 0x5c3e28), // timber_beam
  parquet: paint('timber', 0x996d45), // timber_plank
  waxRed: paint('silk', 0x9e2b34), // banner_cloth
  navy: paint('silk', 0x243f66), // banner_cloth
  copperBlue: paint('metal', 0x3b7680), // forged_metal
  copperLight: paint('metal', 0x5798a1), // forged_metal
  bronze: paint('metal', 0x8f6b34), // brass
  gold: paint('metal', 0xdcb04c), // brass
  iron: paint('metal', 0x2e3238), // forged_metal
  lamp: 0xffde8a, // emissive_lamp
});

function measureOccupiedBounds(g) {
  let minX = g.dimX, maxX = -1;
  let minY = g.dimY, maxY = -1;
  let minZ = g.dimZ, maxZ = -1;
  for (let y = 0; y < g.dimY; y++) {
    for (let z = 0; z < g.dimZ; z++) {
      for (let x = 0; x < g.dimX; x++) {
        if (!g.get(x, y, z)) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return {
    minX, maxX, minY, maxY, minZ, maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function carveCivicArchWindow(g, face, plane, u0, u1, v0, v1, panes, pushPane, ironBars = false, blindInterior = false) {
  const wf = wallFrame(g, face, plane);
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const uMid = Math.round((u0 + u1) / 2);
  const halfW = Math.floor((u1 - u0) / 2);
  const archR = Math.min(halfW, 8);
  const springY = v1 - archR;
  const inDepth = blindInterior ? 2 : 5;

  for (let u = u0; u <= u1; u++) {
    const du = u - uMid;
    const rise = du * du <= archR * archR ? Math.round(Math.sqrt(archR * archR - du * du)) : 0;
    const topY = springY + rise;
    if (isSide) {
      const xA = Math.min(plane - sign * inDepth, plane + sign * 2);
      const xB = Math.max(plane - sign * inDepth, plane + sign * 2);
      g.clearBox(xA, v0, u, xB, topY, u);
    } else {
      const zA = Math.min(plane - sign * inDepth, plane + sign * 2);
      const zB = Math.max(plane - sign * inDepth, plane + sign * 2);
      g.clearBox(u, v0, zA, u, topY, zB);
    }
    wf(u, topY + 1, 0, u, topY + 3, 4, PAL.trim);
  }

  wf(uMid - 1, v1 + 1, 1, uMid + 1, v1 + 3, 5, PAL.gold, 'forged_metal');
  wf(u0 - 3, v0 - 3, -1, u1 + 3, v0 - 1, 4, PAL.trim);
  wf(u0 - 2, v0 - 5, 1, u0, v0 - 4, 4, PAL.stoneDark);
  wf(u1, v0 - 5, 1, u1 + 2, v0 - 4, 4, PAL.stoneDark);
  wf(u0 - 2, v0, -1, u0 - 1, springY + 1, 3, PAL.trim);
  wf(u1 + 1, v0, -1, u1 + 2, springY + 1, 3, PAL.trim);

  const vMid = Math.round((v0 + springY) / 2);
  wf(uMid, v0, -2, uMid, v1 - 1, -1, PAL.timber);
  wf(u0, vMid, -2, u1, vMid, -1, PAL.timber);
  wf(u0, springY, -2, u1, springY, -1, PAL.timber);
  wf(u0, v0, -2, u1, v0, -1, PAL.timber);
  if (ironBars) {
    for (let u = u0 + 3; u <= u1 - 3; u += 4) {
      wf(u, v0 + 1, 0, u, springY + 2, 1, PAL.iron, 'forged_metal');
    }
    wf(u0 + 1, vMid - 4, 0, u1 - 1, vMid - 4, 1, PAL.iron, 'forged_metal');
    wf(u0 + 1, vMid + 5, 0, u1 - 1, vMid + 5, 1, PAL.iron, 'forged_metal');
  }

  if (!blindInterior) {
    const uCenter = (u0 + u1) / 2;
    const vCenter = (v0 + springY + archR * 0.45) / 2;
    const spanW = +((u1 - u0 + 1) * VS).toFixed(4);
    const spanH = +((springY + archR * 0.45 - v0 + 1) * VS).toFixed(4);
    const depthPlane = plane - sign * 2;
    if (isSide) {
      pushPane(panes, depthPlane, vCenter, uCenter, spanW, spanH, Math.PI / 2, 0xa8cee0);
    } else {
      pushPane(panes, uCenter, vCenter, depthPlane, spanW, spanH, 0, 0xa8cee0);
    }
  }
}

function buildGateLantern(wf, u, v, dOut) {
  wf(u, v + 3, 1, u, v + 4, dOut, PAL.iron, 'forged_metal');
  wf(u - 1, v + 1, dOut - 1, u + 1, v + 2, dOut + 1, PAL.bronze, 'forged_metal');
  wf(u - 1, v - 2, dOut - 1, u + 1, v, dOut + 1, PAL.lamp, 'emissive_lamp');
  wf(u - 1, v - 3, dOut - 1, u + 1, v - 3, dOut + 1, PAL.bronze, 'forged_metal');
}

function buildCopperDormer(g, face, plane, uCenter, yBase, panes, pushPane) {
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
      g.box(x0, yBase, u, x1, topY, u, PAL.trim);
      g.box(x0 - sign, topY, u, x1 + sign, topY + 2, u, PAL.copperBlue, 'forged_metal');
      if (Math.abs(du) <= halfW - 3) {
        g.clearBox(x0, yBase + 2, u, x1, yBase + hDormer - 3, u);
      }
    } else {
      const z0 = Math.min(plane, plane + sign * 8);
      const z1 = Math.max(plane, plane + sign * 8);
      g.box(u, yBase, z0, u, topY, z1, PAL.trim);
      g.box(u, topY, z0 - sign, u, topY + 2, z1 + sign, PAL.copperBlue, 'forged_metal');
      if (Math.abs(du) <= halfW - 3) {
        g.clearBox(u, yBase + 2, z0, u, yBase + hDormer - 3, z1);
      }
    }
  }
  const spanW = +((halfW * 2 - 5) * VS).toFixed(4);
  const spanH = +((hDormer - 4) * VS).toFixed(4);
  const vCenter = yBase + hDormer / 2;
  const depthPlane = plane + sign * 2;
  if (isSide) {
    pushPane(panes, depthPlane, vCenter, uCenter, spanW, spanH, Math.PI / 2, 0xa8cee0);
  } else {
    pushPane(panes, uCenter, vCenter, depthPlane, spanW, spanH, 0, 0xa8cee0);
  }
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const g = grid(W, H, D, VS);

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (arr, gx, gy, gz, wM, hM, yaw, tint) => {
    arr.push({ gx, gy, gz, size: [wM, hM], yaw, tint });
  };
  const pushCloth = (arr, gx, gy, gz, wM, hM, tint, yaw = 0, amp = 0.055) => {
    arr.push({ gx, gy, gz, size: [wM, hM], tint, yaw, pin: 'top', amplitude: amp });
  };

  // 1. Heavy Harbor Ashlar Foundation & Treasury Vault Base grounded to gy = 0
  g.box(A - 4, 0, C - 4, B + 4, GRADE - 3, D_WALL + 4, PAL.plinth);
  g.box(A - 3, GRADE - 2, C - 3, B + 3, GRADE, D_WALL + 3, PAL.stoneDark);
  // Exterior plinth trim strictly around perimeter
  g.box(A - 2, GRADE + 1, C - 2, B + 2, GRADE + 2, C - 1, PAL.trim);
  g.box(A - 2, GRADE + 1, D_WALL + 1, B + 2, GRADE + 2, D_WALL + 2, PAL.trim);
  g.box(A - 2, GRADE + 1, C - 2, A - 1, GRADE + 2, D_WALL + 2, PAL.trim);
  g.box(B + 1, GRADE + 1, C - 2, B + 2, GRADE + 2, D_WALL + 2, PAL.trim);

  // 2. Main 2-Story Classical Civic Masonry Shell (5-voxel thick walls)
  g.box(A, GRADE + 1, C, B, PLATE, D_WALL, PAL.stone);
  for (let y = GRADE + 12; y < PLATE; y += 16) {
    g.box(A, y, C, B, y + 1, D_WALL, PAL.stoneAlt);
  }
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, PLATE - 2, D_WALL - 5);

  // Carved classical belt-course stringcourse at Story 2 & corbelled dentil eave cornice at PLATE
  g.box(A - 3, FLOOR2 - 3, C - 3, B + 3, FLOOR2, C - 1, PAL.trim);
  g.box(A - 3, FLOOR2 - 3, D_WALL + 1, B + 3, FLOOR2, D_WALL + 3, PAL.trim);
  g.box(A - 3, FLOOR2 - 3, C - 3, A - 1, FLOOR2, D_WALL + 3, PAL.trim);
  g.box(B + 1, FLOOR2 - 3, C - 3, B + 3, FLOOR2, D_WALL + 3, PAL.trim);

  g.box(A - 4, PLATE - 3, C - 4, B + 4, PLATE + 1, D_WALL + 4, PAL.trim);
  g.clearBox(A + 5, PLATE - 3, C + 5, B - 5, PLATE - 2, D_WALL - 5);
  for (let x = A - 2; x <= B + 2; x += 6) {
    g.box(x, PLATE - 6, C - 4, x + 2, PLATE - 4, C - 1, PAL.stoneDark);
    g.box(x, PLATE - 6, D_WALL + 1, x + 2, PLATE - 4, D_WALL + 4, PAL.stoneDark);
  }
  for (let z = C - 2; z <= D_WALL + 2; z += 6) {
    g.box(A - 4, PLATE - 6, z, A - 1, PLATE - 4, z + 2, PAL.stoneDark);
    g.box(B + 1, PLATE - 6, z, B + 4, PLATE - 4, z + 2, PAL.stoneDark);
  }

  // 3. Walkable Interior Story 1: Deed Registry Public Hall & Proclamation Notice Gallery
  for (let x = A + 5; x <= B - 5; x += 12) {
    for (let z = C + 5; z <= D_WALL - 5; z += 12) {
      const col = ((Math.floor(x / 12) + Math.floor(z / 12)) % 2 === 0) ? PAL.floorStone : PAL.floorSlate;
      g.box(x, GRADE, z, Math.min(B - 5, x + 11), GRADE, Math.min(D_WALL - 5, z + 11), col);
    }
  }
  // 4 interior marble civic columns grounded to gy = 0
  for (const [cx, cz] of [[66, 54], [134, 54], [66, 98], [134, 98]]) {
    g.box(cx - 3, 0, cz - 3, cx + 3, GRADE + 3, cz + 3, PAL.plinth);
    g.box(cx - 2, GRADE + 4, cz - 2, cx + 2, PLATE - 2, cz + 2, PAL.trim);
    g.box(cx - 3, FLOOR2 - 4, cz - 3, cx + 3, FLOOR2 - 2, cz + 3, PAL.gold, 'forged_metal');
  }
  // West Wing: Oak & Brass Deed Registration Counters
  g.box(32, GRADE + 1, 56, 40, GRADE + 14, 100, PAL.timber);
  g.box(31, GRADE + 15, 55, 41, GRADE + 16, 101, PAL.trim);
  for (const cz of [62, 78, 94]) {
    g.box(39, GRADE + 17, cz - 1, 40, GRADE + 22, cz + 1, PAL.bronze, 'forged_metal');
  }
  // West Wall: Carved Deed Proclamation Notice Boards
  g.box(A + 6, GRADE + 10, 56, A + 8, GRADE + 32, 104, PAL.timber);
  g.box(A + 8, GRADE + 13, 60, A + 9, GRADE + 29, 76, PAL.trim);
  g.box(A + 8, GRADE + 13, 84, A + 9, GRADE + 29, 100, PAL.trim);
  g.box(A + 9, GRADE + 15, 67, A + 9, GRADE + 17, 69, PAL.waxRed);
  g.box(A + 9, GRADE + 15, 91, A + 9, GRADE + 17, 93, PAL.waxRed);

  // 4. Walkable Interior Story 2 & Solid-Cribbed Even-Aligned Grand Oak Staircase (1F -> 2F)
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2, D_WALL - 5, PAL.parquet);

  // East-bay staircase flush against inner east wall (x = 162..177, width = 16, even-aligned)
  // GRADE=14 -> FLOOR2=62 (deltaY = 48 = 24 steps * rise 2, run 3 => 72 cells along Z: z = 40..111)
  const stairX0 = B - 20; // 162
  const stairX1 = B - 5; // 177
  const stairStartZ = 40; // north bottom landing z = 27..39 (13 cells deep)
  const stepRise = 2;
  const stepRun = 3;
  const numSteps = (FLOOR2 - GRADE) / stepRise; // 24
  const stairEndZ = stairStartZ + numSteps * stepRun - 1; // 111 (south top landing z = 112..125, 14 cells deep)

  // Cut full stairwell opening through 2F slab & clear shaft + landings BEFORE building stairs
  g.clearBox(stairX0, FLOOR2 - 2, stairStartZ, stairX1, PLATE - 3, stairEndZ);
  g.clearBox(stairX0 - 12, GRADE + 1, C + 5, stairX1, FLOOR2 - 3, stairStartZ - 1);
  g.clearBox(stairX0 - 12, FLOOR2 + 1, stairEndZ + 1, stairX1, PLATE - 3, D_WALL - 5);

  for (let i = 0; i < numSteps; i++) {
    const ty = GRADE + (i + 1) * stepRise;
    const sz0 = stairStartZ + i * stepRun;
    const sz1 = sz0 + stepRun - 1;
    // Solid ashlar cribbing underneath each tread down to base floor
    g.box(stairX0, GRADE + 1, sz0, stairX1, ty - 1, sz1, PAL.stoneDark);
    // Grand oak tread with dark timber nosing
    g.box(stairX0, ty, sz0, stairX1, ty, sz1, PAL.parquet);
    g.box(stairX0, ty, sz0, stairX1, ty, sz0, PAL.timber);
    // Guarantee >= 48 voxels clear headroom directly above every tread
    g.clearBox(stairX0, ty + 1, sz0, stairX1, Math.min(PLATE - 3, ty + 50), sz1);
  }

  // 2F stairwell safety balustrade strictly OUTSIDE tread width (west edge x = 161, north edge z = 39)
  g.box(stairX0 - 1, FLOOR2 + 1, stairStartZ - 1, stairX0 - 1, FLOOR2 + 2, stairEndZ, PAL.timber);
  g.box(stairX0 - 1, FLOOR2 + 9, stairStartZ - 1, stairX0 - 1, FLOOR2 + 10, stairEndZ, PAL.timber);
  for (let z = stairStartZ; z <= stairEndZ; z += 8) {
    g.box(stairX0 - 1, FLOOR2 + 3, z, stairX0 - 1, FLOOR2 + 8, z + 1, PAL.bronze, 'forged_metal');
  }
  g.box(stairX0 - 1, FLOOR2 + 1, stairStartZ - 1, stairX1, FLOOR2 + 2, stairStartZ - 1, PAL.timber);
  g.box(stairX0 - 1, FLOOR2 + 9, stairStartZ - 1, stairX1, FLOOR2 + 10, stairStartZ - 1, PAL.timber);

  // Story 2 West Wing: Tall Deed-Scroll Archive Shelving Bays
  for (const sz of [50, 74, 98]) {
    g.box(28, FLOOR2 + 1, sz, 56, FLOOR2 + 34, sz + 4, PAL.timber);
    for (let sy = FLOOR2 + 6; sy <= FLOOR2 + 30; sy += 8) {
      g.box(29, sy, sz + 1, 55, sy + 3, sz + 3, PAL.trim);
    }
  }
  // Story 2 East Wing: Harbor Treasurer's Grand Desk & Iron Deed Vault Chest (clear of stairwell & top landing)
  g.box(142, FLOOR2 + 1, 66, 156, FLOOR2 + 13, 94, PAL.timber);
  g.box(141, FLOOR2 + 14, 65, 157, FLOOR2 + 15, 95, PAL.gold, 'forged_metal');
  g.box(142, FLOOR2 + 1, 44, 154, FLOOR2 + 14, 56, PAL.iron, 'forged_metal');
  g.box(141, FLOOR2 + 6, 47, 142, FLOOR2 + 10, 53, PAL.gold, 'forged_metal');

  // 5. Front Facade (D_WALL = 130): Colonnaded Arched Portico, Anchor & Wax-Seal Pediment, Proclamation Balcony
  const frontW = wallFrame(g, 'front', D_WALL);
  const rearW = wallFrame(g, 'rear', C);
  const leftW = wallFrame(g, 'left', A);
  const rightW = wallFrame(g, 'right', B);

  for (const px of [24, 56, 82, 118, 144, 176]) {
    g.box(px - 3, 0, D_WALL + 1, px + 3, GRADE, D_WALL + 5, PAL.plinth);
    steppedPier(frontW, { center: px, base: GRADE + 1, spring: FLOOR2 - 3, half: 3, stone: PAL.stone, trim: PAL.trim });
    steppedPier(frontW, { center: px, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: PAL.stone, trim: PAL.trim });
    buildGateLantern(frontW, px, 52, 6);
    buildGateLantern(frontW, px, 112, 6);
  }

  // Front Grand Arched Entrance Doorway (x = 88..112, y = 15..54)
  g.clearBox(88, GRADE + 1, D_WALL - 6, 112, 54, D_WALL + 4);
  archRing(frontW, {
    center: MID,
    spring: 42,
    radius: 12,
    thickness: 4,
    depth: 5,
    stone: PAL.trim,
    joint: PAL.stoneDark,
    key: PAL.gold,
  });

  // Projecting Classical Colonnaded Portico grounded to gy = 0
  g.box(68, 0, D_WALL + 1, 132, GRADE, D_WALL + 15, PAL.plinth);
  g.box(70, GRADE - 2, D_WALL + 1, 130, GRADE, D_WALL + 13, PAL.trim);
  g.box(78, 0, D_WALL + 15, 122, GRADE - 3, D_WALL + 19, PAL.plinth);
  g.box(80, GRADE - 4, D_WALL + 15, 120, GRADE - 2, D_WALL + 18, PAL.trim);
  for (const cx of [72, 88, 112, 128]) {
    g.box(cx - 3, 0, D_WALL + 9, cx + 3, GRADE + 4, D_WALL + 14, PAL.trim);
    g.box(cx - 2, GRADE + 5, D_WALL + 10, cx + 2, FLOOR2 - 3, D_WALL + 13, PAL.stone);
    g.box(cx - 3, FLOOR2 - 5, D_WALL + 9, cx + 3, FLOOR2 - 2, D_WALL + 14, PAL.trim);
  }

  // Story 2 Proclamation Balcony above portico
  g.box(68, FLOOR2 - 2, D_WALL + 1, 132, FLOOR2 + 1, D_WALL + 15, PAL.trim);
  g.box(68, FLOOR2 + 12, D_WALL + 13, 132, FLOOR2 + 14, D_WALL + 15, PAL.trim);
  for (let bx = 70; bx <= 130; bx += 5) {
    g.box(bx, FLOOR2 + 2, D_WALL + 13, bx + 1, FLOOR2 + 11, D_WALL + 14, PAL.stone);
  }
  for (const cx of [72, 128]) {
    g.box(cx - 2, FLOOR2 + 2, D_WALL + 10, cx + 2, PLATE - 3, D_WALL + 13, PAL.stone);
    g.box(cx - 3, PLATE - 5, D_WALL + 9, cx + 3, PLATE - 2, D_WALL + 14, PAL.trim);
  }

  // Upper Portico Entablature & Triangular Pediment with Crimson Wax-Seal & Gilt Anchor Relief
  g.box(66, PLATE - 2, D_WALL + 1, 134, PLATE + 3, D_WALL + 15, PAL.trim);
  for (let dy = 0; dy <= 24; dy++) {
    const halfSpan = Math.max(2, Math.round(35 * (1 - dy / 24)));
    g.box(MID - halfSpan, PLATE + 4 + dy, D_WALL + 2, MID + halfSpan, PLATE + 4 + dy, D_WALL + 13, PAL.stone);
    g.box(MID - halfSpan - 2, PLATE + 4 + dy, D_WALL + 12, MID - halfSpan + 1, PLATE + 5 + dy, D_WALL + 16, PAL.trim);
    g.box(MID + halfSpan - 1, PLATE + 4 + dy, D_WALL + 12, MID + halfSpan + 2, PLATE + 5 + dy, D_WALL + 16, PAL.trim);
  }
  for (let dx = -7; dx <= 7; dx++) {
    for (let dy = -7; dy <= 7; dy++) {
      if (dx * dx + dy * dy <= 49) {
        g.set(MID + dx, PLATE + 14 + dy, D_WALL + 14, PAL.waxRed(MID + dx, PLATE + 14 + dy, D_WALL + 14));
      }
    }
  }
  g.box(MID - 1, PLATE + 8, D_WALL + 15, MID + 1, PLATE + 20, D_WALL + 15, PAL.gold, 'forged_metal');
  g.box(MID - 5, PLATE + 17, D_WALL + 15, MID + 5, PLATE + 18, D_WALL + 15, PAL.gold, 'forged_metal');
  g.box(MID - 5, PLATE + 9, D_WALL + 15, MID + 5, PLATE + 10, D_WALL + 15, PAL.gold, 'forged_metal');
  g.box(MID - 6, PLATE + 10, D_WALL + 15, MID - 4, PLATE + 12, D_WALL + 15, PAL.gold, 'forged_metal');
  g.box(MID + 4, PLATE + 10, D_WALL + 15, MID + 6, PLATE + 12, D_WALL + 15, PAL.gold, 'forged_metal');

  // Front Flanking 1F & 2F Classical Arched Windows
  for (const [u0, u1] of [[30, 50], [60, 76], [124, 140], [150, 170]]) {
    carveCivicArchWindow(g, 'front', D_WALL, u0, u1, 22, 52, rawPanes, pushPane, false);
    carveCivicArchWindow(g, 'front', D_WALL, u0, u1, 72, 112, rawPanes, pushPane, false);
  }
  carveCivicArchWindow(g, 'front', D_WALL, 88, 112, 70, 112, rawPanes, pushPane, false);

  const frontBanners = [
    [56, 98, D_WALL + 9, 0.82, 1.95, 0x243f66],
    [72, 100, D_WALL + 16, 0.86, 2.05, 0x9e2b34],
    [128, 100, D_WALL + 16, 0.86, 2.05, 0x9e2b34],
    [144, 98, D_WALL + 9, 0.82, 1.95, 0x243f66],
  ];
  for (const [tx, ty, tz, tw, th, tcol] of frontBanners) {
    frontW(tx - 4, ty + 13, 2, tx + 4, ty + 14, tz - D_WALL, PAL.gold, 'forged_metal');
    pushCloth(rawCloths, tx, ty, tz, tw, th, tcol, 0, 0.06);
  }

  // 6. Rear Facade (C = 22): Deed-Vault Escort Door, Iron-Barred Archive Windows, Stepped Piers & Downspouts
  for (const px of [24, 56, 82, 118, 144, 176]) {
    g.box(px - 3, 0, C - 5, px + 3, GRADE, C - 1, PAL.plinth);
    steppedPier(rearW, { center: px, base: GRADE + 1, spring: FLOOR2 - 3, half: 3, stone: PAL.stone, trim: PAL.trim });
    steppedPier(rearW, { center: px, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: PAL.stone, trim: PAL.trim });
    if (px === 24 || px === 82 || px === 118 || px === 176) {
      rearW(px + 3, GRADE + 1, 2, px + 4, PLATE, 4, PAL.copperBlue, 'forged_metal');
      rearW(px + 2, GRADE + 1, 2, px + 5, GRADE + 3, 6, PAL.copperBlue, 'forged_metal');
    }
    buildGateLantern(rearW, px, 112, 6);
  }
  g.clearBox(88, GRADE + 1, C - 4, 112, 52, C + 6);
  archRing(rearW, {
    center: MID,
    spring: 40,
    radius: 12,
    thickness: 4,
    depth: 5,
    stone: PAL.stoneDark,
    joint: PAL.plinth,
    key: PAL.iron,
  });
  g.box(82, 0, C - 9, 118, GRADE, C - 1, PAL.plinth);
  g.box(84, GRADE - 1, C - 7, 116, GRADE, C - 1, PAL.trim);

  for (const [u0, u1] of [[30, 50], [60, 76], [124, 140], [150, 170]]) {
    carveCivicArchWindow(g, 'rear', C, u0, u1, 22, 52, rawPanes, pushPane, true);
    carveCivicArchWindow(g, 'rear', C, u0, u1, 72, 112, rawPanes, pushPane, true);
  }
  carveCivicArchWindow(g, 'rear', C, 88, 112, 72, 112, rawPanes, pushPane, true);
  for (const [tx, tcol] of [[82, 0x243f66], [118, 0xdcb04c]]) {
    rearW(tx - 4, 108, 2, tx + 4, 109, 9, PAL.gold, 'forged_metal');
    pushCloth(rawCloths, tx, 95, C - 9, 0.78, 1.85, tcol, Math.PI, 0.055);
  }

  // 7. Left & Right Facades: Continuous Deep-Recessed Classical Arched Windows & Stepped Piers
  for (const [face, plane, wf] of [['left', A, leftW], ['right', B, rightW]]) {
    const sign = face === 'left' ? -1 : 1;
    for (const pz of [28, 60, 92, 124]) {
      const xA = Math.min(plane + sign, plane + sign * 5);
      const xB = Math.max(plane + sign, plane + sign * 5);
      g.box(xA, 0, pz - 3, xB, GRADE, pz + 3, PAL.plinth);
      steppedPier(wf, { center: pz, base: GRADE + 1, spring: FLOOR2 - 3, half: 3, stone: PAL.stone, trim: PAL.trim });
      steppedPier(wf, { center: pz, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: PAL.stone, trim: PAL.trim });
      buildGateLantern(wf, pz, 52, 6);
      buildGateLantern(wf, pz, 112, 6);
    }
    for (const [u0, u1] of [[34, 54], [66, 86], [98, 118]]) {
      const eastStairBacked = face === 'right';
      carveCivicArchWindow(g, face, plane, u0, u1, 22, 52, rawPanes, pushPane, false, eastStairBacked);
      carveCivicArchWindow(g, face, plane, u0, u1, 72, 112, rawPanes, pushPane, false, false);
    }
  }

  // 8. Blue-Copper Hipped Civic Roof + Skylight Dormers + Harbor Cupola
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
    const col = (y % 5 === 0) ? PAL.copperLight : PAL.copperBlue;
    g.box(x0, y, z0, x1, y, z1, col, 'forged_metal');
    if (rx > 4 && rz > 4 && y < PLATE + 46) {
      g.clearBox(x0 + 3, y, z0 + 3, x1 - 3, y, z1 - 3);
    }
  }
  g.box(MID - 32, PLATE + 49, ZMID - 2, MID + 32, PLATE + 51, ZMID + 2, PAL.gold, 'forged_metal');

  for (const dx of [46, 154]) {
    buildCopperDormer(g, 'front', D_WALL - 8, dx, PLATE + 8, rawPanes, pushPane);
    buildCopperDormer(g, 'rear', C + 8, dx, PLATE + 8, rawPanes, pushPane);
  }
  buildCopperDormer(g, 'left', A + 8, ZMID, PLATE + 8, rawPanes, pushPane);
  buildCopperDormer(g, 'right', B - 8, ZMID, PLATE + 8, rawPanes, pushPane);

  const cBase = PLATE + 48;
  g.box(MID - 10, cBase, ZMID - 10, MID + 10, cBase + 3, ZMID + 10, PAL.trim);
  for (const [dx, dz] of [[-8, -8], [8, -8], [-8, 8], [8, 8]]) {
    g.box(MID + dx - 1, cBase + 4, ZMID + dz - 1, MID + dx + 1, cBase + 14, ZMID + dz + 1, PAL.trim);
  }
  g.box(MID - 2, cBase + 6, ZMID - 2, MID + 2, cBase + 11, ZMID + 2, PAL.lamp, 'emissive_lamp');
  for (let dy = 0; dy <= 10; dy++) {
    const r = Math.max(1, Math.round(11 * (1 - dy / 10)));
    g.box(MID - r, cBase + 14 + dy, ZMID - r, MID + r, cBase + 14 + dy, ZMID + r, dy % 3 === 0 ? PAL.copperLight : PAL.copperBlue, 'forged_metal');
  }
  g.box(MID - 1, cBase + 25, ZMID - 1, MID + 1, cBase + 32, ZMID + 1, PAL.gold, 'forged_metal');

  // Re-assert clear portals & stair landings before prune
  g.clearBox(88, GRADE + 1, D_WALL - 6, 112, 54, D_WALL + 4);
  g.clearBox(88, GRADE + 1, C - 4, 112, 52, C + 6);
  g.clearBox(stairX0 - 12, GRADE + 1, C + 5, stairX1, FLOOR2 - 3, stairStartZ - 1);
  g.clearBox(stairX0 - 12, FLOOR2 + 1, stairEndZ + 1, stairX1, PLATE - 3, D_WALL - 5);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupiedBounds(g);
  const lx = (gx) => +((gx - occ.cx) * VS).toFixed(4);
  const ly = (gy) => +((gy - occ.minY) * VS).toFixed(4);
  const lz = (gz) => +((gz - occ.cz) * VS).toFixed(4);

  const floor1Y = ly(GRADE + 1);
  const floor2Y = ly(FLOOR2 + 1);

  const glassPanes = rawPanes.map((p) => ({
    position: [lx(p.gx), ly(p.gy), lz(p.gz)],
    size: p.size,
    rotation: [0, p.yaw || 0, 0],
    tint: p.tint,
  }));

  const clothParts = rawCloths.map((cl, idx) => ({
    position: [lx(cl.gx), ly(cl.gy), lz(cl.gz)],
    size: cl.size,
    rotation: [0, cl.yaw || 0, 0],
    tint: cl.tint,
    pin: cl.pin,
    amplitude: cl.amplitude,
    phase: +(idx * 0.72).toFixed(2),
  }));

  const interiorMeta = {
    interiorMode: 'procedural',
    floors: [floor1Y, floor2Y],
    rooms: [
      {
        id: 'ground_deed_registry_public_hall',
        name: 'Ground Deed Registry Public Hall',
        floor: 0,
        floorY: floor1Y,
        bounds: {
          min: [lx(A + 5), floor1Y, lz(C + 5)],
          max: [lx(B - 5), ly(FLOOR2 - 2), lz(D_WALL - 5)],
        },
      },
      {
        id: 'second_deed_archive_harbor_treasury',
        name: 'Second Deed Archive and Harbor Treasury',
        floor: 1,
        floorY: floor2Y,
        bounds: {
          min: [lx(A + 5), floor2Y, lz(C + 5)],
          max: [lx(B - 5), ly(PLATE - 2), lz(D_WALL - 5)],
        },
      },
    ],
    portals: [
      {
        id: 'front_portico_portal',
        position: [lx(MID), floor1Y, lz(D_WALL)],
        width: +(24 * VS).toFixed(4),
        height: +(40 * VS).toFixed(4),
        normal: [0, 0, 1],
      },
      {
        id: 'rear_deed_vault_portal',
        position: [lx(MID), floor1Y, lz(C)],
        width: +(24 * VS).toFixed(4),
        height: +(38 * VS).toFixed(4),
        normal: [0, 0, -1],
      },
    ],
    stairs: [
      {
        id: 'east_bay_grand_oak_stair',
        fromFloor: 0,
        toFloor: 1,
        start: [lx((stairX0 + stairX1) * 0.5), floor1Y, lz(stairStartZ)],
        end: [lx((stairX0 + stairX1) * 0.5), floor2Y, lz(stairEndZ)],
        width: +(16 * VS).toFixed(4),
      },
    ],
  };

  const facadePlan = {
    style: 'freeport_classical_land_chancery',
    frontAxis: '+z',
    stories: 2,
    features: [
      'colonnaded_arched_portico',
      'wax_seal_and_anchor_pediment',
      'proclamation_balcony',
      'blue_copper_hipped_roof',
      'maritime_lantern_cupola',
      'iron_barred_archive_windows',
    ],
  };

  return finish(entryId, g, ctx, {
    interiorMeta,
    facadePlan,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.25,12.375,8.625],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.544,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.182,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.544,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.182,"z":0,"hx":2.343,"hz":3.2125,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.363,"z":-1.4877,"hx":2.162,"hz":1.7248,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.363,"z":1.7447,"hx":2.162,"hz":1.4678,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.182,"z":0,"hx":2.343,"hz":3.2125,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.363,"z":0,"hx":2.162,"hz":3.2125,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.7762,0,-1.4877],[1.0658,0,-1.4877]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.363,0,-0.4528],[2.363,0,0.864]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.7762,4.2,0],[1.0658,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.182,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.363,0,-1.4877]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.363,0,1.7447]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.182,4.2,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.363,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.544,"z":0,"hx":1.981,"hz":3.2125,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.001,"z":-1.7447,"hx":2.524,"hz":1.4678,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.001,"z":1.4877,"hx":2.524,"hz":1.7248,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.544,"z":0,"hx":1.981,"hz":3.2125,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.001,"z":0,"hx":2.524,"hz":3.2125,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.3554,0,-1.7447],[0.4866,0,-1.7447]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.001,0,-0.864],[2.001,0,0.4528]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-1.3554,4.2,0],[0.4866,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.544,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.001,0,-1.7447]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.001,0,1.4877]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.544,4.2,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.001,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const entryId = "c9_fpt_freeport_land_chancery";
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.9375,"z":5.0313},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.9375,"z":4.1313},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.9375,"z":5.0313},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1747,"y":0.9375,"z":0.1078},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1747,"y":0.9375,"z":-0.6422},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1747,"y":0.9375,"z":0.1078},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.1747,"y":0.9375,"z":1.1353},"yaw":3.1416},"contactLocal":{"position":{"x":1.1747,"y":0.9375,"z":0.3853},"yaw":3.1416},"exitLocal":{"position":{"x":1.1747,"y":0.9375,"z":1.1353},"yaw":6.2832}},{"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":0.8391,"y":1.7875,"z":0.0578},"yaw":3.1416},"contactLocal":{"position":{"x":0.8391,"y":1.7875,"z":-0.6422},"yaw":3.1416},"exitLocal":{"position":{"x":0.8391,"y":1.7875,"z":0.0578},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":2.3375,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":2.3375,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":2.3375,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.9375,4.1313]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1747,0.9375,-0.6422],"domain":"scribing"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.1747,0.9375,0.3853]},{"id":"ledger_lectern_text","kind":"text","socket":"sock_ledger_lectern_text","at":[0.8391,1.7875,-0.6422]},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,2.3375,0]}]});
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
