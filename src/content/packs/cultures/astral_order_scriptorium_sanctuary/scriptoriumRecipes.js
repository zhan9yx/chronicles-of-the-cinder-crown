/**
 * @file src/content/packs/cultures/astral_order_scriptorium_sanctuary/scriptoriumRecipes.js
 * Bespoke stepped micro-voxel sculptural recipes for all 12 assets in
 * pack_c4_culture_astral_order_scriptorium_sanctuary.
 *
 * Strictly 100% axis-aligned stepped micro-voxel boxes (zero smooth primitives,
 * 0 floating voxels under 6-neighbor BFS).
 */

import {
  DYE_FIXED,
  DYE_PRIMARY,
  DYE_SECONDARY,
  createScriptoriumVoxelCollector,
} from './scriptoriumVoxelMesher.js';

const MAT_MATTE = 0;
const MAT_METAL = 1;

const PAL = Object.freeze({
  plinthDark: 0x454957,
  plinthMid: 0x595e6e,
  plinthQuoin: 0x757b8f,
  cavernBasalt: 0x343845,
  alabasterBright: 0xe6e4dd,
  alabasterShade: 0xcbc8be,
  walnutDark: 0x4d3e35,
  walnutMid: 0x695447,
  slateRoofMain: 0x4b505e,
  slateRoofDark: 0x3e424e,
  mudGoldLeaf: 0xd9ad4e,
  orreryBrass: 0xc9a34e,
  agedBronze: 0x8f7034,
  meteorIron: 0x414654,
  meteorSilver: 0xb6cee8,
  meteorGlass: 0xbae6fd,
  starGlow: 0xffe89e,
  monasticIndigo: 0x31385e,
  vellumCream: 0xeee3ba,
  waxCrimson: 0x9e302b,
  lapisPigment: 0x2f5aa8,
});

/**
 * 1. c4_as_bld_celestial_sundial_scriptorium (building, courtyard_compound)
 * voxelSizeMeters = 0.25m, baseMinY = -2.5m (iy = 0 -> -2.5m, iy = 10 -> 0.0m, iy = 11 -> +0.25m).
 * Front gatehouse portal clear width = 1.50m (6 voxels), clear height = 2.75m (11 voxels).
 * Central paved courtyard features a grounded brass equatorial sundial (`stepped_octagonal_armillary_frame`).
 */
export function buildCelestialSundialScriptoriumRecipe() {
  const c = createScriptoriumVoxelCollector(44, 46, 40, {
    voxelSizeMeters: 0.25,
    baseMinY: -2.5,
  });

  // Unified courtyard plinth foundation (-2.5m..+0.25m => iy = 0..11)
  c.addBox(3, 0, 3, 41, 6, 36, PAL.plinthDark, MAT_MATTE, 'courtyard_foundation_skirt');
  c.addBox(4, 6, 4, 40, 11, 35, PAL.plinthMid, MAT_MATTE, 'courtyard_paved_plinth');
  c.addBox(18, 0, 35, 26, 11, 39, PAL.plinthQuoin, MAT_MATTE, 'gatehouse_entry_stairs');

  // Rear two-story mud-gold illumination principal hall (z = 4..16, iy = 11..35)
  c.addBox(5, 11, 4, 39, 35, 16, PAL.alabasterBright, MAT_MATTE, 'rear_scriptorium_hall');
  c.carveBox(7, 11, 6, 37, 22, 15);
  c.addBox(6, 22, 5, 38, 23, 16, PAL.walnutDark, MAT_MATTE, 'scriptorium_upper_floor');
  c.carveBox(7, 23, 6, 37, 34, 15);
  // Open arcade doorway from courtyard into rear hall
  c.carveBox(19, 11, 14, 25, 21, 17);

  // West & East cloister copyist wings (z = 16..31, iy = 11..25)
  c.addBox(5, 11, 16, 13, 25, 31, PAL.alabasterShade, MAT_MATTE, 'west_cloister_gallery');
  c.carveBox(7, 11, 17, 13, 22, 29);
  c.addBox(31, 11, 16, 39, 25, 31, PAL.alabasterShade, MAT_MATTE, 'east_cloister_gallery');
  c.carveBox(31, 11, 17, 37, 22, 29);

  // Front courtyard screen wall & pointed-arch gatehouse (z = 30..35, iy = 11..24)
  c.addBox(5, 11, 31, 39, 22, 35, PAL.alabasterBright, MAT_MATTE, 'front_gatehouse_wall');
  // Carve 1.50m wide (x = 19..25) x 2.75m tall (iy = 11..22) main portal
  c.carveBox(19, 11, 30, 25, 22, 36);
  c.addBox(17, 22, 30, 27, 26, 35, PAL.slateRoofMain, MAT_MATTE, 'gatehouse_pitched_hood');
  c.addBox(20, 26, 32, 24, 28, 34, PAL.mudGoldLeaf, MAT_METAL, 'gatehouse_gilded_crest');

  // Stepped folded indigo-slate roofs over rear hall & flanking cloister wings
  c.addBox(4, 35, 3, 40, 37, 17, PAL.slateRoofMain, MAT_MATTE, 'rear_hall_eave');
  c.addBox(6, 37, 5, 38, 39, 15, PAL.slateRoofMain, MAT_MATTE, 'rear_hall_lower_fold');
  c.addBox(8, 39, 7, 36, 41, 13, PAL.slateRoofDark, MAT_MATTE, 'rear_hall_upper_ridge');
  c.addBox(20, 41, 8, 24, 44, 12, PAL.mudGoldLeaf, MAT_METAL, 'almanac_roof_finial');

  c.addBox(4, 25, 16, 14, 27, 32, PAL.slateRoofMain, MAT_MATTE, 'west_wing_roof');
  c.addBox(6, 27, 17, 12, 29, 30, PAL.slateRoofDark, MAT_MATTE, 'west_wing_ridge');
  c.addBox(30, 25, 16, 40, 27, 32, PAL.slateRoofMain, MAT_MATTE, 'east_wing_roof');
  c.addBox(32, 27, 17, 38, 29, 30, PAL.slateRoofDark, MAT_MATTE, 'east_wing_ridge');

  // Lancet meteor-glass clerestory windows on rear illumination hall
  c.addBox(10, 25, 15, 14, 32, 16, PAL.meteorGlass, MAT_METAL, 'clerestory_meteor_window');
  c.addBox(20, 25, 15, 24, 32, 16, PAL.starGlow, MAT_METAL, 'clerestory_gold_window');
  c.addBox(30, 25, 15, 34, 32, 16, PAL.meteorGlass, MAT_METAL, 'clerestory_meteor_window');

  // Central courtyard alabaster pedestal & brass equatorial sundial (`stepped_octagonal_armillary_frame`)
  c.addOctagonalSlabY(11, 14, 22, 23, 3, 3, PAL.alabasterBright, MAT_MATTE, 'sundial_courtyard_pedestal');
  c.addBox(21, 14, 22, 23, 21, 24, PAL.agedBronze, MAT_METAL, 'sundial_gnomon_axle');
  c.addSteppedOctagonalArmillaryFrameXY(22, 17, 22, 24, 3, PAL.orreryBrass, MAT_METAL, 'stepped_octagonal_armillary_frame');

  return c;
}

/**
 * 2. c4_as_lab_starfall_resonator_vault (building, SubterraneanSparseEnclaveBase)
 * voxelSizeMeters = 0.24m, baseMinY = -2.4m (iy = 0 -> -2.40m, iy = 10 -> 0.00m, iy = 11 -> +0.24m).
 * Front portal clear width = 7 * 0.24 = 1.68m (>= 1.35m), clear height = 11 * 0.24 = 2.64m.
 * Stratum-3 subterranean meteor-shard hermitage vault with karst cistern bridge & 0 floating voxels.
 */
export function buildStarfallResonatorVaultRecipe() {
  const c = createScriptoriumVoxelCollector(37, 42, 34, {
    voxelSizeMeters: 0.24,
    baseMinY: -2.4,
  });

  // Subterranean basalt & karst-cistern foundation (-2.4m..+0.24m => iy = 0..11)
  c.addBox(3, 0, 4, 34, 6, 28, PAL.cavernBasalt, MAT_MATTE, 'karst_bedrock_skirt');
  c.addBox(4, 6, 5, 33, 11, 27, PAL.plinthDark, MAT_MATTE, 'vault_stone_plinth');
  // Karst spring cistern causeway bridge at front (+Z: z = 27..33)
  c.addBox(13, 0, 27, 24, 11, 33, PAL.plinthQuoin, MAT_MATTE, 'karst_cistern_crossing_bridge');
  c.addBox(6, 5, 27, 13, 7, 31, PAL.meteorGlass, MAT_METAL, 'subterranean_spring_pool');
  c.addBox(24, 5, 27, 31, 7, 31, PAL.meteorGlass, MAT_METAL, 'subterranean_spring_pool');

  // Two-story sunken alabaster & basalt hermitage stone sanctuary (iy = 11..32)
  c.addBox(5, 11, 6, 32, 32, 26, PAL.alabasterShade, MAT_MATTE, 'hermitage_vault_walls');
  c.carveBox(7, 11, 8, 30, 21, 24);
  c.addBox(6, 21, 7, 31, 22, 25, PAL.plinthMid, MAT_MATTE, 'vault_mezzanine_slab');
  c.carveBox(7, 22, 8, 30, 31, 24);

  // Carve 1.68m wide (x = 15..22 => 7 * 0.24m) x 2.64m tall (iy = 11..22) front sanctuary portal
  c.carveBox(15, 11, 24, 22, 22, 28);
  c.addBox(13, 22, 25, 24, 25, 27, PAL.alabasterBright, MAT_MATTE, 'vault_portal_lintel');

  // Four corner stepped meteor-crystal resonator monoliths fused to the vault plinth
  c.addBox(3, 6, 4, 6, 28, 7, PAL.meteorGlass, MAT_METAL, 'meteor_shard_resonator');
  c.addBox(31, 6, 4, 34, 28, 7, PAL.meteorGlass, MAT_METAL, 'meteor_shard_resonator');
  c.addBox(3, 6, 25, 6, 26, 28, PAL.meteorGlass, MAT_METAL, 'meteor_shard_resonator');
  c.addBox(31, 6, 25, 34, 26, 28, PAL.meteorGlass, MAT_METAL, 'meteor_shard_resonator');

  // Corbeled stepped cavern slate vault roof & acoustic brass tuning spire (iy = 32..42)
  c.addBox(4, 32, 5, 33, 34, 27, PAL.slateRoofDark, MAT_MATTE, 'corbeled_vault_eave');
  c.addBox(7, 34, 7, 30, 36, 25, PAL.slateRoofMain, MAT_MATTE, 'corbeled_vault_step1');
  c.addBox(10, 36, 10, 27, 38, 22, PAL.slateRoofDark, MAT_MATTE, 'corbeled_vault_step2');
  c.addBox(17, 38, 15, 20, 42, 17, PAL.orreryBrass, MAT_METAL, 'resonator_tuning_spire');

  return c;
}

/**
 * 3. c4_as_furn_illuminated_vellum_copyist_desk (furnishing, workbench_anvil, 2x1, 24x22x12 @ 0.06m)
 */
export function buildIlluminatedVellumCopyistDeskRecipe() {
  const c = createScriptoriumVoxelCollector(24, 22, 12, {
    voxelSizeMeters: 0.06,
    baseMinY: 0,
  });

  // Grounded walnut trestle skids, upright legs & lower footrest stretcher
  c.addBox(2, 0, 2, 5, 2, 10, PAL.walnutDark, MAT_MATTE, 'desk_trestle_skid');
  c.addBox(19, 0, 2, 22, 2, 10, PAL.walnutDark, MAT_MATTE, 'desk_trestle_skid');
  c.addBox(3, 2, 3, 5, 13, 9, PAL.walnutDark, MAT_MATTE, 'desk_upright_leg');
  c.addBox(19, 2, 3, 21, 13, 9, PAL.walnutDark, MAT_MATTE, 'desk_upright_leg');
  c.addBox(5, 3, 5, 19, 4, 7, PAL.walnutMid, MAT_MATTE, 'copyist_footrest_bar');

  // Under-desk gold-leaf & pigment drawer chest with brass pull
  c.addBox(5, 9, 3, 19, 13, 9, PAL.walnutMid, MAT_MATTE, 'pigment_drawer_box');
  c.addBox(11, 10, 9, 13, 12, 10, PAL.orreryBrass, MAT_METAL, 'drawer_brass_pull');

  // Stepped sloped walnut copyist writing board (y = 13..17)
  c.addBox(1, 13, 1, 23, 14, 11, PAL.walnutDark, MAT_MATTE, 'desk_base_board');
  c.addBox(2, 14, 2, 17, 15, 10, PAL.walnutMid, MAT_MATTE, 'sloped_writing_tier1');
  c.addBox(2, 15, 2, 17, 16, 7, PAL.walnutMid, MAT_MATTE, 'sloped_writing_tier2');

  // Illuminated vellum folio with mud-gold leaf drop-cap & lapis border
  c.addBox(4, 16, 3, 15, 17, 7, PAL.vellumCream, MAT_MATTE, 'illuminated_vellum_folio');
  c.addBox(5, 17, 4, 8, 18, 6, PAL.mudGoldLeaf, MAT_METAL, 'gold_leaf_dropcap');
  c.addBox(10, 17, 4, 14, 18, 5, PAL.lapisPigment, MAT_MATTE, 'lapis_star_diagram');

  // Right-side inkhorn well, upright white goose quill & gold-leaf burnisher
  c.addBox(18, 14, 3, 20, 16, 5, PAL.orreryBrass, MAT_METAL, 'brass_inkwell');
  c.addBox(19, 16, 3, 20, 21, 4, PAL.alabasterBright, MAT_MATTE, 'goose_quill_plume');
  c.addBox(18, 14, 7, 21, 15, 9, PAL.mudGoldLeaf, MAT_METAL, 'gold_leaf_sheet_box');

  return c;
}

/**
 * 4. c4_as_furn_meteor_sand_clepsydra_stand (furnishing, display_shelf, 1x1, 12x26x12 @ 0.06m)
 */
export function buildMeteorSandClepsydraStandRecipe() {
  const c = createScriptoriumVoxelCollector(12, 26, 12, {
    voxelSizeMeters: 0.06,
    baseMinY: 0,
  });

  // Grounded stepped octagonal alabaster & brass pedestal (y = 0..4)
  c.addOctagonalSlabY(0, 2, 6, 6, 5, 5, PAL.plinthDark, MAT_MATTE, 'clepsydra_stone_base');
  c.addOctagonalSlabY(2, 4, 6, 6, 4, 4, PAL.alabasterBright, MAT_MATTE, 'clepsydra_alabaster_plinth');

  // 4 stepped brass frame pillars supporting upper & lower hourglass plates (y = 4..23)
  c.addBox(2, 4, 2, 3, 23, 3, PAL.orreryBrass, MAT_METAL, 'brass_frame_pillar');
  c.addBox(9, 4, 2, 10, 23, 3, PAL.orreryBrass, MAT_METAL, 'brass_frame_pillar');
  c.addBox(2, 4, 9, 3, 23, 10, PAL.orreryBrass, MAT_METAL, 'brass_frame_pillar');
  c.addBox(9, 4, 9, 10, 23, 10, PAL.orreryBrass, MAT_METAL, 'brass_frame_pillar');

  // Lower stepped octagonal meteor-glass sand bulb + accumulated golden star-sand mound (y = 4..12)
  c.addOctagonalSlabY(4, 11, 6, 6, 3, 3, PAL.meteorGlass, MAT_METAL, 'lower_clepsydra_bulb');
  c.addBox(5, 5, 5, 7, 9, 7, PAL.mudGoldLeaf, MAT_METAL, 'accumulated_star_sand');

  // Central brass waist orifice collar & falling golden star-sand stream (y = 11..15)
  c.addOctagonalSlabY(12, 14, 6, 6, 4, 4, PAL.agedBronze, MAT_METAL, 'stepped_octagonal_armillary_frame');
  c.addBox(5, 11, 5, 7, 15, 7, PAL.starGlow, MAT_METAL, 'star_sand_orifice_stream');

  // Upper stepped octagonal meteor-glass sand bulb & top dial crown (y = 15..26)
  c.addOctagonalSlabY(15, 22, 6, 6, 3, 3, PAL.meteorGlass, MAT_METAL, 'upper_clepsydra_bulb');
  c.addOctagonalSlabY(22, 24, 6, 6, 4, 4, PAL.orreryBrass, MAT_METAL, 'clepsydra_upper_cap');
  c.addBox(5, 24, 5, 7, 26, 7, PAL.mudGoldLeaf, MAT_METAL, 'clepsydra_zenith_finial');

  return c;
}

/**
 * 5. c4_as_garment_silver_thread_monastic_cowl (garment, headwear_hat, shellLayer 2)
 * Hollow draped monastic hood & shoulder capelet grounded at y = 0 with dual-channel dyeing.
 */
export function buildSilverThreadMonasticCowlRecipe() {
  const c = createScriptoriumVoxelCollector(18, 16, 18, {
    voxelSizeMeters: 0.025,
    baseMinY: 0,
  });

  // Grounded shoulder mantle capelet & peaked contemplative hood (DYE_PRIMARY)
  c.addOctagonalSlabY(0, 4, 9, 9, 8, 7, PAL.monasticIndigo, MAT_MATTE, 'cowl_shoulder_mantle', DYE_PRIMARY, 0.94);
  c.addOctagonalSlabY(4, 13, 9, 8, 6, 6, PAL.monasticIndigo, MAT_MATTE, 'cowl_draped_hood', DYE_PRIMARY, 1.0);
  c.addBox(7, 13, 3, 11, 16, 9, PAL.monasticIndigo, MAT_MATTE, 'cowl_pointed_peak', DYE_PRIMARY, 0.9);

  // Silver-silk inner face cowl trim & shoulder embroidery border (DYE_SECONDARY)
  c.addBox(4, 5, 13, 14, 13, 14, PAL.alabasterBright, MAT_MATTE, 'silver_silk_hood_trim', DYE_SECONDARY, 1.0);
  c.addBox(3, 0, 14, 15, 2, 16, PAL.vellumCream, MAT_MATTE, 'mantle_embroidered_hem', DYE_SECONDARY, 1.0);

  // Carve hollow head & neck cavity so hood is a true wearable shell
  c.carveBox(6, 0, 6, 12, 11, 14);

  // Fixed sterling-silver constellation throat clasp & brow star studs (DYE_FIXED)
  c.addBox(8, 2, 14, 10, 5, 16, PAL.meteorSilver, MAT_METAL, 'silver_throat_clasp', DYE_FIXED);
  c.addBox(8, 12, 13, 10, 14, 15, PAL.meteorSilver, MAT_METAL, 'brow_silver_star_pin', DYE_FIXED);

  return c;
}

/**
 * 6. c4_as_garment_pleated_midnight_tabard_skirt (garment, lower_outfit, shellLayer 2)
 * Wearable pleated monastic lower skirt + embroidered star-chart front tabard grounded at y = 0.
 */
export function buildPleatedMidnightTabardSkirtRecipe() {
  const c = createScriptoriumVoxelCollector(18, 22, 14, {
    voxelSizeMeters: 0.03,
    baseMinY: 0,
  });

  // Grounded left & right pleated divided monastic skirt legs + waist yoke (DYE_PRIMARY)
  c.addBox(3, 0, 3, 8, 16, 11, PAL.monasticIndigo, MAT_MATTE, 'pleated_skirt_left', DYE_PRIMARY, 0.95);
  c.addBox(10, 0, 3, 15, 16, 11, PAL.monasticIndigo, MAT_MATTE, 'pleated_skirt_right', DYE_PRIMARY, 0.95);
  c.addOctagonalSlabY(16, 22, 9, 7, 6, 4, PAL.monasticIndigo, MAT_MATTE, 'skirt_waist_yoke', DYE_PRIMARY, 1.0);

  // Embroidered star-chart front & rear tabard panels (DYE_SECONDARY)
  c.addBox(6, 3, 11, 12, 20, 12, PAL.vellumCream, MAT_MATTE, 'front_star_tabard', DYE_SECONDARY, 1.0);
  c.addBox(6, 4, 2, 12, 20, 3, PAL.vellumCream, MAT_MATTE, 'rear_star_tabard', DYE_SECONDARY, 0.96);

  // Carve interior leg & pelvis channels
  c.carveBox(4, 0, 5, 7, 17, 9);
  c.carveBox(11, 0, 5, 14, 17, 9);
  c.carveBox(5, 16, 5, 13, 22, 9);

  // Fixed gilded-brass astrolabe belt buckle & weighted hem star plumb-bobs (DYE_FIXED)
  c.addBox(7, 19, 11, 11, 22, 13, PAL.orreryBrass, MAT_METAL, 'astrolabe_waist_buckle', DYE_FIXED);
  c.addBox(8, 7, 12, 10, 12, 13, PAL.mudGoldLeaf, MAT_METAL, 'tabard_constellation_glyph', DYE_FIXED);
  c.addBox(8, 2, 11, 10, 3, 13, PAL.orreryBrass, MAT_METAL, 'hem_brass_plumb', DYE_FIXED);

  return c;
}

/**
 * 7. c4_as_wep_astrolabe_censer_flail_mace (weapon_tool, 12x34x12 @ 0.025m => 0.85m scepter mace)
 */
export function buildAstrolabeCenserFlailMaceRecipe() {
  const c = createScriptoriumVoxelCollector(12, 34, 12, {
    voxelSizeMeters: 0.025,
    baseMinY: 0,
  });

  // Grounded brass octagonal pommel spike & walnut-indigo grip haft (y = 0..20)
  c.addBox(5, 0, 5, 7, 3, 7, PAL.orreryBrass, MAT_METAL, 'scepter_pommel');
  c.addBox(4, 3, 4, 8, 5, 8, PAL.meteorSilver, MAT_METAL, 'pommel_collar');
  c.addBox(5, 5, 5, 7, 20, 7, PAL.walnutDark, MAT_MATTE, 'mace_haft_core');
  c.addBox(4, 7, 4, 8, 15, 8, PAL.monasticIndigo, MAT_MATTE, 'leather_grip_wrap');
  c.addBox(3, 19, 3, 9, 21, 9, PAL.orreryBrass, MAT_METAL, 'censer_handguard_collar');

  // Pierced stepped_octagonal_armillary_frame brass censer mace-head & glowing incense core (y = 21..34)
  c.addBox(5, 21, 5, 7, 34, 7, PAL.agedBronze, MAT_METAL, 'censer_central_spindle');
  c.addSteppedOctagonalArmillaryFrameXY(6, 27, 5, 7, 4, PAL.orreryBrass, MAT_METAL, 'stepped_octagonal_armillary_frame');
  c.addBox(5, 23, 2, 7, 31, 10, PAL.orreryBrass, MAT_METAL, 'censer_meridian_flange');
  c.addBox(4, 25, 4, 8, 29, 8, PAL.starGlow, MAT_METAL, 'star_incense_ember_core');

  return c;
}

/**
 * 8. c4_as_inst_hanging_meteoric_tubular_chimes (weapon_tool / instrument, 22x20x12 @ 0.025m)
 */
export function buildHangingMeteoricTubularChimesRecipe() {
  const c = createScriptoriumVoxelCollector(22, 20, 12, {
    voxelSizeMeters: 0.025,
    baseMinY: 0,
  });

  // Grounded carved walnut & silver trestle base skids + lower damper rail (y = 0..3)
  c.addBox(1, 0, 2, 4, 2, 10, PAL.walnutDark, MAT_MATTE, 'chime_frame_skid');
  c.addBox(18, 0, 2, 21, 2, 10, PAL.walnutDark, MAT_MATTE, 'chime_frame_skid');
  c.addBox(2, 1, 5, 20, 3, 7, PAL.walnutMid, MAT_MATTE, 'lower_damper_crossbar');

  // Twin upright sterling-silver pillars & stepped astronomical top arch beam (y = 2..20)
  c.addBox(2, 2, 5, 4, 18, 7, PAL.meteorSilver, MAT_METAL, 'silver_frame_pillar');
  c.addBox(18, 2, 5, 20, 18, 7, PAL.meteorSilver, MAT_METAL, 'silver_frame_pillar');
  c.addBox(1, 17, 4, 21, 19, 8, PAL.orreryBrass, MAT_METAL, 'chime_hanging_crossbeam');
  c.addBox(8, 19, 5, 14, 20, 7, PAL.mudGoldLeaf, MAT_METAL, 'arch_star_crest');

  // 7 graduated meteoric-iron & silver tubular chimes suspended from crossbeam (6-connected at y = 17!)
  const tubeXs = [4, 6, 8, 10, 12, 14, 16];
  const tubeBottomYs = [3, 4, 5, 6, 7, 8, 9];
  for (let i = 0; i < tubeXs.length; i += 1) {
    const tx = tubeXs[i];
    const col = (i & 1) === 0 ? PAL.meteorSilver : PAL.meteorGlass;
    c.addBox(tx, tubeBottomYs[i], 5, tx + 1, 17, 7, col, MAT_METAL, 'meteoric_tubular_chime');
  }

  // Twin brass chime mallets resting on lower crossbar clips
  c.addBox(5, 2, 7, 10, 3, 8, PAL.orreryBrass, MAT_METAL, 'brass_chime_mallet');
  c.addBox(12, 2, 7, 17, 3, 8, PAL.orreryBrass, MAT_METAL, 'brass_chime_mallet');

  return c;
}

/**
 * 9. c4_as_dish_osmanthus_crystal_mooncake_tray (dish_tableware, singleBatch = true, drawCalls = 1)
 */
export function buildOsmanthusCrystalMooncakeTrayRecipe() {
  const c = createScriptoriumVoxelCollector(18, 8, 18, {
    voxelSizeMeters: 0.025,
    baseMinY: 0,
    singleBatch: true,
  });

  const snowSkinCyan = 0xdcf2f7;
  const bakedGoldCake = 0xd99b38;
  const osmanthusSyrup = 0xf5c842;

  // Lower tableware: grounded indigo-glazed octagonal star platter with gilded rim & pastry fork
  c.addOctagonalSlabY(0, 1, 9, 9, 6, 6, PAL.plinthDark, 0, 'indigo_platter_foot');
  c.addOctagonalSlabY(1, 3, 9, 9, 8, 8, PAL.monasticIndigo, 0, 'octagonal_platter');
  c.addBox(3, 3, 2, 15, 4, 3, PAL.mudGoldLeaf, 0, 'gilded_star_platter_rim');
  c.addBox(3, 3, 15, 15, 4, 16, PAL.mudGoldLeaf, 0, 'gilded_star_platter_rim');
  c.addBox(13, 3, 4, 15, 4, 13, PAL.orreryBrass, 0, 'brass_pastry_fork');

  // Upper dish: 4 embossed constellation snow-skin & golden mooncakes with osmanthus honey crown
  c.addBox(4, 3, 5, 8, 6, 9, snowSkinCyan, 0, 'snow_skin_star_mooncake');
  c.addBox(5, 6, 6, 7, 7, 8, osmanthusSyrup, 0, 'osmanthus_syrup_crest');

  c.addBox(9, 3, 5, 13, 6, 9, bakedGoldCake, 0, 'baked_constellation_mooncake');
  c.addBox(10, 6, 6, 12, 7, 8, osmanthusSyrup, 0, 'osmanthus_syrup_crest');

  c.addBox(4, 3, 10, 8, 6, 14, bakedGoldCake, 0, 'baked_constellation_mooncake');
  c.addBox(5, 6, 11, 7, 7, 13, osmanthusSyrup, 0, 'osmanthus_syrup_crest');

  c.addBox(9, 3, 10, 13, 6, 14, snowSkinCyan, 0, 'snow_skin_star_mooncake');
  c.addBox(10, 6, 11, 12, 7, 13, osmanthusSyrup, 0, 'osmanthus_syrup_crest');

  return c;
}

/**
 * 10. c4_as_dish_chamomile_star_anise_herbal_infusion (dish_tableware, singleBatch = true, drawCalls = 1)
 */
export function buildChamomileStarAniseHerbalInfusionRecipe() {
  const c = createScriptoriumVoxelCollector(16, 11, 16, {
    voxelSizeMeters: 0.025,
    baseMinY: 0,
    singleBatch: true,
  });

  const muttonFatJade = 0xf2f0e6;
  const jadeShadow = 0xd6d3c4;
  const chamomileTea = 0xebb838;
  const chamomilePetal = 0xfaf7eb;
  const starAnisePod = 0x6e3b22;

  // Lower tableware: grounded walnut saucer boat + stepped octagonal white-jade gaiwan bowl + resting lid
  c.addOctagonalSlabY(0, 1, 8, 8, 6, 6, PAL.walnutDark, 0, 'walnut_gaiwan_saucer');
  c.addOctagonalSlabY(1, 3, 8, 8, 4, 4, jadeShadow, 0, 'white_jade_gaiwan_foot');
  c.addOctagonalSlabY(3, 7, 8, 8, 5, 5, muttonFatJade, 0, 'octagonal_white_jade_gaiwan');
  c.addBox(10, 6, 5, 14, 10, 11, muttonFatJade, 0, 'tilted_jade_gaiwan_lid');
  c.addBox(12, 8, 7, 14, 11, 9, PAL.mudGoldLeaf, 0, 'gaiwan_lid_knob');

  // Upper beverage: golden snow-water chamomile infusion, floating chamomile blossoms & star-anise pod
  c.addOctagonalSlabY(6, 8, 8, 8, 4, 4, chamomileTea, 0, 'chamomile_snow_infusion');
  c.addBox(5, 8, 6, 7, 9, 8, chamomilePetal, 0, 'floating_chamomile_blossom');
  c.addBox(8, 8, 9, 10, 9, 11, chamomilePetal, 0, 'floating_chamomile_blossom');
  c.addBox(6, 8, 9, 8, 9, 11, starAnisePod, 0, 'whole_star_anise_pod');

  return c;
}

/**
 * 11. c4_as_wonder_fallen_star_obelisk_crater (biome_wonder, 36x32x36 @ 0.25m => 9.0m x 8.0m x 9.0m)
 * Ancient vitrified meteor crater rim + central star-calendar obelisk & shattered meteor-crystal shards.
 */
export function buildFallenStarObeliskCraterRecipe() {
  const c = createScriptoriumVoxelCollector(36, 32, 36, {
    voxelSizeMeters: 0.25,
    baseMinY: 0,
  });

  // Grounded vitrified impact crater base & sunken fused-glass basin (y = 0..4)
  c.addOctagonalSlabY(0, 2, 18, 18, 16, 16, PAL.cavernBasalt, MAT_MATTE, 'crater_bedrock_plate');
  c.addOctagonalSlabY(2, 5, 18, 18, 15, 15, PAL.plinthDark, MAT_MATTE, 'vitrified_crater_rim');
  c.carveBox(9, 2, 9, 27, 5, 27);
  c.addOctagonalSlabY(2, 3, 18, 18, 9, 9, PAL.meteorGlass, MAT_METAL, 'vitrified_melt_sheet');

  // Four radial meteor-glass impact shock veins & crystal shard outcrops around rim
  c.addBox(4, 5, 16, 8, 10, 20, PAL.meteorGlass, MAT_METAL, 'crater_rim_crystal_shard');
  c.addBox(28, 5, 16, 32, 11, 20, PAL.meteorGlass, MAT_METAL, 'crater_rim_crystal_shard');
  c.addBox(16, 5, 4, 20, 9, 8, PAL.meteorGlass, MAT_METAL, 'crater_rim_crystal_shard');
  c.addBox(16, 5, 28, 20, 10, 32, PAL.meteorGlass, MAT_METAL, 'crater_rim_crystal_shard');

  // Central stepped alabaster sanctuary plinth & towering ancient star-calendar obelisk (y = 3..32)
  c.addOctagonalSlabY(3, 6, 18, 18, 5, 5, PAL.alabasterShade, MAT_MATTE, 'obelisk_sanctuary_plinth');
  c.addBox(15, 6, 15, 21, 16, 21, PAL.alabasterBright, MAT_MATTE, 'calendar_obelisk_lower');
  c.addBox(16, 16, 16, 20, 26, 20, PAL.alabasterBright, MAT_MATTE, 'calendar_obelisk_upper');
  c.addBox(17, 26, 17, 19, 32, 19, PAL.mudGoldLeaf, MAT_METAL, 'obelisk_pyramidion_apex');

  // Golden epochal calendar glyph bands & surrounding brass armillary meridian collar
  c.addBox(14, 11, 17, 22, 13, 19, PAL.mudGoldLeaf, MAT_METAL, 'epoch_calendar_glyph_band');
  c.addBox(17, 19, 15, 19, 24, 21, PAL.starGlow, MAT_METAL, 'obelisk_star_inlay');
  c.addSteppedOctagonalArmillaryFrameXY(18, 16, 17, 19, 4, PAL.orreryBrass, MAT_METAL, 'stepped_octagonal_armillary_frame');

  return c;
}

/**
 * 12. c4_as_staff_astral_cartographer_scribe (prop, HiredNpcStaffContractBase, 16x22x14 @ 0.05m)
 * Monastic mud-gold star-chart scribe hiring contract lectern with wax-sealed charter & brass seal.
 */
export function buildAstralCartographerScribePropRecipe() {
  const c = createScriptoriumVoxelCollector(16, 22, 14, {
    voxelSizeMeters: 0.05,
    baseMinY: 0,
  });

  // Grounded stepped alabaster & walnut contract podium base (y = 0..15)
  c.addOctagonalSlabY(0, 2, 8, 7, 6, 5, PAL.plinthMid, MAT_MATTE, 'contract_podium_base');
  c.addBox(5, 2, 5, 11, 15, 9, PAL.walnutDark, MAT_MATTE, 'contract_pedestal_column');
  c.addBox(7, 6, 9, 9, 12, 10, PAL.mudGoldLeaf, MAT_METAL, 'guild_charter_crest');

  // Top contract desk tray, unrolled wax-sealed vellum charter scroll, brass seal stamp & silver quill
  c.addBox(2, 15, 3, 14, 17, 11, PAL.walnutMid, MAT_MATTE, 'contract_desk_tray');
  c.addBox(4, 17, 4, 11, 18, 10, PAL.vellumCream, MAT_MATTE, 'hiring_charter_vellum');
  c.addBox(4, 17, 3, 11, 19, 4, PAL.vellumCream, MAT_MATTE, 'charter_scroll_roll');
  c.addBox(8, 18, 8, 10, 19, 10, PAL.waxCrimson, MAT_MATTE, 'crimson_wax_seal');
  c.addBox(12, 17, 5, 13, 20, 6, PAL.orreryBrass, MAT_METAL, 'brass_guild_signet');
  c.addBox(12, 17, 8, 13, 22, 9, PAL.meteorSilver, MAT_METAL, 'silver_contract_quill');

  return c;
}

export const SCRIPTORIUM_RECIPE_MAP = Object.freeze({
  c4_as_bld_celestial_sundial_scriptorium: buildCelestialSundialScriptoriumRecipe,
  c4_as_lab_starfall_resonator_vault: buildStarfallResonatorVaultRecipe,
  c4_as_furn_illuminated_vellum_copyist_desk: buildIlluminatedVellumCopyistDeskRecipe,
  c4_as_furn_meteor_sand_clepsydra_stand: buildMeteorSandClepsydraStandRecipe,
  c4_as_garment_silver_thread_monastic_cowl: buildSilverThreadMonasticCowlRecipe,
  c4_as_garment_pleated_midnight_tabard_skirt: buildPleatedMidnightTabardSkirtRecipe,
  c4_as_wep_astrolabe_censer_flail_mace: buildAstrolabeCenserFlailMaceRecipe,
  c4_as_inst_hanging_meteoric_tubular_chimes: buildHangingMeteoricTubularChimesRecipe,
  c4_as_dish_osmanthus_crystal_mooncake_tray: buildOsmanthusCrystalMooncakeTrayRecipe,
  c4_as_dish_chamomile_star_anise_herbal_infusion: buildChamomileStarAniseHerbalInfusionRecipe,
  c4_as_wonder_fallen_star_obelisk_crater: buildFallenStarObeliskCraterRecipe,
  c4_as_staff_astral_cartographer_scribe: buildAstralCartographerScribePropRecipe,
});
