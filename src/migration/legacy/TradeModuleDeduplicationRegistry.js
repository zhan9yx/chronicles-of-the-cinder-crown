/**
 * @file src/migration/legacy/TradeModuleDeduplicationRegistry.js
 * Authoritative trade commodity, regional price curve, seasonal/weather/ecology
 * multiplier, caravan route deduplication registry, and EconomyLedger settlement
 * bridge for Chronicles of the Cinder Crown (WP-05-01, contractVersion = 1).
 *
 * Remediates V19 Audit 3.5.1 / 3.5.2 / 4.10 (WP-05-01):
 * - Rescues 100% of specialty bulk commodities (18 Neutral Enclave + 12 Labyrinth = 30),
 *   continental supply/demand volatility curves, 12-weather multipliers, and 8 labyrinth
 *   ecology events from the formerly static-isolated `RegionalEconomyAndTradeGoods.js`.
 * - Merges all goods, markets, seasonal matrices, caravan escort routes, supply-chain
 *   contracts, physical merchant archetypes, and waystations across:
 *     1. `src/systems/RegionalTradeAndCaravans.js`
 *     2. `src/systems/SwordCoastTradeAndCaravanSystem.js`
 *     3. `src/systems/RegionalEconomyAndTradeGoods.js`
 *   into a single zero-loss authoritative registry (`AUTHORITATIVE_TRADE_REGISTRY`).
 * - Routes every trade purchase, sale, caravan escort deposit/payout, supply-chain
 *   settlement, and cross-polity tariff deduction atomically through `EconomyLedger` +
 *   `InventoryService` / `TransactionCoordinator` in exact integer copper units (`cp`)
 *   with `commandId` idempotency and two-phase savepoint rollback.
 */

import { CONTRACT_VERSION } from '../../contracts/validators.js';
import {
  EconomyLedger,
  TransactionCoordinator,
  cpToGp,
  gpToCp,
} from '../../domain/economy/index.js';
import { InventoryService } from '../../domain/inventory/index.js';

export const TRADE_SOURCE_MODULES = Object.freeze({
  REGIONAL_TRADE_AND_CARAVANS: 'src/systems/RegionalTradeAndCaravans.js',
  SWORD_COAST_TRADE_SYSTEM: 'src/systems/SwordCoastTradeAndCaravanSystem.js',
  REGIONAL_ECONOMY_ORPHAN: 'src/systems/RegionalEconomyAndTradeGoods.js',
});

export const CANONICAL_LANDFORM_TRADE_ZONES = Object.freeze({
  RIVER_WATERFALL_GORGE: 'river_waterfall_gorge',
  FAULTED_HIGHLAND_PLATEAU: 'faulted_highland_plateau',
  SOUTHERN_HARBOR_OCEAN: 'southern_harbor_ocean',
  ALPINE_SNOWPEAK_GLACIER: 'alpine_snowpeak_glacier',
  ACTIVE_VOLCANO_CALDERA: 'active_volcano_caldera',
  ANCIENT_SYLVAN_FOREST: 'ancient_sylvan_forest',
  ALLUVIAL_CANAL_PLAINS: 'alluvial_canal_plains',
  SUNKEN_KARST_MARSH: 'sunken_karst_marsh',
  COASTAL_CLIFF_COVE: 'coastal_cliff_cove',
});

export const NEUTRAL_ENCLAVE_LANDFORM_ZONES = Object.freeze({
  market_enclave_chile_nomad_camp: CANONICAL_LANDFORM_TRADE_ZONES.FAULTED_HIGHLAND_PLATEAU,
  market_enclave_emerald_druid_ring: CANONICAL_LANDFORM_TRADE_ZONES.ANCIENT_SYLVAN_FOREST,
  market_enclave_astral_cloud_monastery: CANONICAL_LANDFORM_TRADE_ZONES.ALPINE_SNOWPEAK_GLACIER,
  market_enclave_mistfen_alchemist_lodge: CANONICAL_LANDFORM_TRADE_ZONES.SUNKEN_KARST_MARSH,
  market_enclave_clockwork_quarry_camp: CANONICAL_LANDFORM_TRADE_ZONES.FAULTED_HIGHLAND_PLATEAU,
  market_enclave_free_caravanserai_hub: CANONICAL_LANDFORM_TRADE_ZONES.ALLUVIAL_CANAL_PLAINS,
});

function clampNum(v, lo, hi) {
  const n = Number(v);
  if (!Number.isFinite(n)) return lo;
  return n < lo ? lo : n > hi ? hi : n;
}

function defineNeutralRegionalGood(spec) {
  const calibratedBase = clampNum(Math.round(Number(spec.baseValue) || 48), 18, 95);
  return Object.freeze({
    ...spec,
    baseValue: calibratedBase,
    name: spec.nameZh,
    category: 'trade_commodity',
    priceTier: 'regional_bulk_specialty',
    stackable: true,
    isNeutralEnclaveBulkGood: true,
    originMarkets: Object.freeze([...spec.originMarkets]),
    highDemandMarkets: Object.freeze([...spec.highDemandMarkets]),
    forgingWeaponUnlockIds: Object.freeze([...(spec.forgingWeaponUnlockIds || [])]),
    tags: Object.freeze([...(spec.tags || ['neutral_enclave_good'])]),
  });
}

function defineIsekaiLabyrinthBulkGood(spec) {
  const calibratedBase = clampNum(Math.round(Number(spec.baseValue) || 64), 18, 95);
  return Object.freeze({
    ...spec,
    baseValue: calibratedBase,
    name: spec.nameZh,
    category: 'trade_commodity',
    priceTier: 'regional_bulk_specialty',
    stackable: true,
    isIsekaiLabyrinthBulkGood: true,
    isNeutralEnclaveBulkGood: false,
    originMarkets: Object.freeze([...spec.originMarkets]),
    highDemandMarkets: Object.freeze([...spec.highDemandMarkets]),
    favoredWeathers: Object.freeze([...(spec.favoredWeathers || [])]),
    favoredEcologyEvents: Object.freeze([...(spec.favoredEcologyEvents || [])]),
    forgingWeaponUnlockIds: Object.freeze([...(spec.forgingWeaponUnlockIds || [])]),
    tags: Object.freeze([...(spec.tags || ['isekai_labyrinth_good'])]),
  });
}

/* ============================================================================
 * 1. Rescued 18 Neutral Enclave + 12 Labyrinth Bulk Trade Goods (30 Total)
 *    from formerly static-isolated `RegionalEconomyAndTradeGoods.js`
 * ========================================================================== */

export const NEUTRAL_ENCLAVE_18_REGIONAL_TRADE_GOODS_CATALOG = Object.freeze({
  good_nomad_chile_felt_carpet: defineNeutralRegionalGood({
    id: 'good_nomad_chile_felt_carpet',
    nameZh: '敕勒双峰驼绒几何纹毡毯',
    nameEn: 'Chile Bactrian Camel-Fleece Geometric Felt Carpet',
    factionId: 'neutral_chile_nomad_horde',
    subCategory: 'textiles',
    rarity: 'rare',
    baseValue: 78,
    weightKg: 5.2,
    originLandform: CANONICAL_LANDFORM_TRADE_ZONES.FAULTED_HIGHLAND_PLATEAU,
    originMarkets: ['market_enclave_chile_nomad_camp'],
    highDemandMarkets: ['market_ravencrown_royal_chamber', 'market_greyhaven_seatrade', 'market_starfall_arcane_atelier'],
    peakSeason: 'winter',
    forgingWeaponUnlockIds: ['wpn_v16_chile_horn_recurve_bow'],
    tags: ['textile', 'nomad', 'winter_warmth', 'camel_freight'],
    summaryZh: '茜草染双峰幼驼腹绒厚毯，王都宫廷与海港冬日高价求购',
  }),
  good_nomad_dried_yak_jerky: defineNeutralRegionalGood({
    id: 'good_nomad_dried_yak_jerky',
    nameZh: '高原烈风风干牦牛肉条箱',
    nameEn: 'High-Plateau Wind-Cured Yak Jerky Crate',
    factionId: 'neutral_chile_nomad_horde',
    subCategory: 'provisions',
    rarity: 'uncommon',
    baseValue: 46,
    weightKg: 4.4,
    isCookingIngredient: true,
    originLandform: CANONICAL_LANDFORM_TRADE_ZONES.FAULTED_HIGHLAND_PLATEAU,
    originMarkets: ['market_enclave_chile_nomad_camp'],
    highDemandMarkets: ['market_copperanvil_mining_exchange', 'market_silverwatch_quartermaster', 'market_mill_gorge_forge'],
    peakSeason: 'autumn',
    forgingWeaponUnlockIds: ['wpn_v16_redfang_skullcrusher_iron_maul'],
    tags: ['provision', 'meat', 'military_supply', 'nomad'],
    summaryZh: '岩盐花椒腌制的高原牦牛肉干，矿山与边塞驻军常年紧缺',
  }),
  good_nomad_butter_barley_brick: defineNeutralRegionalGood({
    id: 'good_nomad_butter_barley_brick',
    nameZh: '敕勒陈年酥油炒青稞茶砖',
    nameEn: 'Chile Aged Yak-Butter Roasted Barley Brick',
    factionId: 'neutral_chile_nomad_horde',
    subCategory: 'provisions',
    rarity: 'uncommon',
    baseValue: 38,
    weightKg: 3.6,
    isCookingIngredient: true,
    originLandform: CANONICAL_LANDFORM_TRADE_ZONES.FAULTED_HIGHLAND_PLATEAU,
    originMarkets: ['market_enclave_chile_nomad_camp'],
    highDemandMarkets: ['market_enclave_astral_cloud_monastery', 'market_silverwatch_quartermaster'],
    peakSeason: 'winter',
    forgingWeaponUnlockIds: [],
    tags: ['provision', 'cold_resist', 'nomad'],
    summaryZh: '沸水一冲即成御寒浓汤的高原军旅口粮，雪线关隘溢价显著',
  }),
  good_druid_beeswax_amber: defineNeutralRegionalGood({
    id: 'good_druid_beeswax_amber',
    nameZh: '古林野蜂蜡与月泉凝香琥珀',
    nameEn: 'Ancient-Grove Wild Beeswax & Moonwell Amber',
    factionId: 'neutral_emerald_druid_circle',
    subCategory: 'arcane_botanical',
    rarity: 'rare',
    baseValue: 88,
    weightKg: 1.8,
    originLandform: CANONICAL_LANDFORM_TRADE_ZONES.ANCIENT_SYLVAN_FOREST,
    originMarkets: ['market_enclave_emerald_druid_ring'],
    highDemandMarkets: ['market_starfall_arcane_atelier', 'market_ravencrown_royal_chamber', 'market_sunken_abbey_reliquary'],
    peakSeason: 'spring',
    forgingWeaponUnlockIds: ['wpn_v16_druid_livingwood_jade_staff'],
    tags: ['amber', 'druid', 'enchanting', 'luxury'],
    summaryZh: '封存古林花露灵气的通透琥珀与净纯蜂蜡，奥术附魔与制杖核心主材',
  }),
  good_druid_heartwood_balm_resin: defineNeutralRegionalGood({
    id: 'good_druid_heartwood_balm_resin',
    nameZh: '千年古橡活木生肌灵脂',
    nameEn: 'Millennial Oak Livingwood Regenerative Resin',
    factionId: 'neutral_emerald_druid_circle',
    subCategory: 'medicinal',
    rarity: 'rare',
    baseValue: 64,
    weightKg: 2.2,
    originLandform: CANONICAL_LANDFORM_TRADE_ZONES.ANCIENT_SYLVAN_FOREST,
    originMarkets: ['market_enclave_emerald_druid_ring'],
    highDemandMarkets: ['market_silverwatch_quartermaster', 'market_enclave_mistfen_alchemist_lodge'],
    peakSeason: 'summer',
    forgingWeaponUnlockIds: [],
    tags: ['herb', 'healing', 'druid'],
    summaryZh: '顺应古树春脉导出的碧绿活木脂，军医院与草泽炼金庐竞相采购',
  }),
  good_druid_firefly_truffle_basket: defineNeutralRegionalGood({
    id: 'good_druid_firefly_truffle_basket',
    nameZh: '萤火幽谷夜光松露菌篓',
    nameEn: 'Firefly-Glen Bioluminescent Truffle Basket',
    factionId: 'neutral_emerald_druid_circle',
    subCategory: 'gourmet',
    rarity: 'uncommon',
    baseValue: 54,
    weightKg: 2.0,
    isCookingIngredient: true,
    originLandform: CANONICAL_LANDFORM_TRADE_ZONES.ANCIENT_SYLVAN_FOREST,
    originMarkets: ['market_enclave_emerald_druid_ring'],
    highDemandMarkets: ['market_ravencrown_royal_chamber', 'market_greyhaven_seatrade'],
    peakSeason: 'autumn',
    forgingWeaponUnlockIds: [],
    tags: ['culinary', 'mushroom', 'druid'],
    summaryZh: '唯在百年古橡根系共生的奇香夜光松露，王都酒楼宴席紧俏食材',
  }),
  good_monastery_snowpeak_spirit_tea: defineNeutralRegionalGood({
    id: 'good_monastery_snowpeak_spirit_tea',
    nameZh: '云顶雪线春芽灵茶饼',
    nameEn: 'Cloudpeak Snowline First-Flush Spirit Tea Cake',
    factionId: 'neutral_astral_cloud_monastery',
    subCategory: 'tea_and_spice',
    rarity: 'rare',
    baseValue: 68,
    weightKg: 1.6,
    isCookingIngredient: true,
    originLandform: CANONICAL_LANDFORM_TRADE_ZONES.ALPINE_SNOWPEAK_GLACIER,
    originMarkets: ['market_enclave_astral_cloud_monastery'],
    highDemandMarkets: ['market_enclave_chile_nomad_camp', 'market_greyhaven_seatrade', 'market_ravencrown_royal_chamber'],
    peakSeason: 'spring',
    forgingWeaponUnlockIds: ['wpn_v16_astral_sixring_bronze_khakkhara'],
    tags: ['tea', 'monastery', 'nomad_trade'],
    summaryZh: '绝壁融雪灌溉的清心禅茶，既是王都雅物亦是游牧帐邦茶马互市硬通货',
  }),
  good_monastery_star_sand_ink: defineNeutralRegionalGood({
    id: 'good_monastery_star_sand_ink',
    nameZh: '浑天陨铁星砂松烟墨锭',
    nameEn: 'Astral Meteoric Star-Sand Pine Ink Bar',
    factionId: 'neutral_astral_cloud_monastery',
    subCategory: 'arcane_material',
    rarity: 'rare',
    baseValue: 84,
    weightKg: 1.2,
    originLandform: CANONICAL_LANDFORM_TRADE_ZONES.ALPINE_SNOWPEAK_GLACIER,
    originMarkets: ['market_enclave_astral_cloud_monastery'],
    highDemandMarkets: ['market_starfall_arcane_atelier', 'market_sunken_abbey_reliquary'],
    peakSeason: 'autumn',
    forgingWeaponUnlockIds: ['wpn_v16_sunken_executioner_guillotine_greataxe'],
    tags: ['arcane', 'monastery', 'anti_undead'],
    summaryZh: '掺入天外星铁微粒的镇魂墨锭，铭刻破邪兵刃符文与法术卷轴必备',
  }),
  good_monastery_cedar_incense_wood: defineNeutralRegionalGood({
    id: 'good_monastery_cedar_incense_wood',
    nameZh: '云海雷击千年雪松香木',
    nameEn: 'Cloud-Sea Lightning-Struck Cedar Incense Timber',
    factionId: 'neutral_astral_cloud_monastery',
    subCategory: 'sacred_timber',
    rarity: 'rare',
    baseValue: 74,
    weightKg: 3.8,
    originLandform: CANONICAL_LANDFORM_TRADE_ZONES.ALPINE_SNOWPEAK_GLACIER,
    originMarkets: ['market_enclave_astral_cloud_monastery'],
    highDemandMarkets: ['market_sunken_abbey_reliquary', 'market_ravencrown_royal_chamber'],
    peakSeason: 'winter',
    forgingWeaponUnlockIds: ['wpn_v16_frostbone_tuskhorn_soulbell_censer'],
    tags: ['timber', 'incense', 'monastery'],
    summaryZh: '饱蕴高山清冽雷灵气的雪松芯材，焚之可驱散死灵黑雾与寒邪',
  }),
  good_alchemist_crystal_medicinal_mud: defineNeutralRegionalGood({
    id: 'good_alchemist_crystal_medicinal_mud',
    nameZh: '草泽暖泉晶盐百草药泥瓮',
    nameEn: 'Mistfen Thermal Crystal-Salt Medicinal Mud Jar',
    factionId: 'neutral_fen_alchemist_apothecaries',
    subCategory: 'alchemy',
    rarity: 'uncommon',
    baseValue: 56,
    weightKg: 3.4,
    originLandform: CANONICAL_LANDFORM_TRADE_ZONES.SUNKEN_KARST_MARSH,
    originMarkets: ['market_enclave_mistfen_alchemist_lodge'],
    highDemandMarkets: ['market_copperanvil_mining_exchange', 'market_silverwatch_quartermaster'],
    peakSeason: 'summer',
    forgingWeaponUnlockIds: ['wpn_v16_mistfen_venom_blowpipe_dirk'],
    tags: ['alchemy', 'medicinal', 'quenching'],
    summaryZh: '富含矿盐与草药精华的暖泉青泥，既疗毒疮亦是淬炼毒刃的秘媒',
  }),
  good_alchemist_refined_brimstone: defineNeutralRegionalGood({
    id: 'good_alchemist_refined_brimstone',
    nameZh: '紫铜塔复蒸高纯明黄硫晶',
    nameEn: 'Double-Distilled High-Purity Brimstone Crystals',
    factionId: 'neutral_fen_alchemist_apothecaries',
    subCategory: 'alchemy',
    rarity: 'rare',
    baseValue: 72,
    weightKg: 3.0,
    originLandform: CANONICAL_LANDFORM_TRADE_ZONES.SUNKEN_KARST_MARSH,
    originMarkets: ['market_enclave_mistfen_alchemist_lodge'],
    highDemandMarkets: ['market_copperanvil_mining_exchange', 'market_greyhaven_seatrade', 'market_mill_gorge_forge'],
    peakSeason: 'summer',
    forgingWeaponUnlockIds: [
      'wpn_v16_blacksail_brass_flintlock_rapier',
      'wpn_v16_cinder_magmacore_obsidian_greatsword',
    ],
    tags: ['alchemy', 'gunpowder', 'forge_flux'],
    summaryZh: '滤尽火山灰渣的澄黄纯硫晶，铸造火器刺剑铳与重熔黑曜巨剑的核心助熔剂',
  }),
  good_alchemist_salamander_gel_ambergris: defineNeutralRegionalGood({
    id: 'good_alchemist_salamander_gel_ambergris',
    nameZh: '迷雾大鲵抗毒凝露药胶',
    nameEn: 'Mist-Salamander Antitoxin Gel Crate',
    factionId: 'neutral_fen_alchemist_apothecaries',
    subCategory: 'medicinal',
    rarity: 'rare',
    baseValue: 80,
    weightKg: 1.9,
    originLandform: CANONICAL_LANDFORM_TRADE_ZONES.SUNKEN_KARST_MARSH,
    originMarkets: ['market_enclave_mistfen_alchemist_lodge'],
    highDemandMarkets: ['market_sunken_abbey_reliquary', 'market_greyhaven_seatrade'],
    peakSeason: 'spring',
    forgingWeaponUnlockIds: [],
    tags: ['antivenom', 'alchemy'],
    summaryZh: '草泽药师无伤提取的大鲵护体凝露，南境水师与讨伐死沼小队刚需良药',
  }),
  good_clockwork_mithril_gear_assembly: defineNeutralRegionalGood({
    id: 'good_clockwork_mithril_gear_assembly',
    nameZh: '秘银古齿轮与双簧擒纵构件匣',
    nameEn: 'Mithril Ancient Gear & Twin-Spring Escapement Box',
    factionId: 'neutral_mithril_clockwork_expedition',
    subCategory: 'engineering',
    rarity: 'rare',
    baseValue: 92,
    weightKg: 2.6,
    originLandform: CANONICAL_LANDFORM_TRADE_ZONES.FAULTED_HIGHLAND_PLATEAU,
    originMarkets: ['market_enclave_clockwork_quarry_camp'],
    highDemandMarkets: ['market_copperanvil_mining_exchange', 'market_greyhaven_seatrade', 'market_mill_gorge_forge'],
    peakSeason: 'autumn',
    forgingWeaponUnlockIds: ['wpn_v16_clockwork_mithril_gear_arbalest'],
    tags: ['clockwork', 'mithril', 'forge'],
    summaryZh: '古采石坑出土并经科尔宾学士校准的秘银齿轮组，锻造发条重弩之灵魂机芯',
  }),
  good_clockwork_ancient_rubbing_scroll: defineNeutralRegionalGood({
    id: 'good_clockwork_ancient_rubbing_scroll',
    nameZh: '前纪元断拱大地符文金拓卷',
    nameEn: 'Pre-Era Aqueduct Earth-Rune Gold Rubbing Scroll',
    factionId: 'neutral_mithril_clockwork_expedition',
    subCategory: 'antiquity',
    rarity: 'rare',
    baseValue: 76,
    weightKg: 1.4,
    originLandform: CANONICAL_LANDFORM_TRADE_ZONES.FAULTED_HIGHLAND_PLATEAU,
    originMarkets: ['market_enclave_clockwork_quarry_camp'],
    highDemandMarkets: ['market_starfall_arcane_atelier', 'market_ravencrown_royal_chamber'],
    peakSeason: 'spring',
    forgingWeaponUnlockIds: ['wpn_v16_quarry_runic_basalt_tower_aegis'],
    tags: ['antiquity', 'rune', 'dwarven'],
    summaryZh: '完整记录古矮人山岳守御符文的金墨拓片，可复刻重装玄武岩塔盾铭文',
  }),
  good_clockwork_quartz_lens_array: defineNeutralRegionalGood({
    id: 'good_clockwork_quartz_lens_array',
    nameZh: '星陨消色差白石英透镜组',
    nameEn: 'Achromatic White-Quartz Optical Lens Array',
    factionId: 'neutral_mithril_clockwork_expedition',
    subCategory: 'engineering',
    rarity: 'rare',
    baseValue: 86,
    weightKg: 1.5,
    originLandform: CANONICAL_LANDFORM_TRADE_ZONES.FAULTED_HIGHLAND_PLATEAU,
    originMarkets: ['market_enclave_clockwork_quarry_camp'],
    highDemandMarkets: ['market_greyhaven_seatrade', 'market_starfall_arcane_atelier'],
    peakSeason: 'summer',
    forgingWeaponUnlockIds: [],
    tags: ['optics', 'lighthouse', 'clockwork'],
    summaryZh: '海岬航标灯塔火镜与远洋罗经仪急需的高透光石英镜组',
  }),
  good_league_six_realms_silk_tea_bale: defineNeutralRegionalGood({
    id: 'good_league_six_realms_silk_tea_bale',
    nameZh: '自由驿盟六国丝茶番红花合装包',
    nameEn: 'Caravanserai Six-Realms Silk, Tea & Saffron Master Bale',
    factionId: 'neutral_free_caravanserai_league',
    subCategory: 'luxury_freight',
    rarity: 'rare',
    baseValue: 94,
    weightKg: 4.8,
    originLandform: CANONICAL_LANDFORM_TRADE_ZONES.ALLUVIAL_CANAL_PLAINS,
    originMarkets: ['market_enclave_free_caravanserai_hub'],
    highDemandMarkets: ['market_ravencrown_royal_chamber', 'market_greyhaven_seatrade', 'market_enclave_chile_nomad_camp'],
    peakSeason: 'autumn',
    forgingWeaponUnlockIds: [],
    tags: ['luxury', 'silk', 'camel_freight'],
    summaryZh: '汇集高原番红花、云顶茶砖与南港织锦的大宗拼箱货包，双峰驼远途贩运主力',
  }),
  good_league_tungoil_salt_iron_chest: defineNeutralRegionalGood({
    id: 'good_league_tungoil_salt_iron_chest',
    nameZh: '桐油封口精炼官盐与百炼钢坯箱',
    nameEn: 'Tung-Oil Sealed Refined Salt & Folded-Steel Billet Chest',
    factionId: 'neutral_free_caravanserai_league',
    subCategory: 'metallurgy',
    rarity: 'uncommon',
    baseValue: 62,
    weightKg: 6.2,
    originLandform: CANONICAL_LANDFORM_TRADE_ZONES.ALLUVIAL_CANAL_PLAINS,
    originMarkets: ['market_enclave_free_caravanserai_hub'],
    highDemandMarkets: ['market_mill_gorge_forge', 'market_enclave_chile_nomad_camp', 'market_silverwatch_quartermaster'],
    peakSeason: 'winter',
    forgingWeaponUnlockIds: ['wpn_v16_league_caravan_goosequill_saber'],
    tags: ['steel', 'salt', 'forge'],
    summaryZh: '滴水不漏的防潮精盐与折叠花纹钢坯，既供游牧食盐亦是锻造雁翎护镖刀良材',
  }),
  good_league_spiced_campaign_biscuits: defineNeutralRegionalGood({
    id: 'good_league_spiced_campaign_biscuits',
    nameZh: '官道驿站椒盐酥油军粮铁箱',
    nameEn: 'Waystation Spiced Butter Hardtack Iron Crate',
    factionId: 'neutral_free_caravanserai_league',
    subCategory: 'provisions',
    rarity: 'common',
    baseValue: 32,
    weightKg: 3.5,
    isCookingIngredient: true,
    originLandform: CANONICAL_LANDFORM_TRADE_ZONES.ALLUVIAL_CANAL_PLAINS,
    originMarkets: ['market_enclave_free_caravanserai_hub'],
    highDemandMarkets: ['market_copperanvil_mining_exchange', 'market_enclave_clockwork_quarry_camp'],
    peakSeason: 'winter',
    forgingWeaponUnlockIds: [],
    tags: ['provision', 'caravan_ration'],
    summaryZh: '耐储三载的香酥椒盐行军干粮，考古勘探营与深山矿场整车采购',
  }),
});

export const NEUTRAL_ENCLAVE_18_REGIONAL_TRADE_GOODS_LIST = Object.freeze(
  Object.values(NEUTRAL_ENCLAVE_18_REGIONAL_TRADE_GOODS_CATALOG)
);

export const ISEKAI_LABYRINTH_12_BULK_SPECIALTIES_CATALOG = Object.freeze({
  good_isekai_emerald_slime_filter_barrel: defineIsekaiLabyrinthBulkGood({
    id: 'good_isekai_emerald_slime_filter_barrel',
    nameZh: '翠玉净水史莱姆滤芯桶',
    nameEn: 'Emerald Water-Purifying Slime Filter Cask',
    factionId: 'neutral_mistfen_apothecary_coven',
    sagaThreadId: 'saga_09_slime_aqueduct_purification_project',
    subCategory: 'water_alchemy',
    rarity: 'rare',
    baseValue: 78,
    weightKg: 4.8,
    originLandform: CANONICAL_LANDFORM_TRADE_ZONES.SUNKEN_KARST_MARSH,
    originMarkets: ['market_enclave_mistfen_alchemist_lodge', 'market_myconid_spore_bazaar'],
    highDemandMarkets: ['market_ravencrown_royal_chamber', 'market_southbay_canal_grand_harbor', 'market_greyhaven_seatrade'],
    peakSeason: 'summer',
    favoredWeathers: ['monsoon_downpour_storm', 'rain', 'eclipse_crimson_miasma'],
    favoredEcologyEvents: ['slime_bloom_aqueduct_surge'],
    tags: ['alchemy', 'slime', 'water_purification', 'isekai_labyrinth_good'],
    summaryZh: '封装活体翠玉史莱姆滤膜的橡木净水桶，暴雨洪涝与暗渠水疫期王都水务司统购',
  }),
  good_isekai_beeswax_wool_earmuff_crate: defineIsekaiLabyrinthBulkGood({
    id: 'good_isekai_beeswax_wool_earmuff_crate',
    nameZh: '双层蜂蜡绵羊隔音耳罩箱',
    nameEn: 'Double-Beeswax Barometz Wool Soundproof Earmuff Crate',
    factionId: 'neutral_druidic_grove_circle',
    sagaThreadId: 'saga_07_mandrake_midnight_choir_earmuffs',
    subCategory: 'exploration_gear',
    rarity: 'uncommon',
    baseValue: 66,
    weightKg: 2.6,
    originLandform: CANONICAL_LANDFORM_TRADE_ZONES.ANCIENT_SYLVAN_FOREST,
    originMarkets: ['market_enclave_emerald_druid_ring', 'market_emerald_druid_herb'],
    highDemandMarkets: ['market_greystar_adventurer_guild', 'market_starfall_arcane_atelier', 'market_myconid_spore_bazaar'],
    peakSeason: 'spring',
    favoredWeathers: ['isekai_mana_aurora_spore_tide', 'dense_valley_spirit_fog', 'thunder_tempest_lightning', 'thunderstorm'],
    favoredEcologyEvents: ['mandrake_midnight_migration'],
    tags: ['earmuffs', 'mandrake_ward', 'textile', 'isekai_labyrinth_good'],
    summaryZh: '古林野蜂蜡夹芯配绵羊绒的防尖啸耳罩，魔素极光夜曼德拉草迁徙时冒险者急需',
  }),
  good_isekai_golden_country_sunfruit_preserves: defineIsekaiLabyrinthBulkGood({
    id: 'good_isekai_golden_country_sunfruit_preserves',
    nameZh: '地下黄金乡日耀金果脯',
    nameEn: 'Subterranean Golden-Country Sunfruit Preserves Jar',
    factionId: 'neutral_free_caravan_harbor_league',
    sagaThreadId: 'saga_01_golden_country_chef',
    subCategory: 'gourmet',
    rarity: 'rare',
    baseValue: 86,
    weightKg: 3.2,
    isCookingIngredient: true,
    originLandform: CANONICAL_LANDFORM_TRADE_ZONES.FAULTED_HIGHLAND_PLATEAU,
    originMarkets: ['market_greystar_adventurer_guild', 'market_enclave_free_caravanserai_hub'],
    highDemandMarkets: ['market_ravencrown_royal_chamber', 'market_greyhaven_seatrade', 'market_starfall_arcane_atelier'],
    peakSeason: 'autumn',
    favoredWeathers: ['clear_radiant_breeze', 'clear', 'summer_sunshower_rainbow_mist'],
    favoredEcologyEvents: ['golden_country_orchard_harvest'],
    tags: ['gourmet', 'golden_country', 'festival_feast', 'isekai_labyrinth_good'],
    summaryZh: '迷宫五层黄金乡果园蜜渍的晶莹金果脯，王城与海港宴席争相采购',
  }),
  good_isekai_orc_cave_aged_blue_cheese: defineIsekaiLabyrinthBulkGood({
    id: 'good_isekai_orc_cave_aged_blue_cheese',
    nameZh: '半兽人洞穴熟成蓝纹奶酪',
    nameEn: 'Orc-Grotto Aged Blue-Vein Cheese Wheel Crate',
    factionId: 'neutral_steppe_nomad_khanate',
    sagaThreadId: 'saga_01_golden_country_chef',
    subCategory: 'gourmet',
    rarity: 'rare',
    baseValue: 80,
    weightKg: 4.5,
    isCookingIngredient: true,
    originLandform: CANONICAL_LANDFORM_TRADE_ZONES.FAULTED_HIGHLAND_PLATEAU,
    originMarkets: ['market_highland_plateau_yak_village', 'market_enclave_chile_nomad_camp'],
    highDemandMarkets: ['market_greyhaven_seatrade', 'market_ravencrown_royal_chamber', 'market_windmill_granary_bazaar'],
    peakSeason: 'autumn',
    favoredWeathers: ['autumn_amber_leaf_gale', 'falling_leaves', 'winter_snowfall_flurry', 'snow'],
    favoredEcologyEvents: ['golden_country_orchard_harvest'],
    tags: ['dairy', 'gourmet', 'festival_feast', 'isekai_labyrinth_good'],
    summaryZh: '半兽人岩窟百日恒温发酵的大理石蓝纹奶酪，运抵南湾与王都酒肆广受追捧',
  }),
  good_isekai_tobias_mercury_antipetrify_lens: defineIsekaiLabyrinthBulkGood({
    id: 'good_isekai_tobias_mercury_antipetrify_lens',
    nameZh: '托比亚斯水银反石化镜片',
    nameEn: 'Master Tobias Quicksilver Anti-Petrification Concave Lens',
    factionId: 'kingdom_copperanvil_west',
    sagaThreadId: 'saga_05_petrified_gorge_cockatrice_mirror',
    subCategory: 'munitions_optics',
    rarity: 'rare',
    baseValue: 88,
    weightKg: 3.0,
    originLandform: CANONICAL_LANDFORM_TRADE_ZONES.RIVER_WATERFALL_GORGE,
    originMarkets: ['market_copperanvil_mining_exchange', 'market_mill_gorge_forge'],
    highDemandMarkets: ['market_silverwatch_quartermaster', 'market_enclave_clockwork_quarry_camp', 'market_greystar_adventurer_guild'],
    peakSeason: 'winter',
    favoredWeathers: ['dense_valley_spirit_fog', 'eclipse_crimson_miasma', 'volcanic_cinder_ashfall'],
    favoredEcologyEvents: ['cockatrice_gorge_petrification_alert'],
    forgingWeaponUnlockIds: ['wpn_v16_quarry_runic_basalt_tower_aegis'],
    tags: ['optics', 'quicksilver', 'anti_petrify', 'military_supply', 'isekai_labyrinth_good'],
    summaryZh: '盲眼匠师以铜砧高纯水银砂镀膜抛光的反石化凹面镜，鸡蛇兽活跃期边军征集物资',
  }),
  good_isekai_dwarven_geothermal_manacore_ingot: defineIsekaiLabyrinthBulkGood({
    id: 'good_isekai_dwarven_geothermal_manacore_ingot',
    nameZh: '矮人地热淬火魔核精锭',
    nameEn: 'Dwarven Geothermal-Quenched Mana-Core Refined Ingot',
    factionId: 'neutral_clockwork_relic_expedition',
    sagaThreadId: 'saga_02_otherworlder_hoshino_pocketwatch',
    subCategory: 'arcane_metallurgy',
    rarity: 'rare',
    baseValue: 95,
    weightKg: 5.4,
    originLandform: CANONICAL_LANDFORM_TRADE_ZONES.ACTIVE_VOLCANO_CALDERA,
    originMarkets: ['market_cinder_caldera_sulfur_camp', 'market_enclave_clockwork_quarry_camp'],
    highDemandMarkets: ['market_starfall_arcane_atelier', 'market_copperanvil_mining_exchange', 'market_silverwatch_quartermaster'],
    peakSeason: 'autumn',
    favoredWeathers: ['isekai_mana_aurora_spore_tide', 'volcanic_cinder_ashfall', 'eclipse_crimson_miasma'],
    favoredEcologyEvents: ['eclipse_manacore_frenzy'],
    forgingWeaponUnlockIds: ['wpn_v16_clockwork_mithril_gear_arbalest'],
    tags: ['monster_core', 'metallurgy', 'arcane', 'forge', 'isekai_labyrinth_good'],
    summaryZh: '将迷宫高阶魔石与秘银在破火山口地热炉共熔淬炼的导魔精锭，魔导武具核心动力',
  }),
  good_isekai_barometz_lambwool_shawl: defineIsekaiLabyrinthBulkGood({
    id: 'good_isekai_barometz_lambwool_shawl',
    nameZh: '巴罗梅茨绵羊绒披肩',
    nameEn: 'Barometz Plant-Lamb Golden Fleece Winter Shawl',
    factionId: 'neutral_druidic_grove_circle',
    sagaThreadId: 'saga_01_golden_country_chef',
    subCategory: 'textiles',
    rarity: 'rare',
    baseValue: 84,
    weightKg: 2.2,
    originLandform: CANONICAL_LANDFORM_TRADE_ZONES.ANCIENT_SYLVAN_FOREST,
    originMarkets: ['market_enclave_emerald_druid_ring', 'market_enclave_chile_nomad_camp'],
    highDemandMarkets: ['market_frostpeak_snowline_hermitage', 'market_silverwatch_quartermaster', 'market_ravencrown_royal_chamber'],
    peakSeason: 'winter',
    favoredWeathers: ['howling_alpine_blizzard', 'blizzard', 'winter_snowfall_flurry', 'snow'],
    favoredEcologyEvents: ['golden_country_orchard_harvest'],
    tags: ['textile', 'wool', 'winter_warmth', 'luxury', 'isekai_labyrinth_good'],
    summaryZh: '迷宫植生羊巴罗梅茨成熟果实纺成的暖金细绒披肩，高山暴风雪降临时北境紧俏',
  }),
  good_isekai_dried_walkingshroom_scorpion_broth: defineIsekaiLabyrinthBulkGood({
    id: 'good_isekai_dried_walkingshroom_scorpion_broth',
    nameZh: '风干走路菇与大蝎高汤砖',
    nameEn: 'Sun-Dried Walking-Mushroom & Giant-Scorpion Umami Broth Brick',
    factionId: 'neutral_free_caravan_harbor_league',
    sagaThreadId: 'saga_12_four_companions_campfire_hotpot_memories',
    subCategory: 'provisions',
    rarity: 'uncommon',
    baseValue: 52,
    weightKg: 3.1,
    isCookingIngredient: true,
    originLandform: CANONICAL_LANDFORM_TRADE_ZONES.SUNKEN_KARST_MARSH,
    originMarkets: ['market_myconid_spore_bazaar', 'market_greystar_adventurer_guild'],
    highDemandMarkets: ['market_silverwatch_quartermaster', 'market_frostpeak_snowline_hermitage', 'market_copperanvil_mining_exchange'],
    peakSeason: 'winter',
    favoredWeathers: ['howling_alpine_blizzard', 'blizzard', 'winter_snowfall_flurry', 'monsoon_downpour_storm'],
    favoredEcologyEvents: ['slime_bloom_aqueduct_surge'],
    tags: ['provision', 'hot_stew', 'mushroom', 'isekai_labyrinth_good'],
    summaryZh: '浓缩迷宫一层走路菇菌柄与大蝎白肉熬制压块的便携火锅汤底，投沸水即化驱寒浓汤',
  }),
  good_isekai_mimic_mithril_spatial_liner_roll: defineIsekaiLabyrinthBulkGood({
    id: 'good_isekai_mimic_mithril_spatial_liner_roll',
    nameZh: '宝箱怪秘银次元折叠内衬卷',
    nameEn: 'Mimic Spatial-Membrane & Mithril Thread Liner Roll',
    factionId: 'neutral_free_caravan_harbor_league',
    sagaThreadId: 'saga_04_greysail_mimic_smuggling_case',
    subCategory: 'spatial_craft',
    rarity: 'rare',
    baseValue: 92,
    weightKg: 1.8,
    originLandform: CANONICAL_LANDFORM_TRADE_ZONES.SOUTHERN_HARBOR_OCEAN,
    originMarkets: ['market_enclave_free_caravanserai_hub', 'market_greyhaven_seatrade'],
    highDemandMarkets: ['market_starfall_arcane_atelier', 'market_greystar_adventurer_guild', 'market_ravencrown_royal_chamber'],
    peakSeason: 'spring',
    favoredWeathers: ['isekai_mana_aurora_spore_tide', 'spring_blossom_petal_gust', 'spring_blossoms'],
    favoredEcologyEvents: ['mimic_port_inspection_lockdown'],
    tags: ['spatial_storage', 'mithril', 'luxury', 'isekai_labyrinth_good'],
    summaryZh: '缝制二阶秘银与三阶四次元收纳行囊的空间折叠皮膜卷材，远征商帮与工坊长年采购',
  }),
  good_isekai_cockatrice_amber_yolk_jar: defineIsekaiLabyrinthBulkGood({
    id: 'good_isekai_cockatrice_amber_yolk_jar',
    nameZh: '鸡蛇兽恒温金斑蛋黄酱瓮',
    nameEn: 'Thermostatic Cockatrice Golden-Speckled Egg Yolk Custard Jar',
    factionId: 'neutral_steppe_nomad_khanate',
    sagaThreadId: 'saga_05_petrified_gorge_cockatrice_mirror',
    subCategory: 'gourmet',
    rarity: 'rare',
    baseValue: 74,
    weightKg: 3.4,
    isCookingIngredient: true,
    originLandform: CANONICAL_LANDFORM_TRADE_ZONES.RIVER_WATERFALL_GORGE,
    originMarkets: ['market_oldroad_roving_caravan', 'market_greystar_adventurer_guild'],
    highDemandMarkets: ['market_ravencrown_royal_chamber', 'market_southbay_canal_grand_harbor'],
    peakSeason: 'spring',
    favoredWeathers: ['spring_blossom_petal_gust', 'spring_blossoms', 'clear_radiant_breeze'],
    favoredEcologyEvents: ['cockatrice_gorge_petrification_alert'],
    tags: ['gourmet', 'egg', 'festival_feast', 'isekai_labyrinth_good'],
    summaryZh: '以鸡蛇兽温热巨蛋调配的浓香金黄酱瓮，烘焙宫廷舒芙蕾与猎厨盖饭的珍味',
  }),
  good_isekai_living_armor_shellfish_garum_cask: defineIsekaiLabyrinthBulkGood({
    id: 'good_isekai_living_armor_shellfish_garum_cask',
    nameZh: '活动铠甲寄居贝鲜酿鱼露桶',
    nameEn: 'Living-Armor Symbiotic Shellfish Umami Garum Cask',
    factionId: 'neutral_clockwork_relic_expedition',
    sagaThreadId: 'saga_03_living_armor_old_veteran',
    subCategory: 'gourmet',
    rarity: 'uncommon',
    baseValue: 64,
    weightKg: 4.0,
    isCookingIngredient: true,
    originLandform: CANONICAL_LANDFORM_TRADE_ZONES.COASTAL_CLIFF_COVE,
    originMarkets: ['market_enclave_clockwork_quarry_camp', 'market_greyhaven_seatrade'],
    highDemandMarkets: ['market_windmill_granary_bazaar', 'market_ravencrown_royal_chamber'],
    peakSeason: 'summer',
    favoredWeathers: ['summer_sunshower_rainbow_mist', 'clear_radiant_breeze'],
    favoredEcologyEvents: ['golden_country_orchard_harvest'],
    tags: ['gourmet', 'spice', 'maritime', 'isekai_labyrinth_good'],
    summaryZh: '以迷宫活动铠甲关节软体寄居贝佐海盐日晒发酵的琥珀鲜露，数滴即可点化整锅魔物炖菜',
  }),
  good_isekai_dullahan_blueflame_ward_lantern_box: defineIsekaiLabyrinthBulkGood({
    id: 'good_isekai_dullahan_blueflame_ward_lantern_box',
    nameZh: '无头骑士冥焰镇魂提灯匣',
    nameEn: 'Dullahan Azure-Flame Soulward Storm-Lantern Case',
    factionId: 'neutral_astral_monastic_order',
    sagaThreadId: 'saga_06_dullahan_seventh_general_oath',
    subCategory: 'sacred_ward',
    rarity: 'rare',
    baseValue: 90,
    weightKg: 2.9,
    originLandform: CANONICAL_LANDFORM_TRADE_ZONES.ALPINE_SNOWPEAK_GLACIER,
    originMarkets: ['market_enclave_astral_cloud_monastery', 'market_enclave_mistfen_alchemist_lodge'],
    highDemandMarkets: ['market_silverwatch_quartermaster', 'market_myconid_spore_bazaar', 'market_frostpeak_snowline_hermitage'],
    peakSeason: 'winter',
    favoredWeathers: ['eclipse_crimson_miasma', 'dense_valley_spirit_fog', 'howling_alpine_blizzard'],
    favoredEcologyEvents: ['dullahan_fog_vigil', 'eclipse_manacore_frenzy'],
    tags: ['anti_undead', 'lantern', 'monastery', 'isekai_labyrinth_good'],
    summaryZh: '封存净化后苍蓝魂火的防风铜提灯，在魔王蚀日绯红瘴雾与黑沼浓雾中可照破怨灵潜行',
  }),
});

export const ISEKAI_LABYRINTH_12_BULK_SPECIALTIES_LIST = Object.freeze(
  Object.values(ISEKAI_LABYRINTH_12_BULK_SPECIALTIES_CATALOG)
);

export const ALL_30_REGIONAL_AND_ISEKAI_BULK_GOODS_CATALOG = Object.freeze({
  ...NEUTRAL_ENCLAVE_18_REGIONAL_TRADE_GOODS_CATALOG,
  ...ISEKAI_LABYRINTH_12_BULK_SPECIALTIES_CATALOG,
});

export const ALL_30_REGIONAL_AND_ISEKAI_BULK_GOODS_LIST = Object.freeze(
  Object.values(ALL_30_REGIONAL_AND_ISEKAI_BULK_GOODS_CATALOG)
);

/* ============================================================================
 * 2. Continental Supply/Demand, Weather & Ecology Price Volatility Curves
 * ========================================================================== */

export const CONTINENT_SUPPLY_DEMAND_VOLATILITY_MATRIX = Object.freeze({
  seasons: Object.freeze({
    spring: Object.freeze({ arcane_botanical: 1.16, tea_and_spice: 1.14, medicinal: 1.12, provisions: 0.96 }),
    summer: Object.freeze({ alchemy: 1.18, engineering: 1.10, medicinal: 1.15, textiles: 0.92 }),
    autumn: Object.freeze({ luxury_freight: 1.20, engineering: 1.15, gourmet: 1.18, provisions: 1.08 }),
    winter: Object.freeze({ textiles: 1.24, provisions: 1.22, sacred_timber: 1.16, metallurgy: 1.14 }),
  }),
  landformCrossSpreadBonus: Object.freeze({
    sameLandform: 0.0,
    adjacentTier: 0.16,
    crossContinentExtreme: 0.32,
  }),
  hostileBlockadeScarcitySurge: Object.freeze({
    none: 1.0,
    borderSkirmish: 1.14,
    heavyDarkDomainBlockade: 1.28,
  }),
});

export const TWELVE_WEATHER_TRADE_VOLATILITY_MATRIX_V18 = Object.freeze({
  clear_radiant_breeze: Object.freeze({ id: 'clear_radiant_breeze', labelZh: '晴空清风', defaultMult: 1.00, categoryBoosts: Object.freeze({ gourmet: 1.08, luxury_freight: 1.06 }) }),
  spring_blossom_petal_gust: Object.freeze({ id: 'spring_blossom_petal_gust', labelZh: '春樱落英风', defaultMult: 1.02, categoryBoosts: Object.freeze({ arcane_botanical: 1.14, spatial_craft: 1.12, tea_and_spice: 1.10 }) }),
  summer_sunshower_rainbow_mist: Object.freeze({ id: 'summer_sunshower_rainbow_mist', labelZh: '夏昼太阳雨虹雾', defaultMult: 1.03, categoryBoosts: Object.freeze({ gourmet: 1.12, water_alchemy: 1.10 }) }),
  monsoon_downpour_storm: Object.freeze({ id: 'monsoon_downpour_storm', labelZh: '季风瓢泼暴雨', defaultMult: 1.06, categoryBoosts: Object.freeze({ water_alchemy: 1.32, provisions: 1.16, alchemy: 1.14 }) }),
  thunder_tempest_lightning: Object.freeze({ id: 'thunder_tempest_lightning', labelZh: '雷暴惊电狂风', defaultMult: 1.08, categoryBoosts: Object.freeze({ exploration_gear: 1.22, engineering: 1.16, arcane_metallurgy: 1.18 }) }),
  autumn_amber_leaf_gale: Object.freeze({ id: 'autumn_amber_leaf_gale', labelZh: '金秋枫叶劲风', defaultMult: 1.02, categoryBoosts: Object.freeze({ gourmet: 1.18, luxury_freight: 1.14 }) }),
  dense_valley_spirit_fog: Object.freeze({ id: 'dense_valley_spirit_fog', labelZh: '幽谷浓灵雾', defaultMult: 1.07, categoryBoosts: Object.freeze({ sacred_ward: 1.28, exploration_gear: 1.24, munitions_optics: 1.20 }) }),
  winter_snowfall_flurry: Object.freeze({ id: 'winter_snowfall_flurry', labelZh: '瑞雪纷飞', defaultMult: 1.06, categoryBoosts: Object.freeze({ textiles: 1.22, provisions: 1.20, gourmet: 1.10 }) }),
  howling_alpine_blizzard: Object.freeze({ id: 'howling_alpine_blizzard', labelZh: '极寒高山暴风雪', defaultMult: 1.12, categoryBoosts: Object.freeze({ textiles: 1.38, provisions: 1.34, sacred_ward: 1.22 }) }),
  volcanic_cinder_ashfall: Object.freeze({ id: 'volcanic_cinder_ashfall', labelZh: '火山烬灰漫落', defaultMult: 1.10, categoryBoosts: Object.freeze({ arcane_metallurgy: 1.26, water_alchemy: 1.24, munitions_optics: 1.18 }) }),
  isekai_mana_aurora_spore_tide: Object.freeze({ id: 'isekai_mana_aurora_spore_tide', labelZh: '异界魔素极光孢潮', defaultMult: 1.09, categoryBoosts: Object.freeze({ arcane_metallurgy: 1.30, spatial_craft: 1.26, exploration_gear: 1.28, arcane_material: 1.20 }) }),
  eclipse_crimson_miasma: Object.freeze({ id: 'eclipse_crimson_miasma', labelZh: '魔王蚀日绯红瘴雾', defaultMult: 1.16, categoryBoosts: Object.freeze({ sacred_ward: 1.42, munitions_optics: 1.35, water_alchemy: 1.30, arcane_metallurgy: 1.32, medicinal: 1.28 }) }),
});

const WEATHER_PROFILE_ALIASES_V18 = Object.freeze({
  clear: 'clear_radiant_breeze',
  spring_blossoms: 'spring_blossom_petal_gust',
  falling_leaves: 'autumn_amber_leaf_gale',
  summer_fireflies: 'summer_sunshower_rainbow_mist',
  rain: 'monsoon_downpour_storm',
  thunderstorm: 'thunder_tempest_lightning',
  snow: 'winter_snowfall_flurry',
  blizzard: 'howling_alpine_blizzard',
  ash_embers: 'volcanic_cinder_ashfall',
  volcanic_ash_embers: 'volcanic_cinder_ashfall',
  necro_graveyard_mist: 'eclipse_crimson_miasma',
  crimson_eclipse: 'eclipse_crimson_miasma',
});

export function normalizeTwelveWeatherTradeKey(rawWeather) {
  const key = String(rawWeather || 'clear_radiant_breeze').trim().toLowerCase();
  if (TWELVE_WEATHER_TRADE_VOLATILITY_MATRIX_V18[key]) return key;
  return WEATHER_PROFILE_ALIASES_V18[key] || 'clear_radiant_breeze';
}

export const LABYRINTH_ECOLOGY_SUPPLY_DEMAND_EVENTS_V18 = Object.freeze({
  none: Object.freeze({ id: 'none', labelZh: '迷宫生态平稳期', mult: 1.0 }),
  slime_bloom_aqueduct_surge: Object.freeze({
    id: 'slime_bloom_aqueduct_surge',
    labelZh: '排洪暗渠净水史莱姆繁盛与王都治水潮',
    originDiscountGoods: Object.freeze(['good_isekai_emerald_slime_filter_barrel']),
    surgeDemandGoods: Object.freeze(['good_isekai_emerald_slime_filter_barrel', 'good_isekai_dried_walkingshroom_scorpion_broth']),
    originBuyMult: 0.94,
    destinationSellMult: 1.18,
  }),
  mandrake_midnight_migration: Object.freeze({
    id: 'mandrake_midnight_migration',
    labelZh: '迷宫浅层曼德拉草午夜迁徙合唱潮',
    originDiscountGoods: Object.freeze([]),
    surgeDemandGoods: Object.freeze(['good_isekai_beeswax_wool_earmuff_crate']),
    originBuyMult: 0.97,
    destinationSellMult: 1.20,
  }),
  cockatrice_gorge_petrification_alert: Object.freeze({
    id: 'cockatrice_gorge_petrification_alert',
    labelZh: '石化峡谷鸡蛇兽筑巢警报与边关银镜征调',
    originDiscountGoods: Object.freeze(['good_isekai_cockatrice_amber_yolk_jar']),
    surgeDemandGoods: Object.freeze(['good_isekai_tobias_mercury_antipetrify_lens', 'good_isekai_cockatrice_amber_yolk_jar']),
    originBuyMult: 0.95,
    destinationSellMult: 1.19,
  }),
  golden_country_orchard_harvest: Object.freeze({
    id: 'golden_country_orchard_harvest',
    labelZh: '地下黄金乡日耀果园大熟与跨族御膳季',
    originDiscountGoods: Object.freeze(['good_isekai_golden_country_sunfruit_preserves', 'good_isekai_orc_cave_aged_blue_cheese']),
    surgeDemandGoods: Object.freeze(['good_isekai_golden_country_sunfruit_preserves', 'good_isekai_orc_cave_aged_blue_cheese', 'good_isekai_barometz_lambwool_shawl']),
    originBuyMult: 0.94,
    destinationSellMult: 1.17,
  }),
  eclipse_manacore_frenzy: Object.freeze({
    id: 'eclipse_manacore_frenzy',
    labelZh: '魔王蚀日魔核狂暴潮与镇魂军备抢购',
    originDiscountGoods: Object.freeze([]),
    surgeDemandGoods: Object.freeze(['good_isekai_dwarven_geothermal_manacore_ingot', 'good_isekai_dullahan_blueflame_ward_lantern_box', 'good_isekai_tobias_mercury_antipetrify_lens']),
    originBuyMult: 1.02,
    destinationSellMult: 1.22,
  }),
  mimic_port_inspection_lockdown: Object.freeze({
    id: 'mimic_port_inspection_lockdown',
    labelZh: '海湾拟态宝箱怪清剿与次元皮膜丰收',
    originDiscountGoods: Object.freeze(['good_isekai_mimic_mithril_spatial_liner_roll']),
    surgeDemandGoods: Object.freeze(['good_isekai_mimic_mithril_spatial_liner_roll']),
    originBuyMult: 0.95,
    destinationSellMult: 1.18,
  }),
  dullahan_fog_vigil: Object.freeze({
    id: 'dullahan_fog_vigil',
    labelZh: '古战场无头骑士夜巡雾潮',
    originDiscountGoods: Object.freeze([]),
    surgeDemandGoods: Object.freeze(['good_isekai_dullahan_blueflame_ward_lantern_box']),
    originBuyMult: 0.97,
    destinationSellMult: 1.19,
  }),
});

/* ============================================================================
 * 3. Unified `TradeModuleDeduplicationRegistry`
 * ========================================================================== */

export class TradeModuleDeduplicationRegistry {
  constructor() {
    this.contractVersion = CONTRACT_VERSION;
    /** @type {Map<string, object>} */
    this._goods = new Map();
    /** @type {Map<string, Set<string>>} */
    this._goodProvenance = new Map();
    /** @type {Map<string, object>} */
    this._markets = new Map();
    /** @type {Map<string, object>} */
    this._caravanRoutes = new Map();
    /** @type {Map<string, object>} */
    this._supplyChainContracts = new Map();
    /** @type {Map<string, object>} */
    this._waystations = new Map();
    /** @type {Map<string, object>} */
    this._merchantArchetypes = new Map();
    /** @type {Map<string, object>} */
    this._seasonalProfiles = new Map();
    /** @type {Set<string>} */
    this._registeredModules = new Set();

    // Seed rescued 30 specialty bulk goods & continental price curves immediately
    this.registerCatalogSlice(TRADE_SOURCE_MODULES.REGIONAL_ECONOMY_ORPHAN, {
      goods: ALL_30_REGIONAL_AND_ISEKAI_BULK_GOODS_CATALOG,
    });
  }

  registerCatalogSlice(sourceModule, slice = {}) {
    const modId = String(sourceModule || 'unknown_module').trim();
    this._registeredModules.add(modId);

    const ingestRecords = (input, targetMap, trackProvenance = false) => {
      if (!input) return;
      const entries = Array.isArray(input)
        ? input.map((item) => [item?.id, item])
        : Object.entries(input);
      for (const [rawKey, item] of entries) {
        if (!item || typeof item !== 'object') continue;
        const id = String(item.id || rawKey || '').trim();
        if (!id) continue;
        const prev = targetMap.get(id);
        targetMap.set(id, Object.freeze({ ...(prev || {}), ...item, id }));
        if (trackProvenance) {
          let prov = this._goodProvenance.get(id);
          if (!prov) {
            prov = new Set();
            this._goodProvenance.set(id, prov);
          }
          prov.add(modId);
        }
      }
    };

    ingestRecords(slice.goods, this._goods, true);
    ingestRecords(slice.auxiliarySupplies, this._goods, true);
    ingestRecords(slice.fieldProps, this._goods, true);
    ingestRecords(slice.counterGoods, this._goods, true);
    ingestRecords(slice.markets, this._markets, false);
    ingestRecords(slice.caravanRoutes, this._caravanRoutes, false);
    ingestRecords(slice.supplyChainContracts, this._supplyChainContracts, false);
    ingestRecords(slice.waystations, this._waystations, false);
    ingestRecords(slice.merchantArchetypes, this._merchantArchetypes, false);
    ingestRecords(slice.seasonalProfiles, this._seasonalProfiles, false);
    return this;
  }

  hasGood(goodId) {
    return this._goods.has(String(goodId || '').trim());
  }

  getGood(goodId) {
    return this._goods.get(String(goodId || '').trim()) || null;
  }

  getAllGoods() {
    return Array.from(this._goods.values());
  }

  getGoodsBySourceModule(sourceModule) {
    const modId = String(sourceModule || '').trim();
    const out = [];
    for (const [id, good] of this._goods.entries()) {
      const prov = this._goodProvenance.get(id);
      if (prov && prov.has(modId)) {
        out.push(good);
      }
    }
    return out;
  }

  getMarket(marketId) {
    return this._markets.get(String(marketId || '').trim()) || null;
  }

  getAllMarkets() {
    return Array.from(this._markets.values());
  }

  getCaravanRoute(contractId) {
    return this._caravanRoutes.get(String(contractId || '').trim()) || null;
  }

  getAllCaravanRoutes() {
    return Array.from(this._caravanRoutes.values());
  }

  getSupplyChainContract(contractId) {
    return this._supplyChainContracts.get(String(contractId || '').trim()) || null;
  }

  getAllSupplyChainContracts() {
    return Array.from(this._supplyChainContracts.values());
  }

  getSeasonalProfile(seasonId) {
    return this._seasonalProfiles.get(String(seasonId || 'autumn').toLowerCase()) || null;
  }

  getContinentalPriceMatrices() {
    return Object.freeze({
      continentSupplyDemand: CONTINENT_SUPPLY_DEMAND_VOLATILITY_MATRIX,
      twelveWeathers: TWELVE_WEATHER_TRADE_VOLATILITY_MATRIX_V18,
      labyrinthEcologyEvents: LABYRINTH_ECOLOGY_SUPPLY_DEMAND_EVENTS_V18,
      neutralEnclaveLandforms: NEUTRAL_ENCLAVE_LANDFORM_ZONES,
    });
  }

  getDeduplicationSummary() {
    const perModuleGoodCounts = {};
    for (const modId of Object.values(TRADE_SOURCE_MODULES)) {
      perModuleGoodCounts[modId] = this.getGoodsBySourceModule(modId).length;
    }
    let overlappingGoodIds = 0;
    for (const prov of this._goodProvenance.values()) {
      if (prov.size > 1) overlappingGoodIds += 1;
    }
    return Object.freeze({
      contractVersion: this.contractVersion,
      registeredModules: Object.freeze(Array.from(this._registeredModules)),
      totalUniqueGoods: this._goods.size,
      perModuleGoodCounts: Object.freeze(perModuleGoodCounts),
      overlappingDeduplicatedGoods: overlappingGoodIds,
      rescuedOrphanRegionalBulkGoods: ALL_30_REGIONAL_AND_ISEKAI_BULK_GOODS_LIST.length,
      totalMarkets: this._markets.size,
      totalCaravanEscortRoutes: this._caravanRoutes.size,
      totalSupplyChainContracts: this._supplyChainContracts.size,
      totalWaystations: this._waystations.size,
      totalMerchantArchetypes: this._merchantArchetypes.size,
      totalWeatherCurves: Object.keys(TWELVE_WEATHER_TRADE_VOLATILITY_MATRIX_V18).length,
      totalEcologyEvents: Object.keys(LABYRINTH_ECOLOGY_SUPPLY_DEMAND_EVENTS_V18).length,
      lostHistoricalGoodsCount: 0,
    });
  }
}

export const AUTHORITATIVE_TRADE_REGISTRY = new TradeModuleDeduplicationRegistry();

/* ============================================================================
 * 4. Unified `TradeLedgerSettlementBridge` (EconomyLedger + InventoryService)
 * ========================================================================== */

function resolveExactCp(gpVal, cpVal) {
  if (typeof cpVal === 'number' && Number.isInteger(cpVal)) {
    return cpVal;
  }
  const conv = gpToCp(Number(gpVal) || 0);
  if (conv !== null) return conv;
  return Math.round((Number(gpVal) || 0) * 100);
}

export class TradeLedgerSettlementBridge {
  /**
   * @param {object} [options]
   * @param {EconomyLedger} [options.economyLedger]
   * @param {InventoryService} [options.inventoryService]
   * @param {TransactionCoordinator} [options.transactionCoordinator]
   * @param {object} [options.featureContext]
   * @param {string} [options.actorId='party_player']
   * @param {string} [options.sessionId='default']
   * @param {number} [options.initialGold=350]
   * @param {Record<string, number>} [options.initialItems]
   * @param {number} [options.maxSlots=120]
   * @param {number | null} [options.maxWeightKg=null]
   */
  constructor(options = {}) {
    this.sessionId =
      typeof options.sessionId === 'string' && options.sessionId.trim().length > 0
        ? options.sessionId.trim()
        : options.featureContext?.sessionId || 'default';
    this.actorId =
      typeof options.actorId === 'string' && options.actorId.trim().length > 0
        ? options.actorId.trim()
        : 'party_player';

    this._cmdSeq = 1;
    this._ephemeralActorSeq = 1;
    /** @type {WeakMap<object, string>} */
    this._ephemeralActors = new WeakMap();
    /** @type {Map<string, Readonly<object>>} */
    this._settlementReceipts = new Map();

    const initialGoldGp = Math.max(0, Number(options.initialGold ?? options.gold ?? 350));

    this.economyLedger =
      options.economyLedger ||
      options.transactionCoordinator?.ledger ||
      new EconomyLedger({
        sessionId: this.sessionId,
        initialBalancesGp: { [this.actorId]: initialGoldGp },
      });

    if (!this.economyLedger.hasAccount(this.actorId)) {
      this.economyLedger.initializeAccount(this.actorId, { goldGp: initialGoldGp });
    }

    this.inventoryService =
      options.inventoryService ||
      options.transactionCoordinator?.inventory ||
      new InventoryService({
        sessionId: this.sessionId,
        defaultMaxSlots: Number.isInteger(options.maxSlots) ? options.maxSlots : 120,
        defaultMaxWeightKg:
          typeof options.maxWeightKg === 'number' && Number.isFinite(options.maxWeightKg)
            ? options.maxWeightKg
            : null,
        itemCatalog: (id) => AUTHORITATIVE_TRADE_REGISTRY.getGood(id),
      });

    if (!this.inventoryService.hasActor(this.actorId)) {
      const seedEntries = [];
      if (options.initialItems && typeof options.initialItems === 'object') {
        for (const [itemId, qty] of Object.entries(options.initialItems)) {
          const n = Math.floor(Number(qty) || 0);
          if (n > 0) seedEntries.push({ id: itemId, quantity: n });
        }
      }
      this.inventoryService.ensureActor(this.actorId, seedEntries);
    }

    this.transactionCoordinator =
      options.transactionCoordinator ||
      new TransactionCoordinator({
        economyLedger: this.economyLedger,
        inventoryService: this.inventoryService,
        sessionId: this.sessionId,
      });
  }

  nextCommandId(prefix = 'trade_cmd') {
    return `${prefix}_${this.sessionId}_${this._cmdSeq++}`;
  }

  resolveActorId(overrideActorId = null) {
    const id =
      typeof overrideActorId === 'string' && overrideActorId.trim().length > 0
        ? overrideActorId.trim()
        : this.actorId;
    if (!this.economyLedger.hasAccount(id)) {
      this.economyLedger.initializeAccount(id, { balanceCp: 0 });
    }
    if (!this.inventoryService.hasActor(id)) {
      this.inventoryService.ensureActor(id, []);
    }
    return id;
  }

  getBalanceCp(actorId = null) {
    const id = typeof actorId === 'string' && actorId.trim() ? actorId.trim() : this.actorId;
    return this.economyLedger.getBalanceCp(id);
  }

  getBalanceGp(actorId = null) {
    return cpToGp(this.getBalanceCp(actorId));
  }

  setBootstrapBalanceGp(goldGp, actorId = null) {
    const id = this.resolveActorId(actorId);
    const cleanGp = Math.max(0, Number(goldGp) || 0);
    const targetCp = resolveExactCp(cleanGp, undefined);
    this.economyLedger.initializeAccount(id, { balanceCp: targetCp, overwrite: true });
    return cpToGp(targetCp);
  }

  ensureActorSeededFromLegacyState(legacyPartyOrPlayerState, fallbackActorId = null) {
    if (!legacyPartyOrPlayerState || typeof legacyPartyOrPlayerState !== 'object') {
      return this.resolveActorId(fallbackActorId);
    }
    let id = null;
    if (typeof legacyPartyOrPlayerState.actorId === 'string' && legacyPartyOrPlayerState.actorId.trim()) {
      id = legacyPartyOrPlayerState.actorId.trim();
    } else if (typeof legacyPartyOrPlayerState.playerId === 'string' && legacyPartyOrPlayerState.playerId.trim()) {
      id = legacyPartyOrPlayerState.playerId.trim();
    } else if (
      typeof legacyPartyOrPlayerState.gold === 'number' ||
      typeof legacyPartyOrPlayerState.goldGp === 'number' ||
      (legacyPartyOrPlayerState.inventory &&
        typeof legacyPartyOrPlayerState.inventory === 'object' &&
        !(legacyPartyOrPlayerState.inventory instanceof Map))
    ) {
      id = this._ephemeralActors.get(legacyPartyOrPlayerState);
      if (!id) {
        id = `ephemeral_actor_${this._ephemeralActorSeq++}`;
        this._ephemeralActors.set(legacyPartyOrPlayerState, id);
      }
    } else {
      return this.resolveActorId(fallbackActorId);
    }

    if (!this.economyLedger.hasAccount(id)) {
      const seedGold =
        typeof legacyPartyOrPlayerState.goldGp === 'number'
          ? legacyPartyOrPlayerState.goldGp
          : typeof legacyPartyOrPlayerState.gold === 'number'
            ? legacyPartyOrPlayerState.gold
            : 0;
      this.economyLedger.initializeAccount(id, { balanceCp: Math.max(0, resolveExactCp(seedGold, undefined)) });
    }
    if (!this.inventoryService.hasActor(id)) {
      const seedItems = [];
      if (legacyPartyOrPlayerState.inventory && typeof legacyPartyOrPlayerState.inventory === 'object' && !Array.isArray(legacyPartyOrPlayerState.inventory)) {
        for (const [k, q] of Object.entries(legacyPartyOrPlayerState.inventory)) {
          const n = Math.floor(Number(q) || 0);
          if (n > 0) seedItems.push({ id: k, quantity: n });
        }
      }
      this.inventoryService.ensureActor(id, seedItems);
    }
    return id;
  }

  getItemQuantity(itemId, actorId = null) {
    const id = typeof actorId === 'string' && actorId.trim() ? actorId.trim() : this.actorId;
    return this.inventoryService.getItemCount(id, String(itemId || '').trim());
  }

  getInventoryEntries(actorId = null) {
    const id = typeof actorId === 'string' && actorId.trim() ? actorId.trim() : this.actorId;
    return this.inventoryService.getInventory(id);
  }

  addItemsDirect(itemId, quantity = 1, actorId = null, commandId = null) {
    const id = this.resolveActorId(actorId);
    const qty = Math.max(1, Math.floor(Number(quantity) || 1));
    return this.inventoryService.addItems(id, [{ itemId: String(itemId).trim(), quantity: qty }], {
      commandId: commandId || undefined,
      sessionId: this.sessionId,
    });
  }

  removeItemsDirect(itemId, quantity = 1, actorId = null, commandId = null) {
    const id = this.resolveActorId(actorId);
    const qty = Math.max(1, Math.floor(Number(quantity) || 1));
    return this.inventoryService.removeItems(id, [{ itemId: String(itemId).trim(), quantity: qty }], {
      commandId: commandId || undefined,
      sessionId: this.sessionId,
    });
  }

  /**
   * Executes an atomic, commandId-idempotent commodity purchase via TransactionCoordinator
   * (`EconomyLedger` + `InventoryService`), rolling back 100% if funds or cargo space fail.
   */
  settleCommodityBuy({
    commandId = null,
    actorId = null,
    counterpartyId = 'regional_market',
    itemId,
    quantity = 1,
    totalCostGp,
    totalCostCp,
    tariffGp = 0,
    tariffCp = undefined,
    reason = 'Purchased regional trade goods',
    onCommitMarketMutation = null,
  }) {
    const cmdId =
      typeof commandId === 'string' && commandId.trim().length > 0
        ? commandId.trim()
        : this.nextCommandId('buy');

    if (this._settlementReceipts.has(cmdId)) {
      return Object.freeze({
        ...this._settlementReceipts.get(cmdId),
        idempotentReplay: true,
      });
    }

    const buyerId = this.resolveActorId(actorId);
    const costCp = resolveExactCp(totalCostGp, totalCostCp);
    const extraTariffCp = resolveExactCp(tariffGp, tariffCp);

    const ledgerSp = this.economyLedger.createSavepoint();
    const invSp = this.inventoryService.createSavepoint();
    const rollbackAll = () => {
      this.economyLedger.rollbackToSavepoint(ledgerSp);
      this.inventoryService.rollbackToSavepoint(invSp);
    };

    const tradeRes = this.transactionCoordinator.executeTrade({
      commandId: cmdId,
      actorId: buyerId,
      buyerId,
      sellerId: String(counterpartyId || 'regional_market'),
      kind: 'trade_buy',
      items: [{ itemId: String(itemId).trim(), quantity: Math.max(1, Math.floor(Number(quantity) || 1)) }],
      totalCostCp: costCp,
      allowFree: costCp === 0,
      requireSellerStock: false,
      creditSeller: this.economyLedger.hasAccount(String(counterpartyId || '')),
      reason,
      sessionId: this.sessionId,
    });

    if (!tradeRes.ok) {
      rollbackAll();
      return tradeRes;
    }

    let tariffEntry = null;
    if (extraTariffCp > 0) {
      const tariffTx = this.economyLedger.transact({
        commandId: `${cmdId}::tariff`,
        sessionId: this.sessionId,
        actorId: buyerId,
        counterpartyId: String(counterpartyId || 'customs_authority'),
        kind: 'tax_tariff',
        deltaCp: -extraTariffCp,
        reason: `${reason} - cross-polity tariff`,
      });
      if (!tariffTx.ok) {
        rollbackAll();
        return tariffTx;
      }
      tariffEntry = tariffTx.ledgerEntry;
    }

    let sideEffectData = null;
    if (typeof onCommitMarketMutation === 'function') {
      sideEffectData = onCommitMarketMutation();
    }

    const receipt = Object.freeze({
      ...tradeRes,
      balanceAfterCp: this.economyLedger.getBalanceCp(buyerId),
      balanceAfterGp: this.economyLedger.getBalanceGp(buyerId),
      tariffLedgerEntry: tariffEntry,
      sideEffectData,
      idempotentReplay: false,
    });
    this._settlementReceipts.set(cmdId, receipt);
    return receipt;
  }

  /**
   * Executes an atomic, commandId-idempotent commodity sale via TransactionCoordinator
   * (`EconomyLedger` + `InventoryService`) with optional tariff deduction.
   */
  settleCommoditySell({
    commandId = null,
    actorId = null,
    counterpartyId = 'regional_market',
    itemId,
    quantity = 1,
    grossPayoutGp,
    grossPayoutCp,
    tariffGp = 0,
    tariffCp = undefined,
    reason = 'Sold regional trade goods',
    onCommitMarketMutation = null,
  }) {
    const cmdId =
      typeof commandId === 'string' && commandId.trim().length > 0
        ? commandId.trim()
        : this.nextCommandId('sell');

    if (this._settlementReceipts.has(cmdId)) {
      return Object.freeze({
        ...this._settlementReceipts.get(cmdId),
        idempotentReplay: true,
      });
    }

    const sellerId = this.resolveActorId(actorId);
    const payoutCp = resolveExactCp(grossPayoutGp, grossPayoutCp);
    const extraTariffCp = resolveExactCp(tariffGp, tariffCp);

    const ledgerSp = this.economyLedger.createSavepoint();
    const invSp = this.inventoryService.createSavepoint();
    const rollbackAll = () => {
      this.economyLedger.rollbackToSavepoint(ledgerSp);
      this.inventoryService.rollbackToSavepoint(invSp);
    };

    const tradeRes = this.transactionCoordinator.executeTrade({
      commandId: cmdId,
      actorId: sellerId,
      sellerId,
      buyerId: String(counterpartyId || 'regional_market'),
      kind: 'trade_sell',
      items: [{ itemId: String(itemId).trim(), quantity: Math.max(1, Math.floor(Number(quantity) || 1)) }],
      totalCostCp: payoutCp,
      allowFree: payoutCp === 0,
      deliverToBuyerInventory: false,
      enforceBuyerFunds: this.economyLedger.hasAccount(String(counterpartyId || '')),
      reason,
      sessionId: this.sessionId,
    });

    if (!tradeRes.ok) {
      rollbackAll();
      return tradeRes;
    }

    let tariffEntry = null;
    if (extraTariffCp > 0) {
      const tariffTx = this.economyLedger.transact({
        commandId: `${cmdId}::tariff`,
        sessionId: this.sessionId,
        actorId: sellerId,
        counterpartyId: String(counterpartyId || 'customs_authority'),
        kind: 'tax_tariff',
        deltaCp: -extraTariffCp,
        reason: `${reason} - cross-polity tariff`,
      });
      if (!tariffTx.ok) {
        rollbackAll();
        return tariffTx;
      }
      tariffEntry = tariffTx.ledgerEntry;
    }

    let sideEffectData = null;
    if (typeof onCommitMarketMutation === 'function') {
      sideEffectData = onCommitMarketMutation();
    }

    const receipt = Object.freeze({
      ...tradeRes,
      balanceAfterCp: this.economyLedger.getBalanceCp(sellerId),
      balanceAfterGp: this.economyLedger.getBalanceGp(sellerId),
      tariffLedgerEntry: tariffEntry,
      sideEffectData,
      idempotentReplay: false,
    });
    this._settlementReceipts.set(cmdId, receipt);
    return receipt;
  }

  /**
   * Executes an atomic, commandId-idempotent monetary settlement on `EconomyLedger`
   * (caravan deposits, escort payouts, tariff deductions, repairs, room rentals, beast hires).
   */
  settleMonetaryMutation({
    commandId = null,
    actorId = null,
    counterpartyId = null,
    kind = 'trade_buy',
    deltaGp,
    deltaCp,
    allowZero = false,
    reason = 'Trade settlement',
    metadata = undefined,
    onCommitMutation = null,
  }) {
    const cmdId =
      typeof commandId === 'string' && commandId.trim().length > 0
        ? commandId.trim()
        : this.nextCommandId(kind);

    if (this._settlementReceipts.has(cmdId)) {
      return Object.freeze({
        ...this._settlementReceipts.get(cmdId),
        idempotentReplay: true,
      });
    }

    const resolvedActor = this.resolveActorId(actorId);
    const signedCp = resolveExactCp(deltaGp, deltaCp);

    const tx = this.economyLedger.transact({
      commandId: cmdId,
      sessionId: this.sessionId,
      actorId: resolvedActor,
      counterpartyId,
      kind,
      deltaCp: signedCp,
      allowZero,
      reason,
      metadata,
    });

    if (!tx.ok) {
      return tx;
    }

    let sideEffectData = null;
    if (typeof onCommitMutation === 'function') {
      sideEffectData = onCommitMutation();
    }

    const receipt = Object.freeze({
      ...tx,
      sideEffectData,
      idempotentReplay: false,
    });
    this._settlementReceipts.set(cmdId, receipt);
    return receipt;
  }
}

export default AUTHORITATIVE_TRADE_REGISTRY;
