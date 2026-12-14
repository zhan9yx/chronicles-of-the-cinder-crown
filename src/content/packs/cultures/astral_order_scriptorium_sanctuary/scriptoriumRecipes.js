/**
 * @file src/content/packs/cultures/astral_order_scriptorium_sanctuary/scriptoriumRecipes.js
 * Bespoke V2 micro-voxel & Baked-AO sculptural recipes for all 12 assets in
 * `pack_c4_culture_astral_order_scriptorium_sanctuary` (Resculpt Wave R2-10g).
 *
 * Enforces:
 * - Buildings (`voxelSizeMeters: 0.12m`, `4,500-13,500v`): zero wall noise, full-height
 *   `sculptPitchedGableRoof`, 2-voxel recessed lancet windows (`sculptRecessedWindow`),
 *   `doorClearWidthM >= 1.80m`, `-2.5m` / `-2.4m` foundation skirts, >= 10-layer relief.
 * - Furnishings (`0.030-0.032m`, `900-4,200v`): diagonal leg braces, drawer pulls,
 *   illuminated vellum codex & star-sand clepsydra micro-props.
 * - Garments (`0.022-0.025m`, `650-2,400v`): 1-voxel `sculptThinMembrane` shoulder mantle,
 *   liripipe hood tail, pleated skirt & embroidered star-chart tabard streamers.
 * - Scepter Mace (`0.016m`, `sculptTaperedBlade`), Tubular Chimes (`0.018m`), Single-DC
 *   Refectory Delicacies (`0.015-0.016m`, `<= 2,200v`), Fallen-Star Crater Obelisk Wonder
 *   (`0.034m`, `800-4,800v`), and Scribe Contract Podium (`0.022m`, `800-3,200v`).
 */

import {
  DYE_FIXED,
  DYE_PRIMARY,
  DYE_SECONDARY,
  createScriptoriumCanvas,
} from './scriptoriumVoxelMesher.js';

const MAT_MATTE = 0;
const MAT_METAL = 1;

const PAL = Object.freeze({
  plinthDeep: 0x393d4a,
  plinthDark: 0x474c5c,
  plinthMid: 0x5c6273,
  plinthQuoin: 0x7a8196,
  cavernBasalt: 0x313542,
  alabasterBright: 0xe8e5dd,
  alabasterShade: 0xcfcbbd,
  alabasterTrim: 0xb8b3a4,
  walnutDark: 0x4a3b32,
  walnutMid: 0x695346,
  walnutLight: 0x856a59,
  slateRoofMain: 0x485063,
  slateRoofDark: 0x383e4f,
  mudGoldLeaf: 0xdbae4b,
  orreryBrass: 0xc9a24b,
  agedBronze: 0x8f6f33,
  meteorIron: 0x424857,
  meteorSilver: 0xbad2eb,
  meteorGlass: 0xb8e6fc,
  starGlow: 0xffe89c,
  monasticIndigo: 0x2f375e,
  vellumCream: 0xefe3ba,
  waxCrimson: 0xa12e29,
  lapisPigment: 0x2d5aa8,
  velvetTeal: 0x264e59,
});

/**
 * 1. c4_as_bld_celestial_sundial_scriptorium (building, courtyard_compound)
 * voxelSizeMeters = 0.12m, baseMinY = -2.5m (skirtTop = 21 => 2.52m skirt), doorClearWidthM = 1.92m (16 voxels).
 */
export function buildCelestialSundialScriptoriumRecipe(ctx = {}) {
  const c = createScriptoriumCanvas(66, 78, 64, {
    voxelSizeMeters: 0.12,
    baseMinY: -2.5,
    ctx,
  });
  const skirtTop = 21; // y = 0..21 -> -2.50m .. +0.02m

  // 1. -2.5m 4-wing courtyard masonry foundation plinth & front entry stair flight (`y = 0..21`)
  c.box(6, 0, 6, 59, 13, 55, PAL.plinthDeep, MAT_MATTE, 'courtyard_foundation_skirt');
  c.box(7, 14, 7, 58, skirtTop - 1, 54, PAL.plinthDark, MAT_MATTE, 'courtyard_foundation_mid');
  c.box(6, skirtTop, 6, 59, skirtTop, 55, PAL.plinthMid, MAT_MATTE, 'courtyard_paved_plinth');
  c.box(23, 0, 55, 42, skirtTop - 2, 61, PAL.plinthDark, MAT_MATTE, 'gatehouse_stair_skirt');
  c.box(24, skirtTop - 1, 55, 41, skirtTop, 59, PAL.plinthQuoin, MAT_MATTE, 'gatehouse_entry_stairs');

  const wy0 = skirtTop + 1; // 22

  // 2. Rear two-story mud-gold illumination principal hall (`x = 9..56, z = 8..24, y = 22..51`)
  const hallTop = skirtTop + 30; // 51
  c.box(9, wy0, 8, 56, hallTop, 24, PAL.alabasterBright, MAT_MATTE, 'rear_scriptorium_hall');
  c.box(8, wy0, 7, 57, wy0 + 1, 25, PAL.alabasterShade, MAT_MATTE, 'rear_hall_watertable');
  c.box(8, skirtTop + 15, 7, 57, skirtTop + 16, 25, PAL.walnutDark, MAT_MATTE, 'rear_hall_belt');
  c.box(7, hallTop, 6, 58, hallTop, 26, PAL.walnutDark, MAT_MATTE, 'rear_hall_eave_plate');
  for (const qx of [8, 56]) {
    c.box(qx, wy0 + 2, 7, qx + 1, hallTop - 1, 8, PAL.plinthQuoin, MAT_MATTE, 'ashlar_quoin');
    c.box(qx, wy0 + 2, 24, qx + 1, hallTop - 1, 25, PAL.plinthQuoin, MAT_MATTE, 'ashlar_quoin');
  }
  // Open courtyard sanctuary portal into rear illumination hall (`x = 27..38`)
  c.clearBox(27, wy0, 19, 38, wy0 + 13, 26);
  c.box(27, wy0, 19, 38, wy0, 24, PAL.walnutDark, MAT_MATTE, 'hall_threshold');
  c.box(26, wy0 + 14, 24, 39, wy0 + 15, 26, PAL.alabasterTrim, MAT_MATTE, 'hall_portal_arch');

  // 3. West & East cloister copyist galleries (`z = 24..46, y = 22..39`)
  const wingTop = skirtTop + 18; // 39
  c.box(9, wy0, 24, 19, wingTop, 46, PAL.alabasterShade, MAT_MATTE, 'west_cloister_gallery');
  c.box(8, wingTop, 23, 20, wingTop, 47, PAL.walnutDark, MAT_MATTE, 'west_wing_plate');
  c.box(46, wy0, 24, 56, wingTop, 46, PAL.alabasterShade, MAT_MATTE, 'east_cloister_gallery');
  c.box(45, wingTop, 23, 57, wingTop, 47, PAL.walnutDark, MAT_MATTE, 'east_wing_plate');

  // 4. Front courtyard screen wall & pointed-arch gatehouse (`z = 46..53, y = 22..38`)
  const gateTop = skirtTop + 17; // 38
  c.box(9, wy0, 46, 56, gateTop, 53, PAL.alabasterBright, MAT_MATTE, 'front_gatehouse_wall');
  c.box(8, wy0, 45, 57, wy0 + 1, 54, PAL.alabasterShade, MAT_MATTE, 'gatehouse_plinth');
  c.box(22, wy0, 45, 43, gateTop + 3, 54, PAL.alabasterShade, MAT_MATTE, 'gatehouse_pavilion');
  c.box(21, gateTop + 3, 44, 44, gateTop + 3, 55, PAL.walnutDark, MAT_MATTE, 'gatehouse_plate');

  // Carve unobstructed 1.92m wide (`16` voxels @ 0.12m: `x = 25..40`) x 2.64m tall main portal into courtyard
  c.clearBox(25, wy0, 44, 40, wy0 + 17, 56);
  c.box(25, wy0, 45, 40, wy0, 54, PAL.plinthQuoin, MAT_MATTE, 'gate_threshold');
  // Gatehouse signboard & twin brass star-lanterns
  c.box(30, gateTop + 1, 54, 35, gateTop + 2, 55, PAL.mudGoldLeaf, MAT_METAL, 'gatehouse_gilded_crest');
  for (const lx of [23, 42]) {
    c.box(lx, wy0 + 11, 54, lx, wy0 + 13, 55, PAL.starGlow, MAT_METAL, 'gate_lantern');
  }

  // 5. 2-voxel recessed lancet meteor-glass windows across all 4 exterior & courtyard facades
  for (const wx of [17, 32, 48]) {
    c.recessedWindow({
      axis: 'z',
      sign: 1,
      wallCoord: 24,
      uCenter: wx,
      yBottom: wy0 + 18,
      width: 4,
      height: 8,
      frameColor: PAL.walnutDark,
      glassColor: wx === 32 ? PAL.starGlow : PAL.meteorGlass,
      shutterColor: null,
      frameSlot: MAT_MATTE,
      glassSlot: MAT_METAL,
    });
    c.recessedWindow({
      axis: 'z',
      sign: -1,
      wallCoord: 8,
      uCenter: wx,
      yBottom: wy0 + 17,
      width: 4,
      height: 8,
      frameColor: PAL.walnutDark,
      glassColor: PAL.meteorGlass,
      shutterColor: PAL.slateRoofMain,
      frameSlot: MAT_MATTE,
      glassSlot: MAT_METAL,
    });
  }
  for (const wx of [15, 50]) {
    c.recessedWindow({
      axis: 'z',
      sign: 1,
      wallCoord: 53,
      uCenter: wx,
      yBottom: wy0 + 5,
      width: 4,
      height: 7,
      frameColor: PAL.walnutDark,
      glassColor: PAL.starGlow,
      shutterColor: PAL.slateRoofMain,
      frameSlot: MAT_MATTE,
      glassSlot: MAT_METAL,
    });
  }
  for (const wz of [31, 40]) {
    c.recessedWindow({
      axis: 'x',
      sign: -1,
      wallCoord: 9,
      uCenter: wz,
      yBottom: wy0 + 5,
      width: 4,
      height: 7,
      frameColor: PAL.walnutDark,
      glassColor: PAL.meteorGlass,
      shutterColor: null,
      frameSlot: MAT_MATTE,
      glassSlot: MAT_METAL,
    });
    c.recessedWindow({
      axis: 'x',
      sign: 1,
      wallCoord: 56,
      uCenter: wz,
      yBottom: wy0 + 5,
      width: 4,
      height: 7,
      frameColor: PAL.walnutDark,
      glassColor: PAL.meteorGlass,
      shutterColor: null,
      frameSlot: MAT_MATTE,
      glassSlot: MAT_METAL,
    });
  }

  // 6. True full-height overhanging pitched gable roofs (`sculptPitchedGableRoof`) across all wings
  c.pitchedRoof({
    x0: 9,
    x1: 56,
    yBase: hallTop + 1,
    z0: 8,
    z1: 24,
    overhang: 2,
    pitchSlope: 0.72,
    ridgeAlongZ: false,
    shinglePrimary: PAL.slateRoofMain,
    shingleSecondary: PAL.slateRoofDark,
    trimColor: PAL.walnutDark,
    gableFillColor: PAL.alabasterBright,
    roofSlot: MAT_MATTE,
    wallSlot: MAT_MATTE,
    trimSlot: MAT_MATTE,
  });
  c.box(31, hallTop + 8, 15, 34, hallTop + 13, 17, PAL.mudGoldLeaf, MAT_METAL, 'almanac_roof_finial');

  c.pitchedRoof({
    x0: 9,
    x1: 19,
    yBase: wingTop + 1,
    z0: 24,
    z1: 46,
    overhang: 1,
    pitchSlope: 0.7,
    ridgeAlongZ: true,
    shinglePrimary: PAL.slateRoofMain,
    shingleSecondary: PAL.slateRoofDark,
    trimColor: PAL.walnutDark,
    gableFillColor: PAL.alabasterShade,
  });
  c.pitchedRoof({
    x0: 46,
    x1: 56,
    yBase: wingTop + 1,
    z0: 24,
    z1: 46,
    overhang: 1,
    pitchSlope: 0.7,
    ridgeAlongZ: true,
    shinglePrimary: PAL.slateRoofMain,
    shingleSecondary: PAL.slateRoofDark,
    trimColor: PAL.walnutDark,
    gableFillColor: PAL.alabasterShade,
  });
  c.pitchedRoof({
    x0: 22,
    x1: 43,
    yBase: gateTop + 4,
    z0: 45,
    z1: 54,
    overhang: 1,
    pitchSlope: 0.65,
    ridgeAlongZ: false,
    shinglePrimary: PAL.slateRoofMain,
    shingleSecondary: PAL.slateRoofDark,
    trimColor: PAL.walnutDark,
    gableFillColor: PAL.alabasterShade,
  });

  // 7. Central courtyard alabaster pedestal & brass equatorial sundial (`stepped_octagonal_armillary_frame`)
  c.octagonSlab(32, 35, 5, 5, 2, wy0, wy0 + 2, PAL.alabasterShade, MAT_MATTE, 'sundial_courtyard_pedestal');
  c.octagonSlab(32, 35, 3, 3, 1, wy0 + 3, wy0 + 5, PAL.alabasterBright, MAT_MATTE, 'sundial_upper_plinth');
  c.box(31, wy0 + 6, 34, 33, wy0 + 13, 36, PAL.agedBronze, MAT_METAL, 'sundial_gnomon_axle');
  c.armillaryFrameXY(32, wy0 + 10, 34, 36, 4, PAL.orreryBrass, MAT_METAL, 'stepped_octagonal_armillary_frame');
  c.set(32, wy0 + 14, 35, PAL.mudGoldLeaf, MAT_METAL, 'sundial_apex_star');

  return c;
}

/**
 * 2. c4_as_lab_starfall_resonator_vault (building, SubterraneanSparseEnclaveBase)
 * voxelSizeMeters = 0.12m, baseMinY = -2.4m (skirtTop = 20 => 2.40m exact), doorClearWidthM = 1.92m (16 voxels).
 */
export function buildStarfallResonatorVaultRecipe(ctx = {}) {
  const c = createScriptoriumCanvas(60, 74, 58, {
    voxelSizeMeters: 0.12,
    baseMinY: -2.4,
    ctx,
  });
  const skirtTop = 20; // 20 * 0.12 = 2.40m exact

  // 1. -2.4m Stratum-3 basalt bedrock & karst-cistern causeway foundation (`y = 0..20`)
  c.box(7, 0, 8, 52, 12, 44, PAL.cavernBasalt, MAT_MATTE, 'karst_bedrock_skirt');
  c.box(8, 13, 9, 51, skirtTop - 1, 43, PAL.plinthDeep, MAT_MATTE, 'vault_stone_plinth');
  c.box(7, skirtTop, 8, 52, skirtTop, 44, PAL.plinthMid, MAT_MATTE, 'vault_terrace_deck');

  // Front karst spring cistern causeway bridge & glowing subterranean spring pools (`z = 44..53`)
  c.box(20, 0, 44, 39, skirtTop, 53, PAL.plinthQuoin, MAT_MATTE, 'karst_cistern_crossing_bridge');
  c.box(20, skirtTop + 1, 45, 21, skirtTop + 3, 52, PAL.alabasterTrim, MAT_MATTE, 'bridge_parapet');
  c.box(38, skirtTop + 1, 45, 39, skirtTop + 3, 52, PAL.alabasterTrim, MAT_MATTE, 'bridge_parapet');
  c.box(10, 0, 44, 20, 12, 50, PAL.cavernBasalt, MAT_MATTE, 'cistern_basin');
  c.box(39, 0, 44, 49, 12, 50, PAL.cavernBasalt, MAT_MATTE, 'cistern_basin');
  c.box(11, 13, 44, 19, 14, 49, PAL.meteorGlass, MAT_METAL, 'subterranean_spring_pool');
  c.box(40, 13, 44, 48, 14, 49, PAL.meteorGlass, MAT_METAL, 'subterranean_spring_pool');

  // 2. Two-story sunken alabaster & basalt hermitage sanctuary (`x = 13..46, z = 13..40, y = 21..45`)
  const wy0 = skirtTop + 1; // 21
  const wy1 = skirtTop + 25; // 45
  c.box(13, wy0, 13, 46, wy1, 40, PAL.alabasterShade, MAT_MATTE, 'hermitage_vault_walls');
  c.box(12, wy0, 12, 47, wy0 + 2, 41, PAL.plinthDark, MAT_MATTE, 'vault_watertable');
  c.box(12, skirtTop + 13, 12, 47, skirtTop + 14, 41, PAL.plinthQuoin, MAT_MATTE, 'vault_belt_course');
  c.box(11, wy1, 11, 48, wy1, 42, PAL.walnutDark, MAT_MATTE, 'vault_eave_plate');

  // Buttress pilasters along side walls for deep facade relief
  for (const bz of [19, 32]) {
    c.box(11, wy0 + 2, bz, 12, wy1 - 1, bz + 2, PAL.plinthQuoin, MAT_MATTE, 'side_buttress');
    c.box(47, wy0 + 2, bz, 48, wy1 - 1, bz + 2, PAL.plinthQuoin, MAT_MATTE, 'side_buttress');
  }

  // 3. Projecting south sanctuary porch (`sculptPitchedGableRoof`) & unobstructed 1.92m portal (`x = 22..37`)
  c.box(19, wy0, 41, 40, wy0 + 18, 45, PAL.alabasterBright, MAT_MATTE, 'porch_vestibule');
  c.box(18, wy0 + 18, 40, 41, wy0 + 18, 46, PAL.walnutDark, MAT_MATTE, 'porch_plate');
  c.pitchedRoof({
    x0: 19,
    x1: 40,
    yBase: wy0 + 19,
    z0: 40,
    z1: 45,
    overhang: 1,
    pitchSlope: 0.65,
    ridgeAlongZ: true,
    shinglePrimary: PAL.slateRoofMain,
    shingleSecondary: PAL.slateRoofDark,
    trimColor: PAL.walnutDark,
    gableFillColor: PAL.alabasterBright,
  });
  c.clearBox(22, wy0, 34, 37, wy0 + 16, 47);
  c.box(22, wy0, 34, 37, wy0, 44, PAL.plinthMid, MAT_MATTE, 'sanctuary_foyer_floor');
  c.box(28, wy0 + 21, 45, 31, wy0 + 23, 46, PAL.orreryBrass, MAT_METAL, 'porch_crest');
  for (const lx of [19, 40]) {
    c.box(lx, wy0 + 11, 45, lx, wy0 + 13, 46, PAL.starGlow, MAT_METAL, 'porch_star_lantern');
  }

  // 4. 2-voxel recessed star-glass windows on all 4 facades (`sculptRecessedWindow`)
  for (const wx of [16, 43]) {
    c.recessedWindow({
      axis: 'z',
      sign: 1,
      wallCoord: 40,
      uCenter: wx,
      yBottom: wy0 + 6,
      width: 4,
      height: 7,
      frameColor: PAL.walnutDark,
      glassColor: PAL.starGlow,
      shutterColor: null,
      frameSlot: MAT_MATTE,
      glassSlot: MAT_METAL,
    });
  }
  for (const wx of [21, 38]) {
    c.recessedWindow({
      axis: 'z',
      sign: -1,
      wallCoord: 13,
      uCenter: wx,
      yBottom: wy0 + 6,
      width: 4,
      height: 8,
      frameColor: PAL.walnutDark,
      glassColor: PAL.meteorGlass,
      shutterColor: PAL.plinthDark,
      frameSlot: MAT_MATTE,
      glassSlot: MAT_METAL,
    });
  }
  c.recessedWindow({
    axis: 'x',
    sign: -1,
    wallCoord: 13,
    uCenter: 26,
    yBottom: wy0 + 15,
    width: 5,
    height: 6,
    frameColor: PAL.walnutDark,
    glassColor: PAL.meteorGlass,
    shutterColor: null,
    frameSlot: MAT_MATTE,
    glassSlot: MAT_METAL,
  });
  c.recessedWindow({
    axis: 'x',
    sign: 1,
    wallCoord: 46,
    uCenter: 26,
    yBottom: wy0 + 15,
    width: 5,
    height: 6,
    frameColor: PAL.walnutDark,
    glassColor: PAL.meteorGlass,
    shutterColor: null,
    frameSlot: MAT_MATTE,
    glassSlot: MAT_METAL,
  });

  // 5. Four corner stepped meteor-crystal resonator monoliths fused into terrace plinth
  for (const [mx, mz] of [[7, 8], [49, 8], [7, 40], [49, 40]]) {
    c.box(mx, skirtTop + 1, mz, mx + 3, wy0 + 8, mz + 3, PAL.plinthDark, MAT_MATTE, 'resonator_socket');
    c.box(mx, wy0 + 9, mz, mx + 2, wy0 + 21, mz + 2, PAL.meteorGlass, MAT_METAL, 'meteor_shard_resonator');
    c.box(mx + 1, wy0 + 22, mz + 1, mx + 1, wy0 + 25, mz + 1, PAL.starGlow, MAT_METAL, 'resonator_tip');
  }

  // 6. Full-height overhanging pitched slate vault roof (`pitchSlope: 0.85` => 1-voxel 6-connected roof steps!) + brass tuning spire
  c.pitchedRoof({
    x0: 13,
    x1: 46,
    yBase: wy1 + 1,
    z0: 13,
    z1: 40,
    overhang: 2,
    pitchSlope: 0.85,
    ridgeAlongZ: true,
    shinglePrimary: PAL.slateRoofDark,
    shingleSecondary: PAL.slateRoofMain,
    trimColor: PAL.walnutDark,
    gableFillColor: PAL.alabasterShade,
  });
  c.box(28, wy1 + 14, 25, 31, wy1 + 22, 27, PAL.orreryBrass, MAT_METAL, 'resonator_tuning_spire');
  c.armillaryFrameXY(29, wy1 + 20, 25, 26, 3, PAL.mudGoldLeaf, MAT_METAL, 'spire_armillary_ring');

  return c;
}

/**
 * 3. c4_as_furn_illuminated_vellum_copyist_desk (furnishing, workbench_anvil, 2x1, vs = 0.032m)
 */
export function buildIlluminatedVellumCopyistDeskRecipe(ctx = {}) {
  const c = createScriptoriumCanvas(42, 38, 22, {
    voxelSizeMeters: 0.032,
    baseMinY: 0,
    ctx,
  });

  // Grounded walnut trestle skids, upright legs, diagonal knee braces & lower footrest stretcher
  c.box(3, 0, 3, 7, 2, 18, PAL.walnutDark, MAT_MATTE, 'desk_trestle_skid');
  c.box(34, 0, 3, 38, 2, 18, PAL.walnutDark, MAT_MATTE, 'desk_trestle_skid');
  c.box(4, 3, 5, 7, 22, 16, PAL.walnutDark, MAT_MATTE, 'desk_upright_leg');
  c.box(34, 3, 5, 37, 22, 16, PAL.walnutDark, MAT_MATTE, 'desk_upright_leg');
  c.box(8, 4, 9, 33, 6, 12, PAL.walnutMid, MAT_MATTE, 'copyist_footrest_bar');
  c.box(8, 13, 7, 11, 16, 14, PAL.walnutDark, MAT_MATTE, 'leg_knee_brace');
  c.box(30, 13, 7, 33, 16, 14, PAL.walnutDark, MAT_MATTE, 'leg_knee_brace');

  // Under-desk twin pigment & gold-leaf drawers with brass pull handles (+Z front)
  c.box(8, 16, 5, 33, 22, 16, PAL.walnutMid, MAT_MATTE, 'pigment_drawer_box');
  c.box(10, 17, 16, 19, 21, 17, PAL.walnutLight, MAT_MATTE, 'drawer_front_left');
  c.box(22, 17, 16, 31, 21, 17, PAL.walnutLight, MAT_MATTE, 'drawer_front_right');
  c.box(14, 19, 17, 15, 19, 18, PAL.orreryBrass, MAT_METAL, 'drawer_brass_pull');
  c.box(26, 19, 17, 27, 19, 18, PAL.orreryBrass, MAT_METAL, 'drawer_brass_pull');

  // Stepped sloped walnut writing lectern (`y = 23..28`) with brass book-stop ledge
  c.box(2, 23, 2, 39, 24, 19, PAL.walnutDark, MAT_MATTE, 'desk_base_board');
  c.box(3, 25, 3, 29, 26, 17, PAL.walnutMid, MAT_MATTE, 'sloped_writing_tier1');
  c.box(3, 27, 3, 29, 28, 11, PAL.walnutLight, MAT_MATTE, 'sloped_writing_tier2');
  c.box(3, 25, 18, 29, 26, 19, PAL.orreryBrass, MAT_METAL, 'book_stop_ledge');

  // Open illuminated vellum codex with mud-gold drop-cap, crimson rubric & lapis star diagram
  c.box(5, 27, 11, 26, 27, 17, PAL.vellumCream, MAT_MATTE, 'illuminated_vellum_lower');
  c.box(5, 29, 4, 26, 29, 11, PAL.vellumCream, MAT_MATTE, 'illuminated_vellum_upper');
  c.box(15, 27, 4, 16, 29, 17, PAL.walnutDark, MAT_MATTE, 'codex_spine_gutter');
  c.box(7, 30, 5, 10, 30, 8, PAL.mudGoldLeaf, MAT_METAL, 'gold_leaf_dropcap');
  c.box(18, 30, 5, 23, 30, 9, PAL.lapisPigment, MAT_MATTE, 'lapis_star_diagram');
  c.box(7, 28, 13, 13, 28, 15, PAL.waxCrimson, MAT_MATTE, 'crimson_rubric_lines');

  // Right-side sidecar tray: brass inkwell, 1-voxel goose-quill plume, gold-leaf box & candle holder
  c.box(31, 25, 5, 34, 28, 8, PAL.orreryBrass, MAT_METAL, 'brass_inkwell');
  c.connectedLine(33, 28, 6, 36, 36, 5, PAL.alabasterBright, MAT_MATTE, 'quill_shaft');
  c.thinMembrane(
    { x: 33, y: 30, z: 6 },
    { x: 36, y: 36, z: 5 },
    { x: 37, y: 32, z: 6 },
    { thickness: 1, steps: 10, slot: MAT_MATTE, color: PAL.alabasterBright, edgeColor: PAL.alabasterShade, partTag: 'goose_quill_plume' }
  );
  c.box(31, 25, 12, 36, 27, 16, PAL.mudGoldLeaf, MAT_METAL, 'gold_leaf_sheet_box');

  return c;
}

/**
 * 4. c4_as_furn_meteor_sand_clepsydra_stand (furnishing, display_shelf, 1x1, vs = 0.030m)
 */
export function buildMeteorSandClepsydraStandRecipe(ctx = {}) {
  const c = createScriptoriumCanvas(22, 46, 22, {
    voxelSizeMeters: 0.030,
    baseMinY: 0,
    ctx,
  });
  const cx = 11;
  const cz = 11;

  // Grounded stepped octagonal basalt & alabaster plinth (`y = 0..7`)
  c.octagonSlab(cx, cz, 9, 9, 3, 0, 2, PAL.plinthDeep, MAT_MATTE, 'clepsydra_stone_base');
  c.octagonSlab(cx, cz, 7, 7, 2, 3, 5, PAL.alabasterShade, MAT_MATTE, 'clepsydra_alabaster_plinth');
  c.octagonSlab(cx, cz, 8, 8, 3, 6, 7, PAL.orreryBrass, MAT_METAL, 'lower_brass_plate');

  // 4 stepped brass astronomical frame pillars (`y = 8..38`) with mid-height brace brackets
  for (const [px, pz] of [[4, 4], [17, 4], [4, 17], [17, 17]]) {
    c.box(px, 8, pz, px + 1, 38, pz + 1, PAL.orreryBrass, MAT_METAL, 'brass_frame_pillar');
  }

  // Lower tapered octagonal meteor-glass sand bulb + accumulated golden star-sand mound (`y = 8..21`)
  c.octagonSlab(cx, cz, 5, 5, 2, 8, 15, PAL.meteorGlass, MAT_METAL, 'lower_clepsydra_bulb');
  c.octagonSlab(cx, cz, 4, 4, 1, 16, 19, PAL.meteorGlass, MAT_METAL, 'lower_bulb_neck');
  c.octagonSlab(cx, cz, 3, 3, 1, 9, 13, PAL.mudGoldLeaf, MAT_METAL, 'accumulated_star_sand');

  // Central engraved octagonal armillary waist collar & falling star-sand stream (`y = 20..25`)
  c.octagonSlab(cx, cz, 8, 8, 3, 21, 23, PAL.agedBronze, MAT_METAL, 'stepped_octagonal_armillary_frame');
  c.box(cx - 1, 19, cz - 1, cx + 1, 26, cz + 1, PAL.starGlow, MAT_METAL, 'star_sand_orifice_stream');

  // Upper tapered octagonal meteor-glass sand bulb & top celestial dial crown (`y = 25..45`)
  c.octagonSlab(cx, cz, 4, 4, 1, 25, 28, PAL.meteorGlass, MAT_METAL, 'upper_bulb_neck');
  c.octagonSlab(cx, cz, 5, 5, 2, 29, 37, PAL.meteorGlass, MAT_METAL, 'upper_clepsydra_bulb');
  c.octagonSlab(cx, cz, 8, 8, 3, 38, 40, PAL.orreryBrass, MAT_METAL, 'clepsydra_upper_cap');
  c.octagonSlab(cx, cz, 4, 4, 1, 41, 42, PAL.alabasterBright, MAT_MATTE, 'upper_dial_ring');
  c.box(cx - 1, 43, cz - 1, cx + 1, 45, cz + 1, PAL.mudGoldLeaf, MAT_METAL, 'clepsydra_zenith_finial');

  return c;
}

/**
 * 5. c4_as_garment_silver_thread_monastic_cowl (garment, headwear_hat, vs = 0.022m, dual-dye)
 */
export function buildSilverThreadMonasticCowlRecipe(ctx = {}) {
  const c = createScriptoriumCanvas(20, 19, 20, {
    voxelSizeMeters: 0.022,
    baseMinY: 0,
    ctx,
  });

  // Grounded 1-voxel-edge pleated shoulder mantle (`y = 0..2`, bridged into neck collar at y = 2..4)
  c.octagonShell(10, 10, 8, 7, 3, 2, 0, 0, PAL.vellumCream, MAT_MATTE, 'mantle_embroidered_hem', DYE_SECONDARY, 1.08);
  c.octagonShell(10, 10, 8, 7, 3, 4, 1, 2, PAL.monasticIndigo, MAT_MATTE, 'cowl_shoulder_mantle', DYE_PRIMARY, 0.90);
  c.octagonSlab(10, 10, 5, 5, 2, 3, 4, PAL.monasticIndigo, MAT_MATTE, 'cowl_neck_gorget', DYE_PRIMARY, 0.82);

  // Draped contemplative cowl hood (`y = 5..15`) with hollow face opening on +Z
  c.octagonSlab(10, 9, 5, 6, 2, 5, 13, PAL.monasticIndigo, MAT_MATTE, 'cowl_draped_hood', DYE_PRIMARY, 1.0);
  c.octagonSlab(10, 8, 4, 4, 1, 14, 15, PAL.monasticIndigo, MAT_MATTE, 'cowl_crown_dome', DYE_PRIMARY, 1.12);
  c.clearBox(8, 6, 9, 12, 12, 16);

  // Silver-silk inner face brim piping (DYE_SECONDARY) + 1-voxel trailing liripipe hood tail (`sculptThinMembrane`)
  c.box(7, 13, 12, 13, 13, 14, PAL.alabasterBright, MAT_MATTE, 'silver_silk_hood_trim', DYE_SECONDARY, 1.14);
  c.box(7, 6, 13, 7, 12, 14, PAL.alabasterBright, MAT_MATTE, 'silver_silk_hood_trim', DYE_SECONDARY, 1.0);
  c.box(13, 6, 13, 13, 12, 14, PAL.alabasterBright, MAT_MATTE, 'silver_silk_hood_trim', DYE_SECONDARY, 1.0);
  c.connectedLine(10, 14, 4, 10, 6, 2, PAL.monasticIndigo, MAT_MATTE, 'liripipe_spine', DYE_PRIMARY);
  c.thinMembrane(
    { x: 9, y: 14, z: 4 },
    { x: 11, y: 14, z: 4 },
    { x: 10, y: 6, z: 2 },
    {
      thickness: 1,
      steps: 12,
      slot: MAT_MATTE,
      color: PAL.monasticIndigo,
      edgeColor: PAL.alabasterBright,
      dyeRole: DYE_PRIMARY,
      edgeDyeRole: DYE_SECONDARY,
      shadeFactor: 0.86,
      edgeShadeFactor: 1.05,
      partTag: 'cowl_liripipe_tail',
    }
  );

  // Fixed sterling-silver Polaris throat brooch & brow star pin (`MAT_METAL`, `DYE_FIXED`)
  c.box(9, 2, 15, 11, 4, 16, PAL.meteorSilver, MAT_METAL, 'silver_throat_clasp', DYE_FIXED);
  c.set(10, 3, 16, PAL.mudGoldLeaf, MAT_METAL, 'clasp_gold_center', DYE_FIXED);
  c.box(9, 14, 12, 11, 15, 13, PAL.meteorSilver, MAT_METAL, 'brow_silver_star_pin', DYE_FIXED);

  return c;
}

/**
 * 6. c4_as_garment_pleated_midnight_tabard_skirt (garment, lower_outfit, vs = 0.025m, dual-dye)
 */
export function buildPleatedMidnightTabardSkirtRecipe(ctx = {}) {
  const c = createScriptoriumCanvas(20, 24, 16, {
    voxelSizeMeters: 0.025,
    baseMinY: 0,
    ctx,
  });

  // Grounded left & right pleated divided monastic skirt legs (`y = 0..16`, hollow ankle cuffs) + cinched waist yoke
  for (const lx of [6, 13]) {
    c.octagonShell(lx, 8, 3, 3, 1, 1, 0, 1, PAL.vellumCream, MAT_MATTE, 'skirt_hem_piping', DYE_SECONDARY, 1.05);
    c.octagonSlab(lx, 8, 3, 3, 1, 2, 16, PAL.monasticIndigo, MAT_MATTE, 'pleated_skirt_leg', DYE_PRIMARY, 1.0);
    // Vertical side box-pleat flute
    const outerX = lx < 10 ? lx - 3 : lx + 3;
    c.box(outerX, 3, 7, outerX, 15, 9, PAL.monasticIndigo, MAT_MATTE, 'side_pleat_flute', DYE_PRIMARY, 0.80);
  }
  c.octagonSlab(10, 8, 6, 4, 2, 17, 20, PAL.monasticIndigo, MAT_MATTE, 'skirt_waist_yoke', DYE_PRIMARY, 0.88);
  c.octagonShell(10, 8, 6, 4, 2, 1, 21, 22, PAL.vellumCream, MAT_MATTE, 'waist_girdle_band', DYE_SECONDARY, 1.0);

  // 1-voxel-thin embroidered star-chart front & rear tabard streamers (`sculptThinMembrane`, `thickness: 1`)
  c.thinMembrane(
    { x: 7, y: 18, z: 12 },
    { x: 13, y: 18, z: 12 },
    { x: 10, y: 2, z: 12 },
    {
      thickness: 1,
      steps: 16,
      slot: MAT_MATTE,
      color: PAL.vellumCream,
      edgeColor: PAL.monasticIndigo,
      dyeRole: DYE_SECONDARY,
      edgeDyeRole: DYE_PRIMARY,
      shadeFactor: 1.06,
      edgeShadeFactor: 1.15,
      partTag: 'front_star_tabard',
    }
  );
  c.thinMembrane(
    { x: 7, y: 18, z: 4 },
    { x: 13, y: 18, z: 4 },
    { x: 10, y: 3, z: 4 },
    {
      thickness: 1,
      steps: 16,
      slot: MAT_MATTE,
      color: PAL.vellumCream,
      edgeColor: PAL.monasticIndigo,
      dyeRole: DYE_SECONDARY,
      edgeDyeRole: DYE_PRIMARY,
      shadeFactor: 0.96,
      edgeShadeFactor: 0.85,
      partTag: 'rear_star_tabard',
    }
  );

  // Fixed gilded-brass octagonal astrolabe belt buckle, golden constellation glyph & hem plumb-bob (`MAT_METAL`)
  c.box(8, 19, 12, 12, 22, 13, PAL.orreryBrass, MAT_METAL, 'astrolabe_waist_buckle', DYE_FIXED);
  c.set(10, 20, 13, PAL.meteorSilver, MAT_METAL, 'buckle_star_core', DYE_FIXED);
  c.box(9, 10, 12, 11, 13, 13, PAL.mudGoldLeaf, MAT_METAL, 'tabard_constellation_glyph', DYE_FIXED);
  c.box(9, 2, 12, 11, 3, 13, PAL.orreryBrass, MAT_METAL, 'hem_brass_plumb', DYE_FIXED);

  return c;
}

/**
 * 7. c4_as_wep_astrolabe_censer_flail_mace (weapon_tool, vs = 0.016m, `sculptTaperedBlade` flanges)
 */
export function buildAstrolabeCenserFlailMaceRecipe(ctx = {}) {
  const c = createScriptoriumCanvas(18, 52, 18, {
    voxelSizeMeters: 0.016,
    baseMinY: 0,
    ctx,
  });
  const cx = 9;
  const cz = 9;

  // Grounded octagonal brass spike pommel & indigo-leather wrapped walnut scepter shaft (`y = 0..29`)
  c.box(cx - 1, 0, cz - 1, cx + 1, 3, cz + 1, PAL.orreryBrass, MAT_METAL, 'scepter_pommel');
  c.octagonSlab(cx, cz, 2, 2, 1, 4, 5, PAL.meteorSilver, MAT_METAL, 'pommel_collar');
  c.box(cx - 1, 6, cz - 1, cx + 1, 28, cz + 1, PAL.walnutDark, MAT_MATTE, 'mace_haft_core');
  for (let y = 9; y <= 21; y += 3) {
    c.box(cx - 2, y, cz - 2, cx + 2, y + 1, cz + 2, PAL.monasticIndigo, MAT_MATTE, 'leather_grip_wrap');
  }
  c.octagonSlab(cx, cz, 4, 4, 1, 28, 30, PAL.orreryBrass, MAT_METAL, 'censer_handguard_collar');

  // Pierced octagonal armillary brass censer cage, glowing star-incense ember core & tapered mace flanges (`y = 31..51`)
  c.box(cx - 1, 31, cz - 1, cx + 1, 47, cz + 1, PAL.agedBronze, MAT_METAL, 'censer_central_spindle');
  c.armillaryFrameXY(cx, 39, cz - 1, cz + 1, 5, PAL.orreryBrass, MAT_METAL, 'stepped_octagonal_armillary_frame');
  c.box(cx - 1, 34, cz - 5, cx + 1, 44, cz + 5, PAL.orreryBrass, MAT_METAL, 'censer_meridian_flange');
  c.box(cx - 2, 37, cz - 2, cx + 2, 41, cz + 2, PAL.starGlow, MAT_METAL, 'star_incense_ember_core');

  // Tapered flanged crown spike at mace apex (`sculptTaperedBlade`, `y = 43..51`)
  c.taperedBlade({
    cx,
    cz,
    yStart: 43,
    yTip: 51,
    baseHalfW: 3,
    edgeColor: PAL.meteorSilver,
    coreColor: PAL.orreryBrass,
    fullerColor: PAL.agedBronze,
    slot: MAT_METAL,
    partTag: 'mace_apex_blade_finial',
  });

  return c;
}

/**
 * 8. c4_as_inst_hanging_meteoric_tubular_chimes (weapon_tool / instrument, vs = 0.018m)
 */
export function buildHangingMeteoricTubularChimesRecipe(ctx = {}) {
  const c = createScriptoriumCanvas(28, 28, 16, {
    voxelSizeMeters: 0.018,
    baseMinY: 0,
    ctx,
  });

  // Grounded carved walnut trestle base skids with brass corner shoes & lower felt damper crossbar (`y = 0..4`)
  c.box(2, 0, 3, 5, 2, 12, PAL.walnutDark, MAT_MATTE, 'chime_frame_skid');
  c.box(22, 0, 3, 25, 2, 12, PAL.walnutDark, MAT_MATTE, 'chime_frame_skid');
  c.box(2, 0, 3, 3, 1, 4, PAL.orreryBrass, MAT_METAL, 'brass_skid_shoe');
  c.box(24, 0, 11, 25, 1, 12, PAL.orreryBrass, MAT_METAL, 'brass_skid_shoe');
  c.box(4, 2, 7, 23, 4, 9, PAL.walnutMid, MAT_MATTE, 'lower_damper_crossbar');

  // Twin fluted sterling-silver uprights & stepped astronomical top arch crossbeam (`y = 3..27`)
  c.box(3, 3, 7, 5, 24, 9, PAL.meteorSilver, MAT_METAL, 'silver_frame_pillar');
  c.box(22, 3, 7, 24, 24, 9, PAL.meteorSilver, MAT_METAL, 'silver_frame_pillar');
  c.box(6, 4, 7, 7, 6, 9, PAL.orreryBrass, MAT_METAL, 'pillar_knee_brace');
  c.box(20, 4, 7, 21, 6, 9, PAL.orreryBrass, MAT_METAL, 'pillar_knee_brace');
  c.box(2, 23, 6, 25, 25, 10, PAL.orreryBrass, MAT_METAL, 'chime_hanging_crossbeam');
  c.box(9, 25, 7, 18, 26, 9, PAL.walnutDark, MAT_MATTE, 'arch_crest_plinth');
  c.box(12, 26, 7, 15, 27, 9, PAL.mudGoldLeaf, MAT_METAL, 'arch_star_crest');

  // 7 graduated meteoric-iron & veinsilver tubular chimes suspended from crossbeam (6-connected at y = 23!)
  const tubeXs = [6, 8, 10, 13, 16, 18, 20];
  const tubeBottomYs = [6, 7, 8, 9, 10, 11, 12];
  for (let i = 0; i < tubeXs.length; i += 1) {
    const tx = tubeXs[i];
    const col = (i & 1) === 0 ? PAL.meteorSilver : PAL.meteorGlass;
    c.box(tx, tubeBottomYs[i], 7, tx + 1, 23, 9, col, MAT_METAL, 'meteoric_tubular_chime');
    c.box(tx, 22, 7, tx + 1, 22, 9, PAL.meteorIron, MAT_METAL, 'chime_suspension_collar');
  }

  // Twin brass chime mallets resting on lower damper crossbar clips
  c.box(7, 4, 9, 12, 5, 10, PAL.walnutLight, MAT_MATTE, 'mallet_handle');
  c.box(11, 4, 10, 12, 5, 11, PAL.orreryBrass, MAT_METAL, 'brass_chime_mallet');
  c.box(15, 4, 9, 20, 5, 10, PAL.walnutLight, MAT_MATTE, 'mallet_handle');
  c.box(15, 4, 10, 16, 5, 11, PAL.orreryBrass, MAT_METAL, 'brass_chime_mallet');

  return c;
}

/**
 * 9. c4_as_dish_osmanthus_crystal_mooncake_tray (dish_tableware, singleBatch = true, 1 DC, vs = 0.016m, <= 2200v)
 */
export function buildOsmanthusCrystalMooncakeTrayRecipe(ctx = {}) {
  const c = createScriptoriumCanvas(22, 11, 22, {
    voxelSizeMeters: 0.016,
    baseMinY: 0,
    singleBatch: true,
    ctx,
  });

  const snowSkinCyan = 0xdcf2f7;
  const snowSkinShade = 0xb8dce6;
  const bakedGoldCake = 0xd99b38;
  const bakedCrust = 0xb87b24;
  const osmanthusSyrup = 0xf5c842;

  // Footed octagonal midnight-indigo porcelain star platter with gilded rim & resting brass pastry fork
  c.octagonSlab(11, 11, 6, 6, 2, 0, 0, PAL.plinthDark, 0, 'indigo_platter_foot');
  c.octagonSlab(11, 11, 9, 9, 3, 1, 2, PAL.monasticIndigo, 0, 'octagonal_platter');
  c.octagonShell(11, 11, 10, 10, 3, 2, 3, 3, PAL.mudGoldLeaf, 0, 'gilded_star_platter_rim');
  c.box(17, 3, 5, 18, 3, 16, PAL.orreryBrass, 0, 'brass_pastry_fork');

  // 4 embossed constellation snow-skin & golden mooncakes with osmanthus honey crown (`y = 3..7`)
  const cakes = [
    [5, 5, snowSkinCyan, snowSkinShade],
    [11, 5, bakedGoldCake, bakedCrust],
    [5, 11, bakedGoldCake, bakedCrust],
    [11, 11, snowSkinCyan, snowSkinShade],
  ];
  for (const [mx, mz, topCol, sideCol] of cakes) {
    c.box(mx, 3, mz, mx + 4, 5, mz + 4, sideCol, 0, 'constellation_mooncake');
    c.box(mx + 1, 6, mz + 1, mx + 3, 6, mz + 3, topCol, 0, 'mooncake_star_stamp');
    c.set(mx + 2, 7, mz + 2, osmanthusSyrup, 0, 'osmanthus_syrup_crest');
  }

  return c;
}

/**
 * 10. c4_as_dish_chamomile_star_anise_herbal_infusion (dish_tableware, singleBatch = true, 1 DC, vs = 0.015m, <= 2200v)
 */
export function buildChamomileStarAniseHerbalInfusionRecipe(ctx = {}) {
  const c = createScriptoriumCanvas(20, 15, 20, {
    voxelSizeMeters: 0.015,
    baseMinY: 0,
    singleBatch: true,
    ctx,
  });
  const cx = 10;
  const cz = 10;
  const muttonFatJade = 0xf2f0e6;
  const jadeShadow = 0xd4d0c1;
  const chamomileTea = 0xebb838;
  const chamomilePetal = 0xfaf7eb;
  const starAnisePod = 0x6e3b22;

  // Carved walnut tea-boat saucer + footed octagonal white-jade gaiwan bowl
  c.octagonSlab(cx, cz, 8, 8, 3, 0, 1, PAL.walnutDark, 0, 'walnut_gaiwan_saucer');
  c.octagonSlab(cx, cz, 7, 7, 2, 1, 1, PAL.walnutMid, 0, 'saucer_inner_ring');
  c.octagonSlab(cx, cz, 4, 4, 1, 2, 3, jadeShadow, 0, 'white_jade_gaiwan_foot');
  c.octagonSlab(cx, cz, 6, 6, 2, 4, 8, muttonFatJade, 0, 'octagonal_white_jade_gaiwan');
  c.octagonShell(cx, cz, 7, 7, 2, 2, 9, 9, muttonFatJade, 0, 'gaiwan_flared_lip');

  // Golden glacier-snow chamomile infusion, floating chamomile blossoms & whole star-anise pod
  c.octagonSlab(cx, cz, 6, 6, 2, 8, 8, chamomileTea, 0, 'chamomile_snow_infusion');
  c.box(7, 9, 7, 8, 9, 8, chamomilePetal, 0, 'floating_chamomile_blossom');
  c.box(10, 9, 11, 11, 9, 12, chamomilePetal, 0, 'floating_chamomile_blossom');
  c.box(8, 9, 10, 10, 9, 11, starAnisePod, 0, 'whole_star_anise_pod');

  // Tilted white-jade gaiwan lid with gilded finial resting against right rim (`x = 13..17, y = 8..13`)
  c.box(13, 8, 7, 16, 11, 13, muttonFatJade, 0, 'tilted_jade_gaiwan_lid');
  c.box(15, 11, 9, 17, 13, 11, PAL.mudGoldLeaf, 0, 'gaiwan_lid_knob');

  return c;
}

/**
 * 11. c4_as_wonder_fallen_star_obelisk_crater (biome_wonder, vs = 0.034m <= 0.035m prop ceiling, 800-4,800v)
 */
export function buildFallenStarObeliskCraterRecipe(ctx = {}) {
  const c = createScriptoriumCanvas(54, 62, 54, {
    voxelSizeMeters: 0.034,
    baseMinY: 0,
    ctx,
  });
  const cx = 27;
  const cz = 27;

  // Grounded vitrified impact crater bedrock, raised octagonal rim & sunken fused-glass basin (`y = 0..8`)
  c.octagonSlab(cx, cz, 24, 24, 8, 0, 2, PAL.cavernBasalt, MAT_MATTE, 'crater_bedrock_plate');
  c.octagonShell(cx, cz, 23, 23, 8, 5, 3, 7, PAL.plinthDark, MAT_MATTE, 'vitrified_crater_rim');
  c.octagonShell(cx, cz, 21, 21, 7, 2, 8, 8, PAL.plinthQuoin, MAT_MATTE, 'crater_rim_crest');
  c.octagonSlab(cx, cz, 15, 15, 5, 3, 4, PAL.meteorGlass, MAT_METAL, 'vitrified_melt_sheet');

  // Four radial meteor-crystal shard outcrops around crater rim (`y = 5..18`)
  for (const [sx, sz] of [[6, 25], [45, 25], [25, 6], [25, 45]]) {
    c.box(sx, 5, sz, sx + 3, 13, sz + 3, PAL.meteorGlass, MAT_METAL, 'crater_rim_crystal_shard');
    c.box(sx + 1, 14, sz + 1, sx + 2, 18, sz + 2, PAL.starGlow, MAT_METAL, 'crystal_shard_tip');
  }

  // Central stepped alabaster sanctuary plinth & tapering star-calendar obelisk (`y = 5..60`)
  c.octagonSlab(cx, cz, 8, 8, 3, 5, 8, PAL.alabasterShade, MAT_MATTE, 'obelisk_sanctuary_plinth');
  c.octagonSlab(cx, cz, 6, 6, 2, 9, 11, PAL.alabasterTrim, MAT_MATTE, 'obelisk_upper_plinth');
  c.box(cx - 4, 12, cz - 4, cx + 4, 28, cz + 4, PAL.alabasterBright, MAT_MATTE, 'calendar_obelisk_lower');
  c.box(cx - 3, 29, cz - 3, cx + 3, 46, cz + 3, PAL.alabasterBright, MAT_MATTE, 'calendar_obelisk_mid');
  c.box(cx - 2, 47, cz - 2, cx + 2, 54, cz + 2, PAL.alabasterShade, MAT_MATTE, 'calendar_obelisk_upper');
  // Stepped golden pyramidion apex (`y = 55..60`)
  c.box(cx - 2, 55, cz - 2, cx + 2, 56, cz + 2, PAL.mudGoldLeaf, MAT_METAL, 'obelisk_pyramidion_base');
  c.box(cx - 1, 57, cz - 1, cx + 1, 59, cz + 1, PAL.mudGoldLeaf, MAT_METAL, 'obelisk_pyramidion_mid');
  c.set(cx, 60, cz, PAL.starGlow, MAT_METAL, 'obelisk_pyramidion_apex');

  // Mud-gold epochal calendar glyph bands, starlight inlays & surrounding brass armillary meridian frame
  c.box(cx - 5, 21, cz - 2, cx + 5, 23, cz + 2, PAL.mudGoldLeaf, MAT_METAL, 'epoch_calendar_glyph_band');
  c.box(cx - 2, 21, cz - 5, cx + 2, 23, cz + 5, PAL.mudGoldLeaf, MAT_METAL, 'epoch_calendar_glyph_band');
  c.box(cx - 1, 34, cz - 4, cx + 1, 42, cz + 4, PAL.starGlow, MAT_METAL, 'obelisk_star_inlay');
  c.armillaryFrameXY(cx, 32, cz - 2, cz + 2, 7, PAL.orreryBrass, MAT_METAL, 'stepped_octagonal_armillary_frame');

  return c;
}

/**
 * 12. c4_as_staff_astral_cartographer_scribe (prop, HiredNpcStaffContractBase, vs = 0.022m <= 0.035m, 800-3,200v)
 */
export function buildAstralCartographerScribePropRecipe(ctx = {}) {
  const c = createScriptoriumCanvas(26, 38, 22, {
    voxelSizeMeters: 0.022,
    baseMinY: 0,
    ctx,
  });

  // Grounded stepped octagonal alabaster & walnut contract podium base (`y = 0..25`)
  c.octagonSlab(13, 11, 9, 7, 3, 0, 2, PAL.plinthDark, MAT_MATTE, 'contract_podium_base');
  c.octagonSlab(13, 11, 7, 5, 2, 3, 4, PAL.alabasterShade, MAT_MATTE, 'contract_podium_step');
  c.box(9, 5, 8, 17, 25, 14, PAL.walnutDark, MAT_MATTE, 'contract_pedestal_column');
  c.box(10, 8, 14, 16, 22, 15, PAL.walnutMid, MAT_MATTE, 'pedestal_front_panel');
  // Inlaid mud-gold guild charter crest & corbeled tray brackets
  c.box(12, 11, 15, 14, 19, 16, PAL.mudGoldLeaf, MAT_METAL, 'guild_charter_crest');
  c.box(6, 22, 10, 8, 25, 12, PAL.walnutMid, MAT_MATTE, 'tray_corbel_left');
  c.box(18, 22, 10, 20, 25, 12, PAL.walnutMid, MAT_MATTE, 'tray_corbel_right');

  // Slanted velvet-lined contract desk tray (`y = 26..29`) with brass front stop-rail
  c.box(4, 26, 4, 22, 27, 18, PAL.walnutMid, MAT_MATTE, 'contract_desk_tray');
  c.box(5, 28, 5, 21, 28, 16, PAL.velvetTeal, MAT_MATTE, 'velvet_tray_liner');
  c.box(4, 28, 17, 22, 29, 18, PAL.orreryBrass, MAT_METAL, 'tray_brass_rail');

  // Unrolled wax-sealed vellum charter scroll, crimson wax seal, brass guild signet & silver feather quill
  c.box(6, 29, 7, 17, 29, 16, PAL.vellumCream, MAT_MATTE, 'hiring_charter_vellum');
  c.box(6, 29, 5, 17, 31, 7, PAL.vellumCream, MAT_MATTE, 'charter_scroll_roll');
  c.box(13, 30, 13, 15, 30, 15, PAL.waxCrimson, MAT_MATTE, 'crimson_wax_seal');
  c.box(19, 29, 7, 20, 32, 8, PAL.orreryBrass, MAT_METAL, 'brass_guild_signet');
  c.box(19, 29, 12, 20, 31, 13, PAL.agedBronze, MAT_METAL, 'scribe_inkpot');
  c.connectedLine(19, 31, 12, 22, 37, 10, PAL.meteorSilver, MAT_METAL, 'silver_quill_shaft');
  c.thinMembrane(
    { x: 19, y: 32, z: 12 },
    { x: 22, y: 37, z: 10 },
    { x: 23, y: 34, z: 11 },
    { thickness: 1, steps: 10, slot: MAT_METAL, color: PAL.meteorSilver, edgeColor: PAL.alabasterBright, partTag: 'silver_contract_quill' }
  );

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
