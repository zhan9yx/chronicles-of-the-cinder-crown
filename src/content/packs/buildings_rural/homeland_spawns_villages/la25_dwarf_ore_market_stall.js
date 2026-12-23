/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/la25_dwarf_ore_market_stall.js
 * Session 4 LA25 #4 - Dwarf Mountain Ore Assay Market Stall (`c6_homeland_dwarf_ore_market_stall`).
 *
 * V3 Mastercraft 1-story Dwarf granite-plinth & heavy-timber ore market stall (`VS = 1/16m`, `GRADE = 14`, `minY = -0.875m`):
 * - Solid stepped granite & basalt ashlar foundation platform, front steps, and exterior ore-bin
 *   pedestals grounded 100% down to gy = 0.
 * - Front semi-open timber-beam trading arcade with heavy oak ore display counters, brass assay
 *   balance scale, segmented chalcopyrite/flint/whetstone trays, woven ore baskets, and cantilevered
 *   timber awning rafters carrying woven guild awning cloth (`clothParts`).
 * - Rear riveted iron-banded granite ore storage vault connected by an interior doorway, featuring
 *   through-wall glazed clerestory and inspection windows (`glassPanes`) and warm miner lanterns
 *   (`emissive_lamp`).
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

export const entryId = 'c6_homeland_dwarf_ore_market_stall';

const VS = 1 / 16; // 0.0625m exact binary lattice
const GRADE = 14; // 14 * 0.0625m = 0.875m grounded stone foundation -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);
const PLATE = 78; // Main front eave plate (64 cells = 4.0m)

// Main 1-story stall & rear vault footprint
const A = 28;
const B = 152;
const C = 28;
const D = 120;
const MID = Math.floor((A + B) / 2); // 90
const PARTITION_Z = 68; // Divides rear locked ore vault (C..68) from front assay arcade (68..D)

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
      id: 'ore_assay_trading_gallery',
      name: '前侧矿石检秤与陈列交易廊',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'dwarf_ore_market_arcade',
    }),
    Object.freeze({
      id: 'ironclad_ore_vault_room',
      name: '后侧铁皮上锁储矿间',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'dwarf_ore_storage_vault',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'dwarf_ore_market_stall',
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

function makeBandStone(baseHex) {
  return paint('ashlar', baseHex); // dwarf_granite_masonry
}

function makeBandTimber(baseHex) {
  return paint('timber', baseHex); // market_stall_timber
}

function makeBandSlate(baseHex) {
  return paint('tile', baseHex); // copper_rimmed_slate_roof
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

function placeLantern(g, x, y, z, pal) {
  fillRegion(g, x - 1, y + 3, z - 1, x + 1, y + 4, z + 1, pal.darkIron, MAT_METAL);
  fillRegion(g, x - 1, y, z - 1, x + 1, y + 2, z + 1, pal.lamp, MAT_LAMP);
  fillRegion(g, x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, pal.brass, MAT_METAL);
}

/**
 * Carve a deep-recessed iron-framed dwarf assay window along a Z-facing wall.
 */
function carveAssayWindowZ(g, opts) {
  const { zWall, wx, wy, dirZ, halfW, height, pal, glassSpecs, isFar, hoodProj = 4 } = opts;
  const zIn0 = dirZ > 0 ? zWall - 5 : zWall;
  const zIn1 = dirZ > 0 ? zWall : zWall + 5;
  const zOut1 = zWall + dirZ;
  const zOut2 = zWall + dirZ * 2;

  clearRegion(g, wx - halfW, wy, zIn0, wx + halfW, wy + height, zIn1);

  // Heavy chamfered granite sill & corbels
  fillRegion(g, wx - halfW - 3, wy - 2, zWall, wx + halfW + 3, wy - 1, zWall + dirZ * 3, pal.graniteTrim);
  fillRegion(g, wx - halfW - 2, wy - 5, zWall, wx - halfW, wy - 3, zWall + dirZ * 2, pal.darkBasalt);
  fillRegion(g, wx + halfW, wy - 5, zWall, wx + halfW + 2, wy - 3, zWall + dirZ * 2, pal.darkBasalt);

  // Riveted stone & iron jambs
  fillRegion(g, wx - halfW - 2, wy, zWall, wx - halfW - 1, wy + height + 1, zOut2, pal.graniteTrim);
  fillRegion(g, wx + halfW + 1, wy, zWall, wx + halfW + 2, wy + height + 1, zOut2, pal.graniteTrim);

  // Projecting stone lintel & copper drip hood
  fillRegion(g, wx - halfW - 3, wy + height + 1, zWall, wx + halfW + 3, wy + height + 3, zWall + dirZ * hoodProj, pal.darkBasalt);
  fillRegion(g, wx - halfW - 4, wy + height + 4, zWall, wx + halfW + 4, wy + height + 4, zWall + dirZ * (hoodProj + 1), pal.copperRoof, MAT_METAL);

  if (!isFar) {
    // Forged iron security bars & cross-mullion
    fillRegion(g, wx, wy, zOut1, wx, wy + height, zOut1, pal.darkIron, MAT_METAL);
    fillRegion(g, wx - halfW, wy + Math.floor(height * 0.5), zOut1, wx + halfW, wy + Math.floor(height * 0.5), zOut1, pal.darkIron, MAT_METAL);
  }

  glassSpecs.push({
    cellX: wx + 0.5,
    cellY: wy + height * 0.5 + 0.5,
    cellZ: zWall - dirZ * 1.5,
    wCells: halfW * 2 - 1,
    hCells: height - 1,
    rot: [0, 0, 0],
    tint: 0xd8eaf2,
  });
}

/**
 * Carve a deep-recessed iron-framed dwarf assay window along an X-facing wall.
 */
function carveAssayWindowX(g, opts) {
  const { xWall, wy, wz, dirX, halfD, height, pal, glassSpecs, isFar, hoodProj = 4 } = opts;
  const xIn0 = dirX > 0 ? xWall - 5 : xWall;
  const xIn1 = dirX > 0 ? xWall : xWall + 5;
  const xOut1 = xWall + dirX;
  const xOut2 = xWall + dirX * 2;

  clearRegion(g, xIn0, wy, wz - halfD, xIn1, wy + height, wz + halfD);

  // Heavy granite sill & corbels
  fillRegion(g, xWall, wy - 2, wz - halfD - 3, xWall + dirX * 3, wy - 1, wz + halfD + 3, pal.graniteTrim);
  fillRegion(g, xWall, wy - 5, wz - halfD - 2, xWall + dirX * 2, wy - 3, wz - halfD, pal.darkBasalt);
  fillRegion(g, xWall, wy - 5, wz + halfD, xWall + dirX * 2, wy - 3, wz + halfD + 2, pal.darkBasalt);

  // Jambs
  fillRegion(g, xWall, wy, wz - halfD - 2, xOut2, wy + height + 1, wz - halfD - 1, pal.graniteTrim);
  fillRegion(g, xWall, wy, wz + halfD + 1, xOut2, wy + height + 1, wz + halfD + 2, pal.graniteTrim);

  // Projecting lintel & copper drip hood
  fillRegion(g, xWall, wy + height + 1, wz - halfD - 3, xWall + dirX * hoodProj, wy + height + 3, wz + halfD + 3, pal.darkBasalt);
  fillRegion(g, xWall, wy + height + 4, wz - halfD - 4, xWall + dirX * (hoodProj + 1), wy + height + 4, wz + halfD + 4, pal.copperRoof, MAT_METAL);

  if (!isFar) {
    fillRegion(g, xOut1, wy, wz, xOut1, wy + height, wz, pal.darkIron, MAT_METAL);
    fillRegion(g, xOut1, wy + Math.floor(height * 0.5), wz - halfD, xOut1, wy + Math.floor(height * 0.5), wz + halfD, pal.darkIron, MAT_METAL);
  }

  glassSpecs.push({
    cellX: xWall - dirX * 1.5,
    cellY: wy + height * 0.5 + 0.5,
    cellZ: wz + 0.5,
    wCells: halfD * 2 - 1,
    hCells: height - 1,
    rot: [0, Math.PI * 0.5, 0],
    tint: 0xd8eaf2,
  });
}

function placeOreBasket(g, cx, y0, cz, oreColor, pal) {
  fillRegion(g, cx - 3, y0, cz - 3, cx + 3, y0 + 5, cz + 3, pal.basketWicker);
  fillRegion(g, cx - 4, y0 + 2, cz - 4, cx + 4, y0 + 2, cz + 4, pal.darkIron, MAT_METAL);
  fillRegion(g, cx - 4, y0 + 5, cz - 4, cx + 4, y0 + 5, cz + 4, pal.oakTrim);
  fillRegion(g, cx - 2, y0 + 5, cz - 2, cx + 2, y0 + 7, cz + 2, oreColor);
  fillRegion(g, cx - 1, y0 + 8, cz - 1, cx + 1, y0 + 8, cz + 1, oreColor);
}

function buildDwarfOreMarketStall(g, pal, glassSpecs, isFar) {
  const wallT = 4;

  /* ==========================================================================
   * 1. SOLID STEPPED GRANITE & BASALT FOUNDATION PLATFORM (gy = 0 .. GRADE - 1)
   * ======================================================================== */
  fillRegion(g, A - 10, 0, C - 8, B + 10, 5, D + 10, pal.darkBasalt);
  fillRegion(g, A - 6, 6, C - 5, B + 6, GRADE - 2, D + 6, pal.granitePlinth);
  fillRegion(g, A - 7, GRADE - 1, C - 6, B + 7, GRADE - 1, D + 7, pal.graniteTrim);
  fillRegion(g, A, GRADE - 1, C, B, GRADE - 1, D, pal.flagstone);

  // Broad front stone steps descending from front trading arcade to plaza
  fillRegion(g, MID - 26, 0, D + 7, MID + 26, 9, D + 12, pal.granitePlinth);
  fillRegion(g, MID - 28, 0, D + 13, MID + 28, 5, D + 18, pal.darkBasalt);
  fillRegion(g, MID - 30, 0, D + 7, MID - 26, GRADE + 3, D + 18, pal.graniteTrim);
  fillRegion(g, MID + 26, 0, D + 7, MID + 30, GRADE + 3, D + 18, pal.graniteTrim);
  fillRegion(g, MID - 30, GRADE + 4, D + 8, MID - 26, GRADE + 4, D + 17, pal.copperRoof, MAT_METAL);
  fillRegion(g, MID + 26, GRADE + 4, D + 8, MID + 30, GRADE + 4, D + 17, pal.copperRoof, MAT_METAL);

  /* ==========================================================================
   * 2. REAR IRON-CLAD ORE VAULT & FRONT HEAVY-TIMBER TRADING ARCADE ENVELOPE
   * ======================================================================== */
  // Rear stone vault walls (C..PARTITION_Z)
  fillRegion(g, A, GRADE, C, B, PLATE + 12, C + wallT - 1, pal.graniteWall);
  fillRegion(g, A, GRADE, C, A + wallT - 1, PLATE + 6, PARTITION_Z, pal.graniteWall);
  fillRegion(g, B - wallT + 1, GRADE, C, B, PLATE + 6, PARTITION_Z, pal.graniteWall);

  // Interior partition wall separating locked rear ore vault from front assay arcade
  fillRegion(g, A + wallT, GRADE, PARTITION_Z - 2, B - wallT, PLATE + 4, PARTITION_Z + 1, pal.graniteWall);
  clearRegion(g, MID - 10, GRADE, PARTITION_Z - 3, MID + 10, GRADE + 35, PARTITION_Z + 2);
  fillRegion(g, MID - 12, GRADE, PARTITION_Z - 3, MID - 11, GRADE + 37, PARTITION_Z + 2, pal.darkIron, MAT_METAL);
  fillRegion(g, MID + 11, GRADE, PARTITION_Z - 3, MID + 12, GRADE + 37, PARTITION_Z + 2, pal.darkIron, MAT_METAL);
  fillRegion(g, MID - 12, GRADE + 36, PARTITION_Z - 3, MID + 12, GRADE + 38, PARTITION_Z + 2, pal.darkIron, MAT_METAL);

  // Front half (z = PARTITION_Z..D): Dwarf stone knee-walls + heavy timber piers
  fillRegion(g, A, GRADE, PARTITION_Z, A + wallT - 1, GRADE + 18, D, pal.granitePlinth);
  fillRegion(g, A - 2, GRADE + 19, PARTITION_Z, A + wallT + 2, GRADE + 21, D, pal.oakPlank);
  fillRegion(g, B - wallT + 1, GRADE, PARTITION_Z, B, GRADE + 18, D, pal.granitePlinth);
  fillRegion(g, B - wallT - 2, GRADE + 19, PARTITION_Z, B + 2, GRADE + 21, D, pal.oakPlank);

  // Front masonry wing-walls flanking the central open arcade entry
  fillRegion(g, A, GRADE, D - wallT + 1, MID - 16, GRADE + 18, D, pal.granitePlinth);
  fillRegion(g, MID + 16, GRADE, D - wallT + 1, B, GRADE + 18, D, pal.granitePlinth);

  // Upper timber frieze & beam-headers on Front, Left, and Right arcade spans
  fillRegion(g, A - 2, PLATE - 10, D - wallT, B + 2, PLATE, D + 2, pal.darkOak);
  fillRegion(g, A - 2, PLATE - 10, PARTITION_Z, A + wallT, PLATE + 4, D, pal.darkOak);
  fillRegion(g, B - wallT, PLATE - 10, PARTITION_Z, B + 2, PLATE + 4, D, pal.darkOak);

  // Riveted horizontal iron vault security straps across rear & side vault walls
  for (const bandY of [GRADE + 12, GRADE + 34, GRADE + 54]) {
    fillRegion(g, A - 1, bandY, C - 2, B + 1, bandY + 2, C, pal.darkIron, MAT_METAL);
    fillRegion(g, A - 2, bandY, C - 1, A, bandY + 2, PARTITION_Z + 1, pal.darkIron, MAT_METAL);
    fillRegion(g, B, bandY, C - 1, B + 2, bandY + 2, PARTITION_Z + 1, pal.darkIron, MAT_METAL);
  }

  /* ==========================================================================
   * 3. ARCHITECTURAL RELIEF: STEPPED GRANITE BUTTRESSES & FRONT VOUSSOIR ARCH
   * ======================================================================== */
  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  const stoneHex = pal.graniteTrim(MID, 24, D);
  const trimHex = pal.darkBasalt(MID, 10, D);
  const jointHex = pal.granitePlinth(MID, 32, D);
  const keyHex = pal.brass(MID, 54, D);

  // Rear vault stepped granite buttresses (corners + 3 intermediate bays -> blankM < 1.2m)
  for (const bx of [A, A + 31, MID, B - 31, B]) {
    steppedPier(rearStamp, {
      center: bx,
      base: 0,
      spring: PLATE + 4,
      half: 3,
      stone: stoneHex,
      trim: trimHex,
    });
  }

  // Front corner & mid-entry stepped granite/timber piers
  for (const fx of [A, B]) {
    steppedPier(frontStamp, {
      center: fx,
      base: 0,
      spring: PLATE,
      half: 3,
      stone: stoneHex,
      trim: trimHex,
    });
    fillRegion(g, fx - 4, PLATE - 6, D - 3, fx + 4, PLATE - 4, D + 4, pal.copperRoof, MAT_METAL);
  }
  for (const px of [MID - 17, MID + 17]) {
    fillRegion(g, px - 3, 0, D - 3, px + 3, GRADE + 14, D + 3, pal.graniteTrim);
    fillRegion(g, px - 2, GRADE + 15, D - 2, px + 2, PLATE, D + 2, pal.darkOak);
    fillRegion(g, px - 3, GRADE + 15, D - 3, px + 3, GRADE + 17, D + 3, pal.darkIron, MAT_METAL);
    fillRegion(g, px - 3, PLATE - 5, D - 3, px + 3, PLATE - 3, D + 3, pal.copperRoof, MAT_METAL);
  }

  // Diagonal timber knee-braces at front & rear corners
  for (const [px, pz, sx, sz] of [
    [A, C, 1, 1],
    [B, C, -1, 1],
    [A, D, 1, -1],
    [B, D, -1, -1],
  ]) {
    for (let s = 0; s < 10; s += 1) {
      fillRegion(
        g,
        px + sx * (2 + s) - 1,
        PLATE - 14 + s,
        pz + sz * 2 - 1,
        px + sx * (2 + s) + 1,
        PLATE - 12 + s,
        pz + sz * 2 + 1,
        pal.oakBeam
      );
    }
  }

  // Left & Right side stepped granite buttresses (C, PARTITION_Z, mid-arcade, D)
  const sidePierZs = [C, PARTITION_Z, Math.floor((PARTITION_Z + D) * 0.5), D];
  for (const pz of sidePierZs) {
    steppedPier(leftStamp, {
      center: pz,
      base: 0,
      spring: PLATE - 2,
      half: 3,
      stone: stoneHex,
      trim: trimHex,
    });
    steppedPier(rightStamp, {
      center: pz,
      base: 0,
      spring: PLATE - 2,
      half: 3,
      stone: stoneHex,
      trim: trimHex,
    });
  }

  // Front dwarf voussoir arch-ring with brass keystone over central trading entrance
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 28,
    radius: 15,
    thickness: 4,
    depth: 4,
    stone: pal.oakBeam(MID, 44, D),
    joint: jointHex,
    key: keyHex,
  });

  /* ==========================================================================
   * 4. THROUGH-WALL GLAZED WINDOWS (16 REAL glassPanes across all 4 facades)
   * ======================================================================== */
  // Rear vault (z = C): 4 deep-recessed iron-barred assay clerestory windows
  const rearWinXs = [A + 15, A + 46, B - 46, B - 15];
  for (const wx of rearWinXs) {
    carveAssayWindowZ(g, {
      zWall: C,
      wx,
      wy: GRADE + 26,
      dirZ: -1,
      halfW: 7,
      height: 20,
      pal,
      glassSpecs,
      isFar,
      hoodProj: 5,
    });
  }

  // Left facade (x = A): 2 rear-vault glazed windows + 2 upper arcade clerestory transoms
  for (const wz of [C + 14, C + 30]) {
    carveAssayWindowX(g, {
      xWall: A,
      wy: GRADE + 24,
      wz,
      dirX: -1,
      halfD: 6,
      height: 20,
      pal,
      glassSpecs,
      isFar,
      hoodProj: 4,
    });
  }
  for (const wz of [PARTITION_Z + 13, D - 14]) {
    carveAssayWindowX(g, {
      xWall: A,
      wy: PLATE - 22,
      wz,
      dirX: -1,
      halfD: 8,
      height: 12,
      pal,
      glassSpecs,
      isFar,
      hoodProj: 4,
    });
  }

  // Right facade (x = B): 2 rear-vault glazed windows + 2 upper arcade clerestory transoms
  for (const wz of [C + 14, C + 30]) {
    carveAssayWindowX(g, {
      xWall: B,
      wy: GRADE + 24,
      wz,
      dirX: 1,
      halfD: 6,
      height: 20,
      pal,
      glassSpecs,
      isFar,
      hoodProj: 4,
    });
  }
  for (const wz of [PARTITION_Z + 13, D - 14]) {
    carveAssayWindowX(g, {
      xWall: B,
      wy: PLATE - 22,
      wz,
      dirX: 1,
      halfD: 8,
      height: 12,
      pal,
      glassSpecs,
      isFar,
      hoodProj: 4,
    });
  }

  // Front facade (z = D): 2 upper lantern-transom display windows over the left & right counters
  for (const wx of [A + 22, B - 22]) {
    carveAssayWindowZ(g, {
      zWall: D,
      wx,
      wy: PLATE - 22,
      dirZ: 1,
      halfW: 11,
      height: 11,
      pal,
      glassSpecs,
      isFar,
      hoodProj: 4,
    });
  }

  // Roof clerestory dormer windows on front high-ridge face (2 panes -> total 16 glassPanes)
  for (const wx of [MID - 24, MID + 24]) {
    fillRegion(g, wx - 10, PLATE + 8, PARTITION_Z - 4, wx + 10, PLATE + 24, PARTITION_Z + 4, pal.darkOak);
    clearRegion(g, wx - 7, PLATE + 11, PARTITION_Z - 5, wx + 7, PLATE + 21, PARTITION_Z + 5);
    fillRegion(g, wx - 11, PLATE + 24, PARTITION_Z - 5, wx + 11, PLATE + 26, PARTITION_Z + 7, pal.copperRoof, MAT_METAL);
    glassSpecs.push({
      cellX: wx + 0.5,
      cellY: PLATE + 16.5,
      cellZ: PARTITION_Z + 2.5,
      wCells: 13,
      hCells: 9,
      rot: [0, 0, 0],
      tint: 0xd8eaf2,
    });
  }

  /* ==========================================================================
   * 5. ORE DISPLAY COUNTERS, BRASS ASSAY SCALES, ORE BASKETS & WALKABLE INTERIOR
   * ======================================================================== */
  fillRegion(g, A + 5, GRADE + 18, D - 10, MID - 20, GRADE + 20, D + 5, pal.oakPlank);
  for (const cx of [A + 10, A + 24, MID - 24]) {
    fillRegion(g, cx - 1, GRADE + 10, D + 1, cx + 1, GRADE + 17, D + 4, pal.graniteTrim);
  }
  fillRegion(g, MID + 20, GRADE + 18, D - 10, B - 5, GRADE + 20, D + 5, pal.oakPlank);
  for (const cx of [MID + 24, B - 24, B - 10]) {
    fillRegion(g, cx - 1, GRADE + 10, D + 1, cx + 1, GRADE + 17, D + 4, pal.graniteTrim);
  }

  if (!isFar) {
    // Segmented ore assay trays on Front-Left counter: Chalcopyrite, Flint, Whetstone
    fillRegion(g, A + 8, GRADE + 21, D - 7, A + 18, GRADE + 23, D + 2, pal.darkOak);
    fillRegion(g, A + 9, GRADE + 22, D - 6, A + 17, GRADE + 25, D + 1, pal.chalcopyrite);
    fillRegion(g, A + 21, GRADE + 21, D - 7, A + 31, GRADE + 23, D + 2, pal.darkOak);
    fillRegion(g, A + 22, GRADE + 22, D - 6, A + 30, GRADE + 25, D + 1, pal.flintOre);
    fillRegion(g, A + 34, GRADE + 21, D - 7, MID - 22, GRADE + 23, D + 2, pal.darkOak);
    fillRegion(g, A + 35, GRADE + 22, D - 6, MID - 23, GRADE + 24, D + 1, pal.whetstone);

    // Front-Right counter: Dwarf Brass Assay Balance Scale + Ore Sample Bins
    const scaleX = MID + 31;
    const scaleZ = D - 2;
    fillRegion(g, scaleX - 3, GRADE + 21, scaleZ - 3, scaleX + 3, GRADE + 22, scaleZ + 3, pal.brass, MAT_METAL);
    fillRegion(g, scaleX - 1, GRADE + 23, scaleZ - 1, scaleX + 1, GRADE + 38, scaleZ + 1, pal.brass, MAT_METAL);
    fillRegion(g, scaleX - 10, GRADE + 37, scaleZ, scaleX + 10, GRADE + 38, scaleZ, pal.brass, MAT_METAL);
    for (const side of [-9, 9]) {
      fillRegion(g, scaleX + side, GRADE + 28, scaleZ, scaleX + side, GRADE + 36, scaleZ, pal.darkIron, MAT_METAL);
      fillRegion(g, scaleX + side - 3, GRADE + 26, scaleZ - 3, scaleX + side + 3, GRADE + 27, scaleZ + 3, pal.brass, MAT_METAL);
    }
    fillRegion(g, scaleX - 10, GRADE + 28, scaleZ - 1, scaleX - 8, GRADE + 29, scaleZ + 1, pal.chalcopyrite);
    fillRegion(g, scaleX + 8, GRADE + 28, scaleZ - 1, scaleX + 10, GRADE + 30, scaleZ + 1, pal.darkIron, MAT_METAL);

    fillRegion(g, B - 19, GRADE + 21, D - 7, B - 7, GRADE + 23, D + 2, pal.darkOak);
    fillRegion(g, B - 18, GRADE + 22, D - 6, B - 8, GRADE + 25, D + 1, pal.ironOre);

    // Woven ore baskets inside arcade & flanking steps
    placeOreBasket(g, A + 14, GRADE, D - 18, pal.chalcopyrite, pal);
    placeOreBasket(g, B - 14, GRADE, D - 18, pal.ironOre, pal);
    placeOreBasket(g, MID - 22, GRADE, D + 3, pal.flintOre, pal);
    placeOreBasket(g, MID + 22, GRADE, D + 3, pal.whetstone, pal);

    // Interior rear vault storage racks & locked ore chests (walkable central aisle clear)
    for (const sideX of [A + 8, B - 18]) {
      fillRegion(g, sideX, GRADE, C + 8, sideX + 10, GRADE + 12, C + 28, pal.darkOak);
      fillRegion(g, sideX + 1, GRADE + 13, C + 9, sideX + 9, GRADE + 16, C + 17, pal.chalcopyrite);
      fillRegion(g, sideX + 1, GRADE + 13, C + 19, sideX + 9, GRADE + 16, C + 27, pal.ironOre);
      fillRegion(g, sideX, GRADE + 18, C + 8, sideX + 10, GRADE + 20, C + 28, pal.oakPlank);
      fillRegion(g, sideX + 2, GRADE + 21, C + 10, sideX + 8, GRADE + 25, C + 26, pal.whetstone);
    }

    // Exterior Left side: Grounded granite ore-bin & ore basket
    fillRegion(g, A - 11, 0, C + 12, A - 3, GRADE + 10, C + 32, pal.granitePlinth);
    fillRegion(g, A - 10, GRADE + 11, C + 14, A - 4, GRADE + 15, C + 30, pal.ironOre);
    placeOreBasket(g, A - 8, GRADE, PARTITION_Z + 12, pal.chalcopyrite, pal);
    // Exterior Right side: Grounded whetstone grinding trough & ore basket
    fillRegion(g, B + 3, 0, C + 12, B + 11, GRADE + 10, C + 32, pal.granitePlinth);
    fillRegion(g, B + 4, GRADE + 11, C + 15, B + 10, GRADE + 14, C + 29, pal.whetstone);
    placeOreBasket(g, B + 8, GRADE, PARTITION_Z + 12, pal.flintOre, pal);
    // Exterior Rear: Grounded stone loading bench & twin ore crates
    fillRegion(g, MID - 20, 0, C - 10, MID + 20, GRADE + 6, C - 3, pal.granitePlinth);
    fillRegion(g, MID - 16, GRADE + 7, C - 9, MID - 4, GRADE + 15, C - 4, pal.oakPlank);
    fillRegion(g, MID + 4, GRADE + 7, C - 9, MID + 16, GRADE + 15, C - 4, pal.oakPlank);
    fillRegion(g, MID - 16, GRADE + 11, C - 10, MID - 4, GRADE + 12, C - 4, pal.darkIron, MAT_METAL);
    fillRegion(g, MID + 4, GRADE + 11, C - 10, MID + 16, GRADE + 12, C - 4, pal.darkIron, MAT_METAL);
  }

  /* ==========================================================================
   * 6. CANTILEVERED TIMBER AWNING RAFTERS & STEPPED DWARF SLATE-COPPER ROOF
   * ======================================================================== */
  for (let rx = A - 4; rx <= B + 4; rx += 12) {
    for (let dz = 0; dz <= 18; dz += 1) {
      const ry = PLATE - 4 - Math.floor(dz * 0.45);
      fillRegion(g, rx - 1, ry - 1, D + dz, rx + 1, ry + 1, D + dz, pal.darkOak);
    }
  }
  fillRegion(g, A - 6, PLATE - 13, D + 17, B + 6, PLATE - 10, D + 19, pal.oakBeam);
  fillRegion(g, A - 6, PLATE - 10, D + 17, B + 6, PLATE - 9, D + 19, pal.copperRoof, MAT_METAL);

  // Warm guiding mining lanterns under front awning & side bays
  placeLantern(g, MID - 18, PLATE - 20, D + 14, pal);
  placeLantern(g, MID + 18, PLATE - 20, D + 14, pal);
  placeLantern(g, A - 6, PLATE - 18, PARTITION_Z + 18, pal);
  placeLantern(g, B + 6, PLATE - 18, PARTITION_Z + 18, pal);
  placeLantern(g, MID, PLATE - 16, C - 6, pal);

  // Stepped Dwarf Lean-To / Clerestory Gable Roof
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
    const endBoost = (x <= A + 2 || x >= B - 2) ? 2 : 0;
    return PLATE + 12 + Math.round(t * 22) + endBoost;
  }

  for (let z = C - 10; z <= D + 10; z += 1) {
    for (let x = A - overX; x <= B + overX; x += 1) {
      const h = roofY(x, z);
      const low = Math.min(h - 2, roofY(x - 1, z), roofY(x, z - 1));
      const isEdge = x === A - overX || x === B + overX || z === C - 10 || z === D + 10;
      const isRidge = Math.abs(z - (C + 18)) <= 2;
      for (let y = low; y <= h; y += 1) {
        if (isRidge) {
          g.set(x, y, z, pal.copperRoof(x, y, z), MAT_METAL);
        } else if (isEdge) {
          g.set(x, y, z, pal.darkOak(x, y, z));
        } else {
          g.set(x, y, z, pal.slateRoof(x, y, z));
        }
      }
    }
  }

  // Fill gable masonry triangles on Left (x = A) and Right (x = B) up to roof soffit
  for (let z = C; z <= PARTITION_Z; z += 1) {
    const h = roofY(A + 4, z) - 1;
    fillRegion(g, A, PLATE + 4, z, A + wallT - 1, h, z, pal.graniteWall);
    fillRegion(g, B - wallT + 1, PLATE + 4, z, B, h, z, pal.graniteWall);
  }
  // Copper-capped dwarf ventilation chimney/cupola on the rear vault ridge
  const chimX = MID + 32;
  const chimZ = C + 18;
  fillRegion(g, chimX - 5, PLATE + 24, chimZ - 5, chimX + 5, PLATE + 46, chimZ + 5, pal.darkBasalt);
  fillRegion(g, chimX - 6, PLATE + 47, chimZ - 6, chimX + 6, PLATE + 49, chimZ + 6, pal.graniteTrim);
  fillRegion(g, chimX - 4, PLATE + 50, chimZ - 4, chimX + 4, PLATE + 54, chimZ + 4, pal.copperRoof, MAT_METAL);

  // Guarantee central front doorway & walkway remain 100% unobstructed
  fillRegion(g, MID - 14, 0, D - 4, MID + 14, GRADE - 1, D + 10, pal.flagstone);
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
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const pal = {
    darkBasalt: makeBandStone(0x474a50, 0x383b41),
    granitePlinth: makeBandStone(0x63676e, 0x52565d),
    graniteWall: makeBandStone(0x7c8087, 0x6b7077),
    graniteTrim: makeBandStone(0x9599a0, 0x82868e),
    flagstone: makeBandStone(0x6c7077, 0x5d6168),
    darkOak: makeBandTimber(0x4d3522),
    oakBeam: makeBandTimber(0x65452a),
    oakPlank: makeBandTimber(0x825937),
    oakTrim: makeBandTimber(0x996b42),
    basketWicker: makeBandTimber(0xa9824f),
    slateRoof: makeBandSlate(0x46515c, 0x3b6e64),
    copperRoof: makeBandTimber(0x4a8275),
    darkIron: makeBandTimber(0x32363c),
    brass: makeBandTimber(0xcfa044),
    chalcopyrite: makeBandStone(0xd4a438, 0x9b6d22),
    flintOre: makeBandStone(0x3b4048, 0x262a30),
    whetstone: makeBandStone(0xc9c2b2, 0xb2aa98),
    ironOre: makeBandStone(0x765042, 0x5c3c32),
    lamp: () => 0xffda86,
  };

  const glassSpecs = [];
  buildDwarfOreMarketStall(g, pal, glassSpecs, isFar);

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

  // 12 Woven Dwarf Guild Awning Canopies, Valances & Market Banners (`clothParts`)
  const clothRaw = [
    // Front sloped awning canopy strips (6 alternating rust-red & ochre-gold panels)
    { gx: A + 12, gy: PLATE - 8, gz: D + 11, size: [1.35, 1.35], tint: 0xa63c2e, rot: [-1.12, 0, 0], phase: 0.1 },
    { gx: A + 34, gy: PLATE - 8, gz: D + 11, size: [1.35, 1.35], tint: 0xd09236, rot: [-1.12, 0, 0], phase: 0.5 },
    { gx: MID - 11, gy: PLATE - 8, gz: D + 11, size: [1.35, 1.35], tint: 0xa63c2e, rot: [-1.12, 0, 0], phase: 0.9 },
    { gx: MID + 11, gy: PLATE - 8, gz: D + 11, size: [1.35, 1.35], tint: 0xd09236, rot: [-1.12, 0, 0], phase: 1.3 },
    { gx: B - 34, gy: PLATE - 8, gz: D + 11, size: [1.35, 1.35], tint: 0xa63c2e, rot: [-1.12, 0, 0], phase: 1.7 },
    { gx: B - 12, gy: PLATE - 8, gz: D + 11, size: [1.35, 1.35], tint: 0xd09236, rot: [-1.12, 0, 0], phase: 2.1 },
    // Front hanging awning scalloped valances (2)
    { gx: A + 24, gy: PLATE - 15, gz: D + 19, size: [1.6, 0.55], tint: 0x3b6e64, phase: 0.3 },
    { gx: B - 24, gy: PLATE - 15, gz: D + 19, size: [1.6, 0.55], tint: 0x3b6e64, phase: 1.4 },
    // Side market pennants & assay guild banners (4)
    { gx: A - 8, gy: PLATE - 14, gz: PARTITION_Z + 14, size: [0.68, 1.45], tint: 0xa63c2e, rot: [0, 1.570796, 0], phase: 0.6 },
    { gx: A - 8, gy: PLATE - 14, gz: D - 10, size: [0.68, 1.45], tint: 0xd09236, rot: [0, 1.570796, 0], phase: 1.8 },
    { gx: B + 8, gy: PLATE - 14, gz: PARTITION_Z + 14, size: [0.68, 1.45], tint: 0xd09236, rot: [0, 1.570796, 0], phase: 0.8 },
    { gx: B + 8, gy: PLATE - 14, gz: D - 10, size: [0.68, 1.45], tint: 0xa63c2e, rot: [0, 1.570796, 0], phase: 2.2 },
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

  // Strict Rule 3 foundation Y-offset directly on handle.object3D.buffers[i].positions[k + 1]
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.5625},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":3.6625},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.5625},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-0.9778,"y":0,"z":0.1781},"yaw":3.1416},"contactLocal":{"position":{"x":-0.9778,"y":0,"z":-0.5719},"yaw":3.1416},"exitLocal":{"position":{"x":-0.9778,"y":0,"z":0.1781},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":0.9778,"y":0,"z":1.0931},"yaw":3.1416},"contactLocal":{"position":{"x":0.9778,"y":0,"z":0.3431},"yaw":3.1416},"exitLocal":{"position":{"x":0.9778,"y":0,"z":1.0931},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":0.9778,"y":0,"z":0.0137},"yaw":3.1416},"contactLocal":{"position":{"x":0.9778,"y":0,"z":-0.6862},"yaw":3.1416},"exitLocal":{"position":{"x":0.9778,"y":0,"z":0.0137},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,3.6625]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-0.9778,0,-0.5719],"domain":"carpentry"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[0.9778,0,0.3431]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[0.9778,0,-0.6862],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.1126,9.1125,8.425],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.9817,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_loading_bay","floorId":0,"kind":"hall","x":-1.6986,"z":0,"hx":1.8402,"hz":2.8975,"floorY":0,"ceiling":3.25},{"roomId":"f0_cargo_store","floorId":0,"kind":"storage","x":1.8802,"z":0,"hx":1.6586,"hz":2.8975,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_loading_bay","to":"f0_cargo_store","points":[[-0.7785,0,0],[1.0509,0,0]]}],"targets":[{"id":"target_f0_loading_bay","kind":"room","at":[-1.6986,0,0]},{"id":"target_f0_cargo_store","kind":"room","at":[1.8802,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_loading_bay"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_loading_bay","floorId":0,"kind":"hall","x":-1.9817,"z":0,"hx":1.5571,"hz":2.8975,"floorY":0,"ceiling":3.25},{"roomId":"f0_cargo_store","floorId":0,"kind":"storage","x":1.5971,"z":0,"hx":1.9418,"hz":2.8975,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_loading_bay","to":"f0_cargo_store","points":[[-1.2031,0,0],[0.6262,0,0]]}],"targets":[{"id":"target_f0_loading_bay","kind":"room","at":[-1.9817,0,0]},{"id":"target_f0_cargo_store","kind":"room","at":[1.5971,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_loading_bay"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
