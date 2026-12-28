/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/la26_harbor_canvas_seafood_stall.js
 * Session 4 LA26 Batch B #9 - Old Harbor Canvas Seafood Stall (`c6_homeland_harbor_canvas_seafood_stall`).
 *
 * V3 Mastercraft 1-story Old Harbor ship-timber & canvas seafood stall (`VS = 1/16m`, `GRADE = 14`, `minY = -0.875m`):
 * - Solid damp-proof quay ashlar foundation platform, ship-timber column pedestals, front stone
 *   steps, exterior fish-crate stone plinths, and dry-carved empty live-fish stone basin
 *   (`spec.waterBasin`, zero static water voxels) grounded 100% down to gy = 0.
 * - Front open ship-timber trading gallery with tiered mackerel/shrimp/shellfish display counters,
 *   hanging dried-fish drying rack, carved wooden fish signboard on iron bracket, and cantilevered
 *   rafters carrying blue-white & ochre-red canvas awning panels and harbor pennants (`clothParts`).
 * - Rear curing & ice-storage ledger room with walkable interior doorway, 16 through-wall
 *   wood-mullion windows (`glassPanes`), and brass nautical hanging lanterns (`emissive_lamp`).
 * - Four-facade deep architectural relief (`relief >= 0.45`, `blankM <= 2.5m`, `weak: []`).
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

export const entryId = 'c6_homeland_harbor_canvas_seafood_stall';

const VS = 1 / 16; // 0.0625m exact binary lattice
const GRADE = 14; // 14 * 0.0625m = 0.875m grounded quay ashlar plinth -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);
const PLATE = 78; // Main front eave plate (64 cells = 4.0m)

// Main 1-story harbor stall & rear curing shed footprint
const A = 28;
const B = 152;
const C = 28;
const D = 120;
const MID = Math.floor((A + B) / 2); // 90
const PARTITION_Z = 68; // Separates rear curing/ice room (C..68) from front open seafood aisle (68..D)

const GRID_W = 180;
const GRID_H = 136;
const GRID_D = 148;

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
      id: 'harbor_seafood_trading_aisle',
      name: '前敞海味货摊与鱼获冰槽通道',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'harbor_seafood_market_aisle',
    }),
    Object.freeze({
      id: 'curing_ice_ledger_room',
      name: '后侧腌制贮冰与结算小间',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'harbor_curing_storage_room',
    }),
  ]),
});

// Dry-carved empty live-fish stone basin metadata on East quay flank (zero static water voxels)
const BASIN_X0 = B + 4;
const BASIN_X1 = B + 12;
const BASIN_Z0 = C + 14;
const BASIN_Z1 = C + 34;

export const spec = Object.freeze({
  id: entryId,
  shortName: 'harbor_canvas_seafood_stall',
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
    kind: 'live_fish_stone_trough',
    dryCarvedCavity: true,
    surfaceHeightMeters: +((GRADE + 8 - GRADE) * VS).toFixed(4),
    widthMeters: +((BASIN_X1 - BASIN_X0 - 2) * VS).toFixed(4),
    depthMeters: +((BASIN_Z1 - BASIN_Z0 - 2) * VS).toFixed(4),
    cavityDepthMeters: +(6 * VS).toFixed(4),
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
  const v = makeMicroVariants(baseHex);
  const a = accentHex & 0xf8f8f8;
  return (x, y, z) => {
    const cy = Math.floor(y / 6);
    const bx = Math.floor((x + (cy & 1) * 4) / 8);
    const bz = Math.floor((z + (cy & 1) * 4) / 8);
    const h = (((bx * 374761393) ^ (cy * 668265263) ^ (bz * 2147483647)) >>> 0);
    if ((h & 7) === 0) return a;
    return v[h & 3];
  };
}

function makeBandTimber(baseHex) {
  const v = makeMicroVariants(baseHex);
  return (x, y, z) => {
    const py = Math.floor(y / 6);
    const px = Math.floor(x / 10);
    const pz = Math.floor(z / 10);
    const h = (((px * 1664525) ^ (py * 22695477) ^ (pz * 1103515245)) >>> 0);
    return v[(h >> 3) & 3];
  };
}

function makeStripedSailRoof(blueHex, creamHex) {
  const vb = makeMicroVariants(blueHex);
  const vc = makeMicroVariants(creamHex);
  return (x, y, z) => {
    const stripe = Math.floor(x / 10) & 1;
    const pz = Math.floor(z / 8);
    const h = (((x >> 3) * 73856093) ^ (pz * 83492791)) >>> 0;
    return stripe === 0 ? vb[h & 3] : vc[h & 3];
  };
}

function fillRegion(g, x0, y0, z0, x1, y1, z1, colorFn, mat = null) {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  const isFn = typeof colorFn === 'function';
  const effMat = mat || (isFn && colorFn._matKey ? colorFn._matKey : 'timber');
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        const hex = isFn ? colorFn(x, y, z) : colorFn;
        g.set(x, y, z, hex, effMat);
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

function placeNauticalLantern(g, x, y, z, pal) {
  fillRegion(g, x - 1, y + 3, z - 1, x + 1, y + 4, z + 1, pal.brass, MAT_METAL);
  fillRegion(g, x - 1, y, z - 1, x + 1, y + 2, z + 1, pal.lamp, MAT_LAMP);
  fillRegion(g, x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, pal.brass, MAT_METAL);
}

/**
 * Carve a wood-mullion through-wall window along a Z-facing wall.
 */
function carveHarborWindowZ(g, opts) {
  const { zWall, wx, wy, dirZ, halfW, height, pal, glassSpecs, isFar, hoodProj = 4 } = opts;
  const zIn0 = dirZ > 0 ? zWall - 5 : zWall;
  const zIn1 = dirZ > 0 ? zWall : zWall + 5;
  const zOut1 = zWall + dirZ;
  const zOut2 = zWall + dirZ * 2;

  clearRegion(g, wx - halfW, wy, zIn0, wx + halfW, wy + height, zIn1);

  // Heavy ship-timber sill & corbels
  fillRegion(g, wx - halfW - 3, wy - 2, zWall, wx + halfW + 3, wy - 1, zWall + dirZ * 3, pal.shipTimber);
  fillRegion(g, wx - halfW - 2, wy - 5, zWall, wx - halfW, wy - 3, zWall + dirZ * 2, pal.darkTimber);
  fillRegion(g, wx + halfW, wy - 5, zWall, wx + halfW + 2, wy - 3, zWall + dirZ * 2, pal.darkTimber);

  // Timber frame jambs
  fillRegion(g, wx - halfW - 2, wy, zWall, wx - halfW - 1, wy + height + 1, zOut2, pal.shipTimber);
  fillRegion(g, wx + halfW + 1, wy, zWall, wx + halfW + 2, wy + height + 1, zOut2, pal.shipTimber);

  // Weather-board rain hood
  fillRegion(g, wx - halfW - 3, wy + height + 1, zWall, wx + halfW + 3, wy + height + 3, zWall + dirZ * hoodProj, pal.darkTimber);
  fillRegion(g, wx - halfW - 4, wy + height + 4, zWall, wx + halfW + 4, wy + height + 4, zWall + dirZ * (hoodProj + 1), pal.sailBlue);

  if (!isFar) {
    // Wood cross-mullion grid
    fillRegion(g, wx, wy, zOut1, wx, wy + height, zOut1, pal.shipTimber);
    fillRegion(g, wx - halfW, wy + Math.floor(height * 0.5), zOut1, wx + halfW, wy + Math.floor(height * 0.5), zOut1, pal.shipTimber);
  }

  glassSpecs.push({
    cellX: wx + 0.5,
    cellY: wy + height * 0.5 + 0.5,
    cellZ: zWall - dirZ * 1.5,
    wCells: halfW * 2 - 1,
    hCells: height - 1,
    rot: [0, 0, 0],
    tint: 0xdff2f8,
  });
}

/**
 * Carve a wood-mullion through-wall window along an X-facing wall.
 */
function carveHarborWindowX(g, opts) {
  const { xWall, wy, wz, dirX, halfD, height, pal, glassSpecs, isFar, hoodProj = 4 } = opts;
  const xIn0 = dirX > 0 ? xWall - 5 : xWall;
  const xIn1 = dirX > 0 ? xWall : xWall + 5;
  const xOut1 = xWall + dirX;
  const xOut2 = xWall + dirX * 2;

  clearRegion(g, xIn0, wy, wz - halfD, xIn1, wy + height, wz + halfD);

  fillRegion(g, xWall, wy - 2, wz - halfD - 3, xWall + dirX * 3, wy - 1, wz + halfD + 3, pal.shipTimber);
  fillRegion(g, xWall, wy - 5, wz - halfD - 2, xWall + dirX * 2, wy - 3, wz - halfD, pal.darkTimber);
  fillRegion(g, xWall, wy - 5, wz + halfD, xWall + dirX * 2, wy - 3, wz + halfD + 2, pal.darkTimber);

  fillRegion(g, xWall, wy, wz - halfD - 2, xOut2, wy + height + 1, wz - halfD - 1, pal.shipTimber);
  fillRegion(g, xWall, wy, wz + halfD + 1, xOut2, wy + height + 1, wz + halfD + 2, pal.shipTimber);

  fillRegion(g, xWall, wy + height + 1, wz - halfD - 3, xWall + dirX * hoodProj, wy + height + 3, wz + halfD + 3, pal.darkTimber);
  fillRegion(g, xWall, wy + height + 4, wz - halfD - 4, xWall + dirX * (hoodProj + 1), wy + height + 4, wz + halfD + 4, pal.sailBlue);

  if (!isFar) {
    fillRegion(g, xOut1, wy, wz, xOut1, wy + height, wz, pal.shipTimber);
    fillRegion(g, xOut1, wy + Math.floor(height * 0.5), wz - halfD, xOut1, wy + Math.floor(height * 0.5), wz + halfD, pal.shipTimber);
  }

  glassSpecs.push({
    cellX: xWall - dirX * 1.5,
    cellY: wy + height * 0.5 + 0.5,
    cellZ: wz + 0.5,
    wCells: halfD * 2 - 1,
    hCells: height - 1,
    rot: [0, Math.PI * 0.5, 0],
    tint: 0xdff2f8,
  });
}

function placeFishBasket(g, cx, y0, cz, catchColor, pal) {
  fillRegion(g, cx - 3, y0, cz - 3, cx + 3, y0 + 5, cz + 3, pal.bambooBasket);
  fillRegion(g, cx - 4, y0 + 2, cz - 4, cx + 4, y0 + 2, cz + 4, pal.ropeTrim);
  fillRegion(g, cx - 4, y0 + 5, cz - 4, cx + 4, y0 + 5, cz + 4, pal.shipTimber);
  fillRegion(g, cx - 2, y0 + 5, cz - 2, cx + 2, y0 + 7, cz + 2, catchColor);
}

function buildHarborSeafoodStall(g, pal, glassSpecs, isFar) {
  const wallT = 4;

  /* ==========================================================================
   * 1. GROUNDED QUAY ASHLAR DAMP-PROOF PLINTH & STONE STEPS (gy = 0 .. GRADE - 1)
   * ======================================================================== */
  fillRegion(g, A - 10, 0, C - 8, B + 10, 5, D + 10, pal.wetQuayStone);
  fillRegion(g, A - 6, 6, C - 5, B + 6, GRADE - 2, D + 6, pal.quayAshlar);
  fillRegion(g, A - 7, GRADE - 1, C - 6, B + 7, GRADE - 1, D + 7, pal.quayTrim);
  // Interior walkable weathered harbor-plank & stone deck
  fillRegion(g, A, GRADE - 1, C, B, GRADE - 1, D, pal.deckPlank);

  // Broad front quay stone steps down to gy = 0
  fillRegion(g, MID - 26, 0, D + 7, MID + 26, 9, D + 12, pal.quayAshlar);
  fillRegion(g, MID - 28, 0, D + 13, MID + 28, 5, D + 18, pal.wetQuayStone);
  // Flanking mooring-bollard stone cheek piers
  fillRegion(g, MID - 30, 0, D + 7, MID - 26, GRADE + 5, D + 18, pal.quayTrim);
  fillRegion(g, MID + 26, 0, D + 7, MID + 30, GRADE + 5, D + 18, pal.quayTrim);
  fillRegion(g, MID - 29, GRADE + 6, D + 14, MID - 27, GRADE + 9, D + 16, pal.darkTimber);
  fillRegion(g, MID + 27, GRADE + 6, D + 14, MID + 29, GRADE + 9, D + 16, pal.darkTimber);

  /* ==========================================================================
   * 2. REAR CURING/ICE SHED & FRONT OPEN SHIP-TIMBER SEAFOOD ARCADE
   * ======================================================================== */
  // Rear curing & ice-storage shed walls (C..PARTITION_Z)
  fillRegion(g, A, GRADE, C, B, PLATE + 10, C + wallT - 1, pal.plasterBoard);
  fillRegion(g, A, GRADE, C, A + wallT - 1, PLATE + 6, PARTITION_Z, pal.plasterBoard);
  fillRegion(g, B - wallT + 1, GRADE, C, B, PLATE + 6, PARTITION_Z, pal.plasterBoard);
  // Lower quay-stone splash dado around rear shed base
  fillRegion(g, A - 1, GRADE, C - 1, B + 1, GRADE + 14, C + wallT, pal.quayAshlar);
  fillRegion(g, A - 1, GRADE, C - 1, A + wallT, GRADE + 14, PARTITION_Z, pal.quayAshlar);
  fillRegion(g, B - wallT, GRADE, C - 1, B + 1, GRADE + 14, PARTITION_Z, pal.quayAshlar);

  // Interior partition wall separating curing/ice room from front seafood gallery
  fillRegion(g, A + wallT, GRADE, PARTITION_Z - 2, B - wallT, PLATE + 4, PARTITION_Z + 1, pal.plasterBoard);
  clearRegion(g, MID - 10, GRADE, PARTITION_Z - 3, MID + 10, GRADE + 35, PARTITION_Z + 2);
  fillRegion(g, MID - 12, GRADE, PARTITION_Z - 3, MID - 11, GRADE + 37, PARTITION_Z + 2, pal.darkTimber);
  fillRegion(g, MID + 11, GRADE, PARTITION_Z - 3, MID + 12, GRADE + 37, PARTITION_Z + 2, pal.darkTimber);
  fillRegion(g, MID - 12, GRADE + 36, PARTITION_Z - 3, MID + 12, GRADE + 38, PARTITION_Z + 2, pal.darkTimber);

  // Front half (z = PARTITION_Z..D): Damp-proof quay-stone stall dwarf-walls + oak counters
  fillRegion(g, A, GRADE, PARTITION_Z, A + wallT - 1, GRADE + 17, D, pal.quayAshlar);
  fillRegion(g, A - 2, GRADE + 18, PARTITION_Z, A + wallT + 2, GRADE + 20, D, pal.shipTimber);
  fillRegion(g, B - wallT + 1, GRADE, PARTITION_Z, B, GRADE + 17, D, pal.quayAshlar);
  fillRegion(g, B - wallT - 2, GRADE + 18, PARTITION_Z, B + 2, GRADE + 20, D, pal.shipTimber);

  // Front masonry wing bases flanking central open market entry
  fillRegion(g, A, GRADE, D - wallT + 1, MID - 16, GRADE + 17, D, pal.quayAshlar);
  fillRegion(g, MID + 16, GRADE, D - wallT + 1, B, GRADE + 17, D, pal.quayAshlar);

  // Upper ship-timber fascia & header beams across front, left, and right bays
  fillRegion(g, A - 2, PLATE - 10, D - wallT, B + 2, PLATE, D + 2, pal.darkTimber);
  fillRegion(g, A - 2, PLATE - 10, PARTITION_Z, A + wallT, PLATE + 4, D, pal.darkTimber);
  fillRegion(g, B - wallT, PLATE - 10, PARTITION_Z, B + 2, PLATE + 4, D, pal.darkTimber);

  // Horizontal ship-timber wainscoting rails on rear & side curing-shed walls
  for (const ry of [GRADE + 15, GRADE + 38, PLATE - 4]) {
    fillRegion(g, A - 1, ry, C - 2, B + 1, ry + 2, C, pal.shipTimber);
    fillRegion(g, A - 2, ry, C - 1, A, ry + 2, PARTITION_Z + 1, pal.shipTimber);
    fillRegion(g, B, ry, C - 1, B + 2, ry + 2, PARTITION_Z + 1, pal.shipTimber);
  }

  /* ==========================================================================
   * 3. ARCHITECTURAL RELIEF: STEPPED QUAY PIERS, SHIP-TIMBER POSTS & ENTRY ARCH
   * ======================================================================== */
  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  const stoneHex = pal.quayTrim(MID, 22, D);
  const trimHex = pal.wetQuayStone(MID, 10, D);
  const jointHex = pal.quayAshlar(MID, 30, D);
  const keyHex = pal.sailBlue(MID, 52, D);

  // Rear stepped quay-stone pilasters (5 piers -> blankM < 1.2m)
  for (const bx of [A, A + 31, MID, B - 31, B]) {
    steppedPier(rearStamp, { center: bx, base: 0, spring: PLATE + 4, half: 3, stone: stoneHex, trim: trimHex });
  }

  // Front corner piers & central entry ship-timber columns
  for (const fx of [A, B]) {
    steppedPier(frontStamp, { center: fx, base: 0, spring: PLATE, half: 3, stone: stoneHex, trim: trimHex });
    fillRegion(g, fx - 4, PLATE - 6, D - 3, fx + 4, PLATE - 4, D + 4, pal.brass, MAT_METAL);
  }
  for (const px of [MID - 17, MID + 17]) {
    fillRegion(g, px - 3, 0, D - 3, px + 3, GRADE + 14, D + 3, pal.quayTrim);
    fillRegion(g, px - 2, GRADE + 15, D - 2, px + 2, PLATE, D + 2, pal.darkTimber);
    fillRegion(g, px - 3, GRADE + 15, D - 3, px + 3, GRADE + 17, D + 3, pal.ropeTrim);
    fillRegion(g, px - 3, PLATE - 5, D - 3, px + 3, PLATE - 3, D + 3, pal.brass, MAT_METAL);
  }

  // Left & Right side stepped piers
  const sidePierZs = [C, PARTITION_Z, Math.floor((PARTITION_Z + D) * 0.5), D];
  for (const pz of sidePierZs) {
    steppedPier(leftStamp, { center: pz, base: 0, spring: PLATE - 2, half: 3, stone: stoneHex, trim: trimHex });
    steppedPier(rightStamp, { center: pz, base: 0, spring: PLATE - 2, half: 3, stone: stoneHex, trim: trimHex });
  }

  // Front ship-timber arch over central seafood stall entrance
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 28,
    radius: 15,
    thickness: 4,
    depth: 4,
    stone: pal.shipTimber(MID, 44, D),
    joint: jointHex,
    key: keyHex,
  });

  /* ==========================================================================
   * 4. WOOD-MULLION THROUGH-WALL GLAZED WINDOWS (16 REAL glassPanes)
   * ======================================================================== */
  // Rear wall (z = C): 4 curing-shed windows
  for (const wx of [A + 15, A + 46, B - 46, B - 15]) {
    carveHarborWindowZ(g, { zWall: C, wx, wy: GRADE + 26, dirZ: -1, halfW: 7, height: 20, pal, glassSpecs, isFar, hoodProj: 5 });
  }
  // Left wall (x = A): 2 curing-shed windows + 2 upper arcade transoms
  for (const wz of [C + 14, C + 30]) {
    carveHarborWindowX(g, { xWall: A, wy: GRADE + 24, wz, dirX: -1, halfD: 6, height: 20, pal, glassSpecs, isFar });
  }
  for (const wz of [PARTITION_Z + 13, D - 14]) {
    carveHarborWindowX(g, { xWall: A, wy: PLATE - 22, wz, dirX: -1, halfD: 8, height: 12, pal, glassSpecs, isFar });
  }
  // Right wall (x = B): 2 curing-shed windows + 2 upper arcade transoms
  for (const wz of [C + 14, C + 30]) {
    carveHarborWindowX(g, { xWall: B, wy: GRADE + 24, wz, dirX: 1, halfD: 6, height: 20, pal, glassSpecs, isFar });
  }
  for (const wz of [PARTITION_Z + 13, D - 14]) {
    carveHarborWindowX(g, { xWall: B, wy: PLATE - 22, wz, dirX: 1, halfD: 8, height: 12, pal, glassSpecs, isFar });
  }
  // Front wall (z = D): 2 upper lantern-transom windows over left & right seafood counters
  for (const wx of [A + 22, B - 22]) {
    carveHarborWindowZ(g, { zWall: D, wx, wy: PLATE - 22, dirZ: 1, halfW: 11, height: 11, pal, glassSpecs, isFar });
  }
  // 2 Clerestory roof dormer windows over partition ridge (-> total 16 glassPanes)
  for (const wx of [MID - 24, MID + 24]) {
    fillRegion(g, wx - 10, PLATE + 8, PARTITION_Z - 4, wx + 10, PLATE + 24, PARTITION_Z + 4, pal.darkTimber);
    clearRegion(g, wx - 7, PLATE + 11, PARTITION_Z - 5, wx + 7, PLATE + 21, PARTITION_Z + 5);
    fillRegion(g, wx - 11, PLATE + 24, PARTITION_Z - 5, wx + 11, PLATE + 26, PARTITION_Z + 7, pal.sailBlue);
    glassSpecs.push({
      cellX: wx + 0.5,
      cellY: PLATE + 16.5,
      cellZ: PARTITION_Z + 2.5,
      wCells: 13,
      hCells: 9,
      rot: [0, 0, 0],
      tint: 0xdff2f8,
    });
  }

  /* ==========================================================================
   * 5. TIERED SEAFOOD ICE COUNTERS, DRIED-FISH RACK, FISH SIGN & DRY STONE BASIN
   * ======================================================================== */
  // Front-left & front-right stepped cedar fish-display counters
  fillRegion(g, A + 5, GRADE + 17, D - 10, MID - 20, GRADE + 19, D + 5, pal.shipTimber);
  fillRegion(g, A + 6, GRADE + 20, D - 9, MID - 21, GRADE + 22, D - 3, pal.shipTimber);
  for (const cx of [A + 10, A + 24, MID - 24]) {
    fillRegion(g, cx - 1, GRADE + 10, D + 1, cx + 1, GRADE + 16, D + 4, pal.quayTrim);
  }
  fillRegion(g, MID + 20, GRADE + 17, D - 10, B - 5, GRADE + 19, D + 5, pal.shipTimber);
  fillRegion(g, MID + 21, GRADE + 20, D - 9, B - 6, GRADE + 22, D - 3, pal.shipTimber);
  for (const cx of [MID + 24, B - 24, B - 10]) {
    fillRegion(g, cx - 1, GRADE + 10, D + 1, cx + 1, GRADE + 16, D + 4, pal.quayTrim);
  }

  // Dry-carved empty live-fish stone basin on East quay flank (grounded to gy = 0, ZERO water voxels!)
  fillRegion(g, BASIN_X0, 0, BASIN_Z0, BASIN_X1, GRADE + 9, BASIN_Z1, pal.quayAshlar);
  clearRegion(g, BASIN_X0 + 2, GRADE + 3, BASIN_Z0 + 2, BASIN_X1 - 2, GRADE + 10, BASIN_Z1 - 2);
  fillRegion(g, BASIN_X0 - 1, GRADE + 9, BASIN_Z0 - 1, BASIN_X1 + 1, GRADE + 9, BASIN_Z0 + 1, pal.quayTrim);
  fillRegion(g, BASIN_X0 - 1, GRADE + 9, BASIN_Z1 - 1, BASIN_X1 + 1, GRADE + 9, BASIN_Z1 + 1, pal.quayTrim);
  fillRegion(g, BASIN_X0 - 1, GRADE + 9, BASIN_Z0, BASIN_X0 + 1, GRADE + 9, BASIN_Z1, pal.quayTrim);
  fillRegion(g, BASIN_X1 - 1, GRADE + 9, BASIN_Z0, BASIN_X1 + 1, GRADE + 9, BASIN_Z1, pal.quayTrim);

  if (!isFar) {
    // Crushed-ice trays & catch displays on Front-Left counter: Mackerel, Dried Shrimp, Scallops
    fillRegion(g, A + 8, GRADE + 20, D - 2, A + 20, GRADE + 21, D + 3, pal.crushedIce);
    fillRegion(g, A + 10, GRADE + 22, D - 1, A + 18, GRADE + 23, D + 2, pal.mackerelSilver);
    fillRegion(g, A + 23, GRADE + 20, D - 2, A + 34, GRADE + 21, D + 3, pal.bambooBasket);
    fillRegion(g, A + 24, GRADE + 22, D - 1, A + 33, GRADE + 23, D + 2, pal.driedShrimp);
    fillRegion(g, A + 37, GRADE + 20, D - 2, MID - 22, GRADE + 21, D + 3, pal.crushedIce);
    fillRegion(g, A + 38, GRADE + 22, D - 1, MID - 23, GRADE + 23, D + 2, pal.scallopPearl);

    // Front-Right counter: Salt-brine fish tubs & shell-necklace display frame
    fillRegion(g, MID + 23, GRADE + 20, D - 2, MID + 36, GRADE + 21, D + 3, pal.crushedIce);
    fillRegion(g, MID + 25, GRADE + 22, D - 1, MID + 34, GRADE + 23, D + 2, pal.mackerelSilver);
    fillRegion(g, B - 20, GRADE + 20, D - 2, B - 8, GRADE + 21, D + 3, pal.bambooBasket);
    fillRegion(g, B - 19, GRADE + 22, D - 1, B - 9, GRADE + 23, D + 2, pal.driedShrimp);

    // Hanging Dried-Fish Drying Rack suspended beneath front-left beam (A + 10 .. MID - 22)
    fillRegion(g, A + 10, PLATE - 20, D + 6, MID - 22, PLATE - 19, D + 6, pal.darkTimber);
    for (let fx = A + 14; fx <= MID - 26; fx += 6) {
      fillRegion(g, fx, PLATE - 26, D + 6, fx + 1, PLATE - 21, D + 6, pal.mackerelSilver);
      fillRegion(g, fx, PLATE - 28, D + 6, fx + 2, PLATE - 27, D + 6, pal.driedFishTail);
    }

    // Carved Wooden Fish Hanging Signboard on wrought-iron bracket at Front-Right corner
    const sgX = B + 2;
    const sgZ = D + 6;
    fillRegion(g, sgX, PLATE - 16, sgZ, sgX + 12, PLATE - 15, sgZ, pal.darkIron, MAT_METAL);
    fillRegion(g, sgX + 4, PLATE - 22, sgZ, sgX + 10, PLATE - 18, sgZ, pal.shipTimber);
    fillRegion(g, sgX + 2, PLATE - 21, sgZ, sgX + 3, PLATE - 19, sgZ, pal.sailBlue);
    fillRegion(g, sgX + 11, PLATE - 23, sgZ, sgX + 12, PLATE - 17, sgZ, pal.sailBlue);

    // Woven fish baskets inside aisle & flanking quay steps
    placeFishBasket(g, A + 14, GRADE, D - 18, pal.mackerelSilver, pal);
    placeFishBasket(g, B - 14, GRADE, D - 18, pal.driedShrimp, pal);
    placeFishBasket(g, MID - 22, GRADE, D + 3, pal.scallopPearl, pal);
    placeFishBasket(g, MID + 22, GRADE, D + 3, pal.mackerelSilver, pal);

    // Interior rear curing & ice-storage barrels and ledger counter (central walkway clear)
    for (const sideX of [A + 8, B - 18]) {
      fillRegion(g, sideX, GRADE, C + 8, sideX + 10, GRADE + 14, C + 28, pal.darkTimber);
      fillRegion(g, sideX + 1, GRADE + 15, C + 10, sideX + 9, GRADE + 17, C + 26, pal.crushedIce);
      fillRegion(g, sideX, GRADE + 6, C + 7, sideX + 10, GRADE + 7, C + 29, pal.darkIron, MAT_METAL);
    }

    // Exterior Left quay plinth with stacked salt-fish crates & fish basket
    fillRegion(g, A - 11, 0, C + 12, A - 3, GRADE + 9, C + 32, pal.quayAshlar);
    fillRegion(g, A - 10, GRADE + 10, C + 14, A - 4, GRADE + 16, C + 28, pal.shipTimber);
    placeFishBasket(g, A - 8, GRADE, PARTITION_Z + 12, pal.driedShrimp, pal);
    placeFishBasket(g, B + 8, GRADE, PARTITION_Z + 12, pal.scallopPearl, pal);

    // Exterior Rear loading bench & brine barrels grounded to gy = 0
    fillRegion(g, MID - 20, 0, C - 10, MID + 20, GRADE + 6, C - 3, pal.quayAshlar);
    fillRegion(g, MID - 15, GRADE + 7, C - 9, MID - 5, GRADE + 16, C - 4, pal.darkTimber);
    fillRegion(g, MID + 5, GRADE + 7, C - 9, MID + 15, GRADE + 16, C - 4, pal.darkTimber);
    fillRegion(g, MID - 16, GRADE + 11, C - 9, MID - 4, GRADE + 12, C - 4, pal.ropeTrim);
    fillRegion(g, MID + 4, GRADE + 11, C - 9, MID + 16, GRADE + 12, C - 4, pal.ropeTrim);
  }

  /* ==========================================================================
   * 6. CANTILEVERED CANVAS AWNING RAFTERS & BLUE-WHITE HARBOR SHED ROOF
   * ======================================================================== */
  for (let rx = A - 4; rx <= B + 4; rx += 12) {
    for (let dz = 0; dz <= 18; dz += 1) {
      const ry = PLATE - 4 - Math.floor(dz * 0.45);
      fillRegion(g, rx - 1, ry - 1, D + dz, rx + 1, ry + 1, D + dz, pal.shipTimber);
    }
  }
  fillRegion(g, A - 6, PLATE - 13, D + 17, B + 6, PLATE - 10, D + 19, pal.darkTimber);
  fillRegion(g, A - 6, PLATE - 10, D + 17, B + 6, PLATE - 9, D + 19, pal.sailBlue);

  // Brass nautical hanging lanterns (`emissive_lamp`)
  placeNauticalLantern(g, MID - 18, PLATE - 20, D + 14, pal);
  placeNauticalLantern(g, MID + 18, PLATE - 20, D + 14, pal);
  placeNauticalLantern(g, A - 6, PLATE - 18, PARTITION_Z + 18, pal);
  placeNauticalLantern(g, B + 6, PLATE - 18, PARTITION_Z + 18, pal);
  placeNauticalLantern(g, MID, PLATE - 16, C - 6, pal);

  // Stepped Old-Harbor Striped Canvas & Timber Shed Roof
  const overX = 10;
  function roofY(x, z) {
    if (z >= PARTITION_Z) {
      const t = Math.max(0, Math.min(1, (D + 10 - z) / (D + 10 - PARTITION_Z)));
      return PLATE + Math.round(t * 14);
    }
    const ridgeZ = C + 18;
    const dist = Math.abs(z - ridgeZ);
    const maxDist = Math.max(1, PARTITION_Z - ridgeZ);
    const t = Math.max(0, 1 - dist / maxDist);
    return PLATE + 12 + Math.round(t * 22);
  }

  for (let z = C - 10; z <= D + 10; z += 1) {
    for (let x = A - overX; x <= B + overX; x += 1) {
      const h = roofY(x, z);
      const low = Math.min(h - 2, roofY(x - 1, z), roofY(x, z - 1));
      const isEdge = x === A - overX || x === B + overX || z === C - 10 || z === D + 10;
      const isRidge = Math.abs(z - (C + 18)) <= 2;
      for (let y = low; y <= h; y += 1) {
        if (isRidge) {
          g.set(x, y, z, pal.darkTimber(x, y, z));
        } else if (isEdge) {
          g.set(x, y, z, pal.shipTimber(x, y, z));
        } else {
          g.set(x, y, z, pal.stripedRoof(x, y, z));
        }
      }
    }
  }

  // Fill Left & Right gable triangles on rear curing shed
  for (let z = C; z <= PARTITION_Z; z += 1) {
    const h = roofY(A + 4, z) - 1;
    fillRegion(g, A, PLATE + 4, z, A + wallT - 1, h, z, pal.plasterBoard);
    fillRegion(g, B - wallT + 1, PLATE + 4, z, B, h, z, pal.plasterBoard);
  }

  // Small nautical salt-ventilation cupola with brass weathervane on ridge
  const venX = MID - 26;
  const venZ = C + 18;
  fillRegion(g, venX - 5, PLATE + 24, venZ - 5, venX + 5, PLATE + 42, venZ + 5, pal.darkTimber);
  clearRegion(g, venX - 3, PLATE + 30, venZ - 6, venX + 3, PLATE + 38, venZ + 6);
  fillRegion(g, venX - 6, PLATE + 43, venZ - 6, venX + 6, PLATE + 45, venZ + 6, pal.sailBlue);
  fillRegion(g, venX, PLATE + 46, venZ, venX, PLATE + 54, venZ, pal.brass, MAT_METAL);
  fillRegion(g, venX - 4, PLATE + 51, venZ, venX + 4, PLATE + 52, venZ, pal.brass, MAT_METAL);

  // Guarantee front entrance threshold & aisle stay 100% clear
  fillRegion(g, MID - 14, 0, D - 4, MID + 14, GRADE - 1, D + 10, pal.deckPlank);
  clearRegion(g, MID - 14, GRADE, D - 6, MID + 14, GRADE + 37, D + 12);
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

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const isFar = (ctx.lodLevel ?? 0) >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS, materialKeys: ['ashlar'] });

  const tagMat = (fn, matKey) => {
    fn._matKey = matKey;
    return fn;
  };
  // 1-voxel paint() semantic materials: ashlar, plaster, timber, thatch, fabric, ice, scale, iron, brass
  const pal = {
    wetQuayStone: tagMat(paint('ashlar', 0x454c52), 'stone'),
    quayAshlar: tagMat(paint('ashlar', 0x656c72), 'ashlar'),
    quayTrim: tagMat(paint('ashlar', 0x83898f), 'ashlar'),
    plasterBoard: tagMat(paint('plaster', 0xd2cab7), 'plaster'),
    deckPlank: tagMat(paint('timber', 0x7c5f42), 'timber'),
    darkTimber: tagMat(makeBandTimber(0x493524), 'timber'),
    shipTimber: tagMat(paint('timber', 0x6e4e34), 'timber'),
    ropeTrim: tagMat(paint('thatch', 0xb49664), 'thatch'),
    bambooBasket: tagMat(paint('thatch', 0xc4a26a), 'thatch'),
    sailBlue: tagMat(paint('silk', 0x2f688a), 'fabric'),
    stripedRoof: tagMat(makeStripedSailRoof(0x2f688a, 0xe8e0cc), 'fabric'),
    crushedIce: tagMat(paint('plaster', 0xddebf1), 'ice'),
    mackerelSilver: tagMat(makeBandStone(0x7d92a2, 0x5d7284), 'scale'),
    driedShrimp: tagMat(makeBandTimber(0xc86442), 'scale'),
    driedFishTail: tagMat(makeBandTimber(0x9a8262), 'scale'),
    scallopPearl: tagMat(makeBandStone(0xede6d8, 0xd8c8b6), 'glaze'),
    darkIron: tagMat(makeBandTimber(0x32363c), 'iron'),
    brass: tagMat(paint('metal', 0xcfa044), 'brass'),
    lamp: tagMat(() => 0xffda86, 'emissive_rune'),
  };

  const glassSpecs = [];
  buildHarborSeafoodStall(g, pal, glassSpecs, isFar);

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

  // 14 Blue-White & Ochre-Red Harbor Canvas Awning Strips, Valances & Market Pennants (`clothParts`)
  const clothRaw = [
    // Front sloped blue-white sail-canvas awning panels (6)
    { gx: A + 12, gy: PLATE - 8, gz: D + 11, size: [0.70, 1.35], tint: 0x2f688a, rot: [-1.12, 0, 0], phase: 0.1 },
    { gx: A + 34, gy: PLATE - 8, gz: D + 11, size: [0.70, 1.35], tint: 0xe8e0cc, rot: [-1.12, 0, 0], phase: 0.5 },
    { gx: MID - 11, gy: PLATE - 8, gz: D + 11, size: [0.70, 1.35], tint: 0x2f688a, rot: [-1.12, 0, 0], phase: 0.9 },
    { gx: MID + 11, gy: PLATE - 8, gz: D + 11, size: [0.70, 1.35], tint: 0xe8e0cc, rot: [-1.12, 0, 0], phase: 1.3 },
    { gx: B - 34, gy: PLATE - 8, gz: D + 11, size: [0.70, 1.35], tint: 0x2f688a, rot: [-1.12, 0, 0], phase: 1.7 },
    { gx: B - 12, gy: PLATE - 8, gz: D + 11, size: [0.70, 1.35], tint: 0xe8e0cc, rot: [-1.12, 0, 0], phase: 2.1 },
    // Front ochre-red weathered canvas scalloped valances (2)
    { gx: A + 24, gy: PLATE - 15, gz: D + 19, size: [0.70, 0.55], tint: 0xa84634, phase: 0.3 },
    { gx: B - 24, gy: PLATE - 15, gz: D + 19, size: [0.70, 0.55], tint: 0xa84634, phase: 1.4 },
    // Left quay market pennants (2)
    { gx: A - 8, gy: PLATE - 14, gz: PARTITION_Z + 14, size: [0.68, 1.5], tint: 0x2f688a, rot: [0, 1.570796, 0], phase: 0.6 },
    { gx: A - 8, gy: PLATE - 14, gz: D - 10, size: [0.68, 1.5], tint: 0xa84634, rot: [0, 1.570796, 0], phase: 1.8 },
    // Right quay market pennants (2)
    { gx: B + 8, gy: PLATE - 14, gz: PARTITION_Z + 14, size: [0.68, 1.5], tint: 0xa84634, rot: [0, 1.570796, 0], phase: 0.8 },
    { gx: B + 8, gy: PLATE - 14, gz: D - 10, size: [0.68, 1.5], tint: 0x2f688a, rot: [0, 1.570796, 0], phase: 2.2 },
    // Rear harbor guild pennant streamers (2)
    { gx: MID - 24, gy: PLATE - 10, gz: C - 8, size: [0.65, 1.45], tint: 0x2f688a, phase: 1.0 },
    { gx: MID + 24, gy: PLATE - 10, gz: C - 8, size: [0.65, 1.45], tint: 0xe8e0cc, phase: 2.4 },
  ];

  const clothParts = Object.freeze(
    clothRaw.map((cp) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(cp.gx), mapper.toY(cp.gy), mapper.toZ(cp.gz)]),
        ...(cp.rot ? { rotation: Object.freeze([...cp.rot]) } : {}),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: 'top',
        amplitude: 0.14,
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.5625},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":3.6625},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.5625},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-0.9909,"y":0,"z":0.1781},"yaw":3.1416},"contactLocal":{"position":{"x":-0.9909,"y":0,"z":-0.5719},"yaw":3.1416},"exitLocal":{"position":{"x":-0.9909,"y":0,"z":0.1781},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":0.9909,"y":0,"z":0.0137},"yaw":3.1416},"contactLocal":{"position":{"x":0.9909,"y":0,"z":-0.6862},"yaw":3.1416},"exitLocal":{"position":{"x":0.9909,"y":0,"z":0.0137},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":3.4625},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":2.6125},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":3.4625},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,3.6625]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-0.9909,0,-0.5719],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[0.9909,0,-0.6862],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,2.6125]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.2376,9.1125,8.425],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.0083,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.7214,"z":0,"hx":1.8649,"hz":2.8975,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.9049,"z":0,"hx":1.6814,"hz":2.8975,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.7889,0,0],[1.0642,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.7214,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.9049,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.0083,"z":0,"hx":1.578,"hz":2.8975,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.618,"z":0,"hx":1.9684,"hz":2.8975,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.2193,0,0],[0.6338,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.0083,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.618,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c6_homeland_harbor_canvas_seafood_stall_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c6_homeland_harbor_canvas_seafood_stall_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
