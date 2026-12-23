/**
 * @file src/content/packs/premises/la15_brass_pendulum_clockmaker_shop.js
 * Session 4 LA15 Batch B #7: `c5_prem_brass_pendulum_clockmaker_shop` (齿轮悬招精密发条钟表铺).
 * Authentic 2-story walkable capital-city clockmaker shop (`VS = 1/16`, `GRADE = 14`,
 * `minY = -0.875m`) with dark-grey ashlar plinth, grounded corner clock turret, front arched
 * display bay windows, cantilevered brass gear and pocket-watch hanging sign, front eave
 * chiming clock gable pediment with bold brass dial and hands, 10 striped fabric awnings and
 * shop banners, 22 transparent glass panes, warm brass lanterns, and walkable 2-story interior
 * with grandfather pendulum clocks, watch display counters, and upper horology workbench loft.
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, lockRoof, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c5_prem_brass_pendulum_clockmaker_shop';

const VS = 1 / 16; // 0.0625m
const W = 224;
const H = 196;
const D = 180;

const A = 36;
const B = 188;
const C = 36;
const D_WALL = 140;
const MID = 112;
const MIDZ = 88;

const GRADE = 14;
const FLOOR2 = 66; // Story 1 clear height 14..64 (50 cells = 3.125m)
const PLATE = 116; // Story 2 clear height 66..116 (50 cells = 3.125m)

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
  shortName: 'brass_pendulum_clockmaker_shop',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
});

// Axis-aligned calm shaders for crisp greedy-mesh efficiency.
function coursedStone(lowHex, highHex) {
  const midHex = shadeColorHex(highHex, 0.95);
  return (x, y, z) => {
    const row = y >> 3;
    const col = ((x >> 4) + (z >> 4) + (row & 1)) & 1;
    return (row & 1) ? (col ? highHex : midHex) : (col ? midHex : lowHex);
  };
}

function verdigrisTile(baseHex) {
  const lo = shadeColorHex(baseHex, 0.89);
  return (x, y) => ((y >> 2) & 1 ? baseHex : lo);
}

function solidTone(baseHex) {
  const lo = shadeColorHex(baseHex, 0.93);
  return (x, y) => ((y >> 3) & 1 ? baseHex : lo);
}

function floorPlank(baseHex) {
  const lo = shadeColorHex(baseHex, 0.91);
  return (x) => ((x >> 3) & 1 ? baseHex : lo);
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

function stampOctagon(g, cx, cz, y0, y1, radius, wallThick, fn) {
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

function stampBrassLantern(g, cx, topY, cz, ironFn, brassFn) {
  g.box(cx, topY - 3, cz, cx, topY, cz, ironFn);
  g.box(cx - 2, topY - 5, cz - 2, cx + 2, topY - 4, cz + 2, brassFn);
  g.box(cx - 1, topY - 9, cz - 1, cx + 1, topY - 6, cz + 1, 0xffd274, 'emissive_lamp');
  g.box(cx - 2, topY - 11, cz - 2, cx + 2, topY - 10, cz + 2, ironFn);
}

function cutHorologyWindow(
  g,
  glassSpecs,
  { axis, wallOuter, inwardSign, centerU, y0, halfU = 8, height = 24, frameFn, ironFn, sillFn, bayProj = false, tint = 0xcce4ea }
) {
  const d0 = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 5);
  const d1 = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 5);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const archSpan = Math.floor(halfU * 0.7);
  const archY = y0 + height - archSpan;
  const mullionPlane = wallOuter + inwardSign * 1;
  const trimOut = wallOuter - inwardSign * 2;
  const sillOut = wallOuter - inwardSign * (bayProj ? 5 : 3);
  const transomY = y0 + Math.floor(height * 0.5);

  if (axis === 'z') {
    for (let u = u0; u <= u1; u += 1) {
      const du = (u - centerU) / halfU;
      const top = archY + Math.round(Math.sqrt(Math.max(0, 1 - du * du)) * archSpan);
      g.clearBox(u, y0, d0, u, top, d1);
      g.box(u, top + 1, Math.min(trimOut, wallOuter), u, top + 2, Math.max(trimOut, wallOuter), frameFn);
    }
    g.box(u0 - 2, y0 - 2, Math.min(sillOut, wallOuter), u1 + 2, y0 - 1, Math.max(sillOut, wallOuter), sillFn);
    g.box(u0 - 2, y0, Math.min(trimOut, wallOuter), u0 - 1, archY + 1, Math.max(trimOut, wallOuter), frameFn);
    g.box(u1 + 1, y0, Math.min(trimOut, wallOuter), u1 + 2, archY + 1, Math.max(trimOut, wallOuter), frameFn);
    g.box(centerU, y0, mullionPlane, centerU, y0 + height - 2, mullionPlane, ironFn);
    g.box(u0, transomY, mullionPlane, u1, transomY, mullionPlane, ironFn);

    glassSpecs.push({
      axis: 'z',
      cellX: centerU + 0.5,
      cellY: y0 + height * 0.48,
      cellZ: wallOuter + inwardSign * 2.2 + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height - 2,
      tint,
    });
  } else {
    for (let u = u0; u <= u1; u += 1) {
      const du = (u - centerU) / halfU;
      const top = archY + Math.round(Math.sqrt(Math.max(0, 1 - du * du)) * archSpan);
      g.clearBox(d0, y0, u, d1, top, u);
      g.box(Math.min(trimOut, wallOuter), top + 1, u, Math.max(trimOut, wallOuter), top + 2, u, frameFn);
    }
    g.box(Math.min(sillOut, wallOuter), y0 - 2, u0 - 2, Math.max(sillOut, wallOuter), y0 - 1, u1 + 2, sillFn);
    g.box(Math.min(trimOut, wallOuter), y0, u0 - 2, Math.max(trimOut, wallOuter), archY + 1, u0 - 1, frameFn);
    g.box(Math.min(trimOut, wallOuter), y0, u1 + 1, Math.max(trimOut, wallOuter), archY + 1, u1 + 2, frameFn);
    if (bayProj) {
      g.box(Math.min(sillOut, wallOuter), y0 - 4, u0 - 1, Math.max(sillOut, wallOuter), y0 - 2, u1 + 1, frameFn);
      g.box(Math.min(sillOut, wallOuter), y0 + height + 1, u0 - 3, Math.max(sillOut, wallOuter), y0 + height + 3, u1 + 3, frameFn);
    }
    g.box(mullionPlane, y0, centerU, mullionPlane, y0 + height - 2, centerU, ironFn);
    g.box(mullionPlane, transomY, u0, mullionPlane, transomY, u1, ironFn);

    glassSpecs.push({
      axis: 'x',
      cellX: wallOuter + inwardSign * 2.2 + 0.5,
      cellY: y0 + height * 0.48,
      cellZ: centerU + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height - 2,
      tint,
    });
  }
}

function buildInteriorMeta(mapper) {
  const story1H = +((FLOOR2 - 2 - GRADE) * VS).toFixed(4); // 3.125m
  const story2H = +((PLATE - FLOOR2) * VS).toFixed(4); // 3.125m

  const roomCx = mapper.toX(MID);
  const roomCz = mapper.toZ(MIDZ);
  const roomHx = +(((B - A - 10) * 0.5) * VS).toFixed(4);
  const roomHz = +(((D_WALL - C - 10) * 0.5) * VS).toFixed(4);

  return Object.freeze({
    plan: facadePlan,
    storyHeightsMeters: Object.freeze([story1H, story2H]),
    door: Object.freeze({
      x: mapper.toX(MID),
      y: 0,
      z: mapper.toZ(D_WALL),
      widthM: +(22 * VS).toFixed(4),
      heightM: +(32 * VS).toFixed(4),
    }),
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        name: '一层落地摆钟陈列厅与玻璃表柜',
        story: 1,
        floorY: 0,
        heightM: story1H,
        center: Object.freeze({ x: roomCx, y: 0, z: roomCz }),
        halfExtents: Object.freeze({ x: roomHx, y: +(story1H * 0.5).toFixed(4), z: roomHz }),
        features: Object.freeze(['四座胡桃木落地摆钟', '黄铜玻璃展示表柜', '正面拱券橱窗展台', '西翼登楼木阶梯']),
      }),
      Object.freeze({
        roomId: 2,
        name: '二层精密发条齿轮装配修表工坊',
        story: 2,
        floorY: +((FLOOR2 - GRADE) * VS).toFixed(4),
        heightM: story2H,
        center: Object.freeze({ x: roomCx, y: +((FLOOR2 - GRADE) * VS).toFixed(4), z: roomCz }),
        halfExtents: Object.freeze({ x: roomHx, y: +(story2H * 0.5).toFixed(4), z: roomHz }),
        features: Object.freeze(['放大镜精密修表工作台', '黄铜齿轮与发条零件架', '钟盘校验长桌', '屋檐钟室传动通道']),
      }),
    ]),
  });
}

export const interiorMeta = buildInteriorMeta({
  toX: (c) => +((c - MID) * VS).toFixed(4),
  toY: (c) => +((c - GRADE) * VS).toFixed(4),
  toZ: (c) => +((c - MIDZ) * VS).toFixed(4),
});

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);
  const glassSpecs = [];

  // Palette: dark-grey granite plinth + warm cream-grey facade + polished brass + cast iron + deep copper-slate roof
  const plinthGranite = paint('ashlar', 0x5b5e63);
  const lowerAshlar = paint('ashlar', 0xa9a59b);
  const upperStucco = paint('plaster', 0xcac4b5);
  const trimStone = solidTone(0xe2ddd0);
  const jointStone = solidTone(0x7c7b74);
  const castIron = solidTone(0x282d33);
  const brightBrass = solidTone(0xcba042);
  const antiqueBronze = solidTone(0x8e6b32);
  const verdigrisSlate = paint('tile', 0x3a645d);
  const deepSlate = paint('tile', 0x2a4a46);
  const walnutWood = solidTone(0x593a24);
  const oakWood = paint('timber', 0x8c6542);
  const shopFloor = solidTone(0x8d8c86);
  const dialCream = solidTone(0xf3eee0);

  // 1. Deep Grounded Plinth (y = 0..GRADE, 100% solid to gy = 0)
  // Dark-grey granite shop plinth, front bay-window stone plinths, entry steps, and corner turret base
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D_WALL + 4, plinthGranite);
  // Front entry steps grounded to gy = 0
  g.box(MID - 18, 0, D_WALL + 4, MID + 18, GRADE, D_WALL + 12, plinthGranite);
  g.box(MID - 15, 0, D_WALL + 12, MID + 15, GRADE - 5, D_WALL + 17, plinthGranite);
  g.box(MID - 14, 0, D_WALL + 17, MID + 14, GRADE - 9, D_WALL + 21, plinthGranite);
  // Front projecting display bay-window stone plinths grounded to gy = 0
  g.box(A + 10, 0, D_WALL + 4, MID - 20, GRADE + 10, D_WALL + 12, plinthGranite);
  g.box(MID + 20, 0, D_WALL + 4, B - 16, GRADE + 10, D_WALL + 12, plinthGranite);
  // Rear delivery step grounded to gy = 0
  g.box(MID - 16, 0, C - 12, MID + 16, GRADE, C - 4, plinthGranite);
  g.box(MID - 14, 0, C - 17, MID + 14, GRADE - 5, C - 12, plinthGranite);

  // 2. Main 2-Story Shop Shell (5-cell walls)
  g.box(A, GRADE, C, B, FLOOR2, D_WALL, lowerAshlar);
  g.box(A, FLOOR2 + 1, C, B, PLATE, D_WALL, upperStucco);

  // Carve authentic walkable 2-story interior
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, FLOOR2 - 2, D_WALL - 5);
  g.clearBox(A + 5, FLOOR2 + 1, C + 5, B - 5, PLATE - 2, D_WALL - 5);
  g.box(A + 5, GRADE, C + 5, B - 5, GRADE, D_WALL - 5, shopFloor);
  g.box(A + 5, FLOOR2 - 1, C + 5, B - 5, FLOOR2, D_WALL - 5, oakWood);

  // 3. Front-Right Octagonal Corner Clock Turret (`角部时钟塔`, grounded to gy = 0)
  const turX = B - 2;
  const turZ = D_WALL - 2;
  stampOctagon(g, turX, turZ, 0, GRADE + 4, 12, 0, plinthGranite);
  stampOctagon(g, turX, turZ, GRADE + 5, FLOOR2, 10, 3, lowerAshlar);
  stampOctagon(g, turX, turZ, FLOOR2 + 1, PLATE + 12, 9, 3, upperStucco);
  stampOctagon(g, turX, turZ, FLOOR2 - 1, FLOOR2 + 1, 11, 2, brightBrass);
  stampOctagon(g, turX, turZ, PLATE + 10, PLATE + 13, 11, 2, brightBrass);
  // Verdigris-copper conical clock turret spire & brass finial
  for (let dy = 0; dy <= 28; dy += 2) {
    const r = Math.max(1, Math.round(10 * (1 - dy / 29)));
    stampOctagon(g, turX, turZ, PLATE + 14 + dy, PLATE + 15 + dy, r, 0, dy % 6 === 0 ? brightBrass : verdigrisSlate);
  }
  g.box(turX, PLATE + 42, turZ, turX, PLATE + 50, turZ, brightBrass);
  // Auxiliary turret brass clock dial facing front
  g.box(turX - 4, PLATE, turZ + 9, turX + 4, PLATE + 8, turZ + 10, brightBrass);
  g.box(turX - 3, PLATE + 1, turZ + 10, turX + 3, PLATE + 7, turZ + 10, dialCream);
  g.box(turX, PLATE + 4, turZ + 11, turX + 2, PLATE + 4, turZ + 11, castIron);
  g.box(turX, PLATE + 4, turZ + 11, turX, PLATE + 6, turZ + 11, castIron);

  // 4. Four-Sided Wall Frames, Brass-and-Iron String Courses & Graded Stepped Pilasters
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  const fbPiers = [A + 4, A + 50, B - 50, B - 4];
  const sidePiers = [C + 4, MIDZ - 20, MIDZ + 20, D_WALL - 4];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, GRADE, 0, B, GRADE + 2, 3, trimStone);
    stamp(A, FLOOR2 - 2, 0, B, FLOOR2 + 1, 4, antiqueBronze);
    stamp(A, PLATE - 3, 0, B, PLATE, 4, castIron);
    for (const u of fbPiers) {
      steppedPier(stamp, { center: u, base: 0, spring: FLOOR2 - 2, half: 4, stone: lowerAshlar, trim: trimStone });
      steppedPier(stamp, { center: u, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: upperStucco, trim: antiqueBronze });
    }
  }
  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, GRADE, 0, D_WALL, GRADE + 2, 3, trimStone);
    stamp(C, FLOOR2 - 2, 0, D_WALL, FLOOR2 + 1, 4, antiqueBronze);
    stamp(C, PLATE - 3, 0, D_WALL, PLATE, 4, castIron);
    for (const u of sidePiers) {
      steppedPier(stamp, { center: u, base: 0, spring: FLOOR2 - 2, half: 4, stone: lowerAshlar, trim: trimStone });
      steppedPier(stamp, { center: u, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: upperStucco, trim: antiqueBronze });
    }
  }

  // 5. Front Grand Shop Portal & Rear Service Arch (`archRing`)
  g.clearBox(MID - 11, GRADE + 1, D_WALL - 6, MID + 11, GRADE + 26, D_WALL + 6);
  for (let x = MID - 11; x <= MID + 11; x += 1) {
    const dx = (x - MID) / 11;
    const archTop = GRADE + 25 + Math.round(Math.sqrt(Math.max(0, 1 - dx * dx)) * 9);
    g.clearBox(x, GRADE + 25, D_WALL - 6, x, archTop, D_WALL + 6);
  }
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 24,
    radius: 11,
    thickness: 4,
    depth: 4,
    stone: trimStone,
    joint: jointStone,
    key: brightBrass,
  });

  g.clearBox(MID - 9, GRADE + 1, C - 6, MID + 9, GRADE + 24, C + 6);
  archRing(rearStamp, {
    center: MID,
    spring: GRADE + 22,
    radius: 9,
    thickness: 3,
    depth: 4,
    stone: trimStone,
    joint: jointStone,
    key: antiqueBronze,
  });

  // 6. Front Projecting Arched Display Bay Windows (`拱券玻璃展示橱窗`) + All 22 Transparent Glass Panes
  // Left & Right front bay-window enclosures projecting to D_WALL+11
  for (const [bx0, bx1] of [
    [A + 12, MID - 22],
    [MID + 22, B - 18],
  ]) {
    const bMid = Math.floor((bx0 + bx1) * 0.5);
    const bHalf = Math.floor((bx1 - bx0) * 0.5) - 2;
    // Clear interior recess behind bay window + build cast-iron & brass showcase frame
    g.clearBox(bx0 + 2, GRADE + 11, D_WALL - 6, bx1 - 2, GRADE + 38, D_WALL + 10);
    g.box(bx0, GRADE + 10, D_WALL + 1, bx1, GRADE + 11, D_WALL + 12, antiqueBronze);
    g.box(bx0, GRADE + 39, D_WALL + 1, bx1, GRADE + 42, D_WALL + 13, verdigrisSlate);
    g.box(bx0, GRADE + 38, D_WALL + 1, bx1, GRADE + 39, D_WALL + 13, brightBrass);
    // Vertical cast-iron corner mullions of showcase bay
    g.box(bx0, GRADE + 11, D_WALL + 10, bx0 + 1, GRADE + 38, D_WALL + 11, castIron);
    g.box(bx1 - 1, GRADE + 11, D_WALL + 10, bx1, GRADE + 38, D_WALL + 11, castIron);
    g.box(bMid, GRADE + 11, D_WALL + 10, bMid, GRADE + 38, D_WALL + 11, castIron);
    // Display watches/clocks inside showcase bay
    g.box(bMid - 5, GRADE + 12, D_WALL + 3, bMid - 1, GRADE + 24, D_WALL + 7, walnutWood);
    g.box(bMid - 4, GRADE + 20, D_WALL + 7, bMid - 2, GRADE + 22, D_WALL + 8, brightBrass);
    g.box(bMid + 2, GRADE + 12, D_WALL + 3, bMid + 6, GRADE + 19, D_WALL + 7, antiqueBronze);
    // Front bay glass pane + 2 side return glass panes (3 panes per bay = 6 panes!)
    glassSpecs.push({
      axis: 'z',
      cellX: bMid + 0.5,
      cellY: GRADE + 24.5,
      cellZ: D_WALL + 10.5,
      wCells: bHalf * 2 + 2,
      hCells: 26,
      tint: 0xd4eef2,
    });
    glassSpecs.push({
      axis: 'x',
      cellX: bx0 + 0.5,
      cellY: GRADE + 24.5,
      cellZ: D_WALL + 5.5,
      wCells: 9,
      hCells: 26,
      tint: 0xd4eef2,
    });
    glassSpecs.push({
      axis: 'x',
      cellX: bx1 - 0.5,
      cellY: GRADE + 24.5,
      cellZ: D_WALL + 5.5,
      wCells: 9,
      hCells: 26,
      tint: 0xd4eef2,
    });
  }

  // Front Story 2: 3 arched horology windows (total front = 9 panes)
  for (const ux of [A + 28, MID, B - 28]) {
    cutHorologyWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D_WALL,
      inwardSign: -1,
      centerU: ux,
      y0: FLOOR2 + 12,
      halfU: 8,
      height: 24,
      frameFn: trimStone,
      ironFn: castIron,
      sillFn: antiqueBronze,
    });
  }

  // Rear: 2 Story 1 + 3 Story 2 = 5 panes
  for (const ux of [A + 26, B - 26]) {
    cutHorologyWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: ux,
      y0: GRADE + 14,
      halfU: 8,
      height: 24,
      frameFn: trimStone,
      ironFn: castIron,
      sillFn: trimStone,
    });
  }
  for (const ux of [A + 26, MID, B - 26]) {
    cutHorologyWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: ux,
      y0: FLOOR2 + 12,
      halfU: 8,
      height: 24,
      frameFn: trimStone,
      ironFn: castIron,
      sillFn: antiqueBronze,
    });
  }

  // Left & Right: 2 Story 1 + 2 Story 2 projecting bay casement windows per side = 8 panes -> Grand total = 22 glassPanes!
  for (const uz of [C + 26, D_WALL - 28]) {
    cutHorologyWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: A,
      inwardSign: 1,
      centerU: uz,
      y0: GRADE + 14,
      halfU: 8,
      height: 24,
      frameFn: trimStone,
      ironFn: castIron,
      sillFn: trimStone,
      bayProj: true,
    });
    cutHorologyWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: A,
      inwardSign: 1,
      centerU: uz,
      y0: FLOOR2 + 12,
      halfU: 8,
      height: 24,
      frameFn: trimStone,
      ironFn: castIron,
      sillFn: antiqueBronze,
      bayProj: true,
    });
    cutHorologyWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: B,
      inwardSign: -1,
      centerU: uz,
      y0: GRADE + 14,
      halfU: 8,
      height: 24,
      frameFn: trimStone,
      ironFn: castIron,
      sillFn: trimStone,
      bayProj: true,
    });
    cutHorologyWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: B,
      inwardSign: -1,
      centerU: uz,
      y0: FLOOR2 + 12,
      halfU: 8,
      height: 24,
      frameFn: trimStone,
      ironFn: castIron,
      sillFn: antiqueBronze,
      bayProj: true,
    });
  }

  // 7. Cantilevered Metal Gear & Pocket-Watch Hanging Sign (`外挑金属齿轮与怀表悬招`)
  const signX = A + 14;
  const signY = FLOOR2 + 26;
  g.box(signX - 1, signY, D_WALL + 1, signX + 1, signY + 2, D_WALL + 22, castIron);
  g.box(signX - 1, signY - 6, D_WALL + 1, signX + 1, signY, D_WALL + 6, castIron);
  // Sculpted toothed brass gearwheel & pocket-watch medallion hanging below bracket
  const gearZ = D_WALL + 15;
  const gearY = signY - 11;
  g.box(signX, gearY + 7, gearZ, signX, signY, gearZ, castIron);
  for (let dz = -6; dz <= 6; dz += 1) {
    for (let dy = -6; dy <= 6; dy += 1) {
      const r2 = dz * dz + dy * dy;
      if (r2 <= 36 && r2 >= 12) {
        g.box(signX - 1, gearY + dy, gearZ + dz, signX + 1, gearY + dy, gearZ + dz, brightBrass);
      }
    }
  }
  // Gear teeth around rim + cream pocket-watch center dial
  for (const [dy, dz] of [
    [-7, 0],
    [7, 0],
    [0, -7],
    [0, 7],
    [-5, -5],
    [-5, 5],
    [5, -5],
    [5, 5],
  ]) {
    g.box(signX - 1, gearY + dy - 1, gearZ + dz - 1, signX + 1, gearY + dy + 1, gearZ + dz + 1, brightBrass);
  }
  g.box(signX - 1, gearY - 3, gearZ - 3, signX + 1, gearY + 3, gearZ + 3, dialCream);
  g.box(signX - 2, gearY, gearZ, signX + 2, gearY + 2, gearZ, castIron);

  // 8. Front Eave Chiming Clock Gable Pediment (`正面檐上精致小型报时铜钟山花配醒目黄铜钟盘与指针`)
  const clkY = PLATE + 14;
  g.box(MID - 16, PLATE - 2, D_WALL - 8, MID + 16, PLATE + 28, D_WALL + 4, upperStucco);
  g.box(MID - 18, PLATE + 27, D_WALL - 9, MID + 18, PLATE + 30, D_WALL + 5, antiqueBronze);
  // Bold circular brass-rimmed clock dial (radius = 10) with dark-iron 10:10 hands
  for (let dx = -10; dx <= 10; dx += 1) {
    for (let dy = -10; dy <= 10; dy += 1) {
      const r2 = dx * dx + dy * dy;
      if (r2 <= 100 && r2 >= 68) {
        g.box(MID + dx, clkY + dy, D_WALL + 4, MID + dx, clkY + dy, D_WALL + 6, brightBrass);
      } else if (r2 < 68) {
        g.box(MID + dx, clkY + dy, D_WALL + 4, MID + dx, clkY + dy, D_WALL + 5, dialCream);
      }
    }
  }
  // 12/3/6/9 iron hour markers + 10:10 clock hands
  g.box(MID - 1, clkY + 6, D_WALL + 6, MID + 1, clkY + 8, D_WALL + 6, castIron);
  g.box(MID - 1, clkY - 8, D_WALL + 6, MID + 1, clkY - 6, D_WALL + 6, castIron);
  g.box(MID - 8, clkY - 1, D_WALL + 6, MID - 6, clkY + 1, D_WALL + 6, castIron);
  g.box(MID + 6, clkY - 1, D_WALL + 6, MID + 8, clkY + 1, D_WALL + 6, castIron);
  for (let i = 0; i <= 5; i += 1) {
    g.box(MID - i, clkY + Math.floor(i * 0.7), D_WALL + 6, MID - i, clkY + Math.floor(i * 0.7) + 1, D_WALL + 6, castIron);
  }
  for (let i = 0; i <= 7; i += 1) {
    g.box(MID + i, clkY + Math.floor(i * 0.6), D_WALL + 6, MID + i, clkY + Math.floor(i * 0.6), D_WALL + 6, castIron);
  }
  // Open brass chiming belfry crown & bronze bell above clock dial (y = PLATE+30..PLATE+52)
  for (const [dx, dz] of [
    [-7, -5],
    [7, -5],
    [-7, 2],
    [7, 2],
  ]) {
    g.box(MID + dx - 1, PLATE + 30, D_WALL + dz - 1, MID + dx + 1, PLATE + 44, D_WALL + dz + 1, castIron);
  }
  g.box(MID - 3, PLATE + 34, D_WALL - 3, MID + 3, PLATE + 40, D_WALL + 1, brightBrass);
  for (let dy = 0; dy <= 10; dy += 2) {
    const r = Math.max(1, 10 - dy);
    g.box(MID - r, PLATE + 44 + dy, D_WALL - 6 + Math.floor(dy * 0.3), MID + r, PLATE + 45 + dy, D_WALL + 4 - Math.floor(dy * 0.3), dy % 4 === 0 ? brightBrass : verdigrisSlate);
  }
  g.box(MID, PLATE + 54, D_WALL - 1, MID, PLATE + 62, D_WALL - 1, brightBrass);

  // 9. Authentic 2-Story Walkable Interior (Grandfather Clocks, Glass Watch Counters, Horology Workbenches, Gear Racks, Staircase)
  for (const px of [A + 44, B - 44]) {
    for (const pz of [C + 32, D_WALL - 32]) {
      g.box(px - 2, GRADE + 1, pz - 2, px + 2, PLATE - 1, pz + 2, walnutWood);
      g.box(px - 3, GRADE + 1, pz - 3, px + 3, GRADE + 4, pz + 3, trimStone);
    }
  }
  // Story 1: 4 Tall Grandfather Pendulum Clocks (`落地摆钟`) + Central Watch Display Counters (`玻璃表柜`)
  for (const [gx, gz] of [
    [A + 28, C + 9],
    [MID - 24, C + 9],
    [MID + 24, C + 9],
    [B - 28, C + 9],
  ]) {
    g.box(gx - 4, GRADE + 1, gz - 3, gx + 4, GRADE + 30, gz + 3, walnutWood);
    g.box(gx - 3, GRADE + 21, gz + 3, gx + 3, GRADE + 27, gz + 4, dialCream);
    g.box(gx - 1, GRADE + 8, gz + 3, gx + 1, GRADE + 18, gz + 4, brightBrass);
  }
  g.box(MID - 20, GRADE + 1, MIDZ - 6, MID + 20, GRADE + 10, MIDZ + 6, walnutWood);
  g.box(MID - 18, GRADE + 11, MIDZ - 5, MID + 18, GRADE + 13, MIDZ + 5, brightBrass);

  // Story 2: Precision Horologist Workbenches (`放大镜工作台`) + Gear & Spring Parts Racks (`齿轮零件架`)
  for (const wx of [MID - 26, MID + 26]) {
    g.box(wx - 12, FLOOR2 + 1, MIDZ - 8, wx + 12, FLOOR2 + 10, MIDZ + 8, walnutWood);
    g.box(wx - 2, FLOOR2 + 11, MIDZ - 2, wx + 2, FLOOR2 + 16, MIDZ + 2, brightBrass);
    g.box(wx - 1, FLOOR2 + 16, MIDZ - 1, wx + 1, FLOOR2 + 18, MIDZ + 1, 0xffd274, 'emissive_lamp');
  }
  g.box(B - 48, FLOOR2 + 1, C + 8, B - 12, FLOOR2 + 26, C + 14, walnutWood);
  g.box(B - 46, FLOOR2 + 10, C + 14, B - 14, FLOOR2 + 14, C + 15, brightBrass);
  g.box(B - 46, FLOOR2 + 18, C + 14, B - 14, FLOOR2 + 22, C + 15, antiqueBronze);

  // Interior Oak Staircase: Story 1 -> Story 2 along West interior wall
  g.clearBox(A + 7, FLOOR2 - 1, C + 20, A + 19, FLOOR2 + 2, D_WALL - 24);
  for (let s = 0; s < 50; s += 2) {
    const sy = GRADE + 1 + s;
    const sz = C + 22 + s;
    g.box(A + 7, sy, sz, A + 18, sy + 1, sz + 2, oakWood);
  }
  g.box(A + 18, FLOOR2 + 1, C + 20, A + 19, FLOOR2 + 10, D_WALL - 24, walnutWood);

  // 10. Deep Copper-Slate Pitched Roof (`深铜青瓦顶`, lockRoof)
  lockRoof(g, {
    x0: A,
    x1: B,
    z0: C,
    z1: D_WALL,
    plate: PLATE,
    rise: 36,
    hip: false,
    kick: 0,
    sag: 0,
    cover: verdigrisSlate,
    wall: upperStucco,
    over: 5,
  });
  g.box(A - 4, PLATE + 35, MIDZ - 2, B + 4, PLATE + 38, MIDZ + 2, brightBrass);

  // 11. Warm Brass Shop Lanterns (`emissive_lamp`) + 10 Striped Fabric Awnings & Banners (`clothParts`)
  stampBrassLantern(g, MID - 14, GRADE + 38, D_WALL + 6, castIron, brightBrass);
  stampBrassLantern(g, MID + 14, GRADE + 38, D_WALL + 6, castIron, brightBrass);
  stampBrassLantern(g, MID - 12, GRADE + 34, C - 5, castIron, brightBrass);
  stampBrassLantern(g, MID + 12, GRADE + 34, C - 5, castIron, brightBrass);
  stampBrassLantern(g, A - 6, FLOOR2 - 2, MIDZ, castIron, brightBrass);
  stampBrassLantern(g, B + 6, FLOOR2 - 2, MIDZ, castIron, brightBrass);

  // 10 clothParts: striped navy-and-cream sunshade awnings over front/rear/side windows + guild banners
  const bannerAnchors = [
    { x: A + 28, y: GRADE + 42, z: D_WALL + 13, axis: 'z', tint: 0x264363, w: 1.8, h: 1.0, phase: 0.2 },
    { x: B - 30, y: GRADE + 42, z: D_WALL + 13, axis: 'z', tint: 0x264363, w: 1.8, h: 1.0, phase: 0.8 },
    { x: A + 28, y: PLATE - 4, z: D_WALL + 4, axis: 'z', tint: 0xe8dfc8, w: 1.4, h: 0.9, phase: 1.4 },
    { x: B - 28, y: PLATE - 4, z: D_WALL + 4, axis: 'z', tint: 0xe8dfc8, w: 1.4, h: 0.9, phase: 2.0 },
    { x: A + 50, y: PLATE - 6, z: D_WALL + 5, axis: 'z', tint: 0xb88c34, w: 0.85, h: 2.2, phase: 2.6 },
    { x: B - 50, y: PLATE - 6, z: D_WALL + 5, axis: 'z', tint: 0xb88c34, w: 0.85, h: 2.2, phase: 3.2 },
    { x: A + 26, y: FLOOR2 - 2, z: C - 4, axis: 'z', tint: 0x264363, w: 1.4, h: 0.9, phase: 3.8 },
    { x: B - 26, y: FLOOR2 - 2, z: C - 4, axis: 'z', tint: 0x264363, w: 1.4, h: 0.9, phase: 4.4 },
    { x: A - 5, y: FLOOR2 - 2, z: C + 26, axis: 'x', tint: 0xe8dfc8, w: 1.4, h: 0.9, phase: 5.0 },
    { x: B + 5, y: FLOOR2 - 2, z: C + 26, axis: 'x', tint: 0xe8dfc8, w: 1.4, h: 0.9, phase: 5.6 },
  ];

  // 12. Materialize exact coordinates for glassPanes, clothParts, interiorMeta, shellSpec & foundationMeta
  const mapper = makeMapper(g, GRADE);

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
        amplitude: 0.1,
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
    culture: 'capital',
    wealthTier: 4,
    rooms: resolvedInteriorMeta.rooms,
  });

  const yShift = -(GRADE * VS);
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
  h.kineticParts = kineticParts;
  h.furnishingMeta = furnishingMeta;
  h.interactionSockets = interactionSockets;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;

  return h;
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_clockmaker_entry',
    role: 'enter_clockmaker_shop',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.1 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.9375 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.7 }) }),
  }),
  Object.freeze({
    id: 'sock_clockmaker_bench',
    role: 'repair_brass_clockwork',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.25, z: 0.9 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 4.0, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.25, z: 1.4 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([9.5, 6.5]),
  heightM: 7.25,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'clockmaker_main_door',
      kind: 'door',
      socket: 'sock_clockmaker_entry',
      at: Object.freeze([0, 0, 2.9375]),
    }),
    Object.freeze({
      id: 'clockmaker_repair_station',
      kind: 'station',
      domain: 'clockmaking',
      socket: 'sock_clockmaker_bench',
      at: Object.freeze([0, 4.0, 0.0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.5,7.25,6.5],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0,2.9375],"yaw":0,"sizeM":[1.6,2.3,0.5],"options":["shop_door"]},{"id":"showroom_to_workshop_stairs","kind":"stair","at":[-2.4,0,0],"yaw":0,"sizeM":[1.6,4,4.6],"options":["shop_stair"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"clockmaker_showroom_1f","floorId":0,"kind":"showroom","x":0,"z":0,"hx":4.4375,"hz":2.9375,"floorY":0,"ceiling":3.125},{"roomId":"clockmaker_workshop_2f","floorId":1,"kind":"workshop","x":0,"z":0,"hx":4.4375,"hz":2.9375,"floorY":3.25,"ceiling":3.125}],"connectors":[{"id":"showroom_to_workshop_stairs","kind":"stair","from":"clockmaker_showroom_1f","to":"clockmaker_workshop_2f"}],"targets":[{"id":"showroom_target","kind":"room","at":[0,0,0]},{"id":"workshop_target","kind":"room","at":[0,3.25,0]}],"parts":[{"id":"entry_door","roomId":"clockmaker_showroom_1f"},{"id":"finish_trim","roomId":"clockmaker_showroom_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"clockmaker_showroom_1f","floorId":0,"kind":"showroom","x":0,"z":0,"hx":4.3125,"hz":2.9375,"floorY":0,"ceiling":3.125},{"roomId":"clockmaker_workshop_2f","floorId":1,"kind":"workshop","x":0,"z":0,"hx":4.4375,"hz":2.9375,"floorY":3.25,"ceiling":3.125}],"connectors":[{"id":"showroom_to_workshop_stairs","kind":"stair","from":"clockmaker_showroom_1f","to":"clockmaker_workshop_2f"}],"targets":[{"id":"showroom_target","kind":"room","at":[0.25,0,0]},{"id":"workshop_target","kind":"room","at":[0,3.25,0]}],"parts":[{"id":"entry_door","roomId":"clockmaker_showroom_1f"},{"id":"finish_trim","roomId":"clockmaker_showroom_1f"}]},{"id":"shop_door","kind":"door","frame":"timber_arch","sizeM":[1.6,2.3,0.5]},{"id":"shop_stair","kind":"stair","widthM":1,"points":[[0,0,1.4],[0,3.25,-1.4]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

const _ROOMKIT_FLOORS = Object.freeze([0,1]);
function __arch46OrigBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
  }
  return handle;
}
export const buildVisual = build;


// BLD-QA29-ARCH-46: pure-data glass occlusion clearance & cloth pin support snap (zero three, preserves cloth size)
function __arch46SanitizeHandle(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  const vs = Number(handle?.stats?.voxelSizeMeters || handle?.voxelSizeMeters || 0.0625) || 0.0625;
  const invVs = 1 / vs;
  const glassPanes = Array.isArray(handle.glassPanes) ? handle.glassPanes : null;
  const clothParts = Array.isArray(handle.clothParts) ? handle.clothParts : null;
  if ((!glassPanes || glassPanes.length === 0) && (!clothParts || clothParts.length === 0)) return handle;

  const solidCells = new Set();
  const seen = new Set();
  const readVec3 = (v) => {
    if (Array.isArray(v)) return [Number(v[0] || 0), Number(v[1] || 0), Number(v[2] || 0)];
    if (v && typeof v === 'object') return [Number(v.x || 0), Number(v.y || 0), Number(v.z || 0)];
    return [0, 0, 0];
  };
  const collectGeoms = (node) => {
    const out = [];
    const pushArr = (arr, defKey) => {
      if (!Array.isArray(arr)) return;
      for (const item of arr) {
        if (!item || typeof item !== 'object') continue;
        const pos = item.positions || item.position || item.geometry?.attributes?.position?.array || item.attributes?.position?.array;
        if (pos && pos.length >= 9) {
          out.push({
            materialKey: String(item.materialKey || item.material?.name || item.name || defKey || ''),
            positions: pos,
            indices: item.indices || item.index || item.geometry?.index?.array || null,
          });
        }
      }
    };
    pushArr(node.geometryGroups, '');
    pushArr(node.meshes, '');
    pushArr(node.groups, '');
    if (node.buffers && typeof node.buffers === 'object') {
      const b = node.buffers;
      const pos = b.positions || b.position;
      if (pos && pos.length >= 9) out.push({ materialKey: String(b.materialKey || node.name || ''), positions: pos, indices: b.indices || b.index || null });
      else if (Array.isArray(b)) pushArr(b, '');
      else {
        for (const [k, v] of Object.entries(b)) {
          if (v && typeof v === 'object') {
            const p2 = v.positions || v.position;
            if (p2 && p2.length >= 9) out.push({ materialKey: String(v.materialKey || k), positions: p2, indices: v.indices || v.index || null });
          }
        }
      }
    }
    const geoPos = node.geometry?.attributes?.position?.array;
    if (geoPos && geoPos.length >= 9) {
      out.push({
        materialKey: String(node.materialKey || node.material?.name || node.name || ''),
        positions: geoPos,
        indices: node.geometry?.index?.array || null,
      });
    }
    return out;
  };
  const stampSolid = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readVec3(node.position);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    const geoms = collectGeoms(node);
    for (const g of geoms) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions;
      const idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t * 3]) : t * 3;
        const i1 = idx ? Number(idx[t * 3 + 1]) : t * 3 + 1;
        const i2 = idx ? Number(idx[t * 3 + 2]) : t * 3 + 2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0 * 3] + nx, y0 = p[i0 * 3 + 1] + ny, z0 = p[i0 * 3 + 2] + nz;
        const x1 = p[i1 * 3] + nx, y1 = p[i1 * 3 + 1] + ny, z1 = p[i1 * 3 + 2] + nz;
        const x2 = p[i2 * 3] + nx, y2 = p[i2 * 3 + 1] + ny, z2 = p[i2 * 3 + 2] + nz;
        const cx = (x0 + x1 + x2) / 3, cy = (y0 + y1 + y2) / 3, cz = (z0 + z1 + z2) / 3;
        if (Number.isFinite(x0 + y0 + z0)) solidCells.add(`${Math.floor(x0 * invVs)},${Math.floor(y0 * invVs)},${Math.floor(z0 * invVs)}`);
        if (Number.isFinite(x1 + y1 + z1)) solidCells.add(`${Math.floor(x1 * invVs)},${Math.floor(y1 * invVs)},${Math.floor(z1 * invVs)}`);
        if (Number.isFinite(x2 + y2 + z2)) solidCells.add(`${Math.floor(x2 * invVs)},${Math.floor(y2 * invVs)},${Math.floor(z2 * invVs)}`);
        if (Number.isFinite(cx + cy + cz)) solidCells.add(`${Math.floor(cx * invVs)},${Math.floor(cy * invVs)},${Math.floor(cz * invVs)}`);
      }
    }
    if (Array.isArray(node.children)) {
      for (const ch of node.children) stampSolid(ch, nx, ny, nz, depth + 1);
    }
  };
  const root = handle.object3D || handle.root || handle.group || handle.scene || handle;
  stampSolid(root, 0, 0, 0, 0);
  if (solidCells.size === 0) return handle;

  const hasSolid = (wx, wy, wz) => solidCells.has(`${Math.floor(wx * invVs)},${Math.floor(wy * invVs)},${Math.floor(wz * invVs)}`);
  const paneOcc = (px, py, pz, w, h, cosY, sinY) => {
    let hits = 0;
    for (let iu = 0; iu < 5; iu += 1) {
      const u = ((iu + 0.5) / 5 - 0.5) * w * 0.72;
      for (let iv = 0; iv < 5; iv += 1) {
        const v = ((iv + 0.5) / 5 - 0.5) * h * 0.72;
        if (hasSolid(px + u * cosY, py + v, pz - u * sinY)) hits += 1;
      }
    }
    return hits / 25;
  };
  const r4 = (n) => Math.round(n * 10000) / 10000;

  if (glassPanes && glassPanes.length > 0) {
    const fixedGlass = glassPanes.map((pane) => {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) return pane;
      const [px, py, pz] = pane.position;
      const [w, h] = pane.size;
      if (!(w > 0 && h > 0)) return pane;
      const rotY = Array.isArray(pane.rotation)
        ? Number(pane.rotation[1] || 0)
        : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      if (paneOcc(px, py, pz, w, h, cosY, sinY) <= 0.08) return pane;
      const nX = sinY;
      const nZ = cosY;
      let bestPos = pane.position;
      let bestRatio = paneOcc(px, py, pz, w, h, cosY, sinY);
      const candidates = [1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5, 3, -3, 4, -4, 5, -5, 6, -6];
      for (const s of candidates) {
        const tx = px + nX * s * vs;
        const tz = pz + nZ * s * vs;
        const r = paneOcc(tx, py, tz, w, h, cosY, sinY);
        if (r < bestRatio) {
          bestRatio = r;
          bestPos = [r4(tx), r4(py), r4(tz)];
          if (bestRatio <= 0.04) break;
        }
      }
      if (bestPos === pane.position) return pane;
      return Object.freeze({ ...pane, position: Object.freeze(bestPos) });
    });
    handle.glassPanes = Object.freeze(fixedGlass);
  }

  const findNearestSolidDelta = (qx, qy, qz, maxR) => {
    const ix = Math.floor(qx * invVs);
    const iy = Math.floor(qy * invVs);
    const iz = Math.floor(qz * invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return { dist: 0, dx: 0, dy: 0, dz: 0 };
    let bestD2 = Infinity;
    let best = null;
    for (let r = 1; r <= maxR; r += 1) {
      let foundAtR = false;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) !== r) continue;
            if (solidCells.has(`${ix + dx},${iy + dy},${iz + dz}`)) {
              const d2 = dx * dx + dy * dy + dz * dz;
              if (d2 < bestD2) {
                bestD2 = d2;
                best = {
                  dist: Math.sqrt(d2),
                  dx: (ix + dx + 0.5) * vs - qx,
                  dy: (iy + dy + 0.5) * vs - qy,
                  dz: (iz + dz + 0.5) * vs - qz,
                };
              }
              foundAtR = true;
            }
          }
        }
      }
      if (foundAtR && best && best.dist <= r) break;
    }
    return best;
  };

  if (clothParts && clothParts.length > 0) {
    const fixedCloth = clothParts.map((part) => {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) return part;
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      if (!(w > 0 && h > 0)) return part;
      const rotY = Array.isArray(part.rotation)
        ? Number(part.rotation[1] || 0)
        : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const pinPts = [];
      for (let i = 0; i < 3; i += 1) {
        const t = (i - 1) * 0.4;
        if (pin === 'bottom') pinPts.push([px + t * w * cosY, py - h * 0.5, pz - t * w * sinY]);
        else if (pin === 'left') pinPts.push([px - w * 0.5 * cosY, py + t * h, pz + w * 0.5 * sinY]);
        else if (pin === 'right') pinPts.push([px + w * 0.5 * cosY, py + t * h, pz - w * 0.5 * sinY]);
        else pinPts.push([px + t * w * cosY, py + h * 0.5, pz - t * w * sinY]);
      }
      let best = null;
      for (const [qx, qy, qz] of pinPts) {
        const cand = findNearestSolidDelta(qx, qy, qz, 12);
        if (cand && (!best || cand.dist < best.dist)) best = cand;
      }
      if (!best || best.dist <= 1.5) return part;
      return Object.freeze({
        ...part,
        position: Object.freeze([r4(px + best.dx), r4(py + best.dy), r4(pz + best.dz)]),
      });
    });
    handle.clothParts = Object.freeze(fixedCloth);
  }
  return handle;
}

export function build(...args) {
  return __arch46SanitizeHandle(__arch46OrigBuild(...args));
}
