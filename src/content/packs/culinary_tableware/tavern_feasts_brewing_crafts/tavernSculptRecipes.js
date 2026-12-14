/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/tavernSculptRecipes.js
 * 32 bespoke multi-layered 3D micro-voxel sculpt recipes for Wave 7 Round C7 Agent 8
 * (`pack_c7_tavern_feasts_brewing_crafts`, domain: 'culinary_tableware').
 *
 * Groups:
 * - Group 1 (10): Regional Tavern Signature Dishes (红酒炖牛腩 .. 铁板炙鹿排)
 * - Group 2 (8):  Four-Season Cask & Brewed Beverages (春酿接骨木酒 .. 果香白兰地壶)
 * - Group 3 (7):  Artisan Bakery & Pastries (核桃黑麦包 .. 桂花米糕盘)
 * - Group 4 (7):  Aged Cheese, Charcuterie & Tea/Tableware Sets (蜡封陈年酪轮 .. 胡桃木餐台组)
 *
 * Every recipe guarantees:
 * - Grounded base on slice iy === 0 (bounds.min.y === 0) with 0 floating voxels.
 * - Distinct vessel/cask layer + main culinary/brew anatomy + sauce/herb/garnish layer.
 * - >= 10 distinct exposed RGB colors per asset in a single shared vertex-color buffer.
 * - <= 48 box primitives and <= 2400 greedy-merged vertices.
 */

import { TAVERN_PALETTE as P, createTavernVoxelCollector } from './tavernVoxelMesher.js';

// ============================================================================
// Group 1: 地域特色酒馆名菜 (10 items)
// ============================================================================

function sculptRedWineBraisedBrisket() {
  const c = createTavernVoxelCollector(20, 15, 20);
  // Walnut table trivet (y: 0..1)
  c.addOctSlab(0, 1, 10, 10, 8, 7, P.walnutDeep, 'vessel', 'walnut_trivet', 'wood_grain', P.walnutWarm);
  c.addBox(3, 1, 4, 17, 2, 16, P.clayDark, 'vessel', 'casserole_foot');
  // Enameled terracotta oval casserole body (y: 2..7)
  c.addOctSlab(2, 6, 10, 10, 8, 7, P.clayTerracotta, 'vessel', 'casserole_wall');
  c.addOctSlab(6, 7, 10, 10, 8, 7, P.clayDark, 'vessel', 'casserole_lip');
  // Forged iron side handles & brass rivets
  c.addBox(1, 5, 8, 2, 7, 12, P.ironDark, 'vessel', 'handle_left');
  c.addBox(18, 5, 8, 19, 7, 12, P.ironDark, 'vessel', 'handle_right');
  c.dabList([
    [2, 6, 8, P.brassGold], [2, 6, 11, P.brassGold],
    [17, 6, 8, P.brassGold], [17, 6, 11, P.brassGold],
  ], 'brass_rivets');
  // Deep burgundy wine braise bath (y: 6..7)
  c.addOctSlab(6, 7, 10, 10, 7, 6, P.burgundyWine, 'food', 'red_wine_jus', 'broth_swirl', P.mulledClaret);
  // Thick marbled beef brisket chunks (y: 7..10)
  c.addBox(5, 7, 6, 10, 10, 10, P.braiseMahogany, 'food', 'brisket_chunk_a', 'meat_marble', P.fatMarble);
  c.addBox(10, 7, 9, 15, 10, 14, P.braiseMahogany, 'food', 'brisket_chunk_b', 'meat_marble', P.roastAmber);
  c.addBox(6, 7, 10, 10, 9, 14, P.roastAmber, 'food', 'brisket_chunk_c');
  c.addBox(10, 7, 6, 14, 9, 9, P.charBark, 'food', 'brisket_sear_cap');
  // Root vegetables, pearl onions & thyme sprigs
  c.addBox(14, 7, 7, 16, 9, 9, P.orangePeel, 'food', 'braised_carrot');
  c.addBox(4, 7, 9, 6, 9, 11, P.custardGold, 'food', 'braised_potato');
  c.dabList([
    [8, 10, 8, P.fatMarble], [12, 10, 11, P.burgundyWine],
    [7, 9, 12, P.garlicClove], [13, 9, 7, P.garlicClove],
    [9, 10, 9, P.herbBright], [10, 10, 10, P.herbDeep], [11, 10, 11, P.herbBright],
    [5, 7, 7, P.orangePeel], [14, 7, 12, P.herbDeep],
  ], 'thyme_and_pearl_onion');
  return c;
}

function sculptCrispyRoastSucklingPig() {
  const c = createTavernVoxelCollector(24, 15, 18);
  // Carved oak trencher board with feet (y: 0..3)
  c.addBox(3, 0, 3, 7, 1, 15, P.walnutDeep, 'vessel', 'board_foot_w');
  c.addBox(17, 0, 3, 21, 1, 15, P.walnutDeep, 'vessel', 'board_foot_e');
  c.addBox(2, 1, 2, 22, 3, 16, P.oakAmber, 'vessel', 'oak_trencher', 'wood_grain', P.walnutWarm);
  c.addBox(1, 2, 7, 2, 3, 11, P.brassGold, 'vessel', 'handle_stud_w');
  c.addBox(22, 2, 7, 23, 3, 11, P.brassGold, 'vessel', 'handle_stud_e');
  // Fresh herb & pine needle platter bed (y: 3..4)
  c.addBox(4, 3, 4, 20, 4, 14, P.herbDeep, 'food', 'herb_bed');
  // Roast suckling pig body, haunches & crackling spine (y: 4..10)
  c.addBox(6, 4, 5, 18, 9, 13, P.roastAmber, 'food', 'pig_torso');
  c.addBox(7, 9, 6, 16, 10, 12, P.crispGold, 'food', 'crackling_spine', 'sear_stripes', P.roastAmber);
  // Carved window showing rosy meat & white rib tips
  c.addBox(10, 6, 5, 14, 9, 7, P.meatRosy, 'food', 'carved_saddle', 'meat_marble', P.fatMarble);
  c.addBox(11, 5, 5, 13, 6, 6, P.boneWhite, 'food', 'exposed_ribs');
  // Sculpted head, snout, ears (-X side) & crisp tail (+X side)
  c.addBox(4, 4, 6, 6, 8, 12, P.roastAmber, 'food', 'pig_head');
  c.addBox(3, 4, 8, 4, 6, 10, P.crispGold, 'food', 'pig_snout');
  c.addBox(5, 8, 6, 6, 10, 7, P.charBark, 'food', 'ear_left');
  c.addBox(5, 8, 11, 6, 10, 12, P.charBark, 'food', 'ear_right');
  c.addBox(18, 6, 8, 19, 8, 10, P.charBark, 'food', 'crisp_tail');
  // Red orchard apple at mouth & lemon garnishes
  c.addBox(3, 4, 7, 4, 6, 8, P.appleRed, 'food', 'mouth_apple');
  c.dabList([
    [5, 4, 4, P.lemonBright], [9, 4, 13, P.lemonBright], [16, 4, 4, P.lemonBright],
    [19, 4, 13, P.appleRed], [7, 4, 13, P.herbBright], [15, 4, 13, P.herbBright],
    [8, 10, 9, P.charBark], [14, 10, 9, P.charBark],
  ], 'platter_fruits_herbs');
  return c;
}

function sculptCreamBraisedClams() {
  const c = createTavernVoxelCollector(20, 14, 20);
  // Dark slate heat pad (y: 0..1)
  c.addOctSlab(0, 1, 10, 10, 8, 8, P.stoneSlate, 'vessel', 'slate_pad');
  // Hammered red-copper double-ear pan (y: 1..6)
  c.addOctSlab(1, 2, 10, 10, 7, 7, P.ironRim, 'vessel', 'copper_pan_bottom');
  c.addOctSlab(2, 6, 10, 10, 8, 8, P.copperRed, 'vessel', 'copper_pan_wall');
  c.addBox(1, 4, 8, 2, 6, 12, P.brassGold, 'vessel', 'brass_ear_w');
  c.addBox(18, 4, 8, 19, 6, 12, P.brassGold, 'vessel', 'brass_ear_e');
  // Garlic white-wine cream reduction (y: 5..6)
  c.addOctSlab(5, 6, 10, 10, 7, 7, P.creamSauce, 'food', 'velvet_cream', 'broth_swirl', P.butterPat);
  // Open hinged sea clam shells & plump clam meat (y: 6..10)
  c.addBox(5, 6, 5, 8, 9, 7, P.clamShell, 'food', 'clam_shell_1');
  c.addBox(11, 6, 5, 14, 9, 7, P.porcelainShadow, 'food', 'clam_shell_2');
  c.addBox(4, 6, 10, 7, 9, 12, P.porcelainShadow, 'food', 'clam_shell_3');
  c.addBox(9, 6, 9, 12, 10, 11, P.clamShell, 'food', 'clam_shell_4');
  c.addBox(12, 6, 12, 15, 9, 14, P.clamShell, 'food', 'clam_shell_5');
  c.addBox(7, 6, 13, 10, 9, 15, P.porcelainShadow, 'food', 'clam_shell_6');
  // Toasted baguette slice resting on pan edge
  c.addBox(14, 6, 8, 17, 8, 11, P.croissantGold, 'food', 'toast_crust');
  c.addBox(14, 8, 8, 16, 9, 10, P.crumbCream, 'food', 'toast_crumb');
  c.dabList([
    [6, 7, 7, P.shrimpCoral], [12, 7, 7, P.shrimpCoral], [5, 7, 12, P.roastAmber],
    [10, 7, 11, P.shrimpCoral], [13, 7, 11, P.roastAmber], [8, 7, 12, P.shrimpCoral],
    [8, 6, 8, P.herbBright], [11, 6, 8, P.herbDeep], [9, 6, 12, P.herbBright],
    [7, 6, 9, P.garlicClove], [12, 6, 10, P.lemonBright], [16, 6, 6, P.copperBright],
  ], 'clam_meat_and_parsley');
  return c;
}

function sculptChargrilledLambLegChop() {
  const c = createTavernVoxelCollector(22, 14, 18);
  // Walnut under-board & oval cast-iron sizzle platter (y: 0..4)
  c.addOctSlab(0, 2, 11, 9, 9, 7, P.walnutDeep, 'vessel', 'walnut_underliner', 'wood_grain', P.walnutWarm);
  c.addOctSlab(2, 4, 11, 9, 8, 6, P.ironDark, 'vessel', 'cast_iron_platter');
  c.addBox(2, 2, 7, 3, 4, 11, P.ironRim, 'vessel', 'platter_tab_w');
  c.addBox(19, 2, 7, 20, 4, 11, P.ironRim, 'vessel', 'platter_tab_e');
  // Protruding frenched lamb shank bone (-X)
  c.addBox(3, 4, 8, 8, 6, 10, P.boneWhite, 'food', 'frenched_shank_bone');
  // Thick chargrilled lamb leg steak with sear marks & rosy center (y: 4..9)
  c.addBox(7, 4, 5, 16, 8, 13, P.braiseMahogany, 'food', 'lamb_chop_outer', 'sear_stripes', P.charBark);
  c.addBox(8, 8, 6, 15, 9, 12, P.charBark, 'food', 'lamb_grill_crust', 'sear_stripes', P.roastAmber);
  c.addBox(9, 5, 5, 14, 8, 7, P.meatRosy, 'food', 'lamb_rosy_cut', 'meat_marble', P.fatMarble);
  // Compound herb butter pat, roasted garlic bulb & rosemary sprig
  c.addBox(11, 9, 8, 13, 10, 10, P.butterPat, 'food', 'herb_butter_coin');
  c.addBox(16, 4, 6, 18, 7, 8, P.garlicClove, 'food', 'roasted_garlic_bulb');
  c.addBox(15, 4, 10, 18, 6, 12, P.appleRed, 'food', 'blistered_tomato');
  c.dabList([
    [12, 10, 9, P.herbBright], [10, 9, 10, P.herbDeep], [11, 9, 11, P.herbBright],
    [13, 9, 7, P.chiliFlake], [17, 7, 7, P.roastAmber], [6, 4, 11, P.lemonBright],
  ], 'rosemary_and_cracked_pepper');
  return c;
}

function sculptHerbSearedFishFillet() {
  const c = createTavernVoxelCollector(22, 13, 18);
  // Celadon-rimmed white porcelain oval fish platter (y: 0..4)
  c.addOctSlab(0, 1, 11, 9, 8, 6, P.porcelainShadow, 'vessel', 'platter_foot');
  c.addOctSlab(1, 3, 11, 9, 10, 7, P.celadonSoft, 'vessel', 'celadon_rim');
  c.addOctSlab(2, 4, 11, 9, 8, 5, P.porcelainPure, 'vessel', 'porcelain_well');
  // Lemon-butter veloute mirror sauce (y: 4..5)
  c.addBox(5, 4, 5, 17, 5, 13, P.creamSauce, 'food', 'veloute_pool', 'broth_swirl', P.butterPat);
  // Two overlapping crispy-skinned whitefish fillets (y: 5..9)
  c.addBox(5, 5, 6, 13, 7, 10, P.fishSnow, 'food', 'fillet_lower_flesh');
  c.addBox(5, 7, 6, 13, 8, 10, P.crispGold, 'food', 'fillet_lower_skin', 'sear_stripes', P.roastAmber);
  c.addBox(9, 5, 8, 17, 8, 12, P.fishSnow, 'food', 'fillet_upper_flesh');
  c.addBox(9, 8, 8, 17, 9, 12, P.crispGold, 'food', 'fillet_upper_skin', 'sear_stripes', P.roastAmber);
  // Lemon wheels, dill fronds & capers
  c.addBox(15, 5, 5, 17, 6, 7, P.lemonBright, 'food', 'lemon_slice_a');
  c.addBox(5, 5, 11, 7, 6, 13, P.lemonBright, 'food', 'lemon_slice_b');
  c.dabList([
    [11, 9, 9, P.herbBright], [12, 9, 10, P.herbDeep], [13, 9, 10, P.herbBright],
    [7, 8, 8, P.herbBright], [8, 8, 7, P.herbDeep],
    [14, 5, 7, P.oliveGreen], [8, 5, 11, P.oliveGreen], [10, 9, 11, P.chiliFlake],
    [3, 3, 9, P.jadeGreen], [18, 3, 9, P.jadeGreen],
  ], 'dill_and_capers');
  return c;
}

function sculptClaypotBraisedWildHare() {
  const c = createTavernVoxelCollector(20, 16, 20);
  // Braided straw trivet mat (y: 0..2)
  c.addOctSlab(0, 2, 10, 10, 8, 8, P.wickerTan, 'vessel', 'straw_coaster', 'wood_grain', P.wickerLight);
  // Glazed dark earthenware claypot with soot base & lug handles (y: 2..8)
  c.addOctSlab(2, 4, 10, 10, 6, 6, P.charBark, 'vessel', 'soot_clay_base');
  c.addOctSlab(4, 7, 10, 10, 7, 7, P.clayDark, 'vessel', 'claypot_belly');
  c.addOctSlab(7, 8, 10, 10, 7, 7, P.clayTerracotta, 'vessel', 'claypot_rim');
  c.addBox(2, 6, 8, 3, 8, 12, P.ironDark, 'vessel', 'clay_lug_w');
  c.addBox(17, 6, 8, 18, 8, 12, P.ironDark, 'vessel', 'clay_lug_e');
  // Propped terracotta lid leaning at back (-Z, y: 8..13)
  c.addBox(6, 8, 3, 14, 12, 5, P.clayTerracotta, 'vessel', 'tilted_clay_lid');
  c.addBox(9, 12, 3, 11, 13, 5, P.porcelainPure, 'vessel', 'lid_knob');
  // Rich spiced amber-brown gravy (y: 7..8)
  c.addOctSlab(7, 8, 10, 10, 6, 6, P.braiseMahogany, 'food', 'spiced_gravy', 'broth_swirl', P.yellowWineAmber);
  // Braised wild hare legs, forest mushrooms & chestnuts (y: 8..11)
  c.addBox(5, 8, 7, 10, 11, 11, P.roastAmber, 'food', 'hare_haunch_a');
  c.addBox(10, 8, 9, 15, 11, 13, P.sausageRust, 'food', 'hare_saddle_b');
  c.addBox(4, 9, 8, 6, 10, 9, P.boneWhite, 'food', 'hare_leg_bone');
  c.addBox(6, 8, 11, 9, 10, 14, P.mushroomBrown, 'food', 'forest_mushrooms');
  c.addBox(11, 8, 6, 14, 10, 9, P.walnutKernel, 'food', 'sweet_chestnuts');
  c.dabList([
    [9, 11, 9, P.chiliFlake], [12, 11, 11, P.chiliFlake],
    [8, 11, 10, P.herbBright], [10, 11, 10, P.herbDeep], [13, 10, 8, P.garlicClove],
  ], 'chili_and_scallion');
  return c;
}

function sculptPepperedFriedRiverShrimp() {
  const c = createTavernVoxelCollector(20, 14, 20);
  // Split-bamboo woven basket (y: 0..5)
  c.addOctSlab(0, 2, 10, 10, 7, 7, P.oakAmber, 'vessel', 'bamboo_foot');
  c.addOctSlab(2, 5, 10, 10, 8, 8, P.wickerTan, 'vessel', 'bamboo_wall', 'stave_band', P.wickerLight);
  // Crisp oil-absorbing parchment sheet (y: 3..6)
  c.addBox(4, 3, 4, 16, 5, 16, P.linenCream, 'vessel', 'parchment_sheet');
  c.addBox(3, 5, 4, 5, 7, 7, P.porcelainPure, 'vessel', 'parchment_corner');
  // Mounded crispy fried river shrimp stack (y: 5..11)
  c.addBox(5, 5, 5, 15, 7, 15, P.shrimpCoral, 'food', 'shrimp_base_heap', 'sear_stripes', P.crispGold);
  c.addBox(6, 7, 6, 14, 9, 14, P.shrimpCrimson, 'food', 'shrimp_mid_heap', 'meat_marble', P.shrimpCoral);
  c.addBox(7, 9, 8, 13, 11, 12, P.shrimpCoral, 'food', 'shrimp_crown', 'sear_stripes', P.crispGold);
  // Lemon wedge & tossed salt-pepper-chili-garlic crisps
  c.addBox(13, 5, 13, 16, 7, 15, P.lemonBright, 'food', 'lemon_wedge');
  c.dabList([
    [8, 11, 9, P.chiliFlake], [11, 11, 10, P.herbBright], [9, 11, 11, P.garlicClove],
    [6, 9, 9, P.chiliFlake], [13, 9, 10, P.herbBright], [10, 9, 6, P.garlicClove],
    [7, 7, 14, P.herbDeep], [14, 7, 7, P.chiliFlake], [10, 11, 8, P.sesameToast],
  ], 'pepper_salt_garlic_toss');
  return c;
}

function sculptSauerkrautSmokedSausagePot() {
  const c = createTavernVoxelCollector(20, 15, 20);
  // Iron-studded oak trivet (y: 0..2)
  c.addOctSlab(0, 2, 10, 10, 7, 7, P.oakAmber, 'vessel', 'oak_pot_stand', 'wood_grain', P.walnutDeep);
  // Heavy black cast-iron stew pot (y: 2..8)
  c.addOctSlab(2, 7, 10, 10, 8, 8, P.ironDark, 'vessel', 'stew_pot_wall');
  c.addOctSlab(7, 8, 10, 10, 8, 8, P.ironRim, 'vessel', 'stew_pot_rim');
  c.addBox(1, 5, 8, 2, 7, 12, P.steelGrey, 'vessel', 'pot_handle_w');
  c.addBox(18, 5, 8, 19, 7, 12, P.steelGrey, 'vessel', 'pot_handle_e');
  // Tangy golden fermented sauerkraut bed (y: 7..9)
  c.addOctSlab(7, 9, 10, 10, 7, 7, P.sauerkrautGold, 'food', 'sauerkraut_bed', 'broth_swirl', P.crumbCream);
  // Plump smoked pork sausages, sliced medallions & boiled potatoes (y: 9..12)
  c.addBox(5, 9, 6, 15, 11, 9, P.sausageRust, 'food', 'smoked_link_north', 'sear_stripes', P.charBark);
  c.addBox(6, 9, 11, 14, 11, 14, P.hamCrimson, 'food', 'smoked_link_south', 'meat_marble', P.fatMarble);
  c.addBox(8, 11, 7, 12, 12, 9, P.sausageRust, 'food', 'link_arch_crest');
  c.addBox(5, 9, 9, 8, 11, 11, P.custardGold, 'food', 'boiled_potato_w');
  c.addBox(12, 9, 9, 15, 11, 11, P.butterPat, 'food', 'mustard_dollop');
  c.dabList([
    [9, 11, 12, P.fatMarble], [11, 11, 12, P.charBark],
    [10, 9, 10, P.herbDeep], [9, 9, 10, P.herbBright], [11, 9, 10, P.oliveBlack],
    [7, 11, 7, P.chiliFlake], [13, 11, 7, P.herbBright],
  ], 'juniper_and_mustard');
  return c;
}

function sculptMushroomStuffedChickenWings() {
  const c = createTavernVoxelCollector(22, 13, 18);
  // Walnut rectangular tavern tray with brass handles (y: 0..3)
  c.addBox(2, 0, 3, 20, 2, 15, P.walnutDeep, 'vessel', 'tray_base');
  c.addBox(2, 2, 3, 20, 3, 15, P.walnutWarm, 'vessel', 'tray_rim', 'wood_grain', P.oakAmber);
  c.addBox(1, 2, 7, 2, 4, 11, P.brassPale, 'vessel', 'brass_grip_w');
  c.addBox(20, 2, 7, 21, 4, 11, P.brassPale, 'vessel', 'brass_grip_e');
  c.addBox(4, 3, 5, 15, 4, 13, P.linenCream, 'vessel', 'tray_parchment');
  // Three plump honey-glazed stuffed chicken wings + one sliced open showing mushroom duxelles (y: 4..9)
  c.addBox(4, 4, 6, 7, 8, 12, P.roastAmber, 'food', 'stuffed_wing_1', 'sear_stripes', P.crispGold);
  c.addBox(8, 4, 6, 11, 8, 12, P.crispGold, 'food', 'stuffed_wing_2', 'sear_stripes', P.roastAmber);
  c.addBox(12, 4, 6, 15, 8, 10, P.roastAmber, 'food', 'stuffed_wing_3_cut');
  // Exposed wild mushroom stuffing & wingtip bones
  c.addBox(12, 5, 10, 15, 8, 12, P.mushroomBrown, 'food', 'mushroom_duxelles_fill', 'meat_marble', P.garlicClove);
  c.addBox(5, 5, 12, 6, 6, 14, P.boneWhite, 'food', 'wing_tip_bone_1');
  c.addBox(9, 5, 12, 10, 6, 14, P.boneWhite, 'food', 'wing_tip_bone_2');
  // Small terracotta dipping bowl of amber glaze (+X)
  c.addBox(16, 3, 6, 19, 6, 11, P.clayTerracotta, 'vessel', 'dip_ramekin');
  c.addBox(17, 5, 7, 18, 6, 10, P.yellowWineAmber, 'food', 'honey_soy_dip');
  c.dabList([
    [5, 8, 8, P.sesameToast], [9, 8, 9, P.sesameToast], [13, 8, 8, P.herbBright],
    [13, 8, 11, P.herbDeep], [6, 4, 5, P.herbBright], [17, 3, 12, P.chiliFlake],
  ], 'sesame_and_chives');
  return c;
}

function sculptSizzlingIronplateVenison() {
  const c = createTavernVoxelCollector(22, 14, 18);
  // Thick insulated wooden sizzle-plate cradle (y: 0..3)
  c.addBox(2, 0, 3, 20, 2, 15, P.walnutDeep, 'vessel', 'wood_cradle_base');
  c.addBox(1, 1, 4, 21, 3, 14, P.oakAmber, 'vessel', 'wood_cradle_deck', 'wood_grain', P.walnutWarm);
  // Recessed black cast-iron hot skillet (y: 3..5)
  c.addOctSlab(3, 5, 11, 9, 8, 5, P.ironDark, 'vessel', 'hot_iron_plate');
  c.addBox(3, 4, 8, 4, 6, 10, P.ironRim, 'vessel', 'plate_lip_w');
  c.addBox(18, 4, 8, 19, 6, 10, P.ironRim, 'vessel', 'plate_lip_e');
  // Caramelized onion & cracked pepper sizzle bed (y: 5..6)
  c.addBox(5, 5, 5, 17, 6, 13, P.ryeCrumb, 'food', 'caramelized_onions', 'broth_swirl', P.braiseMahogany);
  // Sliced seared venison loin medallions with ruby-rare interior (y: 6..10)
  c.addBox(5, 6, 6, 9, 9, 11, P.charBark, 'food', 'venison_medallion_1');
  c.addBox(6, 7, 11, 9, 9, 12, P.hamCrimson, 'food', 'venison_rare_face_1');
  c.addBox(9, 6, 7, 13, 10, 12, P.braiseMahogany, 'food', 'venison_medallion_2', 'sear_stripes', P.charBark);
  c.addBox(10, 7, 6, 13, 10, 7, P.meatRosy, 'food', 'venison_rare_face_2');
  c.addBox(13, 6, 6, 16, 9, 11, P.charBark, 'food', 'venison_medallion_3');
  // Red-wine juniper butter pool & garlic
  c.addBox(10, 10, 9, 12, 11, 11, P.butterPat, 'food', 'melting_butter');
  c.addBox(15, 6, 11, 17, 8, 13, P.burgundyWine, 'food', 'berry_reduction');
  c.dabList([
    [11, 11, 10, P.herbBright], [7, 9, 8, P.herbDeep], [14, 9, 8, P.chiliFlake],
    [16, 6, 6, P.garlicClove], [6, 6, 12, P.blueberryIndigo], [12, 6, 12, P.blueberryIndigo],
  ], 'juniper_berries_and_thyme');
  return c;
}

// ============================================================================
// Group 2: 四季酿酒桶装饮品 (8 items)
// ============================================================================

function sculptVernalElderflowerBrew() {
  const c = createTavernVoxelCollector(20, 18, 20);
  // Pale oak cask cradle & drip tray (y: 0..3)
  c.addBox(4, 0, 4, 16, 2, 16, P.walnutWarm, 'vessel', 'cask_plinth', 'wood_grain', P.oakAmber);
  c.addBox(5, 2, 5, 13, 3, 13, P.oakAmber, 'vessel', 'cask_riser');
  // Upright pale-oak & emerald-glass vernal cask (y: 3..14)
  c.addOctSlab(3, 13, 9, 9, 5, 5, P.oakPale, 'vessel', 'vernal_cask_staves');
  c.addOctSlab(4, 5, 9, 9, 5, 5, P.brassGold, 'vessel', 'brass_hoop_low');
  c.addOctSlab(11, 12, 9, 9, 5, 5, P.brassGold, 'vessel', 'brass_hoop_high');
  c.addBox(7, 6, 13, 11, 10, 14, P.glassEmerald, 'vessel', 'emerald_sight_glass');
  // Brass spigot at +Z & brimming stoneware mug on plinth (y: 2..8)
  c.addBox(8, 5, 14, 10, 6, 16, P.brassPale, 'vessel', 'brass_spigot');
  c.addBox(13, 2, 11, 16, 6, 15, P.porcelainPure, 'vessel', 'tasting_mug');
  c.addBox(13, 6, 11, 16, 7, 15, P.elderflowerPale, 'food', 'elderflower_pour');
  // Cask crown pool & white-gold elderflower blossom cluster (y: 13..15)
  c.addOctSlab(13, 14, 9, 9, 4, 4, P.elderflowerPale, 'food', 'cask_top_brew');
  c.addBox(8, 14, 8, 11, 15, 11, P.herbBright, 'food', 'blossom_stem_pad');
  c.dabList([
    [8, 15, 8, P.porcelainPure], [10, 15, 9, P.lemonBright], [9, 15, 10, P.porcelainPure],
    [7, 14, 9, P.herbDeep], [11, 14, 9, P.mintLeaf], [14, 7, 13, P.lemonBright],
  ], 'elderflower_blossoms');
  return c;
}

function sculptIcedMintSummerAle() {
  const c = createTavernVoxelCollector(20, 18, 20);
  // Slate chill tray (y: 0..2)
  c.addOctSlab(0, 2, 10, 10, 8, 8, P.stoneSlate, 'vessel', 'chill_slate');
  // Cedar cooling tub with iron hoops packed with crushed ice (y: 2..8)
  c.addOctSlab(2, 7, 9, 10, 6, 6, P.walnutWarm, 'vessel', 'cedar_ice_tub', 'stave_band', P.ironRim);
  c.addOctSlab(6, 8, 9, 10, 5, 5, P.iceCube, 'food', 'crushed_ice_bed', 'broth_swirl', P.glassClear);
  // Tall frosted glass & pewter ale pitcher nestled in ice (y: 7..16)
  c.addBox(7, 8, 8, 12, 14, 13, P.mintAle, 'food', 'chilled_mint_ale', 'broth_swirl', P.ciderGold);
  c.addBox(7, 13, 8, 12, 15, 13, P.glassClear, 'vessel', 'pitcher_glass_collar');
  c.addBox(6, 9, 10, 7, 14, 11, P.pewterLight, 'vessel', 'pitcher_handle');
  c.addBox(8, 15, 9, 11, 16, 12, P.aleFoam, 'food', 'pitcher_foam_cap');
  // Companion frosty tankard on slate (+X, y: 2..8)
  c.addBox(14, 2, 8, 17, 6, 12, P.pewterBody, 'vessel', 'frosty_tankard');
  c.addBox(14, 6, 8, 17, 7, 12, P.aleFoam, 'food', 'tankard_foam');
  c.dabList([
    [9, 16, 10, P.mintLeaf], [10, 16, 11, P.herbDeep], [8, 15, 8, P.lemonBright],
    [15, 7, 10, P.mintLeaf], [11, 8, 13, P.iceCube], [6, 8, 9, P.iceCube],
  ], 'fresh_mint_and_ice');
  return c;
}

function sculptAutumnAppleGoldenCider() {
  const c = createTavernVoxelCollector(22, 17, 20);
  // Horizontal timber barrel rack (y: 0..4)
  c.addBox(3, 0, 4, 19, 2, 16, P.walnutDeep, 'vessel', 'rack_base');
  c.addBox(5, 2, 5, 8, 5, 14, P.walnutWarm, 'vessel', 'saddle_west');
  c.addBox(13, 2, 5, 16, 5, 14, P.walnutWarm, 'vessel', 'saddle_east');
  // Horizontal honey-oak cider cask along X (y: 4..13)
  c.addBox(4, 4, 6, 17, 12, 13, P.oakAmber, 'vessel', 'cider_cask_core', 'wood_grain', P.oakPale);
  c.addBox(5, 5, 5, 16, 11, 14, P.oakPale, 'vessel', 'cider_cask_belly');
  c.addBox(6, 4, 5, 7, 12, 14, P.copperRed, 'vessel', 'copper_hoop_w');
  c.addBox(14, 4, 5, 15, 12, 14, P.copperRed, 'vessel', 'copper_hoop_e');
  c.addBox(10, 12, 9, 11, 14, 10, P.brassGold, 'vessel', 'top_bung_plug');
  c.addBox(17, 7, 9, 19, 8, 10, P.brassGold, 'vessel', 'east_spigot');
  // Brimming golden cider glass mug under east tap (y: 2..7)
  c.addBox(17, 2, 8, 20, 6, 12, P.glassAmber, 'vessel', 'cider_mug');
  c.addBox(17, 5, 8, 20, 7, 12, P.ciderGold, 'food', 'golden_cider_head', 'broth_swirl', P.aleFoam);
  // Harvest red & golden apples stacked at front
  c.addBox(4, 2, 13, 7, 5, 16, P.appleRed, 'food', 'red_orchard_apple');
  c.addBox(7, 2, 14, 10, 4, 16, P.lemonBright, 'food', 'golden_apple_slices');
  c.dabList([
    [5, 5, 14, P.herbBright], [8, 4, 15, P.herbDeep],
    [18, 7, 10, P.aleFoam], [10, 12, 8, P.ciderGold],
  ], 'orchard_apple_garnish');
  return c;
}

function sculptWinterSpicedMulledBrew() {
  const c = createTavernVoxelCollector(20, 17, 20);
  // Forged iron tripod hearth stand & glowing charcoal brazier (y: 0..5)
  c.addBox(4, 0, 4, 7, 5, 7, P.ironDark, 'vessel', 'tripod_leg_nw');
  c.addBox(13, 0, 4, 16, 5, 7, P.ironDark, 'vessel', 'tripod_leg_ne');
  c.addBox(8, 0, 13, 12, 5, 16, P.ironDark, 'vessel', 'tripod_leg_s');
  c.addOctSlab(1, 2, 10, 10, 5, 5, P.ironRim, 'vessel', 'ember_pan');
  c.addOctSlab(2, 4, 10, 10, 4, 4, P.coalBlack, 'vessel', 'charcoal_bed', 'ember_glow', P.emberRed);
  c.dabList([
    [9, 4, 9, P.emberOrange], [11, 4, 10, P.emberYellow], [10, 4, 11, P.emberOrange],
  ], 'live_embers');
  // Hammered red-copper mulled wine kettle (y: 5..12)
  c.addOctSlab(5, 11, 10, 10, 7, 7, P.copperRed, 'vessel', 'copper_kettle_belly');
  c.addOctSlab(11, 12, 10, 10, 7, 7, P.copperBright, 'vessel', 'copper_kettle_rim');
  c.addBox(2, 9, 8, 3, 12, 12, P.brassGold, 'vessel', 'kettle_ear_w');
  c.addBox(17, 9, 8, 18, 12, 12, P.brassGold, 'vessel', 'kettle_ear_e');
  // Steaming ruby spiced wine with orange wheels, cinnamon & star anise (y: 11..13)
  c.addOctSlab(11, 12, 10, 10, 6, 6, P.mulledClaret, 'food', 'spiced_claret', 'broth_swirl', P.burgundyWine);
  c.addBox(7, 12, 8, 10, 13, 10, P.orangePeel, 'food', 'floating_orange_wheel');
  c.addBox(11, 12, 9, 14, 13, 10, P.ryeDark, 'food', 'cinnamon_quills');
  c.addBox(13, 12, 11, 15, 14, 13, P.porcelainPure, 'vessel', 'ladle_handle');
  c.dabList([
    [8, 13, 9, P.lemonBright], [10, 12, 12, P.charBark], [9, 12, 7, P.appleRed],
    [12, 12, 7, P.lemonBright], [7, 12, 11, P.crumbCream],
  ], 'clove_and_anise');
  return c;
}

function sculptOakAgedDarkStout() {
  const c = createTavernVoxelCollector(22, 18, 20);
  // Heavy cellar oak platform with iron drip grate (y: 0..3)
  c.addBox(3, 0, 4, 19, 2, 16, P.walnutDeep, 'vessel', 'cellar_skid');
  c.addBox(14, 2, 7, 18, 3, 13, P.steelGrey, 'vessel', 'iron_drip_grate');
  // Upright charred-oak stout barrel with forged iron bands (y: 2..15)
  c.addOctSlab(2, 15, 8, 10, 5, 5, P.walnutWarm, 'vessel', 'charred_oak_keg', 'wood_grain', P.charBark);
  c.addOctSlab(3, 4, 8, 10, 5, 5, P.ironDark, 'vessel', 'iron_hoop_bot');
  c.addOctSlab(8, 9, 8, 10, 5, 5, P.ironRim, 'vessel', 'iron_hoop_mid');
  c.addOctSlab(13, 14, 8, 10, 5, 5, P.ironDark, 'vessel', 'iron_hoop_top');
  c.addBox(13, 8, 9, 15, 10, 11, P.brassGold, 'vessel', 'stout_tap_valve');
  // Overflowing dark stout stein mug on grate (+X, y: 3..11)
  c.addBox(14, 3, 8, 18, 9, 12, P.oakAmber, 'vessel', 'stout_stein_wall');
  c.addBox(18, 4, 9, 19, 8, 11, P.pewterBody, 'vessel', 'stein_strap_handle');
  c.addBox(15, 8, 9, 17, 9, 11, P.stoutBlack, 'food', 'dark_stout_liquor');
  c.addBox(14, 9, 8, 18, 11, 12, P.aleFoam, 'food', 'creamy_stout_head', 'broth_swirl', P.crumbCream);
  // Roasted malt barley scoop on barrel lid
  c.addBox(6, 15, 8, 10, 16, 12, P.ryeDark, 'food', 'roasted_malt_pile');
  c.dabList([
    [15, 11, 10, P.crumbCream], [17, 8, 12, P.aleFoam],
    [8, 16, 10, P.ryeCrumb], [7, 15, 12, P.brassPale],
  ], 'foam_drip_and_malt');
  return c;
}

function sculptBrookHoneySweetMead() {
  const c = createTavernVoxelCollector(20, 18, 20);
  // Beechwood serving board (y: 0..2)
  c.addOctSlab(0, 2, 10, 10, 8, 7, P.oakPale, 'vessel', 'beech_board', 'wood_grain', P.oakAmber);
  // Amber-glass & stoneware honey-mead flagon (y: 2..16)
  c.addOctSlab(2, 4, 8, 10, 4, 4, P.clayTerracotta, 'vessel', 'flagon_stone_base');
  c.addOctSlab(4, 11, 8, 10, 4, 4, P.meadHoney, 'food', 'golden_mead_belly', 'broth_swirl', P.glassAmber);
  c.addBox(7, 11, 9, 10, 14, 12, P.glassClear, 'vessel', 'flagon_neck');
  c.addBox(7, 12, 9, 10, 13, 12, P.brassGold, 'vessel', 'brass_neck_band');
  c.addBox(5, 7, 10, 7, 13, 11, P.wickerTan, 'vessel', 'braided_cord_handle');
  c.addBox(8, 14, 10, 9, 16, 11, P.waxCrimson, 'vessel', 'beeswax_stopper');
  // Cut honeycomb slab on white dish & mead goblet (+X, y: 2..7)
  c.addBox(13, 2, 6, 17, 3, 10, P.porcelainPure, 'vessel', 'honeycomb_saucer');
  c.addBox(14, 3, 7, 17, 6, 9, P.custardGold, 'food', 'honeycomb_wedge', 'crust_score', P.caramelTop);
  c.addBox(13, 2, 11, 16, 6, 14, P.brassPale, 'vessel', 'mead_goblet');
  c.addBox(13, 6, 11, 16, 7, 14, P.elderflowerPale, 'food', 'mead_pour');
  c.dabList([
    [15, 6, 8, P.meadHoney], [16, 3, 9, P.meadHoney],
    [14, 7, 12, P.osmanthusGold], [12, 2, 8, P.herbBright],
  ], 'wildflower_honey_drip');
  return c;
}

function sculptTangerinePeelYellowWine() {
  const c = createTavernVoxelCollector(20, 18, 20);
  // Braided straw base cushion (y: 0..3)
  c.addOctSlab(0, 3, 9, 10, 6, 6, P.wickerTan, 'vessel', 'straw_jar_nest', 'stave_band', P.wickerLight);
  // Dark glazed ceramic yellow-wine jar with wide shoulder & front plaque (y: 2..13)
  c.addOctSlab(2, 7, 9, 10, 5, 5, P.clayDark, 'vessel', 'wine_jar_lower');
  c.addOctSlab(7, 11, 9, 10, 6, 6, P.clayTerracotta, 'vessel', 'wine_jar_shoulder');
  c.addOctSlab(11, 13, 9, 10, 4, 4, P.clayDark, 'vessel', 'wine_jar_neck');
  c.addBox(7, 7, 15, 11, 10, 16, P.brassGold, 'vessel', 'emblem_plaque');
  // Crimson cloth & aged mud-wax lotus seal tied with hemp rope (y: 13..16)
  c.addOctSlab(13, 15, 9, 10, 5, 5, P.waxCrimson, 'vessel', 'crimson_cloth_cover');
  c.addBox(8, 15, 9, 10, 16, 11, P.linenCream, 'vessel', 'clay_seal_knot');
  // Celadon warming bowl & aged tangerine peel curls (+X, y: 0..5)
  c.addBox(14, 0, 7, 18, 2, 15, P.walnutDeep, 'vessel', 'side_mat');
  c.addBox(14, 2, 8, 18, 5, 12, P.celadonSoft, 'vessel', 'celadon_wine_bowl');
  c.addBox(15, 4, 9, 17, 5, 11, P.yellowWineAmber, 'food', 'amber_yellow_wine');
  c.addBox(15, 2, 12, 18, 4, 15, P.orangePeel, 'food', 'aged_tangerine_peel', 'sear_stripes', P.caramelTop);
  c.dabList([
    [9, 8, 16, P.waxCrimson], [16, 5, 10, P.orangePeel], [14, 2, 13, P.herbDeep],
  ], 'tangerine_zest_accents');
  return c;
}

function sculptOrchardBrandyDecanter() {
  const c = createTavernVoxelCollector(20, 18, 18);
  // Walnut & brass gallery spirit tray (y: 0..2)
  c.addBox(2, 0, 3, 18, 2, 15, P.walnutDeep, 'vessel', 'gallery_tray', 'wood_grain', P.walnutWarm);
  c.addBox(2, 2, 3, 18, 3, 4, P.brassGold, 'vessel', 'brass_rail_n');
  c.addBox(2, 2, 14, 18, 3, 15, P.brassGold, 'vessel', 'brass_rail_s');
  // Faceted crystal brandy decanter filled with cognac-amber fruit spirit (y: 2..16)
  c.addOctSlab(2, 9, 8, 9, 4, 4, P.brandyCognac, 'food', 'aged_brandy_body', 'broth_swirl', P.yellowWineAmber);
  c.addOctSlab(9, 11, 8, 9, 4, 4, P.glassClear, 'vessel', 'crystal_shoulder');
  c.addBox(7, 11, 8, 10, 14, 11, P.glassClear, 'vessel', 'decanter_neck');
  c.addBox(7, 12, 8, 10, 13, 11, P.brassPale, 'vessel', 'label_collar');
  c.addBox(7, 14, 8, 10, 16, 11, P.iceCube, 'vessel', 'faceted_crystal_stopper');
  // Two low crystal snifter glasses & sliced orchard pear/plum (+X, y: 2..7)
  c.addBox(13, 2, 5, 16, 6, 8, P.glassClear, 'vessel', 'snifter_glass_a');
  c.addBox(13, 3, 5, 16, 5, 8, P.brandyCognac, 'food', 'snifter_pour_a');
  c.addBox(13, 2, 10, 16, 5, 13, P.porcelainPure, 'vessel', 'fruit_saucer');
  c.addBox(14, 5, 10, 16, 7, 12, P.custardGold, 'food', 'sliced_orchard_pear');
  c.dabList([
    [13, 5, 12, P.appleRed], [15, 5, 12, P.orangePeel], [14, 7, 11, P.herbBright],
  ], 'orchard_fruit_slices');
  return c;
}

// ============================================================================
// Group 3: 烘焙糕点 (7 items)
// ============================================================================

function sculptWalnutRyeHearthLoaf() {
  const c = createTavernVoxelCollector(22, 13, 18);
  // Rustic oak paddle breadboard & linen cloth (y: 0..3)
  c.addBox(2, 0, 3, 19, 2, 15, P.oakAmber, 'vessel', 'oak_breadboard', 'wood_grain', P.walnutWarm);
  c.addBox(19, 0, 7, 21, 2, 11, P.walnutDeep, 'vessel', 'board_paddle_handle');
  c.addBox(4, 2, 4, 15, 3, 14, P.linenCream, 'vessel', 'flour_linen_cloth');
  // Hearth-baked dark rye loaf studded with walnut kernels (y: 3..10)
  c.addBox(4, 3, 5, 13, 9, 13, P.ryeDark, 'food', 'rye_loaf_crust', 'crust_score', P.linenCream);
  c.addBox(5, 9, 6, 12, 10, 12, P.ryeDark, 'food', 'rye_dome_crown', 'crust_score', P.sesameToast);
  // Open sliced face (+X) & two leaning rye slices showing walnut kernels
  c.addBox(12, 3, 6, 13, 9, 12, P.ryeCrumb, 'food', 'loaf_cut_crumb', 'meat_marble', P.walnutKernel);
  c.addBox(13, 3, 6, 15, 7, 12, P.ryeCrumb, 'food', 'leaning_slice_1', 'meat_marble', P.almondSlice);
  // Butter crock & steel bread knife
  c.addBox(15, 2, 5, 18, 5, 8, P.porcelainPure, 'vessel', 'butter_crock');
  c.addBox(16, 5, 6, 17, 6, 7, P.butterPat, 'food', 'cultured_butter');
  c.addBox(15, 2, 10, 18, 3, 12, P.steelGrey, 'vessel', 'bread_knife_blade');
  c.dabList([
    [13, 6, 8, P.walnutKernel], [14, 5, 10, P.walnutKernel], [8, 10, 9, P.almondSlice],
    [10, 10, 8, P.walnutKernel], [16, 2, 13, P.herbBright],
  ], 'walnut_pieces');
  return c;
}

function sculptButterFlakyCroissant() {
  const c = createTavernVoxelCollector(20, 13, 18);
  // Wicker-framed porcelain pastry tray (y: 0..3)
  c.addBox(2, 0, 3, 18, 2, 15, P.wickerTan, 'vessel', 'wicker_tray_frame', 'wood_grain', P.oakAmber);
  c.addBox(3, 2, 4, 17, 3, 14, P.porcelainPure, 'vessel', 'porcelain_tray_bed');
  c.addBox(4, 3, 5, 14, 4, 13, P.linenCream, 'vessel', 'folded_napkin');
  // Two golden laminated crescent croissants (y: 4..9)
  c.addBox(5, 4, 5, 11, 8, 9, P.croissantGold, 'food', 'croissant_a_center', 'sear_stripes', P.pastryFlake);
  c.addBox(4, 4, 7, 6, 7, 10, P.pastryFlake, 'food', 'croissant_a_horn_w');
  c.addBox(10, 4, 7, 12, 7, 10, P.pastryFlake, 'food', 'croissant_a_horn_e');
  c.addBox(7, 8, 6, 10, 9, 8, P.roastAmber, 'food', 'croissant_a_eggwash_crest');
  c.addBox(7, 4, 9, 13, 8, 13, P.croissantGold, 'food', 'croissant_b_center', 'sear_stripes', P.crumbCream);
  c.addBox(6, 4, 11, 8, 6, 14, P.pastryFlake, 'food', 'croissant_b_horn_w');
  c.addBox(12, 4, 11, 14, 6, 14, P.pastryFlake, 'food', 'croissant_b_horn_e');
  // Berry jam pot & butter curl (+X)
  c.addBox(14, 3, 5, 17, 6, 8, P.porcelainShadow, 'vessel', 'jam_pot');
  c.addBox(15, 6, 6, 16, 7, 7, P.waxCrimson, 'food', 'raspberry_jam');
  c.addBox(14, 3, 10, 16, 5, 12, P.butterPat, 'food', 'butter_curl');
  c.dabList([
    [9, 8, 11, P.roastAmber], [8, 7, 9, P.crumbCream], [15, 7, 6, P.mintLeaf],
  ], 'flake_highlights');
  return c;
}

function sculptBlueberryCreamCheesePie() {
  const c = createTavernVoxelCollector(20, 13, 20);
  // Fluted white ceramic pie dish (y: 0..5)
  c.addOctSlab(0, 1, 10, 10, 7, 7, P.porcelainShadow, 'vessel', 'pie_dish_foot');
  c.addOctSlab(1, 5, 10, 10, 8, 8, P.porcelainPure, 'vessel', 'pie_dish_fluted_wall');
  // Golden buttery shortcrust rim & base (y: 2..6)
  c.addOctSlab(2, 6, 10, 10, 7, 7, P.croissantGold, 'food', 'butter_pie_crust', 'crust_score', P.pastryFlake);
  // Ivory cream-cheese filling layer (y: 4..7)
  c.addOctSlab(4, 7, 10, 10, 6, 6, P.crumbCream, 'food', 'cream_cheese_filling', 'broth_swirl', P.cheesePaste);
  // Glossy wild blueberry compote dome + pastry lattice ribbons (y: 7..9)
  c.addOctSlab(7, 9, 10, 10, 5, 5, P.blueberryIndigo, 'food', 'blueberry_compote', 'broth_swirl', P.burgundyWine);
  c.addBox(6, 9, 9, 14, 10, 10, P.pastryFlake, 'food', 'lattice_strip_x');
  c.addBox(9, 9, 6, 10, 10, 14, P.pastryFlake, 'food', 'lattice_strip_z');
  // Carved front-east slice wedge revealing cream-cheese interior
  c.addBox(11, 3, 11, 15, 7, 15, P.cheesePaste, 'food', 'exposed_cheese_wedge');
  c.dabList([
    [9, 10, 9, P.mintLeaf], [10, 10, 9, P.herbDeep],
    [8, 9, 8, P.riceCakeSnow], [12, 9, 8, P.riceCakeSnow], [8, 9, 12, P.appleRed],
  ], 'mint_and_sugar_dust');
  return c;
}

function sculptCaramelBakedCustard() {
  const c = createTavernVoxelCollector(20, 13, 20);
  // Gold-rimmed porcelain dessert plate & silver spoon (y: 0..3)
  c.addOctSlab(0, 1, 10, 10, 6, 6, P.porcelainShadow, 'vessel', 'saucer_foot');
  c.addOctSlab(1, 2, 10, 10, 8, 8, P.brassGold, 'vessel', 'saucer_gold_edge');
  c.addOctSlab(2, 3, 10, 10, 7, 7, P.porcelainPure, 'vessel', 'saucer_well');
  c.addBox(4, 3, 14, 14, 4, 15, P.pewterLight, 'vessel', 'silver_dessert_spoon');
  c.addBox(14, 3, 14, 16, 4, 16, P.pewterBody, 'vessel', 'spoon_bowl');
  // Mirror pool of amber caramel syrup in plate well (y: 3..4)
  c.addOctSlab(3, 4, 10, 9, 5, 5, P.meadHoney, 'food', 'caramel_syrup_pool', 'broth_swirl', P.caramelTop);
  // Silky golden baked egg-custard flan body (y: 4..9)
  c.addOctSlab(4, 8, 10, 9, 4, 4, P.custardGold, 'food', 'custard_flan_body', 'broth_swirl', P.cheesePaste);
  // Glossy dark burnt-caramel cap & side drips (y: 8..10)
  c.addOctSlab(8, 10, 10, 9, 3, 3, P.caramelTop, 'food', 'burnt_caramel_crown', 'broth_swirl', P.braiseMahogany);
  c.dabList([
    [10, 10, 9, P.riceCakeSnow], [10, 11, 9, P.appleRed], [11, 10, 9, P.mintLeaf],
    [7, 7, 9, P.caramelTop], [13, 7, 9, P.caramelTop], [10, 7, 12, P.caramelTop],
  ], 'cream_tuft_and_drips');
  return c;
}

function sculptSesameCrispBiscuitBasket() {
  const c = createTavernVoxelCollector(20, 14, 20);
  // Woven willow tabletop basket with side handles (y: 0..6)
  c.addOctSlab(0, 2, 10, 10, 6, 6, P.oakAmber, 'vessel', 'basket_bottom');
  c.addOctSlab(2, 6, 10, 10, 8, 8, P.wickerTan, 'vessel', 'willow_weave_wall', 'stave_band', P.wickerLight);
  c.addBox(1, 5, 8, 2, 7, 12, P.wickerLight, 'vessel', 'basket_ear_w');
  c.addBox(18, 5, 8, 19, 7, 12, P.wickerLight, 'vessel', 'basket_ear_e');
  // Red-trimmed cotton basket cloth (y: 4..7)
  c.addOctSlab(4, 6, 10, 10, 7, 7, P.linenCream, 'vessel', 'cotton_liner');
  c.addBox(4, 6, 9, 16, 7, 11, P.appleRed, 'vessel', 'gingham_trim');
  // Fanned upright crisp golden sesame flatbread biscuits (y: 6..12)
  c.addBox(5, 6, 6, 15, 10, 8, P.sesameToast, 'food', 'biscuit_row_n', 'crust_score', P.riceCakeSnow);
  c.addBox(6, 6, 9, 14, 12, 11, P.croissantGold, 'food', 'biscuit_row_mid', 'crust_score', P.coalBlack);
  c.addBox(5, 6, 12, 15, 10, 14, P.pastryFlake, 'food', 'biscuit_row_s', 'crust_score', P.caramelTop);
  c.dabList([
    [8, 12, 10, P.riceCakeSnow], [11, 12, 10, P.coalBlack], [9, 10, 7, P.coalBlack],
    [12, 10, 13, P.riceCakeSnow], [7, 10, 13, P.herbBright], [13, 10, 7, P.herbBright],
  ], 'toasted_black_white_sesame');
  return c;
}

function sculptHoneyAlmondSpongeCake() {
  const c = createTavernVoxelCollector(20, 14, 20);
  // Footed celadon & white porcelain cake pedestal (y: 0..4)
  c.addOctSlab(0, 2, 10, 10, 4, 4, P.porcelainShadow, 'vessel', 'pedestal_foot');
  c.addBox(8, 2, 8, 12, 3, 12, P.celadonSoft, 'vessel', 'pedestal_stem');
  c.addOctSlab(3, 4, 10, 10, 8, 8, P.porcelainPure, 'vessel', 'cake_plate_deck');
  // Two-layer golden honey sponge cake with buttercream seam (y: 4..11)
  c.addBox(5, 4, 5, 15, 7, 15, P.croissantGold, 'food', 'sponge_tier_lower');
  c.addBox(5, 7, 5, 15, 8, 15, P.creamSauce, 'food', 'honey_cream_seam');
  c.addBox(5, 8, 5, 15, 10, 15, P.custardGold, 'food', 'sponge_tier_upper');
  // Glistening honey glaze shingled with toasted almond slices (y: 10..11)
  c.addBox(5, 10, 5, 15, 11, 15, P.meadHoney, 'food', 'wild_honey_glaze', 'crust_score', P.almondSlice);
  c.dabList([
    [7, 11, 7, P.almondSlice], [10, 11, 8, P.orangePeel], [12, 11, 7, P.almondSlice],
    [8, 11, 11, P.osmanthusGold], [10, 11, 10, P.herbBright], [12, 11, 12, P.almondSlice],
    [5, 9, 15, P.caramelTop], [10, 9, 15, P.meadHoney],
  ], 'toasted_almond_flakes');
  return c;
}

function sculptOsmanthusSteamedRiceCakes() {
  const c = createTavernVoxelCollector(20, 13, 20);
  // Dark walnut frame & jade-celadon square dish (y: 0..3)
  c.addBox(2, 0, 2, 18, 1, 18, P.walnutDeep, 'vessel', 'walnut_tray_frame');
  c.addBox(3, 1, 3, 17, 3, 17, P.celadonSoft, 'vessel', 'celadon_square_dish');
  c.addBox(4, 2, 4, 16, 3, 16, P.jadeGreen, 'vessel', 'jade_inner_glaze');
  c.addBox(5, 3, 5, 15, 4, 15, P.herbDeep, 'food', 'bamboo_leaf_mat');
  // Pyramid of snow-white steamed rice cakes with red-bean core seam (y: 4..10)
  c.addBox(5, 4, 6, 9, 7, 10, P.riceCakeSnow, 'food', 'rice_cake_nw');
  c.addBox(11, 4, 6, 15, 7, 10, P.riceCakeSnow, 'food', 'rice_cake_ne');
  c.addBox(5, 4, 11, 9, 7, 15, P.riceCakeSnow, 'food', 'rice_cake_sw');
  c.addBox(11, 4, 11, 15, 7, 15, P.riceCakeSnow, 'food', 'rice_cake_se');
  c.addBox(7, 7, 8, 13, 10, 13, P.riceCakeSnow, 'food', 'rice_cake_top_pair');
  c.addBox(7, 8, 8, 13, 9, 13, P.crumbCream, 'food', 'lotus_paste_layer');
  // Golden osmanthus honey drizzle & blossoms
  c.dabList([
    [8, 10, 9, P.osmanthusGold], [10, 10, 10, P.meadHoney], [11, 10, 11, P.osmanthusGold],
    [9, 10, 11, P.lemonBright], [7, 7, 7, P.osmanthusGold], [13, 7, 7, P.meadHoney],
    [7, 7, 13, P.osmanthusGold], [13, 7, 13, P.lemonBright], [10, 4, 10, P.herbBright],
  ], 'osmanthus_blossom_syrup');
  return c;
}

// ============================================================================
// Group 4: 奶酪熟肉与茶具/餐台组合 (7 items)
// ============================================================================

function sculptWaxSealedAgedCheeseWheel() {
  const c = createTavernVoxelCollector(22, 13, 20);
  // Thick cellar oak cheese board (y: 0..3)
  c.addOctSlab(0, 2, 11, 10, 9, 8, P.walnutDeep, 'vessel', 'cellar_oak_base');
  c.addOctSlab(2, 3, 11, 10, 9, 8, P.oakAmber, 'vessel', 'cellar_oak_top', 'wood_grain', P.oakPale);
  // Crimson beeswax-sealed aged cheese wheel with cut wedge opening (y: 3..10)
  c.addOctSlab(3, 10, 9, 9, 5, 5, P.waxCrimson, 'food', 'crimson_wax_wheel');
  // Exposed golden aged paste interior on +X/+Z quadrant
  c.addBox(9, 4, 9, 14, 9, 13, P.cheeseAged, 'food', 'aged_paste_cutaway', 'meat_marble', P.cheesePaste);
  c.addBox(8, 9, 7, 11, 10, 11, P.waxCrimson, 'food', 'wax_top_stamp');
  // Cut triangular cheese wedge resting on board (+X) + steel cheese cleaver & grapes
  c.addBox(15, 3, 10, 19, 6, 14, P.cheesePaste, 'food', 'sliced_cheese_wedge');
  c.addBox(17, 3, 13, 19, 6, 14, P.waxCrimson, 'food', 'wedge_wax_heel');
  c.addBox(14, 3, 5, 18, 4, 7, P.steelGrey, 'vessel', 'cheese_cleaver_blade');
  c.addBox(18, 3, 5, 20, 4, 6, P.walnutWarm, 'vessel', 'cleaver_grip');
  c.addBox(4, 3, 14, 8, 5, 16, P.blueberryIndigo, 'food', 'grape_cluster');
  c.dabList([
    [9, 10, 9, P.brassGold], [6, 5, 15, P.herbBright],
    [12, 3, 15, P.walnutKernel], [13, 3, 15, P.crumbCream],
  ], 'grapes_and_walnuts');
  return c;
}

function sculptSmokedCuredHamStand() {
  const c = createTavernVoxelCollector(24, 16, 16);
  // Heavy walnut jamonero carving stand with brass & iron clamp post (y: 0..13)
  c.addBox(2, 0, 3, 22, 2, 13, P.walnutDeep, 'vessel', 'jamonero_plinth', 'wood_grain', P.walnutWarm);
  c.addBox(3, 2, 4, 21, 3, 12, P.oakAmber, 'vessel', 'jamonero_deck');
  c.addBox(4, 3, 7, 6, 7, 9, P.ironDark, 'vessel', 'front_v_cradle');
  c.addBox(18, 3, 7, 20, 13, 9, P.ironDark, 'vessel', 'rear_clamp_pillar');
  c.addBox(17, 11, 6, 21, 13, 10, P.brassGold, 'vessel', 'brass_screw_collar');
  // Whole tilted dry-cured smoked ham leg clamped from +X shank down to -X hip (y: 5..12)
  c.addBox(5, 5, 5, 12, 9, 11, P.charBark, 'food', 'smoked_ham_hip', 'wood_grain', P.braiseMahogany);
  c.addBox(9, 7, 6, 16, 11, 10, P.braiseMahogany, 'food', 'smoked_ham_mid');
  c.addBox(15, 9, 7, 19, 12, 9, P.boneWhite, 'food', 'clamped_shank_hock');
  // Open ruby-crimson marbled slicing saddle on top + shaved slices & knife below
  c.addBox(8, 9, 6, 14, 11, 10, P.hamCrimson, 'food', 'carved_ruby_saddle', 'meat_marble', P.fatMarble);
  c.addBox(8, 3, 4, 14, 4, 11, P.meatRosy, 'food', 'shaved_ham_ribbons', 'sear_stripes', P.hamCrimson);
  c.addBox(14, 3, 4, 18, 4, 5, P.pewterLight, 'vessel', 'slicing_knife');
  c.dabList([
    [10, 11, 8, P.fatMarble], [12, 11, 7, P.meatRosy],
    [7, 3, 11, P.oliveGreen], [15, 3, 11, P.herbBright],
  ], 'marbling_and_olives');
  return c;
}

function sculptAirDriedSausageBoard() {
  const c = createTavernVoxelCollector(24, 12, 18);
  // Long handled oak charcuterie paddle board (y: 0..2)
  c.addBox(2, 0, 3, 20, 2, 15, P.oakAmber, 'vessel', 'charcuterie_board', 'wood_grain', P.walnutWarm);
  c.addBox(20, 0, 7, 23, 2, 11, P.walnutDeep, 'vessel', 'paddle_grip');
  c.addBox(21, 2, 8, 22, 3, 10, P.brassGold, 'vessel', 'hang_stud');
  // Artisan white-dusted dry salami logs (y: 2..6)
  c.addBox(4, 2, 4, 13, 5, 7, P.sausageRust, 'food', 'dry_salami_log_a', 'crust_score', P.linenCream);
  c.addBox(5, 5, 5, 11, 6, 6, P.porcelainShadow, 'food', 'artisan_rind_dust');
  // Shingled ruby salami & spiced chorizo medallions (y: 2..5)
  c.addBox(4, 2, 8, 14, 4, 11, P.hamCrimson, 'food', 'shingled_salami_row', 'meat_marble', P.fatMarble);
  c.addBox(5, 2, 11, 14, 4, 14, P.sausageRust, 'food', 'spiced_chorizo_row', 'sear_stripes', P.chiliFlake);
  // Porcelain mustard ramekin, pickles & crisp rye crackers (+X, y: 2..6)
  c.addBox(15, 2, 4, 18, 5, 8, P.porcelainPure, 'vessel', 'mustard_cup');
  c.addBox(16, 5, 5, 17, 6, 7, P.custardGold, 'food', 'grain_mustard');
  c.addBox(15, 2, 9, 19, 4, 14, P.ryeCrumb, 'food', 'crisp_crackers', 'crust_score', P.sesameToast);
  c.dabList([
    [13, 4, 6, P.fatMarble], [14, 2, 6, P.oliveGreen], [14, 2, 7, P.oliveBlack],
    [9, 4, 9, P.fatMarble], [11, 4, 12, P.herbBright], [17, 4, 11, P.herbDeep],
  ], 'cornichons_and_peppercorns');
  return c;
}

function sculptBrinedOliveMezzeDish() {
  const c = createTavernVoxelCollector(20, 11, 20);
  // Olive-wood undertray & terracotta-rimmed 3-well porcelain mezze dish (y: 0..5)
  c.addOctSlab(0, 1, 10, 10, 8, 8, P.walnutWarm, 'vessel', 'olive_wood_mat');
  c.addOctSlab(1, 5, 10, 10, 8, 8, P.clayTerracotta, 'vessel', 'terracotta_outer_dish');
  c.addOctSlab(2, 5, 10, 10, 7, 7, P.porcelainPure, 'vessel', 'porcelain_inner_wells');
  c.addBox(9, 4, 4, 11, 6, 16, P.porcelainShadow, 'vessel', 'center_divider_rib');
  // West well: herb-brined green & black olives in golden olive oil (y: 4..7)
  c.addBox(4, 4, 6, 9, 7, 14, P.oliveGreen, 'food', 'green_olives_mound', 'meat_marble', P.oliveBlack);
  // East-north well: cubed sheep feta in herb oil (y: 4..7)
  c.addBox(11, 4, 5, 15, 7, 10, P.cheesePaste, 'food', 'feta_cubes', 'crust_score', P.porcelainPure);
  // East-south well: marinated roasted red peppers & garlic (y: 4..7)
  c.addBox(11, 4, 10, 15, 7, 15, P.appleRed, 'food', 'roasted_red_peppers', 'broth_swirl', P.ciderGold);
  c.dabList([
    [6, 7, 9, P.oliveBlack], [7, 7, 11, P.lemonBright], [6, 7, 12, P.herbBright],
    [13, 7, 7, P.herbDeep], [12, 7, 8, P.ciderGold],
    [13, 7, 12, P.garlicClove], [12, 7, 13, P.chiliFlake], [10, 6, 10, P.brassGold],
  ], 'lemon_zest_and_rosemary');
  return c;
}

function sculptWhitePorcelainTeaService() {
  const c = createTavernVoxelCollector(22, 14, 18);
  // Slatted walnut & bamboo gongfu drainage tea tray with jade corners (y: 0..3)
  c.addBox(2, 0, 3, 20, 2, 15, P.walnutDeep, 'vessel', 'tea_tray_chassis');
  c.addBox(3, 2, 4, 19, 3, 14, P.oakAmber, 'vessel', 'bamboo_drain_slats', 'wood_grain', P.walnutWarm);
  c.dabList([
    [2, 2, 3, P.jadeGreen], [19, 2, 3, P.jadeGreen],
    [2, 2, 14, P.jadeGreen], [19, 2, 14, P.jadeGreen],
  ], 'jade_corner_inlays');
  // White Dehua porcelain gongfu teapot (-X, y: 3..11)
  c.addOctSlab(3, 9, 7, 8, 3, 3, P.porcelainPure, 'vessel', 'white_teapot_belly');
  c.addBox(6, 9, 7, 9, 10, 10, P.porcelainShadow, 'vessel', 'teapot_lid');
  c.addBox(7, 10, 8, 8, 11, 9, P.brassGold, 'vessel', 'teapot_gold_finial');
  c.addBox(3, 5, 8, 5, 8, 9, P.porcelainShadow, 'vessel', 'teapot_handle');
  c.addBox(10, 6, 8, 11, 8, 9, P.porcelainPure, 'vessel', 'teapot_spout');
  // Glass fairness pitcher glowing with amber oolong tea (y: 3..8)
  c.addBox(12, 3, 5, 15, 8, 8, P.glassClear, 'vessel', 'fairness_pitcher');
  c.addBox(12, 4, 5, 15, 7, 8, P.teaLiquor, 'food', 'amber_tea_liquor');
  // Celadon tea leaf caddy (+X) & three dainty filled tasting cups (+Z)
  c.addBox(16, 3, 5, 19, 8, 8, P.celadonSoft, 'vessel', 'celadon_tea_caddy');
  c.addBox(17, 6, 6, 18, 8, 7, P.herbDeep, 'food', 'oolong_tea_leaves');
  c.addBox(17, 8, 6, 18, 9, 7, P.walnutWarm, 'vessel', 'caddy_wood_cap');
  c.addBox(7, 3, 11, 9, 5, 13, P.porcelainPure, 'vessel', 'teacup_1');
  c.addBox(11, 3, 11, 13, 5, 13, P.porcelainPure, 'vessel', 'teacup_2');
  c.addBox(15, 3, 11, 17, 5, 13, P.porcelainPure, 'vessel', 'teacup_3');
  c.dabList([
    [8, 5, 12, P.teaLiquor], [12, 5, 12, P.teaLiquor], [16, 5, 12, P.teaLiquor],
    [13, 8, 6, P.osmanthusGold], [5, 3, 12, P.herbBright],
  ], 'steeping_tea_cups');
  return c;
}

function sculptRedCopperWineWarmerSet() {
  const c = createTavernVoxelCollector(22, 16, 18);
  // Dark slate hearth tray (y: 0..2)
  c.addBox(2, 0, 3, 20, 2, 15, P.stoneSlate, 'vessel', 'slate_hearth_tray');
  // Pierced red-copper charcoal stove with glowing draft firebox (y: 2..8)
  c.addOctSlab(2, 4, 8, 9, 4, 4, P.ironDark, 'vessel', 'stove_ash_foot');
  c.addOctSlab(4, 8, 8, 9, 5, 5, P.copperRed, 'vessel', 'copper_stove_drum');
  c.addBox(7, 4, 13, 10, 6, 14, P.coalBlack, 'vessel', 'firebox_window', 'ember_glow', P.emberOrange);
  c.addBox(2, 6, 8, 3, 8, 10, P.brassGold, 'vessel', 'stove_lug_w');
  c.addBox(13, 6, 8, 14, 8, 10, P.brassGold, 'vessel', 'stove_lug_e');
  // Slender pewter & copper wine ewer sitting in hot water bath (y: 8..15)
  c.addOctSlab(8, 9, 8, 9, 4, 4, P.copperBright, 'vessel', 'water_bath_collar');
  c.addBox(7, 8, 8, 10, 12, 11, P.pewterLight, 'vessel', 'warming_ewer_belly');
  c.addBox(8, 12, 9, 9, 15, 10, P.pewterBody, 'vessel', 'warming_ewer_neck');
  c.addBox(6, 10, 9, 7, 14, 10, P.brassPale, 'vessel', 'ewer_arched_handle');
  // Two celadon-lined copper warming cups filled with hot amber wine (+X, y: 2..6)
  c.addBox(15, 2, 5, 18, 5, 8, P.copperRed, 'vessel', 'copper_cup_n');
  c.addBox(15, 5, 5, 18, 6, 8, P.celadonSoft, 'vessel', 'cup_rim_n');
  c.addBox(15, 2, 10, 18, 5, 13, P.copperRed, 'vessel', 'copper_cup_s');
  c.addBox(15, 5, 10, 18, 6, 13, P.celadonSoft, 'vessel', 'cup_rim_s');
  c.addBox(16, 5, 6, 17, 6, 7, P.yellowWineAmber, 'food', 'warm_wine_n');
  c.addBox(16, 5, 11, 17, 6, 12, P.yellowWineAmber, 'food', 'warm_wine_s');
  c.dabList([
    [8, 5, 13, P.emberRed], [9, 5, 13, P.emberYellow],
    [16, 6, 6, P.yellowWineAmber], [16, 6, 11, P.yellowWineAmber],
    [8, 15, 9, P.brassGold],
  ], 'warmed_wine_and_embers');
  return c;
}

function sculptWalnutTableCondimentCaddy() {
  const c = createTavernVoxelCollector(22, 16, 18);
  // Compartmentalized walnut tavern caddy box with central T-bar handle (y: 0..14)
  c.addBox(3, 0, 4, 19, 2, 14, P.walnutDeep, 'vessel', 'caddy_bottom');
  c.addBox(3, 2, 4, 19, 5, 5, P.walnutWarm, 'vessel', 'caddy_wall_n', 'wood_grain', P.oakAmber);
  c.addBox(3, 2, 13, 19, 5, 14, P.walnutWarm, 'vessel', 'caddy_wall_s', 'wood_grain', P.oakAmber);
  c.addBox(3, 2, 5, 4, 5, 13, P.walnutWarm, 'vessel', 'caddy_wall_w');
  c.addBox(18, 2, 5, 19, 5, 13, P.walnutWarm, 'vessel', 'caddy_wall_e');
  c.addBox(10, 2, 5, 12, 13, 13, P.walnutDeep, 'vessel', 'center_divider_post');
  c.addBox(8, 13, 8, 14, 14, 10, P.brassGold, 'vessel', 'brass_carry_bar');
  // Emerald-glass olive oil cruet & ruby-vinegar crystal cruet (-X bay, y: 2..12)
  c.addBox(5, 2, 6, 9, 9, 9, P.glassEmerald, 'vessel', 'olive_oil_cruet');
  c.addBox(6, 3, 6, 8, 8, 7, P.ciderGold, 'food', 'golden_olive_oil');
  c.addBox(6, 9, 7, 8, 12, 8, P.brassPale, 'vessel', 'oil_pour_spout');
  c.addBox(5, 2, 10, 9, 8, 13, P.burgundyWine, 'food', 'red_wine_vinegar');
  c.addBox(6, 8, 11, 8, 11, 12, P.glassClear, 'vessel', 'vinegar_neck');
  // White porcelain salt & cracked-pepper shakers + mustard jar & folded napkins (+X bay)
  c.addBox(13, 2, 6, 15, 8, 8, P.porcelainPure, 'vessel', 'salt_shaker');
  c.addBox(13, 8, 6, 15, 9, 8, P.pewterLight, 'vessel', 'salt_cap');
  c.addBox(16, 2, 6, 18, 8, 8, P.ironRim, 'vessel', 'pepper_mill');
  c.addBox(13, 2, 10, 15, 6, 12, P.clayTerracotta, 'vessel', 'mustard_jar');
  c.addBox(16, 2, 9, 18, 8, 13, P.linenCream, 'vessel', 'folded_table_napkins');
  c.dabList([
    [7, 11, 11, P.wickerTan], [14, 6, 11, P.custardGold],
    [17, 8, 7, P.brassGold], [7, 5, 6, P.ciderGold], [17, 7, 11, P.appleRed],
  ], 'cruet_corks_and_condiments');
  return c;
}

export const TAVERN_RECIPE_MAP = Object.freeze({
  // Group 1 (10)
  c7_tav_red_wine_braised_brisket: sculptRedWineBraisedBrisket,
  c7_tav_crispy_roast_suckling_pig: sculptCrispyRoastSucklingPig,
  c7_tav_cream_braised_clams: sculptCreamBraisedClams,
  c7_tav_chargrilled_lamb_leg_chop: sculptChargrilledLambLegChop,
  c7_tav_herb_seared_fish_fillet: sculptHerbSearedFishFillet,
  c7_tav_claypot_braised_wild_hare: sculptClaypotBraisedWildHare,
  c7_tav_peppered_fried_river_shrimp: sculptPepperedFriedRiverShrimp,
  c7_tav_sauerkraut_smoked_sausage_pot: sculptSauerkrautSmokedSausagePot,
  c7_tav_mushroom_stuffed_chicken_wings: sculptMushroomStuffedChickenWings,
  c7_tav_sizzling_ironplate_venison: sculptSizzlingIronplateVenison,

  // Group 2 (8)
  c7_tav_vernal_elderflower_brew: sculptVernalElderflowerBrew,
  c7_tav_iced_mint_summer_ale: sculptIcedMintSummerAle,
  c7_tav_autumn_apple_golden_cider: sculptAutumnAppleGoldenCider,
  c7_tav_winter_spiced_mulled_brew: sculptWinterSpicedMulledBrew,
  c7_tav_oak_aged_dark_stout: sculptOakAgedDarkStout,
  c7_tav_brook_honey_sweet_mead: sculptBrookHoneySweetMead,
  c7_tav_tangerine_peel_yellow_wine: sculptTangerinePeelYellowWine,
  c7_tav_orchard_brandy_decanter: sculptOrchardBrandyDecanter,

  // Group 3 (7)
  c7_tav_walnut_rye_hearth_loaf: sculptWalnutRyeHearthLoaf,
  c7_tav_butter_flaky_croissant: sculptButterFlakyCroissant,
  c7_tav_blueberry_cream_cheese_pie: sculptBlueberryCreamCheesePie,
  c7_tav_caramel_baked_custard: sculptCaramelBakedCustard,
  c7_tav_sesame_crisp_biscuit_basket: sculptSesameCrispBiscuitBasket,
  c7_tav_honey_almond_sponge_cake: sculptHoneyAlmondSpongeCake,
  c7_tav_osmanthus_steamed_rice_cakes: sculptOsmanthusSteamedRiceCakes,

  // Group 4 (7)
  c7_tav_wax_sealed_aged_cheese_wheel: sculptWaxSealedAgedCheeseWheel,
  c7_tav_smoked_cured_ham_stand: sculptSmokedCuredHamStand,
  c7_tav_air_dried_sausage_board: sculptAirDriedSausageBoard,
  c7_tav_brined_olive_mezze_dish: sculptBrinedOliveMezzeDish,
  c7_tav_white_porcelain_tea_service: sculptWhitePorcelainTeaService,
  c7_tav_red_copper_wine_warmer_set: sculptRedCopperWineWarmerSet,
  c7_tav_walnut_table_condiment_caddy: sculptWalnutTableCondimentCaddy,
});
