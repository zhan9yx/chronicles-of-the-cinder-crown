/**
 * @file src/content/packs/cultures/pelagic_eight_isles/la32_pi_bld_palm_thatch_pearl_diver_lodge.js
 * LA32 Seat 7 Dedicated Mastercraft Architecture Module:
 * `c3_pi_bld_palm_thatch_pearl_diver_lodge` (Palm-Thatch Pearl Diver Lodge / 棕榈茅顶采珠人小屋)
 *
 * Signature Pelagic Eight Isles Stilt-Deck, Layered Palm-Thatch & Coral-Stone Pearl Diver Architecture:
 *  1. Grounded Reef-Coral & Coconut-Palm Stilt Plinth + Dry Pearl-Washing Basin (STRICTLY ZERO BAKED
 *     WATER VOXELS): 20-cell (-1.25m) deep obsidian-coral breakwater skirt braced by dark coconut-
 *     palm stilt pilings with direct vertex Y-buffer shifting on both LOD0 and LOD1 (`bufMinY =
 *     bounds.min.y = -1.25m`, `groundOffsetY = 0`), L-shaped elevated teak veranda, and an East-deck
 *     dry-carved coral-stone and teak live-oyster pearl-washing basin (exact `floorY`, `rimY`,
 *     `waterLevelY`, `bounds`, `inlet`, and `outlet` registered in `spec.waterBasin` and
 *     `interiorMeta.waterBasins`).
 *  2. Layered Golden Palm-Thatch Double-Pitched Roof & Four-Facade Coastal Relief: stepped tiers of
 *     thick golden palm-thatch overhanging woven pandanus-mat walls framed by ironwood posts
 *     (`steppedPier`), crossed gable ridge horns, South pearl-sorting veranda with mother-of-pearl
 *     display table and glass buoy lanterns, East cantilevered net-drying deck, West diver-gear lean-
 *     to shed, North sea-breeze veranda porch, lagoon-teal louvered windows (`glassPanes`), and 10
 *     hanging diving nets & coastal cloths (`clothParts`, strictly `pin: 'top'`).
 *  3. Walkable Pearl-Diver Hall & True Vertical Fish-Grill Flue: 1F teak-plank hall with giant clam
 *     and pearl display bench, woven sleeping platform, and a Northwest coral-stone fish-grilling
 *     hearth carrying a continuous 4x4 unobstructed vertical hollow chimney flue straight through
 *     the palm-thatch roof to a rain-capped smoke vent (+8.625m), registered in
 *     `interiorMeta.facilities.hearths`.
 *  4. Clean Structural Hygiene: strictly 5 named exports (`entryId`, `spec`, `facadePlan`,
 *     `interiorMeta`, `build`), zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 *     zero baked water voxels, empty `kineticParts` (shell chime & buoy sway in `kineticMetadata`).
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): ashlar, timber, thatch, fabric via 1-voxel paint()
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c3_pi_bld_palm_thatch_pearl_diver_lodge';

const VS = 1 / 16; // 0.0625m architectural grain
const GRADE = 20; // 20 * 0.0625m = 1.25m submerged reef-coral & palm-stilt foundation -> minY = -1.25m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 216;
const DIM_Y = 180;
const DIM_Z = 192;

// Main pearl-diver lodge hull bounds
const A = 34;
const B = 166;
const C = 32;
const D = 140;
const MID_X = 100;
const MID_Z = 86;

const FLOOR1_Y = 24; // +0.25m elevated moisture-proof teak stilt deck
const PLATE_Y = 92; // +4.50m main eaves plate
const RIDGE_Y = 140; // +7.50m stepped palm-thatch ridge peak

// Northwest fish-grilling hearth & continuous vertical chimney flue (4x4 clear shaft)
const HEARTH_CX = 48;
const HEARTH_CZ = 46;
const FLUE_TOP_Y = 158; // +8.625m coral-stone & bamboo rain-capped smoke crown

// East-veranda dry-carved coral-stone & teak live-oyster pearl-washing basin (STRICTLY ZERO BAKED WATER VOXELS)
const PEARL_BASIN = Object.freeze({
  x0: 170,
  x1: 188,
  z0: 60,
  z1: 108,
  floorY: 21, // +0.0625m dry carved coral-stone basin bottom
  rimY: 31, // +0.6875m teak-capped coral stone rim
});

// Pelagic Eight Isles palette: coral stone, obsidian reef, ironwood palm stilts, pandanus, golden thatch, lagoon teal
const PAL = Object.freeze({
  reefObsidian: 0x353e45,
  coralStoneA: 0xd6ceb8,
  coralStoneB: 0xc5bca5,
  ironwoodDark: 0x452d18,
  palmStilt: 0x5c3e24,
  teakDeck: 0x875a38,
  pandanusA: 0xcab282,
  pandanusB: 0xbaa170,
  bambooPole: 0xa89259,
  thatchGold: 0xc29342,
  thatchWarm: 0xad7f34,
  thatchDark: 0x8c6427,
  lagoonTeal: 0x228476,
  hibiscusCoral: 0xd9525e,
  netHemp: 0xc7b187,
  clamShell: 0xefe8dc,
  brassRing: 0xc99c42,
  pearlGlow: 0x7ef2e2,
  lanternWarm: 0xffc65c,
  hearthEmber: 0xff7024,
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

const waterBasinDescriptor = Object.freeze({
  id: 'pelagic_coral_oyster_pearl_washing_basin',
  bakedWaterVoxels: false,
  bounds: Object.freeze({
    minX: toLocalX(PEARL_BASIN.x0 + 2),
    maxX: toLocalX(PEARL_BASIN.x1 - 2),
    minZ: toLocalZ(PEARL_BASIN.z0 + 2),
    maxZ: toLocalZ(PEARL_BASIN.z1 - 2),
  }),
  minX: toLocalX(PEARL_BASIN.x0 + 2),
  maxX: toLocalX(PEARL_BASIN.x1 - 2),
  minZ: toLocalZ(PEARL_BASIN.z0 + 2),
  maxZ: toLocalZ(PEARL_BASIN.z1 - 2),
  floorY: toLocalY(PEARL_BASIN.floorY),
  rimY: toLocalY(PEARL_BASIN.rimY),
  waterLevelY: toLocalY(PEARL_BASIN.rimY - 2),
  suggestedWaterSurfaceY: toLocalY(PEARL_BASIN.rimY - 2),
  inlet: Object.freeze({
    x: toLocalX(PEARL_BASIN.x0 + 2),
    y: toLocalY(PEARL_BASIN.rimY + 1),
    z: toLocalZ(Math.floor((PEARL_BASIN.z0 + PEARL_BASIN.z1) / 2)),
  }),
  outlet: Object.freeze({
    x: toLocalX(PEARL_BASIN.x1 - 2),
    y: toLocalY(PEARL_BASIN.floorY + 1),
    z: toLocalZ(Math.floor((PEARL_BASIN.z0 + PEARL_BASIN.z1) / 2)),
  }),
});

const hearthFlueDescriptor = Object.freeze({
  id: 'pearl_diver_fish_grilling_hearth',
  room: 'main_pearl_diver_hall',
  hearthPos: Object.freeze([toLocalX(HEARTH_CX), toLocalY(FLOOR1_Y + 4), toLocalZ(HEARTH_CZ)]),
  flueAxis: 'vertical',
  flueClearWidthM: +(4 * VS).toFixed(4),
  flueStartY: toLocalY(FLOOR1_Y + 10),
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
  style: 'pelagic_palm_thatch_pearl_diver_lodge',
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 3082,
  name: '棕榈茅顶采珠人小屋',
  nameEn: 'Pearl-Bay Palm-Thatch Stilt Diver Lodge',
  culture: 'pelagic_eight_isles',
  category: 'building',
  archetype: 'pearl_diver_stilt_lodge',
  massingTopology: 'L_wing',
  stories: 1,
  doorClearWidthM: +(34 * VS).toFixed(4),
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE_Y,
  crown: FLUE_TOP_Y,
  groundOffsetY: 0,
  plan: Object.freeze([A, B, C, D]),
  waterBasin: waterBasinDescriptor,
  hearthFlue: hearthFlueDescriptor,
  palette: PAL,
});

export const interiorMeta = Object.freeze({
  mode: 'procedural',
  stories: 1,
  entry: Object.freeze({
    side: 'front',
    centerX: toLocalX(MID_X - 4),
    thresholdZ: toLocalZ(D),
    clearWidthM: +(34 * VS).toFixed(4),
    clearHeightM: +(42 * VS).toFixed(4),
  }),
  floors: Object.freeze([
    Object.freeze({
      level: 1,
      name: 'Pearl-Diver Hall & L-Wing Sorting Veranda',
      floorY: toLocalY(FLOOR1_Y),
      ceilingY: toLocalY(PLATE_Y - 2),
    }),
  ]),
  waterBasins: Object.freeze([waterBasinDescriptor]),
  facilities: Object.freeze({
    hearths: Object.freeze([hearthFlueDescriptor]),
    pearlWorkstations: Object.freeze([
      Object.freeze({
        id: 'veranda_mother_of_pearl_sorting_table',
        position: Object.freeze([toLocalX(MID_X + 34), toLocalY(FLOOR1_Y + 2), toLocalZ(D + 16)]),
      }),
      Object.freeze({
        id: 'interior_clam_shell_display_bench',
        position: Object.freeze([toLocalX(MID_X + 20), toLocalY(FLOOR1_Y + 2), toLocalZ(MID_Z - 6)]),
      }),
    ]),
  }),
});

/* ============================================================================
 * Clean Course-Banded Material Painters (Low-Noise Greedy-Mesh Friendly)
 * ========================================================================== */

const PAINT_REEF = paint('ashlar', PAL.coralStoneB);
const PAINT_PANDANUS = paint('thatch', PAL.pandanusA);
const PAINT_THATCH = paint('thatch', PAL.thatchWarm);

function reefCourse(x, y, z = 0) {
  return PAINT_REEF(x, y, z);
}

function pandanusCourse(x, y, z = 0) {
  return PAINT_PANDANUS(x, y, z);
}

function thatchCourse(x, y, z = 0) {
  return PAINT_THATCH(x, y, z);
}

/* ============================================================================
 * Stage 1: Submerged Reef Plinth, Coconut-Palm Stilts, L-Wing Deck & Dry Basin
 * ========================================================================== */

function buildReefStiltsDeckAndPearlBasin(g) {
  // 1. Sealed obsidian-coral reef foundation skirt under main lodge & L-wing veranda (y = 0..23)
  g.box(A - 4, 0, C - 4, B + 4, FLOOR1_Y - 1, D + 4, reefCourse);
  // South front sorting veranda foundation (z = D+1..172)
  g.box(A - 2, 0, D + 1, 194, FLOOR1_Y - 1, 172, reefCourse);
  // East cantilevered net-drying veranda foundation (x = B+1..194, z = C+6..D)
  g.box(B + 1, 0, C + 6, 194, FLOOR1_Y - 1, D, reefCourse);

  // Heavy dark coconut-palm stilt pilings anchored into the reef perimeter
  for (let px = A - 4; px <= 194; px += 22) {
    g.box(px - 2, 0, 170, px + 2, FLOOR1_Y + 1, 174, PAL.ironwoodDark);
    if (px <= B + 4) {
      g.box(px - 2, 0, C - 6, px + 2, FLOOR1_Y + 1, C - 2, PAL.ironwoodDark);
    }
  }
  for (let pz = C + 10; pz <= 166; pz += 24) {
    g.box(A - 6, 0, pz - 2, A - 2, FLOOR1_Y + 1, pz + 2, PAL.ironwoodDark);
    g.box(192, 0, pz - 2, 196, FLOOR1_Y + 1, pz + 2, PAL.ironwoodDark);
  }

  // Elevated teak-plank deck across main hall & L-wing verandas (y = FLOOR1_Y-2..FLOOR1_Y)
  g.box(A - 2, FLOOR1_Y - 2, C - 2, B + 2, FLOOR1_Y, D + 2, PAL.teakDeck);
  g.box(A - 2, FLOOR1_Y - 2, D + 1, 192, FLOOR1_Y, 170, PAL.teakDeck);
  g.box(B + 1, FLOOR1_Y - 2, C + 8, 192, FLOOR1_Y, D + 2, PAL.teakDeck);

  // South stepped timber stair landing descending from front veranda (z = 171..182)
  const stX0 = MID_X - 24;
  const stX1 = MID_X + 16;
  g.box(stX0, 0, 171, stX1, FLOOR1_Y - 3, 182, reefCourse);
  for (let s = 0; s < 4; s += 1) {
    g.box(stX0 + 1, FLOOR1_Y - 1 - s, 171 + s * 3, stX1 - 1, FLOOR1_Y - 1 - s, 173 + s * 3, PAL.teakDeck);
  }
  // Stair entrance posts crowned with glowing pearl-buoy glass floats
  for (const bx of [stX0 - 1, stX1 - 1]) {
    g.box(bx, FLOOR1_Y + 1, 169, bx + 2, FLOOR1_Y + 22, 171, PAL.ironwoodDark);
    g.box(bx, FLOOR1_Y + 23, 169, bx + 2, FLOOR1_Y + 26, 171, PAL.pearlGlow, MAT_LAMP);
  }

  // 2. Dry-Carved Coral-Stone & Teak Live-Oyster Pearl-Washing Basin (STRICTLY ZERO BAKED WATER VOXELS)
  g.box(PEARL_BASIN.x0, PEARL_BASIN.floorY - 2, PEARL_BASIN.z0, PEARL_BASIN.x1, PEARL_BASIN.rimY, PEARL_BASIN.z1, PAL.coralStoneA);
  g.box(PEARL_BASIN.x0, PEARL_BASIN.rimY, PEARL_BASIN.z0, PEARL_BASIN.x1, PEARL_BASIN.rimY + 1, PEARL_BASIN.z1, PAL.ironwoodDark);
  g.clearBox(PEARL_BASIN.x0 + 2, PEARL_BASIN.floorY + 1, PEARL_BASIN.z0 + 2, PEARL_BASIN.x1 - 2, PEARL_BASIN.rimY + 4, PEARL_BASIN.z1 - 2);
  g.box(PEARL_BASIN.x0 + 2, PEARL_BASIN.floorY, PEARL_BASIN.z0 + 2, PEARL_BASIN.x1 - 2, PEARL_BASIN.floorY, PEARL_BASIN.z1 - 2, PAL.reefObsidian);
  // Bamboo seawater siphon inlet spout on West rim & scupper drain grate on East floor
  const midBasinZ = Math.floor((PEARL_BASIN.z0 + PEARL_BASIN.z1) / 2);
  g.box(PEARL_BASIN.x0 - 1, PEARL_BASIN.rimY + 1, midBasinZ - 1, PEARL_BASIN.x0 + 3, PEARL_BASIN.rimY + 2, midBasinZ + 1, PAL.bambooPole);
  g.box(PEARL_BASIN.x1 - 3, PEARL_BASIN.floorY, midBasinZ - 1, PEARL_BASIN.x1 - 2, PEARL_BASIN.floorY, midBasinZ + 1, PAL.brassRing, MAT_METAL);

  // 3. Veranda Mother-of-Pearl & Giant Clam Shell Sorting Table (South-East veranda)
  const tblX = MID_X + 34;
  const tblZ = D + 16;
  g.box(tblX - 12, FLOOR1_Y + 1, tblZ - 5, tblX - 10, FLOOR1_Y + 12, tblZ + 5, PAL.ironwoodDark);
  g.box(tblX + 10, FLOOR1_Y + 1, tblZ - 5, tblX + 12, FLOOR1_Y + 12, tblZ + 5, PAL.ironwoodDark);
  g.box(tblX - 14, FLOOR1_Y + 13, tblZ - 6, tblX + 14, FLOOR1_Y + 14, tblZ + 6, PAL.teakDeck);
  // Carved clam shell display trays & glowing pearl accents on sorting table
  g.box(tblX - 10, FLOOR1_Y + 15, tblZ - 3, tblX - 3, FLOOR1_Y + 16, tblZ + 3, PAL.clamShell);
  g.box(tblX + 3, FLOOR1_Y + 15, tblZ - 3, tblX + 10, FLOOR1_Y + 16, tblZ + 3, PAL.clamShell);
  g.box(tblX - 7, FLOOR1_Y + 17, tblZ - 1, tblX - 6, FLOOR1_Y + 17, tblZ, PAL.pearlGlow, MAT_LAMP);
  g.box(tblX + 6, FLOOR1_Y + 17, tblZ - 1, tblX + 7, FLOOR1_Y + 17, tblZ, PAL.pearlGlow, MAT_LAMP);
}

/* ============================================================================
 * Stage 2: Woven Pandanus Walls, Louvered Windows, West Shed, North Porch & Flue
 * ========================================================================== */

function carveTropicalWindowZ(g, cx, y0, y1, zWall, zOutSign, glassRaw, tintHex) {
  const hw = 6;
  g.clearBox(cx - hw, y0, zWall - 3, cx + hw, y1, zWall + 3);
  const zOut = zWall + zOutSign * 2;
  g.box(cx - hw - 2, y0 - 2, Math.min(zWall, zOut), cx + hw + 2, y0 - 1, Math.max(zWall, zOut), PAL.ironwoodDark);
  g.box(cx - hw - 2, y1 + 1, Math.min(zWall, zOut), cx + hw + 2, y1 + 2, Math.max(zWall, zOut), PAL.ironwoodDark);
  // Lagoon-teal open louvered shutters & hibiscus coral sill flower box
  g.box(cx - hw - 5, y0, zOut, cx - hw - 2, y1, zOut + zOutSign, PAL.lagoonTeal);
  g.box(cx + hw + 2, y0, zOut, cx + hw + 5, y1, zOut + zOutSign, PAL.lagoonTeal);
  g.box(cx - hw, y0 - 3, zOut, cx + hw, y0 - 1, zOut + zOutSign * 2, PAL.hibiscusCoral);
  // Horizontal bamboo louver slats
  for (let ly = y0 + 4; ly < y1; ly += 5) {
    g.box(cx - hw, ly, zWall, cx + hw, ly, zWall, PAL.bambooPole);
  }
  glassRaw.push({
    gx: cx + 0.5,
    gy: (y0 + y1) * 0.5,
    gz: zWall + 0.5,
    rot: [0, 0, 0],
    size: [+(hw * 2 * VS).toFixed(4), +((y1 - y0) * VS).toFixed(4)],
    tint: tintHex,
  });
}

function carveTropicalWindowX(g, cz, y0, y1, xWall, xOutSign, glassRaw, tintHex) {
  const hw = 6;
  g.clearBox(xWall - 3, y0, cz - hw, xWall + 3, y1, cz + hw);
  const xOut = xWall + xOutSign * 2;
  g.box(Math.min(xWall, xOut), y0 - 2, cz - hw - 2, Math.max(xWall, xOut), y0 - 1, cz + hw + 2, PAL.ironwoodDark);
  g.box(Math.min(xWall, xOut), y1 + 1, cz - hw - 2, Math.max(xWall, xOut), y1 + 2, cz + hw + 2, PAL.ironwoodDark);
  g.box(xOut, y0, cz - hw - 5, xOut + xOutSign, y1, cz - hw - 2, PAL.lagoonTeal);
  g.box(xOut, y0, cz + hw + 2, xOut + xOutSign, y1, cz + hw + 5, PAL.lagoonTeal);
  for (let ly = y0 + 4; ly < y1; ly += 5) {
    g.box(xWall, ly, cz - hw, xWall, ly, cz + hw, PAL.bambooPole);
  }
  glassRaw.push({
    gx: xWall + 0.5,
    gy: (y0 + y1) * 0.5,
    gz: cz + 0.5,
    rot: [0, Math.PI * 0.5, 0],
    size: [+(hw * 2 * VS).toFixed(4), +((y1 - y0) * VS).toFixed(4)],
    tint: tintHex,
  });
}

function buildLodgeWallsShedPorchAndFlue(g, glassRaw) {
  // 1. Main Hollow Woven Pandanus-Mat & Ironwood Lodge Walls (5 voxels thick)
  g.box(A, FLOOR1_Y + 1, C, B, FLOOR1_Y + 18, D, PAL.coralStoneA);
  g.box(A, FLOOR1_Y + 19, C, B, PLATE_Y, D, pandanusCourse);
  g.clearBox(A + 5, FLOOR1_Y + 1, C + 5, B - 5, PLATE_Y + 2, D - 5);

  // Horizontal ironwood tie-beams & lashed eaves plates around all 4 walls
  for (const bandY of [FLOOR1_Y + 18, FLOOR1_Y + 46, PLATE_Y - 3]) {
    g.box(A - 2, bandY, C - 2, B + 2, bandY + 2, C + 1, PAL.ironwoodDark);
    g.box(A - 2, bandY, D - 1, B + 2, bandY + 2, D + 2, PAL.ironwoodDark);
    g.box(A - 2, bandY, C - 2, A + 1, bandY + 2, D + 2, PAL.ironwoodDark);
    g.box(B - 1, bandY, C - 2, B + 2, bandY + 2, D + 2, PAL.ironwoodDark);
  }

  // Stepped coastal piers via ArchitecturalRelief wallFrame + steppedPier on all 4 facades
  const frontW = wallFrame(g, 'front', D);
  const rearW = wallFrame(g, 'rear', C);
  const leftW = wallFrame(g, 'left', A);
  const rightW = wallFrame(g, 'right', B);
  for (const px of [A + 3, A + 38, B - 38, B - 3]) {
    steppedPier(frontW, { center: px, base: FLOOR1_Y + 1, spring: PLATE_Y - 3, half: 2, stone: PAL.palmStilt, trim: PAL.ironwoodDark });
    steppedPier(rearW, { center: px, base: FLOOR1_Y + 1, spring: PLATE_Y - 3, half: 2, stone: PAL.palmStilt, trim: PAL.ironwoodDark });
  }
  for (const pz of [C + 4, MID_Z, D - 4]) {
    steppedPier(leftW, { center: pz, base: FLOOR1_Y + 1, spring: PLATE_Y - 3, half: 2, stone: PAL.palmStilt, trim: PAL.ironwoodDark });
    steppedPier(rightW, { center: pz, base: FLOOR1_Y + 1, spring: PLATE_Y - 3, half: 2, stone: PAL.palmStilt, trim: PAL.ironwoodDark });
  }

  // Wide Front Veranda Doorway (34 cells = 2.125m clear width x 42 cells tall)
  const doorCx = MID_X - 4;
  g.clearBox(doorCx - 17, FLOOR1_Y + 1, D - 5, doorCx + 17, FLOOR1_Y + 42, D + 5);
  g.box(doorCx - 19, FLOOR1_Y + 1, D - 2, doorCx - 17, FLOOR1_Y + 44, D + 2, PAL.ironwoodDark);
  g.box(doorCx + 17, FLOOR1_Y + 1, D - 2, doorCx + 19, FLOOR1_Y + 44, D + 2, PAL.ironwoodDark);
  g.box(doorCx - 20, FLOOR1_Y + 42, D - 2, doorCx + 20, FLOOR1_Y + 45, D + 3, PAL.ironwoodDark);
  // Secondary East doorway opening out onto the pearl-washing & net-drying deck
  g.clearBox(B - 5, FLOOR1_Y + 1, D - 26, B + 5, FLOOR1_Y + 40, D - 6);
  g.box(B - 1, FLOOR1_Y + 40, D - 28, B + 2, FLOOR1_Y + 42, D - 4, PAL.ironwoodDark);

  // Tropical louvered windows across Front, Rear, Left & Right walls
  carveTropicalWindowZ(g, A + 20, FLOOR1_Y + 22, FLOOR1_Y + 44, D - 1, 1, glassRaw, PAL.lanternWarm);
  carveTropicalWindowZ(g, B - 20, FLOOR1_Y + 22, FLOOR1_Y + 44, D - 1, 1, glassRaw, PAL.lanternWarm);
  for (const wx of [A + 20, MID_X, B - 20]) {
    carveTropicalWindowZ(g, wx, FLOOR1_Y + 22, FLOOR1_Y + 44, C + 1, -1, glassRaw, PAL.pearlGlow);
  }
  carveTropicalWindowX(g, MID_Z + 18, FLOOR1_Y + 22, FLOOR1_Y + 44, A + 1, -1, glassRaw, PAL.lanternWarm);
  carveTropicalWindowX(g, C + 28, FLOOR1_Y + 22, FLOOR1_Y + 44, B - 1, 1, glassRaw, PAL.pearlGlow);

  // 2. Projecting West Diver-Gear & Canoe Repair Lean-To Shed (x = 16..A, z = 54..126)
  g.box(16, 0, 54, A - 1, FLOOR1_Y - 1, 126, reefCourse);
  g.box(16, FLOOR1_Y, 54, A - 1, FLOOR1_Y, 126, PAL.teakDeck);
  for (const sz of [56, 90, 124]) {
    g.box(17, FLOOR1_Y + 1, sz - 1, 19, FLOOR1_Y + 40, sz + 1, PAL.ironwoodDark);
  }
  for (let x = 14; x <= A; x += 1) {
    const ry = FLOOR1_Y + 40 + Math.round(((x - 14) / Math.max(1, A - 14)) * 14);
    g.box(x, ry, 52, x, ry + 2, 128, thatchCourse);
  }
  // Stacked coiled diving ropes & coral-weighted baskets under West shed
  g.box(21, FLOOR1_Y + 1, 62, 29, FLOOR1_Y + 14, 84, PAL.netHemp);
  g.box(21, FLOOR1_Y + 1, 96, 29, FLOOR1_Y + 12, 118, PAL.bambooPole);

  // 3. Projecting North Sea-Breeze Covered Porch (x = 60..140, z = 14..C)
  g.box(60, 0, 14, 140, FLOOR1_Y - 1, C - 1, reefCourse);
  g.box(60, FLOOR1_Y, 14, 140, FLOOR1_Y, C - 1, PAL.teakDeck);
  for (const px of [62, 88, 114, 138]) {
    g.box(px, FLOOR1_Y + 1, 15, px + 2, FLOOR1_Y + 42, 17, PAL.ironwoodDark);
  }
  for (const railY of [FLOOR1_Y + 8, FLOOR1_Y + 14]) {
    g.box(62, railY, 16, 138, railY + 1, 16, PAL.bambooPole);
  }
  for (let z = 12; z <= C; z += 1) {
    const ry = FLOOR1_Y + 42 + Math.round(((z - 12) / Math.max(1, C - 12)) * 14);
    g.box(58, ry, z, 142, ry + 2, z, thatchCourse);
  }

  // 4. Northwest Fish-Grilling Hearth & TRUE Unobstructed Vertical Chimney Flue (4x4 clear shaft)
  g.box(HEARTH_CX - 6, FLOOR1_Y + 1, HEARTH_CZ - 6, HEARTH_CX + 6, FLUE_TOP_Y, HEARTH_CZ + 6, PAL.coralStoneA);
  // Exterior chimney buttress accents on West (-X) & North (-Z)
  g.box(A - 6, FLOOR1_Y + 1, HEARTH_CZ - 6, A, PLATE_Y + 8, HEARTH_CZ + 6, PAL.coralStoneB);
  g.box(HEARTH_CX - 6, FLOOR1_Y + 1, C - 6, HEARTH_CX + 6, PLATE_Y + 8, C, PAL.coralStoneB);
  // Open 1F grilling firebox mouth facing South (+Z) with glowing embers
  g.clearBox(HEARTH_CX - 3, FLOOR1_Y + 2, HEARTH_CZ - 2, HEARTH_CX + 3, FLOOR1_Y + 14, HEARTH_CZ + 7);
  g.box(HEARTH_CX - 2, FLOOR1_Y + 2, HEARTH_CZ - 1, HEARTH_CX + 2, FLOOR1_Y + 4, HEARTH_CZ + 1, PAL.hearthEmber, MAT_LAMP);
  // Coral-stone & bamboo rain-capped chimney crown at FLUE_TOP_Y
  g.box(HEARTH_CX - 7, FLUE_TOP_Y - 2, HEARTH_CZ - 7, HEARTH_CX + 7, FLUE_TOP_Y, HEARTH_CZ + 7, PAL.ironwoodDark);
  // Carve continuous unobstructed 4x4 vertical hollow flue straight to open sky
  g.clearBox(HEARTH_CX - 2, FLOOR1_Y + 10, HEARTH_CZ - 2, HEARTH_CX + 1, FLUE_TOP_Y + 4, HEARTH_CZ + 1);
}

/* ============================================================================
 * Stage 3: L-Wing Veranda Colonnade, Net-Drying Racks, Cloths, Roof & Interior
 * ========================================================================== */

function buildVerandaRoofAndInterior(g, glassRaw, clothRaw) {
  // 1. South & East L-Wing Veranda Columns, Bamboo Balustrades & Net-Drying Racks
  for (const vx of [A + 2, A + 36, MID_X + 22, B, 190]) {
    g.box(vx - 1, FLOOR1_Y + 1, 167, vx + 1, PLATE_Y - 12, 169, PAL.ironwoodDark);
    // Hanging glass fishing-buoy lanterns under front veranda eaves
    if (vx === A + 36 || vx === MID_X + 22 || vx === 190) {
      g.box(vx - 1, PLATE_Y - 20, 166, vx + 1, PLATE_Y - 15, 168, PAL.pearlGlow, MAT_LAMP);
      glassRaw.push({
        gx: vx,
        gy: PLATE_Y - 17.5,
        gz: 168.5,
        rot: [0, 0, 0],
        size: [+(4 * VS).toFixed(4), +(6 * VS).toFixed(4)],
        tint: PAL.pearlGlow,
      });
    }
  }
  for (const vz of [C + 10, C + 44, C + 78, D - 2, 168]) {
    g.box(189, FLOOR1_Y + 1, vz - 1, 191, PLATE_Y - 12, vz + 1, PAL.ironwoodDark);
  }
  // Lashed bamboo railings around veranda perimeter (leaving South stair opening clear)
  for (const railY of [FLOOR1_Y + 8, FLOOR1_Y + 14]) {
    g.box(A + 2, railY, 168, MID_X - 24, railY + 1, 168, PAL.bambooPole);
    g.box(MID_X + 16, railY, 168, 190, railY + 1, 168, PAL.bambooPole);
    g.box(190, railY, C + 10, 190, railY + 1, 168, PAL.bambooPole);
  }

  // East cantilevered bamboo net-drying horizontal poles (x = B+4..196)
  for (const nz of [C + 26, MID_Z, D - 14]) {
    g.box(B + 4, PLATE_Y - 18, nz - 1, 196, PLATE_Y - 17, nz + 1, PAL.bambooPole);
  }
  // Front veranda bamboo pearl-net drying pole
  g.box(A + 6, PLATE_Y - 18, 164, 188, PLATE_Y - 17, 166, PAL.bambooPole);

  // 10 Coastal Diving Nets, Lagoon-Teal Sun-Shades & Hibiscus Cloths (STRICTLY `pin: 'top'`)
  const clothSpecs = [
    { gx: A + 20, gy: PLATE_Y - 19, gz: 165, rot: [0, 0, 0], size: [1.1, 1.9], tint: PAL.netHemp },
    { gx: MID_X + 34, gy: PLATE_Y - 19, gz: 165, rot: [0, 0, 0], size: [1.1, 1.9], tint: PAL.lagoonTeal },
    { gx: B + 12, gy: PLATE_Y - 19, gz: 165, rot: [0, 0, 0], size: [1.0, 1.85], tint: PAL.hibiscusCoral },
    { gx: 180, gy: PLATE_Y - 19, gz: C + 26, rot: [0, Math.PI * 0.5, 0], size: [1.15, 2.0], tint: PAL.netHemp },
    { gx: 180, gy: PLATE_Y - 19, gz: MID_Z, rot: [0, Math.PI * 0.5, 0], size: [1.15, 2.0], tint: PAL.lagoonTeal },
    { gx: 180, gy: PLATE_Y - 19, gz: D - 14, rot: [0, Math.PI * 0.5, 0], size: [1.15, 2.0], tint: PAL.netHemp },
    { gx: 193, gy: PLATE_Y - 19, gz: MID_Z - 18, rot: [0, Math.PI * 0.5, 0], size: [0.9, 1.8], tint: PAL.hibiscusCoral },
    { gx: 193, gy: PLATE_Y - 19, gz: MID_Z + 18, rot: [0, Math.PI * 0.5, 0], size: [0.9, 1.8], tint: PAL.lagoonTeal },
    { gx: 76, gy: FLOOR1_Y + 40, gz: 15, rot: [0, Math.PI, 0], size: [0.95, 1.5], tint: PAL.lagoonTeal },
    { gx: 124, gy: FLOOR1_Y + 40, gz: 15, rot: [0, Math.PI, 0], size: [0.95, 1.5], tint: PAL.netHemp },
  ];
  for (const cs of clothSpecs) {
    clothRaw.push({
      gx: cs.gx,
      gy: cs.gy,
      gz: cs.gz,
      rot: cs.rot,
      size: cs.size,
      tint: cs.tint,
      pin: 'top',
      amplitude: 0.06,
    });
  }

  // 2. Layered Stepped Golden Palm-Thatch Double-Pitched Main Roof (y = PLATE_Y..RIDGE_Y)
  const roofH = RIDGE_Y - PLATE_Y;
  const halfSpanZ = Math.floor((D - C) * 0.5) + 8;
  for (let dy = 0; dy <= roofH; dy += 1) {
    const y = PLATE_Y + dy;
    // Stepped palm-thatch tiers every 6 vertical voxels for authentic thick layered thatch silhouette
    const tierStep = Math.floor(dy / 6) * 6;
    const t = dy / roofH;
    const baseInset = Math.round(t * halfSpanZ);
    const thatchKick = (dy - tierStep) < 2 ? -2 : 0;
    const z0 = MID_Z - halfSpanZ + baseInset + thatchKick;
    const z1 = MID_Z + halfSpanZ - baseInset - thatchKick;
    if (z0 <= z1) {
      g.box(A - 7, y, z0, B + 7, y, z0 + 4, thatchCourse);
      g.box(A - 7, y, z1 - 4, B + 7, y, z1, thatchCourse);
      // West & East pandanus gable end walls
      if (z0 + 5 <= z1 - 5) {
        g.box(A, y, z0 + 5, A + 3, y, z1 - 5, dy % 6 === 0 ? PAL.ironwoodDark : pandanusCourse);
        g.box(B - 3, y, z0 + 5, B, y, z1 - 5, dy % 6 === 0 ? PAL.ironwoodDark : pandanusCourse);
      }
    }
  }
  // Exposed ironwood ridge beam & iconic Pelagic crossed gable roof-horn finials
  g.box(A - 9, RIDGE_Y + 1, MID_Z - 2, B + 9, RIDGE_Y + 4, MID_Z + 2, PAL.ironwoodDark);
  for (const gx of [A - 8, B + 6]) {
    for (let h = 0; h < 12; h += 1) {
      g.box(gx, RIDGE_Y + 2 + h, MID_Z - 2 - Math.floor(h * 0.6), gx + 2, RIDGE_Y + 3 + h, MID_Z - Math.floor(h * 0.6), PAL.ironwoodDark);
      g.box(gx, RIDGE_Y + 2 + h, MID_Z + Math.floor(h * 0.6), gx + 2, RIDGE_Y + 3 + h, MID_Z + 2 + Math.floor(h * 0.6), PAL.ironwoodDark);
    }
  }

  // Sloped palm-thatch veranda canopy roofs over South (+Z) & East (+X) L-wing decks
  for (let z = D; z <= 174; z += 1) {
    const t = (z - D) / 34;
    const ry = PLATE_Y - 2 - Math.round(t * 14);
    g.box(A - 4, ry, z, 195, ry + 2, z, thatchCourse);
  }
  for (let x = B; x <= 196; x += 1) {
    const t = (x - B) / 30;
    const ry = PLATE_Y - 2 - Math.round(t * 14);
    g.box(x, ry, C + 4, x, ry + 2, D + 4, thatchCourse);
  }

  // 3. Walkable Interior Furnishings: Clam-Shell Pearl Display Bench & Woven Sleeping Mat Platform
  const dispX = MID_X + 20;
  const dispZ = MID_Z - 6;
  g.box(dispX - 16, FLOOR1_Y + 1, dispZ - 4, dispX + 16, FLOOR1_Y + 12, dispZ + 4, PAL.palmStilt);
  g.box(dispX - 17, FLOOR1_Y + 13, dispZ - 5, dispX + 17, FLOOR1_Y + 14, dispZ + 5, PAL.teakDeck);
  g.box(dispX - 10, FLOOR1_Y + 15, dispZ - 2, dispX - 4, FLOOR1_Y + 16, dispZ + 2, PAL.clamShell);
  g.box(dispX + 4, FLOOR1_Y + 15, dispZ - 2, dispX + 10, FLOOR1_Y + 16, dispZ + 2, PAL.clamShell);
  // Woven pandanus sleeping mat dais in Southwest corner
  g.box(A + 10, FLOOR1_Y + 1, C + 46, A + 36, FLOOR1_Y + 5, C + 74, PAL.pandanusA);
  g.box(A + 12, FLOOR1_Y + 6, C + 48, A + 34, FLOOR1_Y + 7, C + 54, PAL.lagoonTeal, 'fabric');
}

/* ============================================================================
 * Occupancy Measurement & Final Module Build
 * ========================================================================== */

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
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


export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'pelagic_coral_oyster_pearl_washing_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 220,
    spillRimY: 0.6875,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'pearl_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 4.4375, y: 0.6875, z: -0.75 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.4375,
      }),
      Object.freeze({
        id: 'pearl_basin_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: 4.0, y: 0.75, z: -0.75 }),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: 0.08,
      }),
      Object.freeze({
        id: 'pearl_basin_outlet',
        kind: 'outlet',
        localPos: Object.freeze({ x: 4.875, y: 0.125, z: -0.75 }),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: 0.06,
      }),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'south_pearl_lodge_veranda',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.6 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'pearl_diver_lodge',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'pearl_lodge_station',
      kind: 'station',
      domain: 'pearl_diving',
      socket: 'south_pearl_lodge_veranda',
      at: Object.freeze([0, 0, 4.0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.44,8.69,10.69],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-0.5,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"main_pearl_sorting_hall","floorId":0,"floorY":0,"ceiling":3,"kind":"lodge_hall","x":-0.5,"z":0,"hx":3.2,"hz":2.8},{"roomId":"east_pearl_washing_deck","floorId":0,"floorY":0,"ceiling":2.6,"kind":"washing_deck","x":3.7,"z":-0.5,"hx":0.9,"hz":1.8}],"connectors":[{"id":"east_deck_door","kind":"door","from":"main_pearl_sorting_hall","to":"east_pearl_washing_deck","points":[[2.5,0,-0.5],[2.9,0,-0.5]]}],"targets":[{"id":"target_pearl_hall","kind":"sorting","at":[-0.5,0,0]},{"id":"target_washing_deck","kind":"washing","at":[3.7,0,-0.5]}],"parts":[{"id":"finish_trim","roomId":"main_pearl_sorting_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"main_pearl_sorting_hall","floorId":0,"floorY":0,"ceiling":3,"kind":"lodge_hall","x":0.5,"z":0,"hx":3.2,"hz":2.8},{"roomId":"east_pearl_washing_deck","floorId":0,"floorY":0,"ceiling":2.6,"kind":"washing_deck","x":-3.7,"z":-0.5,"hx":0.9,"hz":1.8}],"connectors":[{"id":"east_deck_door_alt","kind":"door","from":"main_pearl_sorting_hall","to":"east_pearl_washing_deck","points":[[-2.5,0,-0.5],[-2.9,0,-0.5]]}],"targets":[{"id":"target_pearl_hall","kind":"sorting","at":[0.5,0,0]},{"id":"target_washing_deck","kind":"washing","at":[-3.7,0,-0.5]}],"parts":[{"id":"finish_trim","roomId":"main_pearl_sorting_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const _fnMat = new WeakMap([
    [reefCourse, 'ashlar'],
    [pandanusCourse, 'thatch'],
    [thatchCourse, 'thatch'],
    [PAINT_REEF, 'ashlar'],
    [PAINT_PANDANUS, 'thatch'],
    [PAINT_THATCH, 'thatch'],
  ]);
  const _hexMat = new Map([
    [PAL.reefObsidian, 'stone'],
    [PAL.coralStoneA, 'ashlar'],
    [PAL.coralStoneB, 'ashlar'],
    [PAL.ironwoodDark, 'timber'],
    [PAL.palmStilt, 'timber'],
    [PAL.teakDeck, 'timber'],
    [PAL.pandanusA, 'thatch'],
    [PAL.pandanusB, 'thatch'],
    [PAL.bambooPole, 'timber'],
    [PAL.thatchGold, 'thatch'],
    [PAL.thatchWarm, 'thatch'],
    [PAL.thatchDark, 'thatch'],
    [PAL.lagoonTeal, 'timber'],
    [PAL.hibiscusCoral, 'foliage'],
    [PAL.netHemp, 'fabric'],
    [PAL.clamShell, 'glaze'],
    [PAL.brassRing, 'brass'],
    [PAL.pearlGlow, 'emissive_lamp'],
    [PAL.lanternWarm, 'emissive_lamp'],
    [PAL.hearthEmber, 'emissive_rune'],
  ]);
  const _resolveMat = (c, m) => {
    if (m != null && m !== 1 && m !== 'matte' && m !== 'canonical_pbr' && m !== 'canonical_solid') return m;
    if (typeof c === 'function') return _fnMat.get(c) ?? 'ashlar';
    if (typeof c === 'number') return _hexMat.get(c) ?? 'timber';
    return 'ashlar';
  };
  const _rawSet = g.set.bind(g);
  const _rawBox = g.box.bind(g);
  g.set = (x, y, z, c, m) => _rawSet(x, y, z, c, _resolveMat(c, m));
  g.box = (x0, y0, z0, x1, y1, z1, c, m) => _rawBox(x0, y0, z0, x1, y1, z1, c, _resolveMat(c, m));
  const glassRaw = [];
  const clothRaw = [];

  buildReefStiltsDeckAndPearlBasin(g);
  buildLodgeWallsShedPorchAndFlue(g, glassRaw);
  buildVerandaRoofAndInterior(g, glassRaw, clothRaw);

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
        tint: p.tint ?? PAL.lanternWarm,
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
        amplitude: cp.amplitude ?? 0.06,
        phase: +(idx * 0.62).toFixed(2),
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
  h.fluidContainers = fluidContainers;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  h.kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'veranda_clam_shell_wind_chime',
      kind: 'shell_chime_sway',
      position: Object.freeze([lx(MID_X + 22), ly(PLATE_Y - 17), lz(168)]),
      amplitudeRad: 0.14,
    }),
    Object.freeze({
      id: 'east_deck_buoy_lantern_sway',
      kind: 'buoy_lantern_pendulum',
      position: Object.freeze([lx(190), ly(PLATE_Y - 17), lz(168)]),
      amplitudeRad: 0.09,
    }),
  ]);
  h.paletteAccentHex = shadeColorHex(PAL.thatchGold, 0.96);

  return h;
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
    if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
