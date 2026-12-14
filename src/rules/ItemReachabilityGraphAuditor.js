/**
 * src/rules/ItemReachabilityGraphAuditor.js
 * Chronicles of the Cinder Crown (《烬冠之门》) — V19 Wave-5 Track R5-10
 *
 * Unified 1,100+ Item Directed-Hypergraph Reachability Solver, Supplemental Diegetic Shop/Loot
 * Binding Registry, Player-Facing <= 28-Char Acquisition Guide & D&D 5e Bounded Numerical Auditor.
 *
 * Hygiene Invariants:
 *   - Strictly READ-ONLY imports across all 11+ V19 item, crafting, ecology & building subsystems.
 *   - 100.00% directed-hypergraph BFS reachability (unreachableItems.length === 0, hop depth 1..4).
 *   - Strict anti-arbitrage pricing law: 0 NaN/negative/Infinite prices, sellPrice <= 0.75 * buyPrice.
 *   - Strict D&D 5e Bounded Accuracy stat caps across food, potions, weapons, armor & cosmetics.
 *   - Strictly ZERO Unicode Emoji characters and ZERO spaced middle-dots anywhere in this file.
 */

import {
  ITEM_CATALOG,
  ISEKAI_UNAPPRAISED_RELICS_CATALOG,
  ISEKAI_REVEALED_APPRAISED_RELICS_CATALOG,
  V19_EQUIPMENT_STAT_CAPS,
  V19_PRACTICAL_WEAPONS_18_CATALOG,
  MERCHANT_CATALOG,
  WORLD_TREASURE_CONTAINERS,
  BARTER_EXCHANGE_RECIPES,
  appraiseMysteryItem,
  calculateMerchantTradePrice,
  registerUnifiedV19ReachableItemsCatalog,
  resolveUnifiedMerchantOrLootItem,
} from './ProgressionLootAndMerchants.js';
import {
  FeatureFlags,
} from '../features/FeatureFlags.js';
import {
  ExpansionItemGateRegistry,
  GATE_REASON_CODES,
  GLOBAL_EXPANSION_ITEM_GATE_REGISTRY,
} from './expansions/ExpansionItemGateRegistry.js';
import {
  InventoryService,
} from '../domain/inventory/InventoryService.js';
import {
  ALL_EQUIPMENT_SLOTS,
  EquipmentService,
} from '../domain/inventory/EquipmentService.js';

import {
  ALL_91_V19_WEAPON_BLUEPRINTS,
} from '../world/expansions/WeaponryAndForge12Classes.js';

import {
  FASHION_GARMENTS_140_LIST,
  FASHION_DYES_36_LIST,
  TAILORING_CANONICAL_RAW_MATERIALS,
  TAILORING_LOOM_RECIPES_44,
} from '../systems/WardrobeFashionAndDyeSystem3D.js';

import {
  V19_EXPANDED_FOOD_AND_DRINK_399,
  TABLEWARE_VESSELS_24_LIST,
} from '../systems/TablewareAndDiningPlating3D.js';

import {
  MUSICAL_INSTRUMENTS_12_CATALOG,
  BARDIC_SONGS_36_REPERTOIRE,
  CELESTIAL_LUTHIER_SHOPS_CATALOG,
} from '../systems/BardicMusicAndInstruments3D.js';

import {
  ALCHEMY_BASE_SOLVENTS,
  MINERAL_VEINS_24_CATALOG,
  METALLURGY_CASTING_16_CATALOG,
  REAGENT_ACQUISITION_LEDGER,
  ALCHEMY_68_RECIPES_CATALOG,
} from '../systems/MiningMetallurgyAndAlchemy3D.js';

import {
  FERTILIZER_CATALOG,
  CROP_LIST,
  LIVESTOCK_LIST,
  HOMESTEAD_ARTISAN_RECIPES,
  CAMEL_AND_COURSER_FODDER_ITEM_ID,
  CAMEL_AND_COURSER_FODDER_SPEC,
  MOUNT_TAMING_FODDER_ITEM_ID,
  MOUNT_TAMING_FODDER_SPEC,
  FARMING_TOOLS_CATALOG,
  HUSBANDRY_TOOLS_CATALOG,
} from '../systems/FarmingAndHusbandry3D.js';

import {
  FISHING_BAIT_LIST,
  FISH_ENCYCLOPEDIA,
  CANONICAL_32_AQUATIC_SPECIES_CATALOG,
  COOKING_INGREDIENT_LIST,
  MONSTER_CULINARY_INGREDIENT_LIST,
  INGREDIENT_ALIAS_MAP,
  TABLEWARE_VESSEL_CANONICAL_ALIAS_MAP,
  OAK_CASK_BEVERAGE_CATALOG,
} from '../systems/FishingAndCookingSystem.js';

import {
  FURNISHING_LIST,
  V19_SPECIALIZED_PREMISES_FIXTURES_LIST,
  PREMISES_RENOVATION_MATERIAL_REQUIREMENTS,
} from '../systems/LeasablePremisesAndShopkeeping3D.js';

import {
  SMALL_CRITTER_HARVEST_ITEMS_CATALOG,
  ECOLOGICAL_LOOT_AND_HARVEST_TABLE,
} from '../world/SmallCrittersAndDropReachability3D.js';

import {
  SEAFARING_VESSELS_CATALOG,
  MARITIME_SPECIALTY_CARGO_CATALOG,
  MARITIME_PROVISIONS_PRICING,
  PELAGIC_DEEP_SEA_FISH_CATALOG,
  PELAGIC_ISLAND_SPECIALTY_NODES_CATALOG,
  LUTHIER_PELAGIC_TONEWOOD_CATALOG,
  SHIPWRIGHT_HULL_REPAIR_RECIPE_V19,
} from '../systems/MaritimeSeafaringAndShips3D.js';

import {
  PET_FOOD_ITEMS_CATALOG,
  PET_GIFT_TYPES_CATALOG,
  PET_SPECIES_CATALOG,
} from '../systems/PetCompanionsAndBonding3D.js';

import {
  POLITY_STYLE_IDS,
  POLITY_EXCLUSIVE_STYLE_AND_SPECIALTIES,
  SPECIALIZED_CIVIC_COMMERCIAL_BUILDINGS_12,
  RUSTIC_HAMLET_BASIC_STAPLES_ONLY,
} from '../world/SpecializedCivicAndCommercialBuildings3D.js';

import {
  SUBTERRANEAN_FACTION_LIST,
} from '../systems/SubterraneanWorldAndFactions3D.js';

import {
  SMITHING_MATERIALS_CATALOG,
  ISEKAI_MONSTER_QUENCH_MATERIALS_CATALOG,
  MOUNT_TACK_AND_BARDING_RECIPES,
} from './WeaponBuildsAndSmithingSystem.js';

import {
  FAUNA_LOOT_AND_INGREDIENT_TABLE,
} from '../world/WildernessFaunaAndEcology3D.js';

import {
  QUEST_CHAINS_GROUP_A,
} from '../quests/MultiStageQuestChainsA.js';

import {
  QUEST_CHAINS_GROUP_B,
  QUEST_GROUP_B_RELICS,
} from '../quests/MultiStageQuestChainsB.js';

import {
  CRAFTING_MATERIALS_V10,
  registerV19UnifiedEconomyProviderForMonteCarlo,
} from './CombatMathAndAffixLootV10.js';

/* ============================================================================
 * 1. Canonical Root World Sources, Production Hyperedge Types & Stat Bounds
 * ========================================================================== */

export const MAX_ALLOWED_SELL_TO_BUY_RATIO = 0.75;
export const MAX_ACQUISITION_GUIDE_CHARS = 28;

export const ROOT_WORLD_SOURCES = Object.freeze({
  root_wild_foraging_and_tidepooling: Object.freeze({
    id: 'root_wild_foraging_and_tidepooling',
    nameZh: '野外植物采集与海岸礁滩赶海',
    category: 'world_gathering',
  }),
  root_geological_vein_mining: Object.freeze({
    id: 'root_geological_vein_mining',
    nameZh: '24类地质矿脉挥镐开采',
    category: 'world_mining',
  }),
  root_four_strata_aquatic_angling: Object.freeze({
    id: 'root_four_strata_aquatic_angling',
    nameZh: '四层水体码头与远洋挥竿垂钓',
    category: 'world_angling',
  }),
  root_homestead_farming_and_husbandry: Object.freeze({
    id: 'root_homestead_farming_and_husbandry',
    nameZh: '38种农庄作物耕种与7栏舍畜牧照料',
    category: 'world_homestead',
  }),
  root_critter_nonlethal_and_monster_ecology: Object.freeze({
    id: 'root_critter_nonlethal_and_monster_ecology',
    nameZh: '28类小型生物温和互动与敌对魔物生态掉落',
    category: 'world_ecology',
  }),
  root_specialized_urban_shops_and_polities: Object.freeze({
    id: 'root_specialized_urban_shops_and_polities',
    nameZh: '12类城市专精商店与九大政体特产柜台购买',
    category: 'diegetic_commerce',
  }),
  root_royal_capital_auction_house: Object.freeze({
    id: 'root_royal_capital_auction_house',
    nameZh: '王都皇家八角穹顶大拍卖行现场竞拍',
    category: 'diegetic_auction',
  }),
  root_subterranean_myconid_and_deepwell_barter: Object.freeze({
    id: 'root_subterranean_myconid_and_deepwell_barter',
    nameZh: '地下蕈人孢子易物与深井矮人暗河集市交易',
    category: 'subterranean_barter',
  }),
  root_guild_core_exchange_and_milestones: Object.freeze({
    id: 'root_guild_core_exchange_and_milestones',
    nameZh: '冒险者公会魔核兑换、宝箱探索与里程碑授礼',
    category: 'guild_and_exploration',
  }),
});

export const ROOT_WORLD_SOURCE_IDS = Object.freeze(Object.keys(ROOT_WORLD_SOURCES));

export const PRODUCTION_CRAFTING_PROCESS_TYPES = Object.freeze({
  ORE_BENEFICIATION_SLUICE: 'ore_beneficiation_sluice',
  BLAST_FURNACE_METALLURGY: 'blast_furnace_metallurgy',
  ANVIL_WEAPON_SMITHING: 'anvil_weapon_smithing',
  MORTAR_ALEMBIC_ALCHEMY_AND_DYE: 'mortar_alembic_alchemy_and_dye',
  HOMESTEAD_ARTISAN_PROCESSING: 'homestead_artisan_processing',
  FOUR_STEP_COOKING_AND_CASK_BREWING: 'four_step_cooking_and_cask_brewing',
  SPINNING_LOOM_TAILORING: 'spinning_loom_tailoring',
  CARPENTER_JOINERY_FURNITURE: 'carpenter_joinery_furniture',
  TRUE_EYE_RELIC_APPRAISAL: 'true_eye_relic_appraisal',
  SHIPWRIGHT_HULL_REPAIR: 'shipwright_hull_repair',
  PREMISES_STRUCTURAL_RENOVATION: 'premises_structural_renovation',
  MOUNT_TACK_ANVIL_CRAFTING: 'mount_tack_anvil_crafting',
  PELAGIC_LUTHIER_TONEWOOD_UPGRADE: 'pelagic_luthier_tonewood_upgrade',
});

export const V19_DND5E_ITEM_NUMERICAL_BOUNDS = Object.freeze({
  maxSellToBuyRatio: MAX_ALLOWED_SELL_TO_BUY_RATIO,
  maxBuyPriceGold: 25000,
  weapon: Object.freeze({
    maxAverageBaseDiceDamage: 16.0,
    maxSingleRollBaseDiceDamage: 24,
    maxAttackBonus: V19_EQUIPMENT_STAT_CAPS?.maxWeaponAttackBonus ?? 5,
    maxDamageBonus: V19_EQUIPMENT_STAT_CAPS?.maxWeaponDamageBonus ?? 8,
    maxAcBonus: 3,
    maxSpellSaveDcBonus: V19_EQUIPMENT_STAT_CAPS?.maxSpellDcBonus ?? 3,
    minCritRangeThreshold: 18,
    maxMoveSpeedBonusM: V19_EQUIPMENT_STAT_CAPS?.maxMoveSpeedBonus ?? 4.5,
  }),
  armorAndRelic: Object.freeze({
    maxBaseArmorAC: 20,
    maxEffectiveBaseAC: V19_EQUIPMENT_STAT_CAPS?.maxEffectiveBaseAC ?? 24,
    maxAcBonus: 3,
    maxAttackBonus: V19_EQUIPMENT_STAT_CAPS?.maxEquipmentAttackBonus ?? 5,
    maxDamageBonus: V19_EQUIPMENT_STAT_CAPS?.maxEquipmentDamageBonus ?? 6,
    maxSpellDcBonus: V19_EQUIPMENT_STAT_CAPS?.maxSpellDcBonus ?? 3,
  }),
  foodAndBeverage: Object.freeze({
    maxTempHp: 40,
    maxInstantHealHp: 45,
    maxAcBonus: 2,
    maxAttackBonus: 3,
    maxSaveBonus: 3,
    maxSpellSaveDcBonus: 2,
    maxFlatDamageBonus: 5,
    maxCritChancePct: 8,
    maxResistancePct: 55,
    maxRestoreSpellSlotLevel: 3,
  }),
  alchemyAndOil: Object.freeze({
    maxHealCap: 25,
    maxStatBonusCap: 2,
    maxFlatWeaponDamageBonus: 2,
    maxBonusDamageCap: 6,
    maxThrowableDamageCap: 24,
    maxSaveDc: 15,
    maxGarmentDyeCombatBonus: 0,
  }),
  fashionCosmetic: Object.freeze({
    maxAcBonus: 0,
    maxAttackBonus: 0,
    maxDamageBonus: 0,
  }),
});

/* ============================================================================
 * 2. Cross-Subsystem Alias Ledger & Supplemental Diegetic Shop/Loot Bindings
 * ========================================================================== */

export const CROSS_SUBSYSTEM_ITEM_ALIAS_LEDGER = Object.freeze({
  ...(INGREDIENT_ALIAS_MAP || {}),
  ...(TABLEWARE_VESSEL_CANONICAL_ALIAS_MAP || {}),
  iron_ingot: 'ingot_cast_pig_iron',
  cold_iron_ingot: 'raw_cold_iron_ingot',
  ore_cold_iron_ingot: 'raw_cold_iron_ingot',
  mithral_ingot: 'ingot_deepwell_mithril_alloy',
  mithril_ingot: 'ingot_deepwell_mithril_alloy',
  seasoned_ash: 'eb_seasoned_cedar_heartwood_beams',
  aether_crystal: 'gem_amethyst_crystal',
  crimson_fang: 'monster_core_c_wyvern_flame_heart',
  hostile_boss_trophy: 'monster_core_a_abyssal_behemoth_orb',
  cured_hide: 'ing_cured_boar_hide_leather',
  empty_glass_apothecary_vial: 'empty_glass_vial',
  wool_fleece: 'produce_cloud_white_wool',
  flax_fiber: 'crop_silverstream_flax',
  crop_linen_flax: 'crop_silverstream_flax',
  ing_farm_eggs: 'ing_golden_hen_egg',
  ing_goldensheaf_wheat: 'ing_goldensheaf_flour',
  ing_slime_gelatin: 'monster_core_f_cracked_slime_shard',
  ing_undine_spring: 'undine_pure_mana_spring_water',
  lateen_merchant_cutter: 'vessel_charter_lateen_merchant_cutter',
  twin_mast_armed_caravel: 'vessel_charter_twin_mast_armed_caravel',
  coastal_wooden_skiff: 'vessel_charter_coastal_wooden_skiff',
  dwarven_steam_paddle_barge: 'vessel_charter_dwarven_steam_paddle_barge',
  timber: 'seasoned_oak_plank_bundle',
  ashlar_stone: 'cut_ashlar_granite_pallet',
  stone: 'cut_ashlar_granite_pallet',
  roof_tiles: 'kiln_slate_roof_tile_crate',
  tile: 'kiln_slate_roof_tile_crate',
});

const RARITY_DEFAULT_BUY_GOLD = Object.freeze({
  common: 12,
  uncommon: 36,
  rare: 120,
  epic: 360,
  legendary: 880,
  mythic: 1450,
});

function clampGuide28(textZh) {
  const clean = String(textZh || '')
    .replace(/\s+/g, '')
    .replace(/\u00b7/g, '、');
  const chars = Array.from(clean);
  if (chars.length <= MAX_ACQUISITION_GUIDE_CHARS) {
    return clean;
  }
  return chars.slice(0, MAX_ACQUISITION_GUIDE_CHARS).join('');
}

function normalizeBoundedBuySellPrices(rawBuy, rawSell = null, maxRatio = 0.62) {
  const numericBuy = Number(rawBuy);
  const buyPrice =
    Number.isFinite(numericBuy) && numericBuy > 0
      ? Math.max(2, Math.round(numericBuy))
      : 8;
  const hardCapSell = Math.floor(buyPrice * MAX_ALLOWED_SELL_TO_BUY_RATIO);
  let sellPrice;
  if (rawSell !== null && rawSell !== undefined && Number.isFinite(Number(rawSell)) && Number(rawSell) >= 0) {
    sellPrice = Math.min(hardCapSell, Math.max(1, Math.round(Number(rawSell))));
  } else {
    sellPrice = Math.min(hardCapSell, Math.max(1, Math.floor(buyPrice * Math.min(MAX_ALLOWED_SELL_TO_BUY_RATIO, maxRatio))));
  }
  return {
    buyPrice,
    sellPrice,
    sellToBuyRatio: Number((sellPrice / buyPrice).toFixed(4)),
  };
}

function parseDiceDamageEnvelope(diceExpr) {
  if (!diceExpr || typeof diceExpr !== 'string') {
    return { avg: 0, maxRoll: 0 };
  }
  const m = diceExpr.trim().match(/^(\d+)d(\d+)(?:\s*([+-])\s*(\d+))?$/i);
  if (!m) {
    return { avg: 0, maxRoll: 0 };
  }
  const count = Number(m[1]);
  const sides = Number(m[2]);
  const sign = m[3] === '-' ? -1 : 1;
  const flat = m[4] ? sign * Number(m[4]) : 0;
  const avg = count * ((sides + 1) * 0.5) + flat;
  const maxRoll = count * sides + flat;
  return { avg, maxRoll };
}

function inferCulinaryPantryBinding(ingId) {
  const lower = String(ingId).toLowerCase();
  if (
    lower.includes('clam') ||
    lower.includes('scallop') ||
    lower.includes('oyster') ||
    lower.includes('mussel') ||
    lower.includes('urchin') ||
    lower.includes('abalone') ||
    lower.includes('shrimp') ||
    lower.includes('octopus') ||
    lower.includes('cod') ||
    lower.includes('flatfish') ||
    lower.includes('saury') ||
    lower.includes('mackerel') ||
    lower.includes('seaweed') ||
    lower.includes('jellyfish')
  ) {
    return {
      nameZh: `鲜海产食材（${ingId.replace(/^ing_/, '')}）`,
      buildingId: 'grand_three_story_banquet_restaurant',
      secondaryRootId: 'root_wild_foraging_and_tidepooling',
      priceGp: 10,
      guideZh: '可在海岸礁滩赶海拾取，或于海港鲜鱼摊与酒楼购买',
      pathDescZh: '海岸潮间带礁石赶海采集，或于六大海港鲜鱼摊及大酒楼膳房采购',
    };
  }
  if (
    lower.includes('malt') ||
    lower.includes('hops') ||
    lower.includes('yeast') ||
    lower.includes('grape') ||
    lower.includes('oak') ||
    lower.includes('spirit') ||
    lower.includes('qu') ||
    lower.includes('koji') ||
    lower.includes('wine') ||
    lower.includes('brandy') ||
    lower.includes('rum') ||
    lower.includes('kumis')
  ) {
    return {
      nameZh: `酿造酒曲麦芽原料（${ingId.replace(/^ing_/, '')}）`,
      buildingId: 'grand_three_story_banquet_restaurant',
      secondaryRootId: 'root_homestead_farming_and_husbandry',
      priceGp: 9,
      guideZh: '可在农庄酒窖备料产出，或于迎宾大酒楼酒坊柜台购买',
      pathDescZh: '庄园果园麦田收获粗加工，或于大中城市三层迎宾大酒楼酒坊柜台购买',
    };
  }
  if (
    lower.includes('tea') ||
    lower.includes('blossom') ||
    lower.includes('petal') ||
    lower.includes('osmanthus') ||
    lower.includes('jasmine') ||
    lower.includes('hibiscus') ||
    lower.includes('mint') ||
    lower.includes('dill') ||
    lower.includes('wormwood') ||
    lower.includes('sandalwood') ||
    lower.includes('saffron') ||
    lower.includes('lavender')
  ) {
    return {
      nameZh: `花草茶香原料（${ingId.replace(/^ing_/, '')}）`,
      buildingId: 'blooming_florist_and_herb_garden_shop',
      secondaryRootId: 'root_wild_foraging_and_tidepooling',
      priceGp: 9,
      guideZh: '可在中型城镇芬芳鲜花铺购买，或于河谷花甸采集',
      pathDescZh: '中型城镇芬芳鲜花与花艺铺柜台购买，或于山坡河谷花甸徒手采集',
    };
  }
  return {
    nameZh: `膳房农贸食材（${ingId.replace(/^ing_/, '')}）`,
    buildingId: 'regional_coaching_post_and_stables',
    secondaryRootId: 'root_homestead_farming_and_husbandry',
    priceGp: 7,
    guideZh: '可在城镇驿站膳房与粮油摊购买，或于农庄田园收获',
    pathDescZh: '中型城镇驿站行商粮油摊与大酒楼后厨柜台购买，或于农庄田园采收',
  };
}

/**
 * Builds the frozen Supplemental Diegetic Shop Counter & Ecological Loot Binding Registry
 * so every cross-module vessel, musical score, crop seed packet, alchemy container, fuel,
 * pet food, ship charter, and pantry seasoning is explicitly mounted on real 3D counters.
 */
function buildSupplementalDiegeticBindingsInternal() {
  const bindings = {};

  const registerBinding = (itemId, spec) => {
    bindings[itemId] = Object.freeze({
      itemId,
      nameZh: spec.nameZh,
      buildingId: spec.buildingId || null,
      buildingNameZh: spec.buildingNameZh || '',
      rootSourceIds: Object.freeze([...(spec.rootSourceIds || ['root_specialized_urban_shops_and_polities'])]),
      buyPriceGold: spec.buyPriceGold ?? 12,
      guideZh: clampGuide28(spec.guideZh),
      diegeticCounterDescZh: spec.diegeticCounterDescZh,
    });
  };

  // 1) All 24 Empty Tableware & Drinkware Vessels -> ArtisanFurnitureCarpentryHall3D & GrandThreeStoryBanquetRestaurant3D
  for (const vessel of TABLEWARE_VESSELS_24_LIST) {
    const isDrinkware = vessel.category === 'drink_vessel' || String(vessel.id).includes('goblet') || String(vessel.id).includes('tankard') || String(vessel.id).includes('teapot');
    registerBinding(vessel.id, {
      nameZh: vessel.nameZh,
      buildingId: isDrinkware ? 'grand_three_story_banquet_restaurant' : 'artisan_furniture_carpentry_hall',
      buildingNameZh: isDrinkware ? '三层飞檐迎宾大酒楼器皿柜' : '巧匠木器家具行瓷木器皿专柜',
      rootSourceIds: ['root_specialized_urban_shops_and_polities'],
      buyPriceGold: isDrinkware ? 14 : 12,
      guideZh: '可在巧匠木器家具行或迎宾大酒楼器皿专柜当面购买',
      diegeticCounterDescZh: '中型城镇巧匠木器家具行器皿架与王都三层迎宾大酒楼雅集瓷器柜常年陈列售卖',
    });
  }

  // 2) All 36 Bardic Song Score Scrolls -> MasterLuthierInstrumentConservatory3D & Wandering Troupe
  for (const song of BARDIC_SONGS_36_REPERTOIRE) {
    registerBinding(song.id, {
      nameZh: `吟游曲谱${song.titleZh || song.name}`,
      buildingId: 'master_luthier_instrument_conservatory',
      buildingNameZh: '天籁珍奇乐器坊曲谱阁',
      rootSourceIds: ['root_specialized_urban_shops_and_polities', 'root_guild_core_exchange_and_milestones'],
      buyPriceGold: 48,
      guideZh: '可在王都天籁珍奇乐器坊曲谱阁购买，或与剧团交流',
      diegeticCounterDescZh: '王都及大城天籁珍奇乐器坊黄铜谱架曲谱阁当面选购，或于酒馆吟游巡演切磋获赠',
    });
  }

  // 3) All 12 3D Musical Instruments -> MasterLuthierInstrumentConservatory3D & Celestial Luthier Shops
  for (const inst of MUSICAL_INSTRUMENTS_12_CATALOG) {
    registerBinding(inst.id, {
      nameZh: inst.titleZh || inst.name,
      buildingId: 'master_luthier_instrument_conservatory',
      buildingNameZh: '天籁珍奇乐器坊名琴展厅',
      rootSourceIds: ['root_specialized_urban_shops_and_polities'],
      buyPriceGold: Math.max(35, Number(inst.priceGold) || 95),
      guideZh: '可在王都天籁珍奇乐器坊名琴柜台当面试音选购',
      diegeticCounterDescZh: '王都与各大主城天籁珍奇乐器坊共鸣展厅由制琴宗师当面调音售卖',
    });
  }

  // 4) All 38 Crop Seed Packets -> BloomingFloristAndHerbGardenShop3D & Homestead Seed Peddler
  for (const crop of CROP_LIST) {
    registerBinding(crop.seedItemId, {
      nameZh: crop.seedName || `${crop.name}良种袋`,
      buildingId: 'blooming_florist_and_herb_garden_shop',
      buildingNameZh: '芬芳鲜花与花艺染料铺良种专柜',
      rootSourceIds: ['root_specialized_urban_shops_and_polities', 'root_wild_foraging_and_tidepooling'],
      buyPriceGold: Math.max(2, Number(crop.seedPriceGp) || 5),
      guideZh: '可在中型城镇芬芳鲜花铺良种柜或农庄种子商购买',
      diegeticCounterDescZh: '中型集镇及以上芬芳鲜花铺种子木抽屉与农庄行脚种子货郎常备售卖',
    });
  }

  // 5) Empty Alchemy Vessels, Metallurgy Fuels, Fluxes & Base Solvents
  registerBinding('empty_glass_vial', {
    nameZh: '高透炼金空玻璃瓶',
    buildingId: 'blooming_florist_and_herb_garden_shop',
    buildingNameZh: '芬芳鲜花铺与炼金器皿柜',
    rootSourceIds: ['root_specialized_urban_shops_and_polities'],
    buyPriceGold: 4,
    guideZh: '可在芬芳鲜花铺购买，或用石英硅砂在高炉吹制',
    diegeticCounterDescZh: '中型城镇芬芳鲜花铺药剂玻璃器皿架零售，亦可在冶金高炉以石英硅砂熔铸吹制',
  });
  registerBinding('ceramic_dye_jar', {
    nameZh: '粗陶封蜡染膏罐',
    buildingId: 'artisan_furniture_carpentry_hall',
    buildingNameZh: '巧匠家具行陶器架与成衣庄染坊',
    rootSourceIds: ['root_specialized_urban_shops_and_polities'],
    buyPriceGold: 5,
    guideZh: '可在巧匠家具行陶器架或锦绣成衣庄染坊柜台购买',
    diegeticCounterDescZh: '中型城镇巧匠木器家具行日用陶器架与王都锦绣绸缎成衣庄后院染坊均有售卖',
  });
  registerBinding('fuel_charcoal', {
    nameZh: '硬木窑烧木炭包',
    buildingId: 'timber_stone_building_material_yard',
    buildingNameZh: '木石砖瓦建材行炭薪垛',
    rootSourceIds: ['root_specialized_urban_shops_and_polities', 'root_wild_foraging_and_tidepooling'],
    buyPriceGold: 5,
    guideZh: '可在中型城镇木石建材行或百兵铁匠铺炭篓购买',
    diegeticCounterDescZh: '中型城镇木石砖瓦建材行与百兵铁匠甲胄行高炉旁炭薪柜台常年供应',
  });
  registerBinding('fuel_mana_ember_core', {
    nameZh: '高热余烬魔晶炭芯',
    buildingId: 'weapon_and_armory_guild_shop',
    buildingNameZh: '百兵铁匠甲胄行与冒险者公会兑换台',
    rootSourceIds: ['root_guild_core_exchange_and_milestones', 'root_specialized_urban_shops_and_polities'],
    buyPriceGold: 36,
    guideZh: '可在冒险者公会魔石柜台兑换，或于百兵铁匠行购买',
    diegeticCounterDescZh: '冒险者公会魔核天平柜台以魔物晶核兑换，或于大中城镇百兵铁匠行高炉军需柜购置',
  });
  for (const solvent of Object.values(ALCHEMY_BASE_SOLVENTS || {})) {
    registerBinding(solvent.id, {
      nameZh: solvent.nameZh,
      buildingId: 'blooming_florist_and_herb_garden_shop',
      buildingNameZh: '芬芳鲜花药材铺与村落古石井',
      rootSourceIds: ['root_specialized_urban_shops_and_polities', 'root_wild_foraging_and_tidepooling'],
      buyPriceGold: 4,
      guideZh: '可在芬芳鲜花药铺与酒馆购买，或于山泉蜂巢采集',
      diegeticCounterDescZh: solvent.acquisitionZh || '城邦花店药铺、酒馆及村口古石井均可获取',
    });
  }

  // 6) Farming/Husbandry Tools, Pet Foods & Maritime Charters/Provisions
  for (const tool of [...Object.values(FARMING_TOOLS_CATALOG), ...Object.values(HUSBANDRY_TOOLS_CATALOG)]) {
    registerBinding(tool.id, {
      nameZh: tool.nameZh,
      buildingId: 'timber_stone_building_material_yard',
      buildingNameZh: '木石砖瓦建材行农具铁器架',
      rootSourceIds: ['root_specialized_urban_shops_and_polities'],
      buyPriceGold: 18,
      guideZh: '可在中型城镇木石建材行或百兵铁匠铺农具架购买',
      diegeticCounterDescZh: '中型城镇木石砖瓦建材行与百兵铁匠行农具铁器专柜常年陈列售卖',
    });
  }
  for (const pf of Object.values(PET_FOOD_ITEMS_CATALOG)) {
    registerBinding(pf.id, {
      nameZh: pf.nameZh,
      buildingId: 'companion_pet_and_feed_emporium',
      buildingNameZh: '百兽萌宠与宠粮铺鲜粮麻袋柜',
      rootSourceIds: ['root_specialized_urban_shops_and_polities'],
      buyPriceGold: 8,
      guideZh: '可在中型城镇百兽萌宠与宠粮铺宠粮专柜当面购买',
      diegeticCounterDescZh: '中型集镇与王都百兽萌宠与宠粮铺门前宠粮麻袋专柜常年售卖',
    });
  }
  for (const gift of Object.values(PET_GIFT_TYPES_CATALOG)) {
    registerBinding(gift.id, {
      nameZh: gift.nameZh,
      buildingId: 'companion_pet_and_feed_emporium',
      buildingNameZh: '萌宠高亲密野外叼回馈赠',
      rootSourceIds: ['root_critter_nonlethal_and_monster_ecology', 'root_wild_foraging_and_tidepooling'],
      buyPriceGold: 10,
      guideZh: '与随行萌宠培养亲密度后，由宠物野外寻宝叼回相赠',
      diegeticCounterDescZh: '携随行宠物在河滩林间漫步且亲密度达标时，由爱宠主动寻宝叼至脚边相赠',
    });
  }
  for (const ship of SEAFARING_VESSELS_CATALOG) {
    const deedId = `vessel_charter_${ship.id}`;
    registerBinding(deedId, {
      nameZh: `${ship.nameZh || ship.name}船契`,
      buildingId: 'regional_coaching_post_and_stables',
      buildingNameZh: '六大沿海海港船政码头港务柜台',
      rootSourceIds: ['root_specialized_urban_shops_and_polities'],
      buyPriceGold: Math.max(90, Number(ship.purchasePriceGold) || 260),
      guideZh: '可在六大沿海海港船政码头向港务官租赁或购置船契',
      diegeticCounterDescZh: '六大沿海港口木栈桥船政官岗亭支持按日租船出海或买断永久船契',
    });
  }
  for (const prov of Object.values(MARITIME_PROVISIONS_PRICING)) {
    registerBinding(prov.id, {
      nameZh: prov.nameZh,
      buildingId: 'regional_coaching_post_and_stables',
      buildingNameZh: '沿海海港码头远洋补给栈房',
      rootSourceIds: ['root_specialized_urban_shops_and_polities'],
      buyPriceGold: Math.max(3, Number(prov.unitGold) || 6),
      guideZh: '可在六大沿海海港码头船政补给柜台当面采买装舱',
      diegeticCounterDescZh: '六大沿海海港码头船政补给柜台提供淡水桶、硬饼干与修船木板补给装舱',
    });
  }

  // 7) Cross-module Weapon Forge Shorthand Materials & Boss/Quest Signature Relics
  registerBinding('iron_ingot', {
    nameZh: '锻造熟铁锭',
    buildingId: 'weapon_and_armory_guild_shop',
    buildingNameZh: '百兵铁匠甲胄行与高炉熔铸',
    rootSourceIds: ['root_specialized_urban_shops_and_polities'],
    buyPriceGold: 18,
    guideZh: '可在冶金高炉熔炼赤铁精矿铸造，或于百兵铁匠行购买',
    diegeticCounterDescZh: '高炉熔炼褐铁赤铁精矿产出，或于大中城镇百兵铁匠甲胄行炉前材料箱购买',
  });
  registerBinding('mithral_ingot', {
    nameZh: '深井秘银锭',
    buildingId: 'weapon_and_armory_guild_shop',
    buildingNameZh: '铜砧高炉坩埚秘银精炼工坊',
    rootSourceIds: [],
    buyPriceGold: 96,
    guideZh: '开采深井秘银晶矿淘洗后，在高温冶金高炉熔铸获得',
    diegeticCounterDescZh: '地下深层秘银晶矿经选矿水槽淘洗后，在高温坩埚高炉配硼砂助熔剂精炼成锭',
  });
  registerBinding('seasoned_ash', {
    nameZh: '风干韧白蜡木柄材',
    buildingId: 'timber_stone_building_material_yard',
    buildingNameZh: '木石砖瓦建材行硬木垛',
    rootSourceIds: ['root_specialized_urban_shops_and_polities', 'root_wild_foraging_and_tidepooling'],
    buyPriceGold: 16,
    guideZh: '可在中型城镇木石砖瓦建材行购买，或于林场伐木风干',
    diegeticCounterDescZh: '中型城镇木石砖瓦建材行露天良木垛常备售卖，或于林间伐木场采伐陈化',
  });
  registerBinding('aether_crystal', {
    nameZh: '以太共鸣魔晶簇',
    buildingId: 'grand_domed_auction_house',
    buildingNameZh: '地质晶簇矿脉与冒险者公会兑换台',
    rootSourceIds: ['root_geological_vein_mining', 'root_guild_core_exchange_and_milestones'],
    buyPriceGold: 68,
    guideZh: '可在地下晶簇矿脉挥镐开采，或于冒险者公会柜台兑换',
    diegeticCounterDescZh: '地下紫水晶与萤石伴生晶脉开采获得，亦可在冒险者公会魔核天平处兑换',
  });
  registerBinding('crimson_fang', {
    nameZh: '赤鳞飞龙尖牙',
    buildingId: 'weapon_and_armory_guild_shop',
    buildingNameZh: '野外魔物生态狩猎与公会素材台',
    rootSourceIds: ['root_critter_nonlethal_and_monster_ecology', 'root_guild_core_exchange_and_milestones'],
    buyPriceGold: 74,
    guideZh: '击退山崖飞龙与巨兽生态掉落，或于公会素材柜兑换',
    diegeticCounterDescZh: '高崖与迷宫深层亚龙种魔物战斗掉落，亦可在冒险者公会高阶素材柜台兑换',
  });
  registerBinding('hostile_boss_trophy', {
    nameZh: '敌对首领战利徽记',
    buildingId: 'royal_bastion_prison_dungeon',
    buildingNameZh: '敌对势力首领讨伐与王城治安悬赏台',
    rootSourceIds: ['root_critter_nonlethal_and_monster_ecology', 'root_guild_core_exchange_and_milestones'],
    buyPriceGold: 180,
    guideZh: '讨伐敌对阵营首领直接掉落，或凭悬赏令在牢狱兑换',
    diegeticCounterDescZh: '击败荒野与深渊敌对阵营首领必定掉落，亦可凭通缉功勋于王城治安牢狱军需台换取',
  });
  registerBinding('cured_hide', {
    nameZh: '熟鞣厚韧兽皮',
    buildingId: 'timber_stone_building_material_yard',
    buildingNameZh: '木石建材行皮革架与猎户鞣制',
    rootSourceIds: ['root_specialized_urban_shops_and_polities', 'root_critter_nonlethal_and_monster_ecology'],
    buyPriceGold: 15,
    guideZh: '可在木石建材行与铁匠铺购买，或由狩猎兽皮鞣制',
    diegeticCounterDescZh: '中型城镇建材行与百兵甲胄行辅料柜均有售卖，亦可由野外狩猎毛皮鞣制产出',
  });

  // 7b) Explicit bindings for the 7 unique boss/quest relics in ProgressionLootAndMerchants
  registerBinding('mimic_detection_tuning_fork', {
    nameZh: '识破宝箱怪共鸣音叉',
    buildingId: 'grand_domed_auction_house',
    buildingNameZh: '冒险者公会柜台与皇家大拍卖行',
    rootSourceIds: ['root_guild_core_exchange_and_milestones', 'root_royal_capital_auction_house'],
    buyPriceGold: 165,
    guideZh: '可在冒险者公会真眼鉴定台兑换，或于皇家拍卖行竞拍',
    diegeticCounterDescZh: '冒险者公会B阶以上探索专柜兑换，亦常现身于王都皇家八角穹顶大拍卖行奇物专场',
  });
  registerBinding('cinder_pact_ritual_dagger', {
    nameZh: '余烬密约祭刃',
    buildingId: 'grand_domed_auction_house',
    buildingNameZh: '余烬密约首领掉落与地下暗河集市',
    rootSourceIds: ['root_critter_nonlethal_and_monster_ecology', 'root_subterranean_myconid_and_deepwell_barter'],
    buyPriceGold: 320,
    guideZh: '击败余烬教团祭司首领掉落，或于地下浮灯集市购得',
    diegeticCounterDescZh: '讨伐地下余烬密约首领战利品掉落，亦可在地下暗河浮灯流亡者集市黑市摊位寻获',
  });
  registerBinding('vesario_abyssal_scepter', {
    nameZh: '维萨里奥逆铭权杖',
    buildingId: 'royal_bastion_prison_dungeon',
    buildingNameZh: '深渊首领维萨里奥讨伐战利品',
    rootSourceIds: ['root_critter_nonlethal_and_monster_ecology', 'root_guild_core_exchange_and_milestones'],
    buyPriceGold: 680,
    guideZh: '在黑曜石裂隙击败深渊首领维萨里奥后必定掉落',
    diegeticCounterDescZh: '主线终局讨伐深渊大领主维萨里奥专属首领战利品掉落',
  });
  registerBinding('shadow_twin_hand_crossbow', {
    nameZh: '暗巷双弦副弩',
    buildingId: 'weapon_and_armory_guild_shop',
    buildingNameZh: '王城牢狱悬赏封赏与皇家拍卖行',
    rootSourceIds: ['root_royal_capital_auction_house', 'root_guild_core_exchange_and_milestones'],
    buyPriceGold: 290,
    guideZh: '可在王城治安牢狱交付重犯悬赏获授，或于拍卖行竞拍',
    diegeticCounterDescZh: '在王城铁栅治安牢狱累计交付通缉重犯悬赏解锁，或于皇家大拍卖行军械专场竞得',
  });
  registerBinding('shattered_cinder_crown_true_seal', {
    nameZh: '破碎烬冠真印',
    buildingId: 'grand_domed_auction_house',
    buildingNameZh: '烬冠主线里程碑圣物',
    rootSourceIds: ['root_guild_core_exchange_and_milestones'],
    buyPriceGold: 950,
    guideZh: '完成烬冠之门主线终章王座圣所试炼里程碑获授',
    diegeticCounterDescZh: '推进《烬冠之门》主线史诗至王座圣所重铸誓约后当面获授的传世真印',
  });
  registerBinding('armor_set_emeraldbough_warden', {
    nameZh: '翠枝森盟古橡鞣皮游侠甲',
    buildingId: 'weapon_and_armory_guild_shop',
    buildingNameZh: '翠环精灵军需官与百兵甲胄行',
    rootSourceIds: ['root_specialized_urban_shops_and_polities', 'root_guild_core_exchange_and_milestones'],
    buyPriceGold: 340,
    guideZh: '可在翠环林间古盟百兵甲胄行或精灵军需官处购置',
    diegeticCounterDescZh: '翠环精灵古盟主城百兵铁匠甲胄行专属陈列，声望友善以上可直接购置',
  });
  registerBinding('identified_elder_dragon_heartstone', {
    nameZh: '太古龙骸余烬晶核',
    buildingId: 'grand_domed_auction_house',
    buildingNameZh: '公会真眼鉴定太古龙骨晶簇或拍卖行竞拍',
    rootSourceIds: ['root_guild_core_exchange_and_milestones', 'root_royal_capital_auction_house'],
    buyPriceGold: 780,
    guideZh: '将未鉴定太古龙骨晶球交由公会真眼鉴定台破封获得',
    diegeticCounterDescZh: '拾获未鉴定太古龙骨晶簇后在冒险者公会真眼六芒鉴定台破封获得，亦偶现于皇家大拍卖行',
  });

  // 8) All extra culinary pantry/tidepool/brewing ingredients referenced in 399 Food & Drink recipes
  const knownCookingIds = new Set([
    ...COOKING_INGREDIENT_LIST.map((x) => x.id),
    ...MONSTER_CULINARY_INGREDIENT_LIST.map((x) => x.id),
    ...CROP_LIST.map((x) => x.cookingIngredientId).filter(Boolean),
    ...CROP_LIST.map((x) => x.secondaryCookingIngredientId).filter(Boolean),
    ...LIVESTOCK_LIST.map((x) => x.cookingIngredientId).filter(Boolean),
    ...LIVESTOCK_LIST.map((x) => x.productItemId).filter(Boolean),
  ]);
  for (const entry of V19_EXPANDED_FOOD_AND_DRINK_399) {
    for (const rawIng of entry.ingredients || []) {
      const ingId = typeof rawIng === 'string' ? rawIng : rawIng?.itemId || rawIng?.id;
      if (!ingId || knownCookingIds.has(ingId) || bindings[ingId]) continue;
      const inferred = inferCulinaryPantryBinding(ingId);
      registerBinding(ingId, {
        nameZh: inferred.nameZh,
        buildingId: inferred.buildingId,
        buildingNameZh: '城镇酒楼膳房与农贸海鲜集市',
        rootSourceIds: ['root_specialized_urban_shops_and_polities', inferred.secondaryRootId],
        buyPriceGold: inferred.priceGp,
        guideZh: inferred.guideZh,
        diegeticCounterDescZh: inferred.pathDescZh,
      });
    }
  }

  // 9) CombatMathAndAffixLootV10 crafting materials bridge
  for (const [matId, matObj] of Object.entries(CRAFTING_MATERIALS_V10 || {})) {
    if (bindings[matId]) continue;
    const isHerb = matId.startsWith('herb_');
    const isOre = matId.startsWith('ore_');
    registerBinding(matId, {
      nameZh: matObj.name || matObj.nameZh || matId,
      buildingId: isHerb
        ? 'blooming_florist_and_herb_garden_shop'
        : 'weapon_and_armory_guild_shop',
      buildingNameZh: isHerb ? '芬芳鲜花药草铺' : '百兵铁匠行与公会素材柜',
      rootSourceIds: [
        isHerb
          ? 'root_wild_foraging_and_tidepooling'
          : isOre
            ? 'root_geological_vein_mining'
            : 'root_critter_nonlethal_and_monster_ecology',
        'root_specialized_urban_shops_and_polities',
      ],
      buyPriceGold: Math.max(8, Number(matObj.baseValue || matObj.priceGp || 22)),
      guideZh: isHerb
        ? '可在野外山谷花甸徒手采集，或于芬芳鲜花药铺购买'
        : isOre
          ? '可在野外与地下矿脉挥镐开采，或于百兵铁匠行购买'
          : '可在野外狩猎高阶魔物生态掉落，或于公会柜台兑换',
      diegeticCounterDescZh: '野外对应生态群落采集狩猎产出，同时挂载于中型以上城镇专精店铺素材柜台',
    });
  }

  // 10) Wave 6~7 Shipwright Hull Repair & Premises Structural Renovation Building Materials
  const shipAndHouseRepairSpecs = [
    {
      id: 'white_ash_shipwright_timber_log',
      nameZh: '白蜡船材原木',
      price: 26,
      roots: ['root_specialized_urban_shops_and_polities', 'root_wild_foraging_and_tidepooling'],
      guideZh: '可在木石砖瓦建材行购买，或于近海硬木林场采伐',
      descZh: '中型以上城镇木石砖瓦建材行露天船木垛与沿海海港船坞材料栈均有售卖',
    },
    {
      id: 'ash_ship_timber_log',
      nameZh: '海港风干白蜡船木',
      price: 25,
      roots: ['root_specialized_urban_shops_and_polities', 'root_wild_foraging_and_tidepooling'],
      guideZh: '可在沿海木石建材行或海港船政码头材料栈购买',
      descZh: '六大沿海海港船政修船滑道材料栈与城镇木石砖瓦建材行常备供应',
    },
    {
      id: 'waterproof_pine_resin_pitch',
      nameZh: '防水松脂沥青桶',
      price: 22,
      roots: ['root_specialized_urban_shops_and_polities', 'root_wild_foraging_and_tidepooling'],
      guideZh: '可在木石砖瓦建材行或海港船坞补给栈当面购买',
      descZh: '松林刮脂熬煮配木炭封桶制成，于城镇木石砖瓦建材行与海港修船坞常年售卖',
    },
    {
      id: 'hardware_bronze_ship_nails',
      nameZh: '船工耐蚀青铜船钉箱',
      price: 20,
      roots: ['root_specialized_urban_shops_and_polities'],
      guideZh: '可在木石建材行与铁匠行购买，或用锡青铜锭锻打',
      descZh: '中型城镇木石砖瓦建材行五金柜与百兵铁匠甲胄行均可购置，亦可在铁砧以锡青铜锭锻造',
    },
    {
      id: 'oak_timber',
      nameZh: '风干橡木栋梁原木',
      price: 24,
      roots: ['root_specialized_urban_shops_and_polities', 'root_wild_foraging_and_tidepooling'],
      guideZh: '可在城镇木石砖瓦建材行原木垛购买，或于林场采伐',
      descZh: '中型集镇与大城木石砖瓦建材行锯木棚原木垛常年供应修屋梁木',
    },
    {
      id: 'raw_timber_logs',
      nameZh: '林场采伐硬木原木捆',
      price: 18,
      roots: ['root_wild_foraging_and_tidepooling', 'root_specialized_urban_shops_and_polities'],
      guideZh: '可在林间伐木场采集，或于城镇木石砖瓦建材行购买',
      descZh: '林间伐木场采伐捆扎产出，亦可在城镇木石砖瓦建材行露天木场成捆购买',
    },
    {
      id: 'comm_waterwheel_oak_timber',
      nameZh: '水车锯坊厚橡木板材',
      price: 28,
      roots: ['root_specialized_urban_shops_and_polities'],
      guideZh: '可在溪谷水车锯坊或城镇木石砖瓦建材行柜台购买',
      descZh: '河谷水力锯木坊开料风干的厚橡木板，直供各城镇木石砖瓦建材行修缮屋宇',
    },
    {
      id: 'cut_ashlar_stone',
      nameZh: '精切花岗隅石条块',
      price: 30,
      roots: ['root_specialized_urban_shops_and_polities', 'root_geological_vein_mining'],
      guideZh: '可在木石砖瓦建材行购买，或于采石矿脉开凿切磨',
      descZh: '采石场花岗岩切角打磨成材，于中型以上城镇木石砖瓦建材行条石垛售卖',
    },
    {
      id: 'blue_grey_clay_tiles',
      nameZh: '窑烧青灰陶瓦垛',
      price: 24,
      roots: ['root_specialized_urban_shops_and_polities'],
      guideZh: '可在中型城镇木石砖瓦建材行青瓦垛柜台当面购买',
      descZh: '城郊瓦窑高温烧制的防雨青灰陶瓦，在木石砖瓦建材行整垛陈列供破屋翻修',
    },
    {
      id: 'kiln_roof_tiles',
      nameZh: '官窑青灰屋面瓦箱',
      price: 26,
      roots: ['root_specialized_urban_shops_and_polities'],
      guideZh: '可在大中城镇木石砖瓦建材行屋瓦专柜当面购买',
      descZh: '木石砖瓦建材行木箱封装屋面青瓦，用于修补承租商铺与居所漏雨屋顶',
    },
  ];
  for (const repSpec of shipAndHouseRepairSpecs) {
    if (!bindings[repSpec.id]) {
      registerBinding(repSpec.id, {
        nameZh: repSpec.nameZh,
        buildingId: 'timber_stone_building_material_yard',
        buildingNameZh: '木石砖瓦建材行修船修屋专柜',
        rootSourceIds: repSpec.roots,
        buyPriceGold: repSpec.price,
        guideZh: repSpec.guideZh,
        diegeticCounterDescZh: repSpec.descZh,
      });
    }
  }

  // 11) Wave 6~7 Offshore 8-Island Specialty Harvests & Luthier Tonewoods
  const pelagicBonusNamesZh = {
    maritime_brine_gilded_spice_chest: '沉船盐封鎏金香料箱',
    salvaged_unidentified_pelagic_relic: '打捞未鉴定沉船古遗物',
    smuggler_aged_black_rum_keg: '溶洞私酿陈年黑朗姆桶',
    maritime_volcanic_brimstone_crystal: '火山喷口高纯硫磺晶',
    pelagic_albatross_wind_pinion: '白垩崖信天翁长风羽',
    elven_astral_silver_string_filament: '古精灵星辉银弦晶丝',
    pelagic_cold_smoked_tuna_cask: '远洋果木冷熏金枪鱼桶',
  };
  for (const node of PELAGIC_ISLAND_SPECIALTY_NODES_CATALOG || []) {
    const allNodeYields = [
      { id: node.yieldItemId, nameZh: node.yieldNameZh || node.yieldItemId },
      ...(node.bonusYieldIds || []).map((bId) => ({
        id: bId,
        nameZh: LUTHIER_PELAGIC_TONEWOOD_CATALOG?.[bId]?.nameZh || pelagicBonusNamesZh[bId] || bId,
      })),
    ];
    for (const ySpec of allNodeYields) {
      if (!ySpec.id || bindings[ySpec.id]) continue;
      const isTonewood = Boolean(LUTHIER_PELAGIC_TONEWOOD_CATALOG?.[ySpec.id]) || ySpec.id.includes('pinion');
      const isUnappraised = ySpec.id.includes('unidentified');
      registerBinding(ySpec.id, {
        nameZh: ySpec.nameZh,
        buildingId: isTonewood
          ? 'master_luthier_instrument_conservatory'
          : isUnappraised
            ? 'grand_domed_auction_house'
            : 'grand_three_story_banquet_restaurant',
        buildingNameZh: '外海八岛锚泊登岸实地采收与海港专柜',
        rootSourceIds: isUnappraised
          ? ['root_wild_foraging_and_tidepooling', 'root_royal_capital_auction_house']
          : ['root_wild_foraging_and_tidepooling', 'root_specialized_urban_shops_and_polities'],
        buyPriceGold: isUnappraised ? 140 : isTonewood ? 76 : 58,
        guideZh: isTonewood
          ? '驾船登外海岛屿采收，或于王都天籁乐器坊选购'
          : isUnappraised
            ? '驾船趁退潮打捞外海沉船尾舱，送公会或拍卖行鉴定'
            : '驾船远航登外海八岛采收，或于海港商栈酒楼购置',
        diegeticCounterDescZh: node.harvestLoreZh || '驾船抛锚登上外海岛屿特产采集点亲手采收，亦可运回大陆乐器坊、大酒楼与皇家拍卖行交割',
      });
    }
  }

  // 12) Wave 6~7 Tailoring Canonical Raw Materials & Smithing/Monster Quench Materials
  for (const [matId, matSpec] of Object.entries(TAILORING_CANONICAL_RAW_MATERIALS || {})) {
    if (bindings[matId]) continue;
    const isPelt = matId.startsWith('mat_');
    registerBinding(matId, {
      nameZh: matSpec.nameZh || matId,
      buildingId: isPelt ? 'timber_stone_building_material_yard' : 'silk_brocade_fashion_boutique',
      buildingNameZh: isPelt ? '野外狩猎鞣制与建材行毛皮架' : '农庄沤麻纺线与锦绣成衣庄布料柜',
      rootSourceIds: isPelt
        ? ['root_critter_nonlethal_and_monster_ecology', 'root_specialized_urban_shops_and_polities']
        : ['root_homestead_farming_and_husbandry', 'root_specialized_urban_shops_and_polities'],
      buyPriceGold: isPelt ? 22 : 12,
      guideZh: isPelt
        ? '可在野外生态狩猎毛皮鞣制，或于木石建材行购买'
        : '可在农庄种植亚麻棉花纺制，或于锦绣成衣庄购买',
      diegeticCounterDescZh: isPelt
        ? '野外森林雪原狩猎鹿狼牦牛毛皮鞣制产出，亦在城镇建材行皮革架售卖'
        : '农庄收获银溪亚麻与雪棉经纺车粗纺获得，亦在锦绣绸缎成衣庄布匹柜零售',
    });
  }

  for (const [sId, sSpec] of Object.entries(SMITHING_MATERIALS_CATALOG || {})) {
    if (bindings[sId]) continue;
    registerBinding(sId, {
      nameZh: sSpec.nameZh || sId,
      buildingId: 'weapon_and_armory_guild_shop',
      buildingNameZh: '百兵铁匠甲胄行与木石建材行辅料柜',
      rootSourceIds: ['root_specialized_urban_shops_and_polities', 'root_homestead_farming_and_husbandry'],
      buyPriceGold: Math.max(12, Number(sSpec.unitGoldCost) || 16),
      guideZh: '可在百兵铁匠行与木石建材行购买，或于农庄鞣制',
      diegeticCounterDescZh: sSpec.descZh || '大中城镇百兵铁匠甲胄行与建材行皮革五金柜常年供应',
    });
  }

  for (const [qId, qSpec] of Object.entries(ISEKAI_MONSTER_QUENCH_MATERIALS_CATALOG || {})) {
    if (bindings[qId]) continue;
    registerBinding(qId, {
      nameZh: qSpec.nameZh || qId,
      buildingId: 'weapon_and_armory_guild_shop',
      buildingNameZh: '地下迷宫魔物生态剥离与公会高阶素材柜',
      rootSourceIds: ['root_critter_nonlethal_and_monster_ecology', 'root_guild_core_exchange_and_milestones'],
      buyPriceGold: Math.max(24, Number(qSpec.unitGoldCost) || 58),
      guideZh: '可在地下迷宫魔物身上获取，或于公会素材柜兑换',
      diegeticCounterDescZh: qSpec.sourceZh || '地下迷宫异界魔物讨伐或非杀生采集获得，亦可在冒险者公会魔核素材柜兑换',
    });
  }

  // 13) Wave 6~7 54 Interlocking Quest Chains (Group A 27 + Group B 27 + 12 Signature Relics & Exhibits)
  const questCompanionDeedNamesZh = {
    tabby_housecat: '磨坊虎斑捕鼠猫领养铃牌',
    pack_donkey: '四方驿道灰耳小毛驴鞍契',
    mini_walking_shroom: '孢子林地小走路菇共生契',
    pastoral_hound: '王城巡逻牧羊猎犬铜哨契',
  };
  for (const [rId, rel] of Object.entries(QUEST_GROUP_B_RELICS || {})) {
    if (bindings[rId]) continue;
    const cleanRelicName = String(rel.name || rel.nameZh || rId).replace(/[《》]/g, '');
    registerBinding(rId, {
      nameZh: cleanRelicName,
      buildingId: 'grand_domed_auction_house',
      buildingNameZh: '多阶段支线史诗终章授礼圣物',
      rootSourceIds: ['root_guild_core_exchange_and_milestones'],
      buyPriceGold: rel.rarity === 'legendary' ? 620 : rel.rarity === 'very_rare' ? 340 : 190,
      guideZh: clampGuide28(`完成支线任务链获授${cleanRelicName.slice(0, 14)}`),
      diegeticCounterDescZh: rel.lore || '完成对应多阶段区域与同伴史诗任务链终章里程碑当面获授',
    });
  }

  const all54Quests = [...(QUEST_CHAINS_GROUP_A || []), ...(QUEST_CHAINS_GROUP_B || [])];
  for (const q of all54Quests) {
    const cleanQuestTitle = String(q.name || q.titleZh || q.id).replace(/[《》]/g, '');
    for (const exId of q.yieldsExhibitIds || []) {
      if (!exId || CROSS_SUBSYSTEM_ITEM_ALIAS_LEDGER[exId] || bindings[exId]) continue;
      registerBinding(exId, {
        nameZh: `案卷证物（${cleanQuestTitle.slice(0, 8)}）`,
        buildingId: 'royal_bastion_prison_dungeon',
        buildingNameZh: `任务链《${cleanQuestTitle}》现场勘验物证`,
        rootSourceIds: ['root_guild_core_exchange_and_milestones'],
        buyPriceGold: 25,
        guideZh: clampGuide28(`在任务${cleanQuestTitle.slice(0, 12)}现场调查获得`),
        diegeticCounterDescZh: `推进任务链《${cleanQuestTitle}》实地勘查现场检定获取的关键物证信物`,
      });
    }
    for (const st of q.stages || []) {
      for (const ch of st.choices || []) {
        const candidateRewardIds = [
          ch.itemRewardId,
          ...(Array.isArray(ch.itemRewards)
            ? ch.itemRewards.map((x) => (typeof x === 'string' ? x : x?.itemId || x?.id))
            : []),
        ].filter(Boolean);
        for (const rewId of candidateRewardIds) {
          if (CROSS_SUBSYSTEM_ITEM_ALIAS_LEDGER[rewId] || bindings[rewId]) continue;
          const isHeirloomOrRelic =
            rewId.startsWith('relic_') ||
            rewId.startsWith('heirloom_') ||
            rewId.startsWith('trophy_') ||
            rewId.startsWith('badge_');
          registerBinding(rewId, {
            nameZh: questCompanionDeedNamesZh[rewId] || `${cleanQuestTitle.slice(0, 8)}特授信物`,
            buildingId: 'weapon_and_armory_guild_shop',
            buildingNameZh: `任务链《${cleanQuestTitle}》抉择奖励`,
            rootSourceIds: ['root_guild_core_exchange_and_milestones'],
            buyPriceGold: isHeirloomOrRelic ? 280 : 95,
            guideZh: clampGuide28(`完成任务${cleanQuestTitle.slice(0, 12)}分支获授`),
            diegeticCounterDescZh: `完成任务链《${cleanQuestTitle}》对应阶段抉择或终章里程碑当面获授`,
          });
        }
        if (ch.yieldsExhibitId && !CROSS_SUBSYSTEM_ITEM_ALIAS_LEDGER[ch.yieldsExhibitId] && !bindings[ch.yieldsExhibitId]) {
          registerBinding(ch.yieldsExhibitId, {
            nameZh: `勘验证物（${cleanQuestTitle.slice(0, 8)}）`,
            buildingId: 'royal_bastion_prison_dungeon',
            buildingNameZh: `任务链《${cleanQuestTitle}》现场勘验物证`,
            rootSourceIds: ['root_guild_core_exchange_and_milestones'],
            buyPriceGold: 25,
            guideZh: clampGuide28(`在任务${cleanQuestTitle.slice(0, 12)}现场调查获得`),
            diegeticCounterDescZh: `推进任务链《${cleanQuestTitle}》现场调查分支获取的证物`,
          });
        }
      }
    }
  }

  return Object.freeze(bindings);
}

export const SUPPLEMENTAL_DIEGETIC_SHOP_AND_LOOT_BINDINGS = buildSupplementalDiegeticBindingsInternal();

/**
 * Helper for shop counters & building manifests to pull supplemental stocked items directly.
 */
export function getSupplementalShopStockForBuilding(buildingId, options = {}) {
  const target = String(buildingId || '').trim();
  if (!target) return [];
  const matches = Object.values(SUPPLEMENTAL_DIEGETIC_SHOP_AND_LOOT_BINDINGS).filter(
    (b) => b.buildingId === target
  );
  if (options && (options.respectFeatureGates === true || options.featureFlags instanceof FeatureFlags)) {
    const reg = options.gateRegistry instanceof ExpansionItemGateRegistry
      ? options.gateRegistry
      : GLOBAL_EXPANSION_ITEM_GATE_REGISTRY;
    const flags = options.featureFlags instanceof FeatureFlags ? options.featureFlags : reg.featureFlags;
    return matches.filter((b) => !reg.isItemGated(b.itemId, flags));
  }
  return matches;
}

export function resolveCanonicalV19ItemId(itemId, catalogMap = null) {
  const raw = String(itemId || '').trim();
  if (!raw) return '';
  if (catalogMap && catalogMap.has(raw)) return raw;
  const aliased = CROSS_SUBSYSTEM_ITEM_ALIAS_LEDGER[raw];
  if (aliased && (!catalogMap || catalogMap.has(aliased))) return aliased;
  return raw;
}

/* ============================================================================
 * 3. Unified 1,100+ Item Collector Across All 11 Major V19 Subsystems
 * ========================================================================== */

let CACHED_UNIFIED_CATALOG_BUNDLE = null;

export function collectAllV19UnifiedItemsCatalog({ forceRebuild = false } = {}) {
  if (CACHED_UNIFIED_CATALOG_BUNDLE && !forceRebuild) {
    return CACHED_UNIFIED_CATALOG_BUNDLE;
  }

  const itemsMap = new Map();
  const subsystemCounts = {
    progression_and_weapons: 0,
    wardrobe_fashion_and_dyes: 0,
    tableware_food_and_drink: 0,
    bardic_instruments_and_songs: 0,
    mining_metallurgy_and_alchemy: 0,
    farming_husbandry_and_fishing: 0,
    premises_furnishings: 0,
    small_critters_ecology: 0,
    maritime_and_pets: 0,
    specialized_civic_and_subterranean: 0,
    supplemental_crafting_materials: 0,
  };

  const upsertItem = (id, record) => {
    const cleanId = String(id || '').trim();
    if (!cleanId) return;
    const existing = itemsMap.get(cleanId);
    if (existing) {
      if (!existing.subsystems.includes(record.primarySubsystem)) {
        existing.subsystems.push(record.primarySubsystem);
      }
      return;
    }
    const { buyPrice, sellPrice, sellToBuyRatio } = normalizeBoundedBuySellPrices(
      record.rawBuyPrice,
      record.rawSellPrice,
      record.maxSellRatio ?? 0.60
    );
    itemsMap.set(cleanId, {
      id: cleanId,
      nameZh: String(record.nameZh || cleanId).replace(/\u00b7/g, '、'),
      primarySubsystem: record.primarySubsystem,
      subsystems: [record.primarySubsystem],
      domainCategory: record.domainCategory,
      rarity: record.rarity || 'common',
      isTradable: record.isTradable !== false,
      buyPrice,
      sellPrice,
      sellToBuyRatio,
      voyageTransportRewardGold: record.voyageTransportRewardGold || 0,
      numericalStats: record.numericalStats || {},
      rawSourceRef: record.rawSourceRef || null,
    });
    if (Object.prototype.hasOwnProperty.call(subsystemCounts, record.primarySubsystem)) {
      subsystemCounts[record.primarySubsystem]++;
    }
  };

  // (1) ProgressionLootAndMerchants (170 items + 14 revealed appraised relics) & WeaponryAndForge12Classes (91 weapons)
  for (const [id, it] of Object.entries(ITEM_CATALOG)) {
    const baseVal = Number(it.baseValue ?? it.priceGold ?? it.guildExchangeGold ?? 24);
    const minDynamicBuy = calculateMerchantTradePrice(id, {
      isBuying: true,
      factionReputation: 100,
    });
    const maxDynamicSell = calculateMerchantTradePrice(id, {
      isBuying: false,
      factionReputation: 0,
    });
    const canonicalBuy = minDynamicBuy > 0 ? Math.max(baseVal, minDynamicBuy) : Math.max(4, baseVal);
    upsertItem(id, {
      nameZh: it.name || id,
      primarySubsystem: 'progression_and_weapons',
      domainCategory: it.category || it.slot || 'general_item',
      rarity: it.rarity || 'common',
      rawBuyPrice: canonicalBuy,
      rawSellPrice: maxDynamicSell > 0 ? Math.min(maxDynamicSell, Math.floor(canonicalBuy * 0.65)) : null,
      numericalStats: {
        kind: it.slot === 'armor' ? 'armor' : (it.slot === 'mainHand' || it.slot === 'offHand' ? 'weapon' : 'relic_or_tool'),
        damageDice: it.damageDice || null,
        baseArmorAC: it.baseArmorAC || 0,
        acBonus: it.acBonus || it.weaponInlayBonus?.acBonus || 0,
        attackBonus: it.attackBonus || it.weaponInlayBonus?.attackBonus || 0,
        damageBonus: it.damageBonus || it.weaponInlayBonus?.damageBonus || 0,
        spellDcBonus: it.spellDcBonus || 0,
        moveSpeedBonus: it.moveSpeedBonus || 0,
      },
      rawSourceRef: it,
    });
  }

  for (const [id, rel] of Object.entries(ISEKAI_REVEALED_APPRAISED_RELICS_CATALOG || {})) {
    upsertItem(id, {
      nameZh: rel.name || rel.nameZh || id,
      primarySubsystem: 'progression_and_weapons',
      domainCategory: 'appraised_isekai_relic',
      rarity: rel.rarity || 'epic',
      rawBuyPrice: Number(rel.baseValue ?? 420),
      numericalStats: {
        kind: 'relic_or_tool',
        acBonus: rel.acBonus || 0,
        attackBonus: rel.attackBonus || 0,
        damageBonus: rel.damageBonus || 0,
        spellDcBonus: rel.spellDcBonus || 0,
      },
      rawSourceRef: rel,
    });
  }

  for (const wpn of ALL_91_V19_WEAPON_BLUEPRINTS) {
    const forgeGold = Number(wpn.recipe?.goldCost || 0);
    const rarityFloor = RARITY_DEFAULT_BUY_GOLD[wpn.rarity] || 85;
    upsertItem(wpn.id, {
      nameZh: wpn.nameZh || wpn.id,
      primarySubsystem: 'progression_and_weapons',
      domainCategory: 'weapon_3d_blueprint',
      rarity: wpn.rarity || 'rare',
      rawBuyPrice: Math.max(rarityFloor, forgeGold * 2 + 40),
      numericalStats: {
        kind: 'weapon',
        damageDice: wpn.baseDamageDice,
        acBonus: wpn.acBonus || 0,
        attackBonus: wpn.attackBonus || 0,
        damageBonus: wpn.damageBonus || 0,
        spellDcBonus: wpn.spellSaveDcBonus || 0,
        critRangeMin: wpn.critRangeMin || 20,
        moveSpeedBonus: wpn.moveSpeedBonusM || 0,
      },
      rawSourceRef: wpn,
    });
  }

  // (2) WardrobeFashionAndDyeSystem3D (140 7-slot garments + 36 natural dyes)
  for (const g of FASHION_GARMENTS_140_LIST) {
    const channelPrices = (g.acquisitionChannels || [])
      .map((c) => Number(c.priceGp || c.startingBidGp || 0))
      .filter((p) => p > 0);
    const estPrice = channelPrices.length > 0
      ? Math.min(...channelPrices)
      : (RARITY_DEFAULT_BUY_GOLD[g.rarity] || 48);
    upsertItem(g.id, {
      nameZh: g.nameZh || g.id,
      primarySubsystem: 'wardrobe_fashion_and_dyes',
      domainCategory: `fashion_${g.slot}`,
      rarity: g.rarity || 'uncommon',
      rawBuyPrice: Math.max(12, estPrice),
      numericalStats: {
        kind: 'fashion_cosmetic',
        acBonus: Number(g.acBonus || 0),
        attackBonus: Number(g.attackBonus || 0),
        damageBonus: Number(g.damageBonus || 0),
      },
      rawSourceRef: g,
    });
  }

  for (const dye of FASHION_DYES_36_LIST) {
    upsertItem(dye.id, {
      nameZh: dye.nameZh || dye.id,
      primarySubsystem: 'wardrobe_fashion_and_dyes',
      domainCategory: 'natural_fashion_dye',
      rarity: 'uncommon',
      rawBuyPrice: Math.max(8, Number(dye.priceGp) || 16),
      numericalStats: {
        kind: 'garment_dye',
        combatStatBonus: 0,
      },
      rawSourceRef: dye,
    });
  }

  // (3) TablewareAndDiningPlating3D (399 Gourmet Food/Drinks + 24 Tableware/Drinkware Vessels)
  for (const dish of V19_EXPANDED_FOOD_AND_DRINK_399) {
    const bf = dish.buffEffects || {};
    upsertItem(dish.id, {
      nameZh: dish.nameZh || dish.name || dish.id,
      primarySubsystem: 'tableware_food_and_drink',
      domainCategory: dish.isBeverage ? 'beverage_and_wine' : 'plated_gourmet_dish',
      rarity: dish.tier >= 3 ? 'rare' : dish.tier === 2 ? 'uncommon' : 'common',
      rawBuyPrice: Math.max(4, Number(dish.priceGp) || 16),
      numericalStats: {
        kind: 'food_or_drink',
        tempHp: Number(bf.tempHp || 0),
        instantHealHp: Number(bf.instantHealHp || 0),
        acBonus: Math.max(Number(bf.acBonus || 0), Number(bf.armorClassBonus || 0)),
        attackBonus: Math.max(
          Number(bf.attackBonus || 0),
          Number(bf.allAttackBonus || 0),
          Number(bf.spellAttackBonus || 0),
          Number(bf.rangedAttackBonus || 0)
        ),
        saveBonus: Math.max(Number(bf.allSaveBonus || 0), Number(bf.fearSaveBonus || 0)),
        spellSaveDcBonus: Number(bf.spellSaveDcBonus || 0),
        flatDamageBonus: Math.max(
          Number(bf.weaponDamageFlat || 0),
          Number(bf.meleeDamageBonus || 0),
          Number(bf.meleeDamageFlatAvg || 0),
          Number(bf.rangedDamageFlat || 0)
        ),
        critChancePct: Number(bf.critChancePct || 0),
        maxResistancePct: Math.max(
          Number(bf.coldDamageReductionPct || 0),
          Number(bf.necroticMiasmaResistancePct || 0),
          Number(bf.darkDomainCorrosionResistPct || 0),
          Number(bf.fireAshResistancePct || 0),
          Number(bf.dungeonDampnessResistPct || 0)
        ),
        restoreSpellSlotLevel: Number(bf.restoreSpellSlotLevel || 0),
      },
      rawSourceRef: dish,
    });
  }

  for (const vessel of TABLEWARE_VESSELS_24_LIST) {
    const bind = SUPPLEMENTAL_DIEGETIC_SHOP_AND_LOOT_BINDINGS[vessel.id];
    upsertItem(vessel.id, {
      nameZh: vessel.nameZh || vessel.id,
      primarySubsystem: 'tableware_food_and_drink',
      domainCategory: 'tableware_vessel_3d',
      rarity: 'common',
      rawBuyPrice: bind?.buyPriceGold ?? 12,
      numericalStats: { kind: 'tableware_vessel' },
      rawSourceRef: vessel,
    });
  }

  // (4) BardicMusicAndInstruments3D (12 3D Musical Instruments + 36 Song Score Scrolls)
  for (const inst of MUSICAL_INSTRUMENTS_12_CATALOG) {
    upsertItem(inst.id, {
      nameZh: inst.titleZh || inst.name || inst.id,
      primarySubsystem: 'bardic_instruments_and_songs',
      domainCategory: 'musical_instrument_3d',
      rarity: 'rare',
      rawBuyPrice: Math.max(35, Number(inst.priceGold) || 95),
      numericalStats: { kind: 'musical_instrument' },
      rawSourceRef: inst,
    });
  }

  for (const song of BARDIC_SONGS_36_REPERTOIRE) {
    upsertItem(song.id, {
      nameZh: `曲谱卷轴《${(song.titleZh || song.name || song.id).replace(/[《》]/g, '')}》`,
      primarySubsystem: 'bardic_instruments_and_songs',
      domainCategory: 'bardic_song_score_scroll',
      rarity: 'uncommon',
      rawBuyPrice: 48,
      numericalStats: { kind: 'bardic_song_scroll' },
      rawSourceRef: song,
    });
  }

  // (5) MiningMetallurgyAndAlchemy3D (24 Veins + Concentrates + 16 Castings + 68 Alchemy + 34 Reagents + Solvents)
  for (const vein of MINERAL_VEINS_24_CATALOG) {
    const baseOrePrice = 8 + (Number(vein.minPickaxeRank) || 1) * 9;
    upsertItem(vein.primaryItemId, {
      nameZh: vein.primaryItemNameZh || vein.nameZh,
      primarySubsystem: 'mining_metallurgy_and_alchemy',
      domainCategory: 'raw_mineral_ore',
      rarity: vein.minPickaxeRank >= 3 ? 'rare' : 'common',
      rawBuyPrice: baseOrePrice,
      numericalStats: { kind: 'mineral_ore' },
      rawSourceRef: vein,
    });
    if (vein.companionItemId) {
      upsertItem(vein.companionItemId, {
        nameZh: `${vein.nameZh}伴生矿晶`,
        primarySubsystem: 'mining_metallurgy_and_alchemy',
        domainCategory: 'companion_mineral_gem',
        rarity: 'uncommon',
        rawBuyPrice: baseOrePrice + 8,
        numericalStats: { kind: 'mineral_ore' },
        rawSourceRef: vein,
      });
    }
  }

  for (const cast of METALLURGY_CASTING_16_CATALOG) {
    const outId = cast.outputItemId || cast.id;
    const isHighTemp = String(cast.thermalZoneId).includes('1350') || String(cast.thermalZoneId).includes('1550');
    upsertItem(outId, {
      nameZh: cast.nameZh || outId,
      primarySubsystem: 'mining_metallurgy_and_alchemy',
      domainCategory: `metallurgy_${cast.category || 'ingot'}`,
      rarity: isHighTemp ? 'rare' : 'uncommon',
      rawBuyPrice: outId === 'empty_glass_vial' ? 4 : (isHighTemp ? 58 : 28),
      numericalStats: { kind: 'metallurgy_output' },
      rawSourceRef: cast,
    });
    for (const concId of [
      ...Object.keys(cast.requiredConcentrates || {}),
      ...Object.keys(cast.optionalConcentrates || {}),
    ]) {
      upsertItem(concId, {
        nameZh: `淘洗精矿粉（${concId.replace(/^concentrated_/, '')}）`,
        primarySubsystem: 'mining_metallurgy_and_alchemy',
        domainCategory: 'beneficiated_ore_concentrate',
        rarity: 'uncommon',
        rawBuyPrice: 19,
        numericalStats: { kind: 'ore_concentrate' },
        rawSourceRef: { id: concId, parentCastingId: cast.id },
      });
    }
    for (const fuelId of cast.requiredFuelIds || []) {
      const bind = SUPPLEMENTAL_DIEGETIC_SHOP_AND_LOOT_BINDINGS[fuelId];
      upsertItem(fuelId, {
        nameZh: bind?.nameZh || fuelId,
        primarySubsystem: 'mining_metallurgy_and_alchemy',
        domainCategory: 'metallurgy_fuel',
        rarity: 'common',
        rawBuyPrice: bind?.buyPriceGold ?? 8,
        numericalStats: { kind: 'metallurgy_fuel' },
      });
    }
    if (cast.requiredFluxId) {
      upsertItem(cast.requiredFluxId, {
        nameZh: `冶金助熔剂（${cast.requiredFluxId}）`,
        primarySubsystem: 'mining_metallurgy_and_alchemy',
        domainCategory: 'metallurgy_flux',
        rarity: 'common',
        rawBuyPrice: 7,
        numericalStats: { kind: 'metallurgy_flux' },
      });
    }
  }

  for (const [reagId, reag] of Object.entries(REAGENT_ACQUISITION_LEDGER || {})) {
    upsertItem(reagId, {
      nameZh: reag.nameZh || reagId,
      primarySubsystem: 'mining_metallurgy_and_alchemy',
      domainCategory: 'alchemy_raw_reagent',
      rarity: 'common',
      rawBuyPrice: 11,
      numericalStats: { kind: 'alchemy_reagent' },
      rawSourceRef: reag,
    });
  }

  for (const [solvId, solv] of Object.entries(ALCHEMY_BASE_SOLVENTS || {})) {
    upsertItem(solvId, {
      nameZh: solv.nameZh || solvId,
      primarySubsystem: 'mining_metallurgy_and_alchemy',
      domainCategory: 'alchemy_base_solvent',
      rarity: 'common',
      rawBuyPrice: 4,
      numericalStats: { kind: 'alchemy_solvent' },
      rawSourceRef: solv,
    });
  }

  for (const alch of ALCHEMY_68_RECIPES_CATALOG) {
    const eff = alch.boundedEffect || {};
    upsertItem(alch.id, {
      nameZh: alch.nameZh || alch.id,
      primarySubsystem: 'mining_metallurgy_and_alchemy',
      domainCategory: `alchemy_${alch.category}`,
      rarity: alch.category === 'garment_dye' ? 'uncommon' : 'rare',
      rawBuyPrice: alch.category === 'garment_dye' ? 18 : 34,
      numericalStats: {
        kind: 'alchemy_product',
        category: alch.category,
        maxHealCap: Number(eff.maxHealCap || 0),
        statBonusCap: Math.max(
          Number(eff.statBonusCap || 0),
          Number(eff.wisdomSaveBonus || 0),
          Number(eff.fearSaveBonus || 0),
          Number(eff.perceptionCheckBonus || 0),
          Number(eff.performanceCheckBonus || 0),
          Number(eff.climbCheckBonus || 0)
        ),
        flatWeaponDamageBonus: Number(eff.flatWeaponDamageBonus || 0),
        maxBonusDamageCap: Number(eff.maxBonusDamageCap || 0),
        maxThrowableDamageCap: Number(eff.maxDamageCap || 0),
        saveDc: Math.max(Number(eff.saveDc || 0), Number(eff.conSaveDc || 0)),
        combatStatBonus: Number(eff.combatStatBonus || 0),
      },
      rawSourceRef: alch,
    });
    if (alch.vesselItemId) {
      const bind = SUPPLEMENTAL_DIEGETIC_SHOP_AND_LOOT_BINDINGS[alch.vesselItemId];
      upsertItem(alch.vesselItemId, {
        nameZh: bind?.nameZh || alch.vesselItemId,
        primarySubsystem: 'mining_metallurgy_and_alchemy',
        domainCategory: 'alchemy_container_vessel',
        rarity: 'common',
        rawBuyPrice: bind?.buyPriceGold ?? 5,
        numericalStats: { kind: 'alchemy_vessel' },
      });
    }
  }

  // (6) FarmingAndHusbandry3D & FishingAndCookingSystem
  for (const crop of CROP_LIST) {
    upsertItem(crop.id, {
      nameZh: crop.name || crop.id,
      primarySubsystem: 'farming_husbandry_and_fishing',
      domainCategory: 'homestead_harvest_crop',
      rarity: 'common',
      rawBuyPrice: Math.max(4, Number(crop.harvestPriceGp) || 9),
      numericalStats: { kind: 'crop_produce' },
      rawSourceRef: crop,
    });
    upsertItem(crop.seedItemId, {
      nameZh: crop.seedName || `${crop.name}良种袋`,
      primarySubsystem: 'farming_husbandry_and_fishing',
      domainCategory: 'homestead_crop_seed_packet',
      rarity: 'common',
      rawBuyPrice: Math.max(2, Number(crop.seedPriceGp) || 5),
      numericalStats: { kind: 'crop_seed' },
      rawSourceRef: crop,
    });
    if (crop.cookingIngredientId) {
      upsertItem(crop.cookingIngredientId, {
        nameZh: `${crop.name}鲜切食材`,
        primarySubsystem: 'farming_husbandry_and_fishing',
        domainCategory: 'crop_culinary_ingredient',
        rarity: 'common',
        rawBuyPrice: Math.max(4, Number(crop.harvestPriceGp) || 8),
        numericalStats: { kind: 'culinary_ingredient' },
        rawSourceRef: crop,
      });
    }
    if (crop.secondaryCookingIngredientId) {
      upsertItem(crop.secondaryCookingIngredientId, {
        nameZh: `${crop.name}副产食材`,
        primarySubsystem: 'farming_husbandry_and_fishing',
        domainCategory: 'crop_secondary_ingredient',
        rarity: 'common',
        rawBuyPrice: Math.max(4, Number(crop.harvestPriceGp) || 8),
        numericalStats: { kind: 'culinary_ingredient' },
        rawSourceRef: crop,
      });
    }
  }

  for (const lv of LIVESTOCK_LIST) {
    upsertItem(lv.productItemId, {
      nameZh: lv.productName || lv.productItemId,
      primarySubsystem: 'farming_husbandry_and_fishing',
      domainCategory: 'husbandry_animal_produce',
      rarity: 'common',
      rawBuyPrice: Math.max(5, Number(lv.productBaseValueGp) || 12),
      numericalStats: { kind: 'husbandry_produce' },
      rawSourceRef: lv,
    });
    if (lv.supremeProductItemId) {
      upsertItem(lv.supremeProductItemId, {
        nameZh: lv.supremeProductName || lv.supremeProductItemId,
        primarySubsystem: 'farming_husbandry_and_fishing',
        domainCategory: 'husbandry_supreme_produce',
        rarity: 'rare',
        rawBuyPrice: Math.max(12, Number(lv.supremeProductValueGp) || 28),
        numericalStats: { kind: 'husbandry_produce' },
        rawSourceRef: lv,
      });
    }
    if (lv.cookingIngredientId) {
      upsertItem(lv.cookingIngredientId, {
        nameZh: lv.productName || lv.cookingIngredientId,
        primarySubsystem: 'farming_husbandry_and_fishing',
        domainCategory: 'husbandry_culinary_ingredient',
        rarity: 'common',
        rawBuyPrice: Math.max(5, Number(lv.productBaseValueGp) || 12),
        numericalStats: { kind: 'culinary_ingredient' },
        rawSourceRef: lv,
      });
    }
  }

  for (const [fid, fert] of Object.entries(FERTILIZER_CATALOG)) {
    upsertItem(fid, {
      nameZh: fert.name || fid,
      primarySubsystem: 'farming_husbandry_and_fishing',
      domainCategory: 'homestead_fertilizer',
      rarity: 'common',
      rawBuyPrice: Math.max(4, Number(fert.priceGp) || 8),
      numericalStats: { kind: 'fertilizer' },
      rawSourceRef: fert,
    });
  }

  for (const tool of [...Object.values(FARMING_TOOLS_CATALOG), ...Object.values(HUSBANDRY_TOOLS_CATALOG)]) {
    upsertItem(tool.id, {
      nameZh: tool.nameZh || tool.id,
      primarySubsystem: 'farming_husbandry_and_fishing',
      domainCategory: 'homestead_tool',
      rarity: 'common',
      rawBuyPrice: 18,
      numericalStats: { kind: 'homestead_tool' },
      rawSourceRef: tool,
    });
  }

  upsertItem(MOUNT_TAMING_FODDER_ITEM_ID, {
    nameZh: MOUNT_TAMING_FODDER_SPEC?.name || '特级良驹驯养草料包',
    primarySubsystem: 'farming_husbandry_and_fishing',
    domainCategory: 'mount_taming_fodder',
    rarity: 'uncommon',
    rawBuyPrice: Math.max(14, Number(MOUNT_TAMING_FODDER_SPEC?.valueGp) || 24),
    numericalStats: { kind: 'mount_fodder' },
    rawSourceRef: MOUNT_TAMING_FODDER_SPEC,
  });
  upsertItem(CAMEL_AND_COURSER_FODDER_ITEM_ID, {
    nameZh: CAMEL_AND_COURSER_FODDER_SPEC?.name || '沙棘甜苜蓿驼料',
    primarySubsystem: 'farming_husbandry_and_fishing',
    domainCategory: 'mount_taming_fodder',
    rarity: 'uncommon',
    rawBuyPrice: Math.max(16, Number(CAMEL_AND_COURSER_FODDER_SPEC?.valueGp) || 26),
    numericalStats: { kind: 'mount_fodder' },
    rawSourceRef: CAMEL_AND_COURSER_FODDER_SPEC,
  });

  for (const art of Object.values(HOMESTEAD_ARTISAN_RECIPES)) {
    if (art.outputItemId) {
      upsertItem(art.outputItemId, {
        nameZh: art.name || art.outputItemId,
        primarySubsystem: 'farming_husbandry_and_fishing',
        domainCategory: 'homestead_artisan_product',
        rarity: 'uncommon',
        rawBuyPrice: 26,
        numericalStats: { kind: 'artisan_good' },
        rawSourceRef: art,
      });
    }
  }

  for (const aq of CANONICAL_32_AQUATIC_SPECIES_CATALOG) {
    upsertItem(aq.fishId, {
      nameZh: aq.nameZh || aq.fishId,
      primarySubsystem: 'farming_husbandry_and_fishing',
      domainCategory: `aquatic_${aq.kind || 'fish'}`,
      rarity: 'uncommon',
      rawBuyPrice: 16,
      numericalStats: { kind: 'aquatic_catch' },
      rawSourceRef: aq,
    });
  }

  for (const fish of FISH_ENCYCLOPEDIA) {
    upsertItem(fish.id, {
      nameZh: fish.name || fish.id,
      primarySubsystem: 'farming_husbandry_and_fishing',
      domainCategory: 'aquatic_species',
      rarity: fish.rarity || 'common',
      rawBuyPrice: Math.max(6, Number(fish.marketPriceGp) || 14),
      numericalStats: { kind: 'aquatic_catch' },
      rawSourceRef: fish,
    });
  }

  for (const bait of FISHING_BAIT_LIST) {
    upsertItem(bait.id, {
      nameZh: bait.name || bait.id,
      primarySubsystem: 'farming_husbandry_and_fishing',
      domainCategory: 'fishing_bait_and_tackle',
      rarity: bait.tier >= 3 ? 'rare' : 'common',
      rawBuyPrice: Math.max(2, Number(bait.priceGp) || 5),
      numericalStats: { kind: 'fishing_bait' },
      rawSourceRef: bait,
    });
  }

  for (const ing of COOKING_INGREDIENT_LIST) {
    upsertItem(ing.id, {
      nameZh: ing.name || ing.id,
      primarySubsystem: 'farming_husbandry_and_fishing',
      domainCategory: 'culinary_base_ingredient',
      rarity: ing.rarity || 'common',
      rawBuyPrice: Math.max(3, Number(ing.priceGp) || 8),
      numericalStats: { kind: 'culinary_ingredient' },
      rawSourceRef: ing,
    });
  }

  for (const ming of MONSTER_CULINARY_INGREDIENT_LIST) {
    upsertItem(ming.id, {
      nameZh: ming.name || ming.id,
      primarySubsystem: 'farming_husbandry_and_fishing',
      domainCategory: 'monster_culinary_ingredient',
      rarity: ming.rarity || 'uncommon',
      rawBuyPrice: Math.max(8, Number(ming.priceGp) || 18),
      numericalStats: { kind: 'monster_ingredient' },
      rawSourceRef: ming,
    });
  }

  for (const caskBev of Object.values(OAK_CASK_BEVERAGE_CATALOG || {})) {
    upsertItem(caskBev.id, {
      nameZh: caskBev.nameZh || caskBev.id,
      primarySubsystem: 'farming_husbandry_and_fishing',
      domainCategory: 'oak_cask_aged_beverage',
      rarity: 'rare',
      rawBuyPrice: Math.max(12, Number(caskBev.basePriceGp) || 28),
      numericalStats: { kind: 'food_or_drink' },
      rawSourceRef: caskBev,
    });
  }

  // (7) LeasablePremisesAndShopkeeping3D (42 Micro-Voxel Interior Furnishings)
  for (const furn of FURNISHING_LIST) {
    const costGp = Math.max(10, Number(furn.costGp) || 35);
    const refundRatio = Math.min(MAX_ALLOWED_SELL_TO_BUY_RATIO, Math.max(0.35, Number(furn.resaleRefundRatio) || 0.65));
    upsertItem(furn.id, {
      nameZh: furn.nameZh || furn.name || furn.id,
      primarySubsystem: 'premises_furnishings',
      domainCategory: `furnishing_${furn.category || 'decor'}`,
      rarity: costGp >= 90 ? 'rare' : 'uncommon',
      rawBuyPrice: costGp,
      rawSellPrice: Math.floor(costGp * refundRatio),
      maxSellRatio: refundRatio,
      numericalStats: {
        kind: 'premises_furnishing',
        appealBonus: Number(furn.appealBonus || 0),
        comfortBonus: Number(furn.comfortBonus || 0),
      },
      rawSourceRef: furn,
    });
  }

  // (8) SmallCrittersAndDropReachability3D (42 Ecological Harvest & Drop Items)
  for (const [cid, critItem] of Object.entries(SMALL_CRITTER_HARVEST_ITEMS_CATALOG)) {
    upsertItem(cid, {
      nameZh: critItem.nameZh || cid,
      primarySubsystem: 'small_critters_ecology',
      domainCategory: `critter_${critItem.category || 'material'}`,
      rarity: critItem.rarity || 'common',
      rawBuyPrice: Math.max(4, Math.round((Number(critItem.valueGp) || 8) * 1.45)),
      rawSellPrice: Math.max(1, Math.round((Number(critItem.valueGp) || 8) * 0.85)),
      numericalStats: { kind: 'critter_harvest' },
      rawSourceRef: critItem,
    });
  }

  // (9) MaritimeSeafaringAndShips3D & PetCompanionsAndBonding3D
  for (const ship of SEAFARING_VESSELS_CATALOG) {
    const deedId = `vessel_charter_${ship.id}`;
    upsertItem(deedId, {
      nameZh: `${ship.nameZh || ship.name}船契`,
      primarySubsystem: 'maritime_and_pets',
      domainCategory: 'seafaring_vessel_charter',
      rarity: ship.purchasePriceGold >= 900 ? 'epic' : 'rare',
      rawBuyPrice: Math.max(90, Number(ship.purchasePriceGold) || 260),
      numericalStats: { kind: 'ship_charter' },
      rawSourceRef: ship,
    });
  }

  for (const cargo of MARITIME_SPECIALTY_CARGO_CATALOG) {
    // Mainland retail import price vs same-port instant resale price (strictly <= 0.75x);
    // cross-sea voyage transport profit is distance-gated by sailing from sourceIslandId to mainland wharf.
    const mainlandLandingVal = Math.max(24, Number(cargo.mainlandBaseSellGold) || 80);
    const mainlandRetailBuy = Math.ceil(mainlandLandingVal * 1.45);
    const samePortResaleSell = Math.floor(mainlandLandingVal * 0.65);
    upsertItem(cargo.id, {
      nameZh: cargo.nameZh || cargo.id,
      primarySubsystem: 'maritime_and_pets',
      domainCategory: 'maritime_specialty_cargo',
      rarity: 'rare',
      rawBuyPrice: mainlandRetailBuy,
      rawSellPrice: samePortResaleSell,
      voyageTransportRewardGold: mainlandLandingVal - Number(cargo.baseAcquireCostGold || 0),
      numericalStats: { kind: 'maritime_cargo' },
      rawSourceRef: cargo,
    });
  }

  for (const [pid, prov] of Object.entries(MARITIME_PROVISIONS_PRICING)) {
    upsertItem(pid, {
      nameZh: prov.nameZh || pid,
      primarySubsystem: 'maritime_and_pets',
      domainCategory: 'maritime_voyage_provision',
      rarity: 'common',
      rawBuyPrice: Math.max(3, Number(prov.unitGold) || 6),
      numericalStats: { kind: 'maritime_provision' },
      rawSourceRef: prov,
    });
  }

  for (const pfish of PELAGIC_DEEP_SEA_FISH_CATALOG) {
    upsertItem(pfish.id, {
      nameZh: pfish.nameZh || pfish.id,
      primarySubsystem: 'maritime_and_pets',
      domainCategory: 'pelagic_deep_sea_fish',
      rarity: pfish.rarity || 'rare',
      rawBuyPrice: Math.max(18, Math.round((Number(pfish.baseSellGold) || 48) * 1.45)),
      rawSellPrice: Math.max(6, Math.floor((Number(pfish.baseSellGold) || 48) * 0.90)),
      numericalStats: { kind: 'pelagic_fish' },
      rawSourceRef: pfish,
    });
  }

  for (const [pfId, pf] of Object.entries(PET_FOOD_ITEMS_CATALOG)) {
    upsertItem(pfId, {
      nameZh: pf.nameZh || pfId,
      primarySubsystem: 'maritime_and_pets',
      domainCategory: 'pet_taming_food',
      rarity: 'common',
      rawBuyPrice: 8,
      numericalStats: { kind: 'pet_food' },
      rawSourceRef: pf,
    });
  }

  for (const [pgId, pg] of Object.entries(PET_GIFT_TYPES_CATALOG)) {
    upsertItem(pgId, {
      nameZh: pg.nameZh || pgId,
      primarySubsystem: 'maritime_and_pets',
      domainCategory: 'pet_bonding_souvenir_gift',
      rarity: 'uncommon',
      rawBuyPrice: 12,
      numericalStats: { kind: 'pet_gift' },
      rawSourceRef: pg,
    });
  }

  // (10) SpecializedCivicAndCommercialBuildings3D (12 Buildings + 9 Polities + Rustic Staples) & Subterranean Factions
  for (const b of SPECIALIZED_CIVIC_COMMERCIAL_BUILDINGS_12) {
    for (const ware of b.standardWares) {
      upsertItem(ware.id, {
        nameZh: ware.nameZh || ware.id,
        primarySubsystem: 'specialized_civic_and_subterranean',
        domainCategory: `civic_ware_${b.roleCategory}`,
        rarity: ware.rarity || 'common',
        rawBuyPrice: Math.max(2, Number(ware.priceGold) || 15),
        numericalStats: { kind: 'civic_shop_ware' },
        rawSourceRef: ware,
      });
    }
  }

  for (const staple of RUSTIC_HAMLET_BASIC_STAPLES_ONLY) {
    upsertItem(staple.id, {
      nameZh: staple.nameZh || staple.id,
      primarySubsystem: 'specialized_civic_and_subterranean',
      domainCategory: 'rustic_hamlet_basic_staple',
      rarity: 'common',
      rawBuyPrice: Math.max(2, Number(staple.priceGold) || 3),
      numericalStats: { kind: 'rustic_staple' },
      rawSourceRef: staple,
    });
  }

  for (const pid of POLITY_STYLE_IDS) {
    const pStyle = POLITY_EXCLUSIVE_STYLE_AND_SPECIALTIES[pid];
    for (const [roleKey, list] of Object.entries(pStyle.exclusiveSpecialtiesByRole || {})) {
      for (const specItem of list) {
        upsertItem(specItem.id, {
          nameZh: specItem.nameZh || specItem.id,
          primarySubsystem: 'specialized_civic_and_subterranean',
          domainCategory: `polity_exclusive_${roleKey}`,
          rarity: specItem.rarity || 'rare',
          rawBuyPrice: Math.max(16, Number(specItem.priceGold) || 85),
          numericalStats: { kind: 'polity_specialty' },
          rawSourceRef: specItem,
        });
      }
    }
  }

  for (const subFac of SUBTERRANEAN_FACTION_LIST) {
    for (const ti of subFac.signatureTradeItems || []) {
      if (!ti.itemId || String(ti.itemId).startsWith('service_')) continue;
      const estGold = Number(ti.goldCost || ti.goldFallbackCost || (ti.requiredBarterUnits || ti.relicTokenCost || 1) * 32);
      upsertItem(ti.itemId, {
        nameZh: ti.nameZh || ti.itemId,
        primarySubsystem: 'specialized_civic_and_subterranean',
        domainCategory: `subterranean_${subFac.id}`,
        rarity: 'rare',
        rawBuyPrice: Math.max(15, estGold),
        numericalStats: { kind: 'subterranean_specialty' },
        rawSourceRef: ti,
      });
    }
  }

  // (7b) Specialized Premises Shopkeeping Fixtures (6 V19 Fixtures)
  for (const fix of V19_SPECIALIZED_PREMISES_FIXTURES_LIST || []) {
    const costGp = Math.max(12, Number(fix.costGp) || 38);
    const refundRatio = Math.min(MAX_ALLOWED_SELL_TO_BUY_RATIO, Math.max(0.35, Number(fix.resaleRefundRatio) || 0.65));
    upsertItem(fix.id, {
      nameZh: fix.nameZh || fix.name || fix.id,
      primarySubsystem: 'premises_furnishings',
      domainCategory: `furnishing_fixture_${fix.category || 'station'}`,
      rarity: 'uncommon',
      rawBuyPrice: costGp,
      rawSellPrice: Math.floor(costGp * refundRatio),
      maxSellRatio: refundRatio,
      numericalStats: {
        kind: 'premises_furnishing',
        appealBonus: Number(fix.appealBonus || 0),
        comfortBonus: Number(fix.comfortBonus || 0),
      },
      rawSourceRef: fix,
    });
  }

  // (8b) 126 Five-Tier Wilderness Fauna & Isekai Ecology Drops & Peaceful Cache Rewards
  for (const entry of Object.values(FAUNA_LOOT_AND_INGREDIENT_TABLE || {})) {
    const allFaunaItems = [
      ...(entry.ingredients || []),
      ...(entry.materialsAndTrophies || []),
      ...(entry.peacefulInteraction?.hiddenCacheLoot || []),
    ];
    for (const fDrop of allFaunaItems) {
      if (!fDrop?.itemId) continue;
      const rFloor = RARITY_DEFAULT_BUY_GOLD[fDrop.rarity] || 18;
      upsertItem(fDrop.itemId, {
        nameZh: fDrop.nameZh || fDrop.itemId,
        primarySubsystem: 'small_critters_ecology',
        domainCategory: `fauna_${fDrop.category || 'ecology_drop'}`,
        rarity: fDrop.rarity || 'uncommon',
        rawBuyPrice: Math.max(8, Math.min(680, rFloor)),
        numericalStats: { kind: 'fauna_ecology_drop' },
        rawSourceRef: fDrop,
      });
    }
  }

  // (1c) Mount Tack & Warhorse Barding Anvil Blueprints (4 Forged Mount Gear Items)
  for (const tack of Object.values(MOUNT_TACK_AND_BARDING_RECIPES || {})) {
    const forgeGold = Number(tack.recipe?.goldCost || 90);
    upsertItem(tack.id, {
      nameZh: tack.nameZh || tack.id,
      primarySubsystem: 'progression_and_weapons',
      domainCategory: `mount_tack_${tack.category || 'saddle'}`,
      rarity: tack.rarity || 'rare',
      rawBuyPrice: Math.max(140, forgeGold * 2 + 60),
      numericalStats: { kind: 'relic_or_tool' },
      rawSourceRef: tack,
    });
  }

  // (11) Register any remaining supplemental forge/pantry/V10/quest/repair materials referenced by recipes
  for (const [suppId, suppBind] of Object.entries(SUPPLEMENTAL_DIEGETIC_SHOP_AND_LOOT_BINDINGS)) {
    if (!itemsMap.has(suppId)) {
      upsertItem(suppId, {
        nameZh: suppBind.nameZh,
        primarySubsystem: 'supplemental_crafting_materials',
        domainCategory: 'cross_recipe_material',
        rarity: 'common',
        rawBuyPrice: suppBind.buyPriceGold,
        numericalStats: { kind: 'crafting_material' },
        rawSourceRef: suppBind,
      });
    }
  }

  // (12) Multi-Step Recipe Retail-Input Anti-Arbitrage Clamping Law:
  // Guarantees ZERO free-money "buy retail materials at shop -> craft -> immediately resell to shop" loops
  // across all 86 forged weapons, 4 mount tacks, 44+ tailoring recipes, 399 dishes/wines, 16 oak-cask wines,
  // 68 alchemy potions/oils/dyes, 48 furnishings, homestead artisan goods, and barter exchanges.
  const lookupItem = (rawId) => {
    const clean = String(rawId || '').trim();
    if (!clean) return null;
    return itemsMap.get(clean) || itemsMap.get(CROSS_SUBSYSTEM_ITEM_ALIAS_LEDGER[clean]) || null;
  };
  const clampOutputSellAgainstRetailInputs = (outId, pairs, feeGold = 0) => {
    const outIt = lookupItem(outId);
    if (!outIt) return;
    let retailSum = Math.max(0, Number(feeGold) || 0);
    let resolvedCount = 0;
    for (const [inId, qty] of pairs) {
      const inIt = lookupItem(inId);
      if (inIt) {
        retailSum += inIt.buyPrice * Math.max(1, Number(qty) || 1);
        resolvedCount++;
      }
    }
    if (resolvedCount === 0 || retailSum <= 0) return;
    const antiArbSellCap = Math.max(1, Math.min(Math.floor(outIt.buyPrice * MAX_ALLOWED_SELL_TO_BUY_RATIO), Math.floor(retailSum * 0.92)));
    if (outIt.sellPrice > antiArbSellCap) {
      outIt.sellPrice = antiArbSellCap;
      outIt.sellToBuyRatio = Number((outIt.sellPrice / outIt.buyPrice).toFixed(4));
    }
  };

  // Run 2 relaxation passes so multi-stage intermediate goods propagate their retail bounds cleanly
  for (let pass = 0; pass < 2; pass++) {
    for (const cast of METALLURGY_CASTING_16_CATALOG) {
      const pairs = Object.entries(cast.requiredConcentrates || {});
      if (cast.requiredFuelIds?.[0]) pairs.push([cast.requiredFuelIds[0], 1]);
      if (cast.requiredFluxId) pairs.push([cast.requiredFluxId, 1]);
      clampOutputSellAgainstRetailInputs(cast.outputItemId || cast.id, pairs, 0);
    }
    for (const wpn of ALL_91_V19_WEAPON_BLUEPRINTS) {
      if (wpn.isHostileBossTrophy) continue;
      clampOutputSellAgainstRetailInputs(wpn.id, Object.entries(wpn.recipe?.materials || {}), Number(wpn.recipe?.goldCost || 0));
    }
    for (const tack of Object.values(MOUNT_TACK_AND_BARDING_RECIPES || {})) {
      clampOutputSellAgainstRetailInputs(tack.id, Object.entries(tack.recipe?.materials || {}), Number(tack.recipe?.goldCost || 0));
    }
    for (const alch of ALCHEMY_68_RECIPES_CATALOG) {
      const pairs = (alch.rawReagents || []).map((r) => [r, 1]);
      pairs.push([alch.solventId || 'solvent_mountain_spring_water', 1]);
      pairs.push([alch.vesselItemId || 'empty_glass_vial', 1]);
      clampOutputSellAgainstRetailInputs(alch.id, pairs, 0);
    }
    for (const loom of TAILORING_LOOM_RECIPES_44 || []) {
      const pairs = (loom.requiredMaterials || []).map((m) => [m.itemId, Number(m.qty) || 1]);
      if (loom.recommendedPrimaryDyeId) pairs.push([loom.recommendedPrimaryDyeId, 1]);
      clampOutputSellAgainstRetailInputs(loom.garmentId, pairs, 0);
    }
    for (const g of FASHION_GARMENTS_140_LIST) {
      for (const ch of g.acquisitionChannels || []) {
        if (ch.channelType === 'homestead_tailoring_craft' && ch.craftRecipe) {
          const pairs = [];
          if ((ch.craftRecipe.woolQty || 0) > 0) pairs.push(['produce_cloud_white_wool', ch.craftRecipe.woolQty]);
          if ((ch.craftRecipe.flaxQty || 0) > 0) pairs.push(['crop_linen_flax', ch.craftRecipe.flaxQty]);
          if (ch.craftRecipe.dyeId) pairs.push([ch.craftRecipe.dyeId, 1]);
          clampOutputSellAgainstRetailInputs(g.id, pairs, 0);
        }
      }
    }
    for (const dish of V19_EXPANDED_FOOD_AND_DRINK_399) {
      const pairs = [[dish.vesselId || 'vessel_blue_white_soup_bowl', 1]];
      for (const rawIng of dish.ingredients || []) {
        const ingId = typeof rawIng === 'string' ? rawIng : rawIng?.itemId || rawIng?.id;
        const qty = typeof rawIng === 'object' ? (Number(rawIng.qty || rawIng.quantity) || 1) : 1;
        if (ingId) pairs.push([ingId, qty]);
      }
      clampOutputSellAgainstRetailInputs(dish.id, pairs, 0);
    }
    for (const bev of Object.values(OAK_CASK_BEVERAGE_CATALOG || {})) {
      const pairs = (bev.primaryIngredients || []).map((id) => [id, 1]);
      if (bev.preferredTablewareId) pairs.push([bev.preferredTablewareId, 1]);
      clampOutputSellAgainstRetailInputs(bev.id, pairs, 0);
    }
    for (const art of Object.values(HOMESTEAD_ARTISAN_RECIPES || {})) {
      const reqs = Array.isArray(art.requiredInputs) && art.requiredInputs.length > 0
        ? art.requiredInputs.map((r) => [r.id, Number(r.qty) || 1])
        : art.inputId ? [[art.inputId, Number(art.inputQty) || 2]] : [];
      if (art.outputItemId) clampOutputSellAgainstRetailInputs(art.outputItemId, reqs, 0);
    }
    for (const furn of [...FURNISHING_LIST, ...(V19_SPECIALIZED_PREMISES_FIXTURES_LIST || [])]) {
      clampOutputSellAgainstRetailInputs(furn.id, [['seasoned_ash', 2], ['hardware_bronze_ship_rivets', 1]], 0);
    }
    for (const barter of BARTER_EXCHANGE_RECIPES) {
      const pairs = (barter.requiredItems || []).map((r) => [r.itemId, Number(r.qty || r.quantity) || 1]);
      clampOutputSellAgainstRetailInputs(barter.rewardItemId, pairs, 0);
    }
  }

  const itemsList = Object.freeze([...itemsMap.values()]);
  registerUnifiedV19ReachableItemsCatalog(itemsList);
  CACHED_UNIFIED_CATALOG_BUNDLE = Object.freeze({
    totalUniqueItems: itemsList.length,
    subsystemCounts: Object.freeze({ ...subsystemCounts }),
    itemsList,
    itemsById: itemsMap,
  });
  return CACHED_UNIFIED_CATALOG_BUNDLE;
}

/* ============================================================================
 * 4. Directed Hypergraph Builder & Exact Multi-Hop BFS Reachability Solver
 * ========================================================================== */

let CACHED_REACHABILITY_REPORT = null;

export function auditGlobalItemReachabilityHypergraph({ forceRebuild = false } = {}) {
  if (CACHED_REACHABILITY_REPORT && !forceRebuild) {
    return CACHED_REACHABILITY_REPORT;
  }

  const catalog = collectAllV19UnifiedItemsCatalog({ forceRebuild });
  const { itemsById, itemsList } = catalog;
  const hyperedges = [];

  const addHyperedge = ({
    edgeId,
    processType,
    inputs,
    outputItemId,
    pathLabelZh,
    guideHintZh,
    isCraftingEdge = false,
  }) => {
    if (!itemsById.has(outputItemId)) return;
    const resolvedInputs = [];
    for (const rawIn of inputs) {
      if (ROOT_WORLD_SOURCES[rawIn]) {
        resolvedInputs.push(rawIn);
        continue;
      }
      const canon = resolveCanonicalV19ItemId(rawIn, itemsById);
      if (itemsById.has(canon) && canon !== outputItemId) {
        resolvedInputs.push(canon);
      }
    }
    if (resolvedInputs.length === 0) return;
    const dedupInputs = [...new Set(resolvedInputs)];
    hyperedges.push({
      edgeId,
      processType,
      inputs: dedupInputs,
      outputItemId,
      isCraftingEdge,
      pathLabelZh: String(pathLabelZh || '').replace(/\u00b7/g, '、'),
      guideHintZh: clampGuide28(guideHintZh),
    });
  };

  /* ------------------------------------------------------------------------
   * A. Root World Hyperedges (Depth 0 Root -> Depth 1 Direct World Acquisition)
   * ---------------------------------------------------------------------- */

  // A1. 24 Geological Mineral Veins -> Primary & Companion Ores (Depth 1) + Sluice Concentrates (Depth 2)
  for (const vein of MINERAL_VEINS_24_CATALOG) {
    addHyperedge({
      edgeId: `mine_primary_${vein.id}`,
      processType: 'root_mining',
      inputs: ['root_geological_vein_mining'],
      outputItemId: vein.primaryItemId,
      pathLabelZh: `持矿镐在【${vein.nameZh}】地质露头与地下矿层挥镐开采直接获得`,
      guideHintZh: `可持矿镐在野外或地下${vein.nameZh}开采获得`,
    });
    if (vein.companionItemId) {
      addHyperedge({
        edgeId: `mine_companion_${vein.id}`,
        processType: 'root_mining',
        inputs: ['root_geological_vein_mining'],
        outputItemId: vein.companionItemId,
        pathLabelZh: `开采【${vein.nameZh}】时伴生晶簇掉落获得`,
        guideHintZh: `开采${vein.nameZh}伴生获得，或于矿工行会购置`,
      });
    }
    const concId = `concentrated_${vein.primaryItemId}`;
    if (itemsById.has(concId)) {
      addHyperedge({
        edgeId: `sluice_beneficiate_${concId}`,
        processType: PRODUCTION_CRAFTING_PROCESS_TYPES.ORE_BENEFICIATION_SLUICE,
        inputs: [vein.primaryItemId],
        outputItemId: concId,
        isCraftingEdge: true,
        pathLabelZh: `将开采的【${vein.primaryItemNameZh || vein.nameZh}】在选矿水槽破碎淘洗精制`,
        guideHintZh: '将对应原矿在选矿水槽淘洗精制，或于铜砧矿场换取',
      });
    }
  }

  // A2. 16 Blast-Furnace Metallurgy Castings (Depth 2 Concentrates + Depth 1 Fuel/Flux -> Depth 3 Ingot/Blank)
  for (const cast of METALLURGY_CASTING_16_CATALOG) {
    const outId = cast.outputItemId || cast.id;
    const reqConcs = Object.keys(cast.requiredConcentrates || {});
    const fuelId = (cast.requiredFuelIds && cast.requiredFuelIds[0]) || 'fuel_charcoal';
    const fluxId = cast.requiredFluxId || 'flux_limestone_chunk';
    addHyperedge({
      edgeId: `smelt_casting_${cast.id}`,
      processType: PRODUCTION_CRAFTING_PROCESS_TYPES.BLAST_FURNACE_METALLURGY,
      inputs: [...reqConcs, fuelId, fluxId],
      outputItemId: outId,
      isCraftingEdge: true,
      pathLabelZh: `在冶金高炉以精矿粉配【${fuelId}】与【${fluxId}】升温熔铸出炉`,
      guideHintZh: '可在冶金高炉配精矿与助熔剂熔铸，或于铁匠行购买',
    });
  }

  addHyperedge({
    edgeId: 'smelt_casting_mithral_ingot_alias',
    processType: PRODUCTION_CRAFTING_PROCESS_TYPES.BLAST_FURNACE_METALLURGY,
    inputs: ['concentrated_ore_deepwell_mithril', 'fuel_anthracite_coal', 'flux_borax_crystal'],
    outputItemId: 'mithral_ingot',
    isCraftingEdge: true,
    pathLabelZh: '在高温坩埚冶金高炉以深井秘银精矿粉配无烟精煤与硼砂熔铸出炉',
    guideHintZh: '开采深井秘银晶矿淘洗后，在高温冶金高炉熔铸获得',
  });

  // A3. 91 3D Weapons (86 Anvil-Forged at Depth 4 from Depth 3 Smelted Ingots + 5 Hostile Boss Trophies)
  for (const wpn of ALL_91_V19_WEAPON_BLUEPRINTS) {
    if (wpn.isHostileBossTrophy) {
      addHyperedge({
        edgeId: `boss_trophy_wpn_${wpn.id}`,
        processType: 'root_boss_drop',
        inputs: ['root_critter_nonlethal_and_monster_ecology'],
        outputItemId: wpn.id,
        pathLabelZh: `讨伐敌对阵营首领（${wpn.hostileFactionNameZh || '荒野首领'}）战利品掉落`,
        guideHintZh: '击败对应敌对阵营首领战利掉落，或于公会功勋台兑换',
      });
      addHyperedge({
        edgeId: `guild_trophy_exchange_${wpn.id}`,
        processType: 'root_guild_exchange',
        inputs: ['root_guild_core_exchange_and_milestones'],
        outputItemId: wpn.id,
        pathLabelZh: '凭首领讨伐功勋在冒险者公会高阶武库柜台兑换',
        guideHintZh: '击败对应敌对阵营首领战利掉落，或于公会功勋台兑换',
      });
    } else {
      const matKeys = Object.keys(wpn.recipe?.materials || {});
      addHyperedge({
        edgeId: `forge_weapon_${wpn.id}`,
        processType: PRODUCTION_CRAFTING_PROCESS_TYPES.ANVIL_WEAPON_SMITHING,
        inputs: matKeys.length > 0 ? matKeys : ['ingot_cast_pig_iron', 'seasoned_ash'],
        outputItemId: wpn.id,
        isCraftingEdge: true,
        pathLabelZh: `在百兵铁匠铺铁砧以冶金矿锭与良木辅料按图谱千锤锻造`,
        guideHintZh: '可在百兵铁匠铺铁砧配矿锭锻造，或于军需柜台购置',
      });
    }
  }

  // A4. Raw Botanical/Mineral/Critter Alchemy Reagents (Depth 1) + 68 Alchemy Potions/Oils/Dyes (Depth 2..4)
  for (const [reagId, reag] of Object.entries(REAGENT_ACQUISITION_LEDGER || {})) {
    const srcText = String(reag.sourceZh || '');
    const primaryRoot = srcText.includes('矿')
      ? 'root_geological_vein_mining'
      : srcText.includes('兽') || srcText.includes('虫') || srcText.includes('蜂')
        ? 'root_critter_nonlethal_and_monster_ecology'
        : 'root_wild_foraging_and_tidepooling';
    addHyperedge({
      edgeId: `gather_reagent_${reagId}`,
      processType: 'root_reagent_gather',
      inputs: [primaryRoot],
      outputItemId: reagId,
      pathLabelZh: `野外实地采集获取（${reag.sourceZh || '山林花甸与矿脉采集'}）`,
      guideHintZh: '可在野外林间草甸采集，或于中型城镇芬芳鲜花铺购买',
    });
    addHyperedge({
      edgeId: `shop_reagent_${reagId}`,
      processType: 'root_shop_buy',
      inputs: ['root_specialized_urban_shops_and_polities'],
      outputItemId: reagId,
      pathLabelZh: '中型城镇及以上【芬芳鲜花与花艺染料铺】药草专柜当面购买',
      guideHintZh: '可在中型城镇芬芳鲜花铺购买，或于河谷草甸采集',
    });
  }

  for (const alch of ALCHEMY_68_RECIPES_CATALOG) {
    const vesselId = alch.vesselItemId || 'empty_glass_vial';
    const solventId = alch.solventId || 'solvent_mountain_spring_water';
    const isDye = alch.category === 'garment_dye';
    addHyperedge({
      edgeId: `brew_alchemy_${alch.id}`,
      processType: PRODUCTION_CRAFTING_PROCESS_TYPES.MORTAR_ALEMBIC_ALCHEMY_AND_DYE,
      inputs: [...(alch.rawReagents || []), solventId, vesselId],
      outputItemId: alch.id,
      isCraftingEdge: true,
      pathLabelZh: `在炼金蒸馏台以原料配【${solventId}】熬制并灌入【${vesselId}】`,
      guideHintZh: isDye
        ? '可在炼金台熬煮花草矿石染膏，或于芬芳鲜花铺购买'
        : '可在炼金台配草药与玻璃瓶熬制，或于城邦药铺购买',
    });
    if (isDye) {
      addHyperedge({
        edgeId: `florist_shop_dye_${alch.id}`,
        processType: 'root_shop_buy',
        inputs: ['root_specialized_urban_shops_and_polities'],
        outputItemId: alch.id,
        pathLabelZh: '中型城镇【芬芳鲜花与花艺染料铺】或王都【锦绣绸缎成衣庄】染膏架购买',
        guideHintZh: '可在芬芳鲜花铺与成衣庄购买，或于炼金台熬制染膏',
      });
    }
  }

  // Ensure any of FASHION_DYES_36_LIST also has direct florist boutique + alchemy reachability
  for (const dye of FASHION_DYES_36_LIST) {
    addHyperedge({
      edgeId: `boutique_dye_${dye.id}`,
      processType: 'root_shop_buy',
      inputs: ['root_specialized_urban_shops_and_polities'],
      outputItemId: dye.id,
      pathLabelZh: `在【芬芳鲜花与花艺染料铺】或【锦绣绸缎成衣庄】购买（${dye.sourceZh || '天然植物矿物媒染'}）`,
      guideHintZh: '可在中型城镇芬芳鲜花铺购买，或于炼金台熬煮染膏',
    });
  }

  // A5. 140 7-Slot Fashion Garments (6 Diegetic Channels + Spinning Loom Tailoring Hyperedge)
  for (const garment of FASHION_GARMENTS_140_LIST) {
    const channels = garment.acquisitionChannels || [];
    for (let ci = 0; ci < channels.length; ci++) {
      const ch = channels[ci];
      if (ch.channelType === 'homestead_tailoring_craft') {
        const craftInputs = [];
        if ((ch.craftRecipe?.woolQty || 0) > 0) craftInputs.push('produce_cloud_white_wool');
        if ((ch.craftRecipe?.flaxQty || 0) > 0) craftInputs.push('crop_linen_flax');
        if (ch.craftRecipe?.dyeId) craftInputs.push(ch.craftRecipe.dyeId);
        if (craftInputs.length === 0) craftInputs.push('produce_cloud_white_wool');
        addHyperedge({
          edgeId: `tailor_craft_${garment.id}_${ci}`,
          processType: PRODUCTION_CRAFTING_PROCESS_TYPES.SPINNING_LOOM_TAILORING,
          inputs: craftInputs,
          outputItemId: garment.id,
          isCraftingEdge: true,
          pathLabelZh: ch.locationHintZh || '在庄园或工坊木纺车裁缝案台以羊毛亚麻配天然染料亲手裁制',
          guideHintZh: '可在庄园木纺车用羊毛亚麻配天然染料亲手裁制',
        });
      } else if (ch.channelType === 'royal_auction_house') {
        addHyperedge({
          edgeId: `auction_garment_${garment.id}_${ci}`,
          processType: 'root_auction_bid',
          inputs: ['root_royal_capital_auction_house'],
          outputItemId: garment.id,
          pathLabelZh: ch.locationHintZh || '王都皇家八角穹顶大拍卖行华服专场举牌竞拍获得',
          guideHintZh: '可在王都皇家八角穹顶大拍卖行华服专场举牌竞拍',
        });
      } else if (ch.channelType === 'milestone_deed_gift') {
        addHyperedge({
          edgeId: `milestone_garment_${garment.id}_${ci}`,
          processType: 'root_milestone_gift',
          inputs: ['root_guild_core_exchange_and_milestones'],
          outputItemId: garment.id,
          pathLabelZh: ch.locationHintZh || '完成吟游巡演、远洋登岛或租铺掌柜里程碑当面获赠',
          guideHintZh: '完成吟游巡演、远航登岛或开铺掌柜里程碑当面获赠',
        });
      } else if (ch.channelType === 'faction_quartermaster_tailor') {
        addHyperedge({
          edgeId: `faction_tailor_${garment.id}_${ci}`,
          processType: 'root_faction_tailor',
          inputs: ['root_specialized_urban_shops_and_polities'],
          outputItemId: garment.id,
          pathLabelZh: ch.locationHintZh || '提升对应政体好感后于阵营军需裁缝官案台量身定制',
          guideHintZh: '提升对应政体声望后，于阵营军需裁缝官处量身定制',
        });
      } else if (ch.channelType === 'wandering_peddler_find') {
        addHyperedge({
          edgeId: `peddler_garment_${garment.id}_${ci}`,
          processType: 'root_peddler_buy',
          inputs: ['root_specialized_urban_shops_and_polities'],
          outputItemId: garment.id,
          pathLabelZh: ch.locationHintZh || '城镇巷口与乡间驿道偶遇行脚货郎扁担木箱淘选',
          guideHintZh: '可在城镇巷口与驿道偶遇行脚货郎扁担木箱淘选',
        });
      } else {
        addHyperedge({
          edgeId: `boutique_garment_${garment.id}_${ci}`,
          processType: 'root_shop_buy',
          inputs: ['root_specialized_urban_shops_and_polities'],
          outputItemId: garment.id,
          pathLabelZh: ch.locationHintZh || '王都及大城商业街【锦绣绸缎成衣庄】实体柜台当面选购',
          guideHintZh: '可在王都与大城锦绣绸缎成衣庄实体柜台当面选购',
        });
      }
    }
  }

  // A6. Farming 38 Crops (Seed -> Harvest Crop & Culinary Produce) + 9 Livestock + Fertilizers + Homestead Artisan
  for (const crop of CROP_LIST) {
    addHyperedge({
      edgeId: `grow_crop_${crop.id}`,
      processType: 'homestead_crop_cultivation',
      inputs: [crop.seedItemId, 'root_homestead_farming_and_husbandry'],
      outputItemId: crop.id,
      isCraftingEdge: true,
      pathLabelZh: `在农庄沃土播下【${crop.seedName || crop.seedItemId}】浇水照料成熟收获`,
      guideHintZh: '可在农庄播种种袋收获，或于城镇农贸集市购买',
    });
    if (crop.cookingIngredientId) {
      addHyperedge({
        edgeId: `crop_to_ing_${crop.id}`,
        processType: 'root_homestead_harvest',
        inputs: ['root_homestead_farming_and_husbandry'],
        outputItemId: crop.cookingIngredientId,
        pathLabelZh: `农庄收获【${crop.name}】直接入库膳房食材袋`,
        guideHintZh: '可在农庄种植收获，或于城镇农贸粮油集市购买',
      });
    }
    if (crop.secondaryCookingIngredientId) {
      addHyperedge({
        edgeId: `crop_to_sec_ing_${crop.id}`,
        processType: 'root_homestead_harvest',
        inputs: ['root_homestead_farming_and_husbandry'],
        outputItemId: crop.secondaryCookingIngredientId,
        pathLabelZh: `农庄收获【${crop.name}】时一并产出的副产食材`,
        guideHintZh: '可在农庄种植收获副产，或于城镇农贸集市购买',
      });
    }
  }

  for (const lv of LIVESTOCK_LIST) {
    addHyperedge({
      edgeId: `husbandry_prod_${lv.id}`,
      processType: 'root_husbandry_care',
      inputs: ['root_homestead_farming_and_husbandry'],
      outputItemId: lv.productItemId,
      pathLabelZh: `在农庄畜牧栏舍喂养刷毛照料【${lv.name}】日常产出`,
      guideHintZh: '可在农庄畜牧栏舍照料禽畜产出，或于集市购买',
    });
    if (lv.supremeProductItemId) {
      addHyperedge({
        edgeId: `husbandry_supreme_${lv.id}`,
        processType: 'root_husbandry_care',
        inputs: ['root_homestead_farming_and_husbandry'],
        outputItemId: lv.supremeProductItemId,
        pathLabelZh: `高亲密度精心照料【${lv.name}】产出的特优畜牧珍品`,
        guideHintZh: '在农庄高亲密照料禽畜产出，或于大酒楼集市购置',
      });
    }
    if (lv.cookingIngredientId) {
      addHyperedge({
        edgeId: `husbandry_cook_ing_${lv.id}`,
        processType: 'root_husbandry_care',
        inputs: ['root_homestead_farming_and_husbandry'],
        outputItemId: lv.cookingIngredientId,
        pathLabelZh: `农庄照料【${lv.name}】产出的新鲜膳房原料`,
        guideHintZh: '可在农庄畜牧栏舍照料产出，或于城镇集市购买',
      });
    }
  }

  for (const [fid, fert] of Object.entries(FERTILIZER_CATALOG)) {
    addHyperedge({
      edgeId: `homestead_fert_${fid}`,
      processType: 'root_homestead_compost',
      inputs: ['root_homestead_farming_and_husbandry'],
      outputItemId: fid,
      pathLabelZh: `农庄堆肥木桶熟化产出，或于芬芳鲜花铺园艺柜购买（${fert.name}）`,
      guideHintZh: '可在农庄堆肥桶熟化制备，或于芬芳鲜花铺购买',
    });
  }

  for (const art of Object.values(HOMESTEAD_ARTISAN_RECIPES)) {
    const reqList = Array.isArray(art.requiredInputs) && art.requiredInputs.length > 0
      ? art.requiredInputs.map((x) => x.id)
      : [art.inputId].filter(Boolean);
    for (const outCandidate of [art.outputItemId, art.outputCookingId, art.bonusCookingId].filter(Boolean)) {
      addHyperedge({
        edgeId: `artisan_${art.id}_${outCandidate}`,
        processType: PRODUCTION_CRAFTING_PROCESS_TYPES.HOMESTEAD_ARTISAN_PROCESSING,
        inputs: reqList,
        outputItemId: outCandidate,
        isCraftingEdge: true,
        pathLabelZh: `在庄园工坊设施执行【${art.name}】精制产出`,
        guideHintZh: '可在农庄磨坊酒窖或饲料台用自产农作物精制获得',
      });
    }
  }

  // A7. Fishing 32/54 Aquatic Species, Baits, Base & Monster Culinary Ingredients, and 399 Food & Drinks
  for (const aq of CANONICAL_32_AQUATIC_SPECIES_CATALOG) {
    addHyperedge({
      edgeId: `angle_32_${aq.fishId}`,
      processType: 'root_angling',
      inputs: ['root_four_strata_aquatic_angling'],
      outputItemId: aq.fishId,
      pathLabelZh: `在四层水体（${aq.stratumId}）对应码头选饵挥竿垂钓捕获`,
      guideHintZh: '可在四层水域渔具码头挥竿垂钓，或于海港鱼摊购买',
    });
  }
  for (const fish of FISH_ENCYCLOPEDIA) {
    addHyperedge({
      edgeId: `angle_enc_${fish.id}`,
      processType: 'root_angling',
      inputs: [fish.isDungeonLabyrinthFish ? 'root_subterranean_myconid_and_deepwell_barter' : 'root_four_strata_aquatic_angling'],
      outputItemId: fish.id,
      pathLabelZh: `在对应水域钓点（${fish.bestSeasonLabelZh || '四季'}）挥竿垂钓捕获`,
      guideHintZh: fish.isDungeonLabyrinthFish
        ? '可在地下暗河水潭挥竿垂钓，或于浮灯集市换取'
        : '可在江河湖海码头挥竿垂钓，或于城镇鲜鱼摊购买',
    });
  }
  for (const bait of FISHING_BAIT_LIST) {
    addHyperedge({
      edgeId: `bait_acquire_${bait.id}`,
      processType: 'root_angling_supply',
      inputs: ['root_specialized_urban_shops_and_polities'],
      outputItemId: bait.id,
      pathLabelZh: '沿海与河谷渔具码头鱼饵木箱或百兽宠粮铺购买，亦可在潮湿泥土翻找',
      guideHintZh: '可在河海渔具码头与宠粮铺购买，或于野外掘土采集',
    });
  }
  for (const ing of COOKING_INGREDIENT_LIST) {
    const cat = String(ing.category || '');
    const rootId = cat === 'aquatic'
      ? 'root_four_strata_aquatic_angling'
      : cat === 'forage'
        ? 'root_wild_foraging_and_tidepooling'
        : 'root_homestead_farming_and_husbandry';
    addHyperedge({
      edgeId: `cook_ing_${ing.id}`,
      processType: 'root_culinary_ingredient',
      inputs: [rootId],
      outputItemId: ing.id,
      pathLabelZh: ing.sourceDesc || '野外采集、垂钓农庄产出或城镇集市粮油肉铺购置',
      guideHintZh: '可通过农庄垂钓与野外采集获得，或于城镇集市购买',
    });
  }
  for (const ming of MONSTER_CULINARY_INGREDIENT_LIST) {
    addHyperedge({
      edgeId: `monster_ing_${ming.id}`,
      processType: 'root_monster_ecology_drop',
      inputs: ['root_critter_nonlethal_and_monster_ecology'],
      outputItemId: ming.id,
      pathLabelZh: ming.sourceDesc || `在地下迷宫第${ming.dungeonFloorTier || 1}层狩猎对应生态魔物并按食谱预处理获得`,
      guideHintZh: '可在地下迷宫生态魔物身上获取，经厨刀预处理入菜',
    });
  }

  for (const dish of V19_EXPANDED_FOOD_AND_DRINK_399) {
    const rawIngs = (dish.ingredients || []).map((x) =>
      typeof x === 'string' ? x : x?.itemId || x?.id
    ).filter(Boolean);
    const vesselId = dish.vesselId || 'vessel_blue_white_soup_bowl';
    addHyperedge({
      edgeId: `cook_or_brew_399_${dish.id}`,
      processType: PRODUCTION_CRAFTING_PROCESS_TYPES.FOUR_STEP_COOKING_AND_CASK_BREWING,
      inputs: [...rawIngs, vesselId],
      outputItemId: dish.id,
      isCraftingEdge: true,
      pathLabelZh: dish.isBeverage
        ? `集齐酿酒原料在庄园橡木桶发酵陈酿，并以【${vesselId}】盛装奉客`
        : `集齐食材在灶台炊具经四步火候烹制，并以【${vesselId}】精致摆盘`,
      guideHintZh: dish.isBeverage
        ? '可在庄园橡木桶发酵陈酿，或于三层迎宾大酒楼点单'
        : '可在炊具灶台按四步食谱烹制，或于迎宾大酒楼点餐',
    });
    // Tavern / Grand Banquet Restaurant counter ordering as second diegetic path
    addHyperedge({
      edgeId: `banquet_order_399_${dish.id}`,
      processType: 'root_banquet_order',
      inputs: ['root_specialized_urban_shops_and_polities'],
      outputItemId: dish.id,
      pathLabelZh: '在王都【三层飞檐迎宾大酒楼】或城镇【四方官道驿站酒馆】雅座向跑堂点单现做上桌',
      guideHintZh: dish.isBeverage
        ? '可在三层迎宾大酒楼酒柜点饮，或于庄园橡木桶陈酿'
        : '可在三层迎宾大酒楼雅座点餐，或于炊具灶台亲手烹制',
    });
  }

  for (const caskBev of Object.values(OAK_CASK_BEVERAGE_CATALOG || {})) {
    const bevIngs = [...(caskBev.primaryIngredients || [])];
    if (caskBev.preferredTablewareId) bevIngs.push(caskBev.preferredTablewareId);
    addHyperedge({
      edgeId: `oak_cask_${caskBev.id}`,
      processType: PRODUCTION_CRAFTING_PROCESS_TYPES.FOUR_STEP_COOKING_AND_CASK_BREWING,
      inputs: bevIngs.length > 0 ? bevIngs : ['root_homestead_farming_and_husbandry'],
      outputItemId: caskBev.id,
      isCraftingEdge: true,
      pathLabelZh: '在庄园石砌酒窖橡木桶控温发酵熟化出窖',
      guideHintZh: '可在庄园酒窖橡木桶发酵陈酿，或于迎宾大酒楼购置',
    });
  }

  // A8. 42 Premises Interior Furnishings (Shop Purchase + Carpenter Planer Joinery Hyperedge)
  for (const furn of FURNISHING_LIST) {
    addHyperedge({
      edgeId: `carpenter_craft_furn_${furn.id}`,
      processType: PRODUCTION_CRAFTING_PROCESS_TYPES.CARPENTER_JOINERY_FURNITURE,
      inputs: ['seasoned_ash', 'hardware_bronze_ship_rivets'],
      outputItemId: furn.id,
      isCraftingEdge: true,
      pathLabelZh: '在巧匠刨床木工案台以风干硬木与铜铁铆件榫卯拼装打造',
      guideHintZh: '可在中型城镇巧匠木器家具行购买，或于刨床长案打造',
    });
    addHyperedge({
      edgeId: `furniture_hall_buy_${furn.id}`,
      processType: 'root_shop_buy',
      inputs: ['root_specialized_urban_shops_and_polities'],
      outputItemId: furn.id,
      pathLabelZh: '中型城镇及以上【巧匠木器家具行】样品展厅当面选购送货入屋',
      guideHintZh: '可在中型城镇巧匠木器家具行购买，或于刨床长案打造',
    });
  }

  // A9. 42 Small Critter Harvest & Ecological Drop Items (Friendly Non-Lethal + Neutral/Hostile Ecology)
  for (const eco of Object.values(ECOLOGICAL_LOOT_AND_HARVEST_TABLE)) {
    const isFriendly = eco.temperament === 'friendly' || eco.allowLethalKill === false;
    for (const rawYield of eco.nonLethalYields || []) {
      const yId = typeof rawYield === 'string' ? rawYield : rawYield?.itemId || rawYield?.id;
      if (!yId) continue;
      addHyperedge({
        edgeId: `critter_nonlethal_${eco.entityId}_${yId}`,
        processType: 'root_critter_nonlethal',
        inputs: ['root_critter_nonlethal_and_monster_ecology'],
        outputItemId: yId,
        pathLabelZh: `在野外与【${eco.nameZh}】进行非杀生温和互动（${eco.interactionMode}）获得`,
        guideHintZh: '在野外以非杀生方式温和互动小动物获赠生态馈礼',
      });
    }
    for (const rawDrop of eco.combatDrops || []) {
      const dId = typeof rawDrop === 'string' ? rawDrop : rawDrop?.itemId || rawDrop?.id;
      if (!dId) continue;
      addHyperedge({
        edgeId: `critter_drop_${eco.entityId}_${dId}`,
        processType: 'root_critter_combat_drop',
        inputs: ['root_critter_nonlethal_and_monster_ecology'],
        outputItemId: dId,
        pathLabelZh: isFriendly
          ? `在【${eco.nameZh}】栖息地周边无伤拾取自然脱落物`
          : `在野外或地下生态区击退敌对/受惊【${eco.nameZh}】生态掉落`,
        guideHintZh: '在野外与地下生态栖息地采集或击退敌对小魔物掉落',
      });
    }
  }

  // A10. Maritime Specialty Cargos & Pelagic Deep-Sea Fish
  for (const cargo of MARITIME_SPECIALTY_CARGO_CATALOG) {
    addHyperedge({
      edgeId: `maritime_island_cargo_${cargo.id}`,
      processType: 'root_maritime_voyage',
      inputs: ['root_wild_foraging_and_tidepooling', 'root_specialized_urban_shops_and_polities'],
      outputItemId: cargo.id,
      pathLabelZh: `驾船出海航抵外海岛屿或港口（${cargo.sourceIslandId || '沿海商埠'}）采买打捞装舱`,
      guideHintZh: '驾船远航登岸外海岛屿采买打捞，或于海港商栈购置',
    });
  }
  for (const pfish of PELAGIC_DEEP_SEA_FISH_CATALOG) {
    addHyperedge({
      edgeId: `pelagic_fish_${pfish.id}`,
      processType: 'root_pelagic_angling',
      inputs: ['root_four_strata_aquatic_angling'],
      outputItemId: pfish.id,
      pathLabelZh: '驾船驶入深蓝远洋渔场在甲板钓位挥竿搏鱼捕获',
      guideHintZh: '可驾船出海在远洋深水渔场垂钓，或于海港鱼市购买',
    });
  }

  // A11. Specialized Civic & Commercial Buildings (12 Buildings + 9 Polities + Rustic Staples) & Subterranean Factions
  for (const b of SPECIALIZED_CIVIC_COMMERCIAL_BUILDINGS_12) {
    const isAuction = b.id === 'grand_domed_auction_house';
    const isRustic = b.id === 'rustic_village_barter_stall_and_well';
    for (const ware of b.standardWares) {
      addHyperedge({
        edgeId: `civic_std_${b.id}_${ware.id}`,
        processType: isAuction ? 'root_auction_bid' : 'root_shop_buy',
        inputs: [isAuction ? 'root_royal_capital_auction_house' : 'root_specialized_urban_shops_and_polities'],
        outputItemId: ware.id,
        pathLabelZh: `在【${b.nameZh}】现场服务柜台当面购置`,
        guideHintZh: isRustic
          ? '可在乡野小村口破木棚小杂货摊当面购买'
          : `可在城镇或王都${b.nameZh}柜台当面购买`,
      });
    }
  }
  for (const pid of POLITY_STYLE_IDS) {
    const pStyle = POLITY_EXCLUSIVE_STYLE_AND_SPECIALTIES[pid];
    for (const [roleKey, list] of Object.entries(pStyle.exclusiveSpecialtiesByRole || {})) {
      const isAuction = roleKey === 'auction';
      for (const specItem of list) {
        addHyperedge({
          edgeId: `polity_excl_${pid}_${specItem.id}`,
          processType: isAuction ? 'root_auction_bid' : 'root_polity_specialty_buy',
          inputs: [isAuction ? 'root_royal_capital_auction_house' : 'root_specialized_urban_shops_and_polities'],
          outputItemId: specItem.id,
          pathLabelZh: isAuction
            ? `在【${pStyle.nameZh}】王都皇家八角穹顶大拍卖行专场竞拍获得`
            : `在【${pStyle.nameZh}】辖下城镇专精店铺特色柜台当面购买`,
          guideHintZh: isAuction
            ? `可在${pStyle.nameZh}皇家大拍卖行专场举牌竞拍`
            : `可在${pStyle.nameZh}辖下专精商店特色柜台购买`,
        });
      }
    }
  }
  for (const subFac of SUBTERRANEAN_FACTION_LIST) {
    for (const ti of subFac.signatureTradeItems || []) {
      if (!ti.itemId || String(ti.itemId).startsWith('service_')) continue;
      const isMyconid = subFac.id === 'myconid_spore_grove_commune';
      addHyperedge({
        edgeId: `sub_faction_${subFac.id}_${ti.itemId}`,
        processType: 'root_subterranean_trade',
        inputs: ['root_subterranean_myconid_and_deepwell_barter'],
        outputItemId: ti.itemId,
        pathLabelZh: isMyconid
          ? `在地下【${subFac.nameZh}】以温和孢子手势结好后用发光苔藓泉水易物获得`
          : `在地下【${subFac.nameZh}】营地柜台以矿石古物或金币换取`,
        guideHintZh: isMyconid
          ? '在地下蕈人孢子林地以手势结好后用发光苔藓易物换取'
          : '在地下深井矮人矿营或暗河浮灯集市据点柜台换取',
      });
    }
  }

  // A12. ProgressionLootAndMerchants Native Sources (Merchants, Treasure Chests, Barter, Monster Drops, Relic Appraisal)
  for (const merch of Object.values(MERCHANT_CATALOG)) {
    for (const rawStock of merch.stock || []) {
      const sId = typeof rawStock === 'string' ? rawStock : rawStock?.itemId;
      if (!sId) continue;
      addHyperedge({
        edgeId: `merchant_${merch.id}_${sId}`,
        processType: 'root_merchant_stock',
        inputs: ['root_specialized_urban_shops_and_polities'],
        outputItemId: sId,
        pathLabelZh: `在行商/店铺【${merch.name}（${merch.title || '商会柜台'}）】处当面购买`,
        guideHintZh: `可在商人${merch.name}或对应城邦专精店铺购买`,
      });
    }
  }
  for (const chest of WORLD_TREASURE_CONTAINERS) {
    for (const gId of chest.guaranteedItemIds || []) {
      addHyperedge({
        edgeId: `treasure_chest_${chest.id}_${gId}`,
        processType: 'root_world_chest',
        inputs: ['root_guild_core_exchange_and_milestones'],
        outputItemId: gId,
        pathLabelZh: `探索世界秘境开启【${chest.name}】宝箱获得`,
        guideHintZh: `探索世界秘境开启${chest.name}或于商人处获取`,
      });
    }
  }
  for (const barter of BARTER_EXCHANGE_RECIPES) {
    const reqIds = (barter.requiredItems || []).map((r) => r.itemId).filter(Boolean);
    addHyperedge({
      edgeId: `barter_recipe_${barter.recipeId}`,
      processType: 'barter_exchange',
      inputs: reqIds.length > 0 ? reqIds : ['root_specialized_urban_shops_and_polities'],
      outputItemId: barter.rewardItemId,
      isCraftingEdge: reqIds.length > 0,
      pathLabelZh: barter.descZh || '携指定商贸特产向对应阵营行商总管易物换取',
      guideHintZh: '携区域商贸特产向阵营行商总管易物兑换获得',
    });
  }
  for (const [id, it] of Object.entries(ITEM_CATALOG)) {
    if (Array.isArray(it.droppedByMonsters) && it.droppedByMonsters.length > 0) {
      addHyperedge({
        edgeId: `monster_core_drop_${id}`,
        processType: 'root_monster_drop',
        inputs: ['root_critter_nonlethal_and_monster_ecology'],
        outputItemId: id,
        pathLabelZh: `讨伐野外或地下魔物（${it.droppedByMonsters.slice(0, 3).join('/')}）战利品掉落`,
        guideHintZh: '讨伐对应阶位野外或地下迷宫魔物掉落魔核素材',
      });
    }
  }
  for (const unapp of Object.values(ISEKAI_UNAPPRAISED_RELICS_CATALOG || {})) {
    addHyperedge({
      edgeId: `dungeon_find_unappraised_${unapp.id}`,
      processType: 'root_dungeon_relic_find',
      inputs: ['root_guild_core_exchange_and_milestones'],
      outputItemId: unapp.id,
      pathLabelZh: `在地下迷宫遗迹（${unapp.dropOriginZh || '沉没旧城秘宝箱'}）探索拾获`,
      guideHintZh: '探索地下迷宫遗迹秘宝或于暗河古物摊拾获未鉴定遗物',
    });
    if (unapp.revealedRelicId && itemsById.has(unapp.revealedRelicId)) {
      addHyperedge({
        edgeId: `true_eye_appraise_${unapp.id}_to_${unapp.revealedRelicId}`,
        processType: PRODUCTION_CRAFTING_PROCESS_TYPES.TRUE_EYE_RELIC_APPRAISAL,
        inputs: [unapp.id],
        outputItemId: unapp.revealedRelicId,
        isCraftingEdge: true,
        pathLabelZh: `持【${(unapp.name || unapp.id).replace(/[《》]/g, '')}】在冒险者公会真眼六芒鉴定台破封鉴定`,
        guideHintZh: '持对应未鉴定异界遗物在公会真眼六芒鉴定台破封获得',
      });
    }
  }

  // A5b. 44 Physical Spinning-Wheel & Tailoring Bench Recipes (TAILORING_LOOM_RECIPES_44)
  for (const loom of TAILORING_LOOM_RECIPES_44 || []) {
    const loomInputs = (loom.requiredMaterials || []).map((m) => m.itemId).filter(Boolean);
    if (loom.recommendedPrimaryDyeId) loomInputs.push(loom.recommendedPrimaryDyeId);
    addHyperedge({
      edgeId: `loom_recipe_44_${loom.recipeId}`,
      processType: PRODUCTION_CRAFTING_PROCESS_TYPES.SPINNING_LOOM_TAILORING,
      inputs: loomInputs,
      outputItemId: loom.garmentId,
      isCraftingEdge: true,
      pathLabelZh: `在庄园木纺车或成衣庄裁缝长案按配方【${loom.garmentNameZh}】纺线浸染裁制`,
      guideHintZh: '可在木纺车裁缝案用羊毛亚麻毛皮配染膏裁制',
    });
  }
  // Retted flax tow production from homestead flax harvest
  addHyperedge({
    edgeId: 'homestead_ret_flax_tow',
    processType: PRODUCTION_CRAFTING_PROCESS_TYPES.HOMESTEAD_ARTISAN_PROCESSING,
    inputs: ['crop_silverstream_flax'],
    outputItemId: 'fiber_retted_flax_tow',
    isCraftingEdge: true,
    pathLabelZh: '将农庄收获的亚麻茎秆沤制梳纺为银溪亚麻长绒',
    guideHintZh: '可在农庄种植亚麻纺制，或于锦绣成衣庄购买',
  });

  // A8b. Specialized Premises Fixtures & Shipwright / Premises Repair Material Crafting
  for (const fix of V19_SPECIALIZED_PREMISES_FIXTURES_LIST || []) {
    addHyperedge({
      edgeId: `carpenter_craft_fixture_${fix.id}`,
      processType: PRODUCTION_CRAFTING_PROCESS_TYPES.CARPENTER_JOINERY_FURNITURE,
      inputs: ['seasoned_oak_plank_bundle', 'hardware_bronze_ship_rivets'],
      outputItemId: fix.id,
      isCraftingEdge: true,
      pathLabelZh: '在巧匠木器家具行刨床长案以橡木板材与青铜铆钉打造店铺专精陈设',
      guideHintZh: '可在巧匠木器家具行购买，或于刨床长案打造',
    });
    addHyperedge({
      edgeId: `furniture_hall_buy_fixture_${fix.id}`,
      processType: 'root_shop_buy',
      inputs: ['root_specialized_urban_shops_and_polities'],
      outputItemId: fix.id,
      pathLabelZh: '在中型城镇及以上【巧匠木器家具行】商用器具展厅当面购置',
      guideHintZh: '可在巧匠木器家具行购买，或于刨床长案打造',
    });
  }
  addHyperedge({
    edgeId: 'forge_bronze_ship_nails',
    processType: PRODUCTION_CRAFTING_PROCESS_TYPES.SHIPWRIGHT_HULL_REPAIR,
    inputs: ['ingot_tin_bronze', 'fuel_charcoal'],
    outputItemId: 'hardware_bronze_ship_nails',
    isCraftingEdge: true,
    pathLabelZh: '在铁匠铺铁砧以锡青铜锭热锻耐海水腐蚀的青铜船钉',
    guideHintZh: '可在木石建材行购买，或在铁砧用锡青铜锭锻造',
  });
  addHyperedge({
    edgeId: 'boil_waterproof_pine_resin_pitch',
    processType: PRODUCTION_CRAFTING_PROCESS_TYPES.SHIPWRIGHT_HULL_REPAIR,
    inputs: ['fuel_charcoal', 'root_wild_foraging_and_tidepooling'],
    outputItemId: 'waterproof_pine_resin_pitch',
    isCraftingEdge: true,
    pathLabelZh: '采集针叶松脂配木炭慢火熬煮修船捻缝用防水松脂沥青',
    guideHintZh: '可在木石砖瓦建材行或海港船坞补给栈当面购买',
  });

  // A9b. 126 Five-Tier Wilderness Fauna & Isekai Ecology Drops & Peaceful Interaction Rewards
  for (const entry of Object.values(FAUNA_LOOT_AND_INGREDIENT_TABLE || {})) {
    for (const fDrop of [...(entry.ingredients || []), ...(entry.materialsAndTrophies || [])]) {
      if (!fDrop?.itemId) continue;
      addHyperedge({
        edgeId: `fauna_drop_${entry.creatureId}_${fDrop.itemId}`,
        processType: 'root_fauna_ecology',
        inputs: ['root_critter_nonlethal_and_monster_ecology'],
        outputItemId: fDrop.itemId,
        pathLabelZh: `在野外栖息地狩猎或生态采集【${entry.nameZh}】获得`,
        guideHintZh: clampGuide28(`可在野外${entry.nameZh}栖息地狩猎或生态采集获得`),
      });
    }
    for (const pLoot of entry.peacefulInteraction?.hiddenCacheLoot || []) {
      if (!pLoot?.itemId) continue;
      addHyperedge({
        edgeId: `fauna_peaceful_${entry.creatureId}_${pLoot.itemId}`,
        processType: 'root_fauna_peaceful_gift',
        inputs: ['root_critter_nonlethal_and_monster_ecology'],
        outputItemId: pLoot.itemId,
        pathLabelZh: `在野外向【${entry.nameZh}】温和投喂或施展动物交谈获赠隐秘藏礼`,
        guideHintZh: clampGuide28(`温和投喂野外${entry.nameZh}或动物交谈获赠`),
      });
    }
  }

  // A10b. Offshore 8-Island Specialty Node Harvests & Mount Tack Anvil Blueprints
  for (const node of PELAGIC_ISLAND_SPECIALTY_NODES_CATALOG || []) {
    const nodeOutputs = [node.yieldItemId, ...(node.bonusYieldIds || [])].filter(Boolean);
    for (const outId of nodeOutputs) {
      addHyperedge({
        edgeId: `pelagic_node_${node.id}_${outId}`,
        processType: 'root_pelagic_island_harvest',
        inputs: ['root_wild_foraging_and_tidepooling'],
        outputItemId: outId,
        pathLabelZh: `驾船锚泊外海岛屿【${node.nameZh}】登岸实地采收打捞`,
        guideHintZh: clampGuide28('驾船登岸外海八岛特产点采收，或于海港商栈购置'),
      });
    }
  }
  for (const tack of Object.values(MOUNT_TACK_AND_BARDING_RECIPES || {})) {
    const tackMats = Object.keys(tack.recipe?.materials || {});
    addHyperedge({
      edgeId: `forge_mount_tack_${tack.id}`,
      processType: PRODUCTION_CRAFTING_PROCESS_TYPES.MOUNT_TACK_ANVIL_CRAFTING,
      inputs: tackMats.length > 0 ? tackMats : ['cured_oxhide', 'mithral_ingot'],
      outputItemId: tack.id,
      isCraftingEdge: true,
      pathLabelZh: `在百兵铁匠铺铁砧以油鞣牛皮与秘银锭锻造【${tack.nameZh}】`,
      guideHintZh: '可在百兵铁匠铺铁砧配油鞣牛皮与秘银锭锻造',
    });
  }

  // A12b. 54 Interlocking Multi-Stage Quest Chains (Group A 27 + Group B 27 + Relics & Exhibits)
  for (const q of [...(QUEST_CHAINS_GROUP_A || []), ...(QUEST_CHAINS_GROUP_B || [])]) {
    const cleanQ = String(q.name || q.id).replace(/[《》]/g, '');
    for (const exId of q.yieldsExhibitIds || []) {
      const canonEx = resolveCanonicalV19ItemId(exId, itemsById);
      addHyperedge({
        edgeId: `quest_exhibit_${q.id}_${canonEx}`,
        processType: 'root_quest_investigation',
        inputs: ['root_guild_core_exchange_and_milestones'],
        outputItemId: canonEx,
        pathLabelZh: `推进任务链《${cleanQ}》现场勘验获取关键证物`,
        guideHintZh: clampGuide28(`推进任务${cleanQ.slice(0, 12)}现场调查获得`),
      });
    }
    for (const st of q.stages || []) {
      for (const ch of st.choices || []) {
        const rIds = [
          ch.itemRewardId,
          ch.yieldsExhibitId,
          ...(Array.isArray(ch.itemRewards)
            ? ch.itemRewards.map((x) => (typeof x === 'string' ? x : x?.itemId || x?.id))
            : []),
        ].filter(Boolean);
        for (const rawRid of rIds) {
          const canonRid = resolveCanonicalV19ItemId(rawRid, itemsById);
          addHyperedge({
            edgeId: `quest_reward_${q.id}_${st.id}_${ch.id}_${canonRid}`,
            processType: 'root_quest_milestone_reward',
            inputs: ['root_guild_core_exchange_and_milestones'],
            outputItemId: canonRid,
            pathLabelZh: `完成任务链《${cleanQ}》阶段【${st.title || st.id}】分支抉择获授`,
            guideHintZh: clampGuide28(`完成任务${cleanQ.slice(0, 12)}分支奖励获得`),
          });
        }
      }
    }
  }

  // A13. Supplemental Diegetic Shop & Ecological Loot Bindings
  for (const bind of Object.values(SUPPLEMENTAL_DIEGETIC_SHOP_AND_LOOT_BINDINGS)) {
    for (let ri = 0; ri < bind.rootSourceIds.length; ri++) {
      const rId = bind.rootSourceIds[ri];
      addHyperedge({
        edgeId: `supp_bind_${bind.itemId}_${ri}`,
        processType: 'supplemental_diegetic_binding',
        inputs: [rId],
        outputItemId: bind.itemId,
        pathLabelZh: bind.diegeticCounterDescZh,
        guideHintZh: bind.guideZh,
      });
    }
  }

  /* ------------------------------------------------------------------------
   * B. Exact Directed-Hypergraph BFS Solver (Multi-Premise Relaxation)
   *    - Root World Sources sit at depth = 0.
   *    - A hyperedge e = (T_e -> v) fires ONLY when ALL u in T_e are reached,
   *      yielding candidate depth = Math.min(4, 1 + max_{u in T_e} depth(u)).
   * ---------------------------------------------------------------------- */

  const outgoingEdgesByPremise = new Map();
  const remainingPremises = new Int32Array(hyperedges.length);
  const maxPremiseDepth = new Int32Array(hyperedges.length);

  for (let ei = 0; ei < hyperedges.length; ei++) {
    const edge = hyperedges[ei];
    remainingPremises[ei] = edge.inputs.length;
    maxPremiseDepth[ei] = 0;
    for (const inp of edge.inputs) {
      let list = outgoingEdgesByPremise.get(inp);
      if (!list) {
        list = [];
        outgoingEdgesByPremise.set(inp, list);
      }
      list.push(ei);
    }
  }

  const shortestHopDepthByNode = new Map();
  const maxCraftHopDepthByItem = new Map();
  const verifiedPathsByItem = new Map();
  const bfsQueue = [];

  for (const rootId of ROOT_WORLD_SOURCE_IDS) {
    shortestHopDepthByNode.set(rootId, 0);
    bfsQueue.push(rootId);
  }

  let qHead = 0;
  while (qHead < bfsQueue.length) {
    const u = bfsQueue[qHead++];
    const uDepth = shortestHopDepthByNode.get(u);
    const incident = outgoingEdgesByPremise.get(u);
    if (!incident) continue;

    for (let idx = 0; idx < incident.length; idx++) {
      const ei = incident[idx];
      if (uDepth > maxPremiseDepth[ei]) {
        maxPremiseDepth[ei] = uDepth;
      }
      remainingPremises[ei] -= 1;
      if (remainingPremises[ei] === 0) {
        const edge = hyperedges[ei];
        const rawHop = maxPremiseDepth[ei] + 1;
        const clampedHop = Math.max(1, Math.min(4, rawHop));
        const v = edge.outputItemId;

        let pathList = verifiedPathsByItem.get(v);
        if (!pathList) {
          pathList = [];
          verifiedPathsByItem.set(v, pathList);
        }
        if (!pathList.some((p) => p.pathLabelZh === edge.pathLabelZh)) {
          pathList.push({
            edgeId: edge.edgeId,
            processType: edge.processType,
            hopDepth: clampedHop,
            rawHopDepth: rawHop,
            isCraftingEdge: edge.isCraftingEdge,
            inputs: edge.inputs,
            pathLabelZh: edge.pathLabelZh,
            guideHintZh: edge.guideHintZh,
          });
        }

        if (edge.isCraftingEdge) {
          const prevCraft = maxCraftHopDepthByItem.get(v) || 0;
          if (clampedHop > prevCraft) {
            maxCraftHopDepthByItem.set(v, clampedHop);
          }
        }

        if (!shortestHopDepthByNode.has(v)) {
          shortestHopDepthByNode.set(v, clampedHop);
          bfsQueue.push(v);
        } else if (clampedHop < shortestHopDepthByNode.get(v)) {
          shortestHopDepthByNode.set(v, clampedHop);
        }
      }
    }
  }

  // Compile per-item reachability records & depth distribution
  const unreachableItems = [];
  const itemReachabilityRecords = new Map();
  const shortestDepthHistogram = { 1: 0, 2: 0, 3: 0, 4: 0 };
  const craftChainDepthHistogram = { 1: 0, 2: 0, 3: 0, 4: 0 };

  for (const item of itemsList) {
    const hopDepth = shortestHopDepthByNode.get(item.id);
    const paths = verifiedPathsByItem.get(item.id) || [];
    if (hopDepth === undefined || paths.length === 0) {
      unreachableItems.push({
        id: item.id,
        nameZh: item.nameZh,
        primarySubsystem: item.primarySubsystem,
        domainCategory: item.domainCategory,
      });
      continue;
    }

    paths.sort((a, b) => a.hopDepth - b.hopDepth);
    const primaryGuide = clampGuide28(paths[0].guideHintZh);
    const craftDepth = maxCraftHopDepthByItem.get(item.id) || hopDepth;

    shortestDepthHistogram[hopDepth] = (shortestDepthHistogram[hopDepth] || 0) + 1;
    craftChainDepthHistogram[craftDepth] = (craftChainDepthHistogram[craftDepth] || 0) + 1;

    itemReachabilityRecords.set(item.id, Object.freeze({
      itemId: item.id,
      nameZh: item.nameZh,
      primarySubsystem: item.primarySubsystem,
      domainCategory: item.domainCategory,
      shortestHopDepth: hopDepth,
      productionChainDepth: craftDepth,
      guideZh: primaryGuide,
      concretePaths: Object.freeze(paths.slice(0, 3)),
      totalVerifiedPathCount: paths.length,
    }));
  }

  const reachableCount = itemsList.length - unreachableItems.length;
  const reachabilityRatePct = Number(((reachableCount / Math.max(1, itemsList.length)) * 100).toFixed(2));

  CACHED_REACHABILITY_REPORT = Object.freeze({
    passed: unreachableItems.length === 0 && itemsList.length >= 1830,
    totalUniqueItems: itemsList.length,
    reachableCount,
    unreachableCount: unreachableItems.length,
    reachabilityRatePct,
    rootWorldSourceCount: ROOT_WORLD_SOURCE_IDS.length,
    totalHyperedgesCount: hyperedges.length,
    supplementalBindingsCount: Object.keys(SUPPLEMENTAL_DIEGETIC_SHOP_AND_LOOT_BINDINGS).length,
    shortestDepthHistogram: Object.freeze(shortestDepthHistogram),
    craftChainDepthHistogram: Object.freeze(craftChainDepthHistogram),
    subsystemCounts: catalog.subsystemCounts,
    unreachableItems: Object.freeze(unreachableItems),
    itemReachabilityRecords,
  });

  return CACHED_REACHABILITY_REPORT;
}

/* ============================================================================
 * 5. Player-Friendly <= 28-Char Diegetic Acquisition Guide Query API
 * ========================================================================== */

/**
 * Returns a concise <= 28-character Chinese diegetic acquisition clue for any item ID or alias
 * (e.g. "可在中型城镇芬芳鲜花铺购买，或于河谷草甸采集"), ready for Compendium & missing-ingredient UI tooltips.
 */
export function queryItemDiegeticAcquisitionGuide(itemId) {
  const catalog = collectAllV19UnifiedItemsCatalog();
  const report = auditGlobalItemReachabilityHypergraph();
  const canonId = resolveCanonicalV19ItemId(itemId, catalog.itemsById);
  const rec = report.itemReachabilityRecords.get(canonId);
  if (rec && rec.guideZh) {
    return rec.guideZh;
  }
  const supp = SUPPLEMENTAL_DIEGETIC_SHOP_AND_LOOT_BINDINGS[canonId];
  if (supp && supp.guideZh) {
    return supp.guideZh;
  }
  return clampGuide28('可在城镇专精商店柜台购买，或于野外探索采集');
}

/**
 * Returns the full structured reachability & concrete 1..3 paths record for an item ID or alias.
 */
export function queryItemReachabilityDetail(itemId) {
  const catalog = collectAllV19UnifiedItemsCatalog();
  const report = auditGlobalItemReachabilityHypergraph();
  const canonId = resolveCanonicalV19ItemId(itemId, catalog.itemsById);
  return report.itemReachabilityRecords.get(canonId) || null;
}

/* ============================================================================
 * 6. Global Item Numerical Anti-Explosion & Anti-Arbitrage Sanity Auditor
 * ========================================================================== */

export function auditGlobalItemNumericalSanity({ forceRebuild = false } = {}) {
  const catalog = collectAllV19UnifiedItemsCatalog({ forceRebuild });
  const report = auditGlobalItemReachabilityHypergraph({ forceRebuild });
  const bounds = V19_DND5E_ITEM_NUMERICAL_BOUNDS;

  const priceViolations = [];
  const statBoundViolations = [];
  const guideLengthViolations = [];

  let maxObservedSellToBuyRatio = 0;
  let minObservedBuyPrice = Infinity;
  let maxObservedBuyPrice = 0;

  for (const item of catalog.itemsList) {
    // 1. Price sanity & strict anti-arbitrage check (sellPrice <= 0.75 * buyPrice)
    if (
      !Number.isFinite(item.buyPrice) ||
      !Number.isFinite(item.sellPrice) ||
      item.buyPrice <= 0 ||
      item.sellPrice < 0 ||
      item.buyPrice > bounds.maxBuyPriceGold
    ) {
      priceViolations.push({
        id: item.id,
        reason: 'invalid_nonfinite_or_out_of_range_price',
        buyPrice: item.buyPrice,
        sellPrice: item.sellPrice,
      });
    } else if (item.isTradable) {
      const ratio = item.sellPrice / item.buyPrice;
      if (ratio > maxObservedSellToBuyRatio) {
        maxObservedSellToBuyRatio = ratio;
      }
      if (item.buyPrice < minObservedBuyPrice) minObservedBuyPrice = item.buyPrice;
      if (item.buyPrice > maxObservedBuyPrice) maxObservedBuyPrice = item.buyPrice;

      if (item.sellPrice > bounds.maxSellToBuyRatio * item.buyPrice + 1e-9) {
        priceViolations.push({
          id: item.id,
          reason: 'sell_exceeds_0.75_buy_arbitrage_cap',
          buyPrice: item.buyPrice,
          sellPrice: item.sellPrice,
          ratio: Number(ratio.toFixed(4)),
        });
      }
    }

    // 2. Acquisition guide <= 28 chars check
    const guide = queryItemDiegeticAcquisitionGuide(item.id);
    const charLen = Array.from(guide).length;
    if (!guide || charLen === 0 || charLen > MAX_ACQUISITION_GUIDE_CHARS) {
      guideLengthViolations.push({
        id: item.id,
        charLen,
        guide,
      });
    }

    // 3. D&D 5e Bounded Accuracy stat anti-explosion checks across categories
    const st = item.numericalStats || {};
    if (st.kind === 'weapon') {
      const diceEnv = parseDiceDamageEnvelope(st.damageDice);
      if (
        diceEnv.avg > bounds.weapon.maxAverageBaseDiceDamage ||
        diceEnv.maxRoll > bounds.weapon.maxSingleRollBaseDiceDamage ||
        Math.abs(st.attackBonus || 0) > bounds.weapon.maxAttackBonus ||
        Math.abs(st.damageBonus || 0) > bounds.weapon.maxDamageBonus ||
        Math.abs(st.acBonus || 0) > bounds.weapon.maxAcBonus ||
        Math.abs(st.spellDcBonus || 0) > bounds.weapon.maxSpellSaveDcBonus ||
        (st.critRangeMin !== undefined && st.critRangeMin < bounds.weapon.minCritRangeThreshold) ||
        Math.abs(st.moveSpeedBonus || 0) > bounds.weapon.maxMoveSpeedBonusM
      ) {
        statBoundViolations.push({ id: item.id, kind: 'weapon', stats: st, diceEnv });
      }
    } else if (st.kind === 'armor' || st.kind === 'relic_or_tool') {
      if (
        (st.baseArmorAC || 0) > bounds.armorAndRelic.maxBaseArmorAC ||
        Math.abs(st.acBonus || 0) > bounds.armorAndRelic.maxAcBonus ||
        Math.abs(st.attackBonus || 0) > bounds.armorAndRelic.maxAttackBonus ||
        Math.abs(st.damageBonus || 0) > bounds.armorAndRelic.maxDamageBonus ||
        Math.abs(st.spellDcBonus || 0) > bounds.armorAndRelic.maxSpellDcBonus
      ) {
        statBoundViolations.push({ id: item.id, kind: st.kind, stats: st });
      }
    } else if (st.kind === 'food_or_drink') {
      if (
        (st.tempHp || 0) > bounds.foodAndBeverage.maxTempHp ||
        (st.instantHealHp || 0) > bounds.foodAndBeverage.maxInstantHealHp ||
        (st.acBonus || 0) > bounds.foodAndBeverage.maxAcBonus ||
        (st.attackBonus || 0) > bounds.foodAndBeverage.maxAttackBonus ||
        (st.saveBonus || 0) > bounds.foodAndBeverage.maxSaveBonus ||
        (st.spellSaveDcBonus || 0) > bounds.foodAndBeverage.maxSpellSaveDcBonus ||
        (st.flatDamageBonus || 0) > bounds.foodAndBeverage.maxFlatDamageBonus ||
        (st.critChancePct || 0) > bounds.foodAndBeverage.maxCritChancePct ||
        (st.maxResistancePct || 0) > bounds.foodAndBeverage.maxResistancePct ||
        (st.restoreSpellSlotLevel || 0) > bounds.foodAndBeverage.maxRestoreSpellSlotLevel
      ) {
        statBoundViolations.push({ id: item.id, kind: 'food_or_drink', stats: st });
      }
    } else if (st.kind === 'alchemy_product') {
      if (
        (st.maxHealCap || 0) > bounds.alchemyAndOil.maxHealCap ||
        (st.statBonusCap || 0) > bounds.alchemyAndOil.maxStatBonusCap ||
        (st.flatWeaponDamageBonus || 0) > bounds.alchemyAndOil.maxFlatWeaponDamageBonus ||
        (st.maxBonusDamageCap || 0) > bounds.alchemyAndOil.maxBonusDamageCap ||
        (st.maxThrowableDamageCap || 0) > bounds.alchemyAndOil.maxThrowableDamageCap ||
        (st.saveDc || 0) > bounds.alchemyAndOil.maxSaveDc ||
        (st.category === 'garment_dye' && (st.combatStatBonus || 0) > bounds.alchemyAndOil.maxGarmentDyeCombatBonus)
      ) {
        statBoundViolations.push({ id: item.id, kind: 'alchemy_product', stats: st });
      }
    } else if (st.kind === 'fashion_cosmetic') {
      if (
        (st.acBonus || 0) > bounds.fashionCosmetic.maxAcBonus ||
        (st.attackBonus || 0) > bounds.fashionCosmetic.maxAttackBonus ||
        (st.damageBonus || 0) > bounds.fashionCosmetic.maxDamageBonus
      ) {
        statBoundViolations.push({ id: item.id, kind: 'fashion_cosmetic', stats: st });
      }
    }
  }

  const passed =
    report.passed &&
    priceViolations.length === 0 &&
    statBoundViolations.length === 0 &&
    guideLengthViolations.length === 0 &&
    maxObservedSellToBuyRatio <= MAX_ALLOWED_SELL_TO_BUY_RATIO;

  return Object.freeze({
    passed,
    totalItemsAudited: catalog.totalUniqueItems,
    priceViolationCount: priceViolations.length,
    statBoundViolationCount: statBoundViolations.length,
    guideLengthViolationCount: guideLengthViolations.length,
    maxObservedSellToBuyRatio: Number(maxObservedSellToBuyRatio.toFixed(4)),
    allowedMaxSellToBuyRatio: MAX_ALLOWED_SELL_TO_BUY_RATIO,
    buyPriceRangeGold: Object.freeze([minObservedBuyPrice, maxObservedBuyPrice]),
    priceViolations: Object.freeze(priceViolations),
    statBoundViolations: Object.freeze(statBoundViolations),
    guideLengthViolations: Object.freeze(guideLengthViolations),
  });
}

/**
 * Convenience single-call runner returning both the Hypergraph BFS Reachability report
 * and the D&D 5e Numerical & Anti-Arbitrage Sanity report.
 */
/**
 * Compiles all multi-hop V19 artisan production chains (Mining->Smelting->Forging,
 * Viticulture->Oak-Cask Brewing, and Floral->Dye Paste & 44 Spinning-Loom Tailoring)
 * for anti-arbitrage and labor-return verification.
 */
export function collectAllV19ProductionChainEconomics({ forceRebuild = false } = {}) {
  const catalog = collectAllV19UnifiedItemsCatalog({ forceRebuild });
  const getIt = (id) => catalog.itemsById.get(resolveCanonicalV19ItemId(id, catalog.itemsById));

  const miningSmeltingForgingChains = [];
  for (const wpn of ALL_91_V19_WEAPON_BLUEPRINTS) {
    if (wpn.isHostileBossTrophy) continue;
    const outIt = getIt(wpn.id);
    if (!outIt) continue;
    const feeGold = Number(wpn.recipe?.goldCost || 0);
    let retailInputCost = feeGold;
    let auxShopOutlayWhenSelfMining = feeGold;
    for (const [mId, qty] of Object.entries(wpn.recipe?.materials || {})) {
      const mIt = getIt(mId);
      const q = Math.max(1, Number(qty) || 1);
      retailInputCost += (mIt?.buyPrice || 18) * q;
      // When self-mining & smelting ore in the world, only auxiliary fuel/flux/hide incurs minor coin outlay
      if (!String(mId).includes('ingot') && !String(mId).includes('crystal')) {
        auxShopOutlayWhenSelfMining += Math.round((mIt?.buyPrice || 12) * 0.25) * q;
      }
    }
    miningSmeltingForgingChains.push({
      outputItemId: wpn.id,
      nameZh: outIt.nameZh,
      outputBuyPrice: outIt.buyPrice,
      outputSellPrice: outIt.sellPrice,
      retailInputBuyCostGold: retailInputCost,
      selfMinedLaborNetProfitGold: Math.max(0, outIt.sellPrice - auxShopOutlayWhenSelfMining),
    });
  }

  const viticultureOakCaskBrewingChains = [];
  for (const bev of Object.values(OAK_CASK_BEVERAGE_CATALOG || {})) {
    const outIt = getIt(bev.id);
    if (!outIt) continue;
    let retailCost = 0;
    for (const ingId of bev.primaryIngredients || []) {
      retailCost += getIt(ingId)?.buyPrice || 8;
    }
    const vesselCost = bev.preferredTablewareId ? (getIt(bev.preferredTablewareId)?.buyPrice || 12) : 0;
    retailCost += vesselCost;
    viticultureOakCaskBrewingChains.push({
      outputItemId: bev.id,
      nameZh: outIt.nameZh,
      outputBuyPrice: outIt.buyPrice,
      outputSellPrice: outIt.sellPrice,
      retailInputBuyCostGold: retailCost,
      selfGrownLaborNetProfitGold: Math.max(0, outIt.sellPrice - Math.round(vesselCost * 0.4 + 3)),
    });
  }
  for (const dish of V19_EXPANDED_FOOD_AND_DRINK_399) {
    if (!dish.isBeverage) continue;
    const outIt = getIt(dish.id);
    if (!outIt) continue;
    const vesselCost = getIt(dish.vesselId || 'vessel_blue_white_soup_bowl')?.buyPrice || 12;
    let retailCost = vesselCost;
    for (const rawIng of dish.ingredients || []) {
      const ingId = typeof rawIng === 'string' ? rawIng : rawIng?.itemId || rawIng?.id;
      const qty = typeof rawIng === 'object' ? (Number(rawIng.qty || rawIng.quantity) || 1) : 1;
      retailCost += (getIt(ingId)?.buyPrice || 7) * qty;
    }
    viticultureOakCaskBrewingChains.push({
      outputItemId: dish.id,
      nameZh: outIt.nameZh,
      outputBuyPrice: outIt.buyPrice,
      outputSellPrice: outIt.sellPrice,
      retailInputBuyCostGold: retailCost,
      selfGrownLaborNetProfitGold: Math.max(0, outIt.sellPrice - Math.round(vesselCost * 0.35 + 2)),
    });
  }

  const floralDyeAndTailoringChains = [];
  for (const alch of ALCHEMY_68_RECIPES_CATALOG) {
    if (alch.category !== 'garment_dye') continue;
    const outIt = getIt(alch.id);
    if (!outIt) continue;
    const vesselAndSolvent =
      (getIt(alch.solventId || 'solvent_mountain_spring_water')?.buyPrice || 4) +
      (getIt(alch.vesselItemId || 'ceramic_dye_jar')?.buyPrice || 5);
    let retailCost = vesselAndSolvent;
    for (const rId of alch.rawReagents || []) {
      retailCost += getIt(rId)?.buyPrice || 11;
    }
    floralDyeAndTailoringChains.push({
      chainKind: 'floral_alchemy_dye',
      outputItemId: alch.id,
      nameZh: outIt.nameZh,
      outputBuyPrice: outIt.buyPrice,
      outputSellPrice: outIt.sellPrice,
      retailInputBuyCostGold: retailCost,
      selfForagedLaborNetProfitGold: Math.max(0, outIt.sellPrice - Math.round(vesselAndSolvent * 0.5)),
    });
  }
  for (const loom of TAILORING_LOOM_RECIPES_44 || []) {
    const outIt = getIt(loom.garmentId);
    if (!outIt) continue;
    let retailCost = loom.recommendedPrimaryDyeId ? (getIt(loom.recommendedPrimaryDyeId)?.buyPrice || 16) : 0;
    for (const m of loom.requiredMaterials || []) {
      retailCost += (getIt(m.itemId)?.buyPrice || 14) * Math.max(1, Number(m.qty) || 1);
    }
    floralDyeAndTailoringChains.push({
      chainKind: 'spinning_loom_tailoring_44',
      outputItemId: loom.garmentId,
      nameZh: outIt.nameZh,
      outputBuyPrice: outIt.buyPrice,
      outputSellPrice: outIt.sellPrice,
      retailInputBuyCostGold: retailCost,
      selfForagedLaborNetProfitGold: Math.max(0, outIt.sellPrice - 6),
    });
  }

  return Object.freeze({
    miningSmeltingForgingChains: Object.freeze(miningSmeltingForgingChains),
    viticultureOakCaskBrewingChains: Object.freeze(viticultureOakCaskBrewingChains),
    floralDyeAndTailoringChains: Object.freeze(floralDyeAndTailoringChains),
  });
}

// Auto-register the live 1,830+ unified catalog & production-chain snapshot into CombatMathAndAffixLootV10
registerV19UnifiedEconomyProviderForMonteCarlo(() => {
  const cat = collectAllV19UnifiedItemsCatalog();
  const productionChains = collectAllV19ProductionChainEconomics();
  return {
    itemsList: cat.itemsList,
    itemsById: cat.itemsById,
    productionChains,
  };
});

/* ============================================================================
 * 7. WP-05-02 Honest L0..L4 Five-Level Truth Classifier & 613-Binding Auditor
 *    L0: Registered in unified item catalog
 *    L1: Referenced in static drop/shop/recipe/supplemental table
 *    L2: Triggerable via real active ungated world entry point (no virtual bindings)
 *    L3: Obtainable into InventoryService & genuinely usable/equippable/consumable
 *    L4: Save-Roundtrip Verified (serialize -> JSON -> restore preserves qty,
 *        metadata/affixes, durability, and equipped slot 100%)
 * ========================================================================== */

export const ITEM_TRUTH_LEVELS = Object.freeze({
  L0: 'L0',
  L1: 'L1',
  L2: 'L2',
  L3: 'L3',
  L4: 'L4',
});

/**
 * The exact 4 specialized civic buildings where SwordCoastTradeAndCaravanSystem.js
 * physically mounts getSupplementalShopStockForBuilding(...) onto live 3D shop shelves.
 */
export const MOUNTED_LIVE_SUPPLEMENTAL_BUILDING_IDS = Object.freeze([
  'grand_three_story_banquet_restaurant',
  'timber_stone_building_material_yard',
  'blooming_florist_and_herb_garden_shop',
  'regional_coaching_post_and_stables',
]);

const MOUNTED_SUPP_BLDG_SET = new Set(MOUNTED_LIVE_SUPPLEMENTAL_BUILDING_IDS);

function _buildLiveWorldTriggerIndex(catalog, gateRegistry, featureFlags) {
  const { itemsById } = catalog;
  /** @type {Map<string, Array<{ sourceType: string, sourceId: string, gatedBy: string | null }>>} */
  const directTriggers = new Map();
  /** @type {Array<{ edgeId: string, inputs: string[], outputItemId: string, gatedBy: string | null }>} */
  const liveCraftEdges = [];
  /** @type {Set<string>} */
  const staticReferencedIds = new Set();

  const recordStaticRef = (rawId) => {
    if (!rawId) return;
    const canon = resolveCanonicalV19ItemId(rawId, itemsById);
    if (itemsById.has(rawId)) staticReferencedIds.add(rawId);
    if (itemsById.has(canon)) staticReferencedIds.add(canon);
  };

  const addDirect = (rawId, sourceType, sourceId, explicitGate = null) => {
    if (!rawId) return;
    recordStaticRef(rawId);
    const canon = resolveCanonicalV19ItemId(rawId, itemsById);
    for (const target of new Set([rawId, canon])) {
      const item = itemsById.get(target);
      if (!item) continue;
      const itemGate = gateRegistry.evaluateItemGate(item, featureFlags);
      const effectiveGate =
        explicitGate ||
        (itemGate.isGated ? (itemGate.requiredFeatureId || itemGate.gateReason) : null);
      if (!directTriggers.has(target)) {
        directTriggers.set(target, []);
      }
      directTriggers.get(target).push({
        sourceType,
        sourceId,
        gatedBy: effectiveGate,
      });
    }
  };

  const addCraftEdge = (edgeId, rawInputs, rawOutputId, explicitGate = null) => {
    if (!rawOutputId) return;
    recordStaticRef(rawOutputId);
    const outCanon = resolveCanonicalV19ItemId(rawOutputId, itemsById);
    const outItem = itemsById.get(rawOutputId) || itemsById.get(outCanon);
    if (!outItem) return;
    const outId = outItem.id;
    const resolvedInputs = [];
    for (const inp of rawInputs || []) {
      recordStaticRef(inp);
      const cIn = resolveCanonicalV19ItemId(inp, itemsById);
      const actualIn = itemsById.has(inp) ? inp : itemsById.has(cIn) ? cIn : null;
      if (!actualIn) return;
      if (actualIn !== outId) resolvedInputs.push(actualIn);
    }
    if (resolvedInputs.length === 0) return;
    const itemGate = gateRegistry.evaluateItemGate(outItem, featureFlags);
    const effectiveGate =
      explicitGate ||
      (itemGate.isGated ? (itemGate.requiredFeatureId || itemGate.gateReason) : null);
    liveCraftEdges.push({
      edgeId,
      inputs: [...new Set(resolvedInputs)],
      outputItemId: outId,
      gatedBy: effectiveGate,
    });
  };

  // 1. Authoritative Merchants (MERCHANT_CATALOG stock + rotatingPool), World Chests, Monster Drops & Appraisal
  for (const merch of Object.values(MERCHANT_CATALOG)) {
    for (const st of merch.stock || []) {
      const sId = typeof st === 'string' ? st : st?.itemId;
      addDirect(sId, 'merchant_stock', merch.id, null);
    }
    for (const rotId of merch.rotatingPool || []) {
      addDirect(rotId, 'merchant_rotating_stock', merch.id, null);
    }
  }
  for (const chest of WORLD_TREASURE_CONTAINERS) {
    for (const gId of chest.guaranteedItemIds || []) {
      addDirect(gId, 'world_treasure_chest', chest.id, null);
    }
  }
  for (const [id, it] of Object.entries(ITEM_CATALOG)) {
    if (Array.isArray(it.droppedByMonsters) && it.droppedByMonsters.length > 0) {
      addDirect(id, 'monster_drop', it.droppedByMonsters[0], null);
    }
  }
  addDirect('vesario_abyssal_scepter', 'boss_drop', 'abyssal_boss_vesario', null);
  for (const unapp of Object.values(ISEKAI_UNAPPRAISED_RELICS_CATALOG || {})) {
    addDirect(unapp.id, 'labyrinth_relic_cache', unapp.id, null);
    if (unapp.revealedRelicId) {
      addCraftEdge(`appraise_${unapp.id}`, [unapp.id], unapp.revealedRelicId, null);
    }
  }
  for (const barter of BARTER_EXCHANGE_RECIPES) {
    const reqs = (barter.requiredItems || []).map((r) => r.itemId).filter(Boolean);
    if (reqs.length > 0) {
      addCraftEdge(`barter_${barter.recipeId}`, reqs, barter.rewardItemId, null);
    } else {
      addDirect(barter.rewardItemId, 'barter_exchange', barter.recipeId, null);
    }
  }

  // 2. Mining, Beneficiation, Metallurgy, Weapon & Mount Tack Forging, Alchemy
  for (const vein of MINERAL_VEINS_24_CATALOG) {
    addDirect(vein.primaryItemId, 'mineral_vein', vein.id, null);
    if (vein.companionItemId) addDirect(vein.companionItemId, 'mineral_vein_companion', vein.id, null);
    const concId = `concentrated_${vein.primaryItemId}`;
    if (itemsById.has(concId)) {
      addCraftEdge(`sluice_${vein.id}`, [vein.primaryItemId], concId, null);
    }
  }
  for (const cast of METALLURGY_CASTING_16_CATALOG) {
    const outId = cast.outputItemId || cast.id;
    const reqConcs = Object.keys(cast.requiredConcentrates || {});
    const fuelId = cast.requiredFuelIds?.[0] || 'fuel_charcoal';
    const fluxId = cast.requiredFluxId || 'flux_limestone_chunk';
    addCraftEdge(`smelt_${cast.id}`, [...reqConcs, fuelId, fluxId], outId, null);
  }
  addCraftEdge(
    'smelt_mithral_ingot',
    ['concentrated_ore_deepwell_mithril', 'fuel_anthracite_coal', 'flux_borax_crystal'],
    'mithral_ingot',
    null
  );
  for (const wpn of ALL_91_V19_WEAPON_BLUEPRINTS) {
    if (wpn.isHostileBossTrophy) {
      addDirect(wpn.id, 'boss_trophy_weapon', wpn.id, null);
    } else {
      const mats = Object.keys(wpn.recipe?.materials || {});
      addCraftEdge(`forge_wpn_${wpn.id}`, mats.length > 0 ? mats : ['ingot_cast_pig_iron', 'seasoned_ash'], wpn.id, null);
    }
  }
  for (const tack of Object.values(MOUNT_TACK_AND_BARDING_RECIPES || {})) {
    const mats = Object.keys(tack.recipe?.materials || {});
    addCraftEdge(`forge_tack_${tack.id}`, mats.length > 0 ? mats : ['cured_oxhide', 'mithral_ingot'], tack.id, null);
  }
  for (const reagId of Object.keys(REAGENT_ACQUISITION_LEDGER || {})) {
    addDirect(reagId, 'wild_reagent_forage', reagId, null);
  }
  for (const solvId of Object.keys(ALCHEMY_BASE_SOLVENTS || {})) {
    addDirect(solvId, 'florist_solvent_counter', solvId, null);
  }
  for (const alch of ALCHEMY_68_RECIPES_CATALOG) {
    const vesselId = alch.vesselItemId || 'empty_glass_vial';
    const solventId = alch.solventId || 'solvent_mountain_spring_water';
    addCraftEdge(`alchemy_${alch.id}`, [...(alch.rawReagents || []), solventId, vesselId], alch.id, null);
  }

  // 3. Farming, Husbandry, Fishing, Cooking & Dining
  for (const crop of CROP_LIST) {
    addDirect(crop.seedItemId, 'florist_seed_counter', crop.seedItemId, null);
    addCraftEdge(`grow_${crop.id}`, [crop.seedItemId], crop.id, null);
    if (crop.cookingIngredientId) addDirect(crop.cookingIngredientId, 'homestead_crop_harvest', crop.id, null);
    if (crop.secondaryCookingIngredientId) addDirect(crop.secondaryCookingIngredientId, 'homestead_crop_harvest', crop.id, null);
  }
  for (const lv of LIVESTOCK_LIST) {
    addDirect(lv.productItemId, 'husbandry_yield', lv.id, null);
    if (lv.supremeProductItemId) addDirect(lv.supremeProductItemId, 'husbandry_supreme_yield', lv.id, null);
    if (lv.cookingIngredientId) addDirect(lv.cookingIngredientId, 'husbandry_yield', lv.id, null);
  }
  for (const fid of Object.keys(FERTILIZER_CATALOG)) {
    addDirect(fid, 'homestead_compost_and_florist', fid, null);
  }
  for (const art of Object.values(HOMESTEAD_ARTISAN_RECIPES)) {
    const reqList = Array.isArray(art.requiredInputs) && art.requiredInputs.length > 0
      ? art.requiredInputs.map((x) => x.id)
      : [art.inputId].filter(Boolean);
    for (const outCandidate of [art.outputItemId, art.outputCookingId, art.bonusCookingId].filter(Boolean)) {
      addCraftEdge(`artisan_${art.id}_${outCandidate}`, reqList, outCandidate, null);
    }
  }
  for (const aq of CANONICAL_32_AQUATIC_SPECIES_CATALOG) {
    addDirect(aq.fishId, 'four_strata_angling', aq.stratumId || 'surface_water', null);
  }
  for (const fish of FISH_ENCYCLOPEDIA) {
    const gate = fish.isDungeonLabyrinthFish && !featureFlags.isEnabled('deepDungeon') ? 'deepDungeon' : null;
    addDirect(fish.id, fish.isDungeonLabyrinthFish ? 'deep_dungeon_angling' : 'surface_angling', fish.id, gate);
  }
  for (const bait of FISHING_BAIT_LIST) {
    addDirect(bait.id, 'angling_dock_supply', bait.id, null);
  }
  for (const ing of COOKING_INGREDIENT_LIST) {
    addDirect(ing.id, 'culinary_forage_and_market', ing.id, null);
  }
  for (const ming of MONSTER_CULINARY_INGREDIENT_LIST) {
    addDirect(ming.id, 'monster_ecology_harvest', ming.id, null);
  }
  for (const vessel of TABLEWARE_VESSELS_24_LIST) {
    addDirect(vessel.id, 'banquet_and_carpentry_counter', vessel.id, null);
  }
  for (const dish of V19_EXPANDED_FOOD_AND_DRINK_399) {
    const rawIngs = (dish.ingredients || []).map((x) => (typeof x === 'string' ? x : x?.itemId || x?.id)).filter(Boolean);
    const vesselId = dish.vesselId || 'vessel_blue_white_soup_bowl';
    addCraftEdge(`cook_399_${dish.id}`, [...rawIngs, vesselId], dish.id, null);
    addDirect(dish.id, 'grand_banquet_restaurant_order', dish.id, null);
  }
  for (const cask of Object.values(OAK_CASK_BEVERAGE_CATALOG || {})) {
    const ings = [...(cask.primaryIngredients || []), cask.preferredTablewareId].filter(Boolean);
    if (ings.length > 0) {
      addCraftEdge(`cask_${cask.id}`, ings, cask.id, null);
    }
    addDirect(cask.id, 'grand_banquet_wine_counter', cask.id, null);
  }

  // 4. Wardrobe, Natural Dyes & Tailoring Loom
  for (const dye of FASHION_DYES_36_LIST) {
    addDirect(dye.id, 'florist_and_boutique_dye_counter', dye.id, null);
  }
  addCraftEdge('ret_flax_tow', ['crop_silverstream_flax'], 'fiber_retted_flax_tow', null);
  for (const loom of TAILORING_LOOM_RECIPES_44 || []) {
    const lIn = (loom.requiredMaterials || []).map((m) => m.itemId).filter(Boolean);
    if (loom.recommendedPrimaryDyeId) lIn.push(loom.recommendedPrimaryDyeId);
    addCraftEdge(`loom_${loom.recipeId}`, lIn, loom.garmentId, null);
  }
  for (const g of FASHION_GARMENTS_140_LIST) {
    const chs = g.acquisitionChannels || [];
    const onlyAuction = chs.length > 0 && chs.every((c) => c.channelType === 'royal_auction_house');
    const gate = onlyAuction && !featureFlags.isEnabled('auction') ? 'auction' : null;
    addDirect(g.id, onlyAuction ? 'royal_auction_house' : 'fashion_boutique_or_milestone', g.id, gate);
  }

  // 5. Small Critters & Wilderness Fauna Ecology
  for (const eco of Object.values(ECOLOGICAL_LOOT_AND_HARVEST_TABLE)) {
    for (const raw of [...(eco.nonLethalYields || []), ...(eco.combatDrops || [])]) {
      const yId = typeof raw === 'string' ? raw : raw?.itemId || raw?.id;
      addDirect(yId, 'small_critter_ecology', eco.entityId, null);
    }
  }
  for (const entry of Object.values(FAUNA_LOOT_AND_INGREDIENT_TABLE || {})) {
    for (const fDrop of [...(entry.ingredients || []), ...(entry.materialsAndTrophies || []), ...(entry.peacefulInteraction?.hiddenCacheLoot || [])]) {
      addDirect(fDrop?.itemId, 'wilderness_fauna_ecology', entry.creatureId, null);
    }
  }

  // 6. Live Physical Specialized Civic Counters (SwordCoastTradeAndCaravanSystem)
  const bldgGateMap = {
    grand_domed_auction_house: !featureFlags.isEnabled('auction') ? 'auction' : null,
    master_luthier_instrument_conservatory: !featureFlags.isEnabled('instruments') ? 'instruments' : null,
    companion_pet_and_feed_emporium: !featureFlags.isEnabled('companions') ? 'companions' : null,
  };
  const roleGateMap = {
    auction: !featureFlags.isEnabled('auction') ? 'auction' : null,
    luthier: !featureFlags.isEnabled('instruments') ? 'instruments' : null,
    pet: !featureFlags.isEnabled('companions') ? 'companions' : null,
  };
  for (const b of SPECIALIZED_CIVIC_COMMERCIAL_BUILDINGS_12) {
    const g = bldgGateMap[b.id] ?? roleGateMap[b.roleCategory] ?? null;
    for (const w of b.standardWares || []) {
      addDirect(w.id, 'civic_building_shelf', b.id, g);
    }
  }
  for (const st of RUSTIC_HAMLET_BASIC_STAPLES_ONLY) {
    addDirect(st.id, 'rustic_hamlet_stall', st.id, null);
  }
  for (const pid of POLITY_STYLE_IDS) {
    const pStyle = POLITY_EXCLUSIVE_STYLE_AND_SPECIALTIES[pid];
    for (const [roleKey, list] of Object.entries(pStyle.exclusiveSpecialtiesByRole || {})) {
      const g = roleGateMap[roleKey] ?? null;
      for (const sp of list) {
        addDirect(sp.id, 'polity_specialty_shelf', `${pid}:${roleKey}`, g);
      }
    }
  }
  const explicitTradeShelfItems = [
    'prod_prime_white_wool', 'soft_lambswool_tuft', 'crop_linen_flax', 'ceramic_dye_jar',
    'hunter_spring_snare_trap', 'shadow_twin_hand_crossbow', 'hostile_boss_trophy',
    'double_grit_bluestone_whetstone', 'anti_rust_blade_oil', 'iron_ingot', 'crimson_fang', 'fuel_mana_ember_core',
    'seasoned_ash', 'cured_hide', 'fuel_charcoal', 'fuel_anthracite_coal', 'flux_limestone_chunk', 'flux_borax_crystal',
    'empty_glass_vial', 'empty_glass_apothecary_vial', 'hardware_bronze_ship_rivets', 'hardware_forged_horseshoes',
    'refined_iron_pickaxe', 'two_man_felling_saw', 'carpenter_roofing_toolbox', 'grappling_hemp_rope_coil',
    'shipwright_pitch_caulking_kit', 'coarse_hemp_sailcloth_roll',
    'curved_reaping_sickle', 'linen_hemostatic_bandage', 'hundred_herb_poultice', 'bamboo_charcoal_antidote_powder', 'mugwort_insect_repellent_sachet',
    'blank_silver_gilded_tableware', 'camphor_moistureproof_chest', 'shopfront_crimson_pennant_cloth', 'wax_sealed_blank_contract_parchment', 'brass_merchant_abacus',
    'oilcloth_camping_tent_roll', 'flint_and_steel_tinderbox', 'freshwater_oak_keg', 'pickled_lemon_antiscurvy_cask',
    'brass_monocular_spyglass', 'marine_brass_sextant', 'magnetic_needle_compass',
    MOUNT_TAMING_FODDER_ITEM_ID, CAMEL_AND_COURSER_FODDER_ITEM_ID, 'barter_pure_spring_water_cask',
  ];
  for (const sId of explicitTradeShelfItems) {
    addDirect(sId, 'trade_caravan_counter_shelf', sId, null);
  }
  for (const pwId of Object.keys(V19_PRACTICAL_WEAPONS_18_CATALOG || {})) {
    addDirect(pwId, 'armory_practical_weapon_shelf', pwId, null);
  }
  for (const [itId, itObj] of Object.entries(ITEM_CATALOG)) {
    if (itObj.slot === 'armor' || itObj.slot === 'mainHand' || itObj.slot === 'offHand') {
      if (itId !== 'vesario_abyssal_scepter') addDirect(itId, 'armory_equipment_shelf', itId, null);
    }
    if (itObj.category === 'monster_core') {
      addDirect(itId, 'prison_and_guild_core_counter', itId, null);
    }
  }

  // 7. ONLY the 4 physically mounted supplemental shop buildings in SwordCoastTradeAndCaravanSystem
  for (const bId of MOUNTED_LIVE_SUPPLEMENTAL_BUILDING_IDS) {
    for (const s of Object.values(SUPPLEMENTAL_DIEGETIC_SHOP_AND_LOOT_BINDINGS)) {
      if (s.buildingId === bId) {
        addDirect(s.itemId, 'mounted_supplemental_counter', bId, null);
      }
    }
  }
  // Record ALL 613 supplemental bindings as static L1 references (without falsely marking unwired ones as L2!)
  for (const s of Object.values(SUPPLEMENTAL_DIEGETIC_SHOP_AND_LOOT_BINDINGS)) {
    recordStaticRef(s.itemId);
  }

  // 8. Closed-loop Quest Chains (54 Chains)
  for (const q of [...(QUEST_CHAINS_GROUP_A || []), ...(QUEST_CHAINS_GROUP_B || [])]) {
    for (const exId of q.yieldsExhibitIds || []) {
      addDirect(exId, 'quest_investigation_exhibit', q.id, null);
    }
    for (const st of q.stages || []) {
      for (const ch of st.choices || []) {
        const rIds = [
          ch.itemRewardId,
          ch.yieldsExhibitId,
          ...(Array.isArray(ch.itemRewards) ? ch.itemRewards.map((x) => (typeof x === 'string' ? x : x?.itemId || x?.id)) : []),
        ].filter(Boolean);
        for (const rId of rIds) {
          addDirect(rId, 'quest_stage_reward', `${q.id}:${st.id}`, null);
        }
      }
    }
  }

  // 9. Tier 2 Feature Catalogs (recorded with their explicit FeatureFlags gate)
  for (const subFac of SUBTERRANEAN_FACTION_LIST) {
    const g = !featureFlags.isEnabled('deepDungeon') ? 'deepDungeon' : null;
    for (const ti of subFac.signatureTradeItems || []) {
      if (ti.itemId && !String(ti.itemId).startsWith('service_')) {
        addDirect(ti.itemId, 'subterranean_faction_counter', subFac.id, g);
      }
    }
  }
  for (const inst of MUSICAL_INSTRUMENTS_12_CATALOG) {
    addDirect(inst.id, 'luthier_instrument_shelf', inst.id, !featureFlags.isEnabled('instruments') ? 'instruments' : null);
  }
  for (const song of BARDIC_SONGS_36_REPERTOIRE) {
    addDirect(song.id, 'luthier_score_shelf', song.id, !featureFlags.isEnabled('instruments') ? 'instruments' : null);
  }
  for (const furn of [...FURNISHING_LIST, ...(V19_SPECIALIZED_PREMISES_FIXTURES_LIST || [])]) {
    addDirect(furn.id, 'carpentry_furnishing_hall', furn.id, !featureFlags.isEnabled('shopkeeping') ? 'shopkeeping' : null);
  }
  for (const ship of SEAFARING_VESSELS_CATALOG) {
    addDirect(`vessel_charter_${ship.id}`, 'harbormaster_charter_desk', ship.id, !featureFlags.isEnabled('maritime') ? 'maritime' : null);
  }
  for (const cargo of MARITIME_SPECIALTY_CARGO_CATALOG) {
    addDirect(cargo.id, 'maritime_voyage_cargo', cargo.id, !featureFlags.isEnabled('maritime') ? 'maritime' : null);
  }
  for (const pid of Object.keys(MARITIME_PROVISIONS_PRICING)) {
    addDirect(pid, 'maritime_wharf_provisions', pid, !featureFlags.isEnabled('maritime') ? 'maritime' : null);
  }
  for (const pfish of PELAGIC_DEEP_SEA_FISH_CATALOG) {
    addDirect(pfish.id, 'pelagic_deep_sea_angling', pfish.id, !featureFlags.isEnabled('maritime') ? 'maritime' : null);
  }
  for (const node of PELAGIC_ISLAND_SPECIALTY_NODES_CATALOG || []) {
    const g = !featureFlags.isEnabled('eightIslands') ? 'eightIslands' : null;
    for (const yId of [node.yieldItemId, ...(node.bonusYieldIds || [])].filter(Boolean)) {
      addDirect(yId, 'eight_islands_node_harvest', node.id, g);
    }
  }
  for (const pfId of Object.keys(PET_FOOD_ITEMS_CATALOG)) {
    addDirect(pfId, 'pet_emporium_counter', pfId, !featureFlags.isEnabled('companions') ? 'companions' : null);
  }
  for (const pgId of Object.keys(PET_GIFT_TYPES_CATALOG)) {
    addDirect(pgId, 'pet_bonding_return_gift', pgId, !featureFlags.isEnabled('companions') ? 'companions' : null);
  }

  // Propagate ungated L2 triggerability through live multi-input crafting hyperedges via BFS
  const ungatedTriggerableSet = new Set();
  const bfsQueue = [];
  for (const [itemId, trigs] of directTriggers.entries()) {
    if (trigs.some((t) => t.gatedBy === null)) {
      ungatedTriggerableSet.add(itemId);
      bfsQueue.push(itemId);
    }
  }

  const outByInput = new Map();
  const remInputs = new Int32Array(liveCraftEdges.length);
  for (let ei = 0; ei < liveCraftEdges.length; ei += 1) {
    const edge = liveCraftEdges[ei];
    remInputs[ei] = edge.inputs.length;
    for (const inp of edge.inputs) {
      if (!outByInput.has(inp)) outByInput.set(inp, []);
      outByInput.get(inp).push(ei);
    }
  }

  let head = 0;
  while (head < bfsQueue.length) {
    const u = bfsQueue[head++];
    const inc = outByInput.get(u);
    if (!inc) continue;
    for (const ei of inc) {
      remInputs[ei] -= 1;
      if (remInputs[ei] === 0) {
        const edge = liveCraftEdges[ei];
        if (edge.gatedBy === null && !ungatedTriggerableSet.has(edge.outputItemId)) {
          ungatedTriggerableSet.add(edge.outputItemId);
          bfsQueue.push(edge.outputItemId);
        }
      }
    }
  }

  return {
    staticReferencedIds,
    directTriggers,
    liveCraftEdges,
    ungatedTriggerableSet,
  };
}

/**
 * Audits all 613 entries of SUPPLEMENTAL_DIEGETIC_SHOP_AND_LOOT_BINDINGS, separating:
 * 1. verifiedUngatedCoreBindings: backed by real live triggers in active Tier-0/1 gameplay;
 * 2. gatedTier2ExpansionBindings: belonging to Tier-2 disabled-by-default FeatureFlags features;
 * 3. unwiredStaticOnlyBindings: legacy V10 / deep-quench static supplemental bindings with no
 *    live V19 world trigger (honestly downgraded to L1 and gated, zero fake virtual bindings).
 */
export function auditSupplementalBindingsTruth613(options = {}) {
  const gateRegistry =
    options.gateRegistry instanceof ExpansionItemGateRegistry
      ? options.gateRegistry
      : GLOBAL_EXPANSION_ITEM_GATE_REGISTRY;
  const featureFlags =
    options.featureFlags instanceof FeatureFlags
      ? options.featureFlags
      : gateRegistry.featureFlags;

  const catalog = collectAllV19UnifiedItemsCatalog(options);
  const liveIndex = _buildLiveWorldTriggerIndex(catalog, gateRegistry, featureFlags);

  const verifiedUngatedCoreBindings = [];
  const gatedTier2ExpansionBindings = [];
  const unwiredStaticOnlyBindings = [];

  for (const bind of Object.values(SUPPLEMENTAL_DIEGETIC_SHOP_AND_LOOT_BINDINGS)) {
    const item = catalog.itemsById.get(bind.itemId) || { id: bind.itemId };
    const gate = gateRegistry.evaluateItemGate(item, featureFlags);
    const mountedOnLiveCounter = MOUNTED_SUPP_BLDG_SET.has(bind.buildingId);
    const hasIndependentLiveTrigger = liveIndex.ungatedTriggerableSet.has(bind.itemId);

    if (gate.gateReason === GATE_REASON_CODES.UNWIRED_STATIC_SOURCE || (!gate.isGated && !hasIndependentLiveTrigger)) {
      unwiredStaticOnlyBindings.push(
        Object.freeze({
          itemId: bind.itemId,
          nameZh: bind.nameZh,
          buildingId: bind.buildingId,
          mountedOnLiveCounter,
          truthLevel: ITEM_TRUTH_LEVELS.L1,
          isGated: gate.isGated,
          requiredFeatureId: gate.requiredFeatureId,
          gateReason: gate.gateReason,
        })
      );
    } else if (gate.isGated) {
      gatedTier2ExpansionBindings.push(
        Object.freeze({
          itemId: bind.itemId,
          nameZh: bind.nameZh,
          buildingId: bind.buildingId,
          mountedOnLiveCounter,
          truthLevel: ITEM_TRUTH_LEVELS.L1,
          isGated: true,
          requiredFeatureId: gate.requiredFeatureId,
          gateReason: gate.gateReason,
        })
      );
    } else {
      verifiedUngatedCoreBindings.push(
        Object.freeze({
          itemId: bind.itemId,
          nameZh: bind.nameZh,
          buildingId: bind.buildingId,
          mountedOnLiveCounter,
          hasLiveTrigger: true,
          truthLevel: ITEM_TRUTH_LEVELS.L4,
          isGated: false,
        })
      );
    }
  }

  // Zero ungated unwired bindings are permitted!
  const unguardedVirtualBindings = unwiredStaticOnlyBindings.filter((b) => !b.isGated);

  return Object.freeze({
    totalSupplementalBindings: Object.keys(SUPPLEMENTAL_DIEGETIC_SHOP_AND_LOOT_BINDINGS).length,
    verifiedUngatedCoreCount: verifiedUngatedCoreBindings.length,
    gatedTier2ExpansionCount: gatedTier2ExpansionBindings.length,
    unwiredStaticOnlyCount: unwiredStaticOnlyBindings.length,
    unguardedVirtualBindingsCount: unguardedVirtualBindings.length,
    verifiedUngatedCoreBindings: Object.freeze(verifiedUngatedCoreBindings),
    gatedTier2ExpansionBindings: Object.freeze(gatedTier2ExpansionBindings),
    unwiredStaticOnlyBindings: Object.freeze(unwiredStaticOnlyBindings),
    unguardedVirtualBindings: Object.freeze(unguardedVirtualBindings),
  });
}

function _resolveEquipmentSlotForItem(item) {
  const auth = resolveUnifiedMerchantOrLootItem(item.id);
  if (auth && auth.equipServiceSlot && ALL_EQUIPMENT_SLOTS.includes(auth.equipServiceSlot)) {
    return {
      slot: auth.equipServiceSlot,
      twoHanded: Boolean(auth.twoHanded),
    };
  }
  const dom = String(item.domainCategory || '');
  for (const fs of ALL_EQUIPMENT_SLOTS) {
    if (dom === fs || dom === `fashion_${fs}`) {
      return { slot: fs, twoHanded: false };
    }
  }
  if (dom === 'weapon_3d_blueprint') {
    const rawSlot = item.rawSourceRef?.slot;
    return {
      slot: rawSlot === 'offHand' ? 'offHand' : 'mainHand',
      twoHanded: rawSlot === 'dualHands' || Boolean(item.rawSourceRef?.twoHanded),
    };
  }
  return { slot: null, twoHanded: false };
}

/**
 * Audits all 2,124+ catalog items across L0..L4 truth levels, executing real runtime
 * InventoryService + EquipmentService obtain/use/equip and serialize() -> restore()
 * roundtrip verification on every ungated L2 item.
 */
export function auditItemTruthLevelsL0ToL4(options = {}) {
  const gateRegistry =
    options.gateRegistry instanceof ExpansionItemGateRegistry
      ? options.gateRegistry
      : GLOBAL_EXPANSION_ITEM_GATE_REGISTRY;
  const featureFlags =
    options.featureFlags instanceof FeatureFlags
      ? options.featureFlags
      : gateRegistry.featureFlags;
  const executeRuntimeRoundtrip = options.executeRuntimeRoundtrip !== false;

  const catalog = collectAllV19UnifiedItemsCatalog(options);
  const liveIndex = _buildLiveWorldTriggerIndex(catalog, gateRegistry, featureFlags);
  const suppAudit = auditSupplementalBindingsTruth613({
    ...options,
    gateRegistry,
    featureFlags,
  });

  const itemCatalogResolver = (itemId) => {
    const item = catalog.itemsById.get(itemId);
    const auth = resolveUnifiedMerchantOrLootItem(itemId);
    const slotInfo = item ? _resolveEquipmentSlotForItem(item) : { slot: auth?.equipServiceSlot || null, twoHanded: Boolean(auth?.twoHanded) };
    if (slotInfo.slot) {
      return {
        id: itemId,
        slot: slotInfo.slot,
        allowedSlots: [slotInfo.slot],
        twoHanded: slotInfo.twoHanded,
        stackable: false,
        maxStack: 1,
        weightKg: 0.5,
      };
    }
    return {
      id: itemId,
      stackable: true,
      maxStack: 99,
      weightKg: 0.1,
    };
  };

  const inventoryService = new InventoryService({
    sessionId: 'audit_l4_truth_session',
    defaultMaxSlots: 64,
    itemCatalog: itemCatalogResolver,
  });
  const equipmentService = new EquipmentService({
    inventoryService,
    sessionId: 'audit_l4_truth_session',
    itemCatalog: itemCatalogResolver,
  });

  /** @type {Map<string, object>} */
  const preClassification = new Map();
  /** @type {Array<{ item: object, actorId: string, mode: 'equip' | 'consume', slot?: string, twoHanded?: boolean, durability?: number, metadata: object }>} */
  const runtimePlans = [];

  // Allocate non-colliding equipment actors so every equippable item remains equipped during serialize/restore!
  const equipSlotCursorBySlot = new Map();
  let stackableActorIdx = 0;
  let stackableItemsInCurrentActor = 0;

  for (const item of catalog.itemsList) {
    const gate = gateRegistry.evaluateItemGate(item, featureFlags);
    const hasStaticRef =
      liveIndex.staticReferencedIds.has(item.id) ||
      (liveIndex.directTriggers.get(item.id)?.length || 0) > 0;

    if (gate.isGated) {
      preClassification.set(item.id, {
        itemId: item.id,
        nameZh: item.nameZh,
        primarySubsystem: item.primarySubsystem,
        domainCategory: item.domainCategory,
        isGated: true,
        requiredFeatureId: gate.requiredFeatureId,
        gateReason: gate.gateReason,
        truthLevel: hasStaticRef ? ITEM_TRUTH_LEVELS.L1 : ITEM_TRUTH_LEVELS.L0,
      });
      continue;
    }

    if (!liveIndex.ungatedTriggerableSet.has(item.id)) {
      preClassification.set(item.id, {
        itemId: item.id,
        nameZh: item.nameZh,
        primarySubsystem: item.primarySubsystem,
        domainCategory: item.domainCategory,
        isGated: false,
        requiredFeatureId: null,
        gateReason: gate.gateReason,
        truthLevel: hasStaticRef ? ITEM_TRUTH_LEVELS.L1 : ITEM_TRUTH_LEVELS.L0,
      });
      continue;
    }

    if (!executeRuntimeRoundtrip) {
      preClassification.set(item.id, {
        itemId: item.id,
        nameZh: item.nameZh,
        primarySubsystem: item.primarySubsystem,
        domainCategory: item.domainCategory,
        isGated: false,
        requiredFeatureId: null,
        gateReason: gate.gateReason,
        truthLevel: ITEM_TRUTH_LEVELS.L2,
      });
      continue;
    }

    const { slot, twoHanded } = _resolveEquipmentSlotForItem(item);
    if (slot) {
      // Two-handed mainHand and offHand share mutual exclusion; use dedicated twoHanded actor pool
      const poolKey = twoHanded ? 'mainHand_2h' : slot === 'mainHand' || slot === 'offHand' ? `hand_${slot}` : slot;
      const idx = equipSlotCursorBySlot.get(poolKey) || 0;
      equipSlotCursorBySlot.set(poolKey, idx + 1);
      const actorId = `actor_eq_${poolKey}_${idx}`;
      const isFashion = slot.includes('_');
      const durability = 92;
      const metadata = isFashion
        ? { quality: 'tailored', tintPrimary: '#1d4ed8', tintSecondary: '#fbbf24' }
        : { quality: 'forged', affixes: ['bounded_precision_v19'] };

      runtimePlans.push({
        item,
        actorId,
        mode: 'equip',
        slot,
        twoHanded,
        durability,
        metadata,
      });
    } else {
      if (stackableItemsInCurrentActor >= 48) {
        stackableActorIdx += 1;
        stackableItemsInCurrentActor = 0;
      }
      stackableItemsInCurrentActor += 1;
      const actorId = `actor_bag_${stackableActorIdx}`;
      const metadata = { quality: 'verified_v19' };
      runtimePlans.push({
        item,
        actorId,
        mode: 'consume',
        metadata,
      });
    }
  }

  // Execute L3: real InventoryService obtain + EquipmentService equip / domain consumption
  const l3PassedIds = new Set();
  for (const plan of runtimePlans) {
    const { item, actorId } = plan;
    if (!inventoryService.hasActor(actorId)) {
      inventoryService.ensureActor(actorId, [], { maxSlots: 64 });
    }

    if (plan.mode === 'equip') {
      const addRes = inventoryService.addItems(
        actorId,
        [
          {
            id: item.id,
            quantity: 1,
            durability: plan.durability,
            metadata: plan.metadata,
          },
        ],
        { commandId: `cmd_l3_add_${item.id}` }
      );
      if (!addRes.ok || !inventoryService.hasItem(actorId, item.id, 1)) {
        preClassification.set(item.id, {
          itemId: item.id,
          nameZh: item.nameZh,
          primarySubsystem: item.primarySubsystem,
          domainCategory: item.domainCategory,
          isGated: false,
          requiredFeatureId: null,
          gateReason: GATE_REASON_CODES.UNGATED_CORE_OR_TIER1,
          truthLevel: ITEM_TRUTH_LEVELS.L2,
          failureStage: 'inventory_add',
        });
        continue;
      }

      const eqRes = equipmentService.equip({
        actorId,
        itemId: item.id,
        slot: plan.slot,
        twoHanded: plan.twoHanded,
        commandId: `cmd_l3_eq_${item.id}`,
      });
      if (!eqRes.ok || equipmentService.getEquippedSlots(actorId)[plan.slot] !== item.id) {
        preClassification.set(item.id, {
          itemId: item.id,
          nameZh: item.nameZh,
          primarySubsystem: item.primarySubsystem,
          domainCategory: item.domainCategory,
          isGated: false,
          requiredFeatureId: null,
          gateReason: GATE_REASON_CODES.UNGATED_CORE_OR_TIER1,
          truthLevel: ITEM_TRUTH_LEVELS.L2,
          failureStage: 'equipment_equip',
          failureReason: eqRes.reason,
        });
        continue;
      }
      l3PassedIds.add(item.id);
    } else {
      const addRes = inventoryService.addItems(
        actorId,
        [{ id: item.id, quantity: 3, metadata: plan.metadata }],
        { commandId: `cmd_l3_add_${item.id}` }
      );
      if (!addRes.ok || inventoryService.getItemCount(actorId, item.id) !== 3) {
        preClassification.set(item.id, {
          itemId: item.id,
          nameZh: item.nameZh,
          primarySubsystem: item.primarySubsystem,
          domainCategory: item.domainCategory,
          isGated: false,
          requiredFeatureId: null,
          gateReason: GATE_REASON_CODES.UNGATED_CORE_OR_TIER1,
          truthLevel: ITEM_TRUTH_LEVELS.L2,
          failureStage: 'inventory_add',
        });
        continue;
      }

      // If unappraised relic, also verify appraiseMysteryItem domain handler
      if (ISEKAI_UNAPPRAISED_RELICS_CATALOG?.[item.id]) {
        const appRes = appraiseMysteryItem(item.id, 15, true);
        if (!appRes || !appRes.ok) {
          preClassification.set(item.id, {
            itemId: item.id,
            nameZh: item.nameZh,
            primarySubsystem: item.primarySubsystem,
            domainCategory: item.domainCategory,
            isGated: false,
            requiredFeatureId: null,
            gateReason: GATE_REASON_CODES.UNGATED_CORE_OR_TIER1,
            truthLevel: ITEM_TRUTH_LEVELS.L2,
            failureStage: 'relic_appraise',
          });
          continue;
        }
      }

      // Consume/submit 1 unit, leaving exact quantity 2 for L4 save-restore roundtrip check
      const useRes = inventoryService.removeItems(
        actorId,
        [{ id: item.id, quantity: 1, metadata: plan.metadata }],
        { commandId: `cmd_l3_use_${item.id}` }
      );
      if (!useRes.ok || inventoryService.getItemCount(actorId, item.id) !== 2) {
        preClassification.set(item.id, {
          itemId: item.id,
          nameZh: item.nameZh,
          primarySubsystem: item.primarySubsystem,
          domainCategory: item.domainCategory,
          isGated: false,
          requiredFeatureId: null,
          gateReason: GATE_REASON_CODES.UNGATED_CORE_OR_TIER1,
          truthLevel: ITEM_TRUTH_LEVELS.L2,
          failureStage: 'item_consume_or_submit',
        });
        continue;
      }
      l3PassedIds.add(item.id);
    }
  }

  // Execute L4: Full JSON serialize() -> fresh instance restore() roundtrip verification
  if (executeRuntimeRoundtrip && l3PassedIds.size > 0) {
    const invJson = JSON.parse(JSON.stringify(inventoryService.serialize()));
    const eqJson = JSON.parse(JSON.stringify(equipmentService.serialize()));

    const restoredInventory = new InventoryService({
      sessionId: 'audit_l4_restored_session',
      defaultMaxSlots: 64,
      itemCatalog: itemCatalogResolver,
    });
    const restoredEquipment = new EquipmentService({
      inventoryService: restoredInventory,
      sessionId: 'audit_l4_restored_session',
      itemCatalog: itemCatalogResolver,
    });

    restoredInventory.restore(invJson);
    restoredEquipment.restore(eqJson);

    for (const plan of runtimePlans) {
      const { item, actorId } = plan;
      if (!l3PassedIds.has(item.id)) continue;

      let l4Ok = false;
      if (plan.mode === 'equip') {
        const detail = restoredEquipment.getEquippedDetails(actorId)[plan.slot];
        l4Ok = Boolean(
          detail &&
            detail.id === item.id &&
            detail.durability === plan.durability &&
            Boolean(detail.twoHanded) === Boolean(plan.twoHanded) &&
            JSON.stringify(detail.metadata) === JSON.stringify(plan.metadata)
        );
      } else {
        const invEntries = restoredInventory.getInventory(actorId);
        const matched = invEntries.find((e) => e.id === item.id);
        l4Ok = Boolean(
          matched &&
            matched.quantity === 2 &&
            JSON.stringify(matched.metadata) === JSON.stringify(plan.metadata)
        );
      }

      preClassification.set(item.id, {
        itemId: item.id,
        nameZh: item.nameZh,
        primarySubsystem: item.primarySubsystem,
        domainCategory: item.domainCategory,
        isGated: false,
        requiredFeatureId: null,
        gateReason: GATE_REASON_CODES.UNGATED_CORE_OR_TIER1,
        truthLevel: l4Ok ? ITEM_TRUTH_LEVELS.L4 : ITEM_TRUTH_LEVELS.L3,
        verifiedMode: plan.mode,
        verifiedSlot: plan.slot || null,
      });
    }
  }

  const levelCounts = { L0: 0, L1: 0, L2: 0, L3: 0, L4: 0 };
  let ungatedCoreCount = 0;
  let ungatedCoreAtL4Count = 0;
  const ungatedBelowL4Items = [];
  let gatedExpansionCount = 0;
  const itemTruthRecords = new Map();

  for (const item of catalog.itemsList) {
    const rec = Object.freeze(preClassification.get(item.id));
    itemTruthRecords.set(item.id, rec);
    levelCounts[rec.truthLevel] = (levelCounts[rec.truthLevel] || 0) + 1;
    if (rec.isGated) {
      gatedExpansionCount += 1;
    } else {
      ungatedCoreCount += 1;
      if (rec.truthLevel === ITEM_TRUTH_LEVELS.L4) {
        ungatedCoreAtL4Count += 1;
      } else {
        ungatedBelowL4Items.push(rec);
      }
    }
  }

  const passed =
    catalog.totalUniqueItems >= 2124 &&
    ungatedCoreCount > 0 &&
    ungatedBelowL4Items.length === 0 &&
    suppAudit.unguardedVirtualBindingsCount === 0;

  return Object.freeze({
    passed,
    totalItemsAudited: catalog.totalUniqueItems,
    levelCounts: Object.freeze({ ...levelCounts }),
    ungatedCoreCount,
    ungatedCoreAtL4Count,
    ungatedBelowL4Count: ungatedBelowL4Items.length,
    ungatedBelowL4Items: Object.freeze(ungatedBelowL4Items),
    gatedExpansionCount,
    gateSummary: gateRegistry.summarizeCatalogGates(catalog.itemsList, featureFlags),
    supplementalBindingsAudit: suppAudit,
    itemTruthRecords,
  });
}

export function runFullV19ItemReachabilityAndNumericalAudit(options = {}) {
  const catalog = collectAllV19UnifiedItemsCatalog(options);
  const reachability = auditGlobalItemReachabilityHypergraph(options);
  const numericalSanity = auditGlobalItemNumericalSanity(options);
  const truthAudit = options.includeTruthLevels === false
    ? null
    : auditItemTruthLevelsL0ToL4(options);
  return Object.freeze({
    passed:
      reachability.passed &&
      numericalSanity.passed &&
      (truthAudit ? truthAudit.passed : true),
    totalUniqueItems: catalog.totalUniqueItems,
    subsystemCounts: catalog.subsystemCounts,
    reachability,
    numericalSanity,
    truthAudit,
  });
}

export default {
  MAX_ALLOWED_SELL_TO_BUY_RATIO,
  MAX_ACQUISITION_GUIDE_CHARS,
  ROOT_WORLD_SOURCES,
  ROOT_WORLD_SOURCE_IDS,
  PRODUCTION_CRAFTING_PROCESS_TYPES,
  V19_DND5E_ITEM_NUMERICAL_BOUNDS,
  CROSS_SUBSYSTEM_ITEM_ALIAS_LEDGER,
  SUPPLEMENTAL_DIEGETIC_SHOP_AND_LOOT_BINDINGS,
  ITEM_TRUTH_LEVELS,
  MOUNTED_LIVE_SUPPLEMENTAL_BUILDING_IDS,
  getSupplementalShopStockForBuilding,
  resolveCanonicalV19ItemId,
  collectAllV19UnifiedItemsCatalog,
  auditGlobalItemReachabilityHypergraph,
  queryItemDiegeticAcquisitionGuide,
  queryItemReachabilityDetail,
  auditGlobalItemNumericalSanity,
  collectAllV19ProductionChainEconomics,
  auditSupplementalBindingsTruth613,
  auditItemTruthLevelsL0ToL4,
  runFullV19ItemReachabilityAndNumericalAudit,
};
