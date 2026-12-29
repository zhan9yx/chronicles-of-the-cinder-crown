/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/la23_homeb_tiefling_crimson_elixir_lab.js
 * LA23 Seat 8 Dedicated Mastercraft Architecture Module:
 * `c7_homeb_tiefling_crimson_elixir_lab` (Tiefling Crimson Elixir Lab / 提夫林猩红灵药工坊)
 *
 * Signature Volcanic-Basalt, Glazed Crimson Brick and Black-Iron Alchemy Atelier Architecture:
 *  1. Grounded Dark-Basalt Plinth & Dry-Carved Condenser Cooling Basin: 16-cell (-1.00m) solid
 *     basalt foundation skirt with zero ground-offset drift (`bufMinY = bounds.min.y = -1.00m`,
 *     `groundOffsetY = 0`), checkered cinder-tile floor, West dry-carved basalt condenser stone
 *     trough fed by a copper coil (strictly zero baked water voxels; exact `floorY`, `rimY`, inlet
 *     and outlet registered in `spec.waterBasin` and `interiorMeta.waterBasins`), and East
 *     exterior herb-drying racks with copper trays.
 *  2. Black-Iron Ribbed Facades, Pointed-Arch Stained Windows & Horned-Flask Sign: glazed crimson
 *     brick walls framed by stepped basalt piers and forged black-iron ribs, pointed-arch alchemy
 *     portal with hanging horned-flask iron signboard, crimson-amber pointed stained windows and
 *     distillation glass hoods (`glassPanes`), plus crimson clan banners & awnings (`clothParts`).
 *  3. Horned Black-Iron Eaves Roof & Towering Iron-Banded Alembic Chimney: steep dark-slate gable
 *     roof with crimson ridge crest, upturned horned black-iron eave finials at all corners,
 *     copper roof exhaust cowl, and a towering iron-banded distillation chimney reaching +9.50m.
 *  4. True Vertical Alchemy Furnace Flue & Walkable Two-Story Lab: 1F brick-and-iron distillation
 *     furnace with glowing ember firebox, copper alembic dome, and a continuous unobstructed
 *     vertical flue straight through the chimney crown; central glass-retort workbench and solid
 *     interior staircase ascending to the 2F reagent and herbarium loft.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * Mithril, zero smooth Three.js primitives, zero baked water voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): ashlar, plaster, tile, iron, brass (1-voxel paint())
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_homeb_tiefling_crimson_elixir_lab';

const VS = 1 / 16; // 0.0625m architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid dark-basalt foundation skirt -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 216;
const DIM_Y = 176;
const DIM_Z = 168;

const PLAN_A = 38;
const PLAN_B = 178;
const PLAN_C = 34;
const PLAN_D = 126;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 108
const PLAN_ZMID = Math.floor((PLAN_C + PLAN_D) / 2); // 80

const FLOOR1_Y = 20; // +0.25m cinder-tile distillation hall floor
const LOFT_Y = 72; // +3.50m 2F reagent & herbarium loft
const PLATE_Y = 108; // +5.75m horned-iron roof eave plate
const RIDGE_Y = 144; // +8.00m crimson gable ridge
const CHIMNEY_TOP_Y = 164; // +9.25m iron-banded alchemy chimney crown

// West (-X) dry-carved basalt condenser cooling trough (strictly zero baked water voxels)
const CONDENSER_BASIN = Object.freeze({
  x0: 18,
  x1: 32,
  z0: 56,
  z1: 104,
  floorY: 19, // +0.1875m
  rimY: 27, // +0.6875m
});

// Tiefling Cinder-Vein crimson brick, dark basalt & forged iron palette (homelandVillagesBSpecs.js)
const PAL = Object.freeze({
  plinthA: paint('ashlar', 0x3b2f32),
  plinthB: paint('ashlar', 0x292023),
  mossPlinth: 0x523636,
  quoin: 0x694c4f,
  wallPrimary: paint('plaster', 0xad5247),
  wallSecondary: paint('plaster', 0x8c3f37),
  timberIron: 0x332c30,
  iron: 0x222026,
  shutter: 0x3d2e33,
  floorA: 0x7d5852,
  floorB: 0x5e413d,
  threshold: 0x544649,
  windowAmber: 0xf7a948,
  lanternGlow: 0xff9633,
  crimsonBanner: 0x9c2c38,
  parchmentGold: 0xe6ca9c,
  copper: 0xe0a643,
  elixirRed: 0xd9483b,
  roofMain: paint('tile', 0x2e2c33),
  roofAlt: paint('tile', 0x3f3c47),
  roofRidge: 0xa8383d,
  herbGreen: 0x616e44,
  herbDark: 0x424c2e,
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
  id: 'west_basalt_condenser_cooling_trough',
  bakedWaterVoxels: false,
  minX: toGridLocalX(CONDENSER_BASIN.x0 + 2),
  maxX: toGridLocalX(CONDENSER_BASIN.x1 - 1),
  minZ: toGridLocalZ(CONDENSER_BASIN.z0 + 2),
  maxZ: toGridLocalZ(CONDENSER_BASIN.z1 - 1),
  floorY: toGridLocalY(CONDENSER_BASIN.floorY),
  rimY: toGridLocalY(CONDENSER_BASIN.rimY),
  suggestedWaterSurfaceY: toGridLocalY(CONDENSER_BASIN.rimY - 2),
  inlet: Object.freeze({
    x: toGridLocalX(CONDENSER_BASIN.x1 - 2),
    y: toGridLocalY(CONDENSER_BASIN.rimY + 2),
    z: toGridLocalZ(CONDENSER_BASIN.z0 + 6),
  }),
  outlet: Object.freeze({
    x: toGridLocalX(Math.floor((CONDENSER_BASIN.x0 + CONDENSER_BASIN.x1) / 2)),
    y: toGridLocalY(CONDENSER_BASIN.floorY + 1),
    z: toGridLocalZ(CONDENSER_BASIN.z1 - 3),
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
  voxelSizeMeters: VS,
  id: entryId,
  ownerNum: 758,
  name: '红砖炼药舍',
  nameEn: 'Tiefling Crimson Brick Elixir House',
  homelandGroup: 'tiefling_cindervein',
  roofStyle: 'horned_iron_eaves',
  stories: 2,
  doorClearWidthM: 2.0,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE_Y,
  crown: CHIMNEY_TOP_Y,
  voxelSize: VS,
  waterBasin: waterBasinDescriptor,
});

export const interiorMeta = Object.freeze({
  stories: 2,
  storyHeightsMeters: Object.freeze([3.25, 2.25]),
  plan: Object.freeze({
    minX: toGridLocalX(PLAN_A + 5),
    maxX: toGridLocalX(PLAN_B - 5),
    minZ: toGridLocalZ(PLAN_C + 5),
    maxZ: toGridLocalZ(PLAN_D - 5),
  }),
  waterBasins: Object.freeze([waterBasinDescriptor]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'crimson_distillation_hall_1f',
      name: '一层灵药蒸馏大厅',
      floor: 1,
      floorY: toGridLocalY(FLOOR1_Y),
      ceilingY: toGridLocalY(LOFT_Y - 2),
      bounds: Object.freeze({
        minX: toGridLocalX(PLAN_A + 5),
        maxX: toGridLocalX(PLAN_B - 5),
        minZ: toGridLocalZ(PLAN_C + 5),
        maxZ: toGridLocalZ(PLAN_D - 5),
      }),
      passable: true,
      features: Object.freeze([
        'alembic_furnace_with_true_vertical_flue',
        'copper_and_glass_distillation_bench',
        'west_dry_carved_condenser_trough',
        'interior_basalt_iron_staircase',
      ]),
    }),
    Object.freeze({
      id: 'reagent_and_herbarium_loft_2f',
      name: '二层药材典籍阁楼',
      floor: 2,
      floorY: toGridLocalY(LOFT_Y),
      ceilingY: toGridLocalY(PLATE_Y - 2),
      bounds: Object.freeze({
        minX: toGridLocalX(PLAN_A + 5),
        maxX: toGridLocalX(PLAN_B - 5),
        minZ: toGridLocalZ(PLAN_C + 5),
        maxZ: toGridLocalZ(PLAN_D - 5),
      }),
      passable: true,
      features: Object.freeze([
        'dried_firepepper_herb_racks',
        'alchemical_reagent_cabinets',
        'iron_stairwell_balustrade',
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
        g.set(x, y, z, typeof col === 'function' ? col(x, y, z) : col, mat);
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

function basaltTone(x, y, z) {
  const course = Math.floor(y / 5);
  const block = Math.floor((x + z + (course % 2) * 4) / 8);
  const h = (course * 29 + block * 17) & 7;
  if (h === 0) return PAL.mossPlinth;
  if (h < 4) return PAL.plinthA;
  return PAL.plinthB;
}

function brickTone(x, y, z) {
  const course = Math.floor(y / 5);
  const block = Math.floor((x + z + (course % 2) * 4) / 9);
  return ((course * 13 + block * 7) & 3) === 0 ? PAL.wallSecondary : PAL.wallPrimary;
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

function buildFoundationAndCondenserBasin(g) {
  // 1. Deep dark-basalt foundation skirt (y = 0 .. GRADE) & cinder-tile podium (y = GRADE + 1 .. FLOOR1_Y)
  for (let y = 0; y <= GRADE; y += 1) {
    for (let z = PLAN_C - 10; z <= PLAN_D + 16; z += 1) {
      for (let x = CONDENSER_BASIN.x0 - 4; x <= PLAN_B + 16; x += 1) {
        g.set(x, y, z, basaltTone(x, y, z));
      }
    }
  }
  for (let y = GRADE + 1; y <= FLOOR1_Y; y += 1) {
    for (let z = PLAN_C - 4; z <= PLAN_D + 6; z += 1) {
      for (let x = PLAN_A - 4; x <= PLAN_B + 4; x += 1) {
        const checker = (Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0;
        g.set(x, y, z, y === FLOOR1_Y ? (checker ? PAL.floorA : PAL.floorB) : basaltTone(x, y, z));
      }
    }
  }
  // Front basalt entry steps
  box(g, PLAN_MID - 24, PLAN_MID + 24, GRADE + 1, GRADE + 2, PLAN_D + 9, PLAN_D + 14, PAL.plinthA);
  box(g, PLAN_MID - 20, PLAN_MID + 20, GRADE + 3, FLOOR1_Y, PLAN_D + 5, PLAN_D + 9, PAL.threshold);

  // 2. West (-X) Dry-Carved Basalt Condenser Cooling Trough (STRICTLY ZERO BAKED WATER VOXELS)
  box(g, CONDENSER_BASIN.x0, CONDENSER_BASIN.x1, GRADE + 1, CONDENSER_BASIN.rimY, CONDENSER_BASIN.z0, CONDENSER_BASIN.z1, PAL.plinthA);
  box(g, CONDENSER_BASIN.x0, CONDENSER_BASIN.x1, CONDENSER_BASIN.rimY, CONDENSER_BASIN.rimY, CONDENSER_BASIN.z0, CONDENSER_BASIN.z1, PAL.quoin);
  clearBox(g, CONDENSER_BASIN.x0 + 2, CONDENSER_BASIN.x1 - 2, CONDENSER_BASIN.floorY + 1, CONDENSER_BASIN.rimY + 2, CONDENSER_BASIN.z0 + 2, CONDENSER_BASIN.z1 - 2);
  // Copper condenser coil descending from West alchemy wall over the dry stone trough
  box(g, CONDENSER_BASIN.x1 - 2, PLAN_A, CONDENSER_BASIN.rimY + 12, CONDENSER_BASIN.rimY + 14, CONDENSER_BASIN.z0 + 5, CONDENSER_BASIN.z0 + 7, PAL.copper, MAT_METAL);
  box(g, CONDENSER_BASIN.x1 - 3, CONDENSER_BASIN.x1 - 1, CONDENSER_BASIN.rimY + 2, CONDENSER_BASIN.rimY + 14, CONDENSER_BASIN.z0 + 5, CONDENSER_BASIN.z0 + 7, PAL.copper, MAT_METAL);
  // Dark-iron rain hood sheltering the condenser trough
  for (const cz of [CONDENSER_BASIN.z0 + 2, CONDENSER_BASIN.z1 - 2]) {
    box(g, CONDENSER_BASIN.x0 + 1, CONDENSER_BASIN.x0 + 3, CONDENSER_BASIN.rimY + 1, CONDENSER_BASIN.rimY + 22, cz - 1, cz + 1, PAL.iron, MAT_METAL);
  }
  box(g, CONDENSER_BASIN.x0, PLAN_A - 1, CONDENSER_BASIN.rimY + 22, CONDENSER_BASIN.rimY + 24, CONDENSER_BASIN.z0, CONDENSER_BASIN.z1, PAL.roofMain);
}

function buildCrimsonBrickShellAndAlchemyWindows(g, glassRaw, clothRaw) {
  // 1. 1F Dark-Basalt Dado & Glazed Crimson Brick Walls (y = FLOOR1_Y + 1 .. LOFT_Y)
  for (let y = FLOOR1_Y + 1; y <= LOFT_Y; y += 1) {
    const isDado = y <= FLOOR1_Y + 12;
    for (let x = PLAN_A; x <= PLAN_B; x += 1) {
      const col = isDado ? basaltTone(x, y, PLAN_D) : brickTone(x, y, PLAN_D);
      for (let t = 0; t < 5; t += 1) {
        g.set(x, y, PLAN_C + t, t === 0 ? col : PAL.wallSecondary);
        g.set(x, y, PLAN_D - t, t === 0 ? col : PAL.wallSecondary);
      }
    }
    for (let z = PLAN_C; z <= PLAN_D; z += 1) {
      const col = isDado ? basaltTone(PLAN_A, y, z) : brickTone(PLAN_A, y, z);
      for (let t = 0; t < 5; t += 1) {
        g.set(PLAN_A + t, y, z, t === 0 ? col : PAL.wallSecondary);
        g.set(PLAN_B - t, y, z, t === 0 ? col : PAL.wallSecondary);
      }
    }
  }

  // Front (+Z) Pointed-Arch Grand Alchemy Portal (clear width 2.0m, x = PLAN_MID - 16 .. PLAN_MID + 16)
  for (let d = -16; d <= 16; d += 1) {
    const frac = Math.abs(d) / 16;
    const archH = Math.round(14 * Math.pow(1 - frac, 0.72));
    clearBox(g, PLAN_MID + d, PLAN_MID + d, FLOOR1_Y + 1, FLOOR1_Y + 26 + archH, PLAN_D - 6, PLAN_D + 2);
  }
  for (let d = -18; d <= 18; d += 1) {
    const frac = Math.min(1, Math.abs(d) / 18);
    const archH = Math.round(16 * Math.pow(1 - frac, 0.72));
    const y = FLOOR1_Y + 26 + archH;
    box(g, PLAN_MID + d, PLAN_MID + d, y, y + 2, PLAN_D - 1, PLAN_D + 3, PAL.iron, MAT_METAL);
  }
  // Horned-Flask Forged Iron Hanging Alchemy Signboard projecting above Front portal
  box(g, PLAN_MID - 1, PLAN_MID + 1, FLOOR1_Y + 46, FLOOR1_Y + 48, PLAN_D + 1, PLAN_D + 13, PAL.iron, MAT_METAL);
  box(g, PLAN_MID - 4, PLAN_MID + 4, FLOOR1_Y + 37, FLOOR1_Y + 44, PLAN_D + 9, PLAN_D + 11, PAL.copper, MAT_METAL);
  box(g, PLAN_MID - 2, PLAN_MID + 2, FLOOR1_Y + 38, FLOOR1_Y + 42, PLAN_D + 9, PLAN_D + 11, PAL.elixirRed);
  // Horned iron finials on signboard
  box(g, PLAN_MID - 6, PLAN_MID - 4, FLOOR1_Y + 44, FLOOR1_Y + 47, PLAN_D + 9, PLAN_D + 11, PAL.iron, MAT_METAL);
  box(g, PLAN_MID + 4, PLAN_MID + 6, FLOOR1_Y + 44, FLOOR1_Y + 47, PLAN_D + 9, PLAN_D + 11, PAL.iron, MAT_METAL);
  // Twin glowing alchemy portal lanterns
  for (const lx of [PLAN_MID - 21, PLAN_MID + 21]) {
    box(g, lx - 1, lx + 1, FLOOR1_Y + 26, FLOOR1_Y + 32, PLAN_D + 2, PLAN_D + 4, PAL.lanternGlow, MAT_LAMP);
    box(g, lx - 2, lx + 2, FLOOR1_Y + 33, FLOOR1_Y + 34, PLAN_D + 1, PLAN_D + 5, PAL.iron, MAT_METAL);
    box(g, lx - 2, lx + 2, FLOOR1_Y + 24, FLOOR1_Y + 25, PLAN_D + 1, PLAN_D + 5, PAL.iron, MAT_METAL);
    glassRaw.push({ gx: lx, gy: FLOOR1_Y + 29, gz: PLAN_D + 6.5, rot: [0, 0, 0], size: [0.25, 0.375], tint: 0xff9633 });
  }

  // 2. Cantilevered 2F Reagent Loft Deck & Black-Iron Corbel Brackets
  const jA = PLAN_A - 3;
  const jB = PLAN_B + 3;
  const jC = PLAN_C - 3;
  const jD = PLAN_D + 3;
  box(g, jA, jB, LOFT_Y - 3, LOFT_Y, jC, jD, PAL.timberIron);
  for (let z = PLAN_C + 5; z <= PLAN_D - 5; z += 1) {
    for (let x = PLAN_A + 5; x <= PLAN_B - 5; x += 1) {
      g.set(x, LOFT_Y, z, z % 6 === 0 ? PAL.timberIron : PAL.floorA);
    }
  }
  for (let x = PLAN_A + 6; x <= PLAN_B - 6; x += 18) {
    for (const side of [-1, 1]) {
      const zBase = side < 0 ? PLAN_C : PLAN_D;
      box(g, x - 1, x + 1, LOFT_Y - 7, LOFT_Y - 3, zBase, zBase + side * 3, PAL.iron, MAT_METAL);
    }
  }

  // 2F Crimson Brick & Black-Iron Ribbed Walls (y = LOFT_Y + 1 .. PLATE_Y)
  for (let y = LOFT_Y + 1; y <= PLATE_Y; y += 1) {
    const isBand = y <= LOFT_Y + 2 || y >= PLATE_Y - 2;
    for (let x = jA; x <= jB; x += 1) {
      const isRib = Math.abs((x - jA) % 20) <= 1 || x <= jA + 3 || x >= jB - 3;
      const col = isBand || isRib ? PAL.timberIron : brickTone(x, y, jD);
      for (let t = 0; t < 4; t += 1) {
        g.set(x, y, jC + t, t === 0 ? col : PAL.wallSecondary);
        g.set(x, y, jD - t, t === 0 ? col : PAL.wallSecondary);
      }
    }
    for (let z = jC; z <= jD; z += 1) {
      const isRib = Math.abs((z - jC) % 16) <= 1 || z <= jC + 3 || z >= jD - 3;
      const col = isBand || isRib ? PAL.timberIron : brickTone(jA, y, z);
      for (let t = 0; t < 4; t += 1) {
        g.set(jA + t, y, z, t === 0 ? col : PAL.wallSecondary);
        g.set(jB - t, y, z, t === 0 ? col : PAL.wallSecondary);
      }
    }
  }
  clearBox(g, jA + 4, jB - 4, LOFT_Y + 1, PLATE_Y - 2, jC + 4, jD - 4);

  // 3. Four-Facade Stepped Basalt Piers, Pointed-Arch Stained Windows & Exterior Herb Racks
  const frontStamp = wallFrame(g, 'front', PLAN_D);
  const rearStamp = wallFrame(g, 'rear', PLAN_C);
  const leftStamp = wallFrame(g, 'left', PLAN_A);
  const rightStamp = wallFrame(g, 'right', PLAN_B);
  for (const px of [PLAN_A + 4, 84, 132, PLAN_B - 4]) {
    steppedPier(frontStamp, { center: px, base: GRADE, spring: LOFT_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.quoin });
    steppedPier(rearStamp, { center: px, base: GRADE, spring: LOFT_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.quoin });
  }
  for (const pz of [PLAN_C + 5, 62, 98, PLAN_D - 5]) {
    steppedPier(leftStamp, { center: pz, base: GRADE, spring: LOFT_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.quoin });
    steppedPier(rightStamp, { center: pz, base: GRADE, spring: LOFT_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.quoin });
  }

  // Pointed-arch stained alchemy window helper
  const addPointedWin = (face, plane, center, sillY, wHalf, h) => {
    const springY = sillY + h - 6;
    const isZ = face === 'front' || face === 'rear';
    const dir = face === 'front' || face === 'right' ? 1 : -1;
    for (let d = -wHalf; d <= wHalf; d += 1) {
      const arch = Math.round(7 * Math.pow(1 - Math.abs(d) / (wHalf + 0.5), 0.75));
      if (isZ) {
        clearBox(g, center + d, center + d, sillY, springY + arch, plane - dir * 5, plane + dir * 2);
      } else {
        clearBox(g, plane - dir * 5, plane + dir * 2, sillY, springY + arch, center + d, center + d);
      }
    }
    if (isZ) {
      box(g, center - wHalf - 2, center + wHalf + 2, sillY - 2, sillY - 1, plane - dir * 1, plane + dir * 3, PAL.quoin);
      box(g, center - wHalf - 3, center - wHalf - 1, sillY, springY + 3, plane + dir * 1, plane + dir * 2, PAL.iron, MAT_METAL);
      box(g, center + wHalf + 1, center + wHalf + 3, sillY, springY + 3, plane + dir * 1, plane + dir * 2, PAL.iron, MAT_METAL);
      box(g, center, center, sillY, springY + 6, plane - dir * 2, plane - dir * 1, PAL.iron, MAT_METAL);
      glassRaw.push({
        gx: center,
        gy: sillY + h * 0.5,
        gz: plane - dir * 1.5,
        rot: [0, face === 'front' ? 0 : Math.PI, 0],
        size: [+((wHalf * 2) * VS).toFixed(4), +(h * VS).toFixed(4)],
        tint: 0xf7a948,
      });
    } else {
      box(g, plane - dir * 1, plane + dir * 3, sillY - 2, sillY - 1, center - wHalf - 2, center + wHalf + 2, PAL.quoin);
      box(g, plane + dir * 1, plane + dir * 2, sillY, springY + 3, center - wHalf - 3, center - wHalf - 1, PAL.iron, MAT_METAL);
      box(g, plane + dir * 1, plane + dir * 2, sillY, springY + 3, center + wHalf + 1, center + wHalf + 3, PAL.iron, MAT_METAL);
      box(g, plane - dir * 2, plane - dir * 1, sillY, springY + 6, center, center, PAL.iron, MAT_METAL);
      glassRaw.push({
        gx: plane - dir * 1.5,
        gy: sillY + h * 0.5,
        gz: center,
        rot: [0, face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
        size: [+((wHalf * 2) * VS).toFixed(4), +(h * VS).toFixed(4)],
        tint: 0xf7a948,
      });
    }
  };

  // 1F & 2F Pointed Alchemy Windows across all 4 facades
  for (const wx of [62, 154]) {
    addPointedWin('front', PLAN_D, wx, FLOOR1_Y + 16, 7, 22);
    addPointedWin('rear', PLAN_C, wx, FLOOR1_Y + 16, 7, 22);
  }
  for (const wx of [62, 108, 154]) {
    addPointedWin('front', jD, wx, LOFT_Y + 8, 7, 19);
    addPointedWin('rear', jC, wx, LOFT_Y + 8, 7, 19);
  }
  for (const wz of [60, 100]) {
    addPointedWin('left', jA, wz, LOFT_Y + 8, 6, 19);
    addPointedWin('right', jB, wz, LOFT_Y + 8, 6, 19);
  }
  addPointedWin('right', PLAN_B, PLAN_ZMID, FLOOR1_Y + 16, 7, 22);

  // Projecting 2F black-iron arch ribs & horizontal stringcourses on all 4 facades
  for (const px of [PLAN_A + 4, 84, 132, PLAN_B - 4]) {
    box(g, px - 2, px + 2, LOFT_Y + 1, PLATE_Y, jC - 3, jC - 1, PAL.iron, MAT_METAL);
    box(g, px - 2, px + 2, LOFT_Y + 1, PLATE_Y, jD + 1, jD + 3, PAL.iron, MAT_METAL);
  }
  for (const pz of [36, 66, 94, 124]) {
    box(g, jA - 3, jA - 1, LOFT_Y + 1, PLATE_Y, pz - 2, pz + 2, PAL.iron, MAT_METAL);
    box(g, jB + 1, jB + 3, LOFT_Y + 1, PLATE_Y, pz - 2, pz + 2, PAL.iron, MAT_METAL);
  }
  for (const sy of [LOFT_Y + 6, LOFT_Y + 29]) {
    box(g, jA, jB, sy, sy + 1, jC - 2, jC - 1, PAL.copper, MAT_METAL);
    box(g, jA, jB, sy, sy + 1, jD + 1, jD + 2, PAL.copper, MAT_METAL);
    box(g, jA - 2, jA - 1, sy, sy + 1, jC, jD, PAL.copper, MAT_METAL);
    box(g, jB + 1, jB + 2, sy, sy + 1, jC, jD, PAL.copper, MAT_METAL);
  }

  // East (+X) Exterior Herb-Drying Shelving & Copper Fire-Pepper Trays (x = PLAN_B + 4 .. PLAN_B + 13)
  for (const hz of [52, 108]) {
    box(g, PLAN_B + 4, PLAN_B + 12, FLOOR1_Y + 1, FLOOR1_Y + 28, hz - 12, hz - 10, PAL.timberIron);
    box(g, PLAN_B + 4, PLAN_B + 12, FLOOR1_Y + 1, FLOOR1_Y + 28, hz + 10, hz + 12, PAL.timberIron);
    box(g, PLAN_B + 4, PLAN_B + 12, FLOOR1_Y + 10, FLOOR1_Y + 12, hz - 12, hz + 12, PAL.timberIron);
    box(g, PLAN_B + 4, PLAN_B + 12, FLOOR1_Y + 20, FLOOR1_Y + 22, hz - 12, hz + 12, PAL.timberIron);
    box(g, PLAN_B + 5, PLAN_B + 11, FLOOR1_Y + 13, FLOOR1_Y + 16, hz - 8, hz + 8, PAL.herbGreen);
    box(g, PLAN_B + 5, PLAN_B + 11, FLOOR1_Y + 23, FLOOR1_Y + 25, hz - 8, hz + 8, PAL.copper, MAT_METAL);
    box(g, PLAN_B + 6, PLAN_B + 10, FLOOR1_Y + 26, FLOOR1_Y + 27, hz - 5, hz + 5, PAL.elixirRed);
  }

  // Crimson Clan Banners & Alchemy Shop Awnings (`8 clothParts`)
  const cloths = [
    { gx: PLAN_MID - 24, gy: LOFT_Y + 16, gz: jD + 4, rot: [0, 0, 0], size: [0.625, 2.0], tint: PAL.crimsonBanner },
    { gx: PLAN_MID + 24, gy: LOFT_Y + 16, gz: jD + 4, rot: [0, 0, 0], size: [0.625, 2.0], tint: PAL.crimsonBanner },
    { gx: 62, gy: FLOOR1_Y + 42, gz: PLAN_D + 5, rot: [0, 0, 0], size: [1.375, 0.5625], tint: PAL.crimsonBanner },
    { gx: 154, gy: FLOOR1_Y + 42, gz: PLAN_D + 5, rot: [0, 0, 0], size: [1.375, 0.5625], tint: PAL.parchmentGold },
    { gx: PLAN_MID - 24, gy: LOFT_Y + 16, gz: jC - 4, rot: [0, Math.PI, 0], size: [0.625, 1.875], tint: PAL.crimsonBanner },
    { gx: PLAN_MID + 24, gy: LOFT_Y + 16, gz: jC - 4, rot: [0, Math.PI, 0], size: [0.625, 1.875], tint: PAL.parchmentGold },
    { gx: PLAN_B + 9, gy: FLOOR1_Y + 22, gz: PLAN_ZMID, rot: [0, Math.PI * 0.5, 0], size: [1.5, 0.625], tint: PAL.crimsonBanner },
    { gx: CONDENSER_BASIN.x0, gy: CONDENSER_BASIN.rimY + 12, gz: PLAN_ZMID, rot: [0, -Math.PI * 0.5, 0], size: [1.375, 0.625], tint: PAL.crimsonBanner },
  ];
  // Mounting bars for east & west awnings so cloth top pins rest on solid voxels
  box(g, PLAN_B + 7, PLAN_B + 11, FLOOR1_Y + 25, FLOOR1_Y + 29, PLAN_ZMID - 13, PLAN_ZMID + 13, PAL.timberIron);
  box(g, CONDENSER_BASIN.x0 - 2, CONDENSER_BASIN.x0 + 2, CONDENSER_BASIN.rimY + 15, CONDENSER_BASIN.rimY + 19, PLAN_ZMID - 12, PLAN_ZMID + 12, PAL.timberIron);
  box(g, PLAN_B + 8, PLAN_B + 10, FLOOR1_Y + 26, FLOOR1_Y + 28, PLAN_ZMID - 1, PLAN_ZMID + 1, PAL.brassTrim);
  box(g, CONDENSER_BASIN.x0 - 1, CONDENSER_BASIN.x0 + 1, CONDENSER_BASIN.rimY + 16, CONDENSER_BASIN.rimY + 18, PLAN_ZMID - 1, PLAN_ZMID + 1, PAL.brassTrim);
  for (const c of cloths) clothRaw.push(c);
}

function buildHornedIronRoofAndAlembicChimney(g, glassRaw) {
  // 1. Steep Dark-Slate Gable Roof with Crimson Ridge & Signature Upturned Horned Iron Eaves
  const rA = PLAN_A - 12;
  const rB = PLAN_B + 12;
  const rC = PLAN_C - 10;
  const rD = PLAN_D + 10;
  const halfZ = Math.floor((rD - rC) / 2); // 56
  const rise = RIDGE_Y - PLATE_Y; // 36

  for (let dz = 0; dz <= halfZ; dz += 1) {
    const t = 1 - dz / halfZ;
    const roofY = PLATE_Y + Math.round(t * rise);
    const col = dz % 4 === 0 ? PAL.roofAlt : PAL.roofMain;
    for (const z of [PLAN_ZMID - dz, PLAN_ZMID + dz]) {
      box(g, rA, rB, roofY - 1, roofY + 1, z, z, col);
      // Fill West & East crimson brick gable tympanum walls
      if (roofY > PLATE_Y + 1) {
        box(g, PLAN_A - 3, PLAN_A, PLATE_Y + 1, roofY - 1, z, z, brickTone(PLAN_A, roofY, z));
        box(g, PLAN_B, PLAN_B + 3, PLATE_Y + 1, roofY - 1, z, z, brickTone(PLAN_B, roofY, z));
      }
    }
  }
  // Crimson ridge crest beam & upturned horned black-iron gable finials
  box(g, rA - 2, rB + 2, RIDGE_Y + 1, RIDGE_Y + 4, PLAN_ZMID - 2, PLAN_ZMID + 2, PAL.roofRidge);
  for (const gx of [rA - 3, rB + 1]) {
    box(g, gx, gx + 2, RIDGE_Y + 2, RIDGE_Y + 10, PLAN_ZMID - 1, PLAN_ZMID + 1, PAL.iron, MAT_METAL);
    box(g, gx - 1, gx + 3, RIDGE_Y + 9, RIDGE_Y + 12, PLAN_ZMID - 1, PLAN_ZMID + 1, PAL.copper, MAT_METAL);
  }
  // Upturned horned black-iron eaves at all 4 roof corners
  for (const cx of [rA, rB]) {
    const sx = cx === rA ? -1 : 1;
    for (const cz of [rC, rD]) {
      const sz = cz === rC ? -1 : 1;
      for (let k = 0; k < 7; k += 1) {
        box(g, cx + sx * k, cx + sx * k, PLATE_Y + k, PLATE_Y + k + 2, cz + sz * Math.floor(k * 0.5), cz + sz * Math.floor(k * 0.5) + 1, PAL.iron, MAT_METAL);
      }
    }
  }

  // Central Roof Copper Exhaust Lantern / Ventilation Cupola (x = 96..120, z = 72..88)
  box(g, PLAN_MID - 10, PLAN_MID + 10, RIDGE_Y - 2, RIDGE_Y + 10, PLAN_ZMID - 8, PLAN_ZMID + 8, PAL.iron, MAT_METAL);
  clearBox(g, PLAN_MID - 7, PLAN_MID + 7, RIDGE_Y + 2, RIDGE_Y + 8, PLAN_ZMID - 9, PLAN_ZMID + 9);
  box(g, PLAN_MID - 4, PLAN_MID + 4, RIDGE_Y + 3, RIDGE_Y + 6, PLAN_ZMID - 4, PLAN_ZMID + 4, PAL.lanternGlow, MAT_LAMP);
  box(g, PLAN_MID - 12, PLAN_MID + 12, RIDGE_Y + 10, RIDGE_Y + 12, PLAN_ZMID - 10, PLAN_ZMID + 10, PAL.copper, MAT_METAL);
  box(g, PLAN_MID - 7, PLAN_MID + 7, RIDGE_Y + 13, RIDGE_Y + 16, PLAN_ZMID - 6, PLAN_ZMID + 6, PAL.copper, MAT_METAL);
  box(g, PLAN_MID - 2, PLAN_MID + 2, RIDGE_Y + 17, RIDGE_Y + 21, PLAN_ZMID - 2, PLAN_ZMID + 2, PAL.iron, MAT_METAL);
  glassRaw.push({ gx: PLAN_MID, gy: RIDGE_Y + 5, gz: PLAN_ZMID + 8.5, rot: [0, 0, 0], size: [0.875, 0.375], tint: 0xff9633 });
  glassRaw.push({ gx: PLAN_MID, gy: RIDGE_Y + 5, gz: PLAN_ZMID - 8.5, rot: [0, Math.PI, 0], size: [0.875, 0.375], tint: 0xff9633 });

  // 2. Interior Alchemical Distillation Furnace & TRUE Vertical Unobstructed Flue (x = 152..155, z = PLAN_C+10..PLAN_C+13)
  const fx0 = 144;
  const fx1 = 164;
  const fz0 = PLAN_C + 5;
  const fz1 = PLAN_C + 20;
  for (let y = FLOOR1_Y + 1; y <= FLOOR1_Y + 28; y += 1) {
    const isBand = y === FLOOR1_Y + 10 || y === FLOOR1_Y + 22 || y === FLOOR1_Y + 28;
    box(g, fx0, fx1, y, y, fz0, fz1, isBand ? PAL.iron : basaltTone(fx0, y, fz0), isBand ? MAT_METAL : undefined);
  }
  // Open arched furnace firebox with glowing crimson-amber alchemical coals
  clearBox(g, 148, 160, FLOOR1_Y + 1, FLOOR1_Y + 16, fz0 + 4, fz1 + 1);
  box(g, 149, 159, FLOOR1_Y + 1, FLOOR1_Y + 4, fz0 + 6, fz1 - 2, PAL.lanternGlow, MAT_LAMP);
  box(g, 151, 157, FLOOR1_Y + 4, FLOOR1_Y + 6, fz0 + 8, fz1 - 4, PAL.elixirRed);
  // Copper alembic still dome sitting atop the furnace shelf
  box(g, 147, 161, FLOOR1_Y + 29, FLOOR1_Y + 35, fz1 - 6, fz1 + 1, PAL.copper, MAT_METAL);

  // Towering iron-banded basalt alchemy chimney shaft rising straight through 2F & roof (y = FLOOR1_Y + 29 .. CHIMNEY_TOP_Y)
  for (let y = FLOOR1_Y + 29; y <= CHIMNEY_TOP_Y; y += 1) {
    const isIronHoop = y % 12 === 0 || y === CHIMNEY_TOP_Y || y === CHIMNEY_TOP_Y - 3;
    const pad = isIronHoop ? 1 : 0;
    box(g, 149 - pad, 158 + pad, y, y, PLAN_C + 7 - pad, PLAN_C + 16 + pad, isIronHoop ? PAL.iron : basaltTone(152, y, PLAN_C + 10), isIronHoop ? MAT_METAL : undefined);
  }
  // Four-post open copper exhaust cowl above chimney crown (leaves vertical flue 100% clear to sky!)
  for (const cx of [149, 157]) {
    for (const cz of [PLAN_C + 7, PLAN_C + 15]) {
      box(g, cx, cx + 1, CHIMNEY_TOP_Y + 1, CHIMNEY_TOP_Y + 7, cz, cz + 1, PAL.iron, MAT_METAL);
    }
  }
  box(g, 147, 160, CHIMNEY_TOP_Y + 7, CHIMNEY_TOP_Y + 9, PLAN_C + 5, PLAN_C + 18, PAL.copper, MAT_METAL);
  // STRICTLY CLEAR continuous vertical unobstructed 4x4 flue straight from firebox throat out chimney crown
  clearBox(g, 152, 155, FLOOR1_Y + 4, CHIMNEY_TOP_Y + 6, PLAN_C + 10, PLAN_C + 13);
}

function buildInteriorAlchemyLabAndStairs(g, glassRaw) {
  // 1. Central 1F Copper & Glass Distillation Workbench (x = 84..122, z = 68..84)
  box(g, 84, 122, FLOOR1_Y + 1, FLOOR1_Y + 12, 68, 84, PAL.timberIron);
  box(g, 83, 123, FLOOR1_Y + 12, FLOOR1_Y + 13, 67, 85, PAL.quoin);
  // Glowing elixir retorts & glass distillation hood on bench
  box(g, 90, 96, FLOOR1_Y + 14, FLOOR1_Y + 21, 73, 79, PAL.copper, MAT_METAL);
  box(g, 102, 106, FLOOR1_Y + 14, FLOOR1_Y + 20, 74, 78, PAL.elixirRed);
  box(g, 112, 116, FLOOR1_Y + 14, FLOOR1_Y + 20, 74, 78, PAL.lanternGlow, MAT_LAMP);
  glassRaw.push({ gx: 104, gy: FLOOR1_Y + 18, gz: 81, rot: [0, 0, 0], size: [1.5, 0.5625], tint: 0xf7a948 });

  // 2. Solid 6-connected interior basalt & iron staircase along North-West wall (x = 46..66, z = 42..86)
  clearBox(g, 44, 68, LOFT_Y - 4, LOFT_Y + 2, 42, 86);
  const steps = 26;
  for (let s = 0; s < steps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 84 - Math.floor(s * 1.5);
    box(g, 46, 65, FLOOR1_Y + 1, sy, sz - 2, sz, s % 2 === 0 ? PAL.floorA : PAL.quoin);
  }
  for (let bz = 42; bz <= 86; bz += 4) {
    box(g, 67, 68, LOFT_Y + 1, LOFT_Y + 10, bz, bz, PAL.iron, MAT_METAL);
  }
  box(g, 67, 68, LOFT_Y + 10, LOFT_Y + 11, 42, 86, PAL.copper, MAT_METAL);

  // 3. 2F Reagent & Herbarium Loft Cabinets and Dried Fire-Pepper Tables
  for (const rx of [92, 116]) {
    box(g, rx - 6, rx + 6, LOFT_Y + 1, LOFT_Y + 14, PLAN_C + 8, PLAN_C + 20, PAL.timberIron);
    box(g, rx - 4, rx + 4, LOFT_Y + 15, LOFT_Y + 18, PLAN_C + 10, PLAN_C + 18, PAL.herbGreen);
    box(g, rx - 2, rx + 2, LOFT_Y + 15, LOFT_Y + 19, PLAN_C + 12, PLAN_C + 16, PAL.elixirRed);
  }
}

const _SEM_MAT_BY_COL = new Map([
  [PAL.plinthA, 'ashlar'],
  [PAL.plinthB, 'stone'],
  [PAL.mossPlinth, 'foliage'],
  [PAL.quoin, 'ashlar'],
  [PAL.wallPrimary, 'plaster'],
  [PAL.wallSecondary, 'plaster'],
  [PAL.timberIron, 'iron'],
  [PAL.iron, 'iron'],
  [PAL.shutter, 'timber'],
  [PAL.floorA, 'ashlar'],
  [PAL.floorB, 'stone'],
  [PAL.threshold, 'ashlar'],
  [PAL.windowAmber, 'glass'],
  [PAL.lanternGlow, 'emissive_rune'],
  [PAL.crimsonBanner, 'fabric'],
  [PAL.parchmentGold, 'plaster'],
  [PAL.copper, 'brass'],
  [PAL.elixirRed, 'emissive_rune'],
  [PAL.roofMain, 'tile'],
  [PAL.roofAlt, 'tile'],
  [PAL.roofRidge, 'tile'],
  [PAL.herbGreen, 'foliage'],
  [PAL.herbDark, 'foliage'],
  [undefined, 'brass'],
]);

function _attachSemanticMatResolver(g) {
  const resolveMat = (col, m) => {
    if (m !== undefined && m !== null && m !== 1 && m !== 'matte_voxel' && m !== 'unknown_solid' && m !== 'matte') {
      return m;
    }
    return _SEM_MAT_BY_COL.get(col) ?? 'ashlar';
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = typeof g.ellipsoid === 'function' ? g.ellipsoid.bind(g) : null;
  g.set = (x, y, z, col, m) => origSet(x, y, z, col, resolveMat(col, m));
  g.box = (x0, y0, z0, x1, y1, z1, col, m) => origBox(x0, y0, z0, x1, y1, z1, col, resolveMat(col, m));
  if (origEllipsoid) {
    g.ellipsoid = (cx, cy, cz, rx, ry, rz, col, m) => origEllipsoid(cx, cy, cz, rx, ry, rz, col, resolveMat(col, m));
  }
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  _attachSemanticMatResolver(g);
  const glassRaw = [];
  const clothRaw = [];

  buildFoundationAndCondenserBasin(g);
  buildCrimsonBrickShellAndAlchemyWindows(g, glassRaw, clothRaw);
  buildHornedIronRoofAndAlembicChimney(g, glassRaw);
  buildInteriorAlchemyLabAndStairs(g, glassRaw);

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
        tint: p.tint ?? 0xf7a948,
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
        amplitude: cp.amplitude ?? 0.05,
        phase: +(idx * 0.74).toFixed(2),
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

  h.paletteAccentHex = shadeColorHex(PAL.wallPrimary, 0.94);

  if (Array.isArray(h.clothParts) && h.clothParts.length && Array.isArray(h.object3D?.buffers)) {
    const invVs = 1 / VS;
    const solidPts = [];
    for (const buf of h.object3D.buffers) {
      if (!buf || /(?:glass|water|cloth|banner|translucent)/i.test(String(buf.materialKey || ''))) continue;
      const p = buf.positions;
      if (!p) continue;
      for (let i = 0; i + 2 < p.length; i += 3) {
        solidPts.push([p[i], p[i + 1], p[i + 2]]);
      }
    }
    if (solidPts.length) {
      h.clothParts = h.clothParts.map((cp) => {
        const [px, py, pz] = cp.position;
        const [, ch] = cp.size;
        const qy = py + ch * 0.5;
        let bestD2 = Infinity;
        let bestPt = null;
        for (let i = 0; i < solidPts.length; i += 1) {
          const sp = solidPts[i];
          const dx = sp[0] - px;
          const dy = sp[1] - qy;
          const dz = sp[2] - pz;
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 < bestD2) {
            bestD2 = d2;
            bestPt = sp;
          }
        }
        if (bestPt && Math.sqrt(bestD2) * invVs > 1.25) {
          return Object.freeze({
            ...cp,
            position: Object.freeze([
              +bestPt[0].toFixed(4),
              +(bestPt[1] - ch * 0.5).toFixed(4),
              +bestPt[2].toFixed(4),
            ]),
          });
        }
        return cp;
      });
    }
  }

  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.25,"z":4.5625},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.25,"z":3.6625},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.25,"z":4.5625},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.2009,"y":0.25,"z":0.1781},"yaw":3.1416},"contactLocal":{"position":{"x":-1.2009,"y":0.25,"z":-0.5719},"yaw":3.1416},"exitLocal":{"position":{"x":-1.2009,"y":0.25,"z":0.1781},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.2009,"y":0.25,"z":0.0137},"yaw":3.1416},"contactLocal":{"position":{"x":1.2009,"y":0.25,"z":-0.6862},"yaw":3.1416},"exitLocal":{"position":{"x":1.2009,"y":0.25,"z":0.0137},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.65,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.65,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.65,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.85,"z":3.4625},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.85,"z":2.6125},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.85,"z":3.4625},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.25,3.6625]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.2009,0.25,-0.5719],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.2009,0.25,-0.6862],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.65,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.85,2.6125]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.2376,11.675,8.425],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.434,0.25,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.0862,0.25,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.434,0.25,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.0862,"z":0,"hx":2.2601,"hz":2.8975,"floorY":0.25,"ceiling":3.1},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.3001,"z":0,"hx":2.0462,"hz":2.8975,"floorY":0.25,"ceiling":3.1},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-2.0862,"z":0,"hx":2.2601,"hz":2.8975,"floorY":3.5,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":2.3001,"z":0,"hx":2.0462,"hz":2.8975,"floorY":3.5,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.9561,0.25,0],[1.277,0.25,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-0.9561,3.5,0],[1.277,3.5,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.0862,0.25,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.3001,0.25,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-2.0862,3.5,0]},{"id":"target_f1_solar_room","kind":"room","at":[2.3001,3.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.434,"z":0,"hx":1.9124,"hz":2.8975,"floorY":0.25,"ceiling":3.1},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.9524,"z":0,"hx":2.3939,"hz":2.8975,"floorY":0.25,"ceiling":3.1},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-2.434,"z":0,"hx":1.9124,"hz":2.8975,"floorY":3.5,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":1.9524,"z":0,"hx":2.3939,"hz":2.8975,"floorY":3.5,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.4778,0.25,0],[0.7555,0.25,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-1.4778,3.5,0],[0.7555,3.5,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.434,0.25,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.9524,0.25,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-2.434,3.5,0]},{"id":"target_f1_solar_room","kind":"room","at":[1.9524,3.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c7_homeb_tiefling_crimson_elixir_lab_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c7_homeb_tiefling_crimson_elixir_lab_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
