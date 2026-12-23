/**
 * @file src/content/packs/cultures/morningstar_harvest_tourney/la34_sunwheat_bakery_teahouse.js
 * Session 4 LA34 #5 - Sunwheat Bakery & Teahouse (`c4_ms_prem_sunwheat_bakery_teahouse`).
 *
 * V3 Mastercraft 2-story Morningstar Capital leasable bakery and teahouse (`VS = 1/16m`, `GRADE = 14`, `minY = -0.875m`):
 * - Solid cream-limestone ashlar plinth, stepped corner pilasters, front café terrace & steps, and
 *   East kiln-brick bread oven footing grounded 100% down to gy = 0.
 * - Clean empty 1F stone-and-brick bread oven hearth with continuous hollow chimney flue open all
 *   the way to the top cap, registered in `facilities.hearths` (zero static fire or smoke voxels).
 * - Warm yellow plaster & oak half-timbered 2-story elevation, 1F bakery showcase bays and outdoor
 *   tea-terrace awning, 2F street-facing wooden flower-box balcony, red terracotta tile gable roof
 *   with 3 attic dormers, 14 warm-gold & cream-white awning/banner cloths (`clothParts`, `pin: 'top'`),
 *   23 through-wall shopfront & parlor windows (`glassPanes`), and warm brass café lanterns (`emissive_lamp`).
 * - True 2-story walkable interior: 1F bakery showroom & pastry counters with wooden staircase to
 *   the 2F sunlit tea-parlor loft.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';
// Semantic material surface alignment: docs/architecture_research/semantic_material_table.json
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c4_ms_prem_sunwheat_bakery_teahouse';

const VS = 1 / 16; // 0.0625m exact binary lattice
const GRADE = 14; // 14 * 0.0625m = 0.875m grounded cream-ashlar plinth -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);
const FLOOR2 = 66; // 2F timber floor level (52 cells = 3.25m)
const PLATE = 114; // Main eave cornice plate (48 cells = 3.0m)

// Main 2-story bakery & teahouse footprint
const A = 26;
const B = 166;
const C = 26;
const D = 136;
const MID = Math.floor((A + B) / 2); // 96
const MID_Z = Math.floor((C + D) / 2); // 81

const GRID_W = 192;
const GRID_H = 192;
const GRID_D = 168;

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(6); // 3.25m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(6); // 3.0m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(28 * VS).toFixed(5),
    height: +(38 * VS).toFixed(5),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: 28,
    heightCells: 38,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 8) * VS).toFixed(5),
    +((D - C - 8) * VS).toFixed(5),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'sunwheat_bakery_shopfloor',
      name: '一层麦香面包展柜与石烤炉厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'morningstar_bakery_shop',
    }),
    Object.freeze({
      id: 'streetview_teahouse_parlor',
      name: '二层临街雅座茶厅',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'morningstar_teahouse_parlor',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'sunwheat_bakery_teahouse',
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
    shadeColorHex(base, 0.94),
    base,
    shadeColorHex(base, 1.05),
    shadeColorHex(base, 0.9),
  ];
}

function makeBandStone(baseHex) {
  return paint('ashlar', baseHex);
}

function makeBandTimber(baseHex) {
  return paint('timber', baseHex);
}

function makeBandTileRoof(baseHex) {
  return paint('tile', baseHex);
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

function placeCafeLantern(g, x, y, z, pal) {
  fillRegion(g, x - 1, y + 3, z - 1, x + 1, y + 4, z + 1, pal.brass, MAT_METAL);
  fillRegion(g, x - 1, y, z - 1, x + 1, y + 2, z + 1, pal.lamp, MAT_LAMP);
  fillRegion(g, x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, pal.brass, MAT_METAL);
}

/**
 * Carve a timber-framed bakery/teahouse window along a Z-facing wall with optional flower box.
 */
function carveBakeryWindowZ(g, opts) {
  const { zWall, wx, wy, dirZ, halfW, height, pal, glassSpecs, isFar, flowerBox = true } = opts;
  const zIn0 = dirZ > 0 ? zWall - 5 : zWall;
  const zIn1 = dirZ > 0 ? zWall : zWall + 5;
  const zOut1 = zWall + dirZ;
  const zOut2 = zWall + dirZ * 2;

  clearRegion(g, wx - halfW, wy, zIn0, wx + halfW, wy + height, zIn1);

  // Cream ashlar sill & oak brackets
  fillRegion(g, wx - halfW - 3, wy - 2, zWall, wx + halfW + 3, wy - 1, zWall + dirZ * 3, pal.ashlarTrim);
  fillRegion(g, wx - halfW - 2, wy - 5, zWall, wx - halfW, wy - 3, zWall + dirZ * 2, pal.oakBeam);
  fillRegion(g, wx + halfW, wy - 5, zWall, wx + halfW + 2, wy - 3, zWall + dirZ * 2, pal.oakBeam);

  if (flowerBox && !isFar) {
    fillRegion(g, wx - halfW - 1, wy - 1, zOut1, wx + halfW + 1, wy + 1, zWall + dirZ * 3, pal.oakPlank);
    fillRegion(g, wx - halfW, wy + 2, zOut2, wx + halfW, wy + 3, zWall + dirZ * 3, pal.herbLeaf);
    fillRegion(g, wx - halfW + 2, wy + 3, zOut2, wx - halfW + 3, wy + 3, zWall + dirZ * 3, pal.blossomGold);
    fillRegion(g, wx + halfW - 3, wy + 3, zOut2, wx + halfW - 2, wy + 3, zWall + dirZ * 3, pal.blossomGold);
  }

  // Oak jambs & terracotta rain hood
  fillRegion(g, wx - halfW - 2, wy, zWall, wx - halfW - 1, wy + height + 1, zOut2, pal.oakBeam);
  fillRegion(g, wx + halfW + 1, wy, zWall, wx + halfW + 2, wy + height + 1, zOut2, pal.oakBeam);
  fillRegion(g, wx - halfW - 3, wy + height + 1, zWall, wx + halfW + 3, wy + height + 3, zWall + dirZ * 4, pal.oakBeam);
  fillRegion(g, wx - halfW - 4, wy + height + 4, zWall, wx + halfW + 4, wy + height + 4, zWall + dirZ * 5, pal.terracottaTile);

  if (!isFar) {
    fillRegion(g, wx, wy, zOut1, wx, wy + height, zOut1, pal.oakPlank);
    fillRegion(g, wx - halfW, wy + Math.floor(height * 0.5), zOut1, wx + halfW, wy + Math.floor(height * 0.5), zOut1, pal.oakPlank);
  }

  glassSpecs.push({
    cellX: wx + 0.5,
    cellY: wy + height * 0.5 + 0.5,
    cellZ: zWall - dirZ * 1.5,
    wCells: halfW * 2 - 1,
    hCells: height - 1,
    rot: [0, 0, 0],
    tint: 0xfff4dd,
  });
}

/**
 * Carve a timber-framed bakery/teahouse window along an X-facing wall with optional flower box.
 */
function carveBakeryWindowX(g, opts) {
  const { xWall, wy, wz, dirX, halfD, height, pal, glassSpecs, isFar, flowerBox = true } = opts;
  const xIn0 = dirX > 0 ? xWall - 5 : xWall;
  const xIn1 = dirX > 0 ? xWall : xWall + 5;
  const xOut1 = xWall + dirX;
  const xOut2 = xWall + dirX * 2;

  clearRegion(g, xIn0, wy, wz - halfD, xIn1, wy + height, wz + halfD);

  fillRegion(g, xWall, wy - 2, wz - halfD - 3, xWall + dirX * 3, wy - 1, wz + halfD + 3, pal.ashlarTrim);
  fillRegion(g, xWall, wy - 5, wz - halfD - 2, xWall + dirX * 2, wy - 3, wz - halfD, pal.oakBeam);
  fillRegion(g, xWall, wy - 5, wz + halfD, xWall + dirX * 2, wy - 3, wz + halfD + 2, pal.oakBeam);

  if (flowerBox && !isFar) {
    fillRegion(g, xOut1, wy - 1, wz - halfD - 1, xWall + dirX * 3, wy + 1, wz + halfD + 1, pal.oakPlank);
    fillRegion(g, xOut2, wy + 2, wz - halfD, xWall + dirX * 3, wy + 3, wz + halfD, pal.herbLeaf);
  }

  fillRegion(g, xWall, wy, wz - halfD - 2, xOut2, wy + height + 1, wz - halfD - 1, pal.oakBeam);
  fillRegion(g, xWall, wy, wz + halfD + 1, xOut2, wy + height + 1, wz + halfD + 2, pal.oakBeam);
  fillRegion(g, xWall, wy + height + 1, wz - halfD - 3, xWall + dirX * 4, wy + height + 3, wz + halfD + 3, pal.oakBeam);
  fillRegion(g, xWall, wy + height + 4, wz - halfD - 4, xWall + dirX * 5, wy + height + 4, wz + halfD + 4, pal.terracottaTile);

  if (!isFar) {
    fillRegion(g, xOut1, wy, wz, xOut1, wy + height, wz, pal.oakPlank);
    fillRegion(g, xOut1, wy + Math.floor(height * 0.5), wz - halfD, xOut1, wy + Math.floor(height * 0.5), wz + halfD, pal.oakPlank);
  }

  glassSpecs.push({
    cellX: xWall - dirX * 1.5,
    cellY: wy + height * 0.5 + 0.5,
    cellZ: wz + 0.5,
    wCells: halfD * 2 - 1,
    hCells: height - 1,
    rot: [0, Math.PI * 0.5, 0],
    tint: 0xfff4dd,
  });
}

function buildSunwheatBakeryTeahouse(g, pal, glassSpecs, isFar) {
  const wallT = 4;

  /* ==========================================================================
   * 1. GROUNDED CREAM-ASHLAR PLINTH, OUTDOOR TEA TERRACE & ENTRY STEPS (gy = 0)
   * ======================================================================== */
  fillRegion(g, A - 8, 0, C - 8, B + 8, 5, D + 14, pal.baseStone);
  fillRegion(g, A - 5, 6, C - 5, B + 5, GRADE - 2, D + 13, pal.creamAshlar);
  fillRegion(g, A - 6, GRADE - 1, C - 6, B + 6, GRADE - 1, D + 14, pal.ashlarTrim);
  // Interior 1F warm stone flagstone floor
  fillRegion(g, A, GRADE - 1, C, B, GRADE - 1, D, pal.shopFloor);

  // Broad front steps from café terrace down to street level
  fillRegion(g, MID - 24, 0, D + 15, MID + 24, 9, D + 19, pal.creamAshlar);
  fillRegion(g, MID - 26, 0, D + 20, MID + 26, 5, D + 24, pal.baseStone);
  fillRegion(g, MID - 28, 0, D + 15, MID - 24, GRADE + 3, D + 24, pal.ashlarTrim);
  fillRegion(g, MID + 24, 0, D + 15, MID + 28, GRADE + 3, D + 24, pal.ashlarTrim);

  /* ==========================================================================
   * 2. 1F CREAM-ASHLAR BAKERY SHELL & 2F HALF-TIMBERED WARM-PLASTER TEAHOUSE
   * ======================================================================== */
  // 1F warm ashlar masonry walls (GRADE .. FLOOR2 - 1)
  fillRegion(g, A, GRADE, D - wallT + 1, B, FLOOR2 - 1, D, pal.creamAshlar);
  fillRegion(g, A, GRADE, C, B, FLOOR2 - 1, C + wallT - 1, pal.creamAshlar);
  fillRegion(g, A, GRADE, C, A + wallT - 1, FLOOR2 - 1, D, pal.creamAshlar);
  fillRegion(g, B - wallT + 1, GRADE, C, B, FLOOR2 - 1, D, pal.creamAshlar);

  // 2F honey-oak floor slab & slightly jettied oak cornice belt at FLOOR2
  fillRegion(g, A + wallT, FLOOR2 - 3, C + wallT, B - wallT, FLOOR2 - 1, D - wallT, pal.honeyOak);
  fillRegion(g, A - 3, FLOOR2 - 3, C - 3, B + 3, FLOOR2 - 1, C, pal.oakBeam);
  fillRegion(g, A - 3, FLOOR2 - 3, D, B + 3, FLOOR2 - 1, D + 3, pal.oakBeam);
  fillRegion(g, A - 3, FLOOR2 - 3, C - 3, A, FLOOR2 - 1, D + 3, pal.oakBeam);
  fillRegion(g, B, FLOOR2 - 3, C - 3, B + 3, FLOOR2 - 1, D + 3, pal.oakBeam);

  // 2F warm sunlit yellow plaster walls (FLOOR2 .. PLATE)
  fillRegion(g, A, FLOOR2, D - wallT + 1, B, PLATE, D, pal.warmPlaster);
  fillRegion(g, A, FLOOR2, C, B, PLATE, C + wallT - 1, pal.warmPlaster);
  fillRegion(g, A, FLOOR2, C, A + wallT - 1, PLATE, D, pal.warmPlaster);
  fillRegion(g, B - wallT + 1, FLOOR2, C, B, PLATE, D, pal.warmPlaster);

  // 2F Half-Timbered Oak Beams (horizontal rails & vertical studs on all 4 facades)
  for (const ty of [FLOOR2, FLOOR2 + 24, PLATE - 2]) {
    fillRegion(g, A - 1, ty, D, B + 1, ty + 2, D + 1, pal.oakBeam);
    fillRegion(g, A - 1, ty, C - 1, B + 1, ty + 2, C, pal.oakBeam);
    fillRegion(g, A - 1, ty, C - 1, A, ty + 2, D + 1, pal.oakBeam);
    fillRegion(g, B, ty, C - 1, B + 1, ty + 2, D + 1, pal.oakBeam);
  }

  /* ==========================================================================
   * 3. ARCHITECTURAL RELIEF: STEPPED PILASTERS, ARCHED ENTRY, 2F BALCONY & OVEN
   * ======================================================================== */
  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  const stoneHex = pal.ashlarTrim(MID, 28, D);
  const trimHex = pal.baseStone(MID, 12, D);
  const jointHex = pal.creamAshlar(MID, 32, D);
  const keyHex = pal.blossomGold(MID, 52, D);

  // Stepped corner & bay pilasters on all 4 facades (grounded to gy = 0)
  for (const fx of [A, A + 42, B - 42, B]) {
    steppedPier(frontStamp, { center: fx, base: 0, spring: PLATE - 2, half: 3, stone: stoneHex, trim: trimHex });
  }
  for (const rx of [A, A + 35, MID, B - 35, B]) {
    steppedPier(rearStamp, { center: rx, base: 0, spring: PLATE - 2, half: 3, stone: stoneHex, trim: trimHex });
  }
  for (const lz of [C, C + 36, D - 36, D]) {
    steppedPier(leftStamp, { center: lz, base: 0, spring: PLATE - 2, half: 3, stone: stoneHex, trim: trimHex });
  }
  for (const rz of [C, C + 32, D - 32, D]) {
    steppedPier(rightStamp, { center: rz, base: 0, spring: PLATE - 2, half: 3, stone: stoneHex, trim: trimHex });
  }

  // Front arched bakery main doorway (clear passage MID - 14 .. MID + 14)
  clearRegion(g, MID - 14, GRADE, D - 6, MID + 14, GRADE + 37, D + 6);
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 26,
    radius: 14,
    thickness: 4,
    depth: 5,
    stone: stoneHex,
    joint: jointHex,
    key: keyHex,
  });

  // 1F Front Café Terrace Awning Timber Canopy Rafters (z = D + 1 .. D + 14)
  for (let rx = A + 4; rx <= B - 4; rx += 14) {
    for (let dz = 1; dz <= 14; dz += 1) {
      const ry = FLOOR2 - 5 - Math.floor(dz * 0.42);
      fillRegion(g, rx - 1, ry - 1, D + dz, rx + 1, ry, D + dz, pal.oakBeam);
    }
  }
  // Front awning support timber posts on terrace edge (flanking steps)
  for (const px of [A + 6, MID - 26, MID + 26, B - 6]) {
    fillRegion(g, px - 2, 0, D + 12, px + 2, GRADE + 8, D + 14, pal.ashlarTrim);
    fillRegion(g, px - 1, GRADE + 9, D + 12, px + 1, FLOOR2 - 11, D + 14, pal.oakBeam);
  }
  fillRegion(g, A + 4, FLOOR2 - 12, D + 13, B - 4, FLOOR2 - 10, D + 15, pal.oakBeam);

  // 2F Street-Facing Wooden Flower-Box Balcony (MID - 28 .. MID + 28, z = D + 1 .. D + 11)
  fillRegion(g, MID - 28, FLOOR2 - 2, D + 1, MID + 28, FLOOR2, D + 11, pal.oakPlank);
  for (const bx of [MID - 24, MID - 12, MID + 12, MID + 24]) {
    fillRegion(g, bx - 1, FLOOR2 - 6, D + 1, bx + 1, FLOOR2 - 3, D + 9, pal.oakBeam);
    fillRegion(g, bx - 1, FLOOR2 - 10, D + 1, bx + 1, FLOOR2 - 7, D + 5, pal.oakBeam);
  }
  // Wooden balcony balusters & top rail
  fillRegion(g, MID - 28, FLOOR2 + 12, D + 10, MID + 28, FLOOR2 + 13, D + 11, pal.oakBeam);
  fillRegion(g, MID - 28, FLOOR2 + 12, D + 1, MID - 27, FLOOR2 + 13, D + 11, pal.oakBeam);
  fillRegion(g, MID + 27, FLOOR2 + 12, D + 1, MID + 28, FLOOR2 + 13, D + 11, pal.oakBeam);
  for (let rx = MID - 26; rx <= MID + 26; rx += 4) {
    fillRegion(g, rx, FLOOR2 + 1, D + 10, rx, FLOOR2 + 11, D + 10, pal.oakPlank);
  }
  // Terracotta flower boxes along 2F balcony railing
  if (!isFar) {
    for (const fx of [MID - 18, MID, MID + 18]) {
      fillRegion(g, fx - 5, FLOOR2 + 11, D + 11, fx + 5, FLOOR2 + 13, D + 13, pal.terracottaTile);
      fillRegion(g, fx - 4, FLOOR2 + 14, D + 11, fx + 4, FLOOR2 + 15, D + 13, pal.herbLeaf);
      fillRegion(g, fx - 2, FLOOR2 + 16, D + 12, fx + 2, FLOOR2 + 16, D + 12, pal.blossomGold);
    }
  }

  // East-Wall Stone & Kiln-Brick Bread Oven + Hollow Chimney Flue (ZERO static fire/smoke!)
  const ovZ0 = MID_Z - 10;
  const ovZ1 = MID_Z + 10;
  // Grounded stone oven pedestal down to gy = 0
  fillRegion(g, B - 8, 0, ovZ0 - 1, B + 14, GRADE + 10, ovZ1 + 1, pal.creamAshlar);
  // Domed kiln-brick baking chamber & stepped chimney breast rising to y = 176
  fillRegion(g, B - 8, GRADE + 11, ovZ0, B + 12, GRADE + 26, ovZ1, pal.kilnBrick);
  fillRegion(g, B - 2, GRADE + 27, ovZ0 + 2, B + 10, FLOOR2 + 12, ovZ1 - 2, pal.kilnBrick);
  fillRegion(g, B, FLOOR2 + 13, ovZ0 + 4, B + 9, PLATE + 62, ovZ1 - 4, pal.kilnBrick);
  fillRegion(g, B - 1, PLATE + 63, ovZ0 + 3, B + 10, PLATE + 66, ovZ1 - 3, pal.ashlarTrim);
  // Carve CLEAN EMPTY firewood alcove, CLEAN EMPTY baking hearth, and HOLLOW OPEN FLUE to top!
  clearRegion(g, B - 9, GRADE, MID_Z - 5, B + 2, GRADE + 7, MID_Z + 5);
  clearRegion(g, B - 9, GRADE + 11, MID_Z - 6, B + 5, GRADE + 21, MID_Z + 6);
  clearRegion(g, B + 2, GRADE + 21, MID_Z - 2, B + 6, PLATE + 68, MID_Z + 2);
  // Open-sided brass/copper rain hood over top of hollow chimney flue
  for (const [hx, hz] of [
    [B + 1, MID_Z - 3],
    [B + 7, MID_Z - 3],
    [B + 1, MID_Z + 3],
    [B + 7, MID_Z + 3],
  ]) {
    fillRegion(g, hx, PLATE + 67, hz, hx, PLATE + 72, hz, pal.darkIron, MAT_METAL);
  }
  fillRegion(g, B, PLATE + 73, MID_Z - 4, B + 8, PLATE + 74, MID_Z + 4, pal.brass, MAT_METAL);

  /* ==========================================================================
   * 4. THROUGH-WALL SHOPFRONT & PARLOR GLAZED WINDOWS (23 REAL glassPanes)
   * ======================================================================== */
  const y1Win = GRADE + 14;
  const y2Win = FLOOR2 + 12;

  // Front facade (z = D): 1F 2 large bakery showcase windows + 2F 3 tea-parlor windows = 5
  for (const wx of [A + 21, B - 21]) {
    carveBakeryWindowZ(g, { zWall: D, wx, wy: y1Win, dirZ: 1, halfW: 11, height: 24, pal, glassSpecs, isFar, flowerBox: false });
    carveBakeryWindowZ(g, { zWall: D, wx, wy: y2Win, dirZ: 1, halfW: 8, height: 22, pal, glassSpecs, isFar });
  }
  carveBakeryWindowZ(g, { zWall: D, wx: MID, wy: y2Win - 2, dirZ: 1, halfW: 11, height: 24, pal, glassSpecs, isFar, flowerBox: false });

  // Rear facade (z = C): 1F 3 windows + 2F 3 windows = 6
  for (const wx of [A + 18, A + 53, B - 53, B - 18]) {
    if (wx === A + 53) continue; // keep 3 balanced bays + rear loading stoop
    carveBakeryWindowZ(g, { zWall: C, wx, wy: y1Win + 2, dirZ: -1, halfW: 7, height: 22, pal, glassSpecs, isFar });
  }
  for (const wx of [A + 18, MID, B - 18]) {
    carveBakeryWindowZ(g, { zWall: C, wx, wy: y2Win, dirZ: -1, halfW: 8, height: 22, pal, glassSpecs, isFar });
  }

  // Left facade (x = A): 1F 2 windows + 2F 3 windows = 5
  for (const wz of [C + 18, D - 18]) {
    carveBakeryWindowX(g, { xWall: A, wy: y1Win + 2, wz, dirX: -1, halfD: 8, height: 22, pal, glassSpecs, isFar });
  }
  for (const wz of [C + 18, MID_Z, D - 18]) {
    carveBakeryWindowX(g, { xWall: A, wy: y2Win, wz, dirX: -1, halfD: 7, height: 22, pal, glassSpecs, isFar });
  }

  // Right facade (x = B): 1F 2 windows + 2F 2 windows (flanking brick bread oven chimney) = 4
  for (const wz of [C + 16, D - 16]) {
    carveBakeryWindowX(g, { xWall: B, wy: y1Win + 2, wz, dirX: 1, halfD: 7, height: 22, pal, glassSpecs, isFar });
    carveBakeryWindowX(g, { xWall: B, wy: y2Win, wz, dirX: 1, halfD: 7, height: 22, pal, glassSpecs, isFar });
  }

  /* ==========================================================================
   * 5. WALKABLE 2-STORY INTERIOR: PASTRY COUNTERS, STAIRCASE & 2F TEA TABLES
   * ======================================================================== */
  const stairX = A + 8; // x = 34..49 (width = 16 cells = 1.0m)
  const stairW = 16;
  const stairTreads = 17;
  const stairRise = 3;
  const stairRun = 4;
  const stairStartZ = D - 20; // 116 -> runs north to 48
  const stairEndZ = stairStartZ - stairTreads * stairRun; // 48

  if (!isFar) {
    // Open stairwell in 2F floor slab
    clearRegion(g, stairX, FLOOR2 - 3, stairEndZ + 1, stairX + stairW - 1, FLOOR2 + 2, stairStartZ + 1);
    fillRegion(g, stairX, GRADE, stairEndZ - 1, stairX + stairW - 1, FLOOR2 - 1, stairEndZ + 1, pal.oakBeam);
    for (let i = 0; i < stairTreads; i += 1) {
      const ty = GRADE - 1 + (i + 1) * stairRise;
      const tz = stairStartZ - i * stairRun;
      const botY = i === 0 ? GRADE : Math.max(GRADE, ty - stairRise - 2);
      fillRegion(g, stairX, botY, tz - stairRun, stairX + stairW - 1, ty, tz, pal.honeyOak);
      fillRegion(g, stairX, botY, tz - stairRun, stairX + 1, ty + 3, tz, pal.oakBeam);
      fillRegion(g, stairX + stairW - 2, botY, tz - stairRun, stairX + stairW - 1, ty + 3, tz, pal.oakBeam);
    }
    fillRegion(g, stairX + stairW, FLOOR2, stairEndZ, stairX + stairW + 1, FLOOR2 + 12, stairStartZ + 1, pal.oakBeam);

    // 1F Bakery Pastry Showcase Counters inside Front-Left & Front-Right bay windows
    for (const [cx0, cx1] of [[A + 10, A + 34], [B - 34, B - 10]]) {
      fillRegion(g, cx0, GRADE, D - 18, cx1, GRADE + 14, D - 6, pal.oakPlank);
      fillRegion(g, cx0, GRADE + 15, D - 18, cx1, GRADE + 16, D - 6, pal.ashlarTrim);
      // Golden brioche & sunwheat bread loaves on display
      fillRegion(g, cx0 + 3, GRADE + 17, D - 15, cx0 + 10, GRADE + 19, D - 9, pal.briocheGold);
      fillRegion(g, cx1 - 10, GRADE + 17, D - 15, cx1 - 3, GRADE + 19, D - 9, pal.briocheGold);
    }

    // Outdoor Front Tea Terrace Café Tables & Stools (flanking steps)
    for (const tx of [A + 22, B - 22]) {
      fillRegion(g, tx - 1, GRADE, D + 6, tx + 1, GRADE + 10, D + 8, pal.oakBeam);
      fillRegion(g, tx - 5, GRADE + 11, D + 3, tx + 5, GRADE + 12, D + 11, pal.oakPlank);
      fillRegion(g, tx - 2, GRADE + 13, D + 6, tx + 2, GRADE + 14, D + 8, pal.blossomGold);
      // Twin café stools
      fillRegion(g, tx - 10, GRADE, D + 6, tx - 7, GRADE + 7, D + 9, pal.honeyOak);
      fillRegion(g, tx + 7, GRADE, D + 6, tx + 10, GRADE + 7, D + 9, pal.honeyOak);
    }

    // 2F Street-View Tea-Parlor Round Tables
    for (const tx of [MID - 20, MID + 24]) {
      fillRegion(g, tx - 1, FLOOR2, MID_Z + 8, tx + 1, FLOOR2 + 10, MID_Z + 10, pal.oakBeam);
      fillRegion(g, tx - 6, FLOOR2 + 11, MID_Z + 4, tx + 6, FLOOR2 + 12, MID_Z + 14, pal.oakPlank);
      fillRegion(g, tx - 2, FLOOR2 + 13, MID_Z + 8, tx + 2, FLOOR2 + 14, MID_Z + 10, pal.ashlarTrim);
    }

    // Exterior Rear flour-delivery stone stoop & stacked grain sacks (gy = 0)
    fillRegion(g, A + 42, 0, C - 10, A + 66, GRADE + 5, C - 3, pal.creamAshlar);
    fillRegion(g, A + 45, GRADE + 6, C - 9, A + 53, GRADE + 13, C - 4, pal.flourSack);
    fillRegion(g, A + 55, GRADE + 6, C - 9, A + 63, GRADE + 12, C - 4, pal.flourSack);

    // Exterior Front-Right Golden-Wheat Hanging Signboard on iron bracket
    fillRegion(g, B + 2, FLOOR2 + 4, D + 4, B + 14, FLOOR2 + 5, D + 4, pal.darkIron, MAT_METAL);
    fillRegion(g, B + 4, FLOOR2 - 6, D + 4, B + 12, FLOOR2 + 3, D + 4, pal.oakPlank);
    fillRegion(g, B + 6, FLOOR2 - 4, D + 3, B + 10, FLOOR2 + 1, D + 5, pal.blossomGold);
  }

  /* ==========================================================================
   * 6. RED TERRACOTTA TILE DOUBLE-PITCHED GABLE ROOF & 3 ATTIC DORMERS
   * ======================================================================== */
  const overX = 9;
  const overZ = 10;
  const roofRise = 46;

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
          g.set(x, y, z, pal.oakBeam(x, y, z));
        } else {
          g.set(x, y, z, pal.terracottaTile(x, y, z));
        }
      }
    }
  }

  // Fill Left & Right gable plaster triangles up to roof ridge
  for (let z = C; z <= D; z += 1) {
    const h = roofY(z) - 1;
    fillRegion(g, A, PLATE + 1, z, A + wallT - 1, h, z, pal.warmPlaster);
    fillRegion(g, B - wallT + 1, PLATE + 1, z, B, h, z, pal.warmPlaster);
  }

  // Terracotta ridge cap tiles & brass sun-wheat finials
  const ridgeTop = roofY(MID_Z);
  fillRegion(g, A - overX, ridgeTop + 1, MID_Z - 1, B + overX, ridgeTop + 2, MID_Z + 1, pal.kilnBrick);
  fillRegion(g, A - overX + 1, ridgeTop + 3, MID_Z, A - overX + 1, ridgeTop + 9, MID_Z, pal.brass, MAT_METAL);
  fillRegion(g, B + overX - 1, ridgeTop + 3, MID_Z, B + overX - 1, ridgeTop + 9, MID_Z, pal.brass, MAT_METAL);

  // 3 Attic Gable Dormers (2 front + 1 rear -> +3 glassPanes, total = 23 glassPanes)
  const dormers = [
    { wx: MID - 30, zFace: D - 10, dirZ: 1 },
    { wx: MID + 30, zFace: D - 10, dirZ: 1 },
    { wx: MID, zFace: C + 10, dirZ: -1 },
  ];
  for (const dm of dormers) {
    const zBack = dm.zFace - dm.dirZ * 18;
    const z0 = Math.min(dm.zFace, zBack);
    const z1 = Math.max(dm.zFace, zBack);
    const dy0 = PLATE + 14;
    const dy1 = PLATE + 30;
    fillRegion(g, dm.wx - 8, dy0, z0, dm.wx + 8, dy1, z1, pal.warmPlaster);
    clearRegion(g, dm.wx - 5, dy0 + 3, z0 - 1, dm.wx + 5, dy1 - 2, z1 + 1);
    for (let s = 0; s <= 9; s += 1) {
      const hw = Math.max(1, 10 - s);
      fillRegion(g, dm.wx - hw, dy1 + s, z0 - 2, dm.wx + hw, dy1 + s, z1 + 2, pal.terracottaTile);
    }
    glassSpecs.push({
      cellX: dm.wx + 0.5,
      cellY: dy0 + 9.5,
      cellZ: dm.zFace - dm.dirZ * 1.5,
      wCells: 9,
      hCells: 11,
      rot: [0, 0, 0],
      tint: 0xfff4dd,
    });
  }

  // Warm brass café hanging lanterns across all 4 facades (`emissive_lamp`)
  placeCafeLantern(g, MID - 22, FLOOR2 - 16, D + 12, pal);
  placeCafeLantern(g, MID + 22, FLOOR2 - 16, D + 12, pal);
  placeCafeLantern(g, MID - 26, FLOOR2 + 20, D + 11, pal);
  placeCafeLantern(g, MID + 26, FLOOR2 + 20, D + 11, pal);
  placeCafeLantern(g, MID, GRADE + 28, C - 4, pal);
  placeCafeLantern(g, A - 4, GRADE + 28, MID_Z, pal);
  placeCafeLantern(g, B + 4, GRADE + 28, D - 32, pal);

  // Guarantee front doorway & entry threshold remain 100% unobstructed
  fillRegion(g, MID - 14, 0, D - 5, MID + 14, GRADE - 1, D + 14, pal.shopFloor);
  clearRegion(g, MID - 14, GRADE, D - 6, MID + 14, GRADE + 37, D + 14);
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
      width: +(28 * VS).toFixed(4),
      height: +(38 * VS).toFixed(4),
    }),
  });
}


export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'south_bakery_entrance',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.0 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'bakery_teahouse',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'bakery_counter_station',
      kind: 'station',
      domain: 'bakery_teahouse',
      socket: 'south_bakery_entrance',
      at: Object.freeze([0, 0, 3.4]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.25,10.94,9.07],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"sunwheat_bakery_shopfloor","floorId":0,"floorY":0,"ceiling":3.25,"kind":"morningstar_bakery_shop","x":0,"z":0,"hx":3.8,"hz":2.9}],"connectors":[],"targets":[{"id":"target_bakery_shop","kind":"bakery_counter","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"sunwheat_bakery_shopfloor"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"sunwheat_bakery_shopfloor","floorId":0,"floorY":0,"ceiling":3.25,"kind":"morningstar_bakery_shop","x":-1.7345,"z":0,"hx":2.0655,"hz":2.9},{"roomId":"sunwheat_bakery_shopfloor_alcove","floorId":0,"floorY":0,"ceiling":3.25,"kind":"alcove","x":2.1905,"z":0,"hx":1.6095,"hz":2.9}],"connectors":[{"id":"door_alt_sunwheat_bakery_shopfloor_alcove","kind":"doorway","from":"sunwheat_bakery_shopfloor","to":"sunwheat_bakery_shopfloor_alcove","points":[[-0.4952,0,0],[1.2248,0,0]]}],"targets":[{"id":"target_bakery_shop","kind":"bakery_counter","at":[-1.7345,0,0]},{"id":"sunwheat_bakery_shopfloor_alcove_target","kind":"room","at":[2.1905,0,0]}],"parts":[{"id":"finish_trim","roomId":"sunwheat_bakery_shopfloor"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isFar = (ctx.lodLevel ?? 0) >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const pal = {
    baseStone: makeBandStone(0x8a7e6b, 0x786d5b),
    creamAshlar: makeBandStone(0xdacbb0, 0xcabaa0),
    ashlarTrim: makeBandStone(0xe8dcc4, 0xd8cab0),
    shopFloor: makeBandStone(0xcbbba0, 0xb8a88e),
    warmPlaster: makeBandStone(0xf0d9a4, 0xe4c98e),
    kilnBrick: makeBandStone(0xa64e38, 0x8e3f2c),
    terracottaTile: makeBandTileRoof(0xb84c34, 0xcc6044),
    oakBeam: makeBandTimber(0x5a3b24),
    oakPlank: makeBandTimber(0x7c5434),
    honeyOak: makeBandTimber(0x9a6d44),
    briocheGold: makeBandTimber(0xd89638),
    flourSack: makeBandStone(0xe6dcc4, 0xd6cab0),
    herbLeaf: makeBandTimber(0x4e7c44),
    blossomGold: makeBandTimber(0xe6b438),
    darkIron: makeBandTimber(0x32363c),
    brass: makeBandTimber(0xd2a442),
    lamp: () => 0xffdf8c,
  };

  const glassSpecs = [];
  buildSunwheatBakeryTeahouse(g, pal, glassSpecs, isFar);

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

  const facilities = Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'sunwheat_brick_bread_oven',
        kind: 'brick_bread_oven',
        position: Object.freeze([
          mapper.toX(B - 2),
          mapper.toY(GRADE + 14),
          mapper.toZ(MID_Z),
        ]),
        flueTop: Object.freeze([
          mapper.toX(B + 4),
          mapper.toY(PLATE + 67),
          mapper.toZ(MID_Z),
        ]),
        emptyFirebox: true,
        openFlue: true,
      }),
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

  // 14 Warm-Gold & Cream-White Awning Canopies, Valances & Teahouse Banners (`clothParts`, `pin: 'top'`)
  const clothRaw = [
    // Front 1F café terrace sloped awning panels (6 alternating warm-gold & cream-white)
    { gx: A + 14, gy: FLOOR2 - 8, gz: D + 8, size: [0.70, 1.05], tint: 0xd99e32, rot: [-1.15, 0, 0], phase: 0.1 },
    { gx: A + 38, gy: FLOOR2 - 8, gz: D + 8, size: [0.70, 1.05], tint: 0xf4ead2, rot: [-1.15, 0, 0], phase: 0.5 },
    { gx: MID - 14, gy: FLOOR2 - 8, gz: D + 8, size: [0.70, 1.05], tint: 0xd99e32, rot: [-1.15, 0, 0], phase: 0.9 },
    { gx: MID + 14, gy: FLOOR2 - 8, gz: D + 8, size: [0.70, 1.05], tint: 0xf4ead2, rot: [-1.15, 0, 0], phase: 1.3 },
    { gx: B - 38, gy: FLOOR2 - 8, gz: D + 8, size: [0.70, 1.05], tint: 0xd99e32, rot: [-1.15, 0, 0], phase: 1.7 },
    { gx: B - 14, gy: FLOOR2 - 8, gz: D + 8, size: [0.70, 1.05], tint: 0xf4ead2, rot: [-1.15, 0, 0], phase: 2.1 },
    // Front awning scalloped valances (2)
    { gx: A + 26, gy: FLOOR2 - 13, gz: D + 15, size: [0.70, 0.50], tint: 0xb84c34, phase: 0.3 },
    { gx: B - 26, gy: FLOOR2 - 13, gz: D + 15, size: [0.70, 0.50], tint: 0xb84c34, phase: 1.4 },
    // Front 2F teahouse guild banners (2)
    { gx: A + 42, gy: PLATE - 10, gz: D + 5, size: [0.68, 1.7], tint: 0xd99e32, phase: 0.7 },
    { gx: B - 42, gy: PLATE - 10, gz: D + 5, size: [0.68, 1.7], tint: 0xb84c34, phase: 1.9 },
    // Left facade banners (2)
    { gx: A - 6, gy: PLATE - 10, gz: C + 36, size: [0.66, 1.6], tint: 0xd99e32, rot: [0, 1.570796, 0], phase: 0.4 },
    { gx: A - 6, gy: PLATE - 10, gz: D - 36, size: [0.66, 1.6], tint: 0xf4ead2, rot: [0, 1.570796, 0], phase: 1.6 },
    // Right facade banners flanking brick chimney (2)
    { gx: B + 6, gy: PLATE - 10, gz: C + 32, size: [0.66, 1.6], tint: 0xf4ead2, rot: [0, 1.570796, 0], phase: 0.8 },
    { gx: B + 6, gy: PLATE - 10, gz: D - 32, size: [0.66, 1.6], tint: 0xd99e32, rot: [0, 1.570796, 0], phase: 2.2 },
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
    facilities,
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
  handle.facilities = facilities;
  handle.kineticParts = [];
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  return handle;
}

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
  }
  return handle;
}
export const buildVisual = build;
