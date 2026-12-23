import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_cap_dc_twin_arch_rivergate';

const OLD_VS = 5 / 64;
const VS = 0.0625; // 16 voxels/m (6.25cm)
const SCALE = OLD_VS / VS; // 1.25
const OX = -15; // Shift coarse x=12..228 into fine x=0..270

function createSplitScaledGrid(fg, eastFg, topFg, s, dimX, dimY, dimZ, ox) {
  const sx0 = (v) => Math.round(v * s) + ox;
  const sx1 = (v, p0) => Math.max(p0, Math.round((v + 1) * s) - 1 + ox);
  const sy0 = (v) => Math.round(v * s);
  const sy1 = (v, p0) => Math.max(p0, Math.round((v + 1) * s) - 1);
  const sz0 = (v) => Math.round(v * s);
  const sz1 = (v, p0) => Math.max(p0, Math.round((v + 1) * s) - 1);
  const SPLIT = 256;
  function writeRange(fx0, fy0, fz0, fx1, fy1, fz1, col, mat) {
    const put = (target, x0, y0, z0, x1, y1, z1) => {
      if (x1 < x0 || y1 < y0 || z1 < z0) return;
      if (mat !== undefined) target.box(x0, y0, z0, x1, y1, z1, col, mat);
      else target.box(x0, y0, z0, x1, y1, z1, col);
    };
    if (fx0 < SPLIT && fy0 < SPLIT) put(fg, Math.max(0, fx0), Math.max(0, fy0), fz0, Math.min(SPLIT - 1, fx1), Math.min(SPLIT - 1, fy1), fz1);
    if (eastFg && fx1 >= SPLIT && fy0 < SPLIT) put(eastFg, Math.max(0, fx0 - SPLIT), Math.max(0, fy0), fz0, fx1 - SPLIT, Math.min(SPLIT - 1, fy1), fz1);
    if (topFg && fx0 < SPLIT && fy1 >= SPLIT) put(topFg, Math.max(0, fx0), Math.max(0, fy0 - SPLIT), fz0, Math.min(SPLIT - 1, fx1), fy1 - SPLIT, fz1);
  }
  function clearRange(fx0, fy0, fz0, fx1, fy1, fz1) {
    if (fx0 < SPLIT && fy0 < SPLIT) fg.clearBox(Math.max(0, fx0), Math.max(0, fy0), fz0, Math.min(SPLIT - 1, fx1), Math.min(SPLIT - 1, fy1), fz1);
    if (eastFg && fx1 >= SPLIT && fy0 < SPLIT) eastFg.clearBox(Math.max(0, fx0 - SPLIT), Math.max(0, fy0), fz0, fx1 - SPLIT, Math.min(SPLIT - 1, fy1), fz1);
    if (topFg && fx0 < SPLIT && fy1 >= SPLIT) topFg.clearBox(Math.max(0, fx0), Math.max(0, fy0 - SPLIT), fz0, Math.min(SPLIT - 1, fx1), fy1 - SPLIT, fz1);
  }
  return {
    dimX, dimY, dimZ, w: dimX, h: dimY, d: dimZ, width: dimX, height: dimY, depth: dimZ,
    voxelSizeMeters: fg.voxelSizeMeters,
    box(x0, y0, z0, x1, y1, z1, col, mat) {
      const fx0 = sx0(x0), fy0 = sy0(y0), fz0 = sz0(z0);
      writeRange(fx0, fy0, fz0, sx1(x1, fx0), sy1(y1, fy0), sz1(z1, fz0), col, mat);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const fx0 = sx0(x0), fy0 = sy0(y0), fz0 = sz0(z0);
      clearRange(fx0, fy0, fz0, sx1(x1, fx0), sy1(y1, fy0), sz1(z1, fz0));
    },
    set(x, y, z, col, mat) {
      const fx0 = sx0(x), fy0 = sy0(y), fz0 = sz0(z);
      writeRange(fx0, fy0, fz0, sx1(x, fx0), sy1(y, fy0), sz1(z, fz0), col, mat);
    },
    clear(x, y, z) {
      const fx0 = sx0(x), fy0 = sy0(y), fz0 = sz0(z);
      clearRange(fx0, fy0, fz0, sx1(x, fx0), sy1(y, fy0), sz1(z, fz0));
    },
    get(x, y, z) {
      const fx = sx0(x), fy = sy0(y), fz = sz0(z);
      if (fx >= SPLIT && eastFg) return eastFg.get(fx - SPLIT, fy, fz);
      if (fy >= SPLIT && topFg) return topFg.get(fx, fy - SPLIT, fz);
      return fg.get(fx, fy, fz);
    },
  };
}
const GRADE = 14;
const FINE_GRADE = Math.round(GRADE * SCALE);
const MIN_Y = -(FINE_GRADE * VS);

const W = 240;
const H = 220;
const D = 160;

const A = 20;
const B = 220;
const C = 28;
const D_WALL = 132;
const MID_X = 120;
const MID_Z = 80;

const FLOOR1_Y = GRADE; // 14
const FLOOR2_Y = 74;
const PLATE = 128;

// Canal geometry (zero baked water voxels; clean recessed masonry waterway)
const CANAL_MIN_X = 64;
const CANAL_MAX_X = 176;
const PIER_HALF_W = 8; // Central cutwater pier: gx = 112..128
const WEST_ARCH_CX = 88;
const EAST_ARCH_CX = 152;
const ARCH_CLEAR_R = 23;
const CANAL_BED_Y = 3;
const QUAY_RIM_Y = 18;
const WATER_LEVEL_Y = 11;

const PALETTE = Object.freeze({
  foundation: 0x5c5b58,
  stone: 0xb9b09f,
  stoneAlt: 0xa79e8d,
  trim: 0xd6cdb9,
  darkStone: 0x726d65,
  mossStone: 0x626b5c,
  joint: 0x867f73,
  woodOak: 0x7c5432,
  woodDark: 0x4f3520,
  iron: 0x2e3136,
  copper: 0x4b8779,
  gold: 0xc99c3c,
  slate: 0x4b5563,
  lamp: 0xffd17a,
});

// Semantic material surface craft (VoxelV3SurfaceCraft.paint):
// stone_masonry: foundation, stone, stoneAlt, trim, darkStone, mossStone, joint; timber_frame: woodOak, woodDark; forged_metal: iron, copper, gold; roof_tile: slate
const coursePaint = (kind, hex) => {
  const fn = paint(kind, hex);
  return (_x, y, _z) => fn(0, (y >> 4) << 4, 0);
};
const SURF = Object.freeze({
  foundation: coursePaint('ashlar', PALETTE.foundation),
  stone: coursePaint('ashlar', PALETTE.stone),
  stoneAlt: coursePaint('ashlar', PALETTE.stoneAlt),
  trim: coursePaint('ashlar', PALETTE.trim),
  darkStone: coursePaint('ashlar', PALETTE.darkStone),
  mossStone: coursePaint('ashlar', PALETTE.mossStone),
  joint: coursePaint('ashlar', PALETTE.joint),
  woodOak: coursePaint('timber', PALETTE.woodOak),
  woodDark: coursePaint('timber', PALETTE.woodDark),
  iron: paint('metal', PALETTE.iron),
  copper: coursePaint('metal', PALETTE.copper),
  gold: paint('metal', PALETTE.gold),
  slate: coursePaint('tile', PALETTE.slate),
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: FLOOR2_Y,
  grade: GRADE,
  plate: PLATE,
});

const waterBasin = Object.freeze({
  bedY: +((CANAL_BED_Y - GRADE) * VS).toFixed(4),
  rimY: +((QUAY_RIM_Y - GRADE) * VS).toFixed(4),
  reservedWaterLevelY: +((WATER_LEVEL_Y - GRADE) * VS).toFixed(4),
  minZ: +((8 - MID_Z) * VS).toFixed(4),
  maxZ: +((152 - MID_Z) * VS).toFixed(4),
  westChannel: Object.freeze({
    centerX: +((WEST_ARCH_CX - MID_X) * VS).toFixed(4),
    minX: +((CANAL_MIN_X - MID_X) * VS).toFixed(4),
    maxX: +((MID_X - PIER_HALF_W - MID_X) * VS).toFixed(4),
    archSpringY: +((42 - GRADE) * VS).toFixed(4),
    archCrownY: +((65 - GRADE) * VS).toFixed(4),
  }),
  eastChannel: Object.freeze({
    centerX: +((EAST_ARCH_CX - MID_X) * VS).toFixed(4),
    minX: +((MID_X + PIER_HALF_W - MID_X) * VS).toFixed(4),
    maxX: +((CANAL_MAX_X - MID_X) * VS).toFixed(4),
    archSpringY: +((42 - GRADE) * VS).toFixed(4),
    archCrownY: +((65 - GRADE) * VS).toFixed(4),
  }),
  cutwaterPier: Object.freeze({
    centerX: 0,
    halfWidthMeters: +(PIER_HALF_W * VS).toFixed(4),
    upstreamTipZ: +((14 - MID_Z) * VS).toFixed(4),
    downstreamTipZ: +((146 - MID_Z) * VS).toFixed(4),
  }),
  hasBakedWaterVoxels: false,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'twin_arch_rivergate',
  category: 'complex',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  waterBasin,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2_Y - FLOOR1_Y) * VS).toFixed(4),
    +((PLATE - FLOOR2_Y) * VS).toFixed(4),
  ]),
  door: Object.freeze({
    x: +((38 - MID_X) * VS).toFixed(4),
    y: 0,
    z: +((D_WALL - MID_Z) * VS).toFixed(4),
    widthMeters: +(16 * VS).toFixed(4),
    heightMeters: +(32 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'west_bank_inspection_quay',
      name: '西岸验货码头与值守室',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((CANAL_MIN_X - 4 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'east_bank_sluice_guardroom',
      name: '东岸水门值守与计税室',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((CANAL_MAX_X + 4 - MID_X) * VS).toFixed(3),
        maxX: +((B - 5 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'upper_winch_dispatch_hall',
      name: '二层跨河水闸绞盘与漕运调度大厅',
      story: 2,
      floorY: +((FLOOR2_Y - FLOOR1_Y) * VS).toFixed(3),
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((B - 5 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
  ]),
});

function shiftHandleY(h, dy) {
  if (!dy) return h;
  for (const buf of h.object3D.buffers ?? []) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) pos[i] += dy;
  }
  h.bounds.min.y = +(h.bounds.min.y + dy).toFixed(5);
  h.bounds.max.y = +(h.bounds.max.y + dy).toFixed(5);
  return h;
}

function measureOccupiedCenter(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const { dimX, dimY, dimZ, cells } = g;
  for (let y = 0; y < dimY; y++) {
    const yOff = y * dimZ * dimX;
    for (let z = 0; z < dimZ; z++) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x++) {
        if (cells[zOff + x]) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
    minY,
    maxY,
  };
}

function buildRecessedArchedWindow(g, opts) {
  const { face, plane, centerU, y0, halfW, straightH, archR, paneRecords, tint } = opts;
  const isSide = face === 'left' || face === 'right';
  const outDir = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = wallFrame(g, face, plane);
  const totalH = straightH + archR;

  // Carve deep window reveal through wall
  for (let dy = 0; dy <= totalH; dy++) {
    const gy = y0 + dy;
    let span = halfW;
    if (dy > straightH) {
      const ay = dy - straightH;
      if (ay > archR) continue;
      span = Math.floor(Math.sqrt(Math.max(0, archR * archR - ay * ay)));
    }
    if (isSide) {
      g.clearBox(plane - outDir * 5, gy, centerU - span, plane + outDir, gy, centerU + span);
    } else {
      g.clearBox(centerU - span, gy, plane - outDir * 5, centerU + span, gy, plane + outDir);
    }
  }

  // Projecting stone sill + corbels
  stamp(centerU - halfW - 2, y0 - 1, -2, centerU + halfW + 2, y0 - 1, 2, SURF.trim);
  stamp(centerU - halfW - 1, y0 - 2, 0, centerU - halfW + 1, y0 - 2, 2, SURF.darkStone);
  stamp(centerU + halfW - 1, y0 - 2, 0, centerU + halfW + 1, y0 - 2, 2, SURF.darkStone);

  // Side jamb moldings
  stamp(centerU - halfW - 1, y0, -1, centerU - halfW - 1, y0 + straightH, 1, SURF.trim);
  stamp(centerU + halfW + 1, y0, -1, centerU + halfW + 1, y0 + straightH, 1, SURF.trim);

  // Projecting arch hood & gilded keystone
  archRing(stamp, {
    center: centerU,
    spring: y0 + straightH,
    radius: Math.max(5, archR),
    thickness: 2,
    depth: 2,
    stone: SURF.trim,
    joint: SURF.joint,
    key: SURF.gold,
  });

  // Recessed dark timber mullion cross
  const midY = y0 + Math.floor(straightH * 0.55);
  stamp(centerU, y0, -1, centerU, y0 + straightH + archR - 2, -1, SURF.woodDark);
  stamp(centerU - halfW + 1, midY, -1, centerU + halfW - 1, midY, -1, SURF.woodDark);

  if (paneRecords) {
    const paneY = y0 + (straightH + archR * 0.5) * 0.5;
    const paneP = plane - outDir * 1.5;
    paneRecords.push({
      x: isSide ? paneP : centerU,
      y: paneY,
      z: isSide ? centerU : paneP,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((straightH + archR * 0.6) * VS).toFixed(4),
      rotY: isSide ? Math.PI / 2 : 0,
      tint: tint || 0xa9cfe0,
    });
  }
}

function buildSluicePortcullis(g, cx, zPlane) {
  const yBot = 40;
  const yTop = 64;
  for (const hy of [40, 48, 56, 62]) {
    g.box(cx - 21, hy, zPlane, cx + 21, hy, zPlane + 1, SURF.iron, 'metal');
  }
  for (let dx = -18; dx <= 18; dx += 6) {
    g.box(cx + dx, yBot - 3, zPlane, cx + dx, yTop, zPlane, SURF.iron, 'metal');
    g.box(cx + dx, yBot, zPlane + 1, cx + dx, yTop, zPlane + 1, SURF.iron, 'metal');
  }
  for (const sx of [-12, 12]) {
    g.box(cx + sx, yTop, zPlane, cx + sx, FLOOR2_Y + 2, zPlane, SURF.iron, 'metal');
  }
}

function buildCargoCrane(g, xWall, outDir, zCenter, yBase) {
  const reach = 12;
  for (let i = 0; i <= reach; i++) {
    const gx = xWall + outDir * i;
    g.box(gx, yBase, zCenter - 1, gx, yBase + 2, zCenter + 1, SURF.woodOak);
  }
  for (let i = 0; i <= 9; i++) {
    const gx = xWall + outDir * i;
    const gy = yBase - 10 + i;
    g.box(gx, gy, zCenter - 1, gx, gy + 1, zCenter + 1, SURF.woodDark);
  }
  g.box(
    Math.min(xWall, xWall + outDir * 2),
    yBase - 13,
    zCenter - 2,
    Math.max(xWall, xWall + outDir * 2),
    yBase - 9,
    zCenter + 2,
    SURF.trim
  );
  const tipX = xWall + outDir * (reach - 1);
  g.box(tipX - 1, yBase - 2, zCenter, tipX + 1, yBase, zCenter, SURF.iron, 'metal');
  g.box(tipX, yBase - 26, zCenter, tipX, yBase - 2, zCenter, SURF.iron, 'metal');
  g.box(tipX - 1, yBase - 28, zCenter - 1, tipX + 1, yBase - 26, zCenter + 1, SURF.gold, 'metal');
}

function buildCornerTower(g, x0, x1, z0, z1, paneRecords, bannerRecords, sideTag) {
  const cx = Math.floor((x0 + x1) * 0.5);
  const cz = Math.floor((z0 + z1) * 0.5);
  const towerTopY = 164;

  // Solid grounded tower plinth down to gy = 0
  g.box(x0 - 2, 0, z0 - 2, x1 + 2, GRADE + 4, z1 + 2, SURF.foundation);
  g.box(x0 - 1, GRADE + 4, z0 - 1, x1 + 1, GRADE + 10, z1 + 1, SURF.trim);

  // Tower shaft walls aligned flush with A / B on outer side
  for (let gy = GRADE + 10; gy <= towerTopY; gy++) {
    const isBand = gy === FLOOR2_Y - 1 || gy === FLOOR2_Y || gy === PLATE - 1 || gy === PLATE || gy === towerTopY - 2;
    const col = isBand ? SURF.trim : (gy % 10 === 0 ? SURF.stoneAlt : SURF.stone);
    g.box(x0, gy, z0, x1, gy, z0 + 3, col);
    g.box(x0, gy, z1 - 3, x1, gy, z1, col);
    g.box(x0, gy, z0, x0 + 3, gy, z1, col);
    g.box(x1 - 3, gy, z0, x1, gy, z1, col);
    if (isBand) {
      g.box(x0 - 1, gy, z0 - 1, x1 + 1, gy, z0, SURF.trim);
      g.box(x0 - 1, gy, z1, x1 + 1, gy, z1 + 1, SURF.trim);
      g.box(x0 - 1, gy, z0 - 1, x0, gy, z1 + 1, SURF.trim);
      g.box(x1, gy, z0 - 1, x1 + 1, gy, z1 + 1, SURF.trim);
    }
  }

  // Corner quoins
  for (let gy = GRADE + 10; gy <= towerTopY - 2; gy += 4) {
    const qCol = gy % 8 === 0 ? SURF.trim : SURF.darkStone;
    for (const qx of [x0 - 1, x1 + 1]) {
      for (const qz of [z0 - 1, z1 + 1]) {
        g.box(qx, gy, qz, qx, gy + 2, qz, qCol);
      }
    }
  }

  // Corbelled machicolation parapet at tower top
  for (let gx = x0 - 2; gx <= x1 + 2; gx += 4) {
    g.box(gx, towerTopY - 4, z0 - 2, gx + 1, towerTopY, z0 - 1, SURF.trim);
    g.box(gx, towerTopY - 4, z1 + 1, gx + 1, towerTopY, z1 + 2, SURF.trim);
  }
  for (let gz = z0 - 2; gz <= z1 + 2; gz += 4) {
    g.box(x0 - 2, towerTopY - 4, gz, x0 - 1, towerTopY, gz + 1, SURF.trim);
    g.box(x1 + 1, towerTopY - 4, gz, x1 + 2, towerTopY, gz + 1, SURF.trim);
  }
  g.box(x0 - 2, towerTopY + 1, z0 - 2, x1 + 2, towerTopY + 3, z1 + 2, SURF.trim);
  g.clearBox(x0 + 4, PLATE + 2, z0 + 4, x1 - 4, towerTopY - 1, z1 - 4);
  g.box(x0 + 3, PLATE, z0 + 3, x1 - 3, PLATE + 2, z1 - 3, SURF.woodOak);

  // Steep verdigris copper pyramidal spire roof
  const roofBaseY = towerTopY + 4;
  const roofH = 40;
  const halfSpanX = Math.floor((x1 - x0) * 0.5) + 2;
  const halfSpanZ = Math.floor((z1 - z0) * 0.5) + 2;
  for (let dy = 0; dy <= roofH; dy++) {
    const t = dy / roofH;
    const rx = Math.max(1, Math.round(halfSpanX * (1 - t * 0.92)));
    const rz = Math.max(1, Math.round(halfSpanZ * (1 - t * 0.92)));
    const gy = roofBaseY + dy;
    const col = dy % 8 === 0 ? SURF.gold : SURF.copper;
    g.box(cx - rx, gy, cz - rz, cx + rx, gy, cz + rz, col, 'metal');
    if (rx > 3 && rz > 3) {
      g.clearBox(cx - rx + 2, gy, cz - rz + 2, cx + rx - 2, gy, cz + rz - 2);
    }
  }
  // Gilded bronze finial & navigation vane
  g.box(cx - 1, roofBaseY + roofH, cz - 1, cx + 1, roofBaseY + roofH + 10, cz + 1, SURF.gold, 'metal');
  g.box(cx - 3, roofBaseY + roofH + 5, cz, cx + 3, roofBaseY + roofH + 6, cz, SURF.gold, 'metal');
  g.box(cx, roofBaseY + roofH + 5, cz - 3, cx, roofBaseY + roofH + 6, cz + 3, SURF.gold, 'metal');

  // Tower upper lookout windows on front, rear, and outer side
  buildRecessedArchedWindow(g, {
    face: 'front',
    plane: z1,
    centerU: cx,
    y0: 136,
    halfW: 5,
    straightH: 10,
    archR: 5,
    paneRecords,
    tint: 0xb6d8ea,
  });
  buildRecessedArchedWindow(g, {
    face: 'rear',
    plane: z0,
    centerU: cx,
    y0: 136,
    halfW: 5,
    straightH: 10,
    archR: 5,
    paneRecords,
    tint: 0xb6d8ea,
  });
  buildRecessedArchedWindow(g, {
    face: sideTag === 'west' ? 'left' : 'right',
    plane: sideTag === 'west' ? x0 : x1,
    centerU: cz,
    y0: 136,
    halfW: 5,
    straightH: 10,
    archR: 5,
    paneRecords,
    tint: 0xb6d8ea,
  });

  // 2nd-story tower windows on front & rear
  buildRecessedArchedWindow(g, {
    face: 'front',
    plane: z1,
    centerU: cx,
    y0: 84,
    halfW: 5,
    straightH: 16,
    archR: 5,
    paneRecords,
    tint: 0xa9cfe0,
  });
  buildRecessedArchedWindow(g, {
    face: 'rear',
    plane: z0,
    centerU: cx,
    y0: 84,
    halfW: 5,
    straightH: 16,
    archR: 5,
    paneRecords,
    tint: 0xa9cfe0,
  });

  // Warm navigation beacon lantern brackets & canal guild banners
  for (const [zFace, dir] of [[z1, 1], [z0, -1]]) {
    const lz = zFace + dir * 3;
    g.box(cx - 1, 70, zFace, cx + 1, 71, lz, SURF.iron, 'metal');
    g.box(cx - 1, 66, lz - 1, cx + 1, 69, lz + 1, PALETTE.lamp, 'emissive_lamp');
    g.box(cx - 2, 70, lz - 1, cx + 2, 71, lz + 1, SURF.gold, 'metal');
    g.box(cx - 1, 65, lz - 1, cx + 1, 65, lz + 1, SURF.iron, 'metal');

    const bz = zFace + dir * 5;
    g.box(cx, 124, zFace, cx, 125, bz, SURF.iron, 'metal');
    g.box(cx, 125, bz + dir, cx, 125, bz + dir, SURF.gold, 'metal');
    bannerRecords.push({
      x: cx,
      y: 112,
      z: bz,
      w: +(11 * VS).toFixed(4),
      h: +(26 * VS).toFixed(4),
      tint: sideTag === 'west' ? 0x1e4d7b : 0x8f2828,
    });
  }
}

function _s2w6BaseBuild(id, ctx = {}) {
  const isLod1 = (ctx && ctx.lodLevel >= 1) || false;
  const fg = grid(256, 256, Math.round(D * SCALE), VS);
  const eastFg = grid(32, 256, Math.round(D * SCALE), VS);
  const topFg = grid(256, 32, Math.round(D * SCALE), VS);
  const g = createSplitScaledGrid(fg, eastFg, topFg, SCALE, W, H, D, OX);
  const paneRecords = [];
  const bannerRecords = [];

  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // 1. Solid Grounded Foundation & Recessed Canal Waterway Cavity (gy = 0..14)
  g.box(12, 0, 8, 228, CANAL_BED_Y, 152, SURF.foundation);

  // West & East Bank Solid Quay Foundations (grounded to gy = 0)
  g.box(12, 0, 14, CANAL_MIN_X, FLOOR1_Y, 146, SURF.foundation);
  g.box(CANAL_MAX_X, 0, 14, 228, FLOOR1_Y, 146, SURF.foundation);

  // Quay coping rim & mooring bollards along both canal banks
  g.box(CANAL_MIN_X - 3, FLOOR1_Y + 1, 14, CANAL_MIN_X, QUAY_RIM_Y, 146, SURF.trim);
  g.box(CANAL_MAX_X, FLOOR1_Y + 1, 14, CANAL_MAX_X + 3, QUAY_RIM_Y, 146, SURF.trim);
  for (const bz of [20, 44, 116, 140]) {
    g.box(CANAL_MIN_X - 2, QUAY_RIM_Y + 1, bz - 1, CANAL_MIN_X, QUAY_RIM_Y + 4, bz + 1, SURF.iron, 'metal');
    g.box(CANAL_MAX_X, QUAY_RIM_Y + 1, bz - 1, CANAL_MAX_X + 2, QUAY_RIM_Y + 4, bz + 1, SURF.iron, 'metal');
  }

  // Waterline moss band along recessed canal walls (zero baked water voxels)
  g.box(CANAL_MIN_X, CANAL_BED_Y + 1, 14, CANAL_MIN_X, WATER_LEVEL_Y, 146, SURF.mossStone);
  g.box(CANAL_MAX_X, CANAL_BED_Y + 1, 14, CANAL_MAX_X, WATER_LEVEL_Y, 146, SURF.mossStone);

  // Exterior bankside stone steps on front & rear quays (grounded to gy = 0)
  for (let s = 0; s < 4; s++) {
    const stepY = FLOOR1_Y - 3 + s;
    g.box(22, 0, 132 + (3 - s) * 3, 56, stepY, 134 + (3 - s) * 3, SURF.trim);
    g.box(184, 0, 132 + (3 - s) * 3, 218, stepY, 134 + (3 - s) * 3, SURF.trim);
    g.box(22, 0, 26 - (3 - s) * 3, 56, stepY, 28 - (3 - s) * 3, SURF.trim);
    g.box(184, 0, 26 - (3 - s) * 3, 218, stepY, 28 - (3 - s) * 3, SURF.trim);
  }

  // 2. Central Pointed Cutwater Pier (solid grounded to gy = 0)
  g.box(MID_X - PIER_HALF_W, 0, C, MID_X + PIER_HALF_W, FLOOR2_Y, D_WALL, SURF.stone);
  g.box(MID_X - PIER_HALF_W - 1, 0, C - 1, MID_X + PIER_HALF_W + 1, WATER_LEVEL_Y + 2, D_WALL + 1, SURF.mossStone);
  for (let dz = 1; dz <= 14; dz++) {
    const halfW = Math.max(0, Math.floor((1 - dz / 15) * (PIER_HALF_W + 1)));
    const capY = Math.max(QUAY_RIM_Y + 4, 46 - dz);
    const col = dz % 4 === 0 ? SURF.trim : SURF.darkStone;
    g.box(MID_X - halfW, 0, C - dz, MID_X + halfW, capY, C - dz, col);
    g.box(MID_X - halfW, 0, D_WALL + dz, MID_X + halfW, capY, D_WALL + dz, col);
    if (halfW > 0) {
      g.box(MID_X - halfW, capY + 1, C - dz, MID_X + halfW, capY + 2, C - dz, SURF.trim);
      g.box(MID_X - halfW, capY + 1, D_WALL + dz, MID_X + halfW, capY + 2, D_WALL + dz, SURF.trim);
    }
  }
  for (const [zTip, dir] of [[D_WALL + 8, 1], [C - 8, -1]]) {
    for (let gy = 8; gy <= 30; gy += 4) {
      g.box(MID_X, gy, zTip + dir * 2, MID_X, gy, zTip + dir * 2, SURF.gold, 'metal');
    }
    g.box(MID_X - 1, 42, zTip - 1, MID_X + 1, 47, zTip + 1, SURF.iron, 'metal');
    g.box(MID_X - 1, 48, zTip - 1, MID_X + 1, 51, zTip + 1, PALETTE.lamp, 'emissive_lamp');
    g.box(MID_X - 2, 52, zTip - 2, MID_X + 2, 53, zTip + 2, SURF.gold, 'metal');
  }

  // 3. Main Gatehouse Shell (Story 1 & Story 2)
  g.box(A, FLOOR1_Y, C, B, FLOOR2_Y, C + 5, SURF.stone);
  g.box(A, FLOOR1_Y, D_WALL - 5, B, FLOOR2_Y, D_WALL, SURF.stone);
  g.box(A, FLOOR1_Y, C, A + 5, FLOOR2_Y, D_WALL, SURF.stone);
  g.box(B - 5, FLOOR1_Y, C, B, FLOOR2_Y, D_WALL, SURF.stone);
  g.box(CANAL_MIN_X - 4, FLOOR1_Y, C, CANAL_MIN_X, FLOOR2_Y, D_WALL, SURF.stone);
  g.box(CANAL_MAX_X, FLOOR1_Y, C, CANAL_MAX_X + 4, FLOOR2_Y, D_WALL, SURF.stone);

  // Solid vault spandrel bridge slab across the canal, then carve twin barrel vaults
  g.box(CANAL_MIN_X, 42, C, CANAL_MAX_X, FLOOR2_Y, D_WALL, SURF.stone);

  for (const archCx of [WEST_ARCH_CX, EAST_ARCH_CX]) {
    for (let dx = -ARCH_CLEAR_R; dx <= ARCH_CLEAR_R; dx++) {
      const gx = archCx + dx;
      const archTopY = 42 + Math.floor(Math.sqrt(Math.max(0, ARCH_CLEAR_R * ARCH_CLEAR_R - dx * dx)));
      g.clearBox(gx, CANAL_BED_Y + 1, C - 2, gx, archTopY, D_WALL + 2);
    }
    archRing(frontStamp, {
      center: archCx,
      spring: 42,
      radius: ARCH_CLEAR_R,
      thickness: 4,
      depth: 3,
      stone: SURF.trim,
      joint: SURF.joint,
      key: SURF.gold,
    });
    archRing(rearStamp, {
      center: archCx,
      spring: 42,
      radius: ARCH_CLEAR_R,
      thickness: 4,
      depth: 3,
      stone: SURF.trim,
      joint: SURF.joint,
      key: SURF.gold,
    });
    buildSluicePortcullis(g, archCx, D_WALL - 3);
    buildSluicePortcullis(g, archCx, C + 2);
  }

  // Carve Story 1 West & East Bank Guardroom Interiors cleanly
  g.clearBox(A + 5, FLOOR1_Y + 1, C + 5, CANAL_MIN_X - 5, FLOOR2_Y - 1, D_WALL - 5);
  g.clearBox(CANAL_MAX_X + 5, FLOOR1_Y + 1, C + 5, B - 5, FLOOR2_Y - 1, D_WALL - 5);
  g.box(A + 4, FLOOR1_Y, C + 4, CANAL_MIN_X - 4, FLOOR1_Y, D_WALL - 4, SURF.trim);
  g.box(CANAL_MAX_X + 4, FLOOR1_Y, C + 4, B - 4, FLOOR1_Y, D_WALL - 4, SURF.trim);

  // 4. Story 2 Full-Span Cross-River Gallery & Winch Hall (gy = 74..128)
  g.box(A + 2, FLOOR2_Y - 1, C + 2, B - 2, FLOOR2_Y, D_WALL - 2, SURF.woodOak);

  // Story 2 perimeter walls
  g.box(A, FLOOR2_Y + 1, C, B, PLATE, C + 4, SURF.stone);
  g.box(A, FLOOR2_Y + 1, D_WALL - 4, B, PLATE, D_WALL, SURF.stone);
  g.box(A, FLOOR2_Y + 1, C, A + 4, PLATE, D_WALL, SURF.stone);
  g.box(B - 4, FLOOR2_Y + 1, C, B, PLATE, D_WALL, SURF.stone);
  g.clearBox(A + 5, FLOOR2_Y + 1, C + 5, B - 5, PLATE - 1, D_WALL - 5);

  // 5. Twin Grounded Copper-Roofed Corner Watchtowers (aligned flush to A=20 and B=220)
  buildCornerTower(g, A, 56, 24, 136, paneRecords, bannerRecords, 'west');
  buildCornerTower(g, 184, B, 24, 136, paneRecords, bannerRecords, 'east');

  // Re-establish continuous projecting belt courses & dentil cornices on ALL 4 facades
  g.box(A - 2, FLOOR2_Y - 2, C - 2, B + 2, FLOOR2_Y + 1, C + 1, SURF.trim);
  g.box(A - 2, FLOOR2_Y - 2, D_WALL - 1, B + 2, FLOOR2_Y + 1, D_WALL + 2, SURF.trim);
  g.box(A - 2, FLOOR2_Y - 2, C - 4, A + 1, FLOOR2_Y + 1, D_WALL + 4, SURF.trim);
  g.box(B - 1, FLOOR2_Y - 2, C - 4, B + 2, FLOOR2_Y + 1, D_WALL + 4, SURF.trim);

  g.box(A - 3, PLATE - 2, C - 3, B + 3, PLATE + 2, C + 2, SURF.trim);
  g.box(A - 3, PLATE - 2, D_WALL - 2, B + 3, PLATE + 2, D_WALL + 3, SURF.trim);
  g.box(A - 3, PLATE - 2, C - 4, A + 2, PLATE + 2, D_WALL + 4, SURF.trim);
  g.box(B - 2, PLATE - 2, C - 4, B + 3, PLATE + 2, D_WALL + 4, SURF.trim);

  for (let gx = A; gx <= B; gx += 6) {
    g.box(gx, PLATE - 5, D_WALL + 1, gx + 2, PLATE - 2, D_WALL + 2, SURF.darkStone);
    g.box(gx, PLATE - 5, C - 2, gx + 2, PLATE - 2, C - 1, SURF.darkStone);
  }
  for (let gz = C - 2; gz <= D_WALL + 2; gz += 5) {
    g.box(A - 3, PLATE - 5, gz, A - 1, PLATE - 2, gz + 2, SURF.darkStone);
    g.box(B + 1, PLATE - 5, gz, B + 3, PLATE - 2, gz + 2, SURF.darkStone);
    g.box(A - 2, FLOOR2_Y - 5, gz, A - 1, FLOOR2_Y - 2, gz + 2, SURF.darkStone);
    g.box(B + 1, FLOOR2_Y - 5, gz, B + 2, FLOOR2_Y - 2, gz + 2, SURF.darkStone);
  }

  // 6. Architectural Relief: Stepped Piers & Buttresses on All 4 Facades (applied AFTER towers!)
  for (const px of [58, 76, 102, 120, 138, 164, 182]) {
    const isFull = px === 58 || px === 120 || px === 182;
    steppedPier(frontStamp, {
      center: px,
      base: isFull ? FLOOR1_Y : FLOOR2_Y + 1,
      spring: PLATE - 3,
      half: 2,
      stone: SURF.stoneAlt,
      trim: SURF.trim,
    });
    steppedPier(rearStamp, {
      center: px,
      base: isFull ? FLOOR1_Y : FLOOR2_Y + 1,
      spring: PLATE - 3,
      half: 2,
      stone: SURF.stoneAlt,
      trim: SURF.trim,
    });
  }

  // Left & Right bold graduated stepped buttresses grounded down to gy = 0 (4 bays per side)
  for (const bz of [32, 64, 96, 128]) {
    steppedPier(leftStamp, {
      center: bz,
      base: 0,
      spring: FLOOR2_Y - 3,
      half: 3,
      stone: SURF.stoneAlt,
      trim: SURF.trim,
    });
    steppedPier(leftStamp, {
      center: bz,
      base: FLOOR2_Y + 1,
      spring: PLATE - 3,
      half: 2,
      stone: SURF.stoneAlt,
      trim: SURF.trim,
    });
    steppedPier(rightStamp, {
      center: bz,
      base: 0,
      spring: FLOOR2_Y - 3,
      half: 3,
      stone: SURF.stoneAlt,
      trim: SURF.trim,
    });
    steppedPier(rightStamp, {
      center: bz,
      base: FLOOR2_Y + 1,
      spring: PLATE - 3,
      half: 2,
      stone: SURF.stoneAlt,
      trim: SURF.trim,
    });
  }

  // Molded spandrel panels on 2nd-floor front, rear, left, and right aprons
  for (const rx of [67, 89, 111, 129, 151, 173]) {
    frontStamp(rx - 5, FLOOR2_Y + 3, 1, rx + 5, FLOOR2_Y + 8, 2, SURF.trim);
    frontStamp(rx - 3, FLOOR2_Y + 4, 2, rx + 3, FLOOR2_Y + 7, 2, SURF.darkStone);
    rearStamp(rx - 5, FLOOR2_Y + 3, 1, rx + 5, FLOOR2_Y + 8, 2, SURF.trim);
    rearStamp(rx - 3, FLOOR2_Y + 4, 2, rx + 3, FLOOR2_Y + 7, 2, SURF.darkStone);
  }
  for (const rz of [48, 80, 112]) {
    leftStamp(rz - 7, FLOOR2_Y + 3, 1, rz + 7, FLOOR2_Y + 8, 2, SURF.trim);
    leftStamp(rz - 5, FLOOR2_Y + 4, 2, rz + 5, FLOOR2_Y + 7, 2, SURF.darkStone);
    rightStamp(rz - 7, FLOOR2_Y + 3, 1, rz + 7, FLOOR2_Y + 8, 2, SURF.trim);
    rightStamp(rz - 5, FLOOR2_Y + 4, 2, rz + 5, FLOOR2_Y + 7, 2, SURF.darkStone);
  }

  // 7. Story 1 Left & Right Bankside Loading Arcades (3 arched bays per side) + Quay Doors
  for (const [xPlane, outDir, stamp] of [[A, -1, leftStamp], [B, 1, rightStamp]]) {
    for (const zCenter of [48, 80, 112]) {
      for (let dz = -9; dz <= 9; dz++) {
        const archH = 26 + Math.floor(Math.sqrt(Math.max(0, 81 - dz * dz)));
        g.clearBox(xPlane - outDir * 6, FLOOR1_Y + 1, zCenter + dz, xPlane + outDir * 2, FLOOR1_Y + archH, zCenter + dz);
      }
      archRing(stamp, {
        center: zCenter,
        spring: FLOOR1_Y + 26,
        radius: 9,
        thickness: 3,
        depth: 2,
        stone: SURF.trim,
        joint: SURF.joint,
        key: SURF.gold,
      });
      g.box(xPlane - outDir * 2, FLOOR1_Y + 1, zCenter - 9, xPlane - outDir * 2, FLOOR1_Y + 25, zCenter - 8, SURF.woodDark);
      g.box(xPlane - outDir * 2, FLOOR1_Y + 1, zCenter + 8, xPlane - outDir * 2, FLOOR1_Y + 25, zCenter + 9, SURF.woodDark);
    }
    // Side navigation sconces on center buttresses
    for (const lz of [64, 96]) {
      const lx = xPlane + outDir * 4;
      g.box(Math.min(xPlane, lx), 62, lz, Math.max(xPlane, lx), 63, lz, SURF.iron, 'metal');
      g.box(lx - 1, 58, lz - 1, lx + 1, 61, lz + 1, PALETTE.lamp, 'emissive_lamp');
      g.box(lx - 1, 62, lz - 1, lx + 1, 63, lz + 1, SURF.gold, 'metal');
    }
    // Re-open Story 1 front & rear quay doors cleanly through tower walls
    const doorCx = xPlane < MID_X ? 38 : 202;
    for (const [zPlane, zDir, zFace] of [[136, 1, 'front'], [24, -1, 'rear']]) {
      const zStamp = wallFrame(g, zFace, zPlane);
      for (let dx = -7; dx <= 7; dx++) {
        const archH = 24 + Math.floor(Math.sqrt(Math.max(0, 49 - dx * dx)));
        g.clearBox(doorCx + dx, FLOOR1_Y + 1, zPlane - zDir * 8, doorCx + dx, FLOOR1_Y + archH, zPlane + zDir * 2);
      }
      archRing(zStamp, {
        center: doorCx,
        spring: FLOOR1_Y + 24,
        radius: 7,
        thickness: 2,
        depth: 2,
        stone: SURF.trim,
        joint: SURF.joint,
        key: SURF.gold,
      });
    }
  }

  // 8. Story 2 Cross-River Gallery Arched Windows (Front & Rear: 12 panes; Left & Right: 6 panes)
  for (const wx of [67, 89, 111, 129, 151, 173]) {
    buildRecessedArchedWindow(g, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: FLOOR2_Y + 12,
      halfW: 5,
      straightH: 18,
      archR: 5,
      paneRecords,
      tint: 0xa7cde0,
    });
    buildRecessedArchedWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: FLOOR2_Y + 12,
      halfW: 5,
      straightH: 18,
      archR: 5,
      paneRecords,
      tint: 0xa7cde0,
    });
  }

  for (const wz of [48, 80, 112]) {
    buildRecessedArchedWindow(g, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: FLOOR2_Y + 12,
      halfW: 6,
      straightH: 18,
      archR: 6,
      paneRecords,
      tint: 0xa7cde0,
    });
    buildRecessedArchedWindow(g, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: FLOOR2_Y + 12,
      halfW: 6,
      straightH: 18,
      archR: 6,
      paneRecords,
      tint: 0xa7cde0,
    });
  }

  // Cantilevered timber cargo hoist cranes on Left & Right facades
  buildCargoCrane(g, A, -1, 80, 120);
  buildCargoCrane(g, B, 1, 80, 120);

  // 9. Pitched Slate Main Roof, Central Customs Pediment & Dormers
  const roofStartY = PLATE + 2;
  const roofPeakH = 42;
  for (let dy = 0; dy <= roofPeakH; dy++) {
    const halfD = Math.max(2, Math.floor((D_WALL - C) * 0.5) + 4 - dy);
    const gy = roofStartY + dy;
    const col = dy === roofPeakH ? SURF.gold : (dy % 5 === 0 ? SURF.trim : SURF.slate);
    g.box(56, gy, MID_Z - halfD, 184, gy, MID_Z + halfD, col);
    if (halfD > 4 && dy < roofPeakH - 2) {
      g.clearBox(60, gy, MID_Z - halfD + 3, 180, gy, MID_Z + halfD - 3);
    }
  }
  for (let gx = 64; gx <= 176; gx += 16) {
    g.box(gx, roofStartY + roofPeakH + 1, MID_Z, gx, roofStartY + roofPeakH + 5, MID_Z, SURF.gold, 'metal');
  }

  // Central Front & Rear Rivergate Customs Pediments with Gilded Heraldic Crest
  for (const [zPlane, outDir] of [[D_WALL + 1, 1], [C - 1, -1]]) {
    const pedW = 28;
    const pedH = 26;
    for (let dy = 0; dy <= pedH; dy++) {
      const span = Math.max(0, Math.floor(pedW * (1 - dy / pedH)));
      const gy = roofStartY + dy;
      g.box(MID_X - span, gy, zPlane - outDir * 3, MID_X + span, gy, zPlane + outDir, SURF.stone);
      g.box(MID_X - span - 2, gy, zPlane, MID_X - span, gy, zPlane + outDir * 2, SURF.trim);
      g.box(MID_X + span, gy, zPlane, MID_X + span + 2, gy, zPlane + outDir * 2, SURF.trim);
    }
    g.box(MID_X - 6, roofStartY + 6, zPlane + outDir * 2, MID_X + 6, roofStartY + 14, zPlane + outDir * 2, SURF.gold, 'metal');
    g.box(MID_X - 3, roofStartY + 8, zPlane + outDir * 3, MID_X + 3, roofStartY + 12, zPlane + outDir * 3, SURF.copper, 'metal');
    g.box(MID_X - 1, roofStartY + pedH + 1, zPlane, MID_X + 1, roofStartY + pedH + 7, zPlane + outDir, SURF.gold, 'metal');
    for (const s of [-1, 1]) {
      const bx = MID_X + s * 22;
      const bz = zPlane + outDir * 5;
      g.box(bx, PLATE - 2, zPlane, bx, PLATE - 1, bz, SURF.iron, 'metal');
      g.box(bx, PLATE - 1, bz + outDir, bx, PLATE - 1, bz + outDir, SURF.gold, 'metal');
      bannerRecords.push({
        x: bx,
        y: PLATE - 14,
        z: bz,
        w: +(10 * VS).toFixed(4),
        h: +(24 * VS).toFixed(4),
        tint: 0xb88628,
      });
    }
  }

  // Front & Rear Pitched Roof Dormers (4 panes)
  for (const dx of [78, 162]) {
    for (const [zPlane, outDir] of [[D_WALL - 8, 1], [C + 8, -1]]) {
      g.box(dx - 6, roofStartY + 4, zPlane - outDir * 8, dx + 6, roofStartY + 20, zPlane + outDir * 2, SURF.trim);
      g.clearBox(dx - 4, roofStartY + 6, zPlane - outDir * 6, dx + 4, roofStartY + 16, zPlane + outDir * 3);
      for (let dy = 0; dy <= 7; dy++) {
        g.box(dx - 7 + dy, roofStartY + 21 + dy, zPlane - outDir * 9, dx + 7 - dy, roofStartY + 21 + dy, zPlane + outDir * 3, SURF.copper, 'metal');
      }
      paneRecords.push({
        x: dx,
        y: roofStartY + 11,
        z: zPlane + outDir * 1.5,
        w: +(7 * VS).toFixed(4),
        h: +(9 * VS).toFixed(4),
        rotY: 0,
        tint: 0xb6d8ea,
      });
    }
  }

  // 10. True 2-Story Walkable Interior Details (Stairs, Winch Drums, Furniture, Sconces)
  for (let step = 0; step < 30; step++) {
    const sy = FLOOR1_Y + 1 + step * 2;
    const sz = 36 + step * 2;
    if (sz <= 96 && sy <= FLOOR2_Y) {
      g.box(26, FLOOR1_Y + 1, sz, 34, sy, sz + 1, SURF.trim);
      g.box(206, FLOOR1_Y + 1, sz, 214, sy, sz + 1, SURF.trim);
    }
  }
  g.clearBox(26, FLOOR2_Y - 1, 74, 35, FLOOR2_Y + 1, 102);
  g.clearBox(205, FLOOR2_Y - 1, 74, 214, FLOOR2_Y + 1, 102);

  g.box(44, FLOOR1_Y + 1, 72, 52, FLOOR1_Y + 7, 88, SURF.woodOak);
  g.box(188, FLOOR1_Y + 1, 72, 196, FLOOR1_Y + 7, 88, SURF.woodOak);
  g.box(46, FLOOR1_Y + 1, 104, 54, FLOOR1_Y + 8, 112, SURF.woodDark);
  g.box(186, FLOOR1_Y + 1, 104, 194, FLOOR1_Y + 8, 112, SURF.woodDark);

  for (const wcx of [WEST_ARCH_CX, EAST_ARCH_CX]) {
    g.box(wcx - 10, FLOOR2_Y + 1, 66, wcx - 8, FLOOR2_Y + 18, 94, SURF.woodDark);
    g.box(wcx + 8, FLOOR2_Y + 1, 66, wcx + 10, FLOOR2_Y + 18, 94, SURF.woodDark);
    g.box(wcx - 9, FLOOR2_Y + 10, 74, wcx + 9, FLOOR2_Y + 16, 86, SURF.woodOak);
    g.box(wcx - 11, FLOOR2_Y + 8, 72, wcx - 10, FLOOR2_Y + 18, 88, SURF.iron, 'metal');
    g.box(wcx + 10, FLOOR2_Y + 8, 72, wcx + 11, FLOOR2_Y + 18, 88, SURF.iron, 'metal');
  }
  g.box(MID_X - 8, FLOOR2_Y + 1, 72, MID_X + 8, FLOOR2_Y + 8, 88, SURF.woodOak);
  g.box(MID_X - 6, FLOOR2_Y + 9, 74, MID_X + 6, FLOOR2_Y + 9, 86, SURF.gold, 'metal');
  for (const lx of [60, 120, 180]) {
    g.box(lx, PLATE - 14, MID_Z, lx, PLATE - 2, MID_Z, SURF.iron, 'metal');
    g.box(lx - 2, PLATE - 16, MID_Z - 2, lx + 2, PLATE - 14, MID_Z + 2, PALETTE.lamp, 'emissive_lamp');
  }

  const baseOcc = measureOccupiedCenter(fg);
  const toLocal = (gx, gy, gz) => [
    +(((gx + 0.5) * SCALE + OX - baseOcc.cx) * VS).toFixed(4),
    +(((gy + 0.5) * SCALE - baseOcc.minY - FINE_GRADE) * VS).toFixed(4),
    +(((gz + 0.5) * SCALE - baseOcc.cz) * VS).toFixed(4),
  ];

  const glassPanes = isLod1
    ? []
    : paneRecords.map((p) => ({
        position: toLocal(p.x, p.y, p.z),
        size: [+(p.w * SCALE).toFixed(4), +(p.h * SCALE).toFixed(4)],
        rotation: [0, p.rotY || 0, 0],
        tint: p.tint,
      }));

  const clothParts = isLod1
    ? []
    : bannerRecords.map((b, idx) => ({
        position: toLocal(b.x, b.y, b.z),
        size: [b.w, b.h],
        tint: b.tint,
        pin: 'top',
        amplitude: 0.06,
        phase: idx * 0.65,
      }));

  const shellSpec = Object.freeze({
    id,
    stories: 2,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: facadePlan,
    waterBasin,
    glassPaneCount: paneRecords.length,
    bannerCount: bannerRecords.length,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(FINE_GRADE * VS).toFixed(5),
    skirtStyle: 'twin_arch_canal_piers_and_cutwater_beak',
    recessedCanalWaterway: true,
  });

  const handle = finish(id, fg, ctx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });

  const shifted = shiftHandleY(handle, MIN_Y);
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const attachPart = (partGrid, partName, offX, offY) => {
    const pOcc = measureOccupiedCenter(partGrid);
    if (!pOcc || pOcc.maxY < pOcc.minY) return;
    const ph = buildCraftAssetHandle(`${id}__${partName}`, partGrid, { voxelSizeMeters: VS, lodLevel });
    const baseOcc = measureOccupiedCenter(fg);
    const dx = ((offX + pOcc.cx) - baseOcc.cx) * VS;
    const dz = (pOcc.cz - baseOcc.cz) * VS;
    const dy = (offY + pOcc.minY) * VS + MIN_Y;
    const shiftBufs = (node) => {
      if (!node) return;
      if (Array.isArray(node.buffers)) {
        for (const tb of node.buffers) {
          const pos = tb?.positions;
          if (!pos) continue;
          for (let i = 0; i < pos.length; i += 3) {
            pos[i] += dx;
            pos[i + 1] += dy;
            pos[i + 2] += dz;
          }
          shifted.object3D.buffers.push(tb);
        }
      }
      if (Array.isArray(node.children)) for (const c of node.children) shiftBufs(c);
    };
    shiftBufs(ph?.object3D);
    if (ph?.bounds && shifted?.bounds) {
      shifted.bounds.min.x = Math.min(shifted.bounds.min.x, +(ph.bounds.min.x + dx).toFixed(5));
      shifted.bounds.max.x = Math.max(shifted.bounds.max.x, +(ph.bounds.max.x + dx).toFixed(5));
      shifted.bounds.min.y = Math.min(shifted.bounds.min.y, +(ph.bounds.min.y + dy).toFixed(5));
      shifted.bounds.max.y = Math.max(shifted.bounds.max.y, +(ph.bounds.max.y + dy).toFixed(5));
      shifted.bounds.min.z = Math.min(shifted.bounds.min.z, +(ph.bounds.min.z + dz).toFixed(5));
      shifted.bounds.max.z = Math.max(shifted.bounds.max.z, +(ph.bounds.max.z + dz).toFixed(5));
    }
    if (ph?.object3D?.children?.length) {
      if (!Array.isArray(shifted.object3D.children)) shifted.object3D.children = [];
      for (const ch of ph.object3D.children) shifted.object3D.children.push(ch);
    }
  };
  attachPart(eastFg, 'east_wing', 256, 0);
  attachPart(topFg, 'spire_crown', 0, 256);
  return shifted;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6.4063},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.5063},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6.4063},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-1.44,"y":0.9,"z":0.0212},"yaw":3.1416},"contactLocal":{"position":{"x":-1.44,"y":0.9,"z":-0.6788},"yaw":3.1416},"exitLocal":{"position":{"x":-1.44,"y":0.9,"z":0.0212},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.68,"y":0,"z":-0.3181},"yaw":3.1416},"contactLocal":{"position":{"x":1.68,"y":0,"z":-1.0181},"yaw":3.1416},"exitLocal":{"position":{"x":1.68,"y":0,"z":-0.3181},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":5.3063},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":4.4563},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":5.3063},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.5063]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-1.44,0.9,-0.6788]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.68,0,-1.0181],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,4.4563]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[16.8,16.8,12.1126],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.4048,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.9184,0,0],"yaw":0,"sizeM":[0.93,3.95,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.4048,0,0],"yaw":0,"sizeM":[0.93,3.95,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.75,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.9184,"z":0,"hx":3.1616,"hz":4.2988,"floorY":0,"ceiling":3.6},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":3.2016,"z":0,"hx":2.8784,"hz":4.2988,"floorY":0,"ceiling":3.6},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-2.9184,"z":0,"hx":3.1616,"hz":4.2988,"floorY":3.75,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":3.2016,"z":0,"hx":2.8784,"hz":4.2988,"floorY":3.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.3376,0,0],[1.7624,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-1.3376,3.75,0],[1.7624,3.75,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.9184,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[3.2016,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-2.9184,3.75,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[3.2016,3.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.75,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-3.4048,"z":0,"hx":2.6752,"hz":4.2988,"floorY":0,"ceiling":3.6},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.7152,"z":0,"hx":3.3648,"hz":4.2988,"floorY":0,"ceiling":3.6},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-3.4048,"z":0,"hx":2.6752,"hz":4.2988,"floorY":3.75,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":2.7152,"z":0,"hx":3.3648,"hz":4.2988,"floorY":3.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-2.0672,0,0],[1.0328,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-2.0672,3.75,0],[1.0328,3.75,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-3.4048,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.7152,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-3.4048,3.75,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[2.7152,3.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c9_cap_dc_twin_arch_rivergate_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c9_cap_dc_twin_arch_rivergate_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}
export const buildVisual = build;
