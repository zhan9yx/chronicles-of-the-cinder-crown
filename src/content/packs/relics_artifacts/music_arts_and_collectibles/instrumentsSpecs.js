/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/instrumentsSpecs.js
 * Group 1: 12 Cultural Playable Musical Instruments (`category: 'weapon_tool'`,
 * `baseClass: 'IsekaiRelicAndGuildArtifactBase'`, `voxelSizeMeters` in [0.02, 0.04])
 * with playable interaction sockets and `instrumentPlayMeta`.
 */

import { CH_GLOSS, CH_MATTE } from './collectibleVoxelMesher.js';

export const INSTRUMENT_COLLECTIBLE_SPECS = Object.freeze([
  // 1. 白桦木排箫
  Object.freeze({
    id: 'c11_col_birch_carved_panpipes',
    collectibleGroup: 'musical_instruments',
    name: '白桦木排箫',
    nameEn: 'Carved Birchwood Panpipes',
    lore: '精选十二截长短递进的林间风干白桦木管，藤丝与翠绿叶雕横木紧束管身，吹奏时音色空灵清透如松风拂过林梢。',
    category: 'weapon_tool',
    voxelSizeMeters: 0.022,
    gridDims: [16, 19, 12],
    declaredPrimitives: 48,
    declaredVertices: 2200,
    rarityTier: 2,
    familyId: 'cultural_wind_instrument',
    variantId: 'birch_carved_twelve_panpipes_v1',
    biomeTags: ['temperate_birch_forest', 'town_tavern'],
    cultureTags: ['concord_emerald_bough'],
    sourceEventTags: ['bough_luthier_commission', 'woodland_bard_duet'],
    instrumentPlayMeta: Object.freeze({
      gripSocket: 'hand.R',
      offhandSocket: 'hand.L',
      performancePosture: 'two_hand_mouthpiece_pan',
      acousticTimbre: 'airy_woodland_flute',
      tempoRangeBpm: [72, 132],
      audibleRadiusM: 18,
    }),
    tags: ['collectible', 'instrument', 'panpipes', 'emerald_bough', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(2, 2, 13, 9, p.teaEmerald);
      // Cradle uprights + 10 graduated birchwood pipes + carved emerald cross-lashing & tassel
      g.mirroredBox(3, 3, 5, 3, 7, 6, p.walnutDark ?? p.walnutDeep, CH_MATTE);
      for (let i = 0; i < 10; i += 1) {
        const px = 3 + i;
        const topY = 9 + Math.floor(i * 0.9);
        g.box(px, 3, 5, px, topY, 6, i % 2 === 0 ? p.birchCream : p.birchShade, CH_MATTE);
        g.set(px, topY, 6, p.amberGold, CH_GLOSS);
      }
      g.box(2, 7, 4, 13, 8, 7, p.bambooGreen, CH_MATTE);
      g.box(2, 4, 7, 2, 7, 7, p.coralRed, CH_MATTE);
    },
  }),

  // 2. 草原马头琴
  Object.freeze({
    id: 'c11_col_steppe_horsehead_fiddle',
    collectibleGroup: 'musical_instruments',
    name: '草原马头琴',
    nameEn: 'Steppe Horsehead Bowed Fiddle',
    lore: '梯形胡桃木共鸣箱蒙覆羊皮并绘朱金云纹，琴首精雕昂首骏马与双轴马尾弦，弓毛轻拉便流淌苍茫辽阔的牧歌。',
    category: 'weapon_tool',
    voxelSizeMeters: 0.026,
    gridDims: [16, 22, 14],
    declaredPrimitives: 52,
    declaredVertices: 2400,
    rarityTier: 3,
    familyId: 'cultural_bowed_strings',
    variantId: 'steppe_carved_horsehead_fiddle_v1',
    biomeTags: ['windswept_steppe', 'camp_bonfire'],
    cultureTags: ['neutral_steppe_nomad_khanate'],
    sourceEventTags: ['steppe_campfire_ballad', 'nomad_master_carver'],
    instrumentPlayMeta: Object.freeze({
      gripSocket: 'hand.L',
      offhandSocket: 'hand.R',
      performancePosture: 'seated_upright_bowed_fiddle',
      acousticTimbre: 'deep_steppe_cello_overtone',
      tempoRangeBpm: [56, 118],
      audibleRadiusM: 24,
    }),
    tags: ['collectible', 'instrument', 'horsehead_fiddle', 'steppe_khanate', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(2, 2, 13, 11, p.velvetCrimson);
      // Trapezoidal resonator soundbox, long neck, carved horsehead scroll, 2 strings & arched bow
      g.box(5, 3, 5, 10, 9, 8, (ix, iy, iz) => {
        if (iz === 8 && ix >= 6 && ix <= 9 && iy >= 4 && iy <= 8) return p.parchment;
        return p.pearwood;
      }, CH_MATTE);
      g.box(7, 9, 6, 8, 17, 7, p.walnutMid, CH_MATTE);
      g.box(7, 17, 6, 8, 20, 9, p.walnutDeep, CH_MATTE);
      g.set(7, 21, 7, p.amberGold, CH_GLOSS);
      g.box(7, 5, 8, 8, 17, 8, p.veinsilver, CH_GLOSS);
      //Resting horsehair bow across front
      g.box(3, 6, 8, 13, 6, 9, p.bambooLight, CH_MATTE);
      g.set(12, 7, 8, p.cobaltBlue, CH_MATTE);
    },
  }),

  // 3. 矮人低音号
  Object.freeze({
    id: 'c11_col_dwarf_brass_basshorn',
    collectibleGroup: 'musical_instruments',
    name: '矮人低音号',
    nameEn: 'Dwarven Brass Bass-Horn',
    lore: '铜砧乐匠将厚黄铜板冷锻盘折成双回路宽口大号，三枚纹银活塞按键起落顺滑，吹响时浑厚低音震得酒桶嗡嗡共鸣。',
    category: 'weapon_tool',
    voxelSizeMeters: 0.026,
    gridDims: [16, 20, 14],
    declaredPrimitives: 52,
    declaredVertices: 2400,
    rarityTier: 3,
    familyId: 'cultural_brass_horn',
    variantId: 'copperanvil_folded_brass_tuba_v1',
    biomeTags: ['deepforge_brewery', 'grand_plaza'],
    cultureTags: ['commonwealth_copperanvil'],
    sourceEventTags: ['guildhall_brass_fanfare', 'master_coppersmith_forge'],
    instrumentPlayMeta: Object.freeze({
      gripSocket: 'hand.R',
      offhandSocket: 'hand.L',
      performancePosture: 'standing_cradled_brass_horn',
      acousticTimbre: 'sonorous_brass_subbass',
      tempoRangeBpm: [68, 128],
      audibleRadiusM: 32,
    }),
    tags: ['collectible', 'instrument', 'brass_horn', 'copperanvil', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(2, 2, 13, 11, p.cobaltBlue);
      // Folded rectangular stepped brass windway, 3 veinsilver piston valves & flared octagonal bell
      g.box(4, 3, 5, 11, 12, 8, (ix, iy) => {
        if (ix >= 6 && ix <= 9 && iy >= 5 && iy <= 10) return 0;
        return iy % 3 === 0 ? p.brassLight : p.brassBase;
      }, CH_GLOSS);
      g.box(6, 7, 7, 9, 9, 8, p.veinsilver, CH_GLOSS);
      g.octagonalSlice(9, 7, 12, 17, 4, 3, 2, (ix, iy) => (iy >= 16 ? p.amberGlow : ix % 2 === 0 ? p.brassLight : p.copperBase), CH_GLOSS);
      g.box(3, 9, 8, 4, 10, 10, p.veinsilverShade, CH_GLOSS);
    },
  }),

  // 4. 椰壳拨弦琴
  Object.freeze({
    id: 'c11_col_island_cocoshell_lute',
    collectibleGroup: 'musical_instruments',
    name: '椰壳拨弦琴',
    nameEn: 'Island Coconut-Shell Plucked Lute',
    lore: '外海群岛以抛光老椰壳镶桐木面板制成圆润琴腹，琴颈嵌彩贝音品并拴四根蚕丝弦，拨弄间满是海风椰林的轻快韵律。',
    category: 'weapon_tool',
    voxelSizeMeters: 0.022,
    gridDims: [14, 20, 12],
    declaredPrimitives: 48,
    declaredVertices: 2200,
    rarityTier: 1,
    familyId: 'cultural_plucked_lute',
    variantId: 'pelagic_cocoshell_fourstring_v1',
    biomeTags: ['tropical_harbor', 'beach_bonfire'],
    cultureTags: ['kingdom_greyharbor_south'],
    sourceEventTags: ['harbor_regatta_shanty', 'island_carver_stall'],
    instrumentPlayMeta: Object.freeze({
      gripSocket: 'hand.L',
      offhandSocket: 'hand.R',
      performancePosture: 'chest_strummed_ukulele',
      acousticTimbre: 'bright_tropical_plucked_nylon',
      tempoRangeBpm: [88, 152],
      audibleRadiusM: 16,
    }),
    tags: ['collectible', 'instrument', 'cocoshell_lute', 'greyharbor', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(2, 2, 11, 9, p.seaTeal);
      g.octagonalSlice(7, 5, 3, 9, 3, 2, 1, (_ix, _iy, iz) => (iz === 7 ? p.birchCream : p.walnutMid), CH_MATTE);
      g.set(7, 6, 7, p.ebony, CH_MATTE);
      g.box(6, 9, 5, 7, 17, 6, (_ix, iy) => (iy % 2 === 0 ? p.glassCyan : p.pearwood), CH_MATTE);
      g.box(5, 17, 5, 8, 18, 6, p.coralRed, CH_MATTE);
      g.box(6, 5, 7, 7, 16, 7, p.amberGlow, CH_GLOSS);
    },
  }),

  // 5. 便携管风琴
  Object.freeze({
    id: 'c11_col_crown_reed_portative',
    collectibleGroup: 'musical_instruments',
    name: '便携管风琴',
    nameEn: 'Portable Bellows Reed-Organ',
    lore: '圣堂唱诗班随身携行的胡桃木折叠风箱小管风琴，前排象牙白键联动十六支高矮锡铜音管，单手鼓风单手按奏庄严圣咏。',
    category: 'weapon_tool',
    voxelSizeMeters: 0.024,
    gridDims: [18, 20, 14],
    declaredPrimitives: 54,
    declaredVertices: 2500,
    rarityTier: 4,
    familyId: 'cultural_keyboard_organ',
    variantId: 'cathedral_bellows_portative_v1',
    biomeTags: ['cathedral_cloister', 'royal_salon'],
    cultureTags: ['kingdom_morningstar', 'neutral_astral_monastic_order'],
    sourceEventTags: ['solstice_choir_recital', 'organ_master_restoration'],
    instrumentPlayMeta: Object.freeze({
      gripSocket: 'hand.L',
      offhandSocket: 'hand.R',
      performancePosture: 'lap_bellows_keyboard_play',
      acousticTimbre: 'warm_polyphonic_reed_pipes',
      tempoRangeBpm: [52, 108],
      audibleRadiusM: 26,
    }),
    tags: ['collectible', 'instrument', 'portative_organ', 'morningstar', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(2, 2, 15, 11, p.velvetCrimson);
      // Walnut windchest, pleated rear leather bellows, front ivory/ebony keyboard & 10 graduated brass/tin pipes
      g.box(4, 3, 5, 13, 7, 9, p.walnutMid, CH_MATTE);
      g.box(5, 4, 3, 12, 8, 5, (_ix, iy) => (iy % 2 === 0 ? p.parchmentInk : p.parchment), CH_MATTE);
      g.box(4, 5, 9, 13, 6, 10, (ix) => (ix % 3 === 0 ? p.ebony : p.porcelainWhite), CH_MATTE);
      for (let i = 0; i < 10; i += 1) {
        const px = 4 + i;
        const h = 10 + Math.floor(i * 0.8);
        g.box(px, 7, 6, px, h, 7, i % 2 === 0 ? p.brassLight : p.veinsilver, CH_GLOSS);
      }
    },
  }),

  // 6. 银铃手摇鼓
  Object.freeze({
    id: 'c11_col_silverbell_hand_tambour',
    collectibleGroup: 'musical_instruments',
    name: '银铃手摇鼓',
    nameEn: 'Silver-Jingle Hand Tambour',
    lore: '八角彩绘红木鼓框紧绷雪白薄羊皮，鼓面描绘鎏金新月花纹，框侧嵌六对纹银脆铃片，拍击摇晃皆清脆欢腾。',
    category: 'weapon_tool',
    voxelSizeMeters: 0.022,
    gridDims: [16, 18, 12],
    declaredPrimitives: 48,
    declaredVertices: 2200,
    rarityTier: 2,
    familyId: 'cultural_percussion',
    variantId: 'octagonal_silverjingle_tambour_v1',
    biomeTags: ['festival_plaza', 'caravan_bazaar'],
    cultureTags: ['kingdom_greyharbor_south', 'neutral_steppe_nomad_khanate'],
    sourceEventTags: ['harvest_dance_troupe', 'silver_bell_artisan'],
    instrumentPlayMeta: Object.freeze({
      gripSocket: 'hand.L',
      offhandSocket: 'hand.R',
      performancePosture: 'dancer_shake_and_palm_tap',
      acousticTimbre: 'crisp_parchment_and_silver_jingles',
      tempoRangeBpm: [96, 168],
      audibleRadiusM: 20,
    }),
    tags: ['collectible', 'instrument', 'tambourine', 'festival_music', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(2, 2, 13, 9, p.cobaltBlue);
      g.box(6, 3, 5, 9, 5, 6, p.walnutDeep, CH_MATTE);
      // Upright octagonal painted wood frame + taut parchment drumhead + veinsilver jingle pairs & ribbons
      g.octagonalSlice(8, 6, 5, 15, 5, 1, 2, (ix, iy) => {
        const dx = Math.abs(ix - 8);
        const dy = Math.abs(iy - 10);
        if (dx <= 3 && dy <= 3) return (dx + dy === 2) ? p.amberGold : p.parchment;
        return p.coralRed;
      }, CH_MATTE);
      g.mirroredSet(3, 8, 6, p.veinsilver, CH_GLOSS);
      g.mirroredSet(3, 12, 6, p.veinsilver, CH_GLOSS);
      g.box(13, 3, 6, 13, 7, 7, p.amethystLight, CH_MATTE);
    },
  }),

  // 7. 晶弦暗竖琴
  Object.freeze({
    id: 'c11_col_darkcrystal_string_harp',
    collectibleGroup: 'musical_instruments',
    name: '晶弦暗竖琴',
    nameEn: 'Crystal-Strung Shadow Harp',
    lore: '幽暗地窟乌木弯梁镶嵌紫萤晶棱，七根拉丝微光晶弦无需调音亦不畏潮气，指尖轻拢如深潭水滴叮咚回响。',
    category: 'weapon_tool',
    voxelSizeMeters: 0.024,
    gridDims: [16, 22, 12],
    declaredPrimitives: 52,
    declaredVertices: 2350,
    rarityTier: 4,
    familyId: 'cultural_plucked_harp',
    variantId: 'ebony_amethyst_crystal_harp_v1',
    biomeTags: ['fluorite_sanctuary', 'moonlit_courtyard'],
    cultureTags: ['neutral_mistfen_apothecary_coven', 'neutral_astral_monastic_order'],
    sourceEventTags: ['subterranean_chamber_concert', 'crystal_string_craft'],
    instrumentPlayMeta: Object.freeze({
      gripSocket: 'hand.L',
      offhandSocket: 'hand.R',
      performancePosture: 'cradled_lyre_finger_pluck',
      acousticTimbre: 'crystalline_bell_harp',
      tempoRangeBpm: [60, 124],
      audibleRadiusM: 22,
    }),
    tags: ['collectible', 'instrument', 'crystal_harp', 'amethyst_strings', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(2, 2, 13, 9, p.amethystCrystal);
      // Ebony soundboard & forepillar + stepped harmonic neck + glowing crystal strings
      g.box(4, 3, 5, 5, 19, 6, p.ebony, CH_MATTE);
      g.box(5, 3, 5, 12, 7, 6, p.ironDark, CH_MATTE);
      g.box(4, 17, 5, 12, 19, 6, (ix) => (ix % 2 === 0 ? p.amethystCrystal : p.ebony), CH_GLOSS);
      g.box(11, 7, 5, 12, 17, 6, p.veinsilverShade, CH_GLOSS);
      for (const sx of [6, 8, 10]) {
        g.box(sx, 7, 5, sx, 17, 6, sx === 8 ? p.glassCyan : p.amethystLight, CH_GLOSS);
      }
    },
  }),

  // 8. 欢快木短笛
  Object.freeze({
    id: 'c11_col_halfling_merry_piccolo',
    collectibleGroup: 'musical_instruments',
    name: '欢快木短笛',
    nameEn: 'Merry Boxwood Piccolo Flute',
    lore: '蜜色黄杨木旋削打磨的横吹小短笛，管节箍三道亮黄铜箍并缀麦穗绒球，吹奏舞曲跳跃灵动令满座宾客拍手跟唱。',
    category: 'weapon_tool',
    voxelSizeMeters: 0.02,
    gridDims: [20, 12, 12],
    declaredPrimitives: 46,
    declaredVertices: 2050,
    rarityTier: 1,
    familyId: 'cultural_wind_instrument',
    variantId: 'boxwood_brass_key_piccolo_v1',
    biomeTags: ['shire_tavern', 'village_green'],
    cultureTags: ['kingdom_morningstar'],
    sourceEventTags: ['country_alehouse_jig', 'woodturner_gift'],
    instrumentPlayMeta: Object.freeze({
      gripSocket: 'hand.L',
      offhandSocket: 'hand.R',
      performancePosture: 'transverse_side_flute',
      acousticTimbre: 'sprightly_high_woodwind',
      tempoRangeBpm: [104, 176],
      audibleRadiusM: 20,
    }),
    tags: ['collectible', 'instrument', 'piccolo_flute', 'tavern_music', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(2, 2, 17, 9, p.teaEmerald);
      // Twin velvet cradle rests + transverse boxwood piccolo body, brass ferrules, silver keys & tassel
      g.box(5, 3, 5, 6, 6, 6, p.walnutDeep, CH_MATTE);
      g.box(13, 3, 5, 14, 6, 6, p.walnutDeep, CH_MATTE);
      g.box(3, 6, 5, 16, 7, 6, (ix) => {
        if (ix === 4 || ix === 9 || ix === 15) return p.brassLight;
        return p.pearwood;
      }, CH_MATTE);
      for (const kx of [7, 10, 12, 14]) {
        g.set(kx, 8, 6, p.veinsilver, CH_GLOSS);
      }
      g.box(3, 3, 6, 3, 6, 6, p.amberGlow, CH_MATTE);
    },
  }),

  // 9. 牛角长战号
  Object.freeze({
    id: 'c11_col_ironthorn_oxhorn_bugle',
    collectibleGroup: 'musical_instruments',
    name: '牛角长战号',
    nameEn: 'Ironthorn Ox-Horn War Bugle',
    lore: '边疆巨角山牛长角掏空抛光制成，吹口与喇叭口包镶镌纹青铜护箍并拴红皮背带，一声长鸣可穿透暴雪十里关山。',
    category: 'weapon_tool',
    voxelSizeMeters: 0.024,
    gridDims: [18, 16, 12],
    declaredPrimitives: 48,
    declaredVertices: 2200,
    rarityTier: 2,
    familyId: 'cultural_brass_horn',
    variantId: 'bronze_bound_oxhorn_bugle_v1',
    biomeTags: ['frost_watchtower', 'frontier_camp'],
    cultureTags: ['marches_ironthorn'],
    sourceEventTags: ['border_watch_muster', 'horn_carver_trophy'],
    instrumentPlayMeta: Object.freeze({
      gripSocket: 'hand.R',
      offhandSocket: 'hand.L',
      performancePosture: 'one_hand_raised_signal_horn',
      acousticTimbre: 'resonant_frontier_horn_blast',
      tempoRangeBpm: [48, 96],
      audibleRadiusM: 40,
    }),
    tags: ['collectible', 'instrument', 'oxhorn_bugle', 'ironthorn', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(2, 2, 15, 9, p.velvetCrimson);
      g.box(5, 3, 5, 6, 6, 6, p.ironDark, CH_MATTE);
      g.box(11, 3, 5, 12, 7, 6, p.ironDark, CH_MATTE);
      // Curved stepped ox-horn body (ivory-slate gradient) + bronze mouthpiece, wide bronze bell & red strap
      g.box(3, 8, 5, 5, 9, 6, p.brassLight, CH_GLOSS);
      g.box(5, 6, 5, 11, 8, 6, (ix) => (ix <= 7 ? p.birchCream : p.birchShade), CH_MATTE);
      g.box(11, 7, 4, 14, 12, 7, (ix) => (ix === 14 ? p.copperBase : p.ebony), CH_GLOSS);
      g.box(6, 3, 7, 11, 5, 7, p.coralRed, CH_MATTE);
    },
  }),

  // 10. 发条手摇琴
  Object.freeze({
    id: 'c11_col_clockwork_hurdy_gurdy',
    collectibleGroup: 'musical_instruments',
    name: '发条手摇琴',
    nameEn: 'Clockwork Crank Hurdy-Gurdy',
    lore: '机巧琴师设计的梨木琴身手摇擦弦琴，尾部黄铜曲柄带动松香木轮持续擦响持续低音弦，左手按木栓键奏出复调舞曲。',
    category: 'weapon_tool',
    voxelSizeMeters: 0.024,
    gridDims: [20, 15, 14],
    declaredPrimitives: 52,
    declaredVertices: 2400,
    rarityTier: 3,
    familyId: 'cultural_bowed_strings',
    variantId: 'clockwork_crank_hurdy_gurdy_v1',
    biomeTags: ['clockwork_guildhall', 'harbor_square'],
    cultureTags: ['neutral_clockwork_relic_expedition', 'commonwealth_copperanvil'],
    sourceEventTags: ['clockwork_fair_showcase', 'gear_luthier_blueprint'],
    instrumentPlayMeta: Object.freeze({
      gripSocket: 'hand.L',
      offhandSocket: 'hand.R',
      performancePosture: 'strapped_crank_and_keybox',
      acousticTimbre: 'drone_wheel_folk_polyphony',
      tempoRangeBpm: [80, 144],
      audibleRadiusM: 22,
    }),
    tags: ['collectible', 'instrument', 'hurdy_gurdy', 'clockwork', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(2, 2, 17, 11, p.cobaltBlue);
      // Shaped pearwood soundbox, central tangent keybox, rosined wheel guard & brass S-crank
      g.box(4, 3, 4, 14, 8, 9, (ix, iy) => (iy === 8 ? p.birchCream : ix % 3 === 0 ? p.walnutMid : p.pearwood), CH_MATTE);
      g.box(6, 8, 5, 11, 10, 8, p.walnutDeep, CH_MATTE);
      for (const kx of [7, 9, 11]) g.set(kx, 9, 9, p.porcelainWhite, CH_MATTE);
      g.box(12, 8, 5, 13, 10, 8, p.brassBase, CH_GLOSS);
      g.box(15, 5, 6, 17, 6, 7, p.brassLight, CH_GLOSS);
      g.box(17, 6, 6, 17, 9, 7, p.coralRed, CH_MATTE);
    },
  }),

  // 11. 梨木曲琵琶
  Object.freeze({
    id: 'c11_col_pearwood_bentneck_pipa',
    collectibleGroup: 'musical_instruments',
    name: '梨木曲琵琶',
    nameEn: 'Bent-Neck Pearwood Pipa Lute',
    lore: '半梨形老花梨木背板纹理如水波荡漾，曲颈镶白玉相品并张四根缠丝弦，轮指急扫如银瓶乍破铁骑铮铮。',
    category: 'weapon_tool',
    voxelSizeMeters: 0.024,
    gridDims: [16, 22, 12],
    declaredPrimitives: 50,
    declaredVertices: 2300,
    rarityTier: 3,
    familyId: 'cultural_plucked_lute',
    variantId: 'pearwood_jade_fret_pipa_v1',
    biomeTags: ['canal_teahouse', 'courtyard_pavilion'],
    cultureTags: ['kingdom_greyharbor_south', 'kingdom_morningstar'],
    sourceEventTags: ['moonlit_riverboat_solo', 'master_luthier_auction'],
    instrumentPlayMeta: Object.freeze({
      gripSocket: 'hand.L',
      offhandSocket: 'hand.R',
      performancePosture: 'upright_lap_tremolo_pipa',
      acousticTimbre: 'crisp_pearwood_silk_tremolo',
      tempoRangeBpm: [64, 160],
      audibleRadiusM: 22,
    }),
    tags: ['collectible', 'instrument', 'pearwood_pipa', 'plucked_lute', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(2, 2, 13, 9, p.velvetCrimson);
      // Pear-shaped resonator body, jade frets, bent scroll pegbox & 4 shimmering strings
      g.octagonalSlice(8, 5, 3, 11, 4, 2, 2, (_ix, iy, iz) => {
        if (iz === 7) return iy % 2 === 0 ? p.birchCream : p.parchment;
        return p.pearwood;
      }, CH_MATTE);
      g.box(7, 11, 5, 8, 17, 6, (_ix, iy) => (iy % 2 === 0 ? p.celadonJade : p.walnutDeep), CH_MATTE);
      g.box(7, 17, 3, 8, 20, 5, p.walnutMid, CH_MATTE);
      g.mirroredSet(6, 18, 4, p.amberGold, CH_GLOSS);
      g.box(7, 5, 7, 8, 16, 7, p.veinsilver, CH_GLOSS);
    },
  }),

  // 12. 青铜编钟架
  Object.freeze({
    id: 'c11_col_bronze_chime_bellrack',
    collectibleGroup: 'musical_instruments',
    name: '青铜编钟架',
    nameEn: 'Bronze Chime-Bell Timber Rack',
    lore: '朱漆雕兽双层硬木钟架悬垂六枚大小错落的绿锈古青铜扁钟，持红木小槌轻敲正侧鼓部，一钟双音庄重清越。',
    category: 'weapon_tool',
    voxelSizeMeters: 0.026,
    gridDims: [20, 20, 12],
    declaredPrimitives: 56,
    declaredVertices: 2600,
    rarityTier: 4,
    familyId: 'cultural_percussion',
    variantId: 'twotier_bronze_bianzhong_rack_v1',
    biomeTags: ['ancestral_hall', 'grand_academy'],
    cultureTags: ['neutral_astral_monastic_order', 'commonwealth_copperanvil'],
    sourceEventTags: ['ceremonial_bell_casting', 'harmonic_pitch_calibration'],
    instrumentPlayMeta: Object.freeze({
      gripSocket: 'hand.R',
      offhandSocket: 'hand.L',
      performancePosture: 'dual_mallet_chime_strike',
      acousticTimbre: 'dual_tone_ancient_bronze_chime',
      tempoRangeBpm: [48, 112],
      audibleRadiusM: 30,
    }),
    tags: ['collectible', 'instrument', 'bronze_chimes', 'bell_rack', 'life_masterwork'],
    sculpt(g, p) {
      g.sculptCollectorPlinth(2, 2, 17, 9, p.velvetCrimson);
      // Crimson-and-walnut two-tier frame + 6 suspended patinated bronze chime bells + wooden mallets
      g.mirroredBox(3, 3, 5, 4, 17, 6, p.walnutDeep, CH_MATTE);
      g.box(3, 11, 5, 16, 12, 6, p.coralRed, CH_MATTE);
      g.box(2, 17, 5, 17, 18, 6, p.coralRed, CH_MATTE);
      g.mirroredSet(2, 18, 5, p.brassLight, CH_GLOSS);
      for (const bx of [6, 9, 13]) {
        g.box(bx, 6, 5, bx + 1, 10, 6, bx === 9 ? p.brassBase : p.bronzePatina, CH_GLOSS);
        g.box(bx, 13, 5, bx + 1, 16, 6, bx === 13 ? p.copperBase : p.bronzePatina, CH_GLOSS);
      }
      g.box(7, 3, 7, 12, 3, 8, p.amberGold, CH_MATTE);
    },
  }),
]);
