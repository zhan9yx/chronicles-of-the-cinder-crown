import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_civic_morningstar_stepped_vault_auction_hall';

const OLD_VS = 5 / 64;
const VS = 0.0625; // 16 voxels/m (6.25cm)
const SCALE = 1.18; // keeps bbox within <= 6% while fitting clean 0.0625m grid
const OX = -10;
const OZ = -10;
const GRADE = 14;
const FINE_GRADE = Math.round(GRADE * SCALE);
const MIN_Y = -(FINE_GRADE * VS);
function createSplitScaledGrid(fg, eastFg, topFg, eastTopFg, s, dimX, dimY, dimZ, ox, oz) {
  const sx0 = (v) => Math.round(v * s) + ox;
  const sx1 = (v, p0) => Math.max(p0, Math.round((v + 1) * s) - 1 + ox);
  const sy0 = (v) => Math.round(v * s);
  const sy1 = (v, p0) => Math.max(p0, Math.round((v + 1) * s) - 1);
  const sz0 = (v) => Math.round(v * s) + oz;
  const sz1 = (v, p0) => Math.max(p0, Math.round((v + 1) * s) - 1 + oz);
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
    if (eastTopFg && fx1 >= SPLIT && fy1 >= SPLIT) put(eastTopFg, Math.max(0, fx0 - SPLIT), Math.max(0, fy0 - SPLIT), fz0, fx1 - SPLIT, fy1 - SPLIT, fz1);
  }
  function clearRange(fx0, fy0, fz0, fx1, fy1, fz1) {
    if (fx0 < SPLIT && fy0 < SPLIT) fg.clearBox(Math.max(0, fx0), Math.max(0, fy0), fz0, Math.min(SPLIT - 1, fx1), Math.min(SPLIT - 1, fy1), fz1);
    if (eastFg && fx1 >= SPLIT && fy0 < SPLIT) eastFg.clearBox(Math.max(0, fx0 - SPLIT), Math.max(0, fy0), fz0, fx1 - SPLIT, Math.min(SPLIT - 1, fy1), fz1);
    if (topFg && fx0 < SPLIT && fy1 >= SPLIT) topFg.clearBox(Math.max(0, fx0), Math.max(0, fy0 - SPLIT), fz0, Math.min(SPLIT - 1, fx1), fy1 - SPLIT, fz1);
    if (eastTopFg && fx1 >= SPLIT && fy1 >= SPLIT) eastTopFg.clearBox(Math.max(0, fx0 - SPLIT), Math.max(0, fy0 - SPLIT), fz0, fx1 - SPLIT, fy1 - SPLIT, fz1);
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
      if (fx >= SPLIT && fy >= SPLIT && eastTopFg) return eastTopFg.get(fx - SPLIT, fy - SPLIT, fz);
      if (fx >= SPLIT && eastFg) return eastFg.get(fx - SPLIT, fy, fz);
      if (fy >= SPLIT && topFg) return topFg.get(fx, fy - SPLIT, fz);
      return fg.get(fx, fy, fz);
    },
  };
}
const W = 248;
const H = 220;
const D = 216;

const A = 24;
const B = 224;
const C = 34;
const D_WALL = 178;
const MID = 124;
const MID_Z = 106;
const PLATE = 130;

const FLOOR1_Y = GRADE; // 14
const FLOOR2_Y = 56;
const FLOOR3_Y = 94;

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
  shortName: 'morningstar_auction_hall',
  category: 'complex',
  stories: 3,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2_Y - FLOOR1_Y) * VS).toFixed(4),
    +((FLOOR3_Y - FLOOR2_Y) * VS).toFixed(4),
    +((PLATE - FLOOR3_Y) * VS).toFixed(4),
  ]),
  door: Object.freeze({
    x: 0,
    y: 0,
    z: +((D_WALL - MID_Z) * VS).toFixed(4),
    widthMeters: +(32 * VS).toFixed(4),
    heightMeters: +(36 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'grand_auction_rotunda',
      name: '中央拍卖大厅与展台区',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 6 - MID) * VS).toFixed(3),
        maxX: +((B - 6 - MID) * VS).toFixed(3),
        minZ: +((C + 6 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 6 - MID_Z) * VS).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'vip_balcony_boxes',
      name: '二层环廊贵宾包厢层',
      story: 2,
      floorY: +((FLOOR2_Y - GRADE) * VS).toFixed(3),
      bounds: Object.freeze({
        minX: +((A + 6 - MID) * VS).toFixed(3),
        maxX: +((B - 6 - MID) * VS).toFixed(3),
        minZ: +((C + 6 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 6 - MID_Z) * VS).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'clerestory_appraisal_vault',
      name: '三层穹顶采光回廊与鉴宝秘室',
      story: 3,
      floorY: +((FLOOR3_Y - GRADE) * VS).toFixed(3),
      bounds: Object.freeze({
        minX: +((A + 10 - MID) * VS).toFixed(3),
        maxX: +((B - 10 - MID) * VS).toFixed(3),
        minZ: +((C + 6 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 10 - MID_Z) * VS).toFixed(3),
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
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function stampStringcourse(stamp, u0, u1, y, stone, trim, accent) {
  stamp(u0, y, 0, u1, y + 1, 2, stone);
  stamp(u0, y + 2, 0, u1, y + 3, 4, trim);
  stamp(u0, y + 4, 0, u1, y + 4, 2, accent);
  for (let u = u0 + 3; u <= u1 - 3; u += 10) {
    stamp(u, y - 2, 1, u + 2, y, 3, trim);
  }
}

function stampArchedWindow(g, face, plane, uCenter, ySill, halfW, straightH, colors, paneRecords, isSide, barred = false) {
  const stamp = wallFrame(g, face, plane);
  const { trim, stoneFlat, darkStone, iron, wood } = colors;
  const springY = ySill + straightH;
  const totalH = straightH + halfW;

  // Carve full through-wall opening (wall depth 6 cells inward + outer relief)
  stamp(uCenter - halfW, ySill, -6, uCenter + halfW, springY, 2, 0);
  for (let dx = -halfW; dx <= halfW; dx++) {
    const arcY = Math.round(Math.sqrt(Math.max(0, halfW * halfW - dx * dx)));
    if (arcY > 0) {
      stamp(uCenter + dx, springY, -6, uCenter + dx, springY + arcY, 2, 0);
    }
  }

  // Deep moulded sill, apron brackets, and jamb surrounds
  stamp(uCenter - halfW - 3, ySill - 2, -2, uCenter + halfW + 3, ySill - 1, 4, trim);
  stamp(uCenter - halfW - 2, ySill - 4, 1, uCenter - halfW, ySill - 3, 3, stoneFlat);
  stamp(uCenter + halfW, ySill - 4, 1, uCenter + halfW + 2, ySill - 3, 3, stoneFlat);
  stamp(uCenter - halfW - 2, ySill, -1, uCenter - halfW - 1, springY, 3, trim);
  stamp(uCenter + halfW + 1, ySill, -1, uCenter + halfW + 2, springY, 3, trim);

  // Masonry arch ring with keystone
  archRing(stamp, {
    center: uCenter,
    spring: springY,
    radius: Math.max(5, halfW),
    thickness: 3,
    depth: 5,
    stone: stoneFlat,
    joint: darkStone,
    key: trim,
  });

  // Recessed mullions / treasury security bars
  const mullionMat = barred ? 'forged_metal' : undefined;
  const mullionCol = barred ? iron : wood;
  for (const dx of [-Math.floor(halfW * 0.5), 0, Math.floor(halfW * 0.5)]) {
    const arcY = Math.round(Math.sqrt(Math.max(0, halfW * halfW - dx * dx)));
    stamp(uCenter + dx, ySill, -2, uCenter + dx, springY + arcY - 1, -2, mullionCol, mullionMat);
  }
  const midBarY = ySill + Math.floor(straightH * 0.55);
  stamp(uCenter - halfW + 1, midBarY, -2, uCenter + halfW - 1, midBarY, -2, mullionCol, mullionMat);

  // Warm interior emissive_lamp glazing behind mullions/bars (Wave-26E P1 lighting fix)
  for (let dx = -halfW + 1; dx <= halfW - 1; dx += 1) {
    const arcY = Math.round(Math.sqrt(Math.max(0, halfW * halfW - dx * dx)));
    stamp(uCenter + dx, ySill + 1, -3, uCenter + dx, springY + arcY - 1, -3, 0xffd982, 'emissive_lamp');
  }

  // Record true glass pane inside the recess
  const paneCenterY = ySill + totalH * 0.48;
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const recessPlane = plane + sign * (-3);
  paneRecords.push({
    x: isSide ? recessPlane : uCenter,
    y: paneCenterY,
    z: isSide ? uCenter : recessPlane,
    w: (halfW * 2) * VS,
    h: (totalH * 0.92) * VS,
    isSide,
    tint: barred ? 0x7d98a8 : 0x9bc0cc,
  });
}

function stampVipBayWindow(g, face, plane, uCenter, yBase, colors, paneRecords) {
  const stamp = wallFrame(g, face, plane);
  const { stoneFlat, trim, darkStone, wood, copper } = colors;
  const halfW = 9;
  const bayH = 22;

  // Corbelled stone base console projecting 5 cells proud
  stamp(uCenter - halfW - 2, yBase - 4, 1, uCenter + halfW + 2, yBase - 3, 2, stoneFlat);
  stamp(uCenter - halfW - 2, yBase - 2, 1, uCenter + halfW + 2, yBase - 1, 4, stoneFlat);
  stamp(uCenter - halfW - 3, yBase, 0, uCenter + halfW + 3, yBase + 1, 6, trim);

  // Carved stone balustrade parapet along bottom of VIP box
  stamp(uCenter - halfW - 1, yBase + 2, 4, uCenter + halfW + 1, yBase + 6, 5, stoneFlat);
  for (let u = uCenter - halfW + 1; u <= uCenter + halfW - 1; u += 3) {
    stamp(u, yBase + 3, 5, u + 1, yBase + 5, 5, darkStone);
  }
  stamp(uCenter - halfW - 2, yBase + 7, 3, uCenter + halfW + 2, yBase + 7, 6, trim);

  // Carve walk-in bay alcove through main wall
  stamp(uCenter - halfW + 1, yBase + 2, -6, uCenter + halfW - 1, yBase + bayH - 1, 4, 0);

  // Corner mullions and transoms of projecting bay window
  for (const dx of [-halfW - 1, -3, 3, halfW + 1]) {
    stamp(uCenter + dx, yBase + 8, 4, uCenter + dx + (dx < 0 ? 1 : -1), yBase + bayH, 5, Math.abs(dx) > 5 ? trim : wood);
  }
  stamp(uCenter - halfW, yBase + 16, 4, uCenter + halfW, yBase + 16, 5, wood);

  // Stepped copper hood canopy over VIP bay
  stamp(uCenter - halfW - 3, yBase + bayH + 1, 0, uCenter + halfW + 3, yBase + bayH + 2, 6, trim);
  stamp(uCenter - halfW - 2, yBase + bayH + 3, 0, uCenter + halfW + 2, yBase + bayH + 4, 4, copper);
  stamp(uCenter - halfW, yBase + bayH + 5, 0, uCenter + halfW, yBase + bayH + 5, 2, copper);

  // Record true glass pane
  const sign = face === 'left' ? -1 : 1;
  paneRecords.push({
    x: plane + sign * 3,
    y: yBase + 14.5,
    z: uCenter,
    w: (halfW * 2 - 1) * VS,
    h: 13 * VS,
    isSide: true,
    tint: 0xa4c6d4,
  });
}

function buildGroundedRoyalTower(g, cx, cz, colors, paneRecords, bannerRecords) {
  const { foundation, stoneFlat, trim, darkStone, slate, copper, gold, iron } = colors;
  const rBase = 17; // 35x35 footprint, 100% solid from gy = 0..14

  // 1. 100% SOLID GROUNDED TOWER BASE (gy = 0 .. GRADE) with stepped skirt
  g.box(cx - rBase - 2, 0, cz - rBase - 2, cx + rBase + 2, 5, cz + rBase + 2, foundation);
  g.box(cx - rBase - 1, 6, cz - rBase - 1, cx + rBase + 1, 10, cz + rBase + 1, foundation);
  g.box(cx - rBase, 11, cz - rBase, cx + rBase, GRADE + 2, cz + rBase, stoneFlat);
  g.box(cx - rBase - 1, GRADE + 3, cz - rBase - 1, cx + rBase + 1, GRADE + 4, cz + rBase + 1, trim);

  // 2. Hollowed 3-story tower shaft (gy = 15 .. 148) with thick masonry walls & corner quoins
  const shaftR = 15;
  g.box(cx - shaftR, GRADE + 5, cz - shaftR, cx + shaftR, 148, cz + shaftR, stoneFlat);
  g.clearBox(cx - shaftR + 4, GRADE + 5, cz - shaftR + 4, cx + shaftR - 4, 146, cz + shaftR - 4);
  g.box(cx - shaftR + 3, FLOOR2_Y - 1, cz - shaftR + 3, cx + shaftR - 3, FLOOR2_Y, cz + shaftR - 3, darkStone);
  g.box(cx - shaftR + 3, FLOOR3_Y - 1, cz - shaftR + 3, cx + shaftR - 3, FLOOR3_Y, cz + shaftR - 3, darkStone);

  // Corner rusticated quoins alternating every 6 cells up the entire tower
  for (let y = GRADE + 6; y <= 144; y += 6) {
    const wide = ((y - GRADE) / 6) % 2 === 0;
    const qSpan = wide ? 4 : 3;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const x0 = sx < 0 ? cx - shaftR - 1 : cx + shaftR - qSpan + 1;
        const x1 = sx < 0 ? cx - shaftR + qSpan - 1 : cx + shaftR + 1;
        const z0 = sz < 0 ? cz - shaftR - 1 : cz + shaftR - qSpan + 1;
        const z1 = sz < 0 ? cz - shaftR + qSpan - 1 : cz + shaftR + 1;
        g.box(x0, y, z0, x1, y + 4, z1, trim);
      }
    }
  }

  // Horizontal tower stringcourses at every story + corbelled machicolation cornice
  for (const sy of [FLOOR2_Y - 1, FLOOR3_Y - 1, PLATE - 2]) {
    g.box(cx - shaftR - 2, sy, cz - shaftR - 2, cx + shaftR + 2, sy + 2, cz + shaftR + 2, trim);
    for (let u = -shaftR + 2; u <= shaftR - 2; u += 5) {
      g.box(cx + u, sy - 2, cz + shaftR + 1, cx + u + 1, sy - 1, cz + shaftR + 2, darkStone);
      g.box(cx + u, sy - 2, cz - shaftR - 2, cx + u + 1, sy - 1, cz - shaftR - 1, darkStone);
      g.box(cx + shaftR + 1, sy - 2, cz + u, cx + shaftR + 2, sy - 1, cz + u + 1, darkStone);
      g.box(cx - shaftR - 2, sy - 2, cz + u, cx - shaftR - 1, sy - 1, cz + u + 1, darkStone);
    }
  }

  // Deep lancet windows on front and outer flank of each tower (stories 2 & 3)
  const outerSide = cx < MID ? -1 : 1;
  for (const wy of [FLOOR2_Y + 8, FLOOR3_Y + 8]) {
    g.clearBox(cx - 4, wy, cz + shaftR - 5, cx + 4, wy + 18, cz + shaftR + 2);
    g.box(cx - 6, wy - 2, cz + shaftR - 1, cx + 6, wy - 1, cz + shaftR + 3, trim);
    g.box(cx - 6, wy + 19, cz + shaftR - 1, cx + 6, wy + 21, cz + shaftR + 3, trim);
    g.box(cx, wy, cz + shaftR - 2, cx, wy + 18, cz + shaftR - 1, iron, 'forged_metal');
    paneRecords.push({
      x: cx,
      y: wy + 9,
      z: cz + shaftR - 3,
      w: 8 * VS,
      h: 18 * VS,
      isSide: false,
      tint: 0x99bdcc,
    });

    const ox = cx + outerSide * shaftR;
    g.clearBox(ox - outerSide * 5, wy, cz - 4, ox + outerSide * 2, wy + 18, cz + 4);
    g.box(ox - outerSide, wy - 2, cz - 6, ox + outerSide * 3, wy - 1, cz + 6, trim);
    g.box(ox - outerSide, wy + 19, cz - 6, ox + outerSide * 3, wy + 21, cz + 6, trim);
    g.box(ox - outerSide * 2, wy, cz, ox - outerSide, wy + 18, cz, iron, 'forged_metal');
    paneRecords.push({
      x: ox - outerSide * 3,
      y: wy + 9,
      z: cz,
      w: 8 * VS,
      h: 18 * VS,
      isSide: true,
      tint: 0x99bdcc,
    });
  }

  // Tower banner bracket on front face
  const barY = FLOOR2_Y + 4;
  g.box(cx - 6, barY, cz + shaftR + 1, cx + 6, barY + 1, cz + shaftR + 5, iron, 'forged_metal');
  bannerRecords.push({
    x: cx,
    y: barY - 12,
    z: cz + shaftR + 5,
    w: 0.78,
    h: 1.95,
    tint: 0x8f2626,
  });

  // Corbelled parapet crown & crenellations (gy = 148 .. 156)
  g.box(cx - shaftR - 2, 148, cz - shaftR - 2, cx + shaftR + 2, 151, cz + shaftR + 2, trim);
  g.box(cx - shaftR - 2, 152, cz - shaftR - 2, cx + shaftR + 2, 156, cz + shaftR + 2, stoneFlat);
  g.clearBox(cx - shaftR + 1, 152, cz - shaftR + 1, cx + shaftR - 1, 156, cz + shaftR - 1);
  for (let u = -shaftR; u <= shaftR; u += 6) {
    g.clearBox(cx + u, 154, cz + shaftR - 1, cx + u + 2, 156, cz + shaftR + 3);
    g.clearBox(cx + u, 154, cz - shaftR - 3, cx + u + 2, 156, cz - shaftR + 1);
    g.clearBox(cx + shaftR - 1, 154, cz + u, cx + shaftR + 3, 156, cz + u + 2);
    g.clearBox(cx - shaftR - 3, 154, cz + u, cx - shaftR + 1, 156, cz + u + 2);
  }

  // Stepped octagonal royal spire (gy = 154 .. 196) + gilded morningstar finial (gy = 196 .. 208)
  for (let y = 154; y <= 196; y++) {
    const t = (Math.floor((y - 154) / 7) * 7) / 42;
    const rad = Math.max(1, Math.round(13 * (1 - t * 0.88)));
    const isBand = (y - 154) % 9 === 0;
    const col = isBand ? copper : slate;
    for (let dx = -rad; dx <= rad; dx++) {
      for (let dz = -rad; dz <= rad; dz++) {
        if (Math.abs(dx) + Math.abs(dz) <= Math.round(rad * 1.42)) {
          g.set(cx + dx, y, cz + dz, col);
        }
      }
    }
  }
  g.box(cx - 1, 196, cz - 1, cx + 1, 204, cz + 1, gold, 'forged_metal');
  g.box(cx - 3, 200, cz, cx + 3, 201, cz, gold, 'forged_metal');
  g.box(cx, 200, cz - 3, cx, 201, cz + 3, gold, 'forged_metal');
  g.box(cx, 205, cz, cx, 208, cz, gold, 'forged_metal');
}

function buildSteppedVaultDome(g, colors, paneRecords) {
  const { stoneFlat, trim, darkStone, slate, copper, gold, iron } = colors;
  const rx0 = 54;
  const rz0 = 42;

  // Tier 1: Octagonal Clerestory Drum (gy = PLATE .. 152) with 4 cardinal arched skylights
  for (let y = PLATE; y <= 152; y++) {
    for (let dx = -rx0; dx <= rx0; dx++) {
      for (let dz = -rz0; dz <= rz0; dz++) {
        const oct = Math.abs(dx) / rx0 + Math.abs(dz) / rz0;
        const inCore = Math.abs(dx) <= rx0 - 12 && Math.abs(dz) <= rz0 - 10;
        if (oct <= 1.32 && !inCore) {
          const isRib = Math.abs(dx) < 3 || Math.abs(dz) < 3;
          g.set(MID + dx, y, MID_Z + dz, isRib ? trim : stoneFlat);
        }
      }
    }
  }
  for (let dx = -rx0 - 2; dx <= rx0 + 2; dx++) {
    for (let dz = -rz0 - 2; dz <= rz0 + 2; dz++) {
      const oct = Math.abs(dx) / (rx0 + 2) + Math.abs(dz) / (rz0 + 2);
      const inCore = Math.abs(dx) <= rx0 - 12 && Math.abs(dz) <= rz0 - 10;
      if (oct <= 1.32 && !inCore) {
        g.box(MID + dx, 150, MID_Z + dz, MID + dx, 152, MID_Z + dz, trim);
      }
    }
  }

  // 4 cardinal clerestory dome windows with true glass panes
  for (const sz of [-1, 1]) {
    const wz = MID_Z + sz * rz0;
    g.clearBox(MID - 10, PLATE + 4, wz - 6, MID + 10, PLATE + 17, wz + 6);
    g.box(MID - 12, PLATE + 2, wz - 2, MID + 12, PLATE + 3, wz + 2, trim);
    g.box(MID - 12, PLATE + 18, wz - 2, MID + 12, PLATE + 19, wz + 2, trim);
    g.box(MID, PLATE + 4, wz, MID, PLATE + 17, wz, iron, 'forged_metal');
    paneRecords.push({
      x: MID,
      y: PLATE + 10.5,
      z: wz - sz * 2,
      w: 20 * VS,
      h: 13 * VS,
      isSide: false,
      tint: 0xaad0de,
    });
  }
  for (const sx of [-1, 1]) {
    const wx = MID + sx * rx0;
    g.clearBox(wx - 6, PLATE + 4, MID_Z - 10, wx + 6, PLATE + 17, MID_Z + 10);
    g.box(wx - 2, PLATE + 2, MID_Z - 12, wx + 2, PLATE + 3, MID_Z + 12, trim);
    g.box(wx - 2, PLATE + 18, MID_Z - 2, wx + 2, PLATE + 19, MID_Z + 2, trim);
    g.box(wx, PLATE + 4, MID_Z, wx, PLATE + 17, MID_Z, iron, 'forged_metal');
    paneRecords.push({
      x: wx - sx * 2,
      y: PLATE + 10.5,
      z: MID_Z,
      w: 20 * VS,
      h: 13 * VS,
      isSide: true,
      tint: 0xaad0de,
    });
  }

  // Tiers 2 & 3: Stepped Ribbed Vault Dome (gy = 153 .. 189) in 4 distinct stepped terraces
  const tiers = [
    { y0: 153, y1: 162, rx: 48, rz: 38, col: slate, rib: copper },
    { y0: 163, y1: 172, rx: 38, rz: 30, col: slate, rib: trim },
    { y0: 173, y1: 181, rx: 28, rz: 22, col: copper, rib: gold },
    { y0: 182, y1: 189, rx: 18, rz: 15, col: copper, rib: gold },
  ];
  for (const tier of tiers) {
    for (let y = tier.y0; y <= tier.y1; y++) {
      const rx = tier.rx;
      const rz = tier.rz;
      const isCap = y === tier.y1;
      for (let dx = -rx; dx <= rx; dx++) {
        for (let dz = -rz; dz <= rz; dz++) {
          const oct = Math.abs(dx) / rx + Math.abs(dz) / rz;
          if (oct <= 1.32) {
            const isRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
            g.set(MID + dx, y, MID_Z + dz, isCap ? trim : (isRib ? tier.rib : tier.col));
          }
        }
      }
    }
  }

  // Tier 4: Morningstar Lantern Cupola (gy = 190 .. 204) & Sunburst Finial (gy = 204 .. 216)
  for (let y = 190; y <= 202; y++) {
    for (let dx = -10; dx <= 10; dx++) {
      for (let dz = -10; dz <= 10; dz++) {
        const d = Math.hypot(dx, dz);
        if (d <= 10 && d >= 6.5) {
          const pillar = (Math.abs(dx) <= 1 || Math.abs(dz) <= 1) || y <= 192 || y >= 200;
          if (pillar) {
            g.set(MID + dx, y, MID_Z + dz, y >= 200 ? gold : trim, y >= 200 ? 'forged_metal' : undefined);
          }
        }
      }
    }
  }
  g.box(MID - 4, 193, MID_Z - 4, MID + 4, 198, MID_Z + 4, 0xffdf96, 'emissive_lamp');

  g.box(MID - 2, 203, MID_Z - 2, MID + 2, 208, MID_Z + 2, gold, 'forged_metal');
  g.box(MID - 6, 208, MID_Z - 1, MID + 6, 209, MID_Z + 1, gold, 'forged_metal');
  g.box(MID - 1, 208, MID_Z - 6, MID + 1, 209, MID_Z + 6, gold, 'forged_metal');
  g.box(MID - 1, 209, MID_Z - 1, MID + 1, 216, MID_Z + 1, gold, 'forged_metal');
  g.box(MID - 56, PLATE - 1, MID_Z - 44, MID + 56, PLATE, MID_Z + 44, darkStone);
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const fg = grid(256, 256, 256, VS);
  const eastFg = grid(48, 256, 256, VS);
  const topFg = grid(256, 32, 256, VS);
  const eastTopFg = grid(48, 32, 256, VS);
  const g = createSplitScaledGrid(fg, eastFg, topFg, eastTopFg, SCALE, W, H, D, OX, OZ);
  const coursedStone = (_x, y, _z) => (
    y % 8 === 0 ? 0xc0b39c : (Math.floor(y / 8) % 2 === 0 ? 0xd8ccb6 : 0xd0c3ac)
  );
  // Semantic material surface craft (VoxelV3SurfaceCraft.paint):
  // stone_masonry: foundation, ashlar, stoneFlat, trim, darkStone, floorMarble, daisStone; lime_plaster: interiorPlaster; roof_tile: slate; forged_metal: copper, gold, iron; timber_frame: wood
  const coursePaint = (kind, hex) => {
    const fn = paint(kind, hex);
    return (_x, y, _z) => fn(0, (y >> 5) << 5, 0);
  };
  const colors = {
    foundation: coursePaint('ashlar', 0x6b6560),
    ashlar: coursePaint('ashlar', 0xd4c7b0),
    stoneFlat: coursePaint('ashlar', 0xd4c7b0),
    interiorPlaster: coursePaint('plaster', 0xe6decb),
    trim: coursePaint('ashlar', 0xeee4cf),
    darkStone: coursePaint('ashlar', 0x8a7f71),
    slate: coursePaint('tile', 0x394b5a),
    copper: coursePaint('metal', 0x4b7b72),
    gold: coursePaint('metal', 0xd9a83e),
    iron: coursePaint('metal', 0x2d3035),
    wood: coursePaint('timber', 0x5c3c28),
    lamp: 0xffd782,
    floorMarble: coursePaint('ashlar', 0xc9beaa),
    daisStone: coursePaint('ashlar', 0xa89b86),
  };

  const paneRecords = [];
  const bannerRecords = [];

  // =========================================================================
  // 1. 100% SOLID GROUNDED FOUNDATION & STEPPED PLINTH (gy = 0 .. GRADE = 14)
  // =========================================================================
  g.box(A - 6, 0, C - 6, B + 6, 5, D_WALL + 6, colors.foundation);
  g.box(A - 4, 6, C - 4, B + 4, 10, D_WALL + 4, colors.foundation);
  g.box(A - 2, 11, C - 2, B + 2, GRADE, D_WALL + 2, colors.darkStone);
  g.box(A - 3, GRADE + 1, C - 3, B + 3, GRADE + 2, D_WALL + 3, colors.trim);

  // =========================================================================
  // 2. MAIN 3-STORY STRUCTURAL SHELL & REAL WALKABLE INTERIOR
  // =========================================================================
  g.box(A, GRADE + 3, C, B, PLATE, D_WALL, colors.ashlar);
  // Smooth warm plaster interior wall lining + hollow out all 3 stories cleanly
  g.box(A + 4, FLOOR1_Y + 1, C + 4, B - 4, PLATE - 2, D_WALL - 4, colors.interiorPlaster);
  g.clearBox(A + 6, FLOOR1_Y + 1, C + 6, B - 6, PLATE - 2, D_WALL - 6);

  // Story 1 floor (marble auction hall) + low octagonal auctioneer dais (walkable around all sides)
  g.box(A + 5, FLOOR1_Y, C + 5, B - 5, FLOOR1_Y, D_WALL - 5, colors.floorMarble);
  g.box(MID - 18, FLOOR1_Y + 1, MID_Z - 12, MID + 18, FLOOR1_Y + 3, MID_Z + 12, colors.daisStone);
  g.box(MID - 14, FLOOR1_Y + 4, MID_Z - 8, MID + 14, FLOOR1_Y + 4, MID_Z + 8, colors.trim);

  // Story 2 VIP viewing balcony slab with grand central atrium opening overlooking auction floor
  g.box(A + 5, FLOOR2_Y - 1, C + 5, B - 5, FLOOR2_Y, D_WALL - 5, colors.floorMarble);
  g.clearBox(MID - 44, FLOOR2_Y - 1, MID_Z - 32, MID + 44, FLOOR2_Y, MID_Z + 32);
  g.box(MID - 46, FLOOR2_Y + 1, MID_Z - 34, MID + 46, FLOOR2_Y + 7, MID_Z + 34, colors.trim);
  g.clearBox(MID - 44, FLOOR2_Y + 1, MID_Z - 32, MID + 44, FLOOR2_Y + 7, MID_Z + 32);

  // Story 3 Clerestory Dome Gallery & Rear Appraisal Treasury Chamber
  g.box(A + 5, FLOOR3_Y - 1, C + 5, B - 5, FLOOR3_Y, D_WALL - 5, colors.floorMarble);
  g.clearBox(MID - 36, FLOOR3_Y - 1, MID_Z - 26, MID + 36, FLOOR3_Y, MID_Z + 26);
  g.box(MID - 38, FLOOR3_Y + 1, MID_Z - 28, MID + 38, FLOOR3_Y + 7, MID_Z + 28, colors.trim);
  g.clearBox(MID - 36, FLOOR3_Y + 1, MID_Z - 26, MID + 36, FLOOR3_Y + 7, MID_Z + 26);

  // Interior structural limestone columns supporting balconies & dome ring
  for (const cx of [MID - 46, MID + 46]) {
    for (const cz of [MID_Z - 34, MID_Z, MID_Z + 34]) {
      g.box(cx - 3, FLOOR1_Y + 1, cz - 3, cx + 3, PLATE - 1, cz + 3, colors.darkStone);
      g.box(cx - 4, FLOOR1_Y + 1, cz - 4, cx + 4, FLOOR1_Y + 3, cz + 4, colors.trim);
      g.box(cx - 4, FLOOR2_Y - 3, cz - 4, cx + 4, FLOOR2_Y - 1, cz + 4, colors.trim);
      g.box(cx - 4, FLOOR3_Y - 3, cz - 4, cx + 4, FLOOR3_Y - 1, cz + 4, colors.trim);
    }
  }

  // Dual symmetric interior staircases (Floor 1 -> Floor 2 and Floor 2 -> Floor 3) along left & right aisles
  for (const sx of [-1, 1]) {
    const stX0 = sx < 0 ? A + 8 : B - 20;
    const stX1 = sx < 0 ? A + 20 : B - 8;
    for (let step = 0; step < 21; step++) {
      const y = FLOOR1_Y + 1 + step * 2;
      const z = 58 + step * 2;
      g.box(stX0, y - 1, z, stX1, y, z + 1, colors.darkStone);
    }
    g.clearBox(stX0, FLOOR2_Y - 1, 58, stX1, FLOOR2_Y, 102);

    for (let step = 0; step < 19; step++) {
      const y = FLOOR2_Y + 1 + step * 2;
      const z = 112 + step * 2;
      g.box(stX0, y - 1, z, stX1, y, z + 1, colors.darkStone);
    }
    g.clearBox(stX0, FLOOR3_Y - 1, 112, stX1, FLOOR3_Y, 152);
  }

  // Roof deck slab around central dome opening
  g.box(A - 4, PLATE - 1, C - 4, B + 4, PLATE + 1, D_WALL + 4, colors.darkStone);
  g.clearBox(MID - 48, PLATE - 1, MID_Z - 36, MID + 48, PLATE + 1, MID_Z + 36);

  // =========================================================================
  // 3. TWIN GROUNDED ROYAL TOWERS (gy = 0 .. 208, 100% SOLID TO GROUND)
  // =========================================================================
  buildGroundedRoyalTower(g, A + 4, D_WALL - 10, colors, paneRecords, bannerRecords);
  buildGroundedRoyalTower(g, B - 4, D_WALL - 10, colors, paneRecords, bannerRecords);

  // =========================================================================
  // 4. FRONT FACADE (z = D_WALL = 178): Royal Portico, Stairs, Loggia, Morningstar Pediment
  // =========================================================================
  const frontWall = wallFrame(g, 'front', D_WALL);

  // Solid grounded grand welcome staircase massif (gy = 0 .. 14) + sweeping cut-stone steps
  g.box(MID - 46, 0, D_WALL + 1, MID + 46, GRADE, D_WALL + 22, colors.foundation);
  for (let s = 0; s < 7; s++) {
    const stepY = GRADE - s;
    const z0 = D_WALL + 16 + s * 2;
    g.box(MID - 42 - s, 0, z0, MID + 42 + s, stepY, z0 + 2, colors.darkStone);
    g.box(MID - 42 - s, stepY, z0, MID + 42 + s, stepY, z0 + 1, colors.trim);
  }
  for (const sx of [-1, 1]) {
    const cx = MID + sx * 46;
    g.box(cx - 3, 0, D_WALL + 1, cx + 3, GRADE + 8, D_WALL + 28, colors.stoneFlat);
    g.box(cx - 4, GRADE + 9, D_WALL + 1, cx + 4, GRADE + 10, D_WALL + 29, colors.trim);
    g.box(cx - 2, GRADE + 11, D_WALL + 24, cx + 2, GRADE + 15, D_WALL + 28, colors.lamp, 'emissive_lamp');
    g.box(cx - 3, GRADE + 16, D_WALL + 23, cx + 3, GRADE + 17, D_WALL + 29, colors.iron, 'forged_metal');
  }

  // Front Royal Portico Arcade (4 stepped piers + 3 grand arches projecting 14 cells forward)
  const porticoZ = D_WALL + 14;
  const porticoFace = wallFrame(g, 'front', porticoZ);
  for (const px of [MID - 42, MID - 16, MID + 16, MID + 42]) {
    g.box(px - 5, 0, porticoZ - 5, px + 5, GRADE + 2, porticoZ + 5, colors.foundation);
    steppedPier(porticoFace, {
      center: px,
      base: GRADE + 2,
      spring: FLOOR2_Y - 12,
      half: 4,
      stone: colors.stoneFlat,
      trim: colors.trim,
    });
    g.box(px - 3, FLOOR2_Y - 4, D_WALL, px + 3, FLOOR2_Y, porticoZ + 2, colors.trim);
  }
  archRing(porticoFace, { center: MID, spring: FLOOR2_Y - 12, radius: 12, thickness: 4, depth: 5, stone: colors.stoneFlat, joint: colors.darkStone, key: colors.trim });
  archRing(porticoFace, { center: MID - 29, spring: FLOOR2_Y - 12, radius: 9, thickness: 4, depth: 5, stone: colors.stoneFlat, joint: colors.darkStone, key: colors.trim });
  archRing(porticoFace, { center: MID + 29, spring: FLOOR2_Y - 12, radius: 9, thickness: 4, depth: 5, stone: colors.stoneFlat, joint: colors.darkStone, key: colors.trim });

  // Portico roof terrace / 2nd-story ceremonial balcony with balustrade
  g.box(MID - 48, FLOOR2_Y - 1, D_WALL, MID + 48, FLOOR2_Y + 2, porticoZ + 5, colors.trim);
  g.box(MID - 48, FLOOR2_Y + 3, porticoZ + 2, MID + 48, FLOOR2_Y + 9, porticoZ + 4, colors.stoneFlat);
  for (let u = MID - 44; u <= MID + 44; u += 4) {
    g.clearBox(u, FLOOR2_Y + 4, porticoZ + 2, u + 1, FLOOR2_Y + 7, porticoZ + 4);
  }
  g.box(MID - 49, FLOOR2_Y + 10, porticoZ + 1, MID + 49, FLOOR2_Y + 11, porticoZ + 5, colors.trim);

  // Front main entrance walkthrough portal (mid +- 16, clear height 36 cells)
  frontWall(MID - 16, FLOOR1_Y + 1, -7, MID + 16, FLOOR1_Y + 26, 2, 0);
  for (let dx = -16; dx <= 16; dx++) {
    const arcY = Math.round(Math.sqrt(Math.max(0, 16 * 16 - dx * dx)) * 0.65);
    frontWall(MID + dx, FLOOR1_Y + 26, -7, MID + dx, FLOOR1_Y + 26 + arcY, 2, 0);
  }
  archRing(frontWall, { center: MID, spring: FLOOR1_Y + 26, radius: 16, thickness: 4, depth: 6, stone: colors.stoneFlat, joint: colors.darkStone, key: colors.gold });

  // Front 1st, 2nd & 3rd story vertical pilasters, horizontal stringcourses & arched loggia windows
  for (const px of [MID - 58, MID - 34, MID - 14, MID + 14, MID + 34, MID + 58]) {
    steppedPier(frontWall, { center: px, base: FLOOR2_Y + 2, spring: FLOOR3_Y - 2, half: 3, stone: colors.stoneFlat, trim: colors.trim });
    steppedPier(frontWall, { center: px, base: FLOOR3_Y + 2, spring: PLATE - 4, half: 3, stone: colors.stoneFlat, trim: colors.trim });
  }
  stampStringcourse(frontWall, A + 20, B - 20, FLOOR2_Y - 2, colors.stoneFlat, colors.trim, colors.darkStone);
  stampStringcourse(frontWall, A + 20, B - 20, FLOOR3_Y - 2, colors.stoneFlat, colors.trim, colors.darkStone);
  stampStringcourse(frontWall, A + 20, B - 20, PLATE - 4, colors.stoneFlat, colors.trim, colors.darkStone);

  for (const wx of [MID - 46, MID, MID + 46]) {
    const hw = wx === MID ? 8 : 6;
    stampArchedWindow(g, 'front', D_WALL, wx, FLOOR2_Y + 7, hw, 15, colors, paneRecords, false, false);
    stampArchedWindow(g, 'front', D_WALL, wx, FLOOR3_Y + 7, hw, 13, colors, paneRecords, false, false);
  }
  for (const wx of [MID - 56, MID + 56]) {
    stampArchedWindow(g, 'front', D_WALL, wx, FLOOR1_Y + 12, 6, 16, colors, paneRecords, false, false);
  }

  // Ceremonial crimson-gold heraldic banners hung on front portico & upper piers (4 more -> 6 total)
  for (const bx of [MID - 42, MID - 16, MID + 16, MID + 42]) {
    const bY = FLOOR2_Y - 5;
    porticoFace(bx - 5, bY, 2, bx + 5, bY + 1, 6, colors.iron, 'forged_metal');
    bannerRecords.push({
      x: bx,
      y: bY - 12,
      z: porticoZ + 6,
      w: 0.72,
      h: 1.9,
      tint: Math.abs(bx - MID) < 25 ? 0xb5322a : 0x992828,
    });
  }

  // Gilded Morningstar Pediment Gable above front cornice (gy = PLATE .. 154)
  for (let row = 0; row <= 22; row++) {
    const half = Math.max(2, 48 - row * 2);
    frontWall(MID - half, PLATE + row, -2, MID + half, PLATE + row, 3, row === 22 || row < 2 ? colors.trim : colors.stoneFlat);
    frontWall(MID - half - 2, PLATE + row, 2, MID - half, PLATE + row, 5, colors.trim);
    frontWall(MID + half, PLATE + row, 2, MID + half + 2, PLATE + row, 5, colors.trim);
  }
  frontWall(MID - 5, PLATE + 8, 4, MID + 5, PLATE + 12, 5, colors.gold, 'forged_metal');
  frontWall(MID - 1, PLATE + 4, 4, MID + 1, PLATE + 16, 5, colors.gold, 'forged_metal');
  frontWall(MID - 9, PLATE + 9, 4, MID + 9, PLATE + 11, 5, colors.gold, 'forged_metal');

  // =========================================================================
  // 5. REAR FACADE (z = C = 34): Treasury Escort Gate, Octagonal Apse, Barred Windows, Downspouts
  // =========================================================================
  const rearWall = wallFrame(g, 'rear', C);

  g.box(MID - 42, 0, 14, MID + 42, GRADE + 2, C, colors.foundation);
  g.box(MID - 38, GRADE + 3, 18, MID + 38, FLOOR3_Y + 4, C, colors.stoneFlat);
  g.clearBox(MID - 32, FLOOR1_Y + 1, 24, MID + 32, FLOOR3_Y, C + 6);
  for (const sx of [-1, 1]) {
    g.clearBox(MID + sx * 34, GRADE + 3, 14, MID + sx * 42, FLOOR3_Y + 4, 21);
    const bx = MID + sx * 35;
    g.box(bx - 4, 0, 18, bx + 4, FLOOR3_Y + 2, 26, colors.darkStone);
    g.box(bx - 5, FLOOR2_Y - 2, 17, bx + 5, FLOOR2_Y, 27, colors.trim);
    g.box(bx - 5, FLOOR3_Y - 2, 17, bx + 5, FLOOR3_Y, 27, colors.trim);
  }
  for (let i = 0; i <= 14; i++) {
    const shrink = i * 2;
    g.box(MID - 38 + shrink, FLOOR3_Y + 5 + i, 18 + Math.floor(i * 0.9), MID + 38 - shrink, FLOOR3_Y + 5 + i, C, i % 4 === 0 ? colors.trim : colors.copper);
  }

  const apseFace = wallFrame(g, 'rear', 18);
  apseFace(MID - 14, FLOOR1_Y + 1, -8, MID + 14, FLOOR1_Y + 24, 2, 0);
  for (let dx = -14; dx <= 14; dx++) {
    const arcY = Math.round(Math.sqrt(Math.max(0, 14 * 14 - dx * dx)) * 0.65);
    apseFace(MID + dx, FLOOR1_Y + 24, -8, MID + dx, FLOOR1_Y + 24 + arcY, 2, 0);
  }
  archRing(apseFace, { center: MID, spring: FLOOR1_Y + 24, radius: 14, thickness: 4, depth: 5, stone: colors.stoneFlat, joint: colors.darkStone, key: colors.trim });
  for (let x = MID - 12; x <= MID + 12; x += 4) {
    apseFace(x, FLOOR1_Y + 24, -2, x, FLOOR1_Y + 30, -2, colors.iron, 'forged_metal');
  }
  for (const sx of [-1, 1]) {
    apseFace(MID + sx * 19, FLOOR1_Y + 20, 1, MID + sx * 21, FLOOR1_Y + 24, 4, colors.lamp, 'emissive_lamp');
    apseFace(MID + sx * 19, FLOOR1_Y + 25, 1, MID + sx * 21, FLOOR1_Y + 26, 4, colors.iron, 'forged_metal');
  }
  for (const px of [MID - 24, MID + 24]) {
    steppedPier(apseFace, { center: px, base: GRADE + 2, spring: FLOOR2_Y - 2, half: 3, stone: colors.stoneFlat, trim: colors.trim });
    steppedPier(apseFace, { center: px, base: FLOOR2_Y + 2, spring: FLOOR3_Y - 2, half: 3, stone: colors.stoneFlat, trim: colors.trim });
  }
  stampStringcourse(apseFace, MID - 34, MID + 34, FLOOR2_Y - 2, colors.stoneFlat, colors.trim, colors.darkStone);
  stampArchedWindow(g, 'rear', 18, MID - 12, FLOOR2_Y + 7, 5, 14, colors, paneRecords, false, true);
  stampArchedWindow(g, 'rear', 18, MID + 12, FLOOR2_Y + 7, 5, 14, colors, paneRecords, false, true);

  for (const px of [A + 10, A + 36, A + 62, B - 62, B - 36, B - 10]) {
    steppedPier(rearWall, { center: px, base: GRADE + 2, spring: FLOOR2_Y - 2, half: 3, stone: colors.stoneFlat, trim: colors.trim });
    steppedPier(rearWall, { center: px, base: FLOOR2_Y + 2, spring: FLOOR3_Y - 2, half: 3, stone: colors.stoneFlat, trim: colors.trim });
    steppedPier(rearWall, { center: px, base: FLOOR3_Y + 2, spring: PLATE - 4, half: 3, stone: colors.stoneFlat, trim: colors.trim });
  }
  stampStringcourse(rearWall, A + 2, B - 2, FLOOR2_Y - 2, colors.stoneFlat, colors.trim, colors.darkStone);
  stampStringcourse(rearWall, A + 2, B - 2, FLOOR3_Y - 2, colors.stoneFlat, colors.trim, colors.darkStone);
  stampStringcourse(rearWall, A + 2, B - 2, PLATE - 4, colors.stoneFlat, colors.trim, colors.darkStone);

  for (const wx of [A + 23, A + 49, B - 49, B - 23]) {
    stampArchedWindow(g, 'rear', C, wx, FLOOR1_Y + 14, 5, 14, colors, paneRecords, false, true);
    stampArchedWindow(g, 'rear', C, wx, FLOOR2_Y + 8, 5, 14, colors, paneRecords, false, true);
    stampArchedWindow(g, 'rear', C, wx, FLOOR3_Y + 7, 5, 12, colors, paneRecords, false, true);
  }
  stampArchedWindow(g, 'rear', C, MID - 22, FLOOR3_Y + 7, 6, 13, colors, paneRecords, false, true);
  stampArchedWindow(g, 'rear', C, MID + 22, FLOOR3_Y + 7, 6, 13, colors, paneRecords, false, true);

  for (const dx of [A + 12, B - 12]) {
    rearWall(dx - 1, GRADE + 2, 1, dx + 1, PLATE, 3, colors.darkStone);
    rearWall(dx - 3, GRADE, 1, dx + 3, GRADE + 2, 6, colors.foundation);
    for (let y = GRADE + 10; y <= PLATE - 6; y += 14) {
      rearWall(dx - 2, y, 1, dx + 2, y + 1, 4, colors.iron, 'forged_metal');
    }
  }
  rearWall(A - 2, PLATE - 2, 1, B + 2, PLATE, 6, colors.trim);
  rearWall(A - 3, PLATE + 1, 1, B + 3, PLATE + 3, 9, colors.slate);
  for (let u = A + 4; u <= B - 4; u += 8) {
    rearWall(u, PLATE - 6, 1, u + 2, PLATE - 3, 5, colors.wood);
  }

  // =========================================================================
  // 6. LEFT & RIGHT FACADES (x = A = 24, x = B = 224): Arcade, Buttresses, VIP Bays, Dormers, Lamps
  // =========================================================================
  const sideBayCenters = [52, 82, 112, 142];
  const sidePierZ = [38, 67, 97, 127, 156];

  for (const face of ['left', 'right']) {
    const plane = face === 'left' ? A : B;
    const sWall = wallFrame(g, face, plane);

    stampStringcourse(sWall, C + 2, D_WALL - 14, FLOOR2_Y - 2, colors.stoneFlat, colors.trim, colors.darkStone);
    stampStringcourse(sWall, C + 2, D_WALL - 14, FLOOR3_Y - 2, colors.stoneFlat, colors.trim, colors.darkStone);
    stampStringcourse(sWall, C + 2, D_WALL - 14, PLATE - 4, colors.stoneFlat, colors.trim, colors.darkStone);

    for (const pz of sidePierZ) {
      steppedPier(sWall, { center: pz, base: GRADE + 2, spring: FLOOR2_Y - 10, half: 3, stone: colors.stoneFlat, trim: colors.trim });
      steppedPier(sWall, { center: pz, base: FLOOR2_Y + 2, spring: FLOOR3_Y - 2, half: 3, stone: colors.stoneFlat, trim: colors.trim });
      steppedPier(sWall, { center: pz, base: FLOOR3_Y + 2, spring: PLATE - 4, half: 3, stone: colors.stoneFlat, trim: colors.trim });
    }

    for (const bz of sideBayCenters) {
      sWall(bz - 9, FLOOR1_Y + 3, -3, bz + 9, FLOOR2_Y - 12, 1, colors.darkStone);
      archRing(sWall, { center: bz, spring: FLOOR2_Y - 12, radius: 9, thickness: 3, depth: 5, stone: colors.stoneFlat, joint: colors.darkStone, key: colors.trim });
      stampArchedWindow(g, face, plane, bz, FLOOR1_Y + 12, 6, 13, colors, paneRecords, true, false);
      stampVipBayWindow(g, face, plane, bz, FLOOR2_Y + 4, colors, paneRecords);
      stampArchedWindow(g, face, plane, bz, FLOOR3_Y + 7, 6, 12, colors, paneRecords, true, false);
    }

    for (const lz of [67, 97, 127]) {
      sWall(lz - 1, FLOOR2_Y - 8, 2, lz + 1, FLOOR2_Y - 7, 7, colors.iron, 'forged_metal');
      sWall(lz - 1, FLOOR2_Y - 12, 4, lz + 1, FLOOR2_Y - 9, 6, colors.lamp, 'emissive_lamp');
      sWall(lz - 2, FLOOR2_Y - 13, 3, lz + 2, FLOOR2_Y - 13, 7, colors.iron, 'forged_metal');
    }

    sWall(C - 2, PLATE - 2, 1, D_WALL - 14, PLATE, 6, colors.trim);
    for (let ry = 0; ry < 14; ry++) {
      sWall(C - 2, PLATE + 1 + ry, 8 - ry, D_WALL - 14, PLATE + 1 + ry, 9 - ry, ry % 4 === 0 ? colors.copper : colors.slate);
    }
    for (const dz of [68, 124]) {
      sWall(dz - 7, PLATE + 1, -2, dz + 7, PLATE + 14, 4, colors.stoneFlat);
      sWall(dz - 4, PLATE + 3, -4, dz + 4, PLATE + 11, 5, 0);
      sWall(dz - 5, PLATE + 2, 3, dz + 5, PLATE + 2, 5, colors.trim);
      sWall(dz, PLATE + 3, 2, dz, PLATE + 11, 2, colors.wood);
      for (let gRow = 0; gRow <= 7; gRow++) {
        const hw = Math.max(1, 8 - gRow);
        sWall(dz - hw, PLATE + 13 + gRow, -3, dz + hw, PLATE + 13 + gRow, 6, gRow === 7 ? colors.copper : colors.slate);
      }
      const sign = face === 'left' ? -1 : 1;
      paneRecords.push({
        x: plane + sign * 1,
        y: PLATE + 7,
        z: dz,
        w: 8 * VS,
        h: 8 * VS,
        isSide: true,
        tint: 0xa2c6d4,
      });
    }
  }

  // =========================================================================
  // 7. STEPPED VAULTED DOME & MORNINGSTAR LANTERN CUPOLA (gy = 130 .. 216)
  // =========================================================================
  buildSteppedVaultDome(g, colors, paneRecords);

  // =========================================================================
  // 8. CONVERT GLASS PANES & CLOTH BANNERS TO MEASURED LOCAL METER SPACE
  // =========================================================================
  const getOccupiedBounds = (gridObj) => {
    const { dimX, dimY, dimZ, cells } = gridObj;
    let minX = dimX, maxX = -1, minY = dimY, maxY = -1, minZ = dimZ, maxZ = -1;
    const strideY = dimX * dimZ;
    for (let y = 0; y < dimY; y++) {
      const yOff = y * strideY;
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
    return { minX, maxX, minY, maxY, minZ, maxZ };
  };
  const baseBox = getOccupiedBounds(fg);
  const baseCenterX = (baseBox.minX + baseBox.maxX + 1) * 0.5;
  const baseCenterZ = (baseBox.minZ + baseBox.maxZ + 1) * 0.5;
  const toLocal = (x, y, z) => [
    +(((x + 0.5) * SCALE + OX - baseCenterX) * VS).toFixed(4),
    +(((y + 0.5) * SCALE - baseBox.minY - FINE_GRADE) * VS).toFixed(4),
    +(((z + 0.5) * SCALE + OZ - baseCenterZ) * VS).toFixed(4),
  ];

  const isLod1 = (ctx.lodLevel ?? 0) >= 1;
  const glassPanes = isLod1
    ? []
    : paneRecords.map((p) => ({
        position: toLocal(p.x, p.y, p.z),
        size: [+(p.w * SCALE).toFixed(4), +(p.h * SCALE).toFixed(4)],
        ...(p.isSide ? { rotation: [0, Math.PI / 2, 0] } : {}),
        tint: p.tint,
      }));

  const clothParts = isLod1
    ? []
    : bannerRecords.map((b, idx) => ({
        position: toLocal(b.x, b.y, b.z),
        size: [b.w, b.h],
        tint: b.tint,
        pin: 'top',
        amplitude: 0.055,
        phase: idx * 0.7,
      }));

  const shellSpec = Object.freeze({
    id,
    stories: 3,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: facadePlan,
    groundedTowers: 2,
    glassPaneCount: paneRecords.length,
    bannerCount: bannerRecords.length,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * VS).toFixed(5),
    skirtStyle: 'stepped_royal_ashlar_plinth',
    towersGroundedToZero: true,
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
  const attachPart = (partGrid, offX, offY, partSuffix) => {
    const pb = getOccupiedBounds(partGrid);
    if (pb.maxX < pb.minX) return;
    const partHandle = buildCraftAssetHandle(`${id}_${partSuffix}`, partGrid, { lodLevel: ctx.lodLevel ?? 0 });
    const partCenterX = (pb.minX + pb.maxX + 1) * 0.5;
    const partCenterZ = (pb.minZ + pb.maxZ + 1) * 0.5;
    const dx = (offX + partCenterX - baseCenterX) * VS;
    const dy = (offY + pb.minY - baseBox.minY) * VS;
    const dz = (partCenterZ - baseCenterZ) * VS;
    for (const buf of partHandle.object3D?.buffers ?? []) {
      const pos = buf.positions;
      for (let i = 0; i < pos.length; i += 3) {
        pos[i] += dx;
        pos[i + 1] += dy;
        pos[i + 2] += dz;
      }
      handle.object3D.buffers.push(buf);
    }
    for (const ch of partHandle.object3D?.children ?? []) {
      handle.object3D.children.push(ch);
    }
    if (partHandle.bounds) {
      handle.bounds.min.x = Math.min(handle.bounds.min.x, partHandle.bounds.min.x + dx);
      handle.bounds.max.x = Math.max(handle.bounds.max.x, partHandle.bounds.max.x + dx);
      handle.bounds.min.y = Math.min(handle.bounds.min.y, partHandle.bounds.min.y + dy);
      handle.bounds.max.y = Math.max(handle.bounds.max.y, partHandle.bounds.max.y + dy);
      handle.bounds.min.z = Math.min(handle.bounds.min.z, partHandle.bounds.min.z + dz);
      handle.bounds.max.z = Math.max(handle.bounds.max.z, partHandle.bounds.max.z + dz);
    }
  };
  attachPart(eastFg, 256, 0, 'east');
  attachPart(topFg, 0, 256, 'top');
  attachPart(eastTopFg, 256, 256, 'east_top');

  return shiftHandleY(handle, MIN_Y);
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0.5313,"y":0,"z":8.25},"yaw":0},"contactLocal":{"position":{"x":0.5313,"y":0,"z":7.35},"yaw":0},"exitLocal":{"position":{"x":0.5313,"y":0,"z":8.25},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.2537,"y":0,"z":-0.375},"yaw":3.1416},"contactLocal":{"position":{"x":-1.2537,"y":0,"z":-1.125},"yaw":3.1416},"exitLocal":{"position":{"x":-1.2537,"y":0,"z":-0.375},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":2.3163,"y":0,"z":1.425},"yaw":3.1416},"contactLocal":{"position":{"x":2.3163,"y":0,"z":0.675},"yaw":3.1416},"exitLocal":{"position":{"x":2.3163,"y":0,"z":1.425},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":2.3163,"y":0,"z":-0.65},"yaw":3.1416},"contactLocal":{"position":{"x":2.3163,"y":0,"z":-1.35},"yaw":3.1416},"exitLocal":{"position":{"x":2.3163,"y":0,"z":-0.65},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0.5313,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0.5313,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0.5313,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0.5313,0,7.35]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.2537,0,-1.125],"domain":"cooking"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[2.3163,0,0.675]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[2.3163,0,-1.35],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0.5313,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[17.8001,16.8,15.8],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.6176,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-3.1008,0,0],"yaw":0,"sizeM":[0.93,2.95,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.6176,0,0],"yaw":0,"sizeM":[0.93,2.95,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,2.75,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-3.1008,"z":0,"hx":3.3592,"hz":5.7,"floorY":0,"ceiling":2.6},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":3.3992,"z":0,"hx":3.0608,"hz":5.7,"floorY":0,"ceiling":2.6},{"roomId":"f1_guest_gallery","floorId":1,"kind":"storage","x":-3.1008,"z":0,"hx":3.3592,"hz":5.7,"floorY":2.75,"ceiling":3.25},{"roomId":"f1_keeper_quarters","floorId":1,"kind":"bedroom","x":3.3992,"z":0,"hx":3.0608,"hz":5.7,"floorY":2.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.4212,0,0],[1.8688,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_guest_gallery","to":"f1_keeper_quarters","points":[[-1.4212,2.75,0],[1.8688,2.75,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_common_room","to":"f1_guest_gallery"}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-3.1008,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[3.3992,0,0]},{"id":"target_f1_guest_gallery","kind":"room","at":[-3.1008,2.75,0]},{"id":"target_f1_keeper_quarters","kind":"room","at":[3.3992,2.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,2.75,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-3.6176,"z":0,"hx":2.8424,"hz":5.7,"floorY":0,"ceiling":2.6},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":2.8824,"z":0,"hx":3.5776,"hz":5.7,"floorY":0,"ceiling":2.6},{"roomId":"f1_guest_gallery","floorId":1,"kind":"storage","x":-3.6176,"z":0,"hx":2.8424,"hz":5.7,"floorY":2.75,"ceiling":3.25},{"roomId":"f1_keeper_quarters","floorId":1,"kind":"bedroom","x":2.8824,"z":0,"hx":3.5776,"hz":5.7,"floorY":2.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-2.1964,0,0],[1.0936,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_guest_gallery","to":"f1_keeper_quarters","points":[[-2.1964,2.75,0],[1.0936,2.75,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_common_room","to":"f1_guest_gallery"}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-3.6176,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[2.8824,0,0]},{"id":"target_f1_guest_gallery","kind":"room","at":[-3.6176,2.75,0]},{"id":"target_f1_keeper_quarters","kind":"room","at":[2.8824,2.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
