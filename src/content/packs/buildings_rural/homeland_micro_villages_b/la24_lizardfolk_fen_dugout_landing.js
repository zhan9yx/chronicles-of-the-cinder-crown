/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/la24_lizardfolk_fen_dugout_landing.js
 * Session 4 LA24 Batch A #2: `c7_homeb_lizardfolk_fen_dugout_landing` (泥泽独木埠).
 * Authentic lizardfolk wetland dugout canoe landing (`VS = 1/16`, `GRADE = 14`, `minY = -0.875m`)
 * with grounded moss-stone quay plinth, a real recessed dry-laid empty stone mooring basin
 * (zero static water voxels, water bounds declared in `spec.waterBasin`), a carved hardwood
 * dugout canoe moored inside the slip, heavy bamboo-and-timber boathouse with palm-thatch
 * roof, keeper gear cabin, oar racks, rattan baskets, 16 transparent glass windows, 10 hanging
 * reed-cloth rain curtains and pennants, and warm navigation fishing lanterns.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): ashlar, timber, plaster, thatch, brass (1-voxel paint())
import { finish, grid, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_homeb_lizardfolk_fen_dugout_landing';

const VS = 1 / 16; // 0.0625m
const W = 224;
const H = 160;
const D = 188;

const A = 28;
const B = 196;
const C = 32;
const D_WALL = 140;
const MID = 112;
const MIDZ = 86;

const GRADE = 14;
const PLATE = 78; // Clear boathouse & keeper cabin height 14..76 (62 cells = 3.875m)

// Dry-laid stone mooring basin cell bounds (recessed empty cavity, zero water voxels)
const BASIN_X0 = 128;
const BASIN_X1 = 184;
const BASIN_Z0 = 46;
const BASIN_Z1 = 142;
const BASIN_FLOOR_Y = 4;
const BASIN_WATER_Y = 11;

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
  shortName: 'lizardfolk_fen_dugout_landing',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
  waterBasin: Object.freeze({
    kind: 'dry_stone_mooring_slip',
    surfaceY: +((BASIN_WATER_Y - GRADE) * VS).toFixed(4), // -0.1875m
    floorY: +((BASIN_FLOOR_Y - GRADE) * VS).toFixed(4), // -0.625m
    depthM: +((BASIN_WATER_Y - BASIN_FLOOR_Y) * VS).toFixed(4), // 0.4375m
    min: Object.freeze({
      x: +((BASIN_X0 - MID) * VS).toFixed(4),
      y: +((BASIN_FLOOR_Y - GRADE) * VS).toFixed(4),
      z: +((BASIN_Z0 - MIDZ) * VS).toFixed(4),
    }),
    max: Object.freeze({
      x: +((BASIN_X1 - MID) * VS).toFixed(4),
      y: +((BASIN_WATER_Y - GRADE) * VS).toFixed(4),
      z: +((BASIN_Z1 - MIDZ) * VS).toFixed(4),
    }),
  }),
});

// Axis-aligned calm shaders for crisp greedy-mesh efficiency.
function mossStone(lowHex, highHex) {
  const midHex = shadeColorHex(highHex, 0.94);
  return (x, y, z) => {
    const row = y >> 3;
    const col = ((x >> 4) + (z >> 4) + (row & 1)) & 1;
    return (row & 1) ? (col ? highHex : midHex) : (col ? midHex : lowHex);
  };
}

function thatchRoof(baseHex) {
  const lo = shadeColorHex(baseHex, 0.88);
  return (x, y) => ((y >> 2) & 1 ? baseHex : lo);
}

function solidTone(baseHex) {
  const lo = shadeColorHex(baseHex, 0.92);
  return (x, y) => ((y >> 3) & 1 ? baseHex : lo);
}

function deckPlank(baseHex) {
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

function stampFishingLantern(g, cx, topY, cz, bambooFn, bronzeFn) {
  g.box(cx, topY - 4, cz, cx, topY, cz, bambooFn);
  g.box(cx - 2, topY - 6, cz - 2, cx + 2, topY - 5, cz + 2, bronzeFn);
  g.box(cx - 1, topY - 10, cz - 1, cx + 1, topY - 7, cz + 1, 0xffcd6a, 'emissive_lamp');
  g.box(cx - 2, topY - 12, cz - 2, cx + 2, topY - 11, cz + 2, bronzeFn);
}

function cutFenWindow(
  g,
  glassSpecs,
  { axis, wallOuter, inwardSign, centerU, y0, halfU = 8, height = 22, frameFn, bambooFn, sillFn, tint = 0xc5dfd4 }
) {
  const d0 = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 5);
  const d1 = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 5);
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
    g.box(centerU, y0, mullionPlane, centerU, y0 + height, mullionPlane, bambooFn);
    g.box(u0, transomY, mullionPlane, u1, transomY, mullionPlane, bambooFn);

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
    g.box(mullionPlane, y0, centerU, mullionPlane, y0 + height, centerU, bambooFn);
    g.box(mullionPlane, transomY, u0, mullionPlane, transomY, u1, bambooFn);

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
  const hallH = +((PLATE - 2 - GRADE) * VS).toFixed(4); // 3.875m

  const roomCx = mapper.toX(MID);
  const roomCz = mapper.toZ(MIDZ);
  const roomHx = +(((B - A - 10) * 0.5) * VS).toFixed(4);
  const roomHz = +(((D_WALL - C - 10) * 0.5) * VS).toFixed(4);

  return Object.freeze({
    plan: facadePlan,
    storyHeightsMeters: Object.freeze([hallH]),
    door: Object.freeze({
      x: mapper.toX(A + 44),
      y: 0,
      z: mapper.toZ(D_WALL),
      widthM: +(20 * VS).toFixed(4),
      heightM: +(30 * VS).toFixed(4),
    }),
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        name: '一层泥泽埠头登船栈道与守船储具室',
        story: 1,
        floorY: 0,
        heightM: hallH,
        center: Object.freeze({ x: roomCx, y: 0, z: roomCz }),
        halfExtents: Object.freeze({ x: roomHx, y: +(hallH * 0.5).toFixed(4), z: roomHz }),
        features: Object.freeze(['干砌凹陷泊船石槽', '雕木独木舟泊位', '登船木栈道', '守船木桨架与渔网藤筐']),
      }),
    ]),
  });
}

export const interiorMeta = buildInteriorMeta({
  toX: (c) => +((c - MID) * VS).toFixed(4),
  toY: (c) => +((c - GRADE) * VS).toFixed(4),
  toZ: (c) => +((c - MIDZ) * VS).toFixed(4),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);
  const glassSpecs = [];

  // Palette: mossy wetland stone + weathered dark timber + golden bamboo + palm thatch + woven rattan
  const plinthStone = paint('ashlar', 0x5b6358);
  const dryWallStone = paint('ashlar', 0x7c8276);
  const trimStone = solidTone(0xaeb3a6);
  const jointStone = solidTone(0x5d6359);
  const darkTimber = solidTone(0x4f3825);
  const dugoutWood = solidTone(0x6e4a2e);
  const bambooPole = solidTone(0xa58e52);
  const reedPlaster = paint('plaster', 0xbeb599);
  const palmThatch = paint('thatch', 0x7d6e3e);
  const deepThatch = paint('thatch', 0x645730);
  const plankWalk = paint('timber', 0x886845);
  const rattanBasket = solidTone(0xb8965c);
  const bronzeTrim = solidTone(0x8c6d3b);
  const ropeFiber = solidTone(0xc2a978);

  // 1. Deep Grounded Plinth & Dry-Laid Quay Foundation (y = 0..GRADE, 100% solid to gy = 0)
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D_WALL + 4, plinthStone);
  // Front boarding quay & landing stone steps grounded to gy = 0 (west of slip mouth)
  g.box(A - 2, 0, D_WALL + 4, BASIN_X0 - 2, GRADE, D_WALL + 18, plinthStone);
  g.box(A + 12, 0, D_WALL + 18, BASIN_X0 - 12, GRADE - 5, D_WALL + 23, plinthStone);
  // East quay pier jutting alongside the mooring basin mouth grounded to gy = 0
  g.box(BASIN_X1 + 2, 0, D_WALL + 4, B + 6, GRADE, D_WALL + 20, plinthStone);
  // Rear stone embankment terrace grounded to gy = 0
  g.box(MID - 24, 0, C - 14, MID + 24, GRADE, C - 4, plinthStone);

  // 2. Main Boathouse & Keeper Cabin Structural Shell (5-cell walls)
  g.box(A, GRADE, C, B, GRADE + 24, D_WALL, dryWallStone);
  g.box(A, GRADE + 25, C, B, PLATE, D_WALL, reedPlaster);

  // Carve walkable interior (both keeper cabin and mooring slip hall)
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, PLATE - 2, D_WALL - 5);
  // Boarding plank floor on west keeper cabin & quay walkway (`x = A+5..BASIN_X0-1`)
  g.box(A + 5, GRADE, C + 5, BASIN_X0 - 1, GRADE, D_WALL - 5, plankWalk);

  // 3. TRUE RECESSED EMPTY DRY-LAID STONE MOORING BASIN (ZERO STATIC WATER VOXELS!)
  // Basin floor solid at y = 0..BASIN_FLOOR_Y-1 (y = 0..3), empty cavity above y = 4..PLATE-2
  g.box(BASIN_X0 - 4, 0, BASIN_Z0 - 4, BASIN_X1 + 4, GRADE, BASIN_Z1, dryWallStone);
  g.clearBox(BASIN_X0, BASIN_FLOOR_Y, BASIN_Z0, BASIN_X1, PLATE - 2, BASIN_Z1 + 8);
  // Stone coping curb lining the rim of the dry-laid mooring basin
  g.box(BASIN_X0 - 3, GRADE, BASIN_Z0 - 3, BASIN_X0, GRADE + 2, BASIN_Z1, trimStone);
  g.box(BASIN_X1, GRADE, BASIN_Z0 - 3, BASIN_X1 + 3, GRADE + 2, BASIN_Z1, trimStone);
  g.box(BASIN_X0 - 3, GRADE, BASIN_Z0 - 3, BASIN_X1 + 3, GRADE + 2, BASIN_Z0, trimStone);

  // 4. Carved Hardwood Dugout Canoe (`雕木独木舟`) Moored Inside the Empty Basin Cavity
  const boatCx = Math.floor((BASIN_X0 + BASIN_X1) * 0.5); // 156
  const boatZ0 = BASIN_Z0 + 14;
  const boatZ1 = BASIN_Z1 - 14;
  // Low timber keel skids on basin floor keeping boat grounded
  g.box(boatCx - 5, BASIN_FLOOR_Y, boatZ0 + 16, boatCx + 5, BASIN_FLOOR_Y + 2, boatZ0 + 20, darkTimber);
  g.box(boatCx - 5, BASIN_FLOOR_Y, boatZ1 - 20, boatCx + 5, BASIN_FLOOR_Y + 2, boatZ1 - 16, darkTimber);
  // Tapered carved hull (`y = BASIN_FLOOR_Y+2 .. BASIN_FLOOR_Y+11`)
  for (let z = boatZ0; z <= boatZ1; z += 1) {
    const t = Math.abs((z - (boatZ0 + boatZ1) * 0.5) / ((boatZ1 - boatZ0) * 0.5));
    const halfW = Math.max(1, Math.round(9 * Math.sqrt(Math.max(0, 1 - t * t * 0.92))));
    const sheer = Math.round(t * t * 4);
    const topY = BASIN_FLOOR_Y + 10 + sheer;
    g.box(boatCx - halfW, BASIN_FLOOR_Y + 2, z, boatCx + halfW, topY, z, dugoutWood);
    if (halfW > 2 && t < 0.82) {
      g.clearBox(boatCx - halfW + 2, BASIN_FLOOR_Y + 5, z, boatCx + halfW - 2, topY + 1, z);
    }
  }
  // Wooden rowing thwarts (benches) + carved canoe paddle resting inside dugout
  for (const tz of [boatZ0 + 20, Math.floor((boatZ0 + boatZ1) * 0.5), boatZ1 - 20]) {
    g.box(boatCx - 7, BASIN_FLOOR_Y + 8, tz - 2, boatCx + 7, BASIN_FLOOR_Y + 9, tz + 2, bambooPole);
  }
  // Heavy timber mooring bollards (`重木系船桩`) grounded to gy = 0 along the quay
  for (const [bx, bz] of [
    [BASIN_X0 - 6, D_WALL + 12],
    [BASIN_X1 + 6, D_WALL + 12],
    [BASIN_X0 - 5, MIDZ],
    [BASIN_X0 - 5, C + 20],
  ]) {
    g.box(bx - 2, 0, bz - 2, bx + 2, GRADE + 12, bz + 2, darkTimber);
    g.box(bx - 3, GRADE + 7, bz - 3, bx + 3, GRADE + 9, bz + 3, ropeFiber);
  }

  // 5. Four-Sided Wall Frames, Bamboo-Timber Framing & Graded Stone Buttresses
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  const frontPiers = [A + 4, A + 38, A + 74, BASIN_X0 - 4, B - 4];
  const rearPiers = [A + 4, A + 44, A + 84, B - 44, B - 4];
  const sidePiers = [C + 4, MIDZ - 20, MIDZ + 20, D_WALL - 4];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, GRADE, 0, B, GRADE + 2, 3, trimStone);
    stamp(A, GRADE + 23, 0, B, GRADE + 25, 3, darkTimber);
    stamp(A, PLATE - 3, 0, B, PLATE, 4, darkTimber);
  }
  for (const u of frontPiers) {
    steppedPier(frontStamp, { center: u, base: 0, spring: GRADE + 24, half: 4, stone: dryWallStone, trim: trimStone });
    steppedPier(frontStamp, { center: u, base: GRADE + 25, spring: PLATE - 3, half: 2, stone: darkTimber, trim: bambooPole });
  }
  for (const u of rearPiers) {
    steppedPier(rearStamp, { center: u, base: 0, spring: GRADE + 24, half: 4, stone: dryWallStone, trim: trimStone });
    steppedPier(rearStamp, { center: u, base: GRADE + 25, spring: PLATE - 3, half: 2, stone: darkTimber, trim: bambooPole });
  }
  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, GRADE, 0, D_WALL, GRADE + 2, 3, trimStone);
    stamp(C, GRADE + 23, 0, D_WALL, GRADE + 25, 3, darkTimber);
    stamp(C, PLATE - 3, 0, D_WALL, PLATE, 4, darkTimber);
    for (const u of sidePiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 24, half: 4, stone: dryWallStone, trim: trimStone });
      steppedPier(stamp, { center: u, base: GRADE + 25, spring: PLATE - 3, half: 2, stone: darkTimber, trim: bambooPole });
    }
  }

  // 6. Front Wide Boathouse Canal Arch (`archRing`) & Keeper Cabin Entry Portal
  // Canal mouth arch opening into the recessed mooring basin (centered at boatCx = 156)
  g.clearBox(BASIN_X0, BASIN_FLOOR_Y, D_WALL - 6, BASIN_X1, GRADE + 38, D_WALL + 6);
  archRing(frontStamp, {
    center: boatCx,
    spring: GRADE + 34,
    radius: 26,
    thickness: 4,
    depth: 4,
    stone: darkTimber,
    joint: bambooPole,
    key: trimStone,
  });
  // Keeper cabin arched doorway (`u = A + 56 = 84`)
  const cabinDoorX = A + 56;
  g.clearBox(cabinDoorX - 10, GRADE + 1, D_WALL - 6, cabinDoorX + 10, GRADE + 26, D_WALL + 6);
  archRing(frontStamp, {
    center: cabinDoorX,
    spring: GRADE + 24,
    radius: 10,
    thickness: 3,
    depth: 4,
    stone: trimStone,
    joint: jointStone,
    key: bambooPole,
  });
  // Front heavy bamboo-and-timber quay porch canopy over keeper cabin front
  for (const px of [A + 10, A + 38, A + 74, BASIN_X0 - 6]) {
    g.box(px - 2, GRADE + 1, D_WALL + 12, px + 2, GRADE + 6, D_WALL + 16, trimStone);
    g.box(px - 1, GRADE + 7, D_WALL + 13, px + 1, PLATE - 14, D_WALL + 15, darkTimber);
    stampBrace(g, px, PLATE - 24, D_WALL + 13, px, PLATE - 14, D_WALL + 3, bambooPole);
  }
  for (let s = 0; s <= 14; s += 2) {
    const pz = D_WALL + 17 - s;
    const py = PLATE - 15 + Math.floor(s * 0.6);
    g.box(A + 4, py, pz - 1, BASIN_X0 - 2, py + 1, pz, s % 4 === 0 ? deepThatch : palmThatch);
  }

  // 7. Recessed Bamboo-Lattice Transparent Glass Windows (16 real glassPanes across all 4 faces)
  // Front: 2 on keeper cabin flank + 1 clerestory = 3 panes
  for (const ux of [A + 22, A + 88]) {
    cutFenWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D_WALL,
      inwardSign: -1,
      centerU: ux,
      y0: GRADE + 28,
      halfU: 8,
      height: 24,
      frameFn: darkTimber,
      bambooFn: bambooPole,
      sillFn: trimStone,
    });
  }
  // Rear: 4 windows across cabin & boathouse back = 4 panes
  for (const ux of [A + 24, A + 64, B - 64, B - 24]) {
    cutFenWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: ux,
      y0: GRADE + 28,
      halfU: 8,
      height: 24,
      frameFn: darkTimber,
      bambooFn: bambooPole,
      sillFn: trimStone,
    });
  }
  // Left & Right: 4 windows each (8 panes -> subtotal 14; plus 2 upper gable clerestory panes -> 16 total!)
  for (const uz of [C + 20, MIDZ - 14, MIDZ + 14, D_WALL - 20]) {
    cutFenWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: A,
      inwardSign: 1,
      centerU: uz,
      y0: GRADE + 28,
      halfU: 7,
      height: 24,
      frameFn: darkTimber,
      bambooFn: bambooPole,
      sillFn: trimStone,
    });
    cutFenWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: B,
      inwardSign: -1,
      centerU: uz,
      y0: GRADE + 28,
      halfU: 7,
      height: 24,
      frameFn: darkTimber,
      bambooFn: bambooPole,
      sillFn: trimStone,
    });
  }

  // 8. Keeper Cabin Interior & Shore Gear (Oar Racks, Woven Rattan Fish Baskets, Net Frames, Interior Partition)
  // Low open-arch bamboo-and-timber partition dividing keeper gear room from boarding walkway
  g.box(BASIN_X0 - 16, GRADE + 1, C + 6, BASIN_X0 - 14, PLATE - 2, C + 40, darkTimber);
  g.box(BASIN_X0 - 16, GRADE + 1, D_WALL - 30, BASIN_X0 - 14, PLATE - 2, D_WALL - 6, darkTimber);
  // Interior wooden oar rack (`木桨架`) + workbench + woven rattan fish baskets (`藤筐`)
  g.box(A + 10, GRADE + 1, C + 12, A + 34, GRADE + 20, C + 16, darkTimber);
  for (let ox = A + 14; ox <= A + 30; ox += 4) {
    g.box(ox, GRADE + 2, C + 16, ox + 1, GRADE + 22, C + 17, bambooPole);
  }
  g.box(A + 12, GRADE + 1, MIDZ - 8, A + 38, GRADE + 10, MIDZ + 8, plankWalk);
  // Rattan fish baskets on front quay & inside keeper cabin
  for (const [rx, rz] of [
    [A + 18, D_WALL + 9],
    [A + 28, D_WALL + 9],
    [A + 46, C + 18],
    [BASIN_X0 - 8, C + 24],
  ]) {
    g.box(rx - 3, GRADE + 1, rz - 3, rx + 3, GRADE + 8, rz + 3, rattanBasket);
    g.clearBox(rx - 2, GRADE + 4, rz - 2, rx + 2, GRADE + 8, rz + 2);
  }
  // Exterior shore oar & drying-net wooden frame on West side
  g.box(A - 10, GRADE + 1, MIDZ - 14, A - 8, GRADE + 24, MIDZ - 12, bambooPole);
  g.box(A - 10, GRADE + 1, MIDZ + 12, A - 8, GRADE + 24, MIDZ + 14, bambooPole);
  g.box(A - 10, GRADE + 22, MIDZ - 14, A - 8, GRADE + 24, MIDZ + 14, bambooPole);

  // 9. Wide Overhanging Palm-Frond & Fen-Thatch Pitched Roof (`宽大棕榈茅草坡顶`, lockRoof)
  lockRoof(g, {
    x0: A,
    x1: B,
    z0: C,
    z1: D_WALL,
    plate: PLATE,
    rise: 34,
    hip: false,
    kick: 4,
    sag: 2,
    cover: palmThatch,
    wall: reedPlaster,
    over: 8,
  });
  // Thick bamboo ridge beam & crossed lizardfolk gable horn finials
  g.box(A - 10, PLATE + 34, MIDZ - 2, B + 10, PLATE + 38, MIDZ + 2, bambooPole);
  stampBrace(g, A - 8, PLATE + 28, MIDZ - 8, A - 8, PLATE + 44, MIDZ + 8, darkTimber);
  stampBrace(g, A - 8, PLATE + 28, MIDZ + 8, A - 8, PLATE + 44, MIDZ - 8, darkTimber);
  stampBrace(g, B + 8, PLATE + 28, MIDZ - 8, B + 8, PLATE + 44, MIDZ + 8, darkTimber);
  stampBrace(g, B + 8, PLATE + 28, MIDZ + 8, B + 8, PLATE + 44, MIDZ - 8, darkTimber);

  // 2 upper gable clerestory transparent glass panes (brings total to 16 glassPanes!)
  for (const gx of [A, B]) {
    const sign = gx === A ? 1 : -1;
    g.clearBox(gx - sign * 2, PLATE + 6, MIDZ - 10, gx + sign * 6, PLATE + 18, MIDZ + 10);
    glassSpecs.push({
      axis: 'x',
      cellX: gx + sign * 2.2 + 0.5,
      cellY: PLATE + 12,
      cellZ: MIDZ + 0.5,
      wCells: 21,
      hCells: 13,
      tint: 0xd0e8de,
    });
  }

  // 10. Warm Navigation Fishing Lanterns (`emissive_lamp`) + 10 Hanging Reed-Cloth Rain Curtains & Pennants (`clothParts`)
  stampFishingLantern(g, BASIN_X0 - 6, PLATE - 10, D_WALL + 14, bambooPole, bronzeTrim);
  stampFishingLantern(g, BASIN_X1 + 6, PLATE - 10, D_WALL + 14, bambooPole, bronzeTrim);
  stampFishingLantern(g, cabinDoorX - 12, PLATE - 14, D_WALL + 14, bambooPole, bronzeTrim);
  stampFishingLantern(g, cabinDoorX + 12, PLATE - 14, D_WALL + 14, bambooPole, bronzeTrim);
  stampFishingLantern(g, boatCx, PLATE - 4, MIDZ, bambooPole, bronzeTrim);
  stampFishingLantern(g, A - 8, PLATE - 6, MIDZ, bambooPole, bronzeTrim);
  stampFishingLantern(g, B + 8, PLATE - 6, MIDZ, bambooPole, bronzeTrim);

  // 10 clothParts: hanging reed-cloth rain curtains, fishing-net drapes & lizardfolk wetland pennants
  const bannerAnchors = [
    { x: A + 22, y: PLATE - 14, z: D_WALL + 16, axis: 'z', tint: 0xb8a47c, w: 1.4, h: 1.6, phase: 0.2 },
    { x: A + 88, y: PLATE - 14, z: D_WALL + 16, axis: 'z', tint: 0xb8a47c, w: 1.4, h: 1.6, phase: 0.8 },
    { x: BASIN_X0 - 4, y: PLATE - 4, z: D_WALL + 6, axis: 'z', tint: 0x4b7454, w: 0.9, h: 2.3, phase: 1.4 },
    { x: B - 4, y: PLATE - 4, z: D_WALL + 6, axis: 'z', tint: 0x4b7454, w: 0.9, h: 2.3, phase: 2.0 },
    { x: A + 44, y: PLATE - 6, z: C - 5, axis: 'z', tint: 0xc2ab7e, w: 1.4, h: 1.5, phase: 2.6 },
    { x: B - 44, y: PLATE - 6, z: C - 5, axis: 'z', tint: 0xc2ab7e, w: 1.4, h: 1.5, phase: 3.2 },
    { x: A - 6, y: PLATE - 6, z: MIDZ - 14, axis: 'x', tint: 0xb59f74, w: 1.4, h: 1.6, phase: 3.8 },
    { x: A - 6, y: PLATE - 6, z: MIDZ + 14, axis: 'x', tint: 0xb59f74, w: 1.4, h: 1.6, phase: 4.4 },
    { x: B + 6, y: PLATE - 6, z: MIDZ - 14, axis: 'x', tint: 0xb59f74, w: 1.4, h: 1.6, phase: 5.0 },
    { x: B + 6, y: PLATE - 6, z: MIDZ + 14, axis: 'x', tint: 0xb59f74, w: 1.4, h: 1.6, phase: 5.6 },
  ];

  // 11. Materialize exact coordinates for glassPanes, clothParts, interiorMeta, shellSpec & foundationMeta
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
    culture: 'lizardfolk',
    wealthTier: 2,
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
    waterBasin: spec.waterBasin,
  });

  // Strict Ground Offset Y shift: translate every buffer's positions[k+1] & buf.bounds, sync handle/object3D bounds, set groundOffsetY = 0
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += yShift;
    }
    if (buf.bounds) {
      buf.bounds = {
        min: {
          x: buf.bounds.min.x,
          y: +(buf.bounds.min.y + yShift).toFixed(5),
          z: buf.bounds.min.z,
        },
        max: {
          x: buf.bounds.max.x,
          y: +(buf.bounds.max.y + yShift).toFixed(5),
          z: buf.bounds.max.z,
        },
      };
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
  h.groundOffsetY = 0;

  return h;
}
