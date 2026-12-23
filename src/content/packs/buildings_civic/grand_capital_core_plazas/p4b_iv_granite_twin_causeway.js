import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_cap_iv_granite_twin_causeway';

const VS = 1 / 16;
const GX = 196;
const GY = 166;
const GZ = 140;

const GRADE = 14;
const PLAN_A = 18;
const PLAN_B = 178;
const PLAN_C = 18;
const PLAN_D = 122;
const PLAN_MID = 98;

const WEST_X0 = PLAN_A; // 18
const WEST_X1 = 64;
const EAST_X0 = 132;
const EAST_X1 = PLAN_B; // 178
const BRIDGE_Z0 = 30;
const BRIDGE_Z1 = 110;

const FLOOR2 = 60; // GRADE(14) + 23 steps * 2 = 60
const PLATE = 112;
const TOWER_TOP = 138;

const PAL = Object.freeze({
  plinth: paint('ashlar', 0x3a3d45), // rough_stone
  plinthAlt: paint('ashlar', 0x2f323a), // rough_stone
  granite: paint('ashlar', 0x646972), // dressed_stone
  graniteAlt: paint('ashlar', 0x555a63), // dressed_stone
  graniteLight: paint('ashlar', 0x888d96), // dressed_stone
  trim: paint('ashlar', 0xa8acb4), // dressed_stone
  basalt: paint('ashlar', 0x454952), // rough_stone
  roadCobble: paint('ashlar', 0x585c64), // flagstone (dry under-bridge caravan roadbed, zero fake water)
  roadAlt: paint('ashlar', 0x4c5058), // flagstone
  floor2: paint('ashlar', 0x70757e), // flagstone
  timber: paint('timber', 0x4b3322), // timber_beam
  plank: paint('timber', 0x6b4a31), // timber_plank
  copper: paint('metal', 0x4a7d6d), // forged_metal
  copperDark: paint('metal', 0x355c50), // forged_metal
  bronze: paint('metal', 0xb87d3b), // brass
  iron: paint('metal', 0x2b3038), // forged_metal
  ironLight: paint('metal', 0x424954), // forged_metal
  flame: 0xff942e, // emissive_lamp
  flameCore: 0xffda6b, // emissive_lamp
  lantern: 0xffbe55, // emissive_lamp
});

function box(g, x0, y0, z0, x1, y1, z1, color, key = 'dressed_stone') {
  const ix0 = Math.max(0, Math.min(x0, x1) | 0);
  const ix1 = Math.min(GX - 1, Math.max(x0, x1) | 0);
  const iy0 = Math.max(0, Math.min(y0, y1) | 0);
  const iy1 = Math.min(GY - 1, Math.max(y0, y1) | 0);
  const iz0 = Math.max(0, Math.min(z0, z1) | 0);
  const iz1 = Math.min(GZ - 1, Math.max(z0, z1) | 0);
  g.box(ix0, iy0, iz0, ix1, iy1, iz1, color, key);
}

function stampBastionButtressZ(g, cx, zWall, dirZ, yTop) {
  const z1 = zWall + dirZ;
  const z2 = zWall + dirZ * 2;
  const z3 = zWall + dirZ * 3;
  const z4 = zWall + dirZ * 4;
  box(g, cx - 4, 0, Math.min(z1, z4), cx + 4, GRADE + 12, Math.max(z1, z4), PAL.plinth, 'rough_stone');
  box(g, cx - 4, GRADE + 13, Math.min(z1, z4), cx + 4, GRADE + 14, Math.max(z1, z4), PAL.trim, 'dressed_stone');
  box(g, cx - 3, GRADE + 15, Math.min(z1, z3), cx + 3, FLOOR2 - 2, Math.max(z1, z3), PAL.graniteLight, 'dressed_stone');
  box(g, cx - 4, FLOOR2 - 1, Math.min(z1, z4), cx + 4, FLOOR2 + 1, Math.max(z1, z4), PAL.bronze, 'forged_metal');
  box(g, cx - 3, FLOOR2 + 2, Math.min(z1, z2), cx + 3, yTop - 3, Math.max(z1, z2), PAL.graniteLight, 'dressed_stone');
  box(g, cx - 4, yTop - 2, Math.min(z1, z3), cx + 4, yTop, Math.max(z1, z3), PAL.trim, 'dressed_stone');
}

function stampBastionButtressX(g, xWall, cz, dirX, yTop) {
  const x1 = xWall + dirX;
  const x2 = xWall + dirX * 2;
  const x3 = xWall + dirX * 3;
  const x4 = xWall + dirX * 4;
  box(g, Math.min(x1, x4), 0, cz - 4, Math.max(x1, x4), GRADE + 12, cz + 4, PAL.plinth, 'rough_stone');
  box(g, Math.min(x1, x4), GRADE + 13, cz - 4, Math.max(x1, x4), GRADE + 14, cz + 4, PAL.trim, 'dressed_stone');
  box(g, Math.min(x1, x3), GRADE + 15, cz - 3, Math.max(x1, x3), FLOOR2 - 2, cz + 3, PAL.graniteLight, 'dressed_stone');
  box(g, Math.min(x1, x4), FLOOR2 - 1, cz - 4, Math.max(x1, x4), FLOOR2 + 1, cz + 4, PAL.bronze, 'forged_metal');
  box(g, Math.min(x1, x2), FLOOR2 + 2, cz - 3, Math.max(x1, x2), yTop - 3, cz + 3, PAL.graniteLight, 'dressed_stone');
  box(g, Math.min(x1, x3), yTop - 2, cz - 4, Math.max(x1, x3), yTop, cz + 4, PAL.trim, 'dressed_stone');
}

function stampCopperHoodZ(g, cx, yBase, zWall, dirZ, halfSpan, proj) {
  const z1 = zWall + dirZ;
  const zMid = zWall + dirZ * Math.max(1, Math.floor(proj * 0.5));
  const zTip = zWall + dirZ * proj;
  for (const s of [-1, 1]) {
    const bx = cx + s * Math.max(2, halfSpan - 1);
    box(g, bx - 1, yBase - 2, Math.min(z1, zMid), bx + 1, yBase - 1, Math.max(z1, zMid), PAL.iron, 'forged_metal');
  }
  box(g, cx - halfSpan - 1, yBase, Math.min(z1, zMid), cx + halfSpan + 1, yBase + 2, Math.max(z1, zMid), PAL.copper, 'forged_metal');
  box(g, cx - halfSpan - 1, yBase, Math.min(zMid, zTip), cx + halfSpan + 1, yBase + 1, Math.max(zMid, zTip), PAL.copperDark, 'forged_metal');
}

function stampCopperHoodX(g, xWall, yBase, cz, dirX, halfSpan, proj) {
  const x1 = xWall + dirX;
  const xMid = xWall + dirX * Math.max(1, Math.floor(proj * 0.5));
  const xTip = xWall + dirX * proj;
  for (const s of [-1, 1]) {
    const bz = cz + s * Math.max(2, halfSpan - 1);
    box(g, Math.min(x1, xMid), yBase - 2, bz - 1, Math.max(x1, xMid), yBase - 1, bz + 1, PAL.iron, 'forged_metal');
  }
  box(g, Math.min(x1, xMid), yBase, cz - halfSpan - 1, Math.max(x1, xMid), yBase + 2, cz + halfSpan + 1, PAL.copper, 'forged_metal');
  box(g, Math.min(xMid, xTip), yBase, cz - halfSpan - 1, Math.max(xMid, xTip), yBase + 1, cz + halfSpan + 1, PAL.copperDark, 'forged_metal');
}

function carveBastionWindowZ(g, {
  wx, wy, zWall, dirZ, halfW, height, hoodProj = 4, isFar = false, panes, tint = 0xcfe8f0,
}) {
  const zIn = dirZ > 0 ? zWall - 4 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 4;
  const zMullion = dirZ > 0 ? zWall - 2 : zWall + 2;
  const zFace2 = zWall + dirZ * 2;
  const zSillOut = zWall + dirZ * 3;

  g.clearBox(wx - halfW, wy, zIn, wx + halfW, wy + height - 1, zOut);
  box(g, wx - halfW - 1, wy + height, Math.min(zWall, zFace2), wx + halfW + 1, wy + height + 1, Math.max(zWall, zFace2), PAL.graniteLight, 'dressed_stone');
  box(g, wx - 1, wy + height, Math.min(zWall, zSillOut), wx + 1, wy + height + 2, Math.max(zWall, zSillOut), PAL.bronze, 'forged_metal');
  box(g, wx - halfW - 2, wy - 2, Math.min(zMullion, zSillOut), wx + halfW + 2, wy - 1, Math.max(zMullion, zSillOut), PAL.trim, 'dressed_stone');

  for (const s of [-1, 1]) {
    const jx0 = Math.min(wx + s * (halfW + 1), wx + s * (halfW + 2));
    const jx1 = Math.max(wx + s * (halfW + 1), wx + s * (halfW + 2));
    box(g, jx0, wy, Math.min(zWall, zFace2), jx1, wy + height, Math.max(zWall, zFace2), PAL.graniteLight, 'dressed_stone');
  }

  if (!isFar) {
    box(g, wx, wy, zMullion, wx, wy + height - 1, zMullion, PAL.bronze, 'forged_metal');
    const barY = wy + Math.floor(height * 0.55);
    box(g, wx - halfW, barY, zMullion, wx + halfW, barY, zMullion, PAL.bronze, 'forged_metal');
  }

  if (hoodProj > 0) {
    stampCopperHoodZ(g, wx, wy + height + 2, zWall, dirZ, halfW + 2, hoodProj);
  }

  if (panes) {
    panes.push({
      gx: wx + 0.5,
      gy: wy + height * 0.5,
      gz: zMullion + 0.5,
      rot: [0, 0, 0],
      size: [+((halfW * 2 + 0.4) * VS).toFixed(3), +((height - 0.4) * VS).toFixed(3)],
      tint,
    });
  }
}

function carveBastionWindowX(g, {
  xWall, wy, wz, dirX, halfD, height, hoodProj = 4, isFar = false, blindInterior = false, panes, tint = 0xcfe8f0,
}) {
  const depthClear = blindInterior ? 2 : 4;
  const xIn = dirX > 0 ? xWall - depthClear : xWall;
  const xOut = dirX > 0 ? xWall : xWall + depthClear;
  const xMullion = dirX > 0 ? xWall - 1 : xWall + 1;
  const xFace2 = xWall + dirX * 2;
  const xSillOut = xWall + dirX * 3;

  g.clearBox(xIn, wy, wz - halfD, xOut, wy + height - 1, wz + halfD);
  box(g, Math.min(xWall, xFace2), wy + height, wz - halfD - 1, Math.max(xWall, xFace2), wy + height + 1, wz + halfD + 1, PAL.graniteLight, 'dressed_stone');
  box(g, Math.min(xWall, xSillOut), wy + height, wz - 1, Math.max(xWall, xSillOut), wy + height + 2, wz + 1, PAL.bronze, 'forged_metal');
  box(g, Math.min(xMullion, xSillOut), wy - 2, wz - halfD - 2, Math.max(xMullion, xSillOut), wy - 1, wz + halfD + 2, PAL.trim, 'dressed_stone');

  for (const s of [-1, 1]) {
    const jz0 = Math.min(wz + s * (halfD + 1), wz + s * (halfD + 2));
    const jz1 = Math.max(wz + s * (halfD + 1), wz + s * (halfD + 2));
    box(g, Math.min(xWall, xFace2), wy, jz0, Math.max(xWall, xFace2), wy + height, jz1, PAL.graniteLight, 'dressed_stone');
  }

  if (!isFar) {
    box(g, xMullion, wy, wz, xMullion, wy + height - 1, wz, PAL.bronze, 'forged_metal');
    const barY = wy + Math.floor(height * 0.55);
    box(g, xMullion, barY, wz - halfD, xMullion, barY, wz + halfD, PAL.bronze, 'forged_metal');
  }

  if (hoodProj > 0) {
    stampCopperHoodX(g, xWall, wy + height + 2, wz, dirX, halfD + 2, hoodProj);
  }

  if (panes && !blindInterior) {
    panes.push({
      gx: xMullion + 0.5,
      gy: wy + height * 0.5,
      gz: wz + 0.5,
      rot: [0, 1.570796, 0],
      size: [+((halfD * 2 + 0.4) * VS).toFixed(3), +((height - 0.4) * VS).toFixed(3)],
      tint,
    });
  }
}

function stampIronLantern(g, lx, ly, lz, ax, az) {
  box(g, Math.min(lx, ax), ly + 3, Math.min(lz, az), Math.max(lx, ax), ly + 4, Math.max(lz, az), PAL.iron, 'forged_metal');
  box(g, lx - 1, ly + 2, lz - 1, lx + 1, ly + 2, lz + 1, PAL.bronze, 'forged_metal');
  box(g, lx - 1, ly, lz - 1, lx + 1, ly + 1, lz + 1, PAL.lantern, 'emissive_lamp');
  box(g, lx, ly - 1, lz, lx, ly - 1, lz, PAL.iron, 'forged_metal');
}

function stampTowerCrownAndBrazier(g, x0, x1, z0, z1, topY, isFar = false) {
  for (let x = x0 - 2; x <= x1 + 2; x += 6) {
    box(g, x, topY - 10, z0 - 3, x + 2, topY - 6, z0 - 1, PAL.trim, 'dressed_stone');
    box(g, x, topY - 10, z1 + 1, x + 2, topY - 6, z1 + 3, PAL.trim, 'dressed_stone');
  }
  for (let z = z0 - 2; z <= z1 + 2; z += 6) {
    box(g, x0 - 3, topY - 10, z, x0 - 1, topY - 6, z + 2, PAL.trim, 'dressed_stone');
    box(g, x1 + 1, topY - 10, z, x1 + 3, topY - 6, z + 2, PAL.trim, 'dressed_stone');
  }
  box(g, x0 - 3, topY - 5, z0 - 3, x1 + 3, topY - 2, z1 + 3, PAL.graniteLight, 'dressed_stone');
  box(g, x0 - 3, topY - 1, z0 - 3, x1 + 3, topY, z1 + 3, PAL.copper, 'forged_metal');
  g.clearBox(x0 + 3, topY - 1, z0 + 3, x1 - 3, topY + 12, z1 - 3);
  box(g, x0 + 3, topY - 2, z0 + 3, x1 - 3, topY - 2, z1 - 3, PAL.roadCobble, 'cobble');

  for (let x = x0 - 3; x <= x1 + 3; x += 9) {
    const mx1 = Math.min(x1 + 3, x + 5);
    box(g, x, topY + 1, z0 - 3, mx1, topY + 6, z0, PAL.graniteLight, 'dressed_stone');
    box(g, x, topY + 7, z0 - 3, mx1, topY + 8, z0, PAL.trim, 'dressed_stone');
    box(g, x, topY + 1, z1, mx1, topY + 6, z1 + 3, PAL.graniteLight, 'dressed_stone');
    box(g, x, topY + 7, z1, mx1, topY + 8, z1 + 3, PAL.trim, 'dressed_stone');
  }
  for (let z = z0 + 4; z <= z1 - 4; z += 10) {
    const mz1 = Math.min(z1 - 4, z + 5);
    box(g, x0 - 3, topY + 1, z, x0, topY + 6, mz1, PAL.graniteLight, 'dressed_stone');
    box(g, x0 - 3, topY + 7, z, x0, topY + 8, mz1, PAL.trim, 'dressed_stone');
    box(g, x1, topY + 1, z, x1 + 3, topY + 6, mz1, PAL.graniteLight, 'dressed_stone');
    box(g, x1, topY + 7, z, x1 + 3, topY + 8, mz1, PAL.trim, 'dressed_stone');
  }

  const cx = Math.round((x0 + x1) * 0.5);
  const cz = Math.round((z0 + z1) * 0.5);
  box(g, cx - 7, topY - 1, cz - 7, cx + 7, topY + 4, cz + 7, PAL.basalt, 'rough_stone');
  box(g, cx - 5, topY + 5, cz - 5, cx + 5, topY + 9, cz + 5, PAL.iron, 'forged_metal');
  box(g, cx - 6, topY + 10, cz - 6, cx + 6, topY + 12, cz + 6, PAL.bronze, 'forged_metal');
  if (!isFar) {
    for (const s of [-1, 1]) {
      box(g, cx + s * 6, topY + 10, cz - 6, cx + s * 6, topY + 15, cz - 5, PAL.iron, 'forged_metal');
      box(g, cx + s * 6, topY + 10, cz + 5, cx + s * 6, topY + 15, cz + 6, PAL.iron, 'forged_metal');
    }
  }
  box(g, cx - 4, topY + 12, cz - 4, cx + 4, topY + 15, cz + 4, PAL.flame, 'emissive_lamp');
  box(g, cx - 2, topY + 16, cz - 2, cx + 2, topY + 18, cz + 2, PAL.flameCore, 'emissive_lamp');
}

function measureOccupied(g) {
  let minX = g.dimX, maxX = -1;
  let minY = g.dimY, maxY = -1;
  let minZ = g.dimZ, maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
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

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const g = grid(GX, GY, GZ, VS);
  const isFar = (ctx.lodLevel ?? 0) >= 1;

  const a = PLAN_A;
  const b = PLAN_B;
  const c = PLAN_C;
  const d = PLAN_D;
  const mid = PLAN_MID;

  const panes = [];
  const clothRaw = [];

  // 1. Solid Grounded Granite Foundation Piers & Caravan Roadbed
  box(g, a - 4, 0, c - 4, b + 4, GRADE - 2, d + 4, PAL.plinth, 'rough_stone');
  box(g, a - 4, GRADE - 1, c - 4, b + 4, GRADE, d + 4, PAL.plinthAlt, 'rough_stone');
  box(g, WEST_X1, GRADE, c - 4, EAST_X0, GRADE, d + 4, PAL.roadCobble, 'cobble');
  box(g, mid - 16, GRADE, c - 4, mid + 16, GRADE, d + 4, PAL.roadAlt, 'cobble');

  // 2. Twin Battered Granite Bastion Towers (West: 18..64, East: 132..178; z = 18..122)
  for (const [tx0, tx1] of [[WEST_X0, WEST_X1], [EAST_X0, EAST_X1]]) {
    // Battered lower stone skirt (+1 cell flare)
    box(g, tx0 - 1, GRADE + 1, c - 1, tx1 + 1, GRADE + 14, d + 1, PAL.plinth, 'rough_stone');
    // Main bastion granite shaft with subtle horizontal coursing bands
    box(g, tx0, GRADE + 1, c, tx1, TOWER_TOP, d, PAL.granite, 'dressed_stone');
    for (let y = GRADE + 10; y < TOWER_TOP; y += 16) {
      box(g, tx0, y, c, tx1, y + 1, d, PAL.graniteAlt, 'dressed_stone');
    }
    // Hollow walkable 1F guardhouse (y = 15..57) and 2F bastion gallery room (y = 61..133)
    g.clearBox(tx0 + 5, GRADE + 1, c + 5, tx1 - 5, FLOOR2 - 3, d - 5);
    g.clearBox(tx0 + 5, FLOOR2 + 1, c + 5, tx1 - 5, TOWER_TOP - 4, d - 5);
    // 1F & 2F stone floor slabs
    box(g, tx0 + 5, GRADE, c + 5, tx1 - 5, GRADE, d - 5, PAL.roadCobble, 'cobble');
    box(g, tx0 + 5, FLOOR2 - 2, c + 5, tx1 - 5, FLOOR2, d - 5, PAL.floor2, 'dressed_stone');

    // Copper-riveted horizontal stringcourses & granite cornice bands around each bastion
    for (const bandY of [GRADE + 14, 38, FLOOR2 - 1, 88, PLATE - 2]) {
      const isCopper = bandY === FLOOR2 - 1 || bandY === PLATE - 2;
      const col = isCopper ? PAL.copper : PAL.trim;
      const mat = isCopper ? 'forged_metal' : 'dressed_stone';
      box(g, tx0 - 2, bandY, c - 2, tx1 + 2, bandY + 2, c - 1, col, mat);
      box(g, tx0 - 2, bandY, d + 1, tx1 + 2, bandY + 2, d + 2, col, mat);
      box(g, tx0 - 2, bandY, c - 2, tx0 - 1, bandY + 2, d + 2, col, mat);
      box(g, tx1 + 1, bandY, c - 2, tx1 + 2, bandY + 2, d + 2, col, mat);
    }

    // Stepped bastion corner & flank buttresses on front (+z) and rear (-z)
    for (const bx of [tx0 + 2, Math.round((tx0 + tx1) * 0.5), tx1 - 2]) {
      stampBastionButtressZ(g, bx, d, 1, TOWER_TOP - 10);
      stampBastionButtressZ(g, bx, c, -1, TOWER_TOP - 10);
    }

    // Summit machicolation corbels, crenellations & mountain beacon brazier
    stampTowerCrownAndBrazier(g, tx0, tx1, c, d, TOWER_TOP, isFar);
  }

  // Outer West (-x) and East (+x) bastion flank buttresses & multi-tier copper-framed windows
  for (const bz of [c + 2, 44, 70, 96, d - 2]) {
    stampBastionButtressX(g, a, bz, -1, TOWER_TOP - 10);
    stampBastionButtressX(g, b, bz, 1, TOWER_TOP - 10);
  }
  for (const wz of [33, 57, 83, 107]) {
    const stairBacked = wz === 57 || wz === 83;
    for (const wy of [GRADE + 18, FLOOR2 + 12, 96]) {
      const hWin = wy === 96 ? 14 : 18;
      const blind1F = wy === GRADE + 18 && stairBacked;
      carveBastionWindowX(g, {
        xWall: a, wy, wz, dirX: -1, halfD: 5, height: hWin, hoodProj: 4, isFar, blindInterior: blind1F, panes,
      });
      carveBastionWindowX(g, {
        xWall: b, wy, wz, dirX: 1, halfD: 5, height: hWin, hoodProj: 4, isFar, blindInterior: blind1F, panes,
      });
    }
  }

  // Bastion Front (+z) & Rear (-z) lookout windows + garrison war banners
  for (const [tx0, tx1] of [[WEST_X0, WEST_X1], [EAST_X0, EAST_X1]]) {
    const tcx = Math.round((tx0 + tx1) * 0.5);
    for (const wy of [GRADE + 18, FLOOR2 + 12, 96]) {
      const hWin = wy === 96 ? 14 : 18;
      carveBastionWindowZ(g, {
        wx: tcx - 10, wy, zWall: d, dirZ: 1, halfW: 5, height: hWin, hoodProj: 4, isFar, panes,
      });
      carveBastionWindowZ(g, {
        wx: tcx + 10, wy, zWall: d, dirZ: 1, halfW: 5, height: hWin, hoodProj: 4, isFar, panes,
      });
      carveBastionWindowZ(g, {
        wx: tcx - 10, wy, zWall: c, dirZ: -1, halfW: 5, height: hWin, hoodProj: 4, isFar, panes,
      });
      carveBastionWindowZ(g, {
        wx: tcx + 10, wy, zWall: c, dirZ: -1, halfW: 5, height: hWin, hoodProj: 4, isFar, panes,
      });
    }
    clothRaw.push({
      gx: tcx,
      gy: FLOOR2 + 24,
      gz: d + 4.4,
      rot: [0, 0, 0],
      size: [0.65, 1.55],
      tint: 0x8e2824,
      pin: 'top',
      amplitude: 0.055,
    });
    clothRaw.push({
      gx: tcx,
      gy: FLOOR2 + 24,
      gz: c - 4.4,
      rot: [0, Math.PI, 0],
      size: [0.65, 1.55],
      tint: 0x2f5f57,
      pin: 'top',
      amplitude: 0.055,
    });
  }

  // 3. Central Spanned Granite Causeway Arch & 2F Iron-Ribbed Glazed Skybridge Gallery (x = 64..132)
  box(g, WEST_X1 - 2, FLOOR2 - 14, BRIDGE_Z0, EAST_X0 + 2, PLATE, BRIDGE_Z1, PAL.granite, 'dressed_stone');
  // Carve walkable 2F skybridge gallery interior (connects West & East towers seamlessly!)
  g.clearBox(WEST_X1 - 5, FLOOR2 + 1, BRIDGE_Z0 + 5, EAST_X0 + 5, PLATE - 3, BRIDGE_Z1 - 5);
  // 2F skybridge stone deck
  box(g, WEST_X1 - 5, FLOOR2 - 2, BRIDGE_Z0 + 4, EAST_X0 + 5, FLOOR2, BRIDGE_Z1 - 4, PAL.floor2, 'dressed_stone');

  // Carve 1F Grand Through-Passage Caravan Archway (3.00m wide x 2.625m tall clear vault)
  const archHalfW = 24;
  const archSpring = GRADE + 28; // 42
  const archCrown = GRADE + 42; // 56 (cleanly below FLOOR2-2 = 58)
  g.clearBox(mid - archHalfW, GRADE + 1, BRIDGE_Z0 - 6, mid + archHalfW, archSpring, BRIDGE_Z1 + 6);
  for (let dx = -archHalfW; dx <= archHalfW; dx += 1) {
    const ry = archSpring + Math.round(Math.sqrt(Math.max(0, 14 * 14 - (dx * 14 / archHalfW) ** 2)));
    g.clearBox(mid + dx, archSpring, BRIDGE_Z0 - 6, mid + dx, Math.min(archCrown, ry), BRIDGE_Z1 + 6);
  }

  const bridgeFrontF = wallFrame(g, 'front', BRIDGE_Z1);
  const bridgeRearF = wallFrame(g, 'rear', BRIDGE_Z0);
  for (const bf of [bridgeFrontF, bridgeRearF]) {
    steppedPier(bf, {
      center: mid - archHalfW - 4,
      base: GRADE + 1,
      spring: archSpring,
      half: 3,
      stone: PAL.graniteLight,
      trim: PAL.trim,
    });
    steppedPier(bf, {
      center: mid + archHalfW + 4,
      base: GRADE + 1,
      spring: archSpring,
      half: 3,
      stone: PAL.graniteLight,
      trim: PAL.trim,
    });
    archRing(bf, {
      center: mid,
      spring: archSpring - 4,
      radius: 20,
      thickness: 4,
      depth: 5,
      stone: PAL.graniteLight,
      joint: PAL.basalt,
      key: PAL.bronze,
    });
    bf(WEST_X1 + 1, FLOOR2 - 4, 1, EAST_X0 - 1, FLOOR2 - 1, 3, PAL.trim, 'dressed_stone');
    bf(WEST_X1 + 1, PLATE - 3, 1, EAST_X0 - 1, PLATE, 3, PAL.copper, 'forged_metal');
    for (let ux = WEST_X1 + 5; ux <= EAST_X0 - 5; ux += 8) {
      bf(ux - 1, FLOOR2 - 8, 1, ux + 1, FLOOR2 - 5, 2, PAL.graniteLight, 'dressed_stone');
      bf(ux - 1, PLATE - 7, 1, ux + 1, PLATE - 4, 2, PAL.iron, 'forged_metal');
    }
  }

  // Retracted forged-iron portcullis teeth (strictly above y = archCrown = 56) & flanking wall lanterns
  for (const pz of [BRIDGE_Z1 - 2, BRIDGE_Z0 + 2]) {
    const dirZ = pz > 70 ? 1 : -1;
    box(g, mid - archHalfW + 2, archCrown, pz, mid + archHalfW - 2, archCrown + 1, pz + dirZ, PAL.iron, 'forged_metal');
    if (!isFar) {
      for (let px = mid - 20; px <= mid + 20; px += 5) {
        box(g, px, archCrown - 2, pz, px + 1, archCrown, pz + dirZ, PAL.iron, 'forged_metal');
      }
      stampIronLantern(g, mid - archHalfW - 7, GRADE + 30, pz + dirZ * 5, mid - archHalfW - 7, pz + dirZ);
      stampIronLantern(g, mid + archHalfW + 7, GRADE + 30, pz + dirZ * 5, mid + archHalfW + 7, pz + dirZ);
    }
  }

  // 2F Skybridge Iron-Ribbed Arched Lookout Windows (3 bays front + 3 bays rear)
  for (const wx of [78, 98, 118]) {
    carveBastionWindowZ(g, {
      wx, wy: FLOOR2 + 12, zWall: BRIDGE_Z1, dirZ: 1, halfW: 6, height: 22, hoodProj: 4, isFar, panes,
    });
    carveBastionWindowZ(g, {
      wx, wy: FLOOR2 + 12, zWall: BRIDGE_Z0, dirZ: -1, halfW: 6, height: 22, hoodProj: 4, isFar, panes,
    });
  }
  for (const rx of [68, 88, 108, 128]) {
    box(g, rx - 1, FLOOR2, BRIDGE_Z1 + 1, rx + 1, PLATE, BRIDGE_Z1 + 4, PAL.iron, 'forged_metal');
    box(g, rx - 1, FLOOR2, BRIDGE_Z0 - 4, rx + 1, PLATE, BRIDGE_Z0 - 1, PAL.iron, 'forged_metal');
    if (!isFar) {
      for (let step = 0; step < 12; step += 1) {
        const ty = PLATE + step;
        const txL = WEST_X1 + 2 + step;
        const txR = EAST_X0 - 2 - step;
        box(g, txL, ty, BRIDGE_Z1 + 2, txL + 1, ty + 1, BRIDGE_Z1 + 3, PAL.ironLight, 'forged_metal');
        box(g, txR - 1, ty, BRIDGE_Z1 + 2, txR, ty + 1, BRIDGE_Z1 + 3, PAL.ironLight, 'forged_metal');
        box(g, txL, ty, BRIDGE_Z0 - 3, txL + 1, ty + 1, BRIDGE_Z0 - 2, PAL.ironLight, 'forged_metal');
        box(g, txR - 1, ty, BRIDGE_Z0 - 3, txR, ty + 1, BRIDGE_Z0 - 2, PAL.ironLight, 'forged_metal');
      }
    }
  }

  // Pitched Riveted-Copper Roof over the 2F Skybridge Gallery
  const bcz = (BRIDGE_Z0 + BRIDGE_Z1) * 0.5;
  for (let z = BRIDGE_Z0 - 4; z <= BRIDGE_Z1 + 4; z += 1) {
    const v = Math.abs(z - bcz) / ((BRIDGE_Z1 - BRIDGE_Z0) * 0.5 + 4);
    const ry = PLATE + 1 + Math.round(16 * Math.max(0, 1 - v));
    box(g, WEST_X1 + 1, ry - 1, z, EAST_X0 - 1, ry, z, PAL.copper, 'forged_metal');
  }
  box(g, WEST_X1 + 1, PLATE + 17, Math.round(bcz) - 1, EAST_X0 - 1, PLATE + 19, Math.round(bcz) + 1, PAL.bronze, 'forged_metal');

  // 4. Wide Guardhouse Doorways & Twin Continuous Walkable Solid-Cribbed Bastion Staircases (1F -> 2F)
  // Wide doorways (20 cells wide x 43 cells tall) connecting central caravan arch to West & East guardhouses
  g.clearBox(WEST_X1 - 6, GRADE + 1, 60, WEST_X1 + 4, FLOOR2 - 3, 79);
  g.clearBox(EAST_X0 - 4, GRADE + 1, 60, EAST_X0 + 6, FLOOR2 - 3, 79);

  // GRADE=14 -> FLOOR2=60 (deltaY = 46 = 23 steps * rise 2, run 3 => 69 cells along Z)
  const stepRise = 2;
  const stepRun = 3;
  const numSteps = (FLOOR2 - GRADE) / stepRise; // 23
  const stairStartZ = 36; // north bottom landing z=23..35 (13 cells deep)
  const stairEndZ = stairStartZ + numSteps * stepRun - 1; // 104 (south top landing z=105..117, 13 cells deep)

  // West staircase flush against inner west wall (x=23..38, w=16)
  // East staircase flush against inner east wall (x=158..173, w=16)
  const stairSpecs = [
    { sx0: WEST_X0 + 5, sx1: WEST_X0 + 20, railX: WEST_X0 + 21 },
    { sx0: EAST_X1 - 20, sx1: EAST_X1 - 5, railX: EAST_X1 - 21 },
  ];

  for (const { sx0, sx1, railX } of stairSpecs) {
    // Cut stairwell opening through 2F slab & clear full shaft + north/south landings
    g.clearBox(sx0, FLOOR2 - 2, stairStartZ, sx1, PLATE - 2, stairEndZ);
    g.clearBox(sx0, GRADE + 1, c + 5, sx1, FLOOR2 - 3, stairStartZ - 1);
    g.clearBox(sx0, FLOOR2 + 1, stairEndZ + 1, sx1, PLATE - 2, d - 5);

    for (let i = 0; i < numSteps; i += 1) {
      const ty = GRADE + (i + 1) * stepRise;
      const sz0 = stairStartZ + i * stepRun;
      const sz1 = sz0 + stepRun - 1;
      // Solid stone cribbing underneath each tread down to base floor
      box(g, sx0, GRADE + 1, sz0, sx1, ty - 1, sz1, PAL.basalt, 'dressed_stone');
      // Timber tread surface with dark nosing
      box(g, sx0, ty, sz0, sx1, ty, sz1, PAL.plank, 'wood_planks');
      box(g, sx0, ty, sz0, sx1, ty, sz0, PAL.timber, 'timber');
      // Guarantee >= 44 voxels clear headroom directly above every tread
      g.clearBox(sx0, ty + 1, sz0, sx1, Math.min(PLATE - 2, ty + 46), sz1);
    }

    // 2F stairwell safety balustrade strictly OUTSIDE tread width (inner edge + north edge, leaving south exit 100% open)
    box(g, railX, FLOOR2 + 1, stairStartZ - 1, railX, FLOOR2 + 2, stairEndZ, PAL.iron, 'forged_metal');
    box(g, railX, FLOOR2 + 9, stairStartZ - 1, railX, FLOOR2 + 10, stairEndZ, PAL.iron, 'forged_metal');
    for (let z = stairStartZ; z <= stairEndZ; z += 8) {
      box(g, railX, FLOOR2 + 3, z, railX, FLOOR2 + 8, z + 1, PAL.bronze, 'forged_metal');
    }
    box(g, Math.min(sx0, railX), FLOOR2 + 1, stairStartZ - 1, Math.max(sx1, railX), FLOOR2 + 2, stairStartZ - 1, PAL.iron, 'forged_metal');
    box(g, Math.min(sx0, railX), FLOOR2 + 9, stairStartZ - 1, Math.max(sx1, railX), FLOOR2 + 10, stairStartZ - 1, PAL.iron, 'forged_metal');
  }

  // Final clearance guarantee on caravan passage, guardhouse doorways & 2F skybridge junctions
  g.clearBox(mid - archHalfW + 1, GRADE + 1, BRIDGE_Z0 - 6, mid + archHalfW - 1, archSpring, BRIDGE_Z1 + 6);
  g.clearBox(WEST_X1 - 6, GRADE + 1, 60, WEST_X1 + 4, FLOOR2 - 3, 79);
  g.clearBox(EAST_X0 - 4, GRADE + 1, 60, EAST_X0 + 6, FLOOR2 - 3, 79);
  g.clearBox(WEST_X1 - 5, FLOOR2 + 1, BRIDGE_Z0 + 5, EAST_X0 + 5, PLATE - 3, BRIDGE_Z1 - 5);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const lx = (gx) => +((gx - occ.cx) * VS).toFixed(4);
  const ly = (gy) => +((gy - occ.minY) * VS).toFixed(4);
  const lz = (gz) => +((gz - occ.cz) * VS).toFixed(4);

  const floor1Y = ly(GRADE + 1);
  const floor2Y = ly(FLOOR2 + 1);

  const glassPanes = panes.map((p) => ({
    position: [lx(p.gx), ly(p.gy), lz(p.gz)],
    rotation: [...p.rot],
    size: [...p.size],
    tint: p.tint ?? 0xcfe8f0,
  }));

  const clothParts = clothRaw.map((cp, idx) => ({
    position: [lx(cp.gx), ly(cp.gy), lz(cp.gz)],
    rotation: [...cp.rot],
    size: [...cp.size],
    tint: cp.tint,
    pin: cp.pin ?? 'top',
    amplitude: cp.amplitude ?? 0.055,
    phase: +(idx * 0.77).toFixed(2),
  }));

  const interiorMeta = {
    interiorMode: 'procedural',
    throughPassage: true,
    floors: [floor1Y, floor2Y],
    rooms: [
      {
        id: 'central_caravan_causeway_arch_1f',
        name: 'Central Caravan Causeway Arch',
        floor: 0,
        floorY: floor1Y,
        bounds: {
          min: [lx(mid - archHalfW), floor1Y, lz(BRIDGE_Z0)],
          max: [lx(mid + archHalfW), ly(archCrown), lz(BRIDGE_Z1)],
        },
      },
      {
        id: 'west_bastion_guardhouse_1f',
        name: 'West Bastion Guardhouse',
        floor: 0,
        floorY: floor1Y,
        bounds: {
          min: [lx(WEST_X0 + 5), floor1Y, lz(c + 5)],
          max: [lx(WEST_X1 - 5), ly(FLOOR2 - 3), lz(d - 5)],
        },
      },
      {
        id: 'east_bastion_guardhouse_1f',
        name: 'East Bastion Guardhouse',
        floor: 0,
        floorY: floor1Y,
        bounds: {
          min: [lx(EAST_X0 + 5), floor1Y, lz(c + 5)],
          max: [lx(EAST_X1 - 5), ly(FLOOR2 - 3), lz(d - 5)],
        },
      },
      {
        id: 'elevated_iron_rib_skybridge_gallery_2f',
        name: 'Elevated Iron-Ribbed Skybridge Gallery',
        floor: 1,
        floorY: floor2Y,
        bounds: {
          min: [lx(WEST_X0 + 5), floor2Y, lz(BRIDGE_Z0 + 5)],
          max: [lx(EAST_X1 - 5), ly(PLATE - 3), lz(BRIDGE_Z1 - 5)],
        },
      },
    ],
    portals: [
      {
        id: 'causeway_south_portal',
        position: [lx(mid), floor1Y, lz(BRIDGE_Z1)],
        width: +((archHalfW * 2) * VS).toFixed(4),
        height: +((archCrown - GRADE) * VS).toFixed(4),
        normal: [0, 0, 1],
      },
      {
        id: 'causeway_north_portal',
        position: [lx(mid), floor1Y, lz(BRIDGE_Z0)],
        width: +((archHalfW * 2) * VS).toFixed(4),
        height: +((archCrown - GRADE) * VS).toFixed(4),
        normal: [0, 0, -1],
      },
    ],
    stairs: [
      {
        id: 'west_bastion_stair',
        fromFloor: 0,
        toFloor: 1,
        start: [lx(WEST_X0 + 12.5), floor1Y, lz(stairStartZ)],
        end: [lx(WEST_X0 + 12.5), floor2Y, lz(stairEndZ)],
        width: +(16 * VS).toFixed(4),
      },
      {
        id: 'east_bastion_stair',
        fromFloor: 0,
        toFloor: 1,
        start: [lx(EAST_X1 - 12.5), floor1Y, lz(stairStartZ)],
        end: [lx(EAST_X1 - 12.5), floor2Y, lz(stairEndZ)],
        width: +(16 * VS).toFixed(4),
      },
    ],
  };

  const facadePlan = {
    style: 'ironvein_twin_bastion_causeway',
    frontAxis: '+z',
    stories: 2,
    throughPassage: true,
    features: [
      'twin_battered_granite_bastions',
      'caravan_cutwater_archway',
      'retracted_iron_portcullis',
      'iron_ribbed_glazed_skybridge',
      'riveted_copper_roof',
      'machicolation_battlements',
      'summit_beacon_braziers',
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
const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.625,9.875,7.125],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.369,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.032,0,0],"yaw":0,"sizeM":[0.99,2.8333,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-2.032,2.6333,0],"yaw":0,"sizeM":[0.99,2.8333,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.369,0,0],"yaw":0,"sizeM":[0.99,2.8333,3.27],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[-2.369,2.6333,0],"yaw":0,"sizeM":[0.99,2.8333,3.27],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,2.6333,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,2.6333,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.032,"z":0,"hx":2.1805,"hz":2.6363,"floorY":0,"ceiling":2.4533},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.2005,"z":-1.2226,"hx":2.012,"hz":1.4136,"floorY":0,"ceiling":2.4533},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.2005,"z":1.4335,"hx":2.012,"hz":1.2027,"floorY":0,"ceiling":2.4533},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.032,"z":0,"hx":2.1805,"hz":2.6363,"floorY":2.6333,"ceiling":2.4533},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.2005,"z":0,"hx":2.012,"hz":2.6363,"floorY":2.6333,"ceiling":2.4533},{"roomId":"f2_study_loft","floorId":2,"kind":"office","x":-2.032,"z":0,"hx":2.1805,"hz":2.6363,"floorY":5.2666,"ceiling":2.4533},{"roomId":"f2_garret_store","floorId":2,"kind":"storage","x":2.2005,"z":0,"hx":2.012,"hz":2.6363,"floorY":5.2666,"ceiling":2.4533}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.7237,0,-1.2226],[0.9933,0,-1.2226]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.2005,0,-0.3744],[2.2005,0,0.7119]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.7237,2.6333,0],[0.9933,2.6333,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_study_loft","to":"f2_garret_store","points":[[-0.7237,5.2666,0],[0.9933,5.2666,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_landing_hall","to":"f2_study_loft"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.032,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.2005,0,-1.2226]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.2005,0,1.4335]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.032,2.6333,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.2005,2.6333,0]},{"id":"target_f2_study_loft","kind":"room","at":[-2.032,5.2666,0]},{"id":"target_f2_garret_store","kind":"room","at":[2.2005,5.2666,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,2.6333,1.14]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,2.6333,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.369,"z":0,"hx":1.8435,"hz":2.6363,"floorY":0,"ceiling":2.4533},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":1.8635,"z":-1.4335,"hx":2.349,"hz":1.2027,"floorY":0,"ceiling":2.4533},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":1.8635,"z":1.2227,"hx":2.349,"hz":1.4136,"floorY":0,"ceiling":2.4533},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.369,"z":0,"hx":1.8435,"hz":2.6363,"floorY":2.6333,"ceiling":2.4533},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":1.8635,"z":0,"hx":2.349,"hz":2.6363,"floorY":2.6333,"ceiling":2.4533},{"roomId":"f2_study_loft","floorId":2,"kind":"office","x":-2.369,"z":0,"hx":1.8435,"hz":2.6363,"floorY":5.2666,"ceiling":2.4533},{"roomId":"f2_garret_store","floorId":2,"kind":"storage","x":1.8635,"z":0,"hx":2.349,"hz":2.6363,"floorY":5.2666,"ceiling":2.4533}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.2629,0,-1.4335],[0.4541,0,-1.4335]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[1.8635,0,-0.7119],[1.8635,0,0.3745]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-1.2629,2.6333,0],[0.4541,2.6333,0]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_study_loft","to":"f2_garret_store","points":[[-1.2629,5.2666,0],[0.4541,5.2666,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_landing_hall","to":"f2_study_loft"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.369,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[1.8635,0,-1.4335]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[1.8635,0,1.2227]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.369,2.6333,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[1.8635,2.6333,0]},{"id":"target_f2_study_loft","kind":"room","at":[-2.369,5.2666,0]},{"id":"target_f2_garret_store","kind":"room","at":[1.8635,5.2666,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
export const entryId = "c9_cap_iv_granite_twin_causeway";
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.9375,"z":4.2813},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.9375,"z":3.3813},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.9375,"z":4.2813},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.9506,"y":1.8375,"z":0.2762},"yaw":3.1416},"contactLocal":{"position":{"x":-0.9506,"y":1.8375,"z":-0.4238},"yaw":3.1416},"exitLocal":{"position":{"x":-0.9506,"y":1.8375,"z":0.2762},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1091,"y":0.9375,"z":0.0644},"yaw":3.1416},"contactLocal":{"position":{"x":1.1091,"y":0.9375,"z":-0.6356},"yaw":3.1416},"exitLocal":{"position":{"x":1.1091,"y":0.9375,"z":0.0644},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":2.3375,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":2.3375,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":2.3375,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.9375,3.3813]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-0.9506,1.8375,-0.4238]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1091,0.9375,-0.6356],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,2.3375,0]}]});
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
