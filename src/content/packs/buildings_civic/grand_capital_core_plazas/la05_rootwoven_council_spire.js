/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la05_rootwoven_council_spire.js
 * Session 4 LA05 Batch B #7: `c9_cap_wb_rootwoven_council_spire` (盘根议政厅).
 * Authentic 3-story walkable sylvan white-stone and root-woven council spire
 * (`VS = 5/64`, `GRADE = 14`, `minY = -1.09375m`) with intertwined root-and-ashlar
 * buttresses, pointed-arch lattice tall windows, cantilevered Story 2 and Story 3
 * canopy viewing galleries with leaf-motif railings, tiered verdigris-copper spire,
 * warm forest lanterns, 34 transparent glass panes, and 8 verdant ceremonial banners.
 */

import { buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_cap_wb_rootwoven_council_spire';

const OLD_VS = 5 / 64;
const VS = 0.0625; // 16 voxels/m
const SCALE = 1.12; // Uniform 0.0625m scale trimmed cleanly below 330k LOD0 mega cap

function createScaledGrid(fg, topFg, s, dimX, dimY, dimZ) {
  const s0 = (v) => Math.round(v * s);
  const s1 = (v, p0) => Math.max(p0, Math.round((v + 1) * s) - 1);
  const SPLIT_Y = 256;
  function writeRange(fx0, fy0, fz0, fx1, fy1, fz1, colorOrPaint, materialKey) {
    if (fy0 < SPLIT_Y) {
      const lo1 = Math.min(SPLIT_Y - 1, fy1);
      if (materialKey !== undefined) fg.box(fx0, fy0, fz0, fx1, lo1, fz1, colorOrPaint, materialKey);
      else fg.box(fx0, fy0, fz0, fx1, lo1, fz1, colorOrPaint);
    }
    if (topFg && fy1 >= SPLIT_Y) {
      const hi0 = Math.max(0, fy0 - SPLIT_Y);
      const hi1 = fy1 - SPLIT_Y;
      if (materialKey !== undefined) topFg.box(fx0, hi0, fz0, fx1, hi1, fz1, colorOrPaint, materialKey);
      else topFg.box(fx0, hi0, fz0, fx1, hi1, fz1, colorOrPaint);
    }
  }
  function clearRange(fx0, fy0, fz0, fx1, fy1, fz1) {
    if (fy0 < SPLIT_Y) fg.clearBox(fx0, fy0, fz0, fx1, Math.min(SPLIT_Y - 1, fy1), fz1);
    if (topFg && fy1 >= SPLIT_Y) topFg.clearBox(fx0, Math.max(0, fy0 - SPLIT_Y), fz0, fx1, fy1 - SPLIT_Y, fz1);
  }
  return {
    dimX,
    dimY,
    dimZ,
    w: dimX,
    h: dimY,
    d: dimZ,
    width: dimX,
    height: dimY,
    depth: dimZ,
    voxelSizeMeters: fg.voxelSizeMeters,
    box(x0, y0, z0, x1, y1, z1, colorOrPaint, materialKey) {
      const fx0 = s0(x0), fy0 = s0(y0), fz0 = s0(z0);
      const fx1 = s1(x1, fx0), fy1 = s1(y1, fy0), fz1 = s1(z1, fz0);
      writeRange(fx0, fy0, fz0, fx1, fy1, fz1, colorOrPaint, materialKey);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const fx0 = s0(x0), fy0 = s0(y0), fz0 = s0(z0);
      const fx1 = s1(x1, fx0), fy1 = s1(y1, fy0), fz1 = s1(z1, fz0);
      clearRange(fx0, fy0, fz0, fx1, fy1, fz1);
    },
    set(x, y, z, colorOrPaint, materialKey) {
      const fx0 = s0(x), fy0 = s0(y), fz0 = s0(z);
      const fx1 = s1(x, fx0), fy1 = s1(y, fy0), fz1 = s1(z, fz0);
      writeRange(fx0, fy0, fz0, fx1, fy1, fz1, colorOrPaint, materialKey);
    },
    clear(x, y, z) {
      const fx0 = s0(x), fy0 = s0(y), fz0 = s0(z);
      const fx1 = s1(x, fx0), fy1 = s1(y, fy0), fz1 = s1(z, fz0);
      clearRange(fx0, fy0, fz0, fx1, fy1, fz1);
    },
    get(x, y, z) {
      const fy = s0(y);
      if (fy >= SPLIT_Y && topFg) return topFg.get(s0(x), fy - SPLIT_Y, s0(z));
      return fg.get(s0(x), fy, s0(z));
    },
  };
}

const W = 200;
const H = 236;
const D = 200;

const A = 34;
const B = 166;
const C = 34;
const D_WALL = 166;
const MID = 100;

const GRADE = 14;
const FLOOR2 = 56; // Story 1 slab top at 56, clear height 14..54 (40 cells = 3.125m)
const FLOOR3 = 98; // Story 2 slab top at 98, clear height 56..96 (40 cells = 3.125m)
const PLATE = 138; // Story 3 wall plate at 138, clear height 98..138 (40 cells = 3.125m)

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
  shortName: 'rootwoven_council_spire',
  category: 'complex',
  stories: 3,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
});

// Semantic material surface craft (paint()-backed; course-aligned on mega-spire expanses for <=335k LOD0 budget):
// stone_masonry: coursedLimestone; timber_frame: heartwoodBark, parquetFloor; roof_tile: verdigrisRoof; forged_metal: solidTone
function coursedLimestone(lowHex, highHex) {
  const pLo = paint('ashlar', lowHex);
  const pHi = paint('ashlar', highHex);
  const cLo = pLo(0, 0, 0);
  const cHi = pHi(0, 16, 0);
  return (x, y) => (((y >> 6) & 1) ? cHi : cLo);
}

function heartwoodBark(baseHex) {
  const c = paint('timber', baseHex)(0, 0, 0);
  return () => c;
}

function verdigrisRoof(baseHex) {
  const p = paint('tile', baseHex);
  const c0 = p(0, 0, 0);
  const c1 = p(0, 8, 0);
  return (x, y) => (((y >> 5) & 1) ? c1 : c0);
}

function solidTone(baseHex) {
  const c = paint('metal', baseHex)(0, 0, 0);
  return () => c;
}

function parquetFloor(baseHex) {
  const c = paint('timber', baseHex)(0, 0, 0);
  return () => c;
}

function measureOccupied(g) {
  const { cells, dimX, dimY, dimZ } = g;
  const strideY = dimX * dimZ;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x] !== 0) {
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
}

function makeMapper(g, gradeCells) {
  const occ = measureOccupied(g);
  const vs = g.voxelSizeMeters;
  const midX = (occ.minX + occ.maxX + 1) * 0.5;
  const midZ = (occ.minZ + occ.maxZ + 1) * 0.5;
  return {
    occ,
    vs,
    toX: (c) => +(((c + 0.5) * SCALE - midX) * vs).toFixed(4),
    toY: (c) => +(((c + 0.5) * SCALE - gradeCells) * vs).toFixed(4),
    toZ: (c) => +(((c + 0.5) * SCALE - midZ) * vs).toFixed(4),
    sizeW: +((occ.maxX - occ.minX + 1) * vs).toFixed(4),
    sizeD: +((occ.maxZ - occ.minZ + 1) * vs).toFixed(4),
    minYM: +(-(gradeCells * vs)).toFixed(5),
  };
}

function stampOctagonalRing(g, cx, cz, y0, y1, radius, wallThick, fn) {
  const cut = Math.floor(radius * 1.43);
  const innerR = wallThick > 0 ? radius - wallThick : -1;
  const innerCut = innerR > 0 ? Math.floor(innerR * 1.43) : -1;
  for (let dz = -radius; dz <= radius; dz += 1) {
    const az = Math.abs(dz);
    for (let dx = -radius; dx <= radius; dx += 1) {
      const ax = Math.abs(dx);
      const man = ax + az;
      if (man > cut) continue;
      if (innerR > 0 && ax <= innerR && az <= innerR && man <= innerCut) continue;
      g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, fn);
    }
  }
}

function stampRootRib(g, x0, y0, z0, x1, y1, z1, halfW, rootFn) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1);
  for (let i = 0; i <= steps; i += 3) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    g.box(x - halfW, y - 1, z - halfW, x + halfW, y + 1, z + halfW, rootFn);
  }
}

function stampForestLantern(g, cx, baseY, cz, woodFn, copperFn) {
  g.box(cx - 1, baseY, cz - 1, cx + 1, baseY + 7, cz + 1, woodFn);
  g.box(cx - 2, baseY + 7, cz - 2, cx + 2, baseY + 8, cz + 2, copperFn);
  g.box(cx - 1, baseY + 9, cz - 1, cx + 1, baseY + 12, cz + 1, 0xffd27a, 'emissive_lamp');
  g.box(cx - 2, baseY + 13, cz - 2, cx + 2, baseY + 14, cz + 2, copperFn);
  g.box(cx, baseY + 15, cz, cx, baseY + 16, cz, copperFn);
}

function cutLatticeLancet(
  g,
  glassSpecs,
  { axis, wallOuter, inwardSign, centerU, y0, halfU = 7, height = 22, frameFn, latticeFn, sillFn, tint = 0xc6e2d9 }
) {
  const d0 = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const d1 = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const archSpan = Math.floor(halfU * 1.2);
  const archY = y0 + height - archSpan;
  const mullionPlane = wallOuter + inwardSign * 1;
  const trimOut = wallOuter - inwardSign * 2;
  const sillOut = wallOuter - inwardSign * 3;
  const barMid = y0 + Math.floor(height * 0.48);

  if (axis === 'z') {
    for (let u = u0; u <= u1; u += 1) {
      const du = Math.abs(u - centerU) / halfU;
      const top = archY + Math.round((1 - du * du * 0.88) * archSpan);
      g.clearBox(u, y0, d0, u, top, d1);
      g.box(u, top + 1, Math.min(trimOut, wallOuter), u, top + 2, Math.max(trimOut, wallOuter), frameFn);
    }
    g.box(u0 - 2, y0 - 2, Math.min(sillOut, wallOuter), u1 + 2, y0 - 1, Math.max(sillOut, wallOuter), sillFn);
    g.box(u0 - 2, y0, Math.min(trimOut, wallOuter), u0 - 1, archY + 1, Math.max(trimOut, wallOuter), frameFn);
    g.box(u1 + 1, y0, Math.min(trimOut, wallOuter), u1 + 2, archY + 1, Math.max(trimOut, wallOuter), frameFn);
    g.box(centerU, y0, mullionPlane, centerU, y0 + height - 2, mullionPlane, latticeFn);
    g.box(u0, barMid, mullionPlane, u1, barMid, mullionPlane, latticeFn);

    glassSpecs.push({
      axis: 'z',
      cellX: centerU + 0.5,
      cellY: y0 + height * 0.45,
      cellZ: wallOuter + inwardSign * 2.2 + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height - 3,
      tint,
    });
  } else {
    for (let u = u0; u <= u1; u += 1) {
      const du = Math.abs(u - centerU) / halfU;
      const top = archY + Math.round((1 - du * du * 0.88) * archSpan);
      g.clearBox(d0, y0, u, d1, top, u);
      g.box(Math.min(trimOut, wallOuter), top + 1, u, Math.max(trimOut, wallOuter), top + 2, u, frameFn);
    }
    g.box(Math.min(sillOut, wallOuter), y0 - 2, u0 - 2, Math.max(sillOut, wallOuter), y0 - 1, u1 + 2, sillFn);
    g.box(Math.min(trimOut, wallOuter), y0, u0 - 2, Math.max(trimOut, wallOuter), archY + 1, u0 - 1, frameFn);
    g.box(Math.min(trimOut, wallOuter), y0, u1 + 1, Math.max(trimOut, wallOuter), archY + 1, u1 + 2, frameFn);
    g.box(mullionPlane, y0, centerU, mullionPlane, y0 + height - 2, centerU, latticeFn);
    g.box(mullionPlane, barMid, u0, mullionPlane, barMid, u1, latticeFn);

    glassSpecs.push({
      axis: 'x',
      cellX: wallOuter + inwardSign * 2.2 + 0.5,
      cellY: y0 + height * 0.45,
      cellZ: centerU + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height - 3,
      tint,
    });
  }
}

function buildInteriorMeta(mapper) {
  const story1H = +((FLOOR2 - 2 - GRADE) * VS).toFixed(4); // 3.125m
  const story2H = +((FLOOR3 - 2 - FLOOR2) * VS).toFixed(4); // 3.125m
  const story3H = +((PLATE - FLOOR3) * VS).toFixed(4); // 3.125m

  const roomCx = mapper.toX(MID);
  const roomCz = mapper.toZ(MID);
  const roomHx = +(((B - A - 10) * 0.5) * VS).toFixed(4);
  const roomHz = +(((D_WALL - C - 10) * 0.5) * VS).toFixed(4);

  return Object.freeze({
    plan: facadePlan,
    storyHeightsMeters: Object.freeze([story1H, story2H, story3H]),
    door: Object.freeze({
      x: mapper.toX(MID),
      y: 0,
      z: mapper.toZ(D_WALL),
      widthM: +(24 * VS).toFixed(4),
      heightM: +(32 * VS).toFixed(4),
    }),
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        name: '一层盘根穹顶迎宾厅',
        story: 1,
        floorY: 0,
        heightM: story1H,
        center: Object.freeze({ x: roomCx, y: 0, z: roomCz }),
        halfExtents: Object.freeze({ x: roomHx, y: +(story1H * 0.5).toFixed(4), z: roomHz }),
        features: Object.freeze(['盘根石柱环列', '林纹石阶主门廊', '中庭星叶地徽', '西翼登阁木石阶梯']),
      }),
      Object.freeze({
        roomId: 2,
        name: '二层长老圆桌议政环廊',
        story: 2,
        floorY: +((FLOOR2 - GRADE) * VS).toFixed(4),
        heightM: story2H,
        center: Object.freeze({ x: roomCx, y: +((FLOOR2 - GRADE) * VS).toFixed(4), z: roomCz }),
        halfExtents: Object.freeze({ x: roomHx, y: +(story2H * 0.5).toFixed(4), z: roomHz }),
        features: Object.freeze(['长老白橡圆桌', '八席弧形议政长椅', '四向树冠观礼木廊', '东翼登顶木石阶梯']),
      }),
      Object.freeze({
        roomId: 3,
        name: '三层星叶观天阁',
        story: 3,
        floorY: +((FLOOR3 - GRADE) * VS).toFixed(4),
        heightM: story3H,
        center: Object.freeze({ x: roomCx, y: +((FLOOR3 - GRADE) * VS).toFixed(4), z: roomCz }),
        halfExtents: Object.freeze({ x: roomHx, y: +(story3H * 0.5).toFixed(4), z: roomHz }),
        features: Object.freeze(['青铜星象议政台', '八角高窗采光穹顶', '顶层叶纹观星木廊', '翠铜尖顶采光鼓座']),
      }),
    ]),
  });
}

export const interiorMeta = buildInteriorMeta({
  toX: (c) => +((c - MID) * VS).toFixed(4),
  toY: (c) => +((c - GRADE) * VS).toFixed(4),
  toZ: (c) => +((c - MID) * VS).toFixed(4),
});

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const fg = grid(Math.round(W * SCALE), 256, Math.round(D * SCALE), VS);
  const topFg = grid(Math.round(W * SCALE), 48, Math.round(D * SCALE), VS);
  const g = createScaledGrid(fg, topFg, SCALE, W, H, D);
  const glassSpecs = [];

  // Palette: sylvan pale limestone + ancient woven heartwood + verdigris copper + gold accents
  const plinthStone = coursedLimestone(0x888b82, 0xa2a59b);
  const paleAshlar = coursedLimestone(0xc8c7bc, 0xdddcd0);
  const upperMarble = coursedLimestone(0xd5d4c8, 0xe7e6db);
  const trimStone = solidTone(0xeae9df);
  const jointStone = solidTone(0x9a9c92);
  const ancientRoot = heartwoodBark(0x5b422d);
  const carvedWood = heartwoodBark(0x7c5b3c);
  const paleOak = parquetFloor(0xb4966e);
  const slateFloor = parquetFloor(0x9a9c91);
  const verdigrisCopper = verdigrisRoof(0x4a8274);
  const deepCopper = verdigrisRoof(0x366459);
  const bronzeTrim = solidTone(0x8a6d3b);
  const giltLeaf = solidTone(0xcba34c);
  const mossStone = coursedLimestone(0x5f745c, 0x768c70);

  // 1. Deep grounded plinth (y = 0..GRADE, 100% solid to gy = 0)
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D_WALL + 4, plinthStone);
  g.box(A - 12, 0, C + 12, B + 12, GRADE, D_WALL - 12, plinthStone);
  g.box(A + 12, 0, C - 12, B - 12, GRADE, D_WALL + 12, plinthStone);

  // Front and rear ceremonial approach terraces grounded to gy = 0
  g.box(MID - 24, 0, D_WALL + 4, MID + 24, GRADE, D_WALL + 16, plinthStone);
  g.box(MID - 20, 0, D_WALL + 16, MID + 20, GRADE - 4, D_WALL + 21, plinthStone);
  g.box(MID - 18, 0, D_WALL + 21, MID + 18, GRADE - 8, D_WALL + 25, plinthStone);
  g.box(MID - 18, 0, C - 16, MID + 18, GRADE, C - 4, plinthStone);
  g.box(MID - 15, 0, C - 21, MID + 15, GRADE - 5, C - 16, plinthStone);

  // Intertwined ancient surface roots anchoring the plinth into the earth (y = 0..GRADE+4)
  for (const [rx, rz] of [
    [A - 4, D_WALL + 4],
    [B + 4, D_WALL + 4],
    [A - 4, C - 4],
    [B + 4, C - 4],
  ]) {
    const sx = rx < MID ? -1 : 1;
    const sz = rz < MID ? -1 : 1;
    stampOctagonalRing(g, rx, rz, 0, GRADE + 2, 11, 0, plinthStone);
    stampRootRib(g, rx, GRADE + 4, rz, rx + sx * 10, 2, rz + sz * 10, 2, ancientRoot);
    stampRootRib(g, rx, GRADE + 3, rz, rx + sx * 12, 2, rz - sz * 2, 2, ancientRoot);
    stampRootRib(g, rx, GRADE + 3, rz, rx - sx * 2, 2, rz + sz * 12, 2, ancientRoot);
  }

  // 2. Main 3-story structural shell (5-cell thick white limestone walls)
  g.box(A, GRADE, C, B, FLOOR2, D_WALL, paleAshlar);
  g.box(A, FLOOR2 + 1, C, B, PLATE, D_WALL, upperMarble);

  // Carve authentic walkable interiors for all 3 stories
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, FLOOR2 - 2, D_WALL - 5);
  g.clearBox(A + 5, FLOOR2 + 1, C + 5, B - 5, FLOOR3 - 2, D_WALL - 5);
  g.clearBox(A + 5, FLOOR3 + 1, C + 5, B - 5, PLATE - 1, D_WALL - 5);

  // Floor finishes for all 3 stories
  g.box(A + 5, GRADE, C + 5, B - 5, GRADE, D_WALL - 5, slateFloor);
  g.box(A + 5, FLOOR2 - 1, C + 5, B - 5, FLOOR2, D_WALL - 5, paleOak);
  g.box(A + 5, FLOOR3 - 1, C + 5, B - 5, FLOOR3, D_WALL - 5, paleOak);
  // Central star-leaf floor medallion on Story 1
  stampOctagonalRing(g, MID, MID, GRADE, GRADE, 18, 2, giltLeaf);
  stampOctagonalRing(g, MID, MID, GRADE, GRADE, 10, 0, mossStone);

  // 3. Four corner root-woven octagonal buttress-turrets (grounded to gy = 0)
  const corners = [
    [A + 2, C + 2],
    [B - 2, C + 2],
    [A + 2, D_WALL - 2],
    [B - 2, D_WALL - 2],
  ];
  for (const [tx, tz] of corners) {
    stampOctagonalRing(g, tx, tz, 0, GRADE + 2, 12, 0, plinthStone);
    stampOctagonalRing(g, tx, tz, GRADE + 3, FLOOR2 + 2, 10, 3, paleAshlar);
    stampOctagonalRing(g, tx, tz, FLOOR2 + 3, PLATE + 4, 9, 3, upperMarble);
    // Woven ancient roots spiraling up the corner turret
    for (let y = GRADE; y <= PLATE; y += 8) {
      const ang = (y - GRADE) * 0.09 + (tx < MID ? 0 : Math.PI);
      const rx = tx + Math.round(Math.cos(ang) * 9);
      const rz = tz + Math.round(Math.sin(ang) * 9);
      g.box(rx - 2, y, rz - 2, rx + 2, y + 7, rz + 2, ancientRoot);
    }
    // Turret cornice + slender verdigris conical pinnacle
    stampOctagonalRing(g, tx, tz, PLATE + 4, PLATE + 6, 11, 2, trimStone);
    for (let dy = 0; dy <= 24; dy += 2) {
      const r = Math.max(1, Math.round(10 * (1 - dy / 25)));
      stampOctagonalRing(g, tx, tz, PLATE + 7 + dy, PLATE + 8 + dy, r, 0, dy % 6 === 0 ? bronzeTrim : verdigrisCopper);
    }
    g.box(tx, PLATE + 32, tz, tx, PLATE + 38, tz, giltLeaf);
  }

  // 4. Four-sided wall frames, string courses, and root-woven stepped piers
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);
  const allStamps = [frontStamp, rearStamp, leftStamp, rightStamp];

  const buttressU = [A + 22, A + 48, B - 48, B - 22];
  for (const stamp of allStamps) {
    stamp(A + 12, GRADE, 0, B - 12, GRADE + 2, 3, trimStone);
    stamp(A + 12, FLOOR2 - 2, 0, B - 12, FLOOR2, 3, trimStone);
    stamp(A + 12, FLOOR3 - 2, 0, B - 12, FLOOR3, 3, trimStone);
    stamp(A + 12, PLATE - 3, 0, B - 12, PLATE, 4, trimStone);
    for (const u of buttressU) {
      steppedPier(stamp, { center: u, base: 0, spring: FLOOR2 - 2, half: 4, stone: paleAshlar, trim: trimStone });
      steppedPier(stamp, { center: u, base: FLOOR2, spring: FLOOR3 - 2, half: 3, stone: upperMarble, trim: trimStone });
      steppedPier(stamp, { center: u, base: FLOOR3, spring: PLATE - 3, half: 2, stone: upperMarble, trim: trimStone });
    }
  }

  // Intertwined root tendrils climbing each stone buttress across all 4 faces
  for (const u of buttressU) {
    stampRootRib(g, u - 2, 2, D_WALL + 6, u + 2, FLOOR2, D_WALL + 4, 1, ancientRoot);
    stampRootRib(g, u + 2, FLOOR2, D_WALL + 4, u - 1, PLATE - 4, D_WALL + 3, 1, ancientRoot);
    stampRootRib(g, u + 2, 2, C - 6, u - 2, FLOOR2, C - 4, 1, ancientRoot);
    stampRootRib(g, u - 2, FLOOR2, C - 4, u + 1, PLATE - 4, C - 3, 1, ancientRoot);
    stampRootRib(g, A - 6, 2, u - 2, A - 4, FLOOR2, u + 2, 1, ancientRoot);
    stampRootRib(g, A - 4, FLOOR2, u + 2, A - 3, PLATE - 4, u - 1, 1, ancientRoot);
    stampRootRib(g, B + 6, 2, u + 2, B + 4, FLOOR2, u - 2, 1, ancientRoot);
    stampRootRib(g, B + 4, FLOOR2, u - 2, B + 3, PLATE - 4, u + 1, 1, ancientRoot);
  }

  // 5. Grand Front & Rear Sylvan Portals with archRing surrounds + root-woven arch canopies
  g.clearBox(MID - 12, GRADE + 1, D_WALL - 6, MID + 12, GRADE + 26, D_WALL + 6);
  for (let x = MID - 12; x <= MID + 12; x += 1) {
    const dx = Math.abs(x - MID) / 12;
    const archTop = GRADE + 25 + Math.round((1 - dx * dx * 0.88) * 10);
    g.clearBox(x, GRADE + 25, D_WALL - 6, x, archTop, D_WALL + 6);
  }
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 22,
    radius: 12,
    thickness: 4,
    depth: 5,
    stone: trimStone,
    joint: jointStone,
    key: giltLeaf,
  });
  stampRootRib(g, MID - 17, GRADE, D_WALL + 6, MID - 14, GRADE + 26, D_WALL + 6, 2, ancientRoot);
  stampRootRib(g, MID + 17, GRADE, D_WALL + 6, MID + 14, GRADE + 26, D_WALL + 6, 2, ancientRoot);
  stampRootRib(g, MID - 14, GRADE + 26, D_WALL + 6, MID, GRADE + 40, D_WALL + 7, 2, ancientRoot);
  stampRootRib(g, MID + 14, GRADE + 26, D_WALL + 6, MID, GRADE + 40, D_WALL + 7, 2, ancientRoot);
  g.box(MID - 2, GRADE + 38, D_WALL + 5, MID + 2, GRADE + 42, D_WALL + 9, giltLeaf);

  // Rear Garden Portal (z = C)
  g.clearBox(MID - 9, GRADE + 1, C - 6, MID + 9, GRADE + 24, C + 6);
  for (let x = MID - 9; x <= MID + 9; x += 1) {
    const dx = Math.abs(x - MID) / 9;
    const archTop = GRADE + 23 + Math.round((1 - dx * dx * 0.88) * 8);
    g.clearBox(x, GRADE + 23, C - 6, x, archTop, C + 6);
  }
  archRing(rearStamp, {
    center: MID,
    spring: GRADE + 21,
    radius: 9,
    thickness: 4,
    depth: 4,
    stone: trimStone,
    joint: jointStone,
    key: giltLeaf,
  });
  stampRootRib(g, MID - 13, GRADE, C - 5, MID, GRADE + 35, C - 6, 2, ancientRoot);
  stampRootRib(g, MID + 13, GRADE, C - 5, MID, GRADE + 35, C - 6, 2, ancientRoot);

  // 6. Ground-floor encircling colonnade porch on Left & Right flanks (grounded to gy = 0)
  for (const side of [-1, 1]) {
    const px = side < 0 ? A - 10 : B + 10;
    const wEdge = side < 0 ? A : B;
    for (const pz of [C + 22, C + 48, C + 74, C + 100, C + 110]) {
      g.box(px - 2, 0, pz - 2, px + 2, GRADE + 4, pz + 2, plinthStone);
      g.box(px - 1, GRADE + 5, pz - 1, px + 1, FLOOR2 - 4, pz + 1, carvedWood);
      stampRootRib(g, px, FLOOR2 - 10, pz, wEdge, FLOOR2 - 2, pz, 1, ancientRoot);
    }
    for (let step = 0; step <= 8; step += 2) {
      const ex = side < 0 ? A - 12 + step : B + 12 - step;
      const ey = FLOOR2 - 5 + Math.floor(step * 0.75);
      g.box(ex, ey, C + 16, ex + (side < 0 ? 1 : -1), ey + 1, D_WALL - 16, step % 4 === 0 ? deepCopper : verdigrisCopper);
    }
  }

  // 7. Story 2 & Story 3 Cantilevered Canopy Viewing Wooden Galleries with Leaf-Motif Railings
  for (const [galY, proj, postH] of [
    [FLOOR2, 9, 26],
    [FLOOR3, 8, 24],
  ]) {
    const railTop = galY + 9;
    const eaveY = galY + postH;

    for (const [zBase, zDir] of [
      [D_WALL, 1],
      [C, -1],
    ]) {
      const zOut = zBase + zDir * proj;
      const zMin = Math.min(zBase, zOut);
      const zMax = Math.max(zBase, zOut);
      g.box(A + 14, galY - 1, zMin, B - 14, galY, zMax, carvedWood);
      for (let bx = A + 20; bx <= B - 20; bx += 22) {
        stampRootRib(g, bx, galY - 8, zBase + zDir, bx, galY - 1, zOut - zDir, 1, ancientRoot);
      }
      g.box(A + 14, railTop, zOut - zDir, B - 14, railTop + 1, zOut, carvedWood);
      g.box(A + 14, galY + 1, zOut - zDir, B - 14, galY + 2, zOut, carvedWood);
      for (let rx = A + 16; rx <= B - 16; rx += 8) {
        g.box(rx, galY + 2, zOut, rx + 1, railTop, zOut, carvedWood);
        if ((rx - A) % 16 === 0) {
          g.box(rx, galY + 5, zOut, rx + 1, galY + 7, zOut, verdigrisCopper);
        }
      }
      for (const px of [A + 18, A + 44, B - 44, B - 18]) {
        g.box(px - 1, galY + 1, zOut - zDir, px + 1, eaveY, zOut, carvedWood);
      }
      g.box(A + 13, eaveY, zMin, B - 13, eaveY + 2, zOut + zDir, verdigrisCopper);
      g.box(A + 13, eaveY + 2, zMin, B - 13, eaveY + 3, zOut, bronzeTrim);
    }

    for (const [xBase, xDir] of [
      [A, -1],
      [B, 1],
    ]) {
      const xOut = xBase + xDir * proj;
      const xMin = Math.min(xBase, xOut);
      const xMax = Math.max(xBase, xOut);
      g.box(xMin, galY - 1, C + 14, xMax, galY, D_WALL - 14, carvedWood);
      for (let bz = C + 20; bz <= D_WALL - 20; bz += 22) {
        stampRootRib(g, xBase + xDir, galY - 8, bz, xOut - xDir, galY - 1, bz, 1, ancientRoot);
      }
      g.box(xOut - xDir, railTop, C + 14, xOut, railTop + 1, D_WALL - 14, carvedWood);
      g.box(xOut - xDir, galY + 1, C + 14, xOut, galY + 2, D_WALL - 14, carvedWood);
      for (let rz = C + 16; rz <= D_WALL - 16; rz += 8) {
        g.box(xOut, galY + 2, rz, xOut, railTop, rz + 1, carvedWood);
        if ((rz - C) % 16 === 0) {
          g.box(xOut, galY + 5, rz, xOut, galY + 7, rz + 1, verdigrisCopper);
        }
      }
      for (const pz of [C + 18, C + 44, D_WALL - 44, D_WALL - 18]) {
        g.box(xOut - xDir, galY + 1, pz - 1, xOut, eaveY, pz + 1, carvedWood);
      }
      g.box(xMin, eaveY, C + 13, xOut + xDir, eaveY + 2, D_WALL - 13, verdigrisCopper);
      g.box(xMin, eaveY + 2, C + 13, xOut, eaveY + 3, D_WALL - 13, bronzeTrim);
    }
  }

  // 8. Pointed-Arch Lattice Tall Windows (34 real recessed transparent glassPanes across all 4 faces)
  const bay3 = [A + 35, MID, B - 35];
  const bay2 = [A + 35, B - 35];

  for (const ux of bay2) {
    cutLatticeLancet(g, glassSpecs, {
      axis: 'z',
      wallOuter: D_WALL,
      inwardSign: -1,
      centerU: ux,
      y0: GRADE + 10,
      halfU: 7,
      height: 24,
      frameFn: trimStone,
      latticeFn: carvedWood,
      sillFn: trimStone,
    });
    cutLatticeLancet(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: ux,
      y0: GRADE + 10,
      halfU: 7,
      height: 24,
      frameFn: trimStone,
      latticeFn: carvedWood,
      sillFn: trimStone,
    });
  }
  for (const uz of bay3) {
    cutLatticeLancet(g, glassSpecs, {
      axis: 'x',
      wallOuter: A,
      inwardSign: 1,
      centerU: uz,
      y0: GRADE + 10,
      halfU: 7,
      height: 24,
      frameFn: trimStone,
      latticeFn: carvedWood,
      sillFn: trimStone,
    });
    cutLatticeLancet(g, glassSpecs, {
      axis: 'x',
      wallOuter: B,
      inwardSign: -1,
      centerU: uz,
      y0: GRADE + 10,
      halfU: 7,
      height: 24,
      frameFn: trimStone,
      latticeFn: carvedWood,
      sillFn: trimStone,
    });
  }

  for (const u of bay3) {
    cutLatticeLancet(g, glassSpecs, {
      axis: 'z',
      wallOuter: D_WALL,
      inwardSign: -1,
      centerU: u,
      y0: FLOOR2 + 8,
      halfU: 7,
      height: 24,
      frameFn: trimStone,
      latticeFn: carvedWood,
      sillFn: trimStone,
    });
    cutLatticeLancet(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: u,
      y0: FLOOR2 + 8,
      halfU: 7,
      height: 24,
      frameFn: trimStone,
      latticeFn: carvedWood,
      sillFn: trimStone,
    });
    cutLatticeLancet(g, glassSpecs, {
      axis: 'x',
      wallOuter: A,
      inwardSign: 1,
      centerU: u,
      y0: FLOOR2 + 8,
      halfU: 7,
      height: 24,
      frameFn: trimStone,
      latticeFn: carvedWood,
      sillFn: trimStone,
    });
    cutLatticeLancet(g, glassSpecs, {
      axis: 'x',
      wallOuter: B,
      inwardSign: -1,
      centerU: u,
      y0: FLOOR2 + 8,
      halfU: 7,
      height: 24,
      frameFn: trimStone,
      latticeFn: carvedWood,
      sillFn: trimStone,
    });
  }

  for (const u of bay3) {
    cutLatticeLancet(g, glassSpecs, {
      axis: 'z',
      wallOuter: D_WALL,
      inwardSign: -1,
      centerU: u,
      y0: FLOOR3 + 8,
      halfU: 7,
      height: 22,
      frameFn: trimStone,
      latticeFn: carvedWood,
      sillFn: trimStone,
      tint: 0xd4ece5,
    });
    cutLatticeLancet(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: u,
      y0: FLOOR3 + 8,
      halfU: 7,
      height: 22,
      frameFn: trimStone,
      latticeFn: carvedWood,
      sillFn: trimStone,
      tint: 0xd4ece5,
    });
    cutLatticeLancet(g, glassSpecs, {
      axis: 'x',
      wallOuter: A,
      inwardSign: 1,
      centerU: u,
      y0: FLOOR3 + 8,
      halfU: 7,
      height: 22,
      frameFn: trimStone,
      latticeFn: carvedWood,
      sillFn: trimStone,
      tint: 0xd4ece5,
    });
    cutLatticeLancet(g, glassSpecs, {
      axis: 'x',
      wallOuter: B,
      inwardSign: -1,
      centerU: u,
      y0: FLOOR3 + 8,
      halfU: 7,
      height: 22,
      frameFn: trimStone,
      latticeFn: carvedWood,
      sillFn: trimStone,
      tint: 0xd4ece5,
    });
  }

  // 9. Authentic 3-Story Interior Architecture (Nave Pillars, Council Table, Observatory Dais, 2 Staircases)
  for (const [px, pz] of [
    [MID - 28, MID - 28],
    [MID + 28, MID - 28],
    [MID - 28, MID + 28],
    [MID + 28, MID + 28],
    [MID - 36, MID],
    [MID + 36, MID],
    [MID, MID - 36],
    [MID, MID + 36],
  ]) {
    g.box(px - 2, GRADE + 1, pz - 2, px + 2, PLATE - 1, pz + 2, paleAshlar);
    g.box(px - 3, GRADE + 1, pz - 3, px + 3, GRADE + 4, pz + 3, trimStone);
    g.box(px - 3, FLOOR2 - 5, pz - 3, px + 3, FLOOR2 - 2, pz + 3, carvedWood);
    g.box(px - 3, FLOOR3 - 5, pz - 3, px + 3, FLOOR3 - 2, pz + 3, carvedWood);
  }

  // Story 2 Elders' Round Council Table
  stampOctagonalRing(g, MID, MID, FLOOR2 + 1, FLOOR2 + 2, 20, 0, slateFloor);
  stampOctagonalRing(g, MID, MID, FLOOR2 + 3, FLOOR2 + 9, 13, 3, carvedWood);
  stampOctagonalRing(g, MID, MID, FLOOR2 + 9, FLOOR2 + 10, 14, 4, paleOak);
  stampOctagonalRing(g, MID, MID, FLOOR2 + 10, FLOOR2 + 10, 12, 1, giltLeaf);

  // Story 3 Star-Leaf Observatory Dais & Bronze Astrolabe Ring
  stampOctagonalRing(g, MID, MID, FLOOR3 + 1, FLOOR3 + 3, 16, 0, trimStone);
  g.box(MID - 2, FLOOR3 + 4, MID - 2, MID + 2, FLOOR3 + 14, MID + 2, bronzeTrim);
  stampOctagonalRing(g, MID, MID, FLOOR3 + 14, FLOOR3 + 16, 8, 1, giltLeaf);
  g.box(MID - 1, FLOOR3 + 16, MID - 1, MID + 1, FLOOR3 + 19, MID + 1, 0xffd27a, 'emissive_lamp');

  // Staircase 1: Story 1 -> Story 2 along West interior wall
  g.clearBox(A + 7, FLOOR2 - 1, C + 20, A + 16, FLOOR2 + 2, C + 64);
  for (let s = 0; s < 42; s += 2) {
    const sy = GRADE + 1 + s;
    const sz = C + 22 + s;
    g.box(A + 7, sy, sz, A + 15, sy + 1, sz + 2, carvedWood);
  }
  g.box(A + 15, FLOOR2 + 1, C + 20, A + 16, FLOOR2 + 8, C + 64, carvedWood);

  // Staircase 2: Story 2 -> Story 3 along East interior wall
  g.clearBox(B - 16, FLOOR3 - 1, D_WALL - 64, B - 7, FLOOR3 + 2, D_WALL - 20);
  for (let s = 0; s < 42; s += 2) {
    const sy = FLOOR2 + 1 + s;
    const sz = D_WALL - 22 - s;
    g.box(B - 15, sy, sz - 2, B - 7, sy + 1, sz, carvedWood);
  }
  g.box(B - 16, FLOOR3 + 1, D_WALL - 64, B - 15, FLOOR3 + 8, D_WALL - 20, carvedWood);

  // 10. Tiered Verdigris-Copper Octagonal Council Spire (y = PLATE..234)
  g.box(A - 3, PLATE, C - 3, B + 3, PLATE + 3, D_WALL + 3, trimStone);
  g.clearBox(A + 5, PLATE, C + 5, B - 5, PLATE + 3, D_WALL - 5);

  for (let dy = 0; dy <= 16; dy += 2) {
    const inset = Math.floor(dy * 1.4);
    const x0 = A - 2 + inset;
    const x1 = B + 2 - inset;
    const z0 = C - 2 + inset;
    const z1 = D_WALL + 2 - inset;
    const y = PLATE + 2 + dy;
    const fn = dy % 4 === 0 ? deepCopper : verdigrisCopper;
    g.box(x0, y, z0, x1, y + 1, z0 + 3, fn);
    g.box(x0, y, z1 - 3, x1, y + 1, z1, fn);
    g.box(x0, y, z0, x0 + 3, y + 1, z1, fn);
    g.box(x1 - 3, y, z0, x1, y + 1, z1, fn);
  }

  // Octagonal Clerestory Drum (y = 152..174, radius 40)
  stampOctagonalRing(g, MID, MID, PLATE + 14, PLATE + 36, 40, 4, upperMarble);
  for (const offset of [-14, 0, 14]) {
    g.clearBox(MID + offset - 3, PLATE + 20, MID + 34, MID + offset + 3, PLATE + 31, MID + 43);
    g.clearBox(MID + offset - 3, PLATE + 20, MID - 43, MID + offset + 3, PLATE + 31, MID - 34);
    g.clearBox(MID - 43, PLATE + 20, MID + offset - 3, MID - 34, PLATE + 31, MID + offset + 3);
    g.clearBox(MID + 34, PLATE + 20, MID + offset - 3, MID + 43, PLATE + 31, MID + offset + 3);
  }
  stampOctagonalRing(g, MID, MID, PLATE + 35, PLATE + 37, 43, 4, bronzeTrim);

  // Mid-tier Copper Dome-Skirt (y = 175..190)
  for (let dy = 0; dy <= 14; dy += 2) {
    const r = Math.max(22, Math.round(43 - dy * 1.35));
    stampOctagonalRing(g, MID, MID, PLATE + 37 + dy, PLATE + 38 + dy, r, 3, dy % 4 === 0 ? deepCopper : verdigrisCopper);
  }

  // Upper Octagonal Star-Leaf Lantern Belfry (y = 190..204, radius 22)
  stampOctagonalRing(g, MID, MID, PLATE + 52, PLATE + 66, 22, 3, trimStone);
  g.clearBox(MID - 6, PLATE + 55, MID - 24, MID + 6, PLATE + 63, MID + 24);
  g.clearBox(MID - 24, PLATE + 55, MID - 6, MID + 24, PLATE + 63, MID + 6);
  g.box(MID - 2, PLATE + 56, MID - 2, MID + 2, PLATE + 62, MID + 2, 0xffd27a, 'emissive_lamp');
  stampOctagonalRing(g, MID, MID, PLATE + 66, PLATE + 68, 25, 3, bronzeTrim);

  // Crown Octagonal Spire & Gilded Star-Leaf Finial (y = 206..234)
  for (let dy = 0; dy <= 22; dy += 2) {
    const r = Math.max(1, Math.round(23 * (1 - dy / 23)));
    stampOctagonalRing(
      g,
      MID,
      MID,
      PLATE + 68 + dy,
      PLATE + 69 + dy,
      r,
      0,
      dy % 6 === 0 ? bronzeTrim : verdigrisCopper
    );
  }
  g.box(MID - 1, PLATE + 90, MID - 1, MID + 1, PLATE + 96, MID + 1, giltLeaf);

  // 11. Warm Forest Lanterns (`emissive_lamp`) + 8 Verdant Ceremonial Banners (`clothParts`)
  stampForestLantern(g, MID - 20, GRADE, D_WALL + 14, carvedWood, bronzeTrim);
  stampForestLantern(g, MID + 20, GRADE, D_WALL + 14, carvedWood, bronzeTrim);
  stampForestLantern(g, MID - 16, GRADE, C - 14, carvedWood, bronzeTrim);
  stampForestLantern(g, MID + 16, GRADE, C - 14, carvedWood, bronzeTrim);
  stampForestLantern(g, A - 10, GRADE, MID - 14, carvedWood, bronzeTrim);
  stampForestLantern(g, A - 10, GRADE, MID + 14, carvedWood, bronzeTrim);
  stampForestLantern(g, B + 10, GRADE, MID - 14, carvedWood, bronzeTrim);
  stampForestLantern(g, B + 10, GRADE, MID + 14, carvedWood, bronzeTrim);

  const bannerAnchors = [
    { x: MID - 28, y: FLOOR3 - 4, z: D_WALL + 10, axis: 'z', tint: 0x2a6b4f, w: 0.70, h: 1.85, phase: 0.2 },
    { x: MID + 28, y: FLOOR3 - 4, z: D_WALL + 10, axis: 'z', tint: 0x2a6b4f, w: 0.70, h: 1.85, phase: 0.9 },
    { x: MID - 48, y: PLATE - 8, z: D_WALL + 9, axis: 'z', tint: 0x3b8464, w: 0.68, h: 1.85, phase: 1.5 },
    { x: MID + 48, y: PLATE - 8, z: D_WALL + 9, axis: 'z', tint: 0x3b8464, w: 0.68, h: 1.85, phase: 2.1 },
    { x: MID - 28, y: FLOOR3 - 4, z: C - 10, axis: 'z', tint: 0x2a6b4f, w: 0.70, h: 1.85, phase: 2.8 },
    { x: MID + 28, y: FLOOR3 - 4, z: C - 10, axis: 'z', tint: 0x2a6b4f, w: 0.70, h: 1.85, phase: 3.4 },
    { x: A - 10, y: FLOOR3 - 4, z: MID, axis: 'x', tint: 0xc49c42, w: 0.70, h: 1.85, phase: 4.1 },
    { x: B + 10, y: FLOOR3 - 4, z: MID, axis: 'x', tint: 0xc49c42, w: 0.70, h: 1.85, phase: 4.8 },
  ];
  for (const b of bannerAnchors) {
    if (b.axis === 'z') {
      g.box(b.x - 6, b.y, b.z - 2, b.x + 6, b.y + 1, b.z + 1, bronzeTrim);
    } else {
      g.box(b.x - 2, b.y, b.z - 6, b.x + 1, b.y + 1, b.z + 6, bronzeTrim);
    }
  }

  // 12. Materialize exact coordinates for glassPanes, clothParts, interiorMeta, shellSpec & foundationMeta
  const FINE_GRADE = Math.round(GRADE * SCALE);
  const mapper = makeMapper(fg, FINE_GRADE);

  const glassPanes = Object.freeze(
    glassSpecs.map((s) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(s.cellX), mapper.toY(s.cellY), mapper.toZ(s.cellZ)]),
        size: Object.freeze([+(s.wCells * SCALE * VS).toFixed(4), +(s.hCells * SCALE * VS).toFixed(4)]),
        ...(s.axis === 'x' ? { rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]) } : {}),
        tint: s.tint,
      })
    )
  );

  const clothParts = Object.freeze(
    bannerAnchors.map((b) =>
      Object.freeze({
        position: Object.freeze([
          mapper.toX(b.axis === 'x' ? b.x + (b.x < MID ? -0.5 : 0.5) : b.x),
          mapper.toY(b.y) - b.h * 0.5,
          mapper.toZ(b.axis === 'z' ? b.z + (b.z > MID ? 0.5 : -0.5) : b.z),
        ]),
        size: Object.freeze([b.w, b.h]),
        ...(b.axis === 'x' ? { rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]) } : {}),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.11,
        phase: b.phase,
      })
    )
  );

  const resolvedInteriorMeta = buildInteriorMeta(mapper);

  const hw = +(mapper.sizeW * 0.5).toFixed(4);
  const hd = +(mapper.sizeD * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    plinthDepthM: +(-mapper.minYM).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: -hw, y: mapper.minYM, z: hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: hd }),
    ]),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    culture: 'sylvan',
    wealthTier: 4,
    rooms: resolvedInteriorMeta.rooms,
  });

  const yShift = -(FINE_GRADE * VS);
  const h = finish(id, fg, ctx, {
    interiorMode: 'procedural',
    interiorMeta: resolvedInteriorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
  });

  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += yShift;
    }
  }

  let maxY = h.bounds.max.y + yShift;
  const topOcc = measureOccupied(topFg);
  if (topOcc.maxY >= topOcc.minY) {
    const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
    const topHandle = buildCraftAssetHandle(`${id}__spire_crown`, topFg, {
      voxelSizeMeters: VS,
      lodLevel,
    });
    const baseMidX = (mapper.occ.minX + mapper.occ.maxX + 1) * 0.5;
    const baseMidZ = (mapper.occ.minZ + mapper.occ.maxZ + 1) * 0.5;
    const topMidX = (topOcc.minX + topOcc.maxX + 1) * 0.5;
    const topMidZ = (topOcc.minZ + topOcc.maxZ + 1) * 0.5;
    const dx = (topMidX - baseMidX) * VS;
    const dz = (topMidZ - baseMidZ) * VS;
    const dy = (256 + topOcc.minY) * VS + yShift;
    const shiftNode = (node) => {
      if (!node) return;
      if (Array.isArray(node.buffers)) {
        for (const tb of node.buffers) {
          const pos = tb?.positions;
          if (!pos) continue;
          for (let i = 0; i < pos.length; i += 3) {
            pos[i] += dx;
            pos[i + 1] += dy;
            pos[i + 2] += dz;
            if (pos[i + 1] > maxY) maxY = pos[i + 1];
          }
          h.object3D.buffers.push(tb);
        }
      }

      if (Array.isArray(node.children)) {
        for (const c of node.children) shiftNode(c);
      }
    };
    shiftNode(topHandle?.object3D);
    if (topHandle?.object3D?.children?.length) {
      if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
      for (const ch of topHandle.object3D.children) {
        h.object3D.children.push(ch);
      }
    }
  }
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + yShift).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +maxY.toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;

  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":7.25},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":6.35},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":7.25},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.2862,"y":0,"z":-0.225},"yaw":3.1416},"contactLocal":{"position":{"x":-1.2862,"y":0,"z":-0.975},"yaw":3.1416},"exitLocal":{"position":{"x":-1.2862,"y":0,"z":-0.225},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.2862,"y":0,"z":1.335},"yaw":3.1416},"contactLocal":{"position":{"x":1.2862,"y":0,"z":0.585},"yaw":3.1416},"exitLocal":{"position":{"x":1.2862,"y":0,"z":1.335},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.2862,"y":0,"z":-0.47},"yaw":3.1416},"contactLocal":{"position":{"x":1.2862,"y":0,"z":-1.17},"yaw":3.1416},"exitLocal":{"position":{"x":1.2862,"y":0,"z":-0.47},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,6.35]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.2862,0,-0.975],"domain":"alchemy"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.2862,0,0.585]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.2862,0,-1.17],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.05,17.8625,13.8],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.6068,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.2344,0,0],"yaw":0,"sizeM":[0.93,2.95,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.6068,0,0],"yaw":0,"sizeM":[0.93,2.95,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,2.75,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_lab_hall","floorId":0,"kind":"hall","x":-2.2344,"z":0,"hx":2.4206,"hz":4.94,"floorY":0,"ceiling":2.6},{"roomId":"f0_reagent_vault","floorId":0,"kind":"storage","x":2.4606,"z":0,"hx":2.1944,"hz":4.94,"floorY":0,"ceiling":2.6},{"roomId":"f1_observatory_loft","floorId":1,"kind":"storage","x":-2.2344,"z":0,"hx":2.4206,"hz":4.94,"floorY":2.75,"ceiling":3.25},{"roomId":"f1_study_chamber","floorId":1,"kind":"bedroom","x":2.4606,"z":0,"hx":2.1944,"hz":4.94,"floorY":2.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_lab_hall","to":"f0_reagent_vault","points":[[-1.0241,0,0],[1.3634,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_observatory_loft","to":"f1_study_chamber","points":[[-1.0241,2.75,0],[1.3634,2.75,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_lab_hall","to":"f1_observatory_loft"}],"targets":[{"id":"target_f0_lab_hall","kind":"room","at":[-2.2344,0,0]},{"id":"target_f0_reagent_vault","kind":"room","at":[2.4606,0,0]},{"id":"target_f1_observatory_loft","kind":"room","at":[-2.2344,2.75,0]},{"id":"target_f1_study_chamber","kind":"room","at":[2.4606,2.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_lab_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,2.75,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_lab_hall","floorId":0,"kind":"hall","x":-2.6068,"z":0,"hx":2.0482,"hz":4.94,"floorY":0,"ceiling":2.6},{"roomId":"f0_reagent_vault","floorId":0,"kind":"storage","x":2.0882,"z":0,"hx":2.5668,"hz":4.94,"floorY":0,"ceiling":2.6},{"roomId":"f1_observatory_loft","floorId":1,"kind":"storage","x":-2.6068,"z":0,"hx":2.0482,"hz":4.94,"floorY":2.75,"ceiling":3.25},{"roomId":"f1_study_chamber","floorId":1,"kind":"bedroom","x":2.0882,"z":0,"hx":2.5668,"hz":4.94,"floorY":2.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_lab_hall","to":"f0_reagent_vault","points":[[-1.5827,0,0],[0.8048,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_observatory_loft","to":"f1_study_chamber","points":[[-1.5827,2.75,0],[0.8048,2.75,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_lab_hall","to":"f1_observatory_loft"}],"targets":[{"id":"target_f0_lab_hall","kind":"room","at":[-2.6068,0,0]},{"id":"target_f0_reagent_vault","kind":"room","at":[2.0882,0,0]},{"id":"target_f1_observatory_loft","kind":"room","at":[-2.6068,2.75,0]},{"id":"target_f1_study_chamber","kind":"room","at":[2.0882,2.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_lab_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
