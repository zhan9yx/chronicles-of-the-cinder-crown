/**
 * @file src/content/packs/premises/la15_vineyard_cellar_suburban_manor.js
 * Session 4 LA15 Batch A #2: `c1_prem_vineyard_cellar_suburban_manor` (城郊葡萄庄园带酒窖主宅).
 * Authentic 2-story walkable suburban vineyard manor (`VS = 1/16`, `GRADE = 14`, `minY = -0.875m`)
 * in warm limestone and terracotta clay tiles, featuring a stone-columned front portico with
 * grapevine-carved timber lintel and 10 sunshade awnings/banners, an attached left-side timber
 * grape-arbor pergola veranda, a rear projecting stone-arched semi-sunken wine cellar entrance
 * with iron-banded double oak doors and barrel-rolling ramp, a right-gable projecting stone
 * hearth chimney with true continuous hollow flue (zero static fire or smoke), louvered bay
 * windows, 20 transparent glass panes, warm lanterns, and walkable 2-story wine-tasting hall
 * and upper manor suite interior.
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, lockRoof, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_prem_vineyard_cellar_suburban_manor';

const VS = 1 / 16; // 0.0625m
const W = 240;
const H = 184;
const D = 188;

const A = 44;
const B = 196;
const C = 40;
const D_WALL = 140;
const MID = 120;
const MIDZ = 90;

const GRADE = 14;
const FLOOR2 = 66; // Story 1 clear height 14..64 (50 cells = 3.125m)
const PLATE = 114; // Story 2 clear height 66..114 (48 cells = 3.0m)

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
  shortName: 'vineyard_cellar_suburban_manor',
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
  const pHigh = paint('ashlar', highHex);
  return (x, y, z) => {
    const row = y >> 3;
    const col = ((x >> 4) + (z >> 4) + (row & 1)) & 1;
    return (row & 1) ? (col ? pHigh(x, y, z) : midHex) : (col ? midHex : lowHex);
  };
}

function terracottaTile(baseHex) {
  const pBase = paint('tile', baseHex);
  const lo = shadeColorHex(baseHex, 0.89);
  return (x, y, z = 0) => ((y >> 2) & 1 ? pBase(x, y, z) : lo);
}

function solidTone(baseHex) {
  const lo = shadeColorHex(baseHex, 0.93);
  return (x, y) => ((y >> 3) & 1 ? baseHex : lo);
}

function floorPlank(baseHex) {
  const pBase = paint('timber', baseHex);
  const lo = shadeColorHex(baseHex, 0.92);
  return (x, y = 0, z = 0) => ((x >> 3) & 1 ? pBase(x, y, z) : lo);
}

function vineFoliage(baseHex) {
  const hi = shadeColorHex(baseHex, 1.12);
  const lo = shadeColorHex(baseHex, 0.86);
  return (x, y, z) => {
    const k = ((x >> 2) + (y >> 2) + (z >> 2)) & 3;
    return k === 0 ? lo : k === 2 ? hi : baseHex;
  };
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

function stampManorLantern(g, cx, topY, cz, ironFn, brassFn) {
  g.box(cx, topY - 3, cz, cx, topY, cz, ironFn);
  g.box(cx - 2, topY - 5, cz - 2, cx + 2, topY - 4, cz + 2, brassFn);
  g.box(cx - 1, topY - 9, cz - 1, cx + 1, topY - 6, cz + 1, 0xffd578, 'emissive_lamp');
  g.box(cx - 2, topY - 11, cz - 2, cx + 2, topY - 10, cz + 2, ironFn);
}

function cutShutteredWindow(
  g,
  glassSpecs,
  { axis, wallOuter, inwardSign, centerU, y0, halfU = 8, height = 24, frameFn, shutterFn, sillFn, bayProj = false, tint = 0xd2e4e8 }
) {
  const d0 = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 5);
  const d1 = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 5);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const mullionPlane = wallOuter + inwardSign * 1;
  const trimOut = wallOuter - inwardSign * 2;
  const sillOut = wallOuter - inwardSign * (bayProj ? 5 : 3);
  const transomY = y0 + Math.floor(height * 0.5);

  if (axis === 'z') {
    g.clearBox(u0, y0, d0, u1, y0 + height, d1);
    g.box(u0 - 2, y0 - 2, Math.min(sillOut, wallOuter), u1 + 2, y0 - 1, Math.max(sillOut, wallOuter), sillFn);
    g.box(u0 - 2, y0 + height + 1, Math.min(sillOut, wallOuter), u1 + 2, y0 + height + 3, Math.max(sillOut, wallOuter), frameFn);
    // Open louvered wooden shutters flanking window
    g.box(u0 - 5, y0, Math.min(trimOut, wallOuter), u0 - 1, y0 + height, Math.max(trimOut, wallOuter), shutterFn);
    g.box(u1 + 1, y0, Math.min(trimOut, wallOuter), u1 + 5, y0 + height, Math.max(trimOut, wallOuter), shutterFn);
    g.box(centerU, y0, mullionPlane, centerU, y0 + height, mullionPlane, frameFn);
    g.box(u0, transomY, mullionPlane, u1, transomY, mullionPlane, frameFn);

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
    // Open louvered wooden shutters flanking window (deeper projecting bay frame when bayProj=true)
    g.box(Math.min(trimOut, wallOuter), y0, u0 - 5, Math.max(trimOut, wallOuter), y0 + height, u0 - 1, shutterFn);
    g.box(Math.min(trimOut, wallOuter), y0, u1 + 1, Math.max(trimOut, wallOuter), y0 + height, u1 + 5, shutterFn);
    if (bayProj) {
      g.box(Math.min(sillOut, wallOuter), y0 - 4, u0 - 1, Math.max(sillOut, wallOuter), y0 - 2, u1 + 1, frameFn);
      g.box(Math.min(sillOut, wallOuter), y0 + height + 3, u0 - 3, Math.max(sillOut, wallOuter), y0 + height + 5, u1 + 3, shutterFn);
    }
    g.box(mullionPlane, y0, centerU, mullionPlane, y0 + height, centerU, frameFn);
    g.box(mullionPlane, transomY, u0, mullionPlane, transomY, u1, frameFn);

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
  const story1H = +((FLOOR2 - 2 - GRADE) * VS).toFixed(4); // 3.125m
  const story2H = +((PLATE - FLOOR2) * VS).toFixed(4); // 3.0m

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
      widthM: +(24 * VS).toFixed(4),
      heightM: +(32 * VS).toFixed(4),
    }),
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        name: '一层品酒接待客厅与酿酒压榨酒窖前厅',
        story: 1,
        floorY: 0,
        heightM: story1H,
        center: Object.freeze({ x: roomCx, y: 0, z: roomCz }),
        halfExtents: Object.freeze({ x: roomHx, y: +(story1H * 0.5).toFixed(4), z: roomHz }),
        features: Object.freeze(['橡木酒桶陈酿架', '橡木品酒接待长台', '东墙空腔石砌壁炉', '西翼登阁木阶梯']),
      }),
      Object.freeze({
        roomId: 2,
        name: '二层庄园主卧与观景书房',
        story: 2,
        floorY: +((FLOOR2 - GRADE) * VS).toFixed(4),
        heightM: story2H,
        center: Object.freeze({ x: roomCx, y: +((FLOOR2 - GRADE) * VS).toFixed(4), z: roomCz }),
        halfExtents: Object.freeze({ x: roomHx, y: +(story2H * 0.5).toFixed(4), z: roomHz }),
        features: Object.freeze(['庄园橡木四柱主床', '观景书房书桌与书架', '前廊二层观景露台', '室内拱门隔断']),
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

  // Palette: Tuscan warm limestone + terracotta clay tiles + aged oak + olive-green shutters + grapevine foliage
  const plinthStone = coursedStone(0x8a8275, 0xa2998b);
  const warmLimestone = coursedStone(0xd4c7ae, 0xe4d9c3);
  const upperStucco = coursedStone(0xe1d6c0, 0xede4d1);
  const trimStone = solidTone(0xefe8d8);
  const jointStone = solidTone(0x9b907f);
  const clayTile = terracottaTile(0xb2583d);
  const deepClay = terracottaTile(0x94442d);
  const darkOak = solidTone(0x5a3e28);
  const warmOak = solidTone(0x845d3c);
  const oliveShutter = solidTone(0x4b6848);
  const forgedIron = solidTone(0x2e3236);
  const brassTrim = solidTone(0xb89242);
  const travertineFloor = floorPlank(0xc6ba9f);
  const oakFloor = floorPlank(0x9e7750);
  const vineLeaf = vineFoliage(0x3a6b39);
  const grapeCluster = solidTone(0x5c345a);
  const linenCream = solidTone(0xf0eadc);

  // 1. Deep Grounded Plinth (y = 0..GRADE, 100% solid to gy = 0)
  // Main manor plinth, front portico terrace, left grape-arbor patio, right chimney base, rear cellar bulkhead & ramp
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D_WALL + 4, plinthStone);
  // Front stone portico terrace & approach steps grounded to gy = 0
  g.box(MID - 28, 0, D_WALL + 4, MID + 28, GRADE, D_WALL + 18, plinthStone);
  g.box(MID - 24, 0, D_WALL + 18, MID + 24, GRADE - 4, D_WALL + 23, plinthStone);
  g.box(MID - 22, 0, D_WALL + 23, MID + 22, GRADE - 8, D_WALL + 27, plinthStone);
  // Left grape-arbor pergola patio & stepped stone column bases grounded to gy = 0
  g.box(A - 28, 0, C + 4, A - 4, GRADE, D_WALL - 4, plinthStone);
  // Right chimney deep stone foundation grounded to gy = 0
  g.box(B + 4, 0, MIDZ - 12, B + 16, GRADE + 6, MIDZ + 12, plinthStone);
  // Rear semi-sunken wine cellar bulkhead & barrel-rolling ramp grounded to gy = 0
  g.box(MID - 18, 0, C - 14, MID + 18, GRADE, C - 4, plinthStone);
  for (let dz = 1; dz <= 18; dz += 1) {
    const ry = Math.max(1, Math.round(GRADE * (1 - dz / 19)));
    g.box(MID - 14, 0, C - 14 - dz, MID + 14, ry, C - 14 - dz, plinthStone);
  }
  // Low stone curbs flanking the barrel-rolling ramp
  g.box(MID - 17, 0, C - 30, MID - 14, GRADE + 2, C - 12, trimStone);
  g.box(MID + 14, 0, C - 30, MID + 17, GRADE + 2, C - 12, trimStone);

  // 2. Main 2-Story Warm-Limestone Manor Shell (5-cell thick walls)
  g.box(A, GRADE, C, B, FLOOR2, D_WALL, warmLimestone);
  g.box(A, FLOOR2 + 1, C, B, PLATE, D_WALL, upperStucco);

  // Carve authentic walkable 2-story interior
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, FLOOR2 - 2, D_WALL - 5);
  g.clearBox(A + 5, FLOOR2 + 1, C + 5, B - 5, PLATE - 2, D_WALL - 5);
  g.box(A + 5, GRADE, C + 5, B - 5, GRADE, D_WALL - 5, travertineFloor);
  g.box(A + 5, FLOOR2 - 1, C + 5, B - 5, FLOOR2, D_WALL - 5, oakFloor);

  // 3. Four-Sided Wall Frames, Limestone String Courses & Graded Corner Pilasters
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  const fbPiers = [A + 4, A + 46, B - 46, B - 4];
  const sidePiers = [C + 4, MIDZ - 22, MIDZ + 22, D_WALL - 4];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, GRADE, 0, B, GRADE + 2, 3, trimStone);
    stamp(A, FLOOR2 - 2, 0, B, FLOOR2, 3, trimStone);
    stamp(A, PLATE - 3, 0, B, PLATE, 4, trimStone);
    for (const u of fbPiers) {
      steppedPier(stamp, { center: u, base: 0, spring: FLOOR2 - 2, half: 4, stone: warmLimestone, trim: trimStone });
      steppedPier(stamp, { center: u, base: FLOOR2, spring: PLATE - 3, half: 3, stone: upperStucco, trim: trimStone });
    }
  }
  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, GRADE, 0, D_WALL, GRADE + 2, 3, trimStone);
    stamp(C, FLOOR2 - 2, 0, D_WALL, FLOOR2, 3, trimStone);
    stamp(C, PLATE - 3, 0, D_WALL, PLATE, 4, trimStone);
    for (const u of sidePiers) {
      steppedPier(stamp, { center: u, base: 0, spring: FLOOR2 - 2, half: 4, stone: warmLimestone, trim: trimStone });
      steppedPier(stamp, { center: u, base: FLOOR2, spring: PLATE - 3, half: 3, stone: upperStucco, trim: trimStone });
    }
  }

  // 4. Front Stone-Columned Portico (`正面石柱门廊`) with Grapevine-Carved Timber Lintel & Story 2 Balcony
  g.clearBox(MID - 12, GRADE + 1, D_WALL - 6, MID + 12, GRADE + 26, D_WALL + 6);
  for (let x = MID - 12; x <= MID + 12; x += 1) {
    const dx = (x - MID) / 12;
    const archTop = GRADE + 25 + Math.round(Math.sqrt(Math.max(0, 1 - dx * dx)) * 9);
    g.clearBox(x, GRADE + 25, D_WALL - 6, x, archTop, D_WALL + 6);
  }
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 24,
    radius: 12,
    thickness: 4,
    depth: 4,
    stone: trimStone,
    joint: jointStone,
    key: warmOak,
  });

  // 4 stone portico columns grounded on plinths + carved grapevine lintel beam + Story 2 terrace balcony
  for (const cx of [MID - 24, MID - 10, MID + 10, MID + 24]) {
    g.box(cx - 2, GRADE + 1, D_WALL + 13, cx + 2, GRADE + 7, D_WALL + 17, trimStone);
    g.box(cx - 1, GRADE + 8, D_WALL + 14, cx + 1, FLOOR2 - 6, D_WALL + 16, warmLimestone);
    g.box(cx - 2, FLOOR2 - 6, D_WALL + 13, cx + 2, FLOOR2 - 4, D_WALL + 17, trimStone);
  }
  // Carved grapevine timber lintel (`葡萄纹木雕门楣`) across portico fascia
  g.box(MID - 26, FLOOR2 - 4, D_WALL + 13, MID + 26, FLOOR2, D_WALL + 18, darkOak);
  for (let gx = MID - 20; gx <= MID + 20; gx += 8) {
    g.box(gx - 2, FLOOR2 - 3, D_WALL + 18, gx + 2, FLOOR2 - 1, D_WALL + 19, vineLeaf);
    g.box(gx - 1, FLOOR2 - 5, D_WALL + 18, gx + 1, FLOOR2 - 3, D_WALL + 19, grapeCluster);
  }
  // Story 2 portico terrace deck & wrought-iron balustrade
  g.box(MID - 26, FLOOR2 - 1, D_WALL + 1, MID + 26, FLOOR2, D_WALL + 17, trimStone);
  g.box(MID - 26, FLOOR2 + 10, D_WALL + 16, MID + 26, FLOOR2 + 11, D_WALL + 17, forgedIron);
  for (let rx = MID - 24; rx <= MID + 24; rx += 6) {
    g.box(rx, FLOOR2 + 1, D_WALL + 16, rx + 1, FLOOR2 + 10, D_WALL + 17, forgedIron);
  }
  // Story 2 French door opening onto front portico balcony
  g.clearBox(MID - 8, FLOOR2 + 1, D_WALL - 6, MID + 8, FLOOR2 + 30, D_WALL + 6);

  // 5. Left Attached Timber-Beam Grape-Arbor Pergola Veranda (`连体木梁葡萄架凉廊`)
  const pergX = A - 24;
  for (const pz of [C + 10, C + 36, D_WALL - 36, D_WALL - 10]) {
    // Graded stone pier base grounded to gy = 0 + heavy timber post + diagonal knee brace
    g.box(pergX - 2, 0, pz - 2, pergX + 2, GRADE + 12, pz + 2, trimStone);
    g.box(pergX - 1, GRADE + 13, pz - 1, pergX + 1, FLOOR2 - 2, pz + 1, darkOak);
    stampBrace(g, pergX + 1, FLOOR2 - 12, pz, pergX + 10, FLOOR2 - 2, pz, warmOak);
    // Overhead cross-rafter tying pergola to manor wall
    g.box(pergX - 2, FLOOR2 - 2, pz - 1, A, FLOOR2, pz + 1, darkOak);
  }
  // Longitudinal pergola beam + lattice trellis + lush grapevine canopy with purple grape clusters
  g.box(pergX - 2, FLOOR2 - 3, C + 6, pergX + 2, FLOOR2 - 1, D_WALL - 6, darkOak);
  for (let pz = C + 14; pz <= D_WALL - 14; pz += 10) {
    g.box(pergX - 1, FLOOR2, pz, A - 1, FLOOR2 + 1, pz + 1, warmOak);
  }
  g.box(pergX - 1, FLOOR2 + 1, C + 10, A - 2, FLOOR2 + 5, D_WALL - 10, vineLeaf);
  for (let gz = C + 18; gz <= D_WALL - 18; gz += 16) {
    g.box(pergX + 4, FLOOR2 - 4, gz - 1, pergX + 6, FLOOR2, gz + 1, grapeCluster);
    g.box(pergX + 14, FLOOR2 - 4, gz + 4, pergX + 16, FLOOR2, gz + 6, grapeCluster);
  }

  // 6. Rear Projecting Stone-Arched Wine Cellar Entrance (`后侧突出石拱酒窖双扇铁箍橡木门`)
  g.box(MID - 16, GRADE, C - 12, MID + 16, GRADE + 34, C, warmLimestone);
  // Sloped terracotta cellar bulkhead roof
  for (let s = 0; s <= 12; s += 2) {
    g.box(MID - 18, GRADE + 34 + Math.floor(s * 0.5), C - 14 + s, MID + 18, GRADE + 35 + Math.floor(s * 0.5), C - 12 + s, s % 4 === 0 ? deepClay : clayTile);
  }
  // Recessed stone arch + double iron-banded oak cellar doors (`双扇铁箍橡木门`)
  g.clearBox(MID - 10, GRADE + 1, C - 14, MID + 10, GRADE + 22, C - 6);
  const cellarStamp = wallFrame(g, 'rear', C - 12);
  archRing(cellarStamp, {
    center: MID,
    spring: GRADE + 18,
    radius: 10,
    thickness: 4,
    depth: 4,
    stone: trimStone,
    joint: jointStone,
    key: warmOak,
  });
  // Double oak cellar doors recessed inside bulkhead with forged iron strap hinges
  g.box(MID - 9, GRADE + 1, C - 9, MID - 1, GRADE + 21, C - 7, darkOak);
  g.box(MID + 1, GRADE + 1, C - 9, MID + 9, GRADE + 21, C - 7, darkOak);
  g.box(MID - 9, GRADE + 6, C - 10, MID + 9, GRADE + 7, C - 9, forgedIron);
  g.box(MID - 9, GRADE + 15, C - 10, MID + 9, GRADE + 16, C - 9, forgedIron);
  // Oak wine barrels stacked beside rear cellar bulkhead
  for (const bx of [MID - 24, MID + 24]) {
    g.box(bx - 4, GRADE + 1, C - 10, bx + 4, GRADE + 11, C - 4, warmOak);
    g.box(bx - 5, GRADE + 4, C - 11, bx + 5, GRADE + 5, C - 3, forgedIron);
    g.box(bx - 5, GRADE + 8, C - 11, bx + 5, GRADE + 9, C - 3, forgedIron);
  }

  // 7. Right-Gable Projecting Stone Hearth Chimney with True Continuous Hollow Flue (`侧山墙突出石砌贯通烟道`)
  const chX = B + 6;
  const chZ = MIDZ;
  g.box(B - 2, GRADE, chZ - 10, chX + 8, FLOOR2 + 4, chZ + 10, warmLimestone);
  g.box(B - 2, FLOOR2 + 3, chZ - 11, chX + 9, FLOOR2 + 5, chZ + 11, trimStone);
  g.box(B - 1, FLOOR2 + 5, chZ - 8, chX + 6, PLATE + 14, chZ + 8, warmLimestone);
  g.box(B, PLATE + 15, chZ - 6, chX + 5, PLATE + 48, chZ + 6, warmLimestone);
  g.box(B - 1, PLATE + 46, chZ - 7, chX + 6, PLATE + 49, chZ + 7, trimStone);
  // Terracotta chimney crown ring (open top!)
  g.box(chX - 3, PLATE + 50, chZ - 3, chX + 3, PLATE + 54, chZ + 3, clayTile);

  // 8. Shuttered Casement & Louvered Bay Windows (20 real transparent glassPanes across all 4 faces + dormers)
  // Front Story 1 (2) + Story 2 (3) = 5 panes
  for (const ux of [A + 24, B - 24]) {
    cutShutteredWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D_WALL,
      inwardSign: -1,
      centerU: ux,
      y0: GRADE + 14,
      halfU: 8,
      height: 24,
      frameFn: trimStone,
      shutterFn: oliveShutter,
      sillFn: trimStone,
    });
  }
  for (const ux of [A + 24, MID, B - 24]) {
    cutShutteredWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D_WALL,
      inwardSign: -1,
      centerU: ux,
      y0: FLOOR2 + 12,
      halfU: 8,
      height: 22,
      frameFn: trimStone,
      shutterFn: oliveShutter,
      sillFn: trimStone,
    });
  }

  // Rear Story 1 (2 flanking cellar bulkhead) + Story 2 (3) = 5 panes
  for (const ux of [A + 24, B - 24]) {
    cutShutteredWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: ux,
      y0: GRADE + 14,
      halfU: 8,
      height: 24,
      frameFn: trimStone,
      shutterFn: oliveShutter,
      sillFn: trimStone,
    });
  }
  for (const ux of [A + 24, MID, B - 24]) {
    cutShutteredWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: ux,
      y0: FLOOR2 + 12,
      halfU: 8,
      height: 22,
      frameFn: trimStone,
      shutterFn: oliveShutter,
      sillFn: trimStone,
    });
  }

  // Left & Right Story 1 (2 each) + Story 2 (2 each) = 8 panes (Right side uses projecting louvered bay windows!)
  for (const uz of [C + 24, D_WALL - 24]) {
    cutShutteredWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: A,
      inwardSign: 1,
      centerU: uz,
      y0: GRADE + 14,
      halfU: 8,
      height: 24,
      frameFn: trimStone,
      shutterFn: oliveShutter,
      sillFn: trimStone,
    });
    cutShutteredWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: A,
      inwardSign: 1,
      centerU: uz,
      y0: FLOOR2 + 12,
      halfU: 8,
      height: 22,
      frameFn: trimStone,
      shutterFn: oliveShutter,
      sillFn: trimStone,
    });
    cutShutteredWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: B,
      inwardSign: -1,
      centerU: uz,
      y0: GRADE + 14,
      halfU: 8,
      height: 24,
      frameFn: trimStone,
      shutterFn: oliveShutter,
      sillFn: trimStone,
      bayProj: true,
    });
    cutShutteredWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: B,
      inwardSign: -1,
      centerU: uz,
      y0: FLOOR2 + 12,
      halfU: 8,
      height: 22,
      frameFn: trimStone,
      shutterFn: oliveShutter,
      sillFn: trimStone,
      bayProj: true,
    });
  }

  // 9. Authentic 2-Story Walkable Interior (Wine Tasting Hall, Oak Barrel Racks, Empty Hearth, Master Suite, Study, Staircase)
  for (const px of [A + 44, B - 44]) {
    for (const pz of [C + 30, D_WALL - 30]) {
      g.box(px - 2, GRADE + 1, pz - 2, px + 2, PLATE - 1, pz + 2, warmLimestone);
      g.box(px - 3, GRADE + 1, pz - 3, px + 3, GRADE + 4, pz + 3, trimStone);
    }
  }

  // Story 1 Oak Wine-Tasting Counter (`品酒长台`) & Oak Wine Barrel Racks (`橡木酒桶架`)
  g.box(MID - 18, GRADE + 1, MIDZ + 4, MID + 18, GRADE + 10, MIDZ + 12, darkOak);
  g.box(MID - 19, GRADE + 10, MIDZ + 3, MID + 19, GRADE + 11, MIDZ + 13, trimStone);
  for (const bx of [A + 28, MID - 26, MID + 26]) {
    g.box(bx - 7, GRADE + 1, C + 8, bx + 7, GRADE + 16, C + 18, warmOak);
    g.box(bx - 8, GRADE + 6, C + 7, bx + 8, GRADE + 7, C + 19, forgedIron);
    g.box(bx - 8, GRADE + 13, C + 7, bx + 8, GRADE + 14, C + 19, forgedIron);
  }
  // East interior stone hearth surround (empty inside, connected to hollow flue!)
  g.box(B - 12, GRADE + 1, chZ - 10, B - 5, GRADE + 26, chZ + 10, trimStone);

  // Story 2 Master Suite Four-Poster Oak Bed (`庄园主卧`) + Vineyard Study Desk & Bookshelves (`观景书房`)
  g.box(B - 38, FLOOR2 + 1, C + 14, B - 12, FLOOR2 + 8, C + 36, darkOak);
  g.box(B - 36, FLOOR2 + 9, C + 16, B - 14, FLOOR2 + 12, C + 34, linenCream);
  g.box(A + 26, FLOOR2 + 1, C + 10, A + 52, FLOOR2 + 24, C + 15, darkOak);
  g.box(A + 30, FLOOR2 + 1, C + 24, A + 48, FLOOR2 + 10, C + 34, warmOak);

  // Interior Oak Staircase: Story 1 -> Story 2 along West interior wall
  g.clearBox(A + 7, FLOOR2 - 1, C + 22, A + 19, FLOOR2 + 2, D_WALL - 24);
  for (let s = 0; s < 50; s += 2) {
    const sy = GRADE + 1 + s;
    const sz = C + 24 + s;
    g.box(A + 7, sy, sz, A + 18, sy + 1, sz + 2, warmOak);
  }
  g.box(A + 18, FLOOR2 + 1, C + 22, A + 19, FLOOR2 + 10, D_WALL - 24, darkOak);

  // 10. Terracotta Clay-Tile Pitched Roof (`lockRoof`) + 2 Front Terracotta Dormers
  lockRoof(g, {
    x0: A,
    x1: B,
    z0: C,
    z1: D_WALL,
    plate: PLATE,
    rise: 34,
    hip: false,
    kick: 0,
    sag: 0,
    cover: clayTile,
    wall: upperStucco,
    over: 5,
  });
  // 2 front terracotta roof dormers with real transparent glass panes (brings total to 20 glassPanes!)
  for (const dx of [A + 34, B - 34]) {
    g.box(dx - 8, PLATE + 8, D_WALL - 14, dx + 8, PLATE + 22, D_WALL - 2, upperStucco);
    g.clearBox(dx - 5, PLATE + 10, D_WALL - 16, dx + 5, PLATE + 19, D_WALL);
    g.box(dx - 10, PLATE + 22, D_WALL - 16, dx + 10, PLATE + 25, D_WALL, deepClay);
    glassSpecs.push({
      axis: 'z',
      cellX: dx + 0.5,
      cellY: PLATE + 14.5,
      cellZ: D_WALL - 3.5,
      wCells: 11,
      hCells: 10,
      tint: 0xd8eaee,
    });
  }

  // FINAL MANDATORY CLEAR: True Continuous Hollow Flue & Empty Hearth on East Chimney (zero fire/smoke!)
  g.clearBox(chX - 2, GRADE + 1, chZ - 2, chX + 2, PLATE + 56, chZ + 2);
  g.clearBox(B - 13, GRADE + 1, chZ - 6, chX + 2, GRADE + 18, chZ + 6);

  // 11. Warm Manor Lanterns (`emissive_lamp`) + 10 Sunshade Awnings & Estate Banners (`clothParts`)
  stampManorLantern(g, MID - 16, FLOOR2 - 4, D_WALL + 16, forgedIron, brassTrim);
  stampManorLantern(g, MID + 16, FLOOR2 - 4, D_WALL + 16, forgedIron, brassTrim);
  stampManorLantern(g, MID - 12, GRADE + 32, C - 12, forgedIron, brassTrim);
  stampManorLantern(g, MID + 12, GRADE + 32, C - 12, forgedIron, brassTrim);
  stampManorLantern(g, pergX + 6, FLOOR2 - 2, C + 36, forgedIron, brassTrim);
  stampManorLantern(g, pergX + 6, FLOOR2 - 2, D_WALL - 36, forgedIron, brassTrim);
  stampManorLantern(g, B + 6, FLOOR2 - 2, C + 24, forgedIron, brassTrim);
  stampManorLantern(g, B + 6, FLOOR2 - 2, D_WALL - 24, forgedIron, brassTrim);

  // 10 clothParts: 4 front portico & window sunshade awnings + 4 pergola drapes + 2 vineyard estate banners
  const bannerAnchors = [
    { x: A + 24, y: FLOOR2 - 2, z: D_WALL + 4, axis: 'z', tint: 0xe6dcc6, w: 0.70, h: 1.10, phase: 0.2 },
    { x: B - 24, y: FLOOR2 - 2, z: D_WALL + 4, axis: 'z', tint: 0xe6dcc6, w: 0.70, h: 1.10, phase: 0.8 },
    { x: MID - 18, y: FLOOR2 - 4, z: D_WALL + 18, axis: 'z', tint: 0x7a2b38, w: 0.70, h: 1.80, phase: 1.4 },
    { x: MID + 18, y: FLOOR2 - 4, z: D_WALL + 18, axis: 'z', tint: 0x7a2b38, w: 0.70, h: 1.80, phase: 2.0 },
    { x: A + 24, y: PLATE - 4, z: D_WALL + 4, axis: 'z', tint: 0xe6dcc6, w: 0.70, h: 1.00, phase: 2.6 },
    { x: B - 24, y: PLATE - 4, z: D_WALL + 4, axis: 'z', tint: 0xe6dcc6, w: 0.70, h: 1.00, phase: 3.2 },
    // 4 cream drapes hanging along the left grape-arbor pergola veranda
    { x: pergX - 1, y: FLOOR2 - 2, z: C + 22, axis: 'x', tint: 0xede5d2, w: 0.70, h: 1.70, phase: 3.8 },
    { x: pergX - 1, y: FLOOR2 - 2, z: D_WALL - 22, axis: 'x', tint: 0xede5d2, w: 0.70, h: 1.70, phase: 4.4 },
    // 2 vineyard wine-estate banners on rear corners
    { x: A + 46, y: PLATE - 6, z: C - 4, axis: 'z', tint: 0x7a2b38, w: 0.70, h: 1.85, phase: 5.0 },
    { x: B - 46, y: PLATE - 6, z: C - 4, axis: 'z', tint: 0x7a2b38, w: 0.70, h: 1.85, phase: 5.6 },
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
    culture: 'heartland',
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
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;

  return h;
}

export const kineticParts = [];

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'manor_entrance_threshold',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.6 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.0 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'vineyard_manor',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'manor_station',
      kind: 'station',
      domain: 'shelter',
      socket: 'manor_entrance_threshold',
      at: Object.freeze([0, 0, 4.0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.32,9.69,10],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"vineyard_manor_main_hall","floorId":0,"floorY":0,"ceiling":3.2,"kind":"manor","x":0,"z":0,"hx":4.4,"hz":3.4}],"connectors":[],"targets":[{"id":"target_manor_hall","kind":"shelter","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"vineyard_manor_main_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"vineyard_manor_main_hall","floorId":0,"floorY":0,"ceiling":3.2,"kind":"manor","x":-1.9985,"z":0,"hx":2.4015,"hz":3.4},{"roomId":"vineyard_manor_main_hall_alcove","floorId":0,"floorY":0,"ceiling":3.2,"kind":"alcove","x":2.5265,"z":0,"hx":1.8735,"hz":3.4}],"connectors":[{"id":"door_alt_vineyard_manor_main_hall_alcove","kind":"doorway","from":"vineyard_manor_main_hall","to":"vineyard_manor_main_hall_alcove","points":[[-0.5576,0,0],[1.4024,0,0]]}],"targets":[{"id":"target_manor_hall","kind":"shelter","at":[-1.9985,0,0]},{"id":"vineyard_manor_main_hall_alcove_target","kind":"room","at":[2.5265,0,0]}],"parts":[{"id":"finish_trim","roomId":"vineyard_manor_main_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

const _ROOMKIT_FLOORS = Object.freeze([0]);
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
