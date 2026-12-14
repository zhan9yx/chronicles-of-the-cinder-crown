/**
 * @file src/content/packs/culinary_tableware/c5CulinaryRecipes.js
 * Round C5-10 expansion: 10 bespoke 3D two-tier sculptural tableware & dish plating
 * micro-voxel recipes (`c5_cul_*`), bringing `culinary_tableware` from 16 to 26 sets.
 *
 * Grid unit: voxelSizeMeters = 0.025m (2.5 cm), grounded at y = 0, 6-BFS 0 floating voxels,
 * 100% stepped micro-voxel boxes (zero smooth primitives, <= 48 primitives, 1 draw call).
 */

import { createCulinaryVoxelCollector } from './voxelCulinaryMesher.js';

/**
 * 17. c5_cul_copper_pot_beef_root_hot_stew
 * Twin-handled hammered red-copper stockpot on dark-oak trivet + braised beef brisket & root vegetables.
 */
export function buildCopperPotBeefRootHotStewRecipe() {
  const c = createCulinaryVoxelCollector(18, 13, 16);
  const oakTrivet = 0x573a22;
  const copperDark = 0x9e4c2b;
  const copperBright = 0xc9683e;
  const brassRim = 0xd9a441;
  const beefBroth = 0x6b321d;
  const brisketChunk = 0x4f2416;
  const carrotOrange = 0xe36d2d;
  const parsnipCream = 0xebdcb9;
  const thymeGreen = 0x4c8f4a;

  // Lower vessel (10 primitives): grounded oak trivet + hammered red-copper pot + brass rim + twin handles
  c.addOctagonalSlabY(0, 1, 9, 8, 7, 6, oakTrivet, 'vessel', 'oak_heat_trivet');
  c.addOctagonalSlabY(1, 3, 9, 8, 5, 5, copperDark, 'vessel', 'octagonal_stockpot_foot');
  c.addOctagonalSlabY(3, 8, 9, 8, 6, 5, copperBright, 'vessel', 'octagonal_stockpot');
  c.addOctagonalSlabY(8, 9, 9, 8, 6, 5, brassRim, 'vessel', 'copper_pot_brass_rim');
  c.addBox(1, 6, 6, 3, 8, 10, brassRim, 'vessel', 'copper_pot_ear_handle');
  c.addBox(15, 6, 6, 17, 8, 10, brassRim, 'vessel', 'copper_pot_ear_handle');

  // Upper food (9 primitives): rich beef gravy broth, chunky braised brisket, carrots, parsnip & thyme
  c.addOctagonalSlabY(8, 10, 9, 8, 5, 4, beefBroth, 'food', 'rich_beef_bone_broth');
  c.addBox(5, 10, 6, 8, 12, 9, brisketChunk, 'food', 'braised_beef_brisket');
  c.addBox(9, 10, 8, 12, 12, 11, brisketChunk, 'food', 'braised_beef_brisket');
  c.addBox(10, 10, 5, 13, 11, 7, brisketChunk, 'food', 'braised_beef_brisket');
  c.addBox(6, 10, 9, 8, 11, 11, carrotOrange, 'food', 'sweet_carrot_chunk');
  c.addBox(8, 10, 5, 10, 11, 7, carrotOrange, 'food', 'sweet_carrot_chunk');
  c.addBox(11, 10, 7, 13, 11, 9, parsnipCream, 'food', 'root_parsnip_chunk');
  c.addBox(8, 11, 7, 10, 13, 9, thymeGreen, 'food', 'fresh_thyme_crown');

  return c;
}

/**
 * 18. c5_cul_silver_platter_herb_roast_goose
 * Engraved sterling-silver banquet platter + whole rosemary crispy-skin roast goose, apples & potatoes.
 */
export function buildSilverPlatterHerbRoastGooseRecipe() {
  const c = createCulinaryVoxelCollector(24, 13, 18);
  const silverFoot = 0x9aa5b2;
  const silverPlatter = 0xd3dde6;
  const giltHandle = 0xd6a646;
  const gooseSkin = 0xb85f24;
  const gooseCrisp = 0xd47d2f;
  const boneFrill = 0xf5f0e6;
  const glazedApple = 0xc9322b;
  const roastPotato = 0xdba84c;
  const rosemarySprig = 0x488746;

  // Lower vessel (7 primitives): footed silver octagonal banquet platter with engraved rim & gilt handles
  c.addBox(5, 0, 4, 19, 1, 14, silverFoot, 'vessel', 'silver_platter_feet');
  c.addOctagonalSlabY(1, 3, 12, 9, 10, 7, silverPlatter, 'vessel', 'octagonal_platter');
  c.addBox(3, 3, 2, 21, 4, 3, silverFoot, 'vessel', 'engraved_silver_rim');
  c.addBox(3, 3, 15, 21, 4, 16, silverFoot, 'vessel', 'engraved_silver_rim');
  c.addBox(0, 2, 7, 2, 4, 11, giltHandle, 'vessel', 'gilded_platter_handle');
  c.addBox(22, 2, 7, 24, 4, 11, giltHandle, 'vessel', 'gilded_platter_handle');

  // Upper food (13 primitives): whole roast goose, paper-frilled drumsticks, glazed apples, potatoes & rosemary
  c.addBox(6, 3, 5, 16, 9, 13, gooseSkin, 'food', 'roast_goose_body');
  c.addBox(7, 8, 6, 15, 11, 12, gooseCrisp, 'food', 'crispy_rosemary_breast');
  c.addBox(14, 5, 4, 18, 9, 7, gooseCrisp, 'food', 'goose_drumstick_left');
  c.addBox(14, 5, 11, 18, 9, 14, gooseCrisp, 'food', 'goose_drumstick_right');
  c.addBox(18, 6, 5, 20, 8, 6, boneFrill, 'food', 'drumstick_paper_frill');
  c.addBox(18, 6, 12, 20, 8, 13, boneFrill, 'food', 'drumstick_paper_frill');
  c.addBox(7, 5, 4, 12, 8, 5, gooseSkin, 'food', 'goose_wing_left');
  c.addBox(7, 5, 13, 12, 8, 14, gooseSkin, 'food', 'goose_wing_right');
  c.addBox(4, 3, 5, 6, 6, 7, glazedApple, 'food', 'honey_glazed_apple');
  c.addBox(4, 3, 11, 6, 6, 13, glazedApple, 'food', 'honey_glazed_apple');
  c.addBox(8, 3, 13, 11, 5, 15, roastPotato, 'food', 'roast_baby_potato');
  c.addBox(8, 3, 3, 11, 5, 5, roastPotato, 'food', 'roast_baby_potato');
  c.addBox(9, 11, 8, 14, 12, 10, rosemarySprig, 'food', 'rosemary_crown_sprig');

  return c;
}

/**
 * 19. c5_cul_wicker_basket_orchard_fruit_grapes
 * Woven willow basket with overhead arched handle + cascading purple grapes, crimson apples & golden pear.
 */
export function buildWickerBasketOrchardFruitGrapesRecipe() {
  const c = createCulinaryVoxelCollector(18, 15, 14);
  const wickerDark = 0x6e4b2a;
  const wickerMid = 0x94683b;
  const wickerRim = 0xb07f4a;
  const linenCloth = 0xf2ead7;
  const grapePurple = 0x5d2e7a;
  const grapeViolet = 0x7a3e9e;
  const crimsonApple = 0xc9302c;
  const goldenPear = 0xdeb243;
  const vineLeaf = 0x4c8c46;

  // Lower vessel (9 primitives): woven basket + braided rim + continuous overhead arched carrying handle
  c.addOctagonalSlabY(0, 1, 9, 7, 6, 4, wickerDark, 'vessel', 'wicker_basket_foot');
  c.addOctagonalSlabY(1, 5, 9, 7, 7, 5, wickerMid, 'vessel', 'wicker_basket_wall');
  c.addOctagonalSlabY(5, 6, 9, 7, 8, 6, wickerRim, 'vessel', 'wicker_braided_rim');
  c.addBox(2, 6, 6, 4, 13, 8, wickerDark, 'vessel', 'wicker_arch_handle_left');
  c.addBox(14, 6, 6, 16, 13, 8, wickerDark, 'vessel', 'wicker_arch_handle_right');
  c.addBox(2, 13, 6, 16, 14, 8, wickerRim, 'vessel', 'wicker_arch_handle_top');

  // Upper food (9 primitives): linen napkin, spilling purple grape bunches, red apples, pear & vine leaves
  c.addBox(3, 5, 3, 15, 7, 11, linenCloth, 'food', 'orchard_linen_napkin');
  c.addBox(4, 7, 7, 9, 10, 11, grapePurple, 'food', 'purple_grape_cluster');
  c.addBox(5, 5, 11, 8, 9, 13, grapeViolet, 'food', 'cascading_grape_tip');
  c.addBox(6, 10, 8, 9, 11, 10, grapeViolet, 'food', 'grape_crown_berries');
  c.addBox(9, 7, 4, 13, 10, 8, crimsonApple, 'food', 'orchard_red_apple');
  c.addBox(11, 7, 8, 14, 10, 11, crimsonApple, 'food', 'orchard_red_apple');
  c.addBox(5, 7, 4, 8, 10, 7, goldenPear, 'food', 'honey_golden_pear');
  c.addBox(10, 10, 5, 12, 11, 7, vineLeaf, 'food', 'apple_stem_leaf');
  c.addBox(4, 9, 9, 6, 11, 11, vineLeaf, 'food', 'grape_vine_leaf');

  return c;
}

/**
 * 20. c5_cul_ruby_claret_carafe_twin_goblets
 * Engraved pewter serving tray + wide crystal claret decanter carafe + twin stemmed ruby wine goblets.
 */
export function buildRubyClaretCarafeTwinGobletsRecipe() {
  const c = createCulinaryVoxelCollector(20, 16, 14);
  const pewterDark = 0x5d6773;
  const pewterBright = 0x96a3b0;
  const crystalClear = 0xd5ebf5;
  const rubyClaret = 0x8c1d32;
  const claretGlow = 0xb52841;
  const waxSeal = 0xc99a3e;
  const wineGrape = 0x4f2669;

  // Lower vessel (12 primitives): engraved pewter tray + crystal carafe + twin stemmed crystal goblets
  c.addOctagonalSlabY(0, 1, 10, 7, 8, 5, pewterDark, 'vessel', 'pewter_tray_foot');
  c.addOctagonalSlabY(1, 2, 10, 7, 9, 6, pewterBright, 'vessel', 'octagonal_platter_pewter');

  // Crystal claret carafe on left (cx = 7, cz = 7)
  c.addOctagonalSlabY(2, 4, 7, 7, 3, 3, crystalClear, 'vessel', 'carafe_crystal_foot');
  c.addOctagonalSlabY(4, 9, 7, 7, 4, 4, crystalClear, 'vessel', 'carafe_crystal_bulb');
  c.addBox(6, 9, 6, 8, 14, 8, crystalClear, 'vessel', 'carafe_slender_neck');
  c.addBox(5, 14, 5, 9, 15, 9, crystalClear, 'vessel', 'carafe_flared_lip');

  // Twin stemmed crystal goblets on right
  c.addBox(13, 2, 4, 15, 6, 6, crystalClear, 'vessel', 'stepped_goblet_stem_a');
  c.addBox(12, 6, 3, 16, 10, 7, crystalClear, 'vessel', 'stepped_goblet_cup_a');
  c.addBox(13, 2, 8, 15, 6, 10, crystalClear, 'vessel', 'stepped_goblet_stem_b');
  c.addBox(12, 6, 7, 16, 10, 11, crystalClear, 'vessel', 'stepped_goblet_cup_b');

  // Upper beverage & garnish (6 primitives): ruby claret inside carafe & both goblets + cellar seal & grapes
  c.addOctagonalSlabY(4, 8, 7, 7, 3, 3, rubyClaret, 'food', 'decanted_ruby_claret');
  c.addBox(13, 7, 4, 15, 10, 6, claretGlow, 'food', 'poured_claret_goblet_a');
  c.addBox(13, 7, 8, 15, 10, 10, claretGlow, 'food', 'poured_claret_goblet_b');
  c.addBox(6, 11, 8, 8, 13, 9, waxSeal, 'food', 'vintage_gold_collar');
  c.addBox(9, 2, 9, 12, 4, 11, wineGrape, 'food', 'cellar_table_grapes');

  return c;
}

/**
 * 21. c5_cul_castiron_skillet_sausage_butter_mash
 * Long-handled black cast-iron skillet + coiled grilled herb sausage, whipped mash & melting butter pat.
 */
export function buildCastironSkilletSausageButterMashRecipe() {
  const c = createCulinaryVoxelCollector(20, 10, 16);
  const oakPad = 0x785233;
  const blackIron = 0x2a2e36;
  const onionGravy = 0x6e3b20;
  const potatoMash = 0xf5ebd0;
  const butterGold = 0xf2c94c;
  const sausageChar = 0x8c3b24;
  const sausageCrust = 0xa84b2c;
  const chiveSprinkle = 0x4c944a;

  // Lower vessel (9 primitives): oak hot-pad + stepped octagonal cast-iron skillet + walls + long handle
  c.addOctagonalSlabY(0, 1, 8, 8, 6, 6, oakPad, 'vessel', 'oak_skillet_pad');
  c.addOctagonalSlabY(1, 3, 8, 8, 6, 6, blackIron, 'vessel', 'octagonal_iron_skillet');
  c.addBox(2, 3, 2, 14, 5, 3, blackIron, 'vessel', 'skillet_rim_north');
  c.addBox(2, 3, 13, 14, 5, 14, blackIron, 'vessel', 'skillet_rim_south');
  c.addBox(2, 3, 3, 3, 5, 13, blackIron, 'vessel', 'skillet_rim_west');
  c.addBox(13, 3, 3, 14, 5, 13, blackIron, 'vessel', 'skillet_rim_east');
  c.addBox(14, 3, 7, 20, 5, 9, blackIron, 'vessel', 'skillet_long_handle');

  // Upper food (8 primitives): onion gravy, whipped potato mash + melting butter well, coiled grilled sausage
  c.addBox(3, 3, 3, 13, 4, 13, onionGravy, 'food', 'caramelized_onion_gravy');
  c.addBox(3, 4, 4, 8, 7, 11, potatoMash, 'food', 'whipped_potato_mash');
  c.addBox(4, 7, 5, 7, 8, 10, potatoMash, 'food', 'potato_mash_crown');
  c.addBox(5, 8, 6, 7, 9, 9, butterGold, 'food', 'melting_butter_pat');
  c.addBox(8, 4, 4, 13, 7, 7, sausageChar, 'food', 'coiled_herb_sausage_outer');
  c.addBox(10, 4, 7, 13, 7, 12, sausageCrust, 'food', 'coiled_herb_sausage_turn');
  c.addBox(8, 4, 9, 11, 7, 12, sausageChar, 'food', 'coiled_herb_sausage_center');
  c.addBox(5, 7, 9, 7, 9, 10, chiveSprinkle, 'food', 'chopped_chives');

  return c;
}

/**
 * 22. c5_cul_two_tier_porcelain_berry_scone_stand
 * Two-tier white porcelain & gilded-spindle tea stand + clotted-cream scones & berry cream tartlets.
 */
export function buildTwoTierPorcelainBerrySconeStandRecipe() {
  const c = createCulinaryVoxelCollector(18, 16, 18);
  const porcelainShade = 0xd9dfe6;
  const porcelainWhite = 0xf5f7fa;
  const goldSpindle = 0xd6a646;
  const sconeGold = 0xd49b4b;
  const clottedCream = 0xfaf5e8;
  const rubyBerry = 0xc92c3e;
  const blueBerry = 0x3b4d8c;
  const mintGarnish = 0x4ca35b;

  // Lower & upper 2-tier vessel (8 primitives): porcelain foot, lower tier, brass spindle, upper tier & finial
  c.addOctagonalSlabY(0, 1, 9, 9, 5, 5, porcelainShade, 'vessel', 'porcelain_stand_foot');
  c.addOctagonalSlabY(1, 3, 9, 9, 7, 7, porcelainWhite, 'vessel', 'lower_porcelain_tier');
  c.addBox(8, 3, 8, 10, 9, 10, goldSpindle, 'vessel', 'gilded_center_spindle');
  c.addOctagonalSlabY(9, 10, 9, 9, 5, 5, porcelainWhite, 'vessel', 'upper_porcelain_tier');
  c.addBox(8, 10, 8, 10, 15, 10, goldSpindle, 'vessel', 'gilded_ring_finial');

  // Plated pastries (10 primitives): lower-tier cream scones + upper-tier ruby & blueberry tartlets
  c.addBox(4, 3, 5, 7, 6, 8, sconeGold, 'food', 'buttermilk_scone_a');
  c.addBox(5, 5, 6, 7, 7, 8, clottedCream, 'food', 'clotted_cream_jam_a');
  c.addBox(11, 3, 5, 14, 6, 8, sconeGold, 'food', 'buttermilk_scone_b');
  c.addBox(11, 5, 6, 13, 7, 8, rubyBerry, 'food', 'strawberry_preserve_b');
  c.addBox(7, 3, 11, 11, 6, 14, sconeGold, 'food', 'buttermilk_scone_c');
  c.addBox(8, 5, 11, 10, 7, 13, clottedCream, 'food', 'clotted_cream_jam_c');

  c.addBox(5, 10, 7, 8, 12, 11, sconeGold, 'food', 'berry_tartlet_crust_a');
  c.addBox(6, 12, 8, 8, 13, 10, rubyBerry, 'food', 'ruby_raspberry_crown');
  c.addBox(10, 10, 7, 13, 12, 11, sconeGold, 'food', 'berry_tartlet_crust_b');
  c.addBox(10, 12, 8, 12, 13, 10, blueBerry, 'food', 'wild_blueberry_crown');
  c.addBox(8, 12, 10, 10, 13, 12, mintGarnish, 'food', 'sweet_mint_leaf');

  return c;
}

/**
 * 23. c5_cul_bamboo_steamer_crab_roe_soup_buns
 * Two-tier stacked woven bamboo steamer + cotton liner + 4 plump crab-roe soup dumplings & vinegar saucer.
 */
export function buildBambooSteamerCrabRoeSoupBunsRecipe() {
  const c = createCulinaryVoxelCollector(20, 12, 16);
  const bambooTray = 0x8f6f3e;
  const bambooWall = 0xc29e5d;
  const rattanHoop = 0x6e4e28;
  const cottonCloth = 0xebe6da;
  const bunDough = 0xfaf6eb;
  const crabRoeGold = 0xe86f25;
  const porcelainDish = 0xdbe3eb;
  const gingerVinegar = 0x3d2218;

  // Lower vessel (9 primitives): bamboo mat + stacked 2-tier woven bamboo steamer + side vinegar saucer
  c.addOctagonalSlabY(0, 1, 9, 8, 8, 6, bambooTray, 'vessel', 'bamboo_serving_mat');
  c.addOctagonalSlabY(1, 4, 8, 8, 6, 6, bambooWall, 'vessel', 'lower_bamboo_steamer');
  c.addOctagonalSlabY(4, 5, 8, 8, 6, 6, rattanHoop, 'vessel', 'rattan_binding_hoop');
  c.addOctagonalSlabY(5, 8, 8, 8, 6, 6, bambooWall, 'vessel', 'upper_bamboo_steamer');
  c.addBox(15, 1, 6, 18, 3, 10, porcelainDish, 'vessel', 'vinegar_dipping_saucer');

  // Upper food (11 primitives): steamer cloth + 4 plump pleated crab-roe soup buns + dark ginger vinegar
  c.addOctagonalSlabY(7, 8, 8, 8, 5, 5, cottonCloth, 'food', 'steamer_cotton_liner');
  c.addBox(4, 8, 5, 7, 10, 8, bunDough, 'food', 'pleated_soup_bun_nw');
  c.addBox(5, 10, 6, 6, 11, 7, crabRoeGold, 'food', 'crab_roe_crown_nw');
  c.addBox(9, 8, 5, 12, 10, 8, bunDough, 'food', 'pleated_soup_bun_ne');
  c.addBox(10, 10, 6, 11, 11, 7, crabRoeGold, 'food', 'crab_roe_crown_ne');
  c.addBox(4, 8, 9, 7, 10, 12, bunDough, 'food', 'pleated_soup_bun_sw');
  c.addBox(5, 10, 10, 6, 11, 11, crabRoeGold, 'food', 'crab_roe_crown_sw');
  c.addBox(9, 8, 9, 12, 10, 12, bunDough, 'food', 'pleated_soup_bun_se');
  c.addBox(10, 10, 10, 11, 11, 11, crabRoeGold, 'food', 'crab_roe_crown_se');
  c.addBox(16, 2, 7, 17, 3, 9, gingerVinegar, 'food', 'aged_ginger_vinegar');

  return c;
}

/**
 * 24. c5_cul_oak_board_aged_cheese_cured_ham
 * Thick end-grain oak cutting board + cheese cleaver + wax-rind aged cheddar wheel, wedge & cured ham.
 */
export function buildOakBoardAgedCheeseCuredHamRecipe() {
  const c = createCulinaryVoxelCollector(22, 9, 14);
  const oakFoot = 0x593b22;
  const oakBoard = 0x8c6039;
  const steelBlade = 0xc6d0db;
  const waxRind = 0x9e2a2b;
  const agedCheddar = 0xebb438;
  const curedHam = 0xc94a4a;
  const hamMarble = 0xf2d5ce;
  const greenOlive = 0x6a8f3d;
  const walnutBread = 0x734b2b;

  // Lower vessel (5 primitives): oak board feet + thick oak slab + grip handle + resting cheese cleaver
  c.addBox(3, 0, 2, 17, 1, 12, oakFoot, 'vessel', 'oak_board_feet');
  c.addBox(2, 1, 2, 18, 3, 12, oakBoard, 'vessel', 'thick_oak_cutting_board');
  c.addBox(18, 1, 5, 21, 3, 9, oakBoard, 'vessel', 'oak_board_paddle_handle');
  c.addBox(13, 3, 3, 16, 4, 6, steelBlade, 'vessel', 'cheese_cleaver_blade');
  c.addBox(16, 3, 4, 18, 4, 5, oakFoot, 'vessel', 'cheese_cleaver_handle');

  // Upper food (9 primitives): aged cheddar wheel + cut wedge + folded marbled cured ham + olives & bread
  c.addOctagonalSlabY(3, 7, 6, 7, 3, 3, waxRind, 'food', 'cheddar_wax_rind_wheel');
  c.addBox(6, 4, 5, 9, 7, 9, agedCheddar, 'food', 'aged_cheddar_interior');
  c.addBox(9, 3, 3, 12, 5, 6, agedCheddar, 'food', 'sliced_cheddar_wedge');
  c.addBox(10, 3, 7, 13, 6, 11, curedHam, 'food', 'dry_cured_ham_fold_a');
  c.addBox(12, 3, 7, 13, 6, 11, hamMarble, 'food', 'cured_ham_marbling');
  c.addBox(13, 3, 7, 16, 5, 11, curedHam, 'food', 'dry_cured_ham_fold_b');
  c.addBox(8, 3, 9, 10, 5, 11, greenOlive, 'food', 'brined_green_olives');
  c.addBox(3, 3, 10, 6, 5, 12, walnutBread, 'food', 'crusty_walnut_bread');

  return c;
}

/**
 * 25. c5_cul_earthen_stove_spiced_mulled_wine
 * Tabletop terracotta charcoal brazier stove + brown-glazed earthen pot + star-anise & orange mulled wine.
 */
export function buildEarthenStoveSpicedMulledWineRecipe() {
  const c = createCulinaryVoxelCollector(16, 15, 16);
  const terracottaDark = 0x7d3b27;
  const terracottaClay = 0xa65338;
  const glowingCoals = 0xf56e25;
  const brownGlaze = 0x543222;
  const garnetWine = 0x821a2e;
  const orangeWheel = 0xf29f2c;
  const starAnise = 0x3b2117;
  const cinnamonStick = 0x6e3d24;

  // Lower vessel (9 primitives): clay brazier stove with glowing coal hearth + brown-glazed earthen pot
  c.addOctagonalSlabY(0, 1, 8, 8, 5, 5, terracottaDark, 'vessel', 'earthen_stove_foot');
  c.addOctagonalSlabY(1, 6, 8, 8, 5, 5, terracottaClay, 'vessel', 'terracotta_brazier_stove');
  c.addBox(6, 2, 11, 10, 5, 13, glowingCoals, 'vessel', 'stove_charcoal_ember_vent');
  c.addOctagonalSlabY(6, 12, 8, 8, 5, 5, brownGlaze, 'vessel', 'brown_glaze_warming_pot');
  c.addBox(2, 8, 7, 4, 11, 9, brownGlaze, 'vessel', 'earthen_pot_ear_handle');
  c.addBox(12, 9, 7, 14, 12, 9, brownGlaze, 'vessel', 'earthen_pot_pouring_spout');

  // Upper beverage & spices (6 primitives): steaming garnet mulled wine, orange slice, star anise & cinnamon
  c.addOctagonalSlabY(11, 13, 8, 8, 4, 4, garnetWine, 'food', 'spiced_mulled_red_wine');
  c.addBox(5, 13, 6, 8, 14, 9, orangeWheel, 'food', 'floating_orange_wheel');
  c.addBox(9, 13, 8, 11, 14, 10, starAnise, 'food', 'whole_star_anise');
  c.addBox(7, 13, 9, 9, 15, 11, cinnamonStick, 'food', 'cinnamon_bark_quill');
  c.addBox(8, 13, 5, 10, 14, 7, orangeWheel, 'food', 'candied_citrus_peel');

  return c;
}

/**
 * 26. c5_cul_campfire_rack_grilled_trout_skewers
 * Notched pinewood campfire rack board + iron skewers + whole salt-grilled brook trout & mushroom-meat kebabs.
 */
export function buildCampfireRackGrilledTroutSkewersRecipe() {
  const c = createCulinaryVoxelCollector(22, 10, 16);
  const pineBoard = 0x69462b;
  const charredRail = 0x452d1c;
  const ironSkewer = 0x3b4048;
  const troutSilver = 0x7d8c94;
  const troutChar = 0x9e6336;
  const wildCap = 0x855234;
  const venisonCube = 0x732f22;
  const sweetPepper = 0xd9482b;
  const charredLemon = 0xebd147;

  // Lower vessel (6 primitives): rustic pine board + twin side skewer rails + 3 iron skewers resting on rails
  c.addBox(2, 0, 2, 20, 2, 14, pineBoard, 'vessel', 'campfire_pine_trencher');
  c.addBox(3, 2, 2, 5, 4, 14, charredRail, 'vessel', 'notched_skewer_rail_left');
  c.addBox(17, 2, 2, 19, 4, 14, charredRail, 'vessel', 'notched_skewer_rail_right');
  c.addBox(1, 4, 5, 21, 5, 6, ironSkewer, 'vessel', 'trout_campfire_skewer');
  c.addBox(1, 4, 9, 21, 5, 10, ironSkewer, 'vessel', 'kebab_campfire_skewer_a');
  c.addBox(1, 4, 12, 21, 5, 13, ironSkewer, 'vessel', 'kebab_campfire_skewer_b');

  // Upper food (9 primitives): whole salt-crusted brook trout + wild mushroom & venison skewers + lemon
  c.addBox(5, 2, 4, 16, 7, 7, troutSilver, 'food', 'whole_brook_trout_body');
  c.addBox(7, 4, 4, 14, 8, 7, troutChar, 'food', 'crispy_scored_trout_flank');
  c.addBox(16, 3, 4, 18, 7, 7, troutSilver, 'food', 'grilled_trout_tail_fin');

  c.addBox(6, 3, 8, 9, 7, 11, wildCap, 'food', 'grilled_forest_mushroom_a');
  c.addBox(10, 3, 8, 13, 7, 11, venisonCube, 'food', 'charred_venison_kebab_a');
  c.addBox(13, 3, 8, 16, 7, 11, sweetPepper, 'food', 'blistered_bell_pepper');

  c.addBox(6, 3, 11, 10, 7, 14, venisonCube, 'food', 'charred_venison_kebab_b');
  c.addBox(11, 3, 11, 15, 7, 14, wildCap, 'food', 'grilled_forest_mushroom_b');
  c.addBox(5, 2, 7, 7, 4, 9, charredLemon, 'food', 'charred_lemon_wedge');

  return c;
}

export const C5_CULINARY_RECIPE_MAP = Object.freeze({
  c5_cul_copper_pot_beef_root_hot_stew: buildCopperPotBeefRootHotStewRecipe,
  c5_cul_silver_platter_herb_roast_goose: buildSilverPlatterHerbRoastGooseRecipe,
  c5_cul_wicker_basket_orchard_fruit_grapes: buildWickerBasketOrchardFruitGrapesRecipe,
  c5_cul_ruby_claret_carafe_twin_goblets: buildRubyClaretCarafeTwinGobletsRecipe,
  c5_cul_castiron_skillet_sausage_butter_mash: buildCastironSkilletSausageButterMashRecipe,
  c5_cul_two_tier_porcelain_berry_scone_stand: buildTwoTierPorcelainBerrySconeStandRecipe,
  c5_cul_bamboo_steamer_crab_roe_soup_buns: buildBambooSteamerCrabRoeSoupBunsRecipe,
  c5_cul_oak_board_aged_cheese_cured_ham: buildOakBoardAgedCheeseCuredHamRecipe,
  c5_cul_earthen_stove_spiced_mulled_wine: buildEarthenStoveSpicedMulledWineRecipe,
  c5_cul_campfire_rack_grilled_trout_skewers: buildCampfireRackGrilledTroutSkewersRecipe,
});
