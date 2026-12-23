/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/p4b_calamity_observatory_pavilion.js
 * Phase 4 Wave P4A01 - Warfront Calamity Observatory Pavilion (`c8_war_calamity_observatory_pavilion`).
 *
 * V3 Mastercraft 2-story octagonal warfront calamity observatory (`VS = 1/16m`, `GRADE = 14`, `minY = -0.875m`):
 * - Heavy dressed-stone octagonal plinth, 4-way arcade buttresses (`steppedPier`), cardinal arches
 *   (`archRing`), and grounded approach stairs solid down to `gy = 0`.
 * - True walkable 2-story interior connected by an even-aligned L-shaped timber-and-stone staircase
 *   (`rise = 2, run = 3, width = 14`, spacious mid-landing, `>= 40` cells headroom cleared via
 *   `g.clearBox`) that stays continuously walkable across both LOD0 and LOD1 (`levels_disconnected = 0`).
 * - 2F cantilevered bronze-and-iron panoramic observation gallery with bracket-mounted 4-way calamity
 *   warning beacons (`emissive_lamp`), 8 weather-vane wind flags (`clothParts`), 27 glazed observation
 *   and skylight panes (`glassPanes`), semi-open bronze-ribbed observatory dome, and inclined brass
 *   telescope & armillary rig (`detached_cells = 0`, `portal_obstructed = 0`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const id = 'c8_war_calamity_observatory_pavilion';
export const entryId = id;

const VS = 1 / 16; // 0.0625m civic building lattice
const GRADE = 14; // -0.875m slope-ready foundation depth
const FLOOR1_TOP = GRADE + 2; // 16 (even-aligned 1F floor top)
const FLOOR2 = 66; // 2nd-floor panoramic deck top (50 cells = 25 even rises of 2)
const PLATE = 118; // Observatory dome ring plate

const A = 30;
const B = 130;
const C = 30;
const D = 130;
const MID = 80;

const GRID_W = 160;
const GRID_H = 186;
const GRID_D = 160;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = +((FLOOR2 - FLOOR1_TOP) * VS).toFixed(6); // 3.125m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(6); // 3.25m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(24 * VS).toFixed(5),
    height: +(38 * VS).toFixed(5),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: FLOOR1_TOP,
    cellZ: D,
    widthCells: 24,
    heightCells: 38,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 10) * VS).toFixed(5),
    +((D - C - 10) * VS).toFixed(5),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'calamity_archive_star_chart_room',
      name: '一层灾潮记录档案与星图演算室',
      floor: 0,
      floorY: +((FLOOR1_TOP - GRADE) * VS).toFixed(6),
      ceilingM: STORY1_M,
      kind: 'observatory_archive',
    }),
    Object.freeze({
      id: 'panoramic_observatory_deck',
      name: '二层全景观测平台与青铜测候仪座',
      floor: 1,
      floorY: +((FLOOR2 - GRADE) * VS).toFixed(6),
      ceilingM: STORY2_M,
      kind: 'observatory_deck',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  entryId,
  shortName: 'calamity_observatory_pavilion',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  groundOffsetY: 0,
  minY: +(-(GRADE * VS)).toFixed(5),
});

// Coherent architectural block-banded surface samplers: preserve rich dressed-stone,
// timber-plank, patinated-bronze, and forged-metal tonal variation (>= 24 distinct colors)
// while keeping coplanar stone courses mergeable under greedy meshing (LOD0 well within budget).
function makeAshlar(loHex, hiHex) {
  const cHi = hiHex | 0;
  const cMid = shadeColorHex(hiHex, 0.94) | 0;
  const cLo = loHex | 0;
  const cSeam = shadeColorHex(loHex, 0.86) | 0;
  return (x, y, z) => {
    const course = Math.floor(y / 8);
    if (y % 8 === 0) return cSeam;
    const block = Math.floor((x + z + course * 6) / 12);
    const h = ((block * 31 + course * 17) & 3);
    return h === 0 ? cLo : h === 1 ? cMid : cHi;
  };
}

function makeTimber(hex) {
  const c0 = hex | 0;
  const c1 = shadeColorHex(hex, 0.92) | 0;
  const c2 = shadeColorHex(hex, 1.07) | 0;
  return (x, y, z) => {
    const plank = Math.floor((x + z) / 8) + Math.floor(y / 6);
    const h = ((plank * 13) & 3);
    return h === 0 ? c1 : h === 3 ? c2 : c0;
  };
}

function makeTile(hex) {
  const c0 = hex | 0;
  const c1 = shadeColorHex(hex, 0.90) | 0;
  const c2 = shadeColorHex(hex, 1.10) | 0;
  return (x, y, z) => {
    const band = Math.floor(y / 4);
    const seg = Math.floor((x + z) / 10);
    const h = ((band * 7 + seg * 5) & 3);
    return h === 0 ? c1 : h === 2 ? c2 : c0;
  };
}

function makeMetal(hex) {
  const c0 = hex | 0;
  const c1 = shadeColorHex(hex, 0.91) | 0;
  const c2 = shadeColorHex(hex, 1.08) | 0;
  return (x, y, z) => {
    const band = Math.floor(y / 8);
    const h = ((band + Math.floor((x + z) / 12)) & 3);
    return h === 0 ? c1 : h === 3 ? c2 : c0;
  };
}

function fillOctagon(g, cx, cz, y0, y1, radius, colorFn, innerRadius = 0, matKey) {
  const cut = Math.floor(radius * 1.414);
  const inCut = innerRadius > 0 ? Math.floor(innerRadius * 1.414) : -1;
  for (let dx = -radius; dx <= radius; dx += 1) {
    const adx = Math.floor(Math.abs(dx) / 4) * 4;
    const maxDz = Math.min(radius, cut - adx);
    if (maxDz < 0) continue;
    const x = cx + dx;
    if (innerRadius <= 0) {
      g.box(x, y0, cz - maxDz, x, y1, cz + maxDz, colorFn, matKey);
    } else {
      const inMaxDz = adx <= innerRadius ? Math.min(innerRadius, inCut - adx) : -1;
      if (inMaxDz < 0) {
        g.box(x, y0, cz - maxDz, x, y1, cz + maxDz, colorFn, matKey);
      } else if (maxDz > inMaxDz) {
        g.box(x, y0, cz - maxDz, x, y1, cz - inMaxDz - 1, colorFn, matKey);
        g.box(x, y0, cz + inMaxDz + 1, x, y1, cz + maxDz, colorFn, matKey);
      }
    }
  }
}

function addWarningBeacon(g, x, y, z, bronze, lamp) {
  g.box(x - 1, y + 3, z - 1, x + 1, y + 4, z + 1, bronze, 'forged_metal');
  g.box(x - 1, y, z - 1, x + 1, y + 2, z + 1, lamp, 'emissive_lamp');
  g.box(x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, bronze, 'forged_metal');
}

function cutWindow(g, glassSpecs, opts) {
  const {
    axis,
    wallOuter,
    inwardSign,
    centerU,
    y0,
    halfU,
    height,
    frameFn,
    mullionFn,
    tint = 0x92c8dc,
  } = opts;
  const y1 = y0 + height;
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;

  if (axis === 'z') {
    const zIn = wallOuter + inwardSign * 6;
    const z0 = Math.min(wallOuter, zIn);
    const z1 = Math.max(wallOuter, zIn);
    g.box(u0 - 2, y0 - 2, wallOuter - inwardSign * 2, u1 + 2, y0 - 1, wallOuter + inwardSign, frameFn);
    g.box(u0 - 2, y1 + 1, wallOuter - inwardSign * 2, u1 + 2, y1 + 3, wallOuter + inwardSign, frameFn);
    g.box(u0 - 2, y0 - 1, wallOuter - inwardSign, u0 - 1, y1 + 1, wallOuter + inwardSign, frameFn);
    g.box(u1 + 1, y0 - 1, wallOuter - inwardSign, u1 + 2, y1 + 1, wallOuter + inwardSign, frameFn);
    g.clearBox(u0, y0, z0, u1, y1, z1);
    const zPane = wallOuter + inwardSign * 2;
    g.box(centerU, y0, zPane, centerU, y1, zPane, mullionFn);
    g.box(u0, Math.floor((y0 + y1) / 2), zPane, u1, Math.floor((y0 + y1) / 2), zPane, mullionFn);
    glassSpecs.push({
      axis: 'z',
      cellX: centerU + 0.5,
      cellY: (y0 + y1 + 1) * 0.5,
      cellZ: zPane + 0.5,
      wCells: halfU * 2 + 1,
      hCells: height + 1,
      tint,
    });
  } else {
    const xIn = wallOuter + inwardSign * 6;
    const x0 = Math.min(wallOuter, xIn);
    const x1 = Math.max(wallOuter, xIn);
    g.box(wallOuter - inwardSign * 2, y0 - 2, u0 - 2, wallOuter + inwardSign, y0 - 1, u1 + 2, frameFn);
    g.box(wallOuter - inwardSign * 2, y1 + 1, u0 - 2, wallOuter + inwardSign, y1 + 3, u1 + 2, frameFn);
    g.box(wallOuter - inwardSign, y0 - 1, u0 - 2, wallOuter + inwardSign, y1 + 1, u0 - 1, frameFn);
    g.box(wallOuter - inwardSign, y0 - 1, u1 + 1, wallOuter + inwardSign, y1 + 1, u1 + 2, frameFn);
    g.clearBox(x0, y0, u0, x1, y1, u1);
    const xPane = wallOuter + inwardSign * 2;
    g.box(xPane, y0, centerU, xPane, y1, centerU, mullionFn);
    g.box(xPane, Math.floor((y0 + y1) / 2), u0, xPane, Math.floor((y0 + y1) / 2), u1, mullionFn);
    glassSpecs.push({
      axis: 'x',
      cellX: xPane + 0.5,
      cellY: (y0 + y1 + 1) * 0.5,
      cellZ: centerU + 0.5,
      wCells: halfU * 2 + 1,
      hCells: height + 1,
      tint,
    });
  }
}

function buildObservatoryPavilion(g, pal, glassSpecs) {
  const {
    stoneWall,
    plinth,
    quoin,
    darkOak,
    floorTimber,
    castIron,
    bronzeDome,
    brass,
    chartBlue,
    lamp,
  } = pal;

  // 1. Solid Grounded Octagonal Dressed-Stone Plinth (100% solid gy = 0..FLOOR1_TOP)
  fillOctagon(g, MID, MID, 0, GRADE + 1, 56, plinth);
  fillOctagon(g, MID, MID, GRADE + 1, FLOOR1_TOP, 52, quoin);

  // 2. Floor 1 Octagonal Stone Instrument Base & 4-Way Arcade (gy = FLOOR1_TOP+1 .. FLOOR2)
  fillOctagon(g, MID, MID, FLOOR1_TOP + 1, FLOOR2, 50, stoneWall, 45);

  const cardinalFaces = [
    { face: 'front', axis: 'z', plane: D, outSign: 1, inSign: -1, isDoor: true },
    { face: 'rear', axis: 'z', plane: C, outSign: -1, inSign: 1, isDoor: false },
    { face: 'left', axis: 'x', plane: A, outSign: -1, inSign: 1, isDoor: false },
    { face: 'right', axis: 'x', plane: B, outSign: 1, inSign: -1, isDoor: false },
  ];

  for (const cf of cardinalFaces) {
    const wf = wallFrame(g, cf.face, cf.plane);

    // Twin stepped stone buttresses flanking each cardinal arch (grounded to gy = 0)
    steppedPier(wf, { center: MID - 17, base: 0, spring: FLOOR2 - 2, half: 3, stone: quoin, trim: plinth });
    steppedPier(wf, { center: MID + 17, base: 0, spring: FLOOR2 - 2, half: 3, stone: quoin, trim: plinth });

    // Grounded 4-way approach stone stairs rising smoothly to FLOOR1_TOP (gy = 16)
    if (cf.axis === 'z') {
      for (let s = 0; s < 4; s += 1) {
        const sz0 = cf.plane + cf.outSign * (s * 2 + 1);
        const sz1 = cf.plane + cf.outSign * (s * 2 + 2);
        const topY = FLOOR1_TOP - s * 2;
        if (topY >= 2) {
          g.box(MID - 16, 0, Math.min(sz0, sz1), MID + 16, topY, Math.max(sz0, sz1), quoin);
        }
      }
      if (cf.isDoor) {
        g.clearBox(MID - 12, FLOOR1_TOP + 1, cf.plane - 10, MID + 12, FLOOR1_TOP + 40, cf.plane + 6);
      }
      // Stone corbel brackets under 2F panoramic gallery ring
      for (let kx = MID - 24; kx <= MID + 24; kx += 12) {
        g.box(kx - 1, FLOOR2 - 8, cf.plane + cf.outSign, kx + 1, FLOOR2 - 2, cf.plane + cf.outSign * 5, plinth);
      }
    } else {
      for (let s = 0; s < 4; s += 1) {
        const sx0 = cf.plane + cf.outSign * (s * 2 + 1);
        const sx1 = cf.plane + cf.outSign * (s * 2 + 2);
        const topY = FLOOR1_TOP - s * 2;
        if (topY >= 2) {
          g.box(Math.min(sx0, sx1), 0, MID - 16, Math.max(sx0, sx1), topY, MID + 16, quoin);
        }
      }
      for (let kz = MID - 24; kz <= MID + 24; kz += 12) {
        g.box(cf.plane + cf.outSign, FLOOR2 - 8, kz - 1, cf.plane + cf.outSign * 5, FLOOR2 - 2, kz + 1, plinth);
      }
    }

    // Cardinal stone arch ring (spring kept above door top clearance on front face)
    archRing(wf, {
      center: MID,
      spring: cf.isDoor ? FLOOR1_TOP + 34 : GRADE + 28,
      radius: 12,
      thickness: 4,
      depth: 6,
      stone: quoin,
      joint: 0x4b5056,
      key: brass,
    });

    if (!cf.isDoor) {
      cutWindow(g, glassSpecs, {
        axis: cf.axis,
        wallOuter: cf.plane,
        inwardSign: cf.inSign,
        centerU: MID,
        y0: GRADE + 14,
        halfU: 8,
        height: 22,
        frameFn: quoin,
        mullionFn: castIron,
      });
    } else {
      // Re-clear front door portal after archRing so entrance stays 100% unobstructed
      g.clearBox(MID - 12, FLOOR1_TOP + 1, cf.plane - 10, MID + 12, FLOOR1_TOP + 40, cf.plane + 6);
    }

    // Twin 1F flanking instrument-bay windows per cardinal face
    for (const su of [MID - 24, MID + 24]) {
      cutWindow(g, glassSpecs, {
        axis: cf.axis,
        wallOuter: cf.plane,
        inwardSign: cf.inSign,
        centerU: su,
        y0: GRADE + 16,
        halfU: 4,
        height: 20,
        frameFn: quoin,
        mullionFn: castIron,
      });
    }
  }

  // 3. Floor 1 Archive Furnishings (positioned cleanly away from door corridor & East/North L-staircase)
  // Central-West Star-Chart Calculation Table
  g.box(64, FLOOR1_TOP + 1, 76, 84, FLOOR1_TOP + 12, 92, darkOak);
  g.box(66, FLOOR1_TOP + 13, 78, 82, FLOOR1_TOP + 14, 90, chartBlue);
  g.box(72, FLOOR1_TOP + 14, 82, 76, FLOOR1_TOP + 18, 86, brass, 'forged_metal');

  // West Archive Shelves (well clear of North & East staircase flights)
  g.box(40, FLOOR1_TOP + 1, 64, 46, FLOOR1_TOP + 26, 96, darkOak);

  // Interior support columns placed cleanly outside stairwell & door corridor
  for (const [px, pz] of [[58, 60], [58, 100]]) {
    g.box(px - 2, FLOOR1_TOP + 1, pz - 2, px + 2, FLOOR2 - 2, pz + 2, quoin);
  }

  // 4. Floor 2 Complete Octagonal Deck & Panoramic Gallery Ring (gy = FLOOR2-2 .. FLOOR2)
  // Keep 2F timber deck & outer cantilevered stone balcony flush at top gy = FLOOR2 (66)
  fillOctagon(g, MID, MID, FLOOR2 - 2, FLOOR2, 55, quoin, 40);
  fillOctagon(g, MID, MID, FLOOR2 - 2, FLOOR2, 46, floorTimber);

  // Pierced cast-iron panoramic balustrade around outer rim (radius = 54)
  fillOctagon(g, MID, MID, FLOOR2 + 1, FLOOR2 + 11, 54, castIron, 52, 'forged_metal');
  for (let u = MID - 26; u <= MID + 26; u += 6) {
    g.clearBox(u, FLOOR2 + 3, D + 2, u + 2, FLOOR2 + 9, D + 6);
    g.clearBox(u, FLOOR2 + 3, C - 6, u + 2, FLOOR2 + 9, C - 2);
    g.clearBox(A - 6, FLOOR2 + 3, u, A - 2, FLOOR2 + 9, u + 2);
    g.clearBox(B + 2, FLOOR2 + 3, u, B + 6, FLOOR2 + 9, u + 2);
  }

  // Inner octagonal 2F observatory chamber wall (radius = 42, inner = 38)
  fillOctagon(g, MID, MID, FLOOR2 + 1, PLATE, 42, stoneWall, 38);

  // 8 Perimeter Cast-Iron Gallery Columns supporting upper bronze cornice ring
  const colPts = [
    [MID - 20, D + 3], [MID + 20, D + 3],
    [MID - 20, C - 3], [MID + 20, C - 3],
    [A - 3, MID - 20], [A - 3, MID + 20],
    [B + 3, MID - 20], [B + 3, MID + 20],
  ];
  for (const [cx, cz] of colPts) {
    g.box(cx - 2, FLOOR2 + 1, cz - 2, cx + 2, PLATE - 2, cz + 2, castIron, 'forged_metal');
    g.box(cx - 3, FLOOR2 + 1, cz - 3, cx + 3, FLOOR2 + 5, cz + 3, quoin);
    g.box(cx - 3, PLATE - 5, cz - 3, cx + 3, PLATE - 1, cz + 3, brass, 'forged_metal');
  }
  // Upper bronze-iron gallery cornice ring
  fillOctagon(g, MID, MID, PLATE - 3, PLATE, 56, castIron, 38, 'forged_metal');

  // 2F Panoramic Observation Windows on all 4 cardinal faces
  for (const cf of cardinalFaces) {
    const innerPlane = MID + cf.outSign * 42;
    cutWindow(g, glassSpecs, {
      axis: cf.axis,
      wallOuter: innerPlane,
      inwardSign: cf.inSign,
      centerU: MID,
      y0: FLOOR2 + 12,
      halfU: 8,
      height: 26,
      frameFn: castIron,
      mullionFn: brass,
    });
    for (const su of [MID - 17, MID + 17]) {
      cutWindow(g, glassSpecs, {
        axis: cf.axis,
        wallOuter: innerPlane,
        inwardSign: cf.inSign,
        centerU: su,
        y0: FLOOR2 + 14,
        halfU: 4,
        height: 24,
        frameFn: castIron,
        mullionFn: brass,
      });
    }

    // 4-Way Calamity Warning Beacons mounted on solid forged-iron cantilever brackets
    // anchored directly into the 2F stone wall & cornice (zero detached cells!)
    if (cf.axis === 'z') {
      const bz = cf.plane + cf.outSign * 6;
      const wallZ = MID + cf.outSign * 41;
      const zMin = Math.min(wallZ, bz);
      const zMax = Math.max(wallZ, bz);
      g.box(MID - 1, FLOOR2 + 21, zMin, MID + 1, FLOOR2 + 23, zMax, castIron, 'forged_metal');
      g.box(MID - 1, FLOOR2 + 23, bz - 1, MID + 1, PLATE - 2, bz + 1, castIron, 'forged_metal');
      addWarningBeacon(g, MID, FLOOR2 + 24, bz, brass, lamp);
      g.box(MID - 20, PLATE - 6, cf.plane + cf.outSign * 2, MID - 19, PLATE - 3, cf.plane + cf.outSign * 12, brass, 'forged_metal');
      g.box(MID + 19, PLATE - 6, cf.plane + cf.outSign * 2, MID + 20, PLATE - 3, cf.plane + cf.outSign * 12, brass, 'forged_metal');
    } else {
      const bx = cf.plane + cf.outSign * 6;
      const wallX = MID + cf.outSign * 41;
      const xMin = Math.min(wallX, bx);
      const xMax = Math.max(wallX, bx);
      g.box(xMin, FLOOR2 + 21, MID - 1, xMax, FLOOR2 + 23, MID + 1, castIron, 'forged_metal');
      g.box(bx - 1, FLOOR2 + 23, MID - 1, bx + 1, PLATE - 2, MID + 1, castIron, 'forged_metal');
      addWarningBeacon(g, bx, FLOOR2 + 24, MID, brass, lamp);
      g.box(cf.plane + cf.outSign * 2, PLATE - 6, MID - 20, cf.plane + cf.outSign * 12, PLATE - 3, MID - 19, brass, 'forged_metal');
      g.box(cf.plane + cf.outSign * 2, PLATE - 6, MID + 19, cf.plane + cf.outSign * 12, PLATE - 3, MID + 20, brass, 'forged_metal');
    }
  }

  // 5. Even-Aligned Continuous Walkable L-Staircase (`rise = 2, run = 3, width = 14`)
  //    Satisfies KinematicCapsule radius=4.8 cells (reach=5) & maxStep=4 cells in BOTH LOD0 and LOD1!
  //    Flight 1 (East, ascending North): x = 98..111, z = 104..69 (12 steps, yTop = 18..40)
  //    Mid-Landing (NE):                 x = 98..111, z = 56..68  (14 x 13 cells, yTop = 42)
  //    Flight 2 (North, ascending West): x = 97..62,  z = 56..69  (12 steps, yTop = 44..66)
  //    Top 2F Landing Exit (NW):         x = 50..61,  z = 56..69  (12 x 14 cells, yTop = 66)

  // Clear stairwell opening through 2F floor & full headroom (>= 40 cells) above entire staircase
  g.clearBox(98, FLOOR1_TOP + 1, 56, 111, 108, 104);
  g.clearBox(62, FLOOR1_TOP + 1, 56, 97, 108, 69);
  g.clearBox(50, FLOOR2 + 1, 56, 61, 108, 69);

  // Flight 1: 12 even-aligned steps (`rise = 2, run = 3`) ascending North along East inner perimeter
  for (let s = 0; s < 12; s += 1) {
    const sy = FLOOR1_TOP + 2 + s * 2; // 18, 20, ..., 40
    const z1 = 104 - s * 3; // 104, 101, ..., 71
    const z0 = z1 - 2;      // 102, 99,  ..., 69
    g.box(98, FLOOR1_TOP + 1, z0, 111, sy, z1, darkOak);
    g.box(98, sy, z1, 111, sy, z1, brass, 'forged_metal');
  }

  // Spacious NE Mid-Landing at yTop = 42 (14 x 13 cells, solid masonry/timber support down to 1F)
  g.box(98, FLOOR1_TOP + 1, 56, 111, 42, 68, darkOak);
  g.box(98, 42, 56, 111, 42, 68, floorTimber);

  // Flight 2: 12 even-aligned steps (`rise = 2, run = 3`) turning West from Mid-Landing up to 2F
  for (let s = 0; s < 12; s += 1) {
    const sy = 44 + s * 2; // 44, 46, ..., 66 (= FLOOR2)
    const x1 = 97 - s * 3; // 97, 94, ..., 64
    const x0 = x1 - 2;     // 95, 92, ..., 62
    g.box(x0, FLOOR1_TOP + 1, 56, x1, sy, 69, darkOak);
    g.box(x1, sy, 56, x1, sy, 69, brass, 'forged_metal');
  }

  // Re-verify >= 40 cells clean headroom directly above every step, landing, and 1F/2F exits
  g.clearBox(98, FLOOR1_TOP + 1, 105, 111, FLOOR2 - 3, 112); // 1F entry approach
  for (let s = 0; s < 12; s += 1) {
    const sy = FLOOR1_TOP + 2 + s * 2;
    const z1 = 104 - s * 3;
    g.clearBox(98, sy + 1, z1 - 2, 111, 108, z1);
  }
  g.clearBox(98, 43, 56, 111, 108, 68);
  for (let s = 0; s < 12; s += 1) {
    const sy = 44 + s * 2;
    const x1 = 97 - s * 3;
    g.clearBox(x1 - 2, sy + 1, 56, x1, 108, 69);
  }
  g.clearBox(50, FLOOR2 + 1, 56, 61, 108, 69); // 2F top exit landing

  // 2F stairwell wrought-iron safety guardrails (strictly outside 14-voxel stair treads & exits!)
  g.box(62, FLOOR2 + 1, 70, 97, FLOOR2 + 13, 71, castIron, 'forged_metal');
  g.box(96, FLOOR2 + 1, 70, 97, FLOOR2 + 13, 104, castIron, 'forged_metal');
  g.box(98, FLOOR2 + 1, 105, 111, FLOOR2 + 13, 106, castIron, 'forged_metal');

  // 6. 2F Centerpiece: Bronze Weather-Instrument Pedestal, Brass Armillary Rings & Inclined Telescope
  //    Positioned at (80, 88) to give spacious circulation around the stairwell exit!
  const PCX = MID;
  const PCZ = 88;
  g.box(PCX - 7, FLOOR2 + 1, PCZ - 6, PCX + 7, FLOOR2 + 10, PCZ + 6, quoin);
  g.box(PCX - 5, FLOOR2 + 10, PCZ - 5, PCX + 5, FLOOR2 + 19, PCZ + 5, brass, 'forged_metal');
  // Solid vertical brass cradle stanchion connecting pedestal to armillary rings (zero detached cells)
  g.box(PCX - 2, FLOOR2 + 18, PCZ - 2, PCX + 2, FLOOR2 + 41, PCZ + 2, brass, 'forged_metal');

  // Intersecting brass armillary meridian rings (dense 48-step loop so rings are 100% contiguous)
  for (let a = 0; a < 48; a += 1) {
    const ang = (a / 48) * Math.PI * 2;
    const dx = Math.round(Math.cos(ang) * 11);
    const dy = Math.round(Math.sin(ang) * 11);
    g.box(PCX + dx - 1, FLOOR2 + 30 + dy - 1, PCZ - 1, PCX + dx + 1, FLOOR2 + 30 + dy + 1, PCZ + 1, brass, 'forged_metal');
    g.box(PCX - 1, FLOOR2 + 30 + dy - 1, PCZ + dx - 1, PCX + 1, FLOOR2 + 30 + dy + 1, PCZ + dx + 1, brass, 'forged_metal');
  }
  // Large inclined brass observation telescope barrel projecting upward & south toward dome slit
  for (let t = 0; t <= 42; t += 1) {
    const ty = FLOOR2 + 25 + Math.round(t * 0.92);
    const tz = PCZ - 4 + Math.round(t * 0.72);
    const r = t > 34 ? 4 : 3;
    g.box(PCX - r, ty - r, tz - 2, PCX + r, ty + r, tz + 2, brass, 'forged_metal');
  }

  // 7. Semi-Open Bronze-Ribbed Observatory Cupola Dome & Glazed Crown (gy = PLATE..184)
  // Lower flared bronze eave skirt (gy = PLATE..PLATE+12, guaranteed >= 2-voxel horizontal overlap)
  for (let i = 0; i < 12; i += 2) {
    const r = Math.round(56 - i * 1.15);
    const nextR = Math.round(56 - (i + 2) * 1.15);
    const innerR = Math.max(0, Math.min(r - 5, nextR - 2));
    fillOctagon(g, MID, MID, PLATE + i, PLATE + i + 1, r, bronzeDome, innerR);
  }

  // Glazed Octagonal Observatory Drum Collar (gy = PLATE+12 .. PLATE+24)
  fillOctagon(g, MID, MID, PLATE + 12, PLATE + 24, 42, castIron, 38, 'forged_metal');
  for (const cf of cardinalFaces) {
    cutWindow(g, glassSpecs, {
      axis: cf.axis,
      wallOuter: MID + cf.outSign * 42,
      inwardSign: cf.inSign,
      centerU: MID,
      y0: PLATE + 14,
      halfU: 10,
      height: 8,
      frameFn: castIron,
      mullionFn: brass,
      tint: 0xaee4f5,
    });
  }

  // Semi-Open Bronze-Ribbed Hemispherical Observatory Dome (gy = PLATE+24 .. 170)
  // Inner radius dynamically tracks nextR - 2 so every upper course stays 6-connected (detached_cells = 0!)
  for (let i = 0; i < 28; i += 2) {
    const t = i / 27;
    const r = Math.max(10, Math.round(42 * Math.cos(t * Math.PI * 0.44)));
    const nextT = Math.min(1, (i + 2) / 27);
    const nextR = i + 2 < 28 ? Math.max(10, Math.round(42 * Math.cos(nextT * Math.PI * 0.44))) : 10;
    const innerR = Math.max(0, Math.min(r - 4, nextR - 2));
    fillOctagon(g, MID, MID, PLATE + 24 + i, PLATE + 25 + i, r, bronzeDome, innerR);
    for (const dx of [-r, 0, r]) {
      for (const dz of [-r, 0, r]) {
        if (dx === 0 && dz === 0) continue;
        if (Math.abs(dx) === r && Math.abs(dz) === r) continue;
        g.box(MID + dx, PLATE + 24 + i, MID + dz, MID + dx, PLATE + 25 + i, MID + dz, brass, 'forged_metal');
      }
    }
    // Contiguous curved brass shutter rails following the dome shell along the South slit
    if (i >= 2 && i <= 24) {
      const zRail0 = Math.max(MID + 8, MID + Math.min(r - 3, nextR - 2));
      const zRail1 = MID + r;
      g.box(MID - 10, PLATE + 24 + i, zRail0, MID - 8, PLATE + 25 + i, zRail1, brass, 'forged_metal');
      g.box(MID + 8, PLATE + 24 + i, zRail0, MID + 10, PLATE + 25 + i, zRail1, brass, 'forged_metal');
    }
  }
  // Cut the semi-open observation shutter slit facing South (+Z) cleanly inside the rails
  g.clearBox(MID - 7, PLATE + 26, MID + 6, MID + 7, 168, MID + 46);

  // Rooftop Calamity Warning Beacon & Brass Weather-Vane Anemometer Finial (gy = 168..184)
  fillOctagon(g, MID, MID, 168, 173, 12, castIron, 0, 'forged_metal');
  addWarningBeacon(g, MID, 174, MID, brass, lamp);
  g.box(MID - 1, 178, MID - 1, MID + 1, 184, MID + 1, brass, 'forged_metal');
  g.box(MID - 8, 181, MID, MID + 8, 182, MID, brass, 'forged_metal');
  g.box(MID, 181, MID - 8, MID, 182, MID + 8, brass, 'forged_metal');
}

function buildShellSpec(mapper, glassSpecs) {
  const roomCx = mapper.toX(MID + 0.5);
  const roomCz = mapper.toZ(MID + 0.5);
  const roomHx = +((B - A - 14) * VS * 0.5).toFixed(4);
  const roomHz = +((D - C - 14) * VS * 0.5).toFixed(4);

  const mapWin = (gs) => {
    const halfSpan = Math.max(0.35, +(gs.wCells * VS * 0.5).toFixed(4));
    if (gs.axis === 'x') {
      const sgn = gs.cellX < MID ? -1 : 1;
      return Object.freeze({
        x: +(roomCx + sgn * Math.max(0.2, roomHx - 0.42)).toFixed(4),
        z: mapper.toZ(gs.cellZ),
        hx: 0.42,
        hz: Math.min(halfSpan, +(roomHz - 0.2).toFixed(4)),
      });
    }
    const sgn = gs.cellZ < MID ? -1 : 1;
    return Object.freeze({
      x: mapper.toX(gs.cellX),
      z: +(roomCz + sgn * Math.max(0.2, roomHz - 0.42)).toFixed(4),
      hx: Math.min(halfSpan, +(roomHx - 0.2).toFixed(4)),
      hz: 0.42,
    });
  };

  const floor1Wins = Object.freeze(glassSpecs.filter((w) => w.cellY < FLOOR2).map(mapWin));
  const floor2Wins = Object.freeze(glassSpecs.filter((w) => w.cellY >= FLOOR2 && w.cellY < PLATE).map(mapWin));

  const stairBoxEast = Object.freeze({
    x: mapper.toX(104.5),
    z: mapper.toZ(80),
    hx: +(7 * VS).toFixed(4),
    hz: +(24 * VS).toFixed(4),
  });
  const stairBoxNorth = Object.freeze({
    x: mapper.toX(80),
    z: mapper.toZ(62.5),
    hx: +(18 * VS).toFixed(4),
    hz: +(7 * VS).toFixed(4),
  });

  return Object.freeze({
    mode: 'procedural',
    culture: 'warfront',
    wealthTier: 4,
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: +((FLOOR1_TOP - GRADE) * VS).toFixed(6),
        ceiling: STORY1_M,
        kind: 'observatory_archive',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([
          Object.freeze({
            x: roomCx,
            z: +(roomCz + Math.max(0.2, roomHz - 0.8)).toFixed(4),
            hx: +(12 * VS).toFixed(4),
            hz: 0.8,
          }),
        ]),
        windows: floor1Wins,
        stairs: Object.freeze([stairBoxEast, stairBoxNorth]),
        fixed: Object.freeze([]),
      }),
      Object.freeze({
        roomId: 2,
        floorId: 1,
        floorY: +((FLOOR2 - GRADE) * VS).toFixed(6),
        ceiling: STORY2_M,
        kind: 'observatory_deck',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: floor2Wins,
        stairs: Object.freeze([stairBoxEast, stairBoxNorth]),
        fixed: Object.freeze([]),
      }),
    ]),
  });
}

function makeOccupiedMapper(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const cells = g.cells;
  const strideY = g.dimX * g.dimZ;
  for (let y = 0; y < g.dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < g.dimZ; z += 1) {
      const zOff = yOff + z * g.dimX;
      for (let x = 0; x < g.dimX; x += 1) {
        if (cells[zOff + x]) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  const midX = minX <= maxX ? (minX + maxX + 1) * 0.5 : g.dimX * 0.5;
  const midZ = minZ <= maxZ ? (minZ + maxZ + 1) * 0.5 : g.dimZ * 0.5;
  const sizeW = minX <= maxX ? (maxX - minX + 1) * VS : g.dimX * VS;
  const sizeD = minZ <= maxZ ? (maxZ - minZ + 1) * VS : g.dimZ * VS;
  const minYM = -(GRADE * VS);
  return {
    sizeW,
    sizeD,
    minYM,
    toX: (cx) => +((cx - midX) * VS).toFixed(4),
    toY: (cy) => +((cy - GRADE) * VS).toFixed(4),
    toZ: (cz) => +((cz - midZ) * VS).toFixed(4),
  };
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : (ctx.id || entryId);
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  // Semantic material palette aligned with docs/architecture_research/semantic_material_table.json
  // 1-voxel (0.0625m) paint() sampling in LOD0; smooth hex fallback in LOD1
  const isLod0 = lod === 0;
  const pal = {
    stoneWall: isLod0 ? paint('ashlar', 0x7c838a) : makeAshlar(0x686e74, 0x9098a0), // stone_ashlar_fortress
    plinth: isLod0 ? paint('ashlar', 0x50565f) : makeAshlar(0x444950, 0x5d646d), // stone_basalt_plinth
    quoin: isLod0 ? paint('ashlar', 0xa7afb7) : makeAshlar(0x969ea6, 0xb8c0c8), // stone_granite_quoin
    darkOak: isLod0 ? paint('timber', 0x463222) : makeTimber(0x463222), // timber_oak_dark
    floorTimber: isLod0 ? paint('timber', 0x64472e) : makeTimber(0x64472e), // timber_oak_deck
    castIron: isLod0 ? paint('metal', 0x3a4048) : makeMetal(0x3a4048), // metal_cast_iron
    bronzeDome: isLod0 ? paint('tile', 0x346a6e) : makeTile(0x346a6e), // roof_copper_patina_dome
    brass: isLod0 ? paint('metal', 0xd4a442) : makeMetal(0xd4a442), // metal_observatory_brass
    chartBlue: isLod0 ? paint('glaze', 0x264c72) : () => 0x264c72, // glaze_celestial_chart
    lamp: () => 0xff9e44, // emissive_beacon_amber
  };

  const glassSpecs = [];
  buildObservatoryPavilion(g, pal, glassSpecs);
  ctx.inspectGrid?.(g, 'root');

  const mapper = makeOccupiedMapper(g);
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
        rotation: Object.freeze([0, gs.axis === 'x' ? +(Math.PI * 0.5).toFixed(5) : 0, 0]),
        tint: gs.tint,
        opacity: 0.36,
      })
    )
  );

  // 8 Weather-Vane & Calamity Signal Wind Flags mounted to the 4-way gallery brackets
  const halfPi = +(Math.PI * 0.5).toFixed(5);
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([mapper.toX(MID - 19.5), mapper.toY(PLATE - 20), mapper.toZ(D + 10.5)]),
      size: Object.freeze([0.85, 2.3]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xb8322a,
      pin: 'top',
      amplitude: 0.15,
      phase: 0.1,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID + 19.5), mapper.toY(PLATE - 20), mapper.toZ(D + 10.5)]),
      size: Object.freeze([0.85, 2.3]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xcf9b32,
      pin: 'top',
      amplitude: 0.15,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID - 19.5), mapper.toY(PLATE - 20), mapper.toZ(C - 10.5)]),
      size: Object.freeze([0.85, 2.3]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xcf9b32,
      pin: 'top',
      amplitude: 0.15,
      phase: 0.5,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID + 19.5), mapper.toY(PLATE - 20), mapper.toZ(C - 10.5)]),
      size: Object.freeze([0.85, 2.3]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xb8322a,
      pin: 'top',
      amplitude: 0.15,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(A - 10.5), mapper.toY(PLATE - 20), mapper.toZ(MID - 19.5)]),
      size: Object.freeze([0.85, 2.3]),
      rotation: Object.freeze([0, halfPi, 0]),
      tint: 0x2e5c78,
      pin: 'top',
      amplitude: 0.15,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(A - 10.5), mapper.toY(PLATE - 20), mapper.toZ(MID + 19.5)]),
      size: Object.freeze([0.85, 2.3]),
      rotation: Object.freeze([0, halfPi, 0]),
      tint: 0xb8322a,
      pin: 'top',
      amplitude: 0.15,
      phase: 1.7,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B + 10.5), mapper.toY(PLATE - 20), mapper.toZ(MID - 19.5)]),
      size: Object.freeze([0.85, 2.3]),
      rotation: Object.freeze([0, halfPi, 0]),
      tint: 0xb8322a,
      pin: 'top',
      amplitude: 0.15,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B + 10.5), mapper.toY(PLATE - 20), mapper.toZ(MID + 19.5)]),
      size: Object.freeze([0.85, 2.3]),
      rotation: Object.freeze([0, halfPi, 0]),
      tint: 0x2e5c78,
      pin: 'top',
      amplitude: 0.15,
      phase: 2.1,
    }),
  ]);

  const shellSpec = buildShellSpec(mapper, glassSpecs);
  const extra = {
    spec,
    facadePlan,
    interiorMeta: Object.freeze({ ...interiorMeta, shellSpec }),
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
  };

  const handle = finish(assetId, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, extra);
  const yShift = -(GRADE * VS);
  for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
    const pos = handle.object3D.buffers[i].positions;
    for (let j = 1; j < pos.length; j += 3) {
      pos[j] += yShift;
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
  handle.groundOffsetY = 0;
  return handle;
}

export default Object.freeze({
  id,
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  build,
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[7.875,11.625,7.875],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.4086,0,-1.6417],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.4086,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-1.6417],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_entry_vestibule","floorId":0,"kind":"hall","x":-1.4086,"z":0,"hx":1.5052,"hz":2.9138,"floorY":0,"ceiling":4.02},{"roomId":"f0_archive_study","floorId":0,"kind":"office","x":1.5251,"z":0,"hx":1.3886,"hz":2.9138,"floorY":0,"ceiling":4.02},{"roomId":"f1_mechanism_chamber","floorId":1,"kind":"workshop","x":-1.4086,"z":0,"hx":1.5052,"hz":2.9138,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_chart_room","floorId":1,"kind":"office","x":1.5251,"z":0,"hx":1.3886,"hz":2.9138,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_entry_vestibule","to":"f0_archive_study","points":[[-0.5055,0,0],[0.6919,0,0]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_mechanism_chamber","to":"f1_chart_room","points":[[-0.5055,4.2,0],[0.6919,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_entry_vestibule","to":"f1_mechanism_chamber"}],"targets":[{"id":"target_f0_entry_vestibule","kind":"room","at":[-1.4086,0,0]},{"id":"target_f0_archive_study","kind":"room","at":[1.5251,0,0]},{"id":"target_f1_mechanism_chamber","kind":"room","at":[-1.4086,4.2,0]},{"id":"target_f1_chart_room","kind":"room","at":[1.5251,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_entry_vestibule"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_entry_vestibule","floorId":0,"kind":"hall","x":0,"z":-1.6417,"hx":2.9138,"hz":1.272,"floorY":0,"ceiling":4.02},{"roomId":"f0_archive_study","floorId":0,"kind":"office","x":0,"z":1.2921,"hx":2.9138,"hz":1.6217,"floorY":0,"ceiling":4.02},{"roomId":"f1_mechanism_chamber","floorId":1,"kind":"workshop","x":0,"z":-1.6417,"hx":2.9138,"hz":1.272,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_chart_room","floorId":1,"kind":"office","x":0,"z":1.2921,"hx":2.9138,"hz":1.6217,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_entry_vestibule","to":"f0_archive_study","points":[[0,0,-0.8785],[0,0,0.3191]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_mechanism_chamber","to":"f1_chart_room","points":[[0,4.2,-0.8785],[0,4.2,0.3191]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_entry_vestibule","to":"f1_mechanism_chamber"}],"targets":[{"id":"target_f0_entry_vestibule","kind":"room","at":[0,0,-1.6417]},{"id":"target_f0_archive_study","kind":"room","at":[0,0,1.2921]},{"id":"target_f1_mechanism_chamber","kind":"room","at":[0,4.2,-1.6417]},{"id":"target_f1_chart_room","kind":"room","at":[0,4.2,1.2921]}],"parts":[{"id":"finish_trim","roomId":"f0_entry_vestibule"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.125,"z":4.6563},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.125,"z":3.7563},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.125,"z":4.6563},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-0.8203,"y":0.125,"z":0.1641},"yaw":3.1416},"contactLocal":{"position":{"x":-0.8203,"y":0.125,"z":-0.5859},"yaw":3.1416},"exitLocal":{"position":{"x":-0.8203,"y":0.125,"z":0.1641},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":0.8203,"y":0.125,"z":1.1016},"yaw":3.1416},"contactLocal":{"position":{"x":0.8203,"y":0.125,"z":0.3516},"yaw":3.1416},"exitLocal":{"position":{"x":0.8203,"y":0.125,"z":1.1016},"yaw":6.2832}},{"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":0.5859,"y":0.975,"z":0.1141},"yaw":3.1416},"contactLocal":{"position":{"x":0.5859,"y":0.975,"z":-0.5859},"yaw":3.1416},"exitLocal":{"position":{"x":0.5859,"y":0.975,"z":0.1141},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.525,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.525,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.525,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.125,3.7563]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-0.8203,0.125,-0.5859],"domain":"scribing"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[0.8203,0.125,0.3516]},{"id":"ledger_lectern_text","kind":"text","socket":"sock_ledger_lectern_text","at":[0.5859,0.975,-0.5859]},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.525,0]}]});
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
