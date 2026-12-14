/**
 * @file src/content/packs/culinary_tableware/culinaryRecipes.js
 * Bespoke two-tier stepped micro-voxel sculptural recipes (lower 3D tableware vessel +
 * upper 3D plated monster/regional dish or vintage beverage) for all 16 entries in
 * pack_c2_culinary_tableware_feasts.
 *
 * Grid unit: voxelSizeMeters = 0.025m (2.5 cm), grounded at y = 0.
 * Strictly 100% stepped micro-voxel boxes (zero smooth primitives, <= 48 primitives).
 */

import { createCulinaryVoxelCollector } from './voxelCulinaryMesher.js';
import { C5_CULINARY_RECIPE_MAP } from './c5CulinaryRecipes.js';

/**
 * 1. c2_dish_ing_deshelled_armor_abalone_tray (ingredient)
 * Stepped slate octagonal ice platter + crushed glacier ice + 3 sliced living-armor abalone medallions.
 */
export function buildDeshelledArmorAbaloneTrayRecipe() {
  const c = createCulinaryVoxelCollector(18, 10, 14);
  const slateFoot = 0x383e47;
  const slateTray = 0x4b535e;
  const glacierIce = 0xcfe8f7;
  const iceHighlight = 0xe8f6ff;
  const abaloneCream = 0xf2e6cf;
  const muscleCoral = 0xd98a73;
  const herbLeaf = 0x4e8c4a;

  // Lower vessel: grounded stepped octagonal slate ice tray
  c.addOctagonalSlabY(0, 1, 9, 7, 6, 4, slateFoot, 'vessel', 'octagonal_platter_foot');
  c.addOctagonalSlabY(1, 3, 9, 7, 8, 6, slateTray, 'vessel', 'octagonal_platter');
  c.addBox(2, 3, 2, 16, 4, 3, slateFoot, 'vessel', 'octagonal_platter_rim');
  c.addBox(2, 3, 11, 16, 4, 12, slateFoot, 'vessel', 'octagonal_platter_rim');

  // Upper ingredient: crushed glacier ice bed & 3 fresh abalone-like adductor muscle slices
  c.addOctagonalSlabY(3, 5, 9, 7, 6, 4, glacierIce, 'food', 'crushed_ice_bed');
  c.addBox(4, 5, 4, 7, 6, 6, iceHighlight, 'food', 'ice_crystal');
  c.addBox(11, 5, 8, 14, 6, 10, iceHighlight, 'food', 'ice_crystal');

  c.addBox(4, 5, 6, 7, 8, 10, abaloneCream, 'food', 'armor_abalone_medallion');
  c.addBox(5, 8, 7, 6, 9, 9, muscleCoral, 'food', 'abalone_coral_trim');
  c.addBox(8, 5, 5, 11, 8, 9, abaloneCream, 'food', 'armor_abalone_medallion');
  c.addBox(9, 8, 6, 10, 9, 8, muscleCoral, 'food', 'abalone_coral_trim');
  c.addBox(12, 5, 5, 15, 7, 8, abaloneCream, 'food', 'armor_abalone_medallion');
  c.addBox(7, 6, 9, 9, 8, 11, herbLeaf, 'food', 'parsley_garnish');

  return c;
}

/**
 * 2. c2_dish_ing_muted_mandrake_tuber_basket (ingredient)
 * Woven willow market basket with twin handles + linen cloth + 3 scrubbed muted mandrake sweet tubers.
 */
export function buildMutedMandrakeTuberBasketRecipe() {
  const c = createCulinaryVoxelCollector(18, 13, 14);
  const willowDark = 0x6e4b2a;
  const willowWoven = 0x8f6439;
  const willowRim = 0xa87948;
  const linenCloth = 0xe8dfc8;
  const tuberSkin = 0xc9934b;
  const tuberFlesh = 0xf5ebd6;
  const crownLeaf = 0x4d8546;

  // Lower vessel: grounded woven willow basket & twin side handles
  c.addOctagonalSlabY(0, 1, 9, 7, 6, 4, willowDark, 'vessel', 'wicker_basket_base');
  c.addOctagonalSlabY(1, 5, 9, 7, 7, 5, willowWoven, 'vessel', 'wicker_basket_wall');
  c.addOctagonalSlabY(5, 6, 9, 7, 8, 6, willowRim, 'vessel', 'wicker_braided_rim');
  c.addBox(1, 6, 5, 2, 9, 9, willowDark, 'vessel', 'wicker_ear_handle');
  c.addBox(16, 6, 5, 17, 9, 9, willowDark, 'vessel', 'wicker_ear_handle');

  // Upper ingredient: folded linen liner & 3 washed muted mandrake forked tubers
  c.addBox(3, 5, 3, 15, 7, 11, linenCloth, 'food', 'linen_basket_cloth');

  // Tuber 1 (forked root body + trimmed mute stem)
  c.addBox(4, 7, 4, 8, 10, 8, tuberSkin, 'food', 'mandrake_sweet_tuber');
  c.addBox(4, 7, 8, 6, 9, 10, tuberSkin, 'food', 'mandrake_root_leg');
  c.addBox(7, 7, 8, 8, 9, 10, tuberSkin, 'food', 'mandrake_root_leg');
  c.addBox(5, 10, 5, 7, 12, 7, crownLeaf, 'food', 'trimmed_leaf_crown');

  // Tuber 2 & sliced sweet starch cross-section
  c.addBox(9, 7, 5, 13, 10, 9, tuberSkin, 'food', 'mandrake_sweet_tuber');
  c.addBox(10, 10, 6, 12, 11, 8, crownLeaf, 'food', 'trimmed_leaf_crown');
  c.addBox(11, 7, 9, 14, 9, 11, tuberFlesh, 'food', 'mandrake_starch_slice');

  return c;
}

/**
 * 3. c2_dish_wok_garlic_living_armor_stirfry (dish, living_armor_wok, roaring_sear)
 * Iron trivet + inverted stepped living-armor shield wok + seared abalone chunks, golden garlic & peppers.
 */
export function buildWokGarlicLivingArmorStirfryRecipe() {
  const c = createCulinaryVoxelCollector(20, 11, 16);
  const trivetIron = 0x2e3238;
  const armorSteel = 0x565f6b;
  const brassBoss = 0xc99842;
  const searedAbalone = 0xdea35b;
  const garlicGold = 0xf2d98d;
  const chiliRed = 0xc94234;
  const scallionGreen = 0x4f964a;
  const wokGlaze = 0x9c5a2b;

  // Lower vessel: iron ring trivet + inverted stepped octagonal living-armor buckler wok + twin handles
  c.addBox(6, 0, 5, 8, 2, 11, trivetIron, 'vessel', 'iron_wok_trivet');
  c.addBox(12, 0, 5, 14, 2, 11, trivetIron, 'vessel', 'iron_wok_trivet');
  c.addBox(8, 1, 6, 12, 2, 10, brassBoss, 'vessel', 'shield_boss_base');
  c.addOctagonalSlabY(2, 4, 10, 8, 6, 5, armorSteel, 'vessel', 'octagonal_wok');
  c.addOctagonalSlabY(4, 6, 10, 8, 8, 6, armorSteel, 'vessel', 'octagonal_wok_rim');
  c.addBox(0, 5, 6, 2, 7, 10, brassBoss, 'vessel', 'wok_riveted_handle');
  c.addBox(18, 5, 6, 20, 7, 10, brassBoss, 'vessel', 'wok_riveted_handle');

  // Upper food: glossy wok-hei glaze, roaring-seared abalone chunks, roasted garlic cloves & peppers
  c.addOctagonalSlabY(5, 7, 10, 8, 6, 4, wokGlaze, 'food', 'garlic_butter_glaze');
  c.addBox(5, 7, 5, 8, 9, 8, searedAbalone, 'food', 'seared_abalone_chunk');
  c.addBox(9, 7, 7, 12, 10, 10, searedAbalone, 'food', 'seared_abalone_chunk');
  c.addBox(12, 7, 5, 15, 9, 8, searedAbalone, 'food', 'seared_abalone_chunk');
  c.addBox(6, 7, 9, 9, 9, 11, searedAbalone, 'food', 'seared_abalone_chunk');

  c.addBox(8, 8, 5, 10, 10, 7, garlicGold, 'food', 'roasted_garlic_clove');
  c.addBox(11, 8, 9, 13, 10, 11, garlicGold, 'food', 'roasted_garlic_clove');
  c.addBox(7, 9, 7, 9, 10, 9, chiliRed, 'food', 'sweet_pepper_dice');
  c.addBox(10, 9, 6, 12, 11, 8, scallionGreen, 'food', 'scallion_confetti');

  return c;
}

/**
 * 4. c2_dish_copperpot_mandrake_cream_stew (dish, dwarven_stockpot, gentle_simmer)
 * Oak coaster + twin-handled hammered brass dwarven stockpot + velvety mandrake cream stew & croutons.
 */
export function buildCopperpotMandrakeCreamStewRecipe() {
  const c = createCulinaryVoxelCollector(18, 12, 16);
  const oakTrivet = 0x634227;
  const brassDark = 0x9e712e;
  const brassBright = 0xd1a047;
  const creamVeloute = 0xf2e6c2;
  const mandrakeCube = 0xdba048;
  const carrotChunk = 0xd96b34;
  const herbParsley = 0x4c8c4a;

  // Lower vessel: grounded oak heat mat + stepped octagonal brass stockpot + twin handles + resting side lid
  c.addOctagonalSlabY(0, 1, 9, 8, 7, 6, oakTrivet, 'vessel', 'oak_heat_mat');
  c.addOctagonalSlabY(1, 3, 9, 8, 5, 5, brassDark, 'vessel', 'octagonal_stockpot_base');
  c.addOctagonalSlabY(3, 8, 9, 8, 6, 5, brassBright, 'vessel', 'octagonal_stockpot');
  c.addBox(1, 6, 6, 3, 8, 10, brassDark, 'vessel', 'stockpot_ear_handle');
  c.addBox(15, 6, 6, 17, 8, 10, brassDark, 'vessel', 'stockpot_ear_handle');

  // Upper food: gentle-simmered cream broth, diced golden mandrake cubes, carrots & toasted croutons
  c.addOctagonalSlabY(7, 9, 9, 8, 5, 4, creamVeloute, 'food', 'veloute_cream_stew');
  c.addBox(5, 9, 6, 8, 10, 8, mandrakeCube, 'food', 'simmered_mandrake_cube');
  c.addBox(10, 9, 8, 13, 10, 10, mandrakeCube, 'food', 'simmered_mandrake_cube');
  c.addBox(8, 9, 5, 10, 10, 7, carrotChunk, 'food', 'braised_carrot_chunk');
  c.addBox(6, 9, 9, 8, 10, 11, oakTrivet, 'food', 'toasted_crouton');
  c.addBox(8, 9, 7, 10, 11, 9, herbParsley, 'food', 'cream_herb_garnish');

  return c;
}

/**
 * 5. c2_dish_platter_roast_cockatrice_herbed_leg (dish, skewered_campfire)
 * Carved oak trencher platter + iron skewer + glazed charcoal-roast cockatrice drumstick & rosemary.
 */
export function buildPlatterRoastCockatriceHerbedLegRecipe() {
  const c = createCulinaryVoxelCollector(22, 11, 14);
  const oakDark = 0x573a22;
  const oakTrencher = 0x7a5232;
  const roastSkin = 0x9e4925;
  const honeyCrust = 0xbd6233;
  const legBone = 0xf0ead8;
  const ironSkewer = 0x3d424a;
  const lemonYellow = 0xebd14d;
  const rosemaryGreen = 0x488244;

  // Lower vessel: grounded carved oak trencher platter with juice rim
  c.addBox(3, 0, 3, 19, 1, 11, oakDark, 'vessel', 'platter_foot_rails');
  c.addOctagonalSlabY(1, 3, 11, 7, 9, 5, oakTrencher, 'vessel', 'octagonal_platter');
  c.addBox(3, 3, 2, 19, 4, 3, oakDark, 'vessel', 'trencher_rim');
  c.addBox(3, 3, 11, 19, 4, 12, oakDark, 'vessel', 'trencher_rim');

  // Upper food: campfire-skewered glazed cockatrice thigh & drumstick, bone end, rosemary & lemon
  c.addBox(1, 5, 6, 18, 6, 7, ironSkewer, 'vessel', 'campfire_iron_skewer');
  c.addBox(5, 3, 4, 13, 8, 10, roastSkin, 'food', 'cockatrice_thigh_roast');
  c.addBox(6, 5, 5, 12, 9, 9, honeyCrust, 'food', 'charcoal_herb_crust');
  c.addBox(13, 4, 5, 16, 7, 8, roastSkin, 'food', 'drumstick_knuckle');
  c.addBox(16, 5, 6, 20, 7, 8, legBone, 'food', 'drumstick_bone_tip');

  c.addBox(7, 9, 6, 12, 10, 8, rosemaryGreen, 'food', 'rosemary_sprig');
  c.addBox(4, 3, 9, 7, 5, 11, lemonYellow, 'food', 'lemon_wedge');
  c.addBox(13, 3, 9, 16, 5, 11, lemonYellow, 'food', 'lemon_wedge');

  return c;
}

/**
 * 6. c2_dish_goblet_chilled_slime_berry_parfait (dish)
 * Stepped crystal goblet (stepped_goblet) + layered azure slime jelly, berry compote & whipped cream.
 */
export function buildGobletChilledSlimeBerryParfaitRecipe() {
  const c = createCulinaryVoxelCollector(12, 16, 12);
  const silverCoaster = 0xa8b4bf;
  const crystalGlass = 0xcfe8f2;
  const slimeAzure = 0x52c4cc;
  const berryRuby = 0xb8334a;
  const whippedCream = 0xf7f4eb;
  const mintLeaf = 0x4ca35b;

  // Lower vessel: gilded silver coaster + stepped octagonal crystal goblet foot, stem & coupe cup
  c.addOctagonalSlabY(0, 1, 6, 6, 4, 4, silverCoaster, 'vessel', 'goblet_coaster');
  c.addOctagonalSlabY(1, 2, 6, 6, 3, 3, crystalGlass, 'vessel', 'stepped_goblet_foot');
  c.addBox(5, 2, 5, 7, 6, 7, crystalGlass, 'vessel', 'stepped_goblet_stem');
  c.addBox(4, 4, 4, 8, 5, 8, silverCoaster, 'vessel', 'stepped_goblet_knop');
  c.addOctagonalSlabY(6, 8, 6, 6, 3, 3, crystalGlass, 'vessel', 'stepped_goblet');
  c.addOctagonalSlabY(8, 11, 6, 6, 4, 4, crystalGlass, 'vessel', 'stepped_goblet_rim');
  c.addBox(8, 10, 5, 11, 13, 6, silverCoaster, 'vessel', 'parfait_silver_spoon');

  // Upper food: chilled purified azure slime jelly, wild berry layer, cream peak & berry-mint crown
  c.addOctagonalSlabY(7, 9, 6, 6, 3, 3, berryRuby, 'food', 'wild_berry_compote');
  c.addOctagonalSlabY(9, 12, 6, 6, 3, 3, slimeAzure, 'food', 'chilled_slime_jelly');
  c.addBox(4, 12, 4, 8, 14, 8, whippedCream, 'food', 'whipped_cream_peak');
  c.addBox(5, 14, 5, 7, 16, 7, berryRuby, 'food', 'frost_berry_topper');
  c.addBox(3, 12, 5, 5, 14, 7, mintLeaf, 'food', 'mint_leaf_garnish');

  return c;
}

/**
 * 7. c2_dish_shellbowl_steamed_mimic_crab_roe (dish)
 * Bamboo steamer base + treasure-mimic carapace shell bowl with brass lock clasp + crab roe egg custard.
 */
export function buildShellbowlSteamedMimicCrabRoeRecipe() {
  const c = createCulinaryVoxelCollector(16, 11, 16);
  const bambooBase = 0xb89658;
  const mimicShellRed = 0xa6442e;
  const chestWoodTrim = 0x694226;
  const brassClasp = 0xd6a646;
  const eggCustard = 0xf5e5a4;
  const crabRoeOrange = 0xe86f2c;
  const clawMeatWhite = 0xf7f2e8;
  const chiveGreen = 0x4c9448;

  // Lower vessel: grounded bamboo steamer ring + mimic chest-carapace shell bowl with tiny lock clasp
  c.addOctagonalSlabY(0, 2, 8, 8, 6, 6, bambooBase, 'vessel', 'bamboo_steamer_ring');
  c.addOctagonalSlabY(2, 6, 8, 8, 6, 5, mimicShellRed, 'vessel', 'mimic_carapace_bowl');
  c.addBox(3, 4, 3, 13, 6, 4, chestWoodTrim, 'vessel', 'mimic_chest_rib');
  c.addBox(7, 4, 13, 9, 6, 14, brassClasp, 'vessel', 'mimic_lock_ornament');

  // Upper food: silky steamed egg custard, rich orange mimic crab roe, steamed pincers & chives
  c.addOctagonalSlabY(5, 7, 8, 8, 5, 4, eggCustard, 'food', 'steamed_egg_custard');
  c.addBox(6, 7, 6, 10, 9, 10, crabRoeOrange, 'food', 'mimic_crab_roe');
  c.addBox(4, 7, 7, 6, 8, 10, clawMeatWhite, 'food', 'shredded_claw_meat');
  c.addBox(10, 7, 7, 12, 8, 10, clawMeatWhite, 'food', 'shredded_claw_meat');
  c.addBox(2, 6, 5, 4, 9, 7, mimicShellRed, 'food', 'steamed_pincer_tip');
  c.addBox(12, 6, 5, 14, 9, 7, mimicShellRed, 'food', 'steamed_pincer_tip');
  c.addBox(7, 9, 7, 9, 10, 9, chiveGreen, 'food', 'chopped_chives');

  return c;
}

/**
 * 8. c2_dish_skillet_seared_myconid_steak (dish, iron_skillet)
 * Beechwood hot-pad + cast-iron skillet with handle + butter-seared bioluminescent myconid cap steak.
 */
export function buildSkilletSearedMyconidSteakRecipe() {
  const c = createCulinaryVoxelCollector(20, 9, 16);
  const beechBoard = 0x996d43;
  const castIron = 0x2e3238;
  const searedCap = 0x855332;
  const grillChar = 0x52311d;
  const sporeGlowRim = 0x62cfc2;
  const meltingButter = 0xf2d157;
  const cherryTomato = 0xc93b2e;

  // Lower vessel: grounded beechwood board + stepped octagonal cast-iron skillet & long handle
  c.addOctagonalSlabY(0, 1, 8, 8, 6, 6, beechBoard, 'vessel', 'beechwood_trivet_board');
  c.addOctagonalSlabY(1, 3, 8, 8, 6, 6, castIron, 'vessel', 'octagonal_iron_skillet');
  c.addBox(2, 3, 2, 14, 4, 3, castIron, 'vessel', 'skillet_wall');
  c.addBox(2, 3, 13, 14, 4, 14, castIron, 'vessel', 'skillet_wall');
  c.addBox(2, 3, 3, 3, 4, 13, castIron, 'vessel', 'skillet_wall');
  c.addBox(13, 3, 3, 14, 4, 13, castIron, 'vessel', 'skillet_wall');
  c.addBox(14, 2, 7, 20, 4, 9, castIron, 'vessel', 'skillet_long_handle');

  // Upper food: thick seared giant myconid pileus steak, luminous gill edge, melting butter & tomatoes
  c.addOctagonalSlabY(3, 5, 8, 8, 4, 4, sporeGlowRim, 'food', 'myconid_luminous_gill');
  c.addOctagonalSlabY(4, 7, 8, 8, 4, 3, searedCap, 'food', 'seared_myconid_steak');
  c.addBox(5, 7, 6, 11, 8, 7, grillChar, 'food', 'sear_char_mark');
  c.addBox(5, 7, 9, 11, 8, 10, grillChar, 'food', 'sear_char_mark');
  c.addBox(7, 7, 7, 10, 9, 9, meltingButter, 'food', 'herb_butter_pat');
  c.addBox(4, 3, 10, 6, 5, 12, cherryTomato, 'food', 'blistered_tomato');
  c.addBox(10, 3, 4, 12, 5, 6, cherryTomato, 'food', 'blistered_tomato');

  return c;
}

/**
 * 9. c2_dish_slate_frostserpent_sashimi_boat (dish)
 * Stepped celadon porcelain boat platter + crushed ice + marbled frost-serpent belly sashimi & wasabi.
 */
export function buildSlateFrostserpentSashimiBoatRecipe() {
  const c = createCulinaryVoxelCollector(22, 10, 12);
  const celadonDark = 0x5c8076;
  const celadonGlaze = 0x8db5a8;
  const crushedIce = 0xdcf0fa;
  const sashimiCoral = 0xe88774;
  const sashimiFat = 0xfaf2eb;
  const wasabiGreen = 0x6bbf59;
  const soySauce = 0x3b2316;

  // Lower vessel: grounded celadon boat foot, stepped hull, raised prow (-X) & stern (+X)
  c.addBox(5, 0, 4, 17, 1, 8, celadonDark, 'vessel', 'celadon_boat_keel');
  c.addOctagonalSlabY(1, 3, 11, 6, 8, 4, celadonGlaze, 'vessel', 'octagonal_platter_hull');
  c.addBox(1, 2, 4, 4, 6, 8, celadonGlaze, 'vessel', 'boat_stepped_prow');
  c.addBox(0, 5, 5, 2, 8, 7, celadonDark, 'vessel', 'boat_prow_crest');
  c.addBox(18, 2, 4, 21, 5, 8, celadonGlaze, 'vessel', 'boat_stepped_stern');

  // Upper food: crushed ice deck, thick-cut marbled frost-serpent sashimi rows, wasabi & soy saucer
  c.addBox(4, 3, 3, 16, 5, 9, crushedIce, 'food', 'sashimi_ice_deck');

  c.addBox(5, 5, 4, 7, 8, 8, sashimiCoral, 'food', 'frostserpent_belly_slice');
  c.addBox(7, 5, 4, 8, 8, 8, sashimiFat, 'food', 'marbled_belly_fat');
  c.addBox(8, 5, 4, 10, 8, 8, sashimiCoral, 'food', 'frostserpent_belly_slice');
  c.addBox(10, 5, 4, 11, 8, 8, sashimiFat, 'food', 'marbled_belly_fat');
  c.addBox(11, 5, 4, 13, 8, 8, sashimiCoral, 'food', 'frostserpent_belly_slice');

  c.addBox(14, 5, 4, 16, 7, 6, wasabiGreen, 'food', 'fresh_wasabi_mound');
  c.addBox(16, 3, 5, 19, 5, 8, celadonDark, 'vessel', 'soy_dipping_dish');
  c.addBox(17, 4, 6, 18, 5, 7, soySauce, 'food', 'aged_soy_dip');

  return c;
}

/**
 * 10. c2_dish_ironplate_spicy_salamander_loin (dish)
 * Walnut insulating board + rectangular cast-iron sizzling plate + seared fire-salamander loin & chilies.
 */
export function buildIronplateSpicySalamanderLoinRecipe() {
  const c = createCulinaryVoxelCollector(20, 9, 14);
  const walnutTray = 0x5c3a22;
  const ironPlate = 0x2b2f36;
  const chiliOil = 0xc74b1e;
  const onionRing = 0xe8d8b5;
  const loinCrust = 0x6e3621;
  const loinRuby = 0xc94438;
  const driedChili = 0xd92b2b;
  const greenPeppercorn = 0x5c8c46;

  // Lower vessel: grounded walnut insulating wooden under-tray + sizzling iron plate
  c.addBox(1, 0, 2, 19, 2, 12, walnutTray, 'vessel', 'walnut_insulating_board');
  c.addBox(0, 1, 5, 2, 3, 9, walnutTray, 'vessel', 'tray_grab_handle');
  c.addBox(18, 1, 5, 20, 3, 9, walnutTray, 'vessel', 'tray_grab_handle');
  c.addBox(2, 2, 3, 18, 4, 11, ironPlate, 'vessel', 'sizzling_iron_plate');

  // Upper food: bubbling chili oil, caramelized onion bed, ruby-centered salamander loin & chili pods
  c.addBox(3, 4, 4, 17, 5, 10, chiliOil, 'food', 'sizzling_peppercorn_oil');
  c.addBox(4, 5, 5, 16, 6, 9, onionRing, 'food', 'caramelized_onions');

  c.addBox(5, 6, 5, 8, 8, 9, loinCrust, 'food', 'salamander_loin_crust');
  c.addBox(6, 7, 6, 7, 8, 8, loinRuby, 'food', 'salamander_loin_center');
  c.addBox(9, 6, 5, 12, 8, 9, loinCrust, 'food', 'salamander_loin_crust');
  c.addBox(10, 7, 6, 11, 8, 8, loinRuby, 'food', 'salamander_loin_center');
  c.addBox(13, 6, 5, 16, 8, 9, loinCrust, 'food', 'salamander_loin_crust');

  c.addBox(4, 5, 9, 8, 7, 10, driedChili, 'food', 'roasted_chili_pod');
  c.addBox(12, 5, 4, 16, 7, 5, driedChili, 'food', 'roasted_chili_pod');
  c.addBox(8, 8, 6, 11, 9, 8, greenPeppercorn, 'food', 'crushed_peppercorns');

  return c;
}

/**
 * 11. c2_dish_feast_morningstar_truffle_pheasant (combo_feast, stone_oven)
 * Gilded sterling-silver banquet platter + whole honey-roast pheasant, black truffles & chestnuts.
 */
export function buildFeastMorningstarTrufflePheasantRecipe() {
  const c = createCulinaryVoxelCollector(24, 13, 18);
  const silverDark = 0x9aa5b0;
  const silverBright = 0xd0dae3;
  const goldRim = 0xd6a848;
  const honeyPheasant = 0xb86628;
  const crispSkin = 0xd48335;
  const blackTruffle = 0x332b28;
  const roastChestnut = 0x7d4c29;
  const herbGarnish = 0x4e8c4a;

  // Lower vessel: footed royal sterling-silver octagonal banquet charger with gilded rim & gravy boat
  c.addBox(5, 0, 4, 19, 1, 14, silverDark, 'vessel', 'silver_charger_feet');
  c.addOctagonalSlabY(1, 3, 12, 9, 10, 7, silverBright, 'vessel', 'octagonal_platter');
  c.addBox(3, 3, 2, 21, 4, 3, goldRim, 'vessel', 'gilded_banquet_rim');
  c.addBox(3, 3, 15, 21, 4, 16, goldRim, 'vessel', 'gilded_banquet_rim');
  c.addBox(18, 3, 11, 21, 6, 14, silverBright, 'vessel', 'silver_gravy_boat');

  // Upper food: whole stone-oven honey-roast pheasant (breast, drumsticks, wings), truffles & chestnuts
  c.addBox(6, 3, 6, 16, 9, 12, honeyPheasant, 'food', 'pheasant_roast_breast');
  c.addBox(7, 8, 7, 15, 11, 11, crispSkin, 'food', 'honey_glazed_crown');
  c.addBox(14, 5, 5, 18, 9, 7, crispSkin, 'food', 'roast_drumstick_left');
  c.addBox(14, 5, 11, 18, 9, 13, crispSkin, 'food', 'roast_drumstick_right');
  c.addBox(7, 5, 5, 12, 8, 6, honeyPheasant, 'food', 'tucked_wing_left');
  c.addBox(7, 5, 12, 12, 8, 13, honeyPheasant, 'food', 'tucked_wing_right');

  c.addBox(4, 3, 5, 6, 5, 7, blackTruffle, 'food', 'black_truffle_slice');
  c.addBox(4, 3, 11, 6, 5, 13, blackTruffle, 'food', 'black_truffle_slice');
  c.addBox(9, 11, 8, 13, 12, 10, blackTruffle, 'food', 'truffle_crown_shavings');
  c.addBox(6, 3, 13, 9, 5, 15, roastChestnut, 'food', 'golden_chestnut');
  c.addBox(11, 3, 3, 14, 5, 5, roastChestnut, 'food', 'golden_chestnut');
  c.addBox(5, 3, 8, 7, 5, 10, herbGarnish, 'food', 'thyme_bouquet');

  return c;
}

/**
 * 12. c2_dish_feast_steppe_roast_lamb_kumis_tray (combo_feast)
 * Engraved steppe brass banquet tray + arched rack of roast lamb ribs + stitched leather kumis flask & cup.
 */
export function buildFeastSteppeRoastLambKumisTrayRecipe() {
  const c = createCulinaryVoxelCollector(24, 14, 18);
  const brassTrayDark = 0x99702c;
  const brassTray = 0xc99842;
  const lambChar = 0x8f4124;
  const lambGlaze = 0xb35830;
  const ribBone = 0xf2ead8;
  const leatherFlask = 0x6e472b;
  const kumisWhite = 0xf7f4eb;
  const silverCup = 0xc8d2dc;
  const wildLeekDip = 0x588c46;

  // Lower vessel: grounded hammered steppe brass octagonal banquet tray with side handles
  c.addOctagonalSlabY(0, 1, 12, 9, 9, 6, brassTrayDark, 'vessel', 'brass_tray_foot');
  c.addOctagonalSlabY(1, 3, 12, 9, 11, 7, brassTray, 'vessel', 'octagonal_platter');
  c.addBox(0, 2, 7, 2, 4, 11, brassTrayDark, 'vessel', 'brass_tray_handle');
  c.addBox(22, 2, 7, 24, 4, 11, brassTrayDark, 'vessel', 'brass_tray_handle');

  // Upper food (left/center): arched hand-pulled roast lamb rib rack with 4 exposed ivory rib bones
  c.addBox(4, 3, 5, 14, 8, 13, lambChar, 'food', 'roast_lamb_loin_rack');
  c.addBox(5, 7, 6, 13, 10, 12, lambGlaze, 'food', 'cumin_crusted_lamb');
  c.addBox(5, 9, 7, 6, 13, 9, ribBone, 'food', 'lamb_rib_bone');
  c.addBox(7, 9, 7, 8, 13, 9, ribBone, 'food', 'lamb_rib_bone');
  c.addBox(9, 9, 7, 10, 13, 9, ribBone, 'food', 'lamb_rib_bone');
  c.addBox(11, 9, 7, 12, 13, 9, ribBone, 'food', 'lamb_rib_bone');

  // Upper beverage & condiment (right): leather kumis flask with gold stopper, silver cup & wild leek dip
  c.addBox(16, 3, 4, 21, 10, 9, leatherFlask, 'vessel', 'leather_kumis_flask');
  c.addBox(18, 10, 6, 20, 13, 8, brassTray, 'vessel', 'kumis_flask_spout');
  c.addBox(16, 3, 10, 20, 6, 14, silverCup, 'vessel', 'nomad_silver_cup');
  c.addBox(17, 5, 11, 19, 6, 13, kumisWhite, 'food', 'fermented_kumis_milk');
  c.addBox(5, 3, 13, 9, 5, 15, wildLeekDip, 'food', 'wild_leek_herb_dip');

  return c;
}

/**
 * 13. c2_dish_feast_greyharbor_seafood_paella_pan (combo_feast)
 * Rope hot-mat + wide twin-handled forged black-iron paella pan + saffron rice, prawns, kraken & mussels.
 */
export function buildFeastGreyharborSeafoodPaellaPanRecipe() {
  const c = createCulinaryVoxelCollector(24, 10, 20);
  const corkMat = 0x8f6b43;
  const paellaIron = 0x2c3038;
  const handleRed = 0x9e342b;
  const saffronRice = 0xeba834;
  const socarratEdge = 0xc47923;
  const tigerPrawn = 0xe35d3b;
  const krakenRing = 0xf2e8e6;
  const musselShell = 0x2d3a4a;
  const lemonWedge = 0xf2dc4e;
  const greenPeas = 0x5aa34e;

  // Lower vessel: braided rope/cork mat + wide shallow octagonal iron paella pan + twin red loop handles
  c.addOctagonalSlabY(0, 1, 12, 10, 8, 7, corkMat, 'vessel', 'braided_rope_mat');
  c.addOctagonalSlabY(1, 3, 12, 10, 10, 8, paellaIron, 'vessel', 'octagonal_platter_pan');
  c.addOctagonalSlabY(3, 5, 12, 10, 10, 8, paellaIron, 'vessel', 'paella_pan_rim');
  c.addBox(0, 3, 8, 2, 5, 12, handleRed, 'vessel', 'paella_loop_handle');
  c.addBox(22, 3, 8, 24, 5, 12, handleRed, 'vessel', 'paella_loop_handle');

  // Upper food: golden saffron rice bed, grilled tiger prawns, kraken medallions, mussels & lemon
  c.addOctagonalSlabY(3, 5, 12, 10, 9, 7, socarratEdge, 'food', 'crispy_socarrat_crust');
  c.addOctagonalSlabY(4, 6, 12, 10, 8, 6, saffronRice, 'food', 'saffron_rice_bed');

  c.addBox(6, 6, 6, 11, 8, 8, tigerPrawn, 'food', 'grilled_tiger_prawn');
  c.addBox(13, 6, 6, 18, 8, 8, tigerPrawn, 'food', 'grilled_tiger_prawn');
  c.addBox(9, 6, 12, 15, 8, 14, tigerPrawn, 'food', 'grilled_tiger_prawn');

  c.addBox(6, 6, 10, 9, 8, 13, krakenRing, 'food', 'kraken_tentacle_slice');
  c.addBox(15, 6, 10, 18, 8, 13, krakenRing, 'food', 'kraken_tentacle_slice');

  c.addBox(5, 6, 8, 7, 9, 10, musselShell, 'food', 'steamed_mussel_shell');
  c.addBox(17, 6, 8, 19, 9, 10, musselShell, 'food', 'steamed_mussel_shell');
  c.addBox(11, 6, 9, 13, 8, 11, lemonWedge, 'food', 'lemon_crown_wedge');
  c.addBox(10, 6, 7, 14, 7, 9, greenPeas, 'food', 'sweet_garden_peas');

  return c;
}

/**
 * 14. c2_dish_casserole_mistfen_lotus_duck_soup (dish)
 * Bamboo mat + purple-clay Yixing casserole pot + amber herbal broth, braised duck, lotus root & goji.
 */
export function buildCasseroleMistfenLotusDuckSoupRecipe() {
  const c = createCulinaryVoxelCollector(18, 12, 16);
  const bambooMat = 0xa88952;
  const purpleClayDark = 0x5c342c;
  const purpleClay = 0x78443a;
  const herbalBroth = 0xc98838;
  const braisedDuck = 0x8f5634;
  const lotusRoot = 0xf0e4cf;
  const gojiBerry = 0xd1342e;
  const herbLeaf = 0x4c8a4c;

  // Lower vessel: grounded woven bamboo mat + stepped octagonal purple-clay casserole with lug handles
  c.addOctagonalSlabY(0, 1, 9, 8, 6, 6, bambooMat, 'vessel', 'bamboo_casserole_mat');
  c.addOctagonalSlabY(1, 3, 9, 8, 5, 5, purpleClayDark, 'vessel', 'casserole_foot');
  c.addOctagonalSlabY(3, 8, 9, 8, 6, 6, purpleClay, 'vessel', 'octagonal_stockpot_clay');
  c.addBox(1, 6, 6, 3, 8, 10, purpleClayDark, 'vessel', 'clay_lug_handle');
  c.addBox(15, 6, 6, 17, 8, 10, purpleClayDark, 'vessel', 'clay_lug_handle');

  // Upper food: golden medicinal duck soup, braised duck leg, sliced lotus root wheels & goji berries
  c.addOctagonalSlabY(7, 9, 9, 8, 5, 5, herbalBroth, 'food', 'medicinal_duck_broth');
  c.addBox(5, 8, 6, 10, 11, 10, braisedDuck, 'food', 'braised_old_duck_leg');
  c.addBox(10, 9, 5, 13, 10, 8, lotusRoot, 'food', 'lotus_root_wheel');
  c.addBox(10, 9, 9, 13, 10, 12, lotusRoot, 'food', 'lotus_root_wheel');
  c.addBox(6, 9, 10, 8, 10, 12, gojiBerry, 'food', 'mistfen_goji_berries');
  c.addBox(8, 10, 7, 10, 11, 9, herbLeaf, 'food', 'hundred_herb_leaf');

  return c;
}

/**
 * 15. c2_dish_tankard_copperanvil_peat_malt_ale (dish)
 * Slate tavern coaster + copper-hooped octagonal oak tankard with D-handle + dark peat malt ale & foam crown.
 */
export function buildTankardCopperanvilPeatMaltAleRecipe() {
  const c = createCulinaryVoxelCollector(16, 16, 14);
  const slateCoaster = 0x464c54;
  const charredOak = 0x5c3c24;
  const copperHoop = 0xc27a3e;
  const darkPeatAle = 0x3b2114;
  const aleFoam = 0xf5efe0;
  const pretzelBread = 0xa86832;

  // Lower vessel: grounded slate tavern plate + heavy stepped octagonal copper-hooped oak tankard + D-handle
  c.addOctagonalSlabY(0, 1, 8, 7, 6, 5, slateCoaster, 'vessel', 'slate_tavern_coaster');
  c.addOctagonalSlabY(1, 12, 7, 7, 4, 4, charredOak, 'vessel', 'octagonal_tankard');
  c.addOctagonalSlabY(2, 4, 7, 7, 4, 4, copperHoop, 'vessel', 'tankard_copper_hoop');
  c.addOctagonalSlabY(9, 11, 7, 7, 4, 4, copperHoop, 'vessel', 'tankard_copper_hoop');

  // Sturdy D-shaped side handle (+X side)
  c.addBox(11, 9, 6, 14, 11, 8, copperHoop, 'vessel', 'tankard_handle_top');
  c.addBox(11, 3, 6, 14, 5, 8, copperHoop, 'vessel', 'tankard_handle_bottom');
  c.addBox(13, 4, 6, 15, 10, 8, charredOak, 'vessel', 'tankard_handle_grip');

  // Upper beverage & bar snack: dark peat-smoked malt stout, billowing foam head & roasted barley biscuit
  c.addOctagonalSlabY(11, 13, 7, 7, 3, 3, darkPeatAle, 'food', 'peat_smoked_malt_ale');
  c.addOctagonalSlabY(12, 15, 7, 7, 4, 4, aleFoam, 'food', 'creamy_ale_foam_head');
  c.addBox(5, 15, 5, 9, 16, 9, aleFoam, 'food', 'foam_peak');
  c.addBox(4, 10, 10, 6, 13, 12, aleFoam, 'food', 'spilling_foam_drip');
  c.addBox(10, 1, 9, 13, 3, 11, pretzelBread, 'food', 'salted_barley_biscuit');

  return c;
}

/**
 * 16. c2_dish_flagon_emeraldbough_elderflower_mead (dish)
 * Carved heartwood leaf tray + celadon-jade stepped ewer flagon + tasting goblet of elderflower dew mead.
 */
export function buildFlagonEmeraldboughElderflowerMeadRecipe() {
  const c = createCulinaryVoxelCollector(18, 17, 14);
  const heartwoodTray = 0x63482f;
  const jadeDark = 0x678f80;
  const celadonJade = 0x99c2b0;
  const silverFiligree = 0xc9d9d2;
  const goldMead = 0xf0c954;
  const elderBlossom = 0xfaf7eb;

  // Lower vessel: carved heartwood serving tray + tall stepped octagonal celadon-jade ewer flagon + cup
  c.addOctagonalSlabY(0, 1, 9, 7, 7, 5, heartwoodTray, 'vessel', 'heartwood_leaf_tray');

  // Ewer flagon on left (cx = 7, cz = 7)
  c.addOctagonalSlabY(1, 3, 7, 7, 3, 3, jadeDark, 'vessel', 'octagonal_flagon_foot');
  c.addOctagonalSlabY(3, 9, 7, 7, 4, 4, celadonJade, 'vessel', 'octagonal_flagon');
  c.addOctagonalSlabY(5, 7, 7, 7, 4, 4, silverFiligree, 'vessel', 'elven_silver_band');
  c.addBox(5, 9, 5, 9, 13, 9, celadonJade, 'vessel', 'flagon_slender_neck');
  c.addBox(5, 13, 5, 9, 15, 9, jadeDark, 'vessel', 'flagon_pouring_collar');
  c.addBox(9, 11, 6, 11, 15, 8, celadonJade, 'vessel', 'flagon_stepped_spout');
  c.addBox(2, 6, 6, 5, 13, 8, silverFiligree, 'vessel', 'flagon_arched_handle');

  // Companion jade tasting goblet on right (cx = 13, cz = 7)
  c.addBox(12, 1, 6, 14, 3, 8, jadeDark, 'vessel', 'stepped_goblet_base');
  c.addOctagonalSlabY(3, 7, 13, 7, 2, 2, celadonJade, 'vessel', 'stepped_goblet');

  // Upper beverage & floral garnish: luminous elderflower honey mead in cup & ewer throat + white blossoms
  c.addBox(6, 14, 6, 8, 16, 8, goldMead, 'food', 'elderflower_mead_throat');
  c.addBox(12, 6, 6, 14, 8, 8, goldMead, 'food', 'poured_elderflower_mead');
  c.addBox(11, 1, 9, 14, 3, 11, elderBlossom, 'food', 'elderflower_blossom_sprig');
  c.addBox(12, 2, 10, 13, 4, 11, goldMead, 'food', 'elderflower_pollen_heart');

  return c;
}

export const CULINARY_RECIPE_MAP = Object.freeze({
  c2_dish_ing_deshelled_armor_abalone_tray: buildDeshelledArmorAbaloneTrayRecipe,
  c2_dish_ing_muted_mandrake_tuber_basket: buildMutedMandrakeTuberBasketRecipe,
  c2_dish_wok_garlic_living_armor_stirfry: buildWokGarlicLivingArmorStirfryRecipe,
  c2_dish_copperpot_mandrake_cream_stew: buildCopperpotMandrakeCreamStewRecipe,
  c2_dish_platter_roast_cockatrice_herbed_leg: buildPlatterRoastCockatriceHerbedLegRecipe,
  c2_dish_goblet_chilled_slime_berry_parfait: buildGobletChilledSlimeBerryParfaitRecipe,
  c2_dish_shellbowl_steamed_mimic_crab_roe: buildShellbowlSteamedMimicCrabRoeRecipe,
  c2_dish_skillet_seared_myconid_steak: buildSkilletSearedMyconidSteakRecipe,
  c2_dish_slate_frostserpent_sashimi_boat: buildSlateFrostserpentSashimiBoatRecipe,
  c2_dish_ironplate_spicy_salamander_loin: buildIronplateSpicySalamanderLoinRecipe,
  c2_dish_feast_morningstar_truffle_pheasant: buildFeastMorningstarTrufflePheasantRecipe,
  c2_dish_feast_steppe_roast_lamb_kumis_tray: buildFeastSteppeRoastLambKumisTrayRecipe,
  c2_dish_feast_greyharbor_seafood_paella_pan: buildFeastGreyharborSeafoodPaellaPanRecipe,
  c2_dish_casserole_mistfen_lotus_duck_soup: buildCasseroleMistfenLotusDuckSoupRecipe,
  c2_dish_tankard_copperanvil_peat_malt_ale: buildTankardCopperanvilPeatMaltAleRecipe,
  c2_dish_flagon_emeraldbough_elderflower_mead: buildFlagonEmeraldboughElderflowerMeadRecipe,
  ...C5_CULINARY_RECIPE_MAP,
});
