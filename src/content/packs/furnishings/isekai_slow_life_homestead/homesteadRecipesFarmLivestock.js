/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/homesteadRecipesFarmLivestock.js
 * Bespoke stepped micro-voxel sculptural recipes for Groups 1-3 (19 assets):
 * - Group 1: Orchard, Tea Field & Greenhouse Gardening (8 items)
 * - Group 2: Livestock Husbandry Ranch (6 items)
 * - Group 3: Lakeside Angling & Catch (5 items)
 *
 * Every recipe guarantees grounded bounds.min.y === 0, >= 9 distinct visible material colors,
 * 0 floating voxels under strict 6-neighbor grounded BFS, and zero smooth primitives.
 */

import { createHomesteadBoxCollector } from './voxelHomesteadMesher.js';

const WOOD = 0;
const METAL = 1;

// ============================================================================
// Group 1: 果园、茶田与温室园艺 (8 items)
// ============================================================================

/**
 * 1. c6_home_red_apple_tree — 红果苹果树 (flora, 24x32x24, <=48 boxes, 1 drawCall)
 */
export function buildRedAppleTreeRecipe() {
  const c = createHomesteadBoxCollector(24, 32, 24);
  const soilDark = 0x473323;
  const turfMoss = 0x527a3e;
  const fieldStone = 0x6b727a;
  const barkDark = 0x543824;
  const barkWarm = 0x704c32;
  const leafDeep = 0x265934;
  const leafMid = 0x3b7d46;
  const leafSun = 0x63a653;
  const appleRuby = 0xc92a32;
  const appleBlush = 0xeb983b;
  const wickerBasket = 0xa37843;

  // Grounded orchard soil mound, mossy turf collar & fieldstone border
  c.addBox(4, 0, 4, 20, 1, 20, soilDark, WOOD, 'orchard_soil_base');
  c.addBox(6, 1, 6, 18, 2, 18, turfMoss, WOOD, 'mossy_turf_mound');
  c.addBox(4, 1, 17, 7, 2, 19, fieldStone, WOOD, 'root_fieldstone');

  // Flared roots & gnarled apple trunk rising to forked boughs (y = 1..18)
  c.addBox(8, 1, 10, 16, 3, 14, barkDark, WOOD, 'flared_apple_roots');
  c.addBox(10, 1, 8, 14, 3, 16, barkDark, WOOD, 'flared_apple_roots_ns');
  c.addBox(10, 3, 10, 14, 14, 14, barkDark, WOOD, 'apple_trunk_core');
  c.addBox(11, 5, 14, 13, 13, 15, barkWarm, WOOD, 'trunk_sunlit_bark');
  c.addBox(7, 13, 10, 11, 18, 13, barkWarm, WOOD, 'bough_west');
  c.addBox(13, 13, 11, 17, 18, 14, barkWarm, WOOD, 'bough_east');
  c.addBox(10, 14, 7, 13, 19, 11, barkDark, WOOD, 'bough_north');

  // Multi-layered orchard foliage crown (y = 16..31)
  c.addBox(4, 17, 5, 20, 23, 19, leafDeep, WOOD, 'canopy_lower_tier');
  c.addBox(3, 19, 7, 21, 25, 17, leafMid, WOOD, 'canopy_mid_broad');
  c.addBox(6, 19, 3, 18, 25, 21, leafMid, WOOD, 'canopy_mid_cross');
  c.addBox(6, 25, 6, 18, 29, 18, leafMid, WOOD, 'canopy_upper_tier');
  c.addBox(8, 28, 8, 16, 31, 16, leafSun, WOOD, 'canopy_sun_crest');
  c.addBox(5, 23, 16, 12, 26, 19, leafSun, WOOD, 'canopy_sun_patch');

  // Plump ripe red & honey-blush apples hanging beneath canopy boughs
  c.addBox(5, 15, 8, 7, 17, 10, appleRuby, WOOD, 'hanging_red_apple');
  c.addBox(17, 15, 9, 19, 17, 11, appleRuby, WOOD, 'hanging_red_apple');
  c.addBox(8, 16, 17, 10, 18, 19, appleRuby, WOOD, 'hanging_red_apple');
  c.addBox(15, 16, 16, 17, 18, 18, appleBlush, WOOD, 'hanging_blush_apple');
  c.addBox(9, 15, 4, 11, 17, 6, appleRuby, WOOD, 'hanging_red_apple');
  c.addBox(20, 20, 12, 22, 22, 14, appleRuby, WOOD, 'outer_bough_apple');
  c.addBox(2, 20, 11, 4, 22, 13, appleBlush, WOOD, 'outer_bough_apple');

  // Grounded woven harvest basket overflowing with picked apples beside trunk
  c.addBox(15, 2, 13, 19, 5, 17, wickerBasket, WOOD, 'apple_harvest_basket');
  c.addBox(16, 5, 14, 18, 6, 16, appleRuby, WOOD, 'picked_apples_pile');

  return c;
}

/**
 * 2. c6_home_wisteria_grape_trellis — 紫藤葡萄架 (furnishing, decor, 3x2, 36x32x24)
 */
export function buildWisteriaGrapeTrellisRecipe() {
  const c = createHomesteadBoxCollector(36, 32, 24);
  const plinthStone = 0x616870;
  const cedarDark = 0x523622;
  const cedarBeam = 0x785032;
  const benchPlank = 0x946843;
  const vineWood = 0x453224;
  const leafVine = 0x2d693c;
  const leafBright = 0x54994e;
  const grapePurple = 0x59286e;
  const wisteriaLilac = 0x9c78c9;
  const wisteriaTip = 0xc9b3eb;
  const brass = 0xd6a648;

  // 4 grounded stone pier shoes & tall cedar trellis columns (y = 0..27)
  const posts = [
    [3, 3],
    [30, 3],
    [3, 18],
    [30, 18],
  ];
  for (let i = 0; i < posts.length; i += 1) {
    const [px, pz] = posts[i];
    c.addBox(px, 0, pz, px + 3, 3, pz + 3, plinthStone, WOOD, 'trellis_stone_shoe');
    c.addBox(px, 3, pz, px + 3, 27, pz + 3, cedarDark, WOOD, 'trellis_cedar_post');
    c.addBox(px, 14, pz, px + 3, 15, pz + 3, brass, METAL, 'post_brass_band');
  }

  // Overhead pergola main beams & cross-lattice rafters (y = 26..30)
  c.addBox(1, 26, 3, 35, 28, 6, cedarBeam, WOOD, 'pergola_beam_north');
  c.addBox(1, 26, 18, 35, 28, 21, cedarBeam, WOOD, 'pergola_beam_south');
  const rafterXs = [4, 10, 16, 22, 28, 32];
  for (let i = 0; i < rafterXs.length; i += 1) {
    c.addBox(rafterXs[i], 28, 1, rafterXs[i] + 2, 30, 23, cedarDark, WOOD, 'pergola_rafter');
  }

  // Climbing woody vine trunk wrapping NW & SE posts up into overhead foliage blanket
  c.addBox(6, 0, 4, 8, 27, 6, vineWood, WOOD, 'climbing_vine_trunk');
  c.addBox(3, 29, 3, 33, 31, 21, leafVine, WOOD, 'trellis_vine_canopy');
  c.addBox(7, 31, 6, 29, 32, 18, leafBright, WOOD, 'trellis_sunlit_leaves');

  // Hanging purple grape clusters & cascading lilac wisteria flower racemes (y = 19..29)
  const clusters = [
    { x: 8, z: 8, kind: 'grape' },
    { x: 15, z: 14, kind: 'wisteria' },
    { x: 21, z: 7, kind: 'grape' },
    { x: 26, z: 15, kind: 'wisteria' },
    { x: 11, z: 18, kind: 'wisteria' },
    { x: 23, z: 18, kind: 'grape' },
  ];
  for (let i = 0; i < clusters.length; i += 1) {
    const cl = clusters[i];
    if (cl.kind === 'grape') {
      c.addBox(cl.x, 23, cl.z, cl.x + 3, 29, cl.z + 3, grapePurple, WOOD, 'hanging_grape_bunch');
    } else {
      c.addBox(cl.x, 24, cl.z, cl.x + 2, 29, cl.z + 2, wisteriaLilac, WOOD, 'wisteria_raceme_upper');
      c.addBox(cl.x, 20, cl.z, cl.x + 2, 24, cl.z + 2, wisteriaTip, WOOD, 'wisteria_raceme_tip');
    }
  }

  // Cozy shaded cedar garden bench grounded beneath the rear trellis beam (z = 4..9)
  c.addBox(11, 0, 5, 13, 7, 9, cedarDark, WOOD, 'shade_bench_leg');
  c.addBox(23, 0, 5, 25, 7, 9, cedarDark, WOOD, 'shade_bench_leg');
  c.addBox(10, 7, 5, 26, 8, 9, benchPlank, WOOD, 'shade_bench_seat');

  return c;
}

/**
 * 3. c6_home_lush_tea_ridge — 青翠茶田垄 (flora, 28x14x20, <=48 boxes, 1 drawCall)
 */
export function buildLushTeaRidgeRecipe() {
  const c = createHomesteadBoxCollector(28, 14, 20);
  const redLoam = 0x593a27;
  const dampFurrow = 0x3f291c;
  const stepStone = 0x737a82;
  const teaStem = 0x4c3624;
  const teaShadow = 0x1f522e;
  const teaMid = 0x327842;
  const teaTender = 0x6eb854;
  const budDew = 0x9ed96c;
  const bambooBasket = 0xad8449;
  const clothLiner = 0xebe4d3;

  // Grounded terraced red-loam bed & central flagstone picking path (y = 0..2)
  c.addBox(1, 0, 1, 27, 2, 19, redLoam, WOOD, 'tea_terrace_loam');
  c.addBox(2, 1, 9, 26, 2, 11, dampFurrow, WOOD, 'central_furrow_path');
  c.addBox(5, 1, 9, 8, 2, 11, stepStone, WOOD, 'path_flagstone');
  c.addBox(13, 1, 9, 16, 2, 11, stepStone, WOOD, 'path_flagstone');

  // North tea hedge row (z = 2..8, y = 2..11): woody stems + 3-layer contoured tea canopy
  c.addBox(4, 2, 4, 24, 4, 6, teaStem, WOOD, 'tea_row_north_stems');
  c.addBox(2, 4, 2, 26, 8, 8, teaShadow, WOOD, 'tea_row_north_lower');
  c.addBox(3, 8, 3, 25, 10, 7, teaMid, WOOD, 'tea_row_north_crown');
  c.addBox(5, 10, 4, 12, 11, 6, teaTender, WOOD, 'tea_spring_flush_north');
  c.addBox(16, 10, 4, 23, 11, 6, budDew, WOOD, 'tea_bud_tips_north');

  // South tea hedge row (z = 12..18, y = 2..11)
  c.addBox(4, 2, 14, 20, 4, 16, teaStem, WOOD, 'tea_row_south_stems');
  c.addBox(2, 4, 12, 21, 8, 18, teaShadow, WOOD, 'tea_row_south_lower');
  c.addBox(3, 8, 13, 20, 10, 17, teaMid, WOOD, 'tea_row_south_crown');
  c.addBox(6, 10, 14, 17, 11, 16, teaTender, WOOD, 'tea_spring_flush_south');
  c.addBox(9, 11, 14, 13, 12, 16, budDew, WOOD, 'tea_morning_buds');

  // Bamboo tea-picking basket lined with white cotton cloth & freshly plucked leaves (SE corner)
  c.addBox(22, 2, 12, 26, 6, 17, bambooBasket, WOOD, 'tea_picking_basket');
  c.addBox(22, 5, 12, 26, 7, 17, clothLiner, WOOD, 'basket_cotton_liner');
  c.addBox(23, 6, 13, 25, 8, 16, teaTender, WOOD, 'plucked_tea_leaves');

  return c;
}

/**
 * 4. c6_home_gabled_wood_beehive — 尖顶木蜂箱 (furnishing, storage_chest, 1x1, 14x24x14)
 */
export function buildGabledWoodBeehiveRecipe() {
  const c = createHomesteadBoxCollector(14, 24, 14);
  const stonePad = 0x626970;
  const cedarLeg = 0x543822;
  const hiveCream = 0xe6dcc5;
  const hivePine = 0xc2955d;
  const slotDark = 0x261a12;
  const roofSlate = 0x45525e;
  const roofRidge = 0xb86d3b;
  const honeycombGold = 0xf0b22e;
  const terracottaJar = 0xb55737;
  const brass = 0xd6a648;

  // Grounded damp-proof stone slab & 4-legged cedar hive stand (y = 0..6)
  c.addBox(2, 0, 2, 12, 2, 12, stonePad, WOOD, 'beehive_stone_pad');
  c.addBox(3, 2, 3, 5, 6, 5, cedarLeg, WOOD, 'hive_stand_leg');
  c.addBox(9, 2, 3, 11, 6, 5, cedarLeg, WOOD, 'hive_stand_leg');
  c.addBox(3, 2, 9, 5, 6, 11, cedarLeg, WOOD, 'hive_stand_leg');
  c.addBox(9, 2, 9, 11, 6, 11, cedarLeg, WOOD, 'hive_stand_leg');
  c.addBox(2, 5, 2, 13, 7, 13, cedarLeg, WOOD, 'hive_bottom_board');

  // Landing alighting lip & dark bee flight slot (+Z front)
  c.addBox(4, 6, 12, 10, 7, 14, hivePine, WOOD, 'bee_alighting_board');
  c.addBox(5, 7, 11, 9, 8, 12, slotDark, WOOD, 'bee_flight_entrance');

  // Stacked whitewashed brood box & upper honey super box with brass corner clasps (y = 7..17)
  c.addBox(3, 7, 3, 11, 12, 11, hiveCream, WOOD, 'brood_chamber_box');
  c.addBox(2, 12, 2, 12, 13, 12, hivePine, WOOD, 'queen_excluder_trim');
  c.addBox(3, 13, 3, 11, 17, 11, hiveCream, WOOD, 'honey_super_box');
  c.addBox(3, 15, 11, 5, 16, 12, brass, METAL, 'super_brass_latch');
  c.addBox(9, 15, 11, 11, 16, 12, brass, METAL, 'super_brass_latch');

  // Golden dripping honeycomb reveal under eave & side terracotta honey pot
  c.addBox(5, 12, 11, 9, 13, 12, honeycombGold, WOOD, 'golden_honeycomb_seam');
  c.addBox(11, 7, 8, 13, 10, 11, terracottaJar, WOOD, 'terracotta_honey_pot');
  c.addBox(11, 10, 8, 13, 11, 11, honeycombGold, WOOD, 'honey_wax_cap');

  // Stepped pitched gable roof & copper weather-ridge (y = 17..23)
  c.addBox(1, 17, 2, 13, 19, 12, roofSlate, WOOD, 'beehive_gable_eave');
  c.addBox(3, 19, 2, 11, 21, 12, roofSlate, WOOD, 'beehive_gable_mid');
  c.addBox(5, 21, 2, 9, 23, 12, roofSlate, WOOD, 'beehive_gable_peak');
  c.addBox(6, 23, 2, 8, 24, 12, roofRidge, METAL, 'copper_ridge_cap');

  return c;
}

/**
 * 5. c6_home_glass_greenhouse — 玻璃花房 (furnishing, display_shelf, 3x2, 36x34x24)
 */
export function buildGlassGreenhouseRecipe() {
  const c = createHomesteadBoxCollector(36, 34, 24);
  const brickBase = 0x8c4738;
  const stoneSill = 0x737b84;
  const frameSage = 0x2f5443;
  const glassAqua = 0xa8d8de;
  const benchPine = 0x825938;
  const potClay = 0xb85e3b;
  const foliageGreen = 0x3b8c4c;
  const bloomCoral = 0xe05353;
  const bloomGold = 0xf0bd3e;
  const brass = 0xd6a648;

  // Grounded red-brick dwarf foundation walls & stone threshold (+Z center doorway x=14..22)
  c.addBox(2, 0, 2, 34, 6, 4, brickBase, WOOD, 'greenhouse_brick_north');
  c.addBox(2, 0, 4, 4, 6, 22, brickBase, WOOD, 'greenhouse_brick_west');
  c.addBox(32, 0, 4, 34, 6, 22, brickBase, WOOD, 'greenhouse_brick_east');
  c.addBox(2, 0, 20, 14, 6, 22, brickBase, WOOD, 'greenhouse_brick_sw');
  c.addBox(22, 0, 20, 34, 6, 22, brickBase, WOOD, 'greenhouse_brick_se');
  c.addBox(4, 0, 4, 32, 1, 22, stoneSill, WOOD, 'greenhouse_flagstone_floor');
  c.addBox(2, 5, 2, 14, 6, 22, stoneSill, WOOD, 'stone_window_sill_w');
  c.addBox(22, 5, 2, 34, 6, 22, stoneSill, WOOD, 'stone_window_sill_e');

  // Painted sage-green iron/timber greenhouse frame stiles & doorway header (y = 6..22)
  const stiles = [
    [2, 2], [13, 2], [22, 2], [32, 2],
    [2, 20], [13, 20], [22, 20], [32, 20],
  ];
  for (let i = 0; i < stiles.length; i += 1) {
    const [sx, sz] = stiles[i];
    c.addBox(sx, 6, sz, sx + 2, 22, sz + 2, frameSage, METAL, 'greenhouse_mullion_post');
  }
  c.addBox(2, 21, 2, 34, 23, 4, frameSage, METAL, 'eave_plate_north');
  c.addBox(2, 21, 20, 34, 23, 22, frameSage, METAL, 'eave_plate_south');
  c.addBox(2, 21, 4, 4, 23, 20, frameSage, METAL, 'eave_plate_west');
  c.addBox(32, 21, 4, 34, 23, 20, frameSage, METAL, 'eave_plate_east');

  // Translucent sky-aqua glass wall panes
  c.addBox(4, 6, 2, 32, 21, 3, glassAqua, WOOD, 'glass_wall_north');
  c.addBox(2, 6, 4, 3, 21, 20, glassAqua, WOOD, 'glass_wall_west');
  c.addBox(33, 6, 4, 34, 21, 20, glassAqua, WOOD, 'glass_wall_east');
  c.addBox(4, 6, 21, 13, 21, 22, glassAqua, WOOD, 'glass_wall_sw');
  c.addBox(23, 6, 21, 32, 21, 22, glassAqua, WOOD, 'glass_wall_se');

  // Stepped pitched glass skylight roof & brass ridge cresting (y = 23..33)
  c.addBox(1, 23, 3, 35, 25, 21, glassAqua, WOOD, 'glass_roof_tier1');
  c.addBox(1, 25, 6, 35, 28, 18, glassAqua, WOOD, 'glass_roof_tier2');
  c.addBox(1, 28, 9, 35, 31, 15, glassAqua, WOOD, 'glass_roof_tier3');
  c.addBox(1, 31, 11, 35, 33, 13, frameSage, METAL, 'roof_ridge_beam');
  c.addBox(4, 33, 11, 32, 34, 13, brass, METAL, 'brass_ridge_finials');

  // Interior potting tables, terracotta flowerpots, coral/gold blooms & brass watering can
  c.addBox(5, 1, 5, 12, 11, 18, benchPine, WOOD, 'potting_stage_west');
  c.addBox(24, 1, 5, 31, 11, 18, benchPine, WOOD, 'potting_stage_east');
  c.addBox(6, 11, 7, 10, 14, 11, potClay, WOOD, 'terracotta_pot_w');
  c.addBox(6, 14, 7, 10, 17, 11, foliageGreen, WOOD, 'hothouse_foliage_w');
  c.addBox(7, 17, 8, 9, 19, 10, bloomCoral, WOOD, 'coral_orchid_bloom');
  c.addBox(26, 11, 7, 30, 14, 11, potClay, WOOD, 'terracotta_pot_e');
  c.addBox(26, 14, 7, 30, 17, 11, foliageGreen, WOOD, 'hothouse_foliage_e');
  c.addBox(27, 17, 8, 29, 19, 10, bloomGold, WOOD, 'sunburst_marigold_bloom');
  c.addBox(26, 11, 14, 29, 15, 17, brass, METAL, 'brass_watering_can');

  return c;
}

/**
 * 6. c6_home_pumpkin_veggie_bed — 南瓜菜畦 (flora, 24x12x24, <=48 boxes, 1 drawCall)
 */
export function buildPumpkinVeggieBedRecipe() {
  const c = createHomesteadBoxCollector(24, 12, 24);
  const timberBorder = 0x69462b;
  const cornerStake = 0x4a301d;
  const compostSoil = 0x3b281c;
  const moistFurrow = 0x4f3626;
  const vineGreen = 0x33733b;
  const leafBroad = 0x579e48;
  const pumpkinOrange = 0xe87420;
  const pumpkinGold = 0xf2a330;
  const radishCrimson = 0xc9303e;
  const steelTrowel = 0x9aa4ad;

  // Grounded raised-bed split timber frame & corner stakes (y = 0..4)
  c.addBox(1, 0, 1, 23, 3, 23, timberBorder, WOOD, 'raised_bed_frame');
  c.addBox(1, 0, 1, 3, 5, 3, cornerStake, WOOD, 'bed_corner_stake');
  c.addBox(21, 0, 1, 23, 5, 3, cornerStake, WOOD, 'bed_corner_stake');
  c.addBox(1, 0, 21, 3, 5, 23, cornerStake, WOOD, 'bed_corner_stake');
  c.addBox(21, 0, 21, 23, 5, 23, cornerStake, WOOD, 'bed_corner_stake');

  // Rich dark composted soil bed & raised planting ridges (y = 1..4)
  c.addBox(3, 1, 3, 21, 3, 21, compostSoil, WOOD, 'compost_soil_fill');
  c.addBox(4, 3, 4, 20, 4, 10, moistFurrow, WOOD, 'veggie_ridge_north');
  c.addBox(4, 3, 13, 20, 4, 20, moistFurrow, WOOD, 'veggie_ridge_south');

  // Sprawling pumpkin runners & broad lobed leaves
  c.addBox(5, 4, 5, 19, 5, 9, vineGreen, WOOD, 'pumpkin_vine_runner_n');
  c.addBox(5, 4, 14, 18, 5, 19, vineGreen, WOOD, 'pumpkin_vine_runner_s');
  c.addBox(4, 5, 7, 8, 6, 11, leafBroad, WOOD, 'broad_pumpkin_leaf');
  c.addBox(15, 5, 13, 20, 6, 17, leafBroad, WOOD, 'broad_pumpkin_leaf');

  // 3 plump ribbed orange & golden pumpkins with woody stems
  c.addBox(8, 4, 5, 14, 9, 10, pumpkinOrange, WOOD, 'giant_hearth_pumpkin');
  c.addBox(9, 4, 4, 13, 8, 11, pumpkinGold, WOOD, 'pumpkin_rib_highlight');
  c.addBox(10, 9, 7, 12, 11, 8, cornerStake, WOOD, 'pumpkin_woody_stem');

  c.addBox(6, 4, 14, 11, 8, 19, pumpkinGold, WOOD, 'golden_pie_pumpkin');
  c.addBox(8, 8, 16, 9, 10, 17, vineGreen, WOOD, 'pie_pumpkin_curl_stem');

  // Companion crimson root-radishes & garden hand trowel parked in SE soil
  c.addBox(14, 4, 6, 16, 6, 8, radishCrimson, WOOD, 'companion_radish_bulb');
  c.addBox(17, 4, 6, 19, 6, 8, radishCrimson, WOOD, 'companion_radish_bulb');
  c.addBox(14, 6, 6, 19, 8, 8, leafBroad, WOOD, 'radish_leaf_tuft');
  c.addBox(18, 4, 18, 19, 7, 20, steelTrowel, WOOD, 'garden_trowel_blade');
  c.addBox(18, 7, 18, 19, 9, 20, timberBorder, WOOD, 'garden_trowel_handle');

  return c;
}

/**
 * 7. c6_home_herb_wood_planter — 香草木花箱 (furnishing, display_shelf, 2x1, 24x18x12)
 */
export function buildHerbWoodPlanterRecipe() {
  const c = createHomesteadBoxCollector(24, 18, 12);
  const cedarDark = 0x543722;
  const cedarTrough = 0x7d5436;
  const wroughtIron = 0x383e47;
  const pottingSoil = 0x362419;
  const basilBright = 0x4ba646;
  const sageSilver = 0x739c82;
  const lavenderBloom = 0x8459b8;
  const thymeGold = 0xc9b042;
  const woodLabel = 0xe6d8b8;
  const redCopper = 0xc46b3b;

  // 4 grounded cedar legs, slatted lower pot shelf & iron corner bands (y = 0..12)
  c.addBox(1, 0, 2, 3, 12, 4, cedarDark, WOOD, 'planter_leg');
  c.addBox(21, 0, 2, 23, 12, 4, cedarDark, WOOD, 'planter_leg');
  c.addBox(1, 0, 8, 3, 12, 10, cedarDark, WOOD, 'planter_leg');
  c.addBox(21, 0, 8, 23, 12, 10, cedarDark, WOOD, 'planter_leg');
  c.addBox(2, 2, 3, 22, 3, 9, cedarTrough, WOOD, 'lower_slat_rack');
  c.addBox(18, 3, 4, 21, 7, 8, redCopper, METAL, 'copper_misting_can');

  // Dovetailed cedar herb trough & forged iron reinforcement straps (y = 6..12)
  c.addBox(1, 6, 1, 23, 12, 11, cedarTrough, WOOD, 'cedar_herb_trough');
  c.addBox(1, 7, 1, 3, 11, 11, wroughtIron, METAL, 'trough_iron_strap');
  c.addBox(21, 7, 1, 23, 11, 11, wroughtIron, METAL, 'trough_iron_strap');
  c.addBox(2, 10, 2, 22, 12, 10, pottingSoil, WOOD, 'herb_potting_soil');

  // 4 compartmentalized culinary herbs + wooden plant-name tags (y = 12..18)
  c.addBox(3, 12, 3, 7, 16, 9, basilBright, WOOD, 'sweet_basil_clump');
  c.addBox(8, 12, 3, 12, 15, 9, sageSilver, WOOD, 'silver_sage_bush');
  c.addBox(13, 12, 3, 17, 15, 9, basilBright, WOOD, 'lavender_foliage');
  c.addBox(13, 15, 4, 17, 18, 8, lavenderBloom, WOOD, 'lavender_flower_spikes');
  c.addBox(18, 12, 3, 21, 14, 9, thymeGold, WOOD, 'lemon_thyme_mat');

  c.addBox(5, 12, 9, 6, 15, 10, woodLabel, WOOD, 'wooden_herb_marker');
  c.addBox(15, 12, 9, 16, 15, 10, woodLabel, WOOD, 'wooden_herb_marker');

  return c;
}

/**
 * 8. c6_home_compost_ferment_bin — 堆肥发酵箱 (furnishing, storage_chest, 2x1, 24x20x14)
 */
export function buildCompostFermentBinRecipe() {
  const c = createHomesteadBoxCollector(24, 20, 14);
  const larchPost = 0x4f3521;
  const larchSlat = 0x7a5436;
  const wroughtIron = 0x383e47;
  const richHumus = 0x2e1f16;
  const dryStraw = 0xd9ad48;
  const autumnLeaves = 0xb85828;
  const freshGreens = 0x4e8c42;
  const ashHandle = 0x9e7449;
  const brass = 0xd6a648;

  // Grounded twin-bay slatted larchwood compost crib posts & corner walls (y = 0..15)
  const postXs = [1, 11, 20];
  for (let i = 0; i < postXs.length; i += 1) {
    const px = postXs[i];
    c.addBox(px, 0, 2, px + 2, 15, 4, larchPost, WOOD, 'compost_corner_post');
    c.addBox(px, 0, 10, px + 2, 15, 12, larchPost, WOOD, 'compost_corner_post');
  }
  c.addBox(1, 0, 2, 22, 2, 12, larchPost, WOOD, 'compost_base_sill');

  // Ventilated horizontal larchwood slats along back, sides, divider & removable front boards
  const slatYs = [3, 6, 9, 12];
  for (let i = 0; i < slatYs.length; i += 1) {
    const sy = slatYs[i];
    c.addBox(2, sy, 2, 21, sy + 2, 3, larchSlat, WOOD, 'compost_rear_slat');
    c.addBox(1, sy, 4, 2, sy + 2, 10, larchSlat, WOOD, 'compost_west_slat');
    c.addBox(21, sy, 4, 22, sy + 2, 10, larchSlat, WOOD, 'compost_east_slat');
    c.addBox(11, sy, 4, 13, sy + 2, 10, larchSlat, WOOD, 'compost_center_slat');
    if (sy <= 9) {
      c.addBox(3, sy, 11, 11, sy + 2, 12, larchSlat, WOOD, 'removable_front_slat');
      c.addBox(13, sy, 11, 20, sy + 2, 12, larchSlat, WOOD, 'removable_front_slat');
    }
  }

  // Left bay: dark finished humus + slanted hinged weather-cover with iron strap hinges & brass handle
  c.addBox(3, 2, 3, 11, 12, 11, richHumus, WOOD, 'finished_dark_humus');
  c.addBox(1, 15, 2, 12, 17, 12, larchSlat, WOOD, 'ferment_weather_lid');
  c.addBox(3, 15, 1, 4, 17, 3, wroughtIron, METAL, 'lid_strap_hinge');
  c.addBox(9, 15, 1, 10, 17, 3, wroughtIron, METAL, 'lid_strap_hinge');
  c.addBox(6, 17, 10, 8, 18, 12, brass, METAL, 'lid_brass_pull');

  // Right bay: active multi-layer compost (straw, autumn leaves, fresh kitchen greens)
  c.addBox(13, 2, 3, 20, 6, 11, richHumus, WOOD, 'active_compost_base');
  c.addBox(13, 6, 3, 20, 9, 11, dryStraw, WOOD, 'layered_golden_straw');
  c.addBox(13, 9, 3, 20, 11, 11, autumnLeaves, WOOD, 'layered_autumn_leaves');
  c.addBox(14, 11, 4, 19, 13, 10, freshGreens, WOOD, 'fresh_garden_trimmings');

  // Docked 3-tine wrought-iron turning pitchfork secured in side tool bracket (x = 22..24)
  c.addBox(21, 9, 6, 23, 11, 8, wroughtIron, METAL, 'fork_holder_bracket');
  c.addBox(22, 0, 6, 24, 5, 9, wroughtIron, METAL, 'pitchfork_iron_tines');
  c.addBox(22, 5, 7, 23, 20, 8, ashHandle, WOOD, 'pitchfork_ash_shaft');

  return c;
}

// ============================================================================
// Group 2: 畜牧养殖场 (6 items)
// ============================================================================

/**
 * 9. c6_home_timber_livestock_pen — 木栅畜栏 (furnishing, pet_bed, 3x2, 36x18x24)
 */
export function buildTimberLivestockPenRecipe() {
  const c = createHomesteadBoxCollector(36, 18, 24);
  const stoneShoe = 0x626970;
  const oakPost = 0x4d331f;
  const splitRail = 0x7a5334;
  const shelterRoof = 0x8f4632;
  const packedEarth = 0x59422e;
  const goldenStraw = 0xe0b548;
  const waterBlue = 0x589eb3;
  const saltBlock = 0xebe3d5;
  const wroughtIron = 0x363b42;

  // Grounded packed-earth paddock floor & warm golden straw bedding corner
  c.addBox(2, 0, 2, 34, 1, 22, packedEarth, WOOD, 'paddock_earth_floor');
  c.addBox(4, 1, 4, 18, 3, 13, goldenStraw, WOOD, 'livestock_straw_bedding');

  // Stone post bases & heavy split-oak fence posts around perimeter
  const fencePosts = [
    [2, 2], [17, 2], [32, 2],
    [2, 11], [32, 11],
    [2, 20], [12, 20], [22, 20], [32, 20],
  ];
  for (let i = 0; i < fencePosts.length; i += 1) {
    const [px, pz] = fencePosts[i];
    c.addBox(px, 0, pz, px + 2, 2, pz + 2, stoneShoe, WOOD, 'fence_stone_foot');
    c.addBox(px, 2, pz, px + 2, 13, pz + 2, oakPost, WOOD, 'fence_oak_post');
  }

  // Double horizontal split-oak fence rails & front hinged swing-gate (x = 14..22, z = 20..22)
  for (const ry of [4, 9]) {
    c.addBox(2, ry, 2, 34, ry + 2, 4, splitRail, WOOD, 'north_fence_rail');
    c.addBox(2, ry, 4, 4, ry + 2, 20, splitRail, WOOD, 'west_fence_rail');
    c.addBox(32, ry, 4, 34, ry + 2, 20, splitRail, WOOD, 'east_fence_rail');
    c.addBox(2, ry, 20, 14, ry + 2, 22, splitRail, WOOD, 'south_west_rail');
    c.addBox(22, ry, 20, 34, ry + 2, 22, splitRail, WOOD, 'south_east_rail');
  }
  c.addBox(14, 3, 20, 22, 10, 21, splitRail, WOOD, 'paddock_swing_gate');
  c.addBox(13, 5, 21, 15, 9, 22, wroughtIron, METAL, 'gate_strap_hinge');
  c.addBox(21, 7, 21, 23, 9, 22, wroughtIron, METAL, 'gate_drop_latch');

  // Rear lean-to rain shelter canopy over straw bedding (x = 2..19, y = 13..18, z = 2..11)
  c.addBox(2, 13, 2, 19, 16, 4, oakPost, WOOD, 'shelter_back_riser');
  c.addBox(1, 15, 1, 20, 18, 7, shelterRoof, WOOD, 'shelter_roof_upper');
  c.addBox(1, 13, 6, 20, 15, 11, shelterRoof, WOOD, 'shelter_roof_eave');

  // Corner wooden water bucket & white mineral salt-lick block
  c.addBox(27, 1, 5, 31, 6, 9, oakPost, WOOD, 'corner_water_pail');
  c.addBox(28, 5, 6, 30, 6, 8, waterBlue, WOOD, 'pail_fresh_water');
  c.addBox(27, 1, 13, 30, 4, 16, saltBlock, WOOD, 'mineral_salt_lick');

  return c;
}

/**
 * 10. c6_home_sloped_wood_henhouse — 斜顶木鸡舍 (furnishing, pet_bed, 2x2, 24x26x24)
 */
export function buildSlopedWoodHenhouseRecipe() {
  const c = createHomesteadBoxCollector(24, 26, 24);
  const stoneFoot = 0x606770;
  const stiltOak = 0x4f3420;
  const pineWall = 0xb58650;
  const whiteTrim = 0xe8e0cf;
  const shingleRed = 0x993b30;
  const strawNest = 0xe3b84b;
  const eggShell = 0xf5efe0;
  const popDoorDark = 0x261a12;
  const brass = 0xd6a648;
  const feedDish = 0x4a7a8c;

  // 4 grounded stone pads & predator-proof oak stilts raising the coop (y = 0..8)
  const stilts = [
    [3, 4], [17, 4], [3, 16], [17, 16],
  ];
  for (let i = 0; i < stilts.length; i += 1) {
    const [sx, sz] = stilts[i];
    c.addBox(sx, 0, sz, sx + 3, 2, sz + 3, stoneFoot, WOOD, 'coop_stone_pad');
    c.addBox(sx, 2, sz, sx + 2, 8, sz + 2, stiltOak, WOOD, 'coop_stilt_leg');
  }

  // Coop timber floor deck & cabin walls with white corner trim (y = 8..20)
  c.addBox(2, 8, 3, 20, 10, 19, stiltOak, WOOD, 'coop_floor_deck');
  c.addBox(3, 10, 4, 19, 21, 18, pineWall, WOOD, 'coop_pine_cabin');
  c.addBox(3, 10, 17, 5, 20, 19, whiteTrim, WOOD, 'coop_corner_trim');
  c.addBox(17, 10, 17, 19, 20, 19, whiteTrim, WOOD, 'coop_corner_trim');
  c.addBox(8, 17, 18, 14, 19, 19, brass, METAL, 'brass_vent_louvers');

  // Front arched hen pop-hole doorway & stepped cleated chicken ramp grounded at z = 22, y = 0
  c.addBox(9, 10, 18, 13, 15, 19, popDoorDark, WOOD, 'hen_pop_doorway');
  c.addBox(9, 0, 21, 13, 3, 23, pineWall, WOOD, 'ramp_step_bottom');
  c.addBox(9, 2, 19, 13, 6, 22, pineWall, WOOD, 'ramp_step_mid');
  c.addBox(9, 5, 18, 13, 9, 20, pineWall, WOOD, 'ramp_step_top');
  c.addBox(9, 3, 21, 13, 4, 22, whiteTrim, WOOD, 'ramp_grip_cleat');

  // Side protruding nesting-box bay (+X side, x = 19..23) with straw & warm eggs
  c.addBox(19, 10, 7, 23, 15, 15, stiltOak, WOOD, 'nesting_box_bay');
  c.addBox(19, 13, 8, 22, 15, 14, strawNest, WOOD, 'nesting_straw_bed');
  c.addBox(20, 15, 9, 22, 16, 11, eggShell, WOOD, 'fresh_farm_eggs');
  c.addBox(19, 15, 6, 23, 17, 16, shingleRed, WOOD, 'nesting_box_lid');

  // Sloped mono-pitch red-shingled shed roof sloping high-north to low-south (y = 19..26)
  c.addBox(1, 23, 2, 21, 26, 8, shingleRed, WOOD, 'shed_roof_high_north');
  c.addBox(1, 21, 7, 21, 24, 14, shingleRed, WOOD, 'shed_roof_mid');
  c.addBox(1, 19, 13, 21, 22, 20, shingleRed, WOOD, 'shed_roof_low_eave');

  // Grounded ceramic water/grain peck bowl tucked beside front-left stilt
  c.addBox(4, 0, 19, 7, 2, 22, feedDish, WOOD, 'chick_grain_dish');
  c.addBox(5, 1, 20, 6, 3, 21, strawNest, WOOD, 'cracked_corn_grain');

  return c;
}

/**
 * 11. c6_home_wood_milking_stand — 木制挤奶台 (furnishing, workbench_anvil, 2x1, 24x20x14)
 */
export function buildWoodMilkingStandRecipe() {
  const c = createHomesteadBoxCollector(24, 20, 14);
  const oakDark = 0x4f3521;
  const scrubbedOak = 0x8f6642;
  const grainOats = 0xd9b252;
  const wroughtIron = 0x383e47;
  const tinPail = 0xb8c4cf;
  const freshMilk = 0xf7f5ed;
  const brass = 0xd6a648;
  const linenCloth = 0xdcd4c0;
  const leatherStrap = 0x733a26;

  // Grounded stanchion legs, cleated rear step-up ramp (x = 1..5) & scrubbed milking deck (y = 0..7)
  c.addBox(1, 0, 3, 4, 3, 10, oakDark, WOOD, 'milking_ramp_lower');
  c.addBox(3, 2, 3, 6, 5, 10, scrubbedOak, WOOD, 'milking_ramp_upper');
  c.addBox(5, 0, 2, 7, 6, 4, oakDark, WOOD, 'stand_leg');
  c.addBox(18, 0, 2, 20, 6, 4, oakDark, WOOD, 'stand_leg');
  c.addBox(5, 0, 9, 7, 6, 11, oakDark, WOOD, 'stand_leg');
  c.addBox(18, 0, 9, 20, 6, 11, oakDark, WOOD, 'stand_leg');
  c.addChamferedDeck(5, 5, 2, 21, 7, 11, oakDark, scrubbedOak, WOOD, 'milking_platform_deck');

  // Front livestock head-stanchion yoke & sweet-oat grain feed box (+X end, x = 18..23)
  c.addBox(19, 7, 2, 21, 20, 4, oakDark, WOOD, 'stanchion_post_north');
  c.addBox(19, 7, 9, 21, 20, 11, oakDark, WOOD, 'stanchion_post_south');
  c.addBox(19, 18, 2, 21, 20, 11, oakDark, WOOD, 'stanchion_top_yoke');
  c.addBox(19, 9, 5, 20, 18, 6, scrubbedOak, WOOD, 'neck_bar_left');
  c.addBox(19, 9, 7, 20, 18, 8, scrubbedOak, WOOD, 'neck_bar_right');
  c.addBox(20, 15, 5, 21, 17, 8, leatherStrap, WOOD, 'leather_yoke_latch');
  c.addBox(20, 11, 8, 21, 13, 10, wroughtIron, METAL, 'yoke_locking_pin');

  c.addBox(21, 9, 4, 24, 13, 9, oakDark, WOOD, 'front_feed_manger');
  c.addBox(21, 12, 5, 23, 14, 8, grainOats, WOOD, 'sweet_oat_ration');

  // Clean linen udder-towel draped on side rail + foaming tin milk pail on deck
  c.addBox(7, 4, 11, 11, 7, 12, linenCloth, WOOD, 'draped_udder_towel');
  c.addBox(12, 7, 8, 16, 12, 11, tinPail, METAL, 'tin_milking_pail');
  c.addBox(12, 9, 8, 16, 10, 11, brass, METAL, 'pail_brass_hoop');
  c.addBox(13, 11, 9, 15, 13, 10, freshMilk, WOOD, 'foaming_fresh_milk');

  // Grounded low wooden milker's stool tucked in front of platform (+Z side)
  c.addBox(11, 0, 10, 16, 4, 14, oakDark, WOOD, 'milker_low_stool');
  c.addBox(11, 3, 10, 16, 4, 14, scrubbedOak, WOOD, 'milker_stool_seat');

  return c;
}

/**
 * 12. c6_home_hay_feeding_trough — 干草饲喂槽 (furnishing, storage_chest, 2x1, 24x20x12)
 */
export function buildHayFeedingTroughRecipe() {
  const c = createHomesteadBoxCollector(24, 20, 12);
  const oakDark = 0x4c321f;
  const oakMid = 0x754e31;
  const wroughtIron = 0x363b42;
  const hayGold = 0xe3b842;
  const haySun = 0xf2cf63;
  const cloverGreen = 0x568f46;
  const grainBran = 0xb88446;
  const saltPink = 0xe0a89e;
  const brass = 0xd6a648;

  // Grounded heavy oak X-trestle end frames & lower grain-catch manger trough (y = 0..10)
  c.addBox(1, 0, 2, 4, 16, 10, oakDark, WOOD, 'manger_end_frame_west');
  c.addBox(20, 0, 2, 23, 16, 10, oakDark, WOOD, 'manger_end_frame_east');
  c.addBox(1, 5, 1, 23, 9, 11, oakMid, WOOD, 'lower_grain_trough');
  c.addBox(1, 7, 1, 3, 9, 11, wroughtIron, METAL, 'trough_iron_corner');
  c.addBox(21, 7, 1, 23, 9, 11, wroughtIron, METAL, 'trough_iron_corner');
  c.addBox(3, 8, 3, 21, 9, 9, grainBran, WOOD, 'rolled_barley_bran');

  // Upper V-slatted hay cradle rails (y = 9..17)
  c.addBox(1, 15, 1, 23, 17, 3, oakDark, WOOD, 'hay_rack_top_rail_n');
  c.addBox(1, 15, 9, 23, 17, 11, oakDark, WOOD, 'hay_rack_top_rail_s');
  const barsX = [5, 8, 11, 14, 17];
  for (let i = 0; i < barsX.length; i += 1) {
    const bx = barsX[i];
    c.addBox(bx, 9, 2, bx + 1, 16, 4, oakMid, WOOD, 'hay_slat_north');
    c.addBox(bx, 9, 8, bx + 1, 16, 10, oakMid, WOOD, 'hay_slat_south');
  }

  // Generous mound of sun-cured golden hay & dried green clover tufts
  c.addBox(3, 9, 3, 21, 17, 9, hayGold, WOOD, 'sun_cured_hay_bale');
  c.addBox(5, 16, 4, 19, 19, 8, haySun, WOOD, 'fluffed_hay_crown');
  c.addBox(8, 17, 5, 12, 20, 8, cloverGreen, WOOD, 'dried_clover_tuft');

  // Side pink mineral salt block & small brass pasture cowbell
  c.addBox(22, 10, 4, 24, 14, 8, saltPink, WOOD, 'pasture_mineral_lick');
  c.addBox(0, 12, 5, 2, 15, 7, brass, METAL, 'pasture_brass_bell');

  return c;
}

/**
 * 13. c6_home_wool_shearing_table — 剪毛木台 (furnishing, workbench_anvil, 2x1, 24x18x14)
 */
export function buildWoolShearingTableRecipe() {
  const c = createHomesteadBoxCollector(24, 18, 14);
  const elmDark = 0x523823;
  const elmSlats = 0x8a6240;
  const fleeceCream = 0xf2ecdc;
  const fleeceWarm = 0xd9ceb4;
  const wicker = 0xa37a45;
  const leatherTether = 0x753c26;
  const steelShears = 0xb8c4cf;
  const wroughtIron = 0x383e47;
  const brass = 0xd6a648;

  // 4 stout grounded elmwood legs, lower stretcher & woven fleece basket beneath (y = 0..11)
  c.addBox(2, 0, 2, 4, 11, 4, elmDark, WOOD, 'shearing_table_leg');
  c.addBox(20, 0, 2, 22, 11, 4, elmDark, WOOD, 'shearing_table_leg');
  c.addBox(2, 0, 10, 4, 11, 12, elmDark, WOOD, 'shearing_table_leg');
  c.addBox(20, 0, 10, 22, 11, 12, elmDark, WOOD, 'shearing_table_leg');
  c.addBox(3, 2, 3, 21, 3, 11, elmDark, WOOD, 'lower_basket_stretcher');

  c.addBox(6, 3, 4, 15, 8, 10, wicker, WOOD, 'wicker_wool_basket');
  c.addBox(7, 8, 5, 14, 9, 9, fleeceCream, WOOD, 'sorted_wool_locks');

  // Slatted elmwood shearing deck with iron corner brackets & gentle upright tie-post (y = 10..18)
  c.addChamferedDeck(1, 10, 1, 23, 12, 13, elmDark, elmSlats, WOOD, 'slatted_shearing_deck');
  c.addBox(1, 10, 12, 3, 12, 13, wroughtIron, METAL, 'deck_iron_corner');
  c.addBox(21, 10, 12, 23, 12, 13, wroughtIron, METAL, 'deck_iron_corner');

  c.addBox(2, 12, 6, 4, 18, 8, elmDark, WOOD, 'gentle_tether_post');
  c.addBox(3, 15, 6, 6, 17, 8, leatherTether, WOOD, 'soft_leather_collar_strap');
  c.addBox(4, 16, 8, 5, 17, 9, brass, METAL, 'collar_brass_buckle');

  // Fluffy raw fleece bundle spread on deck + forged steel spring-shears & wooden carding paddle
  c.addBox(6, 12, 3, 16, 15, 10, fleeceWarm, WOOD, 'raw_fleece_undercoat');
  c.addBox(7, 14, 4, 15, 16, 9, fleeceCream, WOOD, 'fluffy_white_fleece');
  c.addBox(17, 12, 5, 21, 13, 8, steelShears, METAL, 'spring_wool_shears');
  c.addBox(17, 12, 9, 21, 13, 11, leatherTether, WOOD, 'wool_carding_brush');

  return c;
}

/**
 * 14. c6_home_bluestone_water_trough — 青石饮水槽 (furnishing, storage_chest, 2x1, 24x18x12)
 */
export function buildBluestoneWaterTroughRecipe() {
  const c = createHomesteadBoxCollector(24, 18, 12);
  const stoneSleeper = 0x454d54;
  const bluestone = 0x5f6b75;
  const bluestoneRim = 0x798691;
  const mossGreen = 0x497843;
  const waterDeep = 0x2c6e85;
  const waterSurface = 0x6ac2d9;
  const pumpTimber = 0x5e3e26;
  const brassSpout = 0xd6a648;
  const redCopper = 0xc46b3b;

  // Grounded stone sleepers with damp green moss patches (y = 0..3)
  c.addBox(2, 0, 2, 7, 3, 10, stoneSleeper, WOOD, 'trough_stone_sleeper');
  c.addBox(17, 0, 2, 22, 3, 10, stoneSleeper, WOOD, 'trough_stone_sleeper');
  c.addBox(2, 1, 10, 6, 3, 11, mossGreen, WOOD, 'damp_trough_moss');

  // Chiselled bluestone basin walls, chamfered rim & copper drain bung (y = 2..11)
  c.addBox(1, 2, 2, 21, 10, 10, bluestone, WOOD, 'bluestone_basin_body');
  c.addBox(1, 9, 2, 21, 11, 4, bluestoneRim, WOOD, 'chiselled_rim_north');
  c.addBox(1, 9, 8, 21, 11, 10, bluestoneRim, WOOD, 'chiselled_rim_south');
  c.addBox(1, 9, 4, 3, 11, 8, bluestoneRim, WOOD, 'chiselled_rim_west');
  c.addBox(19, 9, 4, 21, 11, 8, bluestoneRim, WOOD, 'chiselled_rim_east');
  c.addBox(2, 4, 10, 4, 6, 11, redCopper, METAL, 'copper_drain_plug');

  // Clear layered spring water brimming inside trough
  c.addBox(3, 7, 4, 19, 9, 8, waterDeep, WOOD, 'spring_water_deep');
  c.addBox(3, 9, 4, 19, 10, 8, waterSurface, WOOD, 'spring_water_ripple');

  // East-end grounded timber water-column & brass hand-pump spout pouring into trough (x = 20..24)
  c.addBox(20, 0, 4, 23, 16, 8, pumpTimber, WOOD, 'well_standpipe_post');
  c.addBox(17, 13, 5, 21, 15, 7, brassSpout, METAL, 'brass_water_spout');
  c.addBox(17, 10, 5, 18, 13, 7, waterSurface, WOOD, 'flowing_water_stream');
  c.addBox(21, 15, 6, 24, 18, 7, redCopper, METAL, 'pump_lever_handle');

  return c;
}

// ============================================================================
// Group 3: 湖畔垂钓与渔获 (5 items)
// ============================================================================

/**
 * 15. c6_home_lakeside_fishing_dock — 湖畔木钓台 (furnishing, dining_table, 3x2, 36x22x24)
 */
export function buildLakesideFishingDockRecipe() {
  const c = createHomesteadBoxCollector(36, 22, 24);
  const tarPiling = 0x3b2a1e;
  const cedarStringer = 0x5e4029;
  const dockPlank = 0x8a6240;
  const hempRope = 0xc9b487;
  const canvasStool = 0xe3dac4;
  const bambooRod = 0x9eb054;
  const corkRed = 0xd43b38;
  const bucketBlue = 0x3e768c;
  const brass = 0xd6a648;
  const lanternGlow = 0xffc84d;

  // 6 grounded tar-coated lake pilings & heavy cross-stringers (y = 0..7)
  const pilings = [
    [3, 3], [17, 3], [30, 3],
    [3, 18], [17, 18], [30, 18],
  ];
  for (let i = 0; i < pilings.length; i += 1) {
    const [px, pz] = pilings[i];
    const topY = pz === 18 && px !== 17 ? 13 : 7;
    c.addBox(px, 0, pz, px + 3, topY, pz + 3, tarPiling, WOOD, 'tarred_dock_piling');
  }
  c.addBox(2, 4, 3, 34, 6, 21, cedarStringer, WOOD, 'dock_joist_frame');
  c.addChamferedDeck(1, 6, 2, 35, 8, 21, cedarStringer, dockPlank, WOOD, 'weathered_dock_planks');

  // Rope-wrapped front mooring bollards & tall lantern post (+Z lakeside edge)
  c.addBox(3, 9, 18, 6, 11, 21, hempRope, WOOD, 'bollard_hemp_lashing');
  c.addBox(30, 8, 18, 32, 20, 20, cedarStringer, WOOD, 'dock_lantern_post');
  c.addBox(30, 18, 18, 33, 20, 23, cedarStringer, WOOD, 'lantern_gallows_arm');
  c.addBox(31, 14, 21, 33, 18, 23, lanternGlow, METAL, 'night_fishing_lantern');
  c.addBox(31, 17, 21, 33, 19, 23, brass, METAL, 'lantern_brass_cap');

  // Folding pine-and-canvas angler's stool in center of dock (x = 14..21, z = 9..15)
  c.addBox(14, 8, 9, 21, 12, 15, cedarStringer, WOOD, 'angler_stool_legs');
  c.addBox(14, 12, 9, 21, 13, 15, canvasStool, WOOD, 'angler_canvas_seat');

  // Notched rod-rest holding a long bamboo fishing rod with brass reel & red cork bobber
  c.addBox(11, 8, 18, 13, 13, 20, cedarStringer, WOOD, 'notched_rod_holder');
  c.addBox(11, 11, 11, 13, 13, 24, bambooRod, WOOD, 'bamboo_fishing_rod');
  c.addBox(12, 10, 14, 13, 12, 16, brass, METAL, 'brass_spinning_reel');
  c.addBox(11, 9, 22, 13, 11, 24, corkRed, WOOD, 'red_cork_bobber');

  // Angler's wooden tackle box & water-filled keep bucket beside stool
  c.addBox(7, 8, 9, 12, 11, 13, corkRed, WOOD, 'painted_tackle_box');
  c.addBox(23, 8, 12, 28, 13, 17, tarPiling, WOOD, 'catch_keep_bucket');
  c.addBox(24, 12, 13, 27, 13, 16, bucketBlue, WOOD, 'keep_bucket_water');

  return c;
}

/**
 * 16. c6_home_willow_fish_creel — 柳编鱼篓 (furnishing, storage_chest, 1x1, 14x16x14)
 */
export function buildWillowFishCreelRecipe() {
  const c = createHomesteadBoxCollector(14, 16, 14);
  const shoreSlate = 0x5a626b;
  const osierDark = 0x6e4b2a;
  const willowGold = 0xad8245;
  const willowLight = 0xc99f5d;
  const riverMoss = 0x3b7844;
  const troutSilver = 0x9db8c9;
  const troutFin = 0xd46a4c;
  const leatherStrap = 0x5c301e;
  const brass = 0xd6a648;

  // Grounded shore-slate drip mat & dark osier base ring (y = 0..2)
  c.addBox(1, 0, 2, 13, 1, 12, shoreSlate, WOOD, 'creel_slate_mat');
  c.addBox(2, 1, 3, 11, 3, 11, osierDark, WOOD, 'creel_osier_foot');

  // Plump woven golden-willow waisted fish creel body (y = 3..11)
  c.addBox(1, 3, 2, 12, 8, 12, willowGold, WOOD, 'willow_creel_belly');
  c.addBox(2, 8, 3, 11, 11, 11, willowLight, WOOD, 'willow_creel_shoulder');
  c.addBox(1, 5, 2, 12, 6, 12, osierDark, WOOD, 'woven_rib_band');

  // Damp river-moss bed & silver-blue lake trout tails peeking under half-tilted lid
  c.addBox(3, 10, 4, 10, 12, 10, riverMoss, WOOD, 'damp_moss_bedding');
  c.addBox(7, 11, 5, 11, 14, 8, troutSilver, METAL, 'fresh_lake_trout');
  c.addBox(9, 13, 6, 12, 15, 8, troutFin, WOOD, 'trout_speckled_tail');

  // Hinged wicker creel lid, leather carrying strap & brass hasp buckle
  c.addBox(2, 11, 3, 8, 13, 11, osierDark, WOOD, 'hinged_wicker_lid');
  c.addBox(5, 8, 11, 7, 12, 12, leatherStrap, WOOD, 'leather_lid_hasp');
  c.addBox(5, 9, 12, 7, 11, 13, brass, METAL, 'creel_brass_buckle');
  c.addBox(0, 3, 6, 2, 11, 8, leatherStrap, WOOD, 'shoulder_strap_loop');

  // Small corked ceramic bait jar docked on the right of the slate mat
  c.addBox(10, 1, 8, 13, 5, 11, troutFin, WOOD, 'ceramic_bait_jar');
  c.addBox(11, 5, 9, 12, 6, 10, willowLight, WOOD, 'bait_cork_stopper');

  return c;
}

/**
 * 17. c6_home_net_drying_rack — 晒网木架 (furnishing, display_shelf, 3x1, 36x28x12)
 */
export function buildNetDryingRackRecipe() {
  const c = createHomesteadBoxCollector(36, 28, 12);
  const shoreStone = 0x626970;
  const firPole = 0x593c26;
  const crossPole = 0x825b3b;
  const netHemp = 0xc4b38f;
  const netShadow = 0x8f8268;
  const corkFloatRed = 0xc93b34;
  const corkFloatCream = 0xebe2cc;
  const claySinker = 0x8a4d36;
  const ironSpike = 0x3a4048;

  // Grounded flat shore-stone bases & twin A-frame fir standards (y = 0..27)
  c.addBox(2, 0, 2, 7, 2, 10, shoreStone, WOOD, 'rack_stone_foot_west');
  c.addBox(29, 0, 2, 34, 2, 10, shoreStone, WOOD, 'rack_stone_foot_east');

  c.addBox(3, 2, 3, 5, 26, 5, firPole, WOOD, 'aframe_leg_wn');
  c.addBox(3, 2, 7, 5, 26, 9, firPole, WOOD, 'aframe_leg_ws');
  c.addBox(3, 22, 4, 5, 27, 8, firPole, WOOD, 'aframe_apex_west');

  c.addBox(31, 2, 3, 33, 26, 5, firPole, WOOD, 'aframe_leg_en');
  c.addBox(31, 2, 7, 33, 26, 9, firPole, WOOD, 'aframe_leg_es');
  c.addBox(31, 22, 4, 33, 27, 8, firPole, WOOD, 'aframe_apex_east');

  // Horizontal drying ridge-pole, mid spreader bar & iron lashing pins
  c.addBox(1, 25, 5, 35, 27, 7, crossPole, WOOD, 'net_ridge_pole');
  c.addBox(3, 12, 3, 33, 14, 5, crossPole, WOOD, 'mid_spreader_pole');
  c.addBox(3, 25, 4, 5, 27, 8, ironSpike, METAL, 'apex_iron_pin');
  c.addBox(31, 25, 4, 33, 27, 8, ironSpike, METAL, 'apex_iron_pin');

  // Draped multi-fold knotted hemp fishing net hanging from ridge pole (y = 5..25)
  c.addBox(6, 14, 5, 30, 25, 7, netHemp, WOOD, 'draped_fishing_net_upper');
  c.addBox(7, 6, 6, 18, 15, 8, netShadow, WOOD, 'draped_net_fold_west');
  c.addBox(20, 7, 6, 29, 15, 8, netHemp, WOOD, 'draped_net_fold_east');

  // Alternating red/cream cork headline floats along top & terracotta sinker weights at hem
  const floatXs = [8, 13, 18, 23, 27];
  for (let i = 0; i < floatXs.length; i += 1) {
    const fx = floatXs[i];
    const col = i % 2 === 0 ? corkFloatRed : corkFloatCream;
    c.addBox(fx, 26, 5, fx + 2, 28, 7, col, WOOD, 'cork_headline_float');
  }
  c.addBox(8, 5, 6, 17, 6, 8, claySinker, WOOD, 'terracotta_net_sinkers');
  c.addBox(21, 6, 6, 28, 7, 8, claySinker, WOOD, 'terracotta_net_sinkers');

  // Grounded net-mending basket with wooden twine shuttles beside west leg
  c.addBox(7, 0, 3, 13, 4, 9, claySinker, WOOD, 'mending_twine_basket');
  c.addBox(8, 4, 4, 12, 5, 8, corkFloatCream, WOOD, 'wooden_net_shuttles');

  return c;
}

/**
 * 18. c6_home_live_fish_tub — 活水养鱼桶 (furnishing, storage_chest, 2x1, 22x18x14)
 */
export function buildLiveFishTubRecipe() {
  const c = createHomesteadBoxCollector(22, 18, 14);
  const timberSkid = 0x4d3320;
  const cypressStave = 0x8f643d;
  const wroughtIron = 0x363b42;
  const filterStone = 0x667078;
  const bambooPipe = 0x87a84c;
  const waterDeep = 0x266c82;
  const waterClear = 0x62bfd4;
  const carpOrange = 0xeb6e24;
  const carpSilver = 0xdbe6ed;
  const brass = 0xd6a648;

  // Grounded oak floor skids & wide stepped octagonal coopered cypress live-well tub (y = 0..11)
  c.addBox(2, 0, 2, 20, 2, 4, timberSkid, WOOD, 'tub_floor_skid_n');
  c.addBox(2, 0, 10, 20, 2, 12, timberSkid, WOOD, 'tub_floor_skid_s');
  c.addSteppedOctagonalAlongY(2, 11, 10, 7, 5, cypressStave, WOOD, 'octagonal_cypress_tub');
  c.addBox(5, 3, 2, 15, 4, 12, wroughtIron, METAL, 'tub_lower_iron_hoop');
  c.addBox(5, 8, 2, 15, 9, 12, wroughtIron, METAL, 'tub_upper_iron_hoop');
  c.addBox(9, 3, 12, 11, 5, 13, brass, METAL, 'brass_drain_cock');

  // Fresh oxygenated water layers & two swimming river carp (orange-gold & silver)
  c.addBox(6, 7, 3, 14, 9, 11, waterDeep, WOOD, 'livewell_water_deep');
  c.addBox(6, 9, 3, 14, 10, 11, waterClear, WOOD, 'livewell_water_surface');
  c.addBox(7, 9, 5, 10, 11, 7, carpOrange, WOOD, 'golden_river_carp');
  c.addBox(11, 9, 8, 13, 11, 10, carpSilver, WOOD, 'silver_stream_dace');

  // East-side grounded mossy filter-stone column & bamboo trickle-flume aerating the tub
  c.addBox(16, 0, 4, 21, 14, 10, filterStone, WOOD, 'stone_filter_pillar');
  c.addBox(13, 14, 6, 20, 16, 8, bambooPipe, WOOD, 'bamboo_aeration_flume');
  c.addBox(13, 10, 6, 14, 14, 8, waterClear, WOOD, 'trickling_spring_jet');

  // Long-handled landing dip-net resting across tub rim
  c.addBox(2, 11, 8, 16, 12, 9, timberSkid, WOOD, 'dip_net_wood_handle');
  c.addBox(2, 11, 5, 6, 13, 9, carpSilver, WOOD, 'dip_net_mesh_hoop');

  return c;
}

/**
 * 19. c6_home_mooring_wood_post — 系船木桩 (furnishing, decor, 1x1, 14x22x14)
 */
export function buildMooringWoodPostRecipe() {
  const c = createHomesteadBoxCollector(14, 22, 14);
  const graniteCurb = 0x626973;
  const dockMoss = 0x457341;
  const tarOak = 0x47301e;
  const heartOak = 0x734e31;
  const hempHawser = 0xc9b282;
  const ropeCoil = 0xa89062;
  const wroughtIron = 0x363b42;
  const redCopper = 0xc26c3b;
  const lanternGlow = 0xffc84d;

  // Grounded granite pier collar & damp waterside moss (y = 0..3)
  c.addBox(2, 0, 2, 12, 3, 12, graniteCurb, WOOD, 'granite_bollard_collar');
  c.addBox(2, 1, 11, 6, 3, 13, dockMoss, WOOD, 'waterside_stone_moss');

  // Heavychamfered tar-treated oak mooring bollard with iron cross-horn & copper weather cap (y = 3..21)
  c.addBox(4, 3, 4, 10, 19, 10, tarOak, WOOD, 'mooring_oak_post');
  c.addBox(5, 5, 10, 9, 17, 11, heartOak, WOOD, 'rubbed_oak_wear_face');
  c.addBox(2, 14, 6, 12, 16, 8, wroughtIron, METAL, 'iron_belaying_crosspin');
  c.addBox(4, 19, 4, 10, 21, 10, redCopper, METAL, 'copper_weather_cap');
  c.addBox(5, 21, 5, 9, 22, 9, redCopper, METAL, 'copper_cap_crown');

  // Thick figure-eight hemp mooring hawser wrapped around bollard + coiled rope tail on base
  c.addBox(3, 9, 3, 11, 13, 11, hempHawser, WOOD, 'wrapped_mooring_hawser');
  c.addBox(7, 3, 8, 12, 5, 13, ropeCoil, WOOD, 'coiled_hawser_tail');

  // Side forged-iron lantern hook suspending a glowing harbor marker lamp
  c.addBox(9, 16, 6, 13, 18, 8, wroughtIron, METAL, 'harbor_lamp_bracket');
  c.addBox(11, 12, 6, 13, 16, 8, lanternGlow, METAL, 'harbor_marker_flame');
  c.addBox(11, 11, 6, 13, 12, 8, wroughtIron, METAL, 'harbor_lamp_pan');

  return c;
}

export const HOMESTEAD_FARM_LIVESTOCK_RECIPES = Object.freeze({
  c6_home_red_apple_tree: buildRedAppleTreeRecipe,
  c6_home_wisteria_grape_trellis: buildWisteriaGrapeTrellisRecipe,
  c6_home_lush_tea_ridge: buildLushTeaRidgeRecipe,
  c6_home_gabled_wood_beehive: buildGabledWoodBeehiveRecipe,
  c6_home_glass_greenhouse: buildGlassGreenhouseRecipe,
  c6_home_pumpkin_veggie_bed: buildPumpkinVeggieBedRecipe,
  c6_home_herb_wood_planter: buildHerbWoodPlanterRecipe,
  c6_home_compost_ferment_bin: buildCompostFermentBinRecipe,
  c6_home_timber_livestock_pen: buildTimberLivestockPenRecipe,
  c6_home_sloped_wood_henhouse: buildSlopedWoodHenhouseRecipe,
  c6_home_wood_milking_stand: buildWoodMilkingStandRecipe,
  c6_home_hay_feeding_trough: buildHayFeedingTroughRecipe,
  c6_home_wool_shearing_table: buildWoolShearingTableRecipe,
  c6_home_bluestone_water_trough: buildBluestoneWaterTroughRecipe,
  c6_home_lakeside_fishing_dock: buildLakesideFishingDockRecipe,
  c6_home_willow_fish_creel: buildWillowFishCreelRecipe,
  c6_home_net_drying_rack: buildNetDryingRackRecipe,
  c6_home_live_fish_tub: buildLiveFishTubRecipe,
  c6_home_mooring_wood_post: buildMooringWoodPostRecipe,
});
