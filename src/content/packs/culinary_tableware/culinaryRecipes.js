/**
 * @file src/content/packs/culinary_tableware/culinaryRecipes.js
 * V2 sculpted two-tier micro-voxel recipes (hollow rolled-lip 3D tableware vessels,
 * accompanying spoons/forks/knives/chopsticks, Maillard glazed roasts with exposed bones,
 * and layered stew/garnish toppings) for the 16 C2 entries in `pack_c2_culinary_tableware_feasts`.
 *
 * Grid unit: `CULINARY_VOXEL_SIZE_M = 0.016m` (1.6 cm), grounded at `y = 0`, 1 draw call.
 */

import { createCulinaryVoxelCollector } from './voxelCulinaryMesher.js';
import { C5_CULINARY_RECIPE_MAP } from './c5CulinaryRecipes.js';

/**
 * 1. c2_dish_ing_deshelled_armor_abalone_tray (ingredient)
 * Hollow-rimmed stepped slate ice platter + bamboo chopsticks + crushed glacier ice + 3 sliced abalone medallions.
 */
export function buildDeshelledArmorAbaloneTrayRecipe() {
  const c = createCulinaryVoxelCollector(26, 14, 20);
  const slateFoot = 0x343a42;
  const slateTray = 0x4c5561;
  const slateRim = 0x2a2f36;
  const glacierIce = 0xcfe8f7;
  const iceHighlight = 0xeaf7ff;
  const abaloneShadow = 0xd6c3a5;
  const abaloneCream = 0xf2e6cf;
  const muscleCoral = 0xd98268;
  const herbLeaf = 0x4e8c4a;
  const bambooChop = 0xc29b5b;

  // Lower vessel: hollow-rimmed slate ice charger + ceramic rest & bamboo chopsticks
  c.addHollowRolledVessel(0, 5, 13, 9, 9, 6, 1, slateTray, slateRim, slateFoot, 'octagonal_platter');
  c.addBox(7, 0, 17, 9, 2, 19, slateFoot, 'vessel', 'chopstick_rest');
  c.addCutleryUtensil('chopsticks', 6, 1, 16, 'x', bambooChop, bambooChop, 'tasting_chopsticks');

  // Upper ingredient: crushed glacier ice bed + 3 layered living-armor abalone medallions & coral trim
  c.addOctagonalSlabY(2, 5, 13, 9, 8, 5, glacierIce, 'food', 'crushed_ice_bed');
  c.addBox(7, 5, 6, 10, 7, 8, iceHighlight, 'food', 'ice_crystal_a');
  c.addBox(16, 5, 10, 19, 7, 12, iceHighlight, 'food', 'ice_crystal_b');

  c.addGlazedRoastMound(9.5, 5, 9.5, 2.5, 3.6, 2.6, abaloneShadow, abaloneCream, muscleCoral, 'armor_abalone_medallion_a');
  c.addGlazedRoastMound(13.5, 5, 8.5, 2.6, 4.0, 2.6, abaloneShadow, abaloneCream, muscleCoral, 'armor_abalone_medallion_b');
  c.addGlazedRoastMound(17.0, 5, 9.5, 2.3, 3.4, 2.4, abaloneShadow, abaloneCream, muscleCoral, 'armor_abalone_medallion_c');
  c.addBox(11, 6, 11, 14, 9, 13, herbLeaf, 'food', 'parsley_garnish');

  return c;
}

/**
 * 2. c2_dish_ing_muted_mandrake_tuber_basket (ingredient)
 * Hollow woven willow market basket with braided rolled rim & twin arched handles + linen cloth + forked mandrake tubers.
 */
export function buildMutedMandrakeTuberBasketRecipe() {
  const c = createCulinaryVoxelCollector(26, 16, 20);
  const willowDark = 0x694626;
  const willowWoven = 0x8f6439;
  const willowRim = 0xb07f4a;
  const linenCloth = 0xebe2cb;
  const tuberShadow = 0x996b32;
  const tuberSkin = 0xc9934b;
  const tuberFlesh = 0xf5ebd6;
  const crownLeaf = 0x4d8746;

  // Lower vessel: hollow braided willow basket + rolled lip + open-loop side handles + paring knife
  c.addHollowRolledVessel(0, 8, 13, 10, 8, 6, 1, willowWoven, willowRim, willowDark, 'wicker_basket_wall');
  c.addBox(3, 5, 8, 6, 10, 12, willowDark, 'vessel', 'wicker_ear_handle_l');
  c.addBox(21, 5, 8, 24, 10, 12, willowDark, 'vessel', 'wicker_ear_handle_r');
  c.addBox(7, 0, 17, 19, 1, 19, willowDark, 'vessel', 'knife_mat');
  c.addCutleryUtensil('knife', 8, 1, 17, 'x', 0xc8d2dc, willowDark, 'forager_paring_knife');

  // Upper ingredient: folded linen liner + plump forked mandrake tubers & sliced starch cross-section
  c.addOctagonalSlabY(3, 7, 13, 10, 7, 5, linenCloth, 'food', 'linen_basket_cloth');
  c.addGlazedRoastMound(10.0, 6, 9.0, 2.8, 4.6, 2.6, tuberShadow, tuberSkin, tuberFlesh, 'mandrake_tuber_a');
  c.addBox(8, 7, 11, 10, 10, 13, tuberSkin, 'food', 'mandrake_root_leg_l');
  c.addBox(11, 7, 11, 12, 10, 13, tuberSkin, 'food', 'mandrake_root_leg_r');
  c.addBox(9, 11, 8, 11, 14, 10, crownLeaf, 'food', 'trimmed_leaf_crown_a');

  c.addGlazedRoastMound(15.5, 6, 10.0, 2.6, 4.2, 2.5, tuberShadow, tuberSkin, tuberFlesh, 'mandrake_tuber_b');
  c.addBox(15, 10, 9, 17, 13, 11, crownLeaf, 'food', 'trimmed_leaf_crown_b');
  c.addBox(13, 7, 12, 16, 10, 14, tuberFlesh, 'food', 'mandrake_starch_slice');

  return c;
}

/**
 * 3. c2_dish_wok_garlic_living_armor_stirfry (dish, living_armor_wok, roaring_sear)
 * Forged iron ring trivet + hollow rolled-rim living-armor shield wok + iron wok spatula + seared abalone, garlic & chilies.
 */
export function buildWokGarlicLivingArmorStirfryRecipe() {
  const c = createCulinaryVoxelCollector(28, 15, 22);
  const trivetIron = 0x2b2f36;
  const armorSteel = 0x58626e;
  const brassBoss = 0xc99842;
  const wokGlaze = 0x8f4e22;
  const searedDark = 0x9e5d2a;
  const searedAbalone = 0xdea35b;
  const oilHighlight = 0xf5ca7a;
  const garlicGold = 0xf2de96;
  const chiliRed = 0xd13b2e;
  const scallionGreen = 0x4f964a;

  // Lower vessel: grounded trivet legs + brass shield boss + hollow rolled-rim buckler wok + loop handles + spatula
  c.addBox(8, 0, 7, 10, 3, 15, trivetIron, 'vessel', 'iron_wok_trivet_l');
  c.addBox(18, 0, 7, 20, 3, 15, trivetIron, 'vessel', 'iron_wok_trivet_r');
  c.addBox(11, 1, 9, 17, 3, 13, brassBoss, 'vessel', 'shield_boss_base');
  c.addHollowRolledVessel(2, 8, 14, 11, 9, 7, 1, armorSteel, brassBoss, trivetIron, 'octagonal_wok');
  c.addBox(2, 6, 9, 6, 8, 13, brassBoss, 'vessel', 'wok_riveted_handle_l');
  c.addBox(23, 6, 9, 27, 8, 13, brassBoss, 'vessel', 'wok_riveted_handle_r');
  c.addCutleryUtensil('spoon', 17, 8, 10, 'x', armorSteel, brassBoss, 'iron_wok_ladle');

  // Upper food: glossy wok-hei sauce well + Maillard seared abalone medallions, golden garlic cloves & chilies
  c.addOctagonalSlabY(4, 7, 14, 11, 8, 6, wokGlaze, 'food', 'garlic_butter_glaze');
  c.addGlazedRoastMound(10.5, 6, 9.5, 2.5, 3.6, 2.3, searedDark, searedAbalone, oilHighlight, 'seared_abalone_a');
  c.addGlazedRoastMound(14.5, 6, 12.0, 2.7, 4.0, 2.4, searedDark, searedAbalone, oilHighlight, 'seared_abalone_b');
  c.addGlazedRoastMound(17.0, 6, 8.5, 2.3, 3.4, 2.2, searedDark, searedAbalone, oilHighlight, 'seared_abalone_c');

  c.addBox(12, 8, 7, 14, 10, 9, garlicGold, 'food', 'roasted_garlic_a');
  c.addBox(10, 8, 12, 12, 10, 14, garlicGold, 'food', 'roasted_garlic_b');
  c.addBox(13, 9, 9, 16, 11, 11, chiliRed, 'food', 'blistered_chili_pod');
  c.addBox(11, 10, 10, 14, 12, 12, scallionGreen, 'food', 'scallion_confetti');

  return c;
}

/**
 * 4. c2_dish_copperpot_mandrake_cream_stew (dish, dwarven_stockpot, gentle_simmer)
 * Oak trivet + hollow rolled-rim hammered brass stockpot + resting wooden soup spoon + velvety mandrake cream stew.
 */
export function buildCopperpotMandrakeCreamStewRecipe() {
  const c = createCulinaryVoxelCollector(26, 16, 22);
  const oakTrivet = 0x634227;
  const brassDark = 0x996c2a;
  const brassBright = 0xd1a047;
  const creamVeloute = 0xf2e5bf;
  const creamFoam = 0xfaf4e3;
  const mandrakeCube = 0xdba048;
  const carrotChunk = 0xd96830;
  const croutonBrown = 0x8c592b;
  const herbParsley = 0x4c8f4a;

  // Lower vessel: oak heat mat + hollow rolled-lip brass dwarven stockpot + twin handles + wooden ladle
  c.addOctagonalSlabY(0, 1, 13, 10, 9, 7, oakTrivet, 'vessel', 'oak_heat_mat');
  c.addHollowRolledVessel(1, 11, 13, 10, 7, 6, 1, brassBright, brassDark, brassDark, 'octagonal_stockpot');
  c.addBox(3, 7, 8, 7, 10, 12, brassDark, 'vessel', 'stockpot_ear_handle_l');
  c.addBox(20, 7, 8, 24, 10, 12, brassDark, 'vessel', 'stockpot_ear_handle_r');
  c.addBox(7, 0, 18, 19, 1, 20, oakTrivet, 'vessel', 'spoon_coaster_ext');
  c.addCutleryUtensil('spoon', 8, 1, 18, 'x', oakTrivet, brassDark, 'carved_oak_soup_spoon');

  // Upper food: sunken cream broth inside hollow pot + chunky golden mandrake cubes, carrots & croutons
  c.addOctagonalSlabY(6, 10, 13, 10, 6, 5, creamVeloute, 'food', 'veloute_cream_stew');
  c.addBox(11, 10, 9, 15, 11, 12, creamFoam, 'food', 'simmer_cream_swirl');
  c.addBox(9, 10, 8, 12, 12, 10, mandrakeCube, 'food', 'simmered_mandrake_a');
  c.addBox(14, 10, 10, 17, 12, 12, mandrakeCube, 'food', 'simmered_mandrake_b');
  c.addBox(12, 10, 7, 15, 12, 9, carrotChunk, 'food', 'braised_carrot_chunk');
  c.addBox(9, 10, 11, 11, 12, 13, croutonBrown, 'food', 'toasted_crouton');
  c.addBox(12, 11, 9, 14, 13, 11, herbParsley, 'food', 'cream_herb_garnish');

  return c;
}

/**
 * 5. c2_dish_platter_roast_cockatrice_herbed_leg (dish, skewered_campfire)
 * Recessed carved oak trencher + silver fork & steak knife + oil-glazed roast cockatrice thigh with exposed knuckle bone.
 */
export function buildPlatterRoastCockatriceHerbedLegRecipe() {
  const c = createCulinaryVoxelCollector(28, 15, 20);
  const oakDark = 0x573a22;
  const oakTrencher = 0x7d5433;
  const searDark = 0x6e2e18;
  const roastSkin = 0xa84c24;
  const honeyGlaze = 0xde7a35;
  const legBone = 0xf2ecda;
  const boneKnuckle = 0xe0d5bc;
  const ironSkewer = 0x3d424a;
  const cutlerySteel = 0xcad4de;
  const lemonYellow = 0xebd14d;
  const rosemaryGreen = 0x488544;

  // Lower vessel: hollow juice-well oak trencher + campfire iron skewer + resting carving fork & knife
  c.addHollowRolledVessel(0, 4, 14, 10, 10, 6, 1, oakTrencher, oakDark, oakDark, 'octagonal_platter');
  c.addBox(2, 7, 9, 23, 8, 10, ironSkewer, 'vessel', 'campfire_iron_skewer');
  c.addCutleryUtensil('fork', 8, 3, 16, 'x', cutlerySteel, oakDark, 'trencher_carving_fork');

  // Upper food: 3-band Maillard glazed cockatrice thigh + articulated exposed marrow bone + lemon & rosemary
  c.addGlazedRoastMound(11.5, 2, 10.0, 5.2, 7.2, 3.8, searDark, roastSkin, honeyGlaze, 'cockatrice_thigh_roast');
  c.addGlazedRoastMound(16.5, 4, 10.0, 2.5, 4.2, 2.4, searDark, roastSkin, honeyGlaze, 'drumstick_meaty_neck');
  c.addExposedBone(18, 6, 9, 24, 8, 11, legBone, boneKnuckle, 'drumstick_bone_tip');

  c.addBox(9, 9, 9, 15, 11, 11, rosemaryGreen, 'food', 'rosemary_sprig');
  c.addBox(6, 2, 12, 9, 5, 14, lemonYellow, 'food', 'lemon_wedge_a');
  c.addBox(15, 2, 6, 18, 5, 8, lemonYellow, 'food', 'lemon_wedge_b');

  return c;
}

/**
 * 6. c2_dish_goblet_chilled_slime_berry_parfait (dish)
 * Hollow-rimmed crystal coupe goblet on silver coaster + long parfait spoon + layered slime jelly, berry compote & cream peak.
 */
export function buildGobletChilledSlimeBerryParfaitRecipe() {
  const c = createCulinaryVoxelCollector(18, 22, 18);
  const silverCoaster = 0xa8b4bf;
  const crystalShade = 0xa8cad9;
  const crystalGlass = 0xd6eef7;
  const slimeAzure = 0x4cc4cf;
  const berryRuby = 0xbd2d47;
  const whippedCream = 0xfaf7ef;
  const mintLeaf = 0x4ca65b;

  // Lower vessel: silver coaster + stepped crystal foot + faceted knop stem + hollow crystal coupe bowl + silver spoon
  c.addOctagonalSlabY(0, 1, 9, 9, 6, 6, silverCoaster, 'vessel', 'goblet_coaster');
  c.addOctagonalSlabY(1, 3, 9, 9, 4, 4, crystalShade, 'vessel', 'stepped_goblet_foot');
  c.addBox(8, 3, 8, 10, 9, 10, crystalGlass, 'vessel', 'stepped_goblet_stem');
  c.addOctagonalSlabY(5, 7, 9, 9, 2, 2, silverCoaster, 'vessel', 'stepped_goblet_knop');
  c.addHollowRolledVessel(9, 16, 9, 9, 5, 5, 1, crystalGlass, crystalShade, crystalShade, 'stepped_goblet');
  c.addBox(13, 13, 8, 16, 19, 10, silverCoaster, 'vessel', 'parfait_silver_spoon');

  // Upper food: layered ruby berry compote, translucent azure slime jelly, swirled cream dome & frost berry
  c.addOctagonalSlabY(10, 13, 9, 9, 4, 4, berryRuby, 'food', 'wild_berry_compote');
  c.addOctagonalSlabY(13, 16, 9, 9, 4, 4, slimeAzure, 'food', 'chilled_slime_jelly');
  c.addGlazedRoastMound(9.0, 15, 9.0, 3.4, 3.8, 3.4, slimeAzure, whippedCream, whippedCream, 'whipped_cream_peak');
  c.addBox(8, 19, 8, 10, 21, 10, berryRuby, 'food', 'frost_berry_topper');
  c.addBox(6, 16, 8, 8, 19, 10, mintLeaf, 'food', 'mint_leaf_garnish');

  return c;
}

/**
 * 7. c2_dish_shellbowl_steamed_mimic_crab_roe (dish)
 * Hollow bamboo steamer ring + hollowed mimic chest-carapace bowl with brass lock + porcelain spoon + crab roe custard.
 */
export function buildShellbowlSteamedMimicCrabRoeRecipe() {
  const c = createCulinaryVoxelCollector(24, 15, 22);
  const bambooBase = 0xb89658;
  const bambooDark = 0x8c6d39;
  const mimicShellRed = 0xa8422b;
  const chestWoodTrim = 0x663e22;
  const brassClasp = 0xd9a843;
  const eggCustard = 0xf5e5a2;
  const crabRoeOrange = 0xe86924;
  const roeHighlight = 0xff9442;
  const clawMeatWhite = 0xf7f2e8;
  const chiveGreen = 0x4c9648;

  // Lower vessel: bamboo steamer base + hollow mimic carapace bowl + brass lock clasp + resting tasting spoon
  c.addOctagonalSlabY(0, 2, 12, 10, 8, 7, bambooBase, 'vessel', 'bamboo_steamer_ring');
  c.addHollowRolledVessel(2, 9, 12, 10, 7, 6, 1, mimicShellRed, chestWoodTrim, chestWoodTrim, 'mimic_carapace_bowl');
  c.addBox(11, 5, 16, 13, 8, 18, brassClasp, 'vessel', 'mimic_lock_ornament');
  c.addBox(6, 0, 18, 18, 1, 20, bambooDark, 'vessel', 'spoon_bamboo_rest');
  c.addCutleryUtensil('spoon', 7, 1, 18, 'x', clawMeatWhite, bambooBase, 'porcelain_roe_spoon');

  // Upper food: silky egg custard well + domed crab-roe crown + steamed pincers & chopped chives
  c.addOctagonalSlabY(5, 8, 12, 10, 6, 5, eggCustard, 'food', 'steamed_egg_custard');
  c.addGlazedRoastMound(12.0, 8, 10.0, 3.2, 3.2, 2.8, crabRoeOrange, crabRoeOrange, roeHighlight, 'mimic_crab_roe');
  c.addBox(7, 8, 9, 9, 10, 12, clawMeatWhite, 'food', 'shredded_claw_meat_l');
  c.addBox(15, 8, 9, 17, 10, 12, clawMeatWhite, 'food', 'shredded_claw_meat_r');
  c.addBox(4, 7, 7, 6, 12, 9, mimicShellRed, 'food', 'steamed_pincer_l');
  c.addBox(18, 7, 7, 20, 12, 9, mimicShellRed, 'food', 'steamed_pincer_r');
  c.addBox(11, 11, 9, 13, 13, 11, chiveGreen, 'food', 'chopped_chives');

  return c;
}

/**
 * 8. c2_dish_skillet_seared_myconid_steak (dish, iron_skillet)
 * Beechwood board + hollow rolled-lip cast-iron skillet with long handle + steak knife + seared myconid cap steak.
 */
export function buildSkilletSearedMyconidSteakRecipe() {
  const c = createCulinaryVoxelCollector(28, 13, 22);
  const beechBoard = 0x996d43;
  const beechDark = 0x6e4b2b;
  const castIron = 0x2c3038;
  const ironRim = 0x3f4550;
  const sporeGlowRim = 0x5ccfc2;
  const grillChar = 0x4f2d1a;
  const searedCap = 0x8a5430;
  const glazeTop = 0xb87644;
  const meltingButter = 0xf2d152;
  const cherryTomato = 0xc9382b;

  // Lower vessel: grounded beechwood trivet board + hollow cast-iron skillet + long handle + steak knife
  c.addOctagonalSlabY(0, 1, 11, 10, 9, 8, beechBoard, 'vessel', 'beechwood_trivet_board');
  c.addHollowRolledVessel(1, 6, 11, 10, 7, 7, 1, castIron, ironRim, castIron, 'octagonal_iron_skillet');
  c.addBox(19, 3, 9, 27, 5, 11, castIron, 'vessel', 'skillet_long_handle');
  c.carveBox(25, 3, 9, 26, 5, 10);
  c.addBox(5, 0, 18, 17, 1, 20, beechDark, 'vessel', 'knife_ledge');
  c.addCutleryUtensil('knife', 6, 1, 18, 'x', 0xcad4de, beechDark, 'steak_knife');

  // Upper food: luminous gill ring + thick Maillard seared myconid cap steak + char bars, butter pat & tomatoes
  c.addOctagonalSlabY(3, 5, 11, 10, 6, 6, sporeGlowRim, 'food', 'myconid_luminous_gill');
  c.addGlazedRoastMound(11.0, 4, 10.0, 4.8, 4.6, 4.2, grillChar, searedCap, glazeTop, 'seared_myconid_steak');
  c.addBox(8, 8, 8, 14, 9, 9, grillChar, 'food', 'sear_char_mark_a');
  c.addBox(8, 8, 11, 14, 9, 12, grillChar, 'food', 'sear_char_mark_b');
  c.addBox(10, 8, 9, 13, 10, 11, meltingButter, 'food', 'herb_butter_pat');
  c.addBox(6, 4, 12, 8, 7, 14, cherryTomato, 'food', 'blistered_tomato_a');
  c.addBox(14, 4, 6, 16, 7, 8, cherryTomato, 'food', 'blistered_tomato_b');

  return c;
}

/**
 * 9. c2_dish_slate_frostserpent_sashimi_boat (dish)
 * Hollowed celadon porcelain boat platter with carved prow + chopsticks + crushed ice + marbled frost-serpent sashimi.
 */
export function buildSlateFrostserpentSashimiBoatRecipe() {
  const c = createCulinaryVoxelCollector(28, 14, 18);
  const celadonDark = 0x567a70;
  const celadonGlaze = 0x8db5a8;
  const crushedIce = 0xdcf0fa;
  const sashimiCoral = 0xe8836f;
  const sashimiFat = 0xfaf2eb;
  const wasabiGreen = 0x68bf56;
  const soySauce = 0x3b2215;
  const bambooStick = 0xc49c58;

  // Lower vessel: hollow celadon boat hull + stepped dragon-wave prow & stern + hollow soy dish + chopsticks
  c.addHollowRolledVessel(0, 5, 14, 8, 9, 5, 1, celadonGlaze, celadonDark, celadonDark, 'octagonal_platter_hull');
  c.addBox(2, 2, 6, 6, 8, 10, celadonGlaze, 'vessel', 'boat_stepped_prow');
  c.addBox(1, 7, 7, 3, 11, 9, celadonDark, 'vessel', 'boat_prow_crest');
  c.addBox(22, 2, 6, 26, 7, 10, celadonGlaze, 'vessel', 'boat_stepped_stern');
  c.addBox(19, 3, 7, 23, 6, 10, celadonDark, 'vessel', 'soy_dipping_dish');
  c.addBox(8, 0, 14, 10, 2, 16, celadonDark, 'vessel', 'chopstick_bridge');
  c.addCutleryUtensil('chopsticks', 7, 1, 14, 'x', bambooStick, bambooStick, 'sashimi_chopsticks');

  // Upper food: crushed ice deck + 5 alternating coral/marbled sashimi fillets + wasabi leaf & aged soy
  c.addOctagonalSlabY(2, 5, 13, 8, 7, 4, crushedIce, 'food', 'sashimi_ice_deck');
  c.addBox(7, 5, 6, 9, 9, 10, sashimiCoral, 'food', 'frostserpent_slice_a');
  c.addBox(9, 5, 6, 10, 9, 10, sashimiFat, 'food', 'marbled_fat_a');
  c.addBox(10, 5, 6, 12, 10, 10, sashimiCoral, 'food', 'frostserpent_slice_b');
  c.addBox(12, 5, 6, 13, 10, 10, sashimiFat, 'food', 'marbled_fat_b');
  c.addBox(13, 5, 6, 15, 9, 10, sashimiCoral, 'food', 'frostserpent_slice_c');
  c.addBox(16, 5, 6, 18, 8, 9, wasabiGreen, 'food', 'fresh_wasabi_mound');
  c.addBox(20, 5, 8, 22, 6, 9, soySauce, 'food', 'aged_soy_dip');

  return c;
}

/**
 * 10. c2_dish_ironplate_spicy_salamander_loin (dish)
 * Walnut insulating board + recessed sizzling cast-iron plate + fork & knife + seared ruby-centered salamander loin.
 */
export function buildIronplateSpicySalamanderLoinRecipe() {
  const c = createCulinaryVoxelCollector(26, 13, 20);
  const walnutTray = 0x5c3a22;
  const walnutRim = 0x784d2f;
  const ironPlate = 0x2a2e36;
  const chiliOil = 0xc9491c;
  const onionRing = 0xebdcb8;
  const loinChar = 0x542616;
  const loinCrust = 0x8a3d22;
  const loinRuby = 0xd43f35;
  const driedChili = 0xde2828;
  const greenPeppercorn = 0x5a8f46;

  // Lower vessel: carved walnut board with ear handles + recessed cast-iron sizzling plate + fork
  c.addBox(2, 0, 2, 24, 2, 15, walnutTray, 'vessel', 'walnut_insulating_board');
  c.addBox(0, 1, 6, 2, 3, 11, walnutRim, 'vessel', 'tray_grab_handle_l');
  c.addBox(24, 1, 6, 26, 3, 11, walnutRim, 'vessel', 'tray_grab_handle_r');
  c.addHollowRolledVessel(2, 5, 13, 8, 9, 5, 1, ironPlate, ironPlate, ironPlate, 'sizzling_iron_plate');
  c.addBox(7, 0, 15, 19, 1, 18, walnutTray, 'vessel', 'fork_rest_ledge');
  c.addCutleryUtensil('fork', 8, 1, 15, 'x', 0xcad4de, walnutRim, 'ironplate_steak_fork');

  // Upper food: bubbling chili oil + onion bed + 3 thick sliced salamander loin medallions + chilies
  c.addOctagonalSlabY(3, 5, 13, 8, 8, 4, chiliOil, 'food', 'sizzling_peppercorn_oil');
  c.addBox(6, 5, 6, 20, 6, 11, onionRing, 'food', 'caramelized_onions');
  c.addGlazedRoastMound(8.5, 6, 8.5, 2.2, 3.8, 2.6, loinChar, loinCrust, loinRuby, 'salamander_medallion_a');
  c.addGlazedRoastMound(13.0, 6, 8.5, 2.4, 4.2, 2.6, loinChar, loinCrust, loinRuby, 'salamander_medallion_b');
  c.addGlazedRoastMound(17.5, 6, 8.5, 2.2, 3.8, 2.6, loinChar, loinCrust, loinRuby, 'salamander_medallion_c');

  c.addBox(6, 5, 11, 10, 7, 12, driedChili, 'food', 'roasted_chili_pod_a');
  c.addBox(16, 5, 5, 20, 7, 6, driedChili, 'food', 'roasted_chili_pod_b');
  c.addBox(11, 10, 7, 15, 11, 10, greenPeppercorn, 'food', 'crushed_peppercorns');

  return c;
}

/**
 * 11. c2_dish_feast_morningstar_truffle_pheasant (combo_feast, stone_oven)
 * Gilded hollow-rimmed silver banquet charger + gravy boat & carving fork + honey-glazed whole pheasant with leg bones.
 */
export function buildFeastMorningstarTrufflePheasantRecipe() {
  const c = createCulinaryVoxelCollector(30, 16, 22);
  const silverDark = 0x939fab;
  const silverBright = 0xd2dce6;
  const goldRim = 0xd6a848;
  const pheasantSear = 0x7d3c18;
  const honeyPheasant = 0xb86628;
  const crispGlaze = 0xe3963b;
  const boneIvory = 0xf5efe0;
  const blackTruffle = 0x2e2623;
  const roastChestnut = 0x7d4c29;
  const herbGarnish = 0x4e8c4a;

  // Lower vessel: footed silver charger with gilded rolled lip + hollowed gravy boat + silver carving fork
  c.addHollowRolledVessel(0, 3, 15, 10, 10, 6, 1, silverBright, goldRim, silverDark, 'octagonal_platter');
  c.addBox(21, 2, 12, 24, 6, 15, silverBright, 'vessel', 'silver_gravy_boat');
  c.carveBox(22, 4, 13, 23, 6, 14);
  c.addBox(8, 0, 17, 20, 1, 20, silverDark, 'vessel', 'banquet_fork_mat');
  c.addCutleryUtensil('fork', 9, 1, 17, 'x', silverBright, goldRim, 'royal_carving_fork');

  // Upper food: whole Maillard-glazed roast pheasant + drumsticks with exposed bones + truffles & chestnuts
  c.addGlazedRoastMound(13.5, 2, 10.0, 5.2, 7.6, 3.8, pheasantSear, honeyPheasant, crispGlaze, 'pheasant_roast_breast');
  c.addBox(16, 4, 6, 20, 8, 8, crispGlaze, 'food', 'roast_drumstick_l');
  c.addBox(16, 4, 12, 20, 8, 14, crispGlaze, 'food', 'roast_drumstick_r');
  c.addExposedBone(20, 6, 7, 23, 7, 8, boneIvory, boneIvory, 'pheasant_leg_bone_l');
  c.addExposedBone(20, 6, 12, 23, 7, 13, boneIvory, boneIvory, 'pheasant_leg_bone_r');

  c.addBox(7, 2, 7, 9, 5, 9, blackTruffle, 'food', 'black_truffle_slice_a');
  c.addBox(12, 9, 9, 15, 11, 11, blackTruffle, 'food', 'truffle_crown_shavings');
  c.addBox(9, 2, 13, 12, 5, 15, roastChestnut, 'food', 'golden_chestnut_a');
  c.addBox(7, 2, 10, 9, 5, 12, herbGarnish, 'food', 'thyme_bouquet');

  return c;
}

/**
 * 12. c2_dish_feast_steppe_roast_lamb_kumis_tray (combo_feast)
 * Hammered steppe brass banquet tray + carving knife + seared lamb rack with 4 exposed curved rib bones + kumis flask & cup.
 */
export function buildFeastSteppeRoastLambKumisTrayRecipe() {
  const c = createCulinaryVoxelCollector(30, 17, 22);
  const brassTrayDark = 0x946b28;
  const brassTray = 0xc99842;
  const lambSear = 0x5e2614;
  const lambChar = 0x944223;
  const lambGlaze = 0xc96832;
  const ribBone = 0xf5eedc;
  const leatherFlask = 0x6e472b;
  const kumisWhite = 0xf7f4eb;
  const silverCup = 0xc8d2dc;
  const wildLeekDip = 0x568f44;

  // Lower vessel: hollow-rimmed hammered steppe brass tray + loop handles + nomad carving knife + leather flask & hollow silver cup
  c.addHollowRolledVessel(0, 3, 15, 10, 10, 6, 1, brassTray, brassTrayDark, brassTrayDark, 'octagonal_platter');
  c.addBox(2, 1, 8, 5, 4, 12, brassTrayDark, 'vessel', 'brass_tray_handle_l');
  c.addBox(25, 1, 8, 28, 4, 12, brassTrayDark, 'vessel', 'brass_tray_handle_r');
  c.addBox(19, 2, 5, 24, 10, 10, leatherFlask, 'vessel', 'leather_kumis_flask');
  c.addBox(21, 10, 7, 23, 13, 9, brassTray, 'vessel', 'kumis_flask_spout');
  c.addBox(19, 2, 11, 23, 7, 15, silverCup, 'vessel', 'nomad_silver_cup');
  c.carveBox(20, 5, 12, 22, 7, 14);
  c.addBox(8, 0, 17, 20, 1, 19, brassTrayDark, 'vessel', 'knife_pad');
  c.addCutleryUtensil('knife', 9, 1, 17, 'x', silverCup, leatherFlask, 'steppe_bone_knife');

  // Upper food: 3-band cumin-glazed roast lamb rack + 3 exposed ivory rib bones + fermented kumis & leek dip
  c.addGlazedRoastMound(12.0, 2, 9.5, 5.0, 6.8, 3.6, lambSear, lambChar, lambGlaze, 'roast_lamb_loin_rack');
  c.addExposedBone(9, 8, 8, 9, 13, 10, ribBone, ribBone, 'lamb_rib_bone_1');
  c.addExposedBone(12, 8, 8, 12, 14, 10, ribBone, ribBone, 'lamb_rib_bone_2');
  c.addExposedBone(15, 8, 8, 15, 13, 10, ribBone, ribBone, 'lamb_rib_bone_3');

  c.addBox(20, 5, 12, 22, 6, 14, kumisWhite, 'food', 'fermented_kumis_milk');
  c.addBox(6, 2, 12, 10, 5, 14, wildLeekDip, 'food', 'wild_leek_herb_dip');

  return c;
}

/**
 * 13. c2_dish_feast_greyharbor_seafood_paella_pan (combo_feast)
 * Braided rope mat + wide hollow black-iron paella pan with red loop handles + tasting spoon + saffron rice, prawns & mussels.
 */
export function buildFeastGreyharborSeafoodPaellaPanRecipe() {
  const c = createCulinaryVoxelCollector(30, 14, 24);
  const corkMat = 0x8f6b43;
  const paellaIron = 0x2b2f38;
  const ironRim = 0x3e4450;
  const handleRed = 0xa33229;
  const socarratEdge = 0xb86d1e;
  const saffronRice = 0xeba834;
  const riceHighlight = 0xf7c552;
  const tigerPrawn = 0xe35836;
  const krakenRing = 0xf5ece8;
  const musselShell = 0x293647;
  const lemonWedge = 0xf2dc4e;
  const greenPeas = 0x5aa34e;

  // Lower vessel: cork mat + wide hollow rolled-lip paella pan + twin red loop handles + wooden tasting spoon
  c.addOctagonalSlabY(0, 1, 15, 11, 10, 8, corkMat, 'vessel', 'braided_rope_mat');
  c.addHollowRolledVessel(1, 6, 15, 11, 11, 9, 1, paellaIron, ironRim, paellaIron, 'octagonal_platter_pan');
  c.addBox(1, 4, 9, 4, 7, 13, handleRed, 'vessel', 'paella_loop_handle_l');
  c.addBox(26, 4, 9, 29, 7, 13, handleRed, 'vessel', 'paella_loop_handle_r');
  c.addBox(9, 0, 20, 21, 1, 22, corkMat, 'vessel', 'spoon_mat_tab');
  c.addCutleryUtensil('spoon', 10, 1, 20, 'x', corkMat, handleRed, 'paella_wooden_spoon');

  // Upper food: crispy socarrat edge + saffron rice mound + prawns, kraken rings, standing mussels & lemon crown
  c.addOctagonalSlabY(3, 6, 15, 11, 10, 8, socarratEdge, 'food', 'crispy_socarrat_crust');
  c.addGlazedRoastMound(15.0, 4, 11.0, 8.2, 3.6, 6.2, socarratEdge, saffronRice, riceHighlight, 'saffron_rice_bed');

  c.addBox(8, 7, 7, 13, 9, 9, tigerPrawn, 'food', 'grilled_tiger_prawn_a');
  c.addBox(17, 7, 7, 22, 9, 9, tigerPrawn, 'food', 'grilled_tiger_prawn_b');
  c.addBox(12, 7, 14, 18, 9, 16, tigerPrawn, 'food', 'grilled_tiger_prawn_c');
  c.addBox(9, 7, 12, 12, 9, 15, krakenRing, 'food', 'kraken_tentacle_a');
  c.addBox(18, 7, 12, 21, 9, 15, krakenRing, 'food', 'kraken_tentacle_b');
  c.addBox(7, 6, 10, 9, 11, 12, musselShell, 'food', 'steamed_mussel_l');
  c.addBox(21, 6, 10, 23, 11, 12, musselShell, 'food', 'steamed_mussel_r');
  c.addBox(14, 8, 10, 16, 11, 12, lemonWedge, 'food', 'lemon_crown_wedge');
  c.addBox(12, 7, 9, 18, 8, 11, greenPeas, 'food', 'sweet_garden_peas');

  return c;
}

/**
 * 14. c2_dish_casserole_mistfen_lotus_duck_soup (dish)
 * Woven bamboo mat + hollow rolled-lip purple-clay Yixing casserole + ceramic soup spoon + braised duck leg & lotus root.
 */
export function buildCasseroleMistfenLotusDuckSoupRecipe() {
  const c = createCulinaryVoxelCollector(26, 16, 22);
  const bambooMat = 0xa88952;
  const purpleClayDark = 0x572f28;
  const purpleClay = 0x7a443a;
  const herbalBroth = 0xc98838;
  const duckSear = 0x69381e;
  const braisedDuck = 0x995830;
  const duckGlaze = 0xc97b3e;
  const boneTip = 0xf2ebd9;
  const lotusRoot = 0xf0e4cf;
  const gojiBerry = 0xd4302a;
  const herbLeaf = 0x4c8f4c;

  // Lower vessel: bamboo mat + hollow purple-clay casserole with rolled lip & lug handles + ceramic ladle
  c.addBox(5, 0, 4, 21, 1, 20, bambooMat, 'vessel', 'bamboo_casserole_mat');
  c.addHollowRolledVessel(1, 10, 13, 10, 7, 6, 1, purpleClay, purpleClayDark, purpleClayDark, 'octagonal_stockpot_clay');
  c.addBox(4, 6, 8, 7, 9, 12, purpleClayDark, 'vessel', 'clay_lug_handle_l');
  c.addBox(20, 6, 8, 23, 9, 12, purpleClayDark, 'vessel', 'clay_lug_handle_r');
  c.addBox(7, 0, 18, 19, 1, 20, bambooMat, 'vessel', 'ladle_mat_ledge');
  c.addCutleryUtensil('spoon', 8, 1, 18, 'x', lotusRoot, purpleClay, 'ceramic_soup_ladle');

  // Upper food: golden herbal duck broth + glazed braised duck leg with exposed bone tip + lotus wheels & goji
  c.addOctagonalSlabY(5, 9, 13, 10, 6, 5, herbalBroth, 'food', 'medicinal_duck_broth');
  c.addGlazedRoastMound(11.0, 8, 10.0, 3.2, 4.2, 2.8, duckSear, braisedDuck, duckGlaze, 'braised_old_duck_leg');
  c.addExposedBone(7, 10, 9, 9, 12, 11, boneTip, boneTip, 'duck_drumstick_bone');
  c.addBox(14, 9, 7, 17, 11, 10, lotusRoot, 'food', 'lotus_root_wheel_a');
  c.addBox(14, 9, 11, 17, 11, 14, lotusRoot, 'food', 'lotus_root_wheel_b');
  c.addBox(9, 9, 12, 11, 11, 14, gojiBerry, 'food', 'mistfen_goji_berries');
  c.addBox(12, 11, 9, 14, 13, 11, herbLeaf, 'food', 'hundred_herb_leaf');

  return c;
}

/**
 * 15. c2_dish_tankard_copperanvil_peat_malt_ale (dish)
 * Slate coaster + hollow copper-hooped oak tankard with D-handle + dark peat stout, billowing foam dome & pretzel biscuit.
 */
export function buildTankardCopperanvilPeatMaltAleRecipe() {
  const c = createCulinaryVoxelCollector(22, 22, 20);
  const slateCoaster = 0x454c54;
  const charredOak = 0x5c3c24;
  const oakDark = 0x3f2817;
  const copperHoop = 0xc47a3d;
  const darkPeatAle = 0x381e12;
  const foamShade = 0xe3dac6;
  const aleFoam = 0xfaf5e8;
  const pretzelDark = 0x7d471e;
  const pretzelBread = 0xb36d32;

  // Lower vessel: slate coaster + hollow copper-hooped oak tankard + open D-handle
  c.addOctagonalSlabY(0, 1, 10, 10, 8, 7, slateCoaster, 'vessel', 'slate_tavern_coaster');
  c.addHollowRolledVessel(1, 16, 9, 10, 5, 5, 1, charredOak, copperHoop, oakDark, 'octagonal_tankard');
  c.addOctagonalSlabY(3, 5, 9, 10, 6, 6, copperHoop, 'vessel', 'tankard_lower_copper_hoop');
  c.addBox(14, 12, 9, 18, 14, 11, copperHoop, 'vessel', 'tankard_handle_top');
  c.addBox(14, 4, 9, 18, 6, 11, copperHoop, 'vessel', 'tankard_handle_bottom');
  c.addBox(17, 5, 9, 19, 13, 11, charredOak, 'vessel', 'tankard_handle_grip');

  // Upper beverage & snack: dark peat malt stout + billowing 3D foam crown + spilling drip & glazed barley pretzel
  c.addOctagonalSlabY(12, 16, 9, 10, 4, 4, darkPeatAle, 'food', 'peat_smoked_malt_ale');
  c.addGlazedRoastMound(9.0, 15, 10.0, 4.8, 5.0, 4.8, foamShade, aleFoam, aleFoam, 'creamy_ale_foam_head');
  c.addBox(5, 12, 14, 7, 17, 16, aleFoam, 'food', 'spilling_foam_drip');
  c.addGlazedRoastMound(14.5, 1, 14.0, 2.4, 2.8, 2.2, pretzelDark, pretzelBread, copperHoop, 'salted_barley_biscuit');

  return c;
}

/**
 * 16. c2_dish_flagon_emeraldbough_elderflower_mead (dish)
 * Carved heartwood leaf tray + hollow-throated celadon-jade ewer flagon + hollow tasting goblet + silver spoon & mead.
 */
export function buildFlagonEmeraldboughElderflowerMeadRecipe() {
  const c = createCulinaryVoxelCollector(26, 22, 20);
  const heartwoodTray = 0x63482f;
  const heartwoodRim = 0x4a3420;
  const jadeDark = 0x5f8778;
  const celadonJade = 0x99c4b2;
  const silverFiligree = 0xcddbd4;
  const goldMead = 0xf0c954;
  const meadGlow = 0xffe07d;
  const elderBlossom = 0xfaf7eb;

  // Lower vessel: hollow-rimmed heartwood tray + celadon-jade ewer with arched silver handle + hollow jade goblet + spoon
  c.addOctagonalSlabY(0, 2, 13, 10, 9, 6, heartwoodTray, 'vessel', 'heartwood_leaf_tray');
  c.addOctagonalSlabY(2, 4, 9, 10, 4, 4, jadeDark, 'vessel', 'octagonal_flagon_foot');
  c.addOctagonalSlabY(4, 12, 9, 10, 5, 5, celadonJade, 'vessel', 'octagonal_flagon');
  c.addOctagonalSlabY(7, 9, 9, 10, 5, 5, silverFiligree, 'vessel', 'elven_silver_band');
  c.addBox(7, 12, 8, 11, 18, 12, celadonJade, 'vessel', 'flagon_slender_neck');
  c.addBox(6, 18, 7, 12, 20, 13, jadeDark, 'vessel', 'flagon_pouring_collar');
  c.carveBox(8, 17, 9, 10, 20, 11);
  c.addBox(11, 15, 9, 14, 20, 11, celadonJade, 'vessel', 'flagon_stepped_spout');
  c.addBox(3, 8, 9, 7, 17, 11, silverFiligree, 'vessel', 'flagon_arched_handle');
  c.carveBox(5, 10, 9, 7, 15, 11);

  // Companion hollow faceted tasting goblet on right
  c.addBox(17, 2, 9, 19, 6, 11, jadeDark, 'vessel', 'stepped_goblet_base');
  c.addBox(16, 6, 8, 20, 11, 12, celadonJade, 'vessel', 'stepped_goblet');
  c.carveBox(17, 8, 9, 19, 11, 11);

  // Upper beverage & floral garnish: luminous golden elderflower mead in flagon & goblet + white blossom sprig
  c.addBox(8, 17, 9, 10, 19, 11, goldMead, 'food', 'elderflower_mead_throat');
  c.addBox(17, 8, 9, 19, 10, 11, meadGlow, 'food', 'poured_elderflower_mead');
  c.addBox(14, 2, 12, 18, 5, 15, elderBlossom, 'food', 'elderflower_blossom_sprig');
  c.addBox(15, 4, 13, 17, 6, 14, goldMead, 'food', 'elderflower_pollen_heart');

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
