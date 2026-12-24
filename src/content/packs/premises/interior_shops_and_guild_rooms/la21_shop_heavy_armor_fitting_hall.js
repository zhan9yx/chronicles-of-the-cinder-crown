/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/la21_shop_heavy_armor_fitting_hall.js
 * LA21 Seat 8 Dedicated Mastercraft Architecture Module:
 * `c8_shop_heavy_armor_fitting_hall` (Heavy Armor Fitting Hall / 重甲试穿厅与甲胄工坊)
 *
 * Signature Copperanvil Armored Outfitter and Forge-Fitting Hall Architecture:
 *  1. Grounded Dark-Granite Plinth & Iron-Banded Vaulted Portal: 16-cell (-1.00m) solid granite
 *     foundation skirt with zero ground-offset drift (`bufMinY = bounds.min.y = -1.00m`,
 *     `groundOffsetY = 0`), heavy flagged granite floor built for full-plate armor, vaulted
 *     front archway with open iron-strapped oak doors, and twin projecting iron-framed showcase
 *     bay windows displaying standing steel plate-armor mannequins.
 *  2. Cantilevered Wrought-Iron Helm-and-Shield Signboard & Guild Banners: projecting forged-iron
 *     shop sign bracket holding a sculpted knight helm and heater shield, paired with crimson-and-
 *     cream armorers guild banners and fitting-booth drapes (`clothParts`).
 *  3. West Armor-Repair Forge with Continuous Hollow Chimney Flue & Dry Quenching Trough: battered
 *     granite and brick repair-forge chimney stack carrying an unobstructed hollow smoke bore
 *     from the 1F forge hearth straight out the open iron-banded crown at +10.25m, plus a clean
 *     dry-carved granite quenching trough beside the anvil (zero baked water voxels; exact
 *     coordinates registered in `spec.waterBasin` and `interiorMeta.waterBasins`).
 *  4. Four-Facade True 3D Relief & Passable Two-Story Fitting Gallery: four-way jettied 2F
 *     half-timbered gallery on oak corbels, stepped slate gable roof with twin front and rear
 *     dormers, East delivery porch and 2F inspection balcony, deeply recessed iron-framed windows
 *     (`glassPanes`), 1F fitting dais with bronze mirror, armor racks, and a solid interior
 *     staircase rising to the 2F knight armor display gallery.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * Mithril, zero smooth Three.js primitives, zero baked water voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_shop_heavy_armor_fitting_hall';

const VS = 1 / 16; // 0.0625m architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid granite foundation skirt -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 216;
const DIM_Y = 188;
const DIM_Z = 168;

const PLAN_A = 36;
const PLAN_B = 180;
const PLAN_C = 32;
const PLAN_D = 132;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 108
const PLAN_ZMID = Math.floor((PLAN_C + PLAN_D) / 2); // 82

const FLOOR1_Y = 18; // +0.125m thick granite armor-fitting flagstones
const FLOOR2_Y = 72; // +3.50m 2F knight display gallery
const PLATE_Y = 118; // +6.375m eave plate
const RIDGE_Y = 154; // +8.625m stepped dark-slate gable ridge
const CHIMNEY_TOP_Y = 180; // +10.25m armor-repair forge chimney crown

// West (-X) cold-forging armor-repair chimney stack with continuous hollow flue
const CHIM = Object.freeze({
  cx: 28,
  cz: 82,
  flueHalf: 3, // 7x7 clear unobstructed hollow smoke bore
});

// Dry-carved granite quenching trough beside the 1F West repair forge anvil (zero baked water voxels)
const QUENCH = Object.freeze({
  x0: 46,
  x1: 58,
  z0: 96,
  z1: 108,
  floorY: 19, // +0.1875m
  rimY: 25, // +0.5625m
});

// Copperanvil armory palette (grounded in interiorShopsSpecs.js)
const PAL = Object.freeze({
  plinthA: 0x444852,
  plinthB: 0x32353d,
  plinthTrim: 0x6f7582,
  cobbleA: 0x7d808a,
  cobbleB: 0x5e6169,
  wallPrimary: 0xc9c6be,
  wallSecondary: 0xa8a49c,
  wallQuoin: 0x6f7582,
  timberDark: 0x593d28,
  timberLight: 0x7a563a,
  roofMain: 0x3d434f,
  roofAlt: 0x2f343e,
  roofWeather: 0x525a69,
  roofRidge: 0x6f7582,
  chimneyBrick: 0x78483c,
  chimneyBrickAlt: 0x61382e,
  shutterHex: 0x3d434f,
  awningA: 0x8c342b,
  awningB: 0xd9d4c7,
  steelPlate: 0xb8c4d1,
  steelDark: 0x596270,
  metalIron: 0x363b45,
  metalBronze: 0xc49a4c,
  windowGlow: 0xffa63b,
  hearthGlow: 0xff621f,
});

function toGridLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toGridLocalY(gy) {
  return +((gy - GRADE) * VS).toFixed(4);
}
function toGridLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

const waterBasinDescriptor = Object.freeze({
  id: 'armory_forge_quenching_trough',
  bakedWaterVoxels: false,
  minX: toGridLocalX(QUENCH.x0 + 2),
  maxX: toGridLocalX(QUENCH.x1 - 1),
  minZ: toGridLocalZ(QUENCH.z0 + 2),
  maxZ: toGridLocalZ(QUENCH.z1 - 1),
  floorY: toGridLocalY(QUENCH.floorY),
  rimY: toGridLocalY(QUENCH.rimY),
  suggestedWaterSurfaceY: toGridLocalY(QUENCH.rimY - 1),
  inlet: Object.freeze({
    x: toGridLocalX(QUENCH.x0 + 2),
    y: toGridLocalY(QUENCH.rimY),
    z: toGridLocalZ(Math.floor((QUENCH.z0 + QUENCH.z1) / 2)),
  }),
  outlet: Object.freeze({
    x: toGridLocalX(QUENCH.x1 - 2),
    y: toGridLocalY(QUENCH.floorY + 1),
    z: toGridLocalZ(Math.floor((QUENCH.z0 + QUENCH.z1) / 2)),
  }),
});

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE_Y,
});

export const spec = Object.freeze({
  id: entryId,
  name: '重甲试衣坊',
  nameEn: 'Heavy Armor Fitting Hall',
  premisesCategory: 'smithy_workshop',
  polityId: 'commonwealth_copperanvil',
  stories: 2,
  doorClearWidthM: 2.0,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE_Y,
  ridge: RIDGE_Y,
  chimneyTop: CHIMNEY_TOP_Y,
  voxelSize: VS,
  waterBasin: waterBasinDescriptor,
  flueSpec: Object.freeze({
    hollowContinuous: true,
    centerX: toGridLocalX(CHIM.cx),
    centerZ: toGridLocalZ(CHIM.cz),
    intakeY: toGridLocalY(24),
    exhaustY: toGridLocalY(CHIMNEY_TOP_Y),
    boreWidthMeters: +((CHIM.flueHalf * 2 + 1) * VS).toFixed(4),
  }),
});

export const interiorMeta = Object.freeze({
  stories: 2,
  storyHeightsMeters: Object.freeze([3.375, 2.875]),
  plan: Object.freeze({
    minX: toGridLocalX(PLAN_A + 4),
    maxX: toGridLocalX(PLAN_B - 4),
    minZ: toGridLocalZ(PLAN_C + 4),
    maxZ: toGridLocalZ(PLAN_D - 4),
  }),
  waterBasins: Object.freeze([waterBasinDescriptor]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'heavy_armor_fitting_hall_1f',
      name: '一层重甲试穿大厅与修甲锻炉',
      floor: 1,
      floorY: toGridLocalY(FLOOR1_Y),
      ceilingY: toGridLocalY(FLOOR2_Y - 2),
      bounds: Object.freeze({
        minX: toGridLocalX(PLAN_A + 4),
        maxX: toGridLocalX(PLAN_B - 4),
        minZ: toGridLocalZ(PLAN_C + 4),
        maxZ: toGridLocalZ(PLAN_D - 4),
      }),
      passable: true,
      features: Object.freeze([
        'central_armor_fitting_dais_and_bronze_mirror',
        'front_showcase_plate_armor_mannequins',
        'west_cold_forging_repair_hearth_and_anvil',
        'dry_carved_granite_quenching_trough',
        'interior_granite_oak_staircase',
      ]),
    }),
    Object.freeze({
      id: 'knight_armor_display_gallery_2f',
      name: '二层骑士试甲陈列回廊',
      floor: 2,
      floorY: toGridLocalY(FLOOR2_Y),
      ceilingY: toGridLocalY(PLATE_Y - 2),
      bounds: Object.freeze({
        minX: toGridLocalX(PLAN_A + 4),
        maxX: toGridLocalX(PLAN_B - 4),
        minZ: toGridLocalZ(PLAN_C + 4),
        maxZ: toGridLocalZ(PLAN_D - 4),
      }),
      passable: true,
      features: Object.freeze([
        'standing_plate_armor_stands',
        'master_armorer_rivet_and_strap_desk',
        'east_armorer_inspection_balcony',
        'stairwell_balustrade',
      ]),
    }),
  ]),
});

function box(g, x0, x1, y0, y1, z0, z1, col, mat) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, col, mat);
      }
    }
  }
}

function clearBox(g, x0, x1, y0, y1, z0, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
}

const PAINT_PLINTH_TRIM = paint('ashlar', PAL.plinthTrim);
const PAINT_PLINTH_A = paint('ashlar', PAL.plinthA);
const PAINT_PLINTH_B = paint('ashlar', PAL.plinthB);
const PAINT_BRICK_A = paint('ashlar', PAL.chimneyBrick);
const PAINT_BRICK_B = paint('ashlar', PAL.chimneyBrickAlt);
const PAINT_ROOF_MAIN = paint('tile', PAL.roofMain);
const PAINT_ROOF_ALT = paint('tile', PAL.roofAlt);
const PAINT_ROOF_WEATHER = paint('tile', PAL.roofWeather);

function graniteTone(x, y, z) {
  const course = Math.floor(y / 5);
  const block = Math.floor((x + z + (course % 2) * 4) / 8);
  const h = (course * 29 + block * 17) & 7;
  if (h === 0) return PAINT_PLINTH_TRIM(x, y, z);
  if (h < 4) return PAINT_PLINTH_A(x, y, z);
  return PAINT_PLINTH_B(x, y, z);
}

function brickTone(x, y, z) {
  const course = Math.floor(y / 3);
  const block = Math.floor((x + z + (course % 2) * 3) / 6);
  const h = (course * 19 + block * 11) & 3;
  return (h === 0 ? PAINT_BRICK_B : PAINT_BRICK_A)(x, y, z);
}

function slateTone(x, y, z) {
  if (y % 4 === 0) return PAINT_ROOF_ALT(x, y, z);
  if ((x + z) % 7 === 0) return PAINT_ROOF_WEATHER(x, y, z);
  return PAINT_ROOF_MAIN(x, y, z);
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / g._strideY);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function buildPlateArmorStand(g, cx, baseY, cz, facingDir = 1) {
  // Heavy oak pedestal & wooden cross-stand
  box(g, cx - 4, cx + 4, baseY, baseY + 2, cz - 4, cz + 4, PAL.timberDark);
  box(g, cx - 1, cx + 1, baseY + 3, baseY + 22, cz - 1, cz + 1, PAL.timberLight);
  // Greaves & armored tassets
  box(g, cx - 3, cx - 1, baseY + 3, baseY + 10, cz - 1, cz + 1, PAL.steelDark, MAT_METAL);
  box(g, cx + 1, cx + 3, baseY + 3, baseY + 10, cz - 1, cz + 1, PAL.steelDark, MAT_METAL);
  // Crimson guild tabard skirt
  box(g, cx - 2, cx + 2, baseY + 7, baseY + 12, cz + facingDir * 2, cz + facingDir * 2, PAL.awningA);
  // Polished steel cuirass & broad knight pauldrons
  box(g, cx - 4, cx + 4, baseY + 11, baseY + 20, cz - 2, cz + 2, PAL.steelPlate, MAT_METAL);
  box(g, cx - 6, cx - 4, baseY + 16, baseY + 21, cz - 2, cz + 2, PAL.steelPlate, MAT_METAL);
  box(g, cx + 4, cx + 6, baseY + 16, baseY + 21, cz - 2, cz + 2, PAL.steelPlate, MAT_METAL);
  // Bronze gorget trim & knight's great helm
  box(g, cx - 3, cx + 3, baseY + 20, baseY + 21, cz - 2, cz + 2, PAL.metalBronze, MAT_METAL);
  box(g, cx - 2, cx + 2, baseY + 22, baseY + 26, cz - 2, cz + 2, PAL.steelPlate, MAT_METAL);
  box(g, cx - 1, cx + 1, baseY + 24, baseY + 24, cz + facingDir * 2, cz + facingDir * 2, PAL.metalIron, MAT_METAL);
}

function buildFoundationAndShell(g) {
  // 1. Solid dark-granite foundation skirt (y = 0 .. FLOOR1_Y)
  for (let y = 0; y <= FLOOR1_Y; y += 1) {
    for (let z = PLAN_C - 12; z <= PLAN_D + 16; z += 1) {
      for (let x = PLAN_A - 12; x <= PLAN_B + 16; x += 1) {
        const inMain = x >= PLAN_A - 3 && x <= PLAN_B + 12 && z >= PLAN_C - 3 && z <= PLAN_D + 9;
        const inApron = y <= GRADE && x >= PLAN_A - 8 && x <= PLAN_B + 14 && z >= PLAN_C - 10 && z <= PLAN_D + 15;
        if (!inMain && !inApron) continue;
        const isFlagstone = y === FLOOR1_Y && inMain;
        const col = isFlagstone
          ? ((Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0 ? PAL.cobbleA : PAL.cobbleB)
          : graniteTone(x, y, z);
        g.set(x, y, z, col);
      }
    }
  }

  // Heavy battered granite plinth & chamfered water-table around main armory walls
  box(g, PLAN_A - 3, PLAN_B + 3, GRADE, GRADE + 14, PLAN_C - 3, PLAN_C + 2, PAL.plinthA);
  box(g, PLAN_A - 3, PLAN_B + 3, GRADE, GRADE + 14, PLAN_D - 2, PLAN_D + 3, PAL.plinthA);
  box(g, PLAN_A - 3, PLAN_A + 2, GRADE, GRADE + 14, PLAN_C - 3, PLAN_D + 3, PAL.plinthA);
  box(g, PLAN_B - 2, PLAN_B + 3, GRADE, GRADE + 14, PLAN_C - 3, PLAN_D + 3, PAL.plinthA);
  box(g, PLAN_A - 4, PLAN_B + 4, GRADE + 14, GRADE + 16, PLAN_C - 4, PLAN_C + 1, PAL.plinthTrim);
  box(g, PLAN_A - 4, PLAN_B + 4, GRADE + 14, GRADE + 16, PLAN_D - 1, PLAN_D + 4, PAL.plinthTrim);
  box(g, PLAN_A - 4, PLAN_A + 1, GRADE + 14, GRADE + 16, PLAN_C - 4, PLAN_D + 4, PAL.plinthTrim);
  box(g, PLAN_B - 1, PLAN_B + 4, GRADE + 14, GRADE + 16, PLAN_C - 4, PLAN_D + 4, PAL.plinthTrim);

  // 2. 1F Granite Ashlar & Iron-Banded Shop Walls (y = GRADE + 16 .. FLOOR2_Y)
  for (let y = GRADE + 16; y <= FLOOR2_Y; y += 1) {
    const isIronBelt = y === FLOOR1_Y + 34 || y === FLOOR2_Y - 1;
    for (let x = PLAN_A; x <= PLAN_B; x += 1) {
      const isQuoin = x <= PLAN_A + 5 || x >= PLAN_B - 5;
      const col = isIronBelt ? PAL.metalIron : isQuoin ? PAL.wallQuoin : PAL.wallPrimary;
      const mat = isIronBelt ? MAT_METAL : undefined;
      for (let t = 0; t < 5; t += 1) {
        g.set(x, y, PLAN_C + t, t === 0 ? col : PAL.wallSecondary, t === 0 ? mat : undefined);
        g.set(x, y, PLAN_D - t, t === 0 ? col : PAL.wallSecondary, t === 0 ? mat : undefined);
      }
    }
    for (let z = PLAN_C; z <= PLAN_D; z += 1) {
      const isQuoin = z <= PLAN_C + 5 || z >= PLAN_D - 5;
      const col = isIronBelt ? PAL.metalIron : isQuoin ? PAL.wallQuoin : PAL.wallPrimary;
      const mat = isIronBelt ? MAT_METAL : undefined;
      for (let t = 0; t < 5; t += 1) {
        g.set(PLAN_A + t, y, z, t === 0 ? col : PAL.wallSecondary, t === 0 ? mat : undefined);
        g.set(PLAN_B - t, y, z, t === 0 ? col : PAL.wallSecondary, t === 0 ? mat : undefined);
      }
    }
  }

  // 3. 4-Way Jettied 2F Gallery Deck & Carved Oak Corbels
  const jA = PLAN_A - 4;
  const jB = PLAN_B + 4;
  const jC = PLAN_C - 4;
  const jD = PLAN_D + 4;

  box(g, jA, jB, FLOOR2_Y - 3, FLOOR2_Y, jC, jD, PAL.timberDark);
  for (let z = PLAN_C + 5; z <= PLAN_D - 5; z += 1) {
    for (let x = PLAN_A + 5; x <= PLAN_B - 5; x += 1) {
      g.set(x, FLOOR2_Y, z, z % 4 === 0 ? PAL.timberDark : PAL.timberLight);
    }
  }
  for (let x = PLAN_A + 4; x <= PLAN_B - 4; x += 16) {
    for (const side of [-1, 1]) {
      const zBase = side < 0 ? PLAN_C : PLAN_D;
      for (let k = 0; k < 5; k += 1) {
        const proj = Math.min(4, Math.floor((k + 1) * 0.9));
        box(g, x - 1, x + 1, FLOOR2_Y - 8 + k, FLOOR2_Y - 8 + k, zBase, zBase + side * proj, PAL.timberDark);
      }
    }
  }
  for (let z = PLAN_C + 6; z <= PLAN_D - 6; z += 15) {
    for (const side of [-1, 1]) {
      const xBase = side < 0 ? PLAN_A : PLAN_B;
      for (let k = 0; k < 5; k += 1) {
        const proj = Math.min(4, Math.floor((k + 1) * 0.9));
        box(g, xBase, xBase + side * proj, FLOOR2_Y - 8 + k, FLOOR2_Y - 8 + k, z - 1, z + 1, PAL.timberDark);
      }
    }
  }

  // 2F Half-Timber & Iron-Braced Knight Gallery Walls (y = FLOOR2_Y + 1 .. PLATE_Y)
  for (let y = FLOOR2_Y + 1; y <= PLATE_Y; y += 1) {
    const isRail = y <= FLOOR2_Y + 2 || y === FLOOR2_Y + 23 || y === FLOOR2_Y + 24 || y >= PLATE_Y - 2;
    for (let x = jA; x <= jB; x += 1) {
      const isPost = Math.abs((x - jA) % 18) <= 1 || x <= jA + 3 || x >= jB - 3;
      const isBrace = y > FLOOR2_Y + 24 && y < PLATE_Y - 2 && Math.abs(((x - jA) % 18) - Math.floor((y - FLOOR2_Y - 24) * 0.7)) <= 1;
      const col = isRail || isPost || isBrace ? PAL.timberDark : PAL.wallPrimary;
      for (let t = 0; t < 4; t += 1) {
        g.set(x, y, jC + t, t === 0 ? col : PAL.wallSecondary);
        g.set(x, y, jD - t, t === 0 ? col : PAL.wallSecondary);
      }
    }
    for (let z = jC; z <= jD; z += 1) {
      const isPost = Math.abs((z - jC) % 16) <= 1 || z <= jC + 3 || z >= jD - 3;
      const isBrace = y > FLOOR2_Y + 24 && y < PLATE_Y - 2 && Math.abs(((z - jC) % 16) - Math.floor((y - FLOOR2_Y - 24) * 0.7)) <= 1;
      const col = isRail || isPost || isBrace ? PAL.timberDark : PAL.wallPrimary;
      for (let t = 0; t < 4; t += 1) {
        g.set(jA + t, y, z, t === 0 ? col : PAL.wallSecondary);
        g.set(jB - t, y, z, t === 0 ? col : PAL.wallSecondary);
      }
    }
  }

  // Clear interior air volumes
  clearBox(g, PLAN_A + 5, PLAN_B - 5, FLOOR1_Y + 1, FLOOR2_Y - 4, PLAN_C + 5, PLAN_D - 5);
  clearBox(g, jA + 4, jB - 4, FLOOR2_Y + 1, PLATE_Y - 2, jC + 4, jD - 4);

  // Heavy oak ceiling beams on 1F
  for (let z = PLAN_C + 16; z <= PLAN_D - 16; z += 22) {
    box(g, PLAN_A + 5, PLAN_B - 5, FLOOR2_Y - 5, FLOOR2_Y - 3, z - 1, z + 1, PAL.timberDark);
  }

  // East (+X) Delivery Porch & 2F Armorer Inspection Balcony (x = PLAN_B .. PLAN_B + 12, z = 54 .. 110)
  const ex1 = PLAN_B + 12;
  box(g, PLAN_B + 1, ex1, FLOOR2_Y - 2, FLOOR2_Y + 1, 54, 110, PAL.timberDark);
  for (const pz of [56, 82, 108]) {
    box(g, ex1 - 2, ex1, FLOOR1_Y + 1, FLOOR2_Y - 2, pz - 2, pz + 2, PAL.timberDark);
    box(g, ex1 - 3, ex1 + 1, FLOOR1_Y + 1, FLOOR1_Y + 6, pz - 3, pz + 3, PAL.plinthTrim);
    box(g, ex1 - 2, ex1, FLOOR2_Y + 14, PLATE_Y - 8, pz - 1, pz + 1, PAL.timberDark);
  }
  for (let bz = 56; bz <= 108; bz += 4) {
    box(g, ex1 - 1, ex1, FLOOR2_Y + 2, FLOOR2_Y + 12, bz, bz + 1, PAL.timberLight);
  }
  box(g, ex1 - 2, ex1, FLOOR2_Y + 12, FLOOR2_Y + 14, 54, 110, PAL.timberDark);
  for (let step = 0; step <= 13; step += 1) {
    const ry = PLATE_Y - 2 - Math.floor(step * 0.6);
    box(g, jB + step, jB + step, ry, ry + 1, 51, 113, slateTone(jB + step, ry, 82));
  }
  // Iron-banded armor supply crates under East delivery porch
  box(g, PLAN_B + 2, PLAN_B + 9, FLOOR1_Y + 1, FLOOR1_Y + 9, 64, 74, PAL.timberLight);
  box(g, PLAN_B + 2, PLAN_B + 9, FLOOR1_Y + 4, FLOOR1_Y + 5, 64, 74, PAL.metalIron, MAT_METAL);
  box(g, PLAN_B + 2, PLAN_B + 9, FLOOR1_Y + 1, FLOOR1_Y + 8, 90, 100, PAL.timberLight);
  box(g, PLAN_B + 2, PLAN_B + 9, FLOOR1_Y + 4, FLOOR1_Y + 5, 90, 100, PAL.metalIron, MAT_METAL);
}

function buildWestForgeChimneyWithHollowFlue(g) {
  // Battered granite & brick armor-repair forge chimney on West wall (cx = 28, cz = 82)
  const cx = CHIM.cx;
  const cz = CHIM.cz;
  for (let y = 0; y <= 66; y += 1) {
    const halfX = y < 32 ? 11 : y < 52 ? 10 : 9;
    const halfZ = y < 32 ? 13 : y < 52 ? 11 : 10;
    const isStepCap = y === 32 || y === 52 || y === 66;
    for (let z = cz - halfZ; z <= cz + halfZ; z += 1) {
      for (let x = cx - halfX; x <= cx + halfX; x += 1) {
        g.set(x, y, z, isStepCap ? PAL.plinthTrim : graniteTone(x, y, z));
      }
    }
  }
  for (let y = 67; y <= CHIMNEY_TOP_Y; y += 1) {
    const half = y < 120 ? 8 : y < 172 ? 7 : 8;
    const isBand = y === 94 || y === 126 || y === 156;
    const isCrown = y >= CHIMNEY_TOP_Y - 3;
    for (let z = cz - half; z <= cz + half; z += 1) {
      for (let x = cx - half; x <= cx + half; x += 1) {
        const onOuter = Math.abs(x - cx) === half || Math.abs(z - cz) === half;
        if (isBand && onOuter) {
          g.set(x, y, z, PAL.metalIron, MAT_METAL);
        } else if (isCrown && onOuter) {
          g.set(x, y, z, y === CHIMNEY_TOP_Y ? PAL.metalIron : PAL.plinthTrim, y === CHIMNEY_TOP_Y ? MAT_METAL : undefined);
        } else {
          g.set(x, y, z, brickTone(x, y, z));
        }
      }
    }
  }

  // TRUE CONTINUOUS UNOBSTRUCTED HOLLOW SMOKE FLUE from 1F repair forge hearth (y = 24) straight out open crown (y = CHIMNEY_TOP_Y)
  clearBox(g, cx - CHIM.flueHalf, cx + CHIM.flueHalf, 24, CHIMNEY_TOP_Y + 2, cz - CHIM.flueHalf, cz + CHIM.flueHalf);

  // 1F Repair Forge Hearth Opening into interior (East face of chimney breast)
  clearBox(g, cx + 2, PLAN_A + 8, FLOOR1_Y + 2, FLOOR1_Y + 22, cz - 7, cz + 7);
  // Glowing charcoal forge bed & iron hood
  box(g, cx - 2, cx + 5, FLOOR1_Y + 2, FLOOR1_Y + 5, cz - 4, cz + 4, PAL.hearthGlow, MAT_LAMP);
  box(g, PLAN_A + 4, PLAN_A + 10, FLOOR1_Y + 22, FLOOR1_Y + 25, cz - 10, cz + 10, PAL.metalIron, MAT_METAL);
}

function buildSteppedSlateRoofAndDormers(g, glassRaw) {
  const jA = PLAN_A - 4;
  const jB = PLAN_B + 4;
  const jC = PLAN_C - 4;
  const jD = PLAN_D + 4;
  const eaveA = jA - 6;
  const eaveB = jB + 6;
  const eaveC = jC - 7;
  const eaveD = jD + 7;

  const halfSpanZ = (eaveD - eaveC) * 0.5;
  const rise = RIDGE_Y - PLATE_Y;

  for (let z = eaveC; z <= eaveD; z += 1) {
    const dist = Math.abs(z - PLAN_ZMID);
    const roofY = Math.round(RIDGE_Y - (dist / halfSpanZ) * rise);
    for (let x = eaveA; x <= eaveB; x += 1) {
      if (x >= CHIM.cx - 9 && x <= CHIM.cx + 9 && z >= CHIM.cz - 9 && z <= CHIM.cz + 9) continue;
      for (let t = 0; t < 3; t += 1) {
        const y = roofY - t;
        g.set(x, y, z, t === 0 ? slateTone(x, y, z) : PAL.timberDark);
      }
    }
    // Crow-stepped masonry gable parapets on West & East ends
    if (z >= jC && z <= jD) {
      const stepY = Math.floor((roofY + 4) / 6) * 6;
      for (let y = PLATE_Y + 1; y <= stepY; y += 1) {
        const isCap = y >= stepY - 1;
        const col = isCap ? PAL.plinthTrim : (y < roofY - 1 ? PAL.wallPrimary : PAL.plinthA);
        for (let t = 0; t < 3; t += 1) {
          g.set(jA + t, y, z, col);
          g.set(jB - t, y, z, col);
        }
      }
    }
  }
  box(g, eaveA - 1, eaveB + 1, RIDGE_Y, RIDGE_Y + 2, PLAN_ZMID - 1, PLAN_ZMID + 1, PAL.roofRidge);
  for (const fx of [eaveA, eaveB]) {
    box(g, fx - 1, fx + 1, RIDGE_Y + 3, RIDGE_Y + 9, PLAN_ZMID - 1, PLAN_ZMID + 1, PAL.metalIron, MAT_METAL);
    box(g, fx, fx, RIDGE_Y + 9, RIDGE_Y + 11, PLAN_ZMID, PLAN_ZMID, PAL.metalBronze, MAT_METAL);
  }

  // Twin Front & Twin Rear Pitched Slate Dormers
  for (const side of [-1, 1]) {
    const faceZ = side > 0 ? jD - 2 : jC + 2;
    const innerZ = side > 0 ? jD - 18 : jC + 18;
    for (const dx of [PLAN_MID - 32, PLAN_MID + 32]) {
      const yBase = PLATE_Y + 4;
      const yTop = PLATE_Y + 20;
      box(g, dx - 9, dx + 9, yBase, yTop, Math.min(faceZ, innerZ), Math.max(faceZ, innerZ), PAL.wallPrimary);
      clearBox(g, dx - 5, dx + 5, yBase + 3, yTop - 3, faceZ - side * 2, faceZ + side * 2);
      box(g, dx, dx, yBase + 3, yTop - 3, faceZ - side, faceZ, PAL.metalIron, MAT_METAL);
      for (let rx = -11; rx <= 11; rx += 1) {
        const dy = yTop + 8 - Math.round(Math.abs(rx) * 0.65);
        box(g, dx + rx, dx + rx, dy, dy + 1, Math.min(faceZ + side * 3, innerZ), Math.max(faceZ + side * 3, innerZ), PAL.roofMain);
      }
      glassRaw.push({
        gx: dx,
        gy: (yBase + yTop) * 0.5,
        gz: faceZ - side * 0.5,
        rot: [0, side > 0 ? 0 : Math.PI, 0],
        size: [+(10 * VS).toFixed(4), +(10 * VS).toFixed(4)],
        tint: 0xffc870,
      });
    }
  }
}

function buildFrontPortalShowcaseAndSign(g, glassRaw, clothRaw) {
  // 1. Front (+Z) Iron-Banded Vaulted Granite Portal (2.00m clear width)
  clearBox(g, PLAN_MID - 16, PLAN_MID + 16, FLOOR1_Y + 1, FLOOR1_Y + 29, PLAN_D - 6, PLAN_D + 5);
  for (let dx = -16; dx <= 16; dx += 1) {
    const ah = Math.round(Math.sqrt(Math.max(0, 16 * 16 - dx * dx)) * 0.5);
    clearBox(g, PLAN_MID + dx, PLAN_MID + dx, FLOOR1_Y + 29, FLOOR1_Y + 29 + ah, PLAN_D - 6, PLAN_D + 5);
  }
  const frontStamp = wallFrame(g, 'front', PLAN_D);
  steppedPier(frontStamp, { center: PLAN_MID - 19, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
  steppedPier(frontStamp, { center: PLAN_MID + 19, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
  archRing(frontStamp, {
    center: PLAN_MID,
    spring: FLOOR1_Y + 28,
    radius: 16,
    thickness: 4,
    depth: 5,
    stone: PAL.plinthTrim,
    joint: PAL.metalIron,
    key: PAL.metalBronze,
  });

  // Iron-studded open oak double doors
  box(g, PLAN_MID - 16, PLAN_MID - 14, FLOOR1_Y + 2, FLOOR1_Y + 28, PLAN_D + 1, PLAN_D + 10, PAL.timberDark);
  box(g, PLAN_MID + 14, PLAN_MID + 16, FLOOR1_Y + 2, FLOOR1_Y + 28, PLAN_D + 1, PLAN_D + 10, PAL.timberDark);
  for (const hy of [FLOOR1_Y + 8, FLOOR1_Y + 18, FLOOR1_Y + 26]) {
    box(g, PLAN_MID - 17, PLAN_MID - 13, hy, hy + 1, PLAN_D + 1, PLAN_D + 9, PAL.metalIron, MAT_METAL);
    box(g, PLAN_MID + 13, PLAN_MID + 17, hy, hy + 1, PLAN_D + 1, PLAN_D + 9, PAL.metalIron, MAT_METAL);
  }

  // 2. Twin Projecting Iron-Framed Plate-Armor Showcase Bay Windows (`x = 62` & `x = 154`)
  for (const sx of [62, 154]) {
    // Granite showcase plinth & iron bay frame projecting 8 voxels forward
    box(g, sx - 13, sx + 13, FLOOR1_Y + 1, FLOOR1_Y + 10, PLAN_D, PLAN_D + 8, PAL.plinthA);
    box(g, sx - 14, sx + 14, FLOOR1_Y + 10, FLOOR1_Y + 11, PLAN_D, PLAN_D + 9, PAL.plinthTrim);
    // Clear showcase interior & open back into 1F hall
    clearBox(g, sx - 11, sx + 11, FLOOR1_Y + 12, FLOOR1_Y + 42, PLAN_D - 5, PLAN_D + 7);
    // Forged-iron showcase corner mullions & header
    box(g, sx - 13, sx - 11, FLOOR1_Y + 12, FLOOR1_Y + 44, PLAN_D + 6, PLAN_D + 8, PAL.metalIron, MAT_METAL);
    box(g, sx + 11, sx + 13, FLOOR1_Y + 12, FLOOR1_Y + 44, PLAN_D + 6, PLAN_D + 8, PAL.metalIron, MAT_METAL);
    box(g, sx - 13, sx + 13, FLOOR1_Y + 42, FLOOR1_Y + 44, PLAN_D, PLAN_D + 9, PAL.metalIron, MAT_METAL);
    // Sloped dark-slate bay window roof hood
    for (let step = 0; step < 9; step += 1) {
      box(g, sx - 14, sx + 14, FLOOR1_Y + 48 - Math.floor(step * 0.5), FLOOR1_Y + 49 - Math.floor(step * 0.5), PLAN_D + step, PLAN_D + step, PAL.roofMain);
    }
    // Standing full-plate armor mannequin displayed inside each front showcase bay!
    buildPlateArmorStand(g, sx, FLOOR1_Y + 12, PLAN_D + 2, 1);
    glassRaw.push({
      gx: sx,
      gy: FLOOR1_Y + 27,
      gz: PLAN_D + 7.5,
      rot: [0, 0, 0],
      size: [+(22 * VS).toFixed(4), +(30 * VS).toFixed(4)],
      tint: 0xdcebf7,
    });
  }

  // 3. Cantilevered Wrought-Iron Helm-and-Shield Shop Signboard (Front-West 2F corner)
  const signX = PLAN_MID - 24;
  const signY = FLOOR2_Y + 18;
  box(g, signX - 1, signX + 1, signY, signY + 2, PLAN_D + 4, PLAN_D + 18, PAL.metalIron, MAT_METAL);
  box(g, signX - 1, signX + 1, signY - 4, signY, PLAN_D + 11, PLAN_D + 13, PAL.metalIron, MAT_METAL);
  // Sculpted steel knight helm & crimson-trimmed heater shield hanging from arm
  box(g, signX - 3, signX + 3, signY - 12, signY - 4, PLAN_D + 10, PLAN_D + 14, PAL.steelPlate, MAT_METAL);
  box(g, signX - 2, signX + 2, signY - 10, signY - 6, PLAN_D + 14, PLAN_D + 15, PAL.awningA);
  box(g, signX - 2, signX + 2, signY - 4, signY - 1, PLAN_D + 11, PLAN_D + 13, PAL.metalBronze, MAT_METAL);

  // Warm bronze entrance lanterns
  for (const lx of [PLAN_MID - 22, PLAN_MID + 22]) {
    box(g, lx - 1, lx + 1, FLOOR1_Y + 26, FLOOR1_Y + 28, PLAN_D + 2, PLAN_D + 6, PAL.metalIron, MAT_METAL);
    box(g, lx - 1, lx + 1, FLOOR1_Y + 21, FLOOR1_Y + 25, PLAN_D + 4, PLAN_D + 6, PAL.windowGlow, MAT_LAMP);
  }

  // Armorers' Guild crimson & cream banners (`clothParts`) + interior velvet fitting-booth drapes
  const jC = PLAN_C - 4;
  const jD = PLAN_D + 4;
  const banners = [
    { gx: PLAN_MID - 24, gy: FLOOR2_Y + 24, gz: jD + 4, rot: [0, 0, 0], size: [0.70, 1.85], tint: PAL.awningA },
    { gx: PLAN_MID + 24, gy: FLOOR2_Y + 24, gz: jD + 4, rot: [0, 0, 0], size: [0.70, 1.85], tint: PAL.awningB },
    { gx: PLAN_MID - 26, gy: FLOOR2_Y + 24, gz: jC - 4, rot: [0, Math.PI, 0], size: [0.70, 1.85], tint: PAL.awningA },
    { gx: PLAN_MID + 26, gy: FLOOR2_Y + 24, gz: jC - 4, rot: [0, Math.PI, 0], size: [0.70, 1.85], tint: PAL.awningB },
    { gx: PLAN_A + 28, gy: FLOOR2_Y + 20, gz: PLAN_C + 20, rot: [0, 0, 0], size: [0.70, 1.85], tint: PAL.awningA },
    { gx: PLAN_A + 42, gy: FLOOR2_Y + 20, gz: PLAN_C + 20, rot: [0, 0, 0], size: [0.70, 1.85], tint: PAL.awningA },
  ];
  for (let i = 0; i < 4; i += 1) {
    const b = banners[i];
    const zSign = b.gz > PLAN_ZMID ? 1 : -1;
    box(g, Math.round(b.gx) - 7, Math.round(b.gx) + 7, FLOOR2_Y + 38, FLOOR2_Y + 39, Math.round(b.gz), Math.round(b.gz), PAL.metalBronze, MAT_METAL);
    box(g, Math.round(b.gx), Math.round(b.gx), FLOOR2_Y + 38, FLOOR2_Y + 39, Math.round(b.gz) - zSign * 4, Math.round(b.gz), PAL.metalIron, MAT_METAL);
  }
  for (let i = 4; i < 6; i += 1) {
    const b = banners[i];
    const barY = Math.round(b.gy + (b.size[1] * 0.5) / VS);
    const halfW = Math.round((b.size[0] * 0.5) / VS);
    box(g, Math.round(b.gx) - halfW, Math.round(b.gx) + halfW, barY, barY + 1, Math.round(b.gz) - 1, Math.round(b.gz) + 1, PAL.metalBronze, MAT_METAL);
  }
  for (const b of banners) clothRaw.push(b);
}

function carveIronWindow(g, face, plane, center, sillY, wHalf, h, glassRaw) {
  const topY = sillY + h;
  if (face === 'front' || face === 'rear') {
    const dir = face === 'front' ? 1 : -1;
    clearBox(g, center - wHalf, center + wHalf, sillY, topY, plane - dir * 5, plane + dir * 1);
    box(g, center - wHalf - 2, center + wHalf + 2, sillY - 2, sillY - 1, plane - dir * 1, plane + dir * 2, PAL.plinthTrim);
    box(g, center - wHalf - 2, center + wHalf + 2, topY + 1, topY + 2, plane - dir * 1, plane + dir * 2, PAL.plinthTrim);
    box(g, center, center, sillY, topY, plane - dir * 2, plane - dir * 1, PAL.metalIron, MAT_METAL);
    box(g, center - wHalf, center + wHalf, sillY + Math.floor(h * 0.5), sillY + Math.floor(h * 0.5), plane - dir * 2, plane - dir * 1, PAL.metalIron, MAT_METAL);
    box(g, center - wHalf - 5, center - wHalf - 2, sillY, topY, plane + dir * 1, plane + dir * 2, PAL.shutterHex);
    box(g, center + wHalf + 2, center + wHalf + 5, sillY, topY, plane + dir * 1, plane + dir * 2, PAL.shutterHex);
    glassRaw.push({
      gx: center,
      gy: sillY + h * 0.5,
      gz: plane - dir * 3.5,
      rot: [0, face === 'front' ? 0 : Math.PI, 0],
      size: [+((wHalf * 2) * VS).toFixed(4), +(h * VS).toFixed(4)],
      tint: 0xffd080,
    });
  } else {
    const dir = face === 'right' ? 1 : -1;
    clearBox(g, plane - dir * 5, plane + dir * 1, sillY, topY, center - wHalf, center + wHalf);
    box(g, plane - dir * 1, plane + dir * 2, sillY - 2, sillY - 1, center - wHalf - 2, center + wHalf + 2, PAL.plinthTrim);
    box(g, plane - dir * 1, plane + dir * 2, topY + 1, topY + 2, center - wHalf - 2, center + wHalf + 2, PAL.plinthTrim);
    box(g, plane - dir * 2, plane - dir * 1, sillY, topY, center, center, PAL.metalIron, MAT_METAL);
    box(g, plane - dir * 2, plane - dir * 1, sillY + Math.floor(h * 0.5), sillY + Math.floor(h * 0.5), center - wHalf, center + wHalf, PAL.metalIron, MAT_METAL);
    box(g, plane + dir * 1, plane + dir * 2, sillY, topY, center - wHalf - 5, center - wHalf - 2, PAL.shutterHex);
    box(g, plane + dir * 1, plane + dir * 2, sillY, topY, center + wHalf + 2, center + wHalf + 5, PAL.shutterHex);
    glassRaw.push({
      gx: plane - dir * 3.5,
      gy: sillY + h * 0.5,
      gz: center,
      rot: [0, face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [+((wHalf * 2) * VS).toFixed(4), +(h * VS).toFixed(4)],
      tint: 0xffd080,
    });
  }
}

function buildFourFacadeRelief(g, glassRaw) {
  const jA = PLAN_A - 4;
  const jB = PLAN_B + 4;
  const jC = PLAN_C - 4;
  const jD = PLAN_D + 4;

  // Stepped granite corner & mid-wall buttresses on all 4 facades
  const frontStamp = wallFrame(g, 'front', PLAN_D);
  const rearStamp = wallFrame(g, 'rear', PLAN_C);
  const leftStamp = wallFrame(g, 'left', PLAN_A);
  const rightStamp = wallFrame(g, 'right', PLAN_B);

  for (const px of [PLAN_A + 4, PLAN_B - 4]) {
    steppedPier(frontStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
    steppedPier(rearStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
  }
  for (const px of [PLAN_MID - 16, PLAN_MID + 16]) {
    steppedPier(rearStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: PAL.plinthA, trim: PAL.plinthTrim });
  }
  for (const pz of [PLAN_C + 5, PLAN_D - 5]) {
    steppedPier(leftStamp, { center: pz, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
    steppedPier(rightStamp, { center: pz, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
  }

  // Rear (-Z) arched workshop door, canopy hood & 2F projecting balcony
  clearBox(g, PLAN_MID - 11, PLAN_MID + 11, FLOOR1_Y + 1, FLOOR1_Y + 27, PLAN_C - 5, PLAN_C + 6);
  archRing(rearStamp, { center: PLAN_MID, spring: FLOOR1_Y + 23, radius: 11, thickness: 3, depth: 4, stone: PAL.plinthTrim, joint: PAL.plinthB, key: PAL.metalBronze });
  for (const px of [PLAN_MID - 16, PLAN_MID + 16]) {
    box(g, px - 2, px + 2, FLOOR1_Y + 1, FLOOR2_Y - 12, PLAN_C - 11, PLAN_C - 8, PAL.timberDark);
  }
  for (let step = 0; step <= 12; step += 1) {
    const py = FLOOR2_Y - 3 - Math.floor(step * 0.55);
    box(g, PLAN_MID - 20, PLAN_MID + 20, py, py + 1, PLAN_C - step, PLAN_C - step, slateTone(PLAN_MID, py, PLAN_C - step));
  }
  box(g, PLAN_MID - 18, PLAN_MID + 18, FLOOR2_Y - 1, FLOOR2_Y + 1, jC - 8, jC - 1, PAL.timberDark);
  for (let bx = PLAN_MID - 16; bx <= PLAN_MID + 16; bx += 4) {
    box(g, bx, bx + 1, FLOOR2_Y + 2, FLOOR2_Y + 11, jC - 8, jC - 7, PAL.timberLight);
  }
  box(g, PLAN_MID - 18, PLAN_MID + 18, FLOOR2_Y + 11, FLOOR2_Y + 13, jC - 8, jC - 6, PAL.timberDark);

  // Recessed iron-framed shuttered windows across all 4 facades
  for (const wx of [PLAN_A + 26, PLAN_B - 26]) {
    carveIronWindow(g, 'front', jD, wx, FLOOR2_Y + 10, 7, 22, glassRaw);
    carveIronWindow(g, 'rear', PLAN_C, wx, FLOOR1_Y + 18, 7, 20, glassRaw);
    carveIronWindow(g, 'rear', jC, wx, FLOOR2_Y + 10, 7, 22, glassRaw);
  }
  carveIronWindow(g, 'front', jD, PLAN_MID, FLOOR2_Y + 10, 9, 22, glassRaw);
  carveIronWindow(g, 'rear', jC, PLAN_MID, FLOOR2_Y + 10, 8, 22, glassRaw);
  for (const wz of [54, 110]) {
    carveIronWindow(g, 'left', PLAN_A, wz, FLOOR1_Y + 18, 6, 20, glassRaw);
    carveIronWindow(g, 'left', jA, wz, FLOOR2_Y + 10, 6, 22, glassRaw);
    carveIronWindow(g, 'right', PLAN_B, wz, FLOOR1_Y + 18, 6, 20, glassRaw);
    carveIronWindow(g, 'right', jB, wz, FLOOR2_Y + 10, 6, 22, glassRaw);
  }
  // 2F East balcony doorway
  clearBox(g, jB - 4, jB + 2, FLOOR2_Y + 1, FLOOR2_Y + 32, PLAN_ZMID - 8, PLAN_ZMID + 8);

  // Projecting 2F oak half-timber pilasters & horizontal stringcourses on all 4 facades
  for (const px of [PLAN_A + 4, PLAN_A + 44, PLAN_B - 44, PLAN_B - 4]) {
    box(g, px - 2, px + 2, FLOOR2_Y + 1, PLATE_Y, jC - 3, jC - 1, PAL.timberDark);
    box(g, px - 2, px + 2, FLOOR2_Y + 1, PLATE_Y, jD + 1, jD + 3, PAL.timberDark);
  }
  for (const pz of [34, 66, 98, 130]) {
    box(g, jA - 3, jA - 1, FLOOR2_Y + 1, PLATE_Y, pz - 2, pz + 2, PAL.timberDark);
    box(g, jB + 1, jB + 3, FLOOR2_Y + 1, PLATE_Y, pz - 2, pz + 2, PAL.timberDark);
  }
  for (const sy of [FLOOR2_Y + 8, FLOOR2_Y + 36, PLATE_Y - 2]) {
    box(g, jA, jB, sy, sy + 1, jC - 2, jC - 1, PAL.timberLight);
    box(g, jA, jB, sy, sy + 1, jD + 1, jD + 2, PAL.timberLight);
    box(g, jA - 2, jA - 1, sy, sy + 1, jC, jD, PAL.timberLight);
    box(g, jB + 1, jB + 2, sy, sy + 1, jC, jD, PAL.timberLight);
  }

  // Projecting West & East gable louver dormers
  for (const side of [-1, 1]) {
    const gx0 = side < 0 ? jA - 6 : jB + 1;
    const gx1 = side < 0 ? jA - 1 : jB + 6;
    const zMid = side < 0 ? PLAN_ZMID + 18 : PLAN_ZMID;
    box(g, gx0, gx1, PLATE_Y + 2, PLATE_Y + 16, zMid - 10, zMid + 10, PAL.timberDark);
    clearBox(g, side < 0 ? gx0 : gx0 + 1, side < 0 ? gx1 - 1 : gx1, PLATE_Y + 5, PLATE_Y + 13, zMid - 7, zMid + 7);
    for (let ly = PLATE_Y + 6; ly <= PLATE_Y + 12; ly += 3) {
      box(g, gx0 + 1, gx1 - 1, ly, ly, zMid - 7, zMid + 7, PAL.metalIron, MAT_METAL);
    }
    for (let dz = -12; dz <= 12; dz += 1) {
      const hy = PLATE_Y + 23 - Math.round(Math.abs(dz) * 0.58);
      box(g, gx0 - (side < 0 ? 1 : 0), gx1 + (side > 0 ? 1 : 0), hy, hy + 1, zMid + dz, zMid + dz, PAL.roofMain);
    }
  }
}

function buildInteriorFittingHallForgeAndStairs(g) {
  // 1. 1F Central Stepped Oak Armor-Fitting Dais + Tall Polished Bronze Standing Mirror
  box(g, PLAN_MID - 16, PLAN_MID + 16, FLOOR1_Y + 1, FLOOR1_Y + 3, PLAN_ZMID - 14, PLAN_ZMID + 14, PAL.timberDark);
  box(g, PLAN_MID - 13, PLAN_MID + 13, FLOOR1_Y + 3, FLOOR1_Y + 4, PLAN_ZMID - 11, PLAN_ZMID + 11, PAL.awningA);
  // Tall polished bronze mirror standing at North edge of dais
  box(g, PLAN_MID - 8, PLAN_MID + 8, FLOOR1_Y + 4, FLOOR1_Y + 28, PLAN_ZMID - 12, PLAN_ZMID - 10, PAL.timberDark);
  box(g, PLAN_MID - 6, PLAN_MID + 6, FLOOR1_Y + 6, FLOOR1_Y + 26, PLAN_ZMID - 10, PLAN_ZMID - 10, PAL.metalBronze, MAT_METAL);

  // 2. West Forge Anvil & Dry-Carved Granite Quenching Trough (zero baked water voxels)
  // Forged-iron horn anvil on oak stump beside repair hearth
  box(g, PLAN_A + 14, PLAN_A + 20, FLOOR1_Y + 1, FLOOR1_Y + 8, PLAN_ZMID - 3, PLAN_ZMID + 3, PAL.timberDark);
  box(g, PLAN_A + 12, PLAN_A + 22, FLOOR1_Y + 9, FLOOR1_Y + 12, PLAN_ZMID - 2, PLAN_ZMID + 2, PAL.metalIron, MAT_METAL);
  // Dry-carved granite quenching trough (`QUENCH`)
  box(g, QUENCH.x0, QUENCH.x1, FLOOR1_Y + 1, QUENCH.rimY, QUENCH.z0, QUENCH.z1, PAL.plinthA);
  box(g, QUENCH.x0, QUENCH.x1, QUENCH.rimY, QUENCH.rimY, QUENCH.z0, QUENCH.z1, PAL.plinthTrim);
  clearBox(g, QUENCH.x0 + 2, QUENCH.x1 - 2, QUENCH.floorY + 1, QUENCH.rimY + 2, QUENCH.z0 + 2, QUENCH.z1 - 2);

  // Rivet & leather-strap workbench on South-East side of 1F
  box(g, PLAN_B - 34, PLAN_B - 12, FLOOR1_Y + 1, FLOOR1_Y + 10, PLAN_D - 28, PLAN_D - 16, PAL.timberDark);
  box(g, PLAN_B - 35, PLAN_B - 11, FLOOR1_Y + 10, FLOOR1_Y + 11, PLAN_D - 29, PLAN_D - 15, PAL.timberLight);
  box(g, PLAN_B - 24, PLAN_B - 21, FLOOR1_Y + 12, FLOOR1_Y + 15, PLAN_D - 23, PLAN_D - 20, PAL.windowGlow, MAT_LAMP);

  // 3. Solid 6-connected interior granite-and-oak staircase along North-East wall (x = 148 .. 170, z = 40 .. 84)
  clearBox(g, 146, 172, FLOOR2_Y - 4, FLOOR2_Y + 2, 40, 84);
  const steps = 26;
  for (let s = 0; s < steps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 82 - Math.floor(s * 1.5);
    box(g, 150, 170, FLOOR1_Y + 1, sy, sz - 2, sz, s % 2 === 0 ? PAL.timberLight : PAL.plinthTrim);
  }
  for (let bz = 40; bz <= 84; bz += 4) {
    box(g, 145, 146, FLOOR2_Y + 1, FLOOR2_Y + 11, bz, bz, PAL.timberDark);
  }
  box(g, 145, 147, FLOOR2_Y + 11, FLOOR2_Y + 12, 40, 84, PAL.timberLight);

  // 4. 2F Knight Armor Display Gallery: 3 standing full-plate armor mannequins + armorer's desk
  buildPlateArmorStand(g, 64, FLOOR2_Y + 1, PLAN_C + 18, 1);
  buildPlateArmorStand(g, 96, FLOOR2_Y + 1, PLAN_C + 18, 1);
  buildPlateArmorStand(g, 128, FLOOR2_Y + 1, PLAN_C + 18, 1);
  box(g, PLAN_MID - 1, PLAN_MID + 1, FLOOR2_Y + 18, FLOOR2_Y + 22, PLAN_ZMID - 1, PLAN_ZMID + 1, PAL.windowGlow, MAT_LAMP);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassRaw = [];
  const clothRaw = [];

  buildFoundationAndShell(g);
  buildWestForgeChimneyWithHollowFlue(g);
  buildSteppedSlateRoofAndDormers(g, glassRaw);
  buildFrontPortalShowcaseAndSign(g, glassRaw, clothRaw);
  buildFourFacadeRelief(g, glassRaw);
  buildInteriorFittingHallForgeAndStairs(g);

  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const lx = (gx) => +((gx - occ.cx) * VS).toFixed(4);
  const ly = (gy) => +((gy - GRADE) * VS).toFixed(4);
  const lz = (gz) => +((gz - occ.cz) * VS).toFixed(4);

  const glassPanes = Object.freeze(
    glassRaw.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xffd080,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.055,
        phase: +(idx * 0.8).toFixed(2),
      })
    )
  );

  const halfWM = +(((occ.maxX - occ.minX + 1) * VS) * 0.5).toFixed(4);
  const halfDM = +(((occ.maxZ - occ.minZ + 1) * VS) * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: +(GRADE * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
  });

  // Shift vertex Y buffers directly by ORIGIN_Y (-GRADE * VS) for zero-drift ground alignment
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;

  h.paletteAccentHex = shadeColorHex(PAL.steelPlate, 0.94);
  h.kineticParts = kineticParts;
  h.furnishingMeta = furnishingMeta;
  h.interactionSockets = interactionSockets;
  h.atomicSpec = atomicSpec;
  h.fluidContainers = fluidContainers;
  h.roomKit = roomKit;

  return h;
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_armory_entry',
    role: 'enter_armor_fitting_hall',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.9 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.125, z: 2.75 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
  }),
  Object.freeze({
    id: 'sock_armory_quenching_trough',
    role: 'draw_quenching_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.6, y: 0.125, z: 1.125 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -3.4, y: 0.5, z: 1.125 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.2, y: 0.125, z: 1.125 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([9.0, 6.25]),
  heightM: 7.0,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'armory_main_door',
      kind: 'door',
      socket: 'sock_armory_entry',
      at: Object.freeze([0, 0.125, 2.75]),
    }),
    Object.freeze({
      id: 'armory_quenching_water',
      kind: 'water',
      socket: 'sock_armory_quenching_trough',
      at: Object.freeze([-3.4, 0.5, 1.125]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: spec.waterBasin.id,
    kind: 'quenching_trough',
    closedShell: true,
    initialMass: 0,
    minX: spec.waterBasin.minX,
    maxX: spec.waterBasin.maxX,
    minZ: spec.waterBasin.minZ,
    maxZ: spec.waterBasin.maxZ,
    floorY: spec.waterBasin.floorY,
    rimY: spec.waterBasin.rimY,
    suggestedWaterSurfaceY: spec.waterBasin.suggestedWaterSurfaceY,
    inlet: spec.waterBasin.inlet,
    outlet: spec.waterBasin.outlet,
  }),
]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.5,7.5,6.8],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0.125,2.75],"yaw":0,"sizeM":[2,2.5,0.5],"options":["armory_arch"]},{"id":"hall_to_gallery_stairs","kind":"stair","at":[2.2,0.125,0],"yaw":0,"sizeM":[1.6,4,4.6],"options":["armory_stair"]},{"id":"finish_trim","kind":"wall","at":[0,0.125,-0.125],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]},{"id":"hall_to_gallery_stairs_alt","kind":"stair","at":[2.2,0.125,0],"yaw":0,"sizeM":[1.6,4,4.6],"options":["armory_stair_alt"]},{"id":"entry_door_alt","kind":"door","at":[0,0.125,-2.75],"yaw":3.1416,"sizeM":[2,2.5,0.5],"options":["armory_arch_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"heavy_armor_fitting_hall_1f","floorId":0,"kind":"hall","x":0,"z":-0.125,"hx":4.25,"hz":2.875,"floorY":0.125,"ceiling":3.25},{"roomId":"knight_armor_display_gallery_2f","floorId":1,"kind":"gallery","x":0,"z":-0.125,"hx":4.25,"hz":2.875,"floorY":3.5,"ceiling":2.75}],"connectors":[{"id":"hall_to_gallery_stairs","kind":"stair","from":"heavy_armor_fitting_hall_1f","to":"knight_armor_display_gallery_2f"}],"targets":[{"id":"hall_1f_target","kind":"room","at":[0,0.125,-0.125]},{"id":"gallery_2f_target","kind":"room","at":[0,3.5,-0.125]}],"parts":[{"id":"entry_door","roomId":"heavy_armor_fitting_hall_1f"},{"id":"finish_trim","roomId":"heavy_armor_fitting_hall_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"heavy_armor_fitting_hall_1f","floorId":0,"kind":"hall","x":0,"z":0.125,"hx":4.25,"hz":2.875,"floorY":0.125,"ceiling":3.25},{"roomId":"knight_armor_display_gallery_2f","floorId":1,"kind":"gallery","x":0,"z":0.125,"hx":4.25,"hz":2.875,"floorY":3.5,"ceiling":2.75}],"connectors":[{"id":"hall_to_gallery_stairs_alt","kind":"stair","from":"heavy_armor_fitting_hall_1f","to":"knight_armor_display_gallery_2f"}],"targets":[{"id":"hall_1f_target","kind":"room","at":[0,0.125,0.125]},{"id":"gallery_2f_target","kind":"room","at":[0,3.5,0.125]}],"parts":[{"id":"entry_door_alt","roomId":"heavy_armor_fitting_hall_1f"},{"id":"finish_trim","roomId":"heavy_armor_fitting_hall_1f"}]},{"id":"armory_arch","kind":"door","frame":"stone_arch","sizeM":[2,2.5,0.5]},{"id":"armory_stair","kind":"stair","widthM":1,"points":[[0,0,1.4],[0,3.375,-1.4]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"armory_stair_alt","kind":"stair","widthM":1,"points":[[0,0,-1.4],[0,3.375,1.4]]},{"id":"armory_arch_alt","kind":"door","frame":"stone_arch","sizeM":[2,2.5,0.5]}]};

const _ROOMKIT_FLOORS = Object.freeze([0,1]);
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
