/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la06_counterweight_winch_tower.js
 * Session 4 LA06 Batch A - Freeport Counterweight Winch Tower (`c9_fpt_counterweight_winch_tower`).
 *
 * V3 Mastercraft 3-story harbor industrial landmark (`VS = 5/64m`, `GRADE = 14`, `minY = -1.09375m`):
 * - Front Harbor Face: freight stone archway, grounded wharf apron, 2F/3F cantilevered dispatch timber galleries,
 *   top-floor projecting timber-and-iron hoist jib with kinetic `'winch_hoist'` pulley block, signal lanterns
 *   (`emissive_lamp`), and 4 freeport sail banners (`clothParts = 4`).
 * - Rear Mechanical Face: external stone-framed iron-rail counterweight guide shaft grounded to gy = 0,
 *   suspended banded stone-and-iron counterweight block, stepped piers, barred high windows, and downspouts.
 * - Walkable 3 Stories: 1F Freight Loading Hall, 2F Gear Winch Engine Room, 3F Hoist Control Loft with internal stairs,
 *   deep industrial arched side windows, iron inspection ladders, copper roof dormers, and real glazing (`glassPanes >= 18`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  strand,
  lockRoof,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_fpt_counterweight_winch_tower';

const VS = 5 / 64; // 0.078125m (complex civic lattice)
const GRADE = 14; // -1.09375m slope-ready foundation depth
const FLOOR2 = 56; // Story 1 ceiling / Story 2 slab top (42 cells = 3.28125m)
const FLOOR3 = 98; // Story 2 ceiling / Story 3 slab top (42 cells = 3.28125m)
const PLATE = 138; // Eave wall plate (Story 3 height = 40 cells = 3.125m)

// Main 3-story winch tower wall envelope
const A = 32;
const B = 146;
const C = 36;
const D = 142;
const MID = Math.floor((A + B) / 2); // 89

const GRID_W = 178;
const GRID_H = 192;
const GRID_D = 186;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(6); // 3.28125m
const STORY2_M = +((FLOOR3 - FLOOR2) * VS).toFixed(6); // 3.28125m
const STORY3_M = +((PLATE - FLOOR3) * VS).toFixed(6); // 3.125m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M, STORY3_M]),
  doorClearanceMeters: Object.freeze({
    width: +(31 * VS).toFixed(5),
    height: +(36 * VS).toFixed(5),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: 31,
    heightCells: 36,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 9) * VS).toFixed(5),
    +((D - C - 9) * VS).toFixed(5),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'cargo_loading_hall',
      name: '货运装卸过厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'harbor_warehouse',
    }),
    Object.freeze({
      id: 'gear_winch_engine_room',
      name: '齿轮绞盘动力室',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'winch_engine_room',
    }),
    Object.freeze({
      id: 'harbor_hoist_control_loft',
      name: '港口升降塔楼控制阁',
      floor: 2,
      floorY: +(STORY1_M + STORY2_M).toFixed(6),
      ceilingM: STORY3_M,
      kind: 'tower_control_loft',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'counterweight_winch_tower',
  category: 'complex',
  stories: 3,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  minY: +(-(GRADE * VS)).toFixed(5),
});

function makeAshlar(loHex, hiHex) {
  const base = paint('ashlar', hiHex);
  const dark = shadeColorHex(loHex, 0.9);
  return (x, y, z) => {
    const course = Math.floor(y / 6);
    const seam = (((x + z + course * 5) % 14) + 14) % 14;
    if (y % 6 === 0 || seam === 0) return dark;
    return base(x, y, z);
  };
}

function makeTimber(hex) {
  const base = paint('timber', hex);
  return (x, y, z) => base(x, y, z);
}

function makeCopperTile(hex) {
  const base = paint('tile', hex);
  return (x, y, z) => base(x, y, z);
}

function makeMetal(hex) {
  const base = paint('metal', hex);
  return (x, y, z) => base(x, y, z);
}

function scanOccupiedBounds(g) {
  const { dimX, dimY, dimZ, cells } = g;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * dimX * dimZ;
    for (let z = 0; z < dimZ; z += 1) {
      const row = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[row + x] === 0) continue;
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

function makeGridMapper(g) {
  const occ = scanOccupiedBounds(g);
  const cx = (occ.minX + occ.maxX + 1) * 0.5;
  const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
  return {
    occ,
    toX: (cellX) => +((cellX - cx) * VS).toFixed(5),
    toY: (cellY) => +((cellY - GRADE) * VS).toFixed(5),
    toZ: (cellZ) => +((cellZ - cz) * VS).toFixed(5),
    sizeW: +((occ.maxX - occ.minX + 1) * VS).toFixed(4),
    sizeD: +((occ.maxZ - occ.minZ + 1) * VS).toFixed(4),
    minYM: +(-(GRADE * VS)).toFixed(5),
  };
}

function cutWindow(g, glassSpecs, {
  axis,
  wallOuter,
  inwardSign,
  centerU,
  y0,
  halfU = 6,
  height = 16,
  frameFn,
  mullionFn,
  ironFn,
  barred = false,
  arched = false,
  tint = 0x8eb8cc,
}) {
  const d0 = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const d1 = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const y1 = y0 + height - 1;
  const mullionPlane = wallOuter + inwardSign * 1;
  const outer1 = wallOuter - inwardSign * 1;
  const outer2 = wallOuter - inwardSign * 2;
  const oMin = Math.min(outer2, wallOuter);
  const oMax = Math.max(outer2, wallOuter);
  const jMin = Math.min(outer1, wallOuter);
  const jMax = Math.max(outer1, wallOuter);

  if (axis === 'z') {
    g.clearBox(u0, y0, d0, u1, y1, d1);
    g.box(u0 - 2, y0 - 2, oMin, u1 + 2, y0 - 1, oMax, frameFn);
    g.box(u0 - 2, y1 + 1, oMin, u1 + 2, y1 + 3, oMax, frameFn);
    g.box(u0 - 2, y0, jMin, u0 - 1, y1, jMax, frameFn);
    g.box(u1 + 1, y0, jMin, u1 + 2, y1, jMax, frameFn);
    g.box(centerU, y0, mullionPlane, centerU, y1, mullionPlane, mullionFn);
    g.box(u0, y0 + Math.floor(height * 0.52), mullionPlane, u1, y0 + Math.floor(height * 0.52), mullionPlane, mullionFn);
    if (barred && ironFn) {
      for (let bx = u0 + 3; bx <= u1 - 3; bx += 4) {
        g.box(bx, y0, wallOuter, bx, y1, wallOuter, ironFn, 'forged_metal');
      }
    }
    if (arched) {
      g.box(u0 - 1, y1 + 3, oMin, u1 + 1, y1 + 4, oMax, frameFn);
      g.box(centerU - 1, y1 + 2, oMin, centerU + 1, y1 + 5, oMax, frameFn);
    }
    glassSpecs.push({
      axis: 'z',
      cellX: centerU + 0.5,
      cellY: y0 + height * 0.5,
      cellZ: wallOuter + inwardSign * 2.4 + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height,
      tint,
    });
  } else {
    g.clearBox(d0, y0, u0, d1, y1, u1);
    g.box(oMin, y0 - 2, u0 - 2, oMax, y0 - 1, u1 + 2, frameFn);
    g.box(oMin, y1 + 1, u0 - 2, oMax, y1 + 3, u1 + 2, frameFn);
    g.box(jMin, y0, u0 - 2, jMax, y1, u0 - 1, frameFn);
    g.box(jMin, y0, u1 + 1, jMax, y1, u1 + 2, frameFn);
    g.box(mullionPlane, y0, centerU, mullionPlane, y1, centerU, mullionFn);
    g.box(mullionPlane, y0 + Math.floor(height * 0.52), u0, mullionPlane, y0 + Math.floor(height * 0.52), u1, mullionFn);
    if (barred && ironFn) {
      for (let bz = u0 + 3; bz <= u1 - 3; bz += 4) {
        g.box(wallOuter, y0, bz, wallOuter, y1, bz, ironFn, 'forged_metal');
      }
    }
    if (arched) {
      g.box(oMin, y1 + 3, u0 - 1, oMax, y1 + 4, u1 + 1, frameFn);
      g.box(oMin, y1 + 2, centerU - 1, oMax, y1 + 5, centerU + 1, frameFn);
    }
    glassSpecs.push({
      axis: 'x',
      cellX: wallOuter + inwardSign * 2.4 + 0.5,
      cellY: y0 + height * 0.5,
      cellZ: centerU + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height,
      tint,
    });
  }
}

function addLantern(g, x, y, z, iron, lamp) {
  g.box(x - 1, y + 3, z - 1, x + 1, y + 4, z + 1, iron, 'forged_metal');
  g.box(x - 1, y, z - 1, x + 1, y + 2, z + 1, lamp, 'emissive_lamp');
  g.box(x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, iron, 'forged_metal');
}

function buildRearCounterweightShaft(g, pal) {
  const { plinth, quoin, darkOak, iron, brass } = pal;

  // External stone-framed counterweight guide shaft projecting from Rear wall (x = 73..105, z = 18..36)
  // Grounded 100% solid stone plinth pit base to gy = 0
  g.box(71, 0, 16, 107, GRADE + 4, C, plinth);
  // Twin vertical stone frame guide piers rising to gy = 152
  g.box(73, GRADE + 5, 18, 79, 150, C, quoin);
  g.box(99, GRADE + 5, 18, 105, 150, C, quoin);
  // Cross tie-beams & forged-iron guide rails running vertically inside the open shaft
  for (const ty of [44, 78, 112, 146]) {
    g.box(73, ty, 17, 105, ty + 3, 21, iron, 'forged_metal');
  }
  g.box(80, GRADE + 5, 24, 81, 148, 26, iron, 'forged_metal');
  g.box(97, GRADE + 5, 24, 98, 148, 26, iron, 'forged_metal');

  // Heavy iron-banded stone counterweight block suspended mid-shaft (gy = 56..82) + twin lift cables
  g.box(82, 56, 21, 96, 82, 31, plinth);
  g.box(81, 60, 20, 97, 62, 32, iron, 'forged_metal');
  g.box(81, 76, 20, 97, 78, 32, iron, 'forged_metal');
  g.box(85, 83, 25, 86, 148, 26, iron, 'forged_metal');
  g.box(92, 83, 25, 93, 148, 26, iron, 'forged_metal');

  // Top pulley headframe housing & brass counterweight sheave wheel (gy = 148..160)
  g.box(72, 148, 17, 106, 156, C + 2, darkOak);
  g.box(84, 150, 23, 94, 158, 28, brass, 'forged_metal');
}

function buildFrontHoistJibAndKinetic(g, pal) {
  const { oak, darkOak, iron, brass } = pal;

  // Heavy cantilevered timber-and-iron hoist jib projecting forward from 3F gable (z = D .. D + 28)
  g.box(MID - 10, PLATE + 8, D - 4, MID - 6, PLATE + 14, D + 26, darkOak);
  g.box(MID + 6, PLATE + 8, D - 4, MID + 10, PLATE + 14, D + 26, darkOak);
  g.box(MID - 10, PLATE + 14, D + 20, MID + 10, PLATE + 18, D + 28, oak);
  // Diagonal timber & iron knee-braces supporting the jib from Story 3 piers
  strand(g, [[MID - 8, FLOOR3 + 22, D + 1], [MID - 8, PLATE + 8, D + 22]], darkOak, 2);
  strand(g, [[MID + 8, FLOOR3 + 22, D + 1], [MID + 8, PLATE + 8, D + 22]], darkOak, 2);
  strand(g, [[MID - 8, PLATE + 26, D + 1], [MID - 8, PLATE + 14, D + 24]], iron, 1.2, 'forged_metal');
  strand(g, [[MID + 8, PLATE + 26, D + 1], [MID + 8, PLATE + 14, D + 24]], iron, 1.2, 'forged_metal');
  // Overhead brass pulley drum across jib tip
  g.box(MID - 6, PLATE + 10, D + 21, MID + 6, PLATE + 16, D + 26, brass, 'forged_metal');

  // K: Named kinetic submesh 'winch_hoist' (hoist chain, brass tackle block, spreader & cargo hook)
  // Pivots cleanly from jib pulley shaft at (x = MID, y = PLATE + 12, z = D + 23)
  g.box(MID - 1, 96, D + 22, MID + 1, PLATE + 10, D + 24, iron, 'winch_hoist');
  g.box(MID - 4, 88, D + 20, MID + 4, 96, D + 26, brass, 'winch_hoist');
  g.box(MID - 9, 84, D + 22, MID + 9, 87, D + 24, iron, 'winch_hoist');
  g.box(MID - 2, 78, D + 22, MID + 2, 84, D + 24, brass, 'winch_hoist');
}

function buildWinchTowerHall(g, pal, glassSpecs) {
  const { wall, plinth, quoin, oak, darkOak, plank, roof, iron, brass, lamp } = pal;

  // 1. Deep slope-ready stone foundation & wharf apron (gy = 0..GRADE) + 3-story tower shell
  g.box(A - 2, 0, C - 2, B + 2, GRADE - 1, D + 14, plinth);
  g.box(A - 2, GRADE - 1, D + 1, B + 2, GRADE - 1, D + 14, quoin);
  g.box(A, GRADE, C, B, PLATE, D, wall);
  g.clearBox(A + 6, GRADE, C + 6, B - 6, PLATE, D - 6);

  // 2. Real 3-story walkable floor slabs, heavy interior piers, 2F winch drum & internal staircases
  g.box(A + 6, GRADE - 2, C + 6, B - 6, GRADE - 1, D - 6, plinth);
  g.box(A + 6, FLOOR2 - 2, C + 6, B - 6, FLOOR2, D - 6, plank);
  g.box(A + 6, FLOOR3 - 2, C + 6, B - 6, FLOOR3, D - 6, plank);

  for (const cx of [62, 116]) {
    for (const cz of [64, 114]) {
      g.box(cx - 2, GRADE, cz - 2, cx + 2, PLATE, cz + 2, quoin);
    }
    g.box(cx - 2, FLOOR2 - 4, C + 6, cx + 2, FLOOR2 - 3, D - 6, darkOak);
    g.box(cx - 2, FLOOR3 - 4, C + 6, cx + 2, FLOOR3 - 3, D - 6, darkOak);
  }
  // Sculpted 2F internal gear-winch drum assembly
  g.box(MID - 14, FLOOR2 + 1, 84, MID - 10, FLOOR2 + 20, 92, darkOak);
  g.box(MID + 10, FLOOR2 + 1, 84, MID + 14, FLOOR2 + 20, 92, darkOak);
  g.box(MID - 12, FLOOR2 + 10, 86, MID + 12, FLOOR2 + 16, 90, oak);
  g.box(MID - 8, FLOOR2 + 8, 85, MID - 5, FLOOR2 + 18, 91, brass, 'forged_metal');
  g.box(MID + 5, FLOOR2 + 8, 85, MID + 8, FLOOR2 + 18, 91, brass, 'forged_metal');

  // Interior timber staircases (1F -> 2F & 2F -> 3F along East bay x = 126..138)
  g.clearBox(125, FLOOR2 - 3, 52, 139, FLOOR2 + 2, 98);
  for (let i = 0; i < 21; i += 1) {
    const sy = GRADE + i * 2;
    const sz = 54 + i * 2;
    g.box(126, sy, sz, 138, sy + 1, sz + 2, oak);
  }
  g.clearBox(125, FLOOR3 - 3, 82, 139, FLOOR3 + 2, 128);
  for (let i = 0; i < 21; i += 1) {
    const sy = FLOOR2 + 1 + i * 2;
    const sz = 84 + i * 2;
    g.box(126, sy, sz, 138, sy + 1, sz + 2, oak);
  }

  // 3. Projecting stone stringcourses & iron tie-straps around all 4 facades
  for (const by of [GRADE, FLOOR2 - 2, FLOOR3 - 2, PLATE - 4]) {
    const proj = by === PLATE - 4 ? 3 : 2;
    g.box(A - proj, by, C - proj, B + proj, by + 2, C + 1, quoin);
    g.box(A - proj, by, D - 1, B + proj, by + 2, D + proj, quoin);
    g.box(A - proj, by, C - proj, A + 1, by + 2, D + proj, quoin);
    g.box(B - 1, by, C - proj, B + proj, by + 2, D + proj, quoin);
  }

  // 4. FRONT FACADE (+Z, z = D = 142): Harbor freight arch, 2F/3F dispatch galleries, lanterns & banners
  const frontWall = wallFrame(g, 'front', D);
  for (const px of [A + 4, 65, 113, B - 4]) {
    steppedPier(frontWall, { center: px, base: 0, spring: FLOOR2 - 2, half: 4, stone: quoin, trim: plinth });
    steppedPier(frontWall, { center: px, base: FLOOR2 + 2, spring: FLOOR3 - 2, half: 3, stone: quoin, trim: plinth });
    steppedPier(frontWall, { center: px, base: FLOOR3 + 2, spring: PLATE - 4, half: 3, stone: quoin, trim: plinth });
  }
  // Grand harbor arched freight entrance (clear width 31 cells, height 36 cells)
  g.clearBox(MID - 15, GRADE, D - 7, MID + 15, GRADE + 36, D + 7);
  archRing(frontWall, {
    center: MID,
    spring: GRADE + 21,
    radius: 15,
    thickness: 4,
    depth: 6,
    stone: quoin,
    joint: 0x525961,
    key: brass,
  });
  addLantern(g, MID - 20, GRADE + 28, D + 5, iron, lamp);
  addLantern(g, MID + 20, GRADE + 28, D + 5, iron, lamp);

  // 2F & 3F Cantilevered Harbor Dispatch Timber Galleries (x = 58..120, z = D+1..D+9)
  for (const gy of [FLOOR2, FLOOR3]) {
    g.box(58, gy - 1, D + 1, 120, gy + 1, D + 9, oak);
    for (let bx = 62; bx <= 116; bx += 18) {
      g.box(bx - 1, gy - 6, D + 1, bx + 1, gy - 2, D + 5, darkOak);
      g.box(bx - 1, gy - 3, D + 5, bx + 1, gy - 2, D + 8, darkOak);
      g.box(bx - 1, gy + 2, D + 7, bx + 1, gy + 36, D + 9, darkOak);
    }
    g.box(58, gy + 10, D + 7, 120, gy + 11, D + 9, oak);
    for (let rx = 60; rx <= 118; rx += 4) {
      g.box(rx, gy + 2, D + 8, rx, gy + 9, D + 8, darkOak);
    }
    g.box(58, gy + 35, D + 1, 120, gy + 37, D + 9, oak);
  }
  // 4 Freeport banner poles on front piers (clothParts = 4)
  for (const fx of [A + 4, 65, 113, B - 4]) {
    g.box(fx - 1, PLATE - 10, D + 2, fx + 1, PLATE - 9, D + 11, iron, 'forged_metal');
  }
  // Front glazed windows (8 glassPanes)
  for (const wx of [50, 128]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D,
      inwardSign: -1,
      centerU: wx,
      y0: GRADE + 14,
      halfU: 6,
      height: 18,
      frameFn: quoin,
      mullionFn: darkOak,
      arched: true,
    });
  }
  for (const fy of [FLOOR2 + 12, FLOOR3 + 10]) {
    for (const wx of [50, MID, 128]) {
      cutWindow(g, glassSpecs, {
        axis: 'z',
        wallOuter: D,
        inwardSign: -1,
        centerU: wx,
        y0: fy,
        halfU: 6,
        height: 16,
        frameFn: quoin,
        mullionFn: darkOak,
      });
    }
  }

  // 5. REAR FACADE (-Z, z = C = 36): Flanking stepped piers, barred high windows & downspouts around counterweight shaft
  const rearWall = wallFrame(g, 'rear', C);
  for (const px of [A + 4, 65, 113, B - 4]) {
    steppedPier(rearWall, { center: px, base: 0, spring: FLOOR2 - 2, half: 4, stone: quoin, trim: plinth });
    steppedPier(rearWall, { center: px, base: FLOOR2 + 2, spring: FLOOR3 - 2, half: 3, stone: quoin, trim: plinth });
    steppedPier(rearWall, { center: px, base: FLOOR3 + 2, spring: PLATE - 4, half: 3, stone: quoin, trim: plinth });
  }
  for (const dx of [A + 10, B - 10]) {
    g.box(dx - 1, GRADE, C - 3, dx + 1, PLATE - 3, C - 1, iron, 'forged_metal');
    g.box(dx - 2, PLATE - 6, C - 4, dx + 2, PLATE - 2, C - 1, iron, 'forged_metal');
  }
  // Rear 1F, 2F & 3F flanking barred windows (6 glassPanes)
  for (const wy of [GRADE + 16, FLOOR2 + 12, FLOOR3 + 10]) {
    for (const wx of [50, 128]) {
      cutWindow(g, glassSpecs, {
        axis: 'z',
        wallOuter: C,
        inwardSign: 1,
        centerU: wx,
        y0: wy,
        halfU: 6,
        height: 16,
        frameFn: quoin,
        mullionFn: darkOak,
        ironFn: iron,
        barred: true,
      });
    }
  }

  // 6. LEFT (-X, x = A = 32) & RIGHT (+X, x = B = 146): 3-story industrial arched windows, bracketed ledges & inspection ladders
  for (const side of [-1, 1]) {
    const planeX = side < 0 ? A : B;
    const face = side < 0 ? 'left' : 'right';
    const inSign = -side;
    const wf = wallFrame(g, face, planeX);
    for (const pz of [C + 4, 72, 106, D - 4]) {
      steppedPier(wf, { center: pz, base: 0, spring: FLOOR2 - 2, half: 3, stone: quoin, trim: plinth });
      steppedPier(wf, { center: pz, base: FLOOR2 + 2, spring: FLOOR3 - 2, half: 3, stone: quoin, trim: plinth });
      steppedPier(wf, { center: pz, base: FLOOR3 + 2, spring: PLATE - 4, half: 3, stone: quoin, trim: plinth });
    }
    // Timber & iron bracketed maintenance ledges at 2F & 3F
    const lx0 = side < 0 ? planeX - 5 : planeX + 1;
    const lx1 = side < 0 ? planeX - 1 : planeX + 5;
    for (const ly of [FLOOR2 - 2, FLOOR3 - 2]) {
      g.box(lx0, ly, C + 12, lx1, ly + 1, D - 12, oak);
      for (const kz of [54, 89, 124]) {
        g.box(lx0, ly - 5, kz - 1, lx1, ly - 1, kz + 1, iron, 'forged_metal');
      }
    }
    // Exterior forged-iron inspection ladder climbing each side flank (z = 114..118)
    const ladX = side < 0 ? planeX - 3 : planeX + 3;
    g.box(ladX, GRADE + 2, 114, ladX, PLATE - 4, 114, iron, 'forged_metal');
    g.box(ladX, GRADE + 2, 118, ladX, PLATE - 4, 118, iron, 'forged_metal');
    for (let ry = GRADE + 4; ry <= PLATE - 6; ry += 5) {
      g.box(ladX, ry, 114, ladX, ry, 118, iron, 'forged_metal');
    }
    // Deep industrial arched windows across all 3 stories (6 per side = 12 glassPanes)
    for (const wy of [GRADE + 14, FLOOR2 + 12, FLOOR3 + 10]) {
      for (const wz of [56, 89]) {
        cutWindow(g, glassSpecs, {
          axis: 'x',
          wallOuter: planeX,
          inwardSign: inSign,
          centerU: wz,
          y0: wy,
          halfU: 6,
          height: 16,
          frameFn: quoin,
          mullionFn: darkOak,
          arched: true,
        });
      }
    }
    addLantern(g, planeX + side * 5, GRADE + 30, 72, iron, lamp);
    addLantern(g, planeX + side * 5, GRADE + 30, 106, iron, lamp);
  }

  // 7. Pitched Verdigris-Copper Roof with 4 Side Skylight Dormers (+4 glassPanes -> 30 total!)
  lockRoof(g, {
    x0: A,
    x1: B,
    z0: C,
    z1: D,
    plate: PLATE,
    rise: 34,
    hip: false,
    kick: 2,
    sag: 0,
    cover: roof,
    wall,
    over: 6,
  });
  const midZ = Math.floor((C + D) / 2);
  g.box(A - 4, PLATE + 35, midZ - 1, B + 4, PLATE + 38, midZ + 1, brass, 'forged_metal');

  for (const side of [-1, 1]) {
    const wallX = side < 0 ? A : B;
    for (const dz of [64, 114]) {
      const x0 = side < 0 ? wallX - 1 : wallX - 12;
      const x1 = side < 0 ? wallX + 12 : wallX + 1;
      g.box(x0, PLATE + 5, dz - 7, x1, PLATE + 21, dz + 7, oak);
      g.clearBox(x0 + side, PLATE + 8, dz - 5, x1 - side, PLATE + 18, dz + 5);
      g.box(wallX, PLATE + 8, dz, wallX, PLATE + 18, dz, darkOak);
      g.box(wallX, PLATE + 13, dz - 5, wallX, PLATE + 13, dz + 5, darkOak);
      for (let dy = 0; dy <= 6; dy += 1) {
        g.box(x0 - 1, PLATE + 21 + dy, dz - 8 + dy, x1 + 1, PLATE + 22 + dy, dz + 8 - dy, roof);
      }
      glassSpecs.push({
        axis: 'x',
        cellX: wallX - side * 1.2 + 0.5,
        cellY: PLATE + 13,
        cellZ: dz + 0.5,
        wCells: 11,
        hCells: 11,
        tint: 0x8eb8cc,
      });
    }
  }
}

function buildShellSpec(mapper, glassSpecs) {
  const roomCx = +((mapper.toX(A + 6) + mapper.toX(B - 6)) * 0.5).toFixed(4);
  const roomCz = +((mapper.toZ(C + 6) + mapper.toZ(D - 6)) * 0.5).toFixed(4);
  const roomHx = +((B - A - 12) * VS * 0.5).toFixed(4);
  const roomHz = +((D - C - 12) * VS * 0.5).toFixed(4);
  const doorCx = mapper.toX(MID + 0.5);

  const mkWindows = (yLo, yHi) =>
    Object.freeze(
      glassSpecs
        .filter((gs) => gs.cellY >= yLo && gs.cellY <= yHi)
        .slice(0, 8)
        .map((gs) => {
          const halfSpan = Math.max(0.35, +(gs.wCells * VS * 0.5).toFixed(4));
          if (gs.axis === 'x') {
            const sgn = gs.cellX < (A + B) * 0.5 ? -1 : 1;
            return Object.freeze({
              x: +(roomCx + sgn * Math.max(0.2, roomHx - 0.42)).toFixed(4),
              z: mapper.toZ(gs.cellZ),
              hx: 0.42,
              hz: Math.min(halfSpan, +(roomHz - 0.2).toFixed(4)),
            });
          }
          const sgn = gs.cellZ < (C + D) * 0.5 ? -1 : 1;
          return Object.freeze({
            x: mapper.toX(gs.cellX),
            z: +(roomCz + sgn * Math.max(0.2, roomHz - 0.42)).toFixed(4),
            hx: Math.min(halfSpan, +(roomHx - 0.2).toFixed(4)),
            hz: 0.42,
          });
        })
    );

  return Object.freeze({
    mode: 'procedural',
    culture: 'freeport',
    wealthTier: 3,
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: 0,
        ceiling: STORY1_M,
        kind: 'harbor_warehouse',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([
          Object.freeze({
            x: doorCx,
            z: +(roomCz + Math.max(0.2, roomHz - 0.8)).toFixed(4),
            hx: +(15.5 * VS).toFixed(4),
            hz: 0.8,
          }),
        ]),
        windows: mkWindows(GRADE, FLOOR2),
        stairs: Object.freeze([
          Object.freeze({
            x: mapper.toX(132),
            z: mapper.toZ(75),
            hx: +(6.5 * VS).toFixed(4),
            hz: +(22 * VS).toFixed(4),
            landing: 'south',
          }),
        ]),
        fixed: Object.freeze([]),
      }),
      Object.freeze({
        roomId: 2,
        floorId: 1,
        floorY: STORY1_M,
        ceiling: STORY2_M,
        kind: 'winch_engine_room',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: mkWindows(FLOOR2, FLOOR3),
        stairs: Object.freeze([
          Object.freeze({
            x: mapper.toX(132),
            z: mapper.toZ(105),
            hx: +(6.5 * VS).toFixed(4),
            hz: +(22 * VS).toFixed(4),
            landing: 'north',
          }),
        ]),
        fixed: Object.freeze([]),
      }),
      Object.freeze({
        roomId: 3,
        floorId: 2,
        floorY: +(STORY1_M + STORY2_M).toFixed(6),
        ceiling: STORY3_M,
        kind: 'tower_control_loft',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: mkWindows(FLOOR3, PLATE + 26),
        stairs: Object.freeze([]),
        fixed: Object.freeze([]),
      }),
    ]),
  });
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const pal = {
    wall: makeAshlar(0x666d75, 0x89929c),
    plinth: makeAshlar(0x3f454d, 0x575f69),
    quoin: makeAshlar(0x9098a1, 0xacb4bd),
    oak: makeTimber(0x6e4f36),
    darkOak: makeTimber(0x473120),
    plank: makeTimber(0x826043),
    roof: makeCopperTile(0x36736a),
    iron: makeMetal(0x3a4047),
    brass: makeMetal(0xc79e46),
    lamp: () => 0xffd785,
  };

  const glassSpecs = [];
  buildWinchTowerHall(g, pal, glassSpecs);
  buildRearCounterweightShaft(g, pal);
  buildFrontHoistJibAndKinetic(g, pal);

  const mapper = makeGridMapper(g);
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

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) =>
      Object.freeze({
        position: Object.freeze([
          mapper.toX(gs.cellX),
          mapper.toY(gs.cellY),
          mapper.toZ(gs.cellZ),
        ]),
        size: Object.freeze([
          +(gs.wCells * VS).toFixed(4),
          +(gs.hCells * VS).toFixed(4),
        ]),
        axis: gs.axis,
        tint: gs.tint,
        opacity: 0.36,
      })
    )
  );

  // 4 Freeport sail-guild banners on front piers
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([mapper.toX(A + 4), mapper.toY(PLATE - 24), mapper.toZ(D + 9.5)]),
      size: Object.freeze([1.0, 2.8]),
      tint: 0x1f4f78,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.1,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(65), mapper.toY(PLATE - 24), mapper.toZ(D + 9.5)]),
      size: Object.freeze([1.0, 2.8]),
      tint: 0xc48b2d,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(113), mapper.toY(PLATE - 24), mapper.toZ(D + 9.5)]),
      size: Object.freeze([1.0, 2.8]),
      tint: 0xc48b2d,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.7,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B - 4), mapper.toY(PLATE - 24), mapper.toZ(D + 9.5)]),
      size: Object.freeze([1.0, 2.8]),
      tint: 0x1f4f78,
      pin: 'top',
      amplitude: 0.13,
      phase: 2.5,
    }),
  ]);

  const kineticParts = Object.freeze([
    Object.freeze({
      node: 'winch_hoist',
      mode: 'actuator',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([
        mapper.toX(MID),
        mapper.toY(PLATE + 12),
        mapper.toZ(D + 23),
      ]),
      amplitude: 0.18,
      speed: 1.5,
    }),
  ]);

  const shellSpec = buildShellSpec(mapper, glassSpecs);
  const extra = {
    facadePlan,
    interiorMeta: Object.freeze({ ...interiorMeta, shellSpec }),
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
  };

  const handle = finish(id, g, ctx, extra);
  const yShift = -(GRADE * VS);
  for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
    const buf = handle.object3D.buffers[i];
    const pos = buf.positions;
    for (let j = 1; j < pos.length; j += 3) {
      pos[j] += yShift;
    }
    if (buf.materialKey === 'winch_hoist') {
      buf.name = 'winch_hoist';
      if (handle.object3D.children?.[i]) {
        handle.object3D.children[i].name = 'winch_hoist';
      }
    }
  }
  const shiftedBounds = {
    min: {
      x: handle.bounds.min.x,
      y: +(handle.bounds.min.y + yShift).toFixed(5),
      z: handle.bounds.min.z,
    },
    max: {
      x: handle.bounds.max.x,
      y: +(handle.bounds.max.y + yShift).toFixed(5),
      z: handle.bounds.max.z,
    },
  };
  handle.bounds = shiftedBounds;
  handle.object3D.bounds = shiftedBounds;
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6.8047},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.9047},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6.8047},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.893,"y":0.9,"z":-0.0266},"yaw":3.1416},"contactLocal":{"position":{"x":-0.893,"y":0.9,"z":-0.7266},"yaw":3.1416},"exitLocal":{"position":{"x":-0.893,"y":0.9,"z":-0.0266},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0418,"y":0,"z":-0.3898},"yaw":3.1416},"contactLocal":{"position":{"x":1.0418,"y":0,"z":-1.0898},"yaw":3.1416},"exitLocal":{"position":{"x":1.0418,"y":0,"z":-0.3898},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.9047]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-0.893,0.9,-0.7266]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0418,0,-1.0898],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.7218,14.6281,12.9094],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.1114,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.8098,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.1114,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.8098,"z":0,"hx":1.9606,"hz":4.6016,"floorY":0,"ceiling":3.1},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.0006,"z":0,"hx":1.7698,"hz":4.6016,"floorY":0,"ceiling":3.1},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-1.8098,"z":0,"hx":1.9606,"hz":4.6016,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":2.0006,"z":0,"hx":1.7698,"hz":4.6016,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.8295,0,0],[1.1157,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-0.8295,3.25,0],[1.1157,3.25,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.8098,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.0006,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-1.8098,3.25,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[2.0006,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.1114,"z":0,"hx":1.659,"hz":4.6016,"floorY":0,"ceiling":3.1},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.699,"z":0,"hx":2.0713,"hz":4.6016,"floorY":0,"ceiling":3.1},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-2.1114,"z":0,"hx":1.659,"hz":4.6016,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":1.699,"z":0,"hx":2.0713,"hz":4.6016,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.2819,0,0],[0.6634,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-1.2819,3.25,0],[0.6634,3.25,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.1114,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.699,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-2.1114,3.25,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[1.699,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
