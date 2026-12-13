/**
 * @file src/content/packs/cultures/neutral_astral_monastic_order/astralRecipes.js
 * Bespoke stepped micro-voxel sculptural recipes for all 12 assets in
 * pack_c3_culture_astral_monastic_order (Starfall Astral Monastic Order).
 *
 * Theme palette:
 * - Starlight alabaster limestone (`0xe5e3dc`, `0xcbc8be`) & indigo-slate plinth (`0x595e6e`)
 * - Deep indigo-grey folded slate roofs (`0x4b505e`, `0x3f434f`)
 * - Stepped octagonal brass armillary frames (`0xc9a34e`, `stepped_octagonal_armillary_frame`)
 * - Meteoric silver (`0xa8c6e8`), translucent meteor-crystal cyan (`0xbae6fd`), starlight gold (`0xffe89e`)
 * - Illuminated vellum (`0xebe0b5`) & dark scriptorium walnut (`0x4f4037`)
 */

import {
  DYE_ROLE_FIXED,
  DYE_ROLE_PRIMARY,
  DYE_ROLE_SECONDARY,
  createAstralVoxelCollector,
} from './astralVoxelMesher.js';

const MAT_MATTE = 0;
const MAT_METAL = 1;

const PAL = Object.freeze({
  plinthDark: 0x474b59,
  plinthMid: 0x595e6e,
  plinthQuoin: 0x757b8f,
  alabasterBright: 0xe5e3dc,
  alabasterShade: 0xcbc8be,
  walnutDark: 0x4f4037,
  walnutMid: 0x695447,
  slateRoofMain: 0x4b505e,
  slateRoofDark: 0x3f434f,
  slateRidge: 0x948c7a,
  orreryBrass: 0xc9a34e,
  agedBronze: 0x8f7034,
  meteorIron: 0x404452,
  meteorSilver: 0xa8c6e8,
  meteorGlass: 0xbae6fd,
  starGlow: 0xffe89e,
  monasticIndigo: 0x343b63,
  vellumCream: 0xebe0b5,
});

/**
 * 1. c3_as_bld_alabaster_zenith_observatory (building, turret_gable)
 * voxelSizeMeters = 0.25m, baseMinY = -2.5m (iy = 0 -> -2.5m, iy = 10 -> 0.0m, iy = 11 -> +0.25m).
 * Front pointed-stepped portal clear width = 1.50m (6 voxels), clear height = 2.75m (11 voxels).
 * 100% 6-BFS connected to iy = 0 (0 floating voxels).
 */
export function buildAlabasterZenithObservatoryRecipe() {
  const c = createAstralVoxelCollector(40, 52, 32, {
    voxelSizeMeters: 0.25,
    baseMinY: -2.5,
  });

  // Stepped submerged foundation skirt (-2.5m to +0.25m => iy = 0..11)
  c.addBox(3, 0, 5, 27, 6, 27, PAL.plinthDark, MAT_MATTE, 'submerged_foundation_skirt');
  c.addBox(4, 6, 6, 26, 11, 26, PAL.plinthMid, MAT_MATTE, 'dressed_plinth_course');
  c.addOctagonalSlabY(0, 6, 30, 21, 7, 7, PAL.plinthDark, MAT_MATTE, 'turret_foundation_skirt');
  c.addOctagonalSlabY(6, 11, 30, 21, 6, 6, PAL.plinthMid, MAT_MATTE, 'turret_plinth_base');
  // Grounded front entrance steps (+Z side, z = 26..30)
  c.addBox(11, 0, 26, 19, 9, 30, PAL.plinthDark, MAT_MATTE, 'entry_stair_foundation');
  c.addBox(11, 9, 26, 19, 11, 29, PAL.plinthQuoin, MAT_MATTE, 'entry_stair_landing');

  // Main alabaster sanctuary nave shell (iy = 11..34 => +0.25m..+6.0m, 2 stories)
  c.addBox(4, 11, 6, 26, 34, 26, PAL.alabasterBright, MAT_MATTE, 'alabaster_nave_walls');
  c.carveBox(6, 11, 8, 24, 23, 24);
  c.addBox(5, 23, 7, 25, 24, 25, PAL.walnutDark, MAT_MATTE, 'second_story_floor_deck');
  c.carveBox(6, 24, 8, 24, 33, 24);

  // Exterior alabaster lancet buttress piers & indigo stringcourses
  c.addBox(4, 11, 25, 6, 34, 27, PAL.alabasterShade, MAT_MATTE, 'lancet_buttress_pier');
  c.addBox(24, 11, 25, 26, 34, 27, PAL.alabasterShade, MAT_MATTE, 'lancet_buttress_pier');
  c.addBox(4, 11, 5, 6, 34, 7, PAL.alabasterShade, MAT_MATTE, 'lancet_buttress_pier');
  c.addBox(3, 23, 5, 27, 24, 27, PAL.plinthQuoin, MAT_MATTE, 'story_belt_course');

  // Carve front pointed-stepped portal (+Z: x = 12..18 => 1.50m clear width, iy = 11..22 => 2.75m clear height)
  c.carveBox(12, 11, 24, 18, 22, 27);
  c.addBox(11, 22, 26, 19, 24, 27, PAL.alabasterShade, MAT_MATTE, 'pointed_arch_lintel');
  c.addBox(13, 24, 26, 17, 26, 27, PAL.orreryBrass, MAT_METAL, 'arch_brass_keystone');

  // Meteor-glass lancet windows along front & north walls
  c.addBox(7, 15, 25, 9, 21, 26, PAL.meteorGlass, MAT_METAL, 'meteor_glass_lancet');
  c.addBox(21, 15, 25, 23, 21, 26, PAL.meteorGlass, MAT_METAL, 'meteor_glass_lancet');
  c.addBox(13, 26, 25, 17, 32, 26, PAL.starGlow, MAT_METAL, 'upper_rose_lancet');
  c.addBox(12, 15, 6, 18, 29, 7, PAL.meteorGlass, MAT_METAL, 'north_meridian_window');

  // Deep indigo-grey folded mansard slate roof over main hall (iy = 34..41)
  c.addBox(3, 34, 5, 27, 36, 27, PAL.slateRoofMain, MAT_MATTE, 'folded_slate_eave');
  c.addBox(5, 36, 7, 25, 38, 25, PAL.slateRoofMain, MAT_MATTE, 'folded_slate_lower_pitch');
  c.addBox(7, 38, 9, 23, 40, 23, PAL.slateRoofDark, MAT_MATTE, 'folded_slate_upper_fold');
  c.addBox(9, 40, 14, 21, 41, 18, PAL.orreryBrass, MAT_METAL, 'astral_ridge_crest');

  // Asymmetric corner stepped octagonal zenith turret (`turret_gable`, cx = 30, cz = 21, iy = 11..42)
  c.addOctagonalSlabY(11, 26, 30, 21, 6, 6, PAL.alabasterBright, MAT_MATTE, 'octagonal_zenith_turret');
  c.addOctagonalSlabY(26, 27, 30, 21, 6, 6, PAL.plinthQuoin, MAT_MATTE, 'turret_cornice_ring');
  c.addOctagonalSlabY(27, 39, 30, 21, 5, 5, PAL.alabasterShade, MAT_MATTE, 'turret_upper_belfry');
  c.addOctagonalSlabY(39, 41, 30, 21, 6, 6, PAL.slateRoofDark, MAT_MATTE, 'zenith_observation_deck');

  // Monumental grounded brass armillary frame (`stepped_octagonal_armillary_frame`) crowning turret deck
  c.addBox(29, 41, 20, 31, 44, 22, PAL.orreryBrass, MAT_METAL, 'armillary_pedestal_column');
  c.addSteppedOctagonalArmillaryFrameXY(30, 47, 20, 22, 4, PAL.orreryBrass, MAT_METAL, 'stepped_octagonal_armillary_frame');
  // Central polar axle connecting bottom of ring to glowing meteor-crystal zenith core (zero floating!)
  c.addBox(29, 44, 20, 31, 51, 22, PAL.agedBronze, MAT_METAL, 'armillary_polar_axle');
  c.addBox(29, 46, 19, 31, 48, 23, PAL.meteorGlass, MAT_METAL, 'zenith_meteor_beacon');

  return c;
}

/**
 * 2. c3_as_bld_starfall_vellum_cloister_library (building, T_junction)
 * voxelSizeMeters = 0.25m, baseMinY = -2.5m (iy = 0 -> -2.5m, iy = 10 -> 0.0m, iy = 11 -> +0.25m).
 * T-junction layout: street-facing transverse cloister wing + tall intersecting rear scriptorium nave.
 * Front portal clear width = 1.50m (6 voxels), clear height = 2.75m (11 voxels). 0 floating voxels.
 */
export function buildStarfallVellumCloisterLibraryRecipe() {
  const c = createAstralVoxelCollector(44, 46, 38, {
    voxelSizeMeters: 0.25,
    baseMinY: -2.5,
  });

  // T-junction submerged foundation skirt (-2.5m to +0.25m => iy = 0..11)
  c.addBox(3, 0, 18, 41, 6, 33, PAL.plinthDark, MAT_MATTE, 'transverse_foundation_skirt');
  c.addBox(4, 6, 19, 40, 11, 32, PAL.plinthMid, MAT_MATTE, 'transverse_plinth');
  c.addBox(13, 0, 3, 31, 6, 20, PAL.plinthDark, MAT_MATTE, 'rear_nave_foundation_skirt');
  c.addBox(14, 6, 4, 30, 11, 20, PAL.plinthMid, MAT_MATTE, 'rear_nave_plinth');
  c.addBox(18, 0, 32, 26, 11, 36, PAL.plinthQuoin, MAT_MATTE, 'cloister_porch_steps');

  // Transverse front cloister hall (iy = 11..32 => 2 stories)
  c.addBox(4, 11, 19, 40, 32, 32, PAL.alabasterBright, MAT_MATTE, 'cloister_front_wing');
  c.carveBox(6, 11, 21, 38, 22, 30);
  c.addBox(5, 22, 20, 39, 23, 31, PAL.walnutDark, MAT_MATTE, 'cloister_upper_floor');
  c.carveBox(6, 23, 21, 38, 31, 30);

  // Intersecting rear scriptorium high nave (iy = 11..35)
  c.addBox(14, 11, 4, 30, 35, 21, PAL.alabasterShade, MAT_MATTE, 'scriptorium_rear_nave');
  c.carveBox(16, 11, 6, 28, 22, 21);
  c.addBox(15, 22, 5, 29, 23, 21, PAL.walnutDark, MAT_MATTE, 'scriptorium_gallery_deck');
  c.carveBox(16, 23, 6, 28, 34, 21);

  // Carve front pointed-stepped archway (+Z: x = 19..25 => 1.50m clear width, iy = 11..22 => 2.75m clear height)
  c.carveBox(19, 11, 30, 25, 22, 33);
  c.addBox(17, 11, 32, 19, 27, 34, PAL.alabasterShade, MAT_MATTE, 'porch_pilaster_left');
  c.addBox(25, 11, 32, 27, 27, 34, PAL.alabasterShade, MAT_MATTE, 'porch_pilaster_right');
  c.addBox(17, 24, 32, 27, 27, 34, PAL.slateRoofMain, MAT_MATTE, 'porch_gable_hood');

  // Cloister arcade windows & rear scriptorium octagonal star-window
  c.addBox(8, 14, 31, 13, 20, 32, PAL.starGlow, MAT_METAL, 'cloister_vellum_window');
  c.addBox(31, 14, 31, 36, 20, 32, PAL.starGlow, MAT_METAL, 'cloister_vellum_window');
  c.addBox(8, 25, 31, 13, 29, 32, PAL.meteorGlass, MAT_METAL, 'clerestory_window');
  c.addBox(31, 25, 31, 36, 29, 32, PAL.meteorGlass, MAT_METAL, 'clerestory_window');
  c.addSteppedOctagonalArmillaryFrameXY(22, 28, 4, 6, 3, PAL.orreryBrass, MAT_METAL, 'stepped_octagonal_armillary_frame');
  c.addBox(20, 26, 4, 24, 30, 5, PAL.meteorGlass, MAT_METAL, 'scriptorium_rose_pane');

  // Intersecting folded indigo-slate roofs (transverse wing iy = 32..38, rear nave iy = 35..41)
  c.addBox(3, 32, 18, 41, 34, 33, PAL.slateRoofMain, MAT_MATTE, 'transverse_folded_eave');
  c.addBox(5, 34, 20, 39, 36, 31, PAL.slateRoofMain, MAT_MATTE, 'transverse_folded_slope');
  c.addBox(7, 36, 22, 37, 38, 29, PAL.slateRoofDark, MAT_MATTE, 'transverse_roof_ridge');

  c.addBox(13, 35, 3, 31, 37, 23, PAL.slateRoofMain, MAT_MATTE, 'nave_folded_eave');
  c.addBox(15, 37, 5, 29, 39, 24, PAL.slateRoofDark, MAT_MATTE, 'nave_folded_slope');
  c.addBox(18, 39, 7, 26, 41, 26, PAL.slateRoofDark, MAT_MATTE, 'nave_high_ridge');

  // Central crossing brass star-dial lantern spire (iy = 41..45)
  c.addBox(20, 41, 21, 24, 44, 25, PAL.orreryBrass, MAT_METAL, 'crossing_star_lantern');
  c.addBox(21, 44, 22, 23, 46, 24, PAL.meteorGlass, MAT_METAL, 'lantern_prism_finial');

  return c;
}

/**
 * 3. c3_as_furn_armillary_astrologer_lectern (furnishing, workbench_anvil, 2x1, 24x27x12 @ 0.06m)
 */
export function buildArmillaryAstrologerLecternRecipe() {
  const c = createAstralVoxelCollector(24, 27, 12, {
    voxelSizeMeters: 0.06,
    baseMinY: 0,
  });

  // Grounded alabaster & walnut stepped plinth feet (y = 0..3)
  c.addBox(1, 0, 2, 23, 2, 10, PAL.plinthMid, MAT_MATTE, 'lectern_stone_plinth');
  c.addBox(2, 2, 3, 22, 3, 9, PAL.walnutDark, MAT_MATTE, 'lectern_timber_sill');

  // Twin fluted walnut pedestals, star-inlaid front modesty panel & rear drawer
  c.addBox(2, 3, 3, 5, 15, 9, PAL.walnutDark, MAT_MATTE, 'lectern_pillar_left');
  c.addBox(19, 3, 3, 22, 15, 9, PAL.walnutDark, MAT_MATTE, 'lectern_pillar_right');
  c.addBox(5, 3, 8, 19, 14, 9, PAL.alabasterShade, MAT_MATTE, 'alabaster_front_panel');
  c.addBox(10, 7, 9, 14, 11, 10, PAL.orreryBrass, MAT_METAL, 'constellation_inlay');
  c.addBox(6, 11, 2, 18, 14, 8, PAL.walnutMid, MAT_MATTE, 'instrument_drawer');
  c.addBox(11, 12, 1, 13, 13, 2, PAL.orreryBrass, MAT_METAL, 'drawer_brass_pull');

  // Stepped sloped walnut reading desk + open illuminated vellum star-codex
  c.addBox(0, 14, 1, 24, 16, 11, PAL.walnutMid, MAT_MATTE, 'lectern_tabletop');
  c.addBox(1, 16, 2, 15, 17, 9, PAL.walnutDark, MAT_MATTE, 'reading_slope_tier');
  c.addBox(3, 17, 3, 13, 18, 8, PAL.vellumCream, MAT_MATTE, 'star_chart_vellum');
  c.addBox(7, 17, 3, 8, 19, 8, PAL.orreryBrass, MAT_METAL, 'brass_parallel_rule');

  // Right-side mounted brass stepped_octagonal_armillary_frame & meteor-crystal star core
  c.addBox(17, 16, 5, 21, 18, 7, PAL.agedBronze, MAT_METAL, 'armillary_mount_foot');
  c.addBox(18, 18, 5, 20, 26, 7, PAL.agedBronze, MAT_METAL, 'armillary_central_spindle');
  c.addSteppedOctagonalArmillaryFrameXY(19, 22, 5, 7, 3, PAL.orreryBrass, MAT_METAL, 'stepped_octagonal_armillary_frame');
  c.addBox(18, 21, 4, 20, 23, 8, PAL.meteorGlass, MAT_METAL, 'meteor_star_core');

  return c;
}

/**
 * 4. c3_as_furn_celestial_scroll_pigeonhole_rack (furnishing, display_shelf, 2x1, 24x33x12 @ 0.06m)
 */
export function buildCelestialScrollPigeonholeRackRecipe() {
  const c = createAstralVoxelCollector(24, 33, 12, {
    voxelSizeMeters: 0.06,
    baseMinY: 0,
  });

  // Grounded alabaster plinth & walnut lower scroll-press cabinet (y = 0..10)
  c.addBox(1, 0, 2, 23, 2, 10, PAL.plinthMid, MAT_MATTE, 'cabinet_stone_plinth');
  c.addBox(1, 2, 2, 23, 10, 10, PAL.walnutDark, MAT_MATTE, 'base_cabinet_body');
  c.addBox(3, 3, 10, 11, 9, 11, PAL.walnutMid, MAT_MATTE, 'cabinet_door_left');
  c.addBox(13, 3, 10, 21, 9, 11, PAL.walnutMid, MAT_MATTE, 'cabinet_door_right');
  c.addBox(10, 5, 11, 14, 7, 12, PAL.orreryBrass, MAT_METAL, 'astrolabe_door_clasp');

  // 3x3 Nine-Palace (Jiugong) pigeonhole scroll rack carcass (y = 10..28)
  c.addBox(1, 10, 2, 23, 28, 4, PAL.walnutDark, MAT_MATTE, 'rack_backboard');
  c.addBox(1, 10, 4, 3, 28, 10, PAL.walnutDark, MAT_MATTE, 'rack_outer_stile');
  c.addBox(21, 10, 4, 23, 28, 10, PAL.walnutDark, MAT_MATTE, 'rack_outer_stile');
  c.addBox(8, 10, 4, 9, 28, 10, PAL.walnutMid, MAT_MATTE, 'pigeonhole_divider_v');
  c.addBox(15, 10, 4, 16, 28, 10, PAL.walnutMid, MAT_MATTE, 'pigeonhole_divider_v');
  c.addBox(3, 15, 4, 21, 16, 10, PAL.walnutMid, MAT_MATTE, 'pigeonhole_shelf_h');
  c.addBox(3, 21, 4, 21, 22, 10, PAL.walnutMid, MAT_MATTE, 'pigeonhole_shelf_h');
  c.addBox(1, 27, 2, 23, 29, 11, PAL.walnutDark, MAT_MATTE, 'rack_cornice_ledge');

  // Rolled vellum celestial scrolls with brass end-caps inside cubbies
  const cols = [4, 10, 17];
  const rows = [11, 17, 23];
  for (let r = 0; r < rows.length; r += 1) {
    for (let col = 0; col < cols.length; col += 1) {
      const sx = cols[col];
      const sy = rows[r];
      c.addBox(sx, sy, 4, sx + 3, sy + 2, 10, PAL.vellumCream, MAT_MATTE, 'vellum_star_scroll');
      c.addBox(sx + 1, sy, 10, sx + 2, sy + 2, 11, PAL.orreryBrass, MAT_METAL, 'scroll_brass_cap');
    }
  }

  // Stepped alabaster & brass astronomical pediment crest (y = 29..33)
  c.addBox(4, 29, 3, 20, 31, 8, PAL.alabasterBright, MAT_MATTE, 'pediment_step1');
  c.addBox(8, 31, 4, 16, 33, 7, PAL.orreryBrass, MAT_METAL, 'pediment_star_crest');
  c.addBox(11, 31, 7, 13, 33, 9, PAL.meteorGlass, MAT_METAL, 'pediment_meteor_prism');

  return c;
}

/**
 * 5. c3_as_garment_indigo_constellation_vestment (garment, upper_outfit, shellLayer 2)
 * Hollow wearable robe grounded at y = 0 with dual-channel dyeing + fixed brass star-track studs.
 */
export function buildIndigoConstellationVestmentRecipe() {
  const c = createAstralVoxelCollector(22, 26, 14, {
    voxelSizeMeters: 0.03,
    baseMinY: 0,
  });

  // Grounded pleated deep-indigo cassock skirt & torso shell (DYE_ROLE_PRIMARY)
  c.addOctagonalSlabY(0, 12, 11, 7, 7, 5, PAL.monasticIndigo, MAT_MATTE, 'vestment_pleated_skirt', DYE_ROLE_PRIMARY, 0.92);
  c.addOctagonalSlabY(12, 23, 11, 7, 6, 4, PAL.monasticIndigo, MAT_MATTE, 'vestment_torso_shell', DYE_ROLE_PRIMARY, 1.0);
  // Wide monastic bell sleeves connected to upper shoulders
  c.addBox(1, 13, 4, 6, 22, 10, PAL.monasticIndigo, MAT_MATTE, 'monastic_bell_sleeve', DYE_ROLE_PRIMARY, 0.96);
  c.addBox(16, 13, 4, 21, 22, 10, PAL.monasticIndigo, MAT_MATTE, 'monastic_bell_sleeve', DYE_ROLE_PRIMARY, 0.96);

  // Alabaster-cream ceremonial astronomical stole, collar & sleeve cuffs (DYE_ROLE_SECONDARY)
  c.addOctagonalSlabY(23, 25, 11, 7, 5, 4, PAL.alabasterBright, MAT_MATTE, 'monastic_high_collar', DYE_ROLE_SECONDARY, 1.0);
  c.addBox(8, 2, 11, 10, 23, 12, PAL.vellumCream, MAT_MATTE, 'ceremonial_star_stole', DYE_ROLE_SECONDARY, 1.0);
  c.addBox(12, 2, 11, 14, 23, 12, PAL.vellumCream, MAT_MATTE, 'ceremonial_star_stole', DYE_ROLE_SECONDARY, 1.0);
  c.addBox(1, 12, 4, 6, 14, 10, PAL.vellumCream, MAT_MATTE, 'bell_sleeve_cuff', DYE_ROLE_SECONDARY, 1.0);
  c.addBox(16, 12, 4, 21, 14, 10, PAL.vellumCream, MAT_MATTE, 'bell_sleeve_cuff', DYE_ROLE_SECONDARY, 1.0);

  // Carve hollow interior body channel so garment forms a true anti-clipping wearable shell
  c.carveBox(7, 0, 5, 15, 26, 9);

  // Fixed gilded-brass octagonal astrolabe pectoral clasp & constellation track studs (DYE_ROLE_FIXED)
  c.addBox(9, 18, 11, 13, 22, 13, PAL.orreryBrass, MAT_METAL, 'stepped_octagonal_armillary_frame', DYE_ROLE_FIXED);
  c.addBox(10, 19, 12, 12, 21, 14, PAL.meteorGlass, MAT_METAL, 'pectoral_meteor_gem', DYE_ROLE_FIXED);
  c.addBox(6, 11, 11, 16, 13, 12, PAL.orreryBrass, MAT_METAL, 'astrolabe_sash_girdle', DYE_ROLE_FIXED);
  c.addBox(8, 7, 12, 10, 8, 13, PAL.starGlow, MAT_METAL, 'constellation_stud', DYE_ROLE_FIXED);
  c.addBox(12, 5, 12, 14, 6, 13, PAL.starGlow, MAT_METAL, 'constellation_stud', DYE_ROLE_FIXED);

  return c;
}

/**
 * 6. c3_as_garment_prism_astrolabe_visor (garment, face_accessory, shellLayer 3)
 * Wearable meteor-crystal prism astrolabe visor grounded at y = 0 with dual-channel dyeing.
 */
export function buildPrismAstrolabeVisorRecipe() {
  const c = createAstralVoxelCollector(18, 10, 16, {
    voxelSizeMeters: 0.02,
    baseMinY: 0,
  });

  // Grounded dark-indigo velvet temple arms & nose bridge pad (DYE_ROLE_PRIMARY)
  c.addBox(2, 0, 2, 4, 4, 13, PAL.monasticIndigo, MAT_MATTE, 'visor_temple_arm_left', DYE_ROLE_PRIMARY, 1.0);
  c.addBox(14, 0, 2, 16, 4, 13, PAL.monasticIndigo, MAT_MATTE, 'visor_temple_arm_right', DYE_ROLE_PRIMARY, 1.0);
  c.addBox(8, 0, 12, 10, 5, 14, PAL.monasticIndigo, MAT_MATTE, 'nose_bridge_pad', DYE_ROLE_PRIMARY, 0.95);

  // Gold-silk rear occiput tie strap & side tassels (DYE_ROLE_SECONDARY)
  c.addBox(3, 0, 1, 15, 3, 3, PAL.vellumCream, MAT_MATTE, 'rear_silk_strap', DYE_ROLE_SECONDARY, 1.0);

  // Fixed stepped octagonal brass vernier lens frames & cyan meteor-crystal prism eyepieces
  c.addBox(3, 1, 12, 8, 7, 14, PAL.orreryBrass, MAT_METAL, 'stepped_octagonal_armillary_frame', DYE_ROLE_FIXED);
  c.addBox(10, 1, 12, 15, 7, 14, PAL.orreryBrass, MAT_METAL, 'stepped_octagonal_armillary_frame', DYE_ROLE_FIXED);
  c.addBox(8, 4, 13, 10, 6, 15, PAL.orreryBrass, MAT_METAL, 'vernier_bridge_bar', DYE_ROLE_FIXED);

  c.addBox(4, 2, 13, 7, 6, 15, PAL.meteorGlass, MAT_METAL, 'meteor_crystal_prism_lens', DYE_ROLE_FIXED);
  c.addBox(11, 2, 13, 14, 6, 15, PAL.meteorGlass, MAT_METAL, 'meteor_crystal_prism_lens', DYE_ROLE_FIXED);

  // Swing-out upper zenith altitude quadrant sight on right eyepiece
  c.addBox(13, 6, 12, 17, 9, 14, PAL.orreryBrass, MAT_METAL, 'zenith_vernier_quadrant', DYE_ROLE_FIXED);
  c.addBox(15, 7, 13, 16, 8, 15, PAL.starGlow, MAT_METAL, 'quadrant_star_reticle', DYE_ROLE_FIXED);

  return c;
}

/**
 * 7. c3_as_wep_meteoric_silver_quarterstaff (weapon_tool, 12x68x12 @ 0.025m => 1.70m tall)
 */
export function buildMeteoricSilverQuarterstaffRecipe() {
  const c = createAstralVoxelCollector(12, 68, 12, {
    voxelSizeMeters: 0.025,
    baseMinY: 0,
  });

  // Grounded meteoric-iron octagonal butt spike ferrule (y = 0..6)
  c.addBox(5, 0, 5, 7, 3, 7, PAL.meteorIron, MAT_METAL, 'staff_butt_ferrule');
  c.addBox(4, 3, 4, 8, 6, 8, PAL.meteorSilver, MAT_METAL, 'ferrule_degree_collar');

  // Starfall dark ashwood shaft (y = 6..54) inlaid with silver vernier graduation rings
  c.addBox(5, 6, 5, 7, 54, 7, PAL.walnutDark, MAT_MATTE, 'ashwood_staff_shaft');
  c.addBox(4, 14, 4, 8, 16, 8, PAL.meteorSilver, MAT_METAL, 'silver_scale_inlay');
  c.addBox(4, 34, 4, 8, 36, 8, PAL.meteorSilver, MAT_METAL, 'silver_scale_inlay');
  c.addBox(4, 46, 4, 8, 48, 8, PAL.orreryBrass, MAT_METAL, 'brass_declination_ring');

  // Twin indigo-leather handgrip wraps matching primary (grip.R) & secondary (grip.L) sockets
  c.addBox(4, 20, 4, 8, 28, 8, PAL.monasticIndigo, MAT_MATTE, 'lower_handgrip_wrap');
  c.addBox(4, 38, 4, 8, 45, 8, PAL.monasticIndigo, MAT_MATTE, 'upper_handgrip_wrap');

  // Upper crown: stepped_octagonal_armillary_frame silver-brass cage + meteor-glass star core (y = 54..68)
  c.addBox(4, 54, 4, 8, 57, 8, PAL.orreryBrass, MAT_METAL, 'armillary_head_socket');
  c.addSteppedOctagonalArmillaryFrameXY(6, 61, 5, 7, 4, PAL.meteorSilver, MAT_METAL, 'stepped_octagonal_armillary_frame');
  c.addBox(5, 57, 5, 7, 68, 7, PAL.orreryBrass, MAT_METAL, 'crown_meridian_spindle');
  c.addBox(5, 60, 4, 7, 63, 8, PAL.meteorGlass, MAT_METAL, 'suspended_meteor_star');

  return c;
}

/**
 * 8. c3_as_inst_crystal_chime_celesta_box (weapon_tool / instrument, 20x14x14 @ 0.025m)
 */
export function buildCrystalChimeCelestaBoxRecipe() {
  const c = createAstralVoxelCollector(20, 14, 14, {
    voxelSizeMeters: 0.025,
    baseMinY: 0,
  });

  // 4 grounded brass corner feet & alabaster-inlaid walnut resonance chest (y = 0..7)
  c.addBox(2, 0, 2, 4, 1, 4, PAL.orreryBrass, MAT_METAL, 'celesta_brass_foot');
  c.addBox(16, 0, 2, 18, 1, 4, PAL.orreryBrass, MAT_METAL, 'celesta_brass_foot');
  c.addBox(2, 0, 10, 4, 1, 12, PAL.orreryBrass, MAT_METAL, 'celesta_brass_foot');
  c.addBox(16, 0, 10, 18, 1, 12, PAL.orreryBrass, MAT_METAL, 'celesta_brass_foot');

  c.addBox(2, 1, 2, 18, 7, 12, PAL.walnutDark, MAT_MATTE, 'resonance_soundbox');
  c.addBox(4, 2, 12, 16, 6, 13, PAL.alabasterBright, MAT_MATTE, 'front_star_frieze');
  c.addBox(9, 3, 13, 11, 5, 14, PAL.orreryBrass, MAT_METAL, 'soundbox_astrolabe_medallion');

  // Side brass strap rings & right-hand tuning/chime crank wheel
  c.addBox(1, 3, 6, 2, 6, 8, PAL.orreryBrass, MAT_METAL, 'strap_mount_left');
  c.addBox(18, 3, 6, 20, 6, 8, PAL.orreryBrass, MAT_METAL, 'harmonic_crank_hub');

  // 6 graduated meteor-crystal chime bars resting over brass resonator bed (y = 7..9)
  c.addBox(3, 7, 4, 17, 8, 10, PAL.agedBronze, MAT_METAL, 'brass_resonator_bed');
  c.addBox(4, 8, 4, 5, 9, 11, PAL.meteorGlass, MAT_METAL, 'meteor_crystal_chime_bar');
  c.addBox(6, 8, 4, 7, 9, 10, PAL.starGlow, MAT_METAL, 'meteor_crystal_chime_bar');
  c.addBox(8, 8, 4, 9, 9, 10, PAL.meteorGlass, MAT_METAL, 'meteor_crystal_chime_bar');
  c.addBox(10, 8, 4, 11, 9, 9, PAL.starGlow, MAT_METAL, 'meteor_crystal_chime_bar');
  c.addBox(12, 8, 4, 13, 9, 9, PAL.meteorGlass, MAT_METAL, 'meteor_crystal_chime_bar');
  c.addBox(14, 8, 4, 16, 9, 8, PAL.meteorSilver, MAT_METAL, 'silver_mallet_pair');

  // Hinged open walnut & star-chart inner lid at rear (-Z, y = 7..14)
  c.addBox(2, 7, 2, 18, 14, 3, PAL.walnutMid, MAT_MATTE, 'open_soundbox_lid');
  c.addBox(4, 8, 3, 16, 13, 4, PAL.vellumCream, MAT_MATTE, 'lid_musical_star_score');

  return c;
}

/**
 * 9. c3_as_dish_starlight_lotus_seed_porridge (dish_tableware, singleBatch = true, drawCalls = 1)
 */
export function buildStarlightLotusSeedPorridgeRecipe() {
  const c = createAstralVoxelCollector(16, 10, 16, {
    voxelSizeMeters: 0.025,
    baseMinY: 0,
    singleBatch: true,
  });

  const qingbaiGlaze = 0xdbeee8;
  const qingbaiFoot = 0xa9c7be;
  const rockSugarBroth = 0xf5ecd5;
  const lotusSeed = 0xfaf6eb;
  const osmanthusGold = 0xf0b840;
  const gojiRed = 0xc9382e;

  // Lower tableware: grounded walnut coaster + stepped octagonal qingbai porcelain alms bowl + spoon
  c.addOctagonalSlabY(0, 1, 8, 8, 6, 6, PAL.walnutDark, 0, 'sandalwood_coaster');
  c.addOctagonalSlabY(1, 3, 8, 8, 4, 4, qingbaiFoot, 0, 'porcelain_bowl_foot');
  c.addOctagonalSlabY(3, 7, 8, 8, 6, 6, qingbaiGlaze, 0, 'octagonal_porcelain_bowl');
  c.addBox(11, 6, 7, 15, 8, 9, qingbaiGlaze, 0, 'porcelain_soup_spoon');

  // Upper monastic dish: rock-sugar snow-fungus broth, ivory lotus seeds, osmanthus & wolfberries
  c.addOctagonalSlabY(6, 8, 8, 8, 5, 5, rockSugarBroth, 0, 'tremella_rock_sugar_broth');
  c.addBox(5, 8, 6, 7, 9, 8, lotusSeed, 0, 'plump_lotus_seed');
  c.addBox(9, 8, 8, 11, 9, 10, lotusSeed, 0, 'plump_lotus_seed');
  c.addBox(7, 8, 9, 9, 9, 11, lotusSeed, 0, 'plump_lotus_seed');
  c.addBox(7, 8, 6, 10, 9, 8, osmanthusGold, 0, 'golden_osmanthus_blossoms');
  c.addBox(6, 8, 8, 7, 10, 9, gojiRed, 0, 'sweet_wolfberry');

  return c;
}

/**
 * 10. c3_as_dish_highland_frost_tea_astrolabe_set (dish_tableware, singleBatch = true, drawCalls = 1)
 */
export function buildHighlandFrostTeaAstrolabeSetRecipe() {
  const c = createAstralVoxelCollector(20, 14, 16, {
    voxelSizeMeters: 0.025,
    baseMinY: 0,
    singleBatch: true,
  });

  const whitePorcelain = 0xf2f0eb;
  const starBlueInlay = 0x52688f;
  const jadeTeaLiquor = 0x7ec49b;
  const charcoalEmber = 0xeb7828;

  // Lower tableware: grounded engraved brass astrolabe tea tray + pierced brass warmer stove
  c.addOctagonalSlabY(0, 1, 10, 8, 8, 6, PAL.orreryBrass, 0, 'astrolabe_brass_tea_tray');
  c.addOctagonalSlabY(1, 5, 7, 8, 3, 3, PAL.agedBronze, 0, 'brass_tea_warmer_stove');
  c.addBox(6, 2, 7, 8, 4, 9, charcoalEmber, 0, 'warmer_charcoal_ember');

  // Star-patterned stepped octagonal white porcelain teapot atop warmer (y = 5..13)
  c.addOctagonalSlabY(5, 11, 7, 8, 4, 4, whitePorcelain, 0, 'octagonal_star_teapot');
  c.addOctagonalSlabY(7, 9, 7, 8, 4, 4, starBlueInlay, 0, 'teapot_constellation_band');
  c.addBox(11, 7, 7, 13, 11, 9, whitePorcelain, 0, 'teapot_stepped_spout');
  c.addBox(2, 6, 7, 4, 11, 9, whitePorcelain, 0, 'teapot_ear_handle');
  c.addBox(5, 11, 6, 9, 12, 10, whitePorcelain, 0, 'teapot_lid');
  c.addBox(6, 12, 7, 8, 14, 9, PAL.orreryBrass, 0, 'teapot_brass_finial');

  // Twin porcelain tasting cups + upper emerald highland frost-mist tea infusion
  c.addBox(13, 1, 4, 16, 4, 7, whitePorcelain, 0, 'porcelain_teacup_north');
  c.addBox(14, 3, 5, 15, 5, 6, jadeTeaLiquor, 0, 'highland_frost_tea_liquor');
  c.addBox(13, 1, 9, 16, 4, 12, whitePorcelain, 0, 'porcelain_teacup_south');
  c.addBox(14, 3, 10, 15, 5, 11, jadeTeaLiquor, 0, 'highland_frost_tea_liquor');

  return c;
}

/**
 * 11. c3_as_relic_meteor_glass_chronicle_prism (relic, SS rank, 18x28x18 @ 0.03m)
 */
export function buildMeteorGlassChroniclePrismRecipe() {
  const c = createAstralVoxelCollector(18, 28, 18, {
    voxelSizeMeters: 0.03,
    baseMinY: 0,
  });

  // Grounded stepped alabaster & dark-indigo reliquary pedestal (y = 0..6)
  c.addOctagonalSlabY(0, 2, 9, 9, 7, 7, PAL.plinthDark, MAT_MATTE, 'reliquary_base_step1');
  c.addOctagonalSlabY(2, 4, 9, 9, 6, 6, PAL.alabasterBright, MAT_MATTE, 'reliquary_base_step2');
  c.addOctagonalSlabY(4, 6, 9, 9, 4, 4, PAL.orreryBrass, MAT_METAL, 'reliquary_brass_collar');

  // Four upturned brass astrolabe claws & vertical stepped_octagonal_armillary_frame halo
  c.addBox(4, 6, 8, 6, 13, 10, PAL.orreryBrass, MAT_METAL, 'astrolabe_cradle_claw');
  c.addBox(12, 6, 8, 14, 13, 10, PAL.orreryBrass, MAT_METAL, 'astrolabe_cradle_claw');
  c.addBox(8, 6, 4, 10, 13, 6, PAL.orreryBrass, MAT_METAL, 'astrolabe_cradle_claw');
  c.addBox(8, 6, 12, 10, 13, 14, PAL.orreryBrass, MAT_METAL, 'astrolabe_cradle_claw');
  c.addSteppedOctagonalArmillaryFrameXY(9, 15, 8, 10, 6, PAL.orreryBrass, MAT_METAL, 'stepped_octagonal_armillary_frame');

  // Multifaceted stepped meteor-glass chronicle obelisk prism (y = 6..27) + golden epoch core
  c.addOctagonalSlabY(6, 22, 9, 9, 3, 3, PAL.meteorGlass, MAT_METAL, 'meteor_glass_obelisk_body');
  c.addBox(8, 9, 8, 10, 20, 10, PAL.starGlow, MAT_METAL, 'epoch_prophecy_star_core');
  c.addBox(7, 22, 7, 11, 25, 11, PAL.meteorSilver, MAT_METAL, 'prism_stepped_spire');
  c.addBox(8, 25, 8, 10, 28, 10, PAL.starGlow, MAT_METAL, 'prism_zenith_apex');

  return c;
}

/**
 * 12. c3_as_weather_zenith_meteor_mana_curtain (weather_curtain, <= 32 prims, <= 1600 verts)
 * Grounded zenith crystal dew-anchor + slanted meteor-crystal mana streaks (20x22x20 @ 0.15m).
 */
export function buildZenithMeteorManaCurtainRecipe() {
  const c = createAstralVoxelCollector(20, 22, 20, {
    voxelSizeMeters: 0.15,
    baseMinY: 0,
  });

  // Grounded astral dew-frost horizon anchors at y = 0 + rising/streaking stepped meteor-mana ribbons
  const ribbonSpecs = [
    { x: 3, z: 4, h: 16, col: PAL.meteorGlass, slot: MAT_METAL },
    { x: 7, z: 12, h: 20, col: PAL.starGlow, slot: MAT_METAL },
    { x: 11, z: 6, h: 22, col: PAL.meteorGlass, slot: MAT_METAL },
    { x: 15, z: 14, h: 18, col: PAL.meteorSilver, slot: MAT_METAL },
    { x: 5, z: 16, h: 14, col: PAL.monasticIndigo, slot: MAT_MATTE },
    { x: 14, z: 4, h: 15, col: PAL.monasticIndigo, slot: MAT_MATTE },
  ];

  for (let i = 0; i < ribbonSpecs.length; i += 1) {
    const r = ribbonSpecs[i];
    // Grounded micro-crystal impact shimmer pad at y = 0..2
    c.addBox(r.x, 0, r.z, r.x + 2, 2, r.z + 2, PAL.meteorSilver, MAT_MATTE, 'zenith_frost_anchor');
    // Lower slanted meteor-mana ribbon segment
    c.addBox(r.x, 2, r.z, r.x + 1, Math.min(11, r.h), r.z + 1, r.col, r.slot, 'meteor_mana_streak');
    // Upper stepped slanted meteor-mana tail (offset +1 in X, overlapping at y = 10..11 for solid continuity)
    c.addBox(r.x + 1, 10, r.z, r.x + 2, r.h, r.z + 1, r.col, r.slot, 'meteor_mana_tail');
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
