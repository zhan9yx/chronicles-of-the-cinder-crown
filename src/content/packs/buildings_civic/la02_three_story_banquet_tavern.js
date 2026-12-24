/**
 * @file src/content/packs/buildings_civic/la02_three_story_banquet_tavern.js
 * Session 4 LA02 Batch A #4: `c1_civic_three_story_banquet_grand_tavern` (三层宴会大酒楼).
 * Authentic 3-story walkable civic banquet tavern (`VS = 5/64`, `GRADE = 14`, `minY = -1.09375m`)
 * with four-sided architectural relief, tiered flying eaves, wrap-around galleries,
 * rear kitchen delivery entry, wine cellar bulkhead, hollow-flue brick chimney,
 * through-wall glass panes (>= 16), and wind-driven banquet banners (>= 4).
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, lockRoof, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_civic_three_story_banquet_grand_tavern';

const OLD_VS = 5 / 64;
const VS = 0.0625; // 16 voxels/m (6.25cm)
const SCALE = OLD_VS / VS; // 1.25
const OX = -10;
const OZ = -10;
function createScaledGrid(fg, s, dimX, dimY, dimZ, ox, oz) {
  const sx0 = (v) => Math.round(v * s) + ox;
  const sx1 = (v, p0) => Math.max(p0, Math.round((v + 1) * s) - 1 + ox);
  const sy0 = (v) => Math.round(v * s);
  const sy1 = (v, p0) => Math.max(p0, Math.round((v + 1) * s) - 1);
  const sz0 = (v) => Math.round(v * s) + oz;
  const sz1 = (v, p0) => Math.max(p0, Math.round((v + 1) * s) - 1 + oz);
  return {
    dimX, dimY, dimZ, w: dimX, h: dimY, d: dimZ, width: dimX, height: dimY, depth: dimZ,
    voxelSizeMeters: fg.voxelSizeMeters,
    box(x0, y0, z0, x1, y1, z1, col, mat) {
      const fx0 = sx0(x0), fy0 = sy0(y0), fz0 = sz0(z0);
      const fx1 = sx1(x1, fx0), fy1 = sy1(y1, fy0), fz1 = sz1(z1, fz0);
      if (mat !== undefined) fg.box(fx0, fy0, fz0, fx1, fy1, fz1, col, mat);
      else fg.box(fx0, fy0, fz0, fx1, fy1, fz1, col);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const fx0 = sx0(x0), fy0 = sy0(y0), fz0 = sz0(z0);
      fg.clearBox(fx0, fy0, fz0, sx1(x1, fx0), sy1(y1, fy0), sz1(z1, fz0));
    },
    set(x, y, z, col, mat) {
      const fx0 = sx0(x), fy0 = sy0(y), fz0 = sz0(z);
      const fx1 = sx1(x, fx0), fy1 = sy1(y, fy0), fz1 = sz1(z, fz0);
      if (mat !== undefined) fg.box(fx0, fy0, fz0, fx1, fy1, fz1, col, mat);
      else fg.box(fx0, fy0, fz0, fx1, fy1, fz1, col);
    },
    clear(x, y, z) {
      const fx0 = sx0(x), fy0 = sy0(y), fz0 = sz0(z);
      fg.clearBox(fx0, fy0, fz0, sx1(x, fx0), sy1(y, fy0), sz1(z, fz0));
    },
    get(x, y, z) {
      return fg.get(sx0(x), sy0(y), sz0(z));
    },
  };
}
const W = 216;
const H = 192;
const D = 180;

const A = 28;
const B = 188;
const C = 32;
const D_WALL = 146;
const MID = Math.floor((A + B) / 2); // 108

const GRADE = 14;
const FLOOR2 = 58; // Story 1 slab top at 58, clear height 14..55 (42 cells = 3.28125m)
const FLOOR3 = 101; // Story 2 slab top at 101, clear height 59..98 (40 cells = 3.125m)
const PLATE = 140; // Story 3 wall plate at 140, clear height 102..140 (39 cells = 3.046875m)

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
  shortName: 'three_story_banquet_tavern',
  category: 'complex',
  stories: 3,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
});

// Semantic material surface craft (VoxelV3SurfaceCraft.paint):
// stone_masonry: coursedStone, flagstone, solidTone; lime_plaster: plasterWall; timber_frame: timberWork, plankFloor; roof_tile: roofGlaze
const coursePaint = (kind, hex) => {
  const fn = paint(kind, hex);
  return (_x, y, _z) => fn(0, (y >> 4) << 4, 0);
};
function coursedStone(lowHex, highHex) {
  return coursePaint('ashlar', highHex);
}

function flagstone(baseHex) {
  const fn = paint('ashlar', baseHex);
  return (x, _y, z) => fn((x >> 4) << 4, 0, (z >> 4) << 4);
}

function plasterWall(baseHex) {
  return coursePaint('plaster', baseHex);
}

function timberWork(baseHex) {
  return paint('timber', baseHex);
}

function plankFloor(baseHex) {
  return paint('timber', baseHex);
}

function roofGlaze(baseHex) {
  return coursePaint('tile', baseHex);
}

function solidTone(baseHex) {
  return coursePaint('ashlar', baseHex);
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
    toX: (c) => +((((c + 0.5) * SCALE + OX) - midX) * vs).toFixed(4),
    toY: (c) => +((((c + 0.5) * SCALE) - gradeCells) * vs).toFixed(4),
    toZ: (c) => +((((c + 0.5) * SCALE + OZ) - midZ) * vs).toFixed(4),
    sizeW: +((occ.maxX - occ.minX + 1) * vs).toFixed(4),
    sizeD: +((occ.maxZ - occ.minZ + 1) * vs).toFixed(4),
    minYM: +(-(gradeCells * vs)).toFixed(5),
  };
}

function cutWindowBay(
  g,
  glassSpecs,
  {
    axis,
    wallOuter,
    inwardSign,
    centerU,
    y0,
    halfU = 7,
    height = 18,
    frameFn,
    mullionFn,
    sillFn,
    tint = 0xffe2a8,
  }
) {
  const d0 = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const d1 = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const y1 = y0 + height - 1;
  const mullionPlane = wallOuter + inwardSign * 1;
  const trimOut = wallOuter - inwardSign * 2;
  const sillOut = wallOuter - inwardSign * 3;

  if (axis === 'z') {
    g.clearBox(u0, y0, d0, u1, y1, d1);
    g.box(u0 - 2, y0 - 2, Math.min(sillOut, wallOuter), u1 + 2, y0 - 1, Math.max(sillOut, wallOuter), sillFn);
    g.box(u0 - 2, y1 + 1, Math.min(trimOut, wallOuter), u1 + 2, y1 + 3, Math.max(trimOut, wallOuter), frameFn);
    g.box(u0 - 2, y0, Math.min(trimOut, wallOuter), u0 - 1, y1, Math.max(trimOut, wallOuter), frameFn);
    g.box(u1 + 1, y0, Math.min(trimOut, wallOuter), u1 + 2, y1, Math.max(trimOut, wallOuter), frameFn);
    g.box(centerU, y0, mullionPlane, centerU, y1, mullionPlane, mullionFn);
    g.box(u0, y0 + Math.floor(height * 0.48), mullionPlane, u1, y0 + Math.floor(height * 0.48), mullionPlane, mullionFn);
    g.box(u0, y0 + Math.floor(height * 0.78), mullionPlane, u1, y0 + Math.floor(height * 0.78), mullionPlane, mullionFn);

    glassSpecs.push({
      axis: 'z',
      cellX: centerU + 0.5,
      cellY: y0 + height * 0.5,
      cellZ: wallOuter + inwardSign * 3.5 + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height,
      tint,
    });
  } else {
    g.clearBox(d0, y0, u0, d1, y1, u1);
    g.box(Math.min(sillOut, wallOuter), y0 - 2, u0 - 2, Math.max(sillOut, wallOuter), y0 - 1, u1 + 2, sillFn);
    g.box(Math.min(trimOut, wallOuter), y1 + 1, u0 - 2, Math.max(trimOut, wallOuter), y1 + 3, u1 + 2, frameFn);
    g.box(Math.min(trimOut, wallOuter), y0, u0 - 2, Math.max(trimOut, wallOuter), y1, u0 - 1, frameFn);
    g.box(Math.min(trimOut, wallOuter), y0, u1 + 1, Math.max(trimOut, wallOuter), y1, u1 + 2, frameFn);
    g.box(mullionPlane, y0, centerU, mullionPlane, y1, centerU, mullionFn);
    g.box(mullionPlane, y0 + Math.floor(height * 0.48), u0, mullionPlane, y0 + Math.floor(height * 0.48), u1, mullionFn);
    g.box(mullionPlane, y0 + Math.floor(height * 0.78), u0, mullionPlane, y0 + Math.floor(height * 0.78), u1, mullionFn);

    glassSpecs.push({
      axis: 'x',
      cellX: wallOuter + inwardSign * 3.5 + 0.5,
      cellY: y0 + height * 0.5,
      cellZ: centerU + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height,
      tint,
    });
  }
}

function stampLantern(g, cx, cy, cz, woodFn, goldFn) {
  g.box(cx - 1, cy + 3, cz - 1, cx + 1, cy + 4, cz + 1, woodFn);
  g.box(cx - 1, cy - 2, cz - 1, cx + 1, cy + 2, cz + 1, 0xffc864, 'emissive_lamp');
  g.box(cx - 1, cy - 3, cz - 1, cx + 1, cy - 3, cz + 1, goldFn);
}

function stampKneeBrace(g, x0, y0, z0, x1, y1, z1, woodFn) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, woodFn);
  }
}

function buildInteriorMeta(mapper) {
  const story1H = +((FLOOR2 - 2 - GRADE) * VS).toFixed(4); // 42 * VS = 3.2813m
  const story2H = +((FLOOR3 - 2 - FLOOR2) * VS).toFixed(4); // 41 * VS = 3.2031m
  const story3H = +((PLATE - FLOOR3) * VS).toFixed(4); // 39 * VS = 3.0469m

  const roomCx = mapper.toX(MID);
  const roomCz = mapper.toZ((C + D_WALL) * 0.5);
  const roomHx = +(((B - A - 10) * 0.5) * VS).toFixed(4);
  const roomHz = +(((D_WALL - C - 10) * 0.5) * VS).toFixed(4);

  return Object.freeze({
    plan: facadePlan,
    storyHeightsMeters: Object.freeze([story1H, story2H, story3H]),
    door: Object.freeze({
      x: mapper.toX(MID),
      y: 0,
      z: mapper.toZ(D_WALL),
      widthM: +(32 * VS).toFixed(4),
      heightM: +(34 * VS).toFixed(4),
    }),
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        name: '一楼迎宾酒堂',
        floorId: 0,
        floorY: 0,
        ceiling: story1H,
        kind: 'hall',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
      }),
      Object.freeze({
        roomId: 2,
        name: '二楼环廊雅宴厅',
        floorId: 1,
        floorY: +((FLOOR2 - GRADE) * VS).toFixed(4),
        ceiling: story2H,
        kind: 'gallery',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
      }),
      Object.freeze({
        roomId: 3,
        name: '三楼观景金顶主宴厅',
        floorId: 2,
        floorY: +((FLOOR3 - GRADE) * VS).toFixed(4),
        ceiling: story3H,
        kind: 'banquet_hall',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
      }),
    ]),
  });
}

const NOMINAL_MAPPER = {
  toX: (c) => +((c - W * 0.5) * VS).toFixed(4),
  toY: (c) => +((c - GRADE) * VS).toFixed(4),
  toZ: (c) => +((c - D * 0.5) * VS).toFixed(4),
};

export const interiorMeta = buildInteriorMeta(NOMINAL_MAPPER);

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const fg = grid(256, 256, 256, VS);
  const g = createScaledGrid(fg, SCALE, W, H, D, OX, OZ);
  const glassSpecs = [];

  // Rich tavern material palette (strictly 2 voxel drawCalls: standard matte + emissive_lamp).
  const plinthStone = coursedStone(0x4b4844, 0x5f5b54);
  const baseAshlar = coursedStone(0x6e685e, 0x847c70);
  const trimStone = flagstone(0xa59a88);
  const warmPlaster = plasterWall(0xe4d5bc);
  const upperPlaster = plasterWall(0xeadcc4);
  const vermilion = timberWork(0x8e2b22);
  const darkOak = timberWork(0x4a3122);
  const floorPlank = plankFloor(0x6c4c34);
  const goldTrim = solidTone(0xc9963b);
  const roofTile = roofGlaze(0x2d434e);
  const ridgeTile = solidTone(0xb88635);
  const chimneyBrick = coursedStone(0x7c4536, 0x915442);

  // 1. Deep grounded foundation plinth & sloped terrain skirt (y = 0..GRADE-1, 100% solid down to y = 0).
  g.box(10, 0, 12, W - 11, GRADE - 3, D - 13, plinthStone);
  g.box(14, GRADE - 2, 16, W - 15, GRADE - 1, D - 17, trimStone);
  g.box(A - 4, 0, C - 4, B + 4, GRADE - 1, D_WALL + 4, baseAshlar);
  g.box(A + 4, GRADE - 2, C + 4, B - 4, GRADE - 1, D_WALL - 4, floorPlank);

  // 2. Main 3-story load-bearing exterior walls (5 cells thick: y = GRADE .. PLATE)
  g.box(A, GRADE, C, B, FLOOR2 - 1, D_WALL, baseAshlar);
  g.box(A, FLOOR2, C, B, FLOOR3 - 1, D_WALL, warmPlaster);
  g.box(A, FLOOR3, C, B, PLATE, D_WALL, upperPlaster);
  g.clearBox(A + 5, GRADE, C + 5, B - 5, PLATE, D_WALL - 5);

  // 3. Real 3-story interior floor slabs + interior structural vermilion columns + staircases
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2 - 1, D_WALL - 5, floorPlank);
  g.box(A + 5, FLOOR3 - 2, C + 5, B - 5, FLOOR3 - 1, D_WALL - 5, floorPlank);

  for (const cx of [A + 34, B - 34]) {
    for (const cz of [C + 28, D_WALL - 28]) {
      g.box(cx - 2, GRADE, cz - 2, cx + 2, PLATE - 2, cz + 2, vermilion);
      g.box(cx - 3, GRADE, cz - 3, cx + 3, GRADE + 3, cz + 3, trimStone);
    }
  }
  // Floor 1 -> Floor 2 interior staircase (west-rear interior wall, clear stairwell cutout)
  g.clearBox(A + 6, FLOOR2 - 2, C + 20, A + 20, FLOOR2 + 1, C + 68);
  for (let i = 0; i < 22; i += 1) {
    const sy = GRADE + i * 2;
    const sz = C + 64 - i * 2;
    g.box(A + 6, sy, sz - 1, A + 18, sy + 1, sz, floorPlank);
  }
  // Floor 2 -> Floor 3 interior staircase (east-rear interior wall, clear stairwell cutout)
  g.clearBox(B - 20, FLOOR3 - 2, C + 20, B - 6, FLOOR3 + 1, C + 68);
  for (let i = 0; i < 22; i += 1) {
    const sy = FLOOR2 + i * 2;
    const sz = C + 64 - i * 2;
    g.box(B - 18, sy, sz - 1, B - 6, sy + 1, sz, floorPlank);
  }

  // 4. Four-sided ArchitecturalRelief (`steppedPier` & `archRing`) + wrap-around projecting belt eaves
  const frontWall = wallFrame(g, 'front', D_WALL);
  const rearWall = wallFrame(g, 'rear', C);
  const leftWall = wallFrame(g, 'left', A);
  const rightWall = wallFrame(g, 'right', B);

  for (const px of [A + 4, A + 42, MID - 22, MID + 22, B - 42, B - 4]) {
    steppedPier(frontWall, { center: px, base: GRADE, spring: FLOOR2 - 4, half: 3, stone: baseAshlar, trim: trimStone });
  }
  for (const px of [A + 4, A + 36, A + 66, B - 66, B - 36, B - 4]) {
    steppedPier(rearWall, { center: px, base: GRADE, spring: FLOOR2 - 4, half: 3, stone: baseAshlar, trim: trimStone });
  }
  for (const pz of [C + 4, C + 36, C + 74, D_WALL - 4]) {
    steppedPier(leftWall, { center: pz, base: GRADE, spring: FLOOR2 - 4, half: 3, stone: baseAshlar, trim: trimStone });
    steppedPier(rightWall, { center: pz, base: GRADE, spring: FLOOR2 - 4, half: 3, stone: baseAshlar, trim: trimStone });
  }

  // Ground-floor grand front banquet portal (unobstructed walkthrough mid +/- 16, y = GRADE..GRADE+34)
  g.clearBox(MID - 16, GRADE, D_WALL - 6, MID + 16, GRADE + 34, D_WALL + 4);
  archRing(frontWall, {
    center: MID,
    spring: GRADE + 20,
    radius: 14,
    thickness: 4,
    depth: 5,
    stone: trimStone,
    joint: darkOak,
    key: goldTrim,
  });
  for (let s = 0; s < 6; s += 1) {
    g.box(MID - 22 - s, 0, D_WALL + 1, MID + 22 + s, GRADE - 1 - s * 2, D_WALL + 4 + s * 2, s === 0 ? trimStone : plinthStone);
  }
  for (const sx of [-24, 24]) {
    g.box(MID + sx - 3, 0, D_WALL + 10, MID + sx + 3, GRADE + 3, D_WALL + 16, trimStone);
    g.box(MID + sx - 2, GRADE + 4, D_WALL + 11, MID + sx + 2, FLOOR2 - 2, D_WALL + 15, vermilion);
    stampKneeBrace(g, MID + sx, FLOOR2 - 12, D_WALL + 13, MID + sx, FLOOR2 - 3, D_WALL + 4, darkOak);
  }
  g.box(MID - 28, FLOOR2 - 4, D_WALL + 1, MID + 28, FLOOR2 - 1, D_WALL + 17, darkOak);
  g.box(MID - 18, FLOOR2 - 10, D_WALL + 13, MID + 18, FLOOR2 - 3, D_WALL + 16, vermilion);
  g.box(MID - 15, FLOOR2 - 9, D_WALL + 16, MID + 15, FLOOR2 - 4, D_WALL + 17, goldTrim);

  // 5. Three-story projecting wrap-around galleries, tiered flying eaves, vermilion pillars & brackets
  const galleryTiers = [
    { deckY: FLOOR2 - 2, topY: FLOOR3 - 2, out: 9 },
    { deckY: FLOOR3 - 2, topY: PLATE - 2, out: 8 },
  ];

  for (const tier of galleryTiers) {
    const { deckY, topY, out } = tier;
    g.box(A - out, deckY, C - 4, B + out, deckY + 2, D_WALL + out, darkOak);
    g.clearBox(A + 5, deckY, C + 5, B - 5, deckY + 2, D_WALL - 5);

    // Front balustrade
    g.box(A - out, deckY + 10, D_WALL + out - 1, B + out, deckY + 11, D_WALL + out, vermilion);
    g.box(A - out, deckY + 3, D_WALL + out - 1, B + out, deckY + 4, D_WALL + out, darkOak);
    for (let x = A - out; x <= B + out; x += 8) {
      g.box(x, deckY + 3, D_WALL + out - 1, x + 1, deckY + 10, D_WALL + out, vermilion);
    }
    // Left & right balustrades
    for (const sideX of [A - out, B + out - 1]) {
      g.box(sideX, deckY + 10, C - 4, sideX + 1, deckY + 11, D_WALL + out, vermilion);
      g.box(sideX, deckY + 3, C - 4, sideX + 1, deckY + 4, D_WALL + out, darkOak);
      for (let z = C - 2; z <= D_WALL + out; z += 8) {
        g.box(sideX, deckY + 3, z, sideX + 1, deckY + 10, z + 1, vermilion);
      }
    }

    // Gallery columns, knee braces & dougong corbels
    for (const px of [A - out + 1, A + 36, MID - 24, MID + 24, B - 36, B + out - 2]) {
      g.box(px - 1, deckY + 2, D_WALL + out - 2, px + 1, topY, D_WALL + out, vermilion);
      stampKneeBrace(g, px, deckY - 8, D_WALL + 1, px, deckY, D_WALL + out - 1, darkOak);
      g.box(px - 3, topY - 4, D_WALL + out - 3, px + 3, topY - 1, D_WALL + out + 2, darkOak);
    }
    for (const pz of [C + 10, C + 44, C + 78, D_WALL - 14]) {
      g.box(A - out, deckY + 2, pz - 1, A - out + 2, topY, pz + 1, vermilion);
      stampKneeBrace(g, A - 1, deckY - 8, pz, A - out + 1, deckY, pz, darkOak);
      g.box(A - out - 2, topY - 4, pz - 3, A - out + 3, topY - 1, pz + 3, darkOak);

      g.box(B + out - 2, deckY + 2, pz - 1, B + out, topY, pz + 1, vermilion);
      stampKneeBrace(g, B + 1, deckY - 8, pz, B + out - 1, deckY, pz, darkOak);
      g.box(B + out - 3, topY - 4, pz - 3, B + out + 2, topY - 1, pz + 3, darkOak);
    }

    // Sloped intermediate flying tile eave skirt around all 4 sides
    for (let step = 0; step < 5; step += 1) {
      const ey = deckY + 2 - Math.floor(step * 0.6);
      const ex = out + 2 + step;
      g.box(A - ex, ey, D_WALL + out + step - 1, B + ex, ey + 1, D_WALL + out + step, roofTile);
      g.box(A - ex, ey, C - 3 - step, B + ex, ey + 1, C - 2 - step, roofTile);
      g.box(A - out - step, ey, C - 3 - step, A - out - step + 1, ey + 1, D_WALL + out + step, roofTile);
      g.box(B + out + step - 1, ey, C - 3 - step, B + out + step, ey + 1, D_WALL + out + step, roofTile);
    }
    for (const cx of [A - out - 6, B + out + 6]) {
      for (const cz of [C - 8, D_WALL + out + 5]) {
        g.box(cx - 2, deckY + 1, cz - 2, cx + 2, deckY + 3, cz + 2, ridgeTile);
      }
    }
  }

  // 6. Rear facade: kitchen delivery door, half-sunken wine cellar, hollow-flue brick chimney & service stair
  g.clearBox(58, GRADE, C - 4, 76, GRADE + 26, C + 7);
  g.box(55, GRADE, C - 2, 57, GRADE + 28, C + 1, darkOak);
  g.box(77, GRADE, C - 2, 79, GRADE + 28, C + 1, darkOak);
  g.box(54, GRADE + 27, C - 4, 80, GRADE + 30, C + 1, darkOak);
  g.box(52, GRADE + 31, C - 10, 82, GRADE + 33, C, roofTile);
  stampKneeBrace(g, 56, GRADE + 22, C - 1, 56, GRADE + 30, C - 8, darkOak);
  stampKneeBrace(g, 78, GRADE + 22, C - 1, 78, GRADE + 30, C - 8, darkOak);
  for (let s = 0; s < 5; s += 1) {
    g.box(56, 0, C - 3 - s * 2, 78, GRADE - 1 - s * 2, C - 1 - s * 2, s === 0 ? trimStone : plinthStone);
  }

  // Half-sunken wine cellar sloped bulkhead door (grounded to y = 0)
  g.box(130, 0, 17, 158, GRADE + 2, C, plinthStone);
  g.clearBox(134, GRADE - 6, 20, 154, GRADE + 2, C + 2);
  for (let dz = 0; dz <= 12; dz += 1) {
    const sy = GRADE + 1 + Math.round((dz / 12) * 8);
    g.box(132, 0, 18 + dz, 134, sy, 18 + dz, baseAshlar);
    g.box(154, 0, 18 + dz, 156, sy, 18 + dz, baseAshlar);
    g.box(135, sy - 1, 18 + dz, 153, sy, 18 + dz, dz % 4 === 0 ? darkOak : floorPlank);
  }

  // Heavy stepped brick kitchen chimney with real continuous hollow flue (zero static fire/smoke!)
  g.box(94, 0, 17, 122, FLOOR2 - 2, C + 3, baseAshlar);
  g.box(97, FLOOR2 - 1, 19, 119, FLOOR3 - 2, C + 2, chimneyBrick);
  g.box(99, FLOOR3 - 1, 20, 117, PLATE + 26, C + 1, chimneyBrick);
  g.box(101, PLATE + 27, 21, 115, 180, C, chimneyBrick);
  g.box(98, 178, 19, 118, 182, C + 1, trimStone);
  for (const bandY of [FLOOR2 - 2, FLOOR3 - 2, PLATE - 2, PLATE + 24]) {
    g.box(96, bandY, 18, 120, bandY + 1, C + 2, trimStone);
  }
  g.clearBox(105, GRADE + 4, 24, 111, 184, 28);
  g.clearBox(102, GRADE, 26, 114, GRADE + 16, C + 6);

  // Rear exterior service staircase climbing to Story 2 service landing
  g.box(30, 0, 18, 52, FLOOR2 - 2, 26, plinthStone);
  g.clearBox(34, GRADE, 20, 48, FLOOR2 - 5, 25);
  for (let i = 0; i < 16; i += 1) {
    const sy = GRADE + Math.round(i * 2.6);
    const sx = 32 + i;
    g.box(sx, sy, 20, sx + 2, sy + 2, 31, darkOak);
  }
  g.box(30, FLOOR2 + 6, 18, 52, FLOOR2 + 8, 20, vermilion);
  for (const rx of [31, 40, 50]) {
    g.box(rx, FLOOR2 - 2, 18, rx + 1, FLOOR2 + 8, 20, vermilion);
  }

  for (const rx of [A + 12, A + 44, B - 44, B - 12]) {
    g.box(rx - 2, FLOOR2, C - 3, rx + 2, PLATE, C, vermilion);
    g.box(rx - 3, FLOOR3 - 4, C - 5, rx + 3, FLOOR3 - 1, C, darkOak);
    g.box(rx - 3, PLATE - 4, C - 5, rx + 3, PLATE - 1, C, darkOak);
  }

  // 7. Real through-wall framed lattice windows (24 real glass panes)
  for (const wx of [A + 23, B - 23]) {
    cutWindowBay(g, glassSpecs, {
      axis: 'z',
      wallOuter: D_WALL,
      inwardSign: -1,
      centerU: wx,
      y0: GRADE + 12,
      halfU: 8,
      height: 20,
      frameFn: vermilion,
      mullionFn: darkOak,
      sillFn: trimStone,
    });
  }
  for (const storyY of [FLOOR2 + 10, FLOOR3 + 10]) {
    for (const wx of [A + 24, MID, B - 24]) {
      cutWindowBay(g, glassSpecs, {
        axis: 'z',
        wallOuter: D_WALL,
        inwardSign: -1,
        centerU: wx,
        y0: storyY,
        halfU: wx === MID ? 12 : 8,
        height: 20,
        frameFn: vermilion,
        mullionFn: darkOak,
        sillFn: trimStone,
      });
    }
  }

  for (const storyY of [FLOOR2 + 10, FLOOR3 + 10]) {
    for (const wx of [A + 30, B - 30]) {
      cutWindowBay(g, glassSpecs, {
        axis: 'z',
        wallOuter: C,
        inwardSign: 1,
        centerU: wx,
        y0: storyY,
        halfU: 9,
        height: 18,
        frameFn: darkOak,
        mullionFn: vermilion,
        sillFn: trimStone,
      });
    }
  }

  for (const storyY of [GRADE + 12, FLOOR2 + 10, FLOOR3 + 10]) {
    for (const wz of [C + 28, D_WALL - 28]) {
      cutWindowBay(g, glassSpecs, {
        axis: 'x',
        wallOuter: A,
        inwardSign: 1,
        centerU: wz,
        y0: storyY,
        halfU: 9,
        height: 18,
        frameFn: vermilion,
        mullionFn: darkOak,
        sillFn: trimStone,
      });
      cutWindowBay(g, glassSpecs, {
        axis: 'x',
        wallOuter: B,
        inwardSign: -1,
        centerU: wz,
        y0: storyY,
        halfU: 9,
        height: 18,
        frameFn: vermilion,
        mullionFn: darkOak,
        sillFn: trimStone,
      });
    }
  }

  // 8. Grand hip-and-gable crown roof + ornate gold-trimmed ridge + roof dormers
  lockRoof(g, {
    x0: A - 6,
    x1: B + 6,
    z0: C - 4,
    z1: D_WALL + 6,
    plate: PLATE,
    rise: 34,
    hip: true,
    kick: 6,
    sag: 3,
    cover: roofTile,
    wall: upperPlaster,
    over: 9,
  });

  g.box(A + 22, PLATE + 34, Math.floor((C + D_WALL) * 0.5) - 2, B - 22, PLATE + 38, Math.floor((C + D_WALL) * 0.5) + 2, ridgeTile);
  for (const fx of [A + 22, B - 22]) {
    g.box(fx - 2, PLATE + 36, Math.floor((C + D_WALL) * 0.5) - 2, fx + 2, PLATE + 43, Math.floor((C + D_WALL) * 0.5) + 2, goldTrim);
  }
  g.box(MID - 3, PLATE + 36, Math.floor((C + D_WALL) * 0.5) - 3, MID + 3, PLATE + 44, Math.floor((C + D_WALL) * 0.5) + 3, goldTrim);
  g.box(MID - 1, PLATE + 45, Math.floor((C + D_WALL) * 0.5) - 1, MID + 1, PLATE + 49, Math.floor((C + D_WALL) * 0.5) + 1, goldTrim);

  for (const dx of [MID - 32, MID + 32]) {
    g.box(dx - 8, PLATE + 8, D_WALL - 10, dx + 8, PLATE + 21, D_WALL + 2, upperPlaster);
    g.clearBox(dx - 4, PLATE + 10, D_WALL - 8, dx + 4, PLATE + 18, D_WALL + 4);
    g.box(dx, PLATE + 10, D_WALL + 1, dx, PLATE + 18, D_WALL + 1, darkOak);
    g.box(dx - 11, PLATE + 20, D_WALL - 12, dx + 11, PLATE + 23, D_WALL + 5, roofTile);
    g.box(dx - 9, PLATE + 23, D_WALL - 10, dx + 9, PLATE + 25, D_WALL + 3, ridgeTile);
  }

  // Keep the chimney flue 100% open to the sky through the roof slope
  g.clearBox(105, GRADE + 4, 24, 111, 184, 28);

  // 9. Warm glowing banquet lanterns across all 3 stories + projecting banner crossbars
  for (const lx of [MID - 24, MID + 24]) {
    stampLantern(g, lx, FLOOR2 - 8, D_WALL + 16, darkOak, goldTrim);
    stampLantern(g, lx, FLOOR3 - 8, D_WALL + 11, darkOak, goldTrim);
    stampLantern(g, lx, PLATE - 8, D_WALL + 10, darkOak, goldTrim);
  }
  for (const lz of [C + 44, C + 78]) {
    stampLantern(g, A - 11, FLOOR3 - 8, lz, darkOak, goldTrim);
    stampLantern(g, B + 11, FLOOR3 - 8, lz, darkOak, goldTrim);
  }

  const bannerAnchors = [
    { x: A + 14, y: FLOOR3 - 4, z: D_WALL + 11, tint: 0xa62626, w: 1.05, h: 2.6, phase: 0.2 },
    { x: MID - 34, y: PLATE - 4, z: D_WALL + 10, tint: 0xc98a2c, w: 1.05, h: 2.5, phase: 0.9 },
    { x: MID + 34, y: PLATE - 4, z: D_WALL + 10, tint: 0xc98a2c, w: 1.05, h: 2.5, phase: 1.6 },
    { x: B - 14, y: FLOOR3 - 4, z: D_WALL + 11, tint: 0xa62626, w: 1.05, h: 2.6, phase: 2.3 },
    { x: MID - 26, y: FLOOR2 - 5, z: D_WALL + 18, tint: 0x8e2424, w: 0.95, h: 2.2, phase: 3.1 },
    { x: MID + 26, y: FLOOR2 - 5, z: D_WALL + 18, tint: 0x8e2424, w: 0.95, h: 2.2, phase: 3.8 },
  ];
  for (const b of bannerAnchors) {
    g.box(b.x - 6, b.y, b.z - 2, b.x + 6, b.y + 1, b.z + 1, darkOak);
  }

  // 10. Materialize exact coordinates for glassPanes, clothParts, interiorMeta, shellSpec & foundationMeta
  const mapper = makeMapper(fg, Math.round(GRADE * SCALE));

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
        position: Object.freeze([mapper.toX(b.x), mapper.toY(b.y) - b.h * 0.5, mapper.toZ(b.z + 0.5)]),
        size: Object.freeze([b.w, b.h]),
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
    culture: 'morningstar',
    wealthTier: 4,
    rooms: resolvedInteriorMeta.rooms,
  });

  const yShift = -(Math.round(GRADE * SCALE) * VS);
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
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + yShift).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + yShift).toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;

  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6.8438},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.9438},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6.8438},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-2.7344,"y":0,"z":-0.9063},"yaw":3.1416},"contactLocal":{"position":{"x":-2.7344,"y":0,"z":-1.6563},"yaw":3.1416},"exitLocal":{"position":{"x":-2.7344,"y":0,"z":-0.9063},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":0.5468,"y":0,"z":0.3937},"yaw":3.1416},"contactLocal":{"position":{"x":0.5468,"y":0,"z":-0.3563},"yaw":3.1416},"exitLocal":{"position":{"x":0.5468,"y":0,"z":0.3937},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":0.5468,"y":0,"z":-1.1188},"yaw":3.1416},"contactLocal":{"position":{"x":0.5468,"y":0,"z":-1.8188},"yaw":3.1416},"exitLocal":{"position":{"x":0.5468,"y":0,"z":-1.1188},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":-1.0938,"y":1.4,"z":-0.1938},"yaw":0},"contactLocal":{"position":{"x":-1.0938,"y":1.4,"z":-0.8438},"yaw":0},"exitLocal":{"position":{"x":-1.0938,"y":1.4,"z":-0.1938},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.9438]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-2.7344,0,-1.6563],"domain":"cooking"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[0.5468,0,-0.3563]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[0.5468,0,-1.8188],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[-1.0938,1.4,-0.8438]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[16.1126,15.675,12.9876],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.2586,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.793,0,0],"yaw":0,"sizeM":[0.93,2.95,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.2586,0,0],"yaw":0,"sizeM":[0.93,2.95,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,2.75,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.793,"z":0,"hx":3.0258,"hz":4.6313,"floorY":0,"ceiling":2.6},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":3.0658,"z":0,"hx":2.753,"hz":4.6313,"floorY":0,"ceiling":2.6},{"roomId":"f1_guest_gallery","floorId":1,"kind":"storage","x":-2.793,"z":0,"hx":3.0258,"hz":4.6313,"floorY":2.75,"ceiling":3.25},{"roomId":"f1_keeper_quarters","floorId":1,"kind":"bedroom","x":3.0658,"z":0,"hx":2.753,"hz":4.6313,"floorY":2.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.2801,0,0],[1.6893,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_guest_gallery","to":"f1_keeper_quarters","points":[[-1.2801,2.75,0],[1.6893,2.75,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_common_room","to":"f1_guest_gallery"}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.793,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[3.0658,0,0]},{"id":"target_f1_guest_gallery","kind":"room","at":[-2.793,2.75,0]},{"id":"target_f1_keeper_quarters","kind":"room","at":[3.0658,2.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,2.75,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-3.2586,"z":0,"hx":2.5603,"hz":4.6313,"floorY":0,"ceiling":2.6},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":2.6003,"z":0,"hx":3.2186,"hz":4.6313,"floorY":0,"ceiling":2.6},{"roomId":"f1_guest_gallery","floorId":1,"kind":"storage","x":-3.2586,"z":0,"hx":2.5603,"hz":4.6313,"floorY":2.75,"ceiling":3.25},{"roomId":"f1_keeper_quarters","floorId":1,"kind":"bedroom","x":2.6003,"z":0,"hx":3.2186,"hz":4.6313,"floorY":2.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.9784,0,0],[0.991,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_guest_gallery","to":"f1_keeper_quarters","points":[[-1.9784,2.75,0],[0.991,2.75,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_common_room","to":"f1_guest_gallery"}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-3.2586,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[2.6003,0,0]},{"id":"target_f1_guest_gallery","kind":"room","at":[-3.2586,2.75,0]},{"id":"target_f1_keeper_quarters","kind":"room","at":[2.6003,2.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
