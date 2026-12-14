/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/feastSculptRecipes.js
 * 32 V2 high-relief 3D micro-voxel culinary & camp-cookware sculpt recipes for
 * `pack_c6_camp_feasts_and_tavern_dishes` (Resculpt Wave R2).
 *
 * Every recipe sculpts:
 *   1. True hollow-rimmed / footed tableware, hearth stove, or chamfered platter board + utensil
 *   2. Organic curved / diagonally shingled protein, pastry, or simmered stew anatomy
 *   3. Multi-tone glaze, fat marbling, citrus segments, herb sprigs, and Baked Vertex AO crevices
 *   4. 100% 6-connected grounded geometry (`floatingVoxelsPruned === 0`, `950..2,250v`, `1 DC`)
 */

import { FEAST_PALETTE as P, createFeastVoxelCollector } from './feastVoxelMesher.js';

export const FEAST_RECIPE_MAP = Object.freeze({
  /* ==========================================================================
   * Group 1: 营地大锅、烤架与酒具 (8 items)
   * ======================================================================== */

  // 1. 黑铁大锅 (0.022m)
  c6_feast_cast_iron_camp_cauldron(ctx = {}) {
    const c = createFeastVoxelCollector(20, 18, 20, ctx);
    c.addDisc(0, 2, 10, 10, 7, 7, P.stoneHearth, 'vessel', 'hearth_stones');
    c.addDisc(1, 3, 10, 10, 5, 5, P.charcoalBlack, 'vessel', 'charcoal_bed', 'ember_glow', P.emberOrange);
    c.dabList([[8, 3, 9, P.emberGold], [11, 3, 11, P.emberCrimson], [10, 3, 8, P.emberGold]]);
    c.addBox(5, 2, 5, 7, 5, 7, P.castIronDark, 'vessel', 'iron_leg_nw');
    c.addBox(13, 2, 5, 15, 5, 7, P.castIronDark, 'vessel', 'iron_leg_ne');
    c.addBox(9, 2, 13, 11, 5, 15, P.castIronDark, 'vessel', 'iron_leg_s');
    c.addLatheVessel({
      cx: 10, cz: 10, y0: 4, yRim: 12,
      rxFoot: 5, rzFoot: 5, rxBelly: 6, rzBelly: 6, rxRim: 7, rzRim: 7,
      wallThickness: 1, footHex: P.castIronDark, bodyHex: P.castIronDark,
      bandHex: P.castIronRim, rimHex: P.wroughtSteel,
      wellFloorY: 6, liquidY: 11, liquidHex: P.goldenBroth, liquidSwirlHex: P.creamBroth,
      partTag: 'iron_cauldron',
    });
    c.addBox(2, 9, 9, 4, 11, 11, P.wroughtSteel, 'vessel', 'lug_ear_l');
    c.addBox(16, 9, 9, 18, 11, 11, P.wroughtSteel, 'vessel', 'lug_ear_r');
    // Wooden ladle + simmering marrow shank, braised brisket & carrots
    c.addBox(12, 11, 11, 16, 13, 13, P.oakWarm, 'vessel', 'wooden_ladle');
    c.addOrganicEllipsoid(8.5, 11.2, 9.0, 2.0, 1.5, 1.8, P.roastBrown, 'food', 'braised_shank', P.crispySkinAmber);
    c.addOrganicEllipsoid(11.8, 11.0, 10.8, 1.8, 1.3, 1.6, P.meatRuby, 'food', 'tender_brisket', P.roastBrown);
    c.addBox(8, 11, 10, 10, 14, 12, P.boneIvory, 'food', 'marrow_bone');
    c.addBox(11, 11, 7, 13, 12, 9, P.carrotOrange, 'food', 'sweet_carrot');
    c.dabList([
      [9, 11, 7, P.rosemaryGreen], [10, 11, 13, P.parsleyBright],
      [13, 11, 9, P.butterYellow], [9, 14, 11, P.meatRuby],
    ]);
    return c;
  },

  // 2. 手摇烤肉架 (0.022m)
  c6_feast_hand_crank_roast_spit(ctx = {}) {
    const c = createFeastVoxelCollector(24, 18, 16, ctx);
    c.addPlatterBoard({
      x0: 3, x1: 21, z0: 4, z1: 12, y0: 0, thickness: 2, rimHeight: 1, chamfer: 1,
      deckHex: P.charcoalBlack, rimHex: P.stoneHearth, grainHex: P.emberCrimson,
      partTag: 'stone_firepit',
    });
    c.dabList([[7, 2, 7, P.emberGold], [12, 2, 9, P.emberOrange], [16, 2, 6, P.emberGold]]);
    c.addBox(4, 2, 7, 6, 12, 9, P.castIronDark, 'vessel', 'upright_l');
    c.addBox(18, 2, 7, 20, 12, 9, P.castIronDark, 'vessel', 'upright_r');
    c.addBox(2, 10, 7, 22, 11, 9, P.wroughtSteel, 'vessel', 'spit_rod');
    c.addBox(21, 10, 7, 22, 14, 9, P.wroughtSteel, 'vessel', 'crank_arm');
    c.addBox(22, 13, 7, 24, 15, 9, P.oakWarm, 'vessel', 'crank_handle');
    // Tapered organic haunch roast with bone ends, score-crusted golden fat cap & juicy rosy carved face
    c.addBox(6, 10, 7, 18, 12, 9, P.boneIvory, 'food', 'haunch_bone');
    c.addCurvedSpine([
      { x: 8.5, y: 10.5, z: 8, rx: 1.9, ry: 2.3, rz: 2.2, color: P.roastBrown },
      { x: 12.0, y: 10.8, z: 8, rx: 2.8, ry: 3.1, rz: 2.9, color: P.crispySkinAmber },
      { x: 15.5, y: 10.5, z: 8, rx: 1.8, ry: 2.1, rz: 2.0, color: P.searBarkDark },
    ], 'food', 'roast_haunch');
    c.addOrganicEllipsoid(12.0, 13.4, 8.0, 2.6, 1.2, 2.1, P.crispyGold, 'food', 'scored_fat_cap', P.honeyGlaze);
    c.addBox(10, 10, 5, 14, 12, 6, P.meatPinkCore, 'food', 'juicy_carved_seam');
    c.dabList([
      [11, 14, 8, P.rosemaryGreen], [13, 14, 7, P.parsleyBright],
      [12, 14, 9, P.butterYellow],
    ]);
    return c;
  },

  // 3. 炖汤粗陶钵 (0.016m)
  c6_feast_stew_terracotta_pot(ctx = {}) {
    const c = createFeastVoxelCollector(20, 16, 20, ctx);
    c.addDisc(0, 1, 10, 10, 7, 7, P.bambooWicker, 'vessel', 'straw_trivet', 'wicker_weave', P.bambooPale);
    c.addLatheVessel({
      cx: 10, cz: 10, y0: 1, yRim: 10,
      rxFoot: 5, rzFoot: 5, rxBelly: 7, rzBelly: 7, rxRim: 7, rzRim: 7,
      wallThickness: 1, footHex: P.terracottaDark, bodyHex: P.terracottaWarm,
      bandHex: P.terracottaDark, rimHex: P.terracottaWarm,
      wellFloorY: 3, liquidY: 9, liquidHex: P.creamBroth, liquidSwirlHex: P.goldenBroth,
      partTag: 'terracotta_crock',
    });
    c.addBox(2, 6, 9, 4, 8, 11, P.terracottaDark, 'vessel', 'clay_ear_l');
    c.addBox(16, 6, 9, 18, 8, 11, P.terracottaDark, 'vessel', 'clay_ear_r');
    c.addOrganicEllipsoid(8.2, 9.6, 9.0, 2.0, 1.5, 1.8, P.roastBrown, 'food', 'mutton_rib', P.crispySkinAmber);
    c.addBox(7, 10, 10, 9, 12, 11, P.boneIvory, 'food', 'rib_bone_tip');
    c.addOrganicEllipsoid(11.8, 9.4, 11.2, 1.9, 1.3, 1.7, P.crumbSoft, 'food', 'soft_potato', P.butterYellow);
    c.addBox(11, 9, 7, 13, 11, 9, P.carrotOrange, 'food', 'stew_carrot');
    c.dabList([
      [10, 9, 9, P.butterYellow], [9, 9, 12, P.parsleyBright],
      [11, 10, 11, P.rosemaryGreen], [12, 11, 8, P.chiliOilRed],
    ]);
    return c;
  },

  // 4. 三层烘饼架 (0.017m)
  c6_feast_three_tier_flatbread_rack(ctx = {}) {
    const c = createFeastVoxelCollector(20, 24, 20, ctx);
    c.addBox(4, 0, 9, 16, 1, 11, P.castIronDark, 'vessel', 'iron_foot_x');
    c.addBox(9, 0, 4, 11, 1, 16, P.castIronDark, 'vessel', 'iron_foot_z');
    c.addBox(9, 1, 9, 11, 21, 11, P.wroughtSteel, 'vessel', 'center_post');
    c.addBox(8, 21, 9, 12, 23, 11, P.brassTrim, 'vessel', 'top_carry_loop');
    c.addDisc(3, 4, 10, 10, 7, 7, P.oakDark, 'vessel', 'tier1_tray');
    c.addDisc(9, 10, 10, 10, 6, 6, P.oakWarm, 'vessel', 'tier2_tray');
    c.addDisc(15, 16, 10, 10, 5, 5, P.oakLight, 'vessel', 'tier3_tray');
    // Tier 1: Blistered flatbreads + garlic oil dip cup
    c.addOrganicEllipsoid(7.0, 4.4, 9.0, 2.4, 1.0, 2.8, P.crustGolden, 'food', 'flatbread_l', P.waffleAmber);
    c.addOrganicEllipsoid(12.8, 4.4, 8.8, 2.2, 1.0, 2.5, P.waffleAmber, 'food', 'flatbread_r', P.crustMahogany);
    c.addBox(11, 4, 12, 14, 6, 15, P.porcelainWhite, 'vessel', 'garlic_oil_cup');
    c.dab(12, 6, 13, P.honeyGlaze);
    // Tier 2: Honey-butter scones
    c.addOrganicEllipsoid(7.5, 10.8, 9.0, 1.8, 1.4, 1.8, P.crustGolden, 'food', 'scone_a', P.crumbSoft);
    c.addOrganicEllipsoid(12.5, 10.8, 11.2, 1.8, 1.4, 1.8, P.crustMahogany, 'food', 'scone_b', P.crustGolden);
    c.dabList([[7, 12, 9, P.butterYellow], [12, 12, 11, P.honeyGlaze], [12, 10, 8, P.rosemaryGreen]]);
    // Tier 3: Herb focaccia wedges
    c.addBox(7, 16, 8, 9, 18, 12, P.waffleAmber, 'food', 'focaccia_a');
    c.addBox(11, 16, 8, 13, 18, 12, P.crustGolden, 'food', 'focaccia_b');
    c.dabList([[8, 18, 10, P.parsleyBright], [12, 18, 10, P.berryCrimson], [8, 18, 11, P.honeyGlaze]]);
    return c;
  },

  // 5. 封泥果酒坛 (0.017m)
  c6_feast_mud_sealed_fruit_wine_jar(ctx = {}) {
    const c = createFeastVoxelCollector(22, 20, 20, ctx);
    c.addDisc(0, 2, 9, 10, 5, 5, P.bambooWicker, 'vessel', 'straw_cushion', 'wicker_weave', P.bambooPale);
    c.addLatheVessel({
      cx: 9, cz: 10, y0: 2, yRim: 14,
      rxFoot: 4, rzFoot: 4, rxBelly: 6, rzBelly: 6, rxRim: 4, rzRim: 4,
      wallThickness: 1, footHex: P.terracottaDark, bodyHex: P.terracottaWarm,
      bandHex: P.bambooWicker, rimHex: P.terracottaDark,
      wellFloorY: 4, liquidY: 13, liquidHex: P.mulledRuby,
      partTag: 'amphora_wine_jar',
    });
    c.addDisc(14, 16, 9, 10, 5, 5, P.berryCrimson, 'food', 'crimson_seal_cloth');
    c.addBox(7, 16, 8, 11, 18, 12, P.bambooPale, 'food', 'ochre_mud_seal');
    c.dab(9, 18, 10, P.chiliOilRed);
    // Companion oak coaster connected to straw base + porcelain wine cup & forest berries
    c.addBox(13, 0, 6, 20, 1, 14, P.oakDark, 'vessel', 'tasting_coaster');
    c.addLatheVessel({
      cx: 17, cz: 9, y0: 1, yRim: 4,
      rxFoot: 2, rzFoot: 2, rxBelly: 2, rzBelly: 2, rxRim: 2, rzRim: 2,
      wallThickness: 1, footHex: P.porcelainRim, bodyHex: P.porcelainWhite, rimHex: P.porcelainWhite,
      wellFloorY: 2, liquidY: 3, liquidHex: P.mulledRuby,
      partTag: 'porcelain_wine_cup',
    });
    c.addBox(15, 1, 11, 18, 3, 13, P.blueberryDeep, 'food', 'wild_berries');
    c.dabList([[17, 3, 12, P.berryCrimson], [16, 3, 12, P.mintFresh], [9, 8, 15, P.brassTrim]]);
    return c;
  },

  // 6. 长嘴铜茶壶 (0.016m)
  c6_feast_long_spout_copper_teapot(ctx = {}) {
    const c = createFeastVoxelCollector(24, 18, 18, ctx);
    c.addPlatterBoard({
      x0: 2, x1: 22, z0: 4, z1: 14, y0: 0, thickness: 1, rimHeight: 1, chamfer: 1,
      deckHex: P.oakDark, rimHex: P.brassTrim, grainHex: P.oakWarm, partTag: 'oak_tea_tray',
    });
    c.addLatheVessel({
      cx: 9, cz: 9, y0: 1, yRim: 4,
      rxFoot: 4, rzFoot: 4, rxBelly: 4, rzBelly: 4, rxRim: 4, rzRim: 4,
      wallThickness: 1, footHex: P.castIronDark, bodyHex: P.castIronRim, rimHex: P.brassTrim,
      wellFloorY: 2, liquidY: 4, liquidHex: P.emberOrange, liquidSwirlHex: P.emberGold,
      partTag: 'charcoal_warmer',
    });
    c.addLatheVessel({
      cx: 9, cz: 9, y0: 4, yRim: 12,
      rxFoot: 4, rzFoot: 4, rxBelly: 5, rzBelly: 5, rxRim: 3, rzRim: 3,
      wallThickness: 1, footHex: P.copperBurnished, bodyHex: P.copperBurnished,
      bandHex: P.copperHighlight, rimHex: P.brassTrim,
      wellFloorY: 6, liquidY: 11, liquidHex: P.honeyGlaze,
      partTag: 'copper_teapot_belly',
    });
    c.addBox(6, 12, 6, 12, 13, 12, P.brassTrim, 'vessel', 'kettle_dome_lid');
    c.addBox(8, 13, 8, 10, 15, 10, P.brassBright, 'vessel', 'lid_finial');
    c.addBox(2, 7, 8, 5, 11, 10, P.oakWarm, 'vessel', 'walnut_ear_handle');
    // Curved gooseneck long copper pouring spout (+X)
    c.addCurvedSpine([
      { x: 13.5, y: 7.0, z: 9, r: 1.15, color: P.copperBurnished },
      { x: 16.2, y: 9.5, z: 9, r: 1.1, color: P.copperHighlight },
      { x: 19.0, y: 12.5, z: 9, r: 1.05, color: P.brassBright },
    ], 'food', 'gooseneck_spout');
    // Celadon teacup with amber cliff tea & fresh mint
    c.addBox(16, 1, 9, 20, 4, 13, P.celadonGlaze, 'food', 'celadon_teacup');
    c.addBox(17, 3, 10, 19, 4, 12, P.honeyGlaze, 'food', 'amber_tea');
    c.dabList([[18, 4, 11, P.mintFresh], [16, 4, 12, P.lemonYellow], [5, 1, 11, P.porcelainWhite]]);
    return c;
  },

  // 7. 炭火炙鱼网 (0.016m)
  c6_feast_charcoal_fish_grill_net(ctx = {}) {
    const c = createFeastVoxelCollector(26, 14, 18, ctx);
    c.addPlatterBoard({
      x0: 3, x1: 19, z0: 4, z1: 14, y0: 0, thickness: 3, rimHeight: 1, chamfer: 1,
      deckHex: P.charcoalBlack, rimHex: P.terracottaDark, grainHex: P.terracottaWarm,
      partTag: 'brick_brazier',
    });
    c.dabList([[6, 3, 7, P.emberGold], [11, 3, 10, P.emberCrimson], [15, 3, 8, P.emberOrange]]);
    c.addBox(2, 4, 3, 20, 5, 15, P.wroughtSteel, 'vessel', 'wire_grill_net', 'sear_stripes', P.castIronDark);
    c.addBox(20, 4, 8, 25, 5, 10, P.oakWarm, 'vessel', 'oak_clamp_handle');
    // Two tapered whole split brook fish with sear-marked golden skin, flaky white meat & forked tails
    c.addCurvedSpine([
      { x: 5.5, y: 6.0, z: 6.5, rx: 1.3, ry: 1.1, rz: 1.1, color: P.troutOlive },
      { x: 10.5, y: 6.2, z: 6.5, rx: 2.4, ry: 1.4, rz: 1.6, color: P.crispyGold },
      { x: 15.5, y: 6.0, z: 6.5, rx: 1.2, ry: 1.1, rz: 1.1, color: P.crispySkinAmber },
    ], 'food', 'grilled_fish_north');
    c.addBox(16, 5, 5, 18, 7, 8, P.pewterHighlight, 'food', 'fish_tail_north');
    c.addCurvedSpine([
      { x: 16.5, y: 6.0, z: 11.5, rx: 1.3, ry: 1.1, rz: 1.1, color: P.troutOlive },
      { x: 11.5, y: 6.2, z: 11.5, rx: 2.4, ry: 1.4, rz: 1.6, color: P.crispySkinAmber },
      { x: 6.5, y: 6.0, z: 11.5, rx: 1.2, ry: 1.1, rz: 1.1, color: P.crispyGold },
    ], 'food', 'grilled_fish_south');
    c.addBox(4, 5, 10, 6, 7, 13, P.pewterHighlight, 'food', 'fish_tail_south');
    c.addBox(9, 7, 6, 13, 8, 7, P.codFlakeWhite, 'food', 'flaky_white_seam');
    c.dabList([
      [11, 7, 11, P.lemonYellow], [12, 7, 11, P.lemonPulp],
      [10, 8, 6, P.rosemaryGreen], [14, 7, 12, P.parsleyBright], [13, 7, 6, P.chiliOilRed],
    ]);
    return c;
  },

  // 8. 橡木麦酒桶 (0.020m)
  c6_feast_oak_malt_ale_keg(ctx = {}) {
    const c = createFeastVoxelCollector(20, 18, 22, ctx);
    c.addBox(5, 0, 3, 15, 3, 6, P.oakDark, 'vessel', 'cradle_rear');
    c.addBox(5, 0, 12, 15, 3, 15, P.oakDark, 'vessel', 'cradle_front');
    c.addBox(6, 0, 5, 14, 2, 20, P.slatePlatter, 'vessel', 'slate_drip_tray');
    // Coopered horizontal barrel with curved bilge & twin forged iron hoops
    c.addBox(6, 3, 2, 14, 13, 16, P.oakWarm, 'vessel', 'barrel_core');
    c.addBox(5, 4, 4, 15, 12, 14, P.oakLight, 'vessel', 'barrel_bilge', 'wood_grain', P.oakWarm);
    c.addBox(4, 4, 4, 16, 12, 6, P.castIronDark, 'vessel', 'iron_hoop_rear');
    c.addBox(4, 4, 12, 16, 12, 14, P.castIronDark, 'vessel', 'iron_hoop_front');
    c.addBox(9, 13, 8, 11, 15, 10, P.brassTrim, 'food', 'top_bung_plug');
    // Brass spigot + hollow-rimmed pewter tankard overflowing with snowy malt foam
    c.addBox(9, 6, 16, 11, 8, 19, P.brassBright, 'food', 'brass_spigot');
    c.addBox(8, 2, 16, 12, 6, 20, P.pewterBody, 'vessel', 'pewter_tankard');
    c.addBox(12, 3, 17, 13, 5, 19, P.pewterHighlight, 'vessel', 'tankard_ear');
    c.addOrganicEllipsoid(10.0, 6.4, 18.0, 2.2, 1.3, 2.2, P.eggWhite, 'food', 'snowy_ale_foam', P.crumbSoft);
    c.dabList([[9, 5, 15, P.goldenBroth], [7, 2, 18, P.honeyGlaze]]);
    return c;
  },

  /* ==========================================================================
   * Group 2: 酒馆硬菜与海鲜盛宴 (10 items)
   * ======================================================================== */

  // 9. 盐渍鳕鱼排 (0.014m)
  c6_feast_salted_cod_fillet_steak(ctx = {}) {
    const c = createFeastVoxelCollector(24, 14, 20, ctx);
    c.addDisc(0, 2, 12, 10, 9, 7, P.oakWarm, 'vessel', 'oak_platter_base', 'wood_grain', P.oakDark);
    c.addDisc(1, 3, 12, 10, 8, 6, P.slatePlatter, 'vessel', 'slate_well');
    c.carveDisc(2, 3, 12, 10, 7, 5);
    c.addDisc(2, 3, 12, 10, 6, 4, P.goldenBroth, 'food', 'garlic_olive_oil', 'broth_ripple', P.butterYellow);
    c.addShingledSlice({
      xStart: 6, yBase: 3, zStart: 6, lenX: 5, widthZ: 7, thicknessY: 3,
      skewXPerZ: 0.3, archY: 1.1, mainHex: P.codFlakeWhite, edgeHex: P.crumbSoft, marbleHex: P.porcelainRim,
      partTag: 'cod_loin_left',
    });
    c.addShingledSlice({
      xStart: 6, yBase: 6, zStart: 6, lenX: 5, widthZ: 7, thicknessY: 1,
      skewXPerZ: 0.3, archY: 1.1, mainHex: P.crispyGold, edgeHex: P.crustMahogany, marbleHex: P.searBarkDark,
      partTag: 'cod_crispy_skin_left',
    });
    c.addShingledSlice({
      xStart: 12, yBase: 3, zStart: 6, lenX: 5, widthZ: 6, thicknessY: 2,
      skewXPerZ: -0.25, archY: 0.9, mainHex: P.codFlakeWhite, edgeHex: P.crumbSoft,
      partTag: 'cod_loin_right',
    });
    c.addShingledSlice({
      xStart: 12, yBase: 5, zStart: 6, lenX: 5, widthZ: 6, thicknessY: 1,
      skewXPerZ: -0.25, archY: 0.9, mainHex: P.crispySkinAmber, edgeHex: P.searBarkDark, marbleHex: P.crispyGold,
      partTag: 'cod_crispy_skin_right',
    });
    c.addBox(8, 7, 9, 10, 8, 11, P.butterYellow, 'food', 'salted_butter_pat');
    c.addBox(14, 3, 12, 17, 4, 14, P.lemonYellow, 'food', 'lemon_wheel');
    c.dabList([
      [15, 4, 13, P.lemonPulp], [9, 8, 10, P.rosemaryGreen],
      [10, 7, 11, P.parsleyBright], [7, 3, 13, P.garlicCream], [14, 6, 8, P.chiliOilRed],
    ]);
    return c;
  },

  // 10. 蜜烤野猪肋 (0.017m)
  c6_feast_honey_glazed_boar_ribs(ctx = {}) {
    const c = createFeastVoxelCollector(24, 14, 18, ctx);
    c.addPlatterBoard({
      x0: 3, x1: 21, z0: 3, z1: 15, y0: 0, thickness: 2, rimHeight: 1, chamfer: 1,
      deckHex: P.oakWarm, rimHex: P.oakDark, grainHex: P.oakLight, partTag: 'oak_butcher_board',
    });
    c.addBox(1, 1, 7, 3, 3, 11, P.castIronDark, 'vessel', 'iron_grip_l');
    c.addBox(21, 1, 7, 23, 3, 11, P.castIronDark, 'vessel', 'iron_grip_r');
    c.addDisc(2, 3, 12, 9, 6, 4, P.honeyGlaze, 'food', 'amber_honey_jus');
    for (const rx of [7, 10, 13, 16]) {
      c.addBox(rx, 3, 4, rx + 1, 5, 14, P.boneIvory, 'food', 'boar_rib_bone');
    }
    c.addOrganicEllipsoid(12.0, 5.4, 9.0, 5.6, 2.5, 3.2, P.roastBrown, 'food', 'glazed_rib_rack', P.crispySkinAmber);
    c.addOrganicEllipsoid(12.0, 7.6, 9.0, 4.4, 1.1, 2.2, P.honeyGlaze, 'food', 'amber_lacquer_crest', P.crispyGold);
    c.addBox(9, 4, 12, 15, 6, 13, P.meatPinkCore, 'food', 'rosy_rib_meat');
    c.addBox(17, 2, 11, 19, 4, 13, P.garlicCream, 'food', 'roasted_garlic_bulb');
    c.dabList([
      [10, 8, 9, P.rosemaryGreen], [12, 8, 8, P.chiliOilRed],
      [14, 8, 10, P.butterYellow], [5, 2, 12, P.parsleyBright],
    ]);
    return c;
  },

  // 11. 蒜香烤虾尾 (0.014m)
  c6_feast_garlic_roasted_shrimp_tails(ctx = {}) {
    const c = createFeastVoxelCollector(22, 12, 22, ctx);
    c.addDisc(0, 1, 11, 11, 7, 7, P.oakDark, 'vessel', 'wood_trivet');
    c.addLatheVessel({
      cx: 11, cz: 11, y0: 1, yRim: 5,
      rxFoot: 7, rzFoot: 7, rxBelly: 8, rzBelly: 8, rxRim: 8, rzRim: 8,
      wallThickness: 1, footHex: P.castIronDark, bodyHex: P.castIronDark, rimHex: P.castIronRim,
      wellFloorY: 2, liquidY: 4, liquidHex: P.butterYellow, liquidSwirlHex: P.goldenBroth,
      partTag: 'sizzle_skillet',
    });
    c.addBox(1, 3, 9, 3, 5, 13, P.castIronRim, 'vessel', 'skillet_ear_l');
    c.addBox(19, 3, 9, 21, 5, 13, P.castIronRim, 'vessel', 'skillet_ear_r');
    // Four curled jumbo sea prawn tails arranged around central lemon crown
    const prawns = [
      [[6.5, 4.8, 7.5], [8.8, 5.2, 6.8], [9.5, 4.8, 8.8]],
      [[15.5, 4.8, 7.5], [13.2, 5.2, 6.8], [12.5, 4.8, 8.8]],
      [[6.5, 4.8, 14.5], [8.8, 5.2, 15.2], [9.5, 4.8, 13.2]],
      [[15.5, 4.8, 14.5], [13.2, 5.2, 15.2], [12.5, 4.8, 13.2]],
    ];
    for (let i = 0; i < prawns.length; i += 1) {
      const pts = prawns[i];
      c.addCurvedSpine([
        { x: pts[0][0], y: pts[0][1], z: pts[0][2], r: 1.3, color: P.shrimpOrange },
        { x: pts[1][0], y: pts[1][1], z: pts[1][2], r: 1.35, color: P.codFlakeWhite },
        { x: pts[2][0], y: pts[2][1], z: pts[2][2], r: 1.1, color: P.shrimpRed },
      ], 'food', `curled_prawn_${i + 1}`, { stepsPerSeg: 3 });
    }
    c.addBox(10, 4, 10, 12, 6, 12, P.lemonYellow, 'food', 'center_lemon_crown');
    c.dabList([
      [11, 6, 11, P.parsleyBright], [9, 4, 11, P.garlicCream],
      [13, 4, 11, P.garlicCream], [11, 4, 9, P.chiliOilRed], [7, 6, 7, P.rosemaryGreen],
    ]);
    return c;
  },

  // 12. 焦皮烤全鸡 (0.016m)
  c6_feast_crispy_skin_whole_roast_chicken(ctx = {}) {
    const c = createFeastVoxelCollector(24, 14, 20, ctx);
    c.addLatheVessel({
      cx: 12, cz: 10, y0: 0, yRim: 4,
      rxFoot: 8, rzFoot: 6, rxBelly: 9, rzBelly: 7, rxRim: 10, rzRim: 8,
      wallThickness: 1, footHex: P.porcelainRim, bodyHex: P.porcelainWhite, rimHex: P.porcelainWhite,
      wellFloorY: 1, liquidY: 3, liquidHex: P.goldenBroth, liquidSwirlHex: P.honeyGlaze,
      partTag: 'oval_roasting_dish',
    });
    c.addBox(6, 3, 6, 18, 4, 14, P.carrotOrange, 'food', 'roast_veg_bed', 'crust_score', P.crumbSoft);
    c.addOrganicEllipsoid(11.5, 6.2, 10.0, 4.4, 3.2, 3.3, P.roastBrown, 'food', 'chicken_torso', P.crispySkinAmber);
    c.addOrganicEllipsoid(11.2, 8.8, 10.0, 3.2, 1.3, 2.2, P.crispyGold, 'food', 'crackling_breast_crown', P.honeyGlaze);
    c.addBox(8, 5, 6, 12, 7, 7, P.roastBrown, 'food', 'wing_north');
    c.addBox(8, 5, 13, 12, 7, 14, P.roastBrown, 'food', 'wing_south');
    c.addBox(13, 5, 7, 17, 8, 9, P.crispySkinAmber, 'food', 'drumstick_north');
    c.addBox(13, 5, 11, 17, 8, 13, P.crispySkinAmber, 'food', 'drumstick_south');
    c.addBox(17, 6, 7, 19, 8, 9, P.boneIvory, 'food', 'bone_cuff_n');
    c.addBox(17, 6, 11, 19, 8, 13, P.boneIvory, 'food', 'bone_cuff_s');
    c.dabList([
      [11, 10, 10, P.rosemaryGreen], [10, 10, 9, P.butterYellow],
      [6, 4, 10, P.lemonYellow], [16, 4, 10, P.parsleyBright],
    ]);
    return c;
  },

  // 13. 黑椒厚牛排 (0.015m)
  c6_feast_black_pepper_thick_steak(ctx = {}) {
    const c = createFeastVoxelCollector(24, 14, 18, ctx);
    c.addPlatterBoard({
      x0: 2, x1: 22, z0: 3, z1: 15, y0: 0, thickness: 1, rimHeight: 1, chamfer: 1,
      deckHex: P.oakWarm, rimHex: P.oakDark, grainHex: P.oakLight, partTag: 'sizzle_wood_cradle',
    });
    c.addLatheVessel({
      cx: 12, cz: 9, y0: 1, yRim: 4,
      rxFoot: 8, rzFoot: 5, rxBelly: 9, rzBelly: 5, rxRim: 9, rzRim: 5,
      wallThickness: 1, footHex: P.castIronDark, bodyHex: P.castIronDark, rimHex: P.castIronRim,
      wellFloorY: 2, liquidY: 3, liquidHex: P.soyBraiseDark,
      partTag: 'cast_iron_sizzle_plate',
    });
    c.addOrganicEllipsoid(9.5, 5.0, 8.2, 4.0, 2.3, 2.5, P.searBarkDark, 'food', 'ribeye_main_roast', P.roastBrown);
    c.addBox(6, 3, 5, 13, 5, 6, P.fatCapCream, 'food', 'rendered_fat_cap');
    c.addShingledSlice({
      xStart: 7, yBase: 3, zStart: 10, lenX: 3, widthZ: 3, thicknessY: 3,
      skewXPerZ: 0.35, archY: 0.5, mainHex: P.meatPinkCore, edgeHex: P.searBarkDark, marbleHex: P.meatRuby,
      partTag: 'medium_rare_slice_a',
    });
    c.addShingledSlice({
      xStart: 10, yBase: 3, zStart: 10, lenX: 3, widthZ: 3, thicknessY: 3,
      skewXPerZ: 0.35, archY: 0.5, mainHex: P.meatPinkCore, edgeHex: P.searBarkDark, marbleHex: P.fatCapCream,
      partTag: 'medium_rare_slice_b',
    });
    c.addBox(8, 7, 7, 11, 8, 9, P.soyBraiseDark, 'food', 'pepper_gravy_cap');
    c.addBox(9, 8, 7, 11, 9, 9, P.butterYellow, 'food', 'herb_butter_coin');
    c.addBox(16, 3, 6, 18, 5, 8, P.berryCrimson, 'food', 'blistered_tomato');
    c.addBox(16, 3, 10, 18, 5, 12, P.garlicCream, 'food', 'roasted_garlic_cloves');
    c.dabList([
      [10, 9, 8, P.rosemaryGreen], [17, 5, 7, P.parsleyBright],
      [8, 7, 8, P.pepperBlack], [11, 7, 8, P.pepperBlack],
    ]);
    return c;
  },

  // 14. 烟熏鲑鱼盘 — AUDIT SPECIMEN #10 FLAGSHIP RESCULPT (voxelSizeMeters: 0.014m!)
  c6_feast_smoked_salmon_platter(ctx = {}) {
    const c = createFeastVoxelCollector(30, 12, 18, ctx);
    // 1. Chamfered alder-oak cold-smoking board with raised rim & end grain (y = 0..2)
    c.addPlatterBoard({
      x0: 3, x1: 27, z0: 2, z1: 16, y0: 0, thickness: 2, rimHeight: 1, chamfer: 1,
      deckHex: P.oakLight, rimHex: P.oakDark, grainHex: P.oakWarm,
      partTag: 'alder_smoking_board',
    });
    // Twin sculpted arched brass handles on -X and +X board ends
    c.addBox(1, 1, 6, 3, 2, 8, P.brassTrim, 'vessel', 'brass_lug_lw');
    c.addBox(1, 1, 10, 3, 2, 12, P.brassTrim, 'vessel', 'brass_lug_le');
    c.addBox(1, 2, 6, 2, 4, 12, P.brassBright, 'vessel', 'brass_arch_l');
    c.addBox(27, 1, 6, 29, 2, 8, P.brassTrim, 'vessel', 'brass_lug_rw');
    c.addBox(27, 1, 10, 29, 2, 12, P.brassTrim, 'vessel', 'brass_lug_re');
    c.addBox(28, 2, 6, 29, 4, 12, P.brassBright, 'vessel', 'brass_arch_r');
    // Scalloped cream parchment liner + slender pewter tasting fork along front rim
    c.addDisc(2, 3, 14, 9, 9, 5, P.linenCloth, 'vessel', 'parchment_liner');
    c.addBox(6, 3, 13, 11, 4, 14, P.oakDark, 'vessel', 'fork_handle');
    c.addBox(11, 3, 13, 15, 4, 14, P.pewterHighlight, 'vessel', 'fork_tines');

    // 2. Five diagonally shingled, curved overlapping smoked salmon belly fillets with fat striations!
    const sliceConfigs = [
      { x: 6, z: 5, main: P.salmonCoral, edge: P.salmonDeep, fat: P.salmonFat, arch: 1.2 },
      { x: 9, z: 5, main: P.salmonStripe, edge: P.salmonCoral, fat: P.salmonFat, arch: 1.6 },
      { x: 12, z: 5, main: P.salmonCoral, edge: P.salmonDeep, fat: P.salmonFat, arch: 1.9 },
      { x: 15, z: 5, main: P.salmonStripe, edge: P.salmonCoral, fat: P.salmonFat, arch: 1.5 },
    ];
    for (let i = 0; i < sliceConfigs.length; i += 1) {
      const s = sliceConfigs[i];
      c.addShingledSlice({
        xStart: s.x,
        yBase: 3,
        zStart: s.z,
        lenX: 3,
        widthZ: 8,
        thicknessY: 2,
        skewXPerZ: 0.42,
        archY: s.arch,
        mainHex: s.main,
        edgeHex: s.edge,
        marbleHex: s.fat,
        partTag: `smoked_salmon_fillet_${i + 1}`,
      });
    }

    // 3. Porcelain ramekin with swirled sour-cream rosette + two segmented lemon wedges + dill & capers
    c.addLatheVessel({
      cx: 22, cz: 7, y0: 2, yRim: 5,
      rxFoot: 2, rzFoot: 2, rxBelly: 2, rzBelly: 2, rxRim: 3, rzRim: 3,
      wallThickness: 1, footHex: P.porcelainRim, bodyHex: P.porcelainWhite, rimHex: P.porcelainWhite,
      wellFloorY: 3, liquidY: 5, liquidHex: P.creamBroth,
      partTag: 'sour_cream_ramekin',
    });
    c.addOrganicEllipsoid(22.0, 5.5, 7.0, 1.7, 1.3, 1.7, P.porcelainWhite, 'food', 'sour_cream_rosette', P.eggWhite);
    // Two angled yellow lemon wedges showing pale segmented pulp interior
    c.addBox(20, 3, 11, 24, 4, 13, P.lemonYellow, 'food', 'lemon_rind_a');
    c.addBox(21, 4, 11, 23, 5, 13, P.lemonPulp, 'food', 'lemon_pulp_a');
    c.addBox(18, 3, 12, 20, 4, 14, P.lemonYellow, 'food', 'lemon_wedge_b');
    // Feathery dill sprigs, caper berries, salmon roe pearls & red-onion curl
    c.dabList([
      [9, 6, 8, P.rosemaryGreen], [10, 6, 9, P.mintFresh], [11, 6, 8, P.parsleyBright],
      [13, 6, 9, P.rosemaryGreen], [14, 6, 10, P.mintFresh], [15, 6, 9, P.parsleyBright],
      [8, 5, 11, P.caperOlive], [12, 6, 7, P.caperOlive], [16, 5, 11, P.caperOlive],
      [22, 7, 7, P.mintFresh], [23, 6, 7, P.pepperBlack],
      [12, 7, 9, P.crabRoeOrange], [14, 6, 8, P.berryCrimson],
    ], 'dill_capers_and_roe');
    return c;
  },

  // 15. 脆皮烤鹅腿 (0.015m)
  c6_feast_crispy_roast_goose_leg(ctx = {}) {
    const c = createFeastVoxelCollector(24, 16, 20, ctx);
    c.addLatheVessel({
      cx: 12, cz: 10, y0: 0, yRim: 3,
      rxFoot: 7, rzFoot: 5, rxBelly: 9, rzBelly: 7, rxRim: 10, rzRim: 7,
      wallThickness: 1, footHex: P.pewterBody, bodyHex: P.porcelainWhite, rimHex: P.pewterHighlight,
      wellFloorY: 1, liquidY: 2, liquidHex: P.porcelainWhite,
      partTag: 'pewter_banquet_plate',
    });
    c.addOrganicEllipsoid(9.2, 3.2, 9.8, 3.5, 1.8, 2.9, P.crumbSoft, 'food', 'whipped_potato_mash', P.butterYellow);
    c.addDisc(2, 3, 14.5, 10.5, 4, 3, P.mulledRuby, 'food', 'lingonberry_jus', 'broth_ripple', P.berryCrimson);
    c.addCurvedSpine([
      { x: 7.5, y: 5.2, z: 9.5, rx: 2.5, ry: 2.2, rz: 2.3, color: P.roastBrown },
      { x: 11.2, y: 6.8, z: 10.0, rx: 2.7, ry: 2.2, rz: 2.2, color: P.crispySkinAmber },
      { x: 15.0, y: 8.2, z: 10.2, rx: 1.5, ry: 1.5, rz: 1.5, color: P.crispyGold },
      { x: 18.2, y: 9.2, z: 10.4, rx: 1.05, ry: 1.05, rz: 1.05, color: P.boneIvory },
    ], 'food', 'confit_goose_leg', { stepsPerSeg: 4 });
    c.addOrganicEllipsoid(10.8, 8.6, 10.0, 2.3, 0.9, 1.6, P.crispyGold, 'food', 'amber_crackling_skin', P.honeyGlaze);
    c.dabList([
      [11, 9, 10, P.rosemaryGreen], [10, 9, 9, P.parsleyBright],
      [15, 3, 12, P.berryCrimson], [16, 3, 9, P.berryCrimson], [8, 4, 12, P.orangeSlice],
    ]);
    return c;
  },

  // 16. 香煎河鳟鱼 (`fish` bucket: voxelSizeMeters: 0.014m, vertices ~1850v, longestDim <= 0.39m)
  c6_feast_pan_seared_river_trout(ctx = {}) {
    const c = createFeastVoxelCollector(28, 12, 18, ctx);
    c.addDisc(0, 1, 12, 9, 9, 6, P.oakDark, 'vessel', 'oak_fish_trivet');
    c.addLatheVessel({
      cx: 12, cz: 9, y0: 1, yRim: 4,
      rxFoot: 8, rzFoot: 5, rxBelly: 9, rzBelly: 6, rxRim: 10, rzRim: 6,
      wallThickness: 1, footHex: P.castIronDark, bodyHex: P.castIronDark, rimHex: P.castIronRim,
      wellFloorY: 2, liquidY: 3, liquidHex: P.goldenBroth, liquidSwirlHex: P.butterYellow,
      partTag: 'oval_iron_fish_skillet',
    });
    c.addBox(21, 2, 8, 27, 4, 10, P.wroughtSteel, 'vessel', 'skillet_handle');
    // Streamlined S-curved whole river trout + forked caudal fin lobes
    c.addCurvedSpine([
      { x: 5.5, y: 4.0, z: 8.8, rx: 1.2, ry: 1.1, rz: 1.1, color: P.troutSilver },
      { x: 8.0, y: 4.4, z: 8.4, rx: 1.8, ry: 1.6, rz: 1.6, color: P.troutOlive },
      { x: 11.8, y: 4.6, z: 8.8, rx: 2.3, ry: 1.9, rz: 1.9, color: P.crispySkinAmber },
      { x: 15.8, y: 4.3, z: 9.2, rx: 1.6, ry: 1.4, rz: 1.3, color: P.troutOlive },
    ], 'food', 'whole_seared_trout', { stepsPerSeg: 4 });
    c.addBox(17, 3, 7, 20, 5, 9, P.pewterHighlight, 'food', 'forked_tail_north');
    c.addBox(17, 3, 10, 20, 5, 12, P.pewterHighlight, 'food', 'forked_tail_south');
    c.addOrganicEllipsoid(11.8, 6.2, 8.8, 2.6, 0.8, 1.2, P.crispyGold, 'food', 'scored_trout_crest', P.codFlakeWhite);
    c.addBox(9, 3, 11, 12, 4, 13, P.lemonYellow, 'food', 'lemon_wheel');
    c.dabList([
      [6, 5, 8, P.porcelainWhite], [5, 5, 8, P.pepperBlack],
      [11, 7, 9, P.bambooPale], [13, 7, 9, P.bambooPale],
      [12, 7, 8, P.parsleyBright], [9, 3, 6, P.rosemaryGreen],
      [15, 3, 12, P.butterYellow], [14, 5, 10, P.berryCrimson],
    ]);
    return c;
  },

  // 17. 孜然羊排串 (0.016m)
  c6_feast_cumin_lamb_chop_skewers(ctx = {}) {
    const c = createFeastVoxelCollector(26, 14, 18, ctx);
    c.addPlatterBoard({
      x0: 3, x1: 23, z0: 4, z1: 14, y0: 0, thickness: 3, rimHeight: 1, chamfer: 1,
      deckHex: P.charcoalBlack, rimHex: P.terracottaWarm, grainHex: P.terracottaDark,
      partTag: 'terracotta_skewer_brazier',
    });
    c.addBox(5, 3, 5, 21, 4, 13, P.charcoalBlack, 'vessel', 'live_embers', 'ember_glow', P.emberOrange);
    c.addBox(3, 4, 5, 4, 5, 13, P.castIronRim, 'vessel', 'skewer_rail_w');
    c.addBox(22, 4, 5, 23, 5, 13, P.castIronRim, 'vessel', 'skewer_rail_e');
    for (const sz of [6.5, 9.0, 11.5]) {
      const iz = Math.round(sz);
      c.addBox(1, 5, iz, 25, 6, iz + 1, P.wroughtSteel, 'vessel', 'steel_skewer');
      c.addOrganicEllipsoid(8.5, 6.0, sz, 1.8, 1.5, 1.1, P.roastBrown, 'food', 'lamb_chunk_a', P.crispySkinAmber);
      c.addOrganicEllipsoid(12.5, 6.2, sz, 1.6, 1.5, 1.1, P.fatCapCream, 'food', 'sizzling_fat_chunk', P.crispyGold);
      c.addOrganicEllipsoid(16.5, 6.0, sz, 1.9, 1.5, 1.1, P.meatRuby, 'food', 'lamb_chunk_b', P.roastBrown);
      c.dab(Math.round(8 + sz * 0.3), 8, iz, P.boneIvory);
    }
    c.dabList([
      [9, 8, 7, P.chiliOilRed], [13, 8, 9, P.honeyGlaze],
      [16, 8, 12, P.chiliOilRed], [12, 8, 7, P.parsleyBright],
      [15, 8, 9, P.rosemaryGreen], [7, 4, 9, P.emberGold],
    ]);
    return c;
  },

  // 18. 卤肉拼盘钵 (0.016m)
  c6_feast_braised_meat_platter_bowl(ctx = {}) {
    const c = createFeastVoxelCollector(22, 14, 22, ctx);
    c.addLatheVessel({
      cx: 11, cz: 11, y0: 0, yRim: 7,
      rxFoot: 6, rzFoot: 6, rxBelly: 8, rzBelly: 8, rxRim: 9, rzRim: 9,
      wallThickness: 1, footHex: P.oakDark, bodyHex: P.terracottaDark,
      bandHex: P.soyBraiseDark, rimHex: P.porcelainRim,
      wellFloorY: 2, liquidY: 6, liquidHex: P.soyBraiseDark, liquidSwirlHex: P.roastBrown,
      partTag: 'braised_platter_basin',
    });
    for (let i = 0; i < 3; i += 1) {
      c.addShingledSlice({
        xStart: 6 + i * 2, yBase: 6, zStart: 6, lenX: 2, widthZ: 5, thicknessY: 2,
        skewXPerZ: 0.3, archY: 0.8, mainHex: P.roastBrown, edgeHex: P.searBarkDark, marbleHex: P.fatCapCream,
        partTag: `beef_shank_slice_${i + 1}`,
      });
    }
    c.addOrganicEllipsoid(14.0, 6.8, 8.5, 2.2, 1.6, 2.0, P.crispySkinAmber, 'food', 'glazed_pork_belly', P.honeyGlaze);
    c.addOrganicEllipsoid(8.2, 6.6, 13.5, 1.8, 1.2, 1.5, P.eggWhite, 'food', 'braised_egg_l', P.porcelainWhite);
    c.addOrganicEllipsoid(12.5, 6.6, 13.5, 1.8, 1.2, 1.5, P.eggWhite, 'food', 'braised_egg_r', P.porcelainWhite);
    c.dabList([
      [8, 8, 13, P.eggYolkGold], [9, 8, 14, P.crabRoeOrange],
      [12, 8, 13, P.eggYolkGold], [13, 8, 14, P.crabRoeOrange],
      [11, 7, 10, P.parsleyBright], [12, 8, 9, P.mintFresh],
      [14, 8, 9, P.chiliOilRed], [15, 6, 12, P.cinnamonBark],
    ]);
    return c;
  },

  /* ==========================================================================
   * Group 3: 异界魔物食材特色料理 (8 items)
   * ======================================================================== */

  // 19. 红烩飞龙肉 (0.017m)
  c6_feast_red_braised_wyvern_stew(ctx = {}) {
    const c = createFeastVoxelCollector(22, 16, 22, ctx);
    c.addDisc(0, 1, 11, 11, 7, 7, P.oakDark, 'vessel', 'oak_trivet');
    c.addLatheVessel({
      cx: 11, cz: 11, y0: 1, yRim: 9,
      rxFoot: 6, rzFoot: 6, rxBelly: 8, rzBelly: 8, rxRim: 8, rzRim: 8,
      wallThickness: 1, footHex: P.castIronDark, bodyHex: P.berryCrimson,
      bandHex: P.mulledRuby, rimHex: P.castIronRim,
      wellFloorY: 3, liquidY: 8, liquidHex: P.redWineSauce, liquidSwirlHex: P.mulledRuby,
      partTag: 'crimson_enamel_casserole',
    });
    c.addBox(1, 6, 9, 3, 8, 13, P.brassTrim, 'vessel', 'brass_ear_l');
    c.addBox(19, 6, 9, 21, 8, 13, P.brassTrim, 'vessel', 'brass_ear_r');
    c.addOrganicEllipsoid(8.8, 9.0, 9.5, 2.3, 1.8, 2.0, P.searBarkDark, 'food', 'wyvern_steak_a', P.roastBrown);
    c.addOrganicEllipsoid(13.2, 8.8, 12.2, 2.2, 1.7, 2.0, P.roastBrown, 'food', 'wyvern_steak_b', P.meatRuby);
    c.addBox(10, 8, 10, 12, 12, 12, P.boneIvory, 'food', 'wyvern_tail_vertebra');
    c.addBox(12, 8, 7, 14, 10, 9, P.carrotOrange, 'food', 'wine_carrot');
    c.addBox(7, 8, 12, 9, 9, 14, P.creamBroth, 'food', 'sour_cream_dollop');
    c.dabList([
      [10, 10, 9, P.rosemaryGreen], [11, 10, 9, P.parsleyBright],
      [14, 10, 12, P.butterYellow], [8, 9, 13, P.pepperBlack],
    ]);
    return c;
  },

  // 20. 奶油野菌汤 (0.015m)
  c6_feast_cream_wild_mushroom_soup(ctx = {}) {
    const c = createFeastVoxelCollector(20, 16, 20, ctx);
    c.addDisc(0, 1, 10, 10, 8, 8, P.porcelainRim, 'vessel', 'tureen_saucer');
    c.addDisc(1, 2, 10, 10, 6, 6, P.porcelainWhite, 'vessel', 'saucer_deck');
    c.addLatheVessel({
      cx: 10, cz: 10, y0: 2, yRim: 10,
      rxFoot: 4, rzFoot: 4, rxBelly: 6, rzBelly: 6, rxRim: 7, rzRim: 7,
      wallThickness: 1, footHex: P.porcelainRim, bodyHex: P.porcelainWhite,
      bandHex: P.porcelainWhite, rimHex: P.brassTrim,
      wellFloorY: 4, liquidY: 9, liquidHex: P.creamBroth, liquidSwirlHex: P.porcelainWhite,
      partTag: 'gilded_soup_tureen',
    });
    c.addBox(2, 7, 9, 4, 9, 11, P.porcelainWhite, 'vessel', 'tureen_ear_l');
    c.addBox(16, 7, 9, 18, 9, 11, P.porcelainWhite, 'vessel', 'tureen_ear_r');
    c.addOrganicEllipsoid(8.5, 9.5, 9.0, 1.9, 1.3, 1.7, P.mushroomUmber, 'food', 'chanterelle_cap_a', P.mushroomCap);
    c.addOrganicEllipsoid(11.8, 9.4, 11.2, 1.7, 1.2, 1.5, P.mushroomCap, 'food', 'bolete_cap_b', P.crispyGold);
    c.addBox(10, 9, 7, 12, 11, 9, P.crustGolden, 'food', 'golden_crouton_a');
    c.addBox(7, 9, 11, 9, 10, 13, P.waffleAmber, 'food', 'golden_crouton_b');
    c.dabList([
      [10, 9, 10, P.butterYellow], [9, 11, 9, P.parsleyBright],
      [11, 10, 10, P.rosemaryGreen], [10, 9, 12, P.pepperBlack], [14, 2, 14, P.pewterHighlight],
    ]);
    return c;
  },

  // 21. 蟹黄焗饭盅 (0.015m)
  c6_feast_crab_roe_baked_rice_crock(ctx = {}) {
    const c = createFeastVoxelCollector(20, 16, 20, ctx);
    c.addDisc(0, 1, 10, 10, 7, 7, P.slatePlatter, 'vessel', 'slate_coaster');
    c.addLatheVessel({
      cx: 10, cz: 10, y0: 1, yRim: 9,
      rxFoot: 5, rzFoot: 5, rxBelly: 6, rzBelly: 6, rxRim: 6, rzRim: 6,
      wallThickness: 1, footHex: P.celadonGlaze, bodyHex: P.celadonGlaze, rimHex: P.porcelainWhite,
      wellFloorY: 3, liquidY: 8, liquidHex: P.cheeseCream,
      partTag: 'celadon_gratin_crock',
    });
    c.addBox(2, 6, 9, 4, 8, 11, P.shrimpRed, 'vessel', 'crab_claw_lug_l');
    c.addBox(16, 6, 9, 18, 8, 11, P.shrimpRed, 'vessel', 'crab_claw_lug_r');
    c.addOrganicEllipsoid(10.0, 9.0, 10.0, 4.8, 1.6, 4.8, P.cheeseMelted, 'food', 'blistered_cheese_dome', P.cheeseCream);
    c.addOrganicEllipsoid(10.0, 10.4, 10.0, 2.8, 1.1, 2.6, P.crabRoeOrange, 'food', 'molten_crab_roe', P.eggYolkGold);
    c.addBox(8, 10, 9, 11, 12, 11, P.codFlakeWhite, 'food', 'picked_crab_claw_meat');
    c.addBox(7, 9, 10, 9, 11, 12, P.shrimpOrange, 'food', 'crab_pincer_tip');
    c.dabList([
      [10, 12, 10, P.parsleyBright], [11, 11, 8, P.rosemaryGreen],
      [8, 10, 8, P.searBarkDark], [12, 10, 12, P.searBarkDark],
    ]);
    return c;
  },

  // 22. 岩蜥肉酱面 (0.015m)
  c6_feast_crag_lizard_ragu_pasta(ctx = {}) {
    const c = createFeastVoxelCollector(22, 14, 22, ctx);
    c.addLatheVessel({
      cx: 11, cz: 11, y0: 0, yRim: 5,
      rxFoot: 5, rzFoot: 5, rxBelly: 8, rzBelly: 8, rxRim: 9, rzRim: 9,
      wallThickness: 1, footHex: P.porcelainRim, bodyHex: P.porcelainWhite, rimHex: P.porcelainWhite,
      wellFloorY: 2, liquidY: 4, liquidHex: P.chiliOilRed,
      partTag: 'wide_pasta_bowl',
    });
    c.addBox(14, 5, 4, 19, 6, 6, P.pewterHighlight, 'vessel', 'pasta_fork');
    c.addOrganicEllipsoid(11.0, 5.2, 11.0, 5.8, 1.9, 5.8, P.waffleAmber, 'food', 'pasta_nest_base', P.cheeseMelted);
    c.addOrganicEllipsoid(11.0, 7.0, 11.0, 4.0, 1.6, 4.0, P.cheeseCream, 'food', 'coiled_ribbon_crown', P.cheeseMelted);
    c.addOrganicEllipsoid(11.0, 8.4, 11.0, 2.8, 1.4, 2.8, P.chiliOilRed, 'food', 'lizard_meat_ragu', P.roastBrown);
    c.dabList([
      [10, 10, 10, P.porcelainWhite], [12, 10, 11, P.garlicCream],
      [11, 10, 12, P.porcelainWhite], [11, 10, 11, P.parsleyBright],
      [10, 10, 11, P.mintFresh], [12, 9, 9, P.rosemaryGreen],
    ]);
    return c;
  },

  // 23. 金酥炸虾篮 (0.015m)
  c6_feast_golden_fried_shrimp_basket(ctx = {}) {
    const c = createFeastVoxelCollector(22, 16, 20, ctx);
    c.addLatheVessel({
      cx: 11, cz: 10, y0: 0, yRim: 6,
      rxFoot: 6, rzFoot: 5, rxBelly: 8, rzBelly: 7, rxRim: 9, rzRim: 8,
      wallThickness: 1, footHex: P.oakWarm, bodyHex: P.bambooWicker,
      bandHex: P.bambooPale, rimHex: P.bambooPale,
      wellFloorY: 2, liquidY: 4, liquidHex: P.linenCloth,
      partTag: 'bamboo_fry_basket',
    });
    c.addBox(5, 4, 4, 9, 8, 8, P.linenCloth, 'vessel', 'parchment_sheet_back');
    c.addOrganicEllipsoid(8.5, 5.0, 11.8, 2.8, 1.2, 2.0, P.mintFresh, 'food', 'shredded_cabbage', P.parsleyBright);
    for (const [sx, sz, h] of [[6, 6, 11], [9, 6, 12], [12, 6, 11], [11, 9, 10]]) {
      c.addBox(sx, 4, sz, sx + 2, h, sz + 2, P.crispyGold, 'food', 'panko_prawn', 'crust_score', P.waffleAmber);
      c.addBox(sx, h, sz, sx + 2, h + 1, sz + 1, P.shrimpRed, 'food', 'prawn_tail_fan');
    }
    c.addBox(14, 4, 10, 17, 7, 13, P.porcelainWhite, 'food', 'tartar_dip_cup');
    c.addBox(6, 4, 9, 8, 6, 11, P.lemonYellow, 'food', 'lemon_wedge');
    c.dabList([[15, 7, 11, P.creamBroth], [16, 7, 11, P.parsleyBright], [7, 10, 7, P.crispySkinAmber]]);
    return c;
  },

  // 24. 药膳炖鹿肉 (0.016m)
  c6_feast_herbal_simmered_venison(ctx = {}) {
    const c = createFeastVoxelCollector(20, 18, 20, ctx);
    c.addDisc(0, 1, 10, 10, 7, 7, P.oakDark, 'vessel', 'wood_coaster');
    c.addLatheVessel({
      cx: 10, cz: 10, y0: 1, yRim: 11,
      rxFoot: 5, rzFoot: 5, rxBelly: 7, rzBelly: 7, rxRim: 7, rzRim: 7,
      wallThickness: 1, footHex: P.castIronDark, bodyHex: P.slatePlatter,
      bandHex: P.castIronRim, rimHex: P.castIronDark,
      wellFloorY: 3, liquidY: 10, liquidHex: P.honeyGlaze, liquidSwirlHex: P.goldenBroth,
      partTag: 'black_medicinal_claypot',
    });
    c.addBox(1, 7, 9, 3, 9, 11, P.castIronDark, 'vessel', 'clay_lug_l');
    c.addBox(17, 7, 9, 19, 9, 11, P.castIronDark, 'vessel', 'clay_lug_r');
    c.addOrganicEllipsoid(8.5, 10.6, 9.2, 2.2, 1.6, 1.9, P.roastBrown, 'food', 'venison_rib_cut', P.meatRuby);
    c.addBox(8, 11, 9, 9, 13, 10, P.boneIvory, 'food', 'venison_rib_bone');
    c.addBox(11, 10, 10, 14, 11, 13, P.garlicCream, 'food', 'ginseng_root_slices');
    c.addOrganicEllipsoid(11.5, 10.4, 8.2, 1.5, 1.1, 1.4, P.roastBrown, 'food', 'venison_brisket');
    c.dabList([
      [8, 10, 12, P.berryCrimson], [10, 10, 13, P.berryCrimson],
      [13, 10, 8, P.berryCrimson], [10, 11, 10, P.rosemaryGreen], [11, 10, 10, P.parsleyBright],
    ]);
    return c;
  },

  // 25. 辣烤沙蝎串 (0.015m)
  c6_feast_spicy_grilled_sand_scorpion(ctx = {}) {
    const c = createFeastVoxelCollector(24, 12, 18, ctx);
    c.addPlatterBoard({
      x0: 2, x1: 22, z0: 3, z1: 15, y0: 0, thickness: 2, rimHeight: 1, chamfer: 1,
      deckHex: P.slatePlatter, rimHex: P.bambooPale, grainHex: P.bambooWicker,
      partTag: 'sandstone_serving_slab',
    });
    for (const sz of [6.5, 11.0]) {
      const iz = Math.round(sz);
      c.addBox(1, 3, iz, 22, 4, iz + 1, P.bambooWicker, 'vessel', 'bamboo_skewer');
      c.addCurvedSpine([
        { x: 7.0, y: 4.0, z: sz, rx: 1.5, ry: 1.3, rz: 1.5, color: P.shrimpRed },
        { x: 10.5, y: 4.3, z: sz, rx: 2.1, ry: 1.5, rz: 1.7, color: P.chiliOilRed },
        { x: 13.8, y: 4.2, z: sz, rx: 1.5, ry: 1.2, rz: 1.4, color: P.searBarkDark },
      ], 'food', 'scorpion_carapace', { stepsPerSeg: 3 });
      // Arched segmented detoxed scorpion tail
      c.addBox(14, 4, iz, 16, 7, iz + 1, P.shrimpOrange, 'food', 'tail_arch_up');
      c.addBox(13, 7, iz, 15, 9, iz + 1, P.crispySkinAmber, 'food', 'detoxed_tail_tip');
      // Roasted front pincers firmly attached to head
      c.addBox(5, 3, iz - 1, 7, 5, iz + 2, P.shrimpRed, 'food', 'roasted_pincers');
    }
    c.addBox(18, 2, 8, 20, 5, 10, P.lemonYellow, 'food', 'citrus_wedge');
    c.dabList([
      [19, 5, 9, P.mintFresh], [9, 6, 7, P.garlicCream],
      [11, 6, 11, P.garlicCream], [12, 6, 11, P.parsleyBright], [10, 6, 7, P.emberGold],
    ]);
    return c;
  },

  // 26. 菌菇奶酪锅 (0.017m)
  c6_feast_mushroom_cheese_fondue_pot(ctx = {}) {
    const c = createFeastVoxelCollector(22, 16, 22, ctx);
    c.addDisc(0, 2, 11, 11, 9, 9, P.oakWarm, 'vessel', 'oak_turntable', 'wood_grain', P.oakDark);
    c.addBox(8, 2, 8, 14, 5, 14, P.castIronDark, 'vessel', 'spirit_burner_stand');
    c.addBox(10, 3, 7, 12, 5, 15, P.emberOrange, 'vessel', 'burner_flame', 'ember_glow', P.emberGold);
    c.addLatheVessel({
      cx: 11, cz: 11, y0: 5, yRim: 11,
      rxFoot: 4, rzFoot: 4, rxBelly: 6, rzBelly: 6, rxRim: 6, rzRim: 6,
      wallThickness: 1, footHex: P.terracottaDark, bodyHex: P.terracottaWarm, rimHex: P.terracottaDark,
      wellFloorY: 6, liquidY: 10, liquidHex: P.cheeseMelted, liquidSwirlHex: P.cheeseCream,
      partTag: 'caquelon_fondue_pot',
    });
    c.addBox(1, 8, 10, 5, 10, 12, P.oakDark, 'vessel', 'caquelon_stub_handle');
    c.addBox(12, 10, 10, 17, 13, 12, P.wroughtSteel, 'vessel', 'fondue_dipping_fork');
    c.addBox(10, 10, 10, 12, 11, 12, P.mushroomUmber, 'food', 'dipping_bolete');
    c.addBox(5, 2, 15, 8, 4, 18, P.crustGolden, 'food', 'bread_cubes_sw');
    c.addBox(14, 2, 15, 17, 4, 18, P.mushroomCap, 'food', 'roasted_mushrooms_se');
    c.addBox(14, 2, 4, 17, 4, 7, P.crustMahogany, 'food', 'bread_cubes_ne');
    c.dabList([[11, 10, 9, P.parsleyBright], [12, 10, 12, P.pepperBlack], [6, 2, 6, P.berryCrimson]]);
    return c;
  },

  /* ==========================================================================
   * Group 4: 烘焙面包、甜点与特饮 (6 items)
   * ======================================================================== */

  // 27. 麦穗圆面包 (0.015m)
  c6_feast_wheat_ear_round_boule(ctx = {}) {
    const c = createFeastVoxelCollector(22, 14, 20, ctx);
    c.addPlatterBoard({
      x0: 2, x1: 20, z0: 3, z1: 17, y0: 0, thickness: 2, rimHeight: 0, chamfer: 1,
      deckHex: P.oakWarm, rimHex: P.oakDark, grainHex: P.oakLight, partTag: 'oak_bread_board',
    });
    c.addDisc(2, 3, 9.5, 10.0, 6, 5, P.linenCloth, 'vessel', 'linen_napkin');
    c.addBox(17, 2, 5, 18, 3, 12, P.pewterHighlight, 'vessel', 'knife_blade');
    c.addBox(17, 2, 12, 18, 3, 16, P.oakDark, 'vessel', 'knife_handle');
    c.addOrganicEllipsoid(9.5, 5.5, 10.0, 5.0, 3.5, 4.8, P.crustMahogany, 'food', 'sourdough_boule', P.crustGolden);
    c.addCurvedSpine([
      { x: 7.0, y: 8.2, z: 8.5, r: 1.05, color: P.crumbSoft },
      { x: 9.5, y: 9.0, z: 10.0, r: 1.15, color: P.crumbSoft },
      { x: 12.0, y: 8.2, z: 11.5, r: 1.05, color: P.waffleAmber },
    ], 'food', 'scored_wheat_ear_crest', { stepsPerSeg: 3 });
    c.addBox(14, 2, 4, 17, 4, 7, P.porcelainWhite, 'vessel', 'butter_ramekin');
    c.addBox(15, 4, 5, 16, 5, 6, P.butterYellow, 'food', 'whipped_butter');
    c.dabList([[9, 9, 10, P.porcelainWhite], [10, 9, 9, P.porcelainWhite], [5, 3, 14, P.rosemaryGreen]]);
    return c;
  },

  // 28. 莓果奶油塔 (0.014m)
  c6_feast_berry_cream_tart(ctx = {}) {
    const c = createFeastVoxelCollector(20, 16, 20, ctx);
    c.addDisc(0, 2, 10, 10, 4, 4, P.porcelainRim, 'vessel', 'pedestal_foot');
    c.addBox(9, 2, 9, 11, 5, 11, P.brassTrim, 'vessel', 'gilded_stem');
    c.addDisc(5, 6, 10, 10, 8, 8, P.porcelainWhite, 'vessel', 'pedestal_deck');
    c.addLatheVessel({
      cx: 10, cz: 10, y0: 6, yRim: 10,
      rxFoot: 6, rzFoot: 6, rxBelly: 7, rzBelly: 7, rxRim: 7, rzRim: 7,
      wallThickness: 1, footHex: P.crustMahogany, bodyHex: P.crustGolden, rimHex: P.waffleAmber,
      wellFloorY: 7, liquidY: 10, liquidHex: P.porcelainWhite, liquidSwirlHex: P.crumbSoft,
      partTag: 'fluted_shortcrust_shell',
    });
    c.addOrganicEllipsoid(8.5, 11.0, 8.8, 1.6, 1.4, 1.6, P.berryCrimson, 'food', 'strawberry_nw', P.peachBlush);
    c.addOrganicEllipsoid(11.5, 11.0, 11.2, 1.6, 1.4, 1.6, P.berryCrimson, 'food', 'strawberry_se', P.peachBlush);
    c.addOrganicEllipsoid(10.0, 11.5, 10.0, 1.5, 1.4, 1.5, P.berryCrimson, 'food', 'strawberry_center');
    c.addBox(11, 10, 7, 13, 11, 9, P.blueberryDeep, 'food', 'blueberries_ne');
    c.addBox(7, 10, 11, 9, 11, 13, P.blueberryDeep, 'food', 'blueberries_sw');
    c.dabList([
      [10, 13, 10, P.mintFresh], [9, 13, 10, P.parsleyBright],
      [11, 10, 9, P.honeyGlaze], [8, 10, 10, P.butterYellow],
    ]);
    return c;
  },

  // 29. 蜂蜜方格饼 (0.014m)
  c6_feast_honey_waffle_grid_cakes(ctx = {}) {
    const c = createFeastVoxelCollector(20, 14, 20, ctx);
    c.addLatheVessel({
      cx: 10, cz: 10, y0: 0, yRim: 3,
      rxFoot: 7, rzFoot: 7, rxBelly: 8, rzBelly: 8, rxRim: 9, rzRim: 9,
      wallThickness: 1, footHex: P.porcelainRim, bodyHex: P.celadonGlaze, rimHex: P.celadonGlaze,
      wellFloorY: 1, liquidY: 2, liquidHex: P.porcelainWhite,
      partTag: 'celadon_breakfast_plate',
    });
    c.addBox(5, 2, 5, 14, 4, 14, P.crustMahogany, 'food', 'lower_waffle', 'crust_score', P.waffleAmber);
    c.addBox(6, 4, 6, 15, 7, 15, P.waffleAmber, 'food', 'upper_waffle', 'crust_score', P.crustGolden);
    for (const gx of [8, 11, 13]) {
      for (const gz of [8, 11, 13]) {
        c.dab(gx, 5, gz, P.honeyGlaze, 'honey_pocket');
        c.grid.clear(gx, 6, gz);
      }
    }
    c.addBox(9, 7, 9, 12, 9, 12, P.butterYellow, 'food', 'melting_butter_pat');
    c.addBox(14, 2, 10, 16, 6, 12, P.honeyGlaze, 'food', 'cascading_honey_stream');
    c.addBox(7, 7, 7, 9, 8, 9, P.berryCrimson, 'food', 'fresh_strawberry');
    c.dabList([
      [13, 7, 7, P.blueberryDeep], [7, 7, 13, P.blueberryDeep],
      [10, 9, 10, P.mintFresh],
    ]);
    return c;
  },

  // 30. 肉桂苹果派 (0.015m)
  c6_feast_cinnamon_apple_lattice_pie(ctx = {}) {
    const c = createFeastVoxelCollector(20, 14, 20, ctx);
    c.addDisc(0, 1, 10, 10, 8, 8, P.oakDark, 'vessel', 'oak_pie_trivet');
    c.addLatheVessel({
      cx: 10, cz: 10, y0: 1, yRim: 6,
      rxFoot: 6, rzFoot: 6, rxBelly: 7, rzBelly: 7, rxRim: 8, rzRim: 8,
      wallThickness: 1, footHex: P.porcelainRim, bodyHex: P.porcelainWhite, rimHex: P.crustGolden,
      wellFloorY: 2, liquidY: 6, liquidHex: P.honeyGlaze, liquidSwirlHex: P.crispySkinAmber,
      partTag: 'fluted_pie_dish',
    });
    // Woven golden lattice pastry ribbons across spiced cinnamon-apple filling
    c.addBox(5, 6, 7, 15, 7, 8, P.waffleAmber, 'food', 'lattice_z1');
    c.addBox(5, 6, 10, 15, 7, 11, P.waffleAmber, 'food', 'lattice_z2');
    c.addBox(5, 6, 12, 15, 7, 13, P.waffleAmber, 'food', 'lattice_z3');
    c.addBox(7, 6, 5, 8, 7, 15, P.crustGolden, 'food', 'lattice_x1');
    c.addBox(11, 6, 5, 12, 7, 15, P.crustGolden, 'food', 'lattice_x2');
    c.addBox(7, 7, 8, 12, 8, 9, P.cinnamonBark, 'food', 'cinnamon_quill');
    c.addOrganicEllipsoid(11.0, 8.2, 11.0, 1.8, 1.4, 1.8, P.porcelainWhite, 'food', 'vanilla_cream_scoop', P.creamBroth);
    c.dabList([[11, 10, 11, P.mintFresh], [9, 6, 11, P.berryCrimson], [12, 6, 9, P.butterYellow]]);
    return c;
  },

  // 31. 冰镇蜜桃饮 (0.016m)
  c6_feast_iced_peach_nectar_pitcher(ctx = {}) {
    const c = createFeastVoxelCollector(20, 18, 18, ctx);
    c.addPlatterBoard({
      x0: 2, x1: 18, z0: 4, z1: 14, y0: 0, thickness: 1, rimHeight: 1, chamfer: 1,
      deckHex: P.oakLight, rimHex: P.oakWarm, grainHex: P.bambooWicker, partTag: 'teak_summer_tray',
    });
    c.addLatheVessel({
      cx: 8, cz: 9, y0: 1, yRim: 13,
      rxFoot: 3, rzFoot: 3, rxBelly: 4, rzBelly: 4, rxRim: 4, rzRim: 4,
      wallThickness: 1, footHex: P.glassFrost, bodyHex: P.glassFrost,
      bandHex: P.peachBlush, rimHex: P.iceCrystal,
      wellFloorY: 2, liquidY: 12, liquidHex: P.peachNectar, liquidSwirlHex: P.peachBlush,
      partTag: 'faceted_glass_pitcher',
    });
    c.addBox(3, 5, 8, 5, 11, 10, P.glassFrost, 'vessel', 'glass_pitcher_handle');
    c.addBox(7, 12, 8, 10, 14, 10, P.iceCrystal, 'food', 'floating_ice_cubes');
    c.addBox(10, 12, 7, 12, 15, 9, P.orangeSlice, 'food', 'rim_peach_wedge');
    // Companion chilled tumbler
    c.addBox(13, 1, 7, 16, 7, 11, P.glassFrost, 'vessel', 'chilled_tumbler');
    c.addBox(14, 2, 8, 15, 7, 10, P.peachNectar, 'food', 'tumbler_nectar');
    c.dabList([
      [8, 14, 9, P.mintFresh], [7, 14, 9, P.parsleyBright],
      [14, 7, 9, P.iceCrystal], [15, 7, 10, P.berryCrimson], [11, 15, 8, P.lemonYellow],
    ]);
    return c;
  },

  // 32. 热红酒锡杯 (0.015m)
  c6_feast_spiced_mulled_wine_pewter_cup(ctx = {}) {
    const c = createFeastVoxelCollector(20, 18, 20, ctx);
    c.addDisc(0, 1, 10, 10, 7, 7, P.pewterBody, 'vessel', 'pewter_saucer');
    c.addDisc(1, 3, 10, 10, 4, 4, P.pewterHighlight, 'vessel', 'goblet_foot');
    c.addBox(9, 3, 9, 11, 6, 11, P.brassTrim, 'vessel', 'goblet_brass_stem');
    c.addLatheVessel({
      cx: 10, cz: 10, y0: 6, yRim: 13,
      rxFoot: 3, rzFoot: 3, rxBelly: 5, rzBelly: 5, rxRim: 5, rzRim: 5,
      wallThickness: 1, footHex: P.pewterBody, bodyHex: P.pewterBody,
      bandHex: P.brassTrim, rimHex: P.pewterHighlight,
      wellFloorY: 7, liquidY: 12, liquidHex: P.mulledRuby, liquidSwirlHex: P.redWineSauce,
      partTag: 'pewter_mulled_goblet',
    });
    c.addBox(4, 8, 9, 6, 12, 11, P.pewterHighlight, 'vessel', 'goblet_ear_l');
    c.addBox(14, 8, 9, 16, 12, 11, P.pewterHighlight, 'vessel', 'goblet_ear_r');
    c.addBox(8, 12, 9, 11, 13, 12, P.orangeSlice, 'food', 'spiced_orange_wheel');
    c.addBox(11, 11, 8, 13, 16, 9, P.cinnamonBark, 'food', 'steeping_cinnamon_quill');
    c.addBox(5, 1, 12, 8, 2, 14, P.orangeSlice, 'food', 'saucer_orange_slice');
    c.dabList([
      [9, 13, 10, P.lemonYellow], [10, 12, 8, P.searBarkDark],
      [13, 1, 13, P.berryCrimson], [14, 1, 12, P.honeyGlaze],
    ]);
    return c;
  },
});
