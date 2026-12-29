/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/la26_demon_slate_cottage.js
 * Session 4 LA26 Batch A #4 - Demonfolk Purple-Slate Stone Cottage (`c6_homeland_demon_slate_cottage`).
 *
 * V3 Mastercraft 2-story Demonfolk ravine slate cottage (`VS = 1/16m`, `GRADE = 14`, `minY = -0.875m`):
 * - Solid dark purple-grey slate plinth, stepped masonry buttresses, pointed-arch entry steps,
 *   corner ventilation turret base, and East-gable chimney footing grounded 100% down to gy = 0.
 * - Clean empty 1F stone hearth and continuous hollow chimney flue open all the way to the top cap
 *   (zero static fire or smoke voxels).
 * - Steep fish-scale purple-grey slate gable roof with wrought-iron ridge spikes, front and rear
 *   pointed dormers, 2F cantilevered wrought-iron balcony, 12 deep-purple silver-trimmed banners
 *   and window valances (`clothParts`), 22 pointed-arch through-wall windows (`glassPanes`) with
 *   wormwood herb boxes, and wrought-iron spectral wall sconces (`emissive_lamp`).
 * - True 2-story walkable interior: 1F stone-arch living hall with bookshelf and wooden staircase
 *   ascending to the 2F gable attic chamber.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import {
  finish,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_homeland_demon_slate_cottage';

const VS = 1 / 16; // 0.0625m exact binary lattice
const GRADE = 14; // 14 * 0.0625m = 0.875m grounded stone foundation -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);
const FLOOR2 = 64; // 2F timber floor level (50 cells = 3.125m)
const PLATE = 110; // Main eave cornice plate (46 cells = 2.875m)

// Main 2-story stone cottage envelope
const A = 26;
const B = 154;
const C = 26;
const D = 130;
const MID = Math.floor((A + B) / 2); // 90
const MID_Z = Math.floor((C + D) / 2); // 78

const GRID_W = 180;
const GRID_H = 192;
const GRID_D = 156;

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_rune';

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(6); // 3.125m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(6); // 2.875m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(26 * VS).toFixed(5),
    height: +(38 * VS).toFixed(5),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: 26,
    heightCells: 38,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 8) * VS).toFixed(5),
    +((D - C - 8) * VS).toFixed(5),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'stone_arch_living_hall',
      name: '一层石拱起居室与书架木梯间',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'demon_slate_living_hall',
    }),
    Object.freeze({
      id: 'attic_gable_chamber',
      name: '二层紫瓦阁楼居室',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'demon_slate_attic_room',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'demon_slate_cottage',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  minY: ORIGIN_Y,
  plan: Object.freeze([A, B, C, D]),
  facadePlan,
  interiorMeta,
});

function makeMicroVariants(baseHex) {
  const base = baseHex & 0xf8f8f8;
  return [
    shadeColorHex(base, 0.93),
    base,
    shadeColorHex(base, 1.06),
    shadeColorHex(base, 0.88),
  ];
}

function makeBandStone(baseHex) {
  return paint('ashlar', baseHex); // ravine_slate_masonry
}

function makeBandTimber(baseHex) {
  return paint('timber', baseHex); // cottage_dark_timber
}

function makeBandFishScaleSlate(baseHex) {
  return paint('tile', baseHex); // fishscale_violet_slate_roof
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

function placeSpectralSconce(g, x, y, z, pal) {
  fillRegion(g, x - 1, y + 3, z - 1, x + 1, y + 5, z + 1, pal.wroughtIron, MAT_METAL);
  fillRegion(g, x - 1, y, z - 1, x + 1, y + 2, z + 1, pal.spectralLamp, MAT_LAMP);
  fillRegion(g, x - 1, y - 2, z - 1, x + 1, y - 1, z + 1, pal.wroughtIron, MAT_METAL);
}

/**
 * Carve a pointed-arch gothic stone window along a Z-facing wall with wormwood herb box.
 */
function carvePointedWindowZ(g, opts) {
  const { zWall, wx, wy, dirZ, halfW, height, pal, glassSpecs, isFar, herbBox = true } = opts;
  const zIn0 = dirZ > 0 ? zWall - 5 : zWall;
  const zIn1 = dirZ > 0 ? zWall : zWall + 5;
  const zOut1 = zWall + dirZ;
  const zOut2 = zWall + dirZ * 2;
  const springY = wy + height - 5;

  // Rectangular lower opening + pointed-arch head
  clearRegion(g, wx - halfW, wy, zIn0, wx + halfW, springY, zIn1);
  for (let dy = 1; dy <= 5; dy += 1) {
    const hw = Math.max(1, Math.round(halfW * (1 - dy / 6)));
    clearRegion(g, wx - hw, springY + dy, zIn0, wx + hw, springY + dy, zIn1);
  }

  // Carved stone sill & corbel brackets
  fillRegion(g, wx - halfW - 3, wy - 2, zWall, wx + halfW + 3, wy - 1, zWall + dirZ * 3, pal.slateTrim);
  fillRegion(g, wx - halfW - 2, wy - 5, zWall, wx - halfW, wy - 3, zWall + dirZ * 2, pal.darkSlate);
  fillRegion(g, wx + halfW, wy - 5, zWall, wx + halfW + 2, wy - 3, zWall + dirZ * 2, pal.darkSlate);

  // Wormwood herb planter box on windowsill
  if (herbBox && !isFar) {
    fillRegion(g, wx - halfW - 1, wy - 1, zOut1, wx + halfW + 1, wy + 1, zWall + dirZ * 3, pal.darkTimber);
    fillRegion(g, wx - halfW, wy + 2, zOut2, wx + halfW, wy + 3, zWall + dirZ * 3, pal.wormwood);
  }

  // Stone jambs & pointed gothic hood molding
  fillRegion(g, wx - halfW - 2, wy, zWall, wx - halfW - 1, springY + 1, zOut2, pal.slateTrim);
  fillRegion(g, wx + halfW + 1, wy, zWall, wx + halfW + 2, springY + 1, zOut2, pal.slateTrim);
  for (let dy = 0; dy <= 7; dy += 1) {
    const hw = Math.max(1, Math.round((halfW + 3) * (1 - dy / 8)));
    fillRegion(g, wx - hw - 1, springY + dy, zWall, wx - hw + 1, springY + dy, zWall + dirZ * 3, pal.slateTrim);
    fillRegion(g, wx + hw - 1, springY + dy, zWall, wx + hw + 1, springY + dy, zWall + dirZ * 3, pal.slateTrim);
  }
  fillRegion(g, wx - 1, springY + 7, zWall, wx + 1, springY + 9, zWall + dirZ * 4, pal.wroughtIron, MAT_METAL);

  if (!isFar) {
    fillRegion(g, wx, wy, zOut1, wx, springY + 3, zOut1, pal.wroughtIron, MAT_METAL);
    fillRegion(g, wx - halfW, wy + Math.floor(height * 0.45), zOut1, wx + halfW, wy + Math.floor(height * 0.45), zOut1, pal.wroughtIron, MAT_METAL);
  }

  glassSpecs.push({
    cellX: wx + 0.5,
    cellY: wy + height * 0.48 + 0.5,
    cellZ: zWall - dirZ * 1.5,
    wCells: halfW * 2 - 1,
    hCells: height - 2,
    rot: [0, 0, 0],
    tint: 0xd9d2ec,
  });
}

/**
 * Carve a pointed-arch gothic stone window along an X-facing wall with wormwood herb box.
 */
function carvePointedWindowX(g, opts) {
  const { xWall, wy, wz, dirX, halfD, height, pal, glassSpecs, isFar, herbBox = true } = opts;
  const xIn0 = dirX > 0 ? xWall - 5 : xWall;
  const xIn1 = dirX > 0 ? xWall : xWall + 5;
  const xOut1 = xWall + dirX;
  const xOut2 = xWall + dirX * 2;
  const springY = wy + height - 5;

  clearRegion(g, xIn0, wy, wz - halfD, xIn1, springY, wz + halfD);
  for (let dy = 1; dy <= 5; dy += 1) {
    const hd = Math.max(1, Math.round(halfD * (1 - dy / 6)));
    clearRegion(g, xIn0, springY + dy, wz - hd, xIn1, springY + dy, wz + hd);
  }

  // Carved stone sill & corbel brackets
  fillRegion(g, xWall, wy - 2, wz - halfD - 3, xWall + dirX * 3, wy - 1, wz + halfD + 3, pal.slateTrim);
  fillRegion(g, xWall, wy - 5, wz - halfD - 2, xWall + dirX * 2, wy - 3, wz - halfD, pal.darkSlate);
  fillRegion(g, xWall, wy - 5, wz + halfD, xWall + dirX * 2, wy - 3, wz + halfD + 2, pal.darkSlate);

  if (herbBox && !isFar) {
    fillRegion(g, xOut1, wy - 1, wz - halfD - 1, xWall + dirX * 3, wy + 1, wz + halfD + 1, pal.darkTimber);
    fillRegion(g, xOut2, wy + 2, wz - halfD, xWall + dirX * 3, wy + 3, wz + halfD, pal.wormwood);
  }

  fillRegion(g, xWall, wy, wz - halfD - 2, xOut2, springY + 1, wz - halfD - 1, pal.slateTrim);
  fillRegion(g, xWall, wy, wz + halfD + 1, xOut2, springY + 1, wz + halfD + 2, pal.slateTrim);
  for (let dy = 0; dy <= 7; dy += 1) {
    const hd = Math.max(1, Math.round((halfD + 3) * (1 - dy / 8)));
    fillRegion(g, xWall, springY + dy, wz - hd - 1, xWall + dirX * 3, springY + dy, wz - hd + 1, pal.slateTrim);
    fillRegion(g, xWall, springY + dy, wz + hd - 1, xWall + dirX * 3, springY + dy, wz + hd + 1, pal.slateTrim);
  }
  fillRegion(g, xWall, springY + 7, wz - 1, xWall + dirX * 4, springY + 9, wz + 1, pal.wroughtIron, MAT_METAL);

  if (!isFar) {
    fillRegion(g, xOut1, wy, wz, xOut1, springY + 3, wz, pal.wroughtIron, MAT_METAL);
    fillRegion(g, xOut1, wy + Math.floor(height * 0.45), wz - halfD, xOut1, wy + Math.floor(height * 0.45), wz + halfD, pal.wroughtIron, MAT_METAL);
  }

  glassSpecs.push({
    cellX: xWall - dirX * 1.5,
    cellY: wy + height * 0.48 + 0.5,
    cellZ: wz + 0.5,
    wCells: halfD * 2 - 1,
    hCells: height - 2,
    rot: [0, Math.PI * 0.5, 0],
    tint: 0xd9d2ec,
  });
}

function buildDemonSlateCottage(g, pal, glassSpecs, isFar) {
  const wallT = 4;

  /* ==========================================================================
   * 1. GROUNDED PURPLE-GREY SLATE PLINTH, ENTRY STEPS & TURRET/CHIMNEY FOOTINGS
   * ======================================================================== */
  fillRegion(g, A - 8, 0, C - 8, B + 8, 5, D + 8, pal.darkSlate);
  fillRegion(g, A - 5, 6, C - 5, B + 5, GRADE - 2, D + 5, pal.slatePlinth);
  fillRegion(g, A - 6, GRADE - 1, C - 6, B + 6, GRADE - 1, D + 6, pal.slateTrim);
  // 1F walkable interior slate flagstone floor
  fillRegion(g, A, GRADE - 1, C, B, GRADE - 1, D, pal.flagstone);

  // Front pointed-arch entry stone steps descending to gy = 0
  fillRegion(g, MID - 20, 0, D + 6, MID + 20, 9, D + 11, pal.slatePlinth);
  fillRegion(g, MID - 22, 0, D + 12, MID + 22, 5, D + 17, pal.darkSlate);
  fillRegion(g, MID - 24, 0, D + 6, MID - 20, GRADE + 4, D + 17, pal.slateTrim);
  fillRegion(g, MID + 20, 0, D + 6, MID + 24, GRADE + 4, D + 17, pal.slateTrim);
  // Wrought-iron spike finials on entry cheek walls
  fillRegion(g, MID - 22, GRADE + 5, D + 15, MID - 22, GRADE + 12, D + 15, pal.wroughtIron, MAT_METAL);
  fillRegion(g, MID + 22, GRADE + 5, D + 15, MID + 22, GRADE + 12, D + 15, pal.wroughtIron, MAT_METAL);

  /* ==========================================================================
   * 2. MAIN 2-STORY DARK-GREY SLATE SHELL & 2F FLOOR SLAB
   * ======================================================================== */
  // Four outer masonry walls from GRADE to PLATE
  fillRegion(g, A, GRADE, D - wallT + 1, B, PLATE, D, pal.slateWall);
  fillRegion(g, A, GRADE, C, B, PLATE, C + wallT - 1, pal.slateWall);
  fillRegion(g, A, GRADE, C, A + wallT - 1, PLATE, D, pal.slateWall);
  fillRegion(g, B - wallT + 1, GRADE, C, B, PLATE, D, pal.slateWall);

  // 2F dark timber plank floor slab & heavy ceiling joists
  fillRegion(g, A + wallT, FLOOR2 - 3, C + wallT, B - wallT, FLOOR2 - 1, D - wallT, pal.darkTimber);
  // Exterior projecting stone stringcourse belt at FLOOR2 & eave cornice at PLATE
  fillRegion(g, A - 3, FLOOR2 - 3, C - 3, B + 3, FLOOR2 - 1, C, pal.slateTrim);
  fillRegion(g, A - 3, FLOOR2 - 3, D, B + 3, FLOOR2 - 1, D + 3, pal.slateTrim);
  fillRegion(g, A - 3, FLOOR2 - 3, C - 3, A, FLOOR2 - 1, D + 3, pal.slateTrim);
  fillRegion(g, B, FLOOR2 - 3, C - 3, B + 3, FLOOR2 - 1, D + 3, pal.slateTrim);

  // Main front pointed-arch doorway opening
  clearRegion(g, MID - 13, GRADE, D - 6, MID + 13, GRADE + 37, D + 6);
  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  const stoneHex = pal.slateTrim(MID, 28, D);
  const trimHex = pal.darkSlate(MID, 12, D);
  const jointHex = pal.slatePlinth(MID, 32, D);
  const keyHex = pal.purpleSlate(MID, 54, D);

  // Pointed gothic stone arch ring over main front portal
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 26,
    radius: 13,
    thickness: 4,
    depth: 5,
    stone: stoneHex,
    joint: jointHex,
    key: keyHex,
  });
  // Projecting stone entrance gable canopy with iron finial
  for (let dy = 0; dy <= 10; dy += 1) {
    const hw = Math.max(1, 18 - Math.floor(dy * 1.6));
    fillRegion(g, MID - hw, GRADE + 41 + dy, D + 1, MID + hw, GRADE + 41 + dy, D + 6, pal.purpleSlate);
  }
  fillRegion(g, MID, GRADE + 52, D + 4, MID, GRADE + 58, D + 4, pal.wroughtIron, MAT_METAL);

  /* ==========================================================================
   * 3. STEPPED MASONRY BUTTRESSES, 2F IRON BALCONY, WEST TURRET & HOLLOW CHIMNEY
   * ======================================================================== */
  // Four-facade stepped slate buttresses grounded 100% to gy = 0
  for (const fx of [A, A + 34, B - 34, B]) {
    steppedPier(frontStamp, { center: fx, base: 0, spring: PLATE - 2, half: 3, stone: stoneHex, trim: trimHex });
  }
  for (const rx of [A, A + 32, MID, B - 32, B]) {
    steppedPier(rearStamp, { center: rx, base: 0, spring: PLATE - 2, half: 3, stone: stoneHex, trim: trimHex });
  }
  for (const lz of [C, MID_Z - 14, MID_Z + 18, D]) {
    steppedPier(leftStamp, { center: lz, base: 0, spring: PLATE - 2, half: 3, stone: stoneHex, trim: trimHex });
  }
  for (const rz of [C, C + 30, D - 30, D]) {
    steppedPier(rightStamp, { center: rz, base: 0, spring: PLATE - 2, half: 3, stone: stoneHex, trim: trimHex });
  }

  // 2F Cantilevered Wrought-Iron Balcony on Front Facade (MID - 24 .. MID + 24, z = D + 1 .. D + 11)
  fillRegion(g, MID - 24, FLOOR2 - 3, D + 1, MID + 24, FLOOR2 - 1, D + 11, pal.slateTrim);
  // Stepped stone corbels supporting the 2F balcony slab
  for (const bx of [MID - 21, MID - 11, MID + 11, MID + 21]) {
    fillRegion(g, bx - 2, FLOOR2 - 6, D + 1, bx + 2, FLOOR2 - 4, D + 9, pal.darkSlate);
    fillRegion(g, bx - 1, FLOOR2 - 10, D + 1, bx + 1, FLOOR2 - 7, D + 6, pal.darkSlate);
    fillRegion(g, bx - 1, FLOOR2 - 13, D + 1, bx + 1, FLOOR2 - 11, D + 3, pal.darkSlate);
  }
  // Spiked wrought-iron balcony railing
  fillRegion(g, MID - 24, FLOOR2 + 12, D + 10, MID + 24, FLOOR2 + 13, D + 11, pal.wroughtIron, MAT_METAL);
  fillRegion(g, MID - 24, FLOOR2 + 12, D + 1, MID - 23, FLOOR2 + 13, D + 11, pal.wroughtIron, MAT_METAL);
  fillRegion(g, MID + 23, FLOOR2 + 12, D + 1, MID + 24, FLOOR2 + 13, D + 11, pal.wroughtIron, MAT_METAL);
  for (let rx = MID - 23; rx <= MID + 23; rx += 4) {
    fillRegion(g, rx, FLOOR2, D + 10, rx, FLOOR2 + 15, D + 10, pal.wroughtIron, MAT_METAL);
  }
  for (let rz = D + 2; rz <= D + 9; rz += 4) {
    fillRegion(g, MID - 23, FLOOR2, rz, MID - 23, FLOOR2 + 14, rz, pal.wroughtIron, MAT_METAL);
    fillRegion(g, MID + 23, FLOOR2, rz, MID + 23, FLOOR2 + 14, rz, pal.wroughtIron, MAT_METAL);
  }

  // North-West Corner Ventilation Turret / Oriel Tower (x = A - 10 .. A + 14, z = C + 2 .. C + 28)
  const turX0 = A - 10;
  const turX1 = A + 12;
  const turZ0 = C + 2;
  const turZ1 = C + 26;
  const turCX = Math.floor((turX0 + turX1) * 0.5);
  const turCZ = Math.floor((turZ0 + turZ1) * 0.5);
  // Grounded stone turret shaft up to y = PLATE + 24
  fillRegion(g, turX0, 0, turZ0, turX1, GRADE - 1, turZ1, pal.darkSlate);
  fillRegion(g, turX0, GRADE, turZ0, turX1, PLATE + 24, turZ1, pal.slateWall);
  // Hollow turret interior & upper ventilation louver openings
  clearRegion(g, turX0 + 3, FLOOR2, turZ0 + 3, turX1 - 3, PLATE + 20, turZ1 - 3);
  clearRegion(g, turX0 - 1, PLATE + 8, turCZ - 4, turX0 + 4, PLATE + 18, turCZ + 4);
  clearRegion(g, turCX - 4, PLATE + 8, turZ0 - 1, turCX + 4, PLATE + 18, turZ0 + 4);
  // Turret iron louver bars
  for (let ly = PLATE + 10; ly <= PLATE + 16; ly += 3) {
    fillRegion(g, turX0, ly, turCZ - 4, turX0, ly, turCZ + 4, pal.wroughtIron, MAT_METAL);
    fillRegion(g, turCX - 4, ly, turZ0, turCX + 4, ly, turZ0, pal.wroughtIron, MAT_METAL);
  }
  // Steep purple-slate pyramidal turret spirelet & iron weather-spike
  for (let s = 0; s <= 26; s += 1) {
    const r = Math.max(1, Math.round(14 * (1 - s / 27)));
    fillRegion(g, turCX - r, PLATE + 25 + s, turCZ - r, turCX + r, PLATE + 25 + s, turCZ + r, pal.purpleSlate);
  }
  fillRegion(g, turCX, PLATE + 52, turCZ, turCX, PLATE + 62, turCZ, pal.wroughtIron, MAT_METAL);

  // East-Gable Stone Chimney Breast with CLEAN EMPTY HEARTH & HOLLOW OPEN FLUE (x = B - 2 .. B + 12)
  const chZ0 = MID_Z - 9;
  const chZ1 = MID_Z + 9;
  // Solid grounded chimney footing & stepped shoulders
  fillRegion(g, B - 2, 0, chZ0 - 1, B + 12, GRADE + 20, chZ1 + 1, pal.slatePlinth);
  fillRegion(g, B - 1, GRADE + 21, chZ0, B + 10, FLOOR2 + 12, chZ1, pal.slateWall);
  fillRegion(g, B, FLOOR2 + 13, chZ0 + 2, B + 9, PLATE + 62, chZ1 - 2, pal.slateWall);
  // Chimney stone crown & iron banding
  fillRegion(g, B - 1, PLATE + 63, chZ0 + 1, B + 10, PLATE + 66, chZ1 - 1, pal.slateTrim);
  fillRegion(g, B - 1, FLOOR2 + 24, chZ0 + 1, B + 10, FLOOR2 + 26, chZ1 - 1, pal.wroughtIron, MAT_METAL);
  // Carve CLEAN EMPTY 1F hearth inside East wall + continuous HOLLOW FLUE open to top!
  clearRegion(g, B - 5, GRADE, MID_Z - 5, B + 5, GRADE + 16, MID_Z + 5);
  clearRegion(g, B + 2, GRADE + 16, MID_Z - 2, B + 6, PLATE + 68, MID_Z + 2);
  // Carved slate mantelpiece inside 1F living hall
  fillRegion(g, B - 6, GRADE + 17, MID_Z - 7, B - 3, GRADE + 19, MID_Z + 7, pal.slateTrim);
  // Open-sided wrought-iron rain hood over top of hollow chimney flue (4 corner posts + cap)
  for (const [hx, hz] of [
    [B + 1, MID_Z - 3],
    [B + 7, MID_Z - 3],
    [B + 1, MID_Z + 3],
    [B + 7, MID_Z + 3],
  ]) {
    fillRegion(g, hx, PLATE + 67, hz, hx, PLATE + 72, hz, pal.wroughtIron, MAT_METAL);
  }
  fillRegion(g, B, PLATE + 73, MID_Z - 4, B + 8, PLATE + 74, MID_Z + 4, pal.wroughtIron, MAT_METAL);

  /* ==========================================================================
   * 4. POINTED-ARCH THROUGH-WALL GLAZED WINDOWS (22 REAL glassPanes)
   * ======================================================================== */
  const y1Win = GRADE + 16;
  const y2Win = FLOOR2 + 12;

  // Front facade (z = D): 1F 2 windows + 2F 3 windows (balcony center + 2 flanking) = 5
  for (const wx of [A + 18, B - 18]) {
    carvePointedWindowZ(g, { zWall: D, wx, wy: y1Win, dirZ: 1, halfW: 7, height: 22, pal, glassSpecs, isFar });
    carvePointedWindowZ(g, { zWall: D, wx, wy: y2Win, dirZ: 1, halfW: 7, height: 22, pal, glassSpecs, isFar });
  }
  carvePointedWindowZ(g, { zWall: D, wx: MID, wy: y2Win - 4, dirZ: 1, halfW: 9, height: 26, pal, glassSpecs, isFar, herbBox: false });

  // Rear facade (z = C): 1F 3 windows + 2F 3 windows = 6
  for (const wx of [A + 48, MID, B - 16]) {
    carvePointedWindowZ(g, { zWall: C, wx, wy: y1Win, dirZ: -1, halfW: 7, height: 22, pal, glassSpecs, isFar });
  }
  for (const wx of [A + 48, MID, B - 16]) {
    carvePointedWindowZ(g, { zWall: C, wx, wy: y2Win, dirZ: -1, halfW: 7, height: 22, pal, glassSpecs, isFar });
  }

  // Left facade (x = A): 1F 2 windows + 2F 2 windows (south of corner turret) = 4
  for (const wz of [MID_Z + 2, D - 18]) {
    carvePointedWindowX(g, { xWall: A, wy: y1Win, wz, dirX: -1, halfD: 7, height: 22, pal, glassSpecs, isFar });
    carvePointedWindowX(g, { xWall: A, wy: y2Win, wz, dirX: -1, halfD: 7, height: 22, pal, glassSpecs, isFar });
  }

  // Right facade (x = B): 1F 2 windows + 2F 2 windows (flanking the stone chimney) = 4
  for (const wz of [C + 16, D - 16]) {
    carvePointedWindowX(g, { xWall: B, wy: y1Win, wz, dirX: 1, halfD: 7, height: 22, pal, glassSpecs, isFar });
    carvePointedWindowX(g, { xWall: B, wy: y2Win, wz, dirX: 1, halfD: 7, height: 22, pal, glassSpecs, isFar });
  }

  /* ==========================================================================
   * 5. WALKABLE 2-STORY INTERIOR: STAIRCASE, BOOKSHELF & 2F READING DESK
   * ======================================================================== */
  const stairX = A + 8; // x = 34..49 (width = 16 cells = 1.0m)
  const stairW = 16;
  const stairTreads = 16;
  const stairRise = 3;
  const stairRun = 4;
  const stairStartZ = D - 18; // 112 -> runs north to 48
  const stairEndZ = stairStartZ - stairTreads * stairRun; // 48

  if (!isFar) {
    // Open stairwell in 2F timber floor slab
    clearRegion(g, stairX, FLOOR2 - 3, stairEndZ + 1, stairX + stairW - 1, FLOOR2 + 2, stairStartZ + 1);
    fillRegion(g, stairX, GRADE, stairEndZ - 1, stairX + stairW - 1, FLOOR2 - 1, stairEndZ + 1, pal.darkTimber);
    for (let i = 0; i < stairTreads; i += 1) {
      const ty = GRADE - 1 + (i + 1) * stairRise;
      const tz = stairStartZ - i * stairRun;
      const botY = i === 0 ? GRADE : Math.max(GRADE, ty - stairRise - 2);
      fillRegion(g, stairX, botY, tz - stairRun, stairX + stairW - 1, ty, tz, pal.warmTimber);
      fillRegion(g, stairX, botY, tz - stairRun, stairX + 1, ty + 3, tz, pal.darkTimber);
      fillRegion(g, stairX + stairW - 2, botY, tz - stairRun, stairX + stairW - 1, ty + 3, tz, pal.darkTimber);
    }
    // 2F stairwell handrail
    fillRegion(g, stairX + stairW, FLOOR2, stairEndZ, stairX + stairW + 1, FLOOR2 + 12, stairStartZ + 1, pal.darkTimber);

    // 1F dark-oak apothecary bookshelf along Rear wall (clear of doorway & stairs)
    fillRegion(g, MID - 14, GRADE, C + 5, MID + 22, GRADE + 30, C + 11, pal.darkTimber);
    for (const sy of [GRADE + 7, GRADE + 15, GRADE + 23]) {
      fillRegion(g, MID - 12, sy, C + 6, MID + 20, sy + 4, C + 10, pal.tomeSpine);
    }

    // 2F attic study desk & window bench near front balcony
    fillRegion(g, MID + 14, FLOOR2, D - 18, MID + 34, FLOOR2 + 11, D - 8, pal.darkTimber);
    fillRegion(g, MID + 13, FLOOR2 + 12, D - 19, MID + 35, FLOOR2 + 13, D - 7, pal.warmTimber);
  }

  /* ==========================================================================
   * 6. STEEP PURPLE-GREY FISH-SCALE SLATE GABLE ROOF, DORMERS & IRON RIDGE SPIKES
   * ======================================================================== */
  const overX = 9;
  const overZ = 10;
  const roofRise = 48;

  function roofY(z) {
    const dist = Math.abs(z - MID_Z);
    const halfSpan = (D - C) * 0.5 + overZ;
    const t = Math.max(0, 1 - dist / halfSpan);
    return PLATE + 2 + Math.round(roofRise * t);
  }

  for (let z = C - overZ; z <= D + overZ; z += 1) {
    const h = roofY(z);
    const low = Math.min(h - 2, roofY(z - 1), roofY(z + 1));
    const isEave = z === C - overZ || z === D + overZ;
    for (let x = A - overX; x <= B + overX; x += 1) {
      const isGableTrim = x <= A - overX + 1 || x >= B + overX - 1;
      for (let y = low; y <= h; y += 1) {
        if (isGableTrim || isEave) {
          g.set(x, y, z, pal.slateTrim(x, y, z));
        } else {
          g.set(x, y, z, pal.purpleSlate(x, y, z));
        }
      }
    }
  }

  // Fill Left & Right gable stone triangles up to roof ridge
  for (let z = C; z <= D; z += 1) {
    const h = roofY(z) - 1;
    fillRegion(g, A, PLATE + 1, z, A + wallT - 1, h, z, pal.slateWall);
    fillRegion(g, B - wallT + 1, PLATE + 1, z, B, h, z, pal.slateWall);
  }

  // Wrought-iron ridge cresting & gothic spikes along entire roof ridge
  const ridgeTop = roofY(MID_Z);
  fillRegion(g, A - overX, ridgeTop + 1, MID_Z - 1, B + overX, ridgeTop + 2, MID_Z + 1, pal.wroughtIron, MAT_METAL);
  for (let rx = A - 4; rx <= B + 4; rx += 10) {
    fillRegion(g, rx, ridgeTop + 3, MID_Z, rx, ridgeTop + 8, MID_Z, pal.wroughtIron, MAT_METAL);
    fillRegion(g, rx - 1, ridgeTop + 5, MID_Z, rx + 1, ridgeTop + 5, MID_Z, pal.wroughtIron, MAT_METAL);
  }

  // 3 Pointed-Gable Roof Dormers (2 front + 1 rear -> +3 glassPanes, total = 22 glassPanes)
  const dormers = [
    { wx: MID - 28, zFace: D - 10, dirZ: 1 },
    { wx: MID + 28, zFace: D - 10, dirZ: 1 },
    { wx: MID, zFace: C + 10, dirZ: -1 },
  ];
  for (const dm of dormers) {
    const zBack = dm.zFace - dm.dirZ * 18;
    const z0 = Math.min(dm.zFace, zBack);
    const z1 = Math.max(dm.zFace, zBack);
    const dy0 = PLATE + 14;
    const dy1 = PLATE + 30;
    fillRegion(g, dm.wx - 8, dy0, z0, dm.wx + 8, dy1, z1, pal.slateWall);
    clearRegion(g, dm.wx - 5, dy0 + 3, z0 - 1, dm.wx + 5, dy1 - 2, z1 + 1);
    for (let s = 0; s <= 9; s += 1) {
      const hw = Math.max(1, 10 - s);
      fillRegion(g, dm.wx - hw, dy1 + s, z0 - 2, dm.wx + hw, dy1 + s, z1 + 2, pal.purpleSlate);
    }
    fillRegion(g, dm.wx, dy1 + 10, dm.zFace, dm.wx, dy1 + 14, dm.zFace, pal.wroughtIron, MAT_METAL);
    glassSpecs.push({
      cellX: dm.wx + 0.5,
      cellY: dy0 + 9.5,
      cellZ: dm.zFace - dm.dirZ * 1.5,
      wCells: 9,
      hCells: 11,
      rot: [0, 0, 0],
      tint: 0xd9d2ec,
    });
  }

  // Wrought-iron spectral wall sconces across all 4 facades (`emissive_lamp`)
  placeSpectralSconce(g, MID - 18, GRADE + 26, D + 3, pal);
  placeSpectralSconce(g, MID + 18, GRADE + 26, D + 3, pal);
  placeSpectralSconce(g, MID - 24, FLOOR2 + 18, D + 11, pal);
  placeSpectralSconce(g, MID + 24, FLOOR2 + 18, D + 11, pal);
  placeSpectralSconce(g, MID, GRADE + 28, C - 4, pal);
  placeSpectralSconce(g, A - 4, GRADE + 28, MID_Z + 18, pal);
  placeSpectralSconce(g, B + 4, GRADE + 28, D - 30, pal);

  // Guarantee main entrance doorway & threshold stay 100% clear
  fillRegion(g, MID - 13, 0, D - 5, MID + 13, GRADE - 1, D + 8, pal.flagstone);
  clearRegion(g, MID - 13, GRADE, D - 6, MID + 13, GRADE + 37, D + 12);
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
        x0: mapper.toX(A + 4),
        x1: mapper.toX(B - 4),
        z0: mapper.toZ(C + 4),
        z1: mapper.toZ(D - 4),
      }),
      Object.freeze({
        story: 1,
        y: STORY1_M,
        x0: mapper.toX(A + 4),
        x1: mapper.toX(B - 4),
        z0: mapper.toZ(C + 4),
        z1: mapper.toZ(D - 4),
      }),
    ]),
    entryPortal: Object.freeze({
      x: mapper.toX(MID),
      y: 0,
      z: mapper.toZ(D),
      width: +(26 * VS).toFixed(4),
      height: +(38 * VS).toFixed(4),
    }),
  });
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const isFar = (ctx.lodLevel ?? 0) >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS, materialKeys: ['ashlar'] });

  const pal = {
    darkSlate: makeBandStone(0x3a3742, 0x2e2b36),
    slatePlinth: makeBandStone(0x4e4b59, 0x413e4b),
    slateWall: makeBandStone(0x666472, 0x565463),
    slateTrim: makeBandStone(0x807e8e, 0x6f6d7d),
    flagstone: makeBandStone(0x565462, 0x484654),
    purpleSlate: makeBandFishScaleSlate(0x4f3d63, 0x654c7d),
    darkTimber: makeBandTimber(0x3d2c28),
    warmTimber: makeBandTimber(0x62463a),
    tomeSpine: makeBandTimber(0x7c3448),
    wormwood: makeBandTimber(0x6da688),
    wroughtIron: makeBandTimber(0x2b2d34),
    spectralLamp: () => 0xb4e8ff,
  };
  const semMatByFn = new Map([
    [pal.darkSlate, 'stone'],
    [pal.slatePlinth, 'stone'],
    [pal.slateWall, 'ashlar'],
    [pal.slateTrim, 'ashlar'],
    [pal.flagstone, 'ashlar'],
    [pal.purpleSlate, 'tile'],
    [pal.darkTimber, 'timber'],
    [pal.warmTimber, 'timber'],
    [pal.tomeSpine, 'fabric'],
    [pal.wormwood, 'foliage'],
    [pal.wroughtIron, 'iron'],
    [pal.spectralLamp, 'emissive_rune'],
  ]);
  const resolveSemMat = (c, m) => (m !== undefined && m !== null && m !== 1) ? m : (semMatByFn.get(c) || 'ashlar');
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  g.set = (x, y, z, c, m) => origSet(x, y, z, c, resolveSemMat(c, m));
  g.box = (x0, y0, z0, x1, y1, z1, c, m) => origBox(x0, y0, z0, x1, y1, z1, c, resolveSemMat(c, m));

  const glassSpecs = [];
  buildDemonSlateCottage(g, pal, glassSpecs, isFar);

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

  // 12 Deep-Purple Silver-Trimmed Hanging Banners & Window Valances (`clothParts`)
  const clothRaw = [
    // Front facade banners flanking portal & balcony (4)
    { gx: A + 34, gy: PLATE - 10, gz: D + 6, size: [0.68, 1.85], tint: 0x4c285e, phase: 0.2 },
    { gx: B - 34, gy: PLATE - 10, gz: D + 6, size: [0.68, 1.85], tint: 0x4c285e, phase: 1.1 },
    { gx: MID - 16, gy: FLOOR2 - 2, gz: D + 12, size: [0.58, 1.45], tint: 0x6a3c7c, phase: 0.6 },
    { gx: MID + 16, gy: FLOOR2 - 2, gz: D + 12, size: [0.58, 1.45], tint: 0x6a3c7c, phase: 1.7 },
    // Rear facade hanging banners & window valances (4)
    { gx: A + 32, gy: PLATE - 10, gz: C - 6, size: [0.68, 1.75], tint: 0x4c285e, phase: 0.4 },
    { gx: B - 32, gy: PLATE - 10, gz: C - 6, size: [0.68, 1.75], tint: 0x4c285e, phase: 1.5 },
    { gx: A + 48, gy: FLOOR2 + 34, gz: C - 4, size: [0.70, 0.45], tint: 0x7b4c8f, phase: 0.9 },
    { gx: B - 16, gy: FLOOR2 + 34, gz: C - 4, size: [0.70, 0.45], tint: 0x7b4c8f, phase: 2.0 },
    // Left facade turret & side banners (2)
    { gx: A - 11, gy: PLATE - 6, gz: C + 14, size: [0.65, 1.75], tint: 0x4c285e, rot: [0, 1.570796, 0], phase: 0.7 },
    { gx: A - 6, gy: PLATE - 10, gz: D - 18, size: [0.65, 1.65], tint: 0x6a3c7c, rot: [0, 1.570796, 0], phase: 1.9 },
    // Right facade banners flanking stone chimney (2)
    { gx: B + 6, gy: PLATE - 10, gz: C + 16, size: [0.65, 1.65], tint: 0x6a3c7c, rot: [0, 1.570796, 0], phase: 0.5 },
    { gx: B + 6, gy: PLATE - 10, gz: D - 16, size: [0.65, 1.65], tint: 0x4c285e, rot: [0, 1.570796, 0], phase: 2.3 },
  ];

  const clothParts = Object.freeze(
    clothRaw.map((cp) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(cp.gx), mapper.toY(cp.gy), mapper.toZ(cp.gz)]),
        ...(cp.rot ? { rotation: Object.freeze([...cp.rot]) } : {}),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: 'top',
        amplitude: 0.13,
        phase: cp.phase,
      })
    )
  );

  const shellSpec = buildShellSpec(mapper);
  const extra = {
    facadePlan,
    interiorMeta: Object.freeze({ ...interiorMeta, shellSpec }),
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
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
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.875},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":3.975},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.875},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.0106,"y":0,"z":0.1312},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0106,"y":0,"z":-0.6187},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0106,"y":0,"z":0.1312},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0106,"y":0,"z":-0.0425},"yaw":3.1416},"contactLocal":{"position":{"x":1.0106,"y":0,"z":-0.7425},"yaw":3.1416},"exitLocal":{"position":{"x":1.0106,"y":0,"z":-0.0425},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,3.975]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.0106,0,-0.6187],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0106,0,-0.7425],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.425,12.3625,9.05],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.0482,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.7556,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.0482,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.7556,"z":0,"hx":1.9019,"hz":3.135,"floorY":0,"ceiling":3.1},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.9419,"z":0,"hx":1.7156,"hz":3.135,"floorY":0,"ceiling":3.1},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-1.7556,"z":0,"hx":1.9019,"hz":3.135,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":1.9419,"z":0,"hx":1.7156,"hz":3.135,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.8047,0,0],[1.0841,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-0.8047,3.25,0],[1.0841,3.25,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.7556,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.9419,0,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-1.7556,3.25,0]},{"id":"target_f1_solar_room","kind":"room","at":[1.9419,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.0482,"z":0,"hx":1.6093,"hz":3.135,"floorY":0,"ceiling":3.1},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.6493,"z":0,"hx":2.0082,"hz":3.135,"floorY":0,"ceiling":3.1},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-2.0482,"z":0,"hx":1.6093,"hz":3.135,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":1.6493,"z":0,"hx":2.0082,"hz":3.135,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.2435,0,0],[0.6452,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-1.2435,3.25,0],[0.6452,3.25,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.0482,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.6493,0,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-2.0482,3.25,0]},{"id":"target_f1_solar_room","kind":"room","at":[1.6493,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
