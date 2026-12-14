/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/feastSculptRecipes.js
 * 32 bespoke multi-layered 3D micro-voxel culinary & camp-cookware sculpt recipes for
 * Round C6 Agent 7 (`pack_c6_camp_feasts_and_tavern_dishes`).
 *
 * Every recipe sculpts:
 *   1. Base tableware / stove / charcoal tier (oak board, iron lug ears, terracotta rim, ember bed)
 *   2. Main meat / fish / loaf / stew anatomical tier (sear marks, golden skin, pink core, ivory bone)
 *   3. Sauce / broth / herb / butter / lemon garnish tier (>= 10 distinct exposed RGB colors, 0 floating)
 */

import { FEAST_PALETTE as P, createFeastVoxelCollector } from './feastVoxelMesher.js';

export const FEAST_RECIPE_MAP = Object.freeze({
  /* ==========================================================================
   * Group 1: 营地大锅、烤架与酒具 (8 items)
   * ======================================================================== */

  // 1. 黑铁大锅
  c6_feast_cast_iron_camp_cauldron() {
    const c = createFeastVoxelCollector(20, 18, 20);
    // Stone hearth curb + glowing charcoal & ember bed (y = 0..3)
    c.addOctSlab(0, 2, 10, 10, 8, 8, P.stoneHearth, 'vessel', 'hearth_stones');
    c.addOctSlab(1, 3, 10, 10, 6, 6, P.charcoalBlack, 'vessel', 'charcoal_bed', 'ember_glow', P.emberOrange);
    c.dabList([[8, 3, 9, P.emberGold], [12, 3, 11, P.emberCrimson], [10, 3, 8, P.emberGold]]);
    // Three iron cauldron legs + wide cast-iron belly & twin lug handles
    c.addBox(5, 2, 5, 7, 6, 7, P.castIronDark, 'vessel', 'iron_leg');
    c.addBox(13, 2, 5, 15, 6, 7, P.castIronDark, 'vessel', 'iron_leg');
    c.addBox(9, 2, 13, 11, 6, 15, P.castIronDark, 'vessel', 'iron_leg');
    c.addOctSlab(4, 11, 10, 10, 7, 7, P.castIronDark, 'vessel', 'cauldron_belly');
    c.addOctSlab(11, 13, 10, 10, 8, 8, P.castIronRim, 'vessel', 'cauldron_rim');
    c.addBox(1, 10, 9, 3, 12, 11, P.wroughtSteel, 'vessel', 'lug_ear_l');
    c.addBox(17, 10, 9, 19, 12, 11, P.wroughtSteel, 'vessel', 'lug_ear_r');
    // Simmering golden bone broth + braised meat chunks, bone shank, carrots & herbs
    c.addOctSlab(12, 13, 10, 10, 6, 6, P.goldenBroth, 'food', 'rich_broth', 'broth_ripple', P.creamBroth);
    c.addBox(7, 13, 8, 10, 15, 11, P.roastBrown, 'food', 'braised_chunk', 'meat_marble', P.searBarkDark);
    c.addBox(11, 13, 10, 14, 14, 13, P.meatRuby, 'food', 'meat_cube');
    c.addBox(8, 14, 11, 12, 16, 12, P.boneIvory, 'food', 'marrow_bone');
    c.addBox(11, 13, 7, 13, 14, 9, P.carrotOrange, 'food', 'root_carrot');
    c.dabList([
      [9, 13, 7, P.rosemaryGreen],
      [10, 13, 13, P.parsleyBright],
      [13, 13, 9, P.butterYellow],
    ]);
    return c;
  },

  // 2. 手摇烤肉架
  c6_feast_hand_crank_roast_spit() {
    const c = createFeastVoxelCollector(24, 18, 16);
    // Stone firepit trough + glowing charcoal & ash bed
    c.addBox(3, 0, 4, 21, 2, 12, P.stoneHearth, 'vessel', 'firepit_curb');
    c.addBox(5, 2, 5, 19, 3, 11, P.charcoalBlack, 'vessel', 'charcoal_bed', 'ember_glow', P.emberOrange);
    c.dabList([[8, 3, 7, P.emberGold], [13, 3, 9, P.emberCrimson], [16, 3, 6, P.emberGold]]);
    // Twin iron spit uprights + horizontal iron skewer bar + oak hand-crank
    c.addBox(3, 2, 7, 5, 13, 9, P.castIronDark, 'vessel', 'upright_l');
    c.addBox(19, 2, 7, 21, 13, 9, P.castIronDark, 'vessel', 'upright_r');
    c.addBox(2, 10, 7, 22, 11, 9, P.wroughtSteel, 'vessel', 'spit_rod');
    c.addBox(21, 10, 8, 23, 14, 9, P.wroughtSteel, 'vessel', 'crank_arm');
    c.addBox(22, 13, 8, 24, 14, 10, P.oakWarm, 'vessel', 'crank_handle');
    // Score-crusted beast haunch roast on the spit with exposed ivory bone ends & pink cut seam
    c.addBox(6, 9, 7, 18, 12, 9, P.boneIvory, 'food', 'haunch_bone');
    c.addBox(8, 7, 5, 16, 14, 11, P.crispySkinAmber, 'food', 'roast_haunch', 'sear_stripes', P.searBarkDark);
    c.addBox(9, 8, 6, 15, 13, 10, P.roastBrown, 'food', 'roast_inner');
    c.addBox(11, 10, 4, 14, 13, 5, P.meatPinkCore, 'food', 'juicy_cut_core');
    c.addBox(10, 14, 6, 15, 15, 10, P.crispyGold, 'food', 'fat_cap', 'crust_score', P.honeyGlaze);
    c.dabList([
      [11, 15, 8, P.rosemaryGreen],
      [12, 15, 7, P.parsleyBright],
      [14, 15, 8, P.butterYellow],
    ]);
    return c;
  },

  // 3. 炖汤粗陶钵
  c6_feast_stew_terracotta_pot() {
    const c = createFeastVoxelCollector(18, 16, 18);
    // Woven straw trivet mat + speckled rough terracotta belly & twin clay ears
    c.addOctSlab(0, 1, 9, 9, 7, 7, P.bambooWicker, 'vessel', 'straw_trivet', 'wicker_weave', P.bambooPale);
    c.addOctSlab(1, 8, 9, 9, 6, 6, P.terracottaDark, 'vessel', 'clay_belly', 'wood_grain', P.terracottaWarm);
    c.addOctSlab(8, 10, 9, 9, 7, 7, P.terracottaWarm, 'vessel', 'clay_rim');
    c.addBox(1, 6, 8, 3, 8, 10, P.terracottaDark, 'vessel', 'clay_ear_l');
    c.addBox(15, 6, 8, 17, 8, 10, P.terracottaDark, 'vessel', 'clay_ear_r');
    // Thick ivory-gold mutton & root stew + braised ribs, potatoes, carrots & melted butter
    c.addOctSlab(9, 10, 9, 9, 5, 5, P.creamBroth, 'food', 'stew_surface', 'broth_ripple', P.goldenBroth);
    c.addBox(6, 10, 7, 9, 12, 10, P.roastBrown, 'food', 'mutton_chunk', 'sear_stripes', P.searBarkDark);
    c.addBox(9, 10, 9, 12, 11, 12, P.crumbSoft, 'food', 'potato_chunk');
    c.addBox(10, 10, 6, 12, 11, 8, P.carrotOrange, 'food', 'carrot_chunk');
    c.addBox(7, 11, 10, 9, 12, 11, P.boneIvory, 'food', 'rib_tip');
    c.dabList([
      [9, 10, 8, P.butterYellow],
      [8, 10, 11, P.parsleyBright],
      [11, 10, 10, P.rosemaryGreen],
      [10, 11, 7, P.chiliOilRed],
    ]);
    return c;
  },

  // 4. 三层烘饼架
  c6_feast_three_tier_flatbread_rack() {
    const c = createFeastVoxelCollector(18, 22, 18);
    // Wrought-iron footed cross base + central spine post & top carry handle
    c.addBox(4, 0, 8, 14, 1, 10, P.castIronDark, 'vessel', 'iron_foot_x');
    c.addBox(8, 0, 4, 10, 1, 14, P.castIronDark, 'vessel', 'iron_foot_z');
    c.addBox(8, 1, 8, 10, 20, 10, P.wroughtSteel, 'vessel', 'center_post');
    c.addBox(7, 20, 8, 11, 21, 10, P.brassTrim, 'vessel', 'top_finial');
    // 3 stepped wooden/slate serving trays
    c.addOctSlab(2, 3, 9, 9, 7, 7, P.oakDark, 'vessel', 'tier_1_tray');
    c.addOctSlab(8, 9, 9, 9, 6, 6, P.oakWarm, 'vessel', 'tier_2_tray');
    c.addOctSlab(14, 15, 9, 9, 5, 5, P.oakLight, 'vessel', 'tier_3_tray');
    // Tier 1: Blistered camp flatbreads + herb olive-oil dip cup
    c.addBox(4, 3, 5, 8, 4, 12, P.crustGolden, 'food', 'flatbread_l', 'crust_score', P.searBarkDark);
    c.addBox(10, 3, 5, 14, 4, 11, P.waffleAmber, 'food', 'flatbread_r', 'crust_score', P.crustMahogany);
    c.addBox(10, 3, 11, 13, 5, 14, P.porcelainWhite, 'food', 'dip_cup');
    c.dab(11, 5, 12, P.honeyGlaze);
    // Tier 2: Golden sesame scones & melting butter pats
    c.addBox(5, 9, 6, 8, 11, 9, P.crustGolden, 'food', 'scone_a');
    c.addBox(10, 9, 9, 13, 11, 12, P.crustMahogany, 'food', 'scone_b');
    c.dabList([[6, 11, 7, P.butterYellow], [11, 11, 10, P.crumbSoft], [11, 9, 6, P.rosemaryGreen]]);
    // Tier 3: Rosemary honey-glazed focaccia wedges & berry jam
    c.addBox(6, 15, 6, 8, 17, 11, P.waffleAmber, 'food', 'focaccia_l');
    c.addBox(10, 15, 7, 12, 17, 12, P.crustGolden, 'food', 'focaccia_r');
    c.dabList([[7, 17, 8, P.parsleyBright], [11, 17, 9, P.berryCrimson], [7, 17, 10, P.honeyGlaze]]);
    return c;
  },

  // 5. 封泥果酒坛
  c6_feast_mud_sealed_fruit_wine_jar() {
    const c = createFeastVoxelCollector(18, 18, 18);
    // Woven rush base pad + glazed stoneware amphora jar with rope harness
    c.addOctSlab(0, 1, 8, 9, 5, 5, P.bambooWicker, 'vessel', 'straw_ring', 'wicker_weave', P.bambooPale);
    c.addOctSlab(1, 4, 8, 9, 5, 5, P.terracottaDark, 'vessel', 'jar_foot');
    c.addOctSlab(4, 11, 8, 9, 6, 6, P.terracottaWarm, 'vessel', 'jar_belly', 'wood_grain', P.oakDark);
    c.addOctSlab(11, 13, 8, 9, 4, 4, P.terracottaDark, 'vessel', 'jar_neck');
    // Red cloth & ochre sealing clay cap + stamped wax crest
    c.addOctSlab(13, 15, 8, 9, 5, 5, P.berryCrimson, 'food', 'seal_cloth');
    c.addBox(6, 15, 7, 10, 17, 11, P.bambooPale, 'food', 'ochre_mud_seal');
    c.dab(8, 17, 9, P.chiliOilRed);
    // Companion porcelain tasting saucer filled with ruby berry wine & fresh berries on ground mat
    c.addBox(12, 0, 6, 17, 1, 12, P.oakDark, 'vessel', 'tasting_mat');
    c.addBox(13, 1, 7, 16, 3, 10, P.porcelainWhite, 'vessel', 'wine_bowl');
    c.addBox(14, 2, 8, 15, 3, 9, P.mulledRuby, 'food', 'ruby_fruit_wine');
    c.addBox(13, 1, 10, 16, 2, 12, P.blueberryDeep, 'food', 'fresh_berries');
    c.dabList([[15, 2, 11, P.berryCrimson], [14, 2, 11, P.mintFresh], [11, 1, 12, P.brassTrim]]);
    return c;
  },

  // 6. 长嘴铜茶壶
  c6_feast_long_spout_copper_teapot() {
    const c = createFeastVoxelCollector(22, 18, 18);
    // Brass-trimmed oak tray + pierced charcoal tea-warmer stove
    c.addBox(2, 0, 4, 20, 1, 14, P.oakDark, 'vessel', 'tea_tray', 'wood_grain', P.oakWarm);
    c.addOctSlab(1, 4, 9, 9, 4, 4, P.castIronDark, 'vessel', 'warmer_stove');
    c.addBox(8, 2, 5, 10, 3, 13, P.emberOrange, 'vessel', 'tea_charcoal', 'ember_glow', P.emberGold);
    // Hammered burnished-copper kettle body, walnut side handle, lid finial & long stepped spout
    c.addOctSlab(4, 11, 9, 9, 5, 5, P.copperBurnished, 'vessel', 'copper_belly', 'meat_marble', P.copperHighlight);
    c.addOctSlab(11, 13, 9, 9, 3, 3, P.brassTrim, 'vessel', 'kettle_lid');
    c.addBox(8, 13, 8, 10, 15, 10, P.brassBright, 'vessel', 'lid_knob');
    c.addBox(2, 7, 8, 4, 12, 10, P.oakWarm, 'vessel', 'walnut_handle');
    // Stepped gooseneck long pouring spout (+X)
    c.addBox(14, 6, 8, 16, 9, 10, P.copperBurnished, 'food', 'spout_base');
    c.addBox(16, 8, 8, 18, 12, 10, P.copperHighlight, 'food', 'spout_mid');
    c.addBox(18, 11, 8, 20, 13, 10, P.brassBright, 'food', 'spout_tip');
    // Celadon teacup with steaming amber herbal tea & lemon-mint garnish on tray
    c.addBox(15, 1, 10, 19, 4, 13, P.celadonGlaze, 'food', 'celadon_cup');
    c.addBox(16, 3, 11, 18, 4, 12, P.honeyGlaze, 'food', 'amber_tea');
    c.dabList([[17, 4, 11, P.mintFresh], [15, 4, 12, P.lemonYellow], [5, 1, 12, P.porcelainWhite]]);
    return c;
  },

  // 7. 炭火炙鱼网
  c6_feast_charcoal_fish_grill_net() {
    const c = createFeastVoxelCollector(22, 14, 18);
    // Firebrick rectangular brazier + glowing red-orange charcoal bed
    c.addBox(3, 0, 4, 17, 3, 14, P.terracottaDark, 'vessel', 'brick_brazier');
    c.addBox(4, 2, 5, 16, 4, 13, P.charcoalBlack, 'vessel', 'grill_coals', 'ember_glow', P.emberOrange);
    c.dabList([[6, 4, 7, P.emberGold], [11, 4, 10, P.emberCrimson], [14, 4, 8, P.emberGold]]);
    // Hinged steel wire grill frame + long wooden clamping handle (+X)
    c.addBox(2, 4, 3, 18, 5, 15, P.wroughtSteel, 'vessel', 'wire_grill_frame', 'sear_stripes', P.castIronDark);
    c.addBox(18, 4, 8, 22, 5, 10, P.oakWarm, 'vessel', 'wood_clamp_handle');
    // Twin whole salt-crusted grilled river fish with blistered golden skin, white meat & grill marks
    c.addBox(5, 5, 5, 15, 7, 8, P.crispyGold, 'food', 'grilled_fish_a', 'sear_stripes', P.searBarkDark);
    c.addBox(4, 5, 6, 5, 7, 7, P.pewterHighlight, 'food', 'fish_tail_a');
    c.addBox(5, 5, 10, 15, 7, 13, P.troutOlive, 'food', 'grilled_fish_b', 'sear_stripes', P.crispySkinAmber);
    c.addBox(15, 5, 11, 16, 7, 12, P.pewterHighlight, 'food', 'fish_tail_b');
    c.addBox(8, 7, 6, 12, 8, 7, P.codFlakeWhite, 'food', 'flaky_flesh_seam');
    // Lemon slices, coarse sea salt & rosemary sprigs on top
    c.dabList([
      [9, 7, 11, P.lemonYellow],
      [10, 7, 11, P.lemonYellow],
      [12, 7, 6, P.rosemaryGreen],
      [7, 7, 12, P.parsleyBright],
      [13, 7, 11, P.chiliOilRed],
    ]);
    return c;
  },

  // 8. 橡木麦酒桶
  c6_feast_oak_malt_ale_keg() {
    const c = createFeastVoxelCollector(20, 18, 22);
    // Heavy dark-oak cradle trestle + front drip tray
    c.addBox(4, 0, 3, 16, 3, 6, P.oakDark, 'vessel', 'cradle_rear');
    c.addBox(4, 0, 12, 16, 3, 15, P.oakDark, 'vessel', 'cradle_front');
    c.addBox(6, 0, 6, 14, 2, 19, P.slatePlatter, 'vessel', 'drip_base');
    // Horizontal coopered oak barrel bound with forged iron hoops
    c.addBox(5, 3, 2, 15, 13, 16, P.oakWarm, 'vessel', 'barrel_staves', 'wood_grain', P.oakLight);
    c.addBox(4, 4, 4, 16, 12, 6, P.castIronDark, 'vessel', 'iron_hoop_rear');
    c.addBox(4, 4, 12, 16, 12, 14, P.castIronDark, 'vessel', 'iron_hoop_front');
    c.addBox(9, 13, 8, 11, 15, 10, P.brassTrim, 'food', 'top_bung_plug');
    // Brass tap spigot on +Z head + frothy pewter mug overflowing with creamy white ale head
    c.addBox(9, 6, 16, 11, 8, 19, P.brassBright, 'food', 'brass_spigot');
    c.addBox(8, 2, 16, 12, 6, 20, P.pewterBody, 'food', 'ale_tankard');
    c.addBox(12, 3, 17, 13, 5, 19, P.pewterHighlight, 'food', 'tankard_handle');
    c.addBox(8, 5, 16, 12, 7, 20, P.eggWhite, 'food', 'creamy_ale_foam');
    c.dabList([
      [9, 5, 15, P.goldenBroth],
      [10, 7, 18, P.crumbSoft],
      [7, 2, 18, P.honeyGlaze],
    ]);
    return c;
  },

  /* ==========================================================================
   * Group 2: 酒馆硬菜与海鲜盛宴 (10 items)
   * ======================================================================== */

  // 9. 盐渍鳕鱼排
  c6_feast_salted_cod_fillet_steak() {
    const c = createFeastVoxelCollector(20, 12, 18);
    // Dark slate & warm oak rimmed oval platter
    c.addOctSlab(0, 1, 10, 9, 8, 7, P.oakWarm, 'vessel', 'oak_platter_base');
    c.addOctSlab(1, 2, 10, 9, 7, 6, P.slatePlatter, 'vessel', 'slate_inlay');
    c.addBox(5, 2, 5, 15, 3, 13, P.goldenBroth, 'food', 'garlic_herb_oil', 'broth_ripple', P.butterYellow);
    // Two thick pan-seared salted cod steaks: snowy flaky flesh + crispy golden-seared skin cap
    c.addBox(5, 3, 6, 10, 6, 12, P.codFlakeWhite, 'food', 'cod_fillet_l');
    c.addBox(5, 6, 6, 10, 7, 12, P.crispyGold, 'food', 'cod_skin_l', 'sear_stripes', P.crustMahogany);
    c.addBox(11, 3, 5, 15, 5, 11, P.codFlakeWhite, 'food', 'cod_fillet_r');
    c.addBox(11, 5, 5, 15, 6, 11, P.crispySkinAmber, 'food', 'cod_skin_r', 'sear_stripes', P.searBarkDark);
    // Melting butter pat, lemon wheel, roasted garlic cloves & rosemary sprig
    c.addBox(7, 7, 8, 9, 8, 10, P.butterYellow, 'food', 'melting_butter');
    c.addBox(12, 3, 11, 15, 4, 13, P.lemonYellow, 'food', 'lemon_slice');
    c.dabList([
      [13, 4, 12, P.porcelainWhite],
      [8, 7, 11, P.rosemaryGreen],
      [9, 7, 11, P.parsleyBright],
      [6, 3, 12, P.garlicCream],
      [13, 6, 7, P.chiliOilRed],
    ]);
    return c;
  },

  // 10. 蜜烤野猪肋
  c6_feast_honey_glazed_boar_ribs() {
    const c = createFeastVoxelCollector(22, 14, 18);
    // Grooved heavy oak butcher block with iron corner handles
    c.addBox(2, 0, 3, 20, 2, 15, P.oakWarm, 'vessel', 'butcher_board', 'wood_grain', P.oakDark);
    c.addBox(1, 1, 7, 2, 3, 11, P.castIronDark, 'vessel', 'board_handle_l');
    c.addBox(20, 1, 7, 21, 3, 11, P.castIronDark, 'vessel', 'board_handle_r');
    // Pooling amber honey-pepper jus + arched rack of wild-boar ribs with protruding ivory bone tips
    c.addBox(5, 2, 5, 17, 3, 13, P.honeyGlaze, 'food', 'honey_glaze_pool');
    for (const rx of [6, 9, 12, 15]) {
      c.addBox(rx, 3, 4, rx + 1, 5, 14, P.boneIvory, 'food', 'boar_rib_bone');
    }
    c.addBox(5, 3, 6, 17, 7, 12, P.roastBrown, 'food', 'boar_rib_slab', 'sear_stripes', P.searBarkDark);
    c.addBox(6, 7, 7, 16, 9, 11, P.crispySkinAmber, 'food', 'honey_bark_top', 'crust_score', P.honeyGlaze);
    c.addBox(8, 4, 12, 14, 6, 13, P.meatPinkCore, 'food', 'rosy_rib_cut');
    // Roasted garlic bulb, chili flecks & rosemary needles
    c.addBox(16, 2, 11, 18, 4, 13, P.garlicCream, 'food', 'roasted_garlic');
    c.dabList([
      [9, 9, 9, P.rosemaryGreen],
      [11, 9, 8, P.chiliOilRed],
      [13, 9, 10, P.butterYellow],
      [4, 2, 12, P.parsleyBright],
    ]);
    return c;
  },

  // 11. 蒜香烤虾尾
  c6_feast_garlic_roasted_shrimp_tails() {
    const c = createFeastVoxelCollector(20, 12, 20);
    // Scorched wood trivet + cast-iron twin-ear sizzle skillet
    c.addOctSlab(0, 1, 10, 10, 7, 7, P.oakDark, 'vessel', 'wood_coaster');
    c.addOctSlab(1, 3, 10, 10, 7, 7, P.castIronDark, 'vessel', 'iron_skillet_base');
    c.addOctSlab(3, 4, 10, 10, 8, 8, P.castIronRim, 'vessel', 'skillet_rim');
    c.addBox(1, 3, 9, 3, 4, 11, P.castIronDark, 'vessel', 'skillet_ear_l');
    c.addBox(17, 3, 9, 19, 4, 11, P.castIronDark, 'vessel', 'skillet_ear_r');
    // Sizzling garlic-butter oil bed + four curled crimson-orange jumbo prawn tails
    c.addOctSlab(3, 4, 10, 10, 6, 6, P.butterYellow, 'food', 'garlic_butter_oil', 'broth_ripple', P.goldenBroth);
    c.addBox(5, 4, 6, 9, 6, 9, P.shrimpOrange, 'food', 'prawn_1', 'sear_stripes', P.shrimpRed);
    c.addBox(11, 4, 6, 15, 6, 9, P.shrimpRed, 'food', 'prawn_2', 'sear_stripes', P.shrimpOrange);
    c.addBox(5, 4, 11, 9, 6, 14, P.shrimpRed, 'food', 'prawn_3', 'sear_stripes', P.searBarkDark);
    c.addBox(11, 4, 11, 15, 6, 14, P.shrimpOrange, 'food', 'prawn_4', 'sear_stripes', P.shrimpRed);
    // Crisp white prawn meat centers, minced garlic mounds, lemon wedge & parsley
    c.addBox(9, 4, 9, 11, 6, 11, P.lemonYellow, 'food', 'center_lemon');
    c.dabList([
      [7, 6, 7, P.codFlakeWhite],
      [13, 6, 12, P.codFlakeWhite],
      [8, 4, 10, P.garlicCream],
      [12, 4, 10, P.garlicCream],
      [10, 6, 10, P.parsleyBright],
      [6, 6, 12, P.rosemaryGreen],
    ]);
    return c;
  },

  // 12. 焦皮烤全鸡
  c6_feast_crispy_skin_whole_roast_chicken() {
    const c = createFeastVoxelCollector(22, 14, 18);
    // Glazed cream-and-terracotta oval roasting dish
    c.addOctSlab(0, 2, 11, 9, 8, 6, P.porcelainRim, 'vessel', 'roast_dish_base');
    c.addOctSlab(2, 3, 11, 9, 9, 7, P.porcelainWhite, 'vessel', 'roast_dish_rim');
    // Root vegetable & pan-jus bed
    c.addOctSlab(2, 3, 11, 9, 7, 5, P.goldenBroth, 'food', 'pan_jus');
    c.addBox(5, 3, 5, 17, 4, 13, P.carrotOrange, 'food', 'veg_bed', 'wicker_weave', P.crumbSoft);
    // Plump whole trussed roast chicken: mahogany-golden crackled breast, wings, drumsticks & white bone cuffs
    c.addBox(7, 4, 6, 15, 9, 12, P.crispySkinAmber, 'food', 'chicken_breast', 'meat_marble', P.crispyGold);
    c.addBox(8, 9, 7, 14, 11, 11, P.crispyGold, 'food', 'breast_crown', 'sear_stripes', P.crustMahogany);
    c.addBox(6, 5, 5, 10, 8, 6, P.roastBrown, 'food', 'tucked_wing_l');
    c.addBox(6, 5, 12, 10, 8, 13, P.roastBrown, 'food', 'tucked_wing_r');
    c.addBox(13, 5, 5, 17, 8, 7, P.crispySkinAmber, 'food', 'drumstick_l');
    c.addBox(13, 5, 11, 17, 8, 13, P.crispySkinAmber, 'food', 'drumstick_r');
    c.addBox(17, 6, 5, 19, 7, 7, P.boneIvory, 'food', 'bone_cuff_l');
    c.addBox(17, 6, 11, 19, 7, 13, P.boneIvory, 'food', 'bone_cuff_r');
    c.dabList([
      [11, 11, 9, P.rosemaryGreen],
      [10, 11, 8, P.butterYellow],
      [5, 4, 9, P.lemonYellow],
      [16, 4, 9, P.parsleyBright],
    ]);
    return c;
  },

  // 13. 黑椒厚牛排
  c6_feast_black_pepper_thick_steak() {
    const c = createFeastVoxelCollector(22, 12, 18);
    // Wooden hot-plate board + cast-iron sizzle plate with pouring lip
    c.addBox(2, 0, 3, 20, 1, 15, P.oakWarm, 'vessel', 'sizzle_wood_base', 'wood_grain', P.oakDark);
    c.addOctSlab(1, 3, 11, 9, 8, 5, P.castIronDark, 'vessel', 'cast_iron_plate');
    c.addBox(4, 2, 5, 18, 3, 13, P.castIronRim, 'vessel', 'iron_well');
    // Extra-thick seared ribeye steak + sliced front revealing juicy medium-rare pink core + fat cap
    c.addBox(5, 3, 6, 14, 7, 12, P.searBarkDark, 'food', 'steak_sear_crust', 'sear_stripes', P.roastBrown);
    c.addBox(6, 4, 11, 13, 6, 12, P.meatPinkCore, 'food', 'medium_rare_core', 'wicker_weave', P.meatRuby);
    c.addBox(5, 3, 5, 13, 5, 6, P.fatCapCream, 'food', 'beef_fat_rim');
    // Cascading black-peppercorn gravy, melting herb-butter coin, garlic & blistered cherry tomatoes
    c.addBox(8, 7, 7, 12, 8, 10, P.soyBraiseDark, 'food', 'black_pepper_sauce', 'crust_score', P.pepperBlack);
    c.addBox(9, 8, 8, 11, 9, 10, P.butterYellow, 'food', 'herb_butter_pat');
    c.addBox(15, 3, 6, 17, 5, 8, P.berryCrimson, 'food', 'blistered_tomato_a');
    c.addBox(15, 3, 9, 17, 5, 11, P.garlicCream, 'food', 'roasted_garlic_cloves');
    c.dabList([
      [10, 9, 9, P.rosemaryGreen],
      [15, 5, 7, P.parsleyBright],
      [7, 7, 9, P.pepperBlack],
      [14, 3, 11, P.lemonYellow],
    ]);
    return c;
  },

  // 14. 烟熏鲑鱼盘
  c6_feast_smoked_salmon_platter() {
    const c = createFeastVoxelCollector(22, 10, 16);
    // Polished alder-wood cold smoking board with brass handles
    c.addBox(2, 0, 3, 20, 2, 13, P.oakLight, 'vessel', 'alder_board', 'wood_grain', P.oakWarm);
    c.addBox(1, 1, 6, 2, 3, 10, P.brassTrim, 'vessel', 'brass_grip_l');
    c.addBox(20, 1, 6, 21, 3, 10, P.brassTrim, 'vessel', 'brass_grip_r');
    c.addBox(3, 2, 4, 19, 3, 12, P.linenCloth, 'vessel', 'parchment_liner');
    // Overlapping cold-smoked coral-orange salmon fillets with pale marble fat striations
    c.addBox(4, 3, 5, 8, 5, 11, P.salmonCoral, 'food', 'salmon_slice_1', 'sear_stripes', P.salmonStripe);
    c.addBox(7, 3, 5, 11, 6, 11, P.salmonCoral, 'food', 'salmon_slice_2', 'sear_stripes', P.salmonStripe);
    c.addBox(10, 3, 5, 14, 5, 11, P.salmonCoral, 'food', 'salmon_slice_3', 'sear_stripes', P.salmonStripe);
    // Cream-cheese mound, lemon wedges, capers & fresh dill fronds
    c.addBox(15, 3, 5, 18, 5, 8, P.porcelainWhite, 'food', 'cream_cheese_dip');
    c.addBox(15, 3, 9, 18, 5, 11, P.lemonYellow, 'food', 'lemon_wedges');
    c.dabList([
      [6, 5, 8, P.rosemaryGreen],
      [9, 6, 7, P.mintFresh],
      [12, 5, 9, P.parsleyBright],
      [16, 5, 6, P.pepperBlack],
      [8, 6, 10, P.berryCrimson],
    ]);
    return c;
  },

  // 15. 脆皮烤鹅腿
  c6_feast_crispy_roast_goose_leg() {
    const c = createFeastVoxelCollector(20, 14, 18);
    // Chased pewter-rimmed banquet porcelain platter
    c.addOctSlab(0, 1, 10, 9, 8, 6, P.pewterBody, 'vessel', 'pewter_underplate');
    c.addOctSlab(1, 2, 10, 9, 7, 5, P.porcelainWhite, 'vessel', 'porcelain_well');
    c.addOctSlab(2, 3, 10, 9, 8, 6, P.pewterHighlight, 'vessel', 'pewter_rim');
    // Creamy buttered mashed potato bed + ruby lingonberry glaze pool
    c.addBox(5, 2, 6, 12, 5, 12, P.crumbSoft, 'food', 'butter_mash', 'broth_ripple', P.butterYellow);
    c.addBox(11, 2, 6, 16, 3, 11, P.mulledRuby, 'food', 'berry_jus');
    // Oversized confit crispy roast goose leg quarter angled upward with white bone cuff
    c.addBox(6, 5, 7, 13, 9, 11, P.crispySkinAmber, 'food', 'goose_thigh', 'sear_stripes', P.crustMahogany);
    c.addBox(7, 9, 8, 12, 10, 10, P.crispyGold, 'food', 'crackled_goose_skin');
    c.addBox(12, 6, 8, 15, 9, 10, P.roastBrown, 'food', 'goose_drum');
    c.addBox(15, 7, 8, 18, 9, 10, P.boneIvory, 'food', 'frilled_leg_bone');
    c.dabList([
      [9, 10, 9, P.rosemaryGreen],
      [13, 3, 11, P.berryCrimson],
      [14, 3, 7, P.parsleyBright],
      [8, 5, 11, P.orangeSlice],
    ]);
    return c;
  },

  // 16. 香煎河鳟鱼
  c6_feast_pan_seared_river_trout() {
    const c = createFeastVoxelCollector(24, 10, 16);
    // Long oval cast-iron fish pan on oak board + skillet handle
    c.addBox(3, 0, 3, 19, 1, 13, P.oakDark, 'vessel', 'fish_board');
    c.addOctSlab(1, 3, 11, 8, 8, 5, P.castIronDark, 'vessel', 'oval_fish_pan');
    c.addBox(19, 2, 7, 23, 3, 9, P.castIronRim, 'vessel', 'pan_handle');
    // Browned herb-butter pool + whole pan-seared river trout from head to forked tail
    c.addBox(5, 2, 5, 17, 3, 11, P.goldenBroth, 'food', 'brown_butter_sauce');
    c.addBox(5, 3, 7, 7, 5, 9, P.pewterBody, 'food', 'trout_head');
    c.addBox(7, 3, 6, 15, 6, 10, P.troutOlive, 'food', 'trout_body', 'sear_stripes', P.crispyGold);
    c.addBox(9, 6, 7, 14, 7, 9, P.crispySkinAmber, 'food', 'scored_trout_skin', 'crust_score', P.codFlakeWhite);
    c.addBox(15, 3, 6, 17, 5, 7, P.pewterHighlight, 'food', 'trout_tail_top');
    c.addBox(15, 3, 9, 17, 5, 10, P.pewterHighlight, 'food', 'trout_tail_bot');
    // Toasted almond slivers, lemon wheels & fresh parsley
    c.addBox(8, 3, 10, 11, 4, 12, P.lemonYellow, 'food', 'lemon_wheels');
    c.dabList([
      [10, 7, 8, P.bambooPale],
      [12, 7, 8, P.butterYellow],
      [11, 7, 7, P.parsleyBright],
      [7, 3, 5, P.rosemaryGreen],
      [14, 3, 10, P.chiliOilRed],
    ]);
    return c;
  },

  // 17. 孜然羊排串
  c6_feast_cumin_lamb_chop_skewers() {
    const c = createFeastVoxelCollector(22, 12, 16);
    // Long terracotta tabletop charcoal brazier + sliced white onion & flatbread liner
    c.addBox(3, 0, 4, 19, 3, 12, P.terracottaWarm, 'vessel', 'skewer_trough', 'wood_grain', P.terracottaDark);
    c.addBox(4, 2, 5, 18, 4, 11, P.charcoalBlack, 'vessel', 'trough_embers', 'ember_glow', P.emberOrange);
    c.addBox(2, 3, 5, 4, 4, 11, P.castIronRim, 'vessel', 'rest_rail_l');
    c.addBox(18, 3, 5, 20, 4, 11, P.castIronRim, 'vessel', 'rest_rail_r');
    // Three flat steel skewers loaded with alternating sizzling fat-and-lean cumin lamb chops
    for (const sz of [6, 8, 10]) {
      c.addBox(1, 4, sz, 21, 5, sz + 1, P.wroughtSteel, 'vessel', 'flat_steel_skewer');
      c.addBox(6, 4, sz, 16, 7, sz + 1, P.roastBrown, 'food', 'lamb_chop_meat', 'meat_marble', P.searBarkDark);
      c.addBox(8, 5, sz, 10, 7, sz + 1, P.fatCapCream, 'food', 'sizzling_lamb_fat');
      c.addBox(13, 5, sz, 14, 7, sz + 1, P.meatPinkCore, 'food', 'juicy_lamb_lean');
    }
    // Cumin ochre & crushed chili crust + bone rib tips
    c.addBox(7, 7, 6, 15, 8, 11, P.crispySkinAmber, 'food', 'cumin_spice_crust', 'crust_score', P.chiliOilRed);
    c.dabList([
      [8, 8, 7, P.honeyGlaze],
      [11, 8, 8, P.parsleyBright],
      [13, 8, 10, P.chiliOilRed],
      [6, 7, 8, P.boneIvory],
      [15, 7, 6, P.garlicCream],
    ]);
    return c;
  },

  // 18. 卤肉拼盘钵
  c6_feast_braised_meat_platter_bowl() {
    const c = createFeastVoxelCollector(20, 12, 20);
    // Footed dark-soy glazed earthenware sharing basin
    c.addOctSlab(0, 2, 10, 10, 6, 6, P.oakDark, 'vessel', 'basin_foot');
    c.addOctSlab(2, 5, 10, 10, 8, 8, P.terracottaDark, 'vessel', 'basin_body');
    c.addOctSlab(5, 6, 10, 10, 9, 9, P.porcelainRim, 'vessel', 'basin_rim');
    // Rich star-anise master-stock glaze bed
    c.addOctSlab(4, 6, 10, 10, 7, 7, P.soyBraiseDark, 'food', 'master_braise_broth');
    // Sliced spiced beef shank, glossy caramelized pork belly squares & halved soy-eggs
    c.addBox(5, 6, 6, 10, 8, 10, P.roastBrown, 'food', 'sliced_beef_shank', 'sear_stripes', P.searBarkDark);
    c.addBox(10, 6, 6, 15, 9, 10, P.crispySkinAmber, 'food', 'glazed_pork_belly', 'wicker_weave', P.fatCapCream);
    c.addBox(6, 6, 11, 9, 8, 14, P.eggWhite, 'food', 'spiced_egg_l');
    c.addBox(10, 6, 11, 13, 8, 14, P.eggWhite, 'food', 'spiced_egg_r');
    c.dabList([
      [7, 8, 12, P.eggYolkGold],
      [11, 8, 12, P.eggYolkGold],
      [13, 6, 12, P.bambooPale],
      [9, 8, 9, P.parsleyBright],
      [10, 9, 8, P.chiliOilRed],
      [8, 8, 7, P.mintFresh],
    ]);
    return c;
  },

  /* ==========================================================================
   * Group 3: 异界魔物食材特色料理 (8 items)
   * ======================================================================== */

  // 19. 红烩飞龙肉
  c6_feast_red_braised_wyvern_stew() {
    const c = createFeastVoxelCollector(20, 14, 20);
    // Wooden trivet + heavy enameled crimson-iron Dutch casserole pot with brass handles
    c.addOctSlab(0, 1, 10, 10, 7, 7, P.oakDark, 'vessel', 'trivet_base');
    c.addOctSlab(1, 7, 10, 10, 7, 7, P.berryCrimson, 'vessel', 'enamel_pot_body', 'meat_marble', P.castIronDark);
    c.addOctSlab(7, 8, 10, 10, 8, 8, P.castIronRim, 'vessel', 'enamel_pot_rim');
    c.addBox(1, 6, 9, 3, 8, 11, P.brassTrim, 'vessel', 'brass_ear_l');
    c.addBox(17, 6, 9, 19, 8, 11, P.brassTrim, 'vessel', 'brass_ear_r');
    // Glossy red-wine tomato reduction + chunky marbled wyvern tail-steak cubes, bone & sour-cream swirl
    c.addOctSlab(7, 8, 10, 10, 6, 6, P.redWineSauce, 'food', 'burgundy_reduction', 'broth_ripple', P.mulledRuby);
    c.addBox(6, 8, 7, 10, 11, 10, P.searBarkDark, 'food', 'wyvern_tail_cube_a', 'meat_marble', P.meatPinkCore);
    c.addBox(10, 8, 9, 14, 10, 13, P.roastBrown, 'food', 'wyvern_tail_cube_b', 'meat_marble', P.meatRuby);
    c.addBox(8, 10, 9, 11, 12, 11, P.boneIvory, 'food', 'wyvern_vertebra_bone');
    c.addBox(11, 8, 6, 13, 9, 8, P.carrotOrange, 'food', 'braised_carrot');
    c.dabList([
      [7, 8, 12, P.creamBroth],
      [8, 8, 12, P.porcelainWhite],
      [10, 11, 8, P.rosemaryGreen],
      [12, 10, 10, P.butterYellow],
    ]);
    return c;
  },

  // 20. 奶油野菌汤
  c6_feast_cream_wild_mushroom_soup() {
    const c = createFeastVoxelCollector(18, 14, 18);
    // Glazed porcelain saucer + two-handled round soup tureen
    c.addOctSlab(0, 1, 9, 9, 7, 7, P.porcelainRim, 'vessel', 'soup_saucer');
    c.addOctSlab(1, 7, 9, 9, 5, 5, P.porcelainWhite, 'vessel', 'tureen_belly');
    c.addOctSlab(7, 9, 9, 9, 6, 6, P.brassTrim, 'vessel', 'gilded_tureen_rim');
    c.addBox(2, 6, 8, 4, 8, 10, P.porcelainWhite, 'vessel', 'tureen_handle_l');
    c.addBox(14, 6, 8, 16, 8, 10, P.porcelainWhite, 'vessel', 'tureen_handle_r');
    // Velvety ivory cream soup + sautéed cavern mushroom caps, golden croutons & truffle butter drops
    c.addOctSlab(8, 9, 9, 9, 5, 5, P.creamBroth, 'food', 'velvet_cream_soup', 'broth_ripple', P.porcelainWhite);
    c.addBox(6, 9, 7, 9, 11, 10, P.mushroomUmber, 'food', 'wild_mushroom_a', 'wicker_weave', P.mushroomCap);
    c.addBox(10, 9, 9, 12, 11, 11, P.mushroomCap, 'food', 'wild_mushroom_b');
    c.addBox(9, 9, 6, 11, 10, 8, P.crustGolden, 'food', 'toasted_crouton_a');
    c.addBox(7, 9, 10, 9, 10, 12, P.waffleAmber, 'food', 'toasted_crouton_b');
    c.dabList([
      [9, 9, 9, P.butterYellow],
      [8, 11, 8, P.parsleyBright],
      [11, 9, 8, P.rosemaryGreen],
      [10, 9, 12, P.pepperBlack],
    ]);
    return c;
  },

  // 21. 蟹黄焗饭盅
  c6_feast_crab_roe_baked_rice_crock() {
    const c = createFeastVoxelCollector(18, 14, 18);
    // Slate trivet + celadon-glazed baking crock with crimson crab-claw side handles
    c.addOctSlab(0, 1, 9, 9, 6, 6, P.slatePlatter, 'vessel', 'slate_coaster');
    c.addOctSlab(1, 7, 9, 9, 5, 5, P.celadonGlaze, 'vessel', 'celadon_crock');
    c.addOctSlab(7, 8, 9, 9, 6, 6, P.porcelainWhite, 'vessel', 'crock_collar');
    c.addBox(2, 6, 8, 4, 8, 10, P.shrimpRed, 'vessel', 'shell_lug_l');
    c.addBox(14, 6, 8, 16, 8, 10, P.shrimpRed, 'vessel', 'shell_lug_r');
    // Bubbling golden cheese-and-crab-roe gratin dome + rich orange roe pools & snow-white crab claw meat
    c.addOctSlab(8, 10, 9, 9, 5, 5, P.cheeseMelted, 'food', 'baked_cheese_crust', 'crust_score', P.crispySkinAmber);
    c.addBox(7, 10, 7, 11, 11, 11, P.crabRoeOrange, 'food', 'molten_crab_roe', 'wicker_weave', P.cheeseCream);
    c.addBox(8, 11, 8, 11, 12, 10, P.codFlakeWhite, 'food', 'crab_claw_meat');
    c.addBox(6, 9, 9, 8, 11, 11, P.shrimpOrange, 'food', 'crab_pincer_tip');
    c.dabList([
      [9, 12, 9, P.parsleyBright],
      [10, 11, 7, P.rosemaryGreen],
      [7, 10, 7, P.searBarkDark],
      [11, 10, 11, P.butterYellow],
    ]);
    return c;
  },

  // 22. 岩蜥肉酱面
  c6_feast_crag_lizard_ragu_pasta() {
    const c = createFeastVoxelCollector(20, 12, 20);
    // Wide rimmed tavern stoneware pasta bowl + resting fork on rim
    c.addOctSlab(0, 2, 10, 10, 6, 6, P.porcelainRim, 'vessel', 'pasta_bowl_foot');
    c.addOctSlab(2, 4, 10, 10, 8, 8, P.porcelainWhite, 'vessel', 'pasta_bowl_well');
    c.addBox(13, 4, 4, 18, 5, 6, P.pewterHighlight, 'vessel', 'tavern_fork');
    // Coiled nest of golden egg-ribbon noodles
    c.addOctSlab(4, 6, 10, 10, 6, 6, P.cheeseMelted, 'food', 'egg_ribbon_noodles', 'broth_ripple', P.cheeseCream);
    c.addBox(7, 6, 7, 13, 8, 13, P.waffleAmber, 'food', 'noodle_crown', 'sear_stripes', P.butterYellow);
    // Rich slow-braised spicy red crag-lizard meat ragu + grated hard cheese & fresh basil crown
    c.addBox(8, 8, 8, 12, 10, 12, P.chiliOilRed, 'food', 'lizard_meat_ragu', 'meat_marble', P.roastBrown);
    c.dabList([
      [9, 10, 9, P.porcelainWhite],
      [11, 10, 10, P.garlicCream],
      [10, 10, 10, P.parsleyBright],
      [10, 11, 10, P.mintFresh],
      [7, 6, 12, P.searBarkDark],
    ]);
    return c;
  },

  // 23. 金酥炸虾篮
  c6_feast_golden_fried_shrimp_basket() {
    const c = createFeastVoxelCollector(20, 14, 18);
    // Woven bamboo fry basket + crisp white parchment paper liner
    c.addOctSlab(0, 2, 10, 9, 7, 6, P.oakWarm, 'vessel', 'basket_base');
    c.addOctSlab(2, 5, 10, 9, 8, 7, P.bambooWicker, 'vessel', 'wicker_wall', 'wicker_weave', P.bambooPale);
    c.addBox(5, 4, 5, 15, 6, 13, P.linenCloth, 'vessel', 'parchment_sheet');
    c.addBox(5, 5, 10, 10, 7, 13, P.mintFresh, 'food', 'shredded_cabbage', 'wicker_weave', P.parsleyBright);
    // Four upright crispy panko-breaded golden shrimp cutlets with red tail fans
    for (const [sx, sz, h] of [[6, 6, 11], [9, 6, 12], [12, 6, 11], [11, 9, 10]]) {
      c.addBox(sx, 5, sz, sx + 2, h, sz + 2, P.crispyGold, 'food', 'tempura_batter', 'crust_score', P.waffleAmber);
      c.addBox(sx, h, sz, sx + 2, h + 1, sz + 1, P.shrimpRed, 'food', 'crispy_tail_fan');
    }
    // Tartar cream dipping ramekin & bright yellow lemon wedge
    c.addBox(12, 5, 10, 15, 7, 13, P.porcelainWhite, 'food', 'tartar_cup');
    c.addBox(6, 5, 9, 8, 7, 11, P.lemonYellow, 'food', 'lemon_wedge');
    c.dabList([
      [13, 7, 11, P.creamBroth],
      [14, 7, 11, P.rosemaryGreen],
      [7, 10, 7, P.crispySkinAmber],
    ]);
    return c;
  },

  // 24. 药膳炖鹿肉
  c6_feast_herbal_simmered_venison() {
    const c = createFeastVoxelCollector(18, 16, 18);
    // Dark wood coaster + double-ear black-sand medicinal clay casserole
    c.addOctSlab(0, 1, 9, 9, 6, 6, P.oakDark, 'vessel', 'wood_stand');
    c.addOctSlab(1, 8, 9, 9, 6, 6, P.castIronDark, 'vessel', 'black_clay_pot', 'meat_marble', P.slatePlatter);
    c.addOctSlab(8, 10, 9, 9, 7, 7, P.castIronRim, 'vessel', 'clay_pot_rim');
    c.addBox(1, 7, 8, 3, 9, 10, P.castIronDark, 'vessel', 'pot_lug_l');
    c.addBox(15, 7, 8, 17, 9, 10, P.castIronDark, 'vessel', 'pot_lug_r');
    // Clear amber herbal broth + tender highland venison ribs, pale medicinal root slices & red wolfberries
    c.addOctSlab(9, 10, 9, 9, 5, 5, P.honeyGlaze, 'food', 'herbal_amber_broth', 'broth_ripple', P.goldenBroth);
    c.addBox(6, 10, 7, 10, 12, 10, P.roastBrown, 'food', 'venison_rib_meat', 'meat_marble', P.meatRuby);
    c.addBox(7, 12, 8, 9, 13, 9, P.boneIvory, 'food', 'venison_bone');
    c.addBox(10, 10, 9, 13, 11, 12, P.garlicCream, 'food', 'sliced_ginseng_root');
    c.dabList([
      [8, 10, 11, P.berryCrimson],
      [11, 10, 7, P.berryCrimson],
      [10, 11, 10, P.rosemaryGreen],
      [9, 10, 6, P.parsleyBright],
    ]);
    return c;
  },

  // 25. 辣烤沙蝎串
  c6_feast_spicy_grilled_sand_scorpion() {
    const c = createFeastVoxelCollector(22, 10, 16);
    // Warm desert sandstone serving slab with coarse salt & lime corner
    c.addBox(2, 0, 3, 20, 2, 13, P.bambooPale, 'vessel', 'sandstone_slab', 'wood_grain', P.bambooWicker);
    c.addBox(3, 2, 4, 19, 3, 12, P.slatePlatter, 'vessel', 'char_slate_inset');
    // Twin bamboo skewers piercing segmented chili-glazed roasted sand-scorpion tails & pincers
    for (const sz of [6, 10]) {
      c.addBox(2, 3, sz, 20, 4, sz + 1, P.bambooWicker, 'vessel', 'bamboo_skewer');
      c.addBox(6, 3, sz - 1, 14, 6, sz + 2, P.chiliOilRed, 'food', 'scorpion_body', 'sear_stripes', P.searBarkDark);
      c.addBox(14, 4, sz, 16, 7, sz + 1, P.shrimpOrange, 'food', 'curled_tail_joint');
      c.addBox(13, 7, sz, 15, 8, sz + 1, P.crispySkinAmber, 'food', 'detox_tail_tip');
      c.addBox(4, 3, sz - 1, 6, 5, sz, P.shrimpRed, 'food', 'roasted_pincer');
    }
    // Fresh lime/lemon wedges, sesame flecks & cilantro
    c.addBox(16, 3, 7, 18, 5, 9, P.lemonYellow, 'food', 'citrus_wedge');
    c.dabList([
      [17, 5, 8, P.mintFresh],
      [9, 6, 6, P.garlicCream],
      [11, 6, 10, P.parsleyBright],
      [8, 6, 10, P.emberGold],
    ]);
    return c;
  },

  // 26. 菌菇奶酪锅
  c6_feast_mushroom_cheese_fondue_pot() {
    const c = createFeastVoxelCollector(20, 16, 20);
    // Oak base platter with bread/mushroom ring + wrought-iron spirit burner stand
    c.addOctSlab(0, 1, 10, 10, 8, 8, P.oakWarm, 'vessel', 'fondue_lazy_susan');
    c.addBox(7, 1, 7, 13, 4, 13, P.castIronDark, 'vessel', 'burner_frame');
    c.addBox(9, 2, 9, 11, 4, 11, P.emberOrange, 'vessel', 'burner_flame', 'ember_glow', P.emberGold);
    // Heavy glazed terracotta fondue caquelon pot + wooden stub handle
    c.addOctSlab(4, 9, 10, 10, 5, 5, P.terracottaWarm, 'vessel', 'caquelon_pot');
    c.addOctSlab(9, 10, 10, 10, 6, 6, P.terracottaDark, 'vessel', 'caquelon_rim');
    c.addBox(1, 7, 9, 5, 9, 11, P.oakDark, 'vessel', 'caquelon_handle');
    // Bubbling melted golden-cream alpine cheese + dipping forks, bread cubes & roasted forest mushrooms
    c.addOctSlab(9, 10, 10, 10, 4, 4, P.cheeseMelted, 'food', 'molten_alpine_cheese', 'broth_ripple', P.cheeseCream);
    c.addBox(9, 10, 9, 11, 11, 11, P.mushroomUmber, 'food', 'floating_truffle_cap');
    c.addBox(12, 10, 10, 17, 13, 11, P.wroughtSteel, 'vessel', 'fondue_fork');
    c.addBox(4, 1, 14, 7, 3, 16, P.crustGolden, 'food', 'dipping_bread_cubes');
    c.addBox(13, 1, 14, 16, 3, 16, P.mushroomCap, 'food', 'roasted_mushrooms');
    c.dabList([
      [10, 10, 8, P.parsleyBright],
      [8, 10, 11, P.pepperBlack],
      [15, 1, 5, P.berryCrimson],
    ]);
    return c;
  },

  /* ==========================================================================
   * Group 4: 烘焙面包、甜点与特饮 (6 items)
   * ======================================================================== */

  // 27. 麦穗圆面包
  c6_feast_wheat_ear_round_boule() {
    const c = createFeastVoxelCollector(20, 12, 18);
    // Oak bread board + folded cream linen cloth + steel bread-knife rest
    c.addBox(2, 0, 3, 18, 2, 15, P.oakWarm, 'vessel', 'bread_board', 'wood_grain', P.oakLight);
    c.addBox(3, 2, 4, 14, 3, 14, P.linenCloth, 'vessel', 'linen_napkin');
    c.addBox(15, 2, 5, 17, 3, 13, P.pewterHighlight, 'vessel', 'bread_knife_blade');
    c.addBox(15, 2, 12, 17, 3, 15, P.oakDark, 'vessel', 'knife_handle');
    // Hearth-baked sourdough round boule: mahogany base, flour-dusted golden dome & wheat-ear slash revealing soft crumb
    c.addOctSlab(3, 6, 9, 9, 5, 5, P.crustMahogany, 'food', 'boule_lower_crust');
    c.addOctSlab(6, 9, 9, 9, 4, 4, P.crustGolden, 'food', 'boule_dome', 'crust_score', P.porcelainWhite);
    c.addBox(7, 8, 8, 11, 10, 10, P.crumbSoft, 'food', 'scored_ear_crumb');
    // Ceramic ramekin of whipped salted golden butter & rosemary
    c.addBox(13, 2, 4, 16, 4, 7, P.porcelainWhite, 'vessel', 'butter_dish');
    c.addBox(14, 4, 5, 15, 5, 6, P.butterYellow, 'food', 'salted_butter');
    c.dabList([
      [8, 10, 9, P.waffleAmber],
      [10, 10, 9, P.porcelainWhite],
      [5, 3, 13, P.rosemaryGreen],
    ]);
    return c;
  },

  // 28. 莓果奶油塔
  c6_feast_berry_cream_tart() {
    const c = createFeastVoxelCollector(18, 14, 18);
    // Footed white-and-gold porcelain dessert pedestal
    c.addOctSlab(0, 2, 9, 9, 4, 4, P.porcelainRim, 'vessel', 'pedestal_foot');
    c.addBox(8, 2, 8, 10, 4, 10, P.brassTrim, 'vessel', 'pedestal_stem');
    c.addOctSlab(4, 5, 9, 9, 7, 7, P.porcelainWhite, 'vessel', 'cake_plate');
    // Fluted buttery golden shortcrust tart shell + piped vanilla pastry cream dome
    c.addOctSlab(5, 8, 9, 9, 6, 6, P.crustGolden, 'food', 'fluted_tart_shell', 'wicker_weave', P.waffleAmber);
    c.addOctSlab(7, 10, 9, 9, 5, 5, P.porcelainWhite, 'food', 'vanilla_cream_fill', 'broth_ripple', P.crumbSoft);
    // Glossy red strawberries, deep indigo blueberries, apricot glaze & fresh mint crown
    c.addBox(7, 10, 7, 9, 12, 9, P.berryCrimson, 'food', 'strawberry_a');
    c.addBox(9, 10, 9, 11, 12, 11, P.berryCrimson, 'food', 'strawberry_b');
    c.addBox(10, 10, 7, 12, 11, 9, P.blueberryDeep, 'food', 'blueberry_cluster_a');
    c.addBox(7, 10, 10, 9, 11, 12, P.blueberryDeep, 'food', 'blueberry_cluster_b');
    c.dabList([
      [9, 12, 9, P.mintFresh],
      [8, 12, 8, P.parsleyBright],
      [11, 10, 10, P.honeyGlaze],
      [6, 8, 9, P.butterYellow],
    ]);
    return c;
  },

  // 29. 蜂蜜方格饼
  c6_feast_honey_waffle_grid_cakes() {
    const c = createFeastVoxelCollector(18, 12, 18);
    // Glazed cream stoneware breakfast plate with celadon rim
    c.addOctSlab(0, 1, 9, 9, 7, 7, P.celadonGlaze, 'vessel', 'plate_rim_base');
    c.addOctSlab(1, 2, 9, 9, 6, 6, P.porcelainWhite, 'vessel', 'plate_center');
    // Twin stacked crisp-edged golden grid waffles with recessed honey pockets
    c.addBox(5, 2, 5, 13, 4, 13, P.crustMahogany, 'food', 'bottom_waffle', 'crust_score', P.waffleAmber);
    c.addBox(5, 4, 5, 13, 6, 13, P.waffleAmber, 'food', 'top_waffle_grid', 'crust_score', P.honeyGlaze);
    // Melting square pat of golden butter, cascading wildflower honey & fresh berries
    c.addBox(8, 6, 8, 11, 8, 11, P.butterYellow, 'food', 'melting_butter_square');
    c.addBox(12, 2, 8, 14, 5, 10, P.honeyGlaze, 'food', 'honey_drip_stream');
    c.addBox(6, 6, 6, 8, 7, 8, P.berryCrimson, 'food', 'strawberry_topping');
    c.dabList([
      [11, 6, 6, P.blueberryDeep],
      [7, 6, 11, P.blueberryDeep],
      [9, 8, 9, P.mintFresh],
      [4, 2, 11, P.crumbSoft],
    ]);
    return c;
  },

  // 30. 肉桂苹果派
  c6_feast_cinnamon_apple_lattice_pie() {
    const c = createFeastVoxelCollector(18, 12, 18);
    // Wooden trivet + fluted terracotta-and-cream stoneware pie dish
    c.addOctSlab(0, 1, 9, 9, 7, 7, P.oakDark, 'vessel', 'pie_trivet');
    c.addOctSlab(1, 4, 9, 9, 6, 6, P.porcelainRim, 'vessel', 'pie_dish_wall');
    c.addOctSlab(4, 5, 9, 9, 7, 7, P.crustGolden, 'food', 'crimped_pie_crust_rim', 'wicker_weave', P.crustMahogany);
    // Bubbling spiced amber cinnamon-apple filling + woven golden lattice pastry strips
    c.addOctSlab(4, 6, 9, 9, 5, 5, P.honeyGlaze, 'food', 'spiced_apple_filling', 'meat_marble', P.crispySkinAmber);
    c.addBox(5, 6, 6, 13, 7, 7, P.waffleAmber, 'food', 'lattice_strip_z1');
    c.addBox(5, 6, 9, 13, 7, 10, P.waffleAmber, 'food', 'lattice_strip_z2');
    c.addBox(5, 6, 11, 13, 7, 12, P.waffleAmber, 'food', 'lattice_strip_z3');
    c.addBox(6, 6, 5, 7, 7, 13, P.crustGolden, 'food', 'lattice_strip_x1');
    c.addBox(10, 6, 5, 11, 7, 13, P.crustGolden, 'food', 'lattice_strip_x2');
    // Whole cinnamon bark stick, vanilla cream scoop & mint leaf on top
    c.addBox(7, 7, 7, 12, 8, 8, P.cinnamonBark, 'food', 'cinnamon_stick');
    c.addBox(9, 7, 9, 11, 9, 11, P.porcelainWhite, 'food', 'vanilla_cream_scoop');
    c.dabList([
      [10, 9, 10, P.mintFresh],
      [8, 6, 8, P.berryCrimson],
      [12, 6, 8, P.butterYellow],
    ]);
    return c;
  },

  // 31. 冰镇蜜桃饮
  c6_feast_iced_peach_nectar_pitcher() {
    const c = createFeastVoxelCollector(18, 18, 18);
    // Slatted teakwood summer tray
    c.addBox(2, 0, 4, 16, 1, 14, P.oakLight, 'vessel', 'summer_tray', 'wood_grain', P.oakWarm);
    // Faceted thick-glass pitcher + glass handle + matching chilled tumbler
    c.addOctSlab(1, 12, 7, 9, 4, 4, P.glassFrost, 'vessel', 'glass_pitcher_shell');
    c.addBox(2, 5, 8, 4, 11, 10, P.glassFrost, 'vessel', 'pitcher_handle');
    // Layered blush-pink & sunset-amber crushed peach nectar + floating ice crystals, peach wedge & mint
    c.addOctSlab(2, 6, 7, 9, 3, 3, P.peachBlush, 'food', 'peach_syrup_bottom');
    c.addOctSlab(6, 11, 7, 9, 3, 3, P.peachNectar, 'food', 'peach_nectar_body');
    c.addBox(6, 11, 8, 9, 13, 10, P.iceCrystal, 'food', 'floating_ice_cubes');
    c.addBox(8, 12, 6, 11, 14, 8, P.orangeSlice, 'food', 'rim_peach_wedge');
    // Companion chilled glass tumbler on tray
    c.addBox(12, 1, 7, 15, 7, 11, P.glassFrost, 'vessel', 'chilled_tumbler');
    c.addBox(13, 2, 8, 14, 7, 10, P.peachNectar, 'food', 'tumbler_nectar');
    c.dabList([
      [7, 13, 9, P.mintFresh],
      [6, 13, 9, P.parsleyBright],
      [13, 7, 9, P.iceCrystal],
      [14, 7, 10, P.berryCrimson],
      [9, 14, 7, P.lemonYellow],
      [11, 1, 11, P.honeyGlaze],
    ]);
    return c;
  },

  // 32. 热红酒锡杯
  c6_feast_spiced_mulled_wine_pewter_cup() {
    const c = createFeastVoxelCollector(18, 16, 18);
    // Engraved pewter saucer coaster with brass rim studs
    c.addOctSlab(0, 1, 9, 9, 7, 7, P.pewterBody, 'vessel', 'pewter_saucer', 'wood_grain', P.pewterHighlight);
    // Footed heavy two-handled pewter goblet
    c.addOctSlab(1, 3, 9, 9, 4, 4, P.pewterHighlight, 'vessel', 'goblet_foot');
    c.addBox(8, 3, 8, 10, 6, 10, P.brassTrim, 'vessel', 'goblet_collar_stem');
    c.addOctSlab(6, 12, 9, 9, 5, 5, P.pewterBody, 'vessel', 'goblet_cup', 'meat_marble', P.pewterHighlight);
    c.addBox(3, 7, 8, 5, 11, 10, P.pewterHighlight, 'vessel', 'cup_ear_l');
    c.addBox(13, 7, 8, 15, 11, 10, P.pewterHighlight, 'vessel', 'cup_ear_r');
    // Steaming ruby spiced mulled wine + floating orange slice, cinnamon stick & star anise
    c.addOctSlab(11, 12, 9, 9, 4, 4, P.mulledRuby, 'food', 'hot_mulled_claret', 'broth_ripple', P.redWineSauce);
    c.addBox(7, 12, 8, 10, 13, 11, P.orangeSlice, 'food', 'spiced_orange_wheel');
    c.addBox(10, 11, 7, 12, 15, 8, P.cinnamonBark, 'food', 'steeping_cinnamon_quill');
    // Whole spices & candied berry resting on saucer
    c.addBox(4, 1, 11, 7, 2, 13, P.orangeSlice, 'food', 'saucer_dried_orange');
    c.dabList([
      [8, 13, 9, P.lemonYellow],
      [9, 12, 7, P.searBarkDark],
      [12, 1, 12, P.berryCrimson],
      [13, 1, 11, P.honeyGlaze],
    ]);
    return c;
  },
});
