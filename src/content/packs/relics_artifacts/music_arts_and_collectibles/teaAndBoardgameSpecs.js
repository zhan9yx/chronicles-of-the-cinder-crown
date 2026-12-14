/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/teaAndBoardgameSpecs.js
 * Group 3: 12 Tea Ceremony, Coffee Brewing & Tabletop Board-Game Collectibles
 * (`category: 'prop' | 'relic'`, `baseClass: 'IsekaiRelicAndGuildArtifactBase'`,
 * `voxelSizeMeters` in [0.02, 0.04]).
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
    voxelSizeMeters: 0.024,
    gridDims: [18, 10, 18],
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
      g.sculptCollectorPlinth(2, 2, 15, 15, p.velvetCrimson);
      // 8x8 alternating alabaster-white & slate-ebony marble squares at vy = 3
      g.box(4, 3, 4, 13, 3, 13, (ix, _iy, iz) => ((ix + iz) % 2 === 0 ? p.porcelainWhite : p.ironDark), CH_GLOSS);
      // White & black sculpted chess pieces facing off + captured gold king accent
      for (const px of [5, 7, 10, 12]) {
        g.box(px, 4, 5, px, px === 7 ? 7 : 5, 5, px === 7 ? p.amberGlow : p.porcelainShade, CH_GLOSS);
        g.box(px, 4, 12, px, px === 10 ? 7 : 5, 12, px === 10 ? p.cobaltLight : p.ebony, CH_GLOSS);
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
    voxelSizeMeters: 0.024,
    gridDims: [18, 12, 18],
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
      g.sculptCollectorPlinth(2, 2, 15, 15, p.teaEmerald);
      // Oak tactical terrain board, miniature stone keep in center, crimson & cobalt army tokens
      g.box(4, 3, 4, 13, 3, 13, (ix, _iy, iz) => ((ix + iz) % 3 === 0 ? p.bambooGreen : p.birchShade), CH_MATTE);
      g.box(7, 4, 7, 10, 8, 10, (_ix, iy) => (iy === 8 ? p.veinsilverShade : p.ironDark), CH_MATTE);
      g.box(5, 4, 5, 5, 5, 11, p.coralRed, CH_MATTE);
      g.box(12, 4, 6, 12, 5, 12, p.cobaltLight, CH_MATTE);
      g.box(8, 9, 8, 9, 9, 9, p.amberGlow, CH_GLOSS);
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
    voxelSizeMeters: 0.022,
    gridDims: [18, 10, 16],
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
      g.sculptCollectorPlinth(2, 2, 15, 13, p.amethystCrystal);
      // Carved deck box, amethyst crystal paperweight & 3 fanned gilt-edged parchment cards
      g.box(4, 3, 5, 7, 6, 10, (_ix, iy) => (iy === 6 ? p.brassLight : p.cobaltBlue), CH_GLOSS);
      g.box(5, 7, 7, 6, 8, 8, p.amethystLight, CH_GLOSS);
      for (const [cx, cz, motif] of [
        [9, 5, p.coralRed],
        [11, 7, p.amberGlow],
        [13, 9, p.glassCyan],
      ]) {
        g.box(cx, 3, cz, cx + 1, 3, cz + 3, p.parchment, CH_MATTE);
        g.set(cx, 3, cz + 1, motif, CH_GLOSS);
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
    voxelSizeMeters: 0.022,
    gridDims: [18, 10, 16],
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
      g.sculptCollectorPlinth(2, 2, 15, 13, p.velvetCrimson);
      // Open twin-tray hinged mahogany case with bone point inlays, leather dice cup & ivory dice
      g.box(3, 3, 4, 14, 4, 11, (ix, iy, iz) => {
        if (ix === 8 || ix === 9) return p.brassBase;
        if (iy === 4 && ix > 3 && ix < 14 && iz > 4 && iz < 11) {
          return ix % 2 === 0 ? p.birchCream : p.pearwood;
        }
        return p.walnutMid;
      }, CH_MATTE);
      g.box(5, 5, 7, 6, 7, 8, p.walnutDeep, CH_MATTE);
      g.box(10, 5, 6, 11, 5, 7, p.porcelainWhite, CH_GLOSS);
      g.box(12, 5, 8, 13, 5, 9, p.coralRed, CH_GLOSS);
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
    voxelSizeMeters: 0.022,
    gridDims: [18, 12, 16],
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
      g.sculptCollectorPlinth(2, 2, 15, 13, p.bambooGreen);
      // Slatted bamboo draining tea tray + white porcelain lidded gaiwan, glass fairness pitcher & 3 teacups
      g.box(3, 3, 4, 14, 3, 11, (_ix, _iy, iz) => (iz % 2 === 0 ? p.bambooLight : p.bambooGreen), CH_MATTE);
      g.box(5, 4, 6, 7, 7, 8, (_ix, iy) => (iy === 4 ? p.coralRed : p.porcelainWhite), CH_GLOSS);
      g.set(6, 8, 7, p.amberGold, CH_GLOSS);
      g.box(10, 4, 5, 12, 7, 7, (_ix, iy) => (iy <= 5 ? p.teaEmerald : p.glassCyan), CH_GLOSS);
      for (const cx of [5, 8, 11]) {
        g.box(cx, 4, 10, cx + 1, 5, 10, p.porcelainWhite, CH_GLOSS);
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
    voxelSizeMeters: 0.022,
    gridDims: [14, 19, 14],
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
      g.sculptCollectorPlinth(2, 2, 11, 11, p.velvetCrimson);
      // Square walnut grinder box + slightly pulled front powder drawer + brass bean hopper & S-crank handle
      g.box(4, 3, 4, 9, 10, 9, p.walnutMid, CH_MATTE);
      g.box(5, 4, 9, 8, 6, 10, p.pearwood, CH_MATTE);
      g.set(6, 5, 10, p.brassLight, CH_GLOSS);
      g.octagonalSlice(7, 7, 11, 13, 3, 3, 2, p.brassBase, CH_GLOSS);
      g.box(6, 13, 6, 7, 16, 7, p.ironDark, CH_GLOSS);
      g.box(6, 16, 6, 11, 16, 7, p.ironDark, CH_GLOSS);
      g.box(10, 17, 6, 11, 18, 7, p.coralRed, CH_MATTE);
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
    voxelSizeMeters: 0.022,
    gridDims: [14, 21, 14],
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
      g.sculptCollectorPlinth(2, 2, 11, 11, p.cobaltBlue);
      // Brass vertical support frame, bottom spirit lamp + flame, lower coffee globe & upper glass funnel
      g.box(4, 3, 6, 4, 16, 7, p.brassBase, CH_GLOSS);
      g.box(6, 3, 6, 8, 5, 8, p.copperBase, CH_GLOSS);
      g.set(7, 6, 7, p.amberGlow, CH_GLOSS);
      g.box(4, 9, 6, 9, 10, 8, p.brassLight, CH_GLOSS);
      g.octagonalSlice(7, 7, 7, 11, 2, 2, 1, (_ix, iy) => (iy <= 9 ? p.walnutDeep : p.glassCyan), CH_GLOSS);
      g.octagonalSlice(7, 7, 12, 17, 2, 2, 1, (_ix, iy) => (iy <= 14 ? p.amberGold : p.glassCyan), CH_GLOSS);
      g.box(6, 18, 6, 8, 19, 8, p.brassLight, CH_GLOSS);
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
    voxelSizeMeters: 0.022,
    gridDims: [18, 17, 14],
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
      g.sculptCollectorPlinth(2, 2, 15, 11, p.seaTeal);
      // Engraved veinsilver serving tray + tall glass iced-tea pitcher with mint/lemon + 2 goblets
      g.box(3, 3, 4, 14, 3, 9, p.veinsilver, CH_GLOSS);
      g.octagonalSlice(6, 6, 4, 14, 2, 2, 1, (_ix, iy) => {
        if (iy === 10) return p.amberGlow;
        if (iy === 11) return p.teaEmerald;
        return iy <= 11 ? p.amberGold : p.glassCyan;
      }, CH_GLOSS);
      g.box(3, 8, 6, 4, 13, 7, p.veinsilverShade, CH_GLOSS);
      for (const gx of [10, 13]) {
        g.box(gx, 4, 6, gx, 8, 7, (_ix, iy) => (iy >= 6 ? p.amberGold : p.glassCyan), CH_GLOSS);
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
    voxelSizeMeters: 0.022,
    gridDims: [16, 20, 16],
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
      g.sculptCollectorPlinth(3, 3, 12, 12, p.velvetCrimson);
      // Firebox base with glowing coal vent, hammered copper urn belly, twin brass handles, front spigot & crown lid
      g.box(6, 3, 6, 9, 6, 9, (_ix, iy, iz) => (iz === 9 && iy === 4 ? p.amberGlow : p.ironDark), CH_GLOSS);
      g.octagonalSlice(8, 8, 7, 15, 4, 4, 2, (_ix, iy) => (iy % 3 === 0 ? p.brassBase : p.copperBase), CH_GLOSS);
      g.mirroredBox(3, 11, 7, 3, 14, 8, p.brassLight, CH_GLOSS);
      g.box(7, 9, 12, 8, 10, 13, p.brassLight, CH_GLOSS);
      g.octagonalSlice(8, 8, 16, 18, 2, 2, 1, p.brassLight, CH_GLOSS);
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
    voxelSizeMeters: 0.022,
    gridDims: [16, 20, 16],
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
      g.sculptCollectorPlinth(3, 3, 12, 12, p.cobaltBlue);
      g.box(7, 3, 7, 8, 18, 8, p.brassLight, CH_GLOSS);
      // 3 graduated porcelain tiers + colorful miniature pastries on each tier
      g.octagonalSlice(8, 8, 5, 5, 5, 5, 3, p.porcelainWhite, CH_GLOSS);
      g.mirroredSet(5, 6, 8, p.coralRed, CH_MATTE);
      g.octagonalSlice(8, 8, 10, 10, 4, 4, 2, p.celadonJade, CH_GLOSS);
      g.mirroredSet(6, 11, 8, p.amberGlow, CH_MATTE);
      g.octagonalSlice(8, 8, 15, 15, 3, 3, 1, p.porcelainWhite, CH_GLOSS);
      g.set(7, 16, 9, p.amethystLight, CH_MATTE);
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
    voxelSizeMeters: 0.022,
    gridDims: [14, 17, 14],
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
      g.sculptCollectorPlinth(2, 2, 11, 11, p.teaEmerald);
      for (const cx of [4, 9]) {
        for (const cz of [4, 9]) {
          g.box(cx, 3, cz, cx, 5, cz, p.ebony, CH_MATTE);
        }
      }
      g.octagonalSlice(7, 7, 5, 10, 4, 4, 2, (ix, iy, iz) => {
        if (iy === 8 && (ix + iz) % 2 === 0) return p.amberGlow;
        return p.ironDark;
      }, CH_GLOSS);
      g.octagonalSlice(7, 7, 11, 14, 3, 3, 2, p.bronzePatina, CH_GLOSS);
      g.box(6, 15, 6, 7, 16, 7, p.brassLight, CH_GLOSS);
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
    voxelSizeMeters: 0.022,
    gridDims: [18, 10, 16],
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
      g.sculptCollectorPlinth(2, 2, 15, 13, p.velvetCrimson);
      // Partitioned bamboo tray + 4 color-coded stacked tally sticks (crimson, jade, bone, brass)
      g.box(3, 3, 4, 14, 5, 11, (ix, iy, iz) => {
        if (iy === 3) return p.bambooGreen;
        if (ix === 3 || ix === 14 || iz === 4 || iz === 11 || ix === 8) return p.bambooLight;
        return 0;
      }, CH_MATTE);
      g.box(4, 4, 5, 7, 6, 7, p.coralRed, CH_MATTE);
      g.box(4, 4, 8, 7, 5, 10, p.celadonJade, CH_GLOSS);
      g.box(9, 4, 5, 13, 6, 7, p.porcelainWhite, CH_MATTE);
      g.box(9, 4, 8, 13, 5, 10, p.brassLight, CH_GLOSS);
    },
  }),
]);
