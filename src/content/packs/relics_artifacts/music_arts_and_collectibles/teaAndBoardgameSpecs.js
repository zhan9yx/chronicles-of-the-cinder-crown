/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/teaAndBoardgameSpecs.js
 * Group 3: 12 Tea Ceremony, Coffee Brewing & Tabletop Board-Game Collectibles
 * (`category: 'prop' | 'relic'`, `baseClass: 'IsekaiRelicAndGuildArtifactBase'`,
 * `voxelSizeMeters` in [0.014, 0.015]) upgraded in Resculpt Wave R2-07a to V2 Sculpted Baked-AO Craft.
 *
 * Strictly zero smooth geometry words anywhere in source.
 */

import { CH_GLOSS, CH_MATTE } from './collectibleVoxelMesher.js';

export const TEA_AND_BOARDGAME_SPECS = Object.freeze([
  // 25. 大理石棋盘
  Object.freeze({
    id: 'c11_col_marble_dualtone_chess',
    collectibleGroup: 'tea_and_boardgames',
    name: '大理石棋盘',
    nameEn: 'Dual-Tone Marble Chessboard Set',
    lore: '胡桃木镶铜边底座内嵌黑白交错抛光大理石棋格，双方黑曜与雪花石精雕王后战车棋子列阵对峙，对弈落子清脆沉稳。',
    category: 'prop',
    voxelSizeMeters: 0.015,
    gridDims: [26, 16, 26],
    declaredPrimitives: 52,
    declaredVertices: 2400,
    rarityTier: 2,
    familyId: 'tabletop_boardgame',
    variantId: 'marble_obsidian_alabaster_chess_v1',
    biomeTags: ['tavern_hearth', 'noble_salon'],
    cultureTags: ['kingdom_morningstar', 'commonwealth_copperanvil'],
    sourceEventTags: ['grandmaster_tavern_match', 'stonecutter_gift_set'],
    tags: ['collectible', 'boardgame', 'chessboard', 'marble_craft', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(2, 2, 23, 23, p.velvetCrimson);
      // 4x4 macro-tiled (4x4 voxels per tile = 16x16 field) polished alabaster & obsidian marble board at vy = 4
      g.box(5, 4, 5, 20, 4, 20, (ix, _iy, iz) => {
        const tx = ((ix - 5) >> 2) & 1;
        const tz = ((iz - 5) >> 2) & 1;
        return (tx ^ tz) === 0 ? p.porcelainWhite : p.ironDark;
      }, CH_GLOSS);
      // Sculpted alabaster-and-gold royal ranks (z = 6..8) vs obsidian-and-cobalt ranks (z = 17..19)
      for (const [px, h, topHex] of [
        [6, 8, p.porcelainShade],
        [9, 9, p.porcelainWhite],
        [12, 12, p.amberGlow],
        [15, 11, p.porcelainWhite],
        [18, 8, p.porcelainShade],
      ]) {
        g.box(px, 5, 6, px + 1, h, 7, p.porcelainShade, CH_GLOSS);
        g.set(px, h + 1, 6, topHex, CH_GLOSS);
      }
      for (const [px, h, topHex] of [
        [6, 8, p.ebony],
        [9, 9, p.ironDark],
        [12, 12, p.cobaltLight],
        [15, 11, p.ebony],
        [18, 8, p.ebony],
      ]) {
        g.box(px, 5, 18, px + 1, h, 19, p.ebony, CH_GLOSS);
        g.set(px, h + 1, 18, topHex, CH_GLOSS);
      }
    },
  }),

  // 26. 木雕塔防棋
  Object.freeze({
    id: 'c11_col_tavern_wood_siege_game',
    collectibleGroup: 'tea_and_boardgames',
    name: '木雕塔防棋',
    nameEn: 'Tavern Carved-Wood Siege Boardgame',
    lore: '四境酒馆风靡的橡木凹凸地形攻城战棋盘，中央立微缩灰石角楼模型，红蓝双色彩绘木兵与投石车棋子环绕布阵。',
    category: 'prop',
    voxelSizeMeters: 0.015,
    gridDims: [26, 18, 26],
    declaredPrimitives: 54,
    declaredVertices: 2500,
    rarityTier: 2,
    familyId: 'tabletop_boardgame',
    variantId: 'oak_terrain_citadel_siege_game_v1',
    biomeTags: ['wayside_inn', 'garrison_barracks'],
    cultureTags: ['marches_ironthorn', 'kingdom_morningstar'],
    sourceEventTags: ['rainy_night_inn_tournament', 'veteran_woodcarver_set'],
    tags: ['collectible', 'boardgame', 'siege_wargame', 'tavern_game', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(2, 2, 23, 23, p.teaEmerald);
      // Carved oak relief-terrain tactical board (`y = 4..5`) with highland terrace & river ford
      g.box(5, 4, 5, 20, 4, 20, p.birchShade, CH_MATTE);
      g.box(8, 5, 8, 17, 5, 17, p.bambooGreen, CH_MATTE);
      g.box(5, 4, 12, 8, 4, 13, p.seaTeal, CH_GLOSS);
      // Central miniature grey-stone citadel keep (`x = 10..15, y = 6..14, z = 10..15`) with 4 crenelations & banner
      g.box(10, 6, 10, 15, 13, 15, p.ironDark, CH_MATTE);
      for (const [cx, cz] of [[10, 10], [15, 10], [10, 15], [15, 15]]) {
        g.set(cx, 14, cz, p.veinsilverShade, CH_MATTE);
      }
      g.box(12, 14, 12, 12, 16, 12, p.brassLight, CH_GLOSS);
      g.box(13, 15, 12, 14, 16, 12, p.amberGlow, CH_MATTE);
      // Crimson siege catapult & infantry tokens on -X vs cobalt defender tokens on +X
      g.box(6, 5, 7, 7, 8, 9, p.coralRed, CH_MATTE);
      g.box(6, 5, 15, 7, 7, 17, p.coralRed, CH_MATTE);
      g.box(18, 5, 8, 19, 8, 10, p.cobaltLight, CH_MATTE);
      g.box(18, 5, 15, 19, 7, 17, p.cobaltBlue, CH_MATTE);
    },
  }),

  // 27. 烫金占卜牌
  Object.freeze({
    id: 'c11_col_gilt_parchment_oracle',
    collectibleGroup: 'tea_and_boardgames',
    name: '烫金占卜牌',
    nameEn: 'Gilt-Edged Parchment Divination Deck',
    lore: '紫丝绒衬垫木盘上呈扇形铺开三张金箔压边羊皮星象牌，牌背绘群青星轨，旁置整叠牌盒与一枚紫晶镇牌石。',
    category: 'relic',
    voxelSizeMeters: 0.014,
    gridDims: [26, 16, 22],
    declaredPrimitives: 50,
    declaredVertices: 2300,
    rarityTier: 3,
    familyId: 'tabletop_card_deck',
    variantId: 'gilt_astral_parchment_deck_v1',
    biomeTags: ['astrologer_tent', 'candlelit_parlor'],
    cultureTags: ['neutral_astral_monastic_order', 'neutral_mistfen_apothecary_coven'],
    sourceEventTags: ['moonrise_fortune_reading', 'illuminated_card_press'],
    tags: ['collectible', 'card_game', 'oracle_deck', 'gilt_parchment', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(2, 2, 23, 19, p.amethystCrystal);
      // Left: gilded cobalt-enamel oracle deck casket (`x = 5..10, y = 4..8, z = 6..15`) + glowing amethyst cluster
      g.box(5, 4, 6, 10, 8, 15, p.cobaltBlue, CH_GLOSS);
      g.box(5, 8, 6, 10, 8, 15, p.brassLight, CH_GLOSS);
      g.box(7, 9, 9, 9, 13, 12, p.amethystCrystal, CH_GLOSS);
      g.box(8, 11, 10, 8, 14, 11, p.amethystLight, CH_GLOSS);
      // Right: 3 fanned gilt-edged parchment divination cards (`x = 12..21`) with celestial emblems
      for (const [cx, cz, vy, motifHex] of [
        [12, 5, 4, p.coralRed],
        [15, 8, 4, p.amberGlow],
        [18, 11, 4, p.glassCyan],
      ]) {
        g.box(cx, vy, cz, cx + 3, vy, cz + 5, p.parchment, CH_MATTE);
        g.box(cx + 1, vy + 1, cz + 2, cx + 2, vy + 1, cz + 3, motifHex, CH_GLOSS);
      }
    },
  }),

  // 28. 骨雕双陆匣
  Object.freeze({
    id: 'c11_col_bonecarved_backgammon',
    collectibleGroup: 'tea_and_boardgames',
    name: '骨雕双陆匣',
    nameEn: 'Bone-Inlaid Backgammon Dice Box',
    lore: '对开式红木铜铰链双陆棋匣，盘面拼贴深浅兽骨三角尖道，配乌木白骨双色圆饼棋子、皮摇盅与两粒朱点骨骰。',
    category: 'prop',
    voxelSizeMeters: 0.014,
    gridDims: [26, 16, 22],
    declaredPrimitives: 52,
    declaredVertices: 2400,
    rarityTier: 2,
    familyId: 'tabletop_boardgame',
    variantId: 'hinged_bone_inlay_backgammon_v1',
    biomeTags: ['port_tavern', 'caravan_rest_house'],
    cultureTags: ['kingdom_greyharbor_south', 'neutral_steppe_nomad_khanate'],
    sourceEventTags: ['sailor_dice_wager', 'bone_inlay_craftsman'],
    tags: ['collectible', 'boardgame', 'backgammon', 'dice_box', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(2, 2, 23, 19, p.velvetCrimson);
      // Open twin-tray mahogany backgammon case (`x = 4..21, y = 4..6, z = 4..17`) with central brass hinge bar
      g.box(4, 4, 4, 21, 6, 17, p.walnutMid, CH_MATTE);
      g.box(12, 4, 4, 13, 7, 17, p.brassBase, CH_GLOSS);
      // Recessed bone-inlaid left & right playing courts (`y = 5`)
      g.box(5, 5, 5, 11, 6, 16, (ix) => (((ix - 5) >> 1) % 2 === 0 ? p.birchCream : p.pearwood), CH_MATTE);
      g.box(14, 5, 5, 20, 6, 16, (ix) => (((ix - 14) >> 1) % 2 === 0 ? p.birchCream : p.pearwood), CH_MATTE);
      // Upright stitched leather dice shaker cup (`x = 6..9, y = 7..13, z = 8..11`) + stacked checkers & 2 ivory dice
      g.octagonalSlice(8, 10, 7, 13, 2, 2, 1, p.walnutDeep, CH_MATTE);
      g.octagonalSlice(8, 10, 12, 13, 2, 2, 1, p.ebony, CH_MATTE);
      g.box(15, 7, 7, 16, 8, 8, p.porcelainWhite, CH_GLOSS);
      g.set(15, 8, 7, p.coralRed, CH_GLOSS);
      g.box(18, 7, 11, 19, 8, 12, p.porcelainWhite, CH_GLOSS);
      g.set(19, 8, 12, p.coralRed, CH_GLOSS);
    },
  }),

  // 29. 白瓷功夫茶
  Object.freeze({
    id: 'c11_col_porcelain_gaiwan_teaset',
    collectibleGroup: 'tea_and_boardgames',
    name: '白瓷功夫茶',
    nameEn: 'White-Porcelain Gaiwan Tea Service',
    lore: '镂空排水竹茶盘上陈列羊脂白瓷三才盖碗、澄澈公道杯与三只品茗小杯，碧绿茶汤清香袅袅，尽显闲适慢活雅趣。',
    category: 'prop',
    voxelSizeMeters: 0.014,
    gridDims: [26, 18, 22],
    declaredPrimitives: 54,
    declaredVertices: 2450,
    rarityTier: 2,
    familyId: 'tea_ceremony_set',
    variantId: 'bamboo_tray_white_gaiwan_set_v1',
    biomeTags: ['bamboo_teahouse', 'homeland_veranda'],
    cultureTags: ['concord_emerald_bough', 'kingdom_greyharbor_south'],
    sourceEventTags: ['spring_first_flush_tasting', 'porcelain_teaware_gift'],
    tags: ['collectible', 'tea_set', 'gaiwan', 'slow_life', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(2, 2, 23, 19, p.bambooGreen);
      // Slatted drainage bamboo tea board (`x = 4..21, y = 4..5, z = 4..17`)
      g.box(4, 4, 4, 21, 5, 17, p.bambooGreen, CH_MATTE);
      for (let vz = 6; vz <= 15; vz += 3) {
        g.box(6, 5, vz, 19, 5, vz, p.bambooLight, CH_MATTE);
      }
      // Left-rear: white-porcelain Sancai Gaiwan (`cx = 8, cz = 9, y = 6..14`) with coral saucer & gold finial
      g.octagonalSlice(8, 9, 6, 6, 3, 3, 1, p.coralRed, CH_GLOSS);
      g.octagonalSlice(8, 9, 7, 11, 3, 3, 1, p.porcelainWhite, CH_GLOSS);
      g.octagonalSlice(8, 9, 12, 13, 2, 2, 1, p.porcelainShade, CH_GLOSS);
      g.set(8, 14, 9, p.amberGold, CH_GLOSS);
      // Right-rear: cyan-glass fairness pitcher (`cx = 16, cz = 9, y = 6..13`) filled with emerald tea infusion
      g.octagonalSlice(16, 9, 6, 9, 3, 3, 1, p.teaEmerald, CH_GLOSS);
      g.octagonalSlice(16, 9, 10, 13, 3, 3, 1, p.glassCyan, CH_GLOSS, 2);
      g.box(19, 8, 9, 20, 12, 9, p.glassCyan, CH_GLOSS);
      // Front row: 3 delicate white-porcelain tasting cups (`x = 6, 12, 18, z = 14, y = 6..8`) with green tea
      for (const cx of [6, 12, 18]) {
        g.box(cx, 6, 13, cx + 2, 8, 15, p.porcelainWhite, CH_GLOSS);
        g.set(cx + 1, 8, 14, p.teaEmerald, CH_GLOSS);
      }
    },
  }),

  // 30. 胡桃磨豆机
  Object.freeze({
    id: 'c11_col_walnut_crank_grinder',
    collectibleGroup: 'tea_and_boardgames',
    name: '胡桃磨豆机',
    nameEn: 'Hand-Crank Walnut Bean Grinder',
    lore: '榫卯深色胡桃木方匣配抽拉接粉小屉，顶部敞口黄铜盛豆碗连铸铁弯柄手摇轮，细磨烘焙咖啡豆时满室醇香浓郁。',
    category: 'prop',
    voxelSizeMeters: 0.014,
    gridDims: [22, 28, 22],
    declaredPrimitives: 50,
    declaredVertices: 2300,
    rarityTier: 1,
    familyId: 'coffee_brewing_gear',
    variantId: 'walnut_brass_hopper_grinder_v1',
    biomeTags: ['morning_cafe', 'homeland_kitchen'],
    cultureTags: ['commonwealth_copperanvil', 'kingdom_morningstar'],
    sourceEventTags: ['roastery_morning_blend', 'cabinetmaker_craft_fair'],
    tags: ['collectible', 'coffee_gear', 'bean_grinder', 'slow_life', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(4, 4, 17, 17, p.velvetCrimson);
      // Dovetail walnut coffee-mill box (`x = 6..15, y = 4..14, z = 6..15`)
      g.box(6, 4, 6, 15, 14, 15, p.walnutMid, CH_MATTE);
      g.box(5, 13, 5, 16, 14, 16, p.walnutLight, CH_MATTE);
      // Slightly pulled-out front coffee-grounds drawer (`z = 15..18, y = 5..9`) with dark grounds & brass knob
      g.box(8, 5, 15, 13, 9, 18, p.pearwood, CH_MATTE);
      g.box(9, 9, 15, 12, 9, 17, p.walnutDeep, CH_MATTE);
      g.set(10, 7, 19, p.brassLight, CH_GLOSS);
      // Hammered brass open bean-hopper bowl (`y = 15..19`) holding dark roasted coffee beans
      g.sculptProfileStack(11, 11, [
        [15, 16, 3, 3, 0, p.brassBase, CH_GLOSS],
        [17, 17, 4, 4, 0, p.walnutDeep, CH_MATTE],
        [18, 19, 4, 4, 2, p.brassLight, CH_GLOSS],
      ]);
      // Cast-iron central spindle (`y = 17..23`), S-curved crank arm (`x = 11..18`) & coral-red wooden knob
      g.box(10, 17, 10, 11, 23, 11, p.ironDark, CH_GLOSS);
      g.box(10, 23, 10, 18, 24, 11, p.ironDark, CH_GLOSS);
      g.box(17, 24, 10, 18, 26, 11, p.coralRed, CH_MATTE);
    },
  }),

  // 31. 黄铜虹吸壶
  Object.freeze({
    id: 'c11_col_brass_siphon_brewer',
    collectibleGroup: 'tea_and_boardgames',
    name: '黄铜虹吸壶',
    nameEn: 'Brass Spirit-Lamp Siphon Brewer',
    lore: '黄铜立架悬托上下双层耐热吹制玻璃壶，底座棉芯酒精灯燃起幽蓝暖焰，蒸汽顶升琥珀咖啡液翻涌如炼金奇观。',
    category: 'prop',
    voxelSizeMeters: 0.015,
    gridDims: [22, 30, 22],
    declaredPrimitives: 54,
    declaredVertices: 2450,
    rarityTier: 3,
    familyId: 'coffee_brewing_gear',
    variantId: 'brass_stand_glass_siphon_v1',
    biomeTags: ['clockwork_cafe', 'alchemist_lounge'],
    cultureTags: ['commonwealth_copperanvil', 'neutral_clockwork_relic_expedition'],
    sourceEventTags: ['precision_brew_exhibition', 'glassworks_guild_patent'],
    tags: ['collectible', 'coffee_gear', 'siphon_brewer', 'slow_life', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(4, 4, 17, 17, p.cobaltBlue);
      // Brass vertical laboratory stand (`x = 5..6, y = 4..23`) + waist clamp collar (`y = 15..16`) + walnut side grip
      g.box(5, 4, 10, 6, 23, 11, p.brassBase, CH_GLOSS);
      g.box(6, 15, 10, 12, 16, 12, p.brassLight, CH_GLOSS);
      g.box(2, 15, 10, 5, 16, 11, p.walnutDeep, CH_MATTE);
      // Copper alcohol spirit burner at base (`y = 4..7`) + cyan/amber spirit flame (`y = 8..9`)
      g.octagonalSlice(12, 11, 4, 7, 3, 3, 1, p.copperBase, CH_GLOSS);
      g.box(11, 8, 10, 12, 9, 11, p.amberGlow, CH_GLOSS);
      g.set(12, 8, 12, p.glassCyan, CH_GLOSS);
      // Lower heatproof glass coffee bulb (`y = 10..15`) & upper infusion glass funnel (`y = 17..25`) + brass dome lid
      g.sculptProfileStack(12, 11, [
        [10, 12, 4, 4, 0, p.walnutDeep, CH_GLOSS],
        [13, 15, 4, 4, 0, p.glassCyan, CH_GLOSS],
        [17, 20, 3, 3, 0, p.amberGold, CH_GLOSS],
        [21, 24, 4, 4, 0, p.glassCyan, CH_GLOSS],
        [25, 26, 3, 3, 0, p.brassLight, CH_GLOSS],
      ]);
      g.set(12, 27, 11, p.amberGlow, CH_GLOSS);
    },
  }),

  // 32. 银托冰茶组
  Object.freeze({
    id: 'c11_col_silver_iced_tea_decanter',
    collectibleGroup: 'tea_and_boardgames',
    name: '银托冰茶组',
    nameEn: 'Veinsilver-Tray Iced Tea Carafe Set',
    lore: '雕花纹银圆角托盘上置修长冰裂纹玻璃冷泡茶壶与两只高脚杯，琥珀果茶内浮着薄荷翠叶与柠檬金片，消暑沁心。',
    category: 'prop',
    voxelSizeMeters: 0.014,
    gridDims: [26, 26, 20],
    declaredPrimitives: 52,
    declaredVertices: 2400,
    rarityTier: 2,
    familyId: 'tea_ceremony_set',
    variantId: 'veinsilver_tray_iced_tea_carafe_v1',
    biomeTags: ['garden_gazebo', 'harbor_terrace'],
    cultureTags: ['kingdom_morningstar', 'kingdom_greyharbor_south'],
    sourceEventTags: ['midsummer_garden_party', 'silversmith_tableware'],
    tags: ['collectible', 'tea_set', 'iced_tea', 'veinsilver', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(2, 3, 23, 16, p.seaTeal);
      // Engraved Veinsilver gallery serving tray (`x = 4..21, y = 4, z = 5..14`)
      g.box(4, 4, 5, 21, 4, 14, p.veinsilver, CH_GLOSS);
      // Tall waisted crackle-glass iced-tea carafe (`cx = 9, cz = 10, y = 5..23`) with mint & lemon garnish
      g.sculptProfileStack(9, 10, [
        [5, 13, 3, 3, 0, p.amberGold, CH_GLOSS],
        [14, 16, 3, 3, 0, p.amberGlow, CH_GLOSS],
        [17, 18, 2, 2, 0, p.teaEmerald, CH_GLOSS],
        [19, 22, 3, 3, 1, p.glassCyan, CH_GLOSS],
      ]);
      // Veinsilver side handle on -X (`x = 4..6, y = 10..20`)
      g.sculptCurvedSpine(
        [
          { x: 6, y: 20, z: 10, r: 0.7 },
          { x: 4, y: 15, z: 10, r: 0.7 },
          { x: 6, y: 10, z: 10, r: 0.7 },
        ],
        [p.veinsilverShade, p.veinsilver],
        CH_GLOSS
      );
      // Two stemmed crystal iced-tea goblets on +X (`x = 15` and `x = 19, y = 5..13`)
      for (const gx of [15, 19]) {
        g.box(gx, 5, 9, gx + 1, 8, 10, p.glassCyan, CH_GLOSS);
        g.box(gx, 9, 9, gx + 1, 13, 10, p.amberGold, CH_GLOSS);
        g.set(gx, 13, 10, p.amberGlow, CH_GLOSS);
      }
    },
  }),

  // 33. 双耳铜暖壶
  Object.freeze({
    id: 'c11_col_twinlug_copper_warmer',
    collectibleGroup: 'tea_and_boardgames',
    name: '双耳铜暖壶',
    nameEn: 'Twin-Lug Copper Mulled-Wine Warmer',
    lore: '槌目纹紫铜高腹茶酒暖炉，腹下设通风炭火膛保持热饮微沸，两侧弯起雕花黄铜双耳并配小龙头开关，冬夜聚饮必备。',
    category: 'relic',
    voxelSizeMeters: 0.015,
    gridDims: [24, 28, 24],
    declaredPrimitives: 54,
    declaredVertices: 2500,
    rarityTier: 3,
    familyId: 'tea_ceremony_set',
    variantId: 'hammered_copper_samovar_warmer_v1',
    biomeTags: ['snowbound_lodge', 'guild_dining_hall'],
    cultureTags: ['marches_ironthorn', 'commonwealth_copperanvil'],
    sourceEventTags: ['frostgate_winter_hearth', 'coppersmith_masterwork'],
    tags: ['collectible', 'tea_warmer', 'copper_samovar', 'winter_hearth', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(4, 4, 19, 19, p.velvetCrimson);
      // Pierced dark-iron charcoal firebox pedestal (`y = 4..8`) with glowing amber/coral coal vents
      g.box(9, 4, 9, 14, 8, 14, p.ironDark, CH_GLOSS);
      g.box(10, 5, 14, 13, 6, 14, p.amberGlow, CH_GLOSS);
      g.set(11, 5, 14, p.coralRed, CH_GLOSS);
      // Hammered red-copper samovar urn (`y = 9..21`) banded in brass + chimney crown (`y = 22..26`)
      g.sculptProfileStack(12, 12, [
        [9, 11, 4, 4, 0, p.copperBase, CH_GLOSS],
        [12, 16, 5, 5, 0, p.copperBase, CH_GLOSS],
        [17, 18, 5, 5, 0, p.brassBase, CH_GLOSS],
        [19, 21, 4, 4, 0, p.copperBase, CH_GLOSS],
        [22, 24, 3, 3, 0, p.brassLight, CH_GLOSS],
        [25, 26, 2, 2, 0, p.amberGlow, CH_GLOSS],
      ]);
      // Twin sculpted curved brass lug handles on -X and +X + front brass dragon-tap spigot
      g.sculptCurvedSpine(
        [
          { x: 7, y: 18, z: 12, r: 0.7 },
          { x: 4, y: 19, z: 12, r: 0.7 },
          { x: 5, y: 14, z: 12, r: 0.7 },
          { x: 7, y: 13, z: 12, r: 0.7 },
        ],
        [p.brassLight, p.brassBase],
        CH_GLOSS
      );
      g.sculptCurvedSpine(
        [
          { x: 17, y: 18, z: 12, r: 0.7 },
          { x: 20, y: 19, z: 12, r: 0.7 },
          { x: 19, y: 14, z: 12, r: 0.7 },
          { x: 17, y: 13, z: 12, r: 0.7 },
        ],
        [p.brassLight, p.brassBase],
        CH_GLOSS
      );
      g.box(11, 12, 17, 12, 14, 19, p.brassLight, CH_GLOSS);
    },
  }),

  // 34. 绘金点心架
  Object.freeze({
    id: 'c11_col_gilt_tiered_pastry_stand',
    collectibleGroup: 'tea_and_boardgames',
    name: '绘金点心架',
    nameEn: 'Gilt-Porcelain Tiered Pastry Stand',
    lore: '中轴黄铜提环串起三层描金边粉青白瓷圆角果盘，层层摆满覆盆子酥塔、开心果小饼与柠檬糖霜糕，午后茶席颜值担当。',
    category: 'prop',
    voxelSizeMeters: 0.015,
    gridDims: [24, 28, 24],
    declaredPrimitives: 56,
    declaredVertices: 2550,
    rarityTier: 2,
    familyId: 'tea_ceremony_set',
    variantId: 'threetier_gilt_porcelain_pastry_stand_v1',
    biomeTags: ['patisserie_salon', 'estate_conservatory'],
    cultureTags: ['kingdom_morningstar'],
    sourceEventTags: ['royal_bakery_tea_service', 'porcelain_gilder_showcase'],
    tags: ['collectible', 'pastry_stand', 'tea_party', 'slow_life', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(4, 4, 19, 19, p.cobaltBlue);
      // Central gilded brass spindle (`y = 4..26`) & top carry loop
      g.box(11, 4, 11, 12, 25, 12, p.brassLight, CH_GLOSS);
      g.box(10, 25, 11, 13, 27, 12, p.amberGlow, CH_GLOSS);
      // 3 graduated gilt-edged porcelain & celadon octagonal plates + miniature colorful pastries
      g.octagonalSlice(12, 12, 7, 7, 7, 7, 3, p.porcelainWhite, CH_GLOSS);
      g.mirroredBox(7, 8, 11, 8, 9, 12, p.coralRed, CH_MATTE);
      g.box(11, 8, 16, 12, 9, 17, p.teaEmerald, CH_MATTE);

      g.octagonalSlice(12, 12, 14, 14, 5, 5, 2, p.celadonJade, CH_GLOSS);
      g.mirroredBox(8, 15, 11, 9, 16, 12, p.amberGlow, CH_MATTE);

      g.octagonalSlice(12, 12, 20, 20, 4, 4, 1, p.porcelainWhite, CH_GLOSS);
      g.box(11, 21, 13, 12, 22, 14, p.amethystLight, CH_MATTE);
    },
  }),

  // 35. 铁艺香薰炉
  Object.freeze({
    id: 'c11_col_wroughtiron_incense_stove',
    collectibleGroup: 'tea_and_boardgames',
    name: '铁艺香薰炉',
    nameEn: 'Wrought-Iron Filigree Incense Burner',
    lore: '黑铁锻打镂空藤蔓四足小香炉，炉膛红泥炭钵煨着雪松与龙涎香丸，青铜镂花炉盖徐徐透出安神暖香。',
    category: 'relic',
    voxelSizeMeters: 0.014,
    gridDims: [22, 26, 22],
    declaredPrimitives: 52,
    declaredVertices: 2350,
    rarityTier: 2,
    familyId: 'aromatherapy_vessel',
    variantId: 'wroughtiron_bronze_dome_censer_v1',
    biomeTags: ['meditation_study', 'apothecary_parlor'],
    cultureTags: ['neutral_mistfen_apothecary_coven', 'neutral_astral_monastic_order'],
    sourceEventTags: ['evening_incense_blending', 'blacksmith_filigree_work'],
    tags: ['collectible', 'incense_burner', 'aromatherapy', 'slow_life', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(4, 4, 17, 17, p.teaEmerald);
      // Four curved wrought-ebony scroll feet (`y = 4..7`)
      for (const [cx, cz] of [[7, 7], [14, 7], [7, 14], [14, 14]]) {
        g.box(cx, 4, cz, cx + 1, 7, cz + 1, p.ebony, CH_MATTE);
      }
      // Wrought-iron filigree censer bowl (`y = 7..15`) showing glowing terracotta & amber ember vents
      g.sculptProfileStack(11, 11, [
        [7, 9, 4, 4, 0, p.ironDark, CH_GLOSS],
        [10, 13, 5, 5, 0, p.ironDark, CH_GLOSS],
        [14, 15, 4, 4, 0, p.copperBase, CH_GLOSS],
        [16, 19, 4, 4, 0, p.bronzePatina, CH_GLOSS],
        [20, 21, 3, 3, 0, p.bronzePatina, CH_GLOSS],
      ]);
      for (const [vx, vz] of [[11, 16], [11, 6], [16, 11], [6, 11]]) {
        g.box(vx, 11, vz, vx, 12, vz, p.amberGlow, CH_GLOSS);
      }
      // Twin wrought-iron scroll ears & golden lotus finial (`y = 22..24`)
      g.box(5, 12, 10, 6, 15, 12, p.ebony, CH_MATTE);
      g.box(16, 12, 10, 17, 15, 12, p.ebony, CH_MATTE);
      g.box(10, 22, 10, 12, 24, 12, p.brassLight, CH_GLOSS);
    },
  }),

  // 36. 竹筹记分盘
  Object.freeze({
    id: 'c11_col_bamboo_tally_chip_tray',
    collectibleGroup: 'tea_and_boardgames',
    name: '竹筹记分盘',
    nameEn: 'Carved-Bamboo Tally Chip Tray',
    lore: '老湘竹挖槽分格的四格筹码收纳盘，分门码放朱漆、青玉、白骨与黄铜四色刻花记分长筹，牌局茶会清点一目了然。',
    category: 'relic',
    voxelSizeMeters: 0.014,
    gridDims: [26, 16, 22],
    declaredPrimitives: 50,
    declaredVertices: 2300,
    rarityTier: 1,
    familyId: 'tabletop_card_deck',
    variantId: 'four_slot_bamboo_tally_tray_v1',
    biomeTags: ['canal_teahouse', 'merchant_club'],
    cultureTags: ['concord_emerald_bough', 'kingdom_greyharbor_south'],
    sourceEventTags: ['teahouse_parlor_tournament', 'bamboo_carver_specialty'],
    tags: ['collectible', 'tally_chips', 'boardgame', 'bamboo_craft', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(2, 2, 23, 19, p.velvetCrimson);
      // Four-compartment carved湘竹 tally tray (`x = 4..21, y = 4..8, z = 4..17`)
      g.box(4, 4, 4, 21, 5, 17, p.bambooGreen, CH_MATTE);
      g.box(4, 5, 4, 21, 7, 5, p.bambooLight, CH_MATTE);
      g.box(4, 5, 16, 21, 7, 17, p.bambooLight, CH_MATTE);
      g.box(4, 5, 4, 5, 7, 17, p.bambooLight, CH_MATTE);
      g.box(20, 5, 4, 21, 7, 17, p.bambooLight, CH_MATTE);
      g.box(12, 5, 5, 13, 7, 16, p.bambooLight, CH_MATTE);
      g.box(5, 5, 10, 20, 7, 11, p.bambooLight, CH_MATTE);
      // 4 color-coded stacked tally stick bundles + standing jade banker seal at rear gallery (`y = 8..13`)
      g.box(6, 6, 6, 11, 8, 9, p.coralRed, CH_MATTE);
      g.box(6, 6, 12, 11, 7, 15, p.celadonJade, CH_GLOSS);
      g.box(14, 6, 6, 19, 8, 9, p.porcelainWhite, CH_MATTE);
      g.box(14, 6, 12, 19, 7, 15, p.brassLight, CH_GLOSS);
      g.box(11, 8, 4, 14, 13, 5, p.celadonJade, CH_GLOSS);
      g.set(12, 13, 4, p.amberGlow, CH_GLOSS);
    },
  }),
]);
