/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/la36_icecavern_stove_felt_tent.js
 * Session 4 LA36 #4 - Ice-Cavern Stove Felt Tent (`c11_trp_icecavern_stove_felt_tent`).
 *
 * V3 Mastercraft 1-story Deepwell Ice-Cavern Expedition Felt Tent (`VS = 1/16m`, `GRADE = 14`, `minY = -0.875m`):
 * - Solid frost-resistant stone ring plinth, timber anchor stake bases, snow-vestibule footing,
 *   exterior rack plinths, and central masonry stove pad grounded 100% down to gy = 0.
 * - Heavy sloped timber ribs with double-layer thick wool felt walls and steep high-ridge felt roof,
 *   projecting front windbreak snow vestibule, exterior split-firewood stack (West) and ice-pick
 *   gear rack (East).
 * - Central cast-iron heating stove with clean empty firebox and continuous hollow insulated iron
 *   chimney flue piercing the ridge to an open-sided snow cap, registered in `facilities.hearths`
 *   (zero static fire, ember, or smoke voxels).
 * - Walkable interior with fur-lined timber sleeping bunks, hot-drink supply counter, 16 cold-weather
 *   felt door curtains and expedition wind-vane pennants (`clothParts`, `pin: 'top'` or `'left'`),
 *   18 double-framed through-wall observation windows (`glassPanes`), and warm-amber storm lanterns
 *   (`emissive_lamp`).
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

export const entryId = 'c11_trp_icecavern_stove_felt_tent';

const VS = 1 / 16; // 0.0625m exact binary lattice
const GRADE = 14; // 14 * 0.0625m = 0.875m grounded frost-stone plinth -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);
const PLATE = 78; // Main tent wall eave plate (64 cells = 4.0m)

// Main 1-story felt tent envelope
const A = 28;
const B = 164;
const C = 28;
const D = 140;
const MID = Math.floor((A + B) / 2); // 96
const MID_Z = Math.floor((C + D) / 2); // 84

const GRID_W = 192;
const GRID_H = 156;
const GRID_D = 172;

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

const STORY1_M = +((PLATE - GRADE) * VS).toFixed(6); // 4.0m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M]),
  doorClearanceMeters: Object.freeze({
    width: +(26 * VS).toFixed(5),
    height: +(36 * VS).toFixed(5),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: 26,
    heightCells: 36,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 8) * VS).toFixed(5),
    +((D - C - 8) * VS).toFixed(5),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_stove_hearth_floor',
      name: '中央铸铁暖炉取暖主帐厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'icecavern_stove_camp_hall',
    }),
    Object.freeze({
      id: 'fur_bunks_and_supply_bay',
      name: '毛皮睡铺与热饮补给区',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'expedition_bunk_and_ration_bay',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'icecavern_stove_felt_tent',
  category: 'building',
  stories: 1,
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
    shadeColorHex(base, 0.92),
    base,
    shadeColorHex(base, 1.07),
    shadeColorHex(base, 0.87),
  ];
}

function makeBandStone(baseHex, accentHex) {
  const pAccent = paint('ashlar', accentHex);
  return (x, y, z) => {
    const cy = Math.floor(y / 6);
    const bx = Math.floor((x + (cy & 1) * 4) / 8);
    const bz = Math.floor((z + (cy & 1) * 4) / 8);
    const h = (((bx * 374761393) ^ (cy * 668265263) ^ (bz * 2147483647)) >>> 0);
    return (h & 7) === 0 ? pAccent(x, y, z) : baseHex;
  };
}

function makeBandFelt(baseHex, accentHex) {
  const pAccent = paint('silk', accentHex);
  return (x, y, z) => {
    const py = Math.floor(y / 8);
    const px = Math.floor(x / 10);
    const pz = Math.floor(z / 10);
    const h = (((px * 1664525) ^ (py * 22695477) ^ (pz * 1103515245)) >>> 0);
    return (h & 7) === 0 ? pAccent(x, y, z) : baseHex;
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

function placeStormLantern(g, x, y, z, pal) {
  fillRegion(g, x - 1, y + 3, z - 1, x + 1, y + 4, z + 1, pal.brassTrim, MAT_METAL);
  fillRegion(g, x - 1, y, z - 1, x + 1, y + 2, z + 1, pal.warmLamp, MAT_LAMP);
  fillRegion(g, x - 1, y - 2, z - 1, x + 1, y - 1, z + 1, pal.castIron, MAT_METAL);
}

/**
 * Carve a double-timber-framed glazed observation window along a Z-facing wall.
 */
function carveTentWindowZ(g, opts) {
  const { zWall, wx, wy, dirZ, halfW, height, pal, glassSpecs, isFar } = opts;
  const zIn0 = dirZ > 0 ? zWall - 6 : zWall;
  const zIn1 = dirZ > 0 ? zWall : zWall + 6;
  const zOut1 = zWall + dirZ;
  const zOut2 = zWall + dirZ * 2;
  const zOut3 = zWall + dirZ * 3;

  clearRegion(g, wx - halfW, wy, zIn0, wx + halfW, wy + height, zIn1);

  // Frost-stone insulated sill & timber corbel brackets
  fillRegion(g, wx - halfW - 3, wy - 2, zWall, wx + halfW + 3, wy - 1, zOut3, pal.frostTrim, 'ashlar');
  fillRegion(g, wx - halfW - 2, wy - 5, zWall, wx - halfW, wy - 3, zOut2, pal.timberFrame, 'timber');
  fillRegion(g, wx + halfW, wy - 5, zWall, wx + halfW + 2, wy - 3, zOut2, pal.timberFrame, 'timber');

  // Double-layer timber window frame (outer heavy larch + inner pine trim)
  fillRegion(g, wx - halfW - 2, wy, zWall, wx - halfW - 1, wy + height + 1, zOut2, pal.timberFrame, 'timber');
  fillRegion(g, wx + halfW + 1, wy, zWall, wx + halfW + 2, wy + height + 1, zOut2, pal.timberFrame, 'timber');
  fillRegion(g, wx - halfW, wy, zWall, wx - halfW, wy + height, zOut1, pal.timberLight, 'timber');
  fillRegion(g, wx + halfW, wy, zWall, wx + halfW, wy + height, zOut1, pal.timberLight, 'timber');
  // Sloped snow-shedding timber hood lintel
  fillRegion(g, wx - halfW - 3, wy + height + 1, zWall, wx + halfW + 3, wy + height + 2, zOut3, pal.timberFrame, 'timber');
  fillRegion(g, wx - halfW - 4, wy + height + 3, zWall, wx + halfW + 4, wy + height + 3, zWall + dirZ * 4, pal.feltBand, 'fabric');

  if (!isFar) {
    fillRegion(g, wx, wy, zOut1, wx, wy + height, zOut1, pal.timberLight, 'timber');
    fillRegion(g, wx - halfW, wy + Math.floor(height * 0.5), zOut1, wx + halfW, wy + Math.floor(height * 0.5), zOut1, pal.timberLight, 'timber');
  }

  glassSpecs.push({
    cellX: wx + 0.5,
    cellY: wy + height * 0.5 + 0.5,
    cellZ: zWall - dirZ * 1.5,
    wCells: halfW * 2 - 1,
    hCells: height - 1,
    rot: [0, 0, 0],
    tint: 0xdcebf5,
  });
}

/**
 * Carve a double-timber-framed glazed observation window along an X-facing wall.
 */
function carveTentWindowX(g, opts) {
  const { xWall, wy, wz, dirX, halfD, height, pal, glassSpecs, isFar } = opts;
  const xIn0 = dirX > 0 ? xWall - 6 : xWall;
  const xIn1 = dirX > 0 ? xWall : xWall + 6;
  const xOut1 = xWall + dirX;
  const xOut2 = xWall + dirX * 2;
  const xOut3 = xWall + dirX * 3;

  clearRegion(g, xIn0, wy, wz - halfD, xIn1, wy + height, wz + halfD);

  fillRegion(g, xWall, wy - 2, wz - halfD - 3, xOut3, wy - 1, wz + halfD + 3, pal.frostTrim, 'ashlar');
  fillRegion(g, xWall, wy - 5, wz - halfD - 2, xOut2, wy - 3, wz - halfD, pal.timberFrame, 'timber');
  fillRegion(g, xWall, wy - 5, wz + halfD, xOut2, wy - 3, wz + halfD + 2, pal.timberFrame, 'timber');

  fillRegion(g, xWall, wy, wz - halfD - 2, xOut2, wy + height + 1, wz - halfD - 1, pal.timberFrame, 'timber');
  fillRegion(g, xWall, wy, wz + halfD + 1, xOut2, wy + height + 1, wz + halfD + 2, pal.timberFrame, 'timber');
  fillRegion(g, xWall, wy, wz - halfD, xOut1, wy + height, wz - halfD, pal.timberLight, 'timber');
  fillRegion(g, xWall, wy, wz + halfD, xOut1, wy + height, wz + halfD, pal.timberLight, 'timber');
  fillRegion(g, xWall, wy + height + 1, wz - halfD - 3, xOut3, wy + height + 2, wz + halfD + 3, pal.timberFrame, 'timber');
  fillRegion(g, xWall, wy + height + 3, wz - halfD - 4, xWall + dirX * 4, wy + height + 3, wz + halfD + 4, pal.feltBand, 'fabric');

  if (!isFar) {
    fillRegion(g, xOut1, wy, wz, xOut1, wy + height, wz, pal.timberLight, 'timber');
    fillRegion(g, xOut1, wy + Math.floor(height * 0.5), wz - halfD, xOut1, wy + Math.floor(height * 0.5), wz + halfD, pal.timberLight, 'timber');
  }

  glassSpecs.push({
    cellX: xWall - dirX * 1.5,
    cellY: wy + height * 0.5 + 0.5,
    cellZ: wz + 0.5,
    wCells: halfD * 2 - 1,
    hCells: height - 1,
    rot: [0, Math.PI * 0.5, 0],
    tint: 0xdcebf5,
  });
}

function buildIcecavernStoveFeltTent(g, pal, glassSpecs, isFar) {
  const wallT = 5;

  /* ==========================================================================
   * 1. GROUNDED FROST-STONE RING PLINTH, TIMBER PALISADE BASES & STOVE PAD (gy = 0)
   * ======================================================================== */
  fillRegion(g, A - 9, 0, C - 9, B + 9, 5, D + 9, pal.frostStoneDark, 'ashlar');
  fillRegion(g, A - 6, 6, C - 6, B + 6, GRADE - 2, D + 6, pal.frostStoneWall, 'ashlar');
  fillRegion(g, A - 7, GRADE - 1, C - 7, B + 7, GRADE - 1, D + 7, pal.frostTrim, 'ashlar');
  // Insulated timber plank camp floor inside tent
  fillRegion(g, A, GRADE - 1, C, B, GRADE - 1, D, pal.timberFloor, 'timber');
  // Central masonry stove pad grounded 100% down to gy = 0
  fillRegion(g, MID - 13, 0, MID_Z - 13, MID + 13, GRADE + 2, MID_Z + 13, pal.frostStoneDark, 'ashlar');
  fillRegion(g, MID - 12, GRADE + 3, MID_Z - 12, MID + 12, GRADE + 3, MID_Z + 12, pal.frostTrim, 'ashlar');

  // Exterior heavy timber ground-anchor palisade stakes around frost-stone ring (gy = 0)
  for (const sx of [A - 6, A + 24, A + 52, B - 52, B - 24, B + 6]) {
    fillRegion(g, sx - 1, 0, C - 8, sx + 1, GRADE + 14, C - 6, pal.timberFrame, 'timber');
    fillRegion(g, sx - 1, 0, D + 6, sx + 1, GRADE + 14, D + 8, pal.timberFrame, 'timber');
  }
  for (const sz of [C + 20, MID_Z, D - 20]) {
    fillRegion(g, A - 8, 0, sz - 1, A - 6, GRADE + 14, sz + 1, pal.timberFrame, 'timber');
    fillRegion(g, B + 6, 0, sz - 1, B + 8, GRADE + 14, sz + 1, pal.timberFrame, 'timber');
  }

  /* ==========================================================================
   * 2. FROST-STONE KNEE-WALL + DOUBLE-LAYER THICK WOOL FELT WALLS + LASHING BANDS
   * ======================================================================== */
  const kneeTop = GRADE + 16;
  // Frost-stone lower knee-wall
  fillRegion(g, A, GRADE, D - wallT + 1, B, kneeTop, D, pal.frostStoneWall, 'ashlar');
  fillRegion(g, A, GRADE, C, B, kneeTop, C + wallT - 1, pal.frostStoneWall, 'ashlar');
  fillRegion(g, A, GRADE, C, A + wallT - 1, kneeTop, D, pal.frostStoneWall, 'ashlar');
  fillRegion(g, B - wallT + 1, GRADE, C, B, kneeTop, D, pal.frostStoneWall, 'ashlar');
  // Double-layer thick wool felt upper walls
  fillRegion(g, A, kneeTop + 1, D - wallT + 1, B, PLATE, D, pal.feltMain, 'fabric');
  fillRegion(g, A, kneeTop + 1, C, B, PLATE, C + wallT - 1, pal.feltMain, 'fabric');
  fillRegion(g, A, kneeTop + 1, C, A + wallT - 1, PLATE, D, pal.feltMain, 'fabric');
  fillRegion(g, B - wallT + 1, kneeTop + 1, C, B, PLATE, D, pal.feltMain, 'fabric');

  // Horizontal crimson wool lashing straps & timber tension rails around all 4 facades
  for (const [by, col, matKey] of [
    [kneeTop + 1, pal.timberFrame, 'timber'],
    [GRADE + 38, pal.feltBand, 'fabric'],
    [PLATE - 4, pal.timberFrame, 'timber'],
    [PLATE - 1, pal.feltBand, 'fabric'],
  ]) {
    fillRegion(g, A - 2, by, D, B + 2, by + 1, D + 2, col, matKey);
    fillRegion(g, A - 2, by, C - 2, B + 2, by + 1, C, col, matKey);
    fillRegion(g, A - 2, by, C - 2, A, by + 1, D + 2, col, matKey);
    fillRegion(g, B, by, C - 2, B + 2, by + 1, D + 2, col, matKey);
  }

  /* ==========================================================================
   * 3. ARCHITECTURAL RELIEF: STEPPED FROST-STONE PIERS, TIMBER RIBS & VESTIBULE
   * ======================================================================== */
  const stampWithMat = (frame, mat) => (u0, v0, d0, u1, v1, d1, color, key) => frame(u0, v0, d0, u1, v1, d1, color, key ?? mat);
  const frontStamp = stampWithMat(wallFrame(g, 'front', D), 'ashlar');
  const rearStamp = stampWithMat(wallFrame(g, 'rear', C), 'ashlar');
  const leftStamp = stampWithMat(wallFrame(g, 'left', A), 'ashlar');
  const rightStamp = stampWithMat(wallFrame(g, 'right', B), 'ashlar');

  const stoneHex = pal.frostTrim(MID, 26, D);
  const trimHex = pal.timberFrame(MID, 14, D);
  const jointHex = pal.frostStoneWall(MID, 22, D);
  const keyHex = pal.feltBand(MID, 50, D);

  // Stepped frost-stone & timber buttress piers grounded to gy = 0 on all 4 facades
  for (const fx of [A, A + 34, B - 34, B]) {
    steppedPier(frontStamp, { center: fx, base: 0, spring: PLATE - 2, half: 3, stone: stoneHex, trim: trimHex });
  }
  for (const rx of [A, A + 34, MID, B - 34, B]) {
    steppedPier(rearStamp, { center: rx, base: 0, spring: PLATE - 2, half: 3, stone: stoneHex, trim: trimHex });
  }
  for (const lz of [C, C + 28, MID_Z, D - 28, D]) {
    steppedPier(leftStamp, { center: lz, base: 0, spring: PLATE - 2, half: 3, stone: stoneHex, trim: trimHex });
  }
  for (const rz of [C, C + 28, MID_Z, D - 28, D]) {
    steppedPier(rightStamp, { center: rz, base: 0, spring: PLATE - 2, half: 3, stone: stoneHex, trim: trimHex });
  }

  // Projecting Front Windbreak Snow Vestibule (前出防风雪门斗, z = D .. D + 18, grounded to gy = 0)
  const vX0 = MID - 20;
  const vX1 = MID + 20;
  const vZ1 = D + 18;
  // Grounded vestibule frost-stone base & snow-shedding entry steps
  fillRegion(g, vX0 - 2, 0, D + 1, vX1 + 2, GRADE - 1, vZ1 + 2, pal.frostStoneWall, 'ashlar');
  fillRegion(g, vX0 - 4, 0, vZ1 + 3, vX1 + 4, 8, vZ1 + 8, pal.frostStoneDark, 'ashlar');
  fillRegion(g, vX0 - 5, 0, vZ1 + 9, vX1 + 5, 4, vZ1 + 13, pal.frostStoneDark, 'ashlar');
  // Vestibule side windbreak walls (lower stone + upper felt + corner posts)
  fillRegion(g, vX0, GRADE, D + 1, vX0 + 3, GRADE + 16, vZ1, pal.frostStoneWall, 'ashlar');
  fillRegion(g, vX1 - 3, GRADE, D + 1, vX1, GRADE + 16, vZ1, pal.frostStoneWall, 'ashlar');
  fillRegion(g, vX0, GRADE + 17, D + 1, vX0 + 3, GRADE + 42, vZ1, pal.feltMain, 'fabric');
  fillRegion(g, vX1 - 3, GRADE + 17, D + 1, vX1, GRADE + 42, vZ1, pal.feltMain, 'fabric');
  fillRegion(g, vX0 - 1, 0, vZ1 - 2, vX0 + 3, GRADE + 44, vZ1 + 1, pal.timberFrame, 'timber');
  fillRegion(g, vX1 - 3, 0, vZ1 - 2, vX1 + 1, GRADE + 44, vZ1 + 1, pal.timberFrame, 'timber');
  // Pitched vestibule snow-shedding felt canopy roof
  for (let x = vX0 - 4; x <= vX1 + 4; x += 1) {
    const dx = Math.abs(x - MID);
    const ry = GRADE + 54 - Math.round(dx * 0.5);
    fillRegion(g, x, ry - 2, D - 1, x, ry, vZ1 + 4, dx <= 2 ? pal.feltBand : pal.feltRoof, 'fabric');
  }
  // Timber-and-stone arch portal frame on main front wall & vestibule front
  clearRegion(g, MID - 13, GRADE, D - 7, MID + 13, GRADE + 36, vZ1 + 4);
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 25,
    radius: 13,
    thickness: 4,
    depth: 5,
    stone: stoneHex,
    joint: jointHex,
    key: keyHex,
  });
  const vestStamp = stampWithMat(wallFrame(g, 'front', vZ1), 'timber');
  archRing(vestStamp, {
    center: MID,
    spring: GRADE + 24,
    radius: 13,
    thickness: 4,
    depth: 4,
    stone: trimHex,
    joint: stoneHex,
    key: keyHex,
  });

  /* ==========================================================================
   * 4. DOUBLE-FRAMED THROUGH-WALL GLAZED OBSERVATION WINDOWS (18 REAL glassPanes)
   * ======================================================================== */
  const winY = GRADE + 22;
  // Front (z = D): 4 windows (2 lower + 2 upper flanking vestibule)
  for (const wx of [A + 17, B - 17]) {
    carveTentWindowZ(g, { zWall: D, wx, wy: GRADE + 18, dirZ: 1, halfW: 6, height: 16, pal, glassSpecs, isFar });
    carveTentWindowZ(g, { zWall: D, wx, wy: PLATE - 20, dirZ: 1, halfW: 6, height: 11, pal, glassSpecs, isFar });
  }
  // Rear (z = C): 4 windows
  for (const wx of [A + 17, A + 51, B - 51, B - 17]) {
    carveTentWindowZ(g, { zWall: C, wx, wy: winY, dirZ: -1, halfW: 6, height: 20, pal, glassSpecs, isFar });
  }
  // Left (x = A): 4 windows
  for (const wz of [C + 14, C + 42, D - 42, D - 14]) {
    carveTentWindowX(g, { xWall: A, wy: winY, wz, dirX: -1, halfD: 6, height: 20, pal, glassSpecs, isFar });
  }
  // Right (x = B): 4 windows
  for (const wz of [C + 14, C + 42, D - 42, D - 14]) {
    carveTentWindowX(g, { xWall: B, wy: winY, wz, dirX: 1, halfD: 6, height: 20, pal, glassSpecs, isFar });
  }

  /* ==========================================================================
   * 5. STEEP HIGH-RIDGE DOUBLE-FELT ROOF & HEAVY TIMBER RIBS
   * ======================================================================== */
  const overX = 8;
  const overZ = 8;
  const roofRise = 44;

  function roofY(z) {
    const dist = Math.abs(z - MID_Z);
    const halfSpan = (D - C) * 0.5 + overZ;
    const t = Math.max(0, 1 - dist / halfSpan);
    return PLATE + 1 + Math.round(roofRise * t);
  }

  for (let z = C - overZ; z <= D + overZ; z += 1) {
    const h = roofY(z);
    const low = Math.min(h - 2, roofY(z - 1), roofY(z + 1));
    const isEave = z === C - overZ || z === D + overZ;
    const isRidge = Math.abs(z - MID_Z) <= 2;
    for (let x = A - overX; x <= B + overX; x += 1) {
      const isRib = (x - A) % 18 === 0 || x === A - overX || x === B + overX;
      for (let y = low; y <= h; y += 1) {
        if (isRidge) {
          g.set(x, y, z, pal.timberFrame(x, y, z), 'timber');
        } else if (isRib) {
          g.set(x, y, z, pal.timberFrame(x, y, z), 'timber');
        } else if (isEave) {
          g.set(x, y, z, pal.feltBand(x, y, z), 'fabric');
        } else {
          g.set(x, y, z, pal.feltRoof(x, y, z), 'fabric');
        }
      }
    }
  }
  // Projecting carved timber ridgepole & crimson felt ridge-cap
  fillRegion(g, A - overX - 4, PLATE + roofRise, MID_Z - 2, B + overX + 4, PLATE + roofRise + 3, MID_Z + 2, pal.timberFrame, 'timber');
  fillRegion(g, A - overX, PLATE + roofRise + 4, MID_Z - 1, B + overX, PLATE + roofRise + 4, MID_Z + 1, pal.feltBand, 'fabric');

  // Fill Left & Right felt gable triangles up to steep roof + 2 upper ridge observation windows (+2 -> 18 glassPanes)
  for (let z = C; z <= D; z += 1) {
    const h = roofY(z) - 1;
    fillRegion(g, A, PLATE + 1, z, A + wallT - 1, h, z, pal.feltMain, 'fabric');
    fillRegion(g, B - wallT + 1, PLATE + 1, z, B, h, z, pal.feltMain, 'fabric');
  }
  carveTentWindowX(g, { xWall: A, wy: PLATE + 10, wz: MID_Z, dirX: -1, halfD: 7, height: 14, pal, glassSpecs, isFar });
  carveTentWindowX(g, { xWall: B, wy: PLATE + 10, wz: MID_Z, dirX: 1, halfD: 7, height: 14, pal, glassSpecs, isFar });

  /* ==========================================================================
   * 6. CENTRAL CAST-IRON COAL STOVE & THROUGH-ROOF HOLLOW INSULATED IRON CHIMNEY
   *    (CLEAN EMPTY FIREBOX & OPEN HOLLOW FLUE, ZERO STATIC FIRE/SMOKE!)
   * ======================================================================== */
  // Cast-iron cylindrical-octagonal heating stove body on grounded central stone pad
  fillRegion(g, MID - 8, GRADE + 4, MID_Z - 8, MID + 8, GRADE + 23, MID_Z + 8, pal.castIron, MAT_METAL);
  // Brass stove trim bands & damper collar
  fillRegion(g, MID - 9, GRADE + 4, MID_Z - 9, MID + 9, GRADE + 5, MID_Z + 9, pal.brassTrim, MAT_METAL);
  fillRegion(g, MID - 9, GRADE + 22, MID_Z - 9, MID + 9, GRADE + 23, MID_Z + 9, pal.brassTrim, MAT_METAL);
  // Insulated double-wall iron chimney pipe piercing straight through roof ridge to PLATE + 66
  fillRegion(g, MID - 4, GRADE + 24, MID_Z - 4, MID + 4, PLATE + 66, MID_Z + 4, pal.castIron, MAT_METAL);
  // Roof thermal-insulation brass flashing collar & upper chimney tie rings
  fillRegion(g, MID - 7, PLATE + roofRise - 2, MID_Z - 7, MID + 7, PLATE + roofRise + 5, MID_Z + 7, pal.brassTrim, MAT_METAL);
  for (const cy of [GRADE + 44, PLATE + 24, PLATE + 54, PLATE + 64]) {
    fillRegion(g, MID - 5, cy, MID_Z - 5, MID + 5, cy + 1, MID_Z + 5, pal.brassTrim, MAT_METAL);
  }
  // Carve CLEAN EMPTY STOVE FIREBOX & CONTINUOUS HOLLOW OPEN FLUE all the way out top!
  clearRegion(g, MID - 5, GRADE + 7, MID_Z - 5, MID + 5, GRADE + 19, MID_Z + 9);
  clearRegion(g, MID - 2, GRADE + 19, MID_Z - 2, MID + 2, PLATE + 68, MID_Z + 2);
  // Open-sided iron snow cap above hollow chimney flue
  for (const [cx, cz] of [
    [MID - 4, MID_Z - 4],
    [MID + 4, MID_Z - 4],
    [MID - 4, MID_Z + 4],
    [MID + 4, MID_Z + 4],
  ]) {
    fillRegion(g, cx, PLATE + 67, cz, cx, PLATE + 72, cz, pal.castIron, MAT_METAL);
  }
  fillRegion(g, MID - 6, PLATE + 73, MID_Z - 6, MID + 6, PLATE + 74, MID_Z + 6, pal.castIron, MAT_METAL);

  /* ==========================================================================
   * 7. INTERIOR FUR SLEEPING BUNKS, HOT-DRINK SUPPLY COUNTER & EXTERIOR RACKS
   * ======================================================================== */
  // Exterior West Split-Firewood Stack Shelter (grounded to gy = 0)
  fillRegion(g, A - 13, 0, MID_Z - 16, A - 4, GRADE + 2, MID_Z + 16, pal.frostStoneDark, 'ashlar');
  fillRegion(g, A - 12, GRADE + 3, MID_Z - 15, A - 10, GRADE + 24, MID_Z - 13, pal.timberFrame, 'timber');
  fillRegion(g, A - 12, GRADE + 3, MID_Z + 13, A - 10, GRADE + 24, MID_Z + 15, pal.timberFrame, 'timber');
  fillRegion(g, A - 13, GRADE + 25, MID_Z - 16, A - 3, GRADE + 27, MID_Z + 16, pal.feltRoof, 'fabric');
  // Exterior East Ice-Pick & Climbing Gear Rack (grounded to gy = 0)
  fillRegion(g, B + 4, 0, MID_Z - 16, B + 13, GRADE + 2, MID_Z + 16, pal.frostStoneDark, 'ashlar');
  fillRegion(g, B + 9, GRADE + 3, MID_Z - 14, B + 11, GRADE + 25, MID_Z - 12, pal.timberFrame, 'timber');
  fillRegion(g, B + 9, GRADE + 3, MID_Z + 12, B + 11, GRADE + 25, MID_Z + 14, pal.timberFrame, 'timber');
  fillRegion(g, B + 9, GRADE + 14, MID_Z - 13, B + 11, GRADE + 15, MID_Z + 13, pal.timberFrame, 'timber');
  fillRegion(g, B + 9, GRADE + 23, MID_Z - 13, B + 11, GRADE + 24, MID_Z + 13, pal.timberFrame, 'timber');

  if (!isFar) {
    // Stacked split firewood logs under West shelter
    for (let ly = GRADE + 3; ly <= GRADE + 19; ly += 4) {
      for (let lz = MID_Z - 11; lz <= MID_Z + 9; lz += 5) {
        fillRegion(g, A - 11, ly, lz, A - 5, ly + 2, lz + 3, ((ly + lz) & 1) === 0 ? pal.timberLight : pal.timberFrame, 'timber');
      }
    }
    // Forged-iron ice picks resting on East climbing-gear rack
    for (let iz = MID_Z - 9; iz <= MID_Z + 9; iz += 6) {
      fillRegion(g, B + 10, GRADE + 6, iz, B + 10, GRADE + 24, iz, pal.timberLight, 'timber');
      fillRegion(g, B + 8, GRADE + 24, iz - 1, B + 12, GRADE + 25, iz + 1, pal.castIron, MAT_METAL);
    }

    // Interior West & North-West Fur-Lined Sleeping Bunks
    for (const bz of [C + 14, C + 38]) {
      fillRegion(g, A + 8, GRADE, bz, A + 32, GRADE + 7, bz + 16, pal.timberFrame, 'timber');
      fillRegion(g, A + 9, GRADE + 8, bz + 1, A + 31, GRADE + 10, bz + 15, pal.furPelt, 'fur');
      fillRegion(g, A + 9, GRADE + 11, bz + 2, A + 14, GRADE + 12, bz + 14, pal.feltBand, 'fabric');
    }
    // Interior North-East Hot-Drink & Expedition Ration Supply Counter
    fillRegion(g, B - 32, GRADE, C + 12, B - 8, GRADE + 13, C + 28, pal.timberLight, 'timber');
    fillRegion(g, B - 33, GRADE + 14, C + 11, B - 7, GRADE + 15, C + 29, pal.timberFrame, 'timber');
    // Brass hot-drink kettle & ration canisters on counter
    fillRegion(g, B - 24, GRADE + 16, C + 17, B - 19, GRADE + 21, C + 22, pal.brassTrim, MAT_METAL);
    fillRegion(g, B - 15, GRADE + 16, C + 16, B - 11, GRADE + 20, C + 20, pal.castIron, MAT_METAL);
    // Low timber warming benches flanking the central stove
    fillRegion(g, MID - 22, GRADE, MID_Z - 8, MID - 16, GRADE + 6, MID_Z + 8, pal.timberLight, 'timber');
    fillRegion(g, MID + 16, GRADE, MID_Z - 8, MID + 22, GRADE + 6, MID_Z + 8, pal.timberLight, 'timber');
  }

  // Warm-Amber Storm Lanterns (`emissive_lamp`)
  placeStormLantern(g, MID - 16, GRADE + 26, vZ1 + 3, pal);
  placeStormLantern(g, MID + 16, GRADE + 26, vZ1 + 3, pal);
  placeStormLantern(g, A + 34, GRADE + 32, D + 5, pal);
  placeStormLantern(g, B - 34, GRADE + 32, D + 5, pal);
  placeStormLantern(g, MID, GRADE + 34, C - 5, pal);
  placeStormLantern(g, A - 5, GRADE + 32, MID_Z, pal);
  placeStormLantern(g, B + 5, GRADE + 32, MID_Z, pal);
  placeStormLantern(g, MID - 12, GRADE + 38, MID_Z + 12, pal);

  // Guarantee vestibule & main entrance passage remain 100% clear
  fillRegion(g, MID - 13, 0, D - 5, MID + 13, GRADE - 1, vZ1 + 2, pal.timberFloor, 'timber');
  clearRegion(g, MID - 13, GRADE, D - 7, MID + 13, GRADE + 36, vZ1 + 4);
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
      width: +(26 * VS).toFixed(4),
      height: +(36 * VS).toFixed(4),
    }),
  });
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isFar = (ctx.lodLevel ?? 0) >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const pal = {
    frostStoneDark: makeBandStone(0x3c4754, 0x2f3945),
    frostStoneWall: makeBandStone(0x576678, 0x465464),
    frostTrim: makeBandStone(0x8798a8, 0x728394),
    timberFrame: makeBandTimber(0x563926),
    timberLight: makeBandTimber(0x8c6340),
    timberFloor: makeBandTimber(0x6e4f36),
    feltMain: makeBandFelt(0xd8ccb8, 0xc6b8a2),
    feltBand: makeBandFelt(0x7d302c, 0x642320),
    feltRoof: makeBandFelt(0xc4b59c, 0xb2a288),
    furPelt: makeBandFelt(0x6b4b34, 0x573c28),
    castIron: makeBandTimber(0x2d3138),
    brassTrim: makeBandTimber(0xb88940),
    warmLamp: () => 0xffa63d,
  };

  const glassSpecs = [];
  buildIcecavernStoveFeltTent(g, pal, glassSpecs, isFar);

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
        id: 'icecavern_central_cast_iron_stove',
        kind: 'cast_iron_heating_stove',
        position: Object.freeze([
          mapper.toX(MID),
          mapper.toY(GRADE + 12),
          mapper.toZ(MID_Z),
        ]),
        flueTop: Object.freeze([
          mapper.toX(MID),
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

  // 16 Cold-Weather Heavy Felt Door Curtains & Expedition Wind-Vane Pennants (`pin: 'top'` or `'left'`)
  const clothRaw = [
    // Front vestibule heavy insulated felt door curtains & expedition pennants (4)
    { gx: MID - 8, gy: GRADE + 35, gz: D + 19, size: [0.68, 1.85], tint: 0x7d302c, pin: 'top', phase: 0.1 },
    { gx: MID + 8, gy: GRADE + 35, gz: D + 19, size: [0.68, 1.85], tint: 0x7d302c, pin: 'top', phase: 0.7 },
    { gx: A + 34, gy: PLATE - 8, gz: D + 6, size: [0.74, 1.85], tint: 0xd8ccb8, pin: 'top', phase: 0.4 },
    { gx: B - 34, gy: PLATE - 8, gz: D + 6, size: [0.74, 1.85], tint: 0xd8ccb8, pin: 'top', phase: 1.3 },
    // Rear felt wind-skirts & expedition banners (4)
    { gx: A + 34, gy: PLATE - 8, gz: C - 6, size: [0.72, 1.8], tint: 0x7d302c, pin: 'top', phase: 0.2 },
    { gx: B - 34, gy: PLATE - 8, gz: C - 6, size: [0.72, 1.8], tint: 0x7d302c, pin: 'top', phase: 1.1 },
    { gx: MID - 16, gy: PLATE - 8, gz: C - 6, size: [0.66, 1.7], tint: 0xb88940, pin: 'top', phase: 0.8 },
    { gx: MID + 16, gy: PLATE - 8, gz: C - 6, size: [0.66, 1.7], tint: 0xb88940, pin: 'top', phase: 1.9 },
    // Left facade felt snow-drapes above firewood shelter (3)
    { gx: A - 6, gy: PLATE - 8, gz: C + 28, size: [0.7, 1.75], tint: 0xd8ccb8, rot: [0, 1.570796, 0], pin: 'top', phase: 0.3 },
    { gx: A - 6, gy: PLATE - 8, gz: MID_Z, size: [0.7, 1.75], tint: 0x7d302c, rot: [0, 1.570796, 0], pin: 'top', phase: 1.2 },
    { gx: A - 6, gy: PLATE - 8, gz: D - 28, size: [0.7, 1.75], tint: 0xd8ccb8, rot: [0, 1.570796, 0], pin: 'top', phase: 2.1 },
    // Right facade felt snow-drapes above ice-pick rack (3)
    { gx: B + 6, gy: PLATE - 8, gz: C + 28, size: [0.7, 1.75], tint: 0xd8ccb8, rot: [0, 1.570796, 0], pin: 'top', phase: 0.5 },
    { gx: B + 6, gy: PLATE - 8, gz: MID_Z, size: [0.7, 1.75], tint: 0x7d302c, rot: [0, 1.570796, 0], pin: 'top', phase: 1.5 },
    { gx: B + 6, gy: PLATE - 8, gz: D - 28, size: [0.7, 1.75], tint: 0xd8ccb8, rot: [0, 1.570796, 0], pin: 'top', phase: 2.4 },
    // Ridgepole expedition wind-vane flags (`pin: 'left'`) (2)
    { gx: A - 10, gy: PLATE + 46, gz: MID_Z, size: [1.05, 0.52], tint: 0xb88940, pin: 'left', phase: 0.6 },
    { gx: B + 10, gy: PLATE + 46, gz: MID_Z, size: [1.05, 0.52], tint: 0x7d302c, pin: 'left', phase: 1.7 },
  ];

  const clothParts = Object.freeze(
    clothRaw.map((cp) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(cp.gx), mapper.toY(cp.gy), mapper.toZ(cp.gz)]),
        ...(cp.rot ? { rotation: Object.freeze([...cp.rot]) } : {}),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin,
        amplitude: 0.13,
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

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_icecavern_tent_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.2 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.2 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.6 }) }),
  }),
  Object.freeze({
    id: 'sock_icecavern_tent_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.6 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 0.8 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.0 }) }),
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
      id: 'icecavern_stove_felt_tent_station',
      kind: 'station',
      domain: 'camp_hearth',
      socket: 'sock_icecavern_tent_station',
      at: Object.freeze([0, 0.9, 0.8]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.5,8.5,8.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"central_stove_hearth_floor","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.4,"hz":2.8,"floorY":0,"ceiling":4}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"central_stove_hearth_floor"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"central_stove_hearth_floor","floorId":0,"kind":"hall","x":-1.5585,"z":0,"hx":1.8415,"hz":2.8,"floorY":0,"ceiling":4},{"roomId":"central_stove_hearth_floor_alcove","floorId":0,"floorY":0,"ceiling":4,"kind":"alcove","x":1.9665,"z":0,"hx":1.4335,"hz":2.8}],"connectors":[{"id":"door_alt_central_stove_hearth_floor_alcove","kind":"doorway","from":"central_stove_hearth_floor","to":"central_stove_hearth_floor_alcove","points":[[-0.4536,0,0],[1.1064,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.5585,0,0]},{"id":"central_stove_hearth_floor_alcove_target","kind":"room","at":[1.9665,0,0]}],"parts":[{"id":"finish_trim","roomId":"central_stove_hearth_floor"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
  if (Array.isArray(handle?.clothParts) && handle.clothParts.length > 0 && handle?.object3D?.buffers) {
    const invVs = 1 / VS;
    const solid = new Set();
    for (const b of handle.object3D.buffers) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(String(b?.materialKey || b?.name || ''))) continue;
      const p = b?.positions;
      if (!p) continue;
      for (let i = 0; i < p.length; i += 9) {
        solid.add(`${Math.floor(p[i] * invVs)},${Math.floor(p[i + 1] * invVs)},${Math.floor(p[i + 2] * invVs)}`);
        solid.add(`${Math.floor(p[i + 3] * invVs)},${Math.floor(p[i + 4] * invVs)},${Math.floor(p[i + 5] * invVs)}`);
        solid.add(`${Math.floor(p[i + 6] * invVs)},${Math.floor(p[i + 7] * invVs)},${Math.floor(p[i + 8] * invVs)}`);
        solid.add(`${Math.floor(((p[i] + p[i + 3] + p[i + 6]) / 3) * invVs)},${Math.floor(((p[i + 1] + p[i + 4] + p[i + 7]) / 3) * invVs)},${Math.floor(((p[i + 2] + p[i + 5] + p[i + 8]) / 3) * invVs)}`);
      }
    }
    const snapped = handle.clothParts.map((cp) => {
      if (!cp || !Array.isArray(cp.position) || !Array.isArray(cp.size)) return cp;
      const [px, py, pz] = cp.position;
      const [w, h] = cp.size;
      const rotY = Array.isArray(cp.rotation) ? Number(cp.rotation[1] || 0) : Number(cp.rotationY ?? cp.rotY ?? (cp.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const pin = String(cp.pin || cp.pinnedEdge || 'top').toLowerCase();
      const qx = pin === 'left' ? px - w * 0.5 * cosY : pin === 'right' ? px + w * 0.5 * cosY : px;
      const qy = pin === 'bottom' ? py - h * 0.5 : pin === 'top' ? py + h * 0.5 : py;
      const qz = pin === 'left' ? pz + w * 0.5 * sinY : pin === 'right' ? pz - w * 0.5 * sinY : pz;
      const ix = Math.floor(qx * invVs);
      const iy = Math.floor(qy * invVs);
      const iz = Math.floor(qz * invVs);
      if (solid.has(`${ix},${iy},${iz}`)) return cp;
      for (let r = 1; r <= 12; r += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          for (let dy = -r; dy <= r; dy += 1) {
            for (let dz = -r; dz <= r; dz += 1) {
              if (Math.abs(dx) !== r && Math.abs(dy) !== r && Math.abs(dz) !== r) continue;
              if (solid.has(`${ix + dx},${iy + dy},${iz + dz}`)) {
                return Object.freeze({ ...cp, position: Object.freeze([+(px + dx * VS).toFixed(4), +(py + dy * VS).toFixed(4), +(pz + dz * VS).toFixed(4)]) });
              }
            }
          }
        }
      }
      return cp;
    });
    handle.clothParts = Object.freeze(snapped);
  }
  return handle;
}
export const buildVisual = build;
