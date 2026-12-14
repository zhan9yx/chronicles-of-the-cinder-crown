/**
 * @file src/content/packs/cultures/neutral_astral_monastic_order/astralRecipes.js
 * V2 Sculpted Micro-Voxel Recipes for all 12 assets in
 * `pack_c3_culture_astral_monastic_order` (Starfall Astral Monastic Order).
 *
 * Strictly zero random wall/roof noise, true pitched gable roofs (`sculptPitchedGableRoof`),
 * 2-voxel recessed mullioned windows (`sculptRecessedWindow`), 1-voxel thin garment drapes
 * (`sculptThinMembrane`), and tapered silver blades (`sculptTaperedBlade`).
 */

import {
  DYE_ROLE_FIXED,
  DYE_ROLE_PRIMARY,
  DYE_ROLE_SECONDARY,
  SHARED_ASTRAL_CULINARY_SINGLE_KEY,
  SHARED_ASTRAL_MATTE_KEY,
  SHARED_ASTRAL_METAL_CRYSTAL_KEY,
  createAstralVoxelCollector,
} from './astralVoxelMesher.js';

const MAT_MATTE = 0;
const MAT_METAL = 1;

const PAL = Object.freeze({
  plinthDark: 0x454a58,
  plinthMid: 0x585e6f,
  plinthQuoin: 0x73798e,
  alabasterBright: 0xe6e4dd,
  alabasterWarm: 0xdad7cd,
  alabasterShade: 0xc5c1b6,
  walnutDark: 0x4c3d34,
  walnutMid: 0x6a5547,
  walnutLight: 0x856c5b,
  slateRoofMain: 0x494f5e,
  slateRoofDark: 0x3b404d,
  slateRidge: 0x8f8878,
  orreryBrass: 0xcba44e,
  agedBronze: 0x8e6f33,
  meteorIron: 0x3e4250,
  meteorSilver: 0xaac8ea,
  meteorGlass: 0xbbe7fd,
  starGlow: 0xffe89c,
  monasticIndigo: 0x323a62,
  indigoShadow: 0x242a4a,
  vellumCream: 0xede2b8,
  cinnabarSeal: 0xb63d34,
});

function sculptSolidPitchedRoof(c, opts) {
  c.sculptPitchedGableRoof(opts);
  // Fill unexposed interior attic core so AO greedy mesher never emits hidden attic underside stairs
  const minX = Math.min(opts.x0, opts.x1);
  const maxX = Math.max(opts.x0, opts.x1);
  const minZ = Math.min(opts.z0, opts.z1);
  const maxZ = Math.max(opts.z0, opts.z1);
  const overhang = opts.overhang ?? 2;
  const span = opts.ridgeAlongZ ? (maxX - minX) : (maxZ - minZ);
  const halfSpan = Math.ceil(span / 2);
  const totalRise = Math.max(4, Math.round((halfSpan + overhang) * (opts.pitchSlope ?? 0.65)));
  for (let step = 0; step <= totalRise; step += 1) {
    const inset = Math.floor((step / Math.max(1, totalRise)) * (halfSpan + overhang));
    const y = opts.yBase + step;
    if (y >= c.dimY) break;
    if (opts.ridgeAlongZ) {
      const lx = Math.max(minX + 1, minX - overhang + inset + 2);
      const rx = Math.min(maxX - 1, maxX + overhang - inset - 2);
      if (lx <= rx && minZ + 1 <= maxZ - 1) {
        c.box(lx, y, minZ + 1, rx, y, maxZ - 1, opts.gableFillColor, opts.wallMat);
      }
    } else {
      const lz = Math.max(minZ + 1, minZ - overhang + inset + 2);
      const rz = Math.min(maxZ - 1, maxZ + overhang - inset - 2);
      if (lz <= rz && minX + 1 <= maxX - 1) {
        c.box(minX + 1, y, lz, maxX - 1, y, rz, opts.gableFillColor, opts.wallMat);
      }
    }
  }
}

function placeAstralWindow(c, { axis, sign, wallCoord, uCenter, yBottom, width, height, glassHex }) {
  c.sculptRecessedWindow({
    axis,
    sign,
    wallCoord,
    uCenter,
    yBottom,
    width,
    height,
    frameColor: c.resolveColor(PAL.walnutDark),
    glassColor: c.resolveColor(glassHex || PAL.starGlow),
    shutterColor: sign > 0 && axis === 'z' ? c.resolveColor(PAL.plinthQuoin) : null,
    frameMat: SHARED_ASTRAL_MATTE_KEY,
    glassMat: SHARED_ASTRAL_METAL_CRYSTAL_KEY,
  });
}

/**
 * 1. c3_as_bld_alabaster_zenith_observatory (building, turret_gable)
 * voxelSizeMeters = 0.11m, baseMinY = -2.5m.
 * Front portal clear width = 1.76m (16 voxels @ 0.11m, metadata doorClearWidthM: 1.76 >= 1.6m).
 */
export function buildAlabasterZenithObservatoryRecipe(ctx = {}) {
  const c = createAstralVoxelCollector(80, 112, 64, {
    voxelSizeMeters: 0.12,
    baseMinY: -2.5,
    prosperityState: ctx.prosperityState,
    variantSeed: ctx.variantSeed,
  });

  // L1: Stepped -2.5m anti-floating indigo-slate foundation skirt (iy = 0..24)
  c.addBox(6, 0, 10, 54, 14, 52, PAL.plinthDark, MAT_MATTE, 'submerged_foundation_skirt');
  c.addBox(8, 14, 12, 52, 24, 50, PAL.plinthMid, MAT_MATTE, 'dressed_plinth_course');
  c.addOctagonalSlabY(0, 14, 62, 40, 13, 13, PAL.plinthDark, MAT_MATTE, 'turret_foundation_skirt');
  c.addOctagonalSlabY(14, 24, 62, 40, 12, 12, PAL.plinthMid, MAT_MATTE, 'turret_plinth_base');

  // Stepped front stone stair apron leading to 1.76m portal (x = 20..40, z = 50..59)
  c.addBox(20, 0, 50, 40, 19, 59, PAL.plinthDark, MAT_MATTE, 'entry_stair_foundation');
  c.addBox(21, 19, 50, 39, 22, 57, PAL.plinthMid, MAT_MATTE, 'entry_stair_step1');
  c.addBox(22, 22, 50, 38, 24, 55, PAL.plinthQuoin, MAT_MATTE, 'entry_stair_landing');
  c.addBox(20, 19, 50, 22, 28, 58, PAL.alabasterShade, MAT_MATTE, 'stair_cheek_left');
  c.addBox(38, 19, 50, 40, 28, 58, PAL.alabasterShade, MAT_MATTE, 'stair_cheek_right');
  c.addBox(20, 28, 56, 22, 30, 58, PAL.orreryBrass, MAT_METAL, 'stair_brass_finial');
  c.addBox(38, 28, 56, 40, 30, 58, PAL.orreryBrass, MAT_METAL, 'stair_brass_finial');

  // L2 & L3: 2-story clean alabaster nave massing (x = 9..51, z = 13..49, iy = 24..74) — ZERO random wall noise!
  c.addBox(9, 24, 13, 51, 74, 49, PAL.alabasterBright, MAT_MATTE, 'alabaster_nave_walls');
  c.addBox(8, 24, 12, 52, 27, 50, PAL.alabasterShade, MAT_MATTE, 'water_table_molding');
  c.addBox(8, 49, 12, 52, 51, 50, PAL.plinthQuoin, MAT_MATTE, 'story_belt_course');
  c.addBox(8, 72, 12, 52, 74, 50, PAL.alabasterShade, MAT_MATTE, 'eave_cornice_band');

  // Corner & mid-bay stepped lancet buttress piers on all 4 facades
  for (const bx of [9, 49]) {
    for (const [bz, zOut] of [[48, 51], [11, 14]]) {
      c.addBox(bx, 24, bz, bx + 2, 73, zOut, PAL.alabasterShade, MAT_MATTE, 'lancet_buttress_pier');
      c.addBox(bx, 24, bz - (bz > 30 ? 0 : 1), bx + 2, 43, zOut + (bz > 30 ? 1 : 0), PAL.plinthQuoin, MAT_MATTE, 'buttress_lower_setoff');
    }
  }
  for (const bz of [22, 40]) {
    c.addBox(7, 24, bz, 10, 72, bz + 2, PAL.alabasterShade, MAT_MATTE, 'west_buttress_pier');
    c.addBox(6, 24, bz, 8, 43, bz + 2, PAL.plinthQuoin, MAT_MATTE, 'west_buttress_setoff');
  }

  // L4: 2-voxel-deep recessed mullioned glowing windows across front, back & side walls
  for (const wx of [15, 44]) {
    placeAstralWindow(c, { axis: 'z', sign: 1, wallCoord: 48, uCenter: wx, yBottom: 32, width: 3, height: 8, glassHex: PAL.meteorGlass });
    placeAstralWindow(c, { axis: 'z', sign: 1, wallCoord: 48, uCenter: wx, yBottom: 55, width: 3, height: 7, glassHex: PAL.starGlow });
  }
  placeAstralWindow(c, { axis: 'z', sign: 1, wallCoord: 48, uCenter: 30, yBottom: 57, width: 6, height: 10, glassHex: PAL.starGlow });

  for (const wx of [18, 42]) {
    placeAstralWindow(c, { axis: 'z', sign: -1, wallCoord: 13, uCenter: wx, yBottom: 32, width: 3, height: 8, glassHex: PAL.meteorGlass });
    placeAstralWindow(c, { axis: 'z', sign: -1, wallCoord: 13, uCenter: wx, yBottom: 55, width: 3, height: 7, glassHex: PAL.starGlow });
  }
  for (const wz of [25, 37]) {
    placeAstralWindow(c, { axis: 'x', sign: -1, wallCoord: 9, uCenter: wz, yBottom: 32, width: 3, height: 8, glassHex: PAL.meteorGlass });
    placeAstralWindow(c, { axis: 'x', sign: -1, wallCoord: 9, uCenter: wz, yBottom: 55, width: 3, height: 7, glassHex: PAL.starGlow });
  }

  // L5, L7, L8, L10: Front pointed-arch recessed portal alcove (x = 22..38 -> 16 voxels = 1.76m unobstructed!), porch canopy, signboard & lanterns
  c.carveBox(22, 24, 44, 38, 49, 51);
  c.addBox(22, 24, 43, 38, 49, 44, PAL.walnutDark, MAT_MATTE, 'portal_oak_double_doors');
  c.addBox(29, 32, 44, 31, 38, 45, PAL.orreryBrass, MAT_METAL, 'portal_brass_knocker');
  c.addBox(20, 24, 49, 22, 54, 53, PAL.alabasterShade, MAT_MATTE, 'portal_jamb_left');
  c.addBox(38, 24, 49, 40, 54, 53, PAL.alabasterShade, MAT_MATTE, 'portal_jamb_right');
  c.addBox(19, 49, 49, 41, 52, 54, PAL.slateRoofMain, MAT_MATTE, 'porch_canopy_eave');
  c.addBox(21, 52, 49, 39, 54, 53, PAL.slateRoofDark, MAT_MATTE, 'porch_canopy_crest');
  c.addBox(26, 47, 53, 34, 49, 54, PAL.walnutDark, MAT_MATTE, 'monastic_signboard');
  c.addBox(28, 48, 54, 32, 49, 55, PAL.orreryBrass, MAT_METAL, 'signboard_brass_emblem');
  for (const lx of [18, 41]) {
    c.addBox(lx, 46, 49, lx + 1, 47, 53, PAL.meteorIron, MAT_METAL, 'lantern_bracket');
    c.addBox(lx, 42, 52, lx + 1, 46, 54, PAL.starGlow, MAT_METAL, 'hanging_star_lantern');
  }
  c.addBox(11, 24, 51, 16, 29, 55, PAL.plinthQuoin, MAT_MATTE, 'terrace_sundial_pedestal');
  c.addBox(12, 29, 52, 15, 31, 54, PAL.orreryBrass, MAT_METAL, 'terrace_sundial_gnomon');

  // L6: True full-height pitched indigo-slate gable roof (`sculptPitchedGableRoof`)
  c.tagPart('pitched_slate_roof');
  sculptSolidPitchedRoof(c, {
    x0: 9,
    x1: 50,
    yBase: 74,
    z0: 13,
    z1: 48,
    overhang: 1,
    pitchSlope: 0.58,
    ridgeAlongZ: false,
    shinglePrimary: c.resolveColor(PAL.slateRoofMain),
    shingleSecondary: c.resolveColor(PAL.slateRoofMain),
    trimColor: c.resolveColor(PAL.walnutDark),
    gableFillColor: c.resolveColor(PAL.alabasterWarm),
    roofMat: SHARED_ASTRAL_MATTE_KEY,
    wallMat: SHARED_ASTRAL_MATTE_KEY,
    trimMat: SHARED_ASTRAL_MATTE_KEY,
  });

  // Asymmetric corner stepped octagonal zenith observatory turret (`turret_gable`, cx = 62, cz = 40)
  c.addOctagonalSlabY(24, 56, 62, 40, 11, 11, PAL.alabasterBright, MAT_MATTE, 'octagonal_zenith_turret');
  c.addOctagonalSlabY(56, 59, 62, 40, 12, 12, PAL.plinthQuoin, MAT_MATTE, 'turret_cornice_ring');
  c.addOctagonalSlabY(59, 85, 62, 40, 10, 10, PAL.alabasterWarm, MAT_MATTE, 'turret_upper_belfry');
  c.addOctagonalSlabY(85, 89, 62, 40, 12, 12, PAL.slateRoofDark, MAT_MATTE, 'zenith_observation_deck');
  c.addBox(60, 38, 50, 64, 50, 52, PAL.meteorGlass, MAT_METAL, 'turret_south_lancet');
  c.addBox(60, 65, 49, 64, 78, 51, PAL.starGlow, MAT_METAL, 'turret_upper_lancet');
  c.addBox(71, 65, 38, 73, 78, 42, PAL.meteorGlass, MAT_METAL, 'turret_east_lancet');

  // Monumental grounded brass armillary sphere (`stepped_octagonal_armillary_frame`) crowning turret deck
  c.addBox(60, 89, 38, 64, 95, 42, PAL.agedBronze, MAT_METAL, 'armillary_pedestal_column');
  c.addSteppedOctagonalArmillaryFrameXY(62, 101, 39, 41, 8, PAL.orreryBrass, MAT_METAL, 'stepped_octagonal_armillary_frame');
  c.addBox(61, 94, 39, 63, 111, 41, PAL.agedBronze, MAT_METAL, 'armillary_polar_axle');
  c.addBox(60, 99, 38, 64, 103, 42, PAL.meteorGlass, MAT_METAL, 'zenith_meteor_beacon');

  return c;
}

/**
 * 2. c3_as_bld_starfall_vellum_cloister_library (building, T_junction)
 * voxelSizeMeters = 0.11m, baseMinY = -2.5m.
 * Front portal clear width = 1.76m (16 voxels @ 0.11m, metadata doorClearWidthM: 1.76 >= 1.6m).
 */
export function buildStarfallVellumCloisterLibraryRecipe(ctx = {}) {
  const c = createAstralVoxelCollector(86, 104, 76, {
    voxelSizeMeters: 0.12,
    baseMinY: -2.5,
    prosperityState: ctx.prosperityState,
    variantSeed: ctx.variantSeed,
  });

  // L1: T-junction submerged -2.5m foundation skirt (iy = 0..24)
  c.addBox(5, 0, 36, 81, 14, 65, PAL.plinthDark, MAT_MATTE, 'transverse_foundation_skirt');
  c.addBox(7, 14, 38, 79, 24, 63, PAL.plinthMid, MAT_MATTE, 'transverse_plinth');
  c.addBox(25, 0, 5, 61, 14, 40, PAL.plinthDark, MAT_MATTE, 'rear_nave_foundation_skirt');
  c.addBox(27, 14, 7, 59, 24, 40, PAL.plinthMid, MAT_MATTE, 'rear_nave_plinth');
  c.addBox(32, 0, 63, 54, 19, 72, PAL.plinthDark, MAT_MATTE, 'cloister_porch_foundation');
  c.addBox(33, 19, 63, 53, 22, 70, PAL.plinthMid, MAT_MATTE, 'cloister_porch_step1');
  c.addBox(34, 22, 63, 52, 24, 67, PAL.plinthQuoin, MAT_MATTE, 'cloister_porch_landing');

  // L2 & L3: Transverse front cloister wing + intersecting rear scriptorium high nave (ZERO random wall noise!)
  c.addBox(8, 24, 39, 78, 69, 62, PAL.alabasterBright, MAT_MATTE, 'cloister_front_wing');
  c.addBox(28, 24, 8, 58, 76, 41, PAL.alabasterWarm, MAT_MATTE, 'scriptorium_rear_nave');
  c.addBox(7, 47, 38, 79, 49, 63, PAL.plinthQuoin, MAT_MATTE, 'front_belt_course');
  c.addBox(27, 47, 7, 59, 49, 40, PAL.plinthQuoin, MAT_MATTE, 'nave_belt_course');

  for (const bx of [8, 24, 60, 76]) {
    c.addBox(bx, 24, 61, bx + 2, 69, 64, PAL.alabasterShade, MAT_MATTE, 'cloister_arcade_pilaster');
  }
  for (const bz of [12, 28]) {
    c.addBox(26, 24, bz, 29, 75, bz + 2, PAL.alabasterShade, MAT_MATTE, 'nave_buttress_west');
    c.addBox(57, 24, bz, 60, 75, bz + 2, PAL.alabasterShade, MAT_MATTE, 'nave_buttress_east');
  }

  // L5, L7, L8, L10: Front recessed archway alcove (x = 35..51 -> 16 voxels = 1.76m unobstructed!), gabled porch hood & benches
  c.carveBox(35, 24, 57, 51, 49, 65);
  c.addBox(35, 24, 56, 51, 49, 57, PAL.walnutDark, MAT_MATTE, 'library_carved_oak_doors');
  c.addBox(32, 24, 62, 35, 55, 67, PAL.alabasterShade, MAT_MATTE, 'porch_pillar_left');
  c.addBox(51, 24, 62, 54, 55, 67, PAL.alabasterShade, MAT_MATTE, 'porch_pillar_right');
  c.addBox(31, 51, 62, 55, 54, 68, PAL.slateRoofMain, MAT_MATTE, 'porch_gable_eave');
  c.addBox(34, 54, 62, 52, 57, 67, PAL.slateRoofDark, MAT_MATTE, 'porch_gable_crest');
  c.addBox(39, 49, 67, 47, 51, 68, PAL.orreryBrass, MAT_METAL, 'library_brass_plaque');
  for (const lx of [30, 55]) {
    c.addBox(lx, 45, 62, lx + 1, 49, 66, PAL.starGlow, MAT_METAL, 'porch_lantern');
  }
  c.addBox(12, 24, 63, 20, 29, 66, PAL.walnutDark, MAT_MATTE, 'cloister_reading_bench');
  c.addBox(66, 24, 63, 73, 31, 66, PAL.plinthQuoin, MAT_MATTE, 'cloister_milestone_pedestal');

  // L4: Recessed mullioned glowing windows on all 4 facades
  for (const wx of [17, 69]) {
    placeAstralWindow(c, { axis: 'z', sign: 1, wallCoord: 61, uCenter: wx, yBottom: 32, width: 3, height: 8, glassHex: PAL.starGlow });
    placeAstralWindow(c, { axis: 'z', sign: 1, wallCoord: 61, uCenter: wx, yBottom: 53, width: 3, height: 7, glassHex: PAL.meteorGlass });
  }
  for (const wx of [15, 71]) {
    placeAstralWindow(c, { axis: 'z', sign: -1, wallCoord: 39, uCenter: wx, yBottom: 32, width: 3, height: 8, glassHex: PAL.meteorGlass });
  }
  for (const wz of [15, 26]) {
    placeAstralWindow(c, { axis: 'x', sign: -1, wallCoord: 28, uCenter: wz, yBottom: 33, width: 3, height: 8, glassHex: PAL.starGlow });
    placeAstralWindow(c, { axis: 'x', sign: -1, wallCoord: 28, uCenter: wz, yBottom: 54, width: 3, height: 7, glassHex: PAL.meteorGlass });
    placeAstralWindow(c, { axis: 'x', sign: 1, wallCoord: 57, uCenter: wz, yBottom: 33, width: 3, height: 8, glassHex: PAL.starGlow });
    placeAstralWindow(c, { axis: 'x', sign: 1, wallCoord: 57, uCenter: wz, yBottom: 54, width: 3, height: 7, glassHex: PAL.meteorGlass });
  }

  // Rear scriptorium north gable octagonal brass rose-window (`stepped_octagonal_armillary_frame`)
  c.addSteppedOctagonalArmillaryFrameXY(43, 60, 7, 9, 6, PAL.orreryBrass, MAT_METAL, 'stepped_octagonal_armillary_frame');
  c.addBox(39, 56, 8, 47, 64, 9, PAL.meteorGlass, MAT_METAL, 'scriptorium_rose_pane');

  // L6: Intersecting full-height pitched indigo-slate gable roofs (`sculptPitchedGableRoof`)
  sculptSolidPitchedRoof(c, {
    x0: 8,
    x1: 77,
    yBase: 69,
    z0: 39,
    z1: 61,
    overhang: 1,
    pitchSlope: 0.58,
    ridgeAlongZ: false,
    shinglePrimary: c.resolveColor(PAL.slateRoofMain),
    shingleSecondary: c.resolveColor(PAL.slateRoofMain),
    trimColor: c.resolveColor(PAL.walnutDark),
    gableFillColor: c.resolveColor(PAL.alabasterBright),
    roofMat: SHARED_ASTRAL_MATTE_KEY,
    wallMat: SHARED_ASTRAL_MATTE_KEY,
    trimMat: SHARED_ASTRAL_MATTE_KEY,
  });
  sculptSolidPitchedRoof(c, {
    x0: 28,
    x1: 57,
    yBase: 76,
    z0: 8,
    z1: 48,
    overhang: 1,
    pitchSlope: 0.58,
    ridgeAlongZ: true,
    shinglePrimary: c.resolveColor(PAL.slateRoofMain),
    shingleSecondary: c.resolveColor(PAL.slateRoofMain),
    trimColor: c.resolveColor(PAL.walnutDark),
    gableFillColor: c.resolveColor(PAL.alabasterWarm),
    roofMat: SHARED_ASTRAL_MATTE_KEY,
    wallMat: SHARED_ASTRAL_MATTE_KEY,
    trimMat: SHARED_ASTRAL_MATTE_KEY,
  });

  // Central crossing brass star-dial flèche lantern spire
  c.addOctagonalSlabY(75, 92, 43, 47, 4, 4, PAL.orreryBrass, MAT_METAL, 'crossing_star_lantern');
  c.addBox(41, 92, 45, 45, 96, 49, PAL.meteorGlass, MAT_METAL, 'lantern_prism_core');
  c.addBox(42, 96, 46, 44, 100, 48, PAL.starGlow, MAT_METAL, 'lantern_prism_finial');

  return c;
}

/**
 * 3. c3_as_furn_armillary_astrologer_lectern (furnishing, workbench_anvil, 2x1, voxelSizeMeters = 0.036m)
 */
export function buildArmillaryAstrologerLecternRecipe(ctx = {}) {
  const c = createAstralVoxelCollector(40, 44, 20, {
    voxelSizeMeters: 0.036,
    baseMinY: 0,
    prosperityState: ctx.prosperityState,
    variantSeed: ctx.variantSeed,
  });

  c.addBox(2, 0, 3, 9, 3, 17, PAL.plinthMid, MAT_MATTE, 'lectern_foot_left');
  c.addBox(31, 0, 3, 38, 3, 17, PAL.plinthMid, MAT_MATTE, 'lectern_foot_right');
  c.addBox(3, 3, 5, 8, 24, 15, PAL.walnutDark, MAT_MATTE, 'lectern_pillar_left');
  c.addBox(32, 3, 5, 37, 24, 15, PAL.walnutDark, MAT_MATTE, 'lectern_pillar_right');
  c.addBox(8, 5, 8, 32, 8, 12, PAL.walnutMid, MAT_MATTE, 'lower_stretcher_beam');
  for (let s = 0; s < 4; s += 1) {
    c.addBox(8 + s * 2, 8 + s * 3, 9, 10 + s * 2, 11 + s * 3, 11, PAL.walnutMid, MAT_MATTE, 'diagonal_knee_brace');
    c.addBox(30 - s * 2, 8 + s * 3, 9, 32 - s * 2, 11 + s * 3, 11, PAL.walnutMid, MAT_MATTE, 'diagonal_knee_brace');
  }

  c.addBox(8, 13, 13, 32, 23, 15, PAL.alabasterShade, MAT_MATTE, 'alabaster_front_panel');
  c.addBox(17, 16, 15, 23, 21, 16, PAL.orreryBrass, MAT_METAL, 'constellation_inlay');
  c.addBox(9, 18, 4, 20, 23, 13, PAL.walnutMid, MAT_MATTE, 'instrument_drawer_left');
  c.addBox(21, 18, 4, 31, 23, 13, PAL.walnutMid, MAT_MATTE, 'instrument_drawer_right');
  c.addBox(14, 20, 2, 16, 21, 4, PAL.orreryBrass, MAT_METAL, 'drawer_brass_pull');
  c.addBox(25, 20, 2, 27, 21, 4, PAL.orreryBrass, MAT_METAL, 'drawer_brass_pull');

  c.addBox(1, 24, 2, 39, 27, 18, PAL.walnutMid, MAT_MATTE, 'lectern_tabletop');
  c.addBox(2, 27, 16, 25, 28, 18, PAL.orreryBrass, MAT_METAL, 'book_stop_lip');
  c.addBox(3, 27, 5, 24, 29, 16, PAL.walnutDark, MAT_MATTE, 'reading_slope_tier1');
  c.addBox(3, 29, 5, 24, 31, 11, PAL.walnutDark, MAT_MATTE, 'reading_slope_tier2');
  c.addBox(5, 29, 7, 13, 32, 15, PAL.vellumCream, MAT_MATTE, 'star_chart_vellum_left');
  c.addBox(14, 29, 7, 22, 32, 15, PAL.vellumCream, MAT_MATTE, 'star_chart_vellum_right');
  c.addBox(13, 27, 15, 14, 31, 19, PAL.cinnabarSeal, MAT_MATTE, 'codex_silk_ribbon');
  c.addBox(7, 32, 8, 20, 33, 10, PAL.orreryBrass, MAT_METAL, 'brass_parallel_rule');
  c.addBox(3, 27, 3, 6, 30, 6, PAL.meteorGlass, MAT_METAL, 'crystal_inkwell');

  c.addOctagonalSlabY(27, 29, 32, 10, 4, 4, PAL.agedBronze, MAT_METAL, 'armillary_mount_foot');
  c.addBox(31, 29, 9, 33, 43, 11, PAL.agedBronze, MAT_METAL, 'armillary_central_spindle');
  c.addSteppedOctagonalArmillaryFrameXY(32, 36, 9, 11, 5, PAL.orreryBrass, MAT_METAL, 'stepped_octagonal_armillary_frame');
  c.addSteppedOctagonalArmillaryFrameXZ(32, 10, 35, 37, 5, PAL.orreryBrass, MAT_METAL, 'stepped_octagonal_armillary_frame');
  c.addBox(30, 34, 8, 34, 38, 12, PAL.meteorGlass, MAT_METAL, 'meteor_star_core');

  return c;
}

/**
 * 4. c3_as_furn_celestial_scroll_pigeonhole_rack (furnishing, display_shelf, 2x1, voxelSizeMeters = 0.034m)
 */
export function buildCelestialScrollPigeonholeRackRecipe(ctx = {}) {
  const c = createAstralVoxelCollector(40, 58, 20, {
    voxelSizeMeters: 0.034,
    baseMinY: 0,
    prosperityState: ctx.prosperityState,
    variantSeed: ctx.variantSeed,
  });

  c.addBox(2, 0, 3, 9, 3, 17, PAL.plinthMid, MAT_MATTE, 'cabinet_foot_left');
  c.addBox(31, 0, 3, 38, 3, 17, PAL.plinthMid, MAT_MATTE, 'cabinet_foot_right');
  c.addBox(3, 2, 4, 37, 4, 16, PAL.plinthQuoin, MAT_MATTE, 'cabinet_plinth_apron');
  c.addBox(2, 4, 3, 38, 18, 16, PAL.walnutDark, MAT_MATTE, 'base_cabinet_body');
  c.addBox(5, 6, 16, 18, 16, 17, PAL.walnutMid, MAT_MATTE, 'cabinet_door_left');
  c.addBox(22, 6, 16, 35, 16, 17, PAL.walnutMid, MAT_MATTE, 'cabinet_door_right');
  c.addBox(17, 9, 17, 23, 13, 18, PAL.orreryBrass, MAT_METAL, 'astrolabe_door_clasp');

  c.addBox(2, 18, 3, 38, 50, 5, PAL.walnutDark, MAT_MATTE, 'rack_backboard');
  c.addBox(2, 18, 5, 5, 50, 16, PAL.walnutDark, MAT_MATTE, 'rack_outer_stile_left');
  c.addBox(35, 18, 5, 38, 50, 16, PAL.walnutDark, MAT_MATTE, 'rack_outer_stile_right');
  c.addBox(14, 18, 5, 16, 50, 15, PAL.walnutMid, MAT_MATTE, 'pigeonhole_divider_v1');
  c.addBox(24, 18, 5, 26, 50, 15, PAL.walnutMid, MAT_MATTE, 'pigeonhole_divider_v2');
  c.addBox(5, 28, 5, 35, 30, 16, PAL.walnutMid, MAT_MATTE, 'pigeonhole_shelf_h1');
  c.addBox(5, 39, 5, 35, 41, 16, PAL.walnutMid, MAT_MATTE, 'pigeonhole_shelf_h2');
  c.addBox(1, 49, 2, 39, 52, 18, PAL.walnutDark, MAT_MATTE, 'rack_cornice_ledge');

  const cols = [6, 17, 27];
  const rows = [19, 31, 42];
  for (let r = 0; r < rows.length; r += 1) {
    for (let col = 0; col < cols.length; col += 1) {
      const sx = cols[col];
      const sy = rows[r];
      c.addBox(sx, sy, 6, sx + 3, sy + 3, 16, PAL.vellumCream, MAT_MATTE, 'vellum_star_scroll');
      c.addBox(sx + 4, sy + 1, 6, sx + 7, sy + 4, 15, PAL.alabasterWarm, MAT_MATTE, 'vellum_star_scroll_pair');
      c.addBox(sx + 1, sy + 1, 16, sx + 2, sy + 2, 18, PAL.orreryBrass, MAT_METAL, 'scroll_brass_cap');
      if ((r + col) % 2 === 0) {
        c.addBox(sx + 5, sy, 15, sx + 6, sy + 2, 17, PAL.cinnabarSeal, MAT_MATTE, 'scroll_seal_tag');
      }
    }
  }

  c.addBox(7, 52, 4, 33, 55, 14, PAL.alabasterBright, MAT_MATTE, 'pediment_step1');
  c.addSteppedOctagonalArmillaryFrameXY(20, 55, 13, 15, 3, PAL.orreryBrass, MAT_METAL, 'stepped_octagonal_armillary_frame');
  c.addBox(18, 54, 14, 22, 58, 16, PAL.meteorGlass, MAT_METAL, 'pediment_meteor_prism');

  return c;
}

/**
 * 5. c3_as_garment_indigo_constellation_vestment (garment, upper_outfit, voxelSizeMeters = 0.025m)
 * Planar-per-flute 1-voxel-thin pleated cassock skirt via `sculptThinMembrane` + dual-channel dyeing.
 */
export function buildIndigoConstellationVestmentRecipe(ctx = {}) {
  const c = createAstralVoxelCollector(24, 28, 14, {
    voxelSizeMeters: 0.026,
    baseMinY: 0,
    prosperityState: ctx.prosperityState,
    variantSeed: ctx.variantSeed,
    primaryDyeHex: ctx.primaryDyeHex,
    secondaryDyeHex: ctx.secondaryDyeHex,
  });

  const priMain = c.resolveColor(PAL.monasticIndigo, DYE_ROLE_PRIMARY, 1.0);
  const priFold = c.resolveColor(PAL.monasticIndigo, DYE_ROLE_PRIMARY, 0.85);
  const secTrim = c.resolveColor(PAL.vellumCream, DYE_ROLE_SECONDARY, 1.0);

  // 1-voxel-thin vertical box-pleat cassock skirt membranes (y = 0..12) via sculptThinMembrane
  c.tagPart('vestment_pleated_skirt');
  const panels = [
    { x0: 7, x1: 10, zBack: 3, zFront: 10, col: priMain },
    { x0: 10, x1: 14, zBack: 4, zFront: 9, col: priFold },
    { x0: 14, x1: 17, zBack: 3, zFront: 10, col: priMain },
  ];
  for (const p of panels) {
    c.sculptThinMembrane(
      { x: p.x0, y: 2, z: p.zBack },
      { x: p.x1, y: 2, z: p.zBack },
      { x: p.x1, y: 12, z: p.zBack },
      { color: p.col, edgeColor: p.col, matKey: SHARED_ASTRAL_MATTE_KEY, thickness: 1, steps: 12 }
    );
    c.sculptThinMembrane(
      { x: p.x0, y: 2, z: p.zBack },
      { x: p.x1, y: 12, z: p.zBack },
      { x: p.x0, y: 12, z: p.zBack },
      { color: p.col, edgeColor: p.col, matKey: SHARED_ASTRAL_MATTE_KEY, thickness: 1, steps: 12 }
    );
    c.sculptThinMembrane(
      { x: p.x0, y: 2, z: p.zFront },
      { x: p.x1, y: 2, z: p.zFront },
      { x: p.x1, y: 12, z: p.zFront },
      { color: p.col, edgeColor: p.col, matKey: SHARED_ASTRAL_MATTE_KEY, thickness: 1, steps: 12 }
    );
    c.sculptThinMembrane(
      { x: p.x0, y: 2, z: p.zFront },
      { x: p.x1, y: 12, z: p.zFront },
      { x: p.x0, y: 12, z: p.zFront },
      { color: p.col, edgeColor: p.col, matKey: SHARED_ASTRAL_MATTE_KEY, thickness: 1, steps: 12 }
    );
    c.box(p.x0, 0, p.zBack, p.x1, 1, p.zBack, secTrim, SHARED_ASTRAL_MATTE_KEY);
    c.box(p.x0, 0, p.zFront, p.x1, 1, p.zFront, secTrim, SHARED_ASTRAL_MATTE_KEY);
  }
  c.box(7, 0, 3, 7, 1, 10, secTrim, SHARED_ASTRAL_MATTE_KEY);
  c.box(17, 0, 3, 17, 1, 10, secTrim, SHARED_ASTRAL_MATTE_KEY);
  c.box(7, 2, 4, 17, 12, 9, priFold, SHARED_ASTRAL_MATTE_KEY);

  // Upper torso shell (y = 12..25), high collar & 1-voxel draped monastic bell sleeves
  c.addOctagonalSlabY(12, 25, 12, 7, 5, 3, PAL.monasticIndigo, MAT_MATTE, 'vestment_torso_shell', DYE_ROLE_PRIMARY, 1.0);
  c.addOctagonalSlabY(25, 27, 12, 7, 4, 3, PAL.alabasterBright, MAT_MATTE, 'monastic_high_collar', DYE_ROLE_SECONDARY, 1.04);
  c.carveBox(10, 25, 6, 14, 28, 8);

  for (const [sx0, sx1] of [[2, 7], [17, 22]]) {
    c.addBox(sx0, 13, 4, sx1, 24, 9, PAL.monasticIndigo, MAT_MATTE, 'monastic_bell_sleeve', DYE_ROLE_PRIMARY, 0.94);
    c.addBox(sx0, 11, 4, sx1, 13, 9, PAL.vellumCream, MAT_MATTE, 'bell_sleeve_cuff', DYE_ROLE_SECONDARY, 1.0);
  }

  // Twin front ceremonial star-stoles (DYE_ROLE_SECONDARY)
  c.addBox(9, 2, 10, 10, 25, 11, PAL.vellumCream, MAT_MATTE, 'ceremonial_star_stole', DYE_ROLE_SECONDARY, 1.0);
  c.addBox(14, 2, 10, 15, 25, 11, PAL.vellumCream, MAT_MATTE, 'ceremonial_star_stole', DYE_ROLE_SECONDARY, 1.0);

  // Fixed gilded-brass octagonal astrolabe pectoral brooch, girdle & constellation studs (DYE_ROLE_FIXED)
  c.addSteppedOctagonalArmillaryFrameXY(12, 20, 10, 12, 2, PAL.orreryBrass, MAT_METAL, 'stepped_octagonal_armillary_frame', DYE_ROLE_FIXED);
  c.addBox(11, 19, 11, 13, 21, 13, PAL.meteorGlass, MAT_METAL, 'pectoral_meteor_gem', DYE_ROLE_FIXED);
  c.addBox(7, 12, 10, 17, 14, 11, PAL.orreryBrass, MAT_METAL, 'astrolabe_sash_girdle', DYE_ROLE_FIXED);
  c.addBox(9, 6, 11, 10, 7, 12, PAL.starGlow, MAT_METAL, 'constellation_stud', DYE_ROLE_FIXED);
  c.addBox(14, 8, 11, 15, 9, 12, PAL.starGlow, MAT_METAL, 'constellation_stud', DYE_ROLE_FIXED);

  return c;
}

/**
 * 6. c3_as_garment_prism_astrolabe_visor (garment, face_accessory, voxelSizeMeters = 0.020m)
 */
export function buildPrismAstrolabeVisorRecipe(ctx = {}) {
  const c = createAstralVoxelCollector(22, 14, 20, {
    voxelSizeMeters: 0.020,
    baseMinY: 0,
    prosperityState: ctx.prosperityState,
    variantSeed: ctx.variantSeed,
    primaryDyeHex: ctx.primaryDyeHex,
    secondaryDyeHex: ctx.secondaryDyeHex,
  });

  c.addBox(2, 2, 3, 4, 6, 15, PAL.monasticIndigo, MAT_MATTE, 'visor_temple_arm_left', DYE_ROLE_PRIMARY, 1.0);
  c.addBox(18, 2, 3, 20, 6, 15, PAL.monasticIndigo, MAT_MATTE, 'visor_temple_arm_right', DYE_ROLE_PRIMARY, 1.0);
  c.addBox(4, 7, 13, 18, 9, 15, PAL.monasticIndigo, MAT_MATTE, 'visor_brow_cushion', DYE_ROLE_PRIMARY, 0.92);
  c.addBox(10, 1, 14, 12, 6, 16, PAL.monasticIndigo, MAT_MATTE, 'nose_bridge_pad', DYE_ROLE_PRIMARY, 0.96);

  c.addBox(3, 2, 2, 19, 5, 4, PAL.vellumCream, MAT_MATTE, 'rear_silk_strap', DYE_ROLE_SECONDARY, 1.0);
  c.addBox(8, 0, 1, 10, 3, 3, PAL.vellumCream, MAT_MATTE, 'silk_tie_tail_left', DYE_ROLE_SECONDARY, 0.94);
  c.addBox(12, 0, 1, 14, 3, 3, PAL.vellumCream, MAT_MATTE, 'silk_tie_tail_right', DYE_ROLE_SECONDARY, 0.94);

  c.addSteppedOctagonalArmillaryFrameXY(7, 5, 14, 17, 3, PAL.orreryBrass, MAT_METAL, 'stepped_octagonal_armillary_frame', DYE_ROLE_FIXED);
  c.addSteppedOctagonalArmillaryFrameXY(15, 5, 14, 17, 3, PAL.orreryBrass, MAT_METAL, 'stepped_octagonal_armillary_frame', DYE_ROLE_FIXED);
  c.addBox(9, 5, 15, 13, 7, 17, PAL.orreryBrass, MAT_METAL, 'vernier_bridge_bar', DYE_ROLE_FIXED);

  c.addBox(5, 3, 15, 9, 7, 18, PAL.meteorGlass, MAT_METAL, 'meteor_crystal_prism_lens', DYE_ROLE_FIXED);
  c.addBox(13, 3, 15, 17, 7, 18, PAL.meteorGlass, MAT_METAL, 'meteor_crystal_prism_lens', DYE_ROLE_FIXED);
  c.set(7, 5, 18, c.resolveColor(PAL.starGlow, DYE_ROLE_FIXED, 1.0), SHARED_ASTRAL_METAL_CRYSTAL_KEY);
  c.set(15, 5, 18, c.resolveColor(PAL.starGlow, DYE_ROLE_FIXED, 1.0), SHARED_ASTRAL_METAL_CRYSTAL_KEY);

  c.addBox(16, 8, 14, 21, 12, 16, PAL.orreryBrass, MAT_METAL, 'zenith_vernier_quadrant', DYE_ROLE_FIXED);
  c.addBox(18, 10, 15, 20, 13, 17, PAL.starGlow, MAT_METAL, 'quadrant_star_reticle', DYE_ROLE_FIXED);
  c.addBox(1, 4, 14, 4, 7, 16, PAL.agedBronze, MAT_METAL, 'left_hinge_vernier_knob', DYE_ROLE_FIXED);

  return c;
}

/**
 * 7. c3_as_wep_meteoric_silver_quarterstaff (weapon_tool, voxelSizeMeters = 0.018m -> 1.71m tall)
 * Uses `sculptTaperedBlade` for the zenith meteoric-silver spear finial above the armillary head!
 */
export function buildMeteoricSilverQuarterstaffRecipe(ctx = {}) {
  const c = createAstralVoxelCollector(16, 95, 16, {
    voxelSizeMeters: 0.018,
    baseMinY: 0,
    prosperityState: ctx.prosperityState,
    variantSeed: ctx.variantSeed,
  });

  c.addBox(7, 0, 7, 9, 4, 9, PAL.meteorIron, MAT_METAL, 'staff_butt_spike');
  c.addBox(6, 4, 6, 10, 8, 10, PAL.meteorSilver, MAT_METAL, 'ferrule_degree_collar');

  c.addBox(7, 8, 7, 9, 69, 9, PAL.walnutDark, MAT_MATTE, 'ashwood_staff_shaft');
  for (const ry of [17, 42, 62]) {
    c.addBox(6, ry, 6, 10, ry + 2, 10, PAL.meteorSilver, MAT_METAL, 'silver_scale_inlay');
  }
  c.addBox(6, 24, 6, 10, 35, 10, PAL.monasticIndigo, MAT_MATTE, 'lower_handgrip_wrap');
  c.addBox(6, 48, 6, 10, 58, 10, PAL.monasticIndigo, MAT_MATTE, 'upper_handgrip_wrap');
  c.addBox(6, 69, 6, 10, 72, 10, PAL.orreryBrass, MAT_METAL, 'armillary_head_socket');

  c.addSteppedOctagonalArmillaryFrameXY(8, 78, 7, 9, 5, PAL.meteorSilver, MAT_METAL, 'stepped_octagonal_armillary_frame');
  c.addBox(7, 72, 7, 9, 84, 9, PAL.agedBronze, MAT_METAL, 'crown_meridian_spindle');
  c.addBox(6, 76, 6, 10, 80, 10, PAL.meteorGlass, MAT_METAL, 'suspended_meteor_star');

  c.tagPart('zenith_tapered_blade');
  c.sculptTaperedBlade({
    cx: 8,
    cz: 8,
    yStart: 84,
    yTip: 94,
    baseHalfW: 3,
    edgeColor: c.resolveColor(PAL.meteorGlass),
    coreColor: c.resolveColor(PAL.meteorSilver),
    fullerColor: c.resolveColor(PAL.orreryBrass),
    matKey: SHARED_ASTRAL_METAL_CRYSTAL_KEY,
  });

  return c;
}

/**
 * 8. c3_as_inst_crystal_chime_celesta_box (weapon_tool / instrument, voxelSizeMeters = 0.018m)
 */
export function buildCrystalChimeCelestaBoxRecipe(ctx = {}) {
  const c = createAstralVoxelCollector(28, 22, 20, {
    voxelSizeMeters: 0.018,
    baseMinY: 0,
    prosperityState: ctx.prosperityState,
    variantSeed: ctx.variantSeed,
  });

  for (const [fx, fz] of [[3, 3], [22, 3], [3, 14], [22, 14]]) {
    c.addBox(fx, 0, fz, fx + 3, 2, fz + 3, PAL.orreryBrass, MAT_METAL, 'celesta_brass_foot');
  }
  c.addBox(3, 2, 3, 25, 10, 17, PAL.walnutDark, MAT_MATTE, 'resonance_soundbox');
  c.carveBox(5, 4, 5, 23, 10, 15);
  c.addBox(6, 4, 17, 22, 8, 18, PAL.alabasterBright, MAT_MATTE, 'front_star_frieze');
  c.addSteppedOctagonalArmillaryFrameXY(14, 6, 17, 19, 2, PAL.orreryBrass, MAT_METAL, 'soundbox_astrolabe_medallion');

  c.addBox(1, 5, 8, 3, 8, 12, PAL.orreryBrass, MAT_METAL, 'strap_mount_left');
  c.addBox(25, 5, 8, 27, 9, 12, PAL.orreryBrass, MAT_METAL, 'harmonic_crank_hub');
  c.addBox(26, 8, 11, 28, 10, 13, PAL.walnutLight, MAT_MATTE, 'crank_handle_grip');

  c.addBox(5, 9, 6, 23, 10, 14, PAL.agedBronze, MAT_METAL, 'brass_resonator_bed');
  for (let b = 0; b < 7; b += 1) {
    const bx = 6 + b * 2;
    const barLen = 9 - Math.floor(b * 0.6);
    const col = b % 2 === 0 ? PAL.meteorGlass : PAL.starGlow;
    c.addBox(bx, 10, 6, bx + 1, 11, 6 + barLen, col, MAT_METAL, 'meteor_crystal_chime_bar');
  }
  c.addBox(19, 10, 13, 23, 11, 15, PAL.meteorSilver, MAT_METAL, 'silver_mallet_pair');

  for (let step = 0; step < 6; step += 1) {
    const ly0 = 10 + step * 2;
    const lz = 3 - Math.floor(step * 0.35);
    c.addBox(3, ly0, Math.max(1, lz), 25, Math.min(22, ly0 + 2), Math.max(1, lz) + 2, PAL.walnutMid, MAT_MATTE, 'open_soundbox_lid');
    if (step >= 1 && step <= 4) {
      c.addBox(6, ly0, Math.max(1, lz) + 2, 22, Math.min(21, ly0 + 2), Math.max(1, lz) + 3, PAL.vellumCream, MAT_MATTE, 'lid_musical_star_score');
    }
  }
  c.addBox(23, 10, 4, 24, 17, 6, PAL.orreryBrass, MAT_METAL, 'brass_lid_stay');

  return c;
}

/**
 * 9. c3_as_dish_starlight_lotus_seed_porridge (dish_tableware, singleBatch = true, 1 DrawCall, voxelSizeMeters = 0.017m)
 */
export function buildStarlightLotusSeedPorridgeRecipe(ctx = {}) {
  const c = createAstralVoxelCollector(22, 14, 22, {
    voxelSizeMeters: 0.017,
    baseMinY: 0,
    singleBatch: true,
    prosperityState: ctx.prosperityState,
    variantSeed: ctx.variantSeed,
  });

  const qingbaiGlaze = 0xdbeee8;
  const qingbaiShade = 0xa9c7be;
  const rockSugarBroth = 0xf5ecd5;
  const lotusSeed = 0xfaf6eb;
  const osmanthusGold = 0xf0b840;
  const gojiRed = 0xc9382e;

  c.addOctagonalSlabY(0, 1, 10, 11, 8, 8, PAL.walnutDark, 0, 'sandalwood_coaster');
  c.addOctagonalSlabY(1, 3, 10, 11, 4, 4, qingbaiShade, 0, 'porcelain_bowl_foot');
  c.addOctagonalSlabY(3, 6, 10, 11, 6, 6, qingbaiGlaze, 0, 'porcelain_bowl_lower');
  c.addOctagonalSlabY(6, 10, 10, 11, 7, 7, qingbaiGlaze, 0, 'octagonal_porcelain_bowl');
  c.addOctagonalSlabY(8, 9, 10, 11, 7, 7, qingbaiShade, 0, 'bowl_celadon_band');

  c.addOctagonalSlabY(7, 10, 10, 11, 6, 6, rockSugarBroth, 0, 'tremella_rock_sugar_broth');
  for (const [lx, lz] of [[7, 9], [11, 9], [8, 12], [12, 12], [10, 11]]) {
    c.addBox(lx, 10, lz, lx + 2, 11, lz + 2, lotusSeed, 0, 'plump_lotus_seed');
  }
  c.addBox(8, 10, 11, 10, 12, 12, gojiRed, 0, 'sweet_wolfberry');
  c.addBox(11, 10, 10, 12, 12, 11, gojiRed, 0, 'sweet_wolfberry');
  c.addBox(9, 10, 8, 11, 11, 9, osmanthusGold, 0, 'golden_osmanthus_blossoms');
  c.addBox(7, 10, 12, 8, 11, 14, osmanthusGold, 0, 'golden_osmanthus_blossoms');

  // Stepped Qingbai porcelain ladle resting from bowl lip + small side saucer
  c.addBox(13, 9, 12, 16, 11, 14, qingbaiGlaze, 0, 'porcelain_spoon_bowl');
  c.addBox(16, 11, 13, 20, 13, 15, qingbaiShade, 0, 'porcelain_spoon_stem');
  c.addOctagonalSlabY(1, 3, 17, 7, 2, 2, qingbaiShade, 0, 'side_saucer');
  c.addBox(16, 3, 6, 18, 4, 8, osmanthusGold, 0, 'candied_ginger');

  return c;
}

/**
 * 10. c3_as_dish_highland_frost_tea_astrolabe_set (dish_tableware, singleBatch = true, 1 DrawCall, voxelSizeMeters = 0.017m)
 */
export function buildHighlandFrostTeaAstrolabeSetRecipe(ctx = {}) {
  const c = createAstralVoxelCollector(24, 20, 20, {
    voxelSizeMeters: 0.017,
    baseMinY: 0,
    singleBatch: true,
    prosperityState: ctx.prosperityState,
    variantSeed: ctx.variantSeed,
  });

  const whitePorcelain = 0xf2f0eb;
  const starBlueInlay = 0x52688f;
  const jadeTeaLiquor = 0x7ec49b;
  const charcoalEmber = 0xeb7828;

  c.addOctagonalSlabY(0, 1, 12, 10, 10, 8, PAL.orreryBrass, 0, 'astrolabe_brass_tea_tray');
  c.addOctagonalSlabY(1, 6, 9, 10, 4, 4, PAL.agedBronze, 0, 'brass_tea_warmer_stove');
  c.carveBox(8, 2, 5, 10, 5, 15);
  c.addBox(8, 2, 9, 10, 4, 11, charcoalEmber, 0, 'warmer_charcoal_ember');

  c.addOctagonalSlabY(6, 15, 9, 10, 5, 5, whitePorcelain, 0, 'octagonal_star_teapot');
  c.addOctagonalSlabY(9, 12, 9, 10, 5, 5, starBlueInlay, 0, 'teapot_constellation_band');
  c.addOctagonalSlabY(15, 17, 9, 10, 3, 3, whitePorcelain, 0, 'teapot_lid');
  c.addBox(8, 17, 9, 10, 19, 11, PAL.orreryBrass, 0, 'teapot_brass_finial');
  // Stepped porcelain spout & arched ear handle
  c.addBox(14, 9, 9, 16, 12, 11, whitePorcelain, 0, 'teapot_spout_low');
  c.addBox(15, 12, 9, 17, 15, 11, starBlueInlay, 0, 'teapot_spout_tip');
  c.addBox(2, 8, 9, 4, 14, 11, whitePorcelain, 0, 'teapot_ear_handle');
  c.carveBox(3, 9, 9, 4, 13, 11);

  for (const czCup of [6, 13]) {
    c.addBox(17, 1, czCup, 21, 5, czCup + 4, whitePorcelain, 0, 'porcelain_teacup');
    c.addBox(18, 4, czCup + 1, 20, 6, czCup + 3, jadeTeaLiquor, 0, 'highland_frost_tea_liquor');
  }

  return c;
}

/**
 * 11. c3_as_relic_meteor_glass_chronicle_prism (relic, SS rank, voxelSizeMeters = 0.020m)
 */
export function buildMeteorGlassChroniclePrismRecipe(ctx = {}) {
  const c = createAstralVoxelCollector(24, 42, 24, {
    voxelSizeMeters: 0.020,
    baseMinY: 0,
    prosperityState: ctx.prosperityState,
    variantSeed: ctx.variantSeed,
  });

  c.addOctagonalSlabY(0, 3, 12, 12, 9, 9, PAL.plinthDark, MAT_MATTE, 'reliquary_base_step1');
  c.addOctagonalSlabY(3, 6, 12, 12, 7, 7, PAL.alabasterBright, MAT_MATTE, 'reliquary_base_step2');
  c.addOctagonalSlabY(6, 9, 12, 12, 5, 5, PAL.orreryBrass, MAT_METAL, 'reliquary_brass_collar');

  for (const [cxClaw, czClaw] of [[5, 12], [19, 12], [12, 5], [12, 19]]) {
    c.addBox(cxClaw - 1, 8, czClaw - 1, cxClaw + 1, 18, czClaw + 1, PAL.orreryBrass, MAT_METAL, 'astrolabe_cradle_claw');
  }
  c.addSteppedOctagonalArmillaryFrameXY(12, 22, 11, 13, 8, PAL.orreryBrass, MAT_METAL, 'stepped_octagonal_armillary_frame');

  c.addOctagonalSlabY(9, 31, 12, 12, 4, 4, PAL.meteorGlass, MAT_METAL, 'meteor_glass_obelisk_body');
  c.addBox(11, 13, 11, 13, 29, 13, PAL.starGlow, MAT_METAL, 'epoch_prophecy_star_core');
  c.sculptTaperedBlade({
    cx: 12,
    cz: 12,
    yStart: 31,
    yTip: 41,
    baseHalfW: 3,
    edgeColor: c.resolveColor(PAL.starGlow),
    coreColor: c.resolveColor(PAL.meteorGlass),
    fullerColor: c.resolveColor(PAL.meteorSilver),
    matKey: SHARED_ASTRAL_METAL_CRYSTAL_KEY,
  });

  return c;
}

/**
 * 12. c3_as_weather_zenith_meteor_mana_curtain (weather_curtain, voxelSizeMeters = 0.032m <= 0.035m, <= 32 prims, <= 1600v)
 */
export function buildZenithMeteorManaCurtainRecipe(ctx = {}) {
  const c = createAstralVoxelCollector(34, 48, 34, {
    voxelSizeMeters: 0.032,
    baseMinY: 0,
    prosperityState: ctx.prosperityState,
    variantSeed: ctx.variantSeed,
  });

  // Clean grounded orthogonal astral frost-leyline cross connecting all 5 meteor-mana stream anchors
  c.addBox(5, 0, 16, 29, 2, 18, PAL.monasticIndigo, MAT_MATTE, 'zenith_frost_leyline_x');
  c.addBox(16, 0, 5, 18, 2, 29, PAL.monasticIndigo, MAT_MATTE, 'zenith_frost_leyline_z');

  const ribbonSpecs = [
    { x: 6, z: 16, h: 40, dx: 2, col: PAL.meteorGlass, slot: MAT_METAL },
    { x: 26, z: 16, h: 44, dx: -2, col: PAL.starGlow, slot: MAT_METAL },
    { x: 16, z: 6, h: 46, dx: 2, col: PAL.meteorGlass, slot: MAT_METAL },
    { x: 16, z: 26, h: 38, dx: -2, col: PAL.meteorSilver, slot: MAT_METAL },
    { x: 16, z: 16, h: 34, dx: 2, col: PAL.starGlow, slot: MAT_METAL },
  ];

  for (let i = 0; i < ribbonSpecs.length; i += 1) {
    const r = ribbonSpecs[i];
    c.addBox(r.x - 1, 0, r.z - 1, r.x + 2, 4, r.z + 2, PAL.meteorSilver, MAT_MATTE, 'zenith_frost_anchor');
    const mid = Math.floor(r.h * 0.52);
    const s1 = r.dx > 0 ? 1 : -1;
    c.addBox(r.x, 3, r.z, r.x + 2, mid + 1, r.z + 1, r.col, r.slot, 'meteor_mana_streak_low');
    c.addBox(r.x + s1, mid, r.z, r.x + s1 + 2, r.h, r.z + 1, PAL.starGlow, MAT_METAL, 'meteor_mana_tail');
  }

  return c;
}

export const ASTRAL_RECIPE_MAP = Object.freeze({
  c3_as_bld_alabaster_zenith_observatory: buildAlabasterZenithObservatoryRecipe,
  c3_as_bld_starfall_vellum_cloister_library: buildStarfallVellumCloisterLibraryRecipe,
  c3_as_furn_armillary_astrologer_lectern: buildArmillaryAstrologerLecternRecipe,
  c3_as_furn_celestial_scroll_pigeonhole_rack: buildCelestialScrollPigeonholeRackRecipe,
  c3_as_garment_indigo_constellation_vestment: buildIndigoConstellationVestmentRecipe,
  c3_as_garment_prism_astrolabe_visor: buildPrismAstrolabeVisorRecipe,
  c3_as_wep_meteoric_silver_quarterstaff: buildMeteoricSilverQuarterstaffRecipe,
  c3_as_inst_crystal_chime_celesta_box: buildCrystalChimeCelestaBoxRecipe,
  c3_as_dish_starlight_lotus_seed_porridge: buildStarlightLotusSeedPorridgeRecipe,
  c3_as_dish_highland_frost_tea_astrolabe_set: buildHighlandFrostTeaAstrolabeSetRecipe,
  c3_as_relic_meteor_glass_chronicle_prism: buildMeteorGlassChroniclePrismRecipe,
  c3_as_weather_zenith_meteor_mana_curtain: buildZenithMeteorManaCurtainRecipe,
});
