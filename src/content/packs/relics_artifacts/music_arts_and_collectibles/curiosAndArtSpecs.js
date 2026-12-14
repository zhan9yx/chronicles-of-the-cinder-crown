/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/curiosAndArtSpecs.js
 * Group 2: 12 Fine Curios, Celestial Armillaries, Porcelain Vases, Specimens & Framed Paintings
 * (`category: 'relic'`, `baseClass: 'IsekaiRelicAndGuildArtifactBase'`, `voxelSizeMeters` in [0.014, 0.016])
 * upgraded in Resculpt Wave R2-07a to V2 Sculpted Baked-AO Craft.
 *
 * Strictly zero smooth geometry words anywhere in source.
 */

import { CH_GLOSS, CH_MATTE } from './collectibleVoxelMesher.js';

export const CURIOS_AND_ART_SPECS = Object.freeze([
  // 13. 黄铜天球仪
  Object.freeze({
    id: 'c11_col_brass_celestial_armillary',
    collectibleGroup: 'curios_and_fine_art',
    name: '黄铜天球仪',
    nameEn: 'Brass Celestial Armillary Stand',
    lore: '乌木底座上架设三层正交咬合的刻度黄铜经纬方折框，中心镶嵌青金石主星，拨动赤道游标即可推演四季星宿方位。',
    category: 'relic',
    voxelSizeMeters: 0.016,
    gridDims: [22, 28, 22],
    declaredPrimitives: 56,
    declaredVertices: 2400,
    rarityTier: 4,
    familyId: 'astronomical_curio',
    variantId: 'brass_stepped_meridian_armillary_v1',
    biomeTags: ['observatory_study', 'guild_library'],
    cultureTags: ['neutral_astral_monastic_order', 'neutral_clockwork_relic_expedition'],
    sourceEventTags: ['equinox_star_cataloging', 'orrery_artisan_masterpiece'],
    tags: ['collectible', 'curio', 'celestial_armillary', 'astronomy', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(3, 3, 18, 18, p.cobaltBlue);
      // Central brass & ebony pedestal column (y = 4..8)
      g.box(9, 4, 9, 13, 6, 13, p.ebony, CH_MATTE);
      // Orthogonal XY & YZ delicate openwork brass meridian hoops (`y = 8..22`, radius 5)
      for (const [y0, y1, rad] of [[8, 9, 4], [10, 20, 5], [21, 22, 4]]) {
        g.box(11 - rad, y0, 11, 11 + rad, y1, 11, p.brassLight, CH_GLOSS);
        g.box(11, y0, 11 - rad, 11, y1, 11 + rad, p.brassBase, CH_GLOSS);
        if (rad === 5 && y0 === 10) {
          g.clearBox(8, 10, 11, 14, 20, 11);
          g.clearBox(11, 10, 8, 11, 20, 14);
        }
      }
      // Horizontal equatorial copper frame (`y = 15`) + cross-spokes
      g.box(6, 15, 6, 16, 15, 16, p.copperBase, CH_GLOSS);
      g.clearBox(8, 15, 8, 14, 15, 14);
      g.box(6, 15, 11, 16, 15, 11, p.brassLight, CH_GLOSS);
      g.box(11, 15, 6, 11, 15, 16, p.copperBase, CH_GLOSS);
      // Central polar veinsilver axis & suspended cobalt-lapis + golden star core
      g.box(11, 6, 11, 11, 24, 11, p.veinsilver, CH_GLOSS);
      g.box(10, 14, 10, 12, 16, 12, p.cobaltLight, CH_GLOSS);
      g.set(11, 15, 12, p.amberGlow, CH_GLOSS);
      g.set(11, 24, 11, p.amberGold, CH_GLOSS);
    },
  }),

  // 14. 双色流沙漏
  Object.freeze({
    id: 'c11_col_dualsand_hourglass_timer',
    collectibleGroup: 'curios_and_fine_art',
    name: '双色流沙漏',
    nameEn: 'Dual-Sand Alchemical Hourglass',
    lore: '四根雕花黄铜立柱护住上下对称吹制琉璃泡，内盛比重相异的灿金辰砂与群青细砂，翻转时双色砂流交错升降分秒不差。',
    category: 'relic',
    voxelSizeMeters: 0.014,
    gridDims: [22, 28, 22],
    declaredPrimitives: 54,
    declaredVertices: 2400,
    rarityTier: 2,
    familyId: 'horology_curio',
    variantId: 'brass_pillar_dualsand_hourglass_v1',
    biomeTags: ['alchemy_atelier', 'scholar_desk'],
    cultureTags: ['neutral_mistfen_apothecary_coven', 'commonwealth_copperanvil'],
    sourceEventTags: ['timed_distillation_trial', 'glassblower_guild_fair'],
    tags: ['collectible', 'curio', 'hourglass', 'timekeeper', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(4, 4, 17, 17, p.velvetCrimson);
      // Lower & upper octagonal walnut/brass end-plates (`y = 4` and `y = 23..24`) + 4 brass corner balusters
      g.octagonalSlice(11, 11, 4, 4, 6, 6, 2, p.walnutMid, CH_MATTE);
      g.octagonalSlice(11, 11, 23, 24, 6, 6, 2, p.walnutMid, CH_MATTE);
      g.octagonalSlice(11, 11, 25, 25, 4, 4, 1, p.brassLight, CH_GLOSS);
      for (const [cx, cz] of [[6, 6], [16, 6], [6, 16], [16, 16]]) {
        g.box(cx, 4, cz, cx, 23, cz, p.brassBase, CH_GLOSS);
        g.set(cx, 14, cz, p.brassLight, CH_GLOSS);
      }
      // Symmetrical waisted blown cyan-glass bulbs holding cobalt lower sand & golden upper cinnabar sand
      g.sculptProfileStack(11, 11, [
        [5, 8, 4, 4, 0, p.cobaltBlue, CH_GLOSS],
        [9, 11, 4, 4, 0, p.cobaltLight, CH_GLOSS],
        [12, 13, 3, 3, 0, p.glassCyan, CH_GLOSS],
        [14, 15, 2, 2, 0, p.amberGlow, CH_GLOSS],
        [16, 17, 3, 3, 0, p.amberGold, CH_GLOSS],
        [18, 20, 4, 4, 0, p.amberGlow, CH_GLOSS],
        [21, 22, 4, 4, 0, p.glassCyan, CH_GLOSS],
      ]);
    },
  }),

  // 15. 青花大梅瓶
  Object.freeze({
    id: 'c11_col_bluewhite_floral_meiping',
    collectibleGroup: 'curios_and_fine_art',
    name: '青花大梅瓶',
    nameEn: 'Cobalt-Vine Porcelain Meiping Vase',
    lore: '小口丰肩修腹的高温细白瓷梅瓶，通体以浓淡苏青料手绘缠枝莲纹与如意云肩，釉面莹润如玉，插一枝寒梅最显雅致。',
    category: 'relic',
    voxelSizeMeters: 0.015,
    gridDims: [24, 32, 24],
    declaredPrimitives: 54,
    declaredVertices: 2500,
    rarityTier: 3,
    familyId: 'ceramic_masterwork',
    variantId: 'cobalt_lotus_porcelain_meiping_v1',
    biomeTags: ['noble_drawing_room', 'porcelain_kiln'],
    cultureTags: ['kingdom_greyharbor_south', 'kingdom_morningstar'],
    sourceEventTags: ['imperial_kiln_opening', 'antique_appraiser_showcase'],
    tags: ['collectible', 'curio', 'porcelain_vase', 'blue_and_white', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(4, 4, 19, 19, p.velvetCrimson);
      // Classic high-shouldered porcelain meiping silhouette (`y = 4..23`) with cobalt cloud-collar & lotus bands
      g.sculptProfileStack(12, 12, [
        [4, 5, 4, 4, 0, p.cobaltBlue, CH_GLOSS],
        [6, 9, 4, 4, 0, p.porcelainWhite, CH_GLOSS],
        [10, 14, 5, 5, 0, p.porcelainWhite, CH_GLOSS],
        [15, 18, 6, 6, 0, p.porcelainWhite, CH_GLOSS],
        [19, 20, 5, 5, 0, p.cobaltBlue, CH_GLOSS],
        [21, 23, 2, 2, 0, p.porcelainShade, CH_GLOSS],
      ]);
      // Hand-painted cobalt lotus scroll medallions on the four cardinal belly faces
      for (const [dx, dz] of [[6, 0], [-6, 0], [0, 6], [0, -6]]) {
        g.box(12 + dx, 15, 12 + dz, 12 + dx, 17, 12 + dz, p.cobaltLight, CH_GLOSS);
      }
      g.octagonalSlice(12, 12, 12, 12, 5, 5, 2, p.cobaltLight, CH_GLOSS);
      // Gnarled winter plum branch emerging from narrow mouth (`y = 23..30`) with coral-red blossoms
      g.sculptCurvedSpine(
        [
          { x: 12, y: 23, z: 12, r: 0.7 },
          { x: 14, y: 27, z: 13, r: 0.7 },
          { x: 17, y: 30, z: 14, r: 0.6 },
        ],
        [p.walnutDeep, p.walnutMid],
        CH_MATTE
      );
      g.sculptCurvedSpine(
        [
          { x: 13, y: 26, z: 12, r: 0.6 },
          { x: 9, y: 29, z: 11, r: 0.6 },
        ],
        [p.walnutDeep],
        CH_MATTE
      );
      g.box(16, 29, 13, 17, 30, 15, p.coralRed, CH_MATTE);
      g.set(17, 30, 15, p.amberGlow, CH_GLOSS);
      g.box(8, 28, 10, 9, 29, 12, p.coralRed, CH_MATTE);
      g.set(9, 29, 11, p.amberGlow, CH_GLOSS);
    },
  }),

  // 16. 金框海景画
  Object.freeze({
    id: 'c11_col_giltframe_seascape_oil',
    collectibleGroup: 'curios_and_fine_art',
    name: '金框海景画',
    nameEn: 'Gilt-Framed Seascape Oil Canvas',
    lore: '巴洛克卷草雕花鎏金厚木画框托立桌上画架，亚麻画布以厚涂刮刀技法绘出落日金霞、碧蓝碎浪与归港白帆。',
    category: 'relic',
    voxelSizeMeters: 0.015,
    gridDims: [26, 26, 18],
    declaredPrimitives: 52,
    declaredVertices: 2400,
    rarityTier: 3,
    familyId: 'framed_fine_painting',
    variantId: 'gilt_frame_sunset_seascape_v1',
    biomeTags: ['harbor_gallery', 'estate_study'],
    cultureTags: ['kingdom_greyharbor_south'],
    sourceEventTags: ['plein_air_harbor_commission', 'gallery_charity_gala'],
    tags: ['collectible', 'curio', 'oil_painting', 'seascape', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(3, 3, 22, 14, p.velvetCrimson);
      // Tabletop walnut A-frame easel rear leg (`z = 5..8`) & front canvas ledge (`z = 11..12`)
      g.box(11, 4, 5, 14, 18, 8, p.walnutMid, CH_MATTE);
      g.box(5, 4, 10, 20, 5, 12, p.walnutDeep, CH_MATTE);
      // Relief-carved baroque gilt-brass frame (`x = 4..21, y = 5..23, z = 9..11`)
      g.box(4, 5, 9, 21, 23, 10, p.brassBase, CH_GLOSS);
      g.box(4, 5, 11, 21, 6, 11, p.brassLight, CH_GLOSS);
      g.box(4, 22, 11, 21, 23, 11, p.brassLight, CH_GLOSS);
      g.box(4, 5, 11, 5, 23, 11, p.brassLight, CH_GLOSS);
      g.box(20, 5, 11, 21, 23, 11, p.brassLight, CH_GLOSS);
      // Corner acanthus gold bosses
      for (const [bx, by] of [[4, 5], [21, 5], [4, 23], [21, 23]]) {
        g.set(bx, by, 12, p.amberGlow, CH_GLOSS);
      }
      // Impasto seascape oil canvas (`x = 6..19, y = 7..21, z = 11`): sea waves, sunset sky & white galleon sail
      g.box(6, 7, 11, 19, 11, 11, p.seaTeal, CH_GLOSS);
      g.box(8, 9, 11, 17, 9, 11, p.glassCyan, CH_GLOSS);
      g.box(6, 12, 11, 19, 15, 11, p.amberGold, CH_GLOSS);
      g.box(6, 16, 11, 19, 19, 11, p.amberGlow, CH_GLOSS);
      g.box(6, 20, 11, 19, 21, 11, p.cobaltLight, CH_GLOSS);
      // Sculpted relief sailboat & setting sun on canvas surface (`z = 12`)
      g.box(11, 11, 11, 15, 12, 12, p.pearwood, CH_MATTE);
      g.box(12, 13, 12, 14, 18, 12, p.porcelainWhite, CH_MATTE);
      g.box(8, 15, 11, 9, 16, 12, p.coralRed, CH_GLOSS);
    },
  }),

  // 17. 琥珀蝶标本
  Object.freeze({
    id: 'c11_col_amber_butterfly_frame',
    collectibleGroup: 'curios_and_fine_art',
    name: '琥珀蝶标本',
    nameEn: 'Amber Butterfly Specimen Frame',
    lore: '澄澈金黄古松脂琥珀完整封存一只展翅蓝闪凤蝶，镶入紫檀立式透光木框，迎光端详可见蝶翼鳞粉熠熠生辉。',
    category: 'relic',
    voxelSizeMeters: 0.014,
    gridDims: [24, 26, 16],
    declaredPrimitives: 50,
    declaredVertices: 2300,
    rarityTier: 3,
    familyId: 'naturalist_specimen',
    variantId: 'amber_blue_swallowtail_frame_v1',
    biomeTags: ['amber_pine_coast', 'naturalist_cabinet'],
    cultureTags: ['concord_emerald_bough', 'neutral_mistfen_apothecary_coven'],
    sourceEventTags: ['ancient_resin_outcrop_find', 'naturalist_society_exchange'],
    tags: ['collectible', 'curio', 'amber_specimen', 'butterfly', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(3, 3, 20, 12, p.teaEmerald);
      // Standing carved rosewood display frame (`x = 4..19, y = 4..23, z = 7..9`) + top brass hanger
      g.box(4, 4, 7, 19, 23, 9, p.walnutDeep, CH_MATTE);
      g.box(10, 23, 8, 13, 24, 8, p.brassLight, CH_GLOSS);
      // Translucent golden-amber resin slab (`x = 6..17, y = 6..21`)
      g.box(6, 6, 7, 17, 13, 9, p.amberGold, CH_GLOSS);
      g.box(6, 14, 7, 17, 21, 9, p.amberGlow, CH_GLOSS);
      // Symmetrical 3D blue morpho swallowtail butterfly embossed across front face (`z = 9..10`)
      g.box(11, 9, 9, 12, 17, 10, p.ebony, CH_MATTE);
      g.set(10, 18, 10, p.ebony, CH_MATTE);
      g.set(13, 18, 10, p.ebony, CH_MATTE);
      // Upper broad forewings (`y = 13..19`) + lower tailed hindwings (`y = 8..12`)
      g.mirroredBox(7, 13, 9, 10, 19, 10, p.cobaltLight, CH_GLOSS);
      g.mirroredBox(8, 15, 10, 9, 18, 10, p.glassCyan, CH_GLOSS);
      g.mirroredBox(8, 9, 9, 10, 12, 10, p.cobaltBlue, CH_GLOSS);
      g.mirroredSet(8, 8, 10, p.porcelainWhite, CH_GLOSS);
    },
  }),

  // 18. 帆船玻璃瓶
  Object.freeze({
    id: 'c11_col_miniature_ship_bottle',
    collectibleGroup: 'curios_and_fine_art',
    name: '帆船玻璃瓶',
    nameEn: 'Miniature Galleon Glass Bottle',
    lore: '横卧红木托架的透亮吹制长玻璃瓶，老水手借细钩在瓶腹拼起三桅白帆微缩海船与碧蓝树脂海浪，瓶口封红蜡软木塞。',
    category: 'relic',
    voxelSizeMeters: 0.014,
    gridDims: [28, 20, 18],
    declaredPrimitives: 52,
    declaredVertices: 2400,
    rarityTier: 2,
    familyId: 'maritime_curio',
    variantId: 'three_mast_ship_in_bottle_v1',
    biomeTags: ['harbor_curio_shop', 'captain_quarters'],
    cultureTags: ['kingdom_greyharbor_south'],
    sourceEventTags: ['retired_bosun_handcraft', 'quayside_flea_market'],
    tags: ['collectible', 'curio', 'ship_in_bottle', 'maritime', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(2, 3, 25, 14, p.cobaltBlue);
      // Twin carved mahogany & brass ship-cradle chocks (`x = 6..8` and `x = 16..18`)
      g.box(6, 4, 5, 8, 7, 12, p.walnutDeep, CH_MATTE);
      g.box(16, 4, 5, 18, 7, 12, p.walnutDeep, CH_MATTE);
      // Horizontal chamfered cyan-glass bottle (`x = 3..20, y = 6..16, z = 5..12`) with front viewing alcove
      g.box(3, 6, 5, 20, 16, 12, p.glassCyan, CH_GLOSS);
      for (const [cy, cz] of [[6, 5], [6, 12], [16, 5], [16, 12]]) {
        g.clearBox(3, cy, cz, 20, cy, cz);
      }
      // Open front crystal cutaway window (`x = 5..18, y = 8..15, z = 11..12`) revealing the miniature galleon!
      g.clearBox(5, 8, 10, 18, 15, 12);
      g.box(4, 7, 6, 19, 8, 11, p.seaTeal, CH_GLOSS);
      // Miniature pearwood three-mast galleon hull (`x = 6..17, y = 8..10`) + 3 billowing white square sails
      g.box(6, 8, 8, 17, 10, 10, p.pearwood, CH_MATTE);
      for (const mx of [8, 12, 15]) {
        g.box(mx, 11, 8, mx + 1, 14, 10, p.porcelainWhite, CH_MATTE);
        g.set(mx, 15, 9, p.amberGlow, CH_GLOSS);
      }
      // Tapered glass bottle neck (`x = 21..23`) & vermilion wax-sealed cork (`x = 24..25`)
      g.box(21, 9, 7, 23, 13, 10, p.glassCyan, CH_GLOSS);
      g.box(24, 9, 7, 25, 13, 10, p.coralRed, CH_MATTE);
    },
  }),

  // 19. 黑曜飞狮像
  Object.freeze({
    id: 'c11_col_obsidian_winged_lion',
    collectibleGroup: 'curios_and_fine_art',
    name: '黑曜飞狮像',
    nameEn: 'Carved Obsidian Winged-Lion Statuette',
    lore: '整块火山黑曜石精雕抛光的昂首翼狮镇纸雕像，狮鬃与羽翼棱线冷冽如镜，双目嵌赤金石榴石，镇宅置于书案威严十足。',
    category: 'relic',
    voxelSizeMeters: 0.015,
    gridDims: [24, 26, 26],
    declaredPrimitives: 56,
    declaredVertices: 2550,
    rarityTier: 4,
    familyId: 'sculpted_stone_statuette',
    variantId: 'obsidian_garnet_winged_lion_v1',
    biomeTags: ['noble_study', 'volcanic_quarry'],
    cultureTags: ['marches_ironthorn', 'commonwealth_copperanvil'],
    sourceEventTags: ['master_lapidary_auction', 'citadel_desk_heirloom'],
    tags: ['collectible', 'curio', 'obsidian_statuette', 'winged_lion', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(4, 3, 19, 22, p.velvetCrimson);
      // Muscular seated obsidian paws & haunches (`y = 4..9`) + deep chest (`y = 7..15`)
      g.mirroredBox(7, 4, 6, 9, 8, 11, p.ebony, CH_GLOSS);
      g.mirroredBox(8, 4, 15, 9, 11, 19, p.ebony, CH_GLOSS);
      g.box(8, 7, 7, 15, 14, 17, p.ironDark, CH_GLOSS);
      // Layered golden-veined obsidian mane & roaring lion head (`y = 13..20, z = 14..20`) + garnet eyes
      g.box(7, 13, 13, 16, 19, 18, p.ebony, CH_GLOSS);
      g.box(9, 14, 18, 14, 18, 20, p.ironDark, CH_GLOSS);
      g.set(9, 17, 20, p.coralRed, CH_GLOSS);
      g.set(14, 17, 20, p.coralRed, CH_GLOSS);
      g.box(10, 19, 15, 13, 20, 17, p.brassBase, CH_GLOSS);
      // Curled obsidian tail at rear (`z = 5..7`) + grand swept-back obsidian & veinsilver feathered wings
      g.box(11, 8, 5, 12, 15, 7, p.ebony, CH_GLOSS);
      g.mirroredBox(5, 11, 9, 7, 18, 14, p.ebony, CH_GLOSS);
      g.mirroredBox(4, 15, 6, 6, 23, 11, p.veinsilverShade, CH_GLOSS);
      g.mirroredSet(4, 23, 6, p.amberGlow, CH_GLOSS);
    },
  }),

  // 20. 红珊瑚玉座
  Object.freeze({
    id: 'c11_col_redcoral_jade_pedestal',
    collectibleGroup: 'curios_and_fine_art',
    name: '红珊瑚玉座',
    nameEn: 'Red-Coral Branch on Jade Plinth',
    lore: '外海深水采捞的天然绯红多枝珊瑚树，枝杈挂着温润白珍珠粒，稳植于雕有海水江崖纹的青白玉石须弥座上。',
    category: 'relic',
    voxelSizeMeters: 0.014,
    gridDims: [24, 28, 20],
    declaredPrimitives: 54,
    declaredVertices: 2450,
    rarityTier: 4,
    familyId: 'maritime_curio',
    variantId: 'crimson_coral_pearl_jade_base_v1',
    biomeTags: ['coral_atoll', 'merchant_treasury'],
    cultureTags: ['kingdom_greyharbor_south'],
    sourceEventTags: ['pelagic_pearl_diver_tribute', 'freeport_curio_auction'],
    tags: ['collectible', 'curio', 'red_coral', 'jade_plinth', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(3, 3, 20, 16, p.cobaltBlue);
      // Carved two-tier celadon-jade & white-jade Sumeru lotus pedestal (`y = 4..8`)
      g.octagonalSlice(12, 10, 4, 5, 5, 4, 2, p.celadonJade, CH_GLOSS);
      g.octagonalSlice(12, 10, 6, 6, 4, 3, 1, p.porcelainShade, CH_GLOSS);
      g.octagonalSlice(12, 10, 7, 8, 5, 4, 2, p.porcelainWhite, CH_GLOSS);
      // Multi-branching 3D crimson sea-coral tree (`y = 8..26`) studded with lustrous white pearls
      g.sculptCurvedSpine(
        [
          { x: 12, y: 8, z: 10, r: 1.2 },
          { x: 12, y: 14, z: 10, r: 1.0 },
          { x: 14, y: 20, z: 11, r: 0.9 },
          { x: 16, y: 25, z: 11, r: 0.7 },
        ],
        [p.velvetCrimson, p.coralRed],
        CH_GLOSS
      );
      g.sculptCurvedSpine(
        [
          { x: 12, y: 13, z: 10, r: 0.9 },
          { x: 8, y: 17, z: 9, r: 0.8 },
          { x: 6, y: 23, z: 9, r: 0.7 },
        ],
        [p.coralRed],
        CH_GLOSS
      );
      g.sculptCurvedSpine(
        [
          { x: 14, y: 18, z: 11, r: 0.8 },
          { x: 18, y: 21, z: 9, r: 0.7 },
        ],
        [p.coralRed],
        CH_GLOSS
      );
      g.sculptCurvedSpine(
        [
          { x: 9, y: 16, z: 9, r: 0.7 },
          { x: 10, y: 21, z: 12, r: 0.6 },
        ],
        [p.velvetCrimson, p.coralRed],
        CH_GLOSS
      );
      // Natural white pearls & golden coral polyps nestled on branch tips
      for (const [px, py, pz, hex] of [
        [6, 24, 9, p.porcelainWhite],
        [16, 26, 11, p.porcelainWhite],
        [18, 22, 9, p.amberGlow],
        [10, 22, 12, p.porcelainWhite],
      ]) {
        g.set(px, py, pz, hex, CH_GLOSS);
      }
    },
  }),

  // 21. 纹银星象盘
  Object.freeze({
    id: 'c11_col_veinsilver_star_planis',
    collectibleGroup: 'curios_and_fine_art',
    name: '纹银星象盘',
    nameEn: 'Veinsilver Inlaid Star Planisphere',
    lore: '八角青金石底盘嵌满纹银丝勾勒的北天星座连线，外沿设可旋转黄铜节气游尺，航海与观星学者皆视若拱璧。',
    category: 'relic',
    voxelSizeMeters: 0.014,
    gridDims: [24, 26, 18],
    declaredPrimitives: 52,
    declaredVertices: 2350,
    rarityTier: 3,
    familyId: 'astronomical_curio',
    variantId: 'veinsilver_lapis_planisphere_v1',
    biomeTags: ['navigator_cabin', 'monastery_observatory'],
    cultureTags: ['neutral_astral_monastic_order', 'kingdom_greyharbor_south'],
    sourceEventTags: ['celestial_navigation_prize', 'veinsilver_engraver_guild'],
    tags: ['collectible', 'curio', 'planisphere', 'veinsilver', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(3, 3, 20, 14, p.velvetCrimson);
      g.box(8, 4, 7, 15, 8, 9, p.walnutDeep, CH_MATTE);
      // Upright octagonal brass-rimmed lapis-lazuli star planisphere (`cx = 12, cy = 14, y = 6..23`)
      for (let vy = 6; vy <= 23; vy += 1) {
        const dy = Math.abs(vy - 14.5);
        const halfW = dy <= 3.5 ? 8 : dy <= 6.5 ? 6 : 4;
        g.box(12 - halfW, vy, 8, 12 + halfW, vy, 9, p.brassBase, CH_GLOSS);
        if (vy >= 7 && vy <= 22) {
          const inW = Math.max(2, halfW - 1);
          g.box(12 - inW, vy, 10, 12 + inW, vy, 10, p.cobaltBlue, CH_GLOSS);
        }
      }
      // Veinsilver constellation lines & golden major stars on the lapis face (`z = 10..11`)
      g.sculptCurvedSpine(
        [
          { x: 8, y: 11, z: 10, r: 0.6 },
          { x: 11, y: 14, z: 10, r: 0.6 },
          { x: 15, y: 18, z: 10, r: 0.6 },
        ],
        [p.veinsilver],
        CH_GLOSS
      );
      for (const [sx, sy] of [[8, 11], [16, 12], [10, 18], [15, 18]]) {
        g.set(sx, sy, 11, p.amberGlow, CH_GLOSS);
      }
      // Rotating brass solstice alidade rule pinned across center (`z = 11`)
      g.box(6, 14, 11, 18, 15, 11, p.brassLight, CH_GLOSS);
      g.set(12, 14, 12, p.glassCyan, CH_GLOSS);
    },
  }),

  // 22. 三彩驮队俑
  Object.freeze({
    id: 'c11_col_tricolor_camel_figurine',
    collectibleGroup: 'curios_and_fine_art',
    name: '三彩驮队俑',
    nameEn: 'Tri-Glaze Ceramic Pack-Camel Figurine',
    lore: '低温铅釉烧制的黄绿白三彩流釉陶骆驼摆件，双峰间满载胡瓶丝绸包裹，流釉自然交融斑斓绚丽，尽显古商道风情。',
    category: 'relic',
    voxelSizeMeters: 0.015,
    gridDims: [20, 28, 26],
    declaredPrimitives: 54,
    declaredVertices: 2450,
    rarityTier: 3,
    familyId: 'ceramic_masterwork',
    variantId: 'tricolor_glazed_camel_figurine_v1',
    biomeTags: ['caravan_museum', 'merchant_hall'],
    cultureTags: ['neutral_steppe_nomad_khanate', 'kingdom_morningstar'],
    sourceEventTags: ['oasis_kiln_excavation', 'silk_road_collector_swap'],
    tags: ['collectible', 'curio', 'tricolor_pottery', 'camel_figurine', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(3, 3, 16, 22, p.cobaltBlue);
      // Four tall amber-glazed camel legs grounded cleanly at y = 4..11
      for (const lz of [7, 16]) {
        g.mirroredBox(6, 4, lz, 7, 11, lz + 1, p.amberGold, CH_GLOSS);
      }
      // Tri-glaze ceramic camel torso (`y = 11..16, z = 6..18`) + twin cream/amber humps (`y = 16..20`)
      g.box(6, 11, 6, 13, 16, 18, p.amberGold, CH_GLOSS);
      g.box(7, 15, 8, 12, 16, 16, p.porcelainWhite, CH_GLOSS);
      g.box(8, 16, 7, 11, 20, 10, p.amberGlow, CH_GLOSS);
      g.box(8, 16, 14, 11, 20, 17, p.amberGlow, CH_GLOSS);
      // Emerald-green & cobalt silk saddlebags + merchant ewer strapped across flanks
      g.mirroredBox(4, 12, 10, 5, 17, 14, p.teaEmerald, CH_GLOSS);
      g.mirroredSet(4, 17, 12, p.cobaltLight, CH_GLOSS);
      // S-curved camel neck (`z = 18..21`) rising to braying cream-white head (`y = 20..25`)
      g.sculptCurvedSpine(
        [
          { x: 9.5, y: 13, z: 18, r: 1.3 },
          { x: 9.5, y: 16, z: 20, r: 1.2 },
          { x: 9.5, y: 22, z: 20, r: 1.1 },
        ],
        [p.amberGold, p.porcelainWhite],
        CH_GLOSS
      );
      g.box(8, 22, 19, 11, 25, 22, p.porcelainWhite, CH_GLOSS);
      g.set(8, 24, 21, p.ebony, CH_MATTE);
      g.set(11, 24, 21, p.ebony, CH_MATTE);
    },
  }),

  // 23. 羊皮古图筒
  Object.freeze({
    id: 'c11_col_parchment_map_scrollcase',
    collectibleGroup: 'curios_and_fine_art',
    name: '羊皮古图筒',
    nameEn: 'Brass-Capped Parchment Map Scrollcase',
    lore: '压花牛皮地图收纳筒斜倚木座，半抽出手绘外海航线羊皮海图，图角钤盖火漆朱印并压着一枚黄铜航海分规。',
    category: 'relic',
    voxelSizeMeters: 0.014,
    gridDims: [26, 20, 24],
    declaredPrimitives: 52,
    declaredVertices: 2400,
    rarityTier: 2,
    familyId: 'cartography_curio',
    variantId: 'leather_scrollcase_sea_chart_v1',
    biomeTags: ['cartographer_shop', 'harbor_admiralty'],
    cultureTags: ['kingdom_greyharbor_south', 'neutral_clockwork_relic_expedition'],
    sourceEventTags: ['uncharted_isle_survey', 'archive_scroll_appraisal'],
    tags: ['collectible', 'curio', 'map_scroll', 'cartography', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(2, 2, 23, 21, p.teaEmerald);
      // Rear embossed leather octagonal scrollcase (`x = 4..21, y = 4..9, z = 4..8`) with chased brass caps
      g.box(5, 4, 4, 20, 9, 8, p.walnutMid, CH_MATTE);
      g.box(4, 4, 4, 5, 9, 8, p.brassLight, CH_GLOSS);
      g.box(20, 4, 4, 21, 9, 8, p.brassLight, CH_GLOSS);
      // Partially unrolled parchment sea-chart (`z = 8..18, y = 4`) + curled front scroll edge (`z = 18..19, y = 4..6`)
      g.box(5, 4, 8, 20, 4, 18, p.parchment, CH_MATTE);
      g.box(5, 4, 18, 20, 6, 19, p.birchCream, CH_MATTE);
      // Hand-drawn sea-teal island chain, cobalt compass rose & vermilion wax seal on the chart
      g.box(8, 4, 11, 12, 4, 14, p.seaTeal, CH_MATTE);
      g.box(15, 4, 10, 17, 4, 12, p.cobaltLight, CH_MATTE);
      g.box(17, 4, 15, 18, 5, 16, p.coralRed, CH_GLOSS);
      // Upright hinged brass navigation dividers (`y = 5..15`) standing on the sea-chart
      g.sculptCurvedSpine(
        [
          { x: 10, y: 5, z: 13, r: 0.6 },
          { x: 12, y: 15, z: 13, r: 0.7 },
          { x: 14, y: 5, z: 13, r: 0.6 },
        ],
        [p.veinsilver, p.brassLight, p.veinsilver],
        CH_GLOSS
      );
    },
  }),

  // 24. 琉璃万花筒
  Object.freeze({
    id: 'c11_col_faceted_prism_kaleido',
    collectibleGroup: 'curios_and_fine_art',
    name: '琉璃万花筒',
    nameEn: 'Faceted Stained-Glass Kaleidoscope',
    lore: '八棱包铜胡桃木镜筒内设三面镀银反射长镜，前端旋转琉璃盒装满彩晶碎珠，迎光轻转便绽开千变万化的对称花窗。',
    category: 'relic',
    voxelSizeMeters: 0.014,
    gridDims: [26, 22, 20],
    declaredPrimitives: 50,
    declaredVertices: 2350,
    rarityTier: 2,
    familyId: 'optical_curio',
    variantId: 'octagonal_brass_stainedglass_kaleido_v1',
    biomeTags: ['glassworks_bazaar', 'estate_parlor'],
    cultureTags: ['commonwealth_copperanvil', 'kingdom_morningstar'],
    sourceEventTags: ['lens_grinder_novelty', 'winter_festival_gift'],
    tags: ['collectible', 'curio', 'kaleidoscope', 'stained_glass', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(2, 3, 23, 16, p.velvetCrimson);
      // Twin brass Y-fork trunnion pillars (`x = 7..8` and `x = 15..16`) holding tilted optical barrel
      g.box(7, 4, 9, 8, 10, 10, p.brassBase, CH_GLOSS);
      g.box(15, 4, 9, 16, 12, 10, p.brassBase, CH_GLOSS);
      // Chamfered octagonal walnut & brass kaleidoscope barrel (`x = 4..18, y = 10..15, z = 7..12`)
      g.box(4, 10, 7, 18, 15, 12, p.walnutMid, CH_MATTE);
      g.box(3, 11, 8, 4, 14, 11, p.brassLight, CH_GLOSS);
      g.box(11, 10, 7, 12, 15, 12, p.brassLight, CH_GLOSS);
      // Enlarged rotatable polychrome stained-glass jewel chamber on +X (`x = 18..22, y = 9..17, z = 6..13`)
      g.box(18, 9, 6, 19, 17, 13, p.brassBase, CH_GLOSS);
      g.box(20, 10, 7, 22, 16, 12, p.glassCyan, CH_GLOSS);
      g.box(21, 13, 7, 22, 16, 9, p.amethystLight, CH_GLOSS);
      g.box(21, 10, 10, 22, 12, 12, p.amberGlow, CH_GLOSS);
      g.box(22, 12, 9, 22, 14, 10, p.coralRed, CH_GLOSS);
    },
  }),
]);
