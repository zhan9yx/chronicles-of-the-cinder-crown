/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/tavernSculptRecipes.js
 * 32 V2 high-relief 3D micro-voxel sculpt recipes for `pack_c7_tavern_feasts_brewing_crafts`
 * (Resculpt Wave R2).
 *
 * Groups:
 * - Group 1 (10): Regional Tavern Signature Dishes (红酒炖牛腩 .. 铁板炙鹿排)
 * - Group 2 (8):  Four-Season Cask & Brewed Beverages (春酿接骨木酒 .. 果香白兰地壶)
 * - Group 3 (7):  Artisan Bakery & Pastries (核桃黑麦包 .. 桂花米糕盘)
 * - Group 4 (7):  Aged Cheese, Charcuterie & Tea/Tableware Sets (蜡封陈年酪轮 .. 胡桃木餐台组)
 */

import { TAVERN_PALETTE as P, createTavernVoxelCollector } from './tavernVoxelMesher.js';

// ============================================================================
// Group 1: 地域特色酒馆名菜 (10 items)
// ============================================================================

function sculptRedWineBraisedBrisket(ctx = {}) {
  const c = createTavernVoxelCollector(22, 16, 20, ctx);
  c.addDisc(0, 1, 11, 10, 8, 7, P.walnutDeep, 'vessel', 'walnut_trivet', 'wood_grain', P.walnutWarm);
  c.addLatheVessel({
    cx: 11, cz: 10, y0: 1, yRim: 8,
    rxFoot: 7, rzFoot: 6, rxBelly: 8, rzBelly: 7, rxRim: 8, rzRim: 7,
    wallThickness: 1, footHex: P.clayDark, bodyHex: P.clayTerracotta, rimHex: P.clayDark,
    wellFloorY: 3, liquidY: 7, liquidHex: P.burgundyWine, liquidSwirlHex: P.mulledClaret,
    partTag: 'terracotta_casserole',
  });
  c.addBox(1, 5, 8, 3, 7, 12, P.ironDark, 'vessel', 'handle_left');
  c.addBox(19, 5, 8, 21, 7, 12, P.ironDark, 'vessel', 'handle_right');
  c.dabList([[3, 6, 8, P.brassGold], [18, 6, 11, P.brassGold]], 'brass_rivets');
  // Marbled beef brisket chunks, pearl onions, sweet carrots & thyme sprigs
  c.addOrganicEllipsoid(8.5, 8.2, 8.8, 2.3, 1.8, 2.0, P.braiseMahogany, 'food', 'brisket_a', P.roastAmber);
  c.addOrganicEllipsoid(13.2, 8.2, 11.2, 2.3, 1.8, 2.0, P.charBark, 'food', 'brisket_b', P.braiseMahogany);
  c.addBox(7, 7, 11, 10, 9, 13, P.roastAmber, 'food', 'brisket_c', 'meat_marble', P.fatMarble);
  c.addBox(14, 7, 7, 16, 9, 9, P.orangePeel, 'food', 'braised_carrot');
  c.addBox(5, 7, 8, 7, 9, 10, P.custardGold, 'food', 'braised_potato');
  c.dabList([
    [9, 10, 9, P.fatMarble], [12, 7, 8, P.garlicClove], [9, 9, 12, P.garlicClove],
    [10, 9, 10, P.herbBright], [11, 9, 10, P.herbDeep],
  ], 'thyme_and_pearl_onion');
  return c;
}

function sculptCrispyRoastSucklingPig(ctx = {}) {
  const c = createTavernVoxelCollector(24, 15, 18, ctx);
  c.addBox(3, 0, 3, 7, 1, 15, P.walnutDeep, 'vessel', 'board_foot_w');
  c.addBox(17, 0, 3, 21, 1, 15, P.walnutDeep, 'vessel', 'board_foot_e');
  c.addPlatterBoard({
    x0: 2, x1: 22, z0: 2, z1: 16, y0: 1, thickness: 2, rimHeight: 1, chamfer: 1,
    deckHex: P.oakAmber, rimHex: P.walnutWarm, grainHex: P.oakPale, partTag: 'oak_trencher',
  });
  c.addBox(1, 2, 7, 2, 4, 11, P.brassGold, 'vessel', 'handle_stud_w');
  c.addBox(22, 2, 7, 23, 4, 11, P.brassGold, 'vessel', 'handle_stud_e');
  c.addDisc(3, 4, 12, 9, 8, 5, P.herbDeep, 'food', 'pine_herb_bed');
  // Rounded organic suckling pig torso, crackling amber spine, carved rosy saddle & head with red apple
  c.addOrganicEllipsoid(12.2, 6.2, 9.0, 5.6, 2.8, 3.6, P.roastAmber, 'food', 'pig_torso', P.crispGold);
  c.addOrganicEllipsoid(12.2, 8.8, 9.0, 4.2, 1.1, 2.2, P.crispGold, 'food', 'crackling_spine', P.meadHoney);
  c.addBox(10, 5, 5, 14, 8, 7, P.meatRosy, 'food', 'carved_saddle', 'meat_marble', P.fatMarble);
  c.addBox(11, 4, 5, 13, 6, 6, P.boneWhite, 'food', 'exposed_ribs');
  c.addOrganicEllipsoid(5.6, 5.8, 9.0, 2.0, 2.0, 2.4, P.roastAmber, 'food', 'pig_head', P.crispGold);
  c.addBox(5, 6, 7, 6, 9, 8, P.charBark, 'food', 'ear_l');
  c.addBox(5, 6, 10, 6, 9, 11, P.charBark, 'food', 'ear_r');
  c.addBox(3, 4, 8, 5, 6, 10, P.appleRed, 'food', 'mouth_apple');
  c.addBox(18, 6, 8, 19, 8, 10, P.charBark, 'food', 'crisp_tail');
  c.dabList([
    [6, 4, 5, P.lemonBright], [16, 4, 5, P.lemonBright],
    [9, 4, 13, P.herbBright], [17, 4, 13, P.appleRed],
  ]);
  return c;
}

function sculptCreamBraisedClams(ctx = {}) {
  const c = createTavernVoxelCollector(20, 14, 20, ctx);
  c.addDisc(0, 1, 10, 10, 8, 8, P.stoneSlate, 'vessel', 'slate_pad');
  c.addLatheVessel({
    cx: 10, cz: 10, y0: 1, yRim: 6,
    rxFoot: 7, rzFoot: 7, rxBelly: 8, rzBelly: 8, rxRim: 8, rzRim: 8,
    wallThickness: 1, footHex: P.ironRim, bodyHex: P.copperRed, rimHex: P.copperBright,
    wellFloorY: 2, liquidY: 5, liquidHex: P.creamSauce, liquidSwirlHex: P.butterPat,
    partTag: 'copper_clam_pan',
  });
  c.addBox(1, 4, 8, 3, 6, 12, P.brassGold, 'vessel', 'brass_ear_w');
  c.addBox(17, 4, 8, 19, 6, 12, P.brassGold, 'vessel', 'brass_ear_e');
  // Open hinged bivalve clam shells with plump coral clam meat + toasted sourdough slice
  for (const [cx, cz, col] of [[6, 6, P.clamShell], [11, 6, P.porcelainShadow], [5, 10, P.porcelainShadow], [9, 10, P.clamShell], [12, 12, P.clamShell], [7, 13, P.porcelainShadow]]) {
    c.addBox(cx, 5, cz, cx + 3, 8, cz + 2, col, 'food', 'open_clam_shell');
    c.dab(cx + 1, 6, cz + 2, P.shrimpCoral, 'clam_meat');
  }
  c.addBox(13, 5, 8, 17, 8, 11, P.croissantGold, 'food', 'toasted_baguette');
  c.addBox(14, 7, 8, 16, 9, 10, P.crumbCream, 'food', 'toast_crumb');
  c.dabList([
    [8, 5, 8, P.herbBright], [11, 5, 9, P.herbDeep],
    [8, 5, 9, P.garlicClove], [12, 5, 10, P.lemonBright],
  ]);
  return c;
}

function sculptChargrilledLambLegChop(ctx = {}) {
  const c = createTavernVoxelCollector(22, 14, 18, ctx);
  c.addDisc(0, 2, 11, 9, 9, 7, P.walnutDeep, 'vessel', 'walnut_underliner', 'wood_grain', P.walnutWarm);
  c.addLatheVessel({
    cx: 11, cz: 9, y0: 2, yRim: 5,
    rxFoot: 7, rzFoot: 5, rxBelly: 8, rzBelly: 6, rxRim: 8, rzRim: 6,
    wallThickness: 1, footHex: P.ironDark, bodyHex: P.ironDark, rimHex: P.ironRim,
    wellFloorY: 3, liquidY: 4, liquidHex: P.ironDark,
    partTag: 'cast_iron_platter',
  });
  c.addBox(2, 3, 7, 4, 5, 11, P.ironRim, 'vessel', 'platter_tab_w');
  c.addBox(18, 3, 7, 20, 5, 11, P.ironRim, 'vessel', 'platter_tab_e');
  // Protruding frenched shank bone + thick chargrilled lamb chop with sear stripes & rosy slice
  c.addBox(3, 4, 8, 8, 6, 10, P.boneWhite, 'food', 'frenched_shank_bone');
  c.addOrganicEllipsoid(11.5, 6.2, 9.0, 4.4, 2.5, 3.6, P.braiseMahogany, 'food', 'lamb_chop_roast', P.charBark);
  c.addBox(9, 5, 5, 14, 8, 7, P.meatRosy, 'food', 'lamb_rosy_cut', 'meat_marble', P.fatMarble);
  c.addBox(10, 8, 8, 13, 10, 10, P.butterPat, 'food', 'herb_butter_coin');
  c.addBox(15, 4, 6, 17, 7, 8, P.garlicClove, 'food', 'roasted_garlic_bulb');
  c.addBox(15, 4, 10, 17, 6, 12, P.appleRed, 'food', 'blistered_tomato');
  c.dabList([
    [11, 10, 9, P.herbBright], [10, 9, 10, P.herbDeep],
    [12, 9, 7, P.chiliFlake], [7, 4, 11, P.lemonBright],
  ]);
  return c;
}

// `fish` craft bucket -> voxelSizeMeters: 0.014m!
function sculptHerbSearedFishFillet(ctx = {}) {
  const c = createTavernVoxelCollector(24, 14, 18, ctx);
  c.addLatheVessel({
    cx: 12, cz: 9, y0: 0, yRim: 4,
    rxFoot: 8, rzFoot: 5, rxBelly: 9, rzBelly: 6, rxRim: 10, rzRim: 7,
    wallThickness: 1, footHex: P.porcelainShadow, bodyHex: P.porcelainPure, rimHex: P.celadonSoft,
    wellFloorY: 1, liquidY: 3, liquidHex: P.creamSauce, liquidSwirlHex: P.butterPat,
    partTag: 'celadon_oval_platter',
  });
  // Two diagonally shingled crispy-skinned whitefish fillets with curled golden skin & flaky white flesh
  c.addShingledSlice({
    xStart: 6, yBase: 3, zStart: 6, lenX: 5, widthZ: 6, thicknessY: 3,
    skewXPerZ: 0.35, archY: 1.1, mainHex: P.fishSnow, edgeHex: P.porcelainShadow,
    partTag: 'whitefish_fillet_lower',
  });
  c.addShingledSlice({
    xStart: 6, yBase: 6, zStart: 6, lenX: 5, widthZ: 6, thicknessY: 1,
    skewXPerZ: 0.35, archY: 1.1, mainHex: P.crispGold, edgeHex: P.roastAmber, marbleHex: P.charBark,
    partTag: 'whitefish_skin_lower',
  });
  c.addShingledSlice({
    xStart: 12, yBase: 3, zStart: 7, lenX: 5, widthZ: 6, thicknessY: 3,
    skewXPerZ: 0.35, archY: 1.3, mainHex: P.fishSnow, edgeHex: P.porcelainShadow,
    partTag: 'whitefish_fillet_upper',
  });
  c.addShingledSlice({
    xStart: 12, yBase: 6, zStart: 7, lenX: 5, widthZ: 6, thicknessY: 1,
    skewXPerZ: 0.35, archY: 1.3, mainHex: P.crispGold, edgeHex: P.roastAmber, marbleHex: P.charBark,
    partTag: 'whitefish_skin_upper',
  });
  c.addBox(16, 3, 5, 18, 5, 7, P.lemonBright, 'food', 'lemon_wheel_a');
  c.addBox(6, 3, 11, 8, 5, 13, P.lemonBright, 'food', 'lemon_wheel_b');
  c.dabList([
    [13, 8, 9, P.herbBright], [14, 8, 10, P.herbDeep], [8, 7, 8, P.herbBright],
    [15, 3, 8, P.oliveGreen], [9, 3, 11, P.oliveGreen],
    [3, 3, 9, P.jadeGreen], [20, 3, 9, P.jadeGreen],
  ], 'dill_and_capers');
  return c;
}

function sculptClaypotBraisedWildHare(ctx = {}) {
  const c = createTavernVoxelCollector(20, 16, 20, ctx);
  c.addDisc(0, 2, 10, 10, 8, 8, P.wickerTan, 'vessel', 'straw_coaster', 'stave_band', P.wickerLight);
  c.addLatheVessel({
    cx: 10, cz: 10, y0: 2, yRim: 9,
    rxFoot: 6, rzFoot: 6, rxBelly: 7, rzBelly: 7, rxRim: 7, rzRim: 7,
    wallThickness: 1, footHex: P.charBark, bodyHex: P.clayDark, rimHex: P.clayTerracotta,
    wellFloorY: 4, liquidY: 8, liquidHex: P.braiseMahogany, liquidSwirlHex: P.yellowWineAmber,
    partTag: 'glazed_claypot',
  });
  c.addBox(2, 6, 8, 4, 8, 12, P.ironDark, 'vessel', 'clay_lug_w');
  c.addBox(16, 6, 8, 18, 8, 12, P.ironDark, 'vessel', 'clay_lug_e');
  // Propped terracotta lid leaning at rear (-Z)
  c.addBox(7, 8, 3, 13, 12, 5, P.clayTerracotta, 'vessel', 'tilted_clay_lid');
  c.addBox(9, 12, 3, 11, 13, 5, P.porcelainPure, 'vessel', 'lid_knob');
  // Braised wild hare quarters, mushrooms & chestnuts
  c.addOrganicEllipsoid(8.0, 9.0, 9.5, 2.2, 1.6, 1.9, P.roastAmber, 'food', 'hare_haunch', P.crispGold);
  c.addOrganicEllipsoid(12.2, 8.8, 11.2, 2.1, 1.5, 1.8, P.sausageRust, 'food', 'hare_saddle', P.roastAmber);
  c.addBox(5, 9, 8, 7, 10, 10, P.boneWhite, 'food', 'hare_leg_bone');
  c.addBox(7, 8, 11, 10, 10, 14, P.mushroomBrown, 'food', 'forest_mushrooms');
  c.addBox(11, 8, 7, 14, 10, 9, P.walnutKernel, 'food', 'sweet_chestnuts');
  c.dabList([
    [9, 10, 9, P.chiliFlake], [12, 10, 11, P.chiliFlake],
    [8, 10, 10, P.herbBright], [10, 10, 10, P.herbDeep], [12, 10, 8, P.garlicClove],
  ]);
  return c;
}

function sculptPepperedFriedRiverShrimp(ctx = {}) {
  const c = createTavernVoxelCollector(20, 14, 20, ctx);
  c.addLatheVessel({
    cx: 10, cz: 10, y0: 0, yRim: 6,
    rxFoot: 6, rzFoot: 6, rxBelly: 8, rzBelly: 8, rxRim: 8, rzRim: 8,
    wallThickness: 1, footHex: P.oakAmber, bodyHex: P.wickerTan,
    bandHex: P.wickerLight, rimHex: P.wickerLight,
    wellFloorY: 2, liquidY: 4, liquidHex: P.linenCream,
    partTag: 'bamboo_basket',
  });
  c.addBox(4, 4, 4, 8, 7, 8, P.porcelainPure, 'vessel', 'parchment_corner');
  // Mounded crispy fried river shrimp heap + lemon wedge & salt-pepper-chili-garlic crisps
  c.addOrganicEllipsoid(10.0, 5.8, 10.0, 4.8, 2.2, 4.8, P.shrimpCoral, 'food', 'shrimp_base_heap', P.crispGold);
  c.addOrganicEllipsoid(10.0, 8.0, 10.0, 3.4, 1.8, 3.4, P.shrimpCrimson, 'food', 'shrimp_crown', P.shrimpCoral);
  c.addBox(13, 4, 12, 16, 7, 15, P.lemonBright, 'food', 'lemon_wedge');
  c.dabList([
    [9, 9, 9, P.chiliFlake], [11, 9, 10, P.herbBright], [10, 9, 11, P.garlicClove],
    [8, 8, 10, P.sesameToast], [12, 7, 8, P.herbDeep], [7, 7, 12, P.chiliFlake],
  ]);
  return c;
}

function sculptSauerkrautSmokedSausagePot(ctx = {}) {
  const c = createTavernVoxelCollector(20, 15, 20, ctx);
  c.addDisc(0, 1, 10, 10, 7, 7, P.oakAmber, 'vessel', 'oak_pot_stand', 'wood_grain', P.walnutDeep);
  c.addLatheVessel({
    cx: 10, cz: 10, y0: 1, yRim: 8,
    rxFoot: 7, rzFoot: 7, rxBelly: 8, rzBelly: 8, rxRim: 8, rzRim: 8,
    wallThickness: 1, footHex: P.ironDark, bodyHex: P.ironDark, rimHex: P.ironRim,
    wellFloorY: 3, liquidY: 8, liquidHex: P.sauerkrautGold, liquidSwirlHex: P.crumbCream,
    partTag: 'iron_stew_pot',
  });
  c.addBox(1, 5, 8, 3, 7, 12, P.steelGrey, 'vessel', 'pot_handle_w');
  c.addBox(17, 5, 8, 19, 7, 12, P.steelGrey, 'vessel', 'pot_handle_e');
  // Curved plump smoked sausages, boiled golden potato & mustard dollop on sauerkraut bed
  c.addCurvedSpine([
    { x: 6.0, y: 8.6, z: 7.5, r: 1.3, color: P.sausageRust },
    { x: 10.0, y: 9.2, z: 7.0, r: 1.4, color: P.charBark },
    { x: 14.0, y: 8.6, z: 7.5, r: 1.3, color: P.sausageRust },
  ], 'food', 'smoked_link_north', { stepsPerSeg: 3 });
  c.addCurvedSpine([
    { x: 6.5, y: 8.6, z: 12.2, r: 1.3, color: P.hamCrimson },
    { x: 10.0, y: 9.0, z: 12.8, r: 1.35, color: P.sausageRust },
    { x: 13.5, y: 8.6, z: 12.2, r: 1.3, color: P.hamCrimson },
  ], 'food', 'smoked_link_south', { stepsPerSeg: 3 });
  c.addBox(6, 8, 9, 9, 10, 11, P.custardGold, 'food', 'boiled_potato');
  c.addBox(11, 8, 9, 14, 10, 11, P.butterPat, 'food', 'mustard_dollop');
  c.dabList([
    [9, 10, 12, P.fatMarble], [10, 8, 10, P.herbDeep],
    [9, 8, 10, P.herbBright], [11, 8, 10, P.oliveBlack], [8, 10, 7, P.chiliFlake],
  ]);
  return c;
}

function sculptMushroomStuffedChickenWings(ctx = {}) {
  const c = createTavernVoxelCollector(22, 13, 18, ctx);
  c.addPlatterBoard({
    x0: 2, x1: 20, z0: 3, z1: 15, y0: 0, thickness: 2, rimHeight: 1, chamfer: 1,
    deckHex: P.walnutWarm, rimHex: P.walnutDeep, grainHex: P.oakAmber, partTag: 'walnut_tray',
  });
  c.addBox(1, 2, 7, 2, 4, 11, P.brassPale, 'vessel', 'brass_grip_w');
  c.addBox(20, 2, 7, 21, 4, 11, P.brassPale, 'vessel', 'brass_grip_e');
  c.addDisc(2, 3, 9.5, 9.0, 6, 4, P.linenCream, 'vessel', 'tray_parchment');
  // Three plump honey-glazed stuffed chicken wings + sliced open duxelles stuffing + sweet-soy ramekin
  c.addOrganicEllipsoid(6.0, 4.4, 9.0, 1.7, 1.8, 3.0, P.roastAmber, 'food', 'stuffed_wing_1', P.crispGold);
  c.addOrganicEllipsoid(9.6, 4.5, 9.0, 1.7, 1.8, 3.0, P.crispGold, 'food', 'stuffed_wing_2', P.roastAmber);
  c.addOrganicEllipsoid(13.2, 4.4, 8.2, 1.7, 1.8, 2.2, P.roastAmber, 'food', 'stuffed_wing_3', P.crispGold);
  c.addBox(12, 3, 10, 15, 6, 12, P.mushroomBrown, 'food', 'mushroom_duxelles_fill', 'meat_marble', P.garlicClove);
  c.addBox(5, 4, 12, 7, 5, 14, P.boneWhite, 'food', 'wing_bone_1');
  c.addBox(9, 4, 12, 11, 5, 14, P.boneWhite, 'food', 'wing_bone_2');
  c.addBox(16, 2, 6, 19, 5, 11, P.clayTerracotta, 'vessel', 'dip_ramekin');
  c.addBox(17, 4, 7, 18, 5, 10, P.yellowWineAmber, 'food', 'honey_soy_dip');
  c.dabList([
    [6, 6, 8, P.sesameToast], [10, 6, 9, P.sesameToast],
    [13, 6, 11, P.herbBright], [14, 6, 11, P.herbDeep], [17, 2, 12, P.chiliFlake],
  ]);
  return c;
}

function sculptSizzlingIronplateVenison(ctx = {}) {
  const c = createTavernVoxelCollector(22, 14, 18, ctx);
  c.addPlatterBoard({
    x0: 2, x1: 20, z0: 3, z1: 15, y0: 0, thickness: 2, rimHeight: 1, chamfer: 1,
    deckHex: P.oakAmber, rimHex: P.walnutDeep, grainHex: P.walnutWarm, partTag: 'wood_cradle',
  });
  c.addLatheVessel({
    cx: 11, cz: 9, y0: 2, yRim: 5,
    rxFoot: 7, rzFoot: 4, rxBelly: 8, rzBelly: 5, rxRim: 8, rzRim: 5,
    wallThickness: 1, footHex: P.ironDark, bodyHex: P.ironDark, rimHex: P.ironRim,
    wellFloorY: 3, liquidY: 4, liquidHex: P.ryeCrumb, liquidSwirlHex: P.braiseMahogany,
    partTag: 'hot_iron_plate',
  });
  // Three bias-sliced seared venison loin medallions showing ruby-rare tender interior
  for (let i = 0; i < 3; i += 1) {
    c.addShingledSlice({
      xStart: 6 + i * 3, yBase: 4, zStart: 6, lenX: 3, widthZ: 6, thicknessY: 3,
      skewXPerZ: 0.3, archY: 0.9, mainHex: P.hamCrimson, edgeHex: P.charBark, marbleHex: P.meatRosy,
      partTag: `venison_medallion_${i + 1}`,
    });
  }
  c.addBox(10, 8, 8, 12, 9, 10, P.butterPat, 'food', 'melting_butter');
  c.addBox(15, 4, 10, 17, 6, 12, P.burgundyWine, 'food', 'juniper_berry_jus');
  c.dabList([
    [11, 9, 9, P.herbBright], [8, 7, 8, P.herbDeep], [14, 7, 8, P.chiliFlake],
    [16, 4, 6, P.garlicClove], [7, 4, 12, P.blueberryIndigo], [12, 4, 12, P.blueberryIndigo],
  ]);
  return c;
}

// ============================================================================
// Group 2: 四季酿酒桶装饮品 (8 items)
// ============================================================================

function sculptVernalElderflowerBrew(ctx = {}) {
  const c = createTavernVoxelCollector(20, 18, 20, ctx);
  c.addPlatterBoard({
    x0: 4, x1: 17, z0: 4, z1: 16, y0: 0, thickness: 2, rimHeight: 1, chamfer: 1,
    deckHex: P.walnutWarm, rimHex: P.walnutDeep, grainHex: P.oakAmber, partTag: 'cask_plinth',
  });
  c.addLatheVessel({
    cx: 9, cz: 9, y0: 2, yRim: 14,
    rxFoot: 4, rzFoot: 4, rxBelly: 5, rzBelly: 5, rxRim: 4, rzRim: 4,
    wallThickness: 1, footHex: P.brassGold, bodyHex: P.oakPale,
    bandHex: P.brassGold, rimHex: P.oakAmber,
    wellFloorY: 4, liquidY: 13, liquidHex: P.elderflowerPale,
    partTag: 'vernal_elderflower_cask',
  });
  c.addBox(7, 6, 13, 11, 10, 14, P.glassEmerald, 'vessel', 'emerald_sight_glass');
  c.addBox(8, 5, 14, 10, 6, 16, P.brassPale, 'vessel', 'brass_spigot');
  c.addBox(13, 2, 10, 16, 6, 14, P.porcelainPure, 'vessel', 'tasting_mug');
  c.addBox(13, 6, 10, 16, 7, 14, P.elderflowerPale, 'food', 'elderflower_pour');
  c.addBox(8, 13, 8, 11, 15, 11, P.herbBright, 'food', 'blossom_cluster');
  c.dabList([
    [8, 15, 8, P.porcelainPure], [10, 15, 9, P.lemonBright], [9, 15, 10, P.porcelainPure],
    [7, 13, 9, P.herbDeep], [11, 13, 9, P.mintLeaf], [14, 7, 12, P.lemonBright],
  ]);
  return c;
}

function sculptIcedMintSummerAle(ctx = {}) {
  const c = createTavernVoxelCollector(20, 18, 20, ctx);
  c.addDisc(0, 2, 10, 10, 8, 8, P.stoneSlate, 'vessel', 'chill_slate');
  c.addLatheVessel({
    cx: 9, cz: 10, y0: 2, yRim: 8,
    rxFoot: 5, rzFoot: 5, rxBelly: 6, rzBelly: 6, rxRim: 6, rzRim: 6,
    wallThickness: 1, footHex: P.ironRim, bodyHex: P.walnutWarm,
    bandHex: P.ironRim, rimHex: P.oakAmber,
    wellFloorY: 3, liquidY: 7, liquidHex: P.iceCube, liquidSwirlHex: P.glassClear,
    partTag: 'cedar_ice_tub',
  });
  c.addBox(7, 7, 8, 12, 14, 13, P.mintAle, 'food', 'chilled_mint_ale');
  c.addBox(7, 13, 8, 12, 15, 13, P.glassClear, 'vessel', 'pitcher_glass_collar');
  c.addBox(6, 9, 10, 7, 14, 11, P.pewterLight, 'vessel', 'pitcher_handle');
  c.addOrganicEllipsoid(9.5, 15.2, 10.5, 2.0, 1.1, 2.0, P.aleFoam, 'food', 'pitcher_foam_cap', P.porcelainPure);
  c.addBox(14, 2, 8, 17, 6, 12, P.pewterBody, 'vessel', 'frosty_tankard');
  c.addBox(14, 6, 8, 17, 7, 12, P.aleFoam, 'food', 'tankard_foam');
  c.dabList([
    [9, 16, 10, P.mintLeaf], [10, 16, 11, P.herbDeep], [8, 15, 8, P.lemonBright],
    [15, 7, 10, P.mintLeaf], [11, 7, 13, P.iceCube], [6, 7, 9, P.iceCube],
  ]);
  return c;
}

function sculptAutumnAppleGoldenCider(ctx = {}) {
  const c = createTavernVoxelCollector(22, 17, 20, ctx);
  c.addBox(3, 0, 4, 19, 2, 16, P.walnutDeep, 'vessel', 'rack_base');
  c.addBox(5, 2, 5, 8, 5, 14, P.walnutWarm, 'vessel', 'saddle_west');
  c.addBox(13, 2, 5, 16, 5, 14, P.walnutWarm, 'vessel', 'saddle_east');
  c.addBox(4, 4, 6, 17, 12, 13, P.oakAmber, 'vessel', 'cider_cask_core');
  c.addBox(5, 5, 5, 16, 11, 14, P.oakPale, 'vessel', 'cider_cask_belly', 'wood_grain', P.oakAmber);
  c.addBox(6, 4, 5, 7, 12, 14, P.copperRed, 'vessel', 'copper_hoop_w');
  c.addBox(14, 4, 5, 15, 12, 14, P.copperRed, 'vessel', 'copper_hoop_e');
  c.addBox(10, 12, 9, 11, 14, 10, P.brassGold, 'vessel', 'top_bung_plug');
  c.addBox(17, 7, 9, 19, 8, 10, P.brassGold, 'vessel', 'east_spigot');
  c.addBox(17, 2, 8, 20, 6, 12, P.glassAmber, 'vessel', 'cider_mug');
  c.addBox(17, 6, 8, 20, 7, 12, P.ciderGold, 'food', 'golden_cider_head');
  c.addOrganicEllipsoid(5.5, 3.2, 14.2, 1.6, 1.5, 1.6, P.appleRed, 'food', 'red_orchard_apple');
  c.addBox(7, 2, 14, 10, 4, 16, P.lemonBright, 'food', 'golden_apple_slices');
  c.dabList([
    [5, 5, 14, P.herbBright], [8, 4, 15, P.herbDeep],
    [18, 7, 10, P.aleFoam], [10, 12, 8, P.ciderGold],
  ]);
  return c;
}

function sculptWinterSpicedMulledBrew(ctx = {}) {
  const c = createTavernVoxelCollector(20, 17, 20, ctx);
  c.addBox(4, 0, 4, 7, 5, 7, P.ironDark, 'vessel', 'tripod_leg_nw');
  c.addBox(13, 0, 4, 16, 5, 7, P.ironDark, 'vessel', 'tripod_leg_ne');
  c.addBox(8, 0, 13, 12, 5, 16, P.ironDark, 'vessel', 'tripod_leg_s');
  c.addDisc(1, 2, 10, 10, 5, 5, P.ironRim, 'vessel', 'ember_pan');
  c.addDisc(2, 4, 10, 10, 4, 4, P.coalBlack, 'vessel', 'charcoal_bed', 'ember_glow', P.emberRed);
  c.dabList([[9, 4, 9, P.emberOrange], [11, 4, 10, P.emberYellow]], 'live_embers');
  c.addLatheVessel({
    cx: 10, cz: 10, y0: 4, yRim: 12,
    rxFoot: 5, rzFoot: 5, rxBelly: 7, rzBelly: 7, rxRim: 7, rzRim: 7,
    wallThickness: 1, footHex: P.copperRed, bodyHex: P.copperRed, rimHex: P.copperBright,
    wellFloorY: 6, liquidY: 11, liquidHex: P.mulledClaret, liquidSwirlHex: P.burgundyWine,
    partTag: 'copper_mulled_kettle',
  });
  c.addBox(2, 9, 8, 4, 11, 12, P.brassGold, 'vessel', 'kettle_ear_w');
  c.addBox(16, 9, 8, 18, 11, 12, P.brassGold, 'vessel', 'kettle_ear_e');
  c.addBox(7, 11, 8, 10, 12, 11, P.orangePeel, 'food', 'floating_orange_wheel');
  c.addBox(11, 11, 9, 14, 12, 10, P.ryeDark, 'food', 'cinnamon_quills');
  c.addBox(12, 11, 11, 15, 14, 13, P.porcelainPure, 'vessel', 'ladle_handle');
  c.dabList([
    [8, 12, 9, P.lemonBright], [10, 11, 12, P.charBark],
    [9, 11, 7, P.appleRed], [7, 11, 11, P.crumbCream],
  ]);
  return c;
}

function sculptOakAgedDarkStout(ctx = {}) {
  const c = createTavernVoxelCollector(22, 18, 20, ctx);
  c.addBox(3, 0, 4, 19, 2, 16, P.walnutDeep, 'vessel', 'cellar_skid');
  c.addBox(14, 2, 7, 18, 3, 13, P.steelGrey, 'vessel', 'iron_drip_grate');
  c.addLatheVessel({
    cx: 8, cz: 10, y0: 2, yRim: 15,
    rxFoot: 4, rzFoot: 4, rxBelly: 5, rzBelly: 5, rxRim: 5, rzRim: 5,
    wallThickness: 1, footHex: P.ironDark, bodyHex: P.walnutWarm,
    bandHex: P.ironRim, rimHex: P.ironDark,
    wellFloorY: 4, liquidY: 14, liquidHex: P.walnutDeep,
    partTag: 'charred_oak_stout_keg',
  });
  c.addBox(13, 8, 9, 15, 10, 11, P.brassGold, 'vessel', 'stout_tap_valve');
  c.addBox(14, 3, 8, 18, 9, 12, P.oakAmber, 'vessel', 'stout_stein_wall');
  c.addBox(18, 4, 9, 19, 8, 11, P.pewterBody, 'vessel', 'stein_strap_handle');
  c.addBox(15, 8, 9, 17, 9, 11, P.stoutBlack, 'food', 'dark_stout_liquor');
  c.addOrganicEllipsoid(16.0, 10.0, 10.0, 2.2, 1.3, 2.2, P.aleFoam, 'food', 'creamy_stout_head', P.crumbCream);
  c.addBox(6, 14, 8, 10, 16, 12, P.ryeDark, 'food', 'roasted_malt_pile');
  c.dabList([
    [15, 11, 10, P.crumbCream], [17, 8, 12, P.aleFoam],
    [8, 16, 10, P.ryeCrumb], [7, 14, 12, P.brassPale],
  ]);
  return c;
}

function sculptBrookHoneySweetMead(ctx = {}) {
  const c = createTavernVoxelCollector(20, 18, 20, ctx);
  c.addDisc(0, 2, 10, 10, 8, 7, P.oakPale, 'vessel', 'beech_board', 'wood_grain', P.oakAmber);
  c.addLatheVessel({
    cx: 8, cz: 10, y0: 2, yRim: 11,
    rxFoot: 3, rzFoot: 3, rxBelly: 4, rzBelly: 4, rxRim: 3, rzRim: 3,
    wallThickness: 1, footHex: P.clayTerracotta, bodyHex: P.meadHoney,
    bandHex: P.glassAmber, rimHex: P.brassGold,
    wellFloorY: 3, liquidY: 11, liquidHex: P.meadHoney,
    partTag: 'honey_mead_flagon',
  });
  c.addBox(7, 11, 9, 10, 14, 12, P.glassClear, 'vessel', 'flagon_neck');
  c.addBox(5, 7, 10, 7, 13, 11, P.wickerTan, 'vessel', 'braided_cord_handle');
  c.addBox(8, 14, 10, 9, 16, 11, P.waxCrimson, 'vessel', 'beeswax_stopper');
  c.addBox(13, 2, 6, 17, 3, 10, P.porcelainPure, 'vessel', 'honeycomb_saucer');
  c.addBox(14, 3, 7, 17, 6, 9, P.custardGold, 'food', 'honeycomb_wedge', 'crust_score', P.caramelTop);
  c.addBox(13, 2, 11, 16, 6, 14, P.brassPale, 'vessel', 'mead_goblet');
  c.addBox(13, 6, 11, 16, 7, 14, P.elderflowerPale, 'food', 'mead_pour');
  c.dabList([
    [15, 6, 8, P.meadHoney], [16, 3, 9, P.meadHoney],
    [14, 7, 12, P.osmanthusGold], [12, 2, 8, P.herbBright],
  ]);
  return c;
}

function sculptTangerinePeelYellowWine(ctx = {}) {
  const c = createTavernVoxelCollector(20, 18, 20, ctx);
  c.addDisc(0, 2, 9, 10, 6, 6, P.wickerTan, 'vessel', 'straw_jar_nest', 'stave_band', P.wickerLight);
  c.addLatheVessel({
    cx: 9, cz: 10, y0: 2, yRim: 13,
    rxFoot: 5, rzFoot: 5, rxBelly: 6, rzBelly: 6, rxRim: 4, rzRim: 4,
    wallThickness: 1, footHex: P.clayDark, bodyHex: P.clayTerracotta,
    bandHex: P.clayDark, rimHex: P.clayDark,
    wellFloorY: 4, liquidY: 12, liquidHex: P.yellowWineAmber,
    partTag: 'yellow_wine_jar',
  });
  c.addBox(7, 7, 15, 11, 10, 16, P.brassGold, 'vessel', 'emblem_plaque');
  c.addDisc(13, 15, 9, 10, 5, 5, P.waxCrimson, 'vessel', 'crimson_cloth_cover');
  c.addBox(8, 15, 9, 10, 17, 11, P.linenCream, 'vessel', 'clay_seal_knot');
  c.addBox(14, 0, 7, 19, 2, 15, P.walnutDeep, 'vessel', 'side_mat');
  c.addBox(14, 2, 8, 18, 5, 12, P.celadonSoft, 'vessel', 'celadon_wine_bowl');
  c.addBox(15, 4, 9, 17, 5, 11, P.yellowWineAmber, 'food', 'amber_yellow_wine');
  c.addBox(15, 2, 12, 18, 4, 15, P.orangePeel, 'food', 'aged_tangerine_peel');
  c.dabList([
    [9, 8, 16, P.waxCrimson], [16, 5, 10, P.orangePeel],
    [17, 4, 13, P.caramelTop], [14, 2, 13, P.herbDeep],
  ]);
  return c;
}

function sculptOrchardBrandyDecanter(ctx = {}) {
  const c = createTavernVoxelCollector(20, 18, 18, ctx);
  c.addPlatterBoard({
    x0: 2, x1: 18, z0: 3, z1: 15, y0: 0, thickness: 2, rimHeight: 1, chamfer: 1,
    deckHex: P.walnutDeep, rimHex: P.brassGold, grainHex: P.walnutWarm, partTag: 'gallery_tray',
  });
  c.addLatheVessel({
    cx: 8, cz: 9, y0: 2, yRim: 11,
    rxFoot: 3, rzFoot: 3, rxBelly: 4, rzBelly: 4, rxRim: 3, rzRim: 3,
    wallThickness: 1, footHex: P.brandyCognac, bodyHex: P.brandyCognac,
    bandHex: P.yellowWineAmber, rimHex: P.glassClear,
    wellFloorY: 3, liquidY: 11, liquidHex: P.glassClear,
    partTag: 'crystal_brandy_decanter',
  });
  c.addBox(7, 11, 8, 10, 14, 11, P.glassClear, 'vessel', 'decanter_neck');
  c.addBox(7, 12, 8, 10, 13, 11, P.brassPale, 'vessel', 'label_collar');
  c.addBox(7, 14, 8, 10, 16, 11, P.iceCube, 'vessel', 'faceted_crystal_stopper');
  c.addBox(13, 2, 5, 16, 6, 8, P.glassClear, 'vessel', 'snifter_glass');
  c.addBox(13, 3, 5, 16, 5, 8, P.brandyCognac, 'food', 'snifter_pour');
  c.addBox(13, 2, 10, 16, 4, 13, P.porcelainPure, 'vessel', 'fruit_saucer');
  c.addOrganicEllipsoid(14.8, 5.0, 11.2, 1.5, 1.3, 1.4, P.custardGold, 'food', 'sliced_orchard_pear');
  c.dabList([
    [13, 4, 12, P.appleRed], [15, 4, 12, P.orangePeel], [14, 6, 11, P.herbBright],
  ]);
  return c;
}

// ============================================================================
// Group 3: 烘焙糕点 (7 items)
// ============================================================================

function sculptWalnutRyeHearthLoaf(ctx = {}) {
  const c = createTavernVoxelCollector(22, 13, 18, ctx);
  c.addPlatterBoard({
    x0: 2, x1: 19, z0: 3, z1: 15, y0: 0, thickness: 2, rimHeight: 0, chamfer: 1,
    deckHex: P.oakAmber, rimHex: P.walnutWarm, grainHex: P.walnutDeep, partTag: 'oak_breadboard',
  });
  c.addBox(19, 0, 7, 21, 2, 11, P.walnutDeep, 'vessel', 'board_paddle_handle');
  c.addDisc(2, 3, 9.5, 9.0, 6, 5, P.linenCream, 'vessel', 'flour_linen_cloth');
  c.addOrganicEllipsoid(8.5, 5.6, 9.0, 4.6, 3.4, 4.2, P.ryeDark, 'food', 'rye_loaf_dome', P.ryeCrumb);
  // Sliced face & leaning walnut-studded rye slice
  c.addBox(11, 3, 6, 13, 8, 12, P.ryeCrumb, 'food', 'loaf_cut_crumb');
  c.addShingledSlice({
    xStart: 13, yBase: 3, zStart: 6, lenX: 2, widthZ: 6, thicknessY: 4,
    skewXPerZ: 0.25, archY: 0.6, mainHex: P.ryeCrumb, edgeHex: P.ryeDark, marbleHex: P.almondSlice,
    partTag: 'leaning_rye_slice',
  });
  c.addBox(15, 2, 4, 18, 5, 7, P.porcelainPure, 'vessel', 'butter_crock');
  c.addBox(16, 5, 5, 17, 6, 6, P.butterPat, 'food', 'cultured_butter');
  c.addBox(15, 2, 11, 18, 3, 13, P.steelGrey, 'vessel', 'bread_knife_blade');
  c.dabList([
    [13, 6, 8, P.walnutKernel], [14, 5, 10, P.walnutKernel],
    [8, 9, 9, P.linenCream], [9, 9, 8, P.sesameToast], [16, 2, 13, P.herbBright],
  ]);
  return c;
}

function sculptButterFlakyCroissant(ctx = {}) {
  const c = createTavernVoxelCollector(20, 13, 18, ctx);
  c.addPlatterBoard({
    x0: 2, x1: 18, z0: 3, z1: 15, y0: 0, thickness: 2, rimHeight: 1, chamfer: 1,
    deckHex: P.porcelainPure, rimHex: P.wickerTan, grainHex: P.oakAmber, partTag: 'wicker_porcelain_tray',
  });
  c.addDisc(2, 3, 9.0, 9.0, 5, 4, P.linenCream, 'vessel', 'folded_napkin');
  // Two curved crescent laminated croissants
  c.addCurvedSpine([
    { x: 5.0, y: 4.0, z: 8.5, r: 1.15, color: P.pastryFlake },
    { x: 8.0, y: 5.4, z: 6.5, r: 1.8, color: P.croissantGold },
    { x: 11.2, y: 4.0, z: 8.5, r: 1.15, color: P.pastryFlake },
  ], 'food', 'crescent_croissant_a', { stepsPerSeg: 4 });
  c.addCurvedSpine([
    { x: 6.5, y: 4.0, z: 12.5, r: 1.15, color: P.pastryFlake },
    { x: 9.8, y: 5.2, z: 10.5, r: 1.75, color: P.croissantGold },
    { x: 13.0, y: 4.0, z: 12.5, r: 1.15, color: P.pastryFlake },
  ], 'food', 'crescent_croissant_b', { stepsPerSeg: 4 });
  c.addBox(14, 2, 5, 17, 5, 8, P.porcelainShadow, 'vessel', 'jam_pot');
  c.addBox(15, 5, 6, 16, 6, 7, P.waxCrimson, 'food', 'raspberry_jam');
  c.addBox(14, 2, 10, 16, 4, 12, P.butterPat, 'food', 'butter_curl');
  c.dabList([
    [8, 7, 6, P.roastAmber], [10, 7, 10, P.roastAmber],
    [9, 6, 7, P.crumbCream], [15, 6, 6, P.mintLeaf],
  ]);
  return c;
}

function sculptBlueberryCreamCheesePie(ctx = {}) {
  const c = createTavernVoxelCollector(20, 13, 20, ctx);
  c.addLatheVessel({
    cx: 10, cz: 10, y0: 0, yRim: 6,
    rxFoot: 7, rzFoot: 7, rxBelly: 8, rzBelly: 8, rxRim: 8, rzRim: 8,
    wallThickness: 1, footHex: P.porcelainShadow, bodyHex: P.porcelainPure, rimHex: P.croissantGold,
    wellFloorY: 2, liquidY: 6, liquidHex: P.crumbCream, liquidSwirlHex: P.cheesePaste,
    partTag: 'fluted_pie_dish',
  });
  c.addDisc(6, 8, 10, 10, 6, 6, P.blueberryIndigo, 'food', 'blueberry_compote', 'broth_swirl', P.burgundyWine);
  c.addBox(5, 8, 8, 15, 9, 9, P.pastryFlake, 'food', 'lattice_strip_x1');
  c.addBox(5, 8, 11, 15, 9, 12, P.pastryFlake, 'food', 'lattice_strip_x2');
  c.addBox(8, 8, 5, 9, 9, 15, P.croissantGold, 'food', 'lattice_strip_z1');
  c.addBox(11, 8, 5, 12, 9, 15, P.croissantGold, 'food', 'lattice_strip_z2');
  // Cut wedge corner revealing layered cream-cheese interior
  c.addBox(11, 4, 11, 15, 7, 15, P.cheesePaste, 'food', 'exposed_cheese_wedge');
  c.dabList([
    [10, 9, 10, P.mintLeaf], [9, 9, 10, P.herbDeep],
    [7, 8, 7, P.riceCakeSnow], [13, 8, 7, P.riceCakeSnow], [7, 8, 13, P.appleRed],
  ]);
  return c;
}

function sculptCaramelBakedCustard(ctx = {}) {
  const c = createTavernVoxelCollector(20, 13, 20, ctx);
  c.addLatheVessel({
    cx: 10, cz: 10, y0: 0, yRim: 3,
    rxFoot: 6, rzFoot: 6, rxBelly: 8, rzBelly: 8, rxRim: 8, rzRim: 8,
    wallThickness: 1, footHex: P.porcelainShadow, bodyHex: P.porcelainPure, rimHex: P.brassGold,
    wellFloorY: 1, liquidY: 3, liquidHex: P.meadHoney, liquidSwirlHex: P.caramelTop,
    partTag: 'gilded_dessert_saucer',
  });
  c.addBox(5, 3, 14, 13, 4, 15, P.pewterLight, 'vessel', 'silver_dessert_spoon');
  c.addBox(13, 3, 14, 15, 4, 16, P.pewterBody, 'vessel', 'spoon_bowl');
  // Silky molded flan dome with dark burnt-caramel crown & cream rosette
  c.addDisc(3, 7, 10, 9, 5, 5, P.custardGold, 'food', 'custard_flan_lower');
  c.addDisc(7, 9, 10, 9, 4, 4, P.cheesePaste, 'food', 'custard_flan_upper');
  c.addDisc(9, 10, 10, 9, 3, 3, P.caramelTop, 'food', 'burnt_caramel_crown');
  c.dabList([
    [10, 10, 9, P.riceCakeSnow], [10, 11, 9, P.appleRed], [11, 10, 9, P.mintLeaf],
    [6, 7, 9, P.caramelTop], [13, 7, 9, P.caramelTop], [10, 7, 12, P.caramelTop],
  ]);
  return c;
}

function sculptSesameCrispBiscuitBasket(ctx = {}) {
  const c = createTavernVoxelCollector(20, 14, 20, ctx);
  c.addLatheVessel({
    cx: 10, cz: 10, y0: 0, yRim: 6,
    rxFoot: 6, rzFoot: 6, rxBelly: 8, rzBelly: 8, rxRim: 8, rzRim: 8,
    wallThickness: 1, footHex: P.oakAmber, bodyHex: P.wickerTan,
    bandHex: P.wickerLight, rimHex: P.wickerLight,
    wellFloorY: 2, liquidY: 5, liquidHex: P.linenCream, liquidSwirlHex: P.appleRed,
    partTag: 'willow_biscuit_basket',
  });
  c.addBox(1, 4, 8, 3, 6, 12, P.wickerLight, 'vessel', 'basket_ear_w');
  c.addBox(17, 4, 8, 19, 6, 12, P.wickerLight, 'vessel', 'basket_ear_e');
  // Three fanned upright crisp golden sesame flatbread biscuits
  c.addBox(5, 5, 6, 15, 10, 8, P.sesameToast, 'food', 'biscuit_row_n', 'crust_score', P.riceCakeSnow);
  c.addBox(6, 5, 9, 14, 12, 11, P.croissantGold, 'food', 'biscuit_row_mid', 'crust_score', P.coalBlack);
  c.addBox(5, 5, 12, 15, 10, 14, P.pastryFlake, 'food', 'biscuit_row_s', 'crust_score', P.caramelTop);
  c.dabList([
    [8, 12, 10, P.riceCakeSnow], [11, 12, 10, P.coalBlack],
    [9, 10, 7, P.coalBlack], [12, 10, 13, P.riceCakeSnow],
    [7, 10, 13, P.herbBright], [13, 10, 7, P.herbBright],
  ]);
  return c;
}

function sculptHoneyAlmondSpongeCake(ctx = {}) {
  const c = createTavernVoxelCollector(20, 14, 20, ctx);
  c.addDisc(0, 2, 10, 10, 4, 4, P.porcelainShadow, 'vessel', 'pedestal_foot');
  c.addBox(8, 2, 8, 12, 4, 12, P.celadonSoft, 'vessel', 'pedestal_stem');
  c.addDisc(4, 5, 10, 10, 8, 8, P.porcelainPure, 'vessel', 'cake_plate_deck');
  // Two-layer golden honey sponge cake with buttercream seam & toasted almond glaze crown
  c.addDisc(5, 8, 10, 10, 6, 6, P.croissantGold, 'food', 'sponge_tier_lower');
  c.addDisc(8, 9, 10, 10, 6, 6, P.creamSauce, 'food', 'honey_cream_seam');
  c.addDisc(9, 11, 10, 10, 6, 6, P.custardGold, 'food', 'sponge_tier_upper');
  c.addDisc(11, 12, 10, 10, 5, 5, P.meadHoney, 'food', 'wild_honey_glaze', 'crust_score', P.almondSlice);
  c.addBox(9, 12, 9, 11, 13, 11, P.orangePeel, 'food', 'candied_orange_crown');
  c.dabList([
    [8, 12, 8, P.almondSlice], [10, 12, 9, P.orangePeel], [12, 12, 8, P.almondSlice],
    [9, 12, 11, P.osmanthusGold], [10, 12, 10, P.herbBright], [11, 12, 12, P.almondSlice],
  ]);
  return c;
}

function sculptOsmanthusSteamedRiceCakes(ctx = {}) {
  const c = createTavernVoxelCollector(20, 13, 20, ctx);
  c.addPlatterBoard({
    x0: 2, x1: 18, z0: 2, z1: 18, y0: 0, thickness: 2, rimHeight: 1, chamfer: 1,
    deckHex: P.celadonSoft, rimHex: P.walnutDeep, grainHex: P.jadeGreen, partTag: 'jade_celadon_tray',
  });
  c.addDisc(2, 3, 10, 10, 6, 6, P.herbDeep, 'food', 'bamboo_leaf_mat');
  // Six snow-white steamed rice squares with lotus-paste seam & golden osmanthus syrup
  for (const [bx, bz] of [[5, 5], [11, 5], [5, 11], [11, 11]]) {
    c.addBox(bx, 3, bz, bx + 4, 6, bz + 4, P.riceCakeSnow, 'food', 'rice_cake_base');
    c.addBox(bx, 4, bz, bx + 4, 5, bz + 4, P.crumbCream, 'food', 'lotus_paste_seam');
  }
  c.addBox(7, 6, 7, 13, 9, 13, P.riceCakeSnow, 'food', 'rice_cake_top_pair');
  c.addBox(7, 7, 7, 13, 8, 13, P.crumbCream, 'food', 'lotus_paste_top');
  c.dabList([
    [8, 9, 9, P.osmanthusGold], [10, 9, 10, P.meadHoney], [11, 9, 11, P.osmanthusGold],
    [9, 9, 11, P.lemonBright], [6, 6, 6, P.osmanthusGold], [13, 6, 6, P.meadHoney],
    [6, 6, 13, P.osmanthusGold], [10, 3, 10, P.herbBright],
  ]);
  return c;
}

// ============================================================================
// Group 4: 奶酪熟肉与茶具/餐台组合 (7 items)
// ============================================================================

function sculptWaxSealedAgedCheeseWheel(ctx = {}) {
  const c = createTavernVoxelCollector(22, 13, 20, ctx);
  c.addDisc(0, 2, 11, 10, 9, 8, P.walnutDeep, 'vessel', 'cellar_oak_base');
  c.addDisc(2, 3, 11, 10, 8, 7, P.oakAmber, 'vessel', 'cellar_oak_top', 'wood_grain', P.oakPale);
  // Crimson beeswax-sealed aged cheese wheel with carved wedge revealing golden crystalline paste
  c.addDisc(3, 10, 9, 9, 5, 5, P.waxCrimson, 'food', 'crimson_wax_wheel');
  c.carveBox(9, 3, 9, 15, 10, 15);
  c.addBox(9, 3, 9, 13, 9, 13, P.cheeseAged, 'food', 'aged_paste_cutaway', 'meat_marble', P.cheesePaste);
  // Sliced triangular cheese wedge + steel cheese cleaver + purple grapes & walnuts
  c.addShingledSlice({
    xStart: 14, yBase: 3, zStart: 10, lenX: 3, widthZ: 4, thicknessY: 3,
    skewXPerZ: 0.3, archY: 0.4, mainHex: P.cheesePaste, edgeHex: P.waxCrimson,
    partTag: 'sliced_cheese_wedge',
  });
  c.addBox(14, 3, 5, 17, 4, 7, P.steelGrey, 'vessel', 'cheese_cleaver_blade');
  c.addBox(17, 3, 5, 19, 4, 6, P.walnutWarm, 'vessel', 'cleaver_grip');
  c.addOrganicEllipsoid(6.5, 4.2, 14.5, 1.8, 1.3, 1.5, P.blueberryIndigo, 'food', 'grape_cluster');
  c.dabList([
    [8, 10, 8, P.brassGold], [6, 5, 14, P.herbBright],
    [12, 3, 14, P.walnutKernel], [13, 3, 14, P.crumbCream],
  ]);
  return c;
}

function sculptSmokedCuredHamStand(ctx = {}) {
  const c = createTavernVoxelCollector(24, 16, 16, ctx);
  c.addPlatterBoard({
    x0: 2, x1: 22, z0: 3, z1: 13, y0: 0, thickness: 2, rimHeight: 1, chamfer: 1,
    deckHex: P.oakAmber, rimHex: P.walnutDeep, grainHex: P.walnutWarm, partTag: 'jamonero_plinth',
  });
  c.addBox(4, 2, 7, 6, 7, 9, P.ironDark, 'vessel', 'front_v_cradle');
  c.addBox(18, 2, 7, 20, 13, 9, P.ironDark, 'vessel', 'rear_clamp_pillar');
  c.addBox(17, 11, 6, 21, 13, 10, P.brassGold, 'vessel', 'brass_screw_collar');
  // Curved dry-cured acorn ham leg sweeping upward into brass hock clamp + ruby marbled saddle
  c.addCurvedSpine([
    { x: 6.5, y: 6.8, z: 8.0, rx: 2.8, ry: 2.2, rz: 2.6, color: P.charBark },
    { x: 11.5, y: 8.5, z: 8.0, rx: 2.6, ry: 2.1, rz: 2.2, color: P.braiseMahogany },
    { x: 16.2, y: 10.5, z: 8.0, rx: 1.4, ry: 1.3, rz: 1.3, color: P.roastAmber },
    { x: 18.5, y: 11.5, z: 8.0, rx: 1.1, ry: 1.1, rz: 1.1, color: P.boneWhite },
  ], 'food', 'cured_ham_leg', { stepsPerSeg: 4 });
  c.addOrganicEllipsoid(11.2, 10.2, 8.0, 2.8, 1.0, 1.8, P.hamCrimson, 'food', 'carved_ruby_saddle', P.fatMarble);
  c.addBox(8, 2, 5, 14, 3, 11, P.meatRosy, 'food', 'shaved_ham_ribbons', 'sear_stripes', P.hamCrimson);
  c.addBox(14, 2, 5, 18, 3, 6, P.pewterLight, 'vessel', 'slicing_knife');
  c.dabList([
    [11, 11, 8, P.fatMarble], [7, 2, 10, P.oliveGreen], [15, 2, 10, P.herbBright],
  ]);
  return c;
}

function sculptAirDriedSausageBoard(ctx = {}) {
  const c = createTavernVoxelCollector(24, 12, 18, ctx);
  c.addPlatterBoard({
    x0: 2, x1: 20, z0: 3, z1: 15, y0: 0, thickness: 2, rimHeight: 0, chamfer: 1,
    deckHex: P.oakAmber, rimHex: P.walnutWarm, grainHex: P.walnutDeep, partTag: 'charcuterie_board',
  });
  c.addBox(20, 0, 7, 23, 2, 11, P.walnutDeep, 'vessel', 'paddle_grip');
  c.addBox(21, 2, 8, 22, 3, 10, P.brassGold, 'vessel', 'hang_stud');
  // White-dusted dry salami log + shingled ruby salami & paprika chorizo medallions
  c.addCurvedSpine([
    { x: 5.0, y: 3.2, z: 5.5, r: 1.4, color: P.sausageRust },
    { x: 9.0, y: 3.3, z: 5.5, r: 1.5, color: P.porcelainShadow },
    { x: 12.5, y: 3.2, z: 5.8, r: 1.4, color: P.sausageRust },
  ], 'food', 'dry_salami_log', { stepsPerSeg: 3 });
  for (let i = 0; i < 3; i += 1) {
    c.addShingledSlice({
      xStart: 5 + i * 3, yBase: 2, zStart: 8, lenX: 2, widthZ: 3, thicknessY: 2,
      skewXPerZ: 0.35, archY: 0.5, mainHex: P.hamCrimson, edgeHex: P.sausageRust, marbleHex: P.fatMarble,
      partTag: `salami_slice_${i + 1}`,
    });
  }
  c.addBox(5, 2, 11, 13, 4, 13, P.sausageRust, 'food', 'spiced_chorizo_row', 'sear_stripes', P.chiliFlake);
  c.addBox(15, 2, 4, 18, 5, 8, P.porcelainPure, 'vessel', 'mustard_cup');
  c.addBox(16, 5, 5, 17, 6, 7, P.custardGold, 'food', 'grain_mustard');
  c.addBox(15, 2, 9, 19, 4, 13, P.ryeCrumb, 'food', 'crisp_crackers', 'crust_score', P.sesameToast);
  c.dabList([
    [13, 2, 6, P.oliveGreen], [14, 2, 7, P.oliveBlack],
    [10, 4, 12, P.herbBright], [17, 4, 11, P.herbDeep],
  ]);
  return c;
}

function sculptBrinedOliveMezzeDish(ctx = {}) {
  const c = createTavernVoxelCollector(20, 12, 20, ctx);
  c.addDisc(0, 1, 10, 10, 8, 8, P.walnutWarm, 'vessel', 'olive_wood_mat');
  c.addLatheVessel({
    cx: 10, cz: 10, y0: 1, yRim: 5,
    rxFoot: 7, rzFoot: 7, rxBelly: 8, rzBelly: 8, rxRim: 8, rzRim: 8,
    wallThickness: 1, footHex: P.clayTerracotta, bodyHex: P.clayTerracotta, rimHex: P.porcelainPure,
    wellFloorY: 2, liquidY: 4, liquidHex: P.porcelainPure,
    partTag: 'mezze_outer_dish',
  });
  c.addBox(9, 4, 3, 11, 6, 17, P.porcelainShadow, 'vessel', 'center_divider_rib');
  c.addBox(11, 4, 9, 17, 6, 11, P.porcelainShadow, 'vessel', 'east_divider_rib');
  // Three distinct Mediterranean wells: green/black olives, herb-oil sheep feta cubes, roasted red peppers
  c.addOrganicEllipsoid(6.5, 5.2, 10.0, 2.2, 1.5, 3.6, P.oliveGreen, 'food', 'green_olives_mound', P.oliveBlack);
  c.addBox(11, 4, 5, 15, 7, 9, P.cheesePaste, 'food', 'feta_cubes', 'crust_score', P.porcelainPure);
  c.addOrganicEllipsoid(13.2, 5.2, 13.2, 2.0, 1.5, 2.0, P.appleRed, 'food', 'roasted_red_peppers', P.ciderGold);
  c.dabList([
    [6, 7, 9, P.oliveBlack], [7, 7, 11, P.lemonBright], [6, 7, 12, P.herbBright],
    [13, 7, 7, P.herbDeep], [12, 7, 8, P.ciderGold],
    [13, 7, 13, P.garlicClove], [10, 6, 10, P.brassGold],
  ]);
  return c;
}

function sculptWhitePorcelainTeaService(ctx = {}) {
  const c = createTavernVoxelCollector(22, 14, 18, ctx);
  c.addPlatterBoard({
    x0: 2, x1: 20, z0: 3, z1: 15, y0: 0, thickness: 2, rimHeight: 1, chamfer: 1,
    deckHex: P.oakAmber, rimHex: P.walnutDeep, grainHex: P.walnutWarm, partTag: 'gongfu_tea_tray',
  });
  c.dabList([
    [2, 3, 3, P.jadeGreen], [19, 3, 3, P.jadeGreen],
    [2, 3, 14, P.jadeGreen], [19, 3, 14, P.jadeGreen],
  ], 'jade_corner_inlays');
  // White Dehua porcelain gongfu teapot with arched handle & gold finial
  c.addLatheVessel({
    cx: 7, cz: 7, y0: 2, yRim: 8,
    rxFoot: 3, rzFoot: 3, rxBelly: 3, rzBelly: 3, rxRim: 3, rzRim: 3,
    wallThickness: 1, footHex: P.porcelainShadow, bodyHex: P.porcelainPure, rimHex: P.porcelainPure,
    wellFloorY: 3, liquidY: 7, liquidHex: P.teaLiquor,
    partTag: 'white_porcelain_teapot',
  });
  c.addBox(4, 8, 4, 10, 9, 10, P.porcelainShadow, 'vessel', 'teapot_lid');
  c.addBox(6, 9, 6, 8, 11, 8, P.brassGold, 'vessel', 'teapot_gold_finial');
  c.addBox(3, 4, 6, 4, 7, 8, P.porcelainShadow, 'vessel', 'teapot_handle');
  c.addBox(10, 5, 6, 11, 7, 8, P.porcelainPure, 'vessel', 'teapot_spout');
  // Glass fairness pitcher with amber oolong tea + celadon tea caddy + three tasting cups
  c.addBox(12, 2, 5, 15, 7, 8, P.glassClear, 'vessel', 'fairness_pitcher');
  c.addBox(12, 3, 5, 15, 6, 8, P.teaLiquor, 'food', 'amber_tea_liquor');
  c.addBox(16, 2, 5, 19, 7, 8, P.celadonSoft, 'vessel', 'celadon_tea_caddy');
  c.addBox(17, 7, 6, 18, 8, 7, P.walnutWarm, 'vessel', 'caddy_wood_cap');
  for (const tx of [7, 11, 15]) {
    c.addBox(tx, 2, 11, tx + 2, 4, 13, P.porcelainPure, 'vessel', 'tasting_cup');
    c.dab(tx, 4, 11, P.teaLiquor, 'steeping_tea');
  }
  c.dabList([[13, 7, 6, P.osmanthusGold], [5, 2, 12, P.herbBright]]);
  return c;
}

function sculptRedCopperWineWarmerSet(ctx = {}) {
  const c = createTavernVoxelCollector(22, 16, 18, ctx);
  c.addPlatterBoard({
    x0: 2, x1: 20, z0: 3, z1: 15, y0: 0, thickness: 2, rimHeight: 0, chamfer: 1,
    deckHex: P.stoneSlate, rimHex: P.ironDark, grainHex: P.ironRim, partTag: 'slate_hearth_tray',
  });
  // Pierced red-copper charcoal stove with glowing firebox + hot water bath collar
  c.addLatheVessel({
    cx: 8, cz: 9, y0: 2, yRim: 9,
    rxFoot: 4, rzFoot: 4, rxBelly: 5, rzBelly: 5, rxRim: 4, rzRim: 4,
    wallThickness: 1, footHex: P.ironDark, bodyHex: P.copperRed,
    bandHex: P.copperBright, rimHex: P.brassGold,
    wellFloorY: 4, liquidY: 8, liquidHex: P.glassClear,
    partTag: 'copper_charcoal_warmer',
  });
  c.addBox(7, 4, 13, 10, 6, 14, P.coalBlack, 'vessel', 'firebox_window', 'ember_glow', P.emberOrange);
  c.addBox(2, 6, 8, 4, 8, 10, P.brassGold, 'vessel', 'stove_lug_w');
  // Slender pewter wine ewer sitting in hot water bath + two celadon-lined copper cups
  c.addBox(7, 8, 8, 10, 12, 11, P.pewterLight, 'vessel', 'warming_ewer_belly');
  c.addBox(8, 12, 9, 9, 15, 10, P.pewterBody, 'vessel', 'warming_ewer_neck');
  c.addBox(6, 10, 9, 7, 14, 10, P.brassPale, 'vessel', 'ewer_arched_handle');
  c.addBox(15, 2, 5, 18, 5, 8, P.copperRed, 'vessel', 'copper_cup_n');
  c.addBox(15, 5, 5, 18, 6, 8, P.celadonSoft, 'vessel', 'cup_rim_n');
  c.addBox(15, 2, 10, 18, 5, 13, P.copperRed, 'vessel', 'copper_cup_s');
  c.addBox(15, 5, 10, 18, 6, 13, P.celadonSoft, 'vessel', 'cup_rim_s');
  c.addBox(16, 5, 6, 17, 6, 7, P.yellowWineAmber, 'food', 'warm_wine_n');
  c.addBox(16, 5, 11, 17, 6, 12, P.yellowWineAmber, 'food', 'warm_wine_s');
  c.dabList([
    [8, 5, 13, P.emberRed], [9, 5, 13, P.emberYellow], [8, 15, 9, P.brassGold],
  ]);
  return c;
}

function sculptWalnutTableCondimentCaddy(ctx = {}) {
  const c = createTavernVoxelCollector(22, 16, 18, ctx);
  c.addPlatterBoard({
    x0: 3, x1: 19, z0: 4, z1: 14, y0: 0, thickness: 2, rimHeight: 3, chamfer: 1,
    deckHex: P.walnutDeep, rimHex: P.walnutWarm, grainHex: P.oakAmber, partTag: 'walnut_caddy_box',
  });
  c.addBox(10, 2, 5, 12, 13, 13, P.walnutDeep, 'vessel', 'center_divider_post');
  c.addBox(8, 13, 8, 14, 14, 10, P.brassGold, 'vessel', 'brass_carry_bar');
  // Emerald olive-oil cruet + ruby wine-vinegar cruet + porcelain salt, pepper mill, mustard & napkins
  c.addBox(5, 2, 6, 9, 9, 9, P.glassEmerald, 'vessel', 'olive_oil_cruet');
  c.addBox(6, 3, 6, 8, 8, 7, P.ciderGold, 'food', 'golden_olive_oil');
  c.addBox(6, 9, 7, 8, 12, 8, P.brassPale, 'vessel', 'oil_pour_spout');
  c.addBox(5, 2, 10, 9, 8, 13, P.burgundyWine, 'food', 'red_wine_vinegar');
  c.addBox(6, 8, 11, 8, 11, 12, P.glassClear, 'vessel', 'vinegar_neck');
  c.addBox(13, 2, 6, 15, 8, 8, P.porcelainPure, 'vessel', 'salt_shaker');
  c.addBox(13, 8, 6, 15, 9, 8, P.pewterLight, 'vessel', 'salt_cap');
  c.addBox(16, 2, 6, 18, 8, 8, P.ironRim, 'vessel', 'pepper_mill');
  c.addBox(13, 2, 10, 15, 6, 12, P.clayTerracotta, 'vessel', 'mustard_jar');
  c.addBox(16, 2, 9, 18, 8, 13, P.linenCream, 'vessel', 'folded_table_napkins');
  c.dabList([
    [7, 11, 11, P.wickerTan], [14, 6, 11, P.custardGold],
    [17, 8, 7, P.brassGold], [17, 8, 11, P.appleRed],
  ]);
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
