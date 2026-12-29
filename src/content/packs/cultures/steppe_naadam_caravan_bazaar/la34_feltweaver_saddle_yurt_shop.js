/**
 * @file src/content/packs/cultures/steppe_naadam_caravan_bazaar/la34_feltweaver_saddle_yurt_shop.js
 * Session 4 LA34 #9 - Steppe Feltweaver & Saddle Yurt Shop (`c4_sk_prem_feltweaver_saddle_yurt_shop`).
 *
 * V3 Mastercraft 1-story Steppe Golden-Horde painted-timber & felt yurt workshop (`VS = 1/16m`, `GRADE = 14`, `minY = -0.875m`):
 * - Solid octagonal-ring cut-stone plinth, timber pier footings, front entry steps, and exterior
 *   craft-rack stone pedestals grounded 100% down to gy = 0.
 * - Painted crimson-and-gold timber framing over thick cream/gold-patterned felt yurt walls,
 *   carved painted-wood front entrance portico, exterior wooden saddle display racks and felt-rolling
 *   cylinder frame, domed felt roof crowned by an open central toono smoke-vent skylight directly
 *   above a clean empty central stone hearth (`facilities.hearths`, zero static fire or smoke voxels).
 * - 16 hanging steppe brocade tapestries and bazaar banners (`clothParts`, `pin: 'top'`), 18 carved-wood
 *   lattice through-wall windows (`glassPanes`), and brass-bell warm hanging lanterns (`emissive_lamp`).
 * - Walkable interior featuring felt-rolling workbench, carved leather saddle racks, merchant counter,
 *   and unobstructed central hearth aisle.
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

export const entryId = 'c4_sk_prem_feltweaver_saddle_yurt_shop';

const VS = 1 / 16; // 0.0625m exact binary lattice
const GRADE = 14; // 14 * 0.0625m = 0.875m grounded stone plinth -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);
const PLATE = 80; // Main yurt eave ring height (66 cells = 4.125m)

// Main 1-story octagonal-circular yurt wall envelope
const A = 26;
const B = 154;
const C = 26;
const D = 154;
const MID = Math.floor((A + B) / 2); // 90
const MID_Z = Math.floor((C + D) / 2); // 90

const GRID_W = 180;
const GRID_H = 156;
const GRID_D = 180;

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

const STORY1_M = +((PLATE - GRADE) * VS).toFixed(6); // 4.125m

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
      id: 'yurt_feltweaver_workshop_floor',
      name: '金帐织毡工台与中央火塘主厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'steppe_yurt_workshop',
    }),
    Object.freeze({
      id: 'caravan_saddle_counter_alcove',
      name: '北侧皮鞍陈列与商坊结算区',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'steppe_saddle_counter',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'feltweaver_saddle_yurt_shop',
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

function makePatternFelt(ivoryHex, goldHex) {
  const vi = makeMicroVariants(ivoryHex);
  const g = goldHex & 0xf8f8f8;
  return (x, y, z) => {
    const bx = Math.floor(x / 8);
    const by = Math.floor(y / 8);
    const bz = Math.floor(z / 8);
    if (by % 3 === 1 && ((bx + bz) & 1) === 0) return g;
    const h = (((bx * 73856093) ^ (by * 19349663) ^ (bz * 83492791)) >>> 0);
    return vi[h & 3];
  };
}

function fillRegion(g, x0, y0, z0, x1, y1, z1, colorFn, mat = 'ashlar') {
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

function placeBellLantern(g, x, y, z, pal) {
  fillRegion(g, x - 1, y + 3, z - 1, x + 1, y + 4, z + 1, pal.brass, MAT_METAL);
  fillRegion(g, x - 1, y, z - 1, x + 1, y + 2, z + 1, pal.lamp, MAT_LAMP);
  fillRegion(g, x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, pal.brass, MAT_METAL);
  fillRegion(g, x, y - 2, z, x, y - 2, z, pal.goldTrim, MAT_METAL);
}

/**
 * Carve a carved painted-wood lattice window along a Z-facing yurt wall.
 */
function carveYurtWindowZ(g, opts) {
  const { zWall, wx, wy, dirZ, halfW, height, pal, glassSpecs, isFar } = opts;
  const zIn0 = dirZ > 0 ? zWall - 5 : zWall;
  const zIn1 = dirZ > 0 ? zWall : zWall + 5;
  const zOut1 = zWall + dirZ;
  const zOut2 = zWall + dirZ * 2;

  clearRegion(g, wx - halfW, wy, zIn0, wx + halfW, wy + height, zIn1);

  // Carved crimson & gold sill + corbels
  fillRegion(g, wx - halfW - 3, wy - 2, zWall, wx + halfW + 3, wy - 1, zWall + dirZ * 3, pal.crimsonWood, 'timber');
  fillRegion(g, wx - halfW - 2, wy - 5, zWall, wx - halfW, wy - 3, zWall + dirZ * 2, pal.darkTimber, 'timber');
  fillRegion(g, wx + halfW, wy - 5, zWall, wx + halfW + 2, wy - 3, zWall + dirZ * 2, pal.darkTimber, 'timber');

  // Carved jambs & projecting gilded-eave window hood
  fillRegion(g, wx - halfW - 2, wy, zWall, wx - halfW - 1, wy + height + 1, zOut2, pal.crimsonWood, 'timber');
  fillRegion(g, wx + halfW + 1, wy, zWall, wx + halfW + 2, wy + height + 1, zOut2, pal.crimsonWood, 'timber');
  fillRegion(g, wx - halfW - 3, wy + height + 1, zWall, wx + halfW + 3, wy + height + 3, zWall + dirZ * 4, pal.crimsonWood, 'timber');
  fillRegion(g, wx - halfW - 4, wy + height + 4, zWall, wx + halfW + 4, wy + height + 4, zWall + dirZ * 5, pal.goldTrim, MAT_METAL);

  if (!isFar) {
    // Khana diamond-inspired cross-lattice wood mullions
    fillRegion(g, wx, wy, zOut1, wx, wy + height, zOut1, pal.crimsonWood, 'timber');
    fillRegion(g, wx - halfW, wy + Math.floor(height * 0.5), zOut1, wx + halfW, wy + Math.floor(height * 0.5), zOut1, pal.crimsonWood, 'timber');
  }

  glassSpecs.push({
    cellX: wx + 0.5,
    cellY: wy + height * 0.5 + 0.5,
    cellZ: zWall - dirZ * 1.5,
    wCells: halfW * 2 - 1,
    hCells: height - 1,
    rot: [0, 0, 0],
    tint: 0xfff3d4,
  });
}

/**
 * Carve a carved painted-wood lattice window along an X-facing yurt wall.
 */
function carveYurtWindowX(g, opts) {
  const { xWall, wy, wz, dirX, halfD, height, pal, glassSpecs, isFar } = opts;
  const xIn0 = dirX > 0 ? xWall - 5 : xWall;
  const xIn1 = dirX > 0 ? xWall : xWall + 5;
  const xOut1 = xWall + dirX;
  const xOut2 = xWall + dirX * 2;

  clearRegion(g, xIn0, wy, wz - halfD, xIn1, wy + height, wz + halfD);

  fillRegion(g, xWall, wy - 2, wz - halfD - 3, xWall + dirX * 3, wy - 1, wz + halfD + 3, pal.crimsonWood, 'timber');
  fillRegion(g, xWall, wy - 5, wz - halfD - 2, xWall + dirX * 2, wy - 3, wz - halfD, pal.darkTimber, 'timber');
  fillRegion(g, xWall, wy - 5, wz + halfD, xWall + dirX * 2, wy - 3, wz + halfD + 2, pal.darkTimber, 'timber');

  fillRegion(g, xWall, wy, wz - halfD - 2, xOut2, wy + height + 1, wz - halfD - 1, pal.crimsonWood, 'timber');
  fillRegion(g, xWall, wy, wz + halfD + 1, xOut2, wy + height + 1, wz + halfD + 2, pal.crimsonWood, 'timber');
  fillRegion(g, xWall, wy + height + 1, wz - halfD - 3, xWall + dirX * 4, wy + height + 3, wz + halfD + 3, pal.crimsonWood, 'timber');
  fillRegion(g, xWall, wy + height + 4, wz - halfD - 4, xWall + dirX * 5, wy + height + 4, wz + halfD + 4, pal.goldTrim, MAT_METAL);

  if (!isFar) {
    fillRegion(g, xOut1, wy, wz, xOut1, wy + height, wz, pal.crimsonWood, 'timber');
    fillRegion(g, xOut1, wy + Math.floor(height * 0.5), wz - halfD, xOut1, wy + Math.floor(height * 0.5), wz + halfD, pal.crimsonWood, 'timber');
  }

  glassSpecs.push({
    cellX: xWall - dirX * 1.5,
    cellY: wy + height * 0.5 + 0.5,
    cellZ: wz + 0.5,
    wCells: halfD * 2 - 1,
    hCells: height - 1,
    rot: [0, Math.PI * 0.5, 0],
    tint: 0xfff3d4,
  });
}

function placeSaddleRack(g, cx, y0, cz, pal) {
  // Heavy wooden sawhorse saddle rack holding an embossed crimson & brass steppe saddle
  fillRegion(g, cx - 6, y0, cz - 2, cx - 5, y0 + 13, cz + 2, pal.darkTimber, 'timber');
  fillRegion(g, cx + 5, y0, cz - 2, cx + 6, y0 + 13, cz + 2, pal.darkTimber, 'timber');
  fillRegion(g, cx - 7, y0 + 12, cz - 1, cx + 7, y0 + 14, cz + 1, pal.birchTimber, 'timber');
  // Saddle cantle, pommel & leather flaps
  fillRegion(g, cx - 4, y0 + 14, cz - 3, cx + 4, y0 + 17, cz + 3, pal.saddleLeather, 'fur');
  fillRegion(g, cx - 5, y0 + 17, cz - 2, cx - 3, y0 + 20, cz + 2, pal.crimsonWood, 'timber');
  fillRegion(g, cx + 3, y0 + 17, cz - 2, cx + 5, y0 + 19, cz + 2, pal.crimsonWood, 'timber');
  fillRegion(g, cx - 2, y0 + 15, cz - 4, cx + 2, y0 + 16, cz + 4, pal.brass, MAT_METAL);
}

function buildFeltweaverYurtShop(g, pal, glassSpecs, isFar) {
  const wallT = 4;

  /* ==========================================================================
   * 1. GROUNDED OCTAGONAL-RING CUT-STONE PLINTH & ENTRY STEPS (gy = 0 .. GRADE - 1)
   * ======================================================================== */
  const outerR = 72;
  for (let z = C - 10; z <= D + 10; z += 1) {
    for (let x = A - 10; x <= B + 10; x += 1) {
      const dx = Math.abs(x - MID);
      const dz = Math.abs(z - MID_Z);
      // Chamfered octagonal silhouette enclosing the A..B, C..D cardinal yurt walls
      if (dx + dz <= outerR + 46) {
        g.set(x, 0, z, 0x6b604d, 'ashlar');
        for (let y = 1; y <= 5; y += 1) {
          g.set(x, y, z, pal.baseStone(x, y, z), 'ashlar');
        }
        if (dx + dz <= outerR + 40 && x >= A - 6 && x <= B + 6 && z >= C - 6 && z <= D + 6) {
          for (let y = 6; y <= GRADE - 2; y += 1) {
            g.set(x, y, z, pal.steppeStone(x, y, z), 'ashlar');
          }
          g.set(x, GRADE - 1, z, pal.stoneTrim(x, GRADE - 1, z), 'ashlar');
        }
      }
    }
  }
  // Interior warm wooden floor & crimson woven carpet runner
  fillRegion(g, A + 3, GRADE - 1, C + 3, B - 3, GRADE - 1, D - 3, pal.floorTimber, 'timber');
  fillRegion(g, MID - 24, GRADE - 1, C + 18, MID + 24, GRADE - 1, D - 10, pal.crimsonCarpet, 'fabric');

  // Broad front cut-stone porch steps down to gy = 0
  fillRegion(g, MID - 22, 0, D + 7, MID + 22, 9, D + 13, pal.steppeStone);
  fillRegion(g, MID - 24, 0, D + 14, MID + 24, 5, D + 19, pal.baseStone);
  fillRegion(g, MID - 26, 0, D + 7, MID - 22, GRADE + 4, D + 19, pal.stoneTrim);
  fillRegion(g, MID + 22, 0, D + 7, MID + 26, GRADE + 4, D + 19, pal.stoneTrim);

  /* ==========================================================================
   * 2. GOLDEN-PATTERNED FELT YURT WALLS & PAINTED CRIMSON-GOLD TIMBER FRAME
   * ======================================================================== */
  fillRegion(g, A, GRADE, D - wallT + 1, B, PLATE, D, pal.patternedFelt, 'fur');
  fillRegion(g, A, GRADE, C, B, PLATE, C + wallT - 1, pal.patternedFelt, 'fur');
  fillRegion(g, A, GRADE, C, A + wallT - 1, PLATE, D, pal.patternedFelt, 'fur');
  fillRegion(g, B - wallT + 1, GRADE, C, B, PLATE, D, pal.patternedFelt, 'fur');

  // Horizontal crimson-lacquer & gilded khana compression bands wrapping all 4 faces
  for (const by of [GRADE + 10, GRADE + 36, PLATE - 6, PLATE - 1]) {
    const mat = by === PLATE - 6 ? MAT_METAL : 'timber';
    const col = by === PLATE - 6 ? pal.goldTrim : pal.crimsonWood;
    fillRegion(g, A - 2, by, D - 1, B + 2, by + 2, D + 2, col, mat);
    fillRegion(g, A - 2, by, C - 2, B + 2, by + 2, C + 1, col, mat);
    fillRegion(g, A - 2, by, C - 2, A + 1, by + 2, D + 2, col, mat);
    fillRegion(g, B - 1, by, C - 2, B + 2, by + 2, D + 2, col, mat);
  }

  /* ==========================================================================
   * 3. ARCHITECTURAL RELIEF: STEPPED TIMBER/STONE PIERS & CARVED PORTICO ARCH
   * ======================================================================== */
  const wrapMat = (s, m = 'timber') => (u0, v0, d0, u1, v1, d1, c, k = m) => s(u0, v0, d0, u1, v1, d1, c, k);
  const frontStamp = wrapMat(wallFrame(g, 'front', D));
  const rearStamp = wrapMat(wallFrame(g, 'rear', C));
  const leftStamp = wrapMat(wallFrame(g, 'left', A));
  const rightStamp = wrapMat(wallFrame(g, 'right', B));

  const stoneHex = pal.crimsonWood(MID, 28, D);
  const trimHex = pal.stoneTrim(MID, 10, D);
  const jointHex = pal.birchTimber(MID, 32, D);
  const keyHex = pal.goldTrim(MID, 54, D);

  // 5 stepped piers per cardinal wall (corners + 3 bays -> deep relief & blankM < 1.2m)
  for (const fx of [A, A + 32, B - 32, B]) {
    steppedPier(frontStamp, { center: fx, base: 0, spring: PLATE - 2, half: 3, stone: stoneHex, trim: trimHex });
  }
  for (const rx of [A, A + 32, MID, B - 32, B]) {
    steppedPier(rearStamp, { center: rx, base: 0, spring: PLATE - 2, half: 3, stone: stoneHex, trim: trimHex });
  }
  for (const lz of [C, C + 32, MID_Z, D - 32, D]) {
    steppedPier(leftStamp, { center: lz, base: 0, spring: PLATE - 2, half: 3, stone: stoneHex, trim: trimHex });
  }
  for (const rz of [C, C + 32, MID_Z, D - 32, D]) {
    steppedPier(rightStamp, { center: rz, base: 0, spring: PLATE - 2, half: 3, stone: stoneHex, trim: trimHex });
  }

  // Carved Painted-Wood Entrance Portico (z = D .. D + 14) & Main Arched Doorway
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
  // Portico twin crimson columns grounded to gy = 0 + gilded gable canopy
  for (const px of [MID - 19, MID + 19]) {
    fillRegion(g, px - 3, 0, D + 9, px + 3, GRADE + 8, D + 15, pal.stoneTrim);
    fillRegion(g, px - 2, GRADE + 9, D + 10, px + 2, PLATE - 10, D + 14, pal.crimsonWood, 'timber');
    fillRegion(g, px - 3, PLATE - 12, D + 9, px + 3, PLATE - 10, D + 15, pal.goldTrim, MAT_METAL);
  }
  fillRegion(g, MID - 22, PLATE - 10, D + 1, MID + 22, PLATE - 7, D + 16, pal.crimsonWood, 'timber');
  for (let dy = 0; dy <= 10; dy += 1) {
    const hw = Math.max(2, 22 - dy * 2);
    fillRegion(g, MID - hw, PLATE - 6 + dy, D + 2, MID + hw, PLATE - 6 + dy, D + 16, pal.goldenDome, 'fur');
  }
  fillRegion(g, MID, PLATE + 5, D + 14, MID, PLATE + 13, D + 14, pal.brass, MAT_METAL);

  /* ==========================================================================
   * 4. CARVED WOOD-LATTICE GLAZED WINDOWS (18 REAL glassPanes across 4 faces + crown)
   * ======================================================================== */
  const winY = GRADE + 20;

  // Front (z = D): 4 windows (2 lower flanking portico + 2 upper clerestory)
  for (const wx of [A + 16, B - 16]) {
    carveYurtWindowZ(g, { zWall: D, wx, wy: winY, dirZ: 1, halfW: 7, height: 20, pal, glassSpecs, isFar });
    carveYurtWindowZ(g, { zWall: D, wx, wy: PLATE - 20, dirZ: 1, halfW: 7, height: 11, pal, glassSpecs, isFar });
  }
  // Rear (z = C): 4 carved windows
  for (const wx of [A + 16, A + 48, B - 48, B - 16]) {
    carveYurtWindowZ(g, { zWall: C, wx, wy: winY, dirZ: -1, halfW: 7, height: 22, pal, glassSpecs, isFar });
  }
  // Left (x = A): 4 carved windows
  for (const wz of [C + 16, C + 48, D - 48, D - 16]) {
    carveYurtWindowX(g, { xWall: A, wy: winY, wz, dirX: -1, halfD: 7, height: 22, pal, glassSpecs, isFar });
  }
  // Right (x = B): 4 carved windows
  for (const wz of [C + 16, C + 48, D - 48, D - 16]) {
    carveYurtWindowX(g, { xWall: B, wy: winY, wz, dirX: 1, halfD: 7, height: 22, pal, glassSpecs, isFar });
  }

  /* ==========================================================================
   * 5. EXTERIOR SADDLE RACKS, FELT-ROLLING FRAME & WALKABLE YURT INTERIOR
   * ======================================================================== */
  // Central Clean Empty Stone Hearth directly below open Toono smoke-vent skylight (ZERO static fire!)
  for (let z = MID_Z - 9; z <= MID_Z + 9; z += 1) {
    for (let x = MID - 9; x <= MID + 9; x += 1) {
      const r2 = (x - MID) * (x - MID) + (z - MID_Z) * (z - MID_Z);
      if (r2 <= 81 && r2 >= 36) {
        fillRegion(g, x, GRADE, z, x, GRADE + 5, z, pal.steppeStone);
        g.set(x, GRADE + 6, z, pal.stoneTrim(x, GRADE + 6, z), 'ashlar');
      } else if (r2 < 36) {
        g.set(x, GRADE - 1, z, pal.baseStone(x, GRADE - 1, z), 'ashlar');
      }
    }
  }

  if (!isFar) {
    // Exterior Front-Left & Front-Right Wooden Saddle Display Racks (grounded plinths)
    fillRegion(g, A + 6, 0, D + 2, A + 26, GRADE - 1, D + 12, pal.steppeStone);
    placeSaddleRack(g, A + 16, GRADE, D + 7, pal);
    fillRegion(g, B - 26, 0, D + 2, B - 6, GRADE - 1, D + 12, pal.steppeStone);
    placeSaddleRack(g, B - 16, GRADE, D + 7, pal);

    // Exterior Left Facade: Felt-Rolling Cylinder Frame (织毡滚筒架) on grounded stone piers
    fillRegion(g, A - 12, 0, MID_Z - 18, A - 4, GRADE + 2, MID_Z + 18, pal.steppeStone);
    fillRegion(g, A - 9, GRADE + 3, MID_Z - 14, A - 7, GRADE + 26, MID_Z - 12, pal.darkTimber, 'timber');
    fillRegion(g, A - 9, GRADE + 3, MID_Z + 12, A - 7, GRADE + 26, MID_Z + 14, pal.darkTimber, 'timber');
    // Horizontal felt roller beams with rolled cream & indigo felt cylinders
    fillRegion(g, A - 10, GRADE + 14, MID_Z - 11, A - 6, GRADE + 18, MID_Z + 11, pal.ivoryFelt, 'fur');
    fillRegion(g, A - 10, GRADE + 22, MID_Z - 11, A - 6, GRADE + 26, MID_Z + 11, pal.indigoWool, 'fabric');

    // Exterior Right Facade: Dyed Wool-Skein & Bridle Rack on grounded stone plinth
    fillRegion(g, B + 4, 0, MID_Z - 18, B + 12, GRADE + 2, MID_Z + 18, pal.steppeStone);
    fillRegion(g, B + 7, GRADE + 3, MID_Z - 14, B + 9, GRADE + 28, MID_Z - 12, pal.darkTimber, 'timber');
    fillRegion(g, B + 7, GRADE + 3, MID_Z + 12, B + 9, GRADE + 28, MID_Z + 14, pal.darkTimber, 'timber');
    fillRegion(g, B + 7, GRADE + 26, MID_Z - 13, B + 9, GRADE + 28, MID_Z + 13, pal.crimsonWood, 'timber');
    fillRegion(g, B + 7, GRADE + 14, MID_Z - 9, B + 9, GRADE + 25, MID_Z - 3, pal.crimsonCarpet, 'fabric');
    fillRegion(g, B + 7, GRADE + 14, MID_Z + 3, B + 9, GRADE + 25, MID_Z + 9, pal.goldTrim, MAT_METAL);

    // Exterior Rear: Wool-Bale Stone Loading Bench (grounded to gy = 0)
    fillRegion(g, MID - 20, 0, C - 10, MID + 20, GRADE + 5, C - 3, pal.steppeStone);
    fillRegion(g, MID - 16, GRADE + 6, C - 9, MID - 4, GRADE + 14, C - 4, pal.ivoryFelt, 'fur');
    fillRegion(g, MID + 4, GRADE + 6, C - 9, MID + 16, GRADE + 14, C - 4, pal.indigoWool, 'fabric');

    // Interior West Arc: Heavy Timber Felt-Rolling Workbench (织毡工台)
    fillRegion(g, A + 10, GRADE, MID_Z - 20, A + 24, GRADE + 11, MID_Z + 20, pal.darkTimber, 'timber');
    fillRegion(g, A + 9, GRADE + 12, MID_Z - 21, A + 25, GRADE + 14, MID_Z + 21, pal.birchTimber, 'timber');
    fillRegion(g, A + 13, GRADE + 15, MID_Z - 14, A + 21, GRADE + 18, MID_Z + 14, pal.ivoryFelt, 'fur');

    // Interior East Arc: Twin Carved Leather Saddle Stands (皮鞍架)
    placeSaddleRack(g, B - 18, GRADE, MID_Z - 14, pal);
    placeSaddleRack(g, B - 18, GRADE, MID_Z + 14, pal);

    // Interior North Alcove: Merchant Ledger & Saddle-Fitting Counter
    fillRegion(g, MID - 24, GRADE, C + 10, MID + 24, GRADE + 14, C + 20, pal.crimsonWood, 'timber');
    fillRegion(g, MID - 25, GRADE + 15, C + 9, MID + 25, GRADE + 17, C + 21, pal.birchTimber, 'timber');
  }

  /* ==========================================================================
   * 6. DOMED GOLDEN-FELT YURT ROOF & OPEN CENTRAL TOONO SMOKE-VENT SKYLIGHT
   * ======================================================================== */
  const over = 8;
  const maxR = (B - A) * 0.5 + over; // 72
  const toonoR = 11; // Open central smoke-vent radius (22 cells = 1.375m clear skylight!)

  function domeY(x, z) {
    const dx = Math.abs(x - MID);
    const dz = Math.abs(z - MID_Z);
    const r = Math.sqrt(dx * dx + dz * dz);
    const t = Math.max(0, 1 - r / (maxR * 1.15));
    return PLATE + 1 + Math.round(54 * Math.pow(t, 0.85));
  }

  for (let z = C - over; z <= D + over; z += 1) {
    for (let x = A - over; x <= B + over; x += 1) {
      const dx = Math.abs(x - MID);
      const dz = Math.abs(z - MID_Z);
      const r = Math.sqrt(dx * dx + dz * dz);
      // Leave central Toono skylight completely OPEN for smoke ventilation!
      if (r < toonoR) continue;
      const h = domeY(x, z);
      const insideWall = x >= A && x <= B && z >= C && z <= D;
      const low = insideWall
        ? PLATE
        : Math.min(h, domeY(x - 1, z), domeY(x + 1, z), domeY(x, z - 1), domeY(x, z + 1));
      const isEave = x === A - over || x === B + over || z === C - over || z === D + over;
      const angle = Math.atan2(z - MID_Z, x - MID);
      const isRib = Math.abs(Math.sin(angle * 8)) < 0.08;
      const onToonoShaft = insideWall && r < toonoR + 2;
      for (let y = low; y <= h; y += 1) {
        if (isEave) {
          g.set(x, y, z, pal.crimsonWood(x, y, z), 'timber');
        } else if (y === h) {
          if (isRib) {
            g.set(x, y, z, pal.goldTrim(x, y, z), MAT_METAL);
          } else {
            g.set(x, y, z, pal.goldenDome(x, y, z), 'fur');
          }
        } else if (insideWall && y === PLATE) {
          g.set(x, y, z, pal.birchTimber(x, y, z), 'timber');
        } else if (onToonoShaft) {
          g.set(x, y, z, pal.crimsonWood(x, y, z), 'timber');
        } else if (insideWall) {
          // Invisible sealed attic core (eliminates hidden curved underside faces)
          g.set(x, y, z, 0xc4a474, 'timber');
        } else {
          g.set(x, y, z, pal.goldenDome(x, y, z), 'fur');
        }
      }
    }
  }

  // Raised Crimson & Gold Toono Crown Ring (y = 132 .. 146) with 2 Clerestory Glass Panes (-> 18 total)
  const toonoY0 = 132;
  const toonoY1 = 146;
  for (let z = MID_Z - 14; z <= MID_Z + 14; z += 1) {
    for (let x = MID - 14; x <= MID + 14; x += 1) {
      const r = Math.sqrt((x - MID) * (x - MID) + (z - MID_Z) * (z - MID_Z));
      if (r >= toonoR && r <= 14) {
        fillRegion(g, x, toonoY0, z, x, toonoY1, z, pal.crimsonWood, 'timber');
        g.set(x, toonoY1 + 1, z, pal.goldTrim(x, toonoY1 + 1, z), MAT_METAL);
      }
    }
  }
  // Open front & rear clerestory vents in crown collar + 2 glassPanes while keeping top 100% open!
  clearRegion(g, MID - 6, toonoY0 + 3, MID_Z - 15, MID + 6, toonoY1 - 2, MID_Z + 15);
  glassSpecs.push({
    cellX: MID + 0.5,
    cellY: toonoY0 + 8.5,
    cellZ: MID_Z + 12.5,
    wCells: 11,
    hCells: 8,
    rot: [0, 0, 0],
    tint: 0xfff3d4,
  });
  glassSpecs.push({
    cellX: MID + 0.5,
    cellY: toonoY0 + 8.5,
    cellZ: MID_Z - 12.5,
    wCells: 11,
    hCells: 8,
    rot: [0, 0, 0],
    tint: 0xfff3d4,
  });

  // Ensure vertical smoke flue from central hearth through Toono crown is 100% unobstructed
  clearRegion(g, MID - 5, GRADE + 1, MID_Z - 5, MID + 5, GRID_H - 1, MID_Z + 5);

  // Brass-Bell Warm Hanging Lanterns (`emissive_lamp`)
  placeBellLantern(g, MID - 19, GRADE + 38, D + 14, pal);
  placeBellLantern(g, MID + 19, GRADE + 38, D + 14, pal);
  placeBellLantern(g, A + 32, PLATE - 14, D + 6, pal);
  placeBellLantern(g, B - 32, PLATE - 14, D + 6, pal);
  placeBellLantern(g, MID, PLATE - 14, C - 6, pal);
  placeBellLantern(g, A - 6, PLATE - 14, MID_Z, pal);
  placeBellLantern(g, B + 6, PLATE - 14, MID_Z, pal);

  // Guarantee main entrance doorway & threshold stay 100% clear
  fillRegion(g, MID - 14, 0, D - 5, MID + 14, GRADE - 1, D + 12, pal.floorTimber, 'timber');
  clearRegion(g, MID - 14, GRADE, D - 6, MID + 14, GRADE + 37, D + 14);

  // Unify completely invisible underground footing underside (y = 0) for clean greedy meshing
  for (let z = 0; z < g.dimZ; z += 1) {
    const zOff = z * g.dimX;
    for (let x = 0; x < g.dimX; x += 1) {
      if (g.cells[zOff + x] !== 0) g.set(x, 0, z, 0x6b604d, 'ashlar');
    }
  }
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isFar = (ctx.lodLevel ?? 0) >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Semantic surface shaders (default 1-voxel paint() sampling)
  const pal = {
    baseStone: paint('ashlar', 0x7c705c),       // stone_masonry
    steppeStone: paint('ashlar', 0xa6967a),     // stone_masonry
    stoneTrim: paint('ashlar', 0xc4b598),       // stone_masonry
    floorTimber: paint('timber', 0x8c623a),     // timber_floor
    darkTimber: paint('timber', 0x523420),      // timber_frame
    birchTimber: paint('timber', 0xc4a474),     // timber_birch
    crimsonWood: paint('timber', 0x8e2824),     // lacquered_timber
    crimsonCarpet: paint('silk', 0x9e2f2a),     // woven_carpet
    saddleLeather: paint('fur', 0x6e3820),      // saddle_leather
    ivoryFelt: paint('fur', 0xede4ce),          // wool_felt
    patternedFelt: paint('plaster', 0xede4ce),  // patterned_felt_wall
    goldenDome: paint('fur', 0xe4d4b0),         // felt_dome_roof
    indigoWool: paint('silk', 0x324f78),        // dyed_wool
    goldTrim: paint('metal', 0xd8a83c),         // forged_metal
    brass: paint('metal', 0xd2a442),            // forged_metal
    lamp: () => 0xffdf8c,                       // emissive_lamp
  };

  const glassSpecs = [];
  buildFeltweaverYurtShop(g, pal, glassSpecs, isFar);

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
        id: 'yurt_central_stone_hearth',
        kind: 'steppe_yurt_hearth',
        position: Object.freeze([
          mapper.toX(MID),
          mapper.toY(GRADE + 2),
          mapper.toZ(MID_Z),
        ]),
        flueTop: Object.freeze([
          mapper.toX(MID),
          mapper.toY(147),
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

  // 16 Steppe Brocade Tapestries, Doorway Valances & Bazaar Banners (`clothParts`, `pin: 'top'`)
  const clothRaw = [
    // Front portico banners & brocade tapestries (4)
    { gx: MID - 22, gy: PLATE - 8, gz: D + 17, size: [0.68, 1.8], tint: 0x9e2f2a, phase: 0.1 },
    { gx: MID + 22, gy: PLATE - 8, gz: D + 17, size: [0.68, 1.8], tint: 0xd4a03a, phase: 0.7 },
    { gx: A + 32, gy: PLATE - 8, gz: D + 6, size: [0.70, 1.75], tint: 0x324f78, phase: 1.3 },
    { gx: B - 32, gy: PLATE - 8, gz: D + 6, size: [0.70, 1.75], tint: 0x9e2f2a, phase: 1.9 },
    // Rear brocade tapestries & bazaar streamers (4)
    { gx: A + 32, gy: PLATE - 8, gz: C - 6, size: [0.70, 1.75], tint: 0xd4a03a, phase: 0.3 },
    { gx: MID - 16, gy: PLATE - 8, gz: C - 6, size: [0.70, 1.75], tint: 0x9e2f2a, phase: 0.9 },
    { gx: MID + 16, gy: PLATE - 8, gz: C - 6, size: [0.70, 1.75], tint: 0x324f78, phase: 1.5 },
    { gx: B - 32, gy: PLATE - 8, gz: C - 6, size: [0.70, 1.75], tint: 0xd4a03a, phase: 2.1 },
    // Left facade hanging woven felt tapestries (4)
    { gx: A - 6, gy: PLATE - 8, gz: C + 32, size: [0.70, 1.75], tint: 0x9e2f2a, rot: [0, 1.570796, 0], phase: 0.4 },
    { gx: A - 6, gy: PLATE - 8, gz: MID_Z - 14, size: [0.70, 1.75], tint: 0xd4a03a, rot: [0, 1.570796, 0], phase: 1.0 },
    { gx: A - 6, gy: PLATE - 8, gz: MID_Z + 14, size: [0.70, 1.75], tint: 0x324f78, rot: [0, 1.570796, 0], phase: 1.6 },
    { gx: A - 6, gy: PLATE - 8, gz: D - 32, size: [0.70, 1.75], tint: 0x9e2f2a, rot: [0, 1.570796, 0], phase: 2.2 },
    // Right facade hanging woven felt tapestries (4)
    { gx: B + 6, gy: PLATE - 8, gz: C + 32, size: [0.70, 1.75], tint: 0x324f78, rot: [0, 1.570796, 0], phase: 0.5 },
    { gx: B + 6, gy: PLATE - 8, gz: MID_Z - 14, size: [0.70, 1.75], tint: 0x9e2f2a, rot: [0, 1.570796, 0], phase: 1.1 },
    { gx: B + 6, gy: PLATE - 8, gz: MID_Z + 14, size: [0.70, 1.75], tint: 0xd4a03a, rot: [0, 1.570796, 0], phase: 1.7 },
    { gx: B + 6, gy: PLATE - 8, gz: D - 32, size: [0.70, 1.75], tint: 0x324f78, rot: [0, 1.570796, 0], phase: 2.3 },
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
  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.375,8.375,9.875],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.75,"hz":3.95,"floorY":0,"ceiling":7.1187}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":-1.7125,"z":0,"hx":2.0375,"hz":3.95,"floorY":0,"ceiling":7.1187},{"roomId":"main_zone_alcove","floorId":0,"floorY":0,"ceiling":7.1187,"kind":"alcove","x":2.1625,"z":0,"hx":1.5875,"hz":3.95}],"connectors":[{"id":"door_alt_main_zone_alcove","kind":"doorway","from":"main_zone","to":"main_zone_alcove","points":[[-0.49,0,0],[1.21,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.7125,0,0]},{"id":"main_zone_alcove_target","kind":"room","at":[2.1625,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};


export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'yurt_portal_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.5 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'yurt_craft_trade',
      kind: 'station',
      domain: 'yurt_workshop',
      socket: 'yurt_portal_station',
      at: Object.freeze([0, 0, 3.9]),
    }),
  ]),
});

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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.atomicSpec = atomicSpec;
    handle.kineticParts = [];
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
