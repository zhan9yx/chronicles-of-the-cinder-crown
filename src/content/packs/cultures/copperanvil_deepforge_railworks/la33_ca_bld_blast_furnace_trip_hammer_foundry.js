/**
 * @file src/content/packs/cultures/copperanvil_deepforge_railworks/la33_ca_bld_blast_furnace_trip_hammer_foundry.js
 * LA33 Seat 4 Dedicated Mastercraft Architecture Module:
 * `c4_ca_bld_blast_furnace_trip_hammer_foundry` (Blast-Furnace Trip-Hammer Foundry / 鼓风高炉水力落锤锻造厂)
 *
 * Signature Copperanvil Deepforge Railworks Basalt, Riveted Copper & Verdigris-Slate Industrial Architecture:
 *  1. Grounded Basalt Industrial Plinth, Exterior Ore-Cart Rail Ramp & Zero-Water Troughs (STRICTLY
 *     ZERO BAKED WATER VOXELS): 20-cell (-1.25m) deep dark-basalt foundation skirt with direct vertex
 *     Y-buffer shifting on both LOD0 and LOD1 (`bufMinY = bounds.min.y = -1.25m`, `groundOffsetY = 0`),
 *     narrow-gauge steel ore-cart rail ramp entering the front portal, West dry-carved basalt millrace
 *     flume beneath the waterwheel, and a Southeast dry-carved basalt-and-iron quenching trough (exact
 *     `floorY`, `rimY`, `waterLevelY`, `bounds`, `inlet`, and `outlet` registered in `spec.waterBasin`
 *     and `interiorMeta.waterBasins`).
 *  2. Towering Rear Iron-Hooped Blast Furnace & True Vertical Spark-Arrestor Flue: battered dark-
 *     basalt blast furnace stack bound in forged-iron compression hoops and copper hot-blast tuyere
 *     manifolds, glowing molten-slag tapping hearth on 1F, and a continuous 6x6 unobstructed vertical
 *     hollow flue rising straight to the flared iron spark-arrestor crown (+10.375m), registered in
 *     `interiorMeta.facilities.hearths`.
 *  3. West Octagonal Iron-Bound Waterwheel, Interior Cam Trip-Hammer & Giant Red-Copper Anvil:
 *     stepped octagonal ironwood waterwheel mounted over the West dry millrace driving a forged axle
 *     into the 1F forging hall, where a heavy oak-and-iron cam trip-hammer strikes a giant red-copper
 *     and steel master anvil.
 *  4. Four-Facade Heavy Industrial Relief & Verdigris Monitor Roof: stepped basalt piers
 *     (`steppedPier`), riveted copper seismic bands, external hot-blast copper return mains, armored
 *     recessed forge windows (`glassPanes`), crimson-copper guild banners (`clothParts`, strictly
 *     `pin: 'top'`), verdigris-patina gable roof with raised monitor clerestory, and walkable 2F
 *     crane catwalk reached by a solid 6-connected staircase.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * smooth Three.js primitives, zero baked water voxels, empty `kineticParts` (trip-hammer,
 * waterwheel & bellows metadata in `handle.kineticMetadata`).
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): ashlar, tile, timber, forged_metal (1-voxel paint())
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c4_ca_bld_blast_furnace_trip_hammer_foundry';

const VS = 1 / 16; // 0.0625m architectural grain
const GRADE = 20; // 20 * 0.0625m = 1.25m dark-basalt industrial foundation skirt -> minY = -1.25m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 216;
const DIM_Y = 200;
const DIM_Z = 196;

// Main two-story basalt forging hall bounds
const A = 44;
const B = 178;
const C = 44;
const D = 150;
const MID_X = 111;
const MID_Z = 97;

const FLOOR1_Y = 24; // +0.25m basalt forging hall floor
const FLOOR2_Y = 74; // +3.375m 2F overhead crane & charging catwalk
const PLATE_Y = 118; // +6.125m main eaves plate
const RIDGE_Y = 154; // +8.375m verdigris-slate roof ridge

// Rear towering iron-hooped blast furnace & continuous vertical flue (6x6 clear shaft)
const FURNACE_CX = MID_X;
const FURNACE_CZ = 28;
const FLUE_TOP_Y = 186; // +10.375m flared iron spark-arrestor crown

// West octagonal iron-bound waterwheel center
const WHEEL_X = 28;
const WHEEL_CY = 48;
const WHEEL_CZ = 96;

// Primary Dry-Carved Basalt & Forged-Iron Quenching Trough (STRICTLY ZERO BAKED WATER VOXELS)
const QUENCH_BASIN = Object.freeze({
  x0: 140,
  x1: 166,
  z0: 106,
  z1: 124,
  floorY: 21, // +0.0625m dry basalt trough floor
  rimY: 31, // +0.6875m iron-rimmed stone curb
});

// Secondary West Dry-Carved Millrace Raceway Channel under Waterwheel (STRICTLY ZERO BAKED WATER VOXELS)
const MILLRACE_BASIN = Object.freeze({
  x0: 18,
  x1: 38,
  z0: 54,
  z1: 136,
  floorY: 16, // -0.25m recessed dry stone millrace floor
  rimY: 25, // +0.3125m basalt raceway coping
});

// Copperanvil Deepforge Railworks palette: dark basalt, riveted red copper, aged brass, verdigris slate, molten slag
const PAL = Object.freeze({
  basaltDeep: 0x252d38,
  basaltMid: 0x3b4757,
  basaltUpper: 0x4f5d70,
  firebrick: 0x6e4a3d,
  ironDark: 0x262a30,
  steelBright: 0x9aaaba,
  copperRed: 0xb8581a,
  copperBright: 0xd97a2b,
  brassTrim: 0xd49b32,
  oakDark: 0x4d321d,
  oakWarm: 0x704a2c,
  verdigrisDark: 0x164a46,
  verdigrisMid: 0x206862,
  guildCrimson: 0x8a2c24,
  guildOchre: 0xb88636,
  forgeAmber: 0xffa638,
  moltenSlag: 0xff6a1a,
});

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +((gy - GRADE) * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

const quenchBasinDescriptor = Object.freeze({
  id: 'copperanvil_foundry_quenching_trough',
  bakedWaterVoxels: false,
  bounds: Object.freeze({
    minX: toLocalX(QUENCH_BASIN.x0 + 2),
    maxX: toLocalX(QUENCH_BASIN.x1 - 2),
    minZ: toLocalZ(QUENCH_BASIN.z0 + 2),
    maxZ: toLocalZ(QUENCH_BASIN.z1 - 2),
  }),
  minX: toLocalX(QUENCH_BASIN.x0 + 2),
  maxX: toLocalX(QUENCH_BASIN.x1 - 2),
  minZ: toLocalZ(QUENCH_BASIN.z0 + 2),
  maxZ: toLocalZ(QUENCH_BASIN.z1 - 2),
  floorY: toLocalY(QUENCH_BASIN.floorY),
  rimY: toLocalY(QUENCH_BASIN.rimY),
  waterLevelY: toLocalY(QUENCH_BASIN.rimY - 2),
  suggestedWaterSurfaceY: toLocalY(QUENCH_BASIN.rimY - 2),
  inlet: Object.freeze({
    x: toLocalX(QUENCH_BASIN.x0 + 2),
    y: toLocalY(QUENCH_BASIN.rimY + 1),
    z: toLocalZ(Math.floor((QUENCH_BASIN.z0 + QUENCH_BASIN.z1) / 2)),
  }),
  outlet: Object.freeze({
    x: toLocalX(QUENCH_BASIN.x1 - 2),
    y: toLocalY(QUENCH_BASIN.floorY + 1),
    z: toLocalZ(Math.floor((QUENCH_BASIN.z0 + QUENCH_BASIN.z1) / 2)),
  }),
});

const millraceBasinDescriptor = Object.freeze({
  id: 'copperanvil_west_waterwheel_millrace',
  bakedWaterVoxels: false,
  bounds: Object.freeze({
    minX: toLocalX(MILLRACE_BASIN.x0 + 2),
    maxX: toLocalX(MILLRACE_BASIN.x1 - 2),
    minZ: toLocalZ(MILLRACE_BASIN.z0 + 2),
    maxZ: toLocalZ(MILLRACE_BASIN.z1 - 2),
  }),
  minX: toLocalX(MILLRACE_BASIN.x0 + 2),
  maxX: toLocalX(MILLRACE_BASIN.x1 - 2),
  minZ: toLocalZ(MILLRACE_BASIN.z0 + 2),
  maxZ: toLocalZ(MILLRACE_BASIN.z1 - 2),
  floorY: toLocalY(MILLRACE_BASIN.floorY),
  rimY: toLocalY(MILLRACE_BASIN.rimY),
  waterLevelY: toLocalY(MILLRACE_BASIN.rimY - 3),
  suggestedWaterSurfaceY: toLocalY(MILLRACE_BASIN.rimY - 3),
  inlet: Object.freeze({
    x: toLocalX(WHEEL_X),
    y: toLocalY(MILLRACE_BASIN.floorY + 3),
    z: toLocalZ(MILLRACE_BASIN.z0 + 2),
  }),
  outlet: Object.freeze({
    x: toLocalX(WHEEL_X),
    y: toLocalY(MILLRACE_BASIN.floorY + 1),
    z: toLocalZ(MILLRACE_BASIN.z1 - 2),
  }),
});

const hearthFlueDescriptor = Object.freeze({
  id: 'copperanvil_blast_furnace_main_hearth',
  room: 'forging_hall_1f',
  hearthPos: Object.freeze([toLocalX(FURNACE_CX), toLocalY(FLOOR1_Y + 6), toLocalZ(FURNACE_CZ + 10)]),
  flueAxis: 'vertical',
  flueClearWidthM: +(6 * VS).toFixed(4),
  flueStartY: toLocalY(FLOOR1_Y + 12),
  flueExitY: toLocalY(FLUE_TOP_Y),
  unobstructed: true,
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE_Y,
  style: 'copperanvil_deepforge_blast_furnace_foundry',
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 4031,
  name: '鼓风高炉水力落锤锻造厂',
  nameEn: 'Copperanvil Waterwheel Trip-Hammer Blast Foundry',
  culture: 'copperanvil_deepforge_railworks',
  category: 'building',
  archetype: 'trip_hammer_foundry',
  massingTopology: 'T_junction',
  stories: 2,
  doorClearWidthM: +(36 * VS).toFixed(4),
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE_Y,
  crown: FLUE_TOP_Y,
  groundOffsetY: 0,
  plan: Object.freeze([A, B, C, D]),
  waterBasin: quenchBasinDescriptor,
  hearthFlue: hearthFlueDescriptor,
  palette: PAL,
});

export const interiorMeta = Object.freeze({
  mode: 'procedural',
  stories: 2,
  entry: Object.freeze({
    side: 'front',
    centerX: toLocalX(MID_X),
    thresholdZ: toLocalZ(D),
    clearWidthM: +(36 * VS).toFixed(4),
    clearHeightM: +(44 * VS).toFixed(4),
  }),
  floors: Object.freeze([
    Object.freeze({
      level: 1,
      name: 'Trip-Hammer Forging Hall & Blast-Furnace Tap Floor',
      floorY: toLocalY(FLOOR1_Y),
      ceilingY: toLocalY(FLOOR2_Y - 2),
    }),
    Object.freeze({
      level: 2,
      name: 'Overhead Crane Catwalk & Ore-Charging Gallery',
      floorY: toLocalY(FLOOR2_Y),
      ceilingY: toLocalY(PLATE_Y - 2),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      fromLevel: 1,
      toLevel: 2,
      connected6: true,
      minX: toLocalX(120),
      maxX: toLocalX(168),
      minZ: toLocalZ(50),
      maxZ: toLocalZ(64),
    }),
  ]),
  waterBasins: Object.freeze([quenchBasinDescriptor, millraceBasinDescriptor]),
  facilities: Object.freeze({
    hearths: Object.freeze([hearthFlueDescriptor]),
    forgingMachinery: Object.freeze([
      Object.freeze({
        id: 'waterwheel_cam_trip_hammer',
        level: 1,
        position: Object.freeze([toLocalX(72), toLocalY(FLOOR1_Y + 12), toLocalZ(WHEEL_CZ)]),
      }),
      Object.freeze({
        id: 'giant_red_copper_master_anvil',
        level: 1,
        position: Object.freeze([toLocalX(90), toLocalY(FLOOR1_Y + 6), toLocalZ(WHEEL_CZ)]),
      }),
    ]),
  }),
});

/* ============================================================================
 * Clean Course-Banded Material Painters (Low-Noise Greedy-Mesh Friendly)
 * ========================================================================== */

const PAINT_BASALT_DEEP = paint('ashlar', PAL.basaltMid);
const PAINT_BASALT_UPPER = paint('ashlar', PAL.basaltUpper);
const PAINT_VERDIGRIS_ROOF = paint('tile', PAL.verdigrisMid);

function basaltCourse(x, y, z = 0) {
  return PAINT_BASALT_DEEP(x, y, z);
}

function basaltUpperCourse(x, y, z = 0) {
  return PAINT_BASALT_UPPER(x, y, z);
}

function verdigrisRoofCourse(x, y, z = 0) {
  return PAINT_VERDIGRIS_ROOF(x, y, z);
}

/* ============================================================================
 * Stage 1: Industrial Basalt Plinth, Ore-Cart Rail Ramp, Dry Millrace & Trough
 * ========================================================================== */

function buildPlinthRailsMillraceAndQuench(g) {
  // 1. Heavy submerged dark-basalt foundation skirt (y = 0..23)
  g.box(A - 4, 0, C - 4, B + 4, FLOOR1_Y - 1, D + 6, basaltCourse);
  // North blast-furnace stem plinth
  g.box(FURNACE_CX - 28, 0, 12, FURNACE_CX + 28, FLOOR1_Y - 1, C - 1, basaltCourse);
  // West dry-carved millrace channel foundation (x = 16..A-1, z = 52..138)
  g.box(16, 0, 52, A - 1, MILLRACE_BASIN.rimY, 138, basaltCourse);
  // Carve dry millrace channel cavity (STRICTLY ZERO BAKED WATER VOXELS)
  g.clearBox(MILLRACE_BASIN.x0 + 2, MILLRACE_BASIN.floorY + 1, MILLRACE_BASIN.z0, MILLRACE_BASIN.x1 - 2, MILLRACE_BASIN.rimY + 4, MILLRACE_BASIN.z1);
  g.box(MILLRACE_BASIN.x0 + 2, MILLRACE_BASIN.floorY, MILLRACE_BASIN.z0, MILLRACE_BASIN.x1 - 2, MILLRACE_BASIN.floorY, MILLRACE_BASIN.z1, PAL.basaltDeep);
  // Iron sluice-gate frame at North millrace inlet
  g.box(MILLRACE_BASIN.x0 + 1, MILLRACE_BASIN.floorY + 1, MILLRACE_BASIN.z0, MILLRACE_BASIN.x0 + 2, MILLRACE_BASIN.rimY + 16, MILLRACE_BASIN.z0 + 2, PAL.ironDark, MAT_METAL);
  g.box(MILLRACE_BASIN.x1 - 2, MILLRACE_BASIN.floorY + 1, MILLRACE_BASIN.z0, MILLRACE_BASIN.x1 - 1, MILLRACE_BASIN.rimY + 16, MILLRACE_BASIN.z0 + 2, PAL.ironDark, MAT_METAL);
  g.box(MILLRACE_BASIN.x0 + 1, MILLRACE_BASIN.rimY + 14, MILLRACE_BASIN.z0, MILLRACE_BASIN.x1 - 1, MILLRACE_BASIN.rimY + 17, MILLRACE_BASIN.z0 + 2, PAL.copperRed, MAT_METAL);

  // 2. Exterior Narrow-Gauge Ore-Cart Rail Ramp (South +Z, z = D+1..184)
  g.box(MID_X - 20, 0, D + 1, MID_X + 20, FLOOR1_Y - 1, 184, basaltCourse);
  g.box(MID_X - 18, FLOOR1_Y - 1, D + 1, MID_X + 18, FLOOR1_Y, 182, PAL.basaltMid);
  // Oak railroad sleepers & twin bright-steel narrow-gauge ore rails extending into the foundry floor
  for (let rz = C + 28; rz <= 182; rz += 6) {
    g.box(MID_X - 11, FLOOR1_Y, rz, MID_X + 11, FLOOR1_Y, rz + 2, PAL.oakDark);
  }
  g.box(MID_X - 8, FLOOR1_Y + 1, C + 28, MID_X - 7, FLOOR1_Y + 1, 183, PAL.steelBright, MAT_METAL);
  g.box(MID_X + 7, FLOOR1_Y + 1, C + 28, MID_X + 8, FLOOR1_Y + 1, 183, PAL.steelBright, MAT_METAL);

  // Main 1F basalt forging floor
  g.box(A + 2, FLOOR1_Y - 2, C + 2, B - 2, FLOOR1_Y, D - 2, PAL.basaltDeep);

  // 3. Southeast Dry-Carved Basalt & Forged-Iron Quenching Trough (STRICTLY ZERO BAKED WATER VOXELS)
  g.box(QUENCH_BASIN.x0, QUENCH_BASIN.floorY - 2, QUENCH_BASIN.z0, QUENCH_BASIN.x1, QUENCH_BASIN.rimY, QUENCH_BASIN.z1, basaltCourse);
  g.box(QUENCH_BASIN.x0, QUENCH_BASIN.rimY, QUENCH_BASIN.z0, QUENCH_BASIN.x1, QUENCH_BASIN.rimY + 1, QUENCH_BASIN.z1, PAL.ironDark, MAT_METAL);
  g.clearBox(QUENCH_BASIN.x0 + 2, QUENCH_BASIN.floorY + 1, QUENCH_BASIN.z0 + 2, QUENCH_BASIN.x1 - 2, QUENCH_BASIN.rimY + 4, QUENCH_BASIN.z1 - 2);
  g.box(QUENCH_BASIN.x0 + 2, QUENCH_BASIN.floorY, QUENCH_BASIN.z0 + 2, QUENCH_BASIN.x1 - 2, QUENCH_BASIN.floorY, QUENCH_BASIN.z1 - 2, PAL.basaltDeep);
  // Copper cooling-water fill pipe (inlet) & iron floor drain grate (outlet)
  const midQZ = Math.floor((QUENCH_BASIN.z0 + QUENCH_BASIN.z1) / 2);
  g.box(QUENCH_BASIN.x0 - 1, QUENCH_BASIN.rimY + 1, midQZ - 1, QUENCH_BASIN.x0 + 3, QUENCH_BASIN.rimY + 2, midQZ + 1, PAL.copperRed, MAT_METAL);
  g.box(QUENCH_BASIN.x1 - 3, QUENCH_BASIN.floorY, midQZ - 1, QUENCH_BASIN.x1 - 2, QUENCH_BASIN.floorY, midQZ + 1, PAL.ironDark, MAT_METAL);
}

/* ============================================================================
 * Stage 2: Heavy Basalt Arched Foundry Walls, Armored Windows, Manifolds & Banners
 * ========================================================================== */

function carveArmoredForgeWindowZ(g, cx, y0, y1, zWall, zOutSign, glassRaw) {
  const hw = 5;
  g.clearBox(cx - hw, y0, zWall - 3, cx + hw, y1 - 2, zWall + 3);
  g.clearBox(cx - hw + 2, y1 - 1, zWall - 3, cx + hw - 2, y1 + 1, zWall + 3);
  const zOut = zWall + zOutSign * 2;
  g.box(cx - hw - 2, y0 - 2, Math.min(zWall, zOut), cx + hw + 2, y0 - 1, Math.max(zWall, zOut), PAL.ironDark, MAT_METAL);
  g.box(cx - hw - 2, y1 + 2, Math.min(zWall, zOut), cx + hw + 2, y1 + 3, Math.max(zWall, zOut), PAL.copperRed, MAT_METAL);
  // Heavy iron vertical security bars
  for (let bx = cx - hw + 2; bx <= cx + hw - 2; bx += 3) {
    g.box(bx, y0, zWall, bx, y1, zWall, PAL.ironDark, MAT_METAL);
  }
  glassRaw.push({
    gx: cx + 0.5,
    gy: (y0 + y1) * 0.5,
    gz: zWall + 0.5,
    rot: [0, 0, 0],
    size: [+(hw * 2 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)],
    tint: PAL.forgeAmber,
  });
}

function carveArmoredForgeWindowX(g, cz, y0, y1, xWall, xOutSign, glassRaw) {
  const hw = 5;
  g.clearBox(xWall - 3, y0, cz - hw, xWall + 3, y1 - 2, cz + hw);
  g.clearBox(xWall - 3, y1 - 1, cz - hw + 2, xWall + 3, y1 + 1, cz + hw - 2);
  const xOut = xWall + xOutSign * 2;
  g.box(Math.min(xWall, xOut), y0 - 2, cz - hw - 2, Math.max(xWall, xOut), y0 - 1, cz + hw + 2, PAL.ironDark, MAT_METAL);
  g.box(Math.min(xWall, xOut), y1 + 2, cz - hw - 2, Math.max(xWall, xOut), y1 + 3, cz + hw + 2, PAL.copperRed, MAT_METAL);
  for (let bz = cz - hw + 2; bz <= cz + hw - 2; bz += 3) {
    g.box(xWall, y0, bz, xWall, y1, bz, PAL.ironDark, MAT_METAL);
  }
  glassRaw.push({
    gx: xWall + 0.5,
    gy: (y0 + y1) * 0.5,
    gz: cz + 0.5,
    rot: [0, Math.PI * 0.5, 0],
    size: [+(hw * 2 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)],
    tint: PAL.forgeAmber,
  });
}

function buildFoundryWallsAndManifolds(g, glassRaw, clothRaw) {
  // 1. Main Two-Story Hollow Basalt Forging Hall (5 voxels thick with firebrick lower liner)
  g.box(A, FLOOR1_Y + 1, C, B, FLOOR2_Y, D, basaltCourse);
  g.box(A, FLOOR2_Y + 1, C, B, PLATE_Y, D, basaltUpperCourse);
  g.clearBox(A + 5, FLOOR1_Y + 1, C + 5, B - 5, PLATE_Y + 2, D - 5);

  // Heavy riveted copper seismic bands & iron eaves girders around all 4 facades
  for (const bandY of [FLOOR1_Y + 22, FLOOR2_Y - 1, PLATE_Y - 3]) {
    g.box(A - 2, bandY, C - 2, B + 2, bandY + 2, C + 1, bandY === FLOOR2_Y - 1 ? PAL.copperRed : PAL.ironDark, MAT_METAL);
    g.box(A - 2, bandY, D - 1, B + 2, bandY + 2, D + 2, bandY === FLOOR2_Y - 1 ? PAL.copperRed : PAL.ironDark, MAT_METAL);
    g.box(A - 2, bandY, C - 2, A + 1, bandY + 2, D + 2, bandY === FLOOR2_Y - 1 ? PAL.copperRed : PAL.ironDark, MAT_METAL);
    g.box(B - 1, bandY, C - 2, B + 2, bandY + 2, D + 2, bandY === FLOOR2_Y - 1 ? PAL.copperRed : PAL.ironDark, MAT_METAL);
  }

  // Heavy stepped basalt piers via ArchitecturalRelief wallFrame + steppedPier on all 4 facades
  const frontW = wallFrame(g, 'front', D);
  const rearW = wallFrame(g, 'rear', C);
  const leftW = wallFrame(g, 'left', A);
  const rightW = wallFrame(g, 'right', B);
  for (const px of [A + 3, A + 36, B - 36, B - 3]) {
    steppedPier(frontW, { center: px, base: FLOOR1_Y + 1, spring: PLATE_Y - 3, half: 2, stone: PAL.basaltMid, trim: PAL.basaltDeep });
    steppedPier(rearW, { center: px, base: FLOOR1_Y + 1, spring: PLATE_Y - 3, half: 2, stone: PAL.basaltMid, trim: PAL.basaltDeep });
  }
  for (const pz of [C + 4, MID_Z - 24, MID_Z + 24, D - 4]) {
    steppedPier(leftW, { center: pz, base: FLOOR1_Y + 1, spring: PLATE_Y - 3, half: 2, stone: PAL.basaltMid, trim: PAL.basaltDeep });
    steppedPier(rightW, { center: pz, base: FLOOR1_Y + 1, spring: PLATE_Y - 3, half: 2, stone: PAL.basaltMid, trim: PAL.basaltDeep });
  }

  // 2. Front (+Z) Industrial Arched Ore-Cart Portal (36 cells = 2.25m clear width x 44 cells tall)
  g.clearBox(MID_X - 18, FLOOR1_Y + 1, D - 5, MID_X + 18, FLOOR1_Y + 38, D + 5);
  for (let dy = 0; dy <= 7; dy += 1) {
    const span = Math.max(6, 18 - dy * 2);
    g.clearBox(MID_X - span, FLOOR1_Y + 38 + dy, D - 5, MID_X + span, FLOOR1_Y + 38 + dy, D + 5);
  }
  // Projecting iron-riveted portal pylon piers & copper guild anvil crest above arch
  for (const px of [MID_X - 23, MID_X + 18]) {
    g.box(px, FLOOR1_Y + 1, D + 1, px + 5, FLOOR2_Y + 4, D + 9, PAL.basaltDeep);
    g.box(px + 1, FLOOR1_Y + 34, D + 9, px + 4, FLOOR1_Y + 42, D + 12, PAL.ironDark, MAT_METAL);
    g.box(px + 2, FLOOR1_Y + 36, D + 10, px + 3, FLOOR1_Y + 40, D + 11, PAL.forgeAmber, MAT_LAMP);
  }
  g.box(MID_X - 24, FLOOR2_Y + 4, D + 1, MID_X + 24, FLOOR2_Y + 8, D + 10, PAL.copperRed, MAT_METAL);
  // Stylized Red-Copper Anvil Relief Crest over portal lintel
  g.box(MID_X - 10, FLOOR2_Y + 9, D + 3, MID_X + 10, FLOOR2_Y + 11, D + 6, PAL.copperBright, MAT_METAL);
  g.box(MID_X - 5, FLOOR2_Y + 12, D + 3, MID_X + 5, FLOOR2_Y + 15, D + 6, PAL.copperRed, MAT_METAL);
  g.box(MID_X - 13, FLOOR2_Y + 16, D + 2, MID_X + 13, FLOOR2_Y + 19, D + 6, PAL.brassTrim, MAT_METAL);

  // Asymmetric Front Industrial Features: West Copper Steam-Condenser Standpipe vs East Steel Ingot Dock
  g.box(A + 10, FLOOR1_Y + 1, D + 1, A + 16, FLOOR2_Y + 20, D + 7, PAL.copperRed, MAT_METAL);
  g.box(A + 9, FLOOR2_Y + 21, D + 1, A + 17, FLOOR2_Y + 24, D + 8, PAL.brassTrim, MAT_METAL);
  g.box(B - 28, FLOOR1_Y + 1, D + 1, B - 10, FLOOR1_Y + 10, D + 12, PAL.basaltDeep);
  g.box(B - 26, FLOOR1_Y + 11, D + 3, B - 12, FLOOR1_Y + 14, D + 10, PAL.steelBright, MAT_METAL);

  // 3. East (+X) External Hot-Blast Copper Return Manifolds & Pressure Vessel
  g.box(B + 1, FLOOR1_Y + 14, C + 14, B + 7, FLOOR1_Y + 20, D - 14, PAL.copperRed, MAT_METAL);
  g.box(B + 1, FLOOR2_Y + 8, C + 14, B + 7, FLOOR2_Y + 14, D - 14, PAL.copperRed, MAT_METAL);
  for (const vz of [C + 26, D - 26]) {
    g.box(B + 1, FLOOR1_Y + 1, vz - 4, B + 9, PLATE_Y - 12, vz + 4, PAL.ironDark, MAT_METAL);
    g.box(B + 1, FLOOR2_Y - 4, vz - 5, B + 10, FLOOR2_Y, vz + 5, PAL.brassTrim, MAT_METAL);
  }

  // 4. Armored Forging Hall Windows across all 4 facades
  for (const wx of [A + 22, B - 22]) {
    carveArmoredForgeWindowZ(g, wx, FLOOR1_Y + 14, FLOOR1_Y + 34, D - 1, 1, glassRaw);
    carveArmoredForgeWindowZ(g, wx, FLOOR2_Y + 10, FLOOR2_Y + 32, D - 1, 1, glassRaw);
    carveArmoredForgeWindowZ(g, wx, FLOOR1_Y + 14, FLOOR1_Y + 34, C + 1, -1, glassRaw);
    carveArmoredForgeWindowZ(g, wx, FLOOR2_Y + 10, FLOOR2_Y + 32, C + 1, -1, glassRaw);
  }
  carveArmoredForgeWindowZ(g, MID_X, FLOOR2_Y + 22, PLATE_Y - 8, D - 1, 1, glassRaw);
  for (const wz of [C + 24, D - 24]) {
    carveArmoredForgeWindowX(g, wz, FLOOR2_Y + 10, FLOOR2_Y + 32, A + 1, -1, glassRaw);
    carveArmoredForgeWindowX(g, wz, FLOOR2_Y + 10, FLOOR2_Y + 32, B - 1, 1, glassRaw);
  }
  carveArmoredForgeWindowX(g, MID_Z, FLOOR1_Y + 14, FLOOR1_Y + 34, B - 1, 1, glassRaw);

  // 5. 8 Copperanvil Guild Forge Banners (STRICTLY `pin: 'top'`)
  const bannerSpecs = [
    { gx: MID_X - 28, gy: FLOOR2_Y + 22, gz: D + 4, rot: [0, 0, 0], tint: PAL.guildCrimson },
    { gx: MID_X + 28, gy: FLOOR2_Y + 22, gz: D + 4, rot: [0, 0, 0], tint: PAL.guildCrimson },
    { gx: A + 22, gy: FLOOR2_Y + 20, gz: C - 4, rot: [0, Math.PI, 0], tint: PAL.guildOchre },
    { gx: B - 22, gy: FLOOR2_Y + 20, gz: C - 4, rot: [0, Math.PI, 0], tint: PAL.guildOchre },
    { gx: A - 4, gy: FLOOR2_Y + 20, gz: C + 24, rot: [0, -Math.PI * 0.5, 0], tint: PAL.guildCrimson },
    { gx: A - 4, gy: FLOOR2_Y + 20, gz: D - 24, rot: [0, -Math.PI * 0.5, 0], tint: PAL.guildCrimson },
    { gx: B + 11, gy: FLOOR2_Y + 20, gz: MID_Z - 14, rot: [0, Math.PI * 0.5, 0], tint: PAL.guildOchre },
    { gx: B + 11, gy: FLOOR2_Y + 20, gz: MID_Z + 14, rot: [0, Math.PI * 0.5, 0], tint: PAL.guildOchre },
  ];
  for (const bs of bannerSpecs) {
    clothRaw.push({
      gx: bs.gx,
      gy: bs.gy,
      gz: bs.gz,
      rot: bs.rot,
      size: [0.68, 1.75],
      tint: bs.tint,
      pin: 'top',
      amplitude: 0.045,
    });
  }
}

/* ============================================================================
 * Stage 3: Blast Furnace Stack, Waterwheel, Trip-Hammer, Anvil, Roof & Catwalk
 * ========================================================================== */

function buildFurnaceWaterwheelHammerAndRoof(g, glassRaw) {
  // 1. Rear Towering Iron-Hooped Blast Furnace & TRUE Unobstructed 6x6 Vertical Flue (y = 24..186)
  for (let y = FLOOR1_Y + 1; y <= FLUE_TOP_Y; y += 1) {
    const t = (y - FLOOR1_Y) / (FLUE_TOP_Y - FLOOR1_Y);
    const half = Math.max(8, Math.round(18 - t * 9));
    g.box(FURNACE_CX - half, y, FURNACE_CZ - half, FURNACE_CX + half, y, FURNACE_CZ + half, basaltCourse);
    // Forged-iron compression hoops every 16 vertical cells
    if ((y - FLOOR1_Y) % 16 === 0 || (y - FLOOR1_Y) % 16 === 1) {
      g.box(FURNACE_CX - half - 1, y, FURNACE_CZ - half - 1, FURNACE_CX + half + 1, y, FURNACE_CZ + half + 1, PAL.ironDark, MAT_METAL);
    }
  }
  // Copper hot-blast tuyere pipes feeding into the blast furnace flanks
  for (const sx of [-1, 1]) {
    g.box(FURNACE_CX + sx * 16, FLOOR1_Y + 18, FURNACE_CZ - 3, FURNACE_CX + sx * 24, FLOOR1_Y + 24, C + 2, PAL.copperRed, MAT_METAL);
  }
  // Open molten-slag tapping hearth mouth facing South (+Z) into 1F forging hall
  g.clearBox(FURNACE_CX - 6, FLOOR1_Y + 2, FURNACE_CZ - 3, FURNACE_CX + 6, FLOOR1_Y + 18, C + 8);
  g.box(FURNACE_CX - 5, FLOOR1_Y + 2, FURNACE_CZ - 2, FURNACE_CX + 5, FLOOR1_Y + 6, FURNACE_CZ + 4, PAL.moltenSlag, MAT_LAMP);
  g.box(FURNACE_CX - 7, FLOOR1_Y + 18, FURNACE_CZ + 6, FURNACE_CX + 7, FLOOR1_Y + 21, C + 6, PAL.ironDark, MAT_METAL);
  // Flared iron spark-arrestor crown at FLUE_TOP_Y
  g.box(FURNACE_CX - 11, FLUE_TOP_Y - 3, FURNACE_CZ - 11, FURNACE_CX + 11, FLUE_TOP_Y, FURNACE_CZ + 11, PAL.ironDark, MAT_METAL);
  g.box(FURNACE_CX - 10, FLUE_TOP_Y + 1, FURNACE_CZ - 10, FURNACE_CX + 10, FLUE_TOP_Y + 2, FURNACE_CZ + 10, PAL.copperRed, MAT_METAL);
  // Carve continuous unobstructed 6x6 vertical hollow flue straight to open sky
  g.clearBox(FURNACE_CX - 3, FLOOR1_Y + 12, FURNACE_CZ - 3, FURNACE_CX + 2, FLUE_TOP_Y + 5, FURNACE_CZ + 2);

  // 2. West Octagonal Iron-Bound Waterwheel & Drive Axle piercing West Wall
  const rOut = 20;
  const rIn = 15;
  for (let dz = -rOut; dz <= rOut; dz += 1) {
    for (let dy = -rOut; dy <= rOut; dy += 1) {
      const dist = Math.hypot(dy, dz);
      const isOct = Math.abs(dy) + Math.abs(dz) <= rOut * 1.42;
      if (isOct && dist <= rOut && dist >= rIn) {
        g.box(WHEEL_X - 4, WHEEL_CY + dy, WHEEL_CZ + dz, WHEEL_X + 4, WHEEL_CY + dy, WHEEL_CZ + dz, dist > rOut - 2 ? PAL.ironDark : PAL.oakDark);
      } else if (dist < rIn && (Math.abs(dy) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dy) - Math.abs(dz)) <= 1)) {
        g.box(WHEEL_X - 2, WHEEL_CY + dy, WHEEL_CZ + dz, WHEEL_X + 2, WHEEL_CY + dy, WHEEL_CZ + dz, PAL.oakWarm);
      }
    }
  }
  // Copper drive hub & forged-iron horizontal camshaft running from waterwheel into 1F trip-hammer bay
  g.box(WHEEL_X - 6, WHEEL_CY - 4, WHEEL_CZ - 4, WHEEL_X + 6, WHEEL_CY + 4, WHEEL_CZ + 4, PAL.copperRed, MAT_METAL);
  g.box(WHEEL_X, WHEEL_CY - 2, WHEEL_CZ - 2, A + 32, WHEEL_CY + 2, WHEEL_CZ + 2, PAL.ironDark, MAT_METAL);

  // 3. Interior 1F Heavy Cam Trip-Hammer & Giant Red-Copper Master Anvil
  // Cam wheel & massive oak-and-iron pivot stanchions
  g.box(A + 16, FLOOR1_Y + 1, WHEEL_CZ - 6, A + 22, WHEEL_CY + 6, WHEEL_CZ + 6, PAL.ironDark, MAT_METAL);
  g.box(A + 28, FLOOR1_Y + 1, WHEEL_CZ - 5, A + 34, FLOOR1_Y + 26, WHEEL_CZ + 5, PAL.oakDark);
  // Heavy tilted trip-hammer beam arm & forged iron hammerhead
  g.box(A + 18, FLOOR1_Y + 20, WHEEL_CZ - 2, A + 46, FLOOR1_Y + 25, WHEEL_CZ + 2, PAL.oakWarm);
  g.box(A + 42, FLOOR1_Y + 15, WHEEL_CZ - 4, A + 50, FLOOR1_Y + 28, WHEEL_CZ + 4, PAL.ironDark, MAT_METAL);
  // Giant Red-Copper & Bright-Steel Master Anvil directly beneath hammerhead
  const anvX = A + 46;
  g.box(anvX - 7, FLOOR1_Y + 1, WHEEL_CZ - 6, anvX + 7, FLOOR1_Y + 4, WHEEL_CZ + 6, PAL.basaltMid);
  g.box(anvX - 5, FLOOR1_Y + 5, WHEEL_CZ - 4, anvX + 5, FLOOR1_Y + 10, WHEEL_CZ + 4, PAL.copperRed, MAT_METAL);
  g.box(anvX - 8, FLOOR1_Y + 11, WHEEL_CZ - 5, anvX + 8, FLOOR1_Y + 14, WHEEL_CZ + 5, PAL.steelBright, MAT_METAL);

  // 4. Verdigris-Patina Slate Gable Roof & Raised Monitor Clerestory Heat-Vent Ridge
  const roofH = RIDGE_Y - PLATE_Y;
  const halfSpanZ = Math.floor((D - C) * 0.5) + 4;
  for (let dy = 0; dy <= roofH; dy += 1) {
    const y = PLATE_Y + dy;
    const inset = Math.round((dy / roofH) * halfSpanZ);
    const z0 = MID_Z - halfSpanZ + inset;
    const z1 = MID_Z + halfSpanZ - inset;
    if (z0 <= z1) {
      g.box(A - 3, y, z0, B + 3, y, z0 + 3, verdigrisRoofCourse);
      g.box(A - 3, y, z1 - 3, B + 3, y, z1, verdigrisRoofCourse);
      // Copper standing-seam roof ribs every 20 cells along X
      for (let rx = A; rx <= B; rx += 20) {
        g.box(rx, y, z0 - 1, rx + 1, y, z0 + 1, PAL.copperRed, MAT_METAL);
        g.box(rx, y, z1 - 1, rx + 1, y, z1 + 1, PAL.copperRed, MAT_METAL);
      }
      if (z0 + 4 <= z1 - 4) {
        g.box(A, y, z0 + 4, A + 3, y, z1 - 4, basaltUpperCourse);
        g.box(B - 3, y, z0 + 4, B, y, z1 - 4, basaltUpperCourse);
      }
    }
  }
  // Raised Industrial Monitor Clerestory along the ridge (y = RIDGE_Y-2..RIDGE_Y+14)
  g.box(A + 14, RIDGE_Y - 2, MID_Z - 12, B - 14, RIDGE_Y + 10, MID_Z + 12, PAL.ironDark, MAT_METAL);
  g.clearBox(A + 18, RIDGE_Y, MID_Z - 13, B - 18, RIDGE_Y + 8, MID_Z + 13);
  g.box(A + 12, RIDGE_Y + 11, MID_Z - 14, B - 12, RIDGE_Y + 14, MID_Z + 14, verdigrisRoofCourse);
  for (const mx of [A + 34, MID_X, B - 34]) {
    glassRaw.push({
      gx: mx,
      gy: RIDGE_Y + 4,
      gz: MID_Z + 12.2,
      rot: [0, 0, 0],
      size: [+(18 * VS).toFixed(4), +(8 * VS).toFixed(4)],
      tint: PAL.forgeAmber,
    });
  }

  // 5. Walkable 2F Overhead Crane Catwalk & Solid 6-Connected Iron-Oak Staircase
  g.box(A + 5, FLOOR2_Y - 2, C + 5, B - 5, FLOOR2_Y, C + 32, PAL.oakWarm);
  g.box(B - 28, FLOOR2_Y - 2, C + 32, B - 5, FLOOR2_Y, D - 5, PAL.oakWarm);
  g.box(A + 5, FLOOR2_Y - 2, D - 24, B - 5, FLOOR2_Y, D - 5, PAL.oakWarm);
  // Iron safety railings along open catwalk edges
  g.box(A + 5, FLOOR2_Y + 1, C + 32, B - 28, FLOOR2_Y + 6, C + 33, PAL.ironDark, MAT_METAL);
  g.box(B - 29, FLOOR2_Y + 1, C + 32, B - 28, FLOOR2_Y + 6, D - 24, PAL.ironDark, MAT_METAL);
  g.box(A + 5, FLOOR2_Y + 1, D - 25, B - 28, FLOOR2_Y + 6, D - 24, PAL.ironDark, MAT_METAL);

  // Solid 6-Connected Staircase (1F FLOOR1_Y -> 2F FLOOR2_Y) along North-East interior wall
  const steps = 16;
  for (let s = 0; s < steps; s += 1) {
    const sx0 = 122 + s * 3;
    const sx1 = sx0 + 3;
    const sy = FLOOR1_Y + 1 + s * 3;
    g.box(sx0, FLOOR1_Y + 1, C + 7, sx1, sy, C + 18, PAL.basaltMid);
    g.box(sx0, sy, C + 7, sx1, sy, C + 18, PAL.oakWarm);
    g.clearBox(sx0, sy + 1, C + 6, sx1, FLOOR2_Y + 16, C + 19);
  }
}

/* ============================================================================
 * Occupancy Measurement & Final Module Build
 * ========================================================================== */

function measureOccupied(g) {
  let minX = g.W;
  let maxX = -1;
  let minZ = g.D;
  let maxZ = -1;
  for (let y = 0; y < g.H; y += 1) {
    for (let z = 0; z < g.D; z += 1) {
      for (let x = 0; x < g.W; x += 1) {
        if (g.get(x, y, z) !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    minX,
    maxX,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassRaw = [];
  const clothRaw = [];

  buildPlinthRailsMillraceAndQuench(g);
  buildFoundryWallsAndManifolds(g, glassRaw, clothRaw);
  buildFurnaceWaterwheelHammerAndRoof(g, glassRaw);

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
        tint: p.tint ?? PAL.forgeAmber,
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
        pin: cp.pin === 'left' ? 'left' : 'top',
        amplitude: cp.amplitude ?? 0.045,
        phase: +(idx * 0.72).toFixed(2),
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
    kineticParts: [],
  });

  // Directly shift vertex Y buffers & per-buffer bounds by ORIGIN_Y (-GRADE * VS) for zero-drift LOD0 & LOD1 alignment
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
    if (buf.bounds && buf.bounds.min && buf.bounds.max) {
      buf.bounds.min.y = +(buf.bounds.min.y + ORIGIN_Y).toFixed(4);
      buf.bounds.max.y = +(buf.bounds.max.y + ORIGIN_Y).toFixed(4);
    }
  }
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;

  h.spec = spec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.kineticParts = [];
  h.kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'west_millrace_ironwood_waterwheel',
      kind: 'waterwheel_rotation',
      position: Object.freeze([lx(WHEEL_X), ly(WHEEL_CY), lz(WHEEL_CZ)]),
      speedRadPerSec: 0.45,
    }),
    Object.freeze({
      id: 'cam_driven_trip_hammer_arm',
      kind: 'trip_hammer_strike_cycle',
      position: Object.freeze([lx(A + 32), ly(FLOOR1_Y + 22), lz(WHEEL_CZ)]),
      cycleHz: 0.6,
    }),
  ]);
  h.paletteAccentHex = shadeColorHex(PAL.copperRed, 0.94);

  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "partial";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.875,10.625,11.125],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"chamber","x":0,"z":0,"hx":4.35,"hz":4.45,"floorY":0,"ceiling":9.0313}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6.25},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.35},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6.25},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1353,"y":0,"z":-0.075},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1353,"y":0,"z":-0.825},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1353,"y":0,"z":-0.075},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1353,"y":0,"z":-0.29},"yaw":3.1416},"contactLocal":{"position":{"x":1.1353,"y":0,"z":-0.99},"yaw":3.1416},"exitLocal":{"position":{"x":1.1353,"y":0,"z":-0.29},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":5.15},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":4.3},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":5.15},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.35]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1353,0,-0.825],"domain":"smithing"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1353,0,-0.99],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,4.3]}]});
export const kineticParts = Object.freeze([]);
export const fluidContainers = Object.freeze([{"id":"c4_ca_bld_blast_furnace_trip_hammer_foundry_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c4_ca_bld_blast_furnace_trip_hammer_foundry_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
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
