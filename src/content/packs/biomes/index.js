/**
 * @file src/content/packs/biomes/index.js
 * Track C Carbon Subagent C1-01: Surface Biomes and Geological Wonders Asset Pack
 * (`pack_c1_biomes_surface_wonders`).
 *
 * Exports 12 deterministic surface BiomeAndLandformBase wonders across all nine polities,
 * using 100% stepped greedy micro-voxel geometry at 0.25m resolution, feet/bottom-center
 * pivot at y = 0, and lazy disposal via ResourceScope.
 */

import { BiomeAndLandformBase } from '../../../registry/PolymorphicBaseClasses.js';
import {
  buildBiomeWonderVisual,
  evalBiomeNoise,
  quantizeStep,
  wrapVoxelPainter,
} from './voxelWonderBuilder.js';
import { RURAL_TRANSITION_BIOME_SPECS } from './ruralTransitionSculpts.js';
import { upgradeBiomesSurfaceWonderEntry } from './mastercraftPart1.js';

import { applyPhase2Pack } from '../phase2Wire.js';
import * as _w7bS2Mod0 from './standalone/w7_wonder_c1_biome_astral_meteor_fulgurite_crater.js';
import * as _w7bS2Mod1 from './standalone/w7_wonder_c1_biome_copperanvil_basalt_fumarole.js';
import * as _w7bS2Mod2 from './standalone/w7_wonder_c1_biome_emeraldbough_root_arch_glade.js';
import * as _w7bS2Mod3 from './standalone/w7_wonder_c1_biome_highland_heather_tor_moor.js';
import * as _w7bS2Mod4 from './standalone/w7_wonder_c1_biome_ironthorn_serrated_glacier_spire.js';
import * as _w7bS2Mod5 from './standalone/w7_wonder_c1_biome_mistfen_peat_spring_terraces.js';
import * as _w7bS2Mod6 from './standalone/w7_wonder_c1_biome_morningstar_chalk_escarpment.js';
import * as _w7bS2Mod7 from './standalone/w7_wonder_c5_bio_dry_stone_lichen_field_wall.js';
import * as _w7bS2Mod8 from './standalone/w7_wonder_c5_bio_harvest_golden_haystack_fork.js';
import * as _w7bS2Mod9 from './standalone/w7_wonder_c5_bio_mossy_flagstone_terrace_steps.js';
import * as _w7bS2Mod10 from './standalone/w7_wonder_c5_bio_roadside_moss_cairn_wayshrine.js';
import * as _w7bS2Mod11 from './standalone/w7_wonder_c5_bio_rutted_cobble_verge_milestone.js';
import * as _w7bS2Mod12 from './standalone/w7_wonder_c5_bio_split_rail_pasture_timber_fence.js';
import * as _w7bS2Mod13 from './standalone/w7_wonder_c5_bio_travertine_tiered_spring_seep.js';
export const NINE_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
]);

const SHARED_BIOME_MATERIAL_KEYS = Object.freeze([
  'voxel_biome_stone_shared',
  'voxel_biome_turf_shared',
]);

const ALLOWED_GEOMETRY_PRIMITIVES = Object.freeze([
  'greedy_voxel_quads',
  'stepped_micro_voxel_boxes',
]);

/* ============================================================================
 * 1. Morningstar Chalk Escarpment and Golden Meadow
 * ========================================================================== */

function sampleMorningstarChalkElevation(wx, wz, noise) {
  const macro = evalBiomeNoise(wx, wz, noise, 0.025, 1101);
  const cuestaFront = Math.tanh((wx * 0.045 + macro * 0.65) * 1.8) * 4.5 + 4.5;
  const meadowSwell = evalBiomeNoise(wx + 37, wz - 19, noise, 0.06, 1102) * 1.2;
  return quantizeStep(cuestaFront + meadowSwell, 0.25);
}

function stampMorningstarChalkWonder(painter, wx, wy, wz, variantSeed = 0) {
  const p = wrapVoxelPainter(painter);
  const shift = (variantSeed & 1) ? 1 : 0;
  const chalkBright = 0xebe7de;
  const chalkCream = 0xd8d2c5;
  const flintBand = 0x6b675e;
  const goldTurf = 0xd4a938;
  const meadowGreen = 0x7a9e35;
  const subLoam = 0x8c7a64;

  // Ground talus and lower chalk apron (vy = 0..3)
  p.box(wx - 20, wy + 0, wz - 18, wx + 20, wy + 2, wz + 18, chalkCream);
  p.box(wx - 20, wy + 3, wz - 18, wx + 20, wy + 3, wz + 6, meadowGreen);

  // Mid chalk cuesta cliff bench with flint seam (vy = 3..13)
  p.box(wx - 18, wy + 3, wz - 18, wx + 18, wy + 7, wz - 1, chalkBright);
  p.box(wx - 18, wy + 8, wz - 18, wx + 18, wy + 9, wz - 2, flintBand);
  p.box(wx - 17, wy + 10, wz - 18, wx + 17, wy + 13, wz - 3, chalkBright);
  p.box(wx - 17, wy + 14, wz - 18, wx + 17, wy + 14, wz - 3, goldTurf);

  // Upper escarpment crown and golden meadow shelf (vy = 15..24)
  p.box(wx - 14, wy + 15, wz - 18, wx + 14, wy + 18, wz - 8, chalkCream);
  p.box(wx - 14, wy + 19, wz - 18, wx + 14, wy + 20, wz - 8, flintBand);
  p.box(wx - 13, wy + 21, wz - 18, wx + 13, wy + 23, wz - 9, chalkBright);
  p.box(wx - 13, wy + 24, wz - 18, wx + 13, wy + 24, wz - 9, subLoam);
  p.box(wx - 13, wy + 25, wz - 18, wx + 13, wy + 25, wz - 9, goldTurf);

  // Twin stepped chalk buttress spurs and talus boulders
  p.box(wx - 14, wy + 3, wz - 1, wx - 8, wy + 11, wz + 4, chalkBright);
  p.box(wx + 7 + shift, wy + 3, wz - 1, wx + 13 + shift, wy + 9, wz + 3, chalkCream);
  p.box(wx - 5, wy + 4, wz + 5, wx + 2, wy + 6, wz + 10, chalkCream);

  // Crown boundary cairn atop the golden meadow
  p.box(wx - 3, wy + 26, wz - 15, wx + 1, wy + 28 + shift, wz - 12, flintBand);
}

/* ============================================================================
 * 2. Copperanvil Columnar Basalt Fumarole Valley
 * ========================================================================== */

function sampleCopperanvilBasaltElevation(wx, wz, noise) {
  const cellX = Math.floor(wx * 0.35);
  const cellZ = Math.floor((wz + (cellX & 1) * 1.4) * 0.35);
  const colNoise = evalBiomeNoise(cellX * 2.8, cellZ * 2.8, noise, 0.12, 1201);
  const ventTrough = evalBiomeNoise(wx, wz, noise, 0.03, 1202);
  const raw = Math.max(0.5, (colNoise + 0.85) * 4.2 + ventTrough * 1.8);
  return quantizeStep(raw, 0.5);
}

function stampCopperanvilBasaltWonder(painter, wx, wy, wz, variantSeed = 0) {
  const p = wrapVoxelPainter(painter);
  const shift = (variantSeed & 1) ? 1 : 0;
  const basaltDeep = 0x24272b;
  const basaltMid = 0x33363b;
  const basaltCap = 0x4a4e54;
  const sulfurRim = 0xd9a426;
  const fumaroleGlow = 0xf59e0b;
  const ashTurf = 0x6b705c;

  // Volcanic bedrock plinth (vy = 0..3)
  p.box(wx - 19, wy + 0, wz - 19, wx + 19, wy + 2, wz + 19, basaltDeep);
  p.box(wx - 16, wy + 3, wz - 16, wx + 16, wy + 3, wz + 16, ashTurf);

  // Stepped prismatic basalt column clusters surrounding the fumarole
  const columns = [
    [-14, -13, -7, -6, 18 + shift, basaltMid],
    [-6, -15, 1, -8, 24, basaltDeep],
    [3, -14, 10, -7, 20, basaltMid],
    [10, -8, 16, -1, 15, basaltDeep],
    [-15, -4, -8, 3, 22, basaltDeep],
    [9, 1, 16, 8, 19 + shift, basaltMid],
    [-13, 5, -6, 12, 14, basaltMid],
    [1, 8, 8, 15, 16, basaltDeep],
    [-5, 9, 0, 15, 11, basaltMid],
  ];

  for (let i = 0; i < columns.length; i += 1) {
    const [x0, z0, x1, z1, topY, col] = columns[i];
    p.box(wx + x0, wy + 3, wz + z0, wx + x1, wy + topY - 1, wz + z1, col);
    p.box(wx + x0 + 1, wy + topY, wz + z0 + 1, wx + x1 - 1, wy + topY, wz + z1 - 1, basaltCap);
  }

  // Central sulfur-encrusted fumarole vent and thermal magma throat
  p.box(wx - 6, wy + 3, wz - 5, wx + 6, wy + 6, wz + 6, basaltCap);
  p.box(wx - 5, wy + 7, wz - 4, wx + 5, wy + 8, wz + 5, sulfurRim);
  p.box(wx - 3, wy + 6, wz - 2, wx + 3, wy + 8, wz + 3, fumaroleGlow);
}

/* ============================================================================
 * 3. Emerald Bough Ancient Root Arch Glade
 * ========================================================================== */

function sampleEmeraldBoughRootElevation(wx, wz, noise) {
  const streamTrough = -Math.exp(-(wx * wx) * 0.018) * 2.25;
  const hummock = evalBiomeNoise(wx, wz, noise, 0.045, 1301) * 2.4 + 2.5;
  return quantizeStep(hummock + streamTrough, 0.25);
}

function stampEmeraldBoughRootWonder(painter, wx, wy, wz, variantSeed = 0) {
  const p = wrapVoxelPainter(painter);
  const shift = (variantSeed & 1) ? 1 : 0;
  const mossStone = 0x747a6e;
  const forestLoam = 0x593c28;
  const rootBark = 0x694b35;
  const rootHeart = 0x523927;
  const mossTurf = 0x3f7d2f;
  const emeraldCap = 0x5da13b;
  const brookWater = 0x3b9ec9;
  const sporeGlow = 0x7ef2c2;

  // Glade floor and sunken forest stream channel (vy = 0..2)
  p.box(wx - 20, wy + 0, wz - 18, wx + 20, wy + 1, wz + 18, mossStone);
  p.box(wx - 5, wy + 1, wz - 18, wx + 5, wy + 1, wz + 18, brookWater);

  // West and east mossy stream banks (vy = 2..6)
  p.box(wx - 20, wy + 2, wz - 16, wx - 6, wy + 4, wz + 16, forestLoam);
  p.box(wx - 20, wy + 5, wz - 16, wx - 6, wy + 5, wz + 16, mossTurf);
  p.box(wx + 6, wy + 2, wz - 16, wx + 20, wy + 4, wz + 16, forestLoam);
  p.box(wx + 6, wy + 5, wz - 16, wx + 20, wy + 5, wz + 16, mossTurf);

  // Massive stepped root buttresses anchoring into both banks
  p.box(wx - 17, wy + 6, wz - 6, wx - 9, wy + 11, wz + 6, rootHeart);
  p.box(wx + 9, wy + 6, wz - 6, wx + 17, wy + 11, wz + 6, rootHeart);

  // Stepped wooden root arch spanning clear across the brook
  p.box(wx - 13, wy + 11, wz - 5, wx - 6, wy + 16, wz + 5, rootBark);
  p.box(wx + 6, wy + 11, wz - 5, wx + 13, wy + 16, wz + 5, rootBark);
  p.box(wx - 9, wy + 16, wz - 4, wx - 3, wy + 20, wz + 4, rootBark);
  p.box(wx + 3, wy + 16, wz - 4, wx + 9, wy + 20, wz + 4, rootBark);
  p.box(wx - 5, wy + 19, wz - 4, wx + 5, wy + 22, wz + 4, rootHeart);

  // Emerald moss crest and luminous fungi shelves along the arch spine
  p.box(wx - 8, wy + 21, wz - 3, wx + 8, wy + 21, wz + 3, mossTurf);
  p.box(wx - 5, wy + 23, wz - 3, wx + 5, wy + 23 + shift, wz + 3, emeraldCap);
  p.box(wx - 11, wy + 12, wz + 5, wx - 8, wy + 13, wz + 7, sporeGlow);
  p.box(wx + 8, wy + 12, wz - 7, wx + 11, wy + 13, wz - 5, sporeGlow);
}

/* ============================================================================
 * 4. Ironthorn Serrated Glacier Spire Tundra
 * ========================================================================== */

function sampleIronthornGlacierElevation(wx, wz, noise) {
  const ridge = Math.abs(evalBiomeNoise(wx, wz, noise, 0.038, 1401));
  const sawtooth = evalBiomeNoise(wx * 1.7 - wz * 0.6, wz, noise, 0.075, 1402);
  return quantizeStep(ridge * 9.5 + Math.max(0, sawtooth) * 3.5 + 1.0, 0.25);
}

function stampIronthornGlacierWonder(painter, wx, wy, wz, variantSeed = 0) {
  const p = wrapVoxelPainter(painter);
  const shift = (variantSeed & 1) ? 1 : 0;
  const moraineDark = 0x2f3640;
  const moraineSlate = 0x4b5563;
  const deepIce = 0x4b9bc9;
  const glacierBlue = 0x7cc4e8;
  const frostIce = 0xc7e2f0;
  const snowPack = 0xe6f2f8;

  // Permafrost moraine plinth and snow-packed base (vy = 0..4)
  p.box(wx - 19, wy + 0, wz - 18, wx + 19, wy + 2, wz + 18, moraineDark);
  p.box(wx - 17, wy + 3, wz - 16, wx + 17, wy + 4, wz + 16, moraineSlate);
  p.box(wx - 15, wy + 5, wz - 14, wx + 15, wy + 5, wz + 14, snowPack);

  // Primary leaning serrated glacier spire (stepped toward +X/-Z)
  p.box(wx - 7, wy + 6, wz - 6, wx + 5, wy + 12, wz + 6, deepIce);
  p.box(wx - 5, wy + 13, wz - 5, wx + 6, wy + 19, wz + 4, glacierBlue);
  p.box(wx - 3, wy + 20, wz - 5, wx + 7, wy + 25, wz + 2, glacierBlue);
  p.box(wx - 1, wy + 26, wz - 4, wx + 7, wy + 30 + shift, wz + 1, frostIce);
  p.box(wx + 2, wy + 31 + shift, wz - 3, wx + 6, wy + 32 + shift, wz + 0, snowPack);

  // Secondary western sawtooth ice blade
  p.box(wx - 15, wy + 6, wz - 3, wx - 8, wy + 13, wz + 7, deepIce);
  p.box(wx - 14, wy + 14, wz - 2, wx - 9, wy + 20, wz + 5, glacierBlue);
  p.box(wx - 13, wy + 21, wz - 1, wx - 10, wy + 23, wz + 3, frostIce);

  // Southern crevasse rib and ironstone erratic boulder
  p.box(wx + 6, wy + 6, wz + 5, wx + 14, wy + 12, wz + 12, deepIce);
  p.box(wx + 7, wy + 13, wz + 6, wx + 12, wy + 16, wz + 10, frostIce);
  p.box(wx - 6, wy + 6, wz + 9, wx + 1, wy + 8, wz + 13, moraineDark);
}

/* ============================================================================
 * 5. Golden Tent Wind-Carved Ochre Yardang Mesa
 * ========================================================================== */

function sampleSteppeYardangElevation(wx, wz, noise) {
  const windChannel = Math.sin(wz * 0.14 + evalBiomeNoise(wx, wz, noise, 0.03, 1501) * 1.6);
  const mesaClamp = Math.min(1.0, Math.max(0.0, windChannel * 1.15 + 0.45));
  const duneRipple = evalBiomeNoise(wx, wz * 2.0, noise, 0.05, 1502) * 0.75;
  return quantizeStep(mesaClamp * 8.5 + duneRipple + 1.5, 0.25);
}

function stampSteppeYardangWonder(painter, wx, wy, wz, variantSeed = 0) {
  const p = wrapVoxelPainter(painter);
  const shift = (variantSeed & 1) ? 1 : 0;
  const duneSand = 0xe0b079;
  const darkSandstone = 0x7d3c1f;
  const redSandstone = 0xb85230;
  const ochreBand = 0xd47d4a;
  const mesaCap = 0xc98a4b;
  const steppeScrub = 0x9e8b52;

  // Aeolian sand apron and desert pavement (vy = 0..3)
  p.box(wx - 21, wy + 0, wz - 19, wx + 21, wy + 2, wz + 19, duneSand);
  p.box(wx - 18, wy + 3, wz - 15, wx + 18, wy + 3, wz + 15, ochreBand);

  // Wind-undercut narrow yardang neck (vy = 4..9)
  p.box(wx - 14, wy + 4, wz - 6, wx + 14, wy + 6, wz + 4, darkSandstone);
  p.box(wx - 13, wy + 7, wz - 5, wx + 13, wy + 9, wz + 3, redSandstone);

  // Overhanging horizontally stratified ochre mesa table (vy = 10..23)
  p.box(wx - 16, wy + 10, wz - 8, wx + 16, wy + 13, wz + 6, ochreBand);
  p.box(wx - 17, wy + 14, wz - 8, wx + 17, wy + 17, wz + 6, redSandstone);
  p.box(wx - 16, wy + 18, wz - 7, wx + 16, wy + 20, wz + 5, darkSandstone);
  p.box(wx - 15, wy + 21, wz - 7, wx + 15, wy + 23 + shift, wz + 5, mesaCap);
  p.box(wx - 10, wy + 24 + shift, wz - 4, wx + 8, wy + 24 + shift, wz + 2, steppeScrub);

  // Parallel wind-streamlined companion yardang fin to the south
  p.box(wx - 12, wy + 4, wz + 9, wx + 10, wy + 7, wz + 14, darkSandstone);
  p.box(wx - 10, wy + 8, wz + 10, wx + 8, wy + 11, wz + 13, redSandstone);
  p.box(wx - 8, wy + 12, wz + 10, wx + 6, wy + 13, wz + 13, mesaCap);
}

/* ============================================================================
 * 6. Greyharbor Tidal Coral Limestone Sea Arch
 * ========================================================================== */

function sampleGreyharborCoralElevation(wx, wz, noise) {
  const headland = evalBiomeNoise(wx, wz, noise, 0.032, 1601) * 5.2 + 3.2;
  const tidalBench = headland < 2.2 ? 0.75 : headland;
  return quantizeStep(Math.max(0.5, tidalBench), 0.25);
}

function stampGreyharborCoralWonder(painter, wx, wy, wz, variantSeed = 0) {
  const p = wrapVoxelPainter(painter);
  const shift = (variantSeed & 1) ? 1 : 0;
  const wetLimestone = 0x9e9580;
  const shellLimestone = 0xc7bfa8;
  const paleChalk = 0xd9cfb8;
  const tidePool = 0x2b9eb3;
  const coralRose = 0xe07a5f;
  const coralAmber = 0xf2b880;
  const coastalGrass = 0x659946;

  // Wave-cut intertidal reef platform and turquoise tidepool (vy = 0..2)
  p.box(wx - 20, wy + 0, wz - 18, wx + 20, wy + 2, wz + 18, wetLimestone);
  p.box(wx - 9, wy + 2, wz - 14, wx + 9, wy + 2, wz + 14, tidePool);

  // Fringing coral shelves at tide line (vy = 3..4)
  p.box(wx - 15, wy + 3, wz + 6, wx - 7, wy + 4, wz + 13, coralRose);
  p.box(wx + 7, wy + 3, wz - 13, wx + 15, wy + 4, wz - 6, coralAmber);
  p.box(wx + 8, wy + 3, wz + 7, wx + 14, wy + 3, wz + 12, coralRose);

  // Twin wave-sculpted headland piers (vy = 3..16)
  p.box(wx - 18, wy + 3, wz - 8, wx - 8, wy + 10, wz + 8, wetLimestone);
  p.box(wx - 17, wy + 11, wz - 7, wx - 7, wy + 16, wz + 7, shellLimestone);
  p.box(wx + 8, wy + 3, wz - 8, wx + 18, wy + 10, wz + 8, wetLimestone);
  p.box(wx + 7, wy + 11, wz - 7, wx + 17, wy + 16, wz + 7, shellLimestone);

  // Stepped sea-arch span and keystone bridge with coastal saltgrass crown
  p.box(wx - 13, wy + 17, wz - 6, wx - 4, wy + 20, wz + 6, shellLimestone);
  p.box(wx + 4, wy + 17, wz - 6, wx + 13, wy + 20, wz + 6, shellLimestone);
  p.box(wx - 8, wy + 20, wz - 5, wx + 8, wy + 23, wz + 5, paleChalk);
  p.box(wx - 11, wy + 24, wz - 4, wx + 11, wy + 24 + shift, wz + 4, coastalGrass);
}

/* ============================================================================
 * 7. Astral Meteor Fulgurite Impact Highland
 * ========================================================================== */

function sampleAstralCraterElevation(wx, wz, noise) {
  const r = Math.hypot(wx, wz) * 0.085;
  const rim = Math.exp(-Math.pow(r - 1.15, 2) * 3.4) * 5.8;
  const bowl = r < 1.1 ? -2.2 * (1 - r / 1.1) : 0;
  const rebound = Math.exp(-(r * r) * 14.0) * 4.5;
  const highland = evalBiomeNoise(wx, wz, noise, 0.03, 1701) * 1.4 + 2.5;
  return quantizeStep(highland + rim + bowl + rebound, 0.25);
}

function stampAstralCraterWonder(painter, wx, wy, wz, variantSeed = 0) {
  const p = wrapVoxelPainter(painter);
  const shift = (variantSeed & 1) ? 1 : 0;
  const vitrifiedFloor = 0x252733;
  const shockedGneiss = 0x464a5e;
  const rimScree = 0x62667a;
  const silverLichen = 0x7c83a3;
  const violetFulgurite = 0x5c4d7d;
  const astralCyan = 0x52c4d9;

  // Shocked bedrock plinth and vitrified impact floor (vy = 0..3)
  p.box(wx - 20, wy + 0, wz - 20, wx + 20, wy + 2, wz + 20, shockedGneiss);
  p.box(wx - 12, wy + 2, wz - 12, wx + 12, wy + 2, wz + 12, vitrifiedFloor);

  // Stepped polygonal impact crater rim walls (north, south, west, east)
  p.box(wx - 16, wy + 3, wz - 19, wx + 16, wy + 8, wz - 13, shockedGneiss);
  p.box(wx - 13, wy + 9, wz - 18, wx + 13, wy + 11, wz - 14, rimScree);
  p.box(wx - 16, wy + 3, wz + 13, wx + 16, wy + 7, wz + 19, shockedGneiss);
  p.box(wx - 12, wy + 8, wz + 14, wx + 12, wy + 10, wz + 18, silverLichen);

  p.box(wx - 19, wy + 3, wz - 13, wx - 13, wy + 9, wz + 13, shockedGneiss);
  p.box(wx - 18, wy + 10, wz - 10, wx - 14, wy + 12, wz + 10, rimScree);
  p.box(wx + 13, wy + 3, wz - 13, wx + 19, wy + 9, wz + 13, shockedGneiss);
  p.box(wx + 14, wy + 10, wz - 10, wx + 18, wy + 11, wz + 10, silverLichen);

  // Central fulgurite glass rebound spire and radial melt ribs
  p.box(wx - 6, wy + 3, wz - 2, wx + 6, wy + 5, wz + 2, violetFulgurite);
  p.box(wx - 2, wy + 3, wz - 6, wx + 2, wy + 5, wz + 6, violetFulgurite);
  p.box(wx - 4, wy + 5, wz - 4, wx + 4, wy + 12, wz + 4, violetFulgurite);
  p.box(wx - 3, wy + 13, wz - 3, wx + 3, wy + 20, wz + 3, astralCyan);
  p.box(wx - 2, wy + 21, wz - 2, wx + 2, wy + 26 + shift, wz + 2, violetFulgurite);
  p.box(wx - 1, wy + 27 + shift, wz - 1, wx + 1, wy + 29 + shift, wz + 1, astralCyan);
}

/* ============================================================================
 * 8. Mistfen Peat and Travertine Hot Spring Terraces
 * ========================================================================== */

function sampleMistfenTerraceElevation(wx, wz, noise) {
  const slope = (wx * 0.04 + wz * 0.03) + evalBiomeNoise(wx, wz, noise, 0.04, 1801) * 1.6;
  const clamped = Math.max(0.5, Math.min(7.5, slope + 3.5));
  return quantizeStep(clamped, 0.75);
}

function stampMistfenTerraceWonder(painter, wx, wy, wz, variantSeed = 0) {
  const p = wrapVoxelPainter(painter);
  const shift = (variantSeed & 1) ? 1 : 0;
  const darkPeat = 0x3b2d23;
  const bogMoss = 0x4a6b3b;
  const sinterBuff = 0xc9bfa8;
  const travertineCream = 0xe6dfd1;
  const springAqua = 0x3ec2b8;

  // Deep peat foundation and sphagnum moss skirt (vy = 0..2)
  p.box(wx - 21, wy + 0, wz - 19, wx + 21, wy + 1, wz + 19, darkPeat);
  p.box(wx - 20, wy + 2, wz - 18, wx + 20, wy + 2, wz + 18, bogMoss);

  // Tier 1 lowest travertine pool (south-east, vy = 3..5)
  p.box(wx - 4, wy + 3, wz + 2, wx + 17, wy + 5, wz + 16, sinterBuff);
  p.box(wx - 3, wy + 6, wz + 3, wx + 16, wy + 6, wz + 15, travertineCream);
  p.box(wx - 1, wy + 6, wz + 5, wx + 14, wy + 6, wz + 13, springAqua);

  // Tier 2 mid-lower travertine pool (west-south, vy = 5..8)
  p.box(wx - 17, wy + 3, wz - 3, wx + 4, wy + 8, wz + 12, sinterBuff);
  p.box(wx - 16, wy + 9, wz - 2, wx + 3, wy + 9, wz + 11, travertineCream);
  p.box(wx - 14, wy + 9, wz + 0, wx + 1, wy + 9, wz + 9, springAqua);

  // Tier 3 mid-upper travertine pool (east-north, vy = 8..12)
  p.box(wx - 5, wy + 3, wz - 14, wx + 15, wy + 12, wz + 2, sinterBuff);
  p.box(wx - 4, wy + 13, wz - 13, wx + 14, wy + 13, wz + 1, travertineCream);
  p.box(wx - 2, wy + 13, wz - 11, wx + 12, wy + 13, wz - 1, springAqua);

  // Tier 4 uppermost source spring terrace (north-west, vy = 12..17)
  p.box(wx - 16, wy + 3, wz - 16, wx + 1, wy + 16 + shift, wz - 4, sinterBuff);
  p.box(wx - 15, wy + 17 + shift, wz - 15, wx + 0, wy + 17 + shift, wz - 5, travertineCream);
  p.box(wx - 13, wy + 17 + shift, wz - 13, wx - 2, wy + 17 + shift, wz - 7, springAqua);
}

/* ============================================================================
 * 9. Relic Expedition Ruststone Gorge and Ancient Aqueduct
 * ========================================================================== */

function sampleClockworkGorgeElevation(wx, wz, noise) {
  const canyon = Math.tanh((Math.abs(wx) - 5.5) * 0.45) * 4.5 + 4.5;
  const strata = evalBiomeNoise(wx, wz, noise, 0.035, 1901) * 1.2;
  return quantizeStep(Math.max(0.5, canyon + strata), 0.5);
}

function stampClockworkGorgeWonder(painter, wx, wy, wz, variantSeed = 0) {
  const p = wrapVoxelPainter(painter);
  const shift = (variantSeed & 1) ? 1 : 0;
  const ironStone = 0x783520;
  const rustStone = 0x9e472a;
  const canyonTurf = 0x8c7d48;
  const ashlarGrey = 0x8a857a;
  const ashlarLight = 0xa8a296;
  const gorgeWater = 0x3b8ca8;
  const brassBeacon = 0xc89b3c;

  // Gorge bedrock and central river channel (vy = 0..2)
  p.box(wx - 20, wy + 0, wz - 18, wx + 20, wy + 2, wz + 18, ironStone);
  p.box(wx - 6, wy + 2, wz - 18, wx + 6, wy + 2, wz + 18, gorgeWater);

  // West and east stratified hematite-ruststone canyon walls (vy = 3..18)
  p.box(wx - 20, wy + 3, wz - 16, wx - 8, wy + 8, wz + 16, rustStone);
  p.box(wx - 20, wy + 9, wz - 16, wx - 9, wy + 13, wz + 16, ironStone);
  p.box(wx - 20, wy + 14, wz - 16, wx - 10, wy + 18, wz + 16, rustStone);
  p.box(wx - 20, wy + 19, wz - 16, wx - 11, wy + 19, wz + 16, canyonTurf);

  p.box(wx + 8, wy + 3, wz - 16, wx + 20, wy + 8, wz + 16, rustStone);
  p.box(wx + 9, wy + 9, wz - 16, wx + 20, wy + 13, wz + 16, ironStone);
  p.box(wx + 10, wy + 14, wz - 16, wx + 20, wy + 18, wz + 16, rustStone);
  p.box(wx + 11, wy + 19, wz - 16, wx + 20, wy + 19, wz + 16, canyonTurf);

  // Natural sandstone arch ribs supporting ancient dressed-stone aqueduct deck
  p.box(wx - 10, wy + 13, wz - 4, wx - 5, wy + 17, wz + 4, ironStone);
  p.box(wx + 5, wy + 13, wz - 4, wx + 10, wy + 17, wz + 4, ironStone);
  p.box(wx - 6, wy + 16, wz - 4, wx + 6, wy + 18, wz + 4, rustStone);

  // Ancient aqueduct masonry trough and water conduit (vy = 19..23)
  p.box(wx - 16, wy + 19, wz - 4, wx + 16, wy + 20, wz + 4, ashlarGrey);
  p.box(wx - 16, wy + 21, wz - 4, wx + 16, wy + 22, wz - 3, ashlarLight);
  p.box(wx - 16, wy + 21, wz + 3, wx + 16, wy + 22, wz + 4, ashlarLight);
  p.box(wx - 16, wy + 21, wz - 2, wx + 16, wy + 21, wz + 2, gorgeWater);
  p.box(wx - 2, wy + 23, wz + 3, wx + 2, wy + 24 + shift, wz + 4, brassBeacon);
}

/* ============================================================================
 * 10. Southwind Saltflat Mirror and Halite Prism Basin
 * ========================================================================== */

function sampleSaltflatBasinElevation(wx, wz, noise) {
  const mirrorPan = evalBiomeNoise(wx, wz, noise, 0.035, 2001) * 1.15;
  const ridgeCell = Math.abs(Math.sin(wx * 0.18) * Math.cos(wz * 0.18));
  const prismBump = ridgeCell > 0.35 ? (ridgeCell - 0.35) * 4.5 : 0;
  return quantizeStep(1.5 + mirrorPan + prismBump, 0.25);
}

function stampSaltflatBasinWonder(painter, wx, wy, wz, variantSeed = 0) {
  const p = wrapVoxelPainter(painter);
  const shift = (variantSeed & 1) ? 1 : 0;
  const subMarl = 0x94a3b8;
  const saltCrust = 0xe2e8f0;
  const saltPure = 0xf4f6f8;
  const roseBrine = 0xdf9aa6;
  const haliteWhite = 0xf8fafc;
  const haliteIce = 0xdbeafe;

  // Flat evaporite basin crust and rose-tinted mirror brine pan (vy = 0..2)
  p.box(wx - 20, wy + 0, wz - 20, wx + 20, wy + 1, wz + 20, subMarl);
  p.box(wx - 20, wy + 2, wz - 20, wx + 20, wy + 2, wz + 20, saltCrust);
  p.box(wx - 14, wy + 2, wz - 13, wx + 14, wy + 2, wz + 13, roseBrine);

  // Raised polygonal salt-ridge causeway island
  p.box(wx - 18, wy + 3, wz - 18, wx + 18, wy + 3, wz - 14, saltPure);
  p.box(wx - 18, wy + 3, wz + 14, wx + 18, wy + 3, wz + 18, saltPure);
  p.box(wx - 8, wy + 3, wz - 7, wx + 8, wy + 4, wz + 7, saltPure);

  // Interlocking cubic stepped halite crystal clusters
  p.box(wx - 5, wy + 5, wz - 4, wx + 2, wy + 13, wz + 3, haliteWhite);
  p.box(wx - 3, wy + 14, wz - 2, wx + 1, wy + 18 + shift, wz + 2, haliteIce);
  p.box(wx + 1, wy + 5, wz - 6, wx + 7, wy + 11, wz + 0, haliteIce);
  p.box(wx - 7, wy + 5, wz + 1, wx - 2, wy + 10, wz + 6, haliteIce);
  p.box(wx + 10, wy + 3, wz + 6, wx + 16, wy + 8, wz + 12, haliteWhite);
  p.box(wx - 16, wy + 3, wz - 12, wx - 10, wy + 9, wz - 6, haliteWhite);
}

/* ============================================================================
 * 11. Autumn Maple Pothole Cascade Gorge
 * ========================================================================== */

function sampleAutumnCascadeElevation(wx, wz, noise) {
  const cascadeSteps = quantizeStep(Math.max(0, (12 - wz) * 0.28), 1.25);
  const valleyWalls = Math.min(6.5, (wx * wx) * 0.045);
  const jitter = evalBiomeNoise(wx, wz, noise, 0.05, 2101) * 0.75;
  return quantizeStep(cascadeSteps + valleyWalls + jitter, 0.25);
}

function stampAutumnCascadeWonder(painter, wx, wy, wz, variantSeed = 0) {
  const p = wrapVoxelPainter(painter);
  const shift = (variantSeed & 1) ? 1 : 0;
  const graniteDark = 0x52585e;
  const graniteBlue = 0x6c737a;
  const cascadeAqua = 0x5bb5d6;
  const foamWhite = 0xdcf4fc;
  const crimsonLeaf = 0xc84b28;
  const amberLeaf = 0xd9822b;
  const mossBank = 0x6b8e3d;

  // Lower plunge pothole basin (south, vy = 0..4)
  p.box(wx - 19, wy + 0, wz - 19, wx + 19, wy + 2, wz + 19, graniteDark);
  p.box(wx - 8, wy + 2, wz + 4, wx + 8, wy + 2, wz + 16, cascadeAqua);
  p.box(wx - 19, wy + 3, wz + 3, wx - 9, wy + 7, wz + 18, graniteBlue);
  p.box(wx + 9, wy + 3, wz + 3, wx + 19, wy + 7, wz + 18, graniteBlue);
  p.box(wx - 19, wy + 8, wz + 4, wx - 10, wy + 8, wz + 18, amberLeaf);
  p.box(wx + 10, wy + 8, wz + 4, wx + 19, wy + 8, wz + 18, crimsonLeaf);

  // Middle granite shelf and carved pothole pool (vy = 3..11)
  p.box(wx - 19, wy + 3, wz - 8, wx + 19, wy + 8, wz + 3, graniteDark);
  p.box(wx - 7, wy + 8, wz - 6, wx + 7, wy + 8, wz + 2, cascadeAqua);
  p.box(wx - 4, wy + 3, wz + 3, wx + 4, wy + 8, wz + 4, foamWhite);
  p.box(wx - 19, wy + 9, wz - 8, wx - 8, wy + 13, wz + 3, graniteBlue);
  p.box(wx + 8, wy + 9, wz - 8, wx + 19, wy + 13, wz + 3, graniteBlue);
  p.box(wx - 19, wy + 14, wz - 8, wx - 9, wy + 14, wz + 2, crimsonLeaf);
  p.box(wx + 9, wy + 14, wz - 8, wx + 19, wy + 14, wz + 2, mossBank);

  // Upper headwater ledge and top waterfall drop (north, vy = 9..20)
  p.box(wx - 19, wy + 9, wz - 19, wx + 19, wy + 15, wz - 8, graniteBlue);
  p.box(wx - 6, wy + 15, wz - 19, wx + 6, wy + 15, wz - 9, cascadeAqua);
  p.box(wx - 4, wy + 9, wz - 8, wx + 4, wy + 15, wz - 7, foamWhite);
  p.box(wx - 19, wy + 16, wz - 19, wx - 7, wy + 19 + shift, wz - 9, graniteDark);
  p.box(wx + 7, wy + 16, wz - 19, wx + 19, wy + 19, wz - 9, graniteDark);
  p.box(wx - 19, wy + 20 + shift, wz - 19, wx - 8, wy + 20 + shift, wz - 10, crimsonLeaf);
  p.box(wx + 8, wy + 20, wz - 19, wx + 19, wy + 20, wz - 10, amberLeaf);
}

/* ============================================================================
 * 12. Highland Heather Moor and Weathered Granite Tor
 * ========================================================================== */

function sampleHighlandTorElevation(wx, wz, noise) {
  const moorSwell = (evalBiomeNoise(wx, wz, noise, 0.03, 2201) + 1.0) * 3.2;
  const torCore = evalBiomeNoise(wx + 11, wz - 23, noise, 0.08, 2202);
  const torBoost = torCore > 0.35 ? quantizeStep((torCore - 0.35) * 9.0, 0.75) : 0;
  return quantizeStep(moorSwell + torBoost + 1.0, 0.25);
}

function stampHighlandTorWonder(painter, wx, wy, wz, variantSeed = 0) {
  const p = wrapVoxelPainter(painter);
  const shift = (variantSeed & 1) ? 1 : 0;
  const peatSoil = 0x4f4339;
  const heatherPurple = 0x7e4a7c;
  const heatherLilac = 0x9c6296;
  const moorGrass = 0x5b7a3e;
  const graniteDark = 0x696660;
  const graniteMid = 0x827f78;
  const granitePale = 0x9c988e;

  // Rolling heather moorland mound (vy = 0..6)
  p.box(wx - 20, wy + 0, wz - 18, wx + 20, wy + 2, wz + 18, peatSoil);
  p.box(wx - 20, wy + 3, wz - 18, wx + 20, wy + 3, wz + 18, moorGrass);
  p.box(wx - 16, wy + 4, wz - 14, wx + 16, wy + 5, wz + 14, peatSoil);
  p.box(wx - 16, wy + 6, wz - 14, wx + 2, wy + 6, wz + 14, heatherPurple);
  p.box(wx + 3, wy + 6, wz - 14, wx + 16, wy + 6, wz + 14, heatherLilac);

  // Stacked horizontal-jointed weathered granite tor courses (main tor)
  p.box(wx - 11, wy + 7, wz - 8, wx + 5, wy + 10, wz + 6, graniteDark);
  p.box(wx - 12, wy + 11, wz - 7, wx + 4, wy + 13, wz + 5, graniteMid);
  p.box(wx - 10, wy + 14, wz - 6, wx + 2, wy + 17, wz + 4, graniteDark);
  p.box(wx - 11, wy + 18, wz - 5, wx + 3, wy + 20, wz + 3, granitePale);
  p.box(wx - 8, wy + 21, wz - 4, wx + 0, wy + 23 + shift, wz + 2, graniteMid);

  // Secondary eastern granite tor stack and fallen joint slabs
  p.box(wx + 6, wy + 7, wz - 5, wx + 14, wy + 11, wz + 4, graniteMid);
  p.box(wx + 7, wy + 12, wz - 4, wx + 13, wy + 15, wz + 3, graniteDark);
  p.box(wx + 8, wy + 16, wz - 3, wx + 14, wy + 18, wz + 2, granitePale);
  p.box(wx - 6, wy + 7, wz + 8, wx + 3, wy + 8, wz + 12, graniteMid);
}

/* ============================================================================
 * Declarative Specification Table for All 12 Biome Wonders
 * ========================================================================== */

const BIOME_WONDER_SPECS = Object.freeze([
  {
    id: 'c1_biome_morningstar_chalk_escarpment',
    name: '晨星白垩阶梯断崖与金穗草甸',
    nameEn: 'Morningstar Chalk Escarpment and Golden Meadow',
    lore: '晨星王都外围抬升的白垩岩阶梯断崖，洁白海相石灰岩层间夹杂燧石条带，崖顶覆满迎风摇曳的金穗牧草。',
    defaultPolityId: 'kingdom_morningstar',
    tags: ['biome', 'wonder', 'chalk_escarpment', 'meadow', 'kingdom_morningstar'],
    grid: { sx: 50, sy: 48, sz: 50, voxelSizeMeters: 0.016 },
    maxHeightM: 0.80,
    declaredPrimitives: 160,
    declaredVertices: 2800,
    declaredDrawCalls: 2,
    colliderBoxes: [
      { suffix: 'plinth', min: { x: -5.0, y: 0, z: -4.5 }, max: { x: 5.0, y: 1.0, z: 4.5 } },
      { suffix: 'escarpment', min: { x: -4.5, y: 1.0, z: -4.5 }, max: { x: 4.5, y: 7.25, z: 0.0 } },
    ],
    biomeConfig: {
      biomeKey: 'morningstar_chalk_escarpment',
      elevationRange: [4.0, 18.5],
      moistureRange: [0.42, 0.68],
      temperatureRange: [0.45, 0.68],
      topTurfPalette: [0xd4a938, 0xb8962e, 0x7a9e35],
      subSoilPalette: [0x8c7a64, 0x736350],
      cliffStrataPalette: [0xebe7de, 0xd8d2c5, 0x6b675e],
      weatherPreference: 'clear_autumn',
      ambientMood: 'pastoral_crown',
      floraTypes: ['golden_oat_tuft', 'chalk_wildflower', 'windswept_hawthorn'],
    },
    sampleElevationFn: sampleMorningstarChalkElevation,
    stampWonderFn: stampMorningstarChalkWonder,
  },
  {
    id: 'c1_biome_copperanvil_basalt_fumarole',
    name: '铜砧六方柱状玄武岩地热谷',
    nameEn: 'Copperanvil Columnar Basalt Fumarole Valley',
    lore: '铜砧矮人矿脉边缘冷却收缩形成的阶梯状柱状玄武岩群，裂隙间析出明黄硫华结晶并涌出炽热地热蒸汽。',
    defaultPolityId: 'commonwealth_copperanvil',
    tags: ['biome', 'wonder', 'columnar_basalt', 'geothermal', 'commonwealth_copperanvil'],
    grid: { sx: 112, sy: 92, sz: 112, voxelSizeMeters: 0.05 },
    maxHeightM: 6.5,
    declaredPrimitives: 179,
    declaredVertices: 3600,
    declaredDrawCalls: 2,
    colliderBoxes: [
      { suffix: 'bedrock', min: { x: -4.75, y: 0, z: -4.75 }, max: { x: 4.75, y: 1.0, z: 4.75 } },
      { suffix: 'columns', min: { x: -4.0, y: 1.0, z: -4.0 }, max: { x: 4.0, y: 6.25, z: 4.0 } },
    ],
    biomeConfig: {
      biomeKey: 'copperanvil_basalt_fumarole',
      elevationRange: [3.0, 16.0],
      moistureRange: [0.22, 0.48],
      temperatureRange: [0.58, 0.86],
      topTurfPalette: [0x6b705c, 0x8a795d, 0xd9a426],
      subSoilPalette: [0x3d3835, 0x2b2725],
      cliffStrataPalette: [0x33363b, 0x24272b, 0x4a4e54],
      weatherPreference: 'volcanic_ash_haze',
      ambientMood: 'forge_frontier',
      floraTypes: ['sulfur_lichen', 'cinder_fern', 'basalt_stonecrop'],
    },
    sampleElevationFn: sampleCopperanvilBasaltElevation,
    stampWonderFn: stampCopperanvilBasaltWonder,
  },
  {
    id: 'c1_biome_emeraldbough_root_arch_glade',
    name: '翠环千年树根天然拱桥林地',
    nameEn: 'Emerald Bough Ancient Root Arch Glade',
    lore: '翠环林盟古树盘结的巨型木质化树根跨越林间苔石溪涧，拱脊覆满厚实翠苔与微光林地菌落。',
    defaultPolityId: 'concord_emerald_bough',
    tags: ['biome', 'wonder', 'root_arch', 'ancient_forest', 'concord_emerald_bough'],
    grid: { sx: 112, sy: 92, sz: 112, voxelSizeMeters: 0.05 },
    maxHeightM: 6.5,
    declaredPrimitives: 142,
    declaredVertices: 3600,
    declaredDrawCalls: 2,
    colliderBoxes: [
      { suffix: 'banks', min: { x: -5.0, y: 0, z: -4.5 }, max: { x: 5.0, y: 1.5, z: 4.5 } },
      { suffix: 'arch', min: { x: -4.25, y: 1.5, z: -1.75 }, max: { x: 4.25, y: 6.25, z: 1.75 } },
    ],
    biomeConfig: {
      biomeKey: 'emeraldbough_root_arch_glade',
      elevationRange: [2.0, 13.5],
      moistureRange: [0.65, 0.92],
      temperatureRange: [0.44, 0.66],
      topTurfPalette: [0x3f7d2f, 0x2f6323, 0x5da13b],
      subSoilPalette: [0x593c28, 0x422b1b],
      cliffStrataPalette: [0x694b35, 0x523927, 0x747a6e],
      weatherPreference: 'sunbeam_forest_mist',
      ambientMood: 'sylvan_sanctuary',
      floraTypes: ['emerald_carpet_moss', 'luminous_bark_fungi', 'silver_fern'],
    },
    sampleElevationFn: sampleEmeraldBoughRootElevation,
    stampWonderFn: stampEmeraldBoughRootWonder,
  },
  {
    id: 'c1_biome_ironthorn_serrated_glacier_spire',
    name: '铁荆霜脊锯齿冰塔冻原',
    nameEn: 'Ironthorn Serrated Glacier Spire Tundra',
    lore: '铁荆北境寒风雕琢出的锯齿状蓝冰塔林与冻融碎石垄，冰层深处封存着远古黑铁岩屑。',
    defaultPolityId: 'marches_ironthorn',
    tags: ['biome', 'wonder', 'glacier_spire', 'tundra', 'marches_ironthorn'],
    grid: { sx: 112, sy: 92, sz: 112, voxelSizeMeters: 0.05 },
    maxHeightM: 8.5,
    declaredPrimitives: 106,
    declaredVertices: 3600,
    declaredDrawCalls: 2,
    colliderBoxes: [
      { suffix: 'moraine', min: { x: -4.75, y: 0, z: -4.5 }, max: { x: 4.75, y: 1.5, z: 4.5 } },
      { suffix: 'spire', min: { x: -3.75, y: 1.5, z: -1.75 }, max: { x: 3.5, y: 8.5, z: 3.25 } },
    ],
    biomeConfig: {
      biomeKey: 'ironthorn_serrated_glacier_spire',
      elevationRange: [5.0, 22.0],
      moistureRange: [0.35, 0.62],
      temperatureRange: [0.04, 0.26],
      topTurfPalette: [0xe6f2f8, 0xc7e2f0, 0x7d8c89],
      subSoilPalette: [0x4b5563, 0x374151],
      cliffStrataPalette: [0x7cc4e8, 0x4b9bc9, 0x2f3640],
      weatherPreference: 'blizzard_squall',
      ambientMood: 'bleak_watch',
      floraTypes: ['frost_saxifrage', 'arctic_reindeer_moss', 'dwarf_ice_willow'],
    },
    sampleElevationFn: sampleIronthornGlacierElevation,
    stampWonderFn: stampIronthornGlacierWonder,
  },
  {
    id: 'c1_biome_steppe_ochre_yardang_mesa',
    name: '金帐风蚀红砂雅丹方山',
    nameEn: 'Golden Tent Wind-Carved Ochre Yardang Mesa',
    lore: '金帐汗国荒原上顺盛行风向排列的赭红砂岩雅丹方山，水平交错层理清晰，基部堆积金黄风成沙垄。',
    defaultPolityId: 'neutral_steppe_nomad_khanate',
    tags: ['biome', 'wonder', 'yardang_mesa', 'arid_steppe', 'neutral_steppe_nomad_khanate'],
    grid: { sx: 112, sy: 92, sz: 112, voxelSizeMeters: 0.05 },
    maxHeightM: 6.75,
    declaredPrimitives: 88,
    declaredVertices: 3600,
    declaredDrawCalls: 2,
    colliderBoxes: [
      { suffix: 'dune_apron', min: { x: -5.25, y: 0, z: -4.75 }, max: { x: 5.25, y: 1.0, z: 4.75 } },
      { suffix: 'mesa_table', min: { x: -4.25, y: 1.0, z: -2.0 }, max: { x: 4.25, y: 6.5, z: 1.5 } },
    ],
    biomeConfig: {
      biomeKey: 'steppe_ochre_yardang_mesa',
      elevationRange: [3.5, 19.0],
      moistureRange: [0.10, 0.32],
      temperatureRange: [0.48, 0.84],
      topTurfPalette: [0xc98a4b, 0xb56535, 0x9e8b52],
      subSoilPalette: [0x9c4f2b, 0x7d3c1f],
      cliffStrataPalette: [0xb85230, 0xd47d4a, 0xe0b079],
      weatherPreference: 'dry_steppe_gale',
      ambientMood: 'nomad_horizon',
      floraTypes: ['steppe_feathergrass', 'camel_thorn_scrub', 'ochre_sagebrush'],
    },
    sampleElevationFn: sampleSteppeYardangElevation,
    stampWonderFn: stampSteppeYardangWonder,
  },
  {
    id: 'c1_biome_greyharbor_tidal_coral_arch',
    name: '灰港潮汐珊瑚石灰岩海拱',
    nameEn: 'Greyharbor Tidal Coral Limestone Sea Arch',
    lore: '灰港南岸受潮汐海浪掏蚀贯通的礁灰岩海蚀拱门，潮间带附着斑斓造礁珊瑚架与碧蓝潮池。',
    defaultPolityId: 'kingdom_greyharbor_south',
    tags: ['biome', 'wonder', 'tidal_arch', 'coastal_reef', 'kingdom_greyharbor_south'],
    grid: { sx: 112, sy: 92, sz: 112, voxelSizeMeters: 0.05 },
    maxHeightM: 6.75,
    declaredPrimitives: 112,
    declaredVertices: 3600,
    declaredDrawCalls: 2,
    colliderBoxes: [
      { suffix: 'reef_shelf', min: { x: -5.0, y: 0, z: -4.5 }, max: { x: 5.0, y: 0.75, z: 4.5 } },
      { suffix: 'sea_arch', min: { x: -4.5, y: 0.75, z: -2.0 }, max: { x: 4.5, y: 6.5, z: 2.0 } },
    ],
    biomeConfig: {
      biomeKey: 'greyharbor_tidal_coral_arch',
      elevationRange: [0.5, 14.5],
      moistureRange: [0.68, 0.95],
      temperatureRange: [0.56, 0.80],
      topTurfPalette: [0x659946, 0xd9cfb8, 0xe07a5f],
      subSoilPalette: [0x8c8270, 0x6e6556],
      cliffStrataPalette: [0xc7bfa8, 0x9e9580, 0x2b9eb3],
      weatherPreference: 'sea_breeze_clear',
      ambientMood: 'maritime_coast',
      floraTypes: ['coastal_sea_thrift', 'tidal_kelp_frond', 'staghorn_coral_shelf'],
    },
    sampleElevationFn: sampleGreyharborCoralElevation,
    stampWonderFn: stampGreyharborCoralWonder,
  },
  {
    id: 'c1_biome_astral_meteor_fulgurite_crater',
    name: '星陨琉璃闪熔环形高地',
    nameEn: 'Astral Meteor Fulgurite Impact Highland',
    lore: '星穹修会观测台外围的远古陨星撞击盆地，高温气化形成的青紫琉璃闪熔岩柱矗立于阶梯状岩壁中央。',
    defaultPolityId: 'neutral_astral_monastic_order',
    tags: ['biome', 'wonder', 'meteor_crater', 'fulgurite', 'neutral_astral_monastic_order'],
    grid: { sx: 112, sy: 92, sz: 112, voxelSizeMeters: 0.05 },
    maxHeightM: 8.0,
    declaredPrimitives: 148,
    declaredVertices: 3600,
    declaredDrawCalls: 2,
    colliderBoxes: [
      { suffix: 'crater_rim', min: { x: -5.0, y: 0, z: -5.0 }, max: { x: 5.0, y: 3.25, z: 5.0 } },
      { suffix: 'fulgurite_spire', min: { x: -1.5, y: 0.75, z: -1.5 }, max: { x: 1.5, y: 7.75, z: 1.5 } },
    ],
    biomeConfig: {
      biomeKey: 'astral_meteor_fulgurite_crater',
      elevationRange: [6.0, 21.0],
      moistureRange: [0.18, 0.42],
      temperatureRange: [0.25, 0.52],
      topTurfPalette: [0x62667a, 0x4b4e63, 0x7c83a3],
      subSoilPalette: [0x343746, 0x252733],
      cliffStrataPalette: [0x464a5e, 0x5c4d7d, 0x52c4d9],
      weatherPreference: 'starlit_aurora',
      ambientMood: 'astral_contemplation',
      floraTypes: ['silver_star_lichen', 'fulgurite_glasswort', 'highland_edelweiss'],
    },
    sampleElevationFn: sampleAstralCraterElevation,
    stampWonderFn: stampAstralCraterWonder,
  },
  {
    id: 'c1_biome_mistfen_peat_spring_terraces',
    name: '雾沼泥炭钙华温泉阶地',
    nameEn: 'Mistfen Peat and Travertine Hot Spring Terraces',
    lore: '雾沼药巫聚落深处富含矿物的热泉顺坡漫流，在深褐泥炭层之上沉积出层层叠叠的乳白钙华碧水彩池。',
    defaultPolityId: 'neutral_mistfen_apothecary_coven',
    tags: ['biome', 'wonder', 'travertine_terraces', 'wetland_spring', 'neutral_mistfen_apothecary_coven'],
    grid: { sx: 112, sy: 92, sz: 112, voxelSizeMeters: 0.05 },
    maxHeightM: 5.0,
    declaredPrimitives: 102,
    declaredVertices: 3600,
    declaredDrawCalls: 2,
    colliderBoxes: [
      { suffix: 'peat_base', min: { x: -5.25, y: 0, z: -4.75 }, max: { x: 5.25, y: 0.75, z: 4.75 } },
      { suffix: 'sinter_pools', min: { x: -4.25, y: 0.75, z: -4.0 }, max: { x: 4.25, y: 4.75, z: 4.0 } },
    ],
    biomeConfig: {
      biomeKey: 'mistfen_peat_spring_terraces',
      elevationRange: [1.0, 10.5],
      moistureRange: [0.78, 0.98],
      temperatureRange: [0.46, 0.72],
      topTurfPalette: [0x4a6b3b, 0x3b522f, 0xe8e2d0],
      subSoilPalette: [0x3b2d23, 0x291e17],
      cliffStrataPalette: [0xe6dfd1, 0xc9bfa8, 0x3ec2b8],
      weatherPreference: 'dense_fen_fog',
      ambientMood: 'apothecary_mystery',
      floraTypes: ['sphagnum_peat_moss', 'medicinal_bog_myrtle', 'thermal_algae_mat'],
    },
    sampleElevationFn: sampleMistfenTerraceElevation,
    stampWonderFn: stampMistfenTerraceWonder,
  },
  {
    id: 'c1_biome_clockwork_ruststone_aqueduct_gorge',
    name: '考工赤铁砂岩古渡槽峡谷',
    nameEn: 'Relic Expedition Ruststone Gorge and Ancient Aqueduct',
    lore: '发条遗迹考工团勘探的赤铁质砂岩深谷，天然岩梁与旧纪元条石残墩交错衔接，构成横跨峡谷的导水石拱奇观。',
    defaultPolityId: 'neutral_clockwork_relic_expedition',
    tags: ['biome', 'wonder', 'ruststone_gorge', 'ancient_aqueduct', 'neutral_clockwork_relic_expedition'],
    grid: { sx: 112, sy: 92, sz: 112, voxelSizeMeters: 0.05 },
    maxHeightM: 6.75,
    declaredPrimitives: 128,
    declaredVertices: 3600,
    declaredDrawCalls: 2,
    colliderBoxes: [
      { suffix: 'gorge_floor', min: { x: -5.0, y: 0, z: -4.5 }, max: { x: 5.0, y: 4.75, z: 4.5 } },
      { suffix: 'aqueduct_span', min: { x: -4.0, y: 4.0, z: -1.0 }, max: { x: 4.0, y: 6.5, z: 1.0 } },
    ],
    biomeConfig: {
      biomeKey: 'clockwork_ruststone_aqueduct_gorge',
      elevationRange: [3.5, 20.0],
      moistureRange: [0.24, 0.50],
      temperatureRange: [0.42, 0.68],
      topTurfPalette: [0x8c7d48, 0x9e5434, 0x6e7552],
      subSoilPalette: [0x6e3620, 0x522615],
      cliffStrataPalette: [0x9e472a, 0x783520, 0x8a857a],
      weatherPreference: 'high_canyon_wind',
      ambientMood: 'relic_expedition',
      floraTypes: ['canyon_cliff_shrub', 'iron_oxide_lichen', 'dry_gorge_juniper'],
    },
    sampleElevationFn: sampleClockworkGorgeElevation,
    stampWonderFn: stampClockworkGorgeWonder,
  },
  {
    id: 'c1_biome_saltflat_mirror_prism_basin',
    name: '南风盐晶镜面棱柱盆地',
    nameEn: 'Southwind Saltflat Mirror and Halite Prism Basin',
    lore: '干涸内陆海湾遗留的纯白盐壳镜面盆地，卤水蒸发后析出成簇的阶梯状立方岩盐晶簇与淡粉卤水池。',
    defaultPolityId: 'kingdom_greyharbor_south',
    tags: ['biome', 'wonder', 'saltflat_basin', 'halite_prisms', 'kingdom_greyharbor_south'],
    grid: { sx: 112, sy: 92, sz: 112, voxelSizeMeters: 0.05 },
    maxHeightM: 5.25,
    declaredPrimitives: 88,
    declaredVertices: 3600,
    declaredDrawCalls: 2,
    colliderBoxes: [
      { suffix: 'salt_pan', min: { x: -5.0, y: 0, z: -5.0 }, max: { x: 5.0, y: 0.75, z: 5.0 } },
      { suffix: 'halite_cluster', min: { x: -2.0, y: 0.75, z: -1.75 }, max: { x: 2.0, y: 5.0, z: 1.75 } },
    ],
    biomeConfig: {
      biomeKey: 'saltflat_mirror_prism_basin',
      elevationRange: [1.5, 8.5],
      moistureRange: [0.15, 0.45],
      temperatureRange: [0.55, 0.85],
      topTurfPalette: [0xf4f6f8, 0xe2e8f0, 0xe8b4bc],
      subSoilPalette: [0x94a3b8, 0x64748b],
      cliffStrataPalette: [0xf8fafc, 0xdbeafe, 0xdf9aa6],
      weatherPreference: 'mirror_calm_sun',
      ambientMood: 'shimmering_solitude',
      floraTypes: ['saltwort_succulent', 'halophile_crust', 'alkali_bulrush'],
    },
    sampleElevationFn: sampleSaltflatBasinElevation,
    stampWonderFn: stampSaltflatBasinWonder,
  },
  {
    id: 'c1_biome_autumn_pothole_cascade_gorge',
    name: '秋枫壶穴叠瀑溪谷',
    nameEn: 'Autumn Maple Pothole Cascade Gorge',
    lore: '急流裹挟砾石在青灰花岗岩河床上磨蚀出阶梯相连的深邃壶穴，两侧枫林叶色如火，白练叠瀑逐级跌落。',
    defaultPolityId: 'kingdom_morningstar',
    tags: ['biome', 'wonder', 'cascade_gorge', 'autumn_maple', 'kingdom_morningstar'],
    grid: { sx: 112, sy: 92, sz: 112, voxelSizeMeters: 0.05 },
    maxHeightM: 5.75,
    declaredPrimitives: 104,
    declaredVertices: 3600,
    declaredDrawCalls: 2,
    colliderBoxes: [
      { suffix: 'lower_gorge', min: { x: -4.75, y: 0, z: -4.75 }, max: { x: 4.75, y: 2.25, z: 4.75 } },
      { suffix: 'upper_cascade', min: { x: -4.75, y: 2.25, z: -4.75 }, max: { x: 4.75, y: 5.5, z: 0.75 } },
    ],
    biomeConfig: {
      biomeKey: 'autumn_pothole_cascade_gorge',
      elevationRange: [3.0, 17.5],
      moistureRange: [0.58, 0.86],
      temperatureRange: [0.38, 0.60],
      topTurfPalette: [0xc84b28, 0xd9822b, 0x6b8e3d],
      subSoilPalette: [0x5e493a, 0x47362b],
      cliffStrataPalette: [0x6c737a, 0x52585e, 0x5bb5d6],
      weatherPreference: 'clear_autumn',
      ambientMood: 'autumn_wander',
      floraTypes: ['crimson_mountain_maple', 'streamside_moss_fern', 'golden_birch'],
    },
    sampleElevationFn: sampleAutumnCascadeElevation,
    stampWonderFn: stampAutumnCascadeWonder,
  },
  {
    id: 'c1_biome_highland_heather_tor_moor',
    name: '高地石楠风化花岗岩残丘',
    nameEn: 'Highland Heather Moor and Weathered Granite Tor',
    lore: '紫红石楠花海覆盖的起伏高地荒原上，沿节理风化剥离的花岗岩巨石如巨人叠石般层层耸立成壮观残丘。',
    defaultPolityId: 'concord_emerald_bough',
    tags: ['biome', 'wonder', 'granite_tor', 'heather_moor', 'concord_emerald_bough'],
    grid: { sx: 112, sy: 92, sz: 112, voxelSizeMeters: 0.05 },
    maxHeightM: 6.5,
    declaredPrimitives: 99,
    declaredVertices: 3600,
    declaredDrawCalls: 2,
    colliderBoxes: [
      { suffix: 'moor_mound', min: { x: -5.0, y: 0, z: -4.5 }, max: { x: 5.0, y: 1.75, z: 4.5 } },
      { suffix: 'granite_tor', min: { x: -3.0, y: 1.75, z: -2.0 }, max: { x: 3.5, y: 6.25, z: 1.5 } },
    ],
    biomeConfig: {
      biomeKey: 'highland_heather_tor_moor',
      elevationRange: [5.5, 19.5],
      moistureRange: [0.52, 0.78],
      temperatureRange: [0.28, 0.52],
      topTurfPalette: [0x7e4a7c, 0x9c6296, 0x5b7a3e],
      subSoilPalette: [0x4f4339, 0x3b3129],
      cliffStrataPalette: [0x827f78, 0x696660, 0x9c988e],
      weatherPreference: 'highland_breeze',
      ambientMood: 'ancient_moor',
      floraTypes: ['purple_bell_heather', 'moorland_gorse', 'granite_crust_lichen'],
    },
    sampleElevationFn: sampleHighlandTorElevation,
    stampWonderFn: stampHighlandTorWonder,
  },
  ...RURAL_TRANSITION_BIOME_SPECS,
]);

/**
 * Builds a frozen contract-compliant AssetEntryDescriptor from a biome wonder spec.
 * @param {object} spec
 */
function createBiomeEntryDescriptor(spec) {
  const halfX = (spec.grid.sx * spec.grid.voxelSizeMeters) * 0.5;
  const halfZ = (spec.grid.sz * spec.grid.voxelSizeMeters) * 0.5;

  const colliders = spec.colliderBoxes.map((col, index) =>
    Object.freeze({
      id: `${spec.id}_col_${col.suffix}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: index,
      revision: 1,
      bounds: Object.freeze({
        min: Object.freeze({ ...col.min }),
        max: Object.freeze({ ...col.max }),
      }),
    })
  );

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'biome_wonder',
    domain: 'biomes',
    baseClass: 'BiomeAndLandformBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: Object.freeze({
      min: Object.freeze({ x: -halfX, y: 0, z: -halfZ }),
      max: Object.freeze({ x: halfX, y: spec.maxHeightM, z: halfZ }),
    }),
    colliders: Object.freeze(colliders),
    budget: Object.freeze({
      category: 'biome_wonder',
      geometryMode: spec.geometryMode ?? 'greedy_micro_voxel',
      maxPrimitives: spec.maxPrimitives ?? 240,
      declaredPrimitives: spec.declaredPrimitives,
      maxVertices: spec.maxVertices ?? 18000,
      declaredVertices: spec.declaredVertices,
      maxDrawCalls: spec.maxDrawCalls ?? 4,
      declaredDrawCalls: spec.declaredDrawCalls,
      sharedMaterialKeys: spec.sharedMaterialKeys ?? SHARED_BIOME_MATERIAL_KEYS,
      instanced: Boolean(spec.instanced),
      voxelSizeMeters: spec.voxelSizeMeters ?? spec.grid.voxelSizeMeters ?? 0.25,
      usesSmoothPrimitives: false,
      geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
    }),
    iconRecipe: Object.freeze({
      recipeId: `icon_${spec.id}`,
      assetId: spec.id,
      track: 'atlas',
      projection: 'orthographic',
      geometryId: `geo_${spec.id}`,
      azimuthDeg: 38,
      elevationDeg: 32,
      bakeResolutionPx: 256,
      outputSizePx: 128,
      cameraFramingRatio: 0.84,
      safePaddingRatio: 0.08,
      tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    }),
    createInstance() {
      return new BiomeAndLandformBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: `icon_${spec.id}`,
        tags: [...spec.tags],
        ...spec.biomeConfig,
        sampleElevationFn: spec.sampleElevationFn,
        stampWonderFn: spec.stampWonderFn,
      });
    },
    buildVisual(ctx = {}) {
      return buildBiomeWonderVisual(
        {
          assetId: spec.id,
          category: 'biome_wonder',
          domain: 'biomes',
          defaultPolityId: spec.defaultPolityId,
          sharedMaterialKeys: spec.sharedMaterialKeys ?? SHARED_BIOME_MATERIAL_KEYS,
          instanced: Boolean(spec.instanced),
          declaredDrawCalls: spec.declaredDrawCalls,
          scatter: spec.scatter,
          grid: spec.grid,
          stampWonderFn: spec.stampWonderFn,
        },
        ctx
      );
    },
  });
}

const BIOME_ENTRIES = Object.freeze(
  BIOME_WONDER_SPECS.map((spec) => upgradeBiomesSurfaceWonderEntry(createBiomeEntryDescriptor(spec)))
);

let activePackDisposers = new Set();

const _phase2BasePack = Object.freeze({
  contractVersion: 1,
  packId: 'pack_c1_biomes_surface_wonders',
  packVersion: '1.0.0',
  domain: 'biomes',
  polityIds: NINE_POLITY_IDS,
  baseClassesUsed: Object.freeze(['BiomeAndLandformBase']),
  lazyLoadable: true,
  entries: BIOME_ENTRIES,

  async load(scope) {
    const instances = BIOME_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    let cancelScopeHook = null;

    const disposeLoaded = () => {
      if (disposed) return;
      disposed = true;
      activePackDisposers.delete(disposeLoaded);
      if (typeof cancelScopeHook === 'function') {
        const cancel = cancelScopeHook;
        cancelScopeHook = null;
        cancel();
      }
      instances.length = 0;
    };

    activePackDisposers.add(disposeLoaded);

    if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
      cancelScopeHook = scope.onDispose(() => {
        cancelScopeHook = null;
        disposeLoaded();
      });
    }

    return Object.freeze({
      packId: 'pack_c1_biomes_surface_wonders',
      entries: BIOME_ENTRIES,
      instances: Object.freeze([...instances]),
      get disposed() {
        return disposed;
      },
      dispose: disposeLoaded,
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry.registerBiome !== 'function') {
      throw new TypeError('registerInto requires a WorldContentRegistry with registerBiome()');
    }
    let count = 0;
    for (const entry of BIOME_ENTRIES) {
      registry.registerBiome(entry.createInstance());
      count += 1;
    }
    return count;
  },

  dispose() {
    for (const disposeFn of Array.from(activePackDisposers)) {
      disposeFn();
    }
    activePackDisposers.clear();
  },
});

const _PHASE2_OVERRIDES = Object.freeze({
  c1_biome_astral_meteor_fulgurite_crater: Object.freeze({ mod: _w7bS2Mod0, vs: 0.05, span: Object.freeze([113, 66, 106]), bounds: Object.freeze({ min: Object.freeze({ x: -2.825, y: 0, z: -2.65 }), max: Object.freeze({ x: 2.825, y: 3.3, z: 2.65 }) }) }),
  c1_biome_copperanvil_basalt_fumarole: Object.freeze({ mod: _w7bS2Mod1, vs: 0.05, span: Object.freeze([104, 77, 105]), bounds: Object.freeze({ min: Object.freeze({ x: -2.6, y: 0, z: -2.625 }), max: Object.freeze({ x: 2.6, y: 3.85, z: 2.625 }) }) }),
  c1_biome_emeraldbough_root_arch_glade: Object.freeze({ mod: _w7bS2Mod2, vs: 0.05, span: Object.freeze([112, 92, 112]), bounds: Object.freeze({ min: Object.freeze({ x: -2.8, y: 0, z: -2.8 }), max: Object.freeze({ x: 2.8, y: 4.6, z: 2.8 }) }) }),
  c1_biome_highland_heather_tor_moor: Object.freeze({ mod: _w7bS2Mod3, vs: 0.05, span: Object.freeze([110, 75, 109]), bounds: Object.freeze({ min: Object.freeze({ x: -2.75, y: 0, z: -2.725 }), max: Object.freeze({ x: 2.75, y: 3.75, z: 2.725 }) }) }),
  c1_biome_ironthorn_serrated_glacier_spire: Object.freeze({ mod: _w7bS2Mod4, vs: 0.05, span: Object.freeze([129, 187, 126]), bounds: Object.freeze({ min: Object.freeze({ x: -3.225, y: 0, z: -3.15 }), max: Object.freeze({ x: 3.225, y: 9.35, z: 3.15 }) }) }),
  c1_biome_mistfen_peat_spring_terraces: Object.freeze({ mod: _w7bS2Mod5, vs: 0.05, span: Object.freeze([138, 51, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -3.45, y: 0, z: -3.2 }), max: Object.freeze({ x: 3.45, y: 2.55, z: 3.2 }) }) }),
  c1_biome_morningstar_chalk_escarpment: Object.freeze({ mod: _w7bS2Mod6, vs: 0.05, span: Object.freeze([138, 125, 109]), bounds: Object.freeze({ min: Object.freeze({ x: -3.45, y: 0, z: -2.725 }), max: Object.freeze({ x: 3.45, y: 6.25, z: 2.725 }) }) }),
  c5_bio_dry_stone_lichen_field_wall: Object.freeze({ mod: _w7bS2Mod7, vs: 0.05, span: Object.freeze([146, 38, 61]), bounds: Object.freeze({ min: Object.freeze({ x: -3.65, y: 0, z: -1.525 }), max: Object.freeze({ x: 3.65, y: 1.9, z: 1.525 }) }) }),
  c5_bio_harvest_golden_haystack_fork: Object.freeze({ mod: _w7bS2Mod8, vs: 0.05, span: Object.freeze([66, 55, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -1.65, y: 0, z: -1.6 }), max: Object.freeze({ x: 1.65, y: 2.75, z: 1.6 }) }) }),
  c5_bio_mossy_flagstone_terrace_steps: Object.freeze({ mod: _w7bS2Mod9, vs: 0.05, span: Object.freeze([76, 30, 82]), bounds: Object.freeze({ min: Object.freeze({ x: -1.9, y: 0, z: -2.05 }), max: Object.freeze({ x: 1.9, y: 1.5, z: 2.05 }) }) }),
  c5_bio_roadside_moss_cairn_wayshrine: Object.freeze({ mod: _w7bS2Mod10, vs: 0.05, span: Object.freeze([59, 67, 59]), bounds: Object.freeze({ min: Object.freeze({ x: -1.475, y: 0, z: -1.475 }), max: Object.freeze({ x: 1.475, y: 3.35, z: 1.475 }) }) }),
  c5_bio_rutted_cobble_verge_milestone: Object.freeze({ mod: _w7bS2Mod11, vs: 0.05, span: Object.freeze([71, 49, 70]), bounds: Object.freeze({ min: Object.freeze({ x: -1.775, y: 0, z: -1.75 }), max: Object.freeze({ x: 1.775, y: 2.45, z: 1.75 }) }) }),
  c5_bio_split_rail_pasture_timber_fence: Object.freeze({ mod: _w7bS2Mod12, vs: 0.05, span: Object.freeze([131, 51, 91]), bounds: Object.freeze({ min: Object.freeze({ x: -3.275, y: 0, z: -2.275 }), max: Object.freeze({ x: 3.275, y: 2.55, z: 2.275 }) }) }),
  c5_bio_travertine_tiered_spring_seep: Object.freeze({ mod: _w7bS2Mod13, vs: 0.05, span: Object.freeze([131, 93, 118]), bounds: Object.freeze({ min: Object.freeze({ x: -3.275, y: 0, z: -2.95 }), max: Object.freeze({ x: 3.275, y: 4.65, z: 2.95 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
