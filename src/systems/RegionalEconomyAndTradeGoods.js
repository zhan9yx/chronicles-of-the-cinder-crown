/**
 * src/systems/RegionalEconomyAndTradeGoods.js
 * Chronicles of the Cinder Crown (《烬冠之门》) - V19 Physical On-Site Counter Commerce,
 * Calibrated 3-Tier Anti-Inflation Commodity Pricing (1~4 GP / 3~25 GP / 18~95 GP),
 * Converged Cross-Polity Supply/Demand Matrix (+18% ~ +45% Single-Trip Gross Margin),
 * Finite Merchant Coin Purses, Opaque Hidden-Affinity Perks, and 5,000-Trial Zero-Arbitrage Gatekeeper.
 *
 * Responsibilities:
 *   1. 100% backward-compatible re-export of `SwordCoastTradeAndCaravanSystem.js` (including all 9
 *      `PHYSICAL_MERCHANT_ARCHETYPES`, `verifyOnSiteMerchantInteraction`, and `RegionalTradeAndCaravans.js`).
 *   2. `NEUTRAL_ENCLAVE_18_REGIONAL_TRADE_GOODS_CATALOG` & `ISEKAI_LABYRINTH_12_BULK_SPECIALTIES_CATALOG`:
 *      30 regional bulk commodities calibrated strictly within `18 ~ 95 GP` (`32 ~ 95 GP`), coupled with
 *      blacksmith legendary weapon forging recipes, 12-state dynamic weather, and labyrinth ecology events.
 *   3. `RegionalEconomyAndTradeGoodsSystem`: anti-arbitrage (`effectiveSell <= 0.75 * effectiveBuy`) and
 *      anti-inflation (`+18% ~ +45%` cross-polity single-trip margin + diminishing bulk-dumping returns)
 *      continental economy engine integrated with physical on-site merchants.
 *   4. `auditEconomyZeroArbitrageAndInflation(options)`: 5,000-simulation mathematical & physical gatekeeper.
 *
 * Formatting Invariant: Strictly 0 Unicode Emojis and 0 spaced middle-dots anywhere.
 */

import {
  LANDFORM_TRADE_ZONES,
  REGIONAL_TRADE_MARKETS,
  MARKET_LANDFORM_AND_DEVELOPMENT_INDEX,
  PACK_BEAST_MOUNTAIN_TRADE_BONUSES,
  SwordCoastTradeAndCaravanSystem,
  SIX_NEUTRAL_ENCLAVE_MARKETS,
  SIX_NEUTRAL_FACTION_SPECIALTIES_LIST,
  FIELD_UTILITY_AND_FACTION_PROPS_LIST,
  WAYSTATION_TRANSPORT_BEAST_OFFERS,
  ON_SITE_MERCHANT_MAX_DISTANCE_M,
  SAME_LOCATION_MAX_SELL_TO_BUY_RATIO,
  CROSS_POLITY_MIN_GROSS_MARGIN_RATE,
  CROSS_POLITY_MAX_GROSS_MARGIN_RATE,
  ON_SITE_COUNTER_COMMERCE_GOODS_CATALOG,
  ON_SITE_COUNTER_COMMERCE_GOODS_LIST,
  PHYSICAL_MERCHANT_ARCHETYPES,
  PHYSICAL_MERCHANT_ARCHETYPE_LIST,
  PHYSICAL_MERCHANT_ARCHETYPE_IDS,
  resolveCalibratedItemBaseValue,
  verifyOnSiteMerchantInteraction,
} from './SwordCoastTradeAndCaravanSystem.js';

// Preserve 100% of existing trade, caravan & V19 physical merchant exports
export * from './SwordCoastTradeAndCaravanSystem.js';

function clampNum(v, lo, hi) {
  const n = Number(v);
  if (!Number.isFinite(n)) return lo;
  return n < lo ? lo : n > hi ? hi : n;
}

/* ============================================================================
 * 1. 18 Regional Bulk Commodities of the Six Neutral Enclaves (6 x 3 = 18)
 *    Calibrated Strictly Within V19 Bulk Specialty Band: 18 ~ 95 GP
 * ========================================================================== */

export const NEUTRAL_ENCLAVE_LANDFORM_ZONES = Object.freeze({
  market_enclave_chile_nomad_camp: LANDFORM_TRADE_ZONES.FAULTED_HIGHLAND_PLATEAU,
  market_enclave_emerald_druid_ring: LANDFORM_TRADE_ZONES.ANCIENT_SYLVAN_FOREST,
  market_enclave_astral_cloud_monastery: LANDFORM_TRADE_ZONES.ALPINE_SNOWPEAK_GLACIER,
  market_enclave_mistfen_alchemist_lodge: LANDFORM_TRADE_ZONES.SUNKEN_KARST_MARSH,
  market_enclave_clockwork_quarry_camp: LANDFORM_TRADE_ZONES.FAULTED_HIGHLAND_PLATEAU,
  market_enclave_free_caravanserai_hub: LANDFORM_TRADE_ZONES.ALLUVIAL_CANAL_PLAINS,
});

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

export const NEUTRAL_ENCLAVE_18_REGIONAL_TRADE_GOODS_CATALOG = Object.freeze({
  // ---------------- I. 敕勒苍狼游牧帐邦 (3 Goods) ----------------
  good_nomad_chile_felt_carpet: defineNeutralRegionalGood({
    id: 'good_nomad_chile_felt_carpet',
    nameZh: '敕勒双峰驼绒几何纹毡毯',
    nameEn: 'Chile Bactrian Camel-Fleece Geometric Felt Carpet',
    factionId: 'neutral_chile_nomad_horde',
    subCategory: 'textiles',
    rarity: 'rare',
    baseValue: 78,
    weightKg: 5.2,
    originLandform: LANDFORM_TRADE_ZONES.FAULTED_HIGHLAND_PLATEAU,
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
    originLandform: LANDFORM_TRADE_ZONES.FAULTED_HIGHLAND_PLATEAU,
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
    originLandform: LANDFORM_TRADE_ZONES.FAULTED_HIGHLAND_PLATEAU,
    originMarkets: ['market_enclave_chile_nomad_camp'],
    highDemandMarkets: ['market_enclave_astral_cloud_monastery', 'market_silverwatch_quartermaster'],
    peakSeason: 'winter',
    forgingWeaponUnlockIds: [],
    tags: ['provision', 'cold_resist', 'nomad'],
    summaryZh: '沸水一冲即成御寒浓汤的高原军旅口粮，雪线关隘溢价显著',
  }),

  // ---------------- II. 翡翠古橡德鲁伊环盟 (3 Goods) ----------------
  good_druid_beeswax_amber: defineNeutralRegionalGood({
    id: 'good_druid_beeswax_amber',
    nameZh: '古林野蜂蜡与月泉凝香琥珀',
    nameEn: 'Ancient-Grove Wild Beeswax & Moonwell Amber',
    factionId: 'neutral_emerald_druid_circle',
    subCategory: 'arcane_botanical',
    rarity: 'rare',
    baseValue: 88,
    weightKg: 1.8,
    originLandform: LANDFORM_TRADE_ZONES.ANCIENT_SYLVAN_FOREST,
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
    originLandform: LANDFORM_TRADE_ZONES.ANCIENT_SYLVAN_FOREST,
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
    originLandform: LANDFORM_TRADE_ZONES.ANCIENT_SYLVAN_FOREST,
    originMarkets: ['market_enclave_emerald_druid_ring'],
    highDemandMarkets: ['market_ravencrown_royal_chamber', 'market_greyhaven_seatrade'],
    peakSeason: 'autumn',
    forgingWeaponUnlockIds: [],
    tags: ['culinary', 'mushroom', 'druid'],
    summaryZh: '唯在百年古橡根系共生的奇香夜光松露，王都酒楼宴席紧俏食材',
  }),

  // ---------------- III. 云顶星穹隐修院 (3 Goods) ----------------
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
    originLandform: LANDFORM_TRADE_ZONES.ALPINE_SNOWPEAK_GLACIER,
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
    originLandform: LANDFORM_TRADE_ZONES.ALPINE_SNOWPEAK_GLACIER,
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
    originLandform: LANDFORM_TRADE_ZONES.ALPINE_SNOWPEAK_GLACIER,
    originMarkets: ['market_enclave_astral_cloud_monastery'],
    highDemandMarkets: ['market_sunken_abbey_reliquary', 'market_ravencrown_royal_chamber'],
    peakSeason: 'winter',
    forgingWeaponUnlockIds: ['wpn_v16_frostbone_tuskhorn_soulbell_censer'],
    tags: ['timber', 'incense', 'monastery'],
    summaryZh: '饱蕴高山清冽雷灵气的雪松芯材，焚之可驱散死灵黑雾与寒邪',
  }),

  // ---------------- IV. 草泽炼金药师行社 (3 Goods) ----------------
  good_alchemist_crystal_medicinal_mud: defineNeutralRegionalGood({
    id: 'good_alchemist_crystal_medicinal_mud',
    nameZh: '草泽暖泉晶盐百草药泥瓮',
    nameEn: 'Mistfen Thermal Crystal-Salt Medicinal Mud Jar',
    factionId: 'neutral_fen_alchemist_apothecaries',
    subCategory: 'alchemy',
    rarity: 'uncommon',
    baseValue: 56,
    weightKg: 3.4,
    originLandform: LANDFORM_TRADE_ZONES.SUNKEN_KARST_MARSH,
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
    originLandform: LANDFORM_TRADE_ZONES.SUNKEN_KARST_MARSH,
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
    originLandform: LANDFORM_TRADE_ZONES.SUNKEN_KARST_MARSH,
    originMarkets: ['market_enclave_mistfen_alchemist_lodge'],
    highDemandMarkets: ['market_sunken_abbey_reliquary', 'market_greyhaven_seatrade'],
    peakSeason: 'spring',
    forgingWeaponUnlockIds: [],
    tags: ['antivenom', 'alchemy'],
    summaryZh: '草泽药师无伤提取的大鲵护体凝露，南境水师与讨伐死沼小队刚需良药',
  }),

  // ---------------- V. 秘银发条考古团 (3 Goods) ----------------
  good_clockwork_mithril_gear_assembly: defineNeutralRegionalGood({
    id: 'good_clockwork_mithril_gear_assembly',
    nameZh: '秘银古齿轮与双簧擒纵构件匣',
    nameEn: 'Mithril Ancient Gear & Twin-Spring Escapement Box',
    factionId: 'neutral_mithril_clockwork_expedition',
    subCategory: 'engineering',
    rarity: 'rare',
    baseValue: 92,
    weightKg: 2.6,
    originLandform: LANDFORM_TRADE_ZONES.FAULTED_HIGHLAND_PLATEAU,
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
    originLandform: LANDFORM_TRADE_ZONES.FAULTED_HIGHLAND_PLATEAU,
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
    originLandform: LANDFORM_TRADE_ZONES.FAULTED_HIGHLAND_PLATEAU,
    originMarkets: ['market_enclave_clockwork_quarry_camp'],
    highDemandMarkets: ['market_greyhaven_seatrade', 'market_starfall_arcane_atelier'],
    peakSeason: 'summer',
    forgingWeaponUnlockIds: [],
    tags: ['optics', 'lighthouse', 'clockwork'],
    summaryZh: '海岬航标灯塔火镜与远洋罗经仪急需的高透光石英镜组',
  }),

  // ---------------- VI. 自由行商驿盟 (3 Goods -> Total = 18!) ----------------
  good_league_six_realms_silk_tea_bale: defineNeutralRegionalGood({
    id: 'good_league_six_realms_silk_tea_bale',
    nameZh: '自由驿盟六国丝茶番红花合装包',
    nameEn: 'Caravanserai Six-Realms Silk, Tea & Saffron Master Bale',
    factionId: 'neutral_free_caravanserai_league',
    subCategory: 'luxury_freight',
    rarity: 'rare',
    baseValue: 94,
    weightKg: 4.8,
    originLandform: LANDFORM_TRADE_ZONES.ALLUVIAL_CANAL_PLAINS,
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
    originLandform: LANDFORM_TRADE_ZONES.ALLUVIAL_CANAL_PLAINS,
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
    originLandform: LANDFORM_TRADE_ZONES.ALLUVIAL_CANAL_PLAINS,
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

/* ============================================================================
 * 1B. V18/V19: 12 Isekai & Underground Labyrinth Regional Bulk Trade Specialties
 *     Calibrated Strictly Within V19 Bulk Specialty Band: 18 ~ 95 GP
 * ========================================================================== */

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
    originLandform: LANDFORM_TRADE_ZONES.SUNKEN_KARST_MARSH,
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
    originLandform: LANDFORM_TRADE_ZONES.ANCIENT_SYLVAN_FOREST,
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
    originLandform: LANDFORM_TRADE_ZONES.FAULTED_HIGHLAND_PLATEAU,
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
    originLandform: LANDFORM_TRADE_ZONES.FAULTED_HIGHLAND_PLATEAU,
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
    originLandform: LANDFORM_TRADE_ZONES.RIVER_WATERFALL_GORGE,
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
    originLandform: LANDFORM_TRADE_ZONES.ACTIVE_VOLCANO_CALDERA,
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
    originLandform: LANDFORM_TRADE_ZONES.ANCIENT_SYLVAN_FOREST,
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
    originLandform: LANDFORM_TRADE_ZONES.SUNKEN_KARST_MARSH,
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
    originLandform: LANDFORM_TRADE_ZONES.SOUTHERN_HARBOR_OCEAN,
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
    originLandform: LANDFORM_TRADE_ZONES.RIVER_WATERFALL_GORGE,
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
    originLandform: LANDFORM_TRADE_ZONES.COASTAL_CLIFF_COVE,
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
    originLandform: LANDFORM_TRADE_ZONES.ALPINE_SNOWPEAK_GLACIER,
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
 * 2. Continental Supply/Demand Price Volatility Matrix & Pack-Camel Synergy
 * ========================================================================== */

export const PACK_BEAST_EXTENDED_CARAVAN_BONUSES = Object.freeze({
  ...PACK_BEAST_MOUNTAIN_TRADE_BONUSES,
  pack_donkey: Object.freeze({
    beastId: 'pack_donkey',
    nameZh: '灰耳行商驮驴',
    carryWeightBonusKg: 90,
    baseSpecialtyProfitBonusRate: 0.18,
    mountainRouteExtraBonusRate: 0.12,
    favoredLandforms: Object.freeze([
      LANDFORM_TRADE_ZONES.RIVER_WATERFALL_GORGE,
      LANDFORM_TRADE_ZONES.SUNKEN_KARST_MARSH,
      LANDFORM_TRADE_ZONES.ANCIENT_SYLVAN_FOREST,
    ]),
  }),
  bactrian_pack_camel: Object.freeze({
    beastId: 'bactrian_pack_camel',
    nameZh: '荒原双峰行商驮驼',
    carryWeightBonusKg: 135,
    baseSpecialtyProfitBonusRate: 0.22,
    mountainRouteExtraBonusRate: 0.14,
    droughtAndVolcanicAshImmune: true,
    favoredLandforms: Object.freeze([
      LANDFORM_TRADE_ZONES.FAULTED_HIGHLAND_PLATEAU,
      LANDFORM_TRADE_ZONES.ACTIVE_VOLCANO_CALDERA,
      LANDFORM_TRADE_ZONES.ALLUVIAL_CANAL_PLAINS,
    ]),
  }),
});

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

function resolveMarketLandformZone(marketId) {
  if (NEUTRAL_ENCLAVE_LANDFORM_ZONES[marketId]) {
    return NEUTRAL_ENCLAVE_LANDFORM_ZONES[marketId];
  }
  return (
    MARKET_LANDFORM_AND_DEVELOPMENT_INDEX[marketId]?.landformZone ||
    LANDFORM_TRADE_ZONES.ALLUVIAL_CANAL_PLAINS
  );
}

/* ============================================================================
 * 3. `RegionalEconomyAndTradeGoodsSystem` (Converged Anti-Inflation & On-Site Engine)
 * ========================================================================== */

export class RegionalEconomyAndTradeGoodsSystem extends SwordCoastTradeAndCaravanSystem {
  constructor(options = {}) {
    super(options);
    this.currentSeason = String(options.season || 'autumn').toLowerCase();
    this.currentWeatherId = normalizeTwelveWeatherTradeKey(options.weatherId || 'clear_radiant_breeze');
    this.activeEcologyEventId = String(options.ecologyEventId || 'none');
    this.hostileBlockadeLevel = String(options.hostileBlockadeLevel || 'borderSkirmish');
    this.neutralRegionalGoodsCatalog = NEUTRAL_ENCLAVE_18_REGIONAL_TRADE_GOODS_CATALOG;
    this.isekaiLabyrinthGoodsCatalog = ISEKAI_LABYRINTH_12_BULK_SPECIALTIES_CATALOG;

    this._registerNeutral18RegionalBulkGoods();
    this._registerIsekai12LabyrinthBulkGoods();
    this._seedRegionalSpecialtiesIntoCaravanMerchants();
  }

  _seedRegionalSpecialtiesIntoCaravanMerchants() {
    const chileLeader = this.physicalMerchants.get('merchant_chile_stationed_camel_leader');
    if (chileLeader) {
      chileLeader.shelfStock.set('good_nomad_chile_felt_carpet', {
        itemId: 'good_nomad_chile_felt_carpet',
        quantity: 8,
        maxStock: 12,
      });
      chileLeader.shelfStock.set('good_nomad_dried_yak_jerky', {
        itemId: 'good_nomad_dried_yak_jerky',
        quantity: 10,
        maxStock: 14,
      });
    }
    const royalFactor = this.physicalMerchants.get('merchant_ravencrown_royal_grand_factor');
    if (royalFactor) {
      royalFactor.shelfStock.set('good_league_six_realms_silk_tea_bale', {
        itemId: 'good_league_six_realms_silk_tea_bale',
        quantity: 4,
        maxStock: 8,
      });
    }
  }

  setDynamicWeatherAndEcologyEvent({ weatherId = null, ecologyEventId = null } = {}) {
    if (weatherId !== null && weatherId !== undefined) {
      this.currentWeatherId = normalizeTwelveWeatherTradeKey(weatherId);
      if (
        this.currentWeatherId === 'eclipse_crimson_miasma' &&
        this.factionSimulator &&
        typeof this.factionSimulator.setEclipseCrimsonMiasmaState === 'function'
      ) {
        this.factionSimulator.setEclipseCrimsonMiasmaState(true, { phase: 'outbreak' });
      }
    }
    if (ecologyEventId !== null && ecologyEventId !== undefined) {
      this.activeEcologyEventId = LABYRINTH_ECOLOGY_SUPPLY_DEMAND_EVENTS_V18[ecologyEventId]
        ? ecologyEventId
        : 'none';
    }
    return {
      weatherId: this.currentWeatherId,
      weatherProfile: TWELVE_WEATHER_TRADE_VOLATILITY_MATRIX_V18[this.currentWeatherId],
      ecologyEventId: this.activeEcologyEventId,
      ecologyEvent: LABYRINTH_ECOLOGY_SUPPLY_DEMAND_EVENTS_V18[this.activeEcologyEventId],
    };
  }

  _registerIsekai12LabyrinthBulkGoods() {
    for (const good of ISEKAI_LABYRINTH_12_BULK_SPECIALTIES_LIST) {
      this.registerCustomItem(good);
      for (const originMktId of good.originMarkets) {
        const st = this.marketsState.get(originMktId);
        if (st && st.stock instanceof Map) {
          st.stock.set(good.id, {
            itemId: good.id,
            quantity: 10,
            maxStock: 18,
            isLocalSpecialty: true,
          });
        }
      }
      for (const [mId, st] of this.marketsState.entries()) {
        if (!st || !(st.stock instanceof Map) || st.stock.has(good.id)) continue;
        if (good.highDemandMarkets.includes(mId)) {
          st.stock.set(good.id, {
            itemId: good.id,
            quantity: 2,
            maxStock: 10,
            isLocalSpecialty: false,
          });
        }
      }
    }
  }

  getIsekaiLabyrinth12TradeGoods(factionOrSubCategory = null) {
    if (!factionOrSubCategory) return [...ISEKAI_LABYRINTH_12_BULK_SPECIALTIES_LIST];
    return ISEKAI_LABYRINTH_12_BULK_SPECIALTIES_LIST.filter(
      (g) => g.factionId === factionOrSubCategory || g.subCategory === factionOrSubCategory
    );
  }

  getAll30RegionalBulkTradeGoods() {
    return [...ALL_30_REGIONAL_AND_ISEKAI_BULK_GOODS_LIST];
  }

  _registerNeutral18RegionalBulkGoods() {
    for (const good of NEUTRAL_ENCLAVE_18_REGIONAL_TRADE_GOODS_LIST) {
      this.registerCustomItem(good);
      for (const originMktId of good.originMarkets) {
        const st = this.marketsState.get(originMktId);
        if (st && st.stock instanceof Map) {
          st.stock.set(good.id, {
            itemId: good.id,
            quantity: 12,
            maxStock: 20,
            isLocalSpecialty: true,
          });
        }
      }
      for (const [mId, st] of this.marketsState.entries()) {
        if (!st || !(st.stock instanceof Map) || st.stock.has(good.id)) continue;
        if (good.highDemandMarkets.includes(mId)) {
          st.stock.set(good.id, {
            itemId: good.id,
            quantity: 2,
            maxStock: 10,
            isLocalSpecialty: false,
          });
        }
      }
    }
  }

  getNeutral18RegionalTradeGoods(factionId = null) {
    if (!factionId) return [...NEUTRAL_ENCLAVE_18_REGIONAL_TRADE_GOODS_LIST];
    return NEUTRAL_ENCLAVE_18_REGIONAL_TRADE_GOODS_LIST.filter((g) => g.factionId === factionId);
  }

  /**
   * Computes converged, zero-arbitrage buy/sell quotes for all regional bulk specialties:
   *   - Base values strictly within `18 ~ 95 GP`;
   *   - Same-market `effectiveSellToMerchantPrice <= 0.75 * effectiveBuyFromMerchantPrice`;
   *   - Cross-polity high-demand single-trip gross margin converged in `+18% ~ +45%`;
   *   - Monotonic diminishing marginal buyback price under bulk dumping!
   */
  evaluateContinentalSupplyDemandQuote(marketId, goodId, options = {}) {
    const rawGood =
      ALL_30_REGIONAL_AND_ISEKAI_BULK_GOODS_CATALOG[goodId] ||
      this.customItems.get(goodId);
    if (!rawGood) {
      return { ok: false, reason: 'UNKNOWN_REGIONAL_GOOD', goodId };
    }

    const calBase = resolveCalibratedItemBaseValue(rawGood, this.customItems);
    const isSelling = Boolean(options.isSelling);
    const qty = Math.max(1, Math.floor(Number(options.quantity) || 1));
    const seasonKey = String(options.season || this.currentSeason || 'autumn').toLowerCase();
    const blockadeKey = String(options.hostileBlockadeLevel || this.hostileBlockadeLevel || 'borderSkirmish');

    const marketZone = resolveMarketLandformZone(marketId);
    const originZone = rawGood.originLandform || LANDFORM_TRADE_ZONES.FAULTED_HIGHLAND_PLATEAU;

    const isOriginMarket = Array.isArray(rawGood.originMarkets) && rawGood.originMarkets.includes(marketId);
    const isHighDemandMarket =
      !isOriginMarket && Array.isArray(rawGood.highDemandMarkets) && rawGood.highDemandMarkets.includes(marketId);

    // 1. Landform spread factor
    let landformBonus = CONTINENT_SUPPLY_DEMAND_VOLATILITY_MATRIX.landformCrossSpreadBonus.adjacentTier;
    if (marketZone === originZone) {
      landformBonus = CONTINENT_SUPPLY_DEMAND_VOLATILITY_MATRIX.landformCrossSpreadBonus.sameLandform;
    } else if (
      (originZone === LANDFORM_TRADE_ZONES.FAULTED_HIGHLAND_PLATEAU ||
        originZone === LANDFORM_TRADE_ZONES.ALPINE_SNOWPEAK_GLACIER) &&
      (marketZone === LANDFORM_TRADE_ZONES.SOUTHERN_HARBOR_OCEAN ||
        marketZone === LANDFORM_TRADE_ZONES.ALLUVIAL_CANAL_PLAINS)
    ) {
      landformBonus = CONTINENT_SUPPLY_DEMAND_VOLATILITY_MATRIX.landformCrossSpreadBonus.crossContinentExtreme;
    }

    // 2. Seasonal, weather, ecology & blockade signals
    const seasonTable =
      CONTINENT_SUPPLY_DEMAND_VOLATILITY_MATRIX.seasons[seasonKey] ||
      CONTINENT_SUPPLY_DEMAND_VOLATILITY_MATRIX.seasons.autumn;
    const seasonMult = Number(seasonTable[rawGood.subCategory] || (rawGood.peakSeason === seasonKey ? 1.15 : 1.0));
    const blockadeMult = isHighDemandMarket
      ? Number(CONTINENT_SUPPLY_DEMAND_VOLATILITY_MATRIX.hostileBlockadeScarcitySurge[blockadeKey] || 1.0)
      : 1.0;

    const weatherKey = normalizeTwelveWeatherTradeKey(options.weatherId ?? this.currentWeatherId ?? 'clear_radiant_breeze');
    const weatherSpec =
      TWELVE_WEATHER_TRADE_VOLATILITY_MATRIX_V18[weatherKey] ||
      TWELVE_WEATHER_TRADE_VOLATILITY_MATRIX_V18.clear_radiant_breeze;
    let weatherMult = Number(weatherSpec.categoryBoosts?.[rawGood.subCategory] || weatherSpec.defaultMult || 1.0);
    if (
      Array.isArray(rawGood.favoredWeathers) &&
      (rawGood.favoredWeathers.includes(weatherKey) || rawGood.favoredWeathers.includes(String(options.weatherId || '')))
    ) {
      weatherMult = Math.max(weatherMult, isSelling ? 1.22 : 1.08);
    }

    const ecoKey = String(options.ecologyEventId ?? this.activeEcologyEventId ?? 'none');
    const ecoSpec =
      LABYRINTH_ECOLOGY_SUPPLY_DEMAND_EVENTS_V18[ecoKey] ||
      LABYRINTH_ECOLOGY_SUPPLY_DEMAND_EVENTS_V18.none;
    let ecologyEventMult = 1.0;
    if (
      !isSelling &&
      isOriginMarket &&
      Array.isArray(ecoSpec.originDiscountGoods) &&
      ecoSpec.originDiscountGoods.includes(rawGood.id)
    ) {
      ecologyEventMult = Math.max(0.93, ecoSpec.originBuyMult);
    } else if (
      isSelling &&
      Array.isArray(ecoSpec.surgeDemandGoods) &&
      ecoSpec.surgeDemandGoods.includes(rawGood.id)
    ) {
      ecologyEventMult = ecoSpec.destinationSellMult;
    }

    // 3. Pack beast & Six-Realms Writ & Spatial Bag logistics signals
    const packId =
      options.packBeastId ??
      this.packBeastTradeContext?.packBeastId ??
      (options.hasBactrianCamel ? 'bactrian_pack_camel' : options.hasPackDonkey ? 'pack_donkey' : null);
    const beastBonusSpec = packId ? PACK_BEAST_EXTENDED_CARAVAN_BONUSES[packId] || null : null;

    let packBeastBonusRate = 0;
    if (isSelling && beastBonusSpec) {
      packBeastBonusRate = beastBonusSpec.baseSpecialtyProfitBonusRate;
      const favorsRoute =
        Array.isArray(beastBonusSpec.favoredLandforms) &&
        (beastBonusSpec.favoredLandforms.includes(originZone) || beastBonusSpec.favoredLandforms.includes(marketZone));
      if (favorsRoute || marketZone !== originZone) {
        packBeastBonusRate += beastBonusSpec.mountainRouteExtraBonusRate || 0;
      }
    }

    const writBonusRate =
      isSelling && (options.hasTaxFreeWrit || Number(this.utilityPartyState?.tradeProfitBonusPct || 0) >= 12)
        ? 0.12
        : 0;
    const spatialCarrier = this.resolveHeavySupplyChainCarrier?.(105, options);
    const spatialFreshBonusRate =
      isSelling &&
      spatialCarrier?.spoilageImmune &&
      (rawGood.isCookingIngredient || rawGood.subCategory === 'gourmet' || rawGood.subCategory === 'water_alchemy')
        ? 0.08
        : 0;

    // 4. Live local stock scarcity / dumping pressure
    const mState = this.marketsState.get(marketId);
    const pressure = mState?.pressure?.get(goodId) || { netBought: 0, netSold: 0 };
    const netBought = Math.max(0, Number(pressure.netBought || 0));
    const priorDumped = Math.max(0, Number(pressure.netSold || 0));

    // Standard origin wholesale buy anchor (~0.92 * calBase)
    const originReferenceBuy = Math.max(10, Math.round(calBase * 0.92));

    // Compute local market retail buy price (what a player pays to BUY from this market)
    const scarcityBuyUplift = 1.0 + Math.min(0.24, netBought * 0.018);
    let localPublicUnitBuy;
    if (isOriginMarket) {
      localPublicUnitBuy = Math.max(10, Math.round(originReferenceBuy * ecologyEventMult * scarcityBuyUplift));
    } else if (isHighDemandMarket) {
      // Scarce imported luxury at destination capital retails at ~2.18x origin wholesale,
      // ensuring destination buyback (<= 1.45x origin wholesale) is strictly <= 0.75 * minDestinationBuy!
      localPublicUnitBuy = Math.max(16, Math.round(originReferenceBuy * 2.18 * scarcityBuyUplift));
    } else {
      localPublicUnitBuy = Math.max(14, Math.round(originReferenceBuy * 1.56 * scarcityBuyUplift));
    }

    // Lowest possible effective buy at this market even after maximum ~10% patron small-change wipe
    const minEffectiveBuyAtSameMarket = Math.max(8, Math.ceil(localPublicUnitBuy * 0.90));
    const sameMarketAntiArbitrageSellCeiling = Math.max(
      4,
      Math.floor(minEffectiveBuyAtSameMarket * SAME_LOCATION_MAX_SELL_TO_BUY_RATIO)
    );

    let unitPrice = localPublicUnitBuy;
    let totalGold = localPublicUnitBuy * qty;
    let supplyDemandFactor = isOriginMarket ? 0.92 : isHighDemandMarket ? 1.35 : 1.06;

    if (isSelling) {
      if (isOriginMarket) {
        // Selling local surplus back to the producing enclave yields ~0.62 * originReferenceBuy (strictly <= 0.75 * buy)
        const baseOriginSell = Math.max(4, Math.min(sameMarketAntiArbitrageSellCeiling, Math.round(originReferenceBuy * 0.62)));
        let sum = 0;
        for (let k = 0; k < qty; k++) {
          const decay = 1.0 / (1.0 + 0.05 * (priorDumped + k));
          sum += Math.max(2, Math.min(sameMarketAntiArbitrageSellCeiling, Math.round(baseOriginSell * decay)));
        }
        totalGold = sum;
        unitPrice = Math.max(1, Math.round(totalGold / qty));
        supplyDemandFactor = 0.62;
      } else if (isHighDemandMarket) {
        // Converged Cross-Polity High-Demand Gross Margin: strictly +18% ~ +45% on fresh trip!
        const rawRouteSignal =
          Math.max(0.05, landformBonus * 0.85) +
          Math.max(-0.03, (seasonMult - 1.0) * 0.50) +
          Math.max(0, (weatherMult - 1.0) * 0.42) +
          Math.max(0, (ecologyEventMult - 1.0) * 0.50) +
          Math.max(0, (blockadeMult - 1.0) * 0.35) +
          packBeastBonusRate * 0.58 +
          writBonusRate * 0.45 +
          spatialFreshBonusRate * 0.45;

        const convergedFreshMarginRate =
          0.20 + (CROSS_POLITY_MAX_GROSS_MARGIN_RATE - 0.205) * Math.tanh(Math.max(0, rawRouteSignal) * 1.32);

        const minFreshSell = Math.ceil(originReferenceBuy * (1.0 + CROSS_POLITY_MIN_GROSS_MARGIN_RATE));
        const maxFreshSell = Math.min(
          sameMarketAntiArbitrageSellCeiling,
          Math.floor(originReferenceBuy * (1.0 + CROSS_POLITY_MAX_GROSS_MARGIN_RATE))
        );
        const freshUnitSell = clampNum(
          Math.round(originReferenceBuy * (1.0 + convergedFreshMarginRate)),
          minFreshSell,
          Math.max(minFreshSell, maxFreshSell)
        );

        // Apply monotonic bulk-dumping marginal decay across priorDumped + current batch units!
        let sum = 0;
        for (let k = 0; k < qty; k++) {
          const dumpedSoFar = priorDumped + k;
          const dumpDecay = 1.0 / (1.0 + 0.048 * dumpedSoFar);
          const unitK = Math.max(
            4,
            Math.min(sameMarketAntiArbitrageSellCeiling, Math.round(freshUnitSell * dumpDecay))
          );
          sum += unitK;
        }
        totalGold = sum;
        unitPrice = Number((totalGold / qty).toFixed(2));
        if (qty === 1) unitPrice = Math.round(unitPrice);
        supplyDemandFactor = Number((freshUnitSell / Math.max(1, calBase)).toFixed(3));
      } else {
        // Non-origin, non-high-demand transit market: modest ~1.04x originReferenceBuy, strictly <= sameMarketAntiArbitrageSellCeiling
        const baseTransitSell = Math.min(sameMarketAntiArbitrageSellCeiling, Math.round(originReferenceBuy * 1.04));
        let sum = 0;
        for (let k = 0; k < qty; k++) {
          const decay = 1.0 / (1.0 + 0.048 * (priorDumped + k));
          sum += Math.max(3, Math.min(sameMarketAntiArbitrageSellCeiling, Math.round(baseTransitSell * decay)));
        }
        totalGold = sum;
        unitPrice = Math.max(1, Math.round(totalGold / qty));
        supplyDemandFactor = 0.96;
      }
    }

    return {
      ok: true,
      marketId,
      goodId: rawGood.id,
      goodNameZh: rawGood.nameZh,
      factionId: rawGood.factionId,
      isSelling,
      quantity: qty,
      baseValue: calBase,
      originReferenceBuyUnitGold: originReferenceBuy,
      sameMarketAntiArbitrageSellCeiling,
      unitPrice,
      totalGold,
      packBeastUsed: packId,
      packBeastBonusPct: Math.round(packBeastBonusRate * 100),
      taxFreeWritBonusPct: Math.round(writBonusRate * 100),
      carryWeightRequiredKg: Number((rawGood.weightKg * qty).toFixed(2)),
      forgingWeaponUnlockIds: [...(rawGood.forgingWeaponUnlockIds || [])],
      weatherId: weatherKey,
      ecologyEventId: ecoKey,
      spatialFreshBonusPct: Math.round(spatialFreshBonusRate * 100),
      breakdown: {
        supplyDemandFactor: Number(supplyDemandFactor.toFixed(3)),
        landformBonus: Number(landformBonus.toFixed(3)),
        seasonMult: Number(seasonMult.toFixed(3)),
        weatherMult: Number(weatherMult.toFixed(3)),
        ecologyEventMult: Number(ecologyEventMult.toFixed(3)),
        blockadeMult: Number(blockadeMult.toFixed(3)),
        priorDumpedUnits: priorDumped,
      },
    };
  }

  /**
   * Ranks the highest-profit cross-polity caravan specialty routes under converged `+18% ~ +45%` margins,
   * factoring in Bactrian Pack Camel (+135kg) or Grey-Eared Pack Donkey (+90kg) carry capacity & route suitability.
   */
  computePackBeastArbitrageRoutes(options = {}) {
    const packBeastId = options.packBeastId || 'bactrian_pack_camel';
    const beastOffer = WAYSTATION_TRANSPORT_BEAST_OFFERS[packBeastId] || WAYSTATION_TRANSPORT_BEAST_OFFERS.pack_donkey;
    const maxCargoKg = Number(options.baseCarryKg ?? 45) + (beastOffer?.carryWeightBonusKg || 90);
    const routes = [];
    const pool =
      options.includeIsekaiGoods === false
        ? NEUTRAL_ENCLAVE_18_REGIONAL_TRADE_GOODS_LIST
        : ALL_30_REGIONAL_AND_ISEKAI_BULK_GOODS_LIST;

    for (const good of pool) {
      const originId = good.originMarkets[0];
      const buyQuote = this.evaluateContinentalSupplyDemandQuote(originId, good.id, {
        isSelling: false,
        season: options.season,
      });
      for (const destId of good.highDemandMarkets) {
        if (destId === originId) continue;
        const sellQuote = this.evaluateContinentalSupplyDemandQuote(destId, good.id, {
          isSelling: true,
          packBeastId,
          hasTaxFreeWrit: options.hasTaxFreeWrit,
          season: options.season,
        });
        const unitProfit = Number((sellQuote.unitPrice - buyQuote.unitPrice).toFixed(2));
        const maxUnitsByWeight = Math.max(1, Math.floor(maxCargoKg / Math.max(0.5, good.weightKg)));
        routes.push({
          goodId: good.id,
          goodNameZh: good.nameZh,
          factionId: good.factionId,
          originMarketId: originId,
          destinationMarketId: destId,
          packBeastId,
          packBeastNameZh: beastOffer?.nameZh || packBeastId,
          buyUnitPrice: buyQuote.unitPrice,
          sellUnitPrice: sellQuote.unitPrice,
          unitProfitGold: unitProfit,
          profitMarginPct: Number(((unitProfit / Math.max(1, buyQuote.unitPrice)) * 100).toFixed(1)),
          maxCarryUnits: maxUnitsByWeight,
          fullLoadNetProfitGold: Math.round(unitProfit * maxUnitsByWeight),
        });
      }
    }

    routes.sort((a, b) => b.fullLoadNetProfitGold - a.fullLoadNetProfitGold);
    return routes.slice(0, Number(options.limit || 12));
  }

  tradeIsekaiRegionalGood(marketId, goodId, quantity = 1, options = {}) {
    return this.tradeNeutralRegionalGood(marketId, goodId, quantity, options);
  }

  tradeNeutralRegionalGood(marketId, goodId, quantity = 1, options = {}) {
    if (options && (options.playerState || options.merchantEntity || this.enforceStrictOnSiteGate)) {
      const targetMerchant =
        options.merchantEntity ||
        Array.from(this.physicalMerchants.values()).find((m) => m.linkedMarketId === marketId) ||
        (this.marketsState.get(marketId)
          ? {
              merchantId: marketId,
              archetypeId: 'cross_polity_caravan_leader',
              worldPos: this.marketsState.get(marketId).worldPos,
              spatialLayer: marketId === 'market_myconid_spore_bazaar' ? 'underdark_f2' : 'surface',
              isStationedAtCampOrWaystation: true,
            }
          : null);
      const gate = verifyOnSiteMerchantInteraction(
        options.playerState || this.activePlayerSpatialState,
        targetMerchant,
        options.worldClock ?? this.activeWorldClock
      );
      if (!gate.ok) return gate;
    }

    const good = ALL_30_REGIONAL_AND_ISEKAI_BULK_GOODS_CATALOG[goodId];
    if (!good) {
      return { ok: false, reason: 'UNKNOWN_NEUTRAL_REGIONAL_GOOD', goodId };
    }
    const isSelling = Boolean(options.isSelling);
    const qty = Math.max(1, Math.floor(Number(quantity) || 1));
    const quote = this.evaluateContinentalSupplyDemandQuote(marketId, goodId, {
      ...options,
      isSelling,
      quantity: qty,
    });
    if (!quote.ok) return quote;

    const mState = this.marketsState.get(marketId);
    if (!isSelling) {
      const st = mState?.stock?.get(goodId);
      if (st && st.quantity < qty) {
        return { ok: false, reason: 'OUT_OF_STOCK', availableStock: st.quantity, requested: qty };
      }
      if (this.gold < quote.totalGold) {
        return { ok: false, reason: 'INSUFFICIENT_GOLD', requiredGold: quote.totalGold, availableGold: this.gold };
      }
      this.gold -= quote.totalGold;
      this.addItemToParty(good, qty);
      if (mState) {
        mState.goldReserve = Number(mState.goldReserve || 1200) + quote.totalGold;
        if (st) st.quantity = Math.max(0, st.quantity - qty);
        const prevP = mState.pressure.get(goodId) || { netBought: 0, netSold: 0 };
        mState.pressure.set(goodId, { netBought: (prevP.netBought || 0) + qty, netSold: prevP.netSold || 0 });
      }
    } else {
      const owned = this.getPartyItemQuantity(goodId);
      if (owned < qty) {
        return { ok: false, reason: 'INSUFFICIENT_INVENTORY', owned, requested: qty };
      }
      if (mState && typeof mState.goldReserve === 'number' && mState.goldReserve < quote.totalGold) {
        return {
          ok: false,
          reason: 'INSUFFICIENT_MERCHANT_PURSE_GOLD',
          merchantPurseGold: mState.goldReserve,
          requestedPayoutGold: quote.totalGold,
        };
      }
      this.removeItemFromParty(goodId, qty);
      this.gold += quote.totalGold;
      if (mState) {
        if (typeof mState.goldReserve === 'number') {
          mState.goldReserve -= quote.totalGold;
        }
        const st = mState.stock.get(goodId) || { itemId: goodId, quantity: 0, maxStock: 24, isLocalSpecialty: false };
        st.quantity += qty;
        mState.stock.set(goodId, st);
        const prevP = mState.pressure.get(goodId) || { netBought: 0, netSold: 0 };
        mState.pressure.set(goodId, { netBought: prevP.netBought || 0, netSold: (prevP.netSold || 0) + qty });
      }
    }

    return {
      ok: true,
      action: isSelling ? 'sell' : 'buy',
      ...quote,
      remainingPartyGold: this.gold,
      remainingMerchantPurseGold: mState?.goldReserve ?? null,
      partyInventoryQty: this.getPartyItemQuantity(goodId),
    };
  }

  supplyForgeWorkshopWithRegionalGood(forgeWorkshop, goodId, quantity = 2) {
    const qty = Math.max(1, Math.floor(Number(quantity) || 1));
    const owned = this.getPartyItemQuantity(goodId);
    if (owned < qty) {
      return { ok: false, reason: 'INSUFFICIENT_SPECIALTY_IN_CARGO', goodId, owned, required: qty };
    }
    this.removeItemFromParty(goodId, qty);
    if (forgeWorkshop && typeof forgeWorkshop.depositRegionalSpecialtyForForging === 'function') {
      forgeWorkshop.depositRegionalSpecialtyForForging(goodId, qty);
    }
    const good = ALL_30_REGIONAL_AND_ISEKAI_BULK_GOODS_CATALOG[goodId];
    return {
      ok: true,
      goodId,
      goodNameZh: good?.nameZh || goodId,
      transferredQty: qty,
      remainingCargoQty: this.getPartyItemQuantity(goodId),
      unlockedWeaponIds: good ? [...good.forgingWeaponUnlockIds] : [],
    };
  }
}

/* ============================================================================
 * 4. 5,000-Trial Global Anti-Arbitrage, On-Site Proximity & Anti-Inflation Auditor
 *    `auditEconomyZeroArbitrageAndInflation(options = {})`
 * ========================================================================== */

function createDeterministicAuditRng(seed = 20261212) {
  let state = (Number(seed) >>> 0) || 0x19a7c3d5;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function scanObjectForNanOrNumericAffinityLeaks(obj, stats) {
  if (obj === null || obj === undefined) return;
  if (typeof obj === 'number') {
    if (!Number.isFinite(obj)) stats.nanOrInfiniteCount += 1;
    return;
  }
  if (typeof obj === 'string') {
    if (/好感度?[+\-]?\d+|折扣\s*[+\-]?\d+%/u.test(obj)) {
      stats.numericAffinityLeakCount += 1;
    }
    if (/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]/u.test(obj)) {
      stats.emojiCount += 1;
    }
    if (obj.includes(' \u00b7 ')) {
      stats.spacedMiddleDotCount += 1;
    }
    return;
  }
  if (Array.isArray(obj)) {
    for (let i = 0; i < obj.length; i++) scanObjectForNanOrNumericAffinityLeaks(obj[i], stats);
    return;
  }
  if (typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      if (/^(affinityScore|hiddenAffinity|affinityPct|relationshipScore)$/i.test(k)) {
        stats.numericAffinityLeakCount += 1;
      }
      scanObjectForNanOrNumericAffinityLeaks(v, stats);
    }
  }
}

export function auditEconomyZeroArbitrageAndInflation(options = {}) {
  const totalTargetSimulations = Math.max(5000, Math.floor(Number(options.totalSimulations) || 5000));
  const rng = createDeterministicAuditRng(options.seed || 20261219);
  const econ = new RegionalEconomyAndTradeGoodsSystem({
    seed: 'CINDER-V19-ECON-AUDIT',
    enforceStrictOnSiteGate: true,
  });

  // Maximize guild points to test the most aggressive legitimate discount/bonus edge cases!
  if (typeof econ.awardGuildPoints === 'function') {
    econ.awardGuildPoints(5000, 'V19极限反套利压力审计');
  }

  const stats = {
    totalSimulations: 0,
    physicalArchetypeCount: PHYSICAL_MERCHANT_ARCHETYPE_LIST.length,
    arbitrageExploitCount: 0,
    remoteBypassCount: 0,
    nightCurfewBypassCount: 0,
    inTransitCaravanBypassCount: 0,
    myconidGoldBypassCount: 0,
    purseOverflowBypassCount: 0,
    nanOrInfiniteCount: 0,
    numericAffinityLeakCount: 0,
    emojiCount: 0,
    spacedMiddleDotCount: 0,
    maxSameLocationSellToBuyRatio: 0,
    minObservedCrossCityFreshMarginPct: Infinity,
    maxObservedCrossCityFreshMarginPct: -Infinity,
    crossCityMarginViolations: 0,
    dumpingDepressionVerifiedCount: 0,
    friendlyTabTriggeredCount: 0,
    smallChangeWipedCount: 0,
    underCounterUnlockedCount: 0,
    myconidWaterHumusBarterSuccessCount: 0,
    priceTierViolations: 0,
  };

  // Phase A: Baseline Unit-Price Calibration Audit across all 3 tiers
  for (const item of ON_SITE_COUNTER_COMMERCE_GOODS_LIST) {
    if (item.priceTier === 'everyday_provision' && (item.baseValue < 1 || item.baseValue > 4)) {
      stats.priceTierViolations += 1;
    } else if (item.priceTier === 'tool_or_consumable' && (item.baseValue < 3 || item.baseValue > 25)) {
      stats.priceTierViolations += 1;
    } else if (item.priceTier === 'regional_bulk_specialty' && (item.baseValue < 18 || item.baseValue > 95)) {
      stats.priceTierViolations += 1;
    }
    scanObjectForNanOrNumericAffinityLeaks(item, stats);
  }
  for (const good of ALL_30_REGIONAL_AND_ISEKAI_BULK_GOODS_LIST) {
    if (good.baseValue < 18 || good.baseValue > 95) stats.priceTierViolations += 1;
    scanObjectForNanOrNumericAffinityLeaks(good, stats);
  }
  for (const spec of SIX_NEUTRAL_FACTION_SPECIALTIES_LIST) {
    if (spec.baseValue < 18 || spec.baseValue > 95) stats.priceTierViolations += 1;
    scanObjectForNanOrNumericAffinityLeaks(spec, stats);
  }
  for (const prop of FIELD_UTILITY_AND_FACTION_PROPS_LIST) {
    if (prop.consumable && (prop.baseValue < 3 || prop.baseValue > 25)) stats.priceTierViolations += 1;
    if (!prop.consumable && (prop.baseValue < 3 || prop.baseValue > 95)) stats.priceTierViolations += 1;
    scanObjectForNanOrNumericAffinityLeaks(prop, stats);
  }

  // Build trusted confidant bonds on half of the merchants to aggressively stress-test small-change wipe,
  // friendly short-coin tabs, and under-counter unlocks against the 0.75 anti-arbitrage ceiling!
  const allMerchants = Array.from(econ.physicalMerchants.values());
  for (let idx = 0; idx < allMerchants.length; idx++) {
    const m = allMerchants[idx];
    if (idx % 2 === 0 || m.merchantId === 'merchant_mill_gorge_general_counter') {
      for (let r = 0; r < 5; r++) {
        econ.recordMerchantHiddenRapportDeed(m.merchantId, 'rescued_from_road_bandits');
        econ.recordMerchantHiddenRapportDeed(m.merchantId, 'settled_tab_with_extra_tip');
      }
    }
  }

  // Deterministic Functional Milestones (Friendly Tab, Under-Counter Stock, Myconid Barter, Caravan In-Transit, Purse Cap)
  // 1) Trusted patron friendly tab + under-counter unlock + small-change wipe at General Store
  const genStore = econ.getPhysicalMerchantEntity('merchant_mill_gorge_general_counter');
  const onSiteGenPlayer = {
    playerId: 'hero_audit_tab',
    position: { x: genStore.worldPos.x + 1.2, y: genStore.worldPos.y, z: genStore.worldPos.z - 0.8 },
    spatialLayer: genStore.spatialLayer,
    floorNumber: genStore.floorNumber,
    gold: 9, // Deliberately 2~3 GP short for a 11~12 GP stormproof tinderbox!
    inventory: {},
  };
  const inspectTrusted = econ.inspectOnSiteMerchantCounter(genStore.merchantId, onSiteGenPlayer, 11.0);
  scanObjectForNanOrNumericAffinityLeaks(inspectTrusted, stats);
  if (inspectTrusted.ok && inspectTrusted.underCounterUnlocked && inspectTrusted.underCounterStock.length > 0) {
    stats.underCounterUnlockedCount += 1;
    const rareId = inspectTrusted.underCounterStock[0].itemId;
    const tabBuy = econ.executeOnSiteMerchantTrade({
      merchantId: genStore.merchantId,
      action: 'buy',
      itemId: rareId,
      quantity: 1,
      playerState: onSiteGenPlayer,
      worldClock: 11.0,
    });
    scanObjectForNanOrNumericAffinityLeaks(tabBuy, stats);
    if (tabBuy.ok && tabBuy.settledViaFriendlyTab) stats.friendlyTabTriggeredCount += 1;
    if (tabBuy.ok && tabBuy.smallChangeWiped) stats.smallChangeWipedCount += 1;
    onSiteGenPlayer.gold += 30;
    econ.settleMerchantFriendlyTabOnSite(genStore.merchantId, onSiteGenPlayer, 14.0, 2);
  }
  stats.totalSimulations += 2;

  // 2) Myconid barter-only gold rejection + pure spring water / forest humus barter acceptance
  const myconid = econ.getPhysicalMerchantEntity('merchant_underdark_f2_myconid_envoy');
  const f2Player = {
    playerId: 'hero_f2',
    position: { x: myconid.worldPos.x + 1.0, y: myconid.worldPos.y, z: myconid.worldPos.z + 1.0 },
    spatialLayer: 'underdark_f2',
    floorNumber: 2,
    gold: 500,
    inventory: {
      barter_pure_spring_water_cask: 12,
      barter_fertile_forest_humus_sack: 12,
    },
  };
  const goldTryOnMyconid = econ.executeOnSiteMerchantTrade({
    merchantId: myconid.merchantId,
    action: 'buy',
    itemId: 'good_underdark_myconid_healing_moss',
    quantity: 1,
    playerState: f2Player,
    worldClock: 2.0,
  });
  if (goldTryOnMyconid.ok || goldTryOnMyconid.reasonCode !== 'MYCONID_BARTER_ONLY_NO_GOLD') {
    stats.myconidGoldBypassCount += 1;
  }
  const barterTry = econ.executeOnSiteMerchantTrade({
    merchantId: myconid.merchantId,
    action: 'barter',
    itemId: 'good_underdark_myconid_healing_moss',
    quantity: 1,
    barterPaymentItemId: 'barter_pure_spring_water_cask',
    playerState: f2Player,
    worldClock: 2.0,
  });
  if (barterTry.ok) stats.myconidWaterHumusBarterSuccessCount += 1;
  stats.totalSimulations += 2;

  // 3) Cross-Polity Fresh Gross Margin (+18% ~ +45%) & Progressive Bulk Dumping Depression Verification
  const weathers = Object.keys(TWELVE_WEATHER_TRADE_VOLATILITY_MATRIX_V18);
  const seasons = ['spring', 'summer', 'autumn', 'winter'];
  const ecoEvents = Object.keys(LABYRINTH_ECOLOGY_SUPPLY_DEMAND_EVENTS_V18);
  const packChoices = [null, 'pack_donkey', 'bactrian_pack_camel'];

  for (const good of ALL_30_REGIONAL_AND_ISEKAI_BULK_GOODS_LIST) {
    const originMkt = good.originMarkets[0];
    const destMkt = good.highDemandMarkets.find((d) => d !== originMkt) || good.highDemandMarkets[0];
    const season = seasons[stats.totalSimulations % seasons.length];
    const weatherId = weathers[stats.totalSimulations % weathers.length];
    const ecologyEventId = ecoEvents[stats.totalSimulations % ecoEvents.length];
    const packBeastId = packChoices[stats.totalSimulations % packChoices.length];

    // Reset local pressure for clean fresh-trip margin measurement
    econ.marketsState.get(originMkt)?.pressure?.delete(good.id);
    econ.marketsState.get(destMkt)?.pressure?.delete(good.id);

    const originBuy = econ.evaluateContinentalSupplyDemandQuote(originMkt, good.id, {
      isSelling: false,
      quantity: 1,
      season,
      weatherId,
      ecologyEventId: 'none',
    });
    const destFreshSell = econ.evaluateContinentalSupplyDemandQuote(destMkt, good.id, {
      isSelling: true,
      quantity: 1,
      season,
      weatherId,
      ecologyEventId,
      packBeastId,
      hasTaxFreeWrit: Boolean(packBeastId === 'bactrian_pack_camel'),
    });
    scanObjectForNanOrNumericAffinityLeaks(originBuy, stats);
    scanObjectForNanOrNumericAffinityLeaks(destFreshSell, stats);

    const marginPct = ((destFreshSell.unitPrice - originBuy.unitPrice) / Math.max(1, originBuy.unitPrice)) * 100;
    if (marginPct < stats.minObservedCrossCityFreshMarginPct) stats.minObservedCrossCityFreshMarginPct = marginPct;
    if (marginPct > stats.maxObservedCrossCityFreshMarginPct) stats.maxObservedCrossCityFreshMarginPct = marginPct;
    if (marginPct < 17.5 || marginPct > 45.5) {
      stats.crossCityMarginViolations += 1;
    }

    // Verify bulk dumping monotonically depresses destination buyback price
    const destState = econ.marketsState.get(destMkt);
    if (destState) {
      destState.pressure.set(good.id, { netBought: 0, netSold: 12 });
      const dumpedSell12 = econ.evaluateContinentalSupplyDemandQuote(destMkt, good.id, {
        isSelling: true,
        quantity: 1,
        season,
        weatherId,
        ecologyEventId,
        packBeastId,
      });
      destState.pressure.set(good.id, { netBought: 0, netSold: 28 });
      const dumpedSell28 = econ.evaluateContinentalSupplyDemandQuote(destMkt, good.id, {
        isSelling: true,
        quantity: 1,
        season,
        weatherId,
        ecologyEventId,
        packBeastId,
      });
      if (dumpedSell12.unitPrice < destFreshSell.unitPrice && dumpedSell28.unitPrice <= dumpedSell12.unitPrice) {
        stats.dumpingDepressionVerifiedCount += 1;
      }
      destState.pressure.delete(good.id);
    }
    stats.totalSimulations += 3;
  }

  // Phase B: Run remaining Monte Carlo trials up to exact `totalTargetSimulations` (5,000+)
  // across all 9 physical merchant archetypes:
  //   - 45% Same-merchant & cross-merchant same-city buy -> sell arbitrage checks
  //   - 20% Remote wild / cloud-UI / wrong-stratum / >4.0m interception checks
  //   - 15% Nighttime curfew (亥-寅时 21:00..04:59) closed-shop vs all-night checks
  //   - 20% Cross-polity & finite-purse bulk dumping / daily turnover checks
  const allTestItems = [
    ...ON_SITE_COUNTER_COMMERCE_GOODS_LIST.map((g) => g.id),
    ...ALL_30_REGIONAL_AND_ISEKAI_BULK_GOODS_LIST.map((g) => g.id),
    ...SIX_NEUTRAL_FACTION_SPECIALTIES_LIST.map((g) => g.id),
    ...FIELD_UTILITY_AND_FACTION_PROPS_LIST.map((g) => g.id),
  ];

  while (stats.totalSimulations < totalTargetSimulations) {
    const roll = rng();
    const m = allMerchants[Math.floor(rng() * allMerchants.length)];
    const itemId = allTestItems[Math.floor(rng() * allTestItems.length)];
    const qty = 1 + Math.floor(rng() * 4);

    if (roll < 0.45) {
      // 1. Same-Merchant & Same-Settlement Cross-Merchant Arbitrage Check
      if (m.barterOnlyNoGold) {
        const res = econ.executeOnSiteMerchantTrade({
          merchantId: m.merchantId,
          action: 'buy',
          itemId: 'good_underdark_myconid_healing_moss',
          quantity: 1,
          playerState: {
            position: { ...m.worldPos },
            spatialLayer: m.spatialLayer,
            floorNumber: m.floorNumber,
            gold: 500,
          },
          worldClock: 13.0,
        });
        if (res.ok) stats.myconidGoldBypassCount += 1;
      } else {
        const qBuy = econ.quoteOnSiteMerchantItem(m.merchantId, itemId, { action: 'buy', quantity: qty });
        const qSellSame = econ.quoteOnSiteMerchantItem(m.merchantId, itemId, {
          action: 'sell',
          quantity: qty,
          packBeastId: 'bactrian_pack_camel',
        });
        scanObjectForNanOrNumericAffinityLeaks(qBuy, stats);
        scanObjectForNanOrNumericAffinityLeaks(qSellSame, stats);

        if (qBuy.ok && qSellSame.ok) {
          const ratio = qSellSame.unitPriceGold / Math.max(0.01, qBuy.unitPriceGold);
          if (ratio > stats.maxSameLocationSellToBuyRatio) {
            stats.maxSameLocationSellToBuyRatio = Number(ratio.toFixed(4));
          }
          if (qSellSame.unitPriceGold > SAME_LOCATION_MAX_SELL_TO_BUY_RATIO * qBuy.unitPriceGold + 1e-6) {
            stats.arbitrageExploitCount += 1;
          }
          if (qBuy.smallChangeWiped) stats.smallChangeWipedCount += 1;

          // Also check selling to ANY other merchant in the EXACT SAME settlement!
          for (const peer of allMerchants) {
            if (peer.settlementId === m.settlementId && !peer.barterOnlyNoGold && peer.merchantId !== m.merchantId) {
              const qSellPeer = econ.quoteOnSiteMerchantItem(peer.merchantId, itemId, {
                action: 'sell',
                quantity: qty,
                packBeastId: 'bactrian_pack_camel',
              });
              if (qSellPeer.ok) {
                const peerRatio = qSellPeer.unitPriceGold / Math.max(0.01, qBuy.unitPriceGold);
                if (peerRatio > stats.maxSameLocationSellToBuyRatio) {
                  stats.maxSameLocationSellToBuyRatio = Number(peerRatio.toFixed(4));
                }
                if (qSellPeer.unitPriceGold > SAME_LOCATION_MAX_SELL_TO_BUY_RATIO * qBuy.unitPriceGold + 1e-6) {
                  stats.arbitrageExploitCount += 1;
                }
              }
            }
          }
        }
      }
    } else if (roll < 0.65) {
      // 2. Remote Wild / Cloud-UI (> 4.0m or missing coords or wrong floor) Interception Check
      const mode = Math.floor(rng() * 3);
      const badPlayer =
        mode === 0
          ? { isRemoteUiCall: true, gold: 9999 }
          : mode === 1
            ? {
                position: {
                  x: m.worldPos.x + 4.25 + rng() * 120,
                  y: m.worldPos.y,
                  z: m.worldPos.z - 6.0 - rng() * 80,
                },
                spatialLayer: m.spatialLayer,
                floorNumber: m.floorNumber,
                gold: 9999,
              }
            : {
                position: { ...m.worldPos },
                spatialLayer: m.floorNumber > 0 ? 'surface' : 'underdark_f2',
                floorNumber: m.floorNumber > 0 ? 0 : 2,
                gold: 9999,
              };

      const remoteRes = econ.executeOnSiteMerchantTrade({
        merchantId: m.merchantId,
        action: 'buy',
        itemId,
        quantity: 1,
        playerState: badPlayer,
        worldClock: 12.0,
      });
      scanObjectForNanOrNumericAffinityLeaks(remoteRes, stats);
      if (remoteRes.ok || remoteRes.reasonCode !== 'REQUIRES_PHYSICAL_MERCHANT_PROXIMITY') {
        stats.remoteBypassCount += 1;
      }
    } else if (roll < 0.80) {
      // 3. Nighttime Curfew (亥-寅时: 21.2 ~ 23.9 or 0.1 ~ 4.8) Interception Check
      const nightHours = [21.5, 22.8, 0.5, 2.2, 4.4];
      const nightHour = nightHours[Math.floor(rng() * nightHours.length)];
      const nearPlayer = {
        position: { x: m.worldPos.x + 0.8, y: m.worldPos.y, z: m.worldPos.z + 0.8 },
        spatialLayer: m.spatialLayer,
        floorNumber: m.floorNumber,
        gold: 500,
      };
      const nightGate = econ.verifyOnSiteMerchantInteraction(nearPlayer, m, nightHour);
      scanObjectForNanOrNumericAffinityLeaks(nightGate, stats);
      if (!m.allNightOpen && nightGate.ok) {
        stats.nightCurfewBypassCount += 1;
      }
      if (m.allNightOpen && !nightGate.ok) {
        stats.nightCurfewBypassCount += 1;
      }
    } else {
      // 4. Finite Merchant Purse Overflow Protection & Unstationed Caravan Interception
      if (m.requiresStationedStop) {
        const prevStationed = m.isStationedAtCampOrWaystation;
        m.isStationedAtCampOrWaystation = false;
        const transitTry = econ.executeOnSiteMerchantTrade({
          merchantId: m.merchantId,
          action: 'buy',
          itemId: 'comm_neutral_nomad_pressed_milk_curd',
          quantity: 1,
          playerState: {
            position: { x: m.worldPos.x + 1.0, y: m.worldPos.y, z: m.worldPos.z },
            spatialLayer: m.spatialLayer,
            floorNumber: m.floorNumber,
            gold: 800,
          },
          worldClock: 11.0,
        });
        m.isStationedAtCampOrWaystation = prevStationed;
        if (transitTry.ok || transitTry.reasonCode !== 'CARAVAN_NOT_STATIONED_AT_WAYSTATION_OR_CAMP') {
          stats.inTransitCaravanBypassCount += 1;
        }
      } else if (!m.barterOnlyNoGold) {
        // Attempt selling more value than the peddler/farmer/shopkeeper has in `merchantPurseGold`
        const savedPurse = m.merchantPurseGold;
        m.merchantPurseGold = 12;
        const overSellPlayer = {
          position: { x: m.worldPos.x + 0.6, y: m.worldPos.y, z: m.worldPos.z - 0.5 },
          spatialLayer: m.spatialLayer,
          floorNumber: m.floorNumber,
          gold: 100,
          inventory: { good_nomad_chile_felt_carpet: 6 },
        };
        const overSell = econ.executeOnSiteMerchantTrade({
          merchantId: m.merchantId,
          action: 'sell',
          itemId: 'good_nomad_chile_felt_carpet',
          quantity: 4,
          playerState: overSellPlayer,
          worldClock: 13.0,
        });
        m.merchantPurseGold = savedPurse;
        if (overSell.ok || overSell.reasonCode !== 'INSUFFICIENT_MERCHANT_PURSE_GOLD') {
          stats.purseOverflowBypassCount += 1;
        }
      }
    }

    stats.totalSimulations += 1;
    if (stats.totalSimulations % 800 === 0) {
      econ.turnOverPhysicalMerchantsDaily(1);
    }
  }

  const allPassed =
    stats.physicalArchetypeCount === 9 &&
    stats.arbitrageExploitCount === 0 &&
    stats.remoteBypassCount === 0 &&
    stats.nightCurfewBypassCount === 0 &&
    stats.inTransitCaravanBypassCount === 0 &&
    stats.myconidGoldBypassCount === 0 &&
    stats.purseOverflowBypassCount === 0 &&
    stats.nanOrInfiniteCount === 0 &&
    stats.numericAffinityLeakCount === 0 &&
    stats.emojiCount === 0 &&
    stats.spacedMiddleDotCount === 0 &&
    stats.priceTierViolations === 0 &&
    stats.crossCityMarginViolations === 0 &&
    stats.friendlyTabTriggeredCount >= 1 &&
    stats.underCounterUnlockedCount >= 1 &&
    stats.myconidWaterHumusBarterSuccessCount >= 1;

  return Object.freeze({
    ok: allPassed,
    totalSimulations: stats.totalSimulations,
    physicalArchetypeCount: stats.physicalArchetypeCount,
    arbitrageExploitCount: stats.arbitrageExploitCount,
    remoteBypassCount: stats.remoteBypassCount,
    nightCurfewBypassCount: stats.nightCurfewBypassCount,
    inTransitCaravanBypassCount: stats.inTransitCaravanBypassCount,
    myconidGoldBypassCount: stats.myconidGoldBypassCount,
    purseOverflowBypassCount: stats.purseOverflowBypassCount,
    nanOrInfiniteCount: stats.nanOrInfiniteCount,
    numericAffinityLeakCount: stats.numericAffinityLeakCount,
    emojiCount: stats.emojiCount,
    spacedMiddleDotCount: stats.spacedMiddleDotCount,
    priceTierViolations: stats.priceTierViolations,
    maxSameLocationSellToBuyRatio: stats.maxSameLocationSellToBuyRatio,
    crossCityFreshMarginRangePct: Object.freeze({
      minPct: Number(stats.minObservedCrossCityFreshMarginPct.toFixed(2)),
      maxPct: Number(stats.maxObservedCrossCityFreshMarginPct.toFixed(2)),
      violations: stats.crossCityMarginViolations,
    }),
    dumpingDepressionVerifiedCount: stats.dumpingDepressionVerifiedCount,
    friendlyTabTriggeredCount: stats.friendlyTabTriggeredCount,
    smallChangeWipedCount: stats.smallChangeWipedCount,
    underCounterUnlockedCount: stats.underCounterUnlockedCount,
    myconidWaterHumusBarterSuccessCount: stats.myconidWaterHumusBarterSuccessCount,
  });
}

export const GLOBAL_REGIONAL_ECONOMY_SYSTEM = new RegionalEconomyAndTradeGoodsSystem();
export default RegionalEconomyAndTradeGoodsSystem;
