/**
 * @file src/content/packs/labyrinth_structures/la35_enclave_sunken_crown_cistern_ward.js
 * Session 4 LA35 #5 - Sunken-Crown Underground Cistern Ward (`c1_lab_enclave_sunken_crown_cistern_ward`).
 *
 * V3 Mastercraft 1-story Ancient Imperial vaulted limestone cistern & guard hall (`VS = 1/16m`, `GRADE = 14`, `minY = -0.875m`):
 * - Solid heavy limestone reservoir plinth, stepped buttress piers, front arched entry steps,
 *   sentinel pedestals, and sluice abutment footings grounded 100% down to gy = 0.
 * - Sunken dry-carved central cistern cavity, aqueduct inlet channel, and overflow weir trough
 *   with zero static water voxels, registered with exact floorY/rimY/inlet/outlet in `spec.waterBasin`.
 * - Riveted bronze sluice gate with static winch wheel and valves (`kineticParts = []`, registered in
 *   `kineticMetadata`), hydrological depth gauge pillar, crowned imperial portal lintel, guard watch
 *   alcoves, 14 moisture-proof canvas drapes and cistern-guard banners (`clothParts`, `pin: 'top'`),
 *   18 vaulted clerestory through-wall windows (`glassPanes`), and bronze water-motif wall sconces (`emissive_lamp`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import {
  finish,
  paint,
} from '../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_lab_enclave_sunken_crown_cistern_ward';

const VS = 1 / 16; // 0.0625m exact binary lattice
const GRADE = 14; // 14 * 0.0625m = 0.875m grounded limestone foundation -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);
const PLATE = 88; // Monumental vaulted hall cornice plate (74 cells = 4.625m)

// Main 1-story imperial cistern hall envelope
const A = 26;
const B = 174;
const C = 26;
const D = 154;
const MID = Math.floor((A + B) / 2); // 100
const MID_Z = Math.floor((C + D) / 2); // 90

const GRID_W = 200;
const GRID_H = 148;
const GRID_D = 180;

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

// Sunken central cistern dry-carved stone basin geometry (grid cells)
const BASIN_X0 = MID - 26;
const BASIN_X1 = MID + 26;
const BASIN_Z0 = MID_Z - 20;
const BASIN_Z1 = MID_Z + 20;
const BASIN_FLOOR_GY = 6; // -0.5m below interior walkway grade
const BASIN_RIM_GY = GRADE + 4; // +0.25m stone coping parapet

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = +((PLATE - GRADE) * VS).toFixed(6); // 4.625m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M]),
  doorClearanceMeters: Object.freeze({
    width: +(30 * VS).toFixed(5),
    height: +(40 * VS).toFixed(5),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: 30,
    heightCells: 40,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 8) * VS).toFixed(5),
    +((D - C - 8) * VS).toFixed(5),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'sunken_cistern_colonnade_hall',
      name: '沉冠中庭连拱蓄水池回廊',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'imperial_cistern_hall',
    }),
    Object.freeze({
      id: 'north_sluice_guard_chamber',
      name: '北侧青铜水闸与水卫防卫岗台',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'cistern_sluice_guard_post',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'enclave_sunken_crown_cistern_ward',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  minY: ORIGIN_Y,
  plan: Object.freeze([A, B, C, D]),
  facadePlan,
  interiorMeta,
  waterBasin: Object.freeze({
    kind: 'sunken_imperial_cistern',
    dryCarvedCavity: true,
    floorY: +((BASIN_FLOOR_GY - GRADE) * VS).toFixed(4), // -0.5m
    rimY: +((BASIN_RIM_GY - GRADE) * VS).toFixed(4), // +0.25m
    widthMeters: +((BASIN_X1 - BASIN_X0) * VS).toFixed(4),
    depthMeters: +((BASIN_Z1 - BASIN_Z0) * VS).toFixed(4),
    inlet: Object.freeze({ x: 0, y: -0.1875, z: -2.625, face: 'north_sluice' }),
    outlet: Object.freeze({ x: -1.875, y: -0.25, z: 2.375, face: 'south_west_weir' }),
  }),
});

function makeMicroVariants(baseHex) {
  const base = baseHex & 0xf8f8f8;
  return [
    shadeColorHex(base, 0.94),
    base,
    shadeColorHex(base, 1.05),
    shadeColorHex(base, 0.9),
  ];
}

function makeBandStone(baseHex, accentHex) {
  const basePaint = paint('ashlar', baseHex);
  const accentPaint = paint('ashlar', accentHex);
  return (x, y, z) => {
    const cy = Math.floor(y / 6);
    const bx = Math.floor((x + (cy & 1) * 4) / 8);
    const bz = Math.floor((z + (cy & 1) * 4) / 8);
    const h = (((bx * 374761393) ^ (cy * 668265263) ^ (bz * 2147483647)) >>> 0);
    const qx = x & ~1, qy = y & ~1, qz = z & ~1;
    if ((h & 7) === 0) return accentPaint(qx, qy, qz);
    return basePaint(qx, qy, qz);
  };
}

function makeBandTimber(baseHex) {
  return paint('timber', baseHex);
}

function fillRegion(g, x0, y0, z0, x1, y1, z1, colorFn, mat = null) {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  const isFn = typeof colorFn === 'function';
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        const hex = isFn ? colorFn(x, y, z) : colorFn;
        if (mat) g.set(x, y, z, hex, mat);
        else g.set(x, y, z, hex);
      }
    }
  }
}

function clearRegion(g, x0, y0, z0, x1, y1, z1) {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
}

function placeBronzeSconce(g, x, y, z, pal) {
  fillRegion(g, x - 1, y + 3, z - 1, x + 1, y + 4, z + 1, pal.bronze, MAT_METAL);
  fillRegion(g, x - 1, y, z - 1, x + 1, y + 2, z + 1, pal.lamp, MAT_LAMP);
  fillRegion(g, x - 1, y - 2, z - 1, x + 1, y - 1, z + 1, pal.verdigris, MAT_METAL);
}

/**
 * Carve a vaulted imperial clerestory window along a Z-facing wall.
 */
function carveCisternWindowZ(g, opts) {
  const { zWall, wx, wy, dirZ, halfW, height, pal, glassSpecs, isFar } = opts;
  const zIn0 = dirZ > 0 ? zWall - 6 : zWall;
  const zIn1 = dirZ > 0 ? zWall : zWall + 6;
  const zOut1 = zWall + dirZ;
  const zOut2 = zWall + dirZ * 2;
  const springY = wy + height - 4;

  clearRegion(g, wx - halfW, wy, zIn0, wx + halfW, springY, zIn1);
  for (let dy = 1; dy <= 4; dy += 1) {
    const hw = Math.max(1, Math.round(halfW * Math.sqrt(Math.max(0, 1 - (dy / 5) * (dy / 5)))));
    clearRegion(g, wx - hw, springY + dy, zIn0, wx + hw, springY + dy, zIn1);
  }

  // Stepped limestone sill & corbels
  fillRegion(g, wx - halfW - 3, wy - 2, zWall, wx + halfW + 3, wy - 1, zWall + dirZ * 3, pal.limestoneTrim);
  fillRegion(g, wx - halfW - 2, wy - 5, zWall, wx - halfW, wy - 3, zWall + dirZ * 2, pal.wetLimestone);
  fillRegion(g, wx + halfW, wy - 5, zWall, wx + halfW + 2, wy - 3, zWall + dirZ * 2, pal.wetLimestone);

  // Recessed stone jambs & projecting bronze drip cornice
  fillRegion(g, wx - halfW - 2, wy, zWall, wx - halfW - 1, springY + 1, zOut2, pal.limestoneTrim);
  fillRegion(g, wx + halfW + 1, wy, zWall, wx + halfW + 2, springY + 1, zOut2, pal.limestoneTrim);
  fillRegion(g, wx - halfW - 3, wy + height + 1, zWall, wx + halfW + 3, wy + height + 3, zWall + dirZ * 4, pal.limestoneTrim);
  fillRegion(g, wx - halfW - 4, wy + height + 4, zWall, wx + halfW + 4, wy + height + 4, zWall + dirZ * 5, pal.verdigris, MAT_METAL);

  if (!isFar) {
    fillRegion(g, wx, wy, zOut1, wx, wy + height - 1, zOut1, pal.bronze, MAT_METAL);
    fillRegion(g, wx - halfW, wy + Math.floor(height * 0.5), zOut1, wx + halfW, wy + Math.floor(height * 0.5), zOut1, pal.bronze, MAT_METAL);
  }

  glassSpecs.push({
    cellX: wx + 0.5,
    cellY: wy + height * 0.48 + 0.5,
    cellZ: zWall - dirZ * 1.5,
    wCells: halfW * 2 - 1,
    hCells: height - 2,
    rot: [0, 0, 0],
    tint: 0xd0e8ee,
  });
}

/**
 * Carve a vaulted imperial clerestory window along an X-facing wall.
 */
function carveCisternWindowX(g, opts) {
  const { xWall, wy, wz, dirX, halfD, height, pal, glassSpecs, isFar } = opts;
  const xIn0 = dirX > 0 ? xWall - 6 : xWall;
  const xIn1 = dirX > 0 ? xWall : xWall + 6;
  const xOut1 = xWall + dirX;
  const xOut2 = xWall + dirX * 2;
  const springY = wy + height - 4;

  clearRegion(g, xIn0, wy, wz - halfD, xIn1, springY, wz + halfD);
  for (let dy = 1; dy <= 4; dy += 1) {
    const hd = Math.max(1, Math.round(halfD * Math.sqrt(Math.max(0, 1 - (dy / 5) * (dy / 5)))));
    clearRegion(g, xIn0, springY + dy, wz - hd, xIn1, springY + dy, wz + hd);
  }

  fillRegion(g, xWall, wy - 2, wz - halfD - 3, xWall + dirX * 3, wy - 1, wz + halfD + 3, pal.limestoneTrim);
  fillRegion(g, xWall, wy - 5, wz - halfD - 2, xWall + dirX * 2, wy - 3, wz - halfD, pal.wetLimestone);
  fillRegion(g, xWall, wy - 5, wz + halfD, xWall + dirX * 2, wy - 3, wz + halfD + 2, pal.wetLimestone);

  fillRegion(g, xWall, wy, wz - halfD - 2, xOut2, springY + 1, wz - halfD - 1, pal.limestoneTrim);
  fillRegion(g, xWall, wy, wz + halfD + 1, xOut2, springY + 1, wz + halfD + 2, pal.limestoneTrim);
  fillRegion(g, xWall, wy + height + 1, wz - halfD - 3, xWall + dirX * 4, wy + height + 3, wz + halfD + 3, pal.limestoneTrim);
  fillRegion(g, xWall, wy + height + 4, wz - halfD - 4, xWall + dirX * 5, wy + height + 4, wz + halfD + 4, pal.verdigris, MAT_METAL);

  if (!isFar) {
    fillRegion(g, xOut1, wy, wz, xOut1, wy + height - 1, wz, pal.bronze, MAT_METAL);
    fillRegion(g, xOut1, wy + Math.floor(height * 0.5), wz - halfD, xOut1, wy + Math.floor(height * 0.5), wz + halfD, pal.bronze, MAT_METAL);
  }

  glassSpecs.push({
    cellX: xWall - dirX * 1.5,
    cellY: wy + height * 0.48 + 0.5,
    cellZ: wz + 0.5,
    wCells: halfD * 2 - 1,
    hCells: height - 2,
    rot: [0, Math.PI * 0.5, 0],
    tint: 0xd0e8ee,
  });
}

function buildSunkenCrownCisternWard(g, pal, glassSpecs, isFar) {
  const wallT = 5;

  /* ==========================================================================
   * 1. GROUNDED HEAVY LIMESTONE RESERVOIR BASE & DRY-CARVED SUNKEN CISTERN (gy = 0)
   * ======================================================================== */
  fillRegion(g, A - 10, 0, C - 10, B + 10, 5, D + 10, pal.darkFoundation);
  fillRegion(g, A - 6, 6, C - 6, B + 6, GRADE - 2, D + 6, pal.wetLimestone);
  fillRegion(g, A - 7, GRADE - 1, C - 7, B + 7, GRADE - 1, D + 7, pal.limestoneTrim);
  // Interior walkable imperial flagstone gallery deck
  fillRegion(g, A, GRADE - 1, C, B, GRADE - 1, D, pal.flagstone);

  // Carve DRY-CARVED sunken central cistern basin (floorY = BASIN_FLOOR_GY = 6, ZERO static water!)
  clearRegion(g, BASIN_X0 + 2, BASIN_FLOOR_GY + 1, BASIN_Z0 + 2, BASIN_X1 - 2, GRADE + 10, BASIN_Z1 - 2);
  fillRegion(g, BASIN_X0 + 2, BASIN_FLOOR_GY, BASIN_Z0 + 2, BASIN_X1 - 2, BASIN_FLOOR_GY, BASIN_Z1 - 2, pal.darkFoundation);
  // Moulded stone cistern parapet rim around basin (y = GRADE .. BASIN_RIM_GY)
  fillRegion(g, BASIN_X0, GRADE, BASIN_Z0, BASIN_X1, BASIN_RIM_GY, BASIN_Z0 + 2, pal.limestoneTrim);
  fillRegion(g, BASIN_X0, GRADE, BASIN_Z1 - 2, BASIN_X1, BASIN_RIM_GY, BASIN_Z1, pal.limestoneTrim);
  fillRegion(g, BASIN_X0, GRADE, BASIN_Z0, BASIN_X0 + 2, BASIN_RIM_GY, BASIN_Z1, pal.limestoneTrim);
  fillRegion(g, BASIN_X1 - 2, GRADE, BASIN_Z0, BASIN_X1, BASIN_RIM_GY, BASIN_Z1, pal.limestoneTrim);

  // Dry-carved North aqueduct inlet channel & South-West overflow stone weir channel (ZERO static water!)
  clearRegion(g, MID - 4, GRADE - 4, C + 6, MID + 4, GRADE + 4, BASIN_Z0 + 2);
  clearRegion(g, BASIN_X0 + 4, GRADE - 4, BASIN_Z1 - 2, BASIN_X0 + 10, GRADE + 3, D - 12);

  // Front imperial arched entry steps down to gy = 0 + flanking sentinel plinths
  fillRegion(g, MID - 24, 0, D + 7, MID + 24, 9, D + 13, pal.wetLimestone);
  fillRegion(g, MID - 26, 0, D + 14, MID + 26, 5, D + 19, pal.darkFoundation);
  fillRegion(g, MID - 28, 0, D + 7, MID - 24, GRADE + 6, D + 19, pal.limestoneTrim);
  fillRegion(g, MID + 24, 0, D + 7, MID + 28, GRADE + 6, D + 19, pal.limestoneTrim);
  // Bronze imperial crown markers atop entry cheek piers
  fillRegion(g, MID - 27, GRADE + 7, D + 15, MID - 25, GRADE + 11, D + 17, pal.crownGold, MAT_METAL);
  fillRegion(g, MID + 25, GRADE + 7, D + 15, MID + 27, GRADE + 11, D + 17, pal.crownGold, MAT_METAL);

  /* ==========================================================================
   * 2. MONUMENTAL IMPERIAL LIMESTONE VAULT WALLS & CORNICE BELTS
   * ======================================================================== */
  fillRegion(g, A, GRADE, D - wallT + 1, B, PLATE, D, pal.limestoneWall);
  fillRegion(g, A, GRADE, C, B, PLATE, C + wallT - 1, pal.limestoneWall);
  fillRegion(g, A, GRADE, C, A + wallT - 1, PLATE, D, pal.limestoneWall);
  fillRegion(g, B - wallT + 1, GRADE, C, B, PLATE, D, pal.limestoneWall);

  // Exterior projecting ashlar stringcourse bands & verdigris bronze frieze
  for (const by of [GRADE + 20, GRADE + 44, PLATE - 4]) {
    const col = by === PLATE - 4 ? pal.verdigris : pal.limestoneTrim;
    const mat = by === PLATE - 4 ? MAT_METAL : null;
    fillRegion(g, A - 2, by, D, B + 2, by + 2, D + 2, col, mat);
    fillRegion(g, A - 2, by, C - 2, B + 2, by + 2, C, col, mat);
    fillRegion(g, A - 2, by, C - 2, A, by + 2, D + 2, col, mat);
    fillRegion(g, B, by, C - 2, B + 2, by + 2, D + 2, col, mat);
  }

  /* ==========================================================================
   * 3. ARCHITECTURAL RELIEF: STEPPED BUTTRESSES, CROWNED PORTAL & GUARD ALCOVES
   * ======================================================================== */
  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  const stoneHex = pal.limestoneTrim(MID, 32, D);
  const trimHex = pal.wetLimestone(MID, 12, D);
  const jointHex = pal.darkFoundation(MID, 28, D);
  const crownHex = pal.crownGold(MID, 58, D);

  // Stepped imperial masonry buttresses grounded to gy = 0 on all 4 facades
  for (const fx of [A, A + 37, B - 37, B]) {
    steppedPier(frontStamp, { center: fx, base: 0, spring: PLATE - 2, half: 3, stone: stoneHex, trim: trimHex });
  }
  for (const rx of [A, A + 37, MID, B - 37, B]) {
    steppedPier(rearStamp, { center: rx, base: 0, spring: PLATE - 2, half: 3, stone: stoneHex, trim: trimHex });
  }
  for (const lz of [C, C + 32, MID_Z, D - 32, D]) {
    steppedPier(leftStamp, { center: lz, base: 0, spring: PLATE - 2, half: 3, stone: stoneHex, trim: trimHex });
  }
  for (const rz of [C, C + 32, MID_Z, D - 32, D]) {
    steppedPier(rightStamp, { center: rz, base: 0, spring: PLATE - 2, half: 3, stone: stoneHex, trim: trimHex });
  }

  // Grand Crowned Imperial Entrance Archway (MID - 15 .. MID + 15)
  clearRegion(g, MID - 15, GRADE, D - 7, MID + 15, GRADE + 40, D + 7);
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 26,
    radius: 15,
    thickness: 5,
    depth: 6,
    stone: stoneHex,
    joint: jointHex,
    key: crownHex,
  });
  // Carved imperial crown relief emblem above front portal arch
  fillRegion(g, MID - 12, GRADE + 48, D + 1, MID + 12, GRADE + 51, D + 4, pal.crownGold, MAT_METAL);
  for (const cx of [MID - 10, MID, MID + 10]) {
    fillRegion(g, cx - 2, GRADE + 52, D + 1, cx + 2, GRADE + 57, D + 4, pal.crownGold, MAT_METAL);
  }

  // Exterior blind-arch relief moldings & bronze gargoyle drainage spouts on Left & Right
  for (const wz of [C + 16, D - 16]) {
    fillRegion(g, A - 6, GRADE + 44, wz - 2, A, GRADE + 47, wz + 2, pal.verdigris, MAT_METAL);
    fillRegion(g, B, GRADE + 44, wz - 2, B + 6, GRADE + 47, wz + 2, pal.verdigris, MAT_METAL);
  }

  // Rear North Sluice-Gate Buttress Housing projecting outward to z = C - 10 (gy = 0)
  fillRegion(g, MID - 16, 0, C - 10, MID + 16, GRADE + 34, C - 1, pal.wetLimestone);
  fillRegion(g, MID - 17, GRADE + 35, C - 11, MID + 17, GRADE + 37, C, pal.limestoneTrim);
  clearRegion(g, MID - 6, GRADE - 4, C - 11, MID + 6, GRADE + 16, C - 2);
  // Exterior riveted bronze sluice intake grille
  for (let gx = MID - 4; gx <= MID + 4; gx += 4) {
    fillRegion(g, gx, GRADE - 3, C - 9, gx, GRADE + 15, C - 9, pal.bronze, MAT_METAL);
  }

  /* ==========================================================================
   * 4. VAULTED CLERESTORY THROUGH-WALL WINDOWS (18 REAL glassPanes)
   * ======================================================================== */
  const winY = GRADE + 30;
  // Front (z = D): 4 windows (2 guard-post lower + 2 upper clerestory)
  for (const wx of [A + 18, B - 18]) {
    carveCisternWindowZ(g, { zWall: D, wx, wy: GRADE + 18, dirZ: 1, halfW: 7, height: 18, pal, glassSpecs, isFar });
    carveCisternWindowZ(g, { zWall: D, wx, wy: PLATE - 24, dirZ: 1, halfW: 8, height: 14, pal, glassSpecs, isFar });
  }
  // Rear (z = C): 4 clerestory windows
  for (const wx of [A + 18, A + 56, B - 56, B - 18]) {
    carveCisternWindowZ(g, { zWall: C, wx, wy: winY, dirZ: -1, halfW: 8, height: 22, pal, glassSpecs, isFar });
  }
  // Left (x = A): 4 clerestory windows
  for (const wz of [C + 16, C + 48, D - 48, D - 16]) {
    carveCisternWindowX(g, { xWall: A, wy: winY, wz, dirX: -1, halfD: 8, height: 22, pal, glassSpecs, isFar });
  }
  // Right (x = B): 4 clerestory windows
  for (const wz of [C + 16, C + 48, D - 48, D - 16]) {
    carveCisternWindowX(g, { xWall: B, wy: winY, wz, dirX: 1, halfD: 8, height: 22, pal, glassSpecs, isFar });
  }

  /* ==========================================================================
   * 5. INTERIOR COLONNADE, BRONZE SLUICE GATE, GAUGE PILLAR & GUARD POSTS
   * ======================================================================== */
  // 8 Interior Imperial Colonnade Columns framing the sunken cistern basin
  for (const [cx, cz] of [
    [BASIN_X0 - 4, BASIN_Z0 - 4],
    [MID, BASIN_Z0 - 4],
    [BASIN_X1 + 4, BASIN_Z0 - 4],
    [BASIN_X0 - 4, MID_Z],
    [BASIN_X1 + 4, MID_Z],
    [BASIN_X0 - 4, BASIN_Z1 + 4],
    [BASIN_X1 + 4, BASIN_Z1 + 4],
  ]) {
    fillRegion(g, cx - 3, GRADE, cz - 3, cx + 3, GRADE + 5, cz + 3, pal.limestoneTrim);
    fillRegion(g, cx - 2, GRADE + 6, cz - 2, cx + 2, PLATE - 6, cz + 2, pal.limestoneWall);
    fillRegion(g, cx - 3, PLATE - 5, cz - 3, cx + 3, PLATE - 2, cz + 3, pal.crownGold, MAT_METAL);
  }

  // Hydrological Depth Gauge Pillar (水文刻度柱) rising from cistern floor
  fillRegion(g, MID - 3, BASIN_FLOOR_GY, BASIN_Z0 + 6, MID + 3, GRADE + 28, BASIN_Z0 + 12, pal.limestoneTrim);
  for (let my = BASIN_FLOOR_GY + 4; my <= GRADE + 24; my += 6) {
    fillRegion(g, MID - 4, my, BASIN_Z0 + 5, MID + 4, my + 1, BASIN_Z0 + 13, pal.bronze, MAT_METAL);
  }
  fillRegion(g, MID - 2, GRADE + 29, BASIN_Z0 + 7, MID + 2, GRADE + 34, BASIN_Z0 + 11, pal.crownGold, MAT_METAL);

  if (!isFar) {
    // North Interior Bronze Sluice Gate, Screw-Spindles & Static Winch Wheel
    const slZ = C + 9;
    fillRegion(g, MID - 10, GRADE - 2, slZ, MID + 10, GRADE + 16, slZ + 2, pal.verdigris, MAT_METAL);
    fillRegion(g, MID - 12, GRADE, slZ - 1, MID - 10, GRADE + 34, slZ + 3, pal.bronze, MAT_METAL);
    fillRegion(g, MID + 10, GRADE, slZ - 1, MID + 12, GRADE + 34, slZ + 3, pal.bronze, MAT_METAL);
    fillRegion(g, MID - 12, GRADE + 32, slZ - 1, MID + 12, GRADE + 35, slZ + 3, pal.bronze, MAT_METAL);
    // Vertical screw-spindle & static spoked bronze handwheel
    fillRegion(g, MID - 1, GRADE + 17, slZ + 1, MID + 1, GRADE + 42, slZ + 1, pal.crownGold, MAT_METAL);
    fillRegion(g, MID - 6, GRADE + 28, slZ + 3, MID + 6, GRADE + 30, slZ + 4, pal.bronze, MAT_METAL);
    fillRegion(g, MID - 1, GRADE + 23, slZ + 3, MID + 1, GRADE + 35, slZ + 4, pal.bronze, MAT_METAL);

    // Guard Watch Posts (防卫岗哨) & Supply Counters inside East & West Colonnade Bays
    fillRegion(g, A + 8, GRADE, D - 24, A + 22, GRADE + 14, D - 10, pal.wetLimestone);
    fillRegion(g, A + 7, GRADE + 15, D - 25, A + 23, GRADE + 17, D - 9, pal.limestoneTrim);
    fillRegion(g, B - 22, GRADE, D - 24, B - 8, GRADE + 14, D - 10, pal.wetLimestone);
    fillRegion(g, B - 23, GRADE + 15, D - 25, B - 7, GRADE + 17, D - 9, pal.limestoneTrim);
    // Bronze shield & halberd racks at guard posts
    fillRegion(g, A + 10, GRADE + 18, D - 14, A + 12, GRADE + 32, D - 12, pal.bronze, MAT_METAL);
    fillRegion(g, B - 12, GRADE + 18, D - 14, B - 10, GRADE + 32, D - 12, pal.bronze, MAT_METAL);
  }

  /* ==========================================================================
   * 6. IMPERIAL BARREL-VAULT MASONRY ROOF & CLERESTORY LANTERN MONITOR
   * ======================================================================== */
  const overX = 8;
  const overZ = 8;
  const vaultRise = 36;

  function vaultY(z) {
    const dist = Math.abs(z - MID_Z);
    const halfSpan = (D - C) * 0.5 + overZ;
    const u = Math.min(1, dist / halfSpan);
    return PLATE + 2 + Math.round(vaultRise * Math.sqrt(Math.max(0, 1 - u * u * 0.85)));
  }

  for (let z = C - overZ; z <= D + overZ; z += 1) {
    const h = vaultY(z);
    const low = Math.min(h - 2, vaultY(z - 1), vaultY(z + 1));
    const isEave = z === C - overZ || z === D + overZ;
    for (let x = A - overX; x <= B + overX; x += 1) {
      const isRib = (x - A) % 24 === 0 || x === A - overX || x === B + overX;
      for (let y = low; y <= h; y += 1) {
        if (isRib) {
          g.set(x, y, z, pal.verdigris(x, y, z), MAT_METAL);
        } else if (isEave) {
          g.set(x, y, z, pal.limestoneTrim(x, y, z));
        } else {
          g.set(x, y, z, pal.vaultStone(x, y, z));
        }
      }
    }
  }

  // Fill Left & Right semicircular gable walls up to barrel vault
  for (let z = C; z <= D; z += 1) {
    const h = vaultY(z) - 1;
    fillRegion(g, A, PLATE + 1, z, A + wallT - 1, h, z, pal.limestoneWall);
    fillRegion(g, B - wallT + 1, PLATE + 1, z, B, h, z, pal.limestoneWall);
  }

  // Raised Central Clerestory Monitor (+2 glassPanes -> total 18 glassPanes)
  const monX0 = MID - 24;
  const monX1 = MID + 24;
  const monZ0 = MID_Z - 14;
  const monZ1 = MID_Z + 14;
  const monY0 = PLATE + 30;
  const monY1 = PLATE + 46;
  fillRegion(g, monX0, monY0, monZ0, monX1, monY1, monZ1, pal.limestoneTrim);
  clearRegion(g, monX0 + 4, monY0 + 2, monZ0 - 1, monX1 - 4, monY1 - 3, monZ1 + 1);
  fillRegion(g, monX0 - 2, monY1 + 1, monZ0 - 2, monX1 + 2, monY1 + 3, monZ1 + 2, pal.verdigris, MAT_METAL);
  fillRegion(g, MID - 2, monY1 + 4, MID_Z - 2, MID + 2, monY1 + 10, MID_Z + 2, pal.crownGold, MAT_METAL);

  glassSpecs.push({
    cellX: MID + 0.5,
    cellY: monY0 + 8.5,
    cellZ: monZ1 - 1.5,
    wCells: 38,
    hCells: 10,
    rot: [0, 0, 0],
    tint: 0xd0e8ee,
  });
  glassSpecs.push({
    cellX: MID + 0.5,
    cellY: monY0 + 8.5,
    cellZ: monZ0 + 1.5,
    wCells: 38,
    hCells: 10,
    rot: [0, 0, 0],
    tint: 0xd0e8ee,
  });

  // Bronze Water-Motif Wall Sconces (`emissive_lamp`)
  placeBronzeSconce(g, MID - 20, GRADE + 28, D + 4, pal);
  placeBronzeSconce(g, MID + 20, GRADE + 28, D + 4, pal);
  placeBronzeSconce(g, A + 37, GRADE + 34, D + 5, pal);
  placeBronzeSconce(g, B - 37, GRADE + 34, D + 5, pal);
  placeBronzeSconce(g, MID, GRADE + 42, C - 4, pal);
  placeBronzeSconce(g, A - 5, GRADE + 34, MID_Z, pal);
  placeBronzeSconce(g, B + 5, GRADE + 34, MID_Z, pal);
  placeBronzeSconce(g, MID, GRADE + 36, C + 12, pal);

  // Guarantee main front entrance & walkway remain 100% unobstructed
  fillRegion(g, MID - 15, 0, D - 5, MID + 15, GRADE - 1, D + 12, pal.flagstone);
  clearRegion(g, MID - 15, GRADE, D - 7, MID + 15, GRADE + 40, D + 14);
}

function makeGridMapper(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const strideY = g.dimX * g.dimZ;
  for (let y = 0; y < g.dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < g.dimZ; z += 1) {
      const zOff = yOff + z * g.dimX;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  const cx = (minX + maxX + 1) * 0.5;
  const cz = (minZ + maxZ + 1) * 0.5;
  return {
    toX: (gx) => +((gx - cx) * VS).toFixed(4),
    toY: (gy) => +((gy - GRADE) * VS).toFixed(4),
    toZ: (gz) => +((gz - cz) * VS).toFixed(4),
    sizeW: (maxX - minX + 1) * VS,
    sizeD: (maxZ - minZ + 1) * VS,
  };
}

function buildShellSpec(mapper) {
  return Object.freeze({
    floors: Object.freeze([
      Object.freeze({
        story: 0,
        y: 0,
        x0: mapper.toX(A + 5),
        x1: mapper.toX(B - 5),
        z0: mapper.toZ(C + 5),
        z1: mapper.toZ(D - 5),
      }),
    ]),
    entryPortal: Object.freeze({
      x: mapper.toX(MID),
      y: 0,
      z: mapper.toZ(D),
      width: +(30 * VS).toFixed(4),
      height: +(40 * VS).toFixed(4),
    }),
  });
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isFar = (ctx.lodLevel ?? 0) >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const pal = {
    darkFoundation: makeBandStone(0x52585e, 0x43494f),
    wetLimestone: makeBandStone(0x787e84, 0x676d73),
    limestoneWall: makeBandStone(0x9a9f9e, 0x888d8c),
    limestoneTrim: makeBandStone(0xb8bcb6, 0xa5aaa4),
    vaultStone: makeBandStone(0x888f92, 0x767d80),
    flagstone: makeBandStone(0x868b8c, 0x767b7c),
    verdigris: makeBandTimber(0x4a7b72),
    bronze: makeBandTimber(0x8c6d42),
    crownGold: makeBandTimber(0xd2a442),
    lamp: () => 0xb8f0f4,
  };

  const glassSpecs = [];
  buildSunkenCrownCisternWard(g, pal, glassSpecs, isFar);

  const mapper = makeGridMapper(g);
  const hw = +(mapper.sizeW * 0.5).toFixed(4);
  const hd = +(mapper.sizeD * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: +(GRADE * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: ORIGIN_Y, z: -hd }),
      Object.freeze({ x: hw, y: ORIGIN_Y, z: -hd }),
      Object.freeze({ x: -hw, y: ORIGIN_Y, z: hd }),
      Object.freeze({ x: hw, y: ORIGIN_Y, z: hd }),
    ]),
  });

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'north_bronze_sluice_winch',
      kind: 'sluice_winch_wheel',
      position: Object.freeze([mapper.toX(MID), mapper.toY(GRADE + 29), mapper.toZ(C + 12)]),
      axis: Object.freeze([0, 0, 1]),
    }),
  ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) =>
      Object.freeze({
        position: Object.freeze([
          mapper.toX(gs.cellX),
          mapper.toY(gs.cellY),
          mapper.toZ(gs.cellZ),
        ]),
        rotation: Object.freeze([...gs.rot]),
        size: Object.freeze([
          +(gs.wCells * VS).toFixed(4),
          +(gs.hCells * VS).toFixed(4),
        ]),
        tint: gs.tint,
      })
    )
  );

  // 14 Moisture-Proof Waxed-Canvas Drapes & Imperial Cistern-Guard Banners (`clothParts`, `pin: 'top'`)
  const clothRaw = [
    // Front imperial cistern-guard banners & damp-proof drapes (4)
    { gx: A + 37, gy: PLATE - 10, gz: D + 6, size: [0.70, 1.85], tint: 0x264868, phase: 0.1 },
    { gx: B - 37, gy: PLATE - 10, gz: D + 6, size: [0.70, 1.85], tint: 0x264868, phase: 0.9 },
    { gx: MID - 22, gy: PLATE - 16, gz: D + 5, size: [0.66, 1.75], tint: 0xc99b3b, phase: 0.5 },
    { gx: MID + 22, gy: PLATE - 16, gz: D + 5, size: [0.66, 1.75], tint: 0xc99b3b, phase: 1.4 },
    // Rear waxed-canvas sluice drapes & ward banners (4)
    { gx: A + 37, gy: PLATE - 10, gz: C - 6, size: [0.70, 1.85], tint: 0x264868, phase: 0.3 },
    { gx: B - 37, gy: PLATE - 10, gz: C - 6, size: [0.70, 1.85], tint: 0x264868, phase: 1.2 },
    { gx: MID - 16, gy: PLATE - 12, gz: C - 11, size: [0.68, 1.65], tint: 0xd8d0be, phase: 0.7 },
    { gx: MID + 16, gy: PLATE - 12, gz: C - 11, size: [0.68, 1.65], tint: 0xd8d0be, phase: 1.8 },
    // Left facade banners & damp-proof canvas curtains (3)
    { gx: A - 6, gy: PLATE - 10, gz: C + 32, size: [0.70, 1.85], tint: 0x264868, rot: [0, 1.570796, 0], phase: 0.4 },
    { gx: A - 6, gy: PLATE - 10, gz: MID_Z, size: [0.70, 1.85], tint: 0xc99b3b, rot: [0, 1.570796, 0], phase: 1.1 },
    { gx: A - 6, gy: PLATE - 10, gz: D - 32, size: [0.70, 1.85], tint: 0xd8d0be, rot: [0, 1.570796, 0], phase: 2.0 },
    // Right facade banners & damp-proof canvas curtains (3)
    { gx: B + 6, gy: PLATE - 10, gz: C + 32, size: [0.70, 1.85], tint: 0xd8d0be, rot: [0, 1.570796, 0], phase: 0.6 },
    { gx: B + 6, gy: PLATE - 10, gz: MID_Z, size: [0.70, 1.85], tint: 0xc99b3b, rot: [0, 1.570796, 0], phase: 1.5 },
    { gx: B + 6, gy: PLATE - 10, gz: D - 32, size: [0.70, 1.85], tint: 0x264868, rot: [0, 1.570796, 0], phase: 2.3 },
  ];

  const clothParts = Object.freeze(
    clothRaw.map((cp) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(cp.gx), mapper.toY(cp.gy), mapper.toZ(cp.gz)]),
        ...(cp.rot ? { rotation: Object.freeze([...cp.rot]) } : {}),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: 'top',
        amplitude: 0.12,
        phase: cp.phase,
      })
    )
  );

  const shellSpec = buildShellSpec(mapper);
  const fullInteriorMeta = Object.freeze({ ...interiorMeta, shellSpec });
  const extra = {
    spec,
    facadePlan,
    interiorMeta: fullInteriorMeta,
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
    kineticMetadata,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: Object.freeze([]),
  };

  const handle = finish(id, g, ctx, extra);

  // Strict foundation Y-offset directly on handle.object3D.buffers[i].positions[k + 1]
  const shiftY = GRADE * VS;
  for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
    const buf = handle.object3D.buffers[i];
    const pos = buf.positions;
    for (let k = 0; k < pos.length; k += 3) {
      pos[k + 1] -= shiftY;
    }
    if (buf.bounds) {
      buf.bounds = {
        min: {
          x: buf.bounds.min.x,
          y: +(buf.bounds.min.y - shiftY).toFixed(5),
          z: buf.bounds.min.z,
        },
        max: {
          x: buf.bounds.max.x,
          y: +(buf.bounds.max.y - shiftY).toFixed(5),
          z: buf.bounds.max.z,
        },
      };
    }
  }
  const shiftedBounds = {
    min: {
      x: handle.bounds.min.x,
      y: +(handle.bounds.min.y - shiftY).toFixed(5),
      z: handle.bounds.min.z,
    },
    max: {
      x: handle.bounds.max.x,
      y: +(handle.bounds.max.y - shiftY).toFixed(5),
      z: handle.bounds.max.z,
    },
  };
  handle.bounds = shiftedBounds;
  handle.object3D.bounds = shiftedBounds;
  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = fullInteriorMeta;
  handle.kineticMetadata = kineticMetadata;
  handle.kineticParts = [];
    handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.fluidContainers = fluidContainers;
  handle.roomKit = roomKit;
  return handle;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_crown_cistern_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.6 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.5 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.0 }) }),
  }),
  Object.freeze({
    id: 'sock_crown_cistern_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 1.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.2 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  functionalSlotType: 'workbench_anvil',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'enclave_sunken_crown_cistern_station',
      kind: 'station',
      domain: 'cistern_ward',
      socket: 'sock_crown_cistern_station',
      at: Object.freeze([0, 0.9, 1.0]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'sunken_imperial_cistern',
    closedShell: true,
    initialMass: 0,
    shape: 'sunken_imperial_cistern',
    floorY: -0.5,
    rimY: 0.25,
  }),
]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.5,9,9],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"sunken_cistern_colonnade_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.8,"hz":3.2,"floorY":0,"ceiling":4.625}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"sunken_cistern_colonnade_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"sunken_cistern_colonnade_hall","floorId":0,"kind":"hall","x":-1.7345,"z":0,"hx":2.0655,"hz":3.2,"floorY":0,"ceiling":4.625},{"roomId":"sunken_cistern_colonnade_hall_alcove","floorId":0,"floorY":0,"ceiling":4.625,"kind":"alcove","x":2.1905,"z":0,"hx":1.6095,"hz":3.2}],"connectors":[{"id":"door_alt_sunken_cistern_colonnade_hall_alcove","kind":"doorway","from":"sunken_cistern_colonnade_hall","to":"sunken_cistern_colonnade_hall_alcove","points":[[-0.4952,0,0],[1.2248,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.7345,0,0]},{"id":"sunken_cistern_colonnade_hall_alcove_target","kind":"room","at":[2.1905,0,0]}],"parts":[{"id":"finish_trim","roomId":"sunken_cistern_colonnade_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

const _ROOMKIT_FLOORS = Object.freeze([0]);
export function build(...args) {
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
    if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
