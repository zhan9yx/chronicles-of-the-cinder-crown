/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/homesteadRecipesWorkshopLiving.js
 * Bespoke stepped micro-voxel sculptural recipes for Groups 4-5 (17 assets):
 * - Group 4: Brewing & Artisan Sub-Profession Workshops (11 items)
 * - Group 5: Homestead Relaxation & Daily Living (6 items)
 *
 * Every recipe guarantees grounded bounds.min.y === 0, >= 9 distinct visible material colors,
 * 0 floating voxels under strict 6-neighbor grounded BFS, and zero smooth primitives.
 */

import { createHomesteadBoxCollector } from './voxelHomesteadMesher.js';

const WOOD = 0;
const METAL = 1;

// ============================================================================
// Group 4: 酿造与手工副职业坊 (11 items)
// ============================================================================

/**
 * 20. c6_home_brewing_oak_cask — 酿酒橡木桶 (furnishing, storage_chest, 2x1, 24x22x14)
 */
export function buildBrewingOakCaskRecipe() {
  const c = createHomesteadBoxCollector(24, 22, 14);
  const cradleOak = 0x452d1c;
  const toastedStave = 0x7a4f30;
  const caskHead = 0x996943;
  const wroughtIron = 0x363b42;
  const copperRivet = 0xc26d3d;
  const brassTap = 0xd6a648;
  const glassAirlock = 0x8cc9d4;
  const berryMust = 0x8c263b;
  const clayJug = 0xd9cbb4;

  // Grounded heavy cellar cradle skids, notched chocks & front spill tray (y = 0..7)
  c.addBox(3, 0, 2, 7, 7, 11, cradleOak, WOOD, 'cask_saddle_west');
  c.addBox(17, 0, 2, 21, 7, 11, cradleOak, WOOD, 'cask_saddle_east');
  c.addBox(3, 2, 5, 21, 4, 8, cradleOak, WOOD, 'saddle_tie_beam');
  c.addBox(8, 0, 10, 16, 2, 14, cradleOak, WOOD, 'cellar_drip_pan');

  // Horizontal stepped octagonal toasted-oak brewing tun along X (x = 2..22, cy = 11, cz = 6)
  c.addSteppedOctagonalAlongX(2, 22, 11, 6, 5, toastedStave, WOOD, 'octagonal_brewing_cask');
  c.addBox(2, 8, 3, 3, 14, 9, caskHead, WOOD, 'cask_head_west');
  c.addBox(21, 8, 3, 22, 14, 9, caskHead, WOOD, 'cask_head_east');

  // Forged iron barrel hoops & copper rivet studs
  c.addBox(4, 6, 1, 6, 16, 11, wroughtIron, METAL, 'cask_hoop_west');
  c.addBox(18, 6, 1, 20, 16, 11, wroughtIron, METAL, 'cask_hoop_east');
  c.addBox(4, 11, 11, 6, 13, 12, copperRivet, METAL, 'hoop_copper_rivet');
  c.addBox(18, 11, 11, 20, 13, 12, copperRivet, METAL, 'hoop_copper_rivet');

  // Top bung, berry-wine funnel & glass water-seal fermentation airlock (y = 16..22)
  c.addBox(11, 16, 5, 13, 18, 7, copperRivet, METAL, 'ferment_bung_collar');
  c.addBox(11, 18, 5, 13, 22, 7, glassAirlock, METAL, 'glass_bubbler_airlock');
  c.addBox(14, 16, 5, 17, 19, 8, berryMust, WOOD, 'crushed_berry_funnel');

  // Front brass draw-spigot & stoneware tasting jug resting on drip tray (+Z face)
  c.addBox(11, 9, 11, 13, 11, 13, brassTap, METAL, 'brewing_brass_spigot');
  c.addBox(10, 11, 12, 14, 12, 13, brassTap, METAL, 'spigot_cross_key');
  c.addBox(10, 2, 11, 14, 7, 14, clayJug, WOOD, 'stoneware_tasting_jug');
  c.addBox(11, 6, 11, 13, 8, 13, berryMust, WOOD, 'jug_ruby_cider_foam');

  return c;
}

/**
 * 21. c6_home_copper_alembic_still — 红铜蒸馏器 (furnishing, workbench_anvil, 2x1, 24x28x14)
 */
export function buildCopperAlembicStillRecipe() {
  const c = createHomesteadBoxCollector(24, 28, 14);
  const stoneSlab = 0x575f68;
  const stoveBrick = 0x874133;
  const castIron = 0x323740;
  const emberOrange = 0xf07122;
  const redCopper = 0xc76d3c;
  const brass = 0xd9a848;
  const wormTubOak = 0x6b472c;
  const coolingWater = 0x58a6bd;
  const demijohnGreen = 0x2f7556;
  const wickerWrap = 0xad8449;

  // Grounded stone fireproof pad (y = 0..2)
  c.addBox(1, 0, 1, 23, 2, 13, stoneSlab, WOOD, 'still_stone_hearth_pad');

  // Left: Red-brick firebox stove with cast-iron ash grate & glowing charcoal embers (x = 2..11, y = 2..11)
  c.addBox(2, 2, 3, 11, 11, 11, stoveBrick, WOOD, 'brick_still_furnace');
  c.addBox(4, 3, 11, 9, 7, 12, castIron, METAL, 'furnace_iron_door');
  c.addBox(5, 4, 10, 8, 6, 12, emberOrange, METAL, 'furnace_glowing_coals');

  // Hammered stepped octagonal red-copper pot boiler, onion helm & arched swan-neck pipe (y = 11..27)
  c.addSteppedOctagonalAlongY(11, 18, 6, 7, 4, redCopper, METAL, 'octagonal_copper_boiler');
  c.addBox(4, 14, 3, 9, 15, 11, brass, METAL, 'boiler_riveted_seam');
  c.addBox(4, 18, 5, 9, 22, 9, redCopper, METAL, 'alembic_onion_helm');
  c.addBox(5, 22, 6, 8, 25, 8, brass, METAL, 'helm_collar_neck');
  c.addBox(6, 25, 6, 16, 27, 8, redCopper, METAL, 'arched_swan_neck_pipe');
  c.addBox(14, 18, 6, 16, 25, 8, redCopper, METAL, 'descending_lyne_arm');

  // Right: Coopered oak cooling-water worm condenser tub on timber stand (x = 12..20, y = 2..19)
  c.addBox(12, 2, 4, 19, 7, 10, wormTubOak, WOOD, 'condenser_tub_stand');
  c.addSteppedOctagonalAlongY(7, 18, 15, 7, 4, wormTubOak, WOOD, 'oak_cooling_worm_tub');
  c.addBox(11, 10, 3, 19, 11, 11, castIron, METAL, 'worm_tub_iron_hoop');
  c.addBox(11, 15, 3, 19, 16, 11, brass, METAL, 'worm_tub_brass_hoop');
  c.addBox(13, 17, 5, 18, 18, 9, coolingWater, WOOD, 'cooling_water_bath');

  // Brass distillate outlet spout dripping into a wicker-wrapped green glass demijohn (x = 19..23)
  c.addBox(18, 8, 6, 21, 10, 8, brass, METAL, 'spirit_outlet_spout');
  c.addBox(19, 2, 5, 23, 6, 9, wickerWrap, WOOD, 'demijohn_wicker_basket');
  c.addBox(20, 6, 6, 22, 9, 8, demijohnGreen, METAL, 'emerald_spirit_carboy');

  return c;
}

/**
 * 22. c6_home_treadle_weaving_loom — 踏板织布机 (furnishing, workbench_anvil, 2x2, 24x28x24)
 */
export function buildTreadleWeavingLoomRecipe() {
  const c = createHomesteadBoxCollector(24, 28, 24);
  const cherryDark = 0x543122;
  const cherryFrame = 0x7d4c33;
  const treadleAsh = 0x9e7149;
  const warpCream = 0xebe3ce;
  const weaveIndigo = 0x2c4a78;
  const weaveCrimson = 0xa32e38;
  const weaveGold = 0xe0aa3e;
  const shuttleWalnut = 0x3b2217;
  const brass = 0xd6a648;
  const ironRatchet = 0x3b414a;

  // Grounded cherrywood side sills, 4 corner uprights & overhead castle castle-frame (y = 0..27)
  c.addBox(2, 0, 2, 4, 2, 18, cherryDark, WOOD, 'loom_sill_west');
  c.addBox(20, 0, 2, 22, 2, 18, cherryDark, WOOD, 'loom_sill_east');
  c.addBox(2, 1, 3, 22, 3, 5, cherryDark, WOOD, 'loom_rear_stretcher');

  c.addBox(2, 2, 2, 4, 16, 4, cherryFrame, WOOD, 'rear_post_west');
  c.addBox(20, 2, 2, 22, 16, 4, cherryFrame, WOOD, 'rear_post_east');
  c.addBox(2, 2, 15, 4, 16, 17, cherryFrame, WOOD, 'front_post_west');
  c.addBox(20, 2, 15, 22, 16, 17, cherryFrame, WOOD, 'front_post_east');

  c.addBox(2, 2, 8, 4, 27, 11, cherryDark, WOOD, 'castle_upright_west');
  c.addBox(20, 2, 8, 22, 27, 11, cherryDark, WOOD, 'castle_upright_east');
  c.addBox(1, 25, 8, 23, 28, 11, cherryDark, WOOD, 'castle_top_cap');

  // 4 foot treadle pedals pivoted from rear stretcher (y = 1..3, z = 5..14)
  for (const tx of [7, 10, 13, 16]) {
    c.addBox(tx, 1, 5, tx + 2, 3, 14, treadleAsh, WOOD, 'foot_treadle_pedal');
  }

  // Rear warp beam, front breast/cloth beam & iron ratchet gears (y = 11..15)
  c.addBox(3, 13, 2, 21, 15, 4, warpCream, WOOD, 'wound_warp_beam');
  c.addBox(3, 13, 15, 21, 15, 17, cherryDark, WOOD, 'front_breast_beam');
  c.addBox(22, 12, 2, 23, 16, 5, ironRatchet, METAL, 'warp_iron_ratchet');
  c.addBox(22, 12, 14, 23, 16, 17, brass, METAL, 'cloth_brass_ratchet');

  // Suspended heddle frames, reed beater & stretched warp + patterned woven cloth (y = 14..25)
  c.addBox(4, 18, 9, 20, 25, 10, treadleAsh, WOOD, 'heddle_harness_frame');
  c.addBox(4, 13, 12, 20, 21, 13, cherryFrame, WOOD, 'swinging_beater_reed');
  c.addBox(2, 14, 4, 4, 15, 15, cherryFrame, WOOD, 'loom_side_rail_w');
  c.addBox(20, 14, 4, 22, 15, 15, cherryFrame, WOOD, 'loom_side_rail_e');

  c.addBox(5, 14, 4, 19, 15, 11, warpCream, WOOD, 'taut_linen_warp_threads');
  c.addBox(5, 14, 11, 19, 15, 14, weaveIndigo, WOOD, 'woven_indigo_cloth');
  c.addBox(5, 14, 13, 19, 15, 15, weaveCrimson, WOOD, 'woven_crimson_border');
  c.addBox(8, 14, 12, 16, 16, 14, weaveGold, WOOD, 'woven_gold_motif');
  c.addBox(15, 15, 14, 19, 16, 16, shuttleWalnut, WOOD, 'wooden_boat_shuttle');

  // Grounded weaver's bench positioned at +Z front (x = 5..19, z = 19..23)
  c.addBox(6, 0, 19, 8, 8, 23, cherryDark, WOOD, 'weaver_bench_leg');
  c.addBox(16, 0, 19, 18, 8, 23, cherryDark, WOOD, 'weaver_bench_leg');
  c.addBox(5, 8, 19, 19, 10, 23, cherryFrame, WOOD, 'weaver_bench_seat');

  // V2 individual vertical reed beater comb slots, taut warp yarn grooves & boat shuttle bobbin
  for (let fx = 14; fx <= 34; fx += 10) {
    c.carveFine(fx, 31, 24, fx + 2, 40, 26);
    c.carveFine(fx, 29, 10, fx + 2, 30, 20);
  }
  c.fineBox(32, 31, 29, 36, 33, 31, warpCream, WOOD, 'shuttle_yarn_bobbin');

  return c;
}

/**
 * 23. c6_home_carpenter_planing_bench — 木工刨料台 (furnishing, workbench_anvil, 3x1, 36x22x14)
 */
export function buildCarpenterPlaningBenchRecipe() {
  // Fine 1.7cm joiner workbench grid (48x32x22 @ 0.017m => 0.816m W x 0.544m H x 0.374m D)
  const c = createHomesteadBoxCollector(48, 32, 22, { gridScale: 1 });
  const beechLeg = 0x5c3d24;
  const beechSlab = 0x996d43;
  const beechDark = 0x785230;
  const pineWorkpiece = 0xd6b072;
  const woodShavings = 0xebd196;
  const planeRosewood = 0x6e2b24;
  const steelBlade = 0xb8c4cf;
  const wroughtIron = 0x383e47;
  const brass = 0xd6a648;
  const malletOak = 0x452b1a;

  // Mortised beechwood trestle skids, 4 braced legs & lower seasoned-lumber rack (y = 0..20)
  c.addBox(4, 0, 3, 8, 3, 19, malletOak, WOOD, 'joiner_trestle_skid_w');
  c.addBox(40, 0, 3, 44, 3, 19, malletOak, WOOD, 'joiner_trestle_skid_e');
  c.addBox(4, 3, 4, 8, 20, 8, beechLeg, WOOD, 'joiner_leg_nw');
  c.addBox(40, 3, 4, 44, 20, 8, beechLeg, WOOD, 'joiner_leg_ne');
  c.addBox(4, 3, 14, 8, 20, 18, beechLeg, WOOD, 'joiner_leg_sw');
  c.addBox(40, 3, 14, 44, 20, 18, beechLeg, WOOD, 'joiner_leg_se');
  c.addBox(7, 5, 6, 41, 7, 16, beechLeg, WOOD, 'lower_timber_shelf');
  c.addBox(12, 7, 7, 35, 10, 11, pineWorkpiece, WOOD, 'stacked_seasoned_plank_1');
  c.addBox(13, 7, 12, 34, 11, 15, beechSlab, WOOD, 'stacked_seasoned_plank_2');

  // Thick laminated beechwood joiner slab with recessed rear tool-well & bench-dog holes (y = 20..24)
  c.addBox(2, 20, 3, 45, 24, 18, beechSlab, WOOD, 'thick_joiner_slab');
  c.carveFine(5, 22, 5, 42, 24, 8);
  for (const dx of [10, 16, 22, 28, 34, 40]) {
    c.fineBox(dx, 23, 16, dx + 1, 24, 17, malletOak, WOOD, 'bench_dog_hole');
  }
  c.addBox(3, 24, 3, 44, 29, 5, malletOak, WOOD, 'rear_chisel_tool_rack');

  // Front face-vise & right-end tail-vise with twin iron guide rods & wooden screw tommy-bar
  c.addBox(7, 18, 18, 17, 24, 20, malletOak, WOOD, 'front_vise_jaw');
  c.addBox(11, 20, 20, 13, 22, 22, wroughtIron, METAL, 'vise_screw_hub');
  c.addBox(9, 19, 21, 15, 21, 22, pineWorkpiece, WOOD, 'vise_tommy_bar');
  c.addBox(45, 20, 8, 48, 24, 16, malletOak, WOOD, 'tail_vise_block');
  c.fineBox(46, 21, 11, 48, 23, 13, wroughtIron, METAL, 'tail_vise_screw');

  // Clamped pine board, rosewood jack-plane with angled steel iron, curled golden shavings & tools
  c.addBox(10, 24, 9, 34, 26, 15, pineWorkpiece, WOOD, 'clamped_pine_board');
  c.addBox(18, 26, 10, 26, 29, 14, planeRosewood, WOOD, 'rosewood_jack_plane');
  c.fineBox(24, 29, 11, 26, 31, 13, beechDark, WOOD, 'plane_rear_tote');
  c.addBox(21, 28, 10, 23, 32, 14, steelBlade, METAL, 'plane_steel_iron');
  c.addBox(26, 26, 10, 32, 28, 15, woodShavings, WOOD, 'curled_wood_shavings');
  c.carveFine(28, 27, 12, 30, 28, 14);

  c.addBox(36, 24, 9, 41, 25, 13, brass, METAL, 'brass_try_square_stock');
  c.addBox(39, 24, 13, 41, 25, 17, steelBlade, METAL, 'try_square_blade');
  for (const cx of [8, 12, 16]) {
    c.fineBox(cx, 29, 3, cx + 2, 32, 5, steelBlade, METAL, 'rack_bevel_chisel');
  }
  c.addBox(21, 29, 3, 25, 32, 5, malletOak, WOOD, 'joiner_wood_mallet');

  return c;
}

/**
 * 24. c6_home_brick_wood_pottery_kiln — 砖砌柴陶窑 (furnishing, cooking_hearth, 2x2, 24x34x24)
 */
export function buildBrickWoodPotteryKilnRecipe() {
  const c = createHomesteadBoxCollector(24, 34, 24);
  const ashlarPad = 0x555d66;
  const kilnBrick = 0x944332;
  const scorchedBrick = 0x692f24;
  const wroughtIron = 0x30353d;
  const fireOrange = 0xf27121;
  const fireGold = 0xffcf54;
  const splitWood = 0x7d5333;
  const rawClay = 0x8e9296;
  const celadonGlaze = 0x82b39e;
  const brassPyro = 0xd6a648;

  // Grounded fireproof ashlar stone foundation pad (y = 0..2)
  c.addBox(1, 0, 1, 23, 2, 23, ashlarPad, WOOD, 'kiln_stone_foundation');

  // Vaulted red-firebrick downdraft kiln chamber & iron tension bands (x = 2..17, y = 2..25, z = 3..20)
  c.addBox(2, 2, 3, 17, 18, 20, kilnBrick, WOOD, 'kiln_brick_chamber');
  c.addBox(3, 18, 4, 16, 22, 19, kilnBrick, WOOD, 'kiln_vault_step1');
  c.addBox(5, 22, 6, 14, 25, 17, scorchedBrick, WOOD, 'kiln_vault_crown');
  c.addBox(2, 9, 3, 17, 10, 20, wroughtIron, METAL, 'kiln_iron_tie_band');
  c.addBox(2, 16, 3, 17, 17, 20, wroughtIron, METAL, 'kiln_iron_tie_band');

  // Rear brick chimney stack & iron damper plate (x = 6..13, y = 18..34, z = 2..7)
  c.addBox(6, 18, 2, 13, 33, 6, scorchedBrick, WOOD, 'kiln_chimney_stack');
  c.addBox(5, 32, 1, 14, 34, 7, kilnBrick, WOOD, 'chimney_brick_cap');
  c.addBox(12, 27, 3, 15, 28, 5, wroughtIron, METAL, 'chimney_damper_slide');

  // Front lower stoking firebox arch glowing with bright woodfire + spy-hole plug (+Z face)
  c.addBox(6, 2, 19, 13, 8, 21, scorchedBrick, WOOD, 'stoking_mouth_arch');
  c.addBox(7, 2, 18, 12, 6, 20, fireOrange, METAL, 'kiln_woodfire_embers');
  c.addBox(8, 4, 19, 11, 7, 20, fireGold, METAL, 'kiln_white_hot_core');
  c.addBox(8, 12, 20, 11, 15, 21, brassPyro, METAL, 'brass_spyhole_shutter');

  // Right side: Stacked dry firewood crib & potter's cooling rack with raw & celadon bowls (x = 17..23)
  c.addBox(17, 2, 13, 22, 7, 20, splitWood, WOOD, 'stacked_kiln_firewood');
  c.addBox(17, 2, 4, 23, 13, 12, splitWood, WOOD, 'pottery_cooling_shelf');
  c.addBox(18, 13, 5, 21, 17, 8, celadonGlaze, WOOD, 'glazed_celadon_vase');
  c.addBox(18, 13, 9, 21, 16, 12, rawClay, WOOD, 'bisque_clay_bowl');

  // V2 recessed arched red-brick furnace mouth, glowing hearth core & hollowed pottery vessels
  c.carveFine(14, 5, 38, 24, 13, 42);
  c.carveFine(16, 13, 38, 22, 15, 42);
  c.fineBox(15, 5, 36, 23, 9, 39, fireOrange, METAL, 'recessed_furnace_coals');
  c.fineBox(17, 7, 37, 21, 12, 39, fireGold, METAL, 'recessed_furnace_flame');
  // Hollow out potter's shelf bays & add unglazed greenware pot on mid shelf
  c.carveFine(35, 6, 10, 45, 23, 22);
  c.fineBox(34, 15, 9, 46, 17, 23, splitWood, WOOD, 'pottery_mid_shelf_plank');
  c.fineBox(37, 17, 12, 42, 22, 17, rawClay, WOOD, 'greenware_unfired_jar');
  c.fineBox(38, 22, 13, 41, 23, 16, rawClay, WOOD, 'greenware_jar_lip');
  c.carveFine(38, 29, 19, 40, 32, 22);

  return c;
}

/**
 * 25. c6_home_herb_drying_rack — 药草晾晒架 (furnishing, display_shelf, 2x1, 24x30x12)
 */
export function buildHerbDryingRackRecipe() {
  const c = createHomesteadBoxCollector(24, 30, 12);
  const cedarFrame = 0x543823;
  const bambooScreen = 0xb58e54;
  const wickerBasket = 0x99703f;
  const gingerGold = 0xe3b146;
  const mushroomCap = 0xdcd3be;
  const mintLeaf = 0x459954;
  const chiliCrimson = 0xc92c2c;
  const lavenderViolet = 0x805bb5;
  const hempCord = 0xc9be9f;
  const brass = 0xd6a648;

  // Grounded cedar uprights, iron-pinned A-braces & lower herb basket shelf (y = 0..29)
  c.addBox(1, 0, 2, 3, 29, 4, cedarFrame, WOOD, 'rack_post_wn');
  c.addBox(21, 0, 2, 23, 29, 4, cedarFrame, WOOD, 'rack_post_en');
  c.addBox(1, 0, 8, 3, 20, 10, cedarFrame, WOOD, 'rack_post_ws');
  c.addBox(21, 0, 8, 23, 20, 10, cedarFrame, WOOD, 'rack_post_es');
  c.addBox(1, 19, 3, 3, 29, 9, cedarFrame, WOOD, 'sloped_side_cheek_w');
  c.addBox(21, 19, 3, 23, 29, 9, cedarFrame, WOOD, 'sloped_side_cheek_e');

  c.addBox(2, 3, 3, 22, 4, 9, cedarFrame, WOOD, 'lower_basket_deck');
  c.addBox(5, 4, 4, 11, 8, 9, wickerBasket, WOOD, 'dried_root_basket');
  c.addBox(13, 4, 4, 19, 8, 9, wickerBasket, WOOD, 'dried_petal_basket');

  // Two removable woven-bamboo mesh drying trays spread with sliced ginger & forest mushrooms
  c.addBox(2, 10, 3, 22, 11, 10, bambooScreen, WOOD, 'bamboo_mesh_tray_low');
  c.addBox(4, 11, 4, 11, 12, 9, gingerGold, WOOD, 'sliced_turmeric_ginger');
  c.addBox(13, 11, 4, 20, 12, 9, mushroomCap, WOOD, 'sun_dried_mushrooms');

  c.addBox(2, 16, 3, 22, 17, 10, bambooScreen, WOOD, 'bamboo_mesh_tray_mid');
  c.addBox(4, 17, 4, 12, 18, 9, mintLeaf, WOOD, 'spread_peppermint_leaves');
  c.addBox(14, 17, 5, 19, 18, 8, brass, METAL, 'brass_herb_scissors');

  // Overhead drying rail suspending crimson chili ristras, lavender & mint bundles (y = 20..30)
  c.addBox(0, 28, 3, 24, 30, 8, cedarFrame, WOOD, 'top_hanging_beam');
  const hangSpecs = [
    { x: 5, col: chiliCrimson },
    { x: 9, col: lavenderViolet },
    { x: 14, col: mintLeaf },
    { x: 18, col: chiliCrimson },
  ];
  for (let i = 0; i < hangSpecs.length; i += 1) {
    const hs = hangSpecs[i];
    c.addBox(hs.x, 27, 5, hs.x + 2, 28, 7, hempCord, WOOD, 'hanging_twine_loop');
    c.addBox(hs.x, 21, 5, hs.x + 2, 27, 7, hs.col, WOOD, 'hanging_dried_bunch');
  }

  return c;
}

/**
 * 26. c6_home_stone_flour_quern — 石磨面粉台 (furnishing, workbench_anvil, 2x2, 24x22x24)
 */
export function buildStoneFlourQuernRecipe() {
  const c = createHomesteadBoxCollector(24, 22, 24);
  const oakFrame = 0x523621;
  const catchTrayWood = 0x875d3b;
  const graniteDark = 0x596069;
  const millstoneGrey = 0x7a828c;
  const wheatGold = 0xe3b43e;
  const flourWhite = 0xf5f2e9;
  const linenSack = 0xd6cab2;
  const wroughtIron = 0x363b42;
  const brass = 0xd6a648;

  // Grounded heavy oak mill table frame with 4 braced legs & iron corner plates (y = 0..11)
  const legs = [
    [3, 3], [18, 3], [3, 15], [18, 15],
  ];
  for (let i = 0; i < legs.length; i += 1) {
    const [lx, lz] = legs[i];
    c.addBox(lx, 0, lz, lx + 3, 11, lz + 3, oakFrame, WOOD, 'quern_stand_leg');
  }
  c.addBox(3, 3, 4, 21, 5, 17, oakFrame, WOOD, 'quern_lower_brace');
  c.addChamferedDeck(2, 9, 2, 22, 11, 18, oakFrame, catchTrayWood, WOOD, 'flour_catch_curb_deck');
  c.addBox(2, 9, 17, 4, 11, 18, wroughtIron, METAL, 'stand_iron_corner');
  c.addBox(20, 9, 17, 22, 11, 18, wroughtIron, METAL, 'stand_iron_corner');

  // Grooved granite lower bedstone & stepped octagonal upper runner millstone (y = 11..18)
  c.addSteppedOctagonalAlongY(11, 14, 12, 10, 6, graniteDark, WOOD, 'octagonal_bedstone');
  c.addSteppedOctagonalAlongY(14, 17, 12, 10, 5, millstoneGrey, WOOD, 'octagonal_runner_stone');
  c.addBox(11, 14, 9, 13, 19, 11, wroughtIron, METAL, 'millstone_iron_spindle');

  // Grain feed eye filled with golden wheat + upright wooden cranking handle in brass socket
  c.addBox(9, 17, 7, 15, 19, 13, catchTrayWood, WOOD, 'grain_hopper_collar');
  c.addBox(10, 18, 8, 14, 20, 12, wheatGold, WOOD, 'golden_wheat_kernels');
  c.addBox(15, 16, 13, 17, 18, 15, brass, METAL, 'handle_brass_socket');
  c.addBox(15, 17, 13, 17, 22, 15, oakFrame, WOOD, 'quern_turning_peg');

  // Front wooden flour spout pouring freshly milled white flour into agrounded open linen sack (+Z)
  c.addBox(10, 10, 16, 14, 12, 20, catchTrayWood, WOOD, 'wooden_flour_spout');
  c.addBox(11, 11, 16, 13, 13, 20, flourWhite, WOOD, 'milled_flour_stream');
  c.addBox(8, 0, 18, 16, 8, 23, linenSack, WOOD, 'open_flour_sack');
  c.addBox(9, 7, 19, 15, 10, 22, flourWhite, WOOD, 'fresh_white_flour_mound');

  return c;
}

/**
 * 27. c6_home_sugar_iron_cauldron_stove — 熬糖铁锅灶 (furnishing, cooking_hearth, 2x2, 24x24x24)
 */
export function buildSugarIronCauldronStoveRecipe() {
  const c = createHomesteadBoxCollector(24, 24, 24);
  const stonePlinth = 0x586069;
  const limeCob = 0xdcd3be;
  const stoveBrick = 0x964534;
  const castIron = 0x2c3038;
  const fireEmber = 0xf26e22;
  const syrupAmber = 0xd97f24;
  const syrupBubble = 0xf5be49;
  const oakTable = 0x6e482c;
  const brownSugar = 0x7d3f1d;
  const caneGreen = 0x6ba348;

  // Grounded stone plinth & lime-plastered brick country stove body (y = 0..12)
  c.addBox(1, 0, 1, 23, 2, 23, stonePlinth, WOOD, 'sugar_stove_plinth');
  c.addBox(2, 2, 3, 16, 12, 20, limeCob, WOOD, 'lime_plastered_stove');
  c.addBox(2, 11, 3, 16, 13, 20, stoveBrick, WOOD, 'brick_stove_coping');

  // Front stoking firebox with glowing cane-fire embers & rear brick smoke flue (y = 2..24)
  c.addBox(6, 2, 19, 12, 8, 21, stoveBrick, WOOD, 'stove_firebox_arch');
  c.addBox(7, 2, 18, 11, 6, 20, fireEmber, METAL, 'cane_fire_embers');
  c.addBox(7, 13, 2, 12, 23, 6, stoveBrick, WOOD, 'rear_brick_flue');
  c.addBox(6, 22, 1, 13, 24, 7, castIron, METAL, 'flue_spark_cap');

  // Wide-rimmed black cast-iron sugar cauldron simmering with golden-amber cane syrup (y = 12..18)
  c.addSteppedOctagonalAlongY(12, 17, 9, 12, 5, castIron, METAL, 'cast_iron_sugar_cauldron');
  c.addBox(5, 16, 8, 13, 17, 16, syrupAmber, WOOD, 'boiling_amber_syrup');
  c.addBox(7, 16, 10, 11, 18, 14, syrupBubble, WOOD, 'caramel_foam_bubbles');

  // Long wooden skimming paddle resting across cauldron rim
  c.addBox(8, 17, 10, 18, 18, 12, oakTable, WOOD, 'wooden_skimming_paddle');

  // Right side: Cooling & molding bench with freshly unmolded brown-sugar blocks & raw sugarcane stalks
  c.addBox(16, 2, 5, 22, 12, 19, oakTable, WOOD, 'sugar_molding_bench');
  c.addBox(17, 12, 6, 21, 14, 11, brownSugar, WOOD, 'molded_brown_sugar_blocks');
  c.addBox(17, 2, 19, 21, 15, 22, caneGreen, WOOD, 'bundled_sugarcane_stalks');
  // V2 recessed arched firebox, distinct brown-sugar brick grid & segmented sugarcane nodes
  c.carveFine(14, 5, 38, 22, 13, 42);
  c.fineBox(15, 5, 36, 21, 10, 39, fireEmber, METAL, 'deep_cane_fire');
  c.carveFine(36, 26, 15, 37, 28, 22);
  c.carveFine(34, 26, 18, 42, 28, 19);
  for (const cy of [10, 18, 26]) {
    c.fineBox(34, cy, 38, 42, cy + 1, 44, oakTable, WOOD, 'sugarcane_stalk_node');
  }

  return c;
}

/**
 * 28. c6_home_indigo_dye_stone_vat — 染布青石缸 (furnishing, workbench_anvil, 2x1, 24x28x14)
 */
export function buildIndigoDyeStoneVatRecipe() {
  const c = createHomesteadBoxCollector(24, 28, 14);
  const floorDeck = 0x543823;
  const bluestoneDark = 0x4b5661;
  const bluestoneRim = 0x6b7885;
  const indigoDeep = 0x1d3566;
  const indigoMid = 0x355e9e;
  const skyDip = 0x7aaed4;
  const resistCream = 0xeee7d5;
  const bambooPole = 0x9e824c;
  const brass = 0xd6a648;

  // Grounded slatted drainage duckboard platform & side Rinse bucket (y = 0..2)
  c.addBox(1, 0, 1, 23, 2, 13, floorDeck, WOOD, 'dye_drainage_duckboard');

  // Deep stepped octagonal carved bluestone indigo vat with brass hoop collar (x = 4..18, y = 2..14)
  c.addSteppedOctagonalAlongY(2, 13, 11, 7, 6, bluestoneDark, WOOD, 'octagonal_bluestone_vat');
  c.addSteppedOctagonalAlongY(12, 14, 11, 7, 6, bluestoneRim, WOOD, 'bluestone_vat_lip');
  c.addBox(5, 8, 1, 17, 9, 13, brass, METAL, 'vat_brass_collar_band');

  // Fermenting deep indigo dye liquor & airy blue-white indigo flower foam inside vat
  c.addBox(7, 11, 3, 15, 13, 11, indigoDeep, WOOD, 'indigo_dye_liquor');
  c.addBox(9, 12, 5, 13, 14, 9, skyDip, WOOD, 'indigo_ferment_flower');

  // Tall mortised oak drip-horse frame rising from duckboard over the vat (y = 2..27)
  c.addBox(2, 2, 6, 4, 27, 8, floorDeck, WOOD, 'drip_frame_post_west');
  c.addBox(19, 2, 6, 21, 27, 8, floorDeck, WOOD, 'drip_frame_post_east');
  c.addBox(1, 25, 6, 22, 27, 8, bambooPole, WOOD, 'dye_hanging_roller_bar');

  // Freshly dipped gradient-dyed cloth hanging from upper roller down into the indigo vat!
  c.addBox(7, 22, 6, 15, 28, 9, resistCream, WOOD, 'cloth_undipped_crest');
  c.addBox(7, 18, 6, 15, 22, 9, skyDip, WOOD, 'cloth_sky_gradient');
  c.addBox(7, 15, 6, 15, 18, 9, indigoMid, WOOD, 'cloth_mid_indigo');
  c.addBox(8, 13, 6, 14, 15, 8, indigoDeep, WOOD, 'cloth_deep_indigo_hem');

  // Long wooden dye-stirring rake resting from duckboard against east post
  c.addBox(21, 2, 8, 23, 22, 10, bambooPole, WOOD, 'indigo_stirring_pole');

  return c;
}

/**
 * 29. c6_home_beeswax_candle_bench — 蜂蜡浇烛台 (furnishing, workbench_anvil, 2x1, 24x26x12)
 */
export function buildBeeswaxCandleBenchRecipe() {
  const c = createHomesteadBoxCollector(24, 26, 12);
  const pineDark = 0x523722;
  const pineTop = 0x8a603c;
  const wroughtIron = 0x363b42;
  const emberGlow = 0xf27424;
  const redCopper = 0xc46b3b;
  const moltenWax = 0xf5bd33;
  const taperIvory = 0xf2ead3;
  const wickCotton = 0xd6ccb8;
  const tinMold = 0x9aa4ad;
  const brass = 0xd6a648;

  // Grounded 4-legged candlemaker's workbench with lower wax-cake storage shelf (y = 0..14)
  c.addBox(1, 0, 2, 3, 14, 4, pineDark, WOOD, 'candle_bench_leg');
  c.addBox(21, 0, 2, 23, 14, 4, pineDark, WOOD, 'candle_bench_leg');
  c.addBox(1, 0, 9, 3, 14, 11, pineDark, WOOD, 'candle_bench_leg');
  c.addBox(21, 0, 9, 23, 14, 11, pineDark, WOOD, 'candle_bench_leg');
  c.addBox(2, 3, 3, 22, 4, 10, pineDark, WOOD, 'wax_storage_shelf');
  c.addBox(5, 4, 4, 12, 7, 9, moltenWax, WOOD, 'raw_beeswax_ingots');

  c.addChamferedDeck(0, 12, 1, 24, 14, 12, pineDark, pineTop, WOOD, 'candlemaker_worktop');

  // Left: Iron charcoal brazier & hammered copper melting pot brimming with golden liquid beeswax
  c.addBox(3, 14, 4, 9, 16, 10, wroughtIron, METAL, 'wax_charcoal_brazier');
  c.addBox(5, 15, 5, 7, 16, 9, emberGlow, METAL, 'brazier_warm_coals');
  c.addSteppedOctagonalAlongY(16, 20, 6, 7, 3, redCopper, METAL, 'copper_wax_kettle');
  c.addBox(5, 19, 6, 8, 20, 9, moltenWax, WOOD, 'molten_golden_beeswax');
  c.addBox(8, 19, 7, 12, 20, 8, brass, METAL, 'brass_pouring_ladle');

  // Right & Center: Upright dipping gallows frame suspending freshly dipped yellow & ivory taper candles
  c.addBox(11, 14, 2, 13, 25, 4, pineDark, WOOD, 'dipping_frame_post_w');
  c.addBox(21, 14, 2, 23, 25, 4, pineDark, WOOD, 'dipping_frame_post_e');
  c.addBox(11, 24, 2, 23, 26, 8, pineDark, WOOD, 'dipping_cross_arm');
  c.addBox(12, 23, 6, 22, 24, 8, pineTop, WOOD, 'wick_hanging_rod');

  const tapers = [
    { x: 13, col: moltenWax },
    { x: 16, col: taperIvory },
    { x: 19, col: moltenWax },
  ];
  for (let i = 0; i < tapers.length; i += 1) {
    const tp = tapers[i];
    c.addBox(tp.x, 22, 6, tp.x + 1, 23, 7, wickCotton, WOOD, 'candle_cotton_wick');
    c.addBox(tp.x, 17, 6, tp.x + 2, 22, 8, tp.col, WOOD, 'dipped_taper_pair');
  }

  // Front-right 4-tube pewter/tin candle casting mold stand on tabletop
  c.addBox(15, 14, 8, 20, 18, 11, tinMold, METAL, 'tin_candle_mold_rack');

  return c;
}

/**
 * 30. c6_home_hide_stretching_frame — 绷皮木框架 (furnishing, workbench_anvil, 2x1, 24x28x12)
 */
export function buildHideStretchingFrameRecipe() {
  const c = createHomesteadBoxCollector(24, 28, 12);
  const birchDark = 0x543923;
  const birchPole = 0x87603e;
  const hempLacing = 0xd6c7a5;
  const hideBuckskin = 0xc99659;
  const hideSuede = 0xa3713d;
  const barkTanninJar = 0x6e3528;
  const boneScraper = 0xf0ead8;
  const wroughtIron = 0x383e47;
  const brass = 0xd6a648;

  // Grounded heavy birch trestle skids, angled knee braces & side tool tray (y = 0..27)
  c.addBox(2, 0, 2, 5, 2, 11, birchDark, WOOD, 'frame_trestle_skid_w');
  c.addBox(19, 0, 2, 22, 2, 11, birchDark, WOOD, 'frame_trestle_skid_e');
  c.addBox(2, 2, 5, 5, 27, 7, birchPole, WOOD, 'stretching_post_west');
  c.addBox(19, 2, 5, 22, 27, 7, birchPole, WOOD, 'stretching_post_east');

  c.addBox(2, 4, 4, 22, 6, 8, birchDark, WOOD, 'frame_bottom_crossbar');
  c.addBox(1, 25, 5, 23, 27, 7, birchDark, WOOD, 'frame_top_crossbar');
  c.addBox(2, 24, 5, 5, 27, 8, wroughtIron, METAL, 'corner_iron_bracket_w');
  c.addBox(19, 24, 5, 22, 27, 8, wroughtIron, METAL, 'corner_iron_bracket_e');

  // Hemp tension-cord lacing tabs along all 4 inner edges holding a taut cured buckskin hide
  c.addBox(5, 8, 5, 19, 23, 7, hempLacing, WOOD, 'hemp_tension_lacing_web');
  c.addBox(7, 9, 5, 17, 22, 7, hideBuckskin, WOOD, 'stretched_buckskin_hide');
  c.addBox(9, 11, 6, 15, 20, 7, hideSuede, WOOD, 'scraped_suede_center');

  // Lower leatherworker's tool shelf with oak-bark tanning crock, ivory bone slicker & brass awl
  c.addBox(5, 5, 7, 19, 7, 11, birchPole, WOOD, 'tanner_tool_tray');
  c.addBox(6, 7, 8, 9, 11, 11, barkTanninJar, WOOD, 'oak_bark_tanning_crock');
  c.addBox(11, 7, 8, 15, 8, 10, boneScraper, WOOD, 'bone_hide_slicker');
  c.addBox(16, 7, 8, 18, 8, 10, brass, METAL, 'brass_stitching_awl');
  // V2 open tension-lacing apertures around taut buckskin perimeter so individual hemp cords show!
  for (let fx = 12; fx <= 34; fx += 4) {
    c.carveFine(fx, 44, 10, fx + 2, 46, 14);
    c.carveFine(fx, 16, 10, fx + 2, 18, 14);
  }
  for (let fy = 20; fy <= 40; fy += 4) {
    c.carveFine(10, fy, 10, 14, fy + 2, 14);
    c.carveFine(34, fy, 10, 38, fy + 2, 14);
  }

  return c;
}

// ============================================================================
// Group 5: 庄园休憩起居 (6 items)
// ============================================================================

/**
 * 31. c6_home_hearthside_bookcase — 壁炉书架 (furnishing, cooking_hearth, 3x1, 36x34x14)
 */
export function buildHearthsideBookcaseRecipe() {
  const c = createHomesteadBoxCollector(36, 34, 14);
  const stoneHearth = 0x5c646e;
  const hearthBrick = 0x8f3f32;
  const oakDark = 0x4a301e;
  const oakWarm = 0x785032;
  const fireEmber = 0xf27121;
  const fireGold = 0xffcf52;
  const brass = 0xd6a648;
  const bookCrimson = 0x992b34;
  const bookForest = 0x2d6b4a;
  const bookCobalt = 0x2f4d7d;
  const creamPage = 0xebe1c8;

  // Grounded stone hearthstone & full-width oak plinth (y = 0..2)
  c.addBox(1, 0, 1, 35, 2, 13, oakDark, WOOD, 'bookcase_base_plinth');
  c.addBox(11, 0, 2, 25, 2, 14, stoneHearth, WOOD, 'central_hearthstone_apron');

  // Central red-brick fireplace surround, glowing log fire, brass fender & kettle (x = 12..24, y = 2..20)
  c.addBox(12, 2, 1, 24, 20, 4, stoneHearth, WOOD, 'hearth_fireback');
  c.addBox(12, 2, 4, 15, 20, 10, hearthBrick, WOOD, 'brick_hearth_jamb_w');
  c.addBox(21, 2, 4, 24, 20, 10, hearthBrick, WOOD, 'brick_hearth_jamb_e');
  c.addBox(12, 16, 4, 24, 20, 11, hearthBrick, WOOD, 'brick_hearth_arch');
  c.addBox(15, 2, 5, 21, 4, 9, fireEmber, METAL, 'cozy_hearth_embers');
  c.addBox(16, 4, 6, 20, 7, 8, fireGold, METAL, 'crackling_hearth_flames');
  c.addBox(13, 2, 12, 23, 4, 13, brass, METAL, 'brass_hearth_fender');

  // Left & Right built-in oak bookcases flanking the hearth (x = 1..12 & x = 24..35, y = 2..32)
  c.addBox(1, 2, 1, 12, 32, 3, oakDark, WOOD, 'left_wing_backboard');
  c.addBox(24, 2, 1, 35, 32, 3, oakDark, WOOD, 'right_wing_backboard');
  c.addBox(1, 2, 3, 3, 32, 10, oakWarm, WOOD, 'outer_stile_west');
  c.addBox(33, 2, 3, 35, 32, 10, oakWarm, WOOD, 'outer_stile_east');

  for (const sy of [8, 14, 20, 26]) {
    c.addBox(3, sy, 3, 12, sy + 1, 10, oakWarm, WOOD, 'left_bookshelf');
    c.addBox(24, sy, 3, 33, sy + 1, 10, oakWarm, WOOD, 'right_bookshelf');
  }

  // Continuous mantel shelf across hearth + upper over-mantel book gallery & crown cornice
  c.addBox(11, 20, 2, 25, 22, 12, oakDark, WOOD, 'hearth_oak_mantel');
  c.addBox(12, 22, 1, 24, 32, 3, oakDark, WOOD, 'overmantel_backboard');
  c.addBox(12, 26, 3, 24, 27, 9, oakWarm, WOOD, 'overmantel_book_shelf');
  c.addBox(0, 32, 0, 36, 34, 12, oakDark, WOOD, 'continuous_crown_cornice');

  // Colorful books, reading oil-lamp & ticking mantel clock
  c.addBox(3, 2, 3, 12, 8, 9, oakDark, WOOD, 'lower_cabinet_left');
  c.addBox(24, 2, 3, 33, 8, 9, oakDark, WOOD, 'lower_cabinet_right');
  c.addBox(3, 9, 3, 8, 13, 8, bookCrimson, WOOD, 'crimson_storybooks');
  c.addBox(8, 9, 3, 12, 13, 8, bookCobalt, WOOD, 'cobalt_almanacs');
  c.addBox(24, 9, 3, 29, 13, 8, bookForest, WOOD, 'herbal_lore_tomes');
  c.addBox(3, 15, 3, 10, 19, 8, bookForest, WOOD, 'shelf_books_mid_l');
  c.addBox(26, 15, 3, 33, 19, 8, bookCrimson, WOOD, 'shelf_books_mid_r');
  c.addBox(3, 21, 3, 11, 25, 8, creamPage, WOOD, 'stacked_journals');
  c.addBox(25, 21, 3, 32, 25, 8, bookCobalt, WOOD, 'astronomy_volumes');
  c.addBox(13, 27, 3, 23, 31, 8, bookCrimson, WOOD, 'overmantel_classics');

  c.addBox(16, 22, 7, 20, 26, 10, brass, METAL, 'mantel_pendulum_clock');
  c.addBox(13, 22, 8, 15, 25, 10, fireGold, METAL, 'warm_reading_oil_lamp');

  return c;
}

/**
 * 32. c6_home_courtyard_wood_swing — 庭院木秋千 (furnishing, dining_table, 3x2, 36x32x24)
 * Suspended swing bench is 100% 6-face-connected via continuous 2x2 hemp ropes -> overhead beam -> grounded A-frames.
 */
export function buildCourtyardWoodSwingRecipe() {
  const c = createHomesteadBoxCollector(36, 32, 24);
  const stonePad = 0x626973;
  const cedarDark = 0x523622;
  const cedarLight = 0x855a38;
  const wroughtIron = 0x363b42;
  const brass = 0xd6a648;
  const hempRope = 0xcfc09b;
  const cushionCream = 0xf0e7d2;
  const pillowRose = 0xc95b6b;
  const ivyLeaf = 0x387d44;
  const blossomGold = 0xf2c64d;

  // 4 grounded courtyard flagstones & twin stepped A-frame cedar swing standards (y = 0..30)
  const feet = [
    [2, 3], [2, 18], [31, 3], [31, 18],
  ];
  for (let i = 0; i < feet.length; i += 1) {
    const [fx, fz] = feet[i];
    c.addBox(fx, 0, fz, fx + 3, 2, fz + 3, stonePad, WOOD, 'swing_stone_foot');
  }

  // Left A-frame standard (stepped inward cleanly with face overlap)
  c.addBox(2, 2, 3, 5, 14, 6, cedarDark, WOOD, 'aframe_lower_nw');
  c.addBox(2, 2, 18, 5, 14, 21, cedarDark, WOOD, 'aframe_lower_sw');
  c.addBox(2, 12, 6, 5, 23, 10, cedarDark, WOOD, 'aframe_mid_nw');
  c.addBox(2, 12, 14, 5, 23, 18, cedarDark, WOOD, 'aframe_mid_sw');
  c.addBox(2, 15, 8, 5, 17, 16, cedarLight, WOOD, 'aframe_tie_bar_w');
  c.addBox(2, 21, 9, 5, 29, 15, cedarDark, WOOD, 'aframe_apex_west');

  // Right A-frame standard
  c.addBox(31, 2, 3, 34, 14, 6, cedarDark, WOOD, 'aframe_lower_ne');
  c.addBox(31, 2, 18, 34, 14, 21, cedarDark, WOOD, 'aframe_lower_se');
  c.addBox(31, 12, 6, 34, 23, 10, cedarDark, WOOD, 'aframe_mid_ne');
  c.addBox(31, 12, 14, 34, 23, 18, cedarDark, WOOD, 'aframe_mid_se');
  c.addBox(31, 15, 8, 34, 17, 16, cedarLight, WOOD, 'aframe_tie_bar_e');
  c.addBox(31, 21, 9, 34, 29, 15, cedarDark, WOOD, 'aframe_apex_east');

  // Heavy overhead ridge beam, iron eye-hangers & twining garden ivy with blossoms (y = 28..32)
  c.addBox(0, 28, 10, 36, 31, 14, cedarDark, WOOD, 'swing_overhead_beam');
  c.addBox(8, 27, 11, 10, 29, 13, wroughtIron, METAL, 'iron_swing_shackle_w');
  c.addBox(26, 27, 11, 28, 29, 13, wroughtIron, METAL, 'iron_swing_shackle_e');
  c.addBox(4, 30, 9, 16, 32, 15, ivyLeaf, WOOD, 'climbing_garden_ivy');
  c.addBox(22, 30, 9, 32, 32, 15, ivyLeaf, WOOD, 'climbing_garden_ivy');
  c.addBox(10, 31, 14, 13, 32, 16, blossomGold, WOOD, 'sunny_vine_blossoms');

  // Continuous 2x2 taut hemp suspension ropes connecting overhead shackles down to swing armrests
  c.addBox(8, 10, 11, 10, 28, 13, hempRope, WOOD, 'swing_hemp_rope_west');
  c.addBox(26, 10, 11, 28, 28, 13, hempRope, WOOD, 'swing_hemp_rope_east');

  // Suspended slatted two-person cedar swing bench, armrests, cream seat pad & rose throw pillow (y = 8..16)
  c.addBox(8, 8, 9, 28, 10, 16, cedarLight, WOOD, 'suspended_swing_seat');
  c.addBox(8, 10, 8, 10, 13, 16, cedarDark, WOOD, 'swing_armrest_west');
  c.addBox(26, 10, 8, 28, 13, 16, cedarDark, WOOD, 'swing_armrest_east');
  c.addBox(8, 10, 8, 28, 16, 10, cedarLight, WOOD, 'slatted_swing_backrest');
  c.addBox(8, 10, 15, 10, 11, 16, brass, METAL, 'armrest_brass_cap_w');
  c.addBox(26, 10, 15, 28, 11, 16, brass, METAL, 'armrest_brass_cap_e');

  c.addBox(10, 10, 10, 26, 11, 15, cushionCream, WOOD, 'swing_linen_seat_pad');
  c.addBox(11, 11, 10, 16, 14, 13, pillowRose, WOOD, 'embroidered_throw_pillow');

  return c;
}

/**
 * 33. c6_home_rattan_rocking_chair — 藤编摇椅 (furnishing, dining_table, 1x2, 16x22x22)
 */
export function buildRattanRockingChairRecipe() {
  const c = createHomesteadBoxCollector(16, 22, 22);
  const walnutRunner = 0x4d321f;
  const rattanFrame = 0x8f6438;
  const caneWeave = 0xc99f62;
  const caneLight = 0xe3c28a;
  const sageCushion = 0x628c6a;
  const knitThrow = 0xebdDC4;
  const berryStripe = 0xa83b4a;
  const brass = 0xd6a648;
  const teacupBlue = 0x4b7d9e;

  // Curved-stepped walnut rocker runners grounded cleanly along center belly (y = 0..3, z = 3..19)
  c.addBox(2, 0, 6, 4, 2, 16, walnutRunner, WOOD, 'rocker_runner_belly_w');
  c.addBox(10, 0, 6, 12, 2, 16, walnutRunner, WOOD, 'rocker_runner_belly_e');
  c.addBox(2, 1, 3, 4, 3, 7, walnutRunner, WOOD, 'rocker_tail_tip_w');
  c.addBox(10, 1, 3, 12, 3, 7, walnutRunner, WOOD, 'rocker_tail_tip_e');
  c.addBox(2, 1, 15, 4, 3, 19, walnutRunner, WOOD, 'rocker_toe_tip_w');
  c.addBox(10, 1, 15, 12, 3, 19, walnutRunner, WOOD, 'rocker_toe_tip_e');

  // Chair legs, brass binding ferrules & woven honey-rattan seat frame (y = 2..9)
  c.addBox(2, 2, 6, 4, 8, 8, rattanFrame, WOOD, 'chair_leg_nw');
  c.addBox(10, 2, 6, 12, 8, 8, rattanFrame, WOOD, 'chair_leg_ne');
  c.addBox(2, 2, 13, 4, 8, 15, rattanFrame, WOOD, 'chair_leg_sw');
  c.addBox(10, 2, 13, 12, 8, 15, rattanFrame, WOOD, 'chair_leg_se');
  c.addBox(2, 4, 13, 4, 5, 15, brass, METAL, 'rattan_brass_ferrule');
  c.addBox(10, 4, 13, 12, 5, 15, brass, METAL, 'rattan_brass_ferrule');

  c.addBox(2, 7, 6, 12, 9, 16, caneWeave, WOOD, 'woven_rattan_seat');
  c.addBox(4, 9, 8, 10, 10, 15, sageCushion, WOOD, 'sage_seat_cushion');

  // Scrolled rattan armrests & tall airy woven cane backrest with draped knit throw blanket (y = 9..22)
  c.addBox(1, 9, 6, 3, 13, 15, rattanFrame, WOOD, 'scrolled_rattan_arm_w');
  c.addBox(11, 9, 6, 13, 13, 15, rattanFrame, WOOD, 'scrolled_rattan_arm_e');
  c.addBox(2, 9, 5, 12, 20, 7, rattanFrame, WOOD, 'backrest_outer_hoop');
  c.addBox(4, 10, 5, 10, 19, 7, caneLight, WOOD, 'airy_cane_mesh_back');
  c.addBox(3, 20, 5, 11, 22, 7, rattanFrame, WOOD, 'backrest_arch_crest');

  c.addBox(5, 16, 4, 10, 22, 8, knitThrow, WOOD, 'draped_knit_throw');
  c.addBox(5, 17, 4, 10, 18, 8, berryStripe, WOOD, 'throw_berry_stripe');

  // Tiny docked side tea-rest block with warm porcelain teacup (+X side, x = 12..16)
  c.addBox(12, 0, 10, 16, 7, 14, walnutRunner, WOOD, 'side_tea_tabouret');
  c.addBox(13, 7, 11, 15, 9, 13, teacupBlue, WOOD, 'porcelain_teacup');

  return c;
}

/**
 * 34. c6_home_wood_chopping_block — 劈柴木墩 (furnishing, workbench_anvil, 2x1, 24x18x14)
 */
export function buildWoodChoppingBlockRecipe() {
  const c = createHomesteadBoxCollector(24, 18, 14);
  const earthChips = 0x5c412a;
  const oakBark = 0x452d1c;
  const heartwood = 0xd6b27c;
  const growthRing = 0xb58b52;
  const wroughtIron = 0x363b42;
  const axeSteel = 0xb8c4cf;
  const hickoryHaft = 0x8f5b34;
  const birchSplit = 0xe8e1d3;
  const gloveLeather = 0xb86d2e;

  // Grounded woodchip scatter mat & iron-banded ancient oak chopping round (x = 2..13, y = 0..11)
  c.addBox(1, 0, 2, 23, 1, 12, earthChips, WOOD, 'woodchip_ground_mat');
  c.addSteppedOctagonalAlongY(1, 11, 7, 7, 4, oakBark, WOOD, 'octagonal_oak_stump_bark');
  c.addSteppedOctagonalAlongY(10, 12, 7, 7, 3, heartwood, WOOD, 'exposed_heartwood_face');
  c.addBox(6, 11, 6, 8, 12, 8, growthRing, WOOD, 'heartwood_core_grain');
  c.addBox(3, 6, 3, 11, 7, 11, wroughtIron, METAL, 'stump_iron_hoop');

  // Forged steel splitting axe bitten into top of chopping block with angled hickory handle (y = 11..18)
  c.addBox(6, 11, 6, 10, 14, 8, axeSteel, METAL, 'wedged_splitting_axe_head');
  c.addBox(6, 12, 6, 8, 14, 8, wroughtIron, METAL, 'axe_poll_eye');
  c.addBox(8, 13, 6, 13, 16, 8, hickoryHaft, WOOD, 'angled_hickory_haft_low');
  c.addBox(11, 15, 6, 15, 18, 8, hickoryHaft, WOOD, 'angled_hickory_haft_high');

  // Right side: Pegged timber firewood rack neatly stacked with split birch & oak billets + work gloves
  c.addBox(13, 1, 3, 22, 2, 11, oakBark, WOOD, 'firewood_crib_base');
  c.addBox(21, 2, 3, 23, 12, 11, oakBark, WOOD, 'firewood_crib_endpost');
  c.addBox(14, 2, 4, 21, 6, 10, growthRing, WOOD, 'stacked_oak_billets');
  c.addBox(14, 6, 4, 21, 10, 10, birchSplit, WOOD, 'stacked_birch_quarters');
  c.addBox(16, 10, 6, 20, 11, 9, gloveLeather, WOOD, 'leather_work_gloves');

  return c;
}

/**
 * 35. c6_home_hemp_clothesline_rack — 麻绳晾衣架 (furnishing, decor, 3x1, 36x28x12)
 */
export function buildHempClotheslineRackRecipe() {
  const c = createHomesteadBoxCollector(36, 28, 12);
  const stoneBallast = 0x616973;
  const pinePost = 0x5e4028;
  const crossArm = 0x8a623f;
  const hempLine = 0xd1c199;
  const woodPeg = 0xb5864c;
  const linenShirt = 0xf5f2e9;
  const apronBlue = 0x467eb3;
  const towelTerracotta = 0xc95f42;
  const towelGold = 0xe8b84b;
  const wickerBasket = 0x99703d;
  const ironHook = 0x383e47;

  // Grounded stone-weighted cross-skid bases & tall pine T-posts (y = 0..27)
  c.addBox(2, 0, 2, 6, 2, 10, stoneBallast, WOOD, 'post_ballast_west');
  c.addBox(30, 0, 2, 34, 2, 10, stoneBallast, WOOD, 'post_ballast_east');
  c.addBox(3, 2, 5, 5, 27, 7, pinePost, WOOD, 'clothesline_post_west');
  c.addBox(31, 2, 5, 33, 27, 7, pinePost, WOOD, 'clothesline_post_east');
  c.addBox(3, 24, 3, 5, 26, 9, crossArm, WOOD, 'post_crossarm_west');
  c.addBox(31, 24, 3, 33, 26, 9, crossArm, WOOD, 'post_crossarm_east');
  c.addBox(5, 24, 5, 6, 26, 7, ironHook, METAL, 'line_iron_cleat_w');
  c.addBox(30, 24, 5, 31, 26, 7, ironHook, METAL, 'line_iron_cleat_e');

  // Taut hemp clothesline & wooden clothespins spanning between posts (y = 24..27)
  c.addBox(5, 25, 5, 31, 26, 7, hempLine, WOOD, 'taut_hemp_clothesline');

  // 1) Airing crisp white linen shirt with short sleeves (x = 7..14, y = 13..25)
  c.addBox(7, 20, 5, 15, 25, 7, linenShirt, WOOD, 'hanging_shirt_shoulders');
  c.addBox(9, 13, 5, 13, 20, 7, linenShirt, WOOD, 'hanging_shirt_body');
  c.addBox(9, 25, 5, 10, 27, 7, woodPeg, WOOD, 'wooden_clothespin');
  c.addBox(12, 25, 5, 13, 27, 7, woodPeg, WOOD, 'wooden_clothespin');

  // 2) Sky-blue homestead kitchen apron (x = 16..21, y = 12..25)
  c.addBox(16, 12, 5, 21, 25, 7, apronBlue, WOOD, 'hanging_homestead_apron');
  c.addBox(17, 17, 7, 20, 20, 8, linenShirt, WOOD, 'apron_front_pocket');
  c.addBox(18, 25, 5, 19, 27, 7, woodPeg, WOOD, 'wooden_clothespin');

  // 3) Warm terracotta & sunny-gold striped bath towel (x = 23..29, y = 14..25)
  c.addBox(23, 14, 5, 29, 25, 7, towelTerracotta, WOOD, 'hanging_striped_towel');
  c.addBox(23, 16, 5, 29, 18, 7, towelGold, WOOD, 'towel_sunny_band');
  c.addBox(25, 25, 5, 27, 27, 7, woodPeg, WOOD, 'wooden_clothespin');

  // Grounded wicker laundry basket with folded dry linens docked against west post
  c.addBox(5, 0, 4, 12, 5, 10, wickerBasket, WOOD, 'wicker_laundry_basket');
  c.addBox(6, 5, 5, 11, 7, 9, linenShirt, WOOD, 'folded_fresh_linens');

  return c;
}

/**
 * 36. c6_home_patio_tea_table — 露台圆茶桌 (furnishing, dining_table, 2x2, 24x18x24)
 * Strictly stepped octagonal teak tea table (stepped_octagonal_table, zero smooth tokens).
 */
export function buildPatioTeaTableRecipe() {
  const c = createHomesteadBoxCollector(24, 18, 24);
  const teakDark = 0x4f331f;
  const teakWarm = 0x855836;
  const rattanStool = 0xb5884e;
  const cushionCream = 0xf2ebd9;
  const laceRunner = 0xe8e0cf;
  const celadonPot = 0x7cb39d;
  const pastryGold = 0xe6a83e;
  const berryTart = 0xc93445;
  const budVaseCobalt = 0x355c96;
  const brass = 0xd6a648;

  // Grounded cross-footed teak pedestal & central column with brass collar (y = 0..11)
  c.addBox(7, 0, 11, 17, 2, 13, teakDark, WOOD, 'tea_table_pedestal_ew');
  c.addBox(11, 0, 7, 13, 2, 17, teakDark, WOOD, 'tea_table_pedestal_ns');
  c.addBox(10, 2, 10, 14, 11, 14, teakDark, WOOD, 'tea_table_pillar');
  c.addBox(10, 6, 10, 14, 7, 14, brass, METAL, 'pillar_brass_collar');

  // Stepped octagonal teakwood patio tabletop & embroidered cream lace runner (y = 11..13)
  c.addSteppedOctagonalAlongY(11, 13, 12, 12, 6, teakWarm, WOOD, 'stepped_octagonal_tabletop');
  c.addBox(10, 13, 7, 14, 14, 17, laceRunner, WOOD, 'embroidered_table_runner');

  // Afternoon tea service: celadon teapot, twin teacups, brass pastry stand with berry tart & cobalt bud vase
  c.addBox(9, 13, 10, 12, 17, 13, celadonPot, WOOD, 'celadon_teapot');
  c.addBox(8, 13, 14, 10, 15, 16, celadonPot, WOOD, 'porcelain_teacup_s');
  c.addBox(14, 13, 8, 16, 15, 10, celadonPot, WOOD, 'porcelain_teacup_n');

  c.addBox(13, 13, 12, 16, 16, 15, brass, METAL, 'brass_cake_tier');
  c.addBox(13, 16, 12, 16, 17, 15, pastryGold, WOOD, 'honey_sponge_cake');
  c.addBox(14, 17, 13, 15, 18, 14, berryTart, WOOD, 'strawberry_crown');
  c.addBox(10, 13, 8, 12, 17, 10, budVaseCobalt, WOOD, 'cobalt_flower_vase');

  // Twin cushioned woven-rattan patio stools positioned West (x = 1..5) & East (x = 19..23)
  c.addBox(1, 0, 9, 5, 7, 15, rattanStool, WOOD, 'patio_rattan_stool_west');
  c.addBox(1, 7, 9, 5, 8, 15, cushionCream, WOOD, 'stool_cushion_west');

  c.addBox(19, 0, 9, 23, 7, 15, rattanStool, WOOD, 'patio_rattan_stool_east');
  c.addBox(19, 7, 9, 23, 8, 15, cushionCream, WOOD, 'stool_cushion_east');

  return c;
}

export const HOMESTEAD_WORKSHOP_LIVING_RECIPES = Object.freeze({
  c6_home_brewing_oak_cask: buildBrewingOakCaskRecipe,
  c6_home_copper_alembic_still: buildCopperAlembicStillRecipe,
  c6_home_treadle_weaving_loom: buildTreadleWeavingLoomRecipe,
  c6_home_carpenter_planing_bench: buildCarpenterPlaningBenchRecipe,
  c6_home_brick_wood_pottery_kiln: buildBrickWoodPotteryKilnRecipe,
  c6_home_herb_drying_rack: buildHerbDryingRackRecipe,
  c6_home_stone_flour_quern: buildStoneFlourQuernRecipe,
  c6_home_sugar_iron_cauldron_stove: buildSugarIronCauldronStoveRecipe,
  c6_home_indigo_dye_stone_vat: buildIndigoDyeStoneVatRecipe,
  c6_home_beeswax_candle_bench: buildBeeswaxCandleBenchRecipe,
  c6_home_hide_stretching_frame: buildHideStretchingFrameRecipe,
  c6_home_hearthside_bookcase: buildHearthsideBookcaseRecipe,
  c6_home_courtyard_wood_swing: buildCourtyardWoodSwingRecipe,
  c6_home_rattan_rocking_chair: buildRattanRockingChairRecipe,
  c6_home_wood_chopping_block: buildWoodChoppingBlockRecipe,
  c6_home_hemp_clothesline_rack: buildHempClotheslineRackRecipe,
  c6_home_patio_tea_table: buildPatioTeaTableRecipe,
});
