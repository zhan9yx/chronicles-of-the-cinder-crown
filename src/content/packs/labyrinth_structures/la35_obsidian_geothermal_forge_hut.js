/**
 * @file src/content/packs/labyrinth_structures/la35_obsidian_geothermal_forge_hut.js
 * Session 4 LA35 #9 - Obsidian Geothermal Forge Hut (`c1_lab_obsidian_geothermal_forge_hut`).
 *
 * V3 Mastercraft 1-story Subterranean Obsidian & Basalt Geothermal Forge (`VS = 1/16m`, `GRADE = 14`, `minY = -0.875m`):
 * - Solid faceted obsidian & basalt ashlar foundation, thermal-insulation piers, front forge steps,
 *   geothermal bronze conduit supports, and forge chimney base grounded 100% down to gy = 0.
 * - Clean empty geothermal forge hearth with continuous hollow iron-banded obsidian chimney flue
 *   open all the way to the top spark hood, registered in `facilities.hearths` (zero static fire,
 *   lava, or smoke voxels).
 * - Dry-carved empty basalt quenching trough inside the smithy beside the heavy anvil, registered
 *   in `spec.waterBasin` (zero static water voxels).
 * - Stepped basalt sloped roof with cast-iron heat-exhaust monitor, exterior geothermal bronze
 *   conduits and weapon cooling rack, static bellows & thermal valve (`kineticParts = []`, registered
 *   in `kineticMetadata`), 14 heavy fire-resistant leather drapes and forge banners (`clothParts`,
 *   `pin: 'top'`), 18 heavy iron-grille through-wall windows (`glassPanes`), and molten-gold forge
 *   lanterns (`emissive_lamp`).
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

export const entryId = 'c1_lab_obsidian_geothermal_forge_hut';

const VS = 1 / 16; // 0.0625m exact binary lattice
const GRADE = 14; // 14 * 0.0625m = 0.875m grounded obsidian foundation -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);
const PLATE = 84; // Main forge eave plate (70 cells = 4.375m)

// Main 1-story obsidian forge hut envelope
const A = 26;
const B = 166;
const C = 26;
const D = 142;
const MID = Math.floor((A + B) / 2); // 96
const MID_Z = Math.floor((C + D) / 2); // 84

const GRID_W = 192;
const GRID_H = 164;
const GRID_D = 168;

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

// Interior dry-carved quenching stone trough (beside heavy anvil, zero static water voxels)
const QUENCH_X0 = MID + 14;
const QUENCH_X1 = MID + 28;
const QUENCH_Z0 = MID_Z + 14;
const QUENCH_Z1 = MID_Z + 24;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = +((PLATE - GRADE) * VS).toFixed(6); // 4.375m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M]),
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
      id: 'geothermal_forge_floor',
      name: '地热锻炉与重型铁砧主锻厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'obsidian_geothermal_smithy',
    }),
    Object.freeze({
      id: 'ingot_and_blade_storage_bay',
      name: '西侧矿锭货架与兵器检视区',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'forge_ingot_storage',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'obsidian_geothermal_forge_hut',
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
    kind: 'forge_quenching_trough',
    dryCarvedCavity: true,
    floorY: +((GRADE + 4 - GRADE) * VS).toFixed(4), // 0.25m above floor
    rimY: +((GRADE + 11 - GRADE) * VS).toFixed(4), // 0.6875m above floor
    widthMeters: +((QUENCH_X1 - QUENCH_X0 - 2) * VS).toFixed(4),
    depthMeters: +((QUENCH_Z1 - QUENCH_Z0 - 2) * VS).toFixed(4),
  }),
});

function makeMicroVariants(baseHex) {
  const base = baseHex & 0xf8f8f8;
  return [
    shadeColorHex(base, 0.92),
    base,
    shadeColorHex(base, 1.07),
    shadeColorHex(base, 0.86),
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
    if ((h & 7) === 0) return accentPaint(x, y, z);
    return basePaint(x, y, z);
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

function placeForgeLantern(g, x, y, z, pal) {
  fillRegion(g, x - 1, y + 3, z - 1, x + 1, y + 4, z + 1, pal.castIron, MAT_METAL);
  fillRegion(g, x - 1, y, z - 1, x + 1, y + 2, z + 1, pal.moltenLamp, MAT_LAMP);
  fillRegion(g, x - 1, y - 2, z - 1, x + 1, y - 1, z + 1, pal.bronzePipe, MAT_METAL);
}

/**
 * Carve a heavy iron-grille glazed forge window along a Z-facing wall.
 */
function carveForgeWindowZ(g, opts) {
  const { zWall, wx, wy, dirZ, halfW, height, pal, glassSpecs, isFar } = opts;
  const zIn0 = dirZ > 0 ? zWall - 6 : zWall;
  const zIn1 = dirZ > 0 ? zWall : zWall + 6;
  const zOut1 = zWall + dirZ;
  const zOut2 = zWall + dirZ * 2;

  clearRegion(g, wx - halfW, wy, zIn0, wx + halfW, wy + height, zIn1);

  // Heavy basalt sill & iron corbels
  fillRegion(g, wx - halfW - 3, wy - 2, zWall, wx + halfW + 3, wy - 1, zWall + dirZ * 3, pal.basaltTrim);
  fillRegion(g, wx - halfW - 2, wy - 5, zWall, wx - halfW, wy - 3, zWall + dirZ * 2, pal.obsidianDark);
  fillRegion(g, wx + halfW, wy - 5, zWall, wx + halfW + 2, wy - 3, zWall + dirZ * 2, pal.obsidianDark);

  // Riveted iron jambs & stepped basalt lintel with bronze drip hood
  fillRegion(g, wx - halfW - 2, wy, zWall, wx - halfW - 1, wy + height + 1, zOut2, pal.castIron, MAT_METAL);
  fillRegion(g, wx + halfW + 1, wy, zWall, wx + halfW + 2, wy + height + 1, zOut2, pal.castIron, MAT_METAL);
  fillRegion(g, wx - halfW - 3, wy + height + 1, zWall, wx + halfW + 3, wy + height + 3, zWall + dirZ * 4, pal.basaltTrim);
  fillRegion(g, wx - halfW - 4, wy + height + 4, zWall, wx + halfW + 4, wy + height + 4, zWall + dirZ * 5, pal.bronzePipe, MAT_METAL);

  if (!isFar) {
    // Heavy forged-iron cross-bars
    fillRegion(g, wx, wy, zOut1, wx, wy + height, zOut1, pal.castIron, MAT_METAL);
    fillRegion(g, wx - halfW, wy + Math.floor(height * 0.5), zOut1, wx + halfW, wy + Math.floor(height * 0.5), zOut1, pal.castIron, MAT_METAL);
  }

  glassSpecs.push({
    cellX: wx + 0.5,
    cellY: wy + height * 0.5 + 0.5,
    cellZ: zWall - dirZ * 1.5,
    wCells: halfW * 2 - 1,
    hCells: height - 1,
    rot: [0, 0, 0],
    tint: 0xf4cfa0,
  });
}

/**
 * Carve a heavy iron-grille glazed forge window along an X-facing wall.
 */
function carveForgeWindowX(g, opts) {
  const { xWall, wy, wz, dirX, halfD, height, pal, glassSpecs, isFar } = opts;
  const xIn0 = dirX > 0 ? xWall - 6 : xWall;
  const xIn1 = dirX > 0 ? xWall : xWall + 6;
  const xOut1 = xWall + dirX;
  const xOut2 = xWall + dirX * 2;

  clearRegion(g, xIn0, wy, wz - halfD, xIn1, wy + height, wz + halfD);

  fillRegion(g, xWall, wy - 2, wz - halfD - 3, xWall + dirX * 3, wy - 1, wz + halfD + 3, pal.basaltTrim);
  fillRegion(g, xWall, wy - 5, wz - halfD - 2, xWall + dirX * 2, wy - 3, wz - halfD, pal.obsidianDark);
  fillRegion(g, xWall, wy - 5, wz + halfD, xWall + dirX * 2, wy - 3, wz + halfD + 2, pal.obsidianDark);

  fillRegion(g, xWall, wy, wz - halfD - 2, xOut2, wy + height + 1, wz - halfD - 1, pal.castIron, MAT_METAL);
  fillRegion(g, xWall, wy, wz + halfD + 1, xOut2, wy + height + 1, wz + halfD + 2, pal.castIron, MAT_METAL);
  fillRegion(g, xWall, wy + height + 1, wz - halfD - 3, xWall + dirX * 4, wy + height + 3, wz + halfD + 3, pal.basaltTrim);
  fillRegion(g, xWall, wy + height + 4, wz - halfD - 4, xWall + dirX * 5, wy + height + 4, wz + halfD + 4, pal.bronzePipe, MAT_METAL);

  if (!isFar) {
    fillRegion(g, xOut1, wy, wz, xOut1, wy + height, wz, pal.castIron, MAT_METAL);
    fillRegion(g, xOut1, wy + Math.floor(height * 0.5), wz - halfD, xOut1, wy + Math.floor(height * 0.5), wz + halfD, pal.castIron, MAT_METAL);
  }

  glassSpecs.push({
    cellX: xWall - dirX * 1.5,
    cellY: wy + height * 0.5 + 0.5,
    cellZ: wz + 0.5,
    wCells: halfD * 2 - 1,
    hCells: height - 1,
    rot: [0, Math.PI * 0.5, 0],
    tint: 0xf4cfa0,
  });
}

function buildObsidianGeothermalForgeHut(g, pal, glassSpecs, isFar) {
  const wallT = 5;

  /* ==========================================================================
   * 1. GROUNDED OBSIDIAN & BASALT FOUNDATION PLATFORM & STEPS (gy = 0 .. GRADE - 1)
   * ======================================================================== */
  fillRegion(g, A - 10, 0, C - 10, B + 10, 5, D + 10, pal.obsidianDark);
  fillRegion(g, A - 6, 6, C - 6, B + 6, GRADE - 2, D + 6, pal.basaltPlinth);
  fillRegion(g, A - 7, GRADE - 1, C - 7, B + 7, GRADE - 1, D + 7, pal.basaltTrim);
  // Interior heavy obsidian-basalt forge floor
  fillRegion(g, A, GRADE - 1, C, B, GRADE - 1, D, pal.forgeFloor);

  // Broad front basalt forge steps down to gy = 0
  fillRegion(g, MID - 24, 0, D + 7, MID + 24, 9, D + 13, pal.basaltPlinth);
  fillRegion(g, MID - 26, 0, D + 14, MID + 26, 5, D + 19, pal.obsidianDark);
  fillRegion(g, MID - 28, 0, D + 7, MID - 24, GRADE + 5, D + 19, pal.basaltTrim);
  fillRegion(g, MID + 24, 0, D + 7, MID + 28, GRADE + 5, D + 19, pal.basaltTrim);
  fillRegion(g, MID - 28, GRADE + 6, D + 14, MID - 24, GRADE + 7, D + 18, pal.bronzePipe, MAT_METAL);
  fillRegion(g, MID + 24, GRADE + 6, D + 14, MID + 28, GRADE + 7, D + 18, pal.bronzePipe, MAT_METAL);

  /* ==========================================================================
   * 2. FACETED OBSIDIAN & BASALT FORGE WALLS + RIVETED IRON COMPRESSION STRAPS
   * ======================================================================== */
  fillRegion(g, A, GRADE, D - wallT + 1, B, PLATE, D, pal.obsidianWall);
  fillRegion(g, A, GRADE, C, B, PLATE, C + wallT - 1, pal.obsidianWall);
  fillRegion(g, A, GRADE, C, A + wallT - 1, PLATE, D, pal.obsidianWall);
  fillRegion(g, B - wallT + 1, GRADE, C, B, PLATE, D, pal.obsidianWall);

  // Horizontal forged-iron heat-expansion bands wrapping all 4 walls
  for (const by of [GRADE + 16, GRADE + 42, PLATE - 5]) {
    const col = by === PLATE - 5 ? pal.bronzePipe : pal.castIron;
    fillRegion(g, A - 2, by, D, B + 2, by + 2, D + 2, col, MAT_METAL);
    fillRegion(g, A - 2, by, C - 2, B + 2, by + 2, C, col, MAT_METAL);
    fillRegion(g, A - 2, by, C - 2, A, by + 2, D + 2, col, MAT_METAL);
    fillRegion(g, B, by, C - 2, B + 2, by + 2, D + 2, col, MAT_METAL);
  }

  /* ==========================================================================
   * 3. ARCHITECTURAL RELIEF: STEPPED BASALT BUTTRESSES, FORGE ARCH & CHIMNEY
   * ======================================================================== */
  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  const stoneHex = pal.basaltTrim(MID, 30, D);
  const trimHex = pal.obsidianDark(MID, 12, D);
  const jointHex = pal.basaltPlinth(MID, 28, D);
  const keyHex = pal.bronzePipe(MID, 54, D);

  // Stepped basalt buttresses grounded to gy = 0 on all 4 facades
  for (const fx of [A, A + 35, B - 35, B]) {
    steppedPier(frontStamp, { center: fx, base: 0, spring: PLATE - 2, half: 3, stone: stoneHex, trim: trimHex });
  }
  for (const rx of [A, A + 35, MID, B - 35, B]) {
    steppedPier(rearStamp, { center: rx, base: 0, spring: PLATE - 2, half: 3, stone: stoneHex, trim: trimHex });
  }
  for (const lz of [C, C + 30, MID_Z, D - 30, D]) {
    steppedPier(leftStamp, { center: lz, base: 0, spring: PLATE - 2, half: 3, stone: stoneHex, trim: trimHex });
  }
  for (const rz of [C, C + 28, D - 28, D]) {
    steppedPier(rightStamp, { center: rz, base: 0, spring: PLATE - 2, half: 3, stone: stoneHex, trim: trimHex });
  }

  // Front Heavy Forged-Arch Entrance (clear passage MID - 14 .. MID + 14)
  clearRegion(g, MID - 14, GRADE, D - 7, MID + 14, GRADE + 38, D + 7);
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 26,
    radius: 14,
    thickness: 5,
    depth: 5,
    stone: stoneHex,
    joint: jointHex,
    key: keyHex,
  });

  // East-Wall Geothermal Obsidian Forge Hearth & HOLLOW IRON-BANDED CHIMNEY (ZERO static fire/lava/smoke!)
  const chZ0 = MID_Z - 11;
  const chZ1 = MID_Z + 11;
  // Grounded obsidian chimney footing & stepped shoulders down to gy = 0
  fillRegion(g, B - 10, 0, chZ0 - 1, B + 14, GRADE + 10, chZ1 + 1, pal.obsidianDark);
  fillRegion(g, B - 10, GRADE + 11, chZ0, B + 12, GRADE + 30, chZ1, pal.basaltPlinth);
  fillRegion(g, B - 2, GRADE + 31, chZ0 + 2, B + 11, PLATE + 12, chZ1 - 2, pal.obsidianWall);
  fillRegion(g, B, PLATE + 13, chZ0 + 4, B + 10, PLATE + 70, chZ1 - 4, pal.obsidianWall);
  // Forged-iron compression hoops around tall obsidian chimney
  for (const hy of [GRADE + 32, PLATE + 14, PLATE + 34, PLATE + 54, PLATE + 68]) {
    fillRegion(g, B - 1, hy, chZ0 + 3, B + 11, hy + 2, chZ1 - 3, pal.castIron, MAT_METAL);
  }
  // Carve CLEAN EMPTY forge firebox & continuous HOLLOW OPEN FLUE all the way to y = 156!
  clearRegion(g, B - 11, GRADE + 11, MID_Z - 6, B + 5, GRADE + 25, MID_Z + 6);
  clearRegion(g, B + 2, GRADE + 25, MID_Z - 3, B + 7, PLATE + 72, MID_Z + 3);
  // Open-sided cast-iron spark arrestor hood over chimney top
  for (const [hx, hz] of [
    [B + 1, MID_Z - 4],
    [B + 8, MID_Z - 4],
    [B + 1, MID_Z + 4],
    [B + 8, MID_Z + 4],
  ]) {
    fillRegion(g, hx, PLATE + 71, hz, hx, PLATE + 76, hz, pal.castIron, MAT_METAL);
  }
  fillRegion(g, B, PLATE + 77, MID_Z - 5, B + 9, PLATE + 78, MID_Z + 5, pal.castIron, MAT_METAL);

  // Exterior Rear & Left Geothermal Bronze Conduit Pipes + Static Valve Wheels (grounded piers)
  for (const px of [A + 20, MID, B - 20]) {
    fillRegion(g, px - 2, 0, C - 10, px + 2, GRADE + 12, C - 4, pal.basaltPlinth);
  }
  fillRegion(g, A + 18, GRADE + 10, C - 9, B - 18, GRADE + 14, C - 5, pal.bronzePipe, MAT_METAL);
  // Vertical geothermal intake riser rising from ground into rear manifold
  fillRegion(g, MID - 3, 0, C - 10, MID + 3, GRADE + 22, C - 4, pal.bronzePipe, MAT_METAL);
  fillRegion(g, MID - 5, GRADE + 18, C - 11, MID + 5, GRADE + 20, C - 11, pal.castIron, MAT_METAL);

  /* ==========================================================================
   * 4. HEAVY IRON-GRILLE THROUGH-WALL GLAZED WINDOWS (18 REAL glassPanes)
   * ======================================================================== */
  const winY = GRADE + 24;
  // Front (z = D): 4 windows (2 lower + 2 upper clerestory)
  for (const wx of [A + 18, B - 18]) {
    carveForgeWindowZ(g, { zWall: D, wx, wy: GRADE + 18, dirZ: 1, halfW: 7, height: 18, pal, glassSpecs, isFar });
    carveForgeWindowZ(g, { zWall: D, wx, wy: PLATE - 24, dirZ: 1, halfW: 7, height: 13, pal, glassSpecs, isFar });
  }
  // Rear (z = C): 4 windows
  for (const wx of [A + 18, A + 53, B - 53, B - 18]) {
    carveForgeWindowZ(g, { zWall: C, wx, wy: winY, dirZ: -1, halfW: 7, height: 22, pal, glassSpecs, isFar });
  }
  // Left (x = A): 4 windows
  for (const wz of [C + 15, C + 45, D - 45, D - 15]) {
    carveForgeWindowX(g, { xWall: A, wy: winY, wz, dirX: -1, halfD: 7, height: 22, pal, glassSpecs, isFar });
  }
  // Right (x = B): 4 windows (2 lower + 2 upper flanking the obsidian chimney)
  for (const wz of [C + 14, D - 14]) {
    carveForgeWindowX(g, { xWall: B, wy: GRADE + 18, wz, dirX: 1, halfD: 7, height: 18, pal, glassSpecs, isFar });
    carveForgeWindowX(g, { xWall: B, wy: PLATE - 24, wz, dirX: 1, halfD: 7, height: 13, pal, glassSpecs, isFar });
  }

  /* ==========================================================================
   * 5. INTERIOR HEAVY ANVIL, DRY QUENCHING TROUGH, INGOT RACKS & EXTERIOR RACK
   * ======================================================================== */
  // Dry-carved empty basalt quenching trough inside forge (ZERO static water voxels!)
  fillRegion(g, QUENCH_X0, GRADE, QUENCH_Z0, QUENCH_X1, GRADE + 11, QUENCH_Z1, pal.basaltPlinth);
  clearRegion(g, QUENCH_X0 + 2, GRADE + 4, QUENCH_Z0 + 2, QUENCH_X1 - 2, GRADE + 12, QUENCH_Z1 - 2);
  fillRegion(g, QUENCH_X0, GRADE + 11, QUENCH_Z0, QUENCH_X1, GRADE + 11, QUENCH_Z0 + 1, pal.basaltTrim);
  fillRegion(g, QUENCH_X0, GRADE + 11, QUENCH_Z1 - 1, QUENCH_X1, GRADE + 11, QUENCH_Z1, pal.basaltTrim);

  if (!isFar) {
    // Heavy Forged-Iron Anvil on Basalt Stump in center-east forge work zone
    const ax = MID + 22;
    const az = MID_Z - 4;
    fillRegion(g, ax - 5, GRADE, az - 4, ax + 5, GRADE + 8, az + 4, pal.basaltPlinth);
    fillRegion(g, ax - 4, GRADE + 9, az - 3, ax + 4, GRADE + 11, az + 3, pal.castIron, MAT_METAL);
    fillRegion(g, ax - 7, GRADE + 12, az - 3, ax + 7, GRADE + 15, az + 3, pal.castIron, MAT_METAL);
    fillRegion(g, ax - 10, GRADE + 13, az - 1, ax - 8, GRADE + 15, az + 1, pal.castIron, MAT_METAL);

    // Static Forge Bellows assembly south of hearth
    fillRegion(g, B - 16, GRADE, MID_Z - 24, B - 8, GRADE + 12, MID_Z - 14, pal.darkWood);
    fillRegion(g, B - 15, GRADE + 5, MID_Z - 23, B - 9, GRADE + 10, MID_Z - 15, pal.leatherCurtain);
    fillRegion(g, B - 12, GRADE + 10, MID_Z - 14, B - 10, GRADE + 12, MID_Z - 10, pal.bronzePipe, MAT_METAL);

    // Interior West Ingot & Tool Storage Shelves
    fillRegion(g, A + 8, GRADE, C + 14, A + 18, GRADE + 28, D - 18, pal.darkWood);
    for (const sy of [GRADE + 8, GRADE + 17, GRADE + 26]) {
      fillRegion(g, A + 9, sy, C + 16, A + 17, sy + 3, C + 34, pal.bronzePipe, MAT_METAL);
      fillRegion(g, A + 9, sy, D - 36, A + 17, sy + 3, D - 20, pal.castIron, MAT_METAL);
    }

    // Exterior West Weapon Cooling Rack on grounded basalt plinth (gy = 0)
    fillRegion(g, A - 12, 0, MID_Z - 18, A - 4, GRADE + 4, MID_Z + 18, pal.basaltPlinth);
    fillRegion(g, A - 9, GRADE + 5, MID_Z - 14, A - 7, GRADE + 24, MID_Z - 12, pal.castIron, MAT_METAL);
    fillRegion(g, A - 9, GRADE + 5, MID_Z + 12, A - 7, GRADE + 24, MID_Z + 14, pal.castIron, MAT_METAL);
    fillRegion(g, A - 9, GRADE + 14, MID_Z - 13, A - 7, GRADE + 15, MID_Z + 13, pal.castIron, MAT_METAL);
    fillRegion(g, A - 9, GRADE + 22, MID_Z - 13, A - 7, GRADE + 23, MID_Z + 13, pal.castIron, MAT_METAL);
    // Forged blades resting vertically on cooling rack
    for (let bz = MID_Z - 8; bz <= MID_Z + 8; bz += 8) {
      fillRegion(g, A - 8, GRADE + 8, bz, A - 8, GRADE + 26, bz + 1, pal.steelBlade, MAT_METAL);
    }
  }

  /* ==========================================================================
   * 6. STEPPED BASALT SLOPED GABLE ROOF & CAST-IRON HEAT-EXHAUST MONITOR
   * ======================================================================== */
  const overX = 8;
  const overZ = 8;
  const roofRise = 36;

  function roofY(z) {
    const dist = Math.abs(z - MID_Z);
    const halfSpan = (D - C) * 0.5 + overZ;
    const t = Math.max(0, 1 - dist / halfSpan);
    // Stepped basalt terrace roof tiers
    const stepped = Math.floor(t * 9) / 9;
    return PLATE + 2 + Math.round(roofRise * stepped);
  }

  for (let z = C - overZ; z <= D + overZ; z += 1) {
    const h = roofY(z);
    const low = Math.min(h - 2, roofY(z - 1), roofY(z + 1));
    const isEave = z === C - overZ || z === D + overZ;
    for (let x = A - overX; x <= B + overX; x += 1) {
      const isRib = (x - A) % 24 === 0 || x === A - overX || x === B + overX;
      for (let y = low; y <= h; y += 1) {
        if (isRib) {
          g.set(x, y, z, pal.castIron(x, y, z), MAT_METAL);
        } else if (isEave) {
          g.set(x, y, z, pal.basaltTrim(x, y, z));
        } else {
          g.set(x, y, z, pal.basaltRoof(x, y, z));
        }
      }
    }
  }

  // Fill Left & Right basalt gable triangles up to stepped roof
  for (let z = C; z <= D; z += 1) {
    const h = roofY(z) - 1;
    fillRegion(g, A, PLATE + 1, z, A + wallT - 1, h, z, pal.obsidianWall);
    fillRegion(g, B - wallT + 1, PLATE + 1, z, B, h, z, pal.obsidianWall);
  }

  // Raised Cast-Iron Geothermal Exhaust Monitor & Clerestory (+2 glassPanes -> 18 total)
  const monX0 = MID - 22;
  const monX1 = MID + 16;
  const monZ0 = MID_Z - 12;
  const monZ1 = MID_Z + 12;
  const monY0 = PLATE + 30;
  const monY1 = PLATE + 44;
  fillRegion(g, monX0, monY0, monZ0, monX1, monY1, monZ1, pal.basaltTrim);
  clearRegion(g, monX0 + 4, monY0 + 2, monZ0 - 1, monX1 - 4, monY1 - 3, monZ1 + 1);
  fillRegion(g, monX0 - 2, monY1 + 1, monZ0 - 2, monX1 + 2, monY1 + 3, monZ1 + 2, pal.castIron, MAT_METAL);
  // Twin hollow cast-iron exhaust cowls on monitor roof
  for (const ex of [MID - 12, MID + 6]) {
    fillRegion(g, ex - 3, monY1 + 4, MID_Z - 3, ex + 3, monY1 + 12, MID_Z + 3, pal.castIron, MAT_METAL);
    clearRegion(g, ex - 1, monY1 + 4, MID_Z - 1, ex + 1, monY1 + 13, MID_Z + 1);
  }

  glassSpecs.push({
    cellX: (monX0 + monX1) * 0.5 + 0.5,
    cellY: monY0 + 7.5,
    cellZ: monZ1 - 1.5,
    wCells: 28,
    hCells: 9,
    rot: [0, 0, 0],
    tint: 0xf4cfa0,
  });
  glassSpecs.push({
    cellX: (monX0 + monX1) * 0.5 + 0.5,
    cellY: monY0 + 7.5,
    cellZ: monZ0 + 1.5,
    wCells: 28,
    hCells: 9,
    rot: [0, 0, 0],
    tint: 0xf4cfa0,
  });

  // Molten-Gold Forge Lanterns (`emissive_lamp`)
  placeForgeLantern(g, MID - 20, GRADE + 28, D + 4, pal);
  placeForgeLantern(g, MID + 20, GRADE + 28, D + 4, pal);
  placeForgeLantern(g, A + 35, GRADE + 34, D + 5, pal);
  placeForgeLantern(g, B - 35, GRADE + 34, D + 5, pal);
  placeForgeLantern(g, MID, GRADE + 36, C - 5, pal);
  placeForgeLantern(g, A - 5, GRADE + 34, MID_Z, pal);
  placeForgeLantern(g, B + 5, GRADE + 34, D - 28, pal);
  placeForgeLantern(g, MID + 10, GRADE + 36, MID_Z - 16, pal);

  // Guarantee main forge entrance & threshold remain 100% clear
  fillRegion(g, MID - 14, 0, D - 5, MID + 14, GRADE - 1, D + 12, pal.forgeFloor);
  clearRegion(g, MID - 14, GRADE, D - 7, MID + 14, GRADE + 38, D + 14);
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
      width: +(28 * VS).toFixed(4),
      height: +(38 * VS).toFixed(4),
    }),
  });
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isFar = (ctx.lodLevel ?? 0) >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const pal = {
    obsidianDark: makeBandStone(0x23212a, 0x1a1820),
    obsidianWall: makeBandStone(0x32303c, 0x282632),
    basaltPlinth: makeBandStone(0x46454e, 0x383740),
    basaltTrim: makeBandStone(0x62606a, 0x52505a),
    basaltRoof: makeBandStone(0x3a3a44, 0x2e2e38),
    forgeFloor: makeBandStone(0x3c3a42, 0x2f2d35),
    darkWood: makeBandTimber(0x4c3424),
    leatherCurtain: makeBandTimber(0x6c3e2a),
    castIron: makeBandTimber(0x2b2d34),
    steelBlade: makeBandTimber(0x9ca4ae),
    bronzePipe: makeBandTimber(0xb47b3e),
    moltenLamp: () => 0xffb852,
  };

  const glassSpecs = [];
  buildObsidianGeothermalForgeHut(g, pal, glassSpecs, isFar);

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
        id: 'obsidian_geothermal_forge_hearth',
        kind: 'geothermal_forge_hearth',
        position: Object.freeze([
          mapper.toX(B - 4),
          mapper.toY(GRADE + 16),
          mapper.toZ(MID_Z),
        ]),
        flueTop: Object.freeze([
          mapper.toX(B + 4),
          mapper.toY(PLATE + 71),
          mapper.toZ(MID_Z),
        ]),
        emptyFirebox: true,
        openFlue: true,
      }),
    ]),
  });

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'geothermal_forge_bellows',
      kind: 'forge_bellows',
      position: Object.freeze([mapper.toX(B - 12), mapper.toY(GRADE + 8), mapper.toZ(MID_Z - 19)]),
      axis: Object.freeze([1, 0, 0]),
    }),
    Object.freeze({
      id: 'rear_geothermal_intake_valve',
      kind: 'thermal_conduit_valve',
      position: Object.freeze([mapper.toX(MID), mapper.toY(GRADE + 19), mapper.toZ(C - 11)]),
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

  // 14 Fire-Resistant Heavy Leather Curtains & Forge Iron Banners (`clothParts`, `pin: 'top'`)
  const clothRaw = [
    // Front forge banners & doorway heat-drapes (4)
    { gx: A + 35, gy: PLATE - 10, gz: D + 6, size: [0.70, 1.85], tint: 0x6e2e24, phase: 0.1 },
    { gx: B - 35, gy: PLATE - 10, gz: D + 6, size: [0.70, 1.85], tint: 0x6e2e24, phase: 0.9 },
    { gx: MID - 20, gy: PLATE - 16, gz: D + 5, size: [0.64, 1.65], tint: 0xb47b3e, phase: 0.5 },
    { gx: MID + 20, gy: PLATE - 16, gz: D + 5, size: [0.64, 1.65], tint: 0xb47b3e, phase: 1.4 },
    // Rear heavy leather heat-shields & banners (4)
    { gx: A + 35, gy: PLATE - 10, gz: C - 6, size: [0.70, 1.85], tint: 0x5c3828, phase: 0.3 },
    { gx: B - 35, gy: PLATE - 10, gz: C - 6, size: [0.70, 1.85], tint: 0x5c3828, phase: 1.2 },
    { gx: MID - 18, gy: PLATE - 10, gz: C - 6, size: [0.68, 1.75], tint: 0x6e2e24, phase: 0.7 },
    { gx: MID + 18, gy: PLATE - 10, gz: C - 6, size: [0.68, 1.75], tint: 0x6e2e24, phase: 1.8 },
    // Left facade leather drapes & iron-guild banners (3)
    { gx: A - 6, gy: PLATE - 10, gz: C + 30, size: [0.70, 1.85], tint: 0x5c3828, rot: [0, 1.570796, 0], phase: 0.4 },
    { gx: A - 6, gy: PLATE - 10, gz: MID_Z, size: [0.70, 1.85], tint: 0xb47b3e, rot: [0, 1.570796, 0], phase: 1.1 },
    { gx: A - 6, gy: PLATE - 10, gz: D - 30, size: [0.70, 1.85], tint: 0x6e2e24, rot: [0, 1.570796, 0], phase: 2.0 },
    // Right facade banners flanking obsidian chimney (3)
    { gx: B + 6, gy: PLATE - 10, gz: C + 28, size: [0.70, 1.85], tint: 0x6e2e24, rot: [0, 1.570796, 0], phase: 0.6 },
    { gx: B + 6, gy: PLATE - 10, gz: D - 28, size: [0.70, 1.85], tint: 0xb47b3e, rot: [0, 1.570796, 0], phase: 1.5 },
    { gx: B + 12, gy: PLATE - 10, gz: MID_Z, size: [0.68, 1.75], tint: 0x5c3828, rot: [0, 1.570796, 0], phase: 2.3 },
  ];

  const ironMat = 0x3a3e44;
  for (const cp of clothRaw) {
    const topY = Math.round(cp.gy + (cp.size[1] * 0.5) / VS);
    const halfSpan = Math.max(2, Math.round((cp.size[0] * 0.5) / VS));
    const isSide = Boolean(cp.rot && Math.abs(cp.rot[1]) > 0.5);
    if (isSide) {
      g.box(cp.gx - 1, topY - 1, cp.gz - halfSpan, cp.gx + 1, topY + 1, cp.gz + halfSpan, ironMat, 'forged_metal');
      const wallX = cp.gx < MID ? A : B;
      g.box(Math.min(cp.gx, wallX), topY - 1, cp.gz - 1, Math.max(cp.gx, wallX), topY + 1, cp.gz + 1, ironMat, 'forged_metal');
    } else {
      g.box(cp.gx - halfSpan, topY - 1, cp.gz - 1, cp.gx + halfSpan, topY + 1, cp.gz + 1, ironMat, 'forged_metal');
      const wallZ = cp.gz < MID_Z ? C : D;
      g.box(cp.gx - 1, topY - 1, Math.min(cp.gz, wallZ), cp.gx + 1, topY + 1, Math.max(cp.gz, wallZ), ironMat, 'forged_metal');
    }
  }

  const clothParts = Object.freeze(
    clothRaw.map((cp) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(cp.gx), mapper.toY(cp.gy), mapper.toZ(cp.gz)]),
        ...(cp.rot ? { rotation: Object.freeze([...cp.rot]) } : {}),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: 'top',
        amplitude: 0.11,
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
  handle.facilities = facilities;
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
    id: 'sock_geothermal_forge_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.3 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.3 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.7 }) }),
  }),
  Object.freeze({
    id: 'sock_geothermal_forge_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.7 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 0.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.1 }) }),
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
      id: 'obsidian_geothermal_forge_station',
      kind: 'station',
      domain: 'geothermal_forge',
      socket: 'sock_geothermal_forge_station',
      at: Object.freeze([0, 0.9, 0.9]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'forge_quenching_trough',
    closedShell: true,
    initialMass: 0,
    shape: 'forge_quenching_trough',
    floorY: 0.25,
    rimY: 0.6875,
  }),
]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10,8.5,9],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"geothermal_forge_floor","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.6,"hz":2.8,"floorY":0,"ceiling":4.375}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"geothermal_forge_floor"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"geothermal_forge_floor","floorId":0,"kind":"hall","x":-1.6465,"z":0,"hx":1.9535,"hz":2.8,"floorY":0,"ceiling":4.375},{"roomId":"geothermal_forge_floor_alcove","floorId":0,"floorY":0,"ceiling":4.375,"kind":"alcove","x":2.0785,"z":0,"hx":1.5215,"hz":2.8}],"connectors":[{"id":"door_alt_geothermal_forge_floor_alcove","kind":"doorway","from":"geothermal_forge_floor","to":"geothermal_forge_floor_alcove","points":[[-0.4744,0,0],[1.1656,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.6465,0,0]},{"id":"geothermal_forge_floor_alcove_target","kind":"room","at":[2.0785,0,0]}],"parts":[{"id":"finish_trim","roomId":"geothermal_forge_floor"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
