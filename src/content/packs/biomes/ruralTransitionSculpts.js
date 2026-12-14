/**
 * @file src/content/packs/biomes/ruralTransitionSculpts.js
 * Round C5-09: Eight high-frequency surface transition and rural roadside
 * micro-landscape specs (`c5_bio_*`) for `pack_c1_biomes_surface_wonders`.
 *
 * All eight specs inherit `BiomeAndLandformBase`, use 0.20m stepped greedy
 * micro-voxel construction grounded at y = 0 with 0 floating voxels (6-BFS),
 * single-batch instancing (`instanced: true`, `declaredDrawCalls: 1`), and
 * stay strictly within `declaredPrimitives <= 120`, `declaredVertices <= 6000`.
 */

import { evalBiomeNoise, quantizeStep, wrapVoxelPainter } from './voxelWonderBuilder.js';

export const SHARED_RURAL_TRANSITION_MATERIAL_KEYS = Object.freeze([
  'voxel_biome_stone_shared',
]);

/* ============================================================================
 * 1. c5_bio_mossy_flagstone_terrace_steps (林间错缝青苔石板台阶坡道)
 * ========================================================================== */

function sampleFlagstoneTerraceElevation(wx, wz, noise) {
  const slope = Math.max(0, Math.min(2.6, (-wz * 0.12) + 1.3));
  const undulation = evalBiomeNoise(wx, wz, noise, 0.06, 5101) * 0.45;
  return quantizeStep(slope + undulation + 0.4, 0.2);
}

function stampFlagstoneTerraceWonder(painter, wx, wy, wz, variantSeed = 0) {
  const p = wrapVoxelPainter(painter);
  const shift = (variantSeed & 1) ? 1 : 0;
  const subLoam = 0x4f3b2b;
  const woodlandTurf = 0x46732b;
  const mossSeam = 0x65993b;
  const flagDark = 0x585d56;
  const flagMid = 0x757b72;
  const flagLight = 0x93998f;
  const cheekStone = 0x67635c;

  // Grounded woodland soil & mossy embankment base (vy = 0..2)
  p.box(wx - 11, wy + 0, wz - 12, wx + 11, wy + 1, wz + 12, subLoam);
  p.box(wx - 11, wy + 2, wz - 12, wx + 11, wy + 2, wz + 12, woodlandTurf);

  // Sloped sub-earth core under rising north terrace (-Z)
  p.box(wx - 10, wy + 3, wz - 12, wx + 10, wy + 5, wz + 4, subLoam);
  p.box(wx - 10, wy + 6, wz - 12, wx + 10, wy + 8, wz - 3, subLoam);
  p.box(wx - 10, wy + 9, wz - 12, wx + 10, wy + 10, wz - 8, woodlandTurf);

  // Flanking mossy dry-stone retaining cheek walls & entry piers
  p.box(wx - 8, wy + 3, wz - 11, wx - 6, wy + 7, wz + 9, cheekStone);
  p.box(wx + 6, wy + 3, wz - 11, wx + 8, wy + 7, wz + 9, cheekStone);
  p.box(wx - 8, wy + 8, wz - 11, wx - 6, wy + 11, wz - 4, flagDark);
  p.box(wx + 6, wy + 8, wz - 11, wx + 8, wy + 11, wz - 4, flagDark);
  p.box(wx - 8, wy + 8, wz + 7, wx - 6, wy + 9 + shift, wz + 9, flagLight);
  p.box(wx + 6, wy + 8, wz + 7, wx + 8, wy + 9, wz + 9, flagLight);

  // Five staggered ashlar flagstone flights with moss-inlaid joints
  p.box(wx - 5, wy + 3, wz + 6, wx + 5, wy + 3, wz + 10, flagMid);
  p.box(wx - 5, wy + 4, wz + 2, wx + 1, wy + 4, wz + 6, flagLight);
  p.box(wx + 2, wy + 4, wz + 2, wx + 5, wy + 4, wz + 6, mossSeam);
  p.box(wx - 5, wy + 5, wz - 2, wx - 2, wy + 6, wz + 2, mossSeam);
  p.box(wx - 1, wy + 5, wz - 2, wx + 5, wy + 6, wz + 2, flagMid);
  p.box(wx - 5, wy + 7, wz - 6, wx + 3, wy + 8, wz - 2, flagLight);
  p.box(wx + 4, wy + 7, wz - 6, wx + 5, wy + 8, wz - 2, flagDark);
  p.box(wx - 5, wy + 9, wz - 11, wx + 5, wy + 11, wz - 6, flagMid);
  p.box(wx - 4, wy + 11, wz - 11, wx + 2, wy + 11, wz - 8, flagLight);
}

/* ============================================================================
 * 2. c5_bio_dry_stone_lichen_field_wall (田埂干垒毛石青苔矮石墙与转角柱)
 * ========================================================================== */

function sampleDryStoneWallElevation(wx, wz, noise) {
  const ridge = Math.exp(-(wz * wz) * 0.08) * 0.9;
  const fieldRoll = evalBiomeNoise(wx, wz, noise, 0.055, 5102) * 0.55;
  return quantizeStep(ridge + fieldRoll + 0.4, 0.2);
}

function stampDryStoneWallWonder(painter, wx, wy, wz, variantSeed = 0) {
  const p = wrapVoxelPainter(painter);
  const shift = (variantSeed & 1) ? 1 : 0;
  const fieldEarth = 0x543e2c;
  const fieldTurf = 0x4d7c2e;
  const wallMoss = 0x689f38;
  const rubbleDark = 0x52504b;
  const rubbleMid = 0x737068;
  const rubbleLight = 0x918d82;
  const lichenGold = 0xc99a36;

  // Grounded grassy field-margin bank (vy = 0..2)
  p.box(wx - 12, wy + 0, wz - 9, wx + 12, wy + 1, wz + 9, fieldEarth);
  p.box(wx - 12, wy + 2, wz - 9, wx + 12, wy + 2, wz + 9, fieldTurf);
  p.box(wx - 11, wy + 3, wz - 3, wx + 9, wy + 3, wz + 3, wallMoss);

  // Main dry-laid rubble field wall running along X (vy = 3..8)
  p.box(wx - 11, wy + 3, wz - 2, wx + 7, wy + 5, wz + 1, rubbleDark);
  p.box(wx - 11, wy + 6, wz - 2, wx + 7, wy + 7, wz + 1, rubbleMid);
  p.box(wx - 10, wy + 8, wz - 1, wx - 4, wy + 8, wz + 1, rubbleLight);
  p.box(wx - 2, wy + 8, wz - 2, wx + 4, wy + 8, wz + 0, rubbleLight);

  // Short L-return rubble wall spur heading south (+Z)
  p.box(wx + 5, wy + 3, wz + 1, wx + 8, wy + 5, wz + 8, rubbleDark);
  p.box(wx + 5, wy + 6, wz + 1, wx + 8, wy + 7, wz + 8, rubbleMid);
  p.box(wx + 6, wy + 8, wz + 3, wx + 8, wy + 8, wz + 8, rubbleLight);

  // Stout square corner pier & stepped cap stone
  p.box(wx + 4, wy + 3, wz - 3, wx + 9, wy + 9, wz + 2, rubbleMid);
  p.box(wx + 5, wy + 10, wz - 2, wx + 8, wy + 11 + shift, wz + 1, rubbleLight);

  // Crustose golden lichen & emerald moss cushions along wall shoulders
  p.box(wx - 8, wy + 6, wz + 1, wx - 5, wy + 7, wz + 1, lichenGold);
  p.box(wx + 0, wy + 7, wz - 2, wx + 3, wy + 7, wz - 2, wallMoss);
  p.box(wx + 5, wy + 9, wz - 2, wx + 7, wy + 9, wz + 0, lichenGold);
}

/* ============================================================================
 * 3. c5_bio_split_rail_pasture_timber_fence (乡野牧场榫卯横木栅栏与挂灯角桩)
 * ========================================================================== */

function samplePastureFenceElevation(wx, wz, noise) {
  const meadow = evalBiomeNoise(wx, wz, noise, 0.05, 5103) * 0.7 + 0.6;
  const trackDip = -Math.exp(-((wz - 3.0) * (wz - 3.0)) * 0.15) * 0.3;
  return quantizeStep(meadow + trackDip, 0.2);
}

function stampPastureFenceWonder(painter, wx, wy, wz, variantSeed = 0) {
  const p = wrapVoxelPainter(painter);
  const shift = (variantSeed & 1) ? 1 : 0;
  const pastureSoil = 0x523b29;
  const meadowGrass = 0x528230;
  const cloverPatch = 0x70a33e;
  const cowTrack = 0x785c42;
  const postCobble = 0x6e6b64;
  const oakDark = 0x593a22;
  const oakRail = 0x7a5234;
  const ironBracket = 0x2f343a;
  const lanternAmber = 0xfbbf24;

  // Grounded pasture turf & worn dirt track verge (vy = 0..2)
  p.box(wx - 12, wy + 0, wz - 9, wx + 12, wy + 1, wz + 9, pastureSoil);
  p.box(wx - 12, wy + 2, wz - 9, wx + 12, wy + 2, wz + 3, meadowGrass);
  p.box(wx - 12, wy + 2, wz + 4, wx + 12, wy + 2, wz + 9, cowTrack);
  p.box(wx - 12, wy + 2, wz - 9, wx + 2, wy + 2, wz - 4, cloverPatch);

  // Three mortised oak fence posts including stone-collared tall corner lantern post
  p.box(wx - 10, wy + 3, wz - 1, wx - 8, wy + 10, wz + 1, oakDark);
  p.box(wx - 2, wy + 3, wz - 1, wx + 0, wy + 10, wz + 1, oakDark);
  p.box(wx + 5, wy + 3, wz - 2, wx + 9, wy + 4, wz + 2, postCobble);
  p.box(wx + 6, wy + 5, wz - 1, wx + 8, wy + 14 + shift, wz + 1, oakDark);

  // Twin upper & lower mortise-and-tenon split timber rails
  p.box(wx - 8, wy + 5, wz + 0, wx - 2, wy + 6, wz + 0, oakRail);
  p.box(wx + 0, wy + 5, wz + 0, wx + 6, wy + 6, wz + 0, oakRail);
  p.box(wx - 8, wy + 8, wz + 0, wx - 2, wy + 9, wz + 0, oakRail);
  p.box(wx + 0, wy + 8, wz + 0, wx + 6, wy + 9, wz + 0, oakRail);

  // Cantilevered iron lantern arm & warm oil-lamp housing (6-face joined)
  p.box(wx + 6, wy + 13 + shift, wz + 2, wx + 8, wy + 13 + shift, wz + 4, ironBracket);
  p.box(wx + 6, wy + 10 + shift, wz + 3, wx + 8, wy + 12 + shift, wz + 4, lanternAmber);
  p.box(wx + 6, wy + 9 + shift, wz + 3, wx + 8, wy + 9 + shift, wz + 4, ironBracket);
}

/* ============================================================================
 * 4. c5_bio_harvest_golden_haystack_fork (田间秋收高捆草垛配斜插木草叉)
 * ========================================================================== */

function sampleHarvestHaystackElevation(wx, wz, noise) {
  const furrow = Math.sin(wz * 0.65) * 0.16;
  const fieldSwell = evalBiomeNoise(wx, wz, noise, 0.05, 5104) * 0.5 + 0.5;
  return quantizeStep(fieldSwell + furrow, 0.2);
}

function stampHarvestHaystackWonder(painter, wx, wy, wz, variantSeed = 0) {
  const p = wrapVoxelPainter(painter);
  const shift = (variantSeed & 1) ? 1 : 0;
  const plowedLoam = 0x4f3826;
  const stubbleField = 0xa87e28;
  const timberPallet = 0x634227;
  const strawShadow = 0xb57c1c;
  const strawGold = 0xd99e26;
  const strawSun = 0xf2c14e;
  const hempRope = 0x85613a;
  const ironTine = 0x475569;

  // Grounded harvested stubble field & dry timber base pallet (vy = 0..3)
  p.box(wx - 11, wy + 0, wz - 11, wx + 11, wy + 1, wz + 11, plowedLoam);
  p.box(wx - 11, wy + 2, wz - 11, wx + 11, wy + 2, wz + 11, stubbleField);
  p.box(wx - 7, wy + 3, wz - 6, wx + 5, wy + 3, wz + 6, timberPallet);

  // Tall stepped golden haystack with eaves overhang & hemp binding band
  p.box(wx - 6, wy + 4, wz - 5, wx + 4, wy + 7, wz + 5, strawShadow);
  p.box(wx - 7, wy + 8, wz - 6, wx + 5, wy + 10, wz + 6, strawGold);
  p.box(wx - 7, wy + 9, wz - 6, wx + 5, wy + 9, wz + 6, hempRope);
  p.box(wx - 6, wy + 11, wz - 5, wx + 4, wy + 13, wz + 5, strawGold);
  p.box(wx - 4, wy + 14, wz - 3, wx + 2, wy + 16, wz + 3, strawSun);
  p.box(wx - 2, wy + 17, wz - 1, wx + 0, wy + 18 + shift, wz + 1, strawSun);

  // Companion tied rectangular straw bale on +X
  p.box(wx + 5, wy + 3, wz - 3, wx + 9, wy + 6, wz + 3, strawGold);
  p.box(wx + 5, wy + 5, wz - 1, wx + 9, wy + 6, wz + 1, hempRope);

  // Diagonally leaning ash-wood hay fork (6-face connected stepped shaft + iron tines)
  p.box(wx + 4, wy + 6, wz + 5, wx + 6, wy + 7, wz + 6, ironTine);
  p.box(wx + 5, wy + 7, wz + 5, wx + 6, wy + 10, wz + 6, timberPallet);
  p.box(wx + 6, wy + 10, wz + 5, wx + 7, wy + 13, wz + 6, timberPallet);
  p.box(wx + 7, wy + 13, wz + 5, wx + 8, wy + 16, wz + 6, timberPallet);
}

/* ============================================================================
 * 5. c5_bio_brook_stepping_stones_driftwood (浅溪青石跳礅、鹅卵石滩与搁浅浮木)
 * ========================================================================== */

function sampleBrookSteppingElevation(wx, wz, noise) {
  const channel = -Math.exp(-(wx * wx) * 0.04) * 0.85;
  const bank = evalBiomeNoise(wx, wz, noise, 0.055, 5105) * 0.55 + 0.75;
  return quantizeStep(bank + channel, 0.2);
}

function stampBrookSteppingWonder(painter, wx, wy, wz, variantSeed = 0) {
  const p = wrapVoxelPainter(painter);
  const shift = (variantSeed & 1) ? 1 : 0;
  const creekGravel = 0x4a5054;
  const brookWater = 0x3898b8;
  const riffleFoam = 0xa5e3f2;
  const pebbleWarm = 0x8c857a;
  const bankMoss = 0x4b7d31;
  const slateWet = 0x334155;
  const slateDry = 0x64748b;
  const driftwood = 0x8f775d;

  // Grounded creek gravel bed & clear shallow water channel (vy = 0..2)
  p.box(wx - 12, wy + 0, wz - 12, wx + 12, wy + 1, wz + 12, creekGravel);
  p.box(wx - 6, wy + 2, wz - 12, wx + 6, wy + 2, wz + 12, brookWater);

  // West & east pebble beaches and mossy turf banks (vy = 2..5)
  p.box(wx - 12, wy + 2, wz - 12, wx - 7, wy + 3, wz + 12, pebbleWarm);
  p.box(wx - 12, wy + 4, wz - 10, wx - 9, wy + 5, wz + 10, bankMoss);
  p.box(wx + 7, wy + 2, wz - 12, wx + 12, wy + 3, wz + 12, pebbleWarm);
  p.box(wx + 9, wy + 4, wz - 10, wx + 12, wy + 5, wz + 10, bankMoss);

  // Five blue-slate stepping stones arcing across the shallow brook + upstream foam
  const stones = [
    [-6, -2, -3, 1],
    [-2, -3, 0, 0],
    [1, -1, 4, 2],
    [4, 0, 7, 3],
    [-4, 4, -1, 7],
  ];
  for (let i = 0; i < stones.length; i += 1) {
    const [x0, z0, x1, z1] = stones[i];
    p.box(wx + x0, wy + 2, wz + z0, wx + x1, wy + 3, wz + z1, slateWet);
    p.box(wx + x0, wy + 4, wz + z0, wx + x1, wy + 4, wz + z1, slateDry);
    p.box(wx + x0, wy + 2, wz + z0 - 1, wx + x1, wy + 2, wz + z0 - 1, riffleFoam);
  }

  // Stranded sun-bleached forked driftwood trunk across eastern gravel bar
  p.box(wx + 3, wy + 3, wz - 9, wx + 10, wy + 5, wz - 7, driftwood);
  p.box(wx + 8, wy + 5, wz - 9, wx + 11, wy + 7 + shift, wz - 8, driftwood);
  p.box(wx + 6, wy + 4, wz - 7, wx + 8, wy + 5, wz - 5, bankMoss);
}

/* ============================================================================
 * 6. c5_bio_roadside_moss_cairn_wayshrine (古驿道风化垒石玛尼堆与避雨小石龛)
 * ========================================================================== */

function sampleRoadsideWayshrineElevation(wx, wz, noise) {
  const berm = Math.max(0, -wz * 0.08 + 0.5);
  const moor = evalBiomeNoise(wx, wz, noise, 0.05, 5106) * 0.6 + 0.45;
  return quantizeStep(berm + moor, 0.2);
}

function stampRoadsideWayshrineWonder(painter, wx, wy, wz, variantSeed = 0) {
  const p = wrapVoxelPainter(painter);
  const shift = (variantSeed & 1) ? 1 : 0;
  const roadLoam = 0x4d3c2d;
  const vergeMoss = 0x4a782d;
  const flagApron = 0x75736c;
  const shrineStone = 0x5c5b55;
  const roofSlate = 0x475569;
  const cairnLight = 0x96938b;
  const prayerBand = 0xb91c1c;
  const candleGlow = 0xfbbf24;

  // Grounded roadside moss bank & flagstone prayer apron (vy = 0..2)
  p.box(wx - 12, wy + 0, wz - 10, wx + 12, wy + 1, wz + 10, roadLoam);
  p.box(wx - 12, wy + 2, wz - 10, wx + 12, wy + 2, wz + 10, vergeMoss);
  p.box(wx - 9, wy + 2, wz + 1, wx + 9, wy + 2, wz + 8, flagApron);

  // Weathered wayside stone shrine (-X): stepped plinth, recessed candle niche & pitched roof
  p.box(wx - 8, wy + 3, wz - 5, wx + 0, wy + 4, wz + 2, flagApron);
  p.box(wx - 7, wy + 5, wz - 4, wx - 1, wy + 10, wz - 2, shrineStone);
  p.box(wx - 7, wy + 5, wz - 2, wx - 6, wy + 10, wz + 1, shrineStone);
  p.box(wx - 2, wy + 5, wz - 2, wx - 1, wy + 10, wz + 1, shrineStone);
  p.box(wx - 5, wy + 5, wz - 1, wx - 3, wy + 7, wz + 0, candleGlow);

  // Corbelled slate gable roof draped with mountain moss
  p.box(wx - 8, wy + 11, wz - 5, wx + 0, wy + 12, wz + 2, roofSlate);
  p.box(wx - 7, wy + 13, wz - 4, wx - 1, wy + 14, wz + 1, roofSlate);
  p.box(wx - 5, wy + 15, wz - 4, wx - 3, wy + 15, wz + 1, vergeMoss);

  // Five-tier stacked pilgrim stone cairn (+X) bound with crimson prayer cloth
  p.box(wx + 3, wy + 3, wz - 4, wx + 9, wy + 5, wz + 2, shrineStone);
  p.box(wx + 4, wy + 6, wz - 3, wx + 8, wy + 8, wz + 1, cairnLight);
  p.box(wx + 4, wy + 8, wz - 3, wx + 8, wy + 8, wz + 1, prayerBand);
  p.box(wx + 5, wy + 9, wz - 2, wx + 7, wy + 12, wz + 0, cairnLight);
  p.box(wx + 6, wy + 13, wz - 1, wx + 6, wy + 15 + shift, wz - 1, flagApron);
}

/* ============================================================================
 * 7. c5_bio_travertine_tiered_spring_seep (钙华阶梯清泉涌池与青苔岩坎)
 * ========================================================================== */

function sampleTravertineSpringElevation(wx, wz, noise) {
  const cascade = Math.max(0, Math.min(2.8, (-wz * 0.13) + 1.4));
  const rim = evalBiomeNoise(wx, wz, noise, 0.06, 5107) * 0.4;
  return quantizeStep(cascade + rim + 0.3, 0.2);
}

function stampTravertineSpringWonder(painter, wx, wy, wz, variantSeed = 0) {
  const p = wrapVoxelPainter(painter);
  const shift = (variantSeed & 1) ? 1 : 0;
  const limestoneBase = 0x7d7668;
  const travertineOchre = 0xc7b089;
  const travertineCream = 0xe8dfc8;
  const springTurquoise = 0x38b2ac;
  const springDeep = 0x1d7a8c;
  const cascadeFoam = 0xe0f7fa;
  const rimMoss = 0x4f8030;

  // Grounded limestone terrace foundation & lowest turquoise pool (vy = 0..3)
  p.box(wx - 12, wy + 0, wz - 12, wx + 12, wy + 1, wz + 12, limestoneBase);
  p.box(wx - 11, wy + 2, wz - 11, wx + 11, wy + 3, wz + 11, travertineOchre);
  p.box(wx - 8, wy + 3, wz + 3, wx + 8, wy + 3, wz + 9, springTurquoise);
  p.box(wx - 12, wy + 2, wz + 9, wx - 8, wy + 3, wz + 12, rimMoss);
  p.box(wx + 8, wy + 2, wz + 8, wx + 12, wy + 3, wz + 12, rimMoss);

  // Mid-lower travertine rimstone dam & mineral basin #2 (vy = 4..6)
  p.box(wx - 10, wy + 4, wz - 11, wx + 10, wy + 6, wz + 3, travertineCream);
  p.box(wx - 7, wy + 6, wz - 3, wx + 7, wy + 6, wz + 1, springDeep);
  p.box(wx - 2, wy + 4, wz + 3, wx + 2, wy + 6, wz + 3, cascadeFoam);

  // Mid-upper travertine rimstone dam & mineral basin #3 (vy = 7..9)
  p.box(wx - 9, wy + 7, wz - 11, wx + 9, wy + 9, wz - 3, travertineOchre);
  p.box(wx - 8, wy + 9, wz - 10, wx + 8, wy + 9, wz - 4, travertineCream);
  p.box(wx - 6, wy + 9, wz - 8, wx + 5, wy + 9, wz - 5, springTurquoise);
  p.box(wx - 1, wy + 7, wz - 3, wx + 2, wy + 9, wz - 3, cascadeFoam);

  // Uppermost mossy rock seep headwall & bubbling source vent (vy = 10..14)
  p.box(wx - 7, wy + 10, wz - 12, wx + 7, wy + 13 + shift, wz - 9, limestoneBase);
  p.box(wx - 6, wy + 14 + shift, wz - 12, wx + 6, wy + 14 + shift, wz - 10, rimMoss);
  p.box(wx - 1, wy + 10, wz - 9, wx + 1, wy + 12, wz - 9, cascadeFoam);
}

/* ============================================================================
 * 8. c5_bio_rutted_cobble_verge_milestone (碎石镶边车辙古道肩与青苔里程石)
 * ========================================================================== */

function sampleCobbleMilestoneElevation(wx, wz, noise) {
  const roadCrown = Math.exp(-((wz - 3.0) * (wz - 3.0)) * 0.06) * 0.45;
  const vergeSwell = evalBiomeNoise(wx, wz, noise, 0.05, 5108) * 0.55 + 0.35;
  return quantizeStep(roadCrown + vergeSwell, 0.2);
}

function stampCobbleMilestoneWonder(painter, wx, wy, wz, variantSeed = 0) {
  const p = wrapVoxelPainter(painter);
  const shift = (variantSeed & 1) ? 1 : 0;
  const roadSubbase = 0x4c3a2b;
  const cobbleMid = 0x736f67;
  const cobbleLight = 0x918c82;
  const wheelRutMud = 0x574230;
  const curbGranite = 0x5c5b57;
  const vergeTurf = 0x4c7d2d;
  const milestoneStone = 0xd6cfc2;
  const bronzePlaque = 0xd97706;

  // Grounded imperial trade-road bed & grassy shoulder (vy = 0..2)
  p.box(wx - 12, wy + 0, wz - 10, wx + 12, wy + 1, wz + 10, roadSubbase);
  p.box(wx - 12, wy + 2, wz - 1, wx + 12, wy + 2, wz + 10, cobbleMid);
  p.box(wx - 12, wy + 2, wz - 10, wx + 12, wy + 3, wz - 2, vergeTurf);

  // Sunken wagon wheel ruts & crowned cobble median strip along X
  p.box(wx - 12, wy + 2, wz + 2, wx + 12, wy + 2, wz + 3, wheelRutMud);
  p.box(wx - 12, wy + 2, wz + 7, wx + 12, wy + 2, wz + 8, wheelRutMud);
  p.box(wx - 12, wy + 2, wz + 4, wx + 12, wy + 2, wz + 6, cobbleLight);

  // Dressed granite roadside curb blocks separating cobble carriageway from turf shoulder
  p.box(wx - 12, wy + 2, wz - 1, wx - 2, wy + 3, wz + 0, curbGranite);
  p.box(wx + 0, wy + 2, wz - 1, wx + 12, wy + 3, wz + 0, curbGranite);

  // Weathered limestone milestone obelisk on mossy plinth with bronze crown plaque
  p.box(wx - 4, wy + 4, wz - 7, wx + 2, wy + 5, wz - 3, curbGranite);
  p.box(wx - 4, wy + 4, wz - 3, wx - 2, wy + 5, wz - 2, vergeTurf);
  p.box(wx - 3, wy + 6, wz - 6, wx + 1, wy + 12, wz - 4, milestoneStone);
  p.box(wx - 2, wy + 13, wz - 6, wx + 0, wy + 14 + shift, wz - 4, cobbleLight);
  p.box(wx - 2, wy + 9, wz - 4, wx + 0, wy + 10, wz - 4, bronzePlaque);
}

/* ============================================================================
 * Exported C5 Rural & Surface Transition Spec Catalog (8 Entries)
 * ========================================================================== */

export const RURAL_TRANSITION_BIOME_SPECS = Object.freeze([
  {
    id: 'c5_bio_mossy_flagstone_terrace_steps',
    name: '林间错缝青苔石板台阶坡道',
    nameEn: 'Woodland Staggered Mossy Flagstone Terrace Steps',
    lore: '衔接高低林地台塬的错缝青灰石板坡道，两侧垒有毛石挡土耳墙，宽阔踏面缝隙间爬满温润翠绿青苔。',
    defaultPolityId: 'concord_emerald_bough',
    tags: ['biome', 'surface_transition', 'flagstone_steps', 'mossy_terrace', 'instanced'],
    grid: { sx: 110, sy: 72, sz: 110, voxelSizeMeters: 0.04 },
    maxHeightM: 3.2,
    geometryMode: 'instanced_micro_voxel',
    instanced: true,
    voxelSizeMeters: 0.04,
    maxPrimitives: 120,
    declaredPrimitives: 114,
    maxVertices: 6000,
    declaredVertices: 2600,
    maxDrawCalls: 2,
    declaredDrawCalls: 1,
    sharedMaterialKeys: SHARED_RURAL_TRANSITION_MATERIAL_KEYS,
    scatter: { defaultInstanceCount: 6, segmentSpacingM: 5.6, maxBatchCount: 128 },
    colliderBoxes: [
      { suffix: 'lower_ramp', min: { x: -1.8, y: 0, z: -0.4 }, max: { x: 1.8, y: 1.4, z: 2.2 } },
      { suffix: 'upper_terrace', min: { x: -2.0, y: 0, z: -2.4 }, max: { x: 2.0, y: 2.4, z: -0.4 } },
    ],
    biomeConfig: {
      biomeKey: 'woodland_flagstone_terrace_steps',
      elevationRange: [2.0, 22.0],
      moistureRange: [0.48, 0.84],
      temperatureRange: [0.34, 0.68],
      topTurfPalette: [0x46732b, 0x65993b, 0x93998f],
      subSoilPalette: [0x4f3b2b, 0x3b2c20],
      cliffStrataPalette: [0x757b72, 0x585d56],
      weatherPreference: 'woodland_dappled_sun',
      ambientMood: 'sunlit_woodland',
      floraTypes: ['flagstone_seam_moss', 'woodland_hart_fern'],
    },
    sampleElevationFn: sampleFlagstoneTerraceElevation,
    stampWonderFn: stampFlagstoneTerraceWonder,
  },
  {
    id: 'c5_bio_dry_stone_lichen_field_wall',
    name: '田埂干垒毛石青苔矮石墙与转角柱',
    nameEn: 'Dry-Stone Lichen Field Boundary Wall and Corner Pier',
    lore: '农庄田埂与高地草场交界处不施灰浆干垒而成的毛石矮墙，转角立有敦实方石柱，风化灰岩表层斑驳附着金黄壳状地衣与绿苔。',
    defaultPolityId: 'kingdom_morningstar',
    tags: ['biome', 'surface_transition', 'dry_stone_wall', 'rural_boundary', 'instanced'],
    grid: { sx: 110, sy: 72, sz: 110, voxelSizeMeters: 0.04 },
    maxHeightM: 3.2,
    geometryMode: 'instanced_micro_voxel',
    instanced: true,
    voxelSizeMeters: 0.04,
    maxPrimitives: 120,
    declaredPrimitives: 80,
    maxVertices: 6000,
    declaredVertices: 2600,
    maxDrawCalls: 2,
    declaredDrawCalls: 1,
    sharedMaterialKeys: SHARED_RURAL_TRANSITION_MATERIAL_KEYS,
    scatter: { defaultInstanceCount: 8, segmentSpacingM: 4.8, maxBatchCount: 192 },
    colliderBoxes: [
      { suffix: 'field_wall_span', min: { x: -2.2, y: 0, z: -0.6 }, max: { x: 1.6, y: 1.8, z: 0.4 } },
      { suffix: 'corner_pier', min: { x: 0.8, y: 0, z: -0.6 }, max: { x: 1.8, y: 2.4, z: 1.6 } },
    ],
    biomeConfig: {
      biomeKey: 'morningstar_dry_stone_field_margin',
      elevationRange: [1.5, 24.0],
      moistureRange: [0.36, 0.72],
      temperatureRange: [0.35, 0.74],
      topTurfPalette: [0x4d7c2e, 0x689f38, 0xc99a36],
      subSoilPalette: [0x543e2c, 0x3f2e20],
      cliffStrataPalette: [0x918d82, 0x737068, 0x52504b],
      weatherPreference: 'clear_morning_dew',
      ambientMood: 'pastoral_bloom',
      floraTypes: ['crustose_gold_lichen', 'wall_pennywort'],
    },
    sampleElevationFn: sampleDryStoneWallElevation,
    stampWonderFn: stampDryStoneWallWonder,
  },
  {
    id: 'c5_bio_split_rail_pasture_timber_fence',
    name: '乡野牧场榫卯横木栅栏与挂灯角桩',
    nameEn: 'Rural Pasture Mortised Split-Rail Fence and Lantern Post',
    lore: '牧场草甸与乡间土道边缘穿榫搭接的双层橡木横栏，碎石护脚的粗壮转角木桩挑出锻铁横臂，悬挂为夜归牧人引路的暖黄油灯。',
    defaultPolityId: 'kingdom_morningstar',
    tags: ['biome', 'surface_transition', 'split_rail_fence', 'pasture_lantern', 'instanced'],
    grid: { sx: 110, sy: 72, sz: 110, voxelSizeMeters: 0.04 },
    maxHeightM: 3.6,
    geometryMode: 'instanced_micro_voxel',
    instanced: true,
    voxelSizeMeters: 0.04,
    maxPrimitives: 120,
    declaredPrimitives: 95,
    maxVertices: 6000,
    declaredVertices: 2600,
    maxDrawCalls: 2,
    declaredDrawCalls: 1,
    sharedMaterialKeys: SHARED_RURAL_TRANSITION_MATERIAL_KEYS,
    scatter: { defaultInstanceCount: 8, segmentSpacingM: 4.8, maxBatchCount: 192 },
    colliderBoxes: [
      { suffix: 'rail_span', min: { x: -2.2, y: 0, z: -0.4 }, max: { x: 1.6, y: 2.0, z: 0.4 } },
      { suffix: 'lantern_corner_post', min: { x: 1.0, y: 0, z: -1.6 }, max: { x: 1.8, y: 3.2, z: 0.8 } },
    ],
    biomeConfig: {
      biomeKey: 'pasture_split_rail_verge',
      elevationRange: [1.5, 19.0],
      moistureRange: [0.38, 0.72],
      temperatureRange: [0.4, 0.78],
      topTurfPalette: [0x528230, 0x70a33e, 0x785c42],
      subSoilPalette: [0x523b29, 0x3d2b1e],
      cliffStrataPalette: [0x7a5234, 0x593a22],
      weatherPreference: 'clear_summer_breeze',
      ambientMood: 'rural_harvest',
      floraTypes: ['white_pasture_clover', 'timothy_meadow_grass'],
    },
    sampleElevationFn: samplePastureFenceElevation,
    stampWonderFn: stampPastureFenceWonder,
  },
  {
    id: 'c5_bio_harvest_golden_haystack_fork',
    name: '田间秋收高捆草垛配斜插木草叉',
    nameEn: 'Autumn Harvest Golden Haystack and Leaning Pitchfork',
    lore: '秋收割麦后的金黄麦茬田间，防潮木排上高高堆起麻绳束腰的阶梯圆顶大草垛与方草捆，垛侧斜倚一柄铁齿梣木草叉。',
    defaultPolityId: 'kingdom_morningstar',
    tags: ['biome', 'surface_transition', 'haystack', 'autumn_harvest', 'instanced'],
    grid: { sx: 110, sy: 72, sz: 110, voxelSizeMeters: 0.04 },
    maxHeightM: 4.0,
    geometryMode: 'instanced_micro_voxel',
    instanced: true,
    voxelSizeMeters: 0.04,
    maxPrimitives: 120,
    declaredPrimitives: 110,
    maxVertices: 6000,
    declaredVertices: 2600,
    maxDrawCalls: 2,
    declaredDrawCalls: 1,
    sharedMaterialKeys: SHARED_RURAL_TRANSITION_MATERIAL_KEYS,
    scatter: { defaultInstanceCount: 6, segmentSpacingM: 6.4, maxBatchCount: 128 },
    colliderBoxes: [
      { suffix: 'haystack_core', min: { x: -1.5, y: 0, z: -1.3 }, max: { x: 1.1, y: 3.8, z: 1.3 } },
      { suffix: 'side_bale_and_fork', min: { x: 0.9, y: 0, z: -0.7 }, max: { x: 1.9, y: 3.2, z: 1.3 } },
    ],
    biomeConfig: {
      biomeKey: 'harvest_stubble_haystack_field',
      elevationRange: [1.5, 16.0],
      moistureRange: [0.3, 0.64],
      temperatureRange: [0.42, 0.78],
      topTurfPalette: [0xf2c14e, 0xd99e26, 0xa87e28],
      subSoilPalette: [0x4f3826, 0x3b291c],
      cliffStrataPalette: [0xb57c1c, 0x85613a],
      weatherPreference: 'clear_autumn',
      ambientMood: 'rural_harvest',
      floraTypes: ['wheat_stubble', 'field_chamomile'],
    },
    sampleElevationFn: sampleHarvestHaystackElevation,
    stampWonderFn: stampHarvestHaystackWonder,
  },
  {
    id: 'c5_bio_brook_stepping_stones_driftwood',
    name: '浅溪青石跳礅、鹅卵石滩与搁浅浮木',
    nameEn: 'Shallow Brook Bluestone Stepping Ford and Driftwood',
    lore: '林间浅溪在圆润鹅卵石滩间潺潺流淌，五块扁平青石板跳礅蜿蜒贯通两岸并激起雪白水花，东岸浅滩横卧一段日晒泛白的搁浅老浮木。',
    defaultPolityId: 'concord_emerald_bough',
    tags: ['biome', 'surface_transition', 'stepping_stones', 'brook_ford', 'instanced'],
    grid: { sx: 110, sy: 72, sz: 110, voxelSizeMeters: 0.04 },
    maxHeightM: 2.4,
    geometryMode: 'instanced_micro_voxel',
    instanced: true,
    voxelSizeMeters: 0.04,
    maxPrimitives: 120,
    declaredPrimitives: 119,
    maxVertices: 6000,
    declaredVertices: 2600,
    maxDrawCalls: 2,
    declaredDrawCalls: 1,
    sharedMaterialKeys: SHARED_RURAL_TRANSITION_MATERIAL_KEYS,
    scatter: { defaultInstanceCount: 5, segmentSpacingM: 6.0, maxBatchCount: 96 },
    colliderBoxes: [
      { suffix: 'stepping_ford_bed', min: { x: -2.4, y: 0, z: -2.4 }, max: { x: 2.4, y: 0.9, z: 2.4 } },
      { suffix: 'stranded_driftwood', min: { x: 0.5, y: 0.5, z: -2.0 }, max: { x: 2.3, y: 1.6, z: -1.0 } },
    ],
    biomeConfig: {
      biomeKey: 'brook_bluestone_stepping_ford',
      elevationRange: [0.5, 14.0],
      moistureRange: [0.68, 0.96],
      temperatureRange: [0.36, 0.72],
      topTurfPalette: [0x4b7d31, 0x8c857a, 0x3898b8],
      subSoilPalette: [0x4a5054, 0x334155],
      cliffStrataPalette: [0x64748b, 0x8f775d],
      weatherPreference: 'clear_morning_dew',
      ambientMood: 'streamside_breeze',
      floraTypes: ['brooklime_watercress', 'riverbank_moss'],
    },
    sampleElevationFn: sampleBrookSteppingElevation,
    stampWonderFn: stampBrookSteppingWonder,
  },
  {
    id: 'c5_bio_roadside_moss_cairn_wayshrine',
    name: '古驿道风化垒石玛尼堆与避雨小石龛',
    nameEn: 'Ancient Post-Road Mossy Cairn and Sheltered Wayshrine',
    lore: '山隘古驿道旁供行商祈福歇脚的青石板坪，左侧避雨石板坡顶小龛内摇曳着长明烛火，右侧五层祈福垒石堆系着暗红风化祈愿布带。',
    defaultPolityId: 'neutral_astral_monastic_order',
    tags: ['biome', 'surface_transition', 'wayshrine', 'stone_cairn', 'instanced'],
    grid: { sx: 110, sy: 72, sz: 110, voxelSizeMeters: 0.04 },
    maxHeightM: 3.6,
    geometryMode: 'instanced_micro_voxel',
    instanced: true,
    voxelSizeMeters: 0.04,
    maxPrimitives: 120,
    declaredPrimitives: 100,
    maxVertices: 6000,
    declaredVertices: 2600,
    maxDrawCalls: 2,
    declaredDrawCalls: 1,
    sharedMaterialKeys: SHARED_RURAL_TRANSITION_MATERIAL_KEYS,
    scatter: { defaultInstanceCount: 5, segmentSpacingM: 7.5, maxBatchCount: 96 },
    colliderBoxes: [
      { suffix: 'stone_wayshrine', min: { x: -1.7, y: 0, z: -1.1 }, max: { x: 0.1, y: 3.1, z: 0.5 } },
      { suffix: 'pilgrim_cairn', min: { x: 0.5, y: 0, z: -0.9 }, max: { x: 1.9, y: 3.2, z: 0.5 } },
    ],
    biomeConfig: {
      biomeKey: 'mountain_pass_cairn_wayshrine',
      elevationRange: [4.0, 34.0],
      moistureRange: [0.34, 0.72],
      temperatureRange: [0.22, 0.62],
      topTurfPalette: [0x4a782d, 0x75736c, 0x96938b],
      subSoilPalette: [0x4d3c2d, 0x3b2d21],
      cliffStrataPalette: [0x5c5b55, 0x475569],
      weatherPreference: 'highland_breeze',
      ambientMood: 'ancient_moor',
      floraTypes: ['mountain_thyme', 'slate_roof_moss'],
    },
    sampleElevationFn: sampleRoadsideWayshrineElevation,
    stampWonderFn: stampRoadsideWayshrineWonder,
  },
  {
    id: 'c5_bio_travertine_tiered_spring_seep',
    name: '钙华阶梯清泉涌池与青苔岩坎',
    nameEn: 'Travertine Tiered Spring Seep Pools and Mossy Rimstone',
    lore: '富含矿质的山泉自青苔岩坎涌出，沿乳白与浅赭色钙华边石坝逐级漫溢，汇聚成三叠碧蓝清澈的浅水汤池。',
    defaultPolityId: 'neutral_mistfen_apothecary_coven',
    tags: ['biome', 'surface_transition', 'travertine_pools', 'spring_seep', 'instanced'],
    grid: { sx: 110, sy: 72, sz: 110, voxelSizeMeters: 0.04 },
    maxHeightM: 3.6,
    geometryMode: 'instanced_micro_voxel',
    instanced: true,
    voxelSizeMeters: 0.04,
    maxPrimitives: 120,
    declaredPrimitives: 81,
    maxVertices: 6000,
    declaredVertices: 2600,
    maxDrawCalls: 2,
    declaredDrawCalls: 1,
    sharedMaterialKeys: SHARED_RURAL_TRANSITION_MATERIAL_KEYS,
    scatter: { defaultInstanceCount: 5, segmentSpacingM: 6.2, maxBatchCount: 96 },
    colliderBoxes: [
      { suffix: 'lower_travertine_basins', min: { x: -2.4, y: 0, z: -0.6 }, max: { x: 2.4, y: 1.4, z: 2.4 } },
      { suffix: 'upper_seep_headwall', min: { x: -2.0, y: 0, z: -2.4 }, max: { x: 2.0, y: 3.1, z: -0.6 } },
    ],
    biomeConfig: {
      biomeKey: 'travertine_mineral_spring_terraces',
      elevationRange: [1.5, 24.0],
      moistureRange: [0.7, 0.98],
      temperatureRange: [0.38, 0.74],
      topTurfPalette: [0xe8dfc8, 0x38b2ac, 0x4f8030],
      subSoilPalette: [0x7d7668, 0x5e584d],
      cliffStrataPalette: [0xc7b089, 0xe8dfc8],
      weatherPreference: 'fen_morning_fog',
      ambientMood: 'tranquil_waters',
      floraTypes: ['spring_maidenhair_fern', 'calcicole_cushion_moss'],
    },
    sampleElevationFn: sampleTravertineSpringElevation,
    stampWonderFn: stampTravertineSpringWonder,
  },
  {
    id: 'c5_bio_rutted_cobble_verge_milestone',
    name: '碎石镶边车辙古道肩与青苔里程石',
    nameEn: 'Rutted Cobble Trade-Road Verge and Mossy Milestone',
    lore: '商队马车常年碾压留有双道深辙的碎石古道边缘，花岗岩路缘石外侧的青草道肩上竖立着嵌有黄铜铭牌的风化灰岩里程碑。',
    defaultPolityId: 'kingdom_greyharbor_south',
    tags: ['biome', 'surface_transition', 'cobble_road_verge', 'milestone', 'instanced'],
    grid: { sx: 110, sy: 72, sz: 110, voxelSizeMeters: 0.04 },
    maxHeightM: 3.6,
    geometryMode: 'instanced_micro_voxel',
    instanced: true,
    voxelSizeMeters: 0.04,
    maxPrimitives: 120,
    declaredPrimitives: 66,
    maxVertices: 6000,
    declaredVertices: 2600,
    maxDrawCalls: 2,
    declaredDrawCalls: 1,
    sharedMaterialKeys: SHARED_RURAL_TRANSITION_MATERIAL_KEYS,
    scatter: { defaultInstanceCount: 8, segmentSpacingM: 5.4, maxBatchCount: 192 },
    colliderBoxes: [
      { suffix: 'cobble_verge_bed', min: { x: -2.4, y: 0, z: -2.0 }, max: { x: 2.4, y: 0.8, z: 2.0 } },
      { suffix: 'limestone_milestone', min: { x: -0.9, y: 0.6, z: -1.5 }, max: { x: 0.5, y: 3.1, z: -0.5 } },
    ],
    biomeConfig: {
      biomeKey: 'imperial_cobble_highway_verge',
      elevationRange: [1.0, 22.0],
      moistureRange: [0.34, 0.72],
      temperatureRange: [0.38, 0.78],
      topTurfPalette: [0x4c7d2d, 0x918c82, 0xd6cfc2],
      subSoilPalette: [0x4c3a2b, 0x3b2c20],
      cliffStrataPalette: [0x736f67, 0x5c5b57],
      weatherPreference: 'clear_summer_breeze',
      ambientMood: 'explore',
      floraTypes: ['roadside_plantain', 'milestone_crust_moss'],
    },
    sampleElevationFn: sampleCobbleMilestoneElevation,
    stampWonderFn: stampCobbleMilestoneWonder,
  },
]);
