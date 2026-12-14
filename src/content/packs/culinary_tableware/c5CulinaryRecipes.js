/**
 * @file src/content/packs/culinary_tableware/c5CulinaryRecipes.js
 * V2 sculpted two-tier micro-voxel recipes (`CULINARY_VOXEL_SIZE_M = 0.016m`, 1.6 cm)
 * for the 10 C5 hot stews, roasts, fruit baskets & vintage sets (`c5_cul_*`),
 * preserving all required structural `partTags` (`octagonal_stockpot`, `upper_porcelain_tier`,
 * `upper_bamboo_steamer`, `terracotta_brazier_stove`) while adding hollow rolled-lip vessels,
 * accompanying cutlery, 3-band Maillard roast glazes, and articulated exposed bones.
 */

import { createCulinaryVoxelCollector } from './voxelCulinaryMesher.js';

/**
 * 17. c5_cul_copper_pot_beef_root_hot_stew
 * Must preserve partTag `'octagonal_stockpot'`.
 */
export function buildCopperPotBeefRootHotStewRecipe() {
  const c = createCulinaryVoxelCollector(26, 17, 22);
  const oakTrivet = 0x573a22;
  const copperDark = 0x8f4122;
  const copperBright = 0xc9683e;
  const brassRim = 0xd9a441;
  const beefBroth = 0x6b321d;
  const brisketSear = 0x421c10;
  const brisketChunk = 0x612c1b;
  const brisketGlaze = 0x8f4528;
  const carrotOrange = 0xe36d2d;
  const parsnipCream = 0xebdcb9;
  const thymeGreen = 0x4c8f4a;

  // Lower vessel: oak trivet + hollow rolled-brass-rim red-copper stockpot + twin brass handles + soup ladle
  c.addBox(5, 0, 4, 21, 1, 20, oakTrivet, 'vessel', 'oak_heat_trivet');
  c.addHollowRolledVessel(1, 11, 13, 10, 7, 6, 1, copperBright, brassRim, copperDark, 'octagonal_stockpot');
  c.addBox(3, 7, 8, 7, 10, 12, brassRim, 'vessel', 'copper_pot_ear_handle_l');
  c.addBox(20, 7, 8, 24, 10, 12, brassRim, 'vessel', 'copper_pot_ear_handle_r');
  c.addBox(7, 0, 18, 19, 1, 20, oakTrivet, 'vessel', 'ladle_rest');
  c.addCutleryUtensil('spoon', 8, 1, 18, 'x', brassRim, oakTrivet, 'copper_stew_ladle');

  // Upper food: sunken beef bone broth + glazed braised brisket chunks, sweet carrots, parsnip & thyme
  c.addOctagonalSlabY(6, 10, 13, 10, 6, 5, beefBroth, 'food', 'rich_beef_bone_broth');
  c.addGlazedRoastMound(10.5, 9, 9.5, 2.4, 3.6, 2.2, brisketSear, brisketChunk, brisketGlaze, 'braised_beef_brisket_a');
  c.addGlazedRoastMound(15.0, 9, 11.0, 2.4, 3.6, 2.2, brisketSear, brisketChunk, brisketGlaze, 'braised_beef_brisket_b');
  c.addBox(13, 10, 7, 16, 12, 9, carrotOrange, 'food', 'sweet_carrot_a');
  c.addBox(9, 10, 11, 12, 12, 13, carrotOrange, 'food', 'sweet_carrot_b');
  c.addBox(14, 10, 9, 17, 12, 11, parsnipCream, 'food', 'root_parsnip_chunk');
  c.addBox(12, 12, 9, 14, 14, 11, thymeGreen, 'food', 'fresh_thyme_crown');

  return c;
}

/**
 * 18. c5_cul_silver_platter_herb_roast_goose
 * Hollow-rimmed engraved sterling-silver banquet platter + carving knife & fork + whole crispy-skin roast goose with frilled bones.
 */
export function buildSilverPlatterHerbRoastGooseRecipe() {
  const c = createCulinaryVoxelCollector(30, 17, 22);
  const silverFoot = 0x94a0ad;
  const silverPlatter = 0xd4dee8;
  const giltHandle = 0xd6a646;
  const gooseSear = 0x783814;
  const gooseSkin = 0xb85f24;
  const gooseGlaze = 0xe38c36;
  const boneFrill = 0xf7f2e8;
  const glazedApple = 0xc9302a;
  const roastPotato = 0xdba84c;
  const rosemarySprig = 0x488746;

  // Lower vessel: hollow-rimmed silver banquet charger + gilt ear handles + silver carving knife
  c.addHollowRolledVessel(0, 3, 15, 10, 10, 6, 1, silverPlatter, silverFoot, silverFoot, 'octagonal_platter');
  c.addBox(2, 1, 8, 5, 4, 12, giltHandle, 'vessel', 'gilded_platter_handle_l');
  c.addBox(25, 1, 8, 28, 4, 12, giltHandle, 'vessel', 'gilded_platter_handle_r');
  c.addBox(8, 0, 17, 20, 1, 19, silverFoot, 'vessel', 'carving_knife_mat');
  c.addCutleryUtensil('knife', 9, 1, 17, 'x', silverPlatter, giltHandle, 'silver_carving_knife');

  // Upper food: 3-band crispy rosemary roast goose + drumsticks with paper-frilled knuckle bones + apples & potatoes
  c.addGlazedRoastMound(13.5, 2, 10.0, 5.4, 8.0, 4.0, gooseSear, gooseSkin, gooseGlaze, 'roast_goose_body');
  c.addBox(16, 4, 6, 20, 8, 8, gooseGlaze, 'food', 'goose_drumstick_l');
  c.addBox(16, 4, 12, 20, 8, 14, gooseGlaze, 'food', 'goose_drumstick_r');
  c.addExposedBone(20, 6, 7, 23, 7, 8, boneFrill, boneFrill, 'drumstick_frilled_bone_l');
  c.addExposedBone(20, 6, 12, 23, 7, 13, boneFrill, boneFrill, 'drumstick_frilled_bone_r');

  c.addBox(7, 2, 6, 9, 6, 9, glazedApple, 'food', 'honey_glazed_apple_a');
  c.addBox(7, 2, 11, 9, 6, 14, glazedApple, 'food', 'honey_glazed_apple_b');
  c.addBox(10, 2, 13, 13, 5, 15, roastPotato, 'food', 'roast_baby_potato_a');
  c.addBox(11, 10, 9, 16, 12, 11, rosemarySprig, 'food', 'rosemary_crown_sprig');

  return c;
}

/**
 * 19. c5_cul_wicker_basket_orchard_fruit_grapes
 * Hollow woven willow basket with braided rim & overhead arched handle + cascading grapes, apples & golden pear.
 */
export function buildWickerBasketOrchardFruitGrapesRecipe() {
  const c = createCulinaryVoxelCollector(26, 20, 20);
  const wickerDark = 0x6b4827;
  const wickerMid = 0x94683b;
  const wickerRim = 0xb5834d;
  const linenCloth = 0xf2ead7;
  const grapeShadow = 0x431e59;
  const grapePurple = 0x623082;
  const grapeViolet = 0x8848b0;
  const appleShadow = 0x8f1e1b;
  const crimsonApple = 0xc9302c;
  const appleGlow = 0xeb5b4b;
  const goldenPear = 0xdeb243;
  const vineLeaf = 0x4c8f46;

  // Lower vessel: hollow braided willow basket + overhead arched carrying handle + fruit knife
  c.addHollowRolledVessel(0, 8, 13, 10, 8, 6, 1, wickerMid, wickerRim, wickerDark, 'wicker_basket_wall');
  c.addBox(4, 7, 9, 6, 18, 11, wickerDark, 'vessel', 'wicker_arch_handle_l');
  c.addBox(20, 7, 9, 22, 18, 11, wickerDark, 'vessel', 'wicker_arch_handle_r');
  c.addBox(5, 17, 9, 21, 19, 11, wickerRim, 'vessel', 'wicker_arch_handle_top');

  // Upper food: linen napkin + spilling 3D grape cluster, glossy orchard apples, golden pear & vine leaves
  c.addOctagonalSlabY(3, 7, 13, 10, 7, 5, linenCloth, 'food', 'orchard_linen_napkin');
  c.addGlazedRoastMound(9.5, 7, 11.5, 3.2, 4.4, 2.8, grapeShadow, grapePurple, grapeViolet, 'purple_grape_cluster');
  c.addBox(8, 5, 14, 11, 10, 17, grapeViolet, 'food', 'cascading_grape_tip');
  c.addGlazedRoastMound(15.0, 7, 8.5, 2.6, 4.0, 2.6, appleShadow, crimsonApple, appleGlow, 'orchard_red_apple_a');
  c.addGlazedRoastMound(16.0, 7, 12.0, 2.3, 3.6, 2.3, appleShadow, crimsonApple, appleGlow, 'orchard_red_apple_b');
  c.addBox(8, 7, 7, 12, 11, 10, goldenPear, 'food', 'honey_golden_pear');
  c.addBox(14, 11, 8, 16, 13, 10, vineLeaf, 'food', 'apple_stem_leaf');
  c.addBox(7, 10, 11, 9, 13, 13, vineLeaf, 'food', 'grape_vine_leaf');

  return c;
}

/**
 * 20. c5_cul_ruby_claret_carafe_twin_goblets
 * Hollow-rimmed pewter serving tray + bulbous crystal claret decanter carafe + twin hollow stemmed ruby wine goblets.
 */
export function buildRubyClaretCarafeTwinGobletsRecipe() {
  const c = createCulinaryVoxelCollector(26, 21, 20);
  const pewterDark = 0x58626e;
  const pewterBright = 0x9aa7b5;
  const crystalShade = 0xaac8d6;
  const crystalClear = 0xdaf0fa;
  const rubyDark = 0x661222;
  const rubyClaret = 0x941d34;
  const claretGlow = 0xc22d48;
  const waxSeal = 0xd1a03e;
  const wineGrape = 0x52266e;

  // Lower vessel: hollow-rimmed pewter tray + crystal decanter bulb & flared neck + twin hollow crystal goblets
  c.addHollowRolledVessel(0, 3, 13, 10, 10, 7, 1, pewterBright, pewterDark, pewterDark, 'octagonal_platter_pewter');
  c.addOctagonalSlabY(2, 4, 9, 10, 4, 4, crystalShade, 'vessel', 'carafe_crystal_foot');
  c.addOctagonalSlabY(4, 11, 9, 10, 5, 5, crystalClear, 'vessel', 'carafe_crystal_bulb');
  c.addBox(8, 11, 9, 10, 18, 11, crystalClear, 'vessel', 'carafe_slender_neck');
  c.addBox(7, 18, 8, 11, 20, 12, crystalShade, 'vessel', 'carafe_flared_lip');
  c.carveBox(8, 19, 9, 10, 20, 11);

  // Twin hollow stemmed crystal goblets on right
  c.addBox(17, 2, 6, 19, 7, 8, crystalShade, 'vessel', 'stepped_goblet_stem_a');
  c.addBox(16, 7, 5, 20, 12, 9, crystalClear, 'vessel', 'stepped_goblet_cup_a');
  c.carveBox(17, 9, 6, 19, 12, 8);
  c.addBox(17, 2, 12, 19, 7, 14, crystalShade, 'vessel', 'stepped_goblet_stem_b');
  c.addBox(16, 7, 11, 20, 12, 15, crystalClear, 'vessel', 'stepped_goblet_cup_b');
  c.carveBox(17, 9, 12, 19, 12, 14);

  // Upper beverage & garnish: ruby claret inside carafe & both hollow goblets + gold neck seal & cellar grapes
  c.addGlazedRoastMound(9.0, 4, 10.0, 3.8, 5.2, 3.8, rubyDark, rubyClaret, claretGlow, 'decanted_ruby_claret');
  c.addBox(17, 9, 6, 19, 11, 8, claretGlow, 'food', 'poured_claret_goblet_a');
  c.addBox(17, 9, 12, 19, 11, 14, claretGlow, 'food', 'poured_claret_goblet_b');
  c.addBox(7, 14, 10, 11, 16, 12, waxSeal, 'food', 'vintage_gold_collar');
  c.addBox(12, 2, 12, 16, 5, 15, wineGrape, 'food', 'cellar_table_grapes');

  return c;
}

/**
 * 21. c5_cul_castiron_skillet_sausage_butter_mash
 * Oak hot-pad + hollow rolled-lip cast-iron skillet with handle + fork + coiled Maillard grilled sausage & buttered mash.
 */
export function buildCastironSkilletSausageButterMashRecipe() {
  const c = createCulinaryVoxelCollector(28, 14, 22);
  const oakPad = 0x785233;
  const oakDark = 0x543821;
  const blackIron = 0x2a2e36;
  const ironRim = 0x3d434f;
  const onionGravy = 0x6e3b20;
  const mashShade = 0xded2b4;
  const potatoMash = 0xf7efe0;
  const butterGold = 0xf5cb48;
  const sausageSear = 0x5c2214;
  const sausageChar = 0x943c22;
  const sausageGlaze = 0xc75c32;
  const chiveSprinkle = 0x4c964a;

  // Lower vessel: oak hot-pad + hollow rolled-lip cast-iron skillet + pierced long handle + tavern fork
  c.addOctagonalSlabY(0, 1, 11, 10, 9, 8, oakPad, 'vessel', 'oak_skillet_pad');
  c.addHollowRolledVessel(1, 6, 11, 10, 7, 7, 1, blackIron, ironRim, blackIron, 'octagonal_iron_skillet');
  c.addBox(19, 3, 9, 27, 5, 11, blackIron, 'vessel', 'skillet_long_handle');
  c.carveBox(25, 3, 9, 26, 5, 10);
  c.addBox(5, 0, 18, 17, 1, 20, oakDark, 'vessel', 'fork_pad_ext');
  c.addCutleryUtensil('fork', 6, 1, 18, 'x', 0xcad4de, oakDark, 'skillet_tavern_fork');

  // Upper food: caramelized onion gravy + domed potato mash with melting butter well + coiled glazed sausage
  c.addOctagonalSlabY(3, 5, 11, 10, 6, 6, onionGravy, 'food', 'caramelized_onion_gravy');
  c.addGlazedRoastMound(8.5, 4, 10.0, 3.0, 4.8, 3.6, mashShade, potatoMash, potatoMash, 'whipped_potato_mash');
  c.addBox(8, 9, 9, 10, 11, 11, butterGold, 'food', 'melting_butter_pat');

  c.addGlazedRoastMound(13.5, 4, 8.0, 2.8, 3.8, 2.2, sausageSear, sausageChar, sausageGlaze, 'coiled_sausage_a');
  c.addGlazedRoastMound(14.5, 4, 11.5, 2.4, 3.8, 2.6, sausageSear, sausageChar, sausageGlaze, 'coiled_sausage_b');
  c.addBox(11, 5, 11, 14, 8, 14, sausageChar, 'food', 'coiled_sausage_center');
  c.addBox(8, 8, 11, 10, 10, 13, chiveSprinkle, 'food', 'chopped_chives');

  return c;
}

/**
 * 22. c5_cul_two_tier_porcelain_berry_scone_stand
 * Must preserve partTag `'upper_porcelain_tier'`.
 */
export function buildTwoTierPorcelainBerrySconeStandRecipe() {
  const c = createCulinaryVoxelCollector(24, 22, 24);
  const porcelainShade = 0xd2dae3;
  const porcelainWhite = 0xf5f8fc;
  const goldSpindle = 0xd6a646;
  const sconeBase = 0xa8732d;
  const sconeGold = 0xd99e48;
  const clottedCream = 0xfaf5e8;
  const rubyBerry = 0xc92a3d;
  const blueBerry = 0x3b4d8f;
  const mintGarnish = 0x4ca35b;

  // Lower & upper 2-tier vessel: hollow-rimmed lower & upper porcelain plates + gilded spindle & ring finial + pastry tongs/fork
  c.addOctagonalSlabY(0, 2, 12, 12, 6, 6, porcelainShade, 'vessel', 'porcelain_stand_foot');
  c.addOctagonalSlabY(2, 4, 12, 12, 8, 8, porcelainWhite, 'vessel', 'lower_porcelain_tier');
  c.addBox(11, 4, 11, 13, 12, 13, goldSpindle, 'vessel', 'gilded_center_spindle');
  c.addOctagonalSlabY(12, 14, 12, 12, 7, 7, porcelainWhite, 'vessel', 'upper_porcelain_tier');
  c.addBox(10, 14, 11, 14, 20, 13, goldSpindle, 'vessel', 'gilded_ring_finial');
  c.carveBox(11, 16, 11, 13, 19, 13);

  // Plated pastries: 3 domed buttermilk scones on lower tier + 2 berry cream tartlets on upper tier
  c.addGlazedRoastMound(7.5, 4, 9.0, 2.2, 3.6, 2.2, sconeBase, sconeGold, clottedCream, 'buttermilk_scone_a');
  c.addGlazedRoastMound(16.5, 4, 9.0, 2.2, 3.6, 2.2, sconeBase, sconeGold, rubyBerry, 'buttermilk_scone_b');
  c.addGlazedRoastMound(12.0, 4, 16.5, 2.4, 3.6, 2.2, sconeBase, sconeGold, clottedCream, 'buttermilk_scone_c');

  c.addBox(7, 14, 10, 10, 16, 14, sconeGold, 'food', 'berry_tartlet_a');
  c.addBox(8, 16, 11, 10, 17, 13, rubyBerry, 'food', 'berry_tartlet_top_a');
  c.addBox(14, 14, 10, 17, 16, 14, sconeGold, 'food', 'berry_tartlet_b');
  c.addBox(14, 16, 11, 16, 17, 13, blueBerry, 'food', 'berry_tartlet_top_b');
  c.addBox(11, 14, 14, 13, 17, 16, mintGarnish, 'food', 'sweet_mint_leaf');

  return c;
}

/**
 * 23. c5_cul_bamboo_steamer_crab_roe_soup_buns
 * Must preserve partTag `'upper_bamboo_steamer'`.
 */
export function buildBambooSteamerCrabRoeSoupBunsRecipe() {
  const c = createCulinaryVoxelCollector(28, 16, 22);
  const bambooTray = 0x8f6f3e;
  const bambooWall = 0xc4a05e;
  const rattanHoop = 0x6e4e28;
  const cottonCloth = 0xebe6da;
  const bunShadow = 0xded7c5;
  const bunDough = 0xfaf6eb;
  const crabRoeGold = 0xe86f25;
  const porcelainDish = 0xdbe3eb;
  const gingerVinegar = 0x3d2218;

  // Lower vessel: bamboo tray + stacked 2-tier hollow woven bamboo steamer + hollow vinegar saucer + chopsticks
  c.addOctagonalSlabY(0, 1, 13, 10, 11, 8, bambooTray, 'vessel', 'bamboo_serving_mat');
  c.addOctagonalSlabY(1, 5, 11, 10, 7, 7, bambooWall, 'vessel', 'lower_bamboo_steamer');
  c.addOctagonalSlabY(5, 6, 11, 10, 7, 7, rattanHoop, 'vessel', 'rattan_binding_hoop');
  c.addHollowRolledVessel(6, 11, 11, 10, 7, 7, 1, bambooWall, rattanHoop, bambooTray, 'upper_bamboo_steamer');
  c.addBox(20, 1, 7, 24, 4, 12, porcelainDish, 'vessel', 'vinegar_dipping_saucer');
  c.carveBox(21, 3, 8, 23, 4, 11);
  c.addCutleryUtensil('chopsticks', 8, 1, 15, 'x', bambooWall, rattanHoop, 'bamboo_bun_chopsticks');

  // Upper food: steamer cotton liner + 4 plump domed pleated crab-roe soup dumplings + dark ginger vinegar
  c.addOctagonalSlabY(8, 10, 11, 10, 6, 6, cottonCloth, 'food', 'steamer_cotton_liner');
  c.addGlazedRoastMound(8.5, 9, 7.5, 2.2, 3.8, 2.2, bunShadow, bunDough, crabRoeGold, 'pleated_soup_bun_nw');
  c.addGlazedRoastMound(13.5, 9, 7.5, 2.2, 3.8, 2.2, bunShadow, bunDough, crabRoeGold, 'pleated_soup_bun_ne');
  c.addGlazedRoastMound(8.5, 9, 12.5, 2.2, 3.8, 2.2, bunShadow, bunDough, crabRoeGold, 'pleated_soup_bun_sw');
  c.addGlazedRoastMound(13.5, 9, 12.5, 2.2, 3.8, 2.2, bunShadow, bunDough, crabRoeGold, 'pleated_soup_bun_se');
  c.addBox(21, 2, 8, 23, 3, 11, gingerVinegar, 'food', 'aged_ginger_vinegar');

  return c;
}

/**
 * 24. c5_cul_oak_board_aged_cheese_cured_ham
 * Thick end-grain oak charcuterie paddle board + cheese cleaver & fork + wax-rind cheddar wheel, wedge & marbled ham.
 */
export function buildOakBoardAgedCheeseCuredHamRecipe() {
  const c = createCulinaryVoxelCollector(28, 13, 20);
  const oakFoot = 0x593b22;
  const oakBoard = 0x8c6039;
  const steelBlade = 0xcad4de;
  const waxRind = 0x9e2628;
  const cheddarShade = 0xc99324;
  const agedCheddar = 0xf0b93a;
  const hamDark = 0x942e2e;
  const curedHam = 0xc94a4a;
  const hamMarble = 0xf5dad2;
  const greenOlive = 0x6a8f3d;
  const walnutBread = 0x734b2b;

  // Lower vessel: oak board feet + grooved charcuterie paddle board + pierced handle + cheese cleaver & fork
  c.addBox(3, 0, 3, 21, 1, 15, oakFoot, 'vessel', 'oak_board_feet');
  c.addBox(2, 1, 2, 22, 3, 16, oakBoard, 'vessel', 'thick_oak_cutting_board');
  c.addBox(22, 1, 7, 27, 3, 11, oakBoard, 'vessel', 'oak_board_paddle_handle');
  c.carveBox(24, 1, 8, 26, 3, 10);
  c.addBox(16, 3, 3, 20, 4, 7, steelBlade, 'vessel', 'cheese_cleaver_blade');
  c.addBox(20, 3, 4, 22, 4, 6, oakFoot, 'vessel', 'cheese_cleaver_handle');

  // Upper food: pac-man cut wax-rind cheddar wheel + cut wedge + layered marbled cured ham + olives & crusty bread
  c.addOctagonalSlabY(3, 9, 8, 8, 4, 4, waxRind, 'food', 'cheddar_wax_rind_wheel');
  c.carveBox(8, 3, 8, 13, 9, 13);
  c.addBox(7, 4, 7, 11, 8, 11, agedCheddar, 'food', 'aged_cheddar_interior');
  c.addBox(11, 3, 3, 15, 6, 7, cheddarShade, 'food', 'sliced_cheddar_wedge');
  c.addGlazedRoastMound(15.5, 3, 11.5, 3.6, 3.8, 2.8, hamDark, curedHam, hamMarble, 'dry_cured_ham_folds');
  c.addBox(10, 3, 11, 12, 6, 14, greenOlive, 'food', 'brined_green_olives');
  c.addGlazedRoastMound(6.0, 3, 13.5, 2.4, 3.2, 1.8, oakFoot, walnutBread, cheddarShade, 'crusty_walnut_bread');

  return c;
}

/**
 * 25. c5_cul_earthen_stove_spiced_mulled_wine
 * Must preserve partTag `'terracotta_brazier_stove'`.
 */
export function buildEarthenStoveSpicedMulledWineRecipe() {
  const c = createCulinaryVoxelCollector(22, 20, 22);
  const terracottaDark = 0x783622;
  const terracottaClay = 0xa85338;
  const glowingCoals = 0xf56e25;
  const coalYellow = 0xffb838;
  const brownGlaze = 0x543120;
  const glazeRim = 0x73452e;
  const garnetWine = 0x87182d;
  const orangeWheel = 0xf29f2c;
  const starAnise = 0x361d14;
  const cinnamonStick = 0x703e24;

  // Lower vessel: clay brazier stove with recessed glowing charcoal hearth + hollow rolled-lip warming pot + ladle
  c.addOctagonalSlabY(0, 2, 11, 11, 7, 7, terracottaDark, 'vessel', 'earthen_stove_foot');
  c.addOctagonalSlabY(2, 8, 11, 11, 6, 6, terracottaClay, 'vessel', 'terracotta_brazier_stove');
  c.carveBox(9, 3, 15, 13, 7, 18);
  c.addBox(9, 3, 14, 13, 6, 16, glowingCoals, 'vessel', 'stove_charcoal_ember_vent');
  c.addBox(10, 4, 15, 12, 5, 16, coalYellow, 'vessel', 'ember_core_spark');
  c.addHollowRolledVessel(8, 16, 11, 11, 6, 6, 1, brownGlaze, glazeRim, brownGlaze, 'brown_glaze_warming_pot');
  c.addBox(3, 11, 10, 5, 14, 12, brownGlaze, 'vessel', 'earthen_pot_ear_handle');
  c.addBox(17, 12, 10, 20, 15, 12, glazeRim, 'vessel', 'earthen_pot_pouring_spout');

  // Upper beverage & spices: steaming garnet mulled wine inside hollow pot + floating orange wheel, star anise & cinnamon
  c.addOctagonalSlabY(12, 15, 11, 11, 5, 5, garnetWine, 'food', 'spiced_mulled_red_wine');
  c.addBox(8, 15, 9, 11, 16, 12, orangeWheel, 'food', 'floating_orange_wheel');
  c.addBox(12, 15, 11, 14, 16, 13, starAnise, 'food', 'whole_star_anise');
  c.addBox(10, 14, 12, 12, 18, 14, cinnamonStick, 'food', 'cinnamon_bark_quill');
  c.addBox(11, 15, 8, 13, 16, 10, orangeWheel, 'food', 'candied_citrus_peel');

  return c;
}

/**
 * 26. c5_cul_campfire_rack_grilled_trout_skewers
 * Notched pinewood campfire rack board + 3 iron skewers + salt-grilled brook trout & charred meat-vegetable kebabs.
 */
export function buildCampfireRackGrilledTroutSkewersRecipe() {
  const c = createCulinaryVoxelCollector(28, 14, 22);
  const pineBoard = 0x6b472b;
  const charredRail = 0x452d1c;
  const ironSkewer = 0x3b4048;
  const troutBelly = 0xa6b5bd;
  const troutSilver = 0x6d7d87;
  const troutChar = 0xa66232;
  const wildCap = 0x875334;
  const venisonSear = 0x4f1d14;
  const venisonCube = 0x7d3223;
  const sweetPepper = 0xd9482b;
  const charredLemon = 0xebd147;

  // Lower vessel: hollow-grooved rustic pine trencher + notched side skewer rails + twin iron skewers
  c.addHollowRolledVessel(0, 3, 14, 11, 10, 7, 1, pineBoard, charredRail, pineBoard, 'campfire_pine_trencher');
  c.addBox(4, 2, 4, 6, 6, 18, charredRail, 'vessel', 'notched_skewer_rail_l');
  c.addBox(22, 2, 4, 24, 6, 18, charredRail, 'vessel', 'notched_skewer_rail_r');
  c.addBox(2, 6, 8, 26, 7, 9, ironSkewer, 'vessel', 'trout_campfire_skewer');
  c.addBox(2, 6, 13, 26, 7, 14, ironSkewer, 'vessel', 'kebab_campfire_skewer');

  // Upper food: whole 3-band salt-grilled brook trout with tail fin + venison/mushroom/pepper skewer & lemon
  c.addGlazedRoastMound(13.0, 4, 8.5, 5.8, 5.0, 2.0, troutBelly, troutSilver, troutChar, 'whole_brook_trout_body');
  c.addBox(19, 5, 7, 22, 9, 10, troutSilver, 'food', 'grilled_trout_tail_fin');

  c.addBox(7, 4, 12, 11, 8, 15, wildCap, 'food', 'grilled_forest_mushroom');
  c.addGlazedRoastMound(13.0, 4, 13.5, 2.0, 4.2, 1.8, venisonSear, venisonCube, troutChar, 'charred_venison_kebab');
  c.addBox(16, 4, 12, 20, 8, 15, sweetPepper, 'food', 'blistered_bell_pepper');
  c.addBox(6, 2, 10, 9, 5, 12, charredLemon, 'food', 'charred_lemon_wedge');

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
