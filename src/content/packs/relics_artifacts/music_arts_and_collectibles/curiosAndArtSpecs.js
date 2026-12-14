/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/curiosAndArtSpecs.js
 * Group 2: 12 Fine Curios, Celestial Armillaries, Porcelain Vases, Specimens & Framed Paintings
 * (`category: 'relic'`, `baseClass: 'IsekaiRelicAndGuildArtifactBase'`, `voxelSizeMeters` in [0.02, 0.04]).
 *
 * Strictly zero smooth geometry words (stepped polygonal meridian frames used on armillary/planisphere).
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
    voxelSizeMeters: 0.024,
    gridDims: [16, 21, 16],
    declaredPrimitives: 56,
    declaredVertices: 2600,
    rarityTier: 4,
    familyId: 'astronomical_curio',
    variantId: 'brass_stepped_meridian_armillary_v1',
    biomeTags: ['observatory_study', 'guild_library'],
    cultureTags: ['neutral_astral_monastic_order', 'neutral_clockwork_relic_expedition'],
    sourceEventTags: ['equinox_star_cataloging', 'orrery_artisan_masterpiece'],
    tags: ['collectible', 'curio', 'celestial_armillary', 'astronomy', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(3, 3, 12, 12, p.cobaltBlue);
      // Stepped rectangular meridian & equatorial armillary frames 100% 6-connected via polar & horizon axes
      g.box(3, 6, 7, 12, 17, 8, (ix, iy) => {
        if (ix >= 5 && ix <= 10 && iy >= 8 && iy <= 15) return 0;
        return (ix + iy) % 2 === 0 ? p.brassLight : p.brassBase;
      }, CH_GLOSS);
      g.box(3, 11, 3, 12, 12, 12, (ix, _iy, iz) => {
        if (ix >= 5 && ix <= 10 && iz >= 5 && iz <= 10) return 0;
        return (ix + iz) % 2 === 0 ? p.copperBase : p.brassLight;
      }, CH_GLOSS);
      // Polar vertical axis + equatorial cross-axes + lapis-and-gold star core
      g.box(7, 3, 7, 8, 19, 8, p.brassBase, CH_GLOSS);
      g.box(3, 11, 7, 12, 12, 8, p.brassLight, CH_GLOSS);
      g.box(7, 11, 3, 8, 12, 12, p.copperBase, CH_GLOSS);
      g.box(6, 10, 6, 9, 13, 9, (ix, iy) => (iy === 12 && ix === 8 ? p.amberGlow : p.cobaltLight), CH_GLOSS);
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
    voxelSizeMeters: 0.022,
    gridDims: [14, 20, 14],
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
      g.sculptCollectorPlinth(2, 2, 11, 11, p.velvetCrimson);
      for (const cx of [3, 10]) {
        for (const cz of [3, 10]) {
          g.box(cx, 3, cz, cx, 17, cz, p.brassBase, CH_GLOSS);
        }
      }
      g.box(3, 17, 3, 10, 18, 10, p.walnutMid, CH_MATTE);
      // Lower bulb with cobalt sand + narrow waist + upper bulb with golden sand
      g.octagonalSlice(7, 7, 3, 8, 3, 3, 2, (_ix, iy) => (iy <= 5 ? p.cobaltLight : p.glassCyan), CH_GLOSS);
      g.box(6, 9, 6, 7, 10, 7, p.amberGlow, CH_GLOSS);
      g.octagonalSlice(7, 7, 11, 16, 3, 3, 2, (_ix, iy) => (iy <= 13 ? p.amberGold : p.glassCyan), CH_GLOSS);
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
    voxelSizeMeters: 0.022,
    gridDims: [16, 22, 16],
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
      g.sculptCollectorPlinth(3, 3, 12, 12, p.velvetCrimson);
      // Narrow foot, slender lower waist, broad rounded shoulder, short narrow mouth + plum blossom sprig
      g.octagonalSlice(8, 8, 3, 6, 3, 3, 2, (ix, iy, iz) => ((ix + iy + iz) % 3 === 0 ? p.cobaltBlue : p.porcelainWhite), CH_GLOSS);
      g.octagonalSlice(8, 8, 7, 14, 4, 4, 2, (ix, iy, iz) => {
        if (iy === 13) return p.cobaltBlue;
        return (ix + iy + iz) % 3 === 0 ? p.cobaltLight : p.porcelainWhite;
      }, CH_GLOSS);
      g.octagonalSlice(8, 8, 15, 17, 2, 2, 1, p.porcelainShade, CH_GLOSS);
      // Plum branch & crimson blossoms emerging top
      g.box(8, 18, 8, 9, 21, 9, p.walnutDeep, CH_MATTE);
      g.set(10, 20, 9, p.coralRed, CH_MATTE);
      g.set(7, 21, 8, p.amberGlow, CH_MATTE);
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
    voxelSizeMeters: 0.024,
    gridDims: [18, 18, 12],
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
      g.sculptCollectorPlinth(2, 2, 15, 9, p.velvetCrimson);
      // Rear wooden easel strut + ornate carved gilt frame + layered impasto seascape canvas
      g.box(8, 3, 3, 9, 13, 5, p.walnutMid, CH_MATTE);
      g.box(3, 3, 6, 14, 16, 7, (ix, iy, iz) => {
        const isFrame = ix <= 4 || ix >= 13 || iy <= 4 || iy >= 15;
        if (isFrame) return (ix + iy) % 2 === 0 ? p.brassLight : p.brassBase;
        if (iz === 6) return p.parchment;
        // Canvas foreground waves (iy 5..8), white sailboat (ix 8..10, iy 9..12), sunset sky (iy 11..14)
        if (ix >= 8 && ix <= 10 && iy >= 9 && iy <= 12) return p.porcelainWhite;
        if (iy <= 8) return (ix + iy) % 3 === 0 ? p.glassCyan : p.seaTeal;
        if (iy <= 11) return p.amberGold;
        return iy === 14 ? p.cobaltLight : p.amberGlow;
      }, CH_GLOSS);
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
    voxelSizeMeters: 0.022,
    gridDims: [16, 18, 12],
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
      g.sculptCollectorPlinth(2, 2, 13, 9, p.teaEmerald);
      // Rosewood standing frame + translucent golden amber slab + symmetrical blue-wing swallowtail inside
      g.box(3, 3, 5, 12, 16, 6, (ix, iy) => {
        const isBorder = ix === 3 || ix === 12 || iy === 3 || iy === 16;
        if (isBorder) return p.walnutDeep;
        return (ix + iy) % 3 === 0 ? p.amberGlow : p.amberGold;
      }, CH_GLOSS);
      // Outstretched butterfly wings & body embossed on front face (Z = 6..7)
      g.box(7, 7, 6, 8, 12, 7, p.ebony, CH_MATTE);
      g.mirroredBox(5, 8, 6, 6, 13, 7, (_ix, iy) => (iy >= 11 ? p.glassCyan : p.cobaltLight), CH_GLOSS);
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
    voxelSizeMeters: 0.022,
    gridDims: [20, 14, 12],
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
      g.sculptCollectorPlinth(2, 2, 17, 9, p.cobaltBlue);
      g.box(5, 3, 4, 6, 5, 7, p.walnutDeep, CH_MATTE);
      g.box(12, 3, 4, 13, 5, 7, p.walnutDeep, CH_MATTE);
      // Horizontal faceted glass bottle + blue resin sea + miniature hull & 3 white sails + wax-sealed cork neck
      g.box(4, 5, 4, 14, 11, 7, (_ix, iy) => {
        if (iy === 5) return p.seaTeal;
        return p.glassCyan;
      }, CH_GLOSS);
      g.box(6, 6, 5, 12, 7, 6, p.pearwood, CH_MATTE);
      for (const mx of [7, 9, 11]) {
        g.box(mx, 8, 5, mx, 10, 7, p.porcelainWhite, CH_MATTE);
      }
      g.box(15, 7, 5, 16, 9, 6, p.glassCyan, CH_GLOSS);
      g.box(17, 7, 5, 17, 9, 6, p.coralRed, CH_MATTE);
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
    voxelSizeMeters: 0.024,
    gridDims: [16, 18, 18],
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
      g.sculptCollectorPlinth(3, 2, 12, 15, p.velvetCrimson);
      // Seated obsidian lion paws, torso, golden-veined mane, garnet eyes & swept stepped obsidian wings
      g.mirroredBox(5, 3, 5, 6, 6, 12, p.ebony, CH_GLOSS);
      g.box(5, 5, 5, 10, 10, 12, p.ironDark, CH_GLOSS);
      g.box(5, 9, 10, 10, 14, 14, (ix, iy) => ((ix + iy) % 3 === 0 ? p.brassBase : p.ebony), CH_GLOSS);
      g.mirroredSet(6, 13, 14, p.coralRed, CH_GLOSS);
      g.mirroredBox(3, 8, 6, 4, 16, 10, (_ix, iy) => (iy >= 14 ? p.veinsilverShade : p.ebony), CH_GLOSS);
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
    voxelSizeMeters: 0.022,
    gridDims: [16, 20, 14],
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
      g.sculptCollectorPlinth(2, 2, 13, 11, p.cobaltBlue);
      // Carved celadon-jade lotus pedestal + branching crimson coral tree & pearl droplets
      g.box(4, 3, 4, 11, 5, 9, (_ix, iy) => (iy === 5 ? p.porcelainWhite : p.celadonJade), CH_GLOSS);
      g.box(7, 6, 6, 8, 15, 7, p.coralRed, CH_GLOSS);
      g.box(4, 10, 6, 7, 11, 7, p.coralRed, CH_GLOSS);
      g.box(4, 11, 6, 5, 16, 7, p.velvetCrimson, CH_GLOSS);
      g.box(8, 12, 6, 11, 13, 7, p.coralRed, CH_GLOSS);
      g.box(10, 13, 6, 11, 18, 7, p.coralRed, CH_GLOSS);
      g.set(4, 17, 6, p.porcelainWhite, CH_GLOSS);
      g.set(11, 19, 6, p.amberGlow, CH_GLOSS);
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
    voxelSizeMeters: 0.022,
    gridDims: [16, 18, 14],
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
      g.sculptCollectorPlinth(2, 2, 13, 11, p.velvetCrimson);
      g.box(6, 3, 5, 9, 6, 6, p.walnutDeep, CH_MATTE);
      // Upright octagonal lapis & veinsilver star chart disc + diagonal brass alidade pointer
      g.octagonalSlice(8, 7, 5, 16, 5, 1, 2, (ix, iy) => {
        if (Math.abs(ix - 8) === 4 || Math.abs(iy - 10) === 5) return p.veinsilver;
        if ((ix * 3 + iy * 5) % 7 === 0) return p.amberGlow;
        return p.cobaltBlue;
      }, CH_GLOSS);
      g.box(5, 10, 8, 11, 11, 8, p.brassLight, CH_GLOSS);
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
    voxelSizeMeters: 0.022,
    gridDims: [14, 19, 18],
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
      g.sculptCollectorPlinth(2, 2, 11, 15, p.cobaltBlue);
      // Four glazed ceramic camel legs, body, twin humps, green-glazed silk packs & raised braying head
      for (const lz of [5, 11]) {
        g.mirroredBox(4, 3, lz, 4, 7, lz + 1, p.amberGold, CH_GLOSS);
      }
      g.box(4, 7, 4, 9, 11, 13, (ix, iy, iz) => {
        if ((ix + iy + iz) % 4 === 0) return p.porcelainWhite;
        if ((ix + iz) % 3 === 0) return p.teaEmerald;
        return p.amberGold;
      }, CH_GLOSS);
      g.box(5, 11, 5, 8, 13, 7, p.amberGlow, CH_GLOSS);
      g.box(5, 11, 10, 8, 13, 12, p.amberGlow, CH_GLOSS);
      g.mirroredBox(3, 9, 7, 3, 12, 10, p.teaEmerald, CH_GLOSS);
      g.box(6, 10, 13, 7, 16, 15, p.porcelainWhite, CH_GLOSS);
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
    voxelSizeMeters: 0.022,
    gridDims: [18, 14, 16],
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
      g.sculptCollectorPlinth(2, 2, 15, 13, p.teaEmerald);
      // Octagonal leather scroll case with brass end-caps + partially unrolled sea chart, wax seal & brass dividers
      g.box(3, 3, 4, 14, 5, 6, (ix) => (ix === 3 || ix === 14 ? p.brassLight : p.walnutMid), CH_MATTE);
      g.box(4, 3, 7, 13, 3, 12, (ix, _iy, iz) => {
        if (ix === 11 && iz === 10) return p.coralRed;
        if ((ix + iz) % 5 === 0) return p.cobaltLight;
        return p.parchment;
      }, CH_MATTE);
      g.box(6, 4, 9, 9, 4, 10, p.brassBase, CH_GLOSS);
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
    voxelSizeMeters: 0.022,
    gridDims: [18, 14, 14],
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
      g.sculptCollectorPlinth(2, 2, 15, 11, p.velvetCrimson);
      // Angled brass Y-fork stand + octagonal walnut/brass optical barrel + polychrome stained-glass jewel chamber
      g.box(6, 3, 6, 7, 7, 7, p.brassBase, CH_GLOSS);
      g.box(11, 3, 6, 12, 8, 7, p.brassBase, CH_GLOSS);
      g.box(4, 7, 5, 12, 10, 8, (ix) => (ix === 4 || ix === 8 ? p.brassLight : p.walnutMid), CH_MATTE);
      g.box(13, 7, 5, 15, 11, 8, (_ix, iy, iz) => {
        if ((iy + iz) % 3 === 0) return p.amethystLight;
        if ((iy + iz) % 2 === 0) return p.glassCyan;
        return p.amberGlow;
      }, CH_GLOSS);
    },
  }),
]);
