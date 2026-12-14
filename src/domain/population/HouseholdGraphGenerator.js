/**
 * @file src/domain/population/HouseholdGraphGenerator.js
 * Deterministic "People-First" (先人后事) settlement household, kinship, craft
 * lineage, and inter-household social graph generator.
 *
 * Architectural invariants:
 * - Strictly uses an isolated deterministic population RNG substream derived from
 *   `(worldSeed, generatorVersion, domainId, floorId, settlementId)` so terrain,
 *   wardrobe, or asset-pack changes never alter resident identities or relationships.
 * - Every resident receives a canonical `actor_` ID via `createIdentityId('actor')`,
 *   a natural short folk name (2-6 CJK chars, zero AI-translation bloat), grounded
 *   craft profession, household ledger in integer copper (`cp`), and qualitative
 *   preferences (strictly zero numeric affinity fields).
 * - Generates cohesive `HouseholdUnit` records and cross-household / cross-settlement
 *   `SocialRelationEdge` links (spouses, parents/children, mentor/apprentice including
 *   estranged apprentices abroad, employer/assistant, upstream/downstream suppliers,
 *   canal water-rights neighbors, and salt-flat boatman/drover acquaintances).
 */

import {
  computeDeterministicHash128,
  createIdentityId,
} from '../../core/IdentityIds.js';
import {
  LEXICON_LEGACY_ALIASES,
  resolveTerm,
} from '../../i18n/index.js';

export const POPULATION_GENERATOR_VERSION = 1;

/**
 * Normalizes legacy race identifiers onto clean V20 canonical race keys.
 */
const RACE_ID_NORMALIZATION_MAP = Object.freeze({
  human: 'human',
  elf: 'elf',
  high_elf: 'elf',
  wood_elf: 'elf',
  drow: 'drow',
  dwarf: 'dwarf',
  duergar: 'duergar',
  tiefling: 'tiefling',
  dragonborn: 'dragonborn',
  half_orc: 'half_orc',
  halfling: 'halfling',
  gnome: 'gnome',
  saltcave_gnome: 'saltcave_gnome',
  half_elf: 'half_elf',
  clifferry_folk: 'clifferry_folk',
  lampborn: 'lampborn',
  ridgeborn: 'ridgeborn',
  catfolk: 'catfolk',
  beastkin_ambercat_scout: 'catfolk',
  silverwolf_folk: 'silverwolf_folk',
  beastkin_silverwolf_vanguard: 'silverwolf_folk',
  starleaf_half_elf: 'starleaf_half_elf',
  half_elf_leyline_scholar: 'starleaf_half_elf',
  hearth_dwarf: 'hearth_dwarf',
  hearth_dwarf_gourmet_smith: 'hearth_dwarf',
  star_traveler: 'star_traveler',
  otherworld_star_traveler: 'star_traveler',
  woodland_giant: 'woodland_giant',
});

/**
 * 17 playable / regional cultural race descriptors with grounded naming pools.
 */
export const CULTURAL_LINEAGE_POOLS = Object.freeze({
  human: Object.freeze({
    raceId: 'human',
    cultureId: 'morningstar_hearth',
    labelZh: '人类',
    surnamesZh: Object.freeze(['林', '秦', '周', '顾', '沈', '韩', '苏', '赵', '陈', '许', '陆', '方']),
    givenAdultZh: Object.freeze(['满仓', '大河', '秋麦', '青禾', '石桥', '春生', '守业', '兰芝', '素云', '桂娘']),
    givenYouthZh: Object.freeze(['小麦', '阿禾', '小栓', '杏儿', '阿满', '小舟', '豆子', '青儿']),
    givenElderZh: Object.freeze(['老林', '秦阿婆', '周老栓', '沈伯', '顾阿婆', '陈老汉']),
  }),
  elf: Object.freeze({
    raceId: 'elf',
    cultureId: 'emeraldbough_sylvan',
    labelZh: '精灵',
    surnamesZh: Object.freeze(['白桦', '银叶', '青苔', '晴溪', '露枝', '风铃']),
    givenAdultZh: Object.freeze(['伊芙', '瑟琳', '艾兰', '茗歌', '清羽', '栖梧', '岚音', '林澈']),
    givenYouthZh: Object.freeze(['小桦', '阿露', '幼安', '青芽', '小笛']),
    givenElderZh: Object.freeze(['玛塔', '艾隆', '老栖木', '温婆婆']),
  }),
  dwarf: Object.freeze({
    raceId: 'dwarf',
    cultureId: 'copperanvil_forge',
    labelZh: '矮人',
    surnamesZh: Object.freeze(['石', '铜', '铁', '岩', '炭', '砧']),
    givenAdultZh: Object.freeze(['大锤', '重砧', '赤炉', '钢胡', '厚盾', '火纹', '山石', '麦酒']),
    givenYouthZh: Object.freeze(['小锤', '阿钉', '石豆', '铜铃', '小砧']),
    givenElderZh: Object.freeze(['老巴恩', '石老爹', '铜胡叔', '铁阿婆']),
  }),
  tiefling: Object.freeze({
    raceId: 'tiefling',
    cultureId: 'emberhorn_kiln',
    labelZh: '提夫林',
    surnamesZh: Object.freeze(['余烬', '赤陶', '暖烟', '丹砂']),
    givenAdultZh: Object.freeze(['绯角', '烬歌', '陶安', '曜石', '暖灯', '丹青']),
    givenYouthZh: Object.freeze(['小烬', '阿陶', '红豆', '小焰']),
    givenElderZh: Object.freeze(['陶婆婆', '老灰角', '柴叔']),
  }),
  dragonborn: Object.freeze({
    raceId: 'dragonborn',
    cultureId: 'scalewatch_crest',
    labelZh: '龙裔',
    surnamesZh: Object.freeze(['岩鳞', '金爪', '青脊', '雷鸣']),
    givenAdultZh: Object.freeze(['卡洛', '雷恩', '青鳞', '铁爪', '岚脊', '赫拉']),
    givenYouthZh: Object.freeze(['小鳞', '阿爪', '石牙', '小鸣']),
    givenElderZh: Object.freeze(['老青鳞', '金爪伯', '岩母']),
  }),
  half_orc: Object.freeze({
    raceId: 'half_orc',
    cultureId: 'ironthorn_march',
    labelZh: '半兽人',
    surnamesZh: Object.freeze(['断戟', '铁松', '霜牙', '砾石']),
    givenAdultZh: Object.freeze(['阿鲁', '石肩', '铁木', '格鲁', '山风', '麦芽']),
    givenYouthZh: Object.freeze(['小虎', '阿松', '石仔', '小牙']),
    givenElderZh: Object.freeze(['老铁肩', '松阿婆', '鲁大叔']),
  }),
  halfling: Object.freeze({
    raceId: 'halfling',
    cultureId: 'oatmeadow_hearth',
    labelZh: '半身人',
    surnamesZh: Object.freeze(['燕麦', '蜜果', '暖灶', '柳溪']),
    givenAdultZh: Object.freeze(['皮普', '梅子', '甜麦', '安迪', '果酱', '圆饼']),
    givenYouthZh: Object.freeze(['小果', '豆丁', '蜜儿', '小饼']),
    givenElderZh: Object.freeze(['麦阿婆', '老果叔', '柳奶奶']),
  }),
  gnome: Object.freeze({
    raceId: 'gnome',
    cultureId: 'springwheel_craft',
    labelZh: '侏儒',
    surnamesZh: Object.freeze(['簧轮', '铜摆', '微晶', '巧梭']),
    givenAdultZh: Object.freeze(['芬克', '滴答', '米拉', '小齿轮', '透镜', '银针']),
    givenYouthZh: Object.freeze(['小簧', '阿摆', '米粒', '小针']),
    givenElderZh: Object.freeze(['老钟匠', '米婆婆', '铜镜叔']),
  }),
  half_elf: Object.freeze({
    raceId: 'half_elf',
    cultureId: 'reedbridge_river',
    labelZh: '半精灵',
    surnamesZh: Object.freeze(['苇桥', '罗', '白鸥', '江']),
    givenAdultZh: Object.freeze(['罗恩', '安娜', '江帆', '清苇', '渡歌', '温莎']),
    givenYouthZh: Object.freeze(['小帆', '阿苇', '小鸥', '安安']),
    givenElderZh: Object.freeze(['老船叔', '苇阿婆', '罗伯']),
  }),
  clifferry_folk: Object.freeze({
    raceId: 'clifferry_folk',
    cultureId: 'clifferry_coast',
    labelZh: '崖渡人',
    surnamesZh: Object.freeze(['悬渡', '雾崖', '海风', '石锚']),
    givenAdultZh: Object.freeze(['凌风', '雾帆', '崖松', '海燕', '石索', '潮音']),
    givenYouthZh: Object.freeze(['小潮', '阿崖', '海星', '小索']),
    givenElderZh: Object.freeze(['雾老爹', '海阿婆', '老掌缆']),
  }),
  lampborn: Object.freeze({
    raceId: 'lampborn',
    cultureId: 'saltlamp_vales',
    labelZh: '灯裔',
    surnamesZh: Object.freeze(['盐灯', '暖泉', '澄光', '白盐']),
    givenAdultZh: Object.freeze(['明澈', '温灯', '泉音', '白晶', '安澜', '晴光']),
    givenYouthZh: Object.freeze(['小灯', '阿泉', '晶儿', '小暖']),
    givenElderZh: Object.freeze(['灯婆婆', '老守泉', '温老伯']),
  }),
  ridgeborn: Object.freeze({
    raceId: 'ridgeborn',
    cultureId: 'highridge_stone',
    labelZh: '山岭巨裔',
    surnamesZh: Object.freeze(['高岭', '雪岩', '云石', '巨杉']),
    givenAdultZh: Object.freeze(['岩肩', '大杉', '雪松', '托尔', '石梁', '霜岭']),
    givenYouthZh: Object.freeze(['小杉', '阿岭', '石块', '小雪']),
    givenElderZh: Object.freeze(['老山梁', '杉阿婆', '雪岩伯']),
  }),
  silverwolf_folk: Object.freeze({
    raceId: 'silverwolf_folk',
    cultureId: 'frostpines_pack',
    labelZh: '霜原狼族',
    surnamesZh: Object.freeze(['霜松', '银耳', '北风', '雪踪']),
    givenAdultZh: Object.freeze(['苍耳', '疾风', '银毫', '林猎', '雪爪', '霜歌']),
    givenYouthZh: Object.freeze(['小绒', '阿风', '银仔', '小踪']),
    givenElderZh: Object.freeze(['老银耳', '松婆婆', '北风叔']),
  }),
  catfolk: Object.freeze({
    raceId: 'catfolk',
    cultureId: 'ambermoss_eaves',
    labelZh: '猫族',
    surnamesZh: Object.freeze(['珀苔', '轻爪', '暖檐', '铃草']),
    givenAdultZh: Object.freeze(['贝妲', '琥珀', '轻步', '绒耳', '狸花', '茶团']),
    givenYouthZh: Object.freeze(['小团', '阿珀', '铃铛', '小爪']),
    givenElderZh: Object.freeze(['老暖檐', '花阿婆', '茶胡叔']),
  }),
  starleaf_half_elf: Object.freeze({
    raceId: 'starleaf_half_elf',
    cultureId: 'starleaf_leyline',
    labelZh: '星叶半精灵',
    surnamesZh: Object.freeze(['星叶', '露台', '夜澄', '灵脉']),
    givenAdultZh: Object.freeze(['露妲', '星澄', '叶澜', '观星', '秋露', '清辉']),
    givenYouthZh: Object.freeze(['小星', '阿叶', '露珠', '小辉']),
    givenElderZh: Object.freeze(['星婆婆', '老观脉', '叶老伯']),
  }),
  hearth_dwarf: Object.freeze({
    raceId: 'hearth_dwarf',
    cultureId: 'rockhearth_skillet',
    labelZh: '岩炉矮人',
    surnamesZh: Object.freeze(['岩炉', '铁锅', '麦香', '火塘']),
    givenAdultZh: Object.freeze(['芙兰', '满锅', '焦香', '炖肉', '红炭', '厚釜']),
    givenYouthZh: Object.freeze(['小勺', '阿锅', '汤圆', '小炭']),
    givenElderZh: Object.freeze(['锅老爹', '汤阿婆', '老火塘']),
  }),
  star_traveler: Object.freeze({
    raceId: 'star_traveler',
    cultureId: 'stargate_waystation',
    labelZh: '星门旅人',
    surnamesZh: Object.freeze(['远帆', '星门', '季风', '云渡']),
    givenAdultZh: Object.freeze(['奥托', '佩恩', '奥伦', '凯索', '远行', '海图']),
    givenYouthZh: Object.freeze(['小渡', '阿星', '小图', '阿远']),
    givenElderZh: Object.freeze(['老海图', '驿站伯', '云阿婆']),
  }),
});

export function normalizeCanonicalRaceId(rawRaceId) {
  const clean = String(rawRaceId || 'human').trim().toLowerCase();
  if (RACE_ID_NORMALIZATION_MAP[clean]) {
    return RACE_ID_NORMALIZATION_MAP[clean];
  }
  const aliasKey = LEXICON_LEGACY_ALIASES[clean];
  if (aliasKey && aliasKey.startsWith('race.')) {
    const stripped = aliasKey.slice('race.'.length);
    if (CULTURAL_LINEAGE_POOLS[stripped]) return stripped;
  }
  return CULTURAL_LINEAGE_POOLS[clean] ? clean : 'human';
}

/**
 * Grounded artisanal & livelihood professions catalog.
 * Every `labelZh` is 2-5 Chinese characters (< 14 chars guaranteed).
 */
export const CRAFT_PROFESSIONS_CATALOG = Object.freeze({
  miller: Object.freeze({
    professionId: 'miller',
    labelZh: '磨坊主',
    guildTag: 'grain_millers',
    workplaceSlotKind: 'watermill',
    producedGoods: Object.freeze(['wheat_flour', 'bran_feed']),
    consumedGoods: Object.freeze(['raw_grain', 'canal_water']),
    baseDailyIncomeCp: 165,
    baseDailyExpenseCp: 110,
  }),
  stone_oven_baker: Object.freeze({
    professionId: 'stone_oven_baker',
    labelZh: '石窑面包师',
    guildTag: 'hearth_bakers',
    workplaceSlotKind: 'bakery_kiln',
    producedGoods: Object.freeze(['crusty_bread', 'travel_hardtack']),
    consumedGoods: Object.freeze(['wheat_flour', 'firewood', 'coarse_salt']),
    baseDailyIncomeCp: 155,
    baseDailyExpenseCp: 105,
  }),
  vegetable_grower: Object.freeze({
    professionId: 'vegetable_grower',
    labelZh: '菜农',
    guildTag: 'market_growers',
    workplaceSlotKind: 'canal_garden',
    producedGoods: Object.freeze(['fresh_greens', 'root_vegetables']),
    consumedGoods: Object.freeze(['canal_water', 'compost']),
    baseDailyIncomeCp: 118,
    baseDailyExpenseCp: 76,
  }),
  orchard_grower: Object.freeze({
    professionId: 'orchard_grower',
    labelZh: '果农',
    guildTag: 'market_growers',
    workplaceSlotKind: 'orchard_slope',
    producedGoods: Object.freeze(['orchard_fruit', 'berry_crate']),
    consumedGoods: Object.freeze(['canal_water', 'pruning_shears']),
    baseDailyIncomeCp: 128,
    baseDailyExpenseCp: 82,
  }),
  plant_dyer: Object.freeze({
    professionId: 'plant_dyer',
    labelZh: '草木染匠',
    guildTag: 'cloth_and_dye',
    workplaceSlotKind: 'dye_vat_yard',
    producedGoods: Object.freeze(['plant_dye_paste', 'dyed_linen_bolt']),
    consumedGoods: Object.freeze(['wild_dye_herbs', 'raw_cloth', 'canal_water']),
    baseDailyIncomeCp: 172,
    baseDailyExpenseCp: 118,
  }),
  retired_tailor: Object.freeze({
    professionId: 'retired_tailor',
    labelZh: '老裁缝',
    guildTag: 'cloth_and_dye',
    workplaceSlotKind: 'tailor_backroom',
    producedGoods: Object.freeze(['ceremonial_garment', 'layered_cloak']),
    consumedGoods: Object.freeze(['dyed_linen_bolt', 'brass_clasps']),
    baseDailyIncomeCp: 135,
    baseDailyExpenseCp: 98,
  }),
  apprentice_tailor: Object.freeze({
    professionId: 'apprentice_tailor',
    labelZh: '青年裁缝',
    guildTag: 'cloth_and_dye',
    workplaceSlotKind: 'tailor_workshop',
    producedGoods: Object.freeze(['mended_garment', 'travel_cloak']),
    consumedGoods: Object.freeze(['raw_cloth', 'plant_dye_paste']),
    baseDailyIncomeCp: 125,
    baseDailyExpenseCp: 88,
  }),
  salt_worker: Object.freeze({
    professionId: 'salt_worker',
    labelZh: '盐工',
    guildTag: 'salt_and_ferry',
    workplaceSlotKind: 'salt_pan_flats',
    producedGoods: Object.freeze(['coarse_salt', 'cured_brine']),
    consumedGoods: Object.freeze(['firewood', 'reed_baskets']),
    baseDailyIncomeCp: 142,
    baseDailyExpenseCp: 94,
  }),
  ferry_boatman: Object.freeze({
    professionId: 'ferry_boatman',
    labelZh: '老船夫',
    guildTag: 'salt_and_ferry',
    workplaceSlotKind: 'ferry_pier',
    producedGoods: Object.freeze(['ferry_crossing', 'river_fish']),
    consumedGoods: Object.freeze(['hemp_rope', 'pine_tar']),
    baseDailyIncomeCp: 138,
    baseDailyExpenseCp: 90,
  }),
  caravan_drover: Object.freeze({
    professionId: 'caravan_drover',
    labelZh: '商队驼夫',
    guildTag: 'free_caravans',
    workplaceSlotKind: 'caravan_yard',
    producedGoods: Object.freeze(['raw_cloth', 'raw_grain', 'foreign_spices']),
    consumedGoods: Object.freeze(['bran_feed', 'pack_salve', 'travel_hardtack']),
    baseDailyIncomeCp: 185,
    baseDailyExpenseCp: 132,
  }),
  blacksmith: Object.freeze({
    professionId: 'blacksmith',
    labelZh: '铁匠',
    guildTag: 'anvil_smiths',
    workplaceSlotKind: 'smithy_anvil',
    producedGoods: Object.freeze(['forged_tools', 'brass_clasps', 'pruning_shears']),
    consumedGoods: Object.freeze(['iron_ingot', 'charcoal']),
    baseDailyIncomeCp: 192,
    baseDailyExpenseCp: 134,
  }),
  beast_healer: Object.freeze({
    professionId: 'beast_healer',
    labelZh: '兽医',
    guildTag: 'herbal_apothecaries',
    workplaceSlotKind: 'beast_pen',
    producedGoods: Object.freeze(['pack_salve', 'calm_draught']),
    consumedGoods: Object.freeze(['dried_herbs', 'coarse_salt']),
    baseDailyIncomeCp: 162,
    baseDailyExpenseCp: 108,
  }),
  herbalist: Object.freeze({
    professionId: 'herbalist',
    labelZh: '草药师',
    guildTag: 'herbal_apothecaries',
    workplaceSlotKind: 'herb_drying_shed',
    producedGoods: Object.freeze(['dried_herbs', 'wild_dye_herbs']),
    consumedGoods: Object.freeze(['glass_vials', 'canal_water']),
    baseDailyIncomeCp: 152,
    baseDailyExpenseCp: 96,
  }),
  tavern_keeper: Object.freeze({
    professionId: 'tavern_keeper',
    labelZh: '酒馆掌柜',
    guildTag: 'inn_and_hearth',
    workplaceSlotKind: 'tavern_hearth',
    producedGoods: Object.freeze(['hot_stew_meal', 'hearth_lodging']),
    consumedGoods: Object.freeze(['crusty_bread', 'fresh_greens', 'malt_ale', 'cured_venison']),
    baseDailyIncomeCp: 210,
    baseDailyExpenseCp: 148,
  }),
  brewer: Object.freeze({
    professionId: 'brewer',
    labelZh: '酿酒师',
    guildTag: 'inn_and_hearth',
    workplaceSlotKind: 'cellar_brewery',
    producedGoods: Object.freeze(['malt_ale', 'fruit_cider']),
    consumedGoods: Object.freeze(['raw_grain', 'orchard_fruit', 'canal_water']),
    baseDailyIncomeCp: 178,
    baseDailyExpenseCp: 122,
  }),
  forest_hunter: Object.freeze({
    professionId: 'forest_hunter',
    labelZh: '巡林猎手',
    guildTag: 'warden_lodges',
    workplaceSlotKind: 'timber_watchpost',
    producedGoods: Object.freeze(['cured_venison', 'pelts']),
    consumedGoods: Object.freeze(['forged_tools', 'coarse_salt']),
    baseDailyIncomeCp: 156,
    baseDailyExpenseCp: 102,
  }),
  stonemason: Object.freeze({
    professionId: 'stonemason',
    labelZh: '石匠',
    guildTag: 'quarry_masons',
    workplaceSlotKind: 'stone_yard',
    producedGoods: Object.freeze(['dressed_stone', 'sluice_blocks']),
    consumedGoods: Object.freeze(['forged_tools', 'crusty_bread']),
    baseDailyIncomeCp: 168,
    baseDailyExpenseCp: 112,
  }),
  clock_tinker: Object.freeze({
    professionId: 'clock_tinker',
    labelZh: '钟表匠',
    guildTag: 'precision_artificers',
    workplaceSlotKind: 'tinker_bench',
    producedGoods: Object.freeze(['brass_gears', 'sluice_gauge']),
    consumedGoods: Object.freeze(['brass_clasps', 'glass_vials']),
    baseDailyIncomeCp: 184,
    baseDailyExpenseCp: 124,
  }),
});

export const CRAFT_PROFESSION_IDS = Object.freeze(Object.keys(CRAFT_PROFESSIONS_CATALOG));

const CULINARY_TASTE_TAGS = Object.freeze([
  'crusty_wheat_bread',
  'herb_mutton_stew',
  'roast_river_trout',
  'honey_glazed_fruit',
  'salted_mushroom_pie',
  'smoked_venison_platter',
  'braised_root_greens',
  'hearth_skillet_roast',
]);

const DRINK_PREFERENCE_TAGS = Object.freeze([
  'amber_malt_ale',
  'crisp_orchard_cider',
  'warm_birch_tea',
  'spiced_ginger_brew',
  'clear_spring_water',
  'dark_rye_stout',
]);

const MUSIC_STYLE_TAGS = Object.freeze([
  'millwheel_folksong',
  'harbor_work_shanty',
  'birch_flute_pastorale',
  'anvil_rhythm_ballad',
  'fireside_lute_waltz',
  'frontier_horn_march',
]);

const CRAFT_ETHOS_TAGS = Object.freeze([
  'honest_measure',
  'fine_stitchwork',
  'seasoned_fire',
  'steady_water_flow',
  'clean_blade_edge',
  'patient_fermentation',
]);

const TEMPERAMENT_TAGS = Object.freeze([
  'contract_minded',
  'warm_outspoken',
  'quiet_observant',
  'frugal_careful',
  'hospitable_chatty',
  'stubborn_proud',
]);

const TABLE_SEAT_PREFS = Object.freeze([
  'hearth_corner',
  'window_bench',
  'bar_counter',
  'courtyard_table',
]);

/**
 * Canonical settlement roster templates covering the 4 Royal Capitals,
 * Greysail Grand Freeport, and all 17 Cultural Race Homelands.
 * Every `nameZh` is 3-6 chars (< 14 chars strict hygiene).
 */
export const CANONICAL_SETTLEMENT_POPULATION_SPECS = Object.freeze([
  // 1. Four Royal Capitals + Grand Neutral Freeport ("四城一港")
  Object.freeze({
    settlementId: 'capital_morningstar_dawncrest',
    regionId: 'region_morningstar_capital',
    polityId: 'kingdom_morningstar',
    nameZh: '晨辉城',
    tier: 'capital',
    primaryRaceId: 'human',
    secondaryRaceIds: Object.freeze(['halfling', 'half_elf', 'lampborn']),
    biomeTags: Object.freeze(['river_plains', 'grain_belt']),
    industryFocus: Object.freeze([
      'miller',
      'stone_oven_baker',
      'vegetable_grower',
      'tavern_keeper',
      'retired_tailor',
      'plant_dyer',
      'blacksmith',
      'caravan_drover',
      'brewer',
      'herbalist',
    ]),
    targetHouseholds: 8,
  }),
  Object.freeze({
    settlementId: 'capital_emeraldbough_whitebirch',
    regionId: 'region_emeraldbough_capital',
    polityId: 'concord_emerald_bough',
    nameZh: '白桦城',
    tier: 'capital',
    primaryRaceId: 'elf',
    secondaryRaceIds: Object.freeze(['half_elf', 'starleaf_half_elf', 'catfolk']),
    biomeTags: Object.freeze(['birch_forest', 'mirror_lake']),
    industryFocus: Object.freeze([
      'plant_dyer',
      'retired_tailor',
      'herbalist',
      'forest_hunter',
      'orchard_grower',
      'tavern_keeper',
      'brewer',
      'apprentice_tailor',
    ]),
    targetHouseholds: 8,
  }),
  Object.freeze({
    settlementId: 'capital_copperanvil_ironvein',
    regionId: 'region_copperanvil_capital',
    polityId: 'commonwealth_copperanvil',
    nameZh: '铁脉城',
    tier: 'capital',
    primaryRaceId: 'dwarf',
    secondaryRaceIds: Object.freeze(['hearth_dwarf', 'gnome', 'ridgeborn']),
    biomeTags: Object.freeze(['highland_vein', 'forge_valley']),
    industryFocus: Object.freeze([
      'blacksmith',
      'stonemason',
      'clock_tinker',
      'brewer',
      'tavern_keeper',
      'stone_oven_baker',
      'caravan_drover',
      'beast_healer',
    ]),
    targetHouseholds: 8,
  }),
  Object.freeze({
    settlementId: 'capital_ironthorn_frostgate',
    regionId: 'region_ironthorn_capital',
    polityId: 'marches_ironthorn',
    nameZh: '霜关城',
    tier: 'capital',
    primaryRaceId: 'half_orc',
    secondaryRaceIds: Object.freeze(['dragonborn', 'silverwolf_folk', 'ridgeborn']),
    biomeTags: Object.freeze(['frost_pass', 'pine_march']),
    industryFocus: Object.freeze([
      'forest_hunter',
      'beast_healer',
      'blacksmith',
      'caravan_drover',
      'tavern_keeper',
      'stone_oven_baker',
      'salt_worker',
      'stonemason',
    ]),
    targetHouseholds: 8,
  }),
  Object.freeze({
    settlementId: 'hub_grand_freeport',
    regionId: 'region_southbay_freeport',
    polityId: 'neutral_free_caravan_harbor_league',
    nameZh: '灰帆自由港',
    tier: 'freeport',
    primaryRaceId: 'star_traveler',
    secondaryRaceIds: Object.freeze(['human', 'half_elf', 'clifferry_folk', 'catfolk', 'gnome']),
    biomeTags: Object.freeze(['coastal_harbor', 'salt_estuary']),
    industryFocus: Object.freeze([
      'ferry_boatman',
      'caravan_drover',
      'tavern_keeper',
      'apprentice_tailor',
      'salt_worker',
      'plant_dyer',
      'brewer',
      'clock_tinker',
      'stone_oven_baker',
    ]),
    targetHouseholds: 9,
  }),

  // 2. 17 Cultural Race Villages & Towns
  Object.freeze({
    settlementId: 'village_morningstar_millbrook',
    regionId: 'region_morningstar_heartland',
    polityId: 'kingdom_morningstar',
    nameZh: '河湾麦庄',
    tier: 'village',
    primaryRaceId: 'human',
    secondaryRaceIds: Object.freeze(['halfling']),
    biomeTags: Object.freeze(['mill_stream', 'farmland']),
    industryFocus: Object.freeze(['miller', 'vegetable_grower', 'stone_oven_baker', 'tavern_keeper', 'blacksmith']),
    targetHouseholds: 5,
  }),
  Object.freeze({
    settlementId: 'town_emeraldbough_silverleaf',
    regionId: 'region_emerald_bough_woods',
    polityId: 'concord_emerald_bough',
    nameZh: '银叶林镇',
    tier: 'town',
    primaryRaceId: 'elf',
    secondaryRaceIds: Object.freeze(['half_elf']),
    biomeTags: Object.freeze(['birch_forest', 'herb_glade']),
    industryFocus: Object.freeze(['retired_tailor', 'plant_dyer', 'herbalist', 'forest_hunter', 'tavern_keeper']),
    targetHouseholds: 5,
  }),
  Object.freeze({
    settlementId: 'town_copperanvil_slaghearth',
    regionId: 'region_copperanvil_highlands',
    polityId: 'commonwealth_copperanvil',
    nameZh: '赤砧矿镇',
    tier: 'town',
    primaryRaceId: 'dwarf',
    secondaryRaceIds: Object.freeze(['hearth_dwarf']),
    biomeTags: Object.freeze(['ore_ridge', 'mountain_stream']),
    industryFocus: Object.freeze(['blacksmith', 'stonemason', 'brewer', 'stone_oven_baker', 'tavern_keeper']),
    targetHouseholds: 5,
  }),
  Object.freeze({
    settlementId: 'village_emberhorn_kiln',
    regionId: 'region_ember_principalities',
    polityId: 'kingdom_morningstar',
    nameZh: '余烬陶村',
    tier: 'village',
    primaryRaceId: 'tiefling',
    secondaryRaceIds: Object.freeze(['human']),
    biomeTags: Object.freeze(['warm_springs', 'clay_bank']),
    industryFocus: Object.freeze(['plant_dyer', 'stone_oven_baker', 'herbalist', 'tavern_keeper']),
    targetHouseholds: 4,
  }),
  Object.freeze({
    settlementId: 'town_scalewatch_ridge',
    regionId: 'region_ironthorn_frontier',
    polityId: 'marches_ironthorn',
    nameZh: '鳞望山寨',
    tier: 'town',
    primaryRaceId: 'dragonborn',
    secondaryRaceIds: Object.freeze(['ridgeborn']),
    biomeTags: Object.freeze(['crag_pass', 'salt_basin']),
    industryFocus: Object.freeze(['blacksmith', 'caravan_drover', 'beast_healer', 'forest_hunter', 'tavern_keeper']),
    targetHouseholds: 5,
  }),
  Object.freeze({
    settlementId: 'village_ironthorn_tuskcamp',
    regionId: 'region_ironthorn_frontier',
    polityId: 'marches_ironthorn',
    nameZh: '断戟边屯',
    tier: 'village',
    primaryRaceId: 'half_orc',
    secondaryRaceIds: Object.freeze(['silverwolf_folk']),
    biomeTags: Object.freeze(['pine_steppe', 'salt_lake']),
    industryFocus: Object.freeze(['forest_hunter', 'caravan_drover', 'ferry_boatman', 'beast_healer', 'tavern_keeper']),
    targetHouseholds: 5,
  }),
  Object.freeze({
    settlementId: 'village_oatmeadow_oven',
    regionId: 'region_morningstar_heartland',
    polityId: 'kingdom_morningstar',
    nameZh: '燕麦暖村',
    tier: 'village',
    primaryRaceId: 'halfling',
    secondaryRaceIds: Object.freeze(['human']),
    biomeTags: Object.freeze(['meadow_stream', 'orchard']),
    industryFocus: Object.freeze(['miller', 'stone_oven_baker', 'orchard_grower', 'vegetable_grower', 'brewer']),
    targetHouseholds: 5,
  }),
  Object.freeze({
    settlementId: 'town_springwheel_clock',
    regionId: 'region_copperanvil_highlands',
    polityId: 'commonwealth_copperanvil',
    nameZh: '簧轮巧镇',
    tier: 'town',
    primaryRaceId: 'gnome',
    secondaryRaceIds: Object.freeze(['dwarf']),
    biomeTags: Object.freeze(['terraced_hills', 'clear_brook']),
    industryFocus: Object.freeze(['clock_tinker', 'blacksmith', 'herbalist', 'brewer', 'tavern_keeper']),
    targetHouseholds: 5,
  }),
  Object.freeze({
    settlementId: 'town_reedbridge_ferry',
    regionId: 'region_seven_river_vales',
    polityId: 'kingdom_morningstar',
    nameZh: '苇桥渡镇',
    tier: 'town',
    primaryRaceId: 'half_elf',
    secondaryRaceIds: Object.freeze(['human', 'elf']),
    biomeTags: Object.freeze(['river_crossing', 'reed_marsh']),
    industryFocus: Object.freeze(['ferry_boatman', 'caravan_drover', 'tavern_keeper', 'apprentice_tailor', 'miller']),
    targetHouseholds: 5,
  }),
  Object.freeze({
    settlementId: 'town_clifferry_mist',
    regionId: 'region_clifferry_coast',
    polityId: 'neutral_free_caravan_harbor_league',
    nameZh: '雾渡崖镇',
    tier: 'town',
    primaryRaceId: 'clifferry_folk',
    secondaryRaceIds: Object.freeze(['star_traveler']),
    biomeTags: Object.freeze(['sea_cliff', 'salt_cove']),
    industryFocus: Object.freeze(['ferry_boatman', 'salt_worker', 'caravan_drover', 'forest_hunter', 'tavern_keeper']),
    targetHouseholds: 5,
  }),
  Object.freeze({
    settlementId: 'village_saltlamp_lantern',
    regionId: 'region_saltlamp_vales',
    polityId: 'neutral_free_caravan_harbor_league',
    nameZh: '暖泉盐村',
    tier: 'village',
    primaryRaceId: 'lampborn',
    secondaryRaceIds: Object.freeze(['human']),
    biomeTags: Object.freeze(['salt_lake', 'thermal_vale']),
    industryFocus: Object.freeze(['salt_worker', 'ferry_boatman', 'caravan_drover', 'herbalist', 'tavern_keeper']),
    targetHouseholds: 5,
  }),
  Object.freeze({
    settlementId: 'village_highridge_quarry',
    regionId: 'region_copperanvil_highlands',
    polityId: 'commonwealth_copperanvil',
    nameZh: '高岭石寨',
    tier: 'village',
    primaryRaceId: 'ridgeborn',
    secondaryRaceIds: Object.freeze(['dwarf']),
    biomeTags: Object.freeze(['alpine_quarry', 'snow_ridge']),
    industryFocus: Object.freeze(['stonemason', 'blacksmith', 'beast_healer', 'forest_hunter']),
    targetHouseholds: 4,
  }),
  Object.freeze({
    settlementId: 'village_frostpines_pack',
    regionId: 'region_ironthorn_frontier',
    polityId: 'marches_ironthorn',
    nameZh: '霜松猎屯',
    tier: 'village',
    primaryRaceId: 'silverwolf_folk',
    secondaryRaceIds: Object.freeze(['half_orc']),
    biomeTags: Object.freeze(['frost_forest', 'game_trail']),
    industryFocus: Object.freeze(['forest_hunter', 'beast_healer', 'salt_worker', 'tavern_keeper']),
    targetHouseholds: 4,
  }),
  Object.freeze({
    settlementId: 'village_ambermoss_eaves',
    regionId: 'region_emerald_bough_woods',
    polityId: 'concord_emerald_bough',
    nameZh: '珀苔檐集',
    tier: 'village',
    primaryRaceId: 'catfolk',
    secondaryRaceIds: Object.freeze(['elf']),
    biomeTags: Object.freeze(['moss_glade', 'tea_slope']),
    industryFocus: Object.freeze(['plant_dyer', 'retired_tailor', 'herbalist', 'orchard_grower', 'tavern_keeper']),
    targetHouseholds: 5,
  }),
  Object.freeze({
    settlementId: 'village_starleaf_observatory',
    regionId: 'region_emerald_bough_woods',
    polityId: 'concord_emerald_bough',
    nameZh: '星叶观庄',
    tier: 'village',
    primaryRaceId: 'starleaf_half_elf',
    secondaryRaceIds: Object.freeze(['elf']),
    biomeTags: Object.freeze(['high_glade', 'clear_stream']),
    industryFocus: Object.freeze(['herbalist', 'clock_tinker', 'orchard_grower', 'plant_dyer']),
    targetHouseholds: 4,
  }),
  Object.freeze({
    settlementId: 'village_rockhearth_skillet',
    regionId: 'region_copperanvil_highlands',
    polityId: 'commonwealth_copperanvil',
    nameZh: '岩炉锅庄',
    tier: 'village',
    primaryRaceId: 'hearth_dwarf',
    secondaryRaceIds: Object.freeze(['dwarf']),
    biomeTags: Object.freeze(['geothermal_vent', 'grain_terrace']),
    industryFocus: Object.freeze(['stone_oven_baker', 'blacksmith', 'brewer', 'tavern_keeper', 'vegetable_grower']),
    targetHouseholds: 5,
  }),
  Object.freeze({
    settlementId: 'town_stargate_waystation',
    regionId: 'region_southbay_ports',
    polityId: 'neutral_free_caravan_harbor_league',
    nameZh: '星门驿镇',
    tier: 'town',
    primaryRaceId: 'star_traveler',
    secondaryRaceIds: Object.freeze(['human', 'clifferry_folk']),
    biomeTags: Object.freeze(['coastal_road', 'salt_marsh']),
    industryFocus: Object.freeze(['caravan_drover', 'tavern_keeper', 'apprentice_tailor', 'ferry_boatman', 'beast_healer']),
    targetHouseholds: 5,
  }),
]);

const SETTLEMENT_SPEC_BY_ID = new Map(
  CANONICAL_SETTLEMENT_POPULATION_SPECS.map((s) => [s.settlementId, s])
);

const LEGACY_SETTLEMENT_ALIASES = Object.freeze({
  enclave_caravan_greysail_cove_port: 'hub_grand_freeport',
  greysail_cove_port: 'hub_grand_freeport',
});

/**
 * Creates a pure, isolated, deterministic PRNG from a string seed key.
 * Uses 128-bit avalanche hash into a 4x32-bit `sfc32` state with `.fork(subKey)`.
 *
 * @param {string} seedMaterial
 */
export function createPopulationSubstreamRng(seedMaterial) {
  const hex = computeDeterministicHash128(`cinder:population_rng:v1:${String(seedMaterial)}`);
  let a = Number.parseInt(hex.slice(0, 8), 16) >>> 0;
  let b = Number.parseInt(hex.slice(8, 16), 16) >>> 0;
  let c = Number.parseInt(hex.slice(16, 24), 16) >>> 0;
  let d = (Number.parseInt(hex.slice(24, 32), 16) | 1) >>> 0;

  function nextUint32() {
    a >>>= 0;
    b >>>= 0;
    c >>>= 0;
    d >>>= 0;
    const t = (a + b) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    d = (d + 1) | 0;
    const res = (t + d) | 0;
    c = (c + res) | 0;
    return res >>> 0;
  }

  function nextFloat() {
    return nextUint32() / 4294967296;
  }

  function nextInt(minInclusive, maxInclusive) {
    const lo = Math.ceil(Number(minInclusive));
    const hi = Math.floor(Number(maxInclusive));
    if (hi <= lo) return lo;
    return lo + (nextUint32() % (hi - lo + 1));
  }

  function pick(list) {
    if (!Array.isArray(list) || list.length === 0) {
      throw new Error('Cannot pick from an empty array');
    }
    return list[nextUint32() % list.length];
  }

  function pickDistinct(list, count) {
    const pool = [...list];
    const picked = [];
    const limit = Math.min(pool.length, Math.max(0, count));
    for (let i = 0; i < limit; i += 1) {
      const idx = nextUint32() % pool.length;
      picked.push(pool[idx]);
      pool.splice(idx, 1);
    }
    return picked;
  }

  function fork(subKey) {
    return createPopulationSubstreamRng(`${seedMaterial}::${String(subKey)}`);
  }

  return Object.freeze({
    seedMaterial: String(seedMaterial),
    nextUint32,
    nextFloat,
    nextInt,
    pick,
    pickDistinct,
    fork,
  });
}

/**
 * Derives the canonical isolated population seed for a settlement, strictly
 * decoupled from terrain, ecology, and wardrobe random streams.
 */
export function deriveSettlementPopulationSeed({
  worldSeed,
  generatorVersion = POPULATION_GENERATOR_VERSION,
  domainId = 0,
  floorId = 0,
  settlementId,
}) {
  const cleanWorldSeed = String(worldSeed || 'CINDER-DEFAULT-SEED').trim();
  const cleanSettlement = String(
    LEGACY_SETTLEMENT_ALIASES[settlementId] || settlementId || 'village_morningstar_millbrook'
  ).trim();
  return computeDeterministicHash128(
    `cinder:pop_stream:v1|seed=${cleanWorldSeed}|gen=${Number(generatorVersion)}|dom=${Number(domainId)}|fl=${Number(floorId)}|set=${cleanSettlement}`
  );
}

/**
 * Resolves a full normalized settlement population specification, supporting both
 * the 22 canonical settlements (4 capitals + Freeport + 17 racial settlements) and
 * arbitrary procedural outer-world settlements.
 */
export function resolveSettlementPopulationSpec(inputSpec, worldSeed = 'CINDER-DEFAULT-SEED') {
  const rawId = typeof inputSpec === 'string' ? inputSpec : inputSpec?.settlementId;
  const canonicalId = String(LEGACY_SETTLEMENT_ALIASES[rawId] || rawId || 'village_morningstar_millbrook').trim();
  const preset = SETTLEMENT_SPEC_BY_ID.get(canonicalId);

  if (preset && (typeof inputSpec === 'string' || !inputSpec?.overridePreset)) {
    return preset;
  }

  const rng = createPopulationSubstreamRng(`proc_spec:${worldSeed}:${canonicalId}`);
  const tier = inputSpec?.tier || 'village';
  const primaryRaceId = normalizeCanonicalRaceId(inputSpec?.primaryRaceId || 'human');
  const polityId = String(inputSpec?.polityId || 'kingdom_morningstar');
  const regionId = String(inputSpec?.regionId || `region_${canonicalId}`);
  const rawNameZh = String(inputSpec?.nameZh || resolveTerm(`city.${canonicalId}`, { fallback: '边溪村' })).slice(0, 10);

  const defaultCount =
    tier === 'freeport' ? 9 : tier === 'capital' ? 8 : tier === 'town' ? 6 : 4;
  const targetHouseholds = Math.max(3, Math.min(12, Number(inputSpec?.targetHouseholds || defaultCount)));

  const baseProfessions = ['tavern_keeper', 'stone_oven_baker', 'miller', 'vegetable_grower'];
  const extraPool = CRAFT_PROFESSION_IDS.filter((p) => !baseProfessions.includes(p));
  const industryFocus = Array.isArray(inputSpec?.industryFocus) && inputSpec.industryFocus.length >= 3
    ? inputSpec.industryFocus.filter((p) => Boolean(CRAFT_PROFESSIONS_CATALOG[p]))
    : [...baseProfessions, ...rng.pickDistinct(extraPool, 4)];

  return Object.freeze({
    settlementId: canonicalId,
    regionId,
    polityId,
    nameZh: rawNameZh,
    tier,
    primaryRaceId,
    secondaryRaceIds: Object.freeze(
      (inputSpec?.secondaryRaceIds || ['human']).map((r) => normalizeCanonicalRaceId(r))
    ),
    biomeTags: Object.freeze([...(inputSpec?.biomeTags || ['river_plains'])]),
    industryFocus: Object.freeze(industryFocus),
    targetHouseholds,
  });
}

function buildGroundedFolkName(pool, ageBracket, rng, usedNames) {
  for (let attempt = 0; attempt < 24; attempt += 1) {
    let candidate = '';
    if (ageBracket === 'elder' && attempt < 10) {
      candidate = rng.pick(pool.givenElderZh);
    } else if (ageBracket === 'youth') {
      const surname = rng.nextFloat() < 0.55 ? rng.pick(pool.surnamesZh) : '';
      const given = rng.pick(pool.givenYouthZh);
      candidate = surname && !given.startsWith('阿') && !given.startsWith('小')
        ? `${surname}${given}`
        : `${surname}${given}`.slice(0, 5);
    } else {
      const surname = rng.pick(pool.surnamesZh);
      const given = rng.pick(pool.givenAdultZh);
      candidate = `${surname}${given}`;
    }
    // Enforce short grounded natural folk name (2..6 chars, strictly < 14 chars, zero middle-dots)
    candidate = candidate.replace(/\s+/g, '').slice(0, 6);
    if (candidate.length >= 2 && !usedNames.has(candidate)) {
      usedNames.add(candidate);
      return candidate;
    }
  }
  const fallback = `${rng.pick(pool.surnamesZh)}${rng.pick(pool.givenAdultZh)}`.slice(0, 5);
  usedNames.add(fallback);
  return fallback;
}

function buildShortHouseholdTitle(leadNameZh, professionId) {
  const prof = CRAFT_PROFESSIONS_CATALOG[professionId] || CRAFT_PROFESSIONS_CATALOG.miller;
  const prefix = leadNameZh.slice(0, 2);
  const shopSuffixMap = {
    miller: '水磨坊',
    stone_oven_baker: '石窑铺',
    vegetable_grower: '菜园户',
    orchard_grower: '果林院',
    plant_dyer: '草木染坊',
    retired_tailor: '旧裁缝铺',
    apprentice_tailor: '成衣小铺',
    salt_worker: '晒盐棚',
    ferry_boatman: '渡船屋',
    caravan_drover: '驼队栈',
    blacksmith: '铁匠铺',
    beast_healer: '兽医庐',
    herbalist: '草药庐',
    tavern_keeper: '暖炉酒馆',
    brewer: '石窖酒坊',
    forest_hunter: '巡林木屋',
    stonemason: '石匠院',
    clock_tinker: '钟表坊',
  };
  const suffix = shopSuffixMap[prof.professionId] || '工坊';
  return `${prefix}家${suffix}`.slice(0, 8);
}

function buildResidentPreferences(professionId, cultureId, rng) {
  const tastes = rng.pickDistinct(CULINARY_TASTE_TAGS, 2);
  const drinks = rng.pickDistinct(DRINK_PREFERENCE_TAGS, 2);
  const music = rng.pickDistinct(MUSIC_STYLE_TAGS, 2);
  const craftEthos = rng.pick(CRAFT_ETHOS_TAGS);
  const temperamentTag = rng.pick(TEMPERAMENT_TAGS);
  const preferredTableSeat = rng.pick(TABLE_SEAT_PREFS);

  return Object.freeze({
    culinaryTastes: Object.freeze(tastes),
    drinkPreferences: Object.freeze(drinks),
    musicStyles: Object.freeze(music),
    craftEthos,
    temperamentTag,
    preferredTableSeat,
    culturalTradition: cultureId,
    workPrideTag: `${professionId}_${craftEthos}`,
  });
}

/**
 * Generates a complete, deterministic "People-First" settlement population graph:
 * - `households`: Grounded `HouseholdUnit` records with integer-cp livelihood ledgers
 * - `residents`: Grounded `ResidentActor` records with canonical `actor_` IDs and qualitative preferences
 * - `relations`: Intra-household kinship + inter-household supply, apprenticeship, dispute, and old-bond edges
 *
 * @param {object} params
 * @param {string} params.worldSeed
 * @param {number} [params.generatorVersion=1]
 * @param {number} [params.domainId=0]
 * @param {number} [params.floorId=0]
 * @param {string | object} params.settlement
 * @param {ReadonlyArray<string>} [params.neighborSettlementIds]
 */
export function generateSettlementHouseholdGraph({
  worldSeed,
  generatorVersion = POPULATION_GENERATOR_VERSION,
  domainId = 0,
  floorId = 0,
  settlement,
  neighborSettlementIds = [],
}) {
  const spec = resolveSettlementPopulationSpec(settlement, worldSeed);
  const populationSeed = deriveSettlementPopulationSeed({
    worldSeed,
    generatorVersion,
    domainId,
    floorId,
    settlementId: spec.settlementId,
  });

  const rootRng = createPopulationSubstreamRng(populationSeed);
  const householdCount = Math.max(
    spec.targetHouseholds,
    Math.min(10, spec.industryFocus.length > 6 ? 8 : spec.targetHouseholds + 1)
  );

  // Deterministically assign household primary professions so local supply chains interlock
  const focusList = [...spec.industryFocus];
  const assignedProfessions = [];
  for (let i = 0; i < householdCount; i += 1) {
    if (i < focusList.length) {
      assignedProfessions.push(focusList[i]);
    } else {
      assignedProfessions.push(rootRng.fork(`extra_prof_${i}`).pick(CRAFT_PROFESSION_IDS));
    }
  }
  // Ensure every settlement has at least one tavern_keeper or baker social hearth
  if (!assignedProfessions.includes('tavern_keeper')) {
    assignedProfessions[assignedProfessions.length - 1] = 'tavern_keeper';
  }

  const usedNames = new Set();
  const households = [];
  const residents = [];
  const relations = [];

  const tavernSlotId = `${spec.settlementId}::slot_tavern_hearth_0`;

  for (let hIdx = 0; hIdx < householdCount; hIdx += 1) {
    const hRng = rootRng.fork(`household_${hIdx}`);
    const leadProfessionId = assignedProfessions[hIdx];
    const profSpec = CRAFT_PROFESSIONS_CATALOG[leadProfessionId];

    const racePoolCandidates =
      hIdx % 3 === 2 && spec.secondaryRaceIds.length > 0
        ? spec.secondaryRaceIds
        : [spec.primaryRaceId];
    const householdRaceId = normalizeCanonicalRaceId(hRng.pick(racePoolCandidates));
    const lineagePool = CULTURAL_LINEAGE_POOLS[householdRaceId] || CULTURAL_LINEAGE_POOLS.human;

    const householdId = `hh_${spec.settlementId}_${computeDeterministicHash128(`${populationSeed}:hh:${hIdx}`).slice(0, 10)}`;
    const homeSlotId = `${spec.settlementId}::slot_home_${hIdx}`;
    const workplaceSlotId =
      leadProfessionId === 'tavern_keeper'
        ? tavernSlotId
        : `${spec.settlementId}::slot_${profSpec.workplaceSlotKind}_${hIdx}`;

    // Determine household structure: family (2-3), elder_artisan (1-2), master_and_helper (2)
    const isElderLead =
      leadProfessionId === 'retired_tailor' ||
      leadProfessionId === 'ferry_boatman' ||
      (leadProfessionId === 'vegetable_grower' && hRng.nextFloat() < 0.65) ||
      hRng.nextFloat() < 0.22;

    const leadAgeBracket = isElderLead ? 'elder' : 'adult';
    const leadNameZh = buildGroundedFolkName(lineagePool, leadAgeBracket, hRng, usedNames);
    const leadActorId = createIdentityId('actor', {
      deterministicSeed: `${populationSeed}:actor:${hIdx}:0`,
    });

    const householdNameZh = buildShortHouseholdTitle(leadNameZh, leadProfessionId);

    const leadMember = Object.freeze({
      actorId: leadActorId,
      settlementId: spec.settlementId,
      regionId: spec.regionId,
      polityId: spec.polityId,
      householdId,
      nameZh: leadNameZh,
      roleZh: profSpec.labelZh,
      householdRole: 'head',
      raceId: householdRaceId,
      cultureId: lineagePool.cultureId,
      ageBracket: leadAgeBracket,
      professionId: leadProfessionId,
      guildTag: profSpec.guildTag,
      homeSlotId,
      workplaceSlotId,
      favoriteTavernSlotId: tavernSlotId,
      status: 'active',
      preferences: buildResidentPreferences(leadProfessionId, lineagePool.cultureId, hRng.fork('pref_0')),
    });

    const memberIds = [leadActorId];
    residents.push(leadMember);

    // Optional second & third household members (spouse, child, or shop assistant)
    const memberRoll = hRng.nextFloat();
    const extraCount = leadProfessionId === 'retired_tailor' ? (memberRoll < 0.45 ? 1 : 0) : memberRoll < 0.35 ? 2 : 1;

    for (let mIdx = 1; mIdx <= extraCount; mIdx += 1) {
      const mRng = hRng.fork(`member_${mIdx}`);
      let mAge = 'adult';
      let relKind = 'spouse';
      let relLabelZh = '夫妻';
      let mProfessionId = leadProfessionId;

      if (mIdx === 1) {
        if (isElderLead) {
          mAge = 'youth';
          relKind = 'parent_child';
          relLabelZh = '祖孙亲眷';
          mProfessionId =
            leadProfessionId === 'retired_tailor' ? 'apprentice_tailor' : leadProfessionId;
        } else if (mRng.nextFloat() < 0.68) {
          mAge = 'adult';
          relKind = 'spouse';
          relLabelZh = '夫妻';
          // Spouse often runs a complementary craft or co-runs the workshop
          const spouseComplement = {
            miller: 'stone_oven_baker',
            blacksmith: 'stonemason',
            forest_hunter: 'herbalist',
            ferry_boatman: 'salt_worker',
            tavern_keeper: 'brewer',
          };
          mProfessionId =
            mRng.nextFloat() < 0.5 && spouseComplement[leadProfessionId]
              ? spouseComplement[leadProfessionId]
              : leadProfessionId;
        } else {
          mAge = 'youth';
          relKind = 'employer_assistant';
          relLabelZh = '东家伙计';
        }
      } else {
        mAge = 'youth';
        relKind = 'parent_child';
        relLabelZh = '父母子女';
      }

      const mProfSpec = CRAFT_PROFESSIONS_CATALOG[mProfessionId] || profSpec;
      const mNameZh = buildGroundedFolkName(lineagePool, mAge, mRng, usedNames);
      const mActorId = createIdentityId('actor', {
        deterministicSeed: `${populationSeed}:actor:${hIdx}:${mIdx}`,
      });

      const subMember = Object.freeze({
        actorId: mActorId,
        settlementId: spec.settlementId,
        regionId: spec.regionId,
        polityId: spec.polityId,
        householdId,
        nameZh: mNameZh,
        roleZh: relKind === 'employer_assistant' ? '铺面伙计' : mProfSpec.labelZh,
        householdRole: relKind === 'spouse' ? 'spouse' : relKind === 'parent_child' ? 'kin' : 'assistant',
        raceId: householdRaceId,
        cultureId: lineagePool.cultureId,
        ageBracket: mAge,
        professionId: mProfessionId,
        guildTag: mProfSpec.guildTag,
        homeSlotId,
        workplaceSlotId,
        favoriteTavernSlotId: tavernSlotId,
        status: 'active',
        preferences: buildResidentPreferences(mProfessionId, lineagePool.cultureId, mRng.fork('pref')),
      });

      memberIds.push(mActorId);
      residents.push(subMember);

      relations.push(
        Object.freeze({
          edgeId: `rel_${spec.settlementId}_${relations.length + 1}`,
          kind: relKind,
          labelZh: relLabelZh,
          fromActorId: leadActorId,
          toActorId: mActorId,
          fromSettlementId: spec.settlementId,
          toSettlementId: spec.settlementId,
          crossSettlement: false,
          strengthBand: 'deep_kinship',
          causalHookTag: `kin_${leadProfessionId}`,
          active: true,
        })
      );
    }

    const dailyIncomeCp =
      profSpec.baseDailyIncomeCp +
      (memberIds.length - 1) * 48 +
      hRng.nextInt(-18, 26);
    const dailyExpenseCp =
      profSpec.baseDailyExpenseCp +
      (memberIds.length - 1) * 34 +
      hRng.nextInt(-10, 18);
    const savingsCp = hRng.nextInt(420, 2650);
    const supplyBufferDays = hRng.nextInt(2, 7);

    households.push(
      Object.freeze({
        householdId,
        settlementId: spec.settlementId,
        regionId: spec.regionId,
        polityId: spec.polityId,
        householdNameZh,
        homeSlotId,
        workplaceSlotId,
        primaryIndustry: leadProfessionId,
        headActorId: leadActorId,
        memberActorIds: Object.freeze(memberIds),
        livelihoodLedger: Object.freeze({
          currencyUnit: 'cp',
          dailyIncomeCp,
          dailyExpenseCp,
          netDailyMarginCp: dailyIncomeCp - dailyExpenseCp,
          savingsCp,
          supplyBufferDays,
          outputGoods: profSpec.producedGoods,
          upstreamDependencies: profSpec.consumedGoods,
          shortageGoods: Object.freeze([]),
        }),
      })
    );
  }

  // Build inter-household & cross-settlement social edges ("People-First" causal tissue)
  const edgeRng = rootRng.fork('inter_household_edges');
  const seenPairs = new Set();
  const addSocialEdge = (edgeSpec) => {
    const pairKey = `${edgeSpec.kind}:${edgeSpec.fromActorId}:${edgeSpec.toActorId}`;
    if (seenPairs.has(pairKey) || edgeSpec.fromActorId === edgeSpec.toActorId) return;
    seenPairs.add(pairKey);
    relations.push(
      Object.freeze({
        edgeId: `rel_${spec.settlementId}_${relations.length + 1}`,
        crossSettlement: edgeSpec.fromSettlementId !== edgeSpec.toSettlementId,
        active: true,
        ...edgeSpec,
      })
    );
  };

  // 1. Upstream -> Downstream supply partnerships across households
  for (const producerHh of households) {
    const outSet = new Set(producerHh.livelihoodLedger.outputGoods);
    for (const consumerHh of households) {
      if (producerHh.householdId === consumerHh.householdId) continue;
      const sharedGood = consumerHh.livelihoodLedger.upstreamDependencies.find((g) => outSet.has(g));
      if (sharedGood) {
        addSocialEdge({
          kind: 'upstream_supplier',
          labelZh: '上下游供货',
          fromActorId: producerHh.headActorId,
          toActorId: consumerHh.headActorId,
          fromSettlementId: spec.settlementId,
          toSettlementId: spec.settlementId,
          commodityTag: sharedGood,
          strengthBand: 'steady_trade',
          causalHookTag: `supply_${sharedGood}`,
        });
      }
    }
  }

  // 2. Canal water-rights tension (e.g., Section 2.5 Case 1: upstream miller vs downstream vegetable/orchard grower)
  const millerHh = households.find((h) => h.primaryIndustry === 'miller');
  const growerHh = households.find(
    (h) => h.primaryIndustry === 'vegetable_grower' || h.primaryIndustry === 'orchard_grower'
  );
  if (millerHh && growerHh) {
    addSocialEdge({
      kind: 'water_dispute',
      labelZh: '上下游争水',
      fromActorId: millerHh.headActorId,
      toActorId: growerHh.headActorId,
      fromSettlementId: spec.settlementId,
      toSettlementId: spec.settlementId,
      commodityTag: 'canal_water',
      strengthBand: 'strained_neighbors',
      causalHookTag: 'millstream_sluice_contention',
    });
  }

  // 3. Mentor <-> Apprentice craft lineage (including Section 2.5 Case 3: retired tailor & estranged apprentice abroad!)
  const tailorHh = households.find(
    (h) => h.primaryIndustry === 'retired_tailor' || h.primaryIndustry === 'plant_dyer'
  );
  const localApprentice = residents.find(
    (r) =>
      r.householdId !== tailorHh?.householdId &&
      (r.professionId === 'apprentice_tailor' ||
        (r.ageBracket === 'youth' && r.guildTag === tailorHh?.primaryIndustry))
  );
  if (tailorHh) {
    if (localApprentice) {
      addSocialEdge({
        kind: 'mentor_apprentice',
        labelZh: '师徒传承',
        fromActorId: tailorHh.headActorId,
        toActorId: localApprentice.actorId,
        fromSettlementId: spec.settlementId,
        toSettlementId: spec.settlementId,
        strengthBand: 'craft_lineage',
        causalHookTag: 'tailor_last_commission_lineage',
      });
    }
    // Deterministic cross-settlement estranged apprentice reference in a neighboring polity/freeport
    const defaultDistantTargets = ['hub_grand_freeport', 'town_reedbridge_ferry', 'town_stargate_waystation'].filter(
      (id) => id !== spec.settlementId
    );
    const distantPool =
      neighborSettlementIds.length > 0
        ? neighborSettlementIds.filter((id) => id !== spec.settlementId)
        : defaultDistantTargets;
    if (distantPool.length > 0) {
      const distantSettlementId = edgeRng.pick(distantPool);
      const distantPopSeed = deriveSettlementPopulationSeed({
        worldSeed,
        generatorVersion,
        domainId,
        floorId,
        settlementId: distantSettlementId,
      });
      // Deterministically bind to the real apprentice_tailor (or slot 0 artisan) in that distant settlement
      const distantSpec = resolveSettlementPopulationSpec(distantSettlementId, worldSeed);
      const apprenticeIdx = distantSpec.industryFocus.indexOf('apprentice_tailor');
      const targetHIdx = apprenticeIdx >= 0 ? apprenticeIdx : 0;
      const distantApprenticeId = createIdentityId('actor', {
        deterministicSeed: `${distantPopSeed}:actor:${targetHIdx}:0`,
      });
      addSocialEdge({
        kind: 'mentor_apprentice',
        labelZh: '远走师徒',
        fromActorId: tailorHh.headActorId,
        toActorId: distantApprenticeId,
        fromSettlementId: spec.settlementId,
        toSettlementId: distantSettlementId,
        strengthBand: 'estranged_years',
        causalHookTag: 'retired_tailor_distant_apprentice',
      });
    }
  }

  // 4. Salt-flat boatman, caravan drover & hunter old acquaintance (Section 2.5 Case 2)
  const boatmanHh = households.find(
    (h) => h.primaryIndustry === 'ferry_boatman' || h.primaryIndustry === 'salt_worker'
  );
  const droverHh = households.find(
    (h) => h.primaryIndustry === 'caravan_drover' || h.primaryIndustry === 'forest_hunter'
  );
  if (boatmanHh && droverHh && boatmanHh.householdId !== droverHh.householdId) {
    addSocialEdge({
      kind: 'caravan_ferry_bond',
      labelZh: '渡口旧识',
      fromActorId: boatmanHh.headActorId,
      toActorId: droverHh.headActorId,
      fromSettlementId: spec.settlementId,
      toSettlementId: spec.settlementId,
      strengthBand: 'old_acquaintance',
      causalHookTag: 'saltflat_tracks_and_spooked_pack_beasts',
    });
  }

  // 5. Additional guild & neighborhood old friendships so every household has >= 1 external social edge
  for (let i = 0; i < households.length; i += 1) {
    const hhA = households[i];
    const hasExternal = relations.some(
      (e) =>
        (e.fromActorId === hhA.headActorId || e.toActorId === hhA.headActorId) &&
        !hhA.memberActorIds.includes(
          e.fromActorId === hhA.headActorId ? e.toActorId : e.fromActorId
        )
    );
    if (!hasExternal && households.length > 1) {
      const partnerIdx = (i + 1 + edgeRng.nextInt(0, households.length - 2)) % households.length;
      const hhB = households[partnerIdx === i ? (i + 1) % households.length : partnerIdx];
      addSocialEdge({
        kind: 'old_friendship',
        labelZh: '街坊旧谊',
        fromActorId: hhA.headActorId,
        toActorId: hhB.headActorId,
        fromSettlementId: spec.settlementId,
        toSettlementId: spec.settlementId,
        strengthBand: 'warm_neighbors',
        causalHookTag: 'neighborhood_mutual_aid',
      });
    }
  }

  const graphDigest = computeDeterministicHash128(
    JSON.stringify({
      settlementId: spec.settlementId,
      populationSeed,
      households: households.map((h) => [h.householdId, h.primaryIndustry, h.memberActorIds]),
      relations: relations.map((r) => [r.kind, r.fromActorId, r.toActorId, r.toSettlementId]),
    })
  );

  return Object.freeze({
    generatorVersion,
    populationSeed,
    graphDigest,
    settlementId: spec.settlementId,
    regionId: spec.regionId,
    polityId: spec.polityId,
    settlementNameZh: spec.nameZh,
    tier: spec.tier,
    primaryRaceId: spec.primaryRaceId,
    biomeTags: spec.biomeTags,
    households: Object.freeze(households),
    residents: Object.freeze(residents),
    relations: Object.freeze(relations),
  });
}
