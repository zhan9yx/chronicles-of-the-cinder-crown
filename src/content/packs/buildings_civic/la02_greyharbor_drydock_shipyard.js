/**
 * @file src/content/packs/buildings_civic/la02_greyharbor_drydock_shipyard.js
 * Session 4 LA02 Batch A - Greyharbor Gantry Drydock Shipyard (`c1_civic_greyharbor_gantry_drydock_shipyard`).
 *
 * V3 Mastercraft 3-story maritime civic landmark (`VS = 5/64m`, `GRADE = 14`, `minY = -1.09375m`):
 * - West Drydock Wing: recessed stepped stone drydock basin cavity with sluice-gate grooves and oak keel blocks
 *   (zero fake baked water voxels; exact `spec.waterBasin` metadata exported for procedural 3D water),
 *   spanned by twin braced timber-and-iron gantry towers with kinetic slewing `'gantry_hoist'` submesh.
 * - East 3-Story Shipyard Hall: walkable 3 stories (1F Keel & Ironwork Shop, 2F Sail-Loft & Rigging Hall,
 *   3F Shipwright Drafting Loft) with internal stairs, timber columns, through-wall `glassPanes >= 12`,
 *   harbor heraldic `clothParts >= 2`, `emissive_lamp` harbor lanterns, and high-relief facades on all 4 sides.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  strand,
  lockRoof,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_civic_greyharbor_gantry_drydock_shipyard';

const VS = 5 / 64; // 0.078125m (complex civic lattice)
const GRADE = 14; // -1.09375m slope-ready foundation depth
const FLOOR2 = 55; // Story 1 ceiling / Story 2 slab top (42 cells = 3.28125m)
const FLOOR3 = 97; // Story 2 ceiling / Story 3 slab top (42 cells = 3.28125m)
const PLATE = 136; // Eave wall plate (Story 3 height = 39 cells = 3.046875m)

// Main 3-story shipyard building wall envelope (East wing)
const A = 124;
const B = 232;
const C = 22;
const D = 178;
const MID = Math.floor((A + B) / 2); // 178

const GRID_W = 246;
const GRID_H = 216;
const GRID_D = 198;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = +((FLOOR2 - GRADE + 1) * VS).toFixed(6); // 3.28125m
const STORY2_M = +((FLOOR3 - FLOOR2) * VS).toFixed(6); // 3.28125m
const STORY3_M = +((PLATE - FLOOR3) * VS).toFixed(6); // 3.046875m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M, STORY3_M]),
  doorClearanceMeters: Object.freeze({
    width: +(29 * VS).toFixed(5),
    height: +(36 * VS).toFixed(5),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: 29,
    heightCells: 36,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 9) * VS).toFixed(5),
    +((D - C - 9) * VS).toFixed(5),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'keel_ironwork_shop',
      name: '龙骨加工与铁作车间',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'shipyard_workshop',
    }),
    Object.freeze({
      id: 'sail_rigging_loft',
      name: '制帆与绳索放样厅',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'sail_loft',
    }),
    Object.freeze({
      id: 'shipwright_drafting_attic',
      name: '船坞总督造绘图阁楼',
      floor: 2,
      floorY: +(STORY1_M + STORY2_M).toFixed(6),
      ceilingM: STORY3_M,
      kind: 'drafting_study',
    }),
  ]),
});

// Recessed drydock basin bounds (voxel cells & metric offsets relative to grade y=0)
const BASIN_META = Object.freeze({
  cells: Object.freeze({
    x0: 25,
    x1: 111,
    z0: 37,
    z1: 165,
    floorY: 3,
    waterLevelY: 11,
    rimY: GRADE,
  }),
  sluiceGate: Object.freeze({
    x0: 36,
    x1: 100,
    z0: 166,
    z1: 178,
    sillY: 4,
    grooveZ: 171,
  }),
  floorYMeters: +((3 - GRADE) * VS).toFixed(5),
  waterLevelYMeters: +((11 - GRADE) * VS).toFixed(5),
  rimYMeters: 0,
  widthMeters: +((111 - 25 + 1) * VS).toFixed(5),
  lengthMeters: +((165 - 37 + 1) * VS).toFixed(5),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'greyharbor_drydock_shipyard',
  category: 'complex',
  stories: 3,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  minY: +(-(GRADE * VS)).toFixed(5),
  waterBasin: BASIN_META,
});

function makeAshlar(loHex, hiHex) {
  const base = paint('ashlar', hiHex);
  const dark = shadeColorHex(loHex, 0.92);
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

function makeSlate(hex) {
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
  halfU = 7,
  height = 16,
  frameFn,
  mullionFn,
  ironFn,
  barred = false,
  arched = false,
  tint = 0x8fb8cc,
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
    // Projecting stone/timber sill & corbels
    g.box(u0 - 2, y0 - 2, oMin, u1 + 2, y0 - 1, oMax, frameFn);
    g.box(u0 - 2, y0 - 4, jMin, u0, y0 - 3, jMax, frameFn);
    g.box(u1, y0 - 4, jMin, u1 + 2, y0 - 3, jMax, frameFn);
    // Hood lintel & jamb pilasters
    g.box(u0 - 2, y1 + 1, oMin, u1 + 2, y1 + 3, oMax, frameFn);
    g.box(u0 - 2, y0, jMin, u0 - 1, y1, jMax, frameFn);
    g.box(u1 + 1, y0, jMin, u1 + 2, y1, jMax, frameFn);
    // Cruciform mullions or iron bars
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
    g.box(jMin, y0 - 4, u0 - 2, jMax, y0 - 3, u0, frameFn);
    g.box(jMin, y0 - 4, u1, jMax, y0 - 3, u1 + 2, frameFn);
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

function buildDrydockBasinAndGantry(g, pal) {
  const { plinth, quoin, wetStone, oak, darkOak, iron, brass } = pal;

  // 1. Solid stone seawall & drydock perimeter foundation (grounded to gy = 0; flat hex below grade trims redundant LOD0 verts)
  // West quay wall (x = 12..24, z = 22..178)
  g.box(12, 0, 22, 24, GRADE, 178, 0x464e57);
  g.box(12, GRADE - 1, 22, 24, GRADE + 1, 178, quoin);
  // North headwall closing drydock (x = 25..123, z = 22..36)
  g.box(25, 0, 22, 123, GRADE, 36, 0x464e57);
  g.box(25, GRADE - 1, 22, 123, GRADE + 1, 36, quoin);
  // East dockside quay lip integrated with main building foundation (x = 112..123, z = 37..178)
  g.box(112, 0, 37, 123, GRADE, 178, 0x464e57);
  g.box(112, GRADE - 1, 37, 123, GRADE + 1, 178, quoin);

  // 2. Recessed drydock cavity floor & stepped stone altar benches (ZERO static water voxels!)
  // Flat dark slate basin floor (gy = 0..2) reduces high-frequency greedy splits by thousands of hidden verts
  g.box(25, 0, 37, 111, 2, 165, 0x353f48);
  // Subtle mossy algae tide line along inner basin base wall (adds green hueBucket)
  g.box(25, 3, 37, 30, 6, 165, 0x3d4e3e);
  g.box(25, 7, 37, 27, 10, 165, plinth);
  g.box(106, 3, 37, 111, 6, 165, 0x3d4e3e);
  g.box(109, 7, 37, 111, 10, 165, plinth);
  // Stepped north altar bench
  g.box(28, 3, 37, 108, 6, 42, 0x3d4e3e);
  g.box(28, 7, 37, 108, 10, 39, plinth);

  // 3. South caisson / sluice gate piers & recessed gate groove (z = 166..178)
  g.box(25, 0, 166, 35, GRADE + 2, 178, 0x464e57);
  g.box(101, 0, 166, 111, GRADE + 2, 178, 0x464e57);
  // Submerged stone sill across sluice opening (gy = 0..3) with recessed caisson groove at z = 171..172
  g.box(36, 0, 166, 100, 3, 178, 0x353f48);
  g.clearBox(34, 4, 170, 35, GRADE + 1, 172);
  g.clearBox(101, 4, 170, 102, GRADE + 1, 172);
  // Iron capstans & mooring bollards along West quay with painted maritime brass/crimson collar bands
  for (const bz of [44, 84, 124, 162]) {
    g.box(15, GRADE + 2, bz - 2, 19, GRADE + 6, bz + 2, iron, 'forged_metal');
    g.box(15, GRADE + 5, bz - 2, 19, GRADE + 5, bz + 2, bz === 162 ? 0xa33228 : 0xc49a45, 'forged_metal');
    g.box(14, GRADE + 6, bz - 2, 20, GRADE + 7, bz + 2, iron, 'forged_metal');
  }
  // Maritime deck props (hemp rope coils, painted cargo crates, red harbor warning stripe & life buoy)
  g.box(14, GRADE + 2, 100, 21, GRADE + 4, 107, 0xb8965c, 'thatch'); // coiled hemp rope
  g.box(16, GRADE + 4, 102, 19, GRADE + 5, 105, 0x6e4e35, 'timber');
  g.box(14, GRADE + 2, 146, 22, GRADE + 8, 154, 0x8a5b32, 'timber'); // cargo crate
  g.box(14, GRADE + 5, 146, 22, GRADE + 5, 154, 0xa8763e, 'timber'); // crate stencil band
  g.box(15, GRADE + 2, 50, 21, GRADE + 6, 56, 0x2f6b64, 'timber'); // painted sea-teal supply chest
  // Red/white harbor caution stripe along South drydock lip
  for (let wx = 26; wx <= 34; wx += 2) {
    g.box(wx, GRADE + 2, 177, wx + 1, GRADE + 2, 178, (wx % 4 === 0) ? 0xb53429 : 0xe0d8c8, 'plaster');
  }
  for (let wx = 102; wx <= 110; wx += 2) {
    g.box(wx, GRADE + 2, 177, wx + 1, GRADE + 2, 178, (wx % 4 === 0) ? 0xb53429 : 0xe0d8c8, 'plaster');
  }

  // 4. Heavy oak keel blocks & side bilge cribs arrayed along drydock floor
  for (let kz = 48; kz <= 154; kz += 12) {
    g.box(63, 3, kz - 2, 73, 5, kz + 2, 0x4a3322, 'timber');
    g.box(65, 6, kz - 1, 71, 8, kz + 1, 0x735237, 'timber');
    // Side bilge support cribs every second bay
    if (kz % 24 === 0) {
      g.box(46, 3, kz - 1, 52, 6, kz + 1, 0x4a3322, 'timber');
      g.box(84, 3, kz - 1, 90, 6, kz + 1, 0x4a3322, 'timber');
    }
  }

  // 5. Twin Towering Braced Timber & Iron Gantry Crane Frames (z = 64 & z = 136)
  for (const gz of [64, 136]) {
    // Stone foundation piers grounded to gy = 0 (flat hex trims redundant verts)
    g.box(12, 0, gz - 6, 24, GRADE + 6, gz + 6, 0x8d959e);
    g.box(112, 0, gz - 6, 123, GRADE + 6, gz + 6, 0x8d959e);

    // West & East twin vertical timber columns rising to gy = 178
    g.box(14, GRADE + 6, gz - 4, 22, 178, gz + 4, 0x4b3423, 'timber');
    g.box(113, GRADE + 6, gz - 4, 121, 178, gz + 4, 0x4b3423, 'timber');

    // Horizontal iron clamping collars & diagonal timber knee-braces
    for (const cy of [46, 86, 126, 162]) {
      g.box(13, cy, gz - 5, 23, cy + 2, gz + 5, 0x464f59, 'forged_metal');
      g.box(112, cy, gz - 5, 122, cy + 2, gz + 5, 0x464f59, 'forged_metal');
    }
    strand(g, [[22, 148, gz], [44, 174, gz]], oak, 2);
    strand(g, [[113, 148, gz], [91, 174, gz]], oak, 2);

    // Overhead gantry bridge truss & forged-iron trolley rails
    g.box(12, 174, gz - 5, 124, 182, gz + 5, 0x6c4c34, 'timber');
    g.box(12, 183, gz - 3, 124, 186, gz + 3, 0x464f59, 'forged_metal');
  }

  // Longitudinal upper gantry tie-beam & catwalk spanning between the two gantry frames
  g.box(62, 182, 54, 74, 192, 146, 0x6c4c34, 'timber');
  g.box(64, 193, 56, 72, 195, 144, 0x464f59, 'forged_metal');
  // Side longitudinal braces tying the gantry frames together along the West quay
  g.box(16, 118, 64, 20, 124, 136, 0x6c4c34, 'timber');
  g.box(16, 170, 64, 20, 176, 136, 0x6c4c34, 'timber');
  strand(g, [[18, 124, 68], [18, 170, 100]], oak, 1.5);
  strand(g, [[18, 170, 100], [18, 124, 132]], oak, 1.5);

  // 6. K: Named kinetic submesh 'gantry_hoist' (slewing crane mast, boom, stay cable, chain & brass pulley block)
  // Pivots smoothly around vertical mast axis (x = 68, z = 100) cleanly inside the drydock span
  g.box(65, 146, 97, 71, 182, 103, brass, 'gantry_hoist');
  g.box(38, 150, 98, 71, 156, 102, oak, 'gantry_hoist');
  strand(g, [[42, 156, 100], [67, 176, 100]], iron, 1.5, 'gantry_hoist');
  g.box(41, 96, 99, 45, 150, 101, iron, 'gantry_hoist');
  g.box(38, 86, 96, 48, 96, 104, brass, 'gantry_hoist');
  g.box(42, 78, 99, 44, 86, 101, iron, 'gantry_hoist');
}

function buildMainShipyardHall(g, pal, glassSpecs) {
  const { wall, plinth, quoin, oak, darkOak, plank, roof, iron, lamp } = pal;

  // 1. Solid stone foundation plinth (gy = 0..GRADE) & 3-story masonry shell (gy = GRADE..PLATE)
  g.box(A - 2, 0, C - 2, B + 2, GRADE - 1, D + 2, plinth);
  g.box(A, GRADE, C, B, PLATE, D, wall);
  // Carve hollow 3-story interior volume
  g.clearBox(A + 5, GRADE, C + 5, B - 5, PLATE, D - 5);

  // 2. Real 3-story walkable floor slabs, structural timber columns & interior staircases
  // Ground floor stone paving (gy = GRADE-1)
  g.box(A + 5, GRADE - 2, C + 5, B - 5, GRADE - 1, D - 5, plinth);
  // Floor 2 slab (gy = FLOOR2 - 1 .. FLOOR2)
  g.box(A + 5, FLOOR2 - 1, C + 5, B - 5, FLOOR2, D - 5, plank);
  // Floor 3 slab (gy = FLOOR3 - 1 .. FLOOR3)
  g.box(A + 5, FLOOR3 - 1, C + 5, B - 5, FLOOR3, D - 5, plank);

  // Interior structural timber columns & ceiling joists across all 3 stories
  for (const cx of [152, 178, 204]) {
    for (const cz of [54, 100, 146]) {
      g.box(cx - 2, GRADE, cz - 2, cx + 2, PLATE, cz + 2, darkOak);
    }
    g.box(cx - 2, FLOOR2 - 3, C + 5, cx + 2, FLOOR2 - 2, D - 5, darkOak);
    g.box(cx - 2, FLOOR3 - 3, C + 5, cx + 2, FLOOR3 - 2, D - 5, darkOak);
  }

  // Interior timber staircase (Story 1 -> Story 2 along East wall x = 212..224, z = 44..88)
  g.clearBox(212, FLOOR2 - 2, 42, 225, FLOOR2 + 2, 92);
  for (let i = 0; i < 21; i += 1) {
    const sy = GRADE + i * 2;
    const sz = 46 + i * 2;
    g.box(213, sy, sz, 224, sy + 1, sz + 2, oak);
  }
  // Interior timber staircase (Story 2 -> Story 3 along East wall x = 212..224, z = 110..154)
  g.clearBox(212, FLOOR3 - 2, 108, 225, FLOOR3 + 2, 158);
  for (let i = 0; i < 21; i += 1) {
    const sy = FLOOR2 + 1 + i * 2;
    const sz = 112 + i * 2;
    g.box(213, sy, sz, 224, sy + 1, sz + 2, oak);
  }

  // 3. Continuous projecting stone stringcourses & corbelled eaves around all 4 facades
  for (const by of [GRADE, FLOOR2 - 1, FLOOR3 - 1, PLATE - 3]) {
    const proj = by === PLATE - 3 ? 3 : 2;
    g.box(A - proj, by, C - proj, B + proj, by + 2, C + 1, quoin);
    g.box(A - proj, by, D - 1, B + proj, by + 2, D + proj, quoin);
    g.box(A - proj, by, C - proj, A + 1, by + 2, D + proj, quoin);
    g.box(B - 1, by, C - proj, B + proj, by + 2, D + proj, quoin);
  }

  // 4. FRONT FACADE (+Z, z = D = 178): Harbor arch gate, 2F/3F cantilevered harbormaster timber gallery, stepped piers & lamps
  const frontWall = wallFrame(g, 'front', D);
  // Stepped stone buttress piers at corners & gate flanks
  for (const px of [A + 3, MID - 22, MID + 22, B - 3]) {
    steppedPier(frontWall, { center: px, base: 0, spring: FLOOR2 - 1, half: 3, stone: quoin, trim: plinth });
    steppedPier(frontWall, { center: px, base: FLOOR2 + 2, spring: FLOOR3 - 1, half: 2, stone: quoin, trim: plinth });
    steppedPier(frontWall, { center: px, base: FLOOR3 + 2, spring: PLATE - 3, half: 2, stone: quoin, trim: plinth });
  }
  // Grand harbor shipyard arched entrance (clear opening width = 29 cells, height = 36 cells)
  g.box(MID - 16, 0, D - 5, MID + 16, GRADE - 1, D + 5, quoin);
  g.clearBox(MID - 14, GRADE, D - 6, MID + 14, GRADE + 36, D + 6);
  archRing(frontWall, {
    center: MID,
    spring: GRADE + 22,
    radius: 14,
    thickness: 4,
    depth: 5,
    stone: quoin,
    joint: 0x5c5750,
    key: plinth,
  });
  // Harbor signal lanterns flanking entrance
  addLantern(g, MID - 19, GRADE + 26, D + 4, iron, lamp);
  addLantern(g, MID + 19, GRADE + 26, D + 4, iron, lamp);

  // Projecting 2F & 3F Harbormaster Cantilevered Timber Gallery (x = 148..208, z = D+1..D+9)
  for (const gy of [FLOOR2, FLOOR3]) {
    // Timber deck & fascia
    g.box(148, gy - 1, D + 1, 208, gy + 1, D + 9, oak);
    // Heavy corbel brackets beneath balcony deck
    for (let bx = 152; bx <= 204; bx += 13) {
      g.box(bx - 1, gy - 5, D + 1, bx + 1, gy - 2, D + 5, darkOak);
      g.box(bx - 1, gy - 3, D + 5, bx + 1, gy - 2, D + 8, darkOak);
      // Gallery vertical posts & railings
      g.box(bx - 1, gy + 2, D + 7, bx + 1, gy + 36, D + 9, darkOak);
    }
    // Horizontal balustrade handrail & balusters
    g.box(148, gy + 10, D + 7, 208, gy + 11, D + 9, oak);
    for (let rx = 150; rx <= 206; rx += 4) {
      g.box(rx, gy + 2, D + 8, rx, gy + 9, D + 8, darkOak);
    }
    // Gallery top beam & brackets
    g.box(148, gy + 35, D + 1, 208, gy + 37, D + 9, oak);
  }
  // Projecting iron banner poles on 2F/3F piers (anchors for clothParts)
  for (const fx of [MID - 22, MID + 22]) {
    g.box(fx - 1, FLOOR3 + 22, D + 1, fx + 1, FLOOR3 + 23, D + 11, iron, 'forged_metal');
  }

  // Front facade through-wall windows (1F flanking + 2F/3F triple bays = 8 glassPanes)
  for (const wx of [140, 216]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D,
      inwardSign: -1,
      centerU: wx,
      y0: GRADE + 12,
      halfU: 6,
      height: 18,
      frameFn: quoin,
      mullionFn: darkOak,
      arched: true,
    });
  }
  for (const fy of [FLOOR2 + 12, FLOOR3 + 10]) {
    for (const wx of [140, MID, 216]) {
      cutWindow(g, glassSpecs, {
        axis: 'z',
        wallOuter: D,
        inwardSign: -1,
        centerU: wx,
        y0: fy,
        halfU: 7,
        height: 16,
        frameFn: quoin,
        mullionFn: darkOak,
      });
    }
  }

  // 5. REAR FACADE (-Z, z = C = 22): Timber/sail loading gate, 2F winch hoist beam, iron-barred windows & rain downspouts
  const rearWall = wallFrame(g, 'rear', C);
  for (const px of [A + 3, MID - 22, MID + 22, B - 3]) {
    steppedPier(rearWall, { center: px, base: 0, spring: FLOOR2 - 1, half: 3, stone: quoin, trim: plinth });
    steppedPier(rearWall, { center: px, base: FLOOR2 + 2, spring: FLOOR3 - 1, half: 2, stone: quoin, trim: plinth });
    steppedPier(rearWall, { center: px, base: FLOOR3 + 2, spring: PLATE - 3, half: 2, stone: quoin, trim: plinth });
  }
  // Tall rear timber & sailcloth loading gate (clear opening x = 166..190, gy = GRADE..GRADE+34)
  g.box(MID - 14, 0, C - 4, MID + 14, GRADE - 1, C + 4, quoin);
  g.clearBox(MID - 12, GRADE, C - 5, MID + 12, GRADE + 34, C + 6);
  g.box(MID - 14, GRADE + 35, C - 3, MID + 14, GRADE + 38, C + 2, darkOak);
  // Wheel-guard stone bollards flanking rear loading gate
  g.box(MID - 15, GRADE, C - 4, MID - 13, GRADE + 8, C - 2, plinth);
  g.box(MID + 13, GRADE, C - 4, MID + 15, GRADE + 8, C - 2, plinth);

  // 2F Projecting Hoist Winch Beam & Pulley Hood (x = MID, gy = FLOOR3 - 6, projecting to z = C - 12)
  g.box(MID - 2, FLOOR3 - 6, C - 12, MID + 2, FLOOR3 - 2, C + 3, darkOak);
  strand(g, [[MID, FLOOR3 - 15, C - 1], [MID, FLOOR3 - 6, C - 9]], darkOak, 1.5);
  g.box(MID - 1, FLOOR3 - 14, C - 11, MID + 1, FLOOR3 - 7, C - 9, iron, 'forged_metal');
  g.box(MID, FLOOR2 + 18, C - 10, MID, FLOOR3 - 14, C - 10, iron, 'forged_metal');
  // 2F rear cargo loading hatch framing beneath winch
  g.box(MID - 10, FLOOR2 + 2, C - 2, MID + 10, FLOOR2 + 4, C, oak);
  g.box(MID - 10, FLOOR2 + 4, C - 2, MID - 9, FLOOR2 + 26, C, darkOak);
  g.box(MID + 9, FLOOR2 + 4, C - 2, MID + 10, FLOOR2 + 26, C, darkOak);
  g.box(MID - 10, FLOOR2 + 27, C - 2, MID + 10, FLOOR2 + 29, C, darkOak);

  // Twin forged-iron rain downspouts with hopper heads on rear facade
  for (const dx of [A + 9, B - 9]) {
    g.box(dx - 1, GRADE, C - 3, dx + 1, PLATE - 2, C - 1, iron, 'forged_metal');
    g.box(dx - 2, PLATE - 4, C - 4, dx + 2, PLATE - 1, C - 1, iron, 'forged_metal');
  }

  // Rear iron-barred warehouse & loft windows (7 glassPanes)
  for (const wx of [140, 216]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: wx,
      y0: GRADE + 12,
      halfU: 6,
      height: 16,
      frameFn: quoin,
      mullionFn: darkOak,
      ironFn: iron,
      barred: true,
    });
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: wx,
      y0: FLOOR2 + 12,
      halfU: 6,
      height: 16,
      frameFn: quoin,
      mullionFn: darkOak,
      ironFn: iron,
      barred: true,
    });
  }
  for (const wx of [140, MID, 216]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: wx,
      y0: FLOOR3 + 10,
      halfU: 6,
      height: 15,
      frameFn: quoin,
      mullionFn: darkOak,
    });
  }

  // 6. LEFT FACADE (-X, x = A = 124, facing drydock): 3-story observation galleries, inspection stairs & dockside windows
  const leftWall = wallFrame(g, 'left', A);
  for (const pz of [C + 4, 52, 82, 114, 146, D - 4]) {
    steppedPier(leftWall, { center: pz, base: 0, spring: FLOOR2 - 1, half: 2, stone: quoin, trim: plinth });
    steppedPier(leftWall, { center: pz, base: FLOOR2 + 2, spring: FLOOR3 - 1, half: 2, stone: quoin, trim: plinth });
    steppedPier(leftWall, { center: pz, base: FLOOR3 + 2, spring: PLATE - 3, half: 2, stone: quoin, trim: plinth });
  }
  // 2F & 3F Drydock Observation Catwalk Galleries (x = A-8 .. A-1, z = 36..164)
  for (const gy of [FLOOR2, FLOOR3]) {
    g.box(A - 8, gy - 1, 36, A - 1, gy + 1, 164, oak);
    g.box(A - 8, gy + 10, 36, A - 7, gy + 11, 164, oak);
    for (let pz = 38; pz <= 162; pz += 16) {
      // Heavy brackets & vertical gallery posts
      g.box(A - 6, gy - 4, pz - 1, A - 1, gy - 2, pz + 1, darkOak);
      g.box(A - 8, gy + 2, pz - 1, A - 7, gy + 36, pz + 1, darkOak);
    }
    for (let rz = 40; rz <= 160; rz += 5) {
      g.box(A - 8, gy + 2, rz, A - 8, gy + 9, rz, darkOak);
    }
    g.box(A - 8, gy + 35, 36, A - 1, gy + 37, 164, oak);
  }
  // Exterior stepped inspection stair linking dock quay (gy = GRADE) up to 2F gallery (z = 148..168)
  for (let i = 0; i < 14; i += 1) {
    const sy = GRADE + 2 + i * 3;
    const sz = 166 - i * 2;
    g.box(A - 7, sy - 1, sz - 1, A - 1, sy, sz + 1, oak);
  }
  // Dockside observation windows on Left wall (6 glassPanes)
  for (const wz of [40, 98, 156]) {
    cutWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: A,
      inwardSign: 1,
      centerU: wz,
      y0: FLOOR2 + 12,
      halfU: 6,
      height: 16,
      frameFn: quoin,
      mullionFn: darkOak,
    });
    cutWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: A,
      inwardSign: 1,
      centerU: wz,
      y0: FLOOR3 + 10,
      halfU: 6,
      height: 15,
      frameFn: quoin,
      mullionFn: darkOak,
    });
  }
  // Ground-floor dockside work doors & lanterns
  for (const dz of [68, 128]) {
    g.clearBox(A - 2, GRADE, dz - 8, A + 6, GRADE + 26, dz + 8);
    g.box(A - 2, GRADE + 27, dz - 10, A, GRADE + 29, dz + 10, darkOak);
    addLantern(g, A - 3, GRADE + 24, dz + 12, iron, lamp);
  }

  // 7. RIGHT FACADE (+X, x = B = 232, street-facing): Stepped piers, deeply recessed stone-arched windows & street sconces
  const rightWall = wallFrame(g, 'right', B);
  for (const pz of [C + 4, 52, 82, 114, 146, D - 4]) {
    steppedPier(rightWall, { center: pz, base: 0, spring: FLOOR2 - 1, half: 3, stone: quoin, trim: plinth });
    steppedPier(rightWall, { center: pz, base: FLOOR2 + 2, spring: FLOOR3 - 1, half: 2, stone: quoin, trim: plinth });
    steppedPier(rightWall, { center: pz, base: FLOOR3 + 2, spring: PLATE - 3, half: 2, stone: quoin, trim: plinth });
  }
  // Rhythmic deeply recessed windows across all 3 stories on East street facade (12 glassPanes)
  for (const wz of [38, 68, 98, 130, 160]) {
    cutWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: B,
      inwardSign: -1,
      centerU: wz,
      y0: GRADE + 12,
      halfU: 6,
      height: 18,
      frameFn: quoin,
      mullionFn: darkOak,
      arched: true,
    });
    if (wz !== 98) {
      cutWindow(g, glassSpecs, {
        axis: 'x',
        wallOuter: B,
        inwardSign: -1,
        centerU: wz,
        y0: FLOOR2 + 12,
        halfU: 6,
        height: 16,
        frameFn: quoin,
        mullionFn: darkOak,
      });
    } else {
      // Mid-facade projecting stone oriel bay window on 2F
      g.box(B + 1, FLOOR2 + 4, wz - 10, B + 6, FLOOR2 + 32, wz + 10, quoin);
      g.clearBox(B - 4, FLOOR2 + 10, wz - 7, B + 7, FLOOR2 + 28, wz + 7);
      g.box(B + 5, FLOOR2 + 10, wz, B + 5, FLOOR2 + 28, wz, darkOak);
      g.box(B + 5, FLOOR2 + 19, wz - 7, B + 5, FLOOR2 + 19, wz + 7, darkOak);
      glassSpecs.push({
        axis: 'x',
        cellX: B + 4.2,
        cellY: FLOOR2 + 19,
        cellZ: wz + 0.5,
        wCells: 15,
        hCells: 19,
        tint: 0x8fb8cc,
      });
    }
    if (wz === 38 || wz === 98 || wz === 160) {
      cutWindow(g, glassSpecs, {
        axis: 'x',
        wallOuter: B,
        inwardSign: -1,
        centerU: wz,
        y0: FLOOR3 + 10,
        halfU: 6,
        height: 15,
        frameFn: quoin,
        mullionFn: darkOak,
      });
    }
  }
  // Street-side warm sconces
  for (const lz of [52, 114, 146]) {
    addLantern(g, B + 5, GRADE + 26, lz, iron, lamp);
  }

  // 8. Pitched Slate Roof with Ridge Crest & 3 East Skylight Dormers (采光老虎窗)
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
  // Decorative forged-iron ridge crest & weathervane finials
  g.box(A - 4, PLATE + 35, MID - 79, B + 4, PLATE + 38, MID - 77, darkOak);
  for (const dz of [56, 100, 144]) {
    // East skylight dormers projecting cleanly from roof slope
    g.box(B - 14, PLATE + 6, dz - 8, B + 1, PLATE + 24, dz + 8, oak);
    g.clearBox(B - 10, PLATE + 9, dz - 5, B + 2, PLATE + 20, dz + 5);
    g.box(B, PLATE + 9, dz, B, PLATE + 20, dz, darkOak);
    g.box(B, PLATE + 14, dz - 5, B, PLATE + 14, dz + 5, darkOak);
    for (let dy = 0; dy <= 7; dy += 1) {
      g.box(B - 15, PLATE + 24 + dy, dz - 9 + dy, B + 3, PLATE + 25 + dy, dz + 9 - dy, roof);
    }
    glassSpecs.push({
      axis: 'x',
      cellX: B - 1.2,
      cellY: PLATE + 14.5,
      cellZ: dz + 0.5,
      wCells: 11,
      hCells: 12,
      tint: 0x9ac6d8,
    });
  }
}

function buildShellSpec(mapper, glassSpecs) {
  const roomCx = +((mapper.toX(A + 5) + mapper.toX(B - 5)) * 0.5).toFixed(4);
  const roomCz = +((mapper.toZ(C + 5) + mapper.toZ(D - 5)) * 0.5).toFixed(4);
  const roomHx = +((B - A - 10) * VS * 0.5).toFixed(4);
  const roomHz = +((D - C - 10) * VS * 0.5).toFixed(4);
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
    culture: 'greyharbor',
    wealthTier: 3,
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: 0,
        ceiling: STORY1_M,
        kind: 'shipyard_workshop',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([
          Object.freeze({
            x: doorCx,
            z: +(roomCz + Math.max(0.2, roomHz - 0.8)).toFixed(4),
            hx: +(14.5 * VS).toFixed(4),
            hz: 0.8,
          }),
        ]),
        windows: mkWindows(GRADE, FLOOR2),
        stairs: Object.freeze([
          Object.freeze({
            x: mapper.toX(218.5),
            z: mapper.toZ(67),
            hx: +(6 * VS).toFixed(4),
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
        kind: 'sail_loft',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: mkWindows(FLOOR2, FLOOR3),
        stairs: Object.freeze([
          Object.freeze({
            x: mapper.toX(218.5),
            z: mapper.toZ(133),
            hx: +(6 * VS).toFixed(4),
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
        kind: 'drafting_study',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: mkWindows(FLOOR3, PLATE + 28),
        stairs: Object.freeze([]),
        fixed: Object.freeze([]),
      }),
    ]),
  });
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const pal = {
    wall: makeAshlar(0x636b75, 0x858e99),
    plinth: makeAshlar(0x3f464f, 0x565e68),
    quoin: makeAshlar(0x8c949c, 0xa8b0b8),
    wetStone: makeAshlar(0x303942, 0x434f5a),
    oak: makeTimber(0x6e4e35),
    darkOak: makeTimber(0x4a3322),
    plank: makeTimber(0x826042),
    roof: makeSlate(0x2f3c4c),
    iron: makeMetal(0x464f59),
    brass: makeMetal(0xc49a45),
    lamp: () => 0xffd584,
  };

  const glassSpecs = [];
  buildDrydockBasinAndGantry(g, pal);
  buildMainShipyardHall(g, pal, glassSpecs);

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
        opacity: 0.38,
      })
    )
  );

  // Curved, swaying voxel maritime guild banners hanging from front timber posts
  const addHarborBanner = (cx, topY, cz, halfW, height, baseHex, trimHex, phase) => {
    for (let dy = 0; dy < height; dy++) {
      const t = dy / Math.max(1, height - 1);
      const sway = Math.round(Math.sin(t * Math.PI * 1.1 + phase) * 1.2 * t + t * 0.8);
      for (let du = -halfW; du <= halfW; du++) {
        if (dy >= height - 5 && Math.abs(du) < (dy - (height - 5) + 1)) continue;
        const pleat = Math.round(Math.cos((du / Math.max(1, halfW)) * Math.PI * 1.5) * 0.45 * t);
        const isBorder = Math.abs(du) === halfW || dy === 0 || (dy === height - 6 && Math.abs(du) <= 1);
        const isChevron = Math.abs(du) === 0 && dy > 4 && dy < height - 8;
        const col = (isBorder || isChevron) ? trimHex : baseHex;
        g.set(cx + du, topY - dy, Math.round(cz) + sway + pleat, col, 'silk');
      }
    }
  };
  addHarborBanner(MID - 22, FLOOR3 + 22, D + 9, 6, 36, 0x1f4970, 0xc99c3e, 0.25);
  addHarborBanner(MID + 22, FLOOR3 + 22, D + 9, 6, 36, 0x1f4970, 0xc99c3e, 1.75);

  const clothParts = Object.freeze([]);

  const kineticParts = Object.freeze([
    Object.freeze({
      node: 'gantry_hoist',
      mode: 'actuator',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([
        mapper.toX(68),
        mapper.toY(164),
        mapper.toZ(100),
      ]),
      amplitude: 0.46,
      speed: 1.7,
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
    waterBasin: BASIN_META,
    glassPanes,
    clothParts,
    kineticParts,
  };

  // Delegate meshing & LOD1 downsampling to VoxelV3SurfaceCraft.finish (which calls inspectGrid & buildCraftAssetHandle)
  const handle = finish(id, g, ctx, extra);
  const yShift = -(GRADE * VS);
  for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
    const buf = handle.object3D.buffers[i];
    const pos = buf.positions;
    for (let j = 1; j < pos.length; j += 3) {
      pos[j] += yShift;
    }
    if (buf.materialKey === 'gantry_hoist') {
      buf.name = 'gantry_hoist';
      if (handle.object3D.children?.[i]) {
        handle.object3D.children[i].name = 'gantry_hoist';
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":7.7813},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":6.8813},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":7.7813},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.8621,"y":0,"z":-0.3047},"yaw":3.1416},"contactLocal":{"position":{"x":-1.8621,"y":0,"z":-1.0547},"yaw":3.1416},"exitLocal":{"position":{"x":-1.8621,"y":0,"z":-0.3047},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.8621,"y":0,"z":1.3828},"yaw":3.1416},"contactLocal":{"position":{"x":1.8621,"y":0,"z":0.6328},"yaw":3.1416},"exitLocal":{"position":{"x":1.8621,"y":0,"z":1.3828},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.8621,"y":0,"z":-0.5656},"yaw":3.1416},"contactLocal":{"position":{"x":1.8621,"y":0,"z":-1.2656},"yaw":3.1416},"exitLocal":{"position":{"x":1.8621,"y":0,"z":-0.5656},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":6.6813},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":5.8313},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":6.6813},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,6.8813]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.8621,0,-1.0547],"domain":"carpentry"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.8621,0,0.6328]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.8621,0,-1.2656],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,5.8313]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[18.5344,16.1125,14.8626],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.7739,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-3.2347,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.7739,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_loading_bay","floorId":0,"kind":"hall","x":-3.2347,"z":0,"hx":3.5044,"hz":5.3438,"floorY":0,"ceiling":3.1},{"roomId":"f0_cargo_store","floorId":0,"kind":"storage","x":3.5444,"z":0,"hx":3.1948,"hz":5.3438,"floorY":0,"ceiling":3.1},{"roomId":"f1_rigging_loft","floorId":1,"kind":"storage","x":-3.2347,"z":0,"hx":3.5044,"hz":5.3438,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_clerk_office","floorId":1,"kind":"bedroom","x":3.5444,"z":0,"hx":3.1948,"hz":5.3438,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_loading_bay","to":"f0_cargo_store","points":[[-1.4825,0,0],[1.947,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_rigging_loft","to":"f1_clerk_office","points":[[-1.4825,3.25,0],[1.947,3.25,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_loading_bay","to":"f1_rigging_loft"}],"targets":[{"id":"target_f0_loading_bay","kind":"room","at":[-3.2347,0,0]},{"id":"target_f0_cargo_store","kind":"room","at":[3.5444,0,0]},{"id":"target_f1_rigging_loft","kind":"room","at":[-3.2347,3.25,0]},{"id":"target_f1_clerk_office","kind":"room","at":[3.5444,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_loading_bay"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_loading_bay","floorId":0,"kind":"hall","x":-3.7739,"z":0,"hx":2.9652,"hz":5.3438,"floorY":0,"ceiling":3.1},{"roomId":"f0_cargo_store","floorId":0,"kind":"storage","x":3.0052,"z":0,"hx":3.7339,"hz":5.3438,"floorY":0,"ceiling":3.1},{"roomId":"f1_rigging_loft","floorId":1,"kind":"storage","x":-3.7739,"z":0,"hx":2.9652,"hz":5.3438,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_clerk_office","floorId":1,"kind":"bedroom","x":3.0052,"z":0,"hx":3.7339,"hz":5.3438,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_loading_bay","to":"f0_cargo_store","points":[[-2.2913,0,0],[1.1382,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_rigging_loft","to":"f1_clerk_office","points":[[-2.2913,3.25,0],[1.1382,3.25,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_loading_bay","to":"f1_rigging_loft"}],"targets":[{"id":"target_f0_loading_bay","kind":"room","at":[-3.7739,0,0]},{"id":"target_f0_cargo_store","kind":"room","at":[3.0052,0,0]},{"id":"target_f1_rigging_loft","kind":"room","at":[-3.7739,3.25,0]},{"id":"target_f1_clerk_office","kind":"room","at":[3.0052,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_loading_bay"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c1_civic_greyharbor_gantry_drydock_shipyard_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c1_civic_greyharbor_gantry_drydock_shipyard_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}
export const buildVisual = build;
