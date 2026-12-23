/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/la13_stonemason_ashlar_yard.js
 * Session 4 LA13 Batch B #8: `c6_guild_stonemason_ashlar_yard` (石匠料场).
 * Authentic frontier stonemason workshop and ashlar quarry yard (`VS = 1/16`, `GRADE = 14`,
 * `minY = -0.875m`) with a grand triple-arch open stonecutting shed, exterior heavy timber
 * and iron gantry crane with pulley hook and suspended ashlar block, sculpted mason hammer
 * and square emblem, side-yard stacked rough ashlar blocks and carved column capital samples,
 * 18 transparent iron-framed high windows, hard-gable slate roof with ventilation cupola,
 * warm hanging lanterns, and 6 stonemason guild banners.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_guild_stonemason_ashlar_yard';

const VS = 1 / 16; // 0.0625m
const W = 240;
const H = 184;
const D = 188;

const A = 32;
const B = 208;
const C = 32;
const D_WALL = 136;
const MID = 120;
const MIDZ = 84;

const GRADE = 14;
const PLATE = 94; // Clear double-height stonecutting hall 14..92 (78 cells = 4.875m)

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
  shortName: 'stonemason_ashlar_yard',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
});

// Semantic material surface craft (VoxelV3SurfaceCraft.paint, 1-voxel native sampling):
// stone_masonry: coursedStone, solidTone, floorFlag; roof_tile: roofSlate
function coursedStone(lowHex, highHex) {
  return paint('ashlar', highHex);
}

function solidTone(baseHex) {
  return paint('ashlar', baseHex);
}

function roofSlate(baseHex) {
  return paint('tile', baseHex);
}

function floorFlag(baseHex) {
  return paint('ashlar', baseHex);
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
    toX: (c) => +((c - midX) * vs).toFixed(4),
    toY: (c) => +((c - gradeCells) * vs).toFixed(4),
    toZ: (c) => +((c - midZ) * vs).toFixed(4),
    sizeW: +((occ.maxX - occ.minX + 1) * vs).toFixed(4),
    sizeD: +((occ.maxZ - occ.minZ + 1) * vs).toFixed(4),
    minYM: +(-(gradeCells * vs)).toFixed(5),
  };
}

function stampBrace(g, x0, y0, z0, x1, y1, z1, fn) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1);
  for (let i = 0; i <= steps; i += 2) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, fn);
  }
}

function stampWorkshopLantern(g, cx, topY, cz, ironFn, brassFn) {
  g.box(cx, topY - 4, cz, cx, topY, cz, ironFn);
  g.box(cx - 2, topY - 6, cz - 2, cx + 2, topY - 5, cz + 2, brassFn);
  g.box(cx - 1, topY - 10, cz - 1, cx + 1, topY - 7, cz + 1, 0xffca64, 'emissive_lamp');
  g.box(cx - 2, topY - 12, cz - 2, cx + 2, topY - 11, cz + 2, ironFn);
}

function cutIronHighWindow(
  g,
  glassSpecs,
  { axis, wallOuter, inwardSign, centerU, y0, halfU = 9, height = 22, frameFn, ironFn, sillFn, tint = 0xcad9e0 }
) {
  const d0 = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const d1 = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const mullionPlane = wallOuter + inwardSign * 1;
  const trimOut = wallOuter - inwardSign * 2;
  const sillOut = wallOuter - inwardSign * 3;
  const transomY = y0 + Math.floor(height * 0.5);

  if (axis === 'z') {
    g.clearBox(u0, y0, d0, u1, y0 + height, d1);
    g.box(u0 - 2, y0 - 2, Math.min(sillOut, wallOuter), u1 + 2, y0 - 1, Math.max(sillOut, wallOuter), sillFn);
    g.box(u0 - 2, y0 + height + 1, Math.min(sillOut, wallOuter), u1 + 2, y0 + height + 3, Math.max(sillOut, wallOuter), frameFn);
    g.box(u0 - 2, y0, Math.min(trimOut, wallOuter), u0 - 1, y0 + height, Math.max(trimOut, wallOuter), frameFn);
    g.box(u1 + 1, y0, Math.min(trimOut, wallOuter), u1 + 2, y0 + height, Math.max(trimOut, wallOuter), frameFn);
    g.box(centerU, y0, mullionPlane, centerU, y0 + height, mullionPlane, ironFn);
    g.box(u0, transomY, mullionPlane, u1, transomY, mullionPlane, ironFn);

    glassSpecs.push({
      axis: 'z',
      cellX: centerU + 0.5,
      cellY: y0 + height * 0.5,
      cellZ: wallOuter + inwardSign * 2.2 + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height + 1,
      tint,
    });
  } else {
    g.clearBox(d0, y0, u0, d1, y0 + height, u1);
    g.box(Math.min(sillOut, wallOuter), y0 - 2, u0 - 2, Math.max(sillOut, wallOuter), y0 - 1, u1 + 2, sillFn);
    g.box(Math.min(sillOut, wallOuter), y0 + height + 1, u0 - 2, Math.max(sillOut, wallOuter), y0 + height + 3, u1 + 2, frameFn);
    g.box(Math.min(trimOut, wallOuter), y0, u0 - 2, Math.max(trimOut, wallOuter), y0 + height, u0 - 1, frameFn);
    g.box(Math.min(trimOut, wallOuter), y0, u1 + 1, Math.max(trimOut, wallOuter), y0 + height, u1 + 2, frameFn);
    g.box(mullionPlane, y0, centerU, mullionPlane, y0 + height, centerU, ironFn);
    g.box(mullionPlane, transomY, u0, mullionPlane, transomY, u1, ironFn);

    glassSpecs.push({
      axis: 'x',
      cellX: wallOuter + inwardSign * 2.2 + 0.5,
      cellY: y0 + height * 0.5,
      cellZ: centerU + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height + 1,
      tint,
    });
  }
}

function buildInteriorMeta(mapper) {
  const hallH = +((PLATE - 2 - GRADE) * VS).toFixed(4); // 4.875m

  const roomCx = mapper.toX(MID);
  const roomCz = mapper.toZ(MIDZ);
  const roomHx = +(((B - A - 12) * 0.5) * VS).toFixed(4);
  const roomHz = +(((D_WALL - C - 12) * 0.5) * VS).toFixed(4);

  return Object.freeze({
    plan: facadePlan,
    storyHeightsMeters: Object.freeze([hallH]),
    door: Object.freeze({
      x: mapper.toX(MID),
      y: 0,
      z: mapper.toZ(D_WALL),
      widthM: +(32 * VS).toFixed(4),
      heightM: +(44 * VS).toFixed(4),
    }),
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        name: '一层石匠切石与雕刻加工大厅',
        story: 1,
        floorY: 0,
        heightM: hallH,
        center: Object.freeze({ x: roomCx, y: 0, z: roomCz }),
        halfExtents: Object.freeze({ x: roomHx, y: +(hallH * 0.5).toFixed(4), z: roomHz }),
        features: Object.freeze(['三跨石拱开放式工棚', '宽大石雕加工工作台', '石匠铁器工具架', '半成品雕花石柱饰件']),
      }),
    ]),
  });
}

export const interiorMeta = buildInteriorMeta({
  toX: (c) => +((c - MID) * VS).toFixed(4),
  toY: (c) => +(c * VS).toFixed(4),
  toZ: (c) => +((c - MIDZ) * VS).toFixed(4),
});

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);
  const glassSpecs = [];

  // Palette: rough frontier granite + dressed warm ashlar + pale limestone relief + heavy oak + forged iron + slate
  const plinthGranite = coursedStone(0x6c6d6a, 0x83847f);
  const roughAshlar = coursedStone(0x8f8c82, 0xa8a498);
  const dressedStone = coursedStone(0xb6b0a1, 0xccc5b5);
  const paleLimestone = solidTone(0xded9cb);
  const jointStone = solidTone(0x78756c);
  const heavyTimber = solidTone(0x5b412c);
  const oakTimber = solidTone(0x815d3d);
  const forgedIron = solidTone(0x2d3237);
  const brassAccent = solidTone(0xa8843c);
  const slateRoof = roofSlate(0x464e56);
  const hallFlagstone = floorFlag(0x8d897f);

  // 1. Deep Grounded Plinth (y = 0..GRADE, 100% solid to gy = 0)
  // Main workshop base, front ashlar crane yard, side stone-stacking yards, and rear cart terrace
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D_WALL + 4, plinthGranite);
  // Front ashlar yard apron & gantry crane pier foundations grounded to gy = 0
  g.box(A - 4, 0, D_WALL + 4, B + 4, GRADE, D_WALL + 36, plinthGranite);
  g.box(MID - 56, 0, D_WALL + 36, MID + 56, GRADE - 5, D_WALL + 41, plinthGranite);
  // Left & Right stone-stacking side-yard terraces grounded to gy = 0
  g.box(A - 22, 0, C + 2, A - 4, GRADE, D_WALL - 2, plinthGranite);
  g.box(B + 4, 0, C + 2, B + 22, GRADE, D_WALL - 2, plinthGranite);
  // Rear quarry cart ramp terrace grounded to gy = 0
  g.box(MID - 22, 0, C - 18, MID + 22, GRADE, C - 4, plinthGranite);
  g.box(MID - 18, 0, C - 23, MID + 18, GRADE - 5, C - 18, plinthGranite);

  // 2. Main Double-Height Masonry Workshop Shell (6-cell thick heavy quarry stone walls)
  g.box(A, GRADE, C, B, GRADE + 42, D_WALL, roughAshlar);
  g.box(A, GRADE + 43, C, B, PLATE, D_WALL, dressedStone);

  // Carve wide walkable stonecutting & carving hall interior
  g.clearBox(A + 6, GRADE + 1, C + 6, B - 6, PLATE - 2, D_WALL - 6);
  g.box(A + 6, GRADE, C + 6, B - 6, GRADE, D_WALL - 6, hallFlagstone);

  // 3. Four-Sided Wall Frames, Heavy String Courses & Graded Stepped Stone Buttresses
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  const frontPiers = [A + 6, A + 60, B - 60, B - 6];
  const rearPiers = [A + 6, A + 46, A + 88, B - 88, B - 46, B - 6];
  const sidePiers = [C + 6, MIDZ - 20, MIDZ + 20, D_WALL - 6];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, GRADE, 0, B, GRADE + 3, 4, paleLimestone);
    stamp(A, GRADE + 42, 0, B, GRADE + 45, 3, paleLimestone);
    stamp(A, PLATE - 4, 0, B, PLATE, 4, paleLimestone);
  }
  for (const u of frontPiers) {
    steppedPier(frontStamp, { center: u, base: 0, spring: GRADE + 44, half: 5, stone: roughAshlar, trim: paleLimestone });
    steppedPier(frontStamp, { center: u, base: GRADE + 45, spring: PLATE - 4, half: 3, stone: dressedStone, trim: paleLimestone });
  }
  for (const u of rearPiers) {
    steppedPier(rearStamp, { center: u, base: 0, spring: GRADE + 44, half: 4, stone: roughAshlar, trim: paleLimestone });
    steppedPier(rearStamp, { center: u, base: GRADE + 45, spring: PLATE - 4, half: 3, stone: dressedStone, trim: paleLimestone });
  }

  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, GRADE, 0, D_WALL, GRADE + 3, 4, paleLimestone);
    stamp(C, GRADE + 42, 0, D_WALL, GRADE + 45, 3, paleLimestone);
    stamp(C, PLATE - 4, 0, D_WALL, PLATE, 4, paleLimestone);
    for (const u of sidePiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 44, half: 4, stone: roughAshlar, trim: paleLimestone });
      steppedPier(stamp, { center: u, base: GRADE + 45, spring: PLATE - 4, half: 3, stone: dressedStone, trim: paleLimestone });
    }
  }

  // 4. Front Grand Triple-Bay Stone-Arched Open Stonecutting Shed (`正面高大三跨石拱开放式切石工棚`)
  const frontArchCenters = [A + 33, MID, B - 33];
  for (const ac of frontArchCenters) {
    const r = 16;
    g.clearBox(ac - r, GRADE + 1, D_WALL - 8, ac + r, GRADE + 28, D_WALL + 6);
    for (let x = ac - r; x <= ac + r; x += 1) {
      const dx = (x - ac) / r;
      const archTop = GRADE + 27 + Math.round(Math.sqrt(Math.max(0, 1 - dx * dx)) * r);
      g.clearBox(x, GRADE + 27, D_WALL - 8, x, archTop, D_WALL + 6);
    }
    archRing(frontStamp, {
      center: ac,
      spring: GRADE + 27,
      radius: r,
      thickness: 4,
      depth: 5,
      stone: paleLimestone,
      joint: jointStone,
      key: brassAccent,
    });
  }

  // Sculpted Stonemason Hammer & Square Stone Relief Emblem (`石锤与规矩石雕徽章`) above center arch
  const embY = GRADE + 52;
  g.box(MID - 14, embY, D_WALL + 1, MID + 14, embY + 22, D_WALL + 3, paleLimestone);
  g.box(MID - 11, embY + 3, D_WALL + 3, MID + 11, embY + 19, D_WALL + 4, roughAshlar);
  // Sculpted carpenter/mason square (L-shape in pale stone/brass)
  g.box(MID - 8, embY + 5, D_WALL + 4, MID - 5, embY + 17, D_WALL + 6, brassAccent);
  g.box(MID - 8, embY + 5, D_WALL + 4, MID + 6, embY + 8, D_WALL + 6, brassAccent);
  // Sculpted stone hammer (diagonal handle + iron head)
  stampBrace(g, MID - 4, embY + 7, D_WALL + 5, MID + 6, embY + 16, D_WALL + 5, forgedIron);
  g.box(MID + 2, embY + 13, D_WALL + 4, MID + 9, embY + 17, D_WALL + 6, forgedIron);

  // Rear quarry cart arched doorway (`u = MID`, `radius = 12`)
  g.clearBox(MID - 12, GRADE + 1, C - 6, MID + 12, GRADE + 26, C + 8);
  for (let x = MID - 12; x <= MID + 12; x += 1) {
    const dx = (x - MID) / 12;
    const archTop = GRADE + 25 + Math.round(Math.sqrt(Math.max(0, 1 - dx * dx)) * 11);
    g.clearBox(x, GRADE + 25, C - 6, x, archTop, C + 8);
  }
  archRing(rearStamp, {
    center: MID,
    spring: GRADE + 25,
    radius: 12,
    thickness: 4,
    depth: 5,
    stone: paleLimestone,
    joint: jointStone,
    key: brassAccent,
  });

  // 5. Exterior Heavy Timber-and-Iron Gantry Crane with Pulley & Hook (`室外重型木铁龙门吊石架与滑轮吊钩`)
  const craneZ = D_WALL + 24;
  const craneLeft = MID - 42;
  const craneRight = MID + 42;
  const craneTop = GRADE + 68;
  for (const cx of [craneLeft, craneRight]) {
    // Heavy ashlar crane pier foundations grounded to gy = 0
    g.box(cx - 5, 0, craneZ - 9, cx + 5, GRADE + 8, craneZ + 9, dressedStone);
    g.box(cx - 6, GRADE + 7, craneZ - 10, cx + 6, GRADE + 9, craneZ + 10, paleLimestone);
    // Twin A-frame heavy timber legs ascending to overhead gantry beam
    stampBrace(g, cx, GRADE + 9, craneZ - 7, cx, craneTop, craneZ - 1, heavyTimber);
    stampBrace(g, cx, GRADE + 9, craneZ + 7, cx, craneTop, craneZ + 1, heavyTimber);
    // Horizontal cross-ties & iron collar straps
    g.box(cx - 2, GRADE + 34, craneZ - 6, cx + 2, GRADE + 37, craneZ + 6, oakTimber);
    g.box(cx - 3, craneTop - 4, craneZ - 4, cx + 3, craneTop + 2, craneZ + 4, forgedIron);
  }
  // Overhead double timber-and-iron gantry beam spanning craneLeft..craneRight
  g.box(craneLeft - 8, craneTop - 2, craneZ - 3, craneRight + 8, craneTop + 3, craneZ + 3, heavyTimber);
  g.box(craneLeft - 6, craneTop + 3, craneZ - 2, craneRight + 6, craneTop + 5, craneZ + 2, forgedIron);
  // Diagonal knee braces beneath gantry beam
  stampBrace(g, craneLeft + 2, craneTop - 16, craneZ, craneLeft + 18, craneTop - 2, craneZ, oakTimber);
  stampBrace(g, craneRight - 2, craneTop - 16, craneZ, craneRight - 18, craneTop - 2, craneZ, oakTimber);
  // Rolling iron winch trolley, pulley block, chain, iron hook & suspended dressed ashlar block
  const hookX = MID - 8;
  g.box(hookX - 5, craneTop - 4, craneZ - 4, hookX + 5, craneTop + 6, craneZ + 4, forgedIron);
  g.box(hookX - 1, GRADE + 32, craneZ - 1, hookX + 1, craneTop - 4, craneZ + 1, forgedIron);
  g.box(hookX - 3, GRADE + 30, craneZ - 3, hookX + 3, GRADE + 34, craneZ + 3, brassAccent);
  // Suspended dressed limestone block held by iron sling
  g.box(hookX - 7, GRADE + 16, craneZ - 5, hookX + 7, GRADE + 28, craneZ + 5, paleLimestone);
  g.box(hookX - 8, GRADE + 21, craneZ - 6, hookX + 8, GRADE + 23, craneZ + 6, forgedIron);
  // Timber cutting trestle beneath suspended block
  g.box(hookX - 11, GRADE + 1, craneZ - 6, hookX - 8, GRADE + 9, craneZ + 6, heavyTimber);
  g.box(hookX + 8, GRADE + 1, craneZ - 6, hookX + 11, GRADE + 9, craneZ + 6, heavyTimber);

  // 6. Side Yards: Neatly Stacked Rough Ashlar Blocks & Carved Column Capital Samples
  // Left side yard (`x = A-18..A-5`): stepped stacks of rough quarry ashlar blocks (`方石荒料`)
  for (const bz of [C + 20, MIDZ, D_WALL - 22]) {
    g.box(A - 18, GRADE + 1, bz - 10, A - 6, GRADE + 10, bz + 10, roughAshlar);
    g.box(A - 16, GRADE + 11, bz - 7, A - 8, GRADE + 18, bz + 7, dressedStone);
    g.box(A - 14, GRADE + 19, bz - 4, A - 10, GRADE + 24, bz + 4, paleLimestone);
  }
  // Right side yard (`x = B+6..B+19`): carved fluted stone column drums & capitals (`雕花柱头样本`)
  for (const bz of [C + 22, MIDZ, D_WALL - 22]) {
    // Grounded display plinth + fluted column drum + stepped carved capital
    g.box(B + 6, GRADE + 1, bz - 8, B + 18, GRADE + 4, bz + 8, plinthGranite);
    g.box(B + 8, GRADE + 5, bz - 5, B + 16, GRADE + 18, bz + 5, dressedStone);
    g.box(B + 7, GRADE + 19, bz - 6, B + 17, GRADE + 21, bz + 6, paleLimestone);
    g.box(B + 6, GRADE + 22, bz - 7, B + 18, GRADE + 25, bz + 7, paleLimestone);
  }

  // 7. Deep Iron-Framed High Workshop Windows (18 real transparent glassPanes across all 4 faces)
  // Front upper clerestory flanking emblem: 2 panes
  for (const ux of [A + 33, B - 33]) {
    cutIronHighWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D_WALL,
      inwardSign: -1,
      centerU: ux,
      y0: GRADE + 52,
      halfU: 10,
      height: 20,
      frameFn: paleLimestone,
      ironFn: forgedIron,
      sillFn: paleLimestone,
    });
  }

  // Rear: 2 lower windows + 4 upper high windows = 6 panes
  for (const ux of [A + 26, B - 26]) {
    cutIronHighWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: ux,
      y0: GRADE + 14,
      halfU: 9,
      height: 22,
      frameFn: paleLimestone,
      ironFn: forgedIron,
      sillFn: paleLimestone,
    });
  }
  for (const ux of [A + 26, A + 67, B - 67, B - 26]) {
    cutIronHighWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: ux,
      y0: GRADE + 52,
      halfU: 9,
      height: 20,
      frameFn: paleLimestone,
      ironFn: forgedIron,
      sillFn: paleLimestone,
    });
  }

  // Left & Right: 2 lower + 3 upper high windows per side = 10 panes -> Total = 18 glassPanes (>= 14)
  for (const uz of [C + 26, D_WALL - 26]) {
    cutIronHighWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: A,
      inwardSign: 1,
      centerU: uz,
      y0: GRADE + 14,
      halfU: 9,
      height: 22,
      frameFn: paleLimestone,
      ironFn: forgedIron,
      sillFn: paleLimestone,
    });
    cutIronHighWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: B,
      inwardSign: -1,
      centerU: uz,
      y0: GRADE + 14,
      halfU: 9,
      height: 22,
      frameFn: paleLimestone,
      ironFn: forgedIron,
      sillFn: paleLimestone,
    });
  }
  for (const uz of [C + 26, MIDZ, D_WALL - 26]) {
    cutIronHighWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: A,
      inwardSign: 1,
      centerU: uz,
      y0: GRADE + 52,
      halfU: 9,
      height: 20,
      frameFn: paleLimestone,
      ironFn: forgedIron,
      sillFn: paleLimestone,
    });
    cutIronHighWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: B,
      inwardSign: -1,
      centerU: uz,
      y0: GRADE + 52,
      halfU: 9,
      height: 20,
      frameFn: paleLimestone,
      ironFn: forgedIron,
      sillFn: paleLimestone,
    });
  }

  // 8. Authentic Walkable Interior (Wide Stone-Carving Workbenches, Tool Racks, Semi-Finished Columns)
  // Heavy stone-carving workbenches (`宽大石雕工作台`)
  for (const wx of [A + 44, B - 44]) {
    g.box(wx - 16, GRADE + 1, MIDZ - 10, wx + 16, GRADE + 10, MIDZ + 10, heavyTimber);
    g.box(wx - 12, GRADE + 11, MIDZ - 6, wx + 12, GRADE + 17, MIDZ + 6, paleLimestone);
  }
  // Semi-finished stone column & carved capital in the center nave (`半成品石柱饰件`)
  g.box(MID - 8, GRADE + 1, MIDZ - 8, MID + 8, GRADE + 5, MIDZ + 8, roughAshlar);
  g.box(MID - 5, GRADE + 6, MIDZ - 5, MID + 5, GRADE + 26, MIDZ + 5, paleLimestone);
  g.box(MID - 7, GRADE + 27, MIDZ - 7, MID + 7, GRADE + 31, MIDZ + 7, paleLimestone);

  // Mason tool racks (`工具架`) along interior rear flanks
  for (const tx of [A + 34, B - 34]) {
    g.box(tx - 12, GRADE + 1, C + 8, tx + 12, GRADE + 24, C + 12, oakTimber);
    g.box(tx - 10, GRADE + 14, C + 12, tx + 10, GRADE + 16, C + 13, forgedIron);
  }

  // Exposed interior timber tie-beams under roof plate
  for (const bx of [A + 60, MID, B - 60]) {
    g.box(bx - 2, PLATE - 6, C + 6, bx + 2, PLATE - 2, D_WALL - 6, heavyTimber);
  }

  // 9. Hard-Gable Slate Roof (`硬山板岩屋顶`, lockRoof) + Raised Roof Ventilation Cupola (`屋顶气楼`)
  lockRoof(g, {
    x0: A,
    x1: B,
    z0: C,
    z1: D_WALL,
    plate: PLATE,
    rise: 38,
    hip: false,
    kick: 0,
    sag: 0,
    cover: slateRoof,
    wall: dressedStone,
    over: 5,
  });
  // Hard-gable stone parapet copings on Left & Right gable peaks
  for (let dz = 0; dz <= 52; dz += 2) {
    const gy = PLATE + Math.round((1 - dz / 52) * 38);
    g.box(A - 1, gy, MIDZ - dz - 1, A + 3, gy + 4, MIDZ - dz + 1, paleLimestone);
    g.box(A - 1, gy, MIDZ + dz - 1, A + 3, gy + 4, MIDZ + dz + 1, paleLimestone);
    g.box(B - 3, gy, MIDZ - dz - 1, B + 1, gy + 4, MIDZ - dz + 1, paleLimestone);
    g.box(B - 3, gy, MIDZ + dz - 1, B + 1, gy + 4, MIDZ + dz + 1, paleLimestone);
  }
  // Raised roof ventilation cupola (`硬山板岩屋顶气楼`) along ridge
  g.box(A + 30, PLATE + 34, MIDZ - 9, B - 30, PLATE + 48, MIDZ + 9, heavyTimber);
  g.clearBox(A + 34, PLATE + 36, MIDZ - 10, B - 34, PLATE + 45, MIDZ + 10);
  for (let lx = A + 38; lx <= B - 38; lx += 10) {
    g.box(lx, PLATE + 36, MIDZ - 8, lx + 2, PLATE + 45, MIDZ + 8, oakTimber);
  }
  g.box(A + 26, PLATE + 48, MIDZ - 11, B - 26, PLATE + 52, MIDZ + 11, slateRoof);

  // 10. Warm Workshop Hanging Lanterns (`emissive_lamp`) + 6 Stonemason Guild Banners (`clothParts`)
  stampWorkshopLantern(g, A + 33, GRADE + 42, D_WALL + 4, forgedIron, brassAccent);
  stampWorkshopLantern(g, MID, GRADE + 42, D_WALL + 4, forgedIron, brassAccent);
  stampWorkshopLantern(g, B - 33, GRADE + 42, D_WALL + 4, forgedIron, brassAccent);
  stampWorkshopLantern(g, MID, GRADE + 38, C - 5, forgedIron, brassAccent);
  stampWorkshopLantern(g, craneLeft + 8, craneTop - 2, craneZ, forgedIron, brassAccent);
  stampWorkshopLantern(g, craneRight - 8, craneTop - 2, craneZ, forgedIron, brassAccent);

  const bannerAnchors = [
    { x: A + 60, y: PLATE - 8, z: D_WALL + 7, axis: 'z', tint: 0x344c63, w: 0.95, h: 2.5, phase: 0.2 },
    { x: B - 60, y: PLATE - 8, z: D_WALL + 7, axis: 'z', tint: 0x344c63, w: 0.95, h: 2.5, phase: 0.9 },
    { x: A + 6, y: PLATE - 8, z: D_WALL + 7, axis: 'z', tint: 0xb08438, w: 0.9, h: 2.4, phase: 1.6 },
    { x: B - 6, y: PLATE - 8, z: D_WALL + 7, axis: 'z', tint: 0xb08438, w: 0.9, h: 2.4, phase: 2.3 },
    { x: A - 7, y: PLATE - 8, z: MIDZ, axis: 'x', tint: 0x7b3b2e, w: 0.9, h: 2.3, phase: 3.1 },
    { x: B + 7, y: PLATE - 8, z: MIDZ, axis: 'x', tint: 0x7b3b2e, w: 0.9, h: 2.3, phase: 3.9 },
  ];
  for (const b of bannerAnchors) {
    if (b.axis === 'z') {
      g.box(b.x - 6, b.y, b.z - 2, b.x + 6, b.y + 1, b.z + 1, forgedIron);
    } else {
      g.box(b.x - 2, b.y, b.z - 6, b.x + 1, b.y + 1, b.z + 6, forgedIron);
    }
  }

  // 11. Materialize exact coordinates for glassPanes, clothParts, interiorMeta, shellSpec & foundationMeta
  const mapper = makeMapper(g, 0);

  const glassPanes = Object.freeze(
    glassSpecs.map((s) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(s.cellX), mapper.toY(s.cellY), mapper.toZ(s.cellZ)]),
        size: Object.freeze([+(s.wCells * VS).toFixed(4), +(s.hCells * VS).toFixed(4)]),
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
          mapper.toZ(b.axis === 'z' ? b.z + (b.z > MIDZ ? 0.5 : -0.5) : b.z),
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
    culture: 'frontier',
    wealthTier: 3,
    rooms: resolvedInteriorMeta.rooms,
  });

  const yShift = 0;
  const h = finish(id, g, ctx, {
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6.0313},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.1313},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6.0313},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.4503,"y":0,"z":-0.0422},"yaw":3.1416},"contactLocal":{"position":{"x":-1.4503,"y":0,"z":-0.7922},"yaw":3.1416},"exitLocal":{"position":{"x":-1.4503,"y":0,"z":-0.0422},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.4503,"y":0,"z":1.2253},"yaw":3.1416},"contactLocal":{"position":{"x":1.4503,"y":0,"z":0.4753},"yaw":3.1416},"exitLocal":{"position":{"x":1.4503,"y":0,"z":1.2253},"yaw":6.2832}},{"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":1.0359,"y":0.85,"z":-0.0922},"yaw":3.1416},"contactLocal":{"position":{"x":1.0359,"y":0.85,"z":-0.7922},"yaw":3.1416},"exitLocal":{"position":{"x":1.0359,"y":0.85,"z":-0.0922},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.1313]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.4503,0,-0.7922],"domain":"scribing"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.4503,0,0.4753]},{"id":"ledger_lectern_text","kind":"text","socket":"sock_ledger_lectern_text","at":[1.0359,0.85,-0.7922]},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14.6126,9.9875,11.3626],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.9393,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-2.5194,"z":0,"hx":2.7294,"hz":4.0138,"floorY":0,"ceiling":3.25},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":2.7694,"z":0,"hx":2.4794,"hz":4.0138,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-1.1547,0,0],[1.5297,0,0]]}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-2.5194,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[2.7694,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-2.9393,"z":0,"hx":2.3095,"hz":4.0138,"floorY":0,"ceiling":3.25},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":2.3495,"z":0,"hx":2.8994,"hz":4.0138,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-1.7845,0,0],[0.8998,0,0]]}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-2.9393,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[2.3495,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
