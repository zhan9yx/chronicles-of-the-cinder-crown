/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/instrumentsSpecs.js
 * Group 1: 12 Cultural Playable Musical Instruments (`category: 'weapon_tool'`,
 * `baseClass: 'IsekaiRelicAndGuildArtifactBase'`, `voxelSizeMeters` in [0.014, 0.017])
 * upgraded in Resculpt Wave R2-07a to V2 Sculpted Baked-AO Craft.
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
    voxelSizeMeters: 0.015,
    gridDims: [24, 26, 16],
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
      g.sculptCollectorPlinth(2, 3, 21, 12, p.teaEmerald);
      // Carved walnut twin display uprights
      g.box(4, 4, 7, 5, 11, 9, p.walnutDeep, CH_MATTE);
      g.box(18, 4, 7, 19, 13, 9, p.walnutDeep, CH_MATTE);
      // 12 graduated birchwood pan-pipes (x = 6..17) with beeswax base plugs & recessed open bores
      for (let i = 0; i < 12; i += 1) {
        const px = 6 + i;
        const topY = 13 + i;
        const baseY = 4 + Math.floor(i / 4);
        const woodHex = (i >> 1) % 2 === 0 ? p.birchCream : p.birchShade;
        g.box(px, baseY, 7, px, topY, 9, woodHex, CH_MATTE);
        g.set(px, baseY, 8, p.amberGold, CH_GLOSS);
        g.set(px, topY, 9, p.amberGlow, CH_GLOSS);
        // Dark acoustic embouchure notch at top center
        g.set(px, topY, 8, p.ebony, CH_MATTE);
      }
      // Double carved emerald-bough & bamboo cross-lashing bars
      g.box(4, 9, 6, 19, 10, 10, p.bambooGreen, CH_MATTE);
      g.box(8, 14, 6, 19, 15, 10, p.bambooLight, CH_MATTE);
      g.set(7, 10, 10, p.celadonJade, CH_GLOSS);
      g.set(14, 15, 10, p.celadonJade, CH_GLOSS);
      // Braided coral-red & golden silk tassel draping onto plinth on -X
      g.sculptCurvedSpine(
        [
          { x: 4, y: 9, z: 9, r: 0.6 },
          { x: 3, y: 6, z: 9, r: 0.7 },
          { x: 4, y: 4, z: 9, r: 0.6 },
        ],
        [p.coralRed, p.amberGlow, p.coralRed],
        CH_MATTE
      );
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
    voxelSizeMeters: 0.016,
    gridDims: [24, 32, 18],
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
      g.sculptCollectorPlinth(3, 3, 20, 14, p.velvetCrimson);
      // Trapezoidal morin khuur resonator soundbox (wider at base y=4..8, narrower at y=9..13)
      g.box(7, 4, 6, 16, 8, 10, p.pearwood, CH_MATTE);
      g.box(8, 9, 6, 15, 13, 10, p.pearwood, CH_MATTE);
      // Painted parchment front soundboard + crimson/gold cloud corner inlays + recessed f-holes
      g.box(8, 5, 10, 15, 8, 10, p.parchment, CH_MATTE);
      g.box(9, 9, 10, 14, 12, 10, p.parchment, CH_MATTE);
      g.set(8, 5, 10, p.coralRed, CH_MATTE);
      g.set(15, 5, 10, p.coralRed, CH_MATTE);
      g.set(11, 12, 10, p.amberGold, CH_GLOSS);
      g.set(12, 12, 10, p.amberGold, CH_GLOSS);
      // Recessed dark acoustic f-holes & ebony bridge
      g.box(9, 7, 10, 9, 10, 10, p.ebony, CH_MATTE);
      g.box(14, 7, 10, 14, 10, 10, p.ebony, CH_MATTE);
      g.box(10, 7, 11, 13, 7, 11, p.walnutDeep, CH_MATTE);
      // Long fretless walnut neck (y = 13..24) & twin taut veinsilver horsehair chords
      g.box(11, 13, 8, 12, 24, 9, p.walnutMid, CH_MATTE);
      g.box(11, 8, 11, 11, 24, 11, p.veinsilver, CH_GLOSS);
      g.box(12, 8, 11, 12, 24, 11, p.veinsilverShade, CH_GLOSS);
      // Sculpted 3D carved horsehead scroll (y = 24..30) with muzzle, upright ears, golden mane & pegs
      g.box(10, 24, 7, 13, 28, 10, p.walnutDeep, CH_MATTE);
      g.box(11, 26, 10, 12, 28, 13, p.walnutLight, CH_MATTE);
      g.set(11, 27, 13, p.ebony, CH_MATTE);
      g.set(10, 29, 8, p.walnutDeep, CH_MATTE);
      g.set(13, 29, 8, p.walnutDeep, CH_MATTE);
      g.box(11, 25, 6, 12, 29, 7, p.amberGlow, CH_GLOSS);
      g.set(9, 24, 8, p.brassLight, CH_GLOSS);
      g.set(14, 24, 8, p.brassLight, CH_GLOSS);
      // Arched bamboo & horsehair bow resting across lower display cradle
      g.sculptCurvedSpine(
        [
          { x: 5, y: 4, z: 12, r: 0.6 },
          { x: 11, y: 6, z: 13, r: 0.6 },
          { x: 18, y: 4, z: 12, r: 0.6 },
        ],
        [p.bambooLight, p.porcelainWhite, p.cobaltLight],
        CH_MATTE
      );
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
    voxelSizeMeters: 0.016,
    gridDims: [24, 28, 18],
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
      g.sculptCollectorPlinth(3, 3, 20, 14, p.cobaltBlue);
      // Walnut bottom cradle & folded outer rectangular-octagonal brass bass windway (y = 4..18)
      g.box(7, 4, 7, 16, 6, 10, p.brassBase, CH_GLOSS);
      g.box(6, 6, 7, 8, 17, 10, p.brassBase, CH_GLOSS);
      g.box(14, 6, 7, 17, 18, 10, p.brassLight, CH_GLOSS);
      g.box(8, 15, 7, 14, 17, 9, p.copperBase, CH_GLOSS);
      // Inner secondary tuning slide & 3 distinct Veinsilver piston valves with pearl caps
      g.box(9, 8, 8, 13, 10, 11, p.brassBase, CH_GLOSS);
      for (const vx of [9, 11, 13]) {
        g.box(vx, 10, 10, vx, 13, 11, p.veinsilver, CH_GLOSS);
        g.set(vx, 14, 11, p.porcelainWhite, CH_GLOSS);
      }
      // Leadpipe & veinsilver mouthpiece projecting on -X
      g.sculptCurvedSpine(
        [
          { x: 6, y: 12, z: 10, r: 0.6 },
          { x: 4, y: 14, z: 12, r: 0.7 },
        ],
        [p.veinsilverShade, p.veinsilver],
        CH_GLOSS
      );
      // Wide flared octagonal golden-copper tuba bell rising at y = 18..25 with hollowed dark throat
      g.sculptProfileStack(15, 9, [
        [18, 20, 3, 3, 0, p.copperBase, CH_GLOSS],
        [21, 22, 4, 4, 0, p.brassBase, CH_GLOSS],
        [23, 25, 5, 5, 2, p.amberGlow, CH_GLOSS],
      ]);
      g.octagonalSlice(15, 9, 22, 22, 3, 3, 1, p.ebony, CH_MATTE);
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
    voxelSizeMeters: 0.015,
    gridDims: [22, 28, 16],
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
      g.sculptCollectorPlinth(3, 3, 18, 12, p.seaTeal);
      g.box(6, 4, 7, 7, 6, 10, p.walnutDeep, CH_MATTE);
      g.box(14, 4, 7, 15, 6, 10, p.walnutDeep, CH_MATTE);
      // Rounded polished coconut-shell resonator bowl (y = 4..13, z = 5..9) + pale birch soundboard (z = 10)
      g.octagonalSlice(11, 7, 4, 13, 5, 2, 2, p.walnutMid, CH_MATTE);
      g.octagonalSlice(11, 6, 6, 11, 4, 1, 1, p.walnutDeep, CH_MATTE);
      g.octagonalSlice(11, 10, 5, 12, 4, 1, 1, p.birchCream, CH_MATTE);
      // Abalone-cyan shell rosette + recessed dark soundhole + tie-bridge
      g.box(10, 8, 10, 12, 10, 10, p.glassCyan, CH_GLOSS);
      g.clear(11, 9, 10);
      g.set(11, 9, 9, p.ebony, CH_MATTE);
      g.box(9, 6, 11, 13, 6, 11, p.walnutDeep, CH_MATTE);
      // Pearwood neck (y = 13..23) inlaid with abalone-cyan frets, golden silk chords & coral sea-bird headstock
      g.box(10, 13, 8, 12, 23, 9, p.pearwood, CH_MATTE);
      for (const fy of [15, 18, 21]) {
        g.box(10, fy, 10, 12, fy, 10, p.glassCyan, CH_GLOSS);
      }
      g.box(10, 7, 11, 10, 23, 11, p.amberGlow, CH_GLOSS);
      g.box(12, 7, 11, 12, 23, 11, p.porcelainWhite, CH_GLOSS);
      g.box(9, 23, 8, 13, 26, 10, p.coralRed, CH_MATTE);
      g.set(8, 24, 9, p.birchCream, CH_MATTE);
      g.set(14, 24, 9, p.birchCream, CH_MATTE);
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
    voxelSizeMeters: 0.016,
    gridDims: [26, 28, 18],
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
      g.sculptCollectorPlinth(3, 3, 22, 14, p.velvetCrimson);
      // Carved walnut cathedral windchest (y = 4..10, z = 7..11) + gothic side pillars
      g.box(5, 4, 7, 20, 10, 11, p.walnutMid, CH_MATTE);
      g.box(4, 4, 7, 5, 17, 11, p.walnutDeep, CH_MATTE);
      g.box(20, 4, 7, 21, 21, 11, p.walnutDeep, CH_MATTE);
      // Pleated V-corrugated rear sheepskin bellows (z = 4..7, y = 5..12)
      for (const by of [5, 7, 9, 11]) {
        g.box(6, by, 4, 19, by, 7, p.parchment, CH_MATTE);
        g.box(7, by + 1, 5, 18, by + 1, 7, p.parchmentInk, CH_MATTE);
      }
      // Cantilevered front ivory-white & ebony manual keyboard (z = 11..13, y = 7..8)
      g.box(6, 7, 11, 19, 8, 13, p.porcelainWhite, CH_GLOSS);
      for (const kx of [7, 9, 12, 14, 16, 18]) {
        g.set(kx, 8, 12, p.ebony, CH_MATTE);
      }
      // Carved pipe support rail (y = 14) & 8 graduated dual-tone brass/veinsilver organ pipes (y = 10..26)
      g.box(5, 14, 8, 20, 15, 10, p.pearwood, CH_MATTE);
      for (let i = 0; i < 8; i += 1) {
        const px = 6 + i * 2;
        const topY = 15 + Math.floor(i * 1.5);
        const pipeHex = (i & 1) === 0 ? p.veinsilver : p.brassLight;
        g.box(px, 10, 8, px, topY, 9, pipeHex, CH_GLOSS);
        g.set(px, 12, 9, p.ebony, CH_MATTE);
      }
      g.set(4, 18, 9, p.amberGlow, CH_GLOSS);
      g.set(21, 22, 9, p.amberGlow, CH_GLOSS);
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
    voxelSizeMeters: 0.015,
    gridDims: [24, 26, 16],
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
      g.sculptCollectorPlinth(3, 3, 20, 12, p.cobaltBlue);
      g.box(8, 4, 7, 15, 7, 9, p.walnutDeep, CH_MATTE);
      // Upright octagonal crimson-lacquered frame (cx = 12, cy = 14, y = 6..22) + taut parchment face
      for (let vy = 6; vy <= 22; vy += 1) {
        const dy = Math.abs(vy - 14);
        const halfW = dy <= 3 ? 8 : dy <= 6 ? 6 : 4;
        g.box(12 - halfW, vy, 7, 12 + halfW, vy, 9, p.coralRed, CH_MATTE);
        if (vy >= 8 && vy <= 20) {
          const inW = Math.max(2, halfW - 2);
          g.box(12 - inW, vy, 9, 12 + inW, vy, 9, p.parchment, CH_MATTE);
        }
      }
      // Gilded crescent moon & star emblem painted on drumhead
      g.sculptCurvedSpine(
        [
          { x: 13, y: 17, z: 9, r: 0.6 },
          { x: 10, y: 14, z: 9, r: 0.7 },
          { x: 13, y: 11, z: 9, r: 0.6 },
        ],
        [p.amberGold, p.amberGlow],
        CH_GLOSS
      );
      g.set(14, 15, 9, p.amberGlow, CH_GLOSS);
      // 6 recessed jingle slots holding gleaming veinsilver jingle pairs around the octagonal rim
      for (const [jx, jy] of [[4, 12], [4, 16], [20, 12], [20, 16], [7, 20], [17, 20]]) {
        g.box(jx, jy, 7, jx, jy, 9, p.veinsilver, CH_GLOSS);
      }
      // Flowing amethyst & sea-teal festival silk ribbons draping down onto plinth
      g.sculptCurvedSpine(
        [
          { x: 18, y: 9, z: 9, r: 0.6 },
          { x: 19, y: 6, z: 10, r: 0.6 },
          { x: 18, y: 4, z: 10, r: 0.6 },
        ],
        [p.amethystLight, p.amethystCrystal],
        CH_MATTE
      );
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
    voxelSizeMeters: 0.016,
    gridDims: [24, 30, 16],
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
      g.sculptCollectorPlinth(3, 3, 20, 12, p.amethystCrystal);
      // Ebony & dark-iron shadow resonator base (y = 4..8)
      g.box(6, 4, 6, 18, 7, 9, p.ironDark, CH_MATTE);
      // Curved ebony forepillar on -X crowned with glowing amethyst spire (y = 4..27)
      g.sculptCurvedSpine(
        [
          { x: 6, y: 5, z: 8, r: 1.0 },
          { x: 5, y: 15, z: 8, r: 1.0 },
          { x: 6, y: 25, z: 8, r: 1.1 },
        ],
        [p.ebony, p.ironDark, p.ebony],
        CH_MATTE
      );
      g.box(5, 25, 7, 7, 28, 9, p.amethystCrystal, CH_GLOSS);
      g.set(6, 28, 8, p.amethystLight, CH_GLOSS);
      // Angled veinsilver soundbox on +X (`(16, 6, 8) -> (19, 22, 8)`) + harmonic top arch
      g.sculptCurvedSpine(
        [
          { x: 16, y: 6, z: 8, r: 1.1 },
          { x: 19, y: 22, z: 8, r: 1.1 },
        ],
        [p.ebony, p.veinsilverShade],
        CH_GLOSS
      );
      g.sculptCurvedSpine(
        [
          { x: 7, y: 26, z: 8, r: 1.0 },
          { x: 13, y: 23, z: 8, r: 1.0 },
          { x: 19, y: 22, z: 8, r: 1.0 },
        ],
        [p.amethystCrystal, p.ebony, p.amethystCrystal],
        CH_GLOSS
      );
      // 4 individual taut glowing cyan & amethyst crystal chords
      for (const [sx, topY, hex] of [
        [9, 24, p.amethystLight],
        [11, 23, p.glassCyan],
        [13, 22, p.amethystLight],
        [15, 22, p.veinsilver],
      ]) {
        g.box(sx, 7, 8, sx, topY, 8, hex, CH_GLOSS);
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
    voxelSizeMeters: 0.014,
    gridDims: [28, 18, 16],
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
      g.sculptCollectorPlinth(2, 3, 25, 12, p.teaEmerald);
      // Twin carved walnut Y-cradle stands (x = 7..9 and x = 18..20)
      g.box(7, 4, 6, 9, 10, 9, p.walnutDeep, CH_MATTE);
      g.box(18, 4, 6, 20, 10, 9, p.walnutDeep, CH_MATTE);
      // Transverse honey-boxwood piccolo barrel (x = 3..24, y = 10..12, z = 7..9)
      g.box(4, 10, 7, 23, 12, 9, p.pearwood, CH_MATTE);
      g.box(3, 10, 7, 4, 12, 9, p.birchCream, CH_MATTE);
      // 3 gleaming brass joint ferrules & recessed dark embouchure + tone holes
      for (const fx of [6, 13, 22]) {
        g.box(fx, 10, 6, fx, 12, 10, p.brassLight, CH_GLOSS);
      }
      for (const hx of [5, 10, 12, 16, 18, 20]) {
        g.set(hx, 12, 8, p.ebony, CH_MATTE);
      }
      // Raised Veinsilver keywork levers along upper spine (y = 13) + golden wheat-ear pom tassel
      g.box(10, 13, 7, 20, 13, 7, p.veinsilver, CH_GLOSS);
      for (const kx of [11, 15, 19]) {
        g.set(kx, 13, 8, p.veinsilverShade, CH_GLOSS);
      }
      g.sculptCurvedSpine(
        [
          { x: 3, y: 10, z: 8, r: 0.6 },
          { x: 3, y: 6, z: 9, r: 0.8 },
          { x: 4, y: 4, z: 9, r: 0.7 },
        ],
        [p.coralRed, p.amberGlow, p.amberGold],
        CH_MATTE
      );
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
    voxelSizeMeters: 0.015,
    gridDims: [26, 24, 16],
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
      g.sculptCollectorPlinth(2, 3, 23, 12, p.velvetCrimson);
      // Twin dark-iron frontier rack stanchions (x = 7..8 and x = 16..17)
      g.box(7, 4, 7, 8, 10, 9, p.ironDark, CH_MATTE);
      g.box(16, 4, 7, 17, 11, 9, p.ironDark, CH_MATTE);
      // Sweeping 3D crescent mountain-ox horn curving from brass mouthpiece (3,15) to wide bronze bell (22,16)
      g.sculptCurvedSpine(
        [
          { x: 3, y: 15, z: 8, r: 0.8 },
          { x: 7, y: 11, z: 8, r: 1.1 },
          { x: 12, y: 9, z: 8, r: 1.4 },
          { x: 17, y: 11, z: 8, r: 1.6 },
          { x: 20, y: 15, z: 8, r: 1.8 },
        ],
        [p.brassLight, p.birchCream, p.birchShade, p.ironDark, p.bronzePatina],
        CH_MATTE
      );
      // Engraved bronze-patina & copper mounting bands + wide hollowed bell mouth on +X
      g.box(11, 8, 6, 12, 11, 10, p.bronzePatina, CH_GLOSS);
      g.box(20, 12, 5, 22, 19, 11, p.copperBase, CH_GLOSS);
      g.clearBox(21, 14, 7, 22, 17, 9);
      g.box(20, 14, 7, 20, 17, 9, p.ebony, CH_MATTE);
      // Braided coral-red leather carry sling draping down to plinth
      g.sculptCurvedSpine(
        [
          { x: 7, y: 10, z: 9, r: 0.6 },
          { x: 12, y: 5, z: 10, r: 0.6 },
          { x: 17, y: 10, z: 9, r: 0.6 },
        ],
        [p.coralRed],
        CH_MATTE
      );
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
    voxelSizeMeters: 0.015,
    gridDims: [28, 22, 18],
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
      g.sculptCollectorPlinth(2, 3, 25, 14, p.cobaltBlue);
      // Waisted pearwood & birch-top lutestring soundbox (x = 5..20, y = 4..10)
      g.box(5, 4, 6, 10, 10, 11, p.pearwood, CH_MATTE);
      g.box(11, 4, 7, 14, 10, 10, p.walnutMid, CH_MATTE);
      g.box(15, 4, 5, 20, 10, 12, p.pearwood, CH_MATTE);
      g.box(6, 10, 6, 19, 10, 11, p.birchCream, CH_MATTE);
      // Carved pegbox on -X (`x = 2..5`) with golden tuning pegs
      g.box(2, 7, 7, 5, 11, 10, p.walnutDeep, CH_MATTE);
      g.set(3, 12, 8, p.amberGold, CH_GLOSS);
      g.set(4, 12, 9, p.amberGold, CH_GLOSS);
      // Central raised ebony tangent keybox (`x = 8..15, y = 11..13`) with protruding white bone keys
      g.box(8, 11, 7, 15, 13, 10, p.ebony, CH_MATTE);
      for (const kx of [9, 11, 13, 15]) {
        g.set(kx, 12, 11, p.porcelainWhite, CH_GLOSS);
      }
      // Brass rosined-wheel guard hood (`x = 16..18, y = 11..14`) & drone chords
      g.box(16, 11, 6, 18, 14, 11, p.brassBase, CH_GLOSS);
      g.box(5, 11, 6, 16, 11, 6, p.veinsilver, CH_GLOSS);
      // S-curved brass hand-crank on +X (`x = 20..25`) with coral-red grip knob
      g.box(20, 7, 8, 23, 8, 9, p.brassLight, CH_GLOSS);
      g.box(22, 8, 8, 23, 13, 9, p.brassLight, CH_GLOSS);
      g.box(23, 12, 8, 25, 13, 9, p.coralRed, CH_MATTE);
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
    voxelSizeMeters: 0.016,
    gridDims: [22, 32, 16],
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
      g.sculptCollectorPlinth(3, 3, 18, 12, p.velvetCrimson);
      g.box(6, 4, 7, 7, 7, 10, p.walnutDeep, CH_MATTE);
      g.box(14, 4, 7, 15, 7, 10, p.walnutDeep, CH_MATTE);
      // Tear-drop half-pear resonator body (4 clean sculpted tiers y = 4..18) + pale wutong soundboard (z = 10)
      const pipaTiers = [
        [4, 5, 4],
        [6, 11, 6],
        [12, 15, 5],
        [16, 18, 3],
      ];
      for (const [y0, y1, rx] of pipaTiers) {
        g.octagonalSlice(11, 8, y0, y1, rx, 2, 1, p.pearwood, CH_MATTE);
        if (rx >= 3) {
          g.box(11 - (rx - 1), y0, 10, 11 + (rx - 1), y1, 10, p.birchCream, CH_MATTE);
        }
      }
      // Ebony string-holder bridge (y = 7), celadon-jade stepped frets (y = 14..24), 2 chord pairs & bent pegbox
      g.box(9, 7, 11, 13, 7, 11, p.ebony, CH_MATTE);
      g.box(10, 18, 8, 12, 25, 9, p.walnutDeep, CH_MATTE);
      for (const fy of [14, 17, 20, 23]) {
        g.box(10, fy, 10, 12, fy, 10, p.celadonJade, CH_GLOSS);
      }
      g.box(10, 8, 11, 10, 25, 11, p.veinsilver, CH_GLOSS);
      g.box(12, 8, 11, 12, 25, 11, p.amberGlow, CH_GLOSS);
      // Backward-bent ruyi scroll peghead (y = 25..30, z = 9 -> 5) with 4 long fluted golden pegs
      g.sculptCurvedSpine(
        [
          { x: 11, y: 25, z: 9, r: 1.0 },
          { x: 11, y: 28, z: 6, r: 0.9 },
          { x: 11, y: 30, z: 5, r: 0.8 },
        ],
        [p.walnutMid, p.coralRed],
        CH_MATTE
      );
      g.box(9, 26, 7, 13, 26, 8, p.amberGold, CH_GLOSS);
      g.box(9, 28, 5, 13, 28, 6, p.amberGold, CH_GLOSS);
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
    voxelSizeMeters: 0.016,
    gridDims: [28, 28, 16],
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
      g.sculptCollectorPlinth(2, 3, 25, 12, p.velvetCrimson);
      // Carved bronze guardian-beast end pedestals + twin walnut vertical columns (x = 4..5 and x = 22..23)
      g.mirroredBox(3, 4, 6, 6, 6, 9, p.bronzePatina, CH_GLOSS);
      g.mirroredBox(4, 6, 7, 5, 24, 8, p.walnutDeep, CH_MATTE);
      // Lower & upper crimson-lacquered crossbeams (`y = 14..15` and `y = 23..24`) with gilded dragon finials
      g.box(3, 14, 7, 24, 15, 8, p.coralRed, CH_MATTE);
      g.box(2, 23, 7, 25, 24, 8, p.coralRed, CH_MATTE);
      g.mirroredBox(2, 24, 7, 3, 26, 8, p.brassLight, CH_GLOSS);
      // 4 large lower-tier patinated bronze bianzhong bells (`y = 6..13`) + golden hangers
      for (let i = 0; i < 4; i += 1) {
        const bx = 7 + i * 4;
        const bellHex = (i & 1) === 0 ? p.bronzePatina : p.brassBase;
        g.set(bx, 13, 8, p.amberGlow, CH_GLOSS);
        g.box(bx - 1, 7, 7, bx + 1, 12, 9, bellHex, CH_GLOSS);
        g.clear(bx, 7, 8);
      }
      // 4 graduated upper-tier bronze & copper bianzhong bells (`y = 17..22`)
      for (let i = 0; i < 4; i += 1) {
        const bx = 7 + i * 4;
        const bellHex = i === 2 ? p.copperBase : p.bronzePatina;
        g.set(bx, 22, 8, p.amberGlow, CH_GLOSS);
        g.box(bx, 17, 7, bx + 1, 21, 9, bellHex, CH_GLOSS);
      }
      // Pair of rosewood chime mallets resting on front cushion
      g.box(9, 4, 10, 18, 4, 10, p.amberGold, CH_MATTE);
      g.set(18, 4, 11, p.coralRed, CH_MATTE);
    },
  }),
]);
