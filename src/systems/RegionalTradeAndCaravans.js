import {
  AUTHORITATIVE_TRADE_REGISTRY,
  TRADE_SOURCE_MODULES,
  TradeLedgerSettlementBridge,
  ALL_30_REGIONAL_AND_ISEKAI_BULK_GOODS_LIST,
} from '../migration/legacy/TradeModuleDeduplicationRegistry.js';
import { resolveTerm } from '../i18n/index.js';
import {
  DEFAULT_REWARD_DEFINITIONS,
  RewardCatalog,
  buildProvenanceStamp,
  formatProvenanceSummary,
  validateRewardDefinition,
} from '../core/RewardCatalog.js';
import { createIdentityId } from '../core/IdentityIds.js';
import { advancePressure } from '../domain/world/DormantRegion.js';

function toNonNegativeSafeInt(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return 0;
  if (num >= Number.MAX_SAFE_INTEGER) return Number.MAX_SAFE_INTEGER;
  return Math.floor(num);
}

const LEX_LONGBAY_COAST = resolveTerm('region.longbay_coast');
const LEX_FOUR_REALMS = resolveTerm('region.four_realms');
const LEX_UNDERLANDS = resolveTerm('region.underlands');
const LEX_DAWNCREST = resolveTerm('city.dawncrest');
const LEX_WHITEBIRCH = resolveTerm('city.whitebirch');
const LEX_CLIFFERRY = resolveTerm('city.clifferry');
const LEX_CLIFFERRY_FOLK = resolveTerm('race.clifferry_folk');
const LEX_DEEPWELL = resolveTerm('landmark.deepwell');
const LEX_GLASSBACK = resolveTerm('creature.glassback');
const LEX_MOSSBACK_BEAR = resolveTerm('creature.mossback_bear');
const LEX_FRAN = resolveTerm('npc.fran_maret');
const LEX_RUDA = resolveTerm('npc.ruda_pell');
const LEX_OREN = resolveTerm('npc.oren_hale');
const LEX_UNDERLAND_COOKING = resolveTerm('system.underland_cooking');
const LEX_VEINSILVER = resolveTerm('material.veinsilver');

/**
 * src/systems/RegionalTradeAndCaravans.js
 * 《烬冠之门》(Chronicles of the Cinder Crown)
 * Longbay Coast & Four Realms 12-Region Dynamic Supply/Demand Trade Markets, 28 Regional Specialties Arbitrage,
 * D&D 5e Charisma Haggling, JRPG Adventurer's Guild Trade Licenses & Caravan Escort Economy Engine.
 *
 * Strict Engineering & Style Guarantees:
 * - Pure ES Module, zero external dependencies, non-destructive integration with existing rules & factions.
 * - STRICTLY ZERO Unicode emojis or dingbats anywhere; uses canonical vector SVG icon keys exclusively.
 * - Authentic Fantasy CRPG + JRPG Guild literary Chinese prose across all 12 markets, 28 specialties,
 *   16 dynamic market news events, and 8 cross-settlement caravan escort contracts.
 */

import {
  DiceRoller,
  getAbilityMod,
  getSkillBonus,
  normalizeSkillName
} from '../rules/DnD5eCombatAndSpells.js';

import {
  VECTOR_ICONS,
  ITEM_RARITIES,
  ITEM_CATALOG
} from '../rules/ProgressionLootAndMerchants.js';

import {
  FACTION_ICON_KEYS,
  SWORD_COAST_SETTLEMENT_ATLAS,
  SWORD_COAST_FACTION_MAP,
  resolveSettlementWorldPos,
  DIPLOMATIC_TREATY_TYPES,
  DIPLOMATIC_TREATY_CATALOG,
  FACTION_HEIRLOOM_TREASURES,
  FIFTEEN_POWER_DIPLOMACY_CATALOG,
  FIFTEEN_POWER_DIPLOMACY_MAP,
  ALLIED_DIPLOMATIC_RETURN_GIFTS_V18,
  ISEKAI_CRISIS_AND_ECOLOGY_DIPLOMATIC_EVENTS_V18,
  resolveMacroPowerId
} from '../factions/FactionTerritoriesAndDiplomacy.js';

export {
  DIPLOMATIC_TREATY_TYPES,
  DIPLOMATIC_TREATY_CATALOG,
  FACTION_HEIRLOOM_TREASURES,
  FIFTEEN_POWER_DIPLOMACY_CATALOG,
  FIFTEEN_POWER_DIPLOMACY_MAP,
  ALLIED_DIPLOMATIC_RETURN_GIFTS_V18,
  ISEKAI_CRISIS_AND_ECOLOGY_DIPLOMATIC_EVENTS_V18,
  resolveMacroPowerId
};

// ============================================================================
// 0. VECTOR ICON KEYS & JRPG ADVENTURER'S GUILD TRADE LICENSE TIERS
// ============================================================================

export const TRADE_ICON_KEYS = Object.freeze({
  SWORD: VECTOR_ICONS.SWORD,
  BOW: VECTOR_ICONS.BOW,
  FIREBALL: VECTOR_ICONS.FIREBALL,
  FROST: VECTOR_ICONS.FROST,
  LIGHTNING: VECTOR_ICONS.LIGHTNING,
  ELDRITCH: VECTOR_ICONS.ELDRITCH,
  SHIELD: VECTOR_ICONS.SHIELD,
  HEAL: VECTOR_ICONS.HEAL,
  PACK: VECTOR_ICONS.PACK,
  ANVIL: VECTOR_ICONS.ANVIL,
  SCROLL: VECTOR_ICONS.SCROLL,
  POTION: VECTOR_ICONS.POTION,
  CROWN: VECTOR_ICONS.CROWN,
  SKULL: VECTOR_ICONS.SKULL,
  D20: VECTOR_ICONS.D20,
  EYE: FACTION_ICON_KEYS.EYE,
  MISTY: FACTION_ICON_KEYS.MISTY
});

/**
 * JRPG-style Adventurer's Guild Rank Plates & Trade License Privileges.
 * Earned via Caravan Escort Contracts, Trade Commissions, and Guild Quests.
 */
export const ADVENTURER_GUILD_TRADE_RANKS = Object.freeze([
  {
    id: 'copper',
    tier: 1,
    nameZh: '赤铜见习铭牌',
    minPoints: 0,
    buyDiscountRate: 0.0,
    sellBonusRate: 0.0,
    maxContractTier: 1,
    summaryZh: '通行公开集市，可承接一阶驿路护镖契。',
    briefZh: '公开集市通行，解锁一阶护镖'
  },
  {
    id: 'iron',
    tier: 2,
    nameZh: '黑铁正式铭牌',
    minPoints: 100,
    buyDiscountRate: 0.03,
    sellBonusRate: 0.03,
    maxContractTier: 2,
    summaryZh: '进货减免 3%，售货溢价 +3%，解锁二阶护镖契。',
    briefZh: '买卖优待 3%，解锁二阶护镖'
  },
  {
    id: 'silver',
    tier: 3,
    nameZh: '秘银精锐铭牌',
    minPoints: 260,
    buyDiscountRate: 0.06,
    sellBonusRate: 0.06,
    maxContractTier: 3,
    summaryZh: '进货减免 6%，售货溢价 +6%，准入高危秘术押运。',
    briefZh: '买卖优待 6%，解锁三阶秘运'
  },
  {
    id: 'gold',
    tier: 4,
    nameZh: '耀金大师铭牌',
    minPoints: 520,
    buyDiscountRate: 0.09,
    sellBonusRate: 0.09,
    maxContractTier: 4,
    summaryZh: '进货减免 9%，售货溢价 +9%，开放商会稀有精选暗格。',
    briefZh: '买卖优待 9%，解锁四阶联运'
  },
  {
    id: 'mithral',
    tier: 5,
    nameZh: '星钻传奇铭牌',
    minPoints: 900,
    buyDiscountRate: 0.12,
    sellBonusRate: 0.12,
    maxContractTier: 5,
    summaryZh: '进货减免 12%，售货溢价 +12%，黑白两道商埠皆享礼遇。',
    briefZh: '买卖优待 12%，通行暗港黑市'
  },
  {
    id: 'adamantine',
    tier: 6,
    nameZh: '烬冠神话铭牌',
    minPoints: 1400,
    buyDiscountRate: 0.15,
    sellBonusRate: 0.15,
    maxContractTier: 5,
    summaryZh: '恒享 15% 顶格贸易优待，准许调阅全境绝密货运契匣。',
    briefZh: '买卖优待 15%，执掌全境商路'
  }
]);

export const MAX_FAVORABLE_DISCOUNT_CAP = 0.25; // Max -25% buy discount
export const MAX_FAVORABLE_SELL_BONUS_CAP = 0.25; // Max +25% sell premium
export const CRITICAL_HAGGLE_FAIL_PENALTY = 0.10; // +10% temporary markup / -10% markdown on haggle fumble

function clamp(val, min, max) {
  return val < min ? min : val > max ? max : val;
}

export function resolveGuildRankByPoints(points = 0) {
  const numeric = Math.max(0, Math.floor(Number(points) || 0));
  let resolved = ADVENTURER_GUILD_TRADE_RANKS[0];
  for (const tier of ADVENTURER_GUILD_TRADE_RANKS) {
    if (numeric >= tier.minPoints) {
      resolved = tier;
    }
  }
  return resolved;
}

export function resolveGuildRankMeta(rankOrPoints) {
  if (typeof rankOrPoints === 'number') {
    return resolveGuildRankByPoints(rankOrPoints);
  }
  if (typeof rankOrPoints === 'string') {
    const found = ADVENTURER_GUILD_TRADE_RANKS.find((r) => r.id === rankOrPoints.toLowerCase());
    if (found) return found;
  }
  return ADVENTURER_GUILD_TRADE_RANKS[0];
}

/**
 * V18: F~SSS Eight-Grade Adventurer's Guild Metal Rank Plate Tax-Exemption & Supply-Chain Premium Table,
 * plus 130kg / 220kg Dimensional Storage Pouch Heavy-Freight Qualification Catalog.
 */
export const GUILD_F_TO_SSS_RANK_PLATE_PRIVILEGES_V18 = Object.freeze({
  F: Object.freeze({
    rankCode: 'F',
    metalId: 'iron_novice',
    plateNameZh: 'F阶灰铁见习铭牌',
    tariffExemptionRatio: 0.00,
    supplyChainPremiumRate: 0.00,
    legacyTierId: 'copper'
  }),
  E: Object.freeze({
    rankCode: 'E',
    metalId: 'bronze',
    plateNameZh: 'E阶青铜行旅铭牌',
    tariffExemptionRatio: 0.06,
    supplyChainPremiumRate: 0.03,
    legacyTierId: 'copper'
  }),
  D: Object.freeze({
    rankCode: 'D',
    metalId: 'iron',
    plateNameZh: 'D阶黑铁正式铭牌',
    tariffExemptionRatio: 0.12,
    supplyChainPremiumRate: 0.05,
    legacyTierId: 'iron'
  }),
  C: Object.freeze({
    rankCode: 'C',
    metalId: 'silver',
    plateNameZh: 'C阶精银熟手铭牌',
    tariffExemptionRatio: 0.18,
    supplyChainPremiumRate: 0.08,
    legacyTierId: 'silver'
  }),
  B: Object.freeze({
    rankCode: 'B',
    metalId: 'gold',
    plateNameZh: 'B阶耀金资深铭牌',
    tariffExemptionRatio: 0.25,
    supplyChainPremiumRate: 0.11,
    legacyTierId: 'gold'
  }),
  A: Object.freeze({
    rankCode: 'A',
    metalId: 'mithril',
    plateNameZh: 'A阶秘银大师铭牌',
    tariffExemptionRatio: 0.33,
    supplyChainPremiumRate: 0.14,
    legacyTierId: 'mithral'
  }),
  S: Object.freeze({
    rankCode: 'S',
    metalId: 'adamantine',
    plateNameZh: 'S阶精金宗师铭牌',
    tariffExemptionRatio: 0.42,
    supplyChainPremiumRate: 0.17,
    legacyTierId: 'adamantine'
  }),
  SSS: Object.freeze({
    rankCode: 'SSS',
    metalId: 'orichalcum',
    plateNameZh: 'SSS阶神代山铜神话铭牌',
    tariffExemptionRatio: 0.55,
    supplyChainPremiumRate: 0.22,
    legacyTierId: 'adamantine'
  })
});

export const SPATIAL_STORAGE_FREIGHT_CARRIERS_V18 = Object.freeze({
  spatial_storage_pouch_tier1: Object.freeze({
    id: 'spatial_storage_pouch_tier1',
    nameZh: '次元收纳皮囊初阶',
    carryWeightBonusKg: 65,
    qualifiesHeavySupplyChain: false,
    freightMultiplier: 1.08,
    spoilageImmune: true
  }),
  spatial_storage_pouch_tier2: Object.freeze({
    id: 'spatial_storage_pouch_tier2',
    aliases: Object.freeze(['mithril_dimensional_bag', 'mithril_spatial_pack', 'tier2_dimensional_pouch']),
    nameZh: '秘银纹章次元收纳行囊（+130kg）',
    carryWeightBonusKg: 130,
    qualifiesHeavySupplyChain: true,
    freightMultiplier: 1.18,
    spoilageImmune: true
  }),
  spatial_storage_pouch_tier3: Object.freeze({
    id: 'spatial_storage_pouch_tier3',
    aliases: Object.freeze(['four_dimensional_bag', '4d_spatial_pack', 'tier3_dimensional_pouch']),
    nameZh: '万象折叠次元行囊',
    carryWeightBonusKg: 220,
    qualifiesHeavySupplyChain: true,
    freightMultiplier: 1.26,
    spoilageImmune: true
  })
});

export function resolveGuildFToSSSPrivilege(rankOrPoints = null) {
  if (typeof rankOrPoints === 'string' && rankOrPoints.trim()) {
    const raw = rankOrPoints.trim().toUpperCase();
    if (raw === 'SS') return GUILD_F_TO_SSS_RANK_PLATE_PRIVILEGES_V18.SSS;
    if (GUILD_F_TO_SSS_RANK_PLATE_PRIVILEGES_V18[raw]) {
      return GUILD_F_TO_SSS_RANK_PLATE_PRIVILEGES_V18[raw];
    }
    const lower = rankOrPoints.trim().toLowerCase();
    const metalAliasMap = {
      copper: 'F',
      bronze: 'E',
      iron: 'D',
      silver: 'C',
      gold: 'B',
      mithril: 'A',
      mithral: 'A',
      adamantine: 'S',
      orichalcum: 'SSS'
    };
    if (metalAliasMap[lower]) {
      return GUILD_F_TO_SSS_RANK_PLATE_PRIVILEGES_V18[metalAliasMap[lower]];
    }
  }
  const pts = typeof rankOrPoints === 'number' ? rankOrPoints : 0;
  if (pts >= 2000) return GUILD_F_TO_SSS_RANK_PLATE_PRIVILEGES_V18.SSS;
  if (pts >= 1400) return GUILD_F_TO_SSS_RANK_PLATE_PRIVILEGES_V18.S;
  if (pts >= 900) return GUILD_F_TO_SSS_RANK_PLATE_PRIVILEGES_V18.A;
  if (pts >= 520) return GUILD_F_TO_SSS_RANK_PLATE_PRIVILEGES_V18.B;
  if (pts >= 260) return GUILD_F_TO_SSS_RANK_PLATE_PRIVILEGES_V18.C;
  if (pts >= 100) return GUILD_F_TO_SSS_RANK_PLATE_PRIVILEGES_V18.D;
  if (pts >= 40) return GUILD_F_TO_SSS_RANK_PLATE_PRIVILEGES_V18.E;
  return GUILD_F_TO_SSS_RANK_PLATE_PRIVILEGES_V18.F;
}

// ============================================================================
// 1. 28 REGIONAL TRADE SPECIALTIES & CULINARY / CONTRABAND COMMODITIES
// ============================================================================

/**
 * 28 High-Identity Four Realms & Longbay Coast Regional Trade Specialties & Bulk Commodities.
 * Includes metallurgy ingots, dwarven spirits, coastal seafood, pearls, spices,
 * druid spirit herbs, culinary dairy/flour staples, underdark truffles & spores,
 * royal textiles, arcane reagents, contraband magitech scrolls, and sunken treasure maps.
 */

// ============================================================================
// 0B. 9 MAJOR LANDFORMS, URBAN-RURAL DEVELOPMENT TIERS & PACK DONKEY FREIGHT BONUSES
// ============================================================================

export const LANDFORM_TRADE_ZONES = Object.freeze({
  SOUTHERN_HARBOR_OCEAN: 'southern_harbor_ocean',
  ACTIVE_VOLCANO_CALDERA: 'active_volcano_caldera',
  FAULTED_HIGHLAND_PLATEAU: 'faulted_highland_plateau',
  ALPINE_SNOWPEAK_GLACIER: 'alpine_snowpeak_glacier',
  ALLUVIAL_CANAL_PLAINS: 'alluvial_canal_plains',
  RIVER_WATERFALL_GORGE: 'river_waterfall_gorge',
  ANCIENT_SYLVAN_FOREST: 'ancient_sylvan_forest',
  SUNKEN_KARST_MARSH: 'sunken_karst_marsh',
  COASTAL_CLIFF_COVE: 'coastal_cliff_cove',
});

export const URBAN_DEVELOPMENT_TIERS = Object.freeze({
  METROPOLIS_CANAL_PORT: Object.freeze({
    id: 'metropolis_canal_port',
    tierIndex: 4,
    nameZh: '运河港都与王畿大城',
    frontierResourceDemandPremium: 1.16,
    urbanCraftOriginDiscount: 0.92,
  }),
  FORTIFIED_CITADEL_HUB: Object.freeze({
    id: 'fortified_citadel_hub',
    tierIndex: 3,
    nameZh: '边塞重镇与学术高塔',
    frontierResourceDemandPremium: 1.10,
    urbanCraftOriginDiscount: 0.96,
  }),
  CRAFT_GUILD_TOWN: Object.freeze({
    id: 'craft_guild_town',
    tierIndex: 2,
    nameZh: '工坊集镇与林谷农集',
    frontierResourceDemandPremium: 1.02,
    urbanCraftOriginDiscount: 1.00,
  }),
  FRONTIER_MOUNTAIN_HAMLET: Object.freeze({
    id: 'frontier_mountain_hamlet',
    tierIndex: 1,
    nameZh: '边陲山村与矿牧营寨',
    frontierResourceDemandPremium: 0.92,
    urbanCraftDemandPremium: 1.18,
  }),
});

export const MARKET_LANDFORM_AND_DEVELOPMENT_INDEX = Object.freeze({
  market_mill_gorge_forge: Object.freeze({
    landformZone: LANDFORM_TRADE_ZONES.RIVER_WATERFALL_GORGE,
    developmentTier: 'craft_guild_town',
    isMountainRuggedRoute: true,
  }),
  market_ravencrown_royal_chamber: Object.freeze({
    landformZone: LANDFORM_TRADE_ZONES.ALLUVIAL_CANAL_PLAINS,
    developmentTier: 'metropolis_canal_port',
    isMountainRuggedRoute: false,
  }),
  market_copperanvil_mining_exchange: Object.freeze({
    landformZone: LANDFORM_TRADE_ZONES.FAULTED_HIGHLAND_PLATEAU,
    developmentTier: 'fortified_citadel_hub',
    isMountainRuggedRoute: true,
  }),
  market_greyhaven_seatrade: Object.freeze({
    landformZone: LANDFORM_TRADE_ZONES.SOUTHERN_HARBOR_OCEAN,
    developmentTier: 'metropolis_canal_port',
    isMountainRuggedRoute: false,
  }),
  market_emerald_druid_herb: Object.freeze({
    landformZone: LANDFORM_TRADE_ZONES.ANCIENT_SYLVAN_FOREST,
    developmentTier: 'craft_guild_town',
    isMountainRuggedRoute: false,
  }),
  market_silverwatch_quartermaster: Object.freeze({
    landformZone: LANDFORM_TRADE_ZONES.FAULTED_HIGHLAND_PLATEAU,
    developmentTier: 'fortified_citadel_hub',
    isMountainRuggedRoute: true,
  }),
  market_starfall_arcane_atelier: Object.freeze({
    landformZone: LANDFORM_TRADE_ZONES.ALPINE_SNOWPEAK_GLACIER,
    developmentTier: 'fortified_citadel_hub',
    isMountainRuggedRoute: true,
  }),
  market_windmill_granary_bazaar: Object.freeze({
    landformZone: LANDFORM_TRADE_ZONES.ALLUVIAL_CANAL_PLAINS,
    developmentTier: 'craft_guild_town',
    isMountainRuggedRoute: false,
  }),
  market_myconid_spore_bazaar: Object.freeze({
    landformZone: LANDFORM_TRADE_ZONES.SUNKEN_KARST_MARSH,
    developmentTier: 'frontier_mountain_hamlet',
    isMountainRuggedRoute: true,
  }),
  market_blackwake_shadow_port: Object.freeze({
    landformZone: LANDFORM_TRADE_ZONES.COASTAL_CLIFF_COVE,
    developmentTier: 'craft_guild_town',
    isMountainRuggedRoute: false,
  }),
  market_greystar_adventurer_guild: Object.freeze({
    landformZone: LANDFORM_TRADE_ZONES.ALLUVIAL_CANAL_PLAINS,
    developmentTier: 'metropolis_canal_port',
    isMountainRuggedRoute: false,
  }),
  market_oldroad_roving_caravan: Object.freeze({
    landformZone: LANDFORM_TRADE_ZONES.FAULTED_HIGHLAND_PLATEAU,
    developmentTier: 'craft_guild_town',
    isMountainRuggedRoute: true,
  }),
  market_southbay_canal_grand_harbor: Object.freeze({
    landformZone: LANDFORM_TRADE_ZONES.SOUTHERN_HARBOR_OCEAN,
    developmentTier: 'metropolis_canal_port',
    isMountainRuggedRoute: false,
  }),
  market_cinder_caldera_sulfur_camp: Object.freeze({
    landformZone: LANDFORM_TRADE_ZONES.ACTIVE_VOLCANO_CALDERA,
    developmentTier: 'frontier_mountain_hamlet',
    isMountainRuggedRoute: true,
  }),
  market_highland_plateau_yak_village: Object.freeze({
    landformZone: LANDFORM_TRADE_ZONES.FAULTED_HIGHLAND_PLATEAU,
    developmentTier: 'frontier_mountain_hamlet',
    isMountainRuggedRoute: true,
  }),
  market_frostpeak_snowline_hermitage: Object.freeze({
    landformZone: LANDFORM_TRADE_ZONES.ALPINE_SNOWPEAK_GLACIER,
    developmentTier: 'frontier_mountain_hamlet',
    isMountainRuggedRoute: true,
  }),
});

export const PACK_BEAST_MOUNTAIN_TRADE_BONUSES = Object.freeze({
  pack_donkey: Object.freeze({
    beastId: 'pack_donkey',
    nameZh: '灰耳行商驮驴',
    carryWeightBonusKg: 90,
    baseSpecialtyProfitBonusRate: 0.18,
    mountainRouteExtraBonusRate: 0.06, // +24% total on rugged mountain/volcano/plateau/snowpeak trade routes!
    slopeAndMudPenaltyIgnored: true,
  }),
  caravan_mule: Object.freeze({
    beastId: 'caravan_mule',
    nameZh: '栗毛耐力商队驮骡',
    carryWeightBonusKg: 75,
    baseSpecialtyProfitBonusRate: 0.12,
    mountainRouteExtraBonusRate: 0.06, // +18% total on plateau/wilderness mineral & timber bulk hauls!
    gatheringHaulMultiplier: 2.0,
  }),
  highland_draft_yak_ox: Object.freeze({
    beastId: 'highland_draft_yak_ox',
    nameZh: '高原长毛挽重牦牛',
    carryWeightBonusKg: 120,
    baseSpecialtyProfitBonusRate: 0.15,
    mountainRouteExtraBonusRate: 0.07, // +22% total on snowpeak blizzard & plateau heavy freight!
    blizzardColdImmune: true,
  }),
  bactrian_pack_camel: Object.freeze({
    beastId: 'bactrian_pack_camel',
    nameZh: '荒原双峰行商驮驼',
    carryWeightBonusKg: 135,
    minSupplyChainCapacityKg: 105,
    baseSpecialtyProfitBonusRate: 0.22,
    mountainRouteExtraBonusRate: 0.08, // +30% total on cross-polity plateau/volcano/steppe caravan routes!
    droughtAndVolcanicAshImmune: true,
  }),
  nomad_steppe_courser: Object.freeze({
    beastId: 'nomad_steppe_courser',
    nameZh: '敕勒草原追风骏马',
    carryWeightBonusKg: 30,
    baseSpecialtyProfitBonusRate: 0.06,
    mountainRouteExtraBonusRate: 0.02,
    ignoresGrasslandSlopePenalty: true,
  }),
});

/**
 * V17 Wave-12: 15-Power Diplomatic Mapping for All Regional & Neutral Enclave Trade Markets
 */
export const MARKET_TO_FIFTEEN_POWER_MAP = Object.freeze({
  market_mill_gorge_forge: 'kingdom_crowncrag_east',
  market_ravencrown_royal_chamber: 'kingdom_crowncrag_east',
  market_copperanvil_mining_exchange: 'kingdom_copperanvil_west',
  market_greyhaven_seatrade: 'kingdom_greyharbor_south',
  market_emerald_druid_herb: 'neutral_druidic_grove_circle',
  market_silverwatch_quartermaster: 'kingdom_frostspine_north',
  market_starfall_arcane_atelier: 'neutral_astral_monastic_order',
  market_windmill_granary_bazaar: 'kingdom_crowncrag_east',
  market_myconid_spore_bazaar: 'neutral_mistfen_apothecary_coven',
  market_blackwake_shadow_port: 'faction_blacksail_pirate_fleet',
  market_greystar_adventurer_guild: 'neutral_free_caravan_harbor_league',
  market_oldroad_roving_caravan: 'neutral_free_caravan_harbor_league',
  market_southbay_canal_grand_harbor: 'kingdom_greyharbor_south',
  market_cinder_caldera_sulfur_camp: 'neutral_clockwork_relic_expedition',
  market_highland_plateau_yak_village: 'neutral_steppe_nomad_khanate',
  market_frostpeak_snowline_hermitage: 'kingdom_frostspine_north',
  market_enclave_chile_nomad_camp: 'neutral_steppe_nomad_khanate',
  market_enclave_emerald_druid_grove: 'neutral_druidic_grove_circle',
  market_enclave_ironvein_forge_hall: 'kingdom_copperanvil_west',
  market_enclave_cloudpeak_astral_abbey: 'neutral_astral_monastic_order',
  market_enclave_mithril_clockwork_depot: 'neutral_clockwork_relic_expedition',
  market_enclave_mistfen_apothecary_hut: 'neutral_mistfen_apothecary_coven',
  market_enclave_free_caravanserai_hub: 'neutral_free_caravan_harbor_league'
});

/**
 * V17 Wave-12: Four-Season Climate Dynamic Market Pricing & Stock Profiles
 * - spring: 春融灵草复苏与修缮开炉季 (herbs/spores abundant -15%, timber & cold-iron demand +22%)
 * - summer: 盛夏海港香料季风旺季 (spices, pearls, seafood & silk brocade +35% peak demand)
 * - autumn: 金秋丰收粮草盈余季 (wheat flour, dairy, cheese, honey & farm produce -24% origin surplus, +60% stock)
 * - winter: 凛冬北境皮毛热汤溢价季 (furs, cured venison, dwarven firewine, forge coke & hot stews/cooked dishes +40% premium!)
 */
export const SEASONAL_CLIMATE_TRADE_PROFILES = Object.freeze({
  spring: Object.freeze({
    id: 'spring',
    nameZh: '春融苏生季',
    headlineZh: '春融雪消百草萌发：林地灵草与荧光孢囊采收丰沛，各城修缮船坞对橡木冷铁需求上扬。',
    originDiscountTags: Object.freeze(['herb', 'spore']),
    originBuyMultiplier: 0.85,
    originStockMultiplier: 1.35,
    highSeasonTags: Object.freeze(['timber', 'cold_iron', 'shipbuilding', 'fortification']),
    highSeasonSellMultiplier: 1.22,
    highSeasonBuyMultiplier: 1.18
  }),
  summer: Object.freeze({
    id: 'summer',
    nameZh: '盛夏季风旺季',
    headlineZh: '南海盛夏季风满帆：海港远洋香料、迷雾海珠与织金绒锦迎来年度贸易旺季（溢价 +35%）。',
    originDiscountTags: Object.freeze(['fish', 'maritime_catch']),
    originBuyMultiplier: 0.88,
    originStockMultiplier: 1.50,
    highSeasonTags: Object.freeze(['spice', 'pearl', 'maritime', 'luxury', 'textile']),
    highSeasonSellMultiplier: 1.35,
    highSeasonBuyMultiplier: 1.28
  }),
  autumn: Object.freeze({
    id: 'autumn',
    nameZh: '金秋丰收盈余季',
    headlineZh: '风车河谷金秋大熟：金穗冬麦、陈年干酪、鲜奶油与橡树浓蜜粮草盈余（产地采购减免 -24%，库存 +60%）。',
    originDiscountTags: Object.freeze(['grain', 'dairy', 'honey', 'ration', 'farm_crop']),
    originBuyMultiplier: 0.76,
    originStockMultiplier: 1.60,
    highSeasonTags: Object.freeze(['truffle', 'festival_feast']),
    highSeasonSellMultiplier: 1.24,
    highSeasonBuyMultiplier: 1.16
  }),
  winter: Object.freeze({
    id: 'winter',
    nameZh: '凛冬北境封山季',
    headlineZh: '霜脊暴雪封冻北境：御寒皮毛、烟熏鹿肉、矮人火酒、深井焦炭与营地驱寒热汤全线溢价 +40%！',
    originDiscountTags: Object.freeze(['ice_crystal']),
    originBuyMultiplier: 0.90,
    originStockMultiplier: 1.15,
    highSeasonTags: Object.freeze(['winter_provision', 'fur', 'pelt', 'venison', 'spirits', 'smoked_meat', 'fuel', 'hot_stew']),
    highSeasonCategories: Object.freeze(['cooked_dish']),
    highSeasonSellMultiplier: 1.40,
    highSeasonBuyMultiplier: 1.36
  })
});

export function resolveMarketSeasonalMultiplier(seasonId = 'autumn', marketId = null, item = null, isBuying = true) {
  const profile = SEASONAL_CLIMATE_TRADE_PROFILES[String(seasonId || 'autumn').toLowerCase()] || SEASONAL_CLIMATE_TRADE_PROFILES.autumn;
  if (!item || typeof item !== 'object') {
    return { seasonId: profile.id, seasonNameZh: profile.nameZh, multiplier: 1.0, matchedReasonZh: null };
  }
  const tags = Array.isArray(item.tags) ? item.tags : [];
  const cat = String(item.category || '');
  const idStr = String(item.id || '').toLowerCase();

  const isWinterFurOrStew =
    profile.id === 'winter' &&
    (cat === 'cooked_dish' ||
      idStr.includes('fur') ||
      idStr.includes('pelt') ||
      idStr.includes('wool') ||
      idStr.includes('stew') ||
      idStr.includes('soup') ||
      idStr.includes('firewine') ||
      idStr.includes('venison') ||
      idStr.includes('kumis'));

  const matchesHighSeason =
    isWinterFurOrStew ||
    (Array.isArray(profile.highSeasonCategories) && profile.highSeasonCategories.includes(cat)) ||
    tags.some((t) => profile.highSeasonTags.includes(t));

  const matchesOriginSurplus = tags.some((t) => profile.originDiscountTags.includes(t));
  const market = marketId ? REGIONAL_TRADE_MARKETS[marketId] : null;
  const isOriginMarket = Boolean(market?.abundantSpecialties?.[item.id]) || (Array.isArray(item.originMarkets) && item.originMarkets.includes(marketId));

  if (isBuying && matchesOriginSurplus && isOriginMarket) {
    return {
      seasonId: profile.id,
      seasonNameZh: profile.nameZh,
      multiplier: profile.originBuyMultiplier,
      matchedReasonZh: `${profile.nameZh}产地丰收盈余（采购 x${profile.originBuyMultiplier}）`
    };
  }
  if (matchesHighSeason) {
    const mult = isBuying ? profile.highSeasonBuyMultiplier : profile.highSeasonSellMultiplier;
    return {
      seasonId: profile.id,
      seasonNameZh: profile.nameZh,
      multiplier: mult,
      matchedReasonZh: `${profile.nameZh}当令紧俏溢价（x${mult}）`
    };
  }
  if (!isBuying && matchesOriginSurplus && isOriginMarket) {
    return {
      seasonId: profile.id,
      seasonNameZh: profile.nameZh,
      multiplier: Number((profile.originBuyMultiplier * 0.92).toFixed(3)),
      matchedReasonZh: `${profile.nameZh}产地粮草充盈回落`
    };
  }
  return {
    seasonId: profile.id,
    seasonNameZh: profile.nameZh,
    multiplier: 1.0,
    matchedReasonZh: null
  };
}

export const TRADE_COMMODITIES_CATALOG = Object.freeze({
  // 1. 精炼冷铁锭
  comm_refined_cold_iron_ingot: {
    id: 'comm_refined_cold_iron_ingot',
    name: '【精炼冷铁锭】',
    nameEn: 'Refined Cold-Iron Ingot Crate',
    category: 'trade_commodity',
    subCategory: 'metallurgy',
    rarity: 'uncommon',
    icon: TRADE_ICON_KEYS.ANVIL,
    baseValue: 68,
    weightKg: 8.0,
    stackable: true,
    originMarkets: ['market_mill_gorge_forge', 'market_copperanvil_mining_exchange'],
    highDemandMarkets: ['market_silverwatch_quartermaster', 'market_ravencrown_royal_chamber'],
    tags: ['metal', 'cold_iron', 'military_supply', 'forge'],
    lore: '水力双锻脱渣的北境冷铁，泛幽蓝寒芒，乃铸造破魔兵甲的战略主材。',
    summaryZh: '双锻破魔冷铁，军塞与边城刚需'
  },
  // 2. 矮人火酒
  comm_dwarven_firewine: {
    id: 'comm_dwarven_firewine',
    name: '【矮人火酒】',
    nameEn: 'Copperanvil Dwarven Firewine Cask',
    category: 'trade_commodity',
    subCategory: 'spirits',
    rarity: 'uncommon',
    icon: TRADE_ICON_KEYS.FIREBALL,
    baseValue: 62,
    weightKg: 6.0,
    stackable: true,
    isCookingIngredient: true,
    culinaryRole: 'seasoning_spirit',
    originMarkets: ['market_copperanvil_mining_exchange', 'market_mill_gorge_forge'],
    highDemandMarkets: ['market_silverwatch_quartermaster', 'market_ravencrown_royal_chamber', 'market_oldroad_roving_caravan'],
    tags: ['spirits', 'winter_provision', 'dwarven', 'culinary'],
    lore: '火椒与焦麦芽陈酿三载的赤铜烈酒，一口驱散霜脊寒毒，边军争相换购。',
    summaryZh: '三年陈酿御寒烈酒，边塞戍卒紧缺'
  },
  // 3. 秘银原矿
  comm_raw_mithral_ore: {
    id: 'comm_raw_mithral_ore',
    name: '【秘银原矿】',
    nameEn: 'Deep-Vein Raw Mithral Ore',
    category: 'trade_commodity',
    subCategory: 'precious_ore',
    rarity: 'rare',
    icon: TRADE_ICON_KEYS.ANVIL,
    baseValue: 148,
    weightKg: 5.5,
    stackable: true,
    originMarkets: ['market_copperanvil_mining_exchange', 'market_mill_gorge_forge'],
    highDemandMarkets: ['market_starfall_arcane_atelier', 'market_silverwatch_quartermaster', 'market_ravencrown_royal_chamber'],
    tags: ['metal', 'mithral', 'arcane_material', 'precious'],
    lore: '铜砧深脉凿出的银白秘银原矿，质轻坚逾精钢，铭刻星盘与铸甲皆千金难求。',
    summaryZh: '深脉高纯秘银，奥术与铸甲至宝'
  },
  // 4. 海盐烟熏银鲑
  comm_sea_salt_smoked_salmon: {
    id: 'comm_sea_salt_smoked_salmon',
    name: '【海盐烟熏银鲑】',
    nameEn: 'Sea-Salt Smoked Silver Salmon',
    category: 'trade_commodity',
    subCategory: 'seafood',
    rarity: 'common',
    icon: TRADE_ICON_KEYS.PACK,
    baseValue: 46,
    weightKg: 3.5,
    stackable: true,
    isCookingIngredient: true,
    culinaryRole: 'prime_seafood',
    originMarkets: ['market_greyhaven_seatrade'],
    highDemandMarkets: ['market_copperanvil_mining_exchange', 'market_silverwatch_quartermaster', 'market_starfall_arcane_atelier'],
    tags: ['seafood', 'smoked_meat', 'winter_provision', 'culinary'],
    lore: '粗盐赤杨慢熏七昼夜的长湾海岸银鲑，咸香紧实久贮不腐，远销内陆山城。',
    summaryZh: '赤杨慢熏海味，耐贮行军佳肴'
  },
  // 5. 迷雾珍珠贝
  comm_mist_pearl_oyster: {
    id: 'comm_mist_pearl_oyster',
    name: '【迷雾珍珠贝】',
    nameEn: 'Mist-Shoal Iridescent Pearl Oyster',
    category: 'trade_commodity',
    subCategory: 'luxury_gem',
    rarity: 'rare',
    icon: TRADE_ICON_KEYS.CROWN,
    baseValue: 132,
    weightKg: 2.5,
    stackable: true,
    originMarkets: ['market_greyhaven_seatrade'],
    highDemandMarkets: ['market_ravencrown_royal_chamber', 'market_starfall_arcane_atelier'],
    tags: ['luxury', 'pearl', 'arcane_focus', 'maritime'],
    lore: '灰港浓雾暗礁采获的月晕珠贝，流转破幻银辉，兼作冠冕珍饰与鉴定法媒。',
    summaryZh: '破幻月晕海珠，权贵与法师重金求购'
  },
  // 6. 香料胡椒
  comm_crimson_spice_pepper: {
    id: 'comm_crimson_spice_pepper',
    name: '【香料胡椒】',
    nameEn: 'Southern Archipelago Spice Pepper',
    category: 'trade_commodity',
    subCategory: 'spice',
    rarity: 'uncommon',
    icon: TRADE_ICON_KEYS.FIREBALL,
    baseValue: 76,
    weightKg: 2.0,
    stackable: true,
    isCookingIngredient: true,
    culinaryRole: 'exotic_spice',
    culinaryTier: 'high',
    originMarkets: ['market_greyhaven_seatrade', 'market_blackwake_shadow_port'],
    highDemandMarkets: ['market_ravencrown_royal_chamber', 'market_windmill_granary_bazaar', 'market_copperanvil_mining_exchange'],
    tags: ['spice', 'culinary', 'maritime', 'luxury'],
    lore: '横渡风暴海运抵的赤金胡椒与豆蔻，指尖一撮即成王室珍馐，素称内陆黑金。',
    summaryZh: '远洋赤金辛香料，王室宴席黑金'
  },
  // 7. 月瓣灵草
  comm_moonpetal_spirit_herb: {
    id: 'comm_moonpetal_spirit_herb',
    name: '【月瓣灵草】',
    nameEn: 'Emerald Moonpetal Spirit Herb',
    category: 'trade_commodity',
    subCategory: 'herbology',
    rarity: 'uncommon',
    icon: TRADE_ICON_KEYS.HEAL,
    baseValue: 72,
    weightKg: 1.2,
    stackable: true,
    isCookingIngredient: true,
    culinaryRole: 'herbal_infusion',
    originMarkets: ['market_emerald_druid_herb'],
    highDemandMarkets: ['market_starfall_arcane_atelier', 'market_greystar_adventurer_guild', 'market_ravencrown_royal_chamber'],
    tags: ['herb', 'alchemy', 'healing', 'anti_quicksilver'],
    lore: '翠环泉眼迎月舒展的银脉灵草，可涤荡银汞毒素并安抚魔网躁动。',
    summaryZh: '涤除银汞毒素的高阶圣愈主材'
  },
  // 8. 千年橡树蜜
  comm_millennial_oak_honey: {
    id: 'comm_millennial_oak_honey',
    name: '【千年橡树蜜】',
    nameEn: 'Millennial Sacred-Oak Amber Honey',
    category: 'trade_commodity',
    subCategory: 'culinary_nectar',
    rarity: 'uncommon',
    icon: TRADE_ICON_KEYS.POTION,
    baseValue: 64,
    weightKg: 2.8,
    stackable: true,
    isCookingIngredient: true,
    culinaryRole: 'high_sweetener',
    culinaryTier: 'high',
    originMarkets: ['market_emerald_druid_herb'],
    highDemandMarkets: ['market_windmill_granary_bazaar', 'market_ravencrown_royal_chamber', 'market_greystar_adventurer_guild'],
    tags: ['culinary', 'honey', 'druid', 'festival_feast'],
    lore: '金环灵蜂采古橡花露酿就的琥珀浓蜜，清甜带松脂香，宜烘焙亦宜入药。',
    summaryZh: '古橡琥珀浓蜜，庆典烘焙极品'
  },
  // 9. 金穗麦粉
  comm_goldenspike_wheat_flour: {
    id: 'comm_goldenspike_wheat_flour',
    name: '【金穗麦粉】',
    nameEn: 'Goldenspike Stone-Milled Flour Sack',
    category: 'trade_commodity',
    subCategory: 'culinary_staple',
    rarity: 'common',
    icon: TRADE_ICON_KEYS.PACK,
    baseValue: 32,
    weightKg: 6.5,
    stackable: true,
    isCookingIngredient: true,
    culinaryRole: 'staple_grain',
    culinaryTier: 'high',
    originMarkets: ['market_windmill_granary_bazaar'],
    highDemandMarkets: ['market_copperanvil_mining_exchange', 'market_silverwatch_quartermaster', 'market_myconid_spore_bazaar'],
    tags: ['grain', 'culinary', 'ration', 'winter_provision'],
    lore: '向阳坡冬麦经青石风磨细研的雪白面粉，麦香醇厚，乃山城与军营口粮根基。',
    summaryZh: '青石细研冬麦粉，全境大宗口粮'
  },
  // 10. 陈年羊奶干酪
  comm_aged_ewe_cheese: {
    id: 'comm_aged_ewe_cheese',
    name: '【陈年羊奶干酪】',
    nameEn: 'Cellar-Aged Highland Ewe Cheese',
    category: 'trade_commodity',
    subCategory: 'culinary_dairy',
    rarity: 'common',
    icon: TRADE_ICON_KEYS.PACK,
    baseValue: 44,
    weightKg: 3.2,
    stackable: true,
    isCookingIngredient: true,
    culinaryRole: 'aged_dairy',
    culinaryTier: 'high',
    originMarkets: ['market_windmill_granary_bazaar'],
    highDemandMarkets: ['market_greyhaven_seatrade', 'market_copperanvil_mining_exchange', 'market_greystar_adventurer_guild'],
    tags: ['dairy', 'culinary', 'ration', 'festival_feast'],
    lore: '蜂蜡封皮岩窖熟化十八个月的硬质干酪，咸鲜浓郁，极耐远航与荒野颠簸。',
    summaryZh: '岩窖熟化硬干酪，远行耐饥上品'
  },
  // 11. 鲜奶油
  comm_fresh_sweet_cream: {
    id: 'comm_fresh_sweet_cream',
    name: '【鲜奶油】',
    nameEn: 'Ice-crock Churned Sweet Cream',
    category: 'trade_commodity',
    subCategory: 'culinary_dairy',
    rarity: 'uncommon',
    icon: TRADE_ICON_KEYS.POTION,
    baseValue: 52,
    weightKg: 2.2,
    stackable: true,
    isCookingIngredient: true,
    culinaryRole: 'rich_cream_base',
    culinaryTier: 'high',
    originMarkets: ['market_windmill_granary_bazaar'],
    highDemandMarkets: ['market_ravencrown_royal_chamber', 'market_starfall_arcane_atelier', 'market_emerald_druid_herb'],
    tags: ['dairy', 'culinary', 'festival_feast', 'high_cuisine'],
    lore: '破晓撇取头层脂乳并以寒冰陶罐封存的丝滑鲜奶油，宫廷浓汤与甜点灵魂辅料。',
    summaryZh: '冰罐头层鲜脂乳，高阶宴席辅料'
  },
  // 12. 幽暗黑松露
  comm_underdark_black_truffle: {
    id: 'comm_underdark_black_truffle',
    name: '【幽暗黑松露】',
    nameEn: 'Underland Velvet Black Truffle',
    category: 'trade_commodity',
    subCategory: 'culinary_delicacy',
    rarity: 'rare',
    icon: TRADE_ICON_KEYS.EYE,
    baseValue: 126,
    weightKg: 1.5,
    stackable: true,
    isCookingIngredient: true,
    culinaryRole: 'supreme_delicacy',
    culinaryTier: 'high',
    originMarkets: ['market_myconid_spore_bazaar', 'market_emerald_druid_herb'],
    highDemandMarkets: ['market_ravencrown_royal_chamber', 'market_windmill_granary_bazaar'],
    tags: ['fungus', 'truffle', 'culinary', 'festival_feast', 'luxury'],
    lore: '幽暗天坑古树根与灵菌共生的墨玉块菌，异香迷醉，冬至宴季主厨竞相争抢。',
    summaryZh: '天坑墨玉块菌，冬至御宴珍馐'
  },
  // 13. 霜脊烟熏鹿肉
  comm_frostspine_cured_venison: {
    id: 'comm_frostspine_cured_venison',
    name: '【霜脊烟熏鹿肉】',
    nameEn: 'Frostspine Juniper-Smoked Venison',
    category: 'trade_commodity',
    subCategory: 'cured_meat',
    rarity: 'uncommon',
    icon: TRADE_ICON_KEYS.PACK,
    baseValue: 58,
    weightKg: 4.2,
    stackable: true,
    isCookingIngredient: true,
    culinaryRole: 'prime_game_meat',
    culinaryTier: 'high',
    originMarkets: ['market_greystar_adventurer_guild', 'market_emerald_druid_herb'],
    highDemandMarkets: ['market_silverwatch_quartermaster', 'market_ravencrown_royal_chamber', 'market_copperanvil_mining_exchange'],
    tags: ['meat', 'smoked_meat', 'venison', 'winter_provision', 'festival_feast', 'culinary'],
    lore: '佐杜松子与岩盐风干熏制的霜脊雪鹿腿肉，兼具行军耐饥与山野风味。',
    summaryZh: '杜松熏制雪鹿肉，行军宴饮两宜'
  },
  // 14. 冰泉虹鳟鲜鱼箱
  comm_mountain_rainbow_trout_crate: {
    id: 'comm_mountain_rainbow_trout_crate',
    name: '【冰泉虹鳟鲜鱼箱】',
    nameEn: 'Glacial Gorge Rainbow Trout Crate',
    category: 'trade_commodity',
    subCategory: 'seafood',
    rarity: 'uncommon',
    icon: TRADE_ICON_KEYS.FROST,
    baseValue: 54,
    weightKg: 4.0,
    stackable: true,
    isCookingIngredient: true,
    culinaryRole: 'fresh_river_fish',
    culinaryTier: 'high',
    originMarkets: ['market_mill_gorge_forge', 'market_greyhaven_seatrade'],
    highDemandMarkets: ['market_ravencrown_royal_chamber', 'market_windmill_granary_bazaar'],
    tags: ['fish', 'rainbow_trout', 'culinary', 'festival_feast'],
    lore: '碎冰封存鲜运的瀑布冷泉彩鳞虹鳟，细嫩无腥，长湾海岸冬至宴头道河鲜。',
    summaryZh: '冷泉碎冰鲜虹鳟，宴席头道河鲜'
  },
  // 15. 深井焦炭货箱
  comm_coal_forge_coke: {
    id: 'comm_coal_forge_coke',
    name: '【深井焦炭货箱】',
    nameEn: 'Deep-Shaft High-Heat Forge Coke',
    category: 'trade_commodity',
    subCategory: 'industrial_fuel',
    rarity: 'common',
    icon: TRADE_ICON_KEYS.FIREBALL,
    baseValue: 36,
    weightKg: 9.0,
    stackable: true,
    originMarkets: ['market_copperanvil_mining_exchange', 'market_mill_gorge_forge'],
    highDemandMarkets: ['market_silverwatch_quartermaster', 'market_ravencrown_royal_chamber'],
    tags: ['fuel', 'forge', 'military_supply'],
    lore: '矮人焦炉提纯的无烟精焦炭，焰温足以熔锻冷铁，乃过冬与军械开炉刚需。',
    summaryZh: '高温无烟精焦炭，军械锻炉燃料'
  },
  // 16. 水车硬橡木料
  comm_waterwheel_oak_timber: {
    id: 'comm_waterwheel_oak_timber',
    name: '【水车硬橡木料】',
    nameEn: 'Mill-Sawn Seasoned Oak Timber',
    category: 'trade_commodity',
    subCategory: 'timber',
    rarity: 'common',
    icon: TRADE_ICON_KEYS.ANVIL,
    baseValue: 40,
    weightKg: 8.5,
    stackable: true,
    originMarkets: ['market_mill_gorge_forge'],
    highDemandMarkets: ['market_greyhaven_seatrade', 'market_ravencrown_royal_chamber', 'market_silverwatch_quartermaster'],
    tags: ['timber', 'shipbuilding', 'fortification'],
    lore: '巨型水车锯坊裁切阴干的白橡厚板，致密抗腐，造船修补龙骨与筑城皆赖此材。',
    summaryZh: '阴干抗腐白橡木，造船筑城良材'
  },
  // 17. 鸦冠织金绒锦
  comm_ravencrown_velvet_brocade: {
    id: 'comm_ravencrown_velvet_brocade',
    name: '【鸦冠织金绒锦】',
    nameEn: 'Ravencrown Gold-Spun Velvet Brocade',
    category: 'trade_commodity',
    subCategory: 'luxury_textile',
    rarity: 'rare',
    icon: TRADE_ICON_KEYS.CROWN,
    baseValue: 118,
    weightKg: 3.0,
    stackable: true,
    originMarkets: ['market_ravencrown_royal_chamber'],
    highDemandMarkets: ['market_greyhaven_seatrade', 'market_oldroad_roving_caravan', 'market_starfall_arcane_atelier'],
    tags: ['textile', 'luxury', 'royal'],
    lore: '蚕丝混纺赤金细线织就的鸦冠天鹅绒锦，转售外海豪商或裁制礼仪法袍利润惊人。',
    summaryZh: '织金天鹅绒锦，外海与法袍奢品'
  },
  // 18. 皇家商会银票契匣
  comm_royal_mint_bullion_bond: {
    id: 'comm_royal_mint_bullion_bond',
    name: '【皇家商会银票契匣】',
    nameEn: 'Royal Chamber Verified Bullion Bond',
    category: 'trade_commodity',
    subCategory: 'bullion_finance',
    rarity: 'rare',
    icon: TRADE_ICON_KEYS.SCROLL,
    baseValue: 160,
    weightKg: 1.0,
    stackable: true,
    originMarkets: ['market_ravencrown_royal_chamber'],
    highDemandMarkets: ['market_blackwake_shadow_port', 'market_oldroad_roving_caravan', 'market_copperanvil_mining_exchange'],
    tags: ['finance', 'bullion', 'clean_silver'],
    lore: '皇家总账房火漆核验的足色纯银兑付契票，假币横行之际被各路暗港奉为硬通货。',
    summaryZh: '火漆足色银票，全境公认硬通货'
  },
  // 19. 白银祝圣军械箱
  comm_silverwatch_blessed_munitions: {
    id: 'comm_silverwatch_blessed_munitions',
    name: '【白银祝圣军械箱】',
    nameEn: 'Silverwatch Consecrated Bolt & Blade Crate',
    category: 'trade_commodity',
    subCategory: 'military_ordnance',
    rarity: 'uncommon',
    icon: TRADE_ICON_KEYS.SHIELD,
    baseValue: 96,
    weightKg: 7.0,
    stackable: true,
    originMarkets: ['market_silverwatch_quartermaster'],
    highDemandMarkets: ['market_greystar_adventurer_guild', 'market_mill_gorge_forge', 'market_oldroad_roving_caravan'],
    tags: ['military_supply', 'consecrated', 'anti_undead'],
    lore: '铁匠与随军牧师联手封箱的镀银重弩矢及退魔膏，克制死灵与深渊魔物。',
    summaryZh: '镀银退魔军械，讨伐死灵紧缺货'
  },
  // 20. 净焰驱邪圣香
  comm_inquisitor_warding_incense: {
    id: 'comm_inquisitor_warding_incense',
    name: '【净焰驱邪圣香】',
    nameEn: 'Dawnfire Exorcism Censer Incense',
    category: 'trade_commodity',
    subCategory: 'sacred_reagent',
    rarity: 'uncommon',
    icon: TRADE_ICON_KEYS.HEAL,
    baseValue: 82,
    weightKg: 1.8,
    stackable: true,
    originMarkets: ['market_silverwatch_quartermaster'],
    highDemandMarkets: ['market_myconid_spore_bazaar', 'market_ravencrown_royal_chamber', 'market_emerald_druid_herb'],
    tags: ['sacred', 'incense', 'anti_abyss'],
    lore: '白乳香与晨曦圣盐压制的驱邪香饼，燃之可隔绝深渊低语与腐尸瘴气。',
    summaryZh: '隔绝深渊低语的净焰驱邪香饼'
  },
  // 21. 星陨谐振星晶
  comm_starfall_astral_crystal: {
    id: 'comm_starfall_astral_crystal',
    name: '【星陨谐振星晶】',
    nameEn: 'Starfall Planar Resonance Crystal',
    category: 'trade_commodity',
    subCategory: 'arcane_reagent',
    rarity: 'rare',
    icon: TRADE_ICON_KEYS.ELDRITCH,
    baseValue: 142,
    weightKg: 1.6,
    stackable: true,
    originMarkets: ['market_starfall_arcane_atelier'],
    highDemandMarkets: ['market_copperanvil_mining_exchange', 'market_blackwake_shadow_port', 'market_ravencrown_royal_chamber'],
    tags: ['arcane', 'crystal', 'planar'],
    lore: '流星坠地凝结的紫曜奥术晶簇，可稳固高环法术频率，符文匠与秘术师视若珍宝。',
    summaryZh: '紫曜奥术谐振晶，高环法术核心'
  },
  // 22. 银月羊皮奥术墨匣
  comm_vellum_arcane_ink_set: {
    id: 'comm_vellum_arcane_ink_set',
    name: '【银月羊皮奥术墨匣】',
    nameEn: 'Silvermoon Vellum & Luminous Ink Coffer',
    category: 'trade_commodity',
    subCategory: 'arcane_scribing',
    rarity: 'uncommon',
    icon: TRADE_ICON_KEYS.SCROLL,
    baseValue: 88,
    weightKg: 2.0,
    stackable: true,
    originMarkets: ['market_starfall_arcane_atelier'],
    highDemandMarkets: ['market_greystar_adventurer_guild', 'market_ravencrown_royal_chamber', 'market_silverwatch_quartermaster'],
    tags: ['arcane', 'scribing', 'scroll_material'],
    lore: '古法调制的星尘荧光墨与无瑕胎羊皮卷，抄录高环卷轴与魔法契约必备耗材。',
    summaryZh: '星尘墨与胎羊皮，抄录法卷耗材'
  },
  // 23. 荧光治愈孢子囊
  comm_luminescent_healing_spore_sac: {
    id: 'comm_luminescent_healing_spore_sac',
    name: '【荧光治愈孢子囊】',
    nameEn: 'Myconid Luminescent Healing Spore Sac',
    category: 'trade_commodity',
    subCategory: 'underdark_alchemy',
    rarity: 'uncommon',
    icon: TRADE_ICON_KEYS.HEAL,
    baseValue: 74,
    weightKg: 1.4,
    stackable: true,
    originMarkets: ['market_myconid_spore_bazaar'],
    highDemandMarkets: ['market_greystar_adventurer_guild', 'market_mill_gorge_forge', 'market_emerald_druid_herb'],
    tags: ['spore', 'healing', 'underdark', 'anti_quicksilver'],
    lore: '孢母赐予的碧蓝微光孢囊，轻捏即凝血生肌并中和矿毒，地底探险佣兵必备。',
    summaryZh: '凝血解毒荧光孢囊，探险急救佳品'
  },
  // 24. 地脉共鸣琥珀菌
  comm_echo_amber_fungus: {
    id: 'comm_echo_amber_fungus',
    name: '【地脉共鸣琥珀菌】',
    nameEn: 'Leyline Echo-Amber Mycelium Cluster',
    category: 'trade_commodity',
    subCategory: 'underdark_reagent',
    rarity: 'rare',
    icon: TRADE_ICON_KEYS.EYE,
    baseValue: 128,
    weightKg: 1.8,
    stackable: true,
    originMarkets: ['market_myconid_spore_bazaar'],
    highDemandMarkets: ['market_starfall_arcane_atelier', 'market_blackwake_shadow_port'],
    tags: ['fungus', 'underdark', 'arcane', 'psionic'],
    lore: '凝结深层心灵波纹的半透明琥珀菌冠，可测算地脉与深渊裂隙震源。',
    summaryZh: '地脉共鸣奇菌，观星测渊灵材'
  },
  // 25. 违禁魔导裂隙卷轴
  comm_forbidden_magitech_scroll: {
    id: 'comm_forbidden_magitech_scroll',
    name: '【违禁魔导裂隙卷轴】',
    nameEn: 'Contraband Magitech Rift-Breach Scroll',
    category: 'trade_commodity',
    subCategory: 'contraband_arcane',
    rarity: 'rare',
    icon: TRADE_ICON_KEYS.ELDRITCH,
    baseValue: 185,
    weightKg: 0.8,
    stackable: true,
    isContraband: true,
    originMarkets: ['market_blackwake_shadow_port'],
    highDemandMarkets: ['market_starfall_arcane_atelier', 'market_oldroad_roving_caravan'],
    tags: ['contraband', 'magitech', 'scroll', 'arcane'],
    lore: '遭审判庭禁毁的旧日云纪破障残篇，唯黑帆暗港夜雾放货，转售奥术师可获暴利。',
    summaryZh: '黑港违禁破障秘卷，奥术黑市暴利'
  },
  // 26. 沉船秘境藏宝海图
  comm_uncharted_sunken_treasure_map: {
    id: 'comm_uncharted_sunken_treasure_map',
    name: '【沉船秘境藏宝海图】',
    nameEn: 'Uncharted Sunken Treasure Chart',
    category: 'trade_commodity',
    subCategory: 'treasure_map',
    rarity: 'rare',
    icon: TRADE_ICON_KEYS.MISTY,
    baseValue: 168,
    weightKg: 0.5,
    stackable: true,
    isContraband: true,
    isTreasureMap: true,
    originMarkets: ['market_blackwake_shadow_port', 'market_oldroad_roving_caravan'],
    highDemandMarkets: ['market_greystar_adventurer_guild', 'market_ravencrown_royal_chamber'],
    tags: ['treasure_map', 'contraband', 'exploration', 'guild_intel'],
    lore: '防水鲛皮绘制的古沉船与秘窟海图，标有避礁密道，公会与王室秘探重金悬赏。',
    summaryZh: '鲛皮古沉船秘图，公会高额悬赏'
  },
  // 27. 秘铸黑水银溶剂
  comm_abyssal_quicksilver_solvent: {
    id: 'comm_abyssal_quicksilver_solvent',
    name: '【秘铸黑水银溶剂】',
    nameEn: 'Sealed Black-Quicksilver Alchemical Solvent',
    category: 'trade_commodity',
    subCategory: 'contraband_alchemy',
    rarity: 'rare',
    icon: TRADE_ICON_KEYS.POTION,
    baseValue: 152,
    weightKg: 2.4,
    stackable: true,
    isContraband: true,
    originMarkets: ['market_blackwake_shadow_port'],
    highDemandMarkets: ['market_copperanvil_mining_exchange', 'market_starfall_arcane_atelier'],
    tags: ['contraband', 'quicksilver', 'alchemy', 'forge'],
    lore: '暗河截获的铅封黑水银溶剂，逆向提纯可淬炼防火镀层并破译假币配方。',
    summaryZh: '铅封黑水银溶剂，淬炼与鉴伪奇材'
  },
  // 28. 南境烈阳藏红花
  comm_sunfire_saffron_bale: {
    id: 'comm_sunfire_saffron_bale',
    name: '【南境烈阳藏红花】',
    nameEn: 'Calimshan Sunfire Saffron & Myrrh Bale',
    category: 'trade_commodity',
    subCategory: 'exotic_spice',
    rarity: 'rare',
    icon: TRADE_ICON_KEYS.CROWN,
    baseValue: 122,
    weightKg: 1.5,
    stackable: true,
    isCookingIngredient: true,
    culinaryRole: 'imperial_spice',
    culinaryTier: 'high',
    originMarkets: ['market_oldroad_roving_caravan'],
    highDemandMarkets: ['market_ravencrown_royal_chamber', 'market_windmill_granary_bazaar', 'market_emerald_druid_herb'],
    tags: ['spice', 'culinary', 'exotic', 'caravan_exclusive', 'festival_feast'],
    lore: '游商自南境绿洲驼来的赤金藏红花蕊，寸缕寸金，御膳添香与入药活血至宝。',
    summaryZh: '南境赤金藏红花，御膳入药至宝'
  },
  // 29. 南港日晒海盐与南珠匣 (Southern Harbor Sea-Salt & South-Sea Pearl Cask)
  comm_sun_dried_seasalt_pearl_cask: {
    id: 'comm_sun_dried_seasalt_pearl_cask',
    name: '【南港日晒海盐与南珠匣】',
    nameEn: 'Southern Harbor Sun-Dried Sea-Salt & Pearl Cask',
    category: 'trade_commodity',
    subCategory: 'maritime_luxury',
    rarity: 'rare',
    icon: TRADE_ICON_KEYS.CROWN,
    baseValue: 136,
    weightKg: 6.5,
    stackable: true,
    landformOrigin: 'southern_harbor_ocean',
    isUrbanPortExport: true,
    originMarkets: ['market_southbay_canal_grand_harbor', 'market_greyhaven_seatrade'],
    highDemandMarkets: [
      'market_highland_plateau_yak_village',
      'market_frostpeak_snowline_hermitage',
      'market_cinder_caldera_sulfur_camp',
      'market_ravencrown_royal_chamber',
      'market_copperanvil_mining_exchange'
    ],
    tags: ['maritime', 'sea_salt', 'pearl', 'southern_harbor', 'urban_export'],
    lore: '南境深水运河大港精晒雪花海盐与浑圆南珠合装木匣，边陲缺盐高山牧村与内陆王都皆视若珍宝。',
    summaryZh: '南港雪盐与南珠，高原雪山内陆奇缺'
  },
  // 30. 灰港深海鲸鲨精炼鱼油 (Deep-Sea Refined Fish & Lamp Oil)
  comm_abyssal_deepsea_fish_oil: {
    id: 'comm_abyssal_deepsea_fish_oil',
    name: '【灰港深海精炼鱼油桶】',
    nameEn: 'Deep-Sea Refined Lamp & Forge-Quench Fish Oil',
    category: 'trade_commodity',
    subCategory: 'maritime_industrial',
    rarity: 'uncommon',
    icon: TRADE_ICON_KEYS.POTION,
    baseValue: 78,
    weightKg: 7.5,
    stackable: true,
    landformOrigin: 'southern_harbor_ocean',
    isUrbanPortExport: true,
    originMarkets: ['market_southbay_canal_grand_harbor', 'market_greyhaven_seatrade'],
    highDemandMarkets: [
      'market_frostpeak_snowline_hermitage',
      'market_copperanvil_mining_exchange',
      'market_silverwatch_quartermaster',
      'market_mill_gorge_forge'
    ],
    tags: ['maritime', 'fish_oil', 'fuel', 'forge_quench', 'winter_light'],
    lore: '远洋深海大鱼熬炼的无烟清亮灯油，既可长燃海岸灯塔与极寒雪寨风灯，亦是矮人精钢淬火良媒。',
    summaryZh: '无烟深海精炼鱼油，雪寨照明与锻炉淬火刚需'
  },
  // 31. 活火山黑曜魔晶簇 (Active Volcano Obsidian Mana-Crystal)
  comm_volcanic_obsidian_manacrystal: {
    id: 'comm_volcanic_obsidian_manacrystal',
    name: '【活火山黑曜魔晶簇】',
    nameEn: 'Active Volcano Geothermal Obsidian Mana-Crystal',
    category: 'trade_commodity',
    subCategory: 'volcanic_arcane',
    rarity: 'rare',
    icon: TRADE_ICON_KEYS.FIREBALL,
    baseValue: 168,
    weightKg: 6.0,
    stackable: true,
    landformOrigin: 'active_volcano_caldera',
    isFrontierRawResource: true,
    originMarkets: ['market_cinder_caldera_sulfur_camp'],
    highDemandMarkets: [
      'market_starfall_arcane_atelier',
      'market_ravencrown_royal_chamber',
      'market_southbay_canal_grand_harbor',
      'market_copperanvil_mining_exchange'
    ],
    tags: ['volcano', 'obsidian', 'mana_crystal', 'arcane_material', 'mountain_freight'],
    lore: '裂冠活火山熔岩喷口凝结的紫黑棱柱魔晶，蕴藏澎湃地热火元素，发达港都秘术坊与王室高价争购。',
    summaryZh: '活火山地热黑曜魔晶，王都与星陨秘术坊千金争购'
  },
  // 32. 裂冠硫磺火药桶 (Caldera Sulfur & Saltpeter Blackpowder)
  comm_caldera_sulfur_blackpowder: {
    id: 'comm_caldera_sulfur_blackpowder',
    name: '【裂冠精炼硫磺火药桶】',
    nameEn: 'Caldera Fumarole Sulfur & Blasting Blackpowder Keg',
    category: 'trade_commodity',
    subCategory: 'volcanic_ordnance',
    rarity: 'uncommon',
    icon: TRADE_ICON_KEYS.FIREBALL,
    baseValue: 118,
    weightKg: 8.5,
    stackable: true,
    landformOrigin: 'active_volcano_caldera',
    isFrontierRawResource: true,
    originMarkets: ['market_cinder_caldera_sulfur_camp', 'market_copperanvil_mining_exchange'],
    highDemandMarkets: [
      'market_silverwatch_quartermaster',
      'market_southbay_canal_grand_harbor',
      'market_blackwake_shadow_port',
      'market_mill_gorge_forge'
    ],
    tags: ['volcano', 'sulfur', 'blackpowder', 'military_supply', 'mountain_freight'],
    lore: '火山气孔纯黄硫磺配硝石研磨的工程爆破与舰炮火药，边塞要塞、开山矿坊与远洋武装商船常年紧缺。',
    summaryZh: '火山纯硫精配火药，军塞舰炮与开山采矿急需'
  },
  // 33. 断层高原牦牛细绒织毯 (Faulted Plateau Shaggy Yak Cashmere Rug)
  comm_plateau_yak_cashmere_rug: {
    id: 'comm_plateau_yak_cashmere_rug',
    name: '【断层高原牦牛细绒织毯】',
    nameEn: 'Faulted-Plateau Handwoven Yak Cashmere Blanket',
    category: 'trade_commodity',
    subCategory: 'highland_textile',
    rarity: 'uncommon',
    icon: TRADE_ICON_KEYS.PACK,
    baseValue: 108,
    weightKg: 4.5,
    stackable: true,
    landformOrigin: 'faulted_highland_plateau',
    isFrontierRawResource: true,
    originMarkets: ['market_highland_plateau_yak_village'],
    highDemandMarkets: [
      'market_ravencrown_royal_chamber',
      'market_southbay_canal_grand_harbor',
      'market_greyhaven_seatrade',
      'market_starfall_arcane_atelier'
    ],
    tags: ['plateau', 'yak_wool', 'textile', 'winter_luxury', 'mountain_freight'],
    lore: '西境断层高原牧民梳取牦牛腹下软绒手工精织的御寒厚毯，运抵发达运河港城与王都贵族宅邸身价倍增。',
    summaryZh: '高原纯手工牦牛绒毯，发达港都贵族冬日追捧'
  },
  // 34. 高原岩洞熟化牦牛干酪 (Highland Cave-Aged Yak Wheel Cheese)
  comm_highland_cave_aged_yak_cheese: {
    id: 'comm_highland_cave_aged_yak_cheese',
    name: '【高原岩洞熟化牦牛干酪】',
    nameEn: 'Highland Limestone-Cave Aged Yak Cheese Wheel',
    category: 'trade_commodity',
    subCategory: 'highland_dairy',
    rarity: 'common',
    icon: TRADE_ICON_KEYS.PACK,
    baseValue: 74,
    weightKg: 5.0,
    stackable: true,
    isCookingIngredient: true,
    culinaryRole: 'aged_artisan_dairy',
    landformOrigin: 'faulted_highland_plateau',
    isFrontierRawResource: true,
    originMarkets: ['market_highland_plateau_yak_village', 'market_windmill_granary_bazaar'],
    highDemandMarkets: [
      'market_southbay_canal_grand_harbor',
      'market_greyhaven_seatrade',
      'market_silverwatch_quartermaster',
      'market_ravencrown_royal_chamber'
    ],
    tags: ['plateau', 'dairy', 'culinary', 'winter_provision', 'mountain_freight'],
    lore: '封入断层石灰岩冷洞熟化十八个月的浓香金皮牦牛酪轮，耐储扛饿，远洋水手与王城酒馆皆赞不绝口。',
    summaryZh: '十八月岩洞熟化牦牛酪，港城酒馆与远航抢手货'
  },
  // 35. 万仞雪山冰晶雪莲灵草 (Snowpeak Glacier Ice-Crystal Spirit Lotus)
  comm_snowpeak_icecrystal_lotus: {
    id: 'comm_snowpeak_icecrystal_lotus',
    name: '【万仞雪山冰晶雪莲灵草】',
    nameEn: 'Snowpeak Glacier Ice-Crystal Spirit Lotus',
    category: 'trade_commodity',
    subCategory: 'alpine_herb',
    rarity: 'rare',
    icon: TRADE_ICON_KEYS.FROST,
    baseValue: 176,
    weightKg: 1.8,
    stackable: true,
    landformOrigin: 'alpine_snowpeak_glacier',
    isFrontierRawResource: true,
    originMarkets: ['market_frostpeak_snowline_hermitage'],
    highDemandMarkets: [
      'market_emerald_druid_herb',
      'market_starfall_arcane_atelier',
      'market_ravencrown_royal_chamber',
      'market_southbay_canal_grand_harbor'
    ],
    tags: ['snowpeak', 'ice_herb', 'alchemical_reagent', 'healing', 'mountain_freight'],
    lore: '唯在万仞冰川绝壁迎极光绽放的冰晶雪莲，花瓣凝结不化寒露，乃调配高阶抗火灵药与续命圣剂的奇珍。',
    summaryZh: '极寒冰川绝壁雪莲，高阶秘药核心主材'
  },
  // 36. 运河港都青金釉瓷器箱 (Developed Canal-Port Lapis-Glazed Porcelain)
  comm_canal_port_glazed_porcelain: {
    id: 'comm_canal_port_glazed_porcelain',
    name: '【运河港都青金釉细瓷箱】',
    nameEn: 'Canal-Metropolis Lapis-Glazed Fine Porcelain Crate',
    category: 'trade_commodity',
    subCategory: 'urban_craft',
    rarity: 'rare',
    icon: TRADE_ICON_KEYS.CROWN,
    baseValue: 144,
    weightKg: 6.2,
    stackable: true,
    landformOrigin: 'alluvial_canal_plains',
    isUrbanPortExport: true,
    originMarkets: ['market_southbay_canal_grand_harbor', 'market_ravencrown_royal_chamber'],
    highDemandMarkets: [
      'market_copperanvil_mining_exchange',
      'market_highland_plateau_yak_village',
      'market_frostpeak_snowline_hermitage',
      'market_starfall_arcane_atelier'
    ],
    tags: ['urban_craft', 'porcelain', 'canal_port', 'luxury', 'fragile_freight'],
    lore: '运河大港官窑烧制的青金描金细瓷茶具与礼器，唯有蹄步极稳的灰耳驮驴方能无损驮上崎岖山城换取厚利。',
    summaryZh: '发达运河港都官窑细瓷，内陆山城与矿都高价求购'
  },
  // 37. 翠玉史莱姆活性净水凝胶 (Chain 7 Raw Input A - saga_09)
  comm_emerald_slime_purifying_gel: {
    id: 'comm_emerald_slime_purifying_gel',
    name: '【翠玉史莱姆活性净水凝胶】',
    nameEn: 'Emerald Purifying-Slime Active Hydro-Gel',
    category: 'trade_commodity',
    subCategory: 'alchemy',
    rarity: 'uncommon',
    icon: TRADE_ICON_KEYS.POTION,
    baseValue: 66,
    weightKg: 4.2,
    stackable: true,
    landformOrigin: 'sunken_karst_marsh',
    originMarkets: ['market_myconid_spore_bazaar', 'market_emerald_druid_herb'],
    highDemandMarkets: ['market_ravencrown_royal_chamber', 'market_southbay_canal_grand_harbor'],
    tags: ['alchemy', 'slime', 'water_purification', 'isekai_ecology'],
    lore: '取自沉钟排洪暗渠共生翠玉史莱姆的透亮活性胶膜，可吞噬水中重金属与腐尸瘴毒。',
    summaryZh: '排洪暗渠净水史莱姆活性凝胶，王都水务提纯主材'
  },
  // 38. 月光苦艾草 (Chain 7 Raw Input B - saga_09)
  comm_moonlight_wormwood_herb: {
    id: 'comm_moonlight_wormwood_herb',
    name: '【月光苦艾草】',
    nameEn: 'Moonlight Silver-Leaf Wormwood Bundle',
    category: 'trade_commodity',
    subCategory: 'herbalism',
    rarity: 'uncommon',
    icon: TRADE_ICON_KEYS.HEAL,
    baseValue: 58,
    weightKg: 2.0,
    stackable: true,
    landformOrigin: 'ancient_sylvan_forest',
    originMarkets: ['market_emerald_druid_herb', 'market_myconid_spore_bazaar'],
    highDemandMarkets: ['market_ravencrown_royal_chamber', 'market_silverwatch_quartermaster'],
    tags: ['herb', 'alchemy', 'water_purification'],
    lore: '月华浸润的银叶苦艾，与史莱姆活性凝胶共釜蒸馏即可炼出净化整条护城河的活水环保药剂。',
    summaryZh: '银叶辟疫苦艾草，史莱姆净滤炼金辅材'
  },
  // 39. 迷宫五层黄金乡日耀金果 (Chain 8 Raw Input A - saga_01)
  comm_labyrinth_5f_sun_golden_fruit: {
    id: 'comm_labyrinth_5f_sun_golden_fruit',
    name: '【迷宫五层日耀金果】',
    nameEn: 'Labyrinth 5th-Stratum Golden-Country Sunfruit',
    category: 'trade_commodity',
    subCategory: 'culinary',
    rarity: 'rare',
    icon: TRADE_ICON_KEYS.CROWN,
    baseValue: 112,
    weightKg: 3.4,
    stackable: true,
    isCookingIngredient: true,
    landformOrigin: 'faulted_highland_plateau',
    originMarkets: ['market_greystar_adventurer_guild', 'market_oldroad_roving_caravan'],
    highDemandMarkets: ['market_starfall_arcane_atelier', 'market_ravencrown_royal_chamber', 'market_greyhaven_seatrade'],
    tags: ['gourmet', 'golden_country', 'festival_feast', 'isekai_ecology'],
    lore: '地下迷宫第五生态层古黄金乡日耀果园结出的流金蜜果，果肉甘冽如晨曦甘露。',
    summaryZh: '地下黄金乡五层特产流金蜜果，御膳果酱灵魂主材'
  },
  // 40. 格鲁姆半兽人洞穴发酵蓝纹奶酪 (Chain 8 Raw Input B - saga_01)
  comm_grum_fermented_blue_cheese: {
    id: 'comm_grum_fermented_blue_cheese',
    name: '【格鲁姆洞穴发酵蓝纹奶酪】',
    nameEn: 'Grum Orc-Cavern Fermented Blue-Vein Cheese Wheel',
    category: 'trade_commodity',
    subCategory: 'culinary',
    rarity: 'rare',
    icon: TRADE_ICON_KEYS.PACK,
    baseValue: 96,
    weightKg: 4.6,
    stackable: true,
    isCookingIngredient: true,
    landformOrigin: 'faulted_highland_plateau',
    originMarkets: ['market_highland_plateau_yak_village', 'market_oldroad_roving_caravan'],
    highDemandMarkets: ['market_starfall_arcane_atelier', 'market_greyhaven_seatrade', 'market_ravencrown_royal_chamber'],
    tags: ['dairy', 'gourmet', 'festival_feast', 'isekai_ecology'],
    lore: '半兽人主厨格鲁姆在恒温岩洞以良性青霉慢熟百日的浓醇蓝纹奶酪，配黄金乡金果酱风味绝伦。',
    summaryZh: `半兽人岩洞百日熟成蓝纹酪，${LEX_WHITEBIRCH}与海港贵胄争抢`
  },
  // 41. 铜砧高纯水银砂 (Chain 9 Raw Input A - saga_05)
  comm_copperanvil_quicksilver_sand: {
    id: 'comm_copperanvil_quicksilver_sand',
    name: '【铜砧高纯水银砂】',
    nameEn: 'Copperanvil High-Purity Cinnabar Quicksilver Sand',
    category: 'trade_commodity',
    subCategory: 'metallurgy',
    rarity: 'rare',
    icon: TRADE_ICON_KEYS.ANVIL,
    baseValue: 108,
    weightKg: 6.5,
    stackable: true,
    landformOrigin: 'faulted_highland_plateau',
    originMarkets: ['market_copperanvil_mining_exchange', 'market_mill_gorge_forge'],
    highDemandMarkets: ['market_silverwatch_quartermaster', 'market_starfall_arcane_atelier'],
    tags: ['metal', 'quicksilver', 'anti_petrify', 'forge'],
    lore: '铜砧深层朱砂矿脉提炼的镜面级液态水银砂，是盲眼匠师托比亚斯镀制反石化凹面银镜盾的不二秘材。',
    summaryZh: '朱砂深脉提纯镜面水银砂，反石化银镜盾核心镀材'
  },
  // 42. 鸡蛇兽反石化瞳晶核 (Chain 9 Raw Input B - saga_05)
  comm_cockatrice_amber_core_crystal: {
    id: 'comm_cockatrice_amber_core_crystal',
    name: '【鸡蛇兽反石化瞳晶核】',
    nameEn: 'Cockatrice Anti-Petrification Amber Core',
    category: 'trade_commodity',
    subCategory: 'monster_core',
    rarity: 'rare',
    icon: TRADE_ICON_KEYS.EYE,
    baseValue: 136,
    weightKg: 2.2,
    stackable: true,
    landformOrigin: 'river_waterfall_gorge',
    originMarkets: ['market_greystar_adventurer_guild', 'market_mill_gorge_forge'],
    highDemandMarkets: ['market_silverwatch_quartermaster', 'market_copperanvil_mining_exchange'],
    tags: ['monster_core', 'anti_petrify', 'military_supply', 'isekai_ecology'],
    lore: '自石化峡谷灾害魔物鸡蛇兽颅内剥离的B阶琥珀魔眼晶核，逆向折射即可令石化凝视反噬其主。',
    summaryZh: '石化峡谷鸡蛇兽B阶瞳晶核，镶嵌反石化军备刚需'
  },
  // 43. 迷宫高密魔石原矿 (Chain 10 Raw Input A - saga_02)
  comm_labyrinth_raw_manacore_ore: {
    id: 'comm_labyrinth_raw_manacore_ore',
    name: '【迷宫高密魔石原矿】',
    nameEn: 'Labyrinth High-Density Raw Mana-Core Ore Crate',
    category: 'trade_commodity',
    subCategory: 'arcane_material',
    rarity: 'rare',
    icon: TRADE_ICON_KEYS.ELDRITCH,
    baseValue: 128,
    weightKg: 5.8,
    stackable: true,
    landformOrigin: 'active_volcano_caldera',
    originMarkets: ['market_greystar_adventurer_guild', 'market_cinder_caldera_sulfur_camp'],
    highDemandMarkets: ['market_starfall_arcane_atelier', 'market_copperanvil_mining_exchange'],
    tags: ['monster_core', 'arcane', 'mithral', 'isekai_ecology'],
    lore: '地下迷宫深层灵脉析出的高纯度共生魔石原矿，经矮人地热炉淬炼即可铸成恒动魔核精锭。',
    summaryZh: '迷宫深脉共生魔石原矿，地热精炼与浑天仪核心能源'
  },
  // 44. 矮人地热淬火助熔晶盐 (Chain 10 Raw Input B - saga_02)
  comm_geothermal_quench_flux_salt: {
    id: 'comm_geothermal_quench_flux_salt',
    name: '【矮人地热淬火助熔晶盐】',
    nameEn: 'Dwarven Geothermal Quench & Flux Crystal Salt',
    category: 'trade_commodity',
    subCategory: 'metallurgy',
    rarity: 'uncommon',
    icon: TRADE_ICON_KEYS.FIREBALL,
    baseValue: 84,
    weightKg: 4.0,
    stackable: true,
    landformOrigin: 'active_volcano_caldera',
    originMarkets: ['market_cinder_caldera_sulfur_camp', 'market_copperanvil_mining_exchange'],
    highDemandMarkets: ['market_starfall_arcane_atelier', 'market_mill_gorge_forge'],
    tags: ['forge', 'arcane', 'crystal'],
    lore: '火山破火山口地热喷气孔结晶的紫红助熔盐，能令迷宫魔石与秘银在高温下无损融合。',
    summaryZh: '火山地热紫红助熔晶盐，淬炼魔核精锭必备媒质'
  }
});

export const TRADE_COMMODITY_LIST = Object.freeze(Object.values(TRADE_COMMODITIES_CATALOG));

/**
 * Auxiliary JRPG & CRPG Trade Supplies (Fishing Baits, Tackle, Camp Provisions & Guild Packs)
 * so all 12 regional shops stock complete equipment/consumables/ingredients/baits/specialty crates.
 */
export const TRADE_AUXILIARY_SUPPLIES_CATALOG = Object.freeze({
  bait_river_redworm_tin: {
    id: 'bait_river_redworm_tin',
    name: '《河湾红蚯蚓饵盒》',
    category: 'fishing_bait',
    slot: 'consumable',
    rarity: 'common',
    icon: TRADE_ICON_KEYS.PACK,
    baseValue: 12,
    stackable: true,
    baitPower: 1,
    targetWaters: ['river', 'mill_pond'],
    lore: '混合湿润腐殖土的鲜活红蚯蚓铁盒，适合在碎石水车溪流与内陆浅滩垂钓溪鳟与河鲈。'
  },
  bait_silver_minnow_live: {
    id: 'bait_silver_minnow_live',
    name: '《灰港银鳞小鱼活饵》',
    category: 'fishing_bait',
    slot: 'consumable',
    rarity: 'uncommon',
    icon: TRADE_ICON_KEYS.FROST,
    baseValue: 26,
    stackable: true,
    baitPower: 2,
    targetWaters: ['estuary', 'coast', 'deep_river'],
    lore: '灰港老钓客秘养的银鳞活饵，入水后灵动闪光，极易引诱大型银鲑与凶猛掠食鱼咬钩。'
  },
  bait_luminescent_spore_lure: {
    id: 'bait_luminescent_spore_lure',
    name: '《幽暗荧光孢子拟饵》',
    category: 'fishing_bait',
    slot: 'consumable',
    rarity: 'uncommon',
    icon: TRADE_ICON_KEYS.EYE,
    baseValue: 34,
    stackable: true,
    baitPower: 3,
    targetWaters: ['underdark_lake', 'sunken_abbey', 'night_river'],
    lore: '涂抹了蕈人微光孢粉的骨雕拟饵，能在不见天日的暗河溶洞与沉钟深潭吸引珍稀盲眼晶鱼。'
  },
  bait_mithral_spinner_lure: {
    id: 'bait_mithral_spinner_lure',
    name: '《秘银旋片路亚饵》',
    category: 'fishing_bait',
    slot: 'consumable',
    rarity: 'rare',
    icon: TRADE_ICON_KEYS.ANVIL,
    baseValue: 65,
    stackable: true,
    baitPower: 4,
    targetWaters: ['all', 'glacial_falls', 'abyssal_rift'],
    lore: '铜砧巧匠以秘银薄片打造的旋转亮片钓饵，在激流中折射奥术微澜，专为钓取传说级鱼王而制。'
  },
  ingr_rock_salt_pouch: {
    id: 'ingr_rock_salt_pouch',
    name: '《精制岩盐袋》',
    category: 'cooking_ingredient',
    slot: 'material',
    rarity: 'common',
    icon: TRADE_ICON_KEYS.PACK,
    baseValue: 14,
    stackable: true,
    isCookingIngredient: true,
    lore: '篝火野炊与腌制鱼肉不可或缺的纯净白岩盐。'
  },
  ingr_wild_garlic_bundle: {
    id: 'ingr_wild_garlic_bundle',
    name: '《霜林野蒜与迷迭香束》',
    category: 'cooking_ingredient',
    slot: 'material',
    rarity: 'common',
    icon: TRADE_ICON_KEYS.HEAL,
    baseValue: 18,
    stackable: true,
    isCookingIngredient: true,
    lore: '采自林间向阳坡的辛香草束，煎烤鲜鱼或慢炖鹿肉时投入一束即可香气四溢。'
  },
  guild_camp_supply_pack: {
    id: 'guild_camp_supply_pack',
    name: '《灰星远征露营补给包》',
    category: 'consumable',
    slot: 'consumable',
    rarity: 'uncommon',
    icon: TRADE_ICON_KEYS.PACK,
    baseValue: 48,
    stackable: true,
    lore: '灰星冒险者公会标准配发的防水行军背囊，内含干肉饼、火绒、净水明矾与绷带，足以支撑整支小队在荒野安稳长休。'
  }
});

// ============================================================================
// 2. 12 REGIONAL TRADE MARKETS & EXCHANGES ACROSS LONGBAY COAST & THE FOUR REALMS
// ============================================================================

/**
 * 12 Differentiated Regional Trade Markets covering all major settlements.
 * - `abundantSpecialties`: Local origin specialties sold at 0.62x ~ 0.78x low purchase multiplier!
 * - `highDemandSpecialties`: Scarce high-demand specialties bought from players at 1.32x ~ 1.68x high arbitrage profit!
 * - `regularStock`: Equipment, consumables, ingredients, fishing baits, and specialty crates replenished on Long Rest.
 * - `featuredPool`: Rotating rare items (1~2 picked daily onto the Rare Featured Shelf on Long Rest).
 */
export const REGIONAL_TRADE_MARKETS = Object.freeze({
  // 1. 碎石水车锻坊集市
  market_mill_gorge_forge: {
    id: 'market_mill_gorge_forge',
    name: '碎石水车锻坊集市',
    nameEn: 'Stone-Mill Forge & Waterfall Market',
    settlementId: 'anchor_mill_gorge',
    factionId: 'wayfarer_guild',
    merchantName: '铁砧炉主德尔甘与总账霍尔顿',
    merchantTitle: '碎石峡谷锻铁与水磨集市主理人',
    icon: TRADE_ICON_KEYS.ANVIL,
    baseGoldReserve: 1450,
    haggleDC: 13,
    preferredHaggleSkill: '游说',
    worldPos: { x: 0, y: 6.0, z: 0 },
    greeting: '水车昼夜轰鸣，冷铁、硬橡木与冰泉虹鳟皆源头实价；携祝圣军械或治愈孢囊来一概高价现结！',
    summaryZh: '主产冷铁橡木虹鳟，高价收军械孢囊',
    abundantSpecialties: {
      comm_refined_cold_iron_ingot: { buyMultiplier: 0.70, baseStock: 10 },
      comm_waterwheel_oak_timber: { buyMultiplier: 0.65, baseStock: 12 },
      comm_mountain_rainbow_trout_crate: { buyMultiplier: 0.72, baseStock: 8 },
      comm_dwarven_firewine: { buyMultiplier: 0.76, baseStock: 6 },
      comm_coal_forge_coke: { buyMultiplier: 0.74, baseStock: 10 }
    },
    highDemandSpecialties: {
      comm_silverwatch_blessed_munitions: 1.44,
      comm_luminescent_healing_spore_sac: 1.40,
      comm_goldenspike_wheat_flour: 1.35,
      comm_sea_salt_smoked_salmon: 1.36
    },
    regularStock: [
      { itemId: 'cold_iron_armorbreaker_longsword', quantity: 2 },
      { itemId: 'gorge_iron_handaxe', quantity: 4 },
      { itemId: 'weathered_mercenary_leather', quantity: 3 },
      { itemId: 'alchemist_fire_flask', quantity: 6 },
      { itemId: 'raw_cold_iron_ingot', quantity: 8 },
      { itemId: 'bait_river_redworm_tin', quantity: 10 },
      { itemId: 'ingr_rock_salt_pouch', quantity: 8 }
    ],
    featuredPool: ['ashforged_greatsword', 'quicksilver_tempered_chainmail', 'ravencrown_nightwatch_shield']
  },

  // 2. 鸦冠边城皇家商会
  market_ravencrown_royal_chamber: {
    id: 'market_ravencrown_royal_chamber',
    name: '鸦冠边城皇家商会',
    nameEn: 'Ravencrown Royal Mercantile Chamber',
    settlementId: 'anchor_high_town',
    factionId: 'wayfarer_guild',
    merchantName: '皇家商会大执事奥古斯都·金衡',
    merchantTitle: '鸦冠设防边城特许贸易总督办',
    icon: TRADE_ICON_KEYS.CROWN,
    baseGoldReserve: 2600,
    haggleDC: 15,
    preferredHaggleSkill: '游说',
    worldPos: { x: 168, y: 7.0, z: -96 },
    greeting: '鸦冠百业云集，绒锦与纯银契票敞开供应；城防与冬宴急征冷铁、秘银、珍珠与黑松露。',
    summaryZh: '主产绒锦真银票，高价收矿锭与珍馐',
    abundantSpecialties: {
      comm_ravencrown_velvet_brocade: { buyMultiplier: 0.68, baseStock: 8 },
      comm_royal_mint_bullion_bond: { buyMultiplier: 0.74, baseStock: 6 }
    },
    highDemandSpecialties: {
      comm_refined_cold_iron_ingot: 1.48,
      comm_raw_mithral_ore: 1.56,
      comm_mist_pearl_oyster: 1.62,
      comm_underdark_black_truffle: 1.65,
      comm_crimson_spice_pepper: 1.50,
      comm_sunfire_saffron_bale: 1.58,
      comm_fresh_sweet_cream: 1.42,
      comm_mountain_rainbow_trout_crate: 1.44,
      comm_volcanic_obsidian_manacrystal: 1.66,
      comm_plateau_yak_cashmere_rug: 1.62,
      comm_snowpeak_icecrystal_lotus: 1.68,
      comm_sun_dried_seasalt_pearl_cask: 1.52
    },
    regularStock: [
      { itemId: 'potion_of_healing', quantity: 10 },
      { itemId: 'potion_of_greater_healing', quantity: 5 },
      { itemId: 'scroll_misty_step_lv2', quantity: 3 },
      { itemId: 'ravencrown_nightwatch_shield', quantity: 2 },
      { itemId: 'ingr_rock_salt_pouch', quantity: 10 },
      { itemId: 'guild_camp_supply_pack', quantity: 5 }
    ],
    featuredPool: ['whispering_quicksilver_rapier', 'starweave_arcanist_vestment', 'potion_of_speed', 'quicksilver_eye_brooch']
  },

  // 3. 铜砧矮人矿业交易所
  market_copperanvil_mining_exchange: {
    id: 'market_copperanvil_mining_exchange',
    name: '铜砧矮人矿业交易所',
    nameEn: 'Copperanvil Dwarven Mining Exchange',
    settlementId: 'settlement_copperanvil_hold',
    factionId: 'copperanvil_dwarves',
    merchantName: '矿业司库巴林·赤铜',
    merchantTitle: '铜砧盾矮人深炉矿脉总账官',
    icon: TRADE_ICON_KEYS.ANVIL,
    baseGoldReserve: 2200,
    haggleDC: 14,
    preferredHaggleSkill: '威吓',
    worldPos: { x: -284, y: 9.5, z: -188 },
    greeting: '矮人矿秤绝不掺沙！冷铁、秘银、火酒与焦炭管够；运来熏银鲑、麦粉干酪或星晶当场厚价拍板！',
    summaryZh: '主产秘银火酒焦炭，高价收粮酪星晶',
    abundantSpecialties: {
      comm_refined_cold_iron_ingot: { buyMultiplier: 0.64, baseStock: 14 },
      comm_dwarven_firewine: { buyMultiplier: 0.66, baseStock: 12 },
      comm_raw_mithral_ore: { buyMultiplier: 0.68, baseStock: 7 },
      comm_coal_forge_coke: { buyMultiplier: 0.62, baseStock: 16 }
    },
    highDemandSpecialties: {
      comm_sea_salt_smoked_salmon: 1.54,
      comm_goldenspike_wheat_flour: 1.48,
      comm_aged_ewe_cheese: 1.45,
      comm_crimson_spice_pepper: 1.46,
      comm_starfall_astral_crystal: 1.52,
      comm_abyssal_quicksilver_solvent: 1.50
    },
    regularStock: [
      { itemId: 'cold_iron_armorbreaker_longsword', quantity: 3 },
      { itemId: 'gorge_iron_handaxe', quantity: 5 },
      { itemId: 'raw_cold_iron_ingot', quantity: 12 },
      { itemId: 'alchemist_fire_flask', quantity: 6 },
      { itemId: 'bait_mithral_spinner_lure', quantity: 4 }
    ],
    featuredPool: ['quicksilver_tempered_chainmail', 'ashforged_greatsword', 'thundercliff_iron_boots']
  },

  // 4. 灰港河湾水产海贸集
  market_greyhaven_seatrade: {
    id: 'market_greyhaven_seatrade',
    name: '灰港河湾水产海贸集',
    nameEn: 'Greyhaven Estuary Seafood & Maritime Bazaar',
    settlementId: 'settlement_greyhaven_port',
    factionId: 'wayfarer_guild',
    merchantName: '潮汐行首玛蒂尔达·盐风',
    merchantTitle: '灰港渔业与远洋香料栈桥总管',
    icon: TRADE_ICON_KEYS.FROST,
    baseGoldReserve: 1750,
    haggleDC: 13,
    preferredHaggleSkill: '游说',
    worldPos: { x: -64, y: 3.5, z: 268 },
    greeting: '早潮刚卸下熏银鲑、迷雾珍珠与南洋胡椒；修船硬橡木、陈年干酪与织金绒锦来多少收多少。',
    summaryZh: '主产海味珍珠胡椒，高价收橡木绒锦',
    abundantSpecialties: {
      comm_sea_salt_smoked_salmon: { buyMultiplier: 0.64, baseStock: 14 },
      comm_mist_pearl_oyster: { buyMultiplier: 0.68, baseStock: 7 },
      comm_crimson_spice_pepper: { buyMultiplier: 0.70, baseStock: 10 },
      comm_mountain_rainbow_trout_crate: { buyMultiplier: 0.75, baseStock: 7 }
    },
    highDemandSpecialties: {
      comm_waterwheel_oak_timber: 1.48,
      comm_aged_ewe_cheese: 1.44,
      comm_ravencrown_velvet_brocade: 1.56,
      comm_dwarven_firewine: 1.38,
      comm_plateau_yak_cashmere_rug: 1.58,
      comm_highland_cave_aged_yak_cheese: 1.52
    },
    regularStock: [
      { itemId: 'bait_river_redworm_tin', quantity: 12 },
      { itemId: 'bait_silver_minnow_live', quantity: 10 },
      { itemId: 'ingr_rock_salt_pouch', quantity: 14 },
      { itemId: 'potion_of_healing', quantity: 6 },
      { itemId: 'gorge_smuggler_cloak', quantity: 2 }
    ],
    featuredPool: ['whispering_quicksilver_rapier', 'shadow_twin_hand_crossbow', 'bait_mithral_spinner_lure']
  },

  // 5. 翠环德鲁伊草药林市
  market_emerald_druid_herb: {
    id: 'market_emerald_druid_herb',
    name: '翠环德鲁伊草药林市',
    nameEn: 'Emerald Circle Druid Herbal Glade',
    settlementId: 'settlement_emerald_grove',
    factionId: 'emerald_circle_druids',
    merchantName: '咏叶药灵菲奥娜·晨露',
    merchantTitle: '翠环古橡林地灵草与蜂酿看守者',
    icon: TRADE_ICON_KEYS.HEAL,
    baseGoldReserve: 1380,
    haggleDC: 13,
    preferredHaggleSkill: '游说',
    worldPos: { x: -268, y: 6.5, z: 36 },
    greeting: '古橡护佑守序旅人。林间盛产月瓣灵草与千年橡树蜜，急需治愈孢囊、净焰圣香与鲜奶油净化河源。',
    summaryZh: '主产灵草橡树蜜，高价收圣香与孢囊',
    abundantSpecialties: {
      comm_moonpetal_spirit_herb: { buyMultiplier: 0.65, baseStock: 12 },
      comm_millennial_oak_honey: { buyMultiplier: 0.66, baseStock: 12 },
      comm_frostspine_cured_venison: { buyMultiplier: 0.76, baseStock: 6 },
      comm_underdark_black_truffle: { buyMultiplier: 0.78, baseStock: 4 }
    },
    highDemandSpecialties: {
      comm_luminescent_healing_spore_sac: 1.42,
      comm_inquisitor_warding_incense: 1.38,
      comm_fresh_sweet_cream: 1.36,
      comm_sunfire_saffron_bale: 1.46
    },
    regularStock: [
      { itemId: 'potion_of_healing', quantity: 10 },
      { itemId: 'potion_of_greater_healing', quantity: 4 },
      { itemId: 'ingr_wild_garlic_bundle', quantity: 12 },
      { itemId: 'frostpine_recurve_bow', quantity: 2 },
      { itemId: 'bait_river_redworm_tin', quantity: 8 }
    ],
    featuredPool: ['elixir_of_hill_giant_strength', 'frostpine_ranger_brigandine', 'potion_of_speed']
  },

  // 6. 白银守望军需官署
  market_silverwatch_quartermaster: {
    id: 'market_silverwatch_quartermaster',
    name: '白银守望军需官署',
    nameEn: 'Silverwatch Keep Quartermaster Commissary',
    settlementId: 'anchor_faction_keep',
    factionId: 'silver_dawn_inquisition',
    merchantName: '军需总监瓦伦斯·铁壁',
    merchantTitle: '白银守望要塞后勤与祝圣军械总管',
    icon: TRADE_ICON_KEYS.SHIELD,
    baseGoldReserve: 2450,
    haggleDC: 15,
    preferredHaggleSkill: '威吓',
    worldPos: { x: 152, y: 8.0, z: 144 },
    greeting: '北境战备紧迫！官署平价调拨祝圣军械与净焰圣香，重金征购冷铁、秘银、御寒火酒与行军粮肉。',
    summaryZh: '主产祝圣军械圣香，重金征冷铁粮酒',
    abundantSpecialties: {
      comm_silverwatch_blessed_munitions: { buyMultiplier: 0.68, baseStock: 10 },
      comm_inquisitor_warding_incense: { buyMultiplier: 0.70, baseStock: 9 }
    },
    highDemandSpecialties: {
      comm_refined_cold_iron_ingot: 1.62,
      comm_dwarven_firewine: 1.56,
      comm_raw_mithral_ore: 1.52,
      comm_sea_salt_smoked_salmon: 1.45,
      comm_frostspine_cured_venison: 1.48,
      comm_goldenspike_wheat_flour: 1.42,
      comm_coal_forge_coke: 1.46,
      comm_waterwheel_oak_timber: 1.38
    },
    regularStock: [
      { itemId: 'silverwatch_heavy_crossbow', quantity: 3 },
      { itemId: 'frostpine_ranger_brigandine', quantity: 2 },
      { itemId: 'potion_of_greater_healing', quantity: 6 },
      { itemId: 'alchemist_fire_flask', quantity: 6 },
      { itemId: 'guild_camp_supply_pack', quantity: 6 }
    ],
    featuredPool: ['silverwatch_tower_aegis', 'sunken_abbey_vigil_halfplate', 'sunken_bell_silver_mace', 'thundercliff_iron_boots']
  },

  // 7. 星陨观星秘术坊
  market_starfall_arcane_atelier: {
    id: 'market_starfall_arcane_atelier',
    name: '星陨观星秘术坊',
    nameEn: 'Starfall Observatory Arcane Atelier',
    settlementId: 'settlement_starfall_observatory',
    factionId: 'starfall_arcanists',
    merchantName: '星辰司卷瑟琳娜·银梭',
    merchantTitle: '星陨议会奥术晶核与卷轴司库',
    icon: TRADE_ICON_KEYS.ELDRITCH,
    baseGoldReserve: 2100,
    haggleDC: 15,
    preferredHaggleSkill: '游说',
    worldPos: { x: 276, y: 12.0, z: -244 },
    greeting: '秘术坊出让谐振星晶与银月墨匣；若能绕开哨卡送来秘银、珍珠、琥珀菌或违禁魔导卷轴，议会重金相酬。',
    summaryZh: '主产星晶奥术墨匣，高价收秘银秘卷',
    abundantSpecialties: {
      comm_starfall_astral_crystal: { buyMultiplier: 0.66, baseStock: 8 },
      comm_vellum_arcane_ink_set: { buyMultiplier: 0.68, baseStock: 10 }
    },
    highDemandSpecialties: {
      comm_raw_mithral_ore: 1.60,
      comm_mist_pearl_oyster: 1.54,
      comm_moonpetal_spirit_herb: 1.48,
      comm_echo_amber_fungus: 1.56,
      comm_forbidden_magitech_scroll: 1.66,
      comm_abyssal_quicksilver_solvent: 1.52,
      comm_sea_salt_smoked_salmon: 1.40,
      comm_fresh_sweet_cream: 1.38
    },
    regularStock: [
      { itemId: 'scroll_misty_step_lv2', quantity: 4 },
      { itemId: 'scroll_speak_with_dead', quantity: 3 },
      { itemId: 'scroll_lightning_bolt_lv3', quantity: 2 },
      { itemId: 'scroll_fireball_lv3', quantity: 2 },
      { itemId: 'potion_of_greater_healing', quantity: 4 }
    ],
    featuredPool: ['starash_channeling_staff', 'starweave_arcanist_vestment', 'split_crown_forged_amulet', 'potion_of_speed']
  },

  // 8. 风车麦浪粮仓集
  market_windmill_granary_bazaar: {
    id: 'market_windmill_granary_bazaar',
    name: '风车麦浪粮仓集',
    nameEn: 'Windmill Golden-Wave Granary Bazaar',
    settlementId: 'anchor_mill_gorge',
    subRegionId: 'windmill_river_meadows',
    factionId: 'wayfarer_guild',
    merchantName: '金穗庄头伯恩哈德·麦冠',
    merchantTitle: '白翼风车农庄与河谷乳酪行会首脑',
    icon: TRADE_ICON_KEYS.PACK,
    baseGoldReserve: 1550,
    haggleDC: 12,
    preferredHaggleSkill: '游说',
    worldPos: { x: 76, y: 6.2, z: -34 },
    greeting: '新磨金穗麦粉、岩窖干酪与冰罐鲜奶油源头直供！若有橡树蜜、黑松露或远洋香料尽管拿来换现银。',
    summaryZh: '主产麦粉干酪奶油，高价收松露香料',
    abundantSpecialties: {
      comm_goldenspike_wheat_flour: { buyMultiplier: 0.62, baseStock: 18 },
      comm_aged_ewe_cheese: { buyMultiplier: 0.65, baseStock: 14 },
      comm_fresh_sweet_cream: { buyMultiplier: 0.66, baseStock: 12 }
    },
    highDemandSpecialties: {
      comm_millennial_oak_honey: 1.46,
      comm_crimson_spice_pepper: 1.48,
      comm_underdark_black_truffle: 1.55,
      comm_mountain_rainbow_trout_crate: 1.40,
      comm_sunfire_saffron_bale: 1.52
    },
    regularStock: [
      { itemId: 'ingr_rock_salt_pouch', quantity: 14 },
      { itemId: 'ingr_wild_garlic_bundle', quantity: 14 },
      { itemId: 'bait_river_redworm_tin', quantity: 10 },
      { itemId: 'guild_camp_supply_pack', quantity: 6 },
      { itemId: 'potion_of_healing', quantity: 6 }
    ],
    featuredPool: ['elixir_of_hill_giant_strength', 'weathered_mercenary_leather', 'frostpine_recurve_bow']
  },

  // 9. 幽暗天坑蕈人菌市
  market_myconid_spore_bazaar: {
    id: 'market_myconid_spore_bazaar',
    name: '幽暗天坑蕈人菌市',
    nameEn: 'Underland Sinkhole Capfolk Spore Market',
    settlementId: 'settlement_myconid_grotto',
    factionId: 'myconid_spore_choir',
    merchantName: '共鸣换物使泽洛·荧脉',
    merchantTitle: '幽暗菌毯心灵感应易物执事',
    icon: TRADE_ICON_KEYS.EYE,
    baseGoldReserve: 1420,
    haggleDC: 13,
    preferredHaggleSkill: '游说',
    worldPos: { x: -188, y: 3.0, z: -276 },
    greeting: '孢子泛起温和共鸣：菌巢低价出让治愈孢囊、琥珀菌与黑松露，渴求地表麦粉与驱邪净焰圣香。',
    summaryZh: '主产孢囊琥珀松露，急需圣香与麦粉',
    abundantSpecialties: {
      comm_luminescent_healing_spore_sac: { buyMultiplier: 0.64, baseStock: 12 },
      comm_echo_amber_fungus: { buyMultiplier: 0.68, baseStock: 7 },
      comm_underdark_black_truffle: { buyMultiplier: 0.66, baseStock: 8 }
    },
    highDemandSpecialties: {
      comm_inquisitor_warding_incense: 1.58,
      comm_goldenspike_wheat_flour: 1.44,
      comm_millennial_oak_honey: 1.38
    },
    regularStock: [
      { itemId: 'bait_luminescent_spore_lure', quantity: 10 },
      { itemId: 'potion_of_healing', quantity: 8 },
      { itemId: 'potion_of_greater_healing', quantity: 4 },
      { itemId: 'quicksilver_slag_vial', quantity: 5 },
      { itemId: 'abyssal_obsidian_shard', quantity: 3 }
    ],
    featuredPool: ['blind_pilgrim_rosary', 'bell_ward_copper_ring', 'scroll_speak_with_dead']
  },

  // 10. 黑帆走私者暗港黑市
  market_blackwake_shadow_port: {
    id: 'market_blackwake_shadow_port',
    name: '黑帆走私者暗港黑市',
    nameEn: 'Blackwake Cove Smuggler Shadow-Port',
    settlementId: 'dungeon_blackwake_cove',
    factionId: 'blackwake_syndicate',
    merchantName: '暗港销赃人“独耳”维斯帕',
    merchantTitle: '黑帆溶洞免税违禁品与秘图坐庄人',
    icon: TRADE_ICON_KEYS.MISTY,
    baseGoldReserve: 2350,
    haggleDC: 16,
    preferredHaggleSkill: '威吓',
    worldPos: { x: -176, y: 2.8, z: 292 },
    greeting: '压低火把，这儿只认纯银！柜底压着魔导裂隙卷轴、藏宝海图与黑水银；有皇家银票或星晶尽管开价。',
    summaryZh: '暗售秘卷海图水银，高价收皇家银票',
    abundantSpecialties: {
      comm_forbidden_magitech_scroll: { buyMultiplier: 0.72, baseStock: 5 },
      comm_uncharted_sunken_treasure_map: { buyMultiplier: 0.70, baseStock: 5 },
      comm_abyssal_quicksilver_solvent: { buyMultiplier: 0.68, baseStock: 6 },
      comm_crimson_spice_pepper: { buyMultiplier: 0.74, baseStock: 7 }
    },
    highDemandSpecialties: {
      comm_royal_mint_bullion_bond: 1.64,
      comm_starfall_astral_crystal: 1.54,
      comm_echo_amber_fungus: 1.48,
      comm_ravencrown_velvet_brocade: 1.42
    },
    regularStock: [
      { itemId: 'cinder_pact_ritual_dagger', quantity: 2 },
      { itemId: 'shadow_twin_hand_crossbow', quantity: 2 },
      { itemId: 'gorge_smuggler_cloak', quantity: 3 },
      { itemId: 'alchemist_fire_flask', quantity: 8 },
      { itemId: 'scroll_lightning_bolt_lv3', quantity: 2 },
      { itemId: 'bait_luminescent_spore_lure', quantity: 6 }
    ],
    featuredPool: ['whispering_quicksilver_rapier', 'split_crown_forged_amulet', 'potion_of_speed', 'scroll_fireball_lv3']
  },

  // 11. 灰星冒险者公会补给柜台
  market_greystar_adventurer_guild: {
    id: 'market_greystar_adventurer_guild',
    name: '灰星冒险者公会补给柜台',
    nameEn: 'Greystar Adventurers Guild Provision Desk',
    settlementId: 'anchor_high_town',
    subRegionId: 'greystar_guild_hall',
    factionId: 'border_wardens',
    merchantName: '灰星柜台接待莉亚娜·银羽',
    merchantTitle: `${LEX_FOUR_REALMS}灰星冒险者公会后勤与委托司事`,
    icon: TRADE_ICON_KEYS.D20,
    baseGoldReserve: 2000,
    haggleDC: 13,
    preferredHaggleSkill: '游说',
    worldPos: { x: 158, y: 7.0, z: -88 },
    greeting: '出示公会铭牌即享补给折扣！常备药剂、鱼饵、露营包与熏鹿肉，高价回收藏宝海图、军械与灵草。',
    summaryZh: '常备探险药饵补给，高价收海图灵草',
    abundantSpecialties: {
      comm_frostspine_cured_venison: { buyMultiplier: 0.68, baseStock: 10 }
    },
    highDemandSpecialties: {
      comm_uncharted_sunken_treasure_map: 1.68,
      comm_silverwatch_blessed_munitions: 1.48,
      comm_luminescent_healing_spore_sac: 1.46,
      comm_moonpetal_spirit_herb: 1.44,
      comm_vellum_arcane_ink_set: 1.38,
      comm_aged_ewe_cheese: 1.36,
      comm_millennial_oak_honey: 1.36
    },
    regularStock: [
      { itemId: 'potion_of_healing', quantity: 12 },
      { itemId: 'potion_of_greater_healing', quantity: 6 },
      { itemId: 'elixir_of_hill_giant_strength', quantity: 3 },
      { itemId: 'alchemist_fire_flask', quantity: 8 },
      { itemId: 'guild_camp_supply_pack', quantity: 10 },
      { itemId: 'bait_river_redworm_tin', quantity: 10 },
      { itemId: 'bait_silver_minnow_live', quantity: 8 },
      { itemId: 'bait_luminescent_spore_lure', quantity: 6 },
      { itemId: 'bait_mithral_spinner_lure', quantity: 3 }
    ],
    featuredPool: ['potion_of_speed', 'frostpine_ranger_brigandine', 'quicksilver_eye_brooch', 'scroll_fireball_lv3']
  },

  // 12. 古道游商篷车
  market_oldroad_roving_caravan: {
    id: 'market_oldroad_roving_caravan',
    name: '古道游商篷车',
    nameEn: 'Old-Road Roving Windbell Caravan',
    settlementId: 'dungeon_ironthorn_tollgate',
    factionId: 'wayfarer_guild',
    isRovingCaravan: true,
    rovingStops: ['anchor_mill_gorge', 'dungeon_ironthorn_tollgate', 'anchor_high_town', 'settlement_greyhaven_port'],
    merchantName: '远行篷车主塔里克·风铃',
    merchantTitle: '跨陆驼铃行商团首席掌车人',
    icon: TRADE_ICON_KEYS.PACK,
    baseGoldReserve: 1850,
    haggleDC: 14,
    preferredHaggleSkill: '游说',
    worldPos: { x: 96, y: 6.8, z: 24 },
    greeting: '铜铃响处皆买卖！车队刚驼来南境藏红花与古海图，正急收鸦冠绒锦、皇家银票与违禁秘卷北上转手。',
    summaryZh: '巡回兜售藏红花，高价收绒锦银票秘卷',
    abundantSpecialties: {
      comm_sunfire_saffron_bale: { buyMultiplier: 0.66, baseStock: 8 },
      comm_uncharted_sunken_treasure_map: { buyMultiplier: 0.76, baseStock: 3 }
    },
    highDemandSpecialties: {
      comm_ravencrown_velvet_brocade: 1.56,
      comm_royal_mint_bullion_bond: 1.52,
      comm_forbidden_magitech_scroll: 1.60,
      comm_silverwatch_blessed_munitions: 1.42,
      comm_dwarven_firewine: 1.40
    },
    regularStock: [
      { itemId: 'potion_of_healing', quantity: 8 },
      { itemId: 'scroll_misty_step_lv2', quantity: 3 },
      { itemId: 'gorge_smuggler_cloak', quantity: 2 },
      { itemId: 'ingr_rock_salt_pouch', quantity: 8 },
      { itemId: 'ingr_wild_garlic_bundle', quantity: 8 },
      { itemId: 'bait_silver_minnow_live', quantity: 6 },
      { itemId: 'guild_camp_supply_pack', quantity: 5 }
    ],
    featuredPool: ['thundercliff_iron_boots', 'blind_pilgrim_rosary', 'sunken_bell_silver_mace', 'potion_of_speed']
  },

  // 13. 南境运河深水大港商埠 (Developed Canal & Deepwater Ocean Harbor Metropolis)
  market_southbay_canal_grand_harbor: {
    id: 'market_southbay_canal_grand_harbor',
    name: '南境运河深水大港商埠',
    nameEn: 'Southbay Grand Canal & Deepwater Harbor Exchange',
    settlementId: 'settlement_greyhaven_port',
    subRegionId: 'southbay_canal_harbor',
    factionId: 'wayfarer_guild',
    landformZone: 'southern_harbor_ocean',
    developmentTier: 'metropolis_canal_port',
    merchantName: '港务大商督卡珊德拉·潮冠',
    merchantTitle: '南境运河船闸与远洋珍宝总商会首座',
    icon: TRADE_ICON_KEYS.CROWN,
    baseGoldReserve: 3200,
    haggleDC: 15,
    preferredHaggleSkill: '游说',
    worldPos: { x: -486, y: 3.2, z: 742 },
    greeting: '千帆入运河！本埠平价批发日晒雪盐南珠、深海精炼鱼油与官窑青金瓷；凡自火山、高原、雪山运来的黑曜魔晶、牦牛绒毯与冰晶雪莲一概顶格现银吃进！',
    summaryZh: '发达运河大港：盛产海盐南珠鱼油细瓷，顶格收购火山高原雪山奇珍',
    abundantSpecialties: {
      comm_sun_dried_seasalt_pearl_cask: { buyMultiplier: 0.60, baseStock: 14 },
      comm_abyssal_deepsea_fish_oil: { buyMultiplier: 0.62, baseStock: 16 },
      comm_canal_port_glazed_porcelain: { buyMultiplier: 0.64, baseStock: 10 },
      comm_sea_salt_smoked_salmon: { buyMultiplier: 0.66, baseStock: 12 }
    },
    highDemandSpecialties: {
      comm_volcanic_obsidian_manacrystal: 1.72,
      comm_snowpeak_icecrystal_lotus: 1.74,
      comm_plateau_yak_cashmere_rug: 1.66,
      comm_highland_cave_aged_yak_cheese: 1.56,
      comm_caldera_sulfur_blackpowder: 1.58,
      comm_raw_mithral_ore: 1.60
    },
    regularStock: [
      { itemId: 'potion_of_healing', quantity: 12 },
      { itemId: 'potion_of_greater_healing', quantity: 6 },
      { itemId: 'ingr_rock_salt_pouch', quantity: 18 },
      { itemId: 'bait_silver_minnow_live', quantity: 12 },
      { itemId: 'guild_camp_supply_pack', quantity: 8 }
    ],
    featuredPool: ['whispering_quicksilver_rapier', 'potion_of_speed', 'starweave_arcanist_vestment']
  },

  // 14. 裂冠活火山硫磺矿村 (Underdeveloped Active Volcano Frontier Mining Camp)
  market_cinder_caldera_sulfur_camp: {
    id: 'market_cinder_caldera_sulfur_camp',
    name: '裂冠活火山硫磺矿村',
    nameEn: 'Cindercrown Caldera Sulfur & Obsidian Miners Hamlet',
    settlementId: 'settlement_copperanvil_hold',
    subRegionId: 'cinder_volcano_caldera',
    factionId: 'copperanvil_dwarves',
    landformZone: 'active_volcano_caldera',
    developmentTier: 'frontier_mountain_hamlet',
    merchantName: '耐火老矿头格罗姆·焦岩',
    merchantTitle: '裂冠火山坡硫磺窑与黑曜采石场掌秤人',
    icon: TRADE_ICON_KEYS.FIREBALL,
    baseGoldReserve: 1480,
    haggleDC: 13,
    preferredHaggleSkill: '威吓',
    worldPos: { x: 42, y: 14.2, z: -612 },
    greeting: '火山灰呛嗓子！村里遍地是刚撬下的黑曜魔晶簇与纯硫火药，便宜卖你；但矿工们缺海盐、麦粉、冰泉虹鳟与降温灵草，驮驴运上山来给你翻倍好价！',
    summaryZh: '边陲火山矿村：低价出黑曜魔晶硫磺火药，急缺海盐粮鱼灵草',
    abundantSpecialties: {
      comm_volcanic_obsidian_manacrystal: { buyMultiplier: 0.58, baseStock: 10 },
      comm_caldera_sulfur_blackpowder: { buyMultiplier: 0.60, baseStock: 14 },
      comm_coal_forge_coke: { buyMultiplier: 0.64, baseStock: 14 }
    },
    highDemandSpecialties: {
      comm_sun_dried_seasalt_pearl_cask: 1.66,
      comm_goldenspike_wheat_flour: 1.58,
      comm_snowpeak_icecrystal_lotus: 1.64,
      comm_mountain_rainbow_trout_crate: 1.52,
      comm_dwarven_firewine: 1.48
    },
    regularStock: [
      { itemId: 'alchemist_fire_flask', quantity: 10 },
      { itemId: 'raw_cold_iron_ingot', quantity: 8 },
      { itemId: 'abyssal_obsidian_shard', quantity: 6 }
    ],
    featuredPool: ['ashforged_greatsword', 'thundercliff_iron_boots']
  },

  // 15. 西境断层高原牦牛牧村 (Underdeveloped Faulted Highland Plateau Pastoral Village)
  market_highland_plateau_yak_village: {
    id: 'market_highland_plateau_yak_village',
    name: '西境断层高原牦牛牧村',
    nameEn: 'West-Fault Highland Plateau Yak Herders Village',
    settlementId: 'anchor_faction_keep',
    subRegionId: 'west_fault_plateau',
    factionId: 'border_wardens',
    landformZone: 'faulted_highland_plateau',
    developmentTier: 'frontier_mountain_hamlet',
    merchantName: '高原牧长卓玛·金角',
    merchantTitle: '断层台原牦牛绒纺与岩洞乳酪互市头人',
    icon: TRADE_ICON_KEYS.PACK,
    baseGoldReserve: 1360,
    haggleDC: 12,
    preferredHaggleSkill: '游说',
    worldPos: { x: -648, y: 12.6, z: -124 },
    greeting: '高原风大路陡，大马车上不来，全靠灰耳驮驴和牦牛！村里新织的牦牛细绒毯和岩洞干酪源头贱卖，急盼南港海盐、官窑瓷茶碗与精炼冷铁农具！',
    summaryZh: '边陲高原牧村：盛产牦牛绒毯与熟化干酪，渴求海盐细瓷与冷铁',
    abundantSpecialties: {
      comm_plateau_yak_cashmere_rug: { buyMultiplier: 0.58, baseStock: 14 },
      comm_highland_cave_aged_yak_cheese: { buyMultiplier: 0.60, baseStock: 16 },
      comm_aged_ewe_cheese: { buyMultiplier: 0.66, baseStock: 10 }
    },
    highDemandSpecialties: {
      comm_sun_dried_seasalt_pearl_cask: 1.70,
      comm_canal_port_glazed_porcelain: 1.68,
      comm_refined_cold_iron_ingot: 1.56,
      comm_ravencrown_velvet_brocade: 1.54
    },
    regularStock: [
      { itemId: 'guild_camp_supply_pack', quantity: 8 },
      { itemId: 'weathered_mercenary_leather', quantity: 4 },
      { itemId: 'potion_of_healing', quantity: 5 }
    ],
    featuredPool: ['frostpine_ranger_brigandine', 'elixir_of_hill_giant_strength']
  },

  // 16. 霜脊雪山冰川采药山寨 (Underdeveloped Alpine Snowpeak Herb-Gatherer Hamlet)
  market_frostpeak_snowline_hermitage: {
    id: 'market_frostpeak_snowline_hermitage',
    name: '霜脊雪山冰川采药山寨',
    nameEn: 'Frostpeak Snowline Glacier Herb-Gatherer Hamlet',
    settlementId: 'settlement_starfall_observatory',
    subRegionId: 'frostpeak_glacier_summit',
    factionId: 'border_wardens',
    landformZone: 'alpine_snowpeak_glacier',
    developmentTier: 'frontier_mountain_hamlet',
    merchantName: '采雪老人哈肯·冰镐',
    merchantTitle: '万仞雪线采药人与极光猎户集散寨主',
    icon: TRADE_ICON_KEYS.FROST,
    baseGoldReserve: 1420,
    haggleDC: 13,
    preferredHaggleSkill: '游说',
    worldPos: { x: -128, y: 15.8, z: -784 },
    greeting: '暴风雪封山半载，寨里攒满了冰晶雪莲与精熏鹿肉；谁能用驮驴或牦牛送来深海灯油、日晒海盐、矮人火酒与青金茶瓷，老汉重金酬谢！',
    summaryZh: '极寒雪山边寨：低价出冰晶雪莲熏鹿肉，重金收鱼油海盐火酒细瓷',
    abundantSpecialties: {
      comm_snowpeak_icecrystal_lotus: { buyMultiplier: 0.58, baseStock: 9 },
      comm_frostspine_cured_venison: { buyMultiplier: 0.62, baseStock: 14 }
    },
    highDemandSpecialties: {
      comm_abyssal_deepsea_fish_oil: 1.72,
      comm_sun_dried_seasalt_pearl_cask: 1.68,
      comm_canal_port_glazed_porcelain: 1.64,
      comm_dwarven_firewine: 1.62,
      comm_goldenspike_wheat_flour: 1.54
    },
    regularStock: [
      { itemId: 'potion_of_healing', quantity: 6 },
      { itemId: 'frostpine_recurve_bow', quantity: 3 },
      { itemId: 'guild_camp_supply_pack', quantity: 6 }
    ],
    featuredPool: ['frostpine_ranger_brigandine', 'thundercliff_iron_boots']
  }
});

export const REGIONAL_MARKET_LIST = Object.freeze(Object.values(REGIONAL_TRADE_MARKETS));

// ============================================================================
// 3. 16 DYNAMIC FOUR REALMS & LONGBAY MARKET NEWS & PRICE SURGE EVENTS
// ============================================================================

/**
 * 16 Dynamic Market Fluctuation & Rumor Events (《四国商情风闻》).
 * Evaluated dynamically from `dayCount`, `worldSeed`, `completedQuestIds`, and 10-faction standings.
 */
export const MARKET_NEWS_EVENTS = Object.freeze([
  // 1. 霜脊山道暴雪封山
  {
    id: 'news_frostspine_blizzard',
    headline: '《霜脊山道暴雪封山，白银军塞急缺火酒与熏肉》',
    rumorText: '北峡栈道遭暴雪封堵，白银军塞御寒火酒与熏肉见底，军需署加价四成五急征！',
    summaryZh: '白银军塞火酒与熏肉收购 +45%',
    icon: TRADE_ICON_KEYS.FROST,
    weight: 1.25,
    affectedMarkets: ['market_silverwatch_quartermaster'],
    affectedItems: ['comm_dwarven_firewine', 'comm_frostspine_cured_venison', 'comm_sea_salt_smoked_salmon'],
    buyMultiplierMod: 1.45,
    sellMultiplierMod: 1.45
  },
  // 2. 地精劫掠冷铁商队被击溃
  {
    id: 'news_goblin_raiders_routed',
    headline: '《断桥地精劫掠团溃散，鸦冠与水车集铁器供应回稳》',
    rumorText: '劫道地精悍匪溃散，冶铁干道恢复畅通，水车集与鸦冠城冷铁兵甲回稳让利。',
    summaryZh: '冶铁商路畅通，冷铁兵甲源头让利',
    icon: TRADE_ICON_KEYS.ANVIL,
    weight: 1.15,
    questTriggers: ['quest_clear_goblin_watch', 'goblin_bridge_cleared', 'q_broken_span_cleared'],
    affectedMarkets: ['market_ravencrown_royal_chamber', 'market_mill_gorge_forge'],
    affectedItems: ['comm_refined_cold_iron_ingot', 'raw_cold_iron_ingot', 'cold_iron_armorbreaker_longsword'],
    buyMultiplierMod: 0.84,
    sellMultiplierMod: 0.92,
    bonusStockDelta: 4
  },
  // 3. 冬至丰收节临近
  {
    id: 'news_winter_solstice_feast',
    headline: '《冬至丰收节临近，各大酒馆高价收购虹鳟、鹿肉与黑松露》',
    rumorText: '冬至大宴将至，鸦冠与风车集名厨争抢虹鳟、鹿肉、黑松露与鲜奶油，行情暴涨五成！',
    summaryZh: '冬至备宴，高阶河鲜松露溢价 +50%',
    icon: TRADE_ICON_KEYS.CROWN,
    weight: 1.30,
    affectedMarkets: ['market_ravencrown_royal_chamber', 'market_windmill_granary_bazaar', 'market_greystar_adventurer_guild'],
    affectedItems: [
      'comm_mountain_rainbow_trout_crate',
      'comm_frostspine_cured_venison',
      'comm_underdark_black_truffle',
      'comm_fresh_sweet_cream',
      'comm_millennial_oak_honey'
    ],
    buyMultiplierMod: 1.50,
    sellMultiplierMod: 1.50
  },
  // 4. 银汞暗渠渗漏警报
  {
    id: 'news_quicksilver_river_contamination',
    headline: '《银汞暗渠毒液渗漏，祛毒灵草与治愈孢囊身价飙升》',
    rumorText: '河湾上游检出银汞残渣，各埠药师急购月瓣灵草与治愈孢囊配制解毒剂。',
    summaryZh: '银汞渗漏，解毒灵草与孢囊涨 +42%',
    icon: TRADE_ICON_KEYS.POTION,
    weight: 1.10,
    affectedMarkets: ['market_greyhaven_seatrade', 'market_ravencrown_royal_chamber', 'market_greystar_adventurer_guild'],
    affectedItems: ['comm_moonpetal_spirit_herb', 'comm_luminescent_healing_spore_sac', 'potion_of_greater_healing'],
    buyMultiplierMod: 1.42,
    sellMultiplierMod: 1.42
  },
  // 5. 白银审判庭封魔禁令
  {
    id: 'news_inquisition_arcane_embargo',
    headline: '《白银审判庭加紧税卡盘查，违禁魔导卷轴与星晶溢价大涨》',
    rumorText: '执律骑兵严查铁棘税卡，星陨坊与游商处的违禁魔导卷轴及谐振星晶身价激增。',
    summaryZh: '税卡封魔严查，秘卷与星晶溢价大涨',
    icon: TRADE_ICON_KEYS.SHIELD,
    weight: 1.15,
    diplomaticCondition: { factionId: 'silver_dawn_inquisition', maxStanding: 25 },
    affectedMarkets: ['market_starfall_arcane_atelier', 'market_oldroad_roving_caravan', 'market_blackwake_shadow_port'],
    affectedItems: ['comm_forbidden_magitech_scroll', 'comm_starfall_astral_crystal', 'scroll_fireball_lv3', 'scroll_lightning_bolt_lv3'],
    buyMultiplierMod: 1.46,
    sellMultiplierMod: 1.48
  },
  // 6. 铜砧深坑掘获富集秘银脉
  {
    id: 'news_copperanvil_deep_vein_strike',
    headline: '《铜砧深坑凿穿富集晶洞，山堡秘银与冷铁放货折让》',
    rumorText: '矮人深坑新辟高纯伴生秘银脉，铜砧交易所炉火大旺，冷铁与秘银短期折让放量！',
    summaryZh: '铜砧新矿丰产，秘银冷铁降价放量',
    icon: TRADE_ICON_KEYS.ANVIL,
    weight: 1.10,
    diplomaticCondition: { factionId: 'copperanvil_dwarves', minStanding: 10 },
    affectedMarkets: ['market_copperanvil_mining_exchange'],
    affectedItems: ['comm_raw_mithral_ore', 'comm_refined_cold_iron_ingot'],
    buyMultiplierMod: 0.82,
    sellMultiplierMod: 0.88,
    bonusStockDelta: 5
  },
  // 7. 迷雾远洋香料船队抵港
  {
    id: 'news_greyhaven_fog_fleet_arrival',
    headline: '《南洋香料平底船队趁雾抵港，灰港胡椒与珍珠贝源头让利》',
    rumorText: '三艘南洋商船借晨雾驶入灰港，栈桥胡椒与迷雾珍珠贝货源充沛，源头大幅让利。',
    summaryZh: '远洋船队抵港，胡椒珍珠低价放货',
    icon: TRADE_ICON_KEYS.MISTY,
    weight: 1.15,
    affectedMarkets: ['market_greyhaven_seatrade'],
    affectedItems: ['comm_crimson_spice_pepper', 'comm_mist_pearl_oyster', 'comm_sea_salt_smoked_salmon'],
    buyMultiplierMod: 0.82,
    sellMultiplierMod: 0.90,
    bonusStockDelta: 5
  },
  // 8. 古橡圣林月华盛放
  {
    id: 'news_emerald_leyline_bloom',
    headline: '《满月潮汐滋养古橡地脉，翠环林市灵草与橡树蜜丰产》',
    rumorText: '满月灵泉滋养翠环圣林，月瓣灵草成片盛放、灵蜂酿蜜倍增，林市低价惠及旅人。',
    summaryZh: '翠环灵泉涌动，灵草橡树蜜源头大促',
    icon: TRADE_ICON_KEYS.HEAL,
    weight: 1.05,
    affectedMarkets: ['market_emerald_druid_herb'],
    affectedItems: ['comm_moonpetal_spirit_herb', 'comm_millennial_oak_honey'],
    buyMultiplierMod: 0.83,
    sellMultiplierMod: 0.90,
    bonusStockDelta: 6
  },
  // 9. 幽暗天坑地底震颤
  {
    id: 'news_myconid_seismic_tremor',
    headline: '《裂冠地底传来诡异震波，蕈人菌市急购净焰圣香与麦粉》',
    rumorText: '深渊地底震波惊扰幼生菌群，孢母高价征购净焰驱邪圣香与金穗麦粉安抚菌巢。',
    summaryZh: '地底震波，蕈人高价收圣香与麦粉',
    icon: TRADE_ICON_KEYS.EYE,
    weight: 1.15,
    affectedMarkets: ['market_myconid_spore_bazaar'],
    affectedItems: ['comm_inquisitor_warding_incense', 'comm_goldenspike_wheat_flour'],
    buyMultiplierMod: 1.44,
    sellMultiplierMod: 1.44
  },
  // 10. 鸦冠城防加固征购令
  {
    id: 'news_ravencrown_fortification_edict',
    headline: '《鸦冠议会颁布城防修缮令，高价征购硬橡木、焦炭与冷铁》',
    rumorText: '鸦冠边城连夜加固吊桥与箭楼，皇家商会挂出四成溢价敞开收购橡木、焦炭与冷铁。',
    summaryZh: '鸦冠加固城防，木料焦炭冷铁 +40%',
    icon: TRADE_ICON_KEYS.SHIELD,
    weight: 1.20,
    affectedMarkets: ['market_ravencrown_royal_chamber'],
    affectedItems: ['comm_waterwheel_oak_timber', 'comm_coal_forge_coke', 'comm_refined_cold_iron_ingot'],
    buyMultiplierMod: 1.40,
    sellMultiplierMod: 1.40
  },
  // 11. 灰港水师夜巡缉私
  {
    id: 'news_blackwake_customs_crackdown',
    headline: '《税官水师封锁暗河口，藏宝海图与真银契票黑市行情暴涨》',
    rumorText: '水师快艇封锁私枭水道，暗港急需皇家银票买路，公会亦大幅上调藏宝海图悬赏。',
    summaryZh: '水师缉私，纯银票与藏宝海图暴涨',
    icon: TRADE_ICON_KEYS.SKULL,
    weight: 1.10,
    affectedMarkets: ['market_blackwake_shadow_port', 'market_greystar_adventurer_guild'],
    affectedItems: ['comm_royal_mint_bullion_bond', 'comm_uncharted_sunken_treasure_map'],
    buyMultiplierMod: 1.45,
    sellMultiplierMod: 1.46
  },
  // 12. 星陨断崖双星交汇
  {
    id: 'news_starfall_planar_conjunction',
    headline: '《双星交汇天象逼近，星陨秘术坊重金求购秘银、墨匣与琥珀菌》',
    rumorText: '冬至双星交汇逼近，观星台耗材告急，秘银原矿、奥术墨匣与琥珀菌均享四成五溢价！',
    summaryZh: '双星交汇推演，星陨奥术耗材 +45%',
    icon: TRADE_ICON_KEYS.ELDRITCH,
    weight: 1.20,
    affectedMarkets: ['market_starfall_arcane_atelier'],
    affectedItems: ['comm_raw_mithral_ore', 'comm_vellum_arcane_ink_set', 'comm_echo_amber_fungus'],
    buyMultiplierMod: 1.45,
    sellMultiplierMod: 1.45
  },
  // 13. 河谷晴秋麦浪丰收
  {
    id: 'news_windmill_bumper_harvest',
    headline: '《河谷连晴风磨满转，风车粮仓集麦粉乳酪源头大促》',
    rumorText: '白翼平原连晴风磨满转，新磨麦粉、陈年干酪与鲜奶油盈仓，源头批发价大幅下调。',
    summaryZh: '河谷晴秋丰收，麦粉乳酪源头折让',
    icon: TRADE_ICON_KEYS.PACK,
    weight: 1.15,
    affectedMarkets: ['market_windmill_granary_bazaar'],
    affectedItems: ['comm_goldenspike_wheat_flour', 'comm_aged_ewe_cheese', 'comm_fresh_sweet_cream'],
    buyMultiplierMod: 0.82,
    sellMultiplierMod: 0.90,
    bonusStockDelta: 6
  },
  // 14. 灰星公会深渊讨伐动员
  {
    id: 'news_guild_expedition_mobilization',
    headline: '《灰星公会发布北境讨伐集结令，高价收购祝圣军械与恢复药剂》',
    rumorText: '精锐冒险团集结开赴裂冠外环，公会柜台加价三成八急收祝圣军械、药水与便携熟食！',
    summaryZh: '北境讨伐动员，公会高价收军械药食',
    icon: TRADE_ICON_KEYS.SWORD,
    weight: 1.20,
    affectedMarkets: ['market_greystar_adventurer_guild'],
    affectedItems: ['comm_silverwatch_blessed_munitions', 'potion_of_healing', 'potion_of_greater_healing', 'comm_luminescent_healing_spore_sac'],
    buyMultiplierMod: 1.38,
    sellMultiplierMod: 1.38
  },
  // 15. 古道商路私兵设卡勒索
  {
    id: 'news_oldroad_bandit_toll_spike',
    headline: '《野道私兵重征买路钱，南境藏红花与西域织锦异地溢价攀升》',
    rumorText: '伪印私兵频频拦路勒索致商队折损，顺利运抵鸦冠与灰港的藏红花及绒锦身价倍增。',
    summaryZh: '古道私兵设卡，藏红花与绒锦溢价',
    icon: TRADE_ICON_KEYS.FIREBALL,
    weight: 1.10,
    affectedMarkets: ['market_ravencrown_royal_chamber', 'market_greyhaven_seatrade'],
    affectedItems: ['comm_sunfire_saffron_bale', 'comm_ravencrown_velvet_brocade'],
    buyMultiplierMod: 1.38,
    sellMultiplierMod: 1.38
  },
  // 16. 沉钟古寺铸钟募材
  {
    id: 'news_abbey_bell_restoration_tithe',
    headline: '《沉钟修道院筹备重铸镇渊古钟，周边集市秘银与圣香紧俏》',
    rumorText: '守夜修士筹备重铸镇渊古钟，托水车集与翠环林市高价募集秘银、焦炭与净焰圣香。',
    summaryZh: '沉钟重铸募材，秘银焦炭圣香紧俏',
    icon: TRADE_ICON_KEYS.SCROLL,
    weight: 1.10,
    diplomaticCondition: { factionId: 'sunken_bell_abbey', minStanding: 5 },
    affectedMarkets: ['market_mill_gorge_forge', 'market_emerald_druid_herb'],
    affectedItems: ['comm_raw_mithral_ore', 'comm_coal_forge_coke', 'comm_inquisitor_warding_incense'],
    buyMultiplierMod: 1.42,
    sellMultiplierMod: 1.42
  },
  // 17. 南港远洋丰渔与晒盐旺季
  {
    id: 'news_southbay_pearl_and_fishoil_bumper',
    headline: '《南境运河大港喜迎深海丰渔季，海盐南珠与精炼鱼油源头跌价放量》',
    rumorText: '远洋船队满载归航，南境运河大港与灰港海盐南珠、深海精炼鱼油库存充盈，正是驮往内陆雪山高原套利良机！',
    summaryZh: '南港海盐南珠与深海鱼油丰产低价放量',
    icon: TRADE_ICON_KEYS.CROWN,
    weight: 1.25,
    bonusStockDelta: 5,
    affectedMarkets: ['market_southbay_canal_grand_harbor', 'market_greyhaven_seatrade'],
    affectedItems: ['comm_sun_dried_seasalt_pearl_cask', 'comm_abyssal_deepsea_fish_oil'],
    buyMultiplierMod: 0.84,
    sellMultiplierMod: 0.88
  },
  // 18. 裂冠火山地热活跃催高王都魔晶行情
  {
    id: 'news_volcano_manacrystal_arcane_surge',
    headline: '《星陨秘术坊与鸦冠王室扩建魔导炉，重金抢购活火山黑曜魔晶与硫磺火药》',
    rumorText: '高空观星台与城防炮局急征火元素晶核，黑曜魔晶簇与裂冠硫磺火药在发达城邦收购价暴涨！',
    summaryZh: '发达城邦重金抢购活火山黑曜魔晶与硫磺火药',
    icon: TRADE_ICON_KEYS.FIREBALL,
    weight: 1.22,
    affectedMarkets: ['market_starfall_arcane_atelier', 'market_ravencrown_royal_chamber', 'market_southbay_canal_grand_harbor'],
    affectedItems: ['comm_volcanic_obsidian_manacrystal', 'comm_caldera_sulfur_blackpowder'],
    buyMultiplierMod: 1.36,
    sellMultiplierMod: 1.38
  },
  // 19. 断层高原与雪山寒潮急需海盐鱼油细瓷
  {
    id: 'news_mountain_hamlets_salt_and_oil_shortage',
    headline: '《西境高原与霜脊雪山寒潮封路，边陲山村高价求购海盐、深海鱼油与茶瓷》',
    rumorText: '大车难行陡坡，唯有灰耳驮驴与商骡可攀山送货，高原牧村与雪山山寨对海盐南珠、深海灯油与青金瓷开出顶格溢价！',
    summaryZh: '边陲高原雪山急缺海盐鱼油细瓷，驮驴进山暴利',
    icon: TRADE_ICON_KEYS.FROST,
    weight: 1.28,
    affectedMarkets: ['market_highland_plateau_yak_village', 'market_frostpeak_snowline_hermitage', 'market_cinder_caldera_sulfur_camp'],
    affectedItems: ['comm_sun_dried_seasalt_pearl_cask', 'comm_abyssal_deepsea_fish_oil', 'comm_canal_port_glazed_porcelain'],
    buyMultiplierMod: 1.35,
    sellMultiplierMod: 1.40
  },
  // 20. 港都贵胄冬宴追捧牦牛绒毯与冰晶雪莲
  {
    id: 'news_canal_metropolis_winter_luxury_boom',
    headline: '《运河大港与王城冬宴风尚盛行，高原牦牛绒毯、熟化干酪与雪山雪莲千金难求》',
    rumorText: '南境富商竞相购置断层高原牦牛细绒毯与万仞雪山冰晶雪莲，城乡差价拉至峰值！',
    summaryZh: '运河港都豪门争购高原牦牛绒毯与雪山冰晶雪莲',
    icon: TRADE_ICON_KEYS.PACK,
    weight: 1.20,
    affectedMarkets: ['market_southbay_canal_grand_harbor', 'market_ravencrown_royal_chamber', 'market_emerald_druid_herb'],
    affectedItems: ['comm_plateau_yak_cashmere_rug', 'comm_highland_cave_aged_yak_cheese', 'comm_snowpeak_icecrystal_lotus'],
    buyMultiplierMod: 1.34,
    sellMultiplierMod: 1.36
  },
  // 21. 王都水务司全面推广迷雾史莱姆活水净滤工程 (saga_09)
  {
    id: 'news_royal_waterworks_slime_purification_boom',
    headline: '《晨曦王都水务司扩建全城活水暗渠，高价统购翠玉史莱姆净水凝胶与月光苦艾》',
    rumorText: '自沉钟排洪暗渠史莱姆净水奇效传遍王畿，鸦冠皇家商会与运河大港开出四成溢价抢购净滤药剂原料！',
    summaryZh: '王都水务司抢购史莱姆净水凝胶与苦艾草',
    icon: TRADE_ICON_KEYS.POTION,
    weight: 1.32,
    questTriggers: ['saga_09_slime_aqueduct_purification_project'],
    affectedMarkets: ['market_ravencrown_royal_chamber', 'market_southbay_canal_grand_harbor'],
    affectedItems: ['comm_emerald_slime_purifying_gel', 'comm_moonlight_wormwood_herb'],
    buyMultiplierMod: 1.34,
    sellMultiplierMod: 1.42
  },
  // 22. 黄金乡金果酱与半兽人洞穴蓝纹奶酪风靡银月与星陨宴席 (saga_01)
  {
    id: 'news_golden_country_orc_cheese_banquet_craze',
    headline: '《地下黄金乡日耀金果与格鲁姆半兽人蓝纹酪惊艳贵胄夜宴，次元锁鲜货源一匣难求》',
    rumorText: '星陨魔导院与灰港海贸贵族争相预订迷宫五层金果酱配蓝纹酥酪，持次元收纳行囊送货再享鲜度厚赏！',
    summaryZh: '贵胄宴席疯抢黄金乡金果与半兽人蓝纹奶酪',
    icon: TRADE_ICON_KEYS.CROWN,
    weight: 1.30,
    questTriggers: ['saga_01_golden_country_chef'],
    affectedMarkets: ['market_starfall_arcane_atelier', 'market_greyhaven_seatrade', 'market_ravencrown_royal_chamber'],
    affectedItems: ['comm_labyrinth_5f_sun_golden_fruit', 'comm_grum_fermented_blue_cheese'],
    buyMultiplierMod: 1.32,
    sellMultiplierMod: 1.40
  },
  // 23. 铁荆霜关列装托比亚斯水银反石化银镜盾 (saga_05)
  {
    id: 'news_ironthorn_antipetrify_mirror_rearmament',
    headline: '《石化峡谷鸡蛇兽异动，铁荆霜关急调铜砧水银砂与瞳晶核赶制反石化凹面银镜盾》',
    rumorText: '白银守望军需处发布加急军备令，凡押运高纯水银砂与鸡蛇兽晶核抵关者立结重金与战功！',
    summaryZh: '铁荆霜关高价征调水银砂与鸡蛇兽晶核',
    icon: TRADE_ICON_KEYS.SHIELD,
    weight: 1.34,
    questTriggers: ['saga_05_petrified_gorge_cockatrice_mirror'],
    affectedMarkets: ['market_silverwatch_quartermaster', 'market_copperanvil_mining_exchange'],
    affectedItems: ['comm_copperanvil_quicksilver_sand', 'comm_cockatrice_amber_core_crystal'],
    buyMultiplierMod: 1.36,
    sellMultiplierMod: 1.45
  },
  // 24. 魔王蚀日与魔素极光催动星陨魔导院抢购魔核精锭 (saga_02)
  {
    id: 'news_starfall_astrolabe_manacore_surge',
    headline: '《异界星轨偏移与魔素潮汐涌动，星陨魔导院重金采购迷宫魔石原矿校准大浑天仪》',
    rumorText: '发条考古团与星陨奥术师联手升级观星浑天枢机，迷宫高密魔石原矿与地热淬火盐行情暴涨！',
    summaryZh: '星陨魔导院重金收购迷宫魔石原矿与地热晶盐',
    icon: TRADE_ICON_KEYS.ELDRITCH,
    weight: 1.30,
    questTriggers: ['saga_02_otherworlder_hoshino_pocketwatch'],
    affectedMarkets: ['market_starfall_arcane_atelier', 'market_copperanvil_mining_exchange'],
    affectedItems: ['comm_labyrinth_raw_manacore_ore', 'comm_geothermal_quench_flux_salt'],
    buyMultiplierMod: 1.35,
    sellMultiplierMod: 1.44
  }
]);

// ============================================================================
// 4. CARAVAN ESCORT & COMMISSIONED ARBITRAGE CONTRACTS (8 ROUTES)
// ============================================================================

/**
 * 8 Cross-Settlement Caravan Escort & Trade Arbitrage Contracts.
 * Rewards generous Gold Pounds (金镑), Faction Reputation (商会与驻地声望), and Guild Points (公会积分).
 */
export const CARAVAN_ESCORT_CONTRACTS = Object.freeze({
  // 1. 碎石水车峡谷 -> 鸦冠设防边城 (冷铁重车押运)
  contract_mill_to_ravencrown_coldiron: {
    id: 'contract_mill_to_ravencrown_coldiron',
    title: '《峡谷冷铁押运契》',
    tier: 1,
    minGuildRank: 'copper',
    originMarketId: 'market_mill_gorge_forge',
    originSettlementId: 'anchor_mill_gorge',
    destinationMarketId: 'market_ravencrown_royal_chamber',
    destinationSettlementId: 'anchor_high_town',
    employerFactionId: 'wayfarer_guild',
    secondaryFactionId: 'border_wardens',
    cargoCommodityId: 'comm_refined_cold_iron_ingot',
    cargoUnits: 6,
    securityDepositGold: 60,
    rewardGold: 260,
    rewardFactionStanding: 12,
    rewardSecondaryStanding: 5,
    rewardGuildPoints: 65,
    totalRouteSegments: 3,
    ambushRiskDC: 12,
    icon: TRADE_ICON_KEYS.ANVIL,
    routeWaypoints: [
      { x: 0, z: 0, label: '碎石水车锻坊起运点' },
      { x: 96, z: 24, label: '铁棘峡道税卡险段' },
      { x: 168, z: -96, label: '鸦冠设防边城皇家商会' }
    ],
    briefing: '押送六箱精炼冷铁穿越铁棘税卡险段；途中击退劫道伏兵可获账房额外红利。',
    summaryZh: '六箱冷铁经铁棘险道直供皇家商会',
    briefZh: '六箱冷铁经铁棘险道直供皇家商会',
    cargoSummaryZh: '精炼冷铁锭 x6'
  },

  // 2. 铜砧矮人山堡 -> 白银守望军塞 (军需冷铁与矮人火酒远征)
  contract_copperanvil_to_silverwatch_munitions: {
    id: 'contract_copperanvil_to_silverwatch_munitions',
    title: '《北境火酒驰援契》',
    tier: 2,
    minGuildRank: 'copper',
    originMarketId: 'market_copperanvil_mining_exchange',
    originSettlementId: 'settlement_copperanvil_hold',
    destinationMarketId: 'market_silverwatch_quartermaster',
    destinationSettlementId: 'anchor_faction_keep',
    employerFactionId: 'copperanvil_dwarves',
    secondaryFactionId: 'silver_dawn_inquisition',
    cargoCommodityId: 'comm_dwarven_firewine',
    cargoUnits: 8,
    securityDepositGold: 90,
    rewardGold: 380,
    rewardFactionStanding: 14,
    rewardSecondaryStanding: 8,
    rewardGuildPoints: 95,
    totalRouteSegments: 4,
    ambushRiskDC: 13,
    icon: TRADE_ICON_KEYS.SHIELD,
    routeWaypoints: [
      { x: -284, z: -188, label: '铜砧矮人矿业交易所' },
      { x: -116, z: -92, label: '断桥地精哨卡外道' },
      { x: 0, z: 0, label: '碎石峡谷中转驿' },
      { x: 152, z: 144, label: '白银守望军需官署' }
    ],
    briefing: '随盾矮人重盾队横跨断桥险道，将八桶御寒火酒完好送抵冬防吃紧的白银军塞。',
    summaryZh: '八桶御寒火酒跨断桥驰援白银军塞',
    briefZh: '八桶御寒火酒跨断桥驰援白银军塞',
    cargoSummaryZh: '矮人火酒 x8'
  },

  // 3. 灰港水产海贸集 -> 星陨观星秘术坊 (迷雾珍珠与熏银鲑登崖线)
  contract_greyhaven_to_starfall_pearls: {
    id: 'contract_greyhaven_to_starfall_pearls',
    title: '《迷雾海珠秘运契》',
    tier: 2,
    minGuildRank: 'iron',
    originMarketId: 'market_greyhaven_seatrade',
    originSettlementId: 'settlement_greyhaven_port',
    destinationMarketId: 'market_starfall_arcane_atelier',
    destinationSettlementId: 'settlement_starfall_observatory',
    employerFactionId: 'starfall_arcanists',
    secondaryFactionId: 'wayfarer_guild',
    cargoCommodityId: 'comm_mist_pearl_oyster',
    cargoUnits: 5,
    securityDepositGold: 110,
    rewardGold: 430,
    rewardFactionStanding: 15,
    rewardSecondaryStanding: 6,
    rewardGuildPoints: 110,
    totalRouteSegments: 4,
    ambushRiskDC: 14,
    icon: TRADE_ICON_KEYS.ELDRITCH,
    routeWaypoints: [
      { x: -64, z: 268, label: '灰港河湾水产栈桥' },
      { x: 96, z: 24, label: '铁棘税卡盘查哨' },
      { x: 168, z: -96, label: '鸦冠北坡山径' },
      { x: 276, z: -244, label: '星陨断崖观星秘术坊' }
    ],
    briefing: '绕开审判庭关卡盘查，护送五匣高纯迷雾珍珠贝快马直登星陨高崖校准浑天星盘。',
    summaryZh: '五匣破幻海珠避哨卡秘运观星台',
    briefZh: '五匣破幻海珠避哨卡秘运观星台',
    cargoSummaryZh: '迷雾珍珠贝 x5'
  },

  // 4. 风车麦浪粮仓集 -> 铜砧矮人山堡 (河谷粮草乳酪入山契约)
  contract_windmill_to_copperanvil_provisions: {
    id: 'contract_windmill_to_copperanvil_provisions',
    title: '《风车麦酪饷道契》',
    tier: 1,
    minGuildRank: 'copper',
    originMarketId: 'market_windmill_granary_bazaar',
    originSettlementId: 'anchor_mill_gorge',
    destinationMarketId: 'market_copperanvil_mining_exchange',
    destinationSettlementId: 'settlement_copperanvil_hold',
    employerFactionId: 'wayfarer_guild',
    secondaryFactionId: 'copperanvil_dwarves',
    cargoCommodityId: 'comm_goldenspike_wheat_flour',
    cargoUnits: 10,
    securityDepositGold: 55,
    rewardGold: 245,
    rewardFactionStanding: 10,
    rewardSecondaryStanding: 10,
    rewardGuildPoints: 60,
    totalRouteSegments: 3,
    ambushRiskDC: 12,
    icon: TRADE_ICON_KEYS.PACK,
    routeWaypoints: [
      { x: 76, z: -34, label: '风车麦浪粮仓集' },
      { x: -116, z: -92, label: '西北矿道山口' },
      { x: -284, z: -188, label: '铜砧矮人矿业交易所' }
    ],
    briefing: '铜砧昼夜开炉粮仓告急，护送十袋新磨金穗麦粉西行入山，矮人司库现银结清。',
    summaryZh: '十袋新磨冬麦粉西行补给铜砧矿山',
    briefZh: '十袋新磨冬麦粉西行补给铜砧矿山',
    cargoSummaryZh: '金穗麦粉 x10'
  },

  // 5. 翠环德鲁伊林市 -> 灰星冒险者公会 (月瓣灵草与橡树蜜医药押运)
  contract_emerald_to_guild_herbs: {
    id: 'contract_emerald_to_guild_herbs',
    title: '《翠林灵草护送契》',
    tier: 2,
    minGuildRank: 'iron',
    originMarketId: 'market_emerald_druid_herb',
    originSettlementId: 'settlement_emerald_grove',
    destinationMarketId: 'market_greystar_adventurer_guild',
    destinationSettlementId: 'anchor_high_town',
    employerFactionId: 'emerald_circle_druids',
    secondaryFactionId: 'border_wardens',
    cargoCommodityId: 'comm_moonpetal_spirit_herb',
    cargoUnits: 6,
    securityDepositGold: 80,
    rewardGold: 340,
    rewardFactionStanding: 13,
    rewardSecondaryStanding: 8,
    rewardGuildPoints: 85,
    totalRouteSegments: 3,
    ambushRiskDC: 13,
    icon: TRADE_ICON_KEYS.HEAL,
    routeWaypoints: [
      { x: -268, z: 36, label: '翠环德鲁伊草药林市' },
      { x: -152, z: 128, label: '沉钟河湾古渡' },
      { x: 158, z: -88, label: '鸦冠城灰星冒险者公会' }
    ],
    briefing: '沿沉钟河湾护送六箱纯净月瓣灵草直抵公会药房救治伤员，结案立授高额功绩。',
    summaryZh: '六箱纯净月瓣灵草沿河急送公会药房',
    briefZh: '六箱纯净月瓣灵草沿河急送公会药房',
    cargoSummaryZh: '月瓣灵草 x6'
  },

  // 6. 幽暗天坑蕈人菌市 -> 鸦冠皇家商会 (冬至极品黑松露冷链专送)
  contract_myconid_to_ravencrown_truffles: {
    id: 'contract_myconid_to_ravencrown_truffles',
    title: '《下界松露专递契》',
    tier: 3,
    minGuildRank: 'silver',
    originMarketId: 'market_myconid_spore_bazaar',
    originSettlementId: 'settlement_myconid_grotto',
    destinationMarketId: 'market_ravencrown_royal_chamber',
    destinationSettlementId: 'anchor_high_town',
    employerFactionId: 'myconid_spore_choir',
    secondaryFactionId: 'wayfarer_guild',
    cargoCommodityId: 'comm_underdark_black_truffle',
    cargoUnits: 5,
    securityDepositGold: 130,
    rewardGold: 520,
    rewardFactionStanding: 15,
    rewardSecondaryStanding: 10,
    rewardGuildPoints: 135,
    totalRouteSegments: 4,
    ambushRiskDC: 15,
    icon: TRADE_ICON_KEYS.EYE,
    routeWaypoints: [
      { x: -188, z: -276, label: '幽暗天坑蕈人菌市' },
      { x: -102, z: -138, label: '霜松北峡险径' },
      { x: 54, z: -184, label: '霜松烽火台驿站' },
      { x: 168, z: -96, label: '鸦冠边城皇家商会' }
    ],
    briefing: '穿越潜伏魔物与暗哨的北峡险径，趁鲜将五匣墨玉黑松露送入鸦冠冬至盛宴冰窖。',
    summaryZh: '五匣天坑黑松露冷链疾送鸦冠冬宴',
    briefZh: '五匣天坑黑松露冷链疾送鸦冠冬宴',
    cargoSummaryZh: '幽暗黑松露 x5'
  },

  // 7. 黑帆暗港黑市 -> 古道游商篷车 (夜雾暗河违禁秘卷交接)
  contract_blackwake_to_oldroad_contraband: {
    id: 'contract_blackwake_to_oldroad_contraband',
    title: '《夜雾海图暗渡契》',
    tier: 3,
    minGuildRank: 'silver',
    originMarketId: 'market_blackwake_shadow_port',
    originSettlementId: 'dungeon_blackwake_cove',
    destinationMarketId: 'market_oldroad_roving_caravan',
    destinationSettlementId: 'dungeon_ironthorn_tollgate',
    employerFactionId: 'blackwake_syndicate',
    secondaryFactionId: 'cinder_crown_cabal',
    cargoCommodityId: 'comm_forbidden_magitech_scroll',
    cargoUnits: 4,
    securityDepositGold: 140,
    rewardGold: 560,
    rewardFactionStanding: 16,
    rewardSecondaryStanding: 6,
    rewardGuildPoints: 140,
    totalRouteSegments: 3,
    ambushRiskDC: 15,
    icon: TRADE_ICON_KEYS.MISTY,
    routeWaypoints: [
      { x: -176, z: 292, label: '黑帆溶洞私港' },
      { x: -52, z: 252, label: '灰港东岸芦苇暗道' },
      { x: 96, z: 24, label: '铁棘外坡古道游商篷车营地' }
    ],
    briefing: '借芦苇夜雾掩护绕开执律骑兵，将四匣违禁魔导裂隙卷轴秘密交接予古道游商篷车。',
    summaryZh: '四匣违禁破障秘卷夜渡交接游商篷车',
    briefZh: '四匣违禁破障秘卷夜渡交接游商篷车',
    cargoSummaryZh: '违禁魔导裂隙卷轴 x4'
  },

  // 8. 古道游商篷车 -> 白银守望军塞 / 皇家商会环线 (传奇跨境皇家特许商团)
  contract_oldroad_to_ravencrown_saffron_grand: {
    id: 'contract_oldroad_to_ravencrown_saffron_grand',
    title: '《金铃番红花联运契》',
    tier: 4,
    minGuildRank: 'gold',
    originMarketId: 'market_oldroad_roving_caravan',
    originSettlementId: 'dungeon_ironthorn_tollgate',
    destinationMarketId: 'market_ravencrown_royal_chamber',
    destinationSettlementId: 'anchor_high_town',
    employerFactionId: 'wayfarer_guild',
    secondaryFactionId: 'starfall_arcanists',
    cargoCommodityId: 'comm_sunfire_saffron_bale',
    cargoUnits: 7,
    securityDepositGold: 180,
    rewardGold: 720,
    rewardFactionStanding: 18,
    rewardSecondaryStanding: 10,
    rewardGuildPoints: 190,
    totalRouteSegments: 4,
    ambushRiskDC: 16,
    icon: TRADE_ICON_KEYS.CROWN,
    routeWaypoints: [
      { x: 96, z: 24, label: '古道游商主营地' },
      { x: 152, z: 144, label: '白银军塞外环驿道' },
      { x: 144, z: -28, label: '鸦冠南郊石拱桥' },
      { x: 168, z: -96, label: '鸦冠边城皇家商会金库' }
    ],
    briefing: '统领耀金特许三辆重篷车，护卫七包南境烈阳藏红花突破重围直抵鸦冠皇家金库。',
    summaryZh: '七包南境藏红花重篷车直抵皇家金库',
    briefZh: '七包南境藏红花重篷车直抵皇家金库',
    cargoSummaryZh: '南境烈阳藏红花 x7'
  }
});

export const CARAVAN_CONTRACT_LIST = Object.freeze(Object.values(CARAVAN_ESCORT_CONTRACTS));

// ============================================================================
// 4B. V17 + V18: 10 HIGH-VALUE CROSS-SYSTEM VALUE-ADDED SUPPLY CHAIN CONTRACTS
//     (6 Classic Homestead/Forge/Campfire Chains + 4 V18 Isekai Labyrinth Ecology Chains)
// ============================================================================

export const VALUE_ADDED_SUPPLY_CHAIN_CONTRACTS_6 = {
  chain_01_golden_wheat_firewine_feast: Object.freeze({
    id: 'chain_01_golden_wheat_firewine_feast',
    titleZh: '冬麦火酒炙鹿军饷契',
    originStageZh: '农庄风磨麦粉 + 霜脊野外狩猎鹿肉',
    refinementStageZh: '营地三脚铁锅佐矮人火酒慢煨封坛为《北境火酒炙鹿行军御膳箱》',
    transportStageZh: '荒原双峰行商驮驼（+105kg）或秘银/折叠次元收纳行囊（+130kg/+220kg）',
    minPackCamelCapacityKg: 105,
    cargoWeightKg: 108,
    rawInputs: Object.freeze([
      { itemId: 'comm_goldenspike_wheat_flour', nameZh: '金穗麦粉', quantity: 2 },
      { itemId: 'comm_frostspine_cured_venison', nameZh: '霜脊烟熏鹿肉', quantity: 2 }
    ]),
    refinedProduct: Object.freeze({
      id: 'refined_winter_venison_feast_crate',
      nameZh: '火酒炙鹿行军驼箱',
      tags: Object.freeze(['winter_provision', 'hot_stew', 'venison', 'spirits'])
    }),
    destinationMarketId: 'market_silverwatch_quartermaster',
    destinationPowerId: 'kingdom_frostspine_north',
    partnerPowerId: 'neutral_steppe_nomad_khanate',
    peakSeasonId: 'winter',
    peakSeasonBonusRate: 0.40,
    baseGrossPayoutGold: 680,
    rewardGuildPoints: 110,
    primaryStandingGain: 24,
    partnerStandingGain: 14
  }),

  chain_02_rainbow_trout_spice_imperial_sashimi: Object.freeze({
    id: 'chain_02_rainbow_trout_spice_imperial_sashimi',
    titleZh: '冰泉虹鳟王庭御宴契',
    originStageZh: '峡谷瀑布垂钓虹鳟 + 农庄冰罐头层鲜奶油',
    refinementStageZh: '篝火赤杨冷熏佐远洋赤金胡椒封冰制成《鸦冠王庭椒香虹鳟御盒》',
    transportStageZh: '荒原双峰行商驮驼（+105kg）或秘银/折叠次元收纳行囊（+130kg/+220kg）',
    minPackCamelCapacityKg: 105,
    cargoWeightKg: 105,
    rawInputs: Object.freeze([
      { itemId: 'comm_mountain_rainbow_trout_crate', nameZh: '冰泉虹鳟鲜鱼箱', quantity: 2 },
      { itemId: 'comm_fresh_sweet_cream', nameZh: '鲜奶油', quantity: 2 }
    ]),
    refinedProduct: Object.freeze({
      id: 'refined_imperial_spiced_trout_coffer',
      nameZh: '冰鲜椒香虹鳟御盒',
      tags: Object.freeze(['spice', 'luxury', 'maritime', 'festival_feast'])
    }),
    destinationMarketId: 'market_ravencrown_royal_chamber',
    destinationPowerId: 'kingdom_crowncrag_east',
    partnerPowerId: 'neutral_free_caravan_harbor_league',
    peakSeasonId: 'summer',
    peakSeasonBonusRate: 0.35,
    baseGrossPayoutGold: 740,
    rewardGuildPoints: 120,
    primaryStandingGain: 26,
    partnerStandingGain: 15
  }),

  chain_03_cold_iron_bedrock_runic_munitions: Object.freeze({
    id: 'chain_03_cold_iron_bedrock_runic_munitions',
    titleZh: '赤砧破魔重军械契',
    originStageZh: '峡谷精炼冷铁锭 + 深井高温无烟焦炭',
    refinementStageZh: '百兵锻坊经【三阶母岩铭文淬炼】锻造为《赤砧母岩刻铭破魔弩戟箱》',
    transportStageZh: '荒原双峰行商驮驼（+105kg）或秘银/折叠次元收纳行囊（+130kg/+220kg）',
    minPackCamelCapacityKg: 105,
    cargoWeightKg: 118,
    rawInputs: Object.freeze([
      { itemId: 'comm_refined_cold_iron_ingot', nameZh: '精炼冷铁锭', quantity: 2 },
      { itemId: 'comm_coal_forge_coke', nameZh: '深井焦炭货箱', quantity: 2 }
    ]),
    refinedProduct: Object.freeze({
      id: 'refined_bedrock_runic_arsenal_chest',
      nameZh: '赤砧刻铭破魔军械匣',
      tags: Object.freeze(['cold_iron', 'fortification', 'military_supply'])
    }),
    destinationMarketId: 'market_copperanvil_mining_exchange',
    destinationPowerId: 'kingdom_copperanvil_west',
    partnerPowerId: 'kingdom_frostspine_north',
    peakSeasonId: 'spring',
    peakSeasonBonusRate: 0.22,
    baseGrossPayoutGold: 860,
    rewardGuildPoints: 135,
    primaryStandingGain: 28,
    partnerStandingGain: 18
  }),

  chain_04_moonpetal_spore_mistfen_panacea: Object.freeze({
    id: 'chain_04_moonpetal_spore_mistfen_panacea',
    titleZh: '月瓣辟瘴灵药联运契',
    originStageZh: '庄园灵田月瓣灵草 + 幽暗采集荧光治愈孢子囊',
    refinementStageZh: '药师冷凝蒸馏釜合炼为《百草辟瘴净魂高阶灵药箱》',
    transportStageZh: '荒原双峰行商驮驼（+105kg）或秘银/折叠次元收纳行囊（+130kg/+220kg）',
    minPackCamelCapacityKg: 105,
    cargoWeightKg: 106,
    rawInputs: Object.freeze([
      { itemId: 'comm_moonpetal_spirit_herb', nameZh: '月瓣灵草', quantity: 2 },
      { itemId: 'comm_luminescent_healing_spore_sac', nameZh: '荧光治愈孢子囊', quantity: 2 }
    ]),
    refinedProduct: Object.freeze({
      id: 'refined_mistfen_purifying_elixir_crate',
      nameZh: '百草辟瘴高阶灵药箱',
      tags: Object.freeze(['herb', 'spore', 'alchemy', 'healing'])
    }),
    destinationMarketId: 'market_enclave_mistfen_apothecary_hut',
    destinationPowerId: 'neutral_mistfen_apothecary_coven',
    partnerPowerId: 'neutral_druidic_grove_circle',
    peakSeasonId: 'spring',
    peakSeasonBonusRate: 0.25,
    baseGrossPayoutGold: 780,
    rewardGuildPoints: 125,
    primaryStandingGain: 30,
    partnerStandingGain: 18
  }),

  chain_05_mithral_astral_clockwork_chronometer: Object.freeze({
    id: 'chain_05_mithral_astral_clockwork_chronometer',
    titleZh: '青纹银星晶枢机契',
    originStageZh: '深脉高纯秘银原矿 + 星陨谐振紫曜星晶',
    refinementStageZh: '铁匠母岩炉与发条工坊精密咬合铸成《秘银浑天星轨导魔枢箱》',
    transportStageZh: '荒原双峰行商驮驼（+105kg）或秘银/折叠次元收纳行囊（+130kg/+220kg）',
    minPackCamelCapacityKg: 105,
    cargoWeightKg: 112,
    rawInputs: Object.freeze([
      { itemId: 'comm_raw_mithral_ore', nameZh: '秘银原矿', quantity: 2 },
      { itemId: 'comm_starfall_astral_crystal', nameZh: '星陨谐振星晶', quantity: 1 }
    ]),
    refinedProduct: Object.freeze({
      id: 'refined_clockwork_astral_conduit_case',
      nameZh: '秘银浑天星轨导魔枢箱',
      tags: Object.freeze(['mithral', 'arcane', 'crystal', 'luxury'])
    }),
    destinationMarketId: 'market_starfall_arcane_atelier',
    destinationPowerId: 'neutral_astral_monastic_order',
    partnerPowerId: 'neutral_clockwork_relic_expedition',
    peakSeasonId: 'autumn',
    peakSeasonBonusRate: 0.24,
    baseGrossPayoutGold: 940,
    rewardGuildPoints: 150,
    primaryStandingGain: 30,
    partnerStandingGain: 22
  }),

  chain_06_steppe_wool_truffle_maritime_gala: Object.freeze({
    id: 'chain_06_steppe_wool_truffle_maritime_gala',
    titleZh: '金锦黑松露国礼契',
    originStageZh: '农庄岩窖陈年羊奶干酪 + 天坑采集幽暗黑松露',
    refinementStageZh: '篝火名厨酥烤并以敕勒双峰驼绒金锦封匣为《金驼绒黑松露酥酪国礼箱》',
    transportStageZh: '荒原双峰行商驮驼（+105kg）或秘银/折叠次元收纳行囊（+130kg/+220kg）',
    minPackCamelCapacityKg: 105,
    cargoWeightKg: 110,
    rawInputs: Object.freeze([
      { itemId: 'comm_aged_ewe_cheese', nameZh: '陈年羊奶干酪', quantity: 2 },
      { itemId: 'comm_underdark_black_truffle', nameZh: '幽暗黑松露', quantity: 2 }
    ]),
    refinedProduct: Object.freeze({
      id: 'refined_nomad_truffle_gala_chest',
      nameZh: '驼绒黑松露国礼箱',
      tags: Object.freeze(['truffle', 'luxury', 'maritime', 'festival_feast'])
    }),
    destinationMarketId: 'market_greyhaven_seatrade',
    destinationPowerId: 'kingdom_greyharbor_south',
    partnerPowerId: 'neutral_free_caravan_harbor_league',
    peakSeasonId: 'summer',
    peakSeasonBonusRate: 0.35,
    baseGrossPayoutGold: 890,
    rewardGuildPoints: 145,
    primaryStandingGain: 28,
    partnerStandingGain: 24
  })
};

export const ISEKAI_VALUE_ADDED_SUPPLY_CHAIN_CONTRACTS_4 = Object.freeze({
  chain_07_mistfen_slime_waterworks_purification: Object.freeze({
    id: 'chain_07_mistfen_slime_waterworks_purification',
    isIsekaiSupplyChain: true,
    sagaThreadId: 'saga_09_slime_aqueduct_purification_project',
    sagaCode: 'saga_09',
    linkedDiplomaticEventId: 'slime_aqueduct_purified',
    titleZh: '活水凝胶净滤药剂契',
    originStageZh: '排洪暗渠采集翠玉史莱姆凝胶 + 古林月光苦艾草',
    refinementStageZh: '草泽紫铜炼金釜多级提纯为《晨辉圣冠王都水务司活水净滤药剂桶》',
    transportStageZh: '荒原双峰行商驮驼（+105kg）或秘银/折叠次元收纳行囊（+130kg/+220kg）直供王都水务司',
    minPackCamelCapacityKg: 105,
    cargoWeightKg: 114,
    rawInputs: Object.freeze([
      {
        itemId: 'comm_emerald_slime_purifying_gel',
        altItemIds: Object.freeze(['good_isekai_emerald_slime_filter_barrel', 'monster_core_f_cracked_slime_shard']),
        nameZh: '翠玉活性净水凝胶',
        quantity: 2
      },
      {
        itemId: 'comm_moonlight_wormwood_herb',
        nameZh: '月光苦艾草',
        quantity: 2
      }
    ]),
    refinedProduct: Object.freeze({
      id: 'refined_royal_slime_waterworks_purifier_cask',
      nameZh: '晨辉活水净滤药剂桶',
      tags: Object.freeze(['alchemy', 'slime', 'water_purification', 'healing', 'herb'])
    }),
    destinationMarketId: 'market_ravencrown_royal_chamber',
    destinationPowerId: 'kingdom_crowncrag_east',
    partnerPowerId: 'neutral_mistfen_apothecary_coven',
    peakSeasonId: 'spring',
    peakSeasonBonusRate: 0.30,
    baseGrossPayoutGold: 880,
    rewardGuildPoints: 145,
    primaryStandingGain: 28,
    partnerStandingGain: 22
  }),

  chain_08_golden_country_jam_orc_bluecheese_banquet: Object.freeze({
    id: 'chain_08_golden_country_jam_orc_bluecheese_banquet',
    isIsekaiSupplyChain: true,
    sagaThreadId: 'saga_01_golden_country_chef',
    sagaCode: 'saga_01',
    linkedDiplomaticEventId: 'golden_country_banquet_concord',
    titleZh: '金果酱蓝纹酪御膳契',
    originStageZh: '地下迷宫五层日耀金果 + 格鲁姆半兽人洞穴发酵蓝纹奶酪',
    refinementStageZh: `营地篝火石窑慢熬果酱烘焙为《${LEX_WHITEBIRCH}金果蓝纹酪匣》`,
    transportStageZh: '荒原双峰行商驮驼（+105kg）或秘银/折叠次元恒温锁鲜行囊（+130kg/+220kg）远贸白桦城与海港贵胄宴席',
    minPackCamelCapacityKg: 105,
    cargoWeightKg: 108,
    rawInputs: Object.freeze([
      {
        itemId: 'comm_labyrinth_5f_sun_golden_fruit',
        altItemIds: Object.freeze(['good_isekai_golden_country_sunfruit_preserves']),
        nameZh: '迷宫五层日耀金果',
        quantity: 2
      },
      {
        itemId: 'comm_grum_fermented_blue_cheese',
        altItemIds: Object.freeze(['good_isekai_orc_cave_aged_blue_cheese']),
        nameZh: '岩洞熟成蓝纹奶酪',
        quantity: 2
      }
    ]),
    refinedProduct: Object.freeze({
      id: 'refined_golden_fruit_bluecheese_banquet_coffer',
      nameZh: '白桦金果蓝纹酥酪盒',
      tags: Object.freeze(['gourmet', 'golden_country', 'dairy', 'luxury', 'festival_feast'])
    }),
    destinationMarketId: 'market_greyhaven_seatrade',
    destinationPowerId: 'kingdom_greyharbor_south',
    partnerPowerId: 'neutral_steppe_nomad_khanate',
    peakSeasonId: 'autumn',
    peakSeasonBonusRate: 0.34,
    baseGrossPayoutGold: 920,
    rewardGuildPoints: 155,
    primaryStandingGain: 28,
    partnerStandingGain: 24
  }),

  chain_09_tobias_quicksilver_mirror_antipetrify_aegis: Object.freeze({
    id: 'chain_09_tobias_quicksilver_mirror_antipetrify_aegis',
    isIsekaiSupplyChain: true,
    sagaThreadId: 'saga_05_petrified_gorge_cockatrice_mirror',
    sagaCode: 'saga_05',
    linkedDiplomaticEventId: 'cockatrice_mirror_gorge_relieved',
    titleZh: '水银凹面镜防石化契',
    originStageZh: '铜砧高纯水银砂 + 石化峡谷鸡蛇兽反石化瞳晶核',
    refinementStageZh: '盲眼匠师托比亚斯锻坊镶嵌抛光为《铁荆霜关反石化水银凹面银镜盾箱》',
    transportStageZh: '荒原双峰行商驮驼（+105kg）或秘银/折叠次元收纳行囊（+130kg/+220kg）驰援铁荆霜关边防军',
    minPackCamelCapacityKg: 105,
    cargoWeightKg: 124,
    rawInputs: Object.freeze([
      {
        itemId: 'comm_copperanvil_quicksilver_sand',
        altItemIds: Object.freeze(['good_isekai_tobias_mercury_antipetrify_lens']),
        nameZh: '铜砧高纯水银砂',
        quantity: 2
      },
      {
        itemId: 'comm_cockatrice_amber_core_crystal',
        altItemIds: Object.freeze(['monster_core_b_cockatrice_petrify_gem']),
        nameZh: '鸡蛇兽反石化瞳晶核',
        quantity: 1
      }
    ]),
    refinedProduct: Object.freeze({
      id: 'refined_quicksilver_antipetrify_mirror_shields',
      nameZh: '霜关水银凹面镜盾匣',
      tags: Object.freeze(['quicksilver', 'anti_petrify', 'cold_iron', 'fortification', 'military_supply'])
    }),
    destinationMarketId: 'market_silverwatch_quartermaster',
    destinationPowerId: 'kingdom_frostspine_north',
    partnerPowerId: 'kingdom_copperanvil_west',
    peakSeasonId: 'winter',
    peakSeasonBonusRate: 0.36,
    baseGrossPayoutGold: 980,
    rewardGuildPoints: 165,
    primaryStandingGain: 30,
    partnerStandingGain: 24
  }),

  chain_10_clockwork_manacore_ingot_astrolabe_armillary: Object.freeze({
    id: 'chain_10_clockwork_manacore_ingot_astrolabe_armillary',
    isIsekaiSupplyChain: true,
    sagaThreadId: 'saga_02_otherworlder_hoshino_pocketwatch',
    sagaCode: 'saga_02',
    linkedDiplomaticEventId: null,
    titleZh: '魔核精锭浑天仪契',
    originStageZh: '地下迷宫高密魔石原矿 + 矮人地热炉淬火助熔晶盐',
    refinementStageZh: '矮人地热母岩炉精炼魔核精锭并配装发条星盘为《星陨魔导院魔核浑天仪重箱》',
    transportStageZh: '荒原双峰行商驮驼（+105kg）或秘银/折叠次元防磁收纳行囊（+130kg/+220kg）直抵星陨魔导学院',
    minPackCamelCapacityKg: 105,
    cargoWeightKg: 126,
    rawInputs: Object.freeze([
      {
        itemId: 'comm_labyrinth_raw_manacore_ore',
        altItemIds: Object.freeze(['good_isekai_dwarven_geothermal_manacore_ingot', 'monster_core_c_living_armor_soulstone']),
        nameZh: '迷宫高密魔石原矿',
        quantity: 2
      },
      {
        itemId: 'comm_geothermal_quench_flux_salt',
        nameZh: '矮人地热淬火助熔晶盐',
        quantity: 2
      }
    ]),
    refinedProduct: Object.freeze({
      id: 'refined_manacore_astrolabe_armillary_chest',
      nameZh: '星陨魔核浑天仪重箱',
      tags: Object.freeze(['monster_core', 'mithral', 'arcane', 'crystal', 'luxury'])
    }),
    destinationMarketId: 'market_starfall_arcane_atelier',
    destinationPowerId: 'neutral_astral_monastic_order',
    partnerPowerId: 'neutral_clockwork_relic_expedition',
    peakSeasonId: 'autumn',
    peakSeasonBonusRate: 0.32,
    baseGrossPayoutGold: 1040,
    rewardGuildPoints: 180,
    primaryStandingGain: 32,
    partnerStandingGain: 26
  })
});

for (const [k, v] of Object.entries(ISEKAI_VALUE_ADDED_SUPPLY_CHAIN_CONTRACTS_4)) {
  Object.defineProperty(VALUE_ADDED_SUPPLY_CHAIN_CONTRACTS_6, k, {
    value: v,
    enumerable: false,
    configurable: false,
    writable: false
  });
}
Object.freeze(VALUE_ADDED_SUPPLY_CHAIN_CONTRACTS_6);

export const VALUE_ADDED_SUPPLY_CHAIN_CONTRACTS_10 = Object.freeze({
  ...VALUE_ADDED_SUPPLY_CHAIN_CONTRACTS_6,
  ...ISEKAI_VALUE_ADDED_SUPPLY_CHAIN_CONTRACTS_4
});

export const VALUE_ADDED_SUPPLY_CHAIN_CONTRACT_LIST = Object.freeze(
  Object.values(VALUE_ADDED_SUPPLY_CHAIN_CONTRACTS_10)
);


// ============================================================================
// 5. UNIFIED ITEM RESOLVER (SUPPORTS GEAR, AFFIX LOOT, FISH, DISHES & COMMODITIES)
// ============================================================================

const CATEGORY_LABELS_ZH = Object.freeze({
  trade_commodity: '地域贸易特产',
  mainHand: '主手兵器',
  offHand: '副手盾牌与法器',
  armor: '护甲与法袍',
  relic: '圣物与饰品',
  consumable: '药剂与法术卷轴',
  material: '锻造与炼金材料',
  fishing_bait: '垂钓拟饵与鱼饵',
  cooking_ingredient: '烹饪食材与辅料',
  fish: '渔获鲜鱼',
  cooked_dish: '料理成品',
  affix_equipment: '词缀战利装备',
  loot_trophy: '魔物战利品'
});

/**
 * Resolves any item ID or dynamic procedural item object (affix weapons/armor,
 * freshly caught fish, cooked JRPG dishes, or catalog items) into a normalized trade descriptor.
 */
export function resolveTradeableItem(itemIdOrObj, customItemRegistry = null) {
  if (!itemIdOrObj) return null;

  if (typeof itemIdOrObj === 'object') {
    const rawId = String(itemIdOrObj.id || itemIdOrObj.itemId || 'dynamic_trade_item');
    const baseProto =
      TRADE_COMMODITIES_CATALOG[rawId] ||
      TRADE_AUXILIARY_SUPPLIES_CATALOG[rawId] ||
      ITEM_CATALOG[rawId] ||
      (customItemRegistry instanceof Map ? customItemRegistry.get(rawId) : customItemRegistry?.[rawId]) ||
      null;

    const rarityKey = itemIdOrObj.rarity || baseProto?.rarity || 'common';
    const rarityMult = ITEM_RARITIES[rarityKey]?.priceMultiplier || 1.0;

    // Affix bonus calculation for procedural tabletop CRPG affix equipment
    const affixCount = Array.isArray(itemIdOrObj.affixes) ? itemIdOrObj.affixes.length : 0;
    const affixBonusFactor = 1 + affixCount * 0.28 + (Number(itemIdOrObj.enhancementLevel) || 0) * 0.20;

    // Quality / weight multiplier for caught fish or cooked dishes
    const qualityMult =
      itemIdOrObj.quality === 'masterwork' || itemIdOrObj.quality === 'supreme' || itemIdOrObj.isKingFish
        ? 1.75
        : itemIdOrObj.quality === 'fine' || itemIdOrObj.quality === 'large'
          ? 1.30
          : 1.0;

    const rawBase =
      Number(itemIdOrObj.baseValue ?? itemIdOrObj.value ?? itemIdOrObj.price ?? baseProto?.baseValue) ||
      Math.round(32 * rarityMult);

    const computedBaseValue = Math.max(
      2,
      Math.round(rawBase * (itemIdOrObj.baseValue ? 1.0 : affixBonusFactor) * qualityMult)
    );

    const resolvedCategory =
      itemIdOrObj.category ||
      baseProto?.category ||
      (affixCount > 0 ? 'affix_equipment' : rawId.startsWith('fish_') ? 'fish' : rawId.startsWith('dish_') ? 'cooked_dish' : 'loot_trophy');

    return {
      ...(baseProto || {}),
      ...itemIdOrObj,
      id: rawId,
      name: itemIdOrObj.name || baseProto?.name || rawId,
      category: resolvedCategory,
      categoryLabelZh: CATEGORY_LABELS_ZH[resolvedCategory] || '行囊物资',
      rarity: rarityKey,
      icon: itemIdOrObj.icon || baseProto?.icon || TRADE_ICON_KEYS.PACK,
      baseValue: computedBaseValue,
      stackable: itemIdOrObj.stackable ?? baseProto?.stackable ?? !['mainHand', 'offHand', 'armor', 'relic', 'affix_equipment'].includes(resolvedCategory),
      tags: Array.isArray(itemIdOrObj.tags) ? itemIdOrObj.tags : baseProto?.tags || []
    };
  }

  const itemId = String(itemIdOrObj);
  if (TRADE_COMMODITIES_CATALOG[itemId]) {
    const c = TRADE_COMMODITIES_CATALOG[itemId];
    return {
      ...c,
      categoryLabelZh: CATEGORY_LABELS_ZH.trade_commodity
    };
  }
  if (TRADE_AUXILIARY_SUPPLIES_CATALOG[itemId]) {
    const a = TRADE_AUXILIARY_SUPPLIES_CATALOG[itemId];
    return {
      ...a,
      categoryLabelZh: CATEGORY_LABELS_ZH[a.category] || '补给物资'
    };
  }
  if (ITEM_CATALOG[itemId]) {
    const it = ITEM_CATALOG[itemId];
    return {
      ...it,
      categoryLabelZh: CATEGORY_LABELS_ZH[it.category] || '冒险装备'
    };
  }
  if (customItemRegistry) {
    const custom =
      customItemRegistry instanceof Map ? customItemRegistry.get(itemId) : customItemRegistry[itemId];
    if (custom) {
      return resolveTradeableItem(custom, null);
    }
  }
  if (AUTHORITATIVE_TRADE_REGISTRY.hasGood(itemId)) {
    return resolveTradeableItem(AUTHORITATIVE_TRADE_REGISTRY.getGood(itemId), null);
  }

  // Graceful heuristic fallback for cross-module IDs (`fish_*`, `dish_*`, `meal_*`, `ingr_*`, `loot_*`, `affix_*`)
  if (itemId.startsWith('fish_')) {
    return {
      id: itemId,
      name: itemId.includes('carp') || itemId.includes('golden') ? '【黄金烬冠帝王鲤】' : itemId.includes('taimen') ? '【星陨幻彩哲罗鲑】' : itemId.includes('eel') ? '【沉钟幽影鳗】' : '【河湾时令鲜鱼】',
      category: 'fish',
      categoryLabelZh: CATEGORY_LABELS_ZH.fish,
      rarity: itemId.includes('king') || itemId.includes('golden') ? 'rare' : 'common',
      icon: TRADE_ICON_KEYS.FROST,
      baseValue: itemId.includes('king') || itemId.includes('golden') ? 115 : 38,
      stackable: true,
      isCookingIngredient: true,
      tags: ['fish', 'seafood', 'culinary']
    };
  }
  if (itemId.startsWith('dish_') || itemId.startsWith('meal_')) {
    return {
      id: itemId,
      name: '《篝火现烹行军佳肴》',
      category: 'cooked_dish',
      categoryLabelZh: CATEGORY_LABELS_ZH.cooked_dish,
      rarity: 'uncommon',
      icon: TRADE_ICON_KEYS.FIREBALL,
      baseValue: 64,
      stackable: true,
      tags: ['cooked_dish', 'culinary', 'festival_feast']
    };
  }
  if (itemId.startsWith('affix_') || itemId.startsWith('loot_')) {
    return {
      id: itemId,
      name: '《百战缴获精铸兵装》',
      category: 'affix_equipment',
      categoryLabelZh: CATEGORY_LABELS_ZH.affix_equipment,
      rarity: 'uncommon',
      icon: TRADE_ICON_KEYS.SWORD,
      baseValue: 135,
      stackable: false,
      tags: ['equipment', 'loot']
    };
  }

  return null;
}

AUTHORITATIVE_TRADE_REGISTRY.registerCatalogSlice(
  TRADE_SOURCE_MODULES.REGIONAL_TRADE_AND_CARAVANS,
  {
    goods: TRADE_COMMODITIES_CATALOG,
    auxiliarySupplies: TRADE_AUXILIARY_SUPPLIES_CATALOG,
    markets: REGIONAL_TRADE_MARKETS,
    caravanRoutes: CARAVAN_ESCORT_CONTRACTS,
    supplyChainContracts: VALUE_ADDED_SUPPLY_CHAIN_CONTRACTS_10,
    seasonalProfiles: SEASONAL_CLIMATE_TRADE_PROFILES,
  }
);

// ============================================================================
// 6. MAIN ENGINE: RegionalTradeAndCaravanSystem
// ============================================================================

export class RegionalTradeAndCaravanSystem {
  /**
   * @param {Object} options
   * @param {string} [options.worldSeed='sword_coast_trade_v7']
   * @param {number} [options.dayCount=1]
   * @param {number} [options.initialGold=350]
   * @param {Object} [options.initialItems={}]
   * @param {number} [options.initialGuildPoints=0]
   * @param {Object} [options.economyManager=null] Optional EquipmentAndEconomyManager to sync gold & base items
   * @param {Object} [options.factionSimulator=null] Optional FactionWorldSimulator to sync 10-faction standings
   * @param {Array<string>} [options.completedQuestIds=[]]
   */
  constructor(options = {}) {
    this.worldSeed = String(options.worldSeed || 'sword_coast_trade_v7');
    this.dayCount = Math.max(1, Math.floor(Number(options.dayCount) || 1));
    this.dormantPressureEnabled = options.dormantPressure === true;
    this.roller = new DiceRoller(`${this.worldSeed}_day_${this.dayCount}`);

    this.economyManager = options.economyManager || null;
    this.factionSimulator = options.factionSimulator || null;

    this.deduplicationRegistry = AUTHORITATIVE_TRADE_REGISTRY;
    this._settlementBridge = new TradeLedgerSettlementBridge({
      economyLedger: options.economyLedger,
      inventoryService: options.inventoryService,
      transactionCoordinator: options.transactionCoordinator,
      featureContext: options.featureContext,
      actorId: options.actorId || 'party_player',
      sessionId: options.sessionId || 'default',
      initialGold: options.initialGold ?? options.gold ?? 350,
      initialItems: options.initialItems,
      maxSlots: options.maxSlots,
      maxWeightKg: options.maxWeightKg,
    });
    this.actorId = this._settlementBridge.actorId;
    this.economyLedger = this._settlementBridge.economyLedger;
    this.inventoryService = this._settlementBridge.inventoryService;
    this.transactionCoordinator = this._settlementBridge.transactionCoordinator;
    this.inventory = new Map();
    this.customItems = new Map();
    for (const rescuedGood of ALL_30_REGIONAL_AND_ISEKAI_BULK_GOODS_LIST) {
      this.customItems.set(rescuedGood.id, rescuedGood);
    }
    this._syncLegacyInventoryMirror();

    this.guildPoints = Math.max(0, Math.floor(Number(options.initialGuildPoints) || 0));
    this.completedQuestIds = new Set(Array.isArray(options.completedQuestIds) ? options.completedQuestIds : []);
    this.localFactionStandings = new Map();
    if (options.factionStandings && typeof options.factionStandings === 'object') {
      for (const [fId, val] of Object.entries(options.factionStandings)) {
        this.localFactionStandings.set(fId, Number(val) || 0);
      }
    }

    // Live per-market state (stocks, featured shelf, gold reserve, supply/demand pressure, daily haggle state)
    this.marketsState = new Map();
    for (const market of REGIONAL_MARKET_LIST) {
      this.marketsState.set(market.id, this._createInitialMarketState(market));
    }

    // Active market news events (3 concurrent active rumors refreshed daily / on world state shifts)
    this.activeMarketNews = [];
    this.refreshMarketNews({ dayCount: this.dayCount });

    // Caravan escort contracts state
    this.activeContracts = new Map();
    this.completedContracts = [];
    this.contractSeq = 1;

    // Auditable trade ledger history
    this.tradeLedger = [];

    // Optional active Pack Donkey / Caravan Mule / Draft Yak mountain freight context
    this.packBeastTradeContext = {
      packBeastId: options.packBeastId || null,
      carryWeightBonusKg: 0,
      baseProfitBonusRate: 0,
      mountainRouteExtraBonusRate: 0,
    };
    if (options.packBeastId || options.hasPackDonkey || options.hasBactrianCamel) {
      this.setPackBeastTradeContext({
        packBeastId:
          options.packBeastId ||
          (options.hasBactrianCamel ? 'bactrian_pack_camel' : options.hasPackDonkey ? 'pack_donkey' : null),
      });
    }

    // V17 Wave-12: Four-Season Climate State & 15-Power Diplomatic Treaty / Heirloom Treasure Ledger
    this.currentSeason = SEASONAL_CLIMATE_TRADE_PROFILES[String(options.season || 'autumn').toLowerCase()]
      ? String(options.season || 'autumn').toLowerCase()
      : 'autumn';
    this.localTreaties = new Map();
    this.purchasedHeirloomIds = new Set();
    for (const relic of Object.values(FACTION_HEIRLOOM_TREASURES)) {
      this.registerCustomItem({
        ...relic,
        baseValue: relic.basePriceGold,
        category: 'heirloom_treasure',
        weightKg: 1.5,
        icon: TRADE_ICON_KEYS.CROWN
      });
    }
    if (Array.isArray(options.activeTreaties)) {
      for (const entry of options.activeTreaties) {
        if (entry?.powerId && entry?.treatyType) {
          this.signDiplomaticTreatyForTrade(entry.powerId, entry.treatyType);
        }
      }
    }

    // V18: Guild F~SSS Rank Plate & Spatial Storage Pouch (+130kg / +220kg) Heavy-Freight State
    this.activeGuildRankCode = options.guildRank || options.guildRankCode || null;
    this.spatialStorageCarrierId = options.spatialStoragePouchId || options.dimensionalBagId || null;

    // Seed stock of V18 Isekai raw commodities across their origin markets
    for (const comm of TRADE_COMMODITY_LIST) {
      if (!Array.isArray(comm.originMarkets)) continue;
      for (const mId of comm.originMarkets) {
        const st = this.marketsState.get(mId);
        if (st && st.stock instanceof Map && !st.stock.has(comm.id)) {
          st.stock.set(comm.id, {
            itemId: comm.id,
            quantity: 10,
            maxQuantity: 16,
            isOriginSpecialty: true,
            isFeatured: false
          });
        }
      }
    }
  }

  // --------------------------------------------------------------------------
  // V17 Wave-12: Season Climate Control, 15-Power Treaties & 10 Heirloom Relics
  // --------------------------------------------------------------------------

  setSeason(seasonId = 'autumn') {
    const key = String(seasonId || 'autumn').toLowerCase();
    const profile = SEASONAL_CLIMATE_TRADE_PROFILES[key] || SEASONAL_CLIMATE_TRADE_PROFILES.autumn;
    this.currentSeason = profile.id;
    return profile;
  }

  getSeason() {
    return this.currentSeason || 'autumn';
  }

  getSeasonProfile() {
    return SEASONAL_CLIMATE_TRADE_PROFILES[this.currentSeason] || SEASONAL_CLIMATE_TRADE_PROFILES.autumn;
  }

  setDormantPressureEnabled(enabled) {
    this.dormantPressureEnabled = enabled === true;
    return this.dormantPressureEnabled;
  }

  attachFactionSimulator(simulator) {
    this.factionSimulator = simulator || null;
    return this.factionSimulator;
  }

  resolveMarketPowerId(marketOrFactionId) {
    if (!marketOrFactionId) return 'neutral_free_caravan_harbor_league';
    if (MARKET_TO_FIFTEEN_POWER_MAP[marketOrFactionId]) {
      return MARKET_TO_FIFTEEN_POWER_MAP[marketOrFactionId];
    }
    const mkt = REGIONAL_TRADE_MARKETS[marketOrFactionId];
    if (mkt?.factionId) {
      return resolveMacroPowerId(mkt.factionId) || 'neutral_free_caravan_harbor_league';
    }
    return resolveMacroPowerId(marketOrFactionId) || 'neutral_free_caravan_harbor_league';
  }

  hasDiplomaticTreaty(powerOrFactionId, treatyType) {
    const resolved = this.resolveMarketPowerId(powerOrFactionId);
    if (this.factionSimulator && typeof this.factionSimulator.hasTreaty === 'function') {
      if (this.factionSimulator.hasTreaty(resolved, treatyType)) return true;
    }
    return Boolean(this.localTreaties.get(resolved)?.has(treatyType));
  }

  signDiplomaticTreatyForTrade(powerOrFactionId, treatyType = DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT) {
    const resolved = this.resolveMarketPowerId(powerOrFactionId);
    if (!this.localTreaties.has(resolved)) {
      this.localTreaties.set(resolved, new Set());
    }
    this.localTreaties.get(resolved).add(treatyType);

    let simOutcome = null;
    if (this.factionSimulator && typeof this.factionSimulator.signDiplomaticTreaty === 'function') {
      simOutcome = this.factionSimulator.signDiplomaticTreaty(resolved, treatyType, {
        force: true,
        reason: 'trade_guild_treaty_ratification'
      });
    }
    return {
      ok: true,
      powerId: resolved,
      powerName: FIFTEEN_POWER_DIPLOMACY_MAP.get(resolved)?.name || resolved,
      treatyType,
      treatyMeta: DIPLOMATIC_TREATY_CATALOG[treatyType] || null,
      simulatorOutcome: simOutcome
    };
  }

  adjustFifteenPowerStanding(powerOrFactionId, delta, reason = '商路贸易互惠') {
    const resolved = this.resolveMarketPowerId(powerOrFactionId);
    if (this.factionSimulator && typeof this.factionSimulator.adjustMacroStanding === 'function') {
      return this.factionSimulator.adjustMacroStanding(resolved, delta, reason);
    }
    const prev = this.localFactionStandings.get(resolved) ?? (FIFTEEN_POWER_DIPLOMACY_MAP.get(resolved)?.initialStanding || 0);
    const next = clamp(prev + Math.round(Number(delta) || 0), -100, 100);
    this.localFactionStandings.set(resolved, next);
    return {
      ok: true,
      powerId: resolved,
      powerName: FIFTEEN_POWER_DIPLOMACY_MAP.get(resolved)?.name || resolved,
      previousStanding: prev,
      newStanding: next,
      delta: next - prev,
      reason
    };
  }

  /**
   * Evaluates cross-polity caravan & market transit tariff rate.
   * Signing `trade_reciprocity_pact` (通商互惠盟契) cuts transit tariff by -35% (and unlocks 10 Heirloom Treasures)!
   */
  setGuildRankPlate(rankCode = 'F') {
    const priv = resolveGuildFToSSSPrivilege(rankCode);
    this.activeGuildRankCode = priv.rankCode;
    return priv;
  }

  getGuildFToSSSRankPrivilege(rankOverride = null) {
    if (rankOverride !== null && rankOverride !== undefined) {
      return resolveGuildFToSSSPrivilege(rankOverride);
    }
    if (this.activeGuildRankCode) {
      return resolveGuildFToSSSPrivilege(this.activeGuildRankCode);
    }
    return resolveGuildFToSSSPrivilege(this.guildPoints);
  }

  setSpatialStorageCarrier(pouchId = 'spatial_storage_pouch_tier2') {
    if (!pouchId) {
      this.spatialStorageCarrierId = null;
      return null;
    }
    const key = String(pouchId).trim();
    const direct =
      SPATIAL_STORAGE_FREIGHT_CARRIERS_V18[key] ||
      Object.values(SPATIAL_STORAGE_FREIGHT_CARRIERS_V18).find((c) => Array.isArray(c.aliases) && c.aliases.includes(key)) ||
      null;
    if (direct) {
      this.spatialStorageCarrierId = direct.id;
      this.addItemToParty({ id: direct.id, name: direct.nameZh, category: 'spatial_storage', baseValue: 640 }, 1);
      return direct;
    }
    return null;
  }

  /**
   * V18: Resolves qualified heavy-freight capacity across BOTH:
   *   1) Bactrian Pack Camel (`bactrian_pack_camel`, +135kg capacity, >= 105kg threshold, +22% overland freight bonus)
   *   2) Veinsilver / Folded Spatial Storage Bags (`spatial_storage_pouch_tier2` +130kg / `spatial_storage_pouch_tier3` +220kg)
   */
  resolveHeavySupplyChainCarrier(requiredCapacityKg = 105, options = {}) {
    const partyState = options.partyState || null;

    // 1. Check Bactrian Pack Camel
    const explicitCamel = options.hasBactrianCamel;
    const hasCamel =
      explicitCamel !== undefined
        ? Boolean(explicitCamel)
        : this.packBeastTradeContext?.packBeastId === 'bactrian_pack_camel' ||
          partyState?.activePackBeastId === 'bactrian_pack_camel' ||
          partyState?.packBeastId === 'bactrian_pack_camel';
    const camelCapacityKg = hasCamel
      ? Math.max(135, Number(this.packBeastTradeContext?.carryWeightBonusKg) || 135)
      : 0;

    // 2. Check Veinsilver (+130kg) / Folded Spatial (+220kg) Storage Pouch
    const rawPouchId =
      options.spatialStoragePouchId ||
      options.dimensionalBagId ||
      partyState?.spatialStoragePouchId ||
      partyState?.equipped?.relic ||
      this.spatialStorageCarrierId ||
      (this.getPartyItemQuantity('spatial_storage_pouch_tier3') > 0
        ? 'spatial_storage_pouch_tier3'
        : this.getPartyItemQuantity('spatial_storage_pouch_tier2') > 0
          ? 'spatial_storage_pouch_tier2'
          : this.getPartyItemQuantity('spatial_storage_pouch_tier1') > 0
            ? 'spatial_storage_pouch_tier1'
            : null);

    let spatialSpec = null;
    if (rawPouchId) {
      spatialSpec =
        SPATIAL_STORAGE_FREIGHT_CARRIERS_V18[rawPouchId] ||
        Object.values(SPATIAL_STORAGE_FREIGHT_CARRIERS_V18).find(
          (s) => Array.isArray(s.aliases) && s.aliases.includes(String(rawPouchId))
        ) ||
        null;
    }
    if (!spatialSpec && options.hasDimensionalPouch) {
      const hintKg = Number(options.dimensionalBagCapacityKg || 0);
      spatialSpec =
        hintKg >= 220
          ? SPATIAL_STORAGE_FREIGHT_CARRIERS_V18.spatial_storage_pouch_tier3
          : SPATIAL_STORAGE_FREIGHT_CARRIERS_V18.spatial_storage_pouch_tier2;
    }

    const spatialCapacityKg = spatialSpec ? spatialSpec.carryWeightBonusKg : 0;
    const externalBonusKg = Math.max(
      Number(options.carryWeightBonusKg || 0),
      Number(partyState?.carryWeightBonusKg || 0),
      Number(this.utilityPartyState?.carryWeightBonusKg || 0),
      Number(this.packBeastTradeContext?.carryWeightBonusKg || 0)
    );

    const totalQualifiedCapacityKg = Math.max(camelCapacityKg + spatialCapacityKg, externalBonusKg);
    const qualified = totalQualifiedCapacityKg >= requiredCapacityKg;

    let carrierMode = 'unqualified';
    let freightMultiplier = 1.0;
    let carrierLabelZh = '未配备重运驼兽或高阶次元行囊';

    if (hasCamel && spatialSpec?.qualifiesHeavySupplyChain) {
      carrierMode = 'dual_camel_and_spatial_bag';
      freightMultiplier = spatialSpec.id === 'spatial_storage_pouch_tier3' ? 1.30 : 1.26;
      carrierLabelZh = `荒原双峰行商驮驼 + ${spatialSpec.nameZh}双轨联运`;
    } else if (spatialSpec && spatialCapacityKg >= requiredCapacityKg && !hasCamel) {
      carrierMode = 'spatial_dimensional_bag';
      freightMultiplier = spatialSpec.freightMultiplier;
      carrierLabelZh = spatialSpec.nameZh;
    } else if (hasCamel && camelCapacityKg >= requiredCapacityKg) {
      carrierMode = 'bactrian_pack_camel';
      freightMultiplier = 1.22;
      carrierLabelZh = '荒原双峰行商驮驼（+135kg）';
    } else if (qualified) {
      carrierMode = 'heavy_cargo_rig';
      freightMultiplier = 1.18;
      carrierLabelZh = `重装扩容行囊（+${totalQualifiedCapacityKg}kg）`;
    }

    return {
      qualified,
      requiredCapacityKg,
      totalQualifiedCapacityKg,
      carrierMode,
      carrierLabelZh,
      hasBactrianCamel: hasCamel,
      spatialStorageId: spatialSpec?.id || null,
      spatialStorageCapacityKg: spatialCapacityKg,
      spoilageImmune: Boolean(spatialSpec?.spoilageImmune),
      freightMultiplier
    };
  }

  evaluateCrossPolityTariff(marketOrPowerId, options = {}) {
    const powerId = this.resolveMarketPowerId(marketOrPowerId);
    const power = FIFTEEN_POWER_DIPLOMACY_MAP.get(powerId);
    const baseTariffRate = Number(power?.baseCamelTariffRate ?? 0.16);
    const hasTradePact =
      options.hasTradeReciprocityPact !== undefined
        ? Boolean(options.hasTradeReciprocityPact)
        : this.hasDiplomaticTreaty(powerId, DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT);
    const hasDefensePact = this.hasDiplomaticTreaty(powerId, DIPLOMATIC_TREATY_TYPES.BORDER_JOINT_DEFENSE_PACT);
    const hasResearchPact = this.hasDiplomaticTreaty(powerId, DIPLOMATIC_TREATY_TYPES.ARCANE_LEYLINE_RESEARCH_ACCORD);

    const guildPriv = this.getGuildFToSSSRankPrivilege(options.guildRank ?? options.guildRankPlate ?? null);

    let treatyDiscountRatio = 0;
    if (hasTradePact) treatyDiscountRatio += DIPLOMATIC_TREATY_CATALOG[DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT].camelTariffDiscountRatio; // 0.35 (-35%)
    if (hasDefensePact) treatyDiscountRatio += DIPLOMATIC_TREATY_CATALOG[DIPLOMATIC_TREATY_TYPES.BORDER_JOINT_DEFENSE_PACT].camelTariffDiscountRatio; // 0.12
    if (hasResearchPact) treatyDiscountRatio += DIPLOMATIC_TREATY_CATALOG[DIPLOMATIC_TREATY_TYPES.ARCANE_LEYLINE_RESEARCH_ACCORD].camelTariffDiscountRatio; // 0.08

    let alliedGiftDiscountRatio = 0;
    if (this.factionSimulator && this.factionSimulator.unlockedAlliedGiftIds instanceof Set) {
      for (const gId of this.factionSimulator.unlockedAlliedGiftIds) {
        const gift = ALLIED_DIPLOMATIC_RETURN_GIFTS_V18[gId];
        if (
          gift &&
          gift.tariffDiscountRatio &&
          (gift.globalCivilTariffDiscount || (Array.isArray(gift.affectedPowers) && gift.affectedPowers.includes(powerId)))
        ) {
          alliedGiftDiscountRatio += gift.tariffDiscountRatio;
        }
      }
    }

    const totalDiscountRatio = Math.min(
      0.92,
      treatyDiscountRatio + guildPriv.tariffExemptionRatio + Math.min(0.25, alliedGiftDiscountRatio)
    );

    const effectiveTariffRate = Number(Math.max(0.008, baseTariffRate * (1 - totalDiscountRatio)).toFixed(4));
    const tariffReductionPct = Number(((1 - effectiveTariffRate / baseTariffRate) * 100).toFixed(1));
    const merchantTreatyBonusRate =
      (hasTradePact ? 0.06 : 0) + (hasDefensePact ? 0.03 : 0) + (hasResearchPact ? 0.04 : 0);

    return {
      powerId,
      powerName: power?.name || powerId,
      baseTariffRate,
      effectiveTariffRate,
      tariffReductionPct,
      treatyDiscountRatio: Number(treatyDiscountRatio.toFixed(3)),
      guildRankCode: guildPriv.rankCode,
      guildRankPlateNameZh: guildPriv.plateNameZh,
      guildTariffExemptionRatio: guildPriv.tariffExemptionRatio,
      guildSupplyChainPremiumRate: guildPriv.supplyChainPremiumRate,
      alliedGiftDiscountRatio: Number(alliedGiftDiscountRatio.toFixed(3)),
      tradeReciprocityTreatyActive: hasTradePact,
      borderDefenseTreatyActive: hasDefensePact,
      merchantTreatyBonusRate: Number(merchantTreatyBonusRate.toFixed(3))
    };
  }

  /**
   * Evaluates frontier highway raid / ambush risk for a contract or power.
   * Signing `border_joint_defense_pact` (边防联防军约) reduces frontier raid risk by -50%!
   */
  evaluateRouteRaidRisk(contractOrPowerId) {
    const contract = typeof contractOrPowerId === 'string' ? CARAVAN_ESCORT_CONTRACTS[contractOrPowerId] : contractOrPowerId;
    const primaryPower = this.resolveMarketPowerId(contract?.employerFactionId || contract?.originMarketId || contractOrPowerId);
    const secondaryPower = contract?.destinationMarketId
      ? this.resolveMarketPowerId(contract.destinationMarketId)
      : contract?.secondaryFactionId
        ? this.resolveMarketPowerId(contract.secondaryFactionId)
        : null;

    const defenseActive =
      this.hasDiplomaticTreaty(primaryPower, DIPLOMATIC_TREATY_TYPES.BORDER_JOINT_DEFENSE_PACT) ||
      (secondaryPower ? this.hasDiplomaticTreaty(secondaryPower, DIPLOMATIC_TREATY_TYPES.BORDER_JOINT_DEFENSE_PACT) : false);

    return {
      primaryPowerId: primaryPower,
      secondaryPowerId: secondaryPower,
      borderDefenseTreatyActive: defenseActive,
      raidRiskMultiplier: defenseActive ? 0.50 : 1.00,
      raidRiskReductionPct: defenseActive ? 50 : 0,
      ambushDcReduction: defenseActive ? 4 : 0
    };
  }

  /**
   * Lists all 10 Kingdom & Neutral Enclave Heirloom Treasures and their treaty unlock status.
   */
  getAvailableHeirloomTreasures() {
    return Object.values(FACTION_HEIRLOOM_TREASURES).map((relic) => {
      const hasPact = this.hasDiplomaticTreaty(relic.factionId, DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT);
      const standing =
        this.factionSimulator && typeof this.factionSimulator.getMacroStanding === 'function'
          ? this.factionSimulator.getMacroStanding(relic.factionId)
          : this.getFactionStanding(relic.factionId);
      const unlocked = hasPact || standing >= 65;
      const effectivePriceGold = hasPact ? relic.treatyPriceGold : relic.basePriceGold;
      return {
        ...relic,
        factionName: FIFTEEN_POWER_DIPLOMACY_MAP.get(relic.factionId)?.name || relic.factionId,
        tradeReciprocityTreatyActive: hasPact,
        standing,
        unlocked,
        alreadyPurchased: this.purchasedHeirloomIds.has(relic.id),
        effectivePriceGold
      };
    });
  }

  /**
   * Purchases one of the 10 State/Enclave Heirloom Treasures unlocked by `trade_reciprocity_pact`.
   */
  purchaseFactionHeirloomTreasure(relicIdOrPowerId, { partyState = null } = {}) {
    const entries = this.getAvailableHeirloomTreasures();
    const target =
      entries.find((r) => r.id === relicIdOrPowerId) ||
      entries.find((r) => r.factionId === this.resolveMarketPowerId(relicIdOrPowerId));
    if (!target) {
      return { ok: false, reason: 'HEIRLOOM_NOT_FOUND', messageZh: '未找到对应的镇邦传世秘宝。' };
    }
    if (!target.unlocked) {
      return {
        ok: false,
        reason: 'TREATY_REQUIRED',
        factionId: target.factionId,
        messageZh: `认购【${target.name}】须先与【${target.factionName}】缔结【通商互惠盟契】（或盟邦友好度达 65）。`
      };
    }
    if (target.alreadyPurchased) {
      return { ok: false, reason: 'ALREADY_PURCHASED', messageZh: `镇邦传世秘宝【${target.name}】已由队伍迎请入库。` };
    }

    const actorId = partyState
      ? this._settlementBridge.ensureActorSeededFromLegacyState(partyState, this.actorId)
      : this.actorId;
    const availGold = this._settlementBridge.getBalanceGp(actorId);
    if (availGold < target.effectivePriceGold) {
      return {
        ok: false,
        reason: 'INSUFFICIENT_GOLD',
        code: 'INSUFFICIENT_FUNDS',
        requiredGold: target.effectivePriceGold,
        availableGold: availGold,
        messageZh: `金镑不足：迎请【${target.name}】需 ${target.effectivePriceGold} 金镑（当前持有 ${availGold} 金镑）。`
      };
    }

    const tx = this._settlementBridge.settleCommodityBuy({
      actorId,
      counterpartyId: target.factionId,
      itemId: target.id,
      quantity: 1,
      totalCostGp: target.effectivePriceGold,
      reason: `Purchased heirloom treasure ${target.id} from ${target.factionId}`,
      onCommitMarketMutation: () => {
        this.purchasedHeirloomIds.add(target.id);
      },
    });
    if (!tx.ok) {
      return { ok: false, reason: tx.code || 'INSUFFICIENT_GOLD', code: tx.code, messageZh: tx.reason };
    }
    this._syncLegacyInventoryMirror(actorId);

    const record = {
      dayCount: this.dayCount,
      type: 'buy_heirloom_treasure',
      transactionId: tx.transactionId,
      commandId: tx.commandId,
      factionId: target.factionId,
      factionName: target.factionName,
      itemId: target.id,
      itemName: target.name,
      quantity: 1,
      unitPrice: target.effectivePriceGold,
      totalGold: target.effectivePriceGold
    };
    this.tradeLedger.push(record);

    return {
      ok: true,
      relic: target,
      transactionId: tx.transactionId,
      commandId: tx.commandId,
      ledgerEntry: tx.ledgerEntry,
      goldSpent: target.effectivePriceGold,
      remainingPartyGold: tx.balanceAfterGp,
      messageZh: `凭【通商互惠盟契】自【${target.factionName}】司库以盟友礼遇价 ${target.effectivePriceGold} 金镑认购镇邦秘宝【${target.name}】！`
    };
  }

  setPackBeastTradeContext(ctx = {}) {
    if (!ctx || ctx.enabled === false || (!ctx.packBeastId && !ctx.hasPackDonkey && !ctx.hasCaravanMule && !ctx.hasBactrianCamel)) {
      this.packBeastTradeContext = {
        packBeastId: null,
        carryWeightBonusKg: 0,
        baseProfitBonusRate: 0,
        mountainRouteExtraBonusRate: 0,
      };
      return this.packBeastTradeContext;
    }
    const rawId = ctx.packBeastId || (ctx.hasBactrianCamel ? 'bactrian_pack_camel' : ctx.hasPackDonkey ? 'pack_donkey' : 'caravan_mule');
    const spec = PACK_BEAST_MOUNTAIN_TRADE_BONUSES[rawId] || PACK_BEAST_MOUNTAIN_TRADE_BONUSES.pack_donkey;
    this.packBeastTradeContext = {
      packBeastId: spec.beastId,
      nameZh: spec.nameZh,
      carryWeightBonusKg: Number(ctx.carryWeightBonusKg ?? spec.carryWeightBonusKg),
      baseProfitBonusRate: Number(ctx.baseProfitBonusRate ?? spec.baseSpecialtyProfitBonusRate),
      mountainRouteExtraBonusRate: Number(ctx.mountainRouteExtraBonusRate ?? spec.mountainRouteExtraBonusRate),
    };
    return { ...this.packBeastTradeContext };
  }

  getPackBeastTradeContext() {
    return { ...this.packBeastTradeContext };
  }

  // --------------------------------------------------------------------------
  // Wallet, Inventory & Custom Procedural Item Binding
  // --------------------------------------------------------------------------

  attachDomainServices({ economyLedger, inventoryService, transactionCoordinator, actorId, sessionId } = {}) {
    this._settlementBridge = new TradeLedgerSettlementBridge({
      economyLedger: economyLedger || this.economyLedger,
      inventoryService: inventoryService || this.inventoryService,
      transactionCoordinator: transactionCoordinator || null,
      actorId: actorId || this.actorId,
      sessionId: sessionId || this._settlementBridge.sessionId,
      initialGold: this.gold,
    });
    this.actorId = this._settlementBridge.actorId;
    this.economyLedger = this._settlementBridge.economyLedger;
    this.inventoryService = this._settlementBridge.inventoryService;
    this.transactionCoordinator = this._settlementBridge.transactionCoordinator;
    this._syncLegacyInventoryMirror();
    return this;
  }

  _syncLegacyInventoryMirror(actorId = this.actorId) {
    if (!this.inventory || !this._settlementBridge) return;
    if (actorId === this.actorId) {
      this.inventory.clear();
      const entries = this._settlementBridge.getInventoryEntries(this.actorId);
      for (const e of entries) {
        this.inventory.set(e.id, (this.inventory.get(e.id) || 0) + e.quantity);
      }
    }
  }

  get gold() {
    return this._settlementBridge.getBalanceGp(this.actorId);
  }

  set gold(val) {
    this._settlementBridge.setBootstrapBalanceGp(val, this.actorId);
  }

  getGuildRank() {
    return resolveGuildRankByPoints(this.guildPoints);
  }

  awardGuildPoints(points, reason = '履行商会贸易委托') {
    const delta = Math.max(0, Math.floor(Number(points) || 0));
    const prevRank = this.getGuildRank();
    this.guildPoints += delta;
    const nextRank = this.getGuildRank();
    return {
      pointsAdded: delta,
      totalGuildPoints: this.guildPoints,
      previousRank: prevRank,
      currentRank: nextRank,
      promoted: nextRank.tier > prevRank.tier,
      reason
    };
  }

  /**
   * Registers a procedural item (e.g. procedural affix weapon, caught fish with weight, cooked meal)
   * so it can be stored in inventory by ID and bought/sold with full metadata preservation.
   */
  registerCustomItem(itemObj) {
    if (!itemObj || typeof itemObj !== 'object') return null;
    const normalized = resolveTradeableItem(itemObj, this.customItems);
    if (!normalized) return null;
    this.customItems.set(normalized.id, normalized);
    return normalized;
  }

  addItemToParty(itemIdOrObj, quantity = 1, options = {}) {
    const qty = Math.max(1, Math.floor(Number(quantity) || 1));
    let itemId = itemIdOrObj;
    if (typeof itemIdOrObj === 'object') {
      const reg = this.registerCustomItem(itemIdOrObj);
      if (!reg) return false;
      itemId = reg.id;
    }
    const resolved = resolveTradeableItem(itemId, this.customItems);
    if (!resolved) return false;

    const actorId = options?.actorId || this.actorId;
    const res = this._settlementBridge.addItemsDirect(itemId, qty, actorId, options?.commandId);
    if (!res.ok) return false;
    if (this.economyManager && ITEM_CATALOG[itemId] && typeof this.economyManager.addItem === 'function') {
      this.economyManager.addItem(itemId, qty);
    }
    this._syncLegacyInventoryMirror(actorId);
    return true;
  }

  removeItemFromParty(itemId, quantity = 1, options = {}) {
    const qty = Math.max(1, Math.floor(Number(quantity) || 1));
    const actorId = options?.actorId || this.actorId;
    const res = this._settlementBridge.removeItemsDirect(itemId, qty, actorId, options?.commandId);
    if (!res.ok) return false;
    if (this.economyManager && ITEM_CATALOG[itemId] && typeof this.economyManager.removeItem === 'function') {
      this.economyManager.removeItem(itemId, qty);
    }
    this._syncLegacyInventoryMirror(actorId);
    return true;
  }

  getPartyItemQuantity(itemId, actorId = this.actorId) {
    return this._settlementBridge.getItemQuantity(itemId, actorId);
  }

  getPartySellableInventory() {
    const combined = new Map();
    for (const [id, qty] of this.inventory.entries()) {
      if (qty > 0) combined.set(id, qty);
    }
    if (this.economyManager && this.economyManager.items instanceof Map) {
      for (const [id, qty] of this.economyManager.items.entries()) {
        if (qty > 0) combined.set(id, (combined.get(id) || 0) + qty);
      }
    }
    const list = [];
    for (const [id, qty] of combined.entries()) {
      const item = resolveTradeableItem(id, this.customItems);
      if (item) {
        list.push({ ...item, quantity: qty });
      }
    }
    return list;
  }

  getFactionStanding(factionId, overrideReputations = null) {
    if (overrideReputations && typeof overrideReputations[factionId] === 'number') {
      return clamp(Number(overrideReputations[factionId]), -100, 100);
    }
    if (this.factionSimulator && typeof this.factionSimulator.getStanding === 'function') {
      return clamp(Number(this.factionSimulator.getStanding(factionId)), -100, 100);
    }
    if (this.localFactionStandings.has(factionId)) {
      return clamp(Number(this.localFactionStandings.get(factionId)), -100, 100);
    }
    const fac = SWORD_COAST_FACTION_MAP.get(factionId);
    return fac ? Number(fac.initialStanding || 0) : 0;
  }

  // --------------------------------------------------------------------------
  // Market Initialization, Long Rest Restocking & Roving Caravan Movement
  // --------------------------------------------------------------------------

  _createInitialMarketState(marketBlueprint, dayForSeed = this.dayCount) {
    const stockMap = new Map();

    // 1. Origin abundant specialties
    for (const [commId, spec] of Object.entries(marketBlueprint.abundantSpecialties || {})) {
      stockMap.set(commId, {
        itemId: commId,
        quantity: spec.baseStock,
        maxQuantity: spec.baseStock,
        isOriginSpecialty: true,
        isFeatured: false
      });
    }

    // 2. Regular gear, consumables, baits & culinary staples
    for (const entry of marketBlueprint.regularStock || []) {
      const prev = stockMap.get(entry.itemId);
      stockMap.set(entry.itemId, {
        itemId: entry.itemId,
        quantity: (prev?.quantity || 0) + entry.quantity,
        maxQuantity: (prev?.maxQuantity || 0) + entry.quantity,
        isOriginSpecialty: Boolean(prev?.isOriginSpecialty),
        isFeatured: false
      });
    }

    // 3. Pick 2 rotating daily Rare Featured Shelf items deterministically from featuredPool
    const featuredIds = this._pickFeaturedShelfItems(marketBlueprint, dayForSeed);
    for (const featId of featuredIds) {
      const existing = stockMap.get(featId);
      if (existing) {
        existing.quantity = Math.max(existing.quantity, 1);
        existing.isFeatured = true;
      } else {
        stockMap.set(featId, {
          itemId: featId,
          quantity: 1,
          maxQuantity: 1,
          isOriginSpecialty: false,
          isFeatured: true
        });
      }
    }

    const stopList = marketBlueprint.rovingStops || [marketBlueprint.settlementId];
    const currentStopId = marketBlueprint.isRovingCaravan
      ? stopList[(dayForSeed - 1) % stopList.length]
      : marketBlueprint.settlementId;
    const resolvedPos = marketBlueprint.isRovingCaravan
      ? resolveSettlementWorldPos(currentStopId)
      : marketBlueprint.worldPos;

    return {
      marketId: marketBlueprint.id,
      goldReserve: marketBlueprint.baseGoldReserve,
      stock: stockMap,
      featuredItemIds: featuredIds,
      // itemId -> { netBought: number, netSold: number } driving dynamic local scarcity/saturation
      pressure: new Map(),
      // Per-day haggle state reset on Long Rest
      haggleState: {
        attemptedToday: false,
        outcome: 'none', // 'none' | 'crit_success' | 'success' | 'mild_fail' | 'crit_fail'
        buyMod: 0,       // negative means discount (e.g. -0.10), positive means penalty (+0.10)
        sellMod: 0,      // positive means bonus (+0.10), negative means penalty (-0.10)
        skillUsed: null,
        rollSummary: null
      },
      currentSettlementId: currentStopId,
      worldPos: {
        x: Number(resolvedPos?.x ?? marketBlueprint.worldPos.x),
        y: Number(resolvedPos?.y ?? marketBlueprint.worldPos.y),
        z: Number(resolvedPos?.z ?? marketBlueprint.worldPos.z)
      }
    };
  }

  _pickFeaturedShelfItems(marketBlueprint, dayForSeed) {
    const pool = Array.isArray(marketBlueprint.featuredPool) ? marketBlueprint.featuredPool : [];
    if (pool.length === 0) return [];
    const rng = new DiceRoller(`${this.worldSeed}_${marketBlueprint.id}_featured_${dayForSeed}`);
    const copy = [...pool];
    const picked = [];
    const pickCount = Math.min(2, copy.length);
    for (let i = 0; i < pickCount; i += 1) {
      const idx = Math.floor(rng.nextFloat() * copy.length);
      picked.push(copy.splice(idx, 1)[0]);
    }
    return picked;
  }

  /**
   * Triggered on Party Long Rest or New Day:
   * - Advances `dayCount`
   * - Replenishes all 12 regional shops' staple stocks & gold reserves
   * - Rotates the Rare Featured Shelf (`featuredItemIds`)
   * - Decays local supply/demand pressure by 50% toward equilibrium
   * - Resets daily D20 haggling attempts & temporary haggle penalties
   * - Refreshes the active 《四国商情风闻》 Dynamic Market News events!
   */
  onLongRest({
    advanceDays = 1,
    completedQuestIds = null,
    dormantPressure = undefined,
    fromDay = undefined,
    toDay = undefined,
  } = {}) {
    const useDormantPressure =
      typeof dormantPressure === 'boolean' ? dormantPressure : this.dormantPressureEnabled === true;
    const prevDay = this.dayCount;
    const zeroAdvance = typeof advanceDays === 'number' && advanceDays === 0;
    const stepDays = zeroAdvance ? 0 : Math.max(1, Math.floor(Number(advanceDays) || 1));
    const nextDay = prevDay + stepDays;
    let decayFromDay = prevDay;
    let decayToDay = nextDay;

    if (useDormantPressure) {
      const hasExplicitBounds = fromDay !== undefined || toDay !== undefined;
      decayFromDay = fromDay !== undefined ? fromDay : prevDay;
      decayToDay = toDay !== undefined ? toDay : nextDay;
      if (hasExplicitBounds || !Number.isSafeInteger(decayFromDay) || !Number.isSafeInteger(decayToDay)) {
        const probe = advancePressure({
          kind: 'market',
          fromDay: decayFromDay,
          toDay: decayToDay,
          value: { netBought: 0, netSold: 0 },
        });
        if (probe.ok === false) return probe;
      }
    }

    if (zeroAdvance && (!useDormantPressure || decayToDay === decayFromDay)) {
      return {
        ok: true,
        dayCount: this.dayCount,
        activeMarketNews: this.getActiveMarketNews(),
        restockedMarkets: [],
        summaryZh: `第 ${this.dayCount} 日尚未跨日：${LEX_LONGBAY_COAST}与${LEX_FOUR_REALMS}十二大贸易集市保持当日状态。`
      };
    }

    this.dayCount = nextDay;
    if (Array.isArray(completedQuestIds)) {
      for (const qId of completedQuestIds) this.completedQuestIds.add(qId);
    }

    const refreshedNews = this.refreshMarketNews({ dayCount: this.dayCount });
    const restockedMarkets = [];

    for (const market of REGIONAL_MARKET_LIST) {
      const state = this.marketsState.get(market.id);
      if (!state) continue;

      // Replenish merchant gold reserve up to at least baseGoldReserve
      state.goldReserve = Math.max(market.baseGoldReserve, Math.round(state.goldReserve * 0.6 + market.baseGoldReserve * 0.6));

      // Decay local player buy/sell pressure by 50% each day
      for (const [itemId, p] of state.pressure.entries()) {
        let nextBought;
        let nextSold;
        if (useDormantPressure) {
          const stepped = advancePressure({
            kind: 'market',
            fromDay: decayFromDay,
            toDay: decayToDay,
            value: {
              netBought: toNonNegativeSafeInt(p?.netBought),
              netSold: toNonNegativeSafeInt(p?.netSold),
            },
          });
          if (stepped.ok === false) continue;
          nextBought = stepped.value.netBought;
          nextSold = stepped.value.netSold;
        } else {
          nextBought = Math.floor((p.netBought || 0) * 0.5);
          nextSold = Math.floor((p.netSold || 0) * 0.5);
        }
        if (nextBought <= 0 && nextSold <= 0) {
          state.pressure.delete(itemId);
        } else {
          state.pressure.set(itemId, { netBought: nextBought, netSold: nextSold });
        }
      }

      // Reset daily haggle lock & temporary fumble markup
      state.haggleState = {
        attemptedToday: false,
        outcome: 'none',
        buyMod: 0,
        sellMod: 0,
        skillUsed: null,
        rollSummary: null
      };

      // Clear previous featured-only items that aren't baseline stock
      for (const [itemId, entry] of state.stock.entries()) {
        if (entry.isFeatured && !market.abundantSpecialties?.[itemId] && !market.regularStock.some((r) => r.itemId === itemId)) {
          state.stock.delete(itemId);
        } else {
          entry.isFeatured = false;
        }
      }

      // Replenish origin abundant specialties (+ bonus stock if active news boosts supply)
      for (const [commId, spec] of Object.entries(market.abundantSpecialties || {})) {
        const newsStockDelta = this._getNewsStockBonus(market.id, commId);
        const targetStock = Math.max(1, spec.baseStock + newsStockDelta);
        const existing = state.stock.get(commId);
        state.stock.set(commId, {
          itemId: commId,
          quantity: Math.max(existing?.quantity || 0, targetStock),
          maxQuantity: targetStock,
          isOriginSpecialty: true,
          isFeatured: false
        });
      }

      // Replenish regular equipment, consumables, baits & ingredients
      for (const reg of market.regularStock || []) {
        const existing = state.stock.get(reg.itemId);
        state.stock.set(reg.itemId, {
          itemId: reg.itemId,
          quantity: Math.max(existing?.quantity || 0, reg.quantity),
          maxQuantity: reg.quantity,
          isOriginSpecialty: Boolean(existing?.isOriginSpecialty),
          isFeatured: false
        });
      }

      // Rotate new Rare Featured Shelf
      const newFeatured = this._pickFeaturedShelfItems(market, this.dayCount);
      state.featuredItemIds = newFeatured;
      for (const featId of newFeatured) {
        const existing = state.stock.get(featId);
        if (existing) {
          existing.quantity = Math.max(existing.quantity, 1);
          existing.isFeatured = true;
        } else {
          state.stock.set(featId, {
            itemId: featId,
            quantity: 1,
            maxQuantity: 1,
            isOriginSpecialty: false,
            isFeatured: true
          });
        }
      }

      // Advance roving caravan stop if applicable
      if (market.isRovingCaravan && Array.isArray(market.rovingStops)) {
        const stopId = market.rovingStops[(this.dayCount - 1) % market.rovingStops.length];
        const pos = resolveSettlementWorldPos(stopId);
        state.currentSettlementId = stopId;
        state.worldPos = { x: pos.x, y: pos.y, z: pos.z };
      }

      restockedMarkets.push({
        marketId: market.id,
        marketName: market.name,
        goldReserve: state.goldReserve,
        featuredItemIds: [...newFeatured],
        currentSettlementId: state.currentSettlementId
      });
    }

    return {
      ok: true,
      dayCount: this.dayCount,
      activeMarketNews: refreshedNews,
      restockedMarkets,
      summaryZh: `第 ${this.dayCount} 日晨曦破晓：${LEX_LONGBAY_COAST}与${LEX_FOUR_REALMS}十二大贸易集市已完成补货轮换，最新《四国商情风闻》已传遍驿路。`
    };
  }

  // --------------------------------------------------------------------------
  // Dynamic Market News Engine (16 Living Longbay Coast & Four Realms Economic Rumors)
  // --------------------------------------------------------------------------

  refreshMarketNews({ dayCount = this.dayCount, activeCount = 3, forcedEventIds = null } = {}) {
    this.dayCount = Math.max(1, Math.floor(Number(dayCount) || 1));

    if (Array.isArray(forcedEventIds) && forcedEventIds.length > 0) {
      this.activeMarketNews = MARKET_NEWS_EVENTS.filter((ev) => forcedEventIds.includes(ev.id));
      return this.getActiveMarketNews();
    }

    const newsRng = new DiceRoller(`${this.worldSeed}_market_news_day_${this.dayCount}`);
    const weightedPool = [];

    for (const ev of MARKET_NEWS_EVENTS) {
      let effectiveWeight = Number(ev.weight || 1.0);

      // Boost weight if quest triggers match completed world quests
      if (Array.isArray(ev.questTriggers) && ev.questTriggers.some((q) => this.completedQuestIds.has(q))) {
        effectiveWeight *= 2.4;
      }

      // Check 10-faction diplomatic posture modifiers
      if (ev.diplomaticCondition) {
        const standing = this.getFactionStanding(ev.diplomaticCondition.factionId);
        if (typeof ev.diplomaticCondition.minStanding === 'number' && standing < ev.diplomaticCondition.minStanding) {
          effectiveWeight *= 0.45;
        }
        if (typeof ev.diplomaticCondition.maxStanding === 'number' && standing > ev.diplomaticCondition.maxStanding) {
          effectiveWeight *= 0.5;
        }
      }

      // Winter Solstice mid-December seasonal boost
      if (ev.id === 'news_winter_solstice_feast' || ev.id === 'news_frostspine_blizzard') {
        effectiveWeight *= 1.25;
      }

      weightedPool.push({ event: ev, weight: Math.max(0.1, effectiveWeight) });
    }

    const picked = [];
    const targetCount = clamp(Math.floor(Number(activeCount) || 3), 1, 6);

    while (picked.length < targetCount && weightedPool.length > 0) {
      const totalWeight = weightedPool.reduce((acc, item) => acc + item.weight, 0);
      let cursor = newsRng.nextFloat() * totalWeight;
      let chosenIdx = 0;
      for (let i = 0; i < weightedPool.length; i += 1) {
        cursor -= weightedPool[i].weight;
        if (cursor <= 0) {
          chosenIdx = i;
          break;
        }
      }
      picked.push(weightedPool[chosenIdx].event);
      weightedPool.splice(chosenIdx, 1);
    }

    this.activeMarketNews = picked;

    // Apply immediate bonus stock if an abundant harvest/mine strike news broke out
    for (const ev of picked) {
      if (ev.bonusStockDelta && ev.bonusStockDelta > 0) {
        for (const mId of ev.affectedMarkets) {
          const mState = this.marketsState?.get(mId);
          if (!mState) continue;
          for (const itemId of ev.affectedItems) {
            const stockEntry = mState.stock.get(itemId);
            if (stockEntry) {
              stockEntry.quantity = Math.max(stockEntry.quantity, stockEntry.maxQuantity + ev.bonusStockDelta);
            }
          }
        }
      }
    }

    return this.getActiveMarketNews();
  }

  getActiveMarketNews() {
    return this.activeMarketNews.map((ev) => ({
      id: ev.id,
      dayCount: this.dayCount,
      headline: ev.headline,
      rumorText: ev.rumorText,
      summaryZh: ev.summaryZh || ev.rumorText,
      icon: ev.icon,
      affectedMarkets: [...ev.affectedMarkets],
      affectedMarketNames: ev.affectedMarkets.map((mId) => REGIONAL_TRADE_MARKETS[mId]?.name || mId),
      affectedItems: [...ev.affectedItems],
      buyMultiplierMod: ev.buyMultiplierMod,
      sellMultiplierMod: ev.sellMultiplierMod
    }));
  }

  _getNewsMultipliers(marketId, itemId) {
    let buyMult = 1.0;
    let sellMult = 1.0;
    const matchedHeadlines = [];

    for (const ev of this.activeMarketNews) {
      const marketMatch = ev.affectedMarkets.includes(marketId);
      const itemMatch = ev.affectedItems.includes(itemId);
      if (marketMatch && itemMatch) {
        buyMult *= Number(ev.buyMultiplierMod || 1.0);
        sellMult *= Number(ev.sellMultiplierMod || 1.0);
        matchedHeadlines.push(ev.headline);
      }
    }

    return {
      buyMult: Number(buyMult.toFixed(4)),
      sellMult: Number(sellMult.toFixed(4)),
      matchedHeadlines
    };
  }

  _getNewsStockBonus(marketId, itemId) {
    let delta = 0;
    for (const ev of this.activeMarketNews) {
      if (ev.bonusStockDelta && ev.affectedMarkets.includes(marketId) && ev.affectedItems.includes(itemId)) {
        delta += ev.bonusStockDelta;
      }
    }
    return delta;
  }

  // --------------------------------------------------------------------------
  // D&D 5e Charisma Haggling (Persuasion / Intimidation) & Discount Breakdown
  // --------------------------------------------------------------------------

  /**
   * Executes a D&D 5e Persuasion (《游说》) or Intimidation (《威吓》) D20 check against a regional merchant.
   * - Can be attempted once per merchant per day (resets on Long Rest).
   * - Stacks with Faction Standing and Adventurer's Guild Rank License, capped at 25% max discount / +25% max sell bonus.
   * - Critical Failure (Natural 1 or fail by >= 5) angers the merchant, inflicting a temporary 10% price penalty!
   */
  attemptHaggleWithMerchant(
    marketId,
    {
      speakerUnit = null,
      skill = '游说',
      advantage = false,
      disadvantage = false,
      roller = null
    } = {}
  ) {
    const market = REGIONAL_TRADE_MARKETS[marketId];
    const state = this.marketsState.get(marketId);
    if (!market || !state) {
      return { ok: false, reason: `未找到贸易交易所：${marketId}。` };
    }

    if (state.haggleState.attemptedToday) {
      return {
        ok: false,
        alreadyAttempted: true,
        haggleState: { ...state.haggleState },
        reason: `今日已同【${market.name}】的 ${market.merchantName} 议过价，需待长休次日方可再度交涉。`
      };
    }

    const normalizedSkill = normalizeSkillName(skill) === '威吓' ? '威吓' : '游说';
    const activeRoller = roller instanceof DiceRoller ? roller : this.roller;

    const skillModifier = speakerUnit
      ? getSkillBonus(speakerUnit, normalizedSkill)
      : getAbilityMod(12);

    // Matching the merchant's temperament grants +1 circumstantial edge on DC evaluation
    const effectiveDC =
      normalizedSkill === market.preferredHaggleSkill ? market.haggleDC : market.haggleDC + 1;

    const d20 = activeRoller.rollD20({
      modifier: skillModifier,
      advantage,
      disadvantage
    });

    const speakerName = speakerUnit?.name || '领队旅人';
    let outcome = 'mild_fail';
    let buyMod = 0;
    let sellMod = 0;
    let dialogueZh = '';

    if (d20.isCrit || (!d20.isFumble && d20.total >= effectiveDC + 7)) {
      outcome = 'crit_success';
      buyMod = -0.14;
      sellMod = 0.14;
      dialogueZh = `${speakerName}以老辣的${normalizedSkill}手腕折服了${market.merchantName}（掷骰 ${d20.natural}+${skillModifier}=${d20.total}，难度 ${effectiveDC}，大获全胜）！商主抚掌大笑，当场允诺顶格折让与溢价收货！`;
    } else if (!d20.isFumble && d20.total >= effectiveDC) {
      outcome = 'success';
      buyMod = -0.09;
      sellMod = 0.09;
      dialogueZh = `${speakerName}凭娴熟的${normalizedSkill}言辞与${market.merchantName}达成默契（掷骰 ${d20.natural}+${skillModifier}=${d20.total}，难度 ${effectiveDC}，交涉得手），商主颔首允诺在账面上让利九分。`;
    } else if (d20.isFumble || d20.total <= effectiveDC - 5) {
      outcome = 'crit_fail';
      buyMod = CRITICAL_HAGGLE_FAIL_PENALTY;
      sellMod = -CRITICAL_HAGGLE_FAIL_PENALTY;
      dialogueZh = `${speakerName}生硬的${normalizedSkill}话术触怒了${market.merchantName}（掷骰 ${d20.natural}+${skillModifier}=${d20.total}，难度 ${effectiveDC}，交涉崩盘）！商主冷脸合上账册，今日买卖一概临时加价一成！`;
    } else {
      outcome = 'mild_fail';
      buyMod = 0;
      sellMod = 0;
      dialogueZh = `${speakerName}试图以${normalizedSkill}压价（掷骰 ${d20.natural}+${skillModifier}=${d20.total}，难度 ${effectiveDC}，未能说动），${market.merchantName}只是摇了摇头，仍按原定牌价计账。`;
    }

    state.haggleState = {
      attemptedToday: true,
      outcome,
      buyMod,
      sellMod,
      skillUsed: normalizedSkill,
      dc: effectiveDC,
      roll: d20,
      rollSummary: dialogueZh
    };

    return {
      ok: true,
      marketId,
      marketName: market.name,
      merchantName: market.merchantName,
      skillUsed: normalizedSkill,
      dc: effectiveDC,
      roll: d20,
      outcome,
      appliedBuyModifier: buyMod,
      appliedSellModifier: sellMod,
      messageZh: dialogueZh,
      logEntry: {
        icon: TRADE_ICON_KEYS.D20,
        category: 'haggle',
        text: dialogueZh
      }
    };
  }

  /**
   * Computes exact buy/sell unit price and transparent modifier breakdown at a given market.
   * Factors:
   *  1. Regional Origin Abundance (0.62x ~ 0.78x buy) or High-Demand Scarcity (1.32x ~ 1.68x sell)
   *  2. Active 《四国商情风闻》 Market News Surge / Discount
   *  3. Local Player Volume Supply/Demand Pressure (buying pushes price up; dumping pushes buyback down)
   *  4. Faction Standing + JRPG Guild Rank Plate + D20 Charisma Haggling (capped at -25% buy / +25% sell; or +10% fumble penalty)
   */
  quoteItemPrice(
    marketId,
    itemIdOrObj,
    {
      isBuying = true,
      quantity = 1,
      factionReputations = null,
      guildRankOverride = null,
      packBeastId = undefined,
      hasPackDonkey = false
    } = {}
  ) {
    const market = REGIONAL_TRADE_MARKETS[marketId];
    const state = this.marketsState.get(marketId);
    const item = resolveTradeableItem(itemIdOrObj, this.customItems);
    if (!market || !state || !item) return null;

    const qty = Math.max(1, Math.floor(Number(quantity) || 1));
    const itemId = item.id;

    // 1. Regional baseline multiplier
    const originSpec = market.abundantSpecialties?.[itemId] || null;
    const highDemandMult = market.highDemandSpecialties?.[itemId] || null;

    let regionalBaseMult;
    let regionalRole = 'standard';

    if (isBuying) {
      if (originSpec) {
        regionalBaseMult = originSpec.buyMultiplier; // 0.62x ~ 0.78x!
        regionalRole = 'abundant_origin';
      } else if (highDemandMult) {
        // Buying back a scarce high-demand good at the destination market is expensive (> sell price)
        regionalBaseMult = Number((highDemandMult * 1.24).toFixed(3));
        regionalRole = 'scarce_destination';
      } else if (item.category === 'trade_commodity') {
        regionalBaseMult = 1.05;
        regionalRole = 'transit_commodity';
      } else {
        regionalBaseMult = 1.12;
        regionalRole = 'general_merchandise';
      }
    } else {
      // Selling to market
      if (highDemandMult) {
        regionalBaseMult = highDemandMult; // 1.32x ~ 1.68x high arbitrage profit!
        regionalRole = 'scarce_high_demand';
      } else if (originSpec) {
        // Selling coal to Newcastle: local origin has plenty, pays ~68% of origin buy price
        regionalBaseMult = Number((originSpec.buyMultiplier * 0.68).toFixed(3));
        regionalRole = 'abundant_origin_surplus';
      } else if (item.category === 'trade_commodity') {
        regionalBaseMult = 0.88;
        regionalRole = 'transit_commodity';
      } else if (item.category === 'cooked_dish' || item.category === 'fish') {
        // Tavern / Guild / Granary appreciate fresh fish & cooked dishes
        const culinaryBonus =
          marketId === 'market_ravencrown_royal_chamber' ||
          marketId === 'market_windmill_granary_bazaar' ||
          marketId === 'market_greystar_adventurer_guild'
            ? 0.72
            : 0.58;
        regionalBaseMult = culinaryBonus;
        regionalRole = 'culinary_catch_or_dish';
      } else {
        // Equipment, affix gear, relics, monster loot
        regionalBaseMult = marketId === 'market_greystar_adventurer_guild' ? 0.56 : 0.50;
        regionalRole = 'equipment_and_loot';
      }
    }

    // 2. Active Market News Event multiplier (also check cooked_dish category during Guild mobilization)
    const newsInfo = this._getNewsMultipliers(marketId, itemId);
    let newsMult = isBuying ? newsInfo.buyMult : newsInfo.sellMult;
    if (
      !isBuying &&
      item.category === 'cooked_dish' &&
      marketId === 'market_greystar_adventurer_guild' &&
      this.activeMarketNews.some((ev) => ev.id === 'news_guild_expedition_mobilization')
    ) {
      newsMult = Math.max(newsMult, 1.38);
    }

    // 3. Dynamic Supply/Demand Volume Pressure (average across the batch quantity being traded)
    const curPressure = state.pressure.get(itemId) || { netBought: 0, netSold: 0 };
    let pressureMult = 1.0;
    if (isBuying) {
      // Each unit already bought + half of current batch nudges scarcity up (+1.6% per unit, max +36%)
      const effectiveBought = (curPressure.netBought || 0) + (qty - 1) * 0.5 - (curPressure.netSold || 0) * 0.35;
      pressureMult = clamp(1 + Math.max(0, effectiveBought) * 0.016, 0.90, 1.36);
    } else {
      // Dumping large volume depresses local buyback price (-1.6% per unit dumped, down to 0.65x)
      const effectiveDumped = (curPressure.netSold || 0) + (qty - 1) * 0.5 - (curPressure.netBought || 0) * 0.35;
      pressureMult = clamp(1 - Math.max(0, effectiveDumped) * 0.016, 0.65, 1.12);
    }

    // 4. Faction Standing + JRPG Guild Rank License + D20 Haggle Privilege (capped at +/-25%)
    const standing = this.getFactionStanding(market.factionId, factionReputations);
    let factionRate = 0; // positive means favorable to player
    if (standing >= 70) factionRate = 0.12;
    else if (standing >= 45) factionRate = 0.09;
    else if (standing >= 20) factionRate = 0.06;
    else if (standing <= -40) factionRate = -0.15;
    else if (standing <= -20) factionRate = -0.10;

    const guildRank = guildRankOverride ? resolveGuildRankMeta(guildRankOverride) : this.getGuildRank();
    const guildRate = isBuying ? guildRank.buyDiscountRate : guildRank.sellBonusRate;

    const haggleState = state.haggleState;
    const isHaggleFumble = haggleState.outcome === 'crit_fail';

    let socialMultiplier;
    let appliedPrivilegeRate = 0;

    if (isBuying) {
      const favorableDiscount = clamp(
        Math.max(0, factionRate) + guildRate + Math.max(0, -haggleState.buyMod),
        0,
        MAX_FAVORABLE_DISCOUNT_CAP
      );
      const hostilePenalty = Math.max(0, -factionRate) + (isHaggleFumble ? CRITICAL_HAGGLE_FAIL_PENALTY : 0);
      appliedPrivilegeRate = Number((hostilePenalty - favorableDiscount).toFixed(4));
      socialMultiplier = clamp(1 + appliedPrivilegeRate, 1 - MAX_FAVORABLE_DISCOUNT_CAP, 1.35);
    } else {
      const favorableBonus = clamp(
        Math.max(0, factionRate) + guildRate + Math.max(0, haggleState.sellMod),
        0,
        MAX_FAVORABLE_SELL_BONUS_CAP
      );
      const hostileMarkdown = Math.max(0, -factionRate) + (isHaggleFumble ? CRITICAL_HAGGLE_FAIL_PENALTY : 0);
      appliedPrivilegeRate = Number((favorableBonus - hostileMarkdown).toFixed(4));
      socialMultiplier = clamp(1 + appliedPrivilegeRate, 0.65, 1 + MAX_FAVORABLE_SELL_BONUS_CAP);
    }

    // 5. Urban-Rural Development Metadata & Grey-Eared Pack Donkey / Caravan Mule Mountain Freight Bonus
    const marketGeo = MARKET_LANDFORM_AND_DEVELOPMENT_INDEX[marketId] || {
      landformZone: LANDFORM_TRADE_ZONES.ALLUVIAL_CANAL_PLAINS,
      developmentTier: 'craft_guild_town',
      isMountainRuggedRoute: false,
    };
    const devMeta = URBAN_DEVELOPMENT_TIERS[marketGeo.developmentTier.toUpperCase()] || URBAN_DEVELOPMENT_TIERS.CRAFT_GUILD_TOWN;

    const resolvedPackId =
      packBeastId !== undefined
        ? packBeastId
        : hasPackDonkey
          ? 'pack_donkey'
          : this.packBeastTradeContext?.packBeastId || null;
    const packSpec = resolvedPackId ? PACK_BEAST_MOUNTAIN_TRADE_BONUSES[resolvedPackId] || null : null;

    let packFreightMultiplier = 1.0;
    let packBonusRate = 0;
    const isRuggedMountainGood =
      Boolean(marketGeo.isMountainRuggedRoute) ||
      Boolean(item.isFrontierRawResource) ||
      (Array.isArray(item.tags) && item.tags.includes('mountain_freight'));

    if (!isBuying && packSpec && item.category === 'trade_commodity' && regionalRole === 'scarce_high_demand') {
      packBonusRate =
        packSpec.baseSpecialtyProfitBonusRate +
        (isRuggedMountainGood ? packSpec.mountainRouteExtraBonusRate : 0);
      packFreightMultiplier = Number((1.0 + packBonusRate).toFixed(4));
    }

    // 6. V17 Four-Season Climate Multiplier & 15-Power Trade Reciprocity Pact Tariff (-35% Tariff Reduction)
    const activeSeason = arguments[2]?.season || this.currentSeason || 'autumn';
    const seasonInfo = resolveMarketSeasonalMultiplier(activeSeason, marketId, item, isBuying);
    const seasonalMult = seasonInfo.multiplier;

    const tariffInfo = this.evaluateCrossPolityTariff(marketId);
    // Buying includes local customs surcharge (1 + effectiveTariffRate * 0.5); selling deducts border tariff (1 - effectiveTariffRate * 0.5)
    // When Trade Reciprocity Pact (-35% tariff + 6% treaty favorability) is signed, buyers pay significantly less and sellers net significantly more!
    const tariffFactor = isBuying
      ? Math.max(0.82, 1 + (tariffInfo.effectiveTariffRate - tariffInfo.baseTariffRate) - tariffInfo.merchantTreatyBonusRate)
      : Math.min(1.22, 1 + (tariffInfo.baseTariffRate - tariffInfo.effectiveTariffRate) + tariffInfo.merchantTreatyBonusRate);

    let unitPrice = Math.max(
      1,
      Math.round(
        item.baseValue *
          regionalBaseMult *
          newsMult *
          seasonalMult *
          pressureMult *
          socialMultiplier *
          packFreightMultiplier *
          tariffFactor
      )
    );

    // Anti-same-shop-loop guard: selling an item at the EXACT SAME market at the exact same moment
    // can never exceed that market's current single-unit buy price for that item.
    if (!isBuying && state.stock.has(itemId)) {
      const buySeason = resolveMarketSeasonalMultiplier(activeSeason, marketId, item, true);
      const localBuyFloor = Math.max(
        2,
        Math.round(
          item.baseValue *
            (originSpec ? originSpec.buyMultiplier : highDemandMult ? highDemandMult * 1.24 : 1.05) *
            newsInfo.buyMult *
            buySeason.multiplier *
            (1 - MAX_FAVORABLE_DISCOUNT_CAP)
        )
      );
      if (originSpec && unitPrice >= localBuyFloor) {
        unitPrice = Math.max(1, localBuyFloor - 1);
      }
    }

    const perUnitTariffGold = Math.max(0, Math.round(unitPrice * tariffInfo.effectiveTariffRate));
    const perUnitTariffSavedGold = Math.max(
      0,
      Math.round(unitPrice * (tariffInfo.baseTariffRate - tariffInfo.effectiveTariffRate))
    );

    return {
      marketId,
      marketName: market.name,
      itemId,
      itemName: item.name,
      baseValue: item.baseValue,
      isBuying,
      quantity: qty,
      unitPrice,
      totalPrice: unitPrice * qty,
      regionalRole,
      breakdown: {
        regionalBaseMult: Number(regionalBaseMult.toFixed(3)),
        seasonId: seasonInfo.seasonId,
        seasonNameZh: seasonInfo.seasonNameZh,
        seasonalMultiplier: Number(seasonalMult.toFixed(3)),
        seasonalReasonZh: seasonInfo.matchedReasonZh,
        macroPowerId: tariffInfo.powerId,
        macroPowerName: tariffInfo.powerName,
        baseTariffRate: tariffInfo.baseTariffRate,
        effectiveTariffRate: tariffInfo.effectiveTariffRate,
        tariffReductionPct: tariffInfo.tariffReductionPct,
        tradeReciprocityTreatyActive: tariffInfo.tradeReciprocityTreatyActive,
        tariffFactor: Number(tariffFactor.toFixed(3)),
        perUnitTariffGold,
        perUnitTariffSavedGold,
        newsMult: Number(newsMult.toFixed(3)),
        matchedNewsHeadlines: newsInfo.matchedHeadlines,
        supplyDemandPressureMult: Number(pressureMult.toFixed(3)),
        factionStanding: standing,
        factionPrivilegeRate: factionRate,
        guildRankId: guildRank.id,
        guildRankName: guildRank.nameZh,
        guildPrivilegeRate: guildRate,
        haggleOutcome: haggleState.outcome,
        haggleModifier: isBuying ? haggleState.buyMod : haggleState.sellMod,
        netSocialMultiplier: Number(socialMultiplier.toFixed(3)),
        landformZone: marketGeo.landformZone,
        developmentTier: marketGeo.developmentTier,
        developmentTierNameZh: devMeta.nameZh,
        isMountainRuggedRoute: Boolean(marketGeo.isMountainRuggedRoute),
        packBeastId: packSpec ? packSpec.beastId : null,
        packBeastBonusRate: Number(packBonusRate.toFixed(3)),
        packFreightMultiplier: Number(packFreightMultiplier.toFixed(3))
      }
    };
  }

  // --------------------------------------------------------------------------
  // Market View Inspection & Arbitrage Route Advisor
  // --------------------------------------------------------------------------

  getMarketView(marketId, { factionReputations = null } = {}) {
    const market = REGIONAL_TRADE_MARKETS[marketId];
    const state = this.marketsState.get(marketId);
    if (!market || !state) return null;

    const guildRank = this.getGuildRank();
    const standing = this.getFactionStanding(market.factionId, factionReputations);

    const stockItems = [];
    for (const [itemId, entry] of state.stock.entries()) {
      if (entry.quantity <= 0) continue;
      const item = resolveTradeableItem(itemId, this.customItems);
      if (!item) continue;
      const buyQuote = this.quoteItemPrice(marketId, item, { isBuying: true, quantity: 1, factionReputations });
      const sellQuote = this.quoteItemPrice(marketId, item, { isBuying: false, quantity: 1, factionReputations });
      stockItems.push({
        ...item,
        stockQuantity: entry.quantity,
        maxStockQuantity: entry.maxQuantity,
        isOriginSpecialty: entry.isOriginSpecialty,
        isFeatured: entry.isFeatured,
        buyPrice: buyQuote.unitPrice,
        sellPrice: sellQuote.unitPrice,
        regionalRole: buyQuote.regionalRole,
        priceBreakdown: buyQuote.breakdown
      });
    }

    const highDemandBoard = Object.entries(market.highDemandSpecialties || {}).map(([commId, mult]) => {
      const comm = resolveTradeableItem(commId, this.customItems);
      const quote = this.quoteItemPrice(marketId, comm, { isBuying: false, quantity: 1, factionReputations });
      return {
        itemId: commId,
        name: comm?.name || commId,
        baseValue: comm?.baseValue || 0,
        baseDemandMultiplier: mult,
        currentBuybackPrice: quote?.unitPrice || 0,
        activeNewsHeadlines: quote?.breakdown.matchedNewsHeadlines || []
      };
    });

    return {
      id: market.id,
      name: market.name,
      nameEn: market.nameEn,
      settlementId: state.currentSettlementId,
      factionId: market.factionId,
      merchantName: market.merchantName,
      merchantTitle: market.merchantTitle,
      icon: market.icon,
      worldPos: { ...state.worldPos },
      isRovingCaravan: Boolean(market.isRovingCaravan),
      greeting: market.greeting,
      summaryZh: market.summaryZh || market.greeting,
      goldReserve: state.goldReserve,
      factionStanding: standing,
      guildRank,
      haggleDC: market.haggleDC,
      preferredHaggleSkill: market.preferredHaggleSkill,
      haggleState: { ...state.haggleState },
      featuredItemIds: [...state.featuredItemIds],
      stock: stockItems,
      highDemandBoard,
      localMarketNews: this.getActiveMarketNews().filter((ev) => ev.affectedMarkets.includes(marketId))
    };
  }

  /**
   * Returns top cross-settlement low-buy / high-sell specialty arbitrage opportunities right now.
   */
  evaluateTerrainAndUrbanArbitrageRoute(originMarketId, destinationMarketId, commodityId, options = {}) {
    const comm = resolveTradeableItem(commodityId, this.customItems);
    const originGeo = MARKET_LANDFORM_AND_DEVELOPMENT_INDEX[originMarketId];
    const destGeo = MARKET_LANDFORM_AND_DEVELOPMENT_INDEX[destinationMarketId];
    if (!comm || !REGIONAL_TRADE_MARKETS[originMarketId] || !REGIONAL_TRADE_MARKETS[destinationMarketId]) {
      return null;
    }
    const baseBuy = this.quoteItemPrice(originMarketId, comm, { isBuying: true, quantity: 1, ...options, packBeastId: null, hasPackDonkey: false });
    const baseSell = this.quoteItemPrice(destinationMarketId, comm, { isBuying: false, quantity: 1, ...options, packBeastId: null, hasPackDonkey: false });
    const donkeySell = this.quoteItemPrice(destinationMarketId, comm, {
      isBuying: false,
      quantity: 1,
      ...options,
      packBeastId: options.packBeastId || 'pack_donkey',
    });
    const baseProfit = baseSell.unitPrice - baseBuy.unitPrice;
    const donkeyProfit = donkeySell.unitPrice - baseBuy.unitPrice;
    const maxUnitsWithDonkey90Kg = Math.max(1, Math.floor(90.0 / Math.max(0.5, Number(comm.weightKg || 5.0))));
    return {
      commodityId: comm.id,
      commodityName: comm.name,
      originMarketId,
      originMarketName: REGIONAL_TRADE_MARKETS[originMarketId].name,
      originLandform: originGeo?.landformZone || 'unknown',
      originDevelopmentTier: originGeo?.developmentTier || 'craft_guild_town',
      destinationMarketId,
      destinationMarketName: REGIONAL_TRADE_MARKETS[destinationMarketId].name,
      destinationLandform: destGeo?.landformZone || 'unknown',
      destinationDevelopmentTier: destGeo?.developmentTier || 'craft_guild_town',
      isUrbanRuralCrossSpread: originGeo?.developmentTier !== destGeo?.developmentTier,
      isMountainFreightRoute: Boolean(originGeo?.isMountainRuggedRoute || destGeo?.isMountainRuggedRoute),
      unitBuyPrice: baseBuy.unitPrice,
      unitSellPriceStandard: baseSell.unitPrice,
      unitSellPriceWithPackDonkey: donkeySell.unitPrice,
      unitProfitStandard: baseProfit,
      unitProfitWithPackDonkey: donkeyProfit,
      extraDonkeyUnitsFor90Kg: maxUnitsWithDonkey90Kg,
      extraBatchProfitFromPackDonkey: donkeyProfit * maxUnitsWithDonkey90Kg,
    };
  }

  getBestArbitrageRoutes({ limit = 8, factionReputations = null, packBeastId = undefined, hasPackDonkey = false } = {}) {
    const routes = [];
    for (const comm of TRADE_COMMODITY_LIST) {
      for (const originId of comm.originMarkets) {
        const originState = this.marketsState.get(originId);
        const stockQty = originState?.stock.get(comm.id)?.quantity || 0;
        if (stockQty <= 0) continue;

        const buyQuote = this.quoteItemPrice(originId, comm.id, {
          isBuying: true,
          quantity: 1,
          factionReputations
        });
        if (!buyQuote) continue;

        for (const destId of comm.highDemandMarkets) {
          if (destId === originId) continue;
          const sellQuote = this.quoteItemPrice(destId, comm.id, {
            isBuying: false,
            quantity: 1,
            factionReputations,
            packBeastId,
            hasPackDonkey
          });
          if (!sellQuote) continue;

          const profitPerUnit = sellQuote.unitPrice - buyQuote.unitPrice;
          if (profitPerUnit > 0) {
            routes.push({
              commodityId: comm.id,
              commodityName: comm.name,
              originMarketId: originId,
              originMarketName: REGIONAL_TRADE_MARKETS[originId].name,
              destinationMarketId: destId,
              destinationMarketName: REGIONAL_TRADE_MARKETS[destId].name,
              availableStock: stockQty,
              unitBuyPrice: buyQuote.unitPrice,
              unitSellPrice: sellQuote.unitPrice,
              profitPerUnit,
              marginPct: Number(((profitPerUnit / buyQuote.unitPrice) * 100).toFixed(1)),
              potentialBatchProfit: profitPerUnit * stockQty
            });
          }
        }
      }
    }

    routes.sort((a, b) => b.profitPerUnit - a.profitPerUnit || b.marginPct - a.marginPct);
    return routes.slice(0, Math.max(1, limit));
  }

  // --------------------------------------------------------------------------
  // Two-Way Buy & Sell + Batch Trade Execution
  // --------------------------------------------------------------------------

  /**
   * Buys 1 or N items (specialties, equipment, consumables, cooking ingredients, fishing baits) from a market.
   * Updates party gold, inventory, merchant gold reserve, stock, and local scarcity tension!
   */
  buyItem(
    marketId,
    itemId,
    quantity = 1,
    { factionReputations = null, commandId = null, actorId = null, tariffGp = 0 } = {}
  ) {
    if (commandId && this._settlementBridge._settlementReceipts.has(String(commandId).trim())) {
      const cached = this._settlementBridge._settlementReceipts.get(String(commandId).trim());
      return {
        ...cached.sideEffectData,
        idempotentReplay: true,
        transactionId: cached.transactionId,
        commandId: cached.commandId,
        ledgerEntry: cached.ledgerEntry,
        balanceAfterCp: cached.balanceAfterCp,
        remainingPartyGold: cached.balanceAfterGp,
      };
    }

    const market = REGIONAL_TRADE_MARKETS[marketId] || AUTHORITATIVE_TRADE_REGISTRY.getMarket(marketId);
    const state = this.marketsState.get(marketId);
    if (!market || !state) {
      return { ok: false, reason: `未找到贸易市场：${marketId}。` };
    }

    const qty = Math.max(1, Math.floor(Number(quantity) || 1));
    const stockEntry = state.stock.get(itemId);
    const item = resolveTradeableItem(itemId, this.customItems);

    if (!item) {
      return { ok: false, reason: `未知的交易货品标识：${itemId}。` };
    }
    if (!stockEntry || stockEntry.quantity < qty) {
      return {
        ok: false,
        code: 'INSUFFICIENT_ITEMS',
        reason: `【${market.name}】当前 ${item.name} 库存不足（仅余 ${stockEntry?.quantity || 0} 件，欲购 ${qty} 件）。`
      };
    }

    this.registerCustomItem(item);
    const quote = this.quoteItemPrice(marketId, item, {
      isBuying: true,
      quantity: qty,
      factionReputations
    });

    const buyerId = this._settlementBridge.resolveActorId(actorId);
    const tx = this._settlementBridge.settleCommodityBuy({
      commandId,
      actorId: buyerId,
      counterpartyId: marketId,
      itemId: item.id,
      quantity: qty,
      totalCostGp: quote.totalPrice,
      tariffGp,
      reason: `Purchased ${qty}x ${item.id} at ${marketId}`,
      onCommitMarketMutation: () => {
        state.goldReserve += quote.totalPrice;
        stockEntry.quantity -= qty;
        const prevP = state.pressure.get(itemId) || { netBought: 0, netSold: 0 };
        state.pressure.set(itemId, {
          netBought: (prevP.netBought || 0) + qty,
          netSold: prevP.netSold || 0
        });
        const record = {
          dayCount: this.dayCount,
          type: 'buy',
          marketId,
          marketName: market.name,
          itemId,
          itemName: item.name,
          quantity: qty,
          unitPrice: quote.unitPrice,
          totalGold: quote.totalPrice
        };
        this.tradeLedger.push(record);
        const text = `于【${market.name}】向${market.merchantName}购入 ${qty} 件${item.name}，共付 ${quote.totalPrice} 金镑（每件 ${quote.unitPrice} 金镑）。`;
        return {
          ok: true,
          ...record,
          remainingMarketStock: stockEntry.quantity,
          priceBreakdown: quote.breakdown,
          logEntry: {
            icon: item.icon,
            category: 'trade_buy',
            text
          }
        };
      },
    });

    if (!tx.ok) {
      return {
        ok: false,
        code: tx.code,
        commandId: tx.commandId,
        reason:
          tx.code === 'INSUFFICIENT_FUNDS'
            ? `金镑不足：购入 ${qty} 件${item.name}需耗银 ${quote.totalPrice} 金镑，当前行囊仅余 ${this._settlementBridge.getBalanceGp(buyerId)} 金镑。`
            : tx.reason,
      };
    }

    this._syncLegacyInventoryMirror(buyerId);
    return {
      ...tx.sideEffectData,
      transactionId: tx.transactionId,
      commandId: tx.commandId,
      idempotentReplay: Boolean(tx.idempotentReplay),
      ledgerEntry: tx.ledgerEntry,
      tariffLedgerEntry: tx.tariffLedgerEntry,
      balanceAfterCp: tx.balanceAfterCp,
      remainingPartyGold: tx.balanceAfterGp,
    };
  }

  /**
   * Sells 1 or N items (regional specialties, loot, affix gear, caught fish, cooked dishes) to a market
   * atomically via EconomyLedger + InventoryService / TransactionCoordinator.
   */
  sellItem(
    marketId,
    itemIdOrObj,
    quantity = 1,
    {
      factionReputations = null,
      packBeastId = undefined,
      hasPackDonkey = false,
      commandId = null,
      actorId = null,
      tariffGp = 0,
    } = {}
  ) {
    if (commandId && this._settlementBridge._settlementReceipts.has(String(commandId).trim())) {
      const cached = this._settlementBridge._settlementReceipts.get(String(commandId).trim());
      return {
        ...cached.sideEffectData,
        idempotentReplay: true,
        transactionId: cached.transactionId,
        commandId: cached.commandId,
        ledgerEntry: cached.ledgerEntry,
        balanceAfterCp: cached.balanceAfterCp,
        remainingPartyGold: cached.balanceAfterGp,
      };
    }

    const market = REGIONAL_TRADE_MARKETS[marketId] || AUTHORITATIVE_TRADE_REGISTRY.getMarket(marketId);
    const state = this.marketsState.get(marketId);
    if (!market || !state) {
      return { ok: false, reason: `未找到贸易市场：${marketId}。` };
    }

    if (typeof itemIdOrObj === 'object') {
      this.registerCustomItem(itemIdOrObj);
    }
    const item = resolveTradeableItem(itemIdOrObj, this.customItems);
    if (!item) {
      return { ok: false, reason: `无法辨识待售物品：${String(itemIdOrObj)}。` };
    }

    const itemId = item.id;
    const qty = Math.max(1, Math.floor(Number(quantity) || 1));
    const sellerId = this._settlementBridge.resolveActorId(actorId);
    const ownedQty = this.getPartyItemQuantity(itemId, sellerId);

    if (ownedQty < qty) {
      return {
        ok: false,
        code: 'INSUFFICIENT_ITEMS',
        reason: `行囊中 ${item.name} 数量不足（持有 ${ownedQty} 件，拟售 ${qty} 件）。`
      };
    }

    if (item.isContraband && marketId === 'market_silverwatch_quartermaster' && !item.isTreasureMap) {
      return {
        ok: false,
        contrabandRejected: true,
        reason: `【${market.name}】严禁私相授受违禁品 ${item.name}，军需总监瓦伦斯冷声喝令你收起禁物！`
      };
    }

    const quote = this.quoteItemPrice(marketId, item, {
      isBuying: false,
      quantity: qty,
      factionReputations,
      packBeastId,
      hasPackDonkey
    });

    if (state.goldReserve < quote.totalPrice) {
      return {
        ok: false,
        code: 'INSUFFICIENT_FUNDS',
        reason: `${market.merchantName} 柜中现银周转不足（仅余 ${state.goldReserve} 金镑，无法吃下价值 ${quote.totalPrice} 金镑的货品），可待长休周转或分批出售。`
      };
    }

    const tx = this._settlementBridge.settleCommoditySell({
      commandId,
      actorId: sellerId,
      counterpartyId: marketId,
      itemId,
      quantity: qty,
      grossPayoutGp: quote.totalPrice,
      tariffGp,
      reason: `Sold ${qty}x ${itemId} at ${marketId}`,
      onCommitMarketMutation: () => {
        state.goldReserve -= quote.totalPrice;
        const existingStock = state.stock.get(itemId);
        if (existingStock) {
          existingStock.quantity += qty;
        } else {
          state.stock.set(itemId, {
            itemId,
            quantity: qty,
            maxQuantity: qty,
            isOriginSpecialty: false,
            isFeatured: false
          });
        }
        const prevP = state.pressure.get(itemId) || { netBought: 0, netSold: 0 };
        state.pressure.set(itemId, {
          netBought: prevP.netBought || 0,
          netSold: (prevP.netSold || 0) + qty
        });

        let guildProgress = null;
        if (quote.regionalRole === 'scarce_high_demand' && qty >= 2) {
          const earnedPts = Math.max(2, Math.floor(quote.totalPrice / 45));
          guildProgress = this.awardGuildPoints(earnedPts, `向${market.name}跨区调运紧缺特产${item.name}`);
        }

        const record = {
          dayCount: this.dayCount,
          type: 'sell',
          marketId,
          marketName: market.name,
          itemId,
          itemName: item.name,
          quantity: qty,
          unitPrice: quote.unitPrice,
          totalGold: quote.totalPrice
        };
        this.tradeLedger.push(record);
        const highDemandNote = quote.regionalRole === 'scarce_high_demand' ? '（紧缺特产高额套利）' : '';
        const text = `于【${market.name}】向${market.merchantName}售出 ${qty} 件${item.name}${highDemandNote}，入账 ${quote.totalPrice} 金镑（每件 ${quote.unitPrice} 金镑）。`;

        return {
          ok: true,
          ...record,
          regionalRole: quote.regionalRole,
          remainingMerchantGold: state.goldReserve,
          guildProgress,
          priceBreakdown: quote.breakdown,
          logEntry: {
            icon: item.icon,
            category: 'trade_sell',
            text
          }
        };
      },
    });

    if (!tx.ok) {
      return { ok: false, code: tx.code, commandId: tx.commandId, reason: tx.reason };
    }

    this._syncLegacyInventoryMirror(sellerId);
    return {
      ...tx.sideEffectData,
      transactionId: tx.transactionId,
      commandId: tx.commandId,
      idempotentReplay: Boolean(tx.idempotentReplay),
      ledgerEntry: tx.ledgerEntry,
      tariffLedgerEntry: tx.tariffLedgerEntry,
      balanceAfterCp: tx.balanceAfterCp,
      remainingPartyGold: tx.balanceAfterGp,
    };
  }

  /**
   * Atomic/Sequential Batch Trade Cart: executes multiple buys and sells in one counter visit.
   */
  executeBatchTrade(
    marketId,
    { buys = [], sells = [], factionReputations = null } = {}
  ) {
    const results = [];
    let totalSpent = 0;
    let totalEarned = 0;

    // Process sells first so the player's proceeds can immediately fund purchases in the same trade cart
    for (const s of sells) {
      const res = this.sellItem(marketId, s.item || s.itemId, s.quantity || 1, { factionReputations });
      results.push(res);
      if (res.ok) totalEarned += res.totalGold;
    }

    for (const b of buys) {
      const res = this.buyItem(marketId, b.itemId, b.quantity || 1, { factionReputations });
      results.push(res);
      if (res.ok) totalSpent += res.totalGold;
    }

    return {
      ok: results.every((r) => r.ok),
      marketId,
      totalEarned,
      totalSpent,
      netGoldDelta: totalEarned - totalSpent,
      finalPartyGold: this.gold,
      transactions: results
    };
  }

  // --------------------------------------------------------------------------
  // Caravan Escort & Commissioned Trade Route Contracts
  // --------------------------------------------------------------------------

  getAvailableCaravanContracts({ settlementId = null } = {}) {
    const curRank = this.getGuildRank();
    return CARAVAN_CONTRACT_LIST.map((contract) => {
      const reqRank = resolveGuildRankMeta(contract.minGuildRank);
      const alreadyActive = Array.from(this.activeContracts.values()).some(
        (ac) => ac.contractId === contract.id && ac.status === 'in_transit'
      );
      const locationMatches = !settlementId || contract.originSettlementId === settlementId;
      return {
        ...contract,
        requiredGuildRankName: reqRank.nameZh,
        eligibleByRank: curRank.tier >= reqRank.tier,
        alreadyActive,
        canAcceptHere: curRank.tier >= reqRank.tier && !alreadyActive && locationMatches
      };
    });
  }

  /**
   * Accepts a Caravan Escort Contract, collecting the refundable security deposit (if required)
   * and initializing road segment tracking from origin to destination.
   */
  acceptCaravanContract(contractId, { waiveDeposit = false } = {}) {
    const contract = CARAVAN_ESCORT_CONTRACTS[contractId];
    if (!contract) {
      return { ok: false, reason: `未找到行商护卫契约：${contractId}。` };
    }

    const curRank = this.getGuildRank();
    const reqRank = resolveGuildRankMeta(contract.minGuildRank);
    if (curRank.tier < reqRank.tier) {
      return {
        ok: false,
        reason: `公会阶级不足：接取${contract.title}需达到【${reqRank.nameZh}】（当前为【${curRank.nameZh}】）。`
      };
    }

    for (const active of this.activeContracts.values()) {
      if (active.contractId === contractId && active.status === 'in_transit') {
        return { ok: false, reason: `该押运契约已在执行途中，请先护送车队抵达目的地。` };
      }
    }

    const deposit = waiveDeposit ? 0 : contract.securityDepositGold;
    const depositTx = this._settlementBridge.settleMonetaryMutation({
      actorId: this.actorId,
      counterpartyId: contract.employerFactionId,
      kind: 'craft_fee',
      deltaGp: -deposit,
      allowZero: deposit === 0,
      reason: `Caravan escort security deposit for ${contract.id}`,
    });
    if (!depositTx.ok) {
      return {
        ok: false,
        code: depositTx.code,
        reason: `货保押金不足：接取${contract.title}需预缴可退还押金 ${deposit} 金镑（当前持有 ${this.gold} 金镑）。`
      };
    }
    const instanceId = `escort_${this.contractSeq}_${contract.id}`;
    this.contractSeq += 1;

    const escortState = {
      instanceId,
      contractId: contract.id,
      title: contract.title,
      originMarketId: contract.originMarketId,
      originSettlementId: contract.originSettlementId,
      destinationMarketId: contract.destinationMarketId,
      destinationSettlementId: contract.destinationSettlementId,
      employerFactionId: contract.employerFactionId,
      secondaryFactionId: contract.secondaryFactionId,
      cargoCommodityId: contract.cargoCommodityId,
      cargoUnits: contract.cargoUnits,
      cargoIntegrity: 100,
      depositPaid: deposit,
      currentSegment: 0,
      totalSegments: contract.totalRouteSegments,
      ambushesRepelled: 0,
      acceptedOnDay: this.dayCount,
      status: 'in_transit',
      currentPos: { ...contract.routeWaypoints[0], y: 6.0 }
    };

    this.activeContracts.set(instanceId, escortState);

    const cargoMeta = TRADE_COMMODITIES_CATALOG[contract.cargoCommodityId];
    const msg = `正式签署${contract.title}：预缴货保押金 ${deposit} 金镑，起运 ${contract.cargoUnits} 箱${cargoMeta?.name || contract.cargoCommodityId}，车队启程直赴【${SWORD_COAST_SETTLEMENT_ATLAS[contract.destinationSettlementId]?.nameZh || contract.destinationSettlementId}】。`;

    return {
      ok: true,
      instanceId,
      escortState: { ...escortState },
      remainingPartyGold: this.gold,
      messageZh: msg,
      logEntry: {
        icon: contract.icon,
        category: 'caravan_contract',
        text: msg
      }
    };
  }

  /**
   * Advances an active caravan escort by one road segment, evaluating D20 perception/guard checks
   * or resolving road bandit/goblin ambushes along the Longbay Coast & Four Realms highway.
   */
  advanceCaravanEscortSegment(
    instanceId,
    { guardUnit = null, combatVictory = null, roller = null } = {}
  ) {
    const escort = this.activeContracts.get(instanceId);
    if (!escort || escort.status !== 'in_transit') {
      return { ok: false, reason: `未找到行进中的押运车队：${instanceId}。` };
    }
    const contract = CARAVAN_ESCORT_CONTRACTS[escort.contractId];
    const activeRoller = roller instanceof DiceRoller ? roller : this.roller;

    if (escort.currentSegment < escort.totalSegments) {
      escort.currentSegment += 1;
    }

    const wpIdx = Math.min(contract.routeWaypoints.length - 1, escort.currentSegment);
    const wp = contract.routeWaypoints[wpIdx];
    escort.currentPos = { x: wp.x, y: 6.0, z: wp.z, label: wp.label };

    let encounterNote = `商队平稳通过【${wp.label}】。`;
    let ambushTriggered = false;

    if (combatVictory === true) {
      ambushTriggered = true;
      escort.ambushesRepelled += 1;
      encounterNote = `于【${wp.label}】正面击溃劫道伏兵，货车毫发无损，押运红利提升！`;
    } else if (escort.currentSegment < escort.totalSegments) {
      const raidProfile = this.evaluateRouteRaidRisk(contract);
      const effectiveAmbushDC = Math.max(6, contract.ambushRiskDC - raidProfile.ambushDcReduction);
      const perceptionBonus = guardUnit ? getSkillBonus(guardUnit, '察觉') : 2;
      const d20 = activeRoller.rollD20({ modifier: perceptionBonus });
      const interceptedByJointPatrol =
        raidProfile.borderDefenseTreatyActive && !d20.isFumble && activeRoller.nextFloat() < 0.50;
      if (interceptedByJointPatrol) {
        encounterNote = `途经【${wp.label}】边防联防军约铁骑巡逻队协同清道（劫掠风险减免 -50%），商队安然疾行！`;
      } else if (d20.isFumble || d20.total < effectiveAmbushDC - 2) {
        ambushTriggered = true;
        const integrityLoss = raidProfile.borderDefenseTreatyActive ? 7 : 15;
        escort.cargoIntegrity = Math.max(45, escort.cargoIntegrity - integrityLoss);
        encounterNote = `途经【${wp.label}】突遭冷箭暗算（警戒检定 ${d20.total}，难度 ${effectiveAmbushDC}），虽奋力击退贼寇，货箱完好度仍跌至 ${escort.cargoIntegrity}%。`;
      } else if (d20.total >= contract.ambushRiskDC + 4 || d20.isCrit) {
        ambushTriggered = true;
        escort.ambushesRepelled += 1;
        encounterNote = `途经【${wp.label}】提前识破林间伏兵（警戒检定 ${d20.total}，难度 ${contract.ambushRiskDC}），反戈一击夺下贼寇辎重！`;
      }
    }

    const readyToDeliver = escort.currentSegment >= escort.totalSegments;
    return {
      ok: true,
      instanceId,
      currentSegment: escort.currentSegment,
      totalSegments: escort.totalSegments,
      cargoIntegrity: escort.cargoIntegrity,
      ambushesRepelled: escort.ambushesRepelled,
      ambushTriggered,
      readyToDeliver,
      waypointLabel: wp.label,
      messageZh: encounterNote
    };
  }

  /**
   * Completes and settles a Caravan Escort Contract upon reaching the destination settlement:
   * - Refunds full security deposit
   * - Pays out Contract Gold Pounds (+ ambush defense bonus, scaled by cargo integrity)
   * - Grants Employer & Secondary Faction Standing (syncing diplomatic ripples if FactionWorldSimulator attached)
   * - Awards Adventurer's Guild Points & processes automatic Guild Rank Plate promotions!
   */
  completeCaravanContract(instanceId, { currentSettlementId = null, forceArrive = false } = {}) {
    const escort = this.activeContracts.get(instanceId);
    if (!escort) {
      return { ok: false, reason: `未找到押运契约记录：${instanceId}。` };
    }
    if (escort.status !== 'in_transit') {
      return { ok: false, reason: '该押运契约已验讫归档，无需重复结账。' };
    }

    const contract = CARAVAN_ESCORT_CONTRACTS[escort.contractId];
    if (
      currentSettlementId &&
      currentSettlementId !== contract.destinationSettlementId &&
      !forceArrive
    ) {
      return {
        ok: false,
        reason: `尚未抵达交割目的地：需前往【${SWORD_COAST_SETTLEMENT_ATLAS[contract.destinationSettlementId]?.nameZh || contract.destinationSettlementId}】方可验货结账。`
      };
    }

    if (forceArrive && escort.currentSegment < escort.totalSegments) {
      escort.currentSegment = escort.totalSegments;
    }

    if (escort.currentSegment < escort.totalSegments) {
      return {
        ok: false,
        reason: `押运行程尚未走完（当前进度 ${escort.currentSegment}/${escort.totalSegments} 段）。`
      };
    }

    const integrityRatio = clamp(escort.cargoIntegrity / 100, 0.4, 1.0);
    const ambushBonusGold = escort.ambushesRepelled * 35;
    const earnedCommissionGold = Math.round(contract.rewardGold * integrityRatio) + ambushBonusGold;
    const totalPayoutGold = escort.depositPaid + earnedCommissionGold;

    const payoutTx = this._settlementBridge.settleMonetaryMutation({
      actorId: this.actorId,
      counterpartyId: contract.employerFactionId,
      kind: 'quest_reward',
      deltaGp: totalPayoutGold,
      allowZero: totalPayoutGold === 0,
      reason: `Completed caravan escort ${contract.id} (deposit refund + commission)`,
    });
    if (!payoutTx.ok) {
      return { ok: false, code: payoutTx.code, reason: payoutTx.reason };
    }
    escort.status = 'completed';
    escort.completedOnDay = this.dayCount;

    // Replenish destination market stock with the newly delivered cargo!
    const destMarketState = this.marketsState.get(contract.destinationMarketId);
    if (destMarketState) {
      const existing = destMarketState.stock.get(contract.cargoCommodityId);
      if (existing) {
        existing.quantity += contract.cargoUnits;
      } else {
        destMarketState.stock.set(contract.cargoCommodityId, {
          itemId: contract.cargoCommodityId,
          quantity: contract.cargoUnits,
          maxQuantity: contract.cargoUnits,
          isOriginSpecialty: false,
          isFeatured: false
        });
      }
    }

    // Settle Faction Standing rewards
    const standingResults = [];
    const applyFactionDelta = (facId, delta) => {
      if (!facId || !delta) return;
      if (this.factionSimulator && typeof this.factionSimulator.adjustStanding === 'function') {
        const res = this.factionSimulator.adjustStanding(facId, delta, `圆满完成行商押运${contract.title}`);
        standingResults.push(res);
      } else {
        const prev = this.getFactionStanding(facId);
        const next = clamp(prev + delta, -100, 100);
        this.localFactionStandings.set(facId, next);
        standingResults.push({
          factionId: facId,
          factionName: SWORD_COAST_FACTION_MAP.get(facId)?.name || facId,
          previousStanding: prev,
          newStanding: next,
          appliedDelta: next - prev
        });
      }
    };

    applyFactionDelta(contract.employerFactionId, contract.rewardFactionStanding);
    if (contract.secondaryFactionId) {
      applyFactionDelta(contract.secondaryFactionId, contract.rewardSecondaryStanding);
    }

    // Settle Adventurer's Guild Points & Rank Plate check
    const guildOutcome = this.awardGuildPoints(
      contract.rewardGuildPoints + escort.ambushesRepelled * 10,
      `圆满护送${contract.title}`
    );

    this.activeContracts.delete(instanceId);
    const completionRecord = {
      instanceId,
      contractId: contract.id,
      title: contract.title,
      completedOnDay: this.dayCount,
      cargoIntegrity: escort.cargoIntegrity,
      ambushesRepelled: escort.ambushesRepelled,
      depositRefunded: escort.depositPaid,
      earnedCommissionGold,
      totalPayoutGold,
      standingResults,
      guildOutcome
    };
    this.completedContracts.push(completionRecord);

    const promoNote = guildOutcome.promoted
      ? `，冒险者公会铭牌晋升为【${guildOutcome.currentRank.nameZh}】`
      : '';
    const msg = `${contract.title}圆满交割：悉数退还货保押金 ${escort.depositPaid} 金镑，另授押运酬金 ${earnedCommissionGold} 金镑（共入账 ${totalPayoutGold} 金镑），雇主声望提升 ${contract.rewardFactionStanding} 点，记公会功绩 ${guildOutcome.pointsAdded} 点${promoNote}！`;

    return {
      ok: true,
      ...completionRecord,
      remainingPartyGold: this.gold,
      messageZh: msg,
      logEntry: {
        icon: contract.icon,
        category: 'caravan_complete',
        text: msg
      }
    };
  }

  // --------------------------------------------------------------------------
  // V17 + V18: 10 Cross-System Value-Added Supply Chain Contracts Engine
  // (Supports Bactrian Pack Camel +105kg AND Veinsilver/Folded Spatial Pouches +130kg/+220kg,
  //  stacking Guild F~SSS Rank Plate Tax-Exemption & Premium + Trade Reciprocity Pact -35% Tariff!)
  // --------------------------------------------------------------------------

  getValueAddedSupplyChainContracts(options = {}) {
    return VALUE_ADDED_SUPPLY_CHAIN_CONTRACT_LIST.map((c) => ({
      ...c,
      liveQuote: this.evaluateSupplyChainContractQuote(c.id, options)
    }));
  }

  evaluateSupplyChainContractQuote(contractId, options = {}) {
    const contract = VALUE_ADDED_SUPPLY_CHAIN_CONTRACTS_10[contractId];
    if (!contract) return null;

    const seasonId = options.season || this.getSeason();
    const isPeakSeason = seasonId === contract.peakSeasonId;
    const seasonBonusMult = isPeakSeason
      ? 1 + contract.peakSeasonBonusRate
      : resolveMarketSeasonalMultiplier(
          seasonId,
          contract.destinationMarketId,
          {
            id: contract.refinedProduct.id,
            category: 'trade_commodity',
            tags: [...contract.refinedProduct.tags]
          },
          false
        ).multiplier;

    const tariffInfo = this.evaluateCrossPolityTariff(contract.destinationPowerId, options);
    const raidInfo = this.evaluateRouteRaidRisk({
      employerFactionId: contract.destinationPowerId,
      secondaryFactionId: contract.partnerPowerId
    });

    const carrierInfo = this.resolveHeavySupplyChainCarrier(contract.minPackCamelCapacityKg, options);
    const freightMult = carrierInfo.qualified ? carrierInfo.freightMultiplier : 1.0;

    let missingInputBuyoutGold = 0;
    const inputStatus = contract.rawInputs.map((inp) => {
      let ownedPrimary = this.getPartyItemQuantity(inp.itemId);
      let matchedAltId = null;
      let ownedAlt = 0;
      if (ownedPrimary < inp.quantity && Array.isArray(inp.altItemIds)) {
        for (const altId of inp.altItemIds) {
          const q = this.getPartyItemQuantity(altId);
          if (q > 0) {
            matchedAltId = altId;
            ownedAlt = q;
            break;
          }
        }
      }
      const totalOwned = ownedPrimary + ownedAlt;
      const missing = Math.max(0, inp.quantity - totalOwned);
      const refComm = TRADE_COMMODITIES_CATALOG[inp.itemId] || this.customItems.get(inp.itemId);
      const unitBuyout = Math.round(
        (refComm?.baseValue || 60) * (seasonId === 'autumn' && inp.itemId.includes('wheat') ? 0.76 : 0.85)
      );
      missingInputBuyoutGold += missing * unitBuyout;
      return {
        ...inp,
        owned: totalOwned,
        ownedPrimary,
        matchedAltId,
        ownedAlt,
        missing,
        unitBuyoutGold: unitBuyout
      };
    });

    const grossBeforeTariff = Math.round(contract.baseGrossPayoutGold * seasonBonusMult * freightMult);
    const guildRankPremiumGold = Math.round(grossBeforeTariff * tariffInfo.guildSupplyChainPremiumRate);
    const baseTariffDeduction = Math.round(grossBeforeTariff * tariffInfo.baseTariffRate);
    const effectiveTariffDeduction = Math.round(grossBeforeTariff * tariffInfo.effectiveTariffRate);
    const tariffSavedGold = Math.max(0, baseTariffDeduction - effectiveTariffDeduction);
    const safeDefenseBonusGold = raidInfo.borderDefenseTreatyActive ? 65 : 0;
    const spatialFreshnessBonusGold =
      carrierInfo.spoilageImmune && contract.refinedProduct.tags.some((t) => t === 'gourmet' || t === 'festival_feast' || t === 'slime')
        ? 45
        : 0;
    const netPayoutGold =
      grossBeforeTariff + guildRankPremiumGold + spatialFreshnessBonusGold - effectiveTariffDeduction + safeDefenseBonusGold;

    return {
      contractId: contract.id,
      titleZh: contract.titleZh,
      isIsekaiSupplyChain: Boolean(contract.isIsekaiSupplyChain),
      sagaThreadId: contract.sagaThreadId || null,
      cargoWeightKg: contract.cargoWeightKg,
      minPackCamelCapacityKg: contract.minPackCamelCapacityKg,
      hasQualifiedPackCamel: carrierInfo.hasBactrianCamel,
      hasQualifiedHeavyCarrier: carrierInfo.qualified,
      carrierMode: carrierInfo.carrierMode,
      carrierLabelZh: carrierInfo.carrierLabelZh,
      spatialStorageId: carrierInfo.spatialStorageId,
      totalQualifiedCapacityKg: carrierInfo.totalQualifiedCapacityKg,
      seasonId,
      isPeakSeason,
      seasonBonusMultiplier: Number(seasonBonusMult.toFixed(3)),
      camelFreightMultiplier: freightMult,
      freightMultiplier: freightMult,
      destinationPowerId: contract.destinationPowerId,
      partnerPowerId: contract.partnerPowerId,
      guildRankCode: tariffInfo.guildRankCode,
      guildRankPlateNameZh: tariffInfo.guildRankPlateNameZh,
      guildTariffExemptionRatio: tariffInfo.guildTariffExemptionRatio,
      guildSupplyChainPremiumRate: tariffInfo.guildSupplyChainPremiumRate,
      guildRankPremiumGold,
      spatialFreshnessBonusGold,
      baseTariffRate: tariffInfo.baseTariffRate,
      effectiveTariffRate: tariffInfo.effectiveTariffRate,
      tariffReductionPct: tariffInfo.tariffReductionPct,
      tradeReciprocityTreatyActive: tariffInfo.tradeReciprocityTreatyActive,
      borderDefenseTreatyActive: raidInfo.borderDefenseTreatyActive,
      raidRiskReductionPct: raidInfo.raidRiskReductionPct,
      grossBeforeTariff,
      effectiveTariffDeduction,
      tariffSavedGold,
      safeDefenseBonusGold,
      missingInputBuyoutGold,
      netPayoutGold,
      netProfitAfterBuyout: netPayoutGold - missingInputBuyoutGold,
      inputStatus
    };
  }

  executeValueAddedSupplyChainContract(
    contractId,
    {
      partyState = null,
      autoSupplyInputsWithGold = true,
      hasBactrianCamel = undefined,
      spatialStoragePouchId = undefined,
      hasDimensionalPouch = undefined,
      dimensionalBagCapacityKg = undefined,
      guildRank = undefined,
      guildRankPlate = undefined,
      hasTradeReciprocityPact = undefined,
      season = undefined
    } = {}
  ) {
    const contract = VALUE_ADDED_SUPPLY_CHAIN_CONTRACTS_10[contractId];
    if (!contract) {
      return { ok: false, reason: 'UNKNOWN_SUPPLY_CHAIN_CONTRACT', contractId };
    }

    const carrierOpts = {
      partyState,
      hasBactrianCamel,
      spatialStoragePouchId,
      hasDimensionalPouch,
      dimensionalBagCapacityKg,
      guildRank,
      guildRankPlate,
      hasTradeReciprocityPact,
      season
    };
    const carrierInfo = this.resolveHeavySupplyChainCarrier(contract.minPackCamelCapacityKg, carrierOpts);

    if (!carrierInfo.qualified) {
      return {
        ok: false,
        reason: 'BACTRIAN_CAMEL_CAPACITY_REQUIRED',
        requiredCapacityKg: contract.minPackCamelCapacityKg,
        cargoWeightKg: contract.cargoWeightKg,
        messageZh: `履行${contract.titleZh}需装载 ${contract.cargoWeightKg}kg 精制整装重货，请先配备【荒原双峰行商驮驼】（>= +105kg）或【秘银/折叠次元收纳行囊】（+130kg/+220kg）！`
      };
    }

    const quote = this.evaluateSupplyChainContractQuote(contractId, carrierOpts);
    const actorId = partyState
      ? this._settlementBridge.ensureActorSeededFromLegacyState(partyState, this.actorId)
      : this.actorId;
    const availGold = this._settlementBridge.getBalanceGp(actorId);

    if (quote.missingInputBuyoutGold > 0) {
      if (!autoSupplyInputsWithGold) {
        return {
          ok: false,
          reason: 'MISSING_RAW_INPUTS',
          inputStatus: quote.inputStatus,
          messageZh: '产业链原料不足，请先备齐原料或启用行会产地直采补齐。'
        };
      }
      if (availGold < quote.missingInputBuyoutGold) {
        return {
          ok: false,
          reason: 'INSUFFICIENT_GOLD_FOR_RAW_INPUTS',
          code: 'INSUFFICIENT_FUNDS',
          requiredGold: quote.missingInputBuyoutGold,
          availableGold: availGold
        };
      }
    }

    const ledgerSp = this.economyLedger.createSavepoint();
    const invSp = this.inventoryService.createSavepoint();
    const rollbackSc = () => {
      this.economyLedger.rollbackToSavepoint(ledgerSp);
      this.inventoryService.rollbackToSavepoint(invSp);
    };

    if (quote.missingInputBuyoutGold > 0) {
      const buyoutTx = this._settlementBridge.settleMonetaryMutation({
        actorId,
        counterpartyId: contract.partnerPowerId,
        kind: 'trade_buy',
        deltaGp: -quote.missingInputBuyoutGold,
        reason: `Supply-chain raw input buyout for ${contract.id}`,
      });
      if (!buyoutTx.ok) {
        rollbackSc();
        return { ok: false, reason: 'INSUFFICIENT_GOLD_FOR_RAW_INPUTS', code: buyoutTx.code };
      }
    }

    for (const st of quote.inputStatus) {
      let remainingNeed = st.quantity;
      const fromPrimary = Math.min(st.ownedPrimary || 0, remainingNeed);
      if (fromPrimary > 0) {
        this.removeItemFromParty(st.itemId, fromPrimary, { actorId });
        remainingNeed -= fromPrimary;
      }
      if (remainingNeed > 0 && st.matchedAltId && st.ownedAlt > 0) {
        const fromAlt = Math.min(st.ownedAlt, remainingNeed);
        this.removeItemFromParty(st.matchedAltId, fromAlt, { actorId });
      }
    }

    const grossPlusBonuses =
      quote.grossBeforeTariff + quote.guildRankPremiumGold + quote.spatialFreshnessBonusGold + quote.safeDefenseBonusGold;
    const grossTx = this._settlementBridge.settleMonetaryMutation({
      actorId,
      counterpartyId: contract.destinationPowerId,
      kind: 'trade_sell',
      deltaGp: grossPlusBonuses,
      reason: `Supply-chain gross delivery payout for ${contract.id}`,
    });
    if (!grossTx.ok) {
      rollbackSc();
      return { ok: false, reason: grossTx.reason, code: grossTx.code };
    }

    if (quote.effectiveTariffDeduction > 0) {
      const tariffTx = this._settlementBridge.settleMonetaryMutation({
        actorId,
        counterpartyId: contract.destinationPowerId,
        kind: 'tax_tariff',
        deltaGp: -quote.effectiveTariffDeduction,
        reason: `Cross-polity customs tariff on ${contract.id}`,
      });
      if (!tariffTx.ok) {
        rollbackSc();
        return { ok: false, reason: tariffTx.reason, code: tariffTx.code };
      }
    }

    const netDeltaGold = quote.netPayoutGold - quote.missingInputBuyoutGold;

    const primaryDip = this.adjustFifteenPowerStanding(
      contract.destinationPowerId,
      contract.primaryStandingGain,
      `交付跨邦精制产业链契约 ${contract.titleZh}`
    );
    const partnerDip = this.adjustFifteenPowerStanding(
      contract.partnerPowerId,
      contract.partnerStandingGain,
      `跨邦产业链联运分红 ${contract.titleZh}`
    );

    let linkedDiplomaticResolution = null;
    if (
      contract.linkedDiplomaticEventId &&
      this.factionSimulator &&
      typeof this.factionSimulator.resolveIsekaiCrisisOrEcologyDiplomaticEvent === 'function'
    ) {
      linkedDiplomaticResolution = this.factionSimulator.resolveIsekaiCrisisOrEcologyDiplomaticEvent(
        contract.linkedDiplomaticEventId,
        { reason: `产业链贯通促成：${contract.titleZh}` }
      );
    }

    const guildOutcome = this.awardGuildPoints(
      contract.rewardGuildPoints,
      `完成跨系统精制产业链远销 ${contract.titleZh}`
    );

    const ledgerEntry = {
      dayCount: this.dayCount,
      type: 'value_added_supply_chain',
      contractId: contract.id,
      titleZh: contract.titleZh,
      refinedProductId: contract.refinedProduct.id,
      cargoWeightKg: contract.cargoWeightKg,
      carrierMode: quote.carrierMode,
      guildRankCode: quote.guildRankCode,
      seasonId: quote.seasonId,
      grossBeforeTariff: quote.grossBeforeTariff,
      guildRankPremiumGold: quote.guildRankPremiumGold,
      tariffDeduction: quote.effectiveTariffDeduction,
      tariffSavedGold: quote.tariffSavedGold,
      netPayoutGold: quote.netPayoutGold,
      netProfitGold: netDeltaGold
    };
    this.tradeLedger.push(ledgerEntry);

    return {
      ok: true,
      contractId: contract.id,
      titleZh: contract.titleZh,
      refinedProduct: { ...contract.refinedProduct },
      carrierMode: quote.carrierMode,
      carrierLabelZh: quote.carrierLabelZh,
      quote,
      netPayoutGold: quote.netPayoutGold,
      netProfitGold: netDeltaGold,
      remainingPartyGold: this._settlementBridge.getBalanceGp(actorId),
      diplomacyOutcomes: [primaryDip, partnerDip],
      linkedDiplomaticResolution,
      guildOutcome,
      messageZh: `【${quote.carrierLabelZh}】满载 ${contract.cargoWeightKg}kg【${contract.refinedProduct.nameZh}】跨邦远销告捷：入账 ${quote.netPayoutGold} 金镑（净利 +${netDeltaGold} 金镑，盟契与${quote.guildRankPlateNameZh}省税 ${quote.tariffSavedGold} 金镑，铭牌溢价 +${quote.guildRankPremiumGold} 金镑）！`
    };
  }

  craftAndDispatchSupplyChainContract(contractId, options = {}) {
    return this.executeValueAddedSupplyChainContract(contractId, options);
  }

  // --------------------------------------------------------------------------
  // Full Save / Load Serialization (`serialize()` / `deserialize(data)`)
  // --------------------------------------------------------------------------

  serialize() {
    const marketsSerialized = {};
    for (const [mId, state] of this.marketsState.entries()) {
      marketsSerialized[mId] = {
        goldReserve: state.goldReserve,
        featuredItemIds: [...state.featuredItemIds],
        currentSettlementId: state.currentSettlementId,
        worldPos: { ...state.worldPos },
        haggleState: { ...state.haggleState },
        stock: Array.from(state.stock.entries()).map(([, entry]) => ({ ...entry })),
        pressure: Object.fromEntries(state.pressure.entries())
      };
    }

    return {
      version: 'v7_regional_trade_1.0',
      worldSeed: this.worldSeed,
      dayCount: this.dayCount,
      gold: this.gold,
      guildPoints: this.guildPoints,
      inventory: Object.fromEntries(this.inventory.entries()),
      customItems: Object.fromEntries(this.customItems.entries()),
      completedQuestIds: Array.from(this.completedQuestIds),
      localFactionStandings: Object.fromEntries(this.localFactionStandings.entries()),
      activeMarketNewsIds: this.activeMarketNews.map((ev) => ev.id),
      markets: marketsSerialized,
      activeContracts: Array.from(this.activeContracts.values()).map((c) => ({
        ...c,
        currentPos: { ...c.currentPos }
      })),
      completedContracts: [...this.completedContracts],
      contractSeq: this.contractSeq,
      tradeLedger: this.tradeLedger.slice(-120),
      wave8SlowLifeDelegation: this._wave8SlowLifeDelegation
        ? JSON.parse(JSON.stringify(this._wave8SlowLifeDelegation))
        : null
    };
  }

  deserialize(data = {}) {
    if (!data || typeof data !== 'object') return this;

    if (typeof data.worldSeed === 'string') this.worldSeed = data.worldSeed;
    if (typeof data.dayCount === 'number') this.dayCount = Math.max(1, Math.floor(data.dayCount));
    this.roller = new DiceRoller(`${this.worldSeed}_day_${this.dayCount}`);

    if (typeof data.gold === 'number') {
      this.gold = Math.max(0, Math.floor(data.gold));
    }
    if (typeof data.guildPoints === 'number') {
      this.guildPoints = Math.max(0, Math.floor(data.guildPoints));
    }

    if (data.customItems && typeof data.customItems === 'object') {
      this.customItems.clear();
      for (const [id, obj] of Object.entries(data.customItems)) {
        this.customItems.set(id, { ...obj });
      }
    }

    if (data.inventory && typeof data.inventory === 'object') {
      const entries = [];
      for (const [id, qty] of Object.entries(data.inventory)) {
        const n = Math.floor(Number(qty) || 0);
        if (n > 0) entries.push({ id, quantity: n });
      }
      this.inventoryService.ensureActor(this.actorId, entries);
      this._syncLegacyInventoryMirror();
    }

    if (Array.isArray(data.completedQuestIds)) {
      this.completedQuestIds = new Set(data.completedQuestIds);
    }

    if (data.localFactionStandings && typeof data.localFactionStandings === 'object') {
      this.localFactionStandings.clear();
      for (const [fId, val] of Object.entries(data.localFactionStandings)) {
        this.localFactionStandings.set(fId, Number(val) || 0);
      }
    }

    if (Array.isArray(data.activeMarketNewsIds) && data.activeMarketNewsIds.length > 0) {
      this.activeMarketNews = MARKET_NEWS_EVENTS.filter((ev) => data.activeMarketNewsIds.includes(ev.id));
    }

    if (data.markets && typeof data.markets === 'object') {
      for (const [mId, savedM] of Object.entries(data.markets)) {
        const liveState = this.marketsState.get(mId);
        if (!liveState || !savedM) continue;

        if (typeof savedM.goldReserve === 'number') liveState.goldReserve = savedM.goldReserve;
        if (Array.isArray(savedM.featuredItemIds)) liveState.featuredItemIds = [...savedM.featuredItemIds];
        if (typeof savedM.currentSettlementId === 'string') liveState.currentSettlementId = savedM.currentSettlementId;
        if (savedM.worldPos && typeof savedM.worldPos === 'object') {
          liveState.worldPos = { ...liveState.worldPos, ...savedM.worldPos };
        }
        if (savedM.haggleState && typeof savedM.haggleState === 'object') {
          liveState.haggleState = { ...liveState.haggleState };
        }
        if (Array.isArray(savedM.stock)) {
          liveState.stock.clear();
          for (const entry of savedM.stock) {
            if (entry && entry.itemId) {
              liveState.stock.set(entry.itemId, { ...entry });
            }
          }
        }
        if (savedM.pressure && typeof savedM.pressure === 'object') {
          liveState.pressure.clear();
          for (const [itemId, pObj] of Object.entries(savedM.pressure)) {
            liveState.pressure.set(itemId, {
              netBought: Number(pObj?.netBought || 0),
              netSold: Number(pObj?.netSold || 0)
            });
          }
        }
      }
    }

    if (Array.isArray(data.activeContracts)) {
      this.activeContracts.clear();
      for (const ac of data.activeContracts) {
        if (ac && ac.instanceId) {
          this.activeContracts.set(ac.instanceId, {
            ...ac,
            currentPos: { ...(ac.currentPos || {}) }
          });
        }
      }
    }

    if (Array.isArray(data.completedContracts)) {
      this.completedContracts = [...data.completedContracts];
    }
    if (typeof data.contractSeq === 'number') {
      this.contractSeq = Math.max(1, Math.floor(data.contractSeq));
    }
    if (Array.isArray(data.tradeLedger)) {
      this.tradeLedger = [...data.tradeLedger];
    }
    if (data.wave8SlowLifeDelegation && typeof data.wave8SlowLifeDelegation === 'object') {
      this._wave8SlowLifeDelegation = JSON.parse(JSON.stringify(data.wave8SlowLifeDelegation));
    }

    return this;
  }

  static fromSerialized(data, options = {}) {
    const instance = new RegionalTradeAndCaravanSystem(options);
    return instance.deserialize(data);
  }
}

/* ============================================================================
 * Wave 8 (W8-B6-10): Cross-City Artisan & Farm Caravan Delegation Contracts
 * and Peaceful Slow-Life T4 Heirloom Masterwork Unlock Closed Loop
 * ========================================================================== */

export const CARAVAN_DELEGATION_CONTRACTS_CATALOG = Object.freeze({
  deleg_morningstar_wheat_ale: Object.freeze({
    id: 'deleg_morningstar_wheat_ale',
    titleZh: '晨辉春麦精酿托管契',
    originMarketId: 'market_windswept_farmstead',
    destinationMarketId: 'market_ravencrown_royal_chamber',
    polityId: 'kingdom_morningstar',
    acceptedCargoCategories: Object.freeze(['crop', 'brew', 'bakery']),
    preferredCargoIds: Object.freeze([
      'c7_life_spring_gold_wheat_plot',
      'c7_tav_vernal_elderflower_brew',
      'c7_tav_walnut_rye_hearth_loaf',
    ]),
    requiredBatchUnits: 2,
    brokerageFeeGold: 15,
    transitDays: 2,
    basePayoutGold: 95,
    seasonalBonusSeason: 'spring',
    standingReward: 18,
    masteryXpReward: 32,
  }),
  deleg_whitebirch_orchard_brandy: Object.freeze({
    id: 'deleg_whitebirch_orchard_brandy',
    titleZh: '白桦果香陈酿托管契',
    originMarketId: 'market_emerald_grove',
    destinationMarketId: 'market_starfall_arcane_atelier',
    polityId: 'concord_emerald_bough',
    acceptedCargoCategories: Object.freeze(['orchard', 'brew', 'honey']),
    preferredCargoIds: Object.freeze([
      'c7_life_crisp_red_apple_tree',
      'c7_tav_autumn_apple_golden_cider',
      'c7_tav_orchard_brandy_decanter',
      'item_orchard_amber_royal_jelly',
    ]),
    requiredBatchUnits: 2,
    brokerageFeeGold: 20,
    transitDays: 3,
    basePayoutGold: 125,
    seasonalBonusSeason: 'autumn',
    standingReward: 22,
    masteryXpReward: 38,
  }),
  deleg_copperanvil_aged_cheese: Object.freeze({
    id: 'deleg_copperanvil_aged_cheese',
    titleZh: '铜砧陈年酪轮联运契',
    originMarketId: 'market_windswept_farmstead',
    destinationMarketId: 'market_copperanvil_mining_exchange',
    polityId: 'commonwealth_copperanvil',
    acceptedCargoCategories: Object.freeze(['dairy', 'charcuterie', 'fleece']),
    preferredCargoIds: Object.freeze([
      'c7_tav_wax_sealed_aged_cheese_wheel',
      'c7_tav_smoked_cured_ham_stand',
      'item_highland_cloud_fleece',
    ]),
    requiredBatchUnits: 2,
    brokerageFeeGold: 18,
    transitDays: 2,
    basePayoutGold: 112,
    seasonalBonusSeason: 'winter',
    standingReward: 20,
    masteryXpReward: 35,
  }),
  deleg_southbay_smoked_trout: Object.freeze({
    id: 'deleg_southbay_smoked_trout',
    titleZh: '南湾鲜熏溪鳟商驿契',
    originMarketId: 'market_mill_gorge_forge',
    destinationMarketId: 'market_greyhaven_seatrade',
    polityId: 'marches_ironthorn',
    acceptedCargoCategories: Object.freeze(['fish', 'tavern_dish', 'tea']),
    preferredCargoIds: Object.freeze([
      'c7_life_redspot_brook_trout',
      'c7_life_coldspring_taimen',
      'c7_tav_herb_seared_fish_fillet',
      'secret_rcp_coldspring_taimen_broth',
    ]),
    requiredBatchUnits: 2,
    brokerageFeeGold: 16,
    transitDays: 2,
    basePayoutGold: 108,
    seasonalBonusSeason: 'summer',
    standingReward: 20,
    masteryXpReward: 34,
  }),
});

export const CARAVAN_DELEGATION_CONTRACT_LIST = Object.freeze(
  Object.values(CARAVAN_DELEGATION_CONTRACTS_CATALOG)
);

export const WAVE8_T4_SLOW_LIFE_EXTRA_REWARD_DEFINITIONS = Object.freeze([
  Object.freeze({
    rewardId: 'rew_lif_t4_ancestral_drought_mother_grain',
    definitionVersion: 1,
    category: 'life_masterwork',
    subtype: 'heirloom_crop_strain',
    line: 'life',
    rarityTier: 4,
    defaultItemQuality: 'exquisite',
    provenanceClass: 'world_unique',
    familyId: 'fam_lif_ancestral_drought_grain',
    gameplayEffectId: 'eff_lif_all_season_drought_resilience',
    uniqueScope: 'world',
    binding: 'tradable',
    provenanceEligible: true,
    assetRefs: ['c7_life_spring_gold_wheat_plot'],
    balanceProfileId: 'bal_lif_t4_crop_mother',
    nameKey: 'reward.lif.ancestral_drought_mother_grain.name',
    nameZh: '耐旱古麦母株',
    nameEn: 'Ancestral Drought-Hardy Mother Grain',
    descriptionKey: 'reward.lif.ancestral_drought_mother_grain.desc',
    descriptionZh: '历经多代选育与跨城试种重现的传世耐旱古种母株，旱季稳产且子代保留血统铭刻。',
    descriptionEn: 'World-unique drought-hardy ancestral mother grain restored through patient breeding and regional trials.',
    lifeSpec: {
      lifeDomain: 'farming_breeding',
      productionConstraints: ['arable_plot_slots', 'seasonal_growth_days', 'grafting_compost_cost'],
      breedableOrCraftable: true,
      offspringInheritsWorldUnique: false,
      zeroCostInfiniteCopy: false,
    },
    powerBudget: { sustainedDpsUpliftPct: 0 },
  }),
  Object.freeze({
    rewardId: 'rew_lif_t4_century_orchard_cask_formula',
    definitionVersion: 1,
    category: 'life_masterwork',
    subtype: 'heirloom_brewing_formula',
    line: 'life',
    rarityTier: 4,
    defaultItemQuality: 'exquisite',
    provenanceClass: 'world_unique',
    familyId: 'fam_lif_century_orchard_cellar',
    gameplayEffectId: 'eff_lif_grand_banquet_vintage_toast',
    uniqueScope: 'world',
    binding: 'bind_on_learn',
    provenanceEligible: true,
    assetRefs: ['c7_tav_orchard_brandy_decanter'],
    balanceProfileId: 'bal_lif_t4_brewing_formula',
    nameKey: 'reward.lif.century_orchard_cask_formula.name',
    nameZh: '百岁果香陈酿方',
    nameEn: 'Century Orchard Cask Vintage Formula',
    descriptionKey: 'reward.lif.century_orchard_cask_formula.desc',
    descriptionZh: '汇集四国果园秋熟鲜果与橡木酒窖温控秘诀的传世陈酿配方，需当季果获与窖藏周期方可开坛。',
    descriptionEn: 'World-unique cellar aging formula requiring seasonal orchard harvests and full oak-cask maturation.',
    lifeSpec: {
      lifeDomain: 'brewing_tavern',
      productionConstraints: ['orchard_fruit_harvest', 'oak_cask_aging_days', 'patron_renown_gate'],
      breedableOrCraftable: true,
      offspringInheritsWorldUnique: false,
      zeroCostInfiniteCopy: false,
    },
    powerBudget: { sustainedDpsUpliftPct: 0 },
  }),
]);

export const SLOW_LIFE_REWARD_CATALOG = new RewardCatalog([
  ...DEFAULT_REWARD_DEFINITIONS,
  ...WAVE8_T4_SLOW_LIFE_EXTRA_REWARD_DEFINITIONS,
]);

export const T4_SLOW_LIFE_UNLOCK_RULES = Object.freeze([
  Object.freeze({
    rewardId: 'rew_lif_t4_ancestral_drought_mother_grain',
    requiredThreeStageHarvests: 1,
    requiredBredOffspring: 1,
    requiredCompletedDelegations: 1,
    requiredCivicStanding: 15,
    questFallbackNameZh: '四季选育与商驿试种大成',
    locationFallbackNameZh: '水车峡谷良种田庄',
  }),
  Object.freeze({
    rewardId: 'rew_app_t4_double_lined_travel_cloak',
    companionToolRewardId: 'rew_lif_t4_old_tailor_brass_shears',
    requiredRareLivestockCare: 1,
    requiredCompletedDelegations: 1,
    requiredCivicStanding: 18,
    questFallbackNameZh: '云绒远销与老裁缝传艺',
    locationFallbackNameZh: '白桦城织锦商馆',
  }),
  Object.freeze({
    rewardId: 'rew_lif_t4_century_orchard_cask_formula',
    requiredTavernWordOfMouth: 45,
    requiredCompletedDelegations: 1,
    requiredCivicStanding: 20,
    questFallbackNameZh: '百味酒肆口碑与果酿远航',
    locationFallbackNameZh: '晨辉城老橡木酒窖',
  }),
]);

function _ensureWave8DelegationState(tradeSys) {
  if (!tradeSys._wave8SlowLifeDelegation || typeof tradeSys._wave8SlowLifeDelegation !== 'object') {
    tradeSys._wave8SlowLifeDelegation = {
      delegationSeq: 1,
      activeDelegations: {},
      completedDelegations: [],
      slowLifeProgress: {
        threeStageHarvestCount: 0,
        bredOffspringCount: 0,
        rareLivestockCareCount: 0,
        tavernWordOfMouthScore: 0,
        completedBanquetCommissions: 0,
        completedDelegationsCount: 0,
        totalCivicStanding: 0,
        totalSlowLifeMasteryXp: 0,
      },
      claimedT4RewardReceiptsById: {},
    };
  }
  return tradeSys._wave8SlowLifeDelegation;
}

RegionalTradeAndCaravanSystem.prototype.getCaravanDelegationContracts =
  function getCaravanDelegationContracts() {
    return CARAVAN_DELEGATION_CONTRACT_LIST;
  };

/**
 * Consigns farmed crops, orchard fruits, livestock goods, or C7 tavern brews/dishes
 * to an autonomous cross-city merchant caravan (zero main-quest combat required).
 */
RegionalTradeAndCaravanSystem.prototype.delegateArtisanCaravanContract =
  function delegateArtisanCaravanContract(delegationContractId, options = {}) {
    const w8 = _ensureWave8DelegationState(this);
    const spec = CARAVAN_DELEGATION_CONTRACTS_CATALOG[delegationContractId];
    if (!spec) {
      return { ok: false, reason: 'unknown_delegation_contract', delegationContractId };
    }

    const externalCargo =
      options.cargoSupply && typeof options.cargoSupply === 'object' ? options.cargoSupply : null;
    const explicitCargoId =
      options.cargoItemId ||
      spec.preferredCargoIds.find((cid) => {
        const extQty = Number(externalCargo?.[cid] || 0);
        const partyQty = this.getPartyItemQuantity(cid);
        return extQty + partyQty >= spec.requiredBatchUnits;
      });

    if (!explicitCargoId) {
      return {
        ok: false,
        reason: 'insufficient_artisan_or_farm_cargo',
        preferredCargoIds: [...spec.preferredCargoIds],
        requiredUnits: spec.requiredBatchUnits,
        messageZh: `缺少可托管的农牧或手工业成品（需至少 ${spec.requiredBatchUnits} 份当季产出），禁止空车套利。`,
      };
    }

    const extAvail = Number(externalCargo?.[explicitCargoId] || 0);
    const partyAvail = this.getPartyItemQuantity(explicitCargoId);
    if (extAvail + partyAvail < spec.requiredBatchUnits) {
      return {
        ok: false,
        reason: 'insufficient_cargo_quantity',
        cargoItemId: explicitCargoId,
        requiredUnits: spec.requiredBatchUnits,
        availableUnits: extAvail + partyAvail,
      };
    }

    if (this.gold < spec.brokerageFeeGold) {
      return {
        ok: false,
        reason: 'insufficient_brokerage_fee_gold',
        requiredGold: spec.brokerageFeeGold,
        availableGold: this.gold,
      };
    }

    // Deduct brokerage fee via authoritative EconomyLedger bridge
    const instanceId = `deleg_inst_${w8.delegationSeq++}`;
    const feeRes = this._settlementBridge.settleMonetaryMutation({
      actorId: this.actorId,
      counterpartyId: spec.polityId,
      kind: 'craft_fee',
      deltaGp: -spec.brokerageFeeGold,
      allowZero: spec.brokerageFeeGold === 0,
      reason: `Caravan delegation brokerage fee: ${spec.id} (${instanceId})`,
    });
    if (!feeRes.ok) {
      return { ok: false, reason: 'brokerage_fee_settlement_failed', detail: feeRes };
    }

    // Consume consigned cargo units
    let remainingToDeduct = spec.requiredBatchUnits;
    if (externalCargo && extAvail > 0) {
      const takeExt = Math.min(extAvail, remainingToDeduct);
      externalCargo[explicitCargoId] -= takeExt;
      remainingToDeduct -= takeExt;
    }
    if (remainingToDeduct > 0) {
      this.removeItemFromParty(explicitCargoId, remainingToDeduct);
    }

    const record = {
      instanceId,
      contractId: spec.id,
      titleZh: spec.titleZh,
      polityId: spec.polityId,
      originMarketId: spec.originMarketId,
      destinationMarketId: spec.destinationMarketId,
      consignedCargoId: explicitCargoId,
      consignedUnits: spec.requiredBatchUnits,
      brokerageFeeGold: spec.brokerageFeeGold,
      departureDay: this.dayCount,
      arrivalDay: this.dayCount + spec.transitDays,
      seasonAtDeparture: this.getSeason(),
      status: 'in_transit',
    };

    w8.activeDelegations[instanceId] = record;
    return {
      ok: true,
      delegation: { ...record },
      goldRemaining: this.gold,
    };
  };

/**
 * Advances active delegated caravans across days and settles completed cross-city sales,
 * granting merchant profit, guild trade rank points, regional civic standing, and slow-life XP.
 */
RegionalTradeAndCaravanSystem.prototype.advanceAndSettleDelegatedCaravans =
  function advanceAndSettleDelegatedCaravans(daysToAdvance = 1, options = {}) {
    const w8 = _ensureWave8DelegationState(this);
    const step = Math.max(0, Math.floor(Number(daysToAdvance) || 0));
    if (step > 0) {
      this.onLongRest({ advanceDays: step });
    }

    const settled = [];
    for (const [instId, rec] of Object.entries(w8.activeDelegations)) {
      if (rec.status !== 'in_transit') continue;
      if (!options.forceSettleAll && this.dayCount < rec.arrivalDay) continue;

      const spec = CARAVAN_DELEGATION_CONTRACTS_CATALOG[rec.contractId];
      if (!spec) continue;

      const seasonalBonusMult =
        this.getSeason() === spec.seasonalBonusSeason || rec.seasonAtDeparture === spec.seasonalBonusSeason
          ? 1.2
          : 1.0;
      const rankMeta = this.getGuildRank();
      const rankBonusMult = 1 + Number(rankMeta?.sellBonus || 0) * 0.5;
      const payoutGold = Math.round(spec.basePayoutGold * seasonalBonusMult * rankBonusMult);

      const payRes = this._settlementBridge.settleMonetaryMutation({
        actorId: this.actorId,
        counterpartyId: spec.polityId,
        kind: 'quest_reward',
        deltaGp: payoutGold,
        allowZero: payoutGold === 0,
        reason: `Caravan delegation payout: ${spec.id} (${instId})`,
      });
      if (!payRes.ok) continue;

      rec.status = 'settled';
      rec.settledDay = this.dayCount;
      rec.payoutGold = payoutGold;
      rec.netProfitGold = payoutGold - rec.brokerageFeeGold;

      delete w8.activeDelegations[instId];
      w8.completedDelegations.push(rec);

      this.awardGuildPoints(65, `商队托管圆满结算：${spec.titleZh}`);
      this.adjustFifteenPowerStanding(spec.polityId, spec.standingReward, `商队特产供应：${spec.titleZh}`);
      const prevLocal = Number(this.localFactionStandings.get(spec.polityId) || 0);
      this.localFactionStandings.set(spec.polityId, prevLocal + spec.standingReward);

      w8.slowLifeProgress.completedDelegationsCount += 1;
      w8.slowLifeProgress.totalCivicStanding += spec.standingReward;
      w8.slowLifeProgress.totalSlowLifeMasteryXp += spec.masteryXpReward;

      settled.push({ ...rec });
    }

    return {
      ok: true,
      currentDay: this.dayCount,
      settledCount: settled.length,
      settledDelegations: settled,
      pendingCount: Object.keys(w8.activeDelegations).length,
      goldBalance: this.gold,
      slowLifeProgress: { ...w8.slowLifeProgress },
    };
  };

/**
 * Synchronizes slow-life progress from FarmingAndHusbandrySystem and FishingAndCookingManager
 * without requiring any combat or main-story war quests.
 */
RegionalTradeAndCaravanSystem.prototype.syncSlowLifeLoopState = function syncSlowLifeLoopState(
  sources = {}
) {
  const w8 = _ensureWave8DelegationState(this);
  const prog = w8.slowLifeProgress;

  if (sources.farmingSystem && typeof sources.farmingSystem.getWave8SlowLifeFarmingSnapshot === 'function') {
    const fSnap = sources.farmingSystem.getWave8SlowLifeFarmingSnapshot();
    prog.threeStageHarvestCount = Math.max(prog.threeStageHarvestCount, Number(fSnap.c7ThreeStageHarvestCount || 0));
    prog.bredOffspringCount = Math.max(prog.bredOffspringCount, Number(fSnap.bredOffspringCount || 0));
    prog.rareLivestockCareCount = Math.max(prog.rareLivestockCareCount, Number(fSnap.rareLivestockCareCount || 0));
  }

  const cookingTarget =
    sources.cookingManager && typeof sources.cookingManager.getTavernReputationSnapshot === 'function'
      ? sources.cookingManager
      : sources.cookingSystem && typeof sources.cookingSystem.getTavernReputationSnapshot === 'function'
        ? sources.cookingSystem
        : null;

  if (cookingTarget) {
    const tSnap = cookingTarget.getTavernReputationSnapshot();
    prog.tavernWordOfMouthScore = Math.max(prog.tavernWordOfMouthScore, Number(tSnap.wordOfMouthScore || 0));
    prog.completedBanquetCommissions = Math.max(
      prog.completedBanquetCommissions,
      Number(tSnap.completedBanquetCommissionIds?.length || 0)
    );
    prog.totalCivicStanding = Math.max(
      prog.totalCivicStanding,
      Number(tSnap.civicStandingEarned || 0) + prog.completedDelegationsCount * 18
    );
  }

  return { ...prog };
};

/**
 * Evaluates slow-life milestones and grants provenance-stamped T4 Life Masterwork rewards
 * (delivering into CharacterPassport.possessions.inventory or CharacterPassport.claimBox when full).
 */
RegionalTradeAndCaravanSystem.prototype.evaluateAndGrantT4SlowLifeMasterworks =
  function evaluateAndGrantT4SlowLifeMasterworks(context = {}) {
    const w8 = _ensureWave8DelegationState(this);
    if (context.farmingSystem || context.cookingManager || context.cookingSystem) {
      this.syncSlowLifeLoopState(context);
    }
    const prog = w8.slowLifeProgress;

    const originWorldId =
      context.worldId ||
      createIdentityId('world', { deterministicSeed: `slow_life_world:${this.worldSeed}` });
    const originWorldName = context.worldName || '长湾田园漫游界';
    const passport = context.passport || null;
    const recipientPassportId =
      passport?.passportId ||
      context.passportId ||
      createIdentityId('passport', { deterministicSeed: 'slow_life_artisan_passport' });
    const recipientDisplayName =
      passport?.identity?.name || context.ownerDisplayName || '田园匠师艾琳';
    const inventoryCapacity = Number(context.inventoryCapacity ?? 32);

    const newlyGranted = [];

    const mintAndDeliver = (rewardDef, rule) => {
      if (!rewardDef) return null;
      const check = validateRewardDefinition(rewardDef);
      if (!check.valid) {
        throw new Error(`Invalid T4 slow-life reward definition: ${rewardDef.rewardId}`);
      }
      if (w8.claimedT4RewardReceiptsById[rewardDef.rewardId]) {
        return {
          ...w8.claimedT4RewardReceiptsById[rewardDef.rewardId],
          idempotentReplay: true,
        };
      }

      const instanceId = createIdentityId('instance', {
        deterministicSeed: `t4_slow_life:${originWorldId}:${rewardDef.rewardId}:${recipientPassportId}`,
      });
      const encounterId = createIdentityId('encounter', {
        deterministicSeed: `enc_slow_life:${rewardDef.rewardId}`,
      });
      const receiptId = `rcpt_t4_life_${rewardDef.rewardId}_${this.dayCount}`;

      const provenance = buildProvenanceStamp({
        instanceId,
        definitionId: rewardDef.rewardId,
        itemDisplayName: rewardDef.nameZh,
        originWorldId,
        originWorldName,
        originWorldSeed: this.worldSeed,
        generatorVersion: 3,
        sourceEncounterId: encounterId,
        sourceQuestNameKey: rewardDef.nameKey,
        sourceQuestFallbackName: rule.questFallbackNameZh,
        sourceLocationKey: 'region.four_realms',
        sourceLocationFallbackName: rule.locationFallbackNameZh,
        firstOwnerPassportId: recipientPassportId,
        firstOwnerDisplayName: recipientDisplayName,
        creatorPassportId: recipientPassportId,
        creatorDisplayName: recipientDisplayName,
        acquiredGameDay: this.dayCount,
        trustDomain: context.trustDomain || 'personal',
        receiptId,
      });

      const portableItem = {
        id: rewardDef.rewardId,
        instanceId,
        definitionId: rewardDef.rewardId,
        nameZh: rewardDef.nameZh,
        quantity: 1,
        rarityTier: rewardDef.rarityTier,
        category: rewardDef.category,
        binding: rewardDef.binding,
        lifecycleState: 'OWNED',
        originTrustDomain: provenance.trustDomain,
        provenance,
      };

      let deliveryTarget = 'inventory';
      if (passport && passport.possessions && Array.isArray(passport.possessions.inventory)) {
        if (
          context.forceClaimBoxOverflow ||
          passport.possessions.inventory.length >= inventoryCapacity
        ) {
          deliveryTarget = 'claim_box';
          if (!Array.isArray(passport.claimBox)) passport.claimBox = [];
          passport.claimBox.push({
            claimEntryId: `claim_${instanceId}`,
            claimKey: `${originWorldId}::${rewardDef.rewardId}`,
            recipientPassportId,
            originWorldId,
            rewardDefinitionId: rewardDef.rewardId,
            category: rewardDef.category,
            itemInstance: portableItem,
            provenance,
            reason: context.forceClaimBoxOverflow ? 'cross_world_settlement' : 'inventory_full',
            status: 'pending',
            createdAtUtc: new Date().toISOString(),
            claimedAtUtc: null,
          });
        } else {
          passport.possessions.inventory.push(portableItem);
        }
        if (
          rewardDef.category === 'signature_appearance' &&
          passport.possessions.wardrobe &&
          Array.isArray(passport.possessions.wardrobe.unlockedAppearanceIds) &&
          !passport.possessions.wardrobe.unlockedAppearanceIds.includes(rewardDef.rewardId)
        ) {
          passport.possessions.wardrobe.unlockedAppearanceIds.push(rewardDef.rewardId);
        }
      }

      const receipt = {
        version: 1,
        receiptId,
        rewardId: rewardDef.rewardId,
        nameZh: rewardDef.nameZh,
        category: rewardDef.category,
        rarityTier: rewardDef.rarityTier,
        deliveryTarget,
        instanceId,
        portableItem,
        provenance,
        provenanceSummary: formatProvenanceSummary(provenance, { definition: rewardDef }),
        idempotentReplay: false,
      };

      w8.claimedT4RewardReceiptsById[rewardDef.rewardId] = receipt;
      newlyGranted.push(receipt);
      return receipt;
    };

    for (const rule of T4_SLOW_LIFE_UNLOCK_RULES) {
      if (
        rule.requiredThreeStageHarvests &&
        prog.threeStageHarvestCount < rule.requiredThreeStageHarvests
      ) {
        continue;
      }
      if (rule.requiredBredOffspring && prog.bredOffspringCount < rule.requiredBredOffspring) {
        continue;
      }
      if (
        rule.requiredRareLivestockCare &&
        prog.rareLivestockCareCount < rule.requiredRareLivestockCare
      ) {
        continue;
      }
      if (
        rule.requiredTavernWordOfMouth &&
        prog.tavernWordOfMouthScore < rule.requiredTavernWordOfMouth
      ) {
        continue;
      }
      if (
        rule.requiredCompletedDelegations &&
        prog.completedDelegationsCount < rule.requiredCompletedDelegations
      ) {
        continue;
      }
      if (rule.requiredCivicStanding && prog.totalCivicStanding < rule.requiredCivicStanding) {
        continue;
      }

      const mainDef = SLOW_LIFE_REWARD_CATALOG.get(rule.rewardId);
      mintAndDeliver(mainDef, rule);
      if (rule.companionToolRewardId) {
        const toolDef = SLOW_LIFE_REWARD_CATALOG.get(rule.companionToolRewardId);
        mintAndDeliver(toolDef, rule);
      }
    }

    return {
      ok: true,
      slowLifeProgress: { ...prog },
      newlyGranted,
      allClaimedT4Rewards: Object.values(w8.claimedT4RewardReceiptsById),
    };
  };

export const GLOBAL_REGIONAL_TRADE_SYSTEM = new RegionalTradeAndCaravanSystem();
export default RegionalTradeAndCaravanSystem;
